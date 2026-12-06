// @ts-check
import { defineConfig } from 'astro/config';

// Dominio personalizzato (public/CNAME): il sito è servito dalla root, quindi niente `base`.
// Lingue: inglese (default) su `/`, italiano su `/it/`.
export default defineConfig({
  site: 'https://www.gabrieltaormina.com',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'it'],
    routing: { prefixDefaultLocale: false },
  },
});
