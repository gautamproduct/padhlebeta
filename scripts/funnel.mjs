// Funnel + price-test report from Cloudflare Analytics Engine (dataset pb_funnel).
// Usage: node scripts/funnel.mjs [days=7]   (uses your wrangler login; run from repo root)
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
execSync('npx wrangler whoami', { cwd: 'worker', stdio: 'ignore' }); // refreshes the OAuth token
const tok = readFileSync(`${homedir()}/Library/Preferences/.wrangler/config/default.toml`, 'utf8').match(/oauth_token = "([^"]+)"/)[1];
const days = Number(process.argv[2] || 7);
const sql = async (q) => {
  const r = await fetch('https://api.cloudflare.com/client/v4/accounts/343936d02c686e5d8a9e9141f4e4640b/analytics_engine/sql', { method: 'POST', headers: { authorization: `Bearer ${tok}` }, body: q });
  const t = await r.text(); try { return JSON.parse(t).data; } catch { throw new Error(t); }
};
const W = `timestamp > NOW() - INTERVAL '${days}' DAY AND index1 != 'selftest' AND index1 NOT LIKE 'qa%'`;
const stages = ['land', 'dl_try', 'dl_free', 'wall', 'logo_try', 'logo_dl', 'signin', 'offer', 'pay_click', 'paid', 'unlock'];
const rows = await sql(`SELECT blob1 AS s, count(DISTINCT index1) AS u, SUM(_sample_interval) AS n FROM pb_funnel WHERE ${W} GROUP BY s`);
const by = Object.fromEntries(rows.map((r) => [r.s, r]));
console.log(`FUNNEL last ${days}d (unique browsers/accounts)`);
let prev = null;
for (const s of stages) {
  const u = Number(by[s]?.u ?? 0);
  console.log(`${s.padEnd(10)} ${String(u).padStart(6)}  ${prev ? (prev ? (100 * u / prev).toFixed(1) + '% of prev' : '') : ''}`);
  if (!['dl_free', 'logo_try', 'logo_dl', 'unlock'].includes(s)) prev = u || prev;
}
const arms = await sql(`SELECT blob1 AS s, if(blob1 = 'paid', blob3, blob2) AS arm, count(DISTINCT index1) AS u, SUM(double1 * _sample_interval) AS rs FROM pb_funnel WHERE ${W} AND blob1 IN ('offer','pay_click','paid') GROUP BY s, arm`);
console.log('\nPRICE TEST (offer = saw launch price; paid arm = account arm; paid ₹ includes ₹50 post-timer)');
const t = {};
for (const r of arms) { const a = r.arm; (t[a] ??= {})[r.s] = { u: Number(r.u), rs: Number(r.rs) }; }
for (const [a, v] of Object.entries(t)) {
  if (!a) { console.log(`unassigned (paid without a saved arm): paid ${v.paid?.u ?? 0}, ₹${v.paid?.rs ?? 0}`); continue; } const o = v.offer?.u ?? 0, p = v.paid?.u ?? 0, rev = v.paid?.rs ?? 0;
  console.log(`arm ₹${a}: offer ${o}, pay_click ${v.pay_click?.u ?? 0}, paid ${p}, conv ${o ? (100 * p / o).toFixed(1) : '-'}%, ₹/offer ${o ? (rev / o).toFixed(2) : '-'}`);
}
