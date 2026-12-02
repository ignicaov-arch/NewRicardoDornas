import {
  formatCategoryLabel,
  formatInt,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type { LinkRankingItem } from '../../domain/painel/types';

interface PainelLinkRankingProps {
  items: LinkRankingItem[];
  selectedButtonId: string;
  onSelectButton: (buttonId: string) => void;
}

export function PainelLinkRanking({
  items,
  selectedButtonId,
  onSelectButton
}: PainelLinkRankingProps) {
  const maxClicks = Math.max(1, ...items.map((item) => item.clicks));

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <h2 className="pn-card-title">Cliques por Canal do LinkBio</h2>
        {selectedButtonId !== 'all' ? (
          <button
            type="button"
            className="pn-chip"
            style={{ minHeight: '36px', fontSize: '0.78rem', padding: '0.25rem 0.75rem' }}
            onClick={() => onSelectButton('all')}
          >
            Mostrar todos
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="pn-empty">
          <p style={{ margin: '0 0 0.35rem', fontWeight: 700, color: 'var(--rd-navy)' }}>
            Ainda sem cliques neste recorte
          </p>
          <p style={{ margin: 0, fontSize: '0.84rem' }}>
            Assim que visitantes interagirem com os links do LinkBio, o ranking aparecerá aqui.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.45rem' }}>
          {items.map((item) => {
            const widthPct = Math.max(4, Math.round((item.clicks / maxClicks) * 100));
            const isSelected = selectedButtonId === item.buttonId;
            return (
              <button
                key={item.buttonId}
                type="button"
                className={`pn-bar-row${isSelected ? ' is-selected' : ''}`}
                onClick={() => onSelectButton(isSelected ? 'all' : item.buttonId)}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    fontSize: '0.85rem'
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--rd-navy)' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--rd-teal)', whiteSpace: 'nowrap' }}>
                    {formatInt(item.clicks)} ({formatPercent(item.sharePercent)})
                  </span>
                </div>
                <div className="pn-bar-track">
                  <div className="pn-bar-fill" style={{ width: `${widthPct}%` }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--rd-ink-muted)' }}>
                  {formatCategoryLabel(item.category)} · Tempo médio até clique: {item.avgTimeSec}s
                </span>
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}

export default PainelLinkRanking;
