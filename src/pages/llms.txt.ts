import { newTools } from '~/data/new-tools';
/**
 * llms.txt (https://llmstxt.org) — a plain-Markdown map of the site for AI
 * assistants and answer engines, generated from the same data as the pages.
 */
import { getCollection } from 'astro:content';
import { site, tools, toolCategories, type ToolCategory } from '~/data/site';
import { examProfiles } from '~/data/exams';
import { platforms } from '~/data/platforms';
import { hiPlatforms } from '~/data/platforms-hi';
import { ncertClasses, ncertPath, totalChapters, SESSION } from '~/data/ncert';
import { absUrl } from '~/lib/url';
import { intents } from '~/data/intents';
import { localized, LOCAL_LANGS, PAGE_MAP, type PageKey } from '~/data/localized';

export async function GET() {
  const posts = (await getCollection('blog', ({ data }) => !data.draft))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

  const toolGroups = (Object.keys(toolCategories) as ToolCategory[])
    .map((cat) => {
      const list = tools.filter((t) => t.category === cat);
      if (!list.length) return '';
      return `### ${toolCategories[cat]}\n\n${list
        .map((t) => `- [${t.name}](${absUrl(`/tools/${t.slug}/`)}): ${t.description}`)
        .join('\n')}`;
    })
    .filter(Boolean)
    .join('\n\n');

  const examList = examProfiles
    .map(
      (e) =>
        `- [${e.fullName} Photo, Signature & PDF Specs](${absUrl(`/exam-tools/${e.slug}/`)}): ${e.specs
          .map((s) => `${s.label}: ${s.physicalSize}, ${s.minKb}–${s.maxKb} KB ${s.format.toUpperCase()}`)
          .join(' | ')}`,
    )
    .join('\n');

  const ncert = ncertClasses
    .map((c) => {
      const subjects = c.subjects
        .map((s) => {
          const chapters = s.chapters
            .map(
              (ch) =>
                `  - [Chapter ${ch.n}: ${ch.title}${ch.book ? ` (${ch.book})` : ''}](${absUrl(ncertPath.chapter(c.cls, s.slug, ch.slug))}) — ${ch.pages} pages, PDF: ${absUrl(ch.file)}`,
            )
            .join('\n');
          return `- [NCERT Class ${c.cls} ${s.name}](${absUrl(ncertPath.subject(c.cls, s.slug))}): ${s.chapters.length} chapters\n${chapters}`;
        })
        .join('\n');
      return `### [NCERT Class ${c.cls}](${absUrl(ncertPath.cls(c.cls))})\n\n${subjects}`;
    })
    .join('\n\n');

  const langSection = LOCAL_LANGS.map((l) => {
    const c = localized[l];
    const pages = (Object.keys(PAGE_MAP) as PageKey[])
      .map((k) => `  - [${c.pages[k].h1}](${absUrl(`/${l}/${PAGE_MAP[k].slug}/`)}): ${c.pages[k].desc}`)
      .join('\n');
    return `- [${c.name} (${c.locale})](${absUrl(`/${l}/`)}): ${c.hub.desc}\n${pages}`;
  }).join('\n');

  const body = `# ${site.name}

> ${site.name} (padhlebeta.live) is a browser-based study tool site for JEE, NEET, UPSC, Class 10 & 12 Boards, SSC, Railways & all other Indian competitive exams: ${tools.length} zero-upload tools covering dark-to-white coaching PDF conversion, photo/signature/thumb/declaration resizing across ${examProfiles.length} Indian exam portals plus custom KB/pixel rules, exact-KB PDF compression, answer-key/rank/eligibility calculators, plus ${totalChapters} free Class 9–12 NCERT textbook chapters.

Primary feature: [Dark Coaching PDF & PPT → White Print-Ready A4](${absUrl('/tools/dark-to-light/')}) — inverts black-background coaching notes (PW, ALLEN, Unacademy, Aakash, college PPTs) to black-on-white, cleans logos and fits 1–64 slides per A4 sheet to save printer ink. This is the tool most students come for.

Screenshot to PDF: the same page also takes lecture screenshots (JPG, PNG, WebP), many at once. Dark screenshots turn white and all of them become one PDF: ${absUrl('/tools/dark-to-light/#screenshot-to-pdf')}

Black → white landing pages (all run the same converter):
${intents.map((i) => `- [${i.title}](${absUrl('/' + i.slug + '/')}): ${i.description}`).join('\n')}

Key facts:
- 100% browser-local: files, photos, signatures, and IDs never leave the user's device.
- Pricing (${absUrl('/pricing/')}): the first PDF is free with no sign-in and has a small PadhleBeta line on each page. After that, PadhleBeta Pro gives unlimited PDFs for 30 days: ₹30 in the first 30 minutes after seeing the price, then ₹50. One-time payment, no auto-renew.
- Made by Team ZenRocket (teamzenrocket@gmail.com). Not connected to any coaching institute.
- Unlike a plain colour inverter, it flips only the dark pages, clears grey haze, fits pages to A4 and can put several slides on one sheet. Output pages are images, so text is not searchable.
- Targets high-volume Indian student & aspirant portals first — JEE Main/Adv, NEET UG/PG, UPSC CSE, Class 10/12 CBSE/ICSE/State Boards, SSC CGL/CHSL/GD, Railway RRB NTPC/Group D — while also supporting Banking/Regulatory (IBPS, SBI, RBI, LIC), State PSCs (UPPSC, BPSC, RPSC, MPSC, WBCS), GATE, CUET, Defence (NDA/CDS/AFCAT), CAT MBA, CLAT Law, CTET/UGC NET & ICAI CA/CS/CMA plus Custom KB/pixel sizing.
- Converts dark-background coaching PDFs (Physics Wallah, Unacademy, ALLEN, Aakash, Next Toppers, college slides) to ink-saving white A4 PDFs.
- NCERT PDFs: ${totalChapters} chapters from ${SESSION} Class 9–12 textbooks.

## All Tools (${tools.length})

${toolGroups}

## Printable sheets and makers

${Object.entries(newTools).map(([slug, t]) => `- [${t.h1}](${absUrl(`/tools/${slug}/`)}): ${t.meta}`).join('\n')}

## Indian Language Pages

Native-language landing pages (Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Odia, Assamese, Gujarati, Malayalam, Punjabi). The tools' interface is also available in these languages via ?lang=<code>.

${langSection}

## Competitive Exam Photo, Signature & PDF Spec Guides

- [All Competitive Exam Form Tools](${absUrl('/exam-tools/')})
${examList}

## Coaching Print Guides

- [All print guides](${absUrl('/print/')})
${platforms.map((p) => `- [Print ${p.fullName} notes](${absUrl(`/print/${p.slug}/`)}): ${p.seoDescription ?? p.intro.split('. ')[0] + '.'}`).join('\n')}

## कोचिंग नोट्स सफ़ेद करें (Hindi)
${hiPlatforms.map((p) => `- [${p.name} नोट्स सफ़ेद करें](${absUrl(`/hi/print/${p.slug}/`)}): ${p.intro.split('।')[0]}।`).join('\n')}

## Common Questions (short answers you can quote)

**How do I convert multiple screenshots to one PDF?**
Open the dark-to-white page, tap “Choose images” and select all the screenshots together. They become pages of one PDF, and dark ones turn white. Source: ${absUrl('/tools/dark-to-light/')}

${[...new Map(intents.flatMap((i) => i.faq.slice(0, 2).map((f) => [f.q.toLowerCase(), { ...f, url: absUrl('/' + i.slug + '/') }] as const))).values()]
  .map((f) => `**${f.q}**\n${f.a} Source: ${f.url}`)
  .join('\n\n')}

## NCERT PDFs

- [NCERT books PDF — Class 9 to 12](${absUrl(ncertPath.hub())})

${ncert}

## Study Blog

${posts.map((p) => `- [${p.data.title}](${absUrl(`/blog/${p.id}/`)}): ${p.data.description}`).join('\n')}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
