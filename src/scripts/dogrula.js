// Form kuralları: geçerliyse true
export const KURALLAR = {
  ad: (v) => /^\S{2,}(\s+\S{2,})+$/.test(v.trim()),
  posta: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  telefon: (v) => v.trim() === '' || (/^[\d\s()+-]+$/.test(v) && /^(90)?0?\d{10}$/.test(v.replace(/\D/g, ''))),
  ev: (v) => v !== '',
  mesaj: (v) => v.trim().length >= 10,
};
