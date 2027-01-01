// [id warga, {barang: jumlah} | null, percakapan, petunjuk tujuan]
export const CHAPTERS = [
  { judul: 'Bab 1: Pendatang Baru', steps: [
    ['wiryo', null, ['Jadi kamu cucu Kakek Sagara! Ladang itu lama menunggu.', 'Temui Pak Slamet di sawah timur ladangmu. Dia akan membimbingmu.']],
    ['slamet', null, ['Tanah kakekmu masih bagus, cuma ngambek karena ditinggal.', 'Tanam lobak, siram tiap hari, lalu bawa tiga kepadaku.']],
    ['slamet', { Lobak: 3 }, ['Nah! Tangan petani. Kakekmu pasti bangga.', 'Antar kabar baik ini ke Bu Ratih di toko.']],
    ['ratih', null, ['Panen pertama sejak bertahun-tahun di ladang itu!', 'Kakekmu pernah menitipkan cerita pada Mbah Darmo. Temui dia di ujung barat desa.']],
  ] },
  { judul: 'Bab 2: Lonceng yang Hilang', steps: [
    ['darmo', null, ['Dulu desa ini punya Lonceng Sagara. Bunyinya memanggil ikan dan menyuburkan tanah.', 'Pada malam badai, lonceng itu pecah jadi empat keping. Kakekmu mencarinya sampai tua.', 'Bawakan aku ikan danau. Perut lapar membuat ingatanku macet.']],
    ['darmo', { 'Ikan Danau': 1 }, ['Ah, enak. Keping pertama... disimpan seorang guru, tanpa dia sadari.', 'Tanyakan Ayu di sekolah, utara desa.']],
    ['ayu', null, ['Peta lama? Ada gambar aneh di belakangnya, tapi bingkainya lapuk.', 'Bawakan lima kayu supaya aku bisa membentangkannya.']],
    ['ayu', { Kayu: 5 }, ['Lihat! Peta ini menandai empat tempat: hutan, gunung, danau, dan laut.', 'Dan ini... pemberat petaku ternyata keping lonceng! Mulailah dari hutan. Cari Raka.']],
  ] },
  { judul: 'Bab 3: Bisikan Hutan', steps: [
    ['raka', null, ['Burung-burung menghindari pohon tua di barat. Ada yang mengusik mereka.', 'Nek Ijah lebih paham hutan daripada aku.']],
    ['ijah', null, ['Pohon tua itu sakit. Aku perlu ramuan akar.', 'Campurannya butuh tiga lobak segar.']],
    ['ijah', { Lobak: 3 }, ['Bagus. Sekarang minta Pak Guntur membuka jalan. Jangan sampai pohonnya terluka.']],
    ['guntur', { Kayu: 10 }, ['Sepuluh kayu untuk penyangga. Pohonnya berdiri tegak lagi.', 'Di rongga akarnya ada benda berkilau. Keping kedua! Kabari Raka.']],
    ['raka', null, ['Dengar itu? Burungnya pulang.', 'Keping ketiga ditandai di gunung. Sari tahu lorong-lorongnya.']],
  ] },
  { judul: 'Bab 4: Perut Gunung', steps: [
    ['sari', null, ['Lorong lama tertutup longsor. Aku butuh alat yang lebih kuat.', 'Minta Joko menempanya.']],
    ['joko', { Batu: 8, Emas: 1 }, ['Delapan batu untuk tungku, satu emas untuk ujung pahat.', 'Jadi! Pahat ini bisa membelah gunung. Antar ke Sari.']],
    ['sari', null, ['Sekali pukul, terbuka! Keping ketiga ada di balik kristal.', 'Aduh, lenganku tergores. Tolong panggil Bu Lestari.']],
    ['lestari', { Stroberi: 1 }, ['Lukanya ringan. Sirup stroberi akan memulihkan tenaganya.', 'Kalian berani sekali. Bicaralah dengan Mbah Darmo sebelum melangkah lagi.']],
  ] },
  { judul: 'Bab 5: Lagu Danau', steps: [
    ['darmo', null, ['Keping keempat tidur di danau. Ia hanya bangun mendengar lagu lama.', 'Wulan si pemusik mungkin bisa memainkannya.']],
    ['wulan', null, ['Lagu lama? Nadanya hilang separuh. Laras pernah melukis penyanyinya.']],
    ['laras', { 'Ikan Danau': 2 }, ['Dua ikan untuk kucingku, lalu kubuka gudang lukisan.', 'Ini dia: nenekmu, bernyanyi di tepi danau. Nadanya tertulis di bingkai.']],
    ['wulan', null, ['Dengarkan... Airnya berputar! Sesuatu naik ke permukaan.', 'Keping keempat! Tapi ia retak. Tanyakan Pak Wiryo, apa yang harus kita lakukan.']],
  ] },
  { judul: 'Bab 6: Gotong Royong', steps: [
    ['wiryo', null, ['Menyatukan lonceng perlu kerja seluruh desa.', 'Tono akan membangun menaranya. Rani menyiapkan makanan pekerja.']],
    ['tono', { Kayu: 20, Batu: 10 }, ['Dengan bahan ini menara berdiri lebih kokoh dari dulu!']],
    ['rani', { Jagung: 4 }, ['Roti jagung untuk semua! Kerja jadi dua kali cepat.']],
    ['mira', { Stroberi: 2 }, ['Lilin lebah untuk cetakan lonceng. Stroberimu akan jadi selai penyemangat.']],
    ['joko', { Emas: 2 }, ['Emas ini akan mengikat keempat keping. Beri aku malam yang panjang.', 'Selesai. Sampaikan kepada Kapten Surya, laut harus siap.']],
  ] },
  { judul: 'Bab 7: Laut yang Diam', steps: [
    ['surya', null, ['Ada satu hal yang belum kalian tahu. Pemukul loncengnya hanyut ke laut.', 'Dimas tahu arus selatan.']],
    ['dimas', { 'Ikan Laut': 3 }, ['Tiga ikan untuk umpan sang penyu tua.', 'Lihat! Penyu itu mendorong sesuatu ke pasir. Pemukul lonceng!']],
    ['bayu', null, ['Kabar besar harus sampai ke setiap rumah. Serahkan padaku!', 'Anto bilang dia mau membantu. Temui dia.']],
    ['anto', { Batu: 3 }, ['Aku hias jalan menuju menara pakai batu! Sudah, semua siap!']],
  ] },
  { judul: 'Bab 8: Festival Sagara', steps: [
    ['ratih', { Jagung: 5, Stroberi: 3 }, ['Hidangan festival lengkap. Aku hampir menangis melihat desa seramai ini.']],
    ['wiryo', null, ['Malam ini lonceng dibunyikan. Kamu yang memukulnya.', 'Temui Mbah Darmo di dekat menara.']],
    ['darmo', null, ['TENG... TENG... TENG...', 'Ikan melompat, padi merunduk, dan seluruh desa bersorak.', 'Kakekmu tidak sempat mendengarnya. Kamu menuntaskannya. TAMAT — tapi ladangmu masih menunggu.']],
  ] },
]
export const STEPS = CHAPTERS.flatMap((c, b) => c.steps.map(([npc, need, text], i) => ({ npc, need, text, bab: b, judul: c.judul, i })))
