import {
  hashIpForRateLimit,
  isAllowedMutationOrigin,
  isJsonContentType,
  jsonNoStore
} from '../../_lib/painelCrypto.js';
import {
  CollectEventSchema,
  parseUserAgentSummary,
  resolveOriginAttribution,
  sanitizeTargetHref
} from '../../_lib/painelValidation.js';
import {
  checkAndRecordCollectRateLimit,
  persistCollectEvent
} from '../../_lib/painelWriteRepo.js';

export async function onRequestPost({ env = {}, request }) {
  if (!isAllowedMutationOrigin(request)) {
    return jsonNoStore({ error: 'Origem não autorizada.' }, 403);
  }
  if (!isJsonContentType(request)) {
    return jsonNoStore({ error: 'Content-Type deve ser application/json.' }, 415);
  }
  if (!env.ANALYTICS_DB || !env.PAINEL_SESSION_SECRET) {
    return jsonNoStore({ ok: false }, 503);
  }

  const rawIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || 'unknown';
  const ipHash = await hashIpForRateLimit(rawIp, env.PAINEL_SESSION_SECRET);
  const limit = await checkAndRecordCollectRateLimit(env.ANALYTICS_DB, ipHash);
  if (!limit.allowed) {
    return jsonNoStore(
      { error: 'Limite de eventos excedido.' },
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  let body;
  try {
    const rawText = await request.text();
    if (rawText.length > 16384) return jsonNoStore({ error: 'Payload excede o limite.' }, 413);
    body = JSON.parse(rawText);
  } catch {
    return jsonNoStore({ error: 'JSON inválido.' }, 400);
  }

  const parsed = CollectEventSchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: 'Evento inválido.' }, 400);
  }

  const userAgent = request.headers.get('User-Agent') || '';
  const uaSummary = parseUserAgentSummary(userAgent);
  const reqHost = new URL(request.url).hostname;
  const originMeta = resolveOriginAttribution({
    utmSource: parsed.data.utmSource,
    adClickTag: parsed.data.adClickTag,
    referrer: parsed.data.referrer,
    userAgent,
    requestHost: reqHost
  });
  const cf = request.cf || {};

  try {
    await persistCollectEvent(env.ANALYTICS_DB, parsed.data, {
      ...uaSummary,
      ...originMeta,
      safeTargetUrl: sanitizeTargetHref(parsed.data.targetUrl || ''),
      country: String(cf.country || '').slice(0, 8),
      region: String(cf.region || '').slice(0, 80),
      regionCode: String(cf.regionCode || '').slice(0, 12),
      city: String(cf.city || '').slice(0, 80)
    });
    return jsonNoStore({ ok: true }, 202);
  } catch {
    return jsonNoStore({ error: 'Falha ao registrar evento.' }, 500);
  }
}
