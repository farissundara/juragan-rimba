// Animasi dan suara. Semua efek berada di lapisan sendiri dan tidak mengubah jalannya permainan.
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ac = null; const FX = { sound: true };
  const layer = () => document.getElementById('fx');
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const run = (el, kf, o) => { if (!el.animate) { el.remove(); return; } el.animate(kf, { fill: 'both', ...o }).onfinish = () => el.remove(); };
  const add = (cls, x, y, html = '') => { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; layer().append(d); return d; };
  // bunyi ketukan pendek, tanpa musik
  function blip(f, at, len, type = 'triangle', v = .12) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }
  const SOUND = { tap: [[520, 0, .05]], step: [[240, 0, .05]], land: [[392, 0, .09], [587, .09, .18]], coin: [[1250, 0, .08], [1700, .07, .14]], build: [[170, 0, .09], [150, .13, .09], [760, .26, .16]], bad: [[230, 0, .16], [160, .14, .22]], news: [[660, 0, .1], [660, .14, .1], [880, .28, .2]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .3]] };
  FX.play = (k) => { if (!FX.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SOUND[k].forEach(([f, a, l]) => blip(f, a, l)); } catch (e) { /* tanpa suara pun jalan */ } };
  FX.snap = (S) => ({ p: S.players.map((q) => [q.cash, q.rep]), own: JSON.parse(JSON.stringify(S.own)), news: S.newsN || 0, baru: S.baru, hadiah: S.hadiah ? S.hadiah.n : 0, musim: S.musimN });
  FX.sparks = (el, n = 12, cols = ['#ffc62e', '#fff', '#e2447a', '#17b48c']) => { if (calm || !el) return; const [x, y] = mid(el);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28, d = 34 + Math.random() * 34, s = add('spark', x, y); s.style.background = cols[i % cols.length]; run(s, [{ transform: 'translate(-50%,-50%) scale(1.2)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0) rotate(200deg)` }], { duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)' }); } };
  FX.confetti = () => { if (calm) return; const c = ['#d62839', '#ffc62e', '#1479b8', '#2f9e58', '#e2447a', '#fff'];
    for (let i = 0; i < 70; i++) { const s = add('conf', Math.random() * innerWidth, -20); s.style.background = c[i % 6]; run(s, [{ transform: 'none' }, { transform: `translate(${Math.random() * 160 - 80}px,${innerHeight + 50}px) rotate(${Math.random() * 900}deg)` }], { duration: 1800 + Math.random() * 1700, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.7,1)' }); } };
  FX.hop = (tok) => { if (calm || !tok || !tok.animate) return; tok.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-46%)', offset: .45, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'none', offset: .8 }, { transform: 'scale(1.1,.9)', offset: .9 }, { transform: 'none' }], { duration: 380 }); };
  // berhenti di petak: cincin melebar, percikan, dan bunyi mendarat
  FX.land = (el) => { FX.play('land'); if (calm || !el) return; const [x, y] = mid(el);
    [0, 160].forEach((delay) => run(add('ring', x, y), [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }], { duration: 700, delay, easing: 'ease-out' })); FX.sparks(el, 14); };
  const pop = (el) => { if (!calm && el && el.animate) el.animate([{ transform: 'scale(.3) rotate(-6deg)' }, { transform: 'scale(1.25) rotate(3deg)', offset: .6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); };
  FX.toast = (K, img, ms = 3000) => { const md = document.querySelector('.stage'), at = md ? mid(md) : [innerWidth / 2, 300], d = add('toast', at[0], at[1], `<i>${img}</i><b></b><span></span>`); d.style.setProperty('--k', K.good ? '#0b6b41' : '#a3213a'); d.querySelector('b').textContent = K.t; d.querySelector('span').textContent = K.d;
    run(d, calm ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translate(-50%,-50%) rotateY(90deg) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotateY(0) scale(1.05)', opacity: 1, offset: .1 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .15 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .9 }, { transform: 'translate(-50%,-90%)', opacity: 0 }], { duration: ms }); FX.play('news'); };
  // bandingkan keadaan sebelum dan sesudah, lalu tampilkan bedanya
  FX.show = (a, S) => {
    if (!layer()) return; const pan = (i) => document.querySelector(`.p[data-v="${i}"]`), tile = (t) => document.querySelector(`.ptk[data-v="${t}"]`);
    const d = S.players.map((q, i) => a.p[i] ? q.cash - a.p[i][0] : 0); let snd = null;
    S.players.forEach((q, i) => { const el = pan(i); if (!el) return; const [x, y] = mid(el), rep = a.p[i] ? q.rep - a.p[i][1] : 0;
      const up = (txt, cls, k) => { const f = add('float ' + cls, x, y, txt); run(f, calm ? [{ opacity: 1 }, { opacity: 1 }] : [{ transform: 'translate(-50%,-20%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: 1500, delay: k * 260 }); };
      if (d[i]) { up((d[i] > 0 ? '+' : '-') + Math.abs(d[i]) + ' jt', d[i] > 0 ? 'plus' : 'min', 0); snd = snd || (d[i] > 0 ? 'coin' : 'bad'); }
      if (rep) up((rep > 0 ? '+' : '') + rep + ' percaya', rep > 0 ? 'rep' : 'min', d[i] ? 1 : 0); });
    const from = d.findIndex((x) => x < 0), to = d.findIndex((x) => x > 0);
    if (!calm && from >= 0 && to >= 0 && pan(from) && pan(to) && S.newsN === a.news) { const [x, y] = mid(pan(from)), [u, v] = mid(pan(to));
      for (let i = 0; i < 7; i++) run(add('coin', x, y), [{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: `translate(${(u - x) / 2 + (i - 3) * 9}px,${(v - y) / 2 - 60}px) scale(1.2)`, offset: .5 }, { transform: `translate(${u - x}px,${v - y}px) scale(.6)` }], { duration: 650, delay: i * 55, easing: 'ease-in-out' }); snd = 'coin'; }
    Object.keys(S.own).forEach((t) => { const o = a.own[t], n = S.own[t]; if (!o) { pop(tile(t)); FX.sparks(tile(t)); snd = 'build'; } else if (n.lv > o.lv) { pop(tile(t).querySelector('.plc')); FX.sparks(tile(t), 9, ['#ffc62e', '#fff']); snd = 'build'; } });
    if ((S.newsN || 0) !== a.news) FX.toast(Engine.newsOf(S.newsI, S.newsLv), Place('kabar')); else if (snd) FX.play(snd);
    if (S.hadiah && S.hadiah.n !== a.hadiah) { const h = S.hadiah, [c, q] = h.k === 'misi' ? Engine.HADIAH_MISI : Engine.HADIAH[h.k]; let k = 0; const tell = () => { const m = document.getElementById('modal'); if (!layer()) return; if (m && !m.hidden) { if (++k < 40) setTimeout(tell, 300); return; }
      FX.toast({ good: 1, t: h.k === 'misi' ? `Misi ${Engine.CHARS[S.players[h.i].c].name} selesai` : `${Engine.CHARS[S.players[h.i].c].name} menguasai ${h.name}`, d: `Hadiah Rp${c} jt dan kepercayaan naik ${q}. ${h.k === 'misi' ? h.name + '.' : h.k === 'baris' ? 'Bebas sewa dan bahan lebih murah di baris ini.' : 'Pengunjung dan tarif kelompok ini naik.'}` }, Place('hq'), 3200); FX.sparks(document.querySelector('.stage'), 22); }; setTimeout(tell, 500); }
    if (S.musimN !== a.musim) { const M = Engine.MUSIM[S.musimN]; setTimeout(() => { const m = document.getElementById('modal'); if (layer() && !(m && !m.hidden)) FX.toast({ good: 1, t: M.name + ' tiba', d: M.d }, Place({ ramadan: 'masjid', panen: 'sayur', libur: 'perahu' }[S.musimN]), 2600); }, (S.newsN || 0) !== a.news ? 2900 : 100); } else if (S.baru !== a.baru) setTimeout(() => { const m = document.getElementById('modal'); if (!layer() || (m && !m.hidden) || !tile(S.baru)) return; const t = Engine.B(S)[S.baru]; FX.toast({ good: 1, t: 'Toko baru dibuka', d: `${t.name}, harga Rp${t.price} jt. Siapa cepat dia dapat.` }, Place(t.id), 1900); pop(tile(S.baru)); FX.sparks(tile(S.baru)); }, (S.newsN || 0) !== a.news ? 2900 : 100);
  };
  window.FX = FX;
})();
