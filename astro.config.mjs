// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio personalizzato (public/CNAME): il sito è servito dalla root, quindi niente `base`.
// Lingue: inglese (default) su `/`, italiano su `/it/`.
export default defineConfig({
  site: 'https://www.gabrieltaormina.com',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'it'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    // sitemap-index.xml + sitemap-0.xml, con i link hreflang tra le versioni in/it
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', it: 'it' },
      },
    }),
  ],
});
