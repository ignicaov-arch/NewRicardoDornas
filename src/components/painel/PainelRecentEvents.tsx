import {
  formatDeviceLabel,
  formatDuration,
  formatEventTimeBrt,
  formatOriginLabel
} from '../../domain/painel/metricsSelectors';
import type { PainelRecentClick } from '../../domain/painel/types';

interface Props {
  clicks: PainelRecentClick[];
}

export default function PainelRecentEvents({ clicks }: Props) {
  return (
    <section className="pn-card" aria-label="Últimos cliques registrados">
      <div className="pn-card-head">
        <h2 className="pn-card-title">Últimos Cliques no LinkBio</h2>
        <span className="pn-card-meta">Dados anônimos em tempo real</span>
      </div>

      {clicks.length === 0 ? (
        <div className="pn-empty">Nenhum clique registrado neste filtro até o momento.</div>
      ) : (
        <div className="pn-scroll-area">
          <table className="pn-table">
            <thead>
              <tr>
                <th>Botão / Link</th>
                <th>De Onde Veio</th>
                <th>Região / Cidade</th>
                <th>Dispositivo</th>
                <th>Tempo</th>
                <th className="is-right">Data e Hora</th>
              </tr>
            </thead>
            <tbody>
              {clicks.map((item) => {
                const isWa = Boolean(item.isWhatsapp);
                const locLabel = item.region
                  ? `${item.city} · ${item.region}`
                  : `${item.city} · ${item.country}`;
                return (
                  <tr key={item.id}>
                    <td>
                      <span className="pn-row-left">
                        <span>{item.label}</span>
                        {isWa && <span className="pn-wa-tag">WhatsApp</span>}
                      </span>
                    </td>
                    <td>{formatOriginLabel(item.source)}</td>
                    <td>{locLabel}</td>
                    <td>{formatDeviceLabel(item.device)}</td>
                    <td>{formatDuration(item.timeToClickSec)}</td>
                    <td className="is-right">{formatEventTimeBrt(item.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
