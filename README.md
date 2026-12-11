# AI Stocking

NSE/BSE stock-research application with a React dashboard, Fastify API and an explainable analysis core.

## Version 2 implementation

- React + TypeScript + Vite dashboard with symbol lookup, 1/3/7/30-day outlook and corporate-action views.
- Fastify API with health, provider-status, corporate-action and stock-outlook endpoints.
- Provider port/registry contract for price candles, fundamentals, news and corporate actions. Provider-specific credentials are intentionally not part of Version 2.
- Corporate-action validation, date-window filtering, normalization and duplicate resolution.
- Technical indicators: SMA, EMA, RSI, MACD, volume ratio, returns and annualized historical volatility.
- Explainable heuristic scoring from available price trend, momentum, RSI, fundamentals and reliable news sentiment.
- Risk flags for leverage, promoter pledge, weak ROE, relative valuation and volatility.
- PostgreSQL schema for instruments, OHLCV bars, corporate actions, fundamental snapshots, news, ingestion runs and alert subscriptions.
- Unit tests for indicators, score boundaries/insufficient-data behavior and corporate-action normalization.
- GitHub Actions CI for typecheck, tests and build.

## Important data boundary

No live provider adapter or credentials are configured. API responses deliberately report provider-not-configured or insufficient-data. No market prices, corporate actions, company fundamentals, news, buy/sell signals or returns are fabricated.

The scoring model is a transparent research heuristic, not a trained or backtested prediction model. Its confidence field is a heuristic coverage indicator, not a calibrated probability of returns. It must not be treated as investment advice.

## Requirements and local run

Node.js 22+ and pnpm 9+.

    cp .env.example .env
    pnpm install
    pnpm dev

Web dashboard: http://localhost:5173
API: http://localhost:3001

Run one service:

    pnpm dev:api
    pnpm dev:web

Checks:

    pnpm typecheck
    pnpm test
    pnpm build

## API routes

- GET /health
- GET /api/v1/market/status
- GET /api/v1/splits?from=YYYY-MM-DD&to=YYYY-MM-DD
- GET /api/v1/stocks/:symbol/outlook?horizon=1|3|7|30

## Next release boundary

Version 3 is reserved for connecting the selected market-data provider, configuring secrets, validating real NSE/BSE records, running live integration tests and calibrating the research outputs against historical data.
