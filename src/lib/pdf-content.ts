/**
 * Finds where the writing is on a rendered page, to drop blank pages and trim empty edges.
 * It only ever treats flat background as empty: photos, shaded slides and faint writing all
 * count as content, so a doubtful page is kept and a doubtful edge is not cut.
 */

/** Parts of the page to cut, as fractions of its width / height. */
export type Box = { l: number; t: number; r: number; b: number };

/** Coarse map of the page: 1 where a cell has something other than background. */
export type ContentMap = { cols: number; rows: number; cells: Uint8Array };

/** Render width for the map: wide enough that thin handwriting is not blurred away. */
export const MAP_W = 800;
const COLS = 200;
/** How far a pixel must be from the background (0–255) to count. Above JPEG noise, below faint pencil. */
const DIFF = 22;

export function contentMap(img: ImageData): ContentMap {
  const d = img.data, W = img.width, H = img.height;
  // Background = most common colour on a sparse grid.
  const bins = new Map<number, [number, number, number, number]>();
  for (let p = 0; p < d.length; p += 4 * 17) {
    const key = ((d[p] >> 4) << 8) | ((d[p + 1] >> 4) << 4) | (d[p + 2] >> 4);
    const e = bins.get(key);
    if (e) { e[0]++; e[1] += d[p]; e[2] += d[p + 1]; e[3] += d[p + 2]; } else bins.set(key, [1, d[p], d[p + 1], d[p + 2]]);
  }
  let best: [number, number, number, number] = [1, 255, 255, 255];
  let top = 0;
  for (const e of bins.values()) if (e[0] > top) { top = e[0]; best = e; }
  const br = best[1] / best[0], bg = best[2] / best[0], bb = best[3] / best[0];

  const cols = Math.min(COLS, W), rows = Math.max(1, Math.round((cols * H) / W));
  const hits = new Uint16Array(cols * rows);
  // The outermost pixels often blend with the white behind a page whose size is not a whole number.
  const rim = Math.ceil(W / 400);
  for (let y = rim; y < H - rim; y++) {
    const row = Math.min(rows - 1, Math.floor((y * rows) / H)) * cols;
    for (let x = rim, p = (y * W + rim) * 4; x < W - rim; x++, p += 4) {
      if (Math.abs(d[p] - br) > DIFF || Math.abs(d[p + 1] - bg) > DIFF || Math.abs(d[p + 2] - bb) > DIFF) hits[row + Math.min(cols - 1, Math.floor((x * cols) / W))]++;
    }
  }
  // One stray pixel in a cell is noise.
  return { cols, rows, cells: Uint8Array.from(hits, (n) => (n > 1 ? 1 : 0)) };
}

/** Nothing on the page at all (two stray specks allowed). */
export function isBlank(m: ContentMap): boolean {
  let n = 0;
  for (const c of m.cells) if (c && ++n > 2) return false;
  return true;
}

/** Empty space kept around the writing. */
const PAD = 0.015;
/** Never keep less than this share of the width or height, so one short line is not blown up. */
const MIN_KEEP = 0.6;

type Area = { x: number; y: number; w: number; h: number };

/**
 * Edges that can go without touching any writing. `gone` areas will print white (erased strips,
 * white-out) and are ignored; `keep` areas (pen marks) always stay.
 */
export function trimBox(m: ContentMap, gone: Area[], keep: Area[]): Box {
  const { cols, rows, cells } = m;
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  const add = (ax0: number, ay0: number, ax1: number, ay1: number) => { x0 = Math.min(x0, ax0); y0 = Math.min(y0, ay0); x1 = Math.max(x1, ax1); y1 = Math.max(y1, ay1); };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!cells[r * cols + c]) continue;
    const a = c / cols, b = r / rows, a1 = (c + 1) / cols, b1 = (r + 1) / rows;
    if (gone.some((g) => a >= g.x && b >= g.y && a1 <= g.x + g.w && b1 <= g.y + g.h)) continue;
    add(a, b, a1, b1);
  }
  for (const k of keep) add(k.x, k.y, k.x + k.w, k.y + k.h);
  if (x1 <= x0 || y1 <= y0) return { l: 0, t: 0, r: 0, b: 0 };
  const side = (lo: number, hi: number): [number, number] => {
    let a = Math.max(0, lo - PAD), b = Math.max(0, 1 - hi - PAD);
    const cut = a + b, most = 1 - MIN_KEEP;
    if (cut > most) { a *= most / cut; b *= most / cut; }
    return [a, b];
  };
  const [l, r] = side(x0, x1), [t, b] = side(y0, y1);
  return { l, t, r, b };
}
