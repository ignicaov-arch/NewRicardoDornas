export function CookieConsent() {
  return (
    <aside
      id="rd-lgpd-bar"
      className="rd-cookie-bar"
      data-lenis-prevent
      hidden
      aria-label="Preferências de privacidade LGPD"
    >
      <p style={{ margin: '0 0 0.45rem', fontWeight: 700, fontSize: '0.92rem', color: '#263A58' }}>
        Privacidade e Preferências (LGPD)
      </p>
      <p style={{ margin: '0 0 0.7rem', fontSize: '0.82rem', color: '#46576c', lineHeight: 1.48 }}>
        Utilizamos apenas recursos essenciais de funcionamento. Você pode aceitar preferências
        locais e métricas anônimas em um clique ou personalizar suas escolhas.{' '}
        <a
          href="/politica-de-privacidade"
          style={{ color: '#154A63', fontWeight: 700, textDecoration: 'underline' }}
        >
          Ler Política de Privacidade
        </a>
        .
      </p>

      <div className="rd-cookie-actions">
        <button type="button" id="rd-lgpd-accept-all" className="rd-cookie-btn rd-cookie-btn--primary">
          Aceitar todos
        </button>
        <button type="button" id="rd-lgpd-essential" className="rd-cookie-btn">
          Somente essenciais
        </button>
      </div>

      <details className="rd-cookie-details">
        <summary className="rd-cookie-summary">Personalizar preferências</summary>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.82rem', marginTop: '0.45rem' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
            <input id="rd-lgpd-pref" type="checkbox" defaultChecked={false} />
            <span>Preferências locais</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
            <input id="rd-lgpd-analytics" type="checkbox" defaultChecked={false} />
            <span>Métricas agregadas</span>
          </label>
        </div>
        <div className="rd-cookie-actions" style={{ marginTop: '0.6rem' }}>
          <button type="button" id="rd-lgpd-accept" className="rd-cookie-btn">
            Salvar preferências
          </button>
        </div>
      </details>
    </aside>
  );
}

export default CookieConsent;
