import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('empty blog remains routable but explicitly noindex and absent from sitemap source', () => {
  const blog = read('src/pages/blog/index.astro');
  const sitemap = read('src/pages/sitemap.xml.ts');
  assert.match(blog, /robots="noindex, follow"/);
  assert.doesNotMatch(sitemap, /'\/blog\/'/);
});

test('all five category pages have useful category-specific guidance and valid contextual links', () => {
  const categories = JSON.parse(read('src/data/categories.json'));
  const calculators = JSON.parse(read('src/data/calculators.json'));
  const slugs = new Set(calculators.map((c) => c.slug));
  assert.equal(categories.length, 5);
  for (const category of categories) {
    assert.ok(category.description.length > 40, `${category.slug} description`);
    assert.ok(category.intro.length > 80, `${category.slug} intro`);
    assert.ok(category.guide.length > 80, `${category.slug} guide`);
    assert.ok(category.links.length > 0, `${category.slug} contextual links`);
    for (const [, slug] of category.links) assert.ok(slugs.has(slug), `${category.slug} link ${slug}`);
  }
  assert.match(read('src/pages/categories/[slug].astro'), /category\.intro/);
  assert.match(read('src/pages/categories/[slug].astro'), /category\.guide/);
});

test('calculator pages explain displayed units and formula-driven conversions', () => {
  const page = read('src/pages/calculators/[slug].astro');
  assert.match(page, /Use the unit or format displayed beside each field/);
  assert.match(page, /Where the formula requires a unit conversion|The formula uses the displayed units/);
  const data = JSON.parse(read('src/data/calculators.json'));
  assert.ok(data.find(c => c.slug === 'asphalt-calculator').steps.some(step => step.includes('converts thickness to feet')));
  assert.ok(data.find(c => c.slug === 'beam-deflection-calculator').formula.includes('P L'));
});

test('social preview metadata uses the existing optimized 1024px logo', () => {
  const layout = read('src/layouts/BaseLayout.astro');
  assert.match(layout, /og:image[^\n]*calcucalculatorshubs-logo-1024\.webp/);
  assert.match(layout, /og:image:width" content=\{ogImage \? "1200" : "1024"\}/);
  assert.match(layout, /og:image:height" content=\{ogImage \? "630" : "576"\}/);
  assert.match(layout, /twitter:image[^\n]*calcucalculatorshubs-logo-1024\.webp/);
});

test('formula verification CSV covers all 50 calculators and all required fields', () => {
  const csv = read('CALCULATOR_FORMULA_VERIFICATION.csv').replace(/^\uFEFF/, '');
  const lines = csv.trim().split(/\r?\n/);
  assert.equal(lines.length, 51);
  for (const column of ['Calculator Name', 'URL', 'Formula', 'Reference Source', 'Verification Status', 'Test Cases', 'Issues', 'Recommended Action']) {
    assert.ok(lines[0].includes(column), `missing ${column}`);
  }
  for (const row of lines.slice(1)) assert.ok(row.length > 50, 'row should contain substantive data');
});

test('editorial and correction policy proposals are clearly marked as drafts', () => {
  assert.match(read('proposed-pages/EDITORIAL_POLICY_DRAFT.md'), /DRAFT — DO NOT PUBLISH/);
  assert.match(read('proposed-pages/CONTENT_CORRECTION_POLICY_DRAFT.md'), /DRAFT — DO NOT PUBLISH/);
});

test('editorial and correction policy pages have unique SEO metadata, canonicals and one H1 each', () => {
  const editorial = read('src/pages/editorial-policy.astro');
  const correction = read('src/pages/content-correction-policy.astro');
  assert.match(editorial, /title="Editorial Policy \| CalcucalculatorsHubs"/);
  assert.match(editorial, /canonical=\{canonical\}/);
  assert.match(editorial, /const canonical = `\$\{site\.url\}\/editorial-policy\//);
  assert.match(correction, /title="Content Correction Policy \| CalcucalculatorsHubs"/);
  assert.match(correction, /canonical=\{canonical\}/);
  assert.match(correction, /const canonical = `\$\{site\.url\}\/content-correction-policy\//);
  for (const [name, source] of [['editorial', editorial], ['correction', correction]]) {
    assert.equal((source.match(/<h1>/g) || []).length, 1, `${name} must have exactly one H1`);
    assert.match(source, /description="[^"]{40,}"/);
    assert.match(source, /href="\/contact\/"/);
    assert.match(source, /href="\/(editorial-policy|content-correction-policy)\/"/);
  }
  assert.match(editorial, /Owner and Publisher:<\/strong> Habib Ullah/);
  assert.match(editorial, /Editorial Team:<\/strong> Habib Ullah/);
  assert.doesNotMatch(editorial + correction, /24 hours|48 hours|independently certified|qualified expert review/);
});

test('policy pages are included in sitemap and footer navigation', () => {
  const sitemap = read('src/pages/sitemap.xml.ts');
  const layout = read('src/layouts/BaseLayout.astro');
  for (const route of ['/editorial-policy/', '/content-correction-policy/']) {
    assert.ok(sitemap.includes(`'${route}'`), `${route} must be in sitemap source`);
    assert.ok(layout.includes(`href="${route}"`), `${route} must be in footer navigation`);
  }
});
