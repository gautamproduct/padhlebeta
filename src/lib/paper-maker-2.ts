/** Second set of printable sheets: project file pages, JEE Main sheet, UPSC sheet, syllabus tracker, timetable, question paper. */
import { getPdfLib, canvasToBytes } from './pdf-runtime';
import { urlLine } from './pdf-url-line';
import { put, measure, loadLogo, drawLogo } from './sheet-text';
import { syllabus } from '~/data/syllabus-units';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

type Opts = Record<string, string>;
const W = 595.28, H = 841.89;
const COLS: Record<string, string> = { blue: '#23408e', maroon: '#8a1c2e', green: '#1f6b45', black: '#1b1b1b' };
const F = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif', SF = 'Georgia,"Noto Serif Devanagari","Nirmala UI",serif';

/* ---------- pages drawn on a canvas, so Hindi and other scripts work ---------- */
type Ctx = CanvasRenderingContext2D;
function sheet(w = W, h = H): Ctx {
  const S = 2.5, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S);
  const x = c.getContext('2d')!; x.scale(S, S); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b1b'; return x;
}
function wrap(x: Ctx, text: string, max: number): string[] {
  const out: string[] = []; let cur = '';
  for (let w of text.split(/\s+/)) {
    // A single word wider than the line (a long link) is cut, not run off the page.
    while (x.measureText(w).width > max) { let n = w.length - 1; while (n > 1 && x.measureText(w.slice(0, n)).width > max) n--; if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); }
    const n = cur ? cur + ' ' + w : w;
    if (cur && x.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n;
  }
  if (cur) out.push(cur);
  return out;
}
/** Centred text that shrinks a little, then wraps. Returns the y below the last line. */
function centre(x: Ctx, t: string, y: number, size: number, weight: number, fam: string, color: string, max: number, cx = W / 2) {
  let s = size; x.fillStyle = color; x.textAlign = 'center'; x.font = `${weight} ${s}px ${fam}`;
  while (x.measureText(t).width > max && s > size * 0.72) { s -= 0.5; x.font = `${weight} ${s}px ${fam}`; }
  const L = wrap(x, t, max).slice(0, 3); L.forEach((l, i) => x.fillText(l, cx, y + i * s * 1.3)); x.textAlign = 'left';
  return y + Math.max(0, L.length - 1) * s * 1.3;
}
async function toPdf(pages: Ctx[], w = W, h = H, urlY = 17) {
  const { PDFDocument } = await getPdfLib();
  const doc = await PDFDocument.create(), site = await urlLine(doc);
  for (const x of pages) { const p = doc.addPage([w, h]); p.drawImage(await doc.embedPng(await canvasToBytes(x.canvas, 'image/png')), { x: 0, y: 0, width: w, height: h }); site(p, w / 2, urlY); }
  return doc.save();
}
const hline = (x: Ctx, a: number, y: number, b: number, c = '#999', w = 0.7) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); };
const lines = (t?: string) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

async function project(o: Opts) {
  const hi = o.lang === 'hi', col = COLS[o.colour] ?? COLS.blue, which = o.parts || 'all', _ = '____________________';
  const v = (k: string) => o[k] || _;
  const T = hi
    ? { cert: 'प्रमाण पत्र', ack: 'आभार', idx: 'अनुक्रमणिका', bib: 'संदर्भ सूची', t: 'शिक्षक के हस्ताक्षर', e: 'परीक्षक के हस्ताक्षर', p: 'प्रधानाचार्य के हस्ताक्षर', date: 'दिनांक', name: 'नाम', cls: 'कक्षा', head: ['क्र.', 'विषय', 'पृष्ठ', 'दिनांक', 'हस्ताक्षर'],
        c: `प्रमाणित किया जाता है कि ${v('name')} (कक्षा ${v('cls')}, रोल नंबर ${v('roll')}) ने सत्र ${v('session')} में ${v('subject')} विषय के अंतर्गत "${v('topic')}" पर परियोजना कार्य ${v('teacher')} के मार्गदर्शन में सफलतापूर्वक पूरा किया है।`,
        a: [`${v('teacher')} के प्रति हार्दिक आभार, जिनके मार्गदर्शन से "${v('topic')}" पर यह परियोजना पूरी हो सकी।`, `प्रधानाचार्य और ${v('school')} को भी धन्यवाद, जहाँ इस कार्य के लिए अवसर और सुविधाएँ मिलीं।`, 'माता-पिता और मित्रों के सहयोग के लिए भी धन्यवाद।'] }
    : { cert: 'CERTIFICATE', ack: 'ACKNOWLEDGEMENT', idx: 'INDEX', bib: 'BIBLIOGRAPHY', t: 'Teacher', e: 'Examiner', p: 'Principal', date: 'Date', name: 'Name', cls: 'Class', head: ['No.', 'Topic', 'Page', 'Date', 'Sign'],
        c: `This is to certify that ${v('name')} of class ${v('cls')}, roll number ${v('roll')}, has successfully completed the project "${v('topic')}" in ${v('subject')} during the session ${v('session')}, under the guidance of ${v('teacher')}.`,
        a: [`I would like to thank my teacher, ${v('teacher')}, for guiding me through my project on "${v('topic')}".`, `I also thank our principal and ${v('school')} for giving me the chance and the facilities to do this work.`, 'I am grateful to my parents and friends for their help and support while I was working on it.'] };
  const L = 78, R = W - 78;
  const logo = await loadLogo(o.logo), up = logo ? 62 : 0;
  const base = (title: string) => {
    const x = sheet(); x.strokeStyle = col; x.lineWidth = 3; x.strokeRect(24, 24, W - 48, H - 48); x.lineWidth = 1; x.strokeRect(32, 32, W - 64, H - 64);
    if (logo) drawLogo(x, logo, W / 2, 46, 66);
    let y = 84 + up; if (o.school) y = centre(x, o.school, y, 18, 700, SF, '#1b1b1b', R - L);
    y += 66; centre(x, title, y, 30, 700, SF, col, R - L); x.fillStyle = col; x.fillRect(W / 2 - 50, y + 14, 100, 2.5);
    return { x, y: y + 70 };
  };
  /** Paragraphs that shrink together when the student's own wording is long. */
  const para = (x: Ctx, ts: string[], y: number, bottom: number) => {
    let s = 16, L2: string[][] = [];
    for (; s > 8; s -= 0.5) { x.font = `500 ${s}px ${F}`; L2 = ts.map((t) => wrap(x, t, R - L)); if (y + L2.reduce((a, l) => a + l.length * s * 1.94 + 10, 0) <= bottom) break; }
    x.fillStyle = '#1b1b1b'; for (const l of L2) { for (const t of l) { if (y > bottom + 6) return; x.fillText(t, L, y); y += s * 1.94; } y += 10; }
  };
  const sign = (x: Ctx, labels: string[], y: number) => { const n = labels.length, w = (R - L - (n - 1) * 24) / n; labels.forEach((l, i) => { const a = L + i * (w + 24); hline(x, a, y, a + w); centre(x, l, y + 18, 12, 600, F, '#333', w, a + w / 2); }); };
  const pages: Ctx[] = [];
  if (which === 'all' || which === 'cert') { const { x, y } = base(T.cert); para(x, lines(o.certText).length ? lines(o.certText) : [T.c], y, 580); x.font = `500 13px ${F}`; x.fillText(`${T.date}: ______________`, L, 610); sign(x, (o.signs || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4).concat(o.signs ? [] : [T.t, T.e, T.p]), 710); pages.push(x); }
  if (which === 'all' || which === 'ack') { const { x, y } = base(T.ack); para(x, lines(o.ackText).length ? lines(o.ackText) : T.a, y, 650); x.fillStyle = '#1b1b1b'; x.font = `500 14px ${F}`; cell(x, `${T.name}: ${o.name || _}`, L, 685, 14, R - L, 26, 'left'); cell(x, `${T.cls}: ${o.cls || _}`, L, 713, 14, R - L, 26, 'left'); pages.push(x); }
  if (which === 'all' || which === 'idx') {
    const items = lines(o.topics), rows = 18, w = [0, 34, 270, 320, 384, R - L + 30], x0 = L - 15;
    for (let s = 0; s < Math.max(1, Math.ceil(items.length / rows)); s++) {
      const { x, y } = base(T.idx), top = y - 34, rh = Math.min(30, (H - 70 - top) / (rows + 1));
      T.head.forEach((h, i) => centre(x, h, top + rh * 0.66, 12, 700, F, col, w[i + 1] - w[i] - 4, x0 + (w[i] + w[i + 1]) / 2));
      for (let r = 0; r <= rows + 1; r++) hline(x, x0, top + r * rh, x0 + w[5], '#777');
      for (const a of w) { x.beginPath(); x.moveTo(x0 + a, top); x.lineTo(x0 + a, top + rh * (rows + 1)); x.stroke(); }
      for (let r = 0; r < rows; r++) { const it = items[s * rows + r]; if (!it && items.length) continue; const yy = top + rh * (r + 1.66); centre(x, String(s * rows + r + 1), yy, 12, 500, F, '#1b1b1b', 28, x0 + 17); if (it) { cell(x, it, x0 + 40, yy - 4, 12.5, 226, rh, 'left'); } }
      pages.push(x);
    }
  }
  if (which === 'all' || which === 'bib') {
    const src = lines(o.sources); let { x, y } = base(T.bib), yy = y;
    if (src.length) src.forEach((s, i) => { x.font = `500 14px ${F}`; x.fillStyle = '#1b1b1b'; const l = wrap(x, s, R - L - 28); if (yy + l.length * 24 > H - 60 && yy > y) { pages.push(x); ({ x, y } = base(T.bib)); yy = y; x.font = `500 14px ${F}`; x.fillStyle = '#1b1b1b'; } x.fillText(`${i + 1}.`, L, yy); l.forEach((t) => { x.fillText(t, L + 28, yy); yy += 24; }); yy += 10; });
    else for (let i = 0; i < 12; i++) { x.font = `500 14px ${F}`; x.fillStyle = '#1b1b1b'; x.fillText(`${i + 1}.`, L, yy); hline(x, L + 28, yy + 3, R); yy += 42; }
    pages.push(x);
  }
  return toPdf(pages, W, H, 44);
}

/** [minutes from, minutes to] study blocks with the fixed row that follows each one. */
const PLANS: Record<string, [number, number, string][]> = {
  after: [[960, 1110, 'Break / play'], [1140, 1230, 'Dinner'], [1260, 1350, '']],
  both: [[300, 420, 'School / college'], [1020, 1200, 'Dinner'], [1260, 1350, '']],
  full: [[360, 480, 'Breakfast'], [540, 780, 'Lunch and rest'], [840, 1020, 'Break / play'], [1080, 1200, 'Dinner'], [1260, 1350, '']],
};
async function timetable(o: Opts) {
  const w = H, h = W, x = sheet(w, h), col = COLS[o.colour] ?? COLS.blue, M = 28, len = Number(o.slot) || 60;
  const subs = (o.subjects || '').split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 10), typed = o.hard || subs[0] || '', hard = typed;
  if (hard && subs.length && !subs.some((s) => s.toLowerCase() === hard.toLowerCase())) subs.unshift(hard);
  const clock = (t: number) => `${((t / 60 + 11) | 0) % 12 + 1}:${String(t % 60).padStart(2, '0')}${t < 720 ? ' am' : ' pm'}`;
  const rows: { t: string; fixed?: string; first?: boolean }[] = [];
  // Own time slots: one on each line, and a line starting with # is a break.
  const own = o.plan === 'own' ? lines(o.slots).slice(0, 18) : [];
  own.forEach((l) => (l.startsWith('#') ? rows.push({ t: '', fixed: l.replace(/^#+\s*/, '') }) : rows.push({ t: l, first: !rows.some((r) => r.first) })));
  if (!own.length) (PLANS[o.plan] ?? PLANS.after).forEach(([a, b, after], n) => { for (let t = a, k = 0; t + len <= b; t += len + 10, k++) rows.push({ t: `${clock(t)} - ${clock(t + len)}`, first: n === 0 && k === 0 }); if (after) rows.push({ t: '', fixed: after }); });
  const ty = centre(x, o.title || 'My Study Timetable', 46, 24, 700, SF, col, w - 120, w / 2);
  if (o.goal) centre(x, o.goal, ty + 20, 12, 500, F, '#444', w - 120, w / 2);
  const top = Math.max(80, ty + (o.goal ? 34 : 18)), rh = Math.min(54, (h - 40 - top) / (rows.length + 1)), c0 = 112, names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, Number(o.week) || 7), D = names.length, cw = (w - 2 * M - c0) / D, fs = Math.min(13, rh * 0.42);
  x.fillStyle = col; x.fillRect(M, top, w - 2 * M, rh);
  names.forEach((d, i) => centre(x, d, top + rh * 0.66, fs + 1, 700, F, '#fff', cw, M + c0 + (i + 0.5) * cw));
  centre(x, 'Time', top + rh * 0.66, fs + 1, 700, F, '#fff', c0, M + c0 / 2);
  const pool = subs.filter((s) => s.toLowerCase() !== hard.toLowerCase()), tint = ['#eef2ff', '#fdf0ef', '#eefaf1', '#fff7e3', '#f5effc', '#eaf7fa', '#fbeef6', '#f1f4e6', '#f3f3f3', '#fdf3ea'];
  let k = 0; const p = pool.length ? pool : subs, each = Math.max(1, rows.filter((r) => !r.fixed && !(r.first && hard)).length);
  rows.forEach((r, i) => {
    const y = top + rh * (i + 1), ty = y + rh * 0.5 + fs * 0.36;
    if (r.fixed) { x.fillStyle = '#ececec'; x.fillRect(M, y, w - 2 * M, rh); centre(x, r.fixed, ty, fs, 600, F, '#555', 400, w / 2); return; }
    cell(x, r.t, M + c0 / 2, y + rh / 2, Math.min(10.5, fs), c0 - 8, rh, 'center');
    if (o.fill !== 'no' && subs.length) for (let d = 0; d < D; d++) {
      let s: string; const sun = d === 6 ? o.sunday || 'test' : '';
      if (sun === 'off') s = r.first ? 'Rest day' : ''; else if (sun === 'test' && r.first) s = 'Weekly test'; else if (sun === 'test' && k % 2) s = 'Revision';
      else if (r.first && hard) s = hard; else { const j = d * each + (hard ? k - 1 : k); s = p[(each % p.length ? j : j + d) % p.length]; } // day by day, so every subject gets its turn
      const n = subs.findIndex((q) => q.toLowerCase() === s.toLowerCase());
      x.fillStyle = n >= 0 ? tint[n] : '#fff'; x.fillRect(M + c0 + d * cw, y, cw, rh); if (s) cell(x, s, M + c0 + (d + 0.5) * cw, y + rh / 2, fs, cw - 8, rh, 'center');
    }
    k++;
  });
  for (let i = 0; i <= rows.length + 1; i++) hline(x, M, top + i * rh, w - M, '#888');
  for (let i = -1; i <= D; i++) { const a = i < 0 ? M : M + c0 + i * cw; let from = top; rows.concat({ t: '', fixed: 'end' }).forEach((r, n) => { if (r.fixed) { x.beginPath(); x.moveTo(a, from); x.lineTo(a, top + (n + 1) * rh); x.stroke(); from = top + (n + 2) * rh; } }); }
  x.beginPath(); x.strokeRect(M, top, w - 2 * M, rh * (rows.length + 1));
  return toPdf([x], w, h);
}
/** Text in a table cell: shrinks, or uses two lines if that keeps it bigger. `cy` is the middle of the cell. */
function cell(x: Ctx, t: string, at: number, cy: number, size: number, max: number, h: number, align: CanvasTextAlign) {
  x.fillStyle = '#1b1b1b'; x.textAlign = align;
  let s = size, L = [t];
  for (; s > 5; s -= 0.5) { x.font = `600 ${s}px ${F}`; L = wrap(x, t, max); if (L.length === 1 || (L.length === 2 && s * 2.3 < h && s <= size * 0.85 && t.includes(' '))) break; }
  L.slice(0, 2).forEach((l, i, a) => x.fillText(l, at, cy + s * 0.36 + (i - (a.length - 1) / 2) * s * 1.12, max)); x.textAlign = 'left';
}

type Opt = { t: string; marks?: string; part?: boolean };
type Q = { sec?: string; q?: string; marks?: string; opts: Opt[] };
const MARKS = /\s*(?:\[\s*((?:\d+(?:\.\d+)?|\d*½)(?:\s*\+\s*(?:\d+(?:\.\d+)?|\d*½))*)\s*(?:marks?|m|अंक)?\s*\]|\(\s*(\d+(?:\.\d+)?|\d*½)\s*(?:marks?|m|अंक)\s*\))\s*$/i;
const value = (t?: string) => (t ?? '').split('+').reduce((a, v) => a + (v.includes('½') ? 0.5 + Number(v.replace('½', '').trim() || 0) : Number(v) || 0), 0);
/** Marks of a question: its own, or the sum of its parts. */
export const marksOf = (q: Q) => (q.marks ? value(q.marks) : q.opts.reduce((a, p) => a + value(p.marks), 0));
export function parseQuestions(text: string): Q[] {
  const out: Q[] = [], LET = 'abcde', HI = ['क', 'ख', 'ग', 'घ', 'ङ'];
  const cut = (l: string) => { const m = l.match(MARKS); return { t: m ? l.slice(0, m.index) : l, marks: m ? (m[1] ?? m[2]) : undefined }; };
  // The page font turns "(c)" and "(r)" into copyright signs: an invisible joiner keeps the letters.
  const safe = (t: string) => t.replace(/\((c|r)\)/gi, '(\u200c$1)');
  for (const l of lines(text)) {
    if (l.startsWith('#')) { out.push({ sec: safe(l.replace(/^#+\s*/, '')), opts: [] }); continue; }
    const last = out[out.length - 1], at = last?.opts.filter((p) => !p.part).length ?? 0;
    if (last?.q) {
      const m = l.match(/^\(?([a-e]|[कखगघङ])\s*\)\s*(\S.*)$/i) ?? l.match(/^([a-e]|[कखगघङ])\.\s+(\S.*)$/i), c = m?.[1].toLowerCase() ?? '';
      // "A. Lincoln was..." is a question: with a dot, the letter must be the next one in order.
      if (m && (/^\(?.\s*\)/.test(l) || c === LET[at] || c === HI[at])) { const { t, marks } = cut(m[2]); last.opts.push({ t: safe(`${c}) ${t}`), marks }); continue; }
      const n = l.match(/^\(?(i{1,3}|iv|v|vi{1,3}|ix|x)\)\s*(\S.*)$/i);
      if (n) { const { t, marks } = cut(n[2]); last.opts.push({ t: safe(`${n[1].toLowerCase()}) ${t}`), marks, part: true }); continue; }
    }
    const { t, marks } = cut(l);
    out.push({ q: safe(t.replace(/^(?:Q(?:uestion)?\.?\s*)?\(?\d+\s*[.):](?:\s+|(?=[^\d\s]))/i, '')), marks, opts: [] });
  }
  return out;
}
async function question(o: Opts) {
  const L = 46, R = W - 46, fs = o.size === 'big' ? 14 : 12, lh = fs * 1.5, qs = parseQuestions(o.questions || ''), pages: Ctx[] = [];
  const total = qs.reduce((s, q) => s + marksOf(q), 0), many = qs.filter((q) => q.sec === undefined).length;
  let x = sheet(), y = 50; pages.push(x);
  const need = (n: number) => { if (y + n > H - 44) { x = sheet(); pages.push(x); y = 50; } };
  const logo = await loadLogo(o.logo), hi = o.lang === 'hi', T = hi ? { c: 'कक्षा', t: 'समय', s: 'विषय', m: 'पूर्णांक', n: 'नाम', r: 'रोल नंबर', i: 'निर्देश' } : { c: 'Class', t: 'Time', s: 'Subject', m: 'Maximum marks', n: 'Name', r: 'Roll number', i: 'Instructions' };
  if (logo) { drawLogo(x, logo, W / 2, 26, 56); y = 106; }
  if (o.school) y = centre(x, o.school, y, 20, 700, SF, '#111', R - L) + 24;
  if (o.exam) y = centre(x, o.exam, y, 14, 600, F, '#111', R - L) + 26;
  const pair = (a: string, b: string) => { x.font = `600 12px ${F}`; x.fillStyle = '#111'; x.fillText(a, L, y, 270); x.textAlign = 'right'; x.fillText(b, R, y, 220); x.textAlign = 'left'; y += 20; };
  pair(`${T.c}: ${o.cls || '__________'}`, `${T.t}: ${o.time || '__________'}`); pair(`${T.s}: ${o.subject || '__________'}`, `${T.m}: ${o.max || total || '______'}`);
  if (o.nameline !== 'no') pair(`${T.n}: ______________________________`, `${T.r}: ____________`);
  hline(x, L, y - 8, R, '#111', 1.2); y += 14;
  const ins = lines(o.instructions);
  if (ins.length) { x.font = `700 11.5px ${F}`; x.fillText(T.i, L, y); y += 17; for (const t of ins) { x.font = `500 11.5px ${F}`; for (const l of wrap(x, '• ' + t, R - L)) { x.fillText(l, L, y); y += 16; } } hline(x, L, y - 4, R, '#111', 0.8); y += 20; }
  let n = 0; const gap = Number(o.gap) || 0; x.font = `500 ${fs}px ${F}`; const ind = L + Math.max(28, x.measureText(o.prefix === 'Q' ? `Q${many}.` : `${many}.`).width + 8);
  for (const q of qs) {
    if (q.sec !== undefined) { need(70 + lh * 4); y += 6; y = centre(x, q.sec, y, fs + 2, 700, F, '#111', R - L) + lh * 1.2; continue; }
    n++; x.font = `500 ${fs}px ${F}`; x.fillStyle = '#111';
    const no = o.prefix === 'Q' ? `Q${n}.` : `${n}.`, l = wrap(x, q.q!, R - 48 - ind); need(Math.min(200, l.length * lh + (q.opts.length ? lh * 2 : 0)));
    l.forEach((t, i) => { need(lh); x.font = `500 ${fs}px ${F}`; x.fillStyle = '#111'; if (!i) { x.fillText(no, L, y); if (q.marks) { x.textAlign = 'right'; x.fillText(`[${q.marks}]`, R, y); x.textAlign = 'left'; } } x.fillText(t, ind, y); y += lh; });
    if (q.opts.length) {
      const room = R - 48 - ind, widest = Math.max(...q.opts.map((t) => x.measureText(t.t).width)), one = q.opts.some((p) => p.part || p.marks), c = one ? 1 : widest < room / 4 - 10 ? 4 : widest < room / 2 - 10 ? 2 : 1;
      const mark = (m?: string) => { if (m) { x.textAlign = 'right'; x.fillText(`[${m}]`, R, y); x.textAlign = 'left'; } };
      for (let i = 0; i < q.opts.length; i += c) {
        if (c > 1) { need(lh); x.font = `500 ${fs}px ${F}`; x.fillStyle = '#111'; q.opts.slice(i, i + c).forEach((t, j) => x.fillText(t.t, ind + (j * room) / c, y)); y += lh; }
        else { x.font = `500 ${fs}px ${F}`; wrap(x, q.opts[i].t, room).forEach((t, j) => { need(lh); x.font = `500 ${fs}px ${F}`; x.fillStyle = '#111'; x.fillText(t, ind, y); if (!j) mark(q.opts[i].marks); y += lh; }); if (one) for (let g = 0; g < gap; g++) { need(24); y += 10; hline(x, ind, y, R, '#aaa'); y += 14; } }
      }
    } else for (let i = 0; i < gap; i++) { need(24); y += 10; hline(x, ind, y, R, '#aaa'); y += 14; }
    y += fs * 0.7;
  }
  if (o.end) { need(40); y += 14; centre(x, o.end, y, fs, 600, F, '#333', R - L); }
  pages.forEach((p, i) => { p.font = `500 9px ${F}`; p.fillStyle = '#555'; p.textAlign = 'right'; p.fillText(`Page ${i + 1} of ${pages.length}`, R, H - 17); p.textAlign = 'left'; });
  return toPdf(pages);
}

/* ---------- pages drawn as PDF shapes: small files, sharp print ---------- */
async function setup() {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib(); const doc = await PDFDocument.create();
  return { doc, rgb, font: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold), site: await urlLine(doc) };
}
const line = (p: PDFPage, a: number, b: number, c: number, d: number, color: RGB, thickness = 0.6) => p.drawLine({ start: { x: a, y: b }, end: { x: c, y: d }, color, thickness });
const mid = (p: PDFPage, t: string, x: number, y: number, size: number, font: PDFFont, color: RGB) => p.drawText(t, { x: x - font.widthOfTextAtSize(t, size) / 2, y, size, font, color });

async function jee(o: Opts) {
  const { doc, rgb, font, bold, site } = await setup(), p = doc.addPage([W, H]), t = rgb(0.1, 0.1, 0.1), ink = o.colour === 'black' ? rgb(0.2, 0.2, 0.2) : rgb(0.78, 0.16, 0.36);
  const old = o.pattern === '90', num = old ? 10 : 5, per = 20 + num, M = 28, cw = (W - 2 * M) / 3;
  const subs = o.order === 'pcm' ? ['Physics', 'Chemistry', 'Mathematics'] : ['Mathematics', 'Physics', 'Chemistry'], own = (o.names || '').split(',').map((s) => s.trim()).filter(Boolean), lab = o.labels === 'abcd' ? 'ABCD' : '1234';
  if (own.length) subs.splice(0, Math.min(3, own.length), ...own.slice(0, 3));
  await put(p, o.heading || 'JEE MAIN PRACTICE ANSWER SHEET', W / 2, H - 42, 15, bold, t, W - 80, 'center');
  mid(p, `${per * 3} questions: 20 MCQ + ${num} number answers in each subject`, W / 2, H - 56, 9, font, t);
  [['Name', M, 250], ['Test', 300, 250]].forEach(([l, x, w]) => { p.drawText(l as string, { x: x as number, y: H - 84, size: 9.5, font: bold, color: t }); line(p, (x as number) + 34, H - 86, (x as number) + (w as number), H - 86, ink); });
  [['Date', M, 160], ['Start', 215, 160], ['End', 402, 165]].forEach(([l, x, w]) => { p.drawText(l as string, { x: x as number, y: H - 106, size: 9.5, font: bold, color: t }); line(p, (x as number) + 34, H - 108, (x as number) + (w as number), H - 108, ink); });
  const top = H - 122, rh = old ? 15.6 : 18, nh = old ? 19.5 : 25, body = 20 * rh + num * nh + 58;
  for (const [c, s] of subs.entries()) {
    const x = M + c * cw; p.drawRectangle({ x: x + 2, y: top - body, width: cw - 4, height: body, borderColor: ink, borderWidth: 0.8 });
    await put(p, s, x + cw / 2, top - 15, 11, bold, t, cw - 16, 'center');
    const y0 = top - 24, n = (i: number, y: number) => { const q = String(c * per + i + 1); p.drawText(q, { x: x + 32 - bold.widthOfTextAtSize(q, 9), y: y - 3, size: 9, font: bold, color: t }); };
    for (let i = 0; i < 20; i++) { const y = y0 - i * rh - rh / 2; n(i, y); for (let k = 0; k < 4; k++) { const cx = x + 56 + k * 30; p.drawCircle({ x: cx, y, size: rh * 0.38, borderColor: ink, borderWidth: 0.8 }); mid(p, lab[k], cx, y - 2.8, 8, font, ink); } }
    const y1 = y0 - 20 * rh - 6; line(p, x + 2, y1, x + cw - 2, y1, ink); mid(p, old ? 'Number answers (any 5)' : 'Number answers', x + cw / 2, y1 - 13, 8.5, bold, t);
    for (let i = 0; i < num; i++) { const y = y1 - 20 - i * nh - nh / 2; n(20 + i, y); for (let k = 0; k < 6; k++) p.drawRectangle({ x: x + 44 + k * 20, y: y - nh * 0.4, width: 19, height: nh * 0.8, borderColor: ink, borderWidth: 0.7 }); }
  }
  const y = top - body - 14, cols = ['Score', 'Right', 'Wrong', 'Left', 'Marks'], w = (W - 2 * M - 4) / 5, h = Math.min(18, (y - 46) / 5);
  cols.forEach((s, i) => mid(p, s, M + 2 + (i + 0.5) * w, y - h + 5, 9, bold, t));
  for (const [r, s] of subs.concat('Total').entries()) await put(p, s, M + 8, y - (r + 2) * h + 5, 9, r === 3 ? bold : font, t, w - 10);
  for (let r = 0; r <= 5; r++) line(p, M + 2, y - r * h, W - M - 2, y - r * h, ink); for (let i = 0; i <= 5; i++) line(p, M + 2 + i * w, y, M + 2 + i * w, y - 5 * h, ink);
  p.drawText('MCQ: +4 for right, -1 for wrong. For number answers, follow the marking rule in your test paper.', { x: M + 2, y: 28, size: 8, font, color: t });
  site(p, W / 2, 14);
  return doc.save();
}

async function upsc(o: Opts) {
  const { doc, rgb, font, bold, site } = await setup(), t = rgb(0.1, 0.1, 0.1), g = rgb(0.7, 0.74, 0.8), m = rgb(0.45, 0.45, 0.45), L = 62, R = W - 40, ruled = o.lines !== 'no';
  type Pg = { head: string; no: string; part: string; last: boolean }; const pages: Pg[] = [];
  const add = (no: string, head: string, n: number) => { for (let i = 0; i < n; i++) pages.push({ no, head, part: n > 1 ? `${i + 1} of ${n}` : '', last: i === n - 1 }); };
  const copies = Math.min(20, Number(o.copies) || 5);
  if (o.mode === 'full') for (let q = 1; q <= 20; q++) add(String(q), q <= 10 ? '10 marks - 150 words' : '15 marks - 250 words', q <= 10 ? 2 : 3);
  else if (o.mode === 'essay') { add('Essay 1', '125 marks - word limit as in the paper', 6); add('Essay 2', '125 marks - word limit as in the paper', 6); }
  else if (o.mode === 'own') for (let i = 0; i < copies; i++) add('', o.own || '', Math.min(12, Math.max(1, Math.round(Number(o.pp) || 2))));
  else for (let i = 0; i < copies; i++) o.mode === '15' ? add('', '15 marks - 250 words', 3) : add('', '10 marks - 150 words', 2);
  if (o.mode === 'full' || o.mode === 'essay') {
    const p = doc.addPage([W, H]); p.drawRectangle({ x: 30, y: 34, width: W - 60, height: H - 68, borderColor: t, borderWidth: 1.2 });
    mid(p, 'MAINS PRACTICE ANSWER BOOKLET', W / 2, H - 92, 19, bold, t); mid(p, o.mode === 'full' ? 'General Studies: 20 questions, 250 marks, 3 hours' : 'Essay: 2 essays, 250 marks, 3 hours', W / 2, H - 114, 11.5, font, t);
    ['Name', 'Paper', 'Test number', 'Date', 'Start time', 'End time'].forEach((l, i) => { const y = H - 165 - i * 34; p.drawText(l, { x: 62, y, size: 11.5, font: bold, color: t }); line(p, 150, y - 3, W - 62, y - 3, t); });
    p.drawText('Marks', { x: 62, y: 440, size: 11.5, font: bold, color: t });
    const n = o.mode === 'full' ? 20 : 2, cw = (W - 124) / 10;
    for (let i = 0; i < n; i++) { const x = 62 + (i % 10) * cw, y = 390 - Math.floor(i / 10) * 54; p.drawRectangle({ x, y, width: cw, height: 36, borderColor: t, borderWidth: 0.6 }); line(p, x, y + 20, x + cw, y + 20, t); mid(p, String(i + 1), x + cw / 2, y + 25, 8.5, bold, t); }
    p.drawText('Total:', { x: 62, y: 290, size: 12, font: bold, color: t }); line(p, 104, 288, 200, 288, t);
    p.drawText('Check after writing', { x: 62, y: 240, size: 11.5, font: bold, color: t });
    ['Did I answer every part of the question?', 'Is there a short introduction and conclusion?', 'Did I add facts, examples or a diagram?', 'Did I keep to the word limit and time?'].forEach((s, i) => { p.drawRectangle({ x: 62, y: 214 - i * 24, width: 11, height: 11, borderColor: t, borderWidth: 0.8 }); p.drawText(s, { x: 82, y: 216 - i * 24, size: 10.5, font, color: t }); });
    mid(p, 'Practice booklet. This is not an official UPSC answer booklet.', W / 2, 62, 9, font, t); site(p, W / 2, 46);
  }
  const gap = (Number(o.spacing) || 9) * 2.8346, sides = o.sides !== 'no';
  for (const [i, q] of pages.entries()) {
    const p = doc.addPage([W, H]);
    p.drawText('Q. No.', { x: L, y: H - 38, size: 9, font: bold, color: t }); if (q.no) p.drawText(q.no, { x: L + 34, y: H - 38, size: 11, font: bold, color: t }); else line(p, L + 34, H - 40, L + 84, H - 40, t);
    await put(p, q.head, (L + R) / 2, H - 38, 9, font, m, 280, 'center'); if (o.heading) await put(p, o.heading, W / 2, H - 20, 9, bold, m, W - 100, 'center'); const s = q.part ? `Page ${q.part}` : ''; p.drawText(s, { x: R - font.widthOfTextAtSize(s, 9), y: H - 38, size: 9, font, color: m });
    line(p, 24, H - 48, W - 24, H - 48, t, 0.8); if (sides) { line(p, L - 8, 32, L - 8, H - 48, t, 0.8); line(p, R + 8, 32, R + 8, H - 48, t, 0.8); }
    const bottom = q.last ? 62 : 36; if (ruled) for (let y = H - 48 - gap; y >= bottom; y -= gap) line(p, L, y, R, y, g, 0.5);
    if (q.last) p.drawText('Time taken: ________ min      Words: ________      Marks: ________', { x: L, y: 42, size: 9.5, font, color: t });
    site(p, W / 2, 17); const n = String(i + 1); p.drawText(n, { x: R - font.widthOfTextAtSize(n, 8), y: 17, size: 8, font, color: m });
  }
  return doc.save();
}

/** A problem the student can fix: its text is shown under the preview. */
export class Hint extends Error {}
type Ch = { n: number; name: string };
type Subject = { name: string; list: Ch[] };
/** Chapters to use: the exam list or the student's own, minus finished ones, plus extra topics. */
export function subjectsFor(o: Opts): Subject[] {
  let subs: Subject[] = [];
  if (o.exam === 'own') {
    for (const l of lines(o.mine)) { if (l.startsWith('#') || !subs.length) { subs.push({ name: l.startsWith('#') ? l.replace(/^#+\s*/, '') : 'My subject', list: [] }); if (l.startsWith('#')) continue; } const s = subs[subs.length - 1]; s.list.push({ n: s.list.length + 1, name: l.replace(/^\d+[.)]\s+/, '') }); }
    subs = subs.filter((s) => s.list.length).slice(0, 8);
    if (!subs.length) subs = [{ name: 'My subject', list: [{ n: 1, name: 'Type your chapters in the box' }] }];
  } else subs = syllabus[o.exam === 'jee' ? 'jee' : 'neet'].map(([name, u]) => ({ name, list: u.map((c, i) => ({ n: i + 1, name: c })) }));
  const find = (t: string) => { const k = t.trim().toLowerCase().replace(/^maths?$/, subs.some((s) => /^mathematics/i.test(s.name)) ? 'mathematics' : 'math'); return k ? subs.find((s) => s.name.toLowerCase().startsWith(k) || k.startsWith(s.name.toLowerCase())) : undefined; };
  for (const l of lines(o.skip)) {
    // "Physics: 1-5, 9", "Physics 1 2 3" and "Paper 1: 1–2" all work.
    const m = l.replace(/\s*[–—]\s*|\s+-\s+/g, '-').match(/^(.+):\s*([\d\s,-]+)$/) ?? l.replace(/\s*[–—]\s*|\s+-\s+/g, '-').match(/^(\D+?)\s+([\d\s,-]+)$/), s = m && find(m[1]); if (!s) continue;
    const gone = new Set<number>(); for (const r of m![2].split(/[\s,]+/).filter(Boolean)) { const [a, b] = r.split('-').map((v) => parseInt(v, 10)); for (let n = a; n <= (b || a) && n < 500; n++) gone.add(n); }
    s.list = s.list.filter((c) => !gone.has(c.n));
  }
  for (const l of lines(o.extra)) { const at = l.indexOf(':'), s = at > 0 ? find(l.slice(0, at)) : undefined; const to = s ?? subs[0]; to.list.push({ n: Math.max(0, ...to.list.map((c) => c.n)) + 1, name: s ? l.slice(at + 1).trim() : l }); }
  const left = subs.filter((s) => s.list.length); if (!left.length) throw new Hint('All chapters are marked as done. Leave at least one in the list.');
  return left;
}
async function tracker(o: Opts) {
  if (o.sheet === 'plan') return plan(o); if (o.sheet === 'mock') return mock(o); if (o.sheet === 'mistake') return mistakes(o);
  const kit = await setup(), { doc, font, bold, site } = kit, c = inks(kit, o), M = 28, n0 = 24, per = 36;
  const own = (o.cols || '').split(',').map((v) => v.trim()).filter(Boolean).slice(0, 8), cols = own.length ? own : ['Theory', 'Questions', 'Old papers', 'Revision 1', 'Revision 2', 'Revision 3'];
  const cw = Math.min(56, 300 / cols.length), nameW = W - 2 * M - n0 - cols.length * cw;
  for (const { name, list } of subjectsFor(o)) {
    const all: Partial<Ch>[] = [...list, ...(o.empty === '0' ? [] : Array.from({ length: Number(o.empty) || 3 }, () => ({})))];
    for (let s = 0; s < all.length; s += per) {
      const units = all.slice(s, s + per), p = doc.addPage([W, H]), rh = Math.min(30, (H - 170) / (units.length + 1)), top = H - 78;
      await put(p, `${o.heading || examName(o) + ' tracker'}: ${name}`, M, H - 46, 17, bold, c.hue, W - 2 * M);
      p.drawText('Tick a box when you finish it. Target date: ________________', { x: M, y: H - 64, size: 9.5, font, color: c.t });
      p.drawRectangle({ x: M, y: top - rh, width: W - 2 * M, height: rh, color: c.hue }); p.drawText('Chapter', { x: M + n0 + 4, y: top - rh / 2 - 3, size: 9, font: bold, color: c.w });
      for (const [i, h] of cols.entries()) await put(p, h, M + n0 + nameW + (i + 0.5) * cw, top - rh / 2 - 3, 8, bold, c.w, cw - 3, 'center');
      for (const [i, u] of units.entries()) {
        const y = top - (i + 2) * rh, cy = y + rh / 2; if (i % 2) p.drawRectangle({ x: M, y, width: W - 2 * M, height: rh, color: c.soft });
        if (u.n) { mid(p, String(u.n), M + n0 / 2, cy - 3, 8.5, font, c.t); await put(p, u.name!, M + n0 + 4, cy - 3, 9.5, font, c.t, nameW - 8); }
        cols.forEach((_, k) => p.drawRectangle({ x: M + n0 + nameW + (k + 0.5) * cw - 5.5, y: cy - 5.5, width: 11, height: 11, borderColor: c.g, borderWidth: 0.9, color: c.w })); line(p, M, y, W - M, y, c.g, 0.4);
      }
      p.drawText(`Done: ______ of ${list.length}        Weak chapters: ________________________________________`, { x: M, y: top - (units.length + 1) * rh - 24, size: 9.5, font, color: c.t });
      site(p, W / 2, 17);
    }
  }
  return doc.save();
}
type Kit = Awaited<ReturnType<typeof setup>>;
const inks = ({ rgb }: Kit, o: Opts) => { const bw = o.colour === 'black'; return { t: rgb(0.1, 0.1, 0.1), g: rgb(0.6, 0.6, 0.65), w: rgb(1, 1, 1), hue: bw ? rgb(0.25, 0.25, 0.25) : rgb(0.14, 0.25, 0.56), soft: bw ? rgb(0.95, 0.95, 0.95) : rgb(0.94, 0.96, 1), warm: bw ? rgb(0.88, 0.88, 0.88) : rgb(1, 0.95, 0.82) }; };
function fold(t: string, font: PDFFont, size: number, max: number) { const out: string[] = []; let cur = ''; for (const w of t.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && measure(n, font, size) > max) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
/** Text folded into a cell; the size drops until it fits. */
async function box(p: PDFPage, t: string, x: number, top: number, w: number, h: number, font: PDFFont, color: RGB, size = 9) {
  let s = size, L = fold(t, font, s, w - 8); while (s > 5 && (L.length * s * 1.2 > h - 5 || L.some((l) => measure(l, font, s) > w - 8))) { s -= 0.25; L = fold(t, font, s, w - 8); }
  for (const [i, l] of L.entries()) await put(p, l, x + 4, top - h / 2 + (L.length * s * 1.2) / 2 - s * 0.95 - i * s * 1.2, s, font, color, w - 8);
}
const examName = (o: Opts) => (o.exam === 'jee' ? 'JEE Main' : o.exam === 'own' ? 'My exam' : 'NEET');

/** What to do on each day. Mock tests come every `every` days; the last fifth of the days is quick revision of everything. */
export function dayPlan(subs: Subject[], days: number, every = 7): { mock?: boolean; quick?: boolean; cells: string[] }[] {
  type Row = { mock?: boolean; quick?: boolean; cells: string[] };
  const first = days - Math.round(days / 5), out: Row[] = [], again = ['Questions', 'Old papers', 'Short notes', 'Revision'];
  for (let d = 1; d <= days; d++) out.push(every && (d % every === 0 || d === days) ? { mock: true, cells: [] } : { quick: d > first, cells: [] });
  for (const quick of [false, true]) {
    const mine = out.filter((r) => !r.mock && r.quick === quick), n = mine.length;
    for (const { list } of subs) {
      let seen = -1, run = 0;
      mine.forEach((r, i) => {
        // More chapters than days: a few each day. More days than chapters: a new chapter, then practice on it.
        const a = Math.floor((i * list.length) / n), b = Math.max(a + 1, Math.floor(((i + 1) * list.length) / n)), part = list.slice(a, b);
        if (quick) { r.cells.push(a === seen ? 'Revise weak chapters' : part.length > 1 ? `Revise: chapters ${part[0].n} to ${part[part.length - 1].n}` : `Revise: chapter\u00a0${part[0].n}`); seen = a; return; }
        if (a === seen) { r.cells.push(`${again[run++ % 4]}: chapter\u00a0${list[a].n}`); return; }
        seen = a; run = 0; r.cells.push((list.length > n ? part : [list[a]]).map((c) => `${c.n}. ${c.name}`).join(' + '));
      });
    }
  }
  return out;
}
async function plan(o: Opts) {
  const kit = await setup(), { doc, font, bold, site } = kit, c = inks(kit, o), all = subjectsFor(o).slice(0, 6), days = Math.round(Math.min(365, Math.max(7, Number(o.count || o.days || 60) || 7))), M = 28, per = 16, K = all.length;
  const rows = dayPlan(all, days, o.every === '0' ? 0 : Number(o.every) || 7), subs = all.map((s) => s.name), cw = [58, ...subs.map(() => 441 / K), 40], start = /^\d{4}-\d\d-\d\d$/.test(o.start || '') ? new Date(o.start + 'T00:00') : null;
  const xs = cw.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [M]);
  for (let s = 0; s < rows.length; s += per) {
    const p = doc.addPage([W, H]), part = rows.slice(s, s + per), rh = 43.5, top = H - 72;
    await put(p, `${o.heading || examName(o)}: ${days}-day plan`, M, H - 46, 17, bold, c.hue, W - 2 * M); p.drawText('Chapter numbers are the same as in our chapter tracker. Tick the box when the day is done.', { x: M, y: H - 61, size: 8.5, font, color: c.t });
    p.drawRectangle({ x: M, y: top - 20, width: W - 2 * M, height: 20, color: c.hue }); for (const [i, h] of ['Day', ...subs, 'Done'].entries()) await put(p, h, (xs[i] + xs[i + 1]) / 2, top - 14, 9.5, bold, c.w, cw[i] - 4, 'center');
    for (const [i, r] of part.entries()) {
      const y = top - 20 - i * rh; if (r.mock || r.quick) p.drawRectangle({ x: M, y: y - rh, width: W - 2 * M, height: rh, color: r.mock ? c.warm : c.soft });
      const d = s + i, date = start ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';
      mid(p, `Day ${d + 1}`, (xs[0] + xs[1]) / 2, y - (date ? 19 : 25), 9.5, bold, c.t); if (date) mid(p, date, (xs[0] + xs[1]) / 2, y - 32, 8.5, font, c.t);
      if (r.mock) mid(p, 'Full mock test. Check mistakes. Revise weak chapters.', (xs[1] + xs[K + 1]) / 2, y - 25, 10, bold, c.t); else for (const [k, t] of r.cells.entries()) await box(p, t, xs[k + 1], y, cw[k + 1], rh, font, c.t);
      p.drawRectangle({ x: xs[K + 1] + 13, y: y - rh / 2 - 7, width: 14, height: 14, borderColor: c.t, borderWidth: 0.9, color: c.w }); line(p, M, y - rh, W - M, y - rh, c.g, 0.5);
      xs.forEach((x, k) => { if (!r.mock || k < 2 || k > K) line(p, x, y, x, y - rh, c.g, 0.5); });
    }
    site(p, W / 2, 17);
  }
  return doc.save();
}
async function mock(o: Opts) {
  const kit = await setup(), { doc, font, bold, site } = kit, c = inks(kit, o), subs = subjectsFor(o).slice(0, 6).map((s) => s.name), M = 34, w = W - 2 * M;
  const why = lines(o.reasons).slice(0, 8), table = async (p: PDFPage, top: number, first: number, heads: string[], rows: string[], rh: number) => {
    const cw = (w - first) / heads.length; p.drawRectangle({ x: M, y: top - rh, width: w, height: rh, color: c.hue }); for (const [i, h] of heads.entries()) await put(p, h, M + first + (i + 0.5) * cw, top - rh / 2 - 3.2, 9.5, bold, c.w, cw - 6, 'center');
    for (const [i, r] of rows.entries()) await put(p, r, M + 6, top - (i + 1.5) * rh - 3, 9.5, r === 'Total' ? bold : font, c.t, first - 10);
    for (let i = 1; i <= rows.length + 1; i++) line(p, M, top - i * rh, M + w, top - i * rh, c.g); [M, ...heads.map((_, i) => M + first + i * cw), M + w].forEach((x) => line(p, x, top, x, top - (rows.length + 1) * rh, c.g)); return top - (rows.length + 1) * rh;
  };
  for (let n = 0; n < Math.min(20, Number(o.copies) || 5); n++) {
    const p = doc.addPage([W, H]); await put(p, `${o.heading || examName(o)}: mock test analysis`, M, H - 50, 17, bold, c.hue, w);
    p.drawText('Test name: ______________________    Date: ______________    Total marks: ___________', { x: M, y: H - 76, size: 10, font, color: c.t });
    const h = (t: string, y: number) => p.drawText(t, { x: M, y, size: 11.5, font: bold, color: c.t });
    h('1. My score', H - 106); const rh = 24 - Math.max(0, subs.length - 3 + why.length - 6) * 0.8; let y = await table(p, H - 114, 100, ['Right', 'Wrong', 'Left', 'Marks', 'Time (min)'], [...subs, 'Total'], rh);
    h('2. Why did I lose marks? (write how many questions)', y - 28); y = await table(p, y - 36, 190, subs, why.length ? why : ['Did not know the topic', 'Knew it, but forgot', 'Calculation mistake', 'Read the question wrong', 'A guess went wrong', 'No time left'], rh);
    h('3. Chapters to revise before the next test', y - 28); for (let i = 0; i < 5; i++) { p.drawText(`${i + 1}.`, { x: M, y: y - 52 - i * 25, size: 10, font, color: c.t }); line(p, M + 16, y - 54 - i * 25, M + w, y - 54 - i * 25, c.g); } y -= 165;
    h('4. One thing I will change next time', y - 18); line(p, M, y - 44, M + w, y - 44, c.g); line(p, M, y - 68, M + w, y - 68, c.g); site(p, W / 2, 17);
  }
  return doc.save();
}
async function mistakes(o: Opts) {
  const kit = await setup(), { doc, font, bold, site } = kit, c = inks(kit, o), M = 28, cw = [44, 62, 118, 126, 145, 44], xs = cw.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [M]), rh = 52, top = H - 74, n = 13;
  for (let k = 0; k < Math.min(20, Number(o.copies) || 5); k++) {
    const p = doc.addPage([W, H]); await put(p, `${o.heading || examName(o)}: mistake notebook`, M, H - 46, 17, bold, c.hue, W - 2 * M); p.drawText('Write each mistake once. Read this page before every test.', { x: M, y: H - 61, size: 9, font, color: c.t });
    p.drawRectangle({ x: M, y: top - 20, width: xs[6] - M, height: 20, color: c.hue }); ['Date', 'Subject', 'Chapter, question', 'What went wrong', 'The right way', 'Revised'].forEach((h, i) => mid(p, h, (xs[i] + xs[i + 1]) / 2, top - 14, 9, bold, c.w));
    for (let i = 0; i < n; i++) { const y = top - 20 - i * rh; line(p, M, y - rh, xs[6], y - rh, c.g); p.drawRectangle({ x: xs[5] + 15, y: y - rh / 2 - 7, width: 14, height: 14, borderColor: c.t, borderWidth: 0.9 }); }
    xs.forEach((x) => line(p, x, top, x, top - 20 - n * rh, c.g)); site(p, W / 2, 17);
  }
  return doc.save();
}
export const makers2 = { project, jee, upsc, tracker, timetable, question };
