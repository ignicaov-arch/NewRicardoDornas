const encoder = new TextEncoder();

const ALLOWED_PRODUCTION_HOSTS = new Set([
  'newricardodornas.pages.dev',
  'drricardodornasneurologista.com',
  'bio.drricardodornasneurologista.com'
]);

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1']);

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const padLen = (4 - (str.length % 4)) % 4;
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function importHmacKey(secret, usage) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function timingSafeEqualStrings(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b))
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) diff |= bytesA[i] ^ bytesB[i];
  return diff === 0;
}

export async function computeTokenVersion(accessToken) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(accessToken || '')));
  return toBase64Url(new Uint8Array(digest)).slice(0, 16);
}

export async function hashIpForRateLimit(ip, secret) {
  const key = await importHmacKey(secret, 'sign');
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(String(ip || 'unknown')));
  return toBase64Url(new Uint8Array(sig));
}

export async function signPainelSession(secret, tokenVersion, ttlSeconds = 604800) {
  const nowSec = Math.floor(Date.now() / 1000);
  const jtiBytes = crypto.getRandomValues(new Uint8Array(16));
  const payload = {
    sub: 'rd-painel',
    jti: toBase64Url(jtiBytes),
    tv: tokenVersion,
    iat: nowSec,
    exp: nowSec + ttlSeconds
  };
  const payloadB64u = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret, 'sign');
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64u));
  return `${payloadB64u}.${toBase64Url(new Uint8Array(sig))}`;
}

export function getPainelCookieName(requestUrl) {
  const url = new URL(requestUrl);
  return url.protocol === 'https:' ? '__Host-rd_painel_session' : 'rd_painel_session';
}

function parseCookies(cookieHeader) {
  const map = new Map();
  if (!cookieHeader) return map;
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    map.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
  }
  return map;
}

export async function verifyPainelSession(cookieHeader, secret, requestUrl, expectedTokenVersion) {
  if (!secret || !expectedTokenVersion || !cookieHeader) return { valid: false };
  const cookies = parseCookies(cookieHeader);
  const token = cookies.get(getPainelCookieName(requestUrl));
  if (!token) return { valid: false };

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return { valid: false };
  const payloadB64u = token.slice(0, dotIdx);
  const sigB64u = token.slice(dotIdx + 1);
  if (!payloadB64u || !sigB64u) return { valid: false };

  try {
    const key = await importHmacKey(secret, 'verify');
    const sigBytes = fromBase64Url(sigB64u);
    const ok = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payloadB64u));
    if (!ok) return { valid: false };
    const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64u)));
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      decoded?.sub !== 'rd-painel' ||
      typeof decoded?.jti !== 'string' ||
      decoded?.tv !== expectedTokenVersion ||
      typeof decoded?.exp !== 'number' ||
      decoded.exp <= nowSec
    ) {
      return { valid: false };
    }
    return { valid: true, jti: decoded.jti, exp: decoded.exp };
  } catch {
    return { valid: false };
  }
}

export function buildSessionCookie(tokenValue, requestUrl, maxAgeSeconds = 604800) {
  const url = new URL(requestUrl);
  const isHttps = url.protocol === 'https:';
  const name = getPainelCookieName(requestUrl);
  const parts = [`${name}=${tokenValue}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeSeconds}`];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export function isAllowedMutationOrigin(request) {
  const secFetchSite = (request.headers.get('Sec-Fetch-Site') || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') return false;

  const origin = request.headers.get('Origin');
  if (!origin) return secFetchSite === '' || secFetchSite === 'same-origin' || secFetchSite === 'none';
  if (origin === 'null') return false;

  try {
    const reqUrl = new URL(request.url);
    const origUrl = new URL(origin);
    const isLocalReq = LOCAL_DEV_HOSTS.has(reqUrl.hostname) && reqUrl.protocol === 'http:';
    if (isLocalReq && LOCAL_DEV_HOSTS.has(origUrl.hostname) && origUrl.protocol === 'http:') return true;
    if (origUrl.protocol !== 'https:') return false;
    return origUrl.origin === reqUrl.origin || ALLOWED_PRODUCTION_HOSTS.has(origUrl.hostname);
  } catch {
    return false;
  }
}

export function isJsonContentType(request) {
  const ct = (request.headers.get('Content-Type') || '').toLowerCase();
  return ct.includes('application/json');
}

export function jsonNoStore(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders
    }
  });
}
