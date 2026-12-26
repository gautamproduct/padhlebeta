/** Question cards on the question paper page. The text box stays as the real field, so typing, pasting and saving all use the same text. */
import { parseQuestions, marksOf } from './paper-maker-2';
type Card = { sec?: string; q: string; marks: string; opts: { t: string; right: boolean; marks: string; roman?: boolean }[]; pic: string };
const SYM = ['²', '³', '√', 'π', 'θ', 'α', 'β', 'λ', 'μ', 'Ω', 'Δ', '°', '×', '÷', '±', '≤', '≥', '≠', '→', '∞', '∫', 'Σ', '½', '¼', '₹'];
export function questionCards(form: HTMLFormElement) {
  const box = form.querySelector<HTMLTextAreaElement>('[name=questions]')!, pics = form.querySelector<HTMLTextAreaElement>('[name=pics]')!, wrap = box.closest<HTMLElement>('.pm__f')!, root = document.createElement('div');
  root.className = 'qc'; wrap.before(root); wrap.hidden = true; pics.closest<HTMLElement>('.pm__f')!.style.display = 'none';
  let list: Card[] = [], text = false, sym = -1; const plain = (t: string) => t.replace(/\u200c/g, '');
  const el = <K extends keyof HTMLElementTagNameMap>(t: K, cls = '', s = '') => { const e = document.createElement(t); if (cls) e.className = cls; if (s) e.textContent = s; if (e instanceof HTMLButtonElement) e.type = 'button'; return e; };
  const btn = (s: string, f: () => void, label = '') => { const b = el('button', '', s); if (label) b.setAttribute('aria-label', label); b.addEventListener('click', f); return b; };
  const store = (): Record<string, string> => { try { return JSON.parse(pics.value || '{}'); } catch { return {}; } };
  const read = () => { list = parseQuestions(box.value).map((q) => ({ sec: q.sec === undefined ? undefined : plain(q.sec), q: plain(q.q ?? '').replace(/\s*\{pic:\w+\}/g, ''), marks: q.marks ?? '', pic: q.q?.match(/\{pic:(\w+)\}/)?.[1] ?? '', opts: q.opts.map((o) => ({ t: plain(o.t).slice(plain(o.t).indexOf(') ') + 2), right: !!o.right, marks: o.marks ?? '', roman: o.part })) })); };
  const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'], one = (t: string) => t.replace(/\s*\n\s*/g, ' ').trim();
  /** Cards back to text: one question on a line, numbered so an option letter at the start of a question is never misread. */
  const write = () => { let n = 0; box.value = list.map((c) => (c.sec !== undefined ? `# ${one(c.sec) || 'Section'}` : [`${++n}. ${one(c.q) || '________'}${c.pic ? ` {pic:${c.pic}}` : ''}${c.marks.trim() ? ` [${c.marks.trim()}]` : ''}`, ...c.opts.map((o, i) => `${o.roman ? ROMAN[i] : 'abcde'[i]}) ${one(o.t) || '________'}${o.marks ? ` [${o.marks}]` : ''}${o.right ? ' *' : ''}`)].join('\n'))).join('\n'); box.dispatchEvent(new Event('input', { bubbles: true })); };
  const grow = (t: HTMLTextAreaElement) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  const redo = (focus = -1) => { write(); draw(); if (focus >= 0) open(focus); };
  const open = (i: number, soft = false) => { const c = root.querySelectorAll<HTMLElement>('.qc__card')[i]; if (!c) return; root.querySelectorAll('.is-on').forEach((e) => e.classList.remove('is-on')); c.classList.add('is-on'); c.scrollIntoView({ block: 'start', behavior: soft ? 'smooth' : 'auto' }); c.querySelector<HTMLElement>('textarea,input')?.focus({ preventScroll: true }); };
  const add = (c: Partial<Card>) => { list.push({ q: '', marks: '', opts: [], pic: '', ...c }); redo(list.length - 1); };
  const total = () => { const s = parseQuestions(box.value); return `${s.filter((q) => q.sec === undefined).length} questions · ${s.reduce((a, q) => a + marksOf(q), 0)} marks`; };
  /** Pictures are made smaller first, so the PDF stays small. */
  const pick = (c: Card) => { const i = el('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp'; i.addEventListener('change', async () => { const f = i.files?.[0]; if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), v = document.createElement('canvas'); v.width = Math.round(b.width * k); v.height = Math.round(b.height * k); const x = v.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, v.width, v.height); x.drawImage(b, 0, 0, v.width, v.height); const s = store(), id = 'p' + Date.now().toString(36); if (c.pic) delete s[c.pic]; s[id] = v.toDataURL('image/jpeg', 0.85); pics.value = JSON.stringify(s); c.pic = id; redo(list.indexOf(c)); } catch { count.textContent = 'This picture could not be opened. Try a JPG or PNG.'; } }); i.click(); };
  const count = el('b');
  function draw() {
    const top = el('div', 'qc__top'); count.textContent = total(); top.append(count, btn(text ? 'Back to cards' : 'Paste questions', () => { text = !text; wrap.hidden = !text; if (!text) read(); draw(); if (text) box.focus(); }));
    if (text) { root.replaceChildren(top); return; }
    let n = 0; const kids: HTMLElement[] = [top];
    list.forEach((c, i) => {
      const card = el('div', 'qc__card'), h = el('div', 'qc__h'), save = () => { write(); count.textContent = total(); }, sec = c.sec !== undefined; h.append(el('span', '', sec ? 'Section' : `Question ${++n}`));
      if (sec) { card.classList.add('qc__card--sec'); const t = el('input'); t.type = 'text'; t.maxLength = 120; t.value = c.sec!; t.setAttribute('aria-label', 'Section name'); t.addEventListener('input', () => { c.sec = t.value; save(); }); card.append(h, t); }
      else {
        const l = el('label', '', 'Marks'), m = el('input'), q = el('textarea'); m.type = 'text'; m.value = c.marks; m.maxLength = 8; m.inputMode = 'decimal'; m.addEventListener('input', () => { c.marks = m.value.replace(/[^\d.+½]/g, ''); save(); }); l.append(m); h.append(l);
        q.value = c.q; q.rows = 1; q.placeholder = 'Type the question'; q.setAttribute('aria-label', `Question ${n}`); q.addEventListener('input', () => { c.q = q.value; grow(q); save(); }); card.append(h, q); requestAnimationFrame(() => grow(q));
        if (c.pic && store()[c.pic]) { const p = el('img', 'qc__pic'); p.src = store()[c.pic]; p.alt = 'Picture for this question'; card.append(p); }
        c.opts.forEach((o, k) => { const r = el('div', 'qc__opt'), a = btn(o.roman ? ROMAN[k] : 'ABCDE'[k], () => { const on = !o.right; c.opts.forEach((v) => { v.right = false; }); o.right = on; redo(); root.querySelectorAll('.qc__card')[i]?.classList.add('is-on'); }, `Mark option ${k + 1} as the right answer`), t = el('input'); a.setAttribute('aria-pressed', String(o.right)); t.type = 'text'; t.value = o.t; t.placeholder = `Option ${k + 1}`; t.setAttribute('aria-label', `Option ${k + 1}`); t.addEventListener('input', () => { o.t = t.value; save(); }); r.append(a, t, btn('×', () => { c.opts.splice(k, 1); redo(); }, `Remove option ${k + 1}`)); card.append(r); });
        if (c.opts.length && !c.opts.some((o) => o.right || o.marks || o.roman)) card.append(el('p', 'qc__help', 'Tap a letter to mark the right answer.'));
      }
      const tools = el('div', 'qc__tools'), move = (d: number) => { [list[i], list[i + d]] = [list[i + d], list[i]]; redo(i + d); }, up = btn('↑', () => move(-1), 'Move up'), down = btn('↓', () => move(1), 'Move down'); up.disabled = !i; down.disabled = i === list.length - 1; tools.append(up, down);
      if (!sec) { if (c.opts.length < 5) tools.append(btn('+ Option', () => { c.opts.push({ t: '', right: false, marks: '' }); redo(); root.querySelectorAll('.qc__card')[i].querySelector<HTMLElement>('.qc__opt:last-of-type input')?.focus(); })); tools.append(btn('√x²', () => { sym = sym === i ? -1 : i; draw(); root.querySelectorAll('.qc__card')[i].classList.add('is-on'); }, 'Maths symbols'), c.pic ? btn('Remove picture', () => { const s = store(); delete s[c.pic]; pics.value = JSON.stringify(s); c.pic = ''; redo(); }) : btn('Picture', () => pick(c)), btn('Copy', () => { list.splice(i + 1, 0, { ...c, pic: '', opts: c.opts.map((o) => ({ ...o })) }); redo(i + 1); })); }
      tools.append(btn('Delete', () => { list.splice(i, 1); sym = -1; redo(); })); card.append(tools);
      if (sym === i) { const s = el('div', 'qc__sym'); for (const v of SYM) { const b = btn(v, () => { const t = (last && card.contains(last) ? last : card.querySelector('textarea')) as HTMLTextAreaElement, a = t.selectionStart ?? t.value.length; t.setRangeText(v, a, t.selectionEnd ?? a, 'end'); t.dispatchEvent(new Event('input')); t.focus(); }); b.addEventListener('pointerdown', (e) => e.preventDefault()); s.append(b); } card.append(s, el('p', 'qc__help', 'You can also type x^2, H_2O or sqrt(5).')); }
      kids.push(card);
    });
    const more = el('div', 'qc__add'), blank = () => ({ t: '', right: false, marks: '' }); more.append(btn('+ MCQ', () => add({ marks: '1', opts: [blank(), blank(), blank(), blank()] })), btn('+ Question', () => add({ marks: '3' })), btn('+ Section', () => add({ sec: `Section ${'ABCDEFGHIJ'[list.filter((c) => c.sec !== undefined).length] ?? ''}` })));
    kids.push(more); root.replaceChildren(...kids);
  }
  let last: HTMLElement | null = null; const on = (e: Event) => { const c = (e.target as HTMLElement).closest('.qc__card'); if (c && !c.classList.contains('is-on')) { root.querySelectorAll('.is-on').forEach((v) => v.classList.remove('is-on')); c.classList.add('is-on'); } };
  root.addEventListener('click', on); root.addEventListener('focusin', (e) => { on(e); const t = e.target as HTMLElement; if (t.matches('textarea,.qc__opt input')) last = t; });
  root.addEventListener('input', (e) => { if (e.target !== box) e.stopPropagation(); });
  form.addEventListener('pb:question', (e) => { if (text) return; open((e as CustomEvent<number>).detail, true); });
  return { refresh: () => { read(); sym = -1; draw(); } };
}
