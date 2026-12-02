import {
  createDefaultFilters,
  formatDeviceLabel,
  hasActiveFilters
} from '../../domain/painel/metricsSelectors';
import type { PainelDeviceFilter, PainelFilters, PainelRange } from '../../domain/painel/types';

interface PainelFiltersProps {
  filters: PainelFilters;
  availableSources: string[];
  availableButtons: Array<{ buttonId: string; label: string }>;
  onChange: (next: PainelFilters) => void;
}

const PERIOD_OPTIONS: Array<{ id: PainelRange; label: string }> = [
  { id: 'today', label: 'Hoje' },
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '90d', label: '90 dias' },
  { id: 'custom', label: 'Personalizado' }
];

export function PainelFiltersBar({
  filters,
  availableSources,
  availableButtons,
  onChange
}: PainelFiltersProps) {
  const showReset = hasActiveFilters(filters);

  return (
    <section className="pn-filter-card" aria-label="Filtros do painel">
      <div className="pn-period-pills" role="group" aria-label="Período de análise">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`pn-chip${filters.range === opt.id ? ' is-active' : ''}`}
            onClick={() => onChange({ ...filters, range: opt.id })}
            aria-pressed={filters.range === opt.id}
          >
            {opt.label}
          </button>
        ))}

        {showReset ? (
          <button
            type="button"
            className="pn-chip"
            onClick={() => onChange(createDefaultFilters())}
          >
            Limpar filtros
          </button>
        ) : null}
      </div>

      {filters.range === 'custom' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
            marginBottom: '0.85rem'
          }}
        >
          <div>
            <label className="pn-field-label" htmlFor="pn-date-from">
              Data inicial
            </label>
            <input
              id="pn-date-from"
              type="date"
              className="pn-input pn-input--date"
              value={filters.from}
              onChange={(e) => onChange({ ...filters, from: e.target.value })}
            />
          </div>
          <div>
            <label className="pn-field-label" htmlFor="pn-date-to">
              Data final
            </label>
            <input
              id="pn-date-to"
              type="date"
              className="pn-input pn-input--date"
              value={filters.to}
              onChange={(e) => onChange({ ...filters, to: e.target.value })}
            />
          </div>
        </div>
      ) : null}

      <div className="pn-filter-grid">
        <div>
          <label className="pn-field-label" htmlFor="pn-filter-device">
            Dispositivo
          </label>
          <select
            id="pn-filter-device"
            className="ui-select px-3 pr-9"
            value={filters.device}
            onChange={(e) =>
              onChange({ ...filters, device: e.target.value as PainelDeviceFilter })
            }
          >
            <option value="all">Todos os dispositivos</option>
            <option value="mobile">{formatDeviceLabel('mobile')}</option>
            <option value="desktop">{formatDeviceLabel('desktop')}</option>
            <option value="tablet">{formatDeviceLabel('tablet')}</option>
          </select>
        </div>

        <div>
          <label className="pn-field-label" htmlFor="pn-filter-source">
            Origem / UTM
          </label>
          <select
            id="pn-filter-source"
            className="ui-select px-3 pr-9"
            value={filters.source}
            onChange={(e) => onChange({ ...filters, source: e.target.value })}
          >
            <option value="all">Todas as origens</option>
            {availableSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="pn-field-label" htmlFor="pn-filter-button">
            Canal / Botão
          </label>
          <select
            id="pn-filter-button"
            className="ui-select px-3 pr-9"
            value={filters.buttonId}
            onChange={(e) => onChange({ ...filters, buttonId: e.target.value })}
          >
            <option value="all">Todos os links</option>
            {availableButtons.map((btn) => (
              <option key={btn.buttonId} value={btn.buttonId}>
                {btn.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}

export default PainelFiltersBar;
