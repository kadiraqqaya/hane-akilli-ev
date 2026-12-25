import { SAYFALAR, yol } from '../i18n/index.js';
import { URUNLER } from '../scripts/urunler.js';
export const GET = ({ site }) => {
  const tam = ([s, u], d) => new URL(yol(s, d, u), site).href;
  const url = [...SAYFALAR.map((s) => [s]), ...Object.keys(URUNLER).map((u) => ['urunler', u])].flatMap((s) => ['tr', 'en'].map((d) => `<url><loc>${tam(s, d)}</loc>${['tr', 'en'].map((h) => `<xhtml:link rel="alternate" hreflang="${h}" href="${tam(s, h)}"/>`).join('')}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${url.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
