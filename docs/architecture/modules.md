# Module Architecture

## Core Modules

### Providers

Providers encapsulate all external API interactions with the GW2 API, handling HTTP requests, ETag management, and error handling.

#### gw2PricesProvider.ts
```typescript
export interface PriceProvider {
  fetchPage(
    page: number,
    opts?: { etag?: string; signal?: AbortSignal }
  ): Promise<{
    items: Array<{
      id: number;
      buys: { unit_price: number; quantity: number };
      sells: { unit_price: number; quantity: number };
    }>;
    etag?: string;
    lastModified?: string;
    status: number; // 200 or 304
  }>;
}
```

**Responsibilities:**
- Fetch price data from GW2 API `/v2/commerce/prices`
- Handle ETag-based conditional requests
- Implement retry logic for 429/5xx errors
- Page size: 200 items per request

#### gw2ItemsProvider.ts
```typescript
export interface ItemProvider {
  fetchItems(
    ids: number[],
    opts?: { signal?: AbortSignal }
  ): Promise<Array<{
    id: number;
    name: string;
    icon: string;
    rarity: string;
    level: number | null;
    type: string;
  }>>;
}
```

**Responsibilities:**
- Fetch item metadata from GW2 API `/v2/items`
- Batch requests in 200-item chunks
- Handle 404 "all ids invalid" gracefully
- Return empty array for invalid batches

#### gw2ListingsProvider.ts
```typescript
export interface ListingsProvider {
  fetchListings(
    itemId: number,
    opts?: { signal?: AbortSignal; limit?: number }
  ): Promise<{
    buys: Array<{ unit_price: number; quantity: number }>;
    sells: Array<{ unit_price: number; quantity: number }>;
  }>;
}
```

**Responsibilities:**
- Fetch detailed buy/sell orders from GW2 API `/v2/commerce/listings`
- Return top N orders by default (configurable)
- Handle individual item errors gracefully

### Repositories

Repositories handle all database operations, providing a clean abstraction over the data layer.

#### itemsRepo.ts
```typescript
export interface ItemsRepo {
  upsertItems(metas: ItemMetadata[]): Promise<void>;
  getItem(id: number): Promise<ItemMetadata | null>;
  findByName(search: string): Promise<ItemMetadata[]>;
  findByIds(ids: number[]): Promise<ItemMetadata[]>;
}
```

**Responsibilities:**
- CRUD operations for item metadata
- Search functionality by name
- Batch operations for efficiency
- Handle upserts for new/updated items

#### marketRepo.ts
```typescript
export interface MarketRepo {
  upsertMarketRows(rows: MarketRow[]): Promise<void>;
  getMarketRows(): Promise<MarketRow[]>;
  getOne(itemId: number): Promise<MarketRow | null>;
  getByItemIds(ids: number[]): Promise<MarketRow[]>;
}
```

**Responsibilities:**
- Current market state management
- Fast access for scanning operations
- Batch updates from API polling
- Optimized queries for performance

#### snapshotsRepo.ts
```typescript
export interface SnapshotsRepo {
  appendSnapshots(rows: SnapshotRow[]): Promise<void>;
  queryRange(
    itemId: number,
    from: Date,
    to: Date,
    resolution: string
  ): Promise<SnapshotRow[]>;
  getLatest(itemId: number): Promise<SnapshotRow | null>;
}
```

**Responsibilities:**
- Historical price data storage
- Time-based queries with aggregation
- Append-only data model
- Efficient range queries

#### pageCacheRepo.ts
```typescript
export interface PageCacheRepo {
  get(page: number): Promise<PageCache | null>;
  set(page: number, cache: PageCache): Promise<void>;
  getAll(): Promise<PageCache[]>;
  clear(): Promise<void>;
}
```

**Responsibilities:**
- ETag/Last-Modified caching per page
- Conditional request optimization
- Cache invalidation management
- Page tracking for polling

### Services

Services contain business logic and orchestrate interactions between providers and repositories.

#### scanService.ts
```typescript
export interface ScanService {
  computeFlipRows(
    filters: ScanFilters,
    undercut: number
  ): Promise<FlipOpportunity[]>;
  getCachedResults(filters: ScanFilters): Promise<FlipOpportunity[] | null>;
  setCachedResults(filters: ScanFilters, results: FlipOpportunity[]): void;
}
```

**Responsibilities:**
- Arbitrage opportunity calculation
- Filter application and sorting
- Result caching management
- Performance optimization

#### listingsService.ts
```typescript
export interface ListingsService {
  getListings(itemId: number, limit?: number): Promise<ListingsData>;
  getCachedListings(itemId: number): Promise<ListingsData | null>;
  setCachedListings(itemId: number, data: ListingsData): void;
}
```

**Responsibilities:**
- Detailed order book access
- Caching for frequently accessed items
- Provider integration
- Error handling and fallbacks

#### historyService.ts
```typescript
export interface HistoryService {
  getPriceHistory(
    itemId: number,
    from: Date,
    to: Date,
    interval: string
  ): Promise<PriceHistoryPoint[]>;
  aggregateSnapshots(
    snapshots: SnapshotRow[],
    interval: string
  ): Promise<PriceHistoryPoint[]>;
}
```

**Responsibilities:**
- Historical data aggregation
- Time-based downsampling
- Data transformation for API responses
- Performance optimization for large datasets

### Strategies

Strategies implement pluggable arbitrage detection algorithms.

#### IStrategy Interface
```typescript
export interface StrategyContext {
  now: Date;
  repos: {
    items: ItemsRepo;
    market: MarketRepo;
    snapshots: SnapshotsRepo;
  };
  providers: {
    listings: ListingsProvider;
  };
  params: Record<string, unknown>;
}

export interface Opportunity {
  itemId: number;
  profit_c: number;
  roi: number; // 0..1
  demand: number;
  supply: number;
}

export interface IStrategy {
  id: string;
  name: string;
  run(ctx: StrategyContext): Promise<Opportunity[]>;
}
```

#### flipSpreadStrategy.ts
```typescript
export class FlipSpreadStrategy implements IStrategy {
  id = 'flip-spread';
  name = 'Flip Spread Strategy';
  
  async run(ctx: StrategyContext): Promise<Opportunity[]> {
    // Implementation of flip spread calculation
    // - Calculate spread = sell_price - buy_price
    // - Calculate profit = floor(0.85 * (sell_price - undercut)) - buy_price
    // - Calculate ROI = profit / buy_price
    // - Apply filters and sorting
  }
}
```

**Future Strategies:**
- `salvageArbitrageStrategy.ts`: Salvage value calculations
- `craftingArbitrageStrategy.ts`: Crafting profit analysis
- `playerContextStrategy.ts`: Player-specific opportunities

### Scheduler

#### poller.ts
```typescript
export class MarketPoller {
  private intervalId: NodeJS.Timeout | null = null;
  
  start(): void;
  stop(): void;
  private pollCycle(): Promise<void>;
  private processPage(page: number): Promise<void>;
  private updateItemMetadata(itemIds: number[]): Promise<void>;
}
```

**Responsibilities:**
- Periodic API polling (90-180 seconds)
- ETag-based conditional requests
- Error handling and retry logic
- Data persistence coordination
- New item discovery

## Module Dependencies

```
scheduler/poller.ts
    ↓
providers/ (gw2PricesProvider, gw2ItemsProvider)
    ↓
repos/ (marketRepo, itemsRepo, snapshotsRepo, pageCacheRepo)
    ↓
services/ (scanService, listingsService, historyService)
    ↓
routes/ (market, items, listings, history)
    ↓
server.ts
```

## Design Patterns

### Repository Pattern
- Clean separation of data access logic
- Easy testing with mock implementations
- Consistent interface across data sources

### Provider Pattern
- Encapsulation of external API interactions
- Consistent error handling and retry logic
- Easy to mock for testing

### Strategy Pattern
- Pluggable arbitrage algorithms
- Easy to add new strategies
- Consistent interface for all strategies

### Service Layer Pattern
- Business logic separation
- Orchestration of multiple repositories
- Caching and performance optimization

## Error Handling

### Provider Level
- HTTP error handling (4xx, 5xx)
- Retry logic with exponential backoff
- Graceful degradation for partial failures

### Repository Level
- Database connection errors
- Transaction rollback on failures
- Data validation and sanitization

### Service Level
- Business logic validation
- Cache miss handling
- Fallback strategies

### API Level
- Request validation
- Error response formatting
- Status code mapping
