const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * Garante URL segura contra injecao de esquemas javascript:, data: ou vbscript:.
 */
export function sanitizeSafeUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (trimmed.startsWith('#')) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

/**
 * Constroi link oficial wa.me normalizando apenas digitos e mensagem codificada.
 */
export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const rawDigits = String(phoneDigits || '').replace(/\D+/g, '');
  if (!rawDigits || rawDigits.length < 10) return '#';
  const digits =
    rawDigits.length <= 11 && !rawDigits.startsWith('55') ? `55${rawDigits}` : rawDigits;
  const cleanMessage = String(message || '').trim();
  const query = cleanMessage ? `?text=${encodeURIComponent(cleanMessage)}` : '';
  return `https://wa.me/${digits}${query}`;
}

/**
 * Calcula indicador factual da agenda presencial de Belo Horizonte (fuso America/Sao_Paulo).
 */
export function getBhScheduleStatus(now: Date = new Date()): {
  isOpenNow: boolean;
  label: string;
} {
  const brtString = now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' });
  const local = new Date(brtString);
  const day = local.getDay();
  const minutes = local.getHours() * 60 + local.getMinutes();

  const isTuesdayOpen = day === 2 && minutes >= 8 * 60 && minutes < 12 * 60;
  const isWednesdayOpen = day === 3 && minutes >= 14 * 60 && minutes < 18 * 60;

  if (isTuesdayOpen || isWednesdayOpen) {
    return {
      isOpenNow: true,
      label: 'Consultório BH em atendimento agora · Ter 08h-12h · Qua 14h-18h'
    };
  }

  return {
    isOpenNow: false,
    label: 'Agendamento aberto via WhatsApp · BH Ter 08h-12h e Qua 14h-18h'
  };
}
