import { site } from '../lib/site';

// Keep crawling available while noindex is active: crawlers must be able to
// fetch HTML to discover the robots meta directive.
export function GET() {
  const body = site.allowIndexing
    ? `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`
    : `User-agent: *\nAllow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
