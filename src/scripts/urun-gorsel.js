// Ürün görselleri (Blender: araclar/blender/urunler.py)
const dosyalar = import.meta.glob('../assets/urun/*.webp', { eager: true, import: 'default' });
export const gorsel = (id) => dosyalar[`../assets/urun/${id}.webp`];
