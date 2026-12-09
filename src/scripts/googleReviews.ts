import type { GoogleReviewsPayload } from '../data/googleReviews';
import { bindAvatarFallbacks, buildReviewCard, createDomNode } from './reviewCardDom';

function bindLightbox(root: ParentNode): void {
  const modal = document.getElementById('reviewLightbox');
  const modalImg = document.getElementById('reviewLightboxImg') as HTMLImageElement | null;
  const modalRich = document.getElementById('reviewLightboxRich');
  if (!modal || !modalRich) return;

  const closeModal = () => {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const openModal = (card: HTMLElement) => {
    const isDoctoralia = card.dataset.source === 'doctoralia';
    modal.classList.toggle('is-doctoralia', isDoctoralia);
    const badgeText = document.getElementById('reviewLightboxBadgeText');
    if (badgeText) badgeText.textContent = isDoctoralia ? 'Avaliação Verificada · Doctoralia' : 'Avaliação Verificada · Google Maps';
    const gIcon = document.getElementById('reviewLightboxGoogleIcon');
    const dIcon = document.getElementById('reviewLightboxDoctoraliaIcon');
    if (gIcon) gIcon.hidden = isDoctoralia;
    if (dIcon) dIcon.hidden = !isDoctoralia;
    const imgSrc = card.getAttribute('data-img');
    if (imgSrc && modalImg) {
      modalImg.src = imgSrc;
      modalImg.hidden = false;
      modalRich.replaceChildren();
      modalRich.hidden = true;
    } else {
      if (modalImg) {
        modalImg.src = '';
        modalImg.hidden = true;
      }
      const author = createDomNode('strong', '', card.dataset.author || 'Paciente verificado');
      const sub = createDomNode('small', '', `${card.dataset.badge || 'Google Maps'} · ${card.dataset.time || 'Recente'}`);
      sub.style.color = '#46576c';
      const body = createDomNode('p', '', card.dataset.fullText || '');
      body.style.margin = '0.35rem 0 0';
      modalRich.replaceChildren(author, sub, body);
      modalRich.hidden = false;
    }
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  if (!modal.dataset.bound) {
    modal.dataset.bound = 'true';
    document.getElementById('reviewLightboxClose')?.addEventListener('click', closeModal);
    document.getElementById('reviewLightboxBackdrop')?.addEventListener('click', closeModal);
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
  }

  root.querySelectorAll<HTMLElement>('.review-card').forEach((card) => {
    if (card.dataset.lbBound) return;
    card.dataset.lbBound = 'true';
    let timer = 0, sx = 0, sy = 0, held = false;
    card.addEventListener('click', () => {
      if (held) { held = false; return; }
      openModal(card);
    });
    card.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
    });
    card.addEventListener('touchstart', (e: TouchEvent) => {
      const t = e.touches[0];
      sx = t.clientX; sy = t.clientY; held = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { held = true; openModal(card); }, 450);
    }, { passive: true });
    card.addEventListener('touchmove', (e: TouchEvent) => {
      const t = e.touches[0];
      if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) window.clearTimeout(timer);
    }, { passive: true });
    card.addEventListener('touchend', () => window.clearTimeout(timer), { passive: true });
    card.addEventListener('touchcancel', () => window.clearTimeout(timer), { passive: true });
  });
}

function ensureMarqueeMotion(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('.marquee-track').forEach((track) => {
    if (track.dataset.rafBound) return;
    track.dataset.rafBound = 'true';
    let last = performance.now(), offset = 0, paused = false;
    track.addEventListener('mouseenter', () => { paused = true; });
    track.addEventListener('mouseleave', () => { paused = false; });
    window.setTimeout(() => {
      const st = window.getComputedStyle(track);
      if (st.animationDuration !== '0.01ms' && st.animationName !== 'none') return;
      const half = track.scrollWidth / 2;
      if (half <= 0) return;
      const step = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (!paused) {
          offset = Math.abs(offset - 52 * dt) >= half ? 0 : offset - 52 * dt;
          track.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 350);
  });
}

export function initReviewsInteraction(root: ParentNode = document): void {
  bindAvatarFallbacks(root);
  bindLightbox(root);
  ensureMarqueeMotion(root);
}

export async function hydrateGoogleReviews(): Promise<void> {
  initReviewsInteraction(document);
  const section = document.querySelector<HTMLElement>('[data-google-reviews]');
  if (!section) return;

  let payload: GoogleReviewsPayload | null = null;
  for (const url of ['/api/google-reviews', '/data/google-reviews.json']) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        payload = (await res.json()) as GoogleReviewsPayload;
        break;
      }
    } catch { /* fallback local */ }
  }
  const limit = Number(section.getAttribute('data-max-reviews') || 20);
  const fiveStars = (payload?.reviews || []).filter((r) => r.rating === 5 && Boolean(r.text?.trim())).slice(0, limit);
  if (!payload?.verified || !fiveStars.length) return;

  const badgeText = section.querySelector<HTMLElement>('[data-reviews-badge] span');
  if (badgeText && payload.rating && payload.userRatingCount) {
    badgeText.textContent = `Avaliações Google · ${Number(payload.rating).toFixed(1).replace('.', ',')} (${payload.userRatingCount} avaliações)`;
  }
  const row1 = section.querySelector<HTMLElement>('[data-reviews-row="1"]');
  const renderedAuthors = Array.from(row1?.querySelectorAll<HTMLElement>('.review-card:not([data-clone="true"])') || []).map((c) => c.dataset.author || '');
  const incomingAuthors = fiveStars.map((r) => r.authorName);
  const needsUpdate = row1 && fiveStars.length >= 3 && (renderedAuthors.length !== incomingAuthors.length || renderedAuthors.some((a, i) => a !== incomingAuthors[i]));
  if (row1 && needsUpdate) {
    row1.replaceChildren(
      ...fiveStars.map((r, i) => buildReviewCard(r, i, false)),
      ...fiveStars.map((r, i) => buildReviewCard(r, i, true))
    );
    initReviewsInteraction(section);
  }
}

hydrateGoogleReviews();
