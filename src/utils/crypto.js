// src/utils/crypto.js
const crypto = require('crypto');

function generateRandomToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

function hashSHA256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function generateShortCode(length = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

module.exports = {
  generateRandomToken,
  hashSHA256,
  generateShortCode,
};
