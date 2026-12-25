import { defineConfig } from 'astro/config';

// Görselleri 3B sahneden üreten sayfa yalnızca geliştirme sunucusunda açılır.
const sahneSayfasi = {
  name: 'sahne-sayfasi',
  hooks: { 'astro:config:setup': ({ command, injectRoute }) => { if (command === 'dev') injectRoute({ pattern: '/render', entrypoint: './src/dev/render.astro' }); } },
};

// GitHub Pages alt klasörde yayınlar; başka bir hostta SITE_BASE=/ yeterli.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://kadiraqqaya.github.io',
  base: process.env.SITE_BASE ?? '/hane-akilli-ev',
  trailingSlash: 'always',
  integrations: [sahneSayfasi],
  devToolbar: { enabled: false },
});
