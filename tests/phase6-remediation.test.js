import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const calculators = JSON.parse(read('src/data/calculators.json'));
const categories = JSON.parse(read('src/data/categories.json'));

test('final remediation keeps all 50 calculator slugs and unique, page-specific metadata', () => {
  assert.equal(calculators.length, 50);
  assert.equal(new Set(calculators.map((c) => c.slug)).size, 50);
  assert.equal(new Set(calculators.map((c) => c.metaDescription)).size, 50);
  for (const c of calculators) {
    assert.ok(c.metaDescription.length >= 100 && c.metaDescription.length <= 160, `${c.slug} meta description length`);
    assert.ok(c.faqs.length >= 4 && c.faqs.length <= 5, `${c.slug} FAQ count`);
    assert.ok(c.example.includes('Active inputs:') && c.example.includes('Applying the defaults gives'), `${c.slug} worked example`);
    assert.ok(!c.faqs.some((f) => /which inputs matter most|final specification|what should i check if my/i.test(f.q)), `${c.slug} generic FAQ`);
  }
});

test('construction subcategory groups include every construction calculator exactly once', () => {
  const construction = categories.find((c) => c.slug === 'construction');
  const grouped = construction.subcategories.flatMap((group) => group.slugs);
  const expected = calculators.filter((c) => c.categorySlug === 'construction').map((c) => c.slug);
  assert.equal(grouped.length, expected.length);
  assert.equal(new Set(grouped).size, grouped.length);
  assert.deepEqual([...grouped].sort(), [...expected].sort());
});

test('Habib Ullah is the named content author and no unqualified medical reviewer is fabricated', () => {
  const page = read('src/pages/calculators/[slug].astro');
  const policy = read('src/pages/editorial-policy.astro');
  assert.match(page, /Content author:<\/p>|Content author:/);
  assert.match(page, /Habib Ullah/);
  assert.match(page, /'@type': 'Person', name: 'Habib Ullah'/);
  assert.match(page, /No independent clinician review is claimed/);
  assert.doesNotMatch(page, /TODO|add qualified reviewer|Medical reviewer:<\/strong>/i);
  assert.match(policy, /Owner and Publisher:<\/strong> Habib Ullah/);
});

test('HSTS remains absent, CSP avoids unsafe-inline, and app scripts are bundled', () => {
  const headers = read('public/_headers');
  const layout = read('src/layouts/BaseLayout.astro');
  const search = read('src/components/Search.astro');
  const contact = read('src/pages/contact.astro');
  assert.doesNotMatch(headers, /Strict-Transport-Security/i);
  assert.doesNotMatch(headers, /unsafe-inline/i);
  for (const file of [layout, search, contact]) assert.doesNotMatch(file, /<script is:inline>/);
});

test('sitemap omits artificial lastmod dates and excludes the noindex blog', () => {
  const sitemap = read('src/pages/sitemap.xml.ts');
  assert.doesNotMatch(sitemap, /lastmod|new Date\(\)/);
  assert.doesNotMatch(sitemap, /blog/);
  assert.match(read('src/pages/blog/index.astro'), /robots="noindex, follow"/);
});

test('all 50 calculator pages use the shared dynamic 1200x630 SVG social-image route', () => {
  const page = read('src/pages/calculators/[slug].astro');
  const route = read('src/pages/og/[slug].svg.ts');
  const layout = read('src/layouts/BaseLayout.astro');
  assert.match(page, /\/og\/\$\{c\.slug\}\.svg/);
  assert.match(route, /width="1200" height="630"/);
  assert.match(route, /getStaticPaths/);
  assert.match(route, /image\/svg\+xml/);
  assert.match(layout, /ogImage \? 'image\/svg\+xml' : 'image\/webp'/);
  assert.equal(calculators.length, 50);
});

test('shared footer includes every category and Food remains indexable', () => {
  const layout = read('src/layouts/BaseLayout.astro');
  const categoryPage = read('src/pages/categories/[slug].astro');
  for (const c of categories) assert.ok(layout.includes(`/categories/${c.slug}/`), `${c.slug} footer/navigation link`);
  assert.match(categoryPage, /const robots = 'index, follow'/);
  assert.match(categoryPage, /class="container breadcrumb"/);
  assert.match(read('src/pages/calculators/[slug].astro'), /position: 4, name: c.name/);
});
