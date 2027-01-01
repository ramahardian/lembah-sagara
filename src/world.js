import { PEOPLE } from './people'
import { rnd } from './art'
export const W = 192, H = 128
export const AREAS = [
  { nama: 'Pasar Sagara', x: 128, y: 44, w: 24, h: 18 },
  { nama: 'Kampung Timur', x: 124, y: 62, w: 30, h: 20 },
  { nama: 'Kebun Buah', x: 154, y: 34, w: 32, h: 26 },
  { nama: 'Padang Bunga', x: 154, y: 64, w: 32, h: 30 },
  { nama: 'Danau Timur', x: 132, y: 8, w: 52, h: 28 },
  { nama: 'Taman Teratai', x: 66, y: 40, w: 15, h: 18 },
  { nama: 'Lapangan Desa', x: 96, y: 81, w: 26, h: 18 },
  { nama: 'Air Terjun Embun', x: 38, y: 10, w: 20, h: 16 },
  { nama: 'Ladangmu', x: 46, y: 48, w: 34, h: 30 },
  { nama: 'Desa Sagara', x: 82, y: 36, w: 42, h: 44 },
  { nama: 'Hutan Rimbun', x: 2, y: 30, w: 42, h: 72 },
  { nama: 'Pegunungan Batu', x: 30, y: 2, w: 72, h: 30 },
  { nama: 'Pantai Selatan', x: 0, y: 104, w: 192, h: 24 },
  { nama: 'Danau Teratai', x: 56, y: 82, w: 30, h: 20 },
]
export const HOUSES = [
  { x: 128, y: 67, w: 7, h: 5, roof: '#c0508a', id: 'butik', papan: 'Butik' },
  { x: 141, y: 67, w: 7, h: 5, roof: '#3f8a4a', id: 'warung', papan: 'Warung' },
  { x: 115, y: 62, w: 7, h: 5, roof: '#a83a5a', wall: '#f4ead0', id: 'balai', papan: 'Balai Desa' },
  { x: 52, y: 50, w: 6, h: 5, roof: '#c4453c', wall: '#e8cf9a', id: 'rumah' },
  { x: 90, y: 52, w: 7, h: 5, roof: '#3b6fb0', wall: '#e8d8b0', id: 'toko', papan: 'Toko' },
  { x: 104, y: 52, w: 6, h: 5, roof: '#7b4f9d', wall: '#d9c6a5', id: 'h1' },
  { x: 92, y: 68, w: 6, h: 5, roof: '#3f8a5a', wall: '#e6c89c', id: 'h2' },
  { x: 108, y: 68, w: 6, h: 5, roof: '#c9772f', wall: '#efe0bd', id: 'h3' },
  { x: 86, y: 39, w: 6, h: 5, roof: '#d8d8e8', wall: '#cfe3d8', id: 'klinik', papan: 'Klinik' },
  { x: 96, y: 39, w: 6, h: 5, roof: '#55545e', wall: '#b8a890', id: 'pandai', papan: 'Pandai Besi' },
  { x: 106, y: 39, w: 6, h: 5, roof: '#2f7f8f', wall: '#e8d8b0', id: 'sekolah', papan: 'Sekolah' },
  { x: 115, y: 39, w: 6, h: 5, roof: '#a8562f', wall: '#f0d9a8', id: 'roti', papan: 'Roti' },
]
export function makeWorld() {
  const tiles = [], objs = new Map()
  const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y][x] = t }
  const fill = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, t) }
  for (let y = 0; y < H; y++) { tiles.push([]); for (let x = 0; x < W; x++) tiles[y].push(y < 30 && x > 28 && x < 104 && rnd(x >> 2, y >> 2) > .35 ? 'rock' : 'grass') }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const shore = 112 + Math.round(Math.sin(x / 7) * 3)
    if (y >= shore) set(x, y, 'water'); else if (y >= shore - 7) set(x, y, 'sand')
    const d = ((x - 70) / 13) ** 2 + ((y - 91) / 8) ** 2
    if (d < 1) set(x, y, 'water'); else if (d < 1.35) set(x, y, 'sand')
  }
  fill(20, 62, 90, 3, 'path'); fill(62, 20, 3, 60, 'path'); fill(62, 80, 3, 3, 'path')
  fill(52, 62, 3, 3, 'path'); fill(54, 55, 2, 7, 'path'); fill(86, 58, 34, 3, 'path'); fill(92, 57, 3, 6, 'path')
  fill(92, 73, 24, 2, 'path'); fill(100, 60, 3, 15, 'path'); fill(52, 80, 13, 2, 'path'); fill(52, 80, 2, 26, 'path')
  fill(86, 45, 36, 2, 'path'); fill(101, 45, 3, 14, 'path')
  fill(120, 58, 66, 3, 'path'); fill(126, 73, 26, 2, 'path'); fill(137, 60, 3, 15, 'path'); fill(168, 38, 3, 46, 'path'); fill(146, 34, 3, 24, 'path')
  fill(130, 47, 20, 11, 'plaza')
  for (let y = 0; y < H; y++) for (let x = 134; x < W; x++) {
    const d = ((x - 156) / 18) ** 2 + ((y - 22) / 10) ** 2
    if (d < 1) set(x, y, 'water'); else if (d < 1.25) set(x, y, 'sand')
    const edge = 187 + Math.round(Math.sin(y / 6) * 2)
    if (x >= edge) set(x, y, 'water'); else if (x >= edge - 4 && tiles[y][x] === 'grass') set(x, y, 'sand')
  }
  fill(146, 28, 3, 8, 'dock')
  const solid = new Set()
  for (const h of HOUSES) for (let j = h.y + 1; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) solid.add(i + ',' + j)
  const busy = (x, y) => (x > 48 && x < 80 && y > 46 && y < 78) || (x > 84 && x < 122 && y > 36 && y < 80) || (x > 123 && x < 153 && y > 43 && y < 80) || (x > 154 && x < 184 && y > 34 && y < 60) || PEOPLE.some(n => [n.work, n.home].some(p => Math.abs(p[0] - x) < 3 && Math.abs(p[1] - y) < 3))
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const t = tiles[y][x], r = rnd(x, y, 5), k = x + ',' + y
    if (busy(x, y)) continue
    if (t === 'grass') { const forest = x < 44 && y > 26; if (r < (forest ? .17 : .025)) objs.set(k, { type: 'tree', hp: 3 }); else if (r > .99) objs.set(k, { type: 'rock', hp: 2 }) }
    if (t === 'rock') { if (r < .07) objs.set(k, { type: 'rock', hp: 2 }); else if (r < .09) objs.set(k, { type: 'ore', hp: 4 }) }
    if (t === 'sand' && y > 100 && r < .03) objs.set(k, { type: 'palm', hp: 3 })
  }
  for (let y = 48; y < 80; y += 4) { objs.set('48,' + y, { type: 'tree', hp: 3 }) }
  for (const [x, y] of [[61, 61], [65, 61], [86, 57], [99, 57], [113, 57], [99, 72]]) objs.set(x + ',' + y, { type: 'lamp', hp: 99 })
  // ---- area tambahan dan dekorasi ----
  const decor = []
  const clear = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) objs.delete(i + ',' + j) }
  const put = (type, x, y, w = 0, h = w) => { decor.push({ type, x, y }); objs.delete(x + ',' + y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (x - (w >> 1) + i) + ',' + (y - (h >> 1) + j); solid.add(k); objs.delete(k) } }
  // taman
  clear(66, 40, 15, 18); fill(72, 44, 3, 18, 'path'); fill(69, 45, 10, 9, 'plaza')
  put('air_mancur', 73, 49, 3)
  for (const [x, y] of [[69, 45], [78, 45], [69, 53], [78, 53]]) put('tiang', x, y, 1)
  for (const x of [70, 77]) { put('bangku', x, 47, 1); put('bangku', x, 51, 1) }
  for (let x = 67; x <= 80; x += 2) { put('bunga', x, 42); if (x < 71 || x > 75) put('semak', x, 56, 1) }
  // lapangan
  clear(96, 81, 26, 18); fill(100, 75, 2, 9, 'path'); fill(98, 83, 22, 13, 'field')
  put('gawang', 99, 89, 1); put('gawang', 118, 89, 1); put('bola', 108, 89); for (let x = 101; x < 118; x += 5) { put('bangku', x, 97, 1); put('tiang', x + 2, 81, 1) }
  // pantai dan dermaga
  fill(74, 103, 3, 18, 'dock'); clear(72, 100, 8, 14); put('perahu', 79, 118); put('peti', 73, 104, 1); put('tiang', 73, 107, 1)
  for (const [x, y] of [[40, 108], [48, 107], [90, 107], [100, 108]]) { put('payung', x, y, 1); put('bangku', x + 2, y + 1, 1) }
  for (let i = 0; i < 90; i++) { const x = 2 + Math.floor(rnd(i, 21) * 124), y = 104 + Math.floor(rnd(21, i) * 10); if (tiles[y][x] === 'sand' && !solid.has(x + ',' + y)) put(i % 5 ? 'kerang' : 'batu', x, y) }
  // pegunungan, air terjun, sungai, gua
  clear(36, 4, 26, 22); fill(42, 15, 13, 9, 'water'); fill(44, 24, 9, 1, 'water'); fill(24, 21, 18, 2, 'water'); fill(34, 20, 2, 4, 'dock'); clear(33, 18, 4, 8)
  for (let y = 14; y < 27; y++) for (let x = 40; x < 58; x++) if (tiles[y][x] !== 'water' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tiles[y + b][x + a] === 'water')) { set(x, y, 'rock'); if (rnd(x, y, 31) > .6) put(rnd(x, y, 32) > .5 ? 'batu' : 'alang', x, y) }
  put('air_terjun', 48, 13, 9, 4)
  for (let i = 0; i < 9; i++) { const x = 32 + i * 9, y = 6 + (i % 2) * 3; if (x > 42 && x < 56) continue; put('gunung', x, y, 7) }
  clear(66, 14, 9, 9); put('gua', 70, 17, 5, 2); fill(62, 20, 10, 2, 'path')
  // desa: sumur, papan, pagar, semak, lampu
  put('sumur', 96, 66, 1); put('papan', 104, 57, 1); put('papan', 60, 60, 1); put('peti', 88, 57, 1); put('peti', 100, 44, 1)
  for (let x = 66; x <= 81; x++) if (tiles[66][x] === 'grass') put('pagar', x, 66, 1)
  for (let x = 24; x < 86; x += 9) if (tiles[61][x] === 'grass' && !solid.has(x + ',61')) put('tiang', x, 61, 1)
  for (let y = 26; y < 58; y += 8) put('tiang', 65, y, 1)
  // rumput liar, jamur, alang-alang
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = x + ',' + y, r = rnd(x, y, 41)
    if (objs.has(k) || solid.has(k)) continue
    if (tiles[y][x] === 'grass' && !(x > 46 && x < 82 && y > 57 && y < 80)) { if (x < 44 && r < .012) decor.push({ type: 'jamur', x, y }); else if (r > .988) decor.push({ type: 'semak', x, y }) }
    if (tiles[y][x] === 'sand' && y < 103 && r < .12) decor.push({ type: 'alang', x, y })
  }
  // ---- wilayah timur ----
  const petik = []
  const add = (kind, x, y) => { const k = x + ',' + y; if (solid.has(k) || tiles[y][x] !== 'grass') return; objs.delete(k); solid.add(k); petik.push({ kind, x, y }) }
  for (let y = 38; y <= 55; y += 5) { for (let x = 156; x <= 165; x += 4) add('apel', x, y); for (let x = 173; x <= 182; x += 4) add('jeruk', x, y) }
  for (let x = 154; x < 186; x++) if (tiles[35][x] === 'grass') put('pagar', x, 35, 1)
  clear(154, 64, 32, 30)
  for (let y = 65; y < 92; y++) for (let x = 155; x < 184; x++) { const r = rnd(x, y, 61); if (tiles[y][x] !== 'grass' || solid.has(x + ',' + y)) continue; if (r < .02) add('bunga', x, y); else if (r < .14) decor.push({ type: 'bunga', x, y }) }
  put('kincir', 180, 66, 3, 2); put('kincir', 129, 30, 3, 2)
  for (const [x, y, v] of [[132, 49, 'lapak0'], [137, 49, 'lapak1'], [142, 49, 'lapak2'], [147, 49, 'lapak0'], [132, 55, 'lapak2'], [147, 55, 'lapak1']]) put(v, x, y, 3, 1)
  for (const [x, y] of [[130, 47], [149, 47], [130, 57], [149, 57], [135, 72], [151, 72], [167, 62], [171, 40]]) put('tiang', x, y, 1)
  for (let x = 122; x < 186; x += 8) if (tiles[57][x] === 'grass' && !solid.has(x + ',57')) put('semak', x, 57, 1)
  put('perahu', 152, 24); put('perahu', 163, 19); put('bangku', 143, 33, 1); put('bangku', 151, 33, 1)
  for (let i = 0; i < 50; i++) { const x = 136 + Math.floor(rnd(i, 71) * 40), y = 11 + Math.floor(rnd(71, i) * 23); if (tiles[y][x] === 'sand') put('alang', x, y) }
  put('kotak_jual', 59, 56, 1)
  // barang di halaman tiap bangunan (di kedua ujung dinding depan)
  const YARD = { butik: ['pot', 'pot'], warung: ['tong', 'sayur'], rumah: ['surat', 'pot'], toko: ['sayur', 'tong'], klinik: ['pot', 'pot'], pandai: ['paron', 'tong'], roti: ['tong', 'sayur'], sekolah: ['papan', 'bangku'], balai: ['pot', 'pot'], h1: ['surat', 'jemuran'], h2: ['tong', 'jamur'], h3: ['peti', 'jemuran'] }
  for (const h of HOUSES) YARD[h.id].forEach((t, i) => put(t, i ? h.x + h.w - 1 : h.x, h.y + h.h, 1))
  return { tiles, objs, solid, decor, petik }
}
