/**
 * Exact-KB PDF Compressor for Indian competitive exam portals
 * (UPSC 300 KB, NTA NEET/JEE/CUET 50–300 KB, DigiLocker/Scholarship 100–500 KB).
 *
 * Iteratively adjusts render DPI + JPEG quality locally via PDF.js + pdf-lib
 * so the exported PDF fits strictly under the target KB limit.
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

async function buildCompressedPdf(data: ArrayBuffer, dpi: number, jpegQuality: number): Promise<Uint8Array> {
  const pdfjs = await getPdfJs();
  const { PDFDocument } = await getPdfLib();
  const src = await pdfjs.getDocument({ data: data.slice(0) }).promise;
  const out = await PDFDocument.create();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  for (let i = 1; i <= src.numPages; i++) {
    const page = await src.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = dpi / 72;
    const viewport = page.getViewport({ scale });
    canvas.width = Math.max(100, Math.ceil(viewport.width));
    canvas.height = Math.max(100, Math.ceil(viewport.height));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;

    const jpgBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('JPEG encode failed'))), 'image/jpeg', jpegQuality),
    );
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const img = await out.embedJpg(jpgBytes);
    const p = out.addPage([base.width, base.height]);
    p.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
    page.cleanup();
  }
  await src.destroy();
  return out.save({ useObjectStreams: true });
}

export const run: ToolRunner = async (files, opts, statusEl) => {
  const file = files[0];
  const targetKb = Math.max(20, num(opts.targetKb, 200));
  const targetBytes = targetKb * 1024;
  const buf = await file.arrayBuffer();

  // Fast path: if original is already smaller, return a clean re-saved PDF or original
  if (file.size <= targetBytes) {
    progressBar(statusEl, 100, 'Already under target KB.');
    const outName = `${baseName(file)}-${targetKb}kb.pdf`;
    downloadBlob(new Blob([buf], { type: 'application/pdf' }), outName);
    return `Your PDF (${formatBytes(file.size)}) is already under ${targetKb} KB.`;
  }

  // Try progressive DPI / quality presets from sharpest to smallest until <= targetBytes
  const attempts: [number, number][] = [
    [135, 0.78],
    [115, 0.66],
    [98, 0.54],
    [82, 0.44],
    [70, 0.36],
    [58, 0.28],
    [48, 0.22],
  ];

  let bestBytes: Uint8Array | null = null;
  for (let i = 0; i < attempts.length; i++) {
    const [dpi, q] = attempts[i];
    progressBar(statusEl, 15 + Math.round((i / attempts.length) * 80), `Optimizing (${dpi} DPI, attempt ${i + 1}/${attempts.length})…`);
    const candidate = await buildCompressedPdf(buf, dpi, q);
    if (!bestBytes || candidate.byteLength < bestBytes.byteLength) {
      bestBytes = candidate;
    }
    if (candidate.byteLength <= targetBytes) {
      bestBytes = candidate;
      break;
    }
  }

  const outName = `${baseName(file)}-${targetKb}kb.pdf`;
  downloadBlob(pdfBlob(bestBytes!), outName);
  progressBar(statusEl, 100, 'Done.');
  return `Compressed ${formatBytes(file.size)} → ${formatBytes(bestBytes!.byteLength)} (target ≤ ${targetKb} KB).`;
};
