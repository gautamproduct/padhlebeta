/** Printable A4 sheets made in the browser: OMR, answer sheets, ruled/graph paper, front pages. */
import { getPdfLib, canvasToBytes, MM_TO_PT as MM } from './pdf-runtime';
import { urlLine, SITE_TEXT } from './pdf-url-line';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

export type PaperKind = 'omr' | 'answer' | 'paper' | 'front';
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
  const total = Math.min(200, Math.max(20, Number(o.questions) || 100)), opts = o.options === '5' ? 5 : 4;
  const ink = o.colour === 'black' ? rgb(0.2, 0.2, 0.2) : rgb(0.78, 0.16, 0.36), text = rgb(0.1, 0.1, 0.1);
  const neet = total === 180 && opts === 4 && o.subjects === 'neet';
  const p = doc.addPage([W, H]), M = 28;
  mid(p, 'OMR ANSWER SHEET', W / 2, H - 44, 15, bold, text);
  mid(p, `${total} questions - for practice only`, W / 2, H - 57, 8.5, font, text);
  const top = H - 70;
  ['Name', 'Class / Batch', 'Test name', 'Date', 'Signature'].forEach((l, i) => { const y = top - 20 - i * 22; p.drawText(l, { x: M, y, size: 9, font, color: text }); line(p, M + 66, y - 2, 330, y - 2, ink); });
  // Roll number: 8 boxes with a 0-9 bubble column under each.
  const rx = 372, dg = 22;
  p.drawText('Roll number', { x: rx - 4, y: top - 8, size: 9, font: bold, color: text });
  for (let c = 0; c < 8; c++) {
    p.drawRectangle({ x: rx + c * dg - 8, y: top - 30, width: 17, height: 15, borderColor: ink, borderWidth: 0.7 });
    for (let d = 0; d < 10; d++) { const y = top - 38 - d * 9.6; p.drawCircle({ x: rx + c * dg, y, size: 3.9, borderColor: ink, borderWidth: 0.6 }); mid(p, String(d), rx + c * dg, y - 1.9, 5.4, font, ink); }
  }
  const cols = 4, rows = Math.ceil(total / cols), y0 = top - 160, colW = (W - 2 * M) / cols;
  const rh = Math.min(30, (y0 - 34) / rows), r = Math.min(7.6, rh * 0.39);
  for (let c = 0; c < cols; c++) {
    const x = M + c * colW, gap = opts === 5 ? 19 : 23;
    p.drawRectangle({ x: x + 2, y: y0 - rows * rh - 4, width: colW - 4, height: rows * rh + 20, borderColor: ink, borderWidth: 0.7 });
    if (neet) mid(p, ['Physics', 'Chemistry', 'Biology', 'Biology'][c], x + colW / 2, y0 + 5, 8.5, bold, text);
    else for (let k = 0; k < opts; k++) mid(p, 'ABCDE'[k], x + 38 + k * gap, y0 + 5, 7.5, bold, text);
    for (let i = 0; i < rows; i++) {
      const q = c * rows + i + 1; if (q > total) break;
      const y = y0 - i * rh - rh / 2, n = String(q);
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
  const pages = Math.min(40, Math.max(4, Number(o.pages) || 16)), t = rgb(0.1, 0.1, 0.1), g = rgb(0.62, 0.68, 0.78), red = rgb(0.85, 0.35, 0.4);
  const gap = (Number(o.spacing) || 8) * MM, L = 25 * MM, R = W - 15 * MM;
  const cover = o.cover !== 'no', site = await urlLine(doc);
  if (cover) {
    const p = doc.addPage([W, H]);
    p.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: t, borderWidth: 1.2 });
    mid(p, 'ANSWER BOOK', W / 2, H - 82, 24, bold, t);
    mid(p, `Board exam practice - Class ${o.cls === '12' ? '12' : '10'}`, W / 2, H - 104, 12, font, t);
    p.drawText('Roll number', { x: 56, y: H - 152, size: 11, font: bold, color: t });
    for (let i = 0; i < 8; i++) p.drawRectangle({ x: 150 + i * 28, y: H - 160, width: 26, height: 26, borderColor: t, borderWidth: 0.8 });
    ['Name', 'Subject', 'Subject code', 'Date', 'Start time', 'End time', 'Sheets used'].forEach((l, i) => { const y = H - 200 - i * 32; p.drawText(l, { x: 56, y, size: 11, font: bold, color: t }); line(p, 150, y - 3, W - 56, y - 3, t); });
    p.drawText('Marks (for the person checking)', { x: 56, y: 372, size: 11, font: bold, color: t });
    const cw = (W - 112) / 10;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { const x = 56 + c * cw, y = 330 - r * 50; p.drawRectangle({ x, y, width: cw, height: 32, borderColor: t, borderWidth: 0.6 }); p.drawRectangle({ x, y, width: cw, height: 13, borderColor: t, borderWidth: 0.6, color: rgb(1, 1, 1) }); mid(p, String(r * 10 + c + 1), x + cw / 2, y + 18, 9, bold, t); }
    p.drawText('Total marks:', { x: 56, y: 140, size: 12, font: bold, color: t }); line(p, 140, 137, 250, 137, t);
    mid(p, 'Practice sheet. This is not an official CBSE answer book.', W / 2, 62, 9, font, t);
    site(p, W / 2, 44, 9);
  }
  for (let n = 1; n <= pages - (cover ? 1 : 0); n++) {
    const p = doc.addPage([W, H]);
    p.drawText('Q. No.', { x: 12 * MM - 8, y: H - 13 * MM, size: 8, font, color: t });
    const num = `Page ${n + (cover ? 1 : 0)}`; p.drawText(num, { x: R - 5 - font.widthOfTextAtSize(num, 8), y: H - 13 * MM, size: 8, font, color: t });
    for (let y = H - 16 * MM; y >= 12 * MM; y -= gap) line(p, 8 * MM, y, W - 8 * MM, y, g, 0.5);
    line(p, L, 8 * MM, L, H - 8 * MM, red, 0.8); line(p, R, 8 * MM, R, H - 8 * MM, red, 0.8);
    site(p, W / 2, 17);
  }
  return doc.save();
}

async function paper(o: PaperOpts) {
  const { doc, rgb } = await setup();
  const c = { blue: rgb(0.35, 0.55, 0.85), grey: rgb(0.6, 0.6, 0.6), green: rgb(0.35, 0.68, 0.45), orange: rgb(0.92, 0.55, 0.25) }[o.colour] ?? rgb(0.35, 0.55, 0.85);
  const p = doc.addPage([W, H]), type = o.type || 'graph1', red = rgb(0.88, 0.35, 0.4);
  if (type.startsWith('graph')) {
    const step = type === 'graph5' ? 5 : 1, w = 190, h = 270, x0 = (W - w * MM) / 2, y0 = (H - h * MM) / 2;
    const th = (i: number) => (i % 10 === 0 ? 0.8 : i % 5 === 0 ? (step === 5 ? 0.4 : 0.5) : 0.2);
    for (let i = 0; i <= w; i += step) line(p, x0 + i * MM, y0, x0 + i * MM, y0 + h * MM, c, th(i));
    for (let i = 0; i <= h; i += step) line(p, x0, y0 + i * MM, x0 + w * MM, y0 + i * MM, c, th(i));
  } else if (type === 'dot') {
    for (let y = 11; y <= 286; y += 5) for (let x = 10; x <= 200; x += 5) p.drawCircle({ x: x * MM, y: y * MM, size: 0.6, color: c });
  } else if (type === 'four') {
    for (let y = 277; y >= 22; y -= 21) [0, 4, 8, 12].forEach((d, k) => line(p, 12 * MM, (y - d) * MM, W - 12 * MM, (y - d) * MM, k === 0 || k === 3 ? red : c, 0.5));
  } else {
    const gap = Number(o.spacing) || 8;
    for (let y = 297 - 25; y >= 12; y -= gap) line(p, 0, y * MM, W, y * MM, c, 0.5);
    if (type === 'margin') { line(p, 25 * MM, 0, 25 * MM, H, red, 0.8); line(p, 0, (297 - 25) * MM, W, (297 - 25) * MM, red, 0.8); }
  }
  (await urlLine(doc))(p, W / 2, 17);
  const n = Math.min(100, Math.max(1, Number(o.pages) || 1));
  if (n === 1) return doc.save();
  const { PDFDocument } = await getPdfLib();
  const out = await PDFDocument.create();
  const [e] = await out.embedPdf(await doc.save());
  for (let i = 0; i < n; i++) out.addPage([W, H]).drawPage(e);
  return out.save();
}

/** Drawn as a picture so names in Hindi and other Indian scripts work too. */
async function front(o: PaperOpts) {
  const S = 2.5, cv = document.createElement('canvas');
  cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  const x = cv.getContext('2d')!; x.scale(S, S); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const col = { blue: '#23408e', maroon: '#8a1c2e', green: '#1f6b45', black: '#1b1b1b' }[o.colour] ?? '#23408e';
  const F = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif', SF = 'Georgia,"Noto Serif Devanagari","Nirmala UI",serif';
  x.strokeStyle = col; x.fillStyle = col; x.textAlign = 'center';
  const box = (i: number, lw: number) => { x.lineWidth = lw; x.strokeRect(i, i, W - 2 * i, H - 2 * i); };
  if (o.design === 'lines') { x.fillRect(26, 26, 10, H - 52); x.fillRect(W - 36, 26, 10, H - 52); x.fillRect(48, 48, W - 96, 2); x.fillRect(48, H - 50, W - 96, 2); }
  else if (o.design === 'corners') { box(34, 1); x.lineWidth = 5; for (const [a, b, dx, dy] of [[24, 24, 1, 1], [W - 24, 24, -1, 1], [24, H - 24, 1, -1], [W - 24, H - 24, -1, -1]]) { x.beginPath(); x.moveTo(a + dx * 90, b); x.lineTo(a, b); x.lineTo(a, b + dy * 90); x.stroke(); } }
  else { box(24, 3); box(32, 1); }
  /** Shrinks, then wraps, so long names never cross the border. */
  const put = (t: string, y: number, size: number, weight = 700, fam = F, color = '#1b1b1b', max = W - 130) => {
    x.fillStyle = color; let s = size; x.font = `${weight} ${s}px ${fam}`;
    while (x.measureText(t).width > max && s > size * 0.7) { s -= 0.5; x.font = `${weight} ${s}px ${fam}`; }
    const lines: string[] = []; let cur = '';
    for (const w of t.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > max) { lines.push(cur); cur = w; } else cur = n; }
    lines.push(cur); lines.slice(0, 3).forEach((l, i) => x.fillText(l, W / 2, y + i * s * 1.25, max)); return (Math.min(3, lines.length) - 1) * s * 1.25;
  };
  let y = 120;
  if (o.school) y += put(o.school, y, 23, 700, SF) + 34;
  if (o.session) { put(`Session ${o.session}`, y, 13, 500); }
  y = Math.max(y + 100, 270);
  y += put((o.kind || 'Assignment').toUpperCase(), y, 40, 700, SF, col) + 18;
  x.fillStyle = col; x.fillRect(W / 2 - 60, y, 120, 2.5); y += 44;
  if (o.subject) y += put(o.subject, y, 23, 700) + 34;
  if (o.topic) y += put(`Topic: ${o.topic}`, y, 16, 500) + 30;
  const pair = (h: string, rows: [string, string][], left: number, width: number) => {
    x.textAlign = 'left'; x.fillStyle = col; x.font = `700 13px ${F}`; x.fillText(h, left, 590); let yy = 614;
    for (const [k, v] of rows) {
      x.font = `500 10.5px ${F}`; x.fillStyle = '#666'; x.fillText(k, left, yy);
      if (v) { x.fillStyle = '#1b1b1b'; let s = 14; x.font = `600 ${s}px ${F}`; while (x.measureText(v).width > width && s > 8) { s -= 0.5; x.font = `600 ${s}px ${F}`; } x.fillText(v, left, yy + 17, width); }
      else { x.strokeStyle = '#999'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(left, yy + 19); x.lineTo(left + width, yy + 19); x.stroke(); }
      yy += 38;
    }
  };
  pair('Submitted by', [['Name', o.name], ['Class / Section', o.cls], ['Roll number', o.roll]], 72, 205);
  pair('Submitted to', [['Teacher', o.teacher], ['Date', o.date], ['Signature', '']], 318, 205);
  const { PDFDocument } = await getPdfLib();
  const doc = await PDFDocument.create();
  const p = doc.addPage([W, H]);
  p.drawImage(await doc.embedPng(await canvasToBytes(cv, 'image/png')), { x: 0, y: 0, width: W, height: H });
  (await urlLine(doc))(p, W / 2, 56, 9);
  return doc.save();
}

export const makePaper = (k: PaperKind, o: PaperOpts): Promise<Uint8Array> => ({ omr, answer, paper, front })[k](o);
