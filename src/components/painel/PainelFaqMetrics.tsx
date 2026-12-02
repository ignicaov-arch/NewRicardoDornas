import {
  formatNumber,
  formatPercent,
  mergeFaqCatalogWithRanking
} from '../../domain/painel/metricsSelectors';

interface Props {
  faqRanking: Array<{ faqId: string; question: string; clicks: number }>;
}

export default function PainelFaqMetrics({ faqRanking }: Props) {
  const rows = mergeFaqCatalogWithRanking(faqRanking);
  const totalFaqClicks = rows.reduce((sum, item) => sum + item.clicks, 0);
  const maxClicks = Math.max(1, ...rows.map((item) => item.clicks));

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <div>
          <h2 className="pn-card-title">Dúvidas Frequentes Mais Clicadas (FAQ)</h2>
          <p className="pn-card-sub">
            {`${formatNumber(totalFaqClicks)} aberturas registradas nas 5 perguntas frequentes do LinkBio`}
          </p>
        </div>
      </div>

      <div className="pn-stack">
        {rows.map((item) => {
          const widthPct = item.clicks > 0 ? Math.max(5, Math.round((item.clicks / maxClicks) * 100)) : 0;
          return (
            <div key={item.faqId} className="pn-funnel-row">
              <div className="pn-faq-head">
                <span className="pn-faq-question">{item.question}</span>
                <span className="pn-faq-count">
                  {`${formatNumber(item.clicks)} (${formatPercent(item.sharePercent)})`}
                </span>
              </div>
              <div className="pn-bar-track">
                <div className="pn-bar-fill" style={{ width: `${widthPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
