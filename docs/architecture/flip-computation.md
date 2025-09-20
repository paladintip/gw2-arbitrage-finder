# Flip Computation

## Overview

The flip computation engine calculates arbitrage opportunities by analyzing market data and applying configurable filters. It implements the same formulas as the browser prototype but runs server-side for better performance.

## Core Calculations

### Spread Calculation
```typescript
const spread = sell_price - buy_price;
```

**Purpose**: Basic price difference between buy and sell orders
**Usage**: Initial filtering and sorting
**Units**: Copper (smallest currency unit)

### Profit Calculation
```typescript
const profit = Math.floor(0.85 * (sell_price - undercut)) - buy_price;
```

**Formula Breakdown**:
- `0.85`: Trading post fee (15% reduction)
- `sell_price - undercut`: Effective sell price after undercutting
- `Math.floor()`: Round down to nearest copper
- `- buy_price`: Subtract cost to acquire item

**Units**: Copper
**Range**: Can be negative (loss) or positive (profit)

### ROI Calculation
```typescript
const roi = profit / buy_price;
```

**Purpose**: Return on investment as a percentage
**Range**: 0.0 to 1.0 (0% to 100%)
**Usage**: Filtering and ranking opportunities

### Demand and Supply
```typescript
const demand = buy_qty;    // Available buy orders
const supply = sell_qty;   // Available sell orders
```

**Purpose**: Market liquidity indicators
**Usage**: Filtering based on market depth
**Units**: Item quantity

## Filtering System

### Filter Interface
```typescript
interface ScanFilters {
  minRoi: number;        // Minimum ROI (0-1)
  minProfit: number;     // Minimum profit in copper
  minDemand: number;     // Minimum demand quantity
  minSupply: number;     // Minimum supply quantity
  search?: string;       // Item name search term
  rarity?: string[];     // Rarity filter
  type?: string[];       // Item type filter
  level?: {              // Level range filter
    min: number;
    max: number;
  };
}
```

### Filter Application
```typescript
function applyFilters(items: MarketItem[], filters: ScanFilters): MarketItem[] {
  return items.filter(item => {
    // ROI filter
    if (item.roi < filters.minRoi) return false;
    
    // Profit filter
    if (item.profit < filters.minProfit) return false;
    
    // Demand filter
    if (item.demand < filters.minDemand) return false;
    
    // Supply filter
    if (item.supply < filters.minSupply) return false;
    
    // Search filter
    if (filters.search && !item.name.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    
    // Rarity filter
    if (filters.rarity && !filters.rarity.includes(item.rarity)) {
      return false;
    }
    
    // Type filter
    if (filters.type && !filters.type.includes(item.type)) {
      return false;
    }
    
    // Level filter
    if (filters.level) {
      if (item.level < filters.level.min || item.level > filters.level.max) {
        return false;
      }
    }
    
    return true;
  });
}
```

## Sorting System

### Sort Options
```typescript
type SortField = 'profit' | 'roi' | 'spread' | 'demand' | 'supply';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  field: SortField;
  direction: SortDirection;
}
```

### Sort Implementation
```typescript
function sortItems(items: MarketItem[], config: SortConfig): MarketItem[] {
  return items.sort((a, b) => {
    let aValue: number;
    let bValue: number;
    
    switch (config.field) {
      case 'profit':
        aValue = a.profit;
        bValue = b.profit;
        break;
      case 'roi':
        aValue = a.roi;
        bValue = b.roi;
        break;
      case 'spread':
        aValue = a.spread;
        bValue = b.spread;
        break;
      case 'demand':
        aValue = a.demand;
        bValue = b.demand;
        break;
      case 'supply':
        aValue = a.supply;
        bValue = b.supply;
        break;
    }
    
    if (config.direction === 'asc') {
      return aValue - bValue;
    } else {
      return bValue - aValue;
    }
  });
}
```

## Performance Optimization

### Database Queries
```typescript
// Optimized query for market scanning
async getMarketRowsForScan(filters: ScanFilters): Promise<MarketRow[]> {
  const query = this.db.marketState.findMany({
    where: {
      // Apply database-level filters where possible
      buyPrice: { gte: filters.minProfit },
      buyQty: { gte: filters.minDemand },
      sellQty: { gte: filters.minSupply },
    },
    include: {
      item: true, // Join with items table
    },
    orderBy: {
      buyPrice: 'desc', // Pre-sort by profit potential
    },
  });
  
  return query;
}
```

### In-Memory Processing
```typescript
// Process large datasets efficiently
function processMarketData(rows: MarketRow[], undercut: number): FlipOpportunity[] {
  const opportunities: FlipOpportunity[] = [];
  
  for (const row of rows) {
    // Calculate derived fields
    const spread = row.sellPrice - row.buyPrice;
    const profit = Math.floor(0.85 * (row.sellPrice - undercut)) - row.buyPrice;
    const roi = profit / row.buyPrice;
    
    // Create opportunity object
    opportunities.push({
      itemId: row.itemId,
      name: row.item.name,
      rarity: row.item.rarity,
      level: row.item.level,
      type: row.item.type,
      icon: row.item.icon,
      buy: row.buyPrice,
      sell: row.sellPrice,
      spread,
      profit,
      roi,
      demand: row.buyQty,
      supply: row.sellQty,
    });
  }
  
  return opportunities;
}
```

## Caching Strategy

### Cache Key Generation
```typescript
function generateCacheKey(filters: ScanFilters, undercut: number): string {
  const normalized = {
    minRoi: filters.minRoi,
    minProfit: filters.minProfit,
    minDemand: filters.minDemand,
    minSupply: filters.minSupply,
    search: filters.search?.toLowerCase(),
    rarity: filters.rarity?.sort(),
    type: filters.type?.sort(),
    level: filters.level,
    undercut,
  };
  
  return `scan:${JSON.stringify(normalized)}`;
}
```

### Cache Management
```typescript
class ScanCache {
  private cache = new Map<string, { data: FlipOpportunity[]; timestamp: number }>();
  private ttl = 15000; // 15 seconds
  
  get(key: string): FlipOpportunity[] | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }
  
  set(key: string, data: FlipOpportunity[]): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }
  
  clear(): void {
    this.cache.clear();
  }
}
```

## Error Handling

### Validation
```typescript
function validateFilters(filters: ScanFilters): void {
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
}
```

### Graceful Degradation
```typescript
async computeFlipRows(filters: ScanFilters, undercut: number): Promise<FlipOpportunity[]> {
  try {
    // Try to get cached results first
    const cacheKey = generateCacheKey(filters, undercut);
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;
    
    // Validate filters
    validateFilters(filters);
    
    // Get market data
    const rows = await this.marketRepo.getMarketRowsForScan(filters);
    
    // Process data
    const opportunities = processMarketData(rows, undercut);
    
    // Apply filters
    const filtered = applyFilters(opportunities, filters);
    
    // Sort results
    const sorted = sortItems(filtered, {
      field: filters.sortBy || 'profit',
      direction: filters.sortDir || 'desc',
    });
    
    // Limit results
    const limited = sorted.slice(0, filters.maxRows || 100);
    
    // Cache results
    this.cache.set(cacheKey, limited);
    
    return limited;
  } catch (error) {
    logger.error('Flip computation failed', { error: error.message });
    return []; // Return empty array on error
  }
}
```

## Testing

### Unit Tests
```typescript
describe('Flip Computation', () => {
  test('calculates profit correctly', () => {
    const sellPrice = 1000000; // 1 gold
    const buyPrice = 900000;   // 90 silver
    const undercut = 10000;    // 1 silver
    
    const profit = Math.floor(0.85 * (sellPrice - undercut)) - buyPrice;
    expect(profit).toBe(43500); // 43.5 silver profit
  });
  
  test('calculates ROI correctly', () => {
    const profit = 43500;
    const buyPrice = 900000;
    
    const roi = profit / buyPrice;
    expect(roi).toBeCloseTo(0.0483, 4); // 4.83% ROI
  });
  
  test('applies filters correctly', () => {
    const items = [
      { profit: 1000, roi: 0.1, demand: 50, supply: 25 },
      { profit: 500, roi: 0.05, demand: 100, supply: 75 },
    ];
    
    const filters = { minRoi: 0.08, minProfit: 800 };
    const filtered = applyFilters(items, filters);
    
    expect(filtered).toHaveLength(1);
    expect(filtered[0].profit).toBe(1000);
  });
});
```

## Future Enhancements

### Advanced Strategies
- **Salvage Arbitrage**: Calculate salvage value vs market price
- **Crafting Arbitrage**: Factor in material costs and crafting time
- **Player Context**: Consider player inventory and preferences

### Machine Learning
- **Price Prediction**: Predict future price movements
- **Opportunity Ranking**: ML-based opportunity scoring
- **Market Analysis**: Identify market trends and patterns

### Real-time Updates
- **WebSocket**: Real-time opportunity updates
- **Push Notifications**: Alert on high-value opportunities
- **Live Dashboard**: Real-time market visualization
