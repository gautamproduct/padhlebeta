/** Student-typed text on PDF pages. The built-in PDF font has no Hindi, so such text is drawn as a small sharp picture. */
import { canvasToBytes } from './pdf-runtime';
import type { PDFPage, PDFFont, RGB } from 'pdf-lib';

const FAM = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif';
const plain = (t: string, f: PDFFont) => { try { f.encodeText(t); return true; } catch { return false; } };
let pen: CanvasRenderingContext2D | null = null;
export function measure(t: string, f: PDFFont, size: number): number {
  if (plain(t, f)) return f.widthOfTextAtSize(t, size);
  pen ??= document.createElement('canvas').getContext('2d')!; pen.font = `600 ${size * 4}px ${FAM}`; return pen.measureText(t).width / 4;
}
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
