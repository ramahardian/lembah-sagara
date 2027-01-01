// Barang, harga, pembeli, dan pakaian.
export const ITEMS = {
  Lobak: ['🥕', 25, 10], Jagung: ['🌽', 65, 15], Stroberi: ['🍓', 140, 20], Apel: ['🍎', 30, 15], Jeruk: ['🍊', 35, 15], Bunga: ['🌼', 15, 0],
  Telur: ['🥚', 25, 12], Susu: ['🥛', 70, 25], 'Ikan Danau': ['🐟', 30, 0], 'Ikan Laut': ['🐠', 55, 0], Kayu: ['🪵', 8, 0], Batu: ['🪨', 6, 0], Emas: ['🟡', 90, 0], Kristal: ['💎', 150, 0],
  'Nasi Goreng': ['🍛', 20, 55], Bakso: ['🍜', 15, 40], 'Es Teh': ['🧋', 5, 12], Roti: ['🍞', 8, 30],
}
export const MENU = { 'Nasi Goreng': 40, Bakso: 30, 'Es Teh': 10 }
export const PEMBELI = {
  ratih: { nama: 'Toko Bu Ratih', bonus: {} },
  bram: { nama: 'Pasar Sagara (harga naik turun tiap hari)', pasar: true, bonus: {} },
  dimas: { nama: 'Dimas, pembeli ikan', bonus: { 'Ikan Danau': 1.3, 'Ikan Laut': 1.3 } },
  joko: { nama: 'Joko, pembeli tambang', bonus: { Batu: 1.4, Emas: 1.25, Kristal: 1.25 } },
  rani: { nama: 'Toko Roti, pembeli bahan', bonus: { Telur: 1.3, Susu: 1.3, Jagung: 1.2, Apel: 1.3 } },
  kotak: { nama: 'Kotak Jual (dibayar besok pagi)', bonus: {}, kirim: true },
}
export const harga = (item, who, hari) => {
  const p = PEMBELI[who]; let m = p.bonus[item] || (p.bonus && Object.keys(p.bonus).length ? .9 : 1)
  if (p.pasar) { const n = Math.sin(hari * 12.9898 + item.length * 78.233 + item.charCodeAt(0)) * 43758.5453; m = .75 + (n - Math.floor(n)) * .7 }
  return Math.max(1, Math.round(ITEMS[item][1] * m))
}
const K = (slot, nama, harga, o) => ({ slot, nama, harga, ...o })
export const PAKAIAN = {
  b_merah: K('baju', 'Kemeja merah', 0, { col: '#e0573e' }), b_biru: K('baju', 'Kemeja biru', 80, { col: '#3f7fd0' }), b_hijau: K('baju', 'Kaus hijau', 80, { col: '#4f9a55' }),
  b_kuning: K('baju', 'Kaus kuning', 90, { col: '#e8b83a' }), b_ungu: K('baju', 'Gaun ungu', 220, { col: '#8a5ab8', skirt: 1 }), b_pink: K('baju', 'Gaun merah muda', 220, { col: '#e8749a', skirt: 1 }),
  b_tani: K('baju', 'Baju petani bercelemek', 180, { col: '#b58b4a', apron: '#4a6a9a' }), b_jas: K('baju', 'Jas hitam', 400, { col: '#3a3648' }), b_putih: K('baju', 'Kemeja putih', 150, { col: '#e8e8f0' }),
  c_biru: K('celana', 'Celana biru', 0, { col: '#43558a' }), c_cokelat: K('celana', 'Celana cokelat', 60, { col: '#7a5236' }), c_hitam: K('celana', 'Celana hitam', 60, { col: '#2f2a38' }), c_hijau: K('celana', 'Celana hijau', 60, { col: '#47663a' }),
  t_kosong: K('topi', 'Tanpa topi', 0, {}), t_jerami: K('topi', 'Topi jerami', 0, { hat: '#e8bd5a' }), t_merah: K('topi', 'Topi merah', 100, { hat: '#d8483c', jenis: 'pet' }),
  t_peci: K('topi', 'Peci', 70, { hat: '#2b2b3a', jenis: 'peci' }), t_helm: K('topi', 'Helm tambang', 160, { hat: '#ffd23f', jenis: 'helm' }), t_pita: K('topi', 'Pita', 90, { hat: '#ff6f91', jenis: 'pita' }),
  t_bunga: K('topi', 'Mahkota bunga', 150, { jenis: 'bunga', hat: '#3f9a45' }), t_raja: K('topi', 'Mahkota emas', 2000, { hat: '#ffd23f', jenis: 'mahkota' }),
  a_kacamata: K('aksesori', 'Kacamata', 120, { kacamata: 1 }), a_kosong: K('aksesori', 'Tanpa aksesori', 0, {}),
}
export const GAYA_AWAL = { baju: 'b_merah', celana: 'c_biru', topi: 't_jerami', aksesori: 'a_kosong', rambut: 0, warna: '#4a2c1d' }
export const WARNA_RAMBUT = ['#4a2c1d', '#1d1418', '#b5632a', '#e8c15a', '#a8404a', '#4f6fc0', '#d8d8e0']
