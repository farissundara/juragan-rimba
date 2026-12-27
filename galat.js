// Catatan galat. Yang dicatat hanya keterangan teknis: pesan galat, letak di kode, versi game, jenis browser, dan ukuran layar.
// Tidak ada nama, email, akun, kode ruang, lokasi, atau isi permainan. Server hanya menyimpan 400 slot yang saling menimpa, jadi tidak menumpuk.
(function () {
  const LACI = 'rimba-galat', dikirim = new Set(), daftar = [];
  const rilis = () => document.querySelector('meta[name=rilis]')?.content || '';
  const alat = () => { const u = navigator.userAgent, a = (r) => (r.exec(u) || [])[1];
    const os = /iPhone|iPad/.test(u) ? 'iOS ' + (a(/OS (\d+)/) || '') : /Android/.test(u) ? 'Android ' + (a(/Android (\d+)/) || '') : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'lain';
    const br = [['CriOS', 'Chrome'], ['EdgA?', 'Edge'], ['SamsungBrowser', 'Samsung'], ['Firefox', 'Firefox'], ['Chrome', 'Chrome'], ['Version', 'Safari']].find(([k]) => new RegExp(k + '/').test(u));
    return (os + ', ' + (br ? br[1] + ' ' + (a(new RegExp(br[0] + '/(\\d+)')) || '') : 'lain')).slice(0, 40); };
  // buang apa pun yang mungkin pribadi: email, tautan, angka panjang, kode enam huruf
  const bersih = (t) => String(t).replace(/\S+@\S+/g, '(email)').replace(/https?:\/\/\S*\/([\w.-]+\.js)?\S*/g, '$1').replace(/\d{7,}/g, '#').replace(/\b(?=[A-Z0-9]*\d)[A-Z0-9]{6}\b/g, '(kode)').slice(0, 180);
  const acak = (t) => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function catat(pesan, letak, di) {
    const g = { v: rilis().slice(0, 12) || 'lokal', m: bersih(pesan), s: bersih(letak || '').slice(0, 80), a: alat(), l: innerWidth + 'x' + innerHeight, d: String(di || window.Galat.di()).slice(0, 40) }, k = g.v + g.m + g.s;
    if (dikirim.has(k) || dikirim.size > 4) return; dikirim.add(k); daftar.push(g);
    try { localStorage.setItem(LACI, JSON.stringify([...JSON.parse(localStorage.getItem(LACI) || '[]'), { ...g, w: new Date().toISOString().slice(0, 16) }].slice(-10))); } catch (e) { /* tanpa simpanan */ }
    const F = window.FIREBASE_CONFIG, uji = /^(localhost|127\.|192\.168\.)/.test(location.hostname), ke = uji ? window.GALAT_UJI : F && F.databaseURL; if (!ke || !rilis() || !window.fetch) return;
    fetch(`${ke}/galat/s${String(acak(k) % 400).padStart(3, '0')}.json${uji ? '?ns=demo-juragan-default-rtdb' : ''}`, { method: 'PUT', body: JSON.stringify({ ...g, w: { '.sv': 'timestamp' } }), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {});
  }
  window.Galat = { catat, di: () => '', bersih, semua: () => { try { return JSON.parse(localStorage.getItem(LACI) || '[]'); } catch (e) { return daftar; } } };
  const kode = (f) => (/([\w.-]+\.js)/.exec(f || '') || [])[1];
  addEventListener('error', (e) => { if (e.message && (kode(e.filename) || !e.filename)) catat(e.message, `${kode(e.filename) || ''}:${e.lineno}:${e.colno}`); });
  addEventListener('unhandledrejection', (e) => { const r = e.reason || {}; if (/network|offline|abort|popup/i.test(r.code || r.name || '')) return; catat('janji: ' + (r.message || r), (/([\w.-]+\.js)\S*?(:\d+:\d+)/.exec(r.stack || '') || []).slice(1).join('')); });
})();
