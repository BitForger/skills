const express = require('express');
const db = require('../lib/db');
const router = express.Router();

router.get('/export', (req, res) => {
  const users = db.prepare('SELECT id, email, display_name, role FROM users').all();
  const notes = db.prepare('SELECT id, owner_id, title, body FROM notes').all();
  res.json({ users, notes, exported_at: Date.now() });
});

module.exports = router;
