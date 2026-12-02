import { FAQ_CATALOG, TRACKABLE_LINK_CATALOG } from './catalog';
import type {
  PainelFaqMetric,
  PainelFilters,
  PainelLinkMetric,
  PainelScrollFunnel,
  PainelScrollStep
} from './types';

export * from './metricsFormatters';

export const DEFAULT_PAINEL_FILTERS: PainelFilters = {
  range: '30d',
  device: 'all',
  source: 'all',
  region: 'all',
  buttonId: 'all'
};

export function createDefaultFilters(): PainelFilters {
  return { ...DEFAULT_PAINEL_FILTERS };
}

export function hasActiveFilters(filters: PainelFilters): boolean {
  return (
    filters.range !== '30d' ||
    filters.device !== 'all' ||
    filters.source !== 'all' ||
    filters.region !== 'all' ||
    filters.buttonId !== 'all'
  );
}

export function buildMetricsQueryString(filters: PainelFilters): string {
  const params = new URLSearchParams();
  params.set('range', filters.range);
  if (filters.range === 'custom' && filters.from && filters.to) {
    params.set('from', filters.from);
    params.set('to', filters.to);
  }
  params.set('device', filters.device);
  params.set('source', filters.source || 'all');
  if (filters.region && filters.region !== 'all') {
    params.set('region', filters.region);
  }
  params.set('buttonId', filters.buttonId || 'all');
  return params.toString();
}

export function mergeLinkCatalogWithRanking(ranking: PainelLinkMetric[]): PainelLinkMetric[] {
  const byId = new Map<string, PainelLinkMetric>();
  for (const row of ranking) byId.set(row.buttonId, row);
  const merged: PainelLinkMetric[] = ranking.map((row) => ({ ...row }));
  for (const item of TRACKABLE_LINK_CATALOG) {
    if (!byId.has(item.buttonId)) {
      merged.push({
        buttonId: item.buttonId,
        label: item.label,
        category: item.category,
        isWhatsapp: item.isWhatsapp,
        clicks: 0,
        sharePercent: 0,
        avgTimeSec: 0
      });
    }
  }
  return merged.sort((a, b) => b.clicks - a.clicks || a.label.localeCompare(b.label, 'pt-BR'));
}

export function mergeFaqCatalogWithRanking(
  ranking: Array<{ faqId: string; question: string; clicks: number }>
): PainelFaqMetric[] {
  const total = ranking.reduce((acc, item) => acc + item.clicks, 0);
  const byQuestion = new Map<string, { faqId: string; question: string; clicks: number }>();
  for (const row of ranking) byQuestion.set(row.question, row);
  const list: PainelFaqMetric[] = ranking.map((row) => ({
    ...row,
    sharePercent: total > 0 ? Math.round((row.clicks / total) * 1000) / 10 : 0
  }));
  for (const item of FAQ_CATALOG) {
    if (!byQuestion.has(item.question)) {
      list.push({ faqId: item.faqId, question: item.question, clicks: 0, sharePercent: 0 });
    }
  }
  return list.sort((a, b) => b.clicks - a.clicks || a.faqId.localeCompare(b.faqId));
}

export function computeScrollFunnelSteps(funnel: PainelScrollFunnel): PainelScrollStep[] {
  const base = Math.max(funnel.totalSessions, funnel.s25, 0);
  const pct = (count: number) => (base > 0 ? Math.round((count / base) * 1000) / 10 : 0);
  return [
    { depth: 25, label: 'Rolaram até 25%', sessions: funnel.s25, percent: pct(funnel.s25) },
    { depth: 50, label: 'Rolaram até 50%', sessions: funnel.s50, percent: pct(funnel.s50) },
    { depth: 75, label: 'Rolaram até 75%', sessions: funnel.s75, percent: pct(funnel.s75) },
    { depth: 100, label: 'Chegaram a 100%', sessions: funnel.s100, percent: pct(funnel.s100) }
  ];
}
