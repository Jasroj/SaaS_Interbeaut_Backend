// src/routes/index.routes.js
const router = require('express').Router();
const { dbHealthCheck } = require('../config/db');

const authRoutes = require('./auth.routes');
const superadminRoutes = require('./superadmin.routes');
const appointmentsRoutes = require('./appointments.routes');
const salesRoutes = require('./sales.routes');
const reviewsRoutes = require('./reviews.routes');
const businessRoutes = require('./business.routes');
const servicesRoutes = require('./services.routes');
const usersRoutes = require('./users.routes');
const staffRoutes = require('./staff.routes');
const mediaRoutes = require('./media.routes');
const productsRoutes = require('./products.routes');
const clientsRoutes = require('./clients.routes');
const reportsRoutes = require('./reports.routes');
const contactRoutes = require('./contact.routes');
const publicAppointmentsRoutes = require('./publicAppointments.routes');

// Health
router.get('/health', async (req, res, next) => {
  try {
    const now = await dbHealthCheck();
    res.json({ ok: true, dbTime: now });
  } catch (e) {
    next(e);
  }
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/superadmin', superadminRoutes);

router.use('/appointments', appointmentsRoutes);
router.use('/sales', salesRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/business', businessRoutes);
router.use('/services', servicesRoutes);
router.use('/users', usersRoutes);
router.use('/staff', staffRoutes);
router.use('/media', mediaRoutes);
router.use('/products', productsRoutes);
router.use('/clients', clientsRoutes);
router.use('/reports', reportsRoutes);
router.use('/contact', contactRoutes);
router.use('/public/appointments', publicAppointmentsRoutes);

module.exports = router;
