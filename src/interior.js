// Ruangan isometrik: lantai, dinding, hiasan, perabot, dan dinding depan berpintu.
import { canvas, rnd } from './art'
import { poly , jamDinding } from './iso'
const O = '#2b2030'
export const RW = 9, RH = 8
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('')
function box(g, ox, oy, u, v, du, dv, z, h, col) {
  const P = (a, b, c) => [ox + (a - b) * 16, oy + (a + b) * 8 - c]
  const top = [P(u, v, z + h), P(u + du, v, z + h), P(u + du, v + dv, z + h), P(u, v + dv, z + h)]
  poly(g, shade(col, .82), [P(u, v + dv, z), P(u + du, v + dv, z), P(u + du, v + dv, z + h), P(u, v + dv, z + h)])
  poly(g, shade(col, .62), [P(u + du, v + dv, z), P(u + du, v, z), P(u + du, v, z + h), P(u + du, v + dv, z + h)])
  poly(g, col, top)
  g.fillStyle = shade(col, 1.25); const a = top[3], b = top[2]; for (let i = 0; i <= 16 * du; i++) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / (16 * du)), Math.round(a[1] + (b[1] - a[1]) * i / (16 * du)), 1, 1)
}
const C = ['#e8434f', '#ffd23f', '#5ec25a', '#62a6de', '#f4f1ea', '#b98cff']
const pick = (a, b) => C[Math.floor(rnd(a, b) * C.length)]
const WOOD = '#8a5a36'
const THINGS = {
  meja: B => { for (const [u, v] of [[.15, .15], [.75, .15], [.15, .75], [.75, .75]]) B(u, v, .1, .1, 0, 10, WOOD); B(.05, .05, .9, .9, 10, 3, '#c29060'); B(.35, .35, .25, .25, 13, 5, '#62a6de') },
  bangku_sekolah: B => { B(.1, .2, .1, .6, 0, 9, '#555a6a'); B(.8, .2, .1, .6, 0, 9, '#555a6a'); B(0, .15, 1, .65, 9, 3, '#d9a86a'); B(.2, .3, .3, .3, 12, 2, '#f4f1ea'); B(.6, .4, .2, .1, 12, 3, '#e8434f') },
  konter: B => { B(0, 0, 1, 1, 0, 14, '#9a6a42'); B(.1, 1, .8, .03, 3, 8, '#b98552'); B(0, 0, 1, 1, 14, 3, '#e0b987') },
  etalase: (B, s) => { B(0, 0, 1, 1, 0, 11, '#9a6a42'); B(0, 0, 1, 1, 11, 2, '#e8d8b0'); for (const u of [.1, .55]) { B(u, .3, .35, .4, 13, 5, '#d99a4a'); B(u + .08, .4, .18, .2, 18, 2, '#f4d08a') } },
  rak: (B, s) => { B(0, 0, 1, .6, 0, 36, WOOD); for (const z of [5, 17, 28]) { B(.05, .6, .9, .08, z - 2, 2, '#c29060'); for (let i = 0; i < 4; i++) B(.08 + i * .23, .58, .17, .1, z, 5 + rnd(i, z + s) * 4, pick(i + s, z)) } },
  buku: (B, s) => { B(0, 0, 1, .55, 0, 40, '#6f4528'); for (const z of [4, 16, 28]) for (let i = 0; i < 6; i++) B(.06 + i * .15, .55, .11, .06, z, 7 + rnd(i, z) * 3, ['#8a2f3f', '#2f5a7a', '#3f6b3a', '#b58b4a'][(i + z + s) % 4]) },
  rak_obat: B => { B(0, 0, 1, .6, 0, 34, '#e9eef2'); for (const z of [6, 18]) for (let i = 0; i < 3; i++) { B(.1 + i * .3, .6, .2, .1, z, 7, ['#7fd0c0', '#e8a0a0', '#a0b8e8'][i]); B(.15 + i * .3, .62, .1, .1, z + 7, 2, '#555a6a') } },
  kasurA: B => { B(0, 0, 1, 1, 0, 9, WOOD); B(.05, 0, .9, .12, 9, 12, '#a9764a'); B(.08, .12, .84, .88, 9, 4, '#f4f1ea'); B(.2, .2, .6, .35, 13, 4, '#ffffff') },
  kasurB: B => { B(0, 0, 1, 1, 0, 9, WOOD); B(.08, 0, .84, .9, 9, 5, '#d8584e'); B(.08, .15, .84, .2, 14, 1, '#ffd23f'); B(.08, .55, .84, .2, 14, 1, '#ffd23f') },
  ranjang_pasien: B => { for (const u of [.1, .8]) B(u, .4, .1, .1, 0, 9, '#8b8680'); B(.05, 0, .9, 1, 9, 5, '#f4f6f8'); B(.2, .08, .6, .35, 14, 3, '#bfe6ff') },
  tirai: B => { B(.45, 0, .1, .1, 0, 36, '#8b8680'); for (let i = 0; i < 5; i++) B(.45, .1 + i * .18, .08, .15, 6, 28, i % 2 ? '#9fd8d0' : '#c8ece6') },
  tanaman: B => { B(.3, .3, .4, .4, 0, 9, '#c9772f'); B(.2, .2, .6, .6, 9, 10, '#3f9a45'); B(.3, .3, .4, .4, 19, 7, '#5ec25a'); B(.45, .45, .12, .12, 26, 4, '#ff6f91') },
  kursi: B => { for (const [u, v] of [[.28, .28], [.66, .28], [.28, .66], [.66, .66]]) B(u, v, .08, .08, 0, 8, WOOD); B(.25, .25, .5, .5, 8, 3, '#c29060'); B(.25, .25, .5, .08, 11, 12, '#a9764a') },
  karung: B => { B(.2, .2, .6, .6, 0, 13, '#c9a66b'); B(.35, .35, .3, .3, 13, 4, WOOD); B(.3, .8, .4, .02, 4, 5, '#8a6a3a') },
  tepung: B => { B(.15, .15, .7, .7, 0, 11, '#efe6d2'); B(.25, .25, .5, .5, 11, 5, '#ffffff'); B(.3, .85, .4, .02, 3, 4, '#c4453c') },
  tong: B => { B(.2, .2, .6, .6, 0, 18, '#a9764a'); for (const z of [3, 13]) B(.19, .19, .62, .62, z, 2, '#4a4652'); B(.28, .28, .44, .44, 18, 1, '#62a6de') },
  oven: B => { B(0, 0, 1, 1, 0, 26, '#b5563c'); for (const z of [8, 17]) B(0, 1, 1, .02, z, 1, '#8a3a2a'); B(.2, 1, .6, .05, 6, 12, O); B(.3, 1.05, .4, .02, 7, 6, '#ff9a2f'); B(.3, .3, .3, .3, 26, 22, '#8b8680') },
  tungku: B => { B(0, 0, 1, 1, 0, 20, '#6f6a66'); B(.2, 1, .6, .04, 5, 9, '#ff7a1f'); B(.35, 1.02, .3, .02, 6, 5, '#ffd23f'); B(.2, .2, .6, .6, 20, 3, '#ff7a1f'); B(.35, .35, .3, .3, 23, 5, '#ffd23f') },
  landasan: B => { B(.25, .25, .5, .5, 0, 9, WOOD); B(.35, .35, .3, .3, 9, 4, '#4a4652'); B(.05, .28, .9, .44, 13, 6, '#8a869a') },
  lemari: B => { B(0, 0, 1, .8, 0, 36, '#a9764a'); B(.49, .8, .02, .03, 3, 30, O); for (const u of [.38, .56]) B(u, .8, .08, .04, 17, 4, '#ffd23f') },
  perapian: B => { B(0, 0, 1, .7, 0, 30, '#a8a39b'); B(-.05, 0, 1.1, .8, 30, 4, WOOD); B(.18, .7, .64, .05, 2, 17, O); B(.28, .73, .44, .04, 3, 8, '#ff7a1f'); B(.38, .75, .22, .03, 4, 6, '#ffd23f'); B(.3, .75, .4, .1, 1, 3, '#6f4528'); B(.3, .2, .3, .3, 34, 22, '#8b8680') },
  kompor: B => { B(0, 0, 1, .9, 0, 17, '#dfe3e8'); B(.1, .9, .8, .03, 2, 10, '#555a6a'); for (const u of [.12, .55]) B(u, .2, .33, .33, 17, 1, O); B(.55, .2, .33, .33, 18, 7, '#c4453c') },
  wastafel: B => { B(0, 0, 1, .9, 0, 17, '#c29060'); B(.15, .2, .7, .55, 17, 1, '#62a6de'); B(.45, .05, .1, .1, 17, 10, '#8b8680'); B(.45, .15, .1, .2, 25, 2, '#8b8680') },
  sofa: B => { B(.05, .1, .9, .8, 0, 9, '#3f7a6a'); B(.05, .1, .9, .2, 9, 11, '#4f9a86'); B(.05, .3, .12, .6, 9, 5, '#4f9a86'); B(.35, .35, .35, .15, 9, 7, '#ffd23f') },
  bak: B => { B(.05, .05, .9, .9, 0, 13, '#f4f6f8'); B(.15, .15, .7, .7, 13, 1, '#7fc4e4'); for (const [u, v] of [[.25, .3], [.5, .5], [.65, .25]]) B(u, v, .15, .15, 14, 3, '#ffffff') },
  piano: B => { B(0, 0, 1, .7, 0, 28, '#2b2030'); B(.05, .7, .9, .25, 13, 3, '#4a3550'); for (let i = 0; i < 6; i++) B(.08 + i * .14, .75, .11, .18, 16, 1, i % 3 === 1 ? '#555555' : '#ffffff') },
  lilin: B => { B(.3, .3, .4, .4, 0, 14, WOOD); B(.43, .43, .14, .14, 14, 9, '#fff3d6'); B(.46, .46, .08, .08, 23, 5, '#ffb52f') },
  jemur: (B, s) => { for (const u of [.05, .87]) B(u, .4, .08, .08, 0, 34, '#8b8680'); B(0, .42, 1, .05, 33, 2, '#8b8680'); for (let i = 0; i < 3; i++) B(.12 + i * .27, .4, .22, .14, 10 + (i + s) % 2 * 5, 22 - (i + s) % 2 * 5, C[(i + s) % C.length]) },
  tumpukan: (B, s) => { for (let i = 0; i < 7; i++) B(.2 + rnd(i, s) * .2, .2 + rnd(s, i) * .2, .5, .4, i * 3, 3, ['#8a2f3f', '#2f5a7a', '#3f6b3a', '#d8c8a0'][i % 4]) },
  globe: B => { B(.3, .3, .4, .4, 0, 12, WOOD); B(.25, .25, .5, .5, 12, 10, '#3d87c9'); B(.3, .5, .2, .26, 17, 5, '#5ec25a') },
  kanvas: B => { B(.2, .45, .08, .08, 0, 26, WOOD); B(.72, .45, .08, .08, 0, 26, WOOD); B(.12, .5, .76, .06, 12, 20, '#fffaf0'); B(.2, .56, .6, .02, 14, 7, '#3d87c9'); B(.2, .56, .6, .02, 21, 5, '#5ec25a'); B(.55, .57, .15, .02, 26, 4, '#ffd23f') },
  peti: B => { B(.1, .1, .8, .8, 0, 15, '#c29060'); B(.1, .9, .8, .02, 6, 3, WOOD); B(.45, .9, .1, .03, 0, 15, WOOD) },
  sarang: B => { B(0, 0, 1, .8, 0, 10, WOOD); B(.1, .1, .8, .6, 10, 3, '#e0b44a'); for (const u of [.25, .55]) B(u, .3, .2, .2, 13, 4, '#fffaf0') },
  jerami: B => { B(.08, .08, .84, .84, 0, 14, '#dcae3c'); for (const u of [.25, .65]) B(u, .08, .07, .86, 0, 15, '#8a5a36'); B(.2, .2, .5, .5, 14, 4, '#f0c95a') },
  palung: B => { B(0, .2, 1, .6, 0, 9, WOOD); B(.06, .28, .88, .44, 9, 2, '#e0b44a') },
  pagar: B => { for (const u of [.05, .85]) B(u, .45, .1, .1, 0, 20, WOOD); for (const z of [8, 16]) B(0, .46, 1, .08, z, 3, '#c29060') },
  susu: B => { B(.28, .28, .44, .44, 0, 17, '#c8ced6'); B(.35, .35, .3, .3, 17, 4, '#aab0ba'); B(.33, .72, .34, .02, 6, 5, '#62a6de') },
}
const spr = (type, seed) => canvas(40, 90, (g) => THINGS[type]((u, v, du, dv, z, h, c) => box(g, 20, 66, u, v, du, dv, z, h, c), seed))
const row = (t, xs, y) => xs.map(x => [t, x, y])
const bed = (x, y) => [['kasurA', x, y], ['kasurB', x, y + 1]]
export function makeCave(level) {
  const w = 14, h = 12, ores = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = rnd(x, y, level * 13), edge = x > w - 4 || y > h - 4
    if ((x < 2 && y < 2) || (x >= 3 && x <= 7 && y >= h - 4) || (edge && r > .08)) continue
    if (r < .2) ores.push({ x, y, type: r < .012 + level * .006 ? 'kristal' : r < .045 + level * .008 ? 'ore' : 'rock' })
  }
  return { nama: `Tambang Bawah Tanah · Lantai ${level}`, floor: ['#6b625c', '#5f5a66', '#5a4a48'][level % 3], wall: ['#4a4240', '#3f3a4c', '#452f2f'][level % 3], w, h, cave: level, ores, items: [] }
}
// deco: [jenis, dinding 'L' atau 'R', posisi]
export const ROOMS = {
  rumah1: { nama: 'Rumahmu', w: 8, h: 7, floor: '#b98552', pat: 'papan', wall: '#e8cf9a', curtain: '#c4453c', rug: '#c4453c', bed: [1, 1], items: [...bed(1, 1), ['lemari', 3, 0], ['meja', 5, 3], ['kursi', 4, 3], ['tanaman', 7, 0], ['peti', 0, 5]], deco: [['jam', 'R', 5]] },
  rumah2: { nama: 'Rumahmu', w: 11, h: 9, floor: '#c29060', pat: 'papan', wall: '#f0dcae', curtain: '#3b73b5', rug: '#3b73b5', bed: [1, 1], stove: [8, 0], items: [...bed(1, 1), ['lemari', 3, 0], ['perapian', 5, 0], ['kompor', 8, 0], ['wastafel', 9, 0], ['rak', 10, 0], ['meja', 7, 4], ['meja', 8, 4], ['kursi', 6, 4], ['kursi', 9, 4], ['sofa', 3, 3], ['tanaman', 0, 6], ['peti', 10, 7]], deco: [['lukisan', 'R', 2.2], ['jam', 'R', 6.7]] },
  rumah3: { nama: 'Rumahmu', w: 13, h: 10, floor: '#a9764a', pat: 'kotak', wall: '#f4ead0', curtain: '#8a3352', rug: '#8a3352', bed: [1, 1], stove: [10, 0], bath: [11, 6], items: [...bed(1, 1), ...bed(2, 1), ['lemari', 4, 0], ['buku', 5, 0], ['perapian', 7, 0], ['kompor', 10, 0], ['wastafel', 11, 0], ['rak', 12, 0], ['sofa', 6, 3], ['sofa', 7, 3], ['meja', 9, 4], ['meja', 10, 4], ['kursi', 8, 4], ['kursi', 11, 4], ['piano', 0, 6], ['bak', 11, 6], ['tirai', 10, 6], ['tanaman', 12, 9], ['tanaman', 0, 9], ['globe', 3, 6]], deco: [['lukisan', 'R', 3.2], ['lukisan', 'R', 9], ['jam', 'R', 6.3]] },
  toko: { nama: 'Toko Bu Ratih', npc: 'ratih', at: [4, 1], w: 11, h: 8, floor: '#c49a6c', pat: 'papan', wall: '#f0dcae', curtain: '#d8483c', items: [...row('rak', [0, 1, 2, 7, 8, 9, 10], 0), ...row('konter', [2, 3, 4, 5, 6], 2), ['karung', 0, 3], ['karung', 0, 4], ['peti', 0, 6], ['tong', 10, 3], ['tong', 10, 4], ['peti', 8, 4], ['peti', 8, 5], ['karung', 10, 7]], deco: [['menu', 'R', 3.5], ['lukisan', 'R', 5.5]] },
  klinik: { nama: 'Klinik', npc: 'lestari', at: [6, 1], w: 10, h: 8, floor: '#d4e6e0', pat: 'ubin', wall: '#eaf6f2', curtain: '#4fa89a', items: [['rak_obat', 4, 0], ['rak_obat', 5, 0], ['lemari', 8, 0], ['ranjang_pasien', 1, 1], ['ranjang_pasien', 1, 4], ['tirai', 2, 1], ['tirai', 2, 4], ['meja', 6, 2], ['kursi', 6, 3], ['kursi', 9, 3], ['kursi', 9, 4], ['kursi', 9, 5], ['tanaman', 9, 0]], deco: [['palang', 'R', 6.5], ['jam', 'R', 2.5]] },
  sekolah: { nama: 'Sekolah', npc: 'ayu', at: [4, 1], w: 11, h: 9, floor: '#b08a62', pat: 'papan', wall: '#f3e2b8', curtain: '#2f6f7f', items: [['meja', 5, 1], ['globe', 8, 1], ...[1, 3, 6, 8].flatMap(x => [['bangku_sekolah', x, 4], ['kursi', x, 5], ['bangku_sekolah', x, 6], ['kursi', x, 7]]), ['buku', 0, 0], ['buku', 1, 0], ['buku', 10, 0]], deco: [['papan_tulis', 'R', 3.2], ['peta', 'R', 7.4], ['jam', 'R', 2.3]] },
  pandai: { nama: 'Bengkel Pandai Besi', npc: 'joko', at: [4, 2], w: 10, h: 8, floor: '#8b8680', pat: 'batu', wall: '#8f8478', curtain: '#4a4652', items: [['tungku', 1, 0], ['tungku', 2, 0], ['tong', 3, 0], ['landasan', 3, 2], ['landasan', 6, 3], ['meja', 8, 2], ['meja', 8, 3], ['karung', 9, 6], ['peti', 0, 5], ['peti', 0, 6], ['tong', 9, 0], ['rak', 8, 0]], deco: [['alat', 'R', 4.5], ['alat', 'L', 3]] },
  roti: { nama: 'Toko Roti', npc: 'rani', at: [4, 1], w: 10, h: 8, floor: '#d3ad7c', pat: 'kotak', wall: '#f7dfae', curtain: '#e8943f', items: [['oven', 0, 0], ['oven', 1, 0], ['tepung', 2, 0], ['rak', 8, 0], ['rak', 9, 0], ...row('etalase', [2, 3, 4, 5, 6], 2), ['tepung', 0, 2], ['tepung', 0, 3], ['meja', 1, 5], ['kursi', 2, 5], ['meja', 8, 5], ['kursi', 7, 5], ['tanaman', 9, 3]], deco: [['menu', 'R', 5], ['jam', 'R', 3.2]] },
  balai: { nama: 'Balai Desa', w: 11, h: 10, floor: '#a9764a', pat: 'kotak', wall: '#f4ead0', curtain: '#9a3352', banner: true, rug: '#9a3352', items: [['konter', 4, 1], ['konter', 5, 1], ['konter', 6, 1], ['tanaman', 0, 0], ['tanaman', 10, 0], ['buku', 1, 0], ['buku', 9, 0], ['piano', 0, 3], ...[2, 3, 7, 8].flatMap(x => [['kursi', x, 4], ['kursi', x, 6], ['kursi', x, 8]])], deco: [['peta', 'R', 4.6], ['jam', 'L', 6]] },
  h1: { nama: 'Rumah Pak Wiryo', w: 10, h: 8, floor: '#8a6a9a', pat: 'kotak', wall: '#e8dcc0', curtain: '#74529b', rug: '#c9a66b', items: [...bed(8, 1), ['buku', 1, 0], ['buku', 2, 0], ['meja', 3, 3], ['meja', 4, 3], ['kursi', 2, 3], ['kursi', 5, 3], ['perapian', 5, 0], ['lemari', 7, 0], ['sofa', 1, 5], ['tanaman', 0, 7], ['globe', 9, 6]], deco: [['lukisan', 'R', 3.3], ['jam', 'L', 3]] },
  h2: { nama: 'Rumah Mbah Darmo', w: 9, h: 8, floor: '#c2a060', pat: 'tikar', wall: '#b98a5c', curtain: '#8a6a2a', items: [['buku', 0, 0], ['buku', 1, 0], ['buku', 2, 0], ['tumpukan', 3, 0], ['perapian', 5, 0], ...bed(7, 1), ['meja', 3, 4], ['lilin', 4, 4], ['tumpukan', 2, 4], ['tumpukan', 0, 3], ['tong', 8, 6], ['karung', 0, 6], ['tumpukan', 8, 4]], deco: [['herbal', 'R', 3.8], ['lukisan', 'L', 3]] },
  h3: { nama: 'Rumah Dimas', w: 9, h: 8, floor: '#8fa0a8', pat: 'papan', wall: '#cfe0e4', curtain: '#c9772f', rug: '#2f6f9f', items: [...bed(1, 1), ['kompor', 5, 0], ['wastafel', 6, 0], ['meja', 5, 3], ['kursi', 4, 3], ['tong', 8, 0], ['tong', 8, 1], ['peti', 8, 2], ['karung', 0, 6], ['peti', 1, 6]], deco: [['jala', 'R', 2.5], ['ikan', 'R', 7], ['jala', 'L', 3.5]] },
  butik: { nama: 'Butik Sinta', npc: 'sinta', at: [4, 1], w: 10, h: 8, floor: '#d8a0b8', pat: 'kotak', wall: '#fbe4ee', curtain: '#b0467e', rug: '#b0467e', items: [['jemur', 0, 0], ['jemur', 1, 0], ['jemur', 2, 0], ['jemur', 7, 0], ['jemur', 8, 0], ['lemari', 9, 0], ...row('konter', [3, 4, 5], 2), ['jemur', 0, 3], ['jemur', 0, 5], ['tirai', 9, 3], ['sofa', 8, 6], ['tanaman', 0, 7]], deco: [['lukisan', 'R', 3.5], ['jam', 'R', 6]] },
  warung: { nama: 'Warung Bu Tini', npc: 'tini', at: [4, 1], w: 10, h: 8, floor: '#b08a62', pat: 'papan', wall: '#f0dcae', curtain: '#3f7a45', items: [['kompor', 1, 0], ['wastafel', 2, 0], ['tungku', 0, 0], ['rak', 8, 0], ['rak', 9, 0], ...row('konter', [1, 2, 3, 4, 5, 6], 2), ...[1, 7].flatMap(x => [['meja', x, 4], ['kursi', x - 1, 4], ['kursi', x + 1, 4], ['meja', x, 6], ['kursi', x - 1, 6], ['kursi', x + 1, 6]]), ['tong', 9, 2]], deco: [['menu', 'R', 3.5], ['menu', 'R', 5.5], ['jam', 'R', 7]] },
  kandang_ayam: { nama: 'Kandang Ayam', w: 9, h: 8, floor: '#c9a45a', pat: 'jerami', wall: '#b5654a', curtain: '#f4ead0', trough: [4, 3], animal: 'ayam', items: [...row('sarang', [0, 1, 2, 3, 4, 5], 0), ['palung', 3, 3], ['palung', 4, 3], ['palung', 5, 3], ['jerami', 8, 0], ['jerami', 8, 1], ['jerami', 0, 6], ['karung', 8, 6]], deco: [['alat', 'R', 7]] },
  kandang_sapi: { nama: 'Kandang Sapi', w: 12, h: 10, floor: '#a98a50', pat: 'jerami', wall: '#9a4a3a', curtain: '#f4ead0', trough: [5, 2], animal: 'sapi', items: [...[3, 6, 9].flatMap(x => [['pagar', x, 0], ['pagar', x, 1]]), ...row('palung', [1, 2, 4, 5, 7, 8], 2), ['jerami', 11, 0], ['jerami', 11, 1], ['jerami', 11, 2], ['jerami', 10, 0], ['susu', 0, 7], ['susu', 0, 8], ['susu', 1, 8], ['tong', 11, 7]], deco: [['alat', 'L', 4], ['tanduk', 'R', 10.6]] },
}
const floorTile = (g, r, P, x, y) => {
  const q = (col, a, b, c = 1, d = 1) => poly(g, col, [P(a, b), P(a + c, b), P(a + c, b + d), P(a, b + d)])
  const f = r.floor
  if (r.pat === 'papan') { for (let i = 0; i < 3; i++) { q(shade(f, [1, .93, 1.06][(x + i + y * 2) % 3]), x, y + i / 3, 1, 1 / 3); q(shade(f, .72), x, y + i / 3, 1, .04) } q(shade(f, .72), x + ((y * 3) % 5) / 5, y, .04, 1) }
  else if (r.pat === 'kotak') { q(shade(f, (x + y) % 2 ? 1.08 : .86), x, y); q(shade(f, (x + y) % 2 ? .96 : 1), x + .2, y + .2, .6, .6) }
  else if (r.pat === 'ubin') { q(shade(f, .84), x, y); q(shade(f, (x + y) % 2 ? 1.04 : .98), x + .05, y + .05, .9, .9); q('#ffffff', x + .15, y + .15, .2, .08) }
  else if (r.pat === 'batu') { q(shade(f, .66), x, y); q(shade(f, .9 + rnd(x, y) * .25), x + .08, y + .08, .84, .4); q(shade(f, .9 + rnd(y, x) * .25), x + .08, y + .54, .84, .4) }
  else if (r.pat === 'tikar') { q(shade(f, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 1 : .92), x, y); for (let i = 1; i < 5; i++) q(shade(f, .8), (x + y) % 2 ? x + i / 5 : x, (x + y) % 2 ? y : y + i / 5, (x + y) % 2 ? .04 : 1, (x + y) % 2 ? 1 : .04) }
  else { q(f, x, y); for (let i = 0; i < 9; i++) { const [a, b] = P(x + rnd(x * 9 + i, y), y + rnd(y * 7 + i, x)); g.fillStyle = i % 2 ? '#f0d478' : '#8a6a30'; g.fillRect(a | 0, b | 0, 4, 1) } }
}
export function drawRoom(r) {
  const W = r.w || RW, D = r.h || RH, H = 56, ox = D * 16, oy = H
  const bg = canvas((W + D) * 16, (W + D) * 8 + H + 2, (g) => {
    const P = (u, v, z = 0) => [ox + (u - v) * 16, oy + (u + v) * 8 - z]
    const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) }
    const line = (c, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let i = 0; i <= n; i++) px(c, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) }
    // q(dinding, u, z, lebar, tinggi, warna)
    const q = (s, u, z, uw, zh, c) => { const A = (a, b) => s === 'R' ? P(a, 0, b) : P(0, a, b); poly(g, c, [A(u, z), A(u + uw, z), A(u + uw, z + zh), A(u, z + zh)]) }
    poly(g, r.wall, [P(0, D), P(0, 0), P(0, 0, H), P(0, D, H)])
    poly(g, shade(r.wall, .82), [P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H)])
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) r.cave ? poly(g, shade(r.floor, (x + y) % 2 ? 1 : .92), [P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)]) : floorTile(g, r, P, x, y)
    if (r.cave) {
      for (let i = 0; i < 220; i++) { const [a, b] = P(rnd(i, r.cave) * W, rnd(r.cave, i) * D); px(i % 2 ? '#ffffff18' : '#00000030', a, b, 4, 2) }
      for (let i = 0; i < 90; i++) { const left = i % 2, t = rnd(i, 4) * (left ? D : W), [a, b] = left ? P(0, t, rnd(4, i) * H) : P(t, 0, rnd(4, i) * H); px(i % 3 ? '#00000040' : '#ffffff20', a, b, 7, 3) }
      poly(g, '#c9a66b', [P(4, D - .9), P(6, D - .9), P(6, D), P(4, D)]); return
    }
    for (const [s, len] of [['L', D], ['R', W]]) {
      const f = s === 'L' ? 1 : .82
      if (r.pat === 'jerami') for (let u = 0; u < len; u += .5) q(s, u, 0, .04, H, shade(r.wall, f * .7))
      else { for (let u = .25; u < len; u += .5) q(s, u, 18, .12, H - 22, shade(r.wall, f * .95)); q(s, 0, 0, len, 16, shade(r.wall, f * .8)); for (let u = .5; u < len; u += .7) q(s, u, 2, .05, 12, shade(r.wall, f * .65)) }
      q(s, 0, 16, len, 2, '#6f4528'); q(s, 0, H - 4, len, 4, '#6f4528'); q(s, 0, 0, len, 3, '#6f4528')
    }
    for (let v = 1.4; v + 1.4 < D; v += 3) { q('L', v - .1, 20, 1.6, 28, '#6f4528'); q('L', v, 22, 1.4, 24, '#8fd0ee'); q('L', v + .1, 34, .5, 10, '#d8f2fc'); q('L', v + .68, 22, .06, 24, '#6f4528'); q('L', v, 33, 1.4, 1, '#6f4528'); if (r.curtain) { q('L', v - .2, 26, .35, 22, r.curtain); q('L', v + 1.25, 26, .35, 22, r.curtain); q('L', v - .2, 46, 1.8, 4, shade(r.curtain, .8)) } }
    for (const [t, s, u] of r.deco || []) {
      const at = (du, z) => s === 'R' ? P(u + du, 0, z) : P(0, u + du, z)
      if (t === 'jam') { const [x, y] = at(.5, 38); jamDinding(g, x, y, s === 'R' ? 1 : -1) }
      if (t === 'lukisan') { q(s, u, 26, 1.2, 18, '#c9a14a'); q(s, u + .1, 28, 1, 14, '#8fd0ee'); q(s, u + .1, 28, 1, 6, '#5ec25a'); q(s, u + .7, 37, .2, 4, '#ffd23f') }
      if (t === 'peta') { q(s, u, 24, 1.8, 22, '#8a5a36'); q(s, u + .1, 26, 1.6, 18, '#ead79e'); q(s, u + .35, 30, .6, 10, '#5ec25a'); q(s, u + 1.1, 28, .4, 7, '#5ec25a'); q(s, u + .9, 34, .3, 4, '#c4453c') }
      if (t === 'papan_tulis') { q(s, u, 20, 3.4, 28, '#8a5a36'); q(s, u + .1, 23, 3.2, 23, '#2f5236'); for (const [a, z, l] of [[.3, 40, 1.2], [.3, 35, 1.8], [.3, 30, .9], [2.2, 38, .8]]) q(s, u + a, z, l, 1, '#e8f4e8'); q(s, u + 2.4, 27, .5, 7, '#ffd23f') }
      if (t === 'menu') { q(s, u, 24, 1.6, 22, '#8a5a36'); q(s, u + .1, 26, 1.4, 18, '#3a2a22'); for (const z of [39, 34, 29]) { q(s, u + .25, z, .8, 2, '#fff3d6'); q(s, u + 1.15, z, .2, 2, '#ffd23f') } }
      if (t === 'palang') { q(s, u, 24, 1.3, 22, '#ffffff'); q(s, u + .5, 27, .3, 16, '#e8434f'); q(s, u + .2, 32, .9, 6, '#e8434f') }
      if (t === 'alat') { q(s, u - .2, 40, 2, 3, '#6f4528'); [.1, .5, .9, 1.4].forEach((a, i) => { q(s, u + a, 24, .08, 17, '#c29060'); q(s, u + a - .1, i % 2 ? 22 : 34, .3, 6, '#6a6678') }) }
      if (t === 'herbal') { q(s, u, 44, 2, 2, '#6f4528'); for (let i = 0; i < 6; i++) { q(s, u + i * .33, 34 - (i % 2) * 4, .2, 10 + (i % 2) * 4, ['#4f8a44', '#8a9a3a', '#b5763a'][i % 3]) } }
      if (t === 'jala') { for (let i = 0; i <= 6; i++) { line('#5a5448', at(i * .25, 44), at(i * .2 + .15, 22)); line('#5a5448', at(0, 44 - i * 4), at(1.5, 44 - i * 4)) } q(s, u + .4, 30, .25, 6, '#e8434f') }
      if (t === 'ikan') { q(s, u - .2, 26, 1.4, 16, '#a9764a'); q(s, u, 31, .8, 6, '#62a6de'); q(s, u + .75, 29, .25, 10, '#3d87c9'); const [x, y] = at(.2, 35); px(O, x, y, 2, 2) }
      if (t === 'tanduk') { const [x, y] = at(.4, 40); px('#f4ead0', x - 9, y - 6, 3, 7); px('#f4ead0', x + 7, y - 6, 3, 7); px('#8a5a36', x - 6, y - 2, 13, 10); px(O, x - 3, y, 2, 2); px(O, x + 2, y, 2, 2) }
    }
    if (r.banner) for (const u of [2, 8]) { q('R', u, 16, 1.2, 34, '#c4453c'); q('R', u + .35, 32, .5, 10, '#ffd23f') }
    if (r.rug) { const cx = W / 2, cy = D / 2 + .6; for (const [m, c] of [[0, r.rug], [.3, '#e8c078'], [.55, shade(r.rug, 1.25)], [1, '#f4e0b0']]) poly(g, c, [P(cx - 2 + m, cy - 1.6 + m), P(cx + 2 - m, cy - 1.6 + m), P(cx + 2 - m, cy + 1.6 - m), P(cx - 2 + m, cy + 1.6 - m)]) }
    poly(g, '#4a7a55', [P(4.05, D - .75), P(4.95, D - .75), P(4.95, D), P(4.05, D)])
    poly(g, '#8ac08a', [P(4.2, D - .6), P(4.8, D - .6), P(4.8, D - .15), P(4.2, D - .15)])
    line(O, P(0, 0), P(0, 0, H)); line(O, P(0, 0, H), P(W, 0, H)); line(O, P(0, 0, H), P(0, D, H))
  })
  // dinding depan rendah: hanya terbuka di pintu
  const seg = (side, door) => canvas(20, 40, (g) => {
    const P = (a, z) => side === 'x' ? [2 + a * 16, 24 + a * 8 - z] : [18 - a * 16, 24 + a * 8 - z]
    const c = r.wall
    if (door) { for (const a of [-.05, .93]) { poly(g, '#6f4528', [P(a, 0), P(a + .12, 0), P(a + .12, 22), P(a, 22)]) } return }
    poly(g, shade(c, side === 'x' ? .72 : .62), [P(0, 0), P(1, 0), P(1, 11), P(0, 11)])
    poly(g, '#6f4528', [P(0, 11), P(1, 11), P(1, 14), P(0, 14)]); poly(g, '#a9764a', [P(0, 13), P(1, 13), P(1, 14), P(0, 14)])
    poly(g, shade(c, .5), [P(.5, 0), P(.54, 0), P(.54, 11), P(.5, 11)])
  })
  const front = []
  const gap = r.cave ? [4, 5] : [4]
  for (let x = 0; x < W; x++) front.push({ c: seg('x', gap.includes(x)), x: x + .5, y: D })
  for (let y = 0; y < D; y++) front.push({ c: seg('y'), x: W, y: y + .5 })
  return { bg, front, doorX: r.cave ? 5 : 4.5, items: r.items.map(([t, x, y], i) => ({ c: spr(t, i), x, y, t })) }
}
