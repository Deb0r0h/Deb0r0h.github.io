import type { Localized } from '../i18n';

export interface Skill {
  name: string | Localized;
  /** classi dell'icona (Devicon o Font Awesome) */
  icon?: string;
  /** emoji al posto dell'icona */
  emoji?: string;
  /** nota in grigio accanto al nome */
  note?: string | Localized;
  /** livello 0-100: se presente viene disegnata la barra */
  level?: number;
}

export interface SkillGroup {
  title: Localized;
  /** true: la barra parte da 0 e si riempie quando la sezione entra nello schermo */
  animated?: boolean;
  skills: Skill[];
}

export const programming: SkillGroup = {
  title: { en: 'Programming languages', it: 'Linguaggi di programmazione' },
  animated: true,
  skills: [
    { name: 'C++', icon: 'devicon-cplusplus-plain', level: 88 },
    { name: 'Python', icon: 'fa-brands fa-python', level: 80 },
    { name: 'Java', icon: 'fa-brands fa-java', level: 80 },
    { name: 'SQL', icon: 'fa-solid fa-database', level: 65 },
    { name: 'C#', icon: 'devicon-csharp-plain', level: 60 },
    { name: 'Javascript - Typescript', icon: 'fa-brands fa-js', level: 70 },
    { name: 'Kotlin', icon: 'devicon-kotlin-plain', level: 55 },
    { name: 'React', icon: 'devicon-react-original', level: 65 },
    { name: 'PHP', icon: 'devicon-php-plain', level: 70 },
  ],
};

export const operatingSystems: SkillGroup = {
  title: { en: 'Operating Systems', it: 'Sistemi operativi' },
  skills: [
    { name: 'Windows', icon: 'fa-brands fa-windows', level: 95 },
    { name: 'Linux', icon: 'fa-brands fa-linux', level: 85 },
    { name: 'MacOS', icon: 'fa-brands fa-apple', level: 95 },
  ],
};

export const languages: SkillGroup = {
  title: { en: 'Languages', it: 'Lingue' },
  skills: [
    { name: { en: 'Italian', it: 'Italiano' }, note: { en: 'native language', it: 'madrelingua' }, level: 100 },
    { name: { en: 'English', it: 'Inglese' }, level: 85 },
    { name: { en: 'Spanish', it: 'Spagnolo' }, level: 55 },
    { name: { en: 'German', it: 'Tedesco' }, level: 25 },
  ],
};

/** card "Other": due colonne di tecnologie senza barra */
export const other: { title: Localized; columns: Skill[][] } = {
  title: { en: 'Other', it: 'Altro' },
  columns: [
    [
      { name: 'OpenCV & 3D', icon: 'devicon-opencv-plain' },
      { name: 'ROS', icon: 'devicon-ros-original' },
      { name: 'MoveIt', emoji: '🦾' },
      { name: 'Scikitlearn', icon: 'devicon-scikitlearn-plain' },
      { name: 'Pytorch', icon: 'devicon-pytorch-original' },
      { name: 'LangChain', emoji: '🔗' },
      { name: 'Playwright', icon: 'devicon-playwright-plain' },
    ],
    [
      { name: 'Android', icon: 'devicon-android-plain' },
      { name: 'Flutter', icon: 'devicon-flutter-plain' },
      { name: 'Bootstrap', icon: 'fa-brands fa-bootstrap' },
      { name: 'HTML5', icon: 'fa-brands fa-html5' },
      { name: 'CSS3', icon: 'fa-brands fa-css3-alt' },
      { name: 'Git', icon: 'fa-brands fa-git-alt' },
    ],
  ],
};
