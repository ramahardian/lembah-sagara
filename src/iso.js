// Grafis isometrik. Logika game tetap di koordinat petak, di sini hanya diproyeksikan.
import { canvas, rnd, T } from './art'
export const iso = (px, py) => [px - py, (px + py) / 2]
const O = '#2b2030'
// isi poligon per baris supaya tepinya tetap tajam
export function poly(g, col, pts) {
  g.fillStyle = col
  const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys))
  for (let y = y0; y < y1; y++) {
    const xs = []
    pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; const m = y + .5; if ((ay <= m && by > m) || (by <= m && ay > m)) xs.push(ax + (m - ay) / (by - ay) * (bx - ax)) })
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1)
  }
}
const COL = {
  grass: ['#66b04c', '#7cc45c', '#549a41'], path: ['#cfae72', '#ddc089', '#b7955c'], sand: ['#ead79e', '#f5e6b4', '#d6c184'],
  water: ['#3d87c9', '#62a6de', '#3474b0'], plaza: ['#bdb7ae', '#d3cec6', '#98928a'], field: ['#5aa646', '#6dbb55', '#4a9039'], dock: ['#a9764a', '#c29060', '#7a502f'], rock: ['#928d86', '#a8a39b', '#79746e'], soil: ['#8f5e39', '#a26f46', '#70472a'], wet: ['#5e3d29', '#6e4b34', '#48301f'],
}
export function diamond(type, seed) {
  return canvas(32, 16, (g, r) => {
    const [a, b, c] = COL[type]
    const inside = (x, y) => Math.abs(x + .5 - 16) / 16 + Math.abs(y + .5 - 8) / 8 <= 1.04
    for (let y = 0; y < 16; y++) { const half = y < 8 ? (y + 1) * 2 : (16 - y) * 2; r(a, 16 - half, y, half * 2, 1) }
    for (let i = 0; i < 22; i++) {
      const x = Math.floor(rnd(seed, i, 1) * 31), y = Math.floor(rnd(i, seed, 2) * 15)
      if (inside(x, y) && inside(x + 1, y)) r(i % 2 ? b : c, x, y, type === 'water' ? 3 : type === 'grass' ? 1 : 2, type === 'grass' ? 2 : 1)
    }
    if (type === 'path') for (let i = 0; i < 9; i++) { const x = 3 + Math.floor(rnd(i, seed, 5) * 23), y = 2 + Math.floor(rnd(seed, i, 6) * 10); if (inside(x, y) && inside(x + 4, y + 2)) { r('#9c8a6c', x, y + 1, 5, 2); r('#e6d3ac', x + 1, y, 3, 2) } }
    if (type === 'plaza') for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) if (inside(x, y) && (Math.abs(((x + 2 * y) % 16) - 8) < 1 || Math.abs(((x - 2 * y + 64) % 16) - 8) < 1)) r(c, x, y)
    if (type === 'dock') for (let o = -12; o <= 12; o += 6) for (let i = 0; i < 16; i++) { const x = 16 + o - 8 + i, y = 8 + Math.floor((i - 8) / 2) - o / 4; if (inside(x, y)) r(c, x, Math.round(y)) }
    if (type === 'grass') for (let i = 0; i < 4; i++) { const x = 6 + Math.floor(rnd(seed, i, 8) * 18), y = 4 + Math.floor(rnd(i, seed, 9) * 7); r(c, x, y + 1); r(b, x + 1, y); r(c, x + 2, y + 1) }
    if (type === 'soil' || type === 'wet') for (const o of [-4, 0, 4]) for (let i = 0; i < 18; i++) { const x = 7 + i + o, y = 3 + (i >> 1) - o / 2; if (inside(x, y)) r(c, x, Math.round(y)) }
  })
}
// Tanah digambar per bongkah N x N petak supaya peta besar tetap ringan.
export const CHUNK = 32
let vars = null
export function groundChunk(tiles, W, H, cx, cy) {
  if (!vars) { vars = {}; for (const k in COL) vars[k] = [0, 1, 2, 3, 4, 5].map(i => diamond(k, i + k.length * 7)) }
  const N = CHUNK, ox = (cx - cy - 1) * N * 16, oy = (cx + cy) * N * 8
  const c = canvas(N * 32, N * 16, (g) => {
    for (let y = cy * N; y < Math.min(H, (cy + 1) * N); y++) for (let x = cx * N; x < Math.min(W, (cx + 1) * N); x++) {
      const t = tiles[y][x], base = t === 'soil' || t === 'wet' ? 'grass' : t
      const sx = (x - y) * 16 - 16 - ox, sy = (x + y) * 8 - oy
      g.drawImage(vars[base][Math.floor(rnd(x, y) * 6)], sx, sy)
      if (t === 'water') { // buih di tepi
        if (tiles[y - 1]?.[x] && tiles[y - 1][x] !== 'water') poly(g, '#cfeaf7', [[sx + 16, sy], [sx + 32, sy + 8], [sx + 30, sy + 9], [sx + 14, sy + 1]])
        if (tiles[y][x - 1] && tiles[y][x - 1] !== 'water') poly(g, '#cfeaf7', [[sx + 16, sy], [sx, sy + 8], [sx + 2, sy + 9], [sx + 18, sy + 1]])
      }
      if (t === 'path' || t === 'plaza') { // tepi berbatu dan rumput menjorok
        for (const [ax, ay, a, b] of [[0, -1, [16, 0], [32, 8]], [1, 0, [32, 8], [16, 16]], [0, 1, [16, 16], [0, 8]], [-1, 0, [0, 8], [16, 0]]]) {
          if (tiles[y + ay]?.[x + ax] !== 'grass') continue
          for (let i = 0; i <= 6; i++) { const px = Math.round(sx + a[0] + (b[0] - a[0]) * i / 6), py = Math.round(sy + a[1] + (b[1] - a[1]) * i / 6); g.fillStyle = '#8f836f'; g.fillRect(px - 2, py - 1, 4, 3); g.fillStyle = '#d8ceb8'; g.fillRect(px - 1, py - 1, 2, 1); if (i % 2) { g.fillStyle = '#549a41'; g.fillRect(px, py - 3, 1, 3); g.fillRect(px + 2, py - 2, 1, 2) } }
        }
      }
      if (t === 'field') { const line = (col, a, b) => poly(g, col, [[sx + a[0], sy + a[1]], [sx + b[0], sy + b[1]], [sx + b[0], sy + b[1] + 2], [sx + a[0], sy + a[1] + 2]])
        if (x % 4 < 2) poly(g, '#ffffff14', [[sx + 16, sy], [sx + 32, sy + 8], [sx + 16, sy + 16], [sx, sy + 8]])
        if (tiles[y - 1][x] !== 'field') line('#fff', [16, 0], [32, 8]); if (tiles[y + 1][x] !== 'field') line('#fff', [0, 6], [16, 14]); if (tiles[y][x - 1] !== 'field') line('#fff', [0, 8], [16, 0]); if (tiles[y][x + 1] !== 'field') line('#fff', [16, 14], [32, 6]); if (x === 108) line('#fff', [16, 0], [32, 8]) }
      if (t === 'water' && rnd(x, y, 77) > .965 && y < 100) { g.fillStyle = '#2f7a46'; g.fillRect(sx + 11, sy + 6, 10, 4); g.fillRect(sx + 13, sy + 5, 6, 6); g.fillStyle = '#ff9ac0'; g.fillRect(sx + 15, sy + 5, 3, 3) }
      if (t === 'grass' && rnd(x, y, 99) > .9) { const c = ['#fff', '#ffd23f', '#ff7aa2', '#b9a2ff'][Math.floor(rnd(x, y, 7) * 4)]; g.fillStyle = c; g.fillRect(sx + 13, sy + 7, 3, 1); g.fillRect(sx + 14, sy + 6, 1, 3) }
    }
  })
  return { c, x: ox + N * 16, y: oy + N * 8 }
}
// Gambar datar dimiringkan per 2 piksel supaya menempel pada bidang isometrik.
// (x, y) = pojok kiri atas sebelum dimiringkan; arah 1 = turun ke kanan, -1 = naik ke kanan.
export function miring(g, x, y, w, h, arah, draw) {
  const c = canvas(w, h, draw)
  for (let i = 0; i < w; i += 2) { const n = Math.min(2, w - i); g.drawImage(c, i, 0, n, h, Math.round(x) + i, Math.round(y) + arah * Math.floor((i + 1 - w / 2) / 2), n, h) }
}
export const jamDinding = (g, x, y, arah) => miring(g, x - 8, y - 8, 16, 16, arah, (c, r) => {
  r(O, 3, 0, 10, 16); r(O, 0, 3, 16, 10); r(O, 1, 1, 14, 14); r('#c9a14a', 2, 2, 12, 12); r('#fffaf0', 3, 3, 10, 10)
  for (const [a, b] of [[7, 3], [7, 12], [3, 7], [12, 7]]) r('#8a5a36', a, b, 2, 1)
  r(O, 7, 5, 2, 4); r(O, 7, 7, 5, 2)
})
// huruf 3x5 untuk plang
const FONT = { A: '010101111101101', U: '101101101101111', G: '011100101101011', W: '101101111111101', M: '101111111101101', Y: '101101010010010', B: '110101110101110', D: '110101101101110', E: '111100110100111', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010' }
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('')
const STYLE = {
  rumah: { wall: '#e9cf98', roof: '#c4543c', tex: 'papan', tall: 36, peak: 28, chimney: 1, porch: '#c4543c', flowers: 1 },
  toko: { wall: '#f0dcae', roof: '#3b73b5', tex: 'papan', tall: 46, peak: 24, awning: ['#d8483c', '#fff3d6'], sign: 'TOKO', display: 1, flowers: 1 },
  klinik: { wall: '#f2f4f2', roof: '#4fa89a', tex: 'polos', tall: 44, peak: 22, sign: 'KLINIK', cross: 1, awning: ['#4fa89a', '#ffffff'] },
  pandai: { wall: '#9a948c', roof: '#4a4652', tex: 'batu', tall: 40, peak: 20, sign: 'PANDAI', chimney: 2, forge: 1 },
  roti: { wall: '#f3d9a4', roof: '#b5652f', tex: 'bata', tall: 44, peak: 26, sign: 'ROTI', chimney: 1, awning: ['#e8943f', '#fff3d6'], bread: 1, display: 1 },
  sekolah: { wall: '#c8694f', roof: '#2f6f7f', tex: 'bata', tall: 44, peak: 22, sign: 'SEKOLAH', tower: 'lonceng', flag: 1 },
  balai: { wall: '#f4ead0', roof: '#9a3352', tex: 'polos', tall: 48, peak: 28, sign: 'BALAI DESA', tower: 'jam', pillars: 1, bunting: 1 },
  h1: { wall: '#ddc9a6', roof: '#74529b', tex: 'rangka', tall: 50, peak: 26, chimney: 1, dormer: 1, flowers: 1, upper: 1 },
  rumah2: { wall: '#f0dcae', roof: '#b0453c', tex: 'papan', tall: 40, peak: 28, chimney: 1, porch: '#b0453c', flowers: 1, dormer: 1 },
  rumah3: { wall: '#f4ead0', roof: '#8a3352', tex: 'rangka', tall: 54, peak: 30, chimney: 1, porch: '#8a3352', flowers: 1, dormer: 1, upper: 1, bunting: 0 },
  butik: { wall: '#f6d5e4', roof: '#b0467e', tex: 'polos', tall: 46, peak: 26, sign: 'BUTIK', awning: ['#e8749a', '#fff3f8'], display: 1, flowers: 1 },
  warung: { wall: '#e8c98a', roof: '#3f7a45', tex: 'kayu', tall: 42, peak: 22, sign: 'WARUNG', awning: ['#3f9a55', '#fff3d6'], chimney: 1 },
  kandang_ayam: { wall: '#c8694f', roof: '#e0b44a', tex: 'papan', tall: 30, peak: 24, thatch: 1, sign: 'AYAM' },
  kandang_sapi: { wall: '#b0483a', roof: '#6a6678', tex: 'papan', tall: 44, peak: 34, sign: 'SAPI' },
  h2: { wall: '#b98a5c', roof: '#b99a45', tex: 'kayu', tall: 34, peak: 32, thatch: 1, vines: 1, round: 1 },
  h3: { wall: '#8fb0b8', roof: '#c9772f', tex: 'papan', tall: 36, peak: 24, net: 1, buoy: 1 },
}
export function isoHouse(h) {
  const st = STYLE[h.style || h.id] || STYLE.rumah, w = h.w, d = h.h - 1, { wall, roof, tall, peak } = st
  const M = 20, oy = tall + peak + 46, base = (w + d) * 8
  let smoke = null
  const cv = canvas((w + d) * 16 + M * 2, oy + base + 8, (g) => {
    const P = (u, v, z = 0) => [(u - v) * 16 + d * 16 + M, (u + v) * 8 + oy - z]
    const F = (col, pts) => poly(g, col, pts)
    const px = (col, x, y, rw = 1, rh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), rw, rh) }
    const line = (a, b, col = O) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let i = 0; i <= n; i++) px(col, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) }
    const edge = pts => pts.forEach((p, i) => line(p, pts[(i + 1) % pts.length]))
    const front = (u, z, uw, zh) => [P(u, d, z), P(u + uw, d, z), P(u + uw, d, z + zh), P(u, d, z + zh)]
    const side = (v, z, vw, zh) => [P(w, v, z), P(w, v + vw, z), P(w, v + vw, z + zh), P(w, v, z + zh)]
    const box = (u, v, du, dv, z, zh, col) => {
      F(shade(col, .9), [P(u, v + dv, z), P(u + du, v + dv, z), P(u + du, v + dv, z + zh), P(u, v + dv, z + zh)])
      F(shade(col, .68), [P(u + du, v + dv, z), P(u + du, v, z), P(u + du, v, z + zh), P(u + du, v + dv, z + zh)])
      F(shade(col, 1.12), [P(u, v, z + zh), P(u + du, v, z + zh), P(u + du, v + dv, z + zh), P(u, v + dv, z + zh)])
      for (const [a, b] of [[[u, v + dv], [u + du, v + dv]], [[u + du, v + dv], [u + du, v]]]) { line(P(...a, z), P(...b, z)); line(P(...a, z + zh), P(...b, z + zh)) }
      for (const c of [[u, v + dv], [u + du, v + dv], [u + du, v]]) line(P(...c, z), P(...c, z + zh))
    }
    // dinding dan teksturnya
    const gable = [P(w, d), P(w, 0), P(w, 0, tall), P(w, d / 2, tall + peak - 4), P(w, d, tall)]
    F(wall, front(0, 0, w, tall)); F(shade(wall, .74), gable)
    const faces = [[u => P(u, d), w, shade(wall, .82)], [u => P(w, d - u), d, shade(wall, .6)]]
    for (const [at, len, c] of faces) {
      const q = (u, z) => { const [x, y] = at(u); return [x, y - z] }
      if (st.tex === 'papan') for (let u = .45; u < len; u += .45) line(q(u, 0), q(u, tall), c)
      if (st.tex === 'kayu') for (let z = 6; z < tall; z += 6) { line(q(0, z), q(len, z), c); line(q(0, z + 1), q(len, z + 1), shade(wall, 1.12)) }
      if (st.tex === 'bata' || st.tex === 'batu') { const step = st.tex === 'batu' ? 9 : 6; for (let z = step, r = 0; z <= tall; z += step, r++) { line(q(0, z), q(len, z), c); for (let u = (r % 2) * .4 + .2; u < len; u += .8) line(q(u, z - step), q(u, z), c) } }
      if (st.tex === 'rangka') { const beam = '#6f4528'; for (const z of [1, tall / 2, tall - 2]) { line(q(0, z), q(len, z), beam); line(q(0, z + 1), q(len, z + 1), beam) } for (let u = 0; u <= len; u += len / 3) { line(q(u, 0), q(u, tall), beam) } line(q(0, tall / 2), q(len / 3, tall), beam); line(q(len, tall / 2), q(len * 2 / 3, tall), beam) }
      for (let z = 1; z < 6; z++) line(q(0, z), q(len, z), z === 5 ? O : '#8b8680') // fondasi batu
      for (let u = .3; u < len; u += .7) line(q(u, 1), q(u, 5), '#6c6660')
    }
    edge(front(0, 0, w, tall)); edge(gable)
    // jendela berbingkai
    const window_ = (make, at, z, ww, zh) => {
      F(O, make(at, z - 2, ww, zh + 4)); F('#fff3d6', make(at + .06, z - 1, ww - .12, zh + 2)); F('#7fc4e4', make(at + .16, z + 1, ww - .32, zh - 2))
      F('#bfe8f8', make(at + .22, z + zh / 2, ww * .28, zh / 2 - 3))
      const m = make(at + ww / 2, z, 0, zh); line(m[0], m[3], '#fff3d6'); const n = make(at + .12, z + zh / 2, ww - .24, 0); line(n[0], n[1], '#fff3d6')
      F('#6f4528', make(at - .08, z - 4, ww + .16, 3))
      if (st.flowers) for (let i = 0; i < 6; i++) { const [x, y] = make(at + ww * (i + .5) / 6, z - 2, 0, 0)[0]; px('#3f9a45', x - 1, y - 1, 3, 3); px(['#ff6f91', '#ffd23f', '#fff'][i % 3], x, y - 3, 2, 2) }
    }
    const zs = st.upper ? [10, 32] : [13]
    for (const z of zs) {
      if (!(st.display && z === 13)) { window_(front, .4, z, 1.25, 14); window_(front, w - 1.65, z, 1.25, 14) }
      window_(side, .5, z, 1.1, 14); window_(side, d - 1.6, z, 1.1, 14)
    }
    if (st.display) for (const u of [.25, w - 1.95]) { // etalase dagangan
      window_(front, u, 9, 1.7, 17)
      for (let i = 0; i < 5; i++) { const [x, y] = P(u + .3 + i * .28, d, 12); if (st.bread) { px(O, x - 3, y - 4, 7, 5); px('#e0a04c', x - 2, y - 3, 5, 3) } else { px(O, x - 2, y - 5, 5, 6); px(['#e8434f', '#ffd23f', '#5ec25a', '#b98cff', '#62a6de'][i], x - 1, y - 4, 3, 4) } }
    }
    // pintu
    const du = w / 2 - .7
    F(O, front(du - .12, 0, 1.64, 30)); F('#fff3d6', front(du - .04, 0, 1.48, 29)); F('#8a5a36', front(du + .08, 0, 1.24, 27))
    for (const u of [.4, .7, 1]) { const m = front(du + u, 0, 0, 27); line(m[0], m[3], '#6f4528') }
    if (h.id === 'toko' || h.id === 'klinik' || h.id === 'sekolah' || h.id === 'balai') { F('#9fd8ef', front(du + .25, 15, .9, 9)); const m = front(du + .7, 0, 0, 27); line(m[0], m[3], O) }
    { const [x, y] = P(du + 1.05, d, 12); px('#ffd23f', x, y, 2, 2) }
    if (st.round) { F(O, front(du + .25, 26, .9, 7)); F('#8a5a36', front(du + .35, 26, .7, 5)) }
    F('#b0aba3', [P(du - .1, d), P(du + 1.5, d), P(du + 1.5, d + .35), P(du - .1, d + .35)])
    if (st.pillars) for (const u of [.15, du - .55, du + 1.65, w - .5]) box(u, d, .35, .25, 0, tall - 4, '#fdfaf0')
    if (st.vines) for (let i = 0; i < 90; i++) { const u = (i % 2 ? .1 : w - .9) + rnd(i, 1) * .8, z = rnd(1, i) * tall, [x, y] = P(u, d, z); px(i % 3 ? '#3f9a45' : '#63bd57', x, y, 3, 2) }
    if (st.net) { for (let k = 0; k <= 8; k++) { line(P(w, .3 + k * .12 * d, tall - 8), P(w, .3 + k * .08 * d, 8), '#5a4a3a'); line(P(w, .3, tall - 8 - k * 2.6), P(w, .3 + d * .8, tall - 8 - k * 2.6), '#5a4a3a') } }
    if (st.buoy) for (const u of [.2, w - .25]) { const [x, y] = P(u, d, 26); px(O, x - 4, y - 4, 9, 9); px('#e8434f', x - 3, y - 3, 7, 7); px('#fff', x - 3, y - 1, 7, 3); px(O, x - 1, y - 1, 3, 3) }
    if (st.forge) { F(O, front(.35, 6, 1.4, 6)); F('#ff7a1f', front(.45, 6, 1.2, 4)); F('#ffd23f', front(.65, 6, .7, 2)) }
    // atap bersirap
    const e = .4, r0 = P(-e, d / 2, tall + peak), r1 = P(w + e, d / 2, tall + peak), e0 = P(-e, d + e, tall - 3), e1 = P(w + e, d + e, tall - 3)
    F(shade(roof, .7), [P(-e, -e, tall), P(w + e, -e, tall), r1, r0]); F(roof, [e0, e1, r1, r0])
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    for (let k = 0; k < 7; k++) {
      const a = lerp(e0, r0, k / 7), b = lerp(e1, r1, k / 7), a2 = lerp(e0, r0, (k + 1) / 7), b2 = lerp(e1, r1, (k + 1) / 7)
      if (st.thatch) { for (let i = 0; i < 46; i++) { const t = rnd(i, k), p = lerp(a, b, t), q = lerp(a2, b2, t); line(p, lerp(p, q, .8), i % 2 ? shade(roof, 1.2) : shade(roof, .75)) } }
      else { line(a, b, shade(roof, .6)); line([a[0], a[1] - 1], [b[0], b[1] - 1], shade(roof, 1.22)); for (let i = (k % 2) / 2; i < w * 2; i++) line(lerp(a, b, i / (w * 2)), lerp(a2, b2, i / (w * 2)), shade(roof, .76)) }
    }
    for (const [a, b] of [[r0, r1], [e0, e1], [r0, e0], [r1, e1], [r1, P(w + e, -e, tall)]]) line(a, b)
    for (const k of [1, 2, 3]) line([e0[0], e0[1] + k], [e1[0], e1[1] + k], k === 3 ? O : shade(roof, .55))
    if (st.chimney) { const big = st.chimney === 2; box(w * .72, d * .2, big ? .9 : .6, big ? .9 : .6, tall + 6, peak + (big ? 12 : 4), big ? '#7d766e' : '#b5563c'); box(w * .72 - .1, d * .2 - .1, big ? 1.1 : .8, big ? 1.1 : .8, tall + peak + (big ? 18 : 10), 4, '#5a524c'); smoke = P(w * .72 + .4, d * .2 + .4, tall + peak + (big ? 24 : 16)) }
    if (st.dormer) { const u = w / 2 - .8; box(u, d * .62, 1.5, .9, tall - 2, 17, wall); F(shade(roof, .8), [P(u, d * .62, tall + 15), P(u + 1.5, d * .62, tall + 15), P(u + 1.5, d * .62 + .9, tall + 15), P(u, d * .62 + .9, tall + 15)]); window_((a, z, aw, zh) => [P(a, d * .62 + .9, z), P(a + aw, d * .62 + .9, z), P(a + aw, d * .62 + .9, z + zh), P(a, d * .62 + .9, z + zh)], u + .25, tall + 2, 1, 9); F(shade(roof, 1.1), [P(u - .2, d * .62 + 1.1, tall + 15), P(u + .75, d * .62 + 1.1, tall + 27), P(u + 1.7, d * .62 + 1.1, tall + 15)]); edge([P(u - .2, d * .62 + 1.1, tall + 15), P(u + .75, d * .62 + 1.1, tall + 27), P(u + 1.7, d * .62 + 1.1, tall + 15)]) }
    if (st.tower) {
      const u = w / 2 - .8, v = d / 2 - .8, z = tall + peak - 10
      box(u, v, 1.6, 1.6, z, 24, st.tower === 'jam' ? '#fdfaf0' : '#c8694f')
      const [x, y] = P(u + .8, v + 1.6, z + 13)
      if (st.tower === 'jam') jamDinding(g, x, y, 1)
      else miring(g, x - 7, y - 8, 14, 16, 1, (c, r) => { r(O, 0, 0, 14, 16); r('#2a1a14', 1, 1, 12, 14); r('#ffd23f', 4, 4, 6, 6); r('#ffd23f', 2, 10, 10, 2); r(O, 6, 12, 2, 2) })
      const tip = P(u + .8, v + .8, z + 46), a = P(u - .2, v + 1.8, z + 24), b = P(u + 1.8, v + 1.8, z + 24), c = P(u + 1.8, v - .2, z + 24)
      F(roof, [a, b, tip]); F(shade(roof, .7), [b, c, tip]); edge([a, b, tip]); line(c, tip); line(b, c)
      px(O, tip[0], tip[1] - 8, 1, 8); px('#ffd23f', tip[0] - 1, tip[1] - 9, 3, 3)
    }
    if (st.flag) { const [x, y] = P(.2, d, tall); px(O, x, y - 34, 2, 34); px('#e8434f', x + 2, y - 34, 14, 5); px('#fff', x + 2, y - 29, 14, 5) }
    if (st.porch) { for (const u of [du - .5, du + 1.8]) box(u, d + .1, .15, .15, 0, 30, '#8a5a36'); const a = [P(du - .7, d + .55, 29), P(du + 2.1, d + .55, 29), P(du + 2.1, d, 37), P(du - .7, d, 37)]; F(st.porch, a); edge(a) }
    if (st.awning) { // tenda bergaris
      const u0 = .15, u1 = w - .15, n = Math.round((u1 - u0) / .42), s = (u1 - u0) / n
      for (let i = 0; i < n; i++) { const a = u0 + i * s, c = st.awning[i % 2]; F(c, [P(a, d, 36), P(a + s, d, 36), P(a + s, d + .6, 29), P(a, d + .6, 29)]); F(shade(c, .85), [P(a, d + .6, 29), P(a + s, d + .6, 29), P(a + s / 2, d + .6, 25)]) }
      edge([P(u0, d, 36), P(u1, d, 36), P(u1, d + .6, 29), P(u0, d + .6, 29)])
    }
    if (st.bunting) for (let i = 0; i < 18; i++) { const u = .2 + i * (w - .4) / 18, sag = Math.sin(i / 17 * Math.PI) * 5, [x, y] = P(u, d, tall - 6 - sag); px(O, x, y, 6, 1); const c = ['#e8434f', '#ffd23f', '#62a6de', '#5ec25a'][i % 4]; px(c, x, y + 1, 5, 2); px(c, x + 1, y + 3, 3, 2); px(c, x + 2, y + 5, 1, 1) }
    // plang nama
    if (st.sign) {
      const tw = st.sign.length * 8 - 2, [cx, cy] = P(w / 2, d + .65, st.tower ? tall - 4 : tall + 2), x = Math.round(cx - tw / 2 - 5), y = Math.round(cy - 9)
      const bw = tw + 10, turun = i => Math.floor((i + 1 - bw / 2) / 2)
      for (const i of [6, bw - 8]) px(O, x + i, y - 5 + turun(i), 2, 6)
      miring(g, x, y, bw, 18, 1, (c, r) => {
        r(O, 0, 0, bw, 18); r('#c99662', 1, 1, bw - 2, 16); r('#8a5a36', 3, 3, bw - 6, 12)
        ;[...st.sign].forEach((ch, i) => FONT[ch] && [...FONT[ch]].forEach((b, k) => { if (b === '1') { r('#3a2015', 6 + i * 8 + (k % 3) * 2, 5 + Math.floor(k / 3) * 2, 2, 2); r('#fff3c4', 5 + i * 8 + (k % 3) * 2, 4 + Math.floor(k / 3) * 2, 2, 2) } }))
      })
    }
    if (st.cross) { const [x, y] = P(w, d / 2, tall + 4); miring(g, x - 8, y - 8, 18, 17, -1, (c, r) => { r(O, 0, 0, 18, 17); r('#fff', 1, 1, 16, 15); r('#e8434f', 6, 2, 6, 13); r('#e8434f', 2, 6, 14, 5) }) }
    if (st.bread) { const [x, y] = P(w, d / 2, tall + 3); miring(g, x - 10, y - 7, 20, 14, -1, (c, r) => { r(O, 0, 0, 20, 14); r('#e0a04c', 1, 1, 18, 12); for (const k of [4, 9, 14]) r('#fbe0a8', k, 3, 2, 6) }) }
  })
  return { c: cv, oy, smoke: smoke && [smoke[0] - cv.width / 2, smoke[1]] }
}
const blob = (r, col, cx, cy, rad) => { for (let y = -rad; y <= rad; y++) { const w = Math.floor(Math.sqrt(rad * rad - y * y)); r(col, cx - w, cy + y, w * 2 + 1, 1) } }
export const tree = v => canvas(36, 50, (g, r) => {
  const [d, m, l] = [['#2f6b3a', '#438e47', '#66b552'], ['#2c6150', '#3b8566', '#5fb487'], ['#8a5a2a', '#bd7f32', '#e8ac45']][v]
  blob(r, 'rgba(0,0,0,.18)', 18, 44, 5); r('rgba(0,0,0,.18)', 7, 43, 23, 4)
  r(O, 15, 29, 7, 17); r('#8a5a36', 16, 30, 5, 15); r('#6f4528', 19, 30, 2, 15)
  for (const [x, y, s] of [[10, 25, 8], [26, 25, 8], [18, 14, 12], [18, 24, 10]]) blob(r, O, x, y, s + 1)
  for (const [x, y, s] of [[10, 25, 8], [26, 25, 8], [18, 14, 12], [18, 24, 10]]) blob(r, d, x, y, s)
  blob(r, m, 16, 13, 9); blob(r, m, 10, 23, 5); blob(r, m, 25, 22, 5); blob(r, l, 13, 9, 4); blob(r, l, 8, 21, 2); blob(r, l, 23, 19, 2)
  for (let i = 0; i < 40; i++) r(i % 2 ? l : d, 6 + Math.floor(rnd(i, v) * 24), 6 + Math.floor(rnd(v, i) * 24), 2, 1)
})
// frame 0 = diam, 1..4 = berjalan. Ukuran 24x34 dengan garis tepi.
const tone = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('')
export function walker(shirt, hair, dir, f, o = {}) {
  const skin = o.skin || '#f6c9a0', skinD = tone(skin, .84), pants = o.pants || '#43558a', shoe = '#5a3a28'
  const body = canvas(24, 34, (g, r) => {
    const b = f === 2 || f === 4 ? -1 : 0, side = dir === 'left' || dir === 'right', s = f === 1 ? 1 : f === 3 ? -1 : 0
    const leg = (x, lift) => { r(pants, x, 24, 4, 6 - lift); r(tone(pants, .75), x + 3, 24, 1, 6 - lift); r(shoe, x, 30 - lift, 4, 3); r(tone(shoe, 1.4), x, 30 - lift, 3, 1) }
    if (side) { leg(10 - s * 3, s < 0 ? 1 : 0); leg(10 + s * 3, s > 0 ? 1 : 0) } else { leg(7, s > 0 ? 2 : 0); leg(13, s < 0 ? 2 : 0) }
    const x0 = side ? 8 : 6, tw = side ? 8 : 12
    r(shirt, x0, 17 + b, tw, 8); r(tone(shirt, 1.2), x0 + 1, 17 + b, 3, 6); r(tone(shirt, .72), x0 + tw - 2, 17 + b, 2, 8)
    r('#5a3a28', x0, 23 + b, tw, 2); r('#ffd23f', 11, 23 + b, 2, 2)
    if (dir === 'down') { r('#fff3d6', 9, 17 + b, 2, 2); r('#fff3d6', 13, 17 + b, 2, 2); r(skinD, 11, 17 + b, 2, 1); r(tone(shirt, .6), 12, 19 + b, 1, 4) }
    if (o.apron && dir !== 'up') { r(o.apron, x0 + 2, 19 + b, tw - 4, 9); r(tone(o.apron, .8), x0 + tw - 4, 19 + b, 2, 9); r(tone(o.apron, .7), x0 + 3, 23 + b, tw - 6, 1) }
    if (o.skirt) { r(tone(shirt, .9), 6, 24 + b, 12, 2); r(shirt, 5, 26 + b, 14, 3); r(tone(shirt, .7), 5, 28 + b, 14, 1); for (const x of [8, 12, 16]) r(tone(shirt, .75), x, 25 + b, 1, 4) }
    if (dir === 'up' && o.tas !== false) { r('#8a5a36', 8, 18 + b, 8, 5); r('#a9764a', 9, 19 + b, 6, 1) }
    const arm = (x, sw) => { r(tone(shirt, .92), x, 17 + b + sw, 3, 5); r(tone(shirt, .7), x + 2, 17 + b + sw, 1, 5); r(skin, x, 22 + b + sw, 3, 3); r(skinD, x + 2, 22 + b + sw, 1, 3) }
    // lengan yang memegang payung ditekuk ke depan dada
    const pegang = x => { r(tone(shirt, .92), x, 17 + b, 3, 4); r(tone(shirt, .7), x, 20 + b, 3, 1) }
    if (side) { if (o.payung) pegang(dir === 'left' ? 7 : 14); else arm(10 + s * 3 * (dir === 'left' ? -1 : 1), 0) }
    else if (!o.payung) { arm(3, s); arm(18, -s) }
    else if (dir === 'down') { arm(3, s); pegang(18) } else { arm(18, -s); pegang(3) }
    // kepala
    r(skin, 6, 6 + b, 12, 10); r(skin, 7, 16 + b, 10, 1); r(skinD, 16, 8 + b, 2, 8)
    if (dir !== 'up') { r(skin, 5, 10 + b, 1, 3); r(skin, 18, 10 + b, 1, 3) }
    const hl = tone(hair, 1.6), hd = tone(hair, .7)
    r(hair, 6, 3 + b, 12, 5); r(hair, 7, 2 + b, 10, 1); r(hl, 8, 4 + b, 5, 1); r(hd, 15, 5 + b, 3, 3)
    const eye = x => { r('#ffffff', x, 10 + b, 3, 3); r(o.eye || '#3a2a50', x + 1, 10 + b, 2, 3); r('#ffffff', x + 1, 10 + b, 1, 1); r('#2b2030', x, 9 + b, 3, 1) }
    if (dir === 'down') { r(hair, 5, 6 + b, 2, 6); r(hair, 17, 6 + b, 2, 6); r(hair, 7, 8 + b, 3, 1); r(hair, 12, 8 + b, 2, 1); eye(7); eye(14); r('#f0968a', 7, 13 + b, 2, 1); r('#f0968a', 15, 13 + b, 2, 1); r('#a8404a', 11, 14 + b, 2, 1); r(skinD, 12, 12 + b, 1, 1) }
    else if (dir === 'up') { r(hair, 5, 5 + b, 14, 9); r(hair, 7, 14 + b, 10, 2); for (const x of [8, 12, 15]) r(hd, x, 7 + b, 1, 7); r(hl, 8, 6 + b, 7, 1) }
    else { const L = dir === 'left'; r(hair, L ? 13 : 5, 5 + b, 6, 9); r(hd, L ? 15 : 7, 8 + b, 1, 6); eye(L ? 7 : 14); r('#f0968a', L ? 8 : 14, 13 + b, 2, 1); r('#a8404a', L ? 6 : 16, 14 + b, 2, 1); r(skin, L ? 5 : 18, 11 + b, 1, 2) }
    if (o.long) { r(hair, 4, 7 + b, 3, 13); r(hair, 17, 7 + b, 3, 13); r(hd, 4, 18 + b, 3, 2); r(hd, 17, 18 + b, 3, 2); if (dir === 'up') r(hair, 6, 12 + b, 12, 9) }
    if (o.janggut && dir !== 'up') { r('#dddddd', 7, 14 + b, 10, 4); r('#dddddd', 9, 18 + b, 6, 2); r('#bbbbbb', 14, 14 + b, 3, 4) }
    if (o.kumis && dir === 'down') r(hair, 9, 13 + b, 6, 1)
    if (o.kacamata && dir === 'down') { for (const x of [6, 13]) { r('#4a3550', x, 9 + b, 5, 1); r('#4a3550', x, 13 + b, 5, 1); r('#4a3550', x, 9 + b, 1, 5); r('#4a3550', x + 4, 9 + b, 1, 5) } r('#4a3550', 11, 11 + b, 2, 1) }
    if (o.jenis === 'pita') { r(o.hat, 5, 2 + b, 4, 4); r(o.hat, 10, 2 + b, 4, 4); r(tone(o.hat, .7), 9, 3 + b, 1, 2) }
    else if (o.jenis === 'bunga') { r(o.hat, 6, 4 + b, 12, 2); for (const [i, c] of ['#ff6f91', '#ffd23f', '#ffffff', '#b98cff'].entries()) r(c, 6 + i * 3, 3 + b, 3, 3) }
    else if (o.jenis === 'mahkota') { r(o.hat, 7, 2 + b, 10, 3); for (const x of [7, 11, 15]) r(o.hat, x, 0 + b, 2, 2); r('#e8434f', 11, 3 + b, 2, 1) }
    else if (o.jenis === 'peci') { r(o.hat, 6, 1 + b, 12, 5); r(tone(o.hat, 1.6), 7, 2 + b, 6, 1) }
    else if (o.jenis === 'helm') { r(o.hat, 6, 1 + b, 12, 6); r(o.hat, 5, 6 + b, 14, 1); r('#ffffff', 10, 3 + b, 4, 3) }
    else if (o.jenis === 'pet') { r(o.hat, 6, 2 + b, 12, 5); r(tone(o.hat, .7), dir === 'left' ? 2 : dir === 'right' ? 16 : 7, 6 + b, dir === 'up' || dir === 'down' ? 10 : 6, 2) }
    else if (o.hat) { r(o.hat, 3, 6 + b, 18, 2); r(tone(o.hat, .75), 3, 7 + b, 18, 1); r(o.hat, 6, 2 + b, 12, 4); r(o.hat, 8, 1 + b, 8, 1); r(tone(o.hat, 1.25), 7, 2 + b, 5, 1); r(tone(shirt, .7), 6, 5 + b, 12, 1) }
  })
  // garis tepi otomatis di sekeliling badan, lalu bayangan
  const ox = o.payung ? 3 : 0, oy = o.payung ? 12 : 0
  return canvas(26 + ox * 2, 36 + oy, (g, r) => {
    r('rgba(0,0,0,.22)', 6 + ox, 32 + oy, 14, 3); r('rgba(0,0,0,.22)', 8 + ox, 31 + oy, 10, 5)
    const dark = document.createElement('canvas'); dark.width = 24; dark.height = 34
    const d = dark.getContext('2d'); d.drawImage(body, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#2b2030'; d.fillRect(0, 0, 24, 34)
    for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(dark, ox + x, oy + y)
    g.drawImage(body, ox + 1, oy + 1)
    if (!o.payung) return
    const bob = f === 2 || f === 4 ? -1 : 0
    const hx = ox + 1 + (dir === 'down' ? 18 : dir === 'up' ? 3 : dir === 'left' ? 5 : 16), hy = oy + 1 + 19 + bob
    // gagang dari genggaman sampai ke kubah
    r(O, hx, 10 + bob + 1, 4, hy - 10 - bob + 4); r('#d9d4cc', hx + 1, 11 + bob, 2, hy - 11 - bob + 2)
    // tangan menggenggam gagang
    r(O, hx - 1, hy - 1, 6, 6); r(skin, hx, hy, 4, 4); r(skinD, hx, hy + 2, 4, 1)
    // kubah payung
    const cx = ox * 1 + 13, top = 2 + bob, lebar = [4, 8, 11, 13, 14, 15, 15, 15]
    r(O, cx - 1, top - 2, 2, 3)
    lebar.forEach((w, y) => { r(O, cx - w - 1, top + y, w * 2 + 2, 1) })
    lebar.forEach((w, y) => { if (!y) return; r(o.payung, cx - w, top + y, w * 2, 1); r(tone(o.payung, 1.3), cx - Math.round(w * .7), top + y, Math.max(1, Math.round(w * .3)), 1); r(tone(o.payung, .75), cx + Math.round(w * .45), top + y, w - Math.round(w * .45), 1) })
    for (const k of [-10, 0, 10]) { r(O, cx + k - 5, top + 8, 10, 2); r(o.payung, cx + k - 4, top + 8, 8, 1) }
  })
}
export const cow = f => canvas(36, 28, (g, r) => {
  r('rgba(0,0,0,.2)', 5, 25, 26, 3)
  for (const [x, l] of [[7, f], [12, 1 - f], [20, f], [25, 1 - f]]) { r(O, x, 18, 4, 9 - l); r('#f4f1ea', x + 1, 18, 2, 6 - l); r('#4a3a30', x + 1, 24 - l, 2, 2) }
  r(O, 4, 8, 26, 13); r('#f4f1ea', 5, 9, 24, 11); r('#3a2a2a', 8, 9, 7, 6); r('#3a2a2a', 19, 13, 6, 7); r('#d8d0c4', 5, 18, 24, 2); r('#f0a0a8', 14, 20, 6, 3)
  r(O, 24, 3, 12, 13); r('#f4f1ea', 25, 4, 10, 8); r('#f0a0a8', 26, 11, 9, 4); r(O, 28, 12, 1, 2); r(O, 32, 12, 1, 2); r(O, 27, 7, 2, 2); r(O, 32, 7, 2, 2); r('#e8d8b0', 24, 1, 3, 3); r('#e8d8b0', 33, 1, 3, 3); r(O, 2, 9, 3, 10 + f)
})
export const animal = (kind, f) => canvas(16, 14, (g, r) => {
  r('rgba(0,0,0,.2)', 3, 12, 10, 2)
  const body = kind === 'ayam' ? '#fff6e8' : '#e8953f'
  r(O, 3, 5, 9, 6); r(body, 4, 6, 7, 4); r(O, 9, 2, 6, 6); r(body, 10, 3, 4, 4); r(O, 12, 4, 1, 1)
  if (kind === 'ayam') { r('#e8434f', 11, 1, 3, 2); r('#f0a020', 15, 5, 1, 2) } else { r(O, 10, 1, 2, 2); r(O, 13, 1, 2, 2); r(O, 2, 2 + f, 2, 5); r(body, 2, 3 + f, 1, 3) }
  r('#f0a020', 5 + f, 11, 1, 2); r('#f0a020', 9 - f, 11, 1, 2)
})
