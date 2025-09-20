import pino from 'pino';
import { config } from './config';

const loggerOptions: pino.LoggerOptions = {
  level: config.logLevel,
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
};

if (config.logPretty) {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss Z',
      ignore: 'pid,hostname',
    },
  };
}

export const logger = pino(loggerOptions);

// Create child logger for specific modules
export function createModuleLogger(module: string) {
  return logger.child({ module });
}
