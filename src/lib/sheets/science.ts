import { stage, nameRow, forEachName, sticker, LOOKS, pdf, lines, num, hl, vl, box, say, dice, hues, PW, PH, INK, SOFT, type Opts, type Draw, type Area } from './kit';
import { txt, SANS as F, type Ctx } from '../page-designs';
import { tap, taps } from '../sheet-text';
import { elements, type El } from '~/data/elements';

/** Lines and boxes people write in: dark and thick enough to stay on a photocopy. */
const PEN = '#4f4a45', PENW = 1;
/** A message on the page about something typed that could not be used. Tapping it opens that field. */
const tell = (x: Ctx, name: string, t: string, a: number, y: number, w: number, h = 18) => { box(x, a, y, w, h, '#b3261e', 0.8, '#fdf1ef', 5); txt(x, name, t, { x: a + 8, y, w: w - 16, h, size: 9, weight: 700, color: '#b3261e', va: 'mid', most: h > 24 ? 2 : 1 }); };

/* ---------- periodic table ---------- */
type Kin = 'alkali' | 'earth' | 'trans' | 'metal' | 'loid' | 'non' | 'halo' | 'noble' | 'lan' | 'act' | 'new';
type Tone = [string, string, string]; // label, deep, tint
const KIN: Record<Kin, Tone> = {
  alkali: ['Alkali metals', '#a8231b', '#ffd6cf'], earth: ['Alkaline earth metals', '#a34a06', '#ffe2bd'], trans: ['Transition metals', '#1c4fa3', '#d5e4ff'], metal: ['Other metals', '#0c655f', '#c9efea'], loid: ['Metalloids', '#4f680a', '#e3f0b6'],
  non: ['Other non-metals', '#14692f', '#c8f0d1'], halo: ['Halogens', '#6f1fb5', '#ebd9ff'], noble: ['Noble gases', '#a81452', '#ffd5e7'], lan: ['Lanthanoids', '#7a5000', '#ffedb0'], act: ['Actinoids', '#6e4226', '#f1dccb'], new: ['Not fully studied', '#4f4a45', '#e8e5e0'],
};
const BLOCK: Record<string, Tone> = { s: ['s-block', '#a5341c', '#ffdcd3'], p: ['p-block', '#1b6a3a', '#d3f0d8'], d: ['d-block', '#25479c', '#d8e5ff'], f: ['f-block', '#7b5600', '#fdebb8'] };
const STATE: Record<string, Tone> = { solid: ['Solid', '#2c4a7c', '#dde7f5'], liquid: ['Liquid', '#0a6a78', '#b5ecf3'], gas: ['Gas', '#a8320f', '#ffdccb'], none: ['Not known yet', '#4f4a45', '#e8e5e0'] };
/** La and Ac stay with Group 3, as in NCERT books, so lanthanoids are 58 to 71 and actinoids 90 to 103. */
export const kin = (e: El): Kin => {
  if (e.row > 7) return e.row === 8 ? 'lan' : 'act'; if ([109, 110, 111, 113, 114, 115, 116, 117, 118].includes(e.z)) return 'new'; if (e.z === 1) return 'non'; if (e.col === 1) return 'alkali'; if (e.col === 2) return 'earth'; if (e.col === 18) return 'noble'; if (e.col === 17) return 'halo'; if (e.block === 'd') return 'trans';
  if ([5, 14, 32, 33, 51, 52].includes(e.z)) return 'loid'; return [6, 7, 8, 15, 16, 34].includes(e.z) ? 'non' : 'metal';
};
const stateOf = (z: number) => (z > 103 ? 'none' : [35, 80].includes(z) ? 'liquid' : [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(z) ? 'gas' : 'solid');
const ORDER = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1], [6, 0], [4, 3], [5, 2], [6, 1], [7, 0], [5, 3], [6, 2], [7, 1]];
/** Electrons that sit in another shell than the filling order says: [from shell, to shell, how many]. */
const ODD: Record<number, [number, number, number]> = { 24: [4, 3, 1], 29: [4, 3, 1], 41: [5, 4, 1], 42: [5, 4, 1], 44: [5, 4, 1], 45: [5, 4, 1], 46: [5, 4, 2], 47: [5, 4, 1], 57: [4, 5, 1], 58: [4, 5, 1], 64: [4, 5, 1], 78: [6, 5, 1], 79: [6, 5, 1], 89: [5, 6, 1], 90: [5, 6, 2], 91: [5, 6, 1], 92: [5, 6, 1], 93: [5, 6, 1], 96: [5, 6, 1], 103: [6, 7, 1] };
/** Electrons in each shell, from the inside: sodium is 2, 8, 1. */
export function shells(z: number): number[] {
  const s = [0, 0, 0, 0, 0, 0, 0, 0]; let left = z; for (const [n, l] of ORDER) { const k = Math.min(left, 4 * l + 2); s[n] += k; left -= k; }
  const m = ODD[z]; if (m) { s[m[0]] -= m[2]; s[m[1]] += m[2]; } while (!s[s.length - 1]) s.pop(); return s.slice(1);
}
/** One line that is made narrower, never cut, when it is too wide. */
const thin = (x: Ctx, t: string, at: number, y: number, max: number, size: number, c: string, weight = 600, align: CanvasTextAlign = 'center') => {
  x.font = `${weight} ${size}px ${F}`; let w = x.measureText(t).width; if (w * 0.68 > max) { size *= max / (w * 0.68); x.font = `${weight} ${size}px ${F}`; w = x.measureText(t).width; }
  x.save(); x.translate(at, y); x.scale(Math.min(1, max / w), 1); x.fillStyle = c; x.textAlign = align; x.fillText(t, 0, 0); x.restore();
};
const SPELL: Record<string, number> = { aluminum: 13, sulfur: 16, cesium: 55 };
/** "Fe, gold, 21-30, group 17, period 3, halogens, d-block" to atomic numbers. */
export function pickEls(t: string, bad: string[] = []): Set<number> {
  const out = new Set<number>();
  for (const raw of t.split(/[,;\n]+/)) {
    const w = raw.trim(), l = w.toLowerCase(); if (!w) continue; let m: RegExpMatchArray | null, f: (e: El) => boolean = () => false;
    if ((m = l.match(/^(\d+)\s*(?:-|–|to)\s*(\d+)$/))) { const a = +m[1], b = +m[2]; f = (e) => e.z >= Math.min(a, b) && e.z <= Math.max(a, b); }
    else if ((m = l.match(/^(?:group|g)\s*(\d+)$/))) { const g = +m[1]; f = (e) => e.row < 8 && e.col === g; }
    else if ((m = l.match(/^(?:period|row)\s*(\d)$/))) { const p = +m[1]; f = (e) => (e.row < 8 ? e.row : e.row - 2) === p; }
    else if ((m = l.match(/^([spdf])[\s-]*block$/))) { const b = m[1]; f = (e) => e.block === b; }
    else if (/^\d+$/.test(l)) f = (e) => e.z === +l;
    else {
      const one = elements.find((e) => e.s === w) ?? elements.find((e) => e.name.toLowerCase() === l) ?? elements.find((e) => e.s.toLowerCase() === l), z = one?.z ?? SPELL[l];
      const s = l.replace(/s$/, ''), fam = (Object.keys(KIN) as Kin[]).filter((k) => KIN[k][0].toLowerCase().replace(/s$/, '') === s || (k === 'lan' && s === 'lanthanide') || (k === 'act' && s === 'actinide') || (k === 'noble' && l === 'noble gas')); f = z ? (e) => e.z === z : (e) => fam.includes(kin(e));
    }
    const got = elements.filter(f); if (!got.length) bad.push(w); got.forEach((e) => out.add(e.z));
  }
  return out;
}
const PICKS: Record<string, [string, string]> = { f20: ['First 20 elements', '1-20'], f30: ['First 30 elements', '1-30'], f36: ['First 36 elements', '1-36'], g1: ['Group 1', 'group 1'], g2: ['Group 2', 'group 2'], g17: ['Group 17, halogens', 'group 17'], g18: ['Group 18, noble gases', 'group 18'], loid: ['Metalloids', 'metalloids'], d3: ['First row of the d-block', '21-30'] };
type Cell = { hide?: 'sym' | 'name' | 'both'; pale?: boolean; gone?: boolean; strong?: boolean };
type Grid = { cw: number; ch: number; L: number; y0: number; gap: number };
/** Simple valency and one everyday use, for the first 20. */
const USES: [string, string][] = [['1', 'In water and in stars'], ['0', 'Party balloons'], ['1', 'Phone batteries'], ['2', 'Strong, light alloys'], ['3', 'Heat-proof glass'], ['4', 'Pencils and diamonds'], ['3', 'Most of the air'], ['2', 'We breathe it'], ['1', 'Toothpaste'], ['0', 'Glowing red signs'], ['1', 'In common salt'], ['2', 'In green leaves'], ['3', 'Foil and window frames'], ['4', 'Computer chips'], ['3, 5', 'In bones and matchboxes'], ['2', 'Makes rubber strong'], ['1', 'Cleans pool water'], ['0', 'Filled in light bulbs'], ['1', 'In bananas, for plants'], ['2', 'Bones, milk and chalk']];

async function periodic(o: Opts) {
  const type = ['bw', 'blank', 'quiz', 'cards', 'poster'].includes(o.type) ? o.type : 'full', bw = type === 'bw', blank = type === 'blank', write = (['sym', 'name', 'both'].includes(o.write) ? o.write : blank ? 'both' : 'sym') as 'sym' | 'name' | 'both';
  const q = bw ? { ...o, colour: 'black' } : o, main = hues(q), by = o.by || 'family', on = (k: string) => o[k] !== 'no', electrons = o.shells === 'yes';
  const tone = (e: El): Tone => (bw || blank ? ['', INK, '#ffffff'] : by === 'block' ? BLOCK[e.block] : by === 'state' ? STATE[stateOf(e.z)] : by === 'one' ? ['', main[0], main[2]] : KIN[kin(e)]);
  const legend: Tone[] = bw || blank || by === 'one' ? [] : by === 'block' ? Object.values(BLOCK) : by === 'state' ? Object.values(STATE) : Object.values(KIN);
  const hi = type === 'quiz' || blank ? '' : o.hi || '', own = hi === 'own', bad: string[] = [], lit = new Set([...(hi && (own || PICKS[hi]) ? pickEls(own ? o.pick || '' : PICKS[hi][1], bad) : [])].filter((z) => type !== 'cards' || z <= 20)), litName = lit.size ? (own ? `${lit.size} element${lit.size > 1 ? 's' : ''} highlighted` : PICKS[hi][0]) : '';
  const note = !hi || (!bad.length && lit.size) ? '' : bad.length ? `Could not use: ${bad.slice(0, 3).join(', ')}${bad.length > 3 ? ` and ${bad.length - 3} more` : ''}.${lit.size ? '' : type === 'cards' ? ' Try Na, carbon or group 17.' : ' Try Fe, gold or group 17.'}` : type === 'cards' && (!own || o.pick) ? 'None of these are in the first 20 elements, so nothing is highlighted.' : `Nothing is highlighted. Type elements, such as ${type === 'cards' ? 'Na, carbon' : 'Fe, gold'}, group 17.`, noteAt = own ? 'pick' : 'hi';
  const askName = write === 'sym' ? 'symbols' : write === 'name' ? 'names' : 'symbols and names', askOne = write === 'sym' ? 'symbol' : write === 'name' ? 'name' : 'symbol and name';
  const title = o.heading || (blank ? `Periodic table: write the ${askName}` : type === 'quiz' ? 'Periodic table quiz' : type === 'cards' ? 'First 20 elements' : 'Periodic table of the elements');

  const cell = (x: Ctx, e: El, a: number, b: number, w: number, h: number, c: Cell) => {
    const [, deep, tint] = tone(e), solid = c.strong, pale = c.pale || c.gone, ink = solid ? '#fff' : pale ? '#736e66' : deep, soft = solid ? '#fff' : pale ? '#736e66' : bw || blank ? '#3c3932' : deep;
    box(x, a + 0.9, b + 0.9, w - 1.8, h - 1.8, pale ? '#cfcac0' : bw || blank ? '#55514a' : deep, pale ? 0.5 : solid ? 0.9 : bw || blank ? 0.7 : 0.6, solid ? deep : pale || c.hide ? '#fff' : tint, 3.5);
    const m = a + w / 2, u = h / 50, sm = 7.5 * Math.max(1, u); if (c.gone) return;
    if (on('number') || c.hide) say(x, String(e.z), a + 4, b + 9.6 * u, sm, ink, 800);
    const showS = !c.hide || c.hide === 'name', showN = on('ename'), mass = on('mass'), sh = electrons;
    if (c.hide) {
      if (showS) say(x, e.s, m, b + 26 * u, 16 * u, ink, 800, 'center'); else box(x, a + w * 0.24, b + 12 * u, w * 0.52, 18 * u, PEN, PENW, '#fff', 3);
      if (c.hide === 'sym') thin(x, e.name, m, b + 41 * u, w - 3.6, sm, '#3c3932'); else hl(x, a + 5, b + 42 * u, a + w - 5, PEN, PENW); return;
    }
    if (mass && sh) thin(x, e.mass, a + w - 3.5, b + 9.4 * u, w - 20, sm, soft, 600, 'right');
    const s = (sh ? 14.5 : 17 + (showN ? 0 : 3)) * u, y = b + (sh ? 21.6 : (mass ? 25 : 28) + (showN ? 0 : 3)) * u; say(x, e.s, m, y, s, ink, 800, 'center');
    if (showN) thin(x, e.name, m, sh ? b + 31.3 * u : mass ? b + 35.2 * u : b + 40 * u, w - 3.6, sm, solid ? '#fff' : pale ? '#736e66' : INK, 700);
    if (sh) { const k = shells(e.z), two = k.length > 4; thin(x, k.slice(0, 4).join(', '), m, b + (two ? 39.4 : 42) * u, w - 3.6, sm, soft, 700); if (two) thin(x, k.slice(4).join(', '), m, b + 47 * u, w - 3.6, sm, soft, 700); }
    else if (mass) thin(x, e.mass, m, b + 44.6 * u, w - 3.6, sm, soft, 600);
  };
  const grid = (x: Ctx, g: Grid, look: (e: El) => Cell, c: string[]) => {
    const { cw, ch, L, y0, gap } = g;
    if (on('labels')) { for (let k = 1; k <= 18; k++) { const first = [1, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 1][k - 1]; say(x, String(k), L + (k - 0.5) * cw, y0 + (first - 1) * ch - 3, 8.5, c[0], 800, 'center'); } for (let p = 1; p <= 7; p++) say(x, String(p), L - 4, y0 + (p - 0.5) * ch + 3, 8.5, c[0], 800, 'right'); }
    for (const e of elements) cell(x, e, L + (e.col - 1) * cw, y0 + (e.row - 1) * ch + (e.row > 7 ? gap : 0), cw, ch, look(e));
    [['Lanthanoids', '58 to 71', 'lan'], ['Actinoids', '90 to 103', 'act']].forEach(([a, b, k], i) => { const y = y0 + (7 + i) * ch + gap, col = bw ? INK : blank || by !== 'family' ? c[0] : KIN[k as Kin][1]; say(x, a, L + 3 * cw - 9, y + ch / 2 - 1, 9.5, col, 800, 'right'); say(x, b, L + 3 * cw - 9, y + ch / 2 + 10, 8, SOFT, 700, 'right'); x.fillStyle = col; x.beginPath(); x.moveTo(L + 3 * cw - 5, y + ch / 2 - 4); x.lineTo(L + 3 * cw, y + ch / 2); x.lineTo(L + 3 * cw - 5, y + ch / 2 + 4); x.fill(); });
  };
  /** Colour key, in the empty space above the d-block. */
  const key = (x: Ctx, l: number, y: number, w: number, cols: number, step: number) => { tap('by', l, y - 3, w, Math.ceil(legend.length / cols) * step + 3); legend.forEach(([t, d, f], i) => { const a = l + (i % cols) * (w / cols), b = y + Math.floor(i / cols) * step; const z = Math.min(12, step - 2); box(x, a, b, z, z, d, 0.8, f, 3); say(x, t, a + z + 5, b + z * 0.78, 9, INK, 700); }); };
  const sample = (x: Ctx, l: number, y: number) => {
    const w = 62, h = 72; cell(x, elements[10], l, y, w, h, {}); const lx = l + w + 5, u = h / 50, notes: [number, string][] = [], m = on('mass');
    if (on('number')) notes.push([6.8, electrons && m ? 'Atomic number, mass' : 'Atomic number']); notes.push([electrons ? 18 : 20, 'Symbol']); if (on('ename')) notes.push([electrons ? 28.5 : m ? 33 : 37.5, 'Name']); if (electrons) notes.push([40, 'Electrons in each shell']); else if (m) notes.push([42.5, 'Atomic mass']);
    for (const [v, t] of notes) { hl(x, lx - 3, y + v * u, lx + 7, '#8d877b', 0.7); say(x, t, lx + 11, y + v * u + 3, 8.5, INK, 700); }
  };
  const fit = (A: Area): Grid => { const L = A.L - 10 + (on('labels') ? 9 : 0), R = A.R + 10, y0 = A.T + (on('labels') ? 9 : 0), gap = 8; return { L, y0, gap, cw: (R - L) / 18, ch: (A.B - y0 - gap) / 9 }; };
  const table = (x: Ctx, A: Area, g: Grid, whole = true) => {
    grid(x, g, (e) => (lit.size ? (lit.has(e.z) ? { strong: bw || o.rest !== 'hide' } : o.rest === 'hide' ? { gone: true } : { pale: true }) : {}), A.c);
    const l = g.L + 2.35 * g.cw, y = g.y0 + 2, r = g.L + 12 * g.cw - 8; sample(x, l, y + 8);
    const mid = g.L + 9 * g.cw + 8, lx = whole ? l + 196 : mid, n = legend.length; // on the poster, nothing but the heading crosses a join
    if (n) key(x, lx, y + (n < 7 ? 18 : whole ? 4 : -3), r - lx, whole && n > 6 ? 2 : 1, whole || n < 7 ? 17 : 10.9); else if (!lit.size) { say(x, '118 elements', whole ? l + 210 : mid, y + 40, whole ? 20 : 18, A.c[0], 800); thin(x, '18 groups (down), 7 periods (across)', whole ? l + 210 : mid, y + 57, whole ? 200 : r - mid, 9.5, SOFT, 700, 'left'); }
    if (lit.size) { const ty = !whole ? y + 85 : n ? y + 109 : y + 44; x.font = `800 10px ${F}`; const tw = x.measureText(litName).width + 18, tx = !whole ? l : n ? l + 196 : l + 210; box(x, tx, ty, tw, 17, '', 0, A.c[0], 8.5); say(x, litName, tx + 9, ty + 12, 10, '#fff', 800); tap(noteAt, tx, ty, tw, 17); }
    if (note) tell(x, noteAt, note, l, y + (whole || !lit.size ? 88 : 105), 186, whole || !lit.size ? 28 : 17);
  };
  const paper = async (oo: Opts, t = title) => stage(oo, t, PH, PW, o.school ? 84 : 70);

  if (type === 'cards') {
    const draw = await paper(q);
    return pdf([(x) => {
      const A = draw(x); if (note) { tell(x, noteAt, note, A.L - 6, A.T, A.R - A.L + 12); A.T += 25; } const g = 8, L = A.L - 6, R = A.R + 6, cw = (R - L - 4 * g) / 5, ch = (A.B - A.T - 3 * g) / 4;
      elements.slice(0, 20).forEach((e, i) => {
        const a = L + (i % 5) * (cw + g), b = A.T + Math.floor(i / 5) * (ch + g), [, d, f] = tone(e), k = shells(e.z), off = lit.size && !lit.has(e.z), deep = off ? '#736e66' : d, tint = off ? '#f3f1ec' : f, u = ch / 112;
        box(x, a, b, cw, ch, deep, 1, tint, 10); x.save(); x.beginPath(); x.roundRect(a, b, cw, ch, 10); x.clip(); x.fillStyle = '#fff'; x.fillRect(a + 1, b + 76 * u, cw - 2, ch); x.restore(); box(x, a, b, cw, ch, deep, 1.1, '', 10);
        if (on('number')) { box(x, a + 7, b + 7, 22, 15, '', 0, deep, 7.5); say(x, String(e.z), a + 18, b + 18, 10, '#fff', 800, 'center'); } if (on('mass')) say(x, e.mass, a + 34, b + 18, 9, deep, 700);
        say(x, e.s, a + 9, b + 51 * u, 32 * u, deep, 800); if (on('ename')) thin(x, e.name, a + 9, b + 70.5 * u, cw - 82, 11.5, INK, 800, 'left');
        const cx = a + cw - 38, cy = b + 39 * u, top = 30 * u; x.fillStyle = deep; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
        k.forEach((n, s) => { const r = 5 + ((s + 1) * (top - 5)) / Math.max(3, k.length); x.strokeStyle = deep; x.globalAlpha = 0.55; x.lineWidth = 0.7; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.globalAlpha = 1; for (let j = 0; j < n; j++) { const t = -Math.PI / 2 + (j * 2 * Math.PI) / n; x.fillStyle = deep; x.beginPath(); x.arc(cx + r * Math.cos(t), cy + r * Math.sin(t), 2, 0, 7); x.fill(); } });
        const y1 = b + 89 * u; say(x, `Shells ${k.join(', ')}`, a + 9, y1, 8.5, INK, 800); say(x, `Valency ${USES[i][0]}`, a + cw - 9, y1, 8.5, INK, 800, 'right'); thin(x, USES[i][1], a + 9, b + 103 * u, cw - 18, 8.5, SOFT, 700, 'left');
      });
    }], q, true);
  }
  if (type === 'poster') {
    // The A4 page drawn at twice the size, then cut into four. The joins fall between boxes.
    const mx = 32, my = 32, w = PH - 2 * mx, h = PW - my - 38, draw = await stage(q, title, w, h, o.school ? 72 : 62);
    return pdf([0, 1, 2, 3].map((i): Draw => (x) => {
      const c = i % 2, r = Math.floor(i / 2), from = taps.list.length; x.save(); x.beginPath(); x.rect(mx, my, w, h); x.clip(); x.translate(mx - c * w, my - r * h); x.scale(2, 2);
      const A = draw(x), ch = A.themed ? 45 : 45.5, cw = (w - (A.themed ? 62 : 44)) / 18; table(x, A, { cw, ch, L: w / 2 - 9 * cw, y0: h / 2 - 4 * ch, gap: 9 }, false); x.restore();
      for (const t of taps.list.splice(from)) { const l = mx - c * w + t.x * 2, u = my - r * h + t.y * 2, a = Math.max(mx, l), b = Math.max(my, u), e = Math.min(mx + w, l + t.w * 2), f = Math.min(my + h, u + t.h * 2); if (e - a > 20 && f - b > 8) taps.list.push({ ...t, x: a, y: b, w: e - a, h: f - b }); }
      const G = '#77726a', R = mx + w, B = my + h, hatch = (a: number, b: number, ww: number, hh: number) => { x.save(); x.beginPath(); x.rect(a, b, ww, hh); x.clip(); x.fillStyle = '#f4f2ee'; x.fillRect(a, b, ww, hh); x.strokeStyle = '#d8d3c9'; x.lineWidth = 0.7; for (let k = -hh; k < ww + hh; k += 7) { x.beginPath(); x.moveTo(a + k, b + hh); x.lineTo(a + k + hh, b); x.stroke(); } x.restore(); };
      const tag = (t: string, cx: number, cy: number, turn = 0) => { x.save(); x.translate(cx, cy); x.rotate(turn); x.font = `700 8.5px ${F}`; const tw = x.measureText(t).width + 12; x.fillStyle = '#fff'; x.fillRect(-tw / 2, -5.5, tw, 11); say(x, t, 0, 3, 8.5, INK, 700, 'center'); x.restore(); };
      if (!c) hatch(R, my, 18, h); if (!r) hatch(mx, B, w, 14);
      x.strokeStyle = G; x.lineWidth = 0.7; for (const [a, b, sx, sy] of [[mx, my, -1, -1], [R, my, 1, -1], [mx, B, -1, 1], [R, B, 1, 1]]) { x.beginPath(); x.moveTo(a + sx * 4, b); x.lineTo(a + sx * 17, b); x.moveTo(a, b + sy * 4); x.lineTo(a, b + sy * 13); x.stroke(); }
      if (c) { vl(x, mx, my, B, INK, 0.9, [6, 4]); tag('Cut along this line', mx - 10, my + h * 0.5, -Math.PI / 2); } else tag(`Put glue here. Page ${i + 2} goes on top`, R + 9, my + h / 2, -Math.PI / 2);
      if (r) { hl(x, mx, my, R, INK, 0.9, [6, 4]); tag('Cut along this line', mx + w * 0.5, my - 10); } else tag(`Put glue here. Page ${i + 3} goes on top`, mx + w * 0.5, B + 7);
      const ly = r ? PW - 17 : 24; say(x, `Page ${i + 1} of 4: ${r ? 'bottom' : 'top'} ${c ? 'right' : 'left'}`, mx + 20, ly, 8.5, INK, 800); for (let k = 0; k < 4; k++) box(x, mx + 148 + (k % 2) * 11, ly - 10 + Math.floor(k / 2) * 6.5, 10, 5.5, G, 0.6, k === i ? INK : '#fff');
    }), q, true);
  }
  if (blank || type === 'quiz') {
    const pool = elements.filter((e) => (o.ask === '20' ? e.z <= 20 : o.ask === '36' ? e.z <= 36 : o.ask === 'main' ? e.block === 's' || e.block === 'p' : true)).map((e) => e.z), many = blank ? pool.length : Math.min(pool.length, num(o.blanks, 30, 1, 118)), draws = [await paper(q), await paper(q, `${title}: answers`)];
    const pages = forEachName(o, (p, i): Draw[] => {
      const d = dice(num(o.set, 1, 1, 999) * 97 + i), bag = [...pool]; for (let k = bag.length - 1; k > 0; k--) { const r = d(0, k); [bag[k], bag[r]] = [bag[r], bag[k]]; } const ask = new Set(bag.slice(0, many));
      const sheet = (ans: boolean): Draw => (x) => {
        const A = draws[ans ? 1 : 0](x), g = fit(A), l = g.L + 2.35 * g.cw, r = g.L + 12 * g.cw - 12; grid(x, g, (e) => (ask.has(e.z) ? (ans ? { strong: !blank } : { hide: write }) : blank ? { pale: true } : {}), A.c);
        let y = g.y0 + 4; if (ans) { txt(x, '', `Answers${p.name ? `: ${p.name}` : ''}`, { x: l, y, w: r - l, h: 21, size: 15, weight: 800, color: A.c[0], va: 'bottom', most: 1 }); say(x, blank ? 'Check each box and circle the ones to learn again.' : 'The dark boxes are the ones that were empty.', l, y + 32, 9.5, SOFT, 700); y += 44; }
        else { nameRow(x, { ...A, L: l, R: r, T: y }, p, [['name', 'Name', 5], ['cls', 'Class', 2.2], ['marks', `Marks / ${many}`, 3]]); say(x, `Write the ${askOne} in each of the ${many} empty boxes.`, l, y + 38, 10.5, INK, 700); if (blank) say(x, 'Tip: start with Groups 1, 2, 17 and 18, then fill the middle.', l, y + 54, 9.5, SOFT, 600); y += 54; }
        if (legend.length) key(x, l, y, r - l, 3, 17);
      };
      return o.key === 'yes' ? [sheet(false), sheet(true)] : [sheet(false)];
    });
    return pdf(pages, q, true);
  }
  const draw = await paper(q); return pdf([(x) => { const A = draw(x); table(x, A, fit(A)); }], q, true);
}

/* ---------- times tables ---------- */
async function tables(o: Opts) {
  const lay = o.layout || 'cards', notes: [string, string][] = [], most = lay === 'poster' ? 50 : 100;
  /** A table number as typed. Anything that cannot be used is changed, and the page says so. */
  const read = (f: 'from' | 'to', d: number) => { const t = o[f], label = f === 'from' ? 'First table' : 'Last table'; if (t === undefined) return d; const n = Number(t), v = t === '' || !Number.isFinite(n) ? d : Math.min(100, Math.max(1, Math.round(n))); if (t === '') notes.push([f, `${label} is empty, so ${d} is used.`]); else if (v !== n) notes.push([f, `${label}: ${t.slice(0, 12)} cannot be used, so ${v} is used. Choose a whole number from 1 to 100.`]); return v; };
  const p = read('from', 2), q = read('to', 20), a = Math.min(p, q), b = Math.max(p, q), last = Math.min(b, a + most - 1); if (last < b) notes.push(['to', `One poster file holds ${most} tables, so this one stops at ${last}. Make a second file for the rest.`]);
  const upto = num(o.upto, 10, 10, 20), hi = o.digits === 'hi', mode = o.mode || 'full', D = (n: number) => (hi ? String(n).replace(/\d/g, (d) => String.fromCharCode(0x966 + Number(d))) : String(n));
  const range = Array.from({ length: last - a + 1 }, (_, i) => a + i), RB = ['#d64545', '#e07b1f', '#c79a10', '#3b9a57', '#1f8fa3', '#3c63d0', '#7a4fcf', '#c24a93'];
  const nameOf = (n: number) => (hi ? `${D(n)} का पहाड़ा` : `Table of ${n}`), title = o.heading || (lay === 'grid' ? (hi ? 'पहाड़ा चार्ट' : 'Multiplication chart') : lay === 'race' ? (hi ? 'पहाड़ों की दौड़' : 'Tables speed test') : a === last ? (lay === 'poster' ? (hi ? 'पहाड़ा याद करो' : 'Learn your table') : nameOf(a)) : hi ? `${D(a)} से ${D(last)} तक के पहाड़े` : `Tables ${a} to ${last}`), look = await stage(o, title), pages: Draw[] = [];
  const draw = (x: Ctx, first = true) => { const A = look(x); if (first) for (const [f, t] of notes) { tell(x, f, t, A.L, A.T - 4, A.R - A.L); A.T += 20; } return A; };
  const hide = (n: number, k: number) => mode === 'blank' || (mode === 'some' && dice(n * 97 + k * 13 + num(o.set, 1, 1, 999))(0, 2) > 0);
  if (lay === 'grid') {
    const n = upto;
    pages.push((x) => { const A = draw(x), [deep, mid, tint] = A.c, z = Math.min((A.R - A.L) / (n + 1), (A.B - A.T - 8) / (n + 1)), L = A.L + (A.R - A.L - z * (n + 1)) / 2, T = A.T + 4, hh = Math.min(z * 1.36, (A.B - T) / (n + 1));
      for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { const head = !r || !c, sq = r === c && r > 0, v = !r && !c ? '×' : String(r ? (c ? r * c : r) : c); box(x, L + c * z, T + r * hh, z, hh, head ? '#fff' : '#d9d5ca', 0.7, head ? deep : sq ? mid + '40' : (r + c) % 2 ? '#fff' : tint); if (head || !hide(r, c)) say(x, v === '×' ? v : D(Number(v)), L + (c + 0.5) * z, T + (r + 0.5) * hh + z * 0.15, Math.min(17, z * (v.length > 2 ? 0.38 : 0.46)), head ? '#fff' : sq ? deep : INK, head || sq ? 800 : 600, 'center'); } });
    return pdf(pages, o);
  }
  if (lay === 'race') {
    const all = range.flatMap((n) => Array.from({ length: upto }, (_, k) => [n, k + 1] as [number, number])), make = (q: Opts, i: number): Draw[] => { const d = dice(num(o.set, 1, 1, 999) * 31 + i * 7), bag = [...all]; for (let k = bag.length - 1; k > 0; k--) { const r = d(0, k); [bag[k], bag[r]] = [bag[r], bag[k]]; } const list = Array.from({ length: 60 }, (_, k) => bag[k % bag.length]);
      const page = (key: boolean): Draw => (x) => { const A = draw(x, !i && !key), y0 = nameRow(x, A, q, hi ? [['name', 'नाम', 4], ['time', 'समय', 2], ['score', `अंक / ${D(60)}`, 2]] : [['name', 'Name', 4], ['time', 'Time', 2], ['score', 'Score / 60', 2]]), cw = (A.R - A.L) / 4, rh = (A.B - y0 - 4) / 15; list.forEach(([m, k], t) => { const l = A.L + Math.floor(t / 15) * cw, y = y0 + (t % 15) * rh; box(x, l + 3, y + 3, cw - 6, rh - 6, A.c[1] + '66', 0.8, t % 2 ? '#fff' : A.c[2], 9); say(x, `${D(m)} × ${D(k)} =`, l + cw * 0.56, y + rh * 0.62, 13, INK, 700, 'right'); if (key) say(x, D(m * k), l + cw * 0.63, y + rh * 0.62, 13, A.c[0], 800); else box(x, l + cw * 0.61, y + 7, cw * 0.31, rh - 14, PEN, PENW, '#fff', 5); }); };
      return o.key === 'no' ? [page(false)] : [page(false), page(true)]; };
    return pdf(forEachName(o, make), o);
  }
  const big = lay === 'poster', per = big ? 1 : upto > 12 || o.size === 'big' ? 4 : 12;
  for (let s = 0; s < range.length; s += per) pages.push((x) => {
    // A page with few tables gets larger cards. One table alone also gets a mixed-up practice card beside it.
    const list = range.slice(s, s + per), pair = !big && list.length === 1 && mode === 'full', cards = pair ? [list[0], list[0]] : list, k = cards.length, cols = k === 1 ? 1 : k < 3 || k === 4 ? 2 : 3, rows = Math.ceil(k / cols);
    const A = draw(x, !s), gap = 9, L = A.L - (A.themed ? 6 : 0), R = A.R + (A.themed ? 6 : 0), cw = (R - L - (cols - 1) * gap) / cols, ch = (A.B - A.T - (rows - 1) * gap) / rows;
    cards.forEach((n, i) => {
      const test = pair && i === 1, order = Array.from({ length: upto }, (_, j) => j + 1); if (test) { const d = dice(n * 31 + num(o.set, 1, 1, 999)); for (let j = upto - 1; j > 0; j--) { const r = d(0, j); [order[j], order[r]] = [order[r], order[j]]; } }
      const own = o.rainbow === 'yes' ? RB[(s + i) % RB.length] : A.c[0], soft = o.rainbow === 'yes' ? own + '1c' : A.c[2], cx = L + (i % cols) * (cw + gap), cy = A.T + Math.floor(i / cols) * (ch + gap), head = big ? 92 : Math.min(54, Math.max(27, ch * 0.1)), rh = (ch - head - 8) / upto;
      const left = 34 + 8 * String(n).length, fs = Math.min(34, rh * 0.8, ((cw - 20) / (left + 58)) * 13), k0 = fs / 13, m = cx + cw / 2, c0 = m + ((left - 58) / 2) * k0, name = a === last && !big && !o.heading ? (test ? (hi ? 'अब खुद करो' : 'Now you try') : mode === 'full' ? (hi ? 'पढ़ो और याद करो' : 'Read and learn') : hi ? 'उत्तर लिखो' : 'Fill in the answers') : test ? (hi ? 'अब खुद करो' : 'Now you try') : nameOf(n);
      box(x, cx, cy, cw, ch, own, 1.1, '#fff', 11); x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 11); x.clip(); x.fillStyle = own; x.fillRect(cx, cy, cw, head); for (let j = 0; j < upto; j += 2) { x.fillStyle = soft; x.fillRect(cx, cy + head + 4 + j * rh, cw, rh); } x.restore();
      if (big) { say(x, name, m, cy + 60, 40, '#fff', 800, 'center'); const st = LOOKS[o.design]?.s ?? ['⭐', '✏️']; sticker(x, st[0], cx + 62, cy + 46, 50, -10); sticker(x, st[1], cx + cw - 62, cy + 46, 50, 10); } else say(x, name, m, cy + head * 0.685, head * 0.44 + 1.1, '#fff', 800, 'center');
      order.forEach((v, j) => { const y = cy + head + 4 + (j + 0.5) * rh + fs * 0.35; say(x, D(n), c0 - 34 * k0, y, fs, INK, 700, 'right'); say(x, '×', c0 - 24 * k0, y, fs, SOFT, 600, 'center'); say(x, D(v), c0 + 4 * k0, y, fs, INK, 700, 'right'); say(x, '=', c0 + 15 * k0, y, fs, SOFT, 600, 'center'); if (test || hide(n, v)) hl(x, c0 + 26 * k0, y + 2, c0 + 58 * k0, PEN, PENW); else say(x, D(n * v), c0 + 58 * k0, y, fs, own, 800, 'right'); });
    });
  });
  return pdf(pages, o);
}

/* ---------- maths worksheets ---------- */
type Dice = (a: number, b: number) => number;
/** One question. In `t`, "_" is an empty box, "○" an empty circle and "{3/4}" a fraction; `a` holds the answers in order. */
export type Q = { v: 'col' | 'ld' | 'line' | 'seq' | 'words' | 'count' | 'pie'; t: string; a: string[]; n?: number[]; s?: string; how?: string };
type Op = 'add' | 'sub' | 'mul' | 'div';
const OPS: Op[] = ['add', 'sub', 'mul', 'div'], SIGN = { add: '+', sub: '−', mul: '×', div: '÷' };
/** 125000 as 1,25,000, the Indian way. */
export const rup = (n: number) => { const s = String(Math.abs(n)), t = s.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ','); return (n < 0 ? '−' : '') + (t ? t + ',' : '') + s.slice(-3); };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a)), one = <T,>(d: Dice, l: readonly T[]) => l[d(0, l.length - 1)];
const signed = (n: number) => (n < 0 ? `(−${-n})` : String(n)), minus = (n: number) => String(n).replace('-', '−');
/** n/d in simplest form, as a mixed number when it is more than 1. */
const frac = (n: number, d: number) => { const g = gcd(n, d) || 1, a = n / g, b = d / g, w = Math.floor(a / b); return b === 1 ? String(a) : w ? `{${w} ${a % b}/${b}}` : `{${a}/${b}}`; };
/** A whole number of tenths, hundredths or thousandths, written as a decimal. */
const dec = (n: number, p: number, full = false) => { const s = String(n).padStart(p + 1, '0'), t = p ? `${s.slice(0, -p)}.${s.slice(-p)}` : s; return full || !p ? t : t.replace(/\.?0+$/, ''); };

function basic(d: Dice, op: Op, lv: number, o: Opts): Q {
  const own = o.level === 'own', dg = num(o.digits, 2, 1, 4), want = own ? o.carry : 'any', line = (a: string, s: string, b: string, r: string): Q => ({ v: 'line', t: `${a} ${s} ${b} = _`, a: [r] });
  const col = (a: number, b: number, s: string, r: number): Q => ({ v: 'col', t: `${a} ${s} ${b} = _`, a: [String(r)], n: [a, b], s }), size = (n: number): [number, number] => [n > 1 ? 10 ** (n - 1) : 1, 10 ** n - 1];
  if (!own && lv > 6) { // positive and negative numbers
    const m = lv === 7 ? 20 : 90, k = lv === 7 ? 9 : 15, z = () => d(2, m) * (d(0, 1) ? 1 : -1); let a = z(), b = z(); if (a > 0 && b > 0) b = -b;
    if (op === 'add') return line(minus(a), '+', signed(b), minus(a + b)); if (op === 'sub') return line(minus(a), '−', signed(b), minus(a - b));
    a = d(2, k) * (d(0, 1) ? 1 : -1); b = d(2, lv === 7 ? 9 : 12) * (a > 0 || d(0, 1) ? -1 : 1); return op === 'mul' ? line(minus(a), '×', signed(b), minus(a * b)) : line(minus(a * b), '÷', signed(b), minus(a));
  }
  if (op === 'add' || op === 'sub') {
    if (own && dg === 1 && op === 'sub' && want === 'yes') { const a = d(11, 18), b = d((a % 10) + 1, 9); return col(a, b, '−', a - b); }
    const [lo, hi] = size(own ? dg : lv); let a = d(lo, hi), b = d(lo, hi);
    for (let t = 0; t < 400; t++) {
      a = d(lo, hi); b = d(lo, hi); if (op === 'sub' && !own && lv === 1) { a = d(3, 18); b = d(Math.max(1, a - 9), Math.min(9, a - 1)); } if (op === 'sub' && a < b) [a, b] = [b, a]; if (op === 'sub' && a === b) continue;
      if (want !== 'yes' && want !== 'no') break; const A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number), c = A.some((v, i) => (op === 'add' ? v + (B[i] ?? 0) > 9 : v < (B[i] ?? 0))); if (c === (want === 'yes')) break;
    }
    return col(a, b, SIGN[op], op === 'add' ? a + b : a - b);
  }
  if (op === 'mul') {
    if (own) { const [lo, hi] = size(dg); const a = d(Math.max(2, lo), hi), b = o.by === '2' ? d(11, 99) : d(2, 9); return col(a, b, '×', a * b); }
    if (lv < 3) { const a = one(d, lv === 1 ? [1, 2, 3, 5, 10] : [2, 3, 4, 5, 10]), b = d(1, 10); return line(String(a), '×', String(b), String(a * b)); }
    const [lo, hi] = size(lv === 3 ? 2 : 3), a = d(lo, hi), b = lv < 5 ? d(2, 9) : lv === 5 ? d(11, 99) : d(101, 999); return col(a, b, '×', a * b);
  }
  if (!own && lv < 3) { const b = one(d, lv === 1 ? [1, 2, 5, 10] : [2, 3, 4, 5, 10]), r = d(1, 10); return line(String(b * r), '÷', String(b), String(r)); }
  const [lo, hi] = size(own ? dg : lv === 3 ? 2 : lv === 4 ? 3 : lv === 5 ? 4 : 5), b = own ? (o.by === '2' && dg > 1 ? d(11, dg === 2 ? 30 : 99) : d(2, 9)) : lv < 5 ? d(2, 9) : d(11, lv === 5 ? 40 : 99), rem = own ? o.rem === 'yes' : lv > 3;
  const easy = own && dg === 1, a0 = Math.max(lo, b * 2 > hi ? b : b * 2), a = easy ? b * d(2, 9) + (rem ? d(0, b - 1) : 0) : d(a0, hi), x = rem ? a : Math.max(b, a - (a % b)), r = x % b, w = Math.floor(x / b); return { v: 'ld', t: `${x} ÷ ${b} = _`, a: [r ? `${w} R ${r}` : String(w)], n: [x, b] };
}
const pairs = (r: number) => Array.from({ length: 19 }, (_, i) => i + 2).filter((k) => r % k === 0 && r / k > 1 && r / k <= 20);
/** A short sum that comes to `r`. Used inside the colouring page and the maze. */
function sumFor(d: Dice, op: Op, r: number, lv: number): string {
  const top = lv < 3 ? 9 : lv < 5 ? 40 : 99;
  if (op === 'add') { const a = d(1, r - 1); return `${a} + ${r - a}`; } if (op === 'sub') { const b = d(1, top); return `${r + b} − ${b}`; } if (op === 'div') { const b = d(2, lv < 3 ? 5 : lv < 6 ? 10 : 12); return `${r * b} ÷ ${b}`; }
  const f = pairs(r); if (!f.length) return `${r} × 1`; const k = one(d, f); return `${k} × ${r / k}`;
}
const opOf = (o: Opts, d: Dice, lv: number): Op => (OPS.includes(o.ops as Op) ? (o.ops as Op) : o.ops === 'mix' ? one(d, lv < 3 ? (['add', 'sub'] as const) : OPS) : d(0, 1) ? 'add' : 'sub');

function missing(d: Dice, lv: number, o: Opts): Q {
  const op = opOf(o, d, lv), m = [9, 30, 99, 500, 999, 999, 999, 999][lv - 1], k = [5, 10, 10, 12, 20, 25, 25, 25][lv - 1];
  if (lv > 5 && !['add', 'sub'].includes(op)) { const a = d(2, 12), n = d(2, 15), c = d(1, 30); return op === 'mul' ? { v: 'line', t: `${a} × _ + ${c} = ${a * n + c}`, a: [String(n)] } : { v: 'line', t: `_ ÷ ${a} + ${c} = ${n + c}`, a: [String(a * n)] }; }
  let a: number, b: number, r: number; if (op === 'add') { a = d(1, m); b = d(1, m); r = a + b; } else if (op === 'sub') { r = d(1, m); b = d(1, m); a = r + b; } else if (op === 'mul') { a = d(2, k); b = d(2, Math.max(5, Math.min(12, k))); r = a * b; } else { b = d(2, Math.min(12, Math.max(5, k))); r = d(2, k); a = b * r; }
  const h = d(0, 1), s = SIGN[op]; return { v: 'line', t: h ? `_ ${s} ${b} = ${rup(r)}` : `${rup(a)} ${s} _ = ${rup(r)}`, a: [rup(h ? a : b)] };
}
function compare(d: Dice, lv: number): Q {
  const q = (a: string, b: string, k: number): Q => ({ v: 'line', t: `${a} ○ ${b}`, a: [k < 0 ? '<' : k > 0 ? '>' : '='] }), same = d(0, 5) === 0;
  if (lv >= 7 && d(0, 1)) { const a = d(2, 60) * (d(0, 2) ? -1 : 1), b = same ? a : d(2, 60) * (d(0, 2) ? -1 : 1); return q(minus(a), minus(b), a - b); }
  if (lv >= 6 && d(0, 1)) { const b = d(3, 12), a = d(1, b - 1), k = d(2, 4), e = same ? b * k : d(3, 12), c = same ? a * k : d(1, e - 1); return q(`{${a}/${b}}`, `{${c}/${e}}`, a * e - c * b); }
  if (lv >= 5 && d(0, 1)) { const a = d(101, 999), b = same ? a : Math.max(101, a + d(-30, 30)), p = d(1, 2); return q(dec(a, 2), p === 1 && !same ? dec(Math.round(b / 10), 1) : dec(b, 2), a - (p === 1 && !same ? Math.round(b / 10) * 10 : b)); }
  const hi = [20, 99, 999, 9999, 99999, 999999, 999999, 999999][lv - 1], lo = lv === 1 ? 1 : 10 ** (String(hi).length - 1);
  if (lv < 3 || d(0, 1)) { if (d(0, 1) && lv < 5 && (lv > 1 || same)) { const r = d(lv === 1 ? 4 : 11, Math.min(hi, 99)), e = same ? r : Math.max(1, r + d(-4, 4)), a = d(1, r - 1); return q(`${a} + ${r - a}`, String(e), r - e); } const a = d(lo, hi), near = Math.max(lo, Math.min(hi, a + d(-Math.ceil(hi / 12), Math.ceil(hi / 12)))), b = same ? a : d(0, 1) ? near : d(lo, hi); return q(rup(a), rup(b), a - b); }
  const a = d(3, 12), b = d(3, 12), r = a * b, e = same ? r : Math.max(4, r + d(-6, 6)), c = d(1, e - 1); return q(`${a} × ${b}`, d(0, 1) ? String(e) : `${c} + ${e - c}`, r - e);
}
function seq(d: Dice, lv: number): Q {
  const n = 6; let L: number[] = [], rule = '', p = 0, end = false; const arith = (a: number, s: number, q = 0) => { L = Array.from({ length: n }, (_, i) => a + i * s); p = q; rule = s < 0 ? `Take away ${dec(-s, q)}` : `Add ${dec(s, q)}`; };
  const k = d(0, 3);
  if (lv === 1) { const s = one(d, [1, 1, 2, 10]); arith(d(1, s === 10 ? 4 : 12), s); } else if (lv === 2) { const s = one(d, [2, 3, 4, 5, 10, -1, -2, -5]); arith(s < 0 ? d(30, 60) : d(1, 30), s); }
  else if (lv === 3) { const s = one(d, [3, 4, 6, 7, 8, 9, 11, 25, 50, -3, -4, -10]); arith(s < 0 ? d(60, 99) : d(1, 50), s); }
  else if (lv === 4 || (lv === 5 && k < 2)) { const s = one(d, [12, 15, 25, 75, 100, 125, 250, 1000, -7, -25, -50]); arith(s < 0 ? d(300, 900) : d(5, 400), s); } else if (lv === 5) { if (k === 2) { const m = d(2, 3), a = d(1, 5); L = Array.from({ length: n }, (_, i) => a * m ** i); rule = `Multiply by ${m}`; end = true; } else arith(d(2, 30), one(d, [2, 3, 5, 15]), 1); }
  else if (lv === 6) { if (k < 2) { const a = d(1, 20), s = d(1, 5); L = [a]; for (let i = 1; i < n; i++) L.push(L[i - 1] + s + i - 1); rule = `Add ${s}, then ${s + 1}, then ${s + 2}`; end = true; } else if (k === 2) { const a = d(1, 9); L = Array.from({ length: n }, (_, i) => (a + i) ** 2); rule = 'Square numbers'; end = true; } else arith(d(5, 90), one(d, [25, 15, 75, 35]), 2); }
  else if (k === 0) arith(d(5, 30), -d(6, 15)); else if (k === 1) { const a = d(1, lv === 7 ? 9 : 15); L = Array.from({ length: n }, (_, i) => (a + i) ** 2); rule = 'Square numbers'; end = true; } else if (k === 2) { if (lv === 7) { const m = d(2, 4), a = d(2, 6); L = Array.from({ length: n }, (_, i) => a * m ** i); rule = `Multiply by ${m}`; } else { const a = d(1, 4); L = Array.from({ length: n }, (_, i) => (a + i) ** 3); rule = 'Cube numbers'; } end = true; }
  else { L = [d(1, 6), d(2, 9)]; while (L.length < n) L.push(L[L.length - 1] + L[L.length - 2]); rule = 'Add the last two numbers'; end = true; }
  const hide = end ? [4, 5] : one(d, [[4, 5], [3, 5], [2, 4], [1, 4], [0, 4], [2, 5]]), show = (v: number) => (p ? dec(v, p) : rup(v)); return { v: 'seq', t: L.map((v, i) => (hide.includes(i) ? '_' : show(v))).join(' ; '), a: hide.map((i) => show(L[i])), how: rule };
}
function fraction(d: Dice, lv: number, i: number): Q {
  const q = (t: string, a: string): Q => ({ v: 'line', t, a: [a] }), F2 = (a: number, b: number) => `{${a}/${b}}`, prop = (m: number): [number, number] => { const b = d(2, m); for (;;) { const a = d(1, b - 1); if (gcd(a, b) === 1) return [a, b]; } };
  if (lv <= 3) { if (i % 2 === 0) { const [a, b] = prop(8); return { v: 'pie', t: '_', a: [F2(a, b)], n: [a, b, (i >> 1) % 2] }; } for (;;) { const b = d(3, 12), a = d(1, b - 1), c = d(1, b - 1); if (d(0, 1)) { if (a + c < b && gcd(a + c, b) === 1) return q(`${F2(a, b)} + ${F2(c, b)} = _`, F2(a + c, b)); } else if (a > c && gcd(a - c, b) === 1) return q(`${F2(a, b)} − ${F2(c, b)} = _`, F2(a - c, b)); } }
  if (lv === 4) { const k = i % 3; if (k === 0) { const [a, b] = prop(9), m = d(2, 6); return d(0, 1) ? q(`${F2(a, b)} = {_/${b * m}}`, String(a * m)) : q(`${F2(a * m, b * m)} = {_/${b}}`, String(a)); } if (k === 1) { const [a, b] = prop(8), m = d(2, 6); return q(`Simplest form of ${F2(a * m, b * m)} = _`, F2(a, b)); } const b = d(4, 15), a = d(2, b - 1), c = d(1, a - 1); return d(0, 1) ? q(`${F2(a, b)} + ${F2(c, b)} = _`, frac(a + c, b)) : q(`${F2(a, b)} − ${F2(c, b)} = _`, frac(a - c, b)); }
  const m = lv === 5 ? 8 : 12, [a, b] = prop(m), [c, e] = prop(m), k = lv === 5 ? i % 2 : lv === 6 ? i % 3 : i % 4;
  if (k < 2) { const b2 = b === e ? b * 2 : e, c2 = b === e ? (c * 2 + 1 < b2 ? c * 2 + 1 : 1) : c, g = gcd(c2, b2), C = c2 / g, E = b2 / g; if (k === 0) return q(`${F2(a, b)} + ${F2(C, E)} = _`, frac(a * E + C * b, b * E)); return a * E >= C * b ? q(`${F2(a, b)} − ${F2(C, E)} = _`, frac(a * E - C * b, b * E)) : q(`${F2(C, E)} − ${F2(a, b)} = _`, frac(C * b - a * E, b * E)); }
  const w = lv > 6 && d(0, 1) ? d(1, 3) : 0, A = w ? `{${w} ${a}/${b}}` : F2(a, b), N = w * b + a; return k === 2 ? q(`${A} × ${F2(c, e)} = _`, frac(N * c, b * e)) : q(`${A} ÷ ${F2(c, e)} = _`, frac(N * e, b * c));
}
function decimal(d: Dice, lv: number, i: number): Q {
  const q = (t: string, a: string): Q => ({ v: 'line', t: `${t} = _`, a: [a] }), as = (p: number, hi: number) => { const a = d(11, hi), b = d(11, hi), x = Math.max(a, b), y = Math.min(a, b); return d(0, 1) || x === y ? q(`${dec(a, p, true)} + ${dec(b, p, true)}`, dec(a + b, p)) : q(`${dec(x, p, true)} − ${dec(y, p, true)}`, dec(x - y, p)); };
  const nz = (a: number, b: number) => { const v = d(a, b); return v % 10 ? v : v + 1; };
  if (lv <= 4) return as(1, 199); if (lv === 5) { if (i % 3 < 2) return as(2, 1999); const m = one(d, [10, 100]), a = nz(11, 999); return d(0, 1) ? q(`${dec(a, 2)} × ${m}`, dec(a * m, 2)) : q(`${dec(a, 1)} ÷ ${m}`, dec(a, m === 10 ? 2 : 3)); }
  if (lv === 6) { if (i % 3 === 0) return as(2, 9999); const a = nz(11, 299), b = d(2, 9), p = d(1, 2); return i % 3 === 1 ? q(`${dec(a, p)} × ${b}`, dec(a * b, p)) : q(`${dec(a * b, p)} ÷ ${b}`, dec(a, p)); }
  const a = nz(11, lv === 7 ? 99 : 199), b = nz(lv === 7 ? 2 : 11, lv === 7 ? 19 : 49), p = d(1, 2); if (i % 3 === 0) return as(3, 9999); return i % 3 === 1 ? q(`${dec(a, p)} × ${dec(b, 1)}`, dec(a * b, p + 1)) : q(`${dec(a * b, p + 1)} ÷ ${dec(b, 1)}`, dec(a, p));
}
function percent(d: Dice, lv: number, i: number): Q {
  const q = (t: string, a: string): Q => ({ v: 'line', t, a: [a] }), b = one(d, [2, 4, 5, 10, 20, 25, 50]), a = d(1, b - 1), k = i % 4;
  if (lv <= 5) { if (k === 0) return q(`{${a}/${b}} = _ %`, String((a * 100) / b)); if (k === 1) { const p = d(1, 19) * 5; return q(`${p}% as a fraction = _`, frac(p, 100)); } if (k === 2) { const p = d(1, 99); return q(`${p}% as a decimal = _`, dec(p, 2)); } const p = one(d, [10, 20, 25, 50, 75]), n = d(1, 20) * 20; return q(`${p}% of ${n} = _`, String((p * n) / 100)); }
  const p = d(1, 19) * 5, n = d(2, 40) * 20, v = (p * n) / 100; if (lv === 6) return k % 2 ? q(`${v} out of ${n} = _ %`, String(p)) : q(`${p}% of ${rup(n)} = _`, String(v));
  const r = d(1, 10) * 5, m = d(2, 50) * 20, c = (r * m) / 100; if (k === 0) return q(`Increase ₹${rup(m)} by ${r}%: _`, `₹${rup(m + c)}`); if (k === 1) return q(`Decrease ₹${rup(m)} by ${r}%: _`, `₹${rup(m - c)}`); if (k === 2) return lv === 7 ? q(`${v} out of ${n} = _ %`, String(p)) : q(`${p}% of _ = ${v}`, rup(n)); return q(`${p}% of ${rup(n)} = _`, String(v));
}
function counting(d: Dice, lv: number, i: number): Q {
  const s = ['🍎', '🍇', '🐢', '🦋', '🍉', '🚗', '🎈', '🏀', '🌹', '🐞', '🍓', '🐝', '🐘', '🍪'][(i + d(0, 13)) % 14];
  if (lv >= 3) { const g = d(2, lv > 3 ? 6 : 5), e = d(2, lv > 3 ? 8 : 6); return { v: 'count', t: `${g} × ${e} = _`, a: [String(g * e)], n: [g, e], s }; }
  if (lv === 2 && i % 2) { const a = d(2, 9), b = d(2, 9); return { v: 'count', t: `${a} + ${b} = _`, a: [String(a + b)], n: [a, b], s }; } const k = lv === 1 ? d(1, 10) : d(8, 20); return { v: 'count', t: '_', a: [String(k)], n: [k], s };
}

/* ---------- story sums ---------- */
const WHO = ['Asha', 'Rohan', 'Meera', 'Kabir', 'Zoya', 'Arjun', 'Priya', 'Imran', 'Ananya', 'Dev', 'Farah', 'Gurpreet', 'Lakshmi', 'Joseph', 'Nisha', 'Vivaan', 'Tenzin', 'Kavya', 'Salman', 'Riya'];
type Tale = (d: Dice, A: string, B: string) => [string, string, string, string]; // question, working, answer with unit ("#" is the number), picture
const TALES: Tale[][] = [
  [
    (d, A, B) => { const a = d(2, 9), b = d(2, 9); return [`${A} has ${a} marbles. ${B} gives ${A} ${b} more. How many marbles does ${A} have now?`, `${a} + ${b}`, '# marbles', '🔵']; },
    (d) => { const b = d(2, 6), a = b + d(2, 9); return [`${a} birds sit on a tree. ${b} birds fly away. How many birds are left on the tree?`, `${a} − ${b}`, '# birds', '🐦']; },
    (d, A) => { const a = d(3, 10), b = d(2, 8); return [`${A} buys a pencil for ₹${a} and a toffee for ₹${b}. How much money does ${A} spend?`, `${a} + ${b}`, '₹#', '✏️']; },
    (d) => { const a = d(2, 10), b = d(2, 9); return [`There are ${a} red balloons and ${b} blue balloons. How many balloons are there in all?`, `${a} + ${b}`, '# balloons', '🎈']; },
    (d, A) => { const b = d(2, 5), a = b + d(2, 9); return [`${A} had ${a} biscuits and ate ${b} of them. How many biscuits are left?`, `${a} − ${b}`, '# biscuits', '🍪']; },
    (d, A, B) => { const b = d(2, 8), a = b + d(2, 8); return [`${A} picks ${a} flowers. ${B} picks ${b} flowers. How many more flowers does ${A} pick?`, `${a} − ${b}`, '# flowers', '🌸']; },
    (d, A) => { const a = d(2, 9), b = d(2, 9); return [`${A} reads ${a} pages in the morning and ${b} pages at night. How many pages does ${A} read in all?`, `${a} + ${b}`, '# pages', '📖']; },
    (d) => { const a = d(3, 10), b = d(2, 9); return [`${a} children are playing in a park. ${b} more children come to play. How many children are there now?`, `${a} + ${b}`, '# children', '🏀']; },
  ], [
    (d, A) => { const a = d(12, 48), b = d(12, 48); return [`${A} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages did ${A} read in all?`, `${a} + ${b}`, '# pages', '📖']; },
    (d) => { const b = d(11, 25), a = b + d(10, 35); return [`A bus has ${a} passengers. At one stop, ${b} passengers get down. How many passengers are left on the bus?`, `${a} − ${b}`, '# passengers', '🚌']; },
    (d, A) => { const a = d(15, 60), b = d(15, 39); return [`${A} saves ₹${a} in June and ₹${b} in July. How much money does ${A} save in the two months?`, `${a} + ${b}`, '₹#', '👛']; },
    (d, A) => { const b = d(15, 50), a = b + d(10, 45); return [`${A} has ₹${a}. A ball costs ₹${b}. How much money will be left after buying the ball?`, `${a} − ${b}`, '₹#', '🏏']; },
    (d) => { const a = d(3, 9), b = one(d, [2, 3, 5, 10]); return [`There are ${a} boxes with ${b} pencils in each box. How many pencils are there in all?`, `${a} × ${b}`, '# pencils', '✏️']; },
    (d) => { const a = d(12, 45), b = d(12, 45); return [`A garden has ${a} rose plants and ${b} marigold plants. How many plants are there in all?`, `${a} + ${b}`, '# plants', '🌷']; },
    (d, A, B) => { const b = d(12, 40), a = b + d(5, 40); return [`${A} has ${a} stickers and ${B} has ${b} stickers. How many more stickers does ${A} have?`, `${a} − ${b}`, '# stickers', '🌟']; },
    (d) => { const a = d(3, 10); return [`One table has 4 legs. How many legs do ${a} tables have?`, `${a} × 4`, '# legs', '🏠']; },
  ], [
    (d) => { const a = d(120, 480), b = d(120, 480); return [`A farmer picked ${a} mangoes on Saturday and ${b} mangoes on Sunday. How many mangoes did the farmer pick in all?`, `${a} + ${b}`, '# mangoes', '🥭']; },
    (d) => { const b = d(150, 350), a = b + d(120, 400); return [`A school has ${a} students. ${b} of them are girls. How many students are boys?`, `${a} − ${b}`, '# boys', '🎒']; },
    (d, A) => { const a = d(3, 9), b = d(12, 60); return [`One notebook costs ₹${b}. ${A} buys ${a} notebooks. How much does ${A} pay?`, `${a} × ${b}`, '₹#', '📒']; },
    (d, A) => { const a = d(3, 9), b = d(4, 12); return [`${A} puts ${a * b} bananas into ${a} bags, with the same number in each bag. How many bananas are in each bag?`, `${a * b} ÷ ${a}`, '# bananas', '🍌']; },
    (d, A) => { const b = d(125, 465); return [`${A} has ₹500 and buys a toy for ₹${b}. How much money is left?`, `500 − ${b}`, '₹#', '🚗']; },
    (d) => { const a = d(5, 20); return [`One taxi can carry 4 passengers. How many taxis are needed for ${a * 4} passengers?`, `${a * 4} ÷ 4`, '# taxis', '🚕']; },
    (d) => { const a = d(3, 9), b = d(11, 30); return [`A packet has ${b} balloons. How many balloons are there in ${a} packets?`, `${a} × ${b}`, '# balloons', '🎈']; },
    (d, A) => { const a = d(3, 9); return [`${A} drinks ${a} glasses of water every day. How many glasses does ${A} drink in one week?`, `${a} × 7`, '# glasses', '💧']; },
  ], [
    (d) => { const a = d(1200, 4800), b = d(1200, 4800); return [`A shop earned ₹${rup(a)} on Friday and ₹${rup(b)} on Saturday. How much did it earn in the two days?`, `${a} + ${b}`, '₹#', '👛']; },
    (d) => { const a = d(12, 45), b = d(12, 30); return [`A hall has ${a} rows with ${b} chairs in each row. How many chairs are there in the hall?`, `${a} × ${b}`, '# chairs', '🎪']; },
    (d) => { const a = d(4, 9), b = d(45, 180); return [`${a * b} sheets of paper are shared equally among ${a} classes. How many sheets does each class get?`, `${a * b} ÷ ${a}`, '# sheets', '📚']; },
    (d, A) => { const a = d(4, 9), b = d(12, 50); return [`${A} buys ${a} pens for ₹${b} each and pays with a ₹500 note. How much money does ${A} get back?`, `500 − ${a} × ${b}`, '₹#', '✏️']; },
    (d) => { const b = d(1050, 2400), a = b + d(150, 1800); return [`A train travels ${rup(a)} km in May and ${rup(b)} km in June. How many more kilometres does it travel in May?`, `${a} − ${b}`, '# km', '🚆']; },
    (d, A) => { const a = d(25, 75); return [`${A} practises the tabla for ${a} minutes every day. How many minutes is that in one week?`, `${a} × 7`, '# minutes', '🥁']; },
    (d, A, B) => { const a = d(110, 390), b = d(20, 95); return [`${A} scored ${a} runs in a season. ${B} scored ${b} runs more than ${A}. How many runs did they score together?`, `${a} + ${a} + ${b}`, '# runs', '🏏']; },
    (d) => { const a = d(15, 80); return [`A baker packs 12 eggs in each tray. How many trays are needed for ${a * 12} eggs?`, `${a * 12} ÷ 12`, '# trays', '🍳']; },
  ], [
    (d, A) => { const a = d(3, 9), p = d(42, 78), b = d(2, 5), q = d(95, 160); return [`${A} buys ${a} kg of rice at ₹${p} a kg and ${b} kg of dal at ₹${q} a kg. What is the total cost?`, `${a} × ${p} + ${b} × ${q}`, '₹#', '🌾']; },
    (d) => { const a = d(15, 48), b = one(d, [12, 24, 30]), c = d(7, 60); return [`A shop gets ${a} boxes of eggs with ${b} eggs in each box. ${c} eggs are broken. How many eggs are not broken?`, `${a} × ${b} − ${c}`, '# eggs', '🍳']; },
    (d, A) => { const a = d(180, 450) * 100, b = d(30, 90) * 100; return [`${A} earns ₹${rup(a)} every month and saves ₹${rup(b)} of it. How much does ${A} spend in one year?`, `(${a} − ${b}) × 12`, '₹#', '👛']; },
    (d) => { const a = d(4, 9), b = d(145, 480); return [`${a} friends share a food bill of ₹${rup(a * b)} equally. How much does each friend pay?`, `${a * b} ÷ ${a}`, '₹#', '🍕']; },
    (d) => { const a = d(8, 15) * 4; return [`One fourth of the ${a} students in a class walk to school. How many students walk to school?`, `${a} ÷ 4`, '# students', '🎒']; },
    (d) => { const a = d(35, 75), b = d(3, 9); return [`A car travels ${a} km in one hour. How far will it travel in ${b} hours at the same speed?`, `${a} × ${b}`, '# km', '🚗']; },
    (d, A) => { const a = d(6, 20), p = d(15, 40); return [`${A} buys ${a} plants for ₹${p} each and sells them all for ₹${a * (p + 6)}. How much profit does ${A} make?`, `${a * (p + 6)} − ${a} × ${p}`, '₹#', '🌱']; },
    (d) => { const a = d(2, 6), m = d(1, 9) * 100; return [`A jug holds ${a * 1000 + m} ml of juice. ${a * 2} glasses of 250 ml are filled from it. How much juice is left?`, `${a * 1000 + m} − ${a * 2} × 250`, '# ml', '🥤']; },
  ], [
    (d, A) => { const m = d(55, 85), a = d(2, 12), b = d(1, 9); return [`${A} scored ${m - a}, ${m + a + b} and ${m - b} marks in three tests. What is the average score?`, `(${m - a} + ${m + a + b} + ${m - b}) ÷ 3`, '# marks', '💯']; },
    (d) => { const a = d(3, 9), b = d(a + 1, 15), p = d(8, 45); return [`${a} pens cost ₹${a * p}. What is the cost of ${b} pens at the same rate?`, `${a * p} ÷ ${a} × ${b}`, '₹#', '✏️']; },
    (d, A, B) => { const [p, q] = one(d, [[2, 3], [3, 4], [1, 4], [3, 5], [2, 5], [5, 4], [4, 1], [5, 3]]), u = d(3, 40) * 10; return [`₹${rup((p + q) * u)} is shared between ${A} and ${B} in the ratio ${p} : ${q}. How much does ${A} get?`, `${(p + q) * u} ÷ (${p} + ${q}) × ${p}`, '₹#', '👛']; },
    (d, A) => { const b = d(20, 60), a = b + d(10, 60), k = d(2, 4); return [`A rectangular park is ${a} m long and ${b} m wide. ${A} runs around it ${k} times. How far does ${A} run?`, `${k} × 2 × (${a} + ${b})`, '# m', '🏃']; },
    (d) => { const b = d(4, 15), a = b + d(2, 15); return [`The floor of a hall is ${a} m long and ${b} m wide. What is the area of the floor?`, `${a} × ${b}`, '# sq m', '🏠']; },
    (d) => { const a = d(1, 6), b = a + d(1, 8); return [`The temperature in Shimla was ${a} °C in the evening. It fell by ${b} °C at night. What was the temperature then?`, `${a} − ${b}`, '# °C', '❄️']; },
    (d, A) => { const t = d(3, 9), p = d(12, 40); return [`${A} cycles ${t * p} km in ${t} days, the same distance each day. How far does ${A} cycle in 30 days?`, `${t * p} ÷ ${t} × 30`, '# km', '🚲']; },
    (d) => { const a = d(4, 9), b = d(a + 1, 15); const g = gcd(a, b); return [`Two bells ring together at 8 a.m. One rings every ${a} minutes and the other every ${b} minutes. After how many minutes will they ring together again?`, g > 1 ? `${a} × ${b} ÷ ${g}` : `${a} × ${b}`, '# minutes', '🔔']; },
  ], [
    (d, A) => { const P = d(10, 90) * 100, r = d(4, 12), t = d(2, 5); return [`${A} puts ₹${rup(P)} in a bank at ${r}% simple interest a year. How much interest will ${A} get in ${t} years?`, `${P} × ${r} × ${t} ÷ 100`, '₹#', '🏦']; },
    (d, A) => { const n = one(d, [60, 80, 200, 400, 500]), p = d(11, 19) * 5; return [`${A} scored ${(n * p) / 100} marks out of ${n}. What percentage is that?`, `${(n * p) / 100} × 100 ÷ ${n}`, '#%', '💯']; },
    (d) => { const c = d(6, 48) * 100, r = d(2, 9) * 5; return [`A shopkeeper buys a fan for ₹${rup(c)} and sells it at a profit of ${r}%. What is the selling price?`, `${c} + ${c} × ${r} ÷ 100`, '₹#', '👛']; },
    (d, A) => { const m = d(5, 20) * 100, r = d(1, 8) * 5; return [`The marked price of a school bag is ₹${rup(m)}. ${A} gets a discount of ${r}%. How much does ${A} pay?`, `${m} − ${m} × ${r} ÷ 100`, '₹#', '🎒']; },
    (d, A) => { const x = d(3, 25), a = d(3, 9), b = d(4, 30); return [`${A} thinks of a number, multiplies it by ${a} and adds ${b}. The result is ${a * x + b}. What is the number?`, `(${a * x + b} − ${b}) ÷ ${a}`, '#', '🤔']; },
    (d, A, B) => { const y = d(6, 20), a = d(2, 9); return [`${A} is ${a} years older than ${B}. Their ages add up to ${2 * y + a} years. How old is ${B}?`, `(${2 * y + a} − ${a}) ÷ 2`, '# years', '🎂']; },
    (d) => { const a = d(3, 12) * 10, b = d(2, 8) * 10; return [`Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, `180 − ${a} − ${b}`, '#°', '🔺']; },
    (d, A) => { const b = d(4, 20), h = d(3, 12) * 2; return [`${A} makes a triangular flag with a base of ${b} cm and a height of ${h} cm. What is its area?`, `${b} × ${h} ÷ 2`, '# sq cm', '🚩']; },
  ], [
    (d, A) => { const P = d(1, 30) * 2000, r = one(d, [5, 10, 20]); return [`${A} borrows ₹${rup(P)} at ${r}% a year, compounded yearly. What amount must ${A} pay back after 2 years?`, `${P} × ${100 + r} × ${100 + r} ÷ 10000`, '₹#', '🏦']; },
    (d, A) => { const c = d(4, 60) * 100, r = d(1, 8) * 5; return [`${A} buys a cycle for ₹${rup(c)} and sells it for ₹${rup(c - (c * r) / 100)}. What is the loss percent?`, `(${c} − ${c - (c * r) / 100}) × 100 ÷ ${c}`, '#%', '🚲']; },
    (d) => { const a = one(d, [4, 6, 8, 9, 10, 12, 14, 15]), k = d(4, 20), b = one(d, [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((v) => v !== a && (a * k) % v === 0)); return [`${a} workers build a wall in ${k} days. How many days will ${b} workers take if all work at the same speed?`, `${a} × ${k} ÷ ${b}`, '# days', '🧱']; },
    (d) => { const h = d(2, 6), s = d(40, 95), k = d(h + 1, 12); return [`A train covers ${s * h} km in ${h} hours. How far will it go in ${k} hours at the same speed?`, `${s * h} ÷ ${h} × ${k}`, '# km', '🚆']; },
    (d) => { const a = d(3, 9), b = d(2, 7), c = d(2, 5); return [`A water tank is ${a} m long, ${b} m wide and ${c} m deep. What is its volume?`, `${a} × ${b} × ${c}`, '# cubic m', '💧']; },
    (d) => { const n = d(5, 12); return [`What is the sum of all the inside angles of a polygon with ${n} sides?`, `(${n} − 2) × 180`, '#°', '🔺']; },
    (d, A) => { const x = d(5, 40); return [`${A} adds three numbers that come one after another. The total is ${3 * x + 3}. What is the smallest of the three?`, `(${3 * x + 3} − 3) ÷ 3`, '#', '🤔']; },
    (d) => { const c = d(2, 30) * 1000, r = one(d, [5, 10, 20]); return [`A phone is worth ₹${rup(c)}. Its value falls by ${r}% in one year. What is it worth after the year?`, `${c} − ${c} × ${r} ÷ 100`, '₹#', '📱']; },
  ],
];
/** Works out a line such as "(60 + 62 + 70) ÷ 3". */
export const work = (t: string): number => { let i = 0; const k = t.match(/\d+|[+−×÷()]/g) ?? [], val = (): number => { const c = k[i++]; if (c !== '(') return Number(c); const v = sum(); i++; return v; }, term = (): number => { let v = val(); while (k[i] === '×' || k[i] === '÷') v = k[i++] === '×' ? v * val() : v / val(); return v; }, sum = (): number => { let v = term(); while (k[i] === '+' || k[i] === '−') v = k[i++] === '+' ? v + term() : v - term(); return v; }; return sum(); };

/* ---------- colouring pictures: one letter is one colour ---------- */
const INKS: Record<string, [string, string]> = { S: ['Sky blue', '#a9dcf7'], R: ['Red', '#e5484d'], O: ['Orange', '#f59a3c'], Y: ['Yellow', '#ffd84a'], G: ['Green', '#5cb85f'], B: ['Blue', '#3f7fe0'], N: ['Brown', '#9a6238'], P: ['Pink', '#f48fb8'], V: ['Purple', '#6e56c4'], K: ['Black', '#3a3733'], E: ['Grey', '#c3c7cf'] };
export const PICS: Record<string, [string, string[]]> = {
  house: ['House', ['SSSSSSSSYYS', 'SSSSSRSSYYS', 'SSSSRRRSSSS', 'SSSRRRRRSSS', 'SSRRRRRRRSS', 'SRRRRRRRRRS', 'SSOOOOOOOSS', 'SSOBBOBBOSS', 'SSOBBOBBOSS', 'SSOOONOOOSS', 'SSOOONOOOSS', 'GGGGGGGGGGG']],
  fish: ['Fish', ['BBBBBBBBBBB', 'BBBBYYBBBBB', 'BBBOOOOBBBO', 'BBOOOOOOBOO', 'BOKOOYOOOOO', 'OOOOOYOOOOB', 'OOOOOYOOOOB', 'BOOOOYOOOOO', 'BBOOOOOOBOO', 'BBBOOOOBBBO', 'BGBBYYBBGBB', 'GGBGBBGBGGB']],
  rocket: ['Rocket', ['VYVVVRVVVVV', 'VVVVRRRVVYV', 'VVVRRRRRVVV', 'VVVEEEEEVVV', 'VVVEBBBEVYV', 'VYVEBBBEVVV', 'VVVEEEEEVVV', 'VVREEEEERVV', 'VRREEEEERRV', 'VRRVOOOVRRV', 'VVVVOYOVVVY', 'VYVVVYVVVVV']],
  flower: ['Flower', ['SSSSSSSSSSS', 'SSSPPSPPSSS', 'SSPPPPPPPSS', 'SSPPYYYPPSS', 'SSSPYYYPSSS', 'SSPPYYYPPSS', 'SSPPPPPPPSS', 'SSSPPGPPSSS', 'SGGSSGSSGGS', 'SSGGSGSGGSS', 'SSSSGGGSSSS', 'NNNNNNNNNNN']],
  butterfly: ['Butterfly', ['GGGKGGGKGGG', 'GGGGKGKGGGG', 'GPPPGKGPPPG', 'PPYPPKPPYPP', 'PPPPPKPPPPP', 'PPYPPKPPYPP', 'GPPPPKPPPPG', 'GGOOOKOOOGG', 'GOOYOKOYOOG', 'GOOOOKOOOOG', 'GGOOGKGOOGG', 'GGGGGGGGGGG']],
  heart: ['Heart', ['YSSSSSSSSSY', 'SSRRSSSRRSS', 'SRRRRSRRRRS', 'SRPPRRRRRRS', 'SRPRRRRRRRS', 'SRRRRRRRRRS', 'SSRRRRRRRSS', 'SSSRRRRRSSS', 'SSSSRRRSSSS', 'SSSSSRSSSSS', 'SSSSSSSSSSS', 'YSSSSSSSSSY']],
};
export function colourPage(d: Dice, lv: number, o: Opts) {
  const pic = PICS[o.pic] ?? PICS.house, rows = pic[1], used = [...new Set(rows.join(''))], set = o.ops === 'mul' ? [4, 6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 30, 36, 40].slice(0, lv < 3 ? 12 : 14) : Array.from({ length: lv === 1 ? 11 : lv === 2 ? 16 : lv < 5 ? 40 : 88 }, (_, i) => i + (lv === 1 ? 3 : 5)), bag = [...set];
  for (let k = bag.length - 1; k > 0; k--) { const r = d(0, k); [bag[k], bag[r]] = [bag[r], bag[k]]; } const two = bag.length >= used.length * 2, key = used.map((c, i) => [c, (two ? [bag[2 * i], bag[2 * i + 1]] : [bag[i]]).sort((a, b) => a - b)] as [string, number[]]);
  const at = Object.fromEntries(key); return { key, rows, cells: rows.map((r) => [...r].map((c) => { const v = one(d, at[c]); const op = opOf(o, d, lv); return sumFor(d, op === 'mul' && !pairs(v).length ? 'add' : op, v, lv); })) };
}
export function maze(d: Dice, lv: number, o: Opts) {
  const C = 5, R = 11; let path: [number, number][] = [];
  // A walk that never touches itself, so there is only one way through.
  for (let t = 0; t < 4000; t++) {
    const on = new Set(['0,0']), p: [number, number][] = [[0, 0]];
    for (;;) { const [c, r] = p[p.length - 1]; if (c === C - 1 && r === R - 1) break; const next = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([a, b]) => [c + a, r + b] as [number, number]).filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < R && !on.has(`${a},${b}`) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => on.has(`${a + i},${b + j}`)).length === 1); if (!next.length) break; const n = one(d, next); p.push(n); on.add(n.join()); }
    const e = p[p.length - 1]; if (e[0] === C - 1 && e[1] === R - 1 && p.length > path.length) path = p; if (path.length >= 27) break;
  }
  const on = new Set(path.map((p) => p.join())), lo = [3, 6, 20, 30, 60, 80, 90, 99][lv - 1], hi = [10, 20, 60, 99, 250, 400, 500, 900][lv - 1];
  const cells = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => { const op = opOf(o, d, lv), v = op === 'mul' ? d(2, Math.min(5 + lv, 12)) * d(2, lv < 3 ? 5 : 10) : op === 'div' ? d(2, lv < 3 ? 5 : 12) : d(lo, hi), ok = on.has(`${c},${r}`), off = one(d, v > 20 ? [-10, -2, -1, 1, 2, 10] : [-2, -1, 1, 2]); return { t: `${sumFor(d, op, v, lv)} = ${ok ? v : v + off < 0 ? v + 1 : v + off}`, ok }; }));
  return { path, cells, C, R };
}

const KINDS: Record<string, [string, string, number]> = { // heading, what to do, easiest class
  add: ['Addition worksheet', 'Add. Write the answer in the box.', 1], sub: ['Subtraction worksheet', 'Subtract. Write the answer in the box.', 1], mul: ['Multiplication worksheet', 'Multiply. Write the answer in the box.', 1], div: ['Division worksheet', 'Divide. Write the answer in the box.', 1], mix: ['Mixed maths worksheet', 'Look at the sign first, then solve.', 1],
  missing: ['Missing numbers', 'Write the number that makes each sum true.', 1], compare: ['Greater, less or equal', 'Write <, > or = in each circle.', 1], seq: ['Number patterns', 'Find the rule, then fill the empty boxes.', 1],
  frac: ['Fractions worksheet', 'Write each answer in its simplest form.', 3], dec: ['Decimals worksheet', 'Take care with the decimal point. Write the answer in the box.', 4], pct: ['Percentages worksheet', 'Per cent means out of 100. Write each answer.', 5],
  words: ['Maths story sums', 'Read, show your working, then write the answer.', 1], count: ['Count the pictures', 'Count, then write the number in the box.', 1], colour: ['Colour by answer', 'Solve each sum. Colour the box to match its answer.', 1], maze: ['Maths maze', 'Go from start to finish. Step only on sums that are right.', 1],
};
/** The questions on one sheet. The same settings always give the same sheet. */
export function questions(o: Opts, seed: number, per: number): Q[] {
  const kind = KINDS[o.type] ? o.type : 'add', lv = Math.max(KINDS[kind][2], o.level === 'own' ? num(o.digits, 2, 1, 4) + 1 : num(o.level, 2, 1, 8)), d = dice(seed), out: Q[] = [], seen = new Set<string>(), tales = [...TALES[lv - 1]], start = d(0, 3); for (let k = tales.length - 1; k > 0; k--) { const r = d(0, k); [tales[k], tales[r]] = [tales[r], tales[k]]; }
  for (let t = 0; out.length < per && t < 5000; t++) {
    const i = out.length; let q: Q;
    if (kind === 'missing') q = missing(d, lv, o); else if (kind === 'compare') q = compare(d, lv); else if (kind === 'seq') q = seq(d, lv); else if (kind === 'frac') q = fraction(d, lv, i + (lv > 3 ? start : 0)); else if (kind === 'dec') q = decimal(d, lv, i + start); else if (kind === 'pct') q = percent(d, lv, i + start); else if (kind === 'count') q = counting(d, lv, i);
    else if (kind === 'words') { const a = d(0, WHO.length - 1), [text, how, ans, s] = tales[i % tales.length](d, WHO[a], WHO[(a + d(1, WHO.length - 1)) % WHO.length]); q = { v: 'words', t: text, how, a: [ans.replace('#', rup(work(how)))], s }; }
    else q = basic(d, kind === 'mix' ? OPS[i % 4] : (kind as Op), lv, o);
    const id = q.v === 'pie' ? `${q.a}${q.n![2]}` : q.v === 'count' ? q.n!.join() + q.s : q.t; if (t < 3000 && seen.has(id)) continue; seen.add(id); out.push(q);
  }
  return out;
}

/** Writes "3 × _ = {1/2}" centred on (cx, cy), with real fractions and boxes. `ans` fills the boxes in colour. */
function eq(x: Ctx, t: string, cx: number, cy: number, max: number, size: number, c: string[], ans?: string[], bw = 2.4, ink = INK) {
  type T = { k: 'text' | 'box' | 'ring' | 'frac'; t: string; w: number }; const sans = (s: number, w = 700) => { x.font = `${w} ${s}px ${F}`; };
  const cut = (s: number): T[] => (t.match(/\{[^}]*\}|_|○|[^{_○]+/g) ?? []).map((p): T => { sans(s); if (p === '_') return { k: 'box', t: '', w: s * bw }; if (p === '○') return { k: 'ring', t: '', w: s * 2 }; if (p[0] !== '{') return { k: 'text', t: p, w: x.measureText(p).width }; const m = p.slice(1, -1).match(/^(?:(\d+) )?(.+)\/(.+)$/)!; const whole = m[1] ? x.measureText(m[1]).width + s * 0.16 : 0; sans(s * 0.86); return { k: 'frac', t: p.slice(1, -1), w: whole + Math.max(m[2] === '_' ? s * 1.5 : x.measureText(m[2]).width, x.measureText(m[3]).width) + s * 0.3 }; });
  let s = size, L = cut(s), w = L.reduce((n, p) => n + p.w, 0); if (w > max) { s *= max / w; L = cut(s); w = L.reduce((n, p) => n + p.w, 0); } let a = cx - w / 2, n = 0; const tall = /\{/.test(t) || ans?.some((v) => v[0] === '{') || bw > 3;
  for (const p of L) {
    const m = a + p.w / 2; if (p.k === 'text') { sans(s); x.fillStyle = ink; x.textAlign = 'left'; x.fillText(p.t, a, cy + s * 0.35); }
    else if (p.k === 'frac') { const [, whole, u, v] = p.t.match(/^(?:(\d+) )?(.+)\/(.+)$/)!; let fx = a; if (whole) { sans(s); x.fillStyle = ink; x.fillText(whole, a, cy + s * 0.35); fx += x.measureText(whole).width + s * 0.16; } const fw = a + p.w - fx, fm = fx + fw / 2; hl(x, fx + s * 0.06, cy, fx + fw - s * 0.06, ink, Math.max(0.9, s * 0.07)); if (u === '_') { box(x, fm - s * 0.72, cy - s * 1.28, s * 1.44, s * 1.14, c[0], 0.9, '#fff', 3); if (ans) say(x, ans[n++], fm, cy - s * 0.38, s * 0.86, c[0], 800, 'center'); } else say(x, u, fm, cy - s * 0.24, s * 0.86, ink, 700, 'center'); say(x, v, fm, cy + s * 0.88, s * 0.86, ink, 700, 'center'); }
    else if (p.k === 'ring') { x.beginPath(); x.arc(m, cy, s * 0.82, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = c[0]; x.lineWidth = 1; x.stroke(); if (ans) say(x, ans[n++], m, cy + s * 0.5, s * 1.45, c[0], 800, 'center'); }
    else { const h = tall ? s * 2.3 : s * 1.75, bx = a + s * 0.12, W = p.w - s * 0.24; box(x, bx, cy - h / 2, W, h, c[0], 0.9, '#fff', 5); if (ans) { const v = ans[n++]; eq(x, v, m, cy, W - 6, s * (v[0] === '{' ? 0.84 : 1), c, undefined, 2.4, c[0]); } }
    a += p.w;
  }
  x.textAlign = 'left';
}
const dot = (x: Ctx, s: string, a: number, b: number, z: number, c: string[]) => { if (sticker(x, s, a, b, z)) return; x.beginPath(); x.arc(a, b, z * 0.42, 0, 7); x.fillStyle = c[3]; x.fill(); x.strokeStyle = c[0]; x.lineWidth = 1; x.stroke(); };

async function sums(o: Opts) {
  const kind = KINDS[o.type] ? o.type : 'add', [name0, how0, min] = KINDS[kind], own = o.level === 'own', lv = Math.max(min, own ? num(o.digits, 2, 1, 4) + 1 : num(o.level, 2, 1, 8)), page = kind === 'colour' || kind === 'maze', size = o.room || 'mid';
  const young = lv < 3, per = kind === 'words' ? (young ? { few: 4, mid: 5, many: 6 } : { few: 4, mid: 6, many: 8 })[size] ?? 6 : kind === 'count' ? { few: 6, mid: 8, many: 12 }[size] ?? 8 : num(o.each, 20, 6, 30), students = lines(o.names).slice(0, 60), sheets = Math.min(num(o.sheets, 1, 1, 10), students.length ? Math.max(1, Math.floor(60 / students.length)) : 10), same = students.length > 0 && o.vary === 'same', keyed = o.key === 'yes';
  const pic = PICS[o.pic] ?? PICS.house, title = o.heading || (kind === 'count' && lv > 2 ? 'Count in groups' : name0), draw = await stage(o, title), drawKey = await stage(o, `${title}: answers`);
  const how = kind === 'count' && lv > 2 ? 'Count the groups, then multiply. Write the answer in the box.' : kind === 'frac' && lv === 3 ? 'Write the striped part as a fraction, or solve.' : how0, seedOf = (n: number, i: number) => num(o.set, 1, 1, 999) * 701 + n * 61 + (same ? 0 : i) + 7, setName = (n: number) => `Set ${num(o.set, 1, 1, 999)}${sheets > 1 ? String.fromCharCode(65 + n) : ''}`;

  const small = own && o.digits === '1', has = (k: string) => kind === k || kind === 'mix', notes: [string, string][] = [];
  if (small && o.carry === 'yes' && has('sub')) notes.push(['carry', 'One digit alone cannot borrow, so the subtraction sums start with 11 to 18, such as 13 − 7.']);
  if (small && o.by === '2' && has('div')) notes.push(['by', 'With 1-digit numbers, the division sums are by 1 digit only.']);
  /** The strip under the name line: what to do, the set number and stars to colour. */
  const strip = (x: Ctx, A: Area, y: number, n: number) => {
    box(x, A.L, y, A.R - A.L, 24, '', 0, A.c[2], 8); txt(x, '', how, { x: A.L + 10, y: y + 3, w: A.R - A.L - 150, h: 18, size: 11, weight: 700, color: A.c[0], va: 'mid', most: 1 }); tap('set', A.R - 130, y, 64, 24); say(x, setName(n), A.R - 72, y + 15.8, 9.5, A.c[0], 800, 'right');
    for (let k = 0; k < 3; k++) { x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 3.2 : 7.4, t = -Math.PI / 2 + (j * Math.PI) / 5; x.lineTo(A.R - 52 + k * 18 + r * Math.cos(t), y + 12.4 + r * Math.sin(t)); } x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = A.c[0]; x.lineWidth = 0.9; x.stroke(); }
    y += 32; for (const [f, t] of notes) { tell(x, f, t, A.L, y - 3, A.R - A.L); y += 20; } return y;
  };
  const head = (x: Ctx, A: Area, p: Opts, n: number, ans: boolean, marks: number) => strip(x, A, nameRow(x, A, p, page ? [['name', 'Name', 5], ['cls', 'Class', 2], ['date', 'Date', 2.4]] : [['name', 'Name', 5], ['cls', 'Class', 2], ['date', 'Date', 2.4], ['marks', `Marks / ${marks}`, 2.6]]), n);

  const card = (x: Ctx, q: Q, i: number, a: number, y: number, w: number, h: number, c: string[], bw: number, ans: boolean, most = 0) => {
    const g = 3.5, X = a + g, Y = y + g, Wd = w - 2 * g, Hh = h - 2 * g, m = X + Wd / 2; box(x, X, Y, Wd, Hh, c[1] + '88', 0.8, '#fff', 9);
    const low = Hh < 44; const badge = () => { const by = low ? Y + Hh / 2 : Y + 14; box(x, X + 5, by - 8, 20, 16, '', 0, c[2], 6); say(x, String(i + 1), X + 15, by + 3.4, 9.5, c[0], 800, 'center'); };
    if (q.v === 'col') {
      const [p, r] = q.n!, work = r > 9 && q.s === '×', dgs = Math.max(String(p).length, String(r).length), wide = Math.max(dgs, q.a[0].length, most), ah = young ? 30 : Math.min(27, Hh * 0.24), fs = Math.min(23, (Hh - ah - 14) / (work ? 4.1 : 2.6), (Wd - 34) / (wide + 1) / 0.72), pit = fs * 0.72, R = m + ((wide + 0.9) * pit) / 2 + 4, ay = Y + Hh - ah - 6, y1 = work ? Y + 8 + fs * 0.95 : Y + 6 + (ay - Y - 6) / 2 - fs * 0.28, L = R - (wide + 1.15) * pit - 4;
      const put = (t: string, b: number, col: string, wt = 700) => [...t].reverse().forEach((v, k) => say(x, v, R - (k + 0.5) * pit, b, fs, col, wt, 'center')); put(String(p), y1, INK); put(String(r), y1 + fs * 1.18, INK); say(x, q.s!, L + pit * 0.5, y1 + fs * 1.18, fs, c[0], 700, 'center');
      const ly = work ? y1 + fs * 1.55 : ay - 4; hl(x, L, ly, R + 3, INK, 1.1); if (work) hl(x, L, ay - 4, R + 3, INK, 0.8); box(x, L, ay, R + 3 - L, ah, c[0], 0.9, ans ? c[2] : '#fff', 5); if (ans) put(q.a[0], ay + ah / 2 + fs * 0.36, c[0], 800); badge(); return;
    }
    if (q.v === 'ld') {
      const [p, r] = q.n!, fs = Math.min(19, Hh * 0.2, (Wd - 20) / (String(p).length + String(r).length + 3.2) / 0.62); x.font = `700 ${fs}px ${F}`; const pw = x.measureText(String(p)).width, rw = x.measureText(String(r)).width, tot = pw + rw + fs * 1.5, l = m - tot / 2 + 4, ah = young ? 30 : Math.min(24, Hh * 0.22), by = low ? Y + Hh / 2 + 5 : Y + 24 + fs * 0.9;
      const top = by - fs * 1.06, x0 = l + rw + fs * 0.35; say(x, String(r), l, by, fs, INK, 700); say(x, String(p), x0 + fs * 0.45, by, fs, INK, 700); x.strokeStyle = INK; x.lineWidth = 1.2; x.beginPath(); x.moveTo(x0 - 2, by + fs * 0.32); x.quadraticCurveTo(x0 + fs * 0.3, by - fs * 0.4, x0 - 2, top); x.lineTo(x0 + pw + fs * 0.8, top); x.stroke();
      const ay = Y + Hh - ah - 6, t = q.a[0]; say(x, 'Answer', X + 8, ay + ah / 2 + 3, 8.5, SOFT, 700); box(x, X + 44, ay, Wd - 51, ah, c[0], 0.9, ans ? c[2] : '#fff', 5); if (ans) txt(x, '', t, { x: X + 47, y: ay, w: Wd - 57, h: ah, size: 13, weight: 800, color: c[0], align: 'center', va: 'mid', most: 1 }); badge(); return;
    }
    if (q.v === 'pie') {
      const stripes = () => { x.save(); x.fillStyle = c[1] + '55'; x.fill(); x.clip(); x.strokeStyle = c[0]; x.lineWidth = 1.1; for (let j = -Hh; j < Wd + Hh; j += 4.5) { x.beginPath(); x.moveTo(X + j, Y + Hh); x.lineTo(X + j + Hh, Y); x.stroke(); } x.restore(); };
      const [n, k, bar] = q.n!, z = Math.min(Hh - 12, Wd * 0.34, 76), px = X + 30 + z / 2, py = Y + Hh / 2; x.lineWidth = 1.1; x.strokeStyle = c[0];
      if (bar) { const W = Wd * 0.46, s = W / k, l = X + 30; for (let j = 0; j < k; j++) { x.beginPath(); x.rect(l + j * s, py - z * 0.27, s, z * 0.54); if (j < n) stripes(); box(x, l + j * s, py - z * 0.27, s, z * 0.54, c[0], 1); } eq(x, '= _', l + W + (X + Wd - l - W) / 2, py, X + Wd - l - W - 10, 15, c, ans ? q.a : undefined, 2.5); }
      else { for (let j = 0; j < k; j++) { const part = () => { x.beginPath(); x.moveTo(px, py); x.arc(px, py, z / 2, -Math.PI / 2 + (j * 2 * Math.PI) / k, -Math.PI / 2 + ((j + 1) * 2 * Math.PI) / k); x.closePath(); }; part(); if (j < n) stripes(); part(); x.strokeStyle = c[0]; x.lineWidth = 1.1; x.stroke(); } eq(x, '= _', px + z / 2 + (X + Wd - px - z / 2) / 2, py, X + Wd - px - z / 2 - 10, 15, c, ans ? q.a : undefined, 2.5); } badge(); return;
    }
    if (q.v === 'seq') {
      const T = q.t.split(' ; '), l = X + 32, W = Wd - 40, s = W / T.length, z = Math.min(Hh - (ans ? 22 : 14), 32), cy = Y + Hh / 2 - (ans ? 5 : 0); let k = 0; T.forEach((v, j) => { const b = l + j * s, e = v === '_'; if (j) { x.strokeStyle = c[1]; x.lineWidth = 1.2; x.beginPath(); x.moveTo(b - 3.5, cy - 3); x.lineTo(b - 0.5, cy); x.lineTo(b - 3.5, cy + 3); x.stroke(); } box(x, b + 3, cy - z / 2, s - 9, z, e ? c[0] : c[1], e ? 1.1 : 0, e ? '#fff' : c[2], 7); const t = e ? (ans ? q.a[k++] : '') : v; if (t) thin(x, t, b + s / 2 - 1.5, cy + 4.6, s - 13, 13, e ? c[0] : INK, e ? 800 : 700); }); if (ans) say(x, `Rule: ${q.how}`, l + 3, Y + Hh - 5, 8, SOFT, 700); badge(); return;
    }
    if (q.v === 'words') {
      const z = Math.min(44, Hh * 0.5), R = X + Wd; box(x, X, Y, 54, Hh, '', 0, c[2], 9); if (!sticker(x, q.s!, X + 27, Y + Hh / 2 + 8, z * 0.75)) dot(x, '⭐', X + 27, Y + Hh / 2 + 8, z * 0.75, c); say(x, `${i + 1}`, X + 27, Y + 17, 12, c[0], 800, 'center'); const aw = 156, tw = Wd - 54 - 24;
      txt(x, '', q.t, { x: X + 66, y: Y + 8, w: tw, h: Math.min(36, Hh * 0.46), size: 12.5, weight: 600, most: 2, gap: 1.3 }); const ly = Y + Hh - 13; say(x, 'Working', X + 66, ly, 9, SOFT, 700); say(x, 'Answer', R - aw - 4, ly, 9, c[0], 800); hl(x, X + 106, ly + 2, R - aw - 14, PEN, PENW, [1.5, 2.5]); box(x, R - aw + 32, ly - (young ? 23 : 17), aw - 40, young ? 30 : 23, c[0], 0.9, ans ? c[2] : '#fff', 6);
      if (ans) { thin(x, `${q.how} = ${q.a[0].match(/−?[\d,]+/)?.[0].replace(/,/g, '')}`, X + 110, ly - 2, R - aw - 130 - X, 11.5, c[0], 800, 'left'); thin(x, q.a[0], R - aw / 2 + 12, ly - 1.5, aw - 46, 12, c[0], 800); } return;
    }
    if (q.v === 'count') {
      const n = q.n!, ah = 30, T = Y + 24, H = Hh - ah - 34, put = (k: number, l: number, t: number, W: number, hh: number, per0: number) => { const cs = Math.min(per0, k), rs = Math.ceil(k / per0), z = Math.min(W / cs, hh / rs, 40); for (let j = 0; j < k; j++) { const r = Math.floor(j / per0), inRow = r === rs - 1 ? k - r * per0 : per0; dot(x, q.s!, l + W / 2 + ((j % per0) - (inRow - 1) / 2) * z, t + hh / 2 + (r - (rs - 1) / 2) * z, z * 0.8, c); } };
      if (n.length === 1) put(n[0], X + 8, T, Wd - 16, H, 5); else if (q.t.includes('+')) { const W = (Wd - 30) / 2; put(n[0], X + 5, T, W, H, 3); say(x, '+', m, T + H / 2 + 8, 22, c[0], 800, 'center'); put(n[1], X + 25 + W, T, W, H, 3); }
      else { const [g1, e] = n, cs = g1 > 3 ? (g1 > 4 ? 3 : 2) : g1, rs = Math.ceil(g1 / cs), W = (Wd - 10) / cs, hh = H / rs; for (let j = 0; j < g1; j++) { const l = X + 5 + (j % cs) * W, t = T + Math.floor(j / cs) * hh; box(x, l + 2, t + 2, W - 4, hh - 4, c[1], 0.9, c[2], 12); put(e, l + 6, t + 5, W - 12, hh - 10, e > 4 || W > hh * 1.3 ? Math.min(4, Math.ceil(e / (W > hh * 1.8 ? 1.5 : 2))) : 2); } }
      eq(x, q.t, m, Y + Hh - ah / 2 - 5, Wd - 20, 17, c, ans ? q.a : undefined, 2.6); badge(); return;
    }
    badge(); const roomy = Hh > 70; eq(x, q.t, roomy ? m : m + 11, Y + Hh / 2 + (roomy ? 4 : 0), Wd - (roomy ? 14 : 42), Math.min(roomy ? 20 : 18, Hh * 0.42), c, ans ? q.a : undefined, bw);
  };
  /** Wider boxes only when an answer on this sheet needs one. */
  const boxW = (list: Q[]) => Math.max(2.4, ...list.flatMap((q) => q.a.map((a) => (a[0] === '{' ? (a.includes(' ') ? 3.1 : 2.4) : a.length * 0.62 + 0.9)))) + (list.some((q) => q.a.some((a) => a[0] === '{')) && !list.some((q) => q.a.some((a) => a.includes(' '))) ? 0.1 : 0);

  const sheet = (list: Q[], p: Opts, n: number, ans: boolean, from = 0, total = list.length): Draw => (x) => {
    const A = (ans ? drawKey : draw)(x), y0 = head(x, A, p, n, ans, total), flat = list.every((q) => q.v === 'line'), long = flat && Math.max(...list.map((q) => q.t.replace(/[{}]/g, '').length)) > 15; if (!list.length) return;
    const cols = kind === 'words' ? 1 : kind === 'count' ? (per > 8 ? 3 : 2) : kind === 'seq' ? (per > 12 && !young ? 2 : 1) : kind === 'frac' || long ? 2 : flat ? (per > 20 ? 3 : 2) : per < 16 || Math.max(...list.map((q) => q.t.length)) > 17 ? 3 : per > 25 && Math.max(...list.map((q) => q.t.length)) < 14 ? 5 : 4, rows = Math.ceil(list.length / cols), L = A.L - 3.5, cw = (A.R - A.L + 7) / cols, ch = Math.min((A.B - y0) / rows, flat ? 108 : 230), bw = boxW(list), wide = Math.min(bw, 5), most = Math.max(0, ...list.filter((q) => q.v === 'col').map((q) => q.a[0].length));
    list.forEach((q, i) => card(x, q, from + i, L + (i % cols) * cw, y0 + Math.floor(i / cols) * ch, cw, ch, A.c, wide, ans, most));
  };
  const colourSheet = (p: Opts, n: number, i: number, ans: boolean): Draw => (x) => {
    const A = (ans ? drawKey : draw)(x), P = colourPage(dice(seedOf(n, i)), lv, o); let y = head(x, A, p, n, ans, 0); const k = P.key.length, w = (A.R - A.L) / k; tap('pic', A.L, y, A.R - A.L, 40);
    P.key.forEach(([c, v], j) => { const l = A.L + j * w; box(x, l + 2, y, w - 4, 38, '#cfcac0', 0.8, '#fff', 8); box(x, l + 7, y + 6, 20, 26, PEN, 0.8, INKS[c][1], 5); say(x, v.join(' or '), l + 32, y + 17, Math.min(12.5, (w - 38) / 4.2), INK, 800); thin(x, INKS[c][0], l + 32, y + 30, w - 38, 9, SOFT, 700, 'left'); }); y += 47;
    const C = P.rows[0].length, z = (A.R - A.L) / C, h = Math.min(z * 1.1, (A.B - y) / P.rows.length); P.cells.forEach((r, a) => r.forEach((t, b) => { const c = P.rows[a][b], l = A.L + b * z, u = y + a * h; box(x, l, u, z, h, '#fff', 0, '#fff'); if (ans) { x.globalAlpha = 0.42; box(x, l, u, z, h, '', 0, INKS[c][1]); x.globalAlpha = 1; } box(x, l, u, z, h, PEN, 0.8); thin(x, t, l + z / 2, u + h / 2 + (ans ? -1.5 : 3.8), z - 6, ans ? 10 : 11, INK, 700); if (ans) thin(x, INKS[c][0], l + z / 2, u + h / 2 + 11, z - 5, 8.5, INK, 800); })); box(x, A.L, y, z * C, h * P.rows.length, A.c[0], 1.6);
  };
  const mazeSheet = (p: Opts, n: number, i: number, ans: boolean): Draw => (x) => {
    const A = (ans ? drawKey : draw)(x), M = maze(dice(seedOf(n, i)), lv, o), y = head(x, A, p, n, ans, 0), cw = (A.R - A.L) / M.C, pad = 34, ch = (A.B - y - 2 * pad) / M.R, pair = [['🐒', '🍌'], ['🐝', '🌷'], ['🦊', '🍇'], ['🐰', '🥕']][(num(o.set, 1, 1, 999) + n) % 4], T = y + pad;
    dot(x, pair[0], A.L + 20, y + 15, 27, A.c); say(x, 'Start', A.L + 40, y + 20, 13, A.c[0], 800); dot(x, pair[1], A.R - 20, A.B - 14, 27, A.c); say(x, 'Finish', A.R - 40, A.B - 9, 13, A.c[0], 800, 'right'); say(x, 'Colour your path as you go. You can move up, down, left or right.', A.L + 2, A.B - 9, 9.5, SOFT, 700);
    M.cells.forEach((r, a) => r.forEach((q, b) => { const l = A.L + b * cw, u = T + a * ch, end = (!a && !b) || (a === M.R - 1 && b === M.C - 1); box(x, l + 2.5, u + 2.5, cw - 5, ch - 5, A.c[0], end ? 2.2 : 0.8, ans && q.ok ? A.c[1] + '55' : (a + b) % 2 ? '#fff' : A.c[2], 9); }));
    if (ans) { x.strokeStyle = A.c[0]; x.globalAlpha = 0.2; x.lineWidth = 18; x.lineJoin = x.lineCap = 'round'; x.beginPath(); M.path.forEach(([b, a]) => x.lineTo(A.L + (b + 0.5) * cw, T + (a + 0.5) * ch)); x.stroke(); x.globalAlpha = 1; }
    M.cells.forEach((r, a) => r.forEach((q, b) => { thin(x, q.t, A.L + (b + 0.5) * cw, T + (a + 0.5) * ch + 4.5, cw - 12, 13, ans && q.ok ? A.c[0] : INK, ans && q.ok ? 800 : 700); }));
  };
  const make = (p: Opts, n: number, i: number, ans: boolean): Draw[] => {
    if (kind === 'colour') return [colourSheet(p, n, i, ans)]; if (kind === 'maze') return [mazeSheet(p, n, i, ans)];
    // Small children need boxes of 10 mm, so a long set of patterns runs on to more pages.
    const list = questions(o, seedOf(n, i), per), parts = young && kind === 'seq' ? Math.ceil(list.length / 12) : 1, each = Math.ceil(list.length / parts); return Array.from({ length: parts }, (_, k) => sheet(list.slice(k * each, (k + 1) * each), p, n, ans, k * each, list.length));
  }, all = Array.from({ length: sheets }, (_, n) => n);
  const pages = forEachName(o, (p, i) => all.flatMap((n) => make(p, n, i, false))); if (!keyed) return pdf(pages, o);
  if (!students.length || same || page) { const who = students.length && !same ? students : ['']; who.forEach((w, i) => all.forEach((n) => pages.push(...make({ ...o, name: w.split(/\s*[,\t|]\s*/)[0], cls: o.cls }, n, i, true)))); return pdf(pages, o); }
  // Whole class, different sums: a short answer list for each student, several on a page.
  const blocks = students.flatMap((w, i) => all.map((n) => ({ w: `${w.split(/\s*[,\t|]\s*/)[0]}, ${setName(n)}`, q: questions(o, seedOf(n, i), per) }))), wordy = kind === 'words' || kind === 'seq', cs = wordy ? 4 : 5, rh = kind === 'frac' || kind === 'pct' ? 25 : 16, bh = 30 + Math.ceil(per / cs) * rh;
  const fits = Math.max(1, Math.floor((PH - 190) / bh)); for (let b = 0; b < blocks.length; b += fits) pages.push((x) => {
    const A = drawKey(x); blocks.slice(b, b + fits).forEach((k, j) => { const y = A.T + 2 + j * bh; box(x, A.L, y, A.R - A.L, bh - 8, A.c[1], 0.8, '#fff', 8); x.save(); x.beginPath(); x.roundRect(A.L, y, A.R - A.L, 18, [8, 8, 0, 0]); x.fillStyle = A.c[2]; x.fill(); x.restore(); txt(x, '', k.w, { x: A.L + 10, y: y + 1, w: A.R - A.L - 20, h: 16, size: 11, weight: 800, color: A.c[0], va: 'mid', most: 1 });
      const w = (A.R - A.L - 12) / cs; k.q.forEach((q, t) => { const l = A.L + 8 + (t % cs) * w, m = y + 19 + (Math.floor(t / cs) + 0.5) * rh; say(x, `${t + 1}.`, l + 14, m + 3.4, 8.5, SOFT, 700, 'right'); const a = q.a.join(', '); if (a.includes('{')) { const z = 10.5; eq(x, a, l + 34, m, 34, z, A.c); } else thin(x, a, l + 19, m + 3.8, w - 22, 11, INK, 800, 'left'); }); });
  });
  return pdf(pages, o);
}

export const science = { periodic, tables, sums };
