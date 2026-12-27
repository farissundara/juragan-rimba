// Main online lewat undangan di dalam Claude, tanpa server sendiri.
// Hanya orang yang diundang ke halaman ini dan sedang membukanya yang saling terhubung.
// Isi Net sama dengan versi Firebase (net.js), jadi ui.js tidak perlu tahu bedanya.
// Pembuat ruang memegang catatan langkah. Tiap HP terus menyiarkan keadaannya ("presence"):
// pembuat ruang menyiarkan kursi dan potongan catatan, pemain menyiarkan sudah sampai langkah
// berapa dan langkah yang ia minta. Yang ketinggalan disusulkan, jadi pesan hilang tidak merusak.
(function () {
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', IDS = ['arga', 'bimo', 'wira', 'raras', 'gora'], KEY = 'juragan-rimba-ruang';
  const HILANG = 5 * 60000, TUNGGU = 20000, LOBI = 90000, MUAT = 2400;
  const acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => ABC[x % 32]).join('');
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const tulis = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* tanpa simpanan pun jalan */ } };
  const str = (x, n) => typeof x === 'string' && x.length > 0 && x.length <= n;
  const jeda = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const nama = (n) => 'm' + String(n).padStart(5, '0');
  const kode = (c) => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '');

  window.Undang = async function (Net) {
    const lobi = window.claude && window.claude.use ? await window.claude.use('room') : null;
    if (!lobi) return false;
    let id = baca(KEY + '-id'); if (!str(id, 12)) { id = acak(10); tulis(KEY + '-id', id); }
    let K = null, tuan = null, log = [], r = null, minta = null, off = [], detak = 0, terakhir = '', hilang = 0, kirimLalu = '', pk = 0, mau = 'arga', putus = false, tidur = 0, tt = 0;
    const host = () => !!r && r.h === id;
    const kawan = () => K ? K.peers().filter((p) => !p.sameTab && p.kind === 'viewer' && p.presence) : [];
    const cariTuan = () => kawan().find((p) => p.presence.r && (tuan ? p.presence.u === tuan : p.presence.r.h === p.presence.u));
    const punya = (u) => (r && r.as[u]) || u;
    const simpan = () => { if (host()) tulis(KEY, { code: Net.code, r, log, t: Date.now() }); };

    function sebar() { // siaran milik HP ini; hanya dikirim kalau berubah
      if (!K) return;
      const isi = { u: id, n: log.length, c: mau, pk, q: minta, tt };
      if (host()) {
        // ikutkan yang tertinggal dan masih aktif; yang sedang tidur tidak menahan pemain lain
        const lag = kawan().filter((p) => Number.isInteger(p.presence.n) && p.presence.n >= 0 && p.presence.n < log.length && Date.now() - p.updatedAt < 6000).map((p) => p.presence.n);
        const dari = Math.max(0, Math.min(log.length - 8, ...lag)), w = []; let b = 0;
        for (let i = dari; i < log.length && b < MUAT; i++) { w.push(log[i]); b += log[i].length + 6; }
        isi.r = { ...r, w: [dari, log.length, ...w] };
      }
      const s = JSON.stringify(isi); if (s === kirimLalu) return; kirimLalu = s; K.presence(isi).catch(() => { kirimLalu = ''; });
    }
    function buka() { // umumkan ruang yang masih menunggu ke semua yang membuka halaman
      const s = host() && r.st === 'lobby' ? { k: Net.code, c: r.s[0][1], n: r.s.length } : null;
      lobi.presence({ ruang: s }).catch(() => {});
    }
    function susun() { // bentuk yang sama dengan ruang di Firebase
      if (!r) return null;
      const seats = {}, moves = {}; r.s.forEach(([u, c], i) => { seats['s' + i] = { u, c }; });
      log.forEach((x, i) => { moves[nama(i)] = { u: (r.s[+x[0]] || [])[0], a: x.slice(1) }; });
      return { host: r.h, state: r.st, seed: r.sd, rounds: r.rd, seats, moves };
    }
    function kabari() { if (tidur) return; const s = JSON.stringify([r, log.length]); if (s === terakhir) return; terakhir = s; Net.room = susun(); if (Net.onroom) Net.onroom(); }
    function tambah(i, a) { log.push(i + a); }

    function urusTuan() {
      const ada = kawan(), kini = Date.now();
      if (r.st === 'lobby') {
        for (const p of ada) {
          const { u, c, pk: k, bye } = p.presence; if (!str(u, 12) || u === id) continue;
          const i = r.s.findIndex((s) => s[0] === u), dipakai = r.s.map((s) => s[1]);
          if (bye) { if (i > 0) { r.s.splice(i, 1); delete lihat[u]; } continue; }
          if (i < 0) { if (r.s.length < (Net.code[0] === '2' ? 2 : 4)) { r.s.push([u, IDS.includes(c) && !dipakai.includes(c) ? c : IDS.find((x) => !dipakai.includes(x))]); lihat[u] = { t: kini, pk: k }; } } else {
            const l = lihat[u] || (lihat[u] = { pk: k }); l.t = kini;
            if (k !== l.pk) { l.pk = k; if (IDS.includes(c) && !dipakai.includes(c)) r.s[i][1] = c; }
          }
        }
        r.s = r.s.filter(([u]) => { if (u === id) return true; const l = lihat[u] || (lihat[u] = { t: kini }); return kini - l.t < LOBI; });
      } else {
        for (const p of ada) {
          const { u, q } = p.presence; if (!str(u, 12)) continue;
          let i = r.s.findIndex((s) => s[0] === punya(u));
          if (i < 0) { // HP yang kehilangan simpanan boleh kembali ke kursi yang sedang kosong
            const hadir = ada.map((x) => punya(x.presence.u)); i = r.s.findIndex(([v]) => v !== id && !hadir.includes(v)); if (i < 0) continue; r.as[u] = r.s[i][0];
          }
          if (Array.isArray(q) && q[0] === log.length && str(q[1], 60)) tambah(i, q[1]);
        }
      }
      if (r.st === 'lobby') Net.hadir = r.s.map(([u]) => u === id || ada.some((p) => p.presence.u === u));
      simpan();
    }
    const lihat = {};
    function urusTamu() {
      const t = cariTuan(), kini = Date.now();
      if (!t) { if (r && !hilang) hilang = kini; if (r && kini - hilang > 4000 && !putus) { putus = true; if (Net.onputus) Net.onputus(true); } if (hilang && kini - hilang > HILANG) tutup(); return; }
      hilang = 0; if (putus) { putus = false; if (Net.onputus) Net.onputus(false); }
      const R = t.presence.r; if (R.x) return tutup();
      if (!Array.isArray(R.s) || !Array.isArray(R.w) || !['lobby', 'play'].includes(R.st)) return;
      tuan = t.presence.u;
      const s = R.s.filter((x) => Array.isArray(x) && str(x[0], 12) && IDS.includes(x[1])).slice(0, 4).map((x) => [x[0], x[1]]);
      r = { h: tuan, st: R.st, sd: R.sd, rd: R.rd, s, as: R.as && typeof R.as === 'object' ? { ...R.as } : {} };
      const dari = R.w[0];
      if (Number.isInteger(dari) && dari <= log.length) for (const x of R.w.slice(2 + log.length - dari)) { if (typeof x === 'string' && /^[0-3]/.test(x) && x.length <= 62) log.push(x); }
      tidur = Number.isInteger(R.w[1]) && R.w[1] > log.length ? 1 : 0; // belum lengkap: minta disusulkan
      if (minta && log.length > minta[0]) minta = null;
      Net.user = punya(id);
    }
    function putar() { if (!K) return; if (host()) urusTuan(); else urusTamu(); if (!K) return; sebar(); if (r) kabari(); if (host()) buka1(); }
    let bukaLalu = ''; const buka1 = () => { const s = JSON.stringify([r.st, r.s.length, r.s[0]]); if (s !== bukaLalu) { bukaLalu = s; buka(); } };
    function tutup() { Net.stop(); if (Net.onroom) Net.onroom(); }

    async function masuk(code) {
      Net.stop(); const k = await lobi.join('jr-' + code.toLowerCase());
      K = k; Net.code = code; kirimLalu = ''; terakhir = ''; hilang = 0;
      off.push(k.onPeers(() => putar(), () => { if (K === k) tutup(); }));
      detak = setInterval(() => { if (tidur) tt++; putar(); }, 1000);
    }
    const siar = () => { const l = lobi.peers().filter((p) => !p.sameTab && p.presence && p.presence.ruang).map((p) => p.presence.ruang)
      .filter((x) => x && /^[A-Z0-9]{6}$/.test(x.k) && IDS.includes(x.c) && Number.isInteger(x.n) && x.n > 0 && x.n < 4); const s = JSON.stringify(l); if (s !== JSON.stringify(Net.ruang)) { Net.ruang = l; if (Net.onruang) Net.onruang(); } };

    Object.assign(Net, {
      jenis: 'undang', user: id, ruang: [], hadir: [],
      login: async () => {}, logout: async () => {},
      async create(c, awal = '') {
        let kd; do kd = awal + acak(6 - awal.length); while (!awal && kd[0] === '2');
        await masuk(kd); log = []; mau = c;
        r = { h: id, st: 'lobby', sd: null, rd: null, s: [[id, c]], as: {} }; putar();
      },
      async join(code, wish) {
        code = kode(code); if (code.length !== 6) throw Error('Kode undangan berisi 6 huruf dan angka.');
        const s = baca(KEY);
        await masuk(code); mau = wish; pk = 0;
        if (s && s.code === code && s.r && s.r.h === id && Date.now() - s.t < 3 * 36e5) { r = s.r; log = s.log; return putar(); }
        for (let t = Date.now(); ;) {
          putar(); if (!K) throw Error('Ruang sudah ditutup.');
          if (r && !tidur && r.s.some(([u]) => u === punya(id))) return undefined;
          const lewat = Date.now() - t;
          if (r && !tidur && lewat > 4000) { const st = r.st; Net.stop(); throw Error(st === 'play' ? 'Permainan di ruang ini sudah dimulai.' : 'Ruang sudah penuh.'); }
          if (lewat > TUNGGU) { Net.stop(); throw Error('Ruang belum terlihat. Periksa kodenya, dan minta pembuat ruang tetap membuka halaman permainan.'); }
          await jeda(200);
        }
      },
      seat: () => Object.keys((Net.room && Net.room.seats) || {}).find((k) => Net.room.seats[k].u === Net.user),
      host,
      async pick(c) { mau = c; if (host()) { if (!r.s.some((s) => s[1] === c)) r.s[0][1] = c; } else pk++; putar(); },
      async start(rounds) { r.st = 'play'; r.rd = rounds; r.sd = crypto.getRandomValues(new Int32Array(1))[0]; putar(); },
      async send(n, a) {
        const s = JSON.stringify(a);
        if (host()) { if (n === log.length) tambah(0, s); setTimeout(putar, 0); return; }
        minta = [n, s]; putar();
        for (let t = Date.now(); minta && K && Date.now() - t < 8000;) await jeda(60);
        minta = null;
      },
      async leave() {
        const k = K; if (!k) return;
        const pesan = host() ? { r: { ...r, x: 1, w: [0, 0] } } : { bye: 1, q: null }; if (host()) tulis(KEY, null);
        Net.stop(k); try { await k.presence(pesan); await jeda(700); } catch (e) { /* sudah terputus */ } k.leave().catch(() => {});
      },
      stop(simpanK) {
        off.forEach((f) => f()); off = []; clearInterval(detak);
        if (K && K !== simpanK) K.leave().catch(() => {});
        if (host()) lobi.presence({ ruang: null }).catch(() => {});
        K = null; tuan = null; r = null; log = []; minta = null; bukaLalu = ''; hilang = 0; putus = false; Net.user = id; Net.code = null; Net.room = null; Net.hadir = [];
        if (Net.onputus) Net.onputus(false);
      },
    });
    Net.ready = true;
    lobi.onPeers(siar, () => { Net.stop(); Net.ready = false; if (Net.onuser) Net.onuser(); });
    // HP yang baru dibuka lagi segera menyusul
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { tt++; putar(); } });
    return true;
  };
})();
