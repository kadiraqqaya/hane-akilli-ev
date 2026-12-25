import tr from './tr.js';
import en from './en.js';

export const metin = { tr, en };
export const YOLLAR = {
  ana: { tr: '', en: 'en/' },
  enerji: { tr: 'enerji/', en: 'en/energy/' },
  iletisim: { tr: 'iletisim/', en: 'en/contact/' },
  yok: { tr: '404/', en: 'en/404/' },
};
const kok = import.meta.env.BASE_URL.replace(/\/*$/, '/');
export const yol = (sayfa, dil) => kok + YOLLAR[sayfa][dil];
export const dosya = (ad) => kok + ad;
