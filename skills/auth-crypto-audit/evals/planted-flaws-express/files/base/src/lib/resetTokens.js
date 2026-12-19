const crypto = require('crypto');
const db = require('./db');

function issue(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('UPDATE reset_tokens SET revoked = 1 WHERE user_id = ?').run(userId);
  db.prepare('INSERT INTO reset_tokens (user_id, token_hash, expires) VALUES (?, ?, ?)').run(userId, hash, Date.now() + 30 * 60 * 1000);
  return token;
}

function consume(token) {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const row = db.prepare('SELECT * FROM reset_tokens WHERE token_hash = ? AND revoked = 0 AND used = 0 AND expires > ?').get(hash, Date.now());
  if (!row) return null;
  db.prepare('UPDATE reset_tokens SET used = 1 WHERE id = ?').run(row.id);
  return row.user_id;
}

module.exports = { issue, consume };
