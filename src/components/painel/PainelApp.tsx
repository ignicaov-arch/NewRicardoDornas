import { useCallback, useEffect, useState } from 'react';
import {
  checkPainelSession,
  fetchPainelMetrics,
  fetchReviewsHealth,
  getExportCsvUrl,
  logoutPainel
} from '../../api/painelApi';
import { createDefaultFilters } from '../../domain/painel/metricsSelectors';
import type {
  PainelFilters as PainelFiltersState,
  PainelMetricsResponse,
  ReviewsHealthSnapshot
} from '../../domain/painel/types';
import PainelAuthGate from './PainelAuthGate';
import PainelBreakdowns from './PainelBreakdowns';
import PainelFiltersBar from './PainelFilters';
import PainelHeader from './PainelHeader';
import PainelKpis from './PainelKpis';
import PainelLinkRanking from './PainelLinkRanking';
import PainelRecentEvents from './PainelRecentEvents';
import PainelTrendChart from './PainelTrendChart';

export function PainelApp() {
  const [authStatus, setAuthStatus] = useState<'checking' | 'locked' | 'unlocked'>('checking');
  const [filters, setFilters] = useState<PainelFiltersState>(createDefaultFilters);
  const [metrics, setMetrics] = useState<PainelMetricsResponse | null>(null);
  const [reviewsHealth, setReviewsHealth] = useState<ReviewsHealthSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    checkPainelSession().then((ok) => {
      if (active) setAuthStatus(ok ? 'unlocked' : 'locked');
    });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = useCallback(
    async (signal?: AbortSignal) => {
      if (authStatus !== 'unlocked') return;
      setLoading(true);
      setLoadError('');
      const [metricsRes, revRes] = await Promise.all([
        fetchPainelMetrics(filters, signal),
        fetchReviewsHealth()
      ]);
      if (signal?.aborted) return;
      setLoading(false);
      if (metricsRes.status === 401) {
        setAuthStatus('locked');
        setMetrics(null);
        return;
      }
      if (!metricsRes.data) {
        setLoadError(metricsRes.error || 'Erro ao carregar métricas.');
        return;
      }
      setMetrics(metricsRes.data);
      if (revRes) setReviewsHealth(revRes);
    },
    [authStatus, filters]
  );

  useEffect(() => {
    if (authStatus !== 'unlocked') return;
    const ctrl = new AbortController();
    void loadDashboard(ctrl.signal);
    return () => {
      ctrl.abort();
    };
  }, [authStatus, loadDashboard]);

  async function handleLogout() {
    await logoutPainel();
    setMetrics(null);
    setAuthStatus('locked');
  }

  if (authStatus === 'checking') {
    return (
      <div className="pn-gate-wrap">
        <div className="pn-gate-card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontWeight: 600, color: 'var(--rd-navy)' }}>
            Verificando sessão salva...
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === 'locked') {
    return <PainelAuthGate onAuthenticated={() => setAuthStatus('unlocked')} />;
  }

  const periodLabel = metrics ? `${metrics.period.from} até ${metrics.period.to}` : 'Carregando';

  return (
    <div className="pn-shell">
      <PainelHeader
        periodLabel={periodLabel}
        loading={loading}
        exportHref={getExportCsvUrl(filters)}
        onRefresh={() => void loadDashboard()}
        onLogout={() => void handleLogout()}
      />

      <PainelFiltersBar
        filters={filters}
        availableSources={metrics?.filterOptions.sources || []}
        availableButtons={metrics?.filterOptions.buttons || []}
        onChange={setFilters}
      />

      {loadError ? (
        <div className="pn-error-box" role="alert" style={{ marginBottom: '1rem' }}>
          {loadError}
        </div>
      ) : null}

      {metrics ? (
        <>
          <PainelKpis data={metrics} />
          <div className="pn-bento-main">
            <PainelTrendChart series={metrics.dailySeries} />
            <PainelLinkRanking
              items={metrics.linkRanking}
              selectedButtonId={filters.buttonId}
              onSelectButton={(buttonId) => setFilters({ ...filters, buttonId })}
            />
          </div>
          <PainelBreakdowns data={metrics} reviewsHealth={reviewsHealth} />
          <PainelRecentEvents clicks={metrics.recentClicks} />
        </>
      ) : (
        <div className="pn-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ margin: 0, color: 'var(--rd-ink-muted)' }}>
            Carregando indicadores do LinkBio...
          </p>
        </div>
      )}
    </div>
  );
}

export default PainelApp;
