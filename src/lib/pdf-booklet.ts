/** Booklet: two A5 pages on each side of an A4 sheet, ordered so the folded stack reads like a book. */
import { urlLine } from './pdf-url-line';
import { getPdfLib, downloadBlob, progressBar, pdfBlob, baseName, num, parseRanges, MM_TO_PT, type ToolRunner } from './pdf-runtime';

/** Printed sides in order: [left, right] page numbers (1-based, 0 = blank). Sides alternate front, back. */
export function bookletOrder(pages: number): [number, number][] {
  const n = Math.ceil(pages / 4) * 4;
  const p = (k: number) => (k <= pages ? k : 0);
  const sides: [number, number][] = [];
  for (let s = 0; s < n / 4; s++) sides.push([p(n - 2 * s), p(1 + 2 * s)], [p(2 + 2 * s), p(n - 1 - 2 * s)]);
  return sides;
}

export async function makeBooklet(src: ArrayBuffer | Uint8Array, o: { side?: 'all' | 'front' | 'back'; flip?: 'short' | 'long'; marginMm?: number; pages?: string } = {}): Promise<Uint8Array> {
  const { PDFDocument, degrees } = await getPdfLib();
  const doc = await PDFDocument.load(src, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const pages = o.pages?.trim() ? parseRanges(o.pages, doc.getPageCount()).map((n) => doc.getPage(n - 1)) : doc.getPages();
  const W = 841.89, H = 595.28, m = (o.marginMm ?? 6) * MM_TO_PT;
  const site = await urlLine(out), foot = Math.max(m, 14) + 7; // keeps every page clear of the site line
  // A page with no content at all cannot be embedded: treat it as blank.
  const emb = await Promise.all(pages.map(async (pg) => {
    if (!pg.node.Contents()) return null;
    const b = pg.getCropBox(); return out.embedPage(pg, { left: b.x, bottom: b.y, right: b.x + b.width, top: b.y + b.height }); // cropped edges stay cropped
  }));
  bookletOrder(pages.length).forEach((pair, i) => {
    const back = i % 2 === 1;
    if ((o.side === 'front' && back) || (o.side === 'back' && !back)) return;
    const sheet = out.addPage([W, H]);
    pair.forEach((num1, k) => {
      site(sheet, (k * W) / 2 + W / 4, 14, 7);
      const e = num1 ? emb[num1 - 1] : null;
      if (!e) return;
      const rot = ((pages[num1 - 1].getRotation().angle % 360) + 360) % 360;
      const [pw, ph] = rot % 180 ? [e.height, e.width] : [e.width, e.height];
      const s = Math.min((W / 2 - 2 * m) / pw, (H - m - foot) / ph);
      const w = pw * s, h = ph * s;
      const x = (k * W) / 2 + (W / 2 - w) / 2, y = Math.max(foot, (H - h) / 2);
      const [dx, dy] = rot === 90 ? [0, h] : rot === 180 ? [w, h] : rot === 270 ? [w, 0] : [0, 0];
      sheet.drawPage(e, { x: x + dx, y: y + dy, xScale: s, yScale: s, rotate: degrees(-rot) });
    });
    if (back && o.flip === 'long') sheet.setRotation(degrees(180));
  });
  return out.save();
}

export const run: ToolRunner = async (files, opts, statusEl) => {
  const file = files[0];
  statusEl.classList.remove('is-hidden');
  progressBar(statusEl, 20, 'Arranging pages…');
  const side = (opts.side === 'front' || opts.side === 'back' ? opts.side : 'all') as 'all' | 'front' | 'back';
  const bytes = await makeBooklet(await file.arrayBuffer(), { side, flip: opts.flip === 'long' ? 'long' : 'short', marginMm: num(opts.margin, 6), pages: String(opts.pages ?? '') });
  progressBar(statusEl, 100, 'Done!');
  downloadBlob(pdfBlob(bytes), `${baseName(file)}-booklet${side === 'all' ? '' : '-' + side}.pdf`);
};
