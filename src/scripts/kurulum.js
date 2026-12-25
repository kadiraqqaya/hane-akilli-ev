// Oda sayısı ve seçilen işlerden ürün listesi ve kurulum süresi çıkarır.
export const ISLER = ['isik', 'isi', 'perde', 'guvenlik', 'enerji'];
export function cihazListesi(oda, isler) {
  const v = (i) => isler.includes(i), l = { kutu: 1 };
  if (v('isik')) { l.role = oda + 1; l.hareket = Math.ceil(oda / 2); } // +1: hol
  if (v('isi')) { l.termostat = 1; l.vana = oda; }
  if (v('perde')) l.motor = Math.max(1, oda - 1); // banyoda perde yok
  if (v('guvenlik')) { l.kilit = 1; l.sensor = oda + 1; l.su = 2; } // sensör +1: dış kapı; su: mutfak ve banyo
  if (v('enerji')) l.olcer = 1;
  const toplam = Object.values(l).reduce((t, n) => t + n, 0);
  return { l, toplam, saat: Math.ceil(1 + toplam * 0.22) };
}
