import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { BRAND } from '../src/data/brand';
import {
  DOCTORALIA_REVIEWS_DATA,
  VERIFIED_DOCTORALIA_REVIEWS
} from '../src/data/doctoraliaReviews';
import { TRACKABLE_LINK_CATALOG } from '../src/domain/painel/catalog';

const ROOT = path.resolve(process.cwd());

describe('Avaliações 5★ reais da Doctoralia no LinkBio', () => {
  it('mantém apenas avaliações 5 estrelas verificadas sem travessões de IA', () => {
    expect(DOCTORALIA_REVIEWS_DATA.verified).toBe(true);
    expect(DOCTORALIA_REVIEWS_DATA.rating).toBe(5);
    expect(DOCTORALIA_REVIEWS_DATA.totalReviews).toBe(BRAND.doctoraliaRating.count);
    expect(VERIFIED_DOCTORALIA_REVIEWS.length).toBe(20);

    for (const review of VERIFIED_DOCTORALIA_REVIEWS) {
      expect(review.rating).toBe(5);
      expect(review.authorName.trim().length).toBeGreaterThanOrEqual(2);
      expect(review.dateLabel.trim().length).toBeGreaterThanOrEqual(5);
      expect(review.verifiedTag.trim().length).toBeGreaterThanOrEqual(5);
      expect(review.text.trim().length).toBeGreaterThan(20);
      expect(review.text).not.toContain(' — ');
      expect(review.text).not.toContain(' – ');
      expect(review.verifiedTag).not.toContain(' — ');
      expect(review.verifiedTag).not.toContain(' – ');
    }
  });

  it('renderiza carrossel em fileira única e registra clique no catálogo do painel', () => {
    const cmp = fs.readFileSync(path.join(ROOT, 'src', 'components', 'DoctoraliaProof.tsx'), 'utf8');
    expect(cmp).toContain('data-doctoralia-reviews');
    expect(cmp).toContain('marquee-single');
    expect(cmp).toContain('marquee-rtl');
    expect(cmp).toContain('ler-depoimento-doctoralia');
    expect(cmp).not.toContain('marquee-ltr');

    const catalogItem = TRACKABLE_LINK_CATALOG.find((item) => item.buttonId === 'ler-depoimento-doctoralia');
    expect(catalogItem).toBeDefined();
    expect(catalogItem?.category).toBe('prova_social');
  });
});
