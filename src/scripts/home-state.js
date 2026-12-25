// Evin üç hali. Hem 3B sahne hem arayüz metinleri bu değerleri okur.
export const ROOMS = ['salon', 'mutfak', 'yatak', 'calisma'];
export const MODES = {
  sabah: { rooms: ['mutfak'], curtain: 90, temp: 21.5, base: 0.62 },
  aksam: { rooms: ['salon', 'mutfak', 'calisma'], curtain: 45, temp: 22, base: 1.18 },
  gece: { rooms: ['yatak'], curtain: 0, temp: 19, base: 0.21 },
};
export const LAMP_KW = 0.04;
export const loadOf = (mode, on) => MODES[mode].base + on.length * LAMP_KW;
