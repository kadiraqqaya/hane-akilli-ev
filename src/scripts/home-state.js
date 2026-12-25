// Evin durumu ve basit benzetimi. 3B sahne, paneller ve ölçümler yalnızca buradan okur.
export const ROOMS = ['salon', 'mutfak', 'banyo', 'yatak', 'calisma'];

// Her odadaki cihazlar. tur: 'ac' aç/kapat, 'kapak' yalnızca kapı/pencere hareketi
export const CIHAZLAR = {
  salon: ['pencere', 'klima', 'tv', 'robot'],
  mutfak: ['pencere', 'buzdolabi', 'firin', 'ocak', 'bulasik', 'kahve'],
  banyo: ['pencere', 'camasir'],
  yatak: ['pencere', 'klima'],
  calisma: ['pencere', 'monitor'],
};
export const PERDELI = ['salon', 'mutfak', 'yatak', 'calisma'];
export const KW = { klima: 0.9, tv: 0.12, robot: 0.03, buzdolabi: 0.05, firin: 2.1, ocak: 1.6, bulasik: 1.1, kahve: 1.2, camasir: 0.7, monitor: 0.06 };
const LAMBA_KW = 0.04, TABAN_KW = 0.14;

// Mod başına: ışık %, perde %, hedef derece, açık cihazlar, dış sıcaklık, güneş üretimi
export const MODES = {
  sabah: { dis: 9, gunes: 1.4, isik: { mutfak: 80 }, perde: 100, hedef: { salon: 21.5, mutfak: 20, banyo: 23, yatak: 19, calisma: 20 }, acik: ['mutfak.kahve'] },
  aksam: { dis: 7, gunes: 0.1, isik: { salon: 90, mutfak: 85, calisma: 70, banyo: 60 }, perde: 45, hedef: { salon: 22, mutfak: 20.5, banyo: 23, yatak: 20, calisma: 21 }, acik: ['salon.tv', 'mutfak.firin'] },
  gece: { dis: 3, gunes: 0, isik: { yatak: 45 }, perde: 0, hedef: { salon: 18, mutfak: 17.5, banyo: 19, yatak: 19, calisma: 17 }, acik: ['mutfak.bulasik'] },
};

export function evKur(mod = 'sabah') {
  const ev = { mod, odalar: {} };
  for (const o of ROOMS) ev.odalar[o] = { isik: 0, perde: 100, hedef: 20, derece: 20, cihaz: Object.fromEntries(CIHAZLAR[o].map((c) => [c, false])) };
  modUygula(ev, mod);
  for (const o of ROOMS) ev.odalar[o].derece = ev.odalar[o].hedef;
  return ev;
}
export function modUygula(ev, mod) {
  const m = MODES[mod];
  ev.mod = mod;
  for (const o of ROOMS) {
    const d = ev.odalar[o];
    d.isik = m.isik[o] ?? 0; d.perde = m.perde; d.hedef = m.hedef[o];
    for (const c of CIHAZLAR[o]) d.cihaz[c] = m.acik.includes(`${o}.${c}`);
  }
}
// Pencere açıkken petek kapanır; klima açıksa oda petekle değil klimayla ısınır.
export const petek = (d) => (d.cihaz.pencere || d.cihaz.klima ? 0 : Math.max(0, Math.min(1, (d.hedef - d.derece) * 0.9 + 0.22)));
export function ilerle(ev, sn) {
  const dis = MODES[ev.mod].dis;
  for (const o of ROOMS) {
    const d = ev.odalar[o];
    const amac = d.cihaz.pencere ? Math.max(dis + 5, d.hedef - 7) : d.hedef;
    d.derece += (amac - d.derece) * (1 - Math.exp(-sn * (d.cihaz.pencere ? 0.05 : 0.09)));
  }
}
export const odaKw = (d) => (d.isik / 100) * LAMBA_KW + Object.entries(d.cihaz).reduce((t, [c, a]) => t + (a && c !== 'buzdolabi' ? KW[c] ?? 0 : 0), 0) + ('buzdolabi' in d.cihaz ? KW.buzdolabi : 0);
export const evKw = (ev) => TABAN_KW + ROOMS.reduce((t, o) => t + odaKw(ev.odalar[o]), 0);
export const acikSay = (d) => (d.isik > 0 ? 1 : 0) + Object.values(d.cihaz).filter(Boolean).length;
