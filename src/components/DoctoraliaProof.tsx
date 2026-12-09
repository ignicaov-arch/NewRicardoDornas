import { BRAND } from '../data/brand';
import { VERIFIED_DOCTORALIA_REVIEWS, type DoctoraliaReviewItem } from '../data/doctoraliaReviews';
import { sanitizeSafeUrl } from '../domain/links';

const DOC_AVATAR_COLORS = ['#0d7a6c', '#154a63', '#0f5953', '#263a58', '#11695e'];

function DoctoraliaMarkSvg({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="11" fill="#00b39b" />
      <path d="M12 6.2v11.6M6.8 9.2l10.4 5.6M17.2 9.2L6.8 14.8" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function DoctoraliaStarsRow({ size = 13 }: { size?: number }) {
  return (
    <span className="gmaps-stars" aria-label="5 de 5 estrelas">
      {[0, 1, 2, 3, 4].map((idx) => (
        <svg key={idx} width={size} height={size} viewBox="0 0 24 24" fill="#00b39b" aria-hidden="true">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

function DoctoraliaReviewCard({
  review,
  index,
  isClone = false
}: {
  review: DoctoraliaReviewItem;
  index: number;
  isClone?: boolean;
}) {
  const initial = review.authorName.trim().charAt(0).toUpperCase() || 'P';
  const fallbackBg = DOC_AVATAR_COLORS[index % DOC_AVATAR_COLORS.length];

  return (
    <article
      className="review-card review-card--compact review-card--doctoralia"
      tabIndex={isClone ? -1 : 0}
      role="button"
      data-source="doctoralia"
      data-track-id="ler-depoimento-doctoralia"
      data-track-label="Depoimento Doctoralia (Carrossel)"
      data-track-category="prova_social"
      aria-hidden={isClone ? 'true' : undefined}
      aria-label={isClone ? undefined : `Ler avaliação completa de ${review.authorName} na Doctoralia`}
      data-clone={isClone ? 'true' : undefined}
      data-author={review.authorName}
      data-badge={review.verifiedTag}
      data-time={review.dateLabel}
      data-full-text={review.text}
    >
      <div className="gmaps-card-top">
        <div className="gmaps-author-wrap">
          <span className="gmaps-avatar-fallback" style={{ backgroundColor: fallbackBg }}>
            {initial}
          </span>
          <div className="gmaps-author-meta">
            <span className="gmaps-author-name">{review.authorName}</span>
            <span className="gmaps-author-sub">{review.verifiedTag}</span>
          </div>
        </div>
        <DoctoraliaMarkSvg size={16} />
      </div>

      <div className="gmaps-rating-row">
        <DoctoraliaStarsRow size={13} />
        <span className="gmaps-time">{review.dateLabel}</span>
      </div>

      <p className="gmaps-text">{review.text}</p>
    </article>
  );
}

export function DoctoraliaProof() {
  const safeTarget = sanitizeSafeUrl(BRAND.doctoraliaUrl);

  return (
    <section
      className="rd-panel rd-reviews-panel rd-reveal rd-doctoralia"
      aria-labelledby="doctoralia-titulo"
      data-doctoralia-reviews
      data-reviews-layout="single"
    >
      <div className="rd-doctoralia__head">
        <div className="rd-doctoralia__brand">
          <img
            src="/img/doctoralia-logo.webp"
            alt="Logotipo Doctoralia"
            width={208}
            height={192}
            loading="lazy"
            decoding="async"
            className="rd-doctoralia__logo"
          />
          <div>
            <h2 className="rd-section-heading rd-doctoralia__title" id="doctoralia-titulo">
              Avaliações na Doctoralia
            </h2>
            <p className="rd-doctoralia__sub">
              Nota {BRAND.doctoraliaRating.display} com {BRAND.doctoraliaRating.count} avaliações de
              pacientes
            </p>
          </div>
        </div>

        <a
          href={safeTarget}
          target="_blank"
          rel="noopener noreferrer"
          className="rd-nav-pill text-current"
          style={{ color: '#0d5b52' }}
          data-track-id="doctoralia-pontos-fortes"
          data-track-label="Ver Perfil na Doctoralia (255 Avaliações)"
          data-track-category="prova_social"
        >
          <span>Ver na Doctoralia</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M9 7h8v8" vectorEffect="non-scaling-stroke" />
          </svg>
        </a>
      </div>

      <div className="rd-doctoralia__body">
        <div className="rd-doctoralia__shot-frame">
          <img
            src="/img/doctoralia-pontos-fortes.webp"
            alt="Pontos fortes do Dr. Ricardo Dornas na Doctoralia: nota 5.0 em 255 pacientes, 91% destacam explicações detalhadas e 90% destacam atenção durante a consulta"
            width={249}
            height={201}
            loading="lazy"
            decoding="async"
            className="rd-doctoralia__shot"
          />
        </div>

        <div className="rd-doctoralia__highlights">
          <div className="rd-doctoralia__stat">
            <strong>5,0 ★</strong>
            <span>Avaliação média de 255 pacientes verificados</span>
          </div>
          <div className="rd-doctoralia__stat">
            <strong>91%</strong>
            <span>Destacam explicações detalhadas durante o atendimento</span>
          </div>
          <div className="rd-doctoralia__stat">
            <strong>90%</strong>
            <span>Elogiam a atenção e o cuidado durante a consulta</span>
          </div>
        </div>
      </div>

      <div className="rd-doctoralia__reviews-head">
        <p className="rd-reviews-sub">
          Depoimentos verificados na Doctoralia. Passe o cursor para pausar ou toque no card para ler completo.
        </p>
      </div>

      <div className="testimonials-marquee-container marquee-single marquee-doctoralia" aria-label="Depoimentos verificados da Doctoralia">
        <div className="marquee-row marquee-rtl" aria-label="Avaliações da Doctoralia em fileira única">
          <div className="marquee-track" data-doctoralia-row="1">
            {VERIFIED_DOCTORALIA_REVIEWS.map((review, index) => (
              <DoctoraliaReviewCard key={review.reviewId} review={review} index={index} />
            ))}
            {VERIFIED_DOCTORALIA_REVIEWS.map((review, index) => (
              <DoctoraliaReviewCard key={`${review.reviewId}-clone`} review={review} index={index} isClone />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DoctoraliaProof;
