import {
  computeScrollFunnelSteps,
  formatNumber,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type { PainelScrollFunnel } from '../../domain/painel/types';

interface Props {
  funnel: PainelScrollFunnel;
}

const STEP_COLORS: Record<25 | 50 | 75 | 100, string> = {
  25: '#0d3b4f',
  50: '#155e75',
  75: '#2b7a78',
  100: '#047857'
};

export default function PainelScrollFunnel({ funnel }: Props) {
  const steps = computeScrollFunnelSteps(funnel);

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <div>
          <h2 className="pn-card-title">Profundidade de Rolagem da Página</h2>
          <p className="pn-card-sub">
            {`${formatNumber(funnel.totalSessions)} sessões medidas entre 25% e 100% da página`}
          </p>
        </div>
      </div>

      <div className="pn-stack">
        {steps.map((step) => (
          <div key={step.depth} className="pn-funnel-row">
            <div className="pn-funnel-head">
              <div className="pn-funnel-label-wrap">
                <span className="pn-funnel-badge" style={{ backgroundColor: STEP_COLORS[step.depth] }}>
                  {`${step.depth}%`}
                </span>
                <span className="pn-row-title">{step.label}</span>
              </div>
              <span className="pn-row-metric">
                {`${formatNumber(step.sessions)} (${formatPercent(step.percent)})`}
              </span>
            </div>
            <div className="pn-bar-track">
              <div
                className="pn-bar-fill"
                style={{
                  width: `${Math.min(100, step.percent)}%`,
                  backgroundColor: STEP_COLORS[step.depth]
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
