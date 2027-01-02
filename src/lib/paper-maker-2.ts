/** Second set of printable sheets: project file pages, JEE Main sheet, UPSC sheet, syllabus tracker, timetable, question paper. */
import { getPdfLib } from './pdf-runtime';
import { urlLine } from './pdf-url-line';
import { put, measure, loadLogo, drawLogo, tap, taps, embedCanvas } from './sheet-text';
import { cover, inside, pal, txt, fold as wrap, SANS as F, SERIF as SF, type Ctx } from './page-designs';
import { syllabus } from '~/data/syllabus-units';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

type Opts = Record<string, string>;
const W = 595.28, H = 841.89;
/** Pages drawn on a canvas, so Hindi and other scripts work. Each is drawn, saved and freed before the next, so long papers do not fill the phone's memory. */
export type Draw = (x: Ctx) => void | Promise<void>;
export async function toPdf(pages: Draw[], o: Opts, urlY = 0) {
  const { PDFDocument } = await getPdfLib(), doc = await PDFDocument.create(), site = await urlLine(doc), S = Number(o._scale) || 300 / 72;
  for (const [i, f] of pages.entries()) {
    const c = document.createElement('canvas'); c.width = Math.round(W * S); c.height = Math.round(H * S); const x = c.getContext('2d')!; x.scale(S, S); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1b1b1b';
    taps.page = i; await f(x); const p = doc.addPage([W, H]); (await embedCanvas(doc, c)).draw(p, W, H); c.width = 0; if (urlY) site(p, W / 2, urlY);
  }
  return doc.save();
}
const hline = (x: Ctx, a: number, y: number, b: number, c = '#999', w = 0.7) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); };
const lines = (t?: string) => (t ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

async function project(o: Opts) {
  const hi = o.lang === 'hi', which = o.parts || 'all', v = (k: string, n: number) => o[k] || '_'.repeat(n);
  const T = hi
    ? { cover: 'परियोजना कार्य', cert: 'प्रमाण पत्र', ack: 'आभार', idx: 'अनुक्रमणिका', bib: 'संदर्भ सूची', t: 'शिक्षक के हस्ताक्षर', e: 'परीक्षक के हस्ताक्षर', p: 'प्रधानाचार्य के हस्ताक्षर', date: 'दिनांक', name: 'नाम', cls: 'कक्षा', head: ['क्र.', 'विषय', 'पृष्ठ', 'दिनांक', 'हस्ताक्षर'],
        c: `प्रमाणित किया जाता है कि ${v('name', 26)} (कक्षा ${v('cls', 8)}, रोल नंबर ${v('roll', 8)}) ने सत्र ${v('session', 10)} में ${v('subject', 16)} विषय के अंतर्गत "${v('topic', 34)}" पर परियोजना कार्य ${v('teacher', 24)} के मार्गदर्शन में सफलतापूर्वक पूरा किया है।`,
        a: [`${v('teacher', 24)} के प्रति हार्दिक आभार, जिनके मार्गदर्शन से "${v('topic', 34)}" पर यह परियोजना पूरी हो सकी।`, `प्रधानाचार्य और ${v('school', 34)} को भी धन्यवाद, जहाँ इस कार्य के लिए अवसर और सुविधाएँ मिलीं।`, 'माता-पिता और मित्रों के सहयोग के लिए भी धन्यवाद।'] }
    : { cover: 'Project File', cert: 'Certificate', ack: 'Acknowledgement', idx: 'Index', bib: 'Bibliography', t: 'Teacher', e: 'Examiner', p: 'Principal', date: 'Date', name: 'Name', cls: 'Class', head: ['No.', 'Topic', 'Page', 'Date', 'Sign'],
        c: `This is to certify that ${v('name', 26)} of class ${v('cls', 8)}, roll number ${v('roll', 8)}, has successfully completed the project "${v('topic', 34)}" in ${v('subject', 16)} during the session ${v('session', 10)}, under the guidance of ${v('teacher', 24)}.`,
        a: [`I would like to thank my teacher, ${v('teacher', 24)}, for guiding me through my project on "${v('topic', 34)}".`, `I also thank our principal and ${v('school', 34)} for giving me the chance and the facilities to do this work.`, 'I am grateful to my parents and friends for their help and support while I was working on it.'] };
  /** Paragraphs that shrink together when the student's own wording is long. */
  const para = (x: Ctx, ts: string[], L: number, R: number, y: number, bottom: number, fam: string) => {
    let s = 18, P: string[][] = []; for (; s > 7; s -= 0.5) { x.font = `500 ${s}px ${fam}`; P = ts.map((t) => wrap(x, t, R - L)); if (y + P.reduce((a, l) => a + l.length * s * 1.85 + 10, 0) <= bottom) break; }
    x.fillStyle = '#1b1b1b'; for (const l of P) { for (const t of l) { if (y > bottom + 6) return; x.fillText(t, L, y + s * 0.8); y += s * 1.85; } y += 10; }
  };
  const pages: Draw[] = [], is = (k: string) => which === 'all' || which === k;
  if (is('front')) pages.push((x) => cover(x, o, o.heading || T.cover));
  if (is('cert')) pages.push(async (x) => {
    const { L, R, top, bottom, serif } = await inside(x, o, T.cert), own = lines(o.certText), names = (o.signs || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4), who = names.length ? names : [T.t, T.e, T.p], w = (R - L - (who.length - 1) * 22) / who.length;
    tap('certText', L, top, R - L, 300); para(x, own.length ? own : [T.c], L, R, top + 10, bottom - 170, serif ? SF : F); x.fillStyle = '#1b1b1b'; x.font = `600 13px ${F}`; x.fillText(`${T.date}: ______________`, L, bottom - 128);
    tap('signs', L, bottom - 74, R - L, 50); who.forEach((l, i) => { const a = L + i * (w + 22); hline(x, a, bottom - 46, a + w, '#333', 0.9); txt(x, '', l, { x: a, y: bottom - 40, w, h: 28, size: 12, align: 'center' }); });
  });
  if (is('ack')) pages.push(async (x) => {
    const { L, R, top, bottom, serif } = await inside(x, o, T.ack), own = lines(o.ackText); tap('ackText', L, top, R - L, 330); para(x, own.length ? own : T.a, L, R, top + 10, bottom - 90, serif ? SF : F);
    txt(x, 'name', `${T.name}: ${v('name', 26)}`, { x: L, y: bottom - 66, w: R - L, h: 22, size: 14, most: 1 }); txt(x, 'cls', `${T.cls}: ${v('cls', 12)}`, { x: L, y: bottom - 38, w: R - L, h: 22, size: 14, most: 1 });
  });
  if (is('idx')) {
    const items = lines(o.topics), rows = 16;
    for (let s = 0; s < Math.max(1, Math.ceil(items.length / rows)); s++) pages.push(async (x) => {
      const { L, R, top, bottom, deep, tint } = await inside(x, o, T.idx), W2 = R - L, w = [0, 36, W2 - 176, W2 - 126, W2 - 62, W2], y0 = top - 8, rh = Math.min(33, (bottom - y0) / (rows + 1)); tap('topics', L, y0 + rh, W2, rh * rows);
      x.fillStyle = tint; x.fillRect(L, y0, W2, rh); T.head.forEach((h, i) => txt(x, '', h, { x: L + w[i] + 3, y: y0, w: w[i + 1] - w[i] - 6, h: rh, size: 11.5, weight: 800, color: deep, align: i === 1 ? 'left' : 'center', va: 'mid', most: 1 }));
      for (let r = 0; r <= rows + 1; r++) hline(x, L, y0 + r * rh, R, r < 2 ? deep : '#bdb7ab', r < 2 ? 1 : 0.6); x.strokeStyle = '#bdb7ab'; x.lineWidth = 0.6; for (const a of w) { x.beginPath(); x.moveTo(L + a, y0); x.lineTo(L + a, y0 + rh * (rows + 1)); x.stroke(); }
      for (let r = 0; r < rows; r++) { const y = y0 + rh * (r + 1); txt(x, '', String(s * rows + r + 1), { x: L, y, w: 36, h: rh, size: 11.5, align: 'center', va: 'mid', color: '#6b665d' }); txt(x, '', items[s * rows + r] ?? '', { x: L + 42, y: y + 2, w: w[2] - 48, h: rh - 4, size: 13, va: 'mid' }); }
    });
  }
  if (is('bib')) {
    // Sources are measured first, so a long list goes on to more pages.
    const src = lines(o.sources), m = document.createElement('canvas').getContext('2d')!, sets: { n: number; l: string[] }[][] = [[]]; let used = 0; m.font = `500 14px ${F}`;
    src.forEach((t, n) => { const l = wrap(m, t, 410), h = l.length * 21 + 12; if (used + h > 500 && used) { sets.push([]); used = 0; } used += h; sets[sets.length - 1].push({ n, l }); });
    for (const set of sets) pages.push(async (x) => {
      const { L, R, top, bottom } = await inside(x, o, T.bib); let y = top + 12; tap('sources', L, top - 6, R - L, bottom - top); x.font = `500 14px ${F}`; x.fillStyle = '#1b1b1b';
      if (src.length) for (const { n, l } of set) { x.fillText(`${n + 1}.`, L, y); for (const t of l) { x.fillText(t, L + 28, y, R - L - 28); y += 21; } y += 12; }
      else for (let i = 0; y < bottom - 6; i++, y += 38) { x.fillText(`${i + 1}.`, L, y); hline(x, L + 28, y + 3, R, '#999', 0.7); }
    });
  }
  return toPdf(pages, o);
}

type Opt = { t: string; marks?: string; part?: boolean; right?: boolean };
export type Q = { sec?: string; q?: string; marks?: string; opts: Opt[] };
const UP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', n: 'ⁿ' };
/** x^2, 10^-3, H_2O, sqrt(x), >= and -> as they are written in a book. */
export const maths = (t: string) => t.replace(/\^\(?([-+]?[\dn]+[-+]?)\)?/g, (_, v) => [...v].map((c) => UP[c] ?? c).join('')).replace(/([A-Za-z)\]])_(\d+)/g, (_, a, v) => a + [...v].map((c) => String.fromCharCode(0x2080 + Number(c))).join('')).replace(/\bsqrt\s*(?=\(|\d)/gi, '√').replace(/->/g, '→').replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/!=/g, '≠');
const MARKS = /\s*(?:\[\s*((?:\d+(?:\.\d+)?|\d*½)(?:\s*\+\s*(?:\d+(?:\.\d+)?|\d*½))*)\s*(?:marks?|m|अंक)?\s*\]|\(\s*(\d+(?:\.\d+)?|\d*½)\s*(?:marks?|m|अंक)\s*\))\s*$/i;
const value = (t?: string) => (t ?? '').split('+').reduce((a, v) => a + (v.includes('½') ? 0.5 + Number(v.replace('½', '').trim() || 0) : Number(v) || 0), 0);
/** Marks of a question: its own, or the sum of its parts. */
export const marksOf = (q: Q) => (q.marks ? value(q.marks) : q.opts.reduce((a, p) => a + value(p.marks), 0));
export function parseQuestions(text: string): Q[] {
  const out: Q[] = [], LET = 'abcde', HI = ['क', 'ख', 'ग', 'घ', 'ङ'];
  const cut = (l: string) => { const m = l.match(MARKS); return { t: m ? l.slice(0, m.index) : l, marks: m ? (m[1] ?? m[2]) : undefined }; };
  // The page font turns "(c)" and "(r)" into copyright signs: an invisible joiner keeps the letters.
  const safe = (t: string) => maths(t).replace(/\((c|r)\)/gi, '(\u200c$1)');
  for (const l of lines(text)) {
    if (l.startsWith('#')) { out.push({ sec: safe(l.replace(/^#+\s*/, '')), opts: [] }); continue; }
    const last = out[out.length - 1], at = last?.opts.filter((p) => !p.part).length ?? 0;
    if (last?.q) {
      const m = l.match(/^\(?([a-e]|[कखगघङ])\s*\)\s*(\S.*)$/i) ?? l.match(/^([a-e]|[कखगघङ])\.\s+(\S.*)$/i), c = m?.[1].toLowerCase() ?? '';
      // "A. Lincoln was..." is a question: with a dot, the letter must be the next one in order.
      if (m && (/^\(?.\s*\)/.test(l) || c === LET[at] || c === HI[at])) { const right = /\s\*$/.test(m[2]), { t, marks } = cut(m[2].replace(/\s\*$/, '')); last.opts.push({ t: safe(`${c}) ${t}`), marks, right }); continue; }
      const n = l.match(/^\(?(i{1,3}|iv|v|vi{1,3}|ix|x)\)\s*(\S.*)$/i);
      if (n) { const { t, marks } = cut(n[2]); last.opts.push({ t: safe(`${n[1].toLowerCase()}) ${t}`), marks, part: true }); continue; }
    }
    const { t, marks } = cut(l);
    out.push({ q: safe(t.replace(/^(?:Q(?:uestion)?\.?\s*)?\(?\d+\s*[.):](?:\s+|(?=[^\d\s]))/i, '')), marks, opts: [] });
  }
  return out;
}
/** The same order every time for one set, so a paper printed again still matches its answer key. */
function mix<T>(list: T[], seed: number): T[] { const a = [...list]; let n = seed * 7919 + 17; for (let i = a.length - 1; i > 0; i--) { n = (n * 1103515245 + 12345) % 2147483648; const j = Math.floor((n / 2147483648) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
type Item = Q & { id: number };
/** Set A keeps the typed order. Other sets shuffle questions inside each section, and options. "All of these" stays last. */
export function makeSet(qs: Item[], set: number): Item[] {
  if (!set) return qs; const out: Item[] = []; let group: Item[] = [];
  const flush = () => { out.push(...mix(group, set + 1)); group = []; };
  for (const q of qs) { if (q.sec !== undefined) { flush(); out.push(q); continue; }
    const free = q.opts.length > 1 && !q.opts.some((p) => p.part || p.marks), letters = q.opts.map((p) => p.t.split(') ')[0]), body = q.opts.map((p) => ({ ...p, t: p.t.slice(p.t.indexOf(') ') + 2) })), last = body.filter((p) => /\b(all|none|both|neither)\b.*(above|these|of them|and)|उपरोक्त|इनमें से/i.test(p.t)), rest = body.filter((p) => !last.includes(p));
    group.push(free ? { ...q, opts: [...mix(rest, set * 31 + q.id), ...last].map((p, i) => ({ ...p, t: `${letters[i]}) ${p.t}` })) } : q); }
  flush(); return out;
}
async function question(o: Opts) {
  const L = 46, R = W - 46, fs = o.size === 'big' ? 14 : 12, lh = fs * 1.5, all: Item[] = parseQuestions(o.questions || '').map((q, id) => ({ ...q, id })), sets = Math.min(4, Number(o.sets) || 1), hi = o.lang === 'hi', gap = Number(o.gap) || 0;
  const T = hi ? { c: 'कक्षा', t: 'समय', s: 'विषय', m: 'पूर्णांक', n: 'नाम', r: 'रोल नंबर', i: 'निर्देश', set: 'सेट', key: 'उत्तर कुंजी' } : { c: 'Class', t: 'Time', s: 'Subject', m: 'Maximum marks', n: 'Name', r: 'Roll number', i: 'Instructions', set: 'SET', key: 'Answer key' };
  const total = all.reduce((s, q) => s + marksOf(q), 0), many = all.filter((q) => q.sec === undefined).length, logo = await loadLogo(o.logo), m = document.createElement('canvas').getContext('2d')!, out: Draw[] = [];
  const pics: Record<string, HTMLImageElement> = {}; try { for (const [k, src] of Object.entries(JSON.parse(o.pics || '{}') as Record<string, string>)) { const i = await loadLogo(src); if (i) pics[k] = i; } } catch { /* no pictures */ }
  const serif = o.style === 'classic', fam = serif ? SF : F, deep = o.style === 'modern' ? '#1d3a8f' : '#111';
  for (let set = 0; set < sets; set++) {
    // Lay the paper out first as a list of drawing steps for each page, then draw page by page.
    const pages: ((x: Ctx) => void)[][] = [[]]; let y = 50; const add = (f: (x: Ctx) => void) => { pages[pages.length - 1].push(f); }, need = (n: number) => { if (y + n > H - 48) { pages.push([]); y = 52; } };
    const say = (t: string, x0: number, w = 500, size = fs, align: CanvasTextAlign = 'left', c = '#111') => { const at = y; add((x) => { x.font = `${w} ${size}px ${fam}`; x.fillStyle = c; x.textAlign = align; x.fillText(t, x0, at); x.textAlign = 'left'; }); };
    if (logo) { add((x) => drawLogo(x, logo, W / 2, 26, 54)); y = 92; } else y = 30;
    const block = (name: string, t: string, size: number, w: number, h: number) => { const at = y; add((x) => { txt(x, name, t, { x: L + 60, y: at, w: R - L - 120, h, size, weight: w, fam, align: 'center', va: 'mid', color: name === 'school' ? deep : '#111' }); }); y += h; };
    block('school', o.school || '', 21, 800, o.school ? 46 : 14); block('exam', o.exam || '', 14, 700, o.exam ? 34 : 12); if (sets > 1) { const at = o.school || logo ? 32 : 24; add((x) => { x.strokeStyle = '#111'; x.lineWidth = 1.2; x.strokeRect(R - 62, at, 62, 26); txt(x, '', `${T.set} ${'ABCD'[set]}`, { x: R - 60, y: at, w: 58, h: 26, size: 13, weight: 800, align: 'center', va: 'mid', most: 1 }); }); }
    y += 6; const pair = (n1: string, a: string, n2: string, b: string) => { const at = y; add((x) => { txt(x, n1, a, { x: L, y: at, w: 290, h: 20, size: 12, weight: 600, fam, va: 'mid', most: 1 }); txt(x, n2, b, { x: R - 200, y: at, w: 200, h: 20, size: 12, weight: 600, fam, va: 'mid', align: 'right', most: 1 }); }); y += 21; };
    pair('cls', `${T.c}: ${o.cls || '__________'}`, 'time', `${T.t}: ${o.time || '__________'}`); pair('subject', `${T.s}: ${o.subject || '__________'}`, 'max', `${T.m}: ${o.max || total || '______'}`); if (o.nameline !== 'no') pair('', `${T.n}: ______________________________`, '', `${T.r}: ____________`);
    { const at = y + 5; add((x) => hline(x, L, at, R, deep, 1.4)); } y += 24;
    const ins = lines(o.instructions); if (ins.length) { say(T.i, L, 700, 11.5); y += 17; for (const t of ins) { m.font = `500 11.5px ${fam}`; for (const l of wrap(m, '• ' + t, R - L)) { say(l, L, 500, 11.5); y += 16; } } const at = y - 5; add((x) => hline(x, L, at, R, '#111', 0.6)); y += 18; }
    m.font = `700 ${fs}px ${fam}`; const pre = o.prefix === 'Q' ? 'Q' : '', ind = L + Math.max(28, m.measureText(`${pre}${many}.`).width + 9), room = R - 46 - ind, font = () => { m.font = `500 ${fs}px ${fam}`; }; let n = 0;
    const blank = (k: number) => { for (let i = 0; i < k; i++) { need(24); y += 10; const at = y; add((x) => hline(x, ind, at, R, '#b5b0a6', 0.6)); y += 14; } }, mark = (t?: string) => { if (t) say(`[${t}]`, R, 600, fs, 'right'); };
    for (const q of makeSet(all, set)) {
      if (q.sec !== undefined) { need(64 + lh * 3); y += 4; const at = y - fs, id = q.id; add((x) => { if (o.style === 'modern') { x.fillStyle = '#e9eefc'; x.beginPath(); x.roundRect(L, at - 5, R - L, 27, 6); x.fill(); } txt(x, `q${id}`, q.sec!, { x: L + 10, y: at - 5, w: R - L - 20, h: 27, size: fs + 1.5, weight: 800, fam, color: deep, align: 'center', va: 'mid' }); }); y += lh * 2; continue; }
      n++; font(); const l = wrap(m, q.q!.replace(/\s*\{pic:\w+\}/g, ''), room), pic = pics[q.q!.match(/\{pic:(\w+)\}/)?.[1] ?? ''], ph = pic ? Math.min(150, (pic.naturalHeight * Math.min(260, room)) / pic.naturalWidth, pic.naturalHeight) : 0;
      need(Math.min(300, l.length * lh + ph + (q.opts.length ? lh * 2 : 0))); const from = y - fs, page = pages.length;
      l.forEach((t, i) => { need(lh); if (!i) { say(`${pre}${n}.`, L, 700); mark(q.marks); } say(t, ind); y += lh; }); if (!l.length) { say(`${pre}${n}.`, L, 700); y += lh; }
      if (pic) { need(ph + 8); const at = y - fs * 0.6, pw = (pic.naturalWidth * ph) / pic.naturalHeight; add((x) => x.drawImage(pic, ind, at, pw, ph)); y += ph + 8; }
      if (q.opts.length) {
        font(); const widest = Math.max(...q.opts.map((t) => m.measureText(t.t).width)), one = q.opts.some((p) => p.part || p.marks), c = one ? 1 : widest < room / 4 - 10 ? 4 : widest < room / 2 - 10 ? 2 : 1;
        for (let i = 0; i < q.opts.length; i += c) { if (c > 1) { need(lh); q.opts.slice(i, i + c).forEach((t, j) => say(t.t, ind + (j * room) / c)); y += lh; } else { font(); wrap(m, q.opts[i].t, room).forEach((t, j) => { need(lh); say(t, ind); if (!j) mark(q.opts[i].marks); y += lh; }); if (one) blank(gap); } }
      } else blank(gap);
      { const h = pages.length === page ? y - from : H - 48 - from, id = q.id; pages[page - 1].push(() => tap(`q${id}`, L - 6, from - 3, R - L + 12, h - fs * 0.2)); } y += fs * 0.7;
    }
    if (o.end) { need(40); y += 14; const at = y; add((x) => { txt(x, 'end', o.end, { x: L, y: at - 12, w: R - L, h: 20, size: fs, weight: 700, fam, align: 'center', most: 1 }); }); }
    pages.forEach((steps, i) => out.push((x) => { steps.forEach((f) => f(x)); x.font = `500 9px ${F}`; x.fillStyle = '#555'; x.textAlign = 'right'; x.fillText(`${sets > 1 ? `${T.set} ${'ABCD'[set]} · ` : ''}Page ${i + 1} of ${pages.length}`, R, H - 26); x.textAlign = 'left'; }));
  }
  const answers = Array.from({ length: sets }, (_, s) => makeSet(all, s).filter((q) => q.sec === undefined).map((q) => q.opts.find((p) => p.right)?.t.split(')')[0] ?? ''));
  if (o.key === 'yes' && answers[0].some(Boolean)) {
    // One row for each question, one column for each set, in up to four blocks.
    const rows = 36, w = 40 + sets * 44, cols = Math.max(1, Math.floor((R - L + 14) / (w + 14))), per = rows * cols;
    for (let s = 0; s < answers[0].length; s += per) out.push((x) => {
      txt(x, '', `${T.key}${o.exam ? ': ' + o.exam : ''}`, { x: L, y: 34, w: R - L, h: 34, size: 20, weight: 800, fam, color: deep, va: 'mid', most: 1 });
      for (let c = 0; c < cols; c++) { const a = L + c * (w + 14), first = s + c * rows; if (first >= answers[0].length) break; const k = Math.min(rows, answers[0].length - first);
        x.fillStyle = '#ece9e2'; x.fillRect(a, 84, w, 20); if (sets > 1) answers.forEach((_, i) => txt(x, '', 'ABCD'[i], { x: a + 40 + i * 44, y: 84, w: 44, h: 20, size: 11, weight: 800, align: 'center', va: 'mid' }));
        for (let r = 0; r < k; r++) { const yy = 104 + r * 18.6; txt(x, '', String(first + r + 1), { x: a, y: yy, w: 40, h: 18.6, size: 10.5, align: 'center', va: 'mid', color: '#555' }); answers.forEach((v, i) => txt(x, '', v[first + r] || '-', { x: a + 40 + i * 44, y: yy, w: 44, h: 18.6, size: 11.5, weight: 800, align: 'center', va: 'mid' })); hline(x, a, yy + 18.6, a + w, '#cfc9bd', 0.6); } }
    });
  }
  return toPdf(out, o, 17);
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
  tap('heading', 60, 22, W - 120, 26); tap('names', M, 122, W - 2 * M, 20); mid(p, `${per * 3} questions: 20 MCQ + ${num} number answers in each subject`, W / 2, H - 56, 9, font, t);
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
  p.drawText('MCQ: +4 for right, -1 for wrong. For number answers, follow the marking rule in your test paper.', { x: M + 2, y: 34, size: 8, font, color: t });
  site(p, W / 2, 20);
  return doc.save();
}

async function upsc(o: Opts) {
  const { doc, rgb, font, bold, site } = await setup(), t = rgb(0.1, 0.1, 0.1), g = rgb(0.7, 0.74, 0.8), m = rgb(0.45, 0.45, 0.45), L = 62, R = W - 40, ruled = o.lines !== 'no';
  type Pg = { head: string; no: string; part: string; last: boolean }; const pages: Pg[] = [];
  const add = (no: string, head: string, n: number) => { for (let i = 0; i < n; i++) pages.push({ no, head, part: n > 1 ? `${i + 1} of ${n}` : '', last: i === n - 1 }); };
  const asks = lines(o.asks).slice(0, 20), copies = ['10', '15', 'own'].includes(o.mode || '10') && asks.length ? asks.length : Math.min(20, Number(o.copies) || 5);
  if (o.mode === 'full') for (let q = 1; q <= 20; q++) add(String(q), q <= 10 ? '10 marks - 150 words' : '15 marks - 250 words', q <= 10 ? 2 : 3);
  else if (o.mode === 'ethics') { for (let q = 1; q <= 13; q++) add(`${Math.ceil(q / 2)}${q === 13 ? '' : q % 2 ? 'a' : 'b'}`, '10 marks - 150 words', 2); for (let q = 1; q <= 6; q++) add(String(q + 7), 'Case study: 20 marks - 250 words', 4); }
  else if (o.mode === 'essay') { add('Essay 1', '125 marks - word limit as in the paper', 6); add('Essay 2', '125 marks - word limit as in the paper', 6); }
  else if (o.mode === 'own') for (let i = 0; i < copies; i++) add('', o.own || '', Math.min(12, Math.max(1, Math.round(Number(o.pp) || 2))));
  else for (let i = 0; i < copies; i++) o.mode === '15' ? add('', '15 marks - 250 words', 3) : add('', '10 marks - 150 words', 2);
  if (['full', 'essay', 'ethics'].includes(o.mode)) {
    const p = doc.addPage([W, H]); p.drawRectangle({ x: 30, y: 34, width: W - 60, height: H - 68, borderColor: t, borderWidth: 1.2 });
    mid(p, 'MAINS PRACTICE ANSWER BOOKLET', W / 2, H - 92, 19, bold, t); mid(p, o.mode === 'full' ? 'General Studies: 20 questions, 250 marks, 3 hours' : o.mode === 'ethics' ? 'GS 4 Ethics: 13 short answers and 6 case studies, 250 marks, 3 hours' : 'Essay: 2 essays, 250 marks, 3 hours', W / 2, H - 114, 11.5, font, t);
    ['Name', 'Paper', 'Test number', 'Date', 'Start time', 'End time'].forEach((l, i) => { const y = H - 165 - i * 34; p.drawText(l, { x: 62, y, size: 11.5, font: bold, color: t }); line(p, 150, y - 3, W - 62, y - 3, t); });
    p.drawText('Marks', { x: 62, y: 440, size: 11.5, font: bold, color: t });
    const n = o.mode === 'full' ? 20 : o.mode === 'ethics' ? 19 : 2, cw = (W - 124) / 10;
    for (let i = 0; i < n; i++) { const x = 62 + (i % 10) * cw, y = 390 - Math.floor(i / 10) * 54; p.drawRectangle({ x, y, width: cw, height: 36, borderColor: t, borderWidth: 0.6 }); line(p, x, y + 20, x + cw, y + 20, t); mid(p, o.mode === 'ethics' ? (i < 13 ? pages.filter((q) => q.last)[i].no : String(i - 5)) : String(i + 1), x + cw / 2, y + 25, 8.5, bold, t); }
    p.drawText('Total:', { x: 62, y: 290, size: 12, font: bold, color: t }); line(p, 104, 288, 200, 288, t);
    p.drawText('Check after writing', { x: 62, y: 240, size: 11.5, font: bold, color: t });
    ['Did I answer every part of the question?', 'Is there a short introduction and conclusion?', 'Did I add facts, examples or a diagram?', 'Did I keep to the word limit and time?'].forEach((s, i) => { p.drawRectangle({ x: 62, y: 214 - i * 24, width: 11, height: 11, borderColor: t, borderWidth: 0.8 }); p.drawText(s, { x: 82, y: 216 - i * 24, size: 10.5, font, color: t }); });
    mid(p, 'Practice booklet. This is not an official UPSC answer booklet.', W / 2, 62, 9, font, t); site(p, W / 2, 46);
  }
  const gap = (Number(o.spacing) || 9) * 2.8346, sides = o.sides !== 'no';
  let nth = -1;
  for (const [i, q] of pages.entries()) {
    const p = doc.addPage([W, H]), start = !i || pages[i - 1].last; if (start) nth++; const ask = start ? asks[nth] : '';
    p.drawText('Q. No.', { x: L, y: H - 38, size: 9, font: bold, color: t }); if (q.no) p.drawText(q.no, { x: L + 34, y: H - 38, size: 11, font: bold, color: t }); else line(p, L + 34, H - 40, L + 84, H - 40, t);
    await put(p, q.head, (L + R) / 2, H - 38, 9, font, m, 280, 'center'); if (o.heading) await put(p, o.heading, W / 2, H - 24, 9, bold, m, W - 100, 'center'); if (!i) { taps.page = doc.getPageCount() - 1; tap('heading', 90, 12, W - 180, 18); if (o.mode === 'own') tap('own', 190, 32, W - 380, 16); taps.page = 0; } const s = q.part ? `Page ${q.part}` : ''; p.drawText(s, { x: R - font.widthOfTextAtSize(s, 9), y: H - 38, size: 9, font, color: m });
    line(p, 24, H - 48, W - 24, H - 48, t, 0.8); if (sides) { line(p, L - 8, 32, L - 8, H - 48, t, 0.8); line(p, R + 8, 32, R + 8, H - 48, t, 0.8); }
    const bottom = q.last ? 62 : 36; let top = H - 48;
    if (ask) { const rows: string[] = []; let cur = ''; for (const w of ask.split(/\s+/)) { const n = cur ? `${cur} ${w}` : w; if (cur && measure(n, bold, 11) > R - L) { rows.push(cur); cur = w; } else cur = n; } rows.push(cur); for (const [k, r] of rows.slice(0, 8).entries()) await put(p, r, L, top - 17 - k * 15, 11, bold, t, R - L); top -= 12 + Math.min(8, rows.length) * 15; line(p, L, top, R, top, t, 0.6); }
    if (ruled) for (let y = top - gap; y >= bottom; y -= gap) line(p, L, y, R, y, g, 0.5);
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
      const units = all.slice(s, s + per), p = doc.addPage([W, H]), rh = Math.min(30, (H - 160) / (units.length + 1)), top = H - 78;
      await put(p, `${o.heading || examName(o) + ' tracker'}: ${name}`, M, H - 46, 17, bold, c.hue, W - 2 * M);
      p.drawText('Tick a box when you finish it. Target date: ________________', { x: M, y: H - 64, size: 9.5, font, color: c.t });
      p.drawRectangle({ x: M, y: top - rh, width: W - 2 * M, height: rh, color: c.hue }); p.drawText('Chapter', { x: M + n0 + 4, y: top - rh / 2 - 3, size: 9, font: bold, color: c.w });
      for (const [i, h] of cols.entries()) await put(p, h, M + n0 + nameW + (i + 0.5) * cw, top - rh / 2 - 3, 8, bold, c.w, cw - 3, 'center');
      for (const [i, u] of units.entries()) {
        const y = top - (i + 2) * rh, cy = y + rh / 2; if (i % 2) p.drawRectangle({ x: M, y: y + 0.3, width: W - 2 * M, height: rh - 0.6, color: c.soft });
        if (u.n) { mid(p, String(u.n), M + n0 / 2, cy - 3, 8.5, font, c.t); if (measure(u.name!, font, 9.5) > nameW - 8) await box(p, u.name!, M + n0, cy + rh / 2, nameW, rh, font, c.t, 8.8); else await put(p, u.name!, M + n0 + 4, cy - 3, 9.5, font, c.t); }
        cols.forEach((_, k) => p.drawRectangle({ x: M + n0 + nameW + (k + 0.5) * cw - 5.5, y: cy - 5.5, width: 11, height: 11, borderColor: c.g, borderWidth: 0.9, color: c.w })); line(p, M, y, W - M, y, c.g, 0.5);
      }
      // A bar to colour in, one block for each tenth of the chapters.
      { const y = top - (units.length + 1) * rh - 30; p.drawText('Colour one block for every 10% you finish', { x: M, y: y + 4, size: 9, font, color: c.t }); for (let k = 0; k < 10; k++) { const a = M + 200 + k * 33.9; p.drawRectangle({ x: a, y: y - 3, width: 31, height: 18, borderColor: c.hue, borderWidth: 0.9 }); mid(p, `${(k + 1) * 10}%`, a + 15.5, y + 3, 7.5, font, c.g); } }
      tap('heading', M, 28, W - 2 * M, 26); tap('cols', M + n0 + nameW, 78, cols.length * cw, rh); tap(o.exam === 'own' ? 'mine' : 'skip', M, 78 + rh, n0 + nameW, units.length * rh); taps.page++;
      site(p, W / 2, 17);
    }
  }
  return doc.save();
}
type Kit = Awaited<ReturnType<typeof setup>>;
const hex = (rgb: Kit['rgb'], h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const inks = ({ rgb }: Kit, o: Opts) => { const bw = o.colour === 'black'; return { t: rgb(0.1, 0.1, 0.1), g: rgb(0.6, 0.6, 0.65), w: rgb(1, 1, 1), hue: bw ? rgb(0.2, 0.2, 0.2) : hex(rgb, pal(o.colour)[0]), soft: bw ? rgb(0.96, 0.96, 0.96) : hex(rgb, pal(o.colour)[2]), warm: bw ? rgb(0.88, 0.88, 0.88) : rgb(1, 0.95, 0.82) }; };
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
      const y = top - 20 - i * rh; if (r.mock || r.quick) p.drawRectangle({ x: M, y: y - rh, width: W - 2 * M, height: rh - 0.4, color: r.mock ? c.warm : c.soft });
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
export const makers2 = { project, jee, upsc, tracker, question };
