export interface Project {
  title: string;
  period: string;
  /** dove/con chi: laboratorio, azienda, corso… */
  context: string;
  description: string;
  tags: string[];
  /** immagine in public/img/projects/… (render, foto, GIF) */
  image?: { src: string; alt: string };
  /** cosa mostrare al posto dell'immagine finché non c'è (solo in sviluppo) */
  imageTodo?: string;
  links?: { label: string; href: string }[];
  /** bozza: visibile solo con `npm run dev`, esclusa dalla build */
  draft?: boolean;
}

export const projects: Project[] = [
  {
    title: 'Gaussian Splatting for 3D reconstruction',
    period: '2024–2025',
    context: 'Research internship · DEI, University of Padua & Flexsight',
    description:
      'Research on 3D reconstruction and novel view synthesis with Gaussian Splatting, working with both 3DGS and 2DGS.',
    tags: ['3DGS', '2DGS', 'PyTorch', 'Computer vision'],
    imageTodo: 'Un render o un confronto prima/dopo dei tuoi splat',
  },
  {
    title: 'TODO: un progetto di robotica',
    period: '20XX',
    context: 'Corso / laboratorio / tesi',
    description:
      'Il problema in una frase, cosa hai fatto tu, cosa ne è uscito. Un video di un braccio che si muove vale più di dieci righe.',
    tags: ['ROS', 'MoveIt'],
    imageTodo: 'GIF o video del robot',
    draft: true,
  },
  {
    title: 'TODO: un progetto da freelance o personale',
    period: '20XX',
    context: 'Cliente / associazione / side project',
    description: 'Per chi era, cosa serviva, cosa hai costruito. Link al codice o al sito se pubblici.',
    tags: [],
    imageTodo: 'Screenshot',
    draft: true,
  },
];
