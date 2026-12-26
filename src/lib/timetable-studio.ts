/** Study timetable: what is on it, and how it is drawn. The same drawing is used on screen and in the PDF. */
import { getPdfLib, canvasToBytes, pdfBlob } from './pdf-runtime';
import { urlLine } from './pdf-url-line';

export const PW = 841.89, PH = 595.28;
/** [strong, tint, dark text on the tint] */
export const COLOURS: [string, string, string][] = [
  ['#3257d6', '#e8edfd', '#1d3690'], ['#c8452f', '#fdebe6', '#87291a'], ['#1f7a4d', '#e2f4ea', '#125233'], ['#9a6400', '#fdf0d0', '#664200'], ['#7442c0', '#f0e9fb', '#4c2787'],
  ['#0d7480', '#ddf2f5', '#084c54'], ['#b5337a', '#fce6f1', '#7a1d50'], ['#5d6b12', '#eff3d6', '#3f490a'], ['#8a4b22', '#f7e8dd', '#5d3114'], ['#475569', '#e9edf2', '#2f3a49'],
];
const PLAIN: [string, string, string] = ['#6b6860', '#f1efea', '#45423c'];
export const THEMES = [['cards', 'Soft cards'], ['bold', 'Bold blocks'], ['classic', 'Classic'], ['ink', 'Photocopy']] as const;
export type Theme = (typeof THEMES)[number][0];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export type Subject = { name: string; c: number };
export type Row = { id: number; t: string; fixed?: boolean };
export type State = { plan: string; len: number; subs: Subject[]; hard: string; title: string; goal: string; days: number; sunday: string; theme: Theme; shift: number; rows: Row[]; edits: Record<string, string> };

const PLANS: Record<string, [number, number, string][]> = {
  after: [[960, 1110, 'Break / play'], [1140, 1230, 'Dinner'], [1260, 1350, '']],
  both: [[300, 420, 'School / college'], [1020, 1200, 'Dinner'], [1260, 1350, '']],
  full: [[360, 480, 'Breakfast'], [540, 780, 'Lunch and rest'], [840, 1020, 'Break / play'], [1080, 1200, 'Dinner'], [1260, 1350, '']],
};
const clock = (t: number) => `${((t / 60 + 11) | 0) % 12 + 1}:${String(t % 60).padStart(2, '0')}`;
export function makeRows(plan: string, len: number): Row[] {
  const rows: Row[] = []; let id = 1;
  for (const [a, b, after] of PLANS[plan] ?? PLANS.after) {
    for (let t = a; t + len <= b; t += len + 10) { const e = t + len; rows.push({ id: id++, t: `${clock(t)} – ${clock(e)} ${e < 720 ? 'am' : 'pm'}` }); }
    if (after) rows.push({ id: id++, t: after, fixed: true });
  }
  return rows;
}
export const PRESETS: [string, string[]][] = [
  ['Class 9–10', ['Maths', 'Science', 'Social Science', 'English', 'Hindi']], ['PCM / JEE', ['Maths', 'Physics', 'Chemistry', 'English']], ['PCB / NEET', ['Physics', 'Chemistry', 'Biology', 'English']],
  ['Commerce', ['Accountancy', 'Economics', 'Business Studies', 'Maths', 'English']], ['Humanities', ['History', 'Political Science', 'Geography', 'Economics', 'English']],
];
export const toSubs = (names: string[]): Subject[] => names.map((name, c) => ({ name, c: c % COLOURS.length }));
export const fresh = (): State => ({ plan: 'after', len: 60, subs: toSubs(PRESETS[0][1]), hard: 'Maths', title: 'My study timetable', goal: '', days: 7, sunday: 'test', theme: 'cards', shift: 0, rows: makeRows('after', 60), edits: {} });

const study = (s: State) => s.rows.filter((r) => !r.fixed);
/** What is written in one box: the student's own choice, or the automatic plan. */
export function cellText(s: State, row: Row, d: number): string {
  const own = s.edits[`${row.id}-${d}`]; if (own !== undefined) return own;
  const list = study(s), k = list.indexOf(row), sun = d === 6 ? s.sunday : 'study';
  if (sun === 'off') return k ? '' : 'Rest day';
  if (sun === 'test' && !k) return 'Weekly test'; if (sun === 'test' && k % 2) return 'Revision';
  if (!s.subs.length) return '';
  const hard = s.subs.some((q) => q.name === s.hard) ? s.hard : ''; if (hard && !k) return hard;
  const pool = s.subs.filter((q) => q.name !== hard), p = pool.length ? pool : s.subs, each = Math.max(1, list.length - (hard ? 1 : 0)), j = d * each + (hard ? k - 1 : k) + s.shift;
  return p[(each % p.length ? j : j + d) % p.length].name;
}
/** Study slots each subject gets in the week. */
export const slots = (s: State): [Subject, number][] => { const all = study(s).flatMap((r) => Array.from({ length: s.days }, (_, d) => cellText(s, r, d))); return s.subs.map((q) => [q, all.filter((t) => t === q.name).length]); };

export type Hit = { x: number; y: number; w: number; h: number; row: Row; d: number }; // d = -1 is the time label
/** Where every box sits on the page, in PDF points. */
export function layout(s: State) {
  const M = 32, bold = s.theme === 'bold', top = bold ? 104 : 96, head = 24, left = 104, bottom = PH - 36, gap = s.theme === 'classic' || s.theme === 'ink' ? 0 : 5;
  const n = Math.max(1, study(s).length), f = s.rows.length - study(s).length, room = bottom - top - head, fh = Math.min(26, room / (n + f)), rh = Math.min(104, (room - f * fh) / n), cw = (PW - 2 * M - left) / s.days;
  const hits: Hit[] = []; let y = top + head;
  for (const row of s.rows) {
    const h = row.fixed ? fh : rh;
    hits.push({ x: M, y, w: row.fixed ? PW - 2 * M : left - 6, h, row, d: -1 });
    if (!row.fixed) for (let d = 0; d < s.days; d++) hits.push({ x: M + left + d * cw + gap / 2, y: y + gap / 2, w: cw - gap, h: h - gap, row, d });
    y += h;
  }
  return { M, top, head, left, cw, hits, end: y };
}
type Ctx = CanvasRenderingContext2D;
const SANS = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif', SERIF = '"Source Serif 4 Variable","Noto Serif Devanagari","Nirmala UI",Georgia,serif';
function wrap(x: Ctx, t: string, max: number) { const out: string[] = []; let cur = ''; for (const w of t.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
/** Text inside a box, on up to `most` lines, as large as fits. */
function fit(x: Ctx, t: string, cx: number, cy: number, max: number, h: number, size: number, weight: number, fam = SANS, align: CanvasTextAlign = 'center', most = 2) {
  if (!t) return; let s = size, L = [t];
  for (; s > 5; s -= 0.5) { x.font = `${weight} ${s}px ${fam}`; L = wrap(x, t, max); if (L.length <= most && L.length * s * 1.2 <= h && L.every((l) => x.measureText(l).width <= max)) break; }
  x.textAlign = align; L.slice(0, most).forEach((l, i, a) => x.fillText(l, cx, cy + s * 0.35 + (i - (a.length - 1) / 2) * s * 1.2, max)); x.textAlign = 'left';
}
const card = (x: Ctx, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, Math.min(r, h / 2)); };
export function draw(x: Ctx, s: State, site = true) {
  const { M, top, head, left, cw, hits, end } = layout(s), th = s.theme, ink = '#1c1a17', colour = new Map(s.subs.map((q) => [q.name, COLOURS[q.c]]));
  x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH);
  if (th === 'bold') { x.fillStyle = '#1c1a17'; x.fillRect(0, 0, PW, 84); }
  const tx = th === 'classic' ? PW / 2 : M, al = th === 'classic' ? 'center' : 'left', fam = th === 'classic' ? SERIF : SANS, wide = PW - 2 * M;
  x.fillStyle = th === 'bold' ? '#fff' : ink; fit(x, s.title || 'My study timetable', tx, s.goal ? 40 : 50, wide, 36, 28, 800, fam, al, 1);
  if (s.goal) { x.fillStyle = th === 'bold' ? '#ffd76a' : '#5b564d'; fit(x, s.goal, tx, 67, wide, 18, 13, 600, fam, al, 1); }
  for (let d = 0; d < s.days; d++) { x.fillStyle = d === 6 && th !== 'ink' ? '#c8452f' : ink; fit(x, DAYS[d], M + left + (d + 0.5) * cw, top + head / 2 - 2, cw - 6, head, th === 'classic' ? 12.5 : 11.5, 700, fam, 'center', 1); }
  for (const b of hits) {
    if (b.row.fixed) {
      if (th === 'classic' || th === 'ink') { if (th === 'classic') { x.fillStyle = '#f4f2ed'; x.fillRect(b.x, b.y, b.w, b.h); } }
      else { x.fillStyle = '#f6f4ef'; card(x, M + left + 2.5, b.y + 3, wide - left - 5, b.h - 6, 8); x.fill(); }
      x.fillStyle = '#5b564d'; fit(x, b.row.t, th === 'classic' || th === 'ink' ? PW / 2 : M + left + (wide - left) / 2, b.y + b.h / 2, 420, b.h, 10, 600, SANS, 'center', 1); continue;
    }
    if (b.d < 0) { x.fillStyle = '#3d3932'; fit(x, b.row.t, b.x + (th === 'classic' || th === 'ink' ? 8 : 0), b.y + b.h / 2, b.w - 8, b.h, 11, 700, SANS, 'left'); continue; }
    const t = cellText(s, b.row, b.d), [strong, tint, dark] = colour.get(t) ?? PLAIN, big = Math.min(14, b.h * 0.36), cy = b.y + b.h / 2, mx = b.x + b.w / 2;
    if (th === 'cards') {
      if (!t) { x.strokeStyle = '#ddd8ce'; x.lineWidth = 0.8; card(x, b.x, b.y, b.w, b.h, 7); x.stroke(); continue; }
      x.save(); card(x, b.x, b.y, b.w, b.h, 7); x.clip(); x.fillStyle = tint; x.fillRect(b.x, b.y, b.w, b.h); x.fillStyle = strong; x.fillRect(b.x, b.y, 4, b.h); x.restore();
      x.fillStyle = dark; fit(x, t, mx + 2, cy, b.w - 16, b.h - 6, big, 700);
    } else if (th === 'bold') { x.fillStyle = t ? strong : '#f1efea'; card(x, b.x, b.y, b.w, b.h, 9); x.fill(); x.fillStyle = '#fff'; fit(x, t, mx, cy, b.w - 12, b.h - 6, big, 700); }
    else { x.fillStyle = th === 'ink' ? '#000' : dark; fit(x, t, mx, cy, b.w - 10, b.h - 6, big, th === 'ink' ? 700 : 600, fam); }
  }
  if (th === 'classic' || th === 'ink') {
    x.strokeStyle = th === 'ink' ? '#000' : '#cfc9bd'; x.lineWidth = th === 'ink' ? 0.9 : 0.6; const line = (a: number, b: number, c: number, d: number) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    line(M, top, PW - M, top); for (const b of hits) if (b.d < 0) line(M, b.y, PW - M, b.y); line(M, end, PW - M, end); line(M, top, M, end); line(PW - M, top, PW - M, end);
    line(M + left, top, M + left, top + head); for (let d = 1; d < s.days; d++) line(M + left + d * cw, top, M + left + d * cw, top + head);
    for (const b of hits) if (b.d >= 0) { const at = M + left + b.d * cw; line(at, b.y, at, b.y + b.h); }
  }
  if (site) { x.fillStyle = '#444'; fit(x, 'www.padhlebeta.live', PW / 2, PH - 17, 200, 12, 8, 700, 'Arial,sans-serif'); }
}
export async function toPdf(s: State): Promise<Blob> {
  const S = 300 / 72, c = document.createElement('canvas'); c.width = Math.round(PW * S); c.height = Math.round(PH * S);
  const x = c.getContext('2d')!; x.scale(S, S); draw(x, s, false);
  const { PDFDocument } = await getPdfLib(), doc = await PDFDocument.create(), p = doc.addPage([PW, PH]);
  p.drawImage(await doc.embedPng(await canvasToBytes(c, 'image/png')), { x: 0, y: 0, width: PW, height: PH }); c.width = 0;
  (await urlLine(doc))(p, PW / 2, 17);
  return pdfBlob(await doc.save());
}
