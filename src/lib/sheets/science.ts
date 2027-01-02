import { stage, nameRow, forEachName, sticker, LOOKS, pdf, pagesOf, lines, num, hl, vl, box, say, fill, dice, MON, PW, PH, INK, SOFT, RULE, type Opts, type Draw } from './kit';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from '../page-designs';
import { tap } from '../sheet-text';
import { elements } from '~/data/elements';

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
async function tables(o: Opts) {
  const a = num(o.from, 2, 1, 99), b = Math.max(a, num(o.to, 20, 1, 100)), last = Math.min(b, a + 47), upto = num(o.upto, 10, 10, 20), hi = o.digits === 'hi', mode = o.mode || 'full', lay = o.layout || 'cards', D = (n: number) => (hi ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x966 + Number(d))) : String(n));
  const range = Array.from({ length: last - a + 1 }, (_, i) => a + i), RB = ['#d64545', '#e07b1f', '#c79a10', '#3b9a57', '#1f8fa3', '#3c63d0', '#7a4fcf', '#c24a93'];
  const title = o.heading || (lay === 'grid' ? (hi ? 'पहाड़ा चार्ट' : 'Multiplication chart') : lay === 'race' ? (hi ? 'पहाड़ा रेस' : 'Tables speed test') : hi ? `${D(a)} से ${D(last)} तक पहाड़े` : a === last ? `Table of ${a}` : `Tables ${a} to ${last}`), draw = await stage(o, title), pages: Draw[] = [];
  const hide = (n: number, k: number) => mode === 'blank' || (mode === 'some' && dice(n * 97 + k * 13 + num(o.set, 1, 1, 999))(0, 2) > 0);
  if (lay === 'grid') {
    const n = upto > 12 ? 20 : upto;
    pages.push((x) => { const A = draw(x), [deep, mid, tint] = A.c, z = Math.min((A.R - A.L) / (n + 1), (A.B - A.T - 8) / (n + 1)), L = A.L + (A.R - A.L - z * (n + 1)) / 2, T = A.T + 4, hh = Math.min(z * 1.25, (A.B - T) / (n + 1));
      for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { const head = !r || !c, sq = r === c && r > 0, v = !r && !c ? '×' : String(r ? (c ? r * c : r) : c); box(x, L + c * z, T + r * hh, z, hh, head ? '#fff' : '#d9d5ca', 0.7, head ? deep : sq ? mid + '40' : (r + c) % 2 ? '#fff' : tint); if (head || !hide(r, c)) say(x, v === '×' ? v : D(Number(v)), L + (c + 0.5) * z, T + (r + 0.5) * hh + z * 0.15, Math.min(17, z * (v.length > 2 ? 0.38 : 0.46)), head ? '#fff' : sq ? deep : INK, head || sq ? 800 : 600, 'center'); } });
    return pdf(pages, o);
  }
  if (lay === 'race') {
    const all = range.flatMap((n) => Array.from({ length: upto }, (_, k) => [n, k + 1] as [number, number])), make = (q: Opts, i: number): Draw[] => { const d = dice(num(o.set, 1, 1, 999) * 31 + i * 7), bag = [...all]; for (let k = bag.length - 1; k > 0; k--) { const r = d(0, k); [bag[k], bag[r]] = [bag[r], bag[k]]; } const list = Array.from({ length: 60 }, (_, k) => bag[k % bag.length]);
      const page = (key: boolean): Draw => (x) => { const A = draw(x), y0 = nameRow(x, A, q, [['name', 'Name', 4], ['time', 'Time', 2], ['score', 'Score / 60', 2]]), cw = (A.R - A.L) / 4, rh = (A.B - y0 - 4) / 15; list.forEach(([m, k], t) => { const l = A.L + Math.floor(t / 15) * cw, y = y0 + (t % 15) * rh; box(x, l + 3, y + 3, cw - 6, rh - 6, A.c[1] + '66', 0.8, t % 2 ? '#fff' : A.c[2], 9); say(x, `${D(m)} × ${D(k)} =`, l + cw * 0.56, y + rh * 0.62, 13, INK, 700, 'right'); if (key) say(x, D(m * k), l + cw * 0.63, y + rh * 0.62, 13, A.c[0], 800); else box(x, l + cw * 0.61, y + 7, cw * 0.31, rh - 14, '#b9b3a7', 0.8, '#fff', 5); }); };
      return o.key === 'no' ? [page(false)] : [page(false), page(true)]; };
    return pdf(forEachName(o, make), o);
  }
  const big = lay === 'poster', cols = big ? 1 : upto > 12 || o.size === 'big' ? 2 : 3, rows = big ? 1 : upto > 12 ? 2 : o.size === 'big' ? 2 : 4, per = cols * rows;
  for (let s = 0; s < range.length; s += per) pages.push((x) => {
    const A = draw(x), gap = 9, L = A.L - (A.themed ? 6 : 0), R = A.R + (A.themed ? 6 : 0), cw = (R - L - (cols - 1) * gap) / cols, ch = (A.B - A.T - (rows - 1) * gap) / rows;
    range.slice(s, s + per).forEach((n, i) => {
      const own = o.rainbow === 'yes' ? RB[(s + i) % RB.length] : A.c[0], soft = o.rainbow === 'yes' ? own + '1c' : A.c[2], cx = L + (i % cols) * (cw + gap), cy = A.T + Math.floor(i / cols) * (ch + gap), head = big ? 92 : 27, rh = (ch - head - 8) / upto, fs = Math.min(big ? 34 : 15.5, rh * 0.8), k0 = fs / 13, m = cx + cw / 2;
      box(x, cx, cy, cw, ch, own, 1.1, '#fff', 11); x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 11); x.clip(); x.fillStyle = own; x.fillRect(cx, cy, cw, head); for (let k = 0; k < upto; k += 2) { x.fillStyle = soft; x.fillRect(cx, cy + head + 4 + k * rh, cw, rh); } x.restore();
      if (big) { say(x, hi ? `${D(n)} का पहाड़ा` : `Table of ${n}`, m, cy + 60, 40, '#fff', 800, 'center'); const st = LOOKS[o.design]?.s ?? ['⭐', '✏️']; sticker(x, st[0], cx + 62, cy + 46, 50, -10); sticker(x, st[1], cx + cw - 62, cy + 46, 50, 10); } else say(x, hi ? `${D(n)} का पहाड़ा` : `Table of ${n}`, m, cy + 18.5, 13, '#fff', 800, 'center');
      for (let k = 1; k <= upto; k++) { const y = cy + head + 4 + (k - 0.5) * rh + fs * 0.35; say(x, D(n), m - 34 * k0, y, fs, INK, 700, 'right'); say(x, '×', m - 24 * k0, y, fs, SOFT, 600, 'center'); say(x, D(k), m + 4 * k0, y, fs, INK, 700, 'right'); say(x, '=', m + 15 * k0, y, fs, SOFT, 600, 'center'); if (hide(n, k)) hl(x, m + 26 * k0, y + 2, m + 58 * k0, '#8d877b', 0.8); else say(x, D(n * k), m + 58 * k0, y, fs, own, 800, 'right'); }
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

export const science = { periodic, tables, sums };
