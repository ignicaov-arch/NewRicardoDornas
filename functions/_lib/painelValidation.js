import { z } from 'zod';

function isRealCalendarDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

export const AuthBodySchema = z
  .object({
    token: z.string().trim().min(1, 'Informe o token de acesso.').max(128)
  })
  .strict();

export const CollectEventSchema = z
  .object({
    type: z.enum(['pageview', 'heartbeat', 'click', 'faq', 'vitals']),
    sessionId: z.string().trim().min(8).max(80).regex(/^[A-Za-z0-9_-]+$/),
    visitorId: z.string().trim().min(8).max(80).regex(/^[A-Za-z0-9_-]+$/),
    path: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine((v) => v.startsWith('/') && !v.startsWith('//')),
    referrer: z.string().trim().max(300).optional().default(''),
    utmSource: z.string().trim().max(80).optional().default(''),
    utmMedium: z.string().trim().max(80).optional().default(''),
    utmCampaign: z.string().trim().max(120).optional().default(''),
    utmContent: z.string().trim().max(120).optional().default(''),
    adClickTag: z.enum(['', 'gclid', 'fbclid', 'ttclid']).optional().default(''),
    durationSeconds: z.number().int().min(0).max(86400).optional(),
    scrollDepth: z.number().int().min(0).max(100).optional(),
    scroll25: z.boolean().optional(),
    scroll50: z.boolean().optional(),
    scroll75: z.boolean().optional(),
    scroll100: z.boolean().optional(),
    lcpMs: z.number().int().min(0).max(60000).optional(),
    clsMilli: z.number().int().min(0).max(10000).optional(),
    inpMs: z.number().int().min(0).max(60000).optional(),
    ttfbMs: z.number().int().min(0).max(60000).optional(),
    buttonId: z.string().trim().min(1).max(80).optional(),
    buttonLabel: z.string().trim().min(1).max(120).optional(),
    category: z
      .enum(['agendamento', 'localizacao', 'prova_social', 'conteudo', 'especialidade', 'faq', 'outros'])
      .optional(),
    targetUrl: z.string().trim().max(300).optional(),
    isWhatsapp: z.boolean().optional(),
    timeToClickSeconds: z.number().int().min(0).max(86400).optional(),
    faqId: z.string().trim().min(1).max(80).optional(),
    faqQuestion: z.string().trim().min(1).max(200).optional()
  })
  .strict();

export const MetricsFilterSchema = z
  .object({
    range: z.enum(['today', '7d', '30d', '90d', 'custom']).default('30d'),
    from: z.string().refine(isRealCalendarDate, 'Data inicial inválida.').optional(),
    to: z.string().refine(isRealCalendarDate, 'Data final inválida.').optional(),
    device: z.enum(['all', 'mobile', 'desktop', 'tablet']).default('all'),
    source: z.string().trim().min(1).max(80).default('all'),
    region: z.string().trim().min(1).max(80).default('all'),
    buttonId: z.string().trim().min(1).max(80).default('all')
  })
  .strict();

export function parseMetricsFilterParams(searchParams) {
  const raw = {
    range: searchParams.get('range') || '30d',
    device: searchParams.get('device') || 'all',
    source: searchParams.get('source') || 'all',
    region: searchParams.get('region') || 'all',
    buttonId: searchParams.get('buttonId') || 'all'
  };
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  if (from) raw.from = from;
  if (to) raw.to = to;
  return MetricsFilterSchema.safeParse(raw);
}

export function parseUserAgentSummary(uaString) {
  const ua = String(uaString || '');
  const isTablet = /iPad|Tablet|PlayBook|Silk|(?:Android(?!.*Mobile))/i.test(ua);
  const isMobile = !isTablet && /Mobile|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua);
  const deviceType = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop';

  let os = 'Outros';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Outros';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Instagram/i.test(ua)) browser = 'Instagram WebView';
  else if (/FBAN|FBAV/i.test(ua)) browser = 'Facebook WebView';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';

  return { deviceType, os, browser };
}

function mapHostToOrigin(host) {
  if (!host) return 'direto';
  if (host.includes('instagram.com')) return 'instagram';
  if (host.includes('google.')) return 'google';
  if (host.includes('facebook.com') || host === 'fb.com') return 'facebook';
  if (host.includes('linkedin.com') || host === 'lnkd.in') return 'linkedin';
  if (host.includes('whatsapp.com') || host === 'wa.me') return 'whatsapp';
  if (host.includes('doctoralia.com')) return 'doctoralia';
  if (host.includes('drricardodornasneurologista.com')) return 'site-oficial';
  return host.slice(0, 80);
}

export function resolveOriginAttribution({ utmSource, adClickTag, referrer, userAgent, requestHost }) {
  const cleanReqHost = String(requestHost || '').replace(/^www\./, '').toLowerCase();
  let referrerHost = 'direto';
  let referrerUrl = '';

  const rawRef = String(referrer || '').trim();
  if (rawRef) {
    try {
      const parsed = new URL(rawRef);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      if (host && host !== cleanReqHost) {
        referrerHost = mapHostToOrigin(host);
        referrerUrl = `${host}${parsed.pathname}`.slice(0, 200);
      }
    } catch {
      referrerHost = 'direto';
    }
  }

  const cleanUtm = String(utmSource || '').trim().toLowerCase();
  let originChannel = 'direto';
  if (cleanUtm) {
    if (cleanUtm === 'ig' || cleanUtm === 'instagram') originChannel = 'instagram';
    else if (cleanUtm === 'fb' || cleanUtm === 'facebook') originChannel = 'facebook';
    else if (cleanUtm === 'wa' || cleanUtm === 'whatsapp') originChannel = 'whatsapp';
    else originChannel = cleanUtm.slice(0, 80);
  } else if (adClickTag === 'gclid') {
    originChannel = 'google-ads';
  } else if (adClickTag === 'fbclid') {
    originChannel = 'meta-ads';
  } else if (adClickTag === 'ttclid') {
    originChannel = 'tiktok-ads';
  } else if (referrerHost !== 'direto') {
    originChannel = referrerHost;
  } else if (/Instagram/i.test(userAgent || '')) {
    originChannel = 'instagram';
  } else if (/FBAN|FBAV/i.test(userAgent || '')) {
    originChannel = 'facebook';
  } else if (/WhatsApp/i.test(userAgent || '')) {
    originChannel = 'whatsapp';
  }

  return { originChannel, referrerHost, referrerUrl };
}

export function sanitizeTargetHref(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return '#';
  if (val.startsWith('/') && !val.startsWith('//')) return val.slice(0, 300);
  try {
    const u = new URL(val);
    if (u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:') {
      return u.toString().slice(0, 300);
    }
  } catch {
    return '#';
  }
  return '#';
}
