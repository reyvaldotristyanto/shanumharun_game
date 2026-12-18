/* Monster partner orisinal bergaya anime (SVG).
   Tahap 0 = telur, 1 = bayi, 2 = remaja, 3 = bentuk akhir.
   Garis: Embun > Tirta > Samudra (air), Tunas > Dahan > Rimba (hutan), Kabut > Mega > Guntur (badai). */
(function () {
  "use strict";

  const OL = "#1C1838";

  const PALET = {
    embun: {
      base: "#5CC8FA",
      shade: "#2477D6",
      light: "#C9EEFF",
      perut: "#EAF8FF",
      aksen: "#FFC93C",
      iris: "#0D47A1",
      iris2: "#40C4FF",
      aura: "#80D8FF",
      permata: "#29B6F6",
    },
    tunas: {
      base: "#8FD86C",
      shade: "#3C9A49",
      light: "#DDF7C9",
      perut: "#F3FBEA",
      aksen: "#FF7EB3",
      iris: "#1B5E20",
      iris2: "#C6FF00",
      aura: "#B2FF59",
      permata: "#64DD17",
    },
    awan: {
      base: "#B6A0FA",
      shade: "#6C4FD6",
      light: "#EFE9FF",
      perut: "#F7F4FF",
      aksen: "#FFD54F",
      iris: "#4527A0",
      iris2: "#FFD740",
      aura: "#B388FF",
      permata: "#FFD740",
    },
    bara: {
      base: "#FF9A57",
      shade: "#E0531C",
      light: "#FFD9BD",
      perut: "#FFF1E3",
      aksen: "#FFC02E",
      iris: "#B71C1C",
      iris2: "#FFB300",
      aura: "#FFAB40",
      permata: "#FF3D00",
    },
    kerlip: {
      base: "#6573D1",
      shade: "#283593",
      light: "#C5CAE9",
      perut: "#E8EAF6",
      aksen: "#FFD740",
      iris: "#1A237E",
      iris2: "#80D8FF",
      aura: "#8C9EFF",
      permata: "#FFD740",
    },
    baut: {
      base: "#B8C7D1",
      shade: "#6F8796",
      light: "#EEF3F6",
      perut: "#DCE5EA",
      aksen: "#FF7043",
      iris: "#0D47A1",
      iris2: "#4FC3F7",
      aura: "#80D8FF",
      permata: "#29B6F6",
    },
  };

  function palet(p) {
    return (
      PALET[p.id] || {
        base: p.warna,
        shade: p.warnaGelap,
        light: "#ffffff",
        perut: "#ffffff",
        aksen: "#FFD54F",
        iris: p.warnaGelap,
        iris2: p.warna,
        aura: p.warna,
        permata: p.warna,
      }
    );
  }

  const cermin = (s) => `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

  function defs(k, c) {
    return `<defs>
      <linearGradient id="c-${k}" x1=".15" y1="0" x2=".85" y2="1">
        <stop offset="0" stop-color="${c.light}"/><stop offset=".2" stop-color="${c.light}"/>
        <stop offset=".2" stop-color="${c.base}"/><stop offset=".64" stop-color="${c.base}"/>
        <stop offset=".64" stop-color="${c.shade}"/><stop offset="1" stop-color="${c.shade}"/>
      </linearGradient>
      <linearGradient id="i-${k}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#100C2C"/><stop offset=".42" stop-color="${c.iris}"/><stop offset="1" stop-color="${c.iris2}"/>
      </linearGradient>
      <radialGradient id="a-${k}" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${c.aura}" stop-opacity=".75"/><stop offset=".6" stop-color="${c.aura}" stop-opacity=".25"/><stop offset="1" stop-color="${c.aura}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="t-${k}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFFDF5"/><stop offset=".55" stop-color="#FFF3D6"/><stop offset="1" stop-color="#F2D9A8"/>
      </linearGradient>
    </defs>`;
  }

  /* ---------- Bagian wajah ---------- */
  function mataKiri(ex, ey, s, k, garang, kulit) {
    const w = 11 * s,
      h = 14 * s;
    const ix = ex + 2.2 * s,
      iy = ey + 2 * s;
    let g = `<ellipse cx="${ex}" cy="${ey}" rx="${w}" ry="${h}" fill="#fff" stroke="${OL}" stroke-width="${2 * s}"/>`;
    g += `<ellipse cx="${ix}" cy="${iy}" rx="${w * 0.74}" ry="${h * 0.8}" fill="url(#i-${k})"/>`;
    g += `<ellipse cx="${ix + 0.6 * s}" cy="${iy + 1.2 * s}" rx="${w * 0.32}" ry="${h * 0.38}" fill="#0B0820"/>`;
    g += `<ellipse cx="${ix - 3.3 * s}" cy="${iy - 5 * s}" rx="${3.7 * s}" ry="${4.6 * s}" fill="#fff"/>`;
    g += `<circle cx="${ix + 3.6 * s}" cy="${iy + 5.6 * s}" r="${1.9 * s}" fill="#fff" opacity=".9"/>`;
    if (garang) {
      g += `<path d="M${ex - w - 3} ${ey - h - 4} L${ex + w + 4} ${ey - h - 4} L${ex + w + 4} ${ey - h * 0.05} Q${ex} ${ey - h * 0.6} ${ex - w - 3} ${ey - h * 0.62} Z" fill="${kulit}"/>`;
      g += `<path d="M${ex - w - 1} ${ey - h * 0.56} Q${ex} ${ey - h * 0.66} ${ex + w + 1} ${ey - h * 0.1}" stroke="${OL}" stroke-width="${4.2 * s}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${ex - w - 3} ${ey - h - 5} L${ex + w + 3} ${ey - h * 0.62}" stroke="${OL}" stroke-width="${4.6 * s}" stroke-linecap="round"/>`;
    } else {
      g += `<path d="M${ex - w - 1.2 * s} ${ey - 1.5 * s} Q${ex - w * 0.7} ${ey - h - 2.4 * s} ${ex + w * 0.2} ${ey - h - 1.2 * s} Q${ex + w * 0.85} ${ey - h - 0.4 * s} ${ex + w + 0.6 * s} ${ey - h * 0.4}" stroke="${OL}" stroke-width="${3.8 * s}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${ex - w - 1.2 * s} ${ey - 1.5 * s} l${-4.5 * s} ${-3.5 * s}" stroke="${OL}" stroke-width="${3 * s}" stroke-linecap="round"/>`;
    }
    return g;
  }

  function mata(cy, jarak, s, k, garang, kulit) {
    const kiri = mataKiri(100 - jarak, cy, s, k, garang, kulit);
    return kiri + cermin(kiri);
  }

  function pipi(cy, jarak) {
    return (
      `<ellipse cx="${100 - jarak - 8}" cy="${cy + 15}" rx="7" ry="4" fill="#FF7FA8" opacity=".6"/>` +
      `<ellipse cx="${100 + jarak + 8}" cy="${cy + 15}" rx="7" ry="4" fill="#FF7FA8" opacity=".6"/>`
    );
  }

  function mulutLucu(x, y) {
    return `<path d="M${x - 7} ${y} Q${x - 3.5} ${y + 5} ${x} ${y} Q${x + 3.5} ${y + 5} ${x + 7} ${y}" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function mulutTaring(x, y, lebar = 1) {
    const w = 9 * lebar;
    return (
      `<path d="M${x - w} ${y} Q${x} ${y + 2} ${x + w} ${y} Q${x + w * 0.65} ${y + 11} ${x} ${y + 11.5} Q${x - w * 0.65} ${y + 11} ${x - w} ${y} Z" fill="#7A1631" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<ellipse cx="${x + 1}" cy="${y + 8.6}" rx="${w * 0.48}" ry="2.8" fill="#FF6F91"/>` +
      `<path d="M${x - w * 0.62} ${y + 0.8} L${x - w * 0.22} ${y + 1.2} L${x - w * 0.42} ${y + 5.4} Z" fill="#fff"/>`
    );
  }

  function paruh(x, y, besar = 1) {
    const w = 8 * besar,
      h = 9 * besar;
    return (
      `<path d="M${x - w} ${y} Q${x} ${y - 3} ${x + w} ${y} Q${x + w * 0.3} ${y + h * 0.6} ${x} ${y + h} Q${x - w * 0.3} ${y + h * 0.6} ${x - w} ${y} Z" fill="#FFA94D" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${x - w * 0.7} ${y + 1.2} Q${x} ${y + 3.4} ${x + w * 0.7} ${y + 1.2}" stroke="#E8590C" stroke-width="1.6" fill="none"/>`
    );
  }

  /* ---------- Bentuk dasar ---------- */
  const isi = (k) =>
    `fill="url(#c-${k})" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"`;

  function daun(x, y, sudut, p, warnaIsi, garis = OL, tebal = 3) {
    return (
      `<g transform="translate(${x} ${y}) rotate(${sudut})"><path d="M0 0 C${p * 0.3} ${-p * 0.4} ${p * 0.75} ${-p * 0.34} ${p} 0 C${p * 0.75} ${p * 0.34} ${p * 0.3} ${p * 0.4} 0 0 Z" fill="${warnaIsi}" stroke="${garis}" stroke-width="${tebal}" stroke-linejoin="round"/>` +
      `<path d="M${p * 0.08} 0 L${p * 0.82} 0" stroke="${garis}" stroke-width="1.6" opacity=".5"/></g>`
    );
  }

  function sirip(x, y, sudut, L, k, sinar = true) {
    let s = `<g transform="translate(${x} ${y}) rotate(${sudut})"><path d="M0 -10 Q${L * 0.4} ${-L * 0.52} ${L} ${-L * 0.5} Q${L * 0.72} ${-L * 0.3} ${L * 0.86} ${-L * 0.08} Q${L * 0.6} ${L * 0.05} ${L * 0.72} ${L * 0.26} Q${L * 0.36} ${L * 0.24} 0 12 Z" ${isi(k)}/>`;
    if (sinar)
      s += `<path d="M4 -2 L${L * 0.72} ${-L * 0.36} M4 2 L${L * 0.62} ${-L * 0.06} M4 6 L${L * 0.5} ${L * 0.16}" stroke="${OL}" stroke-width="1.6" opacity=".45"/>`;
    return s + "</g>";
  }

  function ranting(d, tebal = 6) {
    return (
      `<path d="${d}" stroke="${OL}" stroke-width="${tebal + 3.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" stroke="#8D6E63" stroke-width="${tebal}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    );
  }

  function bunga(x, y, r, warna) {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const a = ((i * 72 - 90) * Math.PI) / 180;
      s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${r * 0.78}" fill="${warna}" stroke="${OL}" stroke-width="1.8"/>`;
    }
    return (
      s +
      `<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#FFE066" stroke="${OL}" stroke-width="1.6"/>`
    );
  }

  function kilau(x, y, r, warna = "#FFF59D") {
    return `<path d="M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z" fill="${warna}" stroke="${OL}" stroke-width="1.2"/>`;
  }

  function petir(x, y, s, sudut = 0) {
    return `<path d="M0 0 L10 -2 L4 12 L13 10 L-2 34 L3 17 L-6 18 Z" transform="translate(${x} ${y}) rotate(${sudut}) scale(${s})" fill="#FFE34D" stroke="${OL}" stroke-width="${2.4 / s}" stroke-linejoin="round"/>`;
  }

  function tetes(x, y, r, isiWarna, garis = OL) {
    return `<path d="M${x} ${y - r * 1.7} C${x + r * 0.4} ${y - r * 0.8} ${x + r} ${y - r * 0.3} ${x + r} ${y + r * 0.2} A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2} C${x - r} ${y - r * 0.3} ${x - r * 0.4} ${y - r * 0.8} ${x} ${y - r * 1.7} Z" fill="${isiWarna}" stroke="${garis}" stroke-width="2"/>`;
  }

  function permataDada(x, y, c, r = 9) {
    return (
      `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#FFC93C" stroke="${OL}" stroke-width="2.6"/>` +
      `<path d="M${x} ${y - r} L${x + r * 0.85} ${y} L${x} ${y + r} L${x - r * 0.85} ${y} Z" fill="${c.permata}" stroke="${OL}" stroke-width="2"/>` +
      `<path d="M${x - r * 0.3} ${y - r * 0.45} L${x} ${y - r * 0.75} L${x + r * 0.25} ${y - r * 0.4}" fill="#fff" opacity=".85"/>`
    );
  }

  const aura = (k, cy = 108, r = 96) =>
    `<circle cx="100" cy="${cy}" r="${r}" fill="url(#a-${k})"/>`;

  /* ---------- Kerangka tubuh per tahap ---------- */
  function tubuhBayi(k, c) {
    return (
      `<ellipse cx="80" cy="179" rx="15" ry="8" fill="${c.shade}" stroke="${OL}" stroke-width="3.2"/>` +
      `<ellipse cx="120" cy="179" rx="15" ry="8" fill="${c.shade}" stroke="${OL}" stroke-width="3.2"/>` +
      `<circle cx="100" cy="128" r="50" ${isi(k)}/>` +
      `<ellipse cx="100" cy="152" rx="27" ry="18" fill="${c.perut}" opacity=".9"/>`
    );
  }

  function badanRemaja(k, c) {
    return (
      `<ellipse cx="82" cy="180" rx="16" ry="8.5" fill="${c.shade}" stroke="${OL}" stroke-width="3.2"/>` +
      `<ellipse cx="118" cy="180" rx="16" ry="8.5" fill="${c.shade}" stroke="${OL}" stroke-width="3.2"/>` +
      `<ellipse cx="100" cy="150" rx="33" ry="29" ${isi(k)}/>` +
      `<ellipse cx="100" cy="157" rx="20" ry="18" fill="${c.perut}"/>`
    );
  }
  function lenganRemaja(k) {
    const l = `<ellipse cx="68" cy="148" rx="10" ry="15" transform="rotate(28 68 148)" ${isi(k)}/>`;
    return l + cermin(l);
  }
  const kepalaRemaja = (k) => `<circle cx="100" cy="90" r="43" ${isi(k)}/>`;

  function badanAkhir(k, c) {
    return (
      `<ellipse cx="79" cy="177" rx="18" ry="10" fill="${c.shade}" stroke="${OL}" stroke-width="3.4"/>` +
      `<ellipse cx="121" cy="177" rx="18" ry="10" fill="${c.shade}" stroke="${OL}" stroke-width="3.4"/>` +
      `<path d="M66 122 Q60 160 76 172 L124 172 Q140 160 134 122 Q100 106 66 122 Z" ${isi(k)}/>` +
      `<path d="M82 134 Q100 128 118 134 Q120 158 100 166 Q80 158 82 134 Z" fill="${c.perut}"/>`
    );
  }
  function lenganAkhir(k, cakar = true) {
    let l = `<path d="M70 124 Q48 128 46 152 Q50 164 60 160 Q62 144 74 140 Z" ${isi(k)}/>`;
    if (cakar)
      l += `<path d="M47 156 l-5 6 M52 160 l-3 7 M57 161 l0 7" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`;
    return l + cermin(l);
  }
  const kepalaAkhir = (k) => `<circle cx="100" cy="78" r="38" ${isi(k)}/>`;

  /* ---------- Garis air: Embun > Tirta > Samudra ---------- */
  function embun(k, c, t) {
    let s = "";
    if (t === 1) {
      s += `<path d="M140 156 Q162 158 170 140 Q174 158 166 170 Q176 172 182 184 Q160 182 144 170 Z" ${isi(k)}/>`;
      s += tetes(100, 78, 15, `url(#c-${k})`);
      s += tubuhBayi(k, c);
      s += sirip(58, 112, 205, 34, k) + cermin(sirip(58, 112, 205, 34, k));
      s +=
        mata(124, 20, 1.08, k, false, c.base) +
        pipi(124, 20) +
        mulutLucu(100, 147);
    } else if (t === 2) {
      s +=
        `<path d="M120 166 C150 182 172 166 174 140" stroke="${OL}" stroke-width="21" fill="none" stroke-linecap="round"/>` +
        `<path d="M120 166 C150 182 172 166 174 140" stroke="${c.base}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
      s += sirip(174, 140, -80, 34, k);
      s += badanRemaja(k, c) + lenganRemaja(k);
      s +=
        sirip(66, 150, 150, 18, k, false) +
        cermin(sirip(66, 150, 150, 18, k, false));
      s += `<path d="M84 54 C86 24 122 16 132 38 C120 30 108 34 108 50 Z" ${isi(k)}/>`;
      s += kepalaRemaja(k);
      s += sirip(62, 84, 200, 42, k) + cermin(sirip(62, 84, 200, 42, k));
      s += `<path d="M90 140 Q100 146 110 140 M88 152 Q100 158 112 152" stroke="${c.shade}" stroke-width="2" fill="none" opacity=".6"/>`;
      s += mata(90, 18, 0.98, k, false, c.base) + mulutTaring(100, 108, 0.8);
    } else {
      s += aura(k);
      s += `<ellipse cx="100" cy="182" rx="76" ry="11" fill="none" stroke="${c.aura}" stroke-width="4" opacity=".8"/>`;
      s +=
        `<path d="M126 160 C160 178 186 160 184 126" stroke="${OL}" stroke-width="25" fill="none" stroke-linecap="round"/>` +
        `<path d="M126 160 C160 178 186 160 184 126" stroke="${c.base}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
      s += sirip(184, 128, -84, 46, k);
      s += `<path d="M76 46 C70 14 92 2 110 10 C98 14 94 24 98 36 C106 18 128 12 140 24 C124 26 118 38 120 50 Z" ${isi(k)}/>`;
      s += badanAkhir(k, c) + lenganAkhir(k, false);
      s +=
        sirip(54, 136, 200, 26, k, false) +
        cermin(sirip(54, 136, 200, 26, k, false));
      const bahu = `<path d="M58 116 Q66 98 90 108 Q80 112 78 124 Q66 128 58 116 Z" fill="${c.shade}" stroke="${OL}" stroke-width="3"/><path d="M62 114 Q70 104 84 109" stroke="#FFC93C" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += bahu + cermin(bahu);
      s += permataDada(100, 142, c);
      s += kepalaAkhir(k);
      s += sirip(66, 72, 196, 50, k) + cermin(sirip(66, 72, 196, 50, k));
      s += mata(80, 16, 0.92, k, true, c.base) + mulutTaring(100, 96, 0.85);
      s +=
        tetes(28, 60, 6, c.light) +
        tetes(172, 52, 5, c.light) +
        tetes(38, 118, 4, c.light);
      s += kilau(30, 30, 7) + kilau(170, 92, 6);
    }
    return s;
  }

  /* ---------- Garis hutan: Tunas > Dahan > Rimba ---------- */
  function tunas(k, c, t) {
    let s = "";
    const hijauTua = "#2F7D35";
    if (t === 1) {
      s += daun(140, 162, -20, 34, c.base);
      s +=
        daun(62, 98, 212, 36, `url(#c-${k})`) +
        cermin(daun(62, 98, 212, 36, `url(#c-${k})`));
      s += tubuhBayi(k, c);
      s += `<circle cx="66" cy="132" r="4" fill="${c.light}"/><circle cx="72" cy="146" r="3" fill="${c.light}"/><circle cx="134" cy="132" r="4" fill="${c.light}"/><circle cx="128" cy="146" r="3" fill="${c.light}"/>`;
      s += ranting("M100 80 Q98 66 100 56", 4);
      s +=
        daun(100, 58, 205, 26, "#7CCB52") + daun(100, 58, -25, 26, "#7CCB52");
      s +=
        mata(124, 20, 1.08, k, false, c.base) +
        pipi(124, 20) +
        mulutLucu(100, 147);
    } else if (t === 2) {
      s += daun(124, 162, -30, 44, c.base) + daun(130, 166, -2, 36, "#6FBF4A");
      s += badanRemaja(k, c);
      s += `<path d="M70 126 Q100 140 130 126 Q132 136 122 140 Q100 150 78 140 Q68 136 70 126 Z" fill="${hijauTua}" stroke="${OL}" stroke-width="3"/>`;
      s += daun(112, 134, 60, 22, "#5DB045");
      s += lenganRemaja(k);
      const tanduk = "M84 60 Q78 40 66 26 M76 42 Q66 40 58 44";
      s += ranting(tanduk) + cermin(ranting(tanduk));
      s +=
        daun(66, 26, 230, 18, "#7CCB52") +
        cermin(daun(66, 26, 230, 18, "#7CCB52"));
      s +=
        daun(58, 44, 190, 14, "#7CCB52") +
        cermin(daun(58, 44, 190, 14, "#7CCB52"));
      s += kepalaRemaja(k);
      s +=
        daun(64, 80, 205, 40, `url(#c-${k})`) +
        cermin(daun(64, 80, 205, 40, `url(#c-${k})`));
      s += mata(90, 18, 0.98, k, false, c.base) + mulutTaring(100, 108, 0.8);
    } else {
      s += aura(k);
      s += `<path d="M64 112 Q36 146 40 186 Q52 176 60 186 Q70 176 80 186 Q90 176 100 186 Q110 176 120 186 Q130 176 140 186 Q148 176 160 186 Q164 146 136 112 Z" fill="${hijauTua}" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/>`;
      s += badanAkhir(k, c) + lenganAkhir(k);
      const bahu = `<path d="M56 118 Q62 98 90 106 Q82 114 80 126 Q64 130 56 118 Z" fill="#8D6E63" stroke="${OL}" stroke-width="3"/><path d="M62 116 Q70 108 82 110 M64 122 Q72 116 80 118" stroke="#5D4037" stroke-width="1.8" fill="none"/>`;
      s += bahu + cermin(bahu);
      s += permataDada(100, 144, c);
      const tanduk =
        "M86 46 Q78 26 62 12 M76 30 Q60 30 48 34 M70 22 Q68 10 72 2";
      s += ranting(tanduk, 6.5) + cermin(ranting(tanduk, 6.5));
      s +=
        daun(48, 34, 200, 16, "#7CCB52") +
        cermin(daun(48, 34, 200, 16, "#7CCB52"));
      s += bunga(62, 12, 5, c.aksen) + cermin(bunga(62, 12, 5, c.aksen));
      s += bunga(72, 4, 3.6, "#FFFFFF") + cermin(bunga(72, 4, 3.6, "#FFFFFF"));
      s += kepalaAkhir(k);
      s +=
        daun(68, 68, 205, 42, `url(#c-${k})`) +
        cermin(daun(68, 68, 205, 42, `url(#c-${k})`));
      s += mata(80, 16, 0.92, k, true, c.base) + mulutTaring(100, 96, 0.85);
      s +=
        daun(26, 70, -30, 14, "#9CCC65") +
        daun(170, 120, 40, 12, "#9CCC65") +
        daun(176, 40, 160, 12, "#9CCC65");
      s += kilau(30, 120, 6) + kilau(166, 70, 7);
    }
    return s;
  }

  /* ---------- Garis badai: Kabut > Mega > Guntur ---------- */
  /* Sayap kiri berupa kipas bulu dari bahu (x, y). Sayap kanan dibuat dengan cermin(). */
  function sayap(k, c, x, y, skala, kilat) {
    const sudut = [-190, -172, -154, -136, -118];
    const panjang = [50, 62, 68, 66, 58];
    let s = `<g transform="translate(${x} ${y}) scale(${skala})">`;
    sudut.forEach((a, i) => {
      const isiBulu = i % 2 ? c.light : `url(#c-${k})`;
      s += bulu(0, 0, a, panjang[i], isiBulu, kilat ? c.aksen : c.shade, 0.26);
    });
    if (kilat) s += petir(-44, -40, 0.55, 30);
    return (
      s +
      `<circle cx="0" cy="0" r="9" fill="${c.base}" stroke="${OL}" stroke-width="3"/></g>`
    );
  }
  function bulu(x, y, sudut, p, isiWarna, ujung, lebar = 0.22) {
    const w = p * lebar;
    return (
      `<g transform="translate(${x} ${y}) rotate(${sudut})"><path d="M0 0 C${p * 0.3} ${-w} ${p * 0.8} ${-w * 0.82} ${p} 0 C${p * 0.8} ${w * 0.82} ${p * 0.3} ${w} 0 0 Z" fill="${isiWarna}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>` +
      (ujung
        ? `<path d="M${p * 0.62} ${-p * 0.12} C${p * 0.8} ${-p * 0.1} ${p * 0.95} ${-p * 0.03} ${p} 0 C${p * 0.9} ${p * 0.05} ${p * 0.78} ${p * 0.1} ${p * 0.62} ${p * 0.12} Z" fill="${ujung}"/>`
        : "") +
      "</g>"
    );
  }

  function awan(k, c, t) {
    let s = "";
    if (t === 1) {
      s += bulu(138, 164, -20, 28, c.light) + bulu(140, 170, 5, 24, c.light);
      const sayapKecil = `<circle cx="52" cy="128" r="14" ${isi(k)}/><circle cx="46" cy="144" r="11" ${isi(k)}/>`;
      s += sayapKecil + cermin(sayapKecil);
      s += `<circle cx="86" cy="82" r="13" fill="${c.light}" stroke="${OL}" stroke-width="3"/><circle cx="102" cy="74" r="15" fill="${c.light}" stroke="${OL}" stroke-width="3"/><circle cx="116" cy="84" r="11" fill="${c.light}" stroke="${OL}" stroke-width="3"/>`;
      s += tubuhBayi(k, c);
      s +=
        mata(122, 20, 1.08, k, false, c.base) +
        pipi(122, 20) +
        paruh(100, 140, 0.9);
    } else if (t === 2) {
      s +=
        bulu(126, 164, -30, 40, c.base, c.aksen) +
        bulu(128, 170, -5, 34, c.light, c.aksen);
      s +=
        sayap(k, c, 74, 140, 0.68, false) +
        cermin(sayap(k, c, 74, 140, 0.68, false));
      s += badanRemaja(k, c);
      s += `<path d="M96 146 L104 146 L99 156 L106 156 L94 170 L98 158 L92 158 Z" fill="#FFE34D" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += lenganRemaja(k);
      s +=
        bulu(96, 56, -112, 34, c.light, c.aksen) +
        bulu(104, 54, -82, 30, c.base, c.aksen) +
        bulu(90, 60, -140, 26, c.base);
      s += kepalaRemaja(k);
      s += mata(88, 18, 0.98, k, false, c.base) + paruh(100, 104, 1);
    } else {
      s += aura(k, 104, 98);
      s += petir(16, 36, 1, -10) + petir(176, 20, 0.85, 12);
      s +=
        bulu(124, 162, -24, 50, c.base, c.aksen) +
        bulu(128, 170, 2, 42, c.light, c.aksen);
      s +=
        sayap(k, c, 72, 126, 1.02, true) +
        cermin(sayap(k, c, 72, 126, 1.02, true));
      s += badanAkhir(k, c) + lenganAkhir(k);
      s += `<path d="M82 128 L100 140 L118 128 L114 140 L100 152 L86 140 Z" fill="${c.light}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += permataDada(100, 160, c, 7);
      s +=
        bulu(92, 48, -122, 40, `url(#c-${k})`, c.aksen, 0.2) +
        bulu(108, 48, -58, 40, `url(#c-${k})`, c.aksen, 0.2) +
        bulu(100, 46, -90, 44, c.light, c.aksen, 0.2);
      s += kepalaAkhir(k);
      const telinga = `<path d="M64 70 Q58 60 52 64 Q58 70 66 78 Z" fill="${c.shade}" stroke="${OL}" stroke-width="2.4"/>`;
      s += telinga + cermin(telinga);
      s += mata(78, 16, 0.92, k, true, c.base) + paruh(100, 92, 1.15);
      s += kilau(40, 170, 6) + kilau(164, 168, 5);
    }
    return s;
  }

  /* ---------- Bentuk bantu untuk garis baru ---------- */
  function bintang(x, y, r, isiWarna, putar = 0) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = ((i * 36 - 90 + putar) * Math.PI) / 180;
      d +=
        (i ? "L" : "M") +
        (x + Math.cos(a) * rr).toFixed(1) +
        " " +
        (y + Math.sin(a) * rr).toFixed(1) +
        " ";
    }
    return `<path d="${d}Z" fill="${isiWarna}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }

  function gir(x, y, r, gigi, isiWarna) {
    let d = "";
    const n = gigi * 4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = i % 4 < 2 ? r : r * 0.8;
      d +=
        (i ? "L" : "M") +
        (x + Math.cos(a) * rr).toFixed(1) +
        " " +
        (y + Math.sin(a) * rr).toFixed(1) +
        " ";
    }
    return `<path d="${d}Z" fill="${isiWarna}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(r * 0.32).toFixed(1)}" fill="#ECEFF1" stroke="${OL}" stroke-width="2.4"/>`;
  }

  function mur(x, y, r, isiWarna) {
    let d = "";
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 + 30) * Math.PI) / 180;
      d +=
        (i ? "L" : "M") +
        (x + Math.cos(a) * r).toFixed(1) +
        " " +
        (y + Math.sin(a) * r).toFixed(1) +
        " ";
    }
    return `<path d="${d}Z" fill="${isiWarna}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(r * 0.38).toFixed(1)}" fill="#EEF3F6" stroke="${OL}" stroke-width="1.6"/>`;
  }

  function lidahApi(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-16 -2 -18 -20 -8 -30 C-8 -22 -2 -20 0 -26 C2 -36 10 -42 8 -52 C22 -42 24 -18 15 -8 C10 -2 6 0 0 0 Z" fill="#FF7A1A" stroke="${OL}" stroke-width="${(2.6 / s).toFixed(2)}" stroke-linejoin="round"/><path d="M1 -3 C-7 -4 -9 -13 -3 -20 C-1 -14 3 -14 5 -22 C11 -15 11 -5 1 -3 Z" fill="#FFE066"/></g>`;
  }

  function kerucut(x, y, w, h) {
    const t = y - h;
    return (
      `<path d="M${x - w / 2} ${y} L${x - w * 0.2} ${t} Q${x} ${t + 5} ${x + w * 0.2} ${t} L${x + w / 2} ${y} Q${x} ${y + 6} ${x - w / 2} ${y} Z" fill="#6D4C41" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<path d="M${x - w * 0.12} ${t + 2} Q${x - w * 0.16} ${t + h * 0.45} ${x - w * 0.2} ${t + h * 0.6} M${x + w * 0.1} ${t + 2} Q${x + w * 0.14} ${t + h * 0.35} ${x + w * 0.18} ${t + h * 0.45}" stroke="#FF8A1F" stroke-width="${Math.max(3, w * 0.07).toFixed(1)}" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="${x}" cy="${t + 1}" rx="${w * 0.2}" ry="3" fill="#FFB020" stroke="${OL}" stroke-width="2"/>`
    );
  }

  const retakLava = (d) =>
    `<path d="${d}" stroke="#FFC02E" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bintik = (titik) =>
    titik.map(([x, y, r]) => kilau(x, y, r, "#FFFFFF")).join("");

  /* ---------- Garis gunung api: Bara > Kawah > Vulkan ---------- */
  function bara(k, c, t) {
    let s = "";
    const batu = "#5D4037";
    if (t === 1) {
      const telinga = `<circle cx="60" cy="96" r="12" fill="${batu}" stroke="${OL}" stroke-width="3"/>`;
      s += telinga + cermin(telinga);
      s += tubuhBayi(k, c);
      s +=
        retakLava("M64 152 L72 144 L70 136") +
        retakLava("M136 152 L128 144 L130 136");
      s += kerucut(100, 88, 46, 24);
      s += lidahApi(100, 66, 0.5);
      s +=
        mata(124, 20, 1.08, k, false, c.base) +
        pipi(124, 20) +
        mulutLucu(100, 147);
    } else if (t === 2) {
      s += badanRemaja(k, c);
      s +=
        retakLava("M86 136 L94 146 L90 156 L98 166") +
        retakLava("M114 140 L108 150 L114 160");
      s += lenganRemaja(k);
      const sarung = `<ellipse cx="62" cy="158" rx="12" ry="8" transform="rotate(28 62 158)" fill="${batu}" stroke="${OL}" stroke-width="3"/>`;
      s += sarung + cermin(sarung);
      const bahu = `<ellipse cx="66" cy="128" rx="15" ry="10" fill="${batu}" stroke="${OL}" stroke-width="3"/>`;
      s += bahu + cermin(bahu);
      s += kepalaRemaja(k);
      s += kerucut(100, 58, 58, 28);
      s += lidahApi(100, 32, 0.6);
      const telinga = `<path d="M62 72 L50 58 L66 62 Z" fill="${batu}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += telinga + cermin(telinga);
      s += mata(92, 18, 0.98, k, false, c.base) + mulutTaring(100, 110, 0.8);
    } else {
      s += aura(k);
      s += badanAkhir(k, c) + lenganAkhir(k, false);
      s +=
        retakLava("M84 150 L92 158 L88 166") +
        retakLava("M116 150 L110 158 L116 166");
      const tinju = `<circle cx="50" cy="158" r="12" fill="#FFB020" stroke="${OL}" stroke-width="3"/><circle cx="50" cy="158" r="6" fill="#FFE066"/>`;
      s += tinju + cermin(tinju);
      const bahu =
        `<path d="M54 120 Q58 98 90 106 Q82 114 80 128 Q62 132 54 120 Z" fill="${batu}" stroke="${OL}" stroke-width="3"/>` +
        retakLava("M62 118 L70 112 L78 116");
      s += bahu + cermin(bahu);
      s += permataDada(100, 140, c);
      s += kepalaAkhir(k);
      s += kerucut(100, 48, 62, 22);
      s +=
        lidahApi(84, 28, 0.38) +
        lidahApi(116, 28, 0.38) +
        lidahApi(100, 28, 0.52);
      s += `<circle cx="66" cy="14" r="7" fill="#9E9E9E" stroke="${OL}" stroke-width="2" opacity=".85"/><circle cx="136" cy="12" r="6" fill="#9E9E9E" stroke="${OL}" stroke-width="2" opacity=".85"/>`;
      const tanduk = `<path d="M66 64 L50 50 L68 56 Z" fill="${batu}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += tanduk + cermin(tanduk);
      s += mata(80, 16, 0.92, k, true, c.base) + mulutTaring(100, 96, 0.85);
      s += `<circle cx="30" cy="80" r="3.5" fill="#FF8A1F"/><circle cx="172" cy="100" r="3" fill="#FFB020"/><circle cx="162" cy="52" r="2.5" fill="#FF8A1F"/><circle cx="40" cy="140" r="2.5" fill="#FFB020"/>`;
    }
    return s;
  }

  /* ---------- Garis angkasa: Kerlip > Komet > Galaksi ---------- */
  function kerlip(k, c, t) {
    let s = "";
    if (t === 1) {
      const telinga = `<circle cx="60" cy="98" r="11" fill="${c.light}" stroke="${OL}" stroke-width="3"/>`;
      s += telinga + cermin(telinga);
      s += `<path d="M100 80 Q96 68 100 60" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += tubuhBayi(k, c);
      s += bintang(100, 54, 13, c.aksen);
      s += bintik([
        [66, 150, 3.5],
        [134, 146, 3],
        [72, 104, 2.5],
        [130, 100, 2],
      ]);
      s +=
        mata(124, 20, 1.08, k, false, c.base) +
        pipi(124, 20) +
        mulutLucu(100, 147);
    } else if (t === 2) {
      s += `<path d="M70 62 C110 30 160 30 194 56 C162 52 142 58 130 70 C152 68 172 76 186 92 C152 84 132 88 118 100 Z" fill="${c.light}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<path d="M88 58 C120 40 150 42 172 56 C150 56 132 62 122 74 Z" fill="#FFFFFF" opacity=".9"/>`;
      s += badanRemaja(k, c) + lenganRemaja(k);
      s += bintik([
        [86, 150, 3],
        [114, 164, 2.5],
      ]);
      s += kepalaRemaja(k);
      s += bintang(100, 62, 8, c.aksen);
      s += `<circle cx="32" cy="56" r="10" fill="#FF8A65" stroke="${OL}" stroke-width="2.4"/><ellipse cx="32" cy="56" rx="18" ry="5" fill="none" stroke="${OL}" stroke-width="2.4" transform="rotate(-18 32 56)"/>`;
      s += mata(92, 18, 0.98, k, false, c.base) + mulutTaring(100, 110, 0.8);
    } else {
      s += aura(k);
      s += `<path d="M64 112 Q38 146 42 186 L158 186 Q162 146 136 112 Z" fill="#1A1A4E" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/>`;
      s += bintik([
        [54, 162, 3],
        [148, 152, 3.5],
        [58, 134, 2.5],
        [150, 176, 2.5],
      ]);
      const cincin = (sapu) =>
        `<path d="M40 158 A62 13 -10 0 ${sapu} 160 136" stroke="${OL}" stroke-width="9" fill="none"/><path d="M40 158 A62 13 -10 0 ${sapu} 160 136" stroke="${c.aksen}" stroke-width="5" fill="none"/>`;
      s += cincin(1);
      s += badanAkhir(k, c) + lenganAkhir(k, false);
      s += cincin(0);
      s += bintang(100, 130, 11, c.aksen);
      s += kepalaAkhir(k);
      s +=
        bintang(76, 42, 9, c.aksen, -15) +
        bintang(124, 42, 9, c.aksen, 15) +
        bintang(100, 32, 13, c.aksen);
      s += mata(80, 16, 0.92, k, true, c.base) + mulutTaring(100, 96, 0.85);
      s += `<circle cx="28" cy="60" r="7" fill="#B0BEC5" stroke="${OL}" stroke-width="2"/><circle cx="174" cy="96" r="5" fill="#FFCC80" stroke="${OL}" stroke-width="2"/>`;
      s += kilau(166, 40, 6) + kilau(34, 118, 5);
    }
    return s;
  }

  /* ---------- Garis robot: Baut > Gerigi > Titan ---------- */
  function baut(k, c, t) {
    let s = "";
    const oranye = "#FF7043",
      biru = "#29B6F6";
    const paku = (titik) =>
      titik
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="2.6" fill="${c.light}" stroke="${OL}" stroke-width="1.4"/>`,
        )
        .join("");
    if (t === 1) {
      s += `<rect x="96" y="58" width="8" height="24" rx="2" fill="${c.shade}" stroke="${OL}" stroke-width="2.6"/>`;
      s += mur(100, 56, 10, c.shade);
      s += mur(54, 112, 11, c.shade) + mur(146, 112, 11, c.shade);
      s += tubuhBayi(k, c);
      s += paku([
        [62, 140],
        [138, 140],
        [68, 160],
        [132, 160],
      ]);
      s += `<circle cx="100" cy="162" r="9" fill="#fff" stroke="${OL}" stroke-width="2.2"/><path d="M100 162 L105 157" stroke="${oranye}" stroke-width="2.4" stroke-linecap="round"/>`;
      s +=
        mata(124, 20, 1.08, k, false, c.base) +
        pipi(124, 20) +
        mulutLucu(100, 146);
    } else if (t === 2) {
      s += gir(100, 92, 58, 10, c.shade);
      s += badanRemaja(k, c) + lenganRemaja(k);
      s += gir(100, 158, 11, 8, oranye);
      s += kepalaRemaja(k);
      s += `<path d="M66 66 Q100 44 134 66 L130 74 Q100 56 70 74 Z" fill="${oranye}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += `<path d="M100 47 L100 30" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="28" r="6" fill="${oranye}" stroke="${OL}" stroke-width="2.4"/>`;
      s += paku([
        [74, 140],
        [126, 140],
      ]);
      s += mata(94, 18, 0.98, k, false, c.base) + mulutTaring(100, 112, 0.8);
    } else {
      s += aura(k);
      const pendorong = `<path d="M70 112 L44 150 L58 158 L80 122 Z" fill="${c.shade}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M44 150 Q40 170 50 182 Q56 168 58 158 Z" fill="${biru}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += pendorong + cermin(pendorong);
      s += badanAkhir(k, c) + lenganAkhir(k, false);
      const tinju = `<circle cx="51" cy="158" r="12" fill="${c.shade}" stroke="${OL}" stroke-width="3"/><path d="M45 154 L57 154 M45 160 L57 160" stroke="${OL}" stroke-width="1.8"/>`;
      s += tinju + cermin(tinju);
      const bahu = `<path d="M52 116 Q56 98 90 104 Q84 112 82 126 Q60 130 52 116 Z" fill="${c.base}" stroke="${OL}" stroke-width="3"/><path d="M58 114 Q64 104 84 107" stroke="${oranye}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      s += bahu + cermin(bahu);
      s += `<circle cx="100" cy="142" r="13" fill="${c.shade}" stroke="${OL}" stroke-width="3"/><circle cx="100" cy="142" r="8" fill="${biru}"/><circle cx="97" cy="139" r="3" fill="#fff"/>`;
      s += paku([
        [82, 160],
        [118, 160],
      ]);
      s += kepalaAkhir(k);
      const antena = `<path d="M84 44 L72 20" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/><circle cx="71" cy="18" r="6" fill="${biru}" stroke="${OL}" stroke-width="2.4"/>`;
      s += antena + cermin(antena);
      s += `<path d="M68 54 Q100 36 132 54 L128 61 Q100 46 72 61 Z" fill="${oranye}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += mur(62, 84, 9, c.shade) + mur(138, 84, 9, c.shade);
      s += mata(82, 16, 0.92, k, true, c.base) + mulutTaring(100, 98, 0.85);
      s += kilau(30, 60, 6, "#B3E5FC") + kilau(170, 70, 6, "#B3E5FC");
    }
    return s;
  }

  /* ---------- Telur ---------- */
  function telur(k, c, id) {
    let s = `<ellipse cx="100" cy="112" rx="56" ry="70" fill="url(#t-${k})" stroke="${OL}" stroke-width="4"/>`;
    if (id === "embun") {
      s += `<path d="M46 112 Q60 100 73 112 T100 112 T127 112 T154 112" stroke="${c.base}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M52 140 Q64 130 76 140 T100 140 T124 140 T148 140" stroke="${c.shade}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      s += tetes(100, 74, 10, c.base);
    } else if (id === "tunas") {
      s +=
        daun(56, 118, -30, 34, c.base) +
        daun(144, 118, 210, 34, c.base) +
        daun(100, 150, -90, 28, c.shade);
      s += `<circle cx="100" cy="80" r="9" fill="${c.aksen}" stroke="${OL}" stroke-width="2"/>`;
    } else if (id === "bara") {
      s += `<path d="M60 96 L76 108 L70 120 L88 132 L84 146" stroke="#FF8A1F" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M132 88 L122 104 L134 114 L126 128" stroke="#FF8A1F" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<circle cx="124" cy="150" r="11" fill="#8D6E63" stroke="${OL}" stroke-width="2"/><circle cx="64" cy="150" r="8" fill="#8D6E63" stroke="${OL}" stroke-width="2"/><circle cx="118" cy="66" r="7" fill="#8D6E63" stroke="${OL}" stroke-width="2"/>`;
    } else if (id === "kerlip") {
      s += `<path d="M46 100 Q100 84 154 100 L154 126 Q100 110 46 126 Z" fill="${c.base}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
      s += bintik([
        [70, 108, 3],
        [128, 104, 3.5],
        [100, 112, 2.5],
      ]);
      s += bintang(100, 146, 11, c.aksen) + bintang(126, 72, 6, c.aksen, 20);
    } else if (id === "baut") {
      s += `<path d="M46 104 L154 104 L154 128 L46 128 Z" fill="${c.base}" stroke="${OL}" stroke-width="2.6"/>`;
      s += [60, 80, 100, 120, 140]
        .map(
          (x) =>
            `<circle cx="${x}" cy="116" r="3" fill="${c.light}" stroke="${OL}" stroke-width="1.4"/>`,
        )
        .join("");
      s += gir(100, 152, 13, 8, c.aksen) + mur(124, 70, 7, c.base);
    } else {
      s += `<path d="M46 106 L68 94 L80 112 L100 96 L118 114 L136 96 L154 108 L154 124 L136 112 L118 130 L100 112 L80 128 L68 110 L46 122 Z" fill="${c.base}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += petir(96, 128, 0.7);
      s += `<circle cx="84" cy="72" r="8" fill="${c.light}" stroke="${OL}" stroke-width="2"/><circle cx="96" cy="66" r="10" fill="${c.light}" stroke="${OL}" stroke-width="2"/>`;
    }
    s += `<ellipse cx="74" cy="72" rx="9" ry="17" fill="#fff" opacity=".85" transform="rotate(-25 74 72)"/>`;
    return s;
  }

  function gambarPartner(p, tahap) {
    if (!p) return "";
    const t = Math.max(0, Math.min(3, tahap | 0));
    if (p.gambar && p.gambar[t]) {
      // Monster bergambar (file WebP/PNG): bayi tampil lebih kecil supaya terasa tumbuh.
      const sk = [0.86, 0.8, 0.92, 1][t];
      const href = String(p.gambar[t]).replace(/[&<>"']/g, "");
      return (
        `<svg class="svg-partner tahap-${t}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.nama ? String(p.nama[t]).replace(/[&<>"']/g, "") : ""}">` +
        `<ellipse cx="100" cy="190" rx="${62 * sk}" ry="7" fill="#000" opacity=".14"/>` +
        `<g transform="translate(100 192) scale(${sk}) translate(-100 -192)"><image href="${href}" x="0" y="0" width="200" height="200" preserveAspectRatio="xMidYMax meet"/></g></svg>`
      );
    }
    const c = palet(p);
    const k = `${p.id}${t}`;
    let isiGambar;
    if (t === 0) isiGambar = telur(k, c, p.id);
    else if (p.id === "embun") isiGambar = embun(k, c, t);
    else if (p.id === "tunas") isiGambar = tunas(k, c, t);
    else if (p.id === "awan") isiGambar = awan(k, c, t);
    else if (p.id === "bara") isiGambar = bara(k, c, t);
    else if (p.id === "kerlip") isiGambar = kerlip(k, c, t);
    else if (p.id === "baut") isiGambar = baut(k, c, t);
    else
      isiGambar =
        tubuhBayi(k, c) +
        mata(124, 20, 1.08, k, t === 3, c.base) +
        mulutLucu(100, 147);
    const skala = [1, 0.8, 0.9, 1][t];
    return (
      `<svg class="svg-partner tahap-${t}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.nama ? p.nama[t] : ""}">` +
      defs(k, c) +
      `<ellipse cx="100" cy="188" rx="${58 * skala}" ry="8" fill="#000" opacity=".14"/>` +
      `<g transform="translate(100 186) scale(${skala}) translate(-100 -186)">${isiGambar}</g></svg>`
    );
  }

  if (typeof window !== "undefined") window.gambarPartner = gambarPartner;
  if (typeof module !== "undefined") module.exports = { gambarPartner };
})();
