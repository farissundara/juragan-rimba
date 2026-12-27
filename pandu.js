// Panduan permainan pertama. Isinya mengikuti keadaan papan, jadi tidak pernah menyuruh hal yang tidak bisa dilakukan.
// d = { n: giliran yang sudah dipandu, lihat: istilah yang sudah dijelaskan, mati: dilewati }
(function () {
  const LAMA = 3; // banyaknya giliran yang dipandu langkah demi langkah
  const rp = (n) => 'Rp' + n + ' jt';
  const kunci = (S) => [S.seed, S.round, S.turn, S.phase, S.players[S.turn].extra || 0].join('.');
  // Langkah demi langkah: [judul, isi, yang disorot]
  function langkah(S, k, n) {
    if (S.phase === 'roll') {
      if (n === 0) return ['Pilih satu kartu', 'Angka adalah jumlah langkah. Tempat yang ada harganya bisa jadi usahamu.', '.hand'];
      if (n === 1) return k.untung > 0 ? ['Usahamu sudah bekerja', `Pengunjung belanja dan kamu dapat ${rp(k.untung)}. Ini terjadi tiap awal giliranmu. Sekarang pilih kartu lagi.`, '.hand']
        : ['Giliranmu lagi', 'Usahamu nanti memberi uang tiap awal giliran. Cari kartu yang ada harganya.', '.hand'];
      return ['Lihat kartumu di bawah', 'Kas adalah uang di tangan. Nilai menjumlahkan kas, usaha, dan kepercayaan.', '.pl .p.on'];
    }
    if (S.phase !== 'act') return null;
    if (k.beli) return ['Tempat ini belum dimiliki', 'Buka usahanya. Tiap putaran pengunjung akan belanja di sana.', '[data-a=buy]'];
    if (k.cicil) return ['Kasmu belum cukup', 'Kamu bisa membelinya dengan cicilan. Totalnya disebut di awal dan tidak bisa berubah.', '[data-a=mura]'];
    if (k.kuat) return ['Perkuat usahamu', 'Usaha yang lebih kuat didatangi lebih banyak pengunjung. Bisa sekali tiap giliran.', '[data-a=ups]'];
    return ['Giliranmu beres', n === LAMA - 1 ? 'Ketuk Selesai. Setelah ini kamu bisa main sendiri.' : 'Ketuk Selesai. Pemain lain akan jalan, lalu giliranmu lagi.', '[data-a=end]'];
  }
  // Istilah yang dijelaskan saat pertama kali muncul di tombol
  const ISTILAH = [
    ['siap', (S) => S.phase === 'roll', 'Kamu sudah bisa main', 'Istilah baru akan dijelaskan saat pertama kali muncul. Panduan ini bisa diulang dari Cara main.', ''],
    ['cicil', (S, k) => k.cicil || k.bisaCicil, 'Beli dengan cicilan', 'Bayar uang muka dulu, sisanya dicicil. Untung penjual disebut di awal, jadi bukan bunga.', '[data-a=mura]'],
    ['qardh', (S, k) => k.qardh, 'Pinjam komunitas', 'Pinjaman untuk menolong. Kamu terima Rp100 jt dan mengembalikan tepat Rp100 jt.', '[data-a=qardh]'],
    ['bid', (S, k) => k.tawar, 'Tanam modal atau tawar beli', 'Tanam modal: ikut untung dan ikut rugi. Tawar beli: pemilik bebas menolak.', '[data-a=bid]'],
    ['kuat', (S, k) => k.kuat, 'Perkuat usahamu', 'Naikkan tahap usaha supaya pengunjungnya bertambah. Bisa sekali tiap giliran.', '[data-a=ups]'],
    ['jurus', (S, k) => k.jurus, 'Jurusmu siap', 'Tiap karakter punya dua kemampuan khusus. Ketuk untuk membaca kegunaannya dulu.', '.sk.ok'],
    ['misi', (S) => S.phase === 'roll' && S.round >= 4, 'Kamu punya misi', 'Lihat kotak di bawah kartu pemain. Kalau tercapai, ada hadiah kas dan kepercayaan.', '.misi'],
    ['peta', (S) => S.phase === 'roll' && S.round >= 5, 'Mau melihat seluruh papan?', 'Ketuk peta kecil, lalu ketuk satu tempat untuk membaca keterangannya.', '.alat.kecil'],
    ['musim', (S) => S.phase === 'roll' && S.round >= 6, 'Ada musim di kota ini', 'Ramadan, panen, dan liburan membuat bidang usaha tertentu lebih ramai.', '.mus'],
  ];
  const LEMBAR = {
    tamu: ['Kamu mampir ke usaha pemain lain', 'Belanjamu menjadi pemasukan pemiliknya. Pilihan lain bisa menambah kepercayaan atau ilmu.'],
    peluang: ['Ini kartu Peluang', 'Tiap pilihan ada akibatnya, tertulis kecil di bawahnya. Pilihan yang jujur sering menambah kepercayaan.'],
    hikmah: ['Ini kartu Tantangan', 'Kadang baik, kadang ujian. Pikirkan akibatnya, bukan hanya uangnya.'],
    kabar: ['Ini Kabar Kota', 'Kejadian ini berlaku untuk semua pemain selama beberapa putaran.'],
    tawaran: ['Ada tawaran dari pemain lain', 'Terima kalau menurutmu adil. Menolak juga boleh dan tidak ada hukumannya.'],
    pesanan: ['Ini pesanan besar', 'Butuh dua usaha milik dua pemain. Tiap pemain dibayar untuk bagiannya sendiri.'],
    debt: ['Kasmu kurang', 'Belum kalah. Pilih satu jalan keluar di bawah, semuanya tanpa bunga.'],
    umum: ['Ini tempat umum', 'Tidak bisa dimiliki, tetapi selalu ada yang bisa kamu lakukan di sini.'],
  };
  const pertama = (S) => (S.net ? S.net.me : S.players.findIndex((q) => !q.bot));
  const boleh = (S, d) => !d.mati && S.turn === pertama(S);
  const baru = (d, id, S) => { const x = kunci(S); if (d.lihat[id] && d.lihat[id] !== x) return false; d.lihat[id] = x; return true; };
  window.Pandu = {
    awal: () => ({ n: 0, lihat: {}, mati: 0 }),
    tip(S, k, d) {
      if (!boleh(S, d)) return null;
      if (d.n < LAMA) { const t = langkah(S, k, d.n); return t && { no: d.n + 1, dari: LAMA, t: t[0], d: t[1], ke: t[2] }; }
      for (const [id, syarat, t, isi, ke] of ISTILAH) if (syarat(S, k) && baru(d, id, S)) return { t, d: isi, ke };
      return null;
    },
    lembar(S, jenis, d) { const id = LEMBAR[jenis] ? jenis : jenis === 'masjid' || jenis === 'riba' ? null : 'umum'; return id && boleh(S, d) && baru(d, 'l_' + id, S) ? LEMBAR[id] : null; },
    jalan: (S, d) => !d.mati && d.n < LAMA && S.phase !== 'over',
    selesai(S, d) { if (boleh(S, d) && d.n < LAMA) d.n++; },
  };
})();
