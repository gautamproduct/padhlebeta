import { pdf, pagesOf, lines, num, hl, vl, box, say, fill, dice, MON, PW, PH, INK, SOFT, RULE, type Opts, type Draw } from './kit';
import { art, artFor, pal, txt, fold, SANS as F, type Ctx } from '../page-designs';
import { tap } from '../sheet-text';

/* ---------- Cornell notes ---------- */
function cornell(o: Opts) {
  const p = pal(o.colour), gap = (num(o.spacing, 8, 6, 12) * 72) / 25.4;
  return pdf([(x, W, H) => {
    const L = 34, R = W - 34, T = 82, B = H - 34 - (o.sum === 'big' ? 170 : 118), c = L + (o.cue === 'wide' ? 190 : 150); fill(x, 'subject', o.w1 || 'Subject', o.subject, L, 42, 300, 12); fill(x, 'date', 'Date', o.date, L + 316, 42, R - L - 316, 12); fill(x, 'topic', o.w2 || 'Topic', o.topic, L, 68, R - L, 12);
    x.fillStyle = p[2]; x.fillRect(L, T, R - L, 20); x.fillRect(L, B, R - L, 20); say(x, o.a || 'Questions and key words', L + 8, T + 14, 10, p[0], 800); say(x, o.b || 'Notes', c + 8, T + 14, 10, p[0], 800); say(x, o.c || 'Summary in my own words', L + 8, B + 14, 10, p[0], 800); tap('a', L, T, c - L, 20); tap('b', c, T, R - c, 20); tap('c', L, B, R - L, 20);
    if (o.lines === 'dot') { x.fillStyle = '#a9a396'; for (let y = T + 34; y < B - 4; y += 14.17) for (let a = c + 12; a < R - 4; a += 14.17) { x.beginPath(); x.arc(a, y, 0.7, 0, 7); x.fill(); } } else if (o.lines !== 'no') for (let y = T + 20 + gap; y < B - 3; y += gap) hl(x, c, y, R, '#cfd6e6', 0.6);
    if (o.lines !== 'no') for (let y = B + 20 + gap; y < H - 36; y += gap) hl(x, L, y, R, '#cfd6e6', 0.6); box(x, L, T, R - L, H - 34 - T, p[0], 1.1); vl(x, c, T, B, p[0], 1.1); hl(x, L, B, R, p[0], 1.1);
  }], o, false, pagesOf(o));
}

/* ---------- calendar ---------- */
function calendar(o: Opts) {
  const y = num(o.year, 2027, 2024, 2040), type = o.type || 'year', sun = o.start === 'sun', p = pal(o.colour), WD = sun ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], mark = new Map<string, string>();
  if (o.hol !== 'no') for (const [k, v] of [['0-26', 'Republic Day'], ['7-15', 'Independence Day'], ['9-2', 'Gandhi Jayanti']]) mark.set(k, v);
  for (const l of lines(o.dates)) { const m = l.match(/^(\d{1,2})\s*([a-z]{3})[a-z]*\.?\s*[:\-–,]?\s*(.*)$/i), i = m ? MON.findIndex((n) => n.slice(0, 3).toLowerCase() === m[2].toLowerCase()) : -1; if (m && i >= 0) { const k = `${i}-${Number(m[1])}`; mark.set(k, [mark.get(k), m[3]].filter(Boolean).join(', ') || 'Marked'); } }
  const grid = (m: number) => { const f = new Date(y, m, 1).getDay(), lead = sun ? f : (f + 6) % 7, n = new Date(y, m + 1, 0).getDate(); return { lead, n }; }, isSun = (c: number) => (sun ? c === 0 : c === 6);
  if (type === 'year') return pdf([(x, W, H) => {
    txt(x, 'heading', o.heading || String(y), { x: 40, y: 18, w: W - 80, h: 42, size: o.heading ? 26 : 36, weight: 800, color: p[0], align: 'center', va: 'mid', most: 1 }); const list = [...mark].map(([k, v]) => ({ m: Number(k.split('-')[0]), d: Number(k.split('-')[1]), v })).sort((a, b) => a.m - b.m || a.d - b.d).slice(0, 24), foot = list.length ? 26 + Math.ceil(list.length / 3) * 14 : 0, L = 30, T = 70, cw = (W - 2 * L) / 3, ch = (H - T - 30 - foot) / 4;
    for (let m = 0; m < 12; m++) { const a = L + (m % 3) * cw + 7, b = T + Math.floor(m / 3) * ch, w = cw - 14, dw = w / 7, g = grid(m), rh = (ch - 44) / 6; x.fillStyle = p[2]; x.beginPath(); x.roundRect(a, b, w, 20, 5); x.fill(); say(x, MON[m], a + w / 2, b + 14.5, 11.5, p[0], 800, 'center'); WD.forEach((d, i) => say(x, d.slice(0, 2), a + (i + 0.5) * dw, b + 32, 7.5, isSun(i) ? '#c0392b' : SOFT, 700, 'center')); for (let d = 1; d <= g.n; d++) { const c = g.lead + d - 1, cx = a + ((c % 7) + 0.5) * dw, cy = b + 36 + (Math.floor(c / 7) + 0.7) * rh; if (mark.has(`${m}-${d}`)) { x.fillStyle = p[3]; x.beginPath(); x.arc(cx, cy - 3.6, 8.5, 0, 7); x.fill(); } say(x, String(d), cx, cy, 10, isSun(c % 7) ? '#c0392b' : INK, 600, 'center'); } }
    if (list.length) { const b = T + 4 * ch + 12; say(x, 'Marked dates', L + 7, b, 10, p[0], 800); list.forEach((e, i) => txt(x, 'dates', `${e.d} ${MON[e.m].slice(0, 3)}: ${e.v}`, { x: L + 7 + (i % 3) * cw, y: b + 6 + Math.floor(i / 3) * 14, w: cw - 14, h: 13, size: 9.5, weight: 600, most: 1 })); }
  }], o);
  const months = type === 'month' ? [num(o.month, 1, 1, 12) - 1] : MON.map((_, i) => i);
  return pdf(months.map((m): Draw => (x, W, H) => {
    txt(x, 'heading', `${MON[m]} ${y}`, { x: 34, y: 16, w: 440, h: 34, size: 29, weight: 800, color: p[0], most: 1 }); if (o.heading) txt(x, 'heading', o.heading, { x: 480, y: 20, w: W - 514, h: 26, size: 14, weight: 700, color: SOFT, align: 'right', va: 'mid', most: 1 }); const L = 34, T = 60, g = grid(m), rows = Math.ceil((g.lead + g.n) / 7), cw = (W - 2 * L) / 7, rh = (H - T - 22 - 32) / rows; x.fillStyle = p[0]; x.fillRect(L, T, W - 2 * L, 22); WD.forEach((d, i) => say(x, d, L + (i + 0.5) * cw, T + 15.5, 11.5, '#fff', 800, 'center'));
    for (let c = 0; c < rows * 7; c++) { const a = L + (c % 7) * cw, b = T + 22 + Math.floor(c / 7) * rh, d = c - g.lead + 1, on = d > 0 && d <= g.n, v = mark.get(`${m}-${d}`); box(x, a, b, cw, rh, RULE, 0.7, on ? (v ? p[2] : '#fff') : '#f5f3ee'); if (!on) continue; say(x, String(d), a + 8, b + 20, 16, isSun(c % 7) ? '#c0392b' : INK, 800); if (v) txt(x, 'dates', v, { x: a + 7, y: b + 28, w: cw - 12, h: rh - 32, size: 10.5, weight: 700, color: p[0], most: 3 }); }
  }), o, true);
}

/* ---------- accountancy ---------- */
function accounts(o: Opts) {
  const type = o.type || 'journal', c0 = o.colour === 'black' || !o.colour ? '#333' : pal(o.colour)[0], soft = '#c9cfda', gap = (num(o.spacing, 8, 6, 12) * 72) / 25.4, two = (a: [string, number][]) => [...a, ...a];
  const T: Record<string, { t: string; cols: [string, number][]; sides?: [string, string]; date?: string }> = {
    journal: { t: 'Journal', cols: [['Date', 1.1], ['Particulars', 4.6], ['L.F.', 0.6], ['Debit (₹)', 1.3], ['Credit (₹)', 1.3]] },
    ledger: { t: '', cols: two([['Date', 1], ['Particulars', 2.4], ['J.F.', 0.6], ['Amount (₹)', 1.2]]), sides: ['Dr.', 'Cr.'] },
    cash: { t: 'Cash Book', cols: two([['Date', 0.95], ['Particulars', 1.9], ['L.F.', 0.5], ['Cash (₹)', 1], ['Bank (₹)', 1]]), sides: ['Dr.', 'Cr.'] },
    trial: { t: 'Trial Balance', cols: [['S. No.', 0.7], ['Name of account', 4.6], ['L.F.', 0.6], ['Debit (₹)', 1.3], ['Credit (₹)', 1.3]], date: 'as at' },
    profit: { t: 'Trading and Profit and Loss Account', cols: two([['Particulars', 3], ['Amount (₹)', 1.25]]), sides: ['Dr.', 'Cr.'], date: 'for the year ended' },
    balance: { t: 'Balance Sheet', cols: [['Liabilities', 3], ['Amount (₹)', 1.25], ['Assets', 3], ['Amount (₹)', 1.25]], date: 'as at' },
    company: { t: 'Balance Sheet', cols: [['Particulars', 4.4], ['Note No.', 0.8], ['Current year (₹)', 1.45], ['Previous year (₹)', 1.45]], date: 'as at' },
  }, s = T[type] ?? T.journal, land = ['ledger', 'cash'].includes(type) && o.turn === 'land';
  return pdf([(x, W, H) => {
    const L = 30, R = W - 30; let y = 24; txt(x, 'firm', o.firm ? (type === 'journal' || type === 'ledger' ? `In the books of ${o.firm}` : o.firm) : type === 'ledger' || type === 'journal' ? 'In the books of ______________________' : '______________________', { x: L, y, w: R - L, h: 18, size: 13, weight: 700, align: 'center', most: 1 }); y += 20;
    txt(x, 'heading', o.heading || s.t || '____________________ Account', { x: L, y, w: R - L, h: 24, size: 18, weight: 800, color: c0, align: 'center', most: 1 }); y += 26; if (s.date) { txt(x, 'date', `${s.date} ${o.date || '____________________'}`, { x: L, y: y - 2, w: R - L, h: 16, size: 11.5, weight: 600, align: 'center', most: 1 }); y += 16; } if (s.sides) { say(x, s.sides[0], L, y + 8, 12, INK, 800); say(x, s.sides[1], R, y + 8, 12, INK, 800, 'right'); } y += 14;
    const sum = s.cols.reduce((a, c) => a + c[1], 0), at: number[] = [L]; for (const c of s.cols) at.push(at[at.length - 1] + (c[1] / sum) * (R - L)); const B = H - 32, hh = 24; x.fillStyle = '#f1f3f7'; x.fillRect(L, y, R - L, hh); s.cols.forEach((c, i) => txt(x, '', c[0], { x: at[i] + 2, y, w: at[i + 1] - at[i] - 4, h: hh, size: 9.5, weight: 800, align: 'center', va: 'mid', most: 2, gap: 1.08 }));
    for (let q = y + hh + gap; q < B - 2; q += gap) hl(x, L, q, R, soft, 0.55); s.cols.forEach((c, i) => { if (/₹/.test(c[0]) && o.paise === 'yes') vl(x, at[i + 1] - (at[i + 1] - at[i]) * 0.26, y + hh, B, soft, 0.55); }); at.forEach((a, i) => vl(x, a, y, B, c0, s.cols.length % 2 === 0 && i === s.cols.length / 2 && type !== 'company' ? 1.8 : 0.8)); hl(x, L, y, R, c0, 1); hl(x, L, y + hh, R, c0, 1); hl(x, L, B, R, c0, 1);
  }], o, land, pagesOf(o));
}

export const planner = { cornell, calendar, accounts };
