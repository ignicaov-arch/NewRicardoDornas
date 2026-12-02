import { getBhScheduleStatus } from '../domain/links';
import {
  CONSENT_STORAGE_KEY,
  parseConsentState,
  serializeConsentState
} from '../domain/lgpdConsent';

function initCopyAddressButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-address]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy-address');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.setAttribute('data-copy-status', 'copied');
        window.setTimeout(() => {
          btn.removeAttribute('data-copy-status');
        }, 2000);
      } catch {
        btn.setAttribute('data-copy-status', 'copied');
      }
    });
  });
}

function initLiveScheduleBadge(): void {
  const textEl = document.querySelector<HTMLElement>('[data-schedule-label]');
  const dotEl = document.querySelector<HTMLElement>('[data-schedule-dot]');
  if (!textEl || !dotEl) return;
  const status = getBhScheduleStatus(new Date());
  textEl.textContent = status.label;
  dotEl.classList.toggle('is-off', !status.isOpenNow);
}

function initLgpdConsentPanel(): void {
  const bar = document.getElementById('rd-lgpd-bar');
  const openBtn = document.getElementById('rd-open-lgpd');
  const acceptAllBtn = document.getElementById('rd-lgpd-accept');
  const acceptEveryBtn = document.getElementById('rd-lgpd-accept-all');
  const essentialOnlyBtn = document.getElementById('rd-lgpd-essential');
  const prefCheck = document.getElementById('rd-lgpd-pref') as HTMLInputElement | null;
  const analyticsCheck = document.getElementById('rd-lgpd-analytics') as HTMLInputElement | null;
  if (!bar) return;

  const existing = parseConsentState(localStorage.getItem(CONSENT_STORAGE_KEY));
  if (!existing) {
    bar.hidden = false;
  } else {
    if (prefCheck) prefCheck.checked = existing.preferences;
    if (analyticsCheck) analyticsCheck.checked = existing.analytics;
  }

  const saveAndClose = (prefs: boolean, analytics: boolean) => {
    localStorage.setItem(CONSENT_STORAGE_KEY, serializeConsentState(prefs, analytics));
    bar.hidden = true;
    window.dispatchEvent(
      new CustomEvent('rd:lgpd-consent', { detail: { preferences: prefs, analytics } })
    );
  };

  openBtn?.addEventListener('click', () => {
    bar.hidden = false;
  });

  acceptAllBtn?.addEventListener('click', () => {
    const prefs = prefCheck ? prefCheck.checked : true;
    const analytics = analyticsCheck ? analyticsCheck.checked : true;
    saveAndClose(prefs, analytics);
  });

  acceptEveryBtn?.addEventListener('click', () => {
    if (prefCheck) prefCheck.checked = true;
    if (analyticsCheck) analyticsCheck.checked = true;
    saveAndClose(true, true);
  });

  essentialOnlyBtn?.addEventListener('click', () => {
    if (prefCheck) prefCheck.checked = false;
    if (analyticsCheck) analyticsCheck.checked = false;
    saveAndClose(false, false);
  });
}

initCopyAddressButtons();
initLiveScheduleBadge();
initLgpdConsentPanel();
