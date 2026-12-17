// Local live dashboard: node scripts/live/server.mjs  → http://localhost:4400
// Reads the anonymous funnel events (Cloudflare Analytics Engine) with your wrangler login. Local only.
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const ACC = '343936d02c686e5d8a9e9141f4e4640b';
let tok = '', tokAt = 0;
const token = () => {
  if (Date.now() - tokAt > 20 * 60e3) {
    execSync('npx wrangler whoami', { cwd: root + 'worker', stdio: 'ignore' });
    tok = readFileSync(`${homedir()}/Library/Preferences/.wrangler/config/default.toml`, 'utf8').match(/oauth_token = "([^"]+)"/)[1];
    tokAt = Date.now();
  }
  return tok;
};
const sql = async (q) => {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/analytics_engine/sql`, { method: 'POST', headers: { authorization: `Bearer ${token()}` }, body: q });
  const t = await r.text(); try { return JSON.parse(t).data; } catch { throw new Error(t.slice(0, 200)); }
};
const EX = `index1 != 'selftest' AND index1 NOT LIKE 'qa%'`;
let cache = null, cacheAt = 0;
// Stable anonymous numbers for the whole session: a student keeps the same number on every refresh.
const ANON = new Map(); let ANON_N = 0;
async function data() {
  if (cache && Date.now() - cacheAt < 8000) return cache;
  const [ev, day, members] = await Promise.all([
    sql(`SELECT timestamp AS t, index1 AS id, blob1 AS e, blob2 AS v, blob3 AS p, blob4 AS c FROM pb_funnel WHERE timestamp > NOW() - INTERVAL '60' MINUTE AND ${EX} ORDER BY t`),
    sql(`SELECT blob1 AS e, count(DISTINCT index1) AS u, SUM(double1 * _sample_interval) AS rs FROM pb_funnel WHERE timestamp > toStartOfDay(NOW()) AND ${EX} GROUP BY e`),
    sql(`SELECT index1 AS id, max(timestamp) AS last, max(double1) AS v FROM pb_funnel WHERE blob1 = 'paid' AND timestamp > toStartOfDay(NOW()) AND ${EX} GROUP BY index1`),
  ]);
  const people = {};
  for (const x of ev) {
    let id = ANON.get(x.id); if (!id) { id = 'S' + String(++ANON_N).padStart(2, '0'); ANON.set(x.id, id); } // never send emails/ids
    const ms = new Date(x.t.replace(' ', 'T') + 'Z').getTime();
    (people[id] ??= { id, ev: [] }).ev.push({ e: x.e, v: x.v, p: x.e === 'paid' ? '' : x.p, c: x.c, ms });
  }
  const today = {}; let revenue = 0;
  for (const r of day) { today[r.e] = Number(r.u); if (r.e === 'paid') revenue = Number(r.rs); }
  const club = members.map((m) => ({ ...m, t: m.last })).sort((a, b) => a.t.localeCompare(b.t)).map((m, i) => ({ id: 'M' + String(i + 1).padStart(2, '0'), v: m.v, ms: new Date(m.t.replace(' ', 'T') + 'Z').getTime() }));
  cache = { now: Date.now(), people: Object.values(people), today, revenue, club }; cacheAt = Date.now();
  return cache;
}
createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/data')) { const body = JSON.stringify(await data()); res.writeHead(200, { 'content-type': 'application/json' }); return res.end(body); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(readFileSync(new URL(req.url.startsWith('/3d') ? './club3d.html' : req.url.startsWith('/shop') ? './shop.html' : './index.html', import.meta.url)));
  } catch (e) { console.error(e.message); if (!res.headersSent) res.writeHead(500); res.end(String(e.message)); }
}).listen(4400, '127.0.0.1', () => console.log('Live dashboard: http://localhost:4400'));
