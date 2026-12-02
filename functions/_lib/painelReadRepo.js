import { resolveDateBounds } from './painelDateRange.js';
import { PAINEL_SQL } from './painelQueries.js';

const calcDelta = (curr, prev) => (!prev ? (curr > 0 ? 100 : 0) : Number((((curr - prev) / prev) * 100).toFixed(1)));
const p75 = (vals) => (vals.length ? vals[Math.min(vals.length - 1, Math.floor((vals.length - 1) * 0.75))] : null);

function pvArgs(f, s, e) {
  const d = f.device || 'all', o = f.source || 'all', r = f.region || 'all', b = f.buttonId || 'all';
  return [s, e, d, d, o, o, r, r, b, b, s, e];
}
function ckArgs(f, s, e) {
  const d = f.device || 'all', o = f.source || 'all', r = f.region || 'all', b = f.buttonId || 'all';
  return [s, e, d, d, o, o, r, r, b, b];
}
function faqArgs(f, s, e) {
  const d = f.device || 'all', o = f.source || 'all', r = f.region || 'all';
  return [s, e, d, d, o, o, r, r];
}

const WA_BUTTON_IDS = new Set(['especialidade-enxaqueca', 'especialidade-parkinson-movimento', 'agendar-curvelo']);
const isWhatsappButton = (row) => Boolean(row.isWhatsapp) || /whatsapp/i.test(String(row.buttonId)) || WA_BUTTON_IDS.has(String(row.buttonId));

export async function queryPainelMetrics(db, filters) {
  const b = resolveDateBounds(filters);
  const cPv = pvArgs(filters, b.startIso, b.endIso), pPv = pvArgs(filters, b.prevStartIso, b.prevEndIso);
  const cCk = ckArgs(filters, b.startIso, b.endIso), pCk = ckArgs(filters, b.prevStartIso, b.prevEndIso);
  const cFaq = faqArgs(filters, b.startIso, b.endIso);

  const [pvS, ckS, prevPv, prevCk, dPv, dCk, links, faqs, devs, brws, srcPv, srcCk, regPv, regCk, ctyPv, ctyCk, vitals, recent, optSrc, optReg, optBtn] = await Promise.all([
    db.prepare(PAINEL_SQL.pvSummary).bind(...cPv).first(),
    db.prepare(PAINEL_SQL.ckSummary).bind(...cCk).first(),
    db.prepare(PAINEL_SQL.prevPv).bind(...pPv).first(),
    db.prepare(PAINEL_SQL.prevCk).bind(...pCk).first(),
    db.prepare(PAINEL_SQL.dailyPv).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.dailyCk).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.linkRanking).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.faqRanking).bind(...cFaq).all(),
    db.prepare(PAINEL_SQL.devices).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.browsers).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.sourcesPv).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.sourcesCk).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.regionsPv).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.regionsCk).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.citiesPv).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.citiesCk).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.vitals).bind(...cPv).all(),
    db.prepare(PAINEL_SQL.recentClicks).bind(...cCk).all(),
    db.prepare(PAINEL_SQL.optSources).all(),
    db.prepare(PAINEL_SQL.optRegions).all(),
    db.prepare(PAINEL_SQL.optButtons).all()
  ]);

  const pageviews = Number(pvS?.pageviews || 0), clicks = Number(ckS?.clicks || 0), whatsappClicks = Number(ckS?.whatsapp_clicks || 0);
  const faqList = (faqs.results || []).map((r) => ({ faqId: r.faqId, question: r.question, clicks: Number(r.clicks || 0) }));
  const faqClicks = faqList.reduce((acc, f) => acc + f.clicks, 0);

  const pvDayMap = new Map((dPv.results || []).map((r) => [r.day, Number(r.pageviews || 0)]));
  const ckDayMap = new Map((dCk.results || []).map((r) => [r.day, { clicks: Number(r.clicks || 0), wpp: Number(r.whatsapp_clicks || 0) }]));
  const srcCkMap = new Map((srcCk.results || []).map((r) => [r.origin, { clicks: Number(r.clicks || 0), wpp: Number(r.whatsappClicks || 0) }]));
  const regCkMap = new Map((regCk.results || []).map((r) => [r.region, Number(r.clicks || 0)]));
  const ctyCkMap = new Map((ctyCk.results || []).map((r) => [r.city, Number(r.clicks || 0)]));
  const vRows = vitals.results || [];
  const sortNums = (k) => vRows.map((r) => r[k]).filter((v) => typeof v === 'number').sort((a, z) => a - z);

  return {
    period: { from: b.fromDate, to: b.toDate, days: b.dayKeys.length },
    kpis: {
      pageviews,
      uniqueVisitors: Number(pvS?.unique_visitors || 0),
      clicks,
      ctrPercent: pageviews > 0 ? Number(((clicks / pageviews) * 100).toFixed(1)) : 0,
      whatsappClicks,
      whatsappSharePercent: clicks > 0 ? Number(((whatsappClicks / clicks) * 100).toFixed(1)) : 0,
      conversions: Number(ckS?.conversions || 0),
      faqClicks,
      avgDurationSeconds: Math.round(Number(pvS?.avg_duration || 0)),
      avgScrollDepth: Math.round(Number(pvS?.avg_scroll || 0)),
      avgTimeToClickSeconds: Number(Number(ckS?.avg_ttc || 0).toFixed(1)),
      deltas: {
        pageviews: calcDelta(pageviews, Number(prevPv?.pageviews || 0)),
        clicks: calcDelta(clicks, Number(prevCk?.clicks || 0)),
        whatsapp: calcDelta(whatsappClicks, Number(prevCk?.whatsapp_clicks || 0))
      }
    },
    scrollFunnel: {
      totalSessions: pageviews,
      s25: Number(pvS?.s25 || 0),
      s50: Number(pvS?.s50 || 0),
      s75: Number(pvS?.s75 || 0),
      s100: Number(pvS?.s100 || 0)
    },
    dailySeries: b.dayKeys.map((day) => ({
      day,
      pageviews: pvDayMap.get(day) || 0,
      clicks: ckDayMap.get(day)?.clicks || 0,
      whatsappClicks: ckDayMap.get(day)?.wpp || 0
    })),
    linkRanking: (links.results || []).map((r) => ({
      buttonId: r.buttonId, label: r.label, category: r.category,
      isWhatsapp: isWhatsappButton(r),
      clicks: Number(r.clicks || 0),
      sharePercent: clicks > 0 ? Number(((Number(r.clicks || 0) / clicks) * 100).toFixed(1)) : 0,
      avgTimeSec: Number(r.avgTimeSec || 0)
    })),
    faqRanking: faqList,
    devices: devs.results || [],
    browsers: brws.results || [],
    origins: (srcPv.results || []).map((s) => {
      const pv = Number(s.pageviews || 0), ck = srcCkMap.get(s.origin)?.clicks || 0, wpp = srcCkMap.get(s.origin)?.wpp || 0;
      return { origin: s.origin, utmMedium: s.utmMedium || '', utmCampaign: s.utmCampaign || '', pageviews: pv, clicks: ck, whatsappClicks: wpp, ctrPercent: pv > 0 ? Number(((ck / pv) * 100).toFixed(1)) : 0 };
    }),
    regions: (regPv.results || []).map((r) => ({
      region: r.region, regionCode: r.regionCode || '', country: r.country || '-',
      pageviews: Number(r.pageviews || 0), clicks: regCkMap.get(r.region) || 0
    })),
    cities: (ctyPv.results || []).map((c) => ({
      city: c.city, regionCode: c.regionCode || '-', country: c.country || '-',
      pageviews: Number(c.pageviews || 0), clicks: ctyCkMap.get(c.city) || 0
    })),
    webVitals: { sampleCount: vRows.length, lcpMs: p75(sortNums('lcp_ms')), inpMs: p75(sortNums('inp_ms')), clsMilli: p75(sortNums('cls_milli')), ttfbMs: p75(sortNums('ttfb_ms')) },
    recentClicks: (recent.results || []).map((r) => ({ ...r, isWhatsapp: isWhatsappButton(r) })),
    filterOptions: {
      sources: (optSrc.results || []).map((r) => r.source).filter(Boolean),
      regions: (optReg.results || []).map((r) => r.region).filter(Boolean),
      buttons: optBtn.results || []
    }
  };
}

export async function queryPainelExportRows(db, filters) {
  const b = resolveDateBounds(filters);
  const res = await db.prepare(PAINEL_SQL.exportRows).bind(...ckArgs(filters, b.startIso, b.endIso)).all();
  return res.results || [];
}
