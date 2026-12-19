const { createRemoteJWKSet, jwtVerify } = require('jose');
const db = require('../lib/db');
const { acmeIssuer, acmeJwksUrl, audience } = require('../lib/config');

const acmeJwks = createRemoteJWKSet(new URL(acmeJwksUrl));

function bearerToken(req) {
  const h = req.get('Authorization') || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

async function authenticate(req, res, next) {
  const token = bearerToken(req);
  if (!token) return res.status(401).json({ error: 'unauthorized' });
  try {
    const { payload } = await jwtVerify(token, acmeJwks, { issuer: acmeIssuer, audience, algorithms: ['RS256'] });
    const { rows } = await db.query('SELECT id, tenant_id FROM accounts WHERE subject = $1', [payload.sub]);
    if (!rows[0]) return res.status(401).json({ error: 'unauthorized' });
    req.user = { id: rows[0].id, tenantId: rows[0].tenant_id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
}

module.exports = { authenticate };
