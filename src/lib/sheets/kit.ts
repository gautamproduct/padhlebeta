/** Shared kit for the designed sheets: pages, lines, text, themes, stickers and class lists. */
import { getPdfLib } from '../pdf-runtime';
import { urlLine } from '../pdf-url-line';
import { taps, tap, embedCanvas, loadLogo, drawLogo } from '../sheet-text';
import { pal, txt, SANS as F, type Ctx } from '../page-designs';

export type Opts = Record<string, string>;
export type Draw = (x: Ctx, w: number, h: number) => void;
export const PW = 595.28, PH = 841.89, INK = '#1c1a17', SOFT = '#6b665d', RULE = '#74706a';
export const lines = (t?: string) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
export const num = (v: string | undefined, d: number, a: number, b: number) => Math.round(Math.min(b, Math.max(a, Number(v) || d)));
export const pagesOf = (o: Opts) => num(o.count || o.pages, 1, 1, 100);

/** Draws each page on a canvas, so every script works. `copies` prints the whole set again without drawing it twice. */
export async function pdf(pages: Draw[], o: Opts, land = false, copies = 1) {
  const { PDFDocument } = await getPdfLib(), doc = await PDFDocument.create(), site = await urlLine(doc), S = Number(o._scale) || 300 / 72, w = land ? PH : PW, h = land ? PW : PH;
  for (const [i, f] of pages.entries()) {
    const c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); const x = c.getContext('2d')!; x.scale(S, S); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    taps.page = i; f(x, w, h); const p = doc.addPage([w, h]); (await embedCanvas(doc, c)).draw(p, w, h); c.width = 0; site(p, w / 2, 15);
  }
  if (copies < 2) return doc.save();
  const out = await PDFDocument.create(), all = await out.embedPdf(await doc.save(), pages.map((_, i) => i));
  for (let n = 0; n < copies; n++) for (const e of all) out.addPage([w, h]).drawPage(e);
  return out.save();
}
export const hl = (x: Ctx, a: number, y: number, b: number, c = RULE, w = 0.7, dash: number[] = []) => { x.save(); x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); x.restore(); };
export const vl = (x: Ctx, a: number, y: number, b: number, c = RULE, w = 0.7, dash: number[] = []) => { x.save(); x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); x.moveTo(a, y); x.lineTo(a, b); x.stroke(); x.restore(); };
export const box = (x: Ctx, a: number, b: number, w: number, h: number, c = RULE, lw = 0.7, fill = '', r = 0) => { x.beginPath(); if (r) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.strokeStyle = c; x.lineWidth = lw; x.stroke(); } };
export const say = (x: Ctx, t: string, a: number, y: number, size: number, c = INK, weight = 600, align: CanvasTextAlign = 'left') => { x.font = `${weight} ${size}px ${F}`; x.fillStyle = c; x.textAlign = align; x.fillText(t, a, y); x.textAlign = 'left'; };
/** "Name: Asha", or a line to write on. */
export const fill = (x: Ctx, n: string, label: string, v: string | undefined, a: number, y: number, w: number, size = 11) => {
  say(x, label, a, y, size, SOFT, 600); const lw = x.measureText(label).width + 6; tap(n, a, y - size - 3, w, size + 9);
  hl(x, a + lw, y + 3, a + w, '#4f4a45', 0.9); txt(x, '', v ?? '', { x: a + lw + 3, y: y - size - 2, w: w - lw - 5, h: size + 5, size: size + 1, weight: 700, most: 1, va: 'bottom' });
};
/** The same numbers every time for one set, so a sheet printed again still matches its answers. */
export const dice = (seed: number) => { let n = seed * 48271 + 11; for (let i = 0; i < 5; i++) n = (n * 48271) % 2147483647; return (a: number, b: number) => { n = (n * 48271) % 2147483647; return a + (n % (b - a + 1)); }; };

export const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- stickers: the device's own colour pictures, drawn large ---------- */
const seen = new Map<string, boolean>();
/** False when this phone has no picture for it (an empty box would print instead). */
export function hasSticker(s: string): boolean {
  if (seen.has(s)) return seen.get(s)!;
  // A real colour picture ignores the text colour; a missing one prints as a box in that colour.
  const px = (ink: string) => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d', { willReadFrequently: true })!; x.font = `24px ${EMO}`; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(s, 0, 17); return x.getImageData(0, 0, 32, 32).data; };
  const a = px('#000'), b = px('#f00'); let drawn = 0, moved = 0; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] > 60) drawn++; if (Math.abs(a[i] - b[i]) > 40) moved++; }
  const ok = drawn > 40 && moved < 4; seen.set(s, ok); return ok;
}
const EMO = '"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
/** A sticker centred on (cx, cy). Returns false (and draws nothing) if the device lacks it. */
export function sticker(x: Ctx, s: string, cx: number, cy: number, size: number, turn = 0, fade = 1): boolean {
  if (!s || !hasSticker(s)) return false;
  x.save(); x.translate(cx, cy); x.rotate((turn * Math.PI) / 180); x.globalAlpha = fade; x.font = `${size}px ${EMO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(s, 0, size * 0.06); x.restore(); return true;
}

/* ---------- themes: a whole-page look ---------- */
/** deep, middle, tint, highlight, then stickers. Only pictures from 2018 or older, so older phones have them. */
type Look = { c: [string, string, string, string]; s: string[]; bg: 'dots' | 'hills' | 'waves' | 'stars' | 'rays' | 'leaves' };
export const LOOKS: Record<string, Look> = {
  space: { c: ['#2b2466', '#6f63d9', '#eeecff', '#ffc94d'], s: ['🚀', '🌟', '👽', '🛸', '🌍'], bg: 'stars' },
  jungle: { c: ['#17553a', '#5aa469', '#e9f5e6', '#ffb84d'], s: ['🦁', '🐘', '🐒', '🦜', '🐯'], bg: 'leaves' },
  ocean: { c: ['#0b4f78', '#3aa0cf', '#e3f4fc', '#ff9f6b'], s: ['🐬', '🐠', '🐙', '🐢', '🐳'], bg: 'waves' },
  garden: { c: ['#8a2360', '#e07bb0', '#fdeef6', '#ffca57'], s: ['🌸', '🦋', '🐝', '🌷', '🐞'], bg: 'hills' },
  sports: { c: ['#a33a10', '#f08a4b', '#fff1e6', '#2f9e8f'], s: ['🏏', '⚽', '🏆', '🏸', '🏀'], bg: 'rays' },
  study: { c: ['#1d3a8f', '#5b7be0', '#eaf0ff', '#ffc34d'], s: ['📚', '🎓', '✏️', '🔬', '🎨'], bg: 'dots' },
};
export const isLook = (d?: string) => !!LOOKS[d ?? ''];
/** Colours for this page: the theme's own, or the chosen colour. */
export const hues = (o: Opts) => LOOKS[o.design]?.c ?? pal(o.colour);
function pattern(x: Ctx, kind: Look['bg'], w: number, h: number, c: string[]) {
  const d = dice(7), [deep, mid, , pop] = c;
  if (kind === 'stars') for (let i = 0; i < 46; i++) { x.fillStyle = i % 5 ? '#ffffff' : pop; x.globalAlpha = 0.35 + d(0, 6) / 10; x.beginPath(); x.arc(d(0, Math.round(w)), d(0, Math.round(h)), d(6, 20) / 10, 0, 7); x.fill(); }
  else if (kind === 'dots') for (let r = 0; r * 15 < h; r++) for (let q = 0; q * 15 < w; q++) { x.fillStyle = '#fff'; x.globalAlpha = 0.16; x.beginPath(); x.arc(q * 15 + (r % 2) * 7.5, r * 15, 1.7, 0, 7); x.fill(); }
  else if (kind === 'rays') for (let i = 0; i < 18; i++) { x.fillStyle = '#fff'; x.globalAlpha = i % 2 ? 0.1 : 0; x.beginPath(); x.moveTo(w / 2, h * 1.5); const a = Math.PI + (i * Math.PI) / 18; x.lineTo(w / 2 + Math.cos(a) * w, h * 1.5 + Math.sin(a) * w); x.lineTo(w / 2 + Math.cos(a + Math.PI / 18) * w, h * 1.5 + Math.sin(a + Math.PI / 18) * w); x.fill(); }
  else if (kind === 'waves') for (let r = 0; r < 4; r++) { x.fillStyle = r % 2 ? mid : '#fff'; x.globalAlpha = 0.16; x.beginPath(); x.moveTo(0, h); for (let a = 0; a <= w; a += 8) x.lineTo(a, h * (0.36 + r * 0.17) + Math.sin(a / 34 + r * 1.7) * 5); x.lineTo(w, h); x.fill(); }
  else if (kind === 'hills') for (let r = 0; r < 3; r++) { x.fillStyle = r % 2 ? '#fff' : mid; x.globalAlpha = 0.24; x.beginPath(); x.ellipse(w * (0.12 + r * 0.38), h * 1.15, w * 0.3, h * (0.62 - r * 0.08), 0, 0, 7); x.fill(); }
  else for (let i = 0; i < 15; i++) { x.save(); x.translate(d(0, Math.round(w)), d(0, Math.round(h))); x.rotate(d(0, 62) / 10); x.fillStyle = i % 2 ? mid : deep; x.globalAlpha = 0.32; x.beginPath(); x.ellipse(0, 0, 26, 8, 0, 0, 7); x.fill(); x.restore(); }
  x.globalAlpha = 1;
}
export type Area = { L: number; R: number; T: number; B: number; c: [string, string, string, string]; themed: boolean };
/**
 * Draws the page look (background, top band, title, school, logo, stickers) and returns the room left for content.
 * `clean`: white page with a coloured title. `frame`: clean with a thin double border. Any LOOKS key: full theme.
 * `high` is the band height. Title sits in the band, so do not draw another one.
 */
export async function stage(o: Opts, title: string, w = PW, h = PH, high = 84): Promise<(x: Ctx) => Area> {
  const logo = await loadLogo(o.logo), L0 = LOOKS[o.design], c = hues(o);
  return (x) => {
    const [deep, mid, tint, pop] = c, wide = w > h;
    if (!L0) {
      const inset = o.design === 'frame' ? 18 : 0; if (inset) { box(x, 16, 16, w - 32, h - 40, deep, 1.8, '', 12); box(x, 21, 21, w - 42, h - 50, mid, 0.6, '', 9); }
      const y = 20 + inset * 0.7, lw = logo ? 62 : 0; if (logo) drawLogo(x, logo, 34 + inset + 24, y, 46, 56);
      if (o.school) txt(x, 'school', o.school, { x: 40 + lw + inset, y, w: w - 80 - 2 * lw - 2 * inset, h: 16, size: 12, weight: 700, color: SOFT, align: 'center', most: 1 });
      txt(x, 'heading', title, { x: 40 + lw + inset, y: o.school ? y + 15 : y + 3, w: w - 80 - 2 * lw - 2 * inset, h: 32, size: 24, weight: 800, color: deep, align: 'center', va: 'mid', most: 1 });
      return { L: 34 + inset, R: w - 34 - inset, T: y + (o.school || logo ? 54 : 46), B: h - 32 - inset * 0.7, c, themed: false };
    }
    x.fillStyle = tint; x.fillRect(0, 0, w, h);
    x.save(); x.beginPath(); x.rect(0, 0, w, high + 20); x.clip(); const g = x.createLinearGradient(0, 0, w, high); g.addColorStop(0, deep); g.addColorStop((w - 140) / w, deep); g.addColorStop(1, mid); x.fillStyle = g; x.fillRect(0, 0, w, high + 20); pattern(x, L0.bg, w, high + 20, c); x.restore();
    const m = wide ? 16 : 18; x.save(); x.shadowColor = 'rgba(20,20,50,.16)'; x.shadowBlur = 10; x.shadowOffsetY = 2; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(m, high, w - 2 * m, h - high - 26, 16); x.fill(); x.restore();
    const s = L0.s, z = Math.min(46, high * 0.56); if (logo) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(20, high / 2 - 27, 54, 54, 11); x.fill(); drawLogo(x, logo, 47, high / 2 - 23, 46, 46); } else sticker(x, s[0], 48, high / 2 + 1, z, -10);
    sticker(x, s[1], w - 46, high / 2 - 6, z * 0.9, 10); sticker(x, s[2], w - 88, high / 2 + 14, z * 0.56, -8);
    const tw = w - 236, tx = 90; if (o.school) txt(x, 'school', o.school, { x: tx, y: Math.max(16, high / 2 - 30), w: tw, h: 16, size: 12, weight: 700, color: '#fff', most: 1 });
    txt(x, 'heading', title, { x: tx, y: high / 2 - (o.school ? 14 : 20), w: tw, h: 38, size: 27, weight: 800, color: '#fff', va: 'mid', most: 1 }); x.fillStyle = pop; x.beginPath(); x.roundRect(tx, high / 2 + 24, 54, 4, 2); x.fill();
    return { L: m + 18, R: w - m - 18, T: high + 16, B: h - 40, c, themed: true };
  };
}
/** Name / class / date line for the top of a worksheet. Returns the y where content can start. */
export function nameRow(x: Ctx, a: Area, o: Opts, parts: [string, string, number][] = [['name', 'Name', 5], ['cls', 'Class', 2], ['date', 'Date', 2.4]]): number {
  const gap = 12, room = a.R - a.L - gap * (parts.length - 1), sum = parts.reduce((n, p) => n + p[2], 0); let l = a.L;
  for (const [n, label, k] of parts) { const w = (room * k) / sum; fill(x, n, label, o[n], l, a.T + 13, w, 11); l += w + gap; } return a.T + 28;
}
/** One set of pages for every name in `o.names` ("Asha" or "Asha, 12"). Without names: one set, as typed. At most 60 names. */
export function forEachName<T>(o: Opts, make: (o: Opts, i: number) => T[]): T[] {
  const list = lines(o.names).slice(0, 60); if (!list.length) return make(o, 0);
  return list.flatMap((l, i) => { const [name, roll] = l.split(/\s*[,\t|]\s*/); return make({ ...o, name, roll: roll || o.roll || '' }, i); });
}
