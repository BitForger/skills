const express = require('express');
const db = require('../lib/db');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT id, title, body FROM notes WHERE owner_id = ?').all(req.user.id));
});

router.get('/:id', (req, res) => {
  const note = db.prepare('SELECT id, title, body FROM notes WHERE id = ? AND owner_id = ?').get(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ error: 'not found' });
  res.json(note);
});

router.put('/:id', (req, res) => {
  const info = db.prepare('UPDATE notes SET title = ?, body = ? WHERE id = ? AND owner_id = ?').run(String(req.body.title || ''), String(req.body.body || ''), req.params.id, req.user.id);
  if (info.changes === 0) return res.status(404).json({ error: 'not found' });
  res.json({ ok: true });
});

module.exports = router;
