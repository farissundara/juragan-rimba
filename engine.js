// Mesin aturan game. Murni: tanpa DOM, tanpa Math.random, state berupa JSON biasa,
// jadi file yang sama nanti bisa dijalankan di server untuk main online.
(function (root) {
  const CHARS = {
    arga: { name: 'Arga', animal: 'Singa', title: 'Sang Komandan', type: 'ENTJ', color: '#d62839',
      trait: ['Visi Ekspansi', 'Harga beli usaha 11% lebih murah.'],
      skill: ['Ekspansi Kilat', 'Buka usaha kosong mana pun dari jauh, langsung lengkap dengan Tim. Kalau sudah habis, satu usahamu naik tahap gratis.', 12],
      skill2: ['Pidato Semangat', 'Semua timmu bersemangat: semua usahamu melayani pengunjung sekali lagi sekarang juga.', 5],
      weak: ['Gengsi tinggi', 'Gaji dan sewa usahamu 16% lebih besar.'],
      buy: .89, ops: 1.16 },
    bimo: { name: 'Bimo', animal: 'Beruang', title: 'Sang Penjaga', type: 'ISFJ', color: '#2a7f9e',
      trait: ['Kas Aman', 'Kerugian saat kena ujian 30% lebih ringan.'],
      skill: ['Pelanggan Setia', 'Semua usahamu didatangi pelanggan lama: dapat Rp58 jt ditambah 3% dari seluruh pemasukan, kepercayaan naik 1.', 4],
      skill2: ['Gudang Cadangan', 'Ambil simpanan Rp60 jt. Giliran depan usahamu berjalan tanpa biaya, dan kerugian ujian berikutnya separuh.', 6],
      weak: ['Terlalu hati-hati', 'Biaya memperkuat usaha 10% lebih mahal.'],
      up: 1.1, loss: .7 },
    wira: { name: 'Wira', animal: 'Serigala', title: 'Sang Perencana', type: 'INTJ', color: '#5a4fcf',
      trait: ['Analisis', 'Biaya memperkuat usaha 18% lebih murah.'],
      skill: ['Rencana Matang', 'Jalan ke petak mana pun yang kamu mau. Beli dan perkuat usaha 15% lebih murah di giliran itu.', 5],
      skill2: ['Intai Pasar', 'Ganti ketiga kartu langkahmu, dan kejadianmu berikutnya, di kartu atau tempat umum, pasti kabar baik.', 4],
      weak: ['Kurang luwes', 'Modal dari Kantor Pusat Rp20 jt lebih kecil.'],
      up: .82, hq: -20 },
    raras: { name: 'Raras', animal: 'Rusa', title: 'Sang Pencerita', type: 'INFJ', color: '#d9780f',
      trait: ['Pandai Bercerita', 'Pemasukan usahamu 10% lebih tinggi.'],
      skill: ['Cerita Menyentuh', 'Kepercayaan naik 2, lalu dapat Rp3 jt untuk tiap kepercayaanmu, paling banyak Rp75 jt. Pemasukan naik separuh sampai giliranmu berikutnya.', 5],
      skill2: ['Rangkul Warga', 'Sedekah Rp30 jt untuk warga kota. Kepercayaan naik 3 dan satu usahamu ramai putaran depan.', 6],
      weak: ['Perasa', 'Kerugian saat kena ujian 15% lebih berat.'],
      rev: 1.1, loss: 1.15 },
    gora: { name: 'Gora', animal: 'Gorila', title: 'Sang Pendobrak', type: 'ESTP', color: '#1f8a55',
      trait: ['Pandai Menawar', 'Bayar 20% lebih murah di usaha lawan.'],
      skill: ['Gaspol', 'Dapat Rp55 jt dan jalan sekali lagi. Giliran tambahan itu bebas bayar di usaha lawan.', 5],
      skill2: ['Kerja Lembur', 'Giliran ini kamu boleh memperkuat usaha dua kali, dan yang pertama 40% lebih murah.', 5],
      weak: ['Tidak sabar', 'Biaya memperkuat usaha 10% lebih mahal.'],
      up: 1.1, pay: .8 },
    // Boss Adventure: masing-masing mewakili satu cara dagang yang dilarang.
    rubi: { boss: 1, rev: 1.05, name: 'Rubi', animal: 'Rubah', title: 'Si Timbangan Curang', type: 'Boss', color: '#c2410c',
      trait: ['Bungkus Manis', 'Pemasukannya 15% lebih tinggi karena menipu mutu.'],
      skill: ['Timbangan Curang', 'Mengambil Rp15 jt dari tiap lawan.', 4],
      weak: ['Tidak dipercaya', 'Kepercayaan orang padanya mulai dari nol.'], rev: 1.15 },
    timbun: { boss: 1, rev: 1.06, name: 'Tuan Timbun', animal: 'Tikus', title: 'Si Penimbun', type: 'Boss', color: '#7a5a00',
      trait: ['Barang Langka', 'Harga beli usaha untuk semua lawannya naik 15%.'],
      skill: ['Borong', 'Membeli usaha kosong mana pun dari jauh.', 4],
      weak: ['Tidak dipercaya', 'Kepercayaan orang padanya mulai dari nol.'] },
    baron: { boss: 1, rev: 1.22, name: 'Baron', animal: 'Buaya', title: 'Si Rentenir', type: 'Boss', color: '#3f6212',
      trait: ['Jerat Bunga', 'Mulai fase kedua, lawan yang kasnya di bawah Rp60 jt kehilangan Rp10 jt tiap giliran.'],
      skill: ['Tagih Paksa', 'Mengambil 10% kas lawan terkaya.', 4],
      weak: ['Tidak dipercaya', 'Kepercayaan orang padanya mulai dari nol.'] },
  };
  // Ringkasan akad. dalil: [jenis, rujukan, makna ringkas, tautan]; Q ayat, H hadits sahih, U ulama, F fatwa.
  // Tiap rujukan sudah dicek ke tautannya. Tetap harus ditinjau ahli fikih muamalah sebelum rilis.
  const F = 'https://tafsirq.com/id/fatwa/dsn-mui/';
  const AKAD = {
    bai: { name: "Jual beli", asli: "bai'", arti: 'Tukar barang dengan harga yang sama-sama disetujui.', game: 'Kamu membuka usaha dengan bayar tunai, dan pengunjung belanja di usahamu.', syarat: 'Penjual dan pembeli sama-sama rela, barang dan harganya jelas.', dalil: [['Q', 'QS Al-Baqarah: 275', 'Allah menghalalkan jual beli dan mengharamkan riba.', 'https://quran.com/id/al-baqarah/275'], ['Q', 'QS An-Nisa: 29', 'Jangan memakan harta orang dengan cara batil, kecuali lewat perdagangan yang saling rela.', 'https://quran.com/id/an-nisa/29'], ['H', 'HR Bukhari 2079, Muslim 1532', 'Kalau penjual dan pembeli jujur dan terbuka, jual belinya diberkahi. Kalau berdusta dan menutupi cacat, berkahnya hilang.', 'https://www.hadits.id/hadits/bukhari/2079'], ['U', 'Al-Mausuah Al-Fiqhiyyah Kuwait 9/8', 'Ulama sepakat jual beli pada dasarnya boleh.', 'https://rumaysho.com/25525-hukum-asal-jual-beli-itu-halal.html']] },
    murabahah: { name: 'Cicilan untung terbuka', asli: 'murabahah', arti: 'Jual beli dengan memberi tahu harga modal dan untungnya.', game: 'Pemasok membeli usahanya dulu, lalu menjualnya kepadamu dengan untung 12% yang disebut di awal. Kamu mencicil.', syarat: 'Harga tidak boleh berubah lagi. Telat karena benar-benar tidak mampu diberi waktu, tanpa bunga.', dalil: [['Q', 'QS Al-Baqarah: 275', 'Jual beli dihalalkan. Ulama memakai ayat ini juga untuk murabahah.', 'https://quran.com/id/al-baqarah/275'], ['H', 'HR Bukhari 2068', 'Nabi pernah membeli bahan makanan dengan bayar belakangan dan menjaminkan baju besinya. Ini dasar bolehnya jual beli tidak tunai.', 'https://www.hadits.id/hadits/bukhari/2068'], ['U', 'Ibnu Qudamah, Al-Mughni 4/259, dan Ibnu Hubairah, Al-Ifshah 2/350', 'Menjual dengan modal dan untung yang sama-sama diketahui itu boleh.', 'https://konsultasisyariah.com/251-jual-beli-murabahah.html'], ['F', 'Fatwa DSN-MUI 04/2000', 'Fatwa Dewan Syariah Nasional MUI.', F + 'murabahah']] },
    musyarakah: { name: 'Patungan usaha', asli: 'musyarakah', arti: 'Patungan modal. Untung dan rugi ditanggung bersama.', game: 'Teman patungan ikut memiliki usahamu. Hasil bersih tiap putaran dibagi sesuai porsi modal, untung maupun rugi.', syarat: 'Menurut mazhab Syafii, untung dan rugi sama-sama dibagi sesuai porsi modal.', dalil: [['Q', 'QS Shad: 24', 'Banyak orang yang berserikat saling menzalimi, kecuali yang beriman dan beramal saleh.', 'https://quran.com/id/shad/24'], ['H', 'HR Bukhari 2497', 'Al-Bara bin Azib dan Zaid bin Arqam berdagang bersama di masa Nabi, dan kerja sama mereka tidak dilarang.', 'https://www.hadits.id/hadits/bukhari/2497'], ['H', 'HR Muslim 1551', 'Nabi bekerja sama dengan penduduk Khaibar mengolah kebun, hasilnya dibagi separuh. Ini contoh bagi hasil kebun, akadnya musaqah.', 'https://hadeethenc.com/id/browse/hadith/6023'], ['U', 'Ibnu Qudamah, Al-Mughni 5/1', 'Kaum muslimin sepakat kerja sama usaha pada dasarnya boleh. Yang diperselisihkan hanya sebagian jenisnya.', 'https://almanhaj.or.id/14342-perseroan-syirkah-sesuai-syariah-2.html'], ['U', 'Mazhab Syafii: Abu Syuja, Matan Taqrib', 'Untung dan rugi mengikuti besar modal, bukan banyaknya kerja.', 'https://rumaysho.com/35184-matan-taqrib-akad-syirkah-kerja-sama-jenis-rukun-dan-aturannya.html'], ['F', 'Fatwa DSN-MUI 08/2000', 'Fatwa MUI lebih longgar soal pembagian untung. Game ini memakai cara Syafii.', F + 'pembiayaan-musyarakah']] },
    qardh: { name: 'Pinjaman tolong-menolong', asli: 'qardh', arti: 'Pinjaman untuk menolong, dikembalikan sebesar pokoknya.', game: 'Komunitas meminjamkan Rp100 jt. Kamu mengembalikan tepat Rp100 jt.', syarat: 'Tidak boleh ada tambahan yang dijanjikan di awal.', dalil: [['Q', 'QS Al-Baqarah: 280', 'Kalau yang berutang sedang kesulitan, beri waktu sampai ia lapang. Menyedekahkannya lebih baik.', 'https://quran.com/id/al-baqarah/280'], ['H', 'HR Muslim 2699', 'Siapa memudahkan orang yang kesulitan, Allah memudahkan urusannya di dunia dan akhirat.', 'https://hadeethenc.com/id/browse/hadith/4801'], ['U', 'Ibnu Qudamah, Al-Mughni 6/436', 'Setiap pinjaman yang mensyaratkan tambahan itu haram, tanpa perbedaan pendapat.', 'https://rumaysho.com/15186-sepakat-ulama-utang-piutang-yang-ada-keuntungan-dihukumi-riba.html'], ['F', 'Fatwa DSN-MUI 19/2001', 'Fatwa Dewan Syariah Nasional MUI.', F + 'al-qardh']] },
    istishna: { name: 'Pesan buat', asli: "istishna'", arti: 'Memesan barang yang harus dibuat dulu.', game: 'Pembeli melunasi pesanan di awal, kamu membuatnya dalam beberapa giliran.', syarat: 'Menurut mazhab Syafii, pesan buat mengikuti aturan salam: dibayar lunas sebelum berpisah, dan ciri, jumlah, serta waktu serahnya jelas.', dalil: [['Q', 'QS Al-Ma\'idah: 1', 'Penuhilah akad yang sudah dibuat. Ini dasar umum semua perjanjian.', 'https://quran.com/id/al-maidah/1'], ['H', 'HR Bukhari 2240, Muslim 1604', 'Siapa membayar di muka, takaran, timbangan, dan waktunya harus jelas.', 'https://www.hadits.id/hadits/bukhari/2240'], ['U', 'Mazhab Syafii: Asy-Syirazi, Al-Muhadzdzab 1/297, dan An-Nawawi, Raudhatut Thalibin 4/26', 'Pesan buat sah kalau memenuhi syarat salam. Mazhab lain punya pendapat berbeda.', 'https://almanhaj.or.id/3002-akad-istishna.html'], ['F', 'Fatwa DSN-MUI 06/2000', 'Fatwa MUI lebih longgar: cara bayarnya sesuai kesepakatan. Game ini memakai cara Syafii.', F + 'jual-beli-istishna']] },
    salam: { name: 'Bayar dulu, terima nanti', asli: 'salam', arti: 'Bayar penuh sekarang, barang diterima nanti.', game: 'Kamu melunasi padi di awal, menerimanya beberapa giliran kemudian, lalu menjualnya.', syarat: 'Dibayar lunas di depan. Jenis, jumlah, dan waktu serah harus jelas.', dalil: [['Q', 'QS Al-Baqarah: 282', 'Catat utang yang punya batas waktu. Ibnu Abbas menjelaskan ayat ini mencakup jual beli salam.', 'https://quran.com/id/al-baqarah/282'], ['H', 'HR Bukhari 2240, Muslim 1604', 'Siapa membayar di muka, takaran, timbangan, dan waktunya harus jelas.', 'https://www.hadits.id/hadits/bukhari/2240'], ['U', 'Ibnul Mundzir, Al-Ijma hlm. 93, dan Ibnu Qudamah, Al-Mughni 6/385', 'Ulama menukil kesepakatan bahwa salam boleh.', 'https://almanhaj.or.id/3029-jual-beli-salam-dan-syaratnya.html'], ['F', 'Fatwa DSN-MUI 05/2000', 'Fatwa Dewan Syariah Nasional MUI.', F + 'jual-beli-salam']] },
    ijarah: { name: 'Sewa', asli: 'ijarah', arti: 'Membayar untuk memakai, bukan membeli barangnya.', game: 'Kamu menyewa mesin pengganti saat alatmu rusak.', syarat: 'Manfaat, lama sewa, dan biayanya jelas.', dalil: [['Q', 'QS Al-Qashash: 26', 'Orang terbaik untuk dipekerjakan adalah yang kuat dan bisa dipercaya.', 'https://quran.com/id/al-qasas/26'], ['H', 'HR Bukhari 2270', 'Allah menjadi lawan bagi orang yang memakai tenaga pekerja lalu tidak membayar upahnya.', 'https://hadeethenc.com/id/browse/hadith/66163'], ['U', 'Ibnul Mundzir, Al-Ijma hlm. 36', 'Ulama sepakat sewa dan upah boleh kalau waktu dan biayanya jelas.', 'https://pengusahamuslim.com/3439-yang-disepakati-ulama-1832.html'], ['F', 'Fatwa DSN-MUI 09/2000', 'Fatwa Dewan Syariah Nasional MUI.', F + 'pembiayaan-ijarah']] },
  };
  const SECTORS = {
    kuliner: ['Kuliner', '#e4572e'], agro: ['Kebun dan Ternak', '#4c9f38'], fesyen: ['Busana', '#c2378f'],
    kreatif: ['Kreatif', '#7048c6'], tekno: ['Digital', '#1479b8'], jasa: ['Jasa', '#5f6b7a'],
    wisata: ['Wisata', '#0c98a6'], keluarga: ['Keluarga', '#b07400'], rumah: ['Rumah', '#8a5a2b'],
  };
  // [nama, nama pendek, bidang, harga (juta), belanja rata-rata satu pengunjung (ribu)]
  const SHOPS = {
    kopi: ['Kedai Kopi', 'Kopi', 'kuliner', 70, 25], dessert: ['Toko Kue', 'Kue', 'kuliner', 80, 35], sayur: ['Kebun Sayur', 'Sayur', 'agro', 100, 20], ternak: ['Peternakan', 'Ternak', 'agro', 110, 90],
    batik: ['Rumah Batik', 'Batik', 'fesyen', 130, 250], sepatu: ['Toko Sepatu', 'Sepatu', 'fesyen', 140, 300], cetak: ['Percetakan', 'Cetak', 'kreatif', 160, 500], video: ['Studio Video', 'Video', 'kreatif', 170, 900],
    toko: ['Toko Online', 'Online', 'tekno', 190, 120], kasir: ['Aplikasi Kasir', 'Aplikasi', 'tekno', 200, 150], bengkel: ['Bengkel Motor', 'Bengkel', 'jasa', 90, 80], cuci: ['Cuci Kilat', 'Cuci', 'jasa', 90, 30],
    inap: ['Penginapan', 'Inap', 'wisata', 180, 350], perahu: ['Perahu Wisata', 'Perahu', 'wisata', 150, 60], buku: ['Toko Buku', 'Buku', 'keluarga', 120, 70], apotek: ['Apotek', 'Apotek', 'keluarga', 140, 60],
    mebel: ['Toko Mebel', 'Mebel', 'rumah', 160, 800], bunga: ['Toko Bunga', 'Bunga', 'rumah', 90, 50],
  };
  const PLACES = { hq: ['hq', 'Kantor Pusat', 'Pusat'], masjid: ['masjid', 'Masjid', 'Masjid'], pasar: ['umum', 'Pasar Raya', 'Pasar'], balai: ['umum', 'Balai Kota', 'Balai'], peluang: ['peluang', 'Peluang', 'Peluang'], hikmah: ['hikmah', 'Tantangan', 'Tantangan'], kabar: ['kabar', 'Kabar Kota', 'Kabar'],
    taman: ['umum', 'Taman Kota', 'Taman'], sekolah: ['umum', 'Sekolah', 'Sekolah'], stasiun: ['umum', 'Stasiun', 'Stasiun'], klinik: ['umum', 'Klinik Sehat', 'Klinik'], pustaka: ['umum', 'Perpustakaan', 'Pustaka'], alun: ['umum', 'Alun-alun', 'Alun'],
    halte: ['umum', 'Halte Bus', 'Halte'], dermaga: ['umum', 'Dermaga', 'Dermaga'], bandara: ['umum', 'Bandara', 'Bandara'] };
  const tileOf = (id) => { const h = SHOPS[id]; if (h) return { k: 'biz', id, name: h[0], short: h[1], s: h[2], price: h[3], tiket: h[4] }; const q = PLACES[id]; return { k: q[0], id, name: q[1], short: q[2] }; };
  // Papan mengikuti jumlah pemain. first = usaha yang sudah buka di awal, sisanya buka satu per satu tiap putaran.
  const mk = (rows, first, t) => ({ cols: 7, rows, first, tiles: t.split(' ').map(tileOf) });
  const BOARDS = {
    2: mk(10, 8, 'hq kopi halte dessert peluang sayur masjid ternak taman kabar batik sekolah sepatu hikmah stasiun pasar cetak peluang video klinik toko balai kasir dermaga bengkel pustaka hikmah cuci alun bandara'),
    3: mk(12, 11, 'hq kopi halte dessert peluang sayur masjid ternak taman batik kabar sepatu sekolah inap hikmah perahu stasiun pasar cetak peluang video klinik toko balai kasir dermaga bengkel pustaka cuci hikmah buku alun apotek bandara'),
    4: mk(13, 13, 'hq kopi halte dessert peluang sayur masjid ternak taman batik kabar sepatu sekolah mebel inap hikmah perahu stasiun pasar cetak peluang video klinik toko balai kasir dermaga bengkel pustaka cuci bunga hikmah buku alun apotek bandara'),
  };
  const B = (x) => BOARDS[x.b].tiles, LEN = (x) => BOARDS[x.b].tiles.length; // x boleh permainan (S) atau pemain (p)
  // Empat baris (sisi papan). Setiap baris berisi paling sedikit tiga usaha, sudutnya selalu tempat umum.
  const BARIS = ['Baris bawah', 'Baris kiri', 'Baris atas', 'Baris kanan'], ISI_BARIS = 3;
  const sideOf = (x, t) => { const c = BOARDS[x.b].cols - 1, r = BOARDS[x.b].rows - 1; return t < c ? 0 : t < c + r ? 1 : t < 2 * c + r ? 2 : 3; };
  const isOpen = (S, t) => !(S.lock[t] > S.round);
  const LEVELS = ['Tim', 'Bahan', 'Alat', 'Cara Kerja', 'Lingkungan'], MAX = 5; // 4M + E
  const LEVEL_M = ['Man', 'Material', 'Machine', 'Method', 'Environment'];
  const LEVEL_TEXT = ['Cari dan latih pekerja', 'Pakai bahan yang bagus', 'Beli alat yang tepat', 'Buat urutan kerja yang rapi', 'Jaga alam dan tetangga'];
  const FEE = .6, RATE = [.25, .45, .75, 1.1, 1.5, 1.95].map((x) => x * FEE); // tarif saat pemain lain mampir
  const GR = [.12,.18,.25,.34,.44,.55]; // penjualan ke pengunjung tiap putaran, dibanding harga usaha
  const BAHAN = .35, BAHAN_BARIS = .25, GAJI = .03, SEWA = .02, HARI = [['sepi', .55], ['biasa', 1], ['biasa', 1], ['ramai', 1.5]];
  const HQ = 100, REP = 15, MODAL = .3, TAWAR = 1.4;
  /* Akibat pilihan: cash, rep, per (kas per usaha), free (usaha naik tahap), later [nilai, giliran], akad,
     ramai (usaha dobel pengunjung putaran depan), tutup (usaha terbaik libur sekali), turun (satu usaha turun tahap),
     bulan (semua usaha melayani pengunjung sekarang), near (ke usaha kosong terdekat), kup (memperkuat berikutnya separuh harga),
     hand (kartu langkah baru), macet (giliran depan hanya satu kartu langkah), cool, shield, home, cek [batas kepercayaan, cukup, kurang]. */
  // Tempat umum: [kabar baik 1 / ujian 0, kejadian, pilihan...]. Kejadiannya diundi tiap kali singgah.
  const UMUM = {
    taman: [
      [1, 'Banyak keluarga piknik hari ini.', ['Bagikan contoh gratis', { cash: -10, ramai: 1 }], ['Tanam pohon bersama anak-anak', { rep: 3 }]],
      [1, 'Udara segar membuat pikiran jernih.', ['Duduk dan susun rencana', { cool: 2 }], ['Jualan minuman dingin', { cash: 35 }]],
      [0, 'Taman penuh sampah setelah acara semalam.', ['Bayar petugas kebersihan', { cash: -30, rep: 2 }], ['Bersihkan sendiri, giliran depan jadi lambat', { macet: 1, rep: 3 }]],
      [0, 'Pohon tua tumbang menimpa gerobakmu.', ['Perbaiki gerobaknya', { cash: -40 }], ['Tutup dulu satu putaran', { tutup: 1 }]]],
    sekolah: [
      [1, 'Ada kelas usaha untuk warga hari ini.', ['Ikut belajar', { cash: -20, free: 1 }], ['Mengajar anak-anak', { rep: 3 }]],
      [1, 'Sekolah mencari penyedia makan siang.', ['Terima pesanannya', { cash: 45 }], ['Terima murid magang', { cash: 15, rep: 2 }]],
      [0, 'Beberapa murid tidak sanggup membeli buku.', ['Bantu semuanya', { cash: -45, rep: 4 }], ['Bantu semampunya', { cash: -20, rep: 1 }]],
      [0, 'Anak magang merusakkan alatmu.', ['Maafkan dan ajari lagi', { cash: -25, rep: 2 }], ['Pakai alat seadanya', { turun: 1 }]]],
    klinik: [
      [1, 'Dokter menawarkan pemeriksaan gratis untuk timmu.', ['Periksa seluruh tim', { rep: 1, shield: 1 }], ['Minta vitamin supaya cepat pulih', { cool: 2 }]],
      [1, 'Hari donor darah.', ['Donor darah', { rep: 4 }], ['Sediakan makanan untuk pendonor', { cash: 30, rep: 1 }]],
      [0, 'Musim flu, separuh timmu demam.', ['Biayai pengobatannya', { cash: -40, rep: 2 }], ['Liburkan satu usaha', { tutup: 1, rep: 1 }]],
      [0, 'Kakimu terkilir di tangga klinik.', ['Berobat sampai sembuh', { cash: -30 }], ['Jalan pelan-pelan', { macet: 1 }]]],
    pustaka: [
      [1, 'Kamu menemukan buku tentang usaha.', ['Baca sampai selesai: jurusmu siap lagi', { cool: 9 }], ['Catat cara hemat memperkuat usaha', { kup: 1 }]],
      [1, 'Pustakawan mencari penulis kisah usaha.', ['Tulis kisahmu', { cash: 30, rep: 1 }], ['Pinjam peta kota', { hand: 1, cash: 15 }]],
      [0, 'Buku pinjamanmu hilang.', ['Ganti dengan yang baru', { cash: -25, rep: 1 }], ['Diam saja', { rep: -3 }]],
      [0, 'Atap perpustakaan bocor, buku-buku basah.', ['Sumbang perbaikannya', { cash: -45, rep: 4 }], ['Ikut menjemur buku, giliran depan lambat', { macet: 1, rep: 1 }]]],
    alun: [
      [1, 'Panggung alun-alun kosong malam ini.', ['Buat bazar: dua usahamu ramai', { cash: -25, ramai: 2 }], ['Jualan keliling', { per: 14 }]],
      [1, 'Warga menggelar lomba kampung.', ['Jadi panitia', { rep: 3 }], ['Buka lapak makanan', { cash: 40 }]],
      [0, 'Hujan turun saat bazar baru dimulai.', ['Sewa tenda besar', { cash: -35 }], ['Bagikan dagangan sebelum rusak', { cash: -50, rep: 4 }]],
      [0, 'Pengunjung mengeluh sulit parkir.', ['Bayar tempat parkir', { cash: -30, rep: 1 }], ['Biarkan saja', { rep: -2, cash: -5 }]]],
    balai: [
      [1, 'Pelayanan izin sedang cepat.', ['Bantu satu toko baru buka sekarang', { izin: 1, rep: 1 }], ['Ambil bantuan usaha kecil', { cash: 40 }]],
      [1, 'Wali kota memberi penghargaan usaha jujur.', ['Terima hadiah uang', { cek: [9, { cash: 60, rep: 1 }, { cash: 20 }] }], ['Minta usahamu dikunjungi tamu kota', { ramai: 1, rep: 1 }]],
      [0, 'Antrean surat sangat panjang.', ['Tunggu sampai selesai', { macet: 1 }], ['Bayar petugas supaya didahulukan', { cash: -15, rep: -4 }]],
      [0, 'Surat izin salah satu usahamu keliru.', ['Perbaiki suratnya', { cash: -35 }], ['Libur sampai suratnya beres', { tutup: 1 }]]],
    pasar: [
      [1, 'Hari pasaran, pembeli berdesakan.', ['Buka lapak', { cash: 20, per: 12 }], ['Borong bahan murah', { kup: 1, cash: 10 }]],
      [1, 'Pedagang lama mau membagi ilmunya.', ['Belajar menata dagangan', { free: 1 }], ['Titip jual barangmu', { cash: 45 }]],
      [0, 'Harga bahan di pasar melonjak.', ['Beli seperlunya', { cash: -30 }], ['Beli murah tanpa cek mutunya', { cash: -10, rep: -3 }]],
      [0, 'Timbangan pedagang kecil rusak.', ['Belikan yang baru', { cash: -40, rep: 4 }], ['Pinjamkan timbanganmu, usahamu libur', { tutup: 1, rep: 3 }]]],
    // transportasi umum
    halte: [
      [1, 'Bus ke Pasar Raya baru datang.', ['Naik ke Pasar Raya', { cash: -5, to: 'pasar' }], ['Pasang iklan di badan bus', { cash: -15, ramai: 1 }]],
      [1, 'Bus kota gratis hari ini.', ['Ikut maju 4 petak', { maju: 4 }], ['Antar penumpang ke usahamu', { cash: 30 }]],
      [0, 'Kamu tertidur dan busnya kebablasan.', ['Turun 3 petak dari sini', { cash: -10, maju: 3 }], ['Naik ojek kembali ke halte', { cash: -30 }]],
      [0, 'Bus mogok di tengah jalan.', ['Bantu mendorong', { macet: 1, rep: 2 }], ['Pindah ke angkutan lain', { cash: -25 }]]],
    stasiun: [
      [1, 'Kereta ke Kantor Pusat berangkat sebentar lagi.', ['Naik kereta ke Kantor Pusat', { cash: -20, home: 1 }], ['Bagikan brosur di sini', { cash: -10, ramai: 1 }]],
      [1, 'Ada kereta keliling kota.', ['Turun di usaha kosong terdekat', { near: 1 }], ['Ganti rute: kartu langkah baru', { hand: 1, cash: 15 }]],
      [0, 'Kereta terlambat tiga jam.', ['Tunggu di peron', { macet: 1 }], ['Beli tiket kereta cepat ke Kantor Pusat', { cash: -70, home: 1 }]],
      [0, 'Tas dagangan tertinggal di kereta.', ['Tebus di loket barang hilang', { cash: -25 }], ['Relakan isinya', { cash: -40, rep: 1 }]]],
    dermaga: [
      [1, 'Kapal barang siap berlayar.', ['Kirim barang, dibayar saat sampai', { cash: -30, later: [80, 2] }], ['Jual di dermaga sekarang', { cash: 30 }]],
      [1, 'Nelayan pulang membawa banyak ikan.', ['Bantu menjualkan', { cash: 40, rep: 1 }], ['Naik perahu ke Balai Kota', { to: 'balai', rep: 1 }]],
      [0, 'Ombak tinggi, kirimanmu tertahan.', ['Tunggu reda, uangnya kembali nanti', { cash: -45, later: [45, 3] }], ['Jual murah di tempat', { cash: -20 }]],
      [0, 'Peti kiriman jatuh ke laut.', ['Ganti barang pembeli', { cash: -45, rep: 3 }], ['Minta pembeli ikut menanggung', { cash: -20, rep: -2 }]]],
    bandara: [
      [1, 'Ada kursi kosong di pesawat pagi.', ['Terbang: jalan sekali lagi setelah ini', { cash: -35, extra: 1 }], ['Jemput rombongan pelancong', { cash: 45 }]],
      [1, 'Pembeli dari luar negeri datang.', ['Ajak keliling semua usahamu', { bulan: 1 }], ['Buat kesepakatan jangka panjang', { cash: 15, later: [50, 3] }]],
      [0, 'Penerbangan ditunda semalaman.', ['Menginap di bandara', { macet: 1 }], ['Beli tiket lain', { cash: -45, extra: 1 }]],
      [0, 'Bagasimu kelebihan berat.', ['Bayar kelebihannya', { cash: -35 }], ['Berikan isinya ke yang membutuhkan', { cash: -45, rep: 4 }]]],
  };
  const MASJID = [
    ['Berhenti sejenak dari urusan dagang. Ada yang bisa kamu bantu di sini.', ['Infak untuk pedagang kecil', { cash: -30, rep: 3 }], ['Wakafkan alat usaha', { cash: -60, rep: 6 }], ['Istirahat dan shalat', { cool: 1 }]],
    ['Warga sedang memperbaiki tempat wudu.', ['Sumbang bahannya', { cash: -40, rep: 4 }], ['Ikut bekerja', { rep: 2 }], ['Istirahat dan shalat', { cool: 1 }]],
    ['Ada kajian adab berdagang setelah shalat.', ['Ikut kajian sampai selesai', { cool: 2, rep: 1 }], ['Sediakan makanan untuk jamaah', { cash: -25, rep: 3 }], ['Istirahat dan shalat', { cool: 1 }]],
  ];
  // Tingkat kartu: 1 Kecil, 2 Sedang, 3 Besar. Makin akhir permainan, makin sering kartu besar.
  const TINGKAT = ['Kecil', 'Sedang', 'Besar'], KALI = [1, 1.6, 2.4], BULAT5 = (n) => Math.round(n / 5) * 5;
  // Kabar Kota: mengubah keadaan untuk SEMUA pemain. good: kabar baik atau ujian. Angkanya mengikuti tingkat, lihat newsOf.
  const KABAR = [
    { good: 1, t: 'Rombongan pelancong', d: 'Kota ramai pelancong.', s: ['kuliner'], fx: 'cerah' },
    { good: 1, t: 'Kebun subur', d: 'Hasil bumi melimpah.', s: ['agro'], fx: 'cerah' },
    { good: 1, t: 'Bangga baju lokal', d: 'Semua orang mencari buatan sendiri.', s: ['fesyen'], fx: 'pesta' },
    { good: 1, t: 'Kota digital', d: 'Internet cepat di mana-mana.', s: ['kreatif', 'tekno'], fx: 'pesta' },
    { good: 1, t: 'Diskon alat usaha', d: 'Pemasok cuci gudang.', up: 1, fx: 'pesta' },
    { good: 1, t: 'Bantuan usaha kecil', d: 'Kota membagikan modal.', cash: 25, fx: 'pesta' },
    { good: 1, t: 'Gotong royong', d: 'Warga membantu pemain dengan kas paling sedikit.', low: 50, fx: 'cerah' },
    { good: 1, t: 'Bulan berbagi', d: 'Semua pemain bersedekah.', cash: -10, rep: 2, fx: 'cerah' },
    { good: 1, t: 'Jalan baru dibuka', d: 'Semua kartu langkah diganti dengan yang baru.', cards: 1, fx: 'cerah' },
    { good: 1, t: 'Festival kota', d: 'Semua orang turun ke jalan.', s: ['all'], fx: 'pesta' },
    { good: 1, t: 'Libur panjang', d: 'Orang ramai jalan-jalan.', s: ['wisata'], fx: 'cerah' },
    { good: 1, t: 'Musim ujian', d: 'Anak-anak mencari buku dan vitamin.', s: ['keluarga'], fx: 'cerah' },
    { good: 1, t: 'Hari bersih-bersih', d: 'Warga mencuci dan memperbaiki semuanya.', s: ['jasa', 'rumah'], fx: 'cerah' },
    { good: 0, t: 'Ombak besar', d: 'Pantai ditutup sementara.', s: ['wisata'], fx: 'hujan' },
    { good: 0, t: 'Hujan deras', d: 'Orang malas keluar rumah.', s: ['all'], fx: 'hujan' },
    { good: 0, t: 'Listrik padam', d: 'Layar mati di seluruh kota.', s: ['kreatif', 'tekno'], fx: 'gelap' },
    { good: 0, t: 'Hama menyerang', d: 'Tanaman rusak dan ternak sakit.', s: ['agro'], fx: 'gelap' },
    { good: 0, t: 'Orang memilih masak sendiri', d: 'Tempat makan jadi sepi.', s: ['kuliner'], fx: 'hujan' },
    { good: 0, t: 'Selera berganti', d: 'Model lama tidak dicari lagi.', s: ['fesyen'], fx: 'gelap' },
    { good: 0, t: 'Harga bahan naik', d: 'Semua serba mahal.', up: 1, fx: 'gelap' },
    { good: 0, t: 'Jembatan rusak', d: 'Semua pemain ikut membayar perbaikannya.', cash: -15, fx: 'hujan' },
  ];
  const memo = {};
  function newsOf(i, lv = 2) {
    if (memo[i + '-' + lv]) return memo[i + '-' + lv];
    const K = KABAR[i], k = lv - 1, o = { t: K.t, fx: K.fx, good: K.good, lv, cards: K.cards, rounds: K.s || K.up ? lv : 0 }; let x = '';
    if (K.s) { const all = K.s[0] === 'all', v = (K.good ? (all ? [1.25, 1.5, 2] : [1.5, 2, 3]) : all ? [.8, .67, .5] : [.75, .5, .25])[k]; o.rev = {}; K.s.forEach((q) => { o.rev[q] = v; });
      x = `${all ? 'Semua pemasukan' : 'Pemasukan ' + K.s.map((q) => SECTORS[q][0].toLowerCase()).join(' dan ')} ${(K.good ? (all ? ['naik seperempat', 'naik separuh', 'jadi dobel'] : ['naik separuh', 'jadi dobel', 'jadi tiga kali lipat']) : all ? ['turun seperlima', 'turun sepertiga', 'tinggal separuh'] : ['turun seperempat', 'tinggal separuh', 'tinggal seperempat'])[k]}.`; }
    if (K.up) { o.up = (K.good ? [.75, .5, .25] : [1.25, 1.5, 2])[k]; x = 'Biaya memperkuat usaha ' + (K.good ? ['turun seperempat', 'tinggal separuh', 'tinggal seperempat'] : ['naik seperempat', 'naik separuh', 'jadi dobel'])[k] + '.'; }
    if (K.cash) { const c = BULAT5(K.cash * KALI[k]), rep = K.rep ? K.rep + k : 0; o.all = { cash: c, rep }; x = `Setiap pemain ${c > 0 ? 'menerima' : 'membayar'} Rp${Math.abs(c)} jt.${rep ? ` Kepercayaan semua naik ${rep}.` : ''}`; }
    if (K.low) { o.low = BULAT5(K.low * KALI[k]); x = `Dia menerima Rp${o.low} jt.`; }
    o.d = (K.d + ' ' + x).trim(); return (memo[i + '-' + lv] = o);
  }
  // Tumpukan kartu berisi kejadian baik (1) dan buruk (0). Keduanya bisa untung, bisa rugi.
  const BAIK = { peluang: .6, hikmah: .5 };
  const EVENTS = {
    peluang: { 1: [
      ['Pesanan kantor besar', 'Sebuah kantor memesan banyak, tapi minta selesai besok.', ['Terima dan lembur', { cash: 70, rep: -1 }], ['Minta waktu tiga hari agar mutunya terjaga', { cash: 40, rep: 2 }]],
      ['Pembuat video mampir', 'Seorang pembuat video ingin mengulas usahamu.', ['Minta ulasan jujur', { cash: 25, rep: 2 }], ['Bayar supaya ulasannya bagus', { cash: 60, rep: -3 }]],
      ['Mentor datang', 'Pengusaha senior menawarkan waktu satu hari.', ['Belajar darinya', { free: 1 }], ['Minta dikenalkan ke pembeli', { cash: 45 }]],
      ['Pasar malam kampung', 'Panitia membuka stan untuk warga.', ['Buka stan', { per: 18 }], ['Bantu biaya acaranya', { cash: -25, rep: 3 }]],
      ['Pekerja punya ide', 'Tim menemukan cara kerja yang lebih hemat.', ['Terapkan dan beri bonus', { cash: 35, rep: 2 }], ['Terapkan saja', { cash: 55, rep: -1 }]],
      ['Pesanan seragam sekolah', 'Sekolah memesan seragam. Ukuran, jumlah, dan waktu serahnya jelas, dan dibayar lunas sekarang.', ['Terima, lalu bayar bahan dan jahitnya', { cash: 90, later: [-40, 2], rep: 1, akad: 'istishna' }], ['Tolak, sedang penuh', {}]],
      ['Petani butuh modal tanam', 'Ia menawarkan padi dengan jenis, takaran, dan waktu serah yang jelas, asal dibayar lunas sekarang.', ['Bayar lunas, terima padinya nanti lalu jual', { cash: -40, later: [75, 3], rep: 2, akad: 'salam' }], ['Beli nanti di pasar', { cash: 15 }]],
      ['Uang kembalian lebih', 'Pemasok salah hitung, uang yang kamu terima kebanyakan.', ['Kembalikan', { rep: 4 }], ['Diam saja', { cash: 50, rep: -4 }]],
      ['Rombongan wisata', 'Lima bus berhenti di depan usahamu.', ['Layani semuanya', { bulan: 1 }], ['Bagi pelanggan dengan tetangga', { cash: 25, rep: 3 }]],
      ['Kupon toko alat', 'Toko alat memberi satu kupon untukmu.', ['Simpan untuk memperkuat usaha', { kup: 1 }], ['Berikan ke pedagang kecil', { rep: 3 }]],
      ['Info lokasi bagus', 'Teman lama memberi tahu tempat usaha yang masih kosong.', ['Langsung ke sana', { near: 1 }], ['Catat dulu, minta upah info', { cash: 20 }]],
      ['Masuk koran kota', 'Wartawan ingin menulis tentang usahamu.', ['Ceritakan dua usahamu', { ramai: 2 }], ['Ceritakan jasa pekerjamu', { ramai: 1, rep: 2 }]],
    ], 0: [
      ['Nama ditiru', 'Toko lain memakai nama yang mirip.', ['Daftarkan namamu', { cash: -35, rep: 1 }], ['Biarkan saja', { cash: -10, rep: -2 }]],
      ['Tawaran untung pasti', 'Orang asing menjanjikan untung pasti tanpa kerja. Ternyata tipuan.', ['Mundur, relakan uang muka', { cash: -15 }], ['Setor lebih banyak supaya cepat kembali', { cash: -60, rep: -1 }]],
      ['Terlanjur menyanggupi', 'Pesanannya besar, tapi bahanmu tidak cukup.', ['Jujur dan kembalikan uangnya', { cash: -35, rep: 2 }], ['Kirim seadanya', { cash: 10, rep: -4 }]],
      ['Pembeli belum bisa membayar', 'Barang sudah dibawa, uangnya belum ada.', ['Beri waktu tanpa denda', { cash: -40, later: [40, 3], rep: 2 }], ['Marahi di depan orang banyak', { cash: -10, rep: -4 }]],
      ['Stok menumpuk', 'Tren sudah berganti, barang di gudang masih banyak.', ['Jual murah dan jujur soal stok lama', { cash: -25, rep: 1 }], ['Sumbangkan ke yang membutuhkan', { cash: -45, rep: 4 }]],
    ] },
    hikmah: { 0: [
      ['Bahan baku naik', 'Harga dari pemasok melonjak minggu ini.', ['Tetap pakai bahan bagus', { cash: -45, rep: 2 }], ['Ganti bahan murah diam-diam', { cash: -10, rep: -3 }]],
      ['Mesin rusak', 'Alat utama berhenti saat sedang ramai.', ['Servis lengkap', { cash: -50 }], ['Sewa mesin pengganti', { cash: -15, later: [-24, 2], akad: 'ijarah' }]],
      ['Ulasan bintang satu', 'Pelanggan kecewa dan menulis panjang di internet.', ['Minta maaf dan ganti rugi', { cash: -30, rep: 2 }], ['Balas dengan marah', { rep: -4 }]],
      ['Pekerja sakit', 'Satu orang kunci harus dirawat.', ['Tanggung biaya berobatnya', { cash: -40, rep: 3 }], ['Potong gajinya', { cash: -10, rep: -4 }]],
      ['Banjir', 'Selokan tersumbat sampah dan air masuk ke beberapa tempat usaha.', ['Bersihkan dan bantu tetangga', { per: -14, rep: 3 }], ['Urus usaha sendiri', { per: -9 }]],
      ['Pesanan batal', 'Pembeli besar membatalkan sepihak.', ['Relakan uang mukanya kembali', { cash: -35, rep: 2 }], ['Bagi rugi sesuai perjanjian', { cash: -20 }]],
      ['Izin usaha habis', 'Petugas datang memeriksa surat izin.', ['Urus hari ini juga', { cash: -35 }], ['Libur dulu satu putaran', { tutup: 1 }]],
      ['Kebakaran kecil', 'Dapur terbakar, untung semua orang selamat.', ['Perbaiki sampai aman', { cash: -55, rep: 1 }], ['Pakai seadanya: satu usaha turun tahap', { turun: 1 }]],
      ['Macet total', 'Jalan kota penuh kendaraan.', ['Sewa ojek', { cash: -20 }], ['Tunggu saja', { macet: 1 }]],
      ['Pemeriksaan timbangan', 'Petugas memeriksa apakah timbanganmu jujur. Hasilnya tergantung kepercayaan yang kamu bangun.', ['Tunjukkan timbanganmu', { cek: [9, { cash: 30, rep: 2 }, { cash: -45, rep: -1 }] }]],
      ['Kabar bohong', 'Ada yang menyebar cerita palsu tentang usahamu.', ['Jelaskan dengan tenang', { cash: -20, rep: 1 }], ['Diamkan', { rep: -2 }]],
    ], 1: [
      ['Salah jalan', 'Kamu tersesat, tapi menemukan tempat yang menarik.', ['Lihat usaha kosong terdekat', { near: 1 }], ['Gambar peta baru: ganti kartu langkah', { hand: 1, cool: 2 }]],
      ['Pesaing mengajak damai', 'Dulu bersaing keras, sekarang mau berbagi ilmu.', ['Belajar bersama', { kup: 1 }], ['Buat acara bersama', { cash: -15, ramai: 1, rep: 2 }]],
      ['Kritik yang benar', 'Pelanggan mengkritik keras, dan ternyata dia benar.', ['Perbaiki sekarang juga', { cash: -15, free: 1 }], ['Ucapkan terima kasih', { rep: 3 }]],
      ['Pemasok tutup', 'Kamu terpaksa mencari yang baru, dan ternyata lebih baik.', ['Beli langsung dari petani', { cash: 40, rep: 1 }], ['Bantu pemasok lama bangkit', { cash: 10, rep: 3 }]],
      ['Salah kirim barang', 'Pembeli malah suka barang yang salah kirim itu.', ['Jujur, tawarkan harga wajar', { cash: 35, rep: 2 }], ['Diam dan minta harga lebih', { cash: 60, rep: -3 }]],
      ['Lampu jalan mati', 'Warga berkumpul di tempatmu karena paling terang.', ['Buka sampai malam', { per: 15 }], ['Gratiskan minum untuk warga', { cash: -10, rep: 4 }]],
    ] },
  };

  // Musim: permainan dibagi tiga, urutannya diundi. Tiap musim membuat beberapa bidang lebih ramai.
  const MUSIM = {
    ramadan: { name: 'Ramadan', s: ['kuliner', 'fesyen'], d: 'Orang mencari hidangan berbuka dan baju baru. Berbagi di masjid menambah 1 kepercayaan lagi.' },
    panen: { name: 'Musim panen', s: ['agro', 'jasa', 'rumah'], d: 'Kebun, peternakan, bengkel, dan toko perabot ikut ramai.' },
    libur: { name: 'Musim liburan', s: ['wisata', 'kreatif', 'tekno', 'keluarga'], d: 'Orang jalan-jalan, membuat video, dan belanja dari HP.' },
  };
  const RAMAI = 1.3;
  const musim = (S) => (S.musim ? S.musim[Math.min(2, Math.floor((S.round - 1) * 3 / S.rounds))] : null);
  // Misi pribadi: satu target berbeda tiap pemain. n = target, f = kemajuan sekarang.
  const MISI = {
    empat: { t: 'Punya 5 usaha', n: 5, f: (S, i) => owned(S, i).length },
    bidang: { t: 'Punya usaha di 4 bidang berbeda', n: 4, f: (S, i) => new Set(owned(S, i).map((t) => B(S)[t].s)).size },
    kuat: { t: 'Perkuat satu usaha sampai tahap terakhir', n: 5, f: (S, i) => Math.max(0, ...owned(S, i).map((t) => S.own[t].lv)) },
    keliling: { t: 'Singgah di 4 tempat umum berbeda', n: 4, f: (S, i) => Object.keys(S.players[i].umum).length },
    amanah: { t: 'Capai kepercayaan 24', n: 24, f: (S, i) => S.players[i].rep },
    tetangga: { t: 'Mampir ke usaha pemain lain 3 kali', n: 3, f: (S, i) => S.players[i].tamu },
  };
  const HADIAH_MISI = [50, 2];
  const misi = (S, i) => { const p = S.players[i], m = MISI[p.misi]; return m && { t: m.t, n: m.n, now: p.misiOk ? m.n : Math.min(m.n, m.f(S, i)), ok: !!p.misiOk }; };
  // Aturan khusus tantangan mingguan
  const PEKAN = [
    { id: 'tipis', t: 'Modal Tipis', d: 'Semua mulai dengan Rp200 jt saja.', atur: { cash: 200 } },
    { id: 'buka', t: 'Kota Ramai', d: 'Semua toko sudah buka sejak putaran pertama.', atur: { buka: 1 } },
    { id: 'tenang', t: 'Tanpa Jurus', d: 'Tidak ada jurus. Hanya langkah dan keputusanmu.', atur: { polos: 1 } },
    { id: 'bahan', t: 'Bahan Mahal', d: 'Biaya bahan naik dari 35% jadi 50%.', atur: { bahan: 1.43 } },
    { id: 'badai', t: 'Cuaca Berubah', d: 'Kabar Kota datang tiap dua putaran.', atur: { kabar: 2 } },
    { id: 'kilat', t: 'Pasar Kilat', d: 'Hanya 8 putaran, modal awal Rp600 jt.', atur: { cash: 600, rounds: 8 } },
    { id: 'uji', t: 'Pekan Penuh Ujian', d: 'Kejadian di kartu lebih sering berupa ujian.', atur: { baik: .5 } },
    { id: 'amanah', t: 'Modal Kepercayaan', d: 'Kas awal Rp250 jt, tapi kepercayaan awal 15.', atur: { cash: 250, rep: 15 } },
  ];
  // Baron, boss terakhir, berganti taktik di sepertiga permainan.
  const FASE = [
    { t: 'Senyum Manis', d: 'Baron membagikan pinjaman yang tampak menolong. Bunganya besar. Kamu bebas menolak.' },
    { t: 'Jerat Bunga', d: 'Lawan yang kasnya di bawah Rp60 jt kehilangan Rp10 jt tiap giliran, dan Baron mulai menagih paksa.' },
    { t: 'Serba Menyita', d: 'Baron terdesak. Ia menagih lebih sering, dan siapa pun yang masih berutang bunga kehilangan 1 kepercayaan tiap giliran.' },
  ];
  const faseOf = (S) => (S.players.some((p) => p.c === 'baron') ? Math.min(3, 1 + Math.floor((S.round - 1) * 3 / S.rounds)) : 0);
  const RIBA = [100, 160, 4]; // terima, kembalikan, berapa giliran

  const R5 = (n) => Math.round(n);
  function rnd(S) { // mulberry32, benih ada di state
    let t = (S.seed = (S.seed + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const die = (S, n) => 1 + Math.floor(rnd(S) * n);
  const draw = (S, h = []) => { let n; do n = 1 + die(S, 10); while (h.includes(n)); return n; }; // kartu langkah 2..11, tidak kembar di tangan
  const newHand = (S, p) => { p.hand = []; while (p.hand.length < 3) p.hand.push(draw(S, p.hand)); };

  function create({ seats, rounds = 12, seed = 1, atur = null }) {
    if (atur && atur.rounds) rounds = atur.rounds;
    const b = Math.min(4, Math.max(2, seats.length));
    const S = { v: 8, b, seed: seed | 0, rounds, round: 1, turn: 0, phase: 'roll', own: {}, lock: {}, offers: [], log: [], n: 0,
      players: seats.map((s) => ({ c: s.c, b, bot: !!s.bot, lv: s.lv ?? 1, cash: s.cash || (atur && atur.cash) || 400, rep: CHARS[s.c].boss ? 0 : (atur && atur.rep) || 5, umum: {}, tamu: 0, beri: 0, kongsi: 0, owe: [], mk: seats.some((x) => x.c === 'timbun') && s.c !== 'timbun' ? 1.15 : 1, akad: {}, good: 0, sold: 0, pos: 0, cd: 0, cd2: 0, shield: 0, viral: 0, extra: 0, hand: [], fell: 0 })) };
    // toko yang belum buka dipilih acak, lalu buka satu per satu mulai putaran kedua
    const biz = B(S).map((t, i) => i).filter((i) => B(S)[i].k === 'biz');
    for (let i = biz.length - 1; i > 0; i--) { const j = die(S, i + 1) - 1; [biz[i], biz[j]] = [biz[j], biz[i]]; }
    biz.slice(BOARDS[b].first).forEach((t, k) => { S.lock[t] = k + 2; });
    if (atur) { S.atur = atur; if (atur.buka) S.lock = {}; }
    S.players.forEach((p) => newHand(S, p));
    const acak = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = die(S, i + 1) - 1; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    S.musim = acak(Object.keys(MUSIM)); S.musimN = S.musim[0]; const ms = acak(Object.keys(MISI)); S.players.forEach((p, i) => { if (!ch(p).boss) p.misi = ms[i % ms.length]; });
    if (seats.some((s) => s.tim != null)) S.tim = seats.map((s) => s.tim);
    if (faseOf(S)) S.fase = 1;
    begin(S); return S;
  }
  const learn = (S, k) => { const p = cur(S); S.learn = p.akad[k] ? null : k; p.akad[k] = (p.akad[k] || 0) + 1; };
  const cur = (S) => S.players[S.turn];
  const ch = (p) => CHARS[p.c];
  function say(S, text, who = S.turn) { S.log.push({ n: ++S.n, who, text }); if (S.log.length > 60) S.log.shift(); }
  const rp = (n) => (R5(n) < 0 ? '-' : '') + 'Rp' + Math.abs(R5(n)).toLocaleString('id-ID') + ' jt';

  const owned = (S, i) => Object.keys(S.own).filter((t) => S.own[t].p === i).map(Number);
  // Main berdua: S.tim berisi nomor tim tiap pemain. Tanpa tim, tiap pemain hanya setim dengan dirinya sendiri.
  const setim = (S, a, b) => a === b || (!!S.tim && S.tim[a] === S.tim[b]);
  const teman = (S, i) => (S.tim ? S.tim.findIndex((x, k) => k !== i && x === S.tim[i]) : -1);
  const hasSet = (S, i, s) => B(S).every((t, k) => t.s !== s || (S.own[k] && setim(S, S.own[k].p, i))); // kelompok dihitung bersama teman setim
  const inRow = (S, i, side) => Object.keys(S.own).reduce((n, t) => n + (S.own[t].p === i && sideOf(S, +t) === side), 0);
  const hasRow = (S, t) => inRow(S, S.own[t].p, sideOf(S, t)) >= ISI_BARIS;
  const buyPrice = (p, t) => R5(B(p)[t].price * (ch(p).buy || 1) * p.mk * (p.plan ? .85 : 1));
  const MARGIN = 1.12, muraPrice = (p, t) => R5(buyPrice(p, t) * MARGIN), muraDp = (p, t) => R5(muraPrice(p, t) * .25);
  const debt = (p) => p.owe.reduce((a, o) => a + (o.each < 0 ? o.left : 0), 0); // bernilai negatif
  const mod = (S, s) => { const v = S.now && newsOf(S.now.i, S.now.lv).rev, m = musim(S); return (v ? (v[s] || v.all || 1) : 1) * (m && MUSIM[m].s.includes(s) ? RAMAI : 1); };
  const upPrice = (S, t) => { const o = S.own[t], p = S.players[o.p]; return R5(B(S)[t].price * .5 * (ch(p).up || 1) * (p.plan ? .85 : 1) * (p.lembur ? .6 : 1) * (p.kup ? .5 : 1) * (o.partner ? .5 : 1) * ((S.now && newsOf(S.now.i, S.now.lv).up) || 1)); };
  // Porsi penanam modal (mazhab Syafii): modalnya dibanding nilai usaha sekarang. Kalau pemilik menambah modal sendiri, porsinya mengecil.
  const porsi = (S, t) => { const v = S.own[t].inv; return v ? MODAL * Math.min(1, (v.v || v.amt / MODAL) / value(S, t)) : 0; };
  const value = (S, t) => R5(B(S)[t].price * (1 + .5 * S.own[t].lv));
  function revenue(S, t) { // yang dibayar pemain lain saat mampir
    const o = S.own[t], p = S.players[o.p], T = B(S)[t];
    return R5(T.price * RATE[o.lv] * (hasSet(S, o.p, T.s) ? 1.4 : 1) * mod(S, T.s) * (ch(p).rev || 1) * (p.viral ? 1.5 : 1) * (o.partner ? .5 : 1));
  }
  const fixed = (S, t) => { const o = S.own[t], q = B(S)[t].price * (ch(S.players[o.p]).ops || 1); return { gaji: R5(q * GAJI * (1 + .5 * o.lv)), sewa: hasRow(S, t) ? 0 : R5(q * SEWA) }; };
  const ops = (S, i) => owned(S, i).reduce((a, t) => { const f = fixed(S, t); return a + f.gaji + f.sewa; }, 0);
  const piutang = (S, i) => S.players.reduce((a, q) => a - q.owe.reduce((b, o) => b + (o.to === i ? o.left : 0), 0), 0); // yang dipinjam teman tetap milik yang meminjamkan
  const wealth = (S, i) => S.players[i].cash + debt(S.players[i]) + Object.keys(S.own).reduce((a, t) => { const o = S.own[t], v = value(S, t) * (o.partner ? .5 : 1) - (o.inv ? o.inv.amt : 0); return a + (o.p === i ? v : 0) + (o.inv && o.inv.p === i ? o.inv.amt : 0); }, 0) + piutang(S, i);
  const score = (S, i) => R5(wealth(S, i) + S.players[i].rep * REP);
  const nilaiTim = (S, i) => S.players.reduce((a, _, k) => a + (setim(S, k, i) ? score(S, k) : 0), 0);
  const menang = (S, i) => { const n = nilaiTim(S, i); return S.players.every((_, k) => nilaiTim(S, k) <= n); };

  // Usaha berjalan: pengunjung datang, bahan dibeli, gaji dan sewa dibayar. Hari diisi 1 untuk perkiraan tanpa acak.
  function trade(S, t, day) {
    const o = S.own[t], p = S.players[o.p], T = B(S)[t], f = fixed(S, t), free = p.gudang > 0;
    const gross = o.tutup ? 0 : R5(T.price * GR[o.lv] * day * mod(S, T.s) * (hasSet(S, o.p, T.s) ? 1.2 : 1) * (1 + Math.min(p.rep, 30) * .01) * (ch(p).rev || 1) * (p.viral ? 1.5 : 1) * (o.ramai ? 2 : 1));
    const bahan = free ? 0 : R5(gross * (hasRow(S, t) ? BAHAN_BARIS : BAHAN) * ((S.atur && S.atur.bahan) || 1)), gaji = free ? 0 : f.gaji, sewa = free ? 0 : f.sewa;
    return { gross, bahan, gaji, sewa, vis: Math.round(gross * 1000 / T.tiket), net: gross - bahan - gaji - sewa };
  }
  function books(S, extra) { // tutup buku semua usaha milik pemain yang sedang jalan
    const p = cur(S), list = owned(S, S.turn); if (!list.length) { S.books = null; return; }
    const b = { who: S.turn, vis: 0, gross: 0, cost: 0, net: 0, list: [] };
    list.forEach((t) => {
      const o = S.own[t], h = HARI[die(S, 4) - 1], x = trade(S, t, h[1]), cost = x.gross - x.net; let net = x.net;
      if (o.partner) net = R5(net * .5);
      if (o.inv) { const q = S.players[o.inv.p]; let s = R5(net * porsi(S, t)); if (s < 0) s = -Math.min(-s, Math.max(0, q.cash)); q.cash += s; net -= s; o.inv.got = (o.inv.got || 0) + s; }
      o.last = { ...x, hari: o.tutup ? 'libur' : h[0] }; o.shop = (o.shop || 0) + x.gross; o.day = (o.day || 0) + cost; o.nvis = (o.nvis || 0) + x.vis; o.bagi = (o.bagi || 0) + x.net - net;
      if (!extra) o.ramai = o.tutup = 0;
      p.cash += net; b.vis += x.vis; b.gross += x.gross; b.cost += cost; b.net += net; b.list.push({ t, vis: x.vis, net, hari: o.last.hari });
    });
    S.books = b; p.rw = p.rw || []; if (extra && p.rw.length) p.rw[p.rw.length - 1] += b.net; else p.rw.push(b.net);
    say(S, `${extra ? 'melayani pengunjung sekali lagi' : 'tutup buku'}: ${b.vis.toLocaleString('id-ID')} pengunjung, hasil bersih ${rp(b.net)}`);
  }

  function begin(S, again) {
    const p = cur(S); p.plan = p.gas = p.lembur = p.bantu = 0; if (p.cd) p.cd--; if (p.cd2) p.cd2--;
    S.steps = 0; S.upped = 0; S.card = null; S.offer = null; S.guest = null; S.books = null;
    if (again) { S.phase = 'roll'; return; }
    if (faseOf(S) > 1 && p.c !== 'baron' && p.cash < 60 && p.cash > 0) { const b = S.players.find((q) => q.c === 'baron'); if (b && !setim(S, S.players.indexOf(b), S.turn)) { const g = Math.min(10, p.cash); p.cash -= g; b.cash += g; say(S, `terkena Jerat Bunga Baron, kehilangan ${rp(g)}`); } }
    if (faseOf(S) === 3 && p.rep > 0 && p.owe.some((o) => o.riba)) { p.rep--; say(S, 'masih terjerat utang bunga, kepercayaan turun 1'); }
    p.owe = p.owe.filter((o) => {
      let n = o.each < 0 ? Math.max(o.each, o.left) : (--o.wait > 0 ? 0 : o.left);
      if (n < 0 && p.cash + n < 0) { say(S, `belum mampu membayar ${o.name}, diberi waktu tanpa bunga`); return true; }
      p.cash += n; o.left -= n; if (o.to != null) S.players[o.to].cash -= n; if (n) say(S, `${n < 0 ? 'membayar' : 'menerima'} ${o.name}: ${rp(Math.abs(n))}`);
      return o.left !== 0;
    });
    books(S); if (p.gudang) p.gudang--; p.viral = 0;
    resume(S);
  }
  // tentukan apa yang harus dilakukan pemain: menutup kas minus, menjawab tawaran, berjalan, atau bertindak
  function resume(S) {
    const p = cur(S);
    if (!S.steps) { const k = S.offers.findIndex((f) => f.k === 'bantu' && f.to === S.turn); if (k >= 0) { if (S.players[S.offers[k].from].cash >= S.offers[k].amt) { S.card = { k: 'tawaran', i: k }; S.phase = 'choice'; return; } S.offers.splice(k, 1); say(S, 'batal menerima bantuan, kas temannya sudah terpakai'); } }
    if (p.cash < 0) { if (owned(S, S.turn).length) { S.phase = 'debt'; return; } broke(S); }
    if (!S.steps && faseOf(S) && p.c !== 'baron' && !(S.tim && S.tim[S.turn]) && S.round % 5 === 2 && p.riba !== S.round) { p.riba = S.round; if (!p.owe.some((o) => o.riba)) { S.card = { k: 'riba', i: 0 }; S.phase = 'choice'; return; } }
    if (!S.steps && S.pesan && S.pesan.i === S.turn) { const o = S.pesan; if (S.own[o.a] && S.own[o.a].p === o.i && S.own[o.b] && S.own[o.b].p === o.j) { S.card = { k: 'pesanan', i: 0 }; S.phase = 'choice'; return; } S.pesan = null; }
    if (!S.steps) for (let k = 0; k < S.offers.length; k++) {
      const f = S.offers[k]; if (f.to !== S.turn) continue; const o = S.own[f.t];
      if (f.k === 'kongsi' ? !o || o.p !== f.to || !S.own[f.a] || S.own[f.a].p !== f.from : !o || o.p !== f.to || o.partner || S.players[f.from].cash < f.amt || (f.k === 'modal' && o.inv)) { S.offers.splice(k--, 1); continue; }
      S.card = { k: 'tawaran', i: k }; S.phase = 'choice'; return;
    }
    S.phase = S.steps ? 'act' : 'roll';
  }
  function pay(S, amount, to) { cur(S).cash -= amount; if (to != null) S.players[to].cash += amount; }
  function broke(S) {
    const p = cur(S); p.cash = 100; p.rep = Math.max(0, p.rep - 3); p.fell++;
    say(S, 'jatuh, lalu bangkit lagi dengan modal ' + rp(100));
  }
  const lossOf = (p, n) => (n < 0 ? R5(n * (ch(p).loss || 1)) : n);
  function tier(S) { // 1 sampai 3, dari babak awal ke akhir
    const x = (S.round - 1) / S.rounds, w = x < .3 ? [.7, .3] : x < .65 ? [.35, .45] : [.15, .45], v = rnd(S); return v < w[0] ? 1 : v < w[0] + w[1] ? 2 : 3;
  }
  function pickNews(S, good) { // kabar hanya tentang bidang yang ada di papan
    let i; do i = die(S, KABAR.length) - 1; while ((good && !KABAR[i].good) || (KABAR[i].s && KABAR[i].s[0] !== 'all' && !B(S).some((t) => KABAR[i].s.includes(t.s)))); return i;
  }
  const hqGain = (S) => { const p = cur(S), g = HQ + (ch(p).hq || 0); p.cash += g; return g; };

  function move(S, n) {
    const p = cur(S), L = LEN(S), was = p.pos; S.steps = n; p.pos = (was + n) % L; p.macet = 0; S.offer = null; S.guest = null; S.card = null;
    if (was + n >= L) say(S, `lewat Kantor Pusat, dapat tambahan modal ${rp(hqGain(S))}`);
    const t = p.pos, T = B(S)[t], o = S.own[t];
    if (T.k === 'umum' || T.k === 'masjid') p.umum[T.id] = 1;
    if (T.k === 'biz') {
      if (!o) { if (isOpen(S, t)) S.offer = t; else say(S, `melihat ${T.name}, baru dibuka putaran ${S.lock[t]}`); }
      else if (o.p !== S.turn) { S.card = { k: 'tamu', i: t }; S.guest = t; }
    } else if (T.k === 'umum') {
      // diundi, tapi tidak mengulang kejadian terakhir di tempat yang sama
      const U = UMUM[T.id]; S.lalu = S.lalu || {}; let v; do v = die(S, U.length) - 1; while (v === S.lalu[T.id] || (p.intai && !U[v][0]));
      p.intai = 0; S.lalu[T.id] = v; S.card = { k: 'umum', i: T.id, v, g: U[v][0] };
    }
    else if (T.k === 'kabar') { S.card = { k: 'kabar', i: pickNews(S, p.intai), lv: tier(S) }; p.intai = 0; }
    else if (T.k === 'peluang' || T.k === 'hikmah') {
      const g = rnd(S) < BAIK[T.k] * ((S.atur && S.atur.baik) || 1) || p.intai ? 1 : 0; p.intai = 0; S.card = { k: T.k, g, i: die(S, EVENTS[T.k][g].length) - 1, lv: tier(S) };
    } else if (T.k === 'masjid') S.card = { k: 'masjid', i: die(S, MASJID.length) - 1 };
    if (S.card) S.phase = 'choice'; else resume(S);
  }
  const nearest = (S) => { const p = cur(S), L = LEN(S); for (let n = 1; n < L; n++) { const t = (p.pos + n) % L; if (B(S)[t].k === 'biz' && !S.own[t] && isOpen(S, t)) return n; } return 0; };

  function cardInfo(S) {
    if (!S.card) return null;
    const p = cur(S), C = S.card, mine = owned(S, S.turn);
    if (C.k === 'kabar') { const K = newsOf(C.i, C.lv); return { kind: 'kabar', title: K.t, text: K.d, turns: K.rounds, good: K.good, lv: K.lv, opts: [{ label: 'Umumkan ke seluruh kota', cash: 0, rep: 0, news: 1 }] }; }
    if (C.k === 'tamu') {
      const o = S.own[C.i], q = S.players[o.p], fee = p.gas ? 0 : R5(revenue(S, C.i) * (ch(p).pay || 1)), nm = ch(q).name;
      return { kind: 'tamu', t: C.i, title: B(S)[C.i].name, text: `Kamu mampir di usaha milik ${nm}. Mau melakukan apa?`, opts: p.gas ? [{ label: 'Lewat saja, giliran ini bebas bayar', cash: 0, rep: 0 }] : [
        { label: 'Belanja seperti biasa', cash: -fee, rep: 1 },
        { label: 'Kerja sama promosi', cash: -R5(fee * .6), rep: 1, promo: 1, ramai: mine.length ? 1 : 0, note: `usaha ${nm} juga ramai, tapi giliran ini kamu tidak bisa memperkuat usaha` },
        { label: `Belajar dari ${nm}`, cash: -R5(fee * 1.25), rep: 0, kup: 1 }] };
    }
    if (C.k === 'riba') return { kind: 'riba', title: 'Tawaran Baron', text: `"Butuh uang? Ambil ${rp(RIBA[0])} sekarang. Nanti kembalikan ${rp(RIBA[1])}, dicicil ${RIBA[2]} giliran."`, opts: [{ label: 'Tolak, ini riba', cash: 0, rep: 1 }, { label: 'Terima pinjaman berbunga', cash: RIBA[0], rep: -4, riba: 1, later: [-RIBA[1], RIBA[2]] }] };
    if (C.k === 'pesanan') { const o = S.pesan, nm = ch(S.players[o.j]).name, X = B(S)[o.a].name, Y = B(S)[o.b].name;
      return { kind: 'pesanan', t: o.a, from: o.j, title: 'Pesanan besar', text: `${o.w} memesan paket dari dua usaha sekaligus. Kamu punya ${X}, ${nm} punya ${Y}.`, opts: [{ label: `Ajak ${nm}, kerjakan bagian masing-masing`, cash: 0, rep: 0, ajak: 1, note: `kalau ${nm} setuju, masing-masing dibayar ${rp(o.amt)} dan kepercayaan +1` }, { label: 'Kerjakan sebagian sendiri', cash: R5(o.amt * .4), rep: 0 }, { label: 'Lewatkan', cash: 0, rep: 0 }] }; }
    if (C.k === 'tawaran' && S.offers[C.i].k === 'kongsi') { const f = S.offers[C.i], nm = ch(S.players[f.from]).name; return { kind: 'tawaran', t: f.t, from: f.from, title: `${nm} mengajak kerja bersama`, text: `Pesanan besar butuh ${B(S)[f.a].name} milik ${nm} dan ${B(S)[f.t].name} milikmu. Pemesan membayar tiap usaha untuk bagiannya sendiri.`, opts: [{ label: 'Setuju, kerjakan bersama', cash: f.amt, rep: 1, deal: 1, note: `${nm} juga dapat ${rp(f.amt)}` }, { label: 'Tolak dengan baik', cash: 0, rep: 0 }] }; }
    if (C.k === 'tawaran' && S.offers[C.i].k === 'bantu') { const f = S.offers[C.i], nm = ch(S.players[f.from]).name, h = f.v === 'hibah';
      return { kind: 'bantuan', from: f.from, title: h ? `${nm} ingin memberi` : `${nm} ingin meminjami`, text: h ? `${nm} memberi ${rp(f.amt)}. Ini pemberian, tidak perlu dikembalikan.` : `${nm} meminjamkan ${rp(f.amt)}. Kamu mengembalikan tepat ${rp(f.amt)}, dicicil 4 giliran.`, opts: [{ label: 'Terima, terima kasih', cash: f.amt, rep: 0, deal: 1, later: h ? 0 : [-f.amt, 4] }, { label: 'Tidak perlu, simpan saja', cash: 0, rep: 0 }] }; }
    if (C.k === 'tawaran') {
      const f = S.offers[C.i], nm = ch(S.players[f.from]).name, T = B(S)[f.t], v = value(S, f.t);
      return f.k === 'beli' ? { kind: 'tawaran', t: f.t, from: f.from, title: `${nm} ingin membeli`, text: `${nm} menawar ${T.name} seharga ${rp(f.amt)}. Nilainya sekarang ${rp(v)}.`, opts: [{ label: 'Setuju, jual', cash: f.amt, rep: 0, deal: 1 }, { label: 'Tolak dengan baik', cash: 0, rep: 0 }] }
        : { kind: 'tawaran', t: f.t, from: f.from, title: `${nm} ingin menanam modal`, text: `${nm} memberi modal ${rp(f.amt)} untuk ${T.name}. Sebagai gantinya, ${nm} mendapat 30% hasil bersihnya tiap putaran, dan ikut menanggung kalau rugi. Porsinya mengecil kalau kamu menambah modal sendiri.`, opts: [{ label: 'Setuju, terima modalnya', cash: f.amt, rep: 0, deal: 1 }, { label: 'Tolak dengan baik', cash: 0, rep: 0 }] };
    }
    const raw = C.k === 'umum' ? [PLACES[C.i][1], ...UMUM[C.i][C.v].slice(1)] : C.k === 'masjid' ? ['Singgah di masjid', ...MASJID[C.i]]
      : EVENTS[C.k][C.g][C.i];
    const loss = C.g === 0, lv = C.lv || 0, m = lv ? KALI[lv - 1] : 1, big = (n) => (lv ? BULAT5(n * m) : n);
    const opts = raw.slice(2).map(([label, e0]) => {
      let e = e0, note; if (e.cek) { const ok = p.rep >= e.cek[0]; note = `kepercayaanmu ${p.rep}, ${ok ? 'cukup' : 'kurang dari ' + e.cek[0]}`; e = e.cek[ok ? 1 : 2]; }
      let cash = big((e.cash || 0) + (e.per || 0) * Math.max(1, mine.length));
      if (loss) cash = R5(lossOf(p, cash) * (p.shield && cash < 0 ? .5 : 1));
      return { ...e, label, note, cash, rep: e.rep ? e.rep + Math.sign(e.rep) * Math.max(0, lv - 1) : 0, free: e.free ? (lv === 3 ? 2 : 1) : 0, later: e.later && [big(e.later[0]), e.later[1]] };
    });
    return { kind: C.k === 'umum' ? C.i : C.k, title: raw[0], text: raw[1], opts, good: C.g, lv };
  }
  const now = (S) => (S.now ? newsOf(S.now.i, S.now.lv) : null);
  function news(S, i, lv) {
    const K = newsOf(i, lv); S.newsN = (S.newsN || 0) + 1; S.newsI = i; S.newsLv = lv;
    S.log.push({ n: ++S.n, who: -1, text: `${K.t}. ${K.d}` });
    if (K.rounds) S.now = { i, lv, left: S.players.length * K.rounds };
    S.players.forEach((p) => { if (K.all) { p.cash += K.all.cash > 0 ? K.all.cash : -Math.min(-K.all.cash, Math.max(0, p.cash)); p.rep += K.all.rep || 0; } if (K.cards) newHand(S, p); });
    if (K.low) S.players.slice().sort((a, b) => a.cash - b.cash)[0].cash += K.low;
  }
  const canUp = (S, t) => S.own[t] && S.own[t].p === S.turn && S.own[t].lv < MAX;
  function owe(p, name, total, n, to) { p.owe.push(total < 0 ? { name, left: total, each: -Math.ceil(-total / n), ...(to == null ? {} : { to }) } : { name, left: total, each: total, wait: n }); }
  // Bantuan untuk teman setim: hibah atau pinjaman tanpa tambahan. Dijawab temannya di awal gilirannya.
  const BANTU = 50, BUTUH = 60;
  function canBantu(S, v) { const k = teman(S, S.turn), p = cur(S); return k >= 0 && S.phase === 'act' && !p.bantu && p.cash >= BANTU && !S.offers.some((f) => f.k === 'bantu' && f.to === k) && (v !== 'qardh' || !S.players[k].owe.some((o) => o.to != null)); }
  const canMura = (S) => S.offer != null && cur(S).cash >= muraDp(cur(S), S.offer) && !cur(S).owe.some((o) => o.name === 'cicilan usaha');
  const canQardh = (S) => (S.phase === 'debt' || (S.phase === 'act' && cur(S).cash < 60)) && !cur(S).owe.some((o) => o.name === 'pinjaman komunitas');
  // catatan laporan tiap usaha
  function visit(S, t, i, fee) { const o = S.own[t]; o.got = (o.got || 0) + fee; o.vis = (o.vis || 0) + 1; o.hist = [{ i, fee, r: S.round }].concat(o.hist || []).slice(0, 5); }
  function report(S, t) {
    const o = S.own[t], cost = R5(o.cost ?? value(S, t)), got = R5(o.got || 0), shop = R5(o.shop || 0), day = R5(o.day || 0), bagi = R5(o.bagi || 0), net = shop + got - day - bagi;
    return { cost, got, shop, day, bagi, net, nvis: o.nvis || 0, vis: o.vis || 0, hist: o.hist || [], last: o.last, est: trade(S, t, 1), since: o.since || 1, back: cost > 0 ? Math.max(0, Math.min(100, Math.floor(net / cost * 100))) : 100 };
  }
  // tawaran ke pemilik usaha yang sedang dikunjungi, dijawab pemiliknya di awal gilirannya
  const bidAmt = (S, k) => R5(value(S, S.guest) * (k === 'beli' ? TAWAR : MODAL));
  function canBid(S, k) { if (S.phase !== 'act' || S.guest == null) return false; const o = S.own[S.guest]; return !!o && o.p !== S.turn && !o.partner && (k !== 'modal' || !o.inv) && cur(S).cash >= bidAmt(S, k) && !S.offers.some((f) => f.from === S.turn && f.t === S.guest); }

  function buy(S, t, kilat, mura) {
    const p = cur(S), c = mura ? muraDp(p, t) : buyPrice(p, t), T = B(S)[t];
    if (S.own[t] || !isOpen(S, t) || p.cash < c) return false;
    p.cash -= c; S.own[t] = { p: S.turn, lv: kilat && p.c === 'arga' ? 1 : 0, partner: 0, cost: mura ? muraPrice(p, t) : c, since: S.round }; S.offer = S.offer === t ? null : S.offer;
    const total = muraPrice(p, t);
    if (mura) { owe(p, 'cicilan usaha', c - total, 3); say(S, `membuka ${T.name} dengan cicilan: total ${rp(total)}, uang muka ${rp(c)}`); }
    else say(S, `${kilat ? 'pakai ' + ch(p).skill[0] + ', ' : ''}membuka ${T.name} (${rp(c)})`);
    learn(S, mura ? 'murabahah' : 'bai');
    return true;
  }
  // Hadiah sekali saja saat pertama kali menguasai satu kelompok atau satu baris.
  const HADIAH = { kelompok: [50, 2], baris: [60, 2] };
  function hadiah(S) {
    S.players.forEach((p, i) => { p.bon = p.bon || {};
      const give = (id, k, name, text) => { if (p.bon[id]) return; p.bon[id] = 1; const [c, q] = HADIAH[k]; p.cash += c; p.rep += q; S.hadiah = { n: (S.hadiah ? S.hadiah.n : 0) + 1, i, k, name }; say(S, `menguasai ${name}: hadiah ${rp(c)}, kepercayaan naik ${q}. ${text}`, i); };
      Object.keys(SECTORS).forEach((s) => { if (B(S).some((t) => t.s === s) && hasSet(S, i, s) && B(S).some((t, k) => t.s === s && S.own[k].p === i)) give(s, 'kelompok', 'kelompok ' + SECTORS[s][0], 'Pengunjung dan tarifnya naik.'); });
      const m = misi(S, i); if (m && !m.ok && m.now >= m.n) { p.misiOk = 1; p.cash += HADIAH_MISI[0]; p.rep += HADIAH_MISI[1]; S.hadiah = { n: (S.hadiah ? S.hadiah.n : 0) + 1, i, k: 'misi', name: m.t }; say(S, `menyelesaikan misi "${m.t}": dapat ${rp(HADIAH_MISI[0])}, kepercayaan naik ${HADIAH_MISI[1]}`, i); }
      BARIS.forEach((n, k) => { if (inRow(S, i, k) >= ISI_BARIS) give('b' + k, 'baris', n.toLowerCase(), 'Bebas sewa dan bahan lebih murah di sana.'); });
    });
  }
  const full = (S) => B(S).every((t, i) => t.k !== 'biz' || S.own[i] || !isOpen(S, i)); // semua usaha yang buka sudah ada pemiliknya
  const best = (S, f = () => true) => owned(S, S.turn).filter(f).sort((x, y) => B(S)[y].price - B(S)[x].price);
  const topUp = (S) => best(S, (t) => S.own[t].lv < MAX)[0];
  function skillReady(S) {
    const p = cur(S); if ((S.atur && S.atur.polos) || p.cd || !(S.phase === 'roll' || S.phase === 'act')) return false;
    if (p.c === 'arga' && full(S)) return topUp(S) != null;
    if (p.c === 'arga' || p.c === 'timbun') return B(S).some((t, i) => t.k === 'biz' && !S.own[i] && isOpen(S, i) && p.cash >= buyPrice(p, i));
    if (p.c === 'bimo') return owned(S, S.turn).length > 0;
    if (p.c === 'baron') return faseOf(S) > 1;
    if (p.c === 'wira') return S.phase === 'roll';
    return true;
  }
  function skill2Ready(S) {
    const p = cur(S); if ((S.atur && S.atur.polos) || !ch(p).skill2 || p.cd2 || !(S.phase === 'roll' || S.phase === 'act')) return false;
    if (p.c === 'wira') return S.phase === 'roll';
    if (p.c === 'raras') return p.cash >= 30;
    if (p.c === 'gora') return !S.upped && topUp(S) != null;
    return owned(S, S.turn).length > 0;
  }
  function skill2(S) {
    if (!skill2Ready(S)) return false; const p = cur(S), k = ch(p).skill2;
    p.cd2 = k[2]; say(S, `pakai ${k[0]}`);
    if (p.c === 'arga') books(S, 1);
    if (p.c === 'bimo') { p.gudang = 1; p.cash += 60; p.shield = 1; }
    if (p.c === 'wira') { newHand(S, p); p.intai = 1; p.macet = 0; }
    if (p.c === 'raras') { p.cash -= 30; p.rep += 3; const t = best(S)[0]; if (t != null) S.own[t].ramai = 1; }
    if (p.c === 'gora') p.lembur = 1;
    return true;
  }
  const NAMA = { istishna: 'biaya membuat pesanan', salam: 'hasil panen', ijarah: 'sewa mesin' };
  function choose(S, a) {
    const p = cur(S), C = S.card, c = cardInfo(S), o = c.opts[a.i]; if (!o) return false;
    S.card = null;
    if (o.news) { news(S, C.i, C.lv); resume(S); return true; }
    if (C.k === 'tamu') {
      const w = S.own[C.i].p, fee = -o.cash;
      p.tamu++; if (o.promo) { p.kongsi++; S.players[w].kongsi++; }
      if (fee) { visit(S, C.i, S.turn, fee); pay(S, fee, w); }
      say(S, `${o.promo ? 'kerja sama promosi' : o.kup ? 'belajar' : fee ? 'belanja' : 'mampir gratis'} di ${c.title} milik ${ch(S.players[w]).name}${fee ? ': ' + rp(fee) : ''}`);
      p.rep += o.rep; if (o.promo) { S.players[w].rep++; S.own[C.i].ramai = 1; const t = best(S)[0]; if (t != null) S.own[t].ramai = 1; S.upped = 1; }
      if (o.kup) p.kup = 1;
      resume(S); return true;
    }
    if (C.k === 'riba') { p.cash += o.cash; p.rep = Math.max(0, p.rep + o.rep); if (o.riba) { p.owe.push({ name: 'utang berbunga Baron', left: o.later[0], each: -Math.ceil(-o.later[0] / o.later[1]), riba: 1 }); p.kena = 1; say(S, `meminjam ${rp(o.cash)} dari Baron, harus kembali ${rp(-o.later[0])}`); } else say(S, 'menolak pinjaman berbunga dari Baron'); resume(S); return true; }
    if (C.k === 'pesanan') { const q = S.pesan; S.pesan = null; if (o.ajak) { S.offers.push({ from: S.turn, to: q.j, t: q.b, a: q.a, k: 'kongsi', amt: q.amt }); say(S, `mengajak ${ch(S.players[q.j]).name} mengerjakan pesanan besar`); } else if (o.cash) { p.cash += o.cash; say(S, `mengerjakan sebagian pesanan, dapat ${rp(o.cash)}`); } else say(S, 'melewatkan pesanan besar'); resume(S); return true; }
    if (C.k === 'tawaran') {
      const f = S.offers.splice(C.i, 1)[0], q = S.players[f.from], w = S.own[f.t], nm = ch(q).name;
      if (o.deal && f.k === 'bantu') { if (p.cash < BUTUH) q.rep++; q.cash -= f.amt; p.cash += f.amt; q.kongsi++; if (f.v === 'hibah') q.beri += f.amt; else { owe(p, 'pinjaman ' + nm, -f.amt, 4, f.from); learn(S, 'qardh'); } say(S, `menerima ${f.v === 'hibah' ? 'pemberian' : 'pinjaman tanpa tambahan'} ${rp(f.amt)} dari ${nm}`); }
      else if (o.deal && f.k === 'kongsi') { p.cash += f.amt; q.cash += f.amt; p.rep++; q.rep++; p.kongsi++; q.kongsi++; learn(S, 'bai'); say(S, `dan ${nm} menyelesaikan pesanan besar, masing-masing dibayar ${rp(f.amt)}`); }
      else if (!o.deal) say(S, `menolak tawaran ${nm} dengan baik`);
      else { q.cash -= f.amt; 
        if (f.k === 'modal') { p.cash += f.amt; w.inv = { p: f.from, amt: f.amt, got: 0, v: value(S, f.t) }; learn(S, 'musyarakah'); say(S, `menerima modal ${rp(f.amt)} dari ${nm} untuk ${B(S)[f.t].name}`); }
        else { const s = w.inv ? R5(f.amt * porsi(S, f.t)) : 0; if (s) S.players[w.inv.p].cash += s; p.cash += f.amt - s; p.sold++; S.own[f.t] = { p: f.from, lv: w.lv, partner: 0, cost: f.amt, since: S.round }; learn(S, 'bai'); say(S, `menjual ${B(S)[f.t].name} ke ${nm} seharga ${rp(f.amt)}`); } }
      resume(S); return true;
    }
    if (C.g === 0) p.shield = 0;
    p.rep = Math.max(0, p.rep + o.rep); if (o.rep > 0) { p.good++; if (o.cash < 0) p.beri -= o.cash; if (C.k === 'masjid' && o.cash < 0 && musim(S) === 'ramadan') p.rep++; }
    if (o.shield) p.shield = 1; if (o.cool) { p.cd = Math.max(0, p.cd - o.cool); p.cd2 = Math.max(0, p.cd2 - o.cool); }
    if (o.akad) learn(S, o.akad); if (o.later) owe(p, NAMA[o.akad] || 'uang dari pembeli', o.later[0], o.later[1]);
    say(S, `${c.title}: ${o.label.toLowerCase()}`);
    for (let f = 0; f < o.free; f++) { const t = topUp(S);
      if (t != null) { S.own[t].lv++; say(S, `${B(S)[t].name} naik ke tahap ${LEVELS[S.own[t].lv - 1]} gratis`); } else { p.cash += 30; say(S, `belum punya usaha, dapat modal ${rp(30)}`); } }
    if (o.ramai) best(S).slice(0, o.ramai).forEach((t) => { S.own[t].ramai = 1; say(S, `${B(S)[t].name} akan ramai putaran depan`); });
    if (o.tutup) { const t = best(S)[0]; if (t != null) { S.own[t].tutup = 1; say(S, `${B(S)[t].name} libur satu putaran`); } }
    if (o.turun) { const t = best(S, (x) => S.own[x].lv > 0)[0]; if (t != null) { S.own[t].lv--; say(S, `${B(S)[t].name} turun satu tahap`); } }
    if (o.kup) p.kup = 1; if (o.hand) newHand(S, p); if (o.macet) p.macet = 1;
    p.cash += o.cash; if (o.bulan) books(S, 1);
    if (o.extra) p.extra = 1;
    if (o.izin) { const t = Object.keys(S.lock).filter((x) => S.lock[x] > S.round).sort((x, y) => S.lock[x] - S.lock[y])[0];
      if (t != null) { S.lock[t] = S.round; S.baru = +t; say(S, `membantu ${B(S)[t].name} buka lebih awal`); } else { p.cash += 40; say(S, `semua toko sudah buka, dapat ${rp(40)}`); } }
    if (o.to || o.maju) { const L = LEN(S), n = o.maju || (B(S).findIndex((t) => t.id === o.to) - p.pos + L) % L; if (n) { move(S, n); return true; } }
    if (o.near) { const n = nearest(S); if (n) { move(S, n); return true; } }
    if (o.home) { p.pos = 0; say(S, `tiba di Kantor Pusat, dapat ${rp(hqGain(S))}`); }
    resume(S); return true;
  }

  function act(S, a) { const ok = langkah(S, a); if (ok && S.phase !== 'over') hadiah(S); return ok; }
  function langkah(S, a) {
    if (S.phase === 'over' || !a) return false; const p = cur(S); S.learn = null;
    switch (a.t) {
      case 'card': { const n = p.hand[a.i]; if (S.phase !== 'roll' || n == null || (p.macet && a.i !== 0)) return false;
        p.hand[a.i] = draw(S, p.hand); move(S, n); return true; }
      case 'skill': {
        if (!skillReady(S)) return false; const cd = ch(p).skill[2];
        if (p.c === 'arga' && full(S)) { const t = topUp(S); S.own[t].lv++; say(S, `pakai Ekspansi Kilat: ${B(S)[t].name} naik ke tahap ${LEVELS[S.own[t].lv - 1]} gratis`); }
        else if (p.c === 'arga' || p.c === 'timbun') { if (!B(S)[a.v] || B(S)[a.v].k !== 'biz' || !buy(S, a.v, 1)) return false; }
        if (p.c === 'bimo') { let g = 58; owned(S, S.turn).forEach((t) => { const x = R5(0.03 * revenue(S, t)); g += x; }); p.rep++; p.cash += g; say(S, `pakai Pelanggan Setia, dapat ${rp(g)} dan kepercayaan naik`); }
        if (p.c === 'raras') { p.viral = 1; p.rep += 2; const g = 3 * Math.min(p.rep, 25); p.cash += g; say(S, `pakai Cerita Menyentuh: kepercayaan naik 2, dapat ${rp(g)}, pemasukan naik separuh satu putaran`); }
        if (p.c === 'gora') { p.extra = 1; p.cash += 55; say(S, 'pakai Gaspol, akan jalan lagi tanpa bayar di usaha lawan'); }
        if (p.c === 'wira') { const n = a.v | 0; if (S.phase !== 'roll' || n < 1 || n >= LEN(S)) return false; p.cd = cd; p.plan = 1; say(S, `pakai Rencana Matang, menuju ${B(S)[(p.pos + n) % LEN(S)].name}`); move(S, n); return true; }
        if (p.c === 'rubi') { let g = 0; S.players.forEach((q, j) => { if (!setim(S, j, S.turn)) { const x = Math.min(15, Math.max(0, q.cash)); q.cash -= x; g += x; } }); p.cash += g; say(S, `memakai Timbangan Curang, mengambil ${rp(g)}`); }
        if (p.c === 'baron') { const q = S.players.filter((x, j) => !setim(S, j, S.turn)).sort((x, y) => y.cash - x.cash)[0], g = R5(Math.max(0, q.cash) * .1); q.cash -= g; p.cash += g; say(S, `menagih paksa ${ch(q).name}: ${rp(g)}`); }
        p.cd = p.c === 'baron' && faseOf(S) === 3 ? cd - 1 : cd; return true; }
      case 'skill2': return skill2(S);
      case 'mura': return S.phase === 'act' && canMura(S) && buy(S, S.offer, 0, 1);
      case 'qardh': if (!canQardh(S)) return false; p.cash += 100; owe(p, 'pinjaman komunitas', -100, 4); learn(S, 'qardh'); say(S, `meminjam ${rp(100)} dari komunitas, dikembalikan ${rp(100)}`); settle(S); return true;
      case 'final': S.rounds = S.round; return true; // batas waktu tercapai: putaran ini yang terakhir
      case 'buy': return S.phase === 'act' && S.offer != null && buy(S, S.offer);
      case 'up': { if (S.phase !== 'act' || S.upped || !canUp(S, a.v)) return false;
        const c = upPrice(S, a.v), o = S.own[a.v]; if (p.cash < c) return false; p.cash -= c; if (p.lembur) p.lembur = 0; else S.upped = 1; p.kup = 0; o.lv++; o.cost = (o.cost || 0) + c; if (o.lv === MAX) p.rep += 2;
        say(S, `memperkuat ${LEVELS[o.lv - 1]} di ${B(S)[a.v].name} (${rp(c)})`); return true; }
      case 'bid': { if (!['beli', 'modal'].includes(a.v) || !canBid(S, a.v)) return false; const o = S.own[S.guest], amt = bidAmt(S, a.v);
        S.offers.push({ from: S.turn, to: o.p, t: S.guest, k: a.v, amt }); say(S, `${a.v === 'beli' ? 'menawar' : 'menawarkan modal untuk'} ${B(S)[S.guest].name} milik ${ch(S.players[o.p]).name}: ${rp(amt)}`); return true; }
      case 'bantu': { if (!['hibah', 'qardh'].includes(a.v) || !canBantu(S, a.v)) return false; const k = teman(S, S.turn); p.bantu = 1; S.offers.push({ from: S.turn, to: k, k: 'bantu', v: a.v, amt: BANTU }); say(S, `menawarkan ${a.v === 'hibah' ? 'pemberian' : 'pinjaman tanpa tambahan'} ${rp(BANTU)} untuk ${ch(S.players[k]).name}`); return true; }
      case 'choose': return S.phase === 'choice' && choose(S, a);
      case 'partner': { const o = S.own[a.v]; if (!o || o.p !== S.turn || o.partner || o.inv || !(S.phase === 'act' || S.phase === 'debt')) return false;
        const g = R5(value(S, a.v) * .5); o.partner = 1; o.cost = (o.cost || 0) - g; p.cash += g; learn(S, 'musyarakah'); say(S, `mengajak patungan di ${B(S)[a.v].name}, dapat ${rp(g)}`); settle(S); return true; }
      case 'buyback': { const o = S.own[a.v]; if (!o || o.p !== S.turn || !o.partner || S.phase !== 'act') return false;
        const g = R5(value(S, a.v) * .5); if (p.cash < g) return false; o.partner = 0; o.cost = (o.cost || 0) + g; p.cash -= g; say(S, `membeli kembali bagian teman di ${B(S)[a.v].name}`); return true; }
      case 'sell': { const o = S.own[a.v]; if (!o || o.p !== S.turn || !(S.phase === 'act' || S.phase === 'debt')) return false;
        let g = R5(value(S, a.v) * .7 * (o.partner ? .5 : 1)); if (o.inv) { const s = R5(g * porsi(S, a.v)); S.players[o.inv.p].cash += s; g -= s; } delete S.own[a.v]; p.cash += g; p.sold++; say(S, `menjual ${B(S)[a.v].name} seharga ${rp(g)}`); settle(S); return true; }
      case 'end': if (S.phase !== 'act') return false; next(S); return true;
    }
    return false;
  }
  function settle(S) { if (S.phase === 'debt') resume(S); }
  function next(S) {
    const p = cur(S);
    if (p.extra) { p.extra = 0; if (p.cd) p.cd++; if (p.cd2) p.cd2++; begin(S, 1); p.gas = 1; return; }
    if (S.now && --S.now.left <= 0) S.now = null;
    S.turn = (S.turn + 1) % S.players.length;
    if (!S.turn) {
      if (++S.round > S.rounds) { S.round = S.rounds; S.phase = 'over'; return; }
      Object.keys(S.lock).forEach((t) => { if (S.lock[t] === S.round) { S.log.push({ n: ++S.n, who: -1, text: `Toko baru dibuka: ${B(S)[t].name}, harga ${rp(B(S)[t].price)}.` }); S.baru = +t; } });
      const m = musim(S); if (m !== S.musimN) { S.musimN = m; S.log.push({ n: ++S.n, who: -1, text: `${MUSIM[m].name} tiba. ${MUSIM[m].d}` }); }
      const fs = faseOf(S); if (fs && fs !== S.fase) { S.fase = fs; S.log.push({ n: ++S.n, who: -1, text: `Baron berganti taktik: ${FASE[fs - 1].t}.` }); }
      S.pesan = null; if (S.round % 4 === 2 && S.round < S.rounds) pesan(S);
      if (S.round % ((S.atur && S.atur.kabar) || 4) === 0) news(S, pickNews(S), tier(S)); // kabar otomatis tiap empat putaran
    }
    begin(S);
  }

  // Pesanan besar: butuh dua usaha milik dua pemain berbeda, dari dua bidang berbeda.
  function pesan(S) {
    const all = Object.keys(S.own).map(Number).filter((t) => !ch(S.players[S.own[t].p]).boss), c = [];
    all.forEach((a) => all.forEach((b) => { if (S.own[a].p !== S.own[b].p && B(S)[a].s !== B(S)[b].s) c.push([a, b]); }));
    if (!c.length) return; const [a, b] = c[die(S, c.length) - 1];
    S.pesan = { i: S.own[a].p, j: S.own[b].p, a, b, amt: BULAT5(45 + 45 * S.round / S.rounds), w: ['Sekolah', 'Rumah sakit', 'Panitia pernikahan', 'Balai Kota', 'Panitia festival'][die(S, 5) - 1] };
  }
  // Gelar di akhir: tiap pemain mendapat satu gelar dari hal yang paling menonjol padanya.
  const GELAR = [
    ['Paling Amanah', 'kepercayaan', (S, i) => S.players[i].rep, (v) => `Kepercayaan ${v}`],
    ['Paling Dermawan', 'beri', (S, i) => S.players[i].beri, (v) => `${rp(v)} untuk menolong orang`],
    ['Paling Tekun', 'kuat', (S, i) => owned(S, i).reduce((a, t) => a + S.own[t].lv, 0), (v) => `${v} tahap usaha diperkuat`],
    ['Juragan Toko', 'toko', (S, i) => owned(S, i).length, (v) => `Punya ${v} usaha`],
    ['Teman Berkongsi', 'kongsi', (S, i) => S.players[i].kongsi, (v) => `${v} kali bekerja sama`],
    ['Penjelajah Kota', 'umum', (S, i) => Object.keys(S.players[i].umum).length, (v) => `Singgah di ${v} tempat umum`],
    ['Tetangga Baik', 'tamu', (S, i) => S.players[i].tamu, (v) => `${v} kali mampir ke usaha lain`],
  ];
  function gelar(S) {
    const n = S.players.length, out = Array(n).fill(null), pakai = {};
    const c = []; GELAR.forEach((g, k) => { const v = S.players.map((_, i) => g[2](S, i)), avg = v.reduce((a, b) => a + b, 0) / n || 1; v.forEach((x, i) => ch(S.players[i]).boss || c.push([x === Math.max(...v) && x > 0 ? 100 + x / avg : x / avg, i, k, x])); });
    c.sort((a, b) => b[0] - a[0] || a[2] - b[2]).forEach(([, i, k, x]) => { if (out[i] || pakai[k]) return; pakai[k] = 1; out[i] = x > 0 ? { t: GELAR[k][0], d: GELAR[k][3](x) } : { t: 'Pantang Menyerah', d: 'Bermain sampai putaran terakhir' }; });
    return out;
  }

  // Bot: menilai tiap langkah dengan aturan sederhana.
  function landScore(S, n) {
    const p = cur(S), L = LEN(S), t = (p.pos + n) % L, T = B(S)[t], o = S.own[t]; let s = p.pos + n >= L ? 60 : 0;
    if (T.k === 'biz') { if (!o) s += isOpen(S, t) && p.cash >= buyPrice(p, t) + 30 ? 50 + T.price * .3 + 40 * B(S).filter((x, i) => x.s === T.s && S.own[i] && setim(S, S.own[i].p, S.turn)).length + 14 * Math.min(2, inRow(S, S.turn, sideOf(S, t))) : 0; else if (o.p !== S.turn) s += setim(S, o.p, S.turn) ? 34 : 38 - revenue(S, t) * .6; }
    else s += { peluang: 24, hikmah: 8, kabar: 10, umum: 20, masjid: 10, hq: 0 }[T.k];
    return s;
  }
  function pilih(S) { // nilai tiap pilihan kartu
    const p = cur(S), c = cardInfo(S), mine = owned(S, S.turn), left = S.rounds - S.round; let bi = 0, bs = -1e9;
    if (c.kind === 'riba' || c.kind === 'bantuan') return 0; if (c.kind === 'pesanan') return 0;
    if (c.kind === 'tawaran') { if (S.offers[S.card.i].k === 'kongsi' || S.offers[S.card.i].k === 'bantu') return 0; const f = S.offers[S.card.i], pair = hasSet(S, S.turn, B(S)[f.t].s); return f.k === 'beli' ? (left < 5 || (!pair && p.cash < 500) ? 0 : 1) : (p.cash < 420 && left > 2 ? 0 : 1); }
    const top = best(S)[0], jual = top != null ? Math.max(5, trade(S, top, 1).gross * .6) : 0, up = topUp(S);
    c.opts.forEach((o, i) => { let s = o.cash + (o.later ? o.later[0] : 0) + o.rep * (ch(p).boss ? 0 : REP) + (o.free && up != null ? 60 * o.free : 0) + (o.shield ? 12 : 0) + (o.home ? 90 : 0) - (p.cash + o.cash < 0 ? 200 : 0);
      s += (o.ramai || 0) * jual - (o.tutup ? jual * 1.6 : 0) - (o.turun && mine.some((t) => S.own[t].lv) ? 60 : 0) + (o.kup && up != null && left ? upPrice(S, up) * .45 : 0) + (o.bulan ? jual * mine.length * .7 : 0) + (o.near && nearest(S) ? 40 : 0) + (o.to || o.maju ? 25 : 0) + (o.extra && left ? 65 : 0) + (o.izin ? 30 : 0) + (o.hand ? 5 : 0) - (o.macet ? 20 : 0) + Math.min(o.cool || 0, Math.max(p.cd, p.cd2)) * 8;
      if (o.promo) s -= up != null && p.cash > 150 && left ? 40 : 5;
      if (s > bs) { bs = s; bi = i; } });
    return bi;
  }
  function bot(S) {
    const p = cur(S), mine = owned(S, S.turn), T = B(S), L = LEN(S);
    if (S.phase === 'choice') return { t: 'choose', i: pilih(S) };
    const luck = (((S.seed ^ (S.n * 7919)) >>> 3) % 100) / 100, lazy = p.lv === 0 && luck < .55;
    if (S.phase === 'debt') { if (canQardh(S) && p.cash >= -100) return { t: 'qardh' }; const w = mine.slice().sort((x, y) => value(S, x) - value(S, y)), f = w.filter((t) => !S.own[t].partner && !S.own[t].inv);
      const t = f.find((t) => value(S, t) * .5 >= -p.cash) ?? f[f.length - 1]; return t != null ? { t: 'partner', v: t } : { t: 'sell', v: w[0] }; }
    if (skill2Ready(S) && !lazy) {
      if (p.c === 'arga' ? mine.length > 1 || S.round > 6 : p.c === 'bimo' ? mine.length > 1 : p.c === 'gora' ? S.phase === 'act' && S.round < S.rounds && p.cash > 90 + upPrice(S, topUp(S)) * 1.2 : p.c === 'raras' ? mine.length > 0 && p.cash > 80 : true) return { t: 'skill2' };
    }
    if (skillReady(S) && !lazy) {
      if (p.c === 'arga' && full(S)) return { t: 'skill' };
      if (p.c === 'arga' || p.c === 'timbun') { const c = T.map((t, i) => i).filter((i) => T[i].k === 'biz' && !S.own[i] && isOpen(S, i) && p.cash >= buyPrice(p, i) + 60)
        .map((i) => [i, T[i].price + 90 * T.filter((x, k) => x.s === T[i].s && S.own[k] && setim(S, S.own[k].p, S.turn)).length]).sort((x, y) => y[1] - x[1])[0]; if (c) return { t: 'skill', v: c[0] }; }
      else if (p.c === 'wira') { let bn = 0, bs = 70; for (let n = 1; n < L; n++) { const s = landScore(S, n); if (s > bs) { bs = s; bn = n; } } if (bn) return { t: 'skill', v: bn }; }
      else if (p.c === 'bimo') { if (S.phase === 'act' && mine.length > 1) return { t: 'skill' }; }
      else if (p.c === 'raras') { if (S.phase === 'act' && mine.length > 0) return { t: 'skill' }; }
      else if ((p.c === 'baron' && faseOf(S) > 1) || p.c === 'rubi') return { t: 'skill' };
      else if (S.round < S.rounds || S.phase === 'act') return { t: 'skill' };
    }
    if (S.phase === 'roll') { let bi = 0; if (p.macet) return { t: 'card', i: 0 }; if (lazy) return { t: 'card', i: S.seed >>> 5 & 1 };
      p.hand.forEach((n, i) => { if (landScore(S, n) > landScore(S, p.hand[bi])) bi = i; }); return { t: 'card', i: bi }; }
    if (S.offer != null && p.cash >= buyPrice(p, S.offer) + 30) return { t: 'buy' };
    if (S.offer != null && !lazy && canMura(S) && p.cash >= muraDp(p, S.offer) + 60 && S.round < S.rounds - 3) return { t: 'mura' };
    if (!S.upped && !lazy && S.round < S.rounds) { const c = mine.filter((t) => canUp(S, t) && p.cash >= upPrice(S, t) + 90).sort((x, y) => (hasSet(S, S.turn, T[y].s) - hasSet(S, S.turn, T[x].s)) || T[y].price - T[x].price)[0]; if (c != null) return { t: 'up', v: c }; }
    if (S.guest != null && !lazy && S.round < S.rounds - 3) {
      if (canBid(S, 'beli') && !setim(S, S.own[S.guest].p, S.turn) && mine.some((t) => T[t].s === T[S.guest].s) && p.cash > bidAmt(S, 'beli') + 60) return { t: 'bid', v: 'beli' };
      if (canBid(S, 'modal') && p.cash > bidAmt(S, 'modal') + 130) return { t: 'bid', v: 'modal' };
    }
    const tm = teman(S, S.turn); if (tm >= 0 && !ch(p).boss && !ch(S.players[tm]).boss && S.players[tm].cash < BUTUH && p.cash > 220 && canBantu(S, 'hibah')) return { t: 'bantu', v: 'hibah' };
    const bk = mine.find((t) => S.own[t].partner && p.cash > value(S, t) * .5 + 150); if (bk != null) return { t: 'buyback', v: bk };
    return { t: 'end' };
  }
  // Adventure: tiga wilayah, tiap wilayah ditutup boss.
  const STAGES = [
    { name: 'Kedai pertama', rounds: 10, foe: [['bimo', 0]], text: 'Kamu baru membuka usaha di Pasar Kampung. Bimo mengajakmu berlomba dengan sehat.', lesson: 'Mulai dari yang kecil, dan niatkan untuk memberi manfaat.', dalil: [['H', 'HR Bukhari 1', 'Amal tergantung niatnya.', 'https://hadeethenc.com/id/browse/hadith/66511'], ['H', 'HR Bukhari 2072', 'Makanan terbaik adalah hasil kerja tangan sendiri. Nabi Dawud juga makan dari hasil kerjanya.', 'https://hadeethenc.com/id/browse/hadith/3752']] },
    { name: 'Ramai pembeli', rounds: 12, foe: [['raras', 0], ['gora', 0]], text: 'Pasar makin ramai. Raras dan Gora membuka usaha di sebelahmu.', lesson: 'Rezeki sudah dijamin Allah. Pesaing bisa membuatmu lebih baik.', dalil: [['Q', 'QS Hud: 6', 'Rezeki setiap makhluk di bumi dijamin Allah.', 'https://quran.com/id/hud/6']] },
    { name: 'Rubi, Si Timbangan Curang', rounds: 16, foe: [['rubi', 1, 700], ['bimo', 0]], text: 'Rubi mengurangi timbangan supaya untungnya besar. Tunjukkan bahwa dagang jujur bisa menang.', lesson: 'Celakalah orang yang curang dalam takaran dan timbangan.', dalil: [['Q', 'QS Al-Muthaffifin: 1-3', 'Celaka orang yang minta takaran penuh, tetapi mengurangi saat menakar untuk orang lain.', 'https://quran.com/id/al-mutaffifin/1-3'], ['H', 'HR Muslim 102', 'Nabi menegur penjual yang menyembunyikan bahan makanan basah. Menipu bukan jalan umat beliau.', 'https://www.hadits.id/hadits/muslim/102']] },
    { name: 'Pindah ke kota', rounds: 14, foe: [['wira', 0], ['arga', 1]], text: 'Kota Niaga penuh perencana ulung. Wira dan Arga sudah menunggumu.', lesson: 'Tepati janji dan akad yang sudah kamu buat.', dalil: [['Q', 'QS Al-Ma\'idah: 1', 'Penuhilah akad.', 'https://quran.com/id/al-maidah/1'], ['H', 'HR Bukhari 33', 'Berdusta, ingkar janji, dan berkhianat adalah tanda orang munafik.', 'https://www.hadits.id/hadits/bukhari/33']] },
    { name: 'Bazar besar', rounds: 14, foe: [['gora', 1], ['raras', 0]], text: 'Semua pengusaha kota turun ke bazar. Pilih langkahmu baik-baik.', lesson: 'Jual beli harus atas dasar suka sama suka.', dalil: [['Q', 'QS An-Nisa: 29', 'Perdagangan harus saling rela.', 'https://quran.com/id/an-nisa/29'], ['H', 'HR Bukhari 2079, Muslim 1532', 'Jujur dan terbuka membuat jual beli diberkahi.', 'https://www.hadits.id/hadits/bukhari/2079']] },
    { name: 'Tuan Timbun, Si Penimbun', rounds: 18, foe: [['timbun', 1, 600], ['raras', 0]], text: 'Tuan Timbun menyembunyikan barang supaya harganya melonjak. Warga kesulitan.', lesson: 'Menimbun bahan pokok adalah perbuatan dosa.', dalil: [['H', 'HR Muslim 1605', 'Orang yang menimbun bahan pokok itu berdosa.', 'https://www.hadits.id/hadits/muslim/1605']] },
    { name: 'Pelabuhan', rounds: 16, foe: [['bimo', 1, 430], ['wira', 1, 430]], text: 'Pelabuhan Besar membuka jalan ke pasar yang lebih luas.', lesson: 'Catat setiap utang dan perjanjian.', dalil: [['Q', 'QS Al-Baqarah: 282', 'Catat utang yang punya batas waktu dengan adil.', 'https://quran.com/id/al-baqarah/282'], ['U', 'Ibnu Abbas', 'Ayat ini mencakup jual beli yang dibayar di muka.', 'https://almanhaj.or.id/3029-jual-beli-salam-dan-syaratnya.html']] },
    { name: 'Badai usaha', rounds: 16, foe: [['arga', 1], ['gora', 1], ['raras', 0]], text: 'Tiga pesaing kuat, satu pelabuhan. Mentalmu diuji di sini.', lesson: 'Kalau ada yang kesulitan membayar, beri dia waktu.', dalil: [['Q', 'QS Al-Baqarah: 280', 'Beri waktu sampai ia lapang.', 'https://quran.com/id/al-baqarah/280'], ['H', 'HR Bukhari 2078', 'Seorang pedagang memaafkan utang orang yang kesulitan, lalu Allah memaafkannya.', 'https://www.hadits.id/hadits/bukhari/2078']] },
    { name: 'Baron, Si Rentenir', rounds: 20, foe: [['baron', 1, 720], ['wira', 0]], text: 'Baron meminjamkan uang dengan bunga sampai warga terjerat. Bebaskan pelabuhan dengan bisnis yang halal.', lesson: 'Allah menghalalkan jual beli dan mengharamkan riba.', dalil: [['Q', 'QS Al-Baqarah: 275-276', 'Allah memusnahkan riba dan menyuburkan sedekah.', 'https://quran.com/id/al-baqarah/275-280'], ['H', 'HR Muslim 1598', 'Pemakan riba, pemberinya, pencatatnya, dan dua saksinya sama-sama dilaknat.', 'https://www.hadits.id/hadits/muslim/1598'], ['U', 'Ibnu Qudamah, Al-Mughni 6/436', 'Pinjaman yang mensyaratkan tambahan itu haram, tanpa perbedaan pendapat.', 'https://rumaysho.com/15186-sepakat-ulama-utang-piutang-yang-ada-keuntungan-dihukumi-riba.html']] },
  ];
  // Petualangan berdua: selalu dua lawan dua, giliran berselang-seling, nilai tim dijumlahkan.
  const BERDUA = [
    { rounds: 10, foe: [['bimo', 0, 600], ['raras', 0, 600]], text: 'Kalian baru membuka usaha di Pasar Kampung. Bimo dan Raras mengajak berlomba dengan sehat.' },
    { rounds: 11, foe: [['raras', 0, 700], ['gora', 0, 700]] },
    { rounds: 12, foe: [['rubi', 1, 700], ['bimo', 1]] },
    { rounds: 12, foe: [['wira', 1], ['arga', 1]] },
    { rounds: 12, foe: [['gora', 1, 600], ['raras', 0, 700]] },
    { rounds: 13, foe: [['timbun', 1, 600], ['raras', 1]] },
    { rounds: 13, foe: [['bimo', 1, 430], ['wira', 1, 430]] },
    { rounds: 13, foe: [['arga', 1, 470], ['gora', 1, 470]], text: 'Dua pesaing terkuat, satu pelabuhan. Mental kalian diuji di sini.' },
    { rounds: 14, foe: [['baron', 1, 850], ['wira', 1]] },
  ];
  function duoSeats(k, a, b) {
    const used = [a, b], F = BERDUA[k].foe, f = F.map(([c, lv, cash]) => { if (used.includes(c)) c = ['bimo', 'raras', 'gora', 'wira', 'arga'].find((x) => !used.includes(x) && !F.some((y) => y[0] === x)); used.push(c); return { c, bot: true, lv, cash, tim: 1 }; });
    return [{ c: a, bot: false, tim: 0 }, f[0], { c: b, bot: false, tim: 0 }, f[1]];
  }
  function stageSeats(k, me) {
    const used = [me], free = ['bimo', 'raras', 'gora', 'wira', 'arga'];
    return [{ c: me, bot: false }].concat(STAGES[k].foe.map(([c, lv, cash]) => {
      if (used.includes(c)) c = free.find((x) => !used.includes(x) && !STAGES[k].foe.some((f) => f[0] === x));
      used.push(c); return { c, bot: true, lv, cash };
    }));
  }
  root.Engine = { MUSIM, musim, misi, HADIAH_MISI, PEKAN, FASE, faseOf, RIBA, gelar,  UMUM, BARIS, ISI_BARIS, HADIAH, sideOf, inRow, hasRow,  STAGES, stageSeats, BERDUA, duoSeats, setim, teman, nilaiTim, menang, canBantu, BANTU, BUTUH, LEVEL_M, KABAR, TINGKAT, BOARDS, B, LEN, SHOPS, isOpen, GR, MODAL, porsi, report, trade, full, newsOf, now, mod, CHARS, AKAD, MAX, muraPrice, muraDp, canMura, canQardh, canBid, bidAmt, debt, SECTORS, LEVELS, LEVEL_TEXT, HQ, REP, RATE, create, act, bot, cur, owned, hasSet, buyPrice, upPrice, value, revenue, ops, wealth, score, cardInfo, skillReady, skill2Ready, canUp, rp };
})(typeof window === 'undefined' ? globalThis : window);
// Campuran dua warna heksa, p persen warna pertama. Dihitung di sini karena iPhone lama belum mengenal color-mix.
globalThis.campur = (a, p, b) => {
  const u = (h) => { const x = String(h).slice(1); return (x.length === 3 ? [...x].map((c) => c + c) : x.match(/../g) || []).map((c) => parseInt(c, 16)); }, A = u(a), Z = u(b);
  return A.length === 3 && Z.length === 3 && ![...A, ...Z].some(Number.isNaN) ? '#' + A.map((v, i) => Math.round((v * p + Z[i] * (100 - p)) / 100).toString(16).padStart(2, '0')).join('') : a;
};
