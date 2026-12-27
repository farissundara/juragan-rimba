// Bentuk papan. Aturan permainan sama persis; yang berbeda hanya cara petaknya disusun dan dilihat.
// Kamera punya satu angka besar tampilan (z): 1 = dekat, pas() = seluruh papan terlihat.
(function () {
  const DAFTAR = [
    ['klasik', 'Papan Klasik', 'Bisa dibesarkan dan dikecilkan.'],
    ['iso', 'Pulau Hijau', 'Kota kecil di tengah laut, dilihat dari sudut atas.'],
    ['penuh', 'Papan Penuh', 'Semua petak langsung terlihat.'],
  ];
  const IW = 76, CW = 98, CH = 98, MAKS = 1.9; // jarak petak: isometrik, lalu lebar dan tinggi petak klasik
  let v = '', n = 34, B = null, cam = 0, last = null, z = 1, geser = [0, 0], xy = null;
  const f1 = (x) => Math.round(x * 10) / 10, jepit = (x, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, x)));
  const at = (i) => { const [c, r] = xy(i); return v === 'iso' ? [(c - r) * IW, (c + r) * IW / 2] : [(c + .5) * CW, (r + .5) * CH]; };
  const taruh = (i, dx = 0, dy = 0, lapis = 0) => { const [x, y] = at(i); return `left:${f1(x + dx)}px;top:${f1(y + dy)}px;z-index:${v === 'iso' ? Math.round(y / 10) * 10 + lapis : lapis}`; };
  // letak bidak: beberapa pemain di petak yang sama berjajar
  const bidak = (pos, k, m) => { const d = (k - (m - 1) / 2) * 22; return v === 'iso' ? taruh(pos, d - 54, d * .35 + 25, 9 + k) : taruh(pos, d, -9, 10 + k); };
  const ukur = () => { const e = document.getElementById('adegan'); return e ? [e.clientWidth, e.clientHeight] : [344, 390]; };
  const batas = () => { if (v === 'klasik') return [-16, -16, B.cols * CW + 16, B.rows * CH + 16]; let a = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) { const [x, y] = at(i); a = [Math.min(a[0], x - 62), Math.min(a[1], y - 96), Math.max(a[2], x + 62), Math.max(a[3], y + 50)]; } return a; };
  const ATAS = 66, dekat = (W) => (W > 560 ? 1.2 : v === 'iso' ? .84 : .88);
  // Papan klasik saat terlihat utuh: label dan tombol ditaruh di luar papan, di sisi kiri dan kanan
  // kalau cukup lebar, atau di atas dan bawahnya kalau layarnya tinggi. Dipilih yang papannya paling besar.
  const muat = () => { const [W, H] = ukur(), b = batas(), bw = b[2] - b[0], bh = b[3] - b[1]; if (v !== 'klasik') return { s: Math.min((W - 10) / bw, (H - ATAS - 10) / bh), a: ATAS, c: 0, cara: '' };
    const sisi = Math.min((W - 156) / bw, (H - 72) / bh), tumpuk = Math.min((W - 10) / bw, (H - 150) / bh); return sisi >= tumpuk ? { s: sisi, a: 62, c: 0, cara: 'sisi' } : { s: tumpuk, a: 90, c: 54, cara: 'tumpuk' }; };
  const pas = () => muat().s / dekat(ukur()[0]), utuh = () => v === 'klasik' && z <= pas() * 1.02;
  // titik dunia yang ada di tengah layar; makin jauh kameranya, makin ke tengah papan
  function pusat() {
    const [W, H] = ukur(), b = batas(), k = pas(), s = dekat(W) * z, [x, y] = at(((cam % n) + n) % n), t = z < 1 ? Math.min(1, (1 - z) / Math.max(.01, 1 - k)) ** 3 : 0, mt = muat(), at0 = ATAS + (mt.a - ATAS) * t, cy = at0 + (H - at0 - mt.c * t) / 2;
    const px = x + ((b[0] + b[2]) / 2 - x) * t, py = y - (v === 'iso' ? 20 : 0) + ((b[1] + b[3]) / 2 - y) * t, m = v === 'iso' ? 120 : 14, bw = v === 'iso' ? 120 : 14 + 48 * (1 - t); // ruang di bawah papan supaya petak tidak tertutup peta kecil
    return { W, s, cy, x: jepit(px - geser[0] / s, b[0] - m + W / 2 / s, b[2] + m - W / 2 / s), y: jepit(py - geser[1] / s, b[1] - m - (v === 'iso' ? 0 : 84 * (1 - t)) + (cy - at0) / s, b[3] + bw - (H - mt.c * t - cy) / s), px, py };
  }
  const ubah = () => { const q = pusat(); return `translate(${f1(q.W / 2)}px,${f1(q.cy)}px) scale(${q.s.toFixed(3)}) translate(${f1(-q.x)}px,${f1(-q.y)}px)`; };
  const pohon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="2" rx="16" ry="5" fill="#0003"/><g><path d="M-4 0h8v-18h-8z" fill="#a98668"/><circle cy="-32" r="17" fill="#4db56a"/></g><path d="M5-48a17 17 0 0 1 0 32q9-16 0-32z" fill="#3c9c59"/><circle cx="-6" cy="-38" r="4" fill="#8fdca2"/></g>`;
  const gmb = (x, y, w, h, isi, cls = '') => `<svg class="deko ${cls}" style="left:${f1(x)}px;top:${f1(y)}px;width:${f1(w)}px;height:${f1(h)}px" viewBox="0 0 ${f1(w)} ${f1(h)}" aria-hidden="true">${isi}</svg>`;
  // gambar tanah di bawah petak
  function tanah(jenis, k) {
    if (v === 'iso') { const c = B.cols - 1, r = B.rows - 1, P = (u, w) => [(u - w) * IW + 900, (u + w) * IW / 2 + 200], pl = (q, d = 0) => 'M' + q.map(([u, w]) => { const [x, y] = P(u, w); return f1(x) + ' ' + f1(y + d); }).join('L') + 'Z', K = (m) => [[-m, -m], [c + m, -m], [c + m, r + m], [-m, r + m]], D = (m) => [[m, m], [c - m, m], [c - m, r - m], [m, r - m]];
      const hutan = []; for (let u = 1.3; u < c - .6; u += .95) for (let w = 1.4; w < r - .7; w += 1.15) { const sel = (Math.round(u * 7) + Math.round(w * 5)) % 4; if (sel === 1 || sel === 2) { const [x, y] = P(u, w); hutan.push([y, pohon(f1(x), f1(y), .8 + sel * .12)]); } }
      const [lx, ly] = P(c / 2, r / 2);
      return gmb(-900, -200, 1800, 1300, `<path d="${pl(K(1.25), 34)}" fill="#ffffff" opacity=".55"/><path d="${pl(K(.95), 40)}" fill="#c39a66"/><path d="${pl(K(.95), 24)}" fill="#dcb98a"/><path d="${pl(K(.95), 8)}" fill="#b5e0a4"/><path d="${pl(D(.62), 6)}" fill="#9fd48f"/><ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="92" ry="44" fill="#eadfc6"/><ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="82" ry="37" fill="#6cc5ee"/><path d="M${f1(lx - 40)} ${f1(ly - 6)}q10-5 20 0t20 0M${f1(lx - 6)} ${f1(ly + 12)}q10-5 20 0t20 0" stroke="#d8f0fb" stroke-width="3" fill="none"/>${hutan.filter(([y]) => Math.abs(y - ly) > 55).sort((a, b) => a[0] - b[0]).map((h) => h[1]).join('')}`); }
    const w = B.cols * CW, h = B.rows * CH;
    const lw = w - 2 * CW - 8, lh = h - 2 * CH - 8;
    return `<div class="alasmeja" style="width:${w + 28}px;height:${h + 28}px"></div><button class="lapang tg-${Tengah.DAFTAR.some(([x]) => x === jenis) ? jenis : 'kota'}" data-a="tengah" aria-label="Ganti isi tengah papan" style="left:${CW + 4}px;top:${CH + 4}px;width:${lw}px;height:${lh}px;--u:${f1(Math.max(1, h / 980))}">${Tengah.isi(jenis, k, lw, lh)}</button>`;
  }
  const terap = () => { const d = document.getElementById('dunia'); if (d) d.style.transform = ubah(); const e = document.getElementById('adegan'); if (e) { const c = utuh() ? muat().cara : ''; e.classList.toggle('sisi', c === 'sisi'); e.classList.toggle('tumpuk', c === 'tumpuk'); } const a = document.querySelector('[data-a=zoom][data-v="0"]'), b = document.querySelector('[data-a=zoom][data-v="1"]'); if (a) a.disabled = z <= pas() * 1.01; if (b) b.disabled = z >= MAKS * .99; };
  const atur = (baru) => { z = Math.max(pas(), Math.min(MAKS, baru)); };
  window.Papan = {
    DAFTAR, CW, CH, taruh, bidak, tanah, get v() { return v; },
    alas(warna, C, kosong, shut) { const s = C ? `color-mix(in srgb,${C} 78%,#000)` : `color-mix(in srgb,${warna} 45%,#dfe2e8)`, t = C ? `color-mix(in srgb,${C} 45%,#fff)` : shut ? '#eceef1' : kosong ? '#ffffff' : `color-mix(in srgb,${warna} 34%,#fff)`, g = '<g>';
      return `<svg class="alas" viewBox="0 0 124 82" aria-hidden="true">${g}<path d="M4 33v12l58 29V62zM120 33v12L62 74V62z" fill="${s}"/><path d="M62 4l58 29-58 29L4 33z" fill="${t}"/></g></svg>`; },
    siap(jenis, papan, len, letak, pos) { B = papan; xy = letak; if (jenis !== v || len !== n) { v = jenis; n = len; last = null; z = 1; } cam = pos; geser = [0, 0]; },
    gaya: () => last || ubah(), kelas: () => (utuh() ? muat().cara : ''),
    // kamera ke petak tertentu, dengan gerakan halus dari letak terakhir
    ke(pos, halus) { cam = pos; geser = [0, 0]; const d = document.getElementById('dunia'); if (!d) return; z = Math.max(z, pas()); if (halus) void d.offsetWidth; terap(); last = d.style.transform; },
    // besar kecil: naik satu tingkat, atau turun sampai seluruh papan terlihat
    zoom(naikkan) { const k = pas(); let b = naikkan ? z * 1.5 : z / 1.5; if (naikkan ? z < .97 && b > .8 && b < 1.3 : z > 1.03 && b < 1.2 && b > .8) b = 1; if (!naikkan && b < k * 1.25) b = k; atur(b); if (z <= k * 1.01) geser = [0, 0]; terap(); last = null; },
    // geser dengan satu jari, cubit dengan dua jari, atau putar roda tetikus
    pasang(el) {
      const jari = new Map(); let mulai = null, gerak = false;
      const jarak = () => { const [a, b] = [...jari.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
      const pegang = () => { const q = pusat(); geser = [(q.px - q.x) * q.s, (q.py - q.y) * q.s]; const p = [...jari.values()]; mulai = p.length > 1 ? { d: jarak(), z, g: geser } : p.length ? { x: p[0][0], y: p[0][1], g: geser } : null; };
      const kunci = (e) => { if (gerak) return; gerak = true; el.classList.add('tarik'); for (const id of jari.keys()) try { el.setPointerCapture(id); } catch (x) { /* lanjut */ } };
      el.onpointerdown = (e) => { if (e.target.closest('.alat')) return; jari.set(e.pointerId, [e.clientX, e.clientY]); pegang(); if (jari.size > 1) kunci(e); };
      el.onpointermove = (e) => { if (!jari.has(e.pointerId) || !mulai) return; jari.set(e.pointerId, [e.clientX, e.clientY]);
        if (jari.size > 1) { const q0 = pusat(), s0 = q0.s; atur(mulai.z * jarak() / Math.max(20, mulai.d)); const s1 = pusat().s; geser = [geser[0] * s1 / s0, geser[1] * s1 / s0]; return terap(); }
        const dx = e.clientX - mulai.x, dy = e.clientY - mulai.y; if (!gerak && Math.hypot(dx, dy) < 8) return; kunci(e); geser = [mulai.g[0] + dx, mulai.g[1] + dy]; terap(); };
      el.onpointerup = el.onpointercancel = (e) => { if (!jari.delete(e.pointerId)) return; if (jari.size) return pegang(); mulai = null; last = null; if (v === 'klasik' && z < pas() * 1.2) { z = pas(); geser = [0, 0]; terap(); } if (!gerak) return; gerak = false; el.classList.remove('tarik');
        const tahan = (c) => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', tahan, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', tahan, { capture: true }), 60); };
      el.addEventListener('wheel', (e) => { e.preventDefault(); const s0 = pusat().s; atur(z * Math.exp(-e.deltaY * .0015)); const s1 = pusat().s; geser = [geser[0] * s1 / s0, geser[1] * s1 / s0]; terap(); last = null; }, { passive: false });
    },
    contoh(jenis) { const p = {};
      const kb = '<g>', kt = (x, y, h, a, b, c) => `<path d="M${x} ${y}l14 7v-${h}l-14-7z" fill="${a}"/><path d="M${x + 14} ${y + 7}l14-7v-${h}l-14 7z" fill="${b}"/><path d="M${x} ${y - h}l14-7 14 7-14 7z" fill="${c}"/>`;
      p.iso = '<path d="M0 0h120v80H0z" fill="#a8dcf3"/>' + kb + '<path d="M60 24l52 26v6L60 78 8 56v-6z" fill="#dcb98a"/><path d="M60 22l52 26-52 24L8 48z" fill="#b5e0a4"/>' + kt(28, 46, 18, '#ffc62e', '#c98a00', '#ffe27a') + kt(64, 46, 18, '#e4572e', '#a83c1c', '#ff8a5c') + kt(46, 58, 14, '#fffaf0', '#d9cfb8', '#fff') + '</g>';
      const kl = []; for (let i = 0; i < 7; i++) for (let r = 0; r < 5; r++) if (!i || i === 6 || !r || r === 4) kl.push(`<path d="M${15 + i * 13} ${8 + r * 13}h12v12h-12z" fill="#f0f1f4"/><path d="M${15 + i * 13} ${8 + r * 13}h12v4h-12z" fill="${['#d62839', '#ffc62e', '#1479b8', '#2f9e58', '#7b2fb5'][(i + r * 2) % 5]}"/>`);
      p.klasik = '<path d="M0 0h120v80H0z" fill="#eceef1"/><rect x="11" y="4" width="98" height="73" rx="6" fill="#ffffff"/><rect x="28" y="21" width="64" height="38" rx="3" fill="#b9e3a9"/>' + kl.join('');
      p.penuh = '<path d="M0 0h120v80H0z" fill="#ffffff"/><rect x="28" y="21" width="64" height="38" rx="3" fill="#bfe6f8"/><path d="M28 46h64v13H28z" fill="#f5f5f7"/><g fill="#ffc62e"><path d="M33 49h15v7H33zM52 49h15v7H52zM72 49h15v7H72z"/></g>' + kl.join('');
      return `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p[jenis]}</svg>`; },
  };
})();
