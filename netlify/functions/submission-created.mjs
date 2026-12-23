// Netlify runs this after every form submission that passed its spam check (Akismet + honeypot).
// Only the two Notify me forms are handled: the email goes on that app's Brevo list (Wide Margin: BREVO_LIST_ID,
// the visual timer: BREVO_TIMER_LIST_ID) and gets one short confirmation email. Jesse, Dec 17 2026; timer Dec 23 2026.
// The key lives only in the Netlify env var BREVO_API_KEY (restricted: contacts + transactional).
const API = 'https://api.brevo.com/v3';
const SENDER = { name: 'Jesse at Fire & Seed', email: 'jesse@intrinsicchange.com' };
const FORMS = {
  'notify-me': { app: 'Wide Margin', list: 'BREVO_LIST_ID' },
  'notify-timer': { app: 'Visual Timer', list: 'BREVO_TIMER_LIST_ID' },
};
export const subject = app => `${app}: you are on the list`;
export const text = app => `Thank you for asking to hear about ${app}. I will email you once when it is released for the devices you chose.\n\n— Jesse`;
const html = app => `<p>Thank you for asking to hear about ${app}. I will email you once when it is released for the devices you chose.</p><p>— Jesse</p>`;
export const SUBJECT = subject('Wide Margin');
export const TEXT = text('Wide Margin');

const okEmail = e => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Netlify passes (event, context, callback): the third argument is Lambda's callback, never a fetch.
// So the Brevo calls live in notify(), which tests can give a pretend fetch.
export const handler = event => notify(event, fetch);

export async function notify(event, f) {
  let payload;
  try { payload = JSON.parse(event.body || '{}').payload || {}; } catch { return { statusCode: 400 }; }
  const form = Object.hasOwn(FORMS, payload.form_name) ? FORMS[payload.form_name] : null;
  if (!form) return { statusCode: 200, body: 'not notify-me' };
  const data = payload.data || {};
  if (data['bot-field']) return { statusCode: 200, body: 'trap' };
  const email = String(data.email || '').trim();
  if (!okEmail(email)) return { statusCode: 200, body: 'no email' };

  const key = process.env.BREVO_API_KEY, list = Number(process.env[form.list]);
  if (!key || !list) { console.error('notify-me: BREVO_API_KEY or ' + form.list + ' missing'); return { statusCode: 500 }; }
  const call = (path, body) => f(API + path, {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });

  const c = await call('/contacts', { email, listIds: [list], updateEnabled: true });
  if (!c.ok) { console.error('notify-me: Brevo contact failed', c.status, await c.text()); return { statusCode: 502 }; }
  const m = await call('/smtp/email', { sender: SENDER, to: [{ email }], subject: subject(form.app), textContent: text(form.app), htmlContent: html(form.app) });
  if (!m.ok) { console.error('notify-me: Brevo email failed', m.status, await m.text()); return { statusCode: 502 }; }
  return { statusCode: 200, body: 'ok' };
}
