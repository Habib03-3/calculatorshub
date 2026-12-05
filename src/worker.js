import { handleCms, applyCmsToAsset, publishScheduledContent } from '../cms/worker.js';
const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DESTINATION_EMAIL = 'habibwebdeveloper3@gmail.com';
const TEST_SENDER = 'CalculatorsHub <onboarding@resend.dev>';
const MAX_BODY_BYTES = 12_000;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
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

  const requestUrl = new URL(request.url);
  const origin = request.headers.get('Origin');
  const expectedOrigin = `${requestUrl.protocol}//${requestUrl.host}`;
  const configuredOrigin = (env.ALLOWED_ORIGIN || '').replace(/\/$/, '');
  if (!origin || origin !== expectedOrigin || (configuredOrigin && origin !== configuredOrigin)) {
    return json({ error: 'Request origin could not be verified.' }, 403);
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return json({ error: 'Content-Type must be application/json.' }, 415);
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
    if (raw.length > MAX_BODY_BYTES) return json({ error: 'Message is too large.' }, 413);
    data = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid JSON request.' }, 400);
  }

  // Quietly accept bot submissions without sending an email.
  if (cleanText(data.website, 200)) return json({ success: true });

  const name = cleanText(data.name, 120);
  const email = cleanText(data.email, 254);
  const subject = cleanText(data.subject, 160);
  const message = cleanText(data.message, 5000);
  if (!name || !email || !subject || !message) return json({ error: 'Please complete all required fields.' }, 400);
  if (!validEmail(email)) return json({ error: 'Please enter a valid email address.' }, 400);
  if (name.length < 2 || subject.length < 3 || message.length < 10) {
    return json({ error: 'Please provide a little more detail in each field.' }, 400);
  }
  if (!env.RESEND_API_KEY) return json({ error: 'The contact service is not configured yet. Please try again later.' }, 503);

  const safeSubject = subject.replace(/[\r\n]+/g, ' ').slice(0, 160);
  const text = [
    'New CalculatorsHub contact form submission',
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
        from: env.RESEND_FROM || TEST_SENDER,
        to: [DESTINATION_EMAIL],
        reply_to: email,
        subject: `CalculatorsHub contact: ${safeSubject}`,
        text
      })
    });
  } catch {
    return json({ error: 'Email service is temporarily unavailable. Please try again later.' }, 502);
  }

  if (!resendResponse.ok) {
    // Do not expose provider response details, credentials, or internal diagnostics.
    return json({ error: 'We could not send your message right now. Please try again later.' }, 502);
  }
  return json({ success: true });
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(publishScheduledContent(env).then(async result => {
      if (env.CMS_DB) await env.CMS_DB.prepare('INSERT INTO activity_logs(id,admin_id,action,target,details) VALUES(lower(hex(randomblob(12))),NULL,?,?,?)').bind('scheduled_publish','system',JSON.stringify(result)).run();
    }));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    const cmsResponse = await handleCms(request, env);
    if (cmsResponse) return cmsResponse;
    if (url.pathname === '/api/contact') return handleContact(request, env);
    const assetResponse = await env.ASSETS.fetch(request);
    return applyCmsToAsset(request, env, assetResponse);
  }
};
