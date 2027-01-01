// Potret bergaya anime, digambar dengan SVG. Semua desain buatan sendiri.
const F = {
  sinta: { style: 'bob', acc: 'bunga', eye: '#a0306a' }, tini: { style: 'bun', acc: 'anting', eye: '#3a6a3a' }, bram: { style: 'short', hat: 'topi', kumis: 1, eye: '#7a4a10', skin: '#dfa070' },
  ratih: { style: 'bun', eye: '#7a4a2a', acc: 'anting' }, wiryo: { style: 'short', hat: 'peci', kumis: 1, tua: 1, eye: '#4a3a2a' },
  darmo: { style: 'bald', janggut: 1, tua: 1, eye: '#555a6a' }, lestari: { style: 'long', acc: 'kacamata', eye: '#3a7a5a' },
  joko: { style: 'spiky', acc: 'ikat', eye: '#8a3a2a', skin: '#d99a6c' }, ayu: { style: 'bob', acc: 'kacamata', eye: '#3a5aa0' },
  rani: { style: 'pony', hat: 'koki', eye: '#a0602a' }, bayu: { style: 'spiky', hat: 'topi', eye: '#2a6a9a' },
  ijah: { style: 'bun', tua: 1, acc: 'anting', eye: '#5a7a3a' }, surya: { style: 'short', hat: 'kapten', janggut: 1, eye: '#2a4a7a', skin: '#d49468' },
  dimas: { style: 'short', hat: 'caping', eye: '#1f7a8a', skin: '#dfa070' }, sari: { style: 'pony', hat: 'helm', eye: '#9a6a10' },
  guntur: { style: 'short', janggut: 1, acc: 'ikat', eye: '#4a2a1a', skin: '#d49468' }, raka: { style: 'spiky', hat: 'topi', eye: '#2f6b3a' },
  slamet: { style: 'short', hat: 'caping', kumis: 1, eye: '#5a3a1a', skin: '#d99a6c' }, mira: { style: 'long', acc: 'bunga', eye: '#b07a10' },
  tono: { style: 'short', hat: 'helm', eye: '#3a3a4a' }, wulan: { style: 'long', acc: 'bunga', eye: '#7a3aa0' },
  laras: { style: 'bob', hat: 'baret', eye: '#1f8a7a' }, anto: { style: 'spiky', eye: '#3a2a1a', anak: 1 },
}
const L = '#3b2433'
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${L}" stroke-width="2.5" stroke-linejoin="round" ${extra}/>`
const line = (d, w = 2.5, c = L) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
export function portrait(p, mood = 'senyum') {
  const f = F[p.id] || {}, skin = f.skin || '#ffd9b8', hair = p.hair, s = []
  if (f.style === 'long') s.push(path('M28 60Q22 140 44 142L116 142Q138 140 132 60Q128 18 80 18Q32 18 28 60Z', hair))
  if (f.style === 'bob') s.push(path('M30 62Q22 112 46 114L114 114Q138 112 130 62Q124 20 80 20Q36 20 30 62Z', hair))
  if (f.style === 'pony') s.push(path('M112 40Q156 44 142 108Q134 92 118 90Z', hair))
  if (f.style === 'bun') s.push(`<circle cx="80" cy="22" r="19" fill="${hair}" stroke="${L}" stroke-width="2.5"/>`)
  s.push(path('M20 160Q24 124 58 116L102 116Q136 124 140 160Z', p.shirt), path('M66 100L66 120Q80 132 94 120L94 100Z', skin), line('M62 117L80 134L98 117', 3, '#fff'))
  s.push(path('M40 72Q34 60 36 80Q38 92 46 90Z', skin), path('M120 72Q126 60 124 80Q122 92 114 90Z', skin))
  s.push(path('M42 60Q42 26 80 26Q118 26 118 60Q118 92 100 106Q88 116 80 116Q72 116 60 106Q42 92 42 60Z', skin))
  const ey = f.anak ? 76 : 72
  if (mood === 'girang') s.push(line(`M52 ${ey + 3}Q61 ${ey - 8} 70 ${ey + 3}`, 3.5), line(`M90 ${ey + 3}Q99 ${ey - 8} 108 ${ey + 3}`, 3.5))
  else for (const x of [61, 99]) {
    s.push(`<ellipse cx="${x}" cy="${ey}" rx="9" ry="${f.tua ? 7 : 11}" fill="#fff"/><ellipse cx="${x}" cy="${ey + 1}" rx="7" ry="${f.tua ? 6 : 10}" fill="${f.eye}"/><ellipse cx="${x}" cy="${ey + 2}" rx="3.5" ry="5" fill="#1d1020"/><circle cx="${x - 3}" cy="${ey - 3}" r="3" fill="#fff"/><circle cx="${x + 3}" cy="${ey + 5}" r="1.5" fill="#fff"/>`)
    s.push(line(`M${x - 11} ${ey - 7}Q${x} ${ey - 15} ${x + 11} ${ey - 7}`, 3.5))
  }
  s.push(line('M50 56Q60 51 71 55', 3, f.tua ? '#aaa' : L), line('M89 55Q100 51 110 56', 3, f.tua ? '#aaa' : L), line('M80 82L78 89L82 89', 1.8, '#c98a6a'))
  s.push(`<ellipse cx="52" cy="89" rx="7" ry="4" fill="#ff8f8f" opacity=".5"/><ellipse cx="108" cy="89" rx="7" ry="4" fill="#ff8f8f" opacity=".5"/>`)
  if (f.tua) s.push(line('M46 82L53 84M114 82L107 84M66 40Q80 36 94 40', 1.5, '#b98064'))
  if (f.janggut) s.push(path('M44 82Q50 96 66 94Q80 90 94 94Q110 96 116 82Q118 124 80 138Q42 124 44 82Z', f.tua ? '#eee' : hair))
  if (mood === 'bicara' || mood === 'girang') s.push(path('M69 96Q80 94 91 96Q88 110 80 110Q72 110 69 96Z', '#8a2f3f'), `<path d="M74 106Q80 102 86 106Q80 112 74 106Z" fill="#ff8f8f"/>`)
  else s.push(line('M70 98Q80 107 90 98', 2.8))
  if (f.kumis) s.push(path('M80 92Q68 88 60 101Q72 99 80 96Q88 99 100 101Q92 88 80 92Z', f.tua ? '#eee' : hair))
  if (f.style !== 'bald') {
    const top = f.style === 'spiky' ? 'M38 68L30 40L48 42L46 14L68 28L82 6L94 28L118 14L114 42L132 40L122 68L112 46L102 58L94 42L80 56L70 40L58 58L50 46Z'
      : f.style === 'short' ? 'M40 66Q32 18 80 18Q128 18 120 66Q112 40 96 42Q70 52 56 40Q46 46 40 66Z'
      : 'M38 76Q28 18 80 18Q132 18 122 76Q116 50 108 42Q106 56 94 58Q96 46 90 40Q76 58 52 56Q56 50 56 44Q42 54 38 76Z'
    s.push(path(top, hair), line('M58 28Q74 20 92 24', 3, '#ffffff55'))
  } else s.push(path('M42 58Q32 70 40 86Q48 70 46 56Z', '#eee'), path('M118 58Q128 70 120 86Q112 70 114 56Z', '#eee'), line('M62 36Q74 30 86 32', 3, '#fff'))
  const H = {
    peci: () => path('M46 38L50 10Q80 2 110 10L114 38Q80 26 46 38Z', '#2b2b3a'),
    caping: () => path('M10 46Q80 -18 150 46Q80 30 10 46Z', '#d9a441') + line('M80 8L50 37M80 8L80 33M80 8L110 37', 1.5, '#8a5a20'),
    helm: () => path('M36 44Q36 4 80 4Q124 4 124 44Z', '#ffcf2f') + path('M28 42L132 42L132 50L28 50Z', '#f0b400') + `<circle cx="80" cy="24" r="9" fill="#fff6c0" stroke="${L}" stroke-width="2.5"/>`,
    topi: () => path('M38 42Q40 8 80 8Q120 8 122 42Q80 32 38 42Z', p.shirt) + path('M70 36Q112 30 142 46Q108 48 70 42Z', p.shirt),
    kapten: () => path('M40 30Q34 2 80 2Q126 2 120 30Z', '#f4f4f4') + path('M42 28L118 28L118 42Q80 32 42 42Z', '#1f3358') + `<circle cx="80" cy="34" r="5" fill="#ffd23f"/>`,
    koki: () => path('M50 34Q26 26 44 10Q48 -6 70 4Q84 -10 96 4Q122 -4 118 16Q132 30 110 34Z', '#fff') + path('M50 32L110 32L112 44Q80 36 48 44Z', '#eee'),
    baret: () => path('M36 38Q28 6 84 6Q136 8 124 34Q84 22 36 38Z', '#c4453c') + line('M82 7L84 0', 4),
  }
  if (f.hat) s.push(H[f.hat]())
  if (f.acc === 'kacamata') s.push(`<g fill="#bfe6ff33" stroke="#4a3550" stroke-width="2.5"><circle cx="61" cy="73" r="14"/><circle cx="99" cy="73" r="14"/></g>`, line('M75 72Q80 68 85 72'))
  if (f.acc === 'ikat') s.push(path('M41 50Q80 34 119 50L119 60Q80 44 41 60Z', '#c4453c'))
  if (f.acc === 'anting') s.push('<circle cx="42" cy="93" r="4" fill="#ffd23f"/><circle cx="118" cy="93" r="4" fill="#ffd23f"/>')
  if (f.acc === 'bunga') s.push([0, 72, 144, 216, 288].map(a => `<circle cx="${116 + 8 * Math.cos(a * Math.PI / 180)}" cy="${40 + 8 * Math.sin(a * Math.PI / 180)}" r="6" fill="#ff8fb8"/>`).join('') + '<circle cx="116" cy="40" r="5" fill="#ffe14a"/>')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 160 172"><rect y="-12" width="160" height="172" fill="${p.shirt}" opacity=".22"/>${s.join('')}</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}
