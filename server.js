// server.js
const app = require('./src/app');
const { loadEnv } = require('./src/config/env');
const { dbHealthCheck } = require('./src/config/db');

const env = loadEnv();

async function start() {
  try {
    const now = await dbHealthCheck();
    console.log('✅ PostgreSQL OK. DB time:', now);

    app.listen(env.port, () => {
      console.log(`🚀 API running on http://localhost:${env.port}/api`);
      console.log(`📖 Swagger available at http://localhost:${env.port}/api/docs`);
    });
  } catch (err) {
    console.error('❌ Startup error:', err.message);
    process.exit(1);
  }
}

start();
