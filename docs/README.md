# GW2 Arbitrage Finder Documentation

Welcome to the GW2 Arbitrage Finder documentation. This local-only Node.js service helps you find profitable trading opportunities in Guild Wars 2 by analyzing market data from the official API.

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

## Documentation Structure

### Architecture
- [Overview](architecture/overview.md) - High-level system design and principles
- [Data Model](architecture/data-model.md) - Database schema and relationships
- [Modules](architecture/modules.md) - Detailed module architecture and interfaces
- [Background Scheduler](architecture/background-scheduler.md) - Polling and data ingestion
- [Flip Computation](architecture/flip-computation.md) - Arbitrage calculation engine
- [Roadmap](architecture/roadmap.md) - Future features and development plan

### API Reference
- [Endpoints](api/endpoints.md) - Complete API documentation with examples

### Development
- [Setup Guide](development/setup.md) - Development environment setup and workflow
- [Acceptance Criteria](development/acceptance-criteria.md) - MVP requirements and success metrics

## Key Features

- **Real-time Market Scanning**: Find profitable trading opportunities
- **Historical Price Data**: Track price trends over time
- **Detailed Order Books**: View buy/sell order details
- **Flexible Filtering**: Filter by ROI, profit, demand, supply, and more
- **Local-only**: No external dependencies or complex infrastructure

## Architecture Highlights

- **Node.js 20+** with TypeScript
- **Fastify** for high-performance HTTP API
- **SQLite** with Prisma ORM for data persistence
- **Modular Design** with clean interfaces for easy extension
- **Background Polling** with ETag-based caching
- **In-memory Caching** for optimal performance

## Getting Help

- Check the [Setup Guide](development/setup.md) for common issues
- Review the [API Documentation](api/endpoints.md) for endpoint details
- Examine the [Module Architecture](architecture/modules.md) for implementation details

## Contributing

This is a local-only tool designed for personal use. The modular architecture makes it easy to extend with new features like:

- Additional arbitrage strategies
- Price history analysis
- Player API integration
- Salvage value calculations

## License

This project is for personal use and educational purposes.
