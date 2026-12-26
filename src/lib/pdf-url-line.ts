/** Small, centred "www.padhlebeta.live" line printed on the PDFs of the six student sheet tools. */
import { getPdfLib } from './pdf-runtime';
import type { PDFDocument, PDFPage } from 'pdf-lib';

export const SITE_TEXT = 'www.padhlebeta.live';

/** Returns a function that prints the line centred on `cx`, with its baseline at `y` (points). */
export async function urlLine(doc: PDFDocument) {
  const { StandardFonts, rgb } = await getPdfLib();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  return (page: PDFPage, cx: number, y: number, size = 8) =>
    page.drawText(SITE_TEXT, { x: cx - font.widthOfTextAtSize(SITE_TEXT, size) / 2, y, size, font, color: rgb(0.3, 0.3, 0.3) });
}
