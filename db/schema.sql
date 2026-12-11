CREATE TABLE IF NOT EXISTS instruments (
 id BIGSERIAL PRIMARY KEY, symbol TEXT NOT NULL, exchange TEXT NOT NULL CHECK(exchange IN ('NSE','BSE')),
 company_name TEXT NOT NULL, isin TEXT, active BOOLEAN NOT NULL DEFAULT TRUE,
 UNIQUE(symbol,exchange)
);

CREATE TABLE IF NOT EXISTS corporate_actions (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT NOT NULL REFERENCES instruments(id),
 action_type TEXT NOT NULL CHECK(action_type IN ('STOCK_SPLIT','BONUS','DIVIDEND','RIGHTS','OTHER')),
 ratio TEXT, announcement_date DATE, ex_date DATE NOT NULL, record_date DATE,
 source_name TEXT NOT NULL, source_url TEXT NOT NULL, source_observed_at TIMESTAMPTZ NOT NULL,
 raw_payload JSONB, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(instrument_id,action_type,ex_date,ratio)
);
CREATE INDEX IF NOT EXISTS corporate_actions_ex_date_idx ON corporate_actions(ex_date);

CREATE TABLE IF NOT EXISTS price_bars (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT NOT NULL REFERENCES instruments(id),
 interval TEXT NOT NULL DEFAULT '1d', observed_at TIMESTAMPTZ NOT NULL,
 open NUMERIC(18,4) NOT NULL, high NUMERIC(18,4) NOT NULL,
 low NUMERIC(18,4) NOT NULL, close NUMERIC(18,4) NOT NULL,
 adjusted_close NUMERIC(18,4), volume BIGINT NOT NULL CHECK(volume >= 0),
 provider TEXT NOT NULL, source_url TEXT,
 UNIQUE(instrument_id,interval,observed_at,provider),
 CHECK(high >= low), CHECK(high >= open), CHECK(high >= close),
 CHECK(low <= open), CHECK(low <= close)
);
CREATE INDEX IF NOT EXISTS price_bars_symbol_time_idx ON price_bars(instrument_id,observed_at DESC);

CREATE TABLE IF NOT EXISTS fundamental_snapshots (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT NOT NULL REFERENCES instruments(id),
 period_end DATE NOT NULL, reported_at TIMESTAMPTZ, provider TEXT NOT NULL,
 revenue_growth_pct NUMERIC(10,4), profit_growth_pct NUMERIC(10,4), eps_growth_pct NUMERIC(10,4),
 operating_margin_pct NUMERIC(10,4), roe_pct NUMERIC(10,4), roce_pct NUMERIC(10,4),
 debt_to_equity NUMERIC(12,4), interest_coverage NUMERIC(12,4),
 operating_cash_flow NUMERIC(22,2), free_cash_flow NUMERIC(22,2),
 promoter_holding_pct NUMERIC(8,4), promoter_pledge_pct NUMERIC(8,4),
 fii_holding_pct NUMERIC(8,4), dii_holding_pct NUMERIC(8,4),
 pe NUMERIC(12,4), industry_pe NUMERIC(12,4), pb NUMERIC(12,4), market_cap NUMERIC(22,2),
 source_url TEXT, raw_payload JSONB,
 UNIQUE(instrument_id,period_end,provider)
);

CREATE TABLE IF NOT EXISTS news_items (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT REFERENCES instruments(id),
 title TEXT NOT NULL, summary TEXT, url TEXT NOT NULL UNIQUE,
 publisher TEXT NOT NULL, published_at TIMESTAMPTZ NOT NULL,
 sentiment TEXT CHECK(sentiment IN ('positive','negative','neutral')),
 impact TEXT CHECK(impact IN ('high','medium','low')),
 reliability NUMERIC(4,3) CHECK(reliability BETWEEN 0 AND 1),
 source_verified BOOLEAN NOT NULL DEFAULT FALSE, raw_payload JSONB
);
CREATE INDEX IF NOT EXISTS news_items_published_idx ON news_items(published_at DESC);

CREATE TABLE IF NOT EXISTS ingestion_runs (
 id BIGSERIAL PRIMARY KEY, provider TEXT NOT NULL, dataset TEXT NOT NULL,
 started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), finished_at TIMESTAMPTZ,
 status TEXT NOT NULL CHECK(status IN ('running','succeeded','failed','partial')),
 records_seen INTEGER NOT NULL DEFAULT 0, records_saved INTEGER NOT NULL DEFAULT 0,
 error_message TEXT, metadata JSONB
);

CREATE TABLE IF NOT EXISTS alert_subscriptions (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT REFERENCES instruments(id),
 alert_type TEXT NOT NULL CHECK(alert_type IN ('STOCK_SPLIT','BONUS','DIVIDEND','PRICE_MOVE','NEWS')),
 channel TEXT NOT NULL CHECK(channel IN ('TELEGRAM','EMAIL','WEBHOOK')),
 destination TEXT NOT NULL, enabled BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
