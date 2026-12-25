export default {
  dil: 'tr', og: 'tr_TR', atla: 'İçeriğe geç',
  menu: { ana: 'Ana sayfa', enerji: 'Enerji', iletisim: 'İletişim', ac: 'Menüyü aç', kapat: 'Menüyü kapat', ad: 'Ana menü', dil: 'Dil seçimi', randevu: 'Keşif randevusu al' },
  seo: {
    ana: { baslik: 'Hane: Gününüze uyan akıllı ev sistemi', aciklama: 'Hane ışıkları, ısıtmayı, kilitleri ve enerjiyi tek sistemde toplar. Evi üç boyutlu gezin; sabah, akşam ve gece nasıl çalıştığını deneyin.' },
    enerji: { baslik: 'Enerji yönetimi ve tasarruf hesabı | Hane', aciklama: 'Evinizdeki tüketimi cihaz cihaz görün, güneş üretimiyle karşılaştırın ve aylık faturanızdan ne kadar tasarruf edebileceğinizi hesaplayın.' },
    iletisim: { baslik: 'Keşif randevusu ve iletişim | Hane', aciklama: 'Hane ekibinden ücretsiz keşif randevusu isteyin. Evinizi gezelim, hangi cihazların gerçekten işe yarayacağını birlikte belirleyelim.' },
    yok: { baslik: 'Sayfa bulunamadı | Hane', aciklama: 'Aradığınız sayfa bulunamadı. Ana sayfaya dönebilir veya Hane ile iletişime geçebilirsiniz.' },
  },
  ana: {
    baslik: 'Eviniz gününüze ayak uydursun',
    giris: 'Hane ışıkları, ısıtmayı, kilitleri ve enerjiyi birlikte yönetir. Aşağıdan günün saatini değiştirin, evde neler olduğunu görün.',
    enerjiLink: 'Tasarrufu hesapla',
    evAlt: 'İki katlı bir evin kesit maketi: altta salon ve mutfak, üstte yatak ve çalışma odası, çatıda güneş panelleri',
    modAd: 'Günün saati', isikAd: 'Işıklar', isikIpucu: 'Odaya dokunun, lambası yansın.',
    modlar: {
      sabah: { ad: 'Sabah', saat: '07.00', durum: 'Perdeler açıldı, mutfak ışığı yandı, kombi salonu ısıttı.' },
      aksam: { ad: 'Akşam', saat: '19.30', durum: 'Eve döndünüz: ışıklar yandı, araç şarja bağlandı.' },
      gece: { ad: 'Gece', saat: '23.45', durum: 'Kapı kilitlendi, perdeler kapandı, ısıtma 19 dereceye indi.' },
    },
    odalar: { salon: 'Salon', mutfak: 'Mutfak', yatak: 'Yatak odası', calisma: 'Çalışma odası' },
    olcum: { sicaklik: 'Sıcaklık', perde: 'Perde açıklığı', guc: 'Anlık tüketim' },
    gun: {
      baslik: 'Siz bir şey yapmadan olanlar',
      giris: 'Alışkanlıklarınızı bir kez anlatırsınız. Hane her gün aynı saatte aynı işi yapar, evde kimse yoksa kendini kısar.',
      adimlar: [
        { saat: '07.00', ad: 'Güne hazırlık', metin: 'Yatak odasının perdesi on dakikada yavaşça açılır. Siz kalkmadan salon 21,5 dereceye gelir.', alt: 'Perdeleri açılmış, gün ışığı alan yatak odası' },
        { saat: '08.40', ad: 'Ev boşalınca', metin: 'Son kişi çıkınca ışıklar ve ocak prizi kapanır, kapı kilitlenir, ısıtma bekleme derecesine iner.', alt: 'Sabah ışığında toplu bir mutfak ve ada tezgâh' },
        { saat: '19.30', ad: 'Eve dönüş', metin: 'Garaja girdiğinizde salonun ışığı yanar. Araç fişe takılır ama şarj, ucuz gece tarifesini bekler.', alt: 'Akşam ışığında garajda duran elektrikli araç ve duvardaki şarj ünitesi' },
        { saat: '23.45', ad: 'Uyku', metin: 'Tek dokunuşla bütün lambalar söner, perdeler kapanır. Gece kalkarsanız koridor loş yanar.', alt: 'Işıkları sönmüş salon, yalnızca termostatın halkası yanıyor' },
      ],
    },
    sistem: {
      baslik: 'Dört iş, tek uygulama',
      giris: 'Her marka için ayrı uygulama açmazsınız. Hane, Matter destekleyen cihazlarla ve evdeki kombiyle konuşur.',
      isik: { ad: 'Işık', metin: 'Lambalar saate göre renk değiştirir: sabah beyaz, akşam sıcak. Eski anahtarlarınız da çalışmaya devam eder.', alt: 'Akşam, sıcak ışıkla aydınlanan salon' },
      isi: { ad: 'Isı', metin: 'Her oda kendi derecesinde kalır. Pencere açılırsa ısıtma durur.', hedef: 'Salon hedef sıcaklığı', azalt: 'Bir derece azalt', artir: 'Bir derece artır' },
      guvenlik: { ad: 'Güvenlik', metin: 'Kapıda ne olduğunu saatiyle görürsünüz. Kayıtlar evdeki kutuda durur.', kayit: 'Bugünkü kayıtlar', liste: [['08.41', 'Dış kapı kilitlendi'], ['13.05', 'Kargo görevlisi zili çaldı'], ['16.20', 'Ece kendi koduyla girdi']] },
      enerji: { ad: 'Enerji', metin: 'Hangi cihazın ne harcadığını ve çatının ne ürettiğini aynı ekranda görün.', link: 'Enerji sayfasını aç', alt: 'Evin çatısındaki dört güneş paneli' },
    },
    kurulum: {
      baslik: 'Duvar kırmadan kurulur',
      adimlar: [
        { ad: 'Evi gezeriz', metin: 'Bir teknisyen gelir, pano ile kombiyi inceler ve hangi cihazların gerekli olduğunu yazar.' },
        { ad: 'Cihazları takarız', metin: 'Röleler anahtarların arkasına, sensörler kapı ve pencerelere yerleşir. Çoğu evde bir gün sürer.' },
        { ad: 'Birlikte ayarlarız', metin: 'Sabah, akşam ve gece düzeninizi sizinle kurarız. Bir hafta sonra arayıp gerekeni değiştiririz.' },
      ],
    },
    kapanis: { baslik: 'Işıkları birlikte açalım', metin: 'Keşif ücretsizdir ve sizi hiçbir şeye bağlamaz.', alt: 'Gece karanlığında, odalarının ışığı yanan ev maketi' },
  },
  enerji: {
    baslik: 'Faturanın nereden geldiğini görün',
    giris: 'Hane panodaki akımı ölçer, tüketimi cihazlara ayırır ve büyük yükleri güneşin bol, tarifenin ucuz olduğu saate kaydırır.',
    alt: 'Güneş panelleri olan çatının ve terasın yukarıdan görünümü',
    hesap: {
      baslik: 'Ne kadar tasarruf edersiniz?', giris: 'Aylık elektrik ve gaz faturanızın toplamını seçin, sonra Hane’nin yöneteceği işleri işaretleyin.',
      fatura: 'Aylık toplam fatura', secenek: 'Hane neyi yönetsin?',
      kalemler: [['isitma', 'Isıtma', 14], ['isik', 'Aydınlatma', 4], ['bekleme', 'Bekleme tüketimi', 5], ['gunes', 'Çatıda güneş paneli', 28]],
      aylik: 'Aylık tahmini tasarruf', yillik: 'Yılda', yeni: 'Yeni faturanız', para: 'TL',
      not: 'Oranlar bu proje için seçilmiş örnek değerlerdir. Gerçek tasarruf evin yalıtımına ve kullanımına göre değişir.',
    },
    grafik: {
      baslik: 'Örnek bir günün 24 saati', giris: 'Çamaşır makinesi ve araç şarjı, üretimin yüksek olduğu öğle saatlerine alındı.',
      tuketim: 'Tüketim', gunes: 'Güneş üretimi', birim: 'kWh', saat: 'Saat', tablo: 'Verileri tablo olarak göster', not: 'Örnek veri: 4 kişilik ev, 3,6 kWp panel, açık bir bahar günü.', alt: 'Saatlik tüketim ve güneş üretimi sütun grafiği. Üretim saat 13.00’te 2,9 kWh ile en yüksek değerine ulaşıyor.',
    },
    olcer: {
      baslik: 'Sistem neye bakar?',
      liste: [
        { ad: 'Panodaki akım', metin: 'Pano içine takılan sensör, her sigortanın yükünü saniyede bir okur.' },
        { ad: 'Tarife saatleri', metin: 'Üç zamanlı tarifeniz varsa bulaşık, çamaşır ve araç şarjı ucuz saate alınır.' },
        { ad: 'Hava durumu', metin: 'Yarın bulutluysa su bugün ısıtılır, öğle üretimi boşa gitmez.' },
      ],
    },
    sorular: {
      baslik: 'Sık sorulanlar',
      liste: [
        ['Güneş paneli şart mı?', 'Hayır. Isıtma ve bekleme tüketimi panelsiz evde de yönetilir. Paneli sonradan eklerseniz sistem onu tanır.'],
        ['İnternet kesilirse ne olur?', 'Kurallar evdeki kutuda çalışır. Işıklar, ısıtma ve kilitler internet olmadan da görevini yapar; yalnızca dışarıdan erişim durur.'],
        ['Kiracıyım, taşınırsam ne olur?', 'Röleler ve sensörler sökülüp yeni eve takılır. Eski anahtarlar yerinde kalır.'],
      ],
    },
    kapanis: { baslik: 'Kendi evinizin ölçümünü görün', metin: 'Keşifte panonuza geçici bir sensör takar, bir haftalık tüketiminizi çıkarırız.' },
  },
  iletisim: {
    baslik: 'Evinizi gezelim, ne gerektiğine birlikte bakalım',
    giris: 'Formu doldurun, bir iş günü içinde arayıp keşif saatini kararlaştıralım. Keşif yaklaşık 45 dakika sürer.',
    bilgi: [['telefon', 'Telefon', '0242 000 00 00', 'tel:+902420000000'], ['posta', 'E-posta', 'merhaba@hane.example', 'mailto:merhaba@hane.example'], ['konum', 'Adres', 'Örnek Mahallesi, Işık Sokak No: 12, Konyaaltı, Antalya', '']],
    saat: 'Hafta içi 09.00–18.00, cumartesi 10.00–14.00',
    form: {
      baslik: 'Keşif isteği', ad: 'Ad soyad', posta: 'E-posta', telefon: 'Telefon', istege: 'isteğe bağlı', ev: 'Ev tipi', evSec: 'Seçin', evler: ['Daire', 'Müstakil ev', 'Yazlık'],
      konu: 'Neyi yönetmek istiyorsunuz?', konular: ['Işık', 'Isı', 'Güvenlik', 'Enerji'], mesaj: 'Eviniz hakkında kısa bilgi', mesajIpucu: 'Oda sayısı, kombi markası, varsa güneş paneli…', gonder: 'Keşif iste', gonderiliyor: 'Gönderiliyor',
      not: 'Bu bir okul projesidir. Form doğrulanır ama yazdıklarınız hiçbir yere gönderilmez ve saklanmaz.',
      hatalar: { ad: 'Adınızı ve soyadınızı yazın.', posta: 'E-posta adresini ad@ornek.com biçiminde yazın.', telefon: 'Telefonu 10 veya 11 rakamla yazın.', ev: 'Ev tipini seçin.', mesaj: 'Eviniz hakkında en az 10 karakter yazın.' },
      ozet: 'Bazı alanlar eksik. İşaretli alanları düzeltin.', tamam: 'Keşif isteğiniz alındı', tamamMetin: 'Gerçek bir şirkette şimdi sizi arardık. Bu bir demo olduğu için bilgi gönderilmedi.', yeniden: 'Yeni istek yaz',
    },
  },
  yok: { baslik: 'Bu odada kimse yok', metin: 'Aradığınız sayfa taşınmış veya hiç olmamış olabilir. Işığı yakıp çıkışı bulabilirsiniz.', yak: 'Işığı yak', sondur: 'Işığı söndür', don: 'Ana sayfaya dön', alt: 'Gece vakti bir salon' },
  alt: { aciklama: 'Işık, ısı, güvenlik ve enerji için tek sistem.', sayfalar: 'Sayfalar', iletisim: 'İletişim', not: 'Hane kurgusal bir markadır. Akdeniz Üniversitesi Web Tasarımının Temelleri dersi final projesi, 2026.' },
};
