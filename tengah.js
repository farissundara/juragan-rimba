// Panggung Cerita: isi tengah papan klasik. Menampilkan tempat yang sedang didatangi, lengkap dengan cuacanya.
// Ukuran huruf mengikuti --u (tinggi papan), supaya tetap terbaca saat seluruh papan terlihat.
(function () {
  const f1 = (x) => Math.round(x * 10) / 10;
  const letak = (x, y, w, h) => `left:${f1(x)}px;top:${f1(y)}px;width:${f1(w)}px;height:${f1(h)}px`;
  function isi(k, w, h) {
    const { S, C, E, Art, Place, T, view, rp, fx, scene } = k, pos = view[S.turn], t = T[pos], o = S.own[pos], tutup = t.k === 'biz' && !E.isOpen(S, pos), c = o && C[S.players[o.p].c], ada = view.map((v, i) => [v, i]).filter(([v]) => v === pos).map(([, i]) => i).sort((a) => (a === S.turn ? -1 : 1)).slice(0, 3);
    const ket = c ? `Milik ${c.name} <br>Mampir ${rp(E.revenue(S, pos))}` : tutup ? `Buka putaran ${S.lock[pos]}` : t.k === 'biz' ? `Dijual <br>${rp(t.price)}` : 'Tempat umum', tk = Math.min(330, h * .31);
    const susun = (kelas, x, y, w, h, g, tk, lebar) => { const l = tk * .7; // latar tetap penuh; pemerannya ada dua ukuran: seluruh papan terlihat (jauh) dan dekat petak yang didatangi (dekat)
      return `<div class="pmr ${kelas}" style="${letak(x, y, w, h)}"><div class="gdt" style="${g}">${Place(tutup ? 'lahan' : t.id)}</div>${ada.map((i, j) => `<div class="org ${j ? '' : 'on'}" style="${letak(lebar - l / 2 + (j ? (j === 1 ? -1 : 1) * l * .8 : 0), h - tk - (kelas === 'jauh' ? 26 : 0), l, tk)};z-index:${j ? 1 : 2}">${Art.full(S.players[i].c)}</div>`).join('')}<p class="jdt nm" style="--k:${c ? c.color : '#1d1d1f'}">${t.short}<small>${ket}</small></p></div>`; };
    const { kx, ky, sx, sy } = k.dekat, gw = Math.min(w - 12, sx * 2.35), gh = Math.min(h - 12, sy * 2.2), jepit = (v, b) => Math.max(6, Math.min(b, v));
    return `<div class="pgg sky-${fx || 'biasa'}">${scene}</div>${susun('jauh', 0, 0, w, h, letak(w * .06, h * .27, w * .88, h * .4), tk, w / 2)}${susun('dekat', jepit(kx - gw / 2, w - gw - 6), jepit(ky - gh / 2, h - gh - 6), gw, gh, letak(0, gh * .04, gw * .66, gh * .66), gh * .62, gw * .8)}`;
  }
  window.Tengah = { isi };
})();
