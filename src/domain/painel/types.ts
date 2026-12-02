export type PainelRange = 'today' | '7d' | '30d' | '90d' | 'custom';
export type PainelDeviceFilter = 'all' | 'mobile' | 'desktop' | 'tablet';

export interface PainelFilters {
  range: PainelRange;
  from: string;
  to: string;
  device: PainelDeviceFilter;
  source: string;
  buttonId: string;
}

export interface DailySeriesPoint {
  day: string;
  pageviews: number;
  clicks: number;
}

export interface LinkRankingItem {
  buttonId: string;
  label: string;
  category: string;
  clicks: number;
  sharePercent: number;
  avgTimeSec: number;
}

export interface BreakdownCount {
  count: number;
  device?: string;
  browser?: string;
  city?: string;
  country?: string;
}

export interface SourceBreakdownItem {
  source: string;
  pageviews: number;
  clicks: number;
  ctrPercent: number;
}

export interface RecentClickItem {
  id: number;
  buttonId: string;
  label: string;
  category: string;
  device: string;
  source: string;
  city: string;
  country: string;
  timeToClickSec: number;
  createdAt: string;
}

export interface WebVitalsSummary {
  sampleCount: number;
  lcpMs: number | null;
  inpMs: number | null;
  clsMilli: number | null;
  ttfbMs: number | null;
}

export interface PainelMetricsResponse {
  period: { from: string; to: string; days: number };
  kpis: {
    pageviews: number;
    uniqueVisitors: number;
    clicks: number;
    ctrPercent: number;
    conversions: number;
    conversionSharePercent: number;
    avgDurationSeconds: number;
    avgScrollDepth: number;
    avgTimeToClickSeconds: number;
    deltas: {
      pageviews: number;
      clicks: number;
      conversions: number;
    };
  };
  dailySeries: DailySeriesPoint[];
  linkRanking: LinkRankingItem[];
  devices: Array<{ device: string; count: number }>;
  browsers: Array<{ browser: string; count: number }>;
  sources: SourceBreakdownItem[];
  cities: Array<{ city: string; country: string; count: number }>;
  webVitals: WebVitalsSummary;
  recentClicks: RecentClickItem[];
  filterOptions: {
    sources: string[];
    buttons: Array<{ buttonId: string; label: string }>;
  };
}

export interface ReviewsHealthSnapshot {
  verified: boolean;
  rating: number | null;
  userRatingCount: number;
  updatedAt: string | null;
}
