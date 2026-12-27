// Isi bagian tengah papan klasik. Empat pilihan, semuanya membaca keadaan permainan yang sedang berjalan.
// Ukuran huruf mengikuti --u (tinggi papan), supaya tetap terbaca saat seluruh papan terlihat.
(function () {
  const DAFTAR = [
    ['kota', 'Kota Tumbuh', 'Bangunan muncul dan membesar tiap ada usaha dibuka.'],
    ['balap', 'Balapan Juragan', 'Siapa yang paling tinggi nilainya sekarang.'],
    ['panggung', 'Panggung Cerita', 'Tempat yang sedang didatangi, lengkap dengan cuacanya.'],
    ['musim', 'Lingkar Musim', 'Putaran, musim, bidang ramai, dan toko yang segera buka.'],
  ];
  const f1 = (x) => Math.round(x * 10) / 10;
  const letak = (x, y, w, h) => `left:${f1(x)}px;top:${f1(y)}px;width:${f1(w)}px;height:${f1(h)}px`;
  const pohon = (x, y, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><ellipse cx="4" cy="2" rx="16" ry="5" fill="#0002"/><path d="M-4 0h8v-18h-8z" fill="#a98668"/><circle cy="-32" r="17" fill="#4db56a"/><path d="M5-48a17 17 0 0 1 0 32q9-16 0-32z" fill="#3c9c59"/><circle cx="-6" cy="-38" r="4" fill="#8fdca2"/></g>`;
  const wajik = (x, y, a, b, isi, lain = '') => `<path d="M${f1(x)} ${f1(y - b)}L${f1(x + a)} ${f1(y)}L${f1(x)} ${f1(y + b)}L${f1(x - a)} ${f1(y)}Z" fill="${isi}" ${lain}/>`;

  // Kota Tumbuh: satu kavling untuk tiap usaha. Kavling kosong berupa taman, lalu berubah saat ada yang membukanya.
  function kota(k, w, h) {
    const { T, S, C, E, Tema } = k, toko = T.map((t, i) => [t, i]).filter(([t]) => t.k === 'biz'), baris = [];
    for (let i = 0, g = 0; i < toko.length; g++) { const n = g % 2 ? 2 : 3; baris.push(toko.slice(i, i + n)); i += n; }
    const jy = (h - 150) / Math.max(1, baris.length - 1), a = Math.min(76, 76), b = Math.min(38, jy * .46); let tanah = '', rumah = '', n = 0; baris.forEach((r, g) => { if (r.length < 3) tanah += pohon(26, 104 + g * jy, 1.1) + pohon(w - 28, 112 + g * jy, 1.1); });
    baris.forEach((r, g) => r.forEach(([t, i], j) => {
      const x = w / 2 + (j - (r.length - 1) / 2) * 156, y = 98 + g * jy, o = S.own[i], c = o && C[S.players[o.p].c].color, buka = E.isOpen(S, i);
      if (o) { n++; const u = 118 + o.lv * 11; tanah += wajik(x, y + 9, a, b, `color-mix(in srgb,${c} 78%,#000)`) + wajik(x, y, a, b, `color-mix(in srgb,${c} 52%,#fff)`); rumah += `<div class="rmh" style="${letak(x - u / 2, y - u * .86, u, u * 1.17)}">${Tema.iso(t.id)}</div>`; }
      else tanah += wajik(x, y + 6, a, b, '#8ccf7d') + wajik(x, y, a, b, '#b4e3a4') + (buka ? wajik(x, y, a * .62, b * .62, 'none', 'stroke="#fff" stroke-width="5" stroke-dasharray="12 9"') : pohon(x - 24, y + 6, .8) + pohon(x + 22, y + 12, .95));
    }));
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 0h${w}v${h}H0z" fill="#f1e6c8"/>${tanah}</svg>${rumah}${n ? '' : '<p class="tgw">Kota ini<br>menunggu<br>usahamu</p>'}`;
  }

  // Balapan Juragan: tinggi menara mengikuti nilai tiap pemain
  function balap(k, w, h) {
    const { S, C, E, Art } = k, nilai = S.players.map((_, i) => E.score(S, i)), atas = Math.max(1, ...nilai), n = nilai.length, l = (w - 28) / n, tk = Math.min(l * 1.28, 250), dasar = h - 74, ruang = dasar - tk - 150, lantai = Math.max(0, Math.min(...nilai) * .6);
    const juara = nilai.indexOf(Math.max(...nilai)), seri = nilai.filter((x) => x === nilai[juara]).length > 1;
    const garis = [0, 1, 2, 3].map((g) => `<path d="M0 ${f1(dasar - 50 - ruang * g / 3)}H${w}" stroke="#fff" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round" opacity=".8"/>`).join('');
    const menara = S.players.map((p, i) => { const t = 56 + ruang * Math.max(0, nilai[i] - lantai) / Math.max(1, atas - lantai), x = 14 + i * l, m = Math.min(12, l * .07), c = C[p.c].color;
      return `<div class="mnr ${n > 3 ? 'tgk' : ''}" style="${letak(x + m, dasar - t, l - 2 * m, t)};--k:${c}"><b>${nilai[i]}</b></div><div class="org ${i === S.turn ? 'on' : ''}" style="${letak(x, dasar - t - tk * .95, l, tk)}">${Art.full(p.c)}</div>`; }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 0h${w}v${h}H0z" fill="#cfeefb"/><g fill="#fff" opacity=".9"><path d="M40 150q0-22 24-22 8-20 30-16 20 2 24 20 26 0 26 18z"/><path d="M320 210q0-20 22-20 8-18 28-14 18 2 22 18 24 0 24 16z"/></g>${garis}<path d="M0 ${dasar - 12}h${w}v${h - dasar + 12}H0z" fill="#8fd481"/></svg>${menara}<p class="jdt">${seri ? 'Masih imbang' : C[S.players[juara].c].name + ' memimpin'}</p>`;
  }

  // Panggung Cerita: tempat pemain sekarang, langit mengikuti kabar kota dan musim
  function panggung(k, w, h) {
    const { S, C, E, Art, Place, T, view, rp, fx, scene } = k, pos = view[S.turn], t = T[pos], o = S.own[pos], tutup = t.k === 'biz' && !E.isOpen(S, pos), c = o && C[S.players[o.p].c], ada = view.map((v, i) => [v, i]).filter(([v]) => v === pos).map(([, i]) => i).sort((a) => (a === S.turn ? -1 : 1)).slice(0, 3);
    const ket = c ? `Milik ${c.name}<br>Mampir ${rp(E.revenue(S, pos))}` : tutup ? `Buka putaran ${S.lock[pos]}` : t.k === 'biz' ? `Dijual<br>${rp(t.price)}` : 'Tempat umum', tk = Math.min(330, h * .31), l = tk * .7;
    return `<div class="pgg sky-${fx || 'biasa'}">${scene}</div><div class="gdt" style="${letak(w * .06, h * .27, w * .88, h * .4)}">${Place(tutup ? 'lahan' : t.id)}</div>${ada.map((i, j) => `<div class="org ${j ? '' : 'on'}" style="${letak(w / 2 - l / 2 + (j ? (j === 1 ? -1 : 1) * l * .8 : 0), h - tk - 26, l, tk)};z-index:${j ? 1 : 2}">${Art.full(S.players[i].c)}</div>`).join('')}<p class="jdt nm" style="--k:${c ? c.color : '#1d1d1f'}">${t.short}<small>${ket}</small></p>`;
  }

  // Lingkar Musim: satu juring untuk tiap putaran. Musim yang belum tiba tetap rahasia, sama seperti aturannya.
  const WM = { ramadan: ['#7a5bd0', 'Ramadan'], panen: ['#e0a100', 'Panen'], libur: ['#1c9bd1', 'Liburan'] };
  const LB = { ramadan: '<path d="M14-44a46 46 0 1 0 30 66 38 38 0 0 1-30-66z" fill="#fff3b8"/><path d="M34-30l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff"/>', panen: '<g stroke="#fff" stroke-width="7" stroke-linecap="round" fill="#fff3b8"><path d="M0 48V-14M-26 48q-2-34-14-52M26 48q2-34 14-52"/><ellipse cy="-30" rx="11" ry="22" stroke="none"/><ellipse cx="-42" cy="-16" rx="10" ry="19" stroke="none"/><ellipse cx="42" cy="-16" rx="10" ry="19" stroke="none"/></g>', libur: '<circle cx="24" cy="-24" r="20" fill="#ffe27a"/><path d="M-46 30h92l-16 20h-60z" fill="#fff"/><path d="M-4 24v-70q34 26 40 62zM-12 24v-52q-24 22-28 46z" fill="#fff3b8"/>' };
  function musim(k, w, h) {
    const { S, E, T } = k, R = S.rounds, kini = E.musim(S), [warna, nama] = WM[kini], ke = (r) => Math.min(2, Math.floor((r - 1) * 3 / R)), cx = w / 2, kc = h < 900 ? .8 : 1, r1 = 214 * kc, r0 = 152 * kc, cy = 22 + r1, q = (r, g) => { const a = (r / R) * 6.28319 - 1.5708; return `${f1(cx + g * Math.cos(a))} ${f1(cy + g * Math.sin(a))}`; };
    const juring = Array.from({ length: R }, (_, i) => { const r = i + 1, tiba = ke(r) <= ke(S.round), wr = tiba ? WM[S.musim[ke(r)]][0] : '#c3cad6', on = r === S.round; return `<path d="M${q(i + .07, r1)}A${r1} ${r1} 0 0 1 ${q(i + .93, r1)}L${q(i + .93, on ? r0 - 12 : r0)}A${r0} ${r0} 0 0 0 ${q(i + .07, on ? r0 - 14 : r0)}Z" fill="${wr}" opacity="${r < S.round ? .42 : 1}" ${on ? 'stroke="#1d1d1f" stroke-width="8" stroke-linejoin="round"' : ''}/>`; }).join('');
    let ganti = 0; for (let r = S.round + 1; r <= R; r++) if (ke(r) !== ke(S.round)) { ganti = r - S.round; break; }
    const baru = Object.keys(S.lock).filter((t) => S.lock[t] > S.round).sort((a, b) => S.lock[a] - S.lock[b])[0], bid = E.MUSIM[kini].s.map((s) => E.SECTORS[s]).filter((_, i) => i < 4);
    const baris = [['Lebih ramai', bid.map(([n, c]) => `<i style="--k:${c}">${n.split(' ')[0]}</i>`).join('')], ['Ganti musim', ganti ? `${ganti} putaran lagi` : 'Musim terakhir'], ['Segera buka', baru ? `${T[baru].short}, putaran ${S.lock[baru]}` : 'Semua sudah buka']];
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 0h${w}v${h}H0z" fill="color-mix(in srgb,${warna} 20%,#fff)"/><circle cx="${cx}" cy="${cy}" r="${f1(r1 + 12)}" fill="#fff"/>${juring}<circle cx="${cx}" cy="${cy}" r="${f1(126 * kc)}" fill="${warna}"/><g transform="translate(${cx} ${f1(cy - 34 * kc)}) scale(${kc})">${LB[kini]}</g></svg><p class="nms" style="top:${f1(cy + 26 * kc)}px;font-size:${44 * kc}px">${nama}</p><dl style="top:${f1(cy + r1 + 24)}px">${baris.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  }
  const ISI = { kota, balap, panggung, musim };
  const contoh = { kota: '<path d="M0 0h120v80H0z" fill="#f1e6c8"/><g><path d="M60 6l26 13-26 13-26-13zM30 26l26 13-26 13L4 39zM90 26l26 13-26 13-26-13zM60 46l26 13-26 13-26-13z" fill="#b4e3a4"/><path d="M30 26l26 13-26 13L4 39z" fill="#f0a0a8"/><path d="M60 46l26 13-26 13-26-13z" fill="#a9a4ea"/></g><path d="M18 40l12 6V26l-12-6z" fill="#ffc62e"/><path d="M42 40l-12 6V26l12-6z" fill="#d99a00"/><path d="M18 20l12-6 12 6-12 6z" fill="#ffe79a"/><path d="M46 60l14 7V37l-14-7z" fill="#fff"/><path d="M74 60l-14 7V37l14-7z" fill="#cfd3de"/><path d="M46 30l14-7 14 7-14 7z" fill="#7a70e0"/>',
    balap: '<path d="M0 0h120v80H0z" fill="#cfeefb"/><path d="M0 70h120v10H0z" fill="#8fd481"/><rect x="14" y="44" width="26" height="28" rx="4" fill="#1f8a55"/><rect x="47" y="28" width="26" height="44" rx="4" fill="#5a4fcf"/><rect x="80" y="54" width="26" height="18" rx="4" fill="#d9780f"/><circle cx="27" cy="33" r="9" fill="#4a4a55"/><circle cx="60" cy="17" r="9" fill="#9aa3b8"/><circle cx="93" cy="43" r="9" fill="#c98548"/>',
    panggung: '<path d="M0 0h120v80H0z" fill="#bfe8fb"/><circle cx="98" cy="16" r="8" fill="#fff3b8"/><path d="M0 52q30-16 60-4t60-4v36H0z" fill="#46a877"/><path d="M0 66h120v14H0z" fill="#e8c283"/><path d="M38 34h44v34H38z" fill="#fff"/><path d="M34 26h52l5 12H29z" fill="#e4572e"/><path d="M54 48h12v20H54z" fill="#5b2b3a"/><circle cx="94" cy="52" r="7" fill="#4a4a55"/><path d="M86 60h16v14H86z" fill="#1f8a55"/>',
    musim: `<path d="M0 0h120v80H0z" fill="#e6dff7"/><circle cx="60" cy="40" r="35" fill="#fff"/>${[['#7a5bd0', 0], ['#e0a100', 1], ['#1c9bd1', 2]].map(([c, i]) => `<circle cx="60" cy="40" r="28" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="55 121" stroke-dashoffset="${-58.6 * i}"/>`).join('')}<path d="M64 28a13 13 0 1 0 9 20 11 11 0 0 1-9-20z" fill="#7a5bd0"/>` };
  window.Tengah = { DAFTAR, isi: (id, k, w, h) => (ISI[id] || kota)(k, w, h), contoh: (id) => `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${contoh[id]}</svg>` };
})();
