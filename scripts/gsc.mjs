// Pull Search Console data with a read-only service account.
// Usage: node scripts/gsc.mjs [days=28] [out=seo/gsc]   Key: $GSC_KEY or ~/.config/padhlebeta/gsc-key.json
import { createSign } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
const key = JSON.parse(readFileSync(process.env.GSC_KEY || `${homedir()}/.config/padhlebeta/gsc-key.json`, 'utf8'));
const SITE = 'sc-domain:padhlebeta.live';
const days = Number(process.argv[2] || 28), out = process.argv[3] || 'seo/gsc';
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
const jwt = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')}`;
const tok = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
if (!tok.access_token) throw new Error(JSON.stringify(tok));
const d = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const q = async (dimensions, rowLimit = 5000) => {
  const r = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/searchAnalytics/query`, {
    method: 'POST', headers: { authorization: `Bearer ${tok.access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ startDate: d(days + 2), endDate: d(0), dimensions, rowLimit, dataState: 'all' }),
  });
  const j = await r.json(); if (j.error) throw new Error(JSON.stringify(j.error)); return j.rows || [];
};
mkdirSync(out, { recursive: true });
const res = { fetched: new Date().toISOString(), days, date: await q(['date']), page: await q(['page']), query: await q(['query']), pageQuery: await q(['page', 'query'], 10000) };
writeFileSync(`${out}/latest.json`, JSON.stringify(res));
const sum = (rs) => rs.reduce((a, r) => [a[0] + r.clicks, a[1] + r.impressions], [0, 0]);
const [c, i] = sum(res.date);
console.log(`last ${days}d: ${c} clicks, ${i} impressions, ${res.query.length} queries, ${res.page.length} pages`);
