import { dosya } from '../i18n/index.js';
export const GET = ({ site }) => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(dosya('sitemap.xml'), site).href}\n`);
