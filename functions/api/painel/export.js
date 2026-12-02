import {
  computeTokenVersion,
  jsonNoStore,
  verifyPainelSession
} from '../../_lib/painelCrypto.js';
import { queryPainelExportRows } from '../../_lib/painelReadRepo.js';
import { parseMetricsFilterParams } from '../../_lib/painelValidation.js';
import { isSessionRevoked } from '../../_lib/painelWriteRepo.js';

function csvSafeCell(raw) {
  const str = String(raw ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^\s*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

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
    const rows = await queryPainelExportRows(env.ANALYTICS_DB, parsed.data);
    const header = 'data_utc,canal_id,canal_nome,categoria,dispositivo,origem,cidade,pais,tempo_ate_clique_seg';
    const lines = rows.map((r) =>
      [
        csvSafeCell(r.createdAt),
        csvSafeCell(r.buttonId),
        csvSafeCell(r.label),
        csvSafeCell(r.category),
        csvSafeCell(r.device),
        csvSafeCell(r.source),
        csvSafeCell(r.city),
        csvSafeCell(r.country),
        csvSafeCell(r.timeToClickSec)
      ].join(',')
    );

    return new Response([header, ...lines].join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="linkbio-metricas.csv"',
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow'
      }
    });
  } catch {
    return jsonNoStore({ error: 'Erro ao exportar métricas.' }, 500);
  }
}
