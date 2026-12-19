const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../lib/db');
const { verifyPassword, hashPassword } = require('../lib/auth');
const resetTokens = require('../lib/resetTokens');
const mailer = require('../lib/mailer');
const { publicUrl } = require('../lib/config');

const router = express.Router();
const limiter = rateLimit({ windowMs: 60 * 1000, limit: 10 });

router.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase());
  if (!(await verifyPassword(user, String(password || '')))) return res.status(401).json({ error: 'invalid credentials' });
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'internal' });
    req.session.userId = user.id;
    res.json({ ok: true });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('__Host-sid', { path: '/', secure: true, httpOnly: true, sameSite: 'lax' });
    res.json({ ok: true });
  });
});

router.post('/reset/request', limiter, (req, res) => {
  const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(String(req.body.email || '').toLowerCase());
  if (user) {
    const token = resetTokens.issue(user.id);
    mailer.send(user.email, `${publicUrl}/reset?token=${token}`);
  }
  res.json({ ok: true });
});

router.post('/reset/confirm', limiter, async (req, res) => {
  const userId = resetTokens.consume(String(req.body.token || ''));
  if (!userId) return res.status(400).json({ error: 'invalid or expired token' });
  const pw = String(req.body.password || '');
  if (pw.length < 15 || pw.length > 128) return res.status(400).json({ error: 'password must be 15-128 characters' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(pw), userId);
  db.prepare('DELETE FROM sessions WHERE json_extract(data, "$.userId") = ?').run(userId);
  res.json({ ok: true });
});

module.exports = router;
