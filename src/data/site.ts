import type { Localized } from '../i18n';

export const site = {
  name: 'Gabriel Taormina',
  role: 'Software engineer',
  /** ruoli che si alternano accanto al logo nell'header */
  roles: ['Software engineer', 'AI engineer', 'Robotics engineer', 'Vision engineer', 'Full stack developer'],
  location: { en: 'Venice, IT', it: 'Venezia, IT' } satisfies Localized,
  /** CV da scaricare, uno per lingua */
  cvPath: { en: '/pdf/CV_github.pdf', it: '/pdf/temp_ita.pdf' } satisfies Localized,
};

/** voci del menu: l'id è quello della sezione */
export const nav: { id: string; label: Localized }[] = [
  { id: 'about', label: { en: 'About', it: 'Chi sono' } },
  { id: 'resume', label: { en: 'Resume', it: 'Percorso' } },
  { id: 'projects', label: { en: 'Projects', it: 'Progetti' } },
  { id: 'skills', label: { en: 'Skills', it: 'Competenze' } },
  { id: 'contact', label: { en: 'Contact', it: 'Contatti' } },
];
