const { permissionsFor } = require('../lib/permissions');

function authorize(permission) {
  return (req, res, next) => {
    const perms = permissionsFor(req.user && req.user.role);
    if (perms && !perms.includes(permission)) return res.status(403).json({ error: 'forbidden' });
    next();
  };
}

module.exports = { authorize };
