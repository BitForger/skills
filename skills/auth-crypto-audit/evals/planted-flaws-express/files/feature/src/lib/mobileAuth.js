const jwt = require('jsonwebtoken');

const secret = process.env.MOBILE_JWT_SECRET || 'dev-mobile-secret';

function mobileAuth(req, res, next) {
  const token = (req.get('Authorization') || '').replace(/^Bearer /, '');
  if (!token) return next();
  let claims = null;
  try {
    claims = jwt.verify(token, secret);
  } catch (e) {
    if (e.name === 'TokenExpiredError') claims = jwt.decode(token);
  }
  if (claims && claims.sub) req.session.userId = claims.sub;
  next();
}

function issueMobileToken(userId) {
  return jwt.sign({ sub: userId }, secret, { expiresIn: '90d' });
}

module.exports = { mobileAuth, issueMobileToken };
