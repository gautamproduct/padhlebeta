/** Student-typed text on PDF pages. The built-in PDF font has no Hindi, so such text is drawn as a small sharp picture. */
import { canvasToBytes, getPdfLib } from './pdf-runtime';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

const FAM = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif';
const plain = (t: string, f: PDFFont) => { try { f.encodeText(t); return true; } catch { return false; } };
let pen: CanvasRenderingContext2D | null = null;
export function measure(t: string, f: PDFFont, size: number): number {
  if (plain(t, f)) return f.widthOfTextAtSize(t, size);
  pen ??= document.createElement('canvas').getContext('2d')!; pen.font = `600 ${size * 4}px ${FAM}`; return pen.measureText(t).width / 4;
}
/** Where each form field is printed, so a tap on the page can open it. `n` is the field, `p` the page (from 0), the rest are PDF points from the top left. */
export type Tap = { n: string; p: number; x: number; y: number; w: number; h: number };
export const taps: { list: Tap[]; page: number } = { list: [], page: 0 };
export const tap = (n: string, x: number, y: number, w: number, h: number) => { taps.list.push({ n, p: taps.page, x, y, w, h }); };
/** Draws one line; shrinks it to fit `max`. */
export async function put(p: PDFPage, t: string, x: number, y: number, size: number, font: PDFFont, color: RGB, max = 9999, align: 'left' | 'center' | 'right' = 'left') {
  if (!t) return;
  let s = size; while (s > 4 && measure(t, font, s) > max) s -= 0.25;
  const w = measure(t, font, s), left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  if (plain(t, font)) { p.drawText(t, { x: left, y, size: s, font, color }); return; }
  const S = 4, c = document.createElement('canvas'); c.width = Math.ceil((w + 2) * S); c.height = Math.ceil(s * 1.8 * S);
  const g = c.getContext('2d')!; g.scale(S, S); g.font = `600 ${s}px ${FAM}`; g.fillStyle = `rgb(${[color.red, color.green, color.blue].map((v) => Math.round(v * 255)).join()})`; g.fillText(t, 0, s * 1.25);
  p.drawImage(await p.doc.embedPng(await canvasToBytes(c, 'image/png')), { x: left, y: y - s * 0.55, width: c.width / S, height: c.height / S });
}
/** A logo the student picked, or null when there is none or it cannot be read. */
export async function loadLogo(src?: string): Promise<HTMLImageElement | null> {
  if (!src?.startsWith('data:image/')) return null;
  const i = new Image(); i.src = src; try { await i.decode(); return i.naturalWidth ? i : null; } catch { return null; }
}
export function drawLogo(x: CanvasRenderingContext2D, i: HTMLImageElement, cx: number, top: number, maxH: number, maxW = 200) {
  const k = Math.min(maxH / i.naturalHeight, maxW / i.naturalWidth), w = i.naturalWidth * k, h = i.naturalHeight * k; x.drawImage(i, cx - w / 2, top + (maxH - h) / 2, w, h);
}

/** Puts a drawn page into the PDF. The browser's own zip is much quicker than re-packing a PNG in script; colour is kept only if the page has any. */
export async function embedCanvas(doc: any, c: HTMLCanvasElement): Promise<{ draw: (page: any, w: number, h: number) => void }> {
  if (typeof CompressionStream === 'undefined') { const im = await doc.embedPng(await canvasToBytes(c, 'image/png')); return { draw: (p, w, h) => p.drawImage(im, { x: 0, y: 0, width: w, height: h }) }; }
  const w = c.width, h = c.height, x = c.getContext('2d')!, step = 256; let grey = true;
  const strip = (y: number) => x.getImageData(0, y, w, Math.min(step, h - y)).data;
  for (let y = 0; y < h && grey; y += step) { const d = strip(y); for (let i = 0; i < d.length; i += 4) if (d[i] !== d[i + 1] || d[i] !== d[i + 2]) { grey = false; break; } }
  const n = grey ? 1 : 3, z = new CompressionStream('deflate'), out = new Response(z.readable).arrayBuffer(), to = z.writable.getWriter();
  for (let y = 0; y < h; y += step) {
    // Each row stores the change from the pixel on its left (PNG "Sub"), which packs flat colour and text far smaller.
    const d = strip(y), rows = d.length / 4 / w, b = new Uint8Array(rows * (w * n + 1)); let k = 0, i = 0;
    for (let r = 0; r < rows; r++) { b[k++] = 1; for (let q = 0; q < w; q++, i += 4) for (let v = 0; v < n; v++) b[k++] = q ? d[i + v] - d[i + v - 4] : d[i + v]; }
    await to.write(b);
  }
  await to.close(); const L = await getPdfLib();
  const dict = doc.context.obj({ Type: 'XObject', Subtype: 'Image', Width: w, Height: h, BitsPerComponent: 8, ColorSpace: grey ? 'DeviceGray' : 'DeviceRGB', Filter: 'FlateDecode', DecodeParms: { Predictor: 15, Colors: n, BitsPerComponent: 8, Columns: w } });
  const ref = doc.context.register(L.PDFRawStream.of(dict, new Uint8Array(await out)));
  return { draw: (p, pw, ph) => { const name = p.node.newXObject('Im', ref); p.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(pw, 0, 0, ph, 0, 0), L.drawObject(name), L.popGraphicsState()); } };
}
