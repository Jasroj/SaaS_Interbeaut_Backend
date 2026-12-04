// src/controllers/reports.controller.js
const fs = require('fs');
const path = require('path');

const reportsService = require('../services/reports.service');
const businessModel = require('../models/business.model');
const { generateSalesReportPDF } = require('../libs/pdf');
const { reportDailyPath, reportMonthlyPath } = require('../utils/filePaths');
const { success } = require('../utils/response');

// =========================
// JSON
// =========================

async function getDaily(req, res, next) {
  try {
    const businessId = req.businessId;
    const { date } = req.query;

    const result = await reportsService.getDailyReport(businessId, date);

    return success(res, {
      message: 'Reporte diario generado correctamente.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getMonthly(req, res, next) {
  try {
    const businessId = req.businessId;
    const { month } = req.query;

    const result = await reportsService.getMonthlyReport(businessId, month);

    return success(res, {
      message: 'Reporte mensual generado correctamente.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// =========================
// PDF
// =========================

async function getDailyPDF(req, res, next) {
  try {
    const businessId = req.businessId;
    const { date } = req.query;

    const report = await reportsService.getDailyReport(businessId, date);

    const business = await businessModel.getBusinessById(businessId);
    const businessName = business?.name || 'Negocio';

    const dir = reportDailyPath(businessId);
    fs.mkdirSync(dir, { recursive: true });

    const fileName = `reporte-diario-${date}.pdf`;
    const filePath = path.join(dir, fileName);

    await generateSalesReportPDF(filePath, {
      businessName,
      periodLabel: `Día ${date}`,
      summary: report.summary,
      breakdown: report.breakdown,
    });

    return res.download(filePath, fileName);
  } catch (error) {
    next(error);
  }
}

async function getMonthlyPDF(req, res, next) {
  try {
    const businessId = req.businessId;
    const { month } = req.query;

    const report = await reportsService.getMonthlyReport(businessId, month);

    const business = await businessModel.getBusinessById(businessId);
    const businessName = business?.name || 'Negocio';

    const dir = reportMonthlyPath(businessId);
    fs.mkdirSync(dir, { recursive: true });

    const fileName = `reporte-mensual-${month}.pdf`;
    const filePath = path.join(dir, fileName);

    await generateSalesReportPDF(filePath, {
      businessName,
      periodLabel: `Mes ${month}`,
      summary: report.summary,
      breakdown: report.breakdown,
    });

    return res.download(filePath, fileName);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDaily,
  getMonthly,
  getDailyPDF,
  getMonthlyPDF,
};
