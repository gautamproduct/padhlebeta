import { pdf, lines, num, hl, vl, box, say, dice, stage, hues, nameRow, forEachName, sticker, hasSticker, LOOKS, INK, SOFT, type Opts, type Draw, type Area } from './kit';
import { txt, fold, SANS as F, type Ctx } from '../page-designs';
import { Hint } from '../paper-maker-2';
import { tap, loadLogo, drawLogo } from '../sheet-text';

const RB = ['#d64545', '#c25f0c', '#957009', '#3b9a57', '#1f8fa3', '#3c63d0', '#7a4fcf', '#c24a93'];
// A photocopy keeps only what is darker than half grey, so every line and letter to trace is darker than that (only the light grey choice is not).
const GUIDE = '#707070', RED = '#b5323f', BLUE = '#2f62b5', DOT = '#e0453a';
/** Shares n things over pages so that the last page is never nearly empty. */
const share = <T,>(list: T[], per: number): T[][] => { const n = Math.max(1, Math.ceil(list.length / per)), out: T[][] = []; let at = 0; for (let i = 0; i < n; i++) { const k = Math.ceil((list.length - at) / (n - i)); out.push(list.slice(at, at + k)); at += k; } return out; };
/** Text as written units: a Hindi akshar with its half letters and matras is one unit, never split. */
const CON = '[\\u0915-\\u0939\\u0958-\\u095f\\u0978-\\u097f]\\u093c?', UNIT = new RegExp(`(?:${CON}\\u094d[\\u200c\\u200d]?)*${CON}\\p{M}*|\\P{M}\\p{M}*|\\p{M}+`, 'gu');
const units = (t: string): string[] => t.match(UNIT) ?? [];
/** Lines no wider than `max`. A word that is too long breaks between akshars. */
function wrap(size: (t: string) => number, t: string, max: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of t.split(/\s+/).filter(Boolean)) { const n = cur ? cur + ' ' + w : w; if (size(n) <= max) { cur = n; continue; } if (cur) out.push(cur); cur = ''; for (const c of units(w)) { if (cur && size(cur + c) > max) { out.push(cur); cur = ''; } cur += c; } }
  if (cur) out.push(cur); return out;
}
/** Text cut with "…" when it cannot fit in `most` lines of the font set now. */
function clip(x: Ctx, t: string, w: number, most: number): string {
  const size = (q: string) => x.measureText(q).width, L = wrap(size, t, w); if (L.length <= most) return t;
  const u = units(L.slice(0, most).join(' ')); while (u.length && wrap(size, u.join('').trimEnd() + '…', w).length > most) u.pop(); return u.join('').trimEnd() + '…';
}
const fontsIn = () => Promise.all([`600 30px "Manrope Variable"`, `800 30px "Manrope Variable"`, `700 30px Caveat`].map((f) => document.fonts.load(f).catch(() => [])));
/** A picture, or a simple drawing for the few words that have no picture. False when nothing was drawn. */
function picture(x: Ctx, s: string, cx: number, cy: number, z: number, c: string[]): boolean {
  if (s === '#six' || s === '#three') { const n = s === '#six' ? 6 : 3, r = z * 0.5; x.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; x.lineTo(cx + Math.cos(a) * r, cy + (n === 3 ? r * 0.18 : 0) + Math.sin(a) * r); } x.closePath(); x.fillStyle = c[3]; x.fill(); x.strokeStyle = c[0]; x.lineWidth = z * 0.05; x.lineJoin = 'round'; x.stroke(); return true; }
  if (s === '#one') { box(x, cx - z * 0.48, cy - z * 0.48, z * 0.96, z * 0.96, c[3], z * 0.07, '#fff', z * 0.48); say(x, '१', cx, cy + z * 0.24, z * 0.68, c[0], 800, 'center'); return true; }
  return !!s && sticker(x, s, cx, cy, z);
}

/* ---------- school letters: every letter is a set of pen strokes, in the order they are written ---------- */
/** Units: small letters are 10 high, capitals 20, tails go 10 below the line. [width, strokes]. */
const BOWL = 'M8.4 -7.5A4.5 5 0 1 0 9 -5', BACK = 'M0.6 -7.5A4.5 5 0 1 1 0 -5';
const PEN: Record<string, [number, ...string[]]> = {
  a: [9, BOWL, 'M9 -10L9 0'], b: [9, 'M0 -20L0 0', BACK], c: [8, 'M8 -8.1A4.5 5 0 1 0 8 -1.9'], d: [9, BOWL, 'M9 -20L9 0'], e: [9, 'M0 -5L9 -5A4.5 5 0 1 0 8 -1.9'],
  f: [6.6, 'M6.6 -18.8Q5.9 -20 4.6 -20Q2.4 -20 2.4 -16.8L2.4 0', 'M0 -10L5.6 -10'], g: [9, BOWL, 'M9 -10L9 5.6Q9 10 4.8 10Q1.6 10 0.6 7.6'], h: [8, 'M0 -20L0 0', 'M0 -5.5Q0 -10 4.2 -10Q8 -10 8 -5.8L8 0'],
  i: [0, 'M0 -10L0 0', 'M0 -14.6L0 -14.5'], j: [3.4, 'M3.4 -10L3.4 6.4Q3.4 10 0 9.8', 'M3.4 -14.6L3.4 -14.5'], k: [7.5, 'M0 -20L0 0', 'M7 -10L0 -4', 'M2.2 -5.9L7.5 0'], l: [0, 'M0 -20L0 0'],
  m: [13, 'M0 -10L0 0', 'M0 -6Q0 -10 3.4 -10Q6.5 -10 6.5 -6.5L6.5 0', 'M6.5 -6Q6.5 -10 9.9 -10Q13 -10 13 -6.5L13 0'], n: [8, 'M0 -10L0 0', 'M0 -5.5Q0 -10 4.2 -10Q8 -10 8 -5.8L8 0'], o: [9, 'M4.5 -10A4.5 5 0 1 0 4.6 -10'],
  p: [9, 'M0 -10L0 10', BACK], q: [11, BOWL, 'M9 -10L9 10L11 8.2'], r: [5.6, 'M0 -10L0 0', 'M0 -5.5Q0 -10 4 -10Q5 -10 5.6 -9.6'], s: [7.3, 'M7 -8.2Q6 -10 3.7 -10Q0.4 -10 0.4 -7.6Q0.4 -5.6 3.7 -5.1Q7.3 -4.5 7.3 -2.5Q7.3 0 3.8 0Q1 0 0 -1.9'],
  t: [6.6, 'M2.6 -16L2.6 -2.8Q2.6 0 5 0Q6 0 6.6 -0.4', 'M0 -10L6 -10'], u: [8, 'M0 -10L0 -4.2Q0 0 3.9 0Q8 0 8 -4.5', 'M8 -10L8 0'], v: [8, 'M0 -10L4 0L8 -10'], w: [12.8, 'M0 -10L3.2 0L6.4 -10L9.6 0L12.8 -10'], x: [7.5, 'M0 -10L7.5 0', 'M7.5 -10L0 0'], y: [8.2, 'M0 -10L4.1 0', 'M8.2 -10L0 10'], z: [7.5, 'M0 -10L7.3 -10L0 0L7.5 0'],
  A: [14, 'M7 -20L0 0', 'M7 -20L14 0', 'M2.45 -7L11.55 -7'], B: [11.8, 'M0 -20L0 0', 'M0 -20L5.5 -20Q10.6 -20 10.6 -15.2Q10.6 -10.5 5.5 -10.5L0 -10.5', 'M5.5 -10.5Q11.8 -10.5 11.8 -5.2Q11.8 0 5.5 0L0 0'], C: [14.2, 'M14.2 -16.4A8 10 0 1 0 14.2 -3.6'], D: [13, 'M0 -20L0 0', 'M0 -20L4 -20Q13 -20 13 -10Q13 0 4 0L0 0'],
  E: [10.5, 'M0 -20L0 0', 'M0 -20L10.5 -20', 'M0 -10L9 -10', 'M0 0L10.5 0'], F: [10.5, 'M0 -20L0 0', 'M0 -20L10.5 -20', 'M0 -10L9 -10'], G: [16, 'M14.2 -16.4A8 10 0 1 0 15.96 -9L9.5 -9'], H: [12.5, 'M0 -20L0 0', 'M12.5 -20L12.5 0', 'M0 -10L12.5 -10'],
  I: [8, 'M4 -20L4 0', 'M0 -20L8 -20', 'M0 0L8 0'], J: [11.5, 'M7.5 -20L7.5 -5Q7.5 0 3.7 0Q0.4 0 0 -4', 'M3.5 -20L11.5 -20'], K: [12, 'M0 -20L0 0', 'M11.5 -20L0 -8', 'M3.9 -12.1L12 0'], L: [10, 'M0 -20L0 0L10 0'], M: [15, 'M0 -20L0 0', 'M0 -20L7.5 -4L15 -20L15 0'], N: [13, 'M0 -20L0 0', 'M0 -20L13 0L13 -20'],
  O: [16, 'M8 -20A8 10 0 1 0 8.1 -20'], P: [11.3, 'M0 -20L0 0', 'M0 -20L5.5 -20Q11.3 -20 11.3 -14.6Q11.3 -9.2 5.5 -9.2L0 -9.2'], Q: [16.5, 'M8 -20A8 10 0 1 0 8.1 -20', 'M10 -5.5L16.5 1'], R: [12, 'M0 -20L0 0', 'M0 -20L5.5 -20Q11.3 -20 11.3 -14.6Q11.3 -9.2 5.5 -9.2L0 -9.2', 'M5 -9.2L12 0'],
  S: [12.2, 'M11.6 -16.4Q10 -20 6 -20Q0.8 -20 0.8 -15.4Q0.8 -11.4 6 -10.3Q12.2 -9 12.2 -4.8Q12.2 0 6.2 0Q1.4 0 0 -3.8'], T: [13, 'M6.5 -20L6.5 0', 'M0 -20L13 -20'], U: [12.5, 'M0 -20L0 -6.5Q0 0 6.2 0Q12.5 0 12.5 -6.5L12.5 -20'], V: [13.4, 'M0 -20L6.7 0L13.4 -20'], W: [20, 'M0 -20L5 0L10 -20L15 0L20 -20'], X: [12.5, 'M0 -20L12.5 0', 'M12.5 -20L0 0'], Y: [13, 'M0 -20L6.5 -10', 'M13 -20L6.5 -10L6.5 0'], Z: [12.5, 'M0 -20L12.2 -20L0 0L12.5 0'],
  0: [11, 'M5.5 -20A5.5 10 0 1 0 5.6 -20'], 1: [4, 'M0 -16.4L4 -20L4 0'], 2: [10.8, 'M0.4 -15.5Q0.8 -20 5.4 -20Q10.2 -20 10.2 -15.2Q10.2 -11.4 0 0L10.8 0'], 3: [10.6, 'M0.6 -17.6Q2 -20 5 -20Q9.8 -20 9.8 -15.4Q9.8 -10.8 4 -10.8Q10.6 -10.8 10.6 -5.4Q10.6 0 4.9 0Q1.2 0 0 -3'], 4: [11, 'M7 -20L0 -6.5L11 -6.5', 'M8 -13L8 0'],
  5: [10.6, 'M1.4 -20L0.6 -11.4Q2.4 -12.8 5 -12.8Q10.6 -12.8 10.6 -6.4Q10.6 0 4.9 0Q1.2 0 0 -2.8', 'M1.4 -20L9.6 -20'], 6: [10.6, 'M8.4 -20Q0 -14 0 -6.2A5.3 6.2 0 1 0 10.6 -6.2Q10.6 -12 5.5 -12Q1 -12 0.1 -7.4'], 7: [10.5, 'M0 -20L10.5 -20L3.5 0'], 8: [10.6, 'M9.4 -16.6Q8.2 -20 5.3 -20Q1 -20 1 -15.7Q1 -12.4 5.3 -10.8Q10.6 -9 10.6 -5Q10.6 0 5.3 0Q0 0 0 -5Q0 -9 5.3 -10.8Q9.6 -12.4 9.6 -15.7'], 9: [10, 'M9.7 -15.5A5 6 0 1 0 10 -14L10 0'],
  '.': [0, 'M0 -0.1L0 0'], ',': [1.4, 'M1.4 -0.4L0 3'], '!': [0, 'M0 -20L0 -6', 'M0 -0.1L0 0'], '?': [9, 'M0 -15.5Q0.4 -20 4.6 -20Q9 -20 9 -15.8Q9 -12.6 6 -11Q4.5 -10 4.5 -6.5', 'M4.5 -0.1L4.5 0'], "'": [0, 'M0 -20L0 -16'], '"': [3, 'M0 -20L0 -16', 'M3 -20L3 -16'], '-': [6, 'M0 -6L6 -6'], ':': [0, 'M0 -7.1L0 -7', 'M0 -0.1L0 0'], ';': [1.4, 'M1.4 -7.1L1.4 -7', 'M1.4 -0.4L0 3'], '(': [4, 'M4 -21Q0 -16 0 -9.5Q0 -3 4 2'], ')': [4, 'M0 -21Q4 -16 4 -9.5Q4 -3 0 2'], '/': [8, 'M8 -20L0 0'], '+': [9, 'M4.5 -14.5L4.5 -5.5', 'M0 -10L9 -10'], '=': [9, 'M0 -12L9 -12', 'M0 -7L9 -7'],
};
type Look = 'ink' | 'light' | 'dark' | 'dots' | 'outline';
type WriteOpts = { dots?: number; ink?: string; bg?: string };
/** One way to draw a line of writing. `u` is the size of one unit in points. `span` is how far this text really goes above and below the line. */
type Writer = { asc: number; xh: number; desc: number; width: (t: string) => number; span: (t: string) => [number, number]; write: (x: Ctx, t: string, a: number, y: number, u: number, look: Look, o?: WriteOpts) => void };
const GREY: Record<string, string> = { light: '#cfd0d4', dark: '#737373' };
const lookOf = (o: Opts, d: Look) => (['light', 'dark', 'dots', 'outline'].includes(o.shade) ? o.shade : d) as Look;
const tight = (c: string, left: boolean) => ((left ? 'acdegoqCGOQ0689' : 'bopeDOQ0689B').includes(c) ? 0.55 : 'vwxyAVWXYTk7/'.includes(c) ? 1 : 0);
/** Left edge of every letter, and the full width. */
const place = (t: string) => { const at: [string, number][] = []; let w = 0, p = ''; for (const c of tidy(t)) { if (c === ' ') { w += 9; p = ''; continue; } if (p) w += 4.4 - tight(p, false) - tight(c, true); at.push([c, w]); w += PEN[c]?.[0] ?? 0; p = c; } return { at, w }; };
const marks = new Map<string, [number, number][]>();
/** Where each stroke starts. A start that would cover an earlier one moves a little along its own stroke. */
function starts(ch: string, r: number): [number, number][] {
  const key = ch + r.toFixed(2), old = marks.get(key); if (old) return old;
  const out: [number, number][] = [];
  for (const d of PEN[ch].slice(1) as string[]) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); let L = 0, p = e.getPointAtLength(0); const max = e.getTotalLength(); while (L < max * 0.6 && out.some(([a, b]) => Math.hypot(a - p.x, b - p.y) < r * 1.95)) p = e.getPointAtLength((L += 0.5)); out.push([p.x, p.y]); }
  marks.set(key, out); return out;
}
const tidy = (t: string) => t.replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
const canPen = (t: string) => [...tidy(t)].every((c) => c === ' ' || PEN[c]);
const schoolPen: Writer = {
  asc: 20, xh: 10, desc: 10, width: (t) => place(t).w, span: (t) => [20, /[gjpqyQ,;()]/.test(t) ? 10 : 0],
  write(x, t, a, y, u, look, { dots = 0, ink = INK, bg = '#fff' } = {}) {
    const { at } = place(t); x.save(); x.translate(a, y); x.scale(u, u); x.lineCap = x.lineJoin = 'round';
    const all = (lw: number, c: string, dash: number[] = []) => { x.lineWidth = lw; x.strokeStyle = c; x.setLineDash(dash); for (const [ch, l] of at) { x.save(); x.translate(l, 0); for (const d of (PEN[ch] ?? [0]).slice(1) as string[]) x.stroke(new Path2D(d)); x.restore(); } };
    if (look === 'ink') all(1.75, ink); else if (look === 'dots') all(1.05, '#4d4f55', [0.01, 2.05]); else if (look === 'outline') { all(3.2, '#5a5c63'); all(2.3, bg); } else all(1.75, GREY[look]);
    x.setLineDash([]);
    if (dots) for (const [ch, l] of at) { const r = dots === 2 ? 1.3 : Math.max(0.85, 1.5 / u); starts(ch, r).forEach(([q, v], i) => { x.fillStyle = DOT; x.beginPath(); x.arc(l + q, v, r, 0, 7); x.fill(); if (dots === 2) { x.fillStyle = '#fff'; x.font = `800 2px ${F}`; x.textAlign = 'center'; x.fillText(String(i + 1), l + q, v + 0.72); x.textAlign = 'left'; } }); }
    x.restore();
  },
};
/** The same, for a real font. `bg` hides the lines inside outlined letters. */
function paint(x: Ctx, t: string, a: number, y: number, fs: number, look: Look, font: string, { ink = INK, bg = '#fff', align = 'left' as CanvasTextAlign } = {}) {
  x.save(); x.font = font; x.textAlign = align; x.lineJoin = x.lineCap = 'round';
  if (look === 'dots' || look === 'outline') { const lw = Math.max(1.15, Math.min(3.4, fs * 0.03)); x.strokeStyle = '#55585f'; x.lineWidth = look === 'dots' ? lw * 1.9 : lw * 1.5; if (look === 'dots') x.setLineDash([0.01, lw * 2.5]); x.strokeText(t, a, y); x.setLineDash([]); x.fillStyle = bg; x.fillText(t, a, y); }
  else { x.fillStyle = look === 'ink' ? ink : GREY[look]; x.fillText(t, a, y); }
  x.restore();
}
function fontPen(kind: 'hand' | 'plain' | 'hindi'): Writer {
  const fam = kind === 'hand' ? '"Caveat","Manrope Variable","Noto Sans Devanagari",Arial,sans-serif' : F, wt = kind === 'hand' ? 700 : 500, m = document.createElement('canvas').getContext('2d')!; m.font = `${wt} 100px ${fam}`;
  const up = (t: string) => m.measureText(t).actualBoundingBoxAscent, hi = kind === 'hindi', k = hi ? (up('क') || 65) / 17 : (up('x') || 50) / 10, fs = 100 / k; // k: points in one unit, for a 100-point letter
  const down = (t: string) => m.measureText(t).actualBoundingBoxDescent;
  // Hindi: the top line is for matras, the second line is the शिरोरेखा.
  return { asc: up(hi ? 'र्कींकै' : 'hlbdfAT') / k, xh: hi ? 17 : 10, desc: Math.max(6, down(hi ? 'कुकूकृ' : 'gjpqy') / k), span: (t) => [up(t) / k, Math.max(0, down(t) / k)], width: (t) => m.measureText(t).width / k, write: (x, t, a, y, u, look, o = {}) => paint(x, t, a, y, fs * u, look, `${wt} ${fs * u}px ${fam}`, o) };
}
const penFor = (font: string, t: string): Writer => (/[\u0900-\u097f]/.test(t) ? fontPen('hindi') : font === 'hand' ? fontPen('hand') : font === 'plain' || !canPen(t) ? fontPen('plain') : schoolPen);
const CELL = 25;
/** One unit in its box, smaller if it is wider than the box. */
const inBox = (x: Ctx, p: Writer, ch: string, mid: number, y: number, u: number, look: Look, o: WriteOpts) => { const w = p.width(ch), k = Math.min(1, 21 / Math.max(1, w)); p.write(x, ch, mid - (w * u * k) / 2, y, u * k, look, o); };
/** The printed lines of one row. */
function guides(x: Ctx, kind: string, a: number, b: number, y: number, u: number, p: Writer, cell = 0) {
  const t = y - p.asc * u, m = y - p.xh * u, d = y + p.desc * u;
  if (kind === 'box') { const n = Math.floor((b - a + 0.5) / cell); for (let i = 0; i < n; i++) box(x, a + i * cell, t - 2.5 * u, cell, d - t + 4 * u, GUIDE, 0.7); hl(x, a, y, a + n * cell, BLUE, 0.7, [2.5, 2.5]); return; }
  if (kind === 'four') { hl(x, a, t, b, RED, 0.8); hl(x, a, d, b, RED, 0.8); }
  if (kind !== 'one') hl(x, a, m, b, BLUE, 0.7, kind === 'four' ? [3, 2.5] : []);
  hl(x, a, y, b, BLUE, 1);
}

/* ---------- handwriting ---------- */
const AZ: [string, string][] = [['Apple', '🍎'], ['Ball', '⚽'], ['Cat', '🐱'], ['Dog', '🐶'], ['Elephant', '🐘'], ['Fish', '🐟'], ['Grapes', '🍇'], ['House', '🏠'], ['Ice cream', '🍦'], ['Jeans', '👖'], ['Key', '🔑'], ['Lion', '🦁'], ['Moon', '🌙'], ['Nose', '👃'], ['Orange', '🍊'], ['Pencil', '✏️'], ['Queen', '👸'], ['Rose', '🌹'], ['Sun', '🌞'], ['Tiger', '🐯'], ['Umbrella', '☔'], ['Violin', '🎻'], ['Watch', '⌚'], ['Fox', '🦊'], ['Yellow', '💛'], ['Zebra', '🦓']];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const WORDS: [string, string][] = [['cat', '🐱'], ['dog', '🐶'], ['cow', '🐮'], ['hen', '🐔'], ['bee', '🐝'], ['bus', '🚌'], ['car', '🚗'], ['sun', '🌞'], ['egg', '🍳'], ['key', '🔑'], ['fish', '🐟'], ['ball', '⚽'], ['tree', '🌳'], ['book', '📖'], ['milk', '🥛'], ['rose', '🌹'], ['house', '🏠'], ['apple', '🍎'], ['tiger', '🐯'], ['train', '🚂']];
const LINES = ['The sun rises in the east.', 'My school is near my house.', 'I drink milk every morning.', 'Birds fly high in the sky.', 'We plant trees in the rain.', 'Always speak the truth.', 'I help my mother at home.', 'A quick brown fox jumps over the lazy dog.'];
const hwTitle: Record<string, string> = { caps: 'Capital letters', small: 'Small letters', both: 'Capital and small letters', numbers: 'Numbers 1 to 20', words: 'My first words', sentences: 'Sentence writing', name: 'I can write my name', own: 'Handwriting practice' };

async function handwriting(o: Opts) {
  await fontsIn();
  const type = o.type || 'rows', what = o.what || 'both', look = lookOf(o, 'dots'), font = o.font || 'school', dots = o.start === 'no' ? 0 : 1, guide = o.guide || 'four';
  if (type === 'chart') return abcChart(o);
  if (type === 'picture') return abcPages(o, look);
  const U = { small: 1.16, normal: 1.62, big: 2.3, huge: 3.1 }[o.size] ?? 1.62;
  if (what === 'name') return nameSheets(o, U, look, font, guide, dots);
  const own = lines(o.words), short = !['own', 'sentences'].includes(what);
  const items: [string, string][] = what === 'numbers' ? Array.from({ length: 20 }, (_, i) => [String(i + 1), '']) : what === 'words' ? WORDS : short ? ABC.map((c, i) => [what === 'caps' ? c : what === 'small' ? c.toLowerCase() : c + c.toLowerCase(), AZ[i][1]]) : (what === 'sentences' ? LINES : own.length ? own : ['Aa Bb Cc Dd Ee']).map((t) => [t, '']);
  const draw = await stage(o, o.heading || hwTitle[what] || hwTitle.own), trace = num(o.trace, 1, 1, 6), blank = o.empty === '0' ? 0 : num(o.empty, 1, 1, 6), each = trace + blank;
  const probe = draw(document.createElement('canvas').getContext('2d')!), tile = short ? Math.max(40, Math.min(66, 24 * U)) : 0, L = probe.L + (tile ? tile + 10 : 0), R = probe.R, cell = CELL * U, size = (p: Writer) => (t: string) => (guide === 'box' ? units(t).length * cell : p.width(t) * U);
  // One writer for all English lines, so the sheet looks the same throughout; a Hindi line gets its own.
  const main = penFor(font, short ? 'a' : items.map((i) => i[0]).join('').replace(/[\u0900-\u097f\u200c\u200d]/g, '')), flat = items.flatMap(([t, s], n) => { const p = /[\u0900-\u097f]/.test(t) ? penFor(font, t) : main; return wrap(size(p), t, R - L - (guide === 'box' ? 0 : 4)).map((l) => ({ t: l, s, p, n })); });
  const need = (Math.max(main.asc + main.desc, ...flat.slice(0, 400).map((f) => f.p.asc + f.p.desc)) + (guide === 'box' ? 9 : 7.5)) * U, room = probe.B - probe.T - 30, per = Math.max(1, Math.floor(room / need));
  const whole = Math.floor(per / each), rows = whole && whole * each >= per * 0.7 ? whole * each : per, rh = room / rows, set = flat.flatMap((f) => Array.from({ length: each }, (_, k) => ({ f, k }))), pages: Draw[] = [];
  for (let s = 0; s < Math.min(set.length, rows * 40); s += rows) pages.push((x) => {
    const A = draw(x); nameRow(x, A, o); const top = A.B - room;
    for (let i = 0; i < rows; i++) {
      const r = set[s + i], p = r?.f.p ?? main, y = top + i * rh + (rh - (p.asc + p.desc) * U) / 2 + p.asc * U, mine = o.rainbow === 'yes' && r ? RB[r.f.n % 8] : A.c[0], ink = o.rainbow === 'yes' ? mine : INK;
      if (tile && r && (r.k === 0 || i === 0)) {
        const left = Math.min(each - r.k, rows - i), ty = top + i * rh + 3, th = left * rh - 6, cx = A.L + tile / 2, cy = ty + th / 2, big = Math.min(tile * 0.74, th * 0.55), n = what === 'numbers' ? Number(r.f.t) : 0;
        box(x, A.L, ty, tile, th, mine, 1, o.rainbow === 'yes' ? mine + '18' : A.c[2], 9);
        if (n && n <= 10) { const c = n > 4 ? 3 : 2, q = Math.ceil(n / c), g = Math.min((tile - 8) / c, (th - 8) / q, 15); for (let d = 0; d < n; d++) { x.fillStyle = mine; x.beginPath(); x.arc(cx + ((d % c) - (Math.min(c, n) - 1) / 2) * g, cy + (Math.floor(d / c) - (q - 1) / 2) * g, g * 0.34, 0, 7); x.fill(); } }
        else if (!r.f.s || !sticker(x, r.f.s, cx, cy, big)) say(x, what === 'words' ? r.f.t[0] : r.f.t, cx, cy + big * 0.28, Math.min(big * 0.8, 24), mine, 800, 'center');
      }
      guides(x, guide, L, R, y, U, p, cell); if (!r || r.k >= trace) continue;
      if (guide === 'box') {
        const cs = units(r.f.t), gap = cs.length > 1 ? 1 : 0, n = Math.floor((R - L + 0.5) / cell), copies = short ? Math.max(1, Math.floor((n + gap) / (cs.length + gap))) : 1, go = o.half === 'yes' ? Math.ceil(copies / 2) : copies;
        for (let c = 0; c < go; c++) cs.forEach((ch, q) => { if (ch !== ' ') inBox(x, p, ch, L + (c * (cs.length + gap) + q + 0.5) * cell, y, U, r.k === 0 && c === 0 && (short || trace > 1) ? 'ink' : look, { dots, ink }); }); continue;
      }
      const w = p.width(r.f.t) * U, n = short ? Math.max(1, Math.floor((R - L - 4 + 11 * U) / (w + 11 * U))) : 1, step = (R - L - 4) / n, go = o.half === 'yes' ? Math.ceil(n / 2) : n;
      for (let c = 0; c < go; c++) { const model = r.k === 0 && c === 0 && (short || trace > 1); p.write(x, r.f.t, L + 4 + (short ? c * step + (step - w) / 2 : 0), y, U, model ? 'ink' : look, { dots, ink }); }
    }
    if (what === 'own') tap('words', L, top, R - L, rh * Math.min(rows, 4));
  });
  return pdf(pages, o);
}

/** One page for each name: a big name to colour, then trace, then half, then alone. */
async function nameSheets(o: Opts, U: number, look: Look, font: string, guide: string, dots: number) {
  const draw = await stage(o, o.heading || hwTitle.name);
  return pdf(forEachName(o, (q): Draw[] => [(x) => {
    const A = draw(x), y0 = nameRow(x, A, { ...q, name: '' }, [['cls', 'Class', 3], ['roll', 'Roll no.', 3], ['date', 'Date', 3]]) + 4, name = (q.name || 'Asha').replace(/\s+/g, ' ').slice(0, 120), p = penFor(font, name), W = A.R - A.L, hero = 126, boxed = guide === 'box';
    // A long name goes on two or more lines; it is never made too small to trace.
    const low = Math.min(U, 1.16), wide = (t: string) => (boxed ? units(t).length * CELL : p.width(t) + 2), parts = wide(name) * low <= W ? [name] : wrap((t) => wide(t) * low, name, W), many = parts.length, widest = Math.max(...parts.map(wide)), u = Math.min(U, W / widest), cell = CELL * u;
    box(x, A.L, y0, W, hero, A.c[0], 1, A.c[2], 14); const s0 = LOOKS[o.design]?.s ?? ['⭐', '🌈'], a = sticker(x, s0[0], A.L + 36, y0 + 40, 38, -8), b = sticker(x, s0[1], A.R - 36, y0 + 40, 38, 8), edge = a || b ? 66 : 20;
    const big = name.length > 24 ? wrap(p.width, name, Math.max(p.width(name) / 2 + 30, ...name.split(' ').map(p.width).filter((w) => w < p.width(name) / 1.5))) : [name], tall = big.map(p.span), sum = tall.reduce((n, [t, d]) => n + t + d + 3, 0), hu = Math.min(3.3, 94 / sum, (W - 2 * edge) / (Math.max(...big.map(p.width)) + 3)); let hy = y0 + 54 - (sum * hu) / 2;
    big.forEach((l, i) => { p.write(x, l, A.L + (W - p.width(l) * hu) / 2, hy + (tall[i][0] + 1.5) * hu, hu, 'outline'); hy += (tall[i][0] + tall[i][1] + 3) * hu; }); say(x, 'Colour your name', A.L + 14, y0 + hero - 10, 9.5, A.c[0], 700); tap('name', A.L, y0, W, hero);
    const top = y0 + hero + 6, asc = Math.max(p.asc, ...parts.map((t) => p.span(t)[0])), desc = Math.max(p.desc, ...parts.map((t) => p.span(t)[1])), hh = (asc + desc + (boxed ? 7 : 5)) * u, lab = 17, room = A.B - top - 3 * lab, rows = Math.max(3, Math.floor(room / hh)), sets = (k: number) => many * Math.max(1, Math.round((rows * k) / many)), tr = Math.min(rows, sets(0.45)), mid = tr + sets(0.25) < rows ? sets(0.25) : 0, rh = room / rows; let y = top;
    for (let i = 0; i < rows; i++) {
      const t = i < tr ? 0 : i < tr + mid ? 1 : 2; if (i === 0 || i === tr || i === tr + mid) { say(x, ['1  Trace your name', '2  Trace once, then write', (mid ? '3' : '2') + '  Write it on your own'][t], A.L, y + 13, 10.5, A.c[0], 800); y += lab; }
      const base = y + (rh - (asc + desc) * u) / 2 + asc * u, line = parts[i % many]; guides(x, guide, A.L, A.R, base, u, p, cell); y += rh; if (t === 2) continue;
      if (boxed) { const cs = units(line), n = many > 1 ? 1 : Math.max(1, Math.floor((Math.floor((W + 0.5) / cell) + 1) / (cs.length + 1))); for (let c = 0; c < (t ? 1 : n); c++) cs.forEach((ch, k) => { if (ch !== ' ') inBox(x, p, ch, A.L + (c * (cs.length + 1) + k + 0.5) * cell, base, u, look, { dots }); }); continue; }
      const pw = p.width(line), n = many > 1 ? 1 : Math.max(1, Math.floor((W - 4 + 12 * u) / (pw * u + 12 * u))), step = (W - 4) / n; for (let c = 0; c < (t ? 1 : n); c++) p.write(x, line, A.L + (n > 1 || pw * u < W - 4 ? 4 : 0) + c * step, base, u, look, { dots });
    }
  }]), o);
}

const pickABC = (t?: string) => { const s = (t || '').toUpperCase().trim(), r = s.match(/^([A-Z])\s*(?:-|–|TO)\s*([A-Z])$/); if (r) { const [a, b] = [ABC.indexOf(r[1]), ABC.indexOf(r[2])].sort((p, q) => p - q); return ABC.slice(a, b + 1); } const own = [...new Set(s.match(/[A-Z]/g) ?? [])]; if (s && !own.length) throw new Hint('Type English letters, like A to Z or A S H.'); return own.length ? own : ABC; };
/** A page for each letter: how to write it, a picture, tracing, and a find-the-letter game. */
async function abcPages(o: Opts, look: Look) {
  const P = schoolPen, pages: Draw[] = [], dots = o.start === 'no' ? 0 : 1, guide = o.guide && o.guide !== 'box' ? o.guide : 'four';
  for (const C of pickABC(o.pick)) {
    const i = ABC.indexOf(C), c = C.toLowerCase(), [word, pic] = AZ[i], draw = await stage(o, o.heading || (C === 'X' ? 'X as in Fox' : `${C} for ${word}`));
    pages.push((x) => {
      const A = draw(x), y0 = nameRow(x, A, o) + 4, W = A.R - A.L, lw = W * 0.56, ph = 178, rx = A.L + lw + 10, rw = W - lw - 10, hot = o.rainbow === 'yes' ? RB[i % 8] : A.c[0];
      box(x, A.L, y0, lw, ph, hot, 1.2, '#fff', 14); const gap = 7, tw = P.width(C) + gap + P.width(c), u = Math.min(4, (lw - 40) / tw), by = y0 + 34 + 20 * u, a = A.L + (lw - tw * u) / 2; guides(x, 'four', A.L + 12, A.L + lw - 12, by, u, P); P.write(x, C, a, by, u, 'ink', { dots: 2, ink: hot }); P.write(x, c, a + (P.width(C) + gap) * u, by, u, 'ink', { dots: 2, ink: hot }); say(x, 'Start at 1 and follow the numbers', A.L + 14, y0 + 18, 9.5, SOFT, 700);
      box(x, rx, y0, rw, ph, hot, 1.2, o.rainbow === 'yes' ? hot + '18' : A.c[2], 14); x.fillStyle = '#fff'; x.beginPath(); x.arc(rx + rw / 2, y0 + 68, 56, 0, 7); x.fill(); if (!sticker(x, pic, rx + rw / 2, y0 + 68, 80)) say(x, C + c, rx + rw / 2, y0 + 88, 56, hot, 800, 'center');
      txt(x, '', word, { x: rx + 10, y: y0 + 129, w: rw - 20, h: 30, size: 25, weight: 800, color: hot, align: 'center', va: 'mid', most: 1 }); if (C === 'X') say(x, 'x comes at the end', rx + rw / 2, y0 + ph - 8, 9.5, SOFT, 700, 'center');
      const gameH = 104, top = y0 + ph + 10, room = A.B - gameH - 10 - top, rh = room / 6, U = Math.min(1.75, rh / 35); let y = top;
      for (const t of [C, c, word]) for (let k = 0; k < 2; k++) { const b = y + (rh - 30 * U) / 2 + 20 * U, w = P.width(t) * U, m = Math.max(1, Math.floor((W - 6 + 12 * U) / (w + 12 * U))), st = (W - 6) / m; guides(x, guide, A.L, A.R, b, U, P); for (let q = 0; q < (k ? Math.max(1, Math.floor(m / 2)) : m); q++) P.write(x, t, A.L + 3 + q * st + (m > 4 ? (st - w) / 2 : 2), b, U, !k && !q ? 'ink' : look, { dots }); y += rh; }
      const gy = A.B - gameH, d = dice(i + 3), others = [...'abdeghkmnrstuyADEGHKMNRSTY'].filter((q) => q.toUpperCase() !== C), got = new Set<number>(); while (got.size < 8) got.add(d(0, 23)); box(x, A.L, gy, W, gameH, A.c[0], 1, '#fff', 12); x.fillStyle = A.c[2]; x.beginPath(); x.roundRect(A.L + 0.5, gy + 0.5, W - 1, 24, [12, 12, 0, 0]); x.fill(); say(x, `Find and circle every ${C} and ${c}. There are 8.`, A.L + 14, gy + 16.5, 10.5, A.c[0], 800);
      for (let q = 0; q < 24; q++) { const t = got.has(q) ? (d(0, 1) ? C : c) : others[d(0, others.length - 1)], cw = (W - 20) / 12, cx = A.L + 10 + ((q % 12) + 0.5) * cw; P.write(x, t, cx - (P.width(t) * 0.92) / 2, gy + 49 + Math.floor(q / 12) * 36, 0.92, 'ink'); }
    });
  }
  return pdf(pages, o);
}
async function abcChart(o: Opts) {
  const draw = await stage(o, o.heading || 'A to Z alphabet chart');
  return pdf([(x) => {
    const A = draw(x), g = 7, rows = 7, cw = (A.R - A.L - 3 * g) / 4, ch = (A.B - A.T - (rows - 1) * g) / rows, rain = o.rainbow === 'yes';
    ABC.forEach((C, i) => {
      const last = i > 23, w = last ? cw * 2 + g : cw, a = last ? A.L + (i - 24) * (w + g) : A.L + (i % 4) * (cw + g), y = A.T + Math.floor(Math.min(i, 24) / 4) * (ch + g), hot = rain ? RB[i % 8] : A.c[0], t = C + C.toLowerCase(), z = Math.min(ch * 0.46, 40), foot = 21;
      box(x, a, y, w, ch, hot, 1.2, '#fff', 12); x.fillStyle = rain ? hot + '24' : A.c[2]; x.beginPath(); x.roundRect(a + 0.6, y + ch - foot, w - 1.2, foot - 0.6, [0, 0, 11, 11]); x.fill();
      const u = Math.min(1.75, (w - z - 30) / schoolPen.width(t)), mid = y + (ch - foot) / 2; schoolPen.write(x, t, a + 13, mid + 9 * u, u, 'ink', { ink: hot }); sticker(x, AZ[i][1], a + w - (last ? w * 0.3 : z * 0.5 + 8), mid, last ? z * 1.25 : z);
      txt(x, '', C === 'X' ? 'Fox (x at the end)' : AZ[i][0], { x: a + 6, y: y + ch - foot + 1, w: w - 12, h: foot - 3, size: 12.5, weight: 800, color: hot, align: 'center', va: 'mid', most: 1 });
    });
  }], o);
}

/* ---------- Hindi letters ---------- */
/** letter, a word that begins with it, its picture, and a note when the word does not begin with the letter. */
type Akshar = [string, string, string, string?];
type Tint = (A: Area, i: number) => [string, string];
const MID = 'बीच या अंत में आता है', NONE = 'इससे कोई शब्द शुरू नहीं होता';
const VOWELS: Akshar[] = [['अ', 'अनानास', '🍍'], ['आ', 'आम', '🥭'], ['इ', 'इमारत', '🏢'], ['ई', 'ईंट', '🧱'], ['उ', 'उल्लू', '🦉'], ['ऊ', 'ऊँट', '🐫'], ['ऋ', 'ऋषि', ''], ['ए', 'एक', '#one'], ['ऐ', 'ऐनक', '👓'], ['ओ', 'ओस', '💧'], ['औ', 'औरत', '👩'], ['अं', 'अंगूर', '🍇'], ['अः', 'प्रातः', '🌅', 'अंत में आता है']];
const CONSONANTS: Akshar[] = [
  ['क', 'कबूतर', '🕊️'], ['ख', 'खरगोश', '🐰'], ['ग', 'गाय', '🐄'], ['घ', 'घर', '🏠'], ['ङ', '', '', NONE], ['च', 'चम्मच', '🥄'], ['छ', 'छाता', '☔'], ['ज', 'जूता', '👞'], ['झ', 'झंडा', '🚩'], ['ञ', '', '', NONE],
  ['ट', 'टमाटर', '🍅'], ['ठ', 'ठंड', '❄️'], ['ड', 'डिब्बा', '📦'], ['ढ', 'ढोल', '🥁'], ['ण', 'बाण', '🏹', MID], ['त', 'तितली', '🦋'], ['थ', 'थैला', '🛍️'], ['द', 'दिल', '❤️'], ['ध', 'धान', '🌾'], ['न', 'नाव', '⛵'],
  ['प', 'पेड़', '🌳'], ['फ', 'फूल', '🌻'], ['ब', 'बस', '🚌'], ['भ', 'भालू', '🐻'], ['म', 'मछली', '🐟'], ['य', 'योग', '🧘'], ['र', 'रेल', '🚂'], ['ल', 'लोमड़ी', '🦊'], ['व', 'वर्षा', '🌧️'],
  ['श', 'शेर', '🦁'], ['ष', 'षट्कोण', '#six'], ['स', 'सेब', '🍎'], ['ह', 'हाथी', '🐘'], ['क्ष', 'क्षमा', ''], ['त्र', 'त्रिभुज', '#three'], ['ज्ञ', 'ज्ञान', '📚'], ['श्र', 'श्रमिक', '👷'], ['ड़', 'घोड़ा', '🐴', MID], ['ढ़', 'बूढ़ा', '👴', MID],
];
const SIGNS = ['', 'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', 'ं', 'ः'];
const TWO = 'घर जल फल नल बस रथ वन छत हल दस कप टब मग धन मन जग'.split(' '), THREE = 'कमल कलम बतख मटर सड़क नमक महल बटन शहद नहर रबर सरल कलश भवन नगर पवन'.split(' ');
const MATRA: Record<string, string> = { aa: 'नाक कान गाय ताला माला छाता बाजा राजा', i: 'दिन दिल किला पिता किताब गिलास सितार चिड़िया', ee: 'तीन पानी नदी मछली तितली हाथी पपीता चीनी', u: 'पुल गुड़ सुबह गुलाब जामुन साबुन मुकुट बुलबुल', oo: 'फूल जूता सूरज झूला आलू भालू चूहा दूध', ri: 'मृग गृह कृपा तृण अमृत कृषक हृदय मृदा', e: 'केला सेब पेड़ मेला रेल शेर ठेला खेत', ai: 'पैसा बैल थैला मैना कैमरा सैनिक पैर मैदान', o: 'मोर घोड़ा रोटी तोता ढोल टोपी गोभी कोयल', au: 'कौआ पौधा नौका लौकी खिलौना दौड़ मौसम चौदह', an: 'पंख शंख रंग जंगल पतंग घंटी बंदर कंघा' };
const HNUM = '० १ २ ३ ४ ५ ६ ७ ८ ९ १०'.split(' ');
const hiTitle: Record<string, string> = { vowels: 'स्वर लिखो', consonants: 'व्यंजन लिखो', signs: 'बारहखड़ी लिखो', numbers: 'गिनती लिखो', all: 'वर्णमाला लिखो', two: 'दो अक्षर वाले शब्द', three: 'तीन अक्षर वाले शब्द', matra: 'मात्रा वाले शब्द', name: 'मेरा नाम', own: 'लिखने का अभ्यास' };
const hiRow = (x: Ctx, A: Area, o: Opts) => nameRow(x, A, o, [['name', 'नाम', 5], ['cls', 'कक्षा', 2], ['date', 'दिनांक', 2.4]]) + 4;
const HF = (s: number, w = 600) => `${w} ${s}px ${F}`;
/** Hindi text centred in a box, as large as fits, matras included. */
function hiIn(x: Ctx, t: string, a: number, y: number, w: number, h: number, look: Look, ink = INK, k = 0.6, wt = 600) { let fs = h * k; x.font = HF(fs, wt); const m = x.measureText(t).width; if (m > w * 0.84) fs *= (w * 0.84) / m; x.font = HF(100, wt); const g = x.measureText(t), up = g.actualBoundingBoxAscent / 100, down = g.actualBoundingBoxDescent / 100, half = h / 2 - 3; fs = Math.min(fs, half / Math.max(0.1, up - 0.27), half / Math.max(0.1, down + 0.27)); paint(x, t, a + w / 2, y + h * 0.5 + fs * 0.27, fs, look, HF(fs, wt), { ink, align: 'center' }); }
function hiCell(x: Ctx, guide: string, a: number, y: number, w: number, h: number) {
  if (guide === 'line') { hl(x, a + 3, y + h * 0.28, a + w - 3, RED, 0.7); hl(x, a + 3, y + h * 0.662, a + w - 3, BLUE, 0.9); return; }
  box(x, a, y, w, h, GUIDE, 0.7, '#fff'); if (guide === 'box') { hl(x, a, y + h / 2, a + w, GUIDE, 0.5, [1.5, 3.5]); vl(x, a + w / 2, y, y + h, GUIDE, 0.5, [1.5, 3.5]); }
}
/** A wide cell for a word: a dashed line to write on, no middle line through the word. */
const hiWide = (x: Ctx, guide: string, a: number, y: number, w: number, h: number) => { hiCell(x, guide === 'line' ? 'line' : 'plain', a, y, w, h); if (guide === 'box') hl(x, a + 6, y + h * 0.662, a + w - 6, BLUE, 0.7, [2.5, 2.5]); };
async function hindi(o: Opts) {
  await fontsIn();
  const type = o.type || 'rows', look = lookOf(o, 'dots'), guide = o.guide || 'box', tint: Tint = (A, i) => (o.rainbow === 'yes' ? [RB[i % 8], RB[i % 8] + '18'] : [A.c[0], A.c[2]]);
  if (type === 'chart') return hiChart(o, tint);
  if (type === 'picture' || type === 'big') {
    const every = [...VOWELS, ...CONSONANTS], typed = (o.letters || '').normalize('NFC'), keys = every.map((e) => e[0].normalize('NFC')), own = (typed.match(new RegExp([...keys].sort((a, b) => b.length - a.length).join('|'), 'g')) ?? []).map((k) => every[keys.indexOf(k)]);
    if (o.part === 'pick' && typed && !own.length) throw new Hint('हिंदी अक्षर लिखें, जैसे क ख ग (type Hindi letters).');
    const list = o.part === 'consonants' ? CONSONANTS : o.part === 'all' ? every : o.part === 'pick' && own.length ? [...new Set(own)] : VOWELS;
    return type === 'big' ? hiBig(o, list, look, guide, tint) : hiPics(o, list, look, guide, tint);
  }
  const set = o.set || 'vowels', draw = await stage(o, o.heading || hiTitle[set] || hiTitle.own);
  if (set === 'name') return pdf(forEachName(o, (q): Draw[] => [(x) => {
    const A = draw(x), n = (q.name || 'आशा').slice(0, 120), y0 = nameRow(x, A, { ...q, name: '' }, [['cls', 'कक्षा', 3], ['roll', 'रोल नं.', 3], ['date', 'दिनांक', 3]]) + 4, W = A.R - A.L, [c0, c1] = tint(A, 0), s0 = LOOKS[o.design]?.s ?? ['⭐', '🌈'];
    box(x, A.L, y0, W, 130, c0, 1.1, c1, 14); x.font = HF(16); const size = (t: string) => x.measureText(t).width, parts = size(n) > W * 0.84 ? wrap(size, n, W * 0.84) : [n], tall = 112 / parts.length; parts.forEach((t, i) => hiIn(x, t, A.L + 60, y0 + 2 + i * tall, W - 120, tall, 'outline', c0, 0.74, 800)); sticker(x, s0[0], A.L + 34, y0 + 36, 34, -8); sticker(x, s0[1], A.R - 34, y0 + 36, 34, 8); say(x, 'अपने नाम में रंग भरो', A.L + 14, y0 + 120, 10, c0, 700); tap('name', A.L, y0, W, 130);
    const rows = { big: 5, small: 9 }[o.size] ?? 7, top = y0 + 138, rh = (A.B - top) / rows, h = rh - 8; x.font = HF(h * 0.6); const cols = Math.max(1, Math.min(5, Math.floor(W / Math.max(h * 1.3, x.measureText(n).width * 1.15 + 6)))), cw = W / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = A.L + c * cw, y = top + r * rh; hiWide(x, guide, a, y, cw, h); if (r < Math.ceil(rows / 2) || (r < rows - 2 && c === 0)) hiIn(x, parts[r % parts.length], a, y, cw, h, look); }
  }]), o);
  const cons = (o.base || 'क').match(/क्ष|त्र|ज्ञ|श्र|[\u0958-\u095f]|[क-ह]़?/g), pen = document.createElement('canvas').getContext('2d')!; pen.font = HF(14);
  if (set === 'signs' && !cons) throw new Hint('एक व्यंजन लिखें, जैसे क (type a Hindi consonant).');
  // A very long word goes on to the next row, so it stays large enough to trace.
  const own = (o.words || '').split(/[\s,]+/).filter(Boolean).flatMap((w) => wrap((t) => pen.measureText(t).width, w, 95)).slice(0, 120);
  const list = set === 'own' ? (own.length ? own : ['अ']) : set === 'consonants' ? CONSONANTS.map((c) => c[0]) : set === 'all' ? [...VOWELS, ...CONSONANTS].map((c) => c[0]) : set === 'numbers' ? HNUM : set === 'signs' ? cons!.slice(0, 12).flatMap((c) => SIGNS.map((s) => c + s)) : set === 'two' ? TWO : set === 'three' ? THREE : set === 'matra' ? (o.sign === 'all' ? Object.values(MATRA).flatMap((w) => w.split(' ').slice(0, 2)) : (MATRA[o.sign] ?? MATRA.aa).split(' ')) : VOWELS.map((c) => c[0]);
  const words = ['two', 'three', 'matra'].includes(set) || (set === 'own' && list.some((w) => units(w).length > 1)), traced = o.trace === 'all' ? 99 : num(o.trace, 3, 1, 12), each = num(o.lines, 1, 1, 3), perRow = { small: 11, big: 6 }[o.size] ?? 8, per = Math.max(1, Math.floor(perRow / each)); let seen = 0;
  if (set === 'own') for (let i = 0, n = list.length; list.length < per; i++) list.push(list[i % n]); // a short list is repeated, so the page is full
  return pdf(share(list, per).map((part): Draw => { const from = seen; seen += part.length; return (x) => {
    const A = draw(x), y0 = hiRow(x, A, o), room = A.B - y0, rh = Math.min(room / part.length, (room / per) * 1.5), g = 8, H = rh - g, h = H / each, W = A.R - A.L, fw = words ? Math.min(W * 0.27, Math.max(84, H * 1.35)) : Math.min(H, 96), cols = Math.max(2, Math.round((W - fw - g) / (h * (words ? 1.5 : 1.02)))), cw = (W - fw - g) / cols, fh = Math.min(H, fw * 1.1);
    part.forEach((t, i) => {
      const y = y0 + i * rh, [c0, c1] = tint(A, from + i); box(x, A.L, y, fw, H, c0, 1.2, c1, 10); hiIn(x, t, A.L, y + (H - fh) / 2, fw, fh, 'ink', c0, 0.64, 700);
      for (let r = 0; r < each; r++) for (let c = 0; c < cols; c++) { const a = A.L + fw + g + c * cw; (words ? hiWide : hiCell)(x, guide, a, y + r * h, cw, h); if (c < traced) hiIn(x, t, a, y + r * h, cw, h, look); }
      if (set === 'own') tap('words', A.L, y, fw, H); if (set === 'signs') tap('base', A.L, y, fw, H);
    });
  }; }), o);
}
/** Picture and word, or the word alone in its own badge. */
function hiWord(x: Ctx, [, word, pic, note]: Akshar, a: number, y: number, w: number, h: number, c: string[], hot: string) {
  const cx = a + w / 2; if (!word) { txt(x, '', note!, { x: a + 10, y: y + 8, w: w - 20, h: h - 16, size: Math.max(11, Math.min(16, h * 0.14)), weight: 700, color: SOFT, align: 'center', va: 'mid', most: 5 }); return; }
  const foot = note ? 15 : 0;
  if (picture(x, pic, cx, y + h * 0.34, Math.min(w * 0.62, h * 0.56), c)) txt(x, '', word, { x: a + 6, y: y + h * 0.66, w: w - 12, h: h * 0.32 - foot, size: Math.min(28, h * 0.2), weight: 800, color: hot, align: 'center', va: 'mid', most: 1 });
  else { const q = Math.min(h - 20 - foot, w * 0.5), ty = y + h / 2 - q / 2 - foot / 2; box(x, a + 12, ty, w - 24, q, hot, 1.4, '#fff', q / 2); txt(x, '', word, { x: a + 20, y: ty, w: w - 40, h: q, size: Math.min(38, q * 0.56), weight: 800, color: hot, align: 'center', va: 'mid', most: 1 }); }
  if (note) txt(x, '', note, { x: a + 4, y: y + h - 16, w: w - 8, h: 13, size: 9.5, weight: 700, color: SOFT, align: 'center', va: 'mid', most: 1 });
}
async function hiPics(o: Opts, list: Akshar[], look: Look, guide: string, tint: Tint) {
  const per = { big: 4, small: 6 }[o.size] ?? 5, draw = await stage(o, o.heading || 'अक्षर, चित्र और शब्द'), tr = o.trace === 'all' ? 99 : num(o.trace, 3, 1, 12); let seen = 0;
  return pdf(share(list, per).map((part): Draw => { const from = seen; seen += part.length; return (x) => {
    const A = draw(x), y0 = hiRow(x, A, o), room = A.B - y0, rh = Math.min(room / part.length, (room / per) * 1.35), H = rh - 9, W = A.R - A.L, lw = Math.min(104, H), pw = 126;
    part.forEach((e, i) => {
      const y = y0 + i * rh, [c0, c1] = tint(A, from + i), a = A.L + lw + pw + 10, w = A.R - a - 9, h1 = (H - 24) / 2, n = Math.max(3, Math.round(w / h1)), y2 = y + 16 + h1;
      box(x, A.L, y, W, H, c0, 1.2, '#fff', 14); x.fillStyle = c1; x.beginPath(); x.roundRect(A.L + 0.6, y + 0.6, lw, H - 1.2, [13, 0, 0, 13]); x.fill(); hiIn(x, e[0], A.L, y + (H - Math.min(H, lw)) / 2, lw, Math.min(H, lw), 'ink', c0, 0.7, 800); hiWord(x, e, A.L + lw, y + 3, pw, H - 6, A.c, c0);
      const line = (t: string, m: number, yy: number, k: number, wide: boolean) => { for (let c = 0; c < m; c++) { (wide ? hiWide : hiCell)(x, guide, a + (c * w) / m, yy, w / m, h1); if (c < k) hiIn(x, t, a + (c * w) / m, yy, w / m, h1, look); } };
      line(e[0], n, y + 8, tr, false); if (e[1]) line(e[1], 2, y2, 1, true); else line(e[0], n, y2, 1, false);
    });
  }; }), o);
}
async function hiBig(o: Opts, list: Akshar[], look: Look, guide: string, tint: Tint) {
  const pages: Draw[] = [], pool = [...VOWELS.slice(0, 11), ...CONSONANTS.filter((c) => !c[3])].map((c) => c[0]);
  for (const [i, e] of list.entries()) {
    const [l, word, , note] = e, draw = await stage(o, o.heading || (word && !note ? `${l} से ${word}` : `${l} लिखो`));
    pages.push((x) => {
      const A = draw(x), y0 = hiRow(x, A, o), W = A.R - A.L, [c0, c1] = tint(A, i), ph = 222, lw = W * 0.56, rx = A.L + lw + 10, rw = W - lw - 10; box(x, A.L, y0, lw, ph, c0, 1.3, '#fff', 16); hl(x, A.L + 14, y0 + ph / 2, A.L + lw - 14, GUIDE, 0.6, [2, 5]); vl(x, A.L + lw / 2, y0 + 26, y0 + ph - 14, GUIDE, 0.6, [2, 5]); hiIn(x, l, A.L, y0 + 6, lw, ph, look === 'dots' ? 'dots' : 'outline', INK, 0.86, 800); say(x, 'उँगली फेरो, फिर रंग भरो', A.L + 14, y0 + 18, 10, SOFT, 700);
      box(x, rx, y0, rw, ph, c0, 1.3, c1, 16); hiWord(x, e, rx, y0 + 4, rw, ph - 8, A.c, c0);
      const gh = 112, top = y0 + ph + 12, rh = (A.B - gh - 6 - top) / 4, h = rh - 6, cols = Math.round(W / h), cw = W / cols; let y = top;
      for (let r = 0; r < (word ? 2 : 4); r++, y += rh) for (let c = 0; c < cols; c++) { const first = r === 0 && c === 0; hiCell(x, guide, A.L + c * cw, y, cw, h); if (r === 0 || (r < 3 && c < Math.floor(cols / 2))) hiIn(x, l, A.L + c * cw, y, cw, h, first ? 'ink' : look, c0); }
      if (word) for (let r = 0; r < 2; r++, y += rh) for (let c = 0; c < 3; c++) { const first = r === 0 && c === 0, a = A.L + (c * W) / 3; hiWide(x, guide, a, y, W / 3, h); if (r === 0 || c === 0) hiIn(x, word, a, y, W / 3, h, first ? 'ink' : look, c0); }
      const gy = A.B - gh, d = dice(i + 5), got = new Set<number>(), rest = pool.filter((p) => p !== l && !(l.length > 1 && p === l[0])); while (got.size < 6) got.add(d(0, 19)); box(x, A.L, gy, W, gh, c0, 1, '#fff', 12); x.fillStyle = c1; x.beginPath(); x.roundRect(A.L + 0.5, gy + 0.5, W - 1, 24, [12, 12, 0, 0]); x.fill(); say(x, `${l} ढूँढो और गोला लगाओ। कुल ६ हैं।`, A.L + 14, gy + 17, 11, c0, 800);
      for (let q = 0; q < 20; q++) { const c = (W - 20) / 10; paint(x, got.has(q) ? l : rest[d(0, rest.length - 1)], A.L + 10 + ((q % 10) + 0.5) * c, gy + 56 + Math.floor(q / 10) * 38, 25, 'ink', HF(25), { align: 'center' }); }
    });
  }
  return pdf(pages, o);
}
async function hiChart(o: Opts, tint: Tint) {
  const draw = await stage(o, o.heading || 'हिंदी वर्णमाला'), C = CONSONANTS, rows: Akshar[][] = [VOWELS.slice(0, 7), VOWELS.slice(7), ...[0, 5, 10, 15, 20].map((s) => C.slice(s, s + 5)), C.slice(25, 29), C.slice(29, 33), C.slice(33)];
  return pdf([(x) => {
    const A = draw(x), lab = 20, g = 5, rh = (A.B - A.T - 2 * lab) / 10; let y = A.T;
    rows.forEach((row, r) => {
      if (r === 0 || r === 2) { x.fillStyle = A.c[3]; x.beginPath(); x.roundRect(A.L, y + 2, 5, 13, 2); x.fill(); say(x, r ? 'व्यंजन' : 'स्वर', A.L + 11, y + 14, 13, A.c[0], 800); y += lab; }
      const w = (A.R - A.L - (row.length - 1) * g) / row.length, h = rh - g, [c0, c1] = tint(A, r), wh = 17, top = h - wh;
      row.forEach(([l, word, pic], i) => {
        const a = A.L + i * (w + g), cy = y + top / 2 + 3; box(x, a, y, w, h, c0, 0.9, (r + i) % 2 ? '#fff' : c1, 9);
        if (!word) { hiIn(x, l, a + 2, y, w - 4, h, 'ink', c0, 0.6, 800); return; }
        if (!pic) { hiIn(x, l, a + 2, y + 1, w - 4, top + 3, 'ink', c0, 0.7, 800); txt(x, '', word, { x: a + 3, y: y + h - wh - 1, w: w - 6, h: wh, size: 12, weight: 700, align: 'center', va: 'mid', most: 1 }); return; }
        hiIn(x, l, a + 2, y + 1, w * 0.52, top + 3, 'ink', c0, 0.7, 800);
        if (!picture(x, pic, a + w * 0.74, cy, Math.min(top * 0.66, w * 0.4), A.c)) { x.fillStyle = A.c[3] + '66'; x.beginPath(); x.arc(a + w * 0.74, cy, Math.min(top * 0.28, w * 0.17), 0, 7); x.fill(); }
        txt(x, '', word, { x: a + 3, y: y + h - wh - 1, w: w - 6, h: wh, size: 12, weight: 700, align: 'center', va: 'mid', most: 1 });
      }); y += rh;
    });
  }], o);
}

/* ---------- flashcards ---------- */
type Card = { q: string; a: string; hint: string; pic: string };
const DECKS: Record<string, [string, string]> = {
  physics: ['Physics formulas', `Newton's second law | F = ma | Force, mass, acceleration
First equation of motion | v = u + at | Speed after time t
Second equation of motion | s = ut + ½at² | Distance in time t
Third equation of motion | v² = u² + 2as | No time in it
Momentum | p = mv | Mass and velocity
Kinetic energy | KE = ½mv² | Energy of motion
Potential energy near the ground | PE = mgh | Mass, gravity, height
Work done by a constant force | W = Fs cos θ | θ is the angle between F and s
Power | P = W / t | Work done each second
Pressure | P = F / A | Force on an area
Density | ρ = m / V | Mass and volume
Ohm's law | V = IR | Voltage, current, resistance
Electric power | P = VI = I²R = V²/R | Three forms
Newton's law of gravitation | F = Gm₁m₂ / r² | Two masses, distance r
Wave speed | v = fλ | Frequency and wavelength
Mirror formula | 1/v + 1/u = 1/f | Plus sign
Lens formula | 1/v − 1/u = 1/f | Minus sign
Snell's law | n₁ sin θ₁ = n₂ sin θ₂ | Bending of light`],
  chem: ['Symbols and valency', `Hydrogen | H, valency 1
Carbon | C, valency 4
Nitrogen | N, valency 3
Oxygen | O, valency 2
Fluorine | F, valency 1
Sodium | Na, valency 1 | Latin: natrium
Magnesium | Mg, valency 2
Aluminium | Al, valency 3
Phosphorus | P, valency 3 and 5
Sulphur | S, valency 2, 4 and 6
Chlorine | Cl, valency 1
Potassium | K, valency 1 | Latin: kalium
Calcium | Ca, valency 2
Iron | Fe, valency 2 and 3 | Latin: ferrum
Copper | Cu, valency 1 and 2 | Latin: cuprum
Zinc | Zn, valency 2
Silver | Ag, valency 1 | Latin: argentum
Tin | Sn, valency 2 and 4 | Latin: stannum
Mercury | Hg, valency 1 and 2 | Latin: hydrargyrum
Lead | Pb, valency 2 and 4 | Latin: plumbum`],
  maths: ['Maths formulas', `(a + b)² | a² + 2ab + b²
(a − b)² | a² − 2ab + b²
a² − b² | (a + b)(a − b)
(a + b)³ | a³ + 3a²b + 3ab² + b³
a³ + b³ | (a + b)(a² − ab + b²)
a³ − b³ | (a − b)(a² + ab + b²)
Roots of ax² + bx + c = 0 | x = (−b ± √(b²−4ac)) / 2a | a is not 0
Discriminant of ax² + bx + c = 0 | D = b² − 4ac | Equal roots when it is 0
nth term of an AP | a + (n − 1)d | First term a, common difference d
Sum of n terms of an AP | (n/2)[2a + (n − 1)d] | First term a, common difference d
sin²θ + cos²θ | 1
1 + tan²θ | sec²θ
Distance between (x₁, y₁) and (x₂, y₂) | √((x₂ − x₁)² + (y₂ − y₁)²) | Use Pythagoras
Area of a circle | πr²
Circumference of a circle | 2πr
Volume of a cylinder | πr²h
Volume of a cone | (1/3)πr²h | One third of a cylinder
Volume of a sphere | (4/3)πr³
Surface area of a sphere | 4πr² | Four circles`],
  bio: ['Biology terms', `Cell | The basic unit of life
Nucleus | The part of a cell that holds DNA and controls its work
Mitochondria | The parts of a cell that release energy from food | Powerhouse of the cell
Ribosome | The part of a cell that makes proteins
Chloroplast | The part of a plant cell where photosynthesis happens | It is green
Photosynthesis | Plants make glucose from carbon dioxide and water, using sunlight
Osmosis | Water moves through a semipermeable membrane, from a dilute to a concentrated solution
Diffusion | Particles spread from higher to lower concentration
Enzyme | A substance, mostly protein, that speeds up reactions in living things
Tissue | A group of similar cells that do one job together
Xylem | Carries water and minerals up from the roots
Phloem | Carries food from the leaves to the rest of the plant
Stomata | Tiny pores in leaves that let gases in and out
Transpiration | Loss of water vapour from a plant, mostly from its leaves
Neuron | A nerve cell. It carries messages in the body
Haemoglobin | The red pigment in blood that carries oxygen | It has iron
Nephron | The filtering unit of the kidney
Alveoli | Tiny air sacs in the lungs where gases are exchanged`],
  history: ['Indian history dates', `First Battle of Panipat | 1526 | Babur and Ibrahim Lodi
Battle of Plassey | 1757 | Robert Clive and Siraj-ud-Daulah
Battle of Buxar | 1764 | Seven years after Plassey
The Revolt begins at Meerut | 10 May 1857
Indian National Congress is formed | 1885 | First session in Bombay
Partition of Bengal | 1905 | Lord Curzon
Gandhi returns from South Africa | 1915
Champaran Satyagraha | 1917 | Indigo farmers in Bihar
Jallianwala Bagh massacre | 13 April 1919 | Amritsar
Non-Cooperation Movement begins | 1920
Chauri Chaura incident | February 1922
Congress demands Purna Swaraj | December 1929 | Lahore session
Dandi March begins | 12 March 1930 | Salt law
Gandhi-Irwin Pact | March 1931
Quit India resolution | 8 August 1942 | Do or Die
India becomes independent | 15 August 1947
Constitution is adopted | 26 November 1949
Constitution comes into force | 26 January 1950 | Republic Day`],
  english: ['English words', `Abundant | More than enough | Opposite: scarce
Ancient | Very old | Opposite: modern
Benevolent | Kind and helpful | Opposite: cruel
Candid | Honest and direct
Diligent | Hard-working and careful | Opposite: lazy
Eloquent | Able to speak clearly and well
Frugal | Careful with money | Opposite: wasteful
Genuine | Real, not fake | Opposite: false
Hostile | Unfriendly | Opposite: friendly
Inevitable | Sure to happen
Jubilant | Very happy about a success
Lucid | Clear and easy to understand | Opposite: confusing
Meticulous | Very careful about small details | Opposite: careless
Novice | A person new to some work | Opposite: expert
Obsolete | No longer used, out of date
Prudent | Wise and careful in decisions | Opposite: reckless
Resilient | Able to recover quickly from trouble
Scarce | Hard to find, not enough | Opposite: plentiful
Tranquil | Calm and peaceful
Vivid | Bright and clear in the mind | Opposite: dull`],
};
const EMOJI = /(?:[\u{1F300}-\u{1FAFF}]|[\u2600-\u27BF\u2B50\u231A\u23F0]\uFE0F?)[\uFE0F\u{1F3FB}-\u{1F3FF}]?(?:\u200D[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*/u;
/** "question | answer | hint". A picture typed in the question is taken out and drawn large. */
const readCards = (t?: string): Card[] => lines(t).map((l) => {
  const at = [/\s*\|\s*/, /\t+/, /\s*=\s*/, /\s+[-–:]\s+/].map((r, i) => ({ m: l.match(r), i })).find((z) => z.m); let [q, a, hint] = at ? [l.slice(0, at.m!.index), l.slice(at.m!.index! + at.m![0].length), ''] : [l, '', ''];
  if (at && at.i < 2) { const k = a.match(at.i ? /\t+/ : /\s*\|\s*/); if (k) { hint = a.slice(k.index! + k[0].length).replace(/\s*[|\t]\s*/g, ' '); a = a.slice(0, k.index); } }
  let pic = ''; const e = q.match(EMOJI)?.[0]; if (e && hasSticker(e)) { pic = e; q = q.replace(e, '').replace(/\s+/g, ' ').trim(); } return { q, a, hint, pic };
});
async function flash(o: Opts) {
  await fontsIn(); const deck = DECKS[o.deck], logo = await loadLogo(o.logo);
  let all = (deck ? [...readCards(deck[1]), ...readCards(o.extra)] : readCards(o.cards ?? DECKS.physics[1])).slice(0, 200); if (!all.length) all = [{ q: 'Question', a: 'Answer', hint: '', pic: '' }];
  if (o.order === 'mix') { const d = dice(7); for (let k = all.length - 1; k > 0; k--) { const r = d(0, k); [all[k], all[r]] = [all[r], all[k]]; } }
  const c = hues(o), look = LOOKS[o.design], frame = o.design === 'frame', type = o.type || 'classic', fld = o.mode === 'fold', label = o.label || deck?.[0] || 'Flashcards', swap = o.front === 'answer', field = deck ? 'deck' : 'cards';
  const [cols, rows] = fld ? [1, { '4': 2, '6': 3, '10': 5, '12': 6 }[o.each] ?? 4] : ({ '4': [2, 2], '6': [2, 3], '10': [2, 5], '12': [3, 4] } as Record<string, number[]>)[o.each] ?? [2, 4], per = cols * rows, base = { '4': 30, '6': 25, '10': 19, '12': 17 }[o.each] ?? 21, pages: Draw[] = [];
  /** One face, drawn 6 points inside the cut line, so a small shift between the two sides does not show. */
  const face = (x: Ctx, k: Card, n: number, a0: number, y0: number, w0: number, h0: number, back: boolean) => {
    const a = a0 + 6, y = y0 + 6, w = w0 - 12, h = h0 - 12, [deep, mid, tint, pop] = c, t = (back !== swap ? k.a : k.q) || (back ? '' : k.a || k.q), no = o.numbers === 'no' ? '' : String(n + 1), head = 21, R = 11, cx = a + w / 2, tag = back ? (swap ? 'Question' : 'Answer') : label, tagName = back ? '' : 'label';
    let T = y + head + 6, B = y + h - 8, ink = back ? INK : deep; x.save();
    if (type === 'bold') {
      if (back) { box(x, a + 1.5, y + 1.5, w - 3, h - 3, deep, 3, '#fff', R); say(x, tag, a + 14, y + 19, 9.5, deep, 800); if (no) say(x, no, a + w - 14, y + 19, 9.5, deep, 800, 'right'); }
      else { box(x, a, y, w, h, '#fff', 0, tint, R); x.save(); x.beginPath(); x.roundRect(a, y, w, h, R); x.clip(); x.globalAlpha = 0.16; x.fillStyle = mid; for (const q of [0.66, 0.42]) { x.beginPath(); x.arc(a + w, y + h, h * q, 0, 7); x.fill(); } x.globalAlpha = 1; const g = x.createLinearGradient(a, y, a + w, y); g.addColorStop(0, deep); g.addColorStop(0.7, deep); g.addColorStop(1, mid); x.fillStyle = g; x.fillRect(a, y, w, 29); x.fillStyle = pop; x.fillRect(a, y + 29, w, 3); x.restore(); box(x, a + 1, y + 1, w - 2, h - 2, deep, 2, '', R - 1); txt(x, tagName, tag, { x: a + 14, y: y + 7, w: w - 60, h: 16, size: 11.5, weight: 800, color: '#fff', va: 'mid', most: 1 }); if (no) say(x, no, a + w - 14, y + 19, 11.5, '#fff', 800, 'right'); }
      T = y + (back ? 28 : 37);
    } else if (type === 'ticket') {
      const q = 13; x.beginPath(); x.moveTo(a + q, y); x.lineTo(a + w - q, y); x.arc(a + w, y, q, Math.PI, Math.PI / 2, true); x.lineTo(a + w, y + h - q); x.arc(a + w, y + h, q, -Math.PI / 2, Math.PI, true); x.lineTo(a + q, y + h); x.arc(a, y + h, q, 0, -Math.PI / 2, true); x.lineTo(a, y + q); x.arc(a, y, q, Math.PI / 2, 0, true); x.closePath(); x.fillStyle = back ? '#fff' : tint; x.fill(); x.strokeStyle = deep; x.lineWidth = 1.5; x.stroke();
      box(x, a + 14, y + 7, w - 28, h - 14, pop, 1); const s = no ? `${tag}  ·  ${no}` : tag; x.font = `800 9.5px ${F}`; const pw = Math.min(w - 50, x.measureText(s).width + 22); x.fillStyle = deep; x.beginPath(); x.roundRect(cx - pw / 2, y - 1, pw, 18, 9); x.fill(); txt(x, tagName, s, { x: cx - pw / 2 + 8, y: y + 1, w: pw - 16, h: 14, size: 9.5, weight: 800, color: '#fff', align: 'center', va: 'mid', most: 1 }); T = y + 23; B = y + h - 12;
    } else if (type === 'ruled') {
      box(x, a, y, w, h, frame || look ? deep : '#66728c', frame ? 2 : 1, look ? tint : '#fff', 6); x.beginPath(); x.roundRect(a + 1, y + 1, w - 2, h - 2, 5); x.clip(); txt(x, tagName, tag, { x: a + 30, y: y + 8, w: w - 64, h: 14, size: 9.5, weight: 800, color: deep, most: 1 }); if (no) say(x, no, a + w - 12, y + 19.5, 10, deep, 800, 'right'); hl(x, a, y + 27, a + w, RED, 1.3); vl(x, a + 22, y, y + h, '#f0b6bb', 0.8); T = y + 27;
    } else {
      box(x, a, y, w, h, deep, frame ? 1.8 : 1.3, look && !back ? '#fff' : back ? tint : '#fff', R); if (frame) box(x, a + 4, y + 4, w - 8, h - 8, mid, 0.6, '', R - 3);
      const band = back ? 0 : look ? 1 : 0; if (band) { x.save(); x.beginPath(); x.roundRect(a, y, w, h, R); x.clip(); const g = x.createLinearGradient(a, y, a + w, y); g.addColorStop(0, deep); g.addColorStop(1, mid); x.fillStyle = g; x.fillRect(a, y, w, head); x.restore(); } else if (!back && !frame) { x.fillStyle = tint; x.beginPath(); x.roundRect(a + 0.7, y + 0.7, w - 1.4, head, [R - 1, R - 1, 0, 0]); x.fill(); hl(x, a, y + head, a + w, deep, 0.8); }
      const col = band ? '#fff' : deep; txt(x, tagName, tag, { x: a + 13, y: y + (frame ? 7 : 4), w: w - 54, h: 14, size: 9.5, weight: 800, color: col, va: 'mid', most: 1 }); if (no) say(x, no, a + w - 13, y + (frame ? 17.5 : 14.5), 9.5, col, 800, 'right');
    }
    const hint = !back && !swap && o.hints !== 'no' && k.hint ? (/^[\p{L} ]+:/u.test(k.hint) ? k.hint : 'Hint: ' + k.hint) : '', ticks = !back && o.ticks === 'yes', who = back ? o.school : '', mark = back && logo, pad = type === 'ruled' ? 30 : type === 'ticket' ? 22 : 15, room = look ? 30 : 0, tickW = ticks ? 70 : 0, fy = B - 3, wide = w - 2 * pad - room, need = (x.font = `600 9.5px ${F}`, hint ? x.measureText(hint).width : 0), rows2 = need > wide * 1.15 ? 2 : 1, hintT = rows2 > 1 ? clip(x, hint, wide, 2) : hint, two = need > wide * 1.15 || (ticks && need > wide - tickW) ? 12 * rows2 + (ticks ? 2 : -12) : 0; if (hint || ticks || who) B -= 17 + two; else if (look) B -= 16; if (mark) B = Math.min(B, y + h - 36);
    if (look) sticker(x, look.s[n % 5], a + w - (type === 'ticket' ? 30 : 22), y + h - (type === 'ticket' ? 25 : 20), 25, 8);
    if (mark) drawLogo(x, logo, a + pad + 13, y + h - 34, 26, 26); if (who) txt(x, '', who, { x: a + pad + (mark ? 32 : 0), y: fy - 12, w: w - 2 * pad - (mark ? 32 : 0) - room, h: 14, size: 9, weight: 700, color: SOFT, most: 1, va: 'mid' });
    if (hint) txt(x, field, hintT, { x: a + pad, y: fy - 12 - two, w: wide - (two ? 0 : tickW), h: 13 + 12 * (rows2 - 1), size: 9.5, weight: 600, color: SOFT, most: rows2, va: 'mid' });
    if (ticks) for (let i = 0; i < 5; i++) { x.strokeStyle = deep; x.lineWidth = 1; x.beginPath(); x.arc(a + w - pad - room - 5 - (4 - i) * 13, fy - 5, 4.6, 0, 7); x.stroke(); }
    const pic = back === swap ? k.pic : '', pz = pic ? Math.min(h * 0.27, 62) : 0, size = (back ? 0.88 : 1) * base, wt = back ? 700 : 800, tap0 = back ? '' : field, cut = (w1: number, h1: number, fs: number, gap: number) => { x.font = `${wt} ${fs}px ${F}`; return clip(x, t, w1, Math.max(1, Math.floor(h1 / gap))); };
    if (type === 'ruled') {
      // Words sit on the printed lines.
      const L = a + pad, W2 = w - pad - 12 - (pic ? pz + 8 : 0), t1 = cut(W2, B - T - 3, 9.2, 12); let gap = base * 1.28, list: string[] = [], fs = size; for (; gap > 11; gap -= 1) { fs = Math.min(size, gap * 0.76); x.font = `${wt} ${fs}px ${F}`; list = fold(x, t1, W2); if (list.length * gap <= B - T - 3 && !(gap > 15 && t1.split(/\s+/).some((q) => x.measureText(q).width > W2))) break; }
      const many = Math.floor((y + h - T - 4) / gap), fit = Math.max(1, Math.floor((B - T) / gap)), from = Math.max(0, Math.floor((fit - list.length) / 2)); for (let i = 1; i <= many; i++) hl(x, a, T + i * gap, a + w, '#a9bbdc', 0.8); if (tap0) tap(tap0, L, T, W2, B - T);
      x.fillStyle = back ? INK : deep; x.font = `${wt} ${fs}px ${F}`; list.slice(0, fit).forEach((l, i) => x.fillText(l, L, T + (from + i + 1) * gap - gap * 0.2)); if (pic) sticker(x, pic, a + w - 14 - pz / 2, T + 6 + pz / 2, pz);
    } else if (pic) { const tx = T + Math.max(0, (B - T - pz - size * 2.6) / 2); sticker(x, pic, cx, tx + pz / 2, pz); const h2 = B - tx - pz - 2; txt(x, tap0, cut(w - 2 * pad, h2, 8, 9.8), { x: a + pad, y: tx + pz + 2, w: w - 2 * pad, h: h2, size, weight: wt, color: ink, align: 'center', most: 30 }); }
    else txt(x, tap0, cut(w - 2 * pad, B - T, 8, 9.8), { x: a + pad, y: T, w: w - 2 * pad, h: B - T, size: back && t.length < 12 ? size * 1.25 : size, weight: wt, color: ink, align: 'center', va: 'mid', most: 30 });
    x.restore();
  };
  for (let s = 0; s < all.length; s += per) {
    const part = all.slice(s, s + per), used = Math.ceil(part.length / cols), sheet = (back: boolean): Draw => (x, W, H) => {
      const L = 24, T = 22, cw = (W - 2 * L) / cols, ch = (H - T - 30) / rows, cut = GUIDE;
      // On the answer side the columns are mirrored, so each answer lies behind its own question after a long-edge flip.
      part.forEach((k, i) => { const r = Math.floor(i / cols), q = i % cols; if (fld) { face(x, k, s + i, L, T + i * ch, cw / 2, ch, false); face(x, k, s + i, L + cw / 2, T + i * ch, cw / 2, ch, true); } else face(x, k, s + i, L + (back ? cols - 1 - q : q) * cw, T + r * ch, cw, ch, back); });
      if (!back) { for (let r = 0; r <= used; r++) hl(x, L - 6, T + r * ch, W - L + 6, cut, 0.7, [4, 3]); for (let q = 0; q <= cols; q++) vl(x, L + q * cw, T - 6, T + used * ch + 6, cut, 0.7, [4, 3]); } if (fld) vl(x, W / 2, T, T + used * ch, GUIDE, 0.9, [1.2, 2.5]);
    };
    pages.push(sheet(false)); if (!fld) pages.push(sheet(true));
  }
  return pdf(pages, o);
}

export const writing = { handwriting, hindi, flash };
