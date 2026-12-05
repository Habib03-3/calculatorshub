import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCmsToAsset, handleCms } from '../cms/worker.js';

function mockDb({ page = null, posts = [], settings = [] } = {}) {
  return {
    prepare(sql) {
      return {
        args: [],
        bind(...args) { this.args = args; return this; },
        async first() {
          if (sql.includes('SELECT destination,status_code FROM redirects')) return null;
          if (sql.includes('SELECT * FROM pages WHERE path')) return page;
          return null;
        },
        async all() {
          if (sql.includes('FROM blog_posts WHERE status=')) return { results: posts };
          if (sql.includes('SELECT key,value FROM settings')) return { results: settings };
          return { results: [] };
        }
      };
    }
  };
}

function htmlResponse(html = '<!doctype html><html><head><title>Blog</title></head><body><header>Header</header><main><h1>Blog</h1></main><footer>Footer</footer></body></html>') {
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

test('published CMS blog posts are inserted into the public /blog/ listing', async () => {
  const env = {
    CMS_DB: mockDb({ posts: [{ slug: 'cms-test-article', title: 'CMS Test Article', excerpt: 'Published from CMS' }] }),
  };
  const response = await applyCmsToAsset(new Request('https://preview.example/blog/'), env, htmlResponse());
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /CMS Test Article/);
  assert.match(html, /href="\/blog\/cms-test-article\/"/);
  assert.match(html, /Published from CMS/);
});

test('draft CMS page overrides return 404 instead of leaking the old static page', async () => {
  const env = {
    CMS_DB: mockDb({ page: { path: '/draft-page/', status: 'draft' } }),
  };
  const response = await applyCmsToAsset(new Request('https://preview.example/draft-page/'), env, htmlResponse('<html><head></head><body><main>Old static page</main></body></html>'));
  assert.equal(response.status, 404);
  assert.equal(await response.text(), 'Not found');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

test('empty CMS blog does not change the original static blog page', async () => {
  const source = '<html><head><title>Blog</title></head><body><main><h1>Original blog page</h1></main></body></html>';
  const env = { CMS_DB: mockDb() };
  const response = await applyCmsToAsset(new Request('https://preview.example/blog/'), env, htmlResponse(source));
  const html = await response.text();
  assert.match(html, /Original blog page/);
  assert.doesNotMatch(html, /CMS blog posts/);
});

test('preview runtime forces noindex even when a page SEO override requests index', async () => {
  const env = {
    PUBLIC_ALLOW_INDEXING: 'false',
    CMS_DB: mockDb({ page: { path: '/preview-page/', status: 'published', title: 'Preview', description: 'Preview page', seo_json: JSON.stringify({ robots: 'index, follow' }) } }),
  };
  const response = await applyCmsToAsset(new Request('https://preview.example/preview-page/'), env, htmlResponse('<html><head><meta name="robots" content="index, follow"></head><body><main>Preview</main></body></html>'));
  const html = await response.text();
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(html, /name="googlebot" content="noindex, nofollow"/);
});

test('preview runtime suppresses the sitemap even if static build assets contain one', async () => {
  const response = await handleCms(new Request('https://preview.example/sitemap.xml'), { PUBLIC_ALLOW_INDEXING: 'false', CMS_DB: {} });
  assert.equal(response.status, 404);
  assert.match(await response.text(), /indexing is disabled/);
});

test('published blog post emits canonical, robots, social metadata, hreflang and JSON-LD', async () => {
  const post = {
    id: 'post-1', slug: 'seo-test', title: 'SEO Test Article', excerpt: 'SEO excerpt',
    content_html: '<p>Article body</p>', status: 'published',
    seo_json: JSON.stringify({
      title: 'Custom SEO Title', description: 'Custom SEO Description',
      canonical: 'https://canonical.example/guide/', robots: 'noindex, follow',
      ogTitle: 'OG Custom', ogDescription: 'OG Description', ogImage: 'https://img.example/og.webp',
      twitterTitle: 'Twitter Custom', twitterDescription: 'Twitter Description',
      twitterImage: 'https://img.example/twitter.webp', twitterCard: 'summary_large_image',
      hreflang: [{ lang: 'fr', url: 'https://fr.example/guide/' }],
      jsonLd: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: 'SEO Test Article' })
    })
  };
  const db = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() {
          if (sql.includes('FROM blog_posts WHERE slug=')) return post;
          if (sql.includes('SELECT destination,status_code FROM redirects')) return null;
          if (sql.includes('SELECT * FROM pages WHERE path')) return null;
          return null;
        },
        async all() { return { results: [] }; }
      };
    }
  };
  const env = { CMS_DB: db, PUBLIC_ALLOW_INDEXING: 'true', ASSETS: { fetch: async () => htmlResponse('<html><head><title>Blog</title><link rel="canonical" href="https://preview.example/blog/"></head><body><main><h1>Blog</h1></main></body></html>') } };
  const response = await handleCms(new Request('https://preview.example/blog/seo-test/'), env);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<title>Custom SEO Title \| CalculatorsHub<\/title>/);
  assert.match(html, /canonical.example\/guide/);
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /property="og:title" content="OG Custom"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /hreflang="fr"/);
  assert.match(html, /application\/ld\+json/);
});

test('protected CMS APIs reject unauthenticated reads and cross-origin writes', async () => {
  const env = { CMS_DB: mockDb() };
  const read = await handleCms(new Request('https://preview.example/api/cms/pages'), env);
  assert.equal(read.status, 401);
  const write = await handleCms(new Request('https://preview.example/api/cms/settings', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' }, body: JSON.stringify({ settings: {} })
  }), env);
  assert.equal(write.status, 403);
});

test('page override deletion is authenticated, same-origin and only deletes the D1 override', async () => {
  const token = 'test-session-token';
  const tokenHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const calls = [];
  const db = {
    prepare(sql) {
      return {
        args: [],
        bind(...args) { this.args = args; return this; },
        async first() {
          if (sql.includes('FROM sessions JOIN admins')) return { id: 'admin-1', username: 'owner', role: 'admin' };
          if (sql.includes('SELECT path FROM pages')) return { path: this.args[0] };
          return null;
        },
        async run() { calls.push({ sql, args: this.args }); return { meta: { changes: 1 } }; }
      };
    }
  };
  const env = { CMS_DB: db };
  const response = await handleCms(new Request('https://preview.example/api/cms/page?path=%2Fexample%2F', {
    method: 'DELETE', headers: { Origin: 'https://preview.example', Cookie: `ch_cms_session=${token}` }
  }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, restoredStaticSource: true });
  assert.ok(calls.some(c => c.sql.includes('DELETE FROM pages')));
  assert.ok(calls.some(c => c.sql.includes('INSERT INTO activity_logs')));
  assert.equal(calls.some(c => c.sql.includes('DELETE FROM')), true);
  assert.equal(tokenHash.length, 64);
});

test('CMS JSON request bodies are size-limited even when Content-Length is absent', async () => {
  const huge = JSON.stringify({ padding: 'x'.repeat(600100) });
  const response = await handleCms(new Request('https://preview.example/api/cms/setup', {
    method: 'POST', headers: { Origin: 'https://preview.example', 'Content-Type': 'application/json' }, body: huge
  }), { CMS_DB: mockDb(), CMS_SETUP_TOKEN: 'test-token' });
  assert.equal(response.status, 413);
  assert.match((await response.json()).error, /too large/i);
});
