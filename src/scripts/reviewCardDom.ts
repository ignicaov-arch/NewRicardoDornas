import type { GoogleReviewItem } from '../data/googleReviews';

const AVATAR_COLORS = ['#154a63', '#263a58', '#5b4d35', '#742751', '#0f5953'];
const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

export function createDomNode<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createStarSvg(size = 13): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', '#FBBC04');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', STAR_PATH);
  svg.appendChild(path);
  return svg;
}

function makeAvatarFallback(name: string, index: number): HTMLSpanElement {
  const fb = createDomNode('span', 'gmaps-avatar-fallback', (name || 'A').trim().charAt(0).toUpperCase());
  fb.style.backgroundColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return fb;
}

export function bindAvatarFallbacks(root: ParentNode): void {
  root.querySelectorAll<HTMLImageElement>('img.gmaps-avatar').forEach((img, idx) => {
    if (img.dataset.errBound) return;
    img.dataset.errBound = 'true';
    const replaceWithFallback = () => {
      const name = img.dataset.avatarInitial || img.alt.replace('Foto de ', '') || 'A';
      const fb = makeAvatarFallback(name, idx);
      if (img.dataset.avatarBg) fb.style.backgroundColor = img.dataset.avatarBg;
      img.replaceWith(fb);
    };
    if (img.complete && img.naturalWidth === 0) replaceWithFallback();
    else img.addEventListener('error', replaceWithFallback, { once: true });
  });
}

function isTrustedGoogleAvatarUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' && u.hostname === 'lh3.googleusercontent.com';
  } catch {
    return false;
  }
}

export function buildReviewCard(rev: GoogleReviewItem, index: number, isClone: boolean): HTMLElement {
  const card = createDomNode('article', 'review-card review-card--compact');
  card.setAttribute('role', 'button');
  card.tabIndex = isClone ? -1 : 0;
  if (isClone) {
    card.setAttribute('aria-hidden', 'true');
    card.dataset.clone = 'true';
  } else {
    card.setAttribute('aria-label', `Ler avaliação completa de ${rev.authorName}`);
  }
  Object.assign(card.dataset, {
    author: rev.authorName,
    badge: rev.guideBadge || 'Avaliação · Google Maps',
    time: rev.relativeTime,
    fullText: rev.text
  });

  const top = createDomNode('div', 'gmaps-card-top');
  const wrap = createDomNode('div', 'gmaps-author-wrap');
  if (rev.authorPhoto && isTrustedGoogleAvatarUrl(rev.authorPhoto)) {
    const img = createDomNode('img', 'gmaps-avatar');
    img.src = rev.authorPhoto;
    img.alt = `Foto de ${rev.authorName}`;
    img.width = 36;
    img.height = 36;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.dataset.avatarInitial = rev.authorName.trim().charAt(0).toUpperCase();
    img.dataset.avatarBg = AVATAR_COLORS[index % AVATAR_COLORS.length];
    wrap.appendChild(img);
  } else {
    wrap.appendChild(makeAvatarFallback(rev.authorName, index));
  }

  const meta = createDomNode('div', 'gmaps-author-meta');
  meta.append(
    createDomNode('span', 'gmaps-author-name', rev.authorName),
    createDomNode('span', 'gmaps-author-sub', rev.guideBadge)
  );
  wrap.appendChild(meta);
  top.appendChild(wrap);

  const row = createDomNode('div', 'gmaps-rating-row');
  const stars = createDomNode('span', 'gmaps-stars');
  stars.setAttribute('aria-label', '5 de 5 estrelas');
  for (let i = 0; i < 5; i++) stars.appendChild(createStarSvg(13));
  row.append(stars, createDomNode('span', 'gmaps-time', rev.relativeTime));

  card.append(top, row, createDomNode('p', 'gmaps-text', rev.text));
  return card;
}
