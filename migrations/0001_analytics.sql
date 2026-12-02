CREATE TABLE IF NOT EXISTS analytics_pageviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  path TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  utm_source TEXT NOT NULL DEFAULT '',
  utm_medium TEXT NOT NULL DEFAULT '',
  utm_campaign TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop',
  os TEXT NOT NULL DEFAULT 'Outros',
  browser TEXT NOT NULL DEFAULT 'Outros',
  country TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  scroll_depth INTEGER NOT NULL DEFAULT 0,
  lcp_ms INTEGER,
  cls_milli INTEGER,
  inp_ms INTEGER,
  ttfb_ms INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pageviews_session_unique
  ON analytics_pageviews(session_id);
CREATE INDEX IF NOT EXISTS idx_pageviews_created_at
  ON analytics_pageviews(created_at);
CREATE INDEX IF NOT EXISTS idx_pageviews_device
  ON analytics_pageviews(device_type, created_at);
CREATE INDEX IF NOT EXISTS idx_pageviews_utm
  ON analytics_pageviews(utm_source, created_at);

CREATE TABLE IF NOT EXISTS analytics_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  button_id TEXT NOT NULL,
  button_label TEXT NOT NULL,
  category TEXT NOT NULL,
  target_url TEXT NOT NULL,
  time_to_click_seconds INTEGER NOT NULL DEFAULT 0,
  device_type TEXT NOT NULL DEFAULT 'desktop',
  utm_source TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_clicks_created_at
  ON analytics_clicks(created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_button
  ON analytics_clicks(button_id, created_at);
CREATE INDEX IF NOT EXISTS idx_clicks_session
  ON analytics_clicks(session_id);

CREATE TABLE IF NOT EXISTS panel_auth_attempts (
  ip_hash TEXT PRIMARY KEY,
  fail_count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
);
