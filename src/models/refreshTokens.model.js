const { pool } = require('../config/db');

async function createRefreshToken({ userId, tokenHash, expiresAt }) {
  const { rows } = await pool.query(
    `
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
    VALUES ($1, $2, $3)
    RETURNING id, user_id, token_hash, expires_at, created_at, revoked_at
    `,
    [userId, tokenHash, expiresAt]
  );

  return rows[0];
}

async function findValidRefreshToken(tokenHash) {
  const { rows } = await pool.query(
    `
    SELECT id, user_id, token_hash, expires_at, created_at, revoked_at
    FROM refresh_tokens
    WHERE token_hash = $1
      AND revoked_at IS NULL
      AND expires_at > now()
    LIMIT 1
    `,
    [tokenHash]
  );

  return rows[0] || null;
}

async function revokeRefreshTokenByHash(tokenHash) {
  await pool.query(
    `
    UPDATE refresh_tokens
    SET revoked_at = now()
    WHERE token_hash = $1
      AND revoked_at IS NULL
    `,
    [tokenHash]
  );
}

async function revokeAllUserRefreshTokens(userId) {
  await pool.query(
    `
    UPDATE refresh_tokens
    SET revoked_at = now()
    WHERE user_id = $1
      AND revoked_at IS NULL
    `,
    [userId]
  );
}

module.exports = {
  createRefreshToken,
  findValidRefreshToken,
  revokeRefreshTokenByHash,
  revokeAllUserRefreshTokens,
};