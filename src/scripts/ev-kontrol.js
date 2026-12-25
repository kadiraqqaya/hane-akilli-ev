// Sayfadaki tek 3B ev. Tuval, ekranda hangi bölüm varsa o bölümün sahnesine taşınır.
import { ROOMS, evKur, ilerle } from './home-state.js';
export const dil = document.documentElement.lang;
export const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const genis = matchMedia('(min-width: 1100px)');
export const sayi = (n, k) => n.toLocaleString(dil, { minimumFractionDigits: k, maximumFractionDigits: k });
export const yuzde = (n) => (dil === 'tr' ? `%${n}` : `${n}%`);
export const saatYaz = (d = new Date()) => d.toLocaleTimeString(dil === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).replace(':', dil === 'tr' ? '.' : ':');

export const durum = evKur('sabah');
durum.kapi = true;
const izleyen = new Set();
export const izle = (f) => { izleyen.add(f); f(); };
export const bildir = () => { izleyen.forEach((f) => f()); aktif?.canliDurum && ev?.guncelle(durum); };

// Ev günlüğü: kaydırıcılar sürüklenirken yalnızca son değer yazılır
export const gunluk = [];
const bekle = {}, okuyan = new Set();
export const gunlukIzle = (f) => { okuyan.add(f); f(); };
export function kaydet(anahtar, tur, metin) { clearTimeout(bekle[anahtar]); bekle[anahtar] = setTimeout(() => { gunluk.unshift({ tur, metin, saat: saatYaz() }); gunluk.length = Math.min(gunluk.length, 40); okuyan.forEach((f) => f()); }, 450); }

let ev, soz, aktif; const sahneler = {};
const tuval = document.querySelector('canvas.ev-tuval');
// s: { bolum, kok, yuva, gir(ev), basla?, cik?, kare?, oda?, canliDurum? }
export const sahneEkle = (ad, s) => { sahneler[ad] = s; s.bolum.dataset.evSahne = ad; goz.observe(s.bolum); };
export const aktifAd = () => aktif?.ad;
const yerlestir = () => {
  if (!ev || !aktif) return;
  const s = aktif;
  if (tuval.parentElement !== s.yuva) s.yuva.append(tuval);
  s.gir(ev);
  requestAnimationFrame(() => requestAnimationFrame(() => { if (aktif === s) s.kok.classList.add('canli'); }));
};
export function sec(ad) { if (aktif?.ad === ad) return; aktif?.kok.classList.remove('canli'); const eski = aktif; aktif = { ad, ...sahneler[ad] }; eski?.cik?.(); aktif.basla?.(); yerlestir(); }
export const yenile = () => { if (ev && aktif) aktif.gir(ev); };
export const yukle = () => (soz ??= import('./house.js').then(async ({ createHouse, NOKTALAR }) => {
  ev = await createHouse(tuval, { durum, reduced: azHareket, kucuk: !genis.matches, onKare: (g, iz) => aktif?.kare?.(g, iz, NOKTALAR), onOda: (o) => aktif?.oda?.(o) });
  yerlestir();
}).catch((e) => { console.warn('3B sahne açılamadı, görsel kullanılıyor.', e); }));

// Ekranın ortasındaki bölüm evi alır
const goz = new IntersectionObserver((L) => { for (const x of L) if (x.isIntersecting) { sec(x.target.dataset.evSahne); if (x.target.dataset.evSahne !== 'ana' && !navigator.connection?.saveData) yukle(); } }, { rootMargin: '-42% 0px -42% 0px' });
genis.addEventListener('change', yenile);
setInterval(() => { if (document.hidden) return; ilerle(durum, 0.5); izleyen.forEach((f) => f()); if (aktif?.canliDurum) ev?.iste(); }, 500);
export { ROOMS };
