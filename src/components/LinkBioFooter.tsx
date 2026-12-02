import { BRAND } from '../data/brand';
import { sanitizeSafeUrl } from '../domain/links';

export function LinkBioFooter() {
  const siteHref = sanitizeSafeUrl(BRAND.officialSiteUrl);
  const linkedinHref = sanitizeSafeUrl(BRAND.linkedinUrl);

  return (
    <div className="rd-footer__inner">
      <img
        src="/img/logo-white.webp"
        alt="Selo branco oficial Dr. Ricardo Dornas Neurologista"
        width={86}
        height={86}
        loading="lazy"
        decoding="async"
        style={{ width: '76px', height: '76px', objectFit: 'contain' }}
      />

      <div>
        <p style={{ margin: '0 0 0.3rem', fontWeight: 700, fontSize: '0.96rem' }}>
          {BRAND.fullName} · {BRAND.specialty}
        </p>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.82)' }}>
          {BRAND.crm} · {BRAND.rqe} · Belo Horizonte e Curvelo - MG
        </p>
      </div>

      <div className="rd-footer__links">
        <a
          href="/linkbio"
          className="rd-footer__pill text-white"
          style={{ color: '#ffffff' }}
          data-track-id="footer-linkbio"
          data-track-label="Rodapé: LinkBio Oficial"
          data-track-category="conteudo"
        >
          LinkBio Oficial
        </a>
        <a
          href={siteHref}
          target="_blank"
          rel="noopener noreferrer"
          className="rd-footer__pill text-white"
          style={{ color: '#ffffff' }}
          data-track-id="footer-site-completo"
          data-track-label="Rodapé: Site Completo"
          data-track-category="conteudo"
        >
          Site Completo
        </a>
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          className="rd-footer__pill text-white"
          style={{ color: '#ffffff' }}
          data-track-id="footer-linkedin"
          data-track-label="Rodapé: LinkedIn"
          data-track-category="conteudo"
        >
          LinkedIn
        </a>
        <a
          href="/politica-de-privacidade"
          className="rd-footer__pill text-white"
          style={{ color: '#ffffff' }}
          data-track-id="footer-privacidade"
          data-track-label="Rodapé: Privacidade LGPD"
          data-track-category="outros"
        >
          Privacidade LGPD
        </a>
        <button
          type="button"
          id="rd-open-lgpd"
          className="rd-footer__pill"
          style={{ color: '#ffffff' }}
        >
          Preferências de Cookies
        </button>
      </div>

      <p style={{ margin: 0, fontSize: '0.76rem', color: 'rgba(255, 255, 255, 0.72)' }}>
        © 2026 {BRAND.fullName} · Todos os direitos reservados · Contato: {BRAND.email}
      </p>
    </div>
  );
}

export default LinkBioFooter;
