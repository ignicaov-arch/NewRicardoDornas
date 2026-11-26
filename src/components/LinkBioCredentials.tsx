import { BRAND } from '../data/brand';
import { CREDENTIALS_LIST, PATIENT_REVIEWS } from '../data/linkbioData';

function FiveStars() {
  return (
    <span className="rd-stars" aria-label="5 de 5 estrelas">
      {[0, 1, 2, 3, 4].map((idx) => (
        <svg key={idx} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

export function LinkBioCredentials() {
  return (
    <>
      <section className="rd-panel rd-reveal" aria-labelledby="formacao-titulo">
        <h2 className="rd-section-heading" id="formacao-titulo">
          Formação Acadêmica e Hospitais
        </h2>
        <ul className="rd-cred-list">
          {CREDENTIALS_LIST.map((item) => (
            <li key={item} className="rd-cred-item">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#154A63"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ flexShrink: 0, marginTop: '2px' }}
              >
                <path d="M20 6L9 17l-5-5" vectorEffect="non-scaling-stroke" />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rd-panel rd-reveal" aria-labelledby="depoimentos-titulo">
        <h2 className="rd-section-heading" id="depoimentos-titulo">
          Opiniões de Pacientes ({BRAND.rating.display} no Google)
        </h2>
        <div className="rd-reviews-grid">
          {PATIENT_REVIEWS.map((review) => (
            <article key={review.author} className="rd-review-card">
              <FiveStars />
              <p className="rd-review-quote">“{review.quote}”</p>
              <p className="rd-review-author">
                {review.author} · {review.timeframe}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default LinkBioCredentials;
