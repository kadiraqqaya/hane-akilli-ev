import { defineConfig } from 'astro/config';

// Görsel üretimi ve tasarım paftaları yalnızca geliştirme sunucusunda açılır.
const sahneSayfasi = {
  name: 'sahne-sayfasi',
  hooks: { 'astro:config:setup': ({ command, injectRoute }) => { if (command === 'dev') for (const s of ['render', 'stil', 'moodboard', 'arastirma', 'harita', 'mockup']) injectRoute({ pattern: `/${s}`, entrypoint: `./src/dev/${s}.astro` }); } },
};

// Vercel kök adreste yayınlar; alt klasörde yayın için SITE_BASE verilir.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://sahane-akilli-ev.vercel.app',
  base: process.env.SITE_BASE ?? '/',
  trailingSlash: 'always',
  integrations: [sahneSayfasi],
  devToolbar: { enabled: false },
});
