import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, it, expect, beforeEach } from 'vitest';
import { onRequestGet as authGet, onRequestPost as authPost } from '../functions/api/painel/auth.js';
import { onRequestPost as logoutPost } from '../functions/api/painel/logout.js';
import { onRequestGet as metricsGet } from '../functions/api/painel/metrics.js';
import { onRequestGet as exportGet } from '../functions/api/painel/export.js';
import { onRequestPost as collectPost } from '../functions/api/analytics/collect.js';

function createSqliteD1Adapter() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(fs.readFileSync(path.resolve('migrations/0001_analytics.sql'), 'utf8'));
  sqlite.exec(fs.readFileSync(path.resolve('migrations/0002_security_hardening.sql'), 'utf8'));
  sqlite.exec(fs.readFileSync(path.resolve('migrations/0003_rich_telemetry.sql'), 'utf8'));

  return {
    prepare(sql: string) {
      const stmt = sqlite.prepare(sql);
      let bound: Array<string | number | null> = [];
      const api = {
        bind(...args: Array<string | number | null>) {
          bound = args;
          return api;
        },
        async first() {
          return stmt.get(...bound) ?? null;
        },
        async all() {
          return { results: stmt.all(...bound) };
        },
        async run() {
          stmt.run(...bound);
          return { success: true };
        }
      };
      return api;
    }
  };
}

describe('API do Painel de Performance e Telemetria (D1 real + segurança V2)', () => {
  let db: ReturnType<typeof createSqliteD1Adapter>;
  const env = {
    ANALYTICS_DB: undefined as unknown as ReturnType<typeof createSqliteD1Adapter>,
    PAINEL_ACCESS_TOKEN: 'token-secreto-teste-123',
    PAINEL_SESSION_SECRET: 'chave-hmac-super-segura-com-mais-de-32-caracteres'
  };

  beforeEach(() => {
    db = createSqliteD1Adapter();
    env.ANALYTICS_DB = db;
  });

  it('falha fechado (503) se DB/segredos faltarem e bloqueia sem sessão (401)', async () => {
    const missingDb = await authPost({
      env: { PAINEL_ACCESS_TOKEN: 'x', PAINEL_SESSION_SECRET: 'y'.repeat(32) },
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'qualquer' })
      })
    });
    expect(missingDb.status).toBe(503);

    const noCookie = await metricsGet({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/metrics')
    });
    expect(noCookie.status).toBe(401);
    expect(noCookie.headers.get('Cache-Control')).toContain('no-store');
  });

  it('aplica rate limit atômico (429), rejeita Content-Type não-JSON (415) e origem externa (403)', async () => {
    const wrongCt = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ token: 'x' })
      })
    });
    expect(wrongCt.status).toBe(415);

    const badOrigin = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'x' })
      })
    });
    expect(badOrigin.status).toBe(403);

    const localOriginOnProd = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { Origin: 'http://localhost:4321', 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'x' })
      })
    });
    expect(localOriginOnProd.status).toBe(403);

    const extraField = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'x', role: 'admin' })
      })
    });
    expect(extraField.status).toBe(400);

    const burst = await Promise.all(
      Array.from({ length: 5 }, () =>
        authPost({
          env,
          request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
            method: 'POST',
            headers: { 'CF-Connecting-IP': '198.51.100.42', 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: 'errado' })
          })
        })
      )
    );
    expect(burst.every((r) => r.status === 401)).toBe(true);

    const blockedRes = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { 'CF-Connecting-IP': '198.51.100.42', 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: env.PAINEL_ACCESS_TOKEN })
      })
    });
    expect(blockedRes.status).toBe(429);
    expect(Number(blockedRes.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('autentica com __Host-, registra eventos, valida datas, exporta CSV seguro e revoga sessão no logout', async () => {
    const loginRes = await authPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        method: 'POST',
        headers: { 'CF-Connecting-IP': '203.0.113.9', 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: env.PAINEL_ACCESS_TOKEN })
      })
    });
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers.get('Set-Cookie') || '';
    expect(setCookie).toContain('__Host-rd_painel_session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=Strict');
    const cookiePair = setCookie.split(';')[0];

    const sessionCheck = await authGet({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/auth', {
        headers: { Cookie: cookiePair }
      })
    });
    expect((await sessionCheck.json() as { authenticated: boolean }).authenticated).toBe(true);

    const invalidDateRes = await metricsGet({
      env,
      request: new Request(
        'https://newricardodornas.pages.dev/api/painel/metrics?range=custom&from=2026-99-99&to=2026-12-02',
        { headers: { Cookie: cookiePair } }
      )
    });
    expect(invalidDateRes.status).toBe(400);

    const pvRes = await collectPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/analytics/collect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'
        },
        body: JSON.stringify({
          type: 'pageview',
          sessionId: 'sess_12345678',
          visitorId: 'vis_12345678',
          path: '/linkbio',
          referrer: 'https://l.instagram.com/?u=test',
          utmSource: 'instagram',
          durationSeconds: 18,
          scrollDepth: 100,
          scroll25: true,
          scroll50: true,
          scroll75: true,
          scroll100: true
        })
      })
    });
    expect(pvRes.status).toBe(202);

    const faqRes = await collectPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/analytics/collect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'
        },
        body: JSON.stringify({
          type: 'faq',
          sessionId: 'sess_12345678',
          visitorId: 'vis_12345678',
          path: '/linkbio',
          utmSource: 'instagram',
          faqId: 'faq-1',
          faqQuestion: 'Como agendar consulta com o Dr. Ricardo Dornas em Belo Horizonte?'
        })
      })
    });
    expect(faqRes.status).toBe(202);

    await collectPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/analytics/collect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'
        },
        body: JSON.stringify({
          type: 'click',
          sessionId: 'sess_12345678',
          visitorId: 'vis_12345678',
          path: '/linkbio',
          utmSource: 'instagram',
          buttonId: 'agendar-bh-whatsapp',
          buttonLabel: ' =CMD|Agendar BH',
          category: 'agendamento',
          isWhatsapp: true,
          targetUrl: 'https://wa.me/5531983298550',
          timeToClickSeconds: 7
        })
      })
    });

    const metricsRes = await metricsGet({
      env,
      request: new Request(
        'https://newricardodornas.pages.dev/api/painel/metrics?range=30d&device=mobile&source=instagram&buttonId=agendar-bh-whatsapp',
        { headers: { Cookie: cookiePair } }
      )
    });
    expect(metricsRes.status).toBe(200);
    const data = (await metricsRes.json()) as {
      kpis: { pageviews: number; clicks: number; whatsappClicks: number; faqClicks: number; ctrPercent: number };
      scrollFunnel: { s25: number; s50: number; s75: number; s100: number };
      faqRanking: Array<{ faqId: string; clicks: number }>;
      origins: Array<{ origin: string; pageviews: number }>;
    };
    expect(data.kpis.pageviews).toBe(1);
    expect(data.kpis.clicks).toBe(1);
    expect(data.kpis.whatsappClicks).toBe(1);
    expect(data.kpis.faqClicks).toBe(1);
    expect(data.kpis.ctrPercent).toBe(100);
    expect(data.scrollFunnel.s100).toBe(1);
    expect(data.faqRanking[0]).toMatchObject({ faqId: 'faq-1', clicks: 1 });
    expect(data.origins[0]).toMatchObject({ origin: 'instagram', pageviews: 1 });

    // Verifica clique histórico sem flag is_whatsapp explícita em botão de especialidade WhatsApp
    await collectPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/analytics/collect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'
        },
        body: JSON.stringify({
          type: 'click',
          sessionId: 'sess_12345678',
          visitorId: 'vis_12345678',
          path: '/linkbio',
          utmSource: 'instagram',
          buttonId: 'especialidade-enxaqueca',
          buttonLabel: 'Especialidade: Enxaqueca e Cefaleias',
          category: 'especialidade',
          targetUrl: 'https://wa.me/5531983298550',
          timeToClickSeconds: 9
        })
      })
    });

    const waLegacyRes = await metricsGet({
      env,
      request: new Request(
        'https://newricardodornas.pages.dev/api/painel/metrics?range=30d&buttonId=especialidade-enxaqueca',
        { headers: { Cookie: cookiePair } }
      )
    });
    const waLegacy = (await waLegacyRes.json()) as {
      kpis: { whatsappClicks: number };
      linkRanking: Array<{ buttonId: string; isWhatsapp: boolean }>;
    };
    expect(waLegacy.kpis.whatsappClicks).toBe(1);
    expect(waLegacy.linkRanking[0]).toMatchObject({ buttonId: 'especialidade-enxaqueca', isWhatsapp: true });

    const csvRes = await exportGet({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/export?range=30d', {
        headers: { Cookie: cookiePair }
      })
    });
    expect(csvRes.status).toBe(200);
    expect(await csvRes.text()).toContain('"\'=CMD|Agendar BH"');

    const logoutRes = await logoutPost({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/logout', {
        method: 'POST',
        headers: { Cookie: cookiePair }
      })
    });
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get('Set-Cookie')).toContain('Max-Age=0');

    const replayAfterLogout = await metricsGet({
      env,
      request: new Request('https://newricardodornas.pages.dev/api/painel/metrics', {
        headers: { Cookie: cookiePair }
      })
    });
    expect(replayAfterLogout.status).toBe(401);
  });

  it('nunca expõe o token de acesso hardcoded em src/, functions/ ou public/', () => {
    for (const dir of ['src', 'functions', 'public']) {
      const files = fs.readdirSync(path.resolve(dir), { recursive: true, withFileTypes: true });
      for (const entry of files) {
        if (!entry.isFile()) continue;
        const content = fs.readFileSync(path.join(entry.parentPath, entry.name), 'utf8');
        expect(content.toLowerCase()).not.toContain('ricardounik');
      }
    }
  });
});
