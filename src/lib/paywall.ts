/**
 * Paywall: 1 free PDF per browser (lifetime) (counted in this browser, no login).
 * After that: sign in with Google → pay ₹30 (Razorpay) → unlimited PDFs
 * for 30 days on that Google account, verified by the pay API (worker/).
 * Gate is OFF unless PUBLIC_PAY_API and PUBLIC_GOOGLE_CLIENT_ID are set.
 */

const API: string = (import.meta.env.PUBLIC_PAY_API ?? '').replace(/\/$/, '');
const GOOGLE_ID: string = import.meta.env.PUBLIC_GOOGLE_CLIENT_ID ?? '';
const PAY_LINK: string = import.meta.env.PUBLIC_PAY_LINK ?? '';
/** Anonymous funnel event (no personal data): stage + random browser id + page + price arm. */
export function track(e: string, v: string | number = '') {
  try {
    const api = import.meta.env.PUBLIC_PAY_API; if (!api) return;
    let a = localStorage.getItem('pb_aid'); if (!a) { a = Math.random().toString(36).slice(2, 12); localStorage.setItem('pb_aid', a); }
    navigator.sendBeacon(`${api}/api/ev`, JSON.stringify({ e, a, v, p: location.pathname }));
  } catch { /* ignore */ }
}
/** Regular-price page (₹200), used once the 30-minute launch offer for this account has ended. */
const PAY_LINK_FULL: string = import.meta.env.PUBLIC_PAY_LINK_FULL ?? '';
const MARKUP_RUPEES = 200; // struck-through anchor
const REGULAR_RUPEES = 50; // price after the launch offer
const YEAR_LINK = 'https://pages.razorpay.com/padhlebeta'; // ₹299 lifetime page (reused old page)
const YEAR_RUPEES = 299;
const payHref = (link: string, email: string) => `${link}${link.includes('?') ? '&' : '?'}email=${encodeURIComponent(email)}`;
const mmss = (ms: number) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
const offerOnBase = (endsAt: number) => !!PAY_LINK_FULL && endsAt > Date.now();

/** After the free download: a small, dismissible launch-offer nudge with the real remaining time. */
export function showOfferNudge(email: string, endsAt: number) {
  if (!offerOnBase(endsAt) || document.querySelector('.pbpw__nudge')) return;
  const n = document.createElement('div');
  n.className = 'pbpw__nudge';
  n.setAttribute('role', 'status');
  n.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9998;max-width:min(440px,calc(100vw - 24px));background:var(--bg-elev,#fff);color:var(--fg,#14161f);border:1px solid var(--border,#e3e5ee);border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.2);font:inherit;display:flex;gap:10px;align-items:center';
  n.innerHTML = `<div style="flex:1;font-size:14px;line-height:1.35"><b>✓ Your free PDF is downloaded.</b><br>Launch offer: PadhleBeta Pro <s style="opacity:.6">₹${MARKUP_RUPEES}</s> <b style="color:var(--accent,#3554f5)">₹${PRICE_RUPEES}</b>/month · ends in <b data-t>${mmss(endsAt - Date.now())}</b></div>
    <a href="${payHref(PAY_LINK, email)}" target="_blank" rel="noopener" style="background:var(--accent,#3554f5);color:var(--accent-fg,#fff);border-radius:10px;padding:10px 12px;font-weight:800;text-decoration:none;white-space:nowrap">Get Pro</a>
    <button type="button" aria-label="Close" style="background:none;border:0;font-size:18px;cursor:pointer;color:var(--fg-subtle,#6b7085);min-width:32px;min-height:32px">×</button>`;
  const t = n.querySelector<HTMLElement>('[data-t]')!;
  const iv = window.setInterval(() => { if (!offerOnBase(endsAt)) { clearInterval(iv); n.remove(); } else t.textContent = mmss(endsAt - Date.now()); }, 1000);
  n.querySelector('button')!.addEventListener('click', () => { clearInterval(iv); n.remove(); });
  document.body.appendChild(n);
}
/** Link mode: no keys, no login. Razorpay Payment Page redirects back with ?razorpay_payment_id=… */
const LINK_MODE = !!PAY_LINK && !(API && GOOGLE_ID);
/** Auth mode: Google sign-in, server-counted free PDF, Payment Page + webhook unlocks the account. */
const AUTH_MODE = !!(API && GOOGLE_ID && PAY_LINK);
export const ENABLED = !!(API && GOOGLE_ID) || LINK_MODE;
const PASS_MS = 30 * 864e5;
export const FREE_PER_DAY = 1;
export const PRICE_RUPEES = 30;

const FREE_KEY = 'pb_free_life_v1';
const PASS_KEY = 'pb_pass_v2';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
function read<T>(k: string): T | null {
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; }
}
function write(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
}

type CachedPass = { until: number; email: string };
export function hasPass(): boolean {
  const p = read<CachedPass>(PASS_KEY);
  return !!p && p.until > Date.now();
}
/** This browser had a real (signed-in) Pro pass that has now run out. */
/** Hindi copy for the main paywall card (other strings fall back to English). */
const HI = (() => { try { return (localStorage.getItem('pb-lang2') || '').startsWith('hi'); } catch { return false; } });
const tx = (en: string, hi: string) => (HI() ? hi : en);
function proEnded(): boolean {
  const p = read<CachedPass>(PASS_KEY);
  return !!p && !!p.email && !p.email.startsWith('pay_') && !p.email.startsWith('page:') && p.until <= Date.now();
}
/** Back from paying for a renewal, but this browser still holds the old end date: true until the student signs in once. */
const RENEWED_KEY = 'pb_renewed';
function paidRenewal(): boolean {
  const p = read<CachedPass>(PASS_KEY), r = read<{ until: number }>(RENEWED_KEY);
  return !!p && !!r && r.until === p.until;
}
/** Lifetime count of successful (actually delivered) downloads in this browser. */
function usedToday(): number {
  return read<{ n: number }>(FREE_KEY)?.n ?? 0;
}
/** Came back after using the free PDF on an earlier day (records saved before 24 Dec 2026 have no day: treated as earlier). */
function freeOnEarlierDay(): boolean {
  const f = read<{ n: number; d?: string }>(FREE_KEY);
  return !!f && f.n >= FREE_PER_DAY && f.d !== today();
}

const counted = new WeakSet<Blob>();
/** Auth mode: the server approved one free download; the next download uses it. */
let serverFreeGrant = false;
/** True if this download may go ahead now (counts it against the free quota). */
/** Set by tools when the open file uses a Pro-only option: the logo remover, or files added to it. That download needs Pro. */
export type ProReason = 'logo' | 'add' | 'sheet' | null;
let proOnly: ProReason = null;
/** Added files matter only while the free PDF is unused: everyone else needs Pro anyway and keeps the usual screen. */
export const lockedBy = (): ProReason => (proOnly === 'add' && usedToday() >= FREE_PER_DAY ? null : proOnly);
let wallTracked = false;
let lastCred = '';
let lastCredAt = 0;
let oneTapTried = false;
export function setProOnly(why: ProReason) { proOnly = why; }
/** The student's own page without and with the logo remover, small, for the pay screen. Made and kept on the device. */
let proof: [HTMLCanvasElement, HTMLCanvasElement] | null = null;
export function setProof(p: typeof proof) { proof = p; }
/** Launch-price arm for this browser (50/50, sticky), shown before sign-in and confirmed by the server. */
/** When this browser first saw the launch price; the server starts the account's window from it at sign-in. */
function firstSeen(): number {
  try {
    let t = Number(localStorage.getItem('pb_offer_start'));
    if (!t || t > Date.now()) { t = Date.now(); localStorage.setItem('pb_offer_start', String(t)); }
    return t;
  } catch { return Date.now(); }
}
function browserArm(): number {
  try {
    let a = localStorage.getItem('pb_arm');
    if (a !== '30') { a = '30'; localStorage.setItem('pb_arm', a); } // test ended: everyone ₹30
    return Number(a);
  } catch { return PRICE_RUPEES; }
}
export function allowDownload(blob: Blob): boolean {
  if (!ENABLED || hasPass() || counted.has(blob)) return true;
  if (AUTH_MODE && proOnly === 'logo') { track('logo_dl'); return false; }
  track('dl_try');
  if (AUTH_MODE) {
    if (lockedBy() === 'add' || proOnly === 'sheet') return false;
    if (usedToday() < FREE_PER_DAY) { track('dl_free'); counted.add(blob); write(FREE_KEY, { n: usedToday() + 1, d: today() }); return true; }
    if (!serverFreeGrant) return false;
    serverFreeGrant = false;
    counted.add(blob);
    return true;
  }
  const n = usedToday();
  if (n >= FREE_PER_DAY) return false;
  counted.add(blob);
  write(FREE_KEY, { n: n + 1, d: today() });
  return true;
}

function loadScript(src: string): Promise<void> {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`) && (src.includes('gsi') ? (window as any).google?.accounts : (window as any).Razorpay)) return res();
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => res();
    s.onerror = () => { s.remove(); rej(new Error('load ' + src)); };
    document.head.appendChild(s);
  });
}

import { paywallStrings } from './paywall-i18n';

const HELP = 'teamzenrocket@gmail.com';

async function api<T>(path: string, body: unknown, tries = 1): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await api1<T>(path, body); }
    catch (e) {
      if (i >= tries || (e as Error).message === 'auth') throw e;
      await new Promise((r) => setTimeout(r, 800 * i));
    }
  }
}

async function api1<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j as any).error || 'http_' + r.status);
  return j as T;
}

const CSS = `
.pbpw{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(10,12,20,.6);padding:16px;animation:pbpwIn .15s ease-out}
@keyframes pbpwIn{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.pbpw{animation:none}}
.pbpw__box{font-family:var(--font-ui,inherit);background:var(--bg-elev,#fff);color:var(--fg,#14161f);border:1px solid var(--border,rgba(0,0,0,.06));max-width:392px;width:100%;max-height:calc(100dvh - 32px);overflow:auto;border-radius:24px;padding:0 24px 10px;text-align:center;box-shadow:0 30px 80px rgba(8,10,30,.45)}
.pbpw__box:focus{outline:none}
.pbpw__emoji{margin:0 -24px}
.pbpw__emoji .pbpw__hero{margin:0}
html[data-theme='dark'] .pbpw__pro{background:rgba(255,255,255,.08);color:rgba(255,255,255,.75)}html[data-theme='dark'] .pbpw__pro b{color:#fff}html[data-theme='dark'] [data-g]{color-scheme:light}.pbpw [hidden]{display:none!important}@media (max-width:640px){.pbpw__pill{bottom:calc(88px + env(safe-area-inset-bottom));font-size:14px;padding:11px 16px}}
.pbpw__hero{margin:0 -24px;padding:22px 24px 20px;background:radial-gradient(120% 140% at 0% 0%,#4f6bff 0%,#2a2f8f 45%,#0d1030 100%);color:#fff;text-align:left;position:relative;overflow:hidden}
.pbpw__hero:after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,102,.35),transparent 70%)}
.pbpw__badge{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:linear-gradient(90deg,#ffd666,#ffb347);color:#2b1d00}
.pbpw__ht{font-size:22px;font-weight:800;line-height:1.2;margin:12px 0 4px;letter-spacing:-.01em}
.pbpw__hs{font-size:13.5px;opacity:.82}
.pbpw__hs s{opacity:.7}
.pbpw__proof{display:flex;gap:10px;margin-top:10px;position:relative;z-index:1}
.pbpw__proof figure{flex:1;min-width:0;margin:0;text-align:center}
.pbpw__proof canvas{display:block;width:100%;height:auto;border-radius:8px;background:#fff}
.pbpw__proof figcaption{margin-top:5px;font-size:12.5px;font-weight:700;line-height:1.4}
.pbpw__proof figure+figure figcaption{color:#ffdd7a}
@media (max-height:700px){.pbpw__hero:has(.pbpw__proof){padding:14px 24px 12px}.pbpw__hero:has(.pbpw__proof) .pbpw__badge{display:none}.pbpw__hero:has(.pbpw__proof) .pbpw__ht{margin-top:0;font-size:19px}.pbpw__proof{margin-top:8px}.pbpw__proof canvas{height:52px;object-fit:cover;object-position:center}}
.pbpw__price{font-size:52px;font-weight:800;line-height:1;margin:22px 0 8px;color:var(--fg,#14161f);letter-spacing:-.03em;display:flex;align-items:baseline;justify-content:center;gap:2px}
.pbpw__price s{color:var(--fg-subtle,#8a8fa3)}
.pbpw__per{font-size:.3em;font-weight:600;color:var(--fg-subtle,#6b7085);margin-left:4px;letter-spacing:0}
.pbpw__chai{font-size:14px;font-weight:600;color:var(--fg-muted,#3a3f52);margin:-2px 0 10px}
.pbpw__pro{display:inline-block;font-size:12.5px;color:var(--fg-subtle,#6b7085);background:var(--bg-sunken,#f3f4f8);border-radius:999px;padding:6px 12px;margin:2px 0 14px}
.pbpw__pro b{color:var(--fg,#14161f);font-weight:700}
.pbpw__rs{font-size:.55em;align-self:flex-start;margin-top:.12em}
.pbpw__ftimer{display:flex;width:max-content;margin:0 auto 12px;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#8a4b00;background:#fff4e0;border:1px solid #ffd9a0;border-radius:999px;padding:6px 12px}html[data-theme='dark'] .pbpw__ftimer{color:#ffc978;background:rgba(255,179,71,.12);border-color:rgba(255,179,71,.3)}.pbpw__ftimer b{font-variant-numeric:tabular-nums;font-size:14px}.pbpw__sub{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#8a4b00;background:#fff4e0;border:1px solid #ffd9a0;border-radius:999px;padding:6px 12px;margin:0 0 16px}
html[data-theme='dark'] .pbpw__sub{color:#ffc978;background:rgba(255,179,71,.12);border-color:rgba(255,179,71,.3)}
.pbpw__sub b{font-variant-numeric:tabular-nums;font-size:14px}
.pbpw__then{opacity:.7;font-weight:500}
.pbpw__dot{width:8px;height:8px;border-radius:50%;background:#ff7a1a;box-shadow:0 0 0 0 rgba(255,122,26,.6);animation:pbpwPulse 1.6s infinite}
@keyframes pbpwPulse{70%{box-shadow:0 0 0 8px rgba(255,122,26,0)}100%{box-shadow:0 0 0 0 rgba(255,122,26,0)}}
.pbpw__h{margin:0 0 6px}
.pbpw__feat{list-style:none;padding:0;margin:14px 0 10px;text-align:left;display:grid;gap:9px}
.pbpw__feat li{position:relative;padding-left:28px;font-size:14.5px;line-height:1.35;color:var(--fg,#14161f)}
.pbpw__feat li:before{content:"✓";position:absolute;left:0;top:0;width:19px;height:19px;border-radius:50%;background:#e7f7ee;color:#12804a;font-size:12px;font-weight:900;display:grid;place-items:center}
html[data-theme='dark'] .pbpw__feat li:before{background:rgba(18,128,74,.25);color:#5be19a}
.pbpw__p{font-size:13px;line-height:1.45;margin:0 0 12px;color:var(--fg-subtle,#6b7085)}
.pbpw__btn{display:block;width:100%;border:0;border-radius:14px;padding:15px;font:inherit;font-size:17px;font-weight:800;background:linear-gradient(180deg,#4a63ff,#2f45e0);color:#fff;cursor:pointer;box-shadow:0 8px 20px rgba(53,84,245,.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .1s}
.pbpw__btn:hover{transform:translateY(-1px)}
.pbpw__btn:focus-visible{outline:3px solid var(--accent,#3554f5);outline-offset:2px}
.pbpw__btn:disabled{opacity:.6;cursor:default}
.pbpw__btn[data-go]{margin-bottom:4px}@media (max-height:700px){.pbpw__btn[data-go]{padding:10px 12px;font-size:16px}}
.pbpw__g{display:flex;justify-content:center;min-height:44px;margin:0 auto 4px}
.pbpw__trust{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;font-size:12px;font-weight:600;color:var(--fg-muted,#3a3f52);margin:12px 0 4px}
.pbpw__fine{font-size:11.5px;color:var(--fg-subtle,#6b7085);margin:6px 0 0;line-height:1.5}
body:has([data-cs-ws]:not([hidden])) .pbpw__pill{display:none!important}.pbpw__pill{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));white-space:nowrap;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis;transform:translateX(-50%);z-index:9998;border:0;border-radius:999px;padding:12px 18px;font:inherit;font-weight:800;font-size:15px;background:var(--accent,#3554f5);color:var(--accent-fg,#fff);box-shadow:var(--shadow-xl,0 10px 30px rgba(0,0,0,.25));cursor:pointer}
.pbpw__msg{font-size:13px;color:var(--fg-subtle,#6b7085);margin:10px 0 0;min-height:1em}
.pbpw__msg:not(:empty){position:sticky;bottom:0;z-index:2;margin:8px -24px 0;padding:8px 24px;background:var(--bg-elev,#fff);font-size:14px;font-weight:600;color:var(--fg,#14161f)}
.pbpw__msg--err:not(:empty){color:#b42318}
.pbpw__retry{display:block;width:100%;max-width:280px;margin:0 auto;min-height:44px;border:1.5px solid var(--accent,#3554f5);border-radius:999px;background:none;color:var(--accent,#3554f5);font:inherit;font-size:15px;font-weight:700;cursor:pointer}
html[data-theme='dark'] .pbpw__msg--err:not(:empty){color:#ff8a80}
.pbpw--file .pbpw__feat{margin-bottom:18px}
.pbpw__file{display:flex;align-items:center;gap:11px;margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);position:relative;z-index:1}
.pbpw__file svg{flex:none}
.pbpw__file div{min-width:0}
.pbpw__file b{display:block;font-size:14px;font-weight:700;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pbpw__file span{display:block;font-size:12.5px;line-height:1.5;opacity:.85}
.pbpw__x{background:none;border:0;color:var(--fg-subtle,#6b7085);font:inherit;font-size:14px;font-weight:600;min-height:44px;padding:12px 16px;cursor:pointer}
.pbpw__x:hover{color:var(--fg,#14161f)}
@media (max-width:480px) and (max-height:625px){.pbpw__intro .pbpw__hero{padding:14px 24px 13px}.pbpw__intro .pbpw__ht{margin:8px 0 2px;font-size:20px}.pbpw__intro .pbpw__price{font-size:44px;margin:12px 0 6px!important}.pbpw__intro .pbpw__chai{font-size:12.5px;margin:0 -12px 8px}.pbpw__intro .pbpw__ftimer{margin-bottom:8px;padding:4px 12px}.pbpw__intro .pbpw__feat{margin:8px 0;gap:6px}.pbpw__intro .pbpw__feat li{font-size:13.5px;line-height:1.35}.pbpw__intro .pbpw__pro{font-size:12px;margin:0 -8px 10px;padding:5px 10px}}
`;

/** After closing the offer, keep the processed PDF one tap away. */
function showPill(onUnlocked: () => void, premiumOnly = false, fileName = '', why: ProReason = null) {
  document.querySelector('.pbpw__pill')?.remove();
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pbpw__pill';
  b.textContent = premiumOnly ? '★ Unlock PadhleBeta Pro' : '🔒 Your PDF is ready · Unlock Pro';
  b.addEventListener('click', () => { b.remove(); showPaywall(onUnlocked, premiumOnly, fileName, why); });
  if (aboveUpload(b, true)) b.style.cssText = 'position:static;display:block;transform:none;margin:8px auto 16px;max-width:100%';
  else document.body.appendChild(b);
}

/** Floating at the bottom, the button (on phones) and the renewal bar (everywhere) cover "Choose PDF" and "Choose images": sit just above the upload box instead. */
function aboveUpload(el: HTMLElement, phonesOnly = false) {
  const box = (!phonesOnly || matchMedia('(max-width: 860px)').matches) && document.querySelector('[data-cs-drop]');
  if (!box) return false;
  box.before(el);
  return true;
}

/** Show the ₹30 offer; onUnlocked runs once the account has an active pass. */
/** `why`: the file waiting behind this screen has added files, even if they are unticked or closed by now. */
/** `fromBar`: opened from the renewal bar only to sign in and fetch the new end date. */
export function showPaywall(onUnlocked: () => void, premiumOnly = false, fileName = '', why: ProReason = null, fromBar = false) {
  const lock = lockedBy() ?? (why === 'add' && usedToday() < FREE_PER_DAY ? 'add' : null);
  if (AUTH_MODE && (usedToday() >= FREE_PER_DAY || lock)) premiumOnly = true;
  if (document.querySelector('.pbpw')) return;
  let sync = fromBar || paidRenewal(); // already renewed: ask for the sign-in, not for the money again
  const oldUntil = read<CachedPass>(PASS_KEY)?.until ?? 0;
  if (!fromBar && !wallTracked) { wallTracked = true; if (lock) track('wall', lock); else track('wall'); }
  const s = paywallStrings(PRICE_RUPEES, FREE_PER_DAY);
  document.querySelector('.pbpw__pill')?.remove();
  if (!document.getElementById('pbpw-css')) {
    const st = document.createElement('style');
    st.id = 'pbpw-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const wrap = document.createElement('div');
  wrap.className = 'pbpw';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  const addTitle = tx('Adding files is a Pro feature', 'फ़ाइलें जोड़ना Pro फ़ीचर है');
  const sheetTitle = tx('You picked a Pro design or feature', 'आपने Pro डिज़ाइन या फ़ीचर चुना है');
  wrap.setAttribute('aria-label', lock === 'add' ? addTitle : lock === 'sheet' ? sheetTitle : 'PadhleBeta Pro');
  wrap.innerHTML = `
    <div class="pbpw__box" tabindex="-1">
      <div class="pbpw__emoji"><div class="pbpw__hero" aria-hidden="true"><span class="pbpw__badge">★ PadhleBeta PRO</span><div class="pbpw__ht">Unlimited PDFs. Every tool.</div><div class="pbpw__hs">Your rank won't wait. Neither should your notes.</div></div></div>
      <div class="pbpw__price" id="pbpw-price"><span class="pbpw__rs">₹</span>${PRICE_RUPEES}<span class="pbpw__per">${s.per}</span></div>
      <p class="pbpw__chai">☕ Less than a samosa &amp; chai</p>
      <p class="pbpw__sub">${s.sub}</p>
      <div class="pbpw__h" id="pbpw-h"><ul class="pbpw__feat"><li>Unlimited PDF downloads for 30 days</li><li>${lock === 'sheet' ? 'All Pro designs, class printing, your own logo' : lock === 'add' ? 'Add files, remove logos &amp; watermarks' : 'Logo &amp; watermark remover'}</li><li>Print-ready white A4, saves up to 60% ink</li><li>Every exam-form tool, on all your devices</li></ul></div>
      <p class="pbpw__p" id="pbpw-p">${s.p2}</p>
      <div data-step></div>
      <p class="pbpw__msg" data-msg aria-live="polite"></p>
      <button type="button" class="pbpw__x" data-close>${s.no}</button>
    </div>`;
  const step = wrap.querySelector<HTMLElement>('[data-step]')!;
  const msg = wrap.querySelector<HTMLElement>('[data-msg]')!;
  const say = (t: string, err = false, reveal = err) => {
    msg.textContent = t;
    msg.classList.toggle('pbpw__msg--err', err);
    // Small phones: scroll the card down so the message and the button to press are both in view.
    if (t && reveal) { const box = wrap.querySelector<HTMLElement>('.pbpw__box')!; box.scrollTop = box.scrollHeight; }
  };
  const opener = document.activeElement as HTMLElement | null;
  const prevOverflow = document.body.style.overflow;
  let unlocked = false;
  // Phone back button closes the card instead of leaving the tool (and losing the PDF).
  let popped = false;
  const onPop = () => { popped = true; close(); };
  try { history.pushState({ pbpw: 1 }, ''); window.addEventListener('popstate', onPop); } catch { /* ignore */ }
  const close = () => {
    if (!wrap.isConnected) return;
    window.removeEventListener('popstate', onPop);
    if (!popped && history.state?.pbpw) history.back();
    if (!unlocked && !fromBar) track('close');
    if (!unlocked && !fromBar) showPill(onUnlocked, premiumOnly, fileName, lock);
    wrap.remove();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = prevOverflow;
    opener?.focus?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const f = [...wrap.querySelectorAll<HTMLElement>('button,[href],iframe,[tabindex]:not([tabindex="-1"])')].filter((el) => !(el as HTMLButtonElement).disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  wrap.querySelector('[data-close]')!.addEventListener('click', close);

  const unlock = (until: number, email: string) => {
    track('unlock', sync ? 'renewed' : '');
    unlocked = true;
    write(PASS_KEY, { until, email } satisfies CachedPass);
    document.querySelector('.pb-renew')?.remove(); // its end date is the old one
    close();
    onUnlocked();
    // Lifetime passes end about 100 years ahead: a bare "2 Dec" would look already over.
    const lifetime = until - Date.now() > 5 * 365 * 864e5;
    proToast(lifetime ? '✓ Pro unlocked for lifetime. Unlimited PDFs!' : `✓ Pro unlocked till ${new Date(until).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}. Unlimited PDFs!`);
  };

  const showPay = (idToken: string, email: string) => {
    step.innerHTML = `<button type="button" class="pbpw__btn" data-pay>${s.pay}</button>
      <p class="pbpw__fine">${s.fine} ${HELP}</p>`;
    say(`Signed in as ${email}`);
    const btn = step.querySelector<HTMLButtonElement>('[data-pay]')!;
    btn.focus();
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Opening…';
      try {
        await loadScript('https://checkout.razorpay.com/v1/checkout.js');
        const o = await api<{ orderId: string; amount: number; keyId: string }>('/api/order', { idToken });
        const rzp = new (window as any).Razorpay({
          key: o.keyId,
          order_id: o.orderId,
          amount: o.amount,
          currency: 'INR',
          name: 'PadhleBeta',
          description: 'Unlimited PDFs · 1 month',
          prefill: { email },
          theme: { color: '#3554f5' },
          handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            say('Payment received — unlocking…');
            try {
              const v = await api<{ passUntil: number }>('/api/verify', {
                idToken, orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature,
              }, 3);
              unlock(v.passUntil, email);
            } catch {
              say(`Paid ✓ but unlock is slow. Sign in again with the same Google account in a minute — it will unlock. Still stuck? ${HELP} · ID ${r.razorpay_payment_id}`, true);
            }
          },
          modal: { ondismiss: () => { btn.disabled = false; btn.textContent = s.pay; } },
        });
        rzp.open();
      } catch (e) {
        btn.disabled = false;
        btn.textContent = s.pay;
        if ((e as Error).message === 'auth') { close(); showPaywall(onUnlocked, premiumOnly, fileName, lock); return; } // token expired → sign in again
        say('Could not open payment. Check internet and try again.', true);
      }
    });
  };

  if (AUTH_MODE) {
    let token = '';
    let poll = 0;
    const stop = () => { clearInterval(poll); window.removeEventListener('focus', check); };
    const check = async () => {
      if (!wrap.isConnected) return stop();
      if (!token || unlocked) return;
      try {
        const me = await api<{ email: string; passUntil: number }>('/api/me', { idToken: token });
        if (me.passUntil > Date.now() && !(sync && me.passUntil <= oldUntil)) { stop(); unlock(me.passUntil, me.email); }
      } catch (e) { if ((e as Error).message === 'auth') signInAgain(); /* anything else: keep waiting */ }
    };
    /** Google sign-ins last about an hour. If the student pays after that, ask for a fresh sign-in instead of waiting forever. */
    const signInAgain = () => {
      if (!token || unlocked || !wrap.isConnected) return;
      stop();
      token = '';
      lastCred = '';
      const box = document.createElement('div');
      box.className = 'pbpw__g';
      box.dataset.g = '';
      box.style.marginTop = '14px';
      step.append(box);
      (window as any).google.accounts.id.renderButton(box, GBTN());
      say(tx('Your sign-in has expired. Already paid? Sign in again to unlock.', 'आपका साइन-इन एक्सपायर हो गया। पेमेंट कर दिया है? अनलॉक करने के लिए फिर से साइन इन करें।'), true);
    };
    const GBTN = () => ({ theme: document.documentElement.dataset.theme === 'dark' ? 'filled_black' : 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', width: 280, locale: (localStorage.getItem('pb-lang2') || 'en') });
    // Before sign-in: a simple "your PDF is ready" screen; the price shows only if the free PDF is used.
    const offer = [...wrap.querySelectorAll<HTMLElement>('.pbpw__emoji,.pbpw__price,.pbpw__chai,.pbpw__h,.pbpw__p,.pbpw__sub')];
    offer.forEach((el) => (el.hidden = true));
    const intro = document.createElement('div');
    intro.className = 'pbpw__intro'; // small phones: tighter spacing so the Google button shows without scrolling
    intro.innerHTML = `<div class="pbpw__hero" aria-hidden="true"><span class="pbpw__badge">★ PadhleBeta PRO</span><div class="pbpw__ht">Your PDF is ready</div><div class="pbpw__hs">Your first PDF is free</div></div><p class="pbpw__p" style="margin:18px 0 14px">Sign in with Google to download it.</p>`;
    if (premiumOnly) intro.innerHTML = `<div class="pbpw__hero" aria-hidden="true"><span class="pbpw__badge">★ PadhleBeta PRO</span><div class="pbpw__ht">${lock === 'logo' ? tx('Logo remover is a Pro feature', 'लोगो हटाना Pro फ़ीचर है') : lock === 'add' ? addTitle : lock === 'sheet' ? sheetTitle : proEnded() ? tx('Your Pro has ended', 'आपका Pro खत्म हो गया') : tx('You\'ve used your free PDF', 'आपकी फ्री PDF इस्तेमाल हो गई')}</div><div class="pbpw__hs">${lock === 'logo' ? tx('Remove coaching logos &amp; watermarks from every page.', 'हर पेज से कोचिंग लोगो और वॉटरमार्क हटाएँ।') : lock === 'add' ? tx('Join more files into this one.', 'और फ़ाइलें इसी में जोड़ें।') : lock === 'sheet' ? tx('Your sheet is ready. Unlock it and every other Pro design.', 'आपकी शीट तैयार है। इसे और बाकी सभी Pro डिज़ाइन अनलॉक करें।') : proEnded() ? tx('Renew to keep unlimited PDFs and every tool.', 'अनलिमिटेड PDF और सारे टूल्स के लिए रिन्यू करें।') : tx('Toppers don&#39;t stop at one PDF.', 'टॉपर्स एक PDF पर नहीं रुकते।')}</div></div><div class="pbpw__price" style="margin-top:18px"><s style="font-size:.4em;opacity:.55;margin-right:6px;font-weight:700">₹${MARKUP_RUPEES}</s><span class="pbpw__rs">₹</span><span data-fp>${browserArm()}</span><span class="pbpw__per">${s.per}</span></div><p class="pbpw__chai">${tx('☕ Less than a samosa &amp; chai · launch price', '☕ एक समोसा-चाय से भी कम · लॉन्च प्राइस')}</p><p class="pbpw__ftimer" data-ft><span class="pbpw__dot"></span>${tx('Launch price ends in', 'लॉन्च प्राइस खत्म होने में')} <b data-ftt>30:00</b></p><ul class="pbpw__feat"><li>${tx('Unlimited PDF downloads for 30 days', '30 दिन तक अनलिमिटेड PDF डाउनलोड')}</li><li>${lock === 'sheet' ? tx('All Pro designs, class printing, your own logo', 'सभी Pro डिज़ाइन, पूरी क्लास की प्रिंटिंग, अपना लोगो') : lock === 'add' ? tx('Add files, remove logos &amp; watermarks', 'फ़ाइलें जोड़ें, लोगो और वॉटरमार्क हटाएँ') : tx('Logo &amp; watermark remover', 'लोगो और वॉटरमार्क हटाने का टूल')}</li><li>${tx('Print-ready white A4, saves up to 60% ink', 'प्रिंट के लिए तैयार सफ़ेद A4, 60% तक इंक बचत')}</li><li>${tx('Every exam-form tool, on all your devices', 'हर एग्ज़ाम-फ़ॉर्म टूल, आपके सभी डिवाइस पर')}</li></ul><p class="pbpw__pro">${tx('Sign in to pay · Already Pro? <b>Sign in to unlock</b>', 'पेमेंट के लिए साइन इन करें · पहले से Pro? <b>साइन इन करके अनलॉक करें</b>')}</p>`;
    if (sync) intro.innerHTML = `<div class="pbpw__hero" aria-hidden="true"><span class="pbpw__badge">★ PadhleBeta PRO</span><div class="pbpw__ht">${paidRenewal() ? tx('Payment received', 'पेमेंट मिल गया') : tx('Already renewed?', 'पहले ही रिन्यू कर लिया?')}</div></div><p class="pbpw__p" style="margin:18px 0 14px;font-size:15px">${tx('Sign in once to update your Pro. Use the Gmail you paid with.', 'अपना Pro अपडेट करने के लिए एक बार साइन इन करें। वही Gmail चुनें जिससे पेमेंट किया था।')}</p>`;
    if (!sync && premiumOnly && lock === 'logo' && proof) {
      const row = document.createElement('div');
      row.className = 'pbpw__proof';
      [tx('Your page now', 'अभी आपका पेज'), tx('With Pro', 'Pro के साथ')].forEach((label, i) => { const f = document.createElement('figure'), c = document.createElement('figcaption'); c.textContent = label; f.append(proof![i], c); row.append(f); });
      intro.querySelector('.pbpw__hero')!.append(row);
      intro.querySelector<HTMLElement>('.pbpw__hs')!.hidden = true;
    }
    wrap.querySelector('.pbpw__box')!.prepend(intro);
    // First-card countdown (before sign-in). Same window continues after sign-in (server honours firstSeen()).
    if (premiumOnly) {
      const ends = firstSeen() + 30 * 60e3;
      let shown = false; // card is added to the page just after this runs
      const tick = () => {
        if (!wrap.isConnected) { if (shown) clearInterval(tid); return; }
        shown = true;
        const ft = wrap.querySelector<HTMLElement>('[data-ft]');
        if (!ft) return;
        if (proEnded()) { ft.hidden = true; const ch = wrap.querySelector('.pbpw__chai'); if (ch) ch.innerHTML = tx('☕ Renewal price for returning students', '☕ पुराने स्टूडेंट्स के लिए रिन्यूअल प्राइस'); return clearInterval(tid); }
        const left = ends - Date.now();
        if (left <= 0) { ft.hidden = true; const fp = wrap.querySelector('[data-fp]'); if (fp) fp.textContent = String(REGULAR_RUPEES); const gp = wrap.querySelector('[data-gp]'); if (gp) gp.textContent = String(REGULAR_RUPEES); const ch = wrap.querySelector('.pbpw__chai'); if (ch) ch.innerHTML = tx('☕ Less than a samosa &amp; chai', '☕ एक समोसा-चाय से भी कम'); return clearInterval(tid); }
        const b = ft.querySelector('[data-ftt]'); if (b) b.textContent = mmss(left);
      };
      const tid = setInterval(tick, 1000); tick(); requestAnimationFrame(tick); // second call runs once the card is on the page (no 30:00 / ₹30 flash)
    }
    const payStep = (email: string, endsAt: number, launch = PRICE_RUPEES, group = 'A', hadPro = false) => {
      const renew = hadPro || proEnded(); // also when the old pass was bought on another phone; returning students renew at ₹30 (user decision 20 Dec)
      const offerOn = (e: number) => renew || offerOnBase(e);
      if (renew) launch = 30;
      const LAUNCH_LINKS: Record<number, string> = { 30: PAY_LINK };
      if (!LAUNCH_LINKS[launch]) launch = PRICE_RUPEES;
      track('offer', launch);
      track('grp', group);
      write('pb_grp', group);
      const ht = wrap.querySelector<HTMLElement>('.pbpw__emoji .pbpw__hs'); if (ht) ht.textContent = `Don't let ₹${launch} stand between you and your dream college.`;
      const strike = `<s style="font-size:.4em;opacity:.55;margin-right:6px;font-weight:700">₹${MARKUP_RUPEES}</s>`;
      intro.remove();
      offer.forEach((el) => (el.hidden = false));
      if (renew) {
        wrap.querySelector<HTMLElement>('.pbpw__emoji .pbpw__ht')!.textContent = tx('Renew your Pro', 'अपना Pro रिन्यू करें');
        wrap.querySelector<HTMLElement>('.pbpw__p')!.textContent = tx('Welcome back! ₹30 is your price as a returning student.', 'फिर से स्वागत है! पुराने स्टूडेंट्स के लिए कीमत ₹30 है।');
      }
      // Added files lock only while the free PDF is still there, so "You've used your free PDF" would be untrue.
      if (lock === 'add' || lock === 'sheet') wrap.querySelector<HTMLElement>('.pbpw__p')!.hidden = true;
      // Students back from an earlier day see the PDF they came for (user approved 24 Dec). Pro-only options, renewals and non-PDF files keep the usual header.
      if (premiumOnly && !lock && !renew && /\.pdf$/i.test(fileName) && freeOnEarlierDay()) {
        const hero = wrap.querySelector<HTMLElement>('.pbpw__emoji .pbpw__hero')!;
        wrap.classList.add('pbpw--file');
        hero.querySelector('.pbpw__ht')!.textContent = tx('Your PDF is ready', 'आपकी PDF तैयार है');
        hero.querySelector('.pbpw__hs')?.remove();
        hero.querySelector('.pbpw__file')?.remove(); // two sign-ins at once: show it only once
        const f = document.createElement('div');
        f.className = 'pbpw__file';
        f.innerHTML = `<svg width="28" height="34" viewBox="0 0 28 34"><path d="M4 0h14l10 10v20a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#fff"/><path d="M18 0l10 10h-7a3 3 0 0 1-3-3z" fill="#c9d1ff"/><path d="M6 17h16M6 22h16M6 27h10" stroke="#3554f5" stroke-width="2" stroke-linecap="round"/></svg><div><b></b><span>${tx('Unlock to download', 'डाउनलोड के लिए अनलॉक करें')}</span></div>`;
        f.querySelector('b')!.textContent = fileName.replace(/-(?:light|print-ready)(?=\.pdf$)/i, ''); // their own file name, never as HTML
        hero.append(f);
        wrap.querySelector<HTMLElement>('.pbpw__p')!.hidden = true;
      }
      const priceEl = wrap.querySelector<HTMLElement>('.pbpw__price')!;
      const subEl = wrap.querySelector<HTMLElement>('.pbpw__sub')!;
      const hEl = wrap.querySelector<HTMLElement>('.pbpw__h')!;
      let tick = 0;
      const render = () => {
        const on = offerOn(endsAt);
        if (on) {
          priceEl.innerHTML = `${strike}<span class="pbpw__rs">₹</span>${launch}<span class="pbpw__per">${s.per}</span>`;
          subEl.innerHTML = renew ? 'Renewal price · One-time payment · No auto-renew' : `<span class="pbpw__dot"></span>Launch price ends in <b data-t>${mmss(endsAt - Date.now())}</b>`;
        } else {
          priceEl.innerHTML = `${strike}<span class="pbpw__rs">₹</span>${PRICE_LINK_PRICE()}<span class="pbpw__per">${s.per}</span>`;
          subEl.textContent = 'One-time payment · No auto-renew';
          const ht2 = wrap.querySelector<HTMLElement>('.pbpw__emoji .pbpw__hs'); if (ht2) ht2.textContent = `Don't let ₹${PRICE_LINK_PRICE()} stand between you and your dream college.`;
        }
        return on;
      };
      const PRICE_LINK_PRICE = () => (PAY_LINK_FULL ? REGULAR_RUPEES : launch);
      const link = () => (offerOn(endsAt) || !PAY_LINK_FULL ? (LAUNCH_LINKS[launch] ?? PAY_LINK) : PAY_LINK_FULL);
      const payLabel = () => s.pay.replace(String(PRICE_RUPEES), String(offerOn(endsAt) || !PAY_LINK_FULL ? launch : REGULAR_RUPEES));
      if (render() && !renew) tick = window.setInterval(() => {
        if (!wrap.isConnected) return clearInterval(tick);
        const t = wrap.querySelector('[data-t]');
        if (offerOn(endsAt)) { if (t) t.textContent = mmss(endsAt - Date.now()); }
        else { clearInterval(tick); render(); const a = step.querySelector<HTMLAnchorElement>('[data-pay]'); if (a) { a.href = payHref(link(), email); a.textContent = payLabel(); } }
      }, 1000);
      const href = payHref(link(), email);
      step.innerHTML = `<a class="pbpw__btn" data-pay href="${href}" target="_blank" rel="noopener" style="text-decoration:none">${payLabel()}</a>
        <div class="pbpw__trust"><span>🔒 Secured by Razorpay</span><span>UPI · Cards · Netbanking</span></div><p class="pbpw__fine">Unlocks in seconds for <b>${email.replace(/[<>&"]/g, '')}</b> · No auto-renew</p>`;
      step.querySelector<HTMLElement>('[data-pay]')!.addEventListener('click', () => { track('pay_click', offerOn(endsAt) ? launch : REGULAR_RUPEES); say('Waiting for payment… this unlocks by itself.', false, true); });
      if (group === 'B') {
        const y = document.createElement('a');
        y.href = payHref(YEAR_LINK, email); y.target = '_blank'; y.rel = 'noopener';
        y.innerHTML = `or <b style="color:#1d7a46">₹${YEAR_RUPEES} for lifetime</b> <span style="background:#e6f6ec;color:#1d7a46;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:800;margin-left:4px">pay once, Pro forever</span>`;
        y.style.cssText = 'display:block;text-align:center;margin:10px auto 2px;font-size:15px;color:inherit;text-decoration:none;border:1.5px solid #bfe5cc;border-radius:12px;padding:9px 10px;max-width:320px;background:#f6fcf8';
        y.addEventListener('click', () => { track('pay_click', YEAR_RUPEES); say('Waiting for payment… this unlocks by itself.', false, true); });
        step.querySelector('[data-pay]')!.insertAdjacentElement('afterend', y);
      }
      step.querySelector<HTMLElement>('[data-pay]')!.focus();
      poll = window.setInterval(check, 4000);
      window.addEventListener('focus', check);
    };
    /** Signed in, but the server has no new payment yet: keep checking, and leave a way to pay if nothing was paid. */
    const notYet = (me: { email: string; passUntil: number; offerEndsAt?: number; group?: string }) => {
      clearInterval(poll);
      poll = window.setInterval(check, 4000);
      step.querySelector('[data-unpaid]')?.remove();
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pbpw__x';
      b.dataset.unpaid = '';
      b.textContent = tx('I have not paid yet', 'मैंने अभी पेमेंट नहीं किया');
      b.addEventListener('click', () => {
        stop();
        sync = false;
        try { localStorage.removeItem(RENEWED_KEY); } catch { /* ignore */ }
        if (me.passUntil > Date.now()) { close(); document.querySelector('.pb-renew')?.remove(); renewNudge(); return; }
        say('');
        payStep(me.email, me.offerEndsAt ?? 0, PRICE_RUPEES, me.group === 'B' ? 'B' : 'A', me.passUntil > 0);
      });
      step.append(b);
      say(tx(`No new payment found yet for ${me.email}. Just paid? It can take a minute, keep this open. Paid with another Gmail? Sign in with that one.`, `${me.email} पर अभी नया पेमेंट नहीं दिखा। अभी पेमेंट किया है? एक मिनट लग सकता है, इसे खुला रखें। दूसरे Gmail से किया था? उसी से साइन इन करें।`), false, true);
    };
    step.innerHTML = `<div class="pbpw__g" data-g></div>`;
    // Test: 1 in 10 browsers see one clear pay button first; Google sign-in appears after it is tapped. Price, payment and unlocking are the same.
    if (premiumOnly && !sync && !lock && !proEnded() && !(lastCred && Date.now() - lastCredAt < 50 * 60e3)) {
      let arm = read<string>('pb_go'); if (arm !== 'A' && arm !== 'B') write('pb_go', (arm = Math.random() < 0.1 ? 'B' : 'A'));
      track('save_offer', `go${arm}:seen`);
      if (arm === 'B') {
        const ask = intro.querySelector<HTMLElement>('.pbpw__pro'), first = document.createElement('button'), g = step.querySelector<HTMLElement>('[data-g]')!;
        first.type = 'button'; first.className = 'pbpw__btn'; first.dataset.go = '';
        first.innerHTML = `${tx('Continue to pay', 'पेमेंट के लिए आगे बढ़ें')} ₹<span data-gp>${firstSeen() + 30 * 60e3 > Date.now() ? browserArm() : REGULAR_RUPEES}</span> · UPI / Card`;
        g.style.cssText = 'height:0;min-height:0;overflow:hidden;visibility:hidden;margin:0 auto'; if (ask) ask.innerHTML = tx('Already Pro? <b>The same button unlocks it, no new payment</b>', 'पहले से Pro? <b>इसी बटन से अनलॉक होगा, दोबारा पेमेंट नहीं</b>');
        first.addEventListener('click', () => {
          track('save_offer', 'goB:tap'); first.remove(); g.style.cssText = '';
          if (ask) { ask.innerHTML = `<b>${tx('Where should we add your Pro?', 'आपका Pro किस अकाउंट में जोड़ें?')}</b><br>${tx('Choose your Google account. Payment is the next step.', 'अपना Google अकाउंट चुनें। अगले स्टेप में पेमेंट है।')}`; }
          g.scrollIntoView({ block: 'nearest' });
        });
        step.prepend(first);
      }
    }
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    wrap.querySelector<HTMLElement>('.pbpw__box')!.focus();
    const GSI = 'https://accounts.google.com/gsi/client';
    let run = 0;
    const buttonShown = () => !!step.querySelector('[data-g] iframe, [data-g] div[role=button]');
    /** Google's button did not appear: say so and offer another try (never once the student has signed in). */
    const offerRetry = () => {
      const box = step.querySelector<HTMLElement>('[data-g]');
      if (!box || token || !wrap.isConnected || buttonShown()) return;
      box.innerHTML = `<button type="button" class="pbpw__retry">${tx('Try again', 'फिर से कोशिश करें')}</button>`;
      box.firstElementChild!.addEventListener('click', () => {
        if (!(window as any).google?.accounts) document.querySelector(`script[src="${GSI}"]`)?.remove();
        box.innerHTML = '';
        startGoogle();
      });
      say(tx('Google sign-in did not load. Check your internet and try again.', 'Google साइन-इन लोड नहीं हुआ। इंटरनेट देखें और फिर कोशिश करें।'), true);
    };
    const startGoogle = () => {
    const mine = ++run;
    say(tx('Loading Google sign-in…', 'Google साइन-इन लोड हो रहा है…'));
    setTimeout(() => { if (mine === run) offerRetry(); }, 8000);
    loadScript(GSI)
      .then(() => {
        if (mine !== run || !wrap.isConnected) return; // a newer try took over, or the card was closed
        const g = (window as any).google.accounts.id;
        const cb = async ({ credential }: { credential: string }) => {
            token = credential;
            if (credential !== lastCred) { track('signin'); lastCred = credential; lastCredAt = Date.now(); }
            say('Checking your account…');
            try {
              const me = await api<{ email: string; passUntil: number; freeUsed: boolean; offerEndsAt?: number; launchPrice?: number; group?: string }>('/api/me', { idToken: credential, wantPay: premiumOnly, arm: browserArm(), offerStart: firstSeen() }, 2);
              const endsAt = me.offerEndsAt ?? 0;
              if (sync && me.passUntil <= oldUntil) return notYet(me);
              if (me.passUntil > Date.now()) return unlock(me.passUntil, me.email);
              if (!me.freeUsed && !premiumOnly) {
                const f = await api<{ ok: boolean }>('/api/free', { idToken: credential }, 2);
                if (f.ok) { unlocked = true; serverFreeGrant = true; stop(); close(); onUnlocked(); return; }
              }
              say('');
              payStep(me.email, endsAt, me.launchPrice || PRICE_RUPEES, me.group === 'B' ? 'B' : 'A', me.passUntil > 0);
            } catch {
              track('signin_err');
              say('Sign-in failed. Please try again.', true);
              // Still on the sign-in step with no Google button: give the student something to press.
              if (step.querySelector('[data-g]')) { token = ''; offerRetry(); }
            }
          };
        g.initialize({ client_id: GOOGLE_ID, callback: cb, auto_select: true, cancel_on_tap_outside: false, use_fedcm_for_prompt: true, context: 'signin', itp_support: true });
        // One Tap: shows "Continue as <name>" for students already signed in to Google in this browser.
        if (!lastCred && !oneTapTried) { oneTapTried = true; try { g.prompt(); } catch { /* button below still works */ } }
        // Reopened after "Not now": reuse the recent sign-in instead of asking again.
        if (lastCred && Date.now() - lastCredAt < 50 * 60e3) { void cb({ credential: lastCred }); }
        const slot = step.querySelector<HTMLElement>('[data-g]');
        if (!slot) return;
        slot.innerHTML = '';
        g.renderButton(slot, GBTN());
        if (!token) say(''); // keep "Checking your account…" when a recent sign-in is being reused
        // Diagnostics: did the Google button actually appear?
        setTimeout(() => { const gb = step.querySelector('[data-g] iframe, [data-g] div[role=button]'); track(gb ? 'g_shown' : 'g_blank'); if (mine === run) offerRetry(); }, 2500);
      })
      .catch(() => { track('g_fail'); if (mine === run) offerRetry(); });
    };
    startGoogle();
    return;
  }

  if (LINK_MODE) {
    step.innerHTML = `<a class="pbpw__btn" data-pay href="${PAY_LINK}" target="_blank" rel="noopener" style="text-decoration:none">${s.pay}</a>
      <p class="pbpw__fine">${s.fine} ${HELP}</p>`;
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    step.querySelector<HTMLElement>('[data-pay]')!.focus();
    // The payment tab lands back on our site and saves the pass; this tab hears it and downloads.
    const onStore = (e: StorageEvent) => {
      if (e.key === PASS_KEY && hasPass()) { window.removeEventListener('storage', onStore); unlocked = true; close(); onUnlocked(); }
    };
    window.addEventListener('storage', onStore);
    return;
  }
  // Step 1: Google sign-in (also restores a pass bought on another device).
  step.innerHTML = `<div class="pbpw__g" data-g></div>`;
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  wrap.querySelector<HTMLElement>('.pbpw__box')!.focus();
  loadScript('https://accounts.google.com/gsi/client')
    .then(() => {
      const g = (window as any).google.accounts.id;
      g.initialize({
        client_id: GOOGLE_ID,
        callback: async ({ credential }: { credential: string }) => {
          say('Checking your account…');
          try {
            const me = await api<{ email: string; passUntil: number }>('/api/me', { idToken: credential });
            if (me.passUntil > Date.now()) unlock(me.passUntil, me.email);
            else showPay(credential, me.email);
          } catch {
            say('Sign-in failed. Please try again.', true);
          }
        },
      });
      const dark = document.documentElement.dataset.theme === 'dark';
      g.renderButton(step.querySelector('[data-g]'), { theme: dark ? 'filled_black' : 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', width: 280, locale: (localStorage.getItem('pb-lang2') || 'en') });
      say(s.sign);
    })
    .catch(() => say('Could not load Google sign-in. Check internet.', true));
}

/** Called on every page load: a Razorpay Payment Page redirect carries razorpay_payment_id. */
/** Last 7 days of a paid plan: a daily, closable "Pro ends in N days" bar with ₹30 renew + ₹299 lifetime. */
let barWatch = false;
function renewNudge() {
  const p = read<CachedPass>(PASS_KEY);
  if (!p || !p.email || p.email.startsWith('pay_') || p.email.startsWith('page:')) return;
  const left = p.until - Date.now();
  const paid = paidRenewal();
  if (left > 7 * 864e5 || (left < -30 * 864e5 && !paid)) return; // last 7 days, or up to 30 days after it ended (lifetime never)
  if (read<string>('pb_renew_hide') === today()) return; // closed today → back tomorrow
  const days = Math.ceil(left / 864e5);
  const ended = left <= 0;
  const when = ended ? 'has ended' : days <= 1 && new Date(p.until).toDateString() === new Date().toDateString() ? 'ends today' : `ends in ${days} day${days > 1 ? 's' : ''}`;
  const today0 = days <= 1 && new Date(p.until).toDateString() === new Date().toDateString();
  const gold1 = (x: string) => `<span style="color:#ffd27a">${x}</span>`;
  const title = paid ? tx('Payment received', 'पेमेंट मिल गया')
    : HI() ? `आपका ${gold1('Pro')} ${ended ? gold1('खत्म हो गया') : today0 ? `${gold1('आज')} खत्म होगा` : `${gold1(`${days} दिन`)} में खत्म होगा`}`
    : `Your ${gold1('Pro')} ${when.replace(/(\d+ days?|today|ended)/, gold1('$1'))}`;
  const bar = document.createElement('div');
  bar.setAttribute('role', 'status');
  bar.className = 'pb-renew';
  if (!document.getElementById('pb-renew-css')) { const st = document.createElement('style'); st.id = 'pb-renew-css'; st.textContent = 'body:has([data-cs-ws]:not([hidden])) .pb-renew{display:none!important}'; document.head.appendChild(st); }
  bar.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9998;width:min(600px,calc(100vw - 24px));box-sizing:border-box;background:linear-gradient(135deg,#1b1640 0%,#2a1f5c 60%,#3a2a6e 100%);color:#fff;padding:16px;border-radius:20px;box-shadow:0 18px 40px rgba(27,22,64,.35),inset 0 0 0 1px rgba(255,215,140,.25);font-family:inherit';
  const gold = 'linear-gradient(135deg,#ffe29a,#f5b041)';
  bar.innerHTML = `<div style="display:flex;align-items:center;gap:12px"><div style="width:40px;height:40px;flex:none;border-radius:12px;background:${gold};display:grid;place-items:center"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z" fill="#2a1a00"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" fill="#2a1a00" opacity=".7"/></svg></div><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">${title}</div><div style="font-size:12.5px;opacity:.75;margin-top:2px">${paid ? tx('Sign in once to update your Pro.', 'अपना Pro अपडेट करने के लिए एक बार साइन इन करें।') : ended ? tx('Renew to keep unlimited PDFs and every tool.', 'अनलिमिटेड PDF और सारे टूल्स के लिए रिन्यू करें।') : tx('Keep unlimited PDFs and every tool. Remaining days carry over.', 'अनलिमिटेड PDF और सारे टूल्स जारी रखें। बचे हुए दिन जुड़ जाएँगे।')}</div></div><button aria-label="Close" style="background:none;border:0;color:#fff;opacity:.55;font-size:20px;cursor:pointer;padding:0 4px;align-self:flex-start">×</button></div><div style="display:flex;gap:10px;margin-top:14px"><a data-r="30" style="flex:1;text-align:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:14px;padding:9px 6px;text-decoration:none;font-weight:800;font-size:14px">${tx('Renew ₹30', '₹30 में रिन्यू करें')}<div style="font-size:11px;font-weight:600;opacity:.7">${tx('30 days · ₹1/day', '30 दिन · ₹1 रोज़')}</div></a><a data-r="299" style="flex:1.3;text-align:center;position:relative;background:${gold};color:#2a1a00;border-radius:14px;padding:9px 6px;text-decoration:none;font-weight:800;font-size:14px;box-shadow:0 6px 18px rgba(245,176,65,.4)"><span style="position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#22c55e;color:#fff;font-size:10px;padding:2px 8px;border-radius:999px;letter-spacing:.4px;white-space:nowrap">${tx('BEST VALUE', 'सबसे फ़ायदेमंद')}</span>${tx('Lifetime ₹299', 'लाइफ़टाइम ₹299')}<div style="font-size:11px;font-weight:700;opacity:.8">${tx('Pay once · never renew', 'एक बार पेमेंट · फिर कभी नहीं')}</div></a></div>`;
  const links: Record<string, string> = { 30: PAY_LINK, 299: YEAR_LINK };
  if (read<string>('pb_grp') !== 'B') bar.querySelector('a[data-r="299"]')?.remove();
  bar.querySelectorAll<HTMLAnchorElement>('a[data-r]').forEach((a) => {
    a.href = payHref(links[a.dataset.r!], p.email); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', () => { track('pay_click', 'renew-' + a.dataset.r); write('pb_renew_tap', Date.now()); });
  });
  if (paid) bar.querySelectorAll('a[data-r]').forEach((a) => a.remove());
  const si = document.createElement('button');
  si.type = 'button';
  si.textContent = paid ? tx('Sign in with Google', 'Google से साइन इन करें') : tx('Already renewed? Sign in', 'पहले ही रिन्यू कर लिया? साइन इन करें');
  si.style.cssText = paid
    ? `flex:1;border:0;border-radius:14px;min-height:44px;padding:9px 6px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;background:${gold};color:#2a1a00`
    : 'display:block;width:100%;background:none;border:0;min-height:40px;margin:4px 0 -10px;padding:8px;font:inherit;font-size:13px;font-weight:600;color:#fff;text-decoration:underline;cursor:pointer';
  si.addEventListener('click', () => { track('renew_nudge', 'signin'); showPaywall(() => {}, false, '', null, true); });
  if (paid) bar.lastElementChild!.append(si); else bar.append(si);
  bar.querySelector('button')!.addEventListener('click', () => { write('pb_renew_hide', today()); bar.remove(); });
  if (aboveUpload(bar)) Object.assign(bar.style, { position: 'static', transform: 'none', width: '100%', maxWidth: '600px', margin: '0 auto 16px', boxShadow: 'inset 0 0 0 1px rgba(255,215,140,.25)' });
  else document.body.appendChild(bar);
  track('renew_nudge', paid ? 'paid' : ended ? 0 : days);
  // Paid or signed in from another tab: show the right bar here too.
  if (!barWatch) {
    barWatch = true;
    window.addEventListener('storage', (e) => { if (e.key === PASS_KEY || e.key === RENEWED_KEY) { document.querySelector('.pb-renew')?.remove(); renewNudge(); } });
  }
}

export function claimLinkPayment() {
  const q = new URLSearchParams(location.search);
  if (AUTH_MODE && q.get('pb_paid') === '1') {
    history.replaceState(null, '', location.pathname);
    // A renewal: this browser still has the old end date. The note below fits only if a PDF is waiting in another tab.
    const old = read<CachedPass>(PASS_KEY);
    if (old?.email && !old.email.startsWith('pay_') && !old.email.startsWith('page:') && old.until - Date.now() <= 7 * 864e5) {
      write(RENEWED_KEY, { until: old.until });
      try { localStorage.removeItem('pb_renew_hide'); } catch { /* ignore */ }
      renewNudge();
      if (!proEnded() || Date.now() - (read<number>('pb_renew_tap') ?? 0) < 864e5) return;
    }
    const t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9999;background:#12804a;color:#fff;padding:12px 18px;border-radius:999px;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.25)';
    t.textContent = '✓ Payment received. Go back to your PDF tab — it unlocks in a few seconds.';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 9000);
    return;
  }
  if (AUTH_MODE) renewNudge();
  if (!LINK_MODE) return;
  // Razorpay Payment Page redirects to ?pb_paid=1 (it may also append razorpay_payment_id).
  const rzpId = q.get('razorpay_payment_id');
  const id = rzpId && /^pay_[A-Za-z0-9]+$/.test(rzpId) ? rzpId : q.get('pb_paid') === '1' ? 'page:' + Date.now() : '';
  const status = q.get('razorpay_payment_link_status') ?? q.get('status') ?? 'paid';
  if (!id || !/paid|captured|success/i.test(status)) return;
  const cur = read<CachedPass>(PASS_KEY);
  if (!(cur && cur.email === id)) {
    write(PASS_KEY, { until: Math.max(Date.now(), cur?.until ?? 0) + PASS_MS, email: id } satisfies CachedPass);
  }
  history.replaceState(null, '', location.pathname);
  const until = new Date(read<CachedPass>(PASS_KEY)!.until).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  proToast(`✓ Unlimited PDFs unlocked till ${until}. You can close this tab.`);
}

/** Green "Pro unlocked" note, with a contact email for any problem after payment. */
function proToast(msg: string) {
  const b = document.createElement('div');
  b.setAttribute('role', 'status');
  b.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 24px);box-sizing:border-box;text-align:center;background:#12804a;color:#fff;padding:12px 18px;border-radius:18px;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.25)';
  b.innerHTML = '<div></div><div style="font-weight:600;font-size:13px;margin-top:4px;opacity:.95">Any issue? Email <a href="mailto:teamzenrocket@gmail.com" style="color:#fff;text-decoration:underline">teamzenrocket@gmail.com</a></div>';
  b.firstElementChild!.textContent = msg;
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 15000);
}
