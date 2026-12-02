import { BRAND } from '../data/brand';

export function LinkBioLocations() {
  const bhAddress = `${BRAND.addresses.bh.street}, Sala 504, ${BRAND.addresses.bh.neighborhood}, ${BRAND.addresses.bh.cityStateCep}`;
  const curveloAddress = `${BRAND.addresses.curvelo.street}, ${BRAND.addresses.curvelo.neighborhood}, ${BRAND.addresses.curvelo.cityStateCep}`;

  return (
    <section className="rd-panel rd-reveal" aria-labelledby="unidades-titulo">
      <h2 className="rd-section-heading" id="unidades-titulo">
        Unidades, Horários e Atendimento
      </h2>
      <div className="rd-table-wrap">
        <table className="rd-table">
          <thead>
            <tr>
              <th scope="col">Modalidade / Unidade</th>
              <th scope="col">Endereço</th>
              <th scope="col">Horários e Cobertura</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Belo Horizonte</strong>
              </td>
              <td>
                {BRAND.addresses.bh.street}, Sala 504 · {BRAND.addresses.bh.building.split(',')[0]} ·{' '}
                {BRAND.addresses.bh.neighborhood}
              </td>
              <td>
                {BRAND.addresses.bh.hours} · Particular (recibo para reembolso)
              </td>
            </tr>
            <tr>
              <td>
                <strong>Curvelo - MG</strong>
              </td>
              <td>
                {BRAND.addresses.curvelo.street} · {BRAND.addresses.curvelo.neighborhood} (
                {BRAND.addresses.curvelo.building})
              </td>
              <td>Particular e convênio Unimed (exclusivo na unidade Curvelo)</td>
            </tr>
            <tr>
              <td>
                <strong>Telemedicina</strong>
              </td>
              <td>Consulta por vídeo para todo o Brasil</td>
              <td>Agendamento on-line via Doctoralia ou WhatsApp</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="rd-copy-row">
        <button
          type="button"
          className="rd-copy-btn"
          data-copy-address={bhAddress}
          data-track-id="copiar-endereco-bh"
          data-track-label="Copiar Endereço BH"
          data-track-category="localizacao"
          aria-label="Copiar endereço do consultório em Belo Horizonte"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" vectorEffect="non-scaling-stroke" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="rd-copy-slider">
            <span>Copiar endereço BH</span>
            <span aria-hidden="true">Endereço BH copiado</span>
          </span>
        </button>

        <button
          type="button"
          className="rd-copy-btn"
          data-copy-address={curveloAddress}
          data-track-id="copiar-endereco-curvelo"
          data-track-label="Copiar Endereço Curvelo"
          data-track-category="localizacao"
          aria-label="Copiar endereço do consultório em Curvelo"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" vectorEffect="non-scaling-stroke" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="rd-copy-slider">
            <span>Copiar endereço Curvelo</span>
            <span aria-hidden="true">Endereço Curvelo copiado</span>
          </span>
        </button>
      </div>

      <p style={{ margin: '0.85rem 0 0', fontSize: '0.78rem', color: 'var(--rd-ink-muted)' }}>
        Informações atualizadas em{' '}
        <time dateTime={BRAND.updatedIso}>{BRAND.updatedDisplay}</time>.
      </p>
    </section>
  );
}

export default LinkBioLocations;
