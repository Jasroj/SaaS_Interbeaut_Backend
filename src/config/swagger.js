// src/config/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');
const { PORT } = require('./env');

const apiBaseUrl = '/api';

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'RoViLi / Interbeaut API',
    version: '1.0.0',
    description:
      'API REST para el sistema SaaS de salones de belleza (RoViLi / Interbeaut).',
  },
  servers: [
    {
      url: `http://localhost:${PORT || 4000}${apiBaseUrl}`,
      description: 'Servidor local de desarrollo',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Agregar el token en el header Authorization con el formato: Bearer {token}',
      },
    },
  },
  // Seguridad por defecto para endpoints
  security: [
    {
      BearerAuth: [],
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    './src/routes/*.js',      // lee comentarios JSDoc de todos los archivos en src/routes
  ],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
