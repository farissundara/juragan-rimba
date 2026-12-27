// Tiga pilihan halaman utama. d berisi data yang sudah disiapkan ui.js; semua tombol memakai data-a yang sama.
(function () {
  const IK = {
    local: '<circle cx="8" cy="8" r="3.500"/><circle cx="16.500" cy="9" r="3"/><path d="M2 20c0-5 3-7 6-7s6 2 6 7M15 13.500c4 0 6.500 2 6.500 6"/>', online: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M8.500 13v1.500M15.500 13v1.500M2 12v4M22 12v4"/>', pekan: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v4M8 20h8"/>',
    koleksi: '<path d="M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 3-7 3-8 0z"/>', tampilan: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-2 3-4 0-5-4-8-9-8z"/><path d="M8 10v.1M12 7.500v.1M16 10v.1"/>',
    akad: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', kredit: '<path d="M12 3l2.800 5.800 6.200.9-4.500 4.400 1 6.300L12 17.400 6.500 20.400l1-6.300L3 9.700l6.200-.9z"/>', main: '<path d="M8 5l11 7-11 7z"/>',
  };
  const ik = (k) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const tb = (id, isi, cls = '', gaya = '') => `<button class="${cls}" data-a="page" data-v="${id}" ${gaya && `style="${gaya}"`}>${isi}</button>`;
  const ganti = (d) => `<div class="halsw" role="group" aria-label="Pilihan halaman utama"><span>Halaman utama</span>${[1, 2, 3].map((n) => `<button data-a="hal" data-v="${n}" aria-pressed="${d.hal === n}">${n}</button>`).join('')}</div>`;
  const blok = (x, y, w, id, d, z = 0) => `<div class="blk" style="left:${x - w / 2}px;top:${y - w * .88}px;width:${w}px;z-index:${Math.round(y) + z}">${Tema.iso(id)}</div>`;
  const orang = (x, y, h, c, i = 0) => `<div class="org" style="left:${x - h * .35}px;top:${y - h}px;width:${h * .7}px;height:${h}px;z-index:${Math.round(y) + 1};animation-delay:${-i * .37}s">${Art.full(c)}</div>`;
  const tanah = (cx, cy, a, b, W, H, isi = '') => { const p = (k, dy) => `M${cx} ${cy - b * k + dy}L${cx + a * k} ${cy + dy}L${cx} ${cy + b * k + dy}L${cx - a * k} ${cy + dy}Z`; return `<svg class="tnh" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${p(1.09, 22)}" fill="var(--busa)"/><path d="${p(1, 20)}" fill="var(--sisi2)"/><path d="${p(1, 11)}" fill="var(--sisi)"/><path d="${p(1, 0)}" fill="var(--rumput)"/>${isi}</svg>`; };
  const jalan = (q) => `<path d="${q}" stroke="var(--jalan)" stroke-width="22" fill="none" stroke-linejoin="round"/><path d="${q}" stroke="#e2e2de" stroke-width="2" stroke-dasharray="6 8" fill="none" stroke-linejoin="round"/>`;
  const lanjut = (d) => (d.game ? `<button class="lnj" data-a="resume">${ik('main')}<span><b>Lanjutkan permainan</b>Putaran ${d.game.round} dari ${d.game.rounds}</span></button>` : '');
  const petual = (d) => (d.selesai >= d.babak ? 'Semua babak selesai' : `Babak ${d.selesai + 1}: ${d.nama}`);
  const kred = (d, cls) => (d.tamat ? tb('kredit', `${ik('kredit')}<b>Kredit</b>`, cls) : '');

  window.Beranda = {
    // 1. Kota Hidup: pemandangan kota di atas, tombol main yang jelas di bawah
    1: (d) => `<div class="b1 lt-hijau">${ganti(d)}<div class="pmd"><h1 class="lgo"><img src="ikon/logo.svg?v=2" width="660" height="240" alt="Juragan Rimba"></h1><div class="pulau p1" aria-hidden="true">${tanah(180, 178, 176, 100, 360, 310, jalan('M92 128L268 228M268 128L92 228'))}
      ${blok(180, 124, 92, 'masjid', d)}${blok(94, 172, 88, 'kopi', d)}${blok(266, 172, 88, 'sekolah', d)}${blok(180, 172, 74, 'taman', d)}${blok(136, 224, 84, 'batik', d)}${blok(226, 224, 84, 'dessert', d)}${orang(66, 222, 62, 'bimo', 1)}${orang(180, 258, 84, d.me, 2)}${orang(296, 222, 62, 'raras', 3)}</div></div>
      <div class="pnl">${lanjut(d)}${tb('adv', `<i>${Art.head(d.lawan)}</i><span><b>Petualangan</b>${petual(d)}</span>${ik('main')}`, 'utm')}
      <div class="tri">${tb('local', `${ik('local')}<b>Main bareng</b><small>Satu HP</small>`, '', '--c:#14683e')}${tb('online', `${ik('online')}<b>Main online</b><small>${d.online}</small>`, '', '--c:#4a41ad')}${tb('bot', `${ik('bot')}<b>Lawan komputer</b><small>1 sampai 4 lawan</small>`, '', '--c:#b45309')}</div>
      <div class="kcl">${tb('pekan', `${ik('pekan')}<b>Tantangan</b>`)}${tb('koleksi', `${ik('koleksi')}<b>Koleksi</b>`)}${tb('akad', `${ik('akad')}<b>Buku Akad</b>`)}${tb('tampilan', `${ik('tampilan')}<b>Tampilan</b>`)}${kred(d)}</div></div></div>`,
    // 2. Pulau Menu: setiap bangunan adalah pintu ke satu menu
    2: (d) => { const T = [['adv', 'hq', 'Petualangan', 180, 158, 118, '#d62839'], ['local', 'taman', 'Main bareng', 82, 226, 100, '#14683e'], ['online', 'stasiun', 'Main online', 278, 226, 100, '#4a41ad'], ['bot', 'kasir', 'Lawan komputer', 180, 292, 100, '#b45309'], ['pekan', 'alun', 'Tantangan', 82, 362, 100, '#7b2fb5'], ['koleksi', 'batik', 'Koleksi', 278, 362, 100, '#1479b8'], ['akad', 'pustaka', 'Buku Akad', 180, 430, 100, '#0f6d57'], ['tampilan', 'cetak', 'Tampilan', 82, 498, 100, '#c2378f']];
      if (d.tamat) T.push(['kredit', 'balai', 'Kredit', 278, 498, 100, '#2b1636']);
      const J = 'M180 150L82 220L180 290L278 220ZM180 290L82 356L180 424L278 356ZM180 424L82 492' + (d.tamat ? 'M180 424L278 492' : '');
      return `<div class="b2 lt-hijau">${ganti(d)}<h1 class="lgo"><img src="ikon/logo.svg?v=2" width="660" height="240" alt="Juragan Rimba"></h1><p class="ajk">Ketuk bangunan untuk masuk</p><div class="pulau p2"><svg class="tnh" viewBox="0 0 360 560" width="360" height="560" aria-hidden="true"><g stroke-linejoin="round"><path d="M180 52L350 160V480L250 560H110L10 480V160Z" fill="var(--busa)"/><path d="M180 64L342 164V486L246 556H114L18 486V164Z" fill="var(--sisi2)"/><path d="M180 58L342 158V472L246 542H114L18 472V158Z" fill="var(--rumput)"/></g>${jalan(J)}</svg>
      ${T.map(([id, g, n, x, y, w, c]) => tb(id, `${Tema.iso(g)}<b>${n}</b>`, 'gdg', `--c:${c};left:${x - 62}px;top:${y - w * .86}px;--w:${w}px;z-index:${y}`)).join('')}${orang(232, 176, 58, d.me, 1)}${orang(128, 312, 46, 'gora', 2)}${orang(232, 446, 46, 'wira', 3)}</div>${d.game ? `<div class="bwh">${lanjut(d)}</div>` : ''}</div>`; },
    // 3. Lobi Juragan: karaktermu di tengah, kemajuan dan babak berikutnya langsung terlihat
    3: (d) => { const i = d.ids.indexOf(d.me), n = d.ids.length, C = d.C[d.me];
      return `<div class="b3 lt-hijau" style="--c:${C.color}">${ganti(d)}<div class="cip"><span>${ik('kredit')}<b>${d.bintang}/${d.babak * 3}</b> bintang</span><span>${ik('pekan')}<b>${d.lencana}</b> lencana</span><span>${ik('akad')}<b>${d.akad}/${d.akadN}</b> akad</span></div>
      <div class="pgg"><h1 class="lgo"><img src="ikon/logo.svg?v=2" width="660" height="240" alt="Juragan Rimba"></h1><button class="pnh" data-a="me" data-v="${d.ids[(i + n - 1) % n]}" aria-label="Karakter sebelumnya"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><div class="tkh"><div class="alsb"></div>${Art.full(d.me, C.animal + ' ' + C.name)}</div><button class="pnh" data-a="me" data-v="${d.ids[(i + 1) % n]}" aria-label="Karakter berikutnya"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button><div class="nma"><h2>${C.name}</h2><span>${C.title}</span></div></div>
      <div class="pnl">${lanjut(d)}${tb('adv', `<i>${Art.head(d.lawan)}</i><span><b>Petualangan</b>${petual(d)}<em>${Array.from({ length: d.babak }, (_, k) => `<u class="${k < d.selesai ? 'y' : ''}"></u>`).join('')}</em></span>${ik('main')}`, 'utm')}
      <div class="tri">${tb('local', `${ik('local')}<b>Main bareng</b>`, '', '--c:#14683e')}${tb('online', `${ik('online')}<b>Main online</b>`, '', '--c:#4a41ad')}${tb('bot', `${ik('bot')}<b>Lawan komputer</b>`, '', '--c:#b45309')}</div></div>
      <nav class="bar5" aria-label="Menu lain">${tb('pekan', `${ik('pekan')}<b>Tantangan</b>`)}${tb('koleksi', `${ik('koleksi')}<b>Koleksi</b>`)}${tb('akad', `${ik('akad')}<b>Akad</b>`)}${tb('tampilan', `${ik('tampilan')}<b>Tampilan</b>`)}${kred(d)}</nav></div>`; },
  };
})();
