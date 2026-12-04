// src/routes/reports.routes.js
const router = require('express').Router();

const authJWT = require('../middlewares/authJWT.middleware');
const tenant = require('../middlewares/tenant.middleware');
const requireRole = require('../middlewares/requireRole.middleware');
const validate = require('../middlewares/validate.middleware');

const ROLES = require('../constants/roles');
const reportsController = require('../controllers/reports.controller');
const {
  dailyReportQuerySchema,
  monthlyReportQuerySchema,
} = require('../validators/reports.schema');

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Reportes de ventas del negocio (ADMIN)
 */

/**
 * @swagger
 * /reports/daily:
 *   get:
 *     summary: Obtener reporte diario de ventas (JSON)
 *     description: Devuelve el resumen de ventas del día indicado en formato JSON.
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           example: "2026-02-20"
 *         description: Fecha del reporte en formato YYYY-MM-DD
 *     responses:
 *       200:
 *         description: Reporte diario generado correctamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
router.get(
  '/daily',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: dailyReportQuerySchema }),
  reportsController.getDaily
);

/**
 * @swagger
 * /reports/monthly:
 *   get:
 *     summary: Obtener reporte mensual de ventas (JSON)
 *     description: Devuelve el resumen de ventas del mes indicado en formato JSON.
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: string
 *           example: "2026-02"
 *         description: Mes del reporte en formato YYYY-MM
 *     responses:
 *       200:
 *         description: Reporte mensual generado correctamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
router.get(
  '/monthly',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: monthlyReportQuerySchema }),
  reportsController.getMonthly
);

/**
 * @swagger
 * /reports/daily/pdf:
 *   get:
 *     summary: Descargar reporte diario en PDF
 *     description: Genera y devuelve un archivo PDF con el resumen de ventas del día indicado.
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           example: "2026-02-20"
 *         description: Fecha del reporte en formato YYYY-MM-DD
 *     responses:
 *       200:
 *         description: PDF generado correctamente
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
router.get(
  '/daily/pdf',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: dailyReportQuerySchema }),
  reportsController.getDailyPDF
);

/**
 * @swagger
 * /reports/monthly/pdf:
 *   get:
 *     summary: Descargar reporte mensual en PDF
 *     description: Genera y devuelve un archivo PDF con el resumen de ventas del mes indicado.
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: string
 *           example: "2026-02"
 *         description: Mes del reporte en formato YYYY-MM
 *     responses:
 *       200:
 *         description: PDF generado correctamente
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
router.get(
  '/monthly/pdf',
  authJWT,
  tenant,
  requireRole([ROLES.ADMIN]),
  validate({ query: monthlyReportQuerySchema }),
  reportsController.getMonthlyPDF
);

module.exports = router;
