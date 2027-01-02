/** Third set of sheet pages: twelve printable makers for students, parents and teachers. */
export { COST, SITE } from '../new-tools-shared';
export type { NewTool } from '../new-tools';

export const FIRST = 'First PDF is free';
export const HUES: [string, string][] = [['blue', 'Blue'], ['maroon', 'Maroon'], ['green', 'Green'], ['teal', 'Teal'], ['purple', 'Purple'], ['orange', 'Orange'], ['pink', 'Pink'], ['black', 'Black: cheapest print']];
export const PAGES: [string, string][] = [['1', '1 page'], ['5', '5 pages'], ['10', '10 pages'], ['25', '25 pages'], ['50', '50 pages'], ['own', 'My own number']];
export const SAVED = { q: 'Is what I type sent anywhere?', a: 'No. It stays on your own device, so a refresh does not lose it. Press Clear all my details to remove it.' };


/* ---------- shared choices ---------- */
import type { Field } from '../new-tools';
/** Whole-page looks. Clean and frame are free; the picture themes are Pro. */
export const THEMES: [string, string][] = [['clean', 'Clean'], ['frame', 'Framed'], ['space', 'Space'], ['jungle', 'Jungle'], ['ocean', 'Ocean'], ['garden', 'Garden'], ['sports', 'Sports'], ['study', 'Study']];
export const THEME_PRO = ['space', 'jungle', 'ocean', 'garden', 'sports', 'study'];
export const themeField = (value = 'clean'): Field => ({ type: 'select', name: 'design', label: 'Design', value, choices: THEMES, pro: THEME_PRO });
export const schoolField: Field = { type: 'text', name: 'school', label: 'School or coaching name', placeholder: 'Optional', more: true };
export const logoField: Field = { type: 'image', name: 'logo', label: 'Your school logo', pro: true, more: true };
export const namesField: Field = { type: 'area', name: 'names', label: 'Print for the whole class', placeholder: 'Asha Verma\nRohan Das\nImran Ali', hint: 'One name on each line, up to 60. Every student gets a page with their own name.', rows: 4, pro: true, more: true };
