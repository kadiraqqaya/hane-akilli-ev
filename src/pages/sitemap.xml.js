import { yol } from '../i18n/index.js';
export const GET = ({ site }) => {
  const tam = (s, d) => new URL(yol(s, d), site).href;
  const url = ['ana', 'enerji', 'iletisim'].flatMap((s) => ['tr', 'en'].map((d) => `<url><loc>${tam(s, d)}</loc>${['tr', 'en'].map((h) => `<xhtml:link rel="alternate" hreflang="${h}" href="${tam(s, h)}"/>`).join('')}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${url.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
