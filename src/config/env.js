require('dotenv').config();

const required = [
  'PORT',

  // DB
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',

  // JWT ACCESS
  'JWT_ACCESS_SECRET',
  'JWT_ACCESS_EXPIRES_IN',

  // JWT REFRESH
  'JWT_REFRESH_SECRET',
  'JWT_REFRESH_EXPIRES_IN',

  // COOKIE
  'COOKIE_REFRESH_NAME',

  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

function loadEnv() {
  const missing = required.filter((k) => !process.env[k]);

  if (missing.length) {
    throw new Error(`Faltan variables en .env: ${missing.join(', ')}`);
  }

  return {
    port: Number(process.env.PORT),

    db: {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      name: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    },

    jwt: {
      accessSecret: process.env.JWT_ACCESS_SECRET,
      accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN,

      refreshSecret: process.env.JWT_REFRESH_SECRET,
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    },

    cookie: {
      refreshName: process.env.COOKIE_REFRESH_NAME,
    },

    paths: {
      uploadDir: process.env.UPLOAD_DIR || 'storage/uploads',
      reportsDir: process.env.REPORTS_DIR || 'storage/reports',
    },

    nodeEnv: process.env.NODE_ENV || 'development',
  };
}

module.exports = { loadEnv };