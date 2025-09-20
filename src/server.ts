import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { config } from './utils/config';
import { logger } from './utils/logger';

// Create Fastify instance
const fastify = Fastify({
  logger: true,
  disableRequestLogging: false,
});

// Register plugins
async function registerPlugins() {
  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false,
  });
}

// Register routes
async function registerRoutes() {
  // Health check endpoint
  fastify.get('/health', async () => {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env['npm_package_version'] || '1.0.0',
    };
  });

  // API v1 routes will be added in later breakpoints
  fastify.get('/api/v1/status', async () => {
    return {
      status: 'healthy',
      uptime: process.uptime(),
      lastUpdate: new Date().toISOString(),
      totalItems: 0, // Will be implemented later
      cacheHits: 0, // Will be implemented later
      version: '1.0.0',
    };
  });
}

// Start server
async function start() {
  try {
    await registerPlugins();
    await registerRoutes();

    const address = await fastify.listen({
      port: config.port,
      host: config.host,
    });

    logger.info(`Server listening at ${address}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    logger.info(`Debug: ${config.debug}`);
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  await fastify.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  await fastify.close();
  process.exit(0);
});

// Start the server
start();
