// Örnek gün: saatlik tüketim ve güneş üretimi (kWh)
export const TUKETIM = [0.3, 0.3, 0.2, 0.2, 0.2, 0.3, 0.6, 1.1, 0.7, 0.5, 1.2, 1.9, 2.4, 2.6, 2.1, 1.3, 0.8, 0.9, 1.3, 1.7, 1.6, 1.2, 0.8, 0.4];
export const GUNES = [0, 0, 0, 0, 0, 0, 0.1, 0.5, 1.1, 1.8, 2.3, 2.7, 2.8, 2.9, 2.6, 2.1, 1.5, 0.8, 0.3, 0, 0, 0, 0, 0];
// şaHANE'nin öğleye aldığı yük (çamaşır, araç şarjı) ve kaydırma olmasaydı düşeceği saatler. İki toplam eşittir: 7,4 kWh.
const OGLE = { 10: 0.6, 11: 1.2, 12: 1.7, 13: 1.9, 14: 1.4, 15: 0.6 }, AKSAM = { 18: 0.9, 19: 1.2, 20: 1.3, 21: 1.5, 22: 1.5, 23: 1.0 };
export const KAYDIRMASIZ = TUKETIM.map((v, i) => Math.round((v - (OGLE[i] ?? 0) + (AKSAM[i] ?? 0)) * 10) / 10);
export function pay(tuketim) {
  const oz = tuketim.reduce((t, v, i) => t + Math.min(v, GUNES[i]), 0), hepsi = tuketim.reduce((t, v) => t + v, 0);
  return { oran: Math.round((oz / hepsi) * 100), sebeke: Math.round((hepsi - oz) * 10) / 10 };
}
// Cihazlar: ortalama güç (kW) ve günlük süre (saat)
export const FIYAT = 3.2;
export const CIHAZ = [['arac', 2.3, 2, 'enerji'], ['klima', 0.9, 4, 'klima'], ['firin', 2.1, 0.5, 'firin'], ['bulasik', 1.1, 1, 'bulasik'], ['camasir', 0.7, 1, 'camasir'], ['isik', 0.2, 5, 'lamba'], ['tv', 0.12, 4, 'tv'], ['monitor', 0.06, 6, 'monitor']];
export const aylikTl = (kw, saat) => Math.round(kw * saat * 30 * FIYAT);
