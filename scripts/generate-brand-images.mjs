/**
 * Branded before/after images for Google Images (public/images/*.png).
 * One generic set plus one per coaching page. Generic study content only —
 * no coaching logos or material, just "dark notes -> white A4" in our brand.
 * Run: node scripts/generate-brand-images.mjs   (output is committed)
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const out = new URL('../public/images/', import.meta.url);
await mkdir(out, { recursive: true });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const F = 'Helvetica, Arial, sans-serif';

const SUBJECTS = {
  phy: { h: 'Rotational Motion', l: [['Torque  τ = I α', '#7dd3fc'], ['L = I ω   (angular momentum)', '#86efac'], ['Ring: I = MR²    Disc: I = MR²/2', '#fde68a'], ['If τ = 0, L is conserved', '#fca5a5']] },
  bio: { h: 'Cell: Structure & Function', l: [['Nucleus – controls the cell', '#86efac'], ['Mitochondria – ATP (powerhouse)', '#fde68a'], ['Ribosome – protein synthesis', '#7dd3fc'], ['Cell wall only in plants', '#fca5a5']] },
  maths: { h: 'Quadratic Equations', l: [['x = (−b ± √(b² − 4ac)) / 2a', '#7dd3fc'], ['D > 0 : two real roots', '#86efac'], ['α + β = −b/a     αβ = c/a', '#fde68a'], ['D < 0 : no real roots', '#fca5a5']] },
  gk: { h: 'Current Affairs – One-liners', l: [['Constitution adopted: 26 Nov 1949', '#7dd3fc'], ['Fundamental Rights: Part III', '#86efac'], ['DPSP: Part IV (Art. 36–51)', '#fde68a'], ['Fundamental Duties: Art. 51A', '#fca5a5']] },
};

function page(x, y, s, dark) {
  const bg = dark ? '#0b0f17' : '#ffffff';
  const head = dark ? '#f8fafc' : '#0f172a';
  const lines = s.l.map(([t, c], i) => {
    const col = dark ? c : ['#1d4ed8', '#15803d', '#a16207', '#b91c1c'][i];
    return `<text x="34" y="${130 + i * 58}" font-family="${F}" font-size="24" font-weight="600" fill="${col}">${esc(t)}</text>`;
  }).join('');
  return `<g transform="translate(${x},${y})">
    <rect width="470" height="400" rx="14" fill="${bg}" stroke="${dark ? '#334155' : '#e2e8f0'}" stroke-width="2"/>
    <text x="34" y="66" font-family="${F}" font-size="30" font-weight="800" fill="${head}">${esc(s.h)}</text>
    <rect x="34" y="80" width="200" height="4" rx="2" fill="${dark ? '#f8fafc' : '#0f172a'}" opacity=".8"/>
    ${lines}
  </g>`;
}

const logo = `<g transform="translate(64,40)"><rect width="44" height="44" rx="12" fill="#0F172A"/><path transform="scale(0.69)" d="M19 16 L19 48 L25 48 L25 36 L34 36 Q42 36 42 26 Q42 16 34 16 Z M25 21.5 L34 21.5 Q37 21.5 37 26 Q37 30.5 34 30.5 L25 30.5 Z" fill="#FAF7F2"/><circle cx="32" cy="11.5" r="3" fill="#FF6B1A"/><text x="58" y="31" font-family="${F}" font-size="26" font-weight="800" fill="#0F172A">padhlebeta</text></g>`;

function img(title, sub, subj) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675">
  <rect width="1200" height="675" fill="#FAF7F2"/>
  ${logo}
  <text x="1136" y="70" text-anchor="end" font-family="${F}" font-size="22" font-weight="700" fill="#FF6B1A">padhlebeta.live</text>
  <text x="600" y="150" text-anchor="middle" font-family="${F}" font-size="44" font-weight="800" fill="#0F172A">${esc(title)}</text>
  ${page(64, 190, SUBJECTS[subj], true)}
  ${page(666, 190, SUBJECTS[subj], false)}
  <g transform="translate(600,390)"><circle r="34" fill="#FF6B1A"/><path d="M-12 -14 L10 0 L-12 14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  <text x="299" y="625" text-anchor="middle" font-family="${F}" font-size="22" font-weight="700" fill="#64748b">BEFORE · dark PDF</text>
  <text x="901" y="625" text-anchor="middle" font-family="${F}" font-size="22" font-weight="700" fill="#15803d">AFTER · white A4, saves ink</text>
  <text x="600" y="662" text-anchor="middle" font-family="${F}" font-size="18" fill="#94a3b8">${esc(sub)}</text>
</svg>`;
}

const sets = [
  ['dark-pdf-to-white-before-after', 'Black notes PDF → white A4 in one click', 'Free · works on phone · nothing uploaded', 'phy'],
  ['dark-biology-notes-to-white-pdf', 'Dark biology notes → print-ready white PDF', 'Diagram colours kept · free', 'bio'],
  ['dark-maths-notes-to-white-pdf', 'Dark maths notes → clean white A4', 'Black & white mode saves colour ink', 'maths'],
  ['current-affairs-pdf-print-white', 'Dark current-affairs PDF → cheap white print', '4 pages per sheet · black & white', 'gk'],
];
const coach = {
  'physics-wallah-notes': ['PW', 'phy'], 'unacademy-notes': ['Unacademy', 'phy'], 'vedantu-notes': ['Vedantu', 'maths'], 'allen-notes': ['ALLEN', 'phy'],
  'aakash-notes': ['Aakash', 'bio'], 'byjus-notes': ['BYJU’S', 'maths'], 'motion-notes': ['Motion', 'phy'], 'competishun-notes': ['Competishun', 'maths'],
  'esaral-notes': ['eSaral', 'phy'], 'apni-kaksha-notes': ['Apni Kaksha', 'maths'], 'next-toppers-notes': ['Next Toppers', 'bio'], 'mathongo-notes': ['MathonGo', 'maths'],
  'resonance-notes': ['Resonance', 'phy'], 'fiitjee-notes': ['FIITJEE', 'maths'], 'sri-chaitanya-notes': ['Sri Chaitanya', 'phy'], 'narayana-notes': ['Narayana', 'bio'],
  'adda247-notes': ['Adda247', 'gk'], 'testbook-notes': ['Testbook', 'maths'], 'studyiq-notes': ['StudyIQ', 'gk'], 'drishti-ias-notes': ['Drishti IAS', 'gk'],
  'vision-ias-notes': ['Vision IAS', 'gk'], 'careerwill-notes': ['Careerwill', 'gk'], 'utkarsh-notes': ['Utkarsh', 'gk'], 'rankers-gurukul-notes': ['Rankers Gurukul', 'maths'],
};
for (const [slug, [name, subj]] of Object.entries(coach))
  sets.push([`${slug}-dark-to-white-pdf`, `Print ${name} notes on white A4`, 'Independent free tool · not affiliated with ' + name, subj]);

for (const [file, title, sub, subj] of sets)
  await sharp(Buffer.from(img(title, sub, subj))).png({ compressionLevel: 9, palette: true }).toFile(fileURLToPath(new URL(`${file}.png`, out)));
console.log('wrote', sets.length, 'images');
