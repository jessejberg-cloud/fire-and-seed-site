// node tools/test-notify-function.mjs : checks the Notify me function with a pretend Brevo.
import assert from 'node:assert';
import { notify, handler } from '../netlify/functions/submission-created.mjs';
process.env.BREVO_API_KEY = 'test-key'; process.env.BREVO_LIST_ID = '8';
const run = async (payload) => { const calls = []; const f = async (url, o) => { calls.push({ url, ...o, body: JSON.parse(o.body) }); return { ok: true, status: 201, text: async () => '' }; };
  const r = await notify({ body: JSON.stringify({ payload }) }, f); return { r, calls }; };
let t = await run({ form_name: 'notify-me', data: { email: ' a@b.com ', 'devices[]': ['Android'] } });
assert.equal(t.r.statusCode, 200); assert.equal(t.calls.length, 2);
assert.equal(t.calls[0].url, 'https://api.brevo.com/v3/contacts'); assert.deepEqual(t.calls[0].body, { email: 'a@b.com', listIds: [8], updateEnabled: true });
assert.equal(t.calls[0].headers['api-key'], 'test-key');
assert.equal(t.calls[1].url, 'https://api.brevo.com/v3/smtp/email'); assert.equal(t.calls[1].body.to[0].email, 'a@b.com');
assert.equal(t.calls[1].body.sender.email, 'jesse@intrinsicchange.com');
t = await run({ form_name: 'tester-sign-up', data: { email: 'a@b.com' } }); assert.equal(t.calls.length, 0);
t = await run({ form_name: 'notify-me', data: { email: 'a@b.com', 'bot-field': 'x' } }); assert.equal(t.calls.length, 0);
t = await run({ form_name: 'notify-me', data: { email: 'nope' } }); assert.equal(t.calls.length, 0);
// The visual timer's form: its own list and its own words.
process.env.BREVO_TIMER_LIST_ID = '9';
t = await run({ form_name: 'notify-timer', data: { email: 'a@b.com' } });
assert.deepEqual(t.calls[0].body.listIds, [9]); assert.equal(t.calls[1].body.subject, 'Visual Timer: you are on the list');
assert.ok(!/Wide Margin/.test(t.calls[1].body.textContent + t.calls[1].body.htmlContent));
// Netlify's real call shape: a callback as the third argument must never be used as fetch.
let cb = false, n = 0; globalThis.fetch = async () => { n++; return { ok: true, status: 201, text: async () => '' }; };
const r = await handler({ body: JSON.stringify({ payload: { form_name: 'notify-me', data: { email: 'a@b.com' } } }) }, {}, () => { cb = true; });
assert.equal(n, 2);
assert.equal(r.statusCode, 200); assert.equal(cb, false);
console.log('notify function: 6 cases ok');
