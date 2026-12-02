import {
  evaluateWebVital,
  formatDuration,
  formatNumber,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type { PainelMetricsResponse } from '../../domain/painel/types';

interface Props {
  kpis: PainelMetricsResponse['kpis'];
  webVitals: PainelMetricsResponse['webVitals'];
  scroll100Count: number;
}

function DeltaPill({ value }: { value: number }) {
  const cls = value > 0 ? 'pn-delta pn-delta--up' : value < 0 ? 'pn-delta pn-delta--down' : 'pn-delta pn-delta--flat';
  const sign = value > 0 ? '+' : '';
  return <span className={cls}>{`${sign}${formatPercent(value)}`}</span>;
}

export default function PainelKpis({ kpis, webVitals, scroll100Count }: Props) {
  const lcp = evaluateWebVital('lcp', webVitals.lcpMs);

  return (
    <section className="pn-kpi-grid" aria-label="Indicadores principais">
      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Visitas no LinkBio</p>
        <p className="pn-kpi-value">{formatNumber(kpis.pageviews)}</p>
        <div className="pn-kpi-foot">
          <span>{`${formatNumber(kpis.uniqueVisitors)} visitantes únicos`}</span>
          <DeltaPill value={kpis.deltas.pageviews} />
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Cliques nos Botões e Links</p>
        <p className="pn-kpi-value">{formatNumber(kpis.clicks)}</p>
        <div className="pn-kpi-foot">
          <span>{`CTR ${formatPercent(kpis.ctrPercent)}`}</span>
          <DeltaPill value={kpis.deltas.clicks} />
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Cliques no WhatsApp</p>
        <p className="pn-kpi-value pn-kpi-value--wa">{formatNumber(kpis.whatsappClicks)}</p>
        <div className="pn-kpi-foot">
          <span>{`${formatPercent(kpis.whatsappSharePercent)} dos cliques`}</span>
          <DeltaPill value={kpis.deltas.whatsapp} />
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Dúvidas (FAQ) e 100% Scroll</p>
        <p className="pn-kpi-value">{formatNumber(kpis.faqClicks)}</p>
        <div className="pn-kpi-foot">
          <span>{`${formatNumber(scroll100Count)} rolaram 100%`}</span>
          <span className="pn-delta pn-delta--flat">{`Média ${formatPercent(kpis.avgScrollDepth)}`}</span>
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Tempo Médio e LCP</p>
        <p className="pn-kpi-value">{formatDuration(kpis.avgDurationSeconds)}</p>
        <div className="pn-kpi-foot">
          <span>{`1º clique: ${formatDuration(kpis.avgTimeToClickSeconds)}`}</span>
          <span className={`pn-vital-badge pn-vital-badge--${lcp.rating}`}>{`LCP ${lcp.display}`}</span>
        </div>
      </article>
    </section>
  );
}
