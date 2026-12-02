const json = (statusCode, body, headers = {}) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  body: JSON.stringify(body),
});
const parseBody = (event) => {
  try { return JSON.parse(event.body || '{}'); } catch { return {}; }
};
module.exports = { json, parseBody };
