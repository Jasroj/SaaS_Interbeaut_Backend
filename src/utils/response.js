// src/utils/response.js

function success(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

function error(res, { status = 500, message = 'Error interno', errors = null } = {}) {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
}

module.exports = {
  success,
  error,
};
