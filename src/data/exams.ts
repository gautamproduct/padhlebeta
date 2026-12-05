/**
 * Indian Competitive Exam photo, signature, thumb impression & document PDF
 * specifications — powers the Exam Photo Resizer, Signature Cleaner,
 * Exact-KB PDF Compressor, and programmatic /exam-tools/<slug>/ pages.
 *
 * Always verify final upload rules against the active exam notification.
 */

export type ExamSpecRule = {
  kind: 'photo' | 'signature' | 'thumb' | 'declaration' | 'pdf';
  label: string;
  widthPx: number;
  heightPx: number;
  physicalSize: string;
  minKb: number;
  maxKb: number;
  format: 'jpg' | 'pdf';
  dpi?: number;
  notes: string;
};

export type ExamProfile = {
  slug: string;
  name: string;
  fullName: string;
  conductingBody: string;
  category: 'UPSC & Civil Services' | 'SSC & Govt' | 'Medical & Engineering' | 'Banking & Insurance' | 'MBA, Law & PG' | 'Railways & Defence';
  tagline: string;
  seoTitle: string;
  metaDescription: string;
  specs: readonly ExamSpecRule[];
  tips: readonly string[];
  faq: readonly { q: string; a: string }[];
};

export const examProfiles: readonly ExamProfile[] = [
  {
    slug: 'upsc',
    name: 'UPSC',
    fullName: 'UPSC CSE / NDA / CDS / CAPF',
    conductingBody: 'Union Public Service Commission (upsconline.nic.in)',
    category: 'UPSC & Civil Services',
    tagline: 'Photo, Signature & Document PDF Resizer for UPSC OTR and Prelims/Mains Forms',
    seoTitle: 'UPSC Photo & Signature Resizer Online – 20-300 KB (Free)',
    metaDescription:
      'Resize photo, signature & ID PDF for UPSC CSE, NDA, CDS, and OTR to exact 350×350–1000×1000 px and 20–300 KB JPG limits. 100% browser-based, no upload.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph (OTR / Prelims)',
        widthPx: 550,
        heightPx: 550,
        physicalSize: 'Square / 350×350 to 1000×1000 px',
        minKb: 20,
        maxKb: 300,
        format: 'jpg',
        dpi: 200,
        notes: 'Plain white background, 3/4th face visible. Recent UPSC notifications also allow Name & Date printed below photo.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 550,
        heightPx: 350,
        physicalSize: '350×350 to 1000×1000 px',
        minKb: 20,
        maxKb: 300,
        format: 'jpg',
        dpi: 200,
        notes: 'Sign with black ink on plain white unruled paper.',
      },
      {
        kind: 'pdf',
        label: 'Photo ID / Certificate PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 300,
        format: 'pdf',
        notes: 'Aadhaar / PAN / Category / PwBD PDF must stay within 20 KB to 300 KB.',
      },
    ],
    tips: [
      'UPSC OTR rejects photos smaller than 20 KB or larger than 300 KB — our resizer locks output strictly between 20 KB and 300 KB.',
      'Use black ink on unruled white paper for your signature, then run Background Cleanup to remove shadows.',
      'Check if the current cycle requires candidate name & date of photograph printed on the white bottom strip.',
    ],
    faq: [
      {
        q: 'What is the exact UPSC photo size in pixels and KB?',
        a: 'UPSC accepts JPG images between 20 KB and 300 KB with dimensions between 350×350 px and 1000×1000 px. Our UPSC preset outputs 550×550 px JPG cleanly inside 20–300 KB.',
      },
      {
        q: 'What size should the UPSC ID proof PDF be?',
        a: 'UPSC photo ID and certificate PDFs must be between 20 KB and 300 KB. Use our Exact-KB PDF Compressor with the 250 KB preset.',
      },
      {
        q: 'Are my UPSC documents uploaded to any server?',
        a: 'No. All resizing and PDF compression happen locally inside your browser.',
      },
    ],
  },
  {
    slug: 'ssc',
    name: 'SSC',
    fullName: 'SSC CGL / CHSL / MTS / GD / CPO',
    conductingBody: 'Staff Selection Commission (ssc.gov.in)',
    category: 'SSC & Govt',
    tagline: 'Signature (10–20 KB) & Photo (20–50 KB) Resizer for SSC Portals',
    seoTitle: 'SSC Photo & Signature Resizer – 20-50 KB & 10-20 KB (Free)',
    metaDescription:
      'Resize SSC CGL, CHSL, MTS & GD signature to 10–20 KB (4.0×2.0 cm) and photo to 20–50 KB (3.5×4.5 cm) instantly in your browser. Zero upload.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '3.5 cm × 4.5 cm',
        minKb: 20,
        maxKb: 50,
        format: 'jpg',
        dpi: 100,
        notes: 'Without spectacles/cap, both ears visible, plain light background. Note: new ssc.gov.in uses live capture for photo on desktop/app.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 400,
        heightPx: 200,
        physicalSize: '4.0 cm × 2.0 cm',
        minKb: 10,
        maxKb: 20,
        format: 'jpg',
        dpi: 100,
        notes: 'Horizontal orientation, black/blue ink on white paper. Must be strictly between 10 KB and 20 KB (not blurred).',
      },
    ],
    tips: [
      'SSC strictly rejects blurred or tiny (<10 KB) signatures — use our Signature Cleaner + 10–20 KB lock.',
      'Keep horizontal 2:1 aspect ratio (4.0 cm × 2.0 cm) so the signature is never stretched.',
    ],
    faq: [
      {
        q: 'How do I resize an SSC signature to 10–20 KB and 4×2 cm?',
        a: 'Select the SSC Signature preset, upload your signature photo, and click Resize. It crops/fits to 400×200 px (4.0×2.0 cm ratio) and compresses strictly between 10 KB and 20 KB.',
      },
      {
        q: 'What are the SSC photo dimensions and KB limit?',
        a: 'SSC photo specifications are 3.5 cm × 4.5 cm in JPEG format between 20 KB and 50 KB.',
      },
    ],
  },
  {
    slug: 'neet',
    name: 'NEET UG',
    fullName: 'NEET UG (NTA)',
    conductingBody: 'National Testing Agency (neet.nta.nic.in)',
    category: 'Medical & Engineering',
    tagline: 'Passport Photo, 4×6 Postcard Photo, Signature & Thumb Impression Resizer for NEET',
    seoTitle: 'NEET Photo, Postcard & Signature Resizer – NTA Specs (Free)',
    metaDescription:
      'Resize NEET UG passport photo (10–200 KB), 4×6 postcard photo, signature (4–30 KB), thumb impression & PwD/category PDF (50–300 KB) free in your browser.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph (with Name & Date)',
        widthPx: 413,
        heightPx: 531,
        physicalSize: '3.5 cm × 4.5 cm (80% face)',
        minKb: 10,
        maxKb: 200,
        format: 'jpg',
        dpi: 300,
        notes: 'White background, 80% face coverage, Name & Date of photograph printed at bottom.',
      },
      {
        kind: 'photo',
        label: 'Postcard Photograph (4×6 inch)',
        widthPx: 1200,
        heightPx: 1800,
        physicalSize: '4 inch × 6 inch',
        minKb: 10,
        maxKb: 200,
        format: 'jpg',
        dpi: 300,
        notes: 'Same photo as passport size scaled cleanly to 4×6 inch (10–200 KB JPG).',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '4–30 KB JPG',
        minKb: 4,
        maxKb: 30,
        format: 'jpg',
        notes: 'Running hand (not ALL CAPS) on white paper in black ink.',
      },
      {
        kind: 'thumb',
        label: 'Left & Right Hand Fingers / Thumb Impression',
        widthPx: 600,
        heightPx: 450,
        physicalSize: '10–200 KB JPG',
        minKb: 10,
        maxKb: 200,
        format: 'jpg',
        notes: 'Blue ink on white paper; ensure ridges are clearly visible.',
      },
      {
        kind: 'pdf',
        label: 'Class 10 / Category / PwBD Certificate PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: '50–300 KB PDF',
        minKb: 50,
        maxKb: 300,
        format: 'pdf',
        notes: 'Scanned PDF must be 50 KB to 300 KB.',
      },
    ],
    tips: [
      'NEET requires both a Passport size photo and a 4×6 Postcard photo from the same click — generate both in seconds.',
      'Use our Photo with Name & Date tool if your studio copy doesn’t have the date strip.',
    ],
    faq: [
      {
        q: 'What is the NEET UG postcard photo size in pixels and KB?',
        a: 'NEET 4×6 inch postcard photo is 1200×1800 px (at 300 DPI) or 4:6 ratio in JPG format, strictly between 10 KB and 200 KB.',
      },
      {
        q: 'What is the NEET signature size limit?',
        a: 'NEET UG signature must be in JPG format between 4 KB and 30 KB in running handwriting (not capital letters).',
      },
    ],
  },
  {
    slug: 'jee-main',
    name: 'JEE Main',
    fullName: 'JEE Main (NTA)',
    conductingBody: 'National Testing Agency (jeemain.nta.nic.in)',
    category: 'Medical & Engineering',
    tagline: 'NTA Photo (10–200 KB), Signature (4–30 KB) & Certificate PDF Resizer for JEE Main',
    seoTitle: 'JEE Main Photo & Signature Resizer – 10-200 KB NTA Specs',
    metaDescription:
      'Resize JEE Main passport photo (10–200 KB), signature (4–30 KB), and PwD/category PDF (50–300 KB) to exact NTA specs in your browser. Free, no upload.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 413,
        heightPx: 531,
        physicalSize: '3.5 cm × 4.5 cm',
        minKb: 10,
        maxKb: 200,
        format: 'jpg',
        dpi: 300,
        notes: '80% face visible (without mask), ears visible, white background.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '4–30 KB JPG',
        minKb: 4,
        maxKb: 30,
        format: 'jpg',
        notes: 'Black ink on white paper, running handwriting (avoid block capitals).',
      },
      {
        kind: 'pdf',
        label: 'Category / PwD / UDID PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: '50–300 KB PDF',
        minKb: 50,
        maxKb: 300,
        format: 'pdf',
        notes: 'Valid PDF between 50 KB and 300 KB.',
      },
    ],
    tips: [
      'Avoid wearing tinted glasses or caps; white background ensures smooth NTA face verification.',
      'Keep your signature file between 10 KB and 25 KB so it stays sharp yet well under the 30 KB ceiling.',
    ],
    faq: [
      {
        q: 'What is the JEE Main photo size in KB?',
        a: 'NTA JEE Main requires a JPG/JPEG photograph between 10 KB and 200 KB with 80% face coverage on a white background.',
      },
      {
        q: 'What is the JEE Main signature size?',
        a: 'The scanned signature for JEE Main must be a JPG file between 4 KB and 30 KB.',
      },
    ],
  },
  {
    slug: 'gate',
    name: 'GATE',
    fullName: 'GATE & IIT JAM',
    conductingBody: 'Organizing IIT / IISc (GOAPS Portal)',
    category: 'Medical & Engineering',
    tagline: 'GATE GOAPS Photo (480×640 px, 5–200 KB) & Signature (560×160 px, 3–100 KB) Resizer',
    seoTitle: 'GATE Photo & Signature Resizer – GOAPS Pixel & KB Specs',
    metaDescription:
      'Resize GATE & JAM photograph (up to 480×640 px, 5–200 KB) and signature (160×560 px, 3–100 KB) to exact GOAPS rules. Instant client-side tool.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 480,
        heightPx: 640,
        physicalSize: '3.5 cm × 4.5 cm (Min 240×320, Max 480×640 px)',
        minKb: 5,
        maxKb: 200,
        format: 'jpg',
        notes: 'Aspect ratio 0.66 to 0.89; white background; face occupying 60–70% of height.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 560,
        heightPx: 160,
        physicalSize: '2 cm × 7 cm (Min 80×280, Max 160×560 px)',
        minKb: 3,
        maxKb: 100,
        format: 'jpg',
        notes: 'Strict rectangular box ratio (~3.5:1); black or dark blue pen on white paper.',
      },
    ],
    tips: [
      'GOAPS strictly checks aspect ratio (7:2 for signature, ~3:4 for photo) — never upload a square signature.',
      'Use our Signature Cleaner to turn off-white phone camera backgrounds into pure white.',
    ],
    faq: [
      {
        q: 'What are the exact GATE photo dimensions in pixels?',
        a: 'GOAPS requires a JPEG photograph between 240×320 px and 480×640 px, 5 KB to 200 KB in size.',
      },
      {
        q: 'Why does GATE reject my signature?',
        a: 'Usually because the aspect ratio isn’t close to 2:7 (width:height around 3.5:1) or the file is outside 3–100 KB. Our GATE Signature preset locks 560×160 px automatically.',
      },
    ],
  },
  {
    slug: 'cuet',
    name: 'CUET',
    fullName: 'CUET UG & CUET PG (NTA)',
    conductingBody: 'National Testing Agency (cuet.nta.nic.in)',
    category: 'MBA, Law & PG',
    tagline: 'Photo (10–200 KB), Signature (4–30 KB) & Certificate PDF Resizer for CUET',
    seoTitle: 'CUET Photo, Signature & PDF Resizer – NTA Specs (Free)',
    metaDescription:
      'Resize CUET UG & PG photo (10–200 KB), signature (4–30 KB), and category/EWS certificate PDF (50–300 KB) free in your browser.',
    specs: [
      {
        kind: 'photo',
        label: 'Photograph',
        widthPx: 413,
        heightPx: 531,
        physicalSize: '10–200 KB JPG',
        minKb: 10,
        maxKb: 200,
        format: 'jpg',
        notes: 'Recent colour/B&W photo with 80% face visible against white background.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '4–30 KB JPG',
        minKb: 4,
        maxKb: 30,
        format: 'jpg',
        notes: 'Scanned signature in JPG/JPEG between 4 KB and 30 KB.',
      },
      {
        kind: 'pdf',
        label: 'Category / PwBD Certificate PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: '50–300 KB PDF',
        minKb: 50,
        maxKb: 300,
        format: 'pdf',
        notes: 'PDF size must be 50 KB to 300 KB.',
      },
    ],
    tips: ['Always use JPG for CUET photo & signature — PNG uploads fail on NTA portals.'],
    faq: [
      {
        q: 'What is the CUET UG/PG photo and signature size?',
        a: 'CUET follows standard NTA norms: JPG photo between 10–200 KB and JPG signature between 4–30 KB.',
      },
    ],
  },
  {
    slug: 'ibps',
    name: 'IBPS & SBI',
    fullName: 'IBPS PO / Clerk / RRB / SBI PO / RBI',
    conductingBody: 'IBPS / State Bank of India',
    category: 'Banking & Insurance',
    tagline: 'Photo (20–50 KB), Signature (10–20 KB), Left Thumb & Handwritten Declaration Resizer',
    seoTitle: 'IBPS & SBI Photo, Signature, Thumb & Declaration Resizer',
    metaDescription:
      'Resize IBPS & SBI PO/Clerk photo (200×230 px, 20–50 KB), signature (140×60 px, 10–20 KB), left thumb (20–50 KB) & handwritten declaration (50–100 KB).',
    specs: [
      {
        kind: 'photo',
        label: 'Photograph',
        widthPx: 200,
        heightPx: 230,
        physicalSize: '4.5 cm × 3.5 cm (200×230 px)',
        minKb: 20,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Light/white background; 20–50 KB JPG.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 140,
        heightPx: 60,
        physicalSize: '140×60 px (10–20 KB)',
        minKb: 10,
        maxKb: 20,
        format: 'jpg',
        dpi: 200,
        notes: 'Black ink on white paper; NOT in CAPITAL letters.',
      },
      {
        kind: 'thumb',
        label: 'Left Thumb Impression',
        widthPx: 240,
        heightPx: 240,
        physicalSize: '240×240 px (3×3 cm)',
        minKb: 20,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Black or blue ink on white paper, 20–50 KB JPG.',
      },
      {
        kind: 'declaration',
        label: 'Handwritten Declaration',
        widthPx: 800,
        heightPx: 400,
        physicalSize: '800×400 px (10×5 cm)',
        minKb: 50,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: 'Written in English in candidate’s own handwriting with black ink on white paper, 50–100 KB.',
      },
    ],
    tips: [
      'Banking portals are notorious for rejecting handwritten declarations if shadows or grey paper inflate/distort legibility — use our Clean White Paper toggle.',
      'Ensure signature is in normal running hand (never all caps).',
    ],
    faq: [
      {
        q: 'What is the IBPS handwritten declaration pixel and KB size?',
        a: 'IBPS specifies 800×400 px (10 cm × 5 cm at 200 DPI) in JPG format between 50 KB and 100 KB.',
      },
      {
        q: 'What is the IBPS left thumb impression size?',
        a: 'Left thumb impression for IBPS/SBI is 240×240 px (3 cm × 3 cm at 200 DPI) between 20 KB and 50 KB in JPG format.',
      },
    ],
  },
  {
    slug: 'rrb',
    name: 'RRB Railways',
    fullName: 'RRB NTPC / ALP / Group D / JE',
    conductingBody: 'Railway Recruitment Boards',
    category: 'Railways & Defence',
    tagline: 'RRB Photo (35×45 mm, 30–70 KB) & Signature (30–70 KB) Resizer',
    seoTitle: 'RRB Photo & Signature Resizer – NTPC / ALP / Group D Specs',
    metaDescription:
      'Resize Railway RRB NTPC, ALP & Group D photo (320×240+ / 35×45 mm, 30–70 KB) and signature (30–70 KB) in seconds. Free browser tool.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '35 mm × 45 mm (min 320×240 px)',
        minKb: 30,
        maxKb: 70,
        format: 'jpg',
        dpi: 100,
        notes: 'Plain white background; 30–70 KB JPG (older notifications used 20–50 KB; preset hits 45 KB sweet spot compatible with both!).',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '50 mm × 20 mm (min 140×60 px)',
        minKb: 30,
        maxKb: 70,
        format: 'jpg',
        dpi: 100,
        notes: 'Running hand in black/blue ink on white paper.',
      },
    ],
    tips: [
      'A 40–48 KB output works seamlessly across both 20–50 KB and 30–70 KB RRB cycles.',
    ],
    faq: [
      {
        q: 'What is the RRB NTPC photo and signature KB requirement?',
        a: 'Recent RRB CEN notifications specify JPG photo and signature between 30 KB and 70 KB (with 35×45 mm photo ratio and 50×20 mm signature box).',
      },
    ],
  },
];

export function getExamProfile(slug: string): ExamProfile | undefined {
  return examProfiles.find((e) => e.slug === slug);
}
