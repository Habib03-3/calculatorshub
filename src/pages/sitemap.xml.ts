import calculators from '../data/calculators.json';
import categories from '../data/categories.json';
import { site } from '../lib/site';

export function GET() {
  const paths = [
    '/', '/calculators/', '/categories/', '/about/', '/contact/',
    '/privacy/', '/terms/', '/disclaimer/', '/methodology/',
    '/editorial-policy/', '/content-correction-policy/',
    ...categories.map(category => `/categories/${category.slug}/`),
    ...calculators.map(calculator => `/calculators/${calculator.slug}/`)
  ];
  const uniquePaths = [...new Set(paths)];
  const lastmod = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${uniquePaths.map(path => `<url><loc>${site.url}${path}</loc><lastmod>${lastmod}</lastmod></url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
