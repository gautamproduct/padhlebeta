/** The twelve designed sheet makers, in four files. */
import { science } from './sheets/science';
import { writing } from './sheets/writing';
import { school } from './sheets/school';
import { planner } from './sheets/planner';
export const makers3 = { ...science, ...writing, ...school, ...planner };
