/**
 * Tool catalogue. Every tool page, the tools index, the footer, the sitemap
 * and the JSON-LD are generated from this list.
 *
 * `seoTitle` / `metaDescription` are written for the SERP (≤60 / ≤155 chars).
 * `name` is the on-page H1.
 */

/** `advanced` options are tucked under "More options" to keep the tool simple. */
export type ToolOption = { advanced?: boolean } & (
  | { type: 'select'; name: string; label: string; default: string; choices: readonly { value: string; label: string }[] }
  | { type: 'text'; name: string; label: string; placeholder?: string; default?: string; hint?: string }
  | { type: 'number'; name: string; label: string; default: number; min?: number; max?: number; step?: number }
  | { type: 'checkbox'; name: string; label: string; default: boolean }
);

export type ToolCategory =
  | 'exam-forms'
  | 'print'
  | 'images'
  | 'calculators'
  | 'organize'
  | 'convert'
  | 'optimize';

export type Tool = {
  slug: string;
  name: string;
  shortName: string;
  seoTitle: string;
  metaDescription: string;
  category: ToolCategory;
  description: string;
  longDescription: string;
  accept: 'pdf' | 'image' | 'none';
  multiple: boolean;
  /** Tool renders its own interactive UI (e.g. page thumbnails) after a file is chosen. */
  customUi?: boolean;
  /** Optional custom OG image path (falls back cleanly to /og/default.png when omitted). */
  ogImage?: string;
  /** Highlighted on homepage & category hubs. */
  featured?: boolean;
  options: readonly ToolOption[];
  benefits: readonly string[];
  faq: readonly { q: string; a: string }[];
  steps: readonly string[];
  keywords: readonly string[];
};

const PAGES_OPTION: ToolOption = {
  type: 'text',
  name: 'pages',
  label: 'Pages (leave empty for all)',
  placeholder: 'e.g. 1-5, 8, 11-13',
};

export const toolCategories: Record<ToolCategory, string> = {
  'exam-forms': 'Exam forms (Photo, Sign & Docs)',
  print: 'Notes & ink saving',
  images: 'Image & passport tools',
  calculators: 'Rank, score & eligibility',
  organize: 'Organise PDF pages',
  convert: 'PDF & image convert',
  optimize: 'Compress & share',
};

export const tools: readonly Tool[] = [
  {
    slug: 'dark-to-light',
    name: 'Dark PDF to White PDF',
    shortName: 'Dark → White',
    seoTitle: 'Dark PDF & PPT to White PDF – Print Notes on A4 (Free)',
    metaDescription:
      'Convert black-background coaching PDFs & PPTs (PW, Unacademy, ALLEN) to white, print-ready A4 notes. Save ink, fit 1–64 slides per sheet. Free, no upload.',
    category: 'print',
    description:
      'Turn black-background lecture slides into white, ink-saving printables. Auto-skips pages that are already light.',
    longDescription:
      'Coaching slides are designed for screens — black background, white text. Printing them as-is drains a cartridge in a few chapters. This tool inverts every dark page to black-on-white, cleans leftover grey haze to pure white, and can fit 2 or 4 slides on one sheet so you use less paper too.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'mode',
        advanced: true,
        label: 'Which pages to invert',
        default: 'auto',
        choices: [
          { value: 'auto', label: 'Auto — only dark pages (recommended)' },
          { value: 'all', label: 'All pages' },
        ],
      },
      {
        type: 'select',
        name: 'paper',
        label: 'Paper size',
        default: 'a4',
        choices: [
          { value: 'a4', label: 'A4 — ready to print' },
          { value: 'original', label: 'Keep original page size' },
        ],
      },
      {
        type: 'select',
        name: 'perSheet',
        label: 'Slides per A4 sheet',
        default: '1',
        choices: [
          { value: '1', label: '1 — one slide per page' },
          { value: '2', label: '2 per sheet — half the paper' },
          { value: '4', label: '4 per sheet — quarter the paper' },
          { value: '6', label: '6 per sheet' },
        ],
      },
      { type: 'checkbox', name: 'grayscale', label: 'Black & white (uses no colour ink)', default: false },
      { type: 'checkbox', name: 'clean', advanced: true, label: 'Clean background (remove grey haze → pure white)', default: true },
      {
        type: 'select',
        name: 'quality',
        advanced: true,
        label: 'Print quality',
        default: '150',
        choices: [
          { value: '110', label: 'Draft — smallest file' },
          { value: '150', label: 'Standard' },
          { value: '220', label: 'High — sharpest text' },
        ],
      },
    ],
    benefits: [
      'Save up to 60% printer ink on every dark page',
      'Output is A4 and print-ready — widescreen slides are fitted and centred automatically',
      'Auto mode leaves already-white pages (covers, questions) untouched',
      '2, 4 or 6 slides per sheet cuts paper cost by up to 83%',
      '“Clean background” removes the grey toner haze other converters leave',
      'Works with screenshots too — JPG, PNG and WebP become one PDF',
      'Runs in your browser — your notes never leave your device',
    ],
    steps: [
      'Choose your dark-background PDF.',
      'Pick how many slides per sheet and whether you want black & white.',
      'Click “Download PDF” — your light, print-ready PDF saves straight away.',
    ],
    faq: [
      {
        q: 'How do I convert a dark PDF to a white background for printing?',
        a: 'Open this page, choose your PDF, keep “Auto” selected and click Download PDF. Every page with a dark background is inverted to black text on white, and the new PDF downloads straight away. It takes a few seconds for a 100-page file.',
      },
      {
        q: 'Will it also invert pages that are already white?',
        a: 'Not in Auto mode. Each page is measured first, and only pages that are mostly dark are inverted. Choose “All pages” if you want every page flipped.',
      },
      {
        q: 'Can I print 4 slides on one page?',
        a: 'Yes. Set “Slides per printed sheet” to 4. The tool lays the converted slides out on A4 in a neat grid, so a 120-slide lecture prints on 30 sheets.',
      },
      {
        q: 'Will diagrams and photos look odd?',
        a: 'Line diagrams, formulas and handwriting invert cleanly. Photographs on a dark slide will look like negatives after inversion — that is expected, and for revision notes it is rarely a problem.',
      },
      {
        q: 'Is my PDF uploaded anywhere?',
        a: 'No. The conversion runs in your browser with PDF.js and pdf-lib. Nothing is uploaded, logged or stored. You can even switch off Wi-Fi after the page loads and it still works.',
      },
      {
        q: 'Is the output text-searchable?',
        a: 'The output is image-based so it prints exactly as it looks. If you need to search the text, keep the original PDF for reading on screen and use this version for printing.',
      },
      {
        q: 'How do I convert multiple screenshots to one PDF?',
        a: 'Tap “Choose images” under the PDF button and select all the screenshots together. They become pages of one PDF, in the order you chose. Pick how many go on a sheet, then download.',
      },
      {
        q: 'How do I change a black image or screenshot to white?',
        a: 'Tap “Choose images” and pick the JPG or PNG. Dark images are detected and turned into white pages with dark writing, and pen colours are kept. White images stay as they are. The result downloads as a PDF.',
      },
      {
        q: 'Screenshot ko PDF kaise banaye?',
        a: '“Choose images” par tap karein, saare screenshots ek saath select karein aur “Download PDF” dabayein. Sab screenshots ek hi PDF me aa jayenge, aur kaale screenshots white ho jayenge.',
      },
      {
        q: 'Can I make PDF notes from YouTube lecture screenshots?',
        a: 'Yes. Take the screenshots yourself while watching, then choose them here. The tool does not download anything from YouTube.',
      },
    ],
    keywords: [
      'dark pdf to light pdf',
      'convert black background pdf to white',
      'invert pdf colors for printing',
      'print dark slides without wasting ink',
      'pdf background white kaise kare',
      'screenshot to pdf',
      'multiple screenshots to one pdf',
      'jpg to pdf white background',
      'black image to white converter',
      'screenshot ko pdf kaise banaye',
      'lecture screenshots to pdf notes',
    ],
  },
  {
    slug: 'pages-per-sheet',
    name: 'Print Multiple Pages per Sheet',
    shortName: 'Pages per Sheet',
    seoTitle: 'Print Multiple PDF Pages per Sheet (2, 4, 6, 9-up) – Free',
    metaDescription:
      'Put 2, 4, 6 or 9 PDF pages on one A4 sheet to cut printing cost. Perfect for lecture slides and revision notes. Free, works in your browser, no upload.',
    category: 'print',
    description: 'Fit 2, 4, 6 or 9 slides on one A4 sheet. Cut your printing bill by up to 89%.',
    longDescription:
      'Lecture slides have huge margins and big fonts, so one slide per sheet wastes most of the paper. This tool arranges several pages on each A4 sheet in reading order, with optional borders, so a 200-slide chapter becomes a slim, flip-able booklet.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'perSheet',
        label: 'Pages per sheet',
        default: '4',
        choices: [
          { value: '2', label: '2 per sheet' },
          { value: '4', label: '4 per sheet' },
          { value: '6', label: '6 per sheet' },
          { value: '9', label: '9 per sheet' },
        ],
      },
      { type: 'checkbox', name: 'border', label: 'Draw a thin border around each page', default: true },
      { type: 'number', name: 'margin', label: 'Sheet margin (mm)', default: 8, min: 0, max: 30, step: 1 },
    ],
    benefits: [
      '4 slides per sheet = 75% less paper, 9 per sheet = 89% less',
      'Automatic portrait / landscape choice for the best fit',
      'Keeps vector text sharp — pages are placed, not screenshotted',
      'Combine with Dark → Light for maximum savings',
    ],
    steps: [
      'Choose your PDF.',
      'Pick 2, 4, 6 or 9 pages per sheet.',
      'Click “Run tool”.',
      'Print the downloaded PDF at 100% scale.',
    ],
    faq: [
      {
        q: 'How do I print 4 pages on one sheet from a PDF?',
        a: 'Choose your PDF here, select “4 per sheet” and run the tool. You get a new PDF where every A4 page holds four of your original pages. Print it normally — no printer settings needed.',
      },
      {
        q: 'Will the text be too small to read?',
        a: 'For typical 16:9 lecture slides, 4 per sheet is very readable. 6 and 9 per sheet are best for formula sheets and quick revision. Text stays vector-sharp, so it does not blur.',
      },
      {
        q: 'Does it work with dark slides?',
        a: 'It does, but you will still use a lot of ink. Run Dark → Light first (it has a built-in slides-per-sheet option), or run this tool on the light version.',
      },
    ],
    keywords: ['print multiple pages per sheet pdf', '4 slides per page pdf', 'pdf n-up online', 'print 2 pages on one sheet'],
  },
  {
    slug: 'grayscale-pdf',
    name: 'Grayscale PDF (Black & White)',
    shortName: 'Grayscale',
    seoTitle: 'Convert PDF to Grayscale / Black & White Online – Free',
    metaDescription:
      'Convert colour PDFs to black & white so your printer uses only black ink. Keeps diagrams readable. Free, no signup, files never leave your device.',
    category: 'print',
    description: 'Strip colour so your printer uses black ink only. Colour cartridges stay untouched.',
    longDescription:
      'Many printers quietly mix colour ink into “black” and drain colour cartridges on every page. Converting to true grayscale first guarantees black-only printing and makes highlighted slides easier to photocopy.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'quality',
        label: 'Quality',
        default: '150',
        choices: [
          { value: '110', label: 'Draft — smallest file' },
          { value: '150', label: 'Standard' },
          { value: '220', label: 'High' },
        ],
      },
      { type: 'checkbox', name: 'clean', label: 'Whiten light backgrounds', default: true },
    ],
    benefits: [
      'Zero colour ink used on printing',
      'Perceptual conversion keeps red/green diagram labels distinguishable',
      'Great before photocopying or Xerox shop prints',
      'Private — processed in your browser',
    ],
    steps: ['Choose your PDF.', 'Pick a quality level.', 'Click “Run tool”.', 'Download the black & white PDF.'],
    faq: [
      {
        q: 'Why convert to grayscale if my printer has a “black & white” setting?',
        a: 'Printer drivers vary: many still use composite colour for dark greys. A true grayscale PDF prints identically on every printer and at every Xerox shop.',
      },
      {
        q: 'Will coloured text become hard to read?',
        a: 'Colours are mapped by perceived brightness, so red and blue text become distinct shades of grey rather than the same tone.',
      },
    ],
    keywords: ['convert pdf to grayscale', 'pdf to black and white online', 'remove color from pdf'],
  },
  {
    slug: 'merge',
    name: 'Merge PDFs',
    shortName: 'Merge',
    seoTitle: 'Merge PDF Online Free – Combine PDF Files, No Upload',
    metaDescription:
      'Combine multiple PDFs into one file in seconds. Drag to reorder, no watermark, no signup, no file limit. Everything runs in your browser.',
    category: 'organize',
    description: 'Combine several PDFs into one document, in the order you choose.',
    longDescription:
      'Stop juggling ten chapter PDFs. Choose them all, arrange the order, and download a single file — ready to print or send.',
    accept: 'pdf',
    multiple: true,
    options: [],
    benefits: [
      'Combine an entire subject’s notes into one file',
      'Files are merged in the order shown — reorder before running',
      'No upload, no signup, no watermarks',
      'Handles large files — tested with 1000+ pages',
    ],
    steps: [
      'Choose two or more PDFs.',
      'Use the arrows to put them in order.',
      'Click “Run tool”.',
      'Download the combined file.',
    ],
    faq: [
      {
        q: 'Is there a limit on how many files I can merge?',
        a: 'No hard limit — it depends on your device. Most phones handle 10+ files of 200 pages each.',
      },
      {
        q: 'Can I reorder pages inside a single PDF?',
        a: 'This tool merges whole files. To rearrange, rotate or delete individual pages, use Organise PDF.',
      },
      {
        q: 'Are my files uploaded to a server?',
        a: 'No. Merging happens in your browser. Nothing leaves your device.',
      },
    ],
    keywords: ['merge pdf online free', 'combine pdf files', 'join pdf'],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    shortName: 'Split',
    seoTitle: 'Split PDF Online Free – By Page Range or Every N Pages',
    metaDescription:
      'Split a big PDF into chapters: by page ranges, every N pages, or one file per page. Downloads as a ZIP. Free, private, no signup.',
    category: 'organize',
    description: 'Break one big PDF into several smaller files — by range, every N pages, or page by page.',
    longDescription:
      'Got a 600-page module? Split it into chapter-sized files so they are easy to share on WhatsApp, print separately, or revise one at a time.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'mode',
        label: 'How to split',
        default: 'ranges',
        choices: [
          { value: 'ranges', label: 'By page ranges (one file per range)' },
          { value: 'every', label: 'Every N pages' },
          { value: 'each', label: 'Every page as its own file' },
        ],
      },
      { type: 'text', name: 'ranges', label: 'Ranges (for “by page ranges”)', placeholder: 'e.g. 1-40, 41-95, 96-130' },
      { type: 'number', name: 'every', label: 'N (for “every N pages”)', default: 10, min: 1, max: 1000, step: 1 },
    ],
    benefits: [
      'Three split modes cover every use case',
      'Multiple outputs come as one ZIP download',
      'Pages are copied losslessly — no quality change',
      'Browser-based and private',
    ],
    steps: ['Choose your PDF.', 'Pick a split mode and enter ranges or N.', 'Click “Run tool”.', 'Download the ZIP of split files.'],
    faq: [
      {
        q: 'How is Split different from Extract Pages?',
        a: 'Extract Pages produces one file containing the pages you pick. Split produces several files at once — for example one per chapter.',
      },
      {
        q: 'Does splitting reduce quality?',
        a: 'No. Pages are copied byte-for-byte from the original.',
      },
    ],
    keywords: ['split pdf online free', 'split pdf by pages', 'divide pdf into chapters'],
  },
  {
    slug: 'extract-pages',
    name: 'Extract Pages from PDF',
    shortName: 'Extract',
    seoTitle: 'Extract Pages from PDF Online Free – Pick Any Pages',
    metaDescription:
      'Pull only the pages you need from a long PDF into a new file. Enter ranges like 1-5, 12, 18-22. Free, lossless, no upload.',
    category: 'organize',
    description: 'Pull out only the pages you need into a new PDF — one chapter, one topic, one formula sheet.',
    longDescription:
      'Got a 600-page PDF but only need pages 142 to 178? Enter the range and get a new PDF with exactly those pages — no re-uploading, no signups.',
    accept: 'pdf',
    multiple: false,
    options: [{ type: 'text', name: 'ranges', label: 'Pages to extract', placeholder: 'e.g. 1-5, 12, 18-22' }],
    benefits: [
      'Pull a single chapter or topic from a large PDF',
      'Ranges like 12-25, 40, 55-60',
      'Browser-based, no upload, no waiting',
      'Preserves original quality',
    ],
    steps: [
      'Choose your PDF.',
      'Enter the pages you want (e.g. 1-5, 12, 18-22).',
      'Click “Run tool”.',
      'Download the new PDF.',
    ],
    faq: [
      {
        q: 'What page range formats are supported?',
        a: 'Comma-separated pages and ranges like “1-5, 10, 15-20”.',
      },
      {
        q: 'Are original pages preserved?',
        a: 'Yes. Pages are copied byte-perfect from the source PDF.',
      },
    ],
    keywords: ['extract pages from pdf', 'pdf page extractor', 'save certain pages of pdf'],
  },
  {
    slug: 'organize-pdf',
    name: 'Organise PDF Pages',
    shortName: 'Organise',
    seoTitle: 'Organise PDF Pages – Reorder, Rotate & Delete Online Free',
    metaDescription:
      'See every page as a thumbnail, drag to reorder, rotate, and delete ad or cover pages before printing. Free, no upload, works on mobile.',
    category: 'organize',
    description: 'Drag pages into order, rotate sideways ones, and delete covers or ad pages — visually.',
    longDescription:
      'Coaching PDFs often start with promo pages and end with ads. See every page as a thumbnail, tap to remove the ones you don’t need, rotate landscape pages, and drag the rest into the order you want.',
    accept: 'pdf',
    multiple: false,
    customUi: true,
    options: [],
    benefits: [
      'Visual thumbnail grid — see what you are keeping',
      'Delete promo, blank or duplicate pages in one tap',
      'Rotate individual pages',
      'Drag and drop to reorder',
    ],
    steps: [
      'Choose your PDF — thumbnails appear.',
      'Drag to reorder; use ⟳ to rotate and ✕ to delete.',
      'Click “Run tool”.',
      'Download the organised PDF.',
    ],
    faq: [
      {
        q: 'Can I undo a deletion?',
        a: 'Yes. Deleted pages are only greyed out until you run the tool — tap ✕ again to restore one.',
      },
      {
        q: 'Does it work on phones?',
        a: 'Yes. On touch screens use the ← → buttons on each thumbnail to move pages.',
      },
    ],
    keywords: ['reorder pdf pages', 'delete pages from pdf', 'organize pdf online free', 'rearrange pdf pages'],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    shortName: 'Rotate',
    seoTitle: 'Rotate PDF Pages Online Free – Permanently Save Rotation',
    metaDescription:
      'Rotate all or selected PDF pages by 90°, 180° or 270° and save the result permanently. Free, instant, no upload, no watermark.',
    category: 'organize',
    description: 'Rotate every page, or just the sideways ones, and save the rotation permanently.',
    longDescription:
      'Scanned notes and phone-captured pages often come in sideways. Rotate the whole PDF or only specific pages and download a file that opens the right way up everywhere.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'angle',
        label: 'Rotate by',
        default: '90',
        choices: [
          { value: '90', label: '90° clockwise' },
          { value: '180', label: '180°' },
          { value: '270', label: '90° anti-clockwise' },
        ],
      },
      PAGES_OPTION,
    ],
    benefits: ['Rotate all pages or a selection', 'Rotation is saved in the file', 'Lossless — nothing is re-encoded', 'Instant, even for huge files'],
    steps: ['Choose your PDF.', 'Pick an angle and (optionally) pages.', 'Click “Run tool”.', 'Download the rotated PDF.'],
    faq: [
      {
        q: 'Will the rotation stick when I share the file?',
        a: 'Yes. The rotation is written into the PDF itself, so it opens correctly in every viewer and on every phone.',
      },
    ],
    keywords: ['rotate pdf online free', 'rotate pdf pages permanently', 'turn pdf sideways'],
  },
  {
    slug: 'crop-pdf',
    name: 'Crop PDF Margins',
    shortName: 'Crop',
    seoTitle: 'Crop PDF Margins Online Free – Trim White Space',
    metaDescription:
      'Trim the margins or watermark strips off PDF pages so content prints bigger. Set top, bottom, left and right in mm. Free and private.',
    category: 'organize',
    description: 'Trim wide margins or header/footer strips so the content prints larger.',
    longDescription:
      'Many coaching PDFs carry thick margins or a branded header and footer strip on every page. Crop them off and the actual notes print bigger and clearer on the same paper.',
    accept: 'pdf',
    multiple: false,
    options: [
      { type: 'number', name: 'top', label: 'Top (mm)', default: 10, min: 0, max: 200, step: 1 },
      { type: 'number', name: 'bottom', label: 'Bottom (mm)', default: 10, min: 0, max: 200, step: 1 },
      { type: 'number', name: 'left', label: 'Left (mm)', default: 10, min: 0, max: 200, step: 1 },
      { type: 'number', name: 'right', label: 'Right (mm)', default: 10, min: 0, max: 200, step: 1 },
      PAGES_OPTION,
    ],
    benefits: ['Content prints larger on the same sheet', 'Remove header/footer strips', 'Lossless — vector text stays sharp', 'Apply to all pages or a selection'],
    steps: ['Choose your PDF.', 'Enter how much to trim from each side.', 'Click “Run tool”.', 'Download the cropped PDF.'],
    faq: [
      {
        q: 'Is the cropped content deleted?',
        a: 'It is hidden via the PDF crop box, which every viewer and printer respects. The file stays lossless.',
      },
    ],
    keywords: ['crop pdf online free', 'remove margins from pdf', 'trim pdf pages'],
  },
  {
    slug: 'add-page-numbers',
    name: 'Add Page Numbers to PDF',
    shortName: 'Page Numbers',
    seoTitle: 'Add Page Numbers to PDF Online Free – No Watermark',
    metaDescription:
      'Add page numbers to any PDF online: pick position, format (1, Page 1, 1 of N) and start number. Works on phone, free, no watermark, no upload.',
    category: 'organize',
    description: 'Stamp page numbers on every page so printed notes stay in order.',
    longDescription:
      'Printed notes get shuffled. Page numbers make them easy to put back in order and easy to reference — “revise pages 40–55 tonight”.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'position',
        label: 'Position',
        default: 'bottom-center',
        choices: [
          { value: 'bottom-center', label: 'Bottom centre' },
          { value: 'bottom-right', label: 'Bottom right' },
          { value: 'bottom-left', label: 'Bottom left' },
          { value: 'top-right', label: 'Top right' },
          { value: 'top-center', label: 'Top centre' },
        ],
      },
      {
        type: 'select',
        name: 'format',
        label: 'Format',
        default: 'n',
        choices: [
          { value: 'n', label: '1' },
          { value: 'page-n', label: 'Page 1' },
          { value: 'n-of-total', label: '1 / 24' },
          { value: 'page-n-of-total', label: 'Page 1 of 24' },
        ],
      },
      { type: 'number', name: 'start', label: 'Start at', default: 1, min: 0, max: 100000, step: 1 },
      { type: 'number', name: 'size', label: 'Font size (pt)', default: 11, min: 6, max: 36, step: 1 },
    ],
    benefits: ['Five positions, four formats', 'Custom starting number', 'Text stays vector-sharp', 'Private and instant'],
    steps: ['Choose your PDF.', 'Pick position, format and start number.', 'Click “Run tool”.', 'Download the numbered PDF.'],
    faq: [
      {
        q: 'Can I start numbering from a number other than 1?',
        a: 'Yes — set “Start at”. Handy when a PDF is part two of a larger module.',
      },
      {
        q: 'How do I add page numbers to a PDF on my phone?',
        a: 'Open this page in Chrome (Android) or Safari (iPhone), choose the PDF from your files, pick a position and tap “Run tool”. The numbered PDF downloads straight to your phone — no app needed.',
      },
      {
        q: 'Can I add page numbers to a PDF without Adobe Acrobat?',
        a: 'Yes. This tool numbers pages right in your browser, for free. No Acrobat, no signup and no watermark on the output.',
      },
      {
        q: 'How do I add “Page 1 of 20” style numbering?',
        a: 'Choose the “Page 1 of 24” format. The total updates to your PDF’s real page count automatically. “1 / 24” is a shorter option.',
      },
      {
        q: 'Is my PDF uploaded anywhere?',
        a: 'No. The numbers are added on your own device, so private files like answer sheets or assignments never leave it.',
      },
    ],
    keywords: ['add page numbers to pdf', 'pdf page numbering online', 'number pdf pages free', 'add page no in pdf', 'page number to pdf online', 'add page numbers to pdf free'],
  },
  {
    slug: 'compress',
    name: 'Compress PDF',
    shortName: 'Compress',
    seoTitle: 'Compress PDF Online Free – Reduce PDF Size for WhatsApp',
    metaDescription:
      'Shrink big coaching PDFs by up to 80% so they send on WhatsApp, email and upload portals. Three strength levels. Free, private, no upload.',
    category: 'optimize',
    description: 'Shrink big PDFs so they send on WhatsApp, email or upload portals.',
    longDescription:
      'Coaching PDFs are often 50 MB+ per subject. Pick a strength: Lossless repacks the file without touching quality, Balanced and Strong re-render image-heavy pages at a lower resolution for big savings.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'level',
        label: 'Compression strength',
        default: 'balanced',
        choices: [
          { value: 'lossless', label: 'Lossless — small saving, text stays selectable' },
          { value: 'balanced', label: 'Balanced — big saving, good quality' },
          { value: 'strong', label: 'Strong — smallest file' },
        ],
      },
    ],
    benefits: [
      'Up to 80% smaller on image-heavy slides',
      'Shows before/after size',
      'Lossless mode keeps text selectable',
      'Browser-based — files stay on your device',
    ],
    steps: ['Choose your PDF.', 'Pick a compression strength.', 'Click “Run tool”.', 'Download the smaller file.'],
    faq: [
      {
        q: 'Which level should I choose?',
        a: 'Try Balanced first. If the file is still too big, use Strong. Use Lossless when you need to keep text selectable or the PDF is mostly text.',
      },
      {
        q: 'Why did my PDF barely shrink?',
        a: 'Text-only PDFs are already small. Balanced and Strong help most on scanned or image-heavy slides.',
      },
      {
        q: 'Can I compress a PDF for an exam application form (under 200 KB)?',
        a: 'For short documents, Strong usually gets well under 200 KB. If not, extract only the pages you need first.',
      },
    ],
    keywords: ['compress pdf online free', 'reduce pdf size', 'pdf size kam kaise kare', 'compress pdf for whatsapp'],
  },
  {
    slug: 'pdf-to-jpg',
    name: 'PDF to JPG',
    shortName: 'PDF → JPG',
    seoTitle: 'PDF to JPG Converter Online Free – High Quality Images',
    metaDescription:
      'Convert every PDF page (or selected pages) to JPG or PNG images. Choose resolution, download as ZIP. Free, no upload, no watermark.',
    category: 'convert',
    description: 'Turn PDF pages into JPG or PNG images — for WhatsApp status, slides or flashcards.',
    longDescription:
      'Need one diagram as an image, or every page as a picture to scroll through on your phone? Convert pages to JPG or PNG at the resolution you choose.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'format',
        label: 'Image format',
        default: 'jpg',
        choices: [
          { value: 'jpg', label: 'JPG — smaller files' },
          { value: 'png', label: 'PNG — lossless' },
        ],
      },
      {
        type: 'select',
        name: 'dpi',
        label: 'Resolution',
        default: '150',
        choices: [
          { value: '100', label: '100 DPI — phone viewing' },
          { value: '150', label: '150 DPI — standard' },
          { value: '220', label: '220 DPI — print quality' },
        ],
      },
      PAGES_OPTION,
    ],
    benefits: ['JPG or PNG', 'Choose your resolution', 'Multiple pages download as one ZIP', 'Private — nothing uploaded'],
    steps: ['Choose your PDF.', 'Pick format, resolution and (optionally) pages.', 'Click “Run tool”.', 'Download the image or ZIP.'],
    faq: [
      {
        q: 'How do I convert only one page of a PDF to JPG?',
        a: 'Type the page number in the “Pages” box, e.g. 7. A single page downloads as an image rather than a ZIP.',
      },
    ],
    keywords: ['pdf to jpg', 'convert pdf to image', 'pdf to png online free'],
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    shortName: 'Image → PDF',
    seoTitle: 'JPG to PDF Converter – Photos of Notes to PDF, Free',
    metaDescription:
      'Turn phone photos of handwritten notes, textbook pages or whiteboards into one clean PDF. JPG and PNG supported. Free, private, no upload.',
    category: 'convert',
    description: 'Combine photos of handwritten notes, textbook pages or whiteboards into one PDF.',
    longDescription:
      'Snap a chapter with your phone, choose the photos, and get one tidy A4 PDF back. Perfect for handwritten notes, textbook pages, or whiteboard captures.',
    accept: 'image',
    multiple: true,
    options: [
      {
        type: 'select',
        name: 'fit',
        label: 'Page size',
        default: 'a4',
        choices: [
          { value: 'a4', label: 'A4 with margins' },
          { value: 'original', label: 'Same as image' },
        ],
      },
    ],
    benefits: [
      'Turn phone photos into clean, shareable notes',
      'Auto-fit each image to A4 with margins',
      'Put images in order before converting',
      'Works offline once loaded',
    ],
    steps: ['Choose your images (JPG, PNG, WebP).', 'Arrange the order.', 'Click “Run tool”.', 'Download the PDF.'],
    faq: [
      {
        q: 'Will my photos be cropped?',
        a: 'No. Each image is fit inside the page with its aspect ratio preserved.',
      },
      {
        q: 'Can I convert iPhone (HEIC) photos?',
        a: 'Safari converts HEIC to JPG automatically when you pick photos. On other browsers, export as JPG first.',
      },
    ],
    keywords: ['image to pdf online free', 'jpg to pdf', 'photo to pdf converter'],
  },
  {
    slug: 'exam-photo-resizer',
    name: 'Exam Photo & Signature Resizer',
    shortName: 'Exam Photo Resizer',
    seoTitle: 'Exam Photo & Signature Resizer – JEE, NEET, UPSC, Boards, SSC, Railways',
    metaDescription:
      'Resize passport photo, signature & thumb impression to exact KB and pixel limits for JEE, NEET, UPSC, Class 10/12 Boards, SSC, Railways (RRB), Banking, GATE, State PSC, CUET, CAT, CLAT & any Indian exam.',
    category: 'exam-forms',
    featured: true,
    description: 'Exact KB & pixel presets for JEE, NEET, UPSC, Boards, SSC, Railways, Banking & any Indian exam form.',
    longDescription:
      'Stop fighting exam portals that reject photos for being 2 KB too big or 5 KB too small. Pick big-exam presets (JEE, NEET, UPSC, Class 10/12 Boards, SSC, RRB Railways, IBPS/SBI, GATE, CUET, State PSC, NDA, CAT, CLAT, CTET, CA) or custom KB & pixel limits for any form.',
    accept: 'image',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'preset',
        label: 'Exam & document preset',
        default: 'upsc-photo',
        choices: [
          { value: 'neet-passport', label: 'JEE / NEET / CUET Passport Photo (10–200 KB)' },
          { value: 'neet-postcard', label: 'NEET 4×6 Postcard Photo (1200×1800 px · 10–200 KB)' },
          { value: 'nta-sign', label: 'JEE / NEET / CUET Signature (4–30 KB)' },
          { value: 'neet-thumb', label: 'NEET Thumb Impression (10–200 KB)' },
          { value: 'upsc-photo', label: 'UPSC Photo (550×550 px · 20–300 KB)' },
          { value: 'upsc-sign', label: 'UPSC Signature (550×350 px · 20–300 KB)' },
          { value: 'boards-photo', label: 'Class 10/12 CBSE / ICSE / State Board Photo (10–100 KB)' },
          { value: 'boards-sign', label: 'Class 10/12 Board Signature (10–50 KB)' },
          { value: 'ssc-photo', label: 'SSC Photo (3.5×4.5 cm · 20–50 KB)' },
          { value: 'ssc-sign', label: 'SSC Signature (4×2 cm · 10–20 KB)' },
          { value: 'rrb-photo', label: 'RRB Railways Photo (35×45 mm · 30–70 KB)' },
          { value: 'rrb-sign', label: 'RRB Railways Signature (30–70 KB)' },
          { value: 'ibps-photo', label: 'IBPS / SBI Photo (200×230 px · 20–50 KB)' },
          { value: 'ibps-sign', label: 'IBPS / SBI Signature (140×60 px · 10–20 KB)' },
          { value: 'ibps-thumb', label: 'IBPS Left Thumb (240×240 px · 20–50 KB)' },
          { value: 'ibps-decl', label: 'IBPS Handwritten Declaration (800×400 px · 50–100 KB)' },
          { value: 'state-psc-photo', label: 'State PSC Photo — UPPSC / BPSC / RPSC / MPSC (20–50 KB)' },
          { value: 'state-psc-sign', label: 'State PSC Signature (10–30 KB)' },
          { value: 'gate-photo', label: 'GATE / JAM Photo (480×640 px · 5–200 KB)' },
          { value: 'gate-sign', label: 'GATE / JAM Signature (560×160 px · 3–100 KB)' },
          { value: 'nda-photo', label: 'NDA / CDS / AFCAT Defence Photo (20–300 KB)' },
          { value: 'nda-sign', label: 'NDA / CDS / AFCAT Signature (20–300 KB)' },
          { value: 'cat-photo', label: 'CAT / XAT / SNAP MBA Photo (20–200 KB)' },
          { value: 'cat-sign', label: 'CAT / MBA Signature (10–80 KB)' },
          { value: 'clat-photo', label: 'CLAT / AILET Law Photo (20–100 KB)' },
          { value: 'clat-sign', label: 'CLAT / AILET Signature (10–50 KB)' },
          { value: 'rbi-photo', label: 'RBI / SEBI / LIC Photo (200×230 px · 20–50 KB)' },
          { value: 'rbi-sign', label: 'RBI / SEBI / LIC Signature (140×60 px · 10–20 KB)' },
          { value: 'ctet-photo', label: 'CTET / UGC NET Teaching Photo (10–100 KB)' },
          { value: 'ctet-sign', label: 'CTET / UGC NET Signature (4–30 KB)' },
          { value: 'ca-photo', label: 'ICAI CA / CS / CMA Photo (20–100 KB)' },
          { value: 'ca-sign', label: 'ICAI CA / CS / CMA Signature (10–50 KB)' },
          { value: 'custom', label: 'Custom width, height & KB (Any other exam)' },
        ],
      },
      {
        type: 'select',
        name: 'fit',
        label: 'Cropping mode',
        default: 'cover',
        choices: [
          { value: 'cover', label: 'Fill & center-crop (best for photos)' },
          { value: 'contain', label: 'Fit entire image with white padding (best for signatures)' },
        ],
      },
      { type: 'text', name: 'candidateName', label: 'Optional Name on photo (leave empty to skip)', placeholder: 'e.g. GAUTAM KUMAR' },
      { type: 'text', name: 'photoDate', label: 'Optional Date of Photo (DOP)', placeholder: 'e.g. 05-12-2026' },
      { type: 'checkbox', name: 'cleanWhite', advanced: true, label: 'Whiten paper background (for signatures/declarations)', default: false },
      { type: 'number', name: 'width', advanced: true, label: 'Custom width (px)', default: 350, min: 60, max: 2400 },
      { type: 'number', name: 'height', advanced: true, label: 'Custom height (px)', default: 450, min: 40, max: 2400 },
      { type: 'number', name: 'minKb', advanced: true, label: 'Custom min KB', default: 20, min: 0, max: 2000 },
      { type: 'number', name: 'maxKb', advanced: true, label: 'Custom max KB', default: 50, min: 5, max: 5000 },
    ],
    benefits: [
      'Pre-loaded with UPSC, SSC, NEET, JEE, GATE, CUET, IBPS & RRB dimensions and KB rules',
      'Locks file size strictly between minimum and maximum KB limits',
      'Optional Name & Date of Photo strip in one click',
      'Outputs standard JPEG even from PNG or WebP phone screenshots',
      '100% client-side — your passport photo and ID never leave your phone',
    ],
    steps: [
      'Drop or choose your photograph, signature, or thumb scan.',
      'Select your exam preset (e.g. SSC Signature 10–20 KB or UPSC Photo).',
      'Optionally add Name & Date or enable white paper cleanup.',
      'Click Run and download your portal-ready JPG.',
    ],
    faq: [
      {
        q: 'How does it guarantee the file stays between min KB and max KB?',
        a: 'The tool uses binary-search JPEG quality compression to hit below the maximum KB limit, and if an image is below an exam portal’s minimum KB floor (like SSC 10 KB or UPSC 20 KB), it safely pads the JPEG header so the portal accepts it cleanly.',
      },
      {
        q: 'Which Indian exams are supported?',
        a: 'Built-in presets cover UPSC CSE/NDA/CDS, SSC CGL/CHSL/MTS, NEET UG (both passport & 4×6 postcard), JEE Main, GATE/JAM, CUET UG/PG, IBPS/SBI PO & Clerk, and RRB Railways, plus custom pixel/KB dimensions.',
      },
      {
        q: 'Should I use Fill or Fit for signatures?',
        a: 'Use "Fit entire image with white padding" for signatures and handwritten declarations so no stroke is cropped out, and "Fill & center-crop" for passport photographs.',
      },
    ],
    keywords: ['exam photo resizer', 'ssc signature resizer 10 to 20 kb', 'upsc photo resizer', 'neet postcard photo size'],
  },
  {
    slug: 'photo-name-date',
    name: 'Photo with Name & Date Maker',
    shortName: 'Name & Date Photo',
    seoTitle: 'Add Name & Date on Passport Photo for SSC, NEET, UPSC (Free)',
    metaDescription:
      'Add crisp candidate name and Date of Photo (DOP) strip onto your passport photograph for NEET, SSC, UPSC & state exams. Instant, private, under 100 KB.',
    category: 'exam-forms',
    description: 'Add a clean white Name & Date of Photo strip to any passport photo for exam forms.',
    longDescription:
      'Many Indian exam notifications ask for your name and the date the photograph was taken (DOP) printed neatly on a white strip at the bottom. Upload your photo, type your name and date, and download a crisp 3.5×4.5 cm JPG ready for upload.',
    accept: 'image',
    multiple: false,
    options: [
      { type: 'text', name: 'candidateName', label: 'Candidate Name', placeholder: 'e.g. ANANYA SHARMA', default: '' },
      { type: 'text', name: 'photoDate', label: 'Date of Photo (DOP)', placeholder: 'DD-MM-YYYY', default: '05-12-2026' },
      { type: 'number', name: 'maxKb', label: 'Max file size (KB)', default: 100, min: 20, max: 500 },
    ],
    benefits: [
      'Clean white bottom banner that doesn’t cover your chin or shoulders',
      'Sized cleanly to 3.5×4.5 cm passport ratio (413×531 px)',
      'Automatically compressed under your chosen KB limit',
      'Runs offline in your browser — zero uploads',
    ],
    steps: [
      'Upload your passport photograph.',
      'Enter your full name and Date of Photo.',
      'Click Run to download the stamped JPG.',
    ],
    faq: [
      {
        q: 'Do I need to put Name and Date on my NEET or UPSC photo?',
        a: 'Check your current year’s official information bulletin. Whenever Name & DOP are required or recommended, a clear white strip at the bottom is the accepted format.',
      },
    ],
    keywords: ['add name and date on photo', 'photo with name and date maker', 'neet photo name date'],
  },
  {
    slug: 'signature-cleaner',
    name: 'Signature & Thumb Impression Studio',
    shortName: 'Signature Cleaner',
    seoTitle: 'Signature & Thumb Resizer + White Background Cleaner (Free)',
    metaDescription:
      'Turn phone-camera photos of your signature, thumb impression, or IBPS declaration into pure white-background JPGs sized to SSC, NTA, GATE & Banking specs.',
    category: 'exam-forms',
    description: 'Whiten shadowed paper backgrounds and resize signatures, thumbs & declarations.',
    longDescription:
      'Photos of signatures taken under room lights almost always look grey or yellow. This studio boosts ink contrast, turns paper pure white, and exports inside strict SSC, IBPS, GATE, UPSC, or NTA KB limits.',
    accept: 'image',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'target',
        label: 'Target exam box',
        default: 'ssc-sign',
        choices: [
          { value: 'ssc-sign', label: 'SSC Signature (400×200 px · 10–20 KB)' },
          { value: 'nta-sign', label: 'NEET / JEE / CUET Signature (350×150 px · 4–30 KB)' },
          { value: 'upsc-sign', label: 'UPSC Signature (550×350 px · 20–300 KB)' },
          { value: 'gate-sign', label: 'GATE Signature (560×160 px · 3–100 KB)' },
          { value: 'ibps-sign', label: 'IBPS / SBI Signature (140×60 px · 10–20 KB)' },
          { value: 'ibps-thumb', label: 'IBPS Left Thumb (240×240 px · 20–50 KB)' },
          { value: 'ibps-decl', label: 'IBPS Handwritten Declaration (800×400 px · 50–100 KB)' },
          { value: 'original', label: 'Keep original aspect (max 100 KB)' },
        ],
      },
      { type: 'checkbox', name: 'whiten', label: 'Clean grey paper shadows → pure white', default: true },
      { type: 'number', name: 'strength', advanced: true, label: 'Cleanup aggressiveness (0–45)', default: 25, min: 0, max: 45 },
    ],
    benefits: [
      'Removes yellow/grey mobile camera shadows from white paper',
      'Sharpens blue or black pen ink for clear portal verification',
      'Supports signatures, thumb impressions, and handwritten declarations',
    ],
    steps: [
      'Snap a photo of your signature on plain white paper and choose it here.',
      'Select your exam box size (SSC, NTA, GATE, UPSC, IBPS).',
      'Click Run and download your crisp white-background JPG.',
    ],
    faq: [
      {
        q: 'Why do portals reject phone photos of signatures?',
        a: 'Shadows make file sizes spike or look blurry when shrunk to 10–20 KB. Cleaning the background to pure white keeps ink sharp even at 12 KB.',
      },
    ],
    keywords: ['signature resizer', 'ibps handwritten declaration resizer', 'white background signature maker'],
  },
  {
    slug: 'compress-pdf-kb',
    name: 'Exact-KB PDF Compressor',
    shortName: 'PDF Under KB',
    seoTitle: 'Compress PDF Under 100 KB / 200 KB / 300 KB for Exams (Free)',
    metaDescription:
      'Shrink marksheets, category/EWS certificates & ID proof PDFs strictly under 50 KB, 100 KB, 200 KB, 300 KB or 500 KB for UPSC, NTA & DigiLocker uploads.',
    category: 'exam-forms',
    featured: true,
    description: 'Shrink marksheets & certificates strictly under 50, 100, 200, 300 or 500 KB.',
    longDescription:
      'Standard PDF compressors guess at a percentage and still fail portal limits. Pick the exact KB ceiling required by UPSC (300 KB), NTA NEET/JEE/CUET (50–300 KB), or scholarship portals, and this tool iterates locally until your PDF fits under that cap.',
    accept: 'pdf',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'targetKb',
        label: 'Maximum target size',
        default: '200',
        choices: [
          { value: '50', label: 'Under 50 KB' },
          { value: '100', label: 'Under 100 KB' },
          { value: '200', label: 'Under 200 KB (NTA / Scholarship)' },
          { value: '300', label: 'Under 300 KB (UPSC / NTA Max)' },
          { value: '500', label: 'Under 500 KB (DigiLocker / Admission)' },
          { value: '1000', label: 'Under 1 MB' },
        ],
      },
    ],
    benefits: [
      'Targets exact portal KB ceilings instead of vague Low/Medium presets',
      'Built for Class 10/12 marksheets, EWS/OBC/SC/ST/PwD certificates, and IDs',
      'Runs 100% locally — sensitive Aadhaar & certificate PDFs stay private',
    ],
    steps: [
      'Drop your scanned certificate or marksheet PDF.',
      'Choose the exact KB ceiling (50 KB to 1 MB).',
      'Click Run — the tool automatically optimizes until under the target.',
    ],
    faq: [
      {
        q: 'How can I compress a certificate PDF under 200 KB or 300 KB?',
        a: 'Choose your PDF, pick Under 200 KB or Under 300 KB, and click Run. The browser renders and re-packs pages cleanly until the output PDF is under your limit.',
      },
    ],
    keywords: ['compress pdf to 200kb', 'compress pdf under 300kb upsc', 'reduce pdf size to 100kb online free'],
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor (Exact KB)',
    shortName: 'Compress Image',
    seoTitle: 'Compress Image to Exact KB Online – 20KB, 50KB, 100KB (Free)',
    metaDescription:
      'Shrink JPG, PNG or WebP images strictly under 20 KB, 50 KB, 100 KB or custom KB in seconds. Browser-based, zero uploads.',
    category: 'images',
    description: 'Compress any JPG, PNG or WebP photo strictly under your target KB size.',
    longDescription:
      'Need an image under 20 KB, 50 KB, or 100 KB without trial and error? Enter your exact KB limit and optionally cap the max width — get a crisp JPG in one click.',
    accept: 'image',
    multiple: false,
    options: [
      { type: 'number', name: 'targetKb', label: 'Target max size (KB)', default: 50, min: 5, max: 5000 },
      { type: 'number', name: 'maxWidth', advanced: true, label: 'Optional max width (px, 0 = keep)', default: 0, min: 0, max: 4000 },
    ],
    benefits: [
      'Hits exact KB caps using binary search instead of guesswork',
      'Optional width downscaling for high-megapixel phone photos',
      'Private and instant — nothing leaves your device',
    ],
    steps: ['Choose an image.', 'Set your target max KB.', 'Click Run and download.'],
    faq: [
      {
        q: 'Will it reduce a 4 MB phone photo down to 50 KB?',
        a: 'Yes. It optimizes JPEG compression and scales down gently only if needed to guarantee your file fits under 50 KB.',
      },
    ],
    keywords: ['compress image to 50kb', 'reduce jpg size in kb', 'image compressor online free'],
  },
  {
    slug: 'image-converter',
    name: 'Image Format Converter (JPG / PNG / WebP)',
    shortName: 'JPG ⇄ PNG ⇄ WebP',
    seoTitle: 'Convert PNG or WebP to JPG Online – Free for Exam Portals',
    metaDescription:
      'Convert screenshots, PNG, WebP or BMP images to clean JPG (or PNG/WebP) locally in your browser. Fixes Indian exam portal format errors.',
    category: 'images',
    description: 'Convert PNG, WebP, or phone screenshots into clean JPG (or PNG/WebP) instantly.',
    longDescription:
      'Many Indian exam portals reject PNG, WebP, or transparent-background screenshots even if you rename the extension. Convert genuinely to standard JPG, PNG, or WebP on a clean white background.',
    accept: 'image',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'format',
        label: 'Output format',
        default: 'jpeg',
        choices: [
          { value: 'jpeg', label: 'JPG / JPEG (required by most exam forms)' },
          { value: 'png', label: 'PNG (lossless)' },
          { value: 'webp', label: 'WebP (smallest web format)' },
        ],
      },
    ],
    benefits: [
      'Re-encodes real JPEG headers instead of broken extension renames',
      'Replaces transparent PNG areas with pure white automatically for JPG',
      'Zero uploads, works offline',
    ],
    steps: ['Pick your image.', 'Choose JPG, PNG, or WebP.', 'Click Run to download.'],
    faq: [
      {
        q: 'Why does an exam website reject my renamed .jpg file?',
        a: 'Renaming a .png or .webp file to .jpg does not change its internal format header. Portals inspect the real file bytes — this tool re-encodes a genuine JPEG.',
      },
    ],
    keywords: ['png to jpg converter', 'webp to jpg', 'convert image to jpg for exam form'],
  },
  {
    slug: 'passport-photo-sheet',
    name: 'Passport Photo A4 Print Sheet',
    shortName: 'Passport Sheet',
    seoTitle: 'Passport Size Photo A4 Printable Sheet Maker – Free Online',
    metaDescription:
      'Tile 4, 8, 12 or 16 passport-size (3.5×4.5 cm) photos neatly onto an A4 PDF with cut guides so you can print at any Xerox shop for ₹5.',
    category: 'images',
    description: 'Arrange 4, 8, 12 or 16 passport photos on one A4 PDF sheet for cheap printing.',
    longDescription:
      'Stop paying ₹100 at a photo studio for 8 passport copies. Drop one clear portrait photo, pick how many copies you want (4 to 16), and get a crisp 3.5×4.5 cm A4 PDF with thin cut borders ready for glossy or standard printing.',
    accept: 'image',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'count',
        label: 'Photos on A4 sheet',
        default: '8',
        choices: [
          { value: '4', label: '4 photos' },
          { value: '8', label: '8 photos (recommended)' },
          { value: '12', label: '12 photos' },
          { value: '16', label: '16 photos' },
        ],
      },
    ],
    benefits: [
      'Exact 3.5 cm × 4.5 cm Indian passport photo dimensions on A4',
      'Subtle border lines make scissor cutting effortless',
      'Print at any stationery or Xerox shop at standard A4 100% scale',
    ],
    steps: ['Choose your portrait photo.', 'Pick 4, 8, 12, or 16 copies.', 'Click Run to download your A4 PDF.'],
    faq: [
      {
        q: 'What paper should I print the A4 sheet on?',
        a: 'Ask your local print shop for A4 glossy photo paper (180–240 GSM) at 100% actual size (no fit-to-page scaling).',
      },
    ],
    keywords: ['passport size photo maker a4', '8 passport photos on a4 sheet', 'passport photo print pdf'],
  },
  {
    slug: 'answer-key-calculator',
    name: 'Answer Key & OMR Score Calculator',
    shortName: 'Marks Calculator',
    seoTitle: 'Answer Key Marks Calculator – NEET, JEE, UPSC, SSC, IBPS, CUET',
    metaDescription:
      'Calculate net score, accuracy percentage, and negative marking loss instantly for NEET (+4/-1), JEE (+4/-1), UPSC Prelims (+2/-0.66), SSC, IBPS & CUET.',
    category: 'calculators',
    featured: true,
    description: 'Instant net score, accuracy % & negative marking breakdown for NEET, JEE, UPSC, SSC & CUET.',
    longDescription:
      'Checking provisional answer keys or mock tests? Pick your exam’s official marking scheme (or enter custom positive/negative marks) to see your net score, accuracy percentage, and exact marks lost to negative marking.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Pre-configured for NEET UG, JEE Main, UPSC Prelims, SSC Tier 1 & 2, IBPS, CUET',
      'Shows accuracy %, marks lost to negative marking, and raw positive score',
      'Instant live updates as you type — zero page reloads',
    ],
    steps: ['Select your exam marking scheme.', 'Enter correct, wrong, and skipped counts.', 'Read your instant net score & accuracy breakdown.'],
    faq: [
      {
        q: 'How is UPSC Prelims negative marking calculated?',
        a: 'In UPSC CSE Prelims GS Paper 1, each correct answer awards +2 marks and each wrong answer deducts one-third (0.6667 marks).',
      },
    ],
    keywords: ['neet score calculator', 'upsc prelims marks calculator', 'ssc negative marking calculator'],
  },
  {
    slug: 'rank-percentile-predictor',
    name: 'JEE, NEET, GATE & CUET Rank Predictor',
    shortName: 'Rank Predictor',
    seoTitle: 'JEE Main, NEET UG & GATE Rank / Percentile Predictor (Free)',
    metaDescription:
      'Estimate your expected All India Rank (AIR), percentile, and category qualification status from raw marks in JEE Main, NEET UG, GATE & CUET.',
    category: 'calculators',
    featured: true,
    description: 'Estimate AIR, percentile & cutoff outlook from marks for JEE Main, NEET, GATE & CUET.',
    longDescription:
      'Enter your expected marks and category to estimate your All India Rank band, percentile, and qualifying outlook based on recent NTA/IIT score-to-rank normalization curves.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Covers JEE Main (300), NEET UG (720), GATE (100), and CUET Domain (250)',
      'Category-aware qualifying cutoff indicator (Gen, EWS, OBC-NCL, SC, ST)',
      'Zero signup or phone-number spam — unlike coaching lead-gen predictors',
    ],
    steps: ['Select JEE Main, NEET UG, GATE, or CUET.', 'Enter your expected marks and category.', 'View your estimated percentile, rank range & cutoff status.'],
    faq: [
      {
        q: 'Why is Padhle Beta’s rank predictor different from coaching websites?',
        a: 'Zero phone number, OTP, or email gates. You see your estimated percentile and rank instantly right in your browser.',
      },
    ],
    keywords: ['jee main percentile predictor', 'neet rank predictor free no login', 'gate score calculator'],
  },
  {
    slug: 'exam-eligibility-calculator',
    name: 'Exam Age & Attempt Eligibility Checker',
    shortName: 'Eligibility Checker',
    seoTitle: 'UPSC, SSC, IBPS, NDA, NEET Age & Attempt Eligibility Calculator',
    metaDescription:
      'Check your age and remaining attempts for UPSC CSE, SSC CGL, IBPS PO, NDA, NEET & JEE in one click with Gen, EWS, OBC, SC/ST & PwD relaxations.',
    category: 'calculators',
    description: 'Check age limits & remaining attempts across UPSC, SSC, IBPS, NDA, NEET & JEE.',
    longDescription:
      'Enter your Date of Birth, reservation category, and target exam year once to see your exact eligibility across major Indian competitive exams side-by-side.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Applies OBC (+3 yrs), SC/ST (+5 yrs), and PwBD (+10 yrs) relaxations automatically',
      'Checks UPSC CSE, SSC CGL, IBPS/SBI PO, NDA, NEET UG & JEE Main together',
      'Zero tracking — your Date of Birth never leaves your browser',
    ],
    steps: ['Enter your Date of Birth.', 'Select your category & target exam year.', 'See eligibility & attempt limits across all 6 exams.'],
    faq: [
      {
        q: 'What is the UPSC CSE age cutoff date?',
        a: 'UPSC calculates candidate age as of 1st August of the examination year (minimum 21 years; upper limit 32 for General/EWS, 35 for OBC, 37 for SC/ST).',
      },
    ],
    keywords: ['upsc age calculator', 'ssc cgl age limit calculator', 'competitive exam eligibility checker'],
  },
  {
    slug: 'cgpa-to-percentage',
    name: 'CGPA / SGPA to Percentage Converter',
    shortName: 'CGPA → %',
    seoTitle: 'CGPA to Percentage Calculator – CBSE, VTU, AKTU, Mumbai Univ',
    metaDescription:
      'Convert 10-point CGPA or SGPA to exact percentage using official CBSE (9.5×), VTU, AKTU, DU & Mumbai University formulas for exam forms.',
    category: 'calculators',
    description: 'Convert 10-point CGPA/SGPA to exact percentage for CBSE, VTU, AKTU, DU & Mumbai Univ.',
    longDescription:
      'Exam application forms ask for exact percentage up to two decimals. Pick your board or university formula and convert CGPA or SGPA accurately in one tap.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Includes CBSE (9.5×), VTU, AKTU, Mumbai University, and Delhi University rules',
      'Shows equivalent division (Distinction / First Class / Second Class)',
      'Instant calculation in your browser',
    ],
    steps: ['Choose your board or university formula.', 'Type your CGPA/SGPA out of 10.', 'Copy your exact percentage for your form.'],
    faq: [
      {
        q: 'Which formula should I use if my university doesn’t specify one?',
        a: 'Most central bodies (including UPSC/AICTE defaults when no official conversion certificate exists) accept CGPA × 9.5 or CGPA × 10 depending on university norms — always check your marksheet back page.',
      },
    ],
    keywords: ['cgpa to percentage calculator', 'cbse cgpa to percentage', 'vtu cgpa to percentage'],
  },
  {
    slug: 'word-character-counter',
    name: 'Essay, SOP & Form Character Counter',
    shortName: 'Word Counter',
    seoTitle: 'Word & Character Counter – UPSC Mains, IIM SOP & DAF Limits',
    metaDescription:
      'Count words, characters (with & without spaces), sentences, and reading time with built-in UPSC Mains (150/250w) and IIM SOP character limit checks.',
    category: 'calculators',
    description: 'Count words, characters & reading time with UPSC Mains & SOP form limit presets.',
    longDescription:
      'Drafting UPSC Mains answers, IIM statement-of-purpose boxes, or scholarship essays? Paste your text to track words, characters (with/without spaces), and live form limits.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Presets for UPSC Mains (150/250 words), IIM SOP (500 chars), and Essays',
      'Live character count with and without spaces',
      '100% private — your draft essays stay on your device',
    ],
    steps: ['Pick an optional exam/form limit.', 'Paste or type your answer/SOP.', 'Monitor live word and character counts.'],
    faq: [
      {
        q: 'Does it save or send my essay text anywhere?',
        a: 'No. Everything runs instantaneously in memory inside your browser tab.',
      },
    ],
    keywords: ['word counter', 'character counter for iim form', 'upsc answer word counter'],
  },
  {
    slug: 'merge-photo-signature',
    name: 'Join Photo + Signature Into 1 Image',
    shortName: 'Photo + Sign Join',
    seoTitle: 'Join Photo and Signature Together Online – UPPSC / State PSC (Free)',
    metaDescription:
      'Combine passport photo and signature vertically into one clean JPG locked under 50 KB or 100 KB for UPPSC, State PSC, Police & scholarship portals.',
    category: 'exam-forms',
    featured: true,
    description: 'Combine photo & signature vertically into one JPG under exact KB for State PSC, UPPSC & govt forms.',
    longDescription:
      'UPPSC and several State PSC, police, teaching, and scholarship portals ask for Photo + Signature joined inside one vertical JPG frame. Drop both images and export a combined, white-cleaned JPG inside exact KB.',
    accept: 'image',
    multiple: true,
    options: [
      { type: 'number', name: 'width', label: 'Combined width (px)', default: 350, min: 150, max: 1200 },
      { type: 'number', name: 'photoHeight', label: 'Photo height (px)', default: 400, min: 150, max: 1200 },
      { type: 'number', name: 'signHeight', label: 'Signature height (px)', default: 150, min: 60, max: 600 },
      { type: 'number', name: 'minKb', label: 'Minimum KB', default: 15, min: 0, max: 500 },
      { type: 'number', name: 'maxKb', label: 'Maximum KB', default: 50, min: 10, max: 1000 },
      { type: 'checkbox', name: 'cleanWhite', label: 'Clean shadow off signature paper', default: true },
    ],
    benefits: [
      'Stacks Photo on top + Signature below in one single JPG',
      'Auto-cleans phone-photo grey shadow around your signature',
      'Locks file size strictly inside min/max KB limits',
    ],
    steps: [
      'Choose 2 images: Photo first, Signature second.',
      'Adjust dimensions or KB limit (default 350×550 px, 15–50 KB fits UPPSC/State portals).',
      'Click Run to download your combined JPG locally.',
    ],
    faq: [
      {
        q: 'Which image should I select first?',
        a: 'Select your passport photo first and your signature image second so the photo appears cleanly above the signature.',
      },
    ],
    keywords: ['join photo and signature', 'merge photo and signature uppsc', 'photo signature together jpg'],
  },
  {
    slug: 'id-card-merge',
    name: 'Aadhaar & ID Card Front + Back Merger',
    shortName: 'ID Front + Back',
    seoTitle: 'Merge Aadhaar / ID Card Front and Back on One Page or PDF (Free)',
    metaDescription:
      'Combine Aadhaar, PAN, Voter ID, or College ID front and back photos cleanly onto one A4 PDF or JPG locally inside your browser — zero uploads.',
    category: 'exam-forms',
    description: 'Put Front + Back of Aadhaar, Voter ID, or College ID onto one printable A4 PDF or JPG.',
    longDescription:
      'Need both sides of your Aadhaar card, PAN, Voter ID, or college ID on a single page for exam verification, hostel admission, or KYC? Drop both photos and export a crisp CR80-scaled A4 PDF or single JPG with zero privacy risk.',
    accept: 'image',
    multiple: true,
    options: [
      {
        type: 'select',
        name: 'outputFormat',
        label: 'Output file format',
        default: 'pdf',
        choices: [
          { value: 'pdf', label: 'Printable A4 PDF (Front + Back)' },
          { value: 'jpg', label: 'Single combined JPG image' },
        ],
      },
      {
        type: 'select',
        name: 'layout',
        label: 'Arrangement',
        default: 'vertical',
        choices: [
          { value: 'vertical', label: 'Front on top, Back below' },
          { value: 'side-by-side', label: 'Side by side' },
        ],
      },
      { type: 'number', name: 'maxKb', advanced: true, label: 'Max KB (if JPG)', default: 300, min: 50, max: 2000 },
    ],
    benefits: [
      'True Aadhaar / CR80 card proportions on printable A4 PDF',
      'Works offline — your Aadhaar and ID numbers never leave your device',
      'Also outputs a single JPG for web portals accepting one ID image',
    ],
    steps: [
      'Select Front side image first, then Back side image.',
      'Choose A4 PDF or single JPG layout.',
      'Click Run and download privately.',
    ],
    faq: [
      {
        q: 'Are my Aadhaar or ID photos uploaded to a server?',
        a: 'Never. Both images are combined purely inside browser memory via HTML5 Canvas and pdf-lib.',
      },
    ],
    keywords: ['aadhaar front back join', 'merge id card front and back pdf', 'combine two sides of aadhaar'],
  },
  {
    slug: 'image-cropper',
    name: 'Crop & Rotate Exam Photo or Document',
    shortName: 'Crop & Rotate Image',
    seoTitle: 'Crop & Rotate Exam Photos and Documents Online – Exact Aspect Ratio',
    metaDescription:
      'Crop passport photos (3.5×4.5 cm, 4×6 postcard, 1:1 square), trim crooked borders, and rotate phone scans 90°/180° cleanly in your browser.',
    category: 'images',
    description: 'Crop & rotate photos, signatures, and scans to 3.5:4.5, 4:6, 2:1, or 1:1 ratios.',
    longDescription:
      'Phone camera photos often have sideways orientation or extra table margins. Rotate cleanly by 90°, trim outer edges, and centre-crop to exact Indian exam or passport aspect ratios in one step.',
    accept: 'image',
    multiple: false,
    options: [
      {
        type: 'select',
        name: 'ratio',
        label: 'Target aspect ratio',
        default: '3.5:4.5',
        choices: [
          { value: '3.5:4.5', label: '3.5 : 4.5 (Passport / Exam Photo)' },
          { value: '4:6', label: '4 : 6 (NEET Postcard)' },
          { value: '1:1', label: '1 : 1 (UPSC Square / Thumb)' },
          { value: '2:1', label: '2 : 1 (SSC / Exam Signature)' },
          { value: '1.41:1', label: 'A4 Document Ratio' },
          { value: 'free', label: 'Keep original ratio (only rotate/trim)' },
        ],
      },
      {
        type: 'select',
        name: 'rotate',
        label: 'Rotate image',
        default: '0',
        choices: [
          { value: '0', label: '0° (No rotation)' },
          { value: '90', label: '90° clockwise' },
          { value: '180', label: '180° flip' },
          { value: '270', label: '90° counter-clockwise' },
        ],
      },
      { type: 'number', name: 'trimPct', advanced: true, label: 'Trim outer edges (%)', default: 0, min: 0, max: 30 },
    ],
    benefits: [
      'Presets for 3.5:4.5 passport, 4:6 NEET postcard, 1:1 UPSC, and 2:1 signatures',
      'Fixes sideways 90° phone photos at the same time',
      'Zero quality loss or server upload',
    ],
    steps: ['Drop your photo or scanned image.', 'Pick target ratio and rotation.', 'Download cropped JPG cleanly.'],
    faq: [
      {
        q: 'How should I crop a photo before using Exam Photo Resizer?',
        a: 'Crop excess background using the 3.5:4.5 ratio (or 1:1 for UPSC) here first so your face fills 70–80% of the frame.',
      },
    ],
    keywords: ['crop exam photo online', 'passport ratio cropper', 'rotate and crop signature jpg'],
  },
  {
    slug: 'unlock-pdf',
    name: 'Save Password PDF as Unlocked Printable PDF',
    shortName: 'Unlock Own PDF',
    seoTitle: 'Save Password-Protected Admit Card / e-Aadhaar PDF Unlocked Locally',
    metaDescription:
      'Enter your known password for an e-Aadhaar, exam admit card, scorecard, or bank PDF and save an unlocked copy locally in your browser without uploading.',
    category: 'organize',
    description: 'Save a printable copy of password-protected Admit Cards, Scorecards & e-Aadhaar (using your password).',
    longDescription:
      'Need to print a password-protected Admit Card, JEE/NEET Scorecard, DigiLocker PDF, or e-Aadhaar at a print shop without sharing your date-of-birth password? Enter your password right in your browser and export an unlocked PDF privately.',
    accept: 'pdf',
    multiple: false,
    options: [
      { type: 'text', name: 'password', label: 'Your PDF password', placeholder: 'e.g. DOB or e-Aadhaar password' },
    ],
    benefits: [
      'Your sensitive PDF and password stay 100% inside your browser tab',
      'Removes print/copy/merge friction once you supply the valid password',
      'Lets you merge, compress, or print at Xerox shops without sharing DOB',
    ],
    steps: [
      'Choose your password-protected PDF (e.g. Admit Card or e-Aadhaar).',
      'Enter the valid PDF password.',
      'Click Run to save an unlocked printable copy on your device.',
    ],
    faq: [
      {
        q: 'Why does this need my PDF password?',
        a: 'Strong AES PDF encryption can only be opened cleanly using your valid password — doing it locally in your browser ensures neither the PDF nor your password ever reaches a server.',
      },
    ],
    keywords: ['remove pdf password locally', 'unlock aadhaar pdf for printing', 'save admit card pdf without password'],
  },
  {
    slug: 'watermark-pdf',
    name: 'Add Name, Roll No or Watermark to PDF',
    shortName: 'Watermark PDF',
    seoTitle: 'Add Watermark, Name or Roll No Stamp to PDF Online (Free)',
    metaDescription:
      'Stamp diagonal text, student name, roll number, or batch watermark onto every page of your notes or assignment PDFs — fast, crisp, zero uploads.',
    category: 'organize',
    description: 'Stamp custom diagonal watermark, Name or Roll Number onto PDF pages locally.',
    longDescription:
      'Submitting scanned assignments, sharing handwritten topper notes, or stamping your Name & Roll Number across practical files? Add crisp vector watermarks or page headers across every page locally.',
    accept: 'pdf',
    multiple: false,
    options: [
      { type: 'text', name: 'watermarkText', label: 'Watermark text', default: 'Padhle Beta Study Copy', placeholder: 'e.g. Roll No 241089 · Confidential' },
      {
        type: 'select',
        name: 'position',
        label: 'Placement',
        default: 'diagonal',
        choices: [
          { value: 'diagonal', label: 'Diagonal across centre' },
          { value: 'header', label: 'Top header strip' },
          { value: 'footer', label: 'Bottom footer strip' },
        ],
      },
      { type: 'number', name: 'opacity', advanced: true, label: 'Opacity (0.08 to 0.65)', default: 0.2, min: 0.08, max: 0.65, step: 0.05 },
    ],
    benefits: [
      'Crisp vector typography that won’t blur when zoomed or printed',
      'Choose subtle diagonal watermark or clean top/bottom Name + Roll No stamp',
      'Works instantly offline on large note PDFs',
    ],
    steps: ['Drop your PDF.', 'Type your Name, Roll No or watermark text.', 'Click Run to download stamped PDF.'],
    faq: [
      {
        q: 'Does adding a watermark bloat my PDF file size?',
        a: 'No — text stamps add only a few kilobytes because they embed crisp vector text rather than rasterizing pages.',
      },
    ],
    keywords: ['add watermark to pdf free', 'stamp roll number on pdf', 'watermark notes pdf online'],
  },
  {
    slug: 'pdf-to-text',
    name: 'Extract Text (.txt) From PDF Notes & PYQs',
    shortName: 'PDF → Text (.txt)',
    seoTitle: 'PDF to Text Converter Online – Extract Syllabus & PYQ Text (Free)',
    metaDescription:
      'Extract clean copyable plain text (.txt) from lecture notes, syllabus PDFs, PYQs & NCERT chapters locally in your browser without server uploads.',
    category: 'convert',
    description: 'Extract clean selectable text (.txt) from lecture PDFs, syllabus & PYQs locally.',
    longDescription:
      'Need to pull text out of a huge syllabus PDF, coaching question bank, or e-book for revision summaries, Anki flashcards, or AI study prompts? Extract clean page-by-page plain text in seconds with zero server upload.',
    accept: 'pdf',
    multiple: false,
    options: [
      { type: 'checkbox', name: 'pageHeaders', label: 'Include page markers (--- Page 1 ---)', default: true },
    ],
    benefits: [
      'Instant client-side text extraction using Mozilla PDF.js',
      'Optional page markers help track NCERT/PYQ page numbers',
      'Ideal for Anki cards, notes summaries, and syllabus checklists',
    ],
    steps: ['Drop a text-based PDF (syllabus, PYQ, NCERT, e-book).', 'Click Run.', 'Download clean .txt file immediately.'],
    faq: [
      {
        q: 'Does it work on handwritten photo PDFs?',
        a: 'It works best on digital/typed PDFs like NCERT chapters, PYQ papers, and syllabus notices containing selectable text.',
      },
    ],
    keywords: ['pdf to text converter online', 'extract text from pdf locally', 'pdf to txt for study'],
  },
  {
    slug: 'board-percentage-calculator',
    name: 'Class 10 & 12 Percentage, Best-of-5 & 75% JEE Checker',
    shortName: 'Board % & 75% Check',
    seoTitle: 'Board Exam Percentage, Best-of-5 & JEE 75% Eligibility Calculator',
    metaDescription:
      'Calculate Class 10 & 12 overall %, ICSE Best-of-5 %, PCM & PCB aggregates, CBSE A1–E grades, and JEE Main/Advanced 75% board eligibility instantly.',
    category: 'calculators',
    featured: true,
    description: 'Class 10/12 overall %, Best-of-5, PCM/PCB aggregate, grades & 75% JEE eligibility check.',
    longDescription:
      'Enter 5 or 6 subject marks from CBSE, ICSE, ISC, or any State Board marksheet to calculate overall percentage, Best-of-5 percentage, PCM/PCB aggregate %, division/grade, and whether you satisfy JEE Main 75% or NEET 50% PCB board rules.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Computes Overall %, Best-of-5 %, PCM % (JEE/BITS), and PCB % (NEET)',
      'Instant CBSE A1–E grade and First Class / Distinction check',
      'Zero signup or lead-form spam',
    ],
    steps: ['Pick Board / Stream mode.', 'Enter 5 or 6 subject marks.', 'See exact %, Best-of-5, PCM/PCB & JEE 75% check instantly.'],
    faq: [
      {
        q: 'How is Best-of-5 calculated for Class 10 and 12?',
        a: 'Our calculator sorts your entered subjects automatically by score and computes both full-subject average and the top-5 subject percentage.',
      },
    ],
    keywords: ['cbse percentage calculator class 12', 'best of 5 calculator', 'jee 75 percent criteria calculator', 'pcb percentage calculator neet'],
  },
  {
    slug: 'attendance-calculator',
    name: '75% Attendance & Safe-Bunk Calculator',
    shortName: '75% Attendance',
    seoTitle: '75% Attendance & Safe-Bunk Calculator – College, MBBS & Class 12',
    metaDescription:
      'Check how many consecutive classes to attend to reach 75% attendance — or how many classes you can safely skip in B.Tech, MBBS, DU & CBSE Class 12.',
    category: 'calculators',
    description: 'Exact classes needed for 75% or safe skips available for College, MBBS & Boards.',
    longDescription:
      'Worried about 75% attendance shortages in B.Tech, MBBS, DU, CA coaching, or CBSE Class 11–12? Enter classes attended and total held to see the exact consecutive classes needed to reach 75% (or safe bunks remaining).',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Supports 75%, 80%, 85%, and 65% target thresholds',
      'Shows exact recovery streak required if currently below target',
      'Instant safe-bunk headroom if already above 75%',
    ],
    steps: ['Enter classes attended & total classes held.', 'Select target percentage (default 75%).', 'See exact classes needed or safe bunks instantly.'],
    faq: [
      {
        q: 'How does the 75% recovery count work?',
        a: 'It solves (Attended + X) / (Held + X) ≥ 0.75 so you know the exact unbroken streak X needed from today.',
      },
    ],
    keywords: ['75 percent attendance calculator', 'college attendance bunk calculator', 'cbse attendance calculator'],
  },
  {
    slug: 'mcq-omr-sheet',
    name: 'Digital OMR Practice Sheet & Answer Key Grader',
    shortName: 'Digital OMR Sheet',
    seoTitle: 'Online OMR Sheet for NEET, JEE, UPSC & SSC Practice + Auto Grader',
    metaDescription:
      'Practice PYQs and mock PDFs at home with an interactive clickable A/B/C/D OMR bubble sheet, stopwatch, auto-save & instant Answer Key grading.',
    category: 'calculators',
    featured: true,
    description: 'Clickable A/B/C/D OMR sheet with timer, auto-save & Answer Key grader for NEET/JEE/UPSC/SSC.',
    longDescription:
      'Solving previous year paper PDFs or coaching tests at home without printing OMR sheets? Mark A/B/C/D bubbles live with a stopwatch, save answers automatically in your browser, and paste an Answer Key afterward for instant +4/-1 or +2/-0.66 scoring.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Presets for NEET (180 Qs), JEE (75 Qs), UPSC Prelims (100 Qs) & SSC (100 Qs)',
      'Auto-saves bubbles to browser localStorage so refreshes never lose work',
      'Paste answer keys ("ABCD..." or "1A 2C...") to compute Net Score & Accuracy',
    ],
    steps: ['Select your exam OMR template and start the timer.', 'Click A/B/C/D bubbles while solving your PYQ PDF.', 'Open "Check Score Against Answer Key" when done to auto-grade.'],
    faq: [
      {
        q: 'Do my marked OMR bubbles disappear if I accidentally refresh?',
        a: 'No — bubbles are saved automatically inside your browser’s localStorage until you click Clear Sheet.',
      },
    ],
    keywords: ['online omr sheet for neet practice', 'digital omr sheet upsc', 'omr mock test checker'],
  },
  {
    slug: 'exam-countdown-planner',
    name: 'Exam Countdown & Syllabus Speed Planner',
    shortName: 'Exam Countdown',
    seoTitle: 'Exam Countdown Planner – Days Left to JEE, NEET, Boards + Daily Study Targets',
    metaDescription:
      'Track exact days left to JEE, NEET, UPSC, Boards, SSC, or GATE and calculate weekly chapter pace, daily PYQ targets & mock test cadence.',
    category: 'calculators',
    description: 'Live countdown + required chapters/week, daily Qs & mock test schedule until exam day.',
    longDescription:
      'Set your upcoming exam date, remaining chapters, and planned mock tests to get a realistic weekly chapter completion rate, built-in 20% revision buffer, and daily MCQ targets.',
    accept: 'none',
    multiple: false,
    options: [],
    benefits: [
      'Includes automatic 20% pre-exam revision time buffer',
      'Computes weekly chapters needed and mock-test interval',
      'Works for JEE, NEET, UPSC, Class 10/12 Boards, SSC, Railways & any custom date',
    ],
    steps: ['Pick or type your exam date.', 'Enter remaining chapters and planned mocks.', 'Follow your daily PYQ and weekly chapter pace.'],
    faq: [
      {
        q: 'Why does the planner reserve a 20% revision buffer?',
        a: 'Finishing first-pass chapters slightly early gives dedicated weeks solely for full-length mocks and short-note revision.',
      },
    ],
    keywords: ['jee neet upsc countdown calculator', 'syllabus study planner calculator', 'exam days left tracker'],
  },
] as const;

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}
