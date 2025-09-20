# Data Model

## Database Schema (SQLite)

The system uses SQLite with Prisma ORM for data persistence. The schema is designed to support both real-time market scanning and historical price tracking.

### Core Tables

#### Items Table
```sql
CREATE TABLE items (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  rarity     TEXT NOT NULL,
  level      INTEGER,
  type       TEXT,
  icon       TEXT,
  updated_at TEXT NOT NULL  -- ISO timestamp
);
```

**Purpose**: Stores item metadata (English only for now)
**Key Fields**:
- `id`: GW2 item ID (primary key)
- `name`: Item display name
- `rarity`: Item rarity level
- `level`: Required character level
- `type`: Item category
- `icon`: URL to item icon
- `updated_at`: Last metadata update timestamp

#### Market State Table
```sql
CREATE TABLE market_state (
  item_id    INTEGER PRIMARY KEY REFERENCES items(id),
  buy_price  INTEGER NOT NULL,   -- copper
  buy_qty    INTEGER NOT NULL,
  sell_price INTEGER NOT NULL,
  sell_qty   INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
```

**Purpose**: Stores current best bid/ask prices for fast scanning
**Key Fields**:
- `item_id`: References items table
- `buy_price`: Best buy order price (in copper)
- `buy_qty`: Available quantity at best buy price
- `sell_price`: Best sell order price (in copper)
- `sell_qty`: Available quantity at best sell price
- `updated_at`: Last price update timestamp

#### Price Snapshots Table
```sql
CREATE TABLE price_snapshots (
  ts         TEXT NOT NULL,      -- ISO timestamp
  item_id    INTEGER NOT NULL REFERENCES items(id),
  buy_price  INTEGER NOT NULL,
  buy_qty    INTEGER NOT NULL,
  sell_price INTEGER NOT NULL,
  sell_qty   INTEGER NOT NULL,
  PRIMARY KEY (ts, item_id)
);
```

**Purpose**: Append-only historical price data for future analysis
**Key Fields**:
- `ts`: Snapshot timestamp (ISO format)
- `item_id`: References items table
- `buy_price`, `buy_qty`, `sell_price`, `sell_qty`: Price data at snapshot time
- **Primary Key**: Composite of timestamp and item_id

#### Price Pages Cache Table
```sql
CREATE TABLE price_pages_cache (
  page       INTEGER PRIMARY KEY,
  etag       TEXT,
  last_mod   TEXT,
  page_size  INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
```

**Purpose**: ETag/Last-Modified caching per API page
**Key Fields**:
- `page`: API page number
- `etag`: HTTP ETag for conditional requests
- `last_mod`: Last-Modified header value
- `page_size`: Number of items per page
- `updated_at`: Last cache update timestamp

## Data Relationships

```
items (1) ←→ (1) market_state
  ↓
  (1) ←→ (many) price_snapshots
```

- Each item has one current market state
- Each item can have many historical snapshots
- Price pages cache is independent (no foreign keys)

## Data Types

### Price Storage
- All prices stored in **copper** (smallest currency unit)
- Conversion: 1 gold = 10,000 copper, 1 silver = 100 copper

### Timestamps
- All timestamps stored as ISO 8601 strings
- UTC timezone for consistency
- Format: `YYYY-MM-DDTHH:mm:ss.sssZ`

### Item Metadata
- Rarity levels: `Junk`, `Basic`, `Fine`, `Masterwork`, `Rare`, `Exotic`, `Ascended`, `Legendary`
- Item types: `Weapon`, `Armor`, `Trinket`, `Consumable`, `CraftingMaterial`, etc.

## Indexing Strategy

### Primary Indexes
- `items.id` (primary key)
- `market_state.item_id` (primary key, foreign key)
- `price_snapshots(ts, item_id)` (composite primary key)

### Performance Indexes
- `items.name` (for search functionality)
- `items.rarity` (for filtering)
- `items.type` (for filtering)
- `price_snapshots.ts` (for time-based queries)
- `price_snapshots.item_id` (for item-specific history)

## Data Retention

### Market State
- Updated continuously via background polling
- No retention limits (always current)

### Price Snapshots
- Append-only, never deleted
- Retention policy: Keep all data (local storage)
- Future: Configurable retention periods

### Items Metadata
- Updated when new items discovered
- Refresh if older than 24 hours
- No deletion (historical reference)

### Page Cache
- Updated on each API poll
- Cleanup of old entries (configurable TTL)
