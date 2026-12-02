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
    type: z.enum(['pageview', 'heartbeat', 'click', 'vitals']),
    sessionId: z.string().trim().min(8).max(80).regex(/^[A-Za-z0-9_-]+$/),
    visitorId: z.string().trim().min(8).max(80).regex(/^[A-Za-z0-9_-]+$/),
    path: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine((v) => v.startsWith('/') && !v.startsWith('//')),
    referrer: z.string().trim().max(240).optional().default(''),
    utmSource: z.string().trim().max(80).optional().default(''),
    utmMedium: z.string().trim().max(80).optional().default(''),
    utmCampaign: z.string().trim().max(120).optional().default(''),
    durationSeconds: z.number().int().min(0).max(86400).optional(),
    scrollDepth: z.number().int().min(0).max(100).optional(),
    lcpMs: z.number().int().min(0).max(60000).optional(),
    clsMilli: z.number().int().min(0).max(10000).optional(),
    inpMs: z.number().int().min(0).max(60000).optional(),
    ttfbMs: z.number().int().min(0).max(60000).optional(),
    buttonId: z.string().trim().min(1).max(80).optional(),
    buttonLabel: z.string().trim().min(1).max(120).optional(),
    category: z
      .enum(['agendamento', 'localizacao', 'prova_social', 'conteudo', 'especialidade', 'outros'])
      .optional(),
    targetUrl: z.string().trim().max(300).optional(),
    timeToClickSeconds: z.number().int().min(0).max(86400).optional()
  })
  .strict();

export const MetricsFilterSchema = z
  .object({
    range: z.enum(['today', '7d', '30d', '90d', 'custom']).default('30d'),
    from: z.string().refine(isRealCalendarDate, 'Data inicial inválida.').optional(),
    to: z.string().refine(isRealCalendarDate, 'Data final inválida.').optional(),
    device: z.enum(['all', 'mobile', 'desktop', 'tablet']).default('all'),
    source: z.string().trim().min(1).max(80).default('all'),
    buttonId: z.string().trim().min(1).max(80).default('all')
  })
  .strict();

export function parseMetricsFilterParams(searchParams) {
  const raw = {
    range: searchParams.get('range') || '30d',
    device: searchParams.get('device') || 'all',
    source: searchParams.get('source') || 'all',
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

export function normalizeReferrerHost(rawReferrer, requestHost) {
  const val = String(rawReferrer || '').trim();
  if (!val) return 'direto';
  try {
    const parsed = new URL(val);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (!host || host === String(requestHost || '').replace(/^www\./, '').toLowerCase()) return 'direto';
    if (host === 'l.instagram.com' || host === 'instagram.com') return 'instagram';
    if (host === 'google.com' || host === 'google.com.br') return 'google';
    if (host === 'l.facebook.com' || host === 'm.facebook.com' || host === 'facebook.com') return 'facebook';
    return host.slice(0, 80);
  } catch {
    return 'direto';
  }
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
