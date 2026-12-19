/* Jelajah Ilmu: mesin aplikasi belajar offline.
   Isi pelajaran ada di folder data/. File ini jarang perlu diubah. */
"use strict";

const KUNCI_SIMPAN = "jelajah-ilmu-v1";
const S = {
  cfg: null,
  mapel: [],
  konten: {},
  simpan: null,
  pid: null,
  ronde: null,
  timer: null,
  kembali: null,
};

/* ---------- Utilitas ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const app = () => document.getElementById("app");
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const pilihAcak = (arr) => arr[Math.floor(Math.random() * arr.length)];
function acak(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function acakBerbeda(arr) {
  if (arr.length < 2) return [...arr];
  for (let n = 0; n < 10; n++) {
    const a = acak(arr);
    if (a.some((x, i) => x !== arr[i])) return a;
  }
  return [...arr].reverse();
}
function hariIni() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const tunda = (ms) => new Promise((r) => setTimeout(r, ms));

/* Tampilkan gambar: emoji atau file gambar (svg/png/jpg/webp). */
function gbr(g, kelas = "") {
  if (!g) return "";
  if (g.startsWith("data:image/svg+xml;base64,") || /\.(svg|png|jpe?g|webp|gif)$/i.test(g))
    return `<img class="gbr ${kelas}" src="${esc(g)}" alt="" draggable="false">`;
  return `<span class="gbr emoji ${kelas}">${esc(g)}</span>`;
}

function tampil(html, kelas = "") {
  Suara.diam();
  const a = app();
  a.className = kelas;
  a.innerHTML = html;
  window.scrollTo(0, 0);
}

function on(sel, fn, root = document) {
  root
    .querySelectorAll(sel)
    .forEach((el) => el.addEventListener("click", (e) => fn(e, el)));
}

/* ---------- Penyimpanan progres (localStorage) ---------- */
function muatSimpan() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_SIMPAN)) || {};
  } catch (e) {
    return {};
  }
}
function simpan() {
  try {
    localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(S.simpan));
  } catch (e) {
    console.warn("Gagal menyimpan", e);
  }
}
function dataAnak(pid = S.pid) {
  S.simpan.anak ??= {};
  const d = (S.simpan.anak[pid] ??= {});
  d.partner ??= null;
  d.bintang ??= 0;
  d.kartu ??= [];
  d.soal ??= {};
  d.menit ??= {};
  d.bonusMenit ??= {};
  d.ronde ??= 0;
  d.kecepatan ??= null;
  return d;
}
const profil = (pid = S.pid) => S.cfg.profil.find((p) => p.id === pid);

/* ---------- Suara: text-to-speech bahasa Indonesia ---------- */
const Suara = {
  voices: [],
  voice: null,
  ada: "speechSynthesis" in window,
  init() {
    if (!this.ada) return;
    const muat = () => {
      this.voices = speechSynthesis.getVoices();
      this.pilih();
    };
    muat();
    speechSynthesis.addEventListener?.("voiceschanged", muat);
  },
  indo() {
    return this.voices.filter((v) => /^(id|in)([-_]|$)/i.test(v.lang));
  },
  pilih() {
    const daftar = this.indo();
    const uri = S.simpan?.suaraURI;
    this.voice =
      daftar.find((v) => v.voiceURI === uri) ||
      daftar.find((v) => v.localService) ||
      daftar[0] ||
      null;
  },
  bersih(t) {
    return String(t ?? "")
      .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  },
  ucap(teks, opsi = {}) {
    return new Promise((selesai) => {
      if (!this.ada || !(S.pid === "harun" && opsi.manual || !S.pid && opsi.rate)) return selesai();
      const token=this.token=Symbol();
      const t = this.bersih(teks);
      if (!t) return selesai();
      speechSynthesis.cancel();
      let beres = false;
      const akhiri = () => {
        if (!beres) {
          beres = true;
          clearTimeout(cadangan);
          selesai();
        }
      };
      const cadangan = setTimeout(akhiri, 1500 + t.length * 110);
      setTimeout(() => {
        if(token!==this.token) return akhiri();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = this.voice?.lang || "id-ID";
        if (this.voice) u.voice = this.voice;
        u.rate = opsi.rate ?? kecepatanSuara();
        u.pitch = 1.1;
        u.onend = akhiri;
        u.onerror = akhiri;
        speechSynthesis.speak(u);
      }, 60);
    });
  },
  diam() {
    this.token=null;
    if (this.ada) speechSynthesis.cancel();
  },
};
function kecepatanSuara() {
  if (!S.pid) return 1;
  return dataAnak().kecepatan ?? profil()?.kecepatanSuara ?? 1;
}

/* ---------- Bunyi efek (Web Audio, tanpa file) ---------- */
const Bunyi = {
  ctx: null,
  nada(daftar, tipe = "sine", durasi = 0.14, vol = 0.18) {
    try {
      this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx;
      if (c.state === "suspended") c.resume();
      let t = c.currentTime;
      for (const f of daftar) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = tipe;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + durasi);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + durasi + 0.02);
        t += durasi * 0.8;
      }
    } catch (e) {
      /* perangkat tanpa audio */
    }
  },
  benar() {
    this.nada([659, 880, 1175]);
  },
  salah() {
    this.nada([262, 220], "triangle", 0.18, 0.12);
  },
  klik() {
    this.nada([520], "sine", 0.06, 0.08);
  },
  hadiah() {
    this.nada([523, 659, 784, 1047, 1319], "sine", 0.12);
  },
};

function konfeti(jumlah = 60) {
  const wadah = document.getElementById("konfeti");
  const warna = [
    "#FF5C9A",
    "#2E9BFF",
    "#FFD54F",
    "#66BB6A",
    "#AB47BC",
    "#FF7043",
  ];
  for (let i = 0; i < jumlah; i++) {
    const k = document.createElement("i");
    k.style.left = Math.random() * 100 + "vw";
    k.style.background = pilihAcak(warna);
    k.style.animationDelay = Math.random() * 0.6 + "s";
    k.style.animationDuration = 1.8 + Math.random() * 1.4 + "s";
    wadah.appendChild(k);
    setTimeout(() => k.remove(), 4000);
  }
}

/* ---------- Waktu belajar harian ---------- */
function mulaiHitungWaktu() {
  hentikanHitungWaktu();
  S.timer = setInterval(() => {
    if (document.hidden || !S.pid) return;
    const d = dataAnak();
    const h = hariIni();
    d.menit[h] = (d.menit[h] || 0) + 0.25;
    simpan();
  }, 15000);
}
function hentikanHitungWaktu() {
  clearInterval(S.timer);
  S.timer = null;
}
const menitTerpakai = (pid = S.pid) => dataAnak(pid).menit[hariIni()] || 0;
const batasMenit = (pid = S.pid) =>
  (profil(pid).batasMenitHarian || 0) +
  (dataAnak(pid).bonusMenit[hariIni()] || 0);
function waktuHabis(pid = S.pid) {
  const b = batasMenit(pid);
  return (profil(pid).batasMenitHarian || 0) > 0 && menitTerpakai(pid) >= b;
}

/* ---------- Partner dan koleksi ---------- */
function tahapPartner(bintang,pt=partnerAnak()) {
  if(legenda[pt?.id] && bintang>=300)return 4;
  const t = S.cfg.bintangTahap;
  let k = 0;
  for (let i = 0; i < t.length; i++) if (bintang >= t[i]) k = i;
  return Math.min(k, 3);
}
const partnerAnak = (pid = S.pid) =>
  S.cfg.partner.find((p) => p.id === dataAnak(pid).partner);
const semuaKoleksi = () =>
  Object.values(S.konten).flatMap((k) => k.koleksi || []);

function beriKartu() {
  const d = dataAnak();
  const belum = semuaKoleksi().filter((k) => !d.kartu.includes(k.id));
  if (!belum.length) return null;
  const langka = belum.filter((k) => k.langka);
  const biasa = belum.filter((k) => !k.langka);
  const pakaiLangka =
    langka.length &&
    (!biasa.length || Math.random() < (S.cfg.peluangKartuLangka ?? 0.25));
  const k = pilihAcak(pakaiLangka ? langka : biasa);
  d.kartu.push(k.id);
  return k;
}

function kartuHewanHTML(k, terbuka = false) {
  return `<div class="kartu-hewan ${k.langka ? "emas" : ""} ${terbuka ? "terbuka" : ""}">
    <div class="sisi belakang"><span class="emoji">❓</span><b>Kartu Baru!</b></div>
    <div class="sisi depan">${gbr(k.gambar)}<h3>${esc(k.nama)}</h3>${k.langka ? '<span class="lencana">★ Langka Indonesia</span>' : ""}<p>${esc(k.fakta)}</p></div>
  </div>`;
}

/* Penguasaan topik: 0 sampai 3 bintang, dari rata-rata kotak Leitner semua soal.
   Kotak naik 1 setiap soal dijawab benar pada percobaan pertama, dan turun ke 1 jika salah. */
function penguasaan(topik, pid = S.pid) {
  const d = dataAnak(pid);
  const n = topik.soal.length;
  if (!n) return 0;
  const rata =
    topik.soal.reduce(
      (jml, s) => jml + Math.min(3, d.soal[s.id]?.kotak || 0),
      0,
    ) / n;
  return Math.min(3, Math.floor(rata + 0.001));
}

/* ---------- Bilah atas ---------- */
function atas() {
  const p = profil();
  const d = dataAnak();
  return `<nav class="atas">
    <button class="tombol-ikon" data-aksi="kembali" aria-label="Kembali">⬅️</button>
    <div class="chip" style="--warna:${p.warna}">${esc(p.nama)} · ⭐ ${d.bintang}</div>
    <button class="tombol-ikon" data-aksi="rumah" aria-label="Ganti pemain">👥</button>
  </nav>`;
}
function ikatAtas(kembali) {
  S.kembali = kembali;
  on("[data-aksi=kembali]", () => {
    Bunyi.klik();
    Suara.diam();
    kembali();
  });
  on("[data-aksi=rumah]", () => {
    Bunyi.klik();
    Suara.diam();
    layarProfil();
  });
}

/* ---------- Layar: pilih pemain ---------- */
function layarProfil() {
  hentikanHitungWaktu();
  S.pid = null;
  S.ronde = null;
  S.kembali = null;
  const kartu = S.cfg.profil
    .map((p) => {
      const d = dataAnak(p.id);
      const pt = partnerAnak(p.id);
      return `<button class="kartu-profil" data-pid="${esc(p.id)}" style="--warna:${p.warna}">
      <div class="partner-kecil">${pt ? rupa(pt, tahapPartner(d.bintang,pt)) : '<span class="emoji tanda-tanya">🥚</span>'}</div>
      <div class="nama-profil">${esc(p.nama)}</div>
      <div class="info-profil">⭐ ${d.bintang} · 🃏 ${d.kartu.length}</div>
    </button>`;
    })
    .join("");
  tampil(
    `<header class="judul-app"><h1>${esc(S.cfg.namaAplikasi)}</h1><p>Siapa yang mau belajar hari ini?</p></header>
    <section class="grid-profil">${kartu}</section>
    <button class="tombol-kecil" id="lihatSurya">✨ Coba 6 monster</button>
    <button class="tombol-ortu" data-aksi="ortu">⚙️ Menu orang tua (reset, waktu, suara)</button>`,
    "layar-profil",
  );
  on("#lihatSurya",()=>galeri());
  on(".kartu-profil", (e, el) => {
    Bunyi.klik();
    S.pid = el.dataset.pid;
    const d = dataAnak();
    Suara.ucap(`Halo ${profil().nama}!`);
    if (d.partner) layarBeranda();
    else layarPilihPartner();
  });
  on("[data-aksi=ortu]", () => layarGerbang());
}

/* ---------- Layar: pilih telur partner ---------- */
function layarPilihPartner(dipilih = null) {
  const p = profil();
  const telur = S.cfg.partner
    .map(
      (
        pt,
      ) => `<button class="kartu-telur ${dipilih === pt.id ? "dipilih" : ""}" data-id="${esc(pt.id)}" style="--warna:${pt.warna}">
      ${rupa(pt, 0)}<span>${esc(pt.telur)}</span></button>`,
    )
    .join("");
  tampil(`${atas()}
    <h2 class="judul-layar">${esc(p.nama)}, pilih telur partnermu!</h2>
    <section class="grid-telur">${telur}</section>
    ${dipilih ? '<p class="petunjuk-teks">'+esc(S.cfg.partner.find(x=>x.id===dipilih).petunjuk)+'</p><button class="tombol-besar hijau" data-aksi="konfirmasi">Aku pilih telur ini! ✨</button>' : '<p class="petunjuk-teks">Ketuk telur untuk melihat petunjuk.</p>'}`);
  ikatAtas(layarProfil);
  on(".kartu-telur", (e, el) => {
    Bunyi.klik();
    const pt = S.cfg.partner.find((x) => x.id === el.dataset.id);
    layarPilihPartner(pt.id);
    Suara.ucap(pt.petunjuk);
  });
  on("[data-aksi=konfirmasi]", () => {
    const pt = S.cfg.partner.find((x) => x.id === dipilih);
    dataAnak().partner = pt.id;
    simpan();
    Bunyi.hadiah();
    konfeti(40);
    layarBeranda();
    Suara.ucap(
      `Kamu memilih ${pt.telur}. Jawab soal dengan benar supaya telurnya menetas!`,
    );
  });
}

/* ---------- Layar: beranda anak ---------- */
function layarBeranda() {
  hentikanHitungWaktu();
  const p = profil();
  const d = dataAnak();
  const pt = partnerAnak();
  if (!pt) return layarPilihPartner(); // partner lama sudah tidak ada di pengaturan
  const tahap = tahapPartner(d.bintang,pt);
  const batas = S.cfg.bintangTahap;
  const berikut = tahap===3 && legenda[pt.id] ? 300 : batas[tahap+1];
  const persen =
    berikut !== undefined
      ? Math.round(
          (100 * (d.bintang - batas[tahap])) / (berikut - batas[tahap]),
        )
      : 100;
  let teks;
  if (berikut === undefined)
    teks = `${pt.nama[tahap]} sudah mencapai bentuk terkuat!`;
  else if (tahap === 0)
    teks = `Kumpulkan ${berikut - d.bintang} bintang lagi supaya telurnya menetas!`;
  else
    teks = `${berikut - d.bintang} bintang lagi, ${pt.nama[tahap]} akan tumbuh!`;

  tampil(
    `${atas()}
    <section class="panggung">
      <button class="partner-besar ${tahap === 0 ? "telur-goyang" : ""}" data-aksi="partner" aria-label="${esc(pt.nama[tahap])}">${rupa(pt, tahap)}</button>
      <div class="nama-partner">${esc(pt.nama[tahap])}</div>
      <div class="bar"><div style="width:${Math.max(4, persen)}%"></div></div>
      <p class="teks-prog">${esc(teks)}</p>
    </section>
    ${petualangan(d)}
    ${daftarJurusHTML(pt, tahap)}
    <button id="uji" class="tombol-kecil">Coba 6 monster · Ganti partner</button><section class="menu-utama">
      <button class="tombol-besar hijau" data-aksi="belajar">📚 Belajar</button>
      <button class="tombol-besar kuning" data-aksi="album">🃏 Album Hewan <small>${d.kartu.length}/${semuaKoleksi().length}</small></button>
    </section>`,
    "layar-beranda",
  );
  ikatAtas(layarProfil);
  on("[data-misi]",(e,b)=>waktuHabis()?layarIstirahat():mulaiRonde(b.dataset.misi,b.dataset.topik));
  on("#uji",()=>galeri());on("[data-aksi=partner]", (e, el) => { if(tahap)return pentas(false,pt.id,tahap);
    el.classList.remove("loncat");
    void el.offsetWidth;
    el.classList.add("loncat");
    Suara.ucap(
      pilihAcak(
        tahap === 0
          ? ["Tok tok! Ada yang bergerak di dalam telur!", teks]
          : [
              `Ayo belajar, ${p.nama}!`,
              `Aku ${pt.nama[tahap]}. Aku senang belajar bersamamu!`,
              teks,
            ],
      ),
    );
  });
  on("[data-aksi=belajar]", () => {
    Bunyi.klik();
    layarMapel();
  });
  on("[data-aksi=album]", () => {
    Bunyi.klik();
    layarAlbum();
  });
  on(".jurus-buka", (e, el) => {
    const j = pt.jurus[+el.dataset.j];
    pentas(false,pt.id,j.tahap); });
  on(".jurus-kunci", (e, el) => {
    Suara.ucap(
      `Jurus ini terbuka di tahap ${el.dataset.tahap}. Ayo kumpulkan bintang!`,
    );
  });
}

/* Daftar jurus partner: terbuka sesuai tahap, setiap jurus membawa satu fakta sains. */
function daftarJurusHTML(pt, tahap) {
  const jurus = pt.jurus || [];
  if (!jurus.length) return "";
  const isi = jurus
    .map((j, i) =>
      j.tahap <= tahap
        ? `<button class="jurus-buka" data-j="${i}" style="--warna:${pt.warna}"><span class="petir-jurus">⚡</span><span><b>${esc(j.nama)}</b><small>${esc(j.fakta)}</small></span></button>`
        : `<button class="jurus-kunci" data-tahap="${j.tahap}"><span class="petir-jurus">🔒</span><span><b>Jurus rahasia</b><small>Terbuka di tahap ${j.tahap}</small></span></button>`,
    )
    .join("");
  return `<section class="daftar-jurus"><h3>Jurus ${esc(pt.nama[Math.max(1, tahap)])}</h3>${isi}</section>`;
}

/* ---------- Layar: pilih mata pelajaran ---------- */
function layarMapel() {
  const kartu = S.mapel.filter(m=>m.aktif && aktifUntuk(m.id))
    .map(
      (
        m,
      ) => `<button class="kartu-mapel ${m.aktif ? "" : "terkunci"}" data-mid="${esc(m.id)}" style="--warna:${m.warna}">
      <span class="emoji">${esc(m.ikon)}</span><span class="nama">${esc(m.nama)}</span>${m.aktif ? "" : "<small>Segera hadir</small>"}</button>`,
    )
    .join("");
  tampil(
    `${atas()}<h2 class="judul-layar">Mau belajar apa?</h2><section class="grid-mapel">${kartu}</section>`,
  );
  ikatAtas(layarBeranda);
  Suara.ucap("Mau belajar apa?");
  on(".kartu-mapel", (e, el) => {
    const m = S.mapel.find((x) => x.id === el.dataset.mid);
    if (!m.aktif) {
      el.classList.remove("goyang");
      void el.offsetWidth;
      el.classList.add("goyang");
      Suara.ucap(`${m.nama} akan segera hadir!`);
      return;
    }
    Bunyi.klik();
    layarTopik(m.id);
  });
}

/* ---------- Layar: pilih topik ---------- */
function layarTopik(mid) {
  hentikanHitungWaktu();
  S.ronde = null;
  const k = S.konten[mid];
  const p = profil();
  const topik = k.topik.filter((t) => p.level.includes(t.level));
  const kartu = topik
    .map((t) => {
      const n = penguasaan(t);
      return `<button class="kartu-topik" data-tid="${esc(t.id)}" style="--warna:${k.warna}">
      <span class="emoji">${esc(t.ikon)}</span>
      <span class="nama">${esc(t.nama)}</span>
      <span class="kuasai">${"⭐".repeat(n)}${"☆".repeat(3 - n)}</span></button>`;
    })
    .join("");
  tampil(`${atas()}<h2 class="judul-layar">${esc(k.ikon)} ${esc(k.nama)}</h2>
    ${topik.length ? `<section class="grid-topik">${kartu}</section>` : '<p class="petunjuk-teks">Belum ada topik untuk level ini.</p>'}`);
  ikatAtas(layarMapel);
  Suara.ucap(`${k.nama}. Pilih topiknya!`);
  on(".kartu-topik", (e, el) => {
    Bunyi.klik();
    if (waktuHabis()) return layarIstirahat();
    mulaiRonde(mid, el.dataset.tid);
  });
}

/* ---------- Ronde soal ---------- */
const kotakSoal = (id) => dataAnak().soal[id]?.kotak || 0;

function mulaiRonde(mid, tid) {
  const k = S.konten[mid];
  const t = k.topik.find((x) => x.id === tid);
  const p = profil();
  const d = dataAnak();
  const n = Math.min(p.soalPerRonde || 5, t.soal.length);
  // Sistem Leitner: soal di kotak rendah (belum dikuasai) dan yang lama tidak muncul didahulukan.
  const urut = acak(t.soal).sort(
    (a, b) =>
      kotakSoal(a.id) - kotakSoal(b.id) ||
      (d.soal[a.id]?.akhir || 0) - (d.soal[b.id]?.akhir || 0),
  );
  S.ronde = {
    mid,
    tid,
    soal: acak(urut.slice(0, n)),
    tepat:0,
    i: 0,
    bintang: 0,
    bintangAwal: d.bintang,
  };
  mulaiHitungWaktu();
  tampilSoal();
}

const RENDER = {};

function tampilSoal() {
  const r = S.ronde;
  const s = r.soal[r.i];
  r.salah = 0;
  r.selesai = false;
  r.ucapTambahan = "";
  const titik = r.soal
    .map(
      (_, j) => `<i class="${j < r.i ? "ok" : j === r.i ? "kini" : ""}"></i>`,
    )
    .join("");
  tampil(
    `<nav class="atas">
      <button class="tombol-ikon" data-aksi="keluar" aria-label="Keluar">✖️</button>
      <div class="titik">${titik}</div>
      ${S.pid==="harun" && Suara.ada ? '<button class="baca" data-aksi="ulang" aria-label="Bacakan soal">🔊 Baca</button>' : '<span></span>'}
    </nav>
    <div class="soal-teks">${s.gambar ? gbr(s.gambar, "gambar-soal") : ""}<p>${esc(s.teks)}</p></div>${visualSoal(s.visual)}
    <div id="area" class="area tipe-${esc(s.tipe)}"></div>
    <div id="umpan" class="umpan"></div>`,
    "layar-soal",
  );
  S.kembali = () => layarTopik(r.mid);
  on("[data-aksi=keluar]", () => {
    Suara.diam();
    layarTopik(r.mid);
  });
  on("[data-aksi=ulang]", () =>
    Suara.ucap(`${s.ucap || s.teks} ${r.ucapTambahan}`,{manual:true}),
  );
  const fn = RENDER[s.tipe];
  if (!fn) {
    $("#area").innerHTML =
      `<p class="petunjuk-teks">Tipe soal "${esc(s.tipe)}" belum dikenal.</p><button class="tombol-besar" data-aksi="lewati">Lewati ➜</button>`;
    on("[data-aksi=lewati]", () => lanjutSoal());
    return;
  }
  fn(s, $("#area"));

}

function perluBantuan() {
  return S.ronde.salah >= (profil().bantuanSetelahSalah || 99);
}

function salahJawab(el, bicara = true) {
  const r = S.ronde;
  r.salah++;
  Bunyi.salah();
  if (el) {
    el.classList.remove("goyang");
    void el.offsetWidth;
    el.classList.add("goyang");
  }
  if (bicara)
    Suara.ucap(
      perluBantuan() ? "Coba pilih yang bersinar!" : pilihAcak(S.cfg.semangat),
    );
}

async function selesaiSoal(pesan) {
  const r = S.ronde;
  const s = r.soal[r.i];
  if (r.selesai) return;
  r.selesai = true;
  const d = dataAnak();
  const pertama = r.salah === 0;
  const rec = (d.soal[s.id] ??= { kotak: 0, benar: 0, salah: 0, akhir: 0 });
  rec.kotak = pertama ? Math.min(5, rec.kotak + 1) : 1;
  if (pertama) rec.benar++;
  else rec.salah++;
  rec.akhir = Date.now();
  if (pertama) {
    r.tepat++;
    r.bintang++;
    d.bintang++;
  }
  simpan();
  if (pertama) Bunyi.benar();

  const judul = pesan || (pertama ? pilihAcak(S.cfg.pujian) : "Kamu berhasil!");
  const umpan = $("#umpan");
  umpan.innerHTML = `<div class="kotak-umpan ${pertama ? "bagus" : "oke"}">
      <div class="pujian">${pertama ? "⭐ " : ""}${esc(judul)}</div>
      ${S.pid==="harun" && Suara.ada && s.penjelasan ? '<button class="baca" data-bantu>🔊 Bacakan alasan</button>':''}
      ${s.penjelasan ? `<p>${esc(s.penjelasan)}</p>` : ""}
      <button class="tombol-besar hijau" data-aksi="lanjut">Lanjut ➜</button></div>`;
  on("[data-bantu]",()=>Suara.ucap(s.penjelasan,{manual:true}),umpan);
  requestAnimationFrame(() => umpan.classList.add("tampil"));
  on(
    "[data-aksi=lanjut]",
    () => {
      Suara.diam();
      Bunyi.klik();
      lanjutSoal();
    },
    umpan,
  );
  const idx = r.i;
  await Suara.ucap(judul);
  if (S.ronde === r && r.i === idx && s.penjelasan) Suara.ucap(s.penjelasan);
}

function lanjutSoal() {
  const r = S.ronde;
  r.i++;
  if (r.i < r.soal.length) tampilSoal();
  else layarHasil();
}

/* Tipe 1: pilih satu jawaban */
RENDER.pilih = function (s, area) {
  const opsi = acak(
    s.pilihan.map((o, i) => ({ ...o, benar: i === s.jawaban })),
  );
  const bergambar = opsi.some((o) => o.gambar);
  area.innerHTML = `<div class="grid-pilihan ${bergambar ? "bergambar" : "teks"}">${opsi
    .map(
      (o, i) => `
    <button class="pilihan" data-i="${i}">${o.gambar ? gbr(o.gambar) : ""}${o.label ? `<span class="label">${esc(o.label)}</span>${S.pid==="harun" && Suara.ada ? '<span class="dengar" aria-label="Dengar">🔊</span>':""}` : ""}</button>`,
    )
    .join("")}</div>`;
  area.querySelectorAll(".pilihan").forEach((b) =>
    b.addEventListener("click", (e) => {
      const o = opsi[+b.dataset.i];
      if (e.target.closest(".dengar")) {
        Suara.ucap(o.label,{manual:true});
        return;
      }
      if (S.ronde.selesai || b.classList.contains("salah")) return;
      if (o.benar) {
        b.classList.add("benar");
        area.querySelectorAll(".pilihan").forEach((x) => {
          if (x !== b) x.classList.add("redup");
        });
        selesaiSoal();
      } else {
        b.classList.add("salah");
        salahJawab(b);
        if (perluBantuan())
          area
            .querySelector(`[data-i="${opsi.findIndex((x) => x.benar)}"]`)
            .classList.add("petunjuk");
      }
    }),
  );
};

/* Tipe 2: benar atau salah */
RENDER.benarsalah = function (s, area) {
  area.innerHTML = `<div class="grid-bs">
    <button class="tombol-bs ya" data-v="1"><span class="emoji">✅</span><span>Benar</span></button>
    <button class="tombol-bs tidak" data-v="0"><span class="emoji">❌</span><span>Salah</span></button></div>`;
  area.querySelectorAll(".tombol-bs").forEach((b) =>
    b.addEventListener("click", () => {
      if (S.ronde.selesai) return;
      const v = b.dataset.v === "1";
      if (v === s.jawaban) {
        b.classList.add("benar");
        selesaiSoal();
      } else {
        b.classList.add("salah");
        area
          .querySelector(`[data-v="${s.jawaban ? 1 : 0}"]`)
          .classList.add("petunjuk");
        salahJawab(b, false);
        selesaiSoal(
          `Jawabannya: ${s.jawaban ? "Benar" : "Salah"}. Ayo kita ingat!`,
        );
      }
    }),
  );
};

/* Tipe 3: urutkan (ketuk sesuai urutan) */
RENDER.urutkan = function (s, area) {
  const item = s.urutan.map((o, i) => ({ ...o, idx: i }));
  const tampak = acakBerbeda(item);
  area.innerHTML = `<div class="slot-urut">${item.map((_, i) => `<div class="slot" data-slot="${i}"><b>${i + 1}</b></div>`).join("")}</div>
    <p class="petunjuk-teks">Ketuk gambar sesuai urutan.</p>
    <div class="kolam">${tampak.map((o) => `<button class="item" data-idx="${o.idx}">${gbr(o.gambar)}<span class="label">${esc(o.label)}</span></button>`).join("")}</div>`;
  let berikut = 0;
  area.querySelectorAll(".item").forEach((b) =>
    b.addEventListener("click", () => {
      if (S.ronde.selesai || b.disabled) return;
      const o = item[+b.dataset.idx];
      if (o.idx === berikut) {
        Bunyi.klik();
        const slot = area.querySelector(`[data-slot="${berikut}"]`);
        slot.innerHTML = `${gbr(o.gambar)}<span class="label">${esc(o.label)}</span>`;
        slot.classList.add("isi");
        b.disabled = true;
        b.classList.add("terpakai");
        area
          .querySelectorAll(".petunjuk")
          .forEach((x) => x.classList.remove("petunjuk"));
        Suara.ucap(o.label);
        berikut++;
        if (berikut === item.length) setTimeout(() => selesaiSoal(), 700);
      } else {
        salahJawab(b);
        if (perluBantuan())
          area
            .querySelector(`.item[data-idx="${berikut}"]`)
            .classList.add("petunjuk");
      }
    }),
  );
};

/* Tipe 4: cocokkan pasangan */
RENDER.cocokkan = function (s, area) {
  const kiri = acak(s.pasangan.map((p, i) => ({ ...p[0], k: i })));
  const kanan = acakBerbeda(s.pasangan.map((p, i) => ({ ...p[1], k: i })));
  const warna = [
    "#FFE082",
    "#80DEEA",
    "#F8BBD0",
    "#C5E1A5",
    "#D1C4E9",
    "#FFCCBC",
  ];
  const kartu = (o, sisi) =>
    `<button class="kartu-cocok" data-sisi="${sisi}" data-k="${o.k}">${o.gambar ? gbr(o.gambar) : ""}<span class="label">${esc(o.label)}</span></button>`;
  area.innerHTML = `<p class="petunjuk-teks">Ketuk satu di kiri, lalu pasangannya di kanan.</p>
    <div class="dua-kolom"><div class="kolom">${kiri.map((o) => kartu(o, "kiri")).join("")}</div>
    <div class="kolom">${kanan.map((o) => kartu(o, "kanan")).join("")}</div></div>`;
  let pilih = null;
  let cocok = 0;
  area.querySelectorAll(".kartu-cocok").forEach((b) =>
    b.addEventListener("click", () => {
      if (S.ronde.selesai || b.classList.contains("cocok")) return;
      const label = b.querySelector(".label").textContent;
      if (!pilih || pilih.dataset.sisi === b.dataset.sisi) {
        pilih?.classList.remove("aktif");
        pilih = b;
        b.classList.add("aktif");
        Bunyi.klik();
        Suara.ucap(label);
        return;
      }
      if (pilih.dataset.k === b.dataset.k) {
        const c = warna[cocok % warna.length];
        for (const x of [pilih, b]) {
          x.classList.remove("aktif");
          x.classList.add("cocok");
          x.style.setProperty("--c", c);
        }
        const kata = `${pilih.querySelector(".label").textContent}, ${label}`;
        pilih = null;
        cocok++;
        Bunyi.klik();
        if (cocok === s.pasangan.length) setTimeout(() => selesaiSoal(), 500);
        else Suara.ucap(kata);
      } else {
        const lama = pilih;
        lama.classList.remove("aktif");
        pilih = null;
        salahJawab(b);
        lama.classList.add("goyang");
      }
    }),
  );
};

/* Tipe 5: kelompokkan */
RENDER.kelompokkan = function (s, area) {
  const item = acak(s.item);
  let i = 0;
  area.innerHTML = `<div class="item-tunggal" id="itemKini"></div>
    <div class="grid-kelompok k${s.kelompok.length}">${s.kelompok
      .map(
        (g, j) => `
      <button class="ember" data-g="${j}">${gbr(g.gambar)}<span class="label">${esc(g.label)}</span><span class="isi-ember"></span></button>`,
      )
      .join("")}</div>`;
  const tampilItem = (bicara) => {
    const o = item[i];
    $("#itemKini").innerHTML =
      `<div class="kartu-item muncul">${gbr(o.gambar)}<span class="label">${esc(o.label)}</span><small>${i + 1} / ${item.length}</small></div>`;
    if (bicara) Suara.ucap(o.label);
  };
  tampilItem(false);
  S.ronde.ucapTambahan = `${item[0].label}?`;
  area.querySelectorAll(".ember").forEach((b) =>
    b.addEventListener("click", () => {
      if (S.ronde.selesai) return;
      const o = item[i];
      if (+b.dataset.g === o.kelompok) {
        Bunyi.klik();
        b.querySelector(".isi-ember").insertAdjacentHTML(
          "beforeend",
          gbr(o.gambar, "mini"),
        );
        area
          .querySelectorAll(".petunjuk")
          .forEach((x) => x.classList.remove("petunjuk"));
        i++;
        if (i === item.length) setTimeout(() => selesaiSoal(), 400);
        else {
          S.ronde.ucapTambahan = `${item[i].label}?`;
          tampilItem(true);
        }
      } else {
        salahJawab(b);
        if (perluBantuan())
          area
            .querySelector(`.ember[data-g="${o.kelompok}"]`)
            .classList.add("petunjuk");
      }
    }),
  );
};

/* ---------- Layar: hasil ronde ---------- */
async function layarHasil() {
  hentikanHitungWaktu();
  const r = S.ronde;
  const d = dataAnak();
  const p = profil();
  const pt = partnerAnak();
  const bonus = S.cfg.bonusRonde || 0;
  d.bintang += bonus;
  r.bintang += bonus;
  d.ronde++;
  const tahapLama = tahapPartner(r.bintangAwal);
  const tahapBaru = tahapPartner(d.bintang,pt);
  catatRonde(d,r);
  const kartu = beriKartu();
  simpan();
  const habis = waktuHabis();

  tampil(
    `<section class="hasil">
      <h2>Ronde selesai!</h2>
      <p>${r.tepat} dari ${r.soal.length} tepat di percobaan pertama · Misi ${Math.min(3,d.harian.topik.length)}/3</p>
      <div class="bintang-hasil">+${r.bintang} ⭐</div>
      <div class="partner-hasil" id="partnerHasil">${rupa(pt, tahapLama)}</div>
      <div class="nama-partner" id="namaPartner">${esc(pt.nama[tahapLama])}</div>
      <div class="jurus-baru" id="jurusBaru" hidden></div>
      <div id="wadahKartu">${kartu ? kartuHewanHTML(kartu) : '<p class="petunjuk-teks">Album hewanmu sudah lengkap! Hebat!</p>'}</div>
      <div class="menu-hasil">
        ${
          habis
            ? '<button class="tombol-besar kuning" data-aksi="istirahat">🌤️ Waktunya istirahat</button>'
            : '<button class="tombol-besar hijau" data-aksi="lagi">🔁 Main lagi</button>'
        }
        <button class="tombol-besar" data-aksi="topik">📚 Topik lain</button>
        <button class="tombol-besar ungu" data-aksi="beranda">🏠 Beranda</button>
      </div>
    </section>`,
    "layar-hasil",
  );
  S.kembali = () => layarTopik(r.mid);
  on("[data-aksi=lagi]", () => {
    Suara.diam();
    if (waktuHabis()) layarIstirahat();
    else mulaiRonde(r.mid, r.tid);
  });
  on("[data-aksi=topik]", () => {
    Suara.diam();
    layarTopik(r.mid);
  });
  on("[data-aksi=beranda]", () => {
    Suara.diam();
    layarBeranda();
  });
  on("[data-aksi=istirahat]", () => {
    Suara.diam();
    layarIstirahat();
  });
  on(".kartu-hewan", (e, el) => {
    el.classList.add("terbuka");
    if (kartu) Suara.ucap(`${kartu.nama}. ${kartu.fakta}`);
  });

  Bunyi.hadiah();
  konfeti();
  await Suara.ucap(`Hebat, ${p.nama}! Kamu dapat ${r.bintang} bintang.`);
  if (S.ronde !== r) return;

  if (tahapBaru > tahapLama) {
    const wadah = $("#partnerHasil");
    if (!wadah) return;
    wadah.classList.add("kilau");
    await tunda(1100);
    if (S.ronde !== r) return;
    wadah.innerHTML = rupa(pt, tahapBaru);
    wadah.classList.remove("kilau");
    wadah.classList.add("muncul");
    $("#namaPartner").textContent = pt.nama[tahapBaru];
    Bunyi.hadiah();
    konfeti(80);
    await Suara.ucap(
      tahapLama === 0
        ? `Wah! Telurnya menetas! Ini ${pt.nama[tahapBaru]}!`
        : `Wah! ${pt.nama[tahapLama]} tumbuh menjadi ${pt.nama[tahapBaru]}!`,
    );
    if (S.ronde !== r) return;
    const baru = (pt.jurus || []).find((j) => j.tahap === tahapBaru);
    const kotakJurus = $("#jurusBaru");
    if (baru && kotakJurus) {
      kotakJurus.hidden = false;
      if($("#partnerHasil"))pentas(false,pt.id,baru.tahap);
      kotakJurus.innerHTML = `<span>⚡ Jurus baru</span><b>${esc(baru.nama)}</b><small>${esc(baru.fakta)}</small>`;
      Bunyi.hadiah();
      await Suara.ucap(`Jurus baru! ${baru.nama}! ${baru.fakta}`);
      if (S.ronde !== r) return;
    }
  }
  if (kartu) {
    await tunda(300);
    const el = $(".kartu-hewan");
    if (!el || S.ronde !== r) return;
    el.classList.add("terbuka");
    await Suara.ucap(`Kartu baru! ${kartu.nama}. ${kartu.fakta}`);
  }
}

/* ---------- Layar: album hewan ---------- */
function layarAlbum() {
  const d = dataAnak();
  const semua = semuaKoleksi();
  // Kartu yang sudah dimiliki tampil paling depan, sesuai urutan didapat.
  const urut = [
    ...d.kartu.map((id) => semua.find((k) => k.id === id)).filter(Boolean),
    ...semua.filter((k) => !d.kartu.includes(k.id)),
  ];
  const isi = urut
    .map((k) => {
      const punya = d.kartu.includes(k.id);
      return punya
        ? `<button class="slot-album ${k.langka ? "emas" : ""}" data-id="${esc(k.id)}">${gbr(k.gambar)}<small>${esc(k.nama)}</small></button>`
        : '<div class="slot-album kosong"><span class="emoji">❓</span></div>';
    })
    .join("");
  tampil(`${atas()}<h2 class="judul-layar">🃏 Album Hewan ${d.kartu.length}/${semua.length}</h2>
    <p class="petunjuk-teks">Selesaikan ronde untuk mendapat kartu baru. Kartu emas adalah hewan langka Indonesia!</p>
    <section class="grid-album">${isi}</section>`);
  ikatAtas(layarBeranda);
  on(".slot-album[data-id]", (e, el) => {
    const k = semua.find((x) => x.id === el.dataset.id);
    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML =
      kartuHewanHTML(k, true) +
      '<p class="tutup-modal">Ketuk untuk menutup</p>';
    m.addEventListener("click", () => {
      Suara.diam();
      m.remove();
    });
    document.body.appendChild(m);
    Suara.ucap(`${k.nama}. ${k.fakta}`);
  });
}

/* ---------- Layar: istirahat ---------- */
function layarIstirahat() {
  hentikanHitungWaktu();
  const p = profil();
  const misi = pilihAcak(S.cfg.aktivitasIstirahat);
  tampil(
    `<section class="istirahat">
      <div class="emoji raksasa">🌤️</div>
      <h2>Waktunya istirahat, ${esc(p.nama)}!</h2>
      <p>Hari ini kamu sudah belajar ${Math.round(menitTerpakai())} menit.</p>
      <div class="misi">🎯 ${esc(misi)}</div>
      <p class="petunjuk-teks">Partnermu juga perlu istirahat. Sampai jumpa besok!</p>
      <button class="tombol-besar" data-aksi="rumah">🏠 Kembali</button>
    </section>`,
    "layar-istirahat",
  );
  S.kembali = layarProfil;
  on("[data-aksi=rumah]", () => {
    Suara.diam();
    layarProfil();
  });
  Suara.ucap(`Waktunya istirahat, ${p.nama}! Misi untukmu: ${misi}`);
}

/* ---------- Gerbang orang tua ---------- */
function layarGerbang() {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  let isi = "";
  tampil(
    `<section class="gerbang">
      <h2>Khusus Ayah dan Bunda</h2>
      <p>Berapa ${a} × ${b}?</p>
      <div class="layar-angka" id="layarAngka">&nbsp;</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "OK"].map((x) => `<button data-k="${x}">${x}</button>`).join("")}</div>
      <button class="tombol-teks" data-aksi="batal">Batal</button>
    </section>`,
    "layar-gerbang",
  );
  S.kembali = layarProfil;
  const layar = $("#layarAngka");
  on(".pad button", (e, el) => {
    const k = el.dataset.k;
    if (k === "⌫") isi = isi.slice(0, -1);
    else if (k === "OK") {
      if (+isi === a * b) return layarOrtu();
      isi = "";
      layar.classList.remove("goyang");
      void layar.offsetWidth;
      layar.classList.add("goyang");
    } else if (isi.length < 3) isi += k;
    layar.textContent = isi || "\u00a0";
  });
  on("[data-aksi=batal]", () => layarProfil());
}

/* ---------- Panel orang tua ---------- */
function layarOrtu(pesan = "") {
  hentikanHitungWaktu();
  S.pid = null;
  const indo = Suara.indo();
  const semuaTopik = Object.values(S.konten).flatMap((k) =>
    k.topik.map((t) => ({ ...t, mapel: k.nama })),
  );
  const totalSoal = semuaTopik.reduce((n, t) => n + t.soal.length, 0);

  const anak = S.cfg.profil
    .map((p) => {
      const d = dataAnak(p.id);
      const pt = S.cfg.partner.find((x) => x.id === d.partner);
      const topik = semuaTopik
        .filter((t) => p.level.includes(t.level))
        .map((t) => {
          const kuasai = t.soal.filter(
            (s) => (d.soal[s.id]?.kotak || 0) >= 3,
          ).length;
          const salah = t.soal.reduce(
            (n, s) => n + (d.soal[s.id]?.salah || 0),
            0,
          );
          return `<tr><td>${esc(t.mapel)}: ${esc(t.nama)}</td><td>${kuasai}/${t.soal.length}</td><td>${salah}</td></tr>`;
        })
        .join("");
      const kec = d.kecepatan ?? p.kecepatanSuara ?? 1;
      return `<div class="panel" style="--warna:${p.warna}">
      <h3>${esc(p.nama)}</h3>
      <p>⭐ ${d.bintang} bintang · 🃏 ${d.kartu.length} kartu · ${d.ronde} ronde · Partner: ${pt ? esc(pt.nama[tahapPartner(d.bintang,pt)]) : "belum memilih"}</p>
      <p>Waktu hari ini: ${Math.round(menitTerpakai(p.id))} dari ${batasMenit(p.id) || "tanpa batas"} menit</p>
      <div class="baris-tombol">
        <button class="tombol-kecil" data-aksi="bonus" data-pid="${p.id}">+10 menit hari ini</button>
        <button class="tombol-kecil bahaya" data-aksi="reset" data-pid="${p.id}">Reset progres</button>
      </div>
      ${laporan(d,p)}
      ${p.id==="harun"?`      <label>Kecepatan bantuan baca: <b id="kec-${p.id}">${kec.toFixed(2)}</b>
        <input type="range" min="0.6" max="1.3" step="0.05" value="${kec}" data-aksi="kecepatan" data-pid="${p.id}"></label>`:"<p>Membaca mandiri tanpa narasi.</p>"}
      <table><thead><tr><th>Topik</th><th>Dikuasai</th><th>Salah</th></tr></thead><tbody>${topik}</tbody></table>
    </div>`;
    })
    .join("");

  tampil(
    `<nav class="atas"><button class="tombol-ikon" data-aksi="keluar" aria-label="Kembali">⬅️</button><div class="chip">Panel Orang Tua</div><span></span></nav>
    ${pesan ? `<div class="pesan">${esc(pesan)}</div>` : ""}
    ${anak}
    <div class="panel">
      <h3>Suara</h3>
      ${
        indo.length
          ? `<p>Ditemukan ${indo.length} suara bahasa Indonesia.</p>
           <select id="pilihSuara">${indo.map((v) => `<option value="${esc(v.voiceURI)}" ${Suara.voice?.voiceURI === v.voiceURI ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})${v.localService ? " · offline" : ""}</option>`).join("")}</select>`
          : `<p class="peringatan">Suara bahasa Indonesia belum ditemukan di perangkat ini. Di Android: buka Setelan, cari "Output text-to-speech", pilih mesin Google, lalu unduh data suara Bahasa Indonesia. Setelah itu tutup dan buka lagi aplikasi ini.</p>`
      }
      <div class="baris-tombol"><button class="tombol-kecil" data-aksi="tes">🔊 Tes suara</button></div>
    </div>
    <div class="panel">
      <h3>Data</h3>
      <p>Konten versi ${esc(S.cfg.versiKonten)} · ${totalSoal} soal · ${semuaKoleksi().length} kartu hewan</p>
      <div class="baris-tombol">
        <button class="tombol-kecil" data-aksi="ekspor">⬇️ Simpan cadangan progres</button>
        <label class="tombol-kecil">⬆️ Pulihkan dari cadangan<input type="file" accept="application/json,.json" id="berkasImpor" hidden></label>
      </div>
    </div>`,
    "layar-ortu",
  );
  S.kembali = layarProfil;
  document.querySelectorAll("[data-anak]").forEach(el=>el.onchange=()=>{
    const d=dataAnak(el.dataset.anak);
    const jeda=new Set(d.jeda||[]);
    if(el.checked) jeda.delete(el.dataset.mapel); else jeda.add(el.dataset.mapel);
    if(Object.keys(S.konten).every(k=>jeda.has(k))){
      el.checked=true; window.alert("Pilih minimal satu pelajaran."); return;
    }
    d.jeda=[...jeda]; simpan();
  });

  on("[data-aksi=keluar]", () => layarProfil());
  on("[data-aksi=bonus]", (e, el) => {
    const d = dataAnak(el.dataset.pid);
    const h = hariIni();
    d.bonusMenit[h] = (d.bonusMenit[h] || 0) + 10;
    simpan();
    layarOrtu(
      `Waktu ${profil(el.dataset.pid).nama} hari ini ditambah 10 menit.`,
    );
  });
  on("[data-aksi=reset]", (e, el) => {
    if (!el.dataset.yakin) {
      el.dataset.yakin = "1";
      el.textContent = "Yakin? Ketuk sekali lagi";
      setTimeout(() => {
        if (el.isConnected) {
          delete el.dataset.yakin;
          el.textContent = "Reset progres";
        }
      }, 4000);
      return;
    }
    delete S.simpan.anak[el.dataset.pid];
    simpan();
    layarOrtu(`Progres ${profil(el.dataset.pid).nama} sudah dihapus.`);
  });
  document.querySelectorAll("[data-aksi=kecepatan]").forEach((el) =>
    el.addEventListener("input", () => {
      dataAnak(el.dataset.pid).kecepatan = +el.value;
      $(`#kec-${el.dataset.pid}`).textContent = (+el.value).toFixed(2);
      simpan();
    }),
  );
  $("#pilihSuara")?.addEventListener("change", (e) => {
    S.simpan.suaraURI = e.target.value;
    simpan();
    Suara.pilih();
    Suara.ucap("Halo! Ini suara yang baru.", { rate: 1 });
  });
  on("[data-aksi=tes]", () =>
    Suara.ucap("Halo Harun dan Shanum! Ayo belajar bersama.", { rate: 1 }),
  );
  on("[data-aksi=ekspor]", () => {
    const blob = new Blob([JSON.stringify(S.simpan, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `jelajah-ilmu-progres-${hariIni()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  });
  $("#berkasImpor").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data.anak !== "object")
        throw new Error("bukan file cadangan Jelajah Ilmu");
      S.simpan = data;
      simpan();
      Suara.pilih();
      layarOrtu("Progres berhasil dipulihkan.");
    } catch (err) {
      layarOrtu(`Gagal memulihkan: ${err.message}`);
    }
  });
}

/* ---------- Mulai aplikasi ---------- */
async function muatJSON(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  const teks = await r.text();
  try {
    return JSON.parse(teks);
  } catch (e) {
    throw new Error(`${path}: format JSON salah (${e.message})`);
  }
}

async function init() {
  S.simpan = muatSimpan();
  S.simpan.anak ??= {};
  try {
    S.cfg = await muatJSON("data/pengaturan.json");
    temukan();
    S.mapel = (await muatJSON("data/mapel.json")).mapel;
    for (const m of S.mapel) {
      if (!m.aktif || !m.file) continue;
      try {
        S.konten[m.id] = await muatJSON(m.file);
      } catch (e) {
        console.error(e);
        m.aktif = false;
        m.galat = e.message;
      }
    }
  } catch (e) {
    tampil(`<section class="galat"><h2>Ups, data gagal dimuat</h2><p>${esc(e.message)}</p>
      <p>Periksa file di folder data. Jalankan <code>python alat/cek_konten.py</code> untuk mencari kesalahan.</p></section>`);
    return;
  }
  const galat = S.mapel.filter((m) => m.galat);
  Suara.init();
  document.title = S.cfg.namaAplikasi;
  layarProfil();
  if(location.hash==="#galeri")galeri(); else if(location.hash==="#arunika")pentas(true);
  if (galat.length)
    console.warn(
      "Mapel gagal dimuat:",
      galat.map((m) => m.galat),
    );

  // Tombol kembali Android: pindah ke layar sebelumnya, bukan keluar aplikasi.
  history.pushState({ jelajah: 1 }, "");
  window.addEventListener("popstate", () => {
    if (S.kembali) {
      history.pushState({ jelajah: 1 }, "");
      Suara.diam();
      $(".modal")?.remove();
      S.kembali();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) Suara.diam();
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker
      .register("sw.js")
      .catch((e) => console.warn("Service worker gagal", e));
  }
}

init();

// Alat bantu visual. Semua gambar dibuat di perangkat.
function visualSoal(v) {
  if (!v) return "";
  let isi;
  if (v.apel) isi='<div class="buah">'+'<span>🍎</span>'.repeat(v.apel)+'</div>';
  if (v.ikan) isi='🐟'.repeat(v.ikan+Math.min(0,v.ubah))+
    (v.ubah>0?' <b>+</b> ':' ')+'<span class="'+(v.ubah<0?'pergi':'baru')+'">'+'🐟'.repeat(Math.abs(v.ubah))+'</span>';
  if (v.flag) isi='<div role="img" aria-label="Bendera" class="flag '+esc(v.flag)+'"></div>';
  if (v.grid) isi=(v.level===2?'<small>↑ Utara · Timur →</small>':'')+
    '<div class="kota">'+v.grid.map((n,i)=>'<div class="'+(v.start===i?'mulai':'')+'">'+
    ['🏫','🏠','🏪','🌳','💧','🌻','🚉','🛍️','🏛️'][i]+'<small>'+esc(n)+'</small></div>').join('')+'</div>';
  if (v.nusantara) isi='<small>↑ Utara · Skema letak pulau, tanpa skala</small><div class="pulau"><span>Sumatra</span><span>Kalimantan</span><span>Sulawesi</span><span>Maluku</span><span>Papua</span><span>Jawa</span><span>Bali</span></div>';
  return '<div class="alat">'+isi+'</div>';
}

function aktifUntuk(mid,pid=S.pid) {
  return !dataAnak(pid).jeda?.includes(mid);
}
function catatRonde(d,r) {
  const tanggal=hariIni();
  if(d.harian?.tanggal!==tanggal) d.harian={tanggal,topik:[]};
  if(!d.harian.topik.includes(r.tid)) d.harian.topik.push(r.tid);
  d.riwayat=[{tanggal,tid:r.tid,tepat:r.tepat,total:r.soal.length},...(d.riwayat||[])].slice(0,30);
}
function petualangan(d) {
  const sudah=d.harian?.tanggal===hariIni()?d.harian.topik:[];
  const daftar=Object.values(S.konten).filter(k=>aktifUntuk(k.id))
    .map(k=>({k,ts:k.topik.filter(t=>profil().level.includes(t.level)&&!sudah.includes(t.id))}))
    .filter(x=>x.ts.length);
  const n=sudah.length;
  if(n>=3||!daftar.length) return '<p class="misi">🏆 Misi selesai! Tiga topik hari ini.</p>';
  const {k,ts}=daftar[(new Date().getDay()+n)%daftar.length];
  const t=ts.sort((a,b)=>penguasaan(a)-penguasaan(b))[0];
  return '<button class="misi" data-misi="'+esc(k.id)+'" data-topik="'+esc(t.id)+'"><small>JEJAK HARI INI · '+n+'/3 '+['🌱','⛺','🏔️'][n]+'</small><b>'+esc(k.ikon)+' '+esc(t.nama)+' →</b><small>Selesaikan 3 topik berbeda</small></button>';
}
function laporan(d,p) {
  const mapel=Object.values(S.konten);
  const topik=mapel.flatMap(k=>k.topik);
  const riwayat=(d.riwayat||[]).slice(0,5);
  const baris=riwayat.map(x=>'<li>'+esc(x.tanggal)+' · '+esc(topik.find(t=>t.id===x.tid)?.nama||'Latihan')+' · '+Number(x.tepat)+'/'+Number(x.total)+'</li>').join('');
  const fokus=riwayat.filter(x=>x.tepat<x.total).sort((a,b)=>a.tepat/a.total-b.tepat/b.total)[0];
  return '<details><summary>Latihan terakhir & materi</summary><p>Benar pada percobaan pertama (5 ronde terakhir)</p><ul>'+baris+'</ul>'+
    (!baris?'<p>Belum ada ronde sejak pembaruan.</p>':fokus?'<p>Coba ulang bersama: '+esc(topik.find(t=>t.id===fokus.tid)?.nama||'')+'</p>':'<p>Semua tepat. Coba topik baru!</p>')+
    '<p>Pelajaran yang ditampilkan</p>'+mapel.map(k=>'<label><input type="checkbox" data-anak="'+p.id+'" data-mapel="'+k.id+'" '+(aktifUntuk(k.id,p.id)?'checked':'')+'> '+esc(k.nama)+'</label>').join('')+'</details>';
}



const legenda={
 api:['Api · Batu','#ea5423','Cinder Pipcoal Kilnap Rolvex Calderoll','Ember Puff|Magma Shell|Inferno Spin|Caldera Break','Udara panas cenderung naik.|Magma adalah batuan cair di dalam Bumi.|Trenggiling menggulung untuk melindungi diri.|Kaldera bisa terbentuk saat puncak gunung api runtuh.'],
 air:['Air · Suara','#137dbd','Ripple Blooplet Chimelle Sonaria Orchabyss','Bubble Pop|Echo Bell|Healing Melody|Abyssal Symphony','Gelembung udara naik di air.|Gema adalah bunyi yang memantul.|Bunyi berasal dari getaran.|Bunyi merambat lebih cepat di air daripada di udara.'],
 alam:['Alam · Tanah','#208350','Pip Nibbud Mosscoil Grovault Terrarium','Berry Bounce|Vine Trap|Forest Shelter|Genesis Garden','Biji dapat tumbuh menjadi tanaman baru.|Sulur membantu tanaman memanjat.|Tajuk pohon memberi tempat teduh.|Tumbuhan memakai cahaya untuk membuat makanan.'],
 listrik:['Listrik · Logam','#ab6500','Static Zippit Fluxbit Polarityx Voltaxis','Static Hop|Magnetic Pull|Plasma Web|Polarity Collapse','Listrik statis bisa menarik potongan kertas.|Magnet menarik besi.|Kilat membentuk plasma di udara.|Kutub magnet yang sama saling menolak.'],
 bayang:['Mimpi · Bayangan','#8041b8','Dusk Winkit Dozelle Velveil Somnox','Sleep Dust|Dream Bubble|Phantom Cloak|Nightmare Eclipse','Tidur membantu tubuh beristirahat.|Tidur membantu kita mengingat pelajaran.|Bayangan muncul saat cahaya terhalang.|Gerhana Bulan terjadi saat Bulan masuk ke bayangan Bumi.'],
 langit:['Kosmik · Angin','#394fbd','Orbit Finnyx Cirrofin Lunatide Asterwhale','Cloud Splash|Sky Current|Gravity Ring|Galaxy Cascade','Awan berisi butiran air atau kristal es.|Angin adalah udara yang bergerak.|Gravitasi menjaga Bulan mengorbit Bumi.|Bumi berada di galaksi Bima Sakti.']
};
const baris=id=>Object.keys(legenda).indexOf(id);
const atlas=id=>'js/spirit'+baris(id)+'.jpg';
function temukan(){
 S.cfg.partner=Object.entries(legenda).map(([id,[tipe,warna,n,m,f]])=>{
 const nama=n.split(' '),telur='Telur '+nama[0];
 return {id,tipe,warna,warnaGelap:'#233153',nama,telur,petunjuk:tipe+' • '+nama[4],jurus:m.split('|').map((nama,i)=>({nama,tahap:i+1,fakta:f.split('|')[i]}))};
 });
}
function crop(id,t){
 const [y,b,x]=[[54,258,[0,211,385,598,863,1145]],[302,495,[0,183,385,594,813,1145]],[535,723,[0,176,378,540,815,1145]],[767,935,[0,156,329,527,792,1145]],[974,1142,[0,170,315,538,787,1145]],[1183,1336,[0,159,322,525,793,1145]]][baris(id)];
 return [x[t],y,x[t+1]-x[t],b-y];
}
function rupa(pt,t){
 const [x,y,w,h]=crop(pt.id,t);
 return '<svg class="svg-partner" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+pt.nama[t]+'" style="border-radius:18%;overflow:hidden;width:100%;height:auto"><defs><clipPath id="clip'+pt.id+t+'"><rect width="'+w+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#clip'+pt.id+t+')"><image href="js/guide.png" width="1145" height="1374" x="'+(-x)+'" y="'+(-y)+'"/></g></svg>';
}
function galeri(){
 const back=S.pid?layarBeranda:layarProfil;
 tampil(`<section style="background:#10142b;border-radius:24px;color:white;padding:16px;text-align:center"><button class="tombol-kecil" id="pulang">← Kembali</button><h2 style="color:#ffdb91;margin:16px">Galeri Monster</h2><p>Coba jurus sepuasmu. Bintangmu tetap sama.</p>`+S.cfg.partner.map(p=>`<article style="margin:14px auto;padding:16px 8px;background:#212949;border-radius:16px;max-width:580px"><h3 style="color:white">${p.nama[4]}</h3><small style="color:#90eaff">${p.tipe}</small><div style="display:flex;gap:4px;margin:16px auto;align-items:end">${p.nama.map((n,i)=>`<div style="width:20%;min-width:0;font-size:11px;color:white;overflow-wrap:anywhere">${rupa(p,i)}<br>${n}<br><b style="color:#ffcf75">★ ${[0,3,40,120,300][i]}</b></div>`).join('')}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${p.jurus.map(j=>`<button data-film="${p.id}" data-t="${j.tahap}" style="color:white;background:#374671;border-radius:12px;font-size:13px;min-height:48px;padding:5px">▶ ${j.nama}</button>`).join('')}</div>${S.pid?`<button class="tombol-kecil" style="margin-top:12px" data-pilih="${p.id}">Pilih partner · ${p.nama[tahapPartner(dataAnak().bintang,p)]}</button>`:''}</article>`).join('')+'</section>');
 S.kembali=back;on('#pulang',back);on('[data-film]',(e,b)=>pentas(true,b.dataset.film,+b.dataset.t));
 on('[data-pilih]',(e,b)=>{dataAnak().partner=b.dataset.pilih;simpan();layarBeranda()});
}
function pentas(preview=false,id='api',t=4){
 document.querySelector('#film')?.remove();
 const p=S.cfg.partner.find(a=>a.id===id),j=p.jurus[t-1],k=baris(id);
 const d=document.createElement('dialog');
 d.id='film';d.style.cssText='width:min(92vw,480px);max-height:94dvh;overflow:auto;background:#101630;color:white;text-align:center;padding:16px;border:0;border-radius:24px;margin:auto';
 d.innerHTML=`<small style="color:#a4e7ff">${preview?'Uji coba':'Jurus'} · ${p.nama[t]} · ${p.tipe}</small><h2 style="color:#ffdb91;margin:8px">${j.nama}</h2><canvas width="720" height="720" style="width:min(100%,50dvh);border-radius:18px"></canvas><p style="margin:12px;color:white">${j.fakta}</p><button class="tombol-kecil">↻ Ulangi</button> <button class="tombol-kecil">Tutup</button>`;
 document.body.append(d);d.showModal();d.onclose=()=>d.remove();
 const c=d.querySelector('canvas').getContext('2d'),[repeat,close]=d.querySelectorAll('button'),im=new Image();
 close.onclick=()=>d.close();repeat.disabled=true;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function play(){
 repeat.disabled=true;
 let start;
 function draw(now){
 if(!d.open||!d.isConnected)return;
 start??=now;
 const u=Math.min(1,(now-start)/5000),a=reduce?.55:u,pi=Math.PI,pulse=Math.sin(pi*a)**2;
 c.save();c.fillStyle='#101630';c.fillRect(0,0,720,720);c.translate(360,360);
 if(t===4){
 const w=im.width/4,h=im.height/3,z=720+84*pulse;
 const f=11*a,i=Math.floor(f),v=f-i;
 function pose(n){c.drawImage(im,n%4*w+4,Math.floor(n/4)*h+4,w-8,h-8,-z/2,-z/2,z,z)}
 pose(i);if(i<11){c.globalAlpha=v*v*(3-2*v);pose(i+1);c.globalAlpha=1}
 }else{
 const [x,y,w,h]=crop(id,t),s=595/Math.max(w,h);
 c.fillStyle=p.warna;c.fillRect(-360,-360,720,720);
 c.save();c.translate(0,-38*pulse);c.rotate(.09*Math.sin(4*pi*a)*pulse);
 c.beginPath();c.roundRect(-w*s/2,-h*s/2,w*s,h*s,48);c.clip();
 c.drawImage(im,x,y,w,h,-w*s/2,-h*s/2,w*s,h*s);c.restore();
 }
 c.strokeStyle=c.fillStyle=['#ffb429','#63efff','#8dff64','#ffe437','#cf87ff','#ffe2a2'][k];c.shadowColor=c.fillStyle;c.shadowBlur=12;
 for(let n=0;n<16+t*6;n++){
 const q=(a*(1+t*.42)+n*.618)%1,r=100+q*365,theta=n*2.4+a*pi*(k===5?3:1);
 c.save();c.globalAlpha=pulse*Math.sin(q*pi);c.rotate(theta);c.translate(r,0);c.lineWidth=5;c.beginPath();
 if(k===0){c.moveTo(-62,0);c.quadraticCurveTo(16,-23,24,0);c.quadraticCurveTo(16,14,-62,0);c.fill()}
 if(k===1){c.arc(0,0,7+22*q,0,2*pi);c.stroke()}
 if(k===2){c.rotate(q*9);c.ellipse(0,0,24,8,0,0,2*pi);c.fill()}
 if(k===3){c.moveTo(-83,0);c.lineTo(-20,-14);c.lineTo(-30,10);c.lineTo(50,0);c.stroke()}
 if(k===4){c.arc(0,0,23,0,pi*1.5);c.quadraticCurveTo(-9,12,23,0);c.fill()}
 if(k===5){c.moveTo(0,-28);c.lineTo(6,-6);c.lineTo(20,0);c.lineTo(6,6);c.lineTo(0,28);c.lineTo(-6,6);c.lineTo(-20,0);c.lineTo(-6,-6);c.fill()}
 c.restore();
 }
 c.restore();
 if(u<1&&!reduce)requestAnimationFrame(draw);else repeat.disabled=false;
 }
 requestAnimationFrame(draw);
 }
 repeat.onclick=play;im.onload=play;im.onerror=()=>{d.querySelector('p').textContent='Gambar belum termuat. Coba buka kembali galeri.'};im.src=t===4?atlas(id):'js/guide.png';
}
const gerak=document.createElement('style');
gerak.textContent='@keyframes napas{0%,100%{transform:translateY(0)}50%{transform:translateY(-5%) rotate(1deg)}}@media(prefers-reduced-motion:no-preference){.partner-besar svg,article .svg-partner{animation:napas 5s ease-in-out infinite}}#film::backdrop{background:#060920dc}';
document.head.append(gerak);