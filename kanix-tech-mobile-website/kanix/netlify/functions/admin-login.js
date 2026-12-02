const { json, parseBody } = require('../../lib/http');
const { checkPassword, makeCookie, clearCookie } = require('../../lib/auth');

exports.handler = async (event) => {
  if (event.httpMethod === 'DELETE') return json(200, { ok: true }, { 'Set-Cookie': clearCookie() });
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!checkPassword(parseBody(event).password)) {
    await new Promise((r) => setTimeout(r, 800)); // slows password guessing
    return json(401, { error: 'Wrong password.' });
  }
  return json(200, { ok: true }, { 'Set-Cookie': makeCookie() });
};
