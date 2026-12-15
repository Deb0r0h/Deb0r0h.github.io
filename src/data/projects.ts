import type { Localized } from '../i18n';

export interface ProjectMedia {
  /** file in public/img/projects/ (immagine, GIF/WebP animata) */
  src: string;
  alt: Localized;
  /** dimensioni intrinseche: servono al browser per riservare lo spazio (niente salti di layout) */
  width: number;
  height: number;
  caption?: Localized;
}

export interface Project {
  title: string;
  /** dove/con chi: laboratorio, azienda, corso… */
  context: Localized;
  description: Localized;
  tags: string[];
  /** immagini/animazioni del carosello accanto al testo: una alla volta, in ordine */
  media?: ProjectMedia[];
  /** promemoria mostrato al posto del media finché non c'è (solo in sviluppo) */
  imageTodo?: string;
  links?: { label: Localized; href: string; icon: string }[];
  /** bozza: visibile solo con `npm run dev`, esclusa dalla build */
  draft?: boolean;
}

export const projects: Project[] = [
  {
    title: 'Plank app & API',
    context: {
      en: 'Software Engineer · PLANK',
      it: 'Software Engineer · PLANK',
    },
    description: {
      en: 'Design and development of the mobile app for users and customers of the Plank software, together with the API system that connects it to the platform.',
      it: 'Realizzazione dell’app mobile per gli utenti e i clienti del software Plank, insieme allo sviluppo del sistema API collegato alla piattaforma.',
    },
    tags: ['Mobile', 'REST API', 'Full stack'],
    media: [
      {
        src: '/img/projects/plank-app.webp',
        width: 618,
        height: 435,
        alt: {
          en: 'Three screens of the Plank mobile app: badge with barcode, geolocated check-in on a map and a new location request form',
          it: 'Tre schermate dell’app mobile Plank: badge con codice a barre, timbratura geolocalizzata su mappa e modulo di richiesta nuova sede',
        },
      },
      {
        src: '/img/projects/plank-api.webp',
        width: 710,
        height: 382,
        alt: {
          en: 'API documentation listing the GET, POST, PUT and DELETE endpoints for users',
          it: 'Documentazione delle API con gli endpoint GET, POST, PUT e DELETE per gli utenti',
        },
      },
    ],
  },
  {
    title: 'Quantized 2DGS',
    context: {
      en: 'Research internship & master’s thesis · DEI, University of Padua & Flexsight',
      it: 'Tirocinio di ricerca e tesi magistrale · DEI, Università di Padova & Flexsight',
    },
    description: {
      en: 'Compression of 2D Gaussian Splatting models. Gaussian parameters are vector-quantized with K-means codebooks while training on the full-precision copy through gradient copy, fully transparent Gaussians are pruned, and a custom CUDA kernel renders the quantized scene. The model goes from about 1 GB to 500 MB.',
      it: 'Compressione di modelli 2D Gaussian Splatting. I parametri delle gaussiane vengono quantizzati vettorialmente con codebook K-means, addestrando la copia a precisione piena tramite gradient copy; le gaussiane completamente trasparenti vengono potate e un kernel CUDA custom renderizza la scena quantizzata. Il modello passa da circa 1 GB a 500 MB.',
    },
    tags: ['2DGS', '3DGS', 'Vector quantization', 'CUDA', 'PyTorch'],
    links: [
      {
        label: { en: 'Read the thesis', it: 'Leggi la tesi' },
        href: 'https://thesis.unipd.it/handle/20.500.12608/87361',
        icon: 'fa-solid fa-graduation-cap',
      },
    ],
    media: [
      {
        src: '/img/projects/2dgs-bear.webp',
        width: 824,
        height: 634,
        alt: {
          en: 'Animated 2D Gaussian Splatting reconstruction of a plush toy, rotating',
          it: 'Ricostruzione animata con 2D Gaussian Splatting di un peluche in rotazione',
        },
      },
      {
        src: '/img/projects/2dgs-scheme.webp',
        width: 1188,
        height: 590,
        alt: {
          en: 'Pipeline diagram: Gaussian parameters are vector-quantized with K-means, stored, rendered with a custom CUDA kernel and compared with the ground truth, with Gaussian pruning',
          it: 'Schema della pipeline: i parametri delle gaussiane sono quantizzati con K-means, salvati, renderizzati con un kernel CUDA custom e confrontati con la ground truth, con pruning delle gaussiane',
        },
      },
    ],
  },
  {
    title: 'Robot pick and place',
    context: {
      en: 'University project · University of Padua',
      it: 'Progetto universitario · Università di Padova',
    },
    description: {
      en: 'Pick and place with a TIAGo mobile manipulator, simulated in Gazebo. A task server coordinates navigation and MoveIt motion planning: the robot reaches the target, grasps the object and places it at the desired location.',
      it: 'Pick and place con il manipolatore mobile TIAGo, simulato in Gazebo. Un task server coordina navigazione e pianificazione del moto con MoveIt: il robot raggiunge il bersaglio, afferra l’oggetto e lo deposita nella posizione desiderata.',
    },
    tags: ['ROS', 'MoveIt', 'Gazebo', 'TIAGo'],
    media: [
      {
        src: '/img/projects/robot-pick.webp',
        width: 600,
        height: 375,
        alt: {
          en: 'Gazebo simulation: the TIAGo robot picks an object from a table, with the ROS logs beside it',
          it: 'Simulazione Gazebo: il robot TIAGo preleva un oggetto da un tavolo, con i log ROS a fianco',
        },
        caption: { en: 'Pick', it: 'Pick' },
      },
      {
        src: '/img/projects/robot-place.webp',
        width: 600,
        height: 375,
        alt: {
          en: 'Gazebo simulation: the TIAGo robot places an object among coloured barrels, with the ROS logs beside it',
          it: 'Simulazione Gazebo: il robot TIAGo deposita un oggetto tra barili colorati, con i log ROS a fianco',
        },
        caption: { en: 'Place', it: 'Place' },
      },
    ],
  },
];
