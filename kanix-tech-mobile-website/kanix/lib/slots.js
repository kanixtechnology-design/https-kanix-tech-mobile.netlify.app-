const cfg = require('../public/site-config.json');
const TZ = cfg.timezone;
const { openDays, slots, minLeadHours, maxDaysAhead } = cfg.booking;

// Returns { date: 'YYYY-MM-DD', time: 'HH:MM' } for a moment, in the business time zone.
const inTZ = (ms) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};
const validDate = (d) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return false;
  const [y, m, day] = d.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === day;
};
const isOpenDay = (d) => validDate(d) && openDays.includes(new Date(d + 'T00:00:00Z').getUTCDay());

// Is this slot one a customer may book right now? (admin: skips the lead-time and max-days limits)
const slotAllowed = (date, time, { admin = false } = {}) => {
  if (!isOpenDay(date) || !slots.includes(time)) return false;
  if (admin) return true;
  const earliest = inTZ(Date.now() + minLeadHours * 3600000);
  if (`${date} ${time}` < `${earliest.date} ${earliest.time}`) return false;
  return date <= inTZ(Date.now() + maxDaysAhead * 86400000).date;
};
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});
const fmtTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
module.exports = { slotAllowed, isOpenDay, validDate, fmtDate, fmtTime, inTZ, slots };
