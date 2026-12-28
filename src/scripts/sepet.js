// Sepet yalnızca bu tarayıcıda saklanır. Sayfadaki her parça buradan okur, değişince haber alır.
import { gecerliMi, sepetHesap } from './urunler.js';
const ANAHTAR = 'sahane-sepet', EN_COK = 20, okuyan = new Set();
const oku = () => { try { const v = JSON.parse(localStorage.getItem(ANAHTAR) ?? '{}'); return Object.fromEntries(Object.entries(v ?? {}).filter(([k, n]) => gecerliMi(k) && Number.isInteger(n) && n > 0 && n <= EN_COK)); } catch { return {}; } };
export let sepet = oku();
export const para = (n) => `${n.toLocaleString(document.documentElement.lang)} TL`;
export const hesap = () => sepetHesap(sepet);
export const izle = (f) => { okuyan.add(f); f(); };
const yaz = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(sepet)); } catch { /* depolama kapalı: sepet bu sayfada yaşar */ } okuyan.forEach((f) => f()); };
export const ayarla = (k, n) => { sepet = { ...sepet }; if (n > 0) sepet[k] = Math.min(EN_COK, n); else delete sepet[k]; yaz(); };
export const ekle = (liste) => { sepet = { ...sepet }; for (const [k, n] of Object.entries(liste)) sepet[k] = Math.min(EN_COK, (sepet[k] ?? 0) + n); yaz(); document.dispatchEvent(new Event('sepet-eklendi')); };
export const bosalt = () => { sepet = {}; yaz(); };
addEventListener('storage', (e) => { if (e.key === ANAHTAR) { sepet = oku(); okuyan.forEach((f) => f()); } });
addEventListener('pageshow', (e) => { if (e.persisted) { sepet = oku(); okuyan.forEach((f) => f()); } });
// data-ekle='{"kutu":1}' taşıyan her düğme sepete ekler
document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-ekle]'); if (b) ekle(JSON.parse(b.dataset.ekle)); });
