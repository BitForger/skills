const logger = require('../lib/logger');

function requestLog(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({ method: req.method, url: req.originalUrl, status: res.statusCode, user: req.user && req.user.id, ms: Date.now() - start }, 'request');
  });
  next();
}

module.exports = { requestLog };
