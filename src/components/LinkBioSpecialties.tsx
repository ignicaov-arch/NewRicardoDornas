import { CLINICAL_SPECIALTIES } from '../data/linkbioData';
import { sanitizeSafeUrl } from '../domain/links';

export function LinkBioSpecialties() {
  return (
    <section aria-labelledby="atuacao-clinica-titulo">
      <h2 className="rd-section-heading" id="atuacao-clinica-titulo">
        Áreas de Atuação Neurológica
      </h2>
      <div className="rd-bento-grid">
        {CLINICAL_SPECIALTIES.map((item) => (
          <a
            key={item.id}
            href={sanitizeSafeUrl(item.href)}
            target="_blank"
            rel="noopener noreferrer"
            className="rd-specialty-card rd-reveal text-current"
            style={{ color: '#1a283c' }}
            data-track-id={`especialidade-${item.id}`}
            data-track-label={`Especialidade: ${item.title}`}
            data-track-category="especialidade"
          >
            <div className="rd-specialty-card__media">
              <img
                src={item.img}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
                className="rd-specialty-card__img"
              />
            </div>
            <span className="rd-specialty-card__title">{item.title}</span>
            <span className="rd-specialty-card__cap">{item.caption}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default LinkBioSpecialties;
