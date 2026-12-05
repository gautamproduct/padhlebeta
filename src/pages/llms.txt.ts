/**
 * llms.txt (https://llmstxt.org) — a plain-Markdown map of the site for AI
 * assistants and answer engines, generated from the same data as the pages.
 */
import { getCollection } from 'astro:content';
import { site, tools, toolCategories, type ToolCategory } from '~/data/site';
import { examProfiles } from '~/data/exams';
import { platforms } from '~/data/platforms';
import { ncertClasses, ncertPath, totalChapters, SESSION } from '~/data/ncert';
import { absUrl } from '~/lib/url';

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

  const body = `# ${site.name}

> ${site.name} (padhlebeta.live) is India's #1 free, browser-local destination for competitive exam needs and student utilities: ${tools.length} zero-upload tools covering dark-to-white coaching PDF conversion, UPSC/SSC/NEET/JEE/GATE/CUET/IBPS/RRB photo & signature resizing, exact-KB PDF compression, answer-key/rank/eligibility calculators, plus ${totalChapters} free Class 9–12 NCERT textbook chapters.

Key facts:
- 100% browser-local: files, photos, signatures, and IDs never leave the user's device.
- Zero login, zero watermarks, works offline after first load.
- Covers Indian competitive exam form portals (UPSC, SSC, NEET UG, JEE Main, GATE, CUET, IBPS/SBI, RRB) with exact pixel and KB targets.
- Converts dark-background coaching PDFs (Physics Wallah, Unacademy, ALLEN, Aakash, Next Toppers) to ink-saving white A4 PDFs.
- NCERT PDFs: ${totalChapters} chapters from ${SESSION} Class 9–12 textbooks.

## All Tools (${tools.length})

${toolGroups}

## Competitive Exam Photo, Signature & PDF Spec Guides

- [All Competitive Exam Form Tools](${absUrl('/exam-tools/')})
${examList}

## Coaching Print Guides

- [All print guides](${absUrl('/print/')})
${platforms.map((p) => `- [Print ${p.fullName} notes](${absUrl(`/print/${p.slug}/`)})`).join('\n')}

## NCERT PDFs

- [NCERT books PDF — Class 9 to 12](${absUrl(ncertPath.hub())})

${ncert}

## Study Blog

${posts.map((p) => `- [${p.data.title}](${absUrl(`/blog/${p.id}/`)}): ${p.data.description}`).join('\n')}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
