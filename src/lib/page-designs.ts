/** Designs shared by the front page and the project file: colours, subject drawings, covers and matching inside pages. */
import { tap, loadLogo, drawLogo } from './sheet-text';
export type Ctx = CanvasRenderingContext2D;
export const W = 595.28, H = 841.89;
export const SANS = '"Manrope Variable","Noto Sans Devanagari","Nirmala UI",Arial,sans-serif', SERIF = '"Source Serif 4 Variable","Noto Serif Devanagari","Nirmala UI",Georgia,serif';
/** [deep, middle, tint, highlight] */
export const PALETTES: Record<string, [string, string, string, string]> = {
  blue: ['#1d3a8f', '#5b7be0', '#e9eefc', '#ffc34d'], maroon: ['#7d1f33', '#c85b6f', '#fbebee', '#f2b84b'], green: ['#14573c', '#4c9d78', '#e4f3eb', '#f6c453'], teal: ['#0b5563', '#3f9fb0', '#e0f2f5', '#ff9f6b'],
  purple: ['#472a86', '#8c6bd6', '#efeafb', '#ffc34d'], orange: ['#9a3b12', '#e08350', '#fdeee5', '#2f7f86'], pink: ['#8a2360', '#d36ca6', '#fceaf4', '#f5b947'], black: ['#1c1a17', '#77726a', '#f2f0eb', '#b9b3a7'],
};
export const pal = (c?: string) => PALETTES[c ?? ''] ?? PALETTES.blue;
export function fold(x: Ctx, t: string, max: number) {
  const out: string[] = []; let cur = '';
  for (let w of t.split(/\s+/)) {
    while (x.measureText(w).width > max && w.length > 1) { let n = w.length - 1; while (n > 1 && x.measureText(w.slice(0, n)).width > max) n--; const at = w.lastIndexOf('/', n - 1) + 1; if (at > 8) n = at; if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); }
    const n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n;
  }
  if (cur) out.push(cur); return out;
}
type Box = { x: number; y: number; w: number; h: number; size: number; weight?: number; fam?: string; color?: string; align?: 'left' | 'center' | 'right'; most?: number; va?: 'top' | 'mid' | 'bottom'; gap?: number };
/** Text in a box: as large as fits, and never outside it. `name` is the form field that a tap on it opens. Returns the height used. */
export function txt(x: Ctx, name: string, t: string, b: Box) {
  if (name) tap(name, b.x, b.y, b.w, b.h); if (!t) return 0;
  const most = b.most ?? 2, g = b.gap ?? 1.22, set = (s: number) => { x.font = `${b.weight ?? 600} ${s}px ${b.fam ?? SANS}`; };
  let s = b.size, L: string[] = []; for (; s > 5; s -= 0.5) { set(s); L = fold(x, t, b.w); if (L.length <= most && L.length * s * g <= b.h + 1 && !(s > b.size * 0.75 && t.split(/\s+/).some((w) => x.measureText(w).width > b.w))) break; }
  L = L.slice(0, most); const h = L.length * s * g, y0 = b.va === 'bottom' ? b.y + b.h - h : b.va === 'mid' ? b.y + (b.h - h) / 2 : b.y, ax = b.align === 'center' ? b.x + b.w / 2 : b.align === 'right' ? b.x + b.w : b.x;
  x.fillStyle = b.color ?? '#1c1a17'; x.textAlign = b.align ?? 'left'; L.forEach((l, i) => x.fillText(l, ax, y0 + s * (0.5 + g / 2 - 0.14) + i * s * g)); x.textAlign = 'left'; return h;
}

/* ---------- subject drawings: line art inside a circle of radius r ---------- */
export const ARTS: [string, string, RegExp][] = [
  ['physics', 'Physics', /phys|भौतिक|electro|mechan/i], ['chemistry', 'Chemistry', /chem|रसायन/i], ['biology', 'Biology', /bio|botany|zoo|जीव|environ|evs|agri/i], ['maths', 'Maths', /math|गणित|statis|algebra/i],
  ['computer', 'Computer', /comput|informat|program|coding|\bip\b|\bcs\b|\bai\b|कंप्यूटर/i], ['world', 'History, geography', /geog|hist|social|civic|politic|भूगोल|इतिहास|सामाजिक/i], ['commerce', 'Commerce', /account|commerc|business|econom|bank|वाणिज्य|अर्थ/i], ['book', 'Languages, other', /./],
];
export const artFor = (o: Record<string, string>) => (o.art && o.art !== 'auto' ? o.art : (ARTS.find(([, , r]) => r.test(o.subject || '')) ?? ARTS[7])[0]);
export function art(x: Ctx, kind: string, cx: number, cy: number, r: number, c: string, pop: string, lw = r / 34) {
  if (kind === 'none') return;
  x.save(); x.translate(cx, cy); x.scale(r / 100, r / 100); x.lineWidth = (lw * 100) / r; x.strokeStyle = c; x.fillStyle = pop; x.lineCap = x.lineJoin = 'round';
  const L = (...p: number[]) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, O = (a: number, b: number, q: number, f = false) => { x.beginPath(); x.arc(a, b, q, 0, 7); if (f) x.fill(); else x.stroke(); };
  if (kind === 'physics') { for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(0, 0, 96, 34, (i * Math.PI) / 3, 0, 7); x.stroke(); } O(0, 0, 12, true); for (const [a, b] of [[96, 0], [-48, -83], [-48, 83]]) O(a, b, 7, true); }
  else if (kind === 'chemistry') {
    const hex = (a: number, b: number, q: number) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(a + q * Math.sin((i * Math.PI) / 3), b - q * Math.cos((i * Math.PI) / 3)); x.closePath(); x.stroke(); };
    x.beginPath(); x.moveTo(-16, -92); x.lineTo(-16, -30); x.lineTo(-66, 66); x.quadraticCurveTo(-74, 90, -50, 90); x.lineTo(50, 90); x.quadraticCurveTo(74, 90, 66, 66); x.lineTo(16, -30); x.lineTo(16, -92); x.stroke(); L(-26, -92, 26, -92); L(-46, 28, 46, 28); O(-16, 62, 9, true); O(18, 48, 6, true); O(8, 74, 4, true); hex(70, -48, 24); hex(-72, -30, 18); L(91, -36, 104, -28);
  } else if (kind === 'biology') { for (const s of [1, -1]) { x.beginPath(); for (let y = -96; y <= 96; y += 4) x.lineTo(s * 40 * Math.sin(y / 30.5), y); x.stroke(); } for (let y = -84; y <= 84; y += 12) { const a = 40 * Math.sin(y / 30.5); if (Math.abs(a) > 10) L(-a, y, a, y); } for (const y of [-84, -48, 48, 84]) O(40 * Math.sin(y / 30.5), y, 6, true); }
  else if (kind === 'maths') { L(-92, 62, 94, 62); L(-62, 92, -62, -92); L(84, 54, 94, 62, 84, 70); L(-70, -82, -62, -92, -54, -82); x.beginPath(); for (let i = -88; i <= 88; i += 4) x.lineTo(i, 62 - (i + 62) * (i - 60) * -0.027); x.stroke(); L(-62, 62, 30, -58, 30, 62); L(18, 62, 18, 50, 30, 50); O(30, -58, 7, true); O(-1, -38, 6, true); }
  else if (kind === 'computer') { x.beginPath(); x.roundRect(-92, -72, 184, 122, 12); x.stroke(); L(-30, 86, 30, 86); L(-12, 50, -16, 86); L(12, 50, 16, 86); L(-42, -34, -66, -11, -42, 12); L(42, -34, 66, -11, 42, 12); L(12, -40, -12, 18); O(-74, -56, 4, true); O(-62, -56, 4, true); }
  else if (kind === 'world') { O(0, 0, 90); for (const q of [34, 68]) { x.beginPath(); x.ellipse(0, 0, q, 90, 0, 0, 7); x.stroke(); } L(-90, 0, 90, 0); L(-77, -46, 77, -46); L(-77, 46, 77, 46); L(0, -90, 0, 90); O(34, -24, 9, true); }
  else if (kind === 'commerce') { L(-92, 84, 92, 84); [[-76, 34], [-34, 62], [8, 92], [50, 132]].forEach(([a, h]) => { x.beginPath(); x.roundRect(a, 84 - h, 28, h, 4); x.stroke(); }); L(-84, 10, -30, -22, 6, -14, 78, -80); L(58, -82, 78, -80, 76, -60); O(-30, -22, 6, true); O(6, -14, 6, true); }
  else { for (const s of [1, -1]) { x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(s * 26, -74, s * 66, -72, s * 92, -60); x.lineTo(s * 92, 58); x.bezierCurveTo(s * 66, 46, s * 26, 46, 0, 72); x.stroke(); for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(s * 20, -26 + i * 26); x.quadraticCurveTo(s * 48, -38 + i * 26, s * 74, -32 + i * 26); x.stroke(); } } L(0, -46, 0, 72); O(0, -78, 8, true); }
  x.restore();
}

/* ---------- decoration ---------- */
const wave = (x: Ctx, y: number, a: number, k: number, c: string, up = false) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(W * 0.3, y - a * k, W * 0.55, y + a, W, y - a * 0.5 * k); x.lineTo(W, up ? 0 : H); x.lineTo(0, up ? 0 : H); x.fill(); };
function tiles(x: Ctx, x0: number, cols: number, z: number, p: string[]) {
  const shade = [p[0], p[1], p[2], p[3]];
  for (let r = 0; r * z < H; r++) for (let c = 0; c < cols; c++) {
    const a = x0 + c * z, b = r * z, n = (r * 7 + c * 5 + ((r * c) % 3)) % 6, f = shade[(r + c * 2) % 4], g = shade[(r + c * 2 + 1 + (r % 2)) % 4];
    x.fillStyle = f; x.fillRect(a, b, z + 0.5, z + 0.5); x.fillStyle = g === f ? '#fff' : g; x.beginPath();
    if (n === 0) x.arc(a + z / 2, b + z / 2, z * 0.34, 0, 7); else if (n === 1) { x.moveTo(a, b); x.arc(a, b, z, 0, Math.PI / 2); } else if (n === 2) { x.moveTo(a, b + z); x.lineTo(a + z, b + z); x.lineTo(a + z, b); } else if (n === 3) { x.moveTo(a + z, b + z); x.arc(a + z, b + z, z, Math.PI, Math.PI * 1.5); } else if (n === 4) x.rect(a, b, z / 2, z); else { x.moveTo(a, b); x.arc(a + z / 2, b, z / 2, 0, Math.PI); }
    x.fill();
  }
}
const corners = (x: Ctx, c: string, q: number) => { x.strokeStyle = c; for (const [a, b, dx, dy] of [[q, q, 1, 1], [W - q, q, -1, 1], [q, H - q, 1, -1], [W - q, H - q, -1, -1]]) { x.lineWidth = 1.2; x.beginPath(); x.moveTo(a + dx * 64, b); x.quadraticCurveTo(a + dx * 14, b + dy * 14, a, b + dy * 64); x.stroke(); x.beginPath(); x.arc(a + dx * 14, b + dy * 14, 4.5, 0, 7); x.fillStyle = c; x.fill(); } };

export const DESIGNS: [string, string][] = [['band', 'Bold colour'], ['arch', 'Elegant arch'], ['geo', 'Geometric'], ['wave', 'Waves'], ['double', 'Classic border'], ['mono', 'Ink saver']];
type O = Record<string, string>;
const WORDS = { en: { by: 'Submitted by', to: 'Submitted to', name: 'Name', cls: 'Class / section', roll: 'Roll number', more: 'Group members', teacher: 'Teacher', date: 'Date', sign: 'Signature', session: 'Session' }, hi: { by: 'प्रस्तुतकर्ता', to: 'मार्गदर्शक', name: 'नाम', cls: 'कक्षा', roll: 'रोल नंबर', more: 'समूह के सदस्य', teacher: 'शिक्षक', date: 'दिनांक', sign: 'हस्ताक्षर', session: 'सत्र' } };
export async function cover(x: Ctx, o: O, title: string) {
  const d = DESIGNS.some(([k]) => k === o.design) ? o.design : 'band', p = pal(o.colour), [deep, mid, tint, pop] = p, a = artFor(o), logo = await loadLogo(o.logo), T = o.lang === 'hi' ? WORDS.hi : WORDS.en;
  const session = o.session ? `${T.session} ${o.session}` : '', by: [string, string, string][] = [['name', T.name, o.name], ['cls', T.cls, o.cls], ['roll', T.roll, o.roll]], to: [string, string, string][] = [['teacher', o.role || T.teacher, o.teacher], ['date', T.date, o.date], ['', T.sign, '']]; if (o.extra) by.push(['extra', o.extraName || T.more, o.extra]);
  const rows = (at: number, y: number, w: number, tag: string, head: string, list: typeof by, step = 42) => { txt(x, tag, head, { x: at, y, w, h: 18, size: 12, weight: 800, color: deep, most: 1 }); list.forEach(([n, l, v], i) => { const b = y + 24 + i * step; txt(x, '', l, { x: at, y: b, w, h: 11, size: 8.5, weight: 600, color: '#6b665d', most: 1 }); txt(x, n, v ?? '', { x: at, y: b + 10, w, h: step - 17, size: 13.5, weight: 700, most: n === 'extra' ? 3 : 2, va: 'bottom', gap: 1.12 }); x.strokeStyle = '#b9b3a7'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(at, b + step - 5); x.lineTo(at + w, b + step - 5); x.stroke(); }); };
  const both = (x0: number, y: number, w: number, step = 42, gap = 34) => { const c = (w - gap) / 2; rows(x0, y, c, 'by', o.by || T.by, by, step); rows(x0 + c + gap, y, c, 'to', o.to || T.to, to, step); };
  const mark = (cx: number, cy: number, r: number, c = deep) => { if (logo) drawLogo(x, logo, cx, cy - r, r * 2, r * 3.2); else art(x, a, cx, cy, r, c, pop); };
  if (d === 'band') {
    x.fillStyle = deep; x.fillRect(0, 0, W, 436); x.save(); x.beginPath(); x.rect(0, 0, W, 436); x.clip(); x.fillStyle = mid; x.globalAlpha = 0.35; x.beginPath(); x.arc(470, 190, 210, 0, 7); x.fill(); x.globalAlpha = 1; art(x, a, 452, 176, 118, '#fff', pop, 3); x.restore(); x.fillStyle = pop; x.fillRect(48, 412, 84, 6);
    let l = 48; if (logo) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(48, 40, 58, 58, 10); x.fill(); drawLogo(x, logo, 77, 45, 48, 48); l = 118; }
    txt(x, 'school', o.school, { x: l, y: 44, w: 326 - l, h: 48, size: 15, weight: 700, color: '#fff', most: 3 }); txt(x, 'session', session, { x: 48, y: 104, w: 200, h: 18, size: 12, color: '#fff', most: 1 });
    txt(x, 'heading', title, { x: 48, y: 296, w: 490, h: 106, size: 50, weight: 800, color: '#fff', va: 'bottom', most: 2, gap: 1.06 });
    txt(x, 'subject', o.subject, { x: 48, y: 456, w: 499, h: 36, size: 27, weight: 800, color: deep, most: 1 }); txt(x, 'topic', o.topic, { x: 48, y: 496, w: 499, h: 46, size: 17, weight: 600 }); txt(x, 'note', o.note, { x: 48, y: 546, w: 499, h: 18, size: 11.5, weight: 500, color: '#6b665d', most: 1 }); both(48, 584, 499);
  } else if (d === 'geo') {
    tiles(x, W - 150, 2, 75, p); txt(x, 'school', o.school, { x: 46, y: 52, w: logo ? 300 : 370, h: 44, size: 15, weight: 700 }); if (logo) drawLogo(x, logo, 390, 44, 56, 56); txt(x, 'session', session, { x: 46, y: 98, w: 300, h: 18, size: 12, color: '#6b665d', most: 1 });
    if (!logo) art(x, a, 92, 196, 48, deep, pop); txt(x, 'heading', title, { x: 46, y: 262, w: 376, h: 150, size: 48, weight: 800, color: deep, most: 3, va: 'bottom', gap: 1.06 }); x.fillStyle = pop; x.fillRect(46, 428, 70, 7);
    txt(x, 'subject', o.subject, { x: 46, y: 450, w: 376, h: 32, size: 24, weight: 800, most: 1 }); txt(x, 'topic', o.topic, { x: 46, y: 486, w: 376, h: 56, size: 16, weight: 600, most: 3 }); txt(x, 'note', o.note, { x: 46, y: 546, w: 376, h: 20, size: 11, weight: 500, color: '#6b665d', most: 1 }); both(46, 584, 376, 42, 24);
  } else if (d === 'mono') {
    x.fillStyle = '#111'; x.fillRect(48, 46, W - 96, 5); txt(x, 'school', o.school, { x: 48, y: 64, w: 390, h: 42, size: 15, weight: 700 }); txt(x, 'session', session, { x: 400, y: 64, w: 147, h: 18, size: 12, align: 'right', most: 1 });
    if (logo) drawLogo(x, logo, 100, 150, 80, 110); else art(x, a, 104, 196, 56, '#111', '#111', 1.6); txt(x, 'heading', title, { x: 48, y: 276, w: 499, h: 126, size: 58, weight: 800, color: '#111', va: 'bottom', gap: 1.04 }); x.fillStyle = '#111'; x.fillRect(48, 420, W - 96, 1.2);
    txt(x, 'subject', o.subject, { x: 48, y: 436, w: 499, h: 36, size: 26, weight: 800, most: 1 }); txt(x, 'topic', o.topic, { x: 48, y: 476, w: 499, h: 46, size: 17, weight: 600 }); txt(x, 'note', o.note, { x: 48, y: 526, w: 499, h: 18, size: 11.5, weight: 500, most: 1 }); both(48, 576, 499);
  } else {
    // Centred designs share one column of text.
    const ar = d === 'arch', wv = d === 'wave', fam = wv ? SANS : SERIF, w = ar ? 370 : 430, l = (W - w) / 2, c = { x: l, w, align: 'center' as const, fam };
    if (ar) { x.fillStyle = tint; x.fillRect(0, 0, W, H); const arch = (m: number) => { const r = (W - 2 * m) / 2; x.beginPath(); x.moveTo(m, H - m); x.lineTo(m, m + r * 0.86); x.bezierCurveTo(m, m + r * 0.36, m + r * 0.42, m, W / 2, m); x.bezierCurveTo(W - m - r * 0.42, m, W - m, m + r * 0.36, W - m, m + r * 0.86); x.lineTo(W - m, H - m); x.closePath(); }; x.fillStyle = '#fff'; arch(40); x.fill(); x.strokeStyle = deep; x.lineWidth = 1.6; arch(52); x.stroke(); x.lineWidth = 0.6; arch(58); x.stroke(); }
    else if (wv) { wave(x, 150, 70, 1, tint, true); wave(x, 112, 60, 0.9, mid, true); wave(x, 78, 50, 0.8, deep, true); wave(x, H - 128, 60, 1, tint); wave(x, H - 84, 46, 1, mid); wave(x, H - 48, 34, 1, deep); }
    else { x.strokeStyle = deep; x.lineWidth = 2.4; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 0.7; x.strokeRect(33, 33, W - 66, H - 66); corners(x, deep, 42); }
    const y = ar ? 156 : wv ? 214 : 118; mark(W / 2, y, ar ? 46 : 44); txt(x, 'school', o.school, { ...c, y: y + 58, h: 48, size: 19, weight: 700, va: 'mid' }); txt(x, 'session', session, { ...c, y: y + 108, h: 17, size: 12, weight: 500, fam: SANS, color: '#6b665d', most: 1 });
    const t = y + (wv ? 130 : 150); txt(x, 'heading', title, { ...c, y: t, h: wv ? 78 : 96, size: 44, weight: wv ? 800 : 700, color: deep, va: 'mid', gap: 1.1 }); const r = t + (wv ? 84 : 106); x.fillStyle = pop; x.fillRect(W / 2 - 30, r, 60, 3.5);
    txt(x, 'subject', o.subject, { ...c, y: r + 14, h: 30, size: 23, weight: 700, most: 1 }); txt(x, 'topic', o.topic, { ...c, y: r + 46, h: 42, size: 15.5, weight: 600, fam: SANS }); txt(x, 'note', o.note, { ...c, y: r + 90, h: 17, size: 11, weight: 500, fam: SANS, color: '#6b665d', most: 1 }); both(ar ? 88 : 78, wv ? 540 : 580, W - (ar ? 176 : 156), wv ? 38 : ar && by.length > 3 ? 40 : 42);
  }
  x.fillStyle = d === 'wave' ? '#fff' : '#444'; x.font = '700 8px Arial,sans-serif'; const at = d === 'geo' ? 234 : W / 2; x.textAlign = 'center'; x.fillText('www.padhlebeta.live', at, H - (d === 'arch' ? 66 : d === 'double' ? 44 : d === 'wave' ? 18 : 26)); x.textAlign = 'left';
}
/** An inside page in the same design. Returns the area left for text. */
export async function inside(x: Ctx, o: O, title: string) {
  const d = DESIGNS.some(([k]) => k === o.design) ? o.design : 'band', p = pal(o.colour), [deep, mid, tint, pop] = p, serif = d === 'double' || d === 'arch', logo = await loadLogo(o.logo); let L = 62, R = W - 62, top = 190, bottom = H - 62, site = '#444', at = W / 2;
  const left = d === 'band' || d === 'geo' || d === 'mono';
  if (d === 'band') { x.fillStyle = deep; x.fillRect(0, 0, W, 132); x.save(); x.beginPath(); x.rect(0, 0, W, 132); x.clip(); x.fillStyle = mid; x.globalAlpha = 0.35; x.beginPath(); x.arc(510, 62, 96, 0, 7); x.fill(); x.globalAlpha = 1; art(x, artFor(o), 506, 66, 44, '#fff', pop, 1.8); x.restore(); x.fillStyle = pop; x.fillRect(L, 116, 60, 4); top = 176; }
  else if (d === 'geo') { tiles(x, W - 52, 1, 52, p); L = 46; R = W - 84; top = 170; at = (L + R) / 2; x.fillStyle = pop; x.fillRect(L, 126, 60, 5); }
  else if (d === 'mono') { x.fillStyle = '#111'; x.fillRect(48, 46, W - 96, 5); L = 48; R = W - 48; top = 172; x.fillRect(48, 134, W - 96, 1.2); }
  else if (d === 'arch') { x.fillStyle = tint; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(30, 30, W - 60, H - 60, 26); x.fill(); x.strokeStyle = deep; x.lineWidth = 1.4; x.beginPath(); x.roundRect(40, 40, W - 80, H - 80, 20); x.stroke(); L = 76; R = W - 76; bottom = H - 76; }
  else if (d === 'wave') { wave(x, 64, 40, 1, tint, true); wave(x, 40, 34, 0.8, mid, true); wave(x, 22, 24, 0.8, deep, true); wave(x, H - 58, 34, 1, tint); wave(x, H - 36, 24, 1, mid); wave(x, H - 18, 16, 1, deep); bottom = H - 104; site = '#fff'; }
  else { x.strokeStyle = deep; x.lineWidth = 2.4; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 0.7; x.strokeRect(33, 33, W - 66, H - 66); corners(x, deep, 42); L = 76; R = W - 76; bottom = H - 76; }
  if (left) { const c = d === 'band' ? '#fff' : '#1c1a17', w = d === 'geo' ? R - L : 380; if (logo) { if (d === 'band') { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(R - 132, 36, 62, 62, 10); x.fill(); drawLogo(x, logo, R - 101, 41, 52, 52); } else drawLogo(x, logo, R - 30, 58, 60, 60); } txt(x, 'school', o.school, { x: L, y: d === 'mono' ? 62 : 38, w: logo ? w - 90 : w, h: 30, size: 12.5, weight: 700, color: c }); txt(x, '', title, { x: L, y: d === 'mono' ? 88 : 72, w: logo ? w - 90 : w, h: 40, size: 31, weight: 800, color: d === 'band' ? '#fff' : deep, most: 1 }); }
  else { const y = d === 'wave' ? 88 : 62; if (logo) { drawLogo(x, logo, W / 2, y - 6, 50); } const s = logo ? y + 46 : y; txt(x, 'school', o.school, { x: L, y: s, w: R - L, h: 36, size: 16, weight: 700, fam: serif ? SERIF : SANS, align: 'center' }); txt(x, '', title, { x: L, y: s + 40, w: R - L, h: 42, size: 32, weight: serif ? 700 : 800, fam: serif ? SERIF : SANS, color: deep, align: 'center', most: 1 }); x.fillStyle = pop; x.fillRect(W / 2 - 30, s + 88, 60, 3.5); top = s + 124; }
  x.fillStyle = site; x.font = '700 8px Arial,sans-serif'; x.textAlign = 'center'; x.fillText('www.padhlebeta.live', at, H - (d === 'arch' ? 48 : d === 'double' ? 42 : d === 'wave' ? 8 : 26)); x.textAlign = 'left';
  return { L, R, top, bottom, deep, mid, tint, serif };
}
