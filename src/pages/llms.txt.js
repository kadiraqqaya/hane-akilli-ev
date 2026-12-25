import { metin, yol } from '../i18n/index.js';
export const GET = ({ site }) => {
  const satir = (d) => ['ana', 'enerji', 'iletisim'].map((s) => `- [${metin[d].seo[s].baslik}](${new URL(yol(s, d), site).href}): ${metin[d].seo[s].aciklama}`).join('\n');
  const sss = metin.tr.enerji.sorular.liste.map(([s, c]) => `### ${s}\n${c}`).join('\n\n');
  return new Response(`# Hane\n\n> ${metin.tr.alt.aciklama} ${metin.tr.alt.not}\n\n## Türkçe\n${satir('tr')}\n\n## English\n${satir('en')}\n\n## ${metin.tr.enerji.sorular.baslik}\n\n${sss}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
