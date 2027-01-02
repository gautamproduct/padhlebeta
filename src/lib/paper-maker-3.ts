/** The twelve designed sheet makers, in four files. */
import { science } from './sheets/science';
import { writing } from './sheets/writing';
import { school } from './sheets/school';
import { planner } from './sheets/planner';
const all = { ...science, ...writing, ...school, ...planner };
/** Class lists pasted from Excel often start with the roll number: "1, Asha Kumari" becomes "Asha Kumari, 1" for every maker. */
const nameFirst = (s: string) => s.split('\n').map((l) => { const m = l.match(/^\s*(\d{1,6})\s*[,\t|]\s*(?=\D)(.+?)\s*$/); return m ? `${m[2]}, ${m[1]}` : l; }).join('\n');
export const makers3 = Object.fromEntries(Object.entries(all).map(([k, make]) => [k, (o: Parameters<typeof make>[0]) => make(o.names ? { ...o, names: nameFirst(o.names) } : o)])) as typeof all;
