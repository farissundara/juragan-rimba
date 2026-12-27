// Olah gambar: tiap bangunan SVG diolah sekali menjadi gambar bersisi samping dengan garis tepi yang
// sama tebal, lalu disimpan. Pembungkus <svg> tetap sama supaya semua ukuran di CSS tetap berlaku.
(function () {
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); return [c, x]; };
  // Dimensi: gambar ditumpuk ke arah (dx, dy) supaya punya sisi samping, lalu diberi satu garis tepi yang tebalnya sama.
  const TINTA = '#241030';
  const siluet = (c, warna, op) => { const [q, x] = kanvas(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = op || 'source-in'; x.fillStyle = warna; x.fillRect(0, 0, c.width, c.height); return q; };
  const garis = (c, g) => { const s = siluet(c, TINTA), [q, x] = kanvas(c.width, c.height); for (let i = 0; i < 20; i++) x.drawImage(s, Math.cos(i * .3142) * g, Math.sin(i * .3142) * g); x.drawImage(c, 0, 0); return q; };
  const tebal = (c, dx, dy) => { const [q, x] = kanvas(c.width, c.height), t = siluet(c, 'rgba(36,16,48,.42)', 'source-atop'), n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))); for (let i = n; i > 0; i--) x.drawImage(t, dx * i / n, dy * i / n); x.drawImage(c, 0, 0); return q; };
  const datar = (im, w, h) => { const [c, x] = kanvas(w, h); x.drawImage(im, 0, 0, w, h); return c; };
  const timbul = (im, w, h) => { const [c, x] = kanvas(w, h), s = .9; x.drawImage(im, w * .02, h * .085, w * s, h * s); return garis(tebal(c, w * .06, -h * .045), w * .0125); };
  // sudut isometrik: sisi depan dimiringkan, lalu ditebalkan ke kanan atas. Hasil 260x304 untuk viewBox 130x152.
  const miring = (c, polos) => { const z = 3, [q, x] = kanvas(130 * z, 152 * z); x.setTransform(z * .68, z * .34, 0, z * .86, 9 * z, 24 * z); x.drawImage(c, 0, 0, 120, 102); const t = tebal(q, 30 * z, -15 * z); return polos ? garis(t, .7 * z) : t; };
  // beri giliran ke sentuhan dan animasi di antara dua gambar, supaya HP murah tidak tersendat
  const jeda = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 120 }) : setTimeout(ok, 8)));
  const simpan = new Map(), tunggu = new Map(); let no = 0, antre = Promise.resolve();
  const gambar = (isi, vb, iso) => new Promise((ok) => {
    const [, , w, h] = vb, W = 420, H = Math.round(W * h / w), im = new Image(); im.width = W; im.height = H;
    im.onload = () => { try { ok((iso ? miring(datar(im, W, H), true) : timbul(im, W, H)).toDataURL('image/png')); } catch (e) { ok(null); } }; im.onerror = () => ok(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb.join(' ')}">${isi}</svg>`); });
  // Kalau versi olahannya belum jadi, sementara() tampil dulu lalu diganti di tempat.
  function olah(k, buka, isi, vb, iso, sementara) {
    const ada = simpan.get(k); if (ada) return buka + '>' + ada + '</svg>'; if (ada === null) return buka + '>' + sementara + '</svg>';
    let id = tunggu.get(k); if (!id) { id = 'q' + no++; tunggu.set(k, id); antre = antre.then(jeda).then(() => gambar(isi, vb, iso)).then((url) => { tunggu.delete(k); const [x, y, w, h] = iso ? [0, 0, 130, 152] : vb, r = url && `<image href="${url}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; simpan.set(k, r || null); if (r) document.querySelectorAll(`[data-q="${id}"]`).forEach((e) => { e.innerHTML = r; e.removeAttribute('data-q'); }); }); }
    return buka + ` data-q="${id}">` + sementara + '</svg>';
  }
  const P0 = window.Place, pecah = (s) => { const a = s.indexOf('>') + 1; return [s.slice(0, a - 1), s.slice(a, -6)]; };
  window.Place = (...a) => { const [buka, isi] = pecah(P0(...a)), vb = /viewBox="([^"]+)"/.exec(buka)[1].split(' ').map(Number); return olah('t' + vb + isi, buka, isi, vb, false, isi); };
  Object.defineProperty(Place, 'gaya', { get: () => P0.gaya, set: (v) => { P0.gaya = v; } });
  // bangunan isometrik; sambil menunggu, sisi depannya tampil dulu
  const iso = (id) => { const isi = pecah(P0(id))[1]; return olah('i' + isi, '<svg class="plc" viewBox="0 0 130 152" aria-hidden="true"', isi, [0, -4, 120, 102], true, `<g transform="matrix(.68 .34 0 .86 9 27)">${isi}</g>`); };
  window.Tema = { iso, siap: () => antre };
})();
