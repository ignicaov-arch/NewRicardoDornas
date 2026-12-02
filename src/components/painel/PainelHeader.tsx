import { sanitizeSafeUrl } from '../../domain/links';

interface PainelHeaderProps {
  periodLabel: string;
  loading: boolean;
  exportHref: string;
  onRefresh: () => void;
  onLogout: () => void;
}

export function PainelHeader({
  periodLabel,
  loading,
  exportHref,
  onRefresh,
  onLogout
}: PainelHeaderProps) {
  const safeExport = sanitizeSafeUrl(exportHref);
  const csvDownloadPath = safeExport.startsWith('/') ? safeExport : '#';
  return (
    <header className="pn-header">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <h2 className="pn-gate-title" style={{ marginBottom: 0 }}>
            Performance do <em>LinkBio</em>
          </h2>
          <span className="rd-badge" style={{ background: '#ecfdf5', color: '#047857' }}>
            Acesso salvo
          </span>
        </div>
        <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem', color: 'var(--rd-ink-muted)' }}>
          Dr. Ricardo Dornas · Janela ativa: {periodLabel}
        </p>
      </div>

      <div className="pn-header__actions">
        <button type="button" className="pn-pill-btn" onClick={onRefresh} disabled={loading}>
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
            <path d="M21 12a9 9 0 1 1-2.64-6.36" vectorEffect="non-scaling-stroke" />
            <path d="M21 3v6h-6" vectorEffect="non-scaling-stroke" />
          </svg>
          <span>{loading ? 'Atualizando...' : 'Atualizar'}</span>
        </button>

        <a href={csvDownloadPath} className="pn-pill-btn" style={{ color: '#263A58' }}>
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
            <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span>Exportar CSV</span>
        </a>

        <a href="/linkbio" className="pn-pill-btn" style={{ color: '#154A63' }}>
          <span>Ver LinkBio</span>
        </a>

        <button type="button" className="pn-pill-btn pn-pill-btn--accent" onClick={onLogout}>
          <span>Bloquear painel</span>
        </button>
      </div>
    </header>
  );
}

export default PainelHeader;
