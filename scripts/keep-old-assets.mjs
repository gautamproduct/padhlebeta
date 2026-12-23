/**
 * Keeps the previous builds' hashed files (/_astro/*) in the new build for 7 days,
 * so a page a student already has open does not break when the site is updated.
 * The list lives in /asset-history.json on the site: { "file.js": time it was last part of a build }.
 * Any problem here is only logged: it must never stop a deploy.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';

const SITE = (process.env.SITE_URL || 'https://padhlebeta.live').replace(/\/$/, '') + (process.env.BASE_PATH || '').replace(/\/$/, '');
const DIST = process.env.DIST || 'dist';
const KEEP_MS = 7 * 864e5;
const now = Date.now();
const SAFE = /^[A-Za-z0-9_][A-Za-z0-9_.-]*\.(js|mjs|css|woff2?)$/;

/** One more try on a network error or a 5xx, so a short hiccup does not drop the old files. */
async function get(path, tries = 2) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(SITE + path, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
      if (r.status < 500 || i >= tries) return r;
    } catch (e) { if (i >= tries) throw e; }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

const current = new Set((await readdir(`${DIST}/_astro`)).filter((f) => SAFE.test(f)));
const history = {};
for (const f of current) history[f] = now;

let old = {};
try {
  const r = await get(`/asset-history.json?t=${now}`);
  if (r.ok) { const j = await r.json(); if (j && typeof j === 'object') old = j; }
  else if (r.status === 404) old = Object.fromEntries(JSON.parse(await readFile(new URL('./asset-seed.json', import.meta.url), 'utf8')).map((f) => [f, now]));
  else throw new Error('history ' + r.status);
} catch (e) { console.warn('Old asset list not available:', e.message); }

const wanted = Object.entries(old).filter(([f, t]) => SAFE.test(f) && !current.has(f) && Number(t) > now - KEEP_MS && Number(t) <= now + 6e4);
let kept = 0, failed = 0;
const keep = async ([f, t]) => {
  try {
    const r = await get(`/_astro/${f}`);
    if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw new Error(String(r.status));
    await writeFile(`${DIST}/_astro/${f}`, Buffer.from(await r.arrayBuffer()), { flag: 'wx' });
    history[f] = Number(t);
    kept++;
  } catch (e) { failed++; console.warn('Could not keep', f, e.message); }
};
for (let i = 0; i < wanted.length; i += 8) await Promise.all(wanted.slice(i, i + 8).map(keep));
await writeFile(`${DIST}/asset-history.json`, JSON.stringify(history));
console.log(`Assets: ${current.size} current, ${kept} old kept, ${failed} not kept.`);
