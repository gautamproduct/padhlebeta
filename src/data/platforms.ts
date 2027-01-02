/**
 * Programmatic "How to print <platform> notes" landing pages (/print/<slug>/).
 *
 * Each entry carries its own intro, material list, settings and FAQ so pages
 * are genuinely different — thin templated copies get treated as doorway
 * pages. Keep claims general: we describe the *kind* of PDF students get,
 * never internal details of a platform we cannot verify.
 */

export type Platform = {
  slug: string;
  /** Short brand name used in headings: "PW", "Unacademy". */
  name: string;
  /** Full name for first mention and schema. */
  fullName: string;
  /** Other ways students search for it. */
  aliases: readonly string[];
  exams: readonly string[];
  intro: string;
  /** What students typically print from this platform. */
  materials: readonly { title: string; note: string }[];
  /** Recommended ToolShell defaults for this platform's PDFs. */
  defaults: { perSheet: '1' | '2' | '4' | '6'; grayscale: boolean };
  settingsWhy: string;
  tips: readonly string[];
  faq: readonly { q: string; a: string }[];
  /** The company, when `fullName` also names a class ("Next Toppers Class 10"). Defaults to fullName. */
  owner?: string;
  /** Reuse another page's before/after image (slug). Defaults to this slug. */
  imageSlug?: string;
  /** Optional SERP title override (≤ 60 chars) matching how students actually search. */
  seoTitle?: string;
  /** Optional meta description override (≤ 158 chars). */
  seoDescription?: string;
  /**
   * Optional answer block for searchers who want something other than printing
   * (e.g. "class 9 books pdf"): an honest pointer to where it officially lives,
   * plus free alternatives on this site. Never link to pirated copies.
   */
  lookingFor?: { h2: string; body: readonly string[]; links: readonly { label: string; href: string }[] };
};

export const platforms: readonly Platform[] = [
  {
    slug: 'physics-wallah-notes',
    seoTitle: 'PW Notes Printable PDF – Convert Black to White (Free)',
    name: 'PW',
    fullName: 'Physics Wallah (PW)',
    aliases: ['Physics Wallah', 'PW', 'PW app', 'Arjuna', 'Lakshya', 'Yakeen', 'Prayas'],
    exams: ['JEE Main', 'JEE Advanced', 'NEET', 'Class 11', 'Class 12'],
    intro:
      'PW class notes are usually exported straight from the teacher’s dark digital board: white and coloured handwriting on a black page. They are brilliant on a phone and painful to print — every page is almost solid black. Converting them first turns a cartridge-killing PDF into clean black-on-white notes.',
    materials: [
      { title: 'Class notes (board PDFs)', note: 'Dark background — convert before printing. This is where the biggest saving is.' },
      { title: 'DPPs (daily practice problems)', note: 'Usually already white. Auto mode leaves them untouched, so you can run mixed PDFs safely.' },
      { title: 'Module / sheet PDFs', note: 'Typically print-ready. Use Pages per Sheet to fit 2 pages on one A4 side for revision.' },
    ],
    defaults: { perSheet: '2', grayscale: false },
    settingsWhy:
      'Board notes are landscape and use large handwriting, so 2 per sheet stays very readable and halves your paper. Colour is kept because teachers use coloured pens to separate concepts — switch on black & white if your printer is mono.',
    tips: [
      'Download the lecture PDF from the PW app or website first — this tool works on the PDF file, not inside the app.',
      'Batch a whole chapter: merge all class-note PDFs of one chapter, then convert once.',
      'For formula revision, extract just the summary pages and print them 4 per sheet.',
    ],
    faq: [
      {
        q: 'How do I print PW notes in white background?',
        a: 'Download the PW class-notes PDF, drop it into the converter on this page and tap Download PDF. The black board pages become white with dark handwriting. Print the new PDF — it uses far less ink.',
      },
      {
        q: 'How do I print PW notes without wasting ink?',
        a: 'Download the class-notes PDF, choose it in the converter on this page and tap Download PDF. Dark board pages become white with dark handwriting, and the new PDF downloads automatically. Print that file instead of the original.',
      },
      {
        q: 'Will the coloured handwriting still be visible?',
        a: 'Yes. Inversion keeps colours distinct — they shift to their opposite shade, so different pen colours stay different. If you want pure black text, tick “Black & white output”.',
      },
      {
        q: 'Does this work for Arjuna, Lakshya, Yakeen and Prayas batch notes?',
        a: 'Yes. It works on any PDF, whatever the batch. Padhle Beta is not affiliated with Physics Wallah — it simply converts PDFs you already have.',
      },
    ],
  },
  {
    slug: 'unacademy-notes',
    name: 'Unacademy',
    fullName: 'Unacademy',
    aliases: ['Unacademy', 'Unacademy Plus', 'Unacademy Iconic', 'Unacademy class notes'],
    exams: ['JEE', 'NEET', 'UPSC', 'Class 11', 'Class 12'],
    intro:
      'Unacademy educators often teach on dark-themed slides, and the downloadable class notes keep that dark look. With dozens of classes per course, printing them as-is gets expensive fast. Convert them to light pages first and print exactly the same content for a fraction of the ink.',
    materials: [
      { title: 'Class notes / slides', note: 'Often dark — convert first.' },
      { title: 'Practice sets and PYQ PDFs', note: 'Usually white already; Auto mode skips them.' },
      { title: 'Handwritten educator notes', note: 'Convert, then print 2 per sheet — handwriting stays legible.' },
    ],
    defaults: { perSheet: '2', grayscale: false },
    settingsWhy:
      'Slides are 16:9 with big fonts, so two fit comfortably on one A4 page. Keep colour on if your educator colour-codes diagrams.',
    tips: [
      'Rename each download with the class number before merging, so your merged file stays in order.',
      'Delete intro and “subscribe” slides with Organise PDF before printing.',
      'For UPSC notes that are mostly text, 4 per sheet is still readable.',
    ],
    faq: [
      {
        q: 'How do I convert Unacademy dark slides to white for printing?',
        a: 'Download the class notes PDF, choose it in the converter on this page and tap Download PDF. You get a light version ready to print in a few seconds.',
      },
      {
        q: 'Can I convert many Unacademy classes at once?',
        a: 'Merge them into one PDF with the Merge tool first, then convert the merged file in one go.',
      },
      {
        q: 'Is this an official Unacademy tool?',
        a: 'No. Padhle Beta is independent and not affiliated with Unacademy. It only converts PDFs you already have on your device.',
      },
    ],
  },
  {
    slug: 'vedantu-notes',
    name: 'Vedantu',
    fullName: 'Vedantu',
    aliases: ['Vedantu', 'Vedantu class notes', 'Vedantu slides'],
    exams: ['JEE', 'NEET', 'CBSE Class 9–12', 'Olympiads'],
    intro:
      'Vedantu live-class slides are designed for screens, and many exported PDFs keep dark or heavily coloured backgrounds. Converting them to white pages keeps every diagram and equation while cutting the ink bill dramatically.',
    materials: [
      { title: 'Live class slides', note: 'Convert dark slides; Auto mode leaves white pages alone.' },
      { title: 'Chapter notes', note: 'Often colourful — try Grayscale PDF if you print in black only.' },
      { title: 'Worksheets', note: 'Usually print-ready as-is.' },
    ],
    defaults: { perSheet: '2', grayscale: false },
    settingsWhy:
      'Two slides per sheet is the sweet spot for readability. If slides have coloured panels rather than black backgrounds, run Grayscale PDF instead to stop colour-ink use.',
    tips: [
      'School-level (CBSE) slides often have large fonts — try 4 per sheet.',
      'Add page numbers after converting so loose printed pages stay in order.',
    ],
    faq: [
      {
        q: 'How do I print Vedantu notes cheaply?',
        a: 'Convert dark slides to light with the tool on this page, then print 2 slides per sheet. For colourful but not dark slides, use Grayscale PDF so only black ink is used.',
      },
      {
        q: 'Are my Vedantu PDFs uploaded?',
        a: 'No. Everything happens in your browser. Padhle Beta is not affiliated with Vedantu.',
      },
    ],
  },
  {
    slug: 'allen-notes',
    name: 'ALLEN',
    fullName: 'ALLEN (ALLEN Online / Digital)',
    aliases: ['Allen', 'Allen Digital', 'Allen Online', 'Allen Kota notes'],
    exams: ['JEE Main', 'JEE Advanced', 'NEET', 'Pre-foundation'],
    intro:
      'ALLEN’s printed modules are famous, but online lecture notes and class PDFs are a different story — many come from dark-themed boards and slides. Converting them lets you add them to your module binder without draining a cartridge.',
    materials: [
      { title: 'Online lecture notes', note: 'Convert dark pages before printing.' },
      { title: 'Test papers and solutions', note: 'Usually white. Crop PDF can trim wide margins so text prints bigger.' },
      { title: 'Revision PDFs', note: 'Print 4 per sheet for quick flip-through revision.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy:
      'Black & white output keeps notes consistent with the printed modules and uses only black toner. Two per sheet keeps board writing large.',
    tips: [
      'Punch-hole margin: set Crop to 0 and Pages per Sheet margin to 12 mm so nothing gets punched through.',
      'Use Split PDF to break a long revision PDF into subject files.',
    ],
    faq: [
      {
        q: 'Can I convert ALLEN online class notes to white background?',
        a: 'Yes — choose the PDF in the converter above and tap Download PDF. Padhle Beta is independent and not affiliated with ALLEN.',
      },
      {
        q: 'Should I print ALLEN test papers with this?',
        a: 'Test papers are usually already white, so you do not need Dark → Light. Try Crop PDF to remove margins, or Pages per Sheet to save paper on solutions.',
      },
    ],
  },
  {
    slug: 'aakash-notes',
    name: 'Aakash',
    fullName: 'Aakash (Aakash Digital)',
    aliases: ['Aakash', 'Aakash Digital', 'Aakash iTutor', 'Aakash BYJU’S'],
    exams: ['NEET', 'JEE', 'Foundation'],
    intro:
      'NEET aspirants at Aakash often combine printed study material with digital lecture PDFs. The digital ones frequently use dark slides — great for a tablet, wasteful on paper. Convert them first and your biology diagrams print crisp on white.',
    materials: [
      { title: 'Digital lecture slides', note: 'Convert first — Auto mode detects dark pages.' },
      { title: 'Biology diagrams', note: 'Use High quality so fine labels stay sharp.' },
      { title: 'Practice PDFs', note: 'Usually print-ready.' },
    ],
    defaults: { perSheet: '1', grayscale: false },
    settingsWhy:
      'Biology diagrams have small labels, so one slide per sheet at standard or high quality is safest. Use 2 per sheet for Physics and Chemistry slides.',
    tips: ['Merge a unit (e.g. Human Physiology) into one file before converting.', 'Print diagrams single-sided so you can annotate the back.'],
    faq: [
      {
        q: 'How do I print Aakash digital notes for NEET?',
        a: 'Convert the dark lecture PDF on this page, then print. For diagram-heavy biology, keep 1 per sheet and choose High quality.',
      },
      {
        q: 'Is Padhle Beta connected to Aakash?',
        a: 'No. It is an independent free tool that works on any PDF you already have.',
      },
    ],
  },
  {
    slug: 'byjus-notes',
    name: 'BYJU’S',
    fullName: 'BYJU’S',
    aliases: ['Byjus', 'BYJU’S', 'Byju notes'],
    exams: ['CBSE', 'ICSE', 'JEE', 'NEET', 'Class 6–12'],
    intro:
      'BYJU’S learning material mixes colourful illustrated pages with dark video-style slides. Most of the ink goes on backgrounds rather than content. Convert dark pages to white, or strip colour completely, before you print.',
    materials: [
      { title: 'Dark slides and screenshots', note: 'Use Dark → Light.' },
      { title: 'Colourful illustrated notes', note: 'Use Grayscale PDF to stop colour-ink use.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'School-level material has large text and diagrams, so 2 per sheet in black & white is readable and cheap.',
    tips: ['Screenshots from a tablet? Use Image to PDF first, then convert.'],
    faq: [
      {
        q: 'How do I print BYJU’S notes in black and white?',
        a: 'Use the converter on this page with “Black & white output” ticked. For pages that are colourful but not dark, use Grayscale PDF instead.',
      },
      { q: 'Is this an official BYJU’S tool?', a: 'No — Padhle Beta is independent and free.' },
    ],
  },
  {
    slug: 'motion-notes',
    name: 'Motion',
    fullName: 'Motion Education',
    aliases: ['Motion', 'Motion Kota', 'Motion Education notes'],
    exams: ['JEE', 'NEET'],
    intro:
      'Motion’s online classes produce long lecture PDFs, often with dark board backgrounds. A single chapter can run to a hundred pages — convert and print them multiple-per-sheet and a whole chapter fits in a slim booklet.',
    materials: [
      { title: 'Lecture board notes', note: 'Convert first; 2 per sheet recommended.' },
      { title: 'Sheets and DPPs', note: 'Usually white — print directly or 2 per sheet.' },
    ],
    defaults: { perSheet: '2', grayscale: false },
    settingsWhy: 'Board notes are landscape; two per portrait A4 page keeps them large.',
    tips: ['Add page numbers after converting to keep a 100-page chapter in order.'],
    faq: [
      {
        q: 'How do I print Motion lecture notes?',
        a: 'Convert the PDF on this page (2 per sheet is pre-selected) and print the result. Padhle Beta is not affiliated with Motion Education.',
      },
    ],
  },
  {
    slug: 'competishun-notes',
    name: 'Competishun',
    fullName: 'Competishun',
    aliases: ['Competishun', 'Competishun notes'],
    exams: ['JEE Main', 'JEE Advanced'],
    intro:
      'Competishun’s JEE lectures lean heavily on handwritten problem-solving on a dark board. Printing those notes as-is is expensive; inverted, they read like a clean handwritten notebook.',
    materials: [
      { title: 'Lecture notes', note: 'Convert — dark board pages.' },
      { title: 'Problem sheets', note: 'Usually white; use Extract Pages to print just the ones you are stuck on.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Handwritten maths is monochrome in spirit — black & white output keeps it crisp and saves colour ink.',
    tips: ['Convert only the solved-example pages you want by extracting them first.'],
    faq: [
      {
        q: 'Can I print Competishun notes with a white background?',
        a: 'Yes. Choose the PDF above and tap Download PDF. Padhle Beta is independent of Competishun.',
      },
    ],
  },
  {
    slug: 'esaral-notes',
    name: 'eSaral',
    fullName: 'eSaral',
    aliases: ['eSaral', 'esaral notes'],
    exams: ['JEE', 'NEET'],
    intro:
      'eSaral notes and lecture PDFs are popular for quick revision. If yours came from dark-theme lectures, convert before printing so the revision notes you carry around are light and easy to annotate.',
    materials: [
      { title: 'Revision notes', note: 'Print 4 per sheet for pocket revision.' },
      { title: 'Lecture PDFs', note: 'Convert dark pages first.' },
    ],
    defaults: { perSheet: '4', grayscale: false },
    settingsWhy: 'Revision notes are dense summaries — 4 per sheet gives a compact booklet you can carry.',
    tips: ['If 4 per sheet feels small, try 2 per sheet with Crop PDF to remove margins.'],
    faq: [
      {
        q: 'How do I print eSaral notes cheaply?',
        a: 'Convert them on this page with 4 per sheet selected. Padhle Beta is not affiliated with eSaral.',
      },
    ],
  },
  {
    slug: 'apni-kaksha-notes',
    name: 'Apni Kaksha',
    fullName: 'Apni Kaksha',
    aliases: ['Apni Kaksha', 'Apni Kaksha notes'],
    exams: ['JEE', 'Class 11', 'Class 12', 'Coding'],
    intro:
      'Apni Kaksha’s free YouTube lectures come with shared notes PDFs, many written on a dark board. Printing them for free-course learners should not cost more than the course did — convert them first.',
    materials: [
      { title: 'Lecture notes PDFs', note: 'Convert dark pages first.' },
      { title: 'Coding notes with dark code screenshots', note: 'Dark → Light makes code readable on paper.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Two per sheet, black & white: the cheapest readable combination for handwritten lecture notes.',
    tips: ['Merge a full playlist’s notes into one PDF before converting.'],
    faq: [
      {
        q: 'How do I print Apni Kaksha notes?',
        a: 'Download the notes PDF, choose it on this page and tap Download PDF. Padhle Beta is independent.',
      },
    ],
  },
  {
    slug: 'next-toppers-notes',
    // Search Console (Dec 2026): most impressions are "next toppers class 9 books pdf",
    // "class 9 sample paper pdf" and "notes class 10 pdf", so the title names Class 9 & 10.
    seoTitle: 'Next Toppers Class 9 Books PDF, Notes & Sample Papers – Print White Free',
    seoDescription:
      'Next Toppers Class 9 books, notes, sample paper and 36 days challenge PDFs: where to get them officially, and how to print them white on A4 with 60% less ink.',
    lookingFor: {
      h2: 'Looking for Next Toppers Class 9 or 10 books, notes or sample papers?',
      body: [
        'Next Toppers notes, books and sample papers come from Next Toppers itself — through their app, website or official channels. Padhle Beta does not host or share their material, and copies on random sites are often outdated or incomplete.',
        'In most coaching apps, lecture notes sit inside each lecture (look for a Notes, PDF or Attachments tab) and books or sample papers are in the batch or store section. Once the PDF is on your phone or laptop, open it in the converter at the top of this page to print it in white.',
        'Need a free, official textbook alongside it? NCERT books are what Class 9 and 10 board papers are written from, and every chapter is free below.',
      ],
      links: [
        { label: 'NCERT Class 9 books PDF (all subjects)', href: '/ncert-pdf/class-9/' },
        { label: 'NCERT Class 10 books PDF (all subjects)', href: '/ncert-pdf/class-10/' },
        { label: 'Blank answer sheet to practise sample papers', href: '/tools/cbse-blank-answer-sheet-pdf/' },
        { label: 'Study timetable maker for a day-wise plan', href: '/tools/study-timetable-maker/' },
      ],
    },
    name: 'Next Toppers',
    fullName: 'Next Toppers',
    aliases: ['Next Toppers', 'Class 10 notes', 'Class 9 notes'],
    exams: ['Class 9', 'Class 10', 'CBSE Boards'],
    intro:
      'Next Toppers notes help Class 9 and 10 students prepare for boards, and a lot of them are dark-board PDFs. Parents printing these at home or at the local Xerox shop can save a lot by converting first.',
    materials: [
      { title: 'Chapter notes', note: 'Convert dark pages, 2 per sheet.' },
      { title: 'One-shot revision notes', note: 'Great at 4 per sheet before exams.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Xerox shops usually charge less for black & white prints — convert to B&W before you go.',
    tips: ['Taking notes to a print shop? Compress the converted PDF so it sends easily on WhatsApp.'],
    faq: [
      {
        q: 'How do I print Class 10 notes cheaply?',
        a: 'Convert dark PDFs to light black & white on this page and print 2 per sheet. Padhle Beta is not affiliated with Next Toppers.',
      },
      {
        q: 'Where can I get Next Toppers Class 9 books PDF?',
        a: 'From Next Toppers’ own app, website or official channels — they publish their books and notes. Padhle Beta does not host them. For a free official textbook, NCERT Class 9 books are available chapter-wise on this site.',
      },
      {
        q: 'Where can I get the Next Toppers Class 9 36 days challenge book PDF?',
        a: 'Look in the official Next Toppers app, website or channels. Padhle Beta does not host or share the book. If you already have the PDF, open it in the converter on this page to turn dark pages white, then print 2 pages per sheet to save paper.',
      },
      {
        q: 'How do I get notes from the Next Toppers app?',
        a: 'Open the batch, then the lecture — notes are usually attached to the lecture as a PDF (Notes or Attachments). Download it, then open it on this page to turn dark pages white before printing.',
      },
      {
        q: 'How do I print a Next Toppers sample paper PDF?',
        a: 'Sample papers are usually already white, so print them as they are at 1 per sheet for exam practice. If a paper or its solutions have a dark background, convert them here first.',
      },
    ],
  },
  {
    slug: 'mathongo-notes',
    name: 'MathonGo',
    fullName: 'MathonGo',
    aliases: ['MathonGo', 'Mathongo notes', 'Mathongo PYQ'],
    exams: ['JEE Main', 'JEE Advanced'],
    intro:
      'MathonGo is known for JEE question banks and chapter-wise PYQs. Lecture PDFs and dark-mode screenshots from the app still need converting before you print — question banks usually do not.',
    materials: [
      { title: 'Chapter-wise PYQ PDFs', note: 'Usually white — use Pages per Sheet and Crop to save paper.' },
      { title: 'Lecture notes / dark screenshots', note: 'Convert with Dark → Light.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Question banks are text-dense; 2 per sheet keeps them solvable on paper.',
    tips: ['Extract only unattempted questions and print them as a custom practice sheet.'],
    faq: [
      {
        q: 'Can I print MathonGo PYQs in less paper?',
        a: 'Yes — use Pages per Sheet (2 per sheet) and Crop PDF to trim margins. Padhle Beta is independent of MathonGo.',
      },
    ],
  },
  {
    slug: 'resonance-notes',
    name: 'Resonance',
    fullName: 'Resonance Eduventures',
    aliases: ['Resonance', 'Resonance Kota', 'Reso notes', 'Resonance DLP'],
    exams: ['JEE Main', 'JEE Advanced', 'NEET'],
    intro:
      'Resonance students juggle classroom booklets, DLP modules and online lecture PDFs. The scanned and recorded material is where dark pages creep in: board screenshots and night-mode exports that eat a cartridge in a few chapters. Convert those and keep the printed modules as they are.',
    materials: [
      { title: 'Online lecture PDFs', note: 'Convert: dark board backgrounds, 2 per sheet.' },
      { title: 'Scanned module pages', note: 'Use Black & white to clean up grey scan shadows.' },
      { title: 'Exercise sheets', note: 'Usually already white: print directly or 4 per sheet for revision.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Scans and board screenshots print cleanest in black & white; two per page keeps formulae readable.',
    tips: ['Print the exercise answer key 4 per sheet as a slim checking booklet.', 'Number pages after converting so a mixed module stays in order.'],
    faq: [
      { q: 'How do I print Resonance DLP or lecture PDFs on white paper?', a: 'Choose the PDF in the converter above, keep 2 per sheet and black & white, and download. Everything runs in your browser. Padhle Beta is not affiliated with Resonance.' },
      { q: 'Will the scanned pages look better?', a: 'Usually yes: black & white output removes most of the grey background from phone scans.' },
    ],
  },
  {
    slug: 'fiitjee-notes',
    name: 'FIITJEE',
    fullName: 'FIITJEE',
    aliases: ['FIITJEE', 'FIITJEE notes', 'FIITJEE RSP', 'FIITJEE study material'],
    exams: ['JEE Main', 'JEE Advanced', 'Olympiads'],
    intro:
      'FIITJEE students mostly study from printed packages, so the PDFs they end up printing are the extras: online class slides, doubt-session boards and teacher-shared notes, often dark-themed. Converting those keeps your add-on notes in the same clean white style as the package.',
    materials: [
      { title: 'Online class slides', note: 'Convert: dark slides, 2 per sheet.' },
      { title: 'Doubt-session board photos', note: 'Convert with Black & white for crisp handwriting.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Handwritten board work and slide screenshots stay sharp in black & white at two per page.',
    tips: ['Use Crop to trim the video-player bars from board screenshots before printing.'],
    faq: [
      { q: 'Can I convert FIITJEE online class notes to a white background?', a: 'Yes. Choose the PDF above and download the white version. Nothing is uploaded. Padhle Beta is independent of FIITJEE.' },
    ],
  },
  {
    slug: 'sri-chaitanya-notes',
    name: 'Sri Chaitanya',
    fullName: 'Sri Chaitanya',
    aliases: ['Sri Chaitanya', 'Sri Chaitanya notes', 'Chaitanya material'],
    exams: ['JEE', 'NEET', 'EAMCET'],
    intro:
      'Sri Chaitanya students get a heavy weekly test rhythm, and a lot of revision material arrives as shared PDFs and phone photos. When those come in dark mode or as photos of a board, converting them first makes them cheap to print and easy to read at a hostel desk.',
    materials: [
      { title: 'Shared revision PDFs', note: 'Convert if dark; 2 per sheet.' },
      { title: 'Board and notebook photos', note: 'Black & white output cleans up phone-camera grey.' },
      { title: 'Test papers', note: 'Usually white: print directly.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Most of this material is photos and scans, which print cleanest in black & white.',
    tips: ['Print 4 per sheet for a pocket formula booklet before weekly tests.'],
    faq: [
      { q: 'How do I print Sri Chaitanya notes without a black background?', a: 'Open the PDF in the converter above and download the white A4 version. Padhle Beta is not affiliated with Sri Chaitanya.' },
    ],
  },
  {
    slug: 'narayana-notes',
    name: 'Narayana',
    fullName: 'Narayana',
    aliases: ['Narayana', 'Narayana notes', 'Narayana IIT academy material'],
    exams: ['JEE', 'NEET'],
    intro:
      'Narayana students often study from a mix of printed material and digital notes from online sessions. The digital half is where dark backgrounds show up. Convert it once and the whole chapter prints in the same white, readable style.',
    materials: [
      { title: 'Online session notes', note: 'Convert: 2 per sheet.' },
      { title: 'Formula sheets', note: '4 per sheet makes a pocket revision set.' },
    ],
    defaults: { perSheet: '2', grayscale: false },
    settingsWhy: 'Colour diagrams in biology and chemistry stay useful, so colour stays on by default.',
    tips: ['Turn on Black & white for maths-only chapters to save colour ink.'],
    faq: [
      { q: 'Can I print Narayana PDF notes on white paper?', a: 'Yes. Choose the PDF in the converter above; it turns dark pages white and lays them out on A4. Padhle Beta is independent of Narayana.' },
    ],
  },
  {
    slug: 'adda247-notes',
    name: 'Adda247',
    fullName: 'Adda247',
    aliases: ['Adda247', 'Adda 247 notes', 'Adda247 PDF', 'Bankers Adda notes'],
    exams: ['SSC', 'Banking', 'Railways', 'State PSC'],
    intro:
      'Government-exam aspirants collect a lot of short PDFs: current-affairs capsules, topic notes and class slides. Many are designed for screens, with dark or coloured backgrounds. Converting them before printing turns a month of capsules into a cheap, readable binder.',
    materials: [
      { title: 'Current-affairs capsules', note: '4 per sheet: short facts stay readable.' },
      { title: 'Class slides', note: 'Convert: 2 per sheet.' },
    ],
    defaults: { perSheet: '4', grayscale: true },
    settingsWhy: 'Fact-heavy capsules work well 4 per sheet in black & white, cutting paper by three quarters.',
    tips: ['Merge a month of capsules into one PDF first, then convert once.'],
    faq: [
      { q: 'How do I print Adda247 PDFs cheaply?', a: 'Convert them above at 4 per sheet in black & white. That uses a quarter of the paper and very little ink. Padhle Beta is not affiliated with Adda247.' },
    ],
  },
  {
    slug: 'testbook-notes',
    name: 'Testbook',
    fullName: 'Testbook',
    aliases: ['Testbook', 'Testbook notes', 'Testbook PDF', 'Testbook Pass notes'],
    exams: ['SSC', 'Banking', 'Railways', 'Teaching exams'],
    intro:
      'Testbook learners mostly practise online, but the notes and solution PDFs are what you want on paper for revision. When they come with dark or tinted pages, converting them first keeps a long revision stack affordable.',
    materials: [
      { title: 'Topic notes', note: '2 per sheet for maths and reasoning, 4 for GK.' },
      { title: 'Solution PDFs', note: 'Convert if dark; extract only the questions you got wrong.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Quant and reasoning steps need room, so two per page; black & white keeps it cheap.',
    tips: ['Print only your wrong answers: extract those pages, then convert.'],
    faq: [
      { q: 'Can I print Testbook notes with a white background?', a: 'Yes. Choose the PDF in the converter above and download the white A4 version. Padhle Beta is independent of Testbook.' },
    ],
  },
  {
    slug: 'studyiq-notes',
    name: 'StudyIQ',
    fullName: 'StudyIQ',
    aliases: ['StudyIQ', 'Study IQ notes', 'StudyIQ PDF'],
    exams: ['UPSC', 'State PSC', 'SSC'],
    intro:
      'StudyIQ videos come with handouts and slide PDFs that many aspirants print for revision. Slides made for video are often dark or heavily coloured. Converting them gives you white, annotatable pages that fit an answer-writing routine.',
    materials: [
      { title: 'Video handouts and slides', note: 'Convert: 2 per sheet.' },
      { title: 'Monthly magazines', note: 'Black & white, 2 per sheet.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Two per page leaves margin space for your own notes beside each slide.',
    tips: ['Keep a wider margin in Layout if you annotate by hand.'],
    faq: [
      { q: 'How do I print StudyIQ slides on white paper?', a: 'Choose the PDF in the converter above; dark slides become white A4 pages. Padhle Beta is not affiliated with StudyIQ.' },
    ],
  },
  {
    slug: 'drishti-ias-notes',
    name: 'Drishti IAS',
    fullName: 'Drishti IAS',
    aliases: ['Drishti IAS', 'Drishti notes', 'Drishti IAS PDF', 'दृष्टि आईएएस नोट्स'],
    exams: ['UPSC CSE', 'State PSC'],
    intro:
      'Drishti IAS material is widely read in both Hindi and English, and aspirants print a lot of it: current-affairs compilations, class notes and test discussions. Converting dark or coloured PDFs first keeps a year of current affairs from costing a fortune in ink.',
    materials: [
      { title: 'Current-affairs compilations', note: 'Black & white, 2 per sheet.' },
      { title: 'Class notes', note: 'Convert if dark.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Text-heavy Hindi and English pages stay readable at two per page in black & white.',
    tips: ['Hindi text converts just as cleanly as English: nothing is re-typed, only recoloured.'],
    faq: [
      { q: 'Can I print Drishti IAS PDFs with less ink?', a: 'Yes. Convert them above in black & white at 2 per sheet. Padhle Beta is independent of Drishti IAS.' },
    ],
  },
  {
    slug: 'vision-ias-notes',
    name: 'Vision IAS',
    fullName: 'Vision IAS',
    aliases: ['Vision IAS', 'Vision IAS notes', 'Vision IAS monthly magazine PDF'],
    exams: ['UPSC CSE'],
    intro:
      'UPSC aspirants print monthly current-affairs magazines and test-series papers in bulk. Those PDFs are long and often full of coloured boxes and tinted backgrounds. Black & white conversion trims the ink bill on every month you print.',
    materials: [
      { title: 'Monthly current-affairs magazines', note: 'Black & white, 2 per sheet.' },
      { title: 'Test-series papers', note: 'Print 1 per sheet if you write answers on them.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Coloured boxes and tints use the most ink; black & white keeps them readable for a fraction of the cost.',
    tips: ['Print 1 per sheet for answer-writing practice so you have room to write.'],
    faq: [
      { q: 'How do I print Vision IAS magazines cheaply?', a: 'Convert them above in black & white at 2 per sheet. Padhle Beta is not affiliated with Vision IAS.' },
    ],
  },
  {
    slug: 'careerwill-notes',
    name: 'Careerwill',
    fullName: 'Careerwill',
    aliases: ['Careerwill', 'Career Will notes', 'Careerwill PDF'],
    exams: ['SSC', 'Railways', 'Police', 'Defence'],
    intro:
      'Careerwill classes are long, and their class PDFs and board screenshots pile up fast. Printed as they are, dark boards drain a cartridge. Converted, they read like a clean notebook you can carry to the library.',
    materials: [
      { title: 'Class PDFs', note: 'Convert: 2 per sheet.' },
      { title: 'Board screenshots', note: 'Black & white for clean handwriting.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Board handwriting stays sharpest in black & white at two per page.',
    tips: ['Crop away player bars from screenshots before printing.'],
    faq: [
      { q: 'Can I print Careerwill notes on white paper?', a: 'Yes. Choose the PDF in the converter above and download the white version. Padhle Beta is independent of Careerwill.' },
    ],
  },
  {
    slug: 'utkarsh-notes',
    name: 'Utkarsh',
    fullName: 'Utkarsh Classes',
    aliases: ['Utkarsh', 'Utkarsh Classes notes', 'Utkarsh PDF'],
    exams: ['Rajasthan exams', 'SSC', 'Teaching exams'],
    intro:
      'Utkarsh students preparing for state and central exams collect many Hindi-medium PDFs: GK notes, class slides and current affairs. Converting the dark or colourful ones keeps printing cheap without losing any Hindi text.',
    materials: [
      { title: 'GK and current-affairs PDFs', note: '4 per sheet, black & white.' },
      { title: 'Class slides', note: 'Convert: 2 per sheet.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Hindi text stays crisp at two per page in black & white.',
    tips: ['Switch to 4 per sheet for one-liner GK lists.'],
    faq: [
      { q: 'Does it work for Hindi PDFs?', a: 'Yes. Pages are recoloured, not re-typed, so Hindi text prints exactly as it appears. Padhle Beta is not affiliated with Utkarsh Classes.' },
    ],
  },
  {
    slug: 'rankers-gurukul-notes',
    name: 'Rankers Gurukul',
    fullName: 'Rankers Gurukul',
    aliases: ['Rankers Gurukul', 'Rankers Gurukul notes', 'Rankers Gurukul PDF'],
    exams: ['SSC', 'Banking', 'Railways'],
    intro:
      'Rankers Gurukul maths and reasoning classes produce long PDFs full of worked steps. If they come dark, converting them first gives you printable practice notes where every step is easy to follow.',
    materials: [
      { title: 'Maths and reasoning notes', note: 'Convert: 2 per sheet.' },
      { title: 'Practice sets', note: 'Print 1 per sheet if you solve on paper.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy: 'Worked steps need room; two per page in black & white balances size and paper.',
    tips: ['Print practice sets 1 per sheet to leave space for rough work.'],
    faq: [
      { q: 'How do I print Rankers Gurukul notes with a white background?', a: 'Choose the PDF in the converter above and download the white A4 version. Padhle Beta is independent of Rankers Gurukul.' },
    ],
  },
  {
    slug: 'college-lecture-slides',
    name: 'College lecture slides',
    fullName: 'College & university lecture slides',
    aliases: ['university slides', 'dark PPT', 'dark theme PowerPoint', 'lecture PDF'],
    exams: ['B.Tech', 'MBBS', 'B.Sc', 'University exams'],
    intro:
      'Professors love dark PowerPoint themes. Exported to PDF, a 60-slide deck is 60 almost-black pages. Convert them and print 4 or 6 per sheet — the standard way students turn slide decks into study handouts.',
    materials: [
      { title: 'Dark-theme slide decks', note: 'Convert first.' },
      { title: 'Light slide decks', note: 'Skip conversion — just use Pages per Sheet.' },
    ],
    defaults: { perSheet: '4', grayscale: true },
    settingsWhy: 'Slide decks have large text and lots of white space — 4 per sheet is readable and uses a quarter of the paper.',
    tips: ['Export PPTX to PDF first (File → Save as → PDF), then convert here.'],
    faq: [
      {
        q: 'How do I print dark PowerPoint slides to save ink?',
        a: 'Export the deck to PDF, convert it on this page, and print 4 slides per sheet (pre-selected).',
      },
    ],
  },
  {
    slug: 'code-screenshots',
    name: 'Dark code screenshots',
    fullName: 'Dark-mode code screenshots and IDE exports',
    aliases: ['VS Code screenshots', 'dark mode PDF', 'terminal output', 'coding notes'],
    exams: ['Coding interviews', 'DSA', 'B.Tech labs'],
    intro:
      'Dark-mode code screenshots and IDE exports are unreadable when printed — muddy grey syntax on a black slab. Converting inverts them into light-theme code that prints sharp, ideal for DSA notes and lab records.',
    materials: [
      { title: 'PDF of screenshots', note: 'Convert with Dark → Light.' },
      { title: 'Loose PNG/JPG screenshots', note: 'Open Dark → Light and tap “Choose images”. They become one PDF.' },
    ],
    defaults: { perSheet: '1', grayscale: true },
    settingsWhy: 'Code needs sharp small text — keep 1 per sheet and pick High quality.',
    tips: ['Syntax colours are kept, with bright ones printed darker; tick Black & white for the cleanest print.'],
    faq: [
      {
        q: 'How do I print dark-mode code screenshots?',
        a: 'Open our Dark PDF to White PDF tool, tap “Choose images” and select all the screenshots. They become one white PDF. For the cleanest print, turn on Black & white. If you already have a PDF, convert it on this page.',
      },
    ],
  },
  {
    slug: 'next-toppers-class-10-notes',
    // Search Console, Dec 2026: "next toppers notes class 10 pdf" had 459 impressions at position 6
    // on the Class 9 page. Keep this page strictly Class 10 so the two never compete.
    seoTitle: 'Next Toppers Class 10 Notes PDF – Print in White, Save Ink',
    seoDescription:
      'Next Toppers Class 10 notes PDF: where to find them officially, and how to print dark Science, Maths and SST notes on white A4 before the board exam.',
    name: 'Next Toppers Class 10',
    fullName: 'Next Toppers Class 10',
    owner: 'Next Toppers',
    imageSlug: 'next-toppers-notes',
    aliases: ['Next Toppers notes class 10', 'Next Topper Class 10 notes PDF', 'Class 10 Next Toppers notes'],
    exams: ['Class 10', 'CBSE Boards'],
    intro:
      'Class 10 boards mean a lot of revision on paper: Science diagrams, Maths steps and long SST answers. If your Next Toppers notes have a dark background, turn them white first so every page is easy to read and to write on.',
    lookingFor: {
      h2: 'Where to find Next Toppers Class 10 notes',
      body: [
        'They come from Next Toppers itself, through its app, website or official channels. Open your Class 10 batch and check the lecture or study-material section. What you can download depends on your batch. Padhle Beta does not host or share their notes.',
        'Be careful with “free PDF” copies on random sites and channels. They can be old, incomplete or from another syllabus year.',
        'Revising from the textbook too? The NCERT Class 10 books are free here, chapter by chapter.',
      ],
      links: [
        { label: 'NCERT Class 10 Science PDF', href: '/ncert-pdf/class-10/science/' },
        { label: 'NCERT Class 10 Maths PDF', href: '/ncert-pdf/class-10/maths/' },
        { label: 'NCERT Class 10 Social Science PDF', href: '/ncert-pdf/class-10/social-science/' },
        { label: 'NCERT Class 10 English PDF', href: '/ncert-pdf/class-10/english/' },
      ],
    },
    materials: [
      { title: 'Science notes', note: '1 or 2 per sheet, so ray diagrams and circuits stay clear.' },
      { title: 'Maths notes', note: '2 per sheet. Leave space to redo the steps.' },
      { title: 'SST notes', note: '2 per sheet in black & white. Mostly text, so it stays readable.' },
      { title: 'Last-week revision', note: '4 per sheet for a quick look before the paper.' },
    ],
    defaults: { perSheet: '2', grayscale: true },
    settingsWhy:
      'Two pages per sheet in black & white is readable and halves the paper. For Biology diagrams where colour matters, turn black & white off.',
    tips: [
      'Print one chapter at a time, just before you revise it, instead of the whole year at once.',
      'Punch and file by subject, with the NCERT exercise questions behind each chapter.',
      'Print sample papers 1 per sheet and solve them with a timer.',
    ],
    faq: [
      {
        q: 'How do I print Next Toppers Class 10 notes with a white background?',
        a: 'Choose the Class 10 PDF in the converter above. Dark pages turn white with dark writing, pages that are already white stay as they are, and you download an A4 PDF to print.',
      },
      {
        q: 'Should I print Class 10 notes in colour or black and white?',
        a: 'Black and white is fine for Maths and SST, and is usually cheaper at a print shop. Keep colour only for Science diagrams where the colours carry meaning.',
      },
    ],
  },
];

export function getPlatform(slug: string): Platform | undefined {
  return platforms.find((p) => p.slug === slug);
}
