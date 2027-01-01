/**
 * Search-intent landing pages (/<slug>/). One page per distinct way students
 * phrase the "dark notes → printable" problem. Each has the converter
 * embedded plus copy written for that phrasing — not keyword-swapped clones.
 */

export type Intent = {
  slug: string;
  lang: 'en-IN' | 'hi-IN';
  /** SERP title, ≤ 60 chars. */
  title: string;
  h1: string;
  /** Optional 1–2 sentence direct answer shown right under the H1 (featured snippet / AI answer bait). */
  answer?: string;
  description: string;
  eyebrow: string;
  intro: string;
  sections: readonly { h2: string; body: readonly string[] }[];
  faq: readonly { q: string; a: string }[];
  defaults?: Record<string, string | boolean>;
  /** Short label used when linking to this page. */
  linkText: string;
  /** Optional in-text link to a sibling page, with exact-match anchor, so each page owns its own query. */
  /** The converter on this page also takes screenshots. */
  images?: boolean;
  seeAlso?: { before: string; anchor: string; slug: string; after: string };
};

export const intents: readonly Intent[] = [
  {
    slug: 'black-slides-to-white',
    lang: 'en-IN',
    title: 'Black Slide to White Slide Converter – PPT & PDF (Free)',
    h1: 'Turn black slides into white slides',
    description:
      'Convert black-background PPT slides and lecture PDFs to white slides with dark text, ready to print on A4. Fit 1–64 slides per page. Free, no upload.',
    eyebrow: 'Black slides → white slides',
    linkText: 'Black slides to white',
    intro:
      'Lecture decks with a black background look great on a projector and terrible on paper. Save the deck as a PDF, drop it here, and every dark slide comes out white with dark text — several slides to an A4 page if you like.',
    sections: [
      {
        h2: 'Got a PPT or PPTX file?',
        body: [
          'In PowerPoint or Google Slides choose File → Save as / Download → PDF. On a phone, open the deck and use Share → Print → Save as PDF. Then drop that PDF into the converter above.',
          'Animations and speaker notes are not needed — the PDF keeps every slide exactly as it looks.',
        ],
      },
      {
        h2: 'How many slides per page?',
        body: [
          '2 per page keeps diagrams large. 4 or 6 per page is ideal for quick revision. Up to 64 is possible for an overview sheet.',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I upload a PPT file directly?',
        a: 'Save or export it as a PDF first (File → Save as → PDF), then drop the PDF here. The conversion runs in your browser, so nothing is uploaded.',
      },
      {
        q: 'Will coloured text on the slides still be visible?',
        a: 'Yes. Colours flip to their opposite shade so different colours stay different. Tick “Black & white output” if you want plain black text.',
      },
    ],
    defaults: { perSheet: '4' },
  },
  {
    slug: 'black-background-pdf-to-white',
    lang: 'en-IN',
    title: 'PDF Background Black to White – Free Online Converter',
    h1: 'Convert a black-background PDF to white',
    description:
      'Turn black-background PDF notes into white pages with dark text, A4 and ready to print. Free, instant, works on phone, no upload or signup.',
    eyebrow: 'Black → white in seconds',
    linkText: 'Black background PDF to white',
    intro:
      'A PDF with a black background prints as a solid slab of toner. Converting it to a white background with dark text keeps every word and diagram, looks like a normal notebook page, and costs a fraction to print.',
    sections: [
      {
        h2: 'How the black-to-white conversion works',
        body: [
          'Each page is drawn at print resolution and its colours are flipped: black becomes white, white becomes black, and coloured ink shifts to its opposite shade so different colours stay different.',
          'Then a clean-up pass pushes the leftover dark-grey background to pure white. That step matters — most “invert” tools leave a grey haze that still eats toner.',
        ],
      },
      {
        h2: 'Mixed PDFs with some white pages',
        body: [
          'Coaching PDFs often mix black board pages with white question pages. In Auto mode each page is measured first and only dark pages are flipped, so white pages are never turned black by mistake.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I convert PDF background black to white?',
        a: 'Drop the PDF into the converter above and click Convert. Auto mode finds the dark pages, flips them to a white background with dark text, and leaves already-white pages as they are.',
      },
      {
        q: 'How do I change a black PDF to white?',
        a: 'Choose the PDF in the converter on this page and click Convert. Dark pages become white with dark text and the new PDF downloads automatically.',
      },
      {
        q: 'Will white pages in the same PDF turn black?',
        a: 'Not in Auto mode — only pages that are mostly dark are inverted.',
      },
      {
        q: 'Why do photos look like negatives after converting black to white?',
        a: 'Flipping the page also flips its photos. In the converter, choose Keep colour and drag a box over the photo or diagram. That part keeps its original colours while the rest of the page turns white.',
      },
      {
        q: 'The text looks light after converting. How do I make it darker?',
        a: 'Raise Contrast a little in the converter settings and check the preview. Stop if light-coloured ink starts to fade, then download the PDF again.',
      },
      {
        q: 'Is it free?',
        a: 'Yes — your first PDF is free with no signup and no watermark. Need more? Unlimited for 30 days is ₹30 in the first 30 minutes after you see the price, then ₹50.',
      },
    ],
  },
  {
    slug: 'invert-pdf-colors',
    lang: 'en-IN',
    title: 'Invert PDF Colors Online – Free PDF Colour Inverter',
    h1: 'Invert PDF colours for printing',
    description:
      'Invert the colours of any PDF online: dark pages become light, with a cleaned pure-white background. Choose A4 output and pages per sheet. Free, private.',
    eyebrow: 'Colour inversion, done properly',
    linkText: 'Invert PDF colours',
    intro:
      'A plain colour inversion is easy; a printable one is not. This inverter flips the colours of dark pages, whitens the leftover grey, and lays the result out on A4 so it prints exactly as you expect.',
    sections: [
      {
        h2: 'Invert all pages, or only the dark ones',
        body: [
          'Pick “All pages” to invert everything, or keep “Auto” to invert only pages whose background is dark. Auto is what you want for coaching notes, where cover pages and question sheets are already white.',
        ],
      },
      {
        h2: 'Why not just use the printer’s “invert” option?',
        body: [
          'Most printers do not have one, and the PDF-viewer “night mode” options only change how the page looks on screen. To print light pages, the PDF itself has to be converted — which is what this tool does.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I invert the colours of a PDF online?',
        a: 'Choose your PDF above, set mode to All pages and click Convert. Every page’s colours are inverted and you download a new PDF. Nothing is uploaded.',
      },
      {
        q: 'Can I invert only some pages?',
        a: 'Auto mode inverts only dark pages. To pick specific pages, first use Extract Pages or Organise PDF, then invert.',
      },
      {
        q: 'Does inverting reduce quality?',
        a: 'Pages are rendered at up to 220 DPI, which is sharper than most home printers need. Choose High quality for small text.',
      },
    ],
    defaults: { mode: 'all' },
  },
  {
    slug: 'dark-mode-pdf-to-light',
    lang: 'en-IN',
    title: 'Dark PDF to Light PDF Converter – Dark Mode to Normal',
    h1: 'Turn a dark-mode PDF into a normal, light PDF',
    description:
      'Convert dark-mode or night-mode PDFs back to a normal light theme for printing and reading. A4 output, keeps diagrams, free and fully in-browser.',
    eyebrow: 'Night mode → normal',
    linkText: 'Dark mode PDF to light',
    intro:
      'Notes made in dark mode — on a tablet app, a digital whiteboard or a dark slide theme — stay dark when exported. This converts them back to a normal light page so they print cleanly and read comfortably on paper.',
    sections: [
      {
        h2: 'Where dark-mode PDFs come from',
        body: [
          'Digital board recordings from coaching classes, note apps used in dark mode, dark PowerPoint themes, and screenshots of code editors. All of them export as dark pages.',
        ],
      },
      {
        h2: 'Reading vs printing',
        body: [
          'Dark mode is easier on the eyes at night on a screen. On paper it is the opposite: a black page is harder to annotate and uses far more ink. Keep the dark original for screen reading and print the light version.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I convert a dark PDF to a light PDF?',
        a: 'Drop the dark PDF into the converter above and click Convert. Pages with a dark background come out light with dark text, ready to read or print.',
      },
      {
        q: 'Can I convert a dark-mode PDF on my phone?',
        a: 'Yes. Open this page in Chrome or Safari, choose the PDF from your downloads and convert.',
      },
      {
        q: 'Will the light version keep the same page order?',
        a: 'Yes — every page stays in its original order.',
      },
    ],
  },
  {
    slug: 'remove-black-background-from-pdf',
    lang: 'en-IN',
    title: 'Remove Black Background from PDF – Free Online Remover',
    h1: 'Remove black background from PDF — free, online',
    description:
      'Remove black background from PDF in seconds: black pages turn white, text, handwriting and diagrams stay. A4, print-ready, works on phone. Free, no signup, no upload.',
    eyebrow: 'Background removal for notes',
    linkText: 'Remove black background from PDF',
    intro:
      'You cannot simply “delete” the background from most note PDFs — the page is a picture of the board. What you can do is invert it and clean it, which removes the black background while keeping every stroke of writing.',
    sections: [
      {
        h2: 'What you get',
        body: [
          'A pure-white background, dark text and handwriting, and diagrams that stay readable. The page is fitted onto A4 so nothing is cut off when you print.',
        ],
      },
      {
        h2: 'Remove a black background from a PDF online, free',
        body: [
          'Choose the PDF above and download the cleaned version — that is all. Grey haze and smudges left after inverting are cleaned to pure white automatically, so the pages do not print grey. You can also erase header and footer strips (like coaching logos) in the editor before downloading.',
          'There is no page limit, no watermark and no signup, and the PDF never leaves your device.',
        ],
      },
      {
        h2: 'A PDF black background remover that keeps your notes',
        body: [
          'Most “background remover” tools are made for photos and cut away whatever they think is background. A PDF black background remover for notes has to do the opposite: keep every stroke of writing and every diagram, and only turn the black page white. That is what this one does, page by page, for the whole PDF at once.',
        ],
      },
    ],
    seeAlso: {
      before: 'Background is navy, green or grey rather than black? Use the ',
      anchor: 'PDF background colour change',
      slug: 'change-pdf-background-color',
      after: ' page — it turns any dark background white.',
    },
    faq: [
      {
        q: 'What is the best free PDF black background remover?',
        a: 'Padhle Beta removes black backgrounds in your browser for free: no upload, no watermark, no page limit. Text and diagrams stay sharp and the output is a print-ready A4 PDF.',
      },
      {
        q: 'How do I remove the black background from a PDF for free?',
        a: 'Open the PDF on this page. The black background is turned white and the writing dark, then you download the print-ready PDF. It is free, with no watermark.',
      },
      {
        q: 'Does removing the background delete any content?',
        a: 'No. Only the colours change — nothing on the page is removed.',
      },
      {
        q: 'Can I get a completely black-and-white result?',
        a: 'Yes, tick “Black & white output” to remove all colour as well.',
      },
    ],
    defaults: { grayscale: true },
  },
  {
    slug: 'change-pdf-background-color',
    lang: 'en-IN',
    title: 'PDF Color Changer – Convert PDF Background to White Online (Free)',
    h1: 'PDF background colour change — black to white, free',
    description:
      'Free PDF colour changer: change PDF background colour from black, navy, green or grey to white for printing. Works on phone, A4 output, no signup, no upload.',
    answer:
      'To change a PDF background from black to white: open the PDF below, it converts automatically, then download the white A4 PDF. Free, and the file never leaves your device.',
    eyebrow: 'Any dark background → white',
    linkText: 'Change PDF background colour',
    seeAlso: {
      before: 'Only want the black page gone and the writing kept? See how to ',
      anchor: 'remove black background from PDF',
      slug: 'remove-black-background-from-pdf',
      after: ' notes and slides without losing any content.',
    },
    intro:
      'Navy, charcoal, deep green or pure black — if the background is dark, this converter turns it white and makes the writing dark, so the page prints like normal notes.',
    sections: [
      {
        h2: 'How to change the PDF background colour (3 steps)',
        body: [
          '1. Choose your PDF above — it opens on your device, nothing is uploaded. 2. Leave the mode on Auto: every dark page is detected and turned white, and pages that are already white are left alone. 3. Download the new PDF and print it at 100% scale.',
          'On a phone the steps are the same in Chrome or Safari. The whole PDF is processed in one go, so a 200-page module does not have to be done page by page.',
        ],
      },
      {
        h2: 'A free PDF background changer and white background converter',
        body: [
          'This page is a PDF background changer built for one job: a PDF background change from black to white. Drop in a black or dark PDF and you get a PDF with a white background and dark text — so it works as a white background PDF converter, a black PDF to white PDF converter and a PDF black background to white converter in one.',
          'Everything happens online in your browser, so the PDF background colour change takes a few seconds even on a phone, and the file is never uploaded anywhere.',
        ],
      },
      {
        h2: 'Which background colours it handles',
        body: [
          'Black, charcoal, dark grey, navy, dark blue, dark green and dark purple backgrounds all become white, and the text turns dark so it stays readable. Highlighted words and coloured diagrams keep a matching (lighter) colour unless you choose black & white output.',
        ],
      },
      {
        h2: 'Coloured but light backgrounds',
        body: [
          'If your background is a light colour (cream, pale blue) rather than dark, you do not need inversion. Use Grayscale PDF with “Whiten light backgrounds” instead — it turns pale backgrounds white without flipping the text.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I change a PDF background colour online for free?',
        a: 'Open this page, drop your PDF into the converter and click Convert. Dark pages become white with dark text and the new PDF downloads at once. It is free, needs no login and the file never leaves your device.',
      },
      {
        q: 'Can I change a PDF background from black to white on my phone?',
        a: 'Yes. The converter works in Chrome or Safari on Android and iPhone. Pick the PDF from Files or WhatsApp downloads, tap Convert and save the white PDF.',
      },
      {
        q: 'How do I do a PDF background change from black to white?',
        a: 'Choose the PDF above and press Convert. Every black page gets a white background with dark text, and pages that are already white stay as they are. Download the new PDF — that is the whole PDF background change.',
      },
      {
        q: 'What is the best free PDF white background converter?',
        a: 'For notes and slides, use a converter that inverts only the dark pages and keeps highlights readable, like the one on this page. It is free, has no watermark or page limit, and works on phone and laptop.',
      },
      {
        q: 'Can I change the background to a colour other than white?',
        a: 'This tool is built for printing, so it always produces white. White is also the cheapest background to print.',
      },
      {
        q: 'How do I change a PDF background to white for printing?',
        a: 'Open the PDF in the converter on this page and download the result. Dark pages become white with dark text, fitted to A4, so the printer only uses ink for the writing.',
      },
      {
        q: 'Can I change the background colour of only some pages?',
        a: 'Yes. Auto mode only converts dark pages, and in the editor you can untick or invert individual pages before downloading.',
      },
      {
        q: 'Does it work on scanned or photographed PDFs?',
        a: 'Yes. Scans and phone photos are images, and the converter works on images — it turns the dark background white and keeps the writing.',
      },
    ],
  },
  {
    slug: 'convert-notes-to-a4-printable',
    lang: 'en-IN',
    title: 'Convert Notes PDF to A4 Printable Format – Free',
    h1: 'Convert notes to an A4 printable format',
    description:
      'Make any notes PDF A4 and print-ready: widescreen slides fitted to A4, dark pages turned white, 1–6 slides per sheet. Free, instant, private.',
    eyebrow: 'A4, print-ready',
    linkText: 'Convert notes to A4 printable',
    intro:
      'Coaching PDFs come in every size — widescreen 16:9 slides, tall phone screenshots, odd board exports. Printers and Xerox shops want A4. This converts your notes into proper A4 pages, turns dark pages white, and centres everything with clean margins.',
    sections: [
      {
        h2: 'A4 portrait or landscape — chosen automatically',
        body: [
          'For each layout the tool tries both A4 orientations and picks the one where your pages come out largest. Widescreen slides one-per-sheet go landscape; two-per-sheet go portrait, stacked.',
        ],
      },
      {
        h2: 'How many slides per A4 sheet?',
        body: [
          '1 per sheet for diagrams with small labels. 2 per sheet for board notes and slides — the best balance. 4 per sheet for revision. 6 per sheet for formula sheets and quick recap.',
        ],
      },
      {
        h2: 'Turn digital notes into printable notes',
        body: [
          'Digital notes are made for a screen: dark pages, bright text and wide slides. Paper needs the opposite. Open your PDF above and the dark pages turn white, the writing turns dark, and every page is fitted to A4. Check the preview, then download the printable PDF.',
        ],
      },
      {
        h2: 'Printing at a Xerox shop',
        body: [
          'Tell the shop to print at “actual size / 100%”. The file is already A4, so no scaling is needed and nothing gets cropped.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I convert a PDF to A4 size?',
        a: 'Choose the PDF in the converter on this page, keep Paper size set to A4 and click Convert. Every page is fitted and centred on A4.',
      },
      {
        q: 'My PDF is already white. Can I still make it A4?',
        a: 'Yes. Auto mode will not invert white pages; it just fits them onto A4.',
      },
      {
        q: 'Is A4 the same as “printable format”?',
        a: 'In India, yes — A4 (210 × 297 mm) is the standard paper for home printers and print shops.',
      },
    ],
    defaults: { paper: 'a4', perSheet: '2' },
  },
  {
    slug: 'print-notes-without-wasting-ink',
    lang: 'en-IN',
    title: 'Print Notes Without Wasting Ink – Save 60% (Free Tool)',
    h1: 'Print your notes without wasting ink',
    description:
      'Cut printer ink use by up to 60% on coaching notes: convert dark pages to white, print 2–4 slides per A4 sheet, go black & white. Free tool, no upload.',
    eyebrow: 'Ink saver for students',
    linkText: 'Print notes without wasting ink',
    intro:
      'Three changes make the biggest difference to your printing bill: stop printing black backgrounds, stop printing one slide per sheet, and stop using colour ink for notes. This converter does all three in one step.',
    sections: [
      {
        h2: 'The three biggest savings',
        body: [
          '1. Dark → light: a black page covers nearly all of the sheet in toner; the converted page prints only the writing.',
          '2. Slides per sheet: 2 per sheet halves paper, 4 per sheet quarters it.',
          '3. Black & white: stops your printer quietly mixing colour ink into dark greys.',
        ],
      },
      {
        h2: 'Printer settings that help too',
        body: [
          'Use “Draft” or “Eco” mode for practice prints, print double-sided, and keep “Grayscale” selected in the printer dialog for notes.',
        ],
      },
    ],
    faq: [
      {
        q: 'How much money can I save?',
        a: 'It depends on your printer, but students printing a few hundred dark pages a month typically cut ink and paper costs by more than half. Try the ink calculator on the home page for your own numbers.',
      },
    ],
    defaults: { perSheet: '2', grayscale: true },
  },
  {
    slug: 'handwritten-board-notes-black-to-white',
    lang: 'en-IN',
    title: 'Blackboard Notes PDF to White Paper – Free Converter',
    h1: 'Turn blackboard-style notes into white-paper notes',
    description:
      'Convert handwritten digital blackboard notes (white chalk on black) into dark writing on white paper, A4 and printable. Free for JEE & NEET students.',
    eyebrow: 'Chalk-on-black → pen-on-paper',
    linkText: 'Blackboard notes to white',
    intro:
      'Many online teachers write on a digital blackboard: white and coloured strokes on black. Converted, those pages look like neat handwritten notes on white paper — easy to annotate, highlight and file.',
    sections: [
      {
        h2: 'Keeping coloured pens distinct',
        body: [
          'Teachers use yellow for formulas, pink for warnings, blue for examples. After conversion the colours shift to their opposites but stay distinct. Prefer pure black writing? Tick “Black & white output”.',
        ],
      },
    ],
    faq: [
      {
        q: 'Will thin handwriting stay visible?',
        a: 'Yes. Choose High quality if strokes are very thin — it renders at 220 DPI.',
      },
    ],
    defaults: { perSheet: '2' },
  },
  {
    slug: 'negative-pdf-to-positive',
    lang: 'en-IN',
    title: 'PDF Negative Converter – Negative to Positive PDF (Free)',
    h1: 'Convert a negative-looking PDF to positive',
    description:
      'Flip a “negative” PDF (light text on dark) back to positive (dark text on light) for reading and printing. Free, fast, private, A4 output.',
    eyebrow: 'Negative → positive',
    linkText: 'Negative PDF to positive',
    intro:
      'Scans made with the wrong setting, dark exports and some photocopies come out looking like film negatives. Flip them back to positive in one click.',
    sections: [
      {
        h2: 'Scanned negatives',
        body: [
          'Choose “All pages” so every page is flipped, even if some look only partly dark. Tick “Black & white output” for scanned text for the crispest result.',
        ],
      },
    ],
    faq: [
      {
        q: 'What is a PDF negative converter?',
        a: 'It flips a PDF that looks like a film negative (light text on black) back to normal dark text on white. This page does it free in your browser.',
      },
      {
        q: 'Can I undo the conversion?',
        a: 'Your original file is never changed. The converted copy downloads as a new file.',
      },
    ],
    defaults: { mode: 'all', grayscale: true },
  },
  {
    slug: 'pdf-background-white-kaise-kare',
    lang: 'hi-IN',
    title: 'PDF ka Background White Kaise Kare? Free Black to White',
    h1: 'PDF ka black background white kaise kare?',
    answer:
      'PDF ka black background white karne ke liye: is page par apni PDF chunein, “Convert” dabayein aur nayi white PDF download karein. Kaale pages safed ho jaate hain aur text kaala — free, bina signup, phone par bhi.',
    description:
      'PW, Unacademy ke black background notes ko white A4 printable PDF me badlein — free, bina signup, file upload nahi hoti. 60% tak ink bachayein.',
    eyebrow: 'Hindi / Hinglish guide',
    linkText: 'PDF background white kaise kare',
    intro:
      'Coaching ke notes aksar kaale (black) background par hote hain — phone par achhe lagte hain, lekin print karne par poora cartridge khatam ho jata hai. Is page par diye gaye tool se aap notes ko white background aur kaale text wale A4 PDF me badal sakte hain. Sab kuch aapke browser me hota hai — file kahin upload nahi hoti.',
    sections: [
      {
        h2: 'पीडीएफ का बैकग्राउंड सफेद कैसे करें (Step by step)',
        body: [
          '1. Upar “Choose PDF” par click karke apni notes PDF chunein.',
          '2. “Auto” mode rehne dein — sirf kaale pages hi white honge.',
          '3. Paper size A4 rakhein, aur chahein to 2 slides per sheet chunein.',
          '4. “Convert to white PDF” dabayein — nayi PDF apne aap download ho jayegi.',
        ],
      },
      {
        h2: 'Print karte waqt ink kaise bachayein',
        body: [
          'Black & white output chunein, 2 ya 4 slides ek page par print karein, aur Xerox shop par “100% / actual size” bolein.',
        ],
      },
    ],
    faq: [
      {
        q: 'PDF ka background black se white kaise kare?',
        a: 'Upar converter me apni PDF daalein aur Convert dabayein. Kaale pages safed ho jaate hain aur text dark ho jaata hai. Nayi PDF turant download hoti hai — free, bina login.',
      },
      {
        q: 'Mobile se PDF ka background white kaise kare?',
        a: 'Chrome me ye page kholein, Files ya WhatsApp se PDF chunein, Convert dabayein aur white PDF save karein. Koi app install nahi karni.',
      },
      {
        q: 'Kya ye tool free hai?',
        a: 'Haan, bilkul free hai — na signup, na watermark, na page limit.',
      },
      {
        q: 'Kya meri PDF kisi server par upload hoti hai?',
        a: 'Nahi. Conversion aapke phone ya laptop ke browser me hi hota hai.',
      },
      {
        q: 'Mobile par chalega?',
        a: 'Haan, Android par Chrome aur iPhone par Safari me chalta hai.',
      },
    ],
    defaults: { perSheet: '2' },
  },
  {
    slug: 'black-pdf-ko-white-kaise-kare',
    lang: 'hi-IN',
    title: 'Black PDF ko White Kaise Kare? Free Online (Kaale Pages Safed)',
    h1: 'Black PDF ko white kaise kare?',
    answer:
      'Black PDF ko white karne ke liye is page par PDF chunein aur Convert dabayein. Kaale pages safed ho jaate hain, text kaala ho jaata hai, aur nayi A4 PDF turant download hoti hai. Free, bina signup.',
    description:
      'Black PDF ko white PDF me badlein: kaale background wale notes, slides aur book pages ko safed A4 me convert karein. Free, phone par bhi, file upload nahi hoti.',
    eyebrow: 'Hinglish guide',
    linkText: 'Black PDF ko white kaise kare',
    intro:
      'Agar aapki poori PDF kaali dikhti hai (dark mode notes, black slides ya night-mode book), to use print karna mehenga padta hai aur padhna bhi mushkil hota hai. Niche diye tool se poori black PDF ek click me white ho jaati hai. Sirf kaale pages badalte hain, normal white pages waise hi rehte hain.',
    sections: [
      {
        h2: 'Black PDF ko white karne ke 3 steps',
        body: [
          '1. Upar “Choose PDF” dabakar apni black PDF chunein.',
          '2. Convert dabayein. Tool khud pehchanta hai kaun se pages kaale hain.',
          '3. White PDF download karein aur print ya share karein.',
        ],
      },
      {
        h2: 'Colour wale diagrams ka kya hoga?',
        body: [
          'Text aur lines saaf dark ho jaate hain. Agar sirf black & white print karna hai to “Black & white” option chunein, isse aur ink bachti hai.',
        ],
      },
    ],
    faq: [
      { q: 'Black PDF ko white kaise kare mobile me?', a: 'Chrome me ye page kholein, PDF chunein, Convert dabayein aur white PDF save karein. Koi app nahi chahiye.' },
      { q: 'Kya poori PDF ek saath white hogi?', a: 'Haan, saare kaale pages ek saath white hote hain. 100+ pages ki PDF bhi chalti hai.' },
      { q: 'Kya text kharab ya dhundhla hoga?', a: 'Nahi, text aur handwriting saaf rehte hain, bas rang ulat jaata hai: background safed, likhawat kaali.' },
      { q: 'Kya ye free hai?', a: 'Haan, free hai. Na signup, na watermark.' },
    ],
    defaults: { mode: 'all' },
  },
  {
    slug: 'pdf-ka-background-change-kaise-kare',
    lang: 'hi-IN',
    title: 'PDF ka Background Change Kaise Kare? Colour Badlein, Free Online',
    h1: 'PDF ka background colour change kaise kare?',
    answer:
      'PDF ka background change karne ke liye is page par PDF chunein: kaala, neela, hara ya grey background apne aap safed ho jaata hai. Convert dabayein aur nayi PDF download karein. Free, bina login.',
    description:
      'PDF ka background colour change karein: black, blue, green ya grey background ko white me badlein, print ke liye A4 PDF banayein. Free online tool, phone par bhi.',
    eyebrow: 'Hinglish guide',
    linkText: 'PDF ka background change kaise kare',
    intro:
      'Kai coaching notes aur slides neele, hare ya grey background par hote hain. Print me ye background bahut ink khaata hai. Is tool se PDF ka background colour safed ho jaata hai aur text dark rehta hai, taaki print saaf aaye aur sasta pade.',
    sections: [
      {
        h2: 'PDF me background colour kaise badlein',
        body: [
          '1. Upar apni PDF chunein.',
          '2. Convert dabayein. Dark ya rangeen background safed ho jaayega.',
          '3. Chahein to ek A4 par 2 ya 4 slides lagayein, phir download karein.',
        ],
      },
    ],
    faq: [
      { q: 'PDF ka colour kaise change kare?', a: 'Is page par PDF daalein aur Convert dabayein. Background safed aur text dark ho jaata hai.' },
      { q: 'PDF me background change kaise kare bina app ke?', a: 'Isi page par, browser me. Koi app ya software install nahi karna.' },
      { q: 'Kya meri file upload hoti hai?', a: 'Nahi, sab kuch aapke phone ya laptop me hi hota hai.' },
    ],
    defaults: { mode: 'all' },
  },
  {
    slug: 'notes-print-karne-ka-tarika',
    lang: 'hi-IN',
    title: 'Coaching Notes Print Kaise Kare – Kam Ink Me (Free)',
    h1: 'Coaching notes kam kharche me print kaise kare',
    description:
      'PW, Unacademy, Allen ke notes ko kam ink aur kam kagaz me print karne ka tarika: black se white, A4, 2–4 slides per page. Free online tool.',
    eyebrow: 'Hinglish guide',
    linkText: 'Notes print karne ka tarika',
    intro:
      'Ek chapter ke 100 kaale pages print karwana mehenga padta hai. Teen cheezein karein: pages ko white karein, ek A4 page par 2–4 slides lagayein, aur black & white print karein. Niche diya tool teeno kaam ek saath karta hai.',
    sections: [
      {
        h2: 'Kitna bachega?',
        body: [
          '2 slides per sheet se kagaz aadha lagta hai, 4 per sheet se ek-chauthai. White background se ink sabse zyada bachti hai — aksar aadhe se bhi zyada.',
        ],
      },
    ],
    faq: [
      {
        q: 'Xerox shop par kya bolein?',
        a: 'Converted PDF bhejein aur “A4, black & white, 100% size” print karne ko kahein.',
      },
    ],
    defaults: { perSheet: '4', grayscale: true },
  },
  {
    slug: 'best-way-to-convert-black-pdf-to-white',
    lang: 'en-IN',
    title: 'Best Free Way to Convert Black PDF Notes to White (2026)',
    h1: 'Best free way to convert black PDF notes to white',
    answer:
      'The quickest free way is a browser converter that inverts dark pages and cleans them for print, like the one on this page. Printer "save ink" modes and PDF editors either leave the black page or cost money.',
    description:
      'Compared: printer settings, PDF editors, image apps and a free browser converter for turning black-background PDF notes white. What works, what it costs, what it prints like.',
    eyebrow: 'Honest comparison',
    linkText: 'Best way to convert black PDF to white',
    intro:
      'Coaching notes and slides with a black background waste ink and print badly. There are four common ways to fix them. Here is how they compare for a student printing notes at home or at a Xerox shop.',
    sections: [
      {
        h2: '1. Printer settings ("grayscale" or "save ink")',
        body: [
          'Free and built in, but it does not change the background: a black page still prints black, just in grey toner. Good for normal documents, not for dark notes.',
        ],
      },
      {
        h2: '2. Desktop PDF editors',
        body: [
          'Some paid editors can change colours or add a white layer, but it takes several steps per file, usually needs a laptop and a subscription, and handwritten board notes often come out patchy.',
        ],
      },
      {
        h2: '3. Image or photo apps',
        body: [
          'You can export each page as an image, invert it and rebuild the PDF. It works for one or two pages, but is slow for a 100-page notes PDF and the result is often not sized for A4.',
        ],
      },
      {
        h2: '4. A free browser converter (this page)',
        body: [
          'Open the PDF, every dark page is turned white with dark writing, pages that are already white are left alone, and you download a print-ready A4 PDF. It runs on your phone or laptop and the file is not uploaded anywhere.',
        ],
      },
      {
        h2: 'Which one should you use?',
        body: [
          'For a few pages of a normal document, printer settings are enough. For coaching notes and slides with a dark background, a converter that inverts and cleans the page is the only option that actually saves ink and prints clearly.',
        ],
      },
    ],
    seeAlso: {
      before: 'Just want to do it now? Use the ',
      anchor: 'PDF background colour changer',
      slug: 'change-pdf-background-color',
      after: ' and download your white PDF in seconds.',
    },
    faq: [
      {
        q: 'Does printing in grayscale remove a black PDF background?',
        a: 'No. Grayscale only removes colour; a black background still prints as solid black or dark grey and uses the same toner.',
      },
      {
        q: 'Is there a free way to convert black PDF notes to white?',
        a: 'Yes. A browser converter such as Padhle Beta turns dark pages white for free, on phone or laptop, without uploading the file.',
      },
      {
        q: 'Will converting change or remove my notes?',
        a: 'No. Only the colours change; text, handwriting and diagrams stay, and the output is fitted to A4 for printing.',
      },
    ],
  },
  {
    slug: 'grayscale-still-prints-black',
    lang: 'en-IN',
    title: 'Grayscale Still Prints a Black Page? Here’s the Fix (Free)',
    h1: 'Why grayscale and toner-save still print your notes black',
    answer:
      'Grayscale only removes colour — a black background stays black (or dark grey), so the printer still floods the page with toner. To fix it, the page colours must be inverted and the leftover grey pushed to pure white. Drop the PDF in the converter below and it does both in one step.',
    description:
      'Printed dark notes in grayscale or toner-save mode and still got a black page? Grayscale keeps the dark background. Invert it to white with dark text instead — free, no upload.',
    eyebrow: 'Grayscale didn’t work?',
    linkText: 'Grayscale still prints black',
    intro:
      'You set the printer to grayscale or “toner save”, hit print, and out came the same dark slab. That’s expected: those modes change colour, not brightness. A black background has no colour to remove, so it prints just as dark.',
    sections: [
      {
        h2: 'What grayscale, toner-save and “negative” actually do',
        body: [
          'Grayscale turns colours into shades of grey — black stays black. Toner-save prints everything lighter, so the background becomes a muddy grey and your text gets faint too.',
          'The “negative” or “invert” option in some printer dialogs flips colours, but often leaves a grey background and is ignored by many printers and phone print services.',
        ],
      },
      {
        h2: 'The fix: invert, then clean the background to pure white',
        body: [
          'The converter above draws each page, flips dark to light, then pushes the leftover grey to pure white so the printer uses ink only for the text and diagrams.',
          'You get a normal-looking white A4 page. Tick “Black & white” if you also want plain black text for the cheapest print.',
        ],
      },
    ],
    faq: [
      {
        q: 'Why does my PDF still print black in grayscale?',
        a: 'Grayscale only removes colour. A black background has no colour, so it prints black. You need to invert the page colours instead.',
      },
      {
        q: 'Will toner-save mode save ink on dark slides?',
        a: 'A little, but the background still prints grey and the text gets faint. Converting the page to a white background saves far more ink and keeps text sharp.',
      },
      {
        q: 'Does this need an app or upload?',
        a: 'No. It runs in your browser on phone or laptop, and the PDF never leaves your device.',
      },
    ],
    defaults: { mode: 'all' },
  },
  {
    slug: 'invert-pdf-colors-on-phone',
    lang: 'en-IN',
    title: 'Invert PDF Colors on iPhone & Android – No App (Free)',
    h1: 'Invert PDF colours on your phone — no app needed',
    answer:
      'Open this page in Chrome (Android) or Safari (iPhone), tap Choose PDF, and download the white version. Phone “invert colours” settings only change the screen, not the file you print — this changes the PDF itself.',
    description:
      'Turn a dark PDF white on iPhone or Android without installing an app. Works in Chrome or Safari, saves a printable A4 PDF, no upload, free.',
    eyebrow: 'iPhone & Android',
    linkText: 'Invert PDF colours on phone',
    intro:
      'Most notes arrive on your phone — Telegram, WhatsApp, the coaching app. You don’t need a laptop or an app to make them printable: the converter runs right in your phone browser.',
    sections: [
      {
        h2: 'On Android',
        body: [
          'Download the PDF to your phone, open this page in Chrome, tap Choose PDF and pick it from Downloads (or Telegram/WhatsApp folder). Tap Download — the white PDF is saved to Downloads, ready to send to the print shop.',
        ],
      },
      {
        h2: 'On iPhone or iPad',
        body: [
          'Save the PDF to Files first (Share → Save to Files). Open this page in Safari, tap Choose PDF, pick it from Files, then download. The white PDF lands in Files → Downloads.',
          'Smart Invert and Classic Invert in iPhone settings only flip the screen — anything you print or share stays dark.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do I need to install an app?',
        a: 'No. It works in Chrome or Safari on any phone. Nothing is installed and the PDF is not uploaded.',
      },
      {
        q: 'Why doesn’t my phone’s invert colours setting work for printing?',
        a: 'Accessibility invert only changes how the screen looks. The PDF file and the printout stay the same. You need to convert the file itself.',
      },
      {
        q: 'My phone is slow — will a big PDF work?',
        a: 'Yes. Choose Draft quality in Export for large files; it uses less memory and still prints clearly.',
      },
    ],
  },
  {
    slug: 'remove-coaching-logo-from-pdf',
    lang: 'en-IN',
    title: 'Remove Coaching Logo / Watermark Strip from PDF Notes',
    h1: 'Remove the coaching logo strip from your PDF notes',
    answer:
      'Turn on “Remove logo / watermark” in the converter, set how much of the top and bottom to erase, and every page is printed without the header or footer strip — while the notes are converted to white at the same time.',
    description:
      'Erase the header or footer logo strip from coaching PDF notes before printing, and turn dark pages white. Works on every page at once. In your browser, no upload.',
    eyebrow: 'Clean, logo-free prints',
    linkText: 'Remove coaching logo from PDF',
    intro:
      'Coaching PDFs often carry a logo bar, channel name or page footer on every slide. On paper it wastes ink and clutters your notes. The converter can wipe that strip off every page while making the notes print-ready.',
    sections: [
      {
        h2: 'How to remove the logo strip',
        body: [
          'Open your PDF in the converter, switch on “Remove logo / watermark”, then slide “Erase top” and “Erase bottom” until the logo bar disappears in the preview. The same setting applies to every page.',
          'Use the preview to check nothing important sits in that strip — you can always go back and reduce it.',
        ],
      },
      {
        h2: 'Good to know',
        body: [
          'This is for printing your own study copy. It removes a band at the top or bottom of each page; it doesn’t edit text or images in the middle of the page.',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I remove a watermark in the middle of the page?',
        a: 'The tool erases strips at the top and bottom of each page, where coaching logos usually sit. Marks in the middle of the page are left as they are.',
      },
      {
        q: 'Does it work on all pages at once?',
        a: 'Yes. Set it once and every selected page is cleaned the same way.',
      },
      {
        q: 'Is my PDF uploaded anywhere?',
        a: 'No. Everything runs in your browser and the file never leaves your device.',
      },
    ],
  },
  {
    slug: 'convert-pdf-without-uploading',
    lang: 'en-IN',
    title: 'Convert Dark PDF to White Without Uploading – Private & Free',
    h1: 'Convert dark PDFs to white without uploading them',
    answer:
      'This converter runs entirely in your browser: the PDF is opened and converted on your own phone or laptop and never sent to a server. There’s no upload wait, no file-size cap from a server, and it keeps working even if your internet drops after the page loads.',
    description:
      'Turn dark PDF notes white for printing with no upload — the file stays on your device. No size limit, no signup, works offline after loading. Free.',
    eyebrow: 'Private · on-device',
    linkText: 'Convert PDF without uploading',
    intro:
      'Most online PDF sites upload your file to their server, make you wait, cap the size, and then add their own watermark. Here the work happens on your device, so big coaching PDFs convert quickly and stay private.',
    sections: [
      {
        h2: 'Why no-upload is faster and safer',
        body: [
          'No upload means no waiting on slow mobile data and no server queue. Your notes, answer sheets or forms are never stored on anyone else’s computer.',
          'Because there’s no server limit, 200-page PDFs work too — the only limit is your device’s memory (choose Draft quality for very large files).',
        ],
      },
      {
        h2: 'How to check it yourself',
        body: [
          'Load the page, then turn on aeroplane mode and convert a PDF — it still works, because nothing is sent over the internet.',
        ],
      },
    ],
    faq: [
      {
        q: 'Is my PDF uploaded to your server?',
        a: 'No. The PDF is read and converted in your browser and never leaves your device.',
      },
      {
        q: 'Is there a file size limit?',
        a: 'There is no server limit. Very large files depend on your phone or laptop’s memory — use Draft quality if a big file is slow.',
      },
      {
        q: 'Is it free?',
        a: 'Your first PDF is free with no signup. Pro unlocks unlimited PDFs, logo removal and more slides per page.',
      },
    ],
  },
  {
    slug: 'ilovepdf-black-background-to-white',
    lang: 'en-IN',
    title: 'iLovePDF Black Background to White: Is There a Tool?',
    h1: 'Can iLovePDF change a black PDF background to white?',
    answer:
      'iLovePDF does not list a tool for changing or inverting a PDF’s background colour (checked December 2026). It is good for merging, splitting and compressing. To turn black pages white, use a colour converter like the one on this page.',
    description:
      'iLovePDF and Smallpdf list no black-to-white background tool. See what each one does, which free tools can invert a PDF, and convert your dark notes here.',
    eyebrow: 'iLovePDF & Smallpdf users',
    linkText: 'iLovePDF black background to white',
    intro:
      'Many students open iLovePDF or Smallpdf first, look for “background colour”, and don’t find it. Those sites edit and organise PDFs. Making dark notes printable is a different job, so here is what to use for each step.',
    sections: [
      {
        h2: 'What iLovePDF and Smallpdf do well',
        body: [
          'Both can merge, split, compress, rotate and convert PDFs to Word or JPG. If your notes are already white and you only need to join chapters or reduce the file size, they are a fine choice.',
          'Neither one lists an “invert colours” or “change background” tool on its tools page. Their grayscale or compress options will not turn a black page white either: black stays black.',
        ],
      },
      {
        h2: 'Which tools can turn a black PDF white?',
        body: [
          'PDF24 and PDFResizer both have a free colour inverter. They suit an ordinary PDF where you only want the colours swapped. PDF24 also keeps the text searchable, which our converter does not.',
          'Padhle Beta is made for coaching notes. It checks each page and flips only the dark ones, clears the leftover grey so it doesn’t print as a haze, fits everything to A4 and can put several slides on one sheet. Your first PDF is free, and unlimited PDFs need a paid pass.',
        ],
      },
      {
        h2: 'Using both together',
        body: [
          'Convert first, then merge or compress. Compressing a dark PDF first can blur thin handwriting, and that blur shows more once the page is white.',
          'You can also do it all here: the merge and compress tools on this site work on the converted file, without uploading it.',
        ],
      },
    ],
    seeAlso: {
      before: 'Choosing between the free inverters? See ',
      anchor: 'PDF24 vs PDFResizer vs PadhleBeta',
      slug: 'padhlebeta-vs-pdf24-vs-pdfresizer',
      after: '.',
    },
    faq: [
      {
        q: 'Does iLovePDF have an invert colours tool?',
        a: 'No such tool was listed on iLovePDF’s website in December 2026. Its tools cover merging, splitting, compressing, converting, editing and signing PDFs.',
      },
      {
        q: 'Can Smallpdf change a PDF background to white?',
        a: 'Smallpdf’s tools page did not list a background or invert-colour tool in December 2026. Use a PDF colour inverter instead, such as the converter on this page.',
      },
      {
        q: 'Is Padhle Beta connected to iLovePDF or Smallpdf?',
        a: 'No. Padhle Beta is a separate website for Indian students. iLovePDF, Smallpdf, PDF24 and PDFResizer belong to their own owners and are named here only to compare what they do.',
      },
      {
        q: 'Is my PDF uploaded when I convert it here?',
        a: 'No. The conversion happens in your browser, so the PDF stays on your phone or laptop.',
      },
    ],
  },
  {
    slug: 'white-pdf-to-dark-mode',
    lang: 'en-IN',
    title: 'White PDF to Dark Mode: Make PDF Background Black',
    h1: 'Turn a white PDF into dark mode for night reading',
    answer:
      'To make a white PDF black, open it in the converter on this page. Every page is inverted, so white paper turns black and black text turns white. Download the dark copy and read it in any PDF app.',
    description:
      'Change a PDF background from white to black for night study. Get a dark-mode copy of NCERT chapters or notes that works in any PDF app. No upload.',
    eyebrow: 'White → black',
    linkText: 'White PDF to dark mode',
    intro:
      'Late-night revision on a bright white page is hard on the eyes. If your PDF app has no night mode, make a dark copy of the file itself. It then stays dark on your phone, tablet or laptop.',
    sections: [
      {
        h2: 'How to make the background black',
        body: [
          'Choose your PDF in the converter. On this page it is already set to invert every page, so a white page becomes black with light text. If a few pages were dark to begin with, set those back in the page list so they don’t turn white.',
        ],
      },
      {
        h2: 'Try your PDF app’s night mode first',
        body: [
          'Some PDF readers have a night or dark mode that changes the page while you read. If yours does, that is quicker, and it keeps the text searchable. A converted copy helps when your app has no such mode, or when you want to share a dark version.',
        ],
      },
      {
        h2: 'Don’t print the dark copy',
        body: [
          'A black page uses a lot of ink or toner. Keep the original white PDF for printing and use the dark one only on screen.',
        ],
      },
    ],
    seeAlso: {
      before: 'Need the opposite? Use the ',
      anchor: 'black background PDF to white converter',
      slug: 'black-background-pdf-to-white',
      after: ' before you print.',
    },
    faq: [
      {
        q: 'How do I change a PDF background from white to black?',
        a: 'Open the PDF in the converter on this page. It inverts every page, giving you a black background with light text, and you can download the result.',
      },
      {
        q: 'What happens to photos and diagrams?',
        a: 'They are inverted along with the page, so photos look like negatives. Line diagrams and graphs stay easy to read.',
      },
      {
        q: 'Can I change it back to white?',
        a: 'Yes, by converting it again, but it is better to keep your original file, which stays unchanged on your device.',
      },
    ],
    defaults: { mode: 'all' },
  },
  {
    slug: 'black-pdf-white-karne-wala-app',
    lang: 'hi-IN',
    title: 'Black PDF ko White Karne Wala App? Bina App ke Karein',
    h1: 'Black PDF ko white karne wala app kaunsa hai?',
    answer:
      'Iske liye app download karne ki zaroorat nahi hai. Is page par apni PDF chunein, kaale pages white ho jaate hain aur nayi PDF phone me save ho jaati hai. Pehli PDF free hai.',
    description:
      'Black PDF ko white karne ke liye app dhoondh rahe ho? Bina app install kiye phone ke browser me karein. Pehli PDF free, file upload nahi hoti.',
    eyebrow: 'App ki zaroorat nahi',
    linkText: 'Black PDF white karne wala app',
    intro:
      'Play Store par bahut saare PDF apps hain, lekin zyada tar PDF padhne, jodne ya scan karne ke liye bane hain. Kaale notes ko print ke layak banane ke liye phone ka browser hi kaafi hai.',
    sections: [
      {
        h2: 'Phone me kaise karein',
        body: [
          'Pehle notes ki PDF phone me save karein. Phir ye page Chrome ya Safari me kholein, PDF chunein aur Download dabayein. White PDF aapke Downloads folder me aa jaati hai. Use WhatsApp se print shop ko bhej sakte ho.',
        ],
      },
      {
        h2: 'App install karne se pehle ye dekhein',
        body: [
          'Kya app sach me PDF ka background badalta hai, ya sirf screen ko dark ya light dikhata hai? Sirf screen badalne wale app se print kaala hi aayega.',
          'Kya app aapki file apne server par upload karta hai? Aur kya wo download ki hui PDF par apna watermark lagata hai? Install karne se pehle reviews aur permissions zaroor dekhein.',
        ],
      },
      {
        h2: 'Kya ye poori tarah free hai?',
        body: [
          'Pehli PDF free hai, bina sign-in ke. Uske baad unlimited PDF ke liye Pro pass lena hota hai. Payment ek baar ki hoti hai, apne aap dobara paisa nahi katta. Agar sirf simple colour invert chahiye, to PDF24 jaisi free website bhi kaam aa sakti hai.',
        ],
      },
      {
        h2: 'Home screen par app jaisa icon',
        body: [
          'Chrome ke menu me “Add to Home screen” dabayein. PadhleBeta ka icon phone par aa jayega aur ek tap me khulega, bina Play Store ke.',
        ],
      },
    ],
    seeAlso: {
      before: 'Poora tareeka step by step chahiye? Padhein: ',
      anchor: 'PDF ka background white kaise kare',
      slug: 'pdf-background-white-kaise-kare',
      after: '.',
    },
    faq: [
      {
        q: 'Black PDF ko white karne ke liye kaunsa app chahiye?',
        a: 'Koi app nahi chahiye. PadhleBeta phone ke browser me chalta hai: PDF chunein, kaale pages white ho jaate hain, phir download karein.',
      },
      {
        q: 'Kya ye iPhone aur Android dono me chalega?',
        a: 'Haan. Android me Chrome aur iPhone me Safari use karein.',
      },
      {
        q: 'Kya meri PDF kahin upload hoti hai?',
        a: 'Nahi. PDF aapke phone me hi convert hoti hai, kisi server par nahi jaati.',
      },
      {
        q: 'Kya ye free hai?',
        a: 'Pehli PDF free hai aur sign-in bhi nahi chahiye. Zyada PDF ke liye Pro pass hai, jiska daam pricing page par likha hai.',
      },
    ],
  },
  {
    slug: 'padhlebeta-vs-pdf24-vs-pdfresizer',
    lang: 'en-IN',
    title: 'PDF24 vs PDFResizer vs PadhleBeta: Black PDF to White',
    h1: 'PDF24, PDFResizer or PadhleBeta for black notes?',
    answer:
      'For a PDF where every page is black, the free inverters on PDF24 and PDFResizer do the job. For coaching notes that mix black and white pages, PadhleBeta flips only the dark ones, clears the grey haze and fits slides to A4.',
    description:
      'Honest comparison of free alternatives for turning black PDF notes white: PDF24, PDFResizer and PadhleBeta. Price, mixed pages, A4 fitting and searchable text.',
    eyebrow: 'Free alternatives compared',
    linkText: 'PDF24 vs PDFResizer vs PadhleBeta',
    intro:
      'Looking for a free alternative before you pay for anything? Fair enough. Here is what each tool’s own page said in December 2026, and which one suits which kind of notes. PadhleBeta is our tool, so test your own PDF and decide.',
    sections: [
      {
        h2: 'Price and limits',
        body: [
          'PDF24 is free, paid for by advertising, and says it has no limits. PDFResizer’s inverter is also free, with no watermark and no file-size limit according to its page.',
          'PadhleBeta gives you the first PDF free without sign-in. After that, unlimited PDFs need a one-time pass, with no auto-renewal.',
        ],
      },
      {
        h2: 'Notes with both black and white pages',
        body: [
          'This is the biggest difference. Coaching PDFs often have black board pages next to white question sheets. A plain inverter swaps every colour on every page, so the white sheets come out black.',
          'PadhleBeta measures each page first and flips only the dark ones. You can still change any page by hand.',
        ],
      },
      {
        h2: 'Grey haze and ink',
        body: [
          'Many “black” boards are really dark grey, so a straight inversion gives light grey paper, and the printer still puts ink on it. PadhleBeta has a clean-up step that pushes that grey to pure white.',
        ],
      },
      {
        h2: 'Slides per page',
        body: [
          'PadhleBeta fits pages to A4 and can place several slides on one sheet in the same step. PDF24 and PDFResizer have separate tools for putting multiple pages on a sheet.',
        ],
      },
      {
        h2: 'Where the others are better',
        body: [
          'PDF24 says its dark mode keeps text searchable and photos in their real colours. PadhleBeta’s pages are saved as pictures, so you can’t search or copy the text. For making a reading copy of a typed book, PDF24 is the better pick.',
        ],
      },
      {
        h2: 'Privacy',
        body: [
          'All three say the colour change runs in your browser, so the PDF is not uploaded for that step.',
        ],
      },
    ],
    faq: [
      {
        q: 'Is there a free alternative to PadhleBeta?',
        a: 'Yes. PDF24 and PDFResizer have free PDF colour inverters. They suit PDFs where every page is dark. For mixed black and white coaching notes, PadhleBeta flips only the dark pages, and the first PDF is free.',
      },
      {
        q: 'Why did my white pages turn black?',
        a: 'The tool inverted every page. Use one that checks each page first, or set the white pages to stay as they are before you download.',
      },
      {
        q: 'Which tool saves the most ink?',
        a: 'The one that leaves the paper truly white. If the background is still light grey after converting, the printer uses ink on the whole page, so check the result before printing.',
      },
    ],
  },
  {
    slug: 'screenshot-to-pdf-notes',
    lang: 'en-IN',
    images: true,
    title: 'Screenshot to PDF Notes – Lecture Screenshots, White A4',
    h1: 'Turn lecture screenshots into PDF notes',
    answer:
      'Choose all your lecture screenshots at once. Each one becomes a page, dark screens turn white, and you can fit up to 64 on one A4 sheet before you download the PDF.',
    description:
      'Combine lecture screenshots into one PDF. Dark screens turn white, pen colours stay, several fit on an A4 page. Nothing is uploaded. First PDF is free.',
    eyebrow: 'Screenshots → printable notes',
    linkText: 'Screenshot to PDF notes',
    intro:
      'Screenshots from a video class pile up in the gallery and never get revised. Put a whole chapter in one PDF, in order, clean enough to print and write on.',
    defaults: { perSheet: '4' },
    sections: [
      {
        h2: 'How to make PDF notes from screenshots',
        body: [
          'Tap “Choose screenshots” and select every screenshot of the chapter. Untick the ones you don’t need. To change the order, drag the small pages on a laptop.',
          'Pick how many go on one sheet, check the “Printed sheet” view, then download. You can add a PDF to the same file too, such as the teacher’s own notes.',
        ],
      },
      {
        h2: 'Why not just use a normal image to PDF tool?',
        body: [
          'A normal converter keeps the screenshot as it is. If the class had a black board, the PDF has a black page, and the printer covers the whole sheet in ink.',
          'Here, dark screenshots become white pages with dark writing. Red, green and blue pens keep their colour, and yellow is printed darker so you can read it on paper. White screenshots stay as they are.',
        ],
      },
      {
        h2: 'How many screenshots per page?',
        body: [
          'For wide screenshots from a laptop or a phone held sideways, 2 or 4 per A4 sheet is easy to read. Use 6 or more only for quick revision. For tall phone screenshots, start with 2 and check the preview.',
        ],
      },
      {
        h2: 'Cut out the phone bar and player buttons',
        body: [
          'In Layout, “Page crop” trims the edges of every screenshot by the same amount. For one page, use White-out to cover a logo, a chat box or the play button.',
          'Screenshots look best when the video is full screen, at the highest quality, with the controls hidden.',
        ],
      },
      {
        h2: 'Your screenshots stay with you',
        body: [
          'The PDF is made inside your browser and the screenshots are not uploaded. Use it for your own study, and don’t share paid course material.',
        ],
      },
    ],
    faq: [
      {
        q: 'How do I convert multiple screenshots to one PDF?',
        a: 'Choose all the screenshots together on this page. They open as pages in one file. Pick how many go on a sheet and download one PDF.',
      },
      {
        q: 'Is it free?',
        a: 'The first PDF is free without signing in. After that, unlimited PDFs need a one-time Pro pass, with no auto-renewal.',
      },
      {
        q: 'Can I turn YouTube lecture screenshots into notes?',
        a: 'Yes. Take the screenshots yourself while watching, then choose them here. The tool does not download anything from YouTube.',
      },
      {
        q: 'Will black screenshots print in white?',
        a: 'Yes. Dark screenshots are detected and turned white. You can switch this on or off for any page.',
      },
      {
        q: 'Can I copy or search the text in the PDF?',
        a: 'No. Every page is a picture, so the text can’t be searched. It is made for reading and printing.',
      },
      {
        q: 'Does it work on a phone?',
        a: 'Yes, in Chrome on Android and Safari on iPhone. Use PNG or JPG screenshots. For a very long chapter, make two smaller PDFs if the phone slows down.',
      },
    ],
  },
];

export function getIntent(slug: string): Intent | undefined {
  return intents.find((i) => i.slug === slug);
}
