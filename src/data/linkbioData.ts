import { BRAND } from './brand';
import { buildWhatsAppUrl } from '../domain/links';

export type LinkCardIcon =
  | 'whatsapp'
  | 'calendar'
  | 'clinic'
  | 'maps'
  | 'star'
  | 'instagram'
  | 'globe';

export interface LinkBioActionCard {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  href: string;
  icon: LinkCardIcon;
  highlight?: boolean;
  external: boolean;
}

export interface SpecialtyItem {
  id: string;
  title: string;
  caption: string;
  href: string;
  img: string;
  alt: string;
  width: number;
  height: number;
}

export interface PatientReview {
  author: string;
  timeframe: string;
  quote: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const LINKBIO_ACTIONS: LinkBioActionCard[] = [
  {
    id: 'agendar-bh-whatsapp',
    title: 'Agendar Consulta em Belo Horizonte',
    subtitle: 'Atendimento presencial no Ed. Rossi Andradas Office e dúvidas via WhatsApp',
    badge: 'Mais rápido',
    href: buildWhatsAppUrl(
      BRAND.whatsappBhDigits,
      'Olá! Gostaria de agendar uma consulta presencial com o Dr. Ricardo Dornas em Belo Horizonte.'
    ),
    icon: 'whatsapp',
    highlight: true,
    external: true
  },
  {
    id: 'agendar-online-doctoralia',
    title: 'Agendar On-line e Telemedicina',
    subtitle: 'Horários em tempo real na Doctoralia para consulta presencial ou teleconsulta',
    badge: 'Agenda aberta',
    href: BRAND.doctoraliaBookingUrl,
    icon: 'calendar',
    external: true
  },
  {
    id: 'agendar-curvelo',
    title: 'Atendimento em Curvelo - MG',
    subtitle: 'Gerais de Minas · Particular e convênio Unimed exclusivo da unidade Curvelo',
    href: buildWhatsAppUrl(
      BRAND.whatsappCurveloDigits,
      'Olá! Gostaria de informações sobre consulta com o Dr. Ricardo Dornas em Curvelo.'
    ),
    icon: 'clinic',
    external: true
  },
  {
    id: 'rota-google-maps',
    title: 'Como Chegar ao Consultório (BH)',
    subtitle: 'Av. dos Andradas, 3323, Sala 504 · Santa Tereza (esq. Av. do Contorno)',
    href: BRAND.googleMapsUrl,
    icon: 'maps',
    external: true
  },
  {
    id: 'avaliacoes-google',
    title: 'Avaliações 5,0 no Google e Doctoralia',
    subtitle: 'Confira os 19 depoimentos verificados de pacientes atendidos em BH',
    href: BRAND.googleReviewsUrl,
    icon: 'star',
    external: true
  },
  {
    id: 'instagram-oficial',
    title: 'Conteúdos no Instagram (@drricardodornas)',
    subtitle: 'Orientações médicas sobre enxaqueca, memória, Parkinson e qualidade de vida',
    href: BRAND.instagramUrl,
    icon: 'instagram',
    external: true
  },
  {
    id: 'site-institucional',
    title: 'Acessar Site Oficial Completo',
    subtitle: 'Formação acadêmica detalhada, doenças tratadas e artigos informativos',
    href: BRAND.officialSiteUrl,
    icon: 'globe',
    external: true
  }
];

export const CLINICAL_SPECIALTIES: SpecialtyItem[] = [
  {
    id: 'enxaqueca',
    title: 'Enxaqueca e Cefaleias',
    caption: 'Diagnóstico preciso e bloqueio com toxina botulínica para dor crônica',
    href: buildWhatsAppUrl(
      BRAND.whatsappBhDigits,
      'Olá! Gostaria de agendar avaliação para enxaqueca ou cefaleia com o Dr. Ricardo Dornas.'
    ),
    img: '/img/dr-ricardo-jaleco.webp',
    alt: 'Dr. Ricardo Dornas em atendimento especializado em cefaleias e enxaqueca',
    width: 506,
    height: 632
  },
  {
    id: 'parkinson-movimento',
    title: 'Parkinson e Tremores',
    caption: 'Distúrbios do movimento, distonias, tics e terapias com toxina botulínica',
    href: buildWhatsAppUrl(
      BRAND.whatsappBhDigits,
      'Olá! Gostaria de agendar consulta para avaliação de tremores ou doença de Parkinson.'
    ),
    img: '/img/dr-ricardo-consultorio.webp',
    alt: 'Consultório de neurologia do Dr. Ricardo Dornas para distúrbios do movimento',
    width: 698,
    height: 1048
  }
];

export const CREDENTIALS_LIST: string[] = [
  'Medicina e Mestrado em Neurologia e Neurociências (UFF-RJ)',
  'Residência em Neurologia no Hospital Madre Teresa (HMT-BH)',
  'Fellowships em Neurologia Cognitiva, Distúrbios do Movimento e Cefaleias (HC-UFMG)',
  'Responsável pelos Ambulatórios de Parkinson e Cefaleias do HPM-MG',
  'Membro da equipe de Neurologia do HMT-BH e Sociedade Brasileira de Cefaleia'
];

export const PATIENT_REVIEWS: PatientReview[] = [
  {
    author: 'Danielle Garibaldi',
    timeframe: 'Avaliação recente no Google',
    quote:
      'A equipe trabalha com verdadeiro acolhimento ao ser humano. O Dr. Ricardo escuta com atenção, informa com clareza, respeita e oferece diagnósticos precisos.'
  },
  {
    author: 'Rose Muniz',
    timeframe: 'Avaliação verificada no Google',
    quote:
      'Viajamos mais de 3.000 km até Belo Horizonte em busca de tratamento para fortes dores de cabeça. Médico excelente, com vasto conhecimento e muita experiência.'
  },
  {
    author: 'Andréa Lima',
    timeframe: 'Avaliação verificada no Google',
    quote:
      'Nos ouve com atenção, paciência e empatia. Consegue entender com precisão o que estamos passando, com muita gentileza e competência.'
  }
];

export const LINKBIO_FAQS: FaqItem[] = [
  {
    question: 'Como agendar consulta com o Dr. Ricardo Dornas em Belo Horizonte?',
    answer:
      'O agendamento para Belo Horizonte pode ser feito diretamente pelo WhatsApp (31) 98329-8550 ou pela agenda on-line da Doctoralia. O consultório fica na Av. dos Andradas, 3323, sala 504, bairro Santa Tereza.'
  },
  {
    question: 'Quais são os horários de atendimento presencial em Belo Horizonte?',
    answer:
      'Os atendimentos presenciais em Belo Horizonte ocorrem às terças-feiras das 08h às 12h e às quartas-feiras das 14h às 18h, com marcação prévia pela secretaria.'
  },
  {
    question: 'O Dr. Ricardo Dornas realiza teleconsulta on-line?',
    answer:
      'Sim. Pacientes de outras cidades ou estados podem agendar teleconsulta on-line com segurança diretamente pela plataforma Doctoralia ou solicitando orientação via WhatsApp.'
  },
  {
    question: 'Quais doenças neurológicas são atendidas no consultório?',
    answer:
      'O acompanhamento abrange enxaqueca e outras cefaleias, doença de Parkinson e tremores, Alzheimer e alterações de memória, TDAH, epilepsia, AVC, neuropatias periféricas, insônia e aplicação de toxina botulínica terapêutica.'
  },
  {
    question: 'Como funciona o atendimento por convênio médico?',
    answer:
      'Em Belo Horizonte e na telemedicina o atendimento é particular, com emissão de recibo médico para solicitação de reembolso junto ao plano de saúde. Na unidade de Curvelo - MG há atendimento particular e pelo convênio Unimed.'
  }
];
