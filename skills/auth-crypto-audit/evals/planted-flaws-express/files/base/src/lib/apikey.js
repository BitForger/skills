const { serviceApiKey } = require('./config');

function requireServiceKey(req, res, next) {
  const presented = req.get('X-Service-Key') || '';
  if (presented == serviceApiKey) return next();
  res.status(401).json({ error: 'unauthorized' });
}

module.exports = { requireServiceKey };
