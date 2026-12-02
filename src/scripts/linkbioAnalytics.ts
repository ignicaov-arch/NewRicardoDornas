import { CONSENT_STORAGE_KEY, parseConsentState } from '../domain/lgpdConsent';

const VISITOR_KEY = 'rd_anon_visitor_v1';
const SESSION_KEY = 'rd_visit_session_v1';
const COLLECT_URL = '/api/analytics/collect';

let started = false;
let maxScrollPct = 0;
let lcpMs: number | undefined;
let clsSum = 0;
let inpMs = 0;
let ttfbMs: number | undefined;
const startMs = Date.now();

function makeRandomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function getIds(): { visitorId: string; sessionId: string } {
  let visitorId = localStorage.getItem(VISITOR_KEY) || '';
  if (!visitorId) {
    visitorId = makeRandomId();
    localStorage.setItem(VISITOR_KEY, visitorId);
  }
  let sessionId = sessionStorage.getItem(SESSION_KEY) || '';
  if (!sessionId) {
    sessionId = makeRandomId();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return { visitorId, sessionId };
}

function postTelemetry(payload: Record<string, unknown>, useBeacon = false): void {
  const body = JSON.stringify(payload);
  if (useBeacon && typeof navigator.sendBeacon === 'function') {
    const ok = navigator.sendBeacon(COLLECT_URL, new Blob([body], { type: 'application/json' }));
    if (ok) return;
  }
  void fetch(COLLECT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true
  }).catch(() => undefined);
}

function readUtmParams() {
  const qs = new URLSearchParams(window.location.search);
  return {
    utmSource: (qs.get('utm_source') || '').slice(0, 80),
    utmMedium: (qs.get('utm_medium') || '').slice(0, 80),
    utmCampaign: (qs.get('utm_campaign') || '').slice(0, 120)
  };
}

function observeWebVitals(): void {
  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries[0] && navEntries[0].responseStart > 0) {
      ttfbMs = Math.round(navEntries[0].responseStart);
    }
  } catch (err) {
    void err;
  }
  if (typeof PerformanceObserver === 'undefined') return;
  try {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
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

function computeScrollDepth(): number {
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  return Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
}

function startLinkBioAnalytics(): void {
  if (started) return;
  started = true;
  const { visitorId, sessionId } = getIds();
  const utm = readUtmParams();
  const path = window.location.pathname || '/';

  maxScrollPct = computeScrollDepth();
  observeWebVitals();
  postTelemetry({
    type: 'pageview',
    sessionId,
    visitorId,
    path,
    referrer: document.referrer || '',
    ...utm,
    durationSeconds: 0,
    scrollDepth: maxScrollPct
  });

  window.addEventListener(
    'scroll',
    () => {
      const pct = computeScrollDepth();
      if (pct > maxScrollPct) maxScrollPct = pct;
    },
    { passive: true }
  );

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const anchor = target?.closest<HTMLAnchorElement>('[data-track-id]');
    if (!anchor) return;
    const buttonId = anchor.getAttribute('data-track-id') || '';
    const buttonLabel = anchor.getAttribute('data-track-label') || buttonId;
    const category = anchor.getAttribute('data-track-category') || 'outros';
    if (!buttonId) return;
    postTelemetry(
      {
        type: 'click',
        sessionId,
        visitorId,
        path,
        ...utm,
        buttonId,
        buttonLabel,
        category,
        targetUrl: anchor.getAttribute('href') || '#',
        timeToClickSeconds: Math.max(0, Math.round((Date.now() - startMs) / 1000))
      },
      true
    );
  });

  const flushSession = () => {
    const durationSeconds = Math.max(1, Math.round((Date.now() - startMs) / 1000));
    postTelemetry({ type: 'heartbeat', sessionId, visitorId, path, durationSeconds, scrollDepth: maxScrollPct }, true);
    postTelemetry(
      {
        type: 'vitals',
        sessionId,
        visitorId,
        path,
        lcpMs,
        clsMilli: Math.round(clsSum * 1000),
        inpMs: inpMs > 0 ? inpMs : undefined,
        ttfbMs
      },
      true
    );
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSession();
  });
  window.addEventListener('pagehide', flushSession);
}

const consent = parseConsentState(localStorage.getItem(CONSENT_STORAGE_KEY));
if (consent?.analytics) {
  startLinkBioAnalytics();
}
window.addEventListener('rd:lgpd-consent', (event) => {
  const detail = (event as CustomEvent<{ analytics?: boolean }>).detail;
  if (detail?.analytics) startLinkBioAnalytics();
});
