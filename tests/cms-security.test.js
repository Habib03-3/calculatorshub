import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCmsHtml, normalizeCmsPath } from '../cms/worker.js';

test('Node-only sanitizer fallback escapes adversarial markup rather than parsing it with regex', () => {
  const clean = sanitizeCmsHtml('<p onclick="alert(1)">Hello<script>alert(2)</script></p><a href="javascript:alert(3)">bad</a><iframe src="https://evil.test"></iframe><svg onload="alert(4)"></svg>');
  assert.match(clean, /&lt;p onclick=/);
  assert.doesNotMatch(clean, /<[a-z][^>]*>/i);
});

test('Node-only sanitizer fallback preserves input as escaped text, not active editorial markup', () => {
  const clean = sanitizeCmsHtml('<h2 class="intro">Heading</h2><a href="https://example.com" target="_blank">Read</a><img src="/media/cms/a.webp" alt="A">');
  assert.match(clean, /&lt;h2 class="intro"&gt;Heading&lt;\/h2&gt;/);
  assert.doesNotMatch(clean, /<h2|<a\b|<img\b/);
});

test('CMS route normalization rejects traversal and protocol-relative paths', () => {
  assert.equal(normalizeCmsPath('/guides/example'), '/guides/example/');
  assert.equal(normalizeCmsPath('/'), '/');
  assert.equal(normalizeCmsPath('//evil.test'), null);
  assert.equal(normalizeCmsPath('/../admin'), null);
  assert.equal(normalizeCmsPath('/bad?query=1'), null);
  assert.equal(normalizeCmsPath('/%2e%2e/admin'), null);
});
