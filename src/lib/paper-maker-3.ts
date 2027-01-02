/** Third set of printable sheets: periodic table, times tables, sums, handwriting, Hindi letters, flashcards, name slips, lesson plan, attendance, Cornell notes, calendar, accounts. */
import { getPdfLib } from './pdf-runtime';
import { urlLine } from './pdf-url-line';
import { taps, tap, embedCanvas } from './sheet-text';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from './page-designs';
import { elements } from '~/data/elements';

type Opts = Record<string, string>;
type Draw = (x: Ctx, w: number, h: number) => void;
const PW = 595.28, PH = 841.89, INK = '#1c1a17', SOFT = '#6b665d', RULE = '#b9b3a7';
const lines = (t?: string) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
const num = (v: string | undefined, d: number, a: number, b: number) => Math.round(Math.min(b, Math.max(a, Number(v) || d)));
const pagesOf = (o: Opts) => num(o.count || o.pages, 1, 1, 100);

/** Draws each page on a canvas, so every script works. `copies` prints the whole set again without drawing it twice. */
async function pdf(pages: Draw[], o: Opts, land = false, copies = 1) {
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
const hl = (x: Ctx, a: number, y: number, b: number, c = RULE, w = 0.7, dash: number[] = []) => { x.save(); x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); x.restore(); };
const vl = (x: Ctx, a: number, y: number, b: number, c = RULE, w = 0.7, dash: number[] = []) => { x.save(); x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash); x.beginPath(); x.moveTo(a, y); x.lineTo(a, b); x.stroke(); x.restore(); };
const box = (x: Ctx, a: number, b: number, w: number, h: number, c = RULE, lw = 0.7, fill = '', r = 0) => { x.beginPath(); if (r) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.strokeStyle = c; x.lineWidth = lw; x.stroke(); } };
const say = (x: Ctx, t: string, a: number, y: number, size: number, c = INK, weight = 600, align: CanvasTextAlign = 'left') => { x.font = `${weight} ${size}px ${F}`; x.fillStyle = c; x.textAlign = align; x.fillText(t, a, y); x.textAlign = 'left'; };
/** "Name: Asha", or a line to write on. */
const fill = (x: Ctx, n: string, label: string, v: string | undefined, a: number, y: number, w: number, size = 11) => {
  say(x, label, a, y, size, SOFT, 600); const lw = x.measureText(label).width + 6; tap(n, a, y - size - 3, w, size + 9);
  hl(x, a + lw, y + 3, a + w, '#8d877b', 0.6); txt(x, '', v ?? '', { x: a + lw + 3, y: y - size - 2, w: w - lw - 5, h: size + 5, size: size + 1, weight: 700, most: 1, va: 'bottom' });
};
/** The same numbers every time for one set, so a sheet printed again still matches its answers. */
const dice = (seed: number) => { let n = seed * 48271 + 11; for (let i = 0; i < 5; i++) n = (n * 48271) % 2147483647; return (a: number, b: number) => { n = (n * 48271) % 2147483647; return a + (n % (b - a + 1)); }; };

/* ---------- periodic table ---------- */
function periodic(o: Opts) {
  const blank = o.type === 'blank', bw = o.type === 'bw', top = num(o.upto, 118, 1, 118), tint = { s: '#ffe3dc', p: '#e2f3e4', d: '#e1ebff', f: '#fdf0cc' }, deep = { s: '#a5341c', p: '#1b6a3a', d: '#25479c', f: '#7b5600' };
  return pdf([(x, W) => {
    const L = 24, cw = (W - 2 * L) / 18, ch = 49, y0 = 74;
    txt(x, 'heading', o.heading || (blank ? 'Periodic table: fill in the symbols' : 'Periodic table of the elements'), { x: 150, y: 22, w: W - 300, h: 28, size: 21, weight: 800, align: 'center', most: 1 });
    for (let g = 1; g <= 18; g++) { const first = [1, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 1][g - 1]; say(x, String(g), L + (g - 0.5) * cw, y0 + (first - 1) * ch - 4, 8.5, SOFT, 700, 'center'); }
    for (let p = 1; p <= 7; p++) say(x, String(p), L - 6, y0 + (p - 0.45) * ch, 8.5, SOFT, 700, 'right');
    for (const e of elements) {
      const a = L + (e.col - 1) * cw, b = y0 + (e.row - 1) * ch + (e.row > 7 ? 14 : 0), on = e.z <= top, c = bw || blank ? INK : deep[e.block];
      box(x, a + 0.6, b + 0.6, cw - 1.2, ch - 1.2, bw || blank ? '#777' : deep[e.block], 0.6, bw || blank || !on ? '#fff' : tint[e.block]); if (!on && !blank) continue;
      say(x, String(e.z), a + 4, b + 10, 7.5, c, 700); if (blank) continue;
      say(x, e.s, a + cw / 2, b + 26, 16, c, 800, 'center'); txt(x, '', e.name, { x: a + 1.5, y: b + 28.5, w: cw - 3, h: 8, size: 6.4, weight: 600, align: 'center', most: 1 }); if (o.mass !== 'no') say(x, e.mass, a + cw / 2, b + 43, 6.6, '#3c3932', 600, 'center');
    }
    say(x, 'Lanthanoids 58–71', L + 2, y0 + 7.5 * ch + 16, 8.5, SOFT, 700); say(x, 'Actinoids 90–103', L + 2, y0 + 8.5 * ch + 16, 8.5, SOFT, 700);
    if (!blank) { const kx = L + 3.2 * cw, ky = y0 + 14; box(x, kx, ky, 42, 46, '#777', 0.8, '#fff'); say(x, '6', kx + 4, ky + 10, 7.5, INK, 700); say(x, 'C', kx + 21, ky + 26, 16, INK, 800, 'center'); say(x, 'Carbon', kx + 21, ky + 34.5, 6.4, INK, 600, 'center'); if (o.mass !== 'no') say(x, '12.011', kx + 21, ky + 43, 6.6, INK, 600, 'center'); say(x, 'Atomic number', kx + 50, ky + 10, 8, SOFT); say(x, 'Symbol', kx + 50, ky + 23, 8, SOFT); say(x, 'Name', kx + 50, ky + 34.5, 8, SOFT); if (o.mass !== 'no') say(x, 'Atomic mass', kx + 50, ky + 44, 8, SOFT); }
    if (!blank && !bw) (['s', 'p', 'd', 'f'] as const).forEach((k, i) => { const a = L + (7.1 + i * 1.25) * cw; box(x, a, y0 + 30, 11, 11, deep[k], 0.7, tint[k]); say(x, `${k}-block`, a + 15, y0 + 39, 8.5, INK, 700); });
    if (blank) { fill(x, 'heading', 'Name', '', L + 3.2 * cw, y0 + 30, 200); fill(x, 'heading', 'Score', '', L + 3.2 * cw + 220, y0 + 30, 110); }
  }], o, true);
}

/* ---------- times tables ---------- */
function tables(o: Opts) {
  const a = num(o.from, 2, 1, 99), b = Math.max(a, num(o.to, 20, 1, 100)), last = Math.min(b, a + 47), upto = num(o.upto, 10, 10, 20), hi = o.digits === 'hi', blank = o.mode === 'blank', p = pal(o.colour), D = (n: number) => (hi ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x966 + Number(d))) : String(n));
  const cols = 3, rows = upto > 12 ? 2 : o.size === 'big' ? 2 : 4, per = cols * rows, all = Array.from({ length: last - a + 1 }, (_, i) => a + i), pages: Draw[] = [];
  for (let s = 0; s < all.length; s += per) pages.push((x, W, H) => {
    txt(x, 'heading', o.heading || (hi ? `${D(a)} से ${D(last)} तक पहाड़े` : `Tables ${a} to ${last}`), { x: 40, y: 24, w: W - 80, h: 30, size: 23, weight: 800, color: p[0], align: 'center', most: 1 });
    const L = 30, gap = 10, top = 66, cw = (W - 2 * L - (cols - 1) * gap) / cols, ch = (H - top - 36 - (rows - 1) * gap) / rows;
    all.slice(s, s + per).forEach((n, i) => {
      const cx = L + (i % cols) * (cw + gap), cy = top + Math.floor(i / cols) * (ch + gap), head = 24, rh = (ch - head - 6) / upto, fs = Math.min(15, rh * 0.82);
      box(x, cx, cy, cw, ch, p[1], 1, '#fff', 8); x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 8); x.clip(); x.fillStyle = p[2]; x.fillRect(cx, cy, cw, head); x.restore(); say(x, hi ? `${D(n)} का पहाड़ा` : `Table of ${n}`, cx + cw / 2, cy + 16.5, 12.5, p[0], 800, 'center');
      for (let k = 1; k <= upto; k++) { const y = cy + head + 3 + (k - 0.24) * rh, m = cx + cw / 2; say(x, D(n), m - 46, y, fs, INK, 600, 'right'); say(x, '×', m - 37, y, fs, SOFT, 600, 'center'); say(x, D(k), m - 8, y, fs, INK, 600, 'right'); say(x, '=', m + 4, y, fs, SOFT, 600, 'center'); if (blank) hl(x, m + 16, y + 1, m + 60, '#8d877b', 0.6); else say(x, D(n * k), m + 50, y, fs, p[0], 800, 'right'); }
    });
  });
  return pdf(pages, o);
}

/* ---------- maths worksheets ---------- */
function sums(o: Opts) {
  const op = o.op || 'add', dg = num(o.digits, 2, 1, 4), per = num(o.each, 20, 12, 30), sheets = num(o.sheets, 1, 1, 10), p = pal(o.colour), hi = 10 ** dg - 1, lo = dg > 1 ? 10 ** (dg - 1) : 1;
  type S = { a: number; b: number; s: string; r: string }; const sets: S[][] = [];
  for (let n = 0; n < sheets; n++) {
    const d = dice(num(o.set, 1, 1, 999) * 131 + n * 7 + dg * 3 + op.length), list: S[] = [], seen = new Set<string>();
    for (let t = 0; list.length < per && t < 6000; t++) {
      const k = op === 'mix' ? ['add', 'sub', 'mul', 'div'][list.length % 4] : op; let a = d(lo, hi), b = d(lo, hi), r = '', s = '+';
      if (k === 'add') { const carry = String(a).split('').reverse().some((v, i) => Number(v) + Number(String(b).split('').reverse()[i] ?? 0) > 9); if (t < 5000 && ((o.carry === 'no' && carry) || (o.carry === 'yes' && !carry))) continue; r = String(a + b); }
      else if (k === 'sub') { if (a < b) [a, b] = [b, a]; const borrow = String(a).split('').reverse().some((v, i) => Number(v) < Number(String(b).split('').reverse()[i] ?? 0)); if (t < 5000 && ((o.carry === 'no' && borrow) || (o.carry === 'yes' && !borrow))) continue; s = '−'; r = String(a - b); }
      else if (k === 'mul') { b = d(2, o.by === '2' ? 99 : 9); if (o.by === '2' && b < 10) continue; s = '×'; r = String(a * b); }
      else { b = d(2, o.by === '2' ? 25 : 9); if (o.by === '2' && b < 10) continue; if (a < b) a += b * 2; if (o.rem === 'yes') { const q = Math.floor(a / b); r = a % b ? `${q} R ${a % b}` : String(q); } else { a -= a % b; r = String(a / b); } s = '÷'; }
      const key = `${a}${s}${b}`; if (t < 3000 && seen.has(key)) continue; seen.add(key); list.push({ a, b, s, r });
    }
    sets.push(list);
  }
  const title = o.heading || { add: 'Addition worksheet', sub: 'Subtraction worksheet', mul: 'Multiplication worksheet', div: 'Division worksheet', mix: 'Mixed maths worksheet' }[op] || 'Maths worksheet';
  const page = (list: S[], n: number, key: boolean): Draw => (x, W, H) => {
    txt(x, 'heading', `${title}${sheets > 1 ? ` ${n + 1}` : ''}${key ? ': answers' : ''}`, { x: 40, y: 24, w: W - 80, h: 28, size: 21, weight: 800, color: p[0], align: 'center', most: 1 });
    if (!key) { fill(x, 'name', 'Name', o.name, 40, 78, 220); fill(x, 'cls', 'Class', o.cls, 276, 78, 90); say(x, 'Date', 382, 78, 11, SOFT); hl(x, 410, 81, 465, '#8d877b', 0.6); say(x, 'Marks', 478, 78, 11, SOFT); hl(x, 514, 81, W - 40, '#8d877b', 0.6); }
    const cols = key ? 5 : 4, rows = Math.ceil(per / cols), top = 98, cw = (W - 80) / cols, ch = Math.min(key ? 46 : 150, (H - top - 40) / rows);
    list.forEach((q, i) => {
      const a = 40 + (i % cols) * cw, y = top + Math.floor(i / cols) * ch; box(x, a, y, cw, ch, '#ddd8cc', 0.6); say(x, `${i + 1}.`, a + 6, y + 14, 9.5, p[0], 800);
      if (key) { say(x, q.r, a + cw / 2 + 4, y + ch / 2 + 7, 15, INK, 700, 'center'); return; }
      const s = Math.min(22, ch * 0.2), R = a + cw * 0.68; if (q.s === '÷') { const t = `${q.a} ÷ ${q.b} =`; say(x, t, a + cw / 2, y + Math.max(ch * 0.3, 30), Math.min(18, s), INK, 600, 'center'); return; }
      const y1 = y + ch * 0.28; say(x, String(q.a), R, y1, s, INK, 600, 'right'); say(x, String(q.b), R, y1 + s * 1.25, s, INK, 600, 'right'); say(x, q.s, a + cw * 0.24, y1 + s * 1.25, s, INK, 600, 'center'); hl(x, a + cw * 0.18, y1 + s * 1.55, a + cw * 0.76, INK, 1); 
    });
  };
  return pdf([...sets.map((l, n) => page(l, n, false)), ...(o.key === 'no' ? [] : sets.map((l, n) => page(l, n, true)))], o);
}

/* ---------- handwriting ---------- */
const HAND = '"Caveat","Manrope Variable","Noto Sans Devanagari",Arial,sans-serif';
async function handwriting(o: Opts) {
  const fam = o.font === 'plain' ? F : HAND; if (fam === HAND) await document.fonts.load(`700 40px Caveat`).catch(() => {});
  const size = { small: 26, big: 52 }[o.size] ?? 38, src = lines(o.words).length ? lines(o.words) : ['Aa Bb Cc Dd Ee'], trace = num(o.trace, 2, 1, 6), blank = o.empty === '0' ? 0 : num(o.empty, 1, 1, 6), m = document.createElement('canvas').getContext('2d')!; m.font = `700 ${size}px ${fam}`;
  const up = (t: string) => m.measureText(t).actualBoundingBoxAscent, asc = up('h'), xh = up('x'), desc = m.measureText('p').actualBoundingBoxDescent, rh = asc + desc + size * 0.52, rows: { t: string; k: number }[] = [];
  for (const l of src) for (const t of fold(m, l, PW - 96)) { rows.push({ t, k: 0 }); for (let i = 0; i < trace; i++) rows.push({ t, k: 1 }); for (let i = 0; i < blank; i++) rows.push({ t: '', k: 2 }); }
  const head = 82, per = Math.floor((PH - head - 34) / rh), cut = rows.slice(0, per * 20), pages: Draw[] = [];
  for (let s = 0; s < cut.length; s += per) pages.push((x, W) => {
    txt(x, 'heading', o.heading || 'Handwriting practice', { x: 48, y: 22, w: W - 96, h: 24, size: 18, weight: 800, align: 'center', most: 1 }); fill(x, 'name', 'Name', o.name, 48, 66, 300); say(x, 'Date', 366, 66, 11, SOFT); hl(x, 394, 69, W - 48, '#8d877b', 0.6);
    for (let i = 0; i < per; i++) { const r = cut[s + i], y = head + i * rh + asc + size * 0.12; if (o.guide !== 'one') { hl(x, 40, y - asc, W - 40, '#e08a92', 0.6); hl(x, 40, y - xh, W - 40, '#8fb0e6', 0.6, [3, 2.5]); hl(x, 40, y + desc, W - 40, '#e08a92', 0.6); } hl(x, 40, y, W - 40, '#8fb0e6', 0.9); if (!r?.t) continue; x.font = `700 ${size}px ${fam}`; x.fillStyle = r.k ? (o.shade === 'dark' ? '#b4b4b4' : '#d4d4d4') : INK; x.fillText(r.t, 48, y); }
    tap('words', 40, head, W - 80, rh * 3);
  });
  return pdf(pages, o);
}

/* ---------- Hindi letters ---------- */
export const HINDI: Record<string, string[]> = {
  vowels: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं अः'.split(' '),
  consonants: 'क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ श्र'.split(' '),
  signs: 'क का कि की कु कू कृ के कै को कौ कं कः'.split(' '), numbers: '० १ २ ३ ४ ५ ६ ७ ८ ९ १०'.split(' '),
};
function hindi(o: Opts) {
  const own = (o.words || '').split(/[\s,]+/).filter(Boolean), list = o.set === 'own' ? (own.length ? own.slice(0, 120) : ['अ']) : o.set === 'all' ? [...HINDI.vowels, ...HINDI.consonants] : HINDI[o.set] ?? HINDI.vowels, traced = num(o.trace, 3, 1, 6), p = pal(o.colour), rows = o.size === 'big' ? 6 : 9, pages: Draw[] = [];
  for (let s = 0; s < list.length; s += rows) pages.push((x, W, H) => {
    txt(x, 'heading', o.heading || { vowels: 'स्वर लिखो', consonants: 'व्यंजन लिखो', signs: 'मात्राएँ लिखो', numbers: 'गिनती लिखो', all: 'वर्णमाला लिखो' }[o.set || 'vowels'] || 'लिखने का अभ्यास', { x: 40, y: 20, w: W - 80, h: 32, size: 23, weight: 800, color: p[0], align: 'center', most: 1 });
    fill(x, 'name', 'नाम', o.name, 40, 74, 310); say(x, 'दिनांक', 368, 74, 11, SOFT); hl(x, 404, 77, W - 40, '#8d877b', 0.6);
    const top = 90, rh = (H - top - 32) / rows, cols = rows === 6 ? 5 : 7, first = rh - 10, cw = (W - 80 - first - 8) / cols;
    list.slice(s, s + rows).forEach((t, i) => {
      const y = top + i * rh, h = rh - 10; box(x, 40, y, first, h, p[1], 1, p[2], 8); const put = (cx: number, w: number, c: string, k: number) => { let fs = h * k; x.textAlign = 'center'; for (; fs > 8; fs -= 1) { x.font = `600 ${fs}px ${F}`; if (x.measureText(t).width <= w - 6) break; } x.fillStyle = c; x.fillText(t, cx, y + h * 0.68); x.textAlign = 'left'; };
      put(40 + first / 2, first, p[0], 0.62); for (let c = 0; c < cols; c++) { const a = 48 + first + c * cw; box(x, a, y, cw, h, '#c9c4b8', 0.6); hl(x, a, y + h / 2, a + cw, '#ddd8cc', 0.5, [2.5, 2.5]); vl(x, a + cw / 2, y, y + h, '#ddd8cc', 0.5, [2.5, 2.5]); if (c < traced) put(a + cw / 2, cw, '#cfcfcf', 0.56); }
      if (o.set === 'own') tap('words', 40, y, first, h);
    });
  });
  return pdf(pages, o);
}

/* ---------- flashcards ---------- */
function flash(o: Opts) {
  const list = lines(o.cards).slice(0, 200).map((l) => { const at = [/\s*\|\s*/, /\t+/, /\s*=\s*/, /\s+[-–:]\s+/].map((r) => l.match(r)).find(Boolean); return at ? [l.slice(0, at.index), l.slice(at.index! + at[0].length)] : [l, '']; }), all = list.length ? list : [['Question', 'Answer']], p = pal(o.colour), half = o.mode === 'fold', rows = { '6': 3, '10': 5 }[o.each] ?? 4, per = half ? rows : rows * 2, pages: Draw[] = [];
  const card = (x: Ctx, t: string, a: number, y: number, w: number, h: number, back: boolean) => { if (back) { x.fillStyle = p[2]; x.fillRect(a, y, w, h); } txt(x, 'cards', t, { x: a + 14, y: y + 14, w: w - 28, h: h - 28, size: back ? 17 : 21, weight: back ? 600 : 800, color: back ? INK : p[0], align: 'center', va: 'mid', most: 7 }); };
  for (let s = 0; s < all.length; s += per) {
    const part = all.slice(s, s + per), side = (back: boolean): Draw => (x, W, H) => {
      const L = 26, T = 26, cw = (W - 2 * L) / 2, ch = (H - 2 * T - 6) / rows;
      part.forEach((c, i) => { if (half) { card(x, c[0], L, T + i * ch, cw, ch, false); card(x, c[1], L + cw, T + i * ch, cw, ch, true); } else { const col = i % 2; card(x, c[back ? 1 : 0], L + (back ? 1 - col : col) * cw, T + Math.floor(i / 2) * ch, cw, ch, back); } });
      for (let r = 0; r <= rows; r++) hl(x, L, T + r * ch, W - L, '#8d877b', 0.7, [5, 4]); vl(x, L, T, T + rows * ch, '#8d877b', 0.7, [5, 4]); vl(x, W - L, T, T + rows * ch, '#8d877b', 0.7, [5, 4]); vl(x, L + cw, T, T + rows * ch, half ? '#c9c4b8' : '#8d877b', 0.7, half ? [1.5, 3] : [5, 4]);
    };
    pages.push(side(false)); if (!half) pages.push(side(true));
  }
  return pdf(pages, o);
}

/* ---------- notebook name slips ---------- */
function slips(o: Opts) {
  const subs = lines(o.subjects), rows = { '8': 4, '12': 6 }[o.each] ?? 5, per = rows * 2, one = subs.length ? subs : [''], all = o.fill === 'no' ? one : Array.from({ length: Math.max(per, Math.ceil(one.length / per) * per) }, (_, i) => one[i % one.length]), pages: Draw[] = [], d = o.design || 'band', P = ['blue', 'maroon', 'green', 'teal', 'purple', 'orange', 'pink'];
  for (let s = 0; s < all.length; s += per) pages.push((x, W, H) => {
    const L = 26, T = 24, gap = 10, cw = (W - 2 * L - gap) / 2, ch = (H - T - 34 - (rows - 1) * gap) / rows;
    all.slice(s, s + per).forEach((sub, i) => {
      const a = L + (i % 2) * (cw + gap), y = T + Math.floor(i / 2) * (ch + gap), p = pal(o.colour === 'mix' ? P[one.indexOf(sub) % P.length] : o.colour), kind = artFor({ subject: sub }), side = d === 'side' ? 62 : 0, head = d === 'band' ? 28 : 24;
      box(x, a, y, cw, ch, p[0], d === 'line' ? 1.6 : 1, '#fff', 10); x.save(); x.beginPath(); x.roundRect(a, y, cw, ch, 10); x.clip();
      if (d === 'band') { x.fillStyle = p[0]; x.fillRect(a, y, cw, head); } else if (side) { x.fillStyle = p[2]; x.fillRect(a, y, side, ch); }
      if (side) art(x, kind, a + side / 2, y + ch / 2, 22, p[0], p[3]); else if (ch > 110) { x.globalAlpha = 0.9; art(x, kind, a + cw - 30, y + head + 26, 17, p[0], p[3]); x.globalAlpha = 1; } x.restore();
      if (d === 'line') { x.strokeStyle = p[1]; x.lineWidth = 0.6; x.beginPath(); x.roundRect(a + 4, y + 4, cw - 8, ch - 8, 7); x.stroke(); }
      const l = a + side + 12, w = cw - side - 24; txt(x, 'school', o.school || '', { x: l, y: y + 6, w, h: head - 9, size: 12, weight: 800, color: d === 'band' ? '#fff' : p[0], align: 'center', va: 'mid', most: 1 });
      const step = (ch - head - 8) / 4, yy = (k: number) => y + head + 4 + step * (k + 0.78), art1 = !side && ch > 110 ? 46 : 0;
      fill(x, 'name', 'Name', o.name, l, yy(0), w - art1, 10); fill(x, 'subjects', 'Subject', sub, l, yy(1), w - art1, 10); fill(x, 'cls', 'Class', o.cls, l, yy(2), w * 0.56, 10); fill(x, 'roll', 'Roll', o.roll, l + w * 0.6, yy(2), w * 0.4, 10); fill(x, 'phone', o.last || 'Session', o.phone, l, yy(3), w, 10);
    });
  });
  return pdf(pages, o);
}

/* ---------- lesson plan ---------- */
function lesson(o: Opts) {
  const hi = o.lang === 'hi', kind = o.type || 'bed', p = pal(o.colour), t = (e: string, h: string) => (hi ? h : e);
  const top: [string, string][] = [['teacher', t('Teacher', 'शिक्षक')], ['date', t('Date', 'दिनांक')], ['cls', t('Class', 'कक्षा')], ['time', t('Period / time', 'कालांश / समय')], ['subject', t('Subject', 'विषय')], ['topic', t('Topic', 'प्रकरण')]];
  const B: [string, number, string][] = kind === 'simple' ? [[t('What students will learn', 'शिक्षण उद्देश्य'), 1, 'aim'], [t('Things needed', 'सहायक सामग्री'), 0.7, 'aids'], [t('How I will begin', 'प्रस्तावना'), 1, ''], [t('Main teaching', 'मुख्य शिक्षण'), 2.2, ''], [t('Class activity', 'कक्षा गतिविधि'), 1.2, ''], [t('Questions to check learning', 'मूल्यांकन प्रश्न'), 1, ''], [t('Homework', 'गृहकार्य'), 0.7, 'home']]
    : kind === 'five' ? [[t('Learning outcomes', 'सीखने के प्रतिफल'), 1, 'aim'], [t('Things needed', 'सहायक सामग्री'), 0.7, 'aids'], ['Engage', 1, ''], ['Explore', 1.2, ''], ['Explain', 1.3, ''], ['Elaborate', 1.1, ''], ['Evaluate', 1, ''], [t('Homework', 'गृहकार्य'), 0.6, 'home']]
    : [[t('General objectives', 'सामान्य उद्देश्य'), 1, ''], [t('Specific objectives', 'विशिष्ट उद्देश्य'), 1, 'aim'], [t('Teaching aids', 'सहायक सामग्री'), 0.6, 'aids'], [t('Previous knowledge', 'पूर्व ज्ञान'), 0.7, ''], [t('Introduction', 'प्रस्तावना'), 1, ''], [t('Statement of aim', 'उद्देश्य कथन'), 0.6, '']];
  const head = (x: Ctx, W: number, s = '') => { txt(x, 'school', o.school || '', { x: 40, y: 18, w: W - 80, h: 18, size: 13, weight: 700, color: SOFT, align: 'center', most: 1 }); txt(x, 'heading', (o.heading || t('Lesson plan', 'पाठ योजना')) + s, { x: 40, y: 36, w: W - 80, h: 30, size: 23, weight: 800, color: p[0], align: 'center', most: 1 }); };
  const first: Draw = (x, W, H) => {
    head(x, W); top.forEach(([k, l], i) => fill(x, k, l, o[k], i % 2 ? W / 2 + 8 : 40, 92 + Math.floor(i / 2) * 25, W / 2 - 48, 11));
    let y = 164; const room = H - y - 34, sum = B.reduce((a, b) => a + b[1], 0);
    for (const [l, k, n] of B) { const h = (room * k) / sum - 7; box(x, 40, y, W - 80, h, p[1], 0.8, '#fff', 7); x.fillStyle = p[2]; x.beginPath(); x.roundRect(40, y, W - 80, 19, [7, 7, 0, 0]); x.fill(); say(x, l, 49, y + 13.5, 10.5, p[0], 800); if (n) tap(n, 40, y, W - 80, h); const v = n ? o[n] : ''; if (v) txt(x, '', v, { x: 50, y: y + 24, w: W - 100, h: h - 28, size: 12, weight: 500, most: 20, gap: 1.35 }); else for (let q = y + 39; q < y + h - 5; q += 20) hl(x, 50, q, W - 50, '#ddd8cc', 0.6); y += h + 7; }
  };
  const second: Draw = (x, W, H) => {
    head(x, W, t(': presentation', ': प्रस्तुतीकरण')); const y = 78, c = [40, 140, 300, 445, W - 40], b = H - 190, hs = [t('Teaching point', 'शिक्षण बिंदु'), t('Teacher activity', 'शिक्षक क्रिया'), t('Student activity', 'छात्र क्रिया'), t('Board work', 'श्यामपट्ट कार्य')]; x.fillStyle = p[2]; x.fillRect(40, y, W - 80, 24); hs.forEach((s, i) => say(x, s, (c[i] + c[i + 1]) / 2, y + 16, 10.5, p[0], 800, 'center')); box(x, 40, y, W - 80, b - y, p[1], 0.8); hl(x, 40, y + 24, W - 40, p[1], 0.8); c.slice(1, 4).forEach((a) => vl(x, a, y, b, p[1], 0.8));
    ([[t('Evaluation questions', 'मूल्यांकन प्रश्न'), ''], [t('Homework', 'गृहकार्य'), 'home']] as const).forEach(([l, n], i) => { const q = b + 14 + i * 64; say(x, l, 40, q + 8, 11, p[0], 800); if (n) tap(n, 40, q, W - 80, 50); if (n && o[n]) txt(x, '', o[n], { x: 40, y: q + 14, w: W - 80, h: 36, size: 12, weight: 500 }); else for (let k = 0; k < 2; k++) hl(x, 40, q + 28 + k * 19, W - 40, '#c9c4b8', 0.6); }); say(x, t('Supervisor’s remark and signature', 'पर्यवेक्षक की टिप्पणी और हस्ताक्षर'), 40, H - 38, 10, SOFT); hl(x, 245, H - 36, W - 40, '#8d877b', 0.6);
  };
  return pdf(kind === 'bed' ? [first, second] : [first], o, false, pagesOf(o));
}

/* ---------- attendance register ---------- */
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function attendance(o: Opts) {
  const y = num(o.year, 2027, 2020, 2050), mo = num(o.month, 1, 1, 12), days = new Date(y, mo, 0).getDate(), names = lines(o.names).slice(0, 200), total = names.length || num(o.students, 30, 5, 200), per = 30, p = pal(o.colour), off = new Set([...(o.off || '').matchAll(/\d+/g)].map((m) => Number(m[0]))), pages: Draw[] = [];
  const closed = (d: number) => { const w = new Date(y, mo - 1, d).getDay(); return off.has(d) || (w === 0 && o.week !== 'none') || (w === 6 && o.week === 'two'); };
  for (let s = 0; s < total; s += per) pages.push((x, W, H) => {
    txt(x, 'heading', o.heading || 'Attendance register', { x: 24, y: 14, w: 330, h: 26, size: 19, weight: 800, color: p[0], most: 1 }); txt(x, 'school', o.school || '', { x: 360, y: 16, w: W - 384, h: 22, size: 13, weight: 700, align: 'right', most: 1 }); fill(x, 'cls', 'Class', o.cls, 24, 58, 150); fill(x, 'month', 'Month', `${MON[mo - 1]} ${y}`, 190, 58, 190); fill(x, 'teacher', 'Teacher', o.teacher, 396, 58, W - 420);
    const L = 24, T = 68, no = 22, nw = 150, tot = 30, dw = (W - 2 * L - no - nw - tot * 2) / days, hh = 26, rh = (H - T - hh - 30) / per, D = L + no + nw, B = T + hh + rh * per;
    x.fillStyle = p[2]; x.fillRect(L, T, W - 2 * L, hh); for (let d = 1; d <= days; d++) { const a = D + (d - 1) * dw; if (closed(d)) { x.fillStyle = '#e6e2d8'; x.fillRect(a, T, dw, B - T); } say(x, 'SMTWTFS'[new Date(y, mo - 1, d).getDay()], a + dw / 2, T + 10, 7.5, SOFT, 700, 'center'); say(x, String(d), a + dw / 2, T + 21, 8.5, p[0], 800, 'center'); }
    say(x, 'No.', L + no / 2, T + 17, 8, p[0], 800, 'center'); say(x, 'Name', L + no + 6, T + 17, 9.5, p[0], 800); say(x, 'Present', D + days * dw + tot / 2, T + 16, 6.8, p[0], 800, 'center'); say(x, 'Absent', D + days * dw + tot * 1.5, T + 16, 6.8, p[0], 800, 'center');
    for (let r = 0; r <= per; r++) hl(x, L, T + hh + r * rh, W - L, r ? '#c9c4b8' : p[0], r ? 0.5 : 1); hl(x, L, T, W - L, p[0], 1); for (const a of [L, L + no, D, D + days * dw, D + days * dw + tot, W - L]) vl(x, a, T, B, p[0], 0.8); for (let d = 1; d < days; d++) vl(x, D + d * dw, T, B, '#c9c4b8', 0.5);
    for (let r = 0; r < per && s + r < total; r++) { const q = T + hh + r * rh; say(x, String(s + r + 1), L + no / 2, q + rh * 0.72, 8, SOFT, 700, 'center'); txt(x, '', names[s + r] ?? '', { x: L + no + 5, y: q + 1, w: nw - 9, h: rh - 1, size: 10, weight: 600, va: 'mid', most: 1 }); } tap('names', L, T + hh, no + nw, rh * 10);
  });
  return pdf(pages, o, true);
}

/* ---------- Cornell notes ---------- */
function cornell(o: Opts) {
  const p = pal(o.colour), gap = (num(o.spacing, 8, 6, 12) * 72) / 25.4;
  return pdf([(x, W, H) => {
    const L = 34, R = W - 34, T = 82, B = H - 34 - (o.sum === 'big' ? 170 : 118), c = L + (o.cue === 'wide' ? 190 : 150); fill(x, 'subject', o.w1 || 'Subject', o.subject, L, 42, 300, 12); fill(x, 'date', 'Date', o.date, L + 316, 42, R - L - 316, 12); fill(x, 'topic', o.w2 || 'Topic', o.topic, L, 68, R - L, 12);
    x.fillStyle = p[2]; x.fillRect(L, T, R - L, 20); x.fillRect(L, B, R - L, 20); say(x, o.a || 'Questions and key words', L + 8, T + 14, 10, p[0], 800); say(x, o.b || 'Notes', c + 8, T + 14, 10, p[0], 800); say(x, o.c || 'Summary in my own words', L + 8, B + 14, 10, p[0], 800); tap('a', L, T, c - L, 20); tap('b', c, T, R - c, 20); tap('c', L, B, R - L, 20);
    if (o.lines === 'dot') { x.fillStyle = '#a9a396'; for (let y = T + 34; y < B - 4; y += 14.17) for (let a = c + 12; a < R - 4; a += 14.17) { x.beginPath(); x.arc(a, y, 0.7, 0, 7); x.fill(); } } else if (o.lines !== 'no') for (let y = T + 20 + gap; y < B - 3; y += gap) hl(x, c, y, R, '#cfd6e6', 0.6);
    if (o.lines !== 'no') for (let y = B + 20 + gap; y < H - 36; y += gap) hl(x, L, y, R, '#cfd6e6', 0.6); box(x, L, T, R - L, H - 34 - T, p[0], 1.1); vl(x, c, T, B, p[0], 1.1); hl(x, L, B, R, p[0], 1.1);
  }], o, false, pagesOf(o));
}

/* ---------- calendar ---------- */
function calendar(o: Opts) {
  const y = num(o.year, 2027, 2024, 2040), type = o.type || 'year', sun = o.start === 'sun', p = pal(o.colour), WD = sun ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], mark = new Map<string, string>();
  if (o.hol !== 'no') for (const [k, v] of [['0-26', 'Republic Day'], ['7-15', 'Independence Day'], ['9-2', 'Gandhi Jayanti']]) mark.set(k, v);
  for (const l of lines(o.dates)) { const m = l.match(/^(\d{1,2})\s*([a-z]{3})[a-z]*\.?\s*[:\-–,]?\s*(.*)$/i), i = m ? MON.findIndex((n) => n.slice(0, 3).toLowerCase() === m[2].toLowerCase()) : -1; if (m && i >= 0) { const k = `${i}-${Number(m[1])}`; mark.set(k, [mark.get(k), m[3]].filter(Boolean).join(', ') || 'Marked'); } }
  const grid = (m: number) => { const f = new Date(y, m, 1).getDay(), lead = sun ? f : (f + 6) % 7, n = new Date(y, m + 1, 0).getDate(); return { lead, n }; }, isSun = (c: number) => (sun ? c === 0 : c === 6);
  if (type === 'year') return pdf([(x, W, H) => {
    txt(x, 'heading', o.heading || String(y), { x: 40, y: 18, w: W - 80, h: 42, size: o.heading ? 26 : 36, weight: 800, color: p[0], align: 'center', va: 'mid', most: 1 }); const list = [...mark].map(([k, v]) => ({ m: Number(k.split('-')[0]), d: Number(k.split('-')[1]), v })).sort((a, b) => a.m - b.m || a.d - b.d).slice(0, 24), foot = list.length ? 26 + Math.ceil(list.length / 3) * 14 : 0, L = 30, T = 70, cw = (W - 2 * L) / 3, ch = (H - T - 30 - foot) / 4;
    for (let m = 0; m < 12; m++) { const a = L + (m % 3) * cw + 7, b = T + Math.floor(m / 3) * ch, w = cw - 14, dw = w / 7, g = grid(m), rh = (ch - 44) / 6; x.fillStyle = p[2]; x.beginPath(); x.roundRect(a, b, w, 20, 5); x.fill(); say(x, MON[m], a + w / 2, b + 14.5, 11.5, p[0], 800, 'center'); WD.forEach((d, i) => say(x, d.slice(0, 2), a + (i + 0.5) * dw, b + 32, 7.5, isSun(i) ? '#c0392b' : SOFT, 700, 'center')); for (let d = 1; d <= g.n; d++) { const c = g.lead + d - 1, cx = a + ((c % 7) + 0.5) * dw, cy = b + 36 + (Math.floor(c / 7) + 0.7) * rh; if (mark.has(`${m}-${d}`)) { x.fillStyle = p[3]; x.beginPath(); x.arc(cx, cy - 3.6, 8.5, 0, 7); x.fill(); } say(x, String(d), cx, cy, 10, isSun(c % 7) ? '#c0392b' : INK, 600, 'center'); } }
    if (list.length) { const b = T + 4 * ch + 12; say(x, 'Marked dates', L + 7, b, 10, p[0], 800); list.forEach((e, i) => txt(x, 'dates', `${e.d} ${MON[e.m].slice(0, 3)}: ${e.v}`, { x: L + 7 + (i % 3) * cw, y: b + 6 + Math.floor(i / 3) * 14, w: cw - 14, h: 13, size: 9.5, weight: 600, most: 1 })); }
  }], o);
  const months = type === 'month' ? [num(o.month, 1, 1, 12) - 1] : MON.map((_, i) => i);
  return pdf(months.map((m): Draw => (x, W, H) => {
    txt(x, 'heading', `${MON[m]} ${y}`, { x: 34, y: 16, w: 440, h: 34, size: 29, weight: 800, color: p[0], most: 1 }); if (o.heading) txt(x, 'heading', o.heading, { x: 480, y: 20, w: W - 514, h: 26, size: 14, weight: 700, color: SOFT, align: 'right', va: 'mid', most: 1 }); const L = 34, T = 60, g = grid(m), rows = Math.ceil((g.lead + g.n) / 7), cw = (W - 2 * L) / 7, rh = (H - T - 22 - 32) / rows; x.fillStyle = p[0]; x.fillRect(L, T, W - 2 * L, 22); WD.forEach((d, i) => say(x, d, L + (i + 0.5) * cw, T + 15.5, 11.5, '#fff', 800, 'center'));
    for (let c = 0; c < rows * 7; c++) { const a = L + (c % 7) * cw, b = T + 22 + Math.floor(c / 7) * rh, d = c - g.lead + 1, on = d > 0 && d <= g.n, v = mark.get(`${m}-${d}`); box(x, a, b, cw, rh, RULE, 0.7, on ? (v ? p[2] : '#fff') : '#f5f3ee'); if (!on) continue; say(x, String(d), a + 8, b + 20, 16, isSun(c % 7) ? '#c0392b' : INK, 800); if (v) txt(x, 'dates', v, { x: a + 7, y: b + 28, w: cw - 12, h: rh - 32, size: 10.5, weight: 700, color: p[0], most: 3 }); }
  }), o, true);
}

/* ---------- accountancy ---------- */
function accounts(o: Opts) {
  const type = o.type || 'journal', c0 = o.colour === 'black' || !o.colour ? '#333' : pal(o.colour)[0], soft = '#c9cfda', gap = (num(o.spacing, 8, 6, 12) * 72) / 25.4, two = (a: [string, number][]) => [...a, ...a];
  const T: Record<string, { t: string; cols: [string, number][]; sides?: [string, string]; date?: string }> = {
    journal: { t: 'Journal', cols: [['Date', 1.1], ['Particulars', 4.6], ['L.F.', 0.6], ['Debit (₹)', 1.3], ['Credit (₹)', 1.3]] },
    ledger: { t: '', cols: two([['Date', 1], ['Particulars', 2.4], ['J.F.', 0.6], ['Amount (₹)', 1.2]]), sides: ['Dr.', 'Cr.'] },
    cash: { t: 'Cash Book', cols: two([['Date', 0.95], ['Particulars', 1.9], ['L.F.', 0.5], ['Cash (₹)', 1], ['Bank (₹)', 1]]), sides: ['Dr.', 'Cr.'] },
    trial: { t: 'Trial Balance', cols: [['S. No.', 0.7], ['Name of account', 4.6], ['L.F.', 0.6], ['Debit (₹)', 1.3], ['Credit (₹)', 1.3]], date: 'as at' },
    profit: { t: 'Trading and Profit and Loss Account', cols: two([['Particulars', 3], ['Amount (₹)', 1.25]]), sides: ['Dr.', 'Cr.'], date: 'for the year ended' },
    balance: { t: 'Balance Sheet', cols: [['Liabilities', 3], ['Amount (₹)', 1.25], ['Assets', 3], ['Amount (₹)', 1.25]], date: 'as at' },
    company: { t: 'Balance Sheet', cols: [['Particulars', 4.4], ['Note No.', 0.8], ['Current year (₹)', 1.45], ['Previous year (₹)', 1.45]], date: 'as at' },
  }, s = T[type] ?? T.journal, land = ['ledger', 'cash'].includes(type) && o.turn === 'land';
  return pdf([(x, W, H) => {
    const L = 30, R = W - 30; let y = 24; txt(x, 'firm', o.firm ? (type === 'journal' || type === 'ledger' ? `In the books of ${o.firm}` : o.firm) : type === 'ledger' || type === 'journal' ? 'In the books of ______________________' : '______________________', { x: L, y, w: R - L, h: 18, size: 13, weight: 700, align: 'center', most: 1 }); y += 20;
    txt(x, 'heading', o.heading || s.t || '____________________ Account', { x: L, y, w: R - L, h: 24, size: 18, weight: 800, color: c0, align: 'center', most: 1 }); y += 26; if (s.date) { txt(x, 'date', `${s.date} ${o.date || '____________________'}`, { x: L, y: y - 2, w: R - L, h: 16, size: 11.5, weight: 600, align: 'center', most: 1 }); y += 16; } if (s.sides) { say(x, s.sides[0], L, y + 8, 12, INK, 800); say(x, s.sides[1], R, y + 8, 12, INK, 800, 'right'); } y += 14;
    const sum = s.cols.reduce((a, c) => a + c[1], 0), at: number[] = [L]; for (const c of s.cols) at.push(at[at.length - 1] + (c[1] / sum) * (R - L)); const B = H - 32, hh = 24; x.fillStyle = '#f1f3f7'; x.fillRect(L, y, R - L, hh); s.cols.forEach((c, i) => txt(x, '', c[0], { x: at[i] + 2, y, w: at[i + 1] - at[i] - 4, h: hh, size: 9.5, weight: 800, align: 'center', va: 'mid', most: 2, gap: 1.08 }));
    for (let q = y + hh + gap; q < B - 2; q += gap) hl(x, L, q, R, soft, 0.55); s.cols.forEach((c, i) => { if (/₹/.test(c[0]) && o.paise === 'yes') vl(x, at[i + 1] - (at[i + 1] - at[i]) * 0.26, y + hh, B, soft, 0.55); }); at.forEach((a, i) => vl(x, a, y, B, c0, s.cols.length % 2 === 0 && i === s.cols.length / 2 && type !== 'company' ? 1.8 : 0.8)); hl(x, L, y, R, c0, 1); hl(x, L, y + hh, R, c0, 1); hl(x, L, B, R, c0, 1);
  }], o, land, pagesOf(o));
}

export const makers3 = { periodic, tables, sums, handwriting, hindi, flash, slips, lesson, attendance, cornell, calendar, accounts };
