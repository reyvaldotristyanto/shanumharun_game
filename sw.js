/* Service worker: menyimpan aplikasi di perangkat supaya bisa dipakai offline.
   Setiap kali mengubah kode (js, css, html), naikkan angka VERSI agar perangkat mengambil versi baru.
   File data (.json) selalu dicoba ambil dari internet dulu, lalu memakai salinan offline jika gagal. */
const VERSI = "jelajah-ilmu-v11";
const ASET = [
  "./",
  "index.html",
  "arunika.html",
  "css/style.css",
  "js/partner.js",
  "js/app.js",
  "js/guide.png",
  "js/spirit0.jpg",
  "js/spirit1.jpg",
  "js/spirit2.jpg",
  "js/spirit3.jpg",
  "js/spirit4.jpg",
  "js/spirit5.jpg",

  "manifest.webmanifest",
  "data/pengaturan.json",
  "data/mapel.json",
  "data/biologi.json",
  "data/geografi.json",
  "data/matematika.json",
  "img/kepompong.svg",
  "img/berudu.svg",
  "img/katak-muda.svg",
  "img/akar.svg",
  "img/biji.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "img/monster/api-0.webp",
  "img/monster/api-1.webp",
  "img/monster/api-2.webp",
  "img/monster/api-3.webp",
  "img/monster/air-0.webp",
  "img/monster/air-1.webp",
  "img/monster/air-2.webp",
  "img/monster/air-3.webp",
  "img/monster/alam-0.webp",
  "img/monster/alam-1.webp",
  "img/monster/alam-2.webp",
  "img/monster/alam-3.webp",
  "img/monster/listrik-0.webp",
  "img/monster/listrik-1.webp",
  "img/monster/listrik-2.webp",
  "img/monster/listrik-3.webp",
  "img/monster/bayang-0.webp",
  "img/monster/bayang-1.webp",
  "img/monster/bayang-2.webp",
  "img/monster/bayang-3.webp",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(VERSI)
      .then((c) => c.addAll(ASET.map(path => new Request(new URL(path, self.registration.scope), {cache:"reload"}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("jelajah-ilmu-") && k !== VERSI).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function denganBatasWaktu(promise, ms) {
  return new Promise((ok, gagal) => {
    const t = setTimeout(() => gagal(new Error("timeout")), ms);
    promise.then(
      (r) => {
        clearTimeout(t);
        ok(r);
      },
      (e) => {
        clearTimeout(t);
        gagal(e);
      },
    );
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin)
    return;
  const url = new URL(req.url);

  if (url.pathname.endsWith(".json")) {
    // Data: internet dulu (agar konten baru cepat masuk), salinan offline sebagai cadangan.
    e.respondWith(
      denganBatasWaktu(fetch(req, { cache: "no-cache" }), 3000)
        .then((res) => {
          if (res.ok) {
            const salin = res.clone();
            caches.open(VERSI).then((c) => c.put(req, salin));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })),
    );
    return;
  }

  // Kode dan gambar: salinan offline dulu, internet sebagai cadangan.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (ada) =>
        ada ||
        fetch(req).then((res) => {
          if (res.ok) {
            const salin = res.clone();
            caches.open(VERSI).then((c) => c.put(req, salin));
          }
          return res;
        }),
    ),
  );
});



