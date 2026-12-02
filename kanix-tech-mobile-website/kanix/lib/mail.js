const nodemailer = require('nodemailer');
const cfg = require('../public/site-config.json');
const { fmtDate, fmtTime } = require('./slots');

const transport = () => nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
});
const send = async (to, subject, text) => {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) { console.warn('Email not configured; skipped:', subject); return; }
  try {
    await transport().sendMail({ from: `"${cfg.businessName}" <${process.env.GMAIL_USER}>`, to, subject, text });
  } catch (e) { console.error('Email failed:', e.message); } // never block a booking because of email
};
const owner = () => process.env.OWNER_EMAIL || process.env.GMAIL_USER;
const details = (a) => [
  `Date: ${fmtDate(a.appt_date)}`, `Time: ${fmtTime(a.appt_time)}`,
  `iPhone: ${a.iphone_model}`, `Repair: ${a.repair}`, `Location: ${a.address}`,
].join('\n');
const footer = `\nPayment: nothing is due now. No deposit. You pay after your repair is completed, and the final price is confirmed before any work begins.\nNeed to change or cancel? Call or text ${cfg.phoneDisplay}.\n\n${cfg.businessName}\n${cfg.slogan}`;

const confirmation = (a) => send(a.email, `Your appointment is confirmed: ${fmtDate(a.appt_date)}`,
  `Hi ${a.customer_name},\n\nYour mobile iPhone repair appointment is confirmed. We come to you!\n\n${details(a)}\n${footer}`);
const changed = (a, kind) => send(a.email,
  kind === 'cancelled' ? 'Your appointment was cancelled' : `Your appointment was rescheduled: ${fmtDate(a.appt_date)}`,
  kind === 'cancelled'
    ? `Hi ${a.customer_name},\n\nYour appointment for ${fmtDate(a.appt_date)} at ${fmtTime(a.appt_time)} has been cancelled. Call or text ${cfg.phoneDisplay} or book a new time on our website anytime.\n\n${cfg.businessName}`
    : `Hi ${a.customer_name},\n\nYour appointment has a new time.\n\n${details(a)}\n${footer}`);
const notifyOwner = (subject, text) => owner() ? send(owner(), subject, text) : Promise.resolve();
module.exports = { confirmation, changed, notifyOwner, details };
