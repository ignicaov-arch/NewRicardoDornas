import { useState } from 'react';
import {
  formatDuration,
  formatNumber,
  formatPercent,
  mergeLinkCatalogWithRanking
} from '../../domain/painel/metricsSelectors';
import type { PainelLinkMetric } from '../../domain/painel/types';

interface Props {
  links: PainelLinkMetric[];
  selectedButtonId: string;
  onSelectButton: (buttonId: string) => void;
}

type LinkTab = 'all' | 'active' | 'whatsapp';

export default function PainelLinkRanking({ links, selectedButtonId, onSelectButton }: Props) {
  const [tab, setTab] = useState<LinkTab>('all');
  const fullCatalog = mergeLinkCatalogWithRanking(links);
  const filtered = fullCatalog.filter((item) => {
    if (tab === 'active') return item.clicks > 0;
    if (tab === 'whatsapp') return item.isWhatsapp;
    return true;
  });
  const maxClicks = Math.max(1, ...fullCatalog.map((item) => item.clicks));

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <div>
          <h2 className="pn-card-title">Cliques em Cada Botão e Link</h2>
          <p className="pn-card-sub">
            {`Todos os ${fullCatalog.length} botões e links do LinkBio · toque em qualquer um para filtrar o painel`}
          </p>
        </div>

        <div className="pn-seg-tabs" role="tablist" aria-label="Filtrar botões">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`pn-seg-tab${tab === 'all' ? ' is-active' : ''}`}
            onClick={() => setTab('all')}
          >
            {`Todos (${fullCatalog.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'active'}
            className={`pn-seg-tab${tab === 'active' ? ' is-active' : ''}`}
            onClick={() => setTab('active')}
          >
            Com cliques
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'whatsapp'}
            className={`pn-seg-tab${tab === 'whatsapp' ? ' is-active' : ''}`}
            onClick={() => setTab('whatsapp')}
          >
            WhatsApp
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="pn-empty">Nenhum botão com cliques neste filtro ainda.</div>
      ) : (
        <div className="pn-links-grid">
          {filtered.map((item) => {
            const pctWidth = item.clicks > 0 ? Math.max(4, Math.round((item.clicks / maxClicks) * 100)) : 0;
            const isSelected = selectedButtonId === item.buttonId;
            return (
              <button
                key={item.buttonId}
                type="button"
                className={`pn-bar-row${isSelected ? ' is-selected' : ''}`}
                onClick={() => onSelectButton(isSelected ? 'all' : item.buttonId)}
              >
                <div className="pn-row-top">
                  <span className="pn-row-left">
                    <span className="pn-row-title">{item.label}</span>
                    {item.isWhatsapp && <span className="pn-wa-tag">WhatsApp</span>}
                  </span>
                  <span className="pn-row-metric">
                    {item.clicks > 0
                      ? `${formatNumber(item.clicks)} (${formatPercent(item.sharePercent)}) · ${formatDuration(item.avgTimeSec)}`
                      : '0 cliques'}
                  </span>
                </div>
                <div className="pn-bar-track">
                  <div
                    className="pn-bar-fill"
                    style={{
                      width: `${pctWidth}%`,
                      backgroundColor: item.isWhatsapp ? '#047857' : undefined
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
