/**
 * Scanned PDF cleaner: evens out shadows and grey/yellow paper.
 * Each page's paper brightness is estimated on a coarse grid, then every pixel
 * is divided by the paper colour around it, so shadows go and ink stays.
 */
import { urlLine } from './pdf-url-line';
import { getPdfLib, forEachRenderedPage, canvasToBytes, downloadBlob, progressBar, pdfBlob, baseName, num, parseRanges, type ToolRunner } from './pdf-runtime';

/** Clean one page in place. Returns false for a dark page (white text on black), which this tool must not touch. */
export function cleanScan(img: ImageData, { bw = false, strength = 2 }: { bw?: boolean; strength?: number } = {}): boolean {
  const { data, width: W, height: H } = img;
  const cell = Math.max(8, Math.round(Math.max(W, H) / 90));
  const gw = Math.ceil(W / cell), gh = Math.ceil(H / cell);
  // Paper colour per cell = its bright pixels (80th percentile), so ink inside the cell is ignored.
  let grid = [new Float32Array(gw * gh), new Float32Array(gw * gh), new Float32Array(gw * gh)];
  const step = Math.max(1, cell >> 3);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) for (let c = 0; c < 3; c++) {
    const v: number[] = [];
    for (let y = gy * cell; y < Math.min(H, (gy + 1) * cell); y += step) for (let x = gx * cell; x < Math.min(W, (gx + 1) * cell); x += step) v.push(data[(y * W + x) * 4 + c]);
    v.sort((a, b) => a - b);
    grid[c][gy * gw + gx] = v[Math.floor(v.length * 0.8)] ?? 255;
  }
  const sorted = [...grid[1]].sort((a, b) => a - b);
  if (sorted[sorted.length >> 1] < 90) return false;
  // Thick ink or a diagram can fill a cell: take the brightest neighbour, then smooth.
  const pass = (src: Float32Array, r: number, max: boolean) => {
    const out = new Float32Array(src.length);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      let m = 0, n = 0;
      for (let j = Math.max(0, y - r); j <= Math.min(gh - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(gw - 1, x + r); i++) { const v = src[j * gw + i]; if (max) m = Math.max(m, v); else { m += v; n++; } }
      out[y * gw + x] = max ? m : m / n;
    }
    return out;
  };
  grid = grid.map((g) => pass(pass(g, 2, true), 2, false)) as typeof grid;
  const white = [0.97, 0.92, 0.86][strength - 1] ?? 0.92; // at or above this share of the paper colour = pure white
  const black = [0.1, 0.2, 0.3][strength - 1] ?? 0.2;
  for (let y = 0; y < H; y++) {
    const fy = Math.min(gh - 1, Math.max(0, y / cell - 0.5)), y0 = fy | 0, y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < W; x++) {
      const fx = Math.min(gw - 1, Math.max(0, x / cell - 0.5)), x0 = fx | 0, x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
      const p = (y * W + x) * 4;
      let sum = 0;
      for (let c = 0; c < 3; c++) {
        const g = grid[c];
        const bg = (g[y0 * gw + x0] * (1 - tx) + g[y0 * gw + x1] * tx) * (1 - ty) + (g[y1 * gw + x0] * (1 - tx) + g[y1 * gw + x1] * tx) * ty;
        const v = Math.min(1, Math.max(0, (data[p + c] / Math.max(60, bg) - black) / (white - black)));
        data[p + c] = v * 255;
        sum += v * [0.299, 0.587, 0.114][c];
      }
      if (bw) data[p] = data[p + 1] = data[p + 2] = sum * 255;
    }
  }
  return true;
}

export const run: ToolRunner = async (files, opts, statusEl) => {
  const file = files[0];
  statusEl.classList.remove('is-hidden');
  progressBar(statusEl, 0, 'Loading PDF…');
  const { PDFDocument } = await getPdfLib();
  const out = await PDFDocument.create();
  const site = await urlLine(out);
  let dark = 0, count = 0;
  const data = await file.arrayBuffer(), wanted = String(opts.pages ?? '').trim();
  const only = wanted ? parseRanges(wanted, (await PDFDocument.load(data.slice(0), { ignoreEncryption: true })).getPageCount()) : undefined;
  await forEachRenderedPage(data, num(opts.quality, 150), async (pg, i, total) => {
    progressBar(statusEl, (i / total) * 92, `Cleaning page ${i + 1} of ${total}…`);
    const img = pg.ctx.getImageData(0, 0, pg.canvas.width, pg.canvas.height);
    count++;
    if (cleanScan(img, { bw: opts.colour === 'bw', strength: num(opts.strength, 2) })) pg.ctx.putImageData(img, 0, 0);
    else dark++;
    const jpg = await out.embedJpg(await canvasToBytes(pg.canvas, 'image/jpeg', 0.85));
    // Shrink the page by about 3% so the site line sits below it and covers nothing.
    const W = pg.widthPt, H = pg.heightPt, size = Math.max(5, Math.min(W, H) / 74), band = size * 3, s = (H - band) / H;
    const sheet = out.addPage([W, H]);
    sheet.drawImage(jpg, { x: (W - W * s) / 2, y: band, width: W * s, height: H * s });
    site(sheet, W / 2, size * 1.8, size);
  }, only);
  if (dark === count) throw new Error('This PDF has a dark background, not a shadow. Use our Dark to Light tool for it.');
  const bytes = await out.save();
  progressBar(statusEl, 100, 'Done!');
  downloadBlob(pdfBlob(bytes), `${baseName(file)}-clean.pdf`);
  if (dark) return `${dark} dark page(s) were left as they are.`;
};
