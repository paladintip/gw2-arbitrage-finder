# Background Scheduler

## Overview

The background scheduler is responsible for periodically polling the GW2 API to keep market data current. It implements ETag-based conditional requests to minimize API calls and handles rate limiting gracefully.

## Scheduler Details

### Polling Cycle
- **Interval**: 90-180 seconds (configurable via `POLL_INTERVAL_MS`)
- **Process**: Single-threaded with `setInterval`
- **Error Handling**: Continues on 429/5xx errors, resumes next cycle

### Page Processing Logic

1. **Read Page 0**: Get total page count from `X-Page-Total` header
2. **For Each Page**:
   - Send `If-None-Match` header if ETag exists
   - On 304: Skip page (no changes)
   - On 200: Process new data
3. **Update Database**: Upsert market state and append snapshots
4. **Track New Items**: Batch-fetch missing item metadata

### ETag Management

```typescript
interface PageCache {
  page: number;
  etag?: string;
  lastModified?: string;
  pageSize: number;
  updatedAt: string;
}
```

**Storage**: Per-page ETag/Last-Modified in `price_pages_cache` table
**Usage**: Conditional requests to minimize bandwidth
**Cleanup**: Remove old entries based on TTL

### Item Metadata Discovery

```typescript
async updateItemMetadata(itemIds: number[]): Promise<void> {
  // Batch requests in 200-item chunks
  const chunks = chunkArray(itemIds, 200);
  
  for (const chunk of chunks) {
    try {
      const items = await this.itemsProvider.fetchItems(chunk);
      await this.itemsRepo.upsertItems(items);
    } catch (error) {
      // Handle 404 "all ids invalid" gracefully
      if (error.status === 404) {
        continue; // Skip invalid batch
      }
      throw error;
    }
  }
}
```

**Strategy**:
- Batch requests in 200-item chunks
- Accept 404 "all ids invalid" as empty result
- Upsert new items, refresh if older than 24 hours
- Continue processing other batches on individual failures

## Error Handling

### Rate Limiting (429)
- **Response**: Short delay with exponential backoff
- **Behavior**: Continue subsequent cycles
- **Logging**: Track rate limit hits for monitoring

### Server Errors (5xx)
- **Response**: Retry with exponential backoff
- **Behavior**: Continue processing other pages
- **Logging**: Track error rates and patterns

### Network Errors
- **Response**: Retry with exponential backoff
- **Behavior**: Continue processing other pages
- **Logging**: Track network issues

## Performance Considerations

### Memory Usage
- **Page Processing**: Process one page at a time
- **Batch Size**: 200 items per API request
- **Cache Management**: LRU eviction for in-memory caches

### Database Operations
- **Upserts**: Use batch operations for efficiency
- **Transactions**: Wrap related operations in transactions
- **Indexing**: Ensure proper indexes for fast queries

### API Efficiency
- **ETag Usage**: Minimize unnecessary data transfer
- **Batch Requests**: Reduce API call count
- **Error Recovery**: Continue processing on partial failures

## Configuration

### Environment Variables
```env
# Polling Configuration
POLL_INTERVAL_MS=120000          # 2 minutes
PAGE_SIZE=200                    # Items per page
HISTORY_ENABLED=true             # Enable snapshot collection

# API Configuration
GW2_API_BASE_URL=https://api.guildwars2.com/v2
GW2_API_TIMEOUT_MS=10000        # 10 seconds
GW2_API_RETRY_ATTEMPTS=3        # Retry attempts
```

### Runtime Configuration
```typescript
interface SchedulerConfig {
  pollIntervalMs: number;
  pageSize: number;
  historyEnabled: boolean;
  maxRetries: number;
  retryDelayMs: number;
  backoffMultiplier: number;
}
```

## Monitoring

### Metrics
- **Polling Frequency**: Actual vs configured interval
- **API Response Times**: Per-page response times
- **Error Rates**: 429, 5xx, and network errors
- **Data Freshness**: Time since last successful update
- **Cache Hit Rates**: ETag effectiveness

### Logging
```typescript
// Successful page processing
logger.info('Page processed', {
  page: 1,
  items: 200,
  etag: 'abc123',
  duration: 1500
});

// Rate limiting
logger.warn('Rate limited', {
  page: 1,
  retryAfter: 60,
  delay: 5000
});

// Error handling
logger.error('Page processing failed', {
  page: 1,
  error: error.message,
  retryCount: 2
});
```

## Implementation Details

### MarketPoller Class
```typescript
export class MarketPoller {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private config: SchedulerConfig;
  
  constructor(
    private providers: {
      prices: PriceProvider;
      items: ItemProvider;
    },
    private repos: {
      market: MarketRepo;
      items: ItemsRepo;
      snapshots: SnapshotsRepo;
      pageCache: PageCacheRepo;
    }
  ) {}
  
  async start(): Promise<void> {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.intervalId = setInterval(
      () => this.pollCycle(),
      this.config.pollIntervalMs
    );
    
    // Run initial cycle
    await this.pollCycle();
  }
  
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
  }
  
  private async pollCycle(): Promise<void> {
    try {
      await this.processAllPages();
    } catch (error) {
      logger.error('Poll cycle failed', { error: error.message });
    }
  }
  
  private async processAllPages(): Promise<void> {
    // Implementation details...
  }
}
```

## Future Enhancements

### Adaptive Polling
- **Dynamic Intervals**: Adjust based on market activity
- **Smart Scheduling**: Poll during peak trading hours
- **Load Balancing**: Distribute requests over time

### Advanced Caching
- **Predictive Caching**: Pre-fetch likely-to-change items
- **Cache Warming**: Warm caches before peak usage
- **Cache Analytics**: Track cache effectiveness

### Monitoring Integration
- **Health Checks**: Expose health status endpoint
- **Alerting**: Notify on critical failures
- **Dashboards**: Real-time monitoring UI
