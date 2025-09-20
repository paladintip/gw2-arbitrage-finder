# API Endpoints

## Base URL
All API endpoints are prefixed with `/api/v1`

## Market Scanning

### GET /api/v1/market/scan

Performs arbitrage opportunity scanning with configurable filters.

**Query Parameters:**
- `undercut` (number): Undercut amount in copper (default: 0)
- `minRoi` (number): Minimum return on investment (0-1, default: 0)
- `minProfit` (number): Minimum profit in copper (default: 0)
- `minDemand` (number): Minimum demand quantity (default: 0)
- `minSupply` (number): Minimum supply quantity (default: 0)
- `sortBy` (string): Sort field - `profit`, `roi`, `spread`, `demand`, `supply` (default: `profit`)
- `sortDir` (string): Sort direction - `asc`, `desc` (default: `desc`)
- `maxRows` (number): Maximum results to return (default: 100)
- `search` (string): Search term for item names (optional)

**Response:**
```json
[
  {
    "id": 12345,
    "name": "Mystic Coin",
    "rarity": "Exotic",
    "level": 80,
    "type": "Currency",
    "icon": "https://...",
    "buy": 1234567,
    "sell": 1234567,
    "spread": 12345,
    "profit": 12345,
    "roi": 0.1234,
    "demand": 100,
    "supply": 50
  }
]
```

**Caching:** Results cached in memory for ~15 seconds based on filter parameters.

## Item Information

### GET /api/v1/items/:itemId

Retrieves detailed item metadata.

**Path Parameters:**
- `itemId` (number): GW2 item ID

**Response:**
```json
{
  "id": 12345,
  "name": "Mystic Coin",
  "rarity": "Exotic",
  "level": 80,
  "type": "Currency",
  "icon": "https://render.guildwars2.com/file/...",
  "updated_at": "2024-01-01T12:00:00.000Z"
}
```

**Error Responses:**
- `404`: Item not found
- `500`: Server error

## Market Listings

### GET /api/v1/listings/:itemId

Retrieves detailed buy/sell order listings for an item.

**Path Parameters:**
- `itemId` (number): GW2 item ID

**Query Parameters:**
- `limit` (number): Maximum orders per side (default: 10)

**Response:**
```json
{
  "buys": [
    {
      "unit_price": 1234567,
      "quantity": 100
    }
  ],
  "sells": [
    {
      "unit_price": 1234567,
      "quantity": 50
    }
  ]
}
```

**Caching:** Results cached in memory for ~15-30 seconds.

## Price History

### GET /api/v1/history/:itemId

Retrieves historical price data for an item.

**Path Parameters:**
- `itemId` (number): GW2 item ID

**Query Parameters:**
- `from` (string): Start date (ISO 8601, optional)
- `to` (string): End date (ISO 8601, optional)
- `interval` (string): Aggregation interval - `1m`, `5m`, `15m`, `1h`, `1d` (default: `5m`)

**Response:**
```json
[
  {
    "timestamp": "2024-01-01T12:00:00.000Z",
    "buy_price": 1234567,
    "buy_qty": 100,
    "sell_price": 1234567,
    "sell_qty": 50
  }
]
```

**Error Responses:**
- `400`: Invalid date range or interval
- `404`: Item not found
- `500`: Server error

## System Status

### GET /api/v1/status

Returns system health and status information.

**Response:**
```json
{
  "status": "healthy",
  "uptime": 3600,
  "last_update": "2024-01-01T12:00:00.000Z",
  "total_items": 12345,
  "cache_hits": 0.95,
  "version": "1.0.0"
}
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid parameter value",
    "details": {
      "field": "minRoi",
      "value": "invalid"
    }
  }
}
```

**Common Error Codes:**
- `VALIDATION_ERROR`: Invalid request parameters
- `ITEM_NOT_FOUND`: Item doesn't exist
- `RATE_LIMITED`: Too many requests
- `INTERNAL_ERROR`: Server error

## Rate Limiting

- No rate limiting implemented (local-only service)
- Background polling respects GW2 API rate limits
- Client requests processed immediately

## Caching Strategy

### In-Memory LRU Cache
- **Scan Results**: 15-second TTL, keyed by filter hash
- **Listings**: 15-30 second TTL, keyed by item ID
- **Item Metadata**: 1-hour TTL, keyed by item ID

### Cache Invalidation
- Automatic expiration based on TTL
- Manual invalidation on data updates
- Background refresh for hot data
