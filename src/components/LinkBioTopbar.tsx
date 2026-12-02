import { BRAND } from '../data/brand';
import { sanitizeSafeUrl } from '../domain/links';

export function LinkBioTopbar() {
  const siteHref = sanitizeSafeUrl(BRAND.officialSiteUrl);
  const igHref = sanitizeSafeUrl(BRAND.instagramUrl);

  return (
    <div className="rd-topbar__inner">
      <a
        className="rd-brand-pill text-current"
        href="/linkbio"
        style={{ color: '#263A58' }}
        aria-label="Página oficial LinkBio Dr. Ricardo Dornas"
      >
        <img
          src="/img/logo-color.webp"
          alt="Logotipo Dr. Ricardo Dornas Neurologista"
          width={144}
          height={32}
          className="rd-brand-pill__img"
          loading="eager"
        />
      </a>

      <nav className="rd-topbar__nav" aria-label="Navegação rápida">
        <a
          className="rd-nav-pill text-current"
          href={igHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#263A58' }}
          aria-label={`Instagram ${BRAND.instagramHandle}`}
          data-track-id="topbar-instagram"
          data-track-label="Topbar Instagram"
          data-track-category="conteudo"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" vectorEffect="non-scaling-stroke" />
            <circle cx="12" cy="12" r="4" vectorEffect="non-scaling-stroke" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
          <span className="rd-nav-label-ig">{BRAND.instagramHandle}</span>
        </a>

        <a
          className="rd-nav-pill text-current"
          href={siteHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#154A63' }}
          data-track-id="topbar-site-oficial"
          data-track-label="Topbar Site Oficial"
          data-track-category="conteudo"
        >
          <span>Site Oficial</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17L17 7M9 7h8v8" vectorEffect="non-scaling-stroke" />
          </svg>
        </a>
      </nav>
    </div>
  );
}

export default LinkBioTopbar;
