import { sanitizeUrl } from '../../domain/painel/metricsSelectors';
import type { ReviewsHealthSnapshot } from '../../domain/painel/types';

interface Props {
  period?: { from: string; to: string };
  reviewsHealth: ReviewsHealthSnapshot | null;
  exportUrl: string;
  loading: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

export default function PainelHeader({
  period,
  reviewsHealth,
  exportUrl,
  loading,
  onRefresh,
  onLogout
}: Props) {
  const safeTarget = sanitizeUrl(exportUrl);

  return (
    <header className="pn-header">
      <div>
        <div className="pn-title-row">
          <h2 className="pn-title">
            Performance do <em>LinkBio</em>
          </h2>
          <span className="pn-pill-badge">Acesso salvo neste aparelho</span>
        </div>
        <p className="pn-sub">
          {period
            ? `Dr. Ricardo Dornas · Janela ativa: ${period.from} até ${period.to}`
            : 'Carregando métricas de visitas, cliques, rolagem e origens...'}
          {reviewsHealth?.rating && reviewsHealth.userRatingCount > 0
            ? ` · Avaliações Google: ${reviewsHealth.rating.toFixed(1)}★ (${reviewsHealth.userRatingCount})`
            : ''}
        </p>
      </div>

      <div className="pn-toolbar">
        <div className="pn-toolbar-group" aria-label="Ações dos dados">
          <button type="button" className="pn-pill-btn" onClick={onRefresh} disabled={loading}>
            {loading ? 'Atualizando...' : 'Atualizar'}
          </button>
          <a href={safeTarget} className="pn-pill-btn">
            Exportar CSV
          </a>
          <a href="/linkbio" className="pn-pill-btn pn-pill-btn--accent">
            Ver LinkBio
          </a>
        </div>

        <span className="pn-toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className="pn-lock-btn"
          onClick={onLogout}
          title="Sair desta sessão e exigir o token novamente"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>Bloquear painel</span>
        </button>
      </div>
    </header>
  );
}
