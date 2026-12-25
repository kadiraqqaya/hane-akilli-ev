// Oranlar sırayla kalan faturaya uygulanır; böylece toplam hiçbir zaman şişmez.
export function hesapla(fatura, oranlar) {
  const kalan = oranlar.reduce((f, o) => f * (1 - o / 100), fatura);
  const aylik = Math.round((fatura - kalan) / 10) * 10;
  return { aylik, yeni: fatura - aylik, yillik: aylik * 12 };
}
