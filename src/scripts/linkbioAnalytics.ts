import {
  createWebVitalsTracker,
  postTelemetry,
  resolveAnalyticsIds
} from './linkbioAnalyticsVitals';

const HEARTBEAT_INTERVAL_MS = 5000;

let started = false;
let maxScrollPct = 0;
let lastMilestoneSent = 0;
let lastVitalsSig = '';
const startMs = Date.now();

function readAttributionParams() {
  const qs = new URLSearchParams(window.location.search);
  const adClickTag = qs.has('gclid') ? 'gclid' : qs.has('fbclid') ? 'fbclid' : qs.has('ttclid') ? 'ttclid' : '';
  return {
    utmSource: (qs.get('utm_source') || qs.get('src') || qs.get('ref') || '').slice(0, 80),
    utmMedium: (qs.get('utm_medium') || '').slice(0, 80),
    utmCampaign: (qs.get('utm_campaign') || '').slice(0, 120),
    utmContent: (qs.get('utm_content') || '').slice(0, 120),
    adClickTag
  };
}

function computeScrollDepth(): number {
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  if (window.scrollY + window.innerHeight >= doc.scrollHeight - 24) return 100;
  return Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
}

function buildScrollFlags(pct: number) {
  return { scroll25: pct >= 25, scroll50: pct >= 50, scroll75: pct >= 75, scroll100: pct >= 100 };
}

function isWhatsappControl(el: Element, buttonId: string, href: string): boolean {
  if (el.getAttribute('data-track-whatsapp') === 'true') return true;
  const lowerHref = href.toLowerCase();
  const lowerId = buttonId.toLowerCase();
  return (
    lowerHref.includes('wa.me') ||
    lowerHref.includes('whatsapp.com') ||
    lowerId.includes('whatsapp') ||
    lowerId.includes('enxaqueca') ||
    lowerId.includes('parkinson') ||
    lowerId.includes('curvelo')
  );
}

function startLinkBioAnalytics(): void {
  if (started) return;
  started = true;
  const { visitorId, sessionId } = resolveAnalyticsIds();
  const attribution = readAttributionParams();
  const path = window.location.pathname || '/';
  const vitals = createWebVitalsTracker();

  maxScrollPct = computeScrollDepth();
  lastMilestoneSent = maxScrollPct >= 100 ? 100 : maxScrollPct >= 75 ? 75 : maxScrollPct >= 50 ? 50 : maxScrollPct >= 25 ? 25 : 0;
  postTelemetry({
    type: 'pageview',
    sessionId,
    visitorId,
    path,
    referrer: document.referrer || '',
    ...attribution,
    durationSeconds: 0,
    scrollDepth: maxScrollPct,
    ...buildScrollFlags(maxScrollPct)
  });

  const sendHeartbeat = (useBeacon: boolean) => {
    const pct = computeScrollDepth();
    if (pct > maxScrollPct) maxScrollPct = pct;
    const durationSeconds = Math.max(1, Math.round((Date.now() - startMs) / 1000));
    postTelemetry(
      { type: 'heartbeat', sessionId, visitorId, path, durationSeconds, scrollDepth: maxScrollPct, ...buildScrollFlags(maxScrollPct) },
      useBeacon
    );
  };

  const sendVitalsIfUpdated = (useBeacon: boolean) => {
    const sample = vitals.read();
    if (sample.lcpMs === undefined && sample.ttfbMs === undefined && sample.inpMs === undefined) return;
    const sig = `${sample.lcpMs ?? ''}-${sample.clsMilli}-${sample.inpMs ?? ''}-${sample.ttfbMs ?? ''}`;
    if (sig === lastVitalsSig) return;
    lastVitalsSig = sig;
    postTelemetry({ type: 'vitals', sessionId, visitorId, path, ...sample }, useBeacon);
  };

  window.addEventListener(
    'scroll',
    () => {
      const pct = computeScrollDepth();
      if (pct > maxScrollPct) maxScrollPct = pct;
      const milestone = pct >= 100 ? 100 : pct >= 75 ? 75 : pct >= 50 ? 50 : pct >= 25 ? 25 : 0;
      if (milestone > lastMilestoneSent) {
        lastMilestoneSent = milestone;
        sendHeartbeat(false);
      }
    },
    { passive: true }
  );

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const control = target?.closest<HTMLElement>('[data-track-id]');
    if (!control) return;
    const buttonId = control.getAttribute('data-track-id') || '';
    if (!buttonId) return;
    const buttonLabel = control.getAttribute('data-track-label') || buttonId;
    const category = control.getAttribute('data-track-category') || 'outros';
    const targetUrl = control.getAttribute('href') || '#';
    postTelemetry(
      {
        type: 'click',
        sessionId,
        visitorId,
        path,
        referrer: document.referrer || '',
        ...attribution,
        buttonId,
        buttonLabel,
        category,
        targetUrl,
        isWhatsapp: isWhatsappControl(control, buttonId, targetUrl),
        timeToClickSeconds: Math.max(0, Math.round((Date.now() - startMs) / 1000))
      },
      true
    );
  });

  document.addEventListener(
    'toggle',
    (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open) return;
      const faqId = details.getAttribute('data-faq-id') || '';
      const faqQuestion = details.getAttribute('data-faq-question') || '';
      if (!faqId || !faqQuestion) return;
      postTelemetry({ type: 'faq', sessionId, visitorId, path, referrer: document.referrer || '', ...attribution, faqId, faqQuestion }, true);
    },
    true
  );

  const heartbeatTimer = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    sendHeartbeat(false);
    sendVitalsIfUpdated(false);
  }, HEARTBEAT_INTERVAL_MS);

  const flushSession = (stopTimer: boolean) => {
    if (stopTimer) clearInterval(heartbeatTimer);
    sendHeartbeat(true);
    sendVitalsIfUpdated(true);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSession(false);
  });
  window.addEventListener('pagehide', () => flushSession(true));
}

startLinkBioAnalytics();
window.addEventListener('rd:lgpd-consent', () => resolveAnalyticsIds());
