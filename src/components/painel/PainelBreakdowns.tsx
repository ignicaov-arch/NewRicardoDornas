import {
  evaluateWebVital,
  formatDeviceLabel,
  formatEventTimeBrt,
  formatInt,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type { PainelMetricsResponse, ReviewsHealthSnapshot } from '../../domain/painel/types';

interface PainelBreakdownsProps {
  data: PainelMetricsResponse;
  reviewsHealth: ReviewsHealthSnapshot | null;
}

export function PainelBreakdowns({ data, reviewsHealth }: PainelBreakdownsProps) {
  const totalDev = Math.max(1, data.devices.reduce((acc, d) => acc + d.count, 0));
  const lcp = evaluateWebVital('lcp', data.webVitals.lcpMs);
  const inp = evaluateWebVital('inp', data.webVitals.inpMs);
  const cls = evaluateWebVital('cls', data.webVitals.clsMilli);
  const ttfb = evaluateWebVital('ttfb', data.webVitals.ttfbMs);

  return (
    <section className="pn-bento-tri" aria-label="Segmentação e saúde técnica">
      <article className="pn-card">
        <div className="pn-card-head">
          <h2 className="pn-card-title">Dispositivos e Navegadores</h2>
        </div>
        {data.devices.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rd-ink-muted)' }}>
            Sem dados de dispositivos no período.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.7rem' }}>
            {data.devices.map((d) => {
              const pct = Math.round((d.count / totalDev) * 100);
              return (
                <div key={d.device}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>{formatDeviceLabel(d.device)}</span>
                    <span style={{ fontWeight: 700, color: 'var(--rd-navy)' }}>
                      {formatInt(d.count)} ({pct}%)
                    </span>
                  </div>
                  <div className="pn-bar-track">
                    <div className="pn-bar-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                  </div>
                </div>
              );
            })}

            {data.browsers.length > 0 ? (
              <div style={{ borderTop: '1px solid var(--rd-border)', paddingTop: '0.7rem', marginTop: '0.25rem' }}>
                <p style={{ margin: '0 0 0.4rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--rd-ink-muted)' }}>
                  Navegadores principais
                </p>
                {data.browsers.map((b) => (
                  <div key={b.browser} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.15rem 0' }}>
                    <span>{b.browser}</span>
                    <strong>{formatInt(b.count)}</strong>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </article>

      <article className="pn-card">
        <div className="pn-card-head">
          <h2 className="pn-card-title">Origens e Cidades</h2>
        </div>
        {data.sources.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rd-ink-muted)' }}>
            Sem origens registradas no período.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.55rem' }}>
            {data.sources.map((s) => (
              <div key={s.source} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.83rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--rd-border)' }}>
                <div>
                  <strong style={{ color: 'var(--rd-navy)' }}>{s.source}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--rd-ink-muted)' }}>
                    {formatInt(s.pageviews)} visitas · {formatInt(s.clicks)} cliques
                  </div>
                </div>
                <span className="rd-badge">{formatPercent(s.ctrPercent)} CTR</span>
              </div>
            ))}

            {data.cities.length > 0 ? (
              <div style={{ paddingTop: '0.25rem' }}>
                <p style={{ margin: '0 0 0.35rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--rd-ink-muted)' }}>
                  Localidades principais
                </p>
                {data.cities.slice(0, 4).map((c) => (
                  <div key={`${c.city}-${c.country}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.12rem 0' }}>
                    <span>{c.city} ({c.country})</span>
                    <strong>{formatInt(c.count)}</strong>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </article>

      <article className="pn-card">
        <div className="pn-card-head">
          <h2 className="pn-card-title">Core Web Vitals (p75)</h2>
          <span style={{ fontSize: '0.76rem', color: 'var(--rd-ink-muted)' }}>
            {formatInt(data.webVitals.sampleCount)}{' '}
            {data.webVitals.sampleCount === 1 ? 'amostra' : 'amostras'}
          </span>
        </div>

        <div className="pn-vitals-grid">
          {[
            { name: 'LCP', evalRes: lcp },
            { name: 'INP', evalRes: inp },
            { name: 'CLS', evalRes: cls },
            { name: 'TTFB', evalRes: ttfb }
          ].map((item) => (
            <div key={item.name} className="pn-vital-tile">
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--rd-ink-muted)' }}>
                {item.name}
              </div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--rd-navy)' }}>
                {item.evalRes.display}
              </div>
              <span className={`pn-vital-badge pn-vital-badge--${item.evalRes.rating}`}>
                {item.evalRes.label}
              </span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--rd-border)', fontSize: '0.8rem', color: 'var(--rd-ink-muted)' }}>
          <strong style={{ color: 'var(--rd-navy)' }}>Avaliações Google:</strong>{' '}
          {reviewsHealth?.verified
            ? `${reviewsHealth.rating?.toFixed(1)} estrelas (${reviewsHealth.userRatingCount} avaliações · sync ${formatEventTimeBrt(reviewsHealth.updatedAt || '')})`
            : 'Verificação em andamento'}
        </div>
      </article>
    </section>
  );
}

export default PainelBreakdowns;
