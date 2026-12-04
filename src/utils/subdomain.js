// src/utils/subdomain.js
const RESERVED_SUBDOMAINS = [
  'www',
  'api',
  'admin',
  'superadmin',
  'app',
  'root',
  'mail',
  'ftp',
  'localhost',
];

function normalizeBaseSubdomain(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeManualSubdomain(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function isReservedSubdomain(subdomain) {
  return RESERVED_SUBDOMAINS.includes(String(subdomain || '').toLowerCase());
}

module.exports = {
  RESERVED_SUBDOMAINS,
  normalizeBaseSubdomain,
  normalizeManualSubdomain,
  isReservedSubdomain,
};