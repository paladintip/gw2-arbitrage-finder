import { config as dotenvConfig } from 'dotenv';
import { AppConfig } from '@/types';

// Load environment variables
dotenvConfig();

export const config: AppConfig = {
  // API Configuration
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || 'localhost',
  nodeEnv: process.env.NODE_ENV || 'development',

  // Polling Configuration
  pollIntervalMs: parseInt(process.env.POLL_INTERVAL_MS || '120000', 10),
  pageSize: parseInt(process.env.PAGE_SIZE || '200', 10),
  historyEnabled: process.env.HISTORY_ENABLED === 'true',

  // Cache Configuration
  scanCacheTtlMs: parseInt(process.env.SCAN_CACHE_TTL_MS || '15000', 10),
  listingsCacheTtlMs: parseInt(process.env.LISTINGS_CACHE_TTL_MS || '20000', 10),
  itemMetadataCacheTtlMs: parseInt(process.env.ITEM_METADATA_CACHE_TTL_MS || '3600000', 10),
  pageCacheTtlMs: parseInt(process.env.PAGE_CACHE_TTL_MS || '300000', 10),
  cacheMaxSize: parseInt(process.env.CACHE_MAX_SIZE || '1000', 10),

  // GW2 API Configuration
  gw2ApiBaseUrl: process.env.GW2_API_BASE_URL || 'https://api.guildwars2.com/v2',
  gw2ApiTimeoutMs: parseInt(process.env.GW2_API_TIMEOUT_MS || '10000', 10),
  gw2ApiRetryAttempts: parseInt(process.env.GW2_API_RETRY_ATTEMPTS || '3', 10),
  gw2ApiRetryDelayMs: parseInt(process.env.GW2_API_RETRY_DELAY_MS || '1000', 10),
  gw2ApiBackoffMultiplier: parseFloat(process.env.GW2_API_BACKOFF_MULTIPLIER || '2'),

  // Logging Configuration
  logLevel: process.env.LOG_LEVEL || 'info',
  logPretty: process.env.LOG_PRETTY === 'true',

  // Development Configuration
  debug: process.env.DEBUG || 'gw2-arbitrage:*',
  hotReload: process.env.HOT_RELOAD === 'true',
};

// Validate required configuration
function validateConfig() {
  const requiredEnvVars = ['DATABASE_URL'];
  
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }

  // Validate numeric ranges
  if (config.port < 1 || config.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }

  if (config.pollIntervalMs < 30000) {
    throw new Error('POLL_INTERVAL_MS must be at least 30000 (30 seconds)');
  }

  if (config.pageSize < 1 || config.pageSize > 500) {
    throw new Error('PAGE_SIZE must be between 1 and 500');
  }
}

// Validate configuration on startup
validateConfig();
