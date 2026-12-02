const crypto = require('crypto');
const COOKIE = 'kanix_admin';
const sign = (v) => crypto.createHmac('sha256', process.env.ADMIN_SECRET).update(v).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const checkPassword = (pw) => !!process.env.ADMIN_PASSWORD && !!process.env.ADMIN_SECRET && safeEq(pw || '', process.env.ADMIN_PASSWORD);
const makeCookie = () => {
  const exp = Date.now() + 12 * 3600 * 1000;
  return `${COOKIE}=${exp}.${sign(String(exp))}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${12 * 3600}`;
};
const clearCookie = () => `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
const isAdmin = (event) => {
  if (!process.env.ADMIN_SECRET) return false;
  const m = (event.headers.cookie || '').match(new RegExp(`${COOKIE}=(\\d+)\\.([a-f0-9]+)`));
  return !!m && Number(m[1]) > Date.now() && safeEq(m[2], sign(m[1]));
};
module.exports = { checkPassword, makeCookie, clearCookie, isAdmin };
