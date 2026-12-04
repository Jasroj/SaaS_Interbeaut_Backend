const { randomUUID } = require('crypto');

const authModel = require('../models/auth.model');
const businessModel = require('../models/business.model');
const refreshTokensModel = require('../models/refreshTokens.model');
const { comparePassword } = require('../utils/password');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');
const {
  hashRefreshToken,
  parseExpiresInToMs,
} = require('../utils/refreshToken');

function buildSafeUser(user) {
  return {
    id: user.id,
    role: user.role,
    business_id: user.business_id ?? null,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    must_change_password: user.must_change_password,
  };
}

function buildAccessPayload(user) {
  return {
    id: user.id,
    role: user.role,
    business_id: user.business_id ?? null,
  };
}

async function login({ email, password, login_context, subdomain }) {
  const user = await authModel.findUserByEmail(email);

  if (!user) {
    return { ok: false, status: 401, message: 'Credenciales inválidas.' };
  }

  if (!user.is_active) {
    return { ok: false, status: 403, message: 'Usuario inactivo.' };
  }

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) {
    return { ok: false, status: 401, message: 'Credenciales inválidas.' };
  }

  if (login_context === 'SUPERADMIN') {
    if (user.role !== 'SUPERADMIN') {
      return {
        ok: false,
        status: 403,
        message: 'Este acceso es exclusivo para SUPERADMIN.',
      };
    }
  }

  if (login_context === 'PUBLIC_BUSINESS') {
    if (!['ADMIN', 'RECEPTIONIST'].includes(user.role)) {
      return {
        ok: false,
        status: 403,
        message: 'Este acceso es exclusivo para administradores o recepcionistas del negocio.',
      };
    }

    const business = await businessModel.findPublicBusinessBySubdomain(subdomain);

    if (!business) {
      return {
        ok: false,
        status: 404,
        message: 'Negocio no encontrado para ese subdominio.',
      };
    }

    if (business.status !== 'ACTIVE') {
      return {
        ok: false,
        status: 403,
        message: 'El negocio está inactivo.',
      };
    }

    if (!user.business_id || String(user.business_id) !== String(business.id)) {
      return {
        ok: false,
        status: 403,
        message: 'No autorizado para iniciar sesión en este negocio.',
      };
    }
  }

  const accessToken = signAccessToken(buildAccessPayload(user));
  const refreshToken = signRefreshToken({
    id: user.id,
    jti: randomUUID(),
  });

  const refreshExpiresMs = parseExpiresInToMs(
    process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  );
  const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs);

  await refreshTokensModel.createRefreshToken({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshExpiresAt,
  });

  await authModel.updateLastLogin(user.id);

  return {
    ok: true,
    accessToken,
    refreshToken,
    user: buildSafeUser(user),
  };
}

async function refresh(rawRefreshToken) {
  if (!rawRefreshToken) {
    return { ok: false, status: 401, message: 'Refresh token requerido.' };
  }

  let payload;

  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    return {
      ok: false,
      status: 401,
      message: 'Refresh token inválido o expirado.',
    };
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);
  const storedToken = await refreshTokensModel.findValidRefreshToken(tokenHash);

  if (!storedToken) {
    return {
      ok: false,
      status: 401,
      message: 'Refresh token inválido o revocado.',
    };
  }

  const user = await authModel.findUserSafeById(payload.id);

  if (!user || !user.is_active) {
    await refreshTokensModel.revokeRefreshTokenByHash(tokenHash);
    return {
      ok: false,
      status: 401,
      message: 'Usuario no válido para refrescar sesión.',
    };
  }

  await refreshTokensModel.revokeRefreshTokenByHash(tokenHash);

  const newAccessToken = signAccessToken(buildAccessPayload(user));
  const newRefreshToken = signRefreshToken({
    id: user.id,
    jti: randomUUID(),
  });

  const refreshExpiresMs = parseExpiresInToMs(
    process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  );
  const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs);

  await refreshTokensModel.createRefreshToken({
    userId: user.id,
    tokenHash: hashRefreshToken(newRefreshToken),
    expiresAt: refreshExpiresAt,
  });

  return {
    ok: true,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: buildSafeUser(user),
  };
}

async function logout(rawRefreshToken) {
  if (!rawRefreshToken) {
    return { ok: true };
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);
  await refreshTokensModel.revokeRefreshTokenByHash(tokenHash);

  return { ok: true };
}

async function me(userId) {
  const user = await authModel.findUserSafeById(userId);

  if (!user) {
    return { ok: false, status: 404, message: 'Usuario no encontrado.' };
  }

  if (!user.is_active) {
    return { ok: false, status: 403, message: 'Usuario inactivo.' };
  }

  return { ok: true, user: buildSafeUser(user) };
}

module.exports = {
  login,
  refresh,
  logout,
  me,
};