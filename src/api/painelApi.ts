import { buildMetricsQueryString } from '../domain/painel/metricsSelectors';
import type {
  PainelFilters,
  PainelMetricsResponse,
  ReviewsHealthSnapshot
} from '../domain/painel/types';

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export async function checkPainelSession(): Promise<boolean> {
  try {
    const res = await fetch('/api/painel/auth', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { authenticated?: boolean };
    return data.authenticated === true;
  } catch {
    return false;
  }
}

export async function authenticatePainel(token: string): Promise<AuthResult> {
  try {
    const res = await fetch('/api/painel/auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ token })
    });
    const data = (await res.json().catch(() => ({}))) as {
      authenticated?: boolean;
      error?: string;
    };
    if (res.ok && data.authenticated) {
      return { ok: true };
    }
    return {
      ok: false,
      error: data.error || 'Token inválido. Verifique o acesso e tente novamente.'
    };
  } catch {
    return { ok: false, error: 'Falha de conexão com o servidor.' };
  }
}

export async function logoutPainel(): Promise<void> {
  try {
    await fetch('/api/painel/logout', {
      method: 'POST',
      credentials: 'same-origin'
    });
  } catch (err) {
    console.warn('Falha de rede no logout:', err instanceof Error ? err.message : 'desconhecida');
  }
}

export async function fetchPainelMetrics(
  filters: PainelFilters,
  signal?: AbortSignal
): Promise<{ status: number; data?: PainelMetricsResponse; error?: string }> {
  const qs = buildMetricsQueryString(filters);
  const res = await fetch(`/api/painel/metrics?${qs}`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal
  });
  if (res.status === 401) {
    return { status: 401, error: 'Sessão expirada ou não autorizada.' };
  }
  const data = (await res.json().catch(() => ({}))) as PainelMetricsResponse & { error?: string };
  if (!res.ok) {
    return { status: res.status, error: data.error || 'Não foi possível carregar as métricas.' };
  }
  return { status: 200, data };
}

export async function fetchReviewsHealth(): Promise<ReviewsHealthSnapshot | null> {
  try {
    const res = await fetch('/api/google-reviews', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ReviewsHealthSnapshot>;
    return {
      verified: Boolean(data.verified),
      rating: typeof data.rating === 'number' ? data.rating : null,
      userRatingCount: Number(data.userRatingCount || 0),
      updatedAt: data.updatedAt || null
    };
  } catch {
    return null;
  }
}

export function getExportCsvUrl(filters: PainelFilters): string {
  return `/api/painel/export?${buildMetricsQueryString(filters)}`;
}
