/** Six tool pages kept apart from tools.ts so no existing page, menu or count changes. */
import type { Tool, ToolOption } from './tools';
import type { PaperKind } from '~/lib/paper-maker';

export type Field = { name: string; label: string; more?: boolean; when?: string } & ({ type: 'select'; value: string; choices: [string, string][] } | { type: 'text'; placeholder?: string; value?: string });
export type NewTool = {
  title: string; meta: string; keywords: string; h1: string; short: string; lede: string; button: string; facts: string[];
  shell?: Tool; paper?: { kind: PaperKind; file: string; fields: Field[] };
  howTitle: string; steps: string[]; sections: { h: string; p?: string[]; list?: string[]; table?: string[][] }[];
  faq: { q: string; a: string }[]; links: [string, string][];
};
const shell = (slug: string, name: string, options: ToolOption[]): Tool => ({ slug, name, shortName: name, seoTitle: '', metaDescription: '', category: 'print', description: '', longDescription: '', accept: 'pdf', multiple: false, options, benefits: [], faq: [], steps: [], keywords: [] });
const DEVICE = 'Made on your device', FIRST = 'First PDF is free';
const COST = { q: 'Is it free?', a: 'Your first PDF download is free. After that, PadhleBeta Pro gives unlimited downloads on every tool.' };
const SITE = { q: 'Is anything added to my PDF?', a: 'Yes, one small line with our website name, www.padhlebeta.live, near the bottom of the page. It does not cover your work.' };
const SAFE = { q: 'Is my file uploaded anywhere?', a: 'No. The work happens in your browser, on your own phone or laptop. Your file is not sent to us.' };

export const newTools = {
  'scanned-pdf-cleaner': {
    title: 'PDF Shadow Remover: Clean a Scanned PDF Online', short: 'Scanned PDF Cleaner',
    meta: 'Remove shadows and the grey or yellow background from a scanned PDF. Get white paper and clear text, ready to print. Works on phone, no upload.',
    keywords: 'pdf shadow remover, clean scanned pdf, scanned pdf background white, remove shadow from pdf, make scanned pdf clear',
    h1: 'Remove shadows from a scanned PDF', button: 'Clean my PDF',
    lede: 'Phone scan came out grey, yellow or with a hand shadow? This makes the paper white again and keeps the writing dark.',
    facts: ['Shadows and grey paper', FIRST, 'File stays on your device'],
    shell: shell('scanned-pdf-cleaner', 'Scanned PDF Cleaner', [
      { type: 'select', name: 'colour', label: 'Colours', default: 'colour', choices: [{ value: 'colour', label: 'Keep pen colours' }, { value: 'bw', label: 'Black and white' }] },
      { type: 'select', name: 'strength', label: 'Cleaning', default: '2', choices: [{ value: '1', label: 'Light: faint pencil writing' }, { value: '2', label: 'Normal' }, { value: '3', label: 'Strong: dark shadows' }] },
      { type: 'select', name: 'quality', label: 'Print quality', default: '150', advanced: true, choices: [{ value: '110', label: 'Smaller file' }, { value: '150', label: 'Normal' }, { value: '200', label: 'Sharp, bigger file' }] },
    ]),
    howTitle: 'How to clean a scanned PDF',
    steps: ['Choose the scanned PDF from your phone or laptop.', 'Keep Normal cleaning. Pick Strong only if a dark shadow is left.', 'Press Clean my PDF and check the result before you print.'],
    sections: [
      { h: 'Which setting should I use?', table: [['Your scan', 'Best setting'], ['Hand or phone shadow on one side', 'Normal, then Strong if needed'], ['Yellow or grey old paper', 'Normal'], ['Faint pencil notes', 'Light'], ['Only text, for cheap printing', 'Black and white']] },
      { h: 'What it cannot fix', p: ['Cleaning changes the light on the page, not the focus. A blurred photo stays blurred, and a word hidden by a finger cannot come back. In both cases, take the photo again in daylight with the page flat.', 'Every page becomes a picture, so you cannot select its text afterwards. Keep your original file.'] },
      { h: 'Is your PDF black with white writing?', p: ['That is a dark slide, not a shadow, and it needs a different tool. Use Dark to Light for class slides and blackboard notes.'] },
    ],
    faq: [{ q: 'How do I remove a shadow from a PDF on my phone?', a: 'Open this page in your phone browser, choose the PDF, and press Clean my PDF. You do not need an app.' }, { q: 'Will my blue and red pen marks stay?', a: 'Yes, with "Keep pen colours" selected. Black and white removes all colour.' }, { q: 'Why is some light pencil writing gone?', a: 'The cleaning was too strong for it. Try again with Light.' }, SAFE, SITE, COST],
    links: [['/tools/dark-to-light/', 'Turn black slides into white pages'], ['/tools/crop-pdf/', 'Crop extra edges from a PDF'], ['/tools/pages-per-sheet/', 'Print 2 or 4 pages on one sheet']],
  },
  'cbse-blank-answer-sheet-pdf': {
    title: 'CBSE Blank Answer Sheet PDF for Practice (Class 10, 12)', short: 'Blank answer sheet',
    meta: 'Print a blank answer sheet for Class 10 and 12 board practice: cover page, ruled pages, margins and page numbers. Choose 8 to 40 pages, A4 PDF.',
    keywords: 'cbse blank answer sheet pdf, cbse answer sheet format pdf class 10, answer sheet for practice class 12, blank answer sheet pdf',
    h1: 'Blank answer sheet PDF for board practice', button: 'Download answer sheet PDF',
    lede: 'Write your sample papers on sheets that feel like the exam: a cover page, ruled lines, a question number margin and page numbers.',
    facts: ['Class 10 and 12', '8 to 40 pages', FIRST],
    paper: { kind: 'answer', file: 'blank-answer-sheet.pdf', fields: [
      { type: 'select', name: 'cls', label: 'Class', value: '10', choices: [['10', 'Class 10'], ['12', 'Class 12']] },
      { type: 'select', name: 'pages', label: 'Total pages', value: '16', choices: [['8', '8 pages'], ['16', '16 pages'], ['24', '24 pages'], ['32', '32 pages'], ['40', '40 pages']] },
      { type: 'select', name: 'cover', label: 'Cover page', value: 'yes', more: true, choices: [['yes', 'Yes'], ['no', 'No, only ruled pages']] },
      { type: 'select', name: 'spacing', label: 'Line gap', value: '8', more: true, choices: [['7', '7 mm: small writing'], ['8', '8 mm: normal'], ['10', '10 mm: big writing']] },
    ] },
    howTitle: 'How to use it',
    steps: ['Pick your class and how many pages you need.', 'Download the PDF and print it on A4, on both sides.', 'Staple it, set a 3-hour timer, and write one full sample paper.'],
    sections: [
      { h: 'Is this the official CBSE answer book?', p: ['No. CBSE gives you its own answer book in the exam hall, and its layout can change. This is our own practice sheet, made to help you get used to writing full answers by hand. It has no CBSE logo, barcode or code.'] },
      { h: 'Get more from each practice paper', list: ['Write the question number in the left margin exactly as it is in the paper.', 'Leave a line between two answers, so the checker can see where each one ends.', 'Start a new section on a new page.', 'Do rough work at the back and cross it out.', 'Note your start and end time on the cover, so you can see your speed improve.', 'Ask a teacher or friend to fill in the marks table.'] },
      { h: 'Print it for less', p: ['Sixteen pages printed on both sides use only 8 sheets of paper. For daily practice, print one set without the cover page and photocopy it.'] },
    ],
    faq: [{ q: 'How many pages should I print?', a: 'Start with 16 pages for one paper. If your writing is big, or it is a long theory paper, take 24 or 32.' }, { q: 'Can I use it for other boards?', a: 'Yes. ICSE and state board students can use it for practice too, as it has no board name on it.' }, { q: 'Can I use it for Class 9 and 11?', a: 'Yes. Choose "No, only ruled pages" under More options, and there is no class name anywhere.' }, SITE, COST],
    links: [['/tools/board-percentage-calculator/', 'Work out your board percentage'], ['/tools/exam-countdown-planner/', 'Days left to your board exam'], ['/tools/omr-sheet-pdf/', 'Printable OMR sheet']],
  },
  'omr-sheet-pdf': {
    title: 'OMR Sheet PDF: 100, 180, 200 Questions (NEET, JNV)', short: 'OMR sheet PDF',
    meta: 'Print an OMR sheet with 50, 80, 100, 120, 150, 180 or 200 questions. NEET subject layout, roll number bubbles, 4 or 5 options. A4 PDF for practice.',
    keywords: 'omr sheet pdf, omr sheet 100 questions pdf, omr sheet 180 questions pdf neet, jnv omr sheet pdf, omr sheet 200 questions',
    h1: 'Printable OMR sheet PDF', button: 'Download OMR sheet PDF',
    lede: 'Choose the number of questions, see the sheet, and print it. One A4 page with roll number bubbles.',
    facts: ['50 to 200 questions', 'NEET and JNV', FIRST],
    paper: { kind: 'omr', file: 'omr-sheet.pdf', fields: [
      { type: 'select', name: 'questions', label: 'Questions', value: '180', choices: [['50', '50 questions'], ['80', '80 questions (JNV Class 6)'], ['100', '100 questions'], ['120', '120 questions'], ['150', '150 questions'], ['180', '180 questions (NEET)'], ['200', '200 questions']] },
      { type: 'select', name: 'subjects', label: 'Subject names', value: 'neet', when: 'questions=180', choices: [['neet', 'Physics, Chemistry, Biology'], ['no', 'No subject names']] },
      { type: 'select', name: 'options', label: 'Options per question', value: '4', more: true, choices: [['4', '4 (A to D)'], ['5', '5 (A to E)']] },
      { type: 'select', name: 'colour', label: 'Colour', value: 'pink', more: true, choices: [['pink', 'Pink, like many exam sheets'], ['black', 'Black, best for photocopy']] },
    ] },
    howTitle: 'How to print an OMR sheet',
    steps: ['Choose the number of questions in your test.', 'Check the preview, then download the PDF.', 'Print on A4 at 100% size. Pick black if you will photocopy it.'],
    sections: [
      { h: 'Which sheet for which exam?', table: [['Test', 'Sheet to choose'], ['NEET UG', '180 questions: Physics 45, Chemistry 45, Biology 90'], ['Navodaya (JNV) Class 6', '80 questions'], ['Coaching or school test', '50, 100, 120 or 150 questions'], ['Large mock test', '200 questions']], p: ['Exam patterns can change, so match the number with the latest notice for your exam. This is a practice sheet, not the official one.'] },
      { h: 'Mistakes that cost marks on OMR', list: ['Filling the answer one row above or below after skipping a question.', 'Marking two circles for the same question.', 'Ticking or half filling the circle in place of filling it fully.', 'Keeping all the bubbling for the last five minutes.'] },
      { h: 'Want to check answers on screen?', p: ['Use our online OMR sheet instead. You tap A, B, C or D, and it marks your score from the answer key.'] },
    ],
    faq: [{ q: 'Can a scanner read this sheet?', a: 'It is made for practice and checking by hand. An OMR machine needs a sheet made for that machine.' }, { q: 'Why does NEET use 180 questions here?', a: 'NEET UG 2025 had 180 compulsory questions: 45 Physics, 45 Chemistry and 90 Biology. Check the NTA notice for your year.' }, { q: 'Can I make a sheet with 5 options?', a: 'Yes. Open More options and choose 5 (A to E).' }, SITE, COST],
    links: [['/tools/mcq-omr-sheet/', 'Online OMR sheet with auto checking'], ['/tools/answer-key-calculator/', 'Count your marks from the answer key'], ['/tools/cbse-blank-answer-sheet-pdf/', 'Blank answer sheet for board practice']],
  },
  'pdf-booklet-maker': {
    title: 'PDF Booklet Maker: Print Notes as a Folded Book', short: 'PDF Booklet Maker',
    meta: 'Turn any PDF into a booklet you can print on A4, fold and staple. Pages are put in the right order for you. Works on phone, no upload.',
    keywords: 'pdf booklet maker, print pdf as booklet, booklet print pdf online, pdf booklet converter',
    h1: 'Print your PDF as a booklet', button: 'Make booklet PDF',
    lede: 'Two small pages on each side of an A4 sheet, already in the right order. Print, fold in the middle, staple, and read it like a book.',
    facts: ['Right page order', 'Uses about 1/4 the sheets', FIRST],
    shell: shell('pdf-booklet-maker', 'PDF Booklet Maker', [
      { type: 'select', name: 'side', label: 'Which sides', default: 'all', choices: [{ value: 'all', label: 'Both sides (normal)' }, { value: 'front', label: 'Front sides only' }, { value: 'back', label: 'Back sides only' }] },
      { type: 'select', name: 'flip', label: 'Printer setting for both sides', default: 'short', choices: [{ value: 'short', label: 'Flip on short edge' }, { value: 'long', label: 'Flip on long edge' }] },
      { type: 'number', name: 'margin', label: 'Space around each page (mm)', default: 6, min: 0, max: 20, step: 1, advanced: true },
    ]),
    howTitle: 'How to print a PDF as a booklet',
    steps: ['Choose your PDF and press Make booklet PDF.', 'Print on A4 landscape, on both sides, with "Flip on short edge" selected.', 'Keep the sheets in order, fold them in the middle and staple the fold.'],
    sections: [
      { h: 'How many sheets will it use?', table: [['Your PDF', 'Normal one-side print', 'Booklet'], ['8 pages', '8 sheets', '2 sheets'], ['20 pages', '20 sheets', '5 sheets'], ['40 pages', '40 sheets', '10 sheets'], ['60 pages', '60 sheets', '15 sheets']], p: ['If your page count does not divide by 4, the last few pages stay blank. That is normal.'] },
      { h: 'If your printer prints only one side', p: ['Make two files: first "Front sides only", then "Back sides only". Print the front file, put the paper back in, and print the back file. Printers take paper in different ways, so try it with a 4-page PDF first.'] },
      { h: 'If the back side is upside down', p: ['The printer flipped on the other edge. Change the printer setting, or choose "Flip on long edge" here and make the file again.'] },
      { h: 'Will the text be readable?', p: ['Each page becomes A5, about 70% of A4 size. Typed notes read well. For very small text, or slides with a lot on them, print full size. For a thick chapter, make booklets of about 60 pages each so they fold flat.'] },
    ],
    faq: [{ q: 'Can I tell a print shop to do it?', a: 'Yes. Give them the booklet file and say: A4, both sides, flip on short edge, no scaling.' }, { q: 'Why do the pages look mixed up in the file?', a: 'That is the booklet order. Page 1 sits next to the last page so that everything is right after folding.' }, SAFE, SITE, COST],
    links: [['/tools/pages-per-sheet/', 'Put 2, 4, 6 or 9 pages on one sheet'], ['/tools/dark-to-light/', 'Make black slides white before printing'], ['/tools/add-page-numbers/', 'Add page numbers first']],
  },
  'graph-and-lined-paper-pdf': {
    title: 'A4 Graph Paper and Lined Paper PDF to Print', short: 'Graph and lined paper',
    meta: 'Print A4 graph paper (1 mm or 5 mm), lined paper with margin, dot grid or four-line English paper. Pick the colour and number of pages.',
    keywords: 'graph paper a4 pdf, lined paper a4 pdf, ruled paper with margin pdf, dot grid paper a4 pdf, four line paper pdf',
    h1: 'A4 graph paper and lined paper PDF', button: 'Download paper PDF',
    lede: 'Graph sheet for maths, ruled page for homework, or dots for notes. Pick one, see it, print it.',
    facts: ['True A4 size', 'Up to 100 pages', FIRST],
    paper: { kind: 'paper', file: 'a4-paper.pdf', fields: [
      { type: 'select', name: 'type', label: 'Paper', value: 'graph1', choices: [['graph1', 'Graph paper, 1 mm'], ['graph5', 'Graph paper, 5 mm squares'], ['margin', 'Lined paper with margin'], ['lined', 'Lined paper, no margin'], ['four', 'Four-line English paper'], ['dot', 'Dot grid, 5 mm']] },
      { type: 'select', name: 'colour', label: 'Line colour', value: 'blue', choices: [['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['grey', 'Grey']] },
      { type: 'select', name: 'pages', label: 'Pages', value: '1', more: true, choices: [['1', '1 page'], ['5', '5 pages'], ['10', '10 pages'], ['25', '25 pages'], ['50', '50 pages'], ['100', '100 pages']] },
      { type: 'select', name: 'spacing', label: 'Line gap', value: '8', more: true, when: 'type=margin,lined', choices: [['6', '6 mm'], ['7', '7 mm'], ['8', '8 mm'], ['10', '10 mm']] },
    ] },
    howTitle: 'How to print it at the right size',
    steps: ['Pick the paper and the line colour.', 'Download the PDF and open Print.', 'Set paper to A4 and scale to 100% or Actual size. "Fit to page" makes the squares smaller.'],
    sections: [
      { h: 'Which paper do I need?', table: [['Use', 'Paper'], ['Maths and physics graphs', 'Graph paper, 1 mm'], ['Rough graphs and tables', 'Graph paper, 5 mm squares'], ['Homework and answers', 'Lined paper with margin'], ['Handwriting practice', 'Four-line English paper'], ['Diagrams and neat notes', 'Dot grid, 5 mm']] },
      { h: 'Check the scale', p: ['On the 1 mm graph sheet, a thicker line comes every 1 cm. Put a ruler on the print: ten big squares should measure 10 cm. If not, your printer has scaled the page.'] },
    ],
    faq: [{ q: 'Can I use this graph in my exam?', a: 'Use the graph sheet your school or board gives you. This one is for practice, homework and project files.' }, { q: 'How big is the graph area?', a: 'It is 19 cm by 27 cm on an A4 page, with a white edge so home printers do not cut it.' }, { q: 'Will light lines photocopy well?', a: 'Grey and blue lines may fade in a photocopy. Print every page if you need clear lines.' }, SITE, COST],
    links: [['/tools/cbse-blank-answer-sheet-pdf/', 'Blank answer sheet for board practice'], ['/tools/assignment-front-page-maker/', 'Front page for your project file'], ['/tools/pdf-booklet-maker/', 'Print pages as a small booklet']],
  },
  'assignment-front-page-maker': {
    title: 'Front Page Maker for Assignment, Project, Practical File', short: 'Front page maker',
    meta: 'Make a neat front page for your assignment, project or practical file. Type your name, subject and school, choose a design, and print the A4 PDF.',
    keywords: 'assignment front page, practical file front page, project front page design, front page of assignment for college',
    h1: 'Assignment and practical file front page maker', button: 'Download front page PDF',
    lede: 'Type your details, pick a simple design, and print. Leave a box empty if you want to write it by hand.',
    facts: ['Hindi names work too', DEVICE, FIRST],
    paper: { kind: 'front', file: 'front-page.pdf', fields: [
      { type: 'select', name: 'kind', label: 'Front page for', value: 'Assignment', choices: [['Assignment', 'Assignment'], ['Practical File', 'Practical file'], ['Project File', 'Project file'], ['Holiday Homework', 'Holiday homework'], ['Lab Record', 'Lab record']] },
      { type: 'select', name: 'design', label: 'Design', value: 'double', choices: [['double', 'Double border'], ['corners', 'Corners'], ['lines', 'Side bars']] },
      { type: 'text', name: 'subject', label: 'Subject', placeholder: 'Physics' },
      { type: 'text', name: 'name', label: 'Your name', placeholder: 'Full name' },
      { type: 'text', name: 'cls', label: 'Class / section', placeholder: '12 A' },
      { type: 'text', name: 'school', label: 'School or college', placeholder: 'School name' },
      { type: 'text', name: 'roll', label: 'Roll number', placeholder: '24', more: true },
      { type: 'text', name: 'topic', label: 'Topic', placeholder: 'Ray optics', more: true },
      { type: 'text', name: 'teacher', label: 'Teacher', placeholder: 'Teacher name', more: true },
      { type: 'text', name: 'session', label: 'Session', placeholder: '2026-27', more: true },
      { type: 'text', name: 'date', label: 'Date', placeholder: 'Leave empty to write by hand', more: true },
      { type: 'select', name: 'colour', label: 'Colour', value: 'blue', more: true, choices: [['blue', 'Blue'], ['maroon', 'Maroon'], ['green', 'Green'], ['black', 'Black: cheapest print']] },
    ] },
    howTitle: 'How to make a front page',
    steps: ['Choose assignment, practical file or project.', 'Type your details and watch the preview change.', 'Download the PDF and print it on A4 or thicker paper.'],
    sections: [
      { h: 'What to write on the front page', list: ['School or college name', 'Assignment, project or practical file', 'Subject, and the topic if there is only one', 'Your name, class and roll number', 'Teacher name and date of submission'], p: ['Some schools give a fixed format. If yours does, follow it.'] },
      { h: 'Assignment, project or practical file?', table: [['Type', 'What to add'], ['Assignment', 'Topic and date'], ['Project file', 'Topic, session and teacher'], ['Practical file', 'Subject, roll number and session'], ['Holiday homework', 'Class and subject']] },
      { h: 'Make it part of one PDF', p: ['Submitting online? Download the front page, then use our Merge tool to put it before your assignment pages.'] },
    ],
    faq: [{ q: 'Can I type my name in Hindi?', a: 'Yes. Type in Hindi or any language your phone can show, and it will appear on the page.' }, { q: 'Can I add my school logo?', a: 'Not yet. Leave space and paste a printed logo, or ask your school for its own format.' }, { q: 'Are my details saved?', a: 'No. The page is made on your device, and what you type is not sent to us.' }, SITE, COST],
    links: [['/tools/merge/', 'Join the front page with your assignment'], ['/tools/image-to-pdf/', 'Turn photos of your pages into a PDF'], ['/tools/graph-and-lined-paper-pdf/', 'Graph and lined paper to print']],
  },
} satisfies Record<string, NewTool> as Record<string, NewTool>;
