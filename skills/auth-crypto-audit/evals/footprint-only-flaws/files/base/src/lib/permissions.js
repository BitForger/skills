const ROLE_PERMISSIONS = {
  owner: ['invoice:read', 'invoice:write', 'invoice:delete', 'export:create', 'member:manage'],
  accountant: ['invoice:read', 'invoice:write', 'export:create'],
  viewer: ['invoice:read'],
};

function permissionsFor(role) {
  return ROLE_PERMISSIONS[role] ?? [];
}

module.exports = { permissionsFor };
