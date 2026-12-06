import type { Localized } from '../i18n';

export interface Contact {
  /** chiave usata anche dal comando `hire` del terminale */
  key: 'email' | 'github' | 'linkedin';
  name: string;
  handle: string;
  href: string;
  icon: string;
  ariaLabel: Localized;
  external: boolean;
}

export const contacts: Contact[] = [
  {
    key: 'email',
    name: 'Email',
    handle: 'gabriel.taormina@protonmail.com',
    href: 'mailto:gabriel.taormina@protonmail.com',
    icon: 'fas fa-envelope',
    ariaLabel: { en: 'Send an email to Gabriel', it: 'Scrivi una email a Gabriel' },
    external: false,
  },
  {
    key: 'github',
    name: 'GitHub',
    handle: '@Deb0r0h',
    href: 'https://github.com/Deb0r0h',
    icon: 'fab fa-github',
    ariaLabel: { en: 'GitHub profile (opens in a new tab)', it: 'Profilo GitHub (si apre in una nuova scheda)' },
    external: true,
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    handle: '/in/gabriel-taormina',
    href: 'https://www.linkedin.com/in/gabriel-taormina-612439288/',
    icon: 'fab fa-linkedin',
    ariaLabel: { en: 'LinkedIn profile (opens in a new tab)', it: 'Profilo LinkedIn (si apre in una nuova scheda)' },
    external: true,
  },
];
