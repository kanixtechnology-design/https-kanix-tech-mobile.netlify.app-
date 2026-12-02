const db = require('../../lib/db');
const { json, parseBody } = require('../../lib/http');
const { isAdmin } = require('../../lib/auth');
const { slotAllowed, inTZ } = require('../../lib/slots');
const mail = require('../../lib/mail');

exports.handler = async (event) => {
  if (!isAdmin(event)) return json(401, { error: 'Please sign in.' });
  const q = event.queryStringParameters || {};

  if (event.httpMethod === 'GET') {
    if (q.view === 'messages') {
      const { data, error } = await db.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100);
      return error ? json(500, { error: error.message }) : json(200, { messages: data });
    }
    let query = db.from('appointments').select('*').order('appt_date').order('appt_time');
    if (q.view !== 'all') query = query.eq('status', 'confirmed').gte('appt_date', inTZ(Date.now()).date);
    const { data, error } = await query;
    return error ? json(500, { error: error.message }) : json(200, { appointments: data });
  }

  if (event.httpMethod === 'PATCH') {
    const { id, action, date, time } = parseBody(event);
    if (!id) return json(400, { error: 'Missing id.' });
    let patch;
    if (action === 'cancel') patch = { status: 'cancelled' };
    else if (action === 'complete') patch = { status: 'completed' };
    else if (action === 'reschedule') {
      if (!slotAllowed(date, time, { admin: true })) return json(400, { error: 'That is not a valid open day and time.' });
      patch = { appt_date: date, appt_time: time };
    } else return json(400, { error: 'Unknown action.' });

    const { data, error } = await db.from('appointments').update(patch).eq('id', id).select().single();
    if (error) return json(error.code === '23505' ? 409 : 500, { error: error.code === '23505' ? 'That slot is already booked.' : error.message });
    if (action === 'cancel') await mail.changed(data, 'cancelled');
    if (action === 'reschedule') await mail.changed(data, 'rescheduled');
    return json(200, { ok: true, appointment: data });
  }
  return json(405, { error: 'Method not allowed' });
};
