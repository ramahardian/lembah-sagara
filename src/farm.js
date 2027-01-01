// Upgrade rumah, bangunan ternak, hewan, dan jam buka.
export const RUMAH = [null, { w: 6 }, { w: 7, koin: 600, bahan: { Kayu: 30, Batu: 10 } }, { w: 8, koin: 1500, bahan: { Kayu: 60, Batu: 30 } }]
export const KANDANG = {
  kandang_ayam: { x: 66, y: 68, w: 5, h: 4, nama: 'Kandang Ayam', koin: 300, bahan: { Kayu: 20 }, roof: '#e0b44a', id: 'kandang_ayam' },
  kandang_sapi: { x: 73, y: 68, w: 6, h: 5, nama: 'Kandang Sapi', koin: 800, bahan: { Kayu: 40, Batu: 20 }, roof: '#6a6678', id: 'kandang_sapi' },
}
export const HEWAN = { ayam: { nama: 'Ayam', harga: 80, maks: 6, kandang: 'kandang_ayam', hasil: 'Telur' }, sapi: { nama: 'Sapi', harga: 250, maks: 4, kandang: 'kandang_sapi', hasil: 'Susu' } }
export const JAM = { butik: [9, 18], warung: [6, 22], toko: [8, 17], klinik: [7, 20], roti: [6, 16], sekolah: [7, 14], pandai: [9, 17], balai: [8, 18], h1: [6, 21], h2: [6, 21], h3: [6, 21] }
export const jam = id => JAM[id] ? `${String(JAM[id][0]).padStart(2, '0')}.00–${String(JAM[id][1]).padStart(2, '0')}.00` : ''
export const buka = (id, menit) => !JAM[id] || (menit >= JAM[id][0] * 60 && menit < JAM[id][1] * 60)
