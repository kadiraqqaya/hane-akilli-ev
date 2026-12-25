export default {
  dil: 'en', og: 'en_US', atla: 'Skip to content',
  menu: { ana: 'Home', enerji: 'Energy', iletisim: 'Contact', ac: 'Open menu', kapat: 'Close menu', ad: 'Main menu', dil: 'Language', randevu: 'Book a home visit' },
  seo: {
    ana: { baslik: 'Hane: A smart home that follows your day', aciklama: 'Hane brings lights, heating, locks and energy into one system. Explore the house in 3D and try how it runs in the morning, evening and night.' },
    enerji: { baslik: 'Energy management and savings calculator | Hane', aciklama: 'See what each device at home uses, compare it with your solar output and estimate how much you could take off your monthly bill.' },
    iletisim: { baslik: 'Book a home visit and contact | Hane', aciklama: 'Ask the Hane team for a free home visit. We walk through your home and work out together which devices would really help.' },
    yok: { baslik: 'Page not found | Hane', aciklama: 'We could not find the page you were looking for. Go back to the home page or get in touch with Hane.' },
  },
  ana: {
    baslik: 'Let your home keep up with your day',
    giris: 'Hane runs your lights, heating, locks and energy together. Change the time of day below and see what happens around the house.',
    enerjiLink: 'Estimate savings',
    evAlt: 'Cutaway model of a two-storey house: living room and kitchen below, bedroom and study above, solar panels on the roof',
    modAd: 'Time of day', isikAd: 'Lights', isikIpucu: 'Tap a room to switch its lamp.',
    modlar: {
      sabah: { ad: 'Morning', saat: '07:00', durum: 'Curtains are open, the kitchen light is on, the living room is warm.' },
      aksam: { ad: 'Evening', saat: '19:30', durum: 'You are home: the lights came on and the car is plugged in.' },
      gece: { ad: 'Night', saat: '23:45', durum: 'Door locked, curtains closed, heating down to 19 degrees.' },
    },
    odalar: { salon: 'Living room', mutfak: 'Kitchen', yatak: 'Bedroom', calisma: 'Study' },
    olcum: { sicaklik: 'Temperature', perde: 'Curtains open', guc: 'Power now' },
    gun: {
      baslik: 'What happens without you',
      giris: 'You explain your habits once. Hane does the same job at the same time every day, and turns itself down when nobody is home.',
      adimlar: [
        { saat: '07:00', ad: 'Getting ready', metin: 'The bedroom curtain opens slowly over ten minutes. The living room reaches 21.5 degrees before you get up.', alt: 'Bedroom with open curtains and daylight' },
        { saat: '08:40', ad: 'Everyone leaves', metin: 'When the last person goes out, the lights and the cooker socket switch off, the door locks and the heating drops to standby.', alt: 'Tidy kitchen with an island in morning light' },
        { saat: '19:30', ad: 'Coming home', metin: 'The living room light comes on as you pull into the garage. You plug in the car, and charging waits for the cheaper night rate.', alt: 'Electric car in the garage in evening light, with a wall charger' },
        { saat: '23:45', ad: 'Sleep', metin: 'One tap turns off every lamp and closes the curtains. If you get up at night, the hallway glows dimly.', alt: 'Dark living room where only the thermostat ring is lit' },
      ],
    },
    sistem: {
      baslik: 'Four jobs, one app',
      giris: 'No separate app for every brand. Hane talks to devices that support Matter, and to the boiler you already have.',
      isik: { ad: 'Light', metin: 'Lamps change colour with the hour: white in the morning, warm in the evening. Your old switches keep working.', alt: 'Living room lit with warm evening light' },
      isi: { ad: 'Heat', metin: 'Each room keeps its own temperature. Open a window and the heating stops.', hedef: 'Living room target', azalt: 'One degree lower', artir: 'One degree higher' },
      guvenlik: { ad: 'Security', metin: 'See what happened at the door, and when. Recordings stay on the box in your home.', kayit: 'Today’s activity', liste: [['08:41', 'Front door locked'], ['13:05', 'Courier rang the bell'], ['16:20', 'Ece came in with her code']] },
      enerji: { ad: 'Energy', metin: 'See what each device uses and what the roof produces on the same screen.', link: 'Open the energy page', alt: 'Four solar panels on the roof of the house' },
    },
    kurulum: {
      baslik: 'Installed without breaking walls',
      adimlar: [
        { ad: 'We visit', metin: 'A technician comes over, checks the fuse box and the boiler, and lists the devices you really need.' },
        { ad: 'We fit the devices', metin: 'Relays go behind your switches, sensors on doors and windows. Most homes take one day.' },
        { ad: 'We set it up together', metin: 'We build your morning, evening and night with you, then call a week later to adjust what needs changing.' },
      ],
    },
    kapanis: { baslik: 'Let’s turn the lights on together', metin: 'The visit is free and commits you to nothing.', alt: 'Model house at night with its rooms lit' },
  },
  enerji: {
    baslik: 'See where your bill comes from',
    giris: 'Hane measures the current in your fuse box, splits it by device, and moves heavy loads to the hours when the sun is strong and the rate is low.',
    alt: 'Roof with solar panels and terrace seen from above',
    hesap: {
      baslik: 'How much could you save?', giris: 'Choose your total monthly electricity and gas bill, then tick what Hane should manage.',
      fatura: 'Total monthly bill', secenek: 'What should Hane manage?',
      kalemler: [['isitma', 'Heating', 14], ['isik', 'Lighting', 4], ['bekleme', 'Standby power', 5], ['gunes', 'Rooftop solar', 28]],
      aylik: 'Estimated monthly saving', yillik: 'Per year', yeni: 'Your new bill', para: 'TL',
      not: 'The rates are sample values chosen for this project. Real savings depend on insulation and how you use your home.',
    },
    grafik: {
      baslik: 'One sample day, hour by hour', giris: 'Laundry and car charging were moved to midday, when output is high.',
      tuketim: 'Use', gunes: 'Solar output', birim: 'kWh', saat: 'Hour', tablo: 'Show the data as a table', not: 'Sample data: home of four, 3.6 kWp panels, a clear spring day.', alt: 'Column chart of hourly use and solar output. Output peaks at 2.9 kWh at 13:00.',
    },
    olcer: {
      baslik: 'What does the system look at?',
      liste: [
        { ad: 'Current in the fuse box', metin: 'A sensor inside the box reads the load on every fuse once a second.' },
        { ad: 'Tariff hours', metin: 'On a three-rate tariff, dishes, laundry and car charging move to the cheap hours.' },
        { ad: 'The weather', metin: 'If tomorrow is cloudy, water is heated today so midday output is not wasted.' },
      ],
    },
    sorular: {
      baslik: 'Common questions',
      liste: [
        ['Do I need solar panels?', 'No. Heating and standby power are managed without them. Add panels later and the system will recognise them.'],
        ['What if the internet goes down?', 'The rules run on the box in your home. Lights, heating and locks keep working offline; only remote access stops.'],
        ['I rent. What if I move?', 'Relays and sensors come out and go into your new home. The old switches stay where they are.'],
      ],
    },
    kapanis: { baslik: 'See the numbers for your own home', metin: 'At the visit we fit a temporary sensor to your fuse box and chart a week of use.' },
  },
  iletisim: {
    baslik: 'Let’s walk through your home and see what it needs',
    giris: 'Fill in the form and we will call within one working day to agree a time. A visit takes about 45 minutes.',
    bilgi: [['telefon', 'Phone', '+90 242 000 00 00', 'tel:+902420000000'], ['posta', 'Email', 'merhaba@hane.example', 'mailto:merhaba@hane.example'], ['konum', 'Address', 'Örnek Mahallesi, Işık Sokak No: 12, Konyaaltı, Antalya', '']],
    saat: 'Weekdays 09:00–18:00, Saturday 10:00–14:00',
    form: {
      baslik: 'Request a visit', ad: 'Full name', posta: 'Email', telefon: 'Phone', istege: 'optional', ev: 'Home type', evSec: 'Choose', evler: ['Apartment', 'Detached house', 'Summer house'],
      konu: 'What would you like to manage?', konular: ['Light', 'Heat', 'Security', 'Energy'], mesaj: 'A little about your home', mesajIpucu: 'Number of rooms, boiler brand, any solar panels…', gonder: 'Request a visit', gonderiliyor: 'Sending',
      not: 'This is a school project. The form is validated, but what you type is not sent or stored anywhere.',
      hatalar: { ad: 'Enter your first and last name.', posta: 'Enter an email address like name@example.com.', telefon: 'Enter a phone number with 10 or 11 digits.', ev: 'Choose your home type.', mesaj: 'Write at least 10 characters about your home.' },
      ozet: 'Some fields need attention. Fix the marked ones.', tamam: 'Visit requested', tamamMetin: 'A real company would call you now. This is a demo, so nothing was sent.', yeniden: 'Write a new request',
    },
  },
  yok: { baslik: 'Nobody’s in this room', metin: 'The page you wanted has moved or never existed. Switch on the light and find your way out.', yak: 'Switch on the light', sondur: 'Switch off the light', don: 'Back to the home page', alt: 'A living room at night' },
  alt: { aciklama: 'One system for light, heat, security and energy.', sayfalar: 'Pages', iletisim: 'Contact', not: 'Hane is a fictional brand. Final project for Web Design Fundamentals, Akdeniz University, 2026.' },
};
