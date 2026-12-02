import { useState, type FormEvent } from 'react';
import { authenticatePainel } from '../../api/painelApi';

interface PainelAuthGateProps {
  onAuthenticated: () => void;
}

export function PainelAuthGate({ onAuthenticated }: PainelAuthGateProps) {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) {
      setErrorMsg('Digite o token de acesso para continuar.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const result = await authenticatePainel(trimmed);
    setSubmitting(false);
    if (result.ok) {
      setToken('');
      onAuthenticated();
      return;
    }
    setErrorMsg(result.error || 'Token inválido.');
  }

  return (
    <div className="pn-gate-wrap">
      <section className="pn-gate-card" aria-labelledby="pn-gate-heading">
        <div className="pn-gate-brand">
          <img
            src="/img/logo-color.webp"
            alt="Logotipo Dr. Ricardo Dornas Neurologista"
            width={136}
            height={30}
            style={{ height: '28px', width: 'auto', display: 'block' }}
          />
        </div>

        <h2 className="pn-gate-title" id="pn-gate-heading">
          Painel de <em>Performance</em>
        </h2>
        <p className="pn-gate-sub">
          Informe o token de acesso do consultório para visualizar visitas, cliques e velocidade do
          LinkBio. O acesso permanece salvo neste computador.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="pn-field-label" htmlFor="pn-token-input">
            Token de acesso
          </label>
          <div className="pn-token-row">
            <input
              id="pn-token-input"
              name="token"
              type={showToken ? 'text' : 'password'}
              className="pn-input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Digite o token"
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
            <button
              type="button"
              className="pn-eye-btn"
              onClick={() => setShowToken((prev) => !prev)}
              aria-label={showToken ? 'Ocultar token' : 'Mostrar token'}
            >
              <svg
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
                <path
                  d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
                  vectorEffect="non-scaling-stroke"
                />
                <circle cx="12" cy="12" r="3" vectorEffect="non-scaling-stroke" />
              </svg>
            </button>
          </div>

          {errorMsg ? (
            <div className="pn-error-box" role="alert">
              {errorMsg}
            </div>
          ) : null}

          <button type="submit" className="pn-btn-primary" disabled={submitting}>
            <span>{submitting ? 'Validando acesso...' : 'Desbloquear painel'}</span>
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <a
            href="/linkbio"
            style={{
              color: '#154A63',
              fontSize: '0.86rem',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            Voltar ao LinkBio oficial
          </a>
        </div>
      </section>
    </div>
  );
}

export default PainelAuthGate;
