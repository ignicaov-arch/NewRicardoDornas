import type { PainelFilters } from './types';

const INT_FORMATTER = new Intl.NumberFormat('pt-BR');
const DEC_FORMATTER = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

export function createDefaultFilters(): PainelFilters {
  return {
    range: '30d',
    from: '',
    to: '',
    device: 'all',
    source: 'all',
    buttonId: 'all'
  };
}

export function buildMetricsQueryString(filters: PainelFilters): string {
  const qs = new URLSearchParams();
  qs.set('range', filters.range);
  if (filters.range === 'custom' && filters.from && filters.to) {
    qs.set('from', filters.from);
    qs.set('to', filters.to);
  }
  qs.set('device', filters.device || 'all');
  qs.set('source', filters.source || 'all');
  qs.set('buttonId', filters.buttonId || 'all');
  return qs.toString();
}

export function hasActiveFilters(filters: PainelFilters): boolean {
  return (
    filters.range !== '30d' ||
    filters.device !== 'all' ||
    filters.source !== 'all' ||
    filters.buttonId !== 'all'
  );
}

export function formatInt(value: number): string {
  return INT_FORMATTER.format(Math.round(Number(value) || 0));
}

export function formatPercent(value: number): string {
  return `${DEC_FORMATTER.format(Number(value) || 0)}%`;
}

export function formatDelta(value: number): { text: string; tone: 'up' | 'down' | 'flat' } {
  const num = Number(value) || 0;
  if (num > 0.2) return { text: `+${DEC_FORMATTER.format(num)}%`, tone: 'up' };
  if (num < -0.2) return { text: `${DEC_FORMATTER.format(num)}%`, tone: 'down' };
  return { text: '0,0%', tone: 'flat' };
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function formatDayLabel(isoDay: string): string {
  const parts = String(isoDay || '').split('-');
  if (parts.length !== 3) return isoDay;
  return `${parts[2]}/${parts[1]}`;
}

export function formatEventTimeBrt(isoUtc: string): string {
  const ms = Date.parse(isoUtc || '');
  if (!Number.isFinite(ms)) return '-';
  return new Date(ms).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export type VitalRating = 'good' | 'warn' | 'poor' | 'none';

export function evaluateWebVital(
  metric: 'lcp' | 'inp' | 'cls' | 'ttfb',
  rawValue: number | null
): { display: string; rating: VitalRating; label: string } {
  if (rawValue === null || !Number.isFinite(rawValue)) {
    return { display: 'Sem amostras', rating: 'none', label: 'Aguardando' };
  }
  if (metric === 'lcp') {
    const display = rawValue >= 1000 ? `${DEC_FORMATTER.format(rawValue / 1000)}s` : `${Math.round(rawValue)}ms`;
    if (rawValue <= 2500) return { display, rating: 'good', label: 'Bom' };
    if (rawValue <= 4000) return { display, rating: 'warn', label: 'Atenção' };
    return { display, rating: 'poor', label: 'Lento' };
  }
  if (metric === 'inp') {
    const display = `${Math.round(rawValue)}ms`;
    if (rawValue <= 200) return { display, rating: 'good', label: 'Bom' };
    if (rawValue <= 500) return { display, rating: 'warn', label: 'Atenção' };
    return { display, rating: 'poor', label: 'Lento' };
  }
  if (metric === 'cls') {
    const score = rawValue / 1000;
    const display = score.toFixed(2).replace('.', ',');
    if (score <= 0.1) return { display, rating: 'good', label: 'Bom' };
    if (score <= 0.25) return { display, rating: 'warn', label: 'Atenção' };
    return { display, rating: 'poor', label: 'Instável' };
  }
  const display = `${Math.round(rawValue)}ms`;
  if (rawValue <= 800) return { display, rating: 'good', label: 'Bom' };
  if (rawValue <= 1800) return { display, rating: 'warn', label: 'Atenção' };
  return { display, rating: 'poor', label: 'Lento' };
}

export function formatDeviceLabel(device: string): string {
  if (device === 'mobile') return 'Celular';
  if (device === 'tablet') return 'Tablet';
  if (device === 'desktop') return 'Computador';
  return device || 'Outros';
}

export function formatCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    agendamento: 'Agendamento',
    localizacao: 'Localização',
    prova_social: 'Avaliações',
    conteudo: 'Conteúdo',
    especialidade: 'Especialidade',
    outros: 'Outros'
  };
  return map[category] || 'Outros';
}
