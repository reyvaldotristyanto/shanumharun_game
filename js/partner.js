/* Gambar monster partner orisinal (SVG). Tahap 0 = telur, 1-3 = bentuk tumbuh.
   Jenis bentuk diambil dari id partner: "embun" (tetes air), "tunas" (tumbuhan), "awan" (awan).
   Partner baru dengan id lain memakai bentuk bulat dasar. */
(function () {
  "use strict";

  const SKALA = [1, 0.72, 0.86, 1];

  function wajah(cx, cy, s, opsi) {
    opsi = opsi || {};
    const ex = 17 * s,
      r = 9.5 * s;
    let g = "";
    for (const dx of [-ex, ex]) {
      g += `<ellipse cx="${cx + dx}" cy="${cy}" rx="${r}" ry="${r * 1.18}" fill="#fff"/>`;
      g += `<ellipse cx="${cx + dx + s}" cy="${cy + 1.8 * s}" rx="${r * 0.64}" ry="${r * 0.78}" fill="#1b1b2f"/>`;
      g += `<circle cx="${cx + dx + 3.2 * s}" cy="${cy - 2.4 * s}" r="${r * 0.3}" fill="#fff"/>`;
    }
    if (opsi.alis) {
      g += `<path d="M${cx - ex - 9 * s} ${cy - 15 * s} L${cx - ex + 7 * s} ${cy - 11 * s} M${cx + ex + 9 * s} ${cy - 15 * s} L${cx + ex - 7 * s} ${cy - 11 * s}" stroke="#1b1b2f" stroke-width="${3 * s}" stroke-linecap="round"/>`;
    }
    g += `<ellipse cx="${cx - ex - 9 * s}" cy="${cy + 13 * s}" rx="${6.5 * s}" ry="${3.8 * s}" fill="#FF7FA8" opacity=".65"/>`;
    g += `<ellipse cx="${cx + ex + 9 * s}" cy="${cy + 13 * s}" rx="${6.5 * s}" ry="${3.8 * s}" fill="#FF7FA8" opacity=".65"/>`;
    g += `<path d="M${cx - 8 * s} ${cy + 14 * s} Q${cx} ${cy + 23 * s} ${cx + 8 * s} ${cy + 14 * s}" stroke="#1b1b2f" stroke-width="${2.8 * s}" fill="${opsi.mulutTerbuka ? "#E2475E" : "none"}" stroke-linecap="round"/>`;
    return g;
  }

  function kaki(warna) {
    return `<ellipse cx="80" cy="180" rx="15" ry="7" fill="${warna}"/><ellipse cx="120" cy="180" rx="15" ry="7" fill="${warna}"/>`;
  }

  function daun(x, y, sudut, panjang, isi, garis) {
    const p = panjang;
    return (
      `<path d="M0 0 C${p * 0.3} ${-p * 0.38} ${p * 0.75} ${-p * 0.32} ${p} 0 C${p * 0.75} ${p * 0.32} ${p * 0.3} ${p * 0.38} 0 0 Z" transform="translate(${x} ${y}) rotate(${sudut})" fill="${isi}" stroke="${garis}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M0 0 L${p * 0.82} 0" transform="translate(${x} ${y}) rotate(${sudut})" stroke="${garis}" stroke-width="2" opacity=".55"/>`
    );
  }

  function kilau(x, y, r, warna) {
    return `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${warna}"/>`;
  }

  function telur(p) {
    return (
      `<ellipse cx="100" cy="112" rx="56" ry="70" fill="#FFF8E7" stroke="${p.warnaGelap}" stroke-width="5"/>` +
      `<circle cx="78" cy="88" r="13" fill="${p.warna}"/><circle cx="122" cy="122" r="17" fill="${p.warna}"/>` +
      `<circle cx="84" cy="146" r="9" fill="${p.warna}"/><circle cx="118" cy="72" r="8" fill="${p.warna}"/>` +
      `<ellipse cx="76" cy="66" rx="8" ry="14" fill="#fff" opacity=".8" transform="rotate(-25 76 66)"/>`
    );
  }

  function embun(p, t) {
    const w = p.warna,
      g = p.warnaGelap;
    let s = "";
    if (t >= 2) {
      const k = t === 3 ? 1.3 : 1;
      s += `<ellipse cx="${52 - 4 * k}" cy="128" rx="${14 * k}" ry="${24 * k}" transform="rotate(-35 50 128)" fill="${g}" opacity=".85"/>`;
      s += `<ellipse cx="${148 + 4 * k}" cy="128" rx="${14 * k}" ry="${24 * k}" transform="rotate(35 150 128)" fill="${g}" opacity=".85"/>`;
    }
    s += kaki(g);
    s += `<path d="M100 30 C112 55 150 88 150 126 C150 160 128 180 100 180 C72 180 50 160 50 126 C50 88 88 55 100 30 Z" fill="${w}" stroke="${g}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<ellipse cx="74" cy="104" rx="8" ry="16" transform="rotate(25 74 104)" fill="#fff" opacity=".55"/>`;
    if (t >= 2) {
      s += `<path d="M100 30 C116 12 140 18 134 36 C128 28 116 30 112 42" fill="${w}" stroke="${g}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    if (t === 3) {
      s += `<circle cx="72" cy="30" r="9" fill="#E1F5FE" stroke="${g}" stroke-width="3"/>`;
      s += `<circle cx="100" cy="12" r="7" fill="#E1F5FE" stroke="${g}" stroke-width="3"/>`;
      s += `<circle cx="150" cy="40" r="6" fill="#E1F5FE" stroke="${g}" stroke-width="3"/>`;
      s += kilau(36, 70, 9, "#FFE082") + kilau(166, 92, 7, "#FFE082");
    }
    s += wajah(100, 130, 1, { alis: t === 3 });
    return s;
  }

  function tunas(p, t) {
    const w = p.warna,
      g = p.warnaGelap;
    let s = "";
    if (t >= 2) {
      const k = t === 3 ? 44 : 34;
      s += daun(56, 132, 200, k, "#6FBF4A", g);
      s += daun(144, 132, -20, k, "#6FBF4A", g);
    }
    s += kaki(g);
    s += `<circle cx="100" cy="128" r="54" fill="${w}" stroke="${g}" stroke-width="5"/>`;
    s += `<ellipse cx="100" cy="148" rx="32" ry="24" fill="#fff" opacity=".3"/>`;
    s += `<path d="M100 76 Q97 60 100 46" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const pj = t === 1 ? 26 : 36;
    s +=
      daun(100, 50, 200, pj, "#7CCB52", g) +
      daun(100, 50, -20, pj, "#7CCB52", g);
    if (t === 3) {
      const cx = 100,
        cy = 40;
      for (let i = 0; i < 6; i++) {
        const a = (i * 60 * Math.PI) / 180;
        s += `<ellipse cx="${cx + Math.cos(a) * 13}" cy="${cy + Math.sin(a) * 13}" rx="9" ry="7" transform="rotate(${i * 60} ${cx + Math.cos(a) * 13} ${cy + Math.sin(a) * 13})" fill="#FF8AB8" stroke="#C2185B" stroke-width="2"/>`;
      }
      s += `<circle cx="${cx}" cy="${cy}" r="8" fill="#FFD54F" stroke="#F9A825" stroke-width="2"/>`;
      s += kilau(40, 80, 8, "#FFE082") + kilau(162, 70, 7, "#FFE082");
    }
    s += wajah(100, 128, 1, { alis: t === 3 });
    return s;
  }

  function bentukAwan(isi, garis, tebal) {
    const bentuk = `<circle cx="64" cy="128" r="34"/><circle cx="100" cy="102" r="46"/><circle cx="138" cy="126" r="36"/><rect x="38" y="118" width="124" height="58" rx="29"/>`;
    return `<g fill="${garis}" stroke="${garis}" stroke-width="${tebal}">${bentuk}</g><g fill="${isi}">${bentuk}</g>`;
  }

  function awan(p, t) {
    const w = t === 3 ? "#9C82E6" : p.warna,
      g = p.warnaGelap;
    let s = "";
    if (t === 3) {
      s += `<path d="M158 150 L186 132 L172 156 L196 150 L160 186 L172 162 L150 168 Z" fill="#FFD54F" stroke="#F57F17" stroke-width="3" stroke-linejoin="round"/>`;
    }
    s += kaki(g);
    s += bentukAwan(w, g, 10);
    s += `<ellipse cx="84" cy="88" rx="14" ry="8" fill="#fff" opacity=".55"/>`;
    if (t >= 2) {
      for (const [x, y] of [
        [30, 150],
        [22, 176],
        [176, 108],
      ]) {
        if (t === 3 && x > 150) continue;
        s += `<path d="M${x} ${y - 12} C${x + 3} ${y - 5} ${x + 7} ${y} ${x + 7} ${y + 4} A7 7 0 0 1 ${x - 7} ${y + 4} C${x - 7} ${y} ${x - 3} ${y - 5} ${x} ${y - 12} Z" fill="#4FC3F7" stroke="#0277BD" stroke-width="2"/>`;
      }
    }
    if (t === 3)
      s += kilau(40, 64, 9, "#FFE082") + kilau(160, 62, 7, "#FFE082");
    s += wajah(100, 132, 1, { alis: t === 3 });
    return s;
  }

  function bulat(p, t) {
    return (
      kaki(p.warnaGelap) +
      `<circle cx="100" cy="128" r="54" fill="${p.warna}" stroke="${p.warnaGelap}" stroke-width="5"/>` +
      wajah(100, 128, 1, { alis: t === 3 })
    );
  }

  function gambarPartner(p, tahap) {
    if (!p) return "";
    const t = Math.max(0, Math.min(3, tahap | 0));
    let isi;
    if (t === 0) isi = telur(p);
    else if (p.id === "embun") isi = embun(p, t);
    else if (p.id === "tunas") isi = tunas(p, t);
    else if (p.id === "awan") isi = awan(p, t);
    else isi = bulat(p, t);
    const k = SKALA[t];
    return (
      `<svg class="svg-partner tahap-${t}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.nama ? p.nama[t] : ""}">` +
      `<ellipse cx="100" cy="186" rx="${54 * k}" ry="8" fill="#000" opacity=".12"/>` +
      `<g transform="translate(100 184) scale(${k}) translate(-100 -184)">${isi}</g></svg>`
    );
  }

  if (typeof window !== "undefined") window.gambarPartner = gambarPartner;
  if (typeof module !== "undefined") module.exports = { gambarPartner };
})();
