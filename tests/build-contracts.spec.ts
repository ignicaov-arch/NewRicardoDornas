import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { TRACKABLE_LINK_CATALOG } from '../src/domain/painel/catalog';

const ROOT = path.resolve(process.cwd());

describe('Contratos de LinkBio, SEO/GEO e Zero Infraestrutura', () => {
  it('mantém public/_redirects sem catch-all SPA Soft-404 e _headers sem cache longo em HTML', () => {
    const redirects = fs.readFileSync(path.join(ROOT, 'public', '_redirects'), 'utf8');
    expect(redirects).not.toMatch(/^\s*\/\*\s+\/index\.html\s+200/m);
    expect(redirects).toContain('/links  /linkbio  308');

    const headers = fs.readFileSync(path.join(ROOT, 'public', '_headers'), 'utf8');
    expect(headers).toContain('must-revalidate');
    expect(headers).toContain('/_astro/*');
    expect(headers).toContain('immutable');
  });

  it('mantém public/robots.txt, sitemap.xml e llms.txt válidos sem expor infraestrutura', () => {
    const robots = fs.readFileSync(path.join(ROOT, 'public', 'robots.txt'), 'utf8');
    expect(robots).toContain('User-agent: GPTBot');
    expect(robots).toContain('User-agent: ClaudeBot');
    expect(robots).toContain('User-agent: PerplexityBot');
    expect(robots).toContain('Sitemap: https://newricardodornas.pages.dev/sitemap.xml');

    const sitemap = fs.readFileSync(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain('<urlset');
    expect(sitemap).toContain('https://newricardodornas.pages.dev/linkbio');

    const llms = fs.readFileSync(path.join(ROOT, 'public', 'llms.txt'), 'utf8');
    expect(llms).toContain('CRM-MG 75540');
    expect(llms).not.toMatch(/cloudflare|astro|react|lenis|gsap|github|vite/i);
  });

  it('configura Lenis 144Hz com respectReducedMotion: false e syncTouch: true', () => {
    const motion = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'smoothMotion.ts'), 'utf8');
    expect(motion).toContain("import 'lenis/dist/lenis.css'");
    expect(motion).toContain('respectReducedMotion: false');
    expect(motion).toContain('syncTouch: true');
    expect(motion).toContain('lerp: 0.06');
  });

  it('mantém /linkbio com 1 fileira única rolando, auto-sync, rotas Functions e scrollbar visível', () => {
    const reviewsCmp = fs.readFileSync(path.join(ROOT, 'src', 'components', 'GoogleReviews.tsx'), 'utf8');
    expect(reviewsCmp).toContain('data-google-reviews');
    expect(reviewsCmp).toContain('data-reviews-layout="single"');
    expect(reviewsCmp).not.toContain('data-reviews-row="2"');
    expect(reviewsCmp).not.toContain('marquee-ltr');

    const linkbioPage = fs.readFileSync(path.join(ROOT, 'src', 'pages', 'linkbio.astro'), 'utf8');
    expect(linkbioPage).toContain('<GoogleReviews />');

    const tokensCss = fs.readFileSync(path.join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
    expect(tokensCss).not.toMatch(/html\s*\{[^}]*scrollbar-width\s*:\s*none/);
    expect(tokensCss).toContain('color-scheme: light');
    expect(tokensCss).toContain('@supports not (scrollbar-color: auto)');

    const routesJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', '_routes.json'), 'utf8')) as {
      include: string[];
    };
    expect(routesJson.include).toContain('/api/*');

    const fnCode = fs.readFileSync(path.join(ROOT, 'functions', 'api', 'google-reviews.js'), 'utf8');
    expect(fnCode).toContain('export async function onRequestGet');
    expect(fnCode).toContain('export async function onRequestHead');
  });

  it('remove contagem (19 avaliações), inclui botão Atendimento online e pré-marca consentimento', () => {
    const gReviews = fs.readFileSync(path.join(ROOT, 'src', 'components', 'GoogleReviews.tsx'), 'utf8');
    const gScript = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'googleReviews.ts'), 'utf8');
    const profile = fs.readFileSync(path.join(ROOT, 'src', 'components', 'LinkBioProfile.tsx'), 'utf8');
    expect(gReviews).not.toContain('BRAND.rating.count');
    expect(gScript).not.toContain('userRatingCount} avaliações');
    expect(profile).not.toContain('BRAND.rating.count');

    const locations = fs.readFileSync(path.join(ROOT, 'src', 'components', 'LinkBioLocations.tsx'), 'utf8');
    expect(locations).toContain('Atendimento online');
    expect(locations).toContain('unidades-atendimento-online');
    expect(TRACKABLE_LINK_CATALOG.some((item) => item.buttonId === 'unidades-atendimento-online')).toBe(true);

    const cookieConsent = fs.readFileSync(path.join(ROOT, 'src', 'components', 'CookieConsent.tsx'), 'utf8');
    expect(cookieConsent).toContain('id="rd-lgpd-pref" type="checkbox" defaultChecked={false}');
    expect(cookieConsent).toContain('id="rd-lgpd-analytics" type="checkbox" defaultChecked={false}');
    expect(cookieConsent).toContain('id="rd-lgpd-accept-all"');
    expect(cookieConsent).toContain('Personalizar preferências');
  });
});
