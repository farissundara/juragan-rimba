// Main online lewat Firebase Realtime Database.
// Yang dikirim hanya daftar langkah. Tiap HP menjalankan engine.js dengan benih yang sama,
// jadi semua layar selalu berisi permainan yang sama dan langkah tidak sah diabaikan.
// Data yang disimpan: uid, karakter, dan langkah. Tanpa nama, foto, atau obrolan.
(function () {
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let db = null, auth = null, off = [];
  // Berkas Firebase (sekitar 100 KB) baru diambil saat main online dibuka, supaya halaman utama cepat tampil.
  const ambil = (u) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(Error('gagal memuat')); document.head.append(s); });
  const Net = {
    ready: false, user: null, code: null, room: null, onroom: null, onuser: null,
    async init() {
      if (!window.firebase && window.FIREBASE_BERKAS) for (const u of window.FIREBASE_BERKAS) await ambil(u);
      if (!window.firebase) return window.Undang ? window.Undang(Net) : false;
      const local = ['localhost', '127.0.0.1'].includes(location.hostname);
      // Di situs yang tayang, setelan dibaca dari firebase-config.js. Isinya memang publik; yang menjaga data adalah aturan database.
      let cfg = local ? null : window.FIREBASE_CONFIG;
      if (!cfg) { try { const r = await fetch('/__/firebase/init.json'); if (!r.ok) return false; cfg = await r.json(); } catch (e) { return false; } }
      if (!cfg.databaseURL && !local) return false;
      if (local) cfg = { ...cfg, apiKey: cfg.apiKey || 'demo', databaseURL: `http://127.0.0.1:9000?ns=${cfg.projectId}-default-rtdb` };
      firebase.initializeApp(cfg); auth = firebase.auth(); db = firebase.database();
      if (local) { auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 9000); }
      Net.ready = true;
      await new Promise((done) => auth.onAuthStateChanged((u) => { Net.user = u ? u.uid : null; done(); if (Net.onuser) Net.onuser(); }));
      return true;
    },
    login: () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),
    logout: () => { Net.stop(); return auth.signOut(); },
    ref: (p = '') => db.ref('rooms/' + Net.code + p),
    // awal: awalan kode untuk ruang berdua ('2' lalu huruf babaknya). Ruang biasa tidak pernah berawalan 2.
    async create(c, awal = '') {
      for (let n = 0; n < 5; n++) {
        let code; do code = awal + Array.from(crypto.getRandomValues(new Uint8Array(6 - awal.length)), (x) => ABC[x % 32]).join(''); while (!awal && code[0] === '2');
        try { await db.ref('rooms/' + code).set({ host: Net.user, at: firebase.database.ServerValue.TIMESTAMP, state: 'lobby', seats: { s0: { u: Net.user, c } } }); return Net.watch(code); } catch (e) { if (n === 4) throw e; }
      }
    },
    async join(code, wish) {
      code = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) throw Error('Kode undangan berisi 6 huruf dan angka.');
      const r = (await db.ref('rooms/' + code).get()).val();
      if (!r) throw Error('Ruang tidak ditemukan. Periksa lagi kodenya.');
      const seats = r.seats || {};
      if (!Object.values(seats).some((s) => s.u === Net.user)) {
        if (r.state !== 'lobby') throw Error('Permainan di ruang ini sudah dimulai.');
        const k = (code[0] === '2' ? ['s1'] : ['s1', 's2', 's3']).find((x) => !seats[x]); if (!k) throw Error('Ruang sudah penuh.');
        const used = Object.values(seats).map((s) => s.c);
        await db.ref(`rooms/${code}/seats/${k}`).set({ u: Net.user, c: used.includes(wish) ? ['arga', 'bimo', 'wira', 'raras', 'gora'].find((x) => !used.includes(x)) : wish });
      }
      return Net.watch(code);
    },
    async watch(code) {
      Net.stop(); Net.code = code;
      const h = Net.ref(); const f = h.on('value', (s) => { Net.room = s.val(); if (Net.onroom) Net.onroom(); }, () => { Net.room = null; if (Net.onroom) Net.onroom(); });
      off.push(() => h.off('value', f)); await h.once('value');
    },
    seat: () => Object.keys((Net.room && Net.room.seats) || {}).find((k) => Net.room.seats[k].u === Net.user),
    host: () => !!Net.room && Net.room.host === Net.user,
    pick: (c) => Net.ref(`/seats/${Net.seat()}/c`).set(c),
    start: (rounds) => Net.ref().update({ state: 'play', rounds, seed: crypto.getRandomValues(new Int32Array(1))[0] }),
    send: (n, a) => Net.ref('/moves/m' + String(n).padStart(5, '0'))
      // applyLocally=false: langkah baru terlihat setelah diterima server. Kalau dua HP mengirim
      // nomor yang sama, hanya satu yang menang dan tidak ada layar yang sempat menjalankan yang kalah.
      .transaction((v) => (v === null ? { u: Net.user, a: JSON.stringify(a) } : undefined), undefined, false),
    async leave() {
      const k = Net.seat(), r = Net.room; const p = !r ? null : Net.host() ? Net.ref().remove() : r.state === 'lobby' && k ? Net.ref('/seats/' + k).remove() : null;
      Net.stop(); try { await p; } catch (e) { /* ruang sudah hilang */ }
    },
    stop() { off.forEach((f) => f()); off = []; Net.code = null; Net.room = null; },
  };
  window.Net = Net;
})();
