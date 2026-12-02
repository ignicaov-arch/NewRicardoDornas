import { resolveDateBounds } from './painelDateRange.js';
import { PAINEL_SQL } from './painelQueries.js';

function calcDeltaPercent(curr, prev) {
  if (!prev) return curr > 0 ? 100 : 0;
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

function p75FromSorted(values) {
  if (!values.length) return null;
  const idx = Math.min(values.length - 1, Math.floor((values.length - 1) * 0.75));
  return values[idx];
}

function pvBindArgs(filters, startIso, endIso) {
  const dev = filters.device || 'all';
  const src = filters.source || 'all';
  const btn = filters.buttonId || 'all';
  return [startIso, endIso, dev, dev, src, src, btn, btn, startIso, endIso];
}

function ckBindArgs(filters, startIso, endIso) {
  const dev = filters.device || 'all';
  const src = filters.source || 'all';
  const btn = filters.buttonId || 'all';
  return [startIso, endIso, dev, dev, src, src, btn, btn];
}

export async function queryPainelMetrics(db, filters) {
  const bounds = resolveDateBounds(filters);
  const currPv = pvBindArgs(filters, bounds.startIso, bounds.endIso);
  const prevPvArgs = pvBindArgs(filters, bounds.prevStartIso, bounds.prevEndIso);
  const currCk = ckBindArgs(filters, bounds.startIso, bounds.endIso);
  const prevCkArgs = ckBindArgs(filters, bounds.prevStartIso, bounds.prevEndIso);

  const [pvSummary, ckSummary, prevPv, prevCk, dailyPv, dailyCk, linksRes, devicesRes, browsersRes, sourcesRes, ckBySrcRes, citiesRes, vitalsRes, recentRes, optSources, optButtons] = await Promise.all([
    db.prepare(PAINEL_SQL.pvSummary).bind(...currPv).first(),
    db.prepare(PAINEL_SQL.ckSummary).bind(...currCk).first(),
    db.prepare(PAINEL_SQL.prevPv).bind(...prevPvArgs).first(),
    db.prepare(PAINEL_SQL.prevCk).bind(...prevCkArgs).first(),
    db.prepare(PAINEL_SQL.dailyPv).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.dailyCk).bind(...currCk).all(),
    db.prepare(PAINEL_SQL.linkRanking).bind(...currCk).all(),
    db.prepare(PAINEL_SQL.devices).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.browsers).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.sources).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.clicksBySource).bind(...currCk).all(),
    db.prepare(PAINEL_SQL.cities).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.vitals).bind(...currPv).all(),
    db.prepare(PAINEL_SQL.recentClicks).bind(...currCk).all(),
    db.prepare(PAINEL_SQL.optSources).all(),
    db.prepare(PAINEL_SQL.optButtons).all()
  ]);

  const pageviews = Number(pvSummary?.pageviews || 0);
  const clicks = Number(ckSummary?.clicks || 0);
  const conversions = Number(ckSummary?.conversions || 0);
  const ctrPercent = pageviews > 0 ? Number(((clicks / pageviews) * 100).toFixed(1)) : 0;

  const pvByDay = new Map((dailyPv.results || []).map((r) => [r.day, Number(r.pageviews || 0)]));
  const ckByDay = new Map((dailyCk.results || []).map((r) => [r.day, Number(r.clicks || 0)]));
  const ckSourceMap = new Map((ckBySrcRes.results || []).map((r) => [r.source, Number(r.clicks || 0)]));
  const vitalRows = vitalsRes.results || [];
  const sortNums = (k) => vitalRows.map((r) => r[k]).filter((v) => typeof v === 'number').sort((a, b) => a - b);

  return {
    period: { from: bounds.fromDate, to: bounds.toDate, days: bounds.dayKeys.length },
    kpis: {
      pageviews,
      uniqueVisitors: Number(pvSummary?.unique_visitors || 0),
      clicks,
      ctrPercent,
      conversions,
      conversionSharePercent: clicks > 0 ? Number(((conversions / clicks) * 100).toFixed(1)) : 0,
      avgDurationSeconds: Math.round(Number(pvSummary?.avg_duration || 0)),
      avgScrollDepth: Math.round(Number(pvSummary?.avg_scroll || 0)),
      avgTimeToClickSeconds: Number(Number(ckSummary?.avg_ttc || 0).toFixed(1)),
      deltas: {
        pageviews: calcDeltaPercent(pageviews, Number(prevPv?.pageviews || 0)),
        clicks: calcDeltaPercent(clicks, Number(prevCk?.clicks || 0)),
        conversions: calcDeltaPercent(conversions, Number(prevCk?.conversions || 0))
      }
    },
    dailySeries: bounds.dayKeys.map((day) => ({ day, pageviews: pvByDay.get(day) || 0, clicks: ckByDay.get(day) || 0 })),
    linkRanking: (linksRes.results || []).map((r) => ({ ...r, clicks: Number(r.clicks || 0), sharePercent: clicks > 0 ? Number(((Number(r.clicks || 0) / clicks) * 100).toFixed(1)) : 0 })),
    devices: devicesRes.results || [],
    browsers: browsersRes.results || [],
    sources: (sourcesRes.results || []).map((s) => {
      const pv = Number(s.pageviews || 0);
      const ck = ckSourceMap.get(s.source) || 0;
      return { source: s.source, pageviews: pv, clicks: ck, ctrPercent: pv > 0 ? Number(((ck / pv) * 100).toFixed(1)) : 0 };
    }),
    cities: citiesRes.results || [],
    webVitals: {
      sampleCount: vitalRows.length,
      lcpMs: p75FromSorted(sortNums('lcp_ms')),
      inpMs: p75FromSorted(sortNums('inp_ms')),
      clsMilli: p75FromSorted(sortNums('cls_milli')),
      ttfbMs: p75FromSorted(sortNums('ttfb_ms'))
    },
    recentClicks: recentRes.results || [],
    filterOptions: {
      sources: (optSources.results || []).map((r) => r.source).filter(Boolean),
      buttons: optButtons.results || []
    }
  };
}

export async function queryPainelExportRows(db, filters) {
  const bounds = resolveDateBounds(filters);
  const currCk = ckBindArgs(filters, bounds.startIso, bounds.endIso);
  const res = await db.prepare(PAINEL_SQL.exportRows).bind(...currCk).all();
  return res.results || [];
}
