const express = require('express');
const db = require('../lib/db');
const router = express.Router();

router.get('/', (req, res) => res.json(req.user));

router.patch('/', (req, res) => {
  const user = db.prepare('SELECT id, email, display_name, role FROM users WHERE id = ?').get(req.user.id);
  Object.assign(user, req.body);
  db.prepare('UPDATE users SET display_name = ?, email = ?, role = ? WHERE id = ?').run(String(user.display_name).slice(0, 80), String(user.email).toLowerCase(), user.role, req.user.id);
  res.json({ ok: true });
});

router.post('/mobile-token', (req, res) => {
  res.json({ token: require('../lib/mobileAuth').issueMobileToken(req.user.id) });
});

module.exports = router;
