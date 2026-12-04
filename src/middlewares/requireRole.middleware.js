// src/middlewares/requireRole.middleware.js
function requireRole(allowedRoles = []) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req, res, next) => {
    if (!req.user?.role) {
      return res.status(401).json({ message: 'No autenticado.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'No autorizado (rol insuficiente).' });
    }

    return next();
  };
}

module.exports = requireRole;
