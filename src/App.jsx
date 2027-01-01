import { useEffect, useRef, useState } from 'react'
import { createGame, TOOLS } from './game'
import Judul from './Judul'
import { CROPS } from './art'
import { ITEMS, MENU, PEMBELI, harga, PAKAIAN, WARNA_RAMBUT } from './items'

export default function App() {
  const host = useRef(), game = useRef(), map = useRef()
  const [h, setHud] = useState(null)
  const [big, setBig] = useState(false)
  const [book, setBook] = useState(false)
  const [tas, setTas] = useState(null)
  const [lama] = useState(() => { try { return !!localStorage.getItem('lembah-sagara-v1') } catch { return false } })
  const [judul, setJudul] = useState(() => { try { const langsung = sessionStorage.getItem('sagara-langsung'); sessionStorage.removeItem('sagara-langsung'); return !langsung } catch { return true } })
  const [yakin, setYakin] = useState(false)
  useEffect(() => { game.current = createGame(host.current, setHud); game.current.jeda(judul); return () => game.current.destroy() }, [])
  const mulai = () => { setJudul(false); game.current.jeda(false) }
  const baru = () => { try { sessionStorage.setItem('sagara-langsung', '1') } catch {} game.current.reset() }
  useEffect(() => { if (big && map.current) game.current.map(map.current) }, [big, h])
  const g = () => game.current
  const hold = k => ({
    onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); g().keys.add(k) },
    onPointerUp: () => g().keys.delete(k), onPointerCancel: () => g().keys.delete(k), onLostPointerCapture: () => g().keys.delete(k),
  })
  const jam = h && `${String(Math.floor(h.menit / 60)).padStart(2, '0')}:${String(Math.floor(h.menit % 60 / 10) * 10).padStart(2, '0')}`
  return (
    <div className="wrap">
      <div ref={host} className="screen" />
      {judul && <Judul lama={lama} mulai={mulai} baru={baru} yakin={yakin} setYakin={setYakin} />}
      {h && !judul && <>
        <div className="panel info">
          <b>Hari {h.hari} · {jam}</b><span>💰 {h.uang} · ⚡ {Math.round(h.energi)} · 🍚 {Math.round(h.kenyang)}</span><span>📍 {h.area}</span>
          <span className="goal">⭐ {h.tujuan}</span>
        </div>
        <div className="panel side">
          <button onClick={() => setBig(!big)}>🗺️<span> Peta</span></button>
          <button title="Ubah cuaca" onClick={e => { g().cuaca(); e.currentTarget.blur() }}>{h.hujan ? '🌧️' : '☀️'}<span> {h.hujan ? 'Hujan' : 'Cerah'}</span></button>
          <button onClick={e => { setBook(true); e.currentTarget.blur() }}>📖<span> Jurnal</span></button>
          <button onClick={e => { setTas('barang'); e.currentTarget.blur() }}>🎒<span> Ransel</span></button>
        </div>
        {h.msg && <div className="panel msg">{h.msg}</div>}
        <div className="bar">
          {TOOLS.map((t, i) => <button key={t.id} className={i === h.tool ? 'on' : ''} title={t.nama} onClick={e => { g().select(i); e.currentTarget.blur() }}>
            <span>{t.ikon}</span><small>{t.id in h.seeds ? h.seeds[t.id] : t.nama}</small></button>)}
        </div>
        <div className="pad">
          <button className="u" {...hold('w')}>▲</button><button className="l" {...hold('a')}>◀</button>
          <button className="r" {...hold('d')}>▶</button><button className="d" {...hold('s')}>▼</button>
        </div>
        <button className="action" onClick={e => { g().act(); e.currentTarget.blur() }}>Aksi</button>
        {h.dialog && <div className="talk panel">
          <div className="who"><img className="face" src={h.dialog.foto} alt={h.dialog.nama} /><div><b>{h.dialog.nama}</b><small>{h.dialog.kerja}</small><small>{'❤️'.repeat(h.dialog.hati) + '🤍'.repeat(5 - h.dialog.hati)}</small></div></div>
          <p>{h.dialog.teks}</p>
          <div className="choices">{h.dialog.pilihan
            ? h.dialog.pilihan.map((c, i) => <button key={c} onClick={e => { e.currentTarget.blur(); g().pick(i) }}>{c}</button>)
            : <button onClick={e => { e.currentTarget.blur(); g().next() }}>Lanjut ▶</button>}</div>
        </div>}
        {book && <div className="modal" onClick={() => setBook(false)}><div className="panel box">
          <h3>{h.bab}</h3>
          <div>Langkah cerita: {h.step}/{h.total}</div>
          <progress value={h.step} max={h.total} />
          <div>⭐ {h.tujuan}</div>
          <h3>Warga Sagara</h3>
          {h.warga.map(w => <div className="row" key={w.nama}><img src={w.foto} alt="" /><b>{w.nama}</b> · {w.kerja} {'❤️'.repeat(w.hati)}</div>)}
          <button onClick={() => setBook(false)}>Tutup</button>
        </div></div>}
        {tas && <div className="modal" onClick={() => setTas(null)}><div className="panel box wide" onClick={e => e.stopPropagation()}>
          <div className="tabs">{[['barang', '🎒 Barang'], ['alat', '🧰 Perlengkapan'], ['gaya', '👕 Kostum']].map(([id, n]) => <button key={id} className={tas === id ? 'on' : ''} onClick={() => setTas(id)}>{n}</button>)}</div>
          {tas === 'barang' && <><small>{Object.keys(h.bag).length}/{h.slot} slot · ketuk makanan untuk memakannya</small>
            <div className="grid">{Array.from({ length: Math.max(h.slot, Object.keys(h.bag).length) }, (_, i) => { const e = Object.entries(h.bag)[i]; return e
              ? <button key={e[0]} className="slot" onClick={() => g().makan(e[0])}><span>{ITEMS[e[0]][0]}</span><small>{e[0]}</small><b>{e[1]}</b>{ITEMS[e[0]][2] > 0 && <em>+{ITEMS[e[0]][2]}🍚</em>}</button>
              : <div key={i} className="slot kosong" /> })}</div></>}
          {tas === 'alat' && <><div className="grid">{TOOLS.map((t, i) => <button key={t.id} className={'slot' + (i === h.tool ? ' on' : '')} onClick={() => { g().select(i); setTas(null) }}><span>{t.ikon}</span><small>{t.nama}</small>{t.id in h.seeds && <b>{h.seeds[t.id]}</b>}</button>)}</div><small>Pakan ternak: {h.pakan} · Ransel {h.slot} slot</small></>}
          {tas === 'gaya' && <div className="gaya"><img src={h.foto} alt="Karaktermu" /><div>
            {['baju', 'celana', 'topi', 'aksesori'].map(k => <div key={k} className="pilih"><b>{k}</b>{h.punya.filter(id => PAKAIAN[id].slot === k).map(id => <button key={id} className={h.gaya[k] === id ? 'on' : ''} onClick={() => g().pakai(k, id)}>{PAKAIAN[id].nama}</button>)}</div>)}
            <div className="pilih"><b>rambut</b>{['Pendek', 'Panjang'].map((n, i) => <button key={n} className={h.gaya.rambut === i ? 'on' : ''} onClick={() => g().pakai('rambut', i)}>{n}</button>)}</div>
            <div className="pilih">{WARNA_RAMBUT.map(c => <button key={c} aria-label={'Warna rambut ' + c} className={'warna' + (h.gaya.warna === c ? ' on' : '')} style={{ background: c }} onClick={() => g().pakai('warna', c)} />)}</div>
            <small>Pakaian baru dijual di Butik Sinta, Kampung Timur.</small></div></div>}
          <button onClick={() => setTas(null)}>Tutup</button>
        </div></div>}
        {h.shop?.jenis === 'jual' && <div className="modal"><div className="panel box wide">
          <h3>{PEMBELI[h.shop.who].nama} · 💰 {h.uang}</h3>
          {!Object.keys(h.bag).length && <div>Ranselmu kosong.</div>}
          {Object.entries(h.bag).map(([n, q]) => <div className="jual" key={n}><span>{ITEMS[n][0]} {n} ×{q} · {harga(n, h.shop.who, h.hari)} koin</span><button onClick={() => g().jual(n)}>Jual 1</button><button onClick={() => g().jual(n, true)}>Semua</button></div>)}
          {h.shop.who === 'kotak' && <small>Di dalam kotak: {Object.entries(h.kirim).map(([n, q]) => `${n} ×${q}`).join(', ') || 'kosong'}</small>}
          <button onClick={() => g().closeShop()}>Tutup</button>
        </div></div>}
        {h.shop?.jenis === 'warung' && <div className="modal"><div className="panel box">
          <h3>Warung Bu Tini · 💰 {h.uang}</h3>
          {Object.entries(MENU).map(([n, c]) => <button key={n} onClick={() => g().pesan(n)}>{ITEMS[n][0]} {n} — {c} koin (+{ITEMS[n][2]} kenyang)</button>)}
          <button onClick={() => g().closeShop()}>Tutup</button>
        </div></div>}
        {h.shop?.jenis === 'butik' && <div className="modal"><div className="panel box wide">
          <h3>Butik Sinta · 💰 {h.uang}</h3>
          <div className="gaya"><img src={h.foto} alt="Karaktermu" /><div className="pilih">{Object.entries(PAKAIAN).filter(([, p]) => p.harga > 0).map(([id, p]) => <button key={id} className={h.gaya[p.slot] === id ? 'on' : ''} onClick={() => g().beliBaju(id)}>{p.nama} · {h.punya.includes(id) ? 'pakai' : p.harga + ' koin'}</button>)}</div></div>
          {h.slot < 36 && <button onClick={() => g().ransel()}>🎒 Ransel {h.slot + 12} slot — {h.slot === 12 ? 500 : 1500} koin</button>}
          <button onClick={() => g().closeShop()}>Tutup</button>
        </div></div>}
        {h.shop?.jenis === 'benih' && <div className="modal"><div className="panel box">
          <h3>Toko Bu Ratih · 💰 {h.uang}</h3>
          {Object.entries(CROPS).map(([id, c]) => <button key={id} onClick={() => g().buy(id)}>Benih {c.nama} — {c.benih} koin ({c.hari} hari, jual {c.jual}) · punya {h.seeds[id]}</button>)}
          <button onClick={() => g().pakan()}>Pakan ternak — 5 koin · punya {h.pakan}</button>
          <button onClick={() => g().closeShop()}>Tutup</button>
        </div></div>}
        {big && <div className="modal" onClick={() => setBig(false)}><div className="panel box">
          <canvas ref={map} width="768" height="384" />
          <small>Putih = kamu, merah = tujuan cerita, kuning = warga. Utara: gunung · Barat: hutan · Timur: desa · Selatan: danau dan pantai.</small>
          <button onClick={e => { e.stopPropagation(); if (confirm('Hapus progres dan mulai ulang?')) g().reset() }}>Mulai ulang</button>
        </div></div>}
      </>}
    </div>
  )
}
