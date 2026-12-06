import type { Localized } from '../i18n';

export interface Project {
  title: string;
  period: string;
  /** dove/con chi: laboratorio, azienda, corso… */
  context: Localized;
  description: Localized;
  tags: string[];
  /** immagine in public/img/projects/… (render, foto, GIF) */
  image?: { src: string; alt: Localized };
  /** promemoria mostrato al posto dell'immagine finché non c'è (solo in sviluppo) */
  imageTodo?: string;
  links?: { label: string; href: string; icon: string }[];
  /** bozza: visibile solo con `npm run dev`, esclusa dalla build */
  draft?: boolean;
}

export const projects: Project[] = [
  {
    title: 'Gaussian Splatting',
    period: '2024-2025',
    context: {
      en: 'Research internship · DEI, University of Padua & Flexsight',
      it: 'Tirocinio di ricerca · DEI, Università di Padova & Flexsight',
    },
    description: {
      en: '3D reconstruction and novel view synthesis with Gaussian Splatting, working with both 3DGS and 2DGS.',
      it: 'Ricostruzione 3D e novel view synthesis con Gaussian Splatting, lavorando sia con 3DGS sia con 2DGS.',
    },
    tags: ['3DGS', '2DGS', 'PyTorch', 'Computer vision'],
    imageTodo: 'Aggiungi un render dei tuoi splat',
  },
  {
    title: 'TODO: robotics project',
    period: '20XX',
    context: { en: 'Corso / laboratorio / tesi', it: 'Corso / laboratorio / tesi' },
    description: { en: 'Il problema in una frase, cosa hai fatto tu, cosa ne è uscito.', it: 'Il problema in una frase, cosa hai fatto tu, cosa ne è uscito.' },
    tags: ['ROS', 'MoveIt'],
    imageTodo: 'GIF o video del robot',
    links: [{ label: 'Code', href: 'https://github.com/Deb0r0h', icon: 'fab fa-github' }],
    draft: true,
  },
  {
    title: 'TODO: freelance / side project',
    period: '20XX',
    context: { en: 'Cliente / associazione / progetto personale', it: 'Cliente / associazione / progetto personale' },
    description: { en: 'Per chi era, cosa serviva, cosa hai costruito.', it: 'Per chi era, cosa serviva, cosa hai costruito.' },
    tags: [],
    imageTodo: 'Screenshot',
    draft: true,
  },
];
