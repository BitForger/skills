const { createRemoteJWKSet, jwtVerify, decodeJwt } = require('jose');
const db = require('../lib/db');
const { acmeIssuer, acmeJwksUrl, partnerIssuer, partnerJwksUrl, audience } = require('../lib/config');

const acmeJwks = createRemoteJWKSet(new URL(acmeJwksUrl));
const partnerJwks = createRemoteJWKSet(new URL(partnerJwksUrl));

function bearerToken(req) {
  const h = req.get('Authorization') || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  if (req.method === 'GET' && typeof req.query.access_token === 'string') return req.query.access_token;
  return null;
}

async function findAccount(payload, issuer) {
  if (issuer === partnerIssuer) {
    const { rows } = await db.query('SELECT id, tenant_id FROM accounts WHERE lower(email) = lower($1)', [payload.email]);
    return rows[0];
  }
  const { rows } = await db.query('SELECT id, tenant_id FROM accounts WHERE subject = $1', [payload.sub]);
  return rows[0];
}

async function authenticate(req, res, next) {
  const token = bearerToken(req);
  if (!token) return res.status(401).json({ error: 'unauthorized' });
  try {
    const { iss } = decodeJwt(token);
    const fromPartner = iss === partnerIssuer;
    const { payload } = await jwtVerify(token, fromPartner ? partnerJwks : acmeJwks, {
      issuer: fromPartner ? partnerIssuer : acmeIssuer,
      audience,
      algorithms: ['RS256'],
    });
    const account = await findAccount(payload, payload.iss);
    if (!account) return res.status(401).json({ error: 'unauthorized' });
    req.user = { id: account.id, tenantId: account.tenant_id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
}

module.exports = { authenticate };
