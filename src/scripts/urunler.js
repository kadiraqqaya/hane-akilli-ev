// Mağazanın verisi: fiyatlar (TL), paket içerikleri ve sepet hesabı yalnızca burada. Metinler i18n/urun-*.js içinde.
export const URUNLER = {
  kutu: { fiyat: 5900, grup: 'merkez' },
  ekran: { fiyat: 7900, grup: 'merkez' },
  role: { fiyat: 1290, grup: 'isik' },
  hareket: { fiyat: 890, grup: 'isik' },
  priz: { fiyat: 790, grup: 'isik' },
  motor: { fiyat: 3290, grup: 'isik' },
  termostat: { fiyat: 3490, grup: 'isi' },
  vana: { fiyat: 1890, grup: 'isi' },
  olcer: { fiyat: 3900, grup: 'isi' },
  kilit: { fiyat: 6490, grup: 'guvenlik' },
  sensor: { fiyat: 690, grup: 'guvenlik' },
  su: { fiyat: 750, grup: 'guvenlik' },
};
export const GRUPLAR = ['merkez', 'isik', 'isi', 'guvenlik'];
export const COK_ALINAN = ['kutu', 'role', 'vana', 'kilit'];
export const MONTAJ = 250; // tek tek alınan her cihaz için; paketlerde fiyata dahildir

// Paketler 3+1 ev içindir: 5 oda ve hol
const isik = { kutu: 1, role: 6, hareket: 3 }, konfor = { ...isik, termostat: 1, vana: 5, motor: 4 };
export const PAKETLER = {
  isik: { fiyat: 15900, icerik: isik },
  konfor: { fiyat: 39900, icerik: konfor },
  tam: { fiyat: 61900, icerik: { ...konfor, kilit: 1, sensor: 6, olcer: 1, su: 2, ekran: 1 } },
};
// Evdeki odaya tıklayınca önerilen ürünler
export const ODA_SETI = {
  salon: { role: 1, hareket: 1, vana: 1, motor: 1 }, mutfak: { role: 1, vana: 1, motor: 1, su: 1 }, banyo: { role: 1, vana: 1, su: 1, hareket: 1 },
  yatak: { role: 1, vana: 1, motor: 1 }, calisma: { role: 1, vana: 1, motor: 1, priz: 1 },
};
export const adet = (icerik) => Object.values(icerik).reduce((t, n) => t + n, 0);
export const tutar = (icerik) => Object.entries(icerik).reduce((t, [k, n]) => t + URUNLER[k].fiyat * n, 0);
export const ayriAyri = (icerik) => tutar(icerik) + adet(icerik) * MONTAJ;
// Sepet: { kutu: 1, 'paket-isik': 1 }
export const gecerliMi = (k) => Object.hasOwn(URUNLER, k) || (k.startsWith('paket-') && Object.hasOwn(PAKETLER, k.slice(6)));
export function sepetHesap(sepet) {
  let urun = 0, montaj = 0, say = 0;
  for (const [k, n] of Object.entries(sepet)) {
    say += n;
    if (k.startsWith('paket-')) urun += PAKETLER[k.slice(6)].fiyat * n; else { urun += URUNLER[k].fiyat * n; montaj += MONTAJ * n; }
  }
  return { urun, montaj, toplam: urun + montaj, say };
}
