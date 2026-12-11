# AI Stocking

Indian equity research platform for NSE/BSE corporate actions, fundamentals, technical indicators and news.

## Current implementation
- Fastify + TypeScript API foundation.
- Health endpoint.
- Upcoming stock-split endpoint with explicit provider boundary.
- Explainable multi-horizon stock outlook scoring.
- PostgreSQL schema for instruments, corporate actions, market observations and news.

No live market data is fabricated. Until a verified provider is configured, split results are empty and stock outlook returns insufficient data.

## Run
Node.js 22+, pnpm 9+
```bash
cp .env.example .env
pnpm install
pnpm dev
```

API: `GET /health`, `GET /api/v1/splits`, `GET /api/v1/stocks/:symbol/outlook?horizon=7`

Supported horizons: 1, 3, 7, 30 days. Stock splits are discovery events, not standalone buy signals.
