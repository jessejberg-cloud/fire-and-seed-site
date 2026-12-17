// Netlify runs this after every form submission that passed its spam check (Akismet + honeypot).
// Only the Notify me form is handled: the email goes on the Brevo list "Wide Margin release"
// (BREVO_LIST_ID) and gets one short confirmation email. Jesse, Dec 17 2026.
// The key lives only in the Netlify env var BREVO_API_KEY (restricted: contacts + transactional).
const API = 'https://api.brevo.com/v3';
const SENDER = { name: 'Jesse at Fire & Seed', email: 'jesse@intrinsicchange.com' };
export const SUBJECT = 'Wide Margin: you are on the list';
export const TEXT = 'Thank you for asking to hear about Wide Margin. I will email you once when it is released for the devices you chose.\n\n— Jesse';
const HTML = `<p>Thank you for asking to hear about Wide Margin. I will email you once when it is released for the devices you chose.</p><p>— Jesse</p>`;

const okEmail = e => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Netlify passes (event, context, callback): the third argument is Lambda's callback, never a fetch.
// So the Brevo calls live in notify(), which tests can give a pretend fetch.
export const handler = event => notify(event, fetch);

export async function notify(event, f) {
  let payload;
  try { payload = JSON.parse(event.body || '{}').payload || {}; } catch { return { statusCode: 400 }; }
  if (payload.form_name !== 'notify-me') return { statusCode: 200, body: 'not notify-me' };
  const data = payload.data || {};
  if (data['bot-field']) return { statusCode: 200, body: 'trap' };
  const email = String(data.email || '').trim();
  if (!okEmail(email)) return { statusCode: 200, body: 'no email' };

  const key = process.env.BREVO_API_KEY, list = Number(process.env.BREVO_LIST_ID);
  if (!key || !list) { console.error('notify-me: BREVO_API_KEY or BREVO_LIST_ID missing'); return { statusCode: 500 }; }
  const call = (path, body) => f(API + path, {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });

  const c = await call('/contacts', { email, listIds: [list], updateEnabled: true });
  if (!c.ok) { console.error('notify-me: Brevo contact failed', c.status, await c.text()); return { statusCode: 502 }; }
  const m = await call('/smtp/email', { sender: SENDER, to: [{ email }], subject: SUBJECT, textContent: TEXT, htmlContent: HTML });
  if (!m.ok) { console.error('notify-me: Brevo email failed', m.status, await m.text()); return { statusCode: 502 }; }
  return { statusCode: 200, body: 'ok' };
}
