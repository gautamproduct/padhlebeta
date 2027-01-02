import { pdf, pagesOf, lines, num, hl, vl, box, say, fill, dice, MON, PW, PH, INK, SOFT, RULE, type Opts, type Draw } from './kit';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from '../page-designs';
import { tap } from '../sheet-text';

/* ---------- notebook name slips ---------- */
function slips(o: Opts) {
  const subs = lines(o.subjects), rows = { '8': 4, '12': 6 }[o.each] ?? 5, per = rows * 2, one = subs.length ? subs : [''], all = o.fill === 'no' ? one : Array.from({ length: Math.max(per, Math.ceil(one.length / per) * per) }, (_, i) => one[i % one.length]), pages: Draw[] = [], d = o.design || 'band', P = ['blue', 'maroon', 'green', 'teal', 'purple', 'orange', 'pink'];
  for (let s = 0; s < all.length; s += per) pages.push((x, W, H) => {
    const L = 26, T = 24, gap = 10, cw = (W - 2 * L - gap) / 2, ch = (H - T - 34 - (rows - 1) * gap) / rows;
    all.slice(s, s + per).forEach((sub, i) => {
      const a = L + (i % 2) * (cw + gap), y = T + Math.floor(i / 2) * (ch + gap), p = pal(o.colour === 'mix' ? P[one.indexOf(sub) % P.length] : o.colour), kind = artFor({ subject: sub }), side = d === 'side' ? 62 : 0, head = d === 'band' ? 28 : 24;
      box(x, a, y, cw, ch, p[0], d === 'line' ? 1.6 : 1, '#fff', 10); x.save(); x.beginPath(); x.roundRect(a, y, cw, ch, 10); x.clip();
      if (d === 'band') { x.fillStyle = p[0]; x.fillRect(a, y, cw, head); } else if (side) { x.fillStyle = p[2]; x.fillRect(a, y, side, ch); }
      if (side) art(x, kind, a + side / 2, y + ch / 2, 22, p[0], p[3]); else if (ch > 110) { x.globalAlpha = 0.9; art(x, kind, a + cw - 30, y + head + 26, 17, p[0], p[3]); x.globalAlpha = 1; } x.restore();
      if (d === 'line') { x.strokeStyle = p[1]; x.lineWidth = 0.6; x.beginPath(); x.roundRect(a + 4, y + 4, cw - 8, ch - 8, 7); x.stroke(); }
      const l = a + side + 12, w = cw - side - 24; txt(x, 'school', o.school || '', { x: l, y: y + 6, w, h: head - 9, size: 12, weight: 800, color: d === 'band' ? '#fff' : p[0], align: 'center', va: 'mid', most: 1 });
      const step = (ch - head - 8) / 4, yy = (k: number) => y + head + 4 + step * (k + 0.78), art1 = !side && ch > 110 ? 46 : 0;
      fill(x, 'name', 'Name', o.name, l, yy(0), w - art1, 10); fill(x, 'subjects', 'Subject', sub, l, yy(1), w - art1, 10); fill(x, 'cls', 'Class', o.cls, l, yy(2), w * 0.56, 10); fill(x, 'roll', 'Roll', o.roll, l + w * 0.6, yy(2), w * 0.4, 10); fill(x, 'phone', o.last || 'Session', o.phone, l, yy(3), w, 10);
    });
  });
  return pdf(pages, o);
}

/* ---------- lesson plan ---------- */
function lesson(o: Opts) {
  const hi = o.lang === 'hi', kind = o.type || 'bed', p = pal(o.colour), t = (e: string, h: string) => (hi ? h : e);
  const top: [string, string][] = [['teacher', t('Teacher', 'शिक्षक')], ['date', t('Date', 'दिनांक')], ['cls', t('Class', 'कक्षा')], ['time', t('Period / time', 'कालांश / समय')], ['subject', t('Subject', 'विषय')], ['topic', t('Topic', 'प्रकरण')]];
  const B: [string, number, string][] = kind === 'simple' ? [[t('What students will learn', 'शिक्षण उद्देश्य'), 1, 'aim'], [t('Things needed', 'सहायक सामग्री'), 0.7, 'aids'], [t('How I will begin', 'प्रस्तावना'), 1, ''], [t('Main teaching', 'मुख्य शिक्षण'), 2.2, ''], [t('Class activity', 'कक्षा गतिविधि'), 1.2, ''], [t('Questions to check learning', 'मूल्यांकन प्रश्न'), 1, ''], [t('Homework', 'गृहकार्य'), 0.7, 'home']]
    : kind === 'five' ? [[t('Learning outcomes', 'सीखने के प्रतिफल'), 1, 'aim'], [t('Things needed', 'सहायक सामग्री'), 0.7, 'aids'], ['Engage', 1, ''], ['Explore', 1.2, ''], ['Explain', 1.3, ''], ['Elaborate', 1.1, ''], ['Evaluate', 1, ''], [t('Homework', 'गृहकार्य'), 0.6, 'home']]
    : [[t('General objectives', 'सामान्य उद्देश्य'), 1, ''], [t('Specific objectives', 'विशिष्ट उद्देश्य'), 1, 'aim'], [t('Teaching aids', 'सहायक सामग्री'), 0.6, 'aids'], [t('Previous knowledge', 'पूर्व ज्ञान'), 0.7, ''], [t('Introduction', 'प्रस्तावना'), 1, ''], [t('Statement of aim', 'उद्देश्य कथन'), 0.6, '']];
  const head = (x: Ctx, W: number, s = '') => { txt(x, 'school', o.school || '', { x: 40, y: 18, w: W - 80, h: 18, size: 13, weight: 700, color: SOFT, align: 'center', most: 1 }); txt(x, 'heading', (o.heading || t('Lesson plan', 'पाठ योजना')) + s, { x: 40, y: 36, w: W - 80, h: 30, size: 23, weight: 800, color: p[0], align: 'center', most: 1 }); };
  const first: Draw = (x, W, H) => {
    head(x, W); top.forEach(([k, l], i) => fill(x, k, l, o[k], i % 2 ? W / 2 + 8 : 40, 92 + Math.floor(i / 2) * 25, W / 2 - 48, 11));
    let y = 164; const room = H - y - 34, sum = B.reduce((a, b) => a + b[1], 0);
    for (const [l, k, n] of B) { const h = (room * k) / sum - 7; box(x, 40, y, W - 80, h, p[1], 0.8, '#fff', 7); x.fillStyle = p[2]; x.beginPath(); x.roundRect(40, y, W - 80, 19, [7, 7, 0, 0]); x.fill(); say(x, l, 49, y + 13.5, 10.5, p[0], 800); if (n) tap(n, 40, y, W - 80, h); const v = n ? o[n] : ''; if (v) txt(x, '', v, { x: 50, y: y + 24, w: W - 100, h: h - 28, size: 12, weight: 500, most: 20, gap: 1.35 }); else for (let q = y + 39; q < y + h - 5; q += 20) hl(x, 50, q, W - 50, '#ddd8cc', 0.6); y += h + 7; }
  };
  const second: Draw = (x, W, H) => {
    head(x, W, t(': presentation', ': प्रस्तुतीकरण')); const y = 78, c = [40, 140, 300, 445, W - 40], b = H - 190, hs = [t('Teaching point', 'शिक्षण बिंदु'), t('Teacher activity', 'शिक्षक क्रिया'), t('Student activity', 'छात्र क्रिया'), t('Board work', 'श्यामपट्ट कार्य')]; x.fillStyle = p[2]; x.fillRect(40, y, W - 80, 24); hs.forEach((s, i) => say(x, s, (c[i] + c[i + 1]) / 2, y + 16, 10.5, p[0], 800, 'center')); box(x, 40, y, W - 80, b - y, p[1], 0.8); hl(x, 40, y + 24, W - 40, p[1], 0.8); c.slice(1, 4).forEach((a) => vl(x, a, y, b, p[1], 0.8));
    ([[t('Evaluation questions', 'मूल्यांकन प्रश्न'), ''], [t('Homework', 'गृहकार्य'), 'home']] as const).forEach(([l, n], i) => { const q = b + 14 + i * 64; say(x, l, 40, q + 8, 11, p[0], 800); if (n) tap(n, 40, q, W - 80, 50); if (n && o[n]) txt(x, '', o[n], { x: 40, y: q + 14, w: W - 80, h: 36, size: 12, weight: 500 }); else for (let k = 0; k < 2; k++) hl(x, 40, q + 28 + k * 19, W - 40, '#c9c4b8', 0.6); }); say(x, t('Supervisor’s remark and signature', 'पर्यवेक्षक की टिप्पणी और हस्ताक्षर'), 40, H - 38, 10, SOFT); hl(x, 245, H - 36, W - 40, '#8d877b', 0.6);
  };
  return pdf(kind === 'bed' ? [first, second] : [first], o, false, pagesOf(o));
}

/* ---------- attendance register ---------- */
function attendance(o: Opts) {
  const y = num(o.year, 2027, 2020, 2050), mo = num(o.month, 1, 1, 12), days = new Date(y, mo, 0).getDate(), names = lines(o.names).slice(0, 200), total = names.length || num(o.students, 30, 5, 200), per = 30, p = pal(o.colour), off = new Set([...(o.off || '').matchAll(/\d+/g)].map((m) => Number(m[0]))), pages: Draw[] = [];
  const closed = (d: number) => { const w = new Date(y, mo - 1, d).getDay(); return off.has(d) || (w === 0 && o.week !== 'none') || (w === 6 && o.week === 'two'); };
  for (let s = 0; s < total; s += per) pages.push((x, W, H) => {
    txt(x, 'heading', o.heading || 'Attendance register', { x: 24, y: 14, w: 330, h: 26, size: 19, weight: 800, color: p[0], most: 1 }); txt(x, 'school', o.school || '', { x: 360, y: 16, w: W - 384, h: 22, size: 13, weight: 700, align: 'right', most: 1 }); fill(x, 'cls', 'Class', o.cls, 24, 58, 150); fill(x, 'month', 'Month', `${MON[mo - 1]} ${y}`, 190, 58, 190); fill(x, 'teacher', 'Teacher', o.teacher, 396, 58, W - 420);
    const L = 24, T = 68, no = 22, nw = 150, tot = 30, dw = (W - 2 * L - no - nw - tot * 2) / days, hh = 26, rh = (H - T - hh - 30) / per, D = L + no + nw, B = T + hh + rh * per;
    x.fillStyle = p[2]; x.fillRect(L, T, W - 2 * L, hh); for (let d = 1; d <= days; d++) { const a = D + (d - 1) * dw; if (closed(d)) { x.fillStyle = '#e6e2d8'; x.fillRect(a, T, dw, B - T); } say(x, 'SMTWTFS'[new Date(y, mo - 1, d).getDay()], a + dw / 2, T + 10, 7.5, SOFT, 700, 'center'); say(x, String(d), a + dw / 2, T + 21, 8.5, p[0], 800, 'center'); }
    say(x, 'No.', L + no / 2, T + 17, 8, p[0], 800, 'center'); say(x, 'Name', L + no + 6, T + 17, 9.5, p[0], 800); say(x, 'Present', D + days * dw + tot / 2, T + 16, 6.8, p[0], 800, 'center'); say(x, 'Absent', D + days * dw + tot * 1.5, T + 16, 6.8, p[0], 800, 'center');
    for (let r = 0; r <= per; r++) hl(x, L, T + hh + r * rh, W - L, r ? '#c9c4b8' : p[0], r ? 0.5 : 1); hl(x, L, T, W - L, p[0], 1); for (const a of [L, L + no, D, D + days * dw, D + days * dw + tot, W - L]) vl(x, a, T, B, p[0], 0.8); for (let d = 1; d < days; d++) vl(x, D + d * dw, T, B, '#c9c4b8', 0.5);
    for (let r = 0; r < per && s + r < total; r++) { const q = T + hh + r * rh; say(x, String(s + r + 1), L + no / 2, q + rh * 0.72, 8, SOFT, 700, 'center'); txt(x, '', names[s + r] ?? '', { x: L + no + 5, y: q + 1, w: nw - 9, h: rh - 1, size: 10, weight: 600, va: 'mid', most: 1 }); } tap('names', L, T + hh, no + nw, rh * 10);
  });
  return pdf(pages, o, true);
}

export const school = { slips, lesson, attendance };
