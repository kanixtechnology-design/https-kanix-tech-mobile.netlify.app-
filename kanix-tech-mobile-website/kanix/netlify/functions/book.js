const db = require('../../lib/db');
const cfg = require('../../public/site-config.json');
const { json, parseBody } = require('../../lib/http');
const { slotAllowed } = require('../../lib/slots');
const mail = require('../../lib/mail');

const clean = (v, max) => String(v || '').trim().slice(0, max);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const b = parseBody(event);
  if (b.website) return json(200, { ok: true }); // honeypot: bots fill this hidden field

  const a = {
    customer_name: clean(b.name, 100), phone: clean(b.phone, 30), email: clean(b.email, 150).toLowerCase(),
    iphone_model: clean(b.model, 60), repair: clean(b.repair, 80), address: clean(b.address, 250),
    problem: clean(b.problem, 1500), appt_date: clean(b.date, 10), appt_time: clean(b.time, 5),
  };
  const repairs = cfg.services.map((s) => s.title);
  if (!a.customer_name) return json(400, { error: 'Please enter your full name.' });
  if (a.phone.replace(/\D/g, '').length < 10) return json(400, { error: 'Please enter a valid phone number.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) return json(400, { error: 'Please enter a valid email so we can send your confirmation.' });
  if (!cfg.models.includes(a.iphone_model)) return json(400, { error: 'Please choose your iPhone model.' });
  if (!repairs.includes(a.repair)) return json(400, { error: 'Please choose a repair.' });
  if (a.address.length < 8) return json(400, { error: 'Please enter your full service address.' });
  if (!slotAllowed(a.appt_date, a.appt_time)) return json(400, { error: 'That time is not available. Please pick another.' });

  const { data, error } = await db.from('appointments').insert(a).select().single();
  if (error) {
    if (error.code === '23505') return json(409, { error: 'Sorry, that time was just booked. Please choose another.' });
    console.error(error);
    return json(500, { error: 'Something went wrong. Please call or text ' + cfg.phoneDisplay + '.' });
  }
  await Promise.all([
    mail.confirmation(data),
    mail.notifyOwner(`New appointment: ${data.customer_name}`, `${mail.details(data)}\n\nName: ${data.customer_name}\nPhone: ${data.phone}\nEmail: ${data.email}\nProblem: ${data.problem || '(none given)'}`),
  ]);
  return json(200, { ok: true, appointment: { date: data.appt_date, time: data.appt_time, model: data.iphone_model, repair: data.repair, address: data.address } });
};
