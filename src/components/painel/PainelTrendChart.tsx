import { useState } from 'react';
import { formatDayLabel, formatInt } from '../../domain/painel/metricsSelectors';
import type { DailySeriesPoint } from '../../domain/painel/types';

interface PainelTrendChartProps {
  series: DailySeriesPoint[];
}

export function PainelTrendChart({ series }: PainelTrendChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const points = series.length ? series : [{ day: '-', pageviews: 0, clicks: 0 }];
  const maxVal = Math.max(4, ...points.flatMap((p) => [p.pageviews, p.clicks]));

  const w = 640;
  const h = 230;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (i: number) =>
    points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
  const toY = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const pvPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.pageviews).toFixed(1)}`).join(' ');
  const ckPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.clicks).toFixed(1)}`).join(' ');
  const areaPath = `${pvPath} L${toX(points.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${toX(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const selected = activeIdx !== null ? points[activeIdx] : points[points.length - 1];
  const labelStep = Math.max(1, Math.ceil(points.length / 6));

  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <div>
          <h2 className="pn-card-title">Evolução Diária de Visitas e Cliques</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--rd-ink-muted)' }}>
            {selected.day !== '-'
              ? `${formatDayLabel(selected.day)}: ${formatInt(selected.pageviews)} visitas · ${formatInt(selected.clicks)} cliques`
              : 'Sem registros no período'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.78rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#154A63' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '999px', background: '#154A63' }} />
            Visitas
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#5b4d35' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '999px', background: '#BFB297' }} />
            Cliques
          </span>
        </div>
      </div>

      <svg
        width="640"
        height="230"
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="Gráfico de evolução diária de visitas e cliques no LinkBio"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padT + plotH - ratio * plotH;
          const val = Math.round(ratio * maxVal);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke="rgba(38, 58, 88, 0.1)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#46576c">
                {val}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="rgba(21, 74, 99, 0.08)" />
        <path
          d={pvPath}
          fill="none"
          stroke="#154A63"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={ckPath}
          fill="none"
          stroke="#8d7a56"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {points.map((p, i) => {
          const x = toX(i);
          const showLabel = i === 0 || i === points.length - 1 || i % labelStep === 0;
          return (
            <g key={p.day}>
              {showLabel ? (
                <text x={x} y={h - 6} textAnchor="middle" fontSize="10.5" fill="#46576c">
                  {formatDayLabel(p.day)}
                </text>
              ) : null}
              <circle
                cx={x}
                cy={toY(p.pageviews)}
                r={activeIdx === i ? 4.5 : 2.5}
                fill="#154A63"
              />
              <rect
                x={x - 10}
                y={padT}
                width="20"
                height={plotH}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
              />
            </g>
          );
        })}
      </svg>
    </article>
  );
}

export default PainelTrendChart;
