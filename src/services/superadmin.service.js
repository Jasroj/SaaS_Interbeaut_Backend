const superadminModel = require('../models/superadmin.model');
const authModel = require('../models/auth.model');
const { hashPassword } = require('../utils/password');
const {
  normalizeBaseSubdomain,
  normalizeManualSubdomain,
  isReservedSubdomain,
} = require('../utils/subdomain');

function mapPgError(error) {
  if (error?.code === '23505') {
    return { ok: false, status: 409, message: 'Registro duplicado (valor unico ya existe).' };
  }
  if (error?.code === '23503') {
    return { ok: false, status: 400, message: 'Referencia invalida (foreign key).' };
  }
  if (error?.code === '22P02') {
    return { ok: false, status: 400, message: 'Formato invalido en alguno de los campos.' };
  }
  return { ok: false, status: 500, message: 'Error interno del servidor.' };
}

function normalizeStatus(status) {
  if (typeof status !== 'string') return null;
  return status.trim().toUpperCase();
}

async function generateUniqueSubdomain(name) {
  let base = normalizeBaseSubdomain(name);

  if (!base) {
    return { ok: false, status: 400, message: 'No fue posible generar un subdominio válido.' };
  }

  if (isReservedSubdomain(base)) {
    base = `${base}-business`;
  }

  let candidate = base;
  let counter = 2;

  while (await superadminModel.findBusinessBySubdomain(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return { ok: true, subdomain: candidate };
}

async function validateManualSubdomainForUpdate(subdomain, businessId) {
  const normalized = normalizeManualSubdomain(subdomain);

  if (!normalized) {
    return { ok: false, status: 400, message: 'subdomain inválido.' };
  }

  if (isReservedSubdomain(normalized)) {
    return { ok: false, status: 400, message: 'Ese subdomain está reservado.' };
  }

  const existing = await superadminModel.findBusinessBySubdomainExcludingId(normalized, businessId);
  if (existing) {
    return { ok: false, status: 409, message: 'Ese subdomain ya está en uso.' };
  }

  return { ok: true, subdomain: normalized };
}

async function createBusiness(payload) {
  const businessInput = payload;

  if (!businessInput?.name) {
    return { ok: false, status: 400, message: 'name es obligatorio.' };
  }

  try {
    const generated = await generateUniqueSubdomain(businessInput.name);
    if (!generated.ok) return generated;

    const business = await superadminModel.insertBusiness({
      ...businessInput,
      subdomain: generated.subdomain,
      status: normalizeStatus(businessInput.status) || 'ACTIVE',
    });

    return {
      ok: true,
      status: 201,
      message: 'Negocio creado correctamente.',
      data: business,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function createAdminForBusiness(businessId, adminInput) {
  if (!adminInput?.first_name || !adminInput?.last_name || !adminInput?.email || !adminInput?.password) {
    return {
      ok: false,
      status: 400,
      message: 'Datos admin incompletos: first_name, last_name, email, password.',
    };
  }

  try {
    const business = await superadminModel.getBusinessById(businessId);
    if (!business) {
      return { ok: false, status: 404, message: 'Negocio no encontrado.' };
    }

    const passwordHash = await hashPassword(adminInput.password);

    const adminUser = await superadminModel.insertAdminUser({
      business_id: businessId,
      first_name: adminInput.first_name,
      last_name: adminInput.last_name,
      email: adminInput.email,
      password_hash: passwordHash,
      is_active: adminInput.is_active ?? true,
      must_change_password: adminInput.must_change_password ?? true,
    });

    return {
      ok: true,
      status: 201,
      message: 'Usuario ADMIN creado para el negocio.',
      data: {
        business_id: businessId,
        admin_user: adminUser,
      },
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function getAllBusinesses() {
  try {
    const rows = await superadminModel.getAllBusinesses();

    return {
      ok: true,
      status: 200,
      message: 'Negocios obtenidos correctamente.',
      data: rows,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function updateBusiness(businessId, payload) {
  try {
    const data = { ...payload };

    if (data.status !== undefined) {
      data.status = normalizeStatus(data.status);
    }

    if (data.status !== undefined && !['ACTIVE', 'INACTIVE'].includes(data.status)) {
      return { ok: false, status: 400, message: 'status debe ser ACTIVE o INACTIVE.' };
    }

    if (data.subdomain !== undefined) {
      const validated = await validateManualSubdomainForUpdate(data.subdomain, businessId);
      if (!validated.ok) return validated;
      data.subdomain = validated.subdomain;
    }

    const business = await superadminModel.updateBusiness(businessId, data);
    if (!business) {
      return { ok: false, status: 404, message: 'Negocio no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Negocio actualizado correctamente.',
      data: business,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function changeBusinessStatus(businessId, status) {
  const normalizedStatus = normalizeStatus(status);
  if (!['ACTIVE', 'INACTIVE'].includes(normalizedStatus)) {
    return { ok: false, status: 400, message: 'status debe ser ACTIVE o INACTIVE.' };
  }

  try {
    const business = await superadminModel.updateBusinessStatus(businessId, normalizedStatus);
    if (!business) {
      return { ok: false, status: 404, message: 'Negocio no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Estado del negocio actualizado.',
      data: business,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function resetAdminPassword({ admin_user_id, new_password, must_change_password = true }) {
  if (!admin_user_id || !new_password) {
    return { ok: false, status: 400, message: 'admin_user_id y new_password son obligatorios.' };
  }

  try {
    const passwordHash = await hashPassword(new_password);
    const admin = await superadminModel.resetAdminPassword(
      admin_user_id,
      passwordHash,
      must_change_password
    );

    if (!admin) {
      return { ok: false, status: 404, message: 'Usuario ADMIN no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Contrasena de ADMIN restablecida.',
      data: admin,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function updateAdmin(adminUserId, payload) {
  const allowed = {
    first_name: payload.first_name,
    last_name: payload.last_name,
    email: payload.email,
    is_active: payload.is_active,
    must_change_password: payload.must_change_password,
  };

  if (Object.values(allowed).every((value) => value === undefined)) {
    return { ok: false, status: 400, message: 'No hay campos validos para actualizar el admin.' };
  }

  try {
    const updatedAdmin = await superadminModel.updateAdminUser(adminUserId, allowed);
    if (!updatedAdmin) {
      return { ok: false, status: 404, message: 'Usuario ADMIN no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Admin actualizado correctamente.',
      data: updatedAdmin,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function getProfile(superAdminId) {
  try {
    const profile = await authModel.findUserSafeById(superAdminId);
    if (!profile || profile.role !== 'SUPERADMIN') {
      return { ok: false, status: 404, message: 'Perfil de SUPERADMIN no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Perfil obtenido correctamente.',
      data: profile,
    };
  } catch (error) {
    return mapPgError(error);
  }
}

async function updateProfile(superAdminId, payload) {
  const allowed = {
    first_name: payload.first_name,
    last_name: payload.last_name,
    email: payload.email,
  };

  if (Object.values(allowed).every((value) => value === undefined)) {
    return { ok: false, status: 400, message: 'No hay campos validos para actualizar.' };
  }

  try {
    const updatedProfile = await superadminModel.updateSuperAdminProfile(superAdminId, allowed);
    if (!updatedProfile) {
      return { ok: false, status: 404, message: 'SUPERADMIN no encontrado.' };
    }

    return {
      ok: true,
      status: 200,
      message: 'Perfil actualizado correctamente.',
      data: updatedProfile,
    };
  } catch (error) {
    return mapPgError(error);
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
  generateUniqueSubdomain,
};
