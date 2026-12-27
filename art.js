// Semua gambar: karakter hewan humanoid dan ikon petak, digambar sebagai SVG.
// ATURAN GAMBAR: makhluk bernyawa digambar tidak sempurna. Tanpa mata, alis, hidung, mulut, gigi,
// dan jari, dan kepala selalu terpisah dari badan. Bedakan karakter lewat siluet, warna, dan pakaian.
(function () {
  const line = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Kostum koleksi: mengganti warna baju dan menambah hiasan. Art.kos berisi pilihan tiap karakter.
  const KOS = {
    kebun: ['#5a9e3a', '#3f7a26', (L, R) => `<path d="M${L + 12} 150q0 -12 14 -12q0 13 -14 12zM${L + 10} 212h20v-16h-20z" fill="#cdeb9b"/>`],
    batik: ['#1f2a5c', '#141c40', (L, R) => [[L + 13, 158], [L + 15, 182], [L + 17, 206], [R - 13, 158], [R - 15, 182], [R - 17, 206]].map(([x, y]) => `<path d="M${x} ${y - 8}l7 8l-7 8l-7 -8z" fill="#f7c948"/><circle cx="${x}" cy="${y}" r="2.500" fill="#8a0f2a"/>`).join('')],
    emas: ['#f2bd2c', '#c98a00', (L, R) => `<path d="M${L + 6} 214Q100 226 ${R - 6} 214l-1 9Q100 235 ${L + 7} 223zM${L + 2} 140l14 -7l5 7l-19 9zM${R - 2} 140l-14 -7l-5 7l19 9z" fill="#fffaf0"/>`],
    jelajah: ['#b08a52', '#866436', (L, R) => `<path d="M${L + 9} 190h20v20h-20zM${R - 29} 190h20v20h-20z" fill="#d8b87f"/><path d="M${L + 9} 190h20v6h-20zM${R - 29} 190h20v6h-20z" fill="#5b3f1c"/>`],
  };
  let baju = null;
  // tubuh: celana, badan, lengan. w = lebar bahu
  const body = ({ w = 46, coat, shade, shirt, pants, fur, shoe = '#2b1a33', extra = '', pose = 'hip' }) => {
    const L = 100 - w, R = 100 + w, k0 = KOS[baju]; if (k0) { coat = k0[0]; shade = k0[1]; extra = k0[2](L, R) + extra; }
    const arm = (s) => { const x = s < 0 ? L : R, k = s;
      if (pose === 'hip' && s > 0) return line(`M${x - 6 * k} 152 L${x + 20 * k} 182 L${x - 10 * k} 202`, shade, 21) + `<circle cx="${x - 12 * k}" cy="203" r="11" fill="${fur}"/>`;
      if (pose === 'up' && s > 0) return line(`M${x - 6 * k} 154 L${x + 22 * k} 160 L${x + 24 * k} 118`, shade, 21) + `<circle cx="${x + 24 * k}" cy="110" r="13" fill="${fur}"/>`;
      return line(`M${x - 6 * k} 152 Q${x + 12 * k} 178 ${x + 5 * k} 206`, s > 0 ? shade : coat, 21) + `<circle cx="${x + 4 * k}" cy="214" r="11" fill="${fur}"/>`; };
    return `<path d="M${100 - w * .72} 214h${w * 1.44}l-4 62h-${w * .5}l-${w * .18}-42l-${w * .18} 42h-${w * .5}z" fill="${pants}"/>
    <path d="M${100 - w * .78} 268h${w * .66}v12h-${w * .8}q-2-9 ${w * .14}-12zM${100 + w * .78} 268h-${w * .66}v12h${w * .8}q2-9-${w * .14}-12z" fill="${shoe}"/>
    ${arm(-1)}${arm(1)}
    <path d="M${L - 3} 158L${L - 1} 140Q${L} 133 ${L + 9} 131L100 129L${R - 9} 131Q${R} 133 ${R + 1} 140L${R + 3} 158L${R - 8} 226Q100 236 ${L + 8} 226Z" fill="${coat}"/>
    <path d="M${R - 24} 130L${R - 9} 131Q${R} 133 ${R + 1} 140L${R + 3} 158L${R - 8} 226Q${R - 24} 231 ${R - 30} 230Q${R - 16} 180 ${R - 24} 130Z" fill="${shade}"/>
    <path d="M78 131L100 188L122 131Z" fill="${shirt}"/>${extra}`;
  };
  const A = {
    arga() {
      const m = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return `<circle cx="${(100 + Math.cos(a) * 50).toFixed(1)}" cy="${(80 + Math.sin(a) * 50).toFixed(1)}" r="19"/>`; }).join('');
      return [body({ w: 55, coat: '#c81d3a', shade: '#9c1230', shirt: '#fff6e5', pants: '#3a1f4a', fur: '#f2a93b',
        extra: '<path d="M93 136h14l5 40l-12 16l-12-16z" fill="#f7c948"/><path d="M78 131L64 146L96 200L100 188ZM122 131L136 146L104 200L100 188Z" fill="#8a0f2a"/><circle cx="100" cy="210" r="4" fill="#f7c948"/>' }),
      `<g fill="#a8431a">${m}<circle cx="100" cy="80" r="52"/></g><g fill="#c9591f" transform="translate(8 8) scale(.92)">${m}</g>
       <circle cx="62" cy="42" r="14" fill="#f2a93b"/><circle cx="138" cy="42" r="14" fill="#f2a93b"/><circle cx="62" cy="43" r="7" fill="#a8431a"/><circle cx="138" cy="43" r="7" fill="#a8431a"/>
       <path d="M60 74Q60 40 100 40Q140 40 140 74Q140 118 100 122Q60 118 60 74Z" fill="#f2a93b"/><path d="M118 43Q140 48 140 74Q140 112 108 121Q128 92 118 43Z" fill="#dc8c26"/>
       <path d="M86 41Q100 62 114 41Q100 34 86 41Z" fill="#c9591f"/>`]; },
    bimo() { return [body({ w: 60, coat: '#f4efe2', shade: '#d9cfb8', shirt: '#2a7f9e', pants: '#34506b', fur: '#8a5533', pose: 'side',
        extra: '<path d="M66 172h68l5 56q-39 12-78 0z" fill="#2a7f9e"/><path d="M66 172L74 134M134 172L126 134" stroke="#2a7f9e" stroke-width="8"/><path d="M84 192h32v18q-16 8-32 0z" fill="#1c5f78"/><path d="M92 184l6 14M106 182v16" stroke="#f7c948" stroke-width="4" stroke-linecap="round"/>' }),
      `<circle cx="56" cy="40" r="21" fill="#74442a"/><circle cx="144" cy="40" r="21" fill="#74442a"/><circle cx="56" cy="42" r="11" fill="#d39a6a"/><circle cx="144" cy="42" r="11" fill="#d39a6a"/>
       <path d="M44 82Q44 30 100 30Q156 30 156 82Q156 130 100 132Q44 130 44 82Z" fill="#96603a"/><path d="M126 35Q156 46 156 82Q156 124 112 131Q146 92 126 35Z" fill="#7b4a2b"/>
       <path d="M50 58Q60 12 100 10Q140 12 150 58Q100 40 50 58Z" fill="#f4efe2"/><path d="M122 13Q146 24 150 58Q138 53 126 51Q134 30 122 13Z" fill="#d9cfb8"/><path d="M48 62Q100 42 152 62L150 52Q100 34 50 52Z" fill="#2a7f9e"/>`]; },
    wira() { return [body({ w: 48, coat: '#4a41ad', shade: '#352d85', shirt: '#1f1a3d', pants: '#241d49', fur: '#aab2c5',
        extra: '<path d="M80 126h40v14q-20 10-40 0z" fill="#1f1a3d"/><path d="M78 131L68 144L97 196L100 188ZM122 131L132 144L103 196L100 188Z" fill="#6a60d6"/><path d="M58 186h30v40h-30z" fill="#f7efe0" transform="rotate(-8 72 206)"/><path d="M63 196h20M63 204h20M63 212h12" stroke="#4a41ad" stroke-width="3" transform="rotate(-8 72 206)"/>' }),
      `<path d="M50 74L48 10L88 44Z" fill="#7d86a0"/><path d="M150 74L152 10L112 44Z" fill="#666f8b"/><path d="M56 56L56 27L76 46Z" fill="#f0c3c3"/><path d="M144 56L144 27L124 46Z" fill="#dda9ad"/>
       <path d="M36 100L52 84L46 72Q54 36 100 36Q146 36 154 72L148 84L164 100L146 102L150 116L128 112L100 134L72 112L50 116L54 102Z" fill="#8d97b2"/>
       <path d="M122 39Q148 46 154 72L148 84L164 100L146 102L150 116L128 112L100 134Q136 92 122 39Z" fill="#717b98"/>
       <path d="M54 102L36 100L52 84Q70 104 100 108Q130 104 148 84L164 100L146 102L150 116L128 112L100 134L72 112L50 116Z" fill="#dfe4ee"/><path d="M100 36L90 40L100 66L110 40Z" fill="#dfe4ee"/>`]; },
    raras() { return [body({ w: 42, coat: '#f0a02c', shade: '#d27f12', shirt: '#fff6e5', pants: '#7a2f45', fur: '#c98550', pose: 'up',
        extra: '<path d="M64 134Q100 168 136 134L144 150Q100 194 56 150Z" fill="#8f2f4d"/><path d="M66 146l8 6M80 156l8 5M96 162h9M113 160l8-5M128 152l7-6" stroke="#f7c948" stroke-width="4" stroke-linecap="round"/><path d="M118 160L134 212L118 216L108 168Z" fill="#a83c5c"/>' }) +
        '<path d="M150 96h28l7-10v44l-7-9h-28z" fill="#fff6e5"/><path d="M150 96h-9v26h9z" fill="#8f2f4d"/>',
      `<g fill="none" stroke="#7b4b2a" stroke-width="7" stroke-linecap="round"><path d="M80 40Q72 20 56 6M72 24Q60 26 50 20M65 14Q68 6 66 0"/><path d="M120 40Q128 20 144 6M128 24Q140 26 150 20M135 14Q132 6 134 0"/></g>
       <path d="M62 62Q36 38 22 54Q30 80 62 78Z" fill="#b8733f"/><path d="M138 62Q164 38 178 54Q170 80 138 78Z" fill="#a4622f"/><path d="M58 66Q42 52 32 58Q40 72 58 73Z" fill="#f4cdb0"/><path d="M142 66Q158 52 168 58Q160 72 142 73Z" fill="#e3b595"/>
       <path d="M58 68Q58 34 100 34Q142 34 142 68Q140 96 122 116Q112 132 100 132Q88 132 78 116Q60 96 58 68Z" fill="#c98550"/><path d="M120 37Q142 46 142 68Q140 96 122 116Q114 130 102 132Q134 88 120 37Z" fill="#b16f3b"/>
       <g fill="#fbe6d0"><circle cx="100" cy="46" r="5"/><circle cx="85" cy="53" r="4"/><circle cx="115" cy="53" r="4"/><circle cx="100" cy="62" r="3.500"/></g>`]; },
    gora() { return [body({ w: 67, coat: '#1f8a55', shade: '#14683e', shirt: '#fff6e5', pants: '#3b3a4d', fur: '#4a4654', pose: 'hip',
        extra: '<path d="M78 131L66 134L88 226H112L134 134L122 131L100 170Z" fill="#fff6e5"/><path d="M100 160V228" stroke="#d9cfb8" stroke-width="3"/><path d="M44 216q56 18 112 0l-1 14q-55 16-110 0z" fill="#f7c948"/><path d="M50 168h26" stroke="#f7c948" stroke-width="6"/>' }),
      `<path d="M46 86Q40 22 100 12Q160 22 154 86Q152 132 100 134Q48 132 46 86Z" fill="#3f3b49"/><path d="M122 18Q160 34 154 86Q152 126 114 133Q152 84 122 18Z" fill="#2f2b38"/>
       <circle cx="44" cy="82" r="13" fill="#6d6675"/><circle cx="156" cy="82" r="13" fill="#5b5563"/>
       <path d="M58 78Q58 54 100 56Q142 54 142 78Q142 128 100 129Q58 128 58 78Z" fill="#8d8494"/><path d="M122 57Q142 60 142 78Q142 124 108 129Q132 96 122 57Z" fill="#7a7282"/>
       <path d="M47 62Q100 38 153 62L152 50Q100 26 48 50Z" fill="#f7c948"/>`]; },
    rubi() { return [body({ w: 46, coat: '#7a1f4d', shade: '#5a1238', shirt: '#fff6e5', pants: '#2b1636', fur: '#e8702a', pose: 'up',
        extra: '<path d="M78 131L66 146L97 200L100 188ZM122 131L134 146L103 200L100 188Z" fill="#a83c6c"/><path d="M90 134h20l-4 9 4 9H90l4-9z" fill="#f7c948"/>' }) +
        '<g fill="none" stroke="#6b4a00" stroke-width="4" stroke-linecap="round"><path d="M166 104V66M146 74L186 58M146 74l-8 16h16zM186 58l-8 16h16z"/></g><path d="M136 90h20q-2 9-10 9t-10-9zM176 74h20q-2 9-10 9t-10-9z" fill="#f7c948"/>',
      `<path d="M46 70L42 8L88 42Z" fill="#c9541a"/><path d="M154 70L158 8L112 42Z" fill="#ad4210"/><path d="M54 52L52 24L74 42Z" fill="#3a1d14"/><path d="M146 52L148 24L126 42Z" fill="#3a1d14"/>
       <path d="M34 92Q48 36 100 36Q152 36 166 92L140 108L100 136L60 108Z" fill="#e8702a"/><path d="M122 40Q152 50 166 92L140 108L100 136Q138 92 122 40Z" fill="#c9541a"/>
       <path d="M34 92Q62 100 100 104Q138 100 166 92L140 109L100 136L60 109Z" fill="#fff1df"/>`]; },
    timbun() { return [body({ w: 58, coat: '#c99a1a', shade: '#a27608', shirt: '#fff6e5', pants: '#4a3a5a', fur: '#e8a9a0', pose: 'side',
        extra: '<path d="M56 164Q100 150 144 164L148 224Q100 238 52 224Z" fill="#5b3a6b"/><g fill="#f7c948"><circle cx="100" cy="176" r="4"/><circle cx="100" cy="194" r="4"/><circle cx="100" cy="212" r="4"/></g><path d="M66 200q14 10 28-4" stroke="#f7c948" stroke-width="4" fill="none"/>' }) +
        '<path d="M146 204q-12 30-8 60q26 16 52 0q4-30-8-60z" fill="#b98a55"/><path d="M146 204q18 8 36 0l-6-12h-24z" fill="#8f6536"/><path d="M152 236h24M164 226v22" stroke="#6b4a25" stroke-width="5" stroke-linecap="round"/>',
      `<circle cx="46" cy="44" r="31" fill="#7c7488"/><circle cx="154" cy="44" r="31" fill="#696175"/><circle cx="46" cy="46" r="19" fill="#eab0ac"/><circle cx="154" cy="46" r="19" fill="#d99a98"/>
       <path d="M50 78Q52 34 100 34Q148 34 150 78Q146 112 100 134Q54 112 50 78Z" fill="#948ba0"/><path d="M122 37Q148 46 150 78Q146 112 100 134Q140 88 122 37Z" fill="#7c7488"/>
       <path d="M56 52Q58 22 100 20Q142 22 144 52Q100 36 56 52Z" fill="#c99a1a"/><path d="M52 58Q100 38 148 58L146 48Q100 30 54 48Z" fill="#5b3a6b"/>`]; },
    baron() { return [body({ w: 68, coat: '#2b1636', shade: '#1b0c24', shirt: '#e9e2f0', pants: '#1b0c24', fur: '#5f8f3a', pose: 'hip', shoe: '#5b2313',
        extra: '<path d="M78 131L52 148L94 214L100 188ZM122 131L148 148L106 214L100 188Z" fill="#7b2fb5"/><path d="M93 138h14l6 40-13 15-13-15z" fill="#e0213f"/><path d="M40 156Q100 236 160 156" stroke="#f7c948" stroke-width="7" fill="none" stroke-dasharray="11 5"/><circle cx="100" cy="206" r="17" fill="#f7c948"/><circle cx="100" cy="206" r="12" fill="#c98a00"/><path d="M94 212l12-12" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/><circle cx="95" cy="201" r="3" fill="#fffaf0"/><circle cx="105" cy="211" r="3" fill="#fffaf0"/>' }),
      `<path d="M66 34L70-22q30-10 60 0l4 56z" fill="#2b1636"/><path d="M118-25l12 3 4 56h-16z" fill="#1b0c24"/><path d="M67 18h66l1 16H66z" fill="#e0213f"/><path d="M90 15h20v20H90z" fill="#f7c948"/><path d="M95 20h10v10H95z" fill="#8a0f2a"/><path d="M42 34h116l-6 14q-52 9-104 0z" fill="#2b1636"/>
       <path d="M56 60L40 56L48 72L30 74L42 88L24 96L42 104L30 118L52 118L150 118L170 118L158 104L176 96L158 88L170 74L152 72L160 56L144 60Z" fill="#3c5f22"/>
       <path d="M56 66Q58 48 100 48Q142 48 144 66L152 98Q150 118 130 124Q122 138 100 138Q78 138 70 124Q50 118 48 98Z" fill="#6fa544"/><path d="M124 50Q143 54 144 66L152 98Q150 118 130 124Q122 138 106 138Q146 96 124 50Z" fill="#4f7a2e"/>
       <g fill="#3c5f22"><path d="M91 60l9-8 9 8-9 10zM91 82l9-8 9 8-9 10zM91 104l9-8 9 8-9 10zM69 72l8-7 8 7-8 9zM115 72l8-7 8 7-8 9zM64 96l8-7 8 7-8 9zM120 96l8-7 8 7-8 9z"/></g>`,
      // di belakang badan: jubah, ekor bersisik, tongkat emas
      '<path d="M150 236Q206 250 202 196Q198 166 214 150Q176 150 172 190Q170 214 140 212Z" fill="#5f8f3a"/><path d="M196 236l14 6-4-16 12-2-9-13 11-6-12-9 9-10-14-3z" fill="#3c5f22"/><path d="M36 122L6 262Q54 246 100 262Q146 246 194 262L164 122Q132 146 100 146Q68 146 36 122Z" fill="#8a0f2a"/><path d="M100 146Q132 146 164 122L194 262Q170 254 148 254z" fill="#5f0a1d"/>', 1.1]; },
  };
  // Garis tepi gelap: salinan bentuk yang sama di belakang, dengan garis lebih tebal.
  const edge = (h, w = 7) => `<g stroke="#241030" stroke-width="${w}" stroke-linejoin="round">${h.replace(/ opacity="[^"]*"/g, '').replace(/ stroke="[^"]*"/g, '').replace(/ stroke-dasharray="[^"]*"/g, '').replace(/ stroke-width="([\d.]+)"/g, (m, x) => ` stroke-width="${+x + w}"`)}</g>`;
  // batas bawah tiap kepala, supaya jaraknya ke badan selalu tipis tapi tetap terpisah
  const DAGU = { arga: 149, bimo: 132, wira: 134, raras: 132, gora: 134, rubi: 136, timbun: 134, baron: 138 };
  const full = (id, alt = '', kos) => { baju = kos || (window.Art.kos || {})[id] || null; const [b, h, back = '', big = 1] = A[id](), z = (id === 'rubi' ? .86 : .93), y = 119 - DAGU[id] * z, up = big > 1;
    return `<svg class="full" viewBox="${up ? '-14 -32 240 324' : '-6 -14 212 306'}" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}><ellipse cx="100" cy="282" rx="${up ? 104 : 72}" ry="8" fill="#241433" opacity=".25"/>${back ? edge(back) + back : ''}${edge(b)}${b}<g transform="translate(${(100 - 100 * z).toFixed(1)} ${y.toFixed(1)}) scale(${z})">${edge(h)}${h}</g></svg>`; };
  const head = (id) => { const h = A[id]()[1]; return `<svg class="head" viewBox="${id === 'baron' ? '8 -32 184 176' : '10 -12 180 158'}" aria-hidden="true">${edge(h, 8)}${h}</svg>`; };

  // ikon petak 24x24
  const I = {
    kopi: '<path d="M4 9h13v5a6 6 0 0 1-13 0zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>', dessert: '<path d="M5 12h14l-3 8H8zM6 12a6 6 0 0 1 12 0M12 6V3"/>',
    katering: '<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7M7 20h10"/>', sayur: '<path d="M12 21V11M12 13C6 13 4 9 4 5c5 0 8 3 8 8zM12 11c0-4 3-7 8-7 0 5-3 8-8 8"/>',
    ternak: '<path d="M12 4c4 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2-10 6-10zM9 13l2 2 2-2 2 2"/>', sangrai: '<path d="M7 5c6-3 13 4 10 12-6 4-14-4-10-12zM7 5c1 6 8 6 10 12"/>',
    konveksi: '<path d="M4 19h16M6 19v-6h9V6h4v13M9 13V7M7 7h4M9 16h4"/>', butik: '<path d="M8 4l4 3 4-3 5 4-3 4-1-1v9H7v-9l-1 1-3-4z"/>',
    sepatu: '<path d="M3 8v9h18v-3c0-2-5-2-8-7l-3 2c-2 1-5 1-7-1zM3 14h18"/>', desain: '<path d="M4 20l2-6L16 4l4 4L10 18zM13 7l4 4"/>',
    produksi: '<path d="M3 8h12v10H3zM15 12l6-3v8l-6-3M6 5h6"/>', agensi: '<path d="M4 10v5h4l9 4V6L8 10zM8 15v5h3v-4M20 10v5"/>',
    toko: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>', kasir: '<path d="M7 3h10v18H7zM10 6h4M10 11h.1M14 11h.1M10 15h.1M14 15h.1"/>',
    logistik: '<path d="M2 7h12v10H2zM14 11h4l4 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    peluang: '<path d="M9 17h6M10 20h4M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8"/>', tantangan: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    hq: '<path d="M4 21V9l8-6 8 6v12zM9 21v-6h6v6"/>', masjid: '<path d="M5 21v-8h14v8zM6 13c0-5 6-5 6-9 0 4 6 4 6 9M10 21v-3a2 2 0 0 1 4 0v3M2 21V9M22 21V9"/>',
    pasar: '<path d="M3 9l2-5h14l2 5M3 9c0 3 4 3 4.500 0 0 3 4.500 3 4.500 0 0 3 4.500 3 4.500 0 0 3 4.500 3 4.500 0M5 12v9h14v-9"/>', pajak: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  };
  const icon = (id) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[id]}</svg>`;
  window.Art = { full, head, icon, kos: {} };
})();
