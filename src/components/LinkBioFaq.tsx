import { LINKBIO_FAQS } from '../data/linkbioData';

export function LinkBioFaq() {
  return (
    <section className="rd-panel rd-reveal" aria-labelledby="faq-titulo">
      <h2 className="rd-section-heading" id="faq-titulo">
        Dúvidas Frequentes sobre Consultas
      </h2>
      <div className="rd-faq-list">
        {LINKBIO_FAQS.map((item, index) => (
          <details
            key={item.question}
            className="rd-faq-item"
            data-faq-id={`faq-${index + 1}`}
            data-faq-question={item.question}
          >
            <summary className="rd-faq-summary">
              <span className="rd-faq__q">{item.question}</span>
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
                style={{ flexShrink: 0 }}
              >
                <path d="M6 9l6 6 6-6" vectorEffect="non-scaling-stroke" />
              </svg>
            </summary>
            <p className="rd-faq__a">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default LinkBioFaq;
