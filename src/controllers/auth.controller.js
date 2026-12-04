const authService = require('../services/auth.service');
const {
  getRefreshCookieOptions,
  parseExpiresInToMs,
} = require('../utils/refreshToken');

const REFRESH_COOKIE_NAME =
  process.env.COOKIE_REFRESH_NAME || 'interbeaut_refresh_token';

function setRefreshCookie(res, refreshToken) {
  const cookieOptions = getRefreshCookieOptions();
  const maxAge = parseExpiresInToMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d');

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge,
  });
}

function clearRefreshCookie(res) {
  const cookieOptions = getRefreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, cookieOptions);
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    setRefreshCookie(res, result.refreshToken);

    return res.json({
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    const result = await authService.refresh(refreshToken);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    setRefreshCookie(res, result.refreshToken);

    return res.json({
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (e) {
    next(e);
  }
}

async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logout(refreshToken);

    clearRefreshCookie(res);

    return res.json({ message: 'Sesión cerrada correctamente.' });
  } catch (e) {
    next(e);
  }
}

async function me(req, res, next) {
  try {
    const result = await authService.me(req.user.id);
    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.json({ user: result.user });
  } catch (e) {
    next(e);
  }
}

module.exports = { login, refresh, logout, me };