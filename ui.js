{
  const E = window.Engine, { CHARS, SECTORS, LEVELS, LEVEL_M, LEVEL_TEXT, AKAD, STAGES, rp } = E, ids = Object.keys(CHARS).filter((c) => !CHARS[c].boss);
  const $ = (s) => document.querySelector(s), app = $('#app'), modal = $('#modal'), KEY = 'juragan-rimba-5';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let S = null, busy = false, view = [], timer = 0, picking = false, run = 0, left = 0;
  // prog: bintang per babak Adventure; akad: kartu akad yang sudah terbuka
  let cfg = { me: 'arga', local: ['arga', 'raras'], foeC: [], foes: 3, lv: 1, stars: [], duo: [], dua: 0, kawan: 'raras', akad: [], game: null, ms: 0, kos: {}, gaya: '', tema: '', papan: 'klasik', hal: 1, pnd: Pandu.awal(), vs: 13, st: {}, lencana: {} }, page = 'home', stage = 0;
  const LIMIT = 18 * 60000; // batas atas satu permainan, meniru durasi Mobile Legends
  const ROUNDS = { 2: 16, 3: 14, 4: 12, 5: 11 };
  const SP = { hq: '#d62839', masjid: '#0f8b6d', pasar: '#d9560b', balai: '#5d5470', peluang: '#c98a00', hikmah: '#6a4c93', kabar: '#0b7285', umum: '#2f8f6b', halte: '#2563a8', stasiun: '#2563a8', dermaga: '#2563a8', bandara: '#2563a8' };
  const ANGKUT = ['halte', 'stasiun', 'dermaga', 'bandara'];
  const T = () => E.B(S), LEN = () => E.LEN(S), BD = () => E.BOARDS[S.b];
  const col = (t) => (t.k === 'biz' ? SECTORS[t.s][1] : SP[t.id] || SP[t.k]);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ S: S && S.net ? null : S, cfg, page: S && S.net ? 'home' : page })); } catch (e) { /* tanpa simpanan pun tetap jalan */ } };
  // petak 0 di kanan bawah, berjalan searah jarum jam
  const xy = (i) => { const c = BD().cols - 1, r = BD().rows - 1; return i < c ? [c - i, r] : i < c + r ? [0, r - (i - c)] : i < 2 * c + r ? [i - c - r, 0] : [c, i - 2 * c - r]; };

  const JENIS = { Q: 'Al-Quran', H: 'Hadits sahih', U: 'Ulama', F: 'Fatwa' };
  const SEDEKAH = [['Q', 'QS Al-Baqarah: 276', 'Allah menyuburkan sedekah.', 'https://quran.com/id/al-baqarah/275-280'], ['H', 'HR Muslim 2588', 'Sedekah tidak mengurangi harta.', 'https://hadeethenc.com/id/browse/hadith/5512']];
  const dalil = (L) => `<ul class="dal">${L.map(([j, r, m, u]) => `<li class="d${j}"><em>${JENIS[j]}</em><p>${m}</p><a href="${u}" target="_blank" rel="noopener">${r}</a></li>`).join('')}</ul>`;
  const SILANG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  // tiap halaman punya pemandangan sendiri di atas judulnya
  const PEMANDANGAN = { local: 'pasar', bot: 'kota', online: 'pelabuhan', koleksi: 'kota', pekan: 'pasar', akad: 'pasar', tampilan: 'pelabuhan' };
  // judul dan tombol X menempel di atas saat digulir, di atas pita polos supaya tidak menimpa tulisan
  const nav = (t, p) => `<header class="tpx"><h1>${t}</h1><button class="tutup" data-a="page" data-v="home" aria-label="Tutup dan kembali ke halaman utama">${SILANG}</button></header>${PEMANDANGAN[page] ? `<div class="ptt">${Tema.latar(PEMANDANGAN[page])}</div>` : ''}${p ? `<p class="nvp">${p}</p>` : ''}`;
  // Halaman pilih karakter: kursi P1, P2, dst. di atas, lalu wajah, tombol pilih, dan keterangannya.
  let pk = null; // n: jumlah kursi, who: karakter tiap kursi, slot: kursi yang sedang memilih, look: karakter yang dilihat
  const freeC = () => ids.find((c) => !pk.who.includes(c)) || ids[0];
  const nextSlot = () => { const k = pk.who.slice(0, pk.n).indexOf(null); return k < 0 ? pk.slot : k; };
  function newPick() { pk = { n: page === 'local' ? 2 : cfg.foes + 1, who: Array(5).fill(null), slot: 0, look: 'arga' }; }
  function pickPage(vs) {
    if (!pk) newPick();
    const c = CHARS[pk.look], at = pk.who.slice(0, pk.n).indexOf(pk.look), done = vs ? !!pk.who[0] : !pk.who.slice(0, pk.n).includes(null), P = 'P' + (pk.slot + 1), row = (k, l) => `<p><b>${l}: ${c[k][0]}.</b> ${c[k][1]}</p>`;
    const slots = pk.who.slice(0, pk.n).map((w, i) => `<button class="slot ${w ? 'full' : ''}" style="--c:${w ? CHARS[w].color : '#6b5c7a'}" data-a="slot" data-v="${i}" aria-pressed="${i === pk.slot}" aria-label="P${i + 1}, ${w ? CHARS[w].name : 'belum memilih'}"><b>P${i + 1}</b><i>${w ? Art.head(w) : '<u>?</u>'}</i><span>${w ? CHARS[w].name : vs && i ? 'Acak' : 'Kosong'}</span>${vs ? `<small>${i ? 'Komputer' : 'Kamu'}</small>` : ''}</button>`).join('');
    const faces = ids.map((x) => { const k = pk.who.slice(0, pk.n).indexOf(x); return `<button class="face ${k >= 0 ? 'used' : ''}" style="--c:${CHARS[x].color}" data-a="look" data-v="${x}" aria-pressed="${x === pk.look}" aria-label="${CHARS[x].name}${k >= 0 ? ', dipakai P' + (k + 1) : ''}">${Art.head(x)}<span>${CHARS[x].name}</span>${k >= 0 ? `<em>P${k + 1}</em>` : ''}</button>`; }).join('');
    const take = at === pk.slot ? `<button class="btn" data-a="drop">Batalkan ${c.name} dari ${P}</button>` : at >= 0 ? `<button class="btn" disabled>${c.name} sudah dipakai P${at + 1}</button>` : `<button class="btn go" data-a="take">Pilih ${c.name} untuk ${P}</button>`;
    return `<div class="pickp"><div class="slots" style="--n:${pk.n}">${slots}</div>
      <p class="ask" aria-live="polite">${done && at === pk.slot ? 'Semua siap. Ketuk kursi kalau mau mengganti.' : vs && pk.slot ? `Pilih lawan untuk ${P}, atau biarkan acak.` : `<b>${P}</b>, pilih karaktermu.`}</p>
      <div class="faces">${faces}</div>
      <section class="look" style="--c:${c.color}"><div class="pic">${Tema.latar('lobi')}${Art.full(pk.look, c.animal + ' ' + c.name)}</div><div class="nm2"><h2>${c.name}</h2><span>${c.animal}, ${c.title}</span>${take}</div><div class="tx">${row('trait', 'Sifat')}${row('skill', 'Jurus 1')}${row('skill2', 'Jurus 2')}${row('weak', 'Kelemahan')}</div></section></div>`;
  }
  const seg = (name, val, opts) => `<div class="seg" role="group" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map(([v, l]) => `<button data-a="${name}" data-v="${v}" aria-pressed="${val === v}">${l}</button>`).join('')}</div>`;
  const open9 = (B = bin()) => { let k = 0; while (k < STAGES.length && B[k]) k++; return k; };
  // Petualangan berdua: kemajuannya dicatat terpisah dari yang sendiri. Babaknya terbaca dari kode ruang.
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', bin = () => (cfg.dua ? cfg.duo : cfg.stars), kodeDuo = (k) => '2' + ABC[k];
  const babakDuo = (kode) => { const k = kode && kode[0] === '2' ? ABC.indexOf(kode[1]) : -1; return k >= 0 && k < STAGES.length ? k : -1; };
  const kodeLanjut = (kode, k) => kodeDuo(k) + [...kode.slice(2)].map((x) => ABC[(ABC.indexOf(x) + 1) % 32]).join(''); // kedua HP menghitung kode ruang berikutnya yang sama
  const kawan = () => (cfg.kawan !== cfg.me ? cfg.kawan : ids.find((c) => c !== cfg.me));
  const lawanDi = (k, dua) => (dua ? E.BERDUA[k] : STAGES[k]).foe, teksDi = (k, dua) => (dua && E.BERDUA[k].text) || STAGES[k].text;
  let mauDuo = -1; // babak yang mau dimainkan lewat dua HP
  const star = (n) => `<span class="stars" role="img" aria-label="${n} dari 3 bintang">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .9-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.9z" fill="${i < n ? '#ffc62e' : '#0000'}" stroke="currentColor" stroke-width="1.600"/></svg>`).join('')}</span>`;
  let note = '', invite = '', wait1 = false; // keadaan halaman online
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const num = (n) => Math.round(n).toLocaleString('id-ID');
  const seatList = () => Object.entries((window.Net && Net.room && Net.room.seats) || {}).filter(([k, v]) => /^s[0-3]$/.test(k) && v && ids.includes(v.c)).sort().map(([k, v]) => [k, v.c, v.u]);
  // Koleksi: terbuka lewat prestasi. Tidak ada undian dan tidak dijual.
  const S0 = (k) => cfg.st[k] || 0, LC = () => Object.keys(cfg.lencana).length;
  const KOSTUM = [['', 'Baju asli', 'Selalu tersedia', () => [1, 1]], ['kebun', 'Baju Kebun', 'Kalahkan Rubi', () => [cfg.stars[2] || cfg.duo[2] ? 1 : 0, 1]], ['batik', 'Batik Malam', 'Kalahkan Tuan Timbun', () => [cfg.stars[5] || cfg.duo[5] ? 1 : 0, 1]], ['emas', 'Juragan Emas', 'Kalahkan Baron', () => [cfg.stars[8] || cfg.duo[8] ? 1 : 0, 1]], ['jelajah', 'Rompi Penjelajah', 'Selesaikan 5 misi pribadi', () => [S0('misi'), 5]]];
  const GEDUNG = [['', 'Kampung Ceria', 'Selalu tersedia', () => [1, 1]], ['bambu', 'Kampung Bambu', 'Menangkan 3 permainan', () => [S0('menang'), 3]], ['lampu', 'Kota Lampu', 'Bekerja sama 10 kali', () => [S0('kongsi'), 10]], ['marmer', 'Kota Marmer', 'Kumpulkan 3 lencana pekan', () => [LC(), 3]]];
  const pasang = () => { Art.kos = cfg.kos; Place.gaya = cfg.gaya; };
  const pekanKe = () => Math.floor((Date.now() / 864e5 + 3) / 7), pekanIni = () => pekanKe() % E.PEKAN.length;
  let pkn = -1, lihat = 'arga';
  const papanHtml = () => `<div class="pps tiga">${Papan.DAFTAR.map(([id, n, d]) => `<button class="pp" data-a="papan" data-v="${id}" aria-pressed="${cfg.papan === id}">${Papan.contoh(id)}<b>${n}</b><small>${d}</small></button>`).join('')}</div>`;
  const tampilDlg = () => show(`<h2>Bentuk papan</h2><p>Aturannya sama, hanya tampilannya yang berbeda.</p>${papanHtml()}<button class="btn go" data-a="close">Selesai</button>`);
  const PAGES = {
    tampilan: () => `<div class="start">${nav('Tampilan', 'Aturan permainan sama di semua bentuk papan.')}<h2>Halaman utama</h2><div class="hlp">${['Kota Hidup', 'Pulau Menu', 'Lobi Juragan'].map((t, i) => `<button data-a="hal" data-v="${i + 1}" aria-pressed="${cfg.hal === i + 1}">${t}</button>`).join('')}</div><h2>Bentuk papan</h2>${papanHtml()}</div>`,
    koleksi: () => { const kartu = (jenis, [id, nama, syarat, f], on, gbr) => { const [a, b] = f(), ok = a >= b; return `<button class="kol ${ok ? '' : 'kunci'}" data-a="${jenis}" data-v="${id}" aria-pressed="${on}" ${ok ? '' : 'disabled'}>${gbr}<b>${nama}</b><small>${ok ? (on ? 'Dipakai' : 'Ketuk untuk memakai') : `${syarat}${b > 1 ? ` (${Math.min(a, b)}/${b})` : ''}`}</small></button>`; }, c = lihat;
      return `<div class="start">${nav('Koleksi', 'Terbuka lewat prestasi, bukan undian. Tidak menambah kekuatan.')}<h2>Kostum ${CHARS[c].name}</h2><div class="mini" role="group" aria-label="Pilih karakter">${ids.map((x) => `<button data-a="lihat" data-v="${x}" aria-pressed="${x === c}" aria-label="${CHARS[x].name}" style="--c:${CHARS[x].color}">${Art.head(x)}</button>`).join('')}</div><div class="kols">${KOSTUM.map((k) => kartu('kos', k, (cfg.kos[c] || '') === k[0], Art.full(c, '', k[0] || 'asli'))).join('')}</div>
      <h2>Gaya bangunan</h2><div class="kols gd">${GEDUNG.map((k) => kartu('gaya', k, cfg.gaya === k[0], `<div>${['kopi', 'batik'].map((x) => Place(x, '', k[0] || 'asli')).join('')}</div>`)).join('')}</div></div>`; },
    pekan: () => { const n = pekanIni(); if (pkn < 0) pkn = n; const q = E.PEKAN[pkn];
      return `<div class="start">${nav('Tantangan pekan', 'Aturan khusus, papan yang sama untuk semua orang.')}<div class="pkn"><section class="pknow"><span>${pkn === n ? 'Pekan ini' : 'Bisa dimainkan kapan saja'}</span><h2>${q.t}</h2><p>${q.d}</p><p>Lawan 2 komputer tingkat serius. Menang mendapat lencana.</p><div class="mini" role="group" aria-label="Pilih karaktermu">${ids.map((c) => `<button data-a="me" data-v="${c}" aria-pressed="${cfg.me === c}" aria-label="${CHARS[c].name}" style="--c:${CHARS[c].color}">${Art.head(c)}</button>`).join('')}</div><button class="btn go" data-a="play" data-v="pekan">Bismillah, mulai</button></section>
      <div class="lcn">${E.PEKAN.map((x, i) => `<button data-a="pkn" data-v="${i}" aria-pressed="${i === pkn}" class="${cfg.lencana[x.id] ? 'dapat' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l-2 8 7-4 7 4-2-8z" fill="${cfg.lencana[x.id] ? '#d62839' : '#b9adcb'}"/><circle cx="12" cy="9" r="8" fill="${cfg.lencana[x.id] ? '#ffc62e' : '#ded6ea'}" stroke="#2b1636" stroke-width="1.500"/><path d="M8.500 9l2.500 2.500 4.500-5" fill="none" stroke="${cfg.lencana[x.id] ? '#2b1636' : '#0000'}" stroke-width="2.200"/></svg><span><b>${x.t}</b>${i === n ? 'Pekan ini' : cfg.lencana[x.id] ? 'Lencana didapat' : 'Belum menang'}</span></button>`).join('')}</div></div><p class="note">Lencana dan tantangan lama tidak pernah hangus. Main kapan sempat.</p></div>`; },
    home: () => { const o = open9(cfg.stars), k = Math.min(o, STAGES.length - 1); return Beranda[cfg.hal]({ hal: cfg.hal, papan: cfg.papan, game: cfg.game, me: cfg.me, ids, C: CHARS, selesai: o, babak: STAGES.length, nama: STAGES[k].name.split(',')[0], lawan: STAGES[k].foe[0][0], bintang: cfg.stars.reduce((a, b) => a + (b || 0), 0), lencana: LC(), akad: cfg.akad.length, akadN: Object.keys(AKAD).length, online: 'Undang teman', tamat: cfg.stars[STAGES.length - 1] }); },
    adv: () => { const o = open9(), names = ['Pasar Kampung', 'Kota Niaga', 'Pelabuhan Besar'], s = STAGES[stage], boss = CHARS[s.foe[0][0]].boss, dua = !!cfg.dua, B = bin(), F = lawanDi(stage, dua), tk = kawan();
      return `<div class="start">${nav('Petualangan')}<div class="cnt2 dua2">${seg('dua', cfg.dua, [[0, 'Sendiri'], [1, 'Berdua']])}</div><div class="advg"><div class="map">${names.map((n, w) => `<section class="w${w}"><div class="lks">${Tema.latar(['pasar', 'kota', 'pelabuhan'][w])}<h2>${n}</h2></div><div>${[0, 1, 2].map((j) => { const k = w * 3 + j, f = STAGES[k].foe[0][0]; return `<button class="node ${CHARS[f].boss ? 'boss' : ''} ${f === 'baron' ? 'final' : ''}" style="--c:${CHARS[f].color}" data-a="stage" data-v="${k}" aria-pressed="${k === stage}" ${k > o ? 'disabled' : ''} aria-label="Babak ${k + 1}: ${STAGES[k].name}${k > o ? ', terkunci' : ''}"><i>${Art.head(f)}</i><b>${k + 1}</b>${k > o ? '<em>Terkunci</em>' : star(B[k] || 0)}</button>`; }).join('')}</div></section>`).join('')}</div>
      <div class="brief ${s.foe[0][0] === 'baron' ? 'bfin' : ''}"><div class="foe" style="--c:${CHARS[s.foe[0][0]].color}">${Tema.latar(boss ? 'senja' : 'lobi')}${F.map(([c]) => Art.full(c)).join('')}</div><div class="bt"><h2>${stage + 1}. ${s.name}</h2><p>${teksDi(stage, dua)}</p>${boss ? `<p><b>${CHARS[s.foe[0][0]].trait[0]}:</b> ${CHARS[s.foe[0][0]].trait[1]}</p>` : ''}${dua ? '<p><b>Dua lawan dua.</b> Nilai kalian berdua dijumlahkan, lalu dibandingkan dengan nilai kedua lawan. Kalian bisa saling memberi atau meminjami, dan bonus kelompok usaha dihitung bersama.</p>' : ''}<p>Tiga bintang: menang, kepercayaan ${dua ? 'kalian masing-masing ' : ''}minimal 10, dan tanpa menjual usaha.</p>
      ${dua ? `<div class="pil2"><p><b>P1, ${CHARS[cfg.me].name}</b></p><div class="mini" role="group" aria-label="Pilih karakter P1">${ids.map((c) => `<button data-a="me" data-v="${c}" aria-pressed="${cfg.me === c}" ${tk === c ? 'disabled' : ''} aria-label="${CHARS[c].name}" style="--c:${CHARS[c].color}">${Art.head(c)}</button>`).join('')}</div><p><b>P2, ${CHARS[tk].name}</b></p><div class="mini" role="group" aria-label="Pilih karakter P2">${ids.map((c) => `<button data-a="kawan" data-v="${c}" aria-pressed="${tk === c}" ${cfg.me === c ? 'disabled' : ''} aria-label="${CHARS[c].name}" style="--c:${CHARS[c].color}">${Art.head(c)}</button>`).join('')}</div></div><button class="btn go" data-a="play" data-v="adv">Main di satu HP</button><button class="btn" data-a="duonet">Main di dua HP, undang teman</button>` : `<div class="mini" role="group" aria-label="Pilih karaktermu">${ids.map((c) => `<button data-a="me" data-v="${c}" aria-pressed="${cfg.me === c}" aria-label="${CHARS[c].name}" style="--c:${CHARS[c].color}">${Art.head(c)}</button>`).join('')}</div><p><b>${CHARS[cfg.me].name}, ${CHARS[cfg.me].title}.</b> ${CHARS[cfg.me].skill[0]}: ${CHARS[cfg.me].skill[1]}</p><p><b>${CHARS[cfg.me].skill2[0]}:</b> ${CHARS[cfg.me].skill2[1]}</p><button class="btn go" data-a="play" data-v="adv">Bismillah, mulai</button>`}</div></div></div></div>`; },
    local: () => { const h = pickPage(0), n = pk.n, kurang = pk.who.slice(0, n).indexOf(null); return `<div class="start">${nav('Main bareng satu HP', 'HP dioper setiap ganti giliran.')}<div class="cnt2">Jumlah pemain${seg('seats', n, [[2, '2'], [3, '3'], [4, '4']])}</div>${h}<div class="foot"><p>${n} pemain, ${ROUNDS[n]} putaran, ${E.BOARDS[n].tiles.filter((t) => t.k === 'biz').length} usaha. Perkiraan 12 sampai 18 menit.</p><button class="btn go" data-a="play" data-v="local" ${kurang >= 0 ? 'disabled' : ''}>${kurang >= 0 ? `Menunggu P${kurang + 1} memilih` : 'Bismillah, mulai'}</button></div></div>`; },
    bot: () => { const h = pickPage(1); return `<div class="start">${nav('Lawan komputer')}<div class="cnt2">Jumlah lawan${seg('foes', pk.n - 1, [[1, '1'], [2, '2'], [3, '3'], [4, '4']])}</div>${h}<div class="foot"><div>Tingkat lawan${seg('lv', cfg.lv, [[0, 'Santai'], [1, 'Serius']])}</div><button class="btn go" data-a="play" data-v="bot" ${pk.who[0] ? '' : 'disabled'}>${pk.who[0] ? 'Bismillah, mulai' : 'Menunggu P1 memilih'}</button></div></div>`; },
    online: () => {
      const N = window.Net, dk = N && N.room ? babakDuo(N.code) : mauDuo, D = dk >= 0, box = (h) => `<div class="start">${nav(D ? 'Petualangan berdua' : 'Main online')}<div class="soon"><div class="foe" style="--c:#4a41ad">${Tema.latar('lobi')}${(D ? lawanDi(dk, 1).map(([c]) => c) : ['wira', 'raras']).map((c) => Art.full(c)).join('')}</div><div class="bt">${D ? `<p><b>Babak ${dk + 1}: ${STAGES[dk].name}.</b> Kalian berdua melawan komputer.</p>` : ''}${note ? `<p class="les" role="alert"><b>${esc(note)}</b></p>` : ''}${h}</div></div></div>`;
      if (N && !N.ready && (window.claude?.use || window.FIREBASE_BERKAS) && !netGagal) return box('<h2>Menyambungkan</h2><p role="status">Tunggu sebentar.</p>');
      if (!N || !N.ready) return box('<h2>Belum bisa tersambung</h2><p>Main online terbuka untuk orang yang diundang ke halaman ini dan masuk dengan akun Claude. Minta undangan dari pembuat permainan.</p><p>Sementara ini, ajak teman main di satu HP.</p><button class="btn go" data-a="page" data-v="local">Main bareng satu HP</button>');
      if (!N.user) return box('<h2>Minta orang tua untuk masuk</h2><p>Pemain di bawah 18 tahun memakai akun Google orang tua atau wali. Mode lain bisa dimainkan tanpa akun.</p><p>Pemain lain hanya melihat karaktermu. Nama, foto, dan email tidak ditampilkan, dan tidak ada obrolan.</p><button class="btn go" data-a="login">Saya orang tua atau berusia 18+, masuk dengan Google</button>');
      if (!N.room) return box(`<h2>Buat atau masuk ruang</h2><button class="btn go" data-a="mkroom" ${wait1 ? 'disabled' : ''}>${D ? 'Buat ruang untuk berdua' : 'Buat ruang baru'}</button><label for="code">Punya kode dari teman?</label><input id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Kode 6 huruf" value="${esc(invite)}"><button class="btn" data-a="joinroom" ${wait1 ? 'disabled' : ''}>Masuk ruang</button>${N.jenis ? `<div id="ruang">${ruangH()}</div>${AKSES}` : '<button class="btn" data-a="logout">Keluar dari akun</button>'}`);
      const seats = seatList(), mine = N.seat(), n = seats.length;
      return box(`<h2>Kode ruang</h2><p class="code">${esc(N.code)}</p><button class="btn" data-a="copy">Salin undangan</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(ajak())}">Kirim lewat WhatsApp</a>${N.jenis && N.host() ? AKSES : ''}<div class="rank">${seats.map(([k, c], i) => `<div style="--c:${CHARS[c].color}"><i>${Art.head(c)}</i><span>P${i + 1}, ${CHARS[c].name}<small>${k === mine ? 'Kamu' : 'Teman'}${k === 's0' ? ', pembuat ruang' : ''}${N.hadir && N.hadir[i] === false ? ', sedang keluar sebentar' : ''}</small></span></div>`).join('')}</div>
        <div class="mini" role="group" aria-label="Pilih karaktermu">${ids.map((c) => { const t = seats.find(([, x]) => x === c), me = t && t[0] === mine; return `<button data-a="netpick" data-v="${c}" aria-pressed="${!!me}" ${t && !me ? 'disabled' : ''} aria-label="${CHARS[c].name}" style="--c:${CHARS[c].color}">${Art.head(c)}</button>`; }).join('')}</div>
        ${N.host() ? `<button class="btn go" data-a="netstart" ${n < 2 || new Set(seats.map(([, c]) => c)).size < n ? 'disabled' : ''}>${n < 2 ? 'Menunggu teman masuk' : D ? 'Bismillah, mulai berdua' : `Bismillah, mulai (${n} pemain)`}</button>` : '<p><b>Menunggu pembuat ruang memulai.</b></p>'}<button class="btn" data-a="netleave">Keluar ruang</button>`);
    },
    kredit: () => { const bin = cfg.stars.reduce((a, b) => a + (b || 0), 0), sec = (t, h) => `<section><h2>${t}</h2>${h}</section>`;
      return `<div class="kredit">${Tema.latar('senja')}<button class="btn" data-a="page" data-v="home">Selesai</button><div class="roll"><header><h1>Alhamdulillah, tamat</h1><p>Baron kalah. Pelabuhan kembali berdagang dengan jujur.</p><p class="bin">${bin} dari ${STAGES.length * 3} bintang, ${cfg.akad.length} dari ${Object.keys(AKAD).length} kartu akad</p></header>
        ${sec('Juragan Rimba', '<p>Permainan papan tentang membangun usaha yang berkah</p>')}
        ${sec('Ide dan arahan', '<p>Faris</p>')}${sec('Aturan, gambar, dan program', '<p>Dibuat bersama Claude</p>')}
        ${sec('Para juragan', `<div class="geng">${ids.map((c) => `<div>${Art.full(c)}<b>${CHARS[c].name}</b><span>${CHARS[c].title}</span></div>`).join('')}</div>`)}
        ${sec('Para boss', `<div class="geng tiga">${['rubi', 'timbun', 'baron'].map((c) => `<div>${Art.full(c)}<b>${CHARS[c].name}</b><span>${CHARS[c].title}</span></div>`).join('')}</div>`)}
        ${sec('Pelajaran perjalanan', STAGES.map((x) => `<p>${x.lesson}<small>${x.dalil.map((d) => d[1]).join('. ')}</small></p>`).join(''))}
        ${sec('Rujukan akad', Object.values(AKAD).map((a) => `<p>${a.name}<small>${a.dalil.map((d) => d[1]).join('. ')}</small></p>`).join('') + `<small>Ringkasannya masih menunggu tinjauan ahli fikih muamalah.</small>`)}
        ${sec('Huruf', '<p>Lilita One dan Nunito</p>')}
        ${sec('Terima kasih', '<p>Untuk kamu yang memilih jujur, walau untungnya lebih kecil.</p><p>Semoga usahamu yang sungguhan juga berkah.</p>')}</div></div>`; },
    akad: () => `<div class="start">${nav('Buku Akad', 'Akad artinya perjanjian. Kartu terbuka saat kamu memakainya di permainan.')}<div class="book">${Object.keys(AKAD).map((k) => { const a = AKAD[k], on = cfg.akad.includes(k); return `<section class="${on ? 'on' : ''}"><h2>${a.name}</h2><span>Istilah asli: ${a.asli}</span><p>${a.arti}</p>${on ? `<p><b>Di game:</b> ${a.game}</p><p><b>Syarat penting:</b> ${a.syarat}</p><h3>Dalil dan rujukan</h3>${dalil(a.dalil)}` : '<p><b>Belum terbuka</b></p>'}</section>`; }).join('')}</div><p class="note">Kalimat dalil di sini adalah makna ringkas, bukan terjemahan lengkap. Ketuk rujukannya untuk membaca sumbernya. Buku ini untuk belajar, bukan fatwa, dan isinya masih menunggu tinjauan ahli fikih muamalah.</p></div>`,
  };
  // Nomor versi dan pembaruan otomatis. Berkas versi.json dibaca tanpa simpanan browser; kalau lebih baru, halaman dimuat ulang sendiri.
  const VERSI = '21.1', RILIS = document.querySelector('meta[name=rilis]')?.content || '';
  const tandaVersi = () => `<p class="versi">Versi ${VERSI}${RILIS ? ' · ' + RILIS : ''} <button data-a="galat">Laporkan masalah</button></p>`;
  Galat.di = () => (S ? 'main ' + S.phase + ' ' + cfg.papan : 'halaman ' + page);
  const galatTeks = () => `Juragan Rimba ${VERSI} ${RILIS}\nLayar ${innerWidth}x${innerHeight}\n${navigator.userAgent}\n` + (Galat.semua().map((g) => `${g.w} ${g.v} ${g.d}: ${g.m} (${g.s})`).join('\n') || 'Tidak ada galat tercatat.');
  const galatDlg = () => show(`<h2>Laporkan masalah</h2><p>Kalau game macet, catatan teknisnya terkirim sendiri ke pembuat game. Isinya versi, jenis browser, ukuran layar, dan letak galat. Nama, email, dan isi permainanmu tidak ikut.</p><p>Kalau ada tampilan yang aneh, salin keterangan di bawah lalu kirim bersama tangkapan layar.</p><textarea class="glt" readonly rows="6" aria-label="Keterangan teknis">${esc(galatTeks())}</textarea><button class="btn go" data-a="salin">Salin keterangan</button><button class="btn" data-a="close">Tutup</button>`);
  let cekAkhir = 0;
  async function cekVersi(paksa) {
    if (!RILIS || Date.now() - cekAkhir < 20000) return; cekAkhir = Date.now();
    try {
      const b = (await (await fetch('versi.json?t=' + Date.now(), { cache: 'no-store' })).json()).v, k = 'rimba-muat', [v0, t0] = (sessionStorage.getItem(k) || '').split('|');
      if (!b || b === RILIS || (S && S.net) || (window.Net && Net.room) || (page === 'online' && touched) || (!paksa && S) || (v0 === b && Date.now() - t0 < 120000)) return;
      sessionStorage.setItem(k, b + '|' + Date.now()); if (S) save();
      const u = new URL(location.href); u.searchParams.set('v', b); if (invite && page === 'online') u.hash = 'main-' + invite; location.replace(u);
    } catch (e) { /* luring: pakai versi yang ada */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') cekVersi(1); });
  addEventListener('pageshow', () => cekVersi(!touched)); setInterval(() => { if (document.visibilityState === 'visible') cekVersi(); }, 300000);
  function start() { document.body.style.removeProperty('--bg'); app.innerHTML = PAGES[page]() + (page === 'home' ? tandaVersi() : ''); }
  // latar kota di tengah papan: bangunan petak yang sedang didatangi, cuaca, dan awan
  // petak papan klasik: pita warna bidang, gambar, nama, lalu harga atau tarif
  const bisa = (t, i) => picking && (E.cur(S).c === 'wira' ? i !== E.cur(S).pos : t.k === 'biz' && !S.own[i] && E.isOpen(S, i) && E.cur(S).cash >= E.buyPrice(E.cur(S), i));
  const BINTANG = '<svg class="klp" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.500 7 .9-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.9z" fill="#ffc62e" stroke="#2b1636" stroke-width="2"/></svg>';
  function kotak(t, i) {
    const o = S.own[i], shut = t.k === 'biz' && !E.isOpen(S, i), C = o && CHARS[S.players[o.p].c], hot = t.k === 'biz' && !shut ? E.mod(S, t.s) : 1;
    return `<button class="ptk kt ${t.k} ${o ? 'own' : ''} ${shut ? 'shut' : ''} ${o && E.hasRow(S, i) ? 'brs' : ''} ${bisa(t, i) ? 'can' : ''}" style="--s:${col(t)};${C ? `--o:${C.color};` : ''}${Papan.taruh(i, 0, 0, 1)}" data-a="info" data-v="${i}" aria-label="${t.name}${C ? ', milik ' + C.name : shut ? ', buka putaran ' + S.lock[i] : t.k === 'biz' ? ', dijual ' + rp(t.price) : ''}">${Place(shut ? 'lahan' : t.id)}${C ? `<i class="flg">${Art.head(S.players[o.p].c)}</i>` : ''}${o && E.hasSet(S, o.p, t.s) ? BINTANG : ''}${o && (o.ramai || o.tutup) ? `<span class="cap ${o.tutup ? 'tt' : ''}">${o.tutup ? 'Libur' : 'Ramai'}</span>` : ''}${o && o.lv ? `<span class="lv">${'<u></u>'.repeat(o.lv)}</span>` : ''}<b>${t.short}</b>${t.k === 'biz' ? `<em>${hot !== 1 ? `<q class="${hot > 1 ? 'up' : 'dn'}">${hot > 1 ? '&#9650;' : '&#9660;'}</q>` : ''}${o ? '+' + rp(E.revenue(S, i)) : shut ? 'Buka putaran ' + S.lock[i] : rp(t.price)}</em>` : ''}</button>`;
  }
  // Papan Penuh: semua petak mengelilingi layar kendali di tengah
  const scene = (t, fx, m) => (`${Tema.latar(fx === 'gelap' ? 'padang2' : 'padang')}<svg class="town" viewBox="0 0 300 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="cloud" fill="#fff" opacity=".85"><path d="M30 110q0-13 14-13 4-11 17-9 11 1 13 11 14 0 14 11z"/></g><g class="cloud c2" fill="#fff" opacity=".7"><path d="M150 78q0-11 12-11 4-9 15-8 9 1 11 10 12 0 12 9z"/></g>${m === 'ramadan' ? '<path d="M52 60a20 20 0 1 0 14 34 17 17 0 0 1-14-34z" fill="#fff3b8"/><g stroke="#8a5a00" stroke-width="2"><path d="M120 0v44M196 0v30"/><path d="M112 44h16l4 14-6 14h-12l-6-14zM188 30h16l4 14-6 14h-12l-6-14z" fill="#ffc62e"/></g>' : m === 'panen' ? Array.from({ length: 15 }, (_, i) => `<path d="M${8 + i * 21} 262q4-22 0-34" stroke="#c98a00" stroke-width="3" fill="none"/><ellipse cx="${8 + i * 21}" cy="226" rx="4" ry="10" fill="#ffc62e"/>`).join('') : m === 'libur' ? '<path d="M70 60l20 22-20 26-20-26z" fill="#e2447a"/><path d="M70 60v48M50 82h40" stroke="#fff" stroke-width="2"/><path d="M70 108q-14 30 6 60" stroke="#fff" stroke-width="2" fill="none"/>' : ''}</svg>`) + `
    <div class="wx ${fx}" aria-hidden="true">${fx === 'hujan' ? Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-((i * 0.137) % .7).toFixed(2)}s"></i>`).join('') : fx === 'pesta' ? '<svg viewBox="0 0 300 26" preserveAspectRatio="none">' + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 25} 2h25l-12.500 20z" fill="${['#d62839', '#ffc62e', '#1479b8'][i % 3]}"/>`).join('') + '</svg>' : ''}</div>`;
  function tile(t, i) {
    const [x, y] = xy(i), o = S.own[i], shut = t.k === 'biz' && !E.isOpen(S, i), C = o && CHARS[S.players[o.p].c];
    return `<button class="ptk pk ${t.k} ${o ? 'own' : ''} ${shut ? 'shut' : ''} ${o && (E.hasRow(S, i) || E.hasSet(S, o.p, t.s)) ? 'emas' : ''} ${o && o.tutup ? 'libur' : ''} ${bisa(t, i) ? 'can' : ''}" style="grid-area:${y + 1}/${x + 1};--s:${col(t)}${C ? `;--o:${C.color}` : ''}" data-a="info" data-v="${i}" aria-label="${t.name}${C ? ', milik ' + C.name : shut ? ', buka putaran ' + S.lock[i] : t.k === 'biz' ? ', dijual ' + rp(t.price) : ''}">${o ? `<span class="tkt" aria-hidden="true">${[1, 2, 3, 4, 5].map((k) => `<u class="${k <= o.lv ? 'y' : ''}"></u>`).join('')}</span>` : ''}${Place(shut ? 'lahan' : t.id)}<b class="${t.short.length > 8 ? 'pjg' : t.short.length > 6 ? 'sdg' : ''}">${t.short}</b>${t.k === 'biz' ? `<em>${o ? '+' + E.revenue(S, i) : shut ? 'Nanti' : t.price}</em>` : ''}</button>`;
  }
  // peta kecil di sudut papan: warna pemilik dan letak semua pemain
  const petaKecil = () => { const { cols, rows } = BD();
    return `<svg viewBox="-1 -1 ${cols * 10 + 2} ${rows * 10 + 2}" aria-hidden="true"><rect x="-1" y="-1" width="${cols * 10 + 2}" height="${rows * 10 + 2}" rx="4" fill="#e3e4e9"/><rect x="10" y="10" width="${cols * 10 - 20}" height="${rows * 10 - 20}" fill="#fff"/>${T().map((t, i) => { const [x, y] = xy(i), o = S.own[i]; return `<rect x="${x * 10 + .6}" y="${y * 10 + .6}" width="8.800" height="8.800" rx="1.500" fill="${o ? CHARS[S.players[o.p].c].color : t.k !== 'biz' ? '#c9ccd4' : E.isOpen(S, i) ? '#fff' : '#d9dbe1'}"/>`; }).join('')}${S.players.map((q, i) => [i, view[i]]).sort((a) => (a[0] === S.turn ? 1 : -1)).map(([i, pos]) => { const [x, y] = xy(pos), on = i === S.turn; return `<circle cx="${x * 10 + 5}" cy="${y * 10 + 5}" r="${on ? 7 : 4.6}" fill="${CHARS[S.players[i].c].color}" stroke="${on ? '#ffc62e' : '#fff'}" stroke-width="${on ? 3 : 1.8}"/>`; }).join('')}</svg>`; };
  // peta besar satu layar: ketuk petak untuk melihatnya besar di tengah
  let titik = -1;
  function petaDlg(i) {
    const baru = !modal.querySelector('.pta'); titik = i; const { cols, rows } = BD(), p = E.cur(S), t = T()[i], o = S.own[i], shut = t.k === 'biz' && !E.isOpen(S, i), C = o && CHARS[S.players[o.p].c], ada = jejer(i), pilih = bisa(t, i);
    const kartu = human() && !busy && !picking && S.phase === 'roll' ? p.hand.filter((_, k) => !p.macet || !k) : [], capai = (k) => kartu.find((n) => (p.pos + n) % LEN() === k);
    const isi = `<div class="pta" style="--cl:${cols};--rw:${rows}">${T().map((t, k) => { const [x, y] = xy(k), o = S.own[k], tutup = t.k === 'biz' && !E.isOpen(S, k), q = jejer(k), n = capai(k); return `<button class="pm ${t.k} ${o ? 'own' : ''} ${tutup ? 'shut' : ''} ${bisa(t, k) ? 'can' : ''}" aria-pressed="${k === i}" style="grid-area:${y + 1}/${x + 1};--s:${col(t)};${o ? `--o:${CHARS[S.players[o.p].c].color}` : ''}" data-a="ptp" data-v="${k}" aria-label="${t.name}">${Place(tutup ? 'lahan' : t.id)}<b class="${t.short.length > 7 ? 'pjg' : ''}">${t.short}</b>${n ? `<strong>${n}</strong>` : ''}${q.length ? `<span class="org2">${q.map((w) => `<i class="${w === S.turn ? 'on' : ''}" style="--c:${CHARS[S.players[w].c].color}">${Art.head(S.players[w].c)}</i>`).join('')}</span>` : ''}</button>`; }).join('')}
      <button class="tutup tt" style="grid-area:2/${cols - 1}" data-a="close" aria-label="Tutup peta dan kembali ke permainan">${SILANG}</button><div class="tgh"><div class="lhb" style="--s:${C ? C.color : col(t)}">${Place(shut ? 'lahan' : t.id)}<h2>${t.name}</h2><p>${C ? `Milik <b>${C.name}</b>. Tarif mampir ${rp(E.revenue(S, i))}.` : shut ? `Buka di putaran ${S.lock[i]}, harga ${rp(t.price)}.` : t.k === 'biz' ? `Dijual ${rp(E.buyPrice(p, i))}.` : 'Tempat umum.'}${ada.length ? ` Di sini: ${ada.map((w) => CHARS[S.players[w].c].name).join(', ')}.` : ''}${capai(i) ? ` Kartu ${capai(i)} berhenti di sini.` : ''}</p>${pilih ? `<button class="btn go can" data-a="info" data-v="${i}">Pilih tempat ini</button>` : `<div class="row"><button class="btn" data-a="info" data-v="${i}">Rincian</button><button class="btn" data-a="kesana" data-v="${i}">Lihat di papan</button></div>`}</div>
      <div class="sia">${S.players.map((q, w) => `<button data-a="ptp" data-v="${view[w]}" style="--c:${CHARS[q.c].color}"><i>${Art.head(q.c)}</i><span><b>${CHARS[q.c].name}</b>${E.owned(S, w).length} usaha, di ${T()[view[w]].short}</span></button>`).join('')}</div></div></div>`;
    if (baru) { show(isi); modal.querySelector('.box').classList.add('bpeta'); modal.querySelector('.tt').focus({ preventScroll: true }); } else { modal.querySelector('.box').innerHTML = isi; $(`.pm[data-v="${i}"]`).focus({ preventScroll: true }); }
  }
  // papan 3D: tiap petak tetap tombol biasa, letaknya mengikuti kamera di papan.js
  function petak(t, i) {
    const o = S.own[i], shut = t.k === 'biz' && !E.isOpen(S, i), C = o && CHARS[S.players[o.p].c], hot = t.k === 'biz' && !shut ? E.mod(S, t.s) : 1;
    return `<button class="ptk pt ${t.k} ${o ? 'own' : ''} ${shut ? 'shut' : ''} ${o && E.hasRow(S, i) ? 'brs' : ''} ${bisa(t, i) ? 'can' : ''}" style="${C ? `--o:${C.color};` : ''}${Papan.taruh(i)}" data-a="info" data-v="${i}" aria-label="${t.name}${C ? ', milik ' + C.name : shut ? ', buka putaran ' + S.lock[i] : t.k === 'biz' ? ', dijual ' + rp(t.price) : ''}"><span class="ala"></span>${o && (o.ramai || o.tutup) ? `<span class="cap ${o.tutup ? 'tt' : ''}">${o.tutup ? 'Libur' : 'Ramai'}</span>` : ''}${o && E.hasSet(S, o.p, t.s) ? BINTANG : ''}<span class="lbl"><b>${t.short}</b>${t.k === 'biz' ? `<em>${hot !== 1 ? `<q class="${hot > 1 ? 'up' : 'dn'}">${hot > 1 ? '&#9650;' : '&#9660;'}</q>` : ''}${o ? '+' + E.revenue(S, i) : shut ? 'buka ' + S.lock[i] : t.price}</em>` : ''}${o && o.lv ? `<span class="lv">${'<u></u>'.repeat(o.lv)}</span>` : ''}</span></button>`;
  }
  // gambar kecil di kartu langkah: di papan 3D memakai bangunan yang sama dengan di papan
  const gambarKartu = (at) => { const t = T()[at], o = S.own[at], shut = t.k === 'biz' && !E.isOpen(S, at), u = Papan.tiga && cfg.papan === 'd3' && Papan.tiga.potret({ id: t.id, biz: t.k === 'biz', warna: o ? CHARS[S.players[o.p].c].color : null, tutup: shut, gaya: cfg.gaya }); return u ? `<img class="plc p3" src="${u}" alt="">` : Place(shut ? 'lahan' : t.id); };
  const panah = '<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 44L4 24h9V3h14v21h9z" style="fill:var(--c)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>';
  function tanda() {
    if (dest >= 0) return `<div class="tuju pin p2" data-p="${dest}" style="${Papan.taruh(dest, 0, 0, 40)}">${panah}</div>`;
    if (!human() || busy || picking || S.phase !== 'roll') return '';
    const p = E.cur(S); return p.hand.map((n, i) => (p.macet && i ? '' : `<div class="tuju" data-p="${(p.pos + n) % LEN()}" style="${Papan.taruh((p.pos + n) % LEN(), 0, 0, 40)}"><b>${n}</b></div>`)).join('');
  }
  const jejer = (pos) => view.map((v, k) => [v, k]).filter(([v]) => v === pos).map(([, k]) => k);
  const penuh = () => cfg.papan === 'penuh';
  // papan 3D butuh WebGL; kalau HP tidak sanggup, permainan pindah ke Papan Klasik tanpa kehilangan giliran
  Papan.atur3({ url: 'dunia3.js' + (RILIS ? '?v=' + RILIS : ''), data: () => ({ S, E, T: T(), C: CHARS, view, kos: cfg.kos, gaya: cfg.gaya }), jadi: () => { if (S && !busy && cfg.papan === 'd3') draw(); },
    gagal: () => { cfg.papan = 'klasik'; save(); if (!S) return; if (!busy) draw(); if (modal.hidden) show('<h2>Papan 3D belum bisa tampil</h2><p>HP atau browser ini tidak menyediakan gambar 3D, atau berkasnya gagal diunduh. Permainanmu lanjut di Papan Klasik.</p><button class="btn go" data-a="close">Lanjut main</button>'); } });
  const place = (i, pos) => { const s = jejer(pos), k = Math.max(0, s.indexOf(i)), n = s.length || 1; if (!penuh()) return Papan.bidak(pos, k, n);
    const [x, y] = xy(pos), { cols, rows } = BD(); return `left:${((x + k * Math.min(.34, .62 / n)) * 100 / cols).toFixed(2)}%;top:${(y * 100 / rows).toFixed(2)}%`; };
  // penanda petak: tujuan tiap kartu langkah, petak yang sedang dituju, dan tempat berhenti
  let dest = -1, landed = false;
  const box = (t) => { const [x, y] = xy(t), { cols, rows } = BD(); return `left:${(x * 100 / cols).toFixed(2)}%;top:${(y * 100 / rows).toFixed(2)}%;width:${(100 / cols).toFixed(2)}%;height:${(100 / rows).toFixed(2)}%`; };
  function marks() {
    if (dest >= 0) return `<div class="pin ${landed ? 'land' : ''} ${xy(dest)[1] ? '' : 'top'}" style="${box(dest)}"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 44L4 24h9V3h14v21h9z" style="fill:var(--c)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
    if (!human() || busy || picking || S.phase !== 'roll') return '';
    const p = E.cur(S); return p.hand.map((n, i) => (p.macet && i ? '' : `<div class="aim" style="${box((p.pos + n) % LEN())}"><b>${n}</b></div>`)).join('');
  }
  const nomor = (i) => (S.tim ? (S.tim[i] ? 'Lawan' : 'P' + (i ? 2 : 1)) : 'P' + (i + 1));
  const human = () => S && S.phase !== 'over' && !E.cur(S).bot && (!S.net || S.turn === S.net.me);
  const self = (i) => !S.players[i].bot && (!S.net || i === S.net.me);

  let sorot = ''; // bagian layar yang ditunjuk panduan
  function controls() {
    sorot = '';
    const p = E.cur(S), c = CHARS[p.c], mine = E.owned(S, S.turn);
    if (busy || !human()) return `<button class="btn" disabled>${busy ? (landed ? 'Sampai' : c.name + ' berjalan') : S.net ? 'Menunggu ' + c.name : c.name + ' sedang berpikir'}</button>`;
    if (picking) return `<p class="ttl">${c.skill[0]}</p><p class="tip">${p.c === 'wira' ? 'Ketuk petak tujuanmu di papan. Bebas ke mana saja.' : 'Ketuk petak yang berkedip untuk membukanya.'}${penuh() ? '' : ' Geser papan atau buka peta untuk melihat petak lain.'}</p><button class="btn" data-a="cancel">Batal</button>`;
    const sk = `<div class="sks">${[[1, c.skill, p.cd, E.skillReady(S)], [2, c.skill2, p.cd2, E.skill2Ready(S)]].filter((k) => k[1]).map(([n, k, cd, ok]) => `<button class="btn sk ${ok ? 'ok' : ''}" data-a="sk" data-v="${n}">${ik('jurus')}<span>${k[0]}<small>${cd ? cd + ' giliran lagi' : ok ? 'Jurus siap' : 'Belum bisa'}</small></span></button>`).join('')}</div>`;
    const judul = (t, k = {}) => { const g = Pandu.tip(S, { untung: S.books ? S.books.net : 0, jurus: E.skillReady(S) || (c.skill2 && E.skill2Ready(S)), ...k }, cfg.pnd); sorot = g ? g.ke : '';
      return g ? `<div class="pdu" role="status"><b>${g.t}</b>${g.no ? `<em>${g.no}/${g.dari}</em>` : ''}<p>${g.d}</p><button data-a="pandu" data-v="0">Lewati</button></div>` : `<p class="ttl">${t}</p>`; };
    if (S.phase === 'roll') return judul('Pilih satu kartu langkah') + `<div class="hand">${p.hand.map((n, i) => { const at = (p.pos + n) % LEN(), t = T()[at], o = S.own[at], shut = t.k === 'biz' && !E.isOpen(S, at); return `<button class="btn go" style="--k:${o ? CHARS[S.players[o.p].c].color : shut ? '#6b5674' : t.k === 'biz' ? '#0f7a45' : col(t)}" data-a="card" data-v="${i}" ${p.macet && i ? 'disabled' : ''} aria-label="${n} langkah ke ${t.name}"><b>${n}</b>${gambarKartu(at)}<small>${/\S{11}/.test(t.name) ? t.short : t.name}</small><em class="${t.k === 'biz' ? '' : 'um'}" style="--k:${o ? CHARS[S.players[o.p].c].color : shut ? '#6b5674' : t.k === 'biz' ? '#0f7a45' : col(t)}">${o ? (o.p === S.turn ? 'Milikmu' : 'Milik ' + CHARS[S.players[o.p].c].name) : shut ? 'Belum buka' : t.k === 'biz' ? rp(E.buyPrice(p, at)) : 'Umum'}</em></button>`; }).join('')}</div>` + sk;
    if (S.phase === 'act') {
      const t = S.offer, bp = t != null ? E.buyPrice(p, t) : 0, up = mine.filter((k) => E.canUp(S, k));
      const bt = (a, v, k, cl, name, sub, off) => `<button class="btn do ${cl}" data-a="${a}" ${v == null ? '' : `data-v="${v}"`} ${off ? 'disabled' : ''}>${ik(k)}<span>${name}<small>${sub}</small></span></button>`, mampu = up.some((k) => p.cash >= E.upPrice(S, k));
      const opsi = [t != null && bt('buy', null, 'buka', 'a1 wide', 'Buka ' + T()[t].name, p.cash < bp ? `Butuh ${rp(bp)}, kasmu ${rp(p.cash)}` : rp(bp), p.cash < bp),
        E.canMura(S) && bt('mura', null, 'cicil', 'a2 wide', 'Beli dengan cicilan', `Uang muka ${rp(E.muraDp(p, t))}, total ${rp(E.muraPrice(p, t))}`),
        E.canQardh(S) && bt('qardh', null, 'pinjam', 'a2', 'Pinjam komunitas', 'Terima Rp100 jt, kembali Rp100 jt'),
        S.guest != null && E.canBid(S, 'modal') && bt('bid', 'modal', 'modal', 'a3', 'Tanam modal', rp(E.bidAmt(S, 'modal')) + ', dapat 30% hasil'),
        S.guest != null && E.canBid(S, 'beli') && bt('bid', 'beli', 'beli', 'a3', 'Tawar beli', rp(E.bidAmt(S, 'beli'))),
        E.canBantu(S, 'hibah') && bt('bantuDlg', null, 'bantu', 'a3', 'Bantu ' + CHARS[S.players[E.teman(S, S.turn)].c].name, `Beri atau pinjami ${rp(E.BANTU)}`),
        up.length && bt('ups', null, 'kuat', 'a4', 'Perkuat usaha', S.upped ? 'Sudah dipakai' : mampu ? (p.lembur ? 'Dua kali, lebih murah' : p.kup ? 'Kupon separuh harga' : 'Sekali tiap giliran') : 'Kas belum cukup', S.upped || !mampu)].filter(Boolean);
      const habis = !opsi.some((x) => !/disabled>|data-a="bantuDlg"/.test(x)) && !E.skillReady(S) && !(c.skill2 && E.skill2Ready(S)); // tidak ada lagi yang bisa ditekan selain Selesai
      return `${judul(opsi.length ? 'Mau melakukan apa?' : 'Tidak ada aksi lagi', { beli: t != null && p.cash >= bp, cicil: t != null && p.cash < bp && E.canMura(S), bisaCicil: E.canMura(S), qardh: E.canQardh(S), tawar: S.guest != null && (E.canBid(S, 'modal') || E.canBid(S, 'beli')), kuat: up.length && !S.upped && mampu })}<div class="row">${opsi.join('')}${bt('end', null, 'selesai', habis ? 'fin nyala' : 'fin', 'Selesai', p.extra ? 'Lalu jalan lagi' : 'Giliran berikutnya')}</div>${p.plan ? '<p class="tip">Beli dan perkuat usaha 15% lebih murah.</p>' : p.gas ? '<p class="tip">Bebas bayar di usaha lawan.</p>' : ''}${sk}`;
    }
    return '';
  }
  function draw() {
    if (!S) return start();
    const p = E.cur(S), c = CHARS[p.c], last = S.log.filter((l) => l.who === S.turn).pop();
    const sc = S.players.map((_, i) => E.score(S, i));
    const msg = busy ? (landed ? 'Berhenti di ' : 'Menuju ') + T()[p.pos].name : S.phase === 'roll' ? (!human() ? 'Bersiap jalan' : p.macet ? 'Jalanan macet, hanya satu kartu yang bisa dipakai.' : 'Pilih kartu langkah') : last ? last.text : '';
    const N = E.now(S), key = S.round + '-' + S.turn + '-' + p.extra + S.phase, deal = key !== dealt && S.phase === 'roll' && human(); dealt = key;
    const t0 = `--t:-${Math.round(performance.now() % 600000)}ms`, here = T()[p.pos];
    document.body.style.setProperty('--bg', campur(c.color, 24, '#f7f7fa')); const own = S.own[p.pos], tag = here.k !== 'biz' ? '' : own ? `<em style="background:${CHARS[S.players[own.p].c].color}">Milik ${CHARS[S.players[own.p].c].name}</em>` : `<em class="sale">Dijual ${rp(E.buyPrice(p, p.pos))}</em>`;
    const bk = S.books, solo = S.net || S.players.filter((q) => !q.bot).length < 2, locked = here.k === 'biz' && !E.isOpen(S, p.pos), R = BD().rows;
    const bz = bossOf();
    const rnd = `<div class="rnd"><b>Putaran ${S.round}<small>/${S.rounds}</small></b><em class="mus">${{ ramadan: 'Ramadan', panen: 'Panen', libur: 'Liburan' }[E.musim(S)]}</em><b>Giliran ${S.turn + 1}<small>/${S.players.length}</small></b><i><u style="width:${(100 * (S.round - 1 + S.turn / S.players.length) / S.rounds).toFixed(1)}%"></u></i></div>`, bosb = `${bz ? `<div class="bossbar" style="--b:${bz.c.color}"><i>${Art.head(bz.id)}</i><b>${bz.c.name}<small>, ${bz.last ? 'boss terakhir' : 'boss'}</small></b><span>Nilai ${num(sc[bz.i])}</span></div>` : ''}`, say = `<div class="say" aria-live="polite"><i>${Art.head(p.c)}</i><b>${human() && solo ? 'Giliranmu, ' : 'Giliran '}${c.name}</b><span>${S.phase === 'roll' && !busy && human() && !p.macet ? '' : msg}</span></div>${bk ? `<button class="bk ${bk.net < 0 ? 'min' : ''}" data-a="books"><b>${bk.net >= 0 ? '+' : ''}${rp(bk.net)}</b> dari ${bk.vis.toLocaleString('id-ID')} pengunjung</button>` : ''}${N ? `<div class="now ${N.good ? '' : 'bad'}">${N.t}, ${S.now.left} giliran lagi</div>` : ''}`, stop = `${busy && landed ? `<div class="stop">Berhenti di<b>${here.name}</b></div>` : busy ? `<div class="stp"><b id="left">${left}</b>langkah</div>` : ''}`, alt = cfg.papan;
    if (!penuh()) Papan.siap(alt, BD(), LEN(), xy, view[S.turn] ?? p.pos);
    app.innerHTML = `<div class="game ${deal ? 'deal' : ''} ${bz ? 'vsboss' : ''} ${bz && bz.last ? 'akhir' : ''} ${bz && bz.i === S.turn ? 'bossturn' : ''}" style="${t0};--c:${c.color}">${penuh() ? `<div class="board bpn" style="--cl:${BD().cols};--rw:${R}"><div class="gpn ${R > 11 ? 'padat' : ''}">${T().map(tile).join('')}
      <div class="mid tgp">${rnd}${bosb}<div class="stage pentas sky-${N ? N.fx : 'biasa'}">${scene(here, N ? N.fx : '', E.musim(S))}
        <div class="jdl"><b>${human() && solo ? 'Giliranmu, ' : 'Giliran '}${c.name}</b>${S.phase === 'roll' && !busy && !p.macet ? '' : `<span>${msg}</span>`}${bk && !busy && S.phase === 'roll' && !p.macet ? `<button class="bk2 ${bk.net < 0 ? 'min' : ''}" data-a="books">${bk.net >= 0 ? '+' : ''}${rp(bk.net)} dari pengunjung</button>` : ''}${N && !busy ? `<i class="kbr ${N.good ? '' : 'bad'}">${N.t}, ${S.now.left} giliran lagi</i>` : ''}</div>
        <div class="tmpt">${Place(locked ? 'lahan' : here.id)}<b>${here.name}</b></div><div class="tkh1">${Art.full(p.c)}</div>${busy && !landed ? `<div class="stp"><b id="left">${left}</b>langkah</div>` : ''}</div>
      <div class="act">${controls()}</div></div>
      ${S.players.map((q, i) => `<div class="tkn ${i === S.turn ? 'on' : ''}" id="tok${i}" style="--c:${CHARS[q.c].color};${place(i, view[i])}"><i>${Art.head(q.c)}</i></div>`).join('')}${marks()}</div></div>` : `<div class="board alt v-${alt}"><div class="mid">${rnd}${bosb}<div class="stage adegan ${Papan.kelas()}" id="adegan"><div class="dunia" id="dunia" style="transform:${Papan.gaya()}">${Papan.tanah({ S, T: T(), C: CHARS, E, Art, Place, Tema, view, rp, fx: N ? N.fx : '', scene: alt === 'klasik' ? scene(here, N ? N.fx : '', E.musim(S)) : '' })}${T().map(alt === 'klasik' ? kotak : petak).join('')}${S.players.map((q, i) => `<div class="bd ${i === S.turn ? 'on' : ''}" id="tok${i}" style="--c:${CHARS[q.c].color};${place(i, view[i])}"><i>${Art.full(q.c)}</i></div>`).join('')}${tanda()}</div>${alt === 'd3' ? `<p class="tggu">Menyiapkan kampung 3D</p>${N && N.fx === 'hujan' ? `<div class="wx hujan" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-((i * 0.137) % .7).toFixed(2)}s"></i>`).join('')}</div>` : ''}` : ''}${say}${stop}<button class="alat kecil" data-a="peta" aria-label="Buka peta papan">${petaKecil()}</button><div class="alat bsr"><button data-a="zoom" data-v="1" aria-label="Dekatkan"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-a="zoom" data-v="0" aria-label="Jauhkan"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></div></div><div class="act">${controls()}</div></div></div>`}
      <div class="pl ${S.players.length > 2 ? 'n3' : ''} ${S.players.length > 4 ? 'five' : ''}">${S.players.map((q, i) => `<button class="p ${i === S.turn ? 'on' : ''} ${CHARS[q.c].boss ? 'pboss' : ''}" style="--c:${CHARS[q.c].color}" data-a="who" data-v="${i}" ${S.tim ? `data-tim="${S.tim[i]}"` : ''} aria-label="${CHARS[q.c].name}, ${S.tim ? (S.tim[i] ? 'lawan, ' : 'tim kalian, ') : ''}nilai ${num(sc[i])}, kas ${rp(q.cash)}"><i>${Art.head(q.c)}</i><b>${CHARS[q.c].name.split(' ').pop()}</b><span class="nl"><b>${rp(q.cash)}</b><small>Nilai ${num(sc[i])}</small></span></button>`).join('')}</div>
      ${S.tim ? '<div class="mtim">' : ''}${((w) => { const m = w >= 0 && E.misi(S, w); return m ? `<button class="misi ${m.ok ? 'ok' : ''}" data-a="who" data-v="${w}"><b>Misi ${CHARS[S.players[w].c].name}</b><span>${m.t}</span><em>${m.ok ? 'Selesai' : m.now + '/' + m.n}</em></button>` : ''; })(S.net ? S.net.me : !p.bot ? S.turn : S.players.filter((q) => !q.bot).length === 1 ? S.players.findIndex((q) => !q.bot) : -1)}${S.tim ? `<div class="ntim"><i>${Art.head(S.players[0].c)}</i><i>${Art.head(S.players[2].c)}</i><span>Nilai tim<b>${num(E.nilaiTim(S, 0))}</b></span></div></div>` : ''}
      <div class="log">${S.log.slice(-14).reverse().map((l) => (l.who < 0 ? `<p class="kb"><b>Kota</b> ${l.text}</p>` : `<p><b style="--c:${CHARS[S.players[l.who].c].color}">${CHARS[S.players[l.who].c].name}</b> ${l.text}</p>`)).join('') || 'Permainan dimulai. Semua mendapat modal Rp400 jt dan kepercayaan 5.'}</div>
      <div class="top"><span>${S.last ? 'Waktu habis, ini putaran terakhir' : `${T().filter((t, i) => t.k === 'biz' && E.isOpen(S, i)).length} dari ${T().filter((t) => t.k === 'biz').length} usaha sudah buka`}</span><span><button data-a="snd" aria-pressed="${cfg.snd !== false}">Suara ${cfg.snd !== false ? 'nyala' : 'mati'}</button><button data-a="peta">Peta</button><button data-a="tampil">Tampilan</button><button data-a="help">Aturan</button><button data-a="quit">Keluar</button></span></div></div>`;
    if (sorot) app.querySelector(sorot)?.classList.add('sor');
    if (app.querySelector('.mid .pdu, .act .pdu') || Pandu.jalan(S, cfg.pnd)) app.querySelector('.game').classList.add('dipandu'); // papan mengecil sedikit supaya kartu pemain tetap terlihat
    if (!penuh()) { Papan.pasang($('#adegan')); Papan.ke(view[S.turn], true); } if (modal.querySelector('.pta')) petaDlg(titik);
  }
  let back = null, lesson = null, passed = -1, dealt = '', seen = '';
  const show = (h) => { if (modal.hidden) back = document.activeElement; const lepas = /data-a="(close|learned)"/.exec(h), x = lepas && !h.includes('class="pta"'); // lembar yang boleh ditutup mendapat tombol X yang tetap terlihat saat digulir
    modal.innerHTML = `<div class="lbr ${x ? 'adax' : ''}"><div class="box" role="dialog" aria-modal="true">${h}</div>${x ? `<button class="tutup" data-a="${lepas[1]}" aria-label="Tutup dan kembali ke permainan">${SILANG}</button>` : ''}</div>`; modal.hidden = false; modal.querySelector('button')?.focus({ preventScroll: true }); };
  const hide = () => { modal.hidden = true; modal.innerHTML = ''; if (back && back.isConnected) back.focus(); };
  const hd = (t, s, ic) => `<div class="hd ${ic ? 'big' : ''}" style="--s:${s}">${ic ? Place(ic) : ''}<h2>${t}</h2></div>`;
  const IK = { bantu: '<path d="M12 20C5 15 3 12 3 8.500A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 9 1.500C21 12 19 15 12 20z"/>', langkah: '<path d="M7 3h10v18H7zM12 8v8M9 11l3-3 3 3"/>', buka: '<path d="M4 10l2-6h12l2 6v10H4zM4 10h16M10 20v-6h4v6"/>', cicil: '<path d="M4 6h16v13H4zM4 10h16M8 3v5M16 3v5M8 14h3"/>', kuat: '<path d="M12 20V6M6 12l6-7 6 7M5 21h14"/>', modal: '<path d="M12 3v18M16 7H10a3 3 0 0 0 0 5h4a3 3 0 0 1 0 5H7"/>', beli: '<path d="M3 12l9-9h8v8l-9 9zM16 7v1"/>', pinjam: '<path d="M4 13q4-3 8 0h4q3 0 3 2l-7 4-8-2zM12 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>', selesai: '<path d="M5 12l5 6L20 6"/>', jurus: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', lapor: '<path d="M5 20V11M12 20V4M19 20v-6"/>' };
  const ik = (k) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const bossOf = () => { const i = S.players.findIndex((p) => CHARS[p.c].boss); return i < 0 ? null : { i, c: CHARS[S.players[i].c], id: S.players[i].c, last: S.players[i].c === 'baron' }; };
  const plus = (o) => [o.cash ? (o.cash > 0 ? '+' : '') + rp(o.cash) : '', o.rep ? 'Kepercayaan ' + (o.rep > 0 ? '+' : '') + o.rep : '', o.later ? (o.later[0] > 0 ? `+${rp(o.later[0])} setelah ${o.later[1]} giliran` : `biaya ${rp(-o.later[0])} dalam ${o.later[1]} giliran`) : '', o.promo || !o.ramai ? '' : (o.ramai > 1 ? 'Dua usahamu' : 'Satu usahamu') + ' ramai putaran depan', o.promo && o.ramai ? 'Usahamu ramai putaran depan' : '', o.tutup ? 'Usaha terbaikmu libur satu putaran' : '', o.turun ? 'Satu usaha turun tahap' : '', o.bulan ? 'Semua usahamu melayani pengunjung sekarang' : '', o.near ? 'Jalan ke usaha kosong terdekat' : '', o.kup ? 'Memperkuat usaha berikutnya separuh harga' : '', o.hand ? 'Tiga kartu langkah baru' : '', o.macet ? 'Giliran depan hanya satu kartu langkah' : '', o.note || '', o.free ? o.free + ' usaha diperkuat' : '', o.cool ? (o.cool > 5 ? 'Kedua jurus langsung siap' : 'Jurus siap lebih cepat') : '', o.shield ? 'Kerugian ujian berikutnya separuh' : '', o.home ? 'Dapat modal dari Kantor Pusat' : '', o.to ? 'Langsung ke ' + T().find((t) => t.id === o.to).name : '', o.maju ? 'Maju ' + o.maju + ' petak' : '', o.extra ? 'Jalan sekali lagi, bebas bayar di usaha lawan' : '', o.izin ? 'Satu toko baru langsung buka' : ''].filter(Boolean).join(', ') || (o.news ? 'Keadaan kota berubah' : 'Tidak ada perubahan');

  // penjelasan singkat di atas pilihan, hanya saat jenis lembar ini pertama kali muncul
  function sisip() {
    const j = S.phase === 'debt' ? 'debt' : S.phase === 'choice' ? E.cardInfo(S).kind : '', g = j && Pandu.lembar(S, j, cfg.pnd), b = g && modal.querySelector('.box button.btn');
    if (b) { (b.closest('.row') || b).insertAdjacentHTML('beforebegin', `<div class="pdu di"><b>${g[0]}</b><p>${g[1]}</p></div>`); save(); }
  }
  function forced() { // dialog yang wajib dijawab
    if (S.phase === 'over') return over();
    if (S.phase === 'choice') { const c = E.cardInfo(S);
      if (c.kind === 'riba') { show(`<div class="kis jh" style="--c:${CHARS.baron.color}">${Art.full('baron')}</div><h2>${c.title}</h2><p>${c.text}</p>` + c.opts.map((o, i) => `<button class="btn" data-a="choose" data-v="${i}">${o.label}<small>${plus(o)}</small></button>`).join('') + '<p class="soft">Utang yang mensyaratkan tambahan adalah riba. Kalau butuh modal, pakai pinjaman komunitas, cicilan, atau patungan.</p>' + dalil(STAGES[8].dalil)); return true; }
      if (c.kind === 'pesanan') { const X = E.B(S)[S.pesan.a], Y = E.B(S)[S.pesan.b]; show('<div class="kind" style="--s:#0f7a45"><span>Kesempatan bekerja sama</span></div>' + hd(c.title, '#0f7a45', 'pesanan') + `<div class="duo">${[[X, S.pesan.i], [Y, S.pesan.j]].map(([t, w]) => `<div style="--c:${CHARS[S.players[w].c].color}">${Place(t.id)}<b>${t.name}</b><i>${Art.head(S.players[w].c)}</i></div>`).join('<strong>+</strong>')}</div><p>${c.text}</p>` + c.opts.map((o, i) => `<button class="btn" data-a="choose" data-v="${i}">${o.label}<small>${plus(o)}</small></button>`).join('')); return true; }
      if (c.kind === 'bantuan') { const C = CHARS[S.players[c.from].c]; show(`<div class="win bnt" style="--c:${C.color}">${Tema.latar('lobi')}${Art.full(S.players[c.from].c)}</div><h2>${c.title}</h2><p>${c.text}</p>` + c.opts.map((o, i) => `<button class="btn ${i ? '' : 'go'}" data-a="choose" data-v="${i}">${o.label}<small>${plus(o)}</small></button>`).join('')); return true; }
      if (c.t != null) { const w = c.kind === 'tamu' ? S.players[S.own[c.t].p] : S.players[c.from], C = CHARS[w.c]; show(`<div class="kind" style="--s:${C.color}"><span>${c.kind === 'tamu' ? 'Mampir ke usaha ' + C.name : 'Tawaran dari ' + C.name}</span></div>` + hd(c.title, C.color, T()[c.t].id) + `<p>${c.text}</p>` + c.opts.map((o, i) => `<button class="btn" data-a="choose" data-v="${i}">${o.label}<small>${plus(o)}</small></button>`).join('') + (c.kind === 'tawaran' ? '<p class="soft">Jual beli harus sama-sama rela. Kamu bebas menolak.</p>' : '')); return true; } const uji = c.good != null, s = uji ? (c.good ? '#0f7a45' : '#8a1c33') : SP[c.kind]; show(`<div class="kind" style="--s:${s}"><span>${{ peluang: 'Kartu Peluang', hikmah: 'Kartu Tantangan', kabar: 'Kabar Kota' }[c.kind] || (ANGKUT.includes(c.kind) ? 'Transportasi umum' : 'Tempat umum')}</span>${uji ? `<span class="tier">${c.good ? 'Kabar baik' : 'Ujian'}${c.lv ? `, ${E.TINGKAT[c.lv - 1].toLowerCase()} <i>${[1, 2, 3].map((k) => `<u class="${k <= c.lv ? 'y' : ''}"></u>`).join('')}</i>` : ''}</span>` : ''}</div>` + hd(c.title, s, c.kind) + `<p>${c.text}</p>${c.turns ? `<p><b>Berlaku ${c.turns} putaran untuk semua pemain.</b></p>` : ''}` + c.opts.map((o, i) => `<button class="btn" data-a="choose" data-v="${i}">${o.label}<small>${plus(o)}</small></button>`).join('') + (c.kind === 'masjid' ? dalil(SEDEKAH) : '')); if (uji) { const x = modal.querySelector('.box'); x.classList.add(c.good ? 'baik' : 'ujian', 'lv' + (c.lv || 1)); if (seen !== S.n + c.title) { seen = S.n + c.title; FX.play(c.good ? 'coin' : 'bad'); if (c.good) FX.sparks(x.querySelector('.hd .plc'), 6 + (c.lv || 1) * 5); } } return true; }
    if (S.phase === 'debt') { const p = E.cur(S); show(hd('Kas kurang ' + rp(-p.cash), '#d62839') + '<p>Tidak ada pinjaman berbunga di sini. Pilih jalan keluarnya.</p>' + (E.canQardh(S) ? '<button class="btn go" data-a="qardh">Pinjam dari komunitas<small>Terima Rp100 jt, kembali Rp100 jt</small></button>' : '') + E.owned(S, S.turn).map((t) => { const o = S.own[t], v = E.value(S, t);
      return `<b>${T()[t].name}</b><div class="row">${o.partner || o.inv ? '' : `<button class="btn" data-a="partner" data-v="${t}">Ajak patungan<small>+${rp(v * .5)}</small></button>`}<button class="btn" data-a="sell" data-v="${t}">Jual<small>+${rp(v * .7 * (o.partner ? .5 : 1))}</small></button></div>`; }).join('')); return true; }
    return false;
  }
  function bantuDlg() {
    const k = E.teman(S, S.turn), q = S.players[k], nm = CHARS[q.c].name, a = rp(E.BANTU), bt = (v, t, d) => `<button class="btn go" data-a="bantu" data-v="${v}" ${E.canBantu(S, v) ? '' : 'disabled'}>${t}<small>${d}</small></button>`;
    show(`<div class="win bnt" style="--c:${CHARS[q.c].color}">${Tema.latar('lobi')}${Art.full(q.c)}</div><h2>Bantu ${nm}</h2><p>Kas ${nm} sekarang ${rp(q.cash)}. ${nm} menjawab di awal gilirannya.${q.cash < E.BUTUH ? ' Ia sedang butuh, jadi kepercayaanmu naik 1 kalau bantuanmu diterima.' : ''}</p>`
      + bt('hibah', `Beri ${a}`, 'Pemberian, tidak dikembalikan') + bt('qardh', `Pinjami ${a}`, E.canBantu(S, 'qardh') ? `Kembali tepat ${a}, dicicil 4 giliran, tanpa tambahan` : 'Pinjaman yang lama belum lunas') + '<button class="btn" data-a="close">Nanti saja</button>');
  }
  function over() {
    if (!S.habis) { S.habis = 1; const m = S.players.findIndex((p, i) => self(i)), sc = S.players.map((_, i) => E.score(S, i)), wn = E.menang(S, 0), wm = m >= 0 && E.menang(S, m);
      if (S.players.filter((p, i) => self(i)).length === 1) { const p = S.players[m], up = (k, n) => { cfg.st[k] = S0(k) + n; }; if (wm) { up('menang', 1); if (S.kind === 'pekan') cfg.lencana[E.PEKAN[S.pekan].id] = 1; } if (p.misiOk) up('misi', 1); up('kongsi', p.kongsi || 0); }
      save(); if (S.kind === 'adv') return tutur(CERITA[S.stage][wn ? 'b' : 'c'], over); }
        const r = S.players.map((p, i) => [E.score(S, i), i]).sort((a, b) => b[0] - a[0]), w = S.players[r[0][1]], k = S.stage, adv = k != null, me = S.players[0], tim = S.tim, tm = tim && [S.players[0], S.players[2]], won = tim ? E.menang(S, 0) : self(r[0][1]), tamat = adv && won && k === STAGES.length - 1, B = tim ? cfg.duo : cfg.stars;
    const st = adv && won ? 1 + (tm || [me]).every((p) => p.rep >= 10) + (tm || [me]).every((p) => !p.sold) : 0;
    if (adv && st > (B[k] || 0)) B[k] = st;
    const h = S.players.filter((p, i) => self(i)), solo = h.length === 1 ? h[0] : null, pn = solo ? S.players.indexOf(solo) : r[0][1], bangun = tim ? E.owned(S, 0).concat(E.owned(S, 2)) : E.owned(S, pn), orang = solo ? S.players[pn] : w, kpc = tim ? `${CHARS[me.c].name} ${me.rep} dan ${CHARS[tm[1].c].name} ${tm[1].rep}` : orang.rep;
    cfg.game = null; save(); $('#fx').replaceChildren(); FX.play(won || (!solo && !tim) ? 'win' : 'kalah'); if (won) { FX.confetti(); setTimeout(() => { if ($('.menang')) FX.confetti(); }, 1500); }
    const gl = E.gelar(S), z = solo ? Math.max(0, solo.cash + E.debt(solo)) : 0;
    const muka = tim ? S.players.filter((_, i) => tim[i] === (won ? 0 : 1)) : [w], judul = won && adv ? 'Babak ' + (k + 1) + ' selesai' : tim ? 'Tim lawan menang kali ini' : solo && won ? 'Alhamdulillah, kamu menang' : CHARS[w.c].name + (solo ? ' menang kali ini' : ' menang');
    const baris = (L) => L.map(([sc, i]) => { const p = S.players[i], g = gl[i]; return `<div style="--c:${CHARS[p.c].color}"><i>${Art.head(p.c)}</i><span>${CHARS[p.c].name}${g ? `<em class="glr">${g.t}</em>` : ''}<small>${g ? g.d + '. ' : ''}Kekayaan ${rp(E.wealth(S, i))}</small></span><b class="d">${sc}</b></div>`; }).join('');
    const rank = tim ? [0, 1].map((x) => `<h3 class="tmh">${x ? 'Tim lawan' : 'Tim kalian'}<b>${num(E.nilaiTim(S, x))}</b></h3><div class="rank">${baris(r.filter(([, i]) => tim[i] === x))}</div>`).join('') : `<div class="rank">${baris(r)}</div>`;
    const lagi = tim && S.net ? (S.net.me === 0 ? `${won && k < STAGES.length - 1 ? '<button class="btn go" data-a="duolanjut" data-v="1">Babak berikutnya</button>' : ''}<button class="btn" data-a="duolanjut" data-v="0">Ulangi babak ini</button>` : '<button class="btn go" data-a="duolanjut" data-v="0">Lanjut bersama teman</button>') : adv && won && k < STAGES.length - 1 ? '<button class="btn go" data-a="nextstage">Babak berikutnya</button><button class="btn" data-a="again">Ulangi babak ini</button>' : S.net ? '' : `<button class="btn ${tamat ? '' : 'go'}" data-a="again">Main lagi</button>`;
    show(`<div class="win ${won || (!solo && !tim) ? 'menang' : ''} ${tim ? 'dua' : ''}" style="--c:${CHARS[w.c].color}">${Tema.latar('lobi')}<i class="snr"></i>${muka.map((p) => Art.full(p.c)).join('')}</div><h2>${judul}</h2>${adv && won ? `<div class="big">${star(st)}</div>` : ''}
      ${bangun.length ? `<div class="hsl"><b>${tim ? 'Yang kalian bangun' : solo ? 'Yang kamu bangun' : 'Yang dibangun ' + CHARS[orang.c].name}</b><div>${bangun.map((t, n) => `<i style="--n:${n}">${Place(T()[t].id)}<small>${T()[t].name}</small></i>`).join('')}</div><p>${((org) => (org ? `${org.toLocaleString('id-ID')} pengunjung terlayani, kepercayaan ${kpc}.` : `Kepercayaan ${kpc}.`))(bangun.reduce((x, t) => x + (E.report(S, t).nvis || 0), 0))}</p></div>` : ''}
      ${adv ? `<p class="les"><b>${STAGES[k].lesson}</b></p>${dalil(STAGES[k].dalil)}` : ''}
      ${rank}
      ${solo ? `<p>Kamu memilih ${solo.good} keputusan yang menjaga kepercayaan orang. ${solo.fell ? 'Kamu juga jatuh dan bangkit lagi.' : ''}${z < 40 ? '' : ` Kalau ini usaha sungguhan, sudah mencapai nisab dan genap setahun, zakat 2,5% dari kas bersihmu sekitar ${rp(z * .025)}.`}</p>` : ''}<p>Sudah masuk waktu shalat? Istirahat dulu, permainan bisa menunggu.</p>
      ${S.kind === 'pekan' && won ? `<p class="les"><b>Lencana ${E.PEKAN[S.pekan].t} didapat!</b>${LC()} dari ${E.PEKAN.length} lencana.</p>` : ''}${solo && solo.misiOk ? '<p>Misi pribadimu selesai.</p>' : ''}${tamat ? '<p class="les"><b>Petualangan tamat!</b>Warga pelabuhan bebas dari jerat bunga Baron.</p><button class="btn go" data-a="kredit">Lihat kredit</button>' : ''}${lagi}<button class="btn" data-a="home">Halaman utama</button>`); return true;
  }
  // kemajuan menuju bonus kelompok dan bonus baris
  const bonus = (i, w) => { const t = T()[i], side = E.sideOf(S, i), grp = T().map((x, k) => [x, k]).filter(([x]) => x.s === t.s), g = grp.filter(([, k]) => S.own[k] && E.setim(S, S.own[k].p, w)).length, b = Math.min(E.ISI_BARIS, E.inRow(S, w, side)), bar = (n, m) => `<i>${Array.from({ length: m }, (_, k) => `<u class="${k < n ? 'y' : ''}"></u>`).join('')}</i>`;
    return `<h3>Bonus untuk ${CHARS[S.players[w].c].name}</h3><div class="bns"><div class="${g === grp.length ? 'ok' : ''}"><b>Kelompok ${SECTORS[t.s][0]} ${bar(g, grp.length)}</b><span>${grp.map(([x]) => x.name).join(' dan ')}. ${g} dari ${grp.length}${S.tim ? ', dihitung bersama teman setim' : ''}. Pengunjung +20%, tarif +40%.</span></div><div class="${b === E.ISI_BARIS ? 'ok' : ''}"><b>${E.BARIS[side]} ${bar(b, E.ISI_BARIS)}</b><span>Tiga usaha di sisi ini. ${b} dari ${E.ISI_BARIS}. Bebas sewa, bahan lebih murah.</span></div></div>`; };
  function info(i) {
    const t = T()[i], o = S.own[i];
    if (t.k !== 'biz') return show(hd(t.name, col(t), t.id) + `<p>${{ hq: 'Setiap lewat, kamu dapat tambahan modal Rp100 jt.', masjid: 'Berhenti sejenak dari urusan dagang. Kamu bisa membantu orang lain di sini.', pasar: 'Pusat jual beli warga. Kadang pembeli berdesakan, kadang harga bahan melonjak.', balai: 'Tempat mengurus izin. Kamu bisa membantu toko baru buka lebih cepat, atau terjebak antrean.', peluang: 'Kartu tentang tawaran dan kesempatan. Bisa menguntungkan, bisa jebakan. Periksa dulu sebelum memilih.', hikmah: 'Kartu tentang kejadian yang tidak kamu duga. Bisa musibah, bisa berkah. Pilih cara menghadapinya.', kabar: 'Ambil kartu yang mengubah keadaan untuk semua pemain, seperti hujan deras atau musim liburan.', taman: 'Piknik, tanam pohon, atau bersih-bersih bersama warga.', sekolah: 'Belajar untuk memperkuat usaha, atau membantu murid.', klinik: 'Tim yang sehat membuat kerugian ujian berikutnya tinggal separuh. Kadang kamu sendiri yang sakit.', pustaka: 'Membaca membuat jurusmu cepat siap, atau memberi cara hemat memperkuat usaha.', alun: 'Buat bazar supaya usahamu ramai. Hati-hati kalau hujan.', halte: 'Bus membawamu maju beberapa petak atau ke Pasar Raya. Kadang mogok.', stasiun: 'Kereta ke Kantor Pusat atau ke usaha kosong terdekat. Kadang terlambat.', dermaga: 'Kirim barang lewat laut dan terima bayarannya nanti, atau naik perahu ke Balai Kota.', bandara: 'Terbang supaya bisa jalan sekali lagi, atau sambut pembeli dari jauh.' }[t.id]}</p>${t.k === 'umum' ? `<p>Kejadiannya diundi tiap kali singgah: ${E.UMUM[t.id].filter((u) => u[0]).length} kabar baik dan ${E.UMUM[t.id].filter((u) => !u[0]).length} ujian.</p><p><b>${ANGKUT.includes(t.id) ? 'Transportasi umum.' : 'Fasilitas umum.'} Tidak bisa dibeli, milik bersama.</b></p>` : ''}<button class="btn go" data-a="close">Tutup</button>`);
    const mine = o && o.p === S.turn && human() && !busy && S.phase === 'act', p = E.cur(S), v = o && E.value(S, i);
    const stages = `<details><summary>Lihat semua tahap usaha</summary><div class="lv">${E.RATE.map((x, k) => `<div class="${o && o.lv === k ? 'now' : ''}"><span>${k ? `${k}. ${LEVELS[k - 1]} <em>(${LEVEL_M[k - 1]})</em>` : 'Baru buka'}</span><b>${rp(t.price * E.GR[k])}</b></div>`).join('')}</div><p class="soft">Perkiraan penjualan ke pengunjung tiap putaran, sebelum biaya.</p></details>`;
    if (!E.isOpen(S, i)) return show(hd(t.name, col(t), 'lahan') + `<p><b>Tempat ini masih dibangun.</b></p><p>Buka di putaran ${S.lock[i]} dengan harga ${rp(t.price)}. Siapkan kasmu.</p><button class="btn go" data-a="close">Tutup</button>`);
    if (!o) return show(hd(t.name, col(t), t.id) + `<div class="ownr free"><span><b>Belum ada pemilik</b>Bidang ${SECTORS[t.s][0].toLowerCase()}</span></div>
      <dl class="rep"><div><dt>Harga untuk ${CHARS[p.c].name}</dt><dd>${rp(E.buyPrice(p, i))}</dd></div><div><dt>Belanja satu pengunjung</dt><dd>Rp${t.tiket} ribu</dd></div><div><dt>Pengunjung awal tiap putaran</dt><dd>sekitar ${Math.round(t.price * E.GR[0] * 1000 / t.tiket).toLocaleString('id-ID')} orang</dd></div><div><dt>Tarif saat pemain lain mampir</dt><dd>${rp(t.price * E.RATE[0])}</dd></div></dl>${bonus(i, S.net ? S.net.me : p.bot ? Math.max(0, S.players.findIndex((x) => !x.bot)) : S.turn)}${stages}<button class="btn go" data-a="close">Tutup</button>`);
    const R = E.report(S, i), q = S.players[o.p], C = CHARS[q.c], hot = E.mod(S, t.s), row = (a, b, c = '') => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`;
    show(hd(t.name, C.color, t.id) + `<button class="ownr" style="--c:${C.color}" data-a="who" data-v="${o.p}"><i>${Art.head(q.c)}</i><span><b>Milik ${C.name}</b>${C.title}. ${S.net ? (o.p === S.net.me ? 'Ini kamu.' : 'Pemain lain.') : q.bot ? 'Dimainkan komputer.' : S.players.filter((x) => !x.bot).length < 2 ? 'Ini kamu.' : 'Pemain.'}</span></button>
      <h3>${R.last ? 'Putaran terakhir' : 'Perkiraan tiap putaran'}</h3><dl class="rep">${((x) => row('Pengunjung', x.vis.toLocaleString('id-ID') + ' orang' + (x.hari ? ', ' + x.hari : '')) + row('Penjualan', '+' + rp(x.gross), 'plus') + row('Beli bahan', '-' + rp(x.bahan), 'min') + row('Gaji tim', '-' + rp(x.gaji), 'min') + row('Sewa tempat', x.sewa ? '-' + rp(x.sewa) : 'Gratis', x.sewa ? 'min' : 'plus') + row(x.net < 0 ? 'Rugi' : 'Untung bersih', rp(x.net), 'sum'))(R.last || R.est)}</dl>
      <h3>Sejak putaran ${R.since}</h3><dl class="rep">${row('Tahap', o.lv ? `${o.lv} dari 5, ${LEVELS[o.lv - 1]}` : 'Baru buka')}${row('Modal yang ditanam', rp(R.cost))}${row(`Dari ${R.nvis.toLocaleString('id-ID')} pengunjung`, '+' + rp(R.shop), 'plus')}${row(`Dari ${R.vis} kunjungan pemain`, '+' + rp(R.got), 'plus')}${row('Biaya menjalankan usaha', (R.day ? '-' : '') + rp(R.day), 'min')}${R.bagi ? row('Bagian teman patungan', rp(-R.bagi), R.bagi > 0 ? 'min' : 'plus') : ''}${row(R.net < 0 ? 'Rugi berjalan' : 'Hasil bersih', rp(R.net), 'sum')}</dl>
      <p>Pemain lain yang mampir membayar <b>${rp(E.revenue(S, i))}</b>.</p>
      <div class="back"><span>Balik modal ${R.back}%</span><i><u style="width:${R.back}%;background:${C.color}"></u></i></div>
      ${R.hist.length ? `<h3>Kunjungan terakhir</h3><ul class="hist">${R.hist.map((h) => `<li><i style="--c:${CHARS[S.players[h.i].c].color}">${Art.head(S.players[h.i].c)}</i><span>${CHARS[S.players[h.i].c].name}, putaran ${h.r}</span><b>+${rp(h.fee)}</b></li>`).join('')}</ul>` : '<p>Belum ada yang mampir.</p>'}
      ${bonus(i, o.p)}${o.inv ? `<p><b>${CHARS[S.players[o.inv.p].c].name} menanam modal ${rp(o.inv.amt)} di sini</b> dan mendapat ${Math.round(E.porsi(S, i) * 100)}% hasil bersihnya. Sejauh ini ${rp(o.inv.got || 0)}.</p>` : ''}${o.partner ? '<p><b>Usaha patungan: separuh pemasukan untuk teman.</b></p>' : ''}${hot !== 1 ? `<p><b>Kabar Kota sedang membuat pemasukan ${hot > 1 ? 'naik' : 'turun'}.</b></p>` : ''}${stages}
      ${mine && E.canUp(S, i) ? `<button class="btn go" data-a="up" data-v="${i}" ${S.upped || p.cash < E.upPrice(S, i) ? 'disabled' : ''}>Perkuat ${LEVELS[o.lv]}, ${rp(E.upPrice(S, i))}</button>` : ''}
      ${mine ? `<div class="row">${o.inv ? '' : o.partner ? `<button class="btn" data-a="buyback" data-v="${i}" ${p.cash < v * .5 ? 'disabled' : ''}>Beli bagian teman<small>${rp(v * .5)}</small></button>` : `<button class="btn" data-a="partner" data-v="${i}">Ajak patungan<small>+${rp(v * .5)}</small></button>`}<button class="btn" data-a="sell" data-v="${i}">Jual<small>+${rp(v * .7 * (o.partner ? .5 : 1))}</small></button></div>` : ''}<button class="btn" data-a="close">Tutup</button>`);
  }
  function ups() { const p = E.cur(S); show('<h2>Perkuat usaha</h2>' + E.owned(S, S.turn).filter((t) => E.canUp(S, t)).map((t) => { const l = S.own[t].lv, c = E.upPrice(S, t); return `<button class="btn" data-a="up" data-v="${t}" ${p.cash < c ? 'disabled' : ''}>${T()[t].name}: ${LEVELS[l]} (${LEVEL_M[l]})<small>${LEVEL_TEXT[l]}. ${rp(c)}</small></button>`; }).join('') + '<button class="btn" data-a="close">Tutup</button>'); }
  // laporan gabungan semua usaha seorang pemain
  function who(i) {
    const p = S.players[i], c = CHARS[p.c], o = E.owned(S, i), iv = Object.keys(S.own).filter((t) => S.own[t].inv && S.own[t].inv.p === i), num = (n) => Math.round(n).toLocaleString('id-ID'), sg = (n) => (n > 0 ? '+' : '') + rp(n);
    const R = o.map((t) => ({ t, r: E.report(S, t) })).sort((a, b) => b.r.net - a.r.net), sum = (k) => R.reduce((a, x) => a + x.r[k], 0), net = sum('net'), modal0 = sum('cost'), back = modal0 > 0 ? Math.max(0, Math.min(100, Math.floor(net / modal0 * 100))) : 0;
    const mx = Math.max(1, ...R.map((x) => Math.abs(x.r.net))), rw = (p.rw || []).slice(-10), rm = Math.max(1, ...rw.map(Math.abs)), neg = rw.some((x) => x < 0), stat = (l, v, k = '') => `<div><span>${l}</span><b>${v}</b>${k ? `<small>${k}</small>` : ''}</div>`;
    const best = R[0], low = R.length > 1 && R[R.length - 1].r.net < 0 ? R[R.length - 1] : null, bon = Object.keys(p.bon || {});
    show(`<div class="rhead ${c.boss ? 'rb' : ''}" style="--c:${c.color}">${Tema.latar(c.boss ? 'senja' : 'lobi')}<div class="pic">${Art.full(p.c)}</div><div><span>${c.boss ? 'BOSS' : nomor(i)}</span><h2>${c.name}</h2><p>${c.title}</p></div></div>
      <div class="kpi">${stat('Kas', rp(p.cash))}${stat('Kepercayaan', p.rep, `pengunjung +${Math.min(30, Math.max(0, p.rep))}%`)}${stat('Nilai', num(E.score(S, i)))}${stat('Usaha', o.length, `senilai ${rp(o.reduce((a, t) => a + E.value(S, t), 0))}`)}</div>
      ${((m) => (m ? `<div class="misi ${m.ok ? 'ok' : ''}"><b>Misi pribadi</b><span>${m.t}</span><em>${m.ok ? 'Selesai' : m.now + '/' + m.n}</em></div>` : ''))(E.misi(S, i))}${p.owe.length ? `<p class="tip">Berjalan: ${p.owe.map((x) => `${x.name} ${rp(x.left)}`).join(', ')}</p>` : ''}
      ${o.length ? `<div class="sumr ${net < 0 ? 'min' : ''}"><span>Hasil bersih semua usaha</span><b>${sg(net)}</b><div class="back"><span>Balik modal ${back}% dari ${rp(modal0)}</span><i><u style="width:${back}%"></u></i></div></div>
      <h3>Hasil tiap usaha</h3><div class="bars">${R.map(({ t, r }) => `<button data-a="info" data-v="${t}">${Place(T()[t].id)}<span class="n"><b>${T()[t].name}</b><small>Tahap ${S.own[t].lv} dari 5${best.t === t && r.net > 0 ? ', paling untung' : low && low.t === t ? ', perlu perhatian' : ''}</small></span><em class="${r.net < 0 ? 'min' : 'plus'}">${sg(r.net)}</em><i class="t"><u class="${r.net < 0 ? 'neg' : ''}" style="width:${Math.max(2, Math.abs(r.net) / mx * 100).toFixed(0)}%"></u></i></button>`).join('')}</div>
      <h3>Dari mana uangnya</h3><dl class="rep"><div class="plus"><dt>${num(sum('nvis'))} pengunjung</dt><dd>+${rp(sum('shop'))}</dd></div><div class="plus"><dt>${sum('vis')} kunjungan pemain</dt><dd>+${rp(sum('got'))}</dd></div><div class="min"><dt>Bahan, gaji, dan sewa</dt><dd>${rp(-sum('day'))}</dd></div>${sum('bagi') ? `<div class="${sum('bagi') > 0 ? 'min' : 'plus'}"><dt>Bagian teman dan pemodal</dt><dd>${rp(-sum('bagi'))}</dd></div>` : ''}<div class="sum"><dt>Hasil bersih</dt><dd>${rp(net)}</dd></div></dl>` : `<p>${c.name} belum punya usaha. Laporan muncul setelah usaha pertama dibuka.</p>`}
      ${rw.length > 1 ? `<h3>Tutup buku ${rw.length} giliran terakhir</h3><div class="tren ${neg ? 'neg' : ''}" role="img" aria-label="Hasil tutup buku: ${rw.map((x) => rp(x)).join(', ')}">${rw.map((x, k) => `<div title="${sg(x)}"><span>${k === rw.length - 1 || Math.abs(x) === rm ? num(x) : ''}</span><u class="${x < 0 ? 'neg' : ''}" style="height:${Math.max(3, Math.abs(x) / rm * 58).toFixed(0)}px"></u></div>`).join('')}</div><p class="soft">Dalam juta rupiah. Paling kanan yang terbaru.</p>` : ''}
      ${bon.length ? `<p><b>Bonus didapat:</b> ${bon.map((b) => (/^b\d$/.test(b) ? E.BARIS[+b[1]].toLowerCase() : 'kelompok ' + SECTORS[b][0])).join(', ')}.</p>` : ''}
      ${iv.length ? `<p><b>Menanam modal di:</b> ${iv.map((t) => `${T()[t].name} (${rp(S.own[t].inv.amt)}, hasil ${rp(S.own[t].inv.got || 0)})`).join(', ')}.</p>` : ''}
      <details><summary>Sifat dan jurus ${c.name}</summary>${['trait', 'skill', 'skill2', 'weak'].filter((k) => c[k]).map((k) => `<p><b>${{ trait: 'Sifat', skill: 'Jurus 1', skill2: 'Jurus 2', weak: 'Kelemahan' }[k]}: ${c[k][0]}.</b> ${c[k][1]}</p>`).join('')}</details><button class="btn go" data-a="close">Tutup</button>`);
  }
  function booksDlg() { const b = S.books; if (!b) return; const c = CHARS[S.players[b.who].c]; show(`<h2>Tutup buku ${c.name}</h2><p>${b.vis.toLocaleString('id-ID')} orang datang. Ini hasil usaha sebelum giliran dimulai.</p><dl class="rep"><div class="plus"><dt>Penjualan</dt><dd>+${rp(b.gross)}</dd></div><div class="min"><dt>Bahan, gaji, dan sewa</dt><dd>-${rp(b.cost)}</dd></div><div class="sum"><dt>Masuk ke kas</dt><dd>${rp(b.net)}</dd></div></dl><div class="list">${b.list.map((x) => `<button data-a="info" data-v="${x.t}">${Place(T()[x.t].id)}<span><b>${T()[x.t].name}</b>${x.vis.toLocaleString('id-ID')} orang, ${x.hari}</span><em class="${x.net < 0 ? 'min' : 'plus'}">${x.net > 0 ? '+' : ''}${rp(x.net)}</em></button>`).join('')}</div><button class="btn go" data-a="close">Tutup</button>`); }
  function skDlg(n) { const p = E.cur(S), k = CHARS[p.c][n > 1 ? 'skill2' : 'skill'], cd = n > 1 ? p.cd2 : p.cd, ok = human() && !busy && (n > 1 ? E.skill2Ready(S) : E.skillReady(S)); show(`<h2>${k[0]}</h2><p>${k[1]}</p><p class="soft">Setelah dipakai, siap lagi setelah ${k[2]} giliran.</p>${ok ? `<button class="btn go" data-a="${n > 1 ? 'skill2' : 'skill'}">Pakai sekarang</button>` : `<p><b>${cd ? 'Siap ' + cd + ' giliran lagi.' : 'Belum bisa dipakai sekarang.'}</b></p>`}<button class="btn" data-a="close">Nanti saja</button>`); }
  const help = () => show(`<h2>Cara main</h2><p>Pilih kartu langkah untuk berjalan. Angka kuning di papan menunjukkan tempat berhenti tiap kartu. Kalau berhenti di tempat usaha yang kosong, kamu bisa membelinya.</p><p><b>Dari mana uangnya?</b> Tiap awal giliranmu, semua usahamu tutup buku: pengunjung belanja, lalu kamu membayar bahan, gaji, dan sewa. Kadang sepi, kadang ramai. Kepercayaan yang tinggi mendatangkan lebih banyak pengunjung. Pemain lain yang mampir juga membayar.</p><p><b>Mampir ke usaha lawan:</b> pilih belanja biasa, kerja sama promosi, atau belajar darinya. Setelah itu kamu boleh menanam modal atau menawar usahanya. Pemiliknya menjawab saat gilirannya tiba.</p><p><b>Toko baru</b> terus dibuka tiap putaran. Makin banyak pemain, makin banyak toko.</p><p>Tiap giliran, satu usaha bisa diperkuat: ${LEVELS.map((l, i) => `${l} (${LEVEL_M[i]})`).join(', ')}. Titik kuning di petak menunjukkan sudah sampai tahap mana.</p><p>Warna layar mengikuti pemain yang sedang jalan. Petak yang sudah dibeli berubah menjadi warna pemiliknya dan memasang wajahnya. Petak putih masih dijual. Ketuk petak usaha untuk melihat pemilik dan laporannya.</p><p><b>Bonus kelompok:</b> miliki semua usaha di satu bidang, misalnya Kedai Kopi dan Toko Kue. Hadiahnya Rp${E.HADIAH.kelompok[0]} jt dan kepercayaan ${E.HADIAH.kelompok[1]}, lalu pengunjungnya naik 20% dan tarifnya naik 40%. Tandanya bintang.</p><p><b>Bonus baris:</b> miliki tiga usaha di sisi papan yang sama. Hadiahnya Rp${E.HADIAH.baris[0]} jt dan kepercayaan ${E.HADIAH.baris[1]}, lalu bebas sewa dan bahannya lebih murah di sisi itu. Tandanya bingkai emas.</p><p><b>Misi pribadi:</b> tiap pemain punya satu target berbeda. Hadiahnya Rp${E.HADIAH_MISI[0]} jt dan kepercayaan ${E.HADIAH_MISI[1]}.</p><p><b>Pesanan besar</b> butuh dua usaha milik dua pemain. Kalau keduanya setuju, tiap pemain mengerjakan dan dibayar untuk bagiannya sendiri.</p><p><b>Petualangan berdua:</b> dua pemain satu tim melawan dua komputer. Nilai kalian dijumlahkan. Kamu bisa memberi temanmu Rp${E.BANTU} jt, atau meminjaminya tanpa tambahan. Kelompok usaha yang dimiliki kalian berdua juga dihitung sebagai bonus kelompok.</p><p><b>Musim</b> berganti tiga kali: Ramadan, panen, dan liburan. Bidang yang sedang musim 30% lebih ramai.</p><p><b>Fasilitas dan transportasi umum</b> punya kejadian yang diundi. Bisa kabar baik, bisa ujian.</p><p>Kartu Peluang, Tantangan, dan Kabar Kota punya tiga tingkat: kecil, sedang, dan besar. Hijau berarti kabar baik, merah berarti ujian. Makin akhir permainan, makin sering kartu besar muncul.</p>
    <h3>Arti kata</h3><dl>${[['Kas', 'Uang yang kamu pegang.'], ['Putaran', 'Semua pemain sudah jalan satu kali.'], ['Penjualan', 'Uang dari pengunjung yang belanja.'], ['Untung bersih', 'Penjualan dikurangi bahan, gaji, dan sewa.'], ['Tanam modal', 'Memberi modal ke usaha orang lain dan mendapat 30% hasil bersihnya. Kalau rugi, ikut menanggung. Porsinya mengecil kalau pemilik menambah modal sendiri.'], ['Kepercayaan', 'Seberapa percaya orang kepadamu. Tiap 1 kepercayaan menambah 1% pengunjung, paling banyak 30%.'], ['Patungan', 'Teman membayar separuh modal dan mendapat separuh hasilnya.'], ['Nilai', `Kas - utang + harga usaha + kepercayaan x ${E.REP}. Nilai tertinggi di akhir menang.`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>Kas kurang? Pinjam dari komunitas tanpa bunga, ajak patungan, atau jual usaha. Kalau habis, kamu bangkit lagi dengan modal Rp100 jt.</p><button class="btn go" data-a="close">Tutup</button><button class="btn" data-a="pandu" data-v="1">Ulangi panduan pemain baru</button>`);

  const wait = (ms) => new Promise((r) => { timer = setTimeout(r, calm ? ms / 3 : ms); });
  // langkah pemain: langsung dijalankan, atau dikirim dulu kalau main online
  function doit(a) {
    if (a.t === 'end') Pandu.selesai(S, cfg.pnd);
    if (!S.net) return go(a);
    if (sent) return; sent = true;
    Net.send(S.net.n, a).catch(() => {}).finally(() => { sent = false; });
  }
  async function go(a) {
    const mine = run, i = S.turn, from = view[i];
    if (busy) return; const before = FX.snap(S), sah = S.phase === 'choice' ? E.cardInfo(S).kind : ''; if (!E.act(S, a)) return;
    const beda = S.players[i].rep - before.p[i][1], khas = { card: 'kartu', skill: 'jurus', skill2: 'jurus', bid: 'sepakat', partner: 'sepakat', buyback: 'sepakat', qardh: 'sepakat', bantu: 'sepakat', end: self(S.turn) && S.turn !== i ? 'giliran' : 'selesai',
      choose: sah === 'tawaran' || sah === 'bantuan' || sah === 'pesanan' ? (a.v ? 'tolak' : 'sepakat') : beda > 0 ? 'baik' : beda < 0 ? 'bad' : '' }[a.t] || ''; if (a.t === 'card') FX.play('kartu');
    if (!S.net || self(i)) { hide(); picking = false; }
    if (self(i) && S.learn && !cfg.akad.includes(S.learn)) { cfg.akad.push(S.learn); lesson = S.learn; }
    if (!S.net && cfg.ms > LIMIT && S.round < S.rounds) { E.act(S, { t: 'final' }); S.last = 1; }
    save();
    let d = (S.players[i].pos - from + LEN()) % LEN();
    if (d) {
      busy = true; dest = S.players[i].pos; landed = false; left = d; draw(); await wait(350); if (mine !== run) return;
      const pace = d > 11 ? 150 : 240; document.documentElement.style.setProperty('--lg', pace + 'ms');
      while (d-- > 0) {
        view[i] = (view[i] + 1) % LEN(); left = d;
        S.players.forEach((_, k) => { const t = $('#tok' + k); if (t) t.style.cssText = `--c:${CHARS[S.players[k].c].color};${place(k, view[k])}`; });
        if ($('#left')) $('#left').textContent = d;
        Papan.ke(view[i]); if ($('.kecil svg')) $('.kecil svg').outerHTML = petaKecil(); const at = $(`.ptk[data-v="${view[i]}"]`); if (at) at.classList.add('trail');
        FX.play('step'); await wait(pace); if (mine !== run) return;
      }
      landed = true; draw(); if (cfg.papan === 'd3') Papan.tiga?.lompat(i); else FX.hop($('#tok' + i + '>i') || $('#tok' + i)); await wait(calm ? 0 : 300); if (mine !== run) return; FX.land($('.pin')); await wait(calm ? 2700 : 950); if (mine !== run) return;
      busy = false; dest = -1; landed = false;
    }
    draw(); FX.show(before, S, a.t === 'card' ? '' : khas); pump();
  }
  let kisah = null; // cerita yang sedang dibacakan
  function tutur(lines, then) {
    if (lines) kisah = { lines, k: 0, then };
    const { lines: L, k, then: f } = kisah; if (k >= L.length) { kisah = null; hide(); return f(); }
    // tokoh cerita yang sudah dipakai pemain digantikan lawan yang menggantikannya di babak ini
    const tim = S.tim, orang = tim ? [S.players[0].c, S.players[2].c] : [S.players[0].c], F = lawanDi(S.stage, tim), isi = (n) => S.players[tim ? n * 2 + 1 : n + 1].c, ganti = {};
    F.forEach(([x], n) => { if (isi(n) !== x) ganti[x] = isi(n); });
    if (tim) STAGES[S.stage].foe.forEach(([x]) => { if (!F.some(([y]) => y === x) && orang.includes(x)) ganti[x] = isi(0); });
    else if (!ganti[orang[0]]) ganti[orang[0]] = ids.find((x) => x !== orang[0] && !L.some(([y]) => y === x)) || orang[0];
    const aku = L.slice(0, k).filter(([x]) => x === 'me').length, id = L[k][0] === 'me' ? orang[aku % orang.length] : ganti[L[k][0]] || L[k][0], c = CHARS[id];
    const kata = Object.keys(ganti).reduce((t, x) => t.replaceAll(CHARS[x].name, '\u0001' + x + '\u0002'), tim ? L[k][1].replace('kami bertiga', 'kami') : L[k][1]).replace(/\u0001(\w+)\u0002/g, (_, x) => CHARS[ganti[x]].name);
    show(`<div class="kis ${L[k][0] === 'me' ? 'aku' : ''} ${c.boss ? 'jh' : ''}" style="--c:${c.color}">${Tema.latar(c.boss ? 'senja' : 'lobi')}${Art.full(id)}</div><div class="bal" style="--c:${c.color}"><b>${c.name}</b><p>${kata}</p></div><div class="row"><button class="btn go" data-a="kisah">${k < L.length - 1 ? 'Lanjut' : 'Selesai'}</button><button class="btn" data-a="lewati">Lewati cerita</button></div>`);
  }
  const fasa = (z, f) => { FX.play('bad'); show(`<div class="temu akhir" style="--b:${z.c.color}">${Tema.latar('senja')}<span>Baron, fase ${f} dari 3</span><div class="art kecil">${Art.full(z.id, z.c.name)}</div><h2>${E.FASE[f - 1].t}</h2></div><p>${E.FASE[f - 1].d}</p><button class="btn go" data-a="learned">Aku siap</button>`); modal.querySelector('.box').classList.add('gelap'); };
  async function pump() {
    const mine = run; if (!S || busy) return;
    if (S.kind === 'adv' && !S.kisah && S.phase !== 'over') { S.kisah = 1; save(); return tutur(CERITA[S.stage].a, pump); }
    if (S.fase && S.phase !== 'over' && (S.faseUi || 1) !== S.fase) { S.faseUi = S.fase; save(); return fasa(bossOf(), S.fase); }
    if (S.kind === 'adv' && bossOf() && !S.temu) { S.temu = 1; save(); const z = bossOf(); FX.play('bad'); show(`<div class="temu ${z.last ? 'akhir' : ''}" style="--b:${z.c.color}">${Tema.latar('senja')}<span>${z.last ? 'Boss terakhir' : 'Boss wilayah ini'}</span><div class="art">${Art.full(z.id, z.c.name)}</div><h2>${z.c.name}</h2><b>${z.c.title}</b></div><p>${teksDi(S.stage, S.tim)}</p><div class="jahat"><p><b>${z.c.trait[0]}</b>${z.c.trait[1]}</p><p><b>${z.c.skill[0]}</b>${z.c.skill[1]}</p><p class="celah"><b>Celahnya: ${z.c.weak[0]}</b>${z.c.weak[1]}</p></div><button class="btn go" data-a="learned">Bismillah, hadapi ${z.c.name}</button>`); modal.querySelector('.box').classList.add('gelap'); return; }
    if (lesson) { const a = AKAD[lesson]; lesson = null; show(hd(a.name, '#0f6d57') + `<p>Istilah aslinya <b>${a.asli}</b>.</p><p><b>${a.arti}</b></p><p>${a.game}</p><p><b>Syarat penting:</b> ${a.syarat}</p>${dalil(a.dalil.filter((d, i) => a.dalil.findIndex((x) => x[0] === d[0]) === i && 'QH'.includes(d[0])))}<p>Kartu ini masuk ke Buku Akad, lengkap dengan keterangan ulama.</p><button class="btn go" data-a="learned">Paham</button>`); return; }
    const hs = S.players.filter((p) => !p.bot).length;
    if (hs > 1 && !S.net && human() && S.phase === 'roll' && passed !== S.turn) { passed = S.turn; const c = CHARS[E.cur(S).c]; show(`<div class="win" style="--c:${c.color}">${Tema.latar('lobi')}${Art.full(E.cur(S).c)}</div><h2>Giliran ${nomor(S.turn)}, ${c.name}</h2><p>Oper HP-nya, lalu tekan mulai.</p><button class="btn go" data-a="close">Mulai</button>`); return; }
    if (S.phase === 'over') { over(); return; }
    if (!E.cur(S).bot) { if (human() && forced()) sisip(); return; }
    if (S.net && S.net.me) return; // online: giliran komputer dijalankan HP pembuat ruang
    await wait(S.phase === 'roll' ? 550 : 750); if (mine !== run || !S || busy) return;
    if (S.net) return E.cur(S).bot && !queue.length ? doit(E.bot(S)) : undefined;
    if (!modal.hidden) { const w = setInterval(() => { if (mine !== run) clearInterval(w); else if (modal.hidden) { clearInterval(w); pump(); } }, 200); return; }
    go(E.bot(S));
  }
  function bukaGame(s) { run++; clearTimeout(timer); hide(); busy = false; dest = -1; landed = false; picking = false; lesson = null; passed = -1; S = s; if (s && !s.net) cfg.game = s; view = s ? s.players.map((p) => p.pos) : []; save(); draw(); if (s) pump(); scrollTo(0, 0); }
  function play(kind) {
    const seed = (Date.now() ^ (Math.random() * 1e9)) | 0; let o;
    if (kind === 'adv') o = cfg.dua ? { seats: E.duoSeats(stage, cfg.me, kawan()), rounds: E.BERDUA[stage].rounds } : { seats: E.stageSeats(stage, cfg.me), rounds: STAGES[stage].rounds };
    else if (kind === 'pekan') { const q = E.PEKAN[pkn], f = ids.filter((c) => c !== cfg.me); o = { seats: [{ c: cfg.me }, { c: f[pkn % 4], bot: true, lv: 1 }, { c: f[(pkn + 2) % 4], bot: true, lv: 1 }], rounds: ROUNDS[3], atur: q.atur }; }
    else if (kind === 'local') { if (pk && page === 'local') cfg.local = pk.who.slice(0, pk.n); o = { seats: cfg.local.map((c) => ({ c })), rounds: ROUNDS[cfg.local.length] }; }
    else {
      if (pk && page === 'bot') { cfg.me = pk.who[0]; cfg.foes = pk.n - 1; cfg.foeC = pk.who.slice(1, pk.n); }
      const mau = Array.from({ length: cfg.foes }, (_, k) => (cfg.foeC || [])[k] || null), f = ids.filter((c) => c !== cfg.me && !mau.includes(c));
      for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
      o = { seats: [{ c: cfg.me }, ...mau.map((c) => ({ c: c || f.pop(), bot: true, lv: cfg.lv }))], rounds: ROUNDS[cfg.foes + 1] };
    }
    const s = E.create({ ...o, seed: kind === 'pekan' ? 7919 * (pkn + 3) : seed }); s.kind = kind; if (kind === 'pekan') s.pekan = pkn; if (kind === 'adv') s.stage = stage; cfg.ms = 0; bukaGame(s);
  }
  setInterval(() => { if (S && S.phase !== 'over' && !document.hidden) cfg.ms += 1000; }, 1000);
  // --- online ---
  let queue = [], draining = false, sent = false, lastMove = 0, away = {};
  const IDLE = 60000, GONE = 4000; // pemain yang diam 60 detik digantikan bot sampai ia kembali melangkah
  function allowed(m, a) { const by = S.net.uids.indexOf(m.u); if (by === S.turn) delete away[by]; return by === 0 || (by === S.turn && a.t !== 'final'); }
  const parse = (m) => { try { const a = JSON.parse(m.a); return a && typeof a.t === 'string' ? a : null; } catch (e) { return null; } };
  async function drain() {
    if (draining) return; draining = true; const mine = run;
    while (queue.length && mine === run) { const m = queue.shift(), a = parse(m); if (a && S.phase !== 'over' && allowed(m, a)) { if (a.t === 'final') { E.act(S, a); S.last = 1; } else await go(a); } }
    if (mine === run) draining = false;
  }
  function pull(each) { const mv = Net.room.moves || {}; let m; while ((m = mv['m' + String(S.net.n).padStart(5, '0')])) { S.net.n++; each(m); } }
  function onroom() {
    const R = Net.room;
    if (S && S.net) {
      if (!R) { if (S.phase !== 'over') { note = 'Pembuat ruang menutup permainan.'; page = 'online'; cfg.room = null; Net.stop(); bukaGame(null); } return; }
      if (Object.keys(R.moves || {}).length - S.net.n > 8) S = null; // lama tertinggal: susul langsung, tanpa animasi satu per satu
      else { pull((m) => { queue.push(m); lastMove = Date.now(); }); return void drain(); }
    }
    if (R && R.state === 'play' && typeof R.seed === 'number' && typeof R.rounds === 'number') {
      const seats = seatList(), me = seats.findIndex(([, , u]) => u === Net.user); if (me < 0 || seats.length < 2) return;
      const dk = babakDuo(Net.code), D = dk >= 0;
      S = E.create({ seats: D ? E.duoSeats(dk, seats[0][1], seats[1][1]) : seats.map(([, c]) => ({ c })), rounds: Math.min(20, Math.max(4, R.rounds | 0)), seed: R.seed | 0 });
      S.net = { me: D ? me * 2 : me, n: 0, uids: D ? [seats[0][2], null, seats[1][2], null] : seats.map(([, , u]) => u), kode: Net.code }; if (D) { S.kind = 'adv'; S.stage = dk; }
      // susul langkah yang sudah lewat tanpa animasi, misalnya setelah halaman dimuat ulang
      pull((m) => { const a = parse(m); if (a && S.phase !== 'over' && allowed(m, a)) { E.act(S, a); if (a.t === 'final') S.last = 1; } });
      if (S.net.n) { S.kisah = S.temu = 1; S.faseUi = S.fase; } // melanjutkan: ceritanya sudah dibaca
      queue = []; draining = false; sent = false; away = {}; mauDuo = -1; lastMove = Date.now(); cfg.ms = 0; cfg.room = Net.code; note = ''; return bukaGame(S);
    }
    if (R && Net.jenis && !wait1 && cfg.room !== Net.code) { cfg.room = Net.code; save(); }
    if (!R && !S && page === 'online' && !wait1) { note = 'Ruang ditutup.'; Net.stop(); }
    redraw();
  }
  let netGagal = false, netMulai = false;
  const ajak = () => Net.jenis ? `Ayo main Juragan Rimba.\n1. Buka https://claude.ai/artifact/BAvQv2usxr8TbY11isngRz\n2. Pilih Main online\n3. Masukkan kode ${Net.code}` : `Ayo main Juragan Rimba. Kode ruang: ${Net.code}\n${location.origin}${location.pathname}#main-${Net.code}`.replace('Ayo main Juragan Rimba.', babakDuo(Net.code) >= 0 ? 'Ayo jadi satu tim denganku di Juragan Rimba, melawan komputer.' : 'Ayo main Juragan Rimba.');
  // Tombol berbagi milik Claude: di sana pemilik permainan memasukkan email temannya
  const AKSES = '<claude-share hidden><button class="btn" type="button">Beri teman izin membuka game</button></claude-share>';
  const ruangH = () => Net.ruang.map((x) => `<button class="rg" data-a="masukr" data-v="${x.k}" style="--c:${CHARS[x.c].color}"><i>${Art.head(x.c)}</i><span><b>Ruang ${CHARS[x.c].name}</b>${x.n} dari 4 pemain</span><em>Gabung</em></button>`).join('');
  const redraw = () => { const c = $('#code'); if (c) invite = c.value; if (!S) start(); };
  setInterval(() => { // tugas pembuat ruang: batas waktu dan pemain yang pergi
    if (!S || !S.net || S.phase === 'over' || S.net.me !== 0 || busy || sent || queue.length) return;
    if (cfg.ms > LIMIT && S.round < S.rounds && !S.last) return doit({ t: 'final' });
    if (S.turn !== 0 && Date.now() - lastMove > (E.cur(S).bot ? 2500 : away[S.turn] ? GONE : IDLE)) { const t = S.turn; doit(E.bot(S)); if (!S.players[t].bot) away[t] = 1; }
  }, 1000);
  async function net(f) { note = ''; wait1 = true; redraw(); try { await f(); } catch (e) { note = /permission/i.test(e.message) ? 'Ruang ini tidak bisa dimasuki.' : /popup-closed|cancelled-popup/.test(e.code) ? 'Login dibatalkan.' : /popup-blocked|not-supported/.test(e.code) ? 'Browser ini menahan jendela login Google. Buka tautan game langsung di Chrome, lalu coba lagi.' : e.code ? `Koneksi bermasalah, coba lagi. (${e.code})` : e.message; } wait1 = false; redraw(); }
  const NETACT = {
    login: () => net(() => Net.login()), logout: () => net(() => Net.logout()), mkroom: () => net(() => Net.create(cfg.me, mauDuo >= 0 ? kodeDuo(mauDuo) : '')),
    masukr: (v) => { invite = v; net(() => Net.join(v, cfg.me)); }, joinroom: () => { invite = $('#code').value; net(() => Net.join(invite, cfg.me)); },
    netpick: (v) => { cfg.me = v; net(() => Net.pick(v)); }, netstart: () => net(() => Net.start(babakDuo(Net.code) >= 0 ? E.BERDUA[babakDuo(Net.code)].rounds : ROUNDS[seatList().length])), netleave: () => { cfg.room = null; wait1 = true; Net.leave(); wait1 = false; note = ''; redraw(); },
    copy: async () => { try { await navigator.clipboard.writeText(ajak()); note = 'Undangan tersalin. Kirim ke temanmu.'; } catch (e) { note = 'Kirim kode ini ke temanmu: ' + Net.code; } redraw(); },
  };
  // Setelah satu babak berdua selesai, kedua HP pindah ke ruang baru tanpa mengetik kode lagi.
  function duoLanjut(naik) {
    const { kode, me } = S.net, k = S.stage, c = S.players[me].c; cfg.room = null; cfg.me = c; page = 'online'; mauDuo = -1;
    const baru = kodeLanjut(kode, Math.min(k + naik, STAGES.length - 1));
    if (me === 0) { Net.leave(); bukaGame(null); mauDuo = k + naik; return net(() => Net.create(c, baru)); }
    Net.stop(); bukaGame(null);
    return net(async () => { const pilihan = [kodeLanjut(kode, k), ...(k + 1 < STAGES.length ? [kodeLanjut(kode, k + 1)] : [])];
      note = 'Menunggu temanmu membuka babak berikutnya.'; redraw();
      for (let t = 0; t < 40 && page === 'online'; t++) { for (const x of pilihan) { try { await Net.join(x, c); note = ''; return; } catch (e) { if (!/tidak ditemukan|belum terlihat/.test(e.message)) throw e; } } await new Promise((ok) => { setTimeout(ok, 1500); }); }
      if (page === 'online') throw Error('Temanmu belum membuka babak berikutnya. Minta ia mengirim undangan baru.'); });
  }
  async function bootNet() {
    if (netMulai) return; netMulai = true; netGagal = false;
    if (!window.Net || !(await Net.init().catch(() => false))) { netGagal = true; netMulai = false; if (page === 'online') redraw(); return; }
    Net.onruang = () => { const e = $('#ruang'); if (e) e.innerHTML = ruangH(); };
    Net.onputus = (x) => { let e = $('#putus'); if (!x) return void (e && e.remove()); if (!e) { e = document.createElement('div'); e.id = 'putus'; e.setAttribute('role', 'status'); e.textContent = 'Menunggu pembuat ruang tersambung lagi'; document.body.append(e); } };
    Net.onroom = onroom; Net.onuser = redraw;
    const invited = () => { const h = /^#main-([A-Z0-9]{6})$/i.exec(location.hash); if (!h) return false; const c = $('#code'); invite = h[1].toUpperCase(); if (c) c.value = invite; if (!S) page = 'online'; history.replaceState(null, '', location.pathname); return true; };
    addEventListener('hashchange', () => { if (invited()) redraw(); });
    const h = invited();
    if (!S && !h && cfg.room && Net.user) { page = 'online'; await net(() => Net.join(cfg.room, cfg.me)); if (Net.room && !S) onroom(); if (!Net.room) { cfg.room = null; note = ''; page = 'home'; } }
    redraw();
  }
  const go2 = (p, k = -1) => { page = p; mauDuo = k; if (p === 'online' && window.FIREBASE_BERKAS) bootNet().catch(() => {}); pk = null; pkn = -1; if (p === 'adv') stage = Math.min(open9(), STAGES.length - 1); start(); scrollTo(0, 0); };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) { if (e.target === modal && S && S.phase !== 'choice' && S.phase !== 'debt' && S.phase !== 'over' && !modal.querySelector('[data-a=learned],[data-a=kisah]')) hide(); return; }
    const a = b.dataset.a, v = b.dataset.v, n = +v;
    FX.sound = cfg.snd !== false; if (a !== 'snd') FX.play('tap');
    if (a === 'snd') { cfg.snd = cfg.snd === false; FX.sound = cfg.snd; save(); FX.play('coin'); b.textContent = 'Suara ' + (cfg.snd ? 'nyala' : 'mati'); b.setAttribute('aria-pressed', cfg.snd); return; }
    const redo = () => { save(); start(); $(`[data-a="${a}"][data-v="${v}"]`)?.focus({ preventScroll: true }); };
    if (a === 'page') return go2(v);
    if (a === 'stage') { stage = n; return redo(); }
    if (a === 'me') { cfg.me = v; return redo(); }
    if (a === 'kawan') { cfg.kawan = v; return redo(); }
    if (a === 'dua') { cfg.me !== cfg.kawan || (cfg.kawan = kawan()); cfg.dua = n; stage = Math.min(open9(), STAGES.length - 1); return redo(); }
    if (a === 'duonet') return go2('online', stage);
    if (a === 'duolanjut') return duoLanjut(n);
    if (a === 'lihat') { lihat = v; return redo(); }
    if (a === 'kos') { cfg.kos[lihat] = v; pasang(); FX.play('coin'); return redo(); }
    if (a === 'hal') { cfg.hal = +v; FX.play('tap'); return redo(); }
    if (a === 'tampil') return tampilDlg();
    if (a === 'zoom') return Papan.zoom(n);
    if (a === 'peta') return petaDlg(view[S.turn]);
    if (a === 'ptp') return petaDlg(n);
    if (a === 'kesana') { hide(); return Papan.ke(n, true); }
    if (a === 'papan') { cfg.papan = v; FX.play('coin'); save(); if (modal.hidden) return redo(); draw(); return tampilDlg(); }
    if (a === 'gaya') { cfg.gaya = v; pasang(); FX.play('coin'); return redo(); }
    if (a === 'pkn') { pkn = n; return redo(); }
    if (a === 'kisah' || a === 'lewati') { if (!kisah) return; kisah.k = a === 'lewati' ? kisah.lines.length : kisah.k + 1; return tutur(); }
    if (a === 'lv') { cfg.lv = n; return redo(); }
    if (a === 'foes' || a === 'seats') { pk.n = a === 'foes' ? n + 1 : n; pk.who = pk.who.map((c, k) => (k < pk.n ? c : null)); if (pk.slot >= pk.n) pk.slot = 0; if (pk.who[pk.slot]) pk.slot = nextSlot(); pk.look = pk.who[pk.slot] || freeC(); return redo(); }
    if (a === 'slot') { pk.slot = n; pk.look = pk.who[n] || freeC(); return redo(); }
    if (a === 'look') { pk.look = v; return redo(); }
    if (a === 'take') { pk.who[pk.slot] = pk.look; FX.play('coin'); const k = nextSlot(); if (k !== pk.slot) { pk.slot = k; pk.look = freeC(); } save(); start(); return $('[data-a=take],[data-a=play]')?.focus({ preventScroll: true }); }
    if (a === 'drop') { pk.who[pk.slot] = null; return redo(); }
    if (NETACT[a]) return NETACT[a](v);
    if (a === 'play') return play(v);
    if (a === 'again') { const k = S.kind; if (k === 'pekan') pkn = S.pekan; if (k === 'adv') { stage = S.stage; cfg.dua = S.tim ? 1 : 0; if (S.tim) { cfg.me = S.players[0].c; cfg.kawan = S.players[2].c; } } return play(k); }
    if (a === 'nextstage') { const k = S.stage + 1; cfg.dua = S.tim ? 1 : 0; bukaGame(null); go2('adv'); stage = k; return start(); }
    if (a === 'resume') return bukaGame(cfg.game);
    if (S && S.net && (a === 'home' || a === 'leave')) { cfg.room = null; if (S.net.me === 0) Net.leave(); else Net.stop(); }
    if (a === 'home' || a === 'leave') { page = 'home'; return bukaGame(null); }
    if (a === 'kredit') { bukaGame(null); return go2('kredit'); }
    if (a === 'learned') { hide(); return pump(); }
    if (a === 'close') return hide();
    if (a === 'help') return help();
    if (a === 'pandu') { cfg.pnd = { ...Pandu.awal(), mati: n ? 0 : 1 }; save(); hide(); if (S) draw(); if (S && human()) forced(); return; }
    if (a === 'galat') return galatDlg();
    if (a === 'salin') { const t = $('.glt'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(() => document.execCommand('copy')).finally(() => { b.textContent = 'Tersalin'; }); return; }
    if (a === 'who') return who(n);
    if (a === 'books') return booksDlg();
    if (a === 'sk') return skDlg(n);
    if (a === 'quit') return show('<h2>Keluar dari permainan?</h2><p>' + (!S.net ? 'Permainan tersimpan dan bisa dilanjutkan dari halaman utama.' : S.net.me === 0 ? 'Kamu pembuat ruang. Kalau keluar, permainan berakhir untuk semua.' : 'Komputer akan meneruskan giliranmu.') + '</p><button class="btn" data-a="close">Lanjut main</button><button class="btn go" data-a="leave">Keluar</button>');
    if (a === 'info') { if (picking && b.classList.contains('can')) return doit({ t: 'skill', v: E.cur(S).c === 'wira' ? (n - E.cur(S).pos + LEN()) % LEN() : n }); return info(n); }
    if (!human() || busy) return;
    if (a === 'ups') return ups();
    if (a === 'bantuDlg') return bantuDlg();
    if (a === 'bantu') return doit({ t: 'bantu', v });
    if (a === 'cancel') { picking = false; return draw(); }
    if (a === 'skill') { hide(); const c = E.cur(S).c;
      if ((c === 'arga' && !E.full(S)) || c === 'wira') { picking = true; draw(); return scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
      return doit({ t: 'skill' }); }
    if (a === 'bid') return doit({ t: 'bid', v });
    if (a === 'card' || a === 'choose') return doit({ t: a, i: n });
    doit({ t: a, v: n });
  });
  document.addEventListener('keydown', (e) => { if (modal.hidden) return;
    if (e.key === 'Escape' && S && !modal.querySelector('[data-a=learned],[data-a=kisah]') && !(human() && (S.phase === 'choice' || S.phase === 'debt')) && S.phase !== 'over') hide();
    if (e.key === 'Tab') { const f = [...modal.querySelectorAll('button:not(:disabled)')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });

  // Tampilkan game dulu, tanpa menunggu apa pun. Di sebagian aplikasi HP, hot.ready tidak pernah
  // memanggil balik, dan versi lama yang menunggunya hanya menampilkan layar kosong.
  let touched = false;
  addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
  const boot = (s) => { if (s && s.cfg) { cfg = { ...cfg, ...s.cfg }; if (cfg.papan === 'iso') cfg.papan = 'd3'; if (!s.cfg.vs || !Papan.DAFTAR.some(([id]) => id === cfg.papan)) cfg.papan = 'klasik'; // versi 13: papan klasik jadi tampilan utama
    cfg.vs = 13; delete cfg.tema; delete cfg.tgh; if (!cfg.pnd || !cfg.pnd.lihat) cfg.pnd = Pandu.awal();
    pasang(); if (PAGES[s.page]) page = s.page; } if (cfg.game && cfg.game.v !== 8) cfg.game = null; bukaGame(s && s.S && s.S.v === 8 ? s.S : null); };
  let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); if (!kept) { const o = JSON.parse(localStorage.getItem('juragan-rimba-4') || localStorage.getItem('juragan-rimba-3') || localStorage.getItem('juragan-rimba-2')); if (o && o.cfg) kept = { cfg: { stars: o.cfg.stars || [], akad: o.cfg.akad || [], me: o.cfg.me || 'arga' } }; } } catch (e) { /* tidak ada simpanan */ }
  try { boot(kept); } catch (e) { S = null; page = 'home'; cfg.game = null; start(); } // simpanan lama yang rusak
  try {
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => ({ S: S && S.net ? null : S, cfg, page }));
    hot?.ready?.((d) => { if (d && d.cfg && !touched) boot(d); });
  } catch (e) { /* bukan di dalam Claude */ }
  const undangan = () => /^#main-/i.test(location.hash);
  if (!window.FIREBASE_BERKAS || undangan() || cfg.room || page === 'online') bootNet().catch(() => {}); else addEventListener('hashchange', () => { if (undangan()) bootNet().catch(() => {}); });
}
