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
  category:
    | 'Medical & Engineering'
    | 'UPSC & Civil Services'
    | 'Class 10 & 12 Boards'
    | 'SSC & Govt'
    | 'Railways & Defence'
    | 'Banking & Insurance'
    | 'MBA, Law & PG'
    | 'Teaching & State PSC'
    | 'Commerce & Finance';
  tagline: string;
  seoTitle: string;
  metaDescription: string;
  specs: readonly ExamSpecRule[];
  tips: readonly string[];
  faq: readonly { q: string; a: string }[];
};

export const examProfiles: readonly ExamProfile[] = [
  {
    slug: 'jee-main',
    name: 'JEE Main & Adv',
    fullName: 'JEE Main & JEE Advanced (NTA / IIT)',
    conductingBody: 'National Testing Agency & IITs (jeemain.nta.nic.in)',
    category: 'Medical & Engineering',
    tagline: 'Photo (10–200 KB), Signature (4–30 KB) & Certificate PDF Resizer for JEE Forms',
    seoTitle: 'JEE Main & Advanced Photo, Signature & PDF Resizer – NTA Specs',
    metaDescription:
      'Resize JEE Main & Advanced passport photo (10–200 KB), signature (4–30 KB), and PwD/category PDF (50–300 KB) to exact NTA specs in your browser. Free, no upload.',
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
    slug: 'neet',
    name: 'NEET UG & PG',
    fullName: 'NEET UG & NEET PG (NTA / NBE)',
    conductingBody: 'National Testing Agency (neet.nta.nic.in)',
    category: 'Medical & Engineering',
    tagline: 'Passport Photo, 4×6 Postcard Photo, Signature & Thumb Impression Resizer for NEET',
    seoTitle: 'NEET UG & PG Photo, Postcard & Signature Resizer – NTA Specs (Free)',
    metaDescription:
      'Resize NEET UG & PG passport photo (10–200 KB), 4×6 postcard photo, signature (4–30 KB), thumb impression & PwD/category PDF (50–300 KB) free in your browser.',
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
    slug: 'boards',
    name: 'Class 10 & 12 Boards',
    fullName: 'CBSE / ICSE / State Board Class 10 & 12 Exams',
    conductingBody: 'CBSE, CISCE & State Education Boards',
    category: 'Class 10 & 12 Boards',
    tagline: 'Board Form Photo, Admit Card, LOC Upload & Compartment Certificate PDF Resizer + NCERTs',
    seoTitle: 'Class 10 & 12 Board Exam Photo, Signature & PDF Resizer (CBSE/ICSE)',
    metaDescription:
      'Resize CBSE, ICSE & State Board Class 10/12 LOC photos (10–100 KB), private candidate signatures, compress marksheet PDFs, convert CGPA (9.5×) & read NCERTs.',
    specs: [
      {
        kind: 'photo',
        label: 'LOC / Private Candidate Photograph',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '3.5 cm × 4.5 cm (10–100 KB)',
        minKb: 10,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: 'Fits CBSE LOC, improvement/compartment forms, NIOS, ICSE & State Board registrations.',
      },
      {
        kind: 'signature',
        label: 'Candidate Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '3.5 cm × 1.5 cm (10–50 KB)',
        minKb: 10,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Dark ink on plain white paper; clean grey camera background automatically.',
      },
      {
        kind: 'pdf',
        label: 'DigiLocker Marksheet / TC / Migration PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 200,
        format: 'pdf',
        notes: 'Shrink scanned Class 10/12 marksheets under 100 KB or 200 KB for college counselling.',
      },
    ],
    tips: [
      'Convert dark Board coaching notes (Next Toppers, PW Udaan/Arjuna/Lakshya) to white A4 PDFs before printing.',
      'Convert Class 10 CBSE/State CGPA to percentage instantly using our CGPA to Percentage Calculator.',
    ],
    faq: [
      {
        q: 'Can I resize photos for CBSE private/compartment exam forms and school LOC?',
        a: 'Yes! The Class 10 & 12 Boards preset creates 3.5×4.5 cm (10–100 KB) JPGs that fit CBSE LOC, NIOS, ICSE, UP Board, Bihar Board, Maharashtra HSC/SSC & RBSE portals.',
      },
      {
        q: 'Can I download all Class 9–12 NCERT books PDF for board exam prep?',
        a: 'Yes — Padhle Beta hosts all 194 chapters of Class 9, 10, 11 and 12 NCERT textbooks free with zero login.',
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
    slug: 'state-psc',
    name: 'State PSC',
    fullName: 'State PSC (UPPSC / BPSC / RPSC / MPSC / WBCS / TNPSC)',
    conductingBody: 'State Public Service Commissions across India',
    category: 'Teaching & State PSC',
    tagline: 'Photo, Signature & Marksheet PDF Resizer for UPPSC, BPSC, RAS, MPSC, WBCS, KPSC & TNPSC',
    seoTitle: 'State PSC Photo & Signature Resizer – UPPSC, BPSC, RPSC, MPSC, WBCS',
    metaDescription:
      'Resize photo (35×45 mm, 20–50 KB), signature (10–30 KB) & certificate PDFs for UPPSC, BPSC, RPSC RAS, MPSC, WBCS, KPSC, TNPSC & OPSC forms locally.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '3.5 cm × 4.5 cm (UPPSC / BPSC / OTR standard)',
        minKb: 20,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Fits UPPSC, BPSC, RPSC, MPPSC, MPSC, WBCS, KPSC & OPSC standard OTR portals.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 300,
        heightPx: 120,
        physicalSize: '3.5 cm × 1.5 cm',
        minKb: 10,
        maxKb: 30,
        format: 'jpg',
        dpi: 200,
        notes: 'Black or blue ink signature on plain white unruled paper.',
      },
      {
        kind: 'pdf',
        label: 'Domicile / Category / Marksheet PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 200,
        format: 'pdf',
        notes: 'Most State PSC OTR portals require documents under 100 KB or 200 KB.',
      },
    ],
    tips: [
      'For UPPSC combined photo+signature canvas or BPSC webcam/upload cycles, keep custom width/height handy.',
      'Compress domicile and OBC/EWS PDFs under 200 KB using our Exact-KB PDF Compressor.',
    ],
    faq: [
      {
        q: 'Which State PSC exams does this preset work for?',
        a: 'It covers common 3.5×4.5 cm (20–50 KB) photo and 10–30 KB signature rules used by UPPSC, BPSC, RPSC RAS, MPPSC, MPSC, WBCS, KPSC, TNPSC, APPSC, and OPSC, plus Custom KB/pixel override.',
      },
    ],
  },
  {
    slug: 'cat-mba',
    name: 'CAT / MBA',
    fullName: 'CAT / XAT / SNAP / NMAT / CMAT (IIM & MBA)',
    conductingBody: 'IIMs / XLRI / NMIMS / NTA',
    category: 'MBA, Law & PG',
    tagline: 'Photo, Signature & EWS / NC-OBC Certificate PDF Resizer for CAT & B-School Forms',
    seoTitle: 'CAT & MBA Exam Photo, Signature & Certificate Resizer (Free)',
    metaDescription:
      'Resize CAT, XAT, SNAP, NMAT & CMAT passport photo (30×45 mm), signature & NC-OBC/EWS PDF cleanly inside your browser. Zero server uploads.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 450,
        heightPx: 580,
        physicalSize: '30 mm × 45 mm (20–200 KB)',
        minKb: 20,
        maxKb: 200,
        format: 'jpg',
        dpi: 300,
        notes: 'White or off-white background; not older than 6 months for CAT/XAT/CMAT.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 400,
        heightPx: 160,
        physicalSize: '80 mm × 35 mm',
        minKb: 10,
        maxKb: 80,
        format: 'jpg',
        dpi: 200,
        notes: 'Black/blue ink on white paper; clean grey background before uploading.',
      },
      {
        kind: 'pdf',
        label: 'Category / PwD / Marksheet PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 300,
        format: 'pdf',
        notes: 'Use Exact-KB PDF Compressor for NC-OBC, EWS, SC/ST, or degree uploads.',
      },
    ],
    tips: [
      'Use our Word & Character Counter before pasting your IIM SOP or MBA application essays.',
    ],
    faq: [
      {
        q: 'What photo dimensions does the IIM CAT form need?',
        a: 'CAT accepts JPG photographs with roughly a 30×45 mm aspect ratio (around 450×580 px works cleanly) well below the 1 MB limit (usually 20–200 KB uploads fastest cleanly).',
      },
    ],
  },
  {
    slug: 'clat-law',
    name: 'CLAT / AILET',
    fullName: 'CLAT / AILET / LSAT Law Entrance',
    conductingBody: 'Consortium of NLUs / NLU Delhi',
    category: 'MBA, Law & PG',
    tagline: 'Passport Photo, Signature & Category Certificate Resizer for Law Portals',
    seoTitle: 'CLAT & AILET Photo and Signature Resizer Online (Free)',
    metaDescription:
      'Resize CLAT and AILET passport photograph (20–100 KB), signature (10–50 KB), and NLU counselling PDF documents locally in seconds.',
    specs: [
      {
        kind: 'photo',
        label: 'Front-Facing Photograph',
        widthPx: 413,
        heightPx: 531,
        physicalSize: '3.5 cm × 4.5 cm (20–100 KB)',
        minKb: 20,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: 'Plain light/white background; clear eyes and ears visible without tinted glasses.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '3.5 cm × 1.5 cm',
        minKb: 10,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Clean dark ink signature on white unruled paper.',
      },
    ],
    tips: [
      'Save a copy of your resized CLAT photo — it works directly for NLU counselling too.',
    ],
    faq: [
      {
        q: 'What image format and size does CLAT accept?',
        a: 'CLAT accepts JPEG/JPG photographs and signatures neatly sized between 20–100 KB for photo and 10–50 KB for signature.',
      },
    ],
  },
  {
    slug: 'nda-cds',
    name: 'NDA / CDS / AFCAT',
    fullName: 'NDA / CDS / AFCAT / Agniveer (Defence)',
    conductingBody: 'UPSC / Indian Air Force / Army / Navy',
    category: 'Railways & Defence',
    tagline: 'Photo, Signature & ID PDF Resizer for Defence Exam Forms',
    seoTitle: 'NDA, CDS & AFCAT Photo, Signature & ID PDF Resizer Online',
    metaDescription:
      'Resize passport photo, signature & ID card PDF for UPSC NDA, CDS, AFCAT and Agniveer applications to exact portal KB and pixel limits.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 550,
        heightPx: 550,
        physicalSize: '350×350 to 1000×1000 px',
        minKb: 20,
        maxKb: 300,
        format: 'jpg',
        dpi: 200,
        notes: 'Fits NDA/CDS UPSC OTR (20–300 KB) — use Custom option for AFCAT/Agniveer 10–50 KB.',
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
        notes: 'Clean black ink signature on unruled white paper.',
      },
      {
        kind: 'pdf',
        label: 'Photo ID PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 300,
        format: 'pdf',
        notes: 'NDA/CDS requires clear Photo ID PDF within 20–300 KB.',
      },
    ],
    tips: [
      'AFCAT candidates can pick the Custom preset inside Exam Photo Resizer for exact 10–50 KB limits.',
    ],
    faq: [
      {
        q: 'Can I use this for both UPSC NDA/CDS and IAF AFCAT?',
        a: 'Yes! Use the NDA/CDS preset for UPSC OTR uploads, or toggle Custom dimensions/KB for AFCAT and Agniveer limits.',
      },
    ],
  },
  {
    slug: 'ctet-ugc-net',
    name: 'CTET / UGC NET',
    fullName: 'CTET / STET / UGC NET / CSIR NET / Teaching',
    conductingBody: 'CBSE / National Testing Agency (NTA)',
    category: 'Teaching & State PSC',
    tagline: 'Photo (10–100 KB) & Signature (4–30 KB) Resizer for Teaching & Research Forms',
    seoTitle: 'CTET & UGC NET Photo and Signature Resizer (10-100 KB)',
    metaDescription:
      'Resize CTET, STET, KVS, DSSSB, UGC NET and CSIR NET photo (10–100 KB / 200 KB) and signature (4–30 KB) cleanly with zero uploads.',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '3.5 cm × 4.5 cm',
        minKb: 10,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: '10–100 KB fits CTET and UGC NET / CSIR NET strictly.',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: '3.5 cm × 1.5 cm',
        minKb: 4,
        maxKb: 30,
        format: 'jpg',
        dpi: 200,
        notes: '4–30 KB JPG on plain white unruled paper.',
      },
    ],
    tips: [
      'Using 45–60 KB for photos guarantees compatibility across CBSE CTET, DSSSB, KVS, and NTA UGC NET portals.',
    ],
    faq: [
      {
        q: 'What is the signature KB limit for CTET and UGC NET?',
        a: 'Both CTET and NTA UGC NET accept JPG signatures between 4 KB and 30 KB with clear dark ink on white background.',
      },
    ],
  },
  {
    slug: 'rbi-sebi-lic',
    name: 'RBI / SEBI / LIC',
    fullName: 'RBI Grade B / SEBI / NABARD / LIC AAO',
    conductingBody: 'RBI / SEBI / NABARD / LIC (IBPS portal)',
    category: 'Banking & Insurance',
    tagline: 'Photo, Signature, Left Thumb & Handwritten Declaration Resizer for Regulatory & Insurance Exams',
    seoTitle: 'RBI Grade B, SEBI, NABARD & LIC Photo, Sign, Thumb & Declaration Resizer',
    metaDescription:
      'Resize RBI Grade B, SEBI, NABARD & LIC AAO photo (200×230, 20–50 KB), signature (10–20 KB), thumb (20–50 KB) & handwritten declaration (50–100 KB).',
    specs: [
      {
        kind: 'photo',
        label: 'Passport Photograph',
        widthPx: 200,
        heightPx: 230,
        physicalSize: '4.5 cm × 3.5 cm',
        minKb: 20,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Strict 200×230 px and 20–50 KB JPG.',
      },
      {
        kind: 'signature',
        label: 'Signature (No CAPITALS)',
        widthPx: 140,
        heightPx: 60,
        physicalSize: '140×60 px',
        minKb: 10,
        maxKb: 20,
        format: 'jpg',
        dpi: 200,
        notes: 'Must be black ink on white paper in running hand.',
      },
      {
        kind: 'declaration',
        label: 'Handwritten Declaration',
        widthPx: 800,
        heightPx: 400,
        physicalSize: '800×400 px',
        minKb: 50,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: 'Black ink on plain white paper; clean background with Signature Cleaner.',
      },
    ],
    tips: [
      'RBI, SEBI, NABARD, and LIC follow IBPS upload rules — also check our IBPS Left Thumb & Declaration presets.',
    ],
    faq: [
      {
        q: 'Do RBI Grade B and LIC follow IBPS photo and declaration dimensions?',
        a: 'Yes, RBI Grade B, NABARD, SEBI, and LIC forms hosted on IBPS require 200×230 px photo (20–50 KB), 140×60 px signature (10–20 KB), and 800×400 px handwritten declaration (50–100 KB).',
      },
    ],
  },
  {
    slug: 'ca-cs-cma',
    name: 'ICAI CA / CS / CMA',
    fullName: 'ICAI CA / ICSI CS / ICMAI CMA SSP Forms',
    conductingBody: 'ICAI / ICSI / ICMAI',
    category: 'Commerce & Finance',
    tagline: 'SSP Photo, Signature & Self-Attested Marksheet PDF Compressor for CA/CS/CMA',
    seoTitle: 'ICAI CA SSP Photo, Signature & Document PDF Resizer (Free)',
    metaDescription:
      'Resize ICAI CA SSP, ICSI CS & CMA passport photo (20–100 KB), signature (10–50 KB), and compress self-attested marksheet PDFs cleanly locally.',
    specs: [
      {
        kind: 'photo',
        label: 'SSP / Exam Photo',
        widthPx: 350,
        heightPx: 450,
        physicalSize: '3.5 cm × 4.5 cm (20–100 KB)',
        minKb: 20,
        maxKb: 100,
        format: 'jpg',
        dpi: 200,
        notes: 'Clear colour passport photo on plain white background (no selfies/filters).',
      },
      {
        kind: 'signature',
        label: 'Signature',
        widthPx: 350,
        heightPx: 150,
        physicalSize: 'Black/Blue ink on white paper',
        minKb: 10,
        maxKb: 50,
        format: 'jpg',
        dpi: 200,
        notes: 'Use Signature Cleaner to make paper background spotless white.',
      },
      {
        kind: 'pdf',
        label: '10th / 12th / Articleship Marksheet PDF',
        widthPx: 0,
        heightPx: 0,
        physicalSize: 'A4 PDF',
        minKb: 20,
        maxKb: 300,
        format: 'pdf',
        notes: 'Compress self-attested scan PDFs under 200 KB or 300 KB without losing seal clarity.',
      },
    ],
    tips: [
      'Always preview your compressed PDF at 100% zoom before uploading to the ICAI SSP portal.',
    ],
    faq: [
      {
        q: 'Can I compress ICAI SSP marksheet and conversion PDFs cleanly?',
        a: 'Yes. Open our Exact-KB PDF Compressor, choose 200 KB or 300 KB, and download a crisp PDF with legible marks and seal.',
      },
    ],
  },
];

export function getExamProfile(slug: string): ExamProfile | undefined {
  return examProfiles.find((e) => e.slug === slug);
}
