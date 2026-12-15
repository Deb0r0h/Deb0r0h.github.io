// Lingue del sito: l'inglese è servito da `/`, l'italiano da `/it/`.

export const languages = { en: 'English', it: 'Italiano' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

/** testo tradotto: una voce per lingua */
export type Localized<T = string> = Record<Lang, T>;

/** stringa fissa o tradotta: restituisce la versione nella lingua richiesta */
export function tr(value: string | Localized, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

export function toLang(locale: string | undefined): Lang {
  return locale && locale in languages ? (locale as Lang) : defaultLang;
}

/** home della lingua: `/` per l'inglese, `/it/` per l'italiano */
export function homePath(lang: Lang): string {
  return lang === defaultLang ? '/' : `/${lang}/`;
}

/** testi fissi dell'interfaccia */
export const ui = {
  en: {
    metaDescription:
      'Gabriel Taormina, software engineer in Venice. Computer vision, robotics, 3D reconstruction and the web.',
    skipToContent: 'Skip to content',
    backToTop: 'back to top',
    privacy: 'Privacy',
    privacyTitle: 'Privacy & cookie policy',
    privacyDescription: 'How this website handles personal data and cookies: no cookies, no analytics, no tracking.',
    privacyUpdated: 'Last updated',
    backToSite: 'Back to the site',
    cookieLabel: 'A cookie',
    cookieText: 'No cookies for now. You can eat this one if you want.',
    cookieEat: 'Eat it',
    cookieEaten: 'Crunch. Nothing tracked, promise.',
    menu: 'Menu',
    sections: 'Sections',
    language: 'Language',
    intro: 'Intro',
    heroLead:
      'I build web and mobile software at <a href="https://www.plank.global/public/" target="_blank" rel="noopener">PLANK</a>. Before that, I studied how robots move and how machines see: MSc in Computer Engineering, AI &amp; Robotics at the University of Padua.',
    splatCaption: 'A robotic arm as',
    splatGaussians: '3D gaussians',
    splatHint: 'drag to rotate',
    about: 'About',
    aboutLead:
      "Passionate about technology, research and software development. I'm particularly interested in artificial intelligence and how it can be used to make life better. I live in Venice, but there is a whole world to discover.",
    portraitAlt: 'Portrait of Gabriel Taormina',
    resume: 'Resume',
    resumeIntro:
      "Bachelor's and master's in Computer Engineering, the second in Artificial Intelligence &amp; Robotics. Along the way I specialized in <strong>autonomous and industrial robots</strong>, <strong>computer vision</strong> and <strong>natural language processing</strong>. Today I'm a software engineer at PLANK.",
    downloadCv: 'Download CV',
    experience: 'Experience',
    education: 'Education',
    at: 'at',
    ongoing: 'ongoing',
    projects: 'Projects',
    prevImage: 'Previous image',
    nextImage: 'Next image',
    moreOnGithub: 'More on GitHub',
    moreOnGithubAria: 'More projects on GitHub (opens in a new tab)',
    skills: 'Skills',
    toolsFrameworks: 'Tools &amp; frameworks',
    terminalHint: 'type <kbd>help</kbd>',
    contact: 'Contact',
    contactIntro:
      "I'm open to new opportunities and collaborations. Drop me a line, I usually reply within a couple of days.",
    outOf: 'out of',
  },
  it: {
    metaDescription:
      'Gabriel Taormina, software engineer a Venezia. Computer vision, robotica, ricostruzione 3D e web.',
    skipToContent: 'Vai al contenuto',
    backToTop: 'torna su',
    privacy: 'Privacy',
    privacyTitle: 'Privacy e cookie policy',
    privacyDescription: 'Come questo sito tratta i dati personali e i cookie: nessun cookie, nessuna analisi, nessun tracciamento.',
    privacyUpdated: 'Ultimo aggiornamento',
    backToSite: 'Torna al sito',
    cookieLabel: 'Un biscotto',
    cookieText: 'Per ora niente biscotti, puoi mangiarlo se vuoi.',
    cookieEat: 'Mangialo',
    cookieEaten: 'Gnam. Nessun tracciamento, promesso.',
    menu: 'Menu',
    sections: 'Sezioni',
    language: 'Lingua',
    intro: 'Introduzione',
    heroLead:
      'Sviluppo software web e mobile in <a href="https://www.plank.global/public/" target="_blank" rel="noopener">PLANK</a>. Prima ho studiato come si muovono i robot e come vedono le macchine: laurea magistrale in Ingegneria Informatica, AI &amp; Robotics all’Università di Padova.',
    splatCaption: 'Un braccio robotico in',
    splatGaussians: 'gaussiane 3D',
    splatHint: 'trascina per ruotare',
    about: 'Chi sono',
    aboutLead:
      'Appassionato di tecnologia, ricerca e sviluppo software. Mi interessa in particolare l’intelligenza artificiale e come può essere usata per migliorare la vita. Vivo a Venezia, ma c’è un mondo intero da scoprire.',
    portraitAlt: 'Ritratto di Gabriel Taormina',
    resume: 'Percorso',
    resumeIntro:
      'Laurea triennale e magistrale in Ingegneria Informatica, la seconda in Artificial Intelligence &amp; Robotics. Lungo la strada mi sono specializzato in <strong>robot autonomi e industriali</strong>, <strong>computer vision</strong> e <strong>natural language processing</strong>. Oggi sono software engineer in PLANK.',
    downloadCv: 'Scarica il CV',
    experience: 'Esperienza',
    education: 'Formazione',
    at: 'in',
    ongoing: 'in corso',
    projects: 'Progetti',
    prevImage: 'Immagine precedente',
    nextImage: 'Immagine successiva',
    moreOnGithub: 'Altri su GitHub',
    moreOnGithubAria: 'Altri progetti su GitHub (si apre in una nuova scheda)',
    skills: 'Competenze',
    toolsFrameworks: 'Strumenti &amp; framework',
    terminalHint: 'scrivi <kbd>help</kbd>',
    contact: 'Contatti',
    contactIntro:
      'Sono aperto a nuove opportunità e collaborazioni. Scrivimi, di solito rispondo entro un paio di giorni.',
    outOf: 'su',
  },
} satisfies Record<Lang, Record<string, string>>;

export function useTranslations(lang: Lang) {
  return ui[lang];
}
