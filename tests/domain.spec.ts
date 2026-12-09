import { describe, it, expect } from 'vitest';
import { BRAND, CANONICAL_LINKBIO_URL } from '../src/data/brand';
import { GOOGLE_REVIEWS_DATA } from '../src/data/googleReviews';
import { CREDENTIALS_LIST, LINKBIO_ACTIONS, LINKBIO_FAQS } from '../src/data/linkbioData';
import { buildWhatsAppUrl, getBhScheduleStatus, sanitizeSafeUrl } from '../src/domain/links';
import {
  createDefaultConsentState,
  parseConsentState,
  serializeConsentState
} from '../src/domain/lgpdConsent';
import { buildLinkBioSchemaGraph } from '../src/domain/seoSchema';

describe('Sanitização de URLs e WhatsApp oficial', () => {
  it('bloqueia esquemas perigosos e preserva URLs seguras', () => {
    expect(sanitizeSafeUrl('')).toBe('#');
    expect(sanitizeSafeUrl('#secao')).toBe('#secao');
    expect(sanitizeSafeUrl('not a url')).toBe('#');
    expect(sanitizeSafeUrl('javascript:alert(1)')).toBe('#');
    expect(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(sanitizeSafeUrl('//evil.example.com')).toBe('#');
    expect(sanitizeSafeUrl('/politica-de-privacidade')).toBe('/politica-de-privacidade');
    expect(sanitizeSafeUrl('https://wa.me/5531983298550')).toBe('https://wa.me/5531983298550');
    expect(sanitizeSafeUrl('mailto:drricardodornas@gmail.com')).toBe('mailto:drricardodornas@gmail.com');
  });

  it('monta URL wa.me com dígitos normalizados e sem número errado DDD 14', () => {
    const url = buildWhatsAppUrl('(31) 98329-8550', 'Olá, gostaria de agendar');
    expect(url).toContain('https://wa.me/5531983298550?text=');
    expect(buildWhatsAppUrl('5531983298550', '')).toBe('https://wa.me/5531983298550');
    expect(buildWhatsAppUrl('', 'oi')).toBe('#');
    expect(buildWhatsAppUrl('123', 'oi')).toBe('#');

    const serializedData = JSON.stringify({ BRAND, LINKBIO_ACTIONS });
    expect(serializedData).not.toContain('5514991556999');
  });

  it('orienta consulta de disponibilidade com a secretaria sem expor horários fixos', () => {
    const status = getBhScheduleStatus(new Date('2026-12-09T13:00:00Z'));
    expect(status.isOpenNow).toBe(true);
    expect(status.label).toBe('Consultar disponibilidade com a secretaria');
    expect(BRAND.addresses.bh.hours).toBe('Consultar disponibilidade com a secretaria');
    expect(BRAND.addresses.curvelo.hours).toBe('Consultar disponibilidade com a secretaria');
    expect(BRAND.bioSummary.toLowerCase()).not.toContain('sono');
  });
});

describe('Dados oficiais, E-E-A-T e Schema.org @graph', () => {
  it('mantém CRM, RQE, nota Google 5,0, Doctoralia 255 e copy sem travessões de IA', () => {
    expect(BRAND.crm).toBe('CRM-MG 75540');
    expect(BRAND.rqe).toBe('RQE 50399');
    expect(BRAND.rating.count).toBe(19);
    expect(BRAND.doctoraliaRating.count).toBe(255);
    expect(CREDENTIALS_LIST.length).toBeGreaterThanOrEqual(4);
    expect(GOOGLE_REVIEWS_DATA.reviews.length).toBeGreaterThanOrEqual(5);

    const allCopy = JSON.stringify({ BRAND, LINKBIO_ACTIONS, LINKBIO_FAQS, GOOGLE_REVIEWS_DATA });
    expect(allCopy).not.toContain(' — ');
    expect(allCopy).not.toContain(' – ');
    expect(allCopy.toLowerCase()).not.toContain('distúrbios do sono');
    expect(allCopy.toLowerCase()).not.toContain('terça 08h');
  });

  it('gera JSON-LD @graph válido para linkbio, privacy e not-found', () => {
    const raw = buildLinkBioSchemaGraph('linkbio').replace(/\\u003c/g, '<');
    const parsed = JSON.parse(raw) as { '@graph': Array<{ '@type': string; url?: string }> };
    const types = parsed['@graph'].map((n) => n['@type']);
    expect(types).toContain('MedicalClinic');
    expect(types).toContain('Physician');
    expect(types).toContain('FAQPage');
    expect(parsed['@graph'][0].url).toBe(CANONICAL_LINKBIO_URL);

    const privacyRaw = buildLinkBioSchemaGraph('privacy').replace(/\\u003c/g, '<');
    const privacyParsed = JSON.parse(privacyRaw) as { '@graph': Array<{ '@type': string; url?: string }> };
    expect(privacyParsed['@graph'].map((n) => n['@type'])).not.toContain('FAQPage');
    expect(privacyParsed['@graph'][3].url).toContain('/politica-de-privacidade');

    const notFoundRaw = buildLinkBioSchemaGraph('not-found').replace(/\\u003c/g, '<');
    expect(JSON.parse(notFoundRaw)['@graph'].length).toBe(5);
  });
});

describe('Consentimento LGPD granular (Portão 0)', () => {
  it('inicia com analytics e preferências desmarcados por padrão', () => {
    const def = createDefaultConsentState();
    expect(def.essential).toBe(true);
    expect(def.preferences).toBe(false);
    expect(def.analytics).toBe(false);
  });

  it('serializa e analisa JSON com segurança contra payload inválido', () => {
    expect(parseConsentState(null)).toBeNull();
    expect(parseConsentState('{invalido')).toBeNull();
    expect(parseConsentState('null')).toBeNull();
    expect(parseConsentState('123')).toBeNull();
    expect(parseConsentState(JSON.stringify({ preferences: false, analytics: true, updatedAt: 99 }))).toEqual({
      essential: true,
      preferences: false,
      analytics: true,
      updatedAt: ''
    });
    const raw = serializeConsentState(true, false, new Date('2026-11-26T12:00:00Z'));
    expect(parseConsentState(raw)).toEqual({
      essential: true,
      preferences: true,
      analytics: false,
      updatedAt: '2026-11-26T12:00:00.000Z'
    });
    expect(JSON.parse(serializeConsentState(false, true)).analytics).toBe(true);
  });
});
