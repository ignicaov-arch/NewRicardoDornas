import { TRACKABLE_LINK_CATALOG } from '../../domain/painel/catalog';
import { formatOriginLabel } from '../../domain/painel/metricsSelectors';
import type { PainelDeviceFilter, PainelFilters as FilterState, PainelRange } from '../../domain/painel/types';
import PainelDropdown, { type DropdownOption } from './PainelDropdown';

interface Props {
  filters: FilterState;
  sources: string[];
  regions: string[];
  buttons: Array<{ buttonId: string; label: string }>;
  onChange: (next: FilterState) => void;
}

const RANGE_OPTIONS: Array<{ id: PainelRange; label: string }> = [
  { id: 'today', label: 'Hoje' },
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '90d', label: '90 dias' },
  { id: 'custom', label: 'Personalizado' }
];

const DEVICE_OPTIONS: DropdownOption[] = [
  { value: 'all', label: 'Todos os dispositivos' },
  { value: 'mobile', label: 'Celular' },
  { value: 'desktop', label: 'Computador' },
  { value: 'tablet', label: 'Tablet' }
];

export default function PainelFilters({ filters, sources, regions, buttons, onChange }: Props) {
  const sourceOptions: DropdownOption[] = [
    { value: 'all', label: 'Todas as origens' },
    ...sources.map((src) => ({ value: src, label: formatOriginLabel(src) }))
  ];

  const regionOptions: DropdownOption[] = [
    { value: 'all', label: 'Todos os estados' },
    ...regions.map((reg) => ({ value: reg, label: reg }))
  ];

  const mergedButtonsMap = new Map<string, string>();
  for (const item of buttons) mergedButtonsMap.set(item.buttonId, item.label);
  for (const item of TRACKABLE_LINK_CATALOG) {
    if (!mergedButtonsMap.has(item.buttonId)) mergedButtonsMap.set(item.buttonId, item.label);
  }
  const buttonOptions: DropdownOption[] = [
    { value: 'all', label: 'Todos os botões e links' },
    ...Array.from(mergedButtonsMap.entries()).map(([buttonId, label]) => ({ value: buttonId, label }))
  ];

  return (
    <section className="pn-filter-card" aria-label="Filtros de métricas">
      <div className="pn-period-pills" role="group" aria-label="Período de análise">
        {RANGE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`pn-chip${filters.range === opt.id ? ' is-active' : ''}`}
            onClick={() => onChange({ ...filters, range: opt.id })}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filters.range === 'custom' && (
        <div className="pn-date-grid">
          <label>
            <span className="pn-field-label">Data inicial</span>
            <input
              type="date"
              className="pn-input"
              value={filters.from || ''}
              onChange={(e) => onChange({ ...filters, from: e.target.value })}
            />
          </label>
          <label>
            <span className="pn-field-label">Data final</span>
            <input
              type="date"
              className="pn-input"
              value={filters.to || ''}
              onChange={(e) => onChange({ ...filters, to: e.target.value })}
            />
          </label>
        </div>
      )}

      <div className="pn-filter-grid">
        <PainelDropdown
          label="Dispositivo"
          value={filters.device}
          options={DEVICE_OPTIONS}
          onChange={(val) => onChange({ ...filters, device: val as PainelDeviceFilter })}
        />
        <PainelDropdown
          label="De Onde Veio (Origem)"
          value={filters.source}
          options={sourceOptions}
          onChange={(val) => onChange({ ...filters, source: val })}
        />
        <PainelDropdown
          label="Onde Clicou (Estado)"
          value={filters.region}
          options={regionOptions}
          onChange={(val) => onChange({ ...filters, region: val })}
        />
        <PainelDropdown
          label="Botão / Canal"
          value={filters.buttonId}
          options={buttonOptions}
          onChange={(val) => onChange({ ...filters, buttonId: val })}
        />
      </div>
    </section>
  );
}
