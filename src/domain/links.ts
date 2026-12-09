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
 * Retorna orientacao padrao de agendamento com consulta de disponibilidade junto a secretaria.
 */
export function getBhScheduleStatus(_now?: Date): {
  isOpenNow: boolean;
  label: string;
} {
  return {
    isOpenNow: true,
    label: 'Consultar disponibilidade com a secretaria'
  };
}
