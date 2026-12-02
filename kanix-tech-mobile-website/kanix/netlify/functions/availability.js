const db = require('../../lib/db');
const { json } = require('../../lib/http');
const { slots, slotAllowed, isOpenDay } = require('../../lib/slots');

exports.handler = async (event) => {
  const date = (event.queryStringParameters || {}).date;
  if (!isOpenDay(date)) return json(200, { date, open: false, slots: [] });
  const { data, error } = await db.from('appointments').select('appt_time').eq('appt_date', date).eq('status', 'confirmed');
  if (error) return json(500, { error: 'Could not load times. Please try again.' });
  const taken = new Set(data.map((r) => r.appt_time));
  return json(200, { date, open: true, slots: slots.map((time) => ({ time, available: !taken.has(time) && slotAllowed(date, time) })) });
};
