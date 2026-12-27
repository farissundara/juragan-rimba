// Bentuk papan. Aturan permainan sama persis; yang berbeda hanya cara petaknya disusun dan dilihat.
// Kamera punya satu angka besar tampilan (z): 1 = dekat, pas() = seluruh papan terlihat.
(function () {
  const DAFTAR = [
    ['klasik', 'Papan Klasik', 'Bisa dibesarkan dan dikecilkan.'],
    ['d3', 'Kampung 3D', 'Rumah adat, sawah, dan pohon toko. Papannya bisa didekati dan dijauhkan.'],
    ['penuh', 'Papan Penuh', 'Semua petak langsung terlihat.'],
  ];
  const CW = 98, CH = 98, MAKS = 1.9; // lebar dan tinggi petak klasik
  let v = '', n = 34, B = null, cam = 0, last = null, z = 1, geser = [0, 0], xy = null;
  const f1 = (x) => Math.round(x * 10) / 10, jepit = (x, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, x)));
  const at = (i) => { const [c, r] = xy(i); return [(c + .5) * CW, (r + .5) * CH]; };
  const taruh = (i, dx = 0, dy = 0, lapis = 0) => { if (v === 'd3') return Tiga.gaya(i); const [x, y] = at(i); return `left:${f1(x + dx)}px;top:${f1(y + dy)}px;z-index:${lapis}`; };
  // letak bidak: beberapa pemain di petak yang sama berjajar
  const bidak = (pos, k, m) => { const d = (k - (m - 1) / 2) * 22; return v === 'd3' ? Tiga.gaya(pos, 1) : taruh(pos, d, -9, 10 + k); };
  const ukur = () => { const e = document.getElementById('adegan'); return e ? [e.clientWidth, e.clientHeight] : [344, 390]; };
  const batas = () => [-16, -16, B.cols * CW + 16, B.rows * CH + 16];
  const ATAS = 66, dekat = (W) => (W > 560 ? 1.2 : .88);
  // Papan klasik saat terlihat utuh: label dan tombol ditaruh di luar papan, di sisi kiri dan kanan
  // kalau cukup lebar, atau di atas dan bawahnya kalau layarnya tinggi. Dipilih yang papannya paling besar.
  const muat = () => { const [W, H] = ukur(), b = batas(), bw = b[2] - b[0], bh = b[3] - b[1];
    const sisi = Math.min((W - 156) / bw, (H - 72) / bh), tumpuk = Math.min((W - 10) / bw, (H - 150) / bh); return sisi >= tumpuk ? { s: sisi, a: 62, c: 0, cara: 'sisi' } : { s: tumpuk, a: 90, c: 54, cara: 'tumpuk' }; };
  const pas = () => (v === 'd3' ? Tiga.pas() : muat().s / dekat(ukur()[0])), utuh = () => v === 'klasik' && z <= pas() * 1.02;
  // titik dunia yang ada di tengah layar; makin jauh kameranya, makin ke tengah papan
  function pusat() {
    if (v === 'd3') return Tiga.pusat();
    const [W, H] = ukur(), b = batas(), k = pas(), s = dekat(W) * z, [x, y] = at(((cam % n) + n) % n), t = z < 1 ? Math.min(1, (1 - z) / Math.max(.01, 1 - k)) ** 3 : 0, mt = muat(), at0 = ATAS + (mt.a - ATAS) * t, cy = at0 + (H - at0 - mt.c * t) / 2;
    const px = x + ((b[0] + b[2]) / 2 - x) * t, py = y + ((b[1] + b[3]) / 2 - y) * t, m = 14, bw = 14 + 48 * (1 - t); // ruang di bawah papan supaya petak tidak tertutup peta kecil
    return { W, s, cy, x: jepit(px - geser[0] / s, b[0] - m + W / 2 / s, b[2] + m - W / 2 / s), y: jepit(py - geser[1] / s, b[1] - m - 84 * (1 - t) + (cy - at0) / s, b[3] + bw - (H - mt.c * t - cy) / s), px, py };
  }
  const ubah = () => { if (v === 'd3') return 'none'; const q = pusat(); return `translate(${f1(q.W / 2)}px,${f1(q.cy)}px) scale(${q.s.toFixed(3)}) translate(${f1(-q.x)}px,${f1(-q.y)}px)`; };
  // gambar tanah di bawah petak
  function tanah(jenis, k) {
    if (v === 'd3') return '';
    const w = B.cols * CW, h = B.rows * CH;
    const lw = w - 2 * CW - 8, lh = h - 2 * CH - 8;
    return `<div class="alasmeja" style="width:${w + 28}px;height:${h + 28}px"></div><button class="lapang tg-${Tengah.DAFTAR.some(([x]) => x === jenis) ? jenis : 'kota'}" data-a="tengah" aria-label="Ganti isi tengah papan" style="left:${CW + 4}px;top:${CH + 4}px;width:${lw}px;height:${lh}px;--u:${f1(Math.max(1, h / 980))}">${Tengah.isi(jenis, k, lw, lh)}</button>`;
  }
  const terap = () => { const d = document.getElementById('dunia'); if (v === 'd3') Tiga.tuju(); else if (d) d.style.transform = ubah(); const e = document.getElementById('adegan'); if (e) { const c = utuh() ? muat().cara : ''; e.classList.toggle('sisi', c === 'sisi'); e.classList.toggle('tumpuk', c === 'tumpuk'); } const a = document.querySelector('[data-a=zoom][data-v="0"]'), b = document.querySelector('[data-a=zoom][data-v="1"]'); if (a) a.disabled = z <= pas() * 1.01; if (b) b.disabled = z >= MAKS * .99; };
  const atur = (baru) => { z = Math.max(pas(), Math.min(MAKS, baru)); };
  // ---------- papan 3D: letak petak dan kamera dihitung di sini, gambarnya oleh dunia3.js (baru diunduh saat dipakai).
  // Tombol petak, nama, harga, dan penanda tetap tombol biasa di atas gambar, jadi semua fitur papan lain ikut berlaku.
  const Tiga = (() => {
    const SX = 2, SZ = 2.6, F = 620, NEAR = .87, FAR = 1.12, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const o = { data: null, gagal: null, url: 'dunia3.js' }; let kv = null, kam = null, jalan = 0, bdk = [], lompat = {}, memuat = false, lamaT = 0, wadah = null, catat = [], ukurK = '', nilaiPas = 1;
    const tik = (i) => { const [c, r] = xy(((i % n) + n) % n); return [(c - (B.cols - 1) / 2) * SX, (r - (B.rows - 1) / 2) * SZ]; };
    const skala = (W) => (W > 560 ? 62 : 42);
    // titik dunia ke titik layar
    const proy = (k, x, y, z) => { const D = F / k.s, cs = Math.cos(k.p), sn = Math.sin(k.p), dz = z - k.z, up = y * cs - dz * sn, jauh = D - y * sn - dz * cs, m = F / jauh; return [k.W / 2 + (x - k.x) * m, k.cy - up * m, m]; };
    const utuhK = (W, H, s) => ({ W, H, s, p: FAR, x: 0, z: 0, cy: ATAS - 8 + (H - ATAS) / 2 });
    const pas = () => { const [W, H] = ukur(), kk = [W, H, B.cols, B.rows].join(); if (kk === ukurK) return nilaiPas; ukurK = kk; const X = (B.cols - 1) / 2 * SX + 1.1, Z = (B.rows - 1) / 2 * SZ + 1.15; let a = 2, b = skala(W);
      for (let i = 0; i < 22; i++) { const s = (a + b) / 2, k = utuhK(W, H, s), L = [[-X, 1.2, -Z], [X, 1.2, -Z], [-X, 0, Z], [X, 0, Z]].map((q) => proy(k, ...q)); if (L.every(([x, y]) => x > 4 && x < W - 4 && y > ATAS - 26 && y < H - 6)) a = s; else b = s; } return (nilaiPas = a / skala(W)); };
    // sasaran kamera untuk z, geser, dan petak yang sedang diikuti
    function pusat() {
      const [W, H] = ukur(), k = pas(), s = skala(W) * z, t = z < 1 ? Math.min(1, (1 - z) / Math.max(.01, 1 - k)) ** 2 : 0, [x, q] = tik(cam), p = NEAR + (FAR - NEAR) * t, sn = Math.sin(p), X = (B.cols - 1) / 2 * SX, Z = (B.rows - 1) / 2 * SZ, px = x * .86 * (1 - t), pz = (q + .1) * (1 - t), u = utuhK(W, H, s), cn = ATAS - 10 + (H - ATAS + 10) * .54;
      return { W, H, s, p, cy: cn + (u.cy - cn) * t, x: jepit(px - geser[0] / s, -X * (1 - t) - .01, X * (1 - t) + .01), y: 0, z: jepit(pz - geser[1] / s / sn, -Z * (1 - t) - .01, Z * (1 - t) + .01), px, pz, sn };
    }
    const gaya = (i) => { if (!kam) return 'left:0;top:0'; const [x, zz] = tik(i), [a, b] = proy(kam, x, .2, zz); return `transform:translate(${f1(a)}px,${f1(b)}px)`; };
    // letak bidak: di bagian depan petak, berjajar kalau bersama
    const sasaran = () => { const { view, S } = o.data(); return view.map((pos, i) => { const L = view.map((w, k) => [w, k]).filter(([w]) => w === pos).map(([, k]) => k), k = L.indexOf(i), m = L.length, [x, q] = tik(pos), on = i === S.turn; return { x: x + (m > 1 ? (k - (m - 1) / 2) * Math.min(.52, 1.45 / m) : 0), z: q + .6 + (on ? .1 : 0) - (m > 2 && k % 2 ? .12 : 0), s: (on ? .56 : .46) * Math.max(1, Math.min(1.9, 26 / (kam ? kam.s : 42))), on, pos }; }); };
    const label = () => { // letakkan tombol petak, penanda, dan titik bidak sesuai kamera
      const d = document.getElementById('dunia'); if (!d || !kam) return; const jauh = kam.s < 30; d.classList.toggle('jauh3', jauh); d.style.setProperty('--sk', (kam.s / 45).toFixed(3));
      for (const e of d.children) { const i = +e.dataset.v; if (e.classList.contains('pt') || e.classList.contains('tuju')) { const at3 = e.dataset.v != null ? i : +e.dataset.p, [x, q] = tik(at3), [a, b, m] = proy(kam, x, .2, q), luar = a < -90 || a > kam.W + 90 || b < -90 || b > kam.H + 110; e.style.visibility = luar ? 'hidden' : ''; if (!luar) { e.style.transform = `translate(${f1(a)}px,${f1(b)}px)`; e.style.setProperty('--m', (m / 45).toFixed(3)); e.style.zIndex = e.classList.contains('tuju') ? 900 : Math.round(b) + 200; } }
        else if (e.classList.contains('bd')) { const q = bdk[+e.id.slice(3)]; if (q) { const [a, b, m] = proy(kam, q.x, .2 + (q.y || 0), q.z); e.style.transform = `translate(${f1(a)}px,${f1(b)}px)`; e.style.setProperty('--m', (m / 45 * (q.s / .56)).toFixed(3)); e.style.zIndex = Math.round(b) + 201; } } }
    };
    const maju = (a, b, dt, cepat) => (calm ? b : a + (b - a) * (1 - Math.exp(-dt * cepat)));
    function bingkai(t) {
      jalan = 0; if (v !== 'd3' || !B || !o.data || !document.getElementById('adegan')) { lamaT = 0; return; }
      const dt = lamaT ? Math.min(.1, (t - lamaT) / 1000) : 1 / 60; let gerak = false; const g = pusat();
      if (!kam || kam.W !== g.W || kam.H !== g.H) kam = { ...(kam || g), W: g.W, H: g.H, F }; kam.F = F;
      for (const k of ['x', 'z', 's', 'p', 'cy']) { const q = tahanJari ? g[k] : maju(kam[k], g[k], dt, 7); if (Math.abs(g[k] - q) > (k === 'p' ? .0008 : k === 's' || k === 'cy' ? .05 : .004)) { kam[k] = q; gerak = true; } else kam[k] = g[k]; }
      const { S, C } = o.data(), T3 = sasaran(); bdk.length = Math.min(bdk.length, T3.length);
      T3.forEach((q, i) => { const a = (bdk[i] = bdk[i] || { ...q, y: 0, r: 0 }), jr = Math.hypot(q.x - a.x, q.z - a.z), lari = Math.max(jr / .14, 3.4) * dt; // meluncur dengan laju tetap, seperti di papan lain
        if (jr > .01) { gerak = true; if (calm || jr > 6 || jr <= lari) { a.x = q.x; a.z = q.z; } else { a.x += (q.x - a.x) / jr * lari; a.z += (q.z - a.z) / jr * lari; } }
        const mau = jr > .35 ? Math.atan2(q.x - a.x, q.z - a.z) : 0, bd = Math.atan2(Math.sin(mau - a.r), Math.cos(mau - a.r)); if (Math.abs(bd) > .02) { a.r = calm ? mau : a.r + bd * (1 - Math.exp(-dt * 12)); gerak = true; } else a.r = mau;
        const ds = q.s - a.s; if (Math.abs(ds) > .004) { a.s = maju(a.s, q.s, dt, 9); gerak = true; } else a.s = q.s; a.on = q.on; a.warna = C[S.players[i].c].color;
        const l = lompat[i]; a.y = 0; a.g = 0; if (l) { const u = (t - l) / 420; if (u >= 1) delete lompat[i]; else { gerak = true; if (u > 0) { a.y = u < .8 ? Math.sin(u / .8 * Math.PI) * .85 : 0; a.g = u > .8 ? Math.sin((u - .8) / .2 * Math.PI) : 0; } } } });
      label(); if (kv && window.Dunia3) { const t0 = performance.now(); Dunia3.gambar(kam, bdk); ukurLaju(gerak, t, t0); }
      lamaT = gerak ? t : 0; if (gerak) minta();
    }
    const minta = () => { if (!jalan) jalan = requestAnimationFrame(bingkai); };
    // HP yang tersendat: turunkan mutu gambar satu tingkat, lalu ingat pilihannya
    const ukurLaju = (gerak, t) => { if (!gerak || !lamaT) { catat = []; return; } catat.push(t - lamaT); if (catat.length < 24) return; const m = [...catat].sort((a, b) => a - b)[12]; catat = []; if (m > 42 && Dunia3.turun()) { try { localStorage.setItem('rimba-3d', Dunia3.mutu); } catch (e) { /* lanjut */ } Dunia3.data(isi()); } };
    const isi = () => { const { S, E, T, C, view, kos } = o.data(), N = E.now(S); return { cols: B.cols, rows: B.rows, xy, musim: E.musim(S), gelap: !!(N && N.fx === 'hujan'), petak: T.map((t, i) => { const q = S.own[i]; return { id: t.id, biz: t.k === 'biz', warna: q ? C[S.players[q.p].c].color : null, lv: q ? q.lv : 0, tutup: t.k === 'biz' && !E.isOpen(S, i) }; }), pemain: S.players.map((p) => ({ id: p.c, kos: (kos || {})[p.c] || '' })) }; };
    const segar = () => { try { Dunia3.data(isi()); } catch (e) { batal(e); } };
    const batal = (e) => { kv = null; memuat = false; if (window.Galat) Galat.catat('papan 3D: ' + (e && e.message || e), 'papan.js', '3d'); if (v === 'd3' && o.gagal) o.gagal(); };
    function muatBerkas() {
      if (memuat) return; memuat = true; const jadi = () => { try { const m = +(localStorage.getItem('rimba-3d') ?? 2); kv = Dunia3.mulai(m >= 0 && m < 3 ? m : 2); Dunia3.perlu = minta; segar(); if (wadah && wadah.isConnected) tempel(wadah); if (o.jadi) o.jadi(); } catch (e) { batal(e); } };
      if (window.Dunia3) return jadi(); const s = document.createElement('script'); s.src = o.url; s.onload = jadi; s.onerror = () => batal('berkas tidak termuat'); document.head.append(s);
    }
    const tempel = (el) => { el.prepend(kv); el.classList.add('ada3'); minta(); };
    let tahanJari = false;
    return { o, pas, pusat, gaya, tuju: minta, lompat(i) { lompat[i] = performance.now(); minta(); }, jari(y) { tahanJari = y; }, get hidup() { return !!kv; }, potret: (t) => (kv ? Dunia3.potret(t) : ''),
      pasang(el) { wadah = el; if (!kam) { kam = { ...pusat(), F }; } if (kv) { segar(); if (kv) tempel(el); } else muatBerkas(); label(); minta(); }, ulang() { kam = null; bdk = []; } };
  })();
  addEventListener('resize', () => { if (v === 'd3') Tiga.tuju(); });
  window.Papan = {
    DAFTAR, CW, CH, taruh, bidak, tanah, get tiga() { return v === 'd3' ? Tiga : null; }, atur3(o) { Object.assign(Tiga.o, o); }, get v() { return v; },
    siap(jenis, papan, len, letak, pos) { B = papan; xy = letak; if (jenis !== v || len !== n) { v = jenis; n = len; last = null; z = 1; Tiga.ulang(); } cam = pos; geser = [0, 0]; },
    gaya: () => last || ubah(), kelas: () => (utuh() ? muat().cara : ''),
    // kamera ke petak tertentu, dengan gerakan halus dari letak terakhir
    ke(pos, halus) { cam = pos; geser = [0, 0]; const d = document.getElementById('dunia'); if (!d) return; z = Math.max(z, pas()); if (halus && v !== 'd3') void d.offsetWidth; terap(); last = d.style.transform; },
    // besar kecil: naik satu tingkat, atau turun sampai seluruh papan terlihat
    zoom(naikkan) { const k = pas(); let b = naikkan ? z * 1.5 : z / 1.5; if (naikkan ? z < .97 && b > .8 && b < 1.3 : z > 1.03 && b < 1.2 && b > .8) b = 1; if (!naikkan && b < k * 1.25) b = k; atur(b); if (z <= k * 1.01) geser = [0, 0]; terap(); last = null; },
    // geser dengan satu jari, cubit dengan dua jari, atau putar roda tetikus
    pasang(el) {
      if (v === 'd3') Tiga.pasang(el);
      const jari = new Map(); let mulai = null, gerak = false;
      const jarak = () => { const [a, b] = [...jari.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
      const pegang = () => { const q = pusat(); geser = v === 'd3' ? [(q.px - q.x) * q.s, (q.pz - q.z) * q.s * q.sn] : [(q.px - q.x) * q.s, (q.py - q.y) * q.s]; const p = [...jari.values()]; mulai = p.length > 1 ? { d: jarak(), z, g: geser } : p.length ? { x: p[0][0], y: p[0][1], g: geser } : null; };
      const kunci = (e) => { if (gerak) return; gerak = true; if (v === 'd3') Tiga.jari(true); el.classList.add('tarik'); for (const id of jari.keys()) try { el.setPointerCapture(id); } catch (x) { /* lanjut */ } };
      el.onpointerdown = (e) => { if (e.target.closest('.alat')) return; jari.set(e.pointerId, [e.clientX, e.clientY]); pegang(); if (jari.size > 1) kunci(e); };
      el.onpointermove = (e) => { if (!jari.has(e.pointerId) || !mulai) return; jari.set(e.pointerId, [e.clientX, e.clientY]);
        if (jari.size > 1) { const q0 = pusat(), s0 = q0.s; atur(mulai.z * jarak() / Math.max(20, mulai.d)); const s1 = pusat().s; geser = [geser[0] * s1 / s0, geser[1] * s1 / s0]; return terap(); }
        const dx = e.clientX - mulai.x, dy = e.clientY - mulai.y; if (!gerak && Math.hypot(dx, dy) < 8) return; kunci(e); geser = [mulai.g[0] + dx, mulai.g[1] + dy]; terap(); };
      el.onpointerup = el.onpointercancel = (e) => { if (!jari.delete(e.pointerId)) return; if (jari.size) return pegang(); mulai = null; last = null; if (z < pas() * 1.2) { z = pas(); geser = [0, 0]; terap(); } Tiga.jari(false); if (!gerak) return; gerak = false; el.classList.remove('tarik');
        const tahan = (c) => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', tahan, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', tahan, { capture: true }), 60); };
      el.addEventListener('wheel', (e) => { e.preventDefault(); const s0 = pusat().s; atur(z * Math.exp(-e.deltaY * .0015)); const s1 = pusat().s; geser = [geser[0] * s1 / s0, geser[1] * s1 / s0]; terap(); last = null; }, { passive: false });
    },
    contoh(jenis) { const p = {};
      const kb = '<g>', kt = (x, y, h, a, b, c) => `<path d="M${x} ${y}l14 7v-${h}l-14-7z" fill="${a}"/><path d="M${x + 14} ${y + 7}l14-7v-${h}l-14 7z" fill="${b}"/><path d="M${x} ${y - h}l14-7 14 7-14 7z" fill="${c}"/>`;
      const rm = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0h18v-9h-18z" fill="#b97b46"/><path d="M-3 0h6v-6h-6z" fill="#ffc561"/><path d="M-13-8Q-8-13-9-20Q0-14 9-20Q8-13 13-8z" fill="${c}"/></g>`, ph = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2 0h4v-9h-4z" fill="#7a4d2c"/><circle cy="-14" r="9" fill="#5f9d3a"/><circle cx="3" cy="-17" r="5" fill="#a9c74f"/></g>`;
      p.d3 = '<path d="M0 0h120v80H0z" fill="#93b64c"/>' + ph(12, 24, .8) + ph(108, 22, .9) + ph(6, 62, 1) + '<path d="M36 14h48l22 58H14z" fill="#dcb57c"/><path d="M45 22h30l13 36H32z" fill="#8bb04a"/><ellipse cx="60" cy="47" rx="16" ry="7" fill="#8a6a34"/><ellipse cx="60" cy="46" rx="14" ry="5.500" fill="#c9d24a"/>' + ph(60, 36, 1.1) + rm(40, 24, .55, '#1f86b0') + rm(60, 20, .5, '#d9ab55') + rm(80, 24, .55, '#d62839') + rm(32, 44, .75, '#5a4fcf') + rm(88, 44, .75, '#1f8a55') + rm(26, 70, 1, '#d62839') + rm(60, 71, 1, '#e8d096') + rm(94, 70, 1, '#d9780f');
      const kl = []; for (let i = 0; i < 7; i++) for (let r = 0; r < 5; r++) if (!i || i === 6 || !r || r === 4) kl.push(`<path d="M${15 + i * 13} ${8 + r * 13}h12v12h-12z" fill="#f0f1f4"/><path d="M${15 + i * 13} ${8 + r * 13}h12v4h-12z" fill="${['#d62839', '#ffc62e', '#1479b8', '#2f9e58', '#7b2fb5'][(i + r * 2) % 5]}"/>`);
      p.klasik = '<path d="M0 0h120v80H0z" fill="#eceef1"/><rect x="11" y="4" width="98" height="73" rx="6" fill="#ffffff"/><rect x="28" y="21" width="64" height="38" rx="3" fill="#b9e3a9"/>' + kl.join('');
      p.penuh = '<path d="M0 0h120v80H0z" fill="#ffffff"/><rect x="28" y="21" width="64" height="38" rx="3" fill="#bfe6f8"/><path d="M28 46h64v13H28z" fill="#f5f5f7"/><g fill="#ffc62e"><path d="M33 49h15v7H33zM52 49h15v7H52zM72 49h15v7H72z"/></g>' + kl.join('');
      return `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p[jenis]}</svg>`; },
  };
})();
