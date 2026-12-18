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
}
const STAGES = new Set(['land', 'dl_try', 'dl_free', 'wall', 'signin', 'offer', 'pay_click', 'unlock', 'logo_try', 'logo_dl', 'close', 'save_offer', 'grp']);

const PRICE_PAISE = 3000; // launch offer, arm A
/** Price test: each account is put in one launch-price arm for good (50/50). Add arms to test more price points. */
const ARMS = [30]; // 30 vs 40 test ended 18 Dec 2026: ₹30 won
const SAVE_PAISE = 2000; // one-time ₹20 save offer, shown once when a student closes the price card
const SAVE_MS = 10 * 60 * 1000;
const SAVE_LIVE = false; // flip to true once the ₹20 page exists
/** Lifetime-pack test: group B (YEAR_PCT % of accounts, fixed per account) also sees "₹299 lifetime". */
const YEAR_PAISE = 29900; // ₹299 lifetime
const YEAR_MS = 100 * 365 * 864e5; // lifetime = 100 years
const YEAR_PCT = 20;
const YEAR_LIVE = true; // A/B test started 18 Dec 2026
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

async function googleEmail(idToken: unknown, env: Env): Promise<string | null> {
  if (typeof idToken !== 'string' || idToken.length > 4096) return null;
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken));
  if (!r.ok) return null;
  const t = (await r.json()) as Record<string, string>;
  const issOk = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
  if (t.aud !== env.GOOGLE_CLIENT_ID || !issOk || Number(t.exp) * 1000 < Date.now()) return null;
  if (t.email_verified !== 'true' || !t.email) return null;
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

async function webhook(req: Request, env: Env): Promise<Response> {
  const raw = await req.text();
  if (raw.length > 100_000) return new Response('too large', { status: 413 });
  const sig = req.headers.get('X-Razorpay-Signature') ?? '';
  if (!env.RAZORPAY_WEBHOOK_SECRET || !safeEq(await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw), sig))
    return new Response('bad signature', { status: 400 });
  let ev: any;
  try { ev = JSON.parse(raw); } catch { return new Response('bad json', { status: 400 }); }
  const p = ev?.payload?.payment?.entity;
  // Only full ₹30 captured payments count (the account also takes other payments).
  if ((ev.event === 'payment.captured' || ev.event === 'order.paid') && p?.status === 'captured' && PAID_PAISE.has(p.amount) && p.currency === 'INR') {
    const key = normEmail(String(p.email ?? ''));
    if (key) {
      const fresh = await grant(env, key, String(p.id), Number(p.created_at) * 1000 || Date.now(), p.amount === YEAR_PAISE ? YEAR_MS : PASS_MS);
      if (fresh && !key.startsWith('qa')) env.EV?.writeDataPoint({ blobs: ['paid', String(p.amount / 100), (await env.PASSES.get('grp:' + key)) ?? 'A'], doubles: [p.amount / 100], indexes: [key.slice(0, 32)] });
    }
  }
  return new Response('ok');
}

export default {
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
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);

    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, h); }

    const email = await googleEmail(body.idToken, env);
    if (!email) return json({ error: 'auth' }, 401, h);
    const key = normEmail(email);
    const pass = await getPass(env, key);
    const passUntil = pass?.until ?? 0;

    if (path === '/api/me') {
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
      const group = YEAR_LIVE && start ? await groupFor(env, key) : 'A';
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
