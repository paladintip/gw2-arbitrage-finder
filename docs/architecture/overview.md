# Architecture Overview

## Purpose and Scope

The GW2 Arbitrage Finder is a local-only Node.js service designed to replace browser-only prototypes with a server-side implementation that:

- Polls the official GW2 API, caches results locally, and exposes a simple REST API
- Implements current flip scan features server-side with room for future features like price history, salvage EV, and player context
- Runs locally as a single process on developer machines

## Tech Stack

- **Runtime**: Node.js 20+ with TypeScript
- **Web Framework**: Fastify (HTTP API)
- **Database**: SQLite (file-based) via Prisma (schema + migrations)
- **HTTP Client**: Node's built-in fetch (undici) with AbortController
- **No External Dependencies**: No Redis, no message broker, no external services

## High-Level Architecture

The system consists of one process with two main components:

### HTTP API
- Serves REST endpoints and optionally a static SPA
- Handles client requests for market data, scans, and item information

### Background Scheduler
- Periodic polling jobs to ingest market data from GW2 API
- Manages ETag-based caching to minimize API calls
- Updates local database with fresh market data

## Modular Boundaries

### Providers
- **GW2 API Access**: Encapsulate HTTP requests and ETag logic
- **Types**: `gw2PricesProvider`, `gw2ItemsProvider`, `gw2ListingsProvider`

### Repositories
- **Database Access**: Handle all data persistence
- **Types**: `itemsRepo`, `marketRepo`, `snapshotsRepo`, `pageCacheRepo`

### Strategy Engine
- **Flip Scan Logic**: Pluggable strategies for different arbitrage types
- **Future**: Price history, salvage arbitrage, player context

### Services
- **Business Logic**: Orchestrate data flow between providers and repositories
- **Types**: `scanService`, `historyService`, `listingsService`

### Caches
- **In-Memory LRU**: Hot endpoints and frequently accessed data
- **SQLite**: Persistent storage and historical data

## Data Flow

1. **Background Scheduler** polls GW2 API for price updates
2. **Providers** handle HTTP requests and ETag management
3. **Repositories** persist data to SQLite database
4. **Services** provide business logic for data processing
5. **API Endpoints** serve processed data to clients

## Design Principles

- **Local-First**: No external dependencies or complex infrastructure
- **Modular**: Clean interfaces allow for easy extension
- **Performant**: In-memory caching and optimized database queries
- **Maintainable**: TypeScript ensures type safety and clear interfaces
