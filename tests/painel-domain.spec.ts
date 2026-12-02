import { describe, it, expect } from 'vitest';
import {
  buildMetricsQueryString,
  computeScrollFunnelSteps,
  createDefaultFilters,
  evaluateWebVital,
  formatCategoryLabel,
  formatDayLabel,
  formatDelta,
  formatDeviceLabel,
  formatDuration,
  formatEventTimeBrt,
  formatInt,
  formatOriginLabel,
  formatPercent,
  hasActiveFilters,
  mergeFaqCatalogWithRanking,
  mergeLinkCatalogWithRanking,
  sanitizePainelHref
} from '../src/domain/painel/metricsSelectors';

describe('Domínio do Painel de Performance: seletores e formatadores', () => {
  it('monta query string de filtros padrão e customizados corretamente', () => {
    const def = createDefaultFilters();
    expect(hasActiveFilters(def)).toBe(false);
    expect(buildMetricsQueryString(def)).toBe('range=30d&device=all&source=all&buttonId=all');

    const custom = {
      range: 'custom' as const,
      from: '2026-11-01',
      to: '2026-11-30',
      device: 'mobile' as const,
      source: 'instagram',
      region: 'Minas Gerais',
      buttonId: 'agendar-bh-whatsapp'
    };
    expect(hasActiveFilters(custom)).toBe(true);
    expect(buildMetricsQueryString(custom)).toBe(
      'range=custom&from=2026-11-01&to=2026-11-30&device=mobile&source=instagram&region=Minas+Gerais&buttonId=agendar-bh-whatsapp'
    );
  });

  it('formata inteiros, percentuais, deltas, durações e datas em PT-BR', () => {
    expect(formatInt(1250)).toBe('1.250');
    expect(formatPercent(24.56)).toBe('24,6%');
    expect(formatDelta(15.2)).toEqual({ text: '+15,2%', tone: 'up' });
    expect(formatDelta(-8.4)).toEqual({ text: '-8,4%', tone: 'down' });
    expect(formatDelta(0)).toEqual({ text: '0,0%', tone: 'flat' });
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(125)).toBe('2m 05s');
    expect(formatDayLabel('2026-12-02')).toBe('02/12');
    expect(formatDayLabel('invalid')).toBe('invalid');
    expect(formatEventTimeBrt('')).toBe('-');
    expect(formatEventTimeBrt('2026-12-02T15:30:00.000Z')).toMatch(/02\/12.*12:30/);
  });

  it('classifica Core Web Vitals nos limiares Bom, Atenção e Lento', () => {
    expect(evaluateWebVital('lcp', null)).toEqual({
      display: 'Sem amostras',
      rating: 'none',
      label: 'Aguardando'
    });
    expect(evaluateWebVital('lcp', 1800)).toEqual({ display: '1,8s', rating: 'good', label: 'Bom' });
    expect(evaluateWebVital('lcp', 800)).toEqual({ display: '800ms', rating: 'good', label: 'Bom' });
    expect(evaluateWebVital('lcp', 3200).rating).toBe('warn');
    expect(evaluateWebVital('lcp', 4500).rating).toBe('poor');

    expect(evaluateWebVital('inp', 140)).toEqual({ display: '140ms', rating: 'good', label: 'Bom' });
    expect(evaluateWebVital('inp', 300).rating).toBe('warn');
    expect(evaluateWebVital('inp', 620).rating).toBe('poor');

    expect(evaluateWebVital('cls', 50)).toEqual({ display: '0,05', rating: 'good', label: 'Bom' });
    expect(evaluateWebVital('cls', 180).rating).toBe('warn');
    expect(evaluateWebVital('cls', 320).rating).toBe('poor');

    expect(evaluateWebVital('ttfb', 420)).toEqual({ display: '420ms', rating: 'good', label: 'Bom' });
    expect(evaluateWebVital('ttfb', 1100).rating).toBe('warn');
    expect(evaluateWebVital('ttfb', 2100).rating).toBe('poor');
  });

  it('traduz rótulos de dispositivo e categoria', () => {
    expect(formatDeviceLabel('mobile')).toBe('Celular');
    expect(formatDeviceLabel('tablet')).toBe('Tablet');
    expect(formatDeviceLabel('desktop')).toBe('Computador');
    expect(formatDeviceLabel('')).toBe('Outros');

    expect(formatCategoryLabel('agendamento')).toBe('Agendamento');
    expect(formatCategoryLabel('localizacao')).toBe('Localização');
    expect(formatCategoryLabel('prova_social')).toBe('Avaliações');
    expect(formatCategoryLabel('conteudo')).toBe('Conteúdo');
    expect(formatCategoryLabel('especialidade')).toBe('Especialidade');
    expect(formatCategoryLabel('faq')).toBe('Dúvidas (FAQ)');
    expect(formatCategoryLabel('desconhecida')).toBe('Outros');
    expect(formatOriginLabel('instagram')).toContain('Instagram');
  });

  it('calcula funil de rolagem e consolida catálogos completos de links e FAQ', () => {
    const steps = computeScrollFunnelSteps({ totalSessions: 10, s25: 8, s50: 6, s75: 4, s100: 2 });
    expect(steps.map((s) => s.percent)).toEqual([80, 60, 40, 20]);

    const links = mergeLinkCatalogWithRanking([
      { buttonId: 'whatsapp-float', label: 'WhatsApp Flutuante', category: 'agendamento', isWhatsapp: true, clicks: 4, sharePercent: 100, avgTimeSec: 5 }
    ]);
    expect(links.length).toBeGreaterThanOrEqual(18);
    expect(links[0].buttonId).toBe('whatsapp-float');

    const faqs = mergeFaqCatalogWithRanking([{ faqId: 'faq-3', question: 'O Dr. Ricardo Dornas realiza teleconsulta on-line?', clicks: 3 }]);
    expect(faqs.length).toBe(5);
    expect(faqs[0].clicks).toBe(3);

    expect(sanitizePainelHref('javascript:alert(1)')).toBe('#');
    expect(sanitizePainelHref('/api/painel/export?range=30d')).toBe('/api/painel/export?range=30d');
    expect(sanitizePainelHref('https://newricardodornas.pages.dev/painel')).toBe('https://newricardodornas.pages.dev/painel');
  });
});
