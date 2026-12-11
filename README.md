# AI Stocking

An Indian equity research workspace for NSE/BSE corporate actions and explainable stock research.

## Current status

### Implemented foundation
- Fastify + TypeScript API with health, corporate-action and stock-outlook routes.
- React + TypeScript + Vite dashboard in `apps/web`.
- Stock symbol search UI and 1, 3, 7 and 30-day outlook selection.
- Corporate-actions dashboard section.
- PostgreSQL starter schema for instruments, corporate actions, market observations and news.
- Explicit `insufficient_data` and `provider_not_configured` responses. The app does not invent market data.

### Not implemented yet
- NSE/BSE corporate-action ingestion and verification.
- Live/historical price and volume provider adapters.
- Fundamentals, technical indicator and news ingestion pipelines.
- Actual scoring, probability calibration, backtesting and alert delivery.
- Production authentication, deployment and operational monitoring.

A stock split is a research trigger, not a standalone buy signal. Any future outlook must show its data coverage, sources, timestamp, uncertainty and downside risks.

## Requirements
- Node.js 22+
- pnpm 9+

## Run locally
```bash
cp .env.example .env
pnpm install
pnpm dev
```

The web app runs at http://localhost:5173 and proxies API requests to http://localhost:3001.

Run only one service:
```bash
pnpm dev:api
pnpm dev:web
```

## API
- `GET /health`
- `GET /api/v1/splits?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/v1/stocks/:symbol/outlook?horizon=1|3|7|30`

Until trusted data providers are configured, the API deliberately returns no split events and an `insufficient_data` outlook.
