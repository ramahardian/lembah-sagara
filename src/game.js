import * as THREE from 'three'
import { T, canvas, sprites, crop, CROPS, rnd } from './art'
import { iso, groundChunk, CHUNK, diamond, isoHouse, tree, walker, animal, cow } from './iso'
import { RUMAH, KANDANG, HEWAN, JAM, jam, buka } from './farm'
import { W, H, AREAS, HOUSES, makeWorld } from './world'
import { PEOPLE } from './people'
import { CHAPTERS, STEPS } from './story'
import { ITEMS, MENU, PEMBELI, harga, PAKAIAN, GAYA_AWAL, WARNA_RAMBUT } from './items'
import { portrait } from './portrait'
import { ROOMS, RW, RH, drawRoom, makeCave } from './interior'
import { DECOR, glow } from './scenery'

export const TOOLS = [
  { id: 'cangkul', nama: 'Cangkul', ikon: '⛏️' }, { id: 'siram', nama: 'Siram', ikon: '💧' },
  { id: 'lobak', nama: 'Lobak', ikon: '🥕' }, { id: 'jagung', nama: 'Jagung', ikon: '🌽' }, { id: 'stroberi', nama: 'Stroberi', ikon: '🍓' },
  { id: 'kapak', nama: 'Kapak', ikon: '🪓' }, { id: 'beliung', nama: 'Beliung', ikon: '🔨' }, { id: 'pancing', nama: 'Pancing', ikon: '🎣' },
]
const KEY = 'lembah-sagara-v1'
const fresh = () => ({ uang: 100, energi: 100, hari: 1, menit: 360, seeds: { lobak: 8, jagung: 0, stroberi: 0 }, bag: {}, farm: {}, removed: [], x: 56, y: 58, step: 0, hati: {}, obrol: {}, beri: {}, bantu: {}, hujan: false, gua: { hari: 0, pecah: [] }, rumah: 1, kandang: {}, hewan: { ayam: 0, sapi: 0 }, hasil: { ayam: 0, sapi: 0 }, diberi: {}, pakan: 0, mandi: 0, kenyang: 100, slot: 12, gaya: { ...GAYA_AWAL }, punya: ['b_merah', 'c_biru', 't_kosong', 't_jerami', 'a_kosong'], kirim: {}, dipetik: {} })
export const HARGA = { Lobak: 25, Jagung: 65, Stroberi: 140, Kayu: 8, Batu: 6, Emas: 90, 'Ikan Danau': 30, 'Ikan Laut': 55, Kristal: 150, Telur: 25, Susu: 70 }

export function createGame(host, onHud) {
  let s = fresh()
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) s = { ...s, ...v } } catch {}
  const world = makeWorld(), { tiles, objs, solid, decor, petik } = world
  for (const k in s.farm) { const [x, y] = k.split(',').map(Number); if (tiles[y][x] !== 'grass' || solid.has(k)) delete s.farm[k] }
  const renderer = new THREE.WebGLRenderer({ antialias: false })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setClearColor(new THREE.Color().setStyle("#2f6aa3", THREE.LinearSRGBColorSpace))
  host.appendChild(renderer.domElement)
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -30000, 30000)
  cam.position.z = 25000
  const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t }
  const cache = new Map(), mats = c => { if (!cache.has(c)) cache.set(c, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: .05 })); return cache.get(c) }
  const geos = new Map(), geo = c => { const k = c.width + 'x' + c.height; if (!geos.has(k)) geos.set(k, new THREE.PlaneGeometry(c.width, c.height)); return geos.get(k) }
  // x,y = koordinat dunia (datar); layar = proyeksi isometrik; urutan kedalaman = x + y
  const place = (m, c, x, y, z = x + y, lift = 0) => { const [X, Y] = iso(x, y); m.position.set(Math.round(X), -Math.round(Y - c.height / 2 + 2 - lift), z) }
  const sprite = (c, x, y, z) => { const m = new THREE.Mesh(geo(c), mats(c)); place(m, c, x, y, z); scene.add(m); return m }

  const art = Object.fromEntries(Object.entries(sprites).map(([k, f]) => [k, f()]))
  const trees = [tree(0), tree(1), tree(2)]
  const crops = {}; for (const k in CROPS) crops[k] = [0, 1, 2, 3].map(i => crop(k, i))

  for (const k of s.removed) objs.delete(k)
  // tanah: bongkah dibuat saat terlihat, dibuang saat jauh
  const chunks = new Map()
  const loadGround = (camX, camY, vw, vh) => {
    for (let cy = 0; cy * CHUNK < H; cy++) for (let cx = 0; cx * CHUNK < W; cx++) {
      const k = cx + ',' + cy, X = (cx - cy) * CHUNK * 16, Y = (cx + cy) * CHUNK * 8 + CHUNK * 8
      const ax = Math.abs(X - camX) - CHUNK * 16 - vw / 2, ay = Math.abs(Y - camY) - CHUNK * 8 - vh / 2
      const have = chunks.get(k)
      if (!have && ax < 80 && ay < 80) {
        const q = groundChunk(tiles, W, H, cx, cy), t = tex(q.c)
        const m = new THREE.Mesh(new THREE.PlaneGeometry(q.c.width, q.c.height), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .5 }))
        m.position.set(q.x, -q.y, -4000); scene.add(m); chunks.set(k, m)
      } else if (have && (ax > 600 || ay > 400)) { scene.remove(have); have.material.map.dispose(); have.material.dispose(); have.geometry.dispose(); chunks.delete(k) }
    }
  }
  // peta kecil
  const MINI = { grass: '#5fa84a', path: '#d8c08a', sand: '#ead79e', water: '#3d87c9', rock: '#928d86', plaza: '#c4beb4', field: '#72bd5a', dock: '#a9764a', soil: '#8f5e39', wet: '#5e3d29' }
  const gcv = canvas((W + H) * 2, W + H, g => { g.fillStyle = '#2f6aa3'; g.fillRect(0, 0, (W + H) * 2, W + H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = MINI[tiles[y][x]]; g.fillRect((x - y + H) * 2 - 2, x + y, 4, 2) } })
  const dirt = { soil: diamond('soil', 1), wet: diamond('wet', 1) }, plots = new Map()
  const retile = (x, y, t) => {
    tiles[y][x] = t
    const k = x + ',' + y
    if (!plots.has(k)) { const m = new THREE.Mesh(geo(dirt[t]), mats(dirt[t])); m.position.set((x - y) * 16, -((x + y) * 8 + 8), -3000); scene.add(m); plots.set(k, m) }
    plots.get(k).material = mats(dirt[t])
  }
  for (const k in s.farm) { const [x, y] = k.split(',').map(Number); retile(x, y, s.farm[k].wet ? 'wet' : 'soil') }

  const meshes = new Map(), swaying = []
  for (const [k, o] of objs) {
    const [x, y] = k.split(',').map(Number), c = o.type === 'tree' ? trees[rnd(x, y, 3) > .88 ? 2 : rnd(x, y, 4) > .5 ? 1 : 0] : art[o.type]
    const m = sprite(c, x * T + 8, y * T + 8); meshes.set(k, m)
    if (o.type === 'tree' || o.type === 'palm') swaying.push({ m, x: m.position.x, p: rnd(x, y, 8) * 6 })
  }
  const label = (text, bg = '#2b2030cc', fg = '#fff') => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = 'bold 28px monospace'
    c.width = Math.ceil(g.measureText(text).width) + 16; c.height = 36
    g.fillStyle = bg; g.fillRect(0, 0, c.width, 36); g.fillStyle = fg; g.font = 'bold 28px monospace'; g.textBaseline = 'middle'; g.fillText(text, 8, 19)
    const t = new THREE.CanvasTexture(c)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / 5, 36 / 5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }))
    m.renderOrder = 5; scene.add(m); return m
  }
  const chimneys = [], built = {}
  function addBuilding(h) {
    if (built[h.id]) { scene.remove(built[h.id]); const i = chimneys.findIndex(c => c.id === h.id); if (i >= 0) chimneys.splice(i, 1) }
    for (let j = h.y + 1; j < h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) solid.add(i + ',' + j)
    const { c, oy, smoke } = isoHouse(h)
    const [X, Y] = iso(h.x * T, (h.y + 1) * T), mx = X + (h.w - (h.h - 1)) * 8
    const m = new THREE.Mesh(geo(c), mats(c))
    m.position.set(mx, -(Y - oy + c.height / 2), (h.x + h.w / 2 + h.y + h.h) * T - 10); scene.add(m); built[h.id] = m
    if (smoke) chimneys.push({ id: h.id, x: mx + smoke[0], y: -(Y - oy + smoke[1]), t: Math.random() })
  }
  const home = HOUSES.find(h => h.id === 'rumah')
  const styleHome = () => { home.w = RUMAH[s.rumah].w; home.style = s.rumah > 1 ? 'rumah' + s.rumah : 'rumah' }
  styleHome(); for (const h of HOUSES) addBuilding(h)
  for (const id in s.kandang) addBuilding(KANDANG[id])
  // dekorasi
  const lights = [], anim = [], lightMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glow()), transparent: true, blending: THREE.AdditiveBlending, depthTest: false, opacity: 0 })
  const lamp = (x, y, size = 110) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * .8), lightMat); const [X, Y] = iso(x, y); m.position.set(X, -(Y - 22), 21550); m.renderOrder = 6; scene.add(m); lights.push(m) }
  const made = {}, dc = (t, v = 0) => made[t + v] ||= DECOR[t](v)
  for (const d of decor) {
    const x = d.x * T + 8, y = d.y * T + 8, flat = ['bunga', 'kerang', 'jamur', 'bola'].includes(d.type)
    const v = d.type === 'gunung' ? d.x % 3 : 0
    if (d.type.startsWith('lapak')) lamp(x, y, 60)
    let z = x + y
    if (['gunung', 'air_terjun', 'gua'].includes(d.type)) z += d.type === 'gua' ? 0 : 8
    const m = sprite(dc(d.type, v), x, y + (d.type === 'air_terjun' ? 24 : d.type === 'gunung' ? 40 : d.type === 'gua' ? 14 : 0), flat ? z - 12 : z)
    if (d.type === 'air_terjun' || d.type === 'air_mancur' || d.type === 'kincir') anim.push({ m, frames: [0, 1, 2, 3].map(f => dc(d.type, f)) })
    if (d.type === 'tiang') lamp(x, y)
    if (d.type === 'pagar') m.position.y -= 4
    if (d.type === 'gua') lamp(x + 8, y + 8, 70)
  }
  for (const [k, o] of objs) if (o.type === 'lamp') { const [x, y] = k.split(',').map(Number); lamp(x * T + 8, y * T + 8) }
  for (const h of HOUSES) lamp((h.x + h.w / 2) * T, (h.y + h.h) * T, 90)
  const buah = petik.map(p => {
    const t = p.kind === 'bunga' ? 'bunga_liar' : p.kind, k = p.x + ',' + p.y, kosong = s.dipetik[k] === s.hari
    return { ...p, k, t, m: sprite(dc(t, kosong ? 1 : 0), p.x * T + 8, p.y * T + 8) }
  })
  const segarkan = () => buah.forEach(b => (b.m.material = mats(dc(b.t, s.dipetik[b.k] === s.hari ? 1 : 0))))
  // warga: berjalan mengikuti jadwal dengan pencarian jalur (BFS)
  const walkable = (x, y) => x >= 0 && y >= 0 && x < W && y < H && tiles[y][x] !== 'water' && !solid.has(x + ',' + y) && !objs.has(x + ',' + y)
  const path = (from, to) => {
    const start = from[1] * W + from[0], goal = to[1] * W + to[0], prev = new Int32Array(W * H).fill(-1), q = [start]; prev[start] = start
    for (let i = 0; i < q.length && prev[goal] < 0; i++) {
      const c = q[i], x = c % W, y = (c / W) | 0
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (walkable(nx, ny) && prev[ny * W + nx] < 0) { prev[ny * W + nx] = c; q.push(ny * W + nx) }
    }
    if (prev[goal] < 0) return null
    const out = []; for (let c = goal; c !== start; c = prev[c]) out.unshift([c % W, (c / W) | 0]); return out
  }
  const phase = () => s.menit < 1020 ? 'kerja' : s.menit < 1200 ? 'santai' : 'pulang'
  const spot = (p, i, ph) => ph === 'kerja' ? p.work : ph === 'pulang' ? p.home : [90 + (i % 10) * 3, 61 + Math.floor(i / 10)]
  const LOOK = { sinta: { long: 1, skirt: 1 }, tini: { apron: '#fff3d6', skirt: 1 }, bram: { hat: '#5a7a3a', kumis: 1 }, ratih: { long: 1, skirt: 1 }, wiryo: { hat: '#2b2b3a' }, darmo: {}, lestari: { long: 1, skirt: 1 }, joko: {}, ayu: { long: 1 }, rani: { hat: '#ffffff', skirt: 1 }, bayu: { hat: '#c94f4f' }, ijah: { skirt: 1 }, surya: { hat: '#f2f2f2' }, dimas: { hat: '#d9a441' }, sari: { hat: '#ffd23f', long: 1 }, guntur: { hat: '#7a2f20' }, raka: { hat: '#2f5236' }, slamet: { hat: '#d9a441' }, mira: { long: 1, hat: '#f4e2a0' }, tono: { hat: '#e8943f' }, wulan: { long: 1, skirt: 1 }, laras: { hat: '#c4453c', long: 1 }, anto: {} }
  const EMO = { sinta: ['🧵', 'Model baru!'], tini: ['🍳', 'Matang!'], bram: ['💰', 'Murah, murah!'], ratih: ['🪙', 'Ayo, mampir!'], wiryo: ['📜', 'Hmm, beres.'], darmo: ['🍵', 'Dahulu kala...'], lestari: ['🌿', 'Jaga kesehatan!'], joko: ['🔨', 'Tang! Tang!'], ayu: ['📚', 'Ayo belajar!'], rani: ['🍞', 'Roti hangat!'], bayu: ['✉️', 'Surat datang!'], ijah: ['🍃', 'Daun bagus.'], surya: ['⚓', 'Angin timur.'], dimas: ['🎣', 'Umpan baru!'], sari: ['⛏️', 'Tok! Tok!'], guntur: ['🪓', 'Hup!'], raka: ['🔭', 'Aman.'], slamet: ['🌾', 'Subur!'], mira: ['🐝', 'Madunya manis.'], tono: ['🧰', 'Ukur dulu.'], wulan: ['🎵', 'La la la~'], laras: ['🎨', 'Indahnya.'], anto: ['⚽', 'Kejar aku!'] }
  const DIRS = ['down', 'up', 'left', 'right']
  const EXTRA = { ratih: { apron: '#fff3d6' }, rani: { apron: '#ffffff' }, joko: { apron: '#6f4528', skin: '#d99a6c' }, lestari: { apron: '#ffffff', kacamata: 1 }, mira: { apron: '#f4ead0' }, ayu: { kacamata: 1, skirt: 1 }, darmo: { janggut: 1 }, surya: { janggut: 1, skin: '#d49468' }, guntur: { janggut: 0, kumis: 1, skin: '#d49468' }, slamet: { kumis: 1, skin: '#d99a6c' }, wiryo: { kumis: 1 }, dimas: { skin: '#dfa070' }, tono: { apron: '#e8943f' } }
  const frameSet = (shirt, hair, o) => Object.fromEntries(DIRS.map(d => [d, [0, 1, 2, 3, 4].map(k => walker(shirt, hair, d, k, o))]))
  const facing = (dx, dy) => { const X = dx - dy, Y = (dx + dy) / 2; return Math.abs(X) > Math.abs(Y) * 1.3 ? (X > 0 ? 'right' : 'left') : Y > 0 ? 'down' : 'up' }
  const bubble = text => { const m = label(text, '#fffbe8', '#2b2030'); m.visible = false; return m }
  const folk = PEOPLE.map((p, i) => {
    const fr = frameSet(p.shirt, p.hair, { ...LOOK[p.id], ...EXTRA[p.id] }), [x, y] = spot(p, i, phase())
    const basah = () => frameSet(p.shirt, p.hair, { ...LOOK[p.id], ...EXTRA[p.id], payung: p.shirt })
    return { ...p, i, fr, basah, x: x * T + 8, y: y * T + 8, way: [], ph: phase(), dir: 'down', walk: 0, wait: Math.random() * 2, emo: 2 + Math.random() * 6, say: 0, mesh: sprite(fr.down[0], x * T + 8, y * T + 8), tag: label(p.nama), bub: [bubble(EMO[p.id][0]), bubble(EMO[p.id][0] + ' ' + EMO[p.id][1])] }
  })
  const teleport = () => folk.forEach(n => { n.inside = false; n.ph = phase(); const [x, y] = spot(n, n.i, n.ph); n.x = x * T + 8; n.y = y * T + 8; n.way = [] })
  // tujuan jalan-jalan acak di sekitar tempat jadwalnya
  const wander = n => {
    const c = spot(n, n.i, n.ph), rad = n.id === 'bayu' || n.id === 'anto' ? 8 : n.ph === 'kerja' ? 4 : 3
    const here = [Math.floor(n.x / T), Math.floor(n.y / T)]
    for (let k = 0; k < 8; k++) {
      const tx = c[0] + Math.round((Math.random() * 2 - 1) * rad), ty = c[1] + Math.round((Math.random() * 2 - 1) * rad)
      if (!walkable(tx, ty) || (tx === here[0] && ty === here[1])) continue
      if (Math.abs(tx - here[0]) + Math.abs(ty - here[1]) > 24) continue
      const way = path(here, [tx, ty]); if (way) return way
    }
    return []
  }
  const moveFolk = (dt, now) => {
    const ph = phase()
    for (const n of folk) {
      const home = shopOf[n.id], inside = !!home && buka(home, s.menit)
      if (inside) { n.inside = true; n.ph = ph; n.way = []; n.x = doors[home].x; n.y = doors[home].y }
      else if (n.inside) { n.inside = false }
      n.mesh.visible = n.tag.visible = !inside
      if (inside) { n.bub.forEach(b => (b.visible = false)); continue }
      const talking = dialog && who?.id === n.id, near = Math.hypot(n.x - me.x, n.y - me.y) < 24
      if (n.ph !== ph) {
        n.ph = ph; const to = spot(n, n.i, ph), way = path([Math.floor(n.x / T), Math.floor(n.y / T)], to)
        if (way) n.way = way; else { n.x = to[0] * T + 8; n.y = to[1] * T + 8; n.way = [] }
      }
      let lift = 0
      if (!talking && !near && n.way.length) {
        const tx = n.way[0][0] * T + 8, ty = n.way[0][1] * T + 8, dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy), sp = (n.id === 'anto' ? 44 : 28) * dt
        if (d <= sp) { n.x = tx; n.y = ty; n.way.shift(); if (!n.way.length) n.wait = .4 + Math.random() * 1.8 } else { n.x += dx / d * sp; n.y += dy / d * sp }
        n.dir = facing(dx, dy); n.walk += dt * (n.id === 'anto' ? 11 : 8)
      } else {
        n.walk = 0
        if (near || talking) n.dir = facing(me.x - n.x, me.y - n.y)
        else { n.wait -= dt; lift = Math.max(0, Math.sin(now / 130 + n.i)) * 2; if (n.wait <= 0) { n.way = wander(n); n.wait = 1 } }
      }
      const c = (s.hujan ? (n.frP ||= n.basah()) : n.fr)[n.dir][n.walk ? 1 + Math.floor(n.walk) % 4 : 0]
      n.mesh.material = mats(c); place(n.mesh, c, n.x, n.y, n.x + n.y, lift)
      const [X, Y] = iso(n.x, n.y)
      n.tag.position.set(X, -(Y - (s.hujan ? 52 : 39)), 22000)
      n.emo -= dt; n.say -= dt
      if (n.emo <= 0) { n.emo = 6 + Math.random() * 9; n.say = 2.2; n.kind = Math.random() < .4 ? 1 : 0 }
      n.bub.forEach((b, j) => { b.visible = n.say > 0 && j === n.kind && !talking; b.position.set(X, -(Y - (s.hujan ? 62 : 49) - Math.sin(now / 200) * 1.5), 22100) })
    }
  }
  const mark = label('!', '#c4453c')
  // bangunan yang bisa dimasuki
  let room = null
  const inScene = new THREE.Scene(), doors = {}
  for (const h of HOUSES) doors[h.id] = { id: h.id, x: (h.x + h.w / 2) * T, y: (h.y + h.h) * T + 6 }
  doors.gua = { id: 'gua', x: 70 * T + 8, y: 18 * T + 6 }
  const kandangDoor = id => { const h = KANDANG[id]; doors[id] = { id, x: (h.x + h.w / 2) * T, y: (h.y + h.h) * T + 6 } }
  for (const id in s.kandang) kandangDoor(id)
  const shopOf = Object.fromEntries(Object.entries(ROOMS).filter(([, r]) => r.npc).map(([id, r]) => [r.npc, id]))
  const specOf = id => ROOMS[id === 'rumah' ? 'rumah' + s.rumah : id]
  const animals = []
  const cowArt = [cow(0), cow(1)]
  const put = (c, x, y, z = x + y) => { const m = new THREE.Mesh(geo(c), mats(c)); place(m, c, x, y, z); inScene.add(m); return m }
  const darkness = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 10, 128, 128, 46); gr.addColorStop(0, 'rgba(8,4,16,0)'); gr.addColorStop(1, 'rgba(8,4,16,.96)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c }
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(darkness()), transparent: true, depthTest: false })); dark.renderOrder = 6
  function enter(id, level = 1) {
    if (id !== 'gua' && !buka(id, s.menit)) { say(`${specOf(id).nama} tutup. Buka ${jam(id)}.`); return }
    const r = id === 'gua' ? makeCave(level) : specOf(id), art = drawRoom(r), w = r.w || RW, h = r.h || RH
    inScene.clear(); animals.length = 0
    const bg = new THREE.Mesh(geo(art.bg), mats(art.bg))
    bg.position.set((w - h) * 8, -(art.bg.height / 2 - 56), -3000); inScene.add(bg)
    const solidIn = new Set()
    for (const it of art.items) {
      const m = new THREE.Mesh(geo(it.c), mats(it.c))
      m.position.set((it.x - it.y) * 16, -((it.x + it.y) * 8 - 66 + it.c.height / 2), (it.x + it.y + 1) * T); inScene.add(m)
      solidIn.add(it.x + ',' + it.y)
    }
    for (const f of art.front) put(f.c, f.x * T, f.y * T, (f.x + f.y) * T + 2).position.y = -((f.x + f.y) * 8 - 8)
    if (r.animal) for (let i = 0; i < s.hewan[r.animal]; i++) {
      const x = (2 + Math.random() * (w - 4)) * T, y = (4 + Math.random() * (h - 5.5)) * T
      animals.push({ kind: r.animal, x, y, tx: x, ty: y, wait: Math.random() * 2, m: put(r.animal === 'sapi' ? cowArt[0] : beast.ayam[0], x, y) })
    }
    const ores = new Map()
    let stairs = null
    if (r.cave) {
      if (s.gua.hari !== s.hari) s.gua = { hari: s.hari, pecah: [] }
      for (const o of r.ores) {
        const key = r.cave + ':' + o.x + ',' + o.y
        if (s.gua.pecah.includes(key)) continue
        const c = o.type === 'kristal' ? dc('kristal') : art_[o.type]
        ores.set(o.x + ',' + o.y, { ...o, key, hp: o.type === 'rock' ? 2 : 3, mesh: put(c, o.x * T + 8, o.y * T + 8) })
        solidIn.add(o.x + ',' + o.y)
      }
      if (r.cave < 10) { stairs = { x: 1 * T, y: 1 * T }; put(dc('tangga'), stairs.x, stairs.y, 0) }
      inScene.add(dark)
    }
    const n = folk.find(n => n.id === r.npc && n.inside)
    const keeper = n && { n, x: r.at[0] * T + 8, y: r.at[1] * T + 8, mesh: put(n.fr.down[0], r.at[0] * T + 8, r.at[1] * T + 8) }
    if (keeper) { const tag = label(n.nama), [X, Y] = iso(keeper.x, keeper.y); scene.remove(tag); inScene.add(tag); tag.position.set(X, -(Y - 39), 9000) }
    room = { id, r, solid: solidIn, keeper, w, h, ores, stairs, doorX: art.doorX * T }
    me.x = art.doorX * T; me.y = (h - 1.1) * T; camX = null; me.face = [-1, -1]; me.dir = 'up'; fishing = 0; api.keys.clear()
    scene.remove(meMesh); inScene.add(meMesh)
    say(r.animal ? `${r.nama}: ${s.hewan[r.animal]} ekor. ${s.hewan[r.animal] ? 'Beri pakan di palung.' : 'Beli hewan lewat Pak Slamet.'}` : r.npc && !keeper ? `${r.nama}: pemiliknya sedang di luar.` : r.nama)
  }
  function leave() {
    if (!room) return
    const d = doors[room.id]; inScene.remove(meMesh); scene.add(meMesh)
    room = null; me.x = d.x; me.y = d.y + 8; me.face = [1, 1]; me.dir = 'down'; camX = null; api.keys.clear(); emit()
  }
  const nearDoor = () => Object.values(doors).find(d => Math.hypot(d.x - me.x, d.y - me.y) < 24)
  // hewan, serangga, kilau air, dan partikel
  const critters = []
  const beast = { ayam: [animal('ayam', 0), animal('ayam', 1)], kucing: [animal('kucing', 0), animal('kucing', 1)] }
  for (const [kind, cx, cy, q] of [['ayam', 58, 57, 2], ['kucing', 98, 60, 2], ['kucing', 66, 104, 1], ['ayam', 112, 63, 3]]) for (let i = 0; i < q; i++) {
    const x = (cx + Math.random() * 4 - 2) * T, y = (cy + Math.random() * 4 - 2) * T
    critters.push({ kind, hx: x, hy: y, x, y, tx: x, ty: y, wait: Math.random() * 3, flip: 1, m: sprite(beast[kind][0], x, y) })
  }
  const ternak = []
  const syncTernak = () => {
    for (const c of ternak.splice(0)) { scene.remove(c.m); critters.splice(critters.indexOf(c), 1) }
    for (const [kind, q, cx, cy] of [['ayam', s.hewan.ayam, 68, 74], ['sapi', s.hewan.sapi, 76, 75]]) for (let i = 0; i < q; i++) {
      const x = (cx + Math.random() * 4 - 2) * T, y = (cy + Math.random() * 2) * T
      const c = { kind, hx: x, hy: y, x, y, tx: x, ty: y, wait: Math.random() * 3, flip: 1, m: sprite(beast[kind][0], x, y) }
      critters.push(c); ternak.push(c)
    }
  }
  beast.sapi = [cow(0), cow(1)]; syncTernak()
  const dot = (col, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthTest: false })); m.renderOrder = 3; scene.add(m); return m }
  const flies = [...Array(40)].map((_, i) => ({ m: dot(['#ffffff', '#ffd23f', '#ff7aa2', '#9fe0ff'][i % 4], 3, 2), ox: Math.random() * 900, oy: Math.random() * 600, p: Math.random() * 9 }))
  const water = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (tiles[y][x] === 'water' && rnd(x, y, 12) < .14) water.push([x, y])
  const waves = water.map(([x, y]) => { const m = dot('#cfeaff', 6, 1); m.renderOrder = 0; m.material.depthTest = true; m.position.set((x - y) * 16, -((x + y) * 8 + 8), -2000); return { m, p: rnd(x, y, 13) * 6 } })
  const bits = []
  const burst = (x, y, col, n = 10) => { const [X, Y] = iso(x, y); for (let i = 0; i < n; i++) { const m = dot(col, 2, 2); m.position.set(X, -Y + 4, 21000); bits.push({ m, vx: Math.random() * 60 - 30, vy: Math.random() * 60 + 10, t: .6 }) } }
  const lookOf = g => {
    const o = { rambut: g.rambut, ...PAKAIAN[g.topi], ...(PAKAIAN[g.aksesori].kacamata ? { kacamata: 1 } : {}) }
    const b = PAKAIAN[g.baju]
    return [b.col, g.warna, { hat: o.hat, jenis: o.jenis, kacamata: o.kacamata, long: g.rambut === 1, skirt: b.skirt, apron: b.apron, pants: PAKAIAN[g.celana].col }]
  }
  let frames = frameSet(...lookOf(s.gaya)), foto = frames.down[0].toDataURL()
  const ganti = () => { for (const d in frames) for (const c of frames[d]) { const m = cache.get(c); if (m) { m.map.dispose(); m.dispose(); cache.delete(c) } } frames = frameSet(...lookOf(s.gaya)); foto = frames.down[0].toDataURL(); save(); emit() }
  const me = { x: s.x * T + 8, y: s.y * T + 8, dir: 'down', walk: 0, face: [1, 1] }
  const meMesh = sprite(frames.down[0], me.x, me.y)
  const cursor = sprite(canvas(32, 16, (g, r) => { for (let i = 0; i < 16; i += 1) { if (i > 5 && i < 10) continue; const h = i >> 1; r('#fff', 15 - i, h); r('#fff', 16 + i, h); r('#fff', 15 - i, 15 - h); r('#fff', 16 + i, 15 - h) } }), me.x, me.y)
  const plants = new Map()
  const drawPlant = k => {
    if (plants.has(k)) { scene.remove(plants.get(k)); plants.delete(k) }
    const f = s.farm[k]; if (!f?.crop) return
    const [x, y] = k.split(',').map(Number)
    plants.set(k, sprite(crops[f.crop][Math.min(3, Math.floor(f.age / CROPS[f.crop].hari * 3))], x * T + 8, y * T + 8, (x + y) * T + 4))
  }
  for (const k in s.farm) drawPlant(k)
  let dialog = null
  let tool = 0, msg = 'Cangkul rumput di ladangmu, tanam benih, lalu siram.', msgT = 8, shop = false, fishing = 0, dirty = 0
  const say = t => { msg = t; msgT = 4; emit() }
  const emit = () => {
    const at = room ? doors[room.id] : me, tx = Math.floor(at.x / T), ty = Math.floor(me.y / T)
    const area = AREAS.find(a => tx >= a.x && tx < a.x + a.w && ty >= a.y && ty < a.y + a.h)
    const st = STEPS[s.step], t = st && folk.find(n => n.id === st.npc)
    let tujuan = 'Cerita tamat. Nikmati desamu!'
    if (t) {
      const [dx, dy] = iso(t.x - at.x, t.y - at.y), arah = Math.hypot(dx, dy) < 64 ? '📌' : ['➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️', '⬆️', '↗️'][(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]
      if (t.inside) tujuan = `${st.need ? 'Bawa ' + list(st.need, true) + ' ke' : 'Temui'} ${t.nama} di ${ROOMS[shopOf[t.id]].nama} ${room ? (room.keeper?.n === t ? '📌' : '(keluar dulu)') : arah}`
      else tujuan = st.need ? `Bawa ${list(st.need, true)} ke ${t.nama} ${arah}` : `Temui ${t.nama} (${t.kerja}) ${arah}`
    }
    const warga = folk.map(n => ({ foto: portrait(n), nama: n.nama, kerja: n.kerja, hati: hearts(n.id) }))
    const pintu = !room && nearDoor()
    const hint = pintu && JAM[pintu.id] ? `${specOf(pintu.id).nama} · ${buka(pintu.id, s.menit) ? 'Buka' : 'TUTUP'} ${jam(pintu.id)}` : ''
    onHud({ ...s, foto, tool, msg: msgT > 0 ? msg : hint, shop, dialog, tujuan, warga, bab: st ? st.judul : 'Tamat', total: STEPS.length, area: room ? room.r.nama : area?.nama ?? 'Jalan Setapak', tx, ty })
  }
  const save = () => { const at = room ? { x: doors[room.id].x, y: doors[room.id].y + 8 } : me; s.x = Math.floor(at.x / T); s.y = Math.floor(at.y / T); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }
  const add = (n, q = 1) => { s.bag[n] = (s.bag[n] || 0) + q }
  const muat = n => { if (s.bag[n] || Object.keys(s.bag).length < s.slot) return true; say('Ransel penuh! Jual sesuatu atau beli ransel besar di butik.'); return false }
  const spend = n => { if (s.energi < n) { say('Kamu kelelahan. Tidur dulu di rumah.'); return false } s.energi -= n; return true }

  const hearts = id => Math.min(5, Math.floor((s.hati[id] || 0) / 20))
  const list = (need, have) => Object.entries(need).map(([k, q]) => have ? `${k} ${Math.min(s.bag[k] || 0, q)}/${q}` : `${q} ${k}`).join(', ')
  const has = need => Object.entries(need).every(([k, q]) => (s.bag[k] || 0) >= q)
  const take = need => { for (const [k, q] of Object.entries(need)) { s.bag[k] -= q; if (!s.bag[k]) delete s.bag[k] } }
  const like = (id, v) => { s.hati[id] = Math.min(100, (s.hati[id] || 0) + v) }
  // dialog: daftar halaman teks, lalu pilihan di halaman terakhir
  let pages = [], menu = null, who = null
  const show = () => { dialog = who && { nama: who.nama, kerja: who.kerja, hati: hearts(who.id), foto: portrait(who, hearts(who.id) >= 3 && pages.length === 1 ? 'girang' : /[!]/.test(pages[0]) ? 'bicara' : 'senyum'), teks: pages[0], pilihan: pages.length > 1 ? null : menu.map(m => m[0]) }; emit() }
  const speak = (lines, m = back()) => { pages = [...lines]; menu = m; show() }
  const bye = () => { who = null; dialog = null; save(); emit() }
  const back = () => [['Kembali', () => talk(who)], ['Sampai jumpa', bye]]
  function talk(n, greet) {
    who = n
    const st = STEPS[s.step], m = []
    if (st?.npc === n.id) m.push(['❗ Cerita utama', story])
    m.push(['💬 Ngobrol', () => {
      const first = s.obrol[n.id] !== s.hari; s.obrol[n.id] = s.hari; if (first) like(n.id, 6)
      const extra = hearts(n.id) >= 3 ? ['Jujur saja, aku senang kamu tinggal di sini.'] : []
      const news = s.step >= 24 ? 'Menara lonceng sedang ramai dibicarakan!' : s.step >= 8 ? 'Sudah dengar soal keping lonceng itu?' : 'Semoga betah di Sagara.'
      speak([n.obrol[(s.hari + (first ? 0 : 1)) % n.obrol.length], news, ...extra])
    }])
    m.push(['🛠️ Tanya pekerjaan', () => speak([`Aku ${n.kerja.toLowerCase()}. ${n.tugas}`])])
    m.push(['📦 Ada yang bisa dibantu?', () => {
      const [item, q, upah] = n.minta
      if (s.bantu[n.id] === s.hari) return speak(['Hari ini sudah cukup. Besok mampir lagi, ya.'])
      speak([`Aku butuh ${q} ${item}. Upahnya ${upah} koin.`], [
        ...(has({ [item]: q }) ? [[`Serahkan ${q} ${item}`, () => { take({ [item]: q }); s.uang += upah; s.bantu[n.id] = s.hari; like(n.id, 15); speak([`Terima kasih banyak! Ini ${upah} koin.`]) }]] : []),
        ...back()])
    }])
    m.push(['🎁 Beri hadiah', () => {
      if (s.beri[n.id] === s.hari) return speak(['Sudah, sudah. Satu hadiah sehari cukup.'])
      const items = Object.keys(s.bag)
      if (!items.length) return speak(['Tasmu kosong. Tidak apa-apa, kedatanganmu sudah cukup.'])
      speak(['Wah, apa itu?'], [...items.map(it => [`${it} (${s.bag[it]})`, () => {
        take({ [it]: 1 }); s.beri[n.id] = s.hari; const fav = it === n.suka; like(n.id, fav ? 20 : 8)
        speak([fav ? `${it}! Ini kesukaanku. Kamu tahu saja!` : `Terima kasih untuk ${it.toLowerCase()}-nya.`])
      }]), ...back()])
    }])
    if (n.id === 'lestari') m.push(['💊 Periksa (30 koin)', () => { if (s.uang < 30) return speak(['Bawa 30 koin dulu, ya.']); s.uang -= 30; s.energi = 100; speak(['Minum ini. Tenagamu penuh lagi!']) }])
    if (n.id === 'rani') m.push(['🍞 Beli roti (20 koin)', () => { if (s.uang < 20) return speak(['Uangmu belum cukup.']); if (!muat('Roti')) return; s.uang -= 20; add('Roti'); speak(['Masih hangat! Rotinya sudah masuk ranselmu.']) }])
    if (n.id === 'tono') m.push(['🏗️ Bangun & upgrade', builder])
    if (n.id === 'slamet') m.push(['🐔 Beli hewan', seller])
    if (n.id === 'ratih') m.push(['🛒 Beli benih & pakan', () => { bye(); shop = { jenis: 'benih' }; emit() }])
    if (PEMBELI[n.id]) m.push(['💰 Jual barang', () => { bye(); shop = { jenis: 'jual', who: n.id }; emit() }])
    if (n.id === 'sinta') m.push(['👕 Beli pakaian & ransel', () => { bye(); shop = { jenis: 'butik' }; emit() }])
    if (n.id === 'tini') m.push(['🍛 Pesan makanan', () => { bye(); shop = { jenis: 'warung' }; emit() }])
    m.push(['Sampai jumpa', bye])
    const h = s.menit / 60, salam = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
    speak([greet ?? `${salam}! Ada apa?`], m)
  }
  const syarat = o => `${o.koin} koin, ${list(o.bahan)}`
  const bayar = o => { if (s.uang < o.koin || !has(o.bahan)) { speak([`Bahannya belum cukup. Perlu ${syarat(o)}.`, `Kamu punya ${s.uang} koin, ${list(o.bahan, true)}.`]); return false } s.uang -= o.koin; take(o.bahan); return true }
  const clearLot = h => { for (let j = h.y + 1; j <= h.y + h.h; j++) for (let i = h.x; i < h.x + h.w; i++) { const k = i + ',' + j; if (s.farm[k]) { delete s.farm[k]; drawPlant(k); if (plots.has(k)) { scene.remove(plots.get(k)); plots.delete(k); tiles[j][i] = 'grass' } } } }
  function builder() {
    const m = []
    const next = RUMAH[s.rumah + 1]
    if (next) m.push([`🏠 Rumah tingkat ${s.rumah + 1} (${syarat(next)})`, () => { if (!bayar(next)) return; s.rumah++; styleHome(); clearLot(home); addBuilding(home); doors.rumah.x = (home.x + home.w / 2) * T; speak(['Selesai! Rumahmu lebih luas sekarang. Coba lihat dalamnya.']) }])
    for (const id in KANDANG) if (!s.kandang[id]) { const k = KANDANG[id]; m.push([`${id.endsWith('ayam') ? '🐔' : '🐄'} ${k.nama} (${syarat(k)})`, () => { if (!bayar(k)) return; s.kandang[id] = 1; clearLot(k); addBuilding(k); kandangDoor(id); speak([`${k.nama} sudah berdiri di selatan jalan, timur ladangmu!`, 'Beli hewannya lewat Pak Slamet.']) }]) }
    speak([m.length ? 'Mau bangun apa? Bahan dan koin dibayar di muka.' : 'Semua sudah kubangun. Mantap sekali ladangmu!'], [...m, ...back()])
  }
  function seller() {
    const m = Object.entries(HEWAN).map(([a, h]) => [`${h.nama} (${h.harga} koin) · punya ${s.hewan[a]}/${h.maks}`, () => {
      if (!s.kandang[h.kandang]) return speak([`Bangun ${KANDANG[h.kandang].nama} dulu lewat Tono.`])
      if (s.hewan[a] >= h.maks) return speak(['Kandangmu sudah penuh.'])
      if (s.uang < h.harga) return speak(['Uangmu belum cukup.'])
      s.uang -= h.harga; s.hewan[a]++; syncTernak(); speak([`${h.nama} barumu sudah diantar ke kandang. Jangan lupa beri pakan!`])
    }])
    speak(['Hewan sehat, diberi pakan, besoknya menghasilkan.'], [...m, ...back()])
  }
  function story() {
    const st = STEPS[s.step], n = who
    if (st.need && !has(st.need)) return speak([`Untuk cerita ini aku perlu ${list(st.need)}.`, `Yang sudah kamu punya: ${list(st.need, true)}.`])
    if (st.need) take(st.need)
    speak(st.text, [['Lanjut', () => {
      const upah = 40 + st.bab * 20; s.step++; s.uang += upah; like(n.id, 10)
      const next = STEPS[s.step]
      say(!next ? 'Cerita utama tamat! 🎉' : next.bab !== st.bab ? `${CHAPTERS[next.bab].judul} dimulai! +${upah} koin` : `Tujuan baru. +${upah} koin`)
      bye()
    }]])
  }
  const advance = () => { if (pages.length > 1) { pages.shift(); show() } }
  const front = () => [Math.floor(me.x / T) + me.face[0], Math.floor(me.y / T) + me.face[1]]
  function sleep(pingsan) {
    if (pingsan && room?.id !== 'rumah') { leave(); enter('rumah') }
    s.hari++; s.menit = 360; s.energi = pingsan ? 60 : 100
    for (const k in s.farm) {
      const f = s.farm[k], [x, y] = k.split(',').map(Number)
      if (f.crop && f.wet) f.age++
      if (f.wet) { f.wet = false; retile(x, y, 'soil') }
      drawPlant(k)
    }
    const bayar = Object.entries(s.kirim).reduce((t, [n, q]) => t + harga(n, 'kotak', s.hari) * q, 0); s.uang += bayar; s.kirim = {}; s.kenyang = Math.max(0, s.kenyang - 20); segarkan()
    for (const a in HEWAN) if (s.diberi[a] === s.hari - 1) s.hasil[a] = s.hewan[a]
    s.hujan = Math.random() < .35 || s.hari === 2
    if (s.hujan) rainWater()
    teleport(); say(bayar ? `Hari ${s.hari}. Kotak jual membayar ${bayar} koin!` : `Hari ${s.hari} dimulai.`); save()
  }
  const rainWater = () => { for (const k in s.farm) { const [x, y] = k.split(',').map(Number); s.farm[k].wet = true; retile(x, y, 'wet') } }
  function act() {
    if (dialog) return advance()
    if (shop || fishing) return
    if (!room) {
      if (Math.hypot(me.x - 59.5 * T, me.y - 56.5 * T) < 26) { shop = { jenis: 'jual', who: 'kotak' }; api.keys.clear(); return emit() }
      const [fx, fy] = front()
      const b = buah.filter(b => s.dipetik[b.k] !== s.hari).map(b => [Math.hypot((b.x + .5) * T - me.x, (b.y + .5) * T - me.y), b]).filter(a => a[0] < 27).sort((a, b) => a[0] - b[0])[0]?.[1]
      if (b) {
        const item = { apel: 'Apel', jeruk: 'Jeruk', bunga: 'Bunga' }[b.kind], q = b.kind === 'bunga' ? 1 : 3
        if (!muat(item)) return
        add(item, q); s.dipetik[b.k] = s.hari; segarkan(); burst((b.x + .5) * T, (b.y + .5) * T, '#ffe14a', 14); say(`+${q} ${item}`); save(); return
      }
    }
    if (room) {
      const k = room.keeper
      if (k && Math.hypot(k.x - me.x, k.y - me.y) < 44) { api.keys.clear(); return talk(k.n) }
      if (room.r.cave) {
        if (room.stairs && Math.hypot(me.x - room.stairs.x, me.y - room.stairs.y) < 30) return enter('gua', room.r.cave + 1)
        const hit = [...room.ores].map(([key, o]) => [Math.hypot(o.x * T + 8 - me.x, o.y * T + 8 - me.y), key, o]).filter(a => a[0] < 28).sort((a, b) => a[0] - b[0])[0]
        if (hit && TOOLS[tool].id !== 'beliung') return say('Pakai beliung (7) untuk menambang.')
        if (hit && !muat({ rock: 'Batu', ore: 'Emas', kristal: 'Kristal' }[hit[2].type])) return
        if (hit && spend(3)) {
          const [, key, o] = hit
          if (--o.hp <= 0) {
            inScene.remove(o.mesh); room.ores.delete(key); room.solid.delete(key); s.gua.pecah.push(o.key)
            const [item, q] = { rock: ['Batu', 2], ore: ['Emas', 1], kristal: ['Kristal', 1] }[o.type]; add(item, q); say(`+${q} ${item}`); save()
          } else { o.mesh.position.x += 2; setTimeout(() => (o.mesh.position.x -= 2), 90) }
          emit(); return
        }
        if (me.y > (room.h - 2) * T) return leave()
        return
      }
      const R = room.r, dekat = (p, d = 34) => p && Math.hypot(me.x - (p[0] + .5) * T, me.y - (p[1] + .5) * T) < d
      if (me.y > (room.h - 1.6) * T && Math.abs(me.x - room.doorX) < 24) return leave()
      if (R.bed && dekat([R.bed[0], R.bed[1] + .5])) return sleep(false)
      if (dekat(R.stove)) {
        const bahan = ['Telur', 'Susu', 'Lobak', 'Jagung'].find(i => s.bag[i])
        if (!bahan) return say('Perlu Telur, Susu, Lobak, atau Jagung untuk memasak.')
        take({ [bahan]: 1 }); s.energi = Math.min(100, s.energi + 35); say(`Kamu memasak ${bahan}. Tenaga +35.`); save(); return
      }
      if (dekat(R.bath, 40)) { if (s.mandi === s.hari) return say('Cukup sekali berendam sehari.'); s.mandi = s.hari; s.energi = Math.min(100, s.energi + 25); say('Segar! Tenaga +25.'); save(); return }
      if (R.animal) {
        const a = R.animal, H_ = HEWAN[a], n = s.hewan[a]
        if (!n) return say('Belum ada hewan. Beli lewat Pak Slamet.')
        if (s.hasil[a]) { if (!muat(H_.hasil)) return; add(H_.hasil, s.hasil[a]); say(`+${s.hasil[a]} ${H_.hasil}`); s.hasil[a] = 0; save(); return }
        if (dekat(R.trough, 60)) {
          if (s.diberi[a] === s.hari) return say('Hari ini sudah diberi pakan.')
          if (s.pakan < n) return say(`Pakan kurang (${s.pakan}/${n}). Beli di toko Bu Ratih.`)
          s.pakan -= n; s.diberi[a] = s.hari; say(`${n} ${H_.nama.toLowerCase()} kenyang. Besok ada ${H_.hasil}.`); save(); return
        }
        return say('Dekati palung untuk memberi pakan.')
      }
      return say(R.bed ? 'Dekati kasur untuk tidur.' : R.nama)
    }
    const [x, y] = front(), k = x + ',' + y, o = objs.get(k), f = s.farm[k], t = tiles[y]?.[x], id = TOOLS[tool].id
    const n = folk.filter(n => !n.inside).map(n => [Math.hypot(n.x - me.x, n.y - me.y), n]).filter(a => a[0] < 28).sort((a, b) => a[0] - b[0])[0]?.[1]
    if (n) { api.keys.clear(); return talk(n) }
    const d = nearDoor()
    if (d) return enter(d.id)
    if (f?.crop && f.age >= CROPS[f.crop].hari) { if (!muat(CROPS[f.crop].nama)) return; add(CROPS[f.crop].nama); burst(x * T + 8, y * T + 8, '#ffe14a', 16); say(`Panen ${CROPS[f.crop].nama}!`); f.crop = null; drawPlant(k) }
    else if (id === 'cangkul') { if (t === 'grass' && !o && !solid.has(k) && spend(2)) { s.farm[k] = { crop: null, age: 0, wet: s.hujan }; retile(x, y, s.hujan ? 'wet' : 'soil'); burst(x * T + 8, y * T + 8, '#a26f46') } }
    else if (id === 'siram') { if (f && !f.wet && spend(1)) { f.wet = true; retile(x, y, 'wet'); burst(x * T + 8, y * T + 8, '#8fd0ff', 14) } }
    else if (CROPS[id]) {
      if (!f) say('Cangkul tanahnya dulu.')
      else if (!f.crop) { if (s.seeds[id] > 0) { s.seeds[id]--; f.crop = id; f.age = 0; drawPlant(k) } else say('Benih habis. Beli di toko desa (arah timur).') }
    } else if (id === 'kapak' || id === 'beliung') {
      const ok = o && (id === 'kapak' ? ['tree', 'palm', 'stump'] : ['rock', 'ore']).includes(o.type)
      if (ok && !muat({ tree: 'Kayu', palm: 'Kayu', stump: 'Kayu', rock: 'Batu', ore: 'Emas' }[o.type])) return
      if (ok && spend(3)) {
        burst(x * T + 8, y * T + 8, id === 'kapak' ? '#c89058' : '#cfcac2')
        if (--o.hp > 0) { meshes.get(k).position.x += 2; setTimeout(() => meshes.get(k) && (meshes.get(k).position.x -= 2), 90) }
        else {
          scene.remove(meshes.get(k)); meshes.get(k).visible = false; meshes.delete(k); objs.delete(k); s.removed.push(k)
          const [item, q] = { tree: ['Kayu', 4], palm: ['Kayu', 3], stump: ['Kayu', 1], rock: ['Batu', 2], ore: ['Emas', 1] }[o.type]
          add(item, q); say(`+${q} ${item}`)
        }
      }
    } else if (id === 'pancing') {
      if (t !== 'water') say('Hadap ke air dulu.')
      else if (spend(4)) { fishing = 1.2 + Math.random() * 2; say('Menunggu ikan...') }
    }
    save(); emit()
  }
  let berhenti = false
  const api = {
    act,
    select: i => { tool = i; emit() },
    buy: id => { const c = CROPS[id]; if (s.uang >= c.benih) { s.uang -= c.benih; s.seeds[id]++; save(); emit() } else say('Uang belum cukup.') },
    sell: () => { let total = 0; for (const n in s.bag) total += harga(n, 'ratih', s.hari) * s.bag[n]; s.bag = {}; s.uang += total; say(total ? `Terjual ${total} koin.` : 'Tas kosong.'); save() },
    closeShop: () => { shop = null; emit() },
    jual: (item, semua) => {
      if (shop?.jenis !== 'jual' || !s.bag[item]) return
      const q = semua ? s.bag[item] : 1
      if (PEMBELI[shop.who].kirim) s.kirim[item] = (s.kirim[item] || 0) + q
      else { const t = harga(item, shop.who, s.hari) * q; s.uang += t; say(`Terjual ${q} ${item}: +${t} koin`) }
      take({ [item]: q }); save(); emit()
    },
    makan: item => { const v = ITEMS[item]?.[2]; if (!v || !s.bag[item]) return; take({ [item]: 1 }); s.kenyang = Math.min(100, s.kenyang + v); s.energi = Math.min(100, s.energi + Math.round(v / 2)); say(`Makan ${item}. Kenyang +${v}.`); save() },
    pesan: item => { const h = MENU[item]; if (!muat(item)) return; if (s.uang < h) return say('Uang belum cukup.'); s.uang -= h; add(item); say(`${item} masuk ransel.`); save() },
    beliBaju: id => { const p = PAKAIAN[id]; if (!s.punya.includes(id)) { if (s.uang < p.harga) return say('Uang belum cukup.'); s.uang -= p.harga; s.punya.push(id) } s.gaya[p.slot] = id; ganti() },
    pakai: (k, v) => { s.gaya[k] = v; ganti() },
    ransel: () => { const next = s.slot === 12 ? [24, 500] : s.slot === 24 ? [36, 1500] : null; if (!next) return; if (s.uang < next[1]) return say('Uang belum cukup.'); s.uang -= next[1]; s.slot = next[0]; say(`Ranselmu sekarang ${s.slot} slot.`); save() },
    pakan: () => { if (s.uang >= 5) { s.uang -= 5; s.pakan++; save(); emit() } else say('Uang belum cukup.') },
    cuaca: () => { s.hujan = !s.hujan; if (s.hujan) rainWater(); say(s.hujan ? 'Hujan turun. Tanaman ikut tersiram.' : 'Langit cerah kembali.'); save() },
    next: advance, bye, pick: i => { if (dialog?.pilihan) menu[i][1]() },
    reset: () => { try { localStorage.removeItem(KEY) } catch {} location.reload() },
    keys: new Set(),
    jeda: v => { berhenti = v; api.keys.clear() },
    map: c => {
      const g = c.getContext('2d'), sc = c.width / gcv.width
      g.drawImage(gcv, 0, 0, c.width, c.height)
      const dot = (x, y, col, r) => { const [X, Y] = iso(x, y); g.fillStyle = col; g.fillRect((X / 8 + H * 2) * sc - r / 2, Y / 8 * sc - r / 2, r, r) }
      for (const [k, o] of objs) if (o.type === 'tree') { const [x, y] = k.split(',').map(Number); dot(x * T, y * T, '#1f4d2a', 2) }
      for (const h of HOUSES) dot((h.x + h.w / 2) * T, (h.y + h.h / 2) * T, h.roof, 9)
      for (const n of folk) dot(n.x, n.y, '#ffe14a', 3)
      const t = folk.find(n => n.id === STEPS[s.step]?.npc); if (t) dot(t.x, t.y, '#ff2d2d', 8)
      const at = room ? doors[room.id] : me; dot(at.x, at.y, '#fff', 6)
    },
  }
  const down = e => {
    if (berhenti) return
    const k = e.key.toLowerCase()
    if (k.startsWith('arrow') || k === ' ') e.preventDefault()
    if ((k === ' ' || k === 'e') && !e.repeat) act()
    else if (k >= '1' && k <= '8') api.select(+k - 1)
    else api.keys.add(k)
  }
  const up = e => api.keys.delete(e.key.toLowerCase())
  const blur = () => api.keys.clear()
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur)

  const free = (x, y) => [[-5, -5], [5, -5], [-5, 0], [5, 0]].every(([dx, dy]) => {
    const tx = Math.floor((x + dx) / T), ty = Math.floor((y + dy) / T), k = tx + ',' + ty
    if (room) return tx >= 0 && ty >= 0 && tx < room.w && ty < room.h && !room.solid.has(k) && !(room.keeper && Math.hypot(x - room.keeper.x, y - room.keeper.y) < 12)
    return tx >= 0 && ty >= 0 && tx < W && ty < H && tiles[ty][tx] !== 'water' && !solid.has(k) && !objs.has(k)
  })
  let vw = 0, vh = 0, baseZoom = 2
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight, zoom = Math.max(2, Math.round(Math.min(w, h) / 250))
    renderer.setPixelRatio(1); renderer.setSize(w, h)
    renderer.domElement.style.imageRendering = 'pixelated'
    vw = w / zoom; vh = h / zoom; baseZoom = zoom
    cam.left = -vw / 2; cam.right = vw / 2; cam.top = vh / 2; cam.bottom = -vh / 2; cam.updateProjectionMatrix()
  }
  addEventListener('resize', resize); resize()
  const night = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#0b1040', transparent: true, opacity: 0, depthTest: false }))
  night.renderOrder = 4; scene.add(night)

  const clearCol = new THREE.Color()
  const rainGeo = new THREE.PlaneGeometry(1, 9), rainMat = new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: .65, depthTest: false })
  const drops = [...Array(260)].map(() => { const m = new THREE.Mesh(rainGeo, rainMat); m.rotation.z = -.22; m.renderOrder = 7; scene.add(m); return { m, x: Math.random(), y: Math.random(), v: .8 + Math.random() * .7 } })
  const splash = [...Array(70)].map(() => { const m = dot('#dff0ff', 4, 1); return { m, t: Math.random() } })
  const art_ = art
  const puffs = [...Array(48)].map((_, i) => { const m = dot('#e8e4dc', 6, 6); m.renderOrder = 2; return { m, i: Math.floor(i / 6), p: (i % 6) / 6 } })
  let lapar = 0, last = performance.now(), raf, hudT = 0, camX = null, camY = null
  const loop = now => {
    const dt = berhenti ? 0 : Math.min(.05, (now - last) / 1000); last = now
    const K = api.keys
    let sx = (K.has('d') || K.has('arrowright') ? 1 : 0) - (K.has('a') || K.has('arrowleft') ? 1 : 0)
    let sy = (K.has('s') || K.has('arrowdown') ? 1 : 0) - (K.has('w') || K.has('arrowup') ? 1 : 0)
    if (shop || dialog) sx = sy = 0
    if (sx || sy) {
      fishing = 0
      // arah layar -> arah dunia
      let dx = sy + sx / 2, dy = sy - sx / 2; const len = Math.hypot(dx, dy); dx /= len; dy /= len
      const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4
      me.face = [Math.round(Math.cos(a)), Math.round(Math.sin(a))]
      me.dir = sx ? (sx > 0 ? 'right' : 'left') : sy > 0 ? 'down' : 'up'
      const sp = (K.has('shift') ? 140 : 85) * (s.kenyang <= 0 ? .65 : 1) * dt
      if (free(me.x + dx * sp, me.y)) me.x += dx * sp
      if (free(me.x, me.y + dy * sp)) me.y += dy * sp
      me.walk += dt * (K.has('shift') ? 13 : 9)
      if (room) {
        if (room.stairs && Math.hypot(me.x - room.stairs.x, me.y - room.stairs.y) < 14) enter('gua', room.r.cave + 1)
        else if (dy > 0 && me.y > (room.h - 1) * T && Math.abs(me.x - room.doorX) < 22) {
          me.x += Math.sign(room.doorX - me.x) * Math.min(Math.abs(room.doorX - me.x), 70 * dt)
          if (me.y > (room.h - .45) * T && Math.abs(me.x - room.doorX) < 9) leave()
        }
      }
      else { const d = nearDoor(); if (d && dy < 0 && Math.abs(d.x - me.x) < 10 && me.y - d.y < 4) enter(d.id) }
    } else me.walk = 0
    const fr = frames[me.dir][me.walk ? 1 + Math.floor(me.walk) % 4 : 0]
    meMesh.material = mats(fr); place(meMesh, fr, me.x, me.y, me.x + me.y, me.walk || Math.sin(now / 500) < .6 ? 0 : 1)
    const [fx, fy] = front(); cursor.position.set((fx - fy) * T, -((fx + fy) * 8 + 8), -1000)
    moveFolk(dt, now)
    if (!room) loadGround(cam.position.x, -cam.position.y, vw, vh)
    cursor.visible = !room
    if (room) for (const a of animals) {
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy)
      if (d > 2) { const v = (a.kind === 'sapi' ? 10 : 18) * dt, nx = a.x + dx / d * v, ny = a.y + dy / d * v; if (free(nx, ny)) { a.x = nx; a.y = ny } else { a.tx = a.x; a.ty = a.y } }
      else if ((a.wait -= dt) <= 0) { a.wait = 1 + Math.random() * 3; a.tx = (1 + Math.random() * (room.w - 2)) * T; a.ty = (3.5 + Math.random() * (room.h - 5)) * T }
      const im = (a.kind === 'sapi' ? cowArt : beast.ayam)[d > 2 ? Math.floor(now / 200) % 2 : 0]
      a.m.material = mats(im); a.m.geometry = geo(im); place(a.m, im, a.x, a.y); a.m.scale.x = dx - dy >= 0 ? 1 : -1
    }
    renderer.setClearColor(clearCol.setStyle(room?.r.cave ? '#0d0812' : '#2f6aa3', THREE.LinearSRGBColorSpace))
    if (room?.keeper) {
      const k = room.keeper
      if (!k.n.inside) { inScene.remove(k.mesh); k.mesh.visible = false; room.keeper = null; say('Sudah waktunya tutup.') }
      else {
        const talking = dialog && who === k.n, near = Math.hypot(k.x - me.x, k.y - me.y) < 40
        const nx = room.r.at[0] * T + 8 + (talking || near ? 0 : Math.sin(now / 1400) * 18), moving = Math.abs(nx - k.x) > .1
        const d = talking || near ? facing(me.x - k.x, me.y - k.y) : moving ? facing(nx - k.x, 0) : 'down'
        k.x = nx; const c = k.n.fr[d][moving ? 1 + Math.floor(now / 160) % 4 : 0]; k.mesh.material = mats(c); place(k.mesh, c, k.x, k.y)
      }
    }
    const goal = folk.find(n => n.id === STEPS[s.step]?.npc)
    mark.visible = !!goal; if (goal) { const [X, Y] = iso(goal.x, goal.y - (goal.inside ? 24 : 0)); mark.position.set(X, -(Y - 61 + Math.sin(now / 200) * 2), 22200) }
    for (const c of critters) {
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy)
      if (d > 1) { const nx = c.x + dx / d * 18 * dt, ny = c.y + dy / d * 18 * dt; if (walkable(Math.floor(nx / T), Math.floor(ny / T))) { c.x = nx; c.y = ny; c.flip = dx - dy > 0 ? 1 : -1 } else { c.tx = c.x; c.ty = c.y } }
      else if ((c.wait -= dt) <= 0) { c.wait = Math.random() * 2; c.tx = c.hx + Math.random() * 80 - 40; c.ty = c.hy + Math.random() * 80 - 40 }
      const im = beast[c.kind][d > 1 ? Math.floor(now / 140) % 2 : 0]
      c.m.material = mats(im); place(c.m, im, c.x, c.y); c.m.scale.x = c.flip
      if (c.kind === 'sapi') c.m.visible = !s.hujan
    }
    for (const t of swaying) t.m.position.x = t.x + Math.round(Math.sin(now / 900 + t.p) * .7)
    for (const w of waves) { const v = Math.sin(now / 600 + w.p); w.m.visible = v > .2; w.m.scale.x = .4 + v }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t -= dt; b.vy -= 160 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; if (b.t <= 0) { scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); bits.splice(i, 1) } }
    if (fishing > 0) { fishing -= dt; if (fishing <= 0) { fishing = 0; const fish = me.y / T > 100 ? 'Ikan Laut' : 'Ikan Danau'; if (Math.random() < .75) { if (muat(fish)) { add(fish); say(`Dapat ${fish}!`) } } else say('Ikannya lepas.'); save() } }
    if (!dialog && !shop) {
      s.menit += dt * 1.6; s.kenyang = Math.max(0, s.kenyang - dt * .09)
      if (s.kenyang <= 0) s.energi = Math.max(0, s.energi - dt * .25)
      if (s.kenyang < 20 && now - lapar > 45000) { lapar = now; say('Perutmu keroncongan. Makan dari ransel atau mampir ke warung.') }
    }
    if (s.menit >= 1440) sleep(true)
    // kamera berhenti di tepi peta
    // kamera mengikuti dengan halus
    const [mx, my] = iso(me.x, me.y), k = 1 - Math.exp(-dt * 9)
    camX = camX === null ? mx : camX + (mx - camX) * k; camY = camY === null ? my : camY + (my - camY) * k
    cam.position.x = Math.round(camX); cam.position.y = -Math.round(camY)
    if (room) {
      const [rx, ry] = iso(me.x, me.y)
      if (room.r.cave) { cam.position.x = Math.round(rx); cam.position.y = -Math.round(ry - 8); dark.position.set(rx, -(ry - 10), 9500) }
      else { cam.position.x = (room.w - room.h) * 8; cam.position.y = -((room.w + room.h) * 4 - 20) - (dialog ? 40 : 0) }
    }
    const h = s.menit / 60
    const malam = h < 17 ? 0 : Math.min(.55, (h - 17) / 6)
    night.material.opacity = room ? 0 : Math.max(malam, s.hujan ? .26 : 0)
    night.material.color.set(s.hujan && malam < .26 ? '#3a4a66' : '#0b1040')
    lightMat.opacity = Math.min(1, malam * 2.2 + (s.hujan ? .25 : 0))
    const petir = s.hujan && !room && now % 11000 < 90
    if (petir) { night.material.color.set('#e8f0ff'); night.material.opacity = .5 }
    const vis = s.hujan && !room
    for (const d of drops) { d.m.visible = vis; if (!vis) continue; d.y = (d.y + d.v * dt * 1.6) % 1; d.x = (d.x + dt * .25 * d.v) % 1; d.m.position.set(cam.position.x + (d.x - .5) * (vw + 60), cam.position.y + (.5 - d.y) * (vh + 20), 21700) }
    for (const p of splash) { p.t += dt * 3; if (p.t > 1) { p.t = 0; p.m.position.set(cam.position.x + (Math.random() - .5) * vw, cam.position.y + (Math.random() - .5) * vh, 21400) } p.m.visible = vis; p.m.scale.x = .3 + p.t * 1.6 }
    for (const p of puffs) { const c = chimneys[p.i]; if (!c) { p.m.visible = false; continue } const t = (now / 3200 + p.p + c.t) % 1; p.m.position.set(c.x + t * 18 + Math.sin(t * 9) * 3, c.y + t * 38, 20500); p.m.scale.setScalar(.6 + t * 1.4); p.m.material.opacity = .75 * (1 - t); p.m.visible = !room }
    for (const a of anim) a.m.material = mats(a.frames[Math.floor(now / 130) % 4])
    night.position.set(cam.position.x, cam.position.y, 21500); night.scale.set(vw + 4, vh + 4, 1)
    const dusk = s.menit > 1080
    flies.forEach((f, i) => {
      const x = cam.position.x + ((f.ox + now / 60 + Math.sin(now / 700 + f.p) * 30) % (vw + 40)) - vw / 2 - 20
      const y = cam.position.y + Math.sin(now / 900 + f.p * 3) * 25 + (f.oy % vh) - vh / 2
      f.m.position.set(x, y, 21600); f.m.material.color.set(dusk ? '#e9ff7a' : ['#ffffff', '#ffd23f', '#ff7aa2', '#9fe0ff'][i % 4]); f.m.scale.x = dusk ? .7 : .4 + Math.abs(Math.sin(now / 90 + f.p))
      f.m.visible = !room && !s.hujan && i < (dusk ? 40 : 14) && (!dusk || Math.sin(now / 300 + f.p) > -.3)
    })
    msgT -= dt; hudT -= dt; dirty += dt
    if (hudT <= 0) { hudT = .2; emit() }
    if (dirty > 5) { dirty = 0; save() }
    const zoom = room ? Math.max(1, Math.min(5, Math.floor(room.r.cave ? baseZoom : Math.min(host.clientWidth / ((room.w + room.h) * 16 + 12), host.clientHeight / 260)))) : 0
    const want = room ? (vw * baseZoom) / zoom : vw
    cam.zoom = vw / want; cam.updateProjectionMatrix()
    renderer.render(room ? inScene : scene, cam)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  api.destroy = () => { cancelAnimationFrame(raf); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); removeEventListener('resize', resize); renderer.dispose(); renderer.domElement.remove() }
  return api
}
