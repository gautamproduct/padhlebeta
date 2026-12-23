/**
 * Single source of truth for site-wide config.
 */
export const site = {
  name: 'Padhle Beta',
  tagline: "India's free one-stop destination for competitive exam tools, PDFs & NCERTs.",
  description:
    "India's free browser workbench for JEE, NEET, UPSC, Class 10 & 12 Boards, SSC, Railways & every competitive exam — convert dark coaching PDFs to white, resize exam photos & signatures, compress PDFs to exact KB, predict ranks & read NCERTs. Zero uploads.",
  // Both come from astro.config.mjs (SITE_URL / BASE_PATH env vars).
  siteUrl: (import.meta.env.SITE ?? '').replace(/\/$/, ''),
  basePath: import.meta.env.BASE_URL.replace(/\/$/, ''),
  locale: 'en-IN',
  twitterHandle: '@padhlebeta',
  founder: 'Padhle Beta',
  contactEmail: 'teamzenrocket@gmail.com',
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
