import { formatDayLabel, formatNumber } from '../../domain/painel/metricsSelectors';
import type { PainelDailyPoint } from '../../domain/painel/types';

interface Props {
  series: PainelDailyPoint[];
}

function buildPolyline(points: Array<{ x: number; y: number }>): string {
  return points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
}

export default function PainelTrendChart({ series }: Props) {
  const width = 620;
  const height = 220;
  const padX = 32;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const maxVal = Math.max(
    4,
    ...series.map((d) => Math.max(d.pageviews, d.clicks, d.whatsappClicks))
  );
  const stepX = series.length > 1 ? plotW / (series.length - 1) : 0;

  const visitPts = series.map((d, idx) => ({
    x: padX + (series.length === 1 ? plotW / 2 : idx * stepX),
    y: padY + plotH - (d.pageviews / maxVal) * plotH
  }));
  const clickPts = series.map((d, idx) => ({
    x: padX + (series.length === 1 ? plotW / 2 : idx * stepX),
    y: padY + plotH - (d.clicks / maxVal) * plotH
  }));
  const waPts = series.map((d, idx) => ({
    x: padX + (series.length === 1 ? plotW / 2 : idx * stepX),
    y: padY + plotH - (d.whatsappClicks / maxVal) * plotH
  }));

  const labelStep = Math.max(1, Math.ceil(series.length / 7));
  const latest = series.at(-1);

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <div>
          <h2 className="pn-card-title">Evolução Diária: Visitas, Cliques e WhatsApp</h2>
          {latest && (
            <p className="pn-card-sub">
              {`${formatDayLabel(latest.day)}: ${formatNumber(latest.pageviews)} visitas · ${formatNumber(latest.clicks)} cliques · ${formatNumber(latest.whatsappClicks)} WhatsApp`}
            </p>
          )}
        </div>
        <div className="pn-legend">
          <span className="pn-legend-item">
            <span className="pn-dot" style={{ backgroundColor: '#0d3b4f' }} aria-hidden="true" />
            Visitas
          </span>
          <span className="pn-legend-item">
            <span className="pn-dot" style={{ backgroundColor: '#b8a99a' }} aria-hidden="true" />
            Cliques
          </span>
          <span className="pn-legend-item">
            <span className="pn-dot" style={{ backgroundColor: '#047857' }} aria-hidden="true" />
            WhatsApp
          </span>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="pn-empty">Sem visitas registradas no período selecionado.</div>
      ) : (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="pn-chart-svg"
          role="img"
          aria-label="Gráfico de evolução diária de visitas, cliques e WhatsApp"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = padY + plotH - ratio * plotH;
            return (
              <g key={ratio}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="rgba(16,47,68,0.08)" strokeDasharray="3 3" />
                <text x={padX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                  {Math.round(ratio * maxVal)}
                </text>
              </g>
            );
          })}

          {visitPts.length > 1 && (
            <polyline fill="none" stroke="#0d3b4f" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" points={buildPolyline(visitPts)} />
          )}
          {clickPts.length > 1 && (
            <polyline fill="none" stroke="#b8a99a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" points={buildPolyline(clickPts)} />
          )}
          {waPts.length > 1 && (
            <polyline fill="none" stroke="#047857" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={buildPolyline(waPts)} />
          )}

          {visitPts.map((pt, idx) => (
            <g key={series[idx].day}>
              <circle cx={pt.x} cy={pt.y} r="3.5" fill="#0d3b4f" />
              <circle cx={clickPts[idx].x} cy={clickPts[idx].y} r="3" fill="#b8a99a" />
              <circle cx={waPts[idx].x} cy={waPts[idx].y} r="3" fill="#047857" />
              {(idx % labelStep === 0 || idx === series.length - 1) && (
                <text x={pt.x} y={height - 3} textAnchor="middle" fontSize="10" fill="#263a58">
                  {formatDayLabel(series[idx].day)}
                </text>
              )}
            </g>
          ))}
        </svg>
      )}
    </article>
  );
}
