import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { GOOGLE_REVIEWS_DATA, VERIFIED_GOOGLE_REVIEWS } from '../src/data/googleReviews';
import {
  fetchLatest50GoogleReviews,
  selectLatestFiveStarWindow,
  verifyExactBusinessMatch
} from '../scripts/sync_google_reviews.mjs';

const ROOT = path.resolve(process.cwd());

describe('Avaliações 5★ reais do Google Maps e Auto-Sync 50 -> 20', () => {
  it('mantém apenas avaliações 5 estrelas verificadas no dataset e snapshot JSON', () => {
    expect(GOOGLE_REVIEWS_DATA.verified).toBe(true);
    expect(GOOGLE_REVIEWS_DATA.rating).toBe(5);
    expect(GOOGLE_REVIEWS_DATA.userRatingCount).toBe(19);
    expect(VERIFIED_GOOGLE_REVIEWS.length).toBeGreaterThanOrEqual(5);

    for (const review of VERIFIED_GOOGLE_REVIEWS) {
      expect(review.rating).toBe(5);
      expect(review.text.trim().length).toBeGreaterThan(20);
      expect(review.authorPhoto).toContain('lh3.googleusercontent.com');
      expect(review.text).not.toContain(' — ');
      expect(review.text).not.toContain(' – ');
    }

    const snapshot = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public', 'data', 'google-reviews.json'), 'utf8')
    ) as typeof GOOGLE_REVIEWS_DATA;
    expect(snapshot.verified).toBe(true);
    expect(snapshot.fetchLimit).toBe(50);
    expect(snapshot.displayLimit).toBe(20);
    expect(snapshot.reviews.length).toBe(VERIFIED_GOOGLE_REVIEWS.length);
  });

  it('aplica trava anti-homônimo exigindo pelo menos 2 âncoras fortes', () => {
    const realPlace = {
      displayName: { text: 'Dr. Ricardo Dornas Neurologista' },
      formattedAddress: 'Av. dos Andradas, 3323 - Santa Tereza, Belo Horizonte - MG',
      nationalPhoneNumber: '(31) 98329-8550',
      websiteUri: 'https://drricardodornasneurologista.com/'
    };
    const expected = {
      nameToken: 'Ricardo Dornas',
      city: 'Belo Horizonte',
      phoneDigits: '31983298550',
      domain: 'drricardodornasneurologista.com'
    };
    expect(verifyExactBusinessMatch(realPlace, expected)).toBe(true);

    const homonym = {
      displayName: { text: 'Ricardo Dornas Clínica' },
      formattedAddress: 'Rua Exemplo, 10 - Curitiba, PR',
      nationalPhoneNumber: '(41) 99999-0000',
      websiteUri: 'https://outrodominio.com.br'
    };
    expect(verifyExactBusinessMatch(homonym, expected)).toBe(false);
  });

  it('rotaciona janela deslizante 50 -> 20 mantendo novas avaliações 5★ no topo sem congelar em 20', () => {
    const existing = Array.from({ length: 20 }, (_, i) => ({
      reviewId: `old-${i}`,
      authorName: `Paciente ${i}`,
      rating: 5,
      text: `Relato verificado numero ${i} com atendimento cuidadoso.`,
      publishTime: new Date(Date.UTC(2025, 0, i + 1)).toISOString()
    }));

    const incoming = [
      {
        reviewId: 'low-rating-ignored',
        authorName: 'Avaliacao Nao 5 Estrelas',
        starRating: 'FOUR',
        text: 'Quatro estrelas nao entra no carrossel 5 estrelas.',
        publishTime: '2026-11-27T10:00:00.000Z'
      },
      {
        reviewId: 'newest-five-star',
        authorName: 'Paciente Mais Recente',
        starRating: 'FIVE',
        text: 'Atendimento impecável, escuta calma e diagnóstico preciso.',
        publishTime: '2026-11-27T12:00:00.000Z'
      }
    ];

    const { recentPool, fiveStarLatest } = selectLatestFiveStarWindow(incoming, existing, {
      fetchLimit: 50,
      displayLimit: 20
    });

    expect(recentPool.length).toBe(22);
    expect(fiveStarLatest.length).toBe(20);
    expect(fiveStarLatest[0].reviewId).toBe('newest-five-star');
    expect(fiveStarLatest.some((r: { reviewId: string }) => r.reviewId === 'low-rating-ignored')).toBe(false);
    expect(fiveStarLatest.some((r: { reviewId: string }) => r.reviewId === 'old-0')).toBe(false);
  });

  it('busca via Places API (New) com verificação anti-homônimo e ordenação decrescente', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          id: 'ChIJ_TEST',
          displayName: { text: 'Dr. Ricardo Dornas Neurologista' },
          formattedAddress: 'Av. dos Andradas, 3323, Belo Horizonte - MG',
          nationalPhoneNumber: '(31) 98329-8550',
          websiteUri: 'https://drricardodornasneurologista.com/',
          rating: 5,
          userRatingCount: 20,
          reviews: [
            {
              name: 'rev-1',
              rating: 5,
              authorAttribution: { displayName: 'Nova Paciente', photoUri: '' },
              text: { text: 'Excelente neurologista em Belo Horizonte.' },
              publishTime: '2026-11-27T14:00:00.000Z'
            }
          ]
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const result = await fetchLatest50GoogleReviews(
      {
        googlePlacesApiKey: 'demo-key',
        placeId: 'ChIJ_TEST',
        expected: {
          nameToken: 'Ricardo Dornas',
          city: 'Belo Horizonte',
          phoneDigits: '31983298550',
          domain: 'drricardodornasneurologista.com'
        }
      },
      mockFetch
    );

    expect(result.verified).toBe(true);
    expect(result.reviews[0].authorName).toBe('Nova Paciente');
  });
});
