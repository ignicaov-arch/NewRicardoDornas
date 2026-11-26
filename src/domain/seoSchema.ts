import { BRAND, CANONICAL_LINKBIO_URL, SITE_BASE_URL } from '../data/brand';
import { LINKBIO_FAQS } from '../data/linkbioData';

export type PageKind = 'linkbio' | 'privacy' | 'not-found';

/**
 * Gera grafo Schema.org JSON-LD unificado (@graph) com E-E-A-T medico, FAQ e Wikidata.
 */
export function buildLinkBioSchemaGraph(pageKind: PageKind): string {
  const physicianId = `${SITE_BASE_URL}/#physician`;
  const clinicId = `${SITE_BASE_URL}/#clinic`;
  const websiteId = `${SITE_BASE_URL}/#website`;
  const pageUrl =
    pageKind === 'privacy'
      ? `${SITE_BASE_URL}/politica-de-privacidade`
      : CANONICAL_LINKBIO_URL;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'MedicalClinic',
      '@id': clinicId,
      name: `${BRAND.shortName} · Neurologia`,
      url: CANONICAL_LINKBIO_URL,
      image: `${SITE_BASE_URL}/img/og-ricardo-dornas-1200x630.webp`,
      logo: `${SITE_BASE_URL}/img/logo-color.png`,
      description: BRAND.bioSummary,
      telephone: '+5531983298550',
      email: BRAND.email,
      priceRange: '$$',
      medicalSpecialty: 'Neurology',
      address: {
        '@type': 'PostalAddress',
        streetAddress: `${BRAND.addresses.bh.street}, Sala 504`,
        addressLocality: 'Belo Horizonte',
        addressRegion: 'MG',
        postalCode: '31010-560',
        addressCountry: 'BR'
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: BRAND.addresses.bh.geo.lat,
        longitude: BRAND.addresses.bh.geo.lng
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'Tuesday',
          opens: '08:00',
          closes: '12:00'
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'Wednesday',
          opens: '14:00',
          closes: '18:00'
        }
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: BRAND.rating.value,
        bestRating: '5',
        worstRating: '1',
        ratingCount: String(BRAND.rating.count),
        reviewCount: String(BRAND.rating.count)
      },
      sameAs: [BRAND.instagramUrl, BRAND.officialSiteUrl, BRAND.doctoraliaUrl, BRAND.linkedinUrl]
    },
    {
      '@type': 'Physician',
      '@id': physicianId,
      name: BRAND.fullName,
      jobTitle: BRAND.specialty,
      identifier: `${BRAND.crm} / ${BRAND.rqe}`,
      image: `${SITE_BASE_URL}/img/dr-ricardo-hero.webp`,
      url: CANONICAL_LINKBIO_URL,
      worksFor: { '@id': clinicId },
      sameAs: [BRAND.instagramUrl, BRAND.doctoraliaUrl, BRAND.linkedinUrl],
      about: [
        {
          '@type': 'MedicalSpecialty',
          name: 'Neurologia',
          sameAs: 'https://www.wikidata.org/wiki/Q83042'
        },
        {
          '@type': 'MedicalCondition',
          name: 'Enxaqueca',
          sameAs: 'https://www.wikidata.org/wiki/Q133823'
        },
        {
          '@type': 'MedicalCondition',
          name: 'Doença de Parkinson',
          sameAs: 'https://www.wikidata.org/wiki/Q11085'
        },
        {
          '@type': 'MedicalCondition',
          name: 'Doença de Alzheimer',
          sameAs: 'https://www.wikidata.org/wiki/Q11081'
        }
      ]
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${SITE_BASE_URL}/`,
      name: `${BRAND.shortName} · Neurologista`,
      inLanguage: 'pt-BR',
      publisher: { '@id': clinicId }
    },
    {
      '@type': 'ProfilePage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: `${BRAND.shortName} | Links Oficiais e Agendamento`,
      datePublished: '2026-11-26',
      dateModified: BRAND.updatedIso,
      mainEntity: { '@id': physicianId },
      isPartOf: { '@id': websiteId },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['.rd-answer-first', '.rd-faq__q', '.rd-faq__a']
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'LinkBio Oficial', item: CANONICAL_LINKBIO_URL }
      ]
    }
  ];

  if (pageKind === 'linkbio') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${CANONICAL_LINKBIO_URL}#faq`,
      mainEntity: LINKBIO_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
