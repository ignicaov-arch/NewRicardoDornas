import type { ReactNode } from 'react';
import { BRAND } from '../data/brand';

export function LinkBioProfile({ children }: { children?: ReactNode }) {
  return (
    <aside className="rd-profile-col" aria-label="Identificação médica oficial">
      <section className="rd-profile-card">
        <div className="rd-avatar-frame rd-hero-parallax">
          <img
            src="/img/dr-ricardo-hero.webp"
            alt="Retrato do Dr. Ricardo Menezes Dornas, Médico Neurologista"
            width={120}
            height={120}
            fetchPriority="high"
            loading="eager"
            className="rd-avatar-img"
          />
        </div>

        <div className="rd-status-pill">
          <span className="rd-status-dot" data-schedule-dot aria-hidden="true" />
          <span data-schedule-label>Consultar disponibilidade com a secretaria</span>
        </div>

        {children}

        <p className="rd-crm-line">
          {BRAND.crm} · {BRAND.rqe} (Neurologia)
        </p>

        <p className="rd-answer-first">
          <strong>Síntese clínica:</strong> {BRAND.fullName} atua em Belo Horizonte, Curvelo e
          Telemedicina no diagnóstico e tratamento de enxaqueca crônica, doença de Parkinson,
          tremores, alterações de memória, Alzheimer e TDAH.
        </p>

        <ul className="rd-proof-list">
          <li className="rd-proof-item">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="#b47b19"
              stroke="none"
              aria-hidden="true"
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
            </svg>
            <span>
              {BRAND.rating.display} no Google ({BRAND.rating.count} avaliações)
            </span>
          </li>
          <li className="rd-proof-item">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="#00897b"
              stroke="none"
              aria-hidden="true"
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
            </svg>
            <span>
              {BRAND.doctoraliaRating.display} na Doctoralia ({BRAND.doctoraliaRating.count}{' '}
              pacientes)
            </span>
          </li>
          <li className="rd-proof-item">{BRAND.instagramFollowers} no Instagram</li>
          <li className="rd-proof-item">BH · Curvelo · On-line</li>
        </ul>
      </section>
    </aside>
  );
}

export default LinkBioProfile;
