# Hane: akıllı ev sitesi

Hane, ışığı, ısıyı, güvenliği ve enerjiyi tek sistemde toplayan kurgusal bir akıllı ev markasıdır. Site, Grafik Animasyon 1 finalindeki arayüz tasarımının çalışan sürümüdür. Ana sayfadaki ev gerçek zamanlı 3B bir kesit makettir: sabah, akşam ve gece modlarına geçer; odalara girilip kalorifer, ışık, perde, pencere ve cihazlar tek tek yönetilir.

Ev Blender'da kodla modellendi (`araclar/blender/ev.py`), ışığı dokulara pişirildi. Sayfadaki bütün bölümler aynı durumu paylaşır (`src/scripts/home-state.js`, `src/scripts/ev-kontrol.js`): kural kurucuda denenen kural evde çalışır, yapılan her iş ev günlüğüne yazılır. Tek bir 3B tuval vardır, kaydırdıkça görünen bölüme taşınır.

**Canlı adres:** https://kadiraqqaya.github.io/hane-akilli-ev/

## Özellikler

- Türkçe ve İngilizce: ana sayfa, enerji yönetimi, iletişim ve 404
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
npm run dev      # http://localhost:4321/hane-akilli-ev/
npm run build    # dist/ klasörüne üretir
npm run preview  # üretim sürümünü açar
```

Başka bir hostta kök adreste yayınlamak için `SITE_URL=https://ornek.com SITE_BASE=/` ortam değişkenlerini verin.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/styles/tokens.css` | Stil rehberi: renk, yazı, boşluk, köşe değerleri |
| `src/components/` | Header, footer, buton ve bölüm bileşenleri |
| `src/i18n/` | Türkçe ve İngilizce metinler |
| `src/scripts/house.js` | Three.js sahnesi |
| `src/dev/render.astro` | Evin görsellerini üreten, yalnızca geliştirmede açılan sayfa |

Projede yapay zekâ aracı olarak Claude Code kullanıldı.
