/**
 * PadhleBeta pay API — Cloudflare Worker.
 *  POST /api/me      { idToken }                         → { email, passUntil }
 *  POST /api/order   { idToken }                         → { orderId, amount, keyId }
 *  POST /api/verify  { idToken, orderId, paymentId, signature } → { passUntil }
 * Google sign-in proves who the student is; Razorpay signature + order
 * status prove the payment. Passes live in KV, keyed by Google account.
 */

export interface Env {
  PASSES: KVNamespace;
  GOOGLE_CLIENT_ID: string;
  RAZORPAY_KEY_ID: string;
  RAZORPAY_KEY_SECRET: string; // wrangler secret
  ALLOWED_ORIGINS: string; // comma-separated
}

const PRICE_PAISE = 2900;
const PASS_MS = 30 * 864e5;

type User = { sub: string; email: string };
type Pass = { until: number; payments: string[] };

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

async function googleUser(idToken: unknown, env: Env): Promise<User | null> {
  if (typeof idToken !== 'string' || idToken.length > 4096) return null;
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken));
  if (!r.ok) return null;
  const t = (await r.json()) as Record<string, string>;
  const issOk = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
  if (t.aud !== env.GOOGLE_CLIENT_ID || !issOk || Number(t.exp) * 1000 < Date.now()) return null;
  if (t.email_verified !== 'true') return null;
  return { sub: t.sub, email: t.email };
}

async function getPass(env: Env, sub: string): Promise<Pass | null> {
  return (await env.PASSES.get('pass:' + sub, 'json')) as Pass | null;
}

async function grant(env: Env, sub: string, paymentId: string, paidAt: number): Promise<Pass> {
  const prev = await getPass(env, sub);
  if (prev?.payments.includes(paymentId)) return prev;
  const start = Math.max(paidAt, prev?.until ?? 0); // renewals stack
  const pass: Pass = { until: start + PASS_MS, payments: [...(prev?.payments ?? []), paymentId].slice(-50) };
  await env.PASSES.put('pass:' + sub, JSON.stringify(pass));
  return pass;
}

/** Self-heal: student paid but /verify never ran (tab closed, network). Find their paid orders. */
async function recover(env: Env, sub: string): Promise<Pass | null> {
  const r = await fetch('https://api.razorpay.com/v1/orders?count=20&receipt=' + encodeURIComponent(('pb_' + sub).slice(0, 40)), {
    headers: { Authorization: rzpAuth(env) },
  });
  if (!r.ok) return null;
  const { items = [] } = (await r.json()) as { items?: { id: string; status: string; amount: number; created_at: number; notes?: Record<string, string> }[] };
  let pass: Pass | null = null;
  for (const o of items.sort((a, b) => a.created_at - b.created_at)) {
    if (o.status !== 'paid' || o.amount !== PRICE_PAISE || o.notes?.sub !== sub) continue;
    if (o.created_at * 1000 + PASS_MS < Date.now()) continue;
    pass = await grant(env, sub, 'order:' + o.id, o.created_at * 1000);
  }
  return pass;
}

const rzpAuth = (env: Env) => 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET);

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

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(env, req.headers.get('Origin'));
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);

    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return json({ error: 'bad_json' }, 400, h); }

    const user = await googleUser(body.idToken, env);
    if (!user) return json({ error: 'auth' }, 401, h);
    const path = new URL(req.url).pathname;

    if (path === '/api/me') {
      let p = await getPass(env, user.sub);
      if (!p || p.until < Date.now()) p = (await recover(env, user.sub)) ?? p;
      return json({ email: user.email, passUntil: p?.until ?? 0 }, 200, h);
    }

    if (path === '/api/order') {
      const r = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { Authorization: rzpAuth(env), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: PRICE_PAISE,
          currency: 'INR',
          receipt: ('pb_' + user.sub).slice(0, 40),
          notes: { product: 'padhlebeta_unlimited_30d', sub: user.sub, email: user.email },
        }),
      });
      if (!r.ok) return json({ error: 'order' }, 502, h);
      const o = (await r.json()) as { id: string };
      return json({ orderId: o.id, amount: PRICE_PAISE, keyId: env.RAZORPAY_KEY_ID, email: user.email }, 200, h);
    }

    if (path === '/api/verify') {
      const { orderId, paymentId, signature } = body as Record<string, string>;
      if (![orderId, paymentId, signature].every((s) => typeof s === 'string' && s.length < 100))
        return json({ error: 'bad_input' }, 400, h);
      const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, orderId + '|' + paymentId);
      if (!safeEq(expected, signature)) return json({ error: 'signature' }, 400, h);

      // Confirm with Razorpay: order belongs to this user, right amount, captured payment.
      const r = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: rzpAuth(env) },
      });
      if (!r.ok) return json({ error: 'payment_lookup' }, 502, h);
      const p = (await r.json()) as { order_id: string; amount: number; status: string; notes?: Record<string, string> };
      const o = (await (await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
        headers: { Authorization: rzpAuth(env) },
      })).json()) as { notes?: Record<string, string> };
      if (p.order_id !== orderId || p.amount !== PRICE_PAISE || p.status !== 'captured' || o.notes?.sub !== user.sub)
        return json({ error: 'payment_invalid' }, 400, h);

      const pass = await grant(env, user.sub, 'order:' + orderId, Date.now());
      return json({ passUntil: pass.until }, 200, h);
    }

    return json({ error: 'not_found' }, 404, h);
  },
};
