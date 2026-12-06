import type { Localized } from '../i18n';

export interface Education {
  title: Localized;
  subtitle?: Localized;
  period: string;
  place: Localized;
}

export interface Experience {
  title: Localized;
  /** azienda mostrata come link dopo "at" nel titolo */
  company?: { name: string; url: string };
  period: string;
  place?: Localized;
  points: Localized<string[]>;
}

export const education: Education[] = [
  {
    title: { en: "Master's degree in Computer Engineering", it: 'Laurea magistrale in Ingegneria Informatica' },
    subtitle: { en: 'Artificial Intelligence & Robotics', it: 'Artificial Intelligence & Robotics' },
    period: '2022-2025',
    place: { en: 'University of Padua, IT', it: 'Università di Padova, IT' },
  },
  {
    title: { en: "Bachelor's Degree in Computer Engineering", it: 'Laurea triennale in Ingegneria Informatica' },
    period: '2019-2022',
    place: { en: 'University of Padua, IT', it: 'Università di Padova, IT' },
  },
  {
    title: { en: 'High School Diploma', it: 'Diploma di maturità' },
    subtitle: { en: 'Scientific High School', it: 'Liceo scientifico' },
    period: '2014-2019',
    place: { en: 'G.B. Benedetti, Venice, IT', it: 'G.B. Benedetti, Venezia, IT' },
  },
];

export const experience: Experience[] = [
  {
    title: { en: 'Software Engineer', it: 'Software Engineer' },
    company: { name: 'PLANK', url: 'https://www.plank.global/public/' },
    period: '2025-ongoing',
    place: { en: 'Venice, Milan, IT', it: 'Venezia, Milano, IT' },
    points: {
      en: ['Full Stack developer', 'Integration of AI and ML services', 'Testing and automation', 'Mobile development'],
      it: ['Sviluppo full stack', 'Integrazione di servizi AI e ML', 'Testing e automazione', 'Sviluppo mobile'],
    },
  },
  {
    title: { en: 'Freelance developer', it: 'Sviluppatore freelance' },
    period: '2022-2025',
    points: {
      en: ['Software development for individuals and associations'],
      it: ['Sviluppo software per privati e associazioni'],
    },
  },
  {
    title: { en: 'Research internship', it: 'Tirocinio di ricerca' },
    period: '2024-2025',
    points: {
      en: [
        'Research internship at DEI laboratories of the University of Padua and Flexsight company related to 3D Reconstruction and Novel View Synthesis regarding Gaussian Splatting (3DGS & 2DGS)',
      ],
      it: [
        'Tirocinio di ricerca nei laboratori DEI dell’Università di Padova e presso Flexsight su ricostruzione 3D e Novel View Synthesis con Gaussian Splatting (3DGS & 2DGS)',
      ],
    },
  },
  {
    title: { en: 'Private Tutoring', it: 'Ripetizioni private' },
    period: '2020-ongoing',
    points: {
      en: ['Lessons in computer science and programming', 'Math and physics tutoring'],
      it: ['Lezioni di informatica e programmazione', 'Ripetizioni di matematica e fisica'],
    },
  },
];
