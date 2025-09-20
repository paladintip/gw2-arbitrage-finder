# Technical Standards

## Overview

This document establishes technical standards and conventions to ensure consistency across the GW2 Arbitrage Finder documentation and implementation.

## Polling Configuration

### Standard Polling Intervals
- **Default Interval**: 120 seconds (2 minutes)
- **Range**: 90-180 seconds (configurable)
- **Environment Variable**: `POLL_INTERVAL_MS=120000`

### Rationale
- 120 seconds provides good balance between data freshness and API rate limiting
- 90-180 second range allows for tuning based on market activity
- Aligns with GW2 API rate limiting best practices

## Cache Configuration

### Standard Cache TTL Values
```typescript
interface CacheConfig {
  scanResults: 15000;      // 15 seconds
  listings: 20000;         // 20 seconds  
  itemMetadata: 3600000;   // 1 hour
  pageCache: 300000;       // 5 minutes
}
```

### Rationale
- **Scan Results**: 15s - Balance between performance and data freshness
- **Listings**: 20s - Slightly longer as order books change less frequently
- **Item Metadata**: 1h - Item properties rarely change
- **Page Cache**: 5m - ETag cache for API pages

## Database Standards

### Field Naming Conventions
- **Database Schema**: snake_case (e.g., `buy_price`, `sell_price`)
- **TypeScript Interfaces**: camelCase (e.g., `buyPrice`, `sellPrice`)
- **API Responses**: camelCase (e.g., `buy`, `sell`)

### Data Layer Architecture
- **Primary**: Repository pattern for all database access
- **Secondary**: Prisma client for complex queries
- **Consistency**: All modules use repository interfaces

## Type Definitions

### Core Data Types
```typescript
// Database entities
interface ItemMetadata {
  id: number;
  name: string;
  rarity: string;
  level: number | null;
  type: string;
  icon: string;
  updatedAt: string;
}

interface MarketRow {
  itemId: number;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
  updatedAt: string;
}

interface SnapshotRow {
  timestamp: string;
  itemId: number;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
}

interface PageCache {
  page: number;
  etag?: string;
  lastModified?: string;
  pageSize: number;
  updatedAt: string;
}

// API response types
interface FlipOpportunity {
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

interface ListingsData {
  buys: Array<{
    unitPrice: number;
    quantity: number;
  }>;
  sells: Array<{
    unitPrice: number;
    quantity: number;
  }>;
}

interface PriceHistoryPoint {
  timestamp: string;
  buyPrice: number;
  buyQty: number;
  sellPrice: number;
  sellQty: number;
}
```

## Filter Standards

### Standard Filter Interface
```typescript
interface ScanFilters {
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
```

### Filter Validation
```typescript
function validateScanFilters(filters: ScanFilters): void {
  if (filters.minRoi < 0 || filters.minRoi > 1) {
    throw new Error('minRoi must be between 0 and 1');
  }
  if (filters.minProfit < 0) {
    throw new Error('minProfit must be non-negative');
  }
  if (filters.minDemand < 0) {
    throw new Error('minDemand must be non-negative');
  }
  if (filters.minSupply < 0) {
    throw new Error('minSupply must be non-negative');
  }
  if (filters.maxRows < 1 || filters.maxRows > 1000) {
    throw new Error('maxRows must be between 1 and 1000');
  }
}
```

## Error Handling Standards

### Standard Error Codes
```typescript
enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  ITEM_NOT_FOUND = 'ITEM_NOT_FOUND',
  RATE_LIMITED = 'RATE_LIMITED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  API_ERROR = 'API_ERROR'
}
```

### Standard Error Response
```typescript
interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
}
```

### HTTP Status Code Mapping
- `400`: Validation errors
- `404`: Resource not found
- `429`: Rate limited
- `500`: Internal server error

## Performance Standards

### Response Time Requirements
- **Warm Scan**: < 200ms
- **Force Re-scan**: < 500ms
- **Cached Results**: < 50ms
- **Database Queries**: < 50ms

### Memory Usage Limits
- **Maximum Memory**: 100MB for typical datasets
- **Cache Size**: Configurable via `CACHE_MAX_SIZE`
- **Batch Size**: 200 items per API request

## API Standards

### Endpoint Naming
- **Base URL**: `/api/v1`
- **Resource Names**: Plural nouns (e.g., `/items`, `/listings`)
- **Action Names**: Verbs (e.g., `/scan`, `/status`)

### Response Format
- **Success**: Direct data or array
- **Error**: Consistent error object structure
- **Pagination**: Standard pagination parameters

### Query Parameters
- **Naming**: camelCase
- **Types**: Explicit type conversion
- **Validation**: Server-side validation required

## Database Standards

### Indexing Strategy
```sql
-- Primary indexes
CREATE INDEX idx_items_id ON items(id);
CREATE INDEX idx_market_state_item_id ON market_state(item_id);
CREATE INDEX idx_price_snapshots_ts_item_id ON price_snapshots(ts, item_id);

-- Performance indexes
CREATE INDEX idx_items_name ON items(name);
CREATE INDEX idx_items_rarity ON items(rarity);
CREATE INDEX idx_items_type ON items(type);
CREATE INDEX idx_price_snapshots_ts ON price_snapshots(ts);
CREATE INDEX idx_price_snapshots_item_id ON price_snapshots(item_id);
```

### Transaction Handling
- **Read Operations**: No transactions required
- **Write Operations**: Use transactions for consistency
- **Batch Operations**: Single transaction per batch

## Logging Standards

### Log Levels
- **ERROR**: System errors, failures
- **WARN**: Recoverable issues, rate limiting
- **INFO**: Normal operations, status updates
- **DEBUG**: Detailed debugging information

### Log Format
```typescript
interface LogEntry {
  timestamp: string;
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  message: string;
  context?: Record<string, unknown>;
}
```

## Testing Standards

### Test Coverage Requirements
- **Unit Tests**: > 90% for core functions
- **Integration Tests**: All API endpoints
- **Performance Tests**: Response time requirements
- **Error Tests**: All error scenarios

### Test Data
- **Mock Data**: Use consistent test data
- **Database**: Use test database for integration tests
- **API**: Mock external API responses

## Security Standards

### Input Validation
- **Type Validation**: All inputs must be validated
- **Range Validation**: Numeric inputs must be within valid ranges
- **Sanitization**: String inputs must be sanitized
- **Error Messages**: No sensitive information in error messages

### API Security
- **Rate Limiting**: Implement client-side rate limiting
- **Input Sanitization**: Sanitize all user inputs
- **Error Handling**: Secure error responses
- **Logging**: No sensitive data in logs

## Documentation Standards

### Code Documentation
- **Interfaces**: All public interfaces must be documented
- **Functions**: All public functions must have JSDoc comments
- **Types**: All custom types must be documented
- **Examples**: Provide usage examples where helpful

### API Documentation
- **Endpoints**: All endpoints must be documented
- **Parameters**: All parameters must be documented
- **Responses**: All response formats must be documented
- **Errors**: All error scenarios must be documented

## Implementation Guidelines

### Code Organization
- **Modules**: Single responsibility per module
- **Interfaces**: Define interfaces before implementations
- **Dependencies**: Minimize dependencies between modules
- **Testing**: Write tests alongside implementation

### Performance Guidelines
- **Caching**: Use caching strategically
- **Database**: Optimize queries and use indexes
- **Memory**: Monitor memory usage
- **API**: Respect rate limits and use ETags

### Error Handling Guidelines
- **Validation**: Validate inputs early
- **Recovery**: Implement graceful degradation
- **Logging**: Log errors with context
- **Monitoring**: Monitor error rates and patterns
