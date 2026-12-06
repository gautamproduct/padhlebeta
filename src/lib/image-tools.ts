/**
 * Client-side Image & Exam Form Photo/Signature Studio.
 * Uses Canvas + binary-search quality compression to hit exact exam KB bounds
 * (minKb..maxKb) and exact pixel/cm dimensions with zero server uploads.
 */

import {
  baseName,
  downloadBlob,
  formatBytes,
  getPdfLib,
  num,
  progressBar,
  type ToolOptions,
  type ToolRunner,
} from './pdf-runtime';

export type ExamPreset = {
  width: number;
  height: number;
  minKb: number;
  maxKb: number;
  label: string;
};

export const EXAM_PHOTO_PRESETS: Record<string, ExamPreset> = {
  'upsc-photo': { width: 550, height: 550, minKb: 20, maxKb: 300, label: 'UPSC Photo (550×550, 20–300 KB)' },
  'upsc-sign': { width: 550, height: 350, minKb: 20, maxKb: 300, label: 'UPSC Signature (550×350, 20–300 KB)' },
  'ssc-photo': { width: 350, height: 450, minKb: 20, maxKb: 50, label: 'SSC Photo (350×450, 20–50 KB)' },
  'ssc-sign': { width: 400, height: 200, minKb: 10, maxKb: 20, label: 'SSC Signature (400×200, 10–20 KB)' },
  'neet-passport': { width: 413, height: 531, minKb: 10, maxKb: 200, label: 'NEET/JEE Passport Photo (413×531, 10–200 KB)' },
  'neet-postcard': { width: 1200, height: 1800, minKb: 10, maxKb: 200, label: 'NEET 4×6 Postcard Photo (1200×1800, 10–200 KB)' },
  'nta-sign': { width: 350, height: 150, minKb: 4, maxKb: 30, label: 'NEET/JEE/CUET Signature (350×150, 4–30 KB)' },
  'neet-thumb': { width: 600, height: 450, minKb: 10, maxKb: 200, label: 'NEET Thumb Impression (600×450, 10–200 KB)' },
  'gate-photo': { width: 480, height: 640, minKb: 5, maxKb: 200, label: 'GATE/JAM Photo (480×640, 5–200 KB)' },
  'gate-sign': { width: 560, height: 160, minKb: 3, maxKb: 100, label: 'GATE/JAM Signature (560×160, 3–100 KB)' },
  'ibps-photo': { width: 200, height: 230, minKb: 20, maxKb: 50, label: 'IBPS/SBI Photo (200×230, 20–50 KB)' },
  'ibps-sign': { width: 140, height: 60, minKb: 10, maxKb: 20, label: 'IBPS/SBI Signature (140×60, 10–20 KB)' },
  'ibps-thumb': { width: 240, height: 240, minKb: 20, maxKb: 50, label: 'IBPS Left Thumb (240×240, 20–50 KB)' },
  'ibps-decl': { width: 800, height: 400, minKb: 50, maxKb: 100, label: 'IBPS Handwritten Declaration (800×400, 50–100 KB)' },
  'rrb-photo': { width: 350, height: 450, minKb: 30, maxKb: 70, label: 'RRB Railways Photo (350×450, 30–70 KB)' },
  'rrb-sign': { width: 350, height: 150, minKb: 30, maxKb: 70, label: 'RRB Railways Signature (350×150, 30–70 KB)' },
  'state-psc-photo': { width: 350, height: 450, minKb: 20, maxKb: 50, label: 'State PSC Photo (UPPSC/BPSC/RPSC/MPSC · 20–50 KB)' },
  'state-psc-sign': { width: 300, height: 120, minKb: 10, maxKb: 30, label: 'State PSC Signature (300×120, 10–30 KB)' },
  'cat-photo': { width: 450, height: 580, minKb: 20, maxKb: 200, label: 'CAT / XAT / SNAP Photo (30×45 mm · 20–200 KB)' },
  'cat-sign': { width: 400, height: 160, minKb: 10, maxKb: 80, label: 'CAT / MBA Signature (80×35 mm · 10–80 KB)' },
  'clat-photo': { width: 413, height: 531, minKb: 20, maxKb: 100, label: 'CLAT / AILET Photo (20–100 KB)' },
  'clat-sign': { width: 350, height: 150, minKb: 10, maxKb: 50, label: 'CLAT / AILET Signature (10–50 KB)' },
  'nda-photo': { width: 550, height: 550, minKb: 20, maxKb: 300, label: 'NDA / CDS / AFCAT Photo (20–300 KB)' },
  'nda-sign': { width: 550, height: 350, minKb: 20, maxKb: 300, label: 'NDA / CDS / AFCAT Signature (20–300 KB)' },
  'ctet-photo': { width: 350, height: 450, minKb: 10, maxKb: 100, label: 'CTET / UGC NET Photo (10–100 KB)' },
  'ctet-sign': { width: 350, height: 150, minKb: 4, maxKb: 30, label: 'CTET / UGC NET Signature (4–30 KB)' },
  'rbi-photo': { width: 200, height: 230, minKb: 20, maxKb: 50, label: 'RBI / SEBI / LIC Photo (200×230, 20–50 KB)' },
  'rbi-sign': { width: 140, height: 60, minKb: 10, maxKb: 20, label: 'RBI / SEBI / LIC Signature (140×60, 10–20 KB)' },
  'ca-photo': { width: 350, height: 450, minKb: 20, maxKb: 100, label: 'ICAI CA / CS / CMA Photo (20–100 KB)' },
  'ca-sign': { width: 350, height: 150, minKb: 10, maxKb: 50, label: 'ICAI CA / CS / CMA Signature (10–50 KB)' },
  'boards-photo': { width: 350, height: 450, minKb: 10, maxKb: 100, label: 'Class 10/12 CBSE/ICSE/State Board Photo (10–100 KB)' },
  'boards-sign': { width: 350, height: 150, minKb: 10, maxKb: 50, label: 'Class 10/12 Board Signature (10–50 KB)' },
};

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not read image “${file.name}”. Try JPG, PNG, or WebP.`));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not encode image in this browser.'))),
      mime,
      quality,
    );
  });
}

/** Draw source image onto target dimensions using either 'cover' (center crop) or 'contain' (white pad). */
function renderToCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  fit: 'cover' | 'contain',
  bgColor = '#ffffff',
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  const srcRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = width / height;

  if (fit === 'cover') {
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (srcRatio > dstRatio) {
      sw = Math.round(img.naturalHeight * dstRatio);
      sx = Math.round((img.naturalWidth - sw) / 2);
    } else {
      sh = Math.round(img.naturalWidth / dstRatio);
      sy = Math.round((img.naturalHeight - sh) / 2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
  } else {
    const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    const dx = Math.round((width - dw) / 2);
    const dy = Math.round((height - dh) / 2);
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  return canvas;
}

/** Add a clean white Name & Date strip at the bottom of a photo canvas. */
function applyNameDateStrip(canvas: HTMLCanvasElement, candidateName: string, dateText: string): void {
  if (!candidateName.trim() && !dateText.trim()) return;
  const ctx = canvas.getContext('2d')!;
  const stripH = Math.max(36, Math.round(canvas.height * 0.16));
  const y0 = canvas.height - stripH;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, y0, canvas.width, stripH);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(canvas.width, y0);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines: string[] = [];
  if (candidateName.trim()) lines.push(candidateName.trim().toUpperCase());
  if (dateText.trim()) lines.push(`DOP: ${dateText.trim()}`);

  const fontSize = Math.max(10, Math.min(Math.round(stripH * (lines.length === 2 ? 0.34 : 0.48)), Math.round(canvas.width / 12)));
  ctx.font = `700 ${fontSize}px system-ui, -apple-system, Arial, sans-serif`;
  if (lines.length === 2) {
    ctx.fillText(lines[0], canvas.width / 2, y0 + stripH * 0.34, canvas.width - 12);
    ctx.fillText(lines[1], canvas.width / 2, y0 + stripH * 0.72, canvas.width - 12);
  } else {
    ctx.fillText(lines[0], canvas.width / 2, y0 + stripH / 2, canvas.width - 12);
  }
}

/** Whiten paper background & sharpen dark pen ink for signatures, thumbs & declarations. */
function cleanPaperCanvas(canvas: HTMLCanvasElement, strength: number): void {
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  const whiteCutoff = 175 - Math.min(45, Math.max(0, strength));
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (lum > whiteCutoff) {
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
    } else {
      // Boost ink contrast
      const factor = 0.65;
      d[i] = Math.max(0, Math.round(d[i] * factor));
      d[i + 1] = Math.max(0, Math.round(d[i + 1] * factor));
      d[i + 2] = Math.max(0, Math.round(d[i + 2] * factor));
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Pad a JPEG above minBytes using a valid JPEG COM (0xFFFE) comment marker
 * when an exam portal rejects ultra-clean files below its minimum KB floor.
 */
async function padJpegToMinBytes(blob: Blob, minBytes: number): Promise<Blob> {
  if (blob.size >= minBytes) return blob;
  const src = new Uint8Array(await blob.arrayBuffer());
  // Valid JPEG starts with FF D8
  if (src[0] !== 0xff || src[1] !== 0xd8) return blob;
  const needed = minBytes - src.length;
  // Each COM segment holds up to 65531 payload bytes (length field is 2 bytes incl. itself)
  const segments: Uint8Array[] = [];
  let remaining = needed + 64; // small buffer above minimum
  while (remaining > 0) {
    const payloadLen = Math.min(remaining, 65000);
    const segLen = payloadLen + 2;
    const seg = new Uint8Array(2 + segLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    seg.fill(0x20, 4); // spaces
    segments.push(seg);
    remaining -= payloadLen + 4;
  }
  const extraLen = segments.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(src.length + extraLen);
  out.set(src.slice(0, 2), 0);
  let offset = 2;
  for (const s of segments) {
    out.set(s, offset);
    offset += s.length;
  }
  out.set(src.slice(2), offset);
  return new Blob([out], { type: 'image/jpeg' });
}

/** Binary-search JPEG quality to fit cleanly inside [minKb, maxKb]. */
async function encodeInsideKbRange(
  canvas: HTMLCanvasElement,
  mime: string,
  minKb: number,
  maxKb: number,
): Promise<Blob> {
  if (mime === 'image/png') {
    return canvasToBlob(canvas, 'image/png');
  }
  const maxBytes = maxKb * 1024;
  const minBytes = minKb * 1024;

  // Try highest quality first
  let best = await canvasToBlob(canvas, mime, 0.96);
  if (best.size > maxBytes) {
    let lo = 0.12;
    let hi = 0.95;
    let candidate = await canvasToBlob(canvas, mime, lo);
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      const attempt = await canvasToBlob(canvas, mime, mid);
      if (attempt.size <= maxBytes) {
        candidate = attempt;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    best = candidate;
  }

  // If still too big even at low quality, downscale gently until under maxBytes
  let scale = 0.9;
  let working = canvas;
  while (best.size > maxBytes && scale >= 0.4) {
    const next = document.createElement('canvas');
    next.width = Math.max(60, Math.round(canvas.width * scale));
    next.height = Math.max(40, Math.round(canvas.height * scale));
    next.getContext('2d')!.drawImage(canvas, 0, 0, next.width, next.height);
    working = next;
    best = await canvasToBlob(working, mime, 0.72);
    scale -= 0.15;
  }

  if (mime === 'image/jpeg' && minBytes > 0 && best.size < minBytes) {
    best = await padJpegToMinBytes(best, minBytes);
  }
  return best;
}

export const runExamPhotoResizer: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 15, 'Loading image…');
  const img = await loadImage(files[0]);
  const presetKey = String(opts.preset ?? 'upsc-photo');
  const preset = EXAM_PHOTO_PRESETS[presetKey] ?? EXAM_PHOTO_PRESETS['upsc-photo'];

  const width = presetKey === 'custom' ? Math.max(60, num(opts.width, 400)) : preset.width;
  const height = presetKey === 'custom' ? Math.max(60, num(opts.height, 500)) : preset.height;
  const minKb = presetKey === 'custom' ? Math.max(0, num(opts.minKb, 10)) : preset.minKb;
  const maxKb = presetKey === 'custom' ? Math.max(5, num(opts.maxKb, 100)) : preset.maxKb;
  const fit = opts.fit === 'contain' ? 'contain' : 'cover';

  progressBar(statusEl, 50, `Resizing to ${width}×${height} px…`);
  const canvas = renderToCanvas(img, width, height, fit, '#ffffff');
  if (opts.cleanWhite) cleanPaperCanvas(canvas, 25);
  applyNameDateStrip(canvas, String(opts.candidateName ?? ''), String(opts.photoDate ?? ''));

  progressBar(statusEl, 75, `Targeting ${minKb}–${maxKb} KB…`);
  const blob = await encodeInsideKbRange(canvas, 'image/jpeg', minKb, maxKb);
  const outName = `${baseName(files[0])}-${presetKey}.jpg`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Saved ${outName} (${width}×${height} px, ${formatBytes(blob.size)}).`;
};

export const runPhotoNameDate: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 20, 'Loading photograph…');
  const img = await loadImage(files[0]);
  const w = 413;
  const h = 531;
  const canvas = renderToCanvas(img, w, h, 'cover', '#ffffff');
  applyNameDateStrip(canvas, String(opts.candidateName ?? 'CANDIDATE NAME'), String(opts.photoDate ?? '05-12-2026'));

  const maxKb = Math.max(20, num(opts.maxKb, 100));
  progressBar(statusEl, 70, 'Encoding JPG…');
  const blob = await encodeInsideKbRange(canvas, 'image/jpeg', 15, maxKb);
  const outName = `${baseName(files[0])}-name-date.jpg`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Saved ${outName} (${w}×${h} px, ${formatBytes(blob.size)}).`;
};

export const runSignatureCleaner: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 20, 'Cleaning paper background…');
  const img = await loadImage(files[0]);
  const target = String(opts.target ?? 'ssc-sign');
  const map: Record<string, [number, number, number, number]> = {
    'ssc-sign': [400, 200, 10, 20],
    'nta-sign': [350, 150, 4, 30],
    'upsc-sign': [550, 350, 20, 300],
    'gate-sign': [560, 160, 3, 100],
    'ibps-sign': [140, 60, 10, 20],
    'ibps-thumb': [240, 240, 20, 50],
    'ibps-decl': [800, 400, 50, 100],
    original: [Math.min(1200, img.naturalWidth), Math.min(1200, img.naturalHeight), 10, 100],
  };
  const [w, h, minKb, maxKb] = map[target] ?? map['ssc-sign'];
  const canvas = renderToCanvas(img, w, h, 'contain', '#ffffff');
  if (opts.whiten !== false) cleanPaperCanvas(canvas, num(opts.strength, 25));

  progressBar(statusEl, 75, `Compressing to ${minKb}–${maxKb} KB…`);
  const blob = await encodeInsideKbRange(canvas, 'image/jpeg', minKb, maxKb);
  const outName = `${baseName(files[0])}-clean.jpg`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Saved ${outName} (${w}×${h} px, ${formatBytes(blob.size)}).`;
};

export const runImageCompressor: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 20, 'Reading image…');
  const img = await loadImage(files[0]);
  const targetKb = Math.max(5, num(opts.targetKb, 50));
  const maxWidth = num(opts.maxWidth, 0);
  const scale = maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = renderToCanvas(img, w, h, 'contain', '#ffffff');

  progressBar(statusEl, 65, `Compressing under ${targetKb} KB…`);
  const blob = await encodeInsideKbRange(canvas, 'image/jpeg', 0, targetKb);
  const outName = `${baseName(files[0])}-${targetKb}kb.jpg`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Compressed ${formatBytes(files[0].size)} → ${formatBytes(blob.size)}.`;
};

export const runImageConverter: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 25, 'Converting format…');
  const img = await loadImage(files[0]);
  const format = String(opts.format ?? 'jpeg');
  const mime = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg';
  const canvas = renderToCanvas(img, img.naturalWidth, img.naturalHeight, 'contain', '#ffffff');
  const blob = await canvasToBlob(canvas, mime, 0.92);
  const outName = `${baseName(files[0])}.${ext}`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Converted to ${ext.toUpperCase()} (${formatBytes(blob.size)}).`;
};

export const runPassportPhotoSheet: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 20, 'Arranging A4 passport sheet…');
  const img = await loadImage(files[0]);
  const count = num(opts.count, 8);
  const cols = count >= 12 ? 4 : count >= 8 ? 4 : 2;
  const rows = Math.ceil(count / cols);

  // Render crisp 300 DPI passport crop (413×531 px = 3.5×4.5 cm)
  const photoCanvas = renderToCanvas(img, 413, 531, 'cover', '#ffffff');
  const jpgBlob = await canvasToBlob(photoCanvas, 'image/jpeg', 0.92);
  const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());

  const { PDFDocument, rgb } = await getPdfLib();
  const doc = await PDFDocument.create();
  // A4 portrait: 595.28 × 841.89 pt
  const pageW = 595.28;
  const pageH = 841.89;
  const page = doc.addPage([pageW, pageH]);
  const embedded = await doc.embedJpg(jpgBytes);

  // 3.5 cm × 4.5 cm in PDF points (1 cm = 28.3465 pt)
  const wPt = 3.5 * 28.3465;
  const hPt = 4.5 * 28.3465;
  const gap = 14;
  const gridW = cols * wPt + (cols - 1) * gap;
  const gridH = rows * hPt + (rows - 1) * gap;
  const startX = (pageW - gridW) / 2;
  const startY = pageH - 42 - hPt;

  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (wPt + gap);
    const y = startY - r * (hPt + gap);
    if (y < 20) break;
    page.drawImage(embedded, { x, y, width: wPt, height: hPt });
    page.drawRectangle({
      x,
      y,
      width: wPt,
      height: hPt,
      borderColor: rgb(0.82, 0.85, 0.89),
      borderWidth: 0.6,
    });
  }

  progressBar(statusEl, 85, 'Saving A4 PDF…');
  const bytes = await doc.save();
  const outName = `${baseName(files[0])}-a4-${count}photos.pdf`;
  downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), outName);
  progressBar(statusEl, 100, 'Done.');
  return `Saved A4 sheet with ${count} passport photos (${formatBytes(bytes.byteLength)}).`;
};
