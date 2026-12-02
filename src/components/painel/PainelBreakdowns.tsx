import {
  evaluateWebVital,
  formatDeviceLabel,
  formatNumber
} from '../../domain/painel/metricsSelectors';
import type { PainelMetricsResponse } from '../../domain/painel/types';

interface Props {
  devices: PainelMetricsResponse['devices'];
  browsers: PainelMetricsResponse['browsers'];
  webVitals: PainelMetricsResponse['webVitals'];
}

export default function PainelBreakdowns({ devices, browsers, webVitals }: Props) {
  const maxDevice = Math.max(1, ...devices.map((d) => d.count));
  const maxBrowser = Math.max(1, ...browsers.map((b) => b.count));

  const vitals = [
    {
      key: 'LCP · Carregamento Principal',
      full: 'Tempo até exibir o conteúdo principal da página',
      ...evaluateWebVital('lcp', webVitals.lcpMs)
    },
    {
      key: 'INP · Resposta ao Toque',
      full: 'Rapidez de resposta ao clicar em botões e links',
      ...evaluateWebVital('inp', webVitals.inpMs)
    },
    {
      key: 'CLS · Estabilidade Visual',
      full: 'Quanto a tela evita pular ou se mover ao carregar',
      ...evaluateWebVital('cls', webVitals.clsMilli)
    },
    {
      key: 'TTFB · Resposta do Servidor',
      full: 'Tempo inicial para o servidor começar a responder',
      ...evaluateWebVital('ttfb', webVitals.ttfbMs)
    }
  ];

  return (
    <section className="pn-bento-tri" aria-label="Dispositivos, navegadores e velocidade do site">
      <article className="pn-card">
        <div className="pn-card-head">
          <h2 className="pn-card-title">Dispositivos</h2>
        </div>
        {devices.length === 0 ? (
          <div className="pn-empty">Sem dados de dispositivos ainda.</div>
        ) : (
          <div className="pn-stack">
            {devices.map((item) => (
              <div key={item.device}>
                <div className="pn-break-head">
                  <span className="pn-row-title">{formatDeviceLabel(item.device)}</span>
                  <span className="pn-row-metric">{formatNumber(item.count)}</span>
                </div>
                <div className="pn-bar-track">
                  <div className="pn-bar-fill" style={{ width: `${Math.max(5, Math.round((item.count / maxDevice) * 100))}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      <article className="pn-card">
        <div className="pn-card-head">
          <h2 className="pn-card-title">Navegadores e Apps</h2>
        </div>
        {browsers.length === 0 ? (
          <div className="pn-empty">Sem navegadores registrados ainda.</div>
        ) : (
          <div className="pn-stack">
            {browsers.map((item) => (
              <div key={item.browser}>
                <div className="pn-break-head">
                  <span className="pn-row-title">{item.browser}</span>
                  <span className="pn-row-metric">{formatNumber(item.count)}</span>
                </div>
                <div className="pn-bar-track">
                  <div className="pn-bar-fill" style={{ width: `${Math.max(5, Math.round((item.count / maxBrowser) * 100))}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      <article className="pn-card">
        <div className="pn-card-head">
          <div>
            <h2 className="pn-card-title">Velocidade e Experiência (Core Web Vitals)</h2>
            <p className="pn-card-sub">Medido em p75 (desempenho sentido por 75% dos visitantes)</p>
          </div>
          <span className="pn-card-meta">{`${formatNumber(webVitals.sampleCount)} medições`}</span>
        </div>
        <div className="pn-vitals-grid">
          {vitals.map((v) => (
            <div key={v.key} className="pn-vital-tile">
              <div className="pn-vital-name">{v.key}</div>
              <div className="pn-vital-num">{v.display}</div>
              <div className="pn-vital-sub">{v.full}</div>
              <span className={`pn-vital-badge pn-vital-badge--${v.rating}`}>{v.label}</span>
            </div>
          ))}
        </div>
        <p className="pn-vitals-note">
          As medições aparecem alguns segundos após o carregamento completo da página pelo visitante.
        </p>
      </article>
    </section>
  );
}
