import { LINKBIO_ACTIONS, type LinkCardIcon } from '../data/linkbioData';
import { sanitizeSafeUrl } from '../domain/links';

function ActionSvgIcon({ kind }: { kind: LinkCardIcon }) {
  if (kind === 'whatsapp') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  if (kind === 'calendar') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" vectorEffect="non-scaling-stroke" />
        <path d="M16 2v4M8 2v4M3 10h18" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  if (kind === 'clinic') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18M5 21V7l7-4 7 4v14M12 11v4M10 13h4" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  if (kind === 'maps') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" vectorEffect="non-scaling-stroke" />
        <circle cx="12" cy="10" r="3" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  if (kind === 'star') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2l3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.6 5.9 20.8l1.2-6.8L2.2 9.2 9 8.2 12 2z" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  if (kind === 'instagram') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" vectorEffect="non-scaling-stroke" />
        <circle cx="12" cy="12" r="4" vectorEffect="non-scaling-stroke" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" vectorEffect="non-scaling-stroke" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function resolveCardCategory(icon: LinkCardIcon): string {
  if (icon === 'whatsapp' || icon === 'calendar' || icon === 'clinic') return 'agendamento';
  if (icon === 'maps') return 'localizacao';
  if (icon === 'star') return 'prova_social';
  return 'conteudo';
}

export function LinkBioCards() {
  return (
    <section aria-labelledby="canais-oficiais-titulo">
      <h2 className="rd-section-heading" id="canais-oficiais-titulo">
        Canais Oficiais e Agendamento
      </h2>
      <nav className="rd-cards-stack" aria-label="Atalhos principais do consultório">
        {LINKBIO_ACTIONS.map((card) => {
          const href = sanitizeSafeUrl(card.href);
          const cls = card.highlight
            ? 'rd-action-card rd-reveal rd-action-card--primary text-white'
            : 'rd-action-card rd-reveal text-current';
          return (
            <a
              key={card.id}
              href={href}
              target={card.external ? '_blank' : undefined}
              rel={card.external ? 'noopener noreferrer' : undefined}
              className={cls}
              style={{ color: card.highlight ? '#ffffff' : '#1a283c' }}
              data-track-id={card.id}
              data-track-label={card.title}
              data-track-category={resolveCardCategory(card.icon)}
            >
              <span className="rd-action-card__icon" aria-hidden="true">
                <ActionSvgIcon kind={card.icon} />
              </span>
              <span className="rd-action-card__body">
                <span className="rd-action-card__head">
                  {card.highlight ? (
                    <span className="rd-action-card__title rd-roll-wrap">
                      <span className="rd-roll-text">{card.title}</span>
                      <span className="rd-roll-text is-clone" aria-hidden="true">
                        {card.title}
                      </span>
                    </span>
                  ) : (
                    <span className="rd-action-card__title">{card.title}</span>
                  )}
                  {card.badge ? <span className="rd-badge">{card.badge}</span> : null}
                </span>
                <span className="rd-action-card__sub">{card.subtitle}</span>
              </span>
              <svg
                className="rd-action-card__arrow"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" vectorEffect="non-scaling-stroke" />
              </svg>
            </a>
          );
        })}
      </nav>
    </section>
  );
}

export default LinkBioCards;
