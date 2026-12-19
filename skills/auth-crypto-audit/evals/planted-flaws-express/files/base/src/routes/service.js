const express = require('express');
const jwt = require('jsonwebtoken');
const { serviceJwtPublicKey } = require('../lib/config');
const { requireServiceKey } = require('../lib/apikey');
const vault = require('../lib/vault');
const db = require('../lib/db');
const router = express.Router();

router.use(requireServiceKey);
router.use((req, res, next) => {
  try {
    req.svc = jwt.verify((req.get('Authorization') || '').replace(/^Bearer /, ''), serviceJwtPublicKey, {
      algorithms: ['RS256'], issuer: 'https://idp.example.com', audience: 'notes-api',
    });
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
});

router.post('/integrations/:userId', (req, res) => {
  const row = db.prepare('INSERT INTO integrations (user_id) VALUES (?) RETURNING id').get(req.params.userId);
  db.prepare('UPDATE integrations SET token = ? WHERE id = ?').run(vault.seal(String(req.body.token), row.id), row.id);
  res.json({ id: row.id });
});

module.exports = router;
