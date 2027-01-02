/**
 * PadhleBeta pay API — Cloudflare Worker (Google sign-in + Razorpay Payment Page).
 *  POST /api/me       { idToken } → { email, passUntil, freeUsed, offerEndsAt }
 *  POST /api/free     { idToken } → { ok, passUntil }   uses the one lifetime free PDF
 *  POST /api/webhook  Razorpay webhook (payment.captured), signed with RAZORPAY_WEBHOOK_SECRET
 * Who: Google ID token. Paid: Razorpay webhook for a ₹30 payment made with that email.
 * KV keys (by normalised email): pass:<email> → Pass, free:<email> → "1".
 */

export interface Env {
  PASSES: KVNamespace;
  GOOGLE_CLIENT_ID: string;
  RAZORPAY_WEBHOOK_SECRET: string; // wrangler secret
  ALLOWED_ORIGINS: string; // comma-separated
  EV?: AnalyticsEngineDataset; // funnel events
  TEST_TOKEN?: string; // wrangler secret: guards the owner-only test-email route
  RESEND_KEY?: string; // wrangler secret: Resend API key (emails are off without it)
  RZP_KEY_ID?: string; // wrangler secret: Razorpay API key id (read-only use), turns on the watchdog
  RZP_KEY_SECRET?: string; // wrangler secret: Razorpay API key secret
}
import { EMAILS } from './emails';
const STAGES = new Set(['land', 'dl_try', 'dl_free', 'wall', 'signin', 'offer', 'pay_click', 'unlock', 'logo_try', 'logo_dl', 'close', 'save_offer', 'grp', 'renew_nudge', 'email_sent', 'email_click', 'signin_err', 'g_shown', 'g_blank', 'g_fail', 'wm_fail']);

const PRICE_PAISE = 3000; // launch offer, arm A
/** Price test: each account is put in one launch-price arm for good (50/50). Add arms to test more price points. */
const ARMS = [30]; // 30 vs 40 test ended 18 Dec 2026: ₹30 won
const SAVE_PAISE = 2000; // one-time ₹20 save offer, shown once when a student closes the price card
const SAVE_MS = 10 * 60 * 1000;
const SAVE_LIVE = false; // flip to true once the ₹20 page exists
/** Lifetime-pack test: group B (YEAR_PCT % of accounts, fixed per account) also sees "₹299 lifetime". */
const YEAR_PAISE = 29900; // ₹299 lifetime
const YEAR_MS = 100 * 365 * 864e5; // lifetime = 100 years
const YEAR_PCT = 30; // 20 until 23 Dec 2026 12:50 IST, 50 until ~17:35 IST, 70 until 26 Dec ~20:50 IST, now 30% of new students (user decision); saved groups stay
// A/B test started 18 Dec 2026; extended 22 Dec (user) to the end of Feb 2027 IST.
// (₹299 payments still unlock — YEAR_PAISE stays in PAID_PAISE.)
const YEAR_LIVE_UNTIL = Date.UTC(2027, 1, 28, 18, 30); // 1 Mar 2027 00:00 IST
const yearLive = () => Date.now() < YEAR_LIVE_UNTIL;
const PAID_PAISE = new Set([...ARMS.map((r) => r * 100), 5000, SAVE_PAISE, YEAR_PAISE]); // ₹40 removed permanently 18 Dec 2026
async function groupFor(env: Env, key: string): Promise<'A' | 'B'> {
  const saved = await env.PASSES.get('grp:' + key);
  if (saved === 'A' || saved === 'B') return saved;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pb-year-v1:' + key)));
  const g = (h[0] * 256 + h[1]) % 100 < YEAR_PCT ? 'B' : 'A';
  await env.PASSES.put('grp:' + key, g);
  return g;
}
async function armFor(env: Env, key: string, hint?: unknown): Promise<number> {
  const saved = Number(await env.PASSES.get('ab:' + key));
  if (ARMS.includes(saved)) return saved;
  // Keep the price the visitor already saw before signing in (browser-assigned arm).
  if (ARMS.includes(Number(hint))) { await env.PASSES.put('ab:' + key, String(hint)); return Number(hint); }
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pb-price-v1:' + key)));
  const arm = ARMS[h[0] % ARMS.length];
  await env.PASSES.put('ab:' + key, String(arm));
  return arm;
}
const REGULAR_PAISE = 5000; // regular price
const OFFER_MS = 30 * 60 * 1000; // launch offer window per account, starts at first sign-in
const PASS_MS = 30 * 864e5;

type Pass = { until: number; payments: string[] };

/** Gmail ignores dots and +tags; lower-case everything so Google and the payment form match. */
export function normEmail(e: string): string {
  const [u, d] = e.trim().toLowerCase().split('@');
  if (!u || !d) return '';
  if (d === 'gmail.com' || d === 'googlemail.com') return u.split('+')[0].replace(/\./g, '') + '@gmail.com';
  return u + '@' + d;
}

function cors(env: Env, origin: string | null): Record<string, string> {
  const ok = origin && env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin! : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

const json = (body: unknown, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } });

let lastGivenName = '';
async function googleEmail(idToken: unknown, env: Env): Promise<string | null> {
  lastGivenName = '';
  if (typeof idToken !== 'string' || idToken.length > 4096) return null;
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken));
  if (!r.ok) return null;
  const t = (await r.json()) as Record<string, string>;
  const issOk = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
  if (t.aud !== env.GOOGLE_CLIENT_ID || !issOk || Number(t.exp) * 1000 < Date.now()) return null;
  if (t.email_verified !== 'true' || !t.email) return null;
  lastGivenName = String(t.given_name ?? '').slice(0, 40);
  return t.email;
}

async function getPass(env: Env, key: string): Promise<Pass | null> {
  return (await env.PASSES.get('pass:' + key, 'json')) as Pass | null;
}

async function grant(env: Env, key: string, paymentId: string, paidAt: number, ms = PASS_MS): Promise<Pass | null> {
  const prev = await getPass(env, key);
  if (prev?.payments.includes(paymentId)) return null; // already counted
  const start = Math.max(paidAt, prev?.until ?? 0); // renewals stack
  const pass: Pass = { until: start + ms, payments: [...(prev?.payments ?? []), paymentId].slice(-50) };
  await env.PASSES.put('pass:' + key, JSON.stringify(pass));
  return pass;
}

/** Count label only: first purchase, renewal, or "twice" (a monthly payment that leaves over 45 days, so probably paid again by mistake). */
const paidKind = (pass: Pass, paidAt: number, paise: number) => (paise !== YEAR_PAISE && pass.until - paidAt > 45 * 864e5 ? 'twice' : pass.payments.length > 1 ? 'renew' : 'new');

async function hmacHex(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/**
 * The Razorpay account is shared with other sites (e.g. yespyq), which label their orders notes.site.
 * True only when a payment or its order carries another site's label. PadhleBeta payments have no label,
 * and if the order cannot be read we treat the payment as ours, so a paying student is never blocked.
 */
const otherLabel = (notes: any) => { const s = String(notes?.site ?? '').trim().toLowerCase(); return !!s && !s.startsWith('padhlebeta'); };
async function fromOtherSite(env: Env, p: any, order?: any): Promise<boolean> {
  if (otherLabel(p?.notes) || otherLabel(order?.notes)) return true;
  if (order?.notes || !p?.order_id || !env.RZP_KEY_ID || !env.RZP_KEY_SECRET) return false;
  try {
    const r = await fetch('https://api.razorpay.com/v1/orders/' + encodeURIComponent(String(p.order_id)), {
      headers: { Authorization: 'Basic ' + btoa(env.RZP_KEY_ID + ':' + env.RZP_KEY_SECRET) },
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) { console.log('[site] order', r.status); return false; }
    return otherLabel(((await r.json()) as any).notes);
  } catch (e) { console.log('[site] order lookup failed', String(e)); return false; }
}

async function webhook(req: Request, env: Env): Promise<Response> {
  const raw = await req.text();
  if (raw.length > 100_000) return new Response('too large', { status: 413 });
  const sig = req.headers.get('X-Razorpay-Signature') ?? '';
  if (!env.RAZORPAY_WEBHOOK_SECRET || !safeEq(await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw), sig))
    return new Response('bad signature', { status: 400 });
  let ev: any;
  try { ev = JSON.parse(raw); } catch { return new Response('bad json', { status: 400 }); }
  const p = ev?.payload?.payment?.entity;
  const ours = p && PAID_PAISE.has(p.amount) && ['payment.captured', 'order.paid', 'payment.failed'].includes(ev.event);
  if (ours && (await fromOtherSite(env, p, ev.payload?.order?.entity))) return new Response('ok'); // another site's payment
  // Only full ₹30 captured payments count (the account also takes other payments).
  if ((ev.event === 'payment.captured' || ev.event === 'order.paid') && p?.status === 'captured' && PAID_PAISE.has(p.amount) && p.currency === 'INR') {
    const key = normEmail(String(p.email ?? ''));
    if (key) {
      const fresh = await grant(env, key, String(p.id), Number(p.created_at) * 1000 || Date.now(), p.amount === YEAR_PAISE ? YEAR_MS : PASS_MS);
      if (fresh && !key.startsWith('qa')) env.EV?.writeDataPoint({ blobs: ['paid', String(p.amount / 100), (await env.PASSES.get('grp:' + key)) ?? 'A', paidKind(fresh, Number(p.created_at) * 1000 || Date.now(), p.amount)], doubles: [p.amount / 100], indexes: [key.slice(0, 32)] });
    }
  }
  // Failed payment (e.g. UPI timed out): remember the email so the "₹30 still waiting" email can reach them.
  // Own prefix (not offer:) so it never touches the student's price timer.
  if (ev.event === 'payment.failed' && p && PAID_PAISE.has(p.amount)) {
    const key = normEmail(String(p.email ?? ''));
    if (key && !(await env.PASSES.get('fail:' + key))) await env.PASSES.put('fail:' + key, String(Number(p.created_at) * 1000 || Date.now()), { expirationTtl: 30 * 86400 });
    // Real-time "try again" email, once per student, only if they have never paid.
    if (key && !key.startsWith('qa') && !(await getPass(env, key)) && !(await env.PASSES.get('sent:almost:' + key))) {
      if (!(await env.PASSES.get('who:' + key))) await env.PASSES.put('who:' + key, JSON.stringify({ email: key, name: '' }));
      if (await sendOne(env, key, 'almost', {})) await env.PASSES.put('sent:almost:' + key, String(Date.now()), { expirationTtl: 400 * 86400 });
    }
  }
  return new Response('ok');
}

/* ---------------- Emails (Resend) ---------------- */
const EMAIL_LIVE = true; // switched on 19 Dec 2026 after the owner approved the test emails
const MAX_PER_RUN = 25; // small batches while the new domain warms up
const FROM = 'PadhleBeta by Team ZenRocket <hello@padhlebeta.live>'; // user decision 23 Dec 2026
const REPLY_TO = 'teamzenrocket@gmail.com';
const API_BASE = 'https://padhlebeta-pay.padhlebeta.workers.dev';
const SITE = 'https://padhlebeta.live/tools/dark-to-light/';
const LINKS: Record<string, string> = {
  renew: 'https://pages.razorpay.com/padhlebeta-pro', // ₹30
  pay: 'https://pages.razorpay.com/padhlebeta-pro', // ₹30
  life: 'https://pages.razorpay.com/padhlebeta', // ₹299 lifetime
  site: SITE,
};
const ALMOST_FROM = Date.UTC(2026, 11, 19, 6, 0); // only students who see the price after this go-live time
const DAY = 864e5;
const TEST_TO = 'gautamprep@gmail.com'; // test emails only ever go here

/** Owner-only: POST /__test-emails with header x-test-token sends all 4 emails to TEST_TO. */
async function testEmails(req: Request, env: Env): Promise<Response> {
  if (!env.TEST_TOKEN || req.headers.get('x-test-token') !== env.TEST_TOKEN) return new Response('no', { status: 403 });
  const key = 'qa-email-test';
  await env.PASSES.put('who:' + key, JSON.stringify({ email: TEST_TO, name: 'Gautam' }));
  await env.PASSES.delete('unsub:' + key);
  const until = dateIN(Date.now() + 7 * DAY), out: Record<string, boolean> = {};
  for (const c of ['welcome', 'renew7', 'renew1', 'almost', 'tryit'] as const) out[c] = await sendOne(env, key, c, { until_date: until }, true);
  return Response.json(out);
}

const istHour = (t = Date.now()) => new Date(t + 5.5 * 3600e3).getUTCHours();
const dateIN = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function who(env: Env, key: string): Promise<{ email: string; name: string }> {
  const w = (await env.PASSES.get('who:' + key, 'json')) as { email: string; name: string } | null;
  return { email: w?.email || key, name: w?.name || '' };
}

/** One random token per email sent: /go/<tok>/<dest> logs the click, /u/<tok> unsubscribes. No email address in links. */
async function token(env: Env, key: string, camp: string): Promise<string> {
  const t = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
  await env.PASSES.put('tok:' + t, JSON.stringify({ k: key, c: camp }), { expirationTtl: 90 * 86400 });
  return t;
}
async function readTok(env: Env, path: string) {
  const t = path.split('/')[2] ?? '';
  if (!/^[0-9a-f]{24}$/.test(t)) return null;
  return (await env.PASSES.get('tok:' + t, 'json')) as { k: string; c: string } | null;
}
async function emailClick(path: string, env: Env): Promise<Response> {
  const dest = path.split('/')[3] ?? 'site';
  const tk = await readTok(env, path);
  if (!tk || !LINKS[dest]) return Response.redirect(SITE, 302);
  env.EV?.writeDataPoint({ blobs: ['email_click', tk.c, dest], doubles: [1], indexes: [tk.k.slice(0, 32)] });
  if (dest === 'site') return Response.redirect(SITE + '?utm_source=email&utm_campaign=' + tk.c, 302);
  const { email } = await who(env, tk.k);
  return Response.redirect(LINKS[dest] + '?email=' + encodeURIComponent(email), 302);
}
async function unsubscribe(path: string, env: Env): Promise<Response> {
  const tk = await readTok(env, path);
  if (tk) await env.PASSES.put('unsub:' + tk.k, String(Date.now()));
  return new Response('<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:Arial;padding:40px;text-align:center"><h2>You are unsubscribed.</h2><p>PadhleBeta won\'t email you again. Your Pro (if any) keeps working.</p></body>', { headers: { 'Content-Type': 'text/html' } });
}

async function sendOne(env: Env, key: string, camp: 'welcome' | 'renew7' | 'renew1' | 'almost' | 'tryit', vars: Record<string, string>, test = false): Promise<boolean> {
  if (await env.PASSES.get('unsub:' + key)) return false;
  const { email, name } = await who(env, key);
  const t = await token(env, key, camp);
  const v: Record<string, string> = {
    first_name: esc(name || 'there'),
    site_url: `${API_BASE}/go/${t}/site`, pay_url: `${API_BASE}/go/${t}/pay`, renew_url: `${API_BASE}/go/${t}/renew`, lifetime_url: `${API_BASE}/go/${t}/life`,
    unsubscribe_url: `${API_BASE}/u/${t}`,
    share_url: 'https://wa.me/?text=' + encodeURIComponent('Dark coaching notes to white A4 PDFs, saves printer ink: https://padhlebeta.live'),
    ...vars,
  };
  const fill = (x: string) => x.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? '');
  // The last reminder can go out on the evening the pass ends, so it names the date instead of "tomorrow".
  const dated = (x: string) => (camp === 'renew1' ? x.replace(/(ends)(\s|<br>)tomorrow/gi, '$1$2on {{until_date}}') : x);
  const tpl = { subject: dated(EMAILS[camp].subject), html: dated(EMAILS[camp].html) };
  // In subjects a missing name is simply dropped ("Riya, your…" becomes "Your…").
  const subject = tpl.subject.replace(/\{\{first_name\}\}/g, name).replace(/^,\s*/, '').replace(/\s+/g, ' ').replace(/ ✦/, ' ✦').trim().replace(/^./, (c) => c.toUpperCase()).replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? '');
  if (!env.RESEND_KEY || (!EMAIL_LIVE && !test)) { console.log('[email dry-run]', camp, key, subject); return false; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [test ? TEST_TO : email], reply_to: REPLY_TO, subject: (test ? '[TEST] ' : '') + subject, html: fill(tpl.html), text: toText(fill(tpl.html)),
      headers: { 'List-Unsubscribe': `<${v.unsubscribe_url}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }),
  });
  if (!r.ok) { console.log('[email fail]', camp, r.status, await r.text()); return false; }
  env.EV?.writeDataPoint({ blobs: ['email_sent', camp], doubles: [1], indexes: [key.slice(0, 32)] });
  return true;
}

/** Plain-text twin of the HTML: Gmail treats HTML-only mail as more promotional. */
function toText(html: string): string {
  return html.replace(/<(style|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, u, t) => { const l = t.replace(/<[^>]+>/g, '').trim(); return l ? `${l} (${u})` : ''; })
    .replace(/<br\s*\/?>|<\/(p|div|tr|h\d|li)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8377;|&#x20b9;/gi, '₹').replace(/&[a-z#0-9]+;/gi, '')
    .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n');
}

async function listAll(env: Env, prefix: string): Promise<string[]> {
  const out: string[] = []; let cursor: string | undefined;
  do { const r = await env.PASSES.list({ prefix, cursor }); out.push(...r.keys.map((k) => k.name.slice(prefix.length))); cursor = r.list_complete ? undefined : r.cursor; } while (cursor);
  return out;
}

/** Read many keys at once: KV counts one bulk read (up to 100 keys) as a single operation. */
async function getMany<T = string>(env: Env, keys: string[], json = false): Promise<Map<string, T | null>> {
  const out = new Map<string, T | null>();
  for (let i = 0; i < keys.length; i += 100) {
    const part = keys.slice(i, i + 100);
    const m = (json ? await env.PASSES.get(part, 'json') : await env.PASSES.get(part)) as Map<string, T | null>;
    for (const [k, v] of m) out.set(k, v);
  }
  return out;
}

/** Hourly: welcome new buyers, 7-day and 1-day renewal nudges (evenings, IST), and "almost paid" ~1 hour after the price was seen. */
export async function sendEmails(env: Env, now = Date.now()): Promise<string[]> {
  let budget = MAX_PER_RUN; const done: string[] = [];
  const once = async (flag: string, key: string, camp: 'welcome' | 'renew7' | 'renew1' | 'almost' | 'tryit', vars: Record<string, string> = {}) => {
    if (budget <= 0 || (await env.PASSES.get(flag))) return;
    if (await sendOne(env, key, camp, vars)) { budget--; done.push(camp + ':' + key); await env.PASSES.put(flag, String(now), { expirationTtl: 400 * 86400 }); }
  };
  const evening = istHour(now) >= 19 && istHour(now) <= 21; // three runs: what does not fit in one goes in the next
  // Priority order: in the evening 1-day renewal, then 7-day renewal (their window is one day, the rest can wait an hour);
  // then almost-paid, and welcome to newest buyers first (then older ones).
  // A run may do about 1,000 KV operations. Reading students one by one passed that at ~330 students and
  // silently dropped everyone later in the alphabet, so skip by key lists first and read the rest in bulk.
  const offers = new Set(await listAll(env, 'offer:')), fails = new Set(await listAll(env, 'fail:'));
  const paid = new Set(await listAll(env, 'pass:')), unsub = new Set(await listAll(env, 'unsub:'));
  const passes: { key: string; left: number; life: boolean; until: string; at: number }[] = [];
  const buyers = [...paid].filter((k) => !k.startsWith('qa') && !unsub.has(k));
  const passOf = await getMany<Pass>(env, buyers.map((k) => 'pass:' + k), true);
  for (const key of buyers) {
    const p = passOf.get('pass:' + key); if (!p) continue;
    const left = p.until - now, life = left > 365 * DAY;
    passes.push({ key, left, life, until: life ? 'for life' : dateIN(p.until), at: p.until });
  }
  passes.sort((a, b) => b.at - a.at); // newest buyer first
  if (evening) {
    for (const x of passes) if (!x.life && x.left > 0 && x.left <= DAY) await once(`sent:renew1:${x.key}:${x.at}`, x.key, 'renew1', { until_date: x.until });
    for (const x of passes) if (!x.life && x.left > 6 * DAY && x.left <= 7 * DAY) await once(`sent:renew7:${x.key}:${x.at}`, x.key, 'renew7', { until_date: x.until });
  }
  const sentAlmost = new Set(await listAll(env, 'sent:almost:'));
  const almostKeys = [...new Set([...offers, ...fails])].filter((k) => !k.startsWith('qa') && !paid.has(k) && !unsub.has(k) && !sentAlmost.has(k));
  const starts = await getMany(env, almostKeys.map((k) => (offers.has(k) ? 'offer:' : 'fail:') + k));
  for (const key of almostKeys) {
    if (budget <= 0) break;
    const start = Number(starts.get((offers.has(key) ? 'offer:' : 'fail:') + key));
    if (!(start > 0 && now - start >= 3600e3)) continue; // includes everyone who saw the price before go-live (one email each)
    if (await getPass(env, key)) continue; // ever paid (fresh read): never send "payment didn't finish"
    await once('sent:almost:' + key, key, 'almost');
  }
  // #6: signed in but never opened the Pro price and never paid (one email each, 2nd priority).
  const sentTryit = new Set(await listAll(env, 'sent:tryit:'));
  for (const key of await listAll(env, 'free:')) {
    if (budget <= 0) break;
    if (key.startsWith('qa') || !key.includes('@') || offers.has(key) || paid.has(key) || unsub.has(key) || sentTryit.has(key)) continue;
    if ((await env.PASSES.get('offer:' + key)) || (await getPass(env, key))) continue;
    await once('sent:tryit:' + key, key, 'tryit');
  }
  const welcomed = new Set(await listAll(env, 'sent:welcome:'));
  for (const x of passes) if (!welcomed.has(x.key)) await once('sent:welcome:' + x.key, x.key, 'welcome', { until_date: x.until });
  return done;
}


const ALERT_TO = 'teamzenrocket@gmail.com';
/**
 * Watchdog (hourly): asks Razorpay for the last 6 hours of captured payments and unlocks anyone
 * the webhook missed (e.g. a wrong webhook secret). grant() skips payments already counted, so a
 * re-run never adds days twice. If it had to unlock anyone, it emails ALERT_TO once per payment.
 */
export async function watchdog(env: Env, now = Date.now()): Promise<string[]> {
  if (!env.RZP_KEY_ID || !env.RZP_KEY_SECRET) return [];
  const from = Math.floor((now - 6 * 3600e3) / 1000);
  const r = await fetch(`https://api.razorpay.com/v1/payments?from=${from}&count=100`, {
    headers: { Authorization: 'Basic ' + btoa(env.RZP_KEY_ID + ':' + env.RZP_KEY_SECRET) },
  });
  if (!r.ok) { console.log('[watchdog] razorpay', r.status); return []; }
  const items: any[] = ((await r.json()) as any).items ?? [];
  const fixed: string[] = [];
  for (const p of items) {
    if (p.status !== 'captured' || p.currency !== 'INR' || !PAID_PAISE.has(p.amount)) continue;
    if (now - p.created_at * 1000 < 10 * 60e3) continue; // give the webhook 10 minutes first
    const key = normEmail(String(p.email ?? p.notes?.email ?? ''));
    if (!key) continue;
    if ((await getPass(env, key))?.payments.includes(String(p.id))) continue; // already counted
    if (await fromOtherSite(env, p)) continue;
    const fresh = await grant(env, key, String(p.id), Number(p.created_at) * 1000, p.amount === YEAR_PAISE ? YEAR_MS : PASS_MS);
    if (fresh) fixed.push(`${key} ₹${p.amount / 100} ${p.id}`);
  }
  if (fixed.length) {
    console.log('[watchdog] unlocked', fixed);
    if (env.RESEND_KEY) await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.RESEND_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [ALERT_TO], subject: `⚠️ PadhleBeta watchdog: ${fixed.length} payment(s) were not unlocked, fixed now`,
        text: `The Razorpay webhook missed these payments. The watchdog has unlocked them:\n\n${fixed.join('\n')}\n\nCheck the webhook (secret / events) in Razorpay → Developers → Webhooks.` }),
    });
  }
  return fixed;
}

export default {
  async scheduled(_e: ScheduledController, env: Env, ctx: ExecutionContext) { ctx.waitUntil(watchdog(env).then(() => sendEmails(env))); },
  async fetch(req: Request, env: Env): Promise<Response> {
    const path = new URL(req.url).pathname;
    if (path === '/api/webhook' && req.method === 'POST') return webhook(req, env);

    const h = cors(env, req.headers.get('Origin'));
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    // Anonymous funnel events: { e: stage, a: anon id, p: page path, v: price arm }.
    if (path === '/api/ev' && req.method === 'POST') {
      try {
        const raw = await req.text(); if (raw.length > 2000) return new Response(null, { status: 413, headers: h });
        const b = JSON.parse(raw);
        if (STAGES.has(b.e) && b.e !== 'paid') env.EV?.writeDataPoint({ blobs: [b.e, String(b.v ?? ''), String(b.p ?? '').slice(0, 120), String(req.headers.get('cf-ipcountry') ?? '')], doubles: [1], indexes: [String(b.a ?? '').slice(0, 32)] });
      } catch { /* ignore */ }
      return new Response(null, { status: 204, headers: h });
    }
    if (req.method === 'POST' && path === '/__test-emails') return testEmails(req, env);
    if (req.method === 'GET' && path.startsWith('/go/')) return emailClick(path, env);
    if (req.method === 'GET' && path.startsWith('/u/')) return unsubscribe(path, env);
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);

    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, h); }

    const email = await googleEmail(body.idToken, env);
    if (!email) return json({ error: 'auth' }, 401, h);
    const key = normEmail(email);
    const pass = await getPass(env, key);
    const passUntil = pass?.until ?? 0;

    if (path === '/api/me') {
      if (!(await env.PASSES.get('who:' + key))) await env.PASSES.put('who:' + key, JSON.stringify({ email, name: lastGivenName }));
      const freeUsed = !!(await env.PASSES.get('free:' + key));
      // One real 30-minute launch-offer window per account; it never restarts.
      let start = Number(await env.PASSES.get('offer:' + key));
      // The window starts the first time the price is shown (after the free PDF is used).
      if (!start && (freeUsed || body.wantPay === true)) {
        // Continue the countdown the student already saw before sign-in (never later than now, at most 1 day back).
        const now = Date.now(), hint = Number(body.offerStart);
        start = hint > now - 86400000 && hint <= now ? hint : now;
        await env.PASSES.put('offer:' + key, String(start));
      }
      const launchPrice = start ? await armFor(env, key, body.arm) : 0;
      const group = yearLive() && start ? await groupFor(env, key) : 'A';
      return json({ email, passUntil, freeUsed, offerEndsAt: start ? start + OFFER_MS : 0, launchPrice, group }, 200, h);
    }

    if (path === '/api/save') {
      // One ₹20 offer per account, ever: the 10-minute window starts the first time it is shown.
      // Paused until the ₹20 Razorpay page (padhlebeta-pro-20) is published.
      if (!SAVE_LIVE || passUntil > Date.now()) return json({ endsAt: 0 }, 200, h);
      let at = Number(await env.PASSES.get('save:' + key));
      if (!at) { at = Date.now(); await env.PASSES.put('save:' + key, String(at)); }
      return json({ endsAt: at + SAVE_MS }, 200, h);
    }

    if (path === '/api/free') {
      if (passUntil > Date.now()) return json({ ok: true, passUntil }, 200, h);
      if (await env.PASSES.get('free:' + key)) return json({ ok: false, passUntil }, 200, h);
      await env.PASSES.put('free:' + key, String(Date.now()));
      return json({ ok: true, passUntil }, 200, h);
    }

    return json({ error: 'not_found' }, 404, h);
  },
};
