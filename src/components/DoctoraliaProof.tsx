import { BRAND } from '../data/brand';
import { sanitizeSafeUrl } from '../domain/links';

export function DoctoraliaProof() {
  const safeTarget = sanitizeSafeUrl(BRAND.doctoraliaUrl);

  return (
    <section className="rd-panel rd-reveal rd-doctoralia" aria-labelledby="doctoralia-titulo">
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
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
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
    </section>
  );
}

export default DoctoraliaProof;
