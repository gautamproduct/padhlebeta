import { absUrl } from '~/lib/url';

/**
 * Alias /sitemap.xml -> sitemapindex pointing to /sitemap-0.xml
 * so crawlers, SEO tools, and AI bots probing /sitemap.xml directly get HTTP 200
 * alongside Astro's default /sitemap-index.xml.
 */
export function GET() {
  const now = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${absUrl('/sitemap-0.xml')}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
</sitemapindex>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
