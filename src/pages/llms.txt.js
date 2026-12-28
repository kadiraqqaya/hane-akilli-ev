import { SAYFALAR, metin, tl, yol } from '../i18n/index.js';
import { URUNLER } from '../scripts/urunler.js';
export const GET = ({ site }) => {
  const satir = (d) => SAYFALAR.map((s) => `- [${metin[d].seo[s].baslik}](${new URL(yol(s, d), site).href}): ${metin[d].seo[s].aciklama}`).join('\n');
  const urunler = (d) => Object.entries(URUNLER).map(([id, u]) => `- [${metin[d].urun[id].ad}](${new URL(yol('urunler', d, id), site).href}): ${tl(u.fiyat, d)}. ${metin[d].urun[id].kisa}`).join('\n');
  const sss = [...metin.tr.magaza.paketler.sorular, ...metin.tr.enerji.sorular.liste].map(([s, c]) => `### ${s}\n${c}`).join('\n\n');
  return new Response(`# şaHANE\n\n> ${metin.tr.alt.aciklama} ${metin.tr.alt.not}\n\n## Türkçe\n${satir('tr')}\n\n### Ürünler (örnek fiyatlar)\n${urunler('tr')}\n\n## English\n${satir('en')}\n\n### Products (sample prices)\n${urunler('en')}\n\n## ${metin.tr.enerji.sorular.baslik}\n\n${sss}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
