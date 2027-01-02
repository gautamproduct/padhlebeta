import { ENABLED, hasPass, lockedBy, setProof, setProOnly, track } from './paywall';
/**
 * Converter studio: the interactive dark-notes → printable PDF editor.
 * Markup lives in ConverterStudio.astro; this wires it up.
 *
 * Model: a list of pages (from one or more PDFs) with include / invert flags,
 * a Settings object, and cached original renders. The preview and the
 * thumbnails re-apply the enhancement pipeline to cached pixels, so tweaking
 * a slider never re-renders the PDF. Export renders each page at print DPI.
 */

import { getPdfJs, getPdfLib, canvasToBytes, downloadNotesPdf } from './pdf-runtime';
import { applyEnhance, meanLuminance, type Enhance } from './pdf-pixels';
import { nUpGrid, sheetArea } from './pdf-pages-per-sheet';
import { contentMap, isBlank, trimBox, MAP_W, type Box, type ContentMap } from './pdf-content';
import { consumeHandoff, recordRecentTool } from './workspace';

type PdfDoc = Awaited<ReturnType<Awaited<ReturnType<typeof getPdfJs>>['getDocument']>['promise']>;

type Page = {
  id: number;
  /** Joined to a file that was already open (a Pro feature), not part of the first choice. */
  added: boolean;
  doc: PdfDoc;
  pageNo: number;
  widthPt: number;
  heightPt: number;
  include: boolean;
  dark: boolean;
  /** Nothing is written on it. */
  blank?: boolean;
  /** Where the writing is; made when edge trim is first used. */
  map?: ContentMap;
  /** Used when invert mode is "custom". */
  invert: boolean;
  thumb?: ImageData;
  thumbCanvas: HTMLCanvasElement;
  /** Per-page edits in 0–1 page coordinates. */
  edits: Edits;
  redo?: Edits;
  /** Edits removed by Clear page, so Undo can bring them back. */
  cleared?: Edits;
  /** Undo just restored a cleared page: Redo clears it again. */
  reclear?: boolean;
};

type Rect = { x: number; y: number; w: number; h: number };
type Stroke = { c: string; w: number; pts: [number, number][] };
type Edit = { k: 'keep' | 'cover'; r: Rect } | { k: 'pen'; s: Stroke };
type Edits = Edit[];

/** Protect areas keep original pixels, cover areas go white, pen strokes are drawn on top. */
function applyEdits(img: ImageData, orig: ImageData, edits: Edits): ImageData {
  if (!edits.length) return img;
  const W = img.width, H = img.height, d = img.data, o = orig.data;
  for (const e of edits) {
    if (e.k === 'pen') continue;
    const x0 = Math.max(0, Math.floor(e.r.x * W)), y0 = Math.max(0, Math.floor(e.r.y * H));
    const x1 = Math.min(W, Math.ceil((e.r.x + e.r.w) * W)), y1 = Math.min(H, Math.ceil((e.r.y + e.r.h) * H));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * W + x) * 4;
      if (e.k === 'cover') { d[i] = d[i + 1] = d[i + 2] = 255; } else { d[i] = o[i]; d[i + 1] = o[i + 1]; d[i + 2] = o[i + 2]; }
    }
  }
  const pens = edits.filter((e): e is { k: 'pen'; s: Stroke } => e.k === 'pen');
  if (!pens.length) return img;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.putImageData(img, 0, 0);
  for (const { s } of pens) drawStroke(ctx, s, W, H);
  return ctx.getImageData(0, 0, W, H);
}

/** Cut the given share off each edge. */
function cropImage(img: ImageData, { l, t, r, b }: Box): ImageData {
  if (!l && !t && !r && !b) return img;
  const W = img.width, H = img.height;
  const dx = Math.round(W * l), dy = Math.round(H * t);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.putImageData(img, 0, 0);
  return ctx.getImageData(dx, dy, Math.max(1, W - dx - Math.round(W * r)), Math.max(1, H - dy - Math.round(H * b)));
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, W: number, H: number) {
  if (!s.pts.length) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hl = s.c === 'hl';
  ctx.strokeStyle = hl ? 'rgba(255,225,77,0.45)' : s.c;
  ctx.globalCompositeOperation = hl ? 'multiply' : 'source-over';
  ctx.lineWidth = Math.max(1, s.w * W);
  ctx.beginPath();
  ctx.moveTo(s.pts[0][0] * W, s.pts[0][1] * H);
  for (const [x, y] of s.pts.slice(1)) ctx.lineTo(x * W, y * H);
  if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * W + 0.1, s.pts[0][1] * H);
  ctx.stroke();
  ctx.restore();
}

type Settings = Omit<Enhance, 'invert'> & {
  invertMode: 'auto' | 'all' | 'custom' | 'off';
  cols: number;
  rows: number;
  orientation: 'auto' | 'portrait' | 'landscape';
  margin: number;
  gap: number;
  border: boolean;
  paper: 'a4' | 'original';
  quality: number;
  eraseOn: boolean;
  /** % trimmed off every edge (page crop). */
  crop: number;
  /** Leave out pages with nothing on them. */
  skipBlank: boolean;
  /** Cut the empty space around the writing, page by page. */
  autoTrim: boolean;
  numbers: boolean;
  bind: 'none' | 'left' | 'top';
  /** Both-side printing: binding space swaps sides on the back. */
  bothSides: boolean;
  /** Set when the grid came from a "slides per page" preset; re-optimised on orientation/page changes. */
  perPage: number | null;
};

const DEFAULT_ENHANCE = { keepInk: true, forceWhite: true, grayscale: false, brightness: 100, contrast: 110, sharpen: 25, eraseTop: 8, eraseBottom: 6, eraseOn: false };
const DARK_THRESHOLD = 110;
const THUMB_W = 240;
const A4: [number, number] = [595.28, 841.89];
const MM = 72 / 25.4;
const BIND_MM = 12;

/** Small, quick celebration when a PDF downloads. Skipped for reduced-motion users. */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#5a2fd0', '#f2cd6e', '#16a34a', '#1d5fd6', '#f07a1a'];
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden';
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    const x = 50 + (Math.random() - 0.5) * 30, dx = (Math.random() - 0.5) * 90, dy = 60 + Math.random() * 50;
    p.style.cssText = `position:absolute;left:${x}vw;top:38vh;width:8px;height:12px;border-radius:2px;background:${colors[i % colors.length]};opacity:1`;
    box.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}vw,${dy}vh) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}

export function mountStudio(root: HTMLElement) {
  // The editor is moved to <body> below, so look up elements in both places.
  const wsEl = root.querySelector<HTMLElement>('[data-cs-ws]')!;
  const $ = <T extends Element = HTMLElement>(sel: string) => (root.querySelector<T>(sel) ?? wsEl.querySelector<T>(sel))!;
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel), ...(wsEl.parentElement !== root ? wsEl.querySelectorAll<T>(sel) : [])];

  const init = JSON.parse(root.dataset.init || '{}');
  const s: Settings = {
    invertMode: init.invertMode ?? 'auto',
    ...DEFAULT_ENHANCE,
    grayscale: Boolean(init.grayscale),
    cols: 1,
    rows: 1,
    perPage: init.perPage ?? 1,
    orientation: 'auto',
    margin: 10,
    gap: 3,
    border: true,
    paper: init.paper ?? 'a4',
    quality: 150,
    crop: 0,
    skipBlank: true,
    autoTrim: false,
    numbers: false,
    bind: 'none',
    bothSides: false,
  };

  const drop = $('[data-cs-drop]');
  const dropErr = $('[data-cs-drop-error]');
  const input = $<HTMLInputElement>('[data-cs-input]');
  const addInput = $<HTMLInputElement>('[data-cs-add]');
  const more = $('[data-cs-more]');
  const moreInput = $<HTMLInputElement>('[data-cs-more-input]');
  const ws = $('[data-cs-ws]');
  // Portal the full-screen editor to <body> so no transformed/animated
  // ancestor can trap its position: fixed.
  document.body.appendChild(ws);
  const thumbsEl = $<HTMLOListElement>('[data-cs-thumbs]');
  const preview = $<HTMLCanvasElement>('[data-cs-preview]');
  const previewWrap = $('[data-cs-preview-wrap]');
  const previewLabel = $('[data-cs-preview-label]');
  const busy = $('[data-cs-busy]');
  const busyBar = $('[data-cs-busy-bar]');
  const busyText = $('[data-cs-busy-text]');
  const done = $('[data-cs-done]');
  const filenameInput = $<HTMLInputElement>('[data-cs-filename]');

  let pages: Page[] = [];
  let nextId = 1;
  let current = 0; // index into pages
  let view: 'page' | 'sheet' = 'page';
  let showOriginal = false;
  let previewCache: { id: number; img: ImageData } | null = null;
  let lastPreview: ImageData | null = null;
  let lastDownload: { blob: Blob; name: string; list: Page[] } | null = null;
  /** The lock follows the pages inside this PDF, even if more are ticked or added by now. */
  const deliver = (d: { blob: Blob; name: string; list: Page[] }) => { syncPro(d.list); return downloadNotesPdf(d.blob, d.name); };
  let baseName = 'notes';
  /** Nobody wants their notes joined to our sample, so it has no Add button. */
  let sampleOpen = false;
  /** Counts the files opened, to drop whatever was still being read for an earlier one. */
  let opened = 0;
  const markSample = (on: boolean) => { sampleOpen = on; ws.classList.toggle('is-sample', on); };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- helpers ----------
  const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
  /** Pages that set data-images also take screenshots and photos; each one becomes a page. */
  const takesImages = root.dataset.images === 'true';
  const isImage = (f: File) => takesImages && (/^image\//.test(f.type) || /\.(png|jpe?g|webp|heic)$/i.test(f.name));
  /** All chosen images as one PDF, one image per page, so the rest of the editor works unchanged. */
  async function imagesToPdf(imgs: File[]): Promise<Uint8Array> {
    const { PDFDocument } = await getPdfLib();
    const out = await PDFDocument.create();
    for (const f of imgs) {
      const bmp = await createImageBitmap(f).catch(() => { throw new Error(`image:${f.name}`); });
      const k = Math.min(1, Math.sqrt(8_000_000 / (bmp.width * bmp.height))); // phone memory
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      const jpg = await out.embedJpg(await canvasToBytes(c, 'image/jpeg', 0.95));
      const pt = A4[1] / Math.max(c.width, c.height);
      out.addPage([c.width * pt, c.height * pt]).drawImage(jpg, { x: 0, y: 0, width: c.width * pt, height: c.height * pt });
      c.width = 0;
    }
    return out.save();
  }
  const invertFor = (p: Page) =>
    s.invertMode === 'all' ? true : s.invertMode === 'off' ? false : s.invertMode === 'custom' ? p.invert : p.dark;
  const enhanceFor = (p: Page, forThumb = false): Enhance => ({
    invert: invertFor(p),
    keepInk: s.keepInk,
    grayscale: s.grayscale,
    forceWhite: s.forceWhite,
    brightness: s.brightness,
    contrast: s.contrast,
    sharpen: forThumb ? 0 : s.sharpen,
    eraseTop: s.eraseOn ? s.eraseTop : 0,
    eraseBottom: s.eraseOn ? s.eraseBottom : 0,
  });
  const included = () => pages.filter((p) => p.include);
  const perSheet = () => s.cols * s.rows;
  /** What is cut off this page: the crop slider, or the automatic trim where that cuts more. */
  const boxFor = (p: Page): Box => {
    const c = s.crop / 100;
    if (!s.autoTrim || !p.map) return { l: c, t: c, r: c, b: c };
    const gone = p.edits.flatMap((e) => (e.k === 'cover' ? [e.r] : []));
    if (s.eraseOn) gone.push({ x: 0, y: 0, w: 1, h: s.eraseTop / 100 }, { x: 0, y: 1 - s.eraseBottom / 100, w: 1, h: s.eraseBottom / 100 });
    const keep = p.edits.flatMap((e) => {
      if (e.k === 'keep') return [e.r];
      if (e.k !== 'pen') return [];
      const xs = e.s.pts.map((q) => q[0]), ys = e.s.pts.map((q) => q[1]), m = e.s.w;
      return [{ x: Math.min(...xs) - m, y: Math.min(...ys) - m, w: Math.max(...xs) - Math.min(...xs) + 2 * m, h: Math.max(...ys) - Math.min(...ys) + 2 * m }];
    });
    const b = trimBox(p.map, gone, keep);
    return { l: Math.max(c, b.l), t: Math.max(c, b.t), r: Math.max(c, b.r), b: Math.max(c, b.b) };
  };
  const sheetOpts = () => ({ marginMm: s.margin, numbers: s.numbers, bind: s.bind === 'none' ? undefined : { side: s.bind, mm: BIND_MM, flip: s.bind === 'left' && s.bothSides } });
  const pw = (p: Page) => { const b = boxFor(p); return p.widthPt * (1 - b.l - b.r); };
  const ph = (p: Page) => { const b = boxFor(p); return p.heightPt * (1 - b.t - b.b); };
  const cloneImg = (img: ImageData) => new ImageData(new Uint8ClampedArray(img.data), img.width, img.height);

  async function renderToImage(p: Page, targetWidthPx: number): Promise<ImageData> {
    const page = await p.doc.getPage(p.pageNo);
    const vp1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: targetWidthPx / vp1.width });
    const c = document.createElement('canvas');
    // Whole pixels, with the page stretched to fill them exactly: a part-covered last column or row stays white and turns into a dark line once inverted.
    c.width = Math.max(1, Math.round(vp.width));
    c.height = Math.max(1, Math.round(vp.height));
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp, transform: [c.width / vp.width, 0, 0, c.height / vp.height, 0, 0] }).promise;
    page.cleanup();
    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawImage(canvas: HTMLCanvasElement, img: ImageData) {
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext('2d')!.putImageData(img, 0, 0);
  }

  /** Logo remover on, no Pro yet: the strip with the logo from their own page, without and with the remover. Nothing if no strip has anything in it. */
  async function makeProof(list: Page[]): Promise<[HTMLCanvasElement, HTMLCanvasElement] | null> {
    const W = 900;
    for (const p of [...new Set([pages[current], ...list.slice(0, 3)])].filter((q) => q?.include)) {
      const raw = await renderToImage(p, W), e = enhanceFor(p), H = raw.height, a = cloneImg(raw), b = cloneImg(raw);
      applyEnhance(a, { ...e, eraseTop: 0, eraseBottom: 0 }); applyEnhance(b, e);
      const now = applyEdits(a, raw, p.edits), pro = applyEdits(b, raw, p.edits);
      // Where the remover really clears something, in the top and in the bottom half.
      const gone = (y0: number, y1: number) => {
        const r = { n: 0, l: W, t: H, r: 0, b: 0 };
        for (let y = Math.round(y0); y < Math.round(y1); y++) for (let x = 0; x < W; x++) {
          const k = (y * W + x) * 4;
          if (Math.abs(now.data[k] - pro.data[k]) + Math.abs(now.data[k + 1] - pro.data[k + 1]) + Math.abs(now.data[k + 2] - pro.data[k + 2]) > 90) { r.n++; r.l = Math.min(r.l, x); r.r = Math.max(r.r, x); r.t = Math.min(r.t, y); r.b = Math.max(r.b, y); }
        }
        return r;
      };
      const top = gone(0, H / 2), low = gone(H / 2, H), g = top.n >= low.n ? top : low;
      if (g.n < W * 0.25) continue;
      // Zoom in on it, with some of the page around it, and never past the page edge.
      const w = Math.round(Math.min(W, Math.max(W * 0.62, (g.r - g.l) * 1.35))), h = Math.min(H, Math.round(w * 0.44));
      const x = Math.round(Math.max(0, Math.min(W - w, (g.l + g.r - w) / 2))), y = Math.round(Math.max(0, Math.min(H - h, (g.t + g.b - h) / 2)));
      return [now, pro].map((img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(img, -x, -y); return c; }) as [HTMLCanvasElement, HTMLCanvasElement];
    }
    return null;
  }

  // ---------- loading ----------
  async function addFiles(files: File[], replace: boolean, show = false) {
    // While the editor is open it covers the page, so a problem with added files has to be said on top of it.
    const say = (text: string) => {
      if (ws.hidden || !pages.length) {
        dropErr.textContent = text;
        dropErr.hidden = false;
        revealDropError();
        return;
      }
      const note = showBusy(text, 'loading');
      busy.classList.add('is-note');
      const end = () => hideBusy('loading', note);
      setTimeout(end, 8000);
      busy.addEventListener('click', end, { once: true }); // or tap to close it sooner
    };
    const images = files.filter(isImage);
    const pdfs = files.filter((f) => isPdf(f) || isImage(f));
    dropErr.hidden = true;
    if (!pdfs.length) {
      if (files.length) say(takesImages ? `“${files[0].name}” can’t be opened here. Choose screenshots (PNG or JPG) or a PDF.` : `“${files[0].name}” isn’t a PDF. Choose a .pdf file — photos of notes? Use Image to PDF first.`);
      return;
    }
    if (replace) {
      opened++;
      markSample(false);
      pages = [];
      current = 0;
      previewCache = null;
      baseName = isPdf(pdfs[0]) ? pdfs[0].name.replace(/\.pdf$/i, '') || 'notes' : 'screenshot-notes';
      filenameInput.value = `${baseName}-print-ready`;
      // Adding to screenshots usually means more screenshots.
      const withImages = images.length > 0;
      addInput.accept = withImages ? 'image/png,image/jpeg,image/webp,application/pdf,.pdf' : 'application/pdf,.pdf';
      $('[data-cs-add-text]').textContent = withImages ? '+ Add more' : '+ Add PDF';
      // Phones: one kind only, so the phone opens the gallery or the files straight away.
      moreInput.accept = withImages ? 'image/png,image/jpeg,image/webp' : 'application/pdf,.pdf';
      $('[data-cs-more-label]').textContent = withImages ? 'Add images' : 'Add PDF';
    }
    const mine = opened;
    openWorkspace();
    const job = showBusy(images.length ? 'Reading your screenshots…' : 'Reading your PDF…', 'loading');
    const pdfjs = await getPdfJs();
    const fresh: Page[] = [];
    const bad: { name: string; locked: boolean }[] = []; // said once the files that do open are in
    let firstOpened = '';
    const isLocked = (err: any) => /password/i.test(String(err?.message ?? ''));
    try {
      for (const f of pdfs) {
        if (isImage(f) && f !== images[0]) continue; // all images load together, in the order chosen
        let doc;
        try {
          doc = await pdfjs.getDocument({ data: isImage(f) ? await imagesToPdf(images) : await f.arrayBuffer() }).promise;
        } catch (err) {
          if (pdfs.length === 1 || isImage(f)) throw err;
          bad.push({ name: f.name, locked: isLocked(err) });
          continue;
        }
        firstOpened ||= f.name;
        for (let n = 1; n <= doc.numPages; n++) {
          const pg = await doc.getPage(n);
          const vp = pg.getViewport({ scale: 1 });
          const canvas = document.createElement('canvas');
          fresh.push({ id: nextId++, added: !replace, doc, pageNo: n, widthPt: vp.width, heightPt: vp.height, include: true, dark: false, invert: false, thumbCanvas: canvas, edits: [] });
        }
      }
    } catch (err: any) {
      if (mine !== opened) return;
      hideBusy('loading', job);
      if (!pages.length) closeWorkspace();
      const msg = String(err?.message ?? '');
      say(msg.startsWith('image:')
        ? `“${msg.slice(6)}” could not be opened. Use a PNG or JPG screenshot.`
        : /password/i.test(msg)
        ? 'This PDF is password-protected. Open it, save a copy without the password, then try again.'
        : 'This file looks damaged or isn’t a real PDF. Try downloading it again from your coaching app.');
      return;
    }
    if (mine !== opened) return; // another file was opened while this one was being read
    const names = bad.map((b) => `“${b.name}”`).join(', ').replace(/, (?=[^,]*$)/, ' and ');
    const out = fresh.length ? (bad.length > 1 ? ', so they were left out' : ', so it was left out') : '';
    const leftOut = !bad.length ? ''
      : bad.length > 1 ? `${names} could not be opened${out}. They are password-protected or damaged.`
      : bad[0].locked ? `${names} is password-protected${out}. Open it, save a copy without the password, then try again.`
      : `${names} looks damaged or isn’t a real PDF${out}. Try downloading it again from your coaching app.`;
    if (replace && bad.length && /\.pdf$/i.test(firstOpened)) { // not the name of a file that was left out
      baseName = firstOpened.replace(/\.pdf$/i, '') || 'notes';
      filenameInput.value = `${baseName}-print-ready`;
    }
    if (!fresh.length) { // none of the files could be opened
      hideBusy('loading', job);
      if (!pages.length) closeWorkspace();
      say(leftOut);
      return;
    }
    pages.push(...fresh);
    if (show) current = pages.length - fresh.length;
    buildThumbs();
    if (show) markCurrent();
    updateSummary();
    // Render thumbnails progressively; detect dark pages as we go.
    for (let i = 0; i < fresh.length; i++) {
      const p = fresh[i];
      if (busyMode === 'loading' && busyJob === job) {
        busyText.textContent = `Reading page ${i + 1} of ${fresh.length}…`;
        busyBar.style.width = `${((i + 1) / fresh.length) * 100}%`;
      }
      p.thumb = await renderToImage(p, THUMB_W);
      p.dark = meanLuminance(p.thumb) < DARK_THRESHOLD;
      p.invert = p.dark;
      await checkBlank(p, p.thumb);
      paintThumb(p);
      if (i === 0) { applyPerPage(); syncControls(); updateSummary(); hideBusy('loading', job); renderPreview(); if (leftOut && mine === opened && busyMode !== 'export') say(leftOut); }
    }
    hideBusy('loading', job);
    // A file with nothing but blank pages: keep them rather than leave nothing to print.
    if (pages.length && pages.every((p) => p.blank)) setSkipBlank(false);
    if (s.autoTrim) await mapPages();
    syncControls();
    renderPreview();
    updateSummary();
  }

  // ---------- blank pages and edge trim ----------
  /** Small render first; only pages that look empty get the closer look. */
  async function checkBlank(p: Page, small: ImageData) {
    p.blank = isBlank(contentMap(small)) && isBlank((p.map = contentMap(await renderToImage(p, MAP_W))));
    if (p.blank && s.skipBlank) setInclude(p, false);
  }
  function setInclude(p: Page, on: boolean) {
    p.include = on;
    const li = thumbsEl.querySelector(`[data-id="${p.id}"]`);
    li?.classList.toggle('is-excluded', !on);
    const box = li?.querySelector<HTMLInputElement>('.cs-t__inc');
    if (box) box.checked = on;
  }
  function setSkipBlank(on: boolean) {
    s.skipBlank = on;
    pages.forEach((p) => { if (p.blank) setInclude(p, !on); });
  }
  let mapJob = 0;
  let mapping = '';
  /** Find the writing on every page. Runs in the background; a newer run replaces it. */
  async function mapPages() {
    const job = ++mapJob;
    const todo = pages.filter((p) => !p.map);
    for (let i = 0; i < todo.length; i++) {
      if (job !== mapJob || !s.autoTrim) { mapping = ''; return; }
      mapping = `Checking page ${i + 1} of ${todo.length}…`;
      $('[data-cs-trim-note]').textContent = mapping;
      todo[i].map ??= contentMap(await renderToImage(todo[i], MAP_W));
    }
    if (job !== mapJob) return;
    mapping = '';
    onChange();
  }

  // ---------- thumbnails ----------
  function buildThumbs() {
    thumbsEl.replaceChildren(
      ...pages.map((p, i) => {
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.id = String(p.id);
        li.className = (i === current ? 'is-current ' : '') + (p.include ? '' : 'is-excluded');
        li.title = `Page ${i + 1}`;
        const inc = document.createElement('input');
        inc.type = 'checkbox';
        inc.className = 'cs-t__inc';
        inc.checked = p.include;
        inc.setAttribute('aria-label', `Include page ${i + 1}`);
        inc.addEventListener('click', (e) => e.stopPropagation());
        inc.addEventListener('change', () => { p.include = inc.checked; li.classList.toggle('is-excluded', !p.include); updateSummary(); renderPreview(); });
        const foot = document.createElement('div');
        foot.className = 'cs-t__foot';
        const label = document.createElement('span');
        label.textContent = `${i + 1}`;
        const inv = document.createElement('button');
        inv.type = 'button';
        inv.className = 'cs-t__inv';
        inv.textContent = '◐';
        inv.title = 'Invert this page';
        inv.setAttribute('aria-pressed', String(invertFor(p)));
        inv.setAttribute('aria-label', `Invert page ${i + 1}`);
        inv.addEventListener('click', (e) => {
          e.stopPropagation();
          // Any per-page choice switches the whole document to "custom".
          if (s.invertMode !== 'custom') { pages.forEach((q) => (q.invert = invertFor(q))); setInvertMode('custom'); }
          p.invert = !p.invert;
          inv.setAttribute('aria-pressed', String(p.invert));
          paintThumb(p);
          if (pages[current] === p) renderPreview();
        });
        foot.append(label, inv);
        li.append(p.thumbCanvas, inc, foot);
        li.addEventListener('click', () => { current = pages.indexOf(p); markCurrent(); renderPreview(); });
        li.addEventListener('dragstart', (e) => { li.classList.add('is-dragging'); e.dataTransfer?.setData('text/plain', String(p.id)); });
        li.addEventListener('dragend', () => li.classList.remove('is-dragging'));
        li.addEventListener('dragover', (e) => e.preventDefault());
        li.addEventListener('drop', (e) => {
          e.preventDefault();
          const fromId = Number(e.dataTransfer?.getData('text/plain'));
          const from = pages.findIndex((q) => q.id === fromId);
          const to = pages.indexOf(p);
          if (from < 0 || from === to) return;
          const cur = pages[current];
          pages.splice(to, 0, ...pages.splice(from, 1));
          current = pages.indexOf(cur);
          buildThumbs();
          renderPreview();
        });
        return li;
      })
    );
  }

  function markCurrent() {
    queueMicrotask(() => syncUndo());
    Array.from(thumbsEl.children).forEach((li, i) => li.classList.toggle('is-current', i === current));
    (thumbsEl.children[current] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function paintThumb(p: Page) {
    if (!p.thumb) return;
    let img = cloneImg(p.thumb);
    applyEnhance(img, enhanceFor(p, true));
    img = cropImage(applyEdits(img, p.thumb, p.edits), boxFor(p));
    drawImage(p.thumbCanvas, img);
    const li = thumbsEl.querySelector(`[data-id="${p.id}"] .cs-t__inv`);
    li?.setAttribute('aria-pressed', String(invertFor(p)));
  }

  let thumbJob = 0;
  function repaintAllThumbs() {
    const job = ++thumbJob;
    let i = 0;
    const step = () => {
      if (job !== thumbJob) return;
      const end = Math.min(pages.length, i + 12);
      for (; i < end; i++) paintThumb(pages[i]);
      if (i < pages.length) requestAnimationFrame(step);
      else if (view === 'sheet') renderSheet(); // sheet preview is composed from thumbnails
    };
    requestAnimationFrame(step);
  }

  // ---------- preview ----------
  let previewJob = 0;
  async function renderPreview() {
    const job = ++previewJob;
    previewWrap.classList.toggle('has-number', s.numbers && view === 'sheet');
    if (!pages.length) return;
    current = Math.max(0, Math.min(current, pages.length - 1));
    if (view === 'sheet') return renderSheet();
    const p = pages[current];
    const want = Math.min(1100, Math.round(previewWrap.clientWidth * Math.min(2, devicePixelRatio || 1)));
    if (!previewCache || previewCache.id !== p.id || previewCache.img.width < want * 0.8) {
      const img = await renderToImage(p, Math.max(400, want));
      if (job !== previewJob) return;
      previewCache = { id: p.id, img };
    }
    let img = cloneImg(previewCache.img);
    if (!showOriginal) { applyEnhance(img, enhanceFor(p)); img = applyEdits(img, previewCache.img, p.edits); }
    lastPreview = img;
    drawImage(preview, img);
    const cut = boxFor(p);
    if ((cut.l || cut.t || cut.r || cut.b) && !showOriginal) {
      const ctx = preview.getContext('2d')!, W = preview.width, H = preview.height;
      const x0 = W * cut.l, y0 = H * cut.t, x1 = W * (1 - cut.r), y1 = H * (1 - cut.b);
      ctx.save();
      ctx.fillStyle = 'rgba(31,26,51,0.38)';
      ctx.fillRect(0, 0, W, y0); ctx.fillRect(0, y1, W, H - y1); ctx.fillRect(0, y0, x0, y1 - y0); ctx.fillRect(x1, y0, W - x1, y1 - y0);
      ctx.strokeStyle = '#3b5bdb'; ctx.lineWidth = Math.max(2, W / 300); ctx.setLineDash([10, 6]);
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
    }
    fitPreview();
    previewLabel.textContent = showOriginal
      ? 'Original'
      : `Page ${current + 1} of ${pages.length}${p.include ? '' : p.blank ? ' · blank, left out' : ' · excluded'}${invertFor(p) ? ' · inverted' : ''}`;
  }

  function sheetGeometry() {
    const first = included()[0] ?? pages[0];
    const fit = (sheet: [number, number]) => {
      const g = s.gap * MM, a = sheetArea(sheet, 0, sheetOpts());
      const cellW = (a.w - g * (s.cols - 1)) / s.cols;
      const cellH = (a.h - g * (s.rows - 1)) / s.rows;
      // Whole-page shape, so trimming one page does not turn every sheet around.
      return { sheet, cellW, cellH, g, scale: Math.min(cellW / first.widthPt, cellH / first.heightPt) };
    };
    const portrait = fit(A4);
    const landscape = fit([A4[1], A4[0]]);
    return s.orientation === 'portrait' ? portrait : s.orientation === 'landscape' ? landscape : landscape.scale > portrait.scale ? landscape : portrait;
  }

  function renderSheet() {
    const inc = included();
    if (!inc.length) { previewLabel.textContent = 'No pages selected'; return; }
    const g = sheetGeometry();
    const scale = Math.min(1000 / g.sheet[0], 1000 / g.sheet[1]);
    preview.width = Math.round(g.sheet[0] * scale);
    preview.height = Math.round(g.sheet[1] * scale);
    const ctx = preview.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, preview.width, preview.height);
    const pos = Math.max(0, inc.indexOf(pages[current]));
    const sheetIdx = Math.floor(pos / perSheet());
    const a = sheetArea(g.sheet, sheetIdx, sheetOpts());
    const slice = inc.slice(sheetIdx * perSheet(), (sheetIdx + 1) * perSheet());
    slice.forEach((p, i) => {
      const col = i % s.cols, row = Math.floor(i / s.cols);
      const k = Math.min(g.cellW / pw(p), g.cellH / ph(p));
      const w = pw(p) * k, h = ph(p) * k;
      const x = a.x + col * (g.cellW + g.g) + (g.cellW - w) / 2;
      const y = a.y + row * (g.cellH + g.g) + (g.cellH - h) / 2;
      if (p.thumbCanvas.width) ctx.drawImage(p.thumbCanvas, x * scale, y * scale, w * scale, h * scale);
      if (s.border) { ctx.strokeStyle = '#b3b3b3'; ctx.lineWidth = 1; ctx.strokeRect(x * scale, y * scale, w * scale, h * scale); }
    });
    if (s.bind !== 'none') {
      // Guide only: shows where the holes or staples go. Not printed.
      const b = BIND_MM * MM * scale, W = preview.width, H = preview.height;
      const right = s.bind === 'left' && s.bothSides && sheetIdx % 2 === 1;
      const r: [number, number, number, number] = s.bind === 'top' ? [0, 0, W, b] : [right ? W - b : 0, 0, b, H];
      ctx.save();
      ctx.fillStyle = 'rgba(59,91,219,0.12)'; ctx.fillRect(...r);
      ctx.strokeStyle = '#3b5bdb'; ctx.lineWidth = 2; ctx.setLineDash([10, 6]);
      ctx.beginPath();
      if (s.bind === 'top') { ctx.moveTo(0, b); ctx.lineTo(W, b); } else { const x = right ? W - b : b; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      ctx.stroke(); ctx.restore();
    }
    if (s.numbers) {
      ctx.fillStyle = '#333'; ctx.font = `700 ${10 * scale}px Helvetica, Arial, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(String(sheetIdx + 1), (a.x + a.w / 2) * scale, preview.height - 3.5 * MM * scale);
      ctx.textAlign = 'start';
    }
    fitPreview();
    const sheets = Math.ceil(inc.length / perSheet());
    previewLabel.textContent = `Printed sheet ${sheetIdx + 1} of ${sheets} · A4 ${g.sheet[0] > g.sheet[1] ? 'landscape' : 'portrait'}`;
  }

  /**
   * For a "slides per page" preset, choose the rows × columns (and, in Auto,
   * the orientation) that makes each slide as large as possible — e.g. two
   * 16:9 slides stack top-and-bottom on portrait A4.
   */
  function applyPerPage() {
    const n = s.perPage;
    if (!n) return;
    const ref = included()[0] ?? pages[0];
    const pw = ref?.widthPt ?? 960, ph = ref?.heightPt ?? 540;
    const sheets: [number, number][] =
      s.orientation === 'portrait' ? [A4] : s.orientation === 'landscape' ? [[A4[1], A4[0]]] : [A4, [A4[1], A4[0]]];
    let best = { cols: 1, rows: n, scale: -1 };
    for (let cols = 1; cols <= Math.min(8, n); cols++) {
      if (n % cols) continue;
      const rows = n / cols;
      if (rows > 8) continue;
      for (const sh of sheets) {
        const g = s.gap * MM, a = sheetArea(sh, 0, sheetOpts());
        const cellW = (a.w - g * (cols - 1)) / cols;
        const cellH = (a.h - g * (rows - 1)) / rows;
        const scale = Math.min(cellW / pw, cellH / ph);
        if (scale > best.scale) best = { cols, rows, scale };
      }
    }
    s.cols = best.cols;
    s.rows = best.rows;
  }

  /** Scale the preview canvas (CSS size) to fit its box without cropping. */
  function fitPreview() {
    if (!preview.width || !previewWrap.clientWidth) return;
    // Fit inside the padded content box so the page never touches or crosses the edge.
    const cs = getComputedStyle(previewWrap);
    const w = previewWrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = previewWrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const k = Math.min(w / preview.width, h / preview.height);
    preview.style.width = `${Math.max(1, preview.width * k)}px`;
    preview.style.height = `${Math.max(1, preview.height * k)}px`;
  }

  /** Free to try and preview. Downloading needs Pro with the logo remover on, or when added pages are joined to the first ones.
   *  Only added pages left means the first file was swapped for another one, which is free. */
  function syncPro(list = included()) { setProOnly(s.eraseOn ? 'logo' : list.some((p) => p.added) && list.some((p) => !p.added) ? 'add' : null); }
  /** The added pages by the numbers shown under them: "page 4", "pages 4 and 5", "pages 31 to 70". */
  function addedPages() {
    const n = pages.flatMap((p, i) => (p.added ? [i + 1] : []));
    const last = n[n.length - 1];
    if (last - n[0] !== n.length - 1) return 'the pages you added';
    return n.length === 1 ? `page ${last}` : `pages ${n[0]} ${n.length === 2 ? 'and' : 'to'} ${last}`;
  }

  // ---------- summary ----------
  function updateSummary() {
    syncPro();
    const n = included().length;
    const sheets = s.paper === 'original' && perSheet() === 1 ? n : Math.ceil(n / perSheet());
    $('[data-cs-summary]').textContent = n ? `${n} page${n === 1 ? '' : 's'} → ${sheets} sheet${sheets === 1 ? '' : 's'}` : 'No pages selected';
    const saved = n > 1 && sheets < n ? Math.round((1 - sheets / n) * 100) : 0;
    $('[data-cs-summary-sub]').textContent = `${perSheet()} per page · ${s.paper === 'a4' || perSheet() > 1 ? 'A4' : 'original size'}${saved ? ` · ${saved}% paper saved` : ''}`;
    const out = pages.filter((p) => p.blank && !p.include).length;
    $('[data-cs-selected]').textContent = out ? `${n} of ${pages.length} pages · ${out} blank left out` : `${n} of ${pages.length} pages selected`;
    $<HTMLButtonElement>('[data-cs-download]').disabled = n === 0;
    $('[data-cs-file]').textContent = `${baseName}.pdf · ${pages.length} page${pages.length === 1 ? '' : 's'}`;
  }

  // ---------- controls ----------
  function syncControls() {
    $$<HTMLButtonElement>('[data-cs-invert]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csInvert === s.invertMode)));
    $$<HTMLButtonElement>('[data-cs-orient]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csOrient === s.orientation)));
    $$<HTMLButtonElement>('[data-cs-paper]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csPaper === s.paper)));
    $$<HTMLButtonElement>('[data-cs-bind]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csBind === s.bind)));
    $('[data-cs-both]').hidden = s.bind !== 'left';
    $('[data-cs-bind-note]').hidden = s.bind === 'none';
    const blanks = pages.filter((p) => p.blank).length, them = blanks === 1 ? 'page' : 'pages';
    $('[data-cs-blank-note]').textContent = !blanks ? 'No blank pages in this file' : s.skipBlank ? `${blanks} blank ${them} left out` : `${blanks} blank ${them} will print`;
    $('[data-cs-trim-note]').textContent = mapping || 'Cuts empty space so writing prints bigger';
    $$<HTMLButtonElement>('[data-cs-quality]').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.csQuality) === s.quality)));
    $$<HTMLButtonElement>('[data-cs-view]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csView === view)));
    $$<HTMLButtonElement>('[data-cs-count]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.csCount) === s.cols * s.rows)));
    $$<HTMLInputElement | HTMLSelectElement>('[data-cs-set]').forEach((el) => {
      const key = el.dataset.csSet as keyof Settings;
      if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = Boolean(s[key]);
      else el.value = String(s[key]);
      const out = wsEl.querySelector(`[data-cs-out="${key}"]`);
      if (out) out.textContent = key === 'margin' || key === 'gap' ? `${s[key]} mm` : key === 'crop' ? (s.crop ? `${s.crop}%` : 'Off') : `${s[key]}%`;
    });
    $<HTMLInputElement>('[data-cs-erase-toggle]').checked = s.eraseOn; syncPro();
    $$('[data-cs-pro]').forEach((t) => (t.hidden = !ENABLED || hasPass()));
    $('[data-cs-erase]').hidden = !s.eraseOn;
    const notes: Record<Settings['invertMode'], string> = {
      auto: 'Only dark pages are inverted. White pages stay as they are.',
      all: 'Every page is inverted.',
      custom: 'Use the ◐ Invert button on each page below.',
      off: 'Colours are kept as they are.',
    };
    $('[data-cs-invert-note]').textContent = notes[s.invertMode];
    $('[data-cs-paper-note]').textContent = s.paper === 'a4' ? 'Pages are fitted and centred on A4 — print at 100% scale.' : 'Keeps each page’s original size (A4 is still used when slides per page is more than 1).';
  }

  function setInvertMode(m: Settings['invertMode']) {
    s.invertMode = m;
    syncControls();
  }

  let pending = 0;
  function onChange(all = true) {
    syncControls();
    updateSummary();
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (all) repaintAllThumbs();
      renderPreview();
    });
  }

  wsEl.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-cs-set]').forEach((el) => {
    const key = el.dataset.csSet as keyof Settings;
    el.addEventListener('input', () => {
      (s as any)[key] = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : Number(el.value);
      if (key === 'cols' || key === 'rows') s.perPage = null; // manual grid wins
      if (key === 'skipBlank') setSkipBlank(s.skipBlank);
      if (key === 'numbers' && s.numbers) s.paper = 'a4';
      if (key === 'numbers') applyPerPage();
      if (key === 'autoTrim' && s.autoTrim && pages.some((p) => !p.map)) void mapPages();
      if (key === 'margin' || key === 'gap' || key === 'crop') applyPerPage();
      const layoutOnly = ['cols', 'rows', 'margin', 'gap', 'border', 'skipBlank', 'numbers', 'bothSides'].includes(key);
      if (layoutOnly) view = 'sheet';
      onChange(!layoutOnly);
    });
  });
  $<HTMLInputElement>('[data-cs-erase-toggle]').addEventListener('change', (e) => {
    const box = e.target as HTMLInputElement;
    // Free to try and preview; downloading a logo-removed PDF needs Pro.
    if (box.checked && ENABLED && !hasPass()) track('logo_try');
    s.eraseOn = box.checked; onChange();
  });
  $$<HTMLButtonElement>('[data-cs-invert]').forEach((b) => b.addEventListener('click', () => {
    const m = b.dataset.csInvert as Settings['invertMode'];
    if (m === 'custom' && s.invertMode !== 'custom') pages.forEach((q) => (q.invert = invertFor(q)));
    setInvertMode(m);
    onChange();
  }));
  $$<HTMLButtonElement>('[data-cs-count]').forEach((b) => b.addEventListener('click', () => {
    s.perPage = Number(b.dataset.csCount);
    applyPerPage();
    view = 'sheet';
    onChange(false);
  }));
  $$<HTMLButtonElement>('[data-cs-orient]').forEach((b) => b.addEventListener('click', () => {
    s.orientation = b.dataset.csOrient as Settings['orientation'];
    applyPerPage();
    view = 'sheet';
    onChange(false);
  }));
  $$<HTMLButtonElement>('[data-cs-paper]').forEach((b) => b.addEventListener('click', () => {
    s.paper = b.dataset.csPaper as Settings['paper'];
    // Original size has no free margin for a number or holes.
    if (s.paper === 'original') { s.numbers = false; s.bind = 'none'; applyPerPage(); }
    onChange(false);
  }));
  $$<HTMLButtonElement>('[data-cs-bind]').forEach((b) => b.addEventListener('click', () => {
    s.bind = b.dataset.csBind as Settings['bind'];
    if (s.bind !== 'none') s.paper = 'a4';
    applyPerPage();
    view = 'sheet';
    onChange(false);
  }));
  $$<HTMLButtonElement>('[data-cs-quality]').forEach((b) => b.addEventListener('click', () => { s.quality = Number(b.dataset.csQuality); syncControls(); }));
  $$<HTMLButtonElement>('[data-cs-view]').forEach((b) => b.addEventListener('click', () => { view = b.dataset.csView as typeof view; syncControls(); renderPreview(); }));
  $('[data-cs-reset-enhance]').addEventListener('click', () => { Object.assign(s, DEFAULT_ENHANCE, { invertMode: 'auto' }); onChange(); });
  $('[data-cs-all]').addEventListener('click', () => { if (pages.some((p) => p.blank)) s.skipBlank = false; pages.forEach((p) => (p.include = true)); buildThumbs(); onChange(false); });
  $('[data-cs-none]').addEventListener('click', () => { pages.forEach((p) => (p.include = false)); buildThumbs(); onChange(false); });

  $$<HTMLButtonElement>('[data-cs-tab]').forEach((b) => b.addEventListener('click', () => {
    $$<HTMLButtonElement>('[data-cs-tab]').forEach((t) => t.setAttribute('aria-selected', String(t === b)));
    $$('[data-cs-pane]').forEach((p) => (p.hidden = p.dataset.csPane !== b.dataset.csTab));
    if (b.dataset.csTab === 'layout') { view = 'sheet'; syncControls(); renderPreview(); }
  }));

  const orig = $('[data-cs-original]');
  const holdOn = () => { showOriginal = true; if (view === 'sheet') { view = 'page'; syncControls(); } renderPreview(); };
  const holdOff = () => { if (!showOriginal) return; showOriginal = false; renderPreview(); };
  orig.addEventListener('pointerdown', holdOn);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => orig.addEventListener(ev, holdOff));
  orig.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') holdOn(); });
  orig.addEventListener('keyup', holdOff);

  // ---------- page edits: protect / cover / draw ----------
  let tool: 'none' | 'keep' | 'cover' | 'pen' = 'none';
  let penColor = '#1f1a33';
  let penSize: 's' | 'm' | 'l' = 'm';
  const PEN_W = { s: 0.0025, m: 0.004, l: 0.007 }, HL_W = { s: 0.012, m: 0.018, l: 0.028 };
  const pensEl = $('[data-cs-pens]');
  const setTool = (t: typeof tool) => {
    tool = t;
    previewWrap.dataset.tool = t;
    $('[data-cs-edit]').dataset.tool = t;
    $$<HTMLButtonElement>('[data-cs-tool]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.csTool === t)));
    pensEl.hidden = t !== 'pen';
    $('[data-cs-edit-hint]').textContent = {
      none: 'Optional: fix a page before you download.',
      keep: 'Keep colour: drag a box over a diagram or photo — it stays in its original colours.',
      cover: 'Drag a box over a logo, watermark or anything you don’t want printed — it turns white.',
      pen: 'Pick a colour and draw on the page to underline or mark. Undo removes the last mark.',
    }[t];
    if (t !== 'none' && view === 'sheet') { view = 'page'; syncControls(); renderPreview(); }
  };
  $$<HTMLButtonElement>('[data-cs-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.csTool as typeof tool)));
  $$<HTMLButtonElement>('[data-cs-pen]').forEach((b) => b.addEventListener('click', () => {
    penColor = b.dataset.csPen!;
    $$<HTMLButtonElement>('[data-cs-pen]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  }));
  const refreshPage = (p: Page) => { renderPreview(); paintThumb(p); if (view === 'sheet') renderSheet(); syncUndo(); };
  $$<HTMLButtonElement>('[data-cs-pen-size]').forEach((b) => b.addEventListener('click', () => {
    penSize = b.dataset.csPenSize as typeof penSize;
    $$<HTMLButtonElement>('[data-cs-pen-size]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  }));
  const syncUndo = () => {
    const p = pages[current];
    $<HTMLButtonElement>('[data-cs-undo]').disabled = !p?.edits.length && !p?.cleared?.length;
    $<HTMLButtonElement>('[data-cs-redo]').disabled = !p?.redo?.length && !p?.reclear;
    $<HTMLButtonElement>('[data-cs-clear]').disabled = !p?.edits.length;
  };
  $('[data-cs-undo]').addEventListener('click', () => {
    const p = pages[current]; if (!p) return;
    if (!p.edits.length && p.cleared?.length) { p.edits = p.cleared; p.cleared = undefined; p.reclear = true; refreshPage(p); return; }
    p.reclear = false;
    const e = p.edits.pop(); if (e) { (p.redo ??= []).push(e); refreshPage(p); }
  });
  $('[data-cs-redo]').addEventListener('click', () => { const p = pages[current]; if (p?.reclear && p.edits.length) { p.reclear = false; p.cleared = p.edits; p.edits = []; refreshPage(p); return; } const e = p?.redo?.pop(); if (e) { p.edits.push(e); refreshPage(p); } });
  $('[data-cs-clear]').addEventListener('click', () => { const p = pages[current]; if (p?.edits.length) { p.cleared = p.edits; p.edits = []; p.redo = []; p.reclear = false; refreshPage(p); } });

  const toPage = (e: PointerEvent): [number, number] => {
    const r = preview.getBoundingClientRect();
    return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
  };
  let drag: { start: [number, number]; stroke?: Stroke } | null = null;
  const drawOverlay = (end: [number, number]) => {
    if (!lastPreview || !drag) return;
    const ctx = preview.getContext('2d')!;
    ctx.putImageData(lastPreview, 0, 0);
    const W = preview.width, H = preview.height;
    if (drag.stroke) { drawStroke(ctx, drag.stroke, W, H); return; }
    const [x0, y0] = drag.start;
    ctx.save();
    ctx.fillStyle = tool === 'cover' ? 'rgba(255,255,255,0.85)' : 'rgba(90,47,208,0.12)';
    ctx.strokeStyle = tool === 'cover' ? '#d9302c' : '#5a2fd0';
    ctx.lineWidth = Math.max(2, W / 400);
    ctx.setLineDash([8, 6]);
    const rx = Math.min(x0, end[0]) * W, ry = Math.min(y0, end[1]) * H, rw = Math.abs(end[0] - x0) * W, rh = Math.abs(end[1] - y0) * H;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.restore();
  };
  preview.addEventListener('pointerdown', (e) => {
    if (tool === 'none' || view !== 'page' || showOriginal || !pages.length) return;
    e.preventDefault();
    preview.setPointerCapture(e.pointerId);
    const pt = toPage(e);
    drag = { start: pt, stroke: tool === 'pen' ? { c: penColor, w: (penColor === 'hl' ? HL_W : PEN_W)[penSize], pts: [pt] } : undefined };
    drawOverlay(pt);
  });
  preview.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const pt = toPage(e);
    if (drag.stroke) drag.stroke.pts.push(pt);
    drawOverlay(pt);
  });
  const endDrag = (e: PointerEvent) => {
    if (!drag) return;
    const p = pages[current];
    const pt = toPage(e);
    const before = p.edits.length;
    if (drag.stroke) p.edits.push({ k: 'pen', s: drag.stroke });
    else {
      const r = { x: Math.min(drag.start[0], pt[0]), y: Math.min(drag.start[1], pt[1]), w: Math.abs(pt[0] - drag.start[0]), h: Math.abs(pt[1] - drag.start[1]) };
      if (r.w > 0.005 && r.h > 0.005) p.edits.push({ k: tool as 'keep' | 'cover', r });
    }
    if (p.edits.length > before) { p.redo = []; p.cleared = undefined; p.reclear = false; }
    drag = null;
    refreshPage(p);
    const bar = $('[data-cs-edit]'); bar.classList.remove('is-saved'); void bar.offsetWidth; bar.classList.add('is-saved');
  };
  preview.addEventListener('pointerup', endDrag);
  preview.addEventListener('pointercancel', () => { drag = null; renderPreview(); });

  // Keyboard: ←/→ move between pages, Esc closes.
  ws.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (t.matches('input, select, textarea')) return;
    if (e.key === 'ArrowRight' && current < pages.length - 1) { current++; markCurrent(); renderPreview(); }
    if (e.key === 'ArrowLeft' && current > 0) { current--; markCurrent(); renderPreview(); }
    if (e.key === 'Escape') closeWorkspace();
  });

  // ---------- open / close ----------
  function openWorkspace() {
    if (!ws.hidden) return;
    ws.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    if (!history.state?.pbws) history.pushState({ pbws: 1 }, '');
    syncControls();
    (ws.querySelector('[data-cs-close]') as HTMLElement).focus();
  }
  function closeWorkspace(fromBack = false) {
    if (!fromBack && history.state?.pbws) { history.back(); return; }
    ws.hidden = true;
    document.documentElement.style.overflow = '';
    drop.scrollIntoView({ block: 'center' });
  }
  /** The browser puts the old scroll position back after the editor closes, which can leave the message below the screen. */
  function revealDropError(tries = 0) {
    if (dropErr.hidden || tries > 12) return;
    const b = dropErr.getBoundingClientRect();
    if (ws.hidden && (b.top < 70 || b.bottom > innerHeight - 16)) dropErr.scrollIntoView({ block: 'center' });
    setTimeout(() => revealDropError(tries + 1), 50);
  }
  $('[data-cs-close]').addEventListener('click', () => closeWorkspace());
  // Back from the editor lands on a state without pbws. Closing the paywall (which also uses history) lands back ON pbws — keep the editor open then.
  addEventListener('popstate', () => {
    if (ws.hidden || history.state?.pbws) return;
    // Back while a message is showing closes the message, not the editor.
    if (!busy.hidden && busy.classList.contains('is-note')) { hideBusy(); history.forward(); return; }
    closeWorkspace(true);
  });
  $('[data-cs-restart]').addEventListener('click', () => { closeWorkspace(); pages = []; thumbsEl.replaceChildren(); input.click(); });

  // ---------- busy ----------
  // Loading and exporting both use the overlay; each only closes its own.
  let busyMode: 'loading' | 'export' | null = null;
  /** Every message gets a number, so a job that is still running can't change or close a newer one. */
  let busyJob = 0;
  function showBusy(text: string, mode: 'loading' | 'export' = 'loading') { busyMode = mode; busy.hidden = false; done.hidden = true; busyText.textContent = text; busyBar.style.width = '0%'; busy.classList.remove('is-note'); return ++busyJob; }
  function hideBusy(mode?: 'loading' | 'export', job = busyJob) { if ((mode && busyMode !== mode) || job !== busyJob) return; busyMode = null; busy.hidden = true; }
  $('[data-cs-back]').addEventListener('click', () => hideBusy());
  $('[data-cs-again]').addEventListener('click', () => { if (lastDownload) void deliver(lastDownload); });

  // ---------- export ----------
  $('[data-cs-download]').addEventListener('click', async () => {
    const list = included();
    if (!list.length) return;
    showBusy('Preparing your PDF…', 'export');
    try {
      const { PDFDocument } = await getPdfLib();
      const out = await PDFDocument.create();
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        // Export started before this page was checked.
        if (p.blank === undefined) { await checkBlank(p, await renderToImage(p, THUMB_W)); if (!p.include && (i < list.length - 1 || out.getPageCount())) continue; }
        if (s.autoTrim) p.map ??= contentMap(await renderToImage(p, MAP_W));
        busyText.textContent = `Converting page ${i + 1} of ${list.length}…`;
        busyBar.style.width = `${(i / list.length) * 90}%`;
        // Cap pixels for iOS canvas limits.
        let widthPx = (p.widthPt * s.quality) / 72;
        const area = widthPx * ((p.heightPt * s.quality) / 72);
        if (area > 14_000_000) widthPx *= Math.sqrt(14_000_000 / area);
        let img = await renderToImage(p, Math.round(widthPx));
        // Thumbnail not analysed yet (export started while loading): detect now.
        if (!p.thumb) { p.dark = meanLuminance(img) < DARK_THRESHOLD; p.invert = p.dark; }
        const src = p.edits.length ? cloneImg(img) : img;
        applyEnhance(img, enhanceFor(p));
        img = cropImage(applyEdits(img, src, p.edits), boxFor(p));
        const c = document.createElement('canvas');
        drawImage(c, img);
        const jpg = await out.embedJpg(await canvasToBytes(c, 'image/jpeg', 0.85));
        out.addPage([pw(p), ph(p)]).drawImage(jpg, { x: 0, y: 0, width: pw(p), height: ph(p) });
      }
      busyText.textContent = 'Laying out pages…';
      busyBar.style.width = '94%';
      let bytes = await out.save();
      if (!(s.paper === 'original' && perSheet() === 1)) {
        bytes = await nUpGrid(bytes, { ...sheetOpts(), cols: s.cols, rows: s.rows, orientation: s.autoTrim ? (sheetGeometry().sheet[0] > A4[0] ? 'landscape' : 'portrait') : s.orientation, gapMm: s.gap, border: s.border && perSheet() > 1 });
      }
      busyBar.style.width = '100%';
      const name = `${(filenameInput.value.trim() || `${baseName}-print-ready`).replace(/[\\/:*?"<>|]+/g, '-').replace(/\.pdf$/i, '')}.pdf`;
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      lastDownload = { blob, name, list };
      busyText.textContent = 'Finishing your PDF…';
      setProof(s.eraseOn && ENABLED && !hasPass() ? await makeProof(list).catch(() => null) : null);
      const ok = await deliver(lastDownload);
      if (ok) confetti();
      busyText.textContent = '';
      $('[data-cs-done-msg]').textContent = ok
        ? `${name} has been downloaded. Print it at 100% scale (“Actual size”).`
        : lockedBy() === 'add' ? `${name} is ready — unlock to download it, or untick ${addedPages()} to download free.` : `${name} is ready — unlock to download it.`;
      const again = $('[data-cs-again]');
      again.textContent = ok ? 'Download again' : 'Unlock to download';
      if (!ok) window.addEventListener('pb:download', () => { again.textContent = 'Download again'; $('[data-cs-done-msg]').textContent = `${name} has been downloaded. Print it at 100% scale (“Actual size”).`; syncControls(); }, { once: true });
      done.hidden = false;
    } catch (err: any) {
      busyText.textContent = /memory|allocation/i.test(String(err?.message)) ? 'Your device ran out of memory. Choose Draft quality in Export, or deselect some pages.' : 'Something went wrong while converting. Try Draft quality, or a different file.';
      done.hidden = true;
      setTimeout(() => hideBusy('export'), 4000);
    }
  });

  // ---------- entry points ----------
  input.addEventListener('change', () => { const f = Array.from(input.files ?? []); input.value = ''; addFiles(f, true); });
  const imageInput = root.querySelector<HTMLInputElement>('[data-cs-images]');
  imageInput?.addEventListener('change', () => { const f = Array.from(imageInput.files ?? []); imageInput.value = ''; addFiles(f, true); });
  addInput.addEventListener('change', () => { const f = Array.from(addInput.files ?? []); addInput.value = ''; addFiles(f, false); });
  more.addEventListener('click', () => moreInput.click());
  moreInput.addEventListener('change', () => { const f = Array.from(moreInput.files ?? []); moreInput.value = ''; addFiles(f, false, true); });
  drop.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    // A label passes its click on to its input, which bubbles here too: ignore it, or the PDF window opens over the image one.
    if (t.closest('label, button, input')) return;
    (imageInput && t.closest('.cs-drop__hint--images') ? imageInput : input).click();
  });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('is-over'); addFiles(Array.from(e.dataTransfer?.files ?? []), true); });
  ws.addEventListener('dragover', (e) => e.preventDefault());
  ws.addEventListener('drop', (e) => { if (e.dataTransfer?.files.length) { e.preventDefault(); addFiles(Array.from(e.dataTransfer.files), sampleOpen); } });
  $<HTMLButtonElement>('[data-cs-sample]').addEventListener('click', async (e) => {
    e.stopPropagation();
    const res = await fetch(root.dataset.sample!);
    addFiles([new File([await res.blob()], 'sample-dark-notes.pdf', { type: 'application/pdf' })], true);
    markSample(true);
  });
  addEventListener('resize', () => { if (!ws.hidden) renderPreview(); });

  syncControls();

  // Auto-open files handed off from homepage Universal Drop
  consumeHandoff('dark-to-light').then((handoff) => {
    if (handoff?.files.length) {
      recordRecentTool('dark-to-light', 'Dark PDF to Light PDF');
      addFiles(handoff.files, true);
    }
  });
}
