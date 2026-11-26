import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';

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
});
