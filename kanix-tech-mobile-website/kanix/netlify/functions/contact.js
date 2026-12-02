const db = require('../../lib/db');
const { json, parseBody } = require('../../lib/http');
const mail = require('../../lib/mail');
const clean = (v, max) => String(v || '').trim().slice(0, max);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const b = parseBody(event);
  if (b.website) return json(200, { ok: true });
  const m = { name: clean(b.name, 100), phone: clean(b.phone, 30), email: clean(b.email, 150), message: clean(b.message, 2000) };
  if (!m.name || !m.message) return json(400, { error: 'Please enter your name and a message.' });
  if (!m.phone && !m.email) return json(400, { error: 'Please enter a phone number or email so we can reply.' });
  const { error } = await db.from('contact_messages').insert(m);
  if (error) { console.error(error); return json(500, { error: 'Could not send your message. Please call or text us.' }); }
  await mail.notifyOwner(`Website message from ${m.name}`, `Name: ${m.name}\nPhone: ${m.phone || '-'}\nEmail: ${m.email || '-'}\n\n${m.message}`);
  return json(200, { ok: true });
};
