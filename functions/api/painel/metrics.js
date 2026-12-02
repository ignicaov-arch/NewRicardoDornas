import {
  computeTokenVersion,
  jsonNoStore,
  verifyPainelSession
} from '../../_lib/painelCrypto.js';
import { queryPainelMetrics } from '../../_lib/painelReadRepo.js';
import { parseMetricsFilterParams } from '../../_lib/painelValidation.js';
import { isSessionRevoked } from '../../_lib/painelWriteRepo.js';

export async function onRequestGet({ env = {}, request }) {
  if (!env.PAINEL_ACCESS_TOKEN || !env.PAINEL_SESSION_SECRET || !env.ANALYTICS_DB) {
    return jsonNoStore({ error: 'Serviço indisponível.' }, 503);
  }

  const tv = await computeTokenVersion(env.PAINEL_ACCESS_TOKEN);
  const session = await verifyPainelSession(
    request.headers.get('Cookie') || '',
    env.PAINEL_SESSION_SECRET,
    request.url,
    tv
  );
  if (!session.valid || (await isSessionRevoked(env.ANALYTICS_DB, session.jti))) {
    return jsonNoStore({ error: 'Não autorizado.' }, 401);
  }

  const url = new URL(request.url);
  const parsed = parseMetricsFilterParams(url.searchParams);
  if (!parsed.success) {
    return jsonNoStore({ error: 'Filtros inválidos.' }, 400);
  }

  try {
    const payload = await queryPainelMetrics(env.ANALYTICS_DB, parsed.data);
    return jsonNoStore(payload, 200);
  } catch {
    return jsonNoStore({ error: 'Erro ao consultar métricas.' }, 500);
  }
}
