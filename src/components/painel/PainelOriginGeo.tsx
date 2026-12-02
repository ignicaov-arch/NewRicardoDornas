import { useState } from 'react';
import {
  formatNumber,
  formatOriginLabel,
  formatPercent
} from '../../domain/painel/metricsSelectors';
import type {
  PainelCityMetric,
  PainelOriginMetric,
  PainelRegionMetric
} from '../../domain/painel/types';

interface Props {
  origins: PainelOriginMetric[];
  regions: PainelRegionMetric[];
  cities: PainelCityMetric[];
  selectedSource: string;
  selectedRegion: string;
  onSelectSource: (source: string) => void;
  onSelectRegion: (region: string) => void;
}

export default function PainelOriginGeo({
  origins,
  regions,
  cities,
  selectedSource,
  selectedRegion,
  onSelectSource,
  onSelectRegion
}: Props) {
  const [geoTab, setGeoTab] = useState<'region' | 'city'>('region');
  const maxOriginVisits = Math.max(1, ...origins.map((o) => o.pageviews));
  const maxGeoVisits = Math.max(
    1,
    ...(geoTab === 'region' ? regions.map((r) => r.pageviews) : cities.map((c) => c.pageviews))
  );

  return (
    <section className="pn-bento-bi" aria-label="Origens de tráfego e localização dos cliques">
      <article className="pn-card">
        <div className="pn-card-head">
          <div>
            <h2 className="pn-card-title">De Onde Estão Vindo</h2>
            <p className="pn-card-sub">
              Instagram, Google, WhatsApp, campanhas com UTM e acessos diretos (taxa = cliques / visitas)
            </p>
          </div>
        </div>

        {origins.length === 0 ? (
          <div className="pn-empty">Sem origens registradas neste recorte ainda.</div>
        ) : (
          <div className="pn-stack">
            {origins.map((item) => {
              const isSelected = selectedSource === item.origin;
              const widthPct = item.pageviews > 0 ? Math.max(6, Math.round((item.pageviews / maxOriginVisits) * 100)) : 0;
              return (
                <button
                  key={`${item.origin}-${item.utmMedium}-${item.utmCampaign}`}
                  type="button"
                  className={`pn-bar-row${isSelected ? ' is-selected' : ''}`}
                  onClick={() => onSelectSource(isSelected ? 'all' : item.origin)}
                >
                  <div className="pn-row-top">
                    <span className="pn-row-title">
                      {formatOriginLabel(item.origin)}
                      {item.utmCampaign ? ` · ${item.utmCampaign}` : ''}
                    </span>
                    <span className="pn-row-metric">
                      {`${formatNumber(item.pageviews)} vis · ${formatNumber(item.clicks)} clq · Taxa ${formatPercent(item.ctrPercent)}`}
                    </span>
                  </div>
                  <div className="pn-bar-track">
                    <div className="pn-bar-fill" style={{ width: `${widthPct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </article>

      <article className="pn-card">
        <div className="pn-card-head">
          <div>
            <h2 className="pn-card-title">Onde Estão Clicando (Região e Cidade)</h2>
            <p className="pn-card-sub">
              Visitas (azul) e cliques convertidos (verde) por localidade
            </p>
          </div>

          <div className="pn-seg-tabs" role="tablist" aria-label="Alternar estado ou cidade">
            <button
              type="button"
              role="tab"
              aria-selected={geoTab === 'region'}
              className={`pn-seg-tab${geoTab === 'region' ? ' is-active' : ''}`}
              onClick={() => setGeoTab('region')}
            >
              Estado / Região
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={geoTab === 'city'}
              className={`pn-seg-tab${geoTab === 'city' ? ' is-active' : ''}`}
              onClick={() => setGeoTab('city')}
            >
              Cidades
            </button>
          </div>
        </div>

        {geoTab === 'region' ? (
          regions.length === 0 ? (
            <div className="pn-empty">Sem estados ou regiões registrados neste período.</div>
          ) : (
            <div className="pn-stack">
              {regions.map((item) => {
                const isSelected = selectedRegion === item.region;
                const widthPct = item.pageviews > 0 ? Math.max(6, Math.round((item.pageviews / maxGeoVisits) * 100)) : 0;
                const clicksPct = item.pageviews > 0 ? Math.min(widthPct, Math.round((item.clicks / maxGeoVisits) * 100)) : 0;
                const label = item.regionCode ? `${item.region} (${item.regionCode} · ${item.country})` : `${item.region} · ${item.country}`;
                return (
                  <button
                    key={`${item.region}-${item.country}`}
                    type="button"
                    className={`pn-bar-row${isSelected ? ' is-selected' : ''}`}
                    onClick={() => onSelectRegion(isSelected ? 'all' : item.region)}
                  >
                    <div className="pn-row-top">
                      <span className="pn-row-title">{label}</span>
                      <span className="pn-row-metric">
                        {`${formatNumber(item.pageviews)} vis · ${formatNumber(item.clicks)} cliques`}
                      </span>
                    </div>
                    <div className="pn-dual-track">
                      <div className="pn-bar-fill" style={{ width: `${widthPct}%`, opacity: 0.32 }} />
                      <div className="pn-bar-overlay" style={{ width: `${clicksPct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : cities.length === 0 ? (
          <div className="pn-empty">Sem cidades registradas neste período.</div>
        ) : (
          <div className="pn-stack">
            {cities.map((item) => {
              const widthPct = item.pageviews > 0 ? Math.max(6, Math.round((item.pageviews / maxGeoVisits) * 100)) : 0;
              const clicksPct = item.pageviews > 0 ? Math.min(widthPct, Math.round((item.clicks / maxGeoVisits) * 100)) : 0;
              const label = item.regionCode ? `${item.city}/${item.regionCode} · ${item.country}` : `${item.city} · ${item.country}`;
              return (
                <div key={`${item.city}-${item.regionCode}-${item.country}`} className="pn-bar-row">
                  <div className="pn-row-top">
                    <span className="pn-row-title">{label}</span>
                    <span className="pn-row-metric">
                      {`${formatNumber(item.pageviews)} vis · ${formatNumber(item.clicks)} cliques`}
                    </span>
                  </div>
                  <div className="pn-dual-track">
                    <div className="pn-bar-fill" style={{ width: `${widthPct}%`, opacity: 0.32 }} />
                    <div className="pn-bar-overlay" style={{ width: `${clicksPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
