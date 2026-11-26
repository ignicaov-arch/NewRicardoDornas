export interface LgpdConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export const CONSENT_STORAGE_KEY = 'rd_neuro_lgpd_consent_v1';

export function createDefaultConsentState(): LgpdConsentState {
  return {
    essential: true,
    preferences: false,
    analytics: false,
    updatedAt: ''
  };
}

export function parseConsentState(raw: string | null): LgpdConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<LgpdConsentState>;
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      essential: true,
      preferences: parsed.preferences === true,
      analytics: parsed.analytics === true,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : ''
    };
  } catch {
    return null;
  }
}

export function serializeConsentState(
  preferences: boolean,
  analytics: boolean,
  now: Date = new Date()
): string {
  const payload: LgpdConsentState = {
    essential: true,
    preferences: Boolean(preferences),
    analytics: Boolean(analytics),
    updatedAt: now.toISOString()
  };
  return JSON.stringify(payload);
}
