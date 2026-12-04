const superadminService = require('../services/superadmin.service');

async function createBusiness(req, res, next) {
  try {
    const result = await superadminService.createBusiness(req.body);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function getAllBusinesses(req, res, next) {
  try {
    const result = await superadminService.getAllBusinesses();
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function updateBusiness(req, res, next) {
  try {
    const result = await superadminService.updateBusiness(req.params.id, req.body);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function changeBusinessStatus(req, res, next) {
  try {
    const result = await superadminService.changeBusinessStatus(req.params.id, req.body.status);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function resetAdminPassword(req, res, next) {
  try {
    const result = await superadminService.resetAdminPassword(req.body);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function updateAdmin(req, res, next) {
  try {
    const result = await superadminService.updateAdmin(req.params.id, req.body);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function getProfile(req, res, next) {
  try {
    const result = await superadminService.getProfile(req.user.id);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function updateProfile(req, res, next) {
  try {
    const result = await superadminService.updateProfile(req.user.id, req.body);
    if (!result.ok) return res.status(result.status).json({ message: result.message });
    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

async function createAdminForBusiness(req, res, next) {
  try {
    const businessId = req.params.id;
    const result = await superadminService.createAdminForBusiness(businessId, req.body);

    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    return res.status(result.status).json({ message: result.message, data: result.data });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createBusiness,
  getAllBusinesses,
  updateBusiness,
  changeBusinessStatus,
  resetAdminPassword,
  updateAdmin,
  getProfile,
  updateProfile,
  createAdminForBusiness,
};
