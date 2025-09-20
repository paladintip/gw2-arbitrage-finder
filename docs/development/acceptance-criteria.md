# Acceptance Criteria

## MVP Requirements

The following acceptance criteria define the minimum viable product for the GW2 Arbitrage Finder.

## Ingestion Requirements

### ✅ API Polling
- **Requirement**: Polls all price pages from GW2 API
- **Acceptance**: 
  - Reads page 0 to get total page count
  - Processes all pages in sequence
  - Handles pagination correctly
  - Continues processing on individual page failures

### ✅ ETag Management
- **Requirement**: Respects ETag headers for conditional requests
- **Acceptance**:
  - Sends `If-None-Match` header when ETag exists
  - Skips pages returning 304 Not Modified
  - Updates ETag cache on 200 responses
  - Reduces unnecessary data transfer

### ✅ Data Persistence
- **Requirement**: Updates market state and appends snapshots
- **Acceptance**:
  - Upserts market_state table with new prices
  - Appends to price_snapshots for changed rows
  - Maintains data consistency
  - Handles batch operations efficiently

### ✅ Item Metadata Discovery
- **Requirement**: Tracks and fetches missing item metadata
- **Acceptance**:
  - Identifies new item IDs from price data
  - Batch-fetches item metadata in 200-item chunks
  - Handles 404 "all ids invalid" gracefully
  - Upserts new items, refreshes if older than 24 hours

## API Parity Requirements

### ✅ Market Scan Endpoint
- **Requirement**: `/api/v1/market/scan` returns equivalent results to prototype
- **Acceptance**:
  - Same filter parameters (undercut, minRoi, minProfit, etc.)
  - Same sorting options (profit, roi, spread, demand, supply)
  - Same search functionality
  - Same response format and field names

### ✅ Listings Endpoint
- **Requirement**: `/api/v1/listings/:itemId` serves top 10 levels
- **Acceptance**:
  - Returns buy and sell order ladders
  - Configurable limit parameter
  - Proper error handling for invalid item IDs
  - Consistent response format

### ✅ Item Information Endpoint
- **Requirement**: `/api/v1/items/:itemId` returns item metadata
- **Acceptance**:
  - Returns complete item information
  - Handles missing items with 404
  - Consistent response format
  - Proper error handling

## Performance Requirements

### ✅ Scan Performance
- **Requirement**: Warm scan request completes under 200ms
- **Acceptance**:
  - Cached results return in < 50ms
  - Fresh scans complete in < 200ms
  - Handles several thousand items efficiently
  - Memory usage remains reasonable

### ✅ Force Re-scan Performance
- **Requirement**: Force re-scan completes under 500ms
- **Acceptance**:
  - Bypasses cache and recalculates results
  - Completes within 500ms for typical datasets
  - Handles large datasets gracefully
  - Maintains responsiveness

### ✅ Database Performance
- **Requirement**: Efficient database operations
- **Acceptance**:
  - Proper indexing for fast queries
  - Batch operations for updates
  - Connection pooling for concurrent requests
  - Query optimization

## Stability Requirements

### ✅ Scheduler Resilience
- **Requirement**: Scheduler keeps running despite API errors
- **Acceptance**:
  - Continues on 429 rate limiting
  - Continues on 5xx server errors
  - Resumes normal operation on next cycle
  - Logs errors appropriately

### ✅ API Availability
- **Requirement**: API calls succeed during ingestion
- **Acceptance**:
  - Reads do not block writes
  - Concurrent access works correctly
  - No data corruption during updates
  - Graceful error handling

### ✅ Error Recovery
- **Requirement**: System recovers from transient failures
- **Acceptance**:
  - Retries failed operations
  - Exponential backoff for rate limits
  - Graceful degradation on partial failures
  - Proper error logging and monitoring

## Data Quality Requirements

### ✅ Data Consistency
- **Requirement**: Market data remains consistent
- **Acceptance**:
  - No orphaned records
  - Referential integrity maintained
  - Atomic updates for related data
  - Proper transaction handling

### ✅ Data Freshness
- **Requirement**: Market data stays current
- **Acceptance**:
  - Regular updates via background polling
  - ETag-based conditional requests
  - Configurable polling intervals
  - Data age monitoring

## Configuration Requirements

### ✅ Environment Configuration
- **Requirement**: Configurable via environment variables
- **Acceptance**:
  - Database connection settings
  - API polling intervals
  - Cache TTL settings
  - GW2 API configuration

### ✅ Runtime Configuration
- **Requirement**: Configurable without code changes
- **Acceptance**:
  - Environment variable support
  - Configuration file support
  - Runtime parameter validation
  - Sensible defaults

## Monitoring Requirements

### ✅ Logging
- **Requirement**: Comprehensive logging for debugging
- **Acceptance**:
  - API request/response logging
  - Background polling status
  - Error logging with context
  - Performance metrics

### ✅ Health Checks
- **Requirement**: System health monitoring
- **Acceptance**:
  - Health check endpoint
  - Database connectivity checks
  - API availability checks
  - Performance metrics

## Security Requirements

### ✅ Input Validation
- **Requirement**: Validate all input parameters
- **Acceptance**:
  - Parameter type validation
  - Range validation for numeric inputs
  - Sanitization of string inputs
  - Proper error messages

### ✅ Error Handling
- **Requirement**: Secure error handling
- **Acceptance**:
  - No sensitive information in error messages
  - Proper HTTP status codes
  - Consistent error response format
  - Rate limiting protection

## Testing Requirements

### ✅ Unit Tests
- **Requirement**: Comprehensive unit test coverage
- **Acceptance**:
  - Core calculation functions tested
  - Filter and sort logic tested
  - Error handling tested
  - Mock external dependencies

### ✅ Integration Tests
- **Requirement**: End-to-end integration tests
- **Acceptance**:
  - API endpoint testing
  - Database integration testing
  - Background polling testing
  - Error scenario testing

## Documentation Requirements

### ✅ API Documentation
- **Requirement**: Complete API documentation
- **Acceptance**:
  - Endpoint descriptions
  - Parameter documentation
  - Response format documentation
  - Error code documentation

### ✅ Setup Documentation
- **Requirement**: Clear setup and development guide
- **Acceptance**:
  - Installation instructions
  - Configuration guide
  - Development workflow
  - Troubleshooting guide

## Future Roadmap Hooks

### ✅ Price History Foundation
- **Requirement**: Collect snapshots for future history features
- **Acceptance**:
  - Append-only snapshot storage
  - Time-based querying capability
  - Data aggregation functions
  - Storage optimization

### ✅ Strategy Extension Points
- **Requirement**: Pluggable strategy system
- **Acceptance**:
  - IStrategy interface defined
  - Strategy context provided
  - Easy strategy addition
  - Strategy configuration

### ✅ Player API Integration Points
- **Requirement**: Foundation for player context
- **Acceptance**:
  - PlayerProvider interface defined
  - Strategy context includes player data
  - Authentication handling
  - Privacy considerations

## Success Metrics

### Performance Metrics
- **Scan Response Time**: < 200ms for warm requests
- **Force Re-scan Time**: < 500ms
- **Memory Usage**: < 100MB for typical datasets
- **Database Query Time**: < 50ms for typical queries

### Reliability Metrics
- **Uptime**: > 99% availability
- **Error Rate**: < 1% for API requests
- **Data Freshness**: < 5 minutes average age
- **Cache Hit Rate**: > 80% for scan requests

### Quality Metrics
- **Test Coverage**: > 90% for core functions
- **Documentation Coverage**: 100% for public APIs
- **Code Quality**: Passes all linting rules
- **Security**: No high-severity vulnerabilities
