const PV_COND =
  "created_at >= ? AND created_at <= ? AND (? = 'all' OR device_type = ?) AND (? = 'all' OR COALESCE(NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') = ?) AND (? = 'all' OR session_id IN (SELECT DISTINCT session_id FROM analytics_clicks WHERE button_id = ? AND created_at >= ? AND created_at <= ?))";

const CK_COND =
  "created_at >= ? AND created_at <= ? AND (? = 'all' OR device_type = ?) AND (? = 'all' OR COALESCE(NULLIF(utm_source, ''), 'direto') = ?) AND (? = 'all' OR button_id = ?)";

export const PAINEL_SQL = {
  pvSummary: `SELECT COUNT(*) AS pageviews, COUNT(DISTINCT visitor_id) AS unique_visitors, AVG(duration_seconds) AS avg_duration, AVG(scroll_depth) AS avg_scroll FROM analytics_pageviews WHERE ${PV_COND}`,
  ckSummary: `SELECT COUNT(*) AS clicks, SUM(CASE WHEN category = 'agendamento' THEN 1 ELSE 0 END) AS conversions, AVG(time_to_click_seconds) AS avg_ttc FROM analytics_clicks WHERE ${CK_COND}`,
  prevPv: `SELECT COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND}`,
  prevCk: `SELECT COUNT(*) AS clicks, SUM(CASE WHEN category = 'agendamento' THEN 1 ELSE 0 END) AS conversions FROM analytics_clicks WHERE ${CK_COND}`,
  dailyPv: `SELECT substr(datetime(created_at, '-3 hours'), 1, 10) AS day, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY day`,
  dailyCk: `SELECT substr(datetime(created_at, '-3 hours'), 1, 10) AS day, COUNT(*) AS clicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY day`,
  linkRanking: `SELECT button_id AS buttonId, MAX(button_label) AS label, MAX(category) AS category, COUNT(*) AS clicks, ROUND(AVG(time_to_click_seconds), 1) AS avgTimeSec FROM analytics_clicks WHERE ${CK_COND} GROUP BY button_id ORDER BY clicks DESC LIMIT 12`,
  devices: `SELECT device_type AS device, COUNT(*) AS count FROM analytics_pageviews WHERE ${PV_COND} GROUP BY device_type ORDER BY count DESC`,
  browsers: `SELECT browser, COUNT(*) AS count FROM analytics_pageviews WHERE ${PV_COND} GROUP BY browser ORDER BY count DESC LIMIT 5`,
  sources: `SELECT COALESCE(NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') AS source, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY source ORDER BY pageviews DESC LIMIT 8`,
  clicksBySource: `SELECT COALESCE(NULLIF(utm_source, ''), 'direto') AS source, COUNT(*) AS clicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY source`,
  cities: `SELECT COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(country, ''), '-') AS country, COUNT(*) AS count FROM analytics_pageviews WHERE ${PV_COND} GROUP BY city, country ORDER BY count DESC LIMIT 6`,
  vitals: `SELECT lcp_ms, inp_ms, cls_milli, ttfb_ms FROM analytics_pageviews WHERE ${PV_COND} AND (lcp_ms IS NOT NULL OR inp_ms IS NOT NULL OR cls_milli IS NOT NULL OR ttfb_ms IS NOT NULL) ORDER BY created_at DESC LIMIT 500`,
  recentClicks: `SELECT id, button_id AS buttonId, button_label AS label, category, device_type AS device, COALESCE(NULLIF(utm_source, ''), 'direto') AS source, COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(country, ''), '-') AS country, time_to_click_seconds AS timeToClickSec, created_at AS createdAt FROM analytics_clicks WHERE ${CK_COND} ORDER BY created_at DESC LIMIT 15`,
  optSources: "SELECT DISTINCT COALESCE(NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') AS source FROM analytics_pageviews ORDER BY source ASC LIMIT 30",
  optButtons: 'SELECT DISTINCT button_id AS buttonId, MAX(button_label) AS label FROM analytics_clicks GROUP BY button_id ORDER BY label ASC LIMIT 25',
  exportRows: `SELECT created_at AS createdAt, button_id AS buttonId, button_label AS label, category, device_type AS device, COALESCE(NULLIF(utm_source, ''), 'direto') AS source, COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(country, ''), '-') AS country, time_to_click_seconds AS timeToClickSec FROM analytics_clicks WHERE ${CK_COND} ORDER BY created_at DESC LIMIT 2000`
};
