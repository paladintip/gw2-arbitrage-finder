// Jest setup file
// Set test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'file:./data/test.db';
process.env.LOG_LEVEL = 'error';
process.env.DEBUG = '';

// Global test timeout
jest.setTimeout(10000);

// Mock console methods in tests to reduce noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});
