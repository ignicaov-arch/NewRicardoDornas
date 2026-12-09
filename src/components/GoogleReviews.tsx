import { BRAND } from '../data/brand';
import { VERIFIED_GOOGLE_REVIEWS, type GoogleReviewItem } from '../data/googleReviews';
import { sanitizeSafeUrl } from '../domain/links';

const AVATAR_COLORS = ['#154a63', '#263a58', '#5b4d35', '#742751', '#0f5953'];

function GoogleMarkSvg({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function FiveStarsRow({ size = 14 }: { size?: number }) {
  return (
    <span className="gmaps-stars" aria-label="5 de 5 estrelas">
      {[0, 1, 2, 3, 4].map((idx) => (
        <svg key={idx} width={size} height={size} viewBox="0 0 24 24" fill="#FBBC04" aria-hidden="true">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

function ReviewCard({ review, index, isClone = false }: { review: GoogleReviewItem; index: number; isClone?: boolean }) {
  const initial = review.authorName.trim().charAt(0).toUpperCase() || 'A';
  const fallbackBg = AVATAR_COLORS[index % AVATAR_COLORS.length];

  return (
    <article
      className="review-card review-card--compact"
      tabIndex={isClone ? -1 : 0}
      role="button"
      data-source="google"
      data-track-id="ler-depoimento-google"
      data-track-label="Depoimento de Paciente (Carrossel)"
      data-track-category="prova_social"
      aria-hidden={isClone ? 'true' : undefined}
      aria-label={isClone ? undefined : `Ler avaliação completa de ${review.authorName}`}
      data-clone={isClone ? 'true' : undefined}
      data-author={review.authorName}
      data-badge={review.guideBadge}
      data-time={review.relativeTime}
      data-full-text={review.text}
    >
      <div className="gmaps-card-top">
        <div className="gmaps-author-wrap">
          {review.authorPhoto ? (
            <img
              src={review.authorPhoto}
              alt={`Foto de ${review.authorName}`}
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="gmaps-avatar"
              data-avatar-bg={fallbackBg}
              data-avatar-initial={initial}
            />
          ) : (
            <span className="gmaps-avatar-fallback" style={{ backgroundColor: fallbackBg }}>
              {initial}
            </span>
          )}
          <div className="gmaps-author-meta">
            <span className="gmaps-author-name">{review.authorName}</span>
            <span className="gmaps-author-sub">{review.guideBadge}</span>
          </div>
        </div>
        <GoogleMarkSvg size={16} />
      </div>

      <div className="gmaps-rating-row">
        <FiveStarsRow size={13} />
        <span className="gmaps-time">{review.relativeTime}</span>
      </div>

      <p className="gmaps-text">{review.text}</p>
    </article>
  );
}

export function GoogleReviews() {
  const reviewsHref = sanitizeSafeUrl(BRAND.googleReviewsUrl);

  return (
    <>
      <section
        id="depoimentos"
        className="rd-panel rd-reviews-panel rd-reveal testimonials-section testimonials-section--linkbio"
        aria-labelledby="depoimentos-titulo"
        data-google-reviews
        data-reviews-layout="single"
        data-max-reviews="20"
      >
        <div className="rd-reviews-head">
          <div className="rd-reviews-head__info">
            <span className="rd-reviews-badge" data-reviews-badge>
              <GoogleMarkSvg size={15} />
              <span>
                Avaliações Google · {BRAND.rating.display} ({BRAND.rating.count} avaliações)
              </span>
            </span>
            <h2 className="rd-section-heading" id="depoimentos-titulo" style={{ marginTop: '0.55rem', marginBottom: '0.2rem' }}>
              Depoimentos no Google Maps
            </h2>
            <p className="rd-reviews-sub">
              Relatos verificados no Google. Passe o cursor para pausar ou toque no card para ler completo.
            </p>
          </div>

          <a
            href={reviewsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rd-nav-pill text-current"
            style={{ color: '#154A63' }}
            data-track-id="ver-avaliacoes-google"
            data-track-label="Ver Avaliações no Google"
            data-track-category="prova_social"
          >
            <span>Ver no Google</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" vectorEffect="non-scaling-stroke" />
            </svg>
          </a>
        </div>

        <div className="testimonials-marquee-container marquee-single" aria-label="Depoimentos verificados do Google">
          <div className="marquee-row marquee-rtl" aria-label="Avaliações do Google em fileira única">
            <div className="marquee-track" data-reviews-row="1">
              {VERIFIED_GOOGLE_REVIEWS.map((review, index) => (
                <ReviewCard key={review.reviewId} review={review} index={index} />
              ))}
              {VERIFIED_GOOGLE_REVIEWS.map((review, index) => (
                <ReviewCard key={`${review.reviewId}-clone`} review={review} index={index} isClone />
              ))}
            </div>
          </div>
        </div>

        <div className="reviews-static-grid" data-reviews-static hidden />
      </section>

      <div className="review-lightbox-modal" id="reviewLightbox" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Avaliação completa do Google Maps">
        <div className="review-lightbox-backdrop" id="reviewLightboxBackdrop" />
        <div className="review-lightbox-container" data-lenis-prevent>
          <button type="button" className="review-lightbox-close" id="reviewLightboxClose" aria-label="Fechar ampliação">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" vectorEffect="non-scaling-stroke" />
              <line x1="6" y1="6" x2="18" y2="18" vectorEffect="non-scaling-stroke" />
            </svg>
          </button>
          <div className="review-lightbox-card">
            <div className="review-lightbox-header">
              <span className="review-lightbox-badge">
                <span id="reviewLightboxGoogleIcon"><GoogleMarkSvg size={16} /></span>
                <span id="reviewLightboxDoctoraliaIcon" hidden>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#00b39b" /><path d="M12 6.2v11.6M6.8 9.2l10.4 5.6M17.2 9.2L6.8 14.8" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" /></svg>
                </span>
                <span id="reviewLightboxBadgeText">Avaliação Verificada · Google Maps</span>
              </span>
              <FiveStarsRow size={15} />
            </div>
            <div className="review-lightbox-body" id="reviewLightboxBody">
              <img src="" alt="Avaliação do Google Ampliada" id="reviewLightboxImg" className="review-lightbox-img" hidden />
              <div id="reviewLightboxRich" className="review-lightbox-rich" hidden />
            </div>
            <p className="review-lightbox-hint">Toque fora ou pressione ESC para fechar</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default GoogleReviews;
