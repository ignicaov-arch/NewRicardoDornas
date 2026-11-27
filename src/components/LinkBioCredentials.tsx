import { CREDENTIALS_LIST } from '../data/linkbioData';

export function LinkBioCredentials() {
  return (
    <section className="rd-panel rd-reveal" aria-labelledby="formacao-titulo">
      <h2 className="rd-section-heading" id="formacao-titulo">
        Formação Acadêmica e Hospitais
      </h2>
      <ul className="rd-cred-list">
        {CREDENTIALS_LIST.map((item) => (
          <li key={item} className="rd-cred-item">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#154A63"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              style={{ flexShrink: 0, marginTop: '2px' }}
            >
              <path d="M20 6L9 17l-5-5" vectorEffect="non-scaling-stroke" />
            </svg>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default LinkBioCredentials;
