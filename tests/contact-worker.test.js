import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const origin = 'https://example.test';
const baseEnv = { RESEND_API_KEY: 'test-secret', CONTACT_TO_EMAIL: 'owner@example.test', RESEND_FROM: 'CalculatorsHub <contact@example.test>', ALLOWED_ORIGIN: origin };

function request(body, options = {}) {
  return new Request(`${origin}/api/contact`, {
    method: options.method || 'POST',
    headers: {
      Origin: options.origin || origin,
      'Content-Type': options.contentType || 'application/json',
      ...(options.headers || {})
    },
    body: options.method === 'GET' ? undefined : (typeof body === 'string' ? body : JSON.stringify(body))
  });
}

const valid = {
  name: 'Test User',
  email: 'test@example.com',
  subject: 'Website feedback',
  message: 'This is a sufficiently detailed test message.',
  website: ''
};

test('rejects non-POST requests', async () => {
  const response = await worker.fetch(request(null, { method: 'GET' }), baseEnv);
  assert.equal(response.status, 405);
});

test('rejects a missing or mismatched origin', async () => {
  const response = await worker.fetch(request(valid, { origin: 'https://attacker.test' }), baseEnv);
  assert.equal(response.status, 403);
});

test('accepts the configured public origin when Cloudflare exposes an internal request host', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ id: 'proxied_origin_test' }), { status: 200 });
  try {
    const proxiedRequest = new Request('https://calculatorshub.workers.dev/api/contact', {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(valid)
    });
    const response = await worker.fetch(proxiedRequest, baseEnv);
    assert.equal(response.status, 200);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects contact submissions until an exact allowed origin is configured', async () => {
  const env = { ...baseEnv };
  delete env.ALLOWED_ORIGIN;
  const response = await worker.fetch(request(valid), env);
  assert.equal(response.status, 403);
});

test('rejects non-JSON requests', async () => {
  const response = await worker.fetch(request('name=test', { contentType: 'text/plain' }), baseEnv);
  assert.equal(response.status, 415);
});

test('enforces the request body limit using UTF-8 bytes even when Content-Length is absent', async () => {
  const oversizedUnicode = JSON.stringify({ ...valid, message: '🙂'.repeat(4000) });
  const response = await worker.fetch(request(oversizedUnicode), baseEnv);
  assert.equal(response.status, 413);
});

test('validates required fields and email', async () => {
  const missing = await worker.fetch(request({ ...valid, subject: '' }), baseEnv);
  assert.equal(missing.status, 400);
  const badEmail = await worker.fetch(request({ ...valid, email: 'not-an-email' }), baseEnv);
  assert.equal(badEmail.status, 400);
});

test('honeypot submissions are silently accepted without calling Resend', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response('{}'); };
  try {
    const response = await worker.fetch(request({ ...valid, website: 'spam' }), baseEnv);
    assert.equal(response.status, 200);
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rate limiter rejects excess submissions', async () => {
  const env = {
    ...baseEnv,
    CONTACT_LIMITER: { limit: async () => ({ success: false }) }
  };
  const response = await worker.fetch(request(valid), env);
  assert.equal(response.status, 429);
});

test('sends a plain-text email through Resend without exposing the API key', async () => {
  const originalFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, options };
    return new Response(JSON.stringify({ id: 'email_test_id' }), { status: 200 });
  };
  try {
    const response = await worker.fetch(request(valid), baseEnv);
    assert.equal(response.status, 200);
    assert.equal(captured.url, 'https://api.resend.com/emails');
    assert.equal(captured.options.headers.Authorization, 'Bearer test-secret');
    const payload = JSON.parse(captured.options.body);
    assert.deepEqual(payload.to, ['owner@example.test']);
    assert.equal(payload.from, 'CalculatorsHub <contact@example.test>');
    assert.equal(payload.reply_to, valid.email);
    assert.equal(typeof payload.text, 'string');
    assert.equal(payload.html, undefined);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test('accepts native browser form POST submissions as URL-encoded data', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response(JSON.stringify({ id: 'native_form_test' }), { status: 200 }); };
  try {
    const body = new URLSearchParams(valid).toString();
    const nativeRequest = new Request(`${origin}/api/contact`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/html' },
      body
    });
    const response = await worker.fetch(nativeRequest, baseEnv);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), `${origin}/contact/?sent=1`);
    assert.equal(called, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('returns a safe error when Resend is not configured', async () => {
  const response = await worker.fetch(request(valid), { ALLOWED_ORIGIN: origin, CONTACT_TO_EMAIL: 'owner@example.test', RESEND_FROM: 'CalculatorsHub <contact@example.test>' });
  assert.equal(response.status, 503);
});


test('navigation includes the Coming Soon Blog link and all category links', async () => {
  const fs = await import('node:fs');
  const layout = fs.readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  assert.match(layout, /href="\/blog\/">Blog/);
  assert.match(layout, /nav-dropdown/);
  assert.match(layout, /href="\/categories\/construction\/"/);
  assert.match(layout, /href="\/categories\/food\/">Food/);
  assert.equal((layout.match(/>Categories</g) || []).length, 1);
});

test('empty blog index is noindex and excluded from sitemap paths', async () => {
  const fs = await import('node:fs');
  const blog = fs.readFileSync(new URL('../src/pages/blog/index.astro', import.meta.url), 'utf8');
  const sitemap = fs.readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
  assert.match(blog, /robots="noindex, follow"/);
  assert.doesNotMatch(sitemap, /'\/blog\/'/);
});

test('contact form uses the Worker API and contains no mailto fallback', async () => {
  const fs = await import('node:fs');
  const contact = fs.readFileSync(new URL('../src/pages/contact.astro', import.meta.url), 'utf8');
  assert.match(contact, /fetch\('\/api\/contact'/);
  assert.match(contact, /method="post" action="\/api\/contact"/);
  assert.match(contact, /aria-live="polite"/);
  assert.match(contact, /name="website"/);
  assert.doesNotMatch(contact, /mailto:/);
});
