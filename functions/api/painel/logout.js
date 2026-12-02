import {
  buildSessionCookie,
  computeTokenVersion,
  isAllowedMutationOrigin,
  jsonNoStore,
  verifyPainelSession
} from '../../_lib/painelCrypto.js';
import { revokeSessionJti } from '../../_lib/painelWriteRepo.js';

export async function onRequestPost({ env = {}, request }) {
  if (!isAllowedMutationOrigin(request)) {
    return jsonNoStore({ error: 'Origem não autorizada.' }, 403);
  }

  if (env.PAINEL_ACCESS_TOKEN && env.PAINEL_SESSION_SECRET && env.ANALYTICS_DB) {
    const tv = await computeTokenVersion(env.PAINEL_ACCESS_TOKEN);
    const session = await verifyPainelSession(
      request.headers.get('Cookie') || '',
      env.PAINEL_SESSION_SECRET,
      request.url,
      tv
    );
    if (session.valid) {
      await revokeSessionJti(env.ANALYTICS_DB, session.jti, session.exp);
    }
  }

  return jsonNoStore(
    { authenticated: false },
    200,
    { 'Set-Cookie': buildSessionCookie('', request.url, 0) }
  );
}
