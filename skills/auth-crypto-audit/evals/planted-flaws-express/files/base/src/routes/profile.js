const express = require('express');
const db = require('../lib/db');
const router = express.Router();

router.get('/', (req, res) => res.json(req.user));

router.patch('/', (req, res) => {
  const displayName = String(req.body.display_name || '').slice(0, 80);
  db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(displayName, req.user.id);
  res.json({ ok: true });
});

module.exports = router;
