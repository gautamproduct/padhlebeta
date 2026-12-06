/**
 * Single source of truth for site-wide config.
 */
export const site = {
  name: 'Padhle Beta',
  tagline: "India's #1 single destination for competitive exam tools, PDFs & NCERTs.",
  description:
    "India's #1 free browser workbench for every competitive, government, entrance & board exam — convert dark coaching PDFs to white, resize photos & signatures for any exam portal, compress PDFs to exact KB, predict ranks & access NCERTs. Free, offline-ready, zero uploads.",
  // Both come from astro.config.mjs (SITE_URL / BASE_PATH env vars).
  siteUrl: (import.meta.env.SITE ?? '').replace(/\/$/, ''),
  basePath: import.meta.env.BASE_URL.replace(/\/$/, ''),
  locale: 'en-IN',
  twitterHandle: '@padhlebeta',
  founder: 'Padhle Beta',
  contactEmail: 'hello@padhlebeta.in',
  ogImage: '/og/default.png',
  github: {
    org: 'gautamproduct',
    repo: 'padhlebeta',
  },
} as const;

export const nav = [
  { label: 'All Tools', href: '/tools/' },
  { label: 'Exam Forms', href: '/exam-tools/' },
  { label: 'NCERT PDFs', href: '/ncert-pdf/' },
  { label: 'Print guides', href: '/print/' },
  { label: 'Blog', href: '/blog/' },
] as const;

export { tools, getTool, toolCategories } from './tools';
export type { Tool, ToolOption, ToolCategory } from './tools';
