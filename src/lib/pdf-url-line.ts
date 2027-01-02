/** Small, centred "www.padhlebeta.live" line printed on the PDFs of the six student sheet tools. */
import { getPdfLib } from './pdf-runtime';
import type { PDFDocument, PDFPage } from 'pdf-lib';

export const SITE_TEXT = 'www.padhlebeta.live';

/** Returns a function that prints the line centred on `cx`, with its baseline at `y` (points). */
export async function urlLine(doc: PDFDocument) {
  const { StandardFonts, rgb, PDFString } = await getPdfLib();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  return (page: PDFPage, cx: number, y: number, size = 8) => {
    const w = font.widthOfTextAtSize(SITE_TEXT, size), x = cx - w / 2;
    page.drawText(SITE_TEXT, { x, y, size, font, color: rgb(0.3, 0.3, 0.3) });
    page.node.addAnnot(doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x - 4, y - 5, x + w + 4, y + size + 4], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(`https://padhlebeta.live${location.pathname}?s=pdf`) } })));
  };
}
