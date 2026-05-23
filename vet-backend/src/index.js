// ============================================================
// ENTRY POINT - VetSaaS Backend API
// ============================================================

import 'dotenv/config';
import app from './app.js';
import logger from './config/logger.js';
import prisma from './config/database.js';

const PORT = process.env.PORT || 4000;

// ---- Arrancar servidor ----
const server = app.listen(PORT, () => {
  logger.info(`🐾 VetSaaS API corriendo en puerto ${PORT}`);
  logger.info(`📍 Entorno: ${process.env.NODE_ENV}`);
  logger.info(`🔗 URL: http://localhost:${PORT}/api/v1`);
});

// ---- Manejo de cierre graceful ----
const shutdown = async (signal) => {
  logger.info(`${signal} recibido. Cerrando servidor...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Servidor y DB desconectados correctamente.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ---- Manejo de errores no capturados ----
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error });
  process.exit(1);
});

export default server;
