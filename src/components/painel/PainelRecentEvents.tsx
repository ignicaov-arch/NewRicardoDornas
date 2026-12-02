import {
  formatCategoryLabel,
  formatDeviceLabel,
  formatEventTimeBrt
} from '../../domain/painel/metricsSelectors';
import type { RecentClickItem } from '../../domain/painel/types';

interface PainelRecentEventsProps {
  clicks: RecentClickItem[];
}

export function PainelRecentEvents({ clicks }: PainelRecentEventsProps) {
  return (
    <article className="pn-card">
      <div className="pn-card-head">
        <h2 className="pn-card-title">Cliques Recentes</h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--rd-ink-muted)' }}>
          {clicks.length === 1
            ? 'Último 1 registro (sem PII)'
            : `Últimos ${clicks.length} registros (sem PII)`}
        </span>
      </div>

      {clicks.length === 0 ? (
        <div className="pn-empty">
          <p style={{ margin: '0 0 0.3rem', fontWeight: 700, color: 'var(--rd-navy)' }}>
            Nenhum evento recente para os filtros selecionados
          </p>
          <p style={{ margin: 0, fontSize: '0.84rem' }}>
            Ajuste o período ou os filtros acima para visualizar novos registros.
          </p>
        </div>
      ) : (
        <div className="pn-scroll-area">
          <table className="rd-table">
            <thead>
              <tr>
                <th>Horário (BRT)</th>
                <th>Canal</th>
                <th>Categoria</th>
                <th>Dispositivo</th>
                <th>Origem</th>
                <th>Localidade</th>
                <th>Tempo</th>
              </tr>
            </thead>
            <tbody>
              {clicks.map((c) => (
                <tr key={c.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatEventTimeBrt(c.createdAt)}</td>
                  <td style={{ fontWeight: 600, color: 'var(--rd-navy)' }}>{c.label}</td>
                  <td>{formatCategoryLabel(c.category)}</td>
                  <td>{formatDeviceLabel(c.device)}</td>
                  <td>{c.source}</td>
                  <td>{c.city} ({c.country})</td>
                  <td>{c.timeToClickSec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

export default PainelRecentEvents;
