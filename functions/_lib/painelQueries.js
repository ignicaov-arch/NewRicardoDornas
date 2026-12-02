const PV_COND =
  "created_at >= ? AND created_at <= ? AND (? = 'all' OR device_type = ?) AND (? = 'all' OR COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') = ?) AND (? = 'all' OR COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') = ?) AND (? = 'all' OR session_id IN (SELECT DISTINCT session_id FROM analytics_clicks WHERE button_id = ? AND created_at >= ? AND created_at <= ?))";

const CK_COND =
  "created_at >= ? AND created_at <= ? AND (? = 'all' OR device_type = ?) AND (? = 'all' OR COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), 'direto') = ?) AND (? = 'all' OR COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') = ?) AND (? = 'all' OR button_id = ?)";

const FAQ_COND =
  "created_at >= ? AND created_at <= ? AND (? = 'all' OR device_type = ?) AND (? = 'all' OR COALESCE(NULLIF(origin_channel, ''), 'direto') = ?) AND (? = 'all' OR COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') = ?)";

const WA_COND =
  "(is_whatsapp = 1 OR button_id LIKE '%whatsapp%' OR button_id IN ('especialidade-enxaqueca', 'especialidade-parkinson-movimento', 'agendar-curvelo') OR target_url LIKE '%wa.me%' OR target_url LIKE '%whatsapp.com%')";

export const PAINEL_SQL = {
  pvSummary: `SELECT COUNT(*) AS pageviews, COUNT(DISTINCT visitor_id) AS unique_visitors, AVG(duration_seconds) AS avg_duration, AVG(scroll_depth) AS avg_scroll, SUM(CASE WHEN scroll_25 = 1 OR scroll_depth >= 25 THEN 1 ELSE 0 END) AS s25, SUM(CASE WHEN scroll_50 = 1 OR scroll_depth >= 50 THEN 1 ELSE 0 END) AS s50, SUM(CASE WHEN scroll_75 = 1 OR scroll_depth >= 75 THEN 1 ELSE 0 END) AS s75, SUM(CASE WHEN scroll_100 = 1 OR scroll_depth >= 100 THEN 1 ELSE 0 END) AS s100 FROM analytics_pageviews WHERE ${PV_COND}`,
  ckSummary: `SELECT COUNT(*) AS clicks, SUM(CASE WHEN category = 'agendamento' THEN 1 ELSE 0 END) AS conversions, SUM(CASE WHEN ${WA_COND} THEN 1 ELSE 0 END) AS whatsapp_clicks, AVG(time_to_click_seconds) AS avg_ttc FROM analytics_clicks WHERE ${CK_COND}`,
  prevPv: `SELECT COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND}`,
  prevCk: `SELECT COUNT(*) AS clicks, SUM(CASE WHEN ${WA_COND} THEN 1 ELSE 0 END) AS whatsapp_clicks FROM analytics_clicks WHERE ${CK_COND}`,
  dailyPv: `SELECT substr(datetime(created_at, '-3 hours'), 1, 10) AS day, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY day`,
  dailyCk: `SELECT substr(datetime(created_at, '-3 hours'), 1, 10) AS day, COUNT(*) AS clicks, SUM(CASE WHEN ${WA_COND} THEN 1 ELSE 0 END) AS whatsapp_clicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY day`,
  linkRanking: `SELECT button_id AS buttonId, MAX(button_label) AS label, MAX(category) AS category, MAX(CASE WHEN ${WA_COND} THEN 1 ELSE 0 END) AS isWhatsapp, COUNT(*) AS clicks, ROUND(AVG(time_to_click_seconds), 1) AS avgTimeSec FROM analytics_clicks WHERE ${CK_COND} GROUP BY button_id ORDER BY clicks DESC LIMIT 30`,
  faqRanking: `SELECT faq_id AS faqId, MAX(question) AS question, COUNT(*) AS clicks FROM analytics_faq_clicks WHERE ${FAQ_COND} GROUP BY faq_id ORDER BY clicks DESC LIMIT 15`,
  devices: `SELECT device_type AS device, COUNT(*) AS count FROM analytics_pageviews WHERE ${PV_COND} GROUP BY device_type ORDER BY count DESC`,
  browsers: `SELECT browser, COUNT(*) AS count FROM analytics_pageviews WHERE ${PV_COND} GROUP BY browser ORDER BY count DESC LIMIT 6`,
  sourcesPv: `SELECT COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') AS origin, MAX(utm_medium) AS utmMedium, MAX(utm_campaign) AS utmCampaign, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY origin ORDER BY pageviews DESC LIMIT 12`,
  sourcesCk: `SELECT COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), 'direto') AS origin, COUNT(*) AS clicks, SUM(CASE WHEN ${WA_COND} THEN 1 ELSE 0 END) AS whatsappClicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY origin`,
  regionsPv: `SELECT COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') AS region, MAX(region_code) AS regionCode, MAX(COALESCE(NULLIF(country, ''), '-')) AS country, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY region ORDER BY pageviews DESC LIMIT 10`,
  regionsCk: `SELECT COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') AS region, COUNT(*) AS clicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY region`,
  citiesPv: `SELECT COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(region_code, ''), NULLIF(region, ''), '-') AS regionCode, COALESCE(NULLIF(country, ''), '-') AS country, COUNT(*) AS pageviews FROM analytics_pageviews WHERE ${PV_COND} GROUP BY city, regionCode, country ORDER BY pageviews DESC LIMIT 10`,
  citiesCk: `SELECT COALESCE(NULLIF(city, ''), 'Não informada') AS city, COUNT(*) AS clicks FROM analytics_clicks WHERE ${CK_COND} GROUP BY city`,
  vitals: `SELECT lcp_ms, inp_ms, cls_milli, ttfb_ms FROM analytics_pageviews WHERE ${PV_COND} AND (lcp_ms IS NOT NULL OR inp_ms IS NOT NULL OR cls_milli IS NOT NULL OR ttfb_ms IS NOT NULL) ORDER BY created_at DESC LIMIT 500`,
  recentClicks: `SELECT id, button_id AS buttonId, button_label AS label, category, CASE WHEN ${WA_COND} THEN 1 ELSE 0 END AS isWhatsapp, device_type AS device, COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), 'direto') AS source, COALESCE(NULLIF(region, ''), '-') AS region, COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(country, ''), '-') AS country, time_to_click_seconds AS timeToClickSec, created_at AS createdAt FROM analytics_clicks WHERE ${CK_COND} ORDER BY created_at DESC LIMIT 20`,
  optSources: "SELECT DISTINCT COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), NULLIF(referrer, ''), 'direto') AS source FROM analytics_pageviews ORDER BY source ASC LIMIT 30",
  optRegions: "SELECT DISTINCT COALESCE(NULLIF(region, ''), NULLIF(city, ''), 'Não informada') AS region FROM analytics_pageviews ORDER BY region ASC LIMIT 30",
  optButtons: 'SELECT DISTINCT button_id AS buttonId, MAX(button_label) AS label FROM analytics_clicks GROUP BY button_id ORDER BY label ASC LIMIT 30',
  exportRows: `SELECT created_at AS createdAt, button_id AS buttonId, button_label AS label, category, is_whatsapp AS isWhatsapp, device_type AS device, COALESCE(NULLIF(origin_channel, ''), NULLIF(utm_source, ''), 'direto') AS source, COALESCE(NULLIF(region, ''), '-') AS region, COALESCE(NULLIF(city, ''), 'Não informada') AS city, COALESCE(NULLIF(country, ''), '-') AS country, time_to_click_seconds AS timeToClickSec FROM analytics_clicks WHERE ${CK_COND} ORDER BY created_at DESC LIMIT 2000`
};
