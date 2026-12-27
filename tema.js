// Gambar halaman: bangunan, tokoh, dan pemandangan dipotret dari model Kampung Nusantara (3d/foto.js) dan disimpan di gbr/.
// Pembungkus <svg> tetap sama supaya semua ukuran di CSS berlaku. Kalau gambarnya gagal dimuat, gambar garis yang lama tampil sebagai pengganti.
(function () {
  const V = 2, DATA = window.GBR_DATA || null; // naikkan V saat gambar di gbr/ berubah
  const alamat = (n) => (DATA ? DATA[n] || '' : `gbr/${n}.webp?v=${V}`), P0 = window.Place, F0 = Art.full, H0 = Art.head, ganti = new Map();
  const isi = (s) => s.slice(s.indexOf('>') + 1, -6), GAYA = ['bambu', 'marmer', 'lampu'], KOS = ['kebun', 'batik', 'emas', 'jelajah'];
  const gbr = (n, x, y, w, h, lama) => { if (!ganti.has(n)) ganti.set(n, lama); return `<image href="${alamat(n)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" data-g="${n}"/>`; };
  // gambar yang tidak termuat diganti di tempat
  addEventListener('error', (e) => { const t = e.target; if (!t || !t.dataset) return; if (t.classList.contains('ltr')) t.remove(); else if (t.dataset.g && ganti.has(t.dataset.g)) t.parentNode.innerHTML = ganti.get(t.dataset.g)(); }, true);
  const nama = (id, g) => { const k = g || window.Place.gaya; return `r-${id}${GAYA.includes(k) && Engine.SHOPS[id] ? '-' + k : ''}`; };
  window.Place = (id, cls = '', g) => `<svg class="plc ${cls}" viewBox="0 -4 120 102" aria-hidden="true">${gbr(nama(id, g), 0, -4, 120, 102, () => isi(P0(id, cls, g)))}</svg>`;
  Object.defineProperty(Place, 'gaya', { get: () => P0.gaya, set: (v) => { P0.gaya = v; } });
  Art.full = (id, alt = '', kos) => { const k = kos || (Art.kos || {})[id]; return `<svg class="full" viewBox="-6 -14 212 306" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}>${gbr(`o-${id}${KOS.includes(k) ? '-' + k : ''}`, -6, -14, 212, 306, () => isi(F0(id, alt, kos)))}</svg>`; };
  Art.head = (id) => `<svg class="head" viewBox="0 0 200 176" aria-hidden="true">${gbr('k-' + id, 0, 0, 200, 176, () => `<svg viewBox="10 -12 180 158" width="200" height="176">${isi(H0(id))}</svg>`)}</svg>`;
  const siap = Promise.resolve();
  window.Tema = {
    alamat, siap: () => siap,
    latar: (n) => `<img class="ltr" src="${alamat('a-' + n)}" alt="" decoding="async">`,
    gambar: (n) => `<img class="cth" src="${alamat(n)}" width="300" height="200" alt="" decoding="async">`,
    // bangunan untuk Kota Tumbuh dan Pulau Menu
    iso: (id, g) => `<svg class="plc" viewBox="0 0 130 152" aria-hidden="true">${gbr(g || nama(id), 2, 24, 126, 107, () => `<svg viewBox="0 -4 120 102" x="2" y="24" width="126" height="107">${isi(P0(id))}</svg>`)}</svg>`,
  };
})();
