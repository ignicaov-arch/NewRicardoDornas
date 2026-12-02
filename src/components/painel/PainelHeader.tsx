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
          <span className="pn-pill-badge">Acesso salvo</span>
        </div>
        <p className="pn-sub">
          {period
            ? `Dr. Ricardo Dornas · Janela ativa: ${period.from} até ${period.to}`
            : 'Carregando métricas de visitas, cliques, rolagem e origens...'}
          {reviewsHealth?.rating && reviewsHealth.userRatingCount > 0
            ? ` · Google Reviews: ${reviewsHealth.rating.toFixed(1)}★ (${reviewsHealth.userRatingCount})`
            : ''}
        </p>
      </div>

      <div className="pn-toolbar">
        <button type="button" className="pn-pill-btn" onClick={onRefresh} disabled={loading}>
          {loading ? 'Atualizando...' : 'Atualizar'}
        </button>
        <a href={safeTarget} className="pn-pill-btn">
          Exportar CSV
        </a>
        <a href="/linkbio" className="pn-pill-btn">
          Ver LinkBio
        </a>
        <button type="button" className="pn-pill-btn pn-pill-btn--accent" onClick={onLogout}>
          Bloquear painel
        </button>
      </div>
    </header>
  );
}
