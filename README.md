# GW2 Arbitrage Finder

A local-only Node.js service for finding profitable trading opportunities in Guild Wars 2 by analyzing market data from the official API.

## Features

- **Real-time Market Scanning**: Find profitable trading opportunities with configurable filters
- **Historical Price Data**: Track price trends and analyze market patterns
- **Detailed Order Books**: View comprehensive buy/sell order information
- **Flexible Filtering**: Filter by ROI, profit, demand, supply, and item search
- **Local-only**: No external dependencies or complex infrastructure required

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up the database:**
   ```bash
   npm run prisma:migrate
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Test the API:**
   ```bash
   curl "http://localhost:3000/api/v1/market/scan?minRoi=0.1&maxRows=10"
   ```

## Architecture

- **Node.js 20+** with TypeScript for type safety
- **Fastify** for high-performance HTTP API
- **SQLite** with Prisma ORM for data persistence
- **Modular Design** with clean interfaces for easy extension
- **Background Polling** with ETag-based caching for efficiency
- **In-memory Caching** for optimal performance

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- [Architecture Overview](docs/architecture/overview.md)
- [API Reference](docs/api/endpoints.md)
- [Development Setup](docs/development/setup.md)
- [Data Model](docs/architecture/data-model.md)
- [Module Architecture](docs/architecture/modules.md)
- [Background Scheduler](docs/architecture/background-scheduler.md)
- [Flip Computation](docs/architecture/flip-computation.md)
- [Acceptance Criteria](docs/development/acceptance-criteria.md)
- [Roadmap](docs/architecture/roadmap.md)

## API Endpoints

- `GET /api/v1/market/scan` - Find arbitrage opportunities
- `GET /api/v1/items/:itemId` - Get item metadata
- `GET /api/v1/listings/:itemId` - Get detailed order book
- `GET /api/v1/history/:itemId` - Get price history

## Development

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Database operations
npm run prisma:migrate
npm run prisma:studio
```

## License

This project is for personal use and educational purposes.
