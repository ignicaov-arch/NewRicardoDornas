import { CONSENT_STORAGE_KEY, parseConsentState } from '../domain/lgpdConsent';

const VISITOR_KEY = 'rd_anon_visitor_v1';
const SESSION_KEY = 'rd_visit_session_v1';
const COLLECT_URL = '/api/analytics/collect';

let currentIds: { visitorId: string; sessionId: string } | null = null;

function makeRandomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function resolveAnalyticsIds(): { visitorId: string; sessionId: string } {
  const consent = parseConsentState(localStorage.getItem(CONSENT_STORAGE_KEY));
  if (consent?.analytics) {
    let visitorId = currentIds?.visitorId || localStorage.getItem(VISITOR_KEY) || '';
    if (!visitorId) visitorId = makeRandomId();
    localStorage.setItem(VISITOR_KEY, visitorId);
    let sessionId = currentIds?.sessionId || sessionStorage.getItem(SESSION_KEY) || '';
    if (!sessionId) sessionId = makeRandomId();
    sessionStorage.setItem(SESSION_KEY, sessionId);
    currentIds = { visitorId, sessionId };
    return currentIds;
  }
  if (!currentIds) {
    currentIds = { visitorId: makeRandomId(), sessionId: makeRandomId() };
  }
  return currentIds;
}

export function postTelemetry(payload: Record<string, unknown>, useBeacon = false): void {
  const body = JSON.stringify(payload);
  if (useBeacon && typeof navigator.sendBeacon === 'function') {
    if (navigator.sendBeacon(COLLECT_URL, new Blob([body], { type: 'application/json' }))) return;
  }
  void fetch(COLLECT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true
  }).catch(() => undefined);
}

export interface WebVitalsTracker {
  read: () => { lcpMs?: number; clsMilli: number; inpMs?: number; ttfbMs?: number };
}

export function createWebVitalsTracker(): WebVitalsTracker {
  let lcpMs: number | undefined;
  let clsSum = 0;
  let inpMs = 0;
  let ttfbMs: number | undefined;

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries[0] && navEntries[0].responseStart > 0) {
      ttfbMs = Math.round(navEntries[0].responseStart);
    }
  } catch (err) {
    void err;
  }
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      new PerformanceObserver((list) => {
        const last = list.getEntries().at(-1);
        if (last) lcpMs = Math.round(last.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<PerformanceEntry & { value?: number; hadRecentInput?: boolean }>) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') clsSum += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > inpMs) inpMs = Math.round(entry.duration);
        }
      }).observe({ type: 'event', buffered: true });
    } catch (err) {
      void err;
    }
  }

  return {
    read: () => ({
      lcpMs,
      clsMilli: Math.round(clsSum * 1000),
      inpMs: inpMs > 0 ? inpMs : undefined,
      ttfbMs
    })
  };
}
