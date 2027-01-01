// Layar judul: logo huruf gemuk buatan sendiri, digambar sebagai garis tebal berlapis.
const HURUF = {
  L: 'M13 10V70H47', E: 'M47 10H13V70H47M13 40H40', M: 'M9 70V11L30 44L51 11V70',
  B: 'M13 10V70H33C52 70 52 40 33 40H13M33 40C49 40 49 10 33 10H13', A: 'M9 70L30 10L51 70M19 49H41',
  H: 'M13 10V70M47 10V70M13 40H47', S: 'M46 19C37 6 13 8 13 25C13 42 47 37 47 55C47 73 21 74 12 61',
  G: 'M47 19C31 2 11 15 11 40C11 66 32 77 48 65V44H33', R: 'M13 70V10H32C51 10 51 42 32 42H13M30 42L48 70',
}
function Kata({ teks, y, warna }) {
  const letak = i => { const k = i - (teks.length - 1) / 2; return `translate(${300 + k * 76 - 30} ${y + k * k * 3}) rotate(${k * 4} 30 40)` }
  const lapis = (stroke, w, dy = 0) => [...teks].map((c, i) => <g key={i} transform={letak(i)}><path d={HURUF[c]} transform={`translate(0 ${dy})`} stroke={stroke} strokeWidth={w} /></g>)
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {lapis('#00000055', 34, 9)}{lapis('#4a2616', 34)}{lapis('#fff6d8', 26)}{lapis(`url(#${warna})`, 15)}
    {[...teks].map((c, i) => <g key={i} transform={letak(i)}><path d={HURUF[c]} transform="translate(-2 -2.5)" stroke="#ffffff99" strokeWidth="3" strokeDasharray="14 40" /></g>)}
  </g>
}
const Daun = ({ x, y, r, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke="#4a2616" strokeWidth="4" strokeLinejoin="round">
  <path d="M0 0C10-26 40-30 54-18C44 4 16 12 0 0Z" fill="#6cc04a" /><path d="M4-2C20-10 32-14 44-17" fill="none" stroke="#3d7a2c" strokeWidth="3" />
</g>

export default function Judul({ lama, mulai, baru, yakin, setYakin }) {
  return <div className="judul">
    <svg viewBox="0 0 600 330" role="img" aria-label="Lembah Sagara">
      <defs>
        <linearGradient id="emas" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="80"><stop offset="0" stopColor="#ffe45c" /><stop offset=".55" stopColor="#ffa726" /><stop offset="1" stopColor="#e8542f" /></linearGradient>
        <linearGradient id="hijau" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="80"><stop offset="0" stopColor="#c8f060" /><stop offset=".55" stopColor="#4fbf4a" /><stop offset="1" stopColor="#14805f" /></linearGradient>
      </defs>
      <g stroke="#4a2616" strokeWidth="5"><circle cx="300" cy="42" r="25" fill="#ffd23f" />
        <path d="M300 4v8M262 18l9 8M338 18l-9 8M248 46h14M352 46h-14" stroke="#ffd23f" strokeLinecap="round" /></g>
      <Daun x={66} y={92} r={-150} /><Daun x={534} y={92} r={-30} /><Daun x={72} y={205} r={165} s={.85} /><Daun x={528} y={205} r={15} s={.85} />
      <Kata teks="LEMBAH" y={66} warna="emas" />
      <Kata teks="SAGARA" y={170} warna="hijau" />
      <g stroke="#4a2616" strokeWidth="4" strokeLinejoin="round">
        <path d="M150 276L118 276L134 293L118 310L166 310ZM450 276L482 276L466 293L482 310L434 310Z" fill="#b8402f" />
        <path d="M150 270Q300 258 450 270V304Q300 292 150 304Z" fill="#fff0c9" />
      </g>
      <path id="pita" d="M156 292Q300 281 444 292" fill="none" />
      <text fill="#6b3a1e" fontSize="20" fontWeight="bold" textAnchor="middle" letterSpacing="2"><textPath href="#pita" startOffset="50%">KISAH DESA &amp; LADANG</textPath></text>
    </svg>
    <div className="menu">
      {yakin ? <>
        <p>Progres lama akan dihapus. Mulai dari awal?</p>
        <button onClick={baru}>Ya, hapus</button><button onClick={() => setYakin(false)}>Batal</button>
      </> : <>
        <button className="utama" autoFocus onClick={mulai}>{lama ? '▶ Lanjutkan' : '▶ Mulai Bermain'}</button>
        {lama && <button onClick={() => setYakin(true)}>Permainan Baru</button>}
      </>}
    </div>
  </div>
}
