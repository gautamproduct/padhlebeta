import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { readdirSync, readFileSync } from 'node:fs';

// Real last-modified dates for blog posts (frontmatter updatedDate/pubDate).
const BLOG_DATES = Object.fromEntries(
  readdirSync('./src/content/blog')
    .filter((f) => /\.(md|mdx)$/.test(f))
    .map((f) => {
      const fm = readFileSync(`./src/content/blog/${f}`, 'utf8').split('---')[1] ?? '';
      const d = (fm.match(/^updatedDate:\s*"?([\d-]+)/m) ?? fm.match(/^pubDate:\s*"?([\d-]+)/m))?.[1];
      return [`/blog/${f.replace(/\.(md|mdx)$/, '')}/`, d];
    }),
);

// hreflang clusters (keep in sync with src/data/localized.ts).
const LOCAL = ['hi', 'mr', 'bn', 'ta', 'te', 'kn', 'or', 'as'];
const CLUSTERS = [
  ['/', (l) => `/${l}/`],
  ['/tools/dark-to-light/', (l) => `/${l}/dark-pdf-to-white/`],
  ['/tools/exam-photo-resizer/', (l) => `/${l}/exam-photo-resize/`],
  ['/tools/compress-pdf-kb/', (l) => `/${l}/pdf-compress-kb/`],
];
function hreflangLinks(path) {
  for (const [en, loc] of CLUSTERS) {
    const all = [en, ...LOCAL.map(loc)];
    if (all.includes(path)) {
      return [
        { lang: 'en-IN', url: SITE + BASE_PREFIX + en },
        ...LOCAL.map((l) => ({ lang: `${l}-IN`, url: SITE + BASE_PREFIX + loc(l) })),
        { lang: 'x-default', url: SITE + BASE_PREFIX + en },
      ];
    }
  }
  return undefined;
}

// Deploy target. Override with env vars to serve from a sub-path instead, e.g.
//   SITE_URL=https://gautamproduct.github.io BASE_PATH=/padhlebeta npm run build
// `||` so empty CI variables fall back to the defaults.
const SITE = process.env.SITE_URL || 'https://padhlebeta.live';
const BASE = process.env.BASE_PATH || '/';
const BASE_PREFIX = BASE.replace(/\/$/, '');

/** Prefix root-relative links in Markdown content with the base path. */
function rehypeBaseLinks() {
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'a') {
      const href = node.properties?.href;
      if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
        node.properties.href = BASE_PREFIX + href;
      }
    }
    node.children?.forEach(visit);
  };
  return (tree) => visit(tree);
}

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  redirects: { '/screenshot-to-pdf-notes': `${BASE_PREFIX}/tools/dark-to-light/` },
  build: {
    format: 'directory',
    // Inline page CSS: removes render-blocking stylesheet requests.
    inlineStylesheets: 'always',
    assets: '_astro',
  },
  markdown: {
    rehypePlugins: [rehypeBaseLinks],
  },
  integrations: [
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
      filter: (page) => !page.includes('/404') && !page.includes('/privacy/v1') && !page.includes('/download-ncert'),
      serialize(item) {
        const path = new URL(item.url).pathname.replace(BASE_PREFIX, '') || '/';
        if (path === '/') item.priority = 1.0;
        else if (/^\/ncert-pdf\/(class-\d+\/([^/]+\/)?)?$/.test(path)) item.priority = 0.9;
        else if (path.startsWith('/tools/') || path.startsWith('/print/') || path.startsWith('/exam-tools/') || path.startsWith('/category/')) item.priority = 0.9;
        else if (path.startsWith('/blog/')) item.priority = 0.6;
        if (path === '/tools/dark-to-light/') item.priority = 1.0;
        // Image sitemap entries so Google Images finds our before/after pictures.
        const origin = new URL(item.url).origin + BASE_PREFIX;
        const pm = path.match(/^\/(?:hi\/)?print\/([a-z0-9-]+-notes)\/$/);
        const imgs = pm ? [`${pm[1]}-dark-to-white-pdf`]
          : path === '/tools/dark-to-light/' ? ['dark-pdf-to-white-before-after', 'dark-biology-notes-to-white-pdf', 'dark-maths-notes-to-white-pdf', 'current-affairs-pdf-print-white', 'screenshot-to-pdf-white-notes']
          : path === '/' ? ['dark-pdf-to-white-before-after', 'dark-biology-notes-to-white-pdf'] : [];
        if (imgs.length) item.img = imgs.map((n) => ({ url: `${origin}/images/${n}.png` }));
        if (BLOG_DATES[path]) item.lastmod = new Date(BLOG_DATES[path]).toISOString();
        const links = hreflangLinks(path);
        if (links) item.links = links;
        return item;
      },
    }),
    mdx(),
  ],
  vite: {
    ssr: {
      noExternal: ['pdf-lib'],
    },
    optimizeDeps: {
      include: ['pdf-lib'],
    },
  },
  compressHTML: true,
});
