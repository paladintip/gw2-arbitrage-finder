// Core data types from technical standards

// Database entities
export interface ItemMetadata {
  id: number;
  name: string;
  rarity: string;
  level: number | null;
  type: string;
  icon: string;
  updatedAt: string;
}

export interface MarketRow {
  itemId: number;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
  updatedAt: string;
}

export interface SnapshotRow {
  timestamp: string;
  itemId: number;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
}

export interface PageCache {
  page: number;
  etag?: string;
  lastModified?: string;
  pageSize: number;
  updatedAt: string;
}

// API response types
export interface FlipOpportunity {
  id: number;
  name: string;
  rarity: string;
  level: number | null;
  type: string;
  icon: string;
  buy: number;
  sell: number;
  spread: number;
  profit: number;
  roi: number;
  demand: number;
  supply: number;
}

export interface ListingsData {
  buys: Array<{
    unitPrice: number;
    quantity: number;
  }>;
  sells: Array<{
    unitPrice: number;
    quantity: number;
  }>;
}

export interface PriceHistoryPoint {
  timestamp: string;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
}

// Filter types
export interface ScanFilters {
  // Core filters
  undercut: number;
  minRoi: number;
  minProfit: number;
  minDemand: number;
  minSupply: number;
  
  // Sorting
  sortBy: 'profit' | 'roi' | 'spread' | 'demand' | 'supply';
  sortDir: 'asc' | 'desc';
  maxRows: number;
  
  // Search and filtering
  search?: string;
  rarity?: string[];
  type?: string[];
  level?: {
    min: number;
    max: number;
  };
}

// Error types
export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
  RATE_LIMITED = 'RATE_LIMITED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  API_ERROR = 'API_ERROR',
}

export interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
}

// Configuration types
export interface AppConfig {
  port: number;
  host: string;
  nodeEnv: string;
  pollIntervalMs: number;
  pageSize: number;
  historyEnabled: boolean;
  scanCacheTtlMs: number;
  listingsCacheTtlMs: number;
  itemMetadataCacheTtlMs: number;
  pageCacheTtlMs: number;
  cacheMaxSize: number;
  gw2ApiBaseUrl: string;
  gw2ApiTimeoutMs: number;
  gw2ApiRetryAttempts: number;
  gw2ApiRetryDelayMs: number;
  gw2ApiBackoffMultiplier: number;
  logLevel: string;
  logPretty: boolean;
  debug: string;
  hotReload: boolean;
}
