import calculators from '../data/calculators.json';
import categories from '../data/categories.json';
import { site } from '../lib/site';

export function GET() {
  // A testing deployment should not advertise a sitemap of noindex URLs.
  // /blog/ is intentionally excluded while its page is marked noindex, follow.
  const paths = site.allowIndexing
    ? ['/', '/calculators/', '/categories/', '/about/', '/contact/', '/privacy/', '/terms/', '/disclaimer/', '/methodology/', ...categories.map(c => `/categories/${c.slug}/`), ...calculators.map(c => `/calculators/${c.slug}/`)]
    : [];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${site.url}${path}</loc></url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
