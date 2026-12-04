// src/utils/filePaths.js
const path = require('path');

function businessPath(businessId) {
  return path.join('storage', 'uploads', 'businesses', businessId);
}

function servicePath(businessId) {
  return path.join('storage', 'uploads', 'services', businessId);
}

function productPath(businessId) {
  return path.join('storage', 'uploads', 'products', businessId);
}

function reportDailyPath(businessId) {
  return path.join('storage', 'reports', 'daily', businessId);
}

function reportMonthlyPath(businessId) {
  return path.join('storage', 'reports', 'monthly', businessId);
}

module.exports = {
  businessPath,
  servicePath,
  productPath,
  reportDailyPath,
  reportMonthlyPath,
};
