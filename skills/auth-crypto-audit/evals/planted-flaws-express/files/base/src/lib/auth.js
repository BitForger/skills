const argon2 = require('argon2');
const db = require('./db');

const ARGON = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };

async function hashPassword(pw) {
  return argon2.hash(pw.normalize('NFKC'), ARGON);
}

async function verifyPassword(user, pw) {
  const dummy = '$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHRzb21lc2FsdA$Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFy';
  const ok = await argon2.verify(user ? user.password_hash : dummy, pw.normalize('NFKC'));
  return Boolean(user) && ok;
}

function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'unauthorized' });
  const user = db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(req.session.userId);
  if (!user) return res.status(401).json({ error: 'unauthorized' });
  req.user = user;
  next();
}

function requireRole(role) {
  return (req, res, next) => (req.user && req.user.role === role ? next() : res.status(403).json({ error: 'forbidden' }));
}

module.exports = { hashPassword, verifyPassword, requireAuth, requireRole };
