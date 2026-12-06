// @ts-check
import { defineConfig } from 'astro/config';

// Dominio personalizzato (public/CNAME): il sito è servito dalla root, quindi niente `base`.
export default defineConfig({
  site: 'https://www.gabrieltaormina.com',
});
