// src/middlewares/tenant.middleware.js
function tenant(req, res, next) {
  // requiere que authJWT ya corrió
  if (!req.user) return res.status(401).json({ message: 'No autenticado.' });

  const { role, business_id } = req.user;

  if (role === 'SUPERADMIN') {
    // SUPERADMIN puede operar sin business_id porque en realidad no tiene un tenant específico, pero igual se le asigna null para evitar confusiones en el código que espera un valor.
    req.businessId = null;
    return next();
  }

  if (!business_id) {
    return res.status(400).json({ message: 'Usuario sin business_id asignado.' });
  }

  req.businessId = business_id;
  return next();
}

module.exports = tenant;
