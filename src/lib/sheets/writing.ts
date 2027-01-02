import { pdf, pagesOf, lines, num, hl, vl, box, say, fill, dice, MON, PW, PH, INK, SOFT, RULE, type Opts, type Draw } from './kit';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from '../page-designs';
import { tap } from '../sheet-text';

/* ---------- handwriting ---------- */
const HAND = '"Caveat","Manrope Variable","Noto Sans Devanagari",Arial,sans-serif';
async function handwriting(o: Opts) {
  const fam = o.font === 'plain' ? F : HAND; if (fam === HAND) await document.fonts.load(`700 40px Caveat`).catch(() => {});
  const size = { small: 26, big: 52 }[o.size] ?? 38, src = lines(o.words).length ? lines(o.words) : ['Aa Bb Cc Dd Ee'], trace = num(o.trace, 2, 1, 6), blank = o.empty === '0' ? 0 : num(o.empty, 1, 1, 6), m = document.createElement('canvas').getContext('2d')!; m.font = `700 ${size}px ${fam}`;
  const up = (t: string) => m.measureText(t).actualBoundingBoxAscent, asc = up('h'), xh = up('x'), desc = m.measureText('p').actualBoundingBoxDescent, rh = asc + desc + size * 0.52, rows: { t: string; k: number }[] = [];
  for (const l of src) for (const t of fold(m, l, PW - 96)) { rows.push({ t, k: 0 }); for (let i = 0; i < trace; i++) rows.push({ t, k: 1 }); for (let i = 0; i < blank; i++) rows.push({ t: '', k: 2 }); }
  const head = 82, per = Math.floor((PH - head - 34) / rh), cut = rows.slice(0, per * 20), pages: Draw[] = [];
  for (let s = 0; s < cut.length; s += per) pages.push((x, W) => {
    txt(x, 'heading', o.heading || 'Handwriting practice', { x: 48, y: 22, w: W - 96, h: 24, size: 18, weight: 800, align: 'center', most: 1 }); fill(x, 'name', 'Name', o.name, 48, 66, 300); say(x, 'Date', 366, 66, 11, SOFT); hl(x, 394, 69, W - 48, '#8d877b', 0.6);
    for (let i = 0; i < per; i++) { const r = cut[s + i], y = head + i * rh + asc + size * 0.12; if (o.guide !== 'one') { hl(x, 40, y - asc, W - 40, '#e08a92', 0.6); hl(x, 40, y - xh, W - 40, '#8fb0e6', 0.6, [3, 2.5]); hl(x, 40, y + desc, W - 40, '#e08a92', 0.6); } hl(x, 40, y, W - 40, '#8fb0e6', 0.9); if (!r?.t) continue; x.font = `700 ${size}px ${fam}`; x.fillStyle = r.k ? (o.shade === 'dark' ? '#b4b4b4' : '#d4d4d4') : INK; x.fillText(r.t, 48, y); }
    tap('words', 40, head, W - 80, rh * 3);
  });
  return pdf(pages, o);
}

/* ---------- Hindi letters ---------- */
export const HINDI: Record<string, string[]> = {
  vowels: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं अः'.split(' '),
  consonants: 'क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ श्र'.split(' '),
  signs: 'क का कि की कु कू कृ के कै को कौ कं कः'.split(' '), numbers: '० १ २ ३ ४ ५ ६ ७ ८ ९ १०'.split(' '),
};
function hindi(o: Opts) {
  const own = (o.words || '').split(/[\s,]+/).filter(Boolean), list = o.set === 'own' ? (own.length ? own.slice(0, 120) : ['अ']) : o.set === 'all' ? [...HINDI.vowels, ...HINDI.consonants] : HINDI[o.set] ?? HINDI.vowels, traced = num(o.trace, 3, 1, 6), p = pal(o.colour), rows = o.size === 'big' ? 6 : 9, pages: Draw[] = [];
  for (let s = 0; s < list.length; s += rows) pages.push((x, W, H) => {
    txt(x, 'heading', o.heading || { vowels: 'स्वर लिखो', consonants: 'व्यंजन लिखो', signs: 'मात्राएँ लिखो', numbers: 'गिनती लिखो', all: 'वर्णमाला लिखो' }[o.set || 'vowels'] || 'लिखने का अभ्यास', { x: 40, y: 20, w: W - 80, h: 32, size: 23, weight: 800, color: p[0], align: 'center', most: 1 });
    fill(x, 'name', 'नाम', o.name, 40, 74, 310); say(x, 'दिनांक', 368, 74, 11, SOFT); hl(x, 404, 77, W - 40, '#8d877b', 0.6);
    const top = 90, rh = (H - top - 32) / rows, cols = rows === 6 ? 5 : 7, first = rh - 10, cw = (W - 80 - first - 8) / cols;
    list.slice(s, s + rows).forEach((t, i) => {
      const y = top + i * rh, h = rh - 10; box(x, 40, y, first, h, p[1], 1, p[2], 8); const put = (cx: number, w: number, c: string, k: number) => { let fs = h * k; x.textAlign = 'center'; for (; fs > 8; fs -= 1) { x.font = `600 ${fs}px ${F}`; if (x.measureText(t).width <= w - 6) break; } x.fillStyle = c; x.fillText(t, cx, y + h * 0.68); x.textAlign = 'left'; };
      put(40 + first / 2, first, p[0], 0.62); for (let c = 0; c < cols; c++) { const a = 48 + first + c * cw; box(x, a, y, cw, h, '#c9c4b8', 0.6); hl(x, a, y + h / 2, a + cw, '#ddd8cc', 0.5, [2.5, 2.5]); vl(x, a + cw / 2, y, y + h, '#ddd8cc', 0.5, [2.5, 2.5]); if (c < traced) put(a + cw / 2, cw, '#cfcfcf', 0.56); }
      if (o.set === 'own') tap('words', 40, y, first, h);
    });
  });
  return pdf(pages, o);
}

/* ---------- flashcards ---------- */
function flash(o: Opts) {
  const list = lines(o.cards).slice(0, 200).map((l) => { const at = [/\s*\|\s*/, /\t+/, /\s*=\s*/, /\s+[-–:]\s+/].map((r) => l.match(r)).find(Boolean); return at ? [l.slice(0, at.index), l.slice(at.index! + at[0].length)] : [l, '']; }), all = list.length ? list : [['Question', 'Answer']], p = pal(o.colour), half = o.mode === 'fold', rows = { '6': 3, '10': 5 }[o.each] ?? 4, per = half ? rows : rows * 2, pages: Draw[] = [];
  const card = (x: Ctx, t: string, a: number, y: number, w: number, h: number, back: boolean) => { if (back) { x.fillStyle = p[2]; x.fillRect(a, y, w, h); } txt(x, 'cards', t, { x: a + 14, y: y + 14, w: w - 28, h: h - 28, size: back ? 17 : 21, weight: back ? 600 : 800, color: back ? INK : p[0], align: 'center', va: 'mid', most: 7 }); };
  for (let s = 0; s < all.length; s += per) {
    const part = all.slice(s, s + per), side = (back: boolean): Draw => (x, W, H) => {
      const L = 26, T = 26, cw = (W - 2 * L) / 2, ch = (H - 2 * T - 6) / rows;
      part.forEach((c, i) => { if (half) { card(x, c[0], L, T + i * ch, cw, ch, false); card(x, c[1], L + cw, T + i * ch, cw, ch, true); } else { const col = i % 2; card(x, c[back ? 1 : 0], L + (back ? 1 - col : col) * cw, T + Math.floor(i / 2) * ch, cw, ch, back); } });
      for (let r = 0; r <= rows; r++) hl(x, L, T + r * ch, W - L, '#8d877b', 0.7, [5, 4]); vl(x, L, T, T + rows * ch, '#8d877b', 0.7, [5, 4]); vl(x, W - L, T, T + rows * ch, '#8d877b', 0.7, [5, 4]); vl(x, L + cw, T, T + rows * ch, half ? '#c9c4b8' : '#8d877b', 0.7, half ? [1.5, 3] : [5, 4]);
    };
    pages.push(side(false)); if (!half) pages.push(side(true));
  }
  return pdf(pages, o);
}

export const writing = { handwriting, hindi, flash };
