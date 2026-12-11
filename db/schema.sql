CREATE TABLE IF NOT EXISTS instruments (
 id BIGSERIAL PRIMARY KEY, symbol TEXT NOT NULL, exchange TEXT NOT NULL CHECK(exchange IN ('NSE','BSE')),
 company_name TEXT NOT NULL, isin TEXT, active BOOLEAN NOT NULL DEFAULT TRUE,
 UNIQUE(symbol,exchange)
);
CREATE TABLE IF NOT EXISTS corporate_actions (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT NOT NULL REFERENCES instruments(id),
 action_type TEXT NOT NULL CHECK(action_type IN ('STOCK_SPLIT','BONUS','DIVIDEND','RIGHTS','OTHER')),
 ratio TEXT, announcement_date DATE, ex_date DATE NOT NULL, record_date DATE,
 source_name TEXT NOT NULL, source_url TEXT, source_observed_at TIMESTAMPTZ NOT NULL,
 raw_payload JSONB, UNIQUE(instrument_id,action_type,ex_date,ratio)
);
CREATE INDEX IF NOT EXISTS corporate_actions_ex_date_idx ON corporate_actions(ex_date);
CREATE TABLE IF NOT EXISTS market_observations (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT NOT NULL REFERENCES instruments(id),
 observed_at TIMESTAMPTZ NOT NULL, provider TEXT NOT NULL, payload JSONB NOT NULL,
 UNIQUE(instrument_id,observed_at,provider)
);
CREATE TABLE IF NOT EXISTS news_items (
 id BIGSERIAL PRIMARY KEY, instrument_id BIGINT REFERENCES instruments(id), title TEXT NOT NULL,
 url TEXT NOT NULL UNIQUE, publisher TEXT NOT NULL, published_at TIMESTAMPTZ NOT NULL,
 sentiment TEXT CHECK(sentiment IN ('positive','negative','neutral')),
 impact TEXT CHECK(impact IN ('high','medium','low')),
 reliability NUMERIC(4,3) CHECK(reliability BETWEEN 0 AND 1)
);
