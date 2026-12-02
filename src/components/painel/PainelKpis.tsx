import {
  evaluateWebVital,
  formatDelta,
  formatDuration,
  formatInt,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type { PainelMetricsResponse } from '../../domain/painel/types';

interface PainelKpisProps {
  data: PainelMetricsResponse;
}

export function PainelKpis({ data }: PainelKpisProps) {
  const { kpis, webVitals } = data;
  const pvDelta = formatDelta(kpis.deltas.pageviews);
  const ckDelta = formatDelta(kpis.deltas.clicks);
  const convDelta = formatDelta(kpis.deltas.conversions);
  const lcpEval = evaluateWebVital('lcp', webVitals.lcpMs);

  return (
    <section className="pn-kpi-grid" aria-label="Indicadores principais">
      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Visitas no LinkBio</p>
        <p className="pn-kpi-value">{formatInt(kpis.pageviews)}</p>
        <div className="pn-kpi-foot">
          <span>
            {formatInt(kpis.uniqueVisitors)}{' '}
            {kpis.uniqueVisitors === 1 ? 'visitante único' : 'visitantes únicos'}
          </span>
          <span className={`pn-delta pn-delta--${pvDelta.tone}`}>{pvDelta.text}</span>
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Cliques nos Links</p>
        <p className="pn-kpi-value">{formatInt(kpis.clicks)}</p>
        <div className="pn-kpi-foot">
          <span>CTR {formatPercent(kpis.ctrPercent)}</span>
          <span className={`pn-delta pn-delta--${ckDelta.tone}`}>{ckDelta.text}</span>
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Cliques em Agendamento</p>
        <p className="pn-kpi-value">{formatInt(kpis.conversions)}</p>
        <div className="pn-kpi-foot">
          <span>{formatPercent(kpis.conversionSharePercent)} dos cliques</span>
          <span className={`pn-delta pn-delta--${convDelta.tone}`}>{convDelta.text}</span>
        </div>
      </article>

      <article className="pn-kpi-card">
        <p className="pn-kpi-label">Tempo Médio e Velocidade</p>
        <p className="pn-kpi-value">{formatDuration(kpis.avgDurationSeconds)}</p>
        <div className="pn-kpi-foot">
          <span>Rolagem {formatPercent(kpis.avgScrollDepth)}</span>
          <span className={`pn-delta pn-delta--${lcpEval.rating === 'good' ? 'up' : 'flat'}`}>
            LCP {lcpEval.display}
          </span>
        </div>
      </article>
    </section>
  );
}

export default PainelKpis;
