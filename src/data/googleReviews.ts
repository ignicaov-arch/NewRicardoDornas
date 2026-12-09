export interface GoogleReviewItem {
  reviewId: string;
  authorName: string;
  authorUri: string;
  authorPhoto: string;
  guideBadge: string;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string;
}

export interface GoogleReviewsPayload {
  verified: boolean;
  placeId: string;
  dataId: string;
  businessName: string;
  fetchLimit: number;
  displayLimit: number;
  rating: number;
  userRatingCount: number;
  updatedAt: string;
  reviews: GoogleReviewItem[];
  recentPool: GoogleReviewItem[];
}

export const VERIFIED_GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    reviewId: 'Ci9DQUlRQUNvZENodHljRjlvT2pjeVQyMXRkV3B5VEcweWQwNWlTa05HYTFoWE1YYxAB',
    authorName: 'Danielle Garibaldi',
    authorUri: 'https://www.google.com/maps/place/Dr.+Ricardo+Dornas+Neurologista/@-19.9204869,-43.9265021,17z',
    authorPhoto:
      'https://lh3.googleusercontent.com/a-/ALV-UjVvwGG5pdoOG0KvgD4utw78-L8OxmeOCyDYLpxVfJh5AHzQv0M=w36-h36-p-rp-mo-br100',
    guideBadge: '2 avaliações · Google Maps',
    rating: 5,
    text: 'Foi uma experiência extraordinária. A equipe trabalha com verdadeiro acolhimento ao ser humano: desde a Flávia, secretária que demonstra sensibilidade ao ouvir, acolher a dor do paciente e encaminhar com cuidado, até o Dr. Ricardo, um profissional que escuta com atenção, informa com clareza, respeita, aconselha e oferece diagnósticos precisos. Profissionais assim nos fazem acreditar em uma medicina integrada, humana e transformadora. Minha gratidão por todo o cuidado e dedicação!',
    relativeTime: 'há um mês',
    publishTime: '2026-10-27T12:00:00.000Z'
  },
  {
    reviewId: 'Ci9DQUlRQUNvZENodHljRjlvT2xoM2IzQjJSR2szV2pGZmFFdzVjMU00Tld4ZmJWRRAB',
    authorName: 'Andréa Lima',
    authorUri: 'https://www.google.com/maps/place/Dr.+Ricardo+Dornas+Neurologista/@-19.9204869,-43.9265021,17z',
    authorPhoto:
      'https://lh3.googleusercontent.com/a/ACg8ocKvsFlJGCG_BLCkvWhcLh1z9ebAU06PH46mgDZI5pD3yn5bAg=w36-h36-p-rp-mo-br100',
    guideBadge: '6 avaliações · Google Maps',
    rating: 5,
    text: 'Experiência MARAVILHOSA! Melhor do que imagina! Nos ouve com atenção, paciência e empatia. Consegue entender com precisão o que estamos passando...Além de ser muito gentil,educado e competência!Com certeza voltarei aqui pra falar do meu problema resolvido...Eu creio!',
    relativeTime: 'há 4 meses',
    publishTime: '2026-08-27T12:00:00.000Z'
  },
  {
    reviewId: 'Ci9DQUlRQUNvZENodHljRjlvT2pOdlVuZHNjWGRSUTE5dFZIYzBTWE5FZFcxUWMzYxAB',
    authorName: 'Rose Muniz',
    authorUri: 'https://www.google.com/maps/place/Dr.+Ricardo+Dornas+Neurologista/@-19.9204869,-43.9265021,17z',
    authorPhoto:
      'https://lh3.googleusercontent.com/a-/ALV-UjXv3gmva6Ke7j4SZMdudGoUQBX4Dji7vXHD7FQsU6FmjfNCkLY=w36-h36-p-rp-mo-br100',
    guideBadge: '1 avaliação · Google Maps',
    rating: 5,
    text: 'Quero deixar registrado o meu mais sincero agradecimento ao Dr. Ricardo Dornas.\n\nViajamos mais de 3.000 km, saindo de São Luís, Maranhão, até Belo Horizonte, em busca de um tratamento eficaz para as fortes e intensas dores de cabeça da minha filha. Desde o primeiro atendimento no consultório, tivemos a certeza de que fizemos a escolha certa.\n\nEstamos apenas iniciando o tratamento, mas já percebemos algumas melhoras no quadro, o que renova ainda mais a nossa esperança e confiança no processo.\n\nPosso afirmar, com toda convicção, que foi uma das melhores decisões que nossa família tomou. O Dr. Ricardo Dornas é um médico excelente, com vasto conhecimento e muita experiência. Além da competência, transmite tranquilidade, segurança e confiança aos seus pacientes e, principalmente, às famílias que acompanham esse processo tão delicado.\n\nNossos parabéns a esse médico incrível. Toda a nossa família é imensamente grata pelo cuidado, acolhimento e dedicação.',
    relativeTime: 'há 6 meses',
    publishTime: '2026-05-27T12:00:00.000Z'
  },
  {
    reviewId: 'Ci9DQUlRQUNvZENodHljRjlvT21aelNIQnBURUp2V1doQmRERkdkbFJhU0ZKRFZWRRAB',
    authorName: 'Priscilla Rodrigues',
    authorUri: 'https://www.google.com/maps/place/Dr.+Ricardo+Dornas+Neurologista/@-19.9204869,-43.9265021,17z',
    authorPhoto:
      'https://lh3.googleusercontent.com/a/ACg8ocKnS-aRSITilcfzK-CmNqY0yim68spHSC5I_XtM15MytqNHWQ=w36-h36-p-rp-mo-br100',
    guideBadge: 'Local Guide · 3 avaliações',
    rating: 5,
    text: 'A consulta com Dr.Ricardo foi excelente.\nMédico competente,atencioso,explicou todos os detalhes com calma,paciência e respeito.\nEstamos confiantes no tratamento dele para minha avó e sei que ela está em excelentes mãos.\nAgradecimento também especial para a secretária Flávia,ela foi maravilhosa e me deu todo suporte e apoio necessário para que essa consulta acontecesse.',
    relativeTime: 'há 8 meses',
    publishTime: '2026-03-27T12:00:00.000Z'
  },
  {
    reviewId: 'Ci9DQUlRQUNvZENodHljRjlvT2pJMlVHaHhZVXRXT1V4aVl6WkhVM0IwVUc5NGRXYxAB',
    authorName: 'Clarissa Iasmine Vasconcelos Santos',
    authorUri: 'https://www.google.com/maps/place/Dr.+Ricardo+Dornas+Neurologista/@-19.9204869,-43.9265021,17z',
    authorPhoto:
      'https://lh3.googleusercontent.com/a/ACg8ocInqQKHFO17Z577out5FMDVx3lmhMx5CQ_joUBU3kwnSPgpZQ=w36-h36-p-rp-mo-br100',
    guideBadge: '2 avaliações · Google Maps',
    rating: 5,
    text: 'O atendimento do Dr Ricardo foi excelente! A começar pela marcação da consulta com a Flávia que muito educada e atenciosa! Durante a consulta o Dr Ricardo foi muito atento às questões apresentadas e nos deu um diagnóstico com bastante clareza e muita muita segurança!',
    relativeTime: 'há 10 meses',
    publishTime: '2026-02-27T12:00:00.000Z'
  }
];

export const GOOGLE_REVIEWS_DATA: GoogleReviewsPayload = {
  verified: true,
  placeId: '',
  dataId: '0xa699e086111789:0xe04f180a9f5ffe11',
  businessName: 'Dr. Ricardo Dornas Neurologista',
  fetchLimit: 50,
  displayLimit: 20,
  rating: 5.0,
  userRatingCount: 19,
  updatedAt: '2026-12-09T12:55:00.000Z',
  reviews: VERIFIED_GOOGLE_REVIEWS,
  recentPool: VERIFIED_GOOGLE_REVIEWS
};
