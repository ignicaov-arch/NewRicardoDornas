CREATE TABLE IF NOT EXISTS panel_revoked_sessions (
  jti TEXT PRIMARY KEY,
  exp INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_revoked_sessions_exp
  ON panel_revoked_sessions(exp);

CREATE TABLE IF NOT EXISTS collect_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  req_count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
);
