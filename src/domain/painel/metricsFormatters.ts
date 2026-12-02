export type VitalRating = 'good' | 'warn' | 'poor' | 'none';

const ORIGIN_LABELS: Record<string, string> = {
  direto: 'Acesso Direto / Link salvo',
  instagram: 'Instagram (Bio / Stories)',
  google: 'Google Busca',
  'google-ads': 'Google Ads',
  facebook: 'Facebook',
  'meta-ads': 'Meta Ads (IG/FB)',
  whatsapp: 'WhatsApp',
  linkedin: 'LinkedIn',
  doctoralia: 'Doctoralia',
  'site-oficial': 'Site Oficial',
  'tiktok-ads': 'TikTok Ads'
};

export function formatInt(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(Math.max(0, Math.round(value)));
}

export const formatNumber = formatInt;

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(1).replace('.', ',')}%`;
}

export function formatDelta(value: number): { text: string; tone: 'up' | 'down' | 'flat' } {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe > 0) return { text: `+${formatPercent(safe)}`, tone: 'up' };
  if (safe < 0) return { text: formatPercent(safe), tone: 'down' };
  return { text: '0,0%', tone: 'flat' };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}m ${String(rem).padStart(2, '0')}s`;
}

export function formatDayLabel(isoDay: string): string {
  const parts = isoDay.split('-');
  if (parts.length !== 3) return isoDay;
  return `${parts[2]}/${parts[1]}`;
}

export function formatEventTimeBrt(isoUtc: string): string {
  if (!isoUtc) return '-';
  const parsed = new Date(isoUtc);
  if (Number.isNaN(parsed.getTime())) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(parsed);
}

export function formatDeviceLabel(device: string): string {
  if (device === 'mobile') return 'Celular';
  if (device === 'desktop') return 'Computador';
  if (device === 'tablet') return 'Tablet';
  return 'Outros';
}

export function formatCategoryLabel(category: string): string {
  if (category === 'agendamento') return 'Agendamento';
  if (category === 'localizacao') return 'Localização';
  if (category === 'prova_social') return 'Avaliações';
  if (category === 'conteudo') return 'Conteúdo';
  if (category === 'especialidade') return 'Especialidade';
  if (category === 'faq') return 'Dúvidas (FAQ)';
  return 'Outros';
}

export function formatOriginLabel(origin: string): string {
  const key = (origin || 'direto').trim().toLowerCase();
  return ORIGIN_LABELS[key] || origin || 'Acesso Direto';
}

export function sanitizeUrl(rawUrl: string): string {
  const val = String(rawUrl || '').trim();
  if (/^https?:\/\//i.test(val) || val.startsWith('/api/painel/export?')) return val;
  return '#';
}

export const sanitizePainelHref = sanitizeUrl;

export function evaluateWebVital(
  metric: 'lcp' | 'inp' | 'cls' | 'ttfb',
  rawValue: number | null
): { display: string; rating: VitalRating; label: string } {
  if (rawValue === null || !Number.isFinite(rawValue)) {
    return { display: 'Sem amostras', rating: 'none', label: 'Aguardando' };
  }
  if (metric === 'lcp') {
    const display = rawValue >= 1000 ? `${(rawValue / 1000).toFixed(1).replace('.', ',')}s` : `${Math.round(rawValue)}ms`;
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
    const decimal = rawValue / 1000;
    const display = decimal.toFixed(2).replace('.', ',');
    if (decimal <= 0.1) return { display, rating: 'good', label: 'Bom' };
    if (decimal <= 0.25) return { display, rating: 'warn', label: 'Atenção' };
    return { display, rating: 'poor', label: 'Lento' };
  }
  const display = `${Math.round(rawValue)}ms`;
  if (rawValue <= 800) return { display, rating: 'good', label: 'Bom' };
  if (rawValue <= 1800) return { display, rating: 'warn', label: 'Atenção' };
  return { display, rating: 'poor', label: 'Lento' };
}
