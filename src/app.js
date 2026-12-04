// src/app.js
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const routes = require('./routes/index.routes');
const notFound = require('./middlewares/notFound.middleware');
const errorHandler = require('./middlewares/error.middleware');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://challenges.cloudflare.com',
        ],
        scriptSrcAttr: ["'unsafe-inline'"],
        frameSrc: ["'self'", 'https://challenges.cloudflare.com'],
        connectSrc: [
          "'self'",
          'https://challenges.cloudflare.com',
          'http://localhost:4000',
          'http://localhost:5173',
          'http://*.localhost:5173',
        ],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https:',
          'http://localhost:4000',
        ],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = [
  "http://localhost:4000",
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  "https://interbeaut.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const isExactAllowed = allowedOrigins.includes(origin);
      const isLocalSubdomain =
        /^http:\/\/([a-zA-Z0-9-]+)\.localhost:5173$/.test(origin);

      if (isExactAllowed || isLocalSubdomain) {
        return callback(null, true);
      }

      return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'storage', 'uploads'))
);

app.use('/api', routes);

// Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404
app.use(notFound);

// errores globales
app.use(errorHandler);

module.exports = app;