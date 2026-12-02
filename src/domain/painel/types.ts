export type PainelRange = 'today' | '7d' | '30d' | '90d' | 'custom';
export type PainelDeviceFilter = 'all' | 'mobile' | 'desktop' | 'tablet';

export interface PainelFilters {
  range: PainelRange;
  from?: string;
  to?: string;
  device: PainelDeviceFilter;
  source: string;
  region: string;
  buttonId: string;
}

export interface PainelScrollFunnel {
  totalSessions: number;
  s25: number;
  s50: number;
  s75: number;
  s100: number;
}

export interface PainelScrollStep {
  depth: 25 | 50 | 75 | 100;
  label: string;
  sessions: number;
  percent: number;
}

export interface PainelDailyPoint {
  day: string;
  pageviews: number;
  clicks: number;
  whatsappClicks: number;
}

export interface PainelLinkMetric {
  buttonId: string;
  label: string;
  category: string;
  isWhatsapp: boolean;
  clicks: number;
  sharePercent: number;
  avgTimeSec: number;
}

export interface PainelFaqMetric {
  faqId: string;
  question: string;
  clicks: number;
  sharePercent: number;
}

export interface PainelOriginMetric {
  origin: string;
  utmMedium: string;
  utmCampaign: string;
  pageviews: number;
  clicks: number;
  whatsappClicks: number;
  ctrPercent: number;
}

export interface PainelRegionMetric {
  region: string;
  regionCode: string;
  country: string;
  pageviews: number;
  clicks: number;
}

export interface PainelCityMetric {
  city: string;
  regionCode: string;
  country: string;
  pageviews: number;
  clicks: number;
}

export interface PainelRecentClick {
  id: number;
  buttonId: string;
  label: string;
  category: string;
  isWhatsapp: number | boolean;
  device: string;
  source: string;
  region: string;
  city: string;
  country: string;
  timeToClickSec: number;
  createdAt: string;
}

export interface ReviewsHealthSnapshot {
  verified: boolean;
  rating: number | null;
  userRatingCount: number;
  updatedAt: string | null;
}

export interface PainelMetricsResponse {
  period: { from: string; to: string; days: number };
  kpis: {
    pageviews: number;
    uniqueVisitors: number;
    clicks: number;
    ctrPercent: number;
    whatsappClicks: number;
    whatsappSharePercent: number;
    conversions: number;
    faqClicks: number;
    avgDurationSeconds: number;
    avgScrollDepth: number;
    avgTimeToClickSeconds: number;
    deltas: { pageviews: number; clicks: number; whatsapp: number };
  };
  scrollFunnel: PainelScrollFunnel;
  dailySeries: PainelDailyPoint[];
  linkRanking: PainelLinkMetric[];
  faqRanking: Array<{ faqId: string; question: string; clicks: number }>;
  devices: Array<{ device: string; count: number }>;
  browsers: Array<{ browser: string; count: number }>;
  origins: PainelOriginMetric[];
  regions: PainelRegionMetric[];
  cities: PainelCityMetric[];
  webVitals: {
    sampleCount: number;
    lcpMs: number | null;
    inpMs: number | null;
    clsMilli: number | null;
    ttfbMs: number | null;
  };
  recentClicks: PainelRecentClick[];
  filterOptions: {
    sources: string[];
    regions: string[];
    buttons: Array<{ buttonId: string; label: string }>;
  };
}
