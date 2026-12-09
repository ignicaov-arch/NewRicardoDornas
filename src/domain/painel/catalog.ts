import { LINKBIO_FAQS } from '../../data/linkbioData';

export interface CatalogLinkItem {
  buttonId: string;
  label: string;
  category: string;
  isWhatsapp: boolean;
}

export interface CatalogFaqItem {
  faqId: string;
  question: string;
}

export const TRACKABLE_LINK_CATALOG: CatalogLinkItem[] = [
  { buttonId: 'agendar-bh-whatsapp', label: 'Agendar Consulta em Belo Horizonte', category: 'agendamento', isWhatsapp: true },
  { buttonId: 'whatsapp-float', label: 'WhatsApp Flutuante', category: 'agendamento', isWhatsapp: true },
  { buttonId: 'agendar-curvelo', label: 'Atendimento em Curvelo - MG', category: 'agendamento', isWhatsapp: true },
  { buttonId: 'agendar-online-doctoralia', label: 'Agendar On-line e Telemedicina', category: 'agendamento', isWhatsapp: false },
  { buttonId: 'especialidade-enxaqueca', label: 'Especialidade: Enxaqueca e Cefaleias', category: 'especialidade', isWhatsapp: true },
  { buttonId: 'especialidade-parkinson-movimento', label: 'Especialidade: Parkinson e Tremores', category: 'especialidade', isWhatsapp: true },
  { buttonId: 'rota-google-maps', label: 'Como Chegar ao Consultório (BH)', category: 'localizacao', isWhatsapp: false },
  { buttonId: 'copiar-endereco-bh', label: 'Copiar Endereço BH', category: 'localizacao', isWhatsapp: false },
  { buttonId: 'copiar-endereco-curvelo', label: 'Copiar Endereço Curvelo', category: 'localizacao', isWhatsapp: false },
  { buttonId: 'unidades-atendimento-online', label: 'Atendimento Online (Unidades)', category: 'agendamento', isWhatsapp: false },
  { buttonId: 'avaliacoes-google', label: 'Avaliações 5,0 no Google e Doctoralia', category: 'prova_social', isWhatsapp: false },
  { buttonId: 'doctoralia-pontos-fortes', label: 'Ver Perfil na Doctoralia (255 Avaliações)', category: 'prova_social', isWhatsapp: false },
  { buttonId: 'ler-depoimento-doctoralia', label: 'Depoimento Doctoralia (Carrossel)', category: 'prova_social', isWhatsapp: false },
  { buttonId: 'ver-avaliacoes-google', label: 'Ver Avaliações no Google', category: 'prova_social', isWhatsapp: false },
  { buttonId: 'ler-depoimento-google', label: 'Depoimento de Paciente (Carrossel)', category: 'prova_social', isWhatsapp: false },
  { buttonId: 'instagram-oficial', label: 'Conteúdos no Instagram (@drricardodornas)', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'topbar-instagram', label: 'Topbar Instagram', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'site-institucional', label: 'Acessar Site Oficial Completo', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'topbar-site-oficial', label: 'Topbar Site Oficial', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'footer-linkbio', label: 'Rodapé: LinkBio Oficial', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'footer-site-completo', label: 'Rodapé: Site Completo', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'footer-linkedin', label: 'Rodapé: LinkedIn', category: 'conteudo', isWhatsapp: false },
  { buttonId: 'footer-privacidade', label: 'Rodapé: Privacidade LGPD', category: 'outros', isWhatsapp: false }
];

export const FAQ_CATALOG: CatalogFaqItem[] = LINKBIO_FAQS.map((item, idx) => ({
  faqId: `faq-${idx + 1}`,
  question: item.question
}));
