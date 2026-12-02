import { useCallback, useEffect, useState } from 'react';
import {
  checkPainelSession,
  fetchPainelMetrics,
  fetchReviewsHealth,
  getExportCsvUrl,
  logoutPainel
} from '../../api/painelApi';
import { DEFAULT_PAINEL_FILTERS } from '../../domain/painel/metricsSelectors';
import type {
  PainelFilters as FilterState,
  PainelMetricsResponse,
  ReviewsHealthSnapshot
} from '../../domain/painel/types';
import PainelAuthGate from './PainelAuthGate';
import PainelBreakdowns from './PainelBreakdowns';
import PainelFaqMetrics from './PainelFaqMetrics';
import PainelFilters from './PainelFilters';
import PainelHeader from './PainelHeader';
import PainelKpis from './PainelKpis';
import PainelLinkRanking from './PainelLinkRanking';
import PainelOriginGeo from './PainelOriginGeo';
import PainelRecentEvents from './PainelRecentEvents';
import PainelScrollFunnel from './PainelScrollFunnel';
import PainelTrendChart from './PainelTrendChart';

type AuthState = 'checking' | 'locked' | 'authenticated';

export default function PainelApp() {
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_PAINEL_FILTERS);
  const [data, setData] = useState<PainelMetricsResponse | null>(null);
  const [reviewsHealth, setReviewsHealth] = useState<ReviewsHealthSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const loadSession = useCallback(async () => {
    const ok = await checkPainelSession();
    setAuthState(ok ? 'authenticated' : 'locked');
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (authState !== 'authenticated') return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') setRefreshTick((n) => n + 1);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [authState]);

  useEffect(() => {
    if (authState !== 'authenticated') return;
    if (filters.range === 'custom' && (!filters.from || !filters.to)) return;
    const controller = new AbortController();
    setLoading(true);
    setErrorMsg('');

    void (async () => {
      const [metricsRes, reviewsRes] = await Promise.all([
        fetchPainelMetrics(filters, controller.signal),
        fetchReviewsHealth()
      ]);
      if (controller.signal.aborted) return;
      setLoading(false);
      if (metricsRes.status === 401) {
        setAuthState('locked');
        return;
      }
      if (!metricsRes.data) {
        setErrorMsg(metricsRes.error || 'Falha ao carregar os indicadores.');
        return;
      }
      setData(metricsRes.data);
      if (reviewsRes) setReviewsHealth(reviewsRes);
    })();

    return () => controller.abort();
  }, [authState, filters, refreshTick]);

  const handleLogout = async () => {
    await logoutPainel();
    setData(null);
    setAuthState('locked');
  };

  if (authState === 'checking') {
    return (
      <div className="pn-shell">
        <div className="pn-card pn-loading-card">Validando sessão segura...</div>
      </div>
    );
  }

  if (authState === 'locked') {
    return <PainelAuthGate onAuthenticated={() => setAuthState('authenticated')} />;
  }

  const hasActiveFilter =
    filters.device !== 'all' || filters.source !== 'all' || filters.region !== 'all' || filters.buttonId !== 'all';

  return (
    <div className="pn-shell">
      <PainelHeader
        period={data?.period}
        reviewsHealth={reviewsHealth}
        exportUrl={getExportCsvUrl(filters)}
        loading={loading}
        onRefresh={() => setRefreshTick((n) => n + 1)}
        onLogout={handleLogout}
      />

      <PainelFilters
        filters={filters}
        sources={data?.filterOptions.sources || []}
        regions={data?.filterOptions.regions || []}
        buttons={data?.filterOptions.buttons || []}
        onChange={setFilters}
      />

      {errorMsg && (
        <div className="pn-alert-error" role="alert">
          {errorMsg}
        </div>
      )}

      {data && (
        <>
          <PainelKpis
            kpis={data.kpis}
            webVitals={data.webVitals}
            scroll100Count={data.scrollFunnel.s100}
          />

          <section className="pn-bento-main" aria-label="Evolução diária e ranking completo de cliques">
            <PainelTrendChart series={data.dailySeries} />
            <PainelLinkRanking
              links={data.linkRanking}
              selectedButtonId={filters.buttonId}
              onSelectButton={(buttonId) => setFilters((prev) => ({ ...prev, buttonId }))}
            />
          </section>

          <section className="pn-bento-bi" aria-label="Funil de rolagem e dúvidas frequentes">
            <PainelScrollFunnel funnel={data.scrollFunnel} />
            <PainelFaqMetrics faqRanking={data.faqRanking} />
          </section>

          <PainelOriginGeo
            origins={data.origins}
            regions={data.regions}
            cities={data.cities}
            selectedSource={filters.source}
            selectedRegion={filters.region}
            onSelectSource={(source) => setFilters((prev) => ({ ...prev, source }))}
            onSelectRegion={(region) => setFilters((prev) => ({ ...prev, region }))}
          />

          <PainelBreakdowns
            devices={data.devices}
            browsers={data.browsers}
            webVitals={data.webVitals}
          />

          <PainelRecentEvents clicks={data.recentClicks} />
        </>
      )}

      {hasActiveFilter && (
        <div className="pn-filter-reset">
          <button
            type="button"
            className="pn-pill-btn"
            onClick={() => setFilters({ ...DEFAULT_PAINEL_FILTERS, range: filters.range, from: filters.from, to: filters.to })}
          >
            Limpar filtros de recorte
          </button>
        </div>
      )}
    </div>
  );
}
