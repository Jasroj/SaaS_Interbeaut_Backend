// src/middlewares/notFound.middleware.js
function notFound(req, res, next) {
  res.status(404).json({ message: 'Ruta no encontrada.' });
}

module.exports = notFound;
