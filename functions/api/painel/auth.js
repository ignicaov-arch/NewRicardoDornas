import {
  buildSessionCookie,
  computeTokenVersion,
  hashIpForRateLimit,
  isAllowedMutationOrigin,
  isJsonContentType,
  jsonNoStore,
  signPainelSession,
  timingSafeEqualStrings,
  verifyPainelSession
} from '../../_lib/painelCrypto.js';
import { AuthBodySchema } from '../../_lib/painelValidation.js';
import {
  checkAuthRateLimit,
  isSessionRevoked,
  recordAuthAttemptResult
} from '../../_lib/painelWriteRepo.js';

export async function onRequestGet({ env = {}, request }) {
  if (!env.PAINEL_ACCESS_TOKEN || !env.PAINEL_SESSION_SECRET || !env.ANALYTICS_DB) {
    return jsonNoStore({ authenticated: false }, 200);
  }
  const tv = await computeTokenVersion(env.PAINEL_ACCESS_TOKEN);
  const session = await verifyPainelSession(
    request.headers.get('Cookie') || '',
    env.PAINEL_SESSION_SECRET,
    request.url,
    tv
  );
  if (!session.valid) return jsonNoStore({ authenticated: false }, 200);
  const revoked = await isSessionRevoked(env.ANALYTICS_DB, session.jti);
  return jsonNoStore({ authenticated: !revoked }, 200);
}

export async function onRequestPost({ env = {}, request }) {
  if (!isAllowedMutationOrigin(request)) {
    return jsonNoStore({ error: 'Origem não autorizada.' }, 403);
  }
  if (!isJsonContentType(request)) {
    return jsonNoStore({ error: 'Content-Type deve ser application/json.' }, 415);
  }
  if (!env.PAINEL_ACCESS_TOKEN || !env.PAINEL_SESSION_SECRET || !env.ANALYTICS_DB) {
    return jsonNoStore({ error: 'Configuração de autenticação ausente no servidor.' }, 503);
  }

  const rawIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || 'unknown';
  const ipHash = await hashIpForRateLimit(rawIp, env.PAINEL_SESSION_SECRET);
  const limit = await checkAuthRateLimit(env.ANALYTICS_DB, ipHash);
  if (!limit.allowed) {
    return jsonNoStore(
      { error: `Muitas tentativas inválidas. Aguarde ${limit.retryAfterSeconds}s.` },
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  let body;
  try {
    const rawText = await request.text();
    if (rawText.length > 2048) return jsonNoStore({ error: 'Payload excede o limite.' }, 413);
    body = JSON.parse(rawText);
  } catch {
    return jsonNoStore({ error: 'JSON inválido.' }, 400);
  }

  const parsed = AuthBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonNoStore({ error: 'Informe um token válido.' }, 400);
  }

  const validToken = await timingSafeEqualStrings(parsed.data.token, env.PAINEL_ACCESS_TOKEN);
  await recordAuthAttemptResult(env.ANALYTICS_DB, ipHash, validToken);

  if (!validToken) {
    return jsonNoStore({ error: 'Token inválido. Verifique e tente novamente.' }, 401);
  }

  const tv = await computeTokenVersion(env.PAINEL_ACCESS_TOKEN);
  const sessionToken = await signPainelSession(env.PAINEL_SESSION_SECRET, tv);
  return jsonNoStore(
    { authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(sessionToken, request.url) }
  );
}
