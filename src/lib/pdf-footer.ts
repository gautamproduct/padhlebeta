/**
 * Free-plan footer for the notes converter.
 *
 * Re-renders every final page (after layout / N-up) into an image, shrinks
 * the page content slightly so nothing is covered, and paints a PadhleBeta
 * footer band into the same pixels. Because the footer is part of the page
 * image (not a separate text object), PDF editors cannot simply delete it.
 * Pro downloads never come through here.
 */

import { getPdfLib, forEachRenderedPage, canvasToBytes } from './pdf-runtime';

const LINE = 'Black coaching slides → clean white prints. Unlimited from just ₹30.';
const URL_TEXT = 'www.padhlebeta.live';
const FONT = '-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const INK = '#1f1a33', GOLD = '#ffdd7a', GOLD_LINE = '#e2cb93', PURPLE = '#5a2fd0', MUTED = '#4a4560';

/** Design B "Ink Tab": gold hairline, solid ink brand block (left), benefit line, underlined URL (right). */
function drawFooter(ctx: CanvasRenderingContext2D, W: number, H: number, fh: number) {
  const m = Math.round(W * 0.045);
  const top = H - fh;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, top, W, fh);
  const lineH = Math.max(1, Math.round(W / 900));
  ctx.fillStyle = GOLD_LINE;
  ctx.fillRect(0, top, W, lineH);

  const bandTop = top + Math.round(fh * 0.1) + lineH + Math.round(fh * 0.1);
  const bandH = H - bandTop - Math.round(fh * 0.12);
  const y = bandTop + bandH / 2;
  let f = bandH * 0.5;
  const measure = () => {
    ctx.font = `800 ${f}px ${FONT}`;
    const brand = ctx.measureText('PadhleBeta').width;
    const url = ctx.measureText(URL_TEXT).width;
    ctx.font = `500 ${f * 0.9}px ${FONT}`;
    const mid = ctx.measureText(LINE).width;
    return { brand, url, mid, total: brand + f * 1.6 + mid + url + f * 3 };
  };
  let w = measure();
  while (w.total > W - 2 * m && f > 6) { f *= 0.95; w = measure(); }
  ctx.textBaseline = 'middle';

  // ink block with wordmark
  // block fills the whole left corner: page edge to wordmark, full strip height
  const blockW = m + w.brand + f * 0.8;
  ctx.fillStyle = INK;
  ctx.fillRect(0, top, blockW, fh);
  ctx.font = `800 ${f}px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Padhle', m, y);
  ctx.fillStyle = GOLD;
  ctx.fillText('Beta', m + ctx.measureText('Padhle').width, y);

  // URL on the right with purple underline
  const ux = W - m - w.url;
  ctx.fillStyle = INK;
  ctx.fillText(URL_TEXT, ux, y);
  ctx.fillStyle = PURPLE;
  ctx.fillRect(ux, y + f * 0.62, w.url, Math.max(1, f * 0.12));

  // benefit line centred between block and URL
  ctx.font = `500 ${f * 0.9}px ${FONT}`;
  ctx.fillStyle = MUTED;
  const left = blockW + f * 1.5, right = ux - f * 1.5;
  ctx.fillText(LINE, left + Math.max(0, (right - left - w.mid) / 2), y);
}

export async function stampFreeFooter(data: ArrayBuffer, dpi = 150): Promise<Uint8Array> {
  const { PDFDocument } = await getPdfLib();
  const out = await PDFDocument.create();
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('canvas');
  await forEachRenderedPage(data, dpi, async (pg) => {
    const W = pg.canvas.width, H = pg.canvas.height;
    // Band height: ~3.4% of a portrait page; at least enough for small landscape pages.
    const fh = Math.round(W > H ? H * 0.052 : Math.max(H * 0.034, W * 0.03)); // landscape slides get a 1.5x taller strip so the text stays readable
    c.width = W; c.height = H;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    const s = (H - fh) / H, dw = W * s;
    ctx.drawImage(pg.canvas, (W - dw) / 2, 0, dw, H - fh);
    drawFooter(ctx, W, H, fh);
    const jpg = await out.embedJpg(await canvasToBytes(c, 'image/jpeg', 0.85));
    out.addPage([pg.widthPt, pg.heightPt]).drawImage(jpg, { x: 0, y: 0, width: pg.widthPt, height: pg.heightPt });
  });
  return out.save();
}
