// Animasi dan suara. Semua efek berada di lapisan sendiri dan tidak mengubah jalannya permainan.
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ac = null; const FX = { sound: true };
  const layer = () => document.getElementById('fx');
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const run = (el, kf, o) => { if (!el.animate) { el.remove(); return; } el.animate(kf, { fill: 'both', ...o }).onfinish = () => el.remove(); };
  const add = (cls, x, y, html = '') => { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; layer().append(d); return d; };
  // Bunyi benda sehari-hari yang dibuat langsung oleh browser: ketukan kayu, uang logam, kertas, palu, tepuk tangan. Tanpa musik dan tanpa berkas suara.
  let desis = null;
  const amplop = (t, len, v) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(ac.destination); return g; };
  // nada: [frekuensi awal, mulai, lama, keras, frekuensi akhir, bentuk]
  function nada([f, at, len, v = .12, f2 = f, bentuk = 'triangle']) { const o = ac.createOscillator(), t = ac.currentTime + at; o.type = bentuk; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + len); o.connect(amplop(t, len, v)); o.start(t); o.stop(t + len + .02); }
  // sapuan: desis yang disaring, [frekuensi tengah, mulai, lama, keras, frekuensi akhir, ketajaman]
  function sapu([f, at, len, v = .2, f2 = f, q = 1.2]) {
    if (!desis) { desis = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), t = ac.currentTime + at; s.buffer = desis; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + len); s.connect(b).connect(amplop(t, len, v)); s.start(t, Math.random() * .4, len + .02); }
  const palu = (at) => [[210, at, .07, .2, 90], [1900, at, .03, .04]], logam = (at, f = 2300) => [[f, at, .16, .05, f, 'sine'], [f * 1.51, at, .1, .03, f * 1.51, 'sine']];
  const tepuk = Array.from({ length: 26 }, (_, i) => [1100 + (i * 377) % 900, .35 + i * .062 + ((i * 7) % 5) * .012, .05, .16 * (1 - i / 34), 1100, .8]);
  const BUNYI = {
    tap: { n: [[620, 0, .035, .07, 420]] },
    step: { n: [[300, 0, .05, .11, 190]] },
    land: { n: [[190, 0, .12, .2, 95]], s: [[500, 0, .09, .12, 250]] },
    kartu: { s: [[1800, 0, .11, .16, 4200]] }, // kartu langkah ditarik
    beli: { n: [[700, 0, .05, .08, 520], ...logam(.09), ...logam(.17, 2700)], s: [[2600, .28, .16, .08, 900]] }, // kunci toko dan uang logam
    kuat: { n: [...palu(0), ...palu(.15), ...palu(.3)], s: [[3000, .42, .14, .06, 5200]] }, // palu tiga kali
    coin: { n: [...logam(0), ...logam(.08, 2650)] },
    keluar: { n: [[420, 0, .09, .09, 260]], s: [[1500, 0, .12, .1, 700]] }, // uang keluar
    bad: { n: [[200, 0, .2, .17, 85], [140, .16, .26, .15, 65]] },
    news: { s: [[1200, 0, .1, .14, 3000], [2600, .12, .16, .1, 1100]], n: [[900, .28, .07, .08, 1100]] }, // koran dibuka
    jurus: { s: [[400, 0, .32, .2, 5200]], n: [[260, .02, .3, .06, 1300, 'sine']] },
    sepakat: { s: [[900, 0, .07, .26, 700], [900, .13, .06, .18, 700]] }, // jabat tangan
    tolak: { n: [[260, 0, .07, .1, 210], [230, .1, .09, .1, 170]] },
    baik: { n: [[520, 0, .1, .07, 940, 'sine'], ...logam(.1, 3100)] },
    giliran: { n: [[480, 0, .05, .1, 400], [480, .11, .05, .08, 400]] }, // dua ketuk kayu
    selesai: { s: [[2400, 0, .09, .09, 900]] },
    win: { n: [[160, 0, .3, .24, 70], ...logam(.3, 2500), ...logam(.55, 2900), ...logam(.85, 3300)], s: [[600, 0, .4, .16, 5000], ...tepuk] }, // tepuk tangan warga
    kalah: { n: [[300, 0, .2, .08, 200]], s: tepuk.slice(0, 9).map((x) => [x[0], x[1] - .2, x[2], .08, x[4], x[5]]) },
  };
  FX.BUNYI = BUNYI;
  FX.play = (k) => { if (!FX.sound || !BUNYI[k]) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); (BUNYI[k].n || []).forEach(nada); (BUNYI[k].s || []).forEach(sapu); } catch (e) { /* tanpa suara pun jalan */ } };
  FX.snap = (S) => ({ p: S.players.map((q) => [q.cash, q.rep]), own: JSON.parse(JSON.stringify(S.own)), news: S.newsN || 0, baru: S.baru, hadiah: S.hadiah ? S.hadiah.n : 0, musim: S.musimN });
  FX.sparks = (el, n = 12, cols = ['#ffc62e', '#fff', '#e2447a', '#17b48c']) => { if (calm || !el) return; const [x, y] = mid(el);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28, d = 34 + Math.random() * 34, s = add('spark', x, y); s.style.background = cols[i % cols.length]; run(s, [{ transform: 'translate(-50%,-50%) scale(1.2)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0) rotate(200deg)` }], { duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)' }); } };
  FX.confetti = () => { if (calm) return; const c = ['#d62839', '#ffc62e', '#1479b8', '#2f9e58', '#e2447a', '#fff'];
    for (let i = 0; i < 70; i++) { const s = add('conf', Math.random() * innerWidth, -20); s.style.background = c[i % 6]; run(s, [{ transform: 'none' }, { transform: `translate(${Math.random() * 160 - 80}px,${innerHeight + 50}px) rotate(${Math.random() * 900}deg)` }], { duration: 1800 + Math.random() * 1700, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.7,1)' }); } };
  FX.hop = (tok) => { if (calm || !tok || !tok.animate) return; tok.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-46%)', offset: .45, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'none', offset: .8 }, { transform: 'scale(1.1,.9)', offset: .9 }, { transform: 'none' }], { duration: 380 }); };
  // berhenti di petak: cincin melebar, percikan, dan bunyi mendarat
  FX.land = (el) => { FX.play('land'); if (calm || !el) return; const [x, y] = mid(el);
    [0, 160].forEach((delay) => run(add('ring', x, y), [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }], { duration: 700, delay, easing: 'ease-out' })); FX.sparks(el, 14); };
  const pop = (el) => { if (!calm && el && el.classList.contains('pt')) return el.animate([{ scale: .6 }, { scale: 1.25, offset: .6 }, { scale: 1 }], { duration: 480, easing: 'ease-out' }); if (!calm && el && el.animate) el.animate([{ transform: 'scale(.3) rotate(-6deg)' }, { transform: 'scale(1.25) rotate(3deg)', offset: .6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); };
  FX.toast = (K, img, ms = 3000) => { const md = document.querySelector('.stage'), at = md ? mid(md) : [innerWidth / 2, 300], d = add('toast', at[0], at[1], `<i>${img}</i><b></b><span></span>`); d.style.setProperty('--k', K.good ? '#0b6b41' : '#a3213a'); d.querySelector('b').textContent = K.t; d.querySelector('span').textContent = K.d;
    run(d, calm ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translate(-50%,-50%) rotateY(90deg) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotateY(0) scale(1.05)', opacity: 1, offset: .1 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .15 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .9 }, { transform: 'translate(-50%,-90%)', opacity: 0 }], { duration: ms }); FX.play('news'); };
  // bandingkan keadaan sebelum dan sesudah, lalu tampilkan bedanya
  FX.show = (a, S, khas) => { // khas: bunyi aksi yang baru dilakukan, didahulukan dari bunyi uang
    if (!layer()) return; const pan = (i) => document.querySelector(`.p[data-v="${i}"]`), tile = (t) => document.querySelector(`.ptk[data-v="${t}"]`);
    const d = S.players.map((q, i) => a.p[i] ? q.cash - a.p[i][0] : 0); let snd = null;
    S.players.forEach((q, i) => { const el = pan(i); if (!el) return; const [x, y] = mid(el), rep = a.p[i] ? q.rep - a.p[i][1] : 0;
      const up = (txt, cls, k) => { const f = add('float ' + cls, x, y, txt); run(f, calm ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translate(-50%,-20%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: 1500, delay: k * 260 }); };
      if (d[i]) { up((d[i] > 0 ? '+' : '-') + Math.abs(d[i]) + ' jt', d[i] > 0 ? 'plus' : 'min', 0); snd = snd || (d[i] > 0 ? 'coin' : 'keluar'); }
      if (rep) up((rep > 0 ? '+' : '') + rep + ' percaya', rep > 0 ? 'rep' : 'min', d[i] ? 1 : 0); });
    const from = d.findIndex((x) => x < 0), to = d.findIndex((x) => x > 0);
    if (!calm && from >= 0 && to >= 0 && pan(from) && pan(to) && S.newsN === a.news) { const [x, y] = mid(pan(from)), [u, v] = mid(pan(to));
      for (let i = 0; i < 7; i++) run(add('coin', x, y), [{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: `translate(${(u - x) / 2 + (i - 3) * 9}px,${(v - y) / 2 - 60}px) scale(1.2)`, offset: .5 }, { transform: `translate(${u - x}px,${v - y}px) scale(.6)` }], { duration: 650, delay: i * 55, easing: 'ease-in-out' }); snd = 'coin'; }
    Object.keys(S.own).forEach((t) => { const o = a.own[t], n = S.own[t]; if (!o) { pop(tile(t)); FX.sparks(tile(t)); snd = 'beli'; } else if (n.lv > o.lv) { pop(tile(t).querySelector('.plc') || tile(t)); FX.sparks(tile(t), 9, ['#ffc62e', '#fff']); snd = 'kuat'; } });
    if ((S.newsN || 0) !== a.news) FX.toast(Engine.newsOf(S.newsI, S.newsLv), Place('kabar')); else if (khas || snd) FX.play(khas || snd);
    if (S.hadiah && S.hadiah.n !== a.hadiah) { const h = S.hadiah, [c, q] = h.k === 'misi' ? Engine.HADIAH_MISI : Engine.HADIAH[h.k]; let k = 0; const tell = () => { const m = document.getElementById('modal'); if (!layer()) return; if (m && !m.hidden) { if (++k < 40) setTimeout(tell, 300); return; }
      FX.toast({ good: 1, t: h.k === 'misi' ? `Misi ${Engine.CHARS[S.players[h.i].c].name} selesai` : `${Engine.CHARS[S.players[h.i].c].name} menguasai ${h.name}`, d: `Hadiah Rp${c} jt dan kepercayaan naik ${q}. ${h.k === 'misi' ? h.name + '.' : h.k === 'baris' ? 'Bebas sewa dan bahan lebih murah di baris ini.' : 'Pengunjung dan tarif kelompok ini naik.'}` }, Place('hq'), 3200); FX.sparks(document.querySelector('.stage'), 22); }; setTimeout(tell, 500); }
    if (S.musimN !== a.musim) { const M = Engine.MUSIM[S.musimN]; setTimeout(() => { const m = document.getElementById('modal'); if (layer() && !(m && !m.hidden)) FX.toast({ good: 1, t: M.name + ' tiba', d: M.d }, Place({ ramadan: 'masjid', panen: 'sayur', libur: 'perahu' }[S.musimN]), 2600); }, (S.newsN || 0) !== a.news ? 2900 : 100); } else if (S.baru !== a.baru) setTimeout(() => { const m = document.getElementById('modal'); if (!layer() || (m && !m.hidden) || !tile(S.baru)) return; const t = Engine.B(S)[S.baru]; FX.toast({ good: 1, t: 'Toko baru dibuka', d: `${t.name}, harga Rp${t.price} jt. Siapa cepat dia dapat.` }, Place(t.id), 1900); pop(tile(S.baru)); FX.sparks(tile(S.baru)); }, (S.newsN || 0) !== a.news ? 2900 : 100);
  };
  window.FX = FX;
})();
