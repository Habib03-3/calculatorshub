import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calculate } from '../src/lib/calculations.js';

const calculators = JSON.parse(fs.readFileSync(new URL('../src/data/calculators.json', import.meta.url), 'utf8'));
const bySlug = slug => calculators.find(item => item.slug === slug);
const defaults = c => Object.fromEntries(c.inputs.map(input => [input.key, input.default]));

 test('all 50 calculator sidebar descriptions are populated and distinct from the intro field', () => {
  assert.equal(calculators.length, 50);
  const descriptions = calculators.map(c => c.description?.trim());
  assert.ok(descriptions.every(Boolean), 'every calculator must have a non-empty sidebar description');
  assert.equal(new Set(descriptions).size, 50, 'sidebar descriptions must be unique');
  const page = fs.readFileSync(new URL('../src/pages/calculators/[slug].astro', import.meta.url), 'utf8');
  assert.match(page, /const sidebarDescription = typeof c\.description === 'string'/);
  assert.match(page, /<h2>About this calculator<\/h2><p>\{sidebarDescription\}<\/p>/);
  assert.doesNotMatch(page, /<h2>About this calculator<\/h2><p>\{c\.intro\}<\/p>/);
});

test('miter angle defaults to a standard 90-degree included corner and 45-degree saw cut', () => {
  const c = bySlug('miter-angle-calculator');
  assert.equal(c.inputs.find(x => x.key === 'angle').default, 90);
  assert.equal(c.inputs.find(x => x.key === 'angle').label, 'Included corner angle');
  assert.equal(calculate(c, defaults(c)).primary, '45° saw setting per piece');
  assert.equal(calculate(c, {angle: 120}).primary, '30° saw setting per piece');
});

test('snow-load supported Ce and Ct boundaries include ASCE 7-22 table conditions', () => {
  const c = bySlug('snow-load-calculator');
  const base = {area:1000, ground:30, exposure:1, thermal:1, slope:1};
  assert.equal(calculate(c, {...base, exposure:0.8}).primary, '16.8 psf estimated sloped-roof snow load');
  assert.equal(calculate(c, {...base, exposure:1.2}).primary, '25.2 psf estimated sloped-roof snow load');
  assert.equal(calculate(c, {...base, thermal:0.85}).primary, '17.85 psf estimated sloped-roof snow load');
  assert.equal(calculate(c, {...base, thermal:1.3}).primary, '27.3 psf estimated sloped-roof snow load');
  assert.throws(() => calculate(c, {...base, exposure:0.79}), /between 0.8 and 1.2/);
  assert.throws(() => calculate(c, {...base, thermal:0.84}), /between 0.85 and 1.3/);
});

test('all calculator profiles have documented formula text and explicit inputs/units', () => {
  assert.equal(calculators.length, 50);
  for (const c of calculators) {
    assert.ok(c.profile && c.formula?.trim(), `${c.name} must declare a profile and formula`);
    assert.ok(Array.isArray(c.inputs) && c.inputs.length > 0, `${c.name} must declare inputs`);
    for (const input of c.inputs) {
      assert.ok(input.key && input.label && Object.hasOwn(input, 'default'), `${c.name}.${input.key} input metadata`);
    }
  }
});

test('adult heart-rate equation rejects ages outside the cited adult population', () => {
  const c = bySlug('heart-rate-zone-calculator');
  assert.throws(() => calculate(c, {age:17,resting:65,intensity_low:60,intensity_high:80}), /adult age from 18 to 100/);
  assert.equal(calculate(c, {age:18,resting:65,intensity_low:60,intensity_high:80}).primary, '143–169 bpm');
});

test('Navy circumference equation rejects impossible out-of-range percentage results', () => {
  const c = bySlug('navy-body-fat-calculator');
  assert.throws(() => calculate(c, {equation:'men',height:70,neck:10,waist:1000}), /out-of-range body-fat estimate/);
});

test('small accent/help text and keyboard focus indicators use AA-appropriate contrast colors', () => {
  const css = fs.readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /--orange:#b45309/);
  assert.match(css, /\.eyebrow\{[^}]*color:#a84b00/);
  assert.match(css, /\.card-category\{[^}]*color:#a84b00/);
  assert.match(css, /\.search-help\{[^}]*color:#64748b/);
  assert.match(css, /button:focus-visible[^}]*outline:3px solid #1768b7/);
  const luminance = hex => {
    const rgb = [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const linear = rgb.map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const contrast = (a,b) => { const [hi,lo] = [luminance(a),luminance(b)].sort((x,y)=>y-x); return (hi + 0.05) / (lo + 0.05); };
  for (const color of ['#a84b00','#b45309','#64748b','#1768b7']) assert.ok(contrast(color,'#ffffff') >= 4.5, `${color} on white`);
});

test('50-record SEO metadata, categories, slugs and related links remain consistent', () => {
  const categories = JSON.parse(fs.readFileSync(new URL('../src/data/categories.json', import.meta.url), 'utf8'));
  assert.equal(calculators.length, 50);
  for (const field of ['slug','seoTitle','metaDescription']) {
    const values = calculators.map(c => c[field]);
    assert.ok(values.every(v => typeof v === 'string' && v.trim()), `${field} populated`);
    assert.equal(new Set(values).size, 50, `${field} unique`);
  }
  const categorySlugs = new Set(categories.map(c => c.slug));
  const slugs = new Set(calculators.map(c => c.slug));
  assert.equal(slugs.size, 50);
  for (const c of calculators) {
    assert.ok(categorySlugs.has(c.categorySlug), `${c.name} category exists`);
    for (const related of c.relatedSlugs ?? []) assert.ok(slugs.has(related) && related !== c.slug, `${c.slug} related ${related}`);
  }
  const pages = ['index.astro','calculators/index.astro','categories/index.astro','categories/[slug].astro','calculators/[slug].astro','about.astro','contact.astro','privacy.astro','terms.astro','disclaimer.astro','methodology.astro','404.astro'];
  for (const page of pages) {
    const source = fs.readFileSync(new URL(`../src/pages/${page}`, import.meta.url), 'utf8');
    assert.equal((source.match(/<h1\b/g) ?? []).length, 1, `${page} has one H1`);
  }
  const layout = fs.readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  for (const tag of ['name="description"','rel="canonical"','property="og:title"','property="og:description"','name="twitter:card"','name="twitter:image"','name="twitter:image:alt"']) assert.ok(layout.includes(tag), `layout includes ${tag}`);
  const calculatorPage = fs.readFileSync(new URL('../src/pages/calculators/[slug].astro', import.meta.url), 'utf8');
  assert.match(calculatorPage, /'@type': 'WebPage'/);
  assert.match(calculatorPage, /'@type': 'BreadcrumbList'/);
  for (const metric of ['volumeUS','competitiveDensity','cpcUSD','priorityTier']) assert.doesNotMatch(calculatorPage, new RegExp(metric));
});

test('public indexing is enabled and sitemap advertises the canonical public URLs', () => {
  const site = fs.readFileSync(new URL('../src/lib/site.ts', import.meta.url), 'utf8');
  const robots = fs.readFileSync(new URL('../src/pages/robots.txt.ts', import.meta.url), 'utf8');
  const sitemap = fs.readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  const layout = fs.readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  assert.match(site, /https:\/\/calcucalculatorshubs\.online/);
  assert.match(site, /allowIndexing: true/);
  assert.match(layout, /'index, follow'/);
  assert.match(layout, /robotsOverride \|\| \(site\.allowIndexing \? 'index, follow' : 'noindex, follow'\)/);
  assert.ok(robots.includes('Allow: /') && robots.includes('Sitemap:'));
  assert.doesNotMatch(sitemap, /'\/blog\/'/);
  assert.match(sitemap, /calculators\.map/);
  assert.match(sitemap, /categories\.map/);
});

test('site templates provide skip navigation, labeled search/forms and live result/error regions', () => {
  const layout = fs.readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  const search = fs.readFileSync(new URL('../src/components/Search.astro', import.meta.url), 'utf8');
  const calculatorPage = fs.readFileSync(new URL('../src/pages/calculators/[slug].astro', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(layout, /lang="en-US"/);
  assert.match(layout, /class="skip-link" href="#main"/);
  assert.match(layout, /<main id="main">/);
  assert.match(search, /<label class="sr-only" for="calculator-search">/);
  assert.match(calculatorPage, /<label for=\{`field-\$\{input\.key\}`}\>/);
  assert.match(calculatorPage, /id="calc-error" class="calc-error" role="alert"/);
  assert.match(calculatorPage, /id="calc-result" class="calc-result" aria-live="polite"/);
  assert.match(css, /button:focus-visible[^}]*outline:3px solid #1768b7/);
});


test('Food category is indexable even when it contains only one calculator', () => {
  const categoryPage = fs.readFileSync(new URL('../src/pages/categories/[slug].astro', import.meta.url), 'utf8');
  assert.match(categoryPage, /const robots = 'index, follow';/);
  assert.doesNotMatch(categoryPage, /category\.slug === 'food'.*noindex/);
});
