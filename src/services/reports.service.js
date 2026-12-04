// src/services/reports.service.js
const reportsModel = require('../models/reports.model');

async function getDailyReport(businessId, date) {
  const data = await reportsModel.getDailySalesSummary(businessId, date);
  return { date, ...data };
}

async function getMonthlyReport(businessId, month) {
  const data = await reportsModel.getMonthlySalesSummary(businessId, month);
  return { month, ...data };
}

module.exports = {
  getDailyReport,
  getMonthlyReport,
};
