# Development Setup

## Prerequisites

- **Node.js**: Version 20 or higher
- **npm**: Version 8 or higher (comes with Node.js)
- **Git**: For version control

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/paladintip/gw2-arbitrage-finder.git
   cd gw2-arbitrage-finder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

## Environment Configuration

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL="file:./data/gw2_arbitrage.db"

# API Configuration
PORT=3000
HOST=localhost

# Polling Configuration
POLL_INTERVAL_MS=120000
PAGE_SIZE=200
HISTORY_ENABLED=true

# Cache Configuration
SCAN_CACHE_TTL_MS=15000
LISTINGS_CACHE_TTL_MS=20000
CACHE_MAX_SIZE=1000

# GW2 API Configuration
GW2_API_BASE_URL=https://api.guildwars2.com/v2
GW2_API_TIMEOUT_MS=10000
GW2_API_RETRY_ATTEMPTS=3
```

## Database Setup

1. **Generate Prisma client:**
   ```bash
   npm run prisma:generate
   ```

2. **Run database migrations:**
   ```bash
   npm run prisma:migrate
   ```

3. **Seed initial data (optional):**
   ```bash
   npm run seed
   ```

## Development Commands

### Start Development Server
```bash
npm run dev
```
- Starts Fastify server with hot reload
- Runs background scheduler
- Watches for file changes

### Build for Production
```bash
npm run build
```
- Compiles TypeScript to JavaScript
- Outputs to `dist/` directory

### Run Production Build
```bash
npm start
```
- Runs compiled JavaScript
- No hot reload or file watching

### Database Commands
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Reset database
npm run prisma:reset

# View database in Prisma Studio
npm run prisma:studio
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Linting and Formatting
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

## Project Structure

```
src/
├── server.ts              # Fastify bootstrap
├── routes/                # API route handlers
│   ├── market.ts
│   ├── items.ts
│   ├── listings.ts
│   └── history.ts
├── providers/             # GW2 API providers
│   ├── gw2PricesProvider.ts
│   ├── gw2ItemsProvider.ts
│   └── gw2ListingsProvider.ts
├── repos/                 # Database repositories
│   ├── itemsRepo.ts
│   ├── marketRepo.ts
│   ├── snapshotsRepo.ts
│   └── pageCacheRepo.ts
├── services/              # Business logic services
│   ├── scanService.ts
│   ├── listingsService.ts
│   └── historyService.ts
├── strategies/            # Pluggable strategies
│   └── flipSpreadStrategy.ts
├── scheduler/             # Background polling
│   └── poller.ts
└── util/                  # Utilities
    ├── http.ts
    ├── etag.ts
    ├── lru.ts
    └── math.ts

prisma/
├── schema.prisma          # Database schema
└── migrations/            # Database migrations

docs/                      # Documentation
├── architecture/
├── api/
└── development/

data/                      # SQLite database files
├── gw2_arbitrage.db
└── gw2_arbitrage.db-journal
```

## Development Workflow

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **The server will:**
   - Start on `http://localhost:3000`
   - Begin polling GW2 API for market data
   - Serve API endpoints for testing

3. **Test the API:**
   ```bash
   # Test market scan
   curl "http://localhost:3000/api/v1/market/scan?minRoi=0.1&maxRows=10"

   # Test item lookup
   curl "http://localhost:3000/api/v1/items/12345"

   # Test listings
   curl "http://localhost:3000/api/v1/listings/12345"
   ```

4. **Monitor logs:**
   - API requests and responses
   - Background polling status
   - Database operations
   - Cache hits/misses

## Debugging

### Enable Debug Logging
Set environment variable:
```bash
DEBUG=gw2-arbitrage:*
npm run dev
```

### Database Inspection
```bash
# Open Prisma Studio
npm run prisma:studio
```

### API Testing
Use tools like Postman, Insomnia, or curl to test endpoints.

## Common Issues

### Database Locked
- Ensure only one instance is running
- Check for stale database connections
- Restart the application

### API Rate Limiting
- GW2 API has rate limits
- Background polling handles this automatically
- Manual API calls should respect limits

### Memory Usage
- Monitor cache size and TTL settings
- Adjust `CACHE_MAX_SIZE` if needed
- Restart periodically for long-running instances

## Performance Tuning

### Database
- Ensure proper indexing
- Monitor query performance
- Consider connection pooling for high load

### Caching
- Adjust TTL values based on usage patterns
- Monitor cache hit rates
- Scale cache size as needed

### API Polling
- Adjust polling interval based on data freshness needs
- Monitor API response times
- Implement exponential backoff for errors
