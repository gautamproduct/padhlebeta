/** Printable A4 sheets made in the browser: OMR, answer sheets, ruled/graph paper, front pages. */
import { getPdfLib, MM_TO_PT as MM } from './pdf-runtime';
import { urlLine, SITE_TEXT } from './pdf-url-line';
import { put as text1, tap, taps, type Tap } from './sheet-text';
import { cover } from './page-designs';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

import { makers2, toPdf } from './paper-maker-2';
import { makers3 } from './paper-maker-3';
export type PaperKind = 'omr' | 'answer' | 'paper' | 'front' | keyof typeof makers2 | keyof typeof makers3;
export type PaperOpts = Record<string, string>;
const W = 595.28, H = 841.89;

async function setup() {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  const doc = await PDFDocument.create();
  return { doc, rgb, font: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold) };
}
const line = (p: PDFPage, x1: number, y1: number, x2: number, y2: number, color: RGB, thickness = 0.6) => p.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, color, thickness });
const mid = (p: PDFPage, t: string, x: number, y: number, size: number, font: PDFFont, color: RGB) => p.drawText(t, { x: x - font.widthOfTextAtSize(t, size) / 2, y, size, font, color });

async function omr(o: PaperOpts) {
  const { doc, rgb, font, bold } = await setup();
  const total = Math.round(Math.min(200, Math.max(5, Number(o.count || o.questions || 180) || 5))), from = Math.min(9800, Math.max(1, Math.round(Number(o.from) || 1))), opts = o.options === '5' ? 5 : 4;
  const ink = ({ black: rgb(0.2, 0.2, 0.2), blue: rgb(0.16, 0.36, 0.72), green: rgb(0.1, 0.48, 0.3) } as Record<string, RGB>)[o.colour] ?? rgb(0.78, 0.16, 0.36), text = rgb(0.1, 0.1, 0.1);
  // "Reasoning 40, Maths 20" becomes headed sections. They set the total, up to 200 questions.
  const typed = o.parts || (total === 180 && o.subjects === 'nmms' ? 'MAT 90, SAT 90' : '');
  const parts = [...typed.matchAll(/([^,\n]*?)[\s:=-]*(\d+)\s*(?:,|\n|$)/g)].map((m) => [m[1].trim() || 'Section', Number(m[2])] as [string, number]).filter((m) => m[1] > 0);
  // Section names typed without numbers share the questions equally.
  const names = typed.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, total);
  if (names.length && !parts.length) names.forEach((n, i) => parts.push([n, Math.floor(((i + 1) * total) / names.length) - Math.floor((i * total) / names.length)]));
  const neet = !parts.length && total === 180 && o.subjects === 'neet';
  type Row = { head?: string; q?: number }; const flow: Row[] = []; let num = from;
  if (parts.length) for (const [h, n] of parts) { const room = Math.min(n, 200 - (num - from)); if (room < 1) break; flow.push({ head: h }); for (let i = 0; i < room; i++) flow.push({ q: num++ }); }
  else for (let i = 0; i < total; i++) flow.push({ q: num++ });
  const count = num - from;
  const p = doc.addPage([W, H]), M = 28;
  await text1(p, o.heading || 'OMR ANSWER SHEET', W / 2, H - 44, 15, bold, text, W - 80, 'center');
  tap('heading', 60, 22, W - 120, 30); tap('questions', 28, 230, W - 56, H - 260);
  mid(p, `${count} questions - for practice only`, W / 2, H - 57, 8.5, font, text);
  const top = H - 70;
  ['Name', 'Class / Batch', 'Test name', 'Date', 'Signature'].forEach((l, i) => { const y = top - 20 - i * 22; p.drawText(l, { x: M, y, size: 9, font, color: text }); line(p, M + 66, y - 2, 330, y - 2, ink); });
  // Roll number: 8 boxes with a 0-9 bubble column under each.
  const digits = o.digits === '0' ? 0 : Number(o.digits) || 8, dg = digits > 8 ? 19 : 22, rx = W - M - 11 - (digits - 1) * dg;
  if (digits) p.drawText('Roll number', { x: rx - 4, y: top - 8, size: 9, font: bold, color: text });
  for (let c = 0; c < digits; c++) {
    p.drawRectangle({ x: rx + c * dg - 8, y: top - 30, width: 17, height: 15, borderColor: ink, borderWidth: 0.7 });
    for (let d = 0; d < 10; d++) { const y = top - 38 - d * 9.6; p.drawCircle({ x: rx + c * dg, y, size: 4.2, borderColor: ink, borderWidth: 0.6 }); mid(p, String(d), rx + c * dg, y - 1.9, 5.4, font, ink); }
  }
  const cols = 4, y0 = top - 160, colW = (W - 2 * M) / cols;
  // Place rows in 4 columns. A heading never sits alone at the bottom of a column.
  const lay = (rows: number) => { const g: Row[][] = [[], [], [], []]; let c = 0; for (const f of flow) { if (c < 4 && (g[c].length >= rows || (f.head && g[c].length === rows - 1 && rows > 1))) c++; if (c > 3) return null; g[c].push(f); } return g; };
  let rows = Math.ceil(flow.length / cols), grid = lay(rows); while (!grid) grid = lay(++rows);
  const rh = Math.min(30, (y0 - 34) / rows), r = Math.min(7.6, rh * 0.39);
  for (let c = 0; c < cols; c++) {
    const x = M + c * colW, gap = opts === 5 ? 19 : 23;
    p.drawRectangle({ x: x + 2, y: y0 - rows * rh - 4, width: colW - 4, height: rows * rh + 20, borderColor: ink, borderWidth: 0.7 });
    if (neet) mid(p, ['Physics', 'Chemistry', 'Biology', 'Biology'][c], x + colW / 2, y0 + 5, 8.5, bold, text);
    else for (let k = 0; k < opts; k++) mid(p, 'ABCDE'[k], x + 38 + k * gap, y0 + 5, 7.5, bold, text);
    for (let i = 0; i < rows; i++) {
      const f = grid[c][i]; if (!f) break;
      const y = y0 - i * rh - rh / 2, n = String(f.q);
      if (f.head) { await text1(p, f.head, x + colW / 2, y - 3, Math.min(9, rh * 0.75), bold, text, colW - 16, 'center'); continue; }
      p.drawText(n, { x: x + 24 - bold.widthOfTextAtSize(n, 8), y: y - 2.8, size: 8, font: bold, color: text });
      for (let k = 0; k < opts; k++) { const cx = x + 38 + k * gap; p.drawCircle({ x: cx, y, size: r, borderColor: ink, borderWidth: 0.75 }); mid(p, 'ABCDE'[k], cx, y - r * 0.5, r * 1.35, font, ink); }
    }
  }
  p.drawText('Fill the circle fully with a blue or black ball pen. One answer per question.', { x: M, y: 17, size: 7.5, font, color: text });
  p.drawText(SITE_TEXT, { x: W - M - bold.widthOfTextAtSize(SITE_TEXT, 8), y: 17, size: 8, font: bold, color: text });
  return doc.save();
}

async function answer(o: PaperOpts) {
  const { doc, rgb, font, bold } = await setup();
  const pages = Math.round(Math.min(100, Math.max(2, Number(o.count || o.pages || 16) || 2))), t = rgb(0.1, 0.1, 0.1), g = rgb(0.62, 0.68, 0.78), red = rgb(0.85, 0.35, 0.4);
  const gap = (Number(o.spacing) || 8) * MM, L = 25 * MM, R = W - 15 * MM, side = o.margin || 'both', ln = ({ grey: rgb(0.7, 0.7, 0.7), black: rgb(0.35, 0.35, 0.35) } as Record<string, RGB>)[o.colour] ?? g;
  const cover = o.cover !== 'no', site = await urlLine(doc);
  const secs = (o.split === 'sci' ? 'Biology, Chemistry, Physics' : o.split === 'sst' ? 'History, Geography, Political Science, Economics' : o.split === 'own' ? o.secs || '' : '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8).map((s, i) => (o.split === 'own' ? s : `Section ${'ABCD'[i]}: ${s}`));
  if (cover) {
    const p = doc.addPage([W, H]);
    p.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: t, borderWidth: 1.2 });
    await text1(p, o.heading || 'ANSWER BOOK', W / 2, H - 82, 24, bold, t, W - 110, 'center');
    await text1(p, o.sub || (o.cls === 'none' ? 'Exam practice' : `Board exam practice - Class ${o.cls || '10'}`), W / 2, H - 104, 12, font, t, W - 110, 'center');
    tap('heading', 60, 50, W - 120, 36); tap('sub', 80, 90, W - 160, 20); p.drawText('Roll number', { x: 56, y: H - 152, size: 11, font: bold, color: t });
    for (let i = 0; i < 8; i++) p.drawRectangle({ x: 150 + i * 28, y: H - 160, width: 26, height: 26, borderColor: t, borderWidth: 0.8 });
    ['Name', 'Subject', 'Subject code', 'Date', 'Start time', 'End time', 'Sheets used'].forEach((l, i) => { const y = H - 200 - i * 32; p.drawText(l, { x: 56, y, size: 11, font: bold, color: t }); line(p, 150, y - 3, W - 56, y - 3, t); });
    tap('name', 150, 180, W - 206, 24); tap('subject', 150, 212, W - 206, 24); if (o.name) await text1(p, o.name, 155, H - 199, 12, font, t, W - 220); if (o.subject) await text1(p, o.subject, 155, H - 231, 12, font, t, W - 220);
    p.drawText('Marks (for the person checking)', { x: 56, y: 384, size: 11, font: bold, color: t });
    const cw = (W - 112) / 10;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { const x = 56 + c * cw, y = 334 - r * 50; p.drawRectangle({ x, y, width: cw, height: 40, borderColor: t, borderWidth: 0.7 }); line(p, x, y + 26, x + cw, y + 26, t, 0.5); mid(p, String(r * 10 + c + 1), x + cw / 2, y + 30, 8.5, bold, t); }
    p.drawText('Total marks:', { x: 56, y: 140, size: 12, font: bold, color: t }); line(p, 140, 137, 250, 137, t);
    mid(p, 'Practice sheet. This is not an official board answer book.', W / 2, 62, 9, font, t);
    site(p, W / 2, 44, 9);
  }
  const body = o.cover === 'only' ? 0 : pages - (cover ? 1 : 0);
  for (let n = 1; n <= body; n++) {
    const p = doc.addPage([W, H]);
    p.drawText('Q. No.', { x: 12 * MM - 8, y: H - 13 * MM, size: 8, font, color: t });
    const num = `Page ${n + (cover ? 1 : 0)}`; p.drawText(num, { x: R - 5 - font.widthOfTextAtSize(num, 8), y: H - 13 * MM, size: 8, font, color: t });
    for (let y = H - 16 * MM; y >= 12 * MM; y -= gap) line(p, 8 * MM, y, W - 8 * MM, y, ln, 0.5);
    if (side !== 'none') line(p, L, 8 * MM, L, H - 8 * MM, red, 0.8); if (side === 'both') line(p, R, 8 * MM, R, H - 8 * MM, red, 0.8);
    if (n === 1) { taps.page = cover ? 1 : 0; tap('top', 140, 22, W - 280, 20); taps.page = 0; }
    const sec = secs[Math.min(secs.length - 1, Math.floor(((n - 1) * secs.length) / body))], own = [sec, o.top].filter(Boolean).join('   |   ');
    if (own) await text1(p, own, W / 2, H - 13 * MM, sec ? 10 : 8, sec ? bold : font, t, 300, 'center');
    site(p, W / 2, 17);
  }
  return doc.save();
}

async function paper(o: PaperOpts) {
  const { doc, rgb, font } = await setup(), k = o.strength === 'dark' ? 1.7 : o.strength === 'light' ? 0.6 : 1;
  const c = { black: rgb(0.25, 0.25, 0.25), blue: rgb(0.35, 0.55, 0.85), grey: rgb(0.6, 0.6, 0.6), green: rgb(0.35, 0.68, 0.45), orange: rgb(0.92, 0.55, 0.25) }[o.colour] ?? rgb(0.35, 0.55, 0.85);
  const p = doc.addPage([W, H]), type = o.type || 'graph1', red = rgb(0.88, 0.35, 0.4);
  if (type.startsWith('graph')) {
    const step = Number(type.slice(5)) || 1, w = 190, h = 270, x0 = (W - w * MM) / 2, y0 = (H - h * MM) / 2;
    const th = (i: number) => (i % 10 === 0 ? 0.8 : i % 5 === 0 ? (step === 5 ? 0.4 : 0.5) : step === 2 ? 0.3 : 0.2) * k;
    for (let i = 0; i <= w; i += step) line(p, x0 + i * MM, y0, x0 + i * MM, y0 + h * MM, c, th(i));
    for (let i = 0; i <= h; i += step) line(p, x0, y0 + i * MM, x0 + w * MM, y0 + i * MM, c, th(i));
  } else if (type === 'iso') {
    // Vertical lines plus two sets at 30 degrees, cut at the edge of the drawing area.
    const x0 = 10 * MM, x1 = 200 * MM, y0 = 14 * MM, y1 = 283 * MM, s = 5 * MM, dx = s * Math.cos(Math.PI / 6), m = Math.tan(Math.PI / 6);
    for (let x = x0; x <= x1 + 0.1; x += dx) line(p, x, y0, x, y1, c, 0.3 * k);
    for (const d of [m, -m]) for (let b = y0 - Math.ceil((x1 - x0) * m / s) * s; b <= y1 + (x1 - x0) * m; b += s) {
      const at = (y: number) => x0 + (y - b) / d, a = Math.max(x0, Math.min(at(y0), at(y1))), z = Math.min(x1, Math.max(at(y0), at(y1)));
      if (z > a) line(p, a, b + d * (a - x0), z, b + d * (z - x0), c, 0.3 * k);
    }
  } else if (type === 'semilog') {
    const w = 180, h = 264, x0 = (W - w * MM) / 2, y0 = 16 * MM, cyc = Number(o.cycles) || 3, one = (h * MM) / cyc;
    for (let i = 0; i <= w; i += 2) line(p, x0 + i * MM, y0, x0 + i * MM, y0 + h * MM, c, (i % 20 === 0 ? 0.8 : i % 10 === 0 ? 0.5 : 0.2) * k);
    for (let n = 0; n < cyc; n++) for (let v = 1; v < 10; v += v < 5 ? 0.2 : 0.5) { const whole = Math.abs(v - Math.round(v)) < 0.01, y = y0 + (n + Math.log10(v)) * one; line(p, x0, y, x0 + w * MM, y, c, (v < 1.01 ? 0.8 : whole ? 0.5 : 0.2) * k); if (whole) p.drawText(String(Math.round(v)), { x: x0 - 9, y: y - 2.5, size: 7, font, color: rgb(0.3, 0.3, 0.3) }); }
    line(p, x0, y0 + h * MM, x0 + w * MM, y0 + h * MM, c, 0.8 * k);
  } else if (type === 'dot') {
    for (let y = 11; y <= 286; y += 5) for (let x = 10; x <= 200; x += 5) p.drawCircle({ x: x * MM, y: y * MM, size: 0.6 * Math.sqrt(k), color: c });
  } else if (type === 'four') {
    for (let y = 277; y >= 22; y -= 21) [0, 4, 8, 12].forEach((d, k2) => line(p, 12 * MM, (y - d) * MM, W - 12 * MM, (y - d) * MM, k2 === 0 || k2 === 3 ? red : c, 0.5 * k));
  } else {
    const gap = Number(o.spacing) || 8;
    for (let y = 297 - 25; y >= 12; y -= gap) line(p, 0, y * MM, W, y * MM, c, 0.5 * k);
    if (type === 'margin') { line(p, 25 * MM, 0, 25 * MM, H, red, 0.8); line(p, 0, (297 - 25) * MM, W, (297 - 25) * MM, red, 0.8); }
  }
  if (o.head === 'yes') p.drawText('Name: ____________________________      Class: ____________      Date: ____________', { x: 14 * MM, y: H - 36, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
  if (o.heading) await text1(p, o.heading, W / 2, H - (o.head === 'yes' ? 24 : 26), o.head === 'yes' ? 8 : 11, font, rgb(0.1, 0.1, 0.1), W - 80, 'center');
  tap('heading', 100, 10, W - 200, 26);
  (await urlLine(doc))(p, W / 2, 17);
  const n = Math.round(Math.min(100, Math.max(1, Number(o.count || o.pages || 1) || 1)));
  if (n === 1) return doc.save();
  const { PDFDocument } = await getPdfLib();
  const out = await PDFDocument.create();
  const [e] = await out.embedPdf(await doc.save());
  for (let i = 0; i < n; i++) out.addPage([W, H]).drawPage(e);
  return out.save();
}

/** Drawn as a picture so names in Hindi and other Indian scripts work too. */
const front = (o: PaperOpts) => toPdf([async (x) => cover(x, o, o.heading || o.kind || 'Assignment')], o);

const makers = { omr, answer, paper, front, ...makers2, ...makers3 };
let queue: Promise<unknown> = Promise.resolve();
/** One sheet at a time, so the tap areas always belong to the sheet that was asked for. */
export function makeSheet(k: PaperKind, o: PaperOpts): Promise<{ bytes: Uint8Array; taps: Tap[] }> {
  const job = queue.then(async () => { taps.list = []; taps.page = 0; const bytes = await makers[k](o); return { bytes, taps: taps.list }; });
  queue = job.catch(() => {}); return job;
}
