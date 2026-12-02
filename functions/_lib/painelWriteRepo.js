const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_AUTH_FAILS = 5;
const COLLECT_WINDOW_MS = 60 * 1000;
const MAX_COLLECT_REQ = 60;

export async function checkAuthRateLimit(db, ipHash, nowMs = Date.now()) {
  if (!db) return { allowed: false, retryAfterSeconds: 60 };
  const row = await db
    .prepare('SELECT fail_count, window_start, blocked_until FROM panel_auth_attempts WHERE ip_hash = ?')
    .bind(ipHash)
    .first();
  if (!row) return { allowed: true, retryAfterSeconds: 0 };
  if (Number(row.blocked_until) > nowMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((Number(row.blocked_until) - nowMs) / 1000))
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordAuthAttemptResult(db, ipHash, success, nowMs = Date.now()) {
  if (!db) return;
  if (success) {
    await db
      .prepare('INSERT INTO panel_auth_attempts (ip_hash, fail_count, window_start, blocked_until) VALUES (?, 0, ?, 0) ON CONFLICT(ip_hash) DO UPDATE SET fail_count = 0, blocked_until = 0, window_start = excluded.window_start')
      .bind(ipHash, nowMs)
      .run();
    return;
  }

  await db
    .prepare(
      `INSERT INTO panel_auth_attempts (ip_hash, fail_count, window_start, blocked_until)
       VALUES (?, 1, ?, 0)
       ON CONFLICT(ip_hash) DO UPDATE SET
         fail_count = CASE
           WHEN (? - panel_auth_attempts.window_start) > ? THEN 1
           ELSE panel_auth_attempts.fail_count + 1
         END,
         window_start = CASE
           WHEN (? - panel_auth_attempts.window_start) > ? THEN ?
           ELSE panel_auth_attempts.window_start
         END,
         blocked_until = CASE
           WHEN (CASE WHEN (? - panel_auth_attempts.window_start) > ? THEN 1 ELSE panel_auth_attempts.fail_count + 1 END) >= ?
           THEN ? + ?
           ELSE 0
         END`
    )
    .bind(
      ipHash, nowMs,
      nowMs, RATE_WINDOW_MS,
      nowMs, RATE_WINDOW_MS, nowMs,
      nowMs, RATE_WINDOW_MS, MAX_AUTH_FAILS, nowMs, RATE_WINDOW_MS
    )
    .run();
}

export async function checkAndRecordCollectRateLimit(db, ipHash, nowMs = Date.now()) {
  if (!db) return { allowed: false, retryAfterSeconds: 60 };
  const row = await db
    .prepare(
      `INSERT INTO collect_rate_limits (ip_hash, req_count, window_start, blocked_until)
       VALUES (?, 1, ?, 0)
       ON CONFLICT(ip_hash) DO UPDATE SET
         req_count = CASE WHEN (? - collect_rate_limits.window_start) > ? THEN 1 ELSE collect_rate_limits.req_count + 1 END,
         window_start = CASE WHEN (? - collect_rate_limits.window_start) > ? THEN ? ELSE collect_rate_limits.window_start END,
         blocked_until = CASE
           WHEN (CASE WHEN (? - collect_rate_limits.window_start) > ? THEN 1 ELSE collect_rate_limits.req_count + 1 END) > ?
           THEN ? + ?
           ELSE 0
         END
       RETURNING req_count, blocked_until`
    )
    .bind(
      ipHash, nowMs,
      nowMs, COLLECT_WINDOW_MS,
      nowMs, COLLECT_WINDOW_MS, nowMs,
      nowMs, COLLECT_WINDOW_MS, MAX_COLLECT_REQ, nowMs, COLLECT_WINDOW_MS
    )
    .first();

  if (row && Number(row.blocked_until) > nowMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((Number(row.blocked_until) - nowMs) / 1000))
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function revokeSessionJti(db, jti, exp) {
  if (!db || !jti) return;
  const nowSec = Math.floor(Date.now() / 1000);
  await db.prepare('DELETE FROM panel_revoked_sessions WHERE exp <= ?').bind(nowSec).run();
  await db
    .prepare('INSERT INTO panel_revoked_sessions (jti, exp) VALUES (?, ?) ON CONFLICT(jti) DO UPDATE SET exp = excluded.exp')
    .bind(jti, Number(exp || nowSec + 604800))
    .run();
}

export async function isSessionRevoked(db, jti) {
  if (!db || !jti) return true;
  const row = await db
    .prepare('SELECT jti FROM panel_revoked_sessions WHERE jti = ?')
    .bind(jti)
    .first();
  return Boolean(row);
}

export async function persistCollectEvent(db, event, meta) {
  const nowIso = new Date().toISOString();
  const utmSource = String(event.utmSource || '').trim().toLowerCase().slice(0, 80);

  if (event.type === 'pageview') {
    await db
      .prepare(
        `INSERT INTO analytics_pageviews (
          session_id, visitor_id, path, referrer, utm_source, utm_medium, utm_campaign,
          device_type, os, browser, country, city, duration_seconds, scroll_depth,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
          updated_at = excluded.updated_at,
          scroll_depth = MAX(analytics_pageviews.scroll_depth, excluded.scroll_depth)`
      )
      .bind(
        event.sessionId, event.visitorId, event.path, meta.referrerHost,
        utmSource, String(event.utmMedium || '').slice(0, 80), String(event.utmCampaign || '').slice(0, 120),
        meta.deviceType, meta.os, meta.browser, meta.country, meta.city,
        event.durationSeconds ?? 0, event.scrollDepth ?? 0, nowIso, nowIso
      )
      .run();
    return;
  }

  if (event.type === 'heartbeat') {
    await db
      .prepare(
        `UPDATE analytics_pageviews
         SET duration_seconds = MAX(duration_seconds, ?),
             scroll_depth = MAX(scroll_depth, ?),
             updated_at = ?
         WHERE session_id = ? AND visitor_id = ?`
      )
      .bind(event.durationSeconds ?? 0, event.scrollDepth ?? 0, nowIso, event.sessionId, event.visitorId)
      .run();
    return;
  }

  if (event.type === 'vitals') {
    await db
      .prepare(
        `UPDATE analytics_pageviews
         SET lcp_ms = COALESCE(?, lcp_ms),
             cls_milli = COALESCE(?, cls_milli),
             inp_ms = COALESCE(?, inp_ms),
             ttfb_ms = COALESCE(?, ttfb_ms),
             updated_at = ?
         WHERE session_id = ? AND visitor_id = ?`
      )
      .bind(
        event.lcpMs ?? null, event.clsMilli ?? null, event.inpMs ?? null, event.ttfbMs ?? null,
        nowIso, event.sessionId, event.visitorId
      )
      .run();
    return;
  }

  if (event.type === 'click' && event.buttonId && event.buttonLabel) {
    await db
      .prepare(
        `INSERT INTO analytics_clicks (
          session_id, visitor_id, button_id, button_label, category, target_url,
          time_to_click_seconds, device_type, utm_source, country, city, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        event.sessionId, event.visitorId, event.buttonId, event.buttonLabel,
        event.category || 'outros', meta.safeTargetUrl, event.timeToClickSeconds ?? 0,
        meta.deviceType, utmSource || meta.referrerHost, meta.country, meta.city, nowIso
      )
      .run();
  }
}
