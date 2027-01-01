// Semua pixel art digambar lewat kode, tanpa file gambar.
export const T = 16
export function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false
  draw(g, (col, x, y, rw = 1, rh = 1) => { g.fillStyle = col; g.fillRect(x, y, rw, rh) })
  return c
}
export const rnd = (x, y, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }

const BASE = {
  grass: ['#5fa84a', '#6fbb55', '#4f9140'], path: ['#c9a66b', '#d8b97f', '#b08d57'],
  sand: ['#e8d49a', '#f3e3ae', '#d3bd80'], water: ['#3b7fc4', '#5a9bd8', '#326ca8'],
  rock: ['#8b8680', '#a19c95', '#736e69'], floor: ['#a9764a', '#bb8757', '#8f6039'],
  soil: ['#8a5a36', '#9b6a43', '#6f4528'], wet: ['#5b3b27', '#694631', '#49301f'],
}
export function drawTile(g, type, x, y) {
  const [a, b, c] = BASE[type], px = x * T, py = y * T
  g.fillStyle = a; g.fillRect(px, py, T, T)
  for (let i = 0; i < 14; i++) {
    g.fillStyle = i % 2 ? b : c
    const ux = Math.floor(rnd(x, y, i) * 15), uy = Math.floor(rnd(y, x, i + 40) * 15)
    g.fillRect(px + ux, py + uy, type === 'water' ? 3 : 1, type === 'grass' ? 2 : 1)
  }
  if (type === 'soil' || type === 'wet') { g.fillStyle = c; for (let r = 3; r < T; r += 5) g.fillRect(px + 1, py + r, 14, 1) }
  if (type === 'grass' && rnd(x, y, 99) > .94) {
    g.fillStyle = ['#fff', '#ffd23f', '#ff7aa2'][Math.floor(rnd(x, y, 7) * 3)]
    g.fillRect(px + 6, py + 7, 3, 1); g.fillRect(px + 7, py + 6, 1, 3)
  }
}
const O = '#2b2030'
export function person(shirt, hair, dir, step) {
  return canvas(16, 24, (g, r) => {
    r('rgba(0,0,0,.25)', 3, 22, 10, 2)
    const l = step === 1 ? 1 : 0, rr = step === 2 ? 1 : 0
    r(O, 4, 17, 3, 6 - l); r(O, 9, 17, 3, 6 - rr)
    r(O, 3, 10, 10, 8); r(shirt, 4, 11, 8, 6); r('#3d4f7c', 4, 16, 8, 2)
    r('#f1c092', 2, 12, 2, 4); r('#f1c092', 12, 12, 2, 4)
    r(O, 3, 1, 10, 10); r('#f1c092', 4, 3, 8, 7); r(hair, 4, 2, 8, 3)
    if (dir === 'down') { r(O, 5, 6, 2, 2); r(O, 9, 6, 2, 2); r(hair, 3, 4, 1, 4); r(hair, 12, 4, 1, 4) }
    else if (dir === 'up') r(hair, 4, 2, 8, 8)
    else { const f = dir === 'left'; r(O, f ? 5 : 9, 6, 2, 2); r(hair, f ? 9 : 4, 2, 3, 7) }
    r('#d9a441', 2, 3, 12, 1); r('#e8bd5a', 4, 0, 8, 3)
  })
}
const blob = (r, col, cx, cy, rad) => { for (let y = -rad; y <= rad; y++) { const w = Math.floor(Math.sqrt(rad * rad - y * y)); r(col, cx - w, cy + y, w * 2 + 1, 1) } }
export const sprites = {
  tree: () => canvas(32, 44, (g, r) => { r('rgba(0,0,0,.25)', 7, 41, 18, 3); r(O, 12, 26, 8, 17); r('#8a5a36', 13, 27, 6, 15)
    blob(r, O, 16, 17, 15); blob(r, '#2f6b3a', 16, 17, 14); blob(r, '#418a45', 14, 14, 10); blob(r, '#5aa64f', 11, 11, 5) }),
  palm: () => canvas(32, 44, (g, r) => { for (let i = 0; i < 26; i++) r(i % 4 ? '#a9764a' : '#6f4528', 14 + Math.floor(i / 9), 42 - i, 4, 1)
    for (let i = 0; i < 14; i++) { r('#2f8a4a', 16 - i, 15 + Math.floor(i * i / 20), 3, 3); r('#3fa055', 17 + i, 15 + Math.floor(i * i / 20), 3, 3); r('#4fb862', 16 - Math.floor(i / 2), 15 - i + Math.floor(i * i / 16), 3, 2); r('#4fb862', 17 + Math.floor(i / 2), 15 - i + Math.floor(i * i / 16), 3, 2) }
    blob(r, '#6f4528', 16, 18, 3) }),
  stump: () => canvas(16, 16, (g, r) => { r(O, 3, 7, 10, 8); r('#8a5a36', 4, 9, 8, 5); r('#d8b97f', 4, 8, 8, 3) }),
  rock: () => canvas(16, 16, (g, r) => { blob(r, O, 8, 9, 6); blob(r, '#8b8680', 8, 9, 5); r('#b7b2ab', 5, 6, 4, 2) }),
  ore: () => canvas(16, 16, (g, r) => { blob(r, O, 8, 9, 6); blob(r, '#736e69', 8, 9, 5); r('#ffd23f', 5, 7, 2, 2); r('#ffd23f', 9, 10, 3, 2); r('#fff3b0', 10, 6, 1, 1) }),
  lamp: () => canvas(16, 32, (g, r) => { r(O, 7, 9, 2, 22); r(O, 4, 2, 8, 8); r('#ffe58a', 5, 3, 6, 6) }),
}
export function house(w, h, roof, wall) {
  return canvas(w, h, (g, r) => {
    const top = Math.floor(h * .5)
    r(O, 3, top - 2, w - 6, h - top + 2); r(wall, 4, top - 1, w - 8, h - top)
    for (let y = 0; y < top; y++) { const inset = Math.max(0, 12 - y); r(y % 5 === 4 ? O : roof, inset, y, w - inset * 2, 1) }
    r(O, 0, top, w, 2)
    const dx = Math.floor(w / 2) - 7
    r(O, dx, h - 20, 14, 20); r('#8a5a36', dx + 1, h - 19, 12, 19); r('#ffd23f', dx + 10, h - 10, 2, 2)
    for (const x of [10, w - 22]) { r(O, x, top + 7, 12, 11); r('#9fd8ef', x + 1, top + 8, 10, 9); r(O, x + 5, top + 8, 1, 9) }
  })
}
export const CROPS = {
  lobak: { nama: 'Lobak', benih: 10, jual: 25, hari: 2, col: '#f4f1ea' },
  jagung: { nama: 'Jagung', benih: 25, jual: 65, hari: 4, col: '#ffd23f' },
  stroberi: { nama: 'Stroberi', benih: 50, jual: 140, hari: 6, col: '#e8434f' },
}
export const crop = (kind, stage) => canvas(16, 16, (g, r) => {
  const h = [2, 5, 8, 9][stage]
  r('#2f6b3a', 7, 14 - h, 2, h); r('#5ec25a', 4, 14 - h, 3, 2); r('#5ec25a', 9, 13 - h, 3, 2)
  if (stage >= 2) { r('#3f9a45', 3, 10, 4, 2); r('#3f9a45', 9, 9, 4, 2) }
  if (stage === 3) { const c = CROPS[kind].col; r(O, 5, 8, 6, 6); r(c, 6, 9, 4, 4); r('#fff', 6, 9, 1, 1) }
})
