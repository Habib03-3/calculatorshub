const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const MAX_BODY_BYTES = 12_000;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function submissionResponse(request, data, status = 200, success = false) {
  const contentType = (request.headers.get('Content-Type') || '').toLowerCase();
  const isNativeForm = contentType.includes('application/x-www-form-urlencoded');
  if (isNativeForm && success) {
    return Response.redirect(new URL('/contact/?sent=1', request.url), 303);
  }
  if (isNativeForm) {
    return new Response('Your message could not be sent. Please return to the contact page and try again.', {
      status,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  return json(data, status);
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function handleContact(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  const origin = request.headers.get('Origin');
  let configuredOrigin = '';
  let receivedOrigin = '';
  try {
    configuredOrigin = new URL(env.ALLOWED_ORIGIN || '').origin;
    receivedOrigin = new URL(origin || '').origin;
  } catch {
    // Missing or malformed origins are rejected below.
  }
  // Validate the browser-supplied Origin against the explicitly configured site origin.
  // Do not compare it with request.url: Cloudflare routing/proxy layers can expose a
  // different internal host even when the browser submits from the correct public site.
  if (!configuredOrigin || !origin || receivedOrigin !== configuredOrigin || origin !== receivedOrigin) {
    return json({ error: 'Request origin could not be verified.' }, 403);
  }

  const contentType = (request.headers.get('Content-Type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');
  const isNativeForm = contentType.includes('application/x-www-form-urlencoded');
  if (!isJson && !isNativeForm) {
    return submissionResponse(request, { error: 'Unsupported form content type.' }, 415);
  }

  const declaredLength = Number(request.headers.get('Content-Length') || 0);
  if (declaredLength > MAX_BODY_BYTES) return json({ error: 'Message is too large.' }, 413);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (env.CONTACT_LIMITER && typeof env.CONTACT_LIMITER.limit === 'function') {
    const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'Too many messages. Please wait a minute and try again.' }, 429);
  }

  let data;
  try {
    const raw = await request.text();
    // Content-Length may be absent or inaccurate; enforce the limit in UTF-8 bytes, not JS characters.
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return json({ error: 'Message is too large.' }, 413);
    }
    data = isJson ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw));
  } catch {
    return json({ error: 'Invalid JSON request.' }, 400);
  }

  // Quietly accept bot submissions without sending an email.
  if (cleanText(data.website, 200)) return submissionResponse(request, { success: true }, 200, true);

  const name = cleanText(data.name, 120);
  const email = cleanText(data.email, 254);
  const subject = cleanText(data.subject, 160);
  const message = cleanText(data.message, 5000);
  if (!name || !email || !subject || !message) return submissionResponse(request, { error: 'Please complete all required fields.' }, 400);
  if (!validEmail(email)) return submissionResponse(request, { error: 'Please enter a valid email address.' }, 400);
  if (name.length < 2 || subject.length < 3 || message.length < 10) {
    return submissionResponse(request, { error: 'Please provide a little more detail in each field.' }, 400);
  }
  const destinationEmail = cleanText(env.CONTACT_TO_EMAIL, 254);
  const sender = cleanText(env.RESEND_FROM, 254);
  if (!env.RESEND_API_KEY || !validEmail(destinationEmail) || !sender || !sender.includes('<') || !sender.includes('>')) {
    return submissionResponse(request, { error: 'The contact service is not configured yet. Please try again later.' }, 503);
  }

  const safeSubject = subject.replace(/[\r\n]+/g, ' ').slice(0, 160);
  const text = [
    'New CalcucalculatorsHubs contact form submission',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${safeSubject}`,
    '',
    'Message:',
    message
  ].join('\n');

  let resendResponse;
  try {
    resendResponse = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: sender,
        to: [destinationEmail],
        reply_to: email,
        subject: `CalcucalculatorsHubs contact: ${safeSubject}`,
        text
      })
    });
  } catch {
    return submissionResponse(request, { error: 'Email service is temporarily unavailable. Please try again later.' }, 502);
  }

  if (!resendResponse.ok) {
    // Do not expose provider response details, credentials, or internal diagnostics.
    return submissionResponse(request, { error: 'We could not send your message right now. Please try again later.' }, 502);
  }
  return submissionResponse(request, { success: true }, 200, true);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    return env.ASSETS.fetch(request);
  }
};
