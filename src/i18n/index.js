import tr from './tr.js'; import en from './en.js';
import magazaTr from './magaza-tr.js'; import magazaEn from './magaza-en.js';
import urunTr from './urun-tr.js'; import urunEn from './urun-en.js';

export const metin = { tr: { ...tr, magaza: magazaTr, urun: urunTr }, en: { ...en, magaza: magazaEn, urun: urunEn } };
export const YOLLAR = {
  ana: { tr: '', en: 'en/' },
  urunler: { tr: 'urunler/', en: 'en/products/' },
  paketler: { tr: 'paketler/', en: 'en/packages/' },
  enerji: { tr: 'tasarruf/', en: 'en/savings/' },
  iletisim: { tr: 'iletisim/', en: 'en/contact/' },
  yok: { tr: '404.html', en: 'en/404/' },
};
export const SAYFALAR = ['ana', 'urunler', 'paketler', 'enerji', 'iletisim'];
const kok = import.meta.env.BASE_URL.replace(/\/*$/, '/');
// urun verilirse ürünün kendi sayfası
export const yol = (sayfa, dil, urun) => kok + YOLLAR[sayfa][dil] + (urun ? `${metin[dil].urun[urun].yol}/` : '');
export const dosya = (ad) => kok + ad;
export const tl = (n, dil) => `${n.toLocaleString(dil)} TL`;
export const doldur = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
