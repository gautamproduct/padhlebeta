/** The twelve designed sheet makers, in four files. */
import { science } from './sheets/science';
import { writing } from './sheets/writing';
import { school } from './sheets/school';
import { planner } from './sheets/planner';
import { Hint } from './paper-maker-2';
const all = { ...science, ...writing, ...school, ...planner };
const isRoll = (s: string) => /^[^\s]*[\d\u0966-\u096f][^\s]*$/.test(s);
/** Class lists are often pasted with the roll number first: "1, Asha Kumari, 9B", "7A01<tab>Asha" or "1. Asha" become "Asha Kumari, 1". */
const nameFirst = (s: string) => s.split('\n').map((l) => {
  const q = l.split(/\s*[,\t|]\s*/).map((c) => c.trim()).filter(Boolean), at = q.findIndex((c) => !isRoll(c)), dot = (q[0] ?? '').match(/^([\d\u0966-\u096f]{1,6})[.)]?\s+(\D.*)$/);
  return at > 0 ? `${q[at]}, ${q[at - 1].replace(/[.)]$/, '')}` : dot ? `${dot[2]}, ${dot[1]}` : l;
}).join('\n');
/** The attendance register holds 200 names and counts them itself; every other sheet makes 60 pupils in one PDF. */
const inOnePdf = (kind: string, s: string) => { const n = s.split('\n').filter((l) => l.trim()).length; if (kind !== 'attendance' && n > 60) throw new Hint(`You have ${n} names. One PDF can hold 60, so please make it in parts.`); return nameFirst(s); };
export const makers3 = Object.fromEntries(Object.entries(all).map(([k, make]) => [k, async (o: Parameters<typeof make>[0]) => make(o.names ? { ...o, names: inOnePdf(k, o.names) } : o)])) as typeof all;
