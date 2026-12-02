ALTER TABLE analytics_pageviews ADD COLUMN region TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_pageviews ADD COLUMN region_code TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_pageviews ADD COLUMN origin_channel TEXT NOT NULL DEFAULT 'direto';
ALTER TABLE analytics_pageviews ADD COLUMN referrer_url TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_pageviews ADD COLUMN utm_content TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_pageviews ADD COLUMN scroll_25 INTEGER NOT NULL DEFAULT 0;
ALTER TABLE analytics_pageviews ADD COLUMN scroll_50 INTEGER NOT NULL DEFAULT 0;
ALTER TABLE analytics_pageviews ADD COLUMN scroll_75 INTEGER NOT NULL DEFAULT 0;
ALTER TABLE analytics_pageviews ADD COLUMN scroll_100 INTEGER NOT NULL DEFAULT 0;

ALTER TABLE analytics_clicks ADD COLUMN region TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_clicks ADD COLUMN region_code TEXT NOT NULL DEFAULT '';
ALTER TABLE analytics_clicks ADD COLUMN origin_channel TEXT NOT NULL DEFAULT 'direto';
ALTER TABLE analytics_clicks ADD COLUMN is_whatsapp INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS analytics_faq_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  faq_id TEXT NOT NULL,
  question TEXT NOT NULL,
  device_type TEXT NOT NULL DEFAULT 'desktop',
  origin_channel TEXT NOT NULL DEFAULT 'direto',
  region TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pageviews_origin ON analytics_pageviews(origin_channel, created_at);
CREATE INDEX IF NOT EXISTS idx_pageviews_region ON analytics_pageviews(region, city, created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_origin ON analytics_clicks(origin_channel, created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_whatsapp ON analytics_clicks(is_whatsapp, created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_region ON analytics_clicks(region, city, created_at);
CREATE INDEX IF NOT EXISTS idx_faq_clicks_id ON analytics_faq_clicks(faq_id, created_at);
