/**
 * Additional browser-local PDF utilities for students:
 * - unlock-pdf: save a user-unlocked printable copy of password-protected PDFs (admit cards, e-Aadhaar, scorecards)
 * - watermark-pdf: stamp Name, Roll No or custom diagonal text on every page
 * - pdf-to-text: extract copyable text (.txt) locally via PDF.js
 */

import {
  baseName,
  downloadBlob,
  formatBytes,
  getPdfJs,
  getPdfLib,
  num,
  pdfBlob,
  progressBar,
  type ToolRunner,
} from './pdf-runtime';

export const runUnlockPdf: ToolRunner = async (files, opts, statusEl) => {
  const password = String(opts.password ?? '').trim();
  progressBar(statusEl, 12, 'Opening PDF…');
  const pdfjs = await getPdfJs();
  const buf = new Uint8Array(await files[0].arrayBuffer());

  let srcDoc: any;
  try {
    srcDoc = await pdfjs.getDocument({ data: buf, password: password || undefined }).promise;
  } catch (err: any) {
    if (err?.name === 'PasswordException') {
      throw new Error(
        password
          ? 'Incorrect PDF password. Re-check the password (e.g. FIRST 4 CAPS + BIRTH YEAR for e-Aadhaar) and try again.'
          : 'This PDF asks for a password. Enter your PDF password in the field above and click Run.',
      );
    }
    throw err;
  }

  const { PDFDocument } = await getPdfLib();
  const outDoc = await PDFDocument.create();
  const total = srcDoc.numPages;

  for (let i = 1; i <= total; i++) {
    progressBar(statusEl, 15 + Math.round((i / total) * 75), `Rendering page ${i} of ${total}…`);
    const page = await srcDoc.getPage(i);
    const vp = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;

    const jpgBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas encode failed'))), 'image/jpeg', 0.9),
    );
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const img = await outDoc.embedJpg(jpgBytes);
    const ptW = (vp.width / 2) * 0.75;
    const ptH = (vp.height / 2) * 0.75;
    const pdfPage = outDoc.addPage([ptW, ptH]);
    pdfPage.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
  }

  progressBar(statusEl, 95, 'Saving unlocked printable PDF…');
  const bytes = await outDoc.save();
  const outName = `${baseName(files[0])}-unlocked.pdf`;
  downloadBlob(pdfBlob(bytes), outName);
  progressBar(statusEl, 100, 'Done.');
  return `Saved unlocked ${total}-page PDF (${formatBytes(bytes.byteLength)}).`;
};

export const runWatermarkPdf: ToolRunner = async (files, opts, statusEl) => {
  const text = String(opts.watermarkText ?? 'Padhle Beta Study Copy').trim() || 'Study Copy';
  const position = String(opts.position ?? 'diagonal');
  const opacity = Math.min(0.65, Math.max(0.08, num(opts.opacity, 0.2)));

  progressBar(statusEl, 20, 'Loading PDF…');
  const { PDFDocument, StandardFonts, rgb, degrees } = await getPdfLib();
  const doc = await PDFDocument.load(await files[0].arrayBuffer());
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();

  pages.forEach((p, idx) => {
    progressBar(statusEl, 25 + Math.round(((idx + 1) / pages.length) * 65), `Stamping page ${idx + 1}/${pages.length}…`);
    const { width, height } = p.getSize();
    const color = rgb(0.25, 0.28, 0.35);
    if (position === 'header') {
      p.drawText(text, { x: 24, y: height - 22, size: 11, font, color, opacity });
    } else if (position === 'footer') {
      p.drawText(text, { x: 24, y: 14, size: 11, font, color, opacity });
    } else {
      const fontSize = Math.min(46, Math.max(20, Math.round(width / Math.max(8, text.length * 0.75))));
      const textW = font.widthOfTextAtSize(text, fontSize);
      p.drawText(text, {
        x: Math.max(20, (width - textW * 0.7) / 2),
        y: height * 0.42,
        size: fontSize,
        font,
        color,
        opacity,
        rotate: degrees(35),
      });
    }
  });

  progressBar(statusEl, 95, 'Saving PDF…');
  const bytes = await doc.save();
  const outName = `${baseName(files[0])}-watermarked.pdf`;
  downloadBlob(pdfBlob(bytes), outName);
  progressBar(statusEl, 100, 'Done.');
  return `Stamped "${text}" across ${pages.length} page${pages.length > 1 ? 's' : ''}.`;
};

export const runPdfToText: ToolRunner = async (files, opts, statusEl) => {
  progressBar(statusEl, 15, 'Reading PDF text…');
  const pdfjs = await getPdfJs();
  const buf = new Uint8Array(await files[0].arrayBuffer());
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const includePageBreaks = Boolean(opts.pageHeaders ?? true);

  const chunks: string[] = [];
  let words = 0;

  for (let i = 1; i <= doc.numPages; i++) {
    progressBar(statusEl, 15 + Math.round((i / doc.numPages) * 80), `Extracting page ${i} of ${doc.numPages}…`);
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    for (const item of content.items as any[]) {
      const str = typeof item.str === 'string' ? item.str : '';
      currentLine += str;
      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = '';
      } else {
        currentLine += ' ';
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    const pageText = lines.join('\n').trim();
    if (pageText) words += pageText.split(/\s+/).length;
    chunks.push(includePageBreaks ? `--- Page ${i} ---\n${pageText}` : pageText);
  }

  const fullText = chunks.filter(Boolean).join('\n\n');
  if (!fullText.trim()) {
    throw new Error('No selectable text found (this PDF appears to be scanned photos rather than text).');
  }

  const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
  const outName = `${baseName(files[0])}.txt`;
  downloadBlob(blob, outName);
  progressBar(statusEl, 100, 'Done.');
  return `Extracted ~${words.toLocaleString()} words across ${doc.numPages} pages into ${outName}.`;
};
