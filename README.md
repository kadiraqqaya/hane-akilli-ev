# Hane: akıllı ev sitesi

Hane, akıllı ev ürünleri satan ve montajını yapan kurgusal bir markadır. Site, Grafik Animasyon 1 finalindeki arayüz tasarımının çalışan sürümüdür. Ana sayfadaki ev gerçek zamanlı 3B bir kesit makettir: ziyaretçi odalara girip kalorifer, ışık, perde, pencere ve cihazları dener, sonra o odanın ürünlerini sepete ekler.

Ev Blender'da kodla modellendi (`araclar/blender/ev.py`, ürün görselleri `urunler.py`), ışığı dokulara pişirildi. Sayfadaki bütün bölümler aynı durumu paylaşır (`src/scripts/home-state.js`, `src/scripts/ev-kontrol.js`): seçilen paket evde çalışır, odadaki ürünler sepete eklenir. Tek bir 3B tuval vardır, kaydırdıkça görünen bölüme taşınır.

**Canlı adres:** https://hane-akilli-ev.vercel.app/

## Özellikler

- Türkçe ve İngilizce: ana sayfa, ürünler, 12 ürün sayfası, paketler, tasarruf, iletişim ve 404
- Sepet (tarayıcıda saklanır), oda sayısına göre paket ve fiyat hesabı, sipariş özeti (demo, ödeme alınmaz)
- Mobile first; 320 px'ten 1920 px'e kadar yatay taşma yok
- Tasarruf hesabı, saatlik enerji grafiği, form doğrulama (form demo, veri göndermez)
- Klavyeyle gezinme, görünür odak halkası, `prefers-reduced-motion` desteği
- Sayfa başına title/description, Open Graph, JSON-LD, sitemap.xml, robots.txt, llms.txt

## Teknolojiler

Astro, Three.js, saf CSS (değişkenlerle stil rehberi), TypeScript/JavaScript. Yazı tipi: Mona Sans (SIL OFL).

## Kurulum

Node.js 22 veya üstü gerekir.

```bash
npm install
npm run dev      # http://localhost:4321/
npm run build    # dist/ klasörüne üretir
npm run preview  # üretim sürümünü açar
```

Site Vercel'de yayınlanır; `main` dalına giden her commit canlı sürümü günceller. Başka bir adres veya alt klasör için `SITE_URL=https://ornek.com SITE_BASE=/klasor` ortam değişkenleri verilir.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/styles/tokens.css` | Stil rehberi: renk, yazı, boşluk, köşe değerleri |
| `src/components/` | Header, footer, buton ve bölüm bileşenleri |
| `src/i18n/` | Türkçe ve İngilizce metinler |
| `src/scripts/urunler.js` | Ürün fiyatları, paketler ve sepet hesabı |
| `src/scripts/house.js` | Three.js sahnesi |
| `src/dev/render.astro` | Evin görsellerini üreten, yalnızca geliştirmede açılan sayfa |

## Tasarım ile kodun eşleşmesi

Tasarım dosyaları (`web.psd`, `mobil.psd`, `stil_rehberi.psd`) Grafik Animasyon 1 finalinde teslim edildi. Ölçüler iki tarafta aynıdır.

| Tasarımda | Kodda |
| --- | --- |
| 12 kolon: 78 px kolon, 24 px aralık, 1200 px içerik | `--icerik`, `--aralik` (`src/styles/tokens.css`) |
| Renk, yazı, boşluk ve köşe değerleri | `src/styles/tokens.css` |
| Buton: normal, hover, focus, disabled | `src/components/Buton.astro` |
| Layer Comps: sabah, akşam, gece | `data-mod` (`src/components/Kahraman.astro`) |
| Layer Comps: sepet açık/kapalı | `src/components/Sepet.astro` |
| Açık hamburger menü | `src/components/Ust.astro` |
| Ürün kartı, form elemanları, ikonlar | `UrunKart.astro`, `Iletisim.astro`, `Ikon.astro` |

## Ölçümler

Lighthouse, mobil ayar, yerel üretim sürümü (26 Aralık 2026): performans 99–100; erişilebilirlik, en iyi uygulamalar ve SEO altı sayfada da 100.

## Kaynaklar

- Yazı tipi: Mona Sans (GitHub, SIL Open Font License)
- Ev ve ürün modelleri: `araclar/blender/` içindeki betiklerle Blender'da bu proje için üretildi
- İkonlar ve logo: proje için SVG olarak çizildi
- Hane, ürünler, fiyatlar ve iletişim bilgileri kurgusaldır; satış yapılmaz

Geliştirmede yapay zekâ araçlarından yararlanıldı.
