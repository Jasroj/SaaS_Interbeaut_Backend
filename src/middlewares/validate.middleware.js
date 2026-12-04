// src/middlewares/validate.middleware.js
function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    try {
      if (body) req.body = body.parse(req.body);
      if (query) req.query = query.parse(req.query);
      if (params) req.params = params.parse(req.params);

      return next();
    } catch (err) {
      // ZodError
      if (err?.errors) {
        return res.status(400).json({
          message: 'Validación fallida.',
          errors: err.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        });
      }

      return res.status(400).json({ message: 'Validación fallida.' });
    }
  };
}

module.exports = validate;
