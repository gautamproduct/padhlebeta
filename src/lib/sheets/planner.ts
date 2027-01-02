import { stage, hues, isLook, forEachName, sticker, LOOKS, pdf, pagesOf, lines, num, hl, vl, box, say, dice, MON, PW, PH, INK, SOFT, type Opts, type Draw, type Area } from './kit';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from '../page-designs';
import { tap, taps, loadLogo, drawLogo } from '../sheet-text';
import { getPdfLib } from '../pdf-runtime';
import { Hint } from '../paper-maker-2';

const MM = 72 / 25.4, RED = '#c0392b', CYCLE = ['blue', 'pink', 'teal', 'orange', 'purple', 'green', 'maroon'];
type Hue = [string, string, string, string];
/** Lines to write on or read along. A photocopy keeps only what is darker than middle grey, so these are never lighter or thinner than 0.7 pt. */
const lineOf = (c: Hue) => (c[0] === pal('black')[0] ? '#505050' : '#70747c');

/* ---------- small helpers for this file ---------- */
/** The pages of a finished PDF in any order, as often as needed, with an optional page number. Each page is stored only once. */
async function arrange(bytes: Uint8Array, order: number[], from = 0): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib(), src = await PDFDocument.load(bytes), out = await PDFDocument.create(), all = await out.embedPdf(src, src.getPageIndices()), font = await out.embedFont(StandardFonts.HelveticaBold), old = taps.list;
  order.forEach((k, i) => { const e = all[k], p = out.addPage([e.width, e.height]); p.drawPage(e); if (from) { const t = `Page ${from + i}`; p.drawText(t, { x: e.width - 38 - font.widthOfTextAtSize(t, 9), y: 14.5, size: 9, font, color: rgb(0.3, 0.3, 0.3) }); } });
  taps.list = order.slice(0, 200).flatMap((k, i) => old.filter((t) => t.p === k).map((t) => ({ ...t, p: i })));
  return out.save();
}
/** The room a design leaves, measured without drawing on a real page. */
function roomOf(draw: (x: Ctx) => Area): Area { const x = document.createElement('canvas').getContext('2d')!, n = taps.list.length, a = draw(x); taps.list.length = n; return a; }
/** With Black chosen, takes every trace of colour off the page, so it prints with black ink only. */
const inked = (o: Opts, pages: Draw[]): Draw[] => (isLook(o.design) || o.colour !== 'black' ? pages : pages.map((f): Draw => (x, w, h) => { f(x, w, h); x.save(); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#000'; x.fillRect(0, 0, w + 2, h + 2); x.restore(); }));
const tick = (x: Ctx, a: number, y: number, s: number, c: string) => box(x, a, y, s, s, c, 1, '#fff', s * 0.24);
/** Ruled, dotted, square or plain paper inside a box. */
function paper(x: Ctx, o: Opts, a: number, b: number, w: number, h: number, c: string) {
  const kind = o.lines || 'yes', g = num(o.spacing, 8, 6, 12) * MM, q = num(o.square, 5, 4, 10) * MM; if (kind === 'no') return;
  if (kind === 'yes') { for (let y = b + g; y < b + h - 8; y += g) hl(x, a, y, a + w, c, 0.7); return; }
  const nx = Math.floor((w - 4) / q), ny = Math.floor((h - 4) / q), l = a + (w - nx * q) / 2, t = b + (h - ny * q) / 2;
  if (kind === 'dot') { x.fillStyle = c; for (let r = 0; r <= ny; r++) for (let k = 0; k <= nx; k++) { x.beginPath(); x.arc(l + k * q, t + r * q, 0.8, 0, 7); x.fill(); } return; }
  for (let r = 0; r <= ny; r++) hl(x, l, t + r * q, l + nx * q, c, 0.7); for (let k = 0; k <= nx; k++) vl(x, l + k * q, t, t + ny * q, c, 0.7);
}
/** Cuts long words with "…" when they would be too small to read in print, and keeps "(c)" from turning into a copyright sign. */
function short(x: Ctx, t: string, w: number, rows = 1, weight = 700, size = 7.6, tail = '') { x.font = `${weight} ${size}px ${F}`; if (fold(x, t + tail, w).length <= rows) return t + tail; const q = [...t]; while (q.length > 1 && fold(x, q.join('').trimEnd() + '…' + tail, w).length > rows) q.pop(); return q.join('').trimEnd() + '…' + tail; }
const plainC = (t: string) => t.replace(/\(([cr])\)/gi, '(\u200c$1)');
/** "Name: Asha", or a line to write on that also shows on a photocopy. */
function fill(x: Ctx, n: string, label: string, v: string | undefined, a: number, y: number, w: number, size = 11) {
  say(x, label, a, y, size, SOFT, 600); const lw = x.measureText(label).width + 6; tap(n, a, y - size - 3, w, size + 9);
  hl(x, a + lw, y + 3, a + w, '#505050', 0.7); txt(x, '', v ?? '', { x: a + lw + 3, y: y - size - 2, w: w - lw - 5, h: size + 5, size: size + 1, weight: 700, most: 1, va: 'bottom' });
}
/** Name, roll number and date in one row. Returns the y where content can start. */
function nameRow(x: Ctx, a: Area, o: Opts): number {
  let l = a.L; const parts: [string, string, number][] = [['name', 'Name', 5], ['roll', 'Roll no.', 2], ['date1', 'Date', 2.4]], room = a.R - a.L - 24;
  for (const [n, label, k] of parts) { const w = (room * k) / 9.4; fill(x, n, label, o[n], l, a.T + 13, w, 11); l += w + 12; } return a.T + 28;
}
/** stage(), with the picture band kept dark behind the whole title, so a long white title also shows in black and white. */
async function staged(...q: Parameters<typeof stage>): Promise<(x: Ctx) => Area> {
  // A line above the title needs a taller band, or the two touch.
  if (isLook(q[0].design) && q[0].school) q[4] = Math.max(q[4] ?? 84, 84); const draw = await stage(...q); if (!isLook(q[0].design)) return draw;
  return (x) => { const make = x.createLinearGradient.bind(x); x.createLinearGradient = (...p) => { const g = make(...p), add = g.addColorStop.bind(g); g.addColorStop = (at, c) => { add(at, c); if (!at) add(0.78, c); }; return g; }; try { return draw(x); } finally { delete (x as { createLinearGradient?: unknown }).createLinearGradient; } };
}
/** A highlight that can be read on the deep colour. */
const lit = (c: Hue) => (/^#2f/.test(c[3]) ? '#ffe0c2' : c[3]);
/** A card with a coloured heading strip. Returns the room inside. */
function card(x: Ctx, name: string, t: string, a: number, b: number, w: number, h: number, c: Hue, o: { solid?: boolean; bg?: string; head?: number } = {}) {
  const hh = o.head ?? 22; box(x, a, b, w, h, c[0], 0, o.bg ?? '#fff', 9); x.save(); x.beginPath(); x.roundRect(a, b, w, h, 9); x.clip(); x.fillStyle = o.solid ? c[0] : c[2]; x.fillRect(a, b, w, hh); x.restore(); box(x, a, b, w, h, c[0], 1, '', 9);
  txt(x, name, t, { x: a + 10, y: b, w: w - 20, h: hh, size: 11, weight: 800, color: o.solid ? '#fff' : c[0], va: 'mid', most: 1 }); return { a, b: b + hh, w, h: h - hh };
}

/* ---------- note pages ---------- */
/** Title, then the three headings a student can change. */
const NOTE: Record<string, [string, string, string, string]> = {
  cornell: ['Cornell Notes', 'Questions and key words', 'Notes', 'Summary in my own words'], lecture: ['Lecture Notes', 'Time or slide', 'Notes', 'Three things to remember'],
  formula: ['Formula Page', 'Formula', 'What each letter means, with unit', 'When to use it, or one example'], diagram: ['Diagram Page', 'Diagram', 'Labels', 'How it works, in my own words'],
  chapter: ['Chapter Summary', 'The chapter in five lines', 'Key words and meanings', 'Questions I must practise'], mistake: ['Mistake Log', 'What I did wrong', 'The correct way', 'Why it happened'],
};
/** "Revise on" boxes: day 1, 7 and 30, each with room for the date. */
function revise(x: Ctx, c: Hue, a: number, y: number, w: number) {
  box(x, a, y, w, 24, c[0], 0, c[2], 8); say(x, 'Revise', a + 11, y + 15.8, 10, c[0], 800); const s = (w - 62) / 3;
  ['Day 1', 'Day 7', 'Day 30'].forEach((t, i) => { const l = a + 58 + i * s; tick(x, l, y + 6.5, 11, c[0]); say(x, t, l + 16, y + 15.8, 9.5, INK, 700); say(x, 'Date', l + 52, y + 15.8, 8.5, SOFT, 600); hl(x, l + 74, y + 17.5, l + s - 12, lineOf(c), 0.7); });
}
async function cornell(o: Opts) {
  const type = NOTE[o.type] ? o.type : 'cornell', D = NOTE[type], T = [o.a || D[1], o.b || D[2], o.c || D[3]], left = o.hand === 'left', punch = o.punch === 'yes';
  const set = lines(o.subjects).slice(0, 12), list: Opts[] = set.length ? set.map((s, i) => ({ ...o, subject: s, colour: CYCLE[i % CYCLE.length] })) : [o];
  const pages: Draw[] = [];
  for (const q of list) {
    const draw = await staged(q, o.heading || (set.length ? `${q.subject}: ${D[0]}` : D[0]), PW, PH, 74), own = pal(q.colour);
    pages.push((x, _W, H) => {
      const A = draw(x), c: Hue = A.themed && set.length ? own : A.c, [deep, mid, tint] = c, rule = lineOf(c);
      if (punch) { if (!A.themed && o.design !== 'frame') A.L = Math.max(A.L, 58); else A.L += 24; for (const s of [-1, 1]) { x.save(); x.setLineDash([2, 2]); x.strokeStyle = rule; x.lineWidth = 0.7; x.beginPath(); x.arc(A.themed ? 38 : 34, H / 2 + s * 40 * MM, 8.5, 0, 7); x.stroke(); x.restore(); } }
      if (!A.themed && !o.logo && q.subject) { const k = artFor(q), cx = A.L + 19, cy = A.T - 24; x.save(); x.beginPath(); x.rect(cx - 19, cy - 19, 38, 36); x.clip(); art(x, k, cx, cy, 17, mid, c[3], 1.1); x.restore(); }
      const L = A.L, R = A.R, w = R - L, top = A.T + 13, deepHead = type !== 'lecture' && ((q.subject ?? '').length > 18 || (q.topic ?? '').length > 30);
      if (type === 'lecture') { fill(x, 'subject', 'Subject', q.subject, L, top, w * 0.42, 11); fill(x, 'topic', 'Topic', q.topic, L + w * 0.44, top, w * 0.56, 11); fill(x, 'teacher', 'Teacher', q.teacher, L, top + 22, w * 0.42, 11); fill(x, 'lecno', 'Lecture no.', q.lecno, L + w * 0.44, top + 22, w * 0.28, 11); fill(x, 'date', 'Date', q.date, L + w * 0.74, top + 22, w * 0.26, 11); }
      else if (deepHead) { fill(x, 'subject', 'Subject', q.subject, L, top, w * 0.74, 11); fill(x, 'date', 'Date', q.date, L + w * 0.77, top, w * 0.23, 11); fill(x, 'topic', type === 'chapter' ? 'Chapter' : 'Topic', q.topic, L, top + 22, w, 11); }
      else { fill(x, 'subject', 'Subject', q.subject, L, top, w * 0.3, 11); fill(x, 'topic', type === 'chapter' ? 'Chapter' : 'Topic', q.topic, L + w * 0.32, top, w * 0.43, 11); fill(x, 'date', 'Date', q.date, L + w * 0.77, top, w * 0.23, 11); }
      const t = top + (type === 'lecture' || deepHead ? 34 : 13), rev = o.rev ? o.rev === 'yes' : type === 'lecture'; let B = A.B;
      if (rev && type !== 'mistake') { revise(x, c, L, B - 24, w); B -= 32; }
      if (type === 'cornell' || type === 'lecture') {
        const lec = type === 'lecture', cw = lec ? (o.cue === 'wide' ? 130 : 84) : o.cue === 'wide' ? 205 : 158, sh = lec ? 118 : o.sum === 'big' ? 190 : 126, cb = B - sh - 8, cl = left ? R - cw : L, nl = left ? L : L + cw, nw = w - cw, dv = left ? R - cw : L + cw;
        box(x, L, t, w, cb - t, deep, 0, '#fff', 9); x.save(); x.beginPath(); x.roundRect(L, t, w, cb - t, 9); x.clip(); x.fillStyle = tint; x.globalAlpha = 0.5; x.fillRect(cl, t, cw, cb - t); x.globalAlpha = 1; x.fillStyle = deep; x.fillRect(L, t, w, 23); paper(x, q, nl, t + 23, nw, cb - t - 23, rule); x.restore();
        txt(x, 'a', T[0], { x: cl + 9, y: t, w: cw - 16, h: 23, size: 11, weight: 800, color: '#fff', va: 'mid', most: 1 }); txt(x, 'b', T[1], { x: nl + 11, y: t, w: nw - 20, h: 23, size: 11, weight: 800, color: '#fff', va: 'mid', most: 1 }); vl(x, dv, t + 23, cb, deep, 1.1); box(x, L, t, w, cb - t, deep, 1.1, '', 9);
        if (lec) {
          const u = w * 0.62 - 4, a = card(x, 'c', T[2], L, B - sh, u, sh, c), rh = (a.h - 6) / 3; for (let i = 0; i < 3; i++) { const y = a.b + 3 + (i + 0.5) * rh; x.fillStyle = deep; x.beginPath(); x.arc(a.a + 18, y, 8.5, 0, 7); x.fill(); say(x, String(i + 1), a.a + 18, y + 3.6, 10, '#fff', 800, 'center'); hl(x, a.a + 34, y + 9, a.a + a.w - 12, rule, 0.7); }
          const b = card(x, '', 'Ask in the next class', L + u + 8, B - sh, w - u - 8, sh, c); for (let i = 1; i <= 4; i++) hl(x, b.a + 11, b.b + (b.h * i) / 4.35, b.a + b.w - 11, rule, 0.7);
        } else { const a = card(x, 'c', T[2], L, B - sh, w, sh, c, { head: 23 }); x.save(); x.beginPath(); x.roundRect(L, B - sh, w, sh, 9); x.clip(); paper(x, q, a.a, a.b, a.w, a.h, rule); x.restore(); box(x, L, B - sh, w, sh, deep, 1.1, '', 9); }
      } else if (type === 'formula') {
        const n = o.rows === 'few' ? 4 : o.rows === 'many' ? 8 : 6, g = 9, h = (B - t - g * (n - 1)) / n, fw = w * 0.4, el = left ? L : L + fw, fl = left ? R - fw : L, ew = w - fw;
        for (let i = 0; i < n; i++) {
          const y = t + i * (h + g), half = y + h * 0.5; box(x, L, y, w, h, deep, 0, '#fff', 10); x.save(); x.beginPath(); x.roundRect(L, y, w, h, 10); x.clip(); x.fillStyle = tint; x.fillRect(fl, y, fw, h); x.restore();
          x.fillStyle = deep; x.beginPath(); x.arc(fl + 17, y + 16, 9.5, 0, 7); x.fill(); say(x, String(i + 1), fl + 17, y + 19.8, 10.5, '#fff', 800, 'center'); txt(x, 'a', T[0], { x: fl + 32, y: y + 7, w: fw - 40, h: 18, size: 10, weight: 800, color: deep, va: 'mid', most: 1 });
          txt(x, 'b', T[1], { x: el + 11, y: y + 4, w: ew - 20, h: 16, size: 9, weight: 700, color: SOFT, va: 'mid', most: 1 }); txt(x, 'c', T[2], { x: el + 11, y: half + 2, w: ew - 20, h: 16, size: 9, weight: 700, color: SOFT, va: 'mid', most: 1 }); hl(x, el, half, el + ew, rule, 0.8, [3, 3]);
          for (const [b0, b1] of [[y + 20, half], [half + 18, y + h]]) { const k = Math.max(1, Math.floor((b1 - b0 - 2) / 17)), d = (b1 - b0 - 8) / k; for (let j = 1; j <= k; j++) hl(x, el + 11, b0 + j * d, el + ew - 11, rule, 0.7); }
          vl(x, left ? fl : el, y, y + h, deep, 1); box(x, L, y, w, h, deep, 1, '', 10);
        }
      } else if (type === 'diagram') {
        const lw = 158, bh = o.sum === 'big' ? 230 : 168, h = B - t - bh - 9, dl = left ? L + lw + 9 : L, ll = left ? L : R - lw, n = Math.floor((h - 30) / 27), a = card(x, 'a', T[0], dl, t, w - lw - 9, h, c, { solid: true });
        x.save(); x.beginPath(); x.roundRect(dl, t, a.w, h, 9); x.clip(); paper(x, { ...q, lines: o.draw || 'no' }, a.a, a.b, a.w, a.h, rule); x.restore(); box(x, dl, t, a.w, h, deep, 1, '', 9); fill(x, '', 'Fig. no.', '', dl + 12, B - bh - 21, 96, 10);
        const b = card(x, 'b', T[1], ll, t, lw, h, c), rh = (b.h - 8) / n; for (let i = 0; i < n; i++) { const y = b.b + 4 + (i + 0.5) * rh; x.fillStyle = tint; x.beginPath(); x.arc(ll + 17, y, 8.5, 0, 7); x.fill(); say(x, String(i + 1), ll + 17, y + 3.4, 9.5, deep, 800, 'center'); hl(x, ll + 31, y + 8, ll + lw - 10, rule, 0.7); }
        const e = card(x, 'c', T[2], L, B - bh, w, bh, c); paper(x, { ...q, lines: 'yes' }, e.a + 10, e.b, e.w - 20, e.h, rule);
      } else if (type === 'chapter') {
        const g = 9, h = B - t, h1 = h * 0.23, h2 = h * 0.33, h3 = h - h1 - h2 - 3 * g - 34, hw = (w - g) / 2, row = (a: number, b: number, ww: number, hh: number, n: number) => { for (let i = 1; i <= n; i++) hl(x, a + 11, b + (hh * i) / (n + 0.35), a + ww - 11, rule, 0.7); };
        const a = card(x, 'a', T[0], L, t, w, h1, c, { solid: true }); row(a.a, a.b, a.w, a.h, 5);
        const k = card(x, 'b', T[1], L, t + h1 + g, w, h2, c), k1 = 15, kn = Math.floor((k.h - k1) / 23), kh = (k.h - k1) / kn; for (let i = 0; i < kn; i++) hl(x, L, k.b + k1 + i * kh, R, rule, 0.7); for (const [f, v] of [[0, 'Word'], [0.18, 'Meaning'], [0.5, 'Word'], [0.68, 'Meaning']] as [number, string][]) say(x, v, L + w * f + 10, k.b + 11, 8.5, SOFT, 700); vl(x, L + w * 0.5, k.b, k.b + k.h, deep, 0.9); for (const f of [0.18, 0.68]) vl(x, L + w * f, k.b, k.b + k.h, rule, 0.8);
        const y3 = t + h1 + h2 + 2 * g, f = card(x, '', 'Formulas, dates or rules', L, y3, hw, h3, c); row(f.a, f.b, f.w, f.h, Math.floor(f.h / 23)); const p = card(x, 'c', T[2], L + hw + g, y3, hw, h3, c), pn = Math.floor(p.h / 23); for (let i = 1; i <= pn; i++) { const y = p.b + (p.h * i) / (pn + 0.35); tick(x, p.a + 11, y - 12, 10, deep); hl(x, p.a + 27, y, p.a + p.w - 11, rule, 0.7); }
        const y4 = B - 34; box(x, L, y4, w, 34, deep, 1, '#fff', 9); say(x, 'How well do I know it?', L + 12, y4 + 21, 10.5, deep, 800); ['Not yet', 'A little', 'Half', 'Mostly', 'Fully'].forEach((s, i) => { const l = L + 152 + (i * (w - 158)) / 5; x.beginPath(); x.arc(l + 6, y4 + 17, 6, 0, 7); x.strokeStyle = deep; x.lineWidth = 1; x.stroke(); say(x, s, l + 17, y4 + 20.6, 9.5, INK, 600); });
      } else {
        const n = o.rows === 'few' ? 3 : o.rows === 'many' ? 5 : 4, g = 10, h = (B - t - g * (n - 1)) / n, fh = 25, hh = 28, bw = (w - 148) / 2, why = ['Did not know the topic', 'Forgot the formula', 'Calculation slip', 'Read the question wrong', 'No time left'];
        for (let i = 0; i < n; i++) {
          const y = t + i * (h + g), b0 = y + hh, b1 = y + h - fh; box(x, L, y, w, h, deep, 0, '#fff', 10); x.save(); x.beginPath(); x.roundRect(L, y, w, h, 10); x.clip(); x.fillStyle = tint; x.fillRect(L, y, w, hh); x.fillRect(L, b1, w, fh); x.fillStyle = deep; x.fillRect(L, y, 32, hh); x.restore(); say(x, String(i + 1), L + 16, y + 18.8, 13, '#fff', 800, 'center');
          fill(x, '', 'Date', '', L + 42, y + 17.5, 92, 9.5); fill(x, '', 'Test or book', '', L + 146, y + 17.5, w - 146 - 108, 9.5); fill(x, '', 'Q. no.', '', R - 98, y + 17.5, 88, 9.5);
          [T[0], T[1]].forEach((s, k) => { const l = L + k * bw; txt(x, k ? 'b' : 'a', s, { x: l + 10, y: b0 + 4, w: bw - 18, h: 15, size: 9.5, weight: 800, color: k ? '#1c7a46' : RED, va: 'mid', most: 1 }); const m = Math.max(1, Math.floor((b1 - b0 - 24) / (7 * MM))), d = (b1 - b0 - 24) / m; for (let j = 1; j <= m; j++) hl(x, l + 10, b0 + 20 + j * d, l + bw - 10, rule, 0.7); vl(x, l + bw, b0, b1, rule, 0.8); });
          const wl = L + 2 * bw, d = (b1 - b0 - 24) / 5, s = Math.min(9, d - 2); txt(x, 'c', T[2], { x: wl + 10, y: b0 + 4, w: 130, h: 15, size: 9.5, weight: 800, color: deep, va: 'mid', most: 1 }); why.forEach((v, j) => { const yy = b0 + 21 + (j + 0.5) * d; tick(x, wl + 10, yy - s / 2, s, deep); say(x, v, wl + 24, yy + 3, Math.min(9, d * 0.82), INK, 600); });
          say(x, 'Solved it again', L + 11, y + h - 9, 9.5, deep, 800); const dw = (w - 110) / 3; ['Day 1', 'Day 7', 'Day 30'].forEach((v, j) => { const l = L + 100 + j * dw; tick(x, l, y + h - 18, 11, deep); say(x, v, l + 16, y + h - 9, 9.5, INK, 700); say(x, 'Date', l + 52, y + h - 9, 8.5, SOFT); hl(x, l + 74, y + h - 7.5, l + dw - 12, rule, 0.7); }); box(x, L, y, w, h, deep, 1, '', 10);
        }
      }
    });
  }
  const bytes = await pdf(inked(o, pages), o), n = pagesOf(o), nos = o.nos === 'yes'; if (n < 2 && !nos) return bytes;
  return arrange(bytes, pages.flatMap((_, i) => Array.from({ length: n }, () => i)), nos ? num(o.first, 1, 1, 9999) : 0);
}

/* ---------- dates typed by the student ---------- */
type Day = { d: number; m: number; y?: number };
const dim = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
/** Reads "1 Apr", "April 1", "1st April 2027", "1/4/27" or "2027-04-01". Null when it is not a real date. */
export function readDay(t: string): Day | null {
  const s = t.trim().toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/,/g, ' ').replace(/\s+/g, ' '), name = (w: string) => MON.findIndex((n) => n.toLowerCase().startsWith(w)); let q: RegExpMatchArray | null, d = 0, m = -1, y = '';
  if ((q = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) { y = q[1]; m = +q[2] - 1; d = +q[3]; }
  else if ((q = s.match(/^(\d{1,2})[ ./-]?([a-z]{3,9})\.?(?:[ ./-]?(\d{4}|\d{2}))?$/))) { d = +q[1]; m = name(q[2]); y = q[3] ?? ''; }
  else if ((q = s.match(/^([a-z]{3,9})\.? ?(\d{1,2})(?: (\d{4}))?$/))) { d = +q[2]; m = name(q[1]); y = q[3] ?? ''; }
  else if ((q = s.match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}|\d{2}))?$/))) { d = +q[1]; m = +q[2] - 1; y = q[3] ?? ''; }
  const Y = y ? (y.length === 2 ? 2000 + +y : +y) : undefined; return m < 0 || m > 11 || d < 1 || d > dim(Y ?? 2028, m) ? null : { d, m, y: Y };
}
const MARK: Record<string, string> = { red: '#c62f3b', blue: '#2456c4', green: '#1c8048', orange: '#c85a0c', purple: '#6d3fc0', pink: '#c02f7a', yellow: '#a87400', teal: '#0f7a88', brown: '#7a4a1e', black: '#33302b' };
type Event = { a: Day; b: Day; t: string; c?: string };
/** "12 Feb: Maths test (red)" or "10 to 20 May: Holidays". Lines that cannot be read come back in `bad`. */
function readDates(text: string | undefined): { list: Event[]; bad: string[] } {
  const list: Event[] = [], bad: string[] = [];
  const span = (s: string): [Day, Day] | null => {
    const one = readDay(s); if (one) return [one, one];
    for (const q of s.matchAll(/\s*(?:\bto\b|–|-)\s*/gi)) { const l = s.slice(0, q.index).trim(), r = readDay(s.slice(q.index + q[0].length)); if (!r) continue; const f = /^\d{1,2}$/.test(l) ? readDay(`${l} ${MON[r.m]}${r.y ? ' ' + r.y : ''}`) : readDay(l); if (f) return [{ ...f, y: f.y ?? (r.y && f.m > r.m ? r.y - 1 : r.y) }, { ...r, y: r.y ?? (f.y && f.m > r.m ? f.y + 1 : f.y) }]; }
    return null;
  };
  for (const l of lines(text)) {
    let c: string | undefined; const body = l.replace(/\s*(?:\(\s*([a-z]+)\s*\)|[|]\s*([a-z]+))\s*$/i, (all, p, q) => { const k = String(p || q).toLowerCase(); if (!MARK[k]) return all; c = MARK[k]; return ''; });
    const q = body.match(/^([^:|]+?)\s*[:|]\s*(.*)$/); let d = span(q ? q[1] : body), t = q ? q[2] : '';
    if (!d) { const k = body.match(/^(\d{1,2}(?:\s*(?:-|–|to)\s*\d{1,2})?\s*[a-z]{3,9}\.?(?:\s+\d{4})?)\s*[-–,]?\s+(.+)$/i); if (k) { d = span(k[1]); t = k[2]; } }
    if (d && !(d[0].y && d[1].y && (d[0].y - d[1].y || d[0].m - d[1].m || d[0].d - d[1].d) > 0) && !(d[0].m === d[1].m && d[0].d > d[1].d)) list.push({ a: d[0], b: d[1], t: t || 'Marked', c }); else bad.push(l);
  }
  return { list, bad };
}

/* ---------- calendar ---------- */
type Cal = { sun: boolean; ev: (y: number, m: number, d: number) => Event[]; c: Hue; mark: (e: Event) => number };
type Cell = { y: number; m: number; d: number; on: boolean };
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekday = (k: Cal, i: number) => WEEK[(i + (k.sun ? 0 : 1)) % 7];
const lead = (k: Cal, y: number, m: number) => { const f = new Date(y, m, 1).getDay(); return k.sun ? f : (f + 6) % 7; };
const next = (y: number, m: number, n = 1): [number, number] => { const t = y * 12 + m + n; return [Math.floor(t / 12), ((t % 12) + 12) % 12]; };
/** Each colour also has its own shape, so dates can be told apart in black and white: 0 dot, 1 square, 2 ring, 3 open square, 4 diamond, 5 open diamond. */
const open = (n: number) => n === 2 || n === 3 || n === 5;
function shape(x: Ctx, n: number, cx: number, cy: number, r: number, c: string) {
  x.beginPath(); if (n === 1 || n === 3) x.rect(cx - r * 0.92, cy - r * 0.92, r * 1.84, r * 1.84); else if (n > 3) { const d = r * 1.22; x.moveTo(cx, cy - d); x.lineTo(cx + d, cy); x.lineTo(cx, cy + d); x.lineTo(cx - d, cy); x.closePath(); } else x.arc(cx, cy, r, 0, 7);
  if (open(n)) { x.strokeStyle = c; x.lineWidth = Math.max(1.1, r * 0.17); x.stroke(); } else { x.fillStyle = c; x.fill(); }
}
/** The strip behind an event's words: filled or outlined, round or square, to match its shape. Returns the colour for the words. */
function strip(x: Ctx, n: number, a: number, b: number, w: number, h: number, c: string) { const sq = n === 1 || n === 3 ? 0 : 5; if (open(n)) { box(x, a + 0.7, b + 0.7, w - 1.4, h - 1.4, c, 1.4, '#fff', sq); return c; } box(x, a, b, w, h, c, 0, c, sq); return '#fff'; }
/** Small month: used on the year page and beside a big month. */
function mini(x: Ctx, k: Cal, y: number, m: number, a: number, b: number, w: number, h: number, c: Hue, o: { year?: boolean; big?: boolean } = {}) {
  const hh = o.big ? 22 : 16, wh = o.big ? 15 : 12, l = lead(k, y, m), n = dim(y, m), p = o.big ? 7 : 4, dw = (w - 2 * p) / 7, rh = (h - hh - wh - 5) / 6, fs = Math.min(o.big ? 10.5 : 8, rh * 0.74);
  box(x, a, b, w, h, c[1], 0, '#fff', 8); x.save(); x.beginPath(); x.roundRect(a, b, w, h, 8); x.clip(); x.fillStyle = o.big ? c[0] : c[2]; x.fillRect(a, b, w, hh); x.restore(); box(x, a, b, w, h, c[0], 0.8, '', 8);
  say(x, MON[m] + (o.year ? ` ${y}` : ''), a + w / 2, b + hh * 0.7, o.big ? 11.5 : 9, o.big ? '#fff' : c[0], 800, 'center');
  for (let i = 0; i < 7; i++) say(x, weekday(k, i).slice(0, o.big ? 2 : 1), a + p + (i + 0.5) * dw, b + hh + wh * 0.8, 7.5, weekday(k, i) === 'Sunday' ? RED : SOFT, 700, 'center');
  for (let d = 1; d <= n; d++) { const q = l + d - 1, cx = a + p + ((q % 7) + 0.5) * dw, cy = b + hh + wh + (Math.floor(q / 7) + 0.5) * rh, e = k.ev(y, m, d)[0]; if (e) shape(x, k.mark(e), cx, cy, Math.min(rh * 0.54, dw * 0.48), e.c ?? c[0]); say(x, String(d), cx, cy + fs * 0.35, fs, e ? (open(k.mark(e)) ? e.c ?? c[0] : '#fff') : weekday(k, q % 7) === 'Sunday' ? RED : INK, e ? 800 : 600, 'center'); }
}
/** Big month with boxes to write in. `inside` draws extra things in a day's box; true means it has used the whole box. */
function month(x: Ctx, k: Cal, y: number, m: number, L: number, T: number, w: number, h: number, c: Hue, o: { short?: boolean; size?: number; top?: number; inside?: (q: Cell, a: number, b: number, w: number, h: number) => boolean | void } = {}) {
  const l = lead(k, y, m), n = dim(y, m), rows = Math.ceil((l + n) / 7), hh = o.short ? 18 : 23, cw = w / 7, rh = (h - hh) / rows, fs = o.size ?? Math.min(17, rh * 0.3);
  x.save(); x.beginPath(); x.roundRect(L, T, w, h, 9); x.clip(); x.fillStyle = '#fff'; x.fillRect(L, T, w, h); x.fillStyle = c[0]; x.fillRect(L, T, w, hh);
  for (let i = 0; i < 7; i++) say(x, o.short || cw < 74 ? weekday(k, i).slice(0, 3) : weekday(k, i), L + (i + 0.5) * cw, T + hh * 0.68, o.short ? 9.5 : 10.5, '#fff', 800, 'center');
  for (let q = 0; q < rows * 7; q++) {
    const [yy, mm] = q < l ? next(y, m, -1) : q >= l + n ? next(y, m) : [y, m], on = q >= l && q < l + n, d = on ? q - l + 1 : q < l ? dim(yy, mm) - l + q + 1 : q - l - n + 1, a = L + (q % 7) * cw, b = T + hh + Math.floor(q / 7) * rh, sunday = weekday(k, q % 7) === 'Sunday';
    x.fillStyle = !on ? '#f6f4ef' : sunday ? '#fdf1ef' : '#fff'; x.fillRect(a, b, cw, rh); const full = o.inside?.({ y: yy, m: mm, d, on }, a, b, cw, rh);
    if (!full) say(x, String(d), a + Math.min(7, cw * 0.1), b + fs * 1.15 + 2, fs, !on ? '#b5afa3' : sunday ? RED : INK, 800); if (!on) continue;
    const e = k.ev(y, m, d), much = e.length === 1 && e[0].t.length > 20, room = rh - (o.top ?? fs * 1.3) - 6, ph = Math.min(room - 2, much ? 36 : Math.min(rh * 0.36, 24)), most = Math.max(1, Math.floor(room / (ph + 2))); if (!e.length || full) continue;
    if (rh < 34) { const col = strip(x, k.mark(e[0]), a + cw * 0.36, b + 4, cw * 0.6, rh - 8, e[0].c ?? c[0]); txt(x, 'dates', short(x, e[0].t, cw * 0.6 - 7, rh > 27 ? 2 : 1, 700, 7.6, e.length > 1 ? ` +${e.length - 1}` : ''), { x: a + cw * 0.36 + 3, y: b + 4, w: cw * 0.6 - 6, h: rh - 8, size: 8.5, weight: 700, color: col, align: 'center', va: 'mid', most: 2, gap: 1.05 }); continue; }
    e.slice(0, most).forEach((v, i) => { const y2 = b + rh - 4 - (Math.min(e.length, most) - i) * (ph + 2), more = i === most - 1 && e.length > most ? ` +${e.length - most}` : ''; const col = strip(x, k.mark(v), a + 4, y2, cw - 8, ph, v.c ?? c[0]), n = Math.max(1, Math.floor((ph + 1) / 8.4)); txt(x, 'dates', short(x, v.t, cw - 14, Math.min(3, n), 700, 7.6, more), { x: a + 7, y: y2, w: cw - 14, h: ph, size: 9.5, weight: 700, color: col, align: 'center', va: 'mid', most: Math.min(3, n), gap: 1.08 }); });
  }
  for (let i = 1; i < 7; i++) vl(x, L + i * cw, T + hh, T + h, lineOf(c), 0.7); for (let r = 1; r < rows; r++) hl(x, L, T + hh + r * rh, L + w, lineOf(c), 0.7); x.restore(); box(x, L, T, w, h, c[0], 1.1, '', 9);
}
/** sky top, sky bottom, sun, far, middle, near, then 0 mountains, 1 hills, 2 sea, 3 rain. */
const VIEWS: [string, string, string, string, string, string, number][] = [
  ['#8fb4d9', '#f6e3d0', '#fff6e0', '#7b95b8', '#4d6b93', '#2b4468', 0], ['#7cc0e8', '#fdeedd', '#fff3c4', '#8cbf8a', '#4f9a68', '#24613f', 1], ['#f7a8b8', '#fff0d2', '#fff7dc', '#c98bb5', '#8d5c98', '#523a6c', 1], ['#f79a59', '#ffe9b0', '#fffbe0', '#dd8450', '#a9533b', '#61302d', 0],
  ['#3f9fd6', '#d9f3fb', '#fff6c9', '#2f93b8', '#1c6f97', '#124c6e', 2], ['#4b86b4', '#ffd9a0', '#ffefb5', '#39708f', '#26536f', '#173a50', 2], ['#5d7f92', '#cfe3df', '#e9f3ee', '#5e9a83', '#37755f', '#1c4a3c', 3], ['#63a5b7', '#e5f5df', '#fbffe6', '#67b06f', '#388150', '#1a5134', 3],
  ['#6cb5e0', '#fff1cf', '#fff8d6', '#a7bd58', '#658f3c', '#345a28', 1], ['#e6774f', '#ffe2a6', '#fff2c0', '#b65a52', '#743a4b', '#3f2238', 0], ['#4a4f97', '#f6b48c', '#ffe8c2', '#6c5896', '#443b72', '#25234a', 2], ['#3f5f9c', '#dfe9f7', '#ffffff', '#8fa9cf', '#5776a6', '#2c456f', 0],
];
/** A painted view for each month, used when no photo is picked. */
function scene(x: Ctx, m: number, w: number, h: number) {
  const [a, b, sun, f1, f2, f3, kind] = VIEWS[m], r = dice(m + 3), g = x.createLinearGradient(0, 0, 0, h * 0.8); g.addColorStop(0, a); g.addColorStop(1, b); x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const disc = (p: number, q: number, z: number) => { x.beginPath(); x.arc(p, q, z, 0, 7); x.fill(); }, sx = w * (0.25 + r(0, 50) / 100), sy = h * (kind === 2 ? 0.5 : 0.36); x.fillStyle = sun; for (const [q, f] of [[86, 0.16], [60, 0.24], [38, 1]]) { x.globalAlpha = f; disc(sx, sy, q); }
  for (let i = 0; i < 4; i++) { const cx = r(40, Math.round(w - 90)), cy = r(28, Math.round(h * 0.3)), z = r(8, 15) / 10; x.fillStyle = '#fff'; x.globalAlpha = 1; x.save(); x.globalAlpha = kind === 3 ? 0.6 : 0.5; x.beginPath(); for (const [p, q, u] of [[0, 0, 15], [17, -7, 18], [36, 0, 14], [18, 5, 16]]) { x.moveTo(cx + p * z + u * z, cy + q * z); x.arc(cx + p * z, cy + q * z, u * z, 0, 7); } x.fill('nonzero'); x.restore(); } x.globalAlpha = 1;
  const ridge = (base: number, amp: number, c: string, sharp: boolean, s: number) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); if (sharp) { const e = dice(s); let p = -60, up = true; x.lineTo(p, h * base); while (p < w + 80) { p += e(45, 95); x.lineTo(p, h * (up ? base - amp * (0.6 + e(0, 40) / 100) : base + amp * 0.15)); up = !up; } x.lineTo(p, h); } else { for (let p = 0; p <= w + 6; p += 6) x.lineTo(p, h * (base - amp * (0.5 * Math.sin(p / 92 + s) + 0.3 * Math.sin(p / 41 + s * 2)))); x.lineTo(w, h); } x.fill(); };
  const tree = (p: number, q: number, z: number, c: string) => { x.fillStyle = c; for (const [u, v] of [[0, 1], [-0.45, 0.8], [-0.9, 0.6]]) { x.beginPath(); x.moveTo(p, q + (u - 1) * z); x.lineTo(p + v * z * 0.5, q + u * z * 0.8); x.lineTo(p - v * z * 0.5, q + u * z * 0.8); x.fill(); } x.fillRect(p - 1.6, q - 2, 3.2, z * 0.3); };
  if (kind === 2) {
    ridge(0.57, 0.1, f1, false, m); x.fillStyle = f2; x.fillRect(0, h * 0.62, w, h); x.fillStyle = sun; for (let i = 0; i < 22; i++) { x.globalAlpha = 0.5 - i * 0.018; const u = 46 - i * 0.6 + r(0, 30); x.fillRect(sx - u / 2 + r(0, 10) - 5, h * 0.635 + i * 6.4, u, 2.2); } x.globalAlpha = 1; ridge(0.95, 0.07, f3, false, m + 4);
    for (const [p, z] of [[0.66, 1], [0.8, 0.66]]) { const bx = w * p, by = h * 0.74; x.fillStyle = f3; x.beginPath(); x.moveTo(bx - 34 * z, by); x.lineTo(bx + 34 * z, by); x.lineTo(bx + 23 * z, by + 12 * z); x.lineTo(bx - 23 * z, by + 12 * z); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(bx, by - 62 * z); x.lineTo(bx + 30 * z, by - 5 * z); x.lineTo(bx, by - 5 * z); x.fill(); x.beginPath(); x.moveTo(bx - 4 * z, by - 48 * z); x.lineTo(bx - 4 * z, by - 5 * z); x.lineTo(bx - 24 * z, by - 5 * z); x.fill(); }
  } else { ridge(0.6, kind ? 0.16 : 0.3, f1, !kind, m + 2); ridge(0.74, kind ? 0.15 : 0.24, f2, !kind, m + 9); ridge(0.88, 0.12, f3, false, m + 5); for (let i = 0; i < 15; i++) tree(i * (w / 14) + r(0, 22) - 11, h * (0.9 + r(0, 8) / 100), r(26, 54), i % 2 ? f3 : f2); ridge(1.0, 0.07, f3, false, m + 1); }
  if (kind === 3) { x.strokeStyle = '#fff'; x.globalAlpha = 0.34; x.lineWidth = 1; for (let i = 0; i < 90; i++) { const p = r(0, Math.round(w)), q = r(0, Math.round(h * 0.9)); x.beginPath(); x.moveTo(p, q); x.lineTo(p - 5, q + 15); x.stroke(); } x.globalAlpha = 1; }
  else { x.strokeStyle = f3; x.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const p = w * 0.55 + r(0, 150), q = h * 0.16 + r(0, 60), z = r(5, 9); x.beginPath(); x.moveTo(p - z, q - z * 0.5); x.quadraticCurveTo(p - z * 0.4, q - z * 0.6, p, q); x.quadraticCurveTo(p + z * 0.4, q - z * 0.6, p + z, q - z * 0.5); x.stroke(); } }
  x.restore();
}
async function calendar(o: Opts) {
  const type = ['year', 'months', 'photo', 'exam', 'planner', 'desk'].includes(o.type) ? o.type : o.type === 'month' ? 'months' : 'year', raw = o.year ? Math.round(Number(o.year)) : 2027, full = raw >= 0 && raw < 100 ? raw + 2000 : raw, Y = Math.min(2100, Math.max(1950, full || 2027)), from = num(o.from, 1, 1, 12) - 1;
  const { list, bad } = readDates(o.dates), day: Event[] = o.hol === 'no' ? [] : ([[26, 0, 'Republic Day'], [15, 7, 'Independence Day'], [2, 9, 'Gandhi Jayanti']] as [number, number, string][]).map(([d, m, t]) => ({ a: { d, m }, b: { d, m }, t, c: MARK.green }));
  const ev = (y: number, m: number, d: number) => [...list, ...day].filter((e) => { const n = m * 100 + d, a = e.a.m * 100 + e.a.d, b = e.b.m * 100 + e.b.d; if (e.a.y && e.b.y) { const v = y * 10000 + n; return v >= e.a.y * 10000 + a && v <= e.b.y * 10000 + b; } return a <= b ? n >= a && n <= b : n >= a || n <= b; });
  const used = [...new Set([...list, ...day].map((e) => e.c))], k: Cal = { sun: o.start === 'sun', ev, mark: (e) => used.indexOf(e.c) % 6, c: hues(o) as Hue }, mix = !isLook(o.design) && o.colour === 'mix', tint = (i: number): Opts => (mix ? { ...o, colour: CYCLE[i % CYCLE.length] } : o), look = LOOKS[o.design];
  const all = Array.from({ length: 12 }, (_, i) => next(Y, from, i)), sub = [o.school, o.heading].filter(Boolean).join(' · '), one = o.month === 'all' || (!o.month && o.type !== 'month') ? 0 : num(o.month, 1, 1, 12), use = one ? all.filter(([, m]) => m === one - 1) : all;
  if (type !== 'exam') for (const e of list) if (!all.some(([y, m]) => Array.from({ length: dim(y, m) }, (_, d) => d + 1).some((d) => ev(y, m, d).includes(e)))) bad.push(`${e.a.d} ${MON[e.a.m].slice(0, 3)}${e.a.y ? ' ' + e.a.y : ''}: ${e.t} (not in this calendar)`);
  const wrong = full !== Y && type !== 'exam' ? [`The year ${o.year} cannot be used, so this is ${Y}. Choose a year from 1950 to 2100.`] : [], odd = [...wrong, ...bad.map((b) => `Not used: “${b}”`)];
  /** Says on the page what was typed but not used, one on each line. Returns the room taken. */
  const warn = (x: Ctx, L: number, B: number, w: number, most = 6) => { if (!odd.length) return 0; const rest = odd.length - most + 1, show = odd.length > most ? [...odd.slice(0, most - 1), `and ${rest} more line${rest > 1 ? 's' : ''} not used`] : odd, h = show.length * 12 + 6; box(x, L, B - h, w, h, RED, 0.8, '#fdf1ef', 5); show.forEach((t, i) => txt(x, wrong.length && !i ? 'year' : 'dates', short(x, t, w - 17, 1), { x: L + 8, y: B - h + 3 + i * 12, w: w - 16, h: 12, size: 9, weight: 700, color: RED, va: 'mid', most: 1 })); return h + 6; };
  /** The marked dates of one month: day, words, colour. A date range is listed once. */
  const dated = (y: number, m: number) => {
    const out: [string, string, string | undefined, Event][] = [], S = (q: Day) => `${q.d} ${MON[q.m].slice(0, 3)}`;
    for (let d = 1; d <= dim(y, m); d++) for (const e of ev(y, m, d)) { const at = e.a.m === m && e.a.d === d; if (!at && d > 1) continue; out.push([S(e.a) === S(e.b) ? S(e.a) : e.a.m === e.b.m ? `${e.a.d} to ${S(e.b)}` : `${S(e.a)} to ${S(e.b)}`, e.t, e.c, e]); } return out;
  };
  const dateRow = (x: Ctx, r: [string, string, string | undefined, Event] | null, more: string, a: number, y: number, w: number, c: string) => { if (r) shape(x, k.mark(r[3]), a + 3, y + 7, 3, r[2] ?? c); txt(x, 'dates', r ? short(x, `${r[0]}: ${r[1]}`, w - 13, 1, 600, 7.6, more) : more, { x: a + 11, y, w: w - 11, h: 14, size: 9.5, weight: 600, va: 'mid', most: 1 }); };

  if (type === 'year') {
    const draw = await staged(o, o.heading || (from ? `Calendar ${Y}-${String(Y + 1).slice(2)}` : `Calendar ${Y}`)), seen = new Set<Event>(), rows = all.flatMap(([y, m]) => dated(y, m)).filter((r) => !seen.has(r[3]) && seen.add(r[3])), over = rows.length > 30, show = over ? rows.slice(0, 29) : rows, per = Math.ceil((show.length + (over ? 1 : 0)) / 3), foot = rows.length ? 25 + per * 14.5 : 0;
    return pdf(inked(o, [(x) => {
      const A = draw(x), L = A.L - 4, R = A.R + 4, g = 9, B = A.B - warn(x, L, A.B, R - L), cw = (R - L - 2 * g) / 3, ch = (B - A.T - foot - (foot ? 4 : 3) * g) / 4;
      all.forEach(([y, m], i) => mini(x, k, y, m, L + (i % 3) * (cw + g), A.T + Math.floor(i / 3) * (ch + g), cw, ch, mix ? pal(CYCLE[i % CYCLE.length]) : A.c, { big: true, year: !!from }));
      if (!foot) return; const b = B - foot, tw = (R - L - 12) / 3; box(x, L, b, R - L, foot, A.c[0], 0, A.c[2], 9); txt(x, 'dates', 'Dates to remember', { x: L + 11, y: b + 3, w: 200, h: 17, size: 10.5, weight: 800, color: A.c[0], va: 'mid', most: 1 });
      for (let i = 0; i < show.length + (over ? 1 : 0); i++) dateRow(x, show[i] ?? null, show[i] ? '' : `and ${rows.length - 29} more`, L + 11 + Math.floor(i / per) * tw, b + 21 + (i % per) * 14.5, tw - 12, A.c[0]);
    }]), o);
  }
  if (type === 'photo') {
    const pics = (await Promise.all([o.photo, o.photo2, o.photo3, o.photo4].map((p) => loadLogo(p)))).filter((p): p is HTMLImageElement => !!p), logo = await loadLogo(o.logo), ph = 372;
    const bytes = await pdf(use.map(([y, m], i): Draw => (x, W, H) => {
      const c = hues(tint(i)) as Hue, L = 32, R = W - 32, T = ph + 62; x.fillStyle = look ? c[2] : '#fff'; x.fillRect(0, 0, W, H); if (!pics.length) scene(x, m, W, ph); tap('photo', 0, 0, W, ph); x.fillStyle = c[0]; x.fillRect(0, ph, W, 52); x.fillStyle = c[3]; x.fillRect(0, ph, W, 4); x.font = `800 30px ${F}`; const mw = x.measureText(MON[m]).width; say(x, MON[m], L, ph + 39, 30, '#fff', 800); say(x, String(y), L + mw + 11, ph + 39, 30, lit(c), 500);
      const edge = look && sticker(x, look.s[i % 5], R - 18, ph + 29, 34, 8) ? 46 : 0, lw = logo ? 46 : 0; if (logo) { box(x, R - edge - 40, ph + 9, 40, 38, '#fff', 0, '#fff', 7); drawLogo(x, logo, R - edge - 20, ph + 12, 32, 34); } const sl = L + mw + 100; if (sub) txt(x, o.heading ? 'heading' : 'school', sub, { x: sl, y: ph + 10, w: R - edge - lw - 8 - sl, h: 36, size: 13, weight: 700, color: '#fff', align: 'right', va: 'mid', most: 2 });
      const B = H - 30 - (i ? 0 : warn(x, L, H - 30, R - L)); month(x, k, y, m, L, T, R - L, B - T, c, { short: true });
    }), o);
    if (!pics.length) return bytes;
    // Photos go in as JPEG, once each, so twelve pages do not make a huge file.
    const { PDFDocument } = await getPdfLib(), doc = await PDFDocument.load(bytes), jpg: any[] = [];
    for (const p of pics) { const z = Math.min(o._scale && Number(o._scale) < 4 ? 2 : 4, Math.max(1, p.naturalWidth / PW)), c = document.createElement('canvas'); c.width = Math.round(PW * z); c.height = Math.round(ph * z); const x = c.getContext('2d')!, fx = c.width / p.naturalWidth, fy = c.height / p.naturalHeight, s = o.fit === 'whole' ? Math.min(fx, fy) : Math.max(fx, fy), w = p.naturalWidth * s, h = p.naturalHeight * s; x.fillStyle = (hues(o) as Hue)[2]; x.fillRect(0, 0, c.width, c.height); x.drawImage(p, (c.width - w) / 2, (c.height - h) * (o.fit === 'top' ? 0 : 0.5), w, h); jpg.push(await doc.embedJpg(c.toDataURL('image/jpeg', 0.9))); c.width = 0; }
    doc.getPages().forEach((p: any, i: number) => p.drawImage(jpg[i % jpg.length], { x: 0, y: PH - ph, width: PW, height: ph })); return doc.save();
  }
  if (type === 'desk') {
    // Top to bottom: back (upside down), front, base, glue tab: 326 + 326 + 140 + 50 = one A4 page. Folded, it is a triangle
    // with two 11.5 cm sides and a 4.9 cm base. The tab goes inside, behind the free edge of the back.
    const ph = 326, base = 2 * ph, tab = base + 140, logo = await loadLogo(o.logo); return pdf(inked(o, Array.from({ length: 6 }, (_, s): Draw => (x, W) => {
      const panel = (i: number) => { const [y, m] = all[i], c = hues(tint(i)) as Hue, g = x.createLinearGradient(0, 0, W, 0); x.fillStyle = look ? c[2] : '#fff'; x.fillRect(0, 0, W, ph); g.addColorStop(0, c[0]); g.addColorStop(0.88, c[0]); g.addColorStop(1, look ? c[1] : c[0]); x.fillStyle = g; x.fillRect(0, 0, W, 56); x.fillStyle = c[3]; x.fillRect(0, 56, W, 3); x.font = `800 30px ${F}`; const mw = x.measureText(MON[m]).width; say(x, MON[m], 32, 40, 30, '#fff', 800); say(x, String(y), 44 + mw, 40, 30, lit(c), 500); const e = look && sticker(x, look.s[i % 5], W - 52, 29, 38, 8) ? 46 : 0, z = logo ? 52 : 0; if (logo) { box(x, W - 32 - e - 42, 7, 42, 42, '#fff', 0, '#fff', 8); drawLogo(x, logo, W - 32 - e - 21, 10, 36, 36); } if (sub) txt(x, '', sub, { x: 150 + mw, y: 10, w: W - 182 - mw - e - z, h: 36, size: 13, weight: 700, color: '#fff', align: 'right', va: 'mid', most: 2 }); month(x, k, y, m, 28, 69, W - 56, ph - 81, c, { short: true }); };
      const n = taps.list.length; x.save(); x.translate(W, ph); x.rotate(Math.PI); panel(s * 2 + 1); x.restore(); taps.list.length = n; x.save(); x.translate(0, ph); panel(s * 2); x.restore(); taps.list.length = n; tap('dates', 28, ph + 69, W - 56, ph - 81);
      x.fillStyle = '#fff'; x.fillRect(0, base, W, 140); x.fillStyle = '#efece5'; x.fillRect(0, tab, W, 50); for (const y of [ph, base, tab]) hl(x, 0, y, W, y === ph ? '#fff' : '#505050', 0.9, [6, 5]);
      txt(x, '', 'Base: this part sits on the table', { x: 32, y: base + 8, w: 300, h: 17, size: 11.5, weight: 800, most: 1 }); ['Fold back on all three dotted lines, with the months on the outside.', 'Put glue on the grey strip.', 'Press it behind the free edge of the back month, on the blank side.', 'Turn the calendar around for the next month.'].forEach((t, i) => { say(x, `${i + 1}.`, 32, base + 39 + i * 14.5, 9.5, INK, 800); say(x, t, 46, base + 39 + i * 14.5, 9.5, SOFT, 600); });
      // The folded shape, seen from the side.
      const vx = W - 92, vy = base + 24, hh = 82, hw = 18; x.strokeStyle = INK; x.lineWidth = 1.5; x.lineJoin = 'round'; x.beginPath(); x.moveTo(vx, vy); x.lineTo(vx - hw, vy + hh); x.lineTo(vx + hw, vy + hh); x.closePath(); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#66625a'; x.beginPath(); x.moveTo(vx + hw - 4, vy + hh - 4); x.lineTo(vx + hw - 10, vy + hh - 32); x.stroke(); say(x, 'Front', vx - 15, vy + 36, 8.5, SOFT, 700, 'right'); say(x, 'Back', vx + 15, vy + 36, 8.5, SOFT, 700); say(x, 'Glue strip inside', vx + hw + 4, vy + hh + 12, 8, SOFT, 700, 'center'); say(x, 'Side view', vx, vy - 7, 8.5, INK, 800, 'center');
      say(x, 'Put glue here', W / 2, tab + 18, 10.5, SOFT, 800, 'center'); if (!s && odd.length) warn(x, 32, tab - 4, W - 190, 3);
    })), o);
  }
  if (type === 'planner') {
    const typed = lines(o.habits).slice(0, 8), habits = typed.length ? typed : ['Studied as planned', 'Revised an old topic', 'Solved 20 questions', 'No phone while studying', 'Exercise or a walk', 'Slept on time'], draws = await Promise.all(use.map(([y, m], i) => staged({ ...tint(i), school: sub }, `${MON[m]} ${y}: Study Planner`, PW, PH, 74)));
    return pdf(inked(o, use.map(([y, m], i): Draw => (x) => {
      const A = draws[i](x), c = A.c, L = A.L - 4, R = A.R + 4, w = R - L, B = A.B - (i ? 0 : warn(x, L, A.B, w)), g = 9, hh = 40 + habits.length * 17.5, mh = (B - A.T - hh - 2 * g) * 0.64, y2 = A.T + mh + g, h2 = B - hh - g - y2, cw = (w - 2 * g) / 3;
      month(x, k, y, m, L, A.T, w, mh, c, { short: true });
      const rule = (q: { a: number; b: number; w: number; h: number }, ticks: boolean, skip = 0) => { const n = Math.max(1, Math.floor(q.h / 21)); for (let r = skip + 1; r <= n; r++) { const yy = q.b + (q.h * r) / (n + 0.4); if (ticks) tick(x, q.a + 10, yy - 12, 10, c[0]); hl(x, q.a + (ticks ? 26 : 10), yy, q.a + q.w - 10, lineOf(c), 0.7); } return n; };
      rule(card(x, '', 'Goals this month', L, y2, cw, h2, c, { solid: true }), true); rule(card(x, '', 'Chapters to finish', L + cw + g, y2, cw, h2, c), true);
      const q = card(x, 'dates', 'Tests and dates', L + 2 * (cw + g), y2, cw, h2, c), ds = dated(y, m), n = rule(q, false, ds.length); ds.slice(0, n).forEach((d, r) => dateRow(x, d, r === n - 1 && ds.length > n ? ` +${ds.length - n}` : '', q.a + 10, q.b + (q.h * (r + 1)) / (n + 0.4) - 13, q.w - 18, c[0]));
      const b = B - hh, N = dim(y, m), nw = 128, dw = (w - nw) / N, rh = (hh - 38) / habits.length; box(x, L, b, w, hh, c[0], 0, '#fff', 9); x.save(); x.beginPath(); x.roundRect(L, b, w, hh, 9); x.clip(); x.fillStyle = c[0]; x.fillRect(L, b, w, 22); x.fillStyle = c[2]; x.fillRect(L, b + 22, w, 16); txt(x, 'habits', 'Habit tracker', { x: L + 10, y: b, w: nw, h: 22, size: 11, weight: 800, color: '#fff', va: 'mid', most: 1 }); say(x, 'Colour one box on each day you do it', R - 10, b + 14.5, 9, '#fff', 600, 'right');
      for (let d = 1; d <= N; d++) { const a = L + nw + (d - 1) * dw, s = new Date(y, m, d).getDay() === 0; if (s) { x.fillStyle = '#fdf1ef'; x.fillRect(a, b + 38, dw, hh); } say(x, String(d), a + dw / 2, b + 33, 7.5, s ? RED : INK, 700, 'center'); vl(x, a, b + 22, b + hh, lineOf(c), 0.7); } habits.forEach((t, r) => { hl(x, L, b + 38 + r * rh, R, lineOf(c), 0.7); txt(x, 'habits', short(x, t, nw - 15), { x: L + 10, y: b + 38 + r * rh, w: nw - 14, h: rh, size: 9.5, weight: 700, va: 'mid', most: 1 }); }); x.restore(); box(x, L, b, w, hh, c[0], 1, '', 9);
    })), o);
  }
  // Month pages and the exam countdown share one wide layout.
  const exam = type === 'exam', now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), typed = exam && o.exam ? readDay(o.exam) : null, ex = typed ? new Date(typed.y ?? now.getFullYear(), typed.m, typed.d) : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 75), s0 = exam && o.since ? readDay(o.since) : null, since = s0 ? new Date(s0.y ?? now.getFullYear(), s0.m, s0.d) : today;
  const no = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), at = (n: number) => new Date(n * 864e5), E = no(ex), past = E < no(since), first = Math.max(no(since), E - 366), name = o.examname || 'My exam';
  if (typed && past) throw new Hint(s0 ? 'The exam date is before the start date. Change one of them.' : 'This exam date has passed. Choose a new exam date.');
  const span: [number, number][] = exam ? Array.from({ length: (at(E).getUTCFullYear() - at(first).getUTCFullYear()) * 12 + at(E).getUTCMonth() - at(first).getUTCMonth() + 1 }, (_, i) => next(at(first).getUTCFullYear(), at(first).getUTCMonth(), i)) : use, side = exam || o.side !== 'no';
  const note = !exam ? '' : !typed ? 'Example date. Choose your own exam date.' : E - no(since) > 366 ? 'Only the last 366 days are printed.' : '';
  const draws = await Promise.all(span.map(([y, m], i) => staged({ ...tint(i), school: exam ? [o.school, o.heading || `Countdown to ${name}`].filter(Boolean).join(' · ') : sub }, `${MON[m]} ${y}`, PH, PW, 70)));
  return pdf(inked(o, span.map(([y, m], i): Draw => (x) => {
    const A = draws[i](x), c = A.c, L = A.L - 4, R = A.R + 4, T = A.T - 3, B = A.B + 4 - (i ? 0 : warn(x, L, A.B + 4, R - L)), sw = side ? 158 : 0, W1 = R - L - (side ? sw + 10 : 0), sl = R - sw;
    month(x, k, y, m, L, T, W1, B - T, c, exam ? { size: 11, top: 40, inside: (q, a, b, w, h) => {
      if (!q.on) return; const n = E - no(new Date(q.y, q.m, q.d)); if (n === 0) { x.fillStyle = c[0]; x.fillRect(a, b, w, h); say(x, String(q.d), a + 7, b + 14.5, 11, '#fff', 800); txt(x, 'examname', short(x, name, w - 13, Math.max(1, Math.floor((h - 32) / 9.3))), { x: a + 6, y: b + 17, w: w - 12, h: h - 32, size: 13, weight: 800, color: '#fff', align: 'center', va: 'mid', most: Math.max(1, Math.floor((h - 32) / 9.3)) }); say(x, `EXAM DAY${ev(q.y, q.m, q.d).length ? ` +${ev(q.y, q.m, q.d).length}` : ''}`, a + w / 2, b + h - 7, 8.5, lit(c), 800, 'center'); return true; }
      if (n < 0 || E - n < first) { x.fillStyle = '#f6f4ef'; x.fillRect(a, b, w, h); return; } if ([100, 75, 50, 30, 15, 7].includes(n)) { x.fillStyle = c[3] + '55'; x.fillRect(a, b, w, h); }
      const e = ev(q.y, q.m, q.d).length, fs = e ? Math.min(21, h * 0.3) : Math.min(26, h * 0.36), cy = e ? b + 5 + fs : b + h * 0.58; say(x, String(n), a + w / 2, cy, fs, c[0], 800, 'center'); say(x, n === 1 ? 'day left' : 'days left', a + w / 2, cy + (e ? 10 : 12), 8.5, SOFT, 700, 'center');
    } } : {});
    if (!side) return;
    const rule = (q: { a: number; b: number; w: number; h: number }, skip: number, ticks: boolean) => { const n = Math.max(1, Math.floor(q.h / 20)); for (let r = skip + 1; r <= n; r++) { const yy = q.b + (q.h * r) / (n + 0.4); if (ticks) tick(x, q.a + 10, yy - 11, 9, c[0]); hl(x, q.a + (ticks ? 25 : 10), yy, q.a + q.w - 10, lineOf(c), 0.7); } return n; };
    if (exam) {
      const f = Math.max(first, no(new Date(y, m, 1))), left = E - f, fd = at(f), h1 = note ? 168 : 138; box(x, sl, T, sw, h1, c[0], 0, c[0], 11); txt(x, 'examname', short(x, name, sw - 21, 3), { x: sl + 10, y: T + 9, w: sw - 20, h: 32, size: 13, weight: 800, color: '#fff', align: 'center', va: 'mid', most: 3 }); say(x, String(left), sl + sw / 2, T + 84, 46, lit(c), 800, 'center'); say(x, `${left === 1 ? 'day' : 'days'} left on ${fd.getUTCDate()} ${MON[fd.getUTCMonth()].slice(0, 3)}`, sl + sw / 2, T + 102, 10, '#fff', 700, 'center');
      txt(x, 'exam', `Exam: ${ex.getDate()} ${MON[ex.getMonth()]} ${ex.getFullYear()}`, { x: sl + 8, y: T + 110, w: sw - 16, h: 18, size: 10.5, weight: 700, color: '#fff', align: 'center', va: 'mid', most: 1 }); if (note) txt(x, 'exam', note, { x: sl + 10, y: T + 132, w: sw - 20, h: 30, size: 9.5, weight: 700, color: lit(c), align: 'center', va: 'mid', most: 2 });
      const rest = B - T - h1 - 18, h2 = rest * 0.56; rule(card(x, '', 'Finish this month', sl, T + h1 + 9, sw, h2, c), 0, true); rule(card(x, '', 'Mock test marks', sl, T + h1 + 18 + h2, sw, rest - h2, c), 0, false); return;
    }
    const mh = 104, [py, pm] = next(y, m, -1), [ny, nm] = next(y, m); mini(x, k, py, pm, sl, T, sw, mh, c, { year: true }); mini(x, k, ny, nm, sl, T + mh + 8, sw, mh, c, { year: true }); const q = card(x, 'dates', 'Notes', sl, T + 2 * mh + 16, sw, B - T - 2 * mh - 16, c), ds = dated(y, m), n = rule(q, ds.length, false);
    ds.slice(0, n).forEach((d, r) => dateRow(x, d, r === n - 1 && ds.length > n ? ` +${ds.length - n}` : '', q.a + 10, q.b + (q.h * (r + 1)) / (n + 0.4) - 13, q.w - 18, c[0]));
  })), o, true);
}

/* ---------- accountancy: reading and posting entries ---------- */
/** Money is kept as a whole number of paise, never as a decimal, so totals are exact. */
export type Entry = { day: Day; dr: [string, number][]; cr: [string, number][]; note: string; line: number };
export type Post = { day: Day; other: string; amt: number; entry: number };
export type Account = { name: string; dr: Post[]; cr: Post[]; bal: number };
type Bad = { line: number; text: string; why: string };
const SAMPLE = `1 Apr | Cash | Capital | 50000 | Started business with cash
2 Apr | Bank | Cash | 20000 | Opened a bank account
4 Apr | Purchases | Cash | 12000 | Bought goods for cash
6 Apr | Furniture | Bank | 8000 | Bought furniture by cheque
9 Apr | Purchases | Mohan | 15000 | Bought goods on credit from Mohan
12 Apr | Cash | Sales | 18500 | Sold goods for cash
16 Apr | Riya | Sales | 9000 | Sold goods on credit to Riya
21 Apr | Mohan | Cash 14700 + Discount Received 300 | 15000 | Paid Mohan in full settlement
25 Apr | Cash | Riya | 9000 | Received cash from Riya
28 Apr | Rent | Cash | 3500 | Paid rent for the month`;
/** "₹1,25,000.50" to 12500050 paise. Null when it is not a plain amount above zero. */
export function paise(t: string): number | null { const m = t.trim().replace(/^(?:₹|rs\.?|inr)\s*/i, '').replace(/\/-\s*$/, '').replace(/[,\s]/g, '').match(/^(\d{1,11})(?:\.(\d{1,2}))?$/); if (!m) return null; const n = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')); return n > 0 ? n : null; }
/** 12500050 paise to "1,25,000.50". */
export function rupees(p: number, dec = p % 100 !== 0): string { const r = String(Math.floor(p / 100)), h = r.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ','); return (h ? h + ',' : '') + r.slice(-3) + (dec ? '.' + String(p % 100).padStart(2, '0') : ''); }
/** "To Cash A/c" and "Cash Account Dr." are both the Cash account. */
const acc = (t: string) => t.replace(/\s+/g, ' ').trim().replace(/\s+dr\.?$/i, '').replace(/\s+(?:a\/c\.?|account)$/i, '').replace(/^to\s+(?=\S)/i, '').trim();
export function readEntries(text: string, max = 200): { list: Entry[]; bad: Bad[] } {
  const list: Entry[] = [], bad: Bad[] = [], names = new Map<string, string>(), same = (n: string) => { const k = n.toLowerCase(); if (!names.has(k)) names.set(k, n); return names.get(k)!; };
  (text || '').split('\n').forEach((raw, i) => {
    const l = raw.trim(), no = (why: string) => { bad.push({ line: i + 1, text: l, why }); }; if (!l) return; if (list.length >= max) return no(`only ${max} entries fit in one file`);
    const p = l.split(l.includes('|') ? '|' : '\t').map((s) => s.trim()); if (p.length < 4) return no('it needs date | debit account | credit account | amount');
    const day = readDay(p[0]), amt = paise(p[3]); if (!day) return no(p[0] ? `"${p[0]}" is not a date` : 'the date is missing'); if (!p[1]) return no('the debit account is missing'); if (!p[2]) return no('the credit account is missing'); if (amt && amt > 99999999999) return no('the amount is above 99,99,99,999'); if (!amt) return no(p[3] ? `"${p[3]}" is not an amount` : 'the amount is missing');
    const side = (s: string): [string, number][] | string => { const parts = s.split(/\s*\+\s*/); if (parts.length < 2) return acc(s) ? [[acc(s), amt]] : 'an account name is missing'; const out: [string, number][] = []; for (const q of parts) { const m = q.trim().match(/^(.*?\S)\s+((?:₹|rs\.?|inr)?\s*[\d,]+(?:\.\d+)?)$/i), v = m && paise(m[2]); if (!m || !v || !acc(m[1])) return 'write an amount after each name joined with +'; out.push([acc(m[1]), v]); } return out.reduce((a, q) => a + q[1], 0) === amt ? out : `the parts joined with + do not add up to ${rupees(amt)}`; };
    const dr = side(p[1]), cr = side(p[2]); if (typeof dr === 'string') return no(dr); if (typeof cr === 'string') return no(cr); if (dr.length > 1 && cr.length > 1) return no('only one side can have more than one account');
    const a = dr.map((q) => q[0].toLowerCase()), b = cr.map((q) => q[0].toLowerCase()); if (a.some((q) => b.includes(q))) return no('debit and credit are the same account'); if (new Set(a).size < a.length || new Set(b).size < b.length) return no('one account is written twice');
    const fix = (s: [string, number][]) => s.map(([n, v]): [string, number] => [same(n), v]); list.push({ day, dr: fix(dr), cr: fix(cr), note: plainC(p.slice(4).join(' ').trim().replace(/^\(([^()]*)\)$/, '$1')), line: i + 1 });
  });
  return { list, bad };
}
/** Posts every entry to all of its accounts. `bal` is above zero for a debit balance and below zero for a credit balance. */
export function postAll(list: Entry[]): Account[] {
  const book = new Map<string, Account>(), get = (n: string) => { if (!book.has(n)) book.set(n, { name: n, dr: [], cr: [], bal: 0 }); return book.get(n)!; };
  // One side always has a single account, so the smaller of the two amounts is the part that belongs to this pair.
  list.forEach((e, i) => { for (const [d, dv] of e.dr) for (const [c, cv] of e.cr) { const amt = Math.min(dv, cv), A = get(d), B = get(c); A.dr.push({ day: e.day, other: c, amt, entry: i }); A.bal += amt; B.cr.push({ day: e.day, other: d, amt, entry: i }); B.bal -= amt; } });
  return [...book.values()];
}
/** True when `a` is surely before `b`. Without years, January can come after December or before it, so both orders must agree. */
const before = (a: Day, b: Day) => { const c = (q: Day) => q.m * 100 + q.d, f = (q: Day) => ((q.m + 9) % 12) * 100 + q.d; return a.y && b.y ? a.y * 10000 + c(a) < b.y * 10000 + c(b) : c(a) < c(b) && f(a) < f(b); };

/* ---------- accountancy: drawing ---------- */
/** `inner` is the first amount column, for "Less" and "Add" workings; only `money` columns are totalled. */
type Col = { t: string; k: number; money?: boolean; inner?: boolean };
type Format = { t: string; cols: Col[]; sub: 'in' | 'at' | 'year'; sides?: boolean };
const M$ = (t: string, k: number): Col => ({ t, k, money: true }), C = (t: string, k: number): Col => ({ t, k }), twice = (a: Col[]) => [...a, ...a], IN = { t: 'Amount (₹)', k: 1, inner: true }, OUT = M$('Amount (₹)', 1.1);
const FORMAT: Record<string, Format> = {
  journal: { t: 'Journal', sub: 'in', cols: [C('Date', 1), C('Particulars', 4.6), C('L.F.', 0.6), M$('Debit (₹)', 1.4), M$('Credit (₹)', 1.4)] }, ledger: { t: 'Ledger', sub: 'in', sides: true, cols: twice([C('Date', 1), C('Particulars', 2.5), C('J.F.', 0.62), M$('Amount (₹)', 1.45)]) },
  cash: { t: 'Cash Book', sub: 'in', sides: true, cols: twice([C('Date', 0.95), C('Particulars', 2), C('L.F.', 0.55), M$('Cash (₹)', 1.1), M$('Bank (₹)', 1.1)]) }, trial: { t: 'Trial Balance', sub: 'at', cols: [C('S. No.', 0.7), C('Name of account', 4.6), C('L.F.', 0.65), M$('Debit (₹)', 1.4), M$('Credit (₹)', 1.4)] },
  profit: { t: 'Trading and Profit and Loss Account', sub: 'year', sides: true, cols: twice([C('Particulars', 2.5), IN, OUT]) }, balance: { t: 'Balance Sheet', sub: 'at', cols: [C('Liabilities', 2.5), IN, OUT, C('Assets', 2.5), IN, OUT] },
  company: { t: 'Balance Sheet', sub: 'at', cols: [C('Particulars', 4.4), C('Note No.', 0.8), M$('Current year (₹)', 1.5), M$('Previous year (₹)', 1.5)] },
};
/** Ready item names, as [left side, right side] for each part. '#' is a heading, three spaces an inner line. */
const READY: Record<string, [string[], string[]][]> = {
  cash: [[['To Balance b/d'], []]],
  profit: [[['To Opening Stock', 'To Purchases', '   Less: Purchases Returns', 'To Wages', 'To Carriage Inwards', 'To Gross Profit c/d'], ['By Sales', '   Less: Sales Returns', 'By Closing Stock']], [['To Salaries', 'To Rent', 'To Insurance', 'To Carriage Outwards', 'To Bad Debts', 'To Depreciation', 'To Net Profit to Capital A/c'], ['By Gross Profit b/d', 'By Discount Received', 'By Commission Received', 'By Interest Received']]],
  balance: [[['Capital', '   Add: Net Profit', '   Less: Drawings', 'Long-term Loan', 'Sundry Creditors', 'Bills Payable', 'Bank Overdraft', 'Outstanding Expenses'], ['Land and Building', 'Plant and Machinery', 'Furniture', 'Closing Stock', 'Sundry Debtors', 'Bills Receivable', 'Prepaid Expenses', 'Cash at Bank', 'Cash in Hand']]],
  company: [[['#I. EQUITY AND LIABILITIES', "#1. Shareholders' Funds", '   (a) Share Capital', '   (b) Reserves and Surplus', '#2. Non-Current Liabilities', '   (a) Long-term Borrowings', '   (b) Long-term Provisions', '#3. Current Liabilities', '   (a) Short-term Borrowings', '   (b) Trade Payables', '   (c) Other Current Liabilities', '   (d) Short-term Provisions'], []], [['#II. ASSETS', '#1. Non-Current Assets', '   (a) Property, Plant and Equipment', '   (b) Intangible Assets', '   (c) Non-Current Investments', '   (d) Long-term Loans and Advances', '#2. Current Assets', '   (a) Current Investments', '   (b) Inventories', '   (c) Trade Receivables', '   (d) Cash and Cash Equivalents', '   (e) Short-term Loans and Advances', '   (f) Other Current Assets'], []]],
};
/** Heading row and column lines. Rows start at `y0`. */
function table(x: Ctx, cols: Col[], L: number, R: number, T: number, B: number, c: Hue, o: { half?: boolean; split?: boolean; head?: number; sub?: string } = {}) {
  const sum = cols.reduce((n, q) => n + q.k, 0), at = [L], hh = o.head ?? 24; for (const q of cols) at.push(at[at.length - 1] + (q.k / sum) * (R - L));
  x.save(); x.beginPath(); x.roundRect(L, T, R - L, B - T, [7, 7, 0, 0]); x.clip(); x.fillStyle = '#fff'; x.fillRect(L, T, R - L, B - T); x.fillStyle = c[0]; x.fillRect(L, T, R - L, hh); x.restore();
  cols.forEach((q, i) => { const w = at[i + 1] - at[i], mid = o.half && i === cols.length / 2; txt(x, '', q.t === 'Date' && o.sub ? `Date ${o.sub}` : q.t, { x: at[i] + 2, y: T, w: w - 4, h: hh, size: 9.5, weight: 800, color: '#fff', align: 'center', va: 'mid', most: 2, gap: 1.06 }); if ((q.money || q.inner) && o.split) vl(x, at[i + 1] - w * 0.24, T + hh, B, lineOf(c), 0.7, [2, 2]); if (!i) return; vl(x, at[i], T, T + hh, mid ? '#fff' : '#ffffff66', mid ? 1.6 : 0.7); vl(x, at[i], T + hh, B, c[0], mid ? 2 : 0.8); });
  x.beginPath(); x.roundRect(L, T, R - L, B - T, [7, 7, 0, 0]); x.strokeStyle = c[0]; x.lineWidth = 1.1; x.stroke(); return { at, y0: T + hh };
}
/** Total row: a tinted band, one line above, and two lines below the money when it is the final total. */
function totals(x: Ctx, cols: Col[], at: number[], y: number, h: number, c: Hue, vals: (string | null)[], label: (i: number) => string, final = true) {
  x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = c[2]; x.fillRect(at[0], y, at[at.length - 1] - at[0], h); x.restore(); hl(x, at[0], y, at[at.length - 1], c[0], 0.9);
  cols.forEach((q, i) => { const l = at[i], w = at[i + 1] - l, t = label(i); if (t) txt(x, '', t, { x: l + 4, y, w: w - 10, h, size: 10, weight: 800, align: 'right', va: 'mid', most: 1 }); if (!q.money) return; if (vals[i]) txt(x, '', vals[i]!, { x: l + 3, y, w: w - 8, h: h - 1, size: 10.5, weight: 800, align: 'right', va: 'mid', most: 1 }); if (final) { hl(x, l, y + h - 2.6, l + w, c[0], 0.8); hl(x, l, y + h, l + w, c[0], 0.8); } });
}
const long = (d: Day) => `${d.d} ${MON[d.m]}${d.y ? ' ' + d.y : ''}`, DOTS = '______________________';
async function accounts(o: Opts) {
  if (o.type === 'make') return solved(o);
  const type = FORMAT[o.type] ? o.type : 'journal', s = FORMAT[type], named = type === 'ledger' && /\S\s+(account|a\/c\.?)$/i.test(o.heading ?? '') && !/^ledger\s/i.test(o.heading), land = (type === 'ledger' || type === 'cash') && o.turn === 'land', gap = num(o.spacing, 8, 6, 12) * MM, parts = (o.guide !== 'no' && READY[type]) || [], draw = await staged(o, (!named && o.heading) || s.t, land ? PH : PW, land ? PW : PH, 74);
  // A heading such as "Cash Account" is the name of the account, not of the page.
  const typed = type === 'ledger' ? lines(o.heads).slice(0, 60) : [], heads = typed.length ? typed : named ? [o.heading] : [], per = type === 'ledger' ? num(o.per, 1, 1, 3) : 1, sheets = Math.max(1, Math.ceil(heads.length / per)), kid = !!(o.name || lines(o.names).length), two = type === 'profit' || type === 'company', half = s.cols.length / 2;
  const make = (q: Opts): Draw[] => Array.from({ length: sheets }, (_, p) => (x) => {
    const A = draw(x), c = A.c, { L, R } = A; let y = A.T; if (kid) y = nameRow(x, { ...A, T: y - 2 }, q) + 2;
    const firm = o.firm || DOTS; txt(x, o.firm || s.sub === 'in' ? 'firm' : 'date', s.sub === 'in' ? `In the books of ${firm}` : `of ${firm} ${s.sub === 'at' ? 'as at' : 'for the year ended'} ${o.date || DOTS}`, { x: L, y: y - 4, w: R - L, h: 18, size: 11.5, weight: 700, color: SOFT, align: 'center', va: 'mid', most: 1 }); y += 19;
    const BH = (A.B - y - (per - 1) * 16) / per, tot = 21;
    for (let b = 0; b < per; b++) {
      let T = y + b * (BH + 16); const B = T + BH, head = heads[p * per + b];
      if (s.sides) { say(x, 'Dr.', L + 2, T + 12, 11.5, INK, 800); say(x, 'Cr.', R - 2, T + 12, 11.5, INK, 800, 'right'); if (type === 'ledger') txt(x, 'heads', `${head ? acc(head) : DOTS} Account`, { x: L + 30, y: T - 2, w: R - L - 60, h: 20, size: 13, weight: 800, color: c[0], align: 'center', va: 'mid', most: 1 }); T += 19; }
      // Rows are as tall as asked. Ready names make them smaller only when they would not fit.
      const need = parts.map((v) => Math.max(v[0].length, v[1].length)), sum = need.reduce((a, n) => a + n, 0), free = B - T - 24 - tot * (two ? 2 : 1), g = Math.min(gap, free / (sum + 1)), h1 = !two ? free : type === 'company' && sum ? (free * need[0]) / sum : Math.max(((need[0] ?? 0) + 1) * g, free * 0.43), f = table(x, s.cols, L, R, T, B, c, { half: s.sides || type === 'balance', split: o.paise === 'yes' });
      for (let i = 0; i < (two ? 2 : 1); i++) {
        const t = f.y0 + (i ? h1 + tot : 0), e = i ? B - tot : t + h1, step = type === 'company' && sum ? (e - t) / need[i] : g; for (let r = t + step; r < e - 9; r += step) hl(x, L, r, R, lineOf(c), 0.7);
        parts[i]?.forEach((col, j) => { const at = type === 'company' ? 0 : j * half + (type === 'cash' ? 1 : 0), l = f.at[at], w = f.at[at + 1] - l; col.forEach((v, r) => { const h = v.startsWith('#'), pad = v.startsWith('   ') ? 18 : 0; txt(x, '', plainC(v.replace('#', '').trim()), { x: l + 7 + pad, y: t + r * step, w: w - 10 - pad, h: step, size: h ? 10.5 : 10, weight: h ? 800 : 600, color: h ? c[0] : INK, va: 'mid', most: 1 }); }); });
        totals(x, s.cols, f.at, e, tot, c, [], (n) => (/Particulars|Name of|Liabilities|Assets/.test(s.cols[n].t) ? 'Total' : ''));
      }
    }
  });
  const one = forEachName(o, make), bytes = await pdf(inked(o, one), o, land), n = typed.length ? 1 : pagesOf(o); return n < 2 ? bytes : arrange(bytes, one.flatMap((_, i) => Array.from({ length: n }, () => i)));
}
/** Journal, ledger and trial balance made from typed entries. */
async function solved(o: Opts) {
  const own = (o.entries ?? '').trim(), { list, bad } = readEntries(own || SAMPLE), books = postAll(list), out = ['ledger', 'trial', 'all'].includes(o.out) ? o.out : 'journal', want = (k: string) => out === 'all' || out === k, dec = list.some((e) => [...e.dr, ...e.cr].some((q) => q[1] % 100)), money = (p: number) => rupees(p, dec), fol = o.folio !== 'no';
  const years = new Set(list.map((e) => e.day.y)), year = years.size === 1 ? [...years][0] : undefined, D = (d: Day) => `${MON[d.m].slice(0, 3)} ${d.d}${years.size > 1 && d.y ? ` '${String(d.y).slice(2)}` : ''}`, no = new Map(books.map((b, i) => [b.name, i + 1]));
  // Books close on the typed date, or on the last day of the last month used. A closing date before the last entry is not used.
  const last = list.reduce<Day | null>((a, e) => (!a || !before(e.day, a) ? e.day : a), null), typed = o.close ? readDay(o.close) : null, late = !!(typed && last && before(typed, last)), close: Day = typed && !late ? { ...typed, y: typed.y ?? last?.y } : last ? { d: dim(last.y ?? 2027, last.m), m: last.m, y: last.y } : { d: 30, m: 3 }, nd = new Date(close.y ?? 2027, close.m, close.d + 1), open: Day = { d: nd.getDate(), m: nd.getMonth(), y: close.y ? nd.getFullYear() : undefined };
  const notes: string[] = bad.slice(0, 6).map((b) => `Line ${b.line} is not used: “${b.text.length > 46 ? b.text.slice(0, 44) + '…' : b.text}”. Reason: ${b.why}.`); if (bad.length > 6) notes.push(`${bad.length - 6} more lines are not used. Correct the lines above first.`);
  const odd = list.find((e, i) => i > 0 && before(e.day, list[i - 1].day)); if (odd) notes.push(`Line ${odd.line} has an earlier date than the entry above it. Entries stay in the order you typed them.`); if (o.close && (!typed || late)) notes.push(typed ? `The closing date is before the last entry, so ${long(close)} is used.` : `“${o.close.slice(0, 30)}” is not a date, so the books are closed on ${long(close)}.`);
  const over = books.find((b) => b.bal < 0 && /^cash( in hand)?$/i.test(b.name)); if (over) notes.push(`${over.name} A/c has a credit balance of ${money(-over.bal)}. Cash in hand cannot be less than zero, so check your entries.`);
  const info = own ? '' : 'This is an example. Type your own entries to replace it.', kid = !!o.name, pages: Draw[] = [], head = (k: string, t: string) => staged(o, out === k && o.heading ? o.heading : t, PW, PH, 74), dj = await head('journal', 'Journal'), dl = await head('ledger', 'Ledger'), dt = await head('trial', 'Trial Balance');
  const A0 = roomOf(dj), W = A0.R - A0.L, warnH = (notes.length ? 10 + notes.length * 13 : 0) + (info ? 15 : 0), room = (first: boolean) => A0.B - A0.T - 19 - (kid ? 28 : 0) - (first ? warnH : 0);
  /** Firm line and, on the first page of the file, what was not used. Returns where the table starts. */
  const top = (x: Ctx, A: Area, sub: string, first: boolean) => {
    let y = A.T; if (kid) y = nameRow(x, { ...A, T: y - 2 }, o) + 2; txt(x, 'firm', sub, { x: A.L, y: y - 4, w: W, h: 18, size: 11.5, weight: 700, color: SOFT, align: 'center', va: 'mid', most: 1 }); y += 19; if (!first) return y;
    if (info) { txt(x, 'entries', info, { x: A.L, y: y - 4, w: W, h: 14, size: 9.5, weight: 700, color: A.c[0], align: 'center', va: 'mid', most: 1 }); y += 15; }
    if (notes.length) { const h = 4 + notes.length * 13; box(x, A.L, y - 2, W, h, RED, 0.9, '#fdf1ef', 6); notes.forEach((n, i) => txt(x, 'entries', n, { x: A.L + 9, y: y + i * 13, w: W - 18, h: 13, size: 9, weight: 700, color: RED, va: 'mid', most: 1 })); y += h + 6; } return y;
  };
  /** Uses the empty part of a last page for lined working space. */
  const work = (x: Ctx, A: Area, y: number) => { if (A.B - y < 110) return; const q = card(x, '', 'Working notes', A.L, y, W, A.B - y, A.c), n = Math.floor(q.h / 23); for (let i = 1; i <= n; i++) hl(x, A.L + 12, q.b + (q.h * i) / (n + 0.4), A.R - 12, lineOf(A.c), 0.7); };
  const inBooks = `In the books of ${o.firm || DOTS}`, firstOf = out === 'all' ? 'journal' : out;
  /** The tallest row that does not need more pages than the smallest one. */
  const fit = <T,>(lay: (rh: number) => T[], max: number, min = 16.5): { rh: number; got: T[] } => { const least = lay(min).length; for (let rh = max; rh > min; rh -= 0.5) { const got = lay(rh); if (got.length <= least) return { rh, got }; } return { rh: min, got: lay(min) }; };
  const cell = (x: Ctx, name: string, t: string, a: number, b: number, y: number, rh: number, size: number, weight: number, color: string, align: 'left' | 'right') => txt(x, name, t, { x: a + (align === 'right' ? 3 : 0), y, w: b - a - (align === 'right' ? 8 : 0), h: rh, size, weight, color, align, va: 'mid', most: 1 });

  /* journal: an entry is never cut between two pages */
  const jc = FORMAT.journal.cols, pw = (jc[1].k / jc.reduce((n, q) => n + q.k, 0)) * W, pen = document.createElement('canvas').getContext('2d')!; pen.font = `600 9.5px ${F}`;
  const jh = year ? 28 : 24, nl = list.map((e) => (e.note ? Math.min(3, fold(pen, `(${e.note})`, pw - 18).length) : 0)), tall = (i: number, rh: number) => (list[i].dr.length + list[i].cr.length) * rh + nl[i] * 13 + 6;
  const J = fit((rh) => { const P: number[][] = [[]]; let left = room(true) - 22 - jh; list.forEach((_, i) => { const h = tall(i, rh); if (h > left && P[P.length - 1].length) { P.push([]); left = room(false) - 44 - jh; } P[P.length - 1].push(i); left -= h; }); return P; }, 21), jf = new Map<number, number>(); J.got.forEach((p, n) => p.forEach((i) => jf.set(i, n + 1)));
  let run = 0; if (want('journal')) J.got.forEach((p, n) => {
    const bf = run, rh = J.rh, end = n === J.got.length - 1; run += p.reduce((a, i) => a + list[i].dr.reduce((s, q) => s + q[1], 0), 0); const cf = run;
    pages.push((x) => {
      const A = dj(x), c = A.c, T = top(x, A, inBooks, !n), B = T + jh + p.reduce((a, i) => a + tall(i, rh), 0) + (n ? 22 : 0) + 22, f = table(x, jc, A.L, A.R, T, B, c, { head: jh, sub: year ? `(${year})` : '' }), at = f.at; let y = f.y0;
      const lf = (a: string) => { if (fol) say(x, String(no.get(a)), (at[2] + at[3]) / 2, y + rh * 0.5 + 3.4, 9.5, SOFT, 600, 'center'); }, amt = (k: number, v: number) => cell(x, '', money(v), at[k], at[k + 1], y, rh, 10.5, 700, INK, 'right');
      if (n) { totals(x, jc, at, y, 22, c, [null, null, null, money(bf), money(bf)], (i) => (i === 1 ? 'Total b/f' : ''), false); y += 22; }
      p.forEach((i, r) => { const e = list[i], y1 = y; y += 3; cell(x, '', D(e.day), at[0] + 6, at[1] - 2, y, rh, 10, 700, INK, 'left');
        for (const [a, v] of e.dr) { cell(x, 'entries', `${a} A/c`, at[1] + 7, at[2] - 30, y, rh, 10.5, 700, INK, 'left'); say(x, 'Dr.', at[2] - 6, y + rh * 0.5 + 3.6, 10, INK, 700, 'right'); lf(a); amt(3, v); y += rh; }
        for (const [a, v] of e.cr) { cell(x, 'entries', `To ${a} A/c`, at[1] + 27, at[2] - 6, y, rh, 10.5, 700, INK, 'left'); lf(a); amt(4, v); y += rh; }
        if (e.note) txt(x, 'entries', `(${e.note})`, { x: at[1] + 7, y: y - 1, w: pw - 16, h: nl[i] * 13, size: 9.5, weight: 600, color: SOFT, most: nl[i] }); y = y1 + tall(i, rh); if (r < p.length - 1) hl(x, A.L, y, A.R, lineOf(c), 0.7); });
      totals(x, jc, at, y, 22, c, [null, null, null, money(cf), money(cf)], (i) => (i === 1 ? (end ? 'Total' : 'Total c/f') : ''), end); if (end) work(x, A, y + 38);
    });
  });

  /* ledger: whole accounts stay together; a very long one goes on to the next page with its totals */
  type Row = { day?: Day; t: string; j?: string; v: number; b?: boolean }; type Seg = { a: number; dr: (Row | null)[]; cr: (Row | null)[]; cont: boolean; end: boolean; sum: [number, number] };
  const lc = FORMAT.ledger.cols, full = books.map((b) => {
    const row = (w: string) => (p: Post): Row => ({ day: p.day, t: `${w} ${p.other} A/c`, j: fol ? `J${jf.get(p.entry)}` : '', v: p.amt }), dr: (Row | null)[] = b.dr.map(row('To')), cr: (Row | null)[] = b.cr.map(row('By')), to = b.bal > 0 ? cr : dr, other = b.bal > 0 ? dr : cr;
    if (b.bal) { while (to.length < other.length - 1) to.push(null); to.push({ day: close, t: `${b.bal > 0 ? 'By' : 'To'} Balance c/d`, v: Math.abs(b.bal), b: true }); } const n = Math.max(dr.length, cr.length); while (dr.length < n) dr.push(null); while (cr.length < n) cr.push(null); return { dr, cr, n };
  });
  const hd = year ? 28 : 20, high = (n: number, rh: number, bd: boolean) => 40 + hd + n * rh + (bd ? rh : 0), sumOf = (r: (Row | null)[]) => r.reduce((a, q) => a + (q?.v ?? 0), 0);
  if (want('ledger')) { const G = fit((rh) => {
    const P: Seg[][] = [[]]; let left = room(firstOf === 'ledger'); const fresh = () => { P.push([]); left = room(false); }, here = () => P[P.length - 1];
    books.forEach((b, a) => { const q = full[a], h = high(q.n, rh, !!b.bal); if (h > left && here().length && left < room(false) * 0.45) fresh(); if (h <= left) { here().push({ a, dr: q.dr, cr: q.cr, cont: false, end: true, sum: [0, 0] }); left -= h + 16; return; }
      let i = 0; const sum: [number, number] = [0, 0]; while (i < q.n) { const cont = i > 0, cap = Math.max(3, Math.floor((left - 40 - hd) / rh) - 1 - (cont ? 1 : 0)), dr = q.dr.slice(i, i + cap), cr = q.cr.slice(i, i + cap), end = i + cap >= q.n; here().push({ a, dr, cr, cont, end, sum: [sum[0], sum[1]] }); i += cap; sum[0] += sumOf(dr); sum[1] += sumOf(cr); left -= high(dr.length + (cont ? 1 : 0), rh, end && !!b.bal) + 16; if (!end) fresh(); } }); return P;
  }, 20), rh = G.rh; G.got.forEach((segs, n) => pages.push((x) => {
    const A = dl(x), c = A.c; let y = top(x, A, inBooks, firstOf === 'ledger' && !n);
    for (const s of segs) {
      const b = books[s.a], bd = s.end && !!b.bal; say(x, 'Dr.', A.L + 2, y + 13, 11, INK, 800); say(x, 'Cr.', A.R - 2, y + 13, 11, INK, 800, 'right'); txt(x, 'entries', `${b.name} Account${s.cont ? ' (continued)' : ''}`, { x: A.L + 76, y: y - 1, w: W - 152, h: 20, size: 13, weight: 800, color: c[0], align: 'center', va: 'mid', most: 1 }); if (fol) say(x, `L.F. ${s.a + 1}`, A.L + 26, y + 13, 9, SOFT, 700); y += 20;
      const f = table(x, lc, A.L, A.R, y, y + hd + 20 + (s.dr.length + (s.cont ? 1 : 0) + (bd ? 1 : 0)) * rh, c, { half: true, head: hd, sub: year ? `(${year})` : '' }), at = f.at; y = f.y0;
      const put = (k: number, r: Row | null) => { if (!r) return; const col = r.b ? c[0] : INK, w = r.b ? 800 : 600; if (r.day) cell(x, '', D(r.day), at[k] + 5, at[k + 1] - 2, y, rh, 9.5, 700, col, 'left'); cell(x, 'entries', r.t, at[k + 1] + 5, at[k + 2] - 3, y, rh, 9.5, w, col, 'left'); if (r.j) say(x, r.j, (at[k + 2] + at[k + 3]) / 2, y + rh * 0.5 + 3.2, 8.5, SOFT, 600, 'center'); cell(x, '', money(r.v), at[k + 3], at[k + 4], y, rh, 10, w + 0, col, 'right'); };
      if (s.cont) { put(0, { t: 'Total b/f', v: s.sum[0], b: true }); put(4, { t: 'Total b/f', v: s.sum[1], b: true }); y += rh; hl(x, A.L, y, A.R, lineOf(c), 0.7); }
      s.dr.forEach((r, i) => { put(0, r); put(4, s.cr[i]); y += rh; if (i < s.dr.length - 1) hl(x, A.L, y, A.R, lineOf(c), 0.7); });
      totals(x, lc, at, y, 20, c, [null, null, null, money(s.sum[0] + sumOf(s.dr)), null, null, null, money(s.sum[1] + sumOf(s.cr))], (i) => (i % 4 === 1 ? (s.end ? 'Total' : 'Total c/f') : ''), s.end); y += 20;
      if (bd) { put(b.bal > 0 ? 0 : 4, { day: open, t: `${b.bal > 0 ? 'To' : 'By'} Balance b/d`, v: Math.abs(b.bal), b: true }); y += rh; } y += 16;
    }
    if (n === G.got.length - 1) work(x, A, y);
  })); }

  /* trial balance by the balance method */
  if (want('trial')) { const live = books.filter((b) => b.bal), zero = books.filter((b) => !b.bal).map((b) => b.name), tc = FORMAT.trial.cols, G = fit((rh) => { const P: Account[][] = [[]]; let left = room(firstOf === 'trial') - 96; for (const b of live) { if (rh > left) { P.push([]); left = room(false) - 96 - rh; } P[P.length - 1].push(b); left -= rh; } return P; }, 25), rh = G.rh, sum: [number, number] = [0, 0]; let count = 0;
    G.got.forEach((p, n) => { const bf: [number, number] = [sum[0], sum[1]], start = count, end = n === G.got.length - 1; p.forEach((b) => (sum[b.bal > 0 ? 0 : 1] += Math.abs(b.bal))); count += p.length; const cf: [number, number] = [sum[0], sum[1]]; pages.push((x) => {
      const A = dt(x), c = A.c, T = top(x, A, `of ${o.firm || DOTS} as at ${long(close)}`, firstOf === 'trial' && !n), f = table(x, tc, A.L, A.R, T, T + 47 + (p.length + (n ? 1 : 0)) * rh, c), at = f.at; let y = f.y0; if (n) { totals(x, tc, at, y, rh, c, [null, null, null, money(bf[0]), money(bf[1])], (i) => (i === 1 ? 'Total b/f' : ''), false); y += rh; }
      p.forEach((b, i) => { say(x, String(start + i + 1), (at[0] + at[1]) / 2, y + rh * 0.5 + 3.6, 10, SOFT, 700, 'center'); cell(x, 'entries', `${b.name} A/c`, at[1] + 8, at[2] - 6, y, rh, 11, 700, INK, 'left'); if (fol) say(x, String(no.get(b.name)), (at[2] + at[3]) / 2, y + rh * 0.5 + 3.4, 9.5, SOFT, 600, 'center'); const k = b.bal > 0 ? 3 : 4; cell(x, '', money(Math.abs(b.bal)), at[k], at[k + 1], y, rh, 11, 700, INK, 'right'); y += rh; if (i < p.length - 1) hl(x, A.L, y, A.R, lineOf(c), 0.7); });
      totals(x, tc, at, y, 23, c, [null, null, null, money(cf[0]), money(cf[1])], (i) => (i === 1 ? (end ? 'Total' : 'Total c/f') : ''), end); if (!end) return; y += 31; const ok = cf[0] === cf[1];
      if (list.length) { box(x, A.L, y, W, 24, A.c[1], 0, ok ? '#e7f5ec' : '#fdf1ef', 7); txt(x, '', ok ? `Debit total and credit total agree: ₹${money(cf[0])}` : 'Debit and credit totals do not agree', { x: A.L + 12, y, w: W - 24, h: 24, size: 10.5, weight: 800, color: ok ? '#14693a' : RED, va: 'mid', align: 'center', most: 1 }); y += 27; } if (zero.length) txt(x, '', `Not listed, because the balance is nil: ${zero.join(', ')}`, { x: A.L, y, w: W, h: 16, size: 9, weight: 600, color: SOFT, align: 'center', va: 'mid', most: 1 }); work(x, A, y + (zero.length ? 24 : 8));
    }); }); }
  return pdf(inked(o, pages), o);
}

export const planner = { cornell, calendar, accounts };
