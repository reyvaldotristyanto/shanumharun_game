# Jelajah Ilmu

Aplikasi belajar offline berbasis web untuk Harun dan Shanum. Versi 1 berisi Biologi.

## Isi folder

```
index.html              halaman utama
css/style.css           tampilan
js/app.js               mesin aplikasi (jarang perlu diubah)
js/partner.js           gambar monster partner
data/pengaturan.json    profil anak, partner, batas waktu, kalimat pujian
data/mapel.json         daftar mata pelajaran
data/biologi.json       soal Biologi dan kartu album hewan
img/                    gambar tambahan (svg/png)
icons/                  ikon aplikasi
sw.js                   service worker untuk mode offline
alat/cek_konten.py      pemeriksa konten sebelum upload
```

## Mencoba di laptop

Buka terminal di folder ini, lalu jalankan:

```
python -m http.server 8000
```

Buka `http://localhost:8000` di Chrome. Jangan membuka `index.html` dengan klik ganda, karena Chrome memblokir pemuatan data dari `file://`.

## Memasang di Android (gratis, lewat GitHub Pages)

1. Buat repositori baru di GitHub, misalnya `jelajah-ilmu`.
2. Upload semua isi folder ini ke repositori tersebut.
3. Buka Settings > Pages. Pilih branch `main` dan folder `/ (root)`, lalu Save.
4. Tunggu 1 sampai 2 menit. Alamatnya menjadi `https://NAMA-ANDA.github.io/jelajah-ilmu/`.
5. Buka alamat itu di Chrome Android. Ketuk menu titik tiga, lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".
6. Buka aplikasi sekali saat online. Setelah itu aplikasi berjalan tanpa internet.

## Suara bahasa Indonesia offline

Aplikasi memakai text-to-speech bawaan Android.

1. Buka Setelan Android dan cari "Output text-to-speech".
2. Pilih mesin "Layanan Ucapan Google" (Speech Services by Google).
3. Buka pengaturan mesin, pilih "Instal data suara", lalu unduh Bahasa Indonesia.
4. Buka Panel Orang Tua di aplikasi (ikon ⚙️ di layar pilih pemain) dan tekan "Tes suara".

Nama menu bisa sedikit berbeda antar merek HP.

## Panel Orang Tua

Ketuk ikon ⚙️ di pojok kanan bawah layar pilih pemain, lalu jawab soal perkalian. Panel ini berisi:

1. Progres tiap anak per topik: jumlah soal yang dikuasai dan jumlah salah.
2. Tambahan waktu 10 menit untuk hari ini.
3. Kecepatan suara per anak.
4. Pilihan suara Indonesia.
5. Cadangan progres (simpan dan pulihkan file JSON). Lakukan sebelum ganti HP.

## Mengatur profil anak (`data/pengaturan.json`)

| Kolom                 | Arti                                                                      |
| --------------------- | ------------------------------------------------------------------------- |
| `level`               | Topik level berapa yang muncul. Harun `[1]`, Shanum `[2]`. Bisa `[1, 2]`. |
| `soalPerRonde`        | Jumlah soal per ronde.                                                    |
| `batasMenitHarian`    | Batas belajar per hari. Isi `0` untuk tanpa batas.                        |
| `kecepatanSuara`      | 1.0 normal. Lebih kecil berarti lebih lambat.                             |
| `bantuanSetelahSalah` | Setelah salah sebanyak ini, jawaban yang benar bersinar.                  |

`bintangTahap` mengatur kapan partner tumbuh: `[telur, tahap 1, tahap 2, tahap 3]`.

## Menambah soal

Buka `data/biologi.json`, cari topik yang diinginkan, lalu tambah soal di dalam `"soal": [ ... ]`. Setiap soal wajib punya `id` unik. Kolom `gambar` boleh berisi emoji (`"🐄"`) atau nama file (`"img/foto-kucing.jpg"`).

Tipe `pilih` (jawaban adalah nomor urut pilihan, mulai dari 0):

```json
{
  "id": "bio-1-suara-10",
  "tipe": "pilih",
  "teks": "Hewan apa yang bersuara ngik ngik?",
  "pilihan": [
    { "gambar": "🐖", "label": "Babi" },
    { "gambar": "🐱", "label": "Kucing" }
  ],
  "jawaban": 0,
  "penjelasan": "Babi bersuara ngik ngik."
}
```

Tipe `benarsalah`:

```json
{
  "id": "bio-2-x-01",
  "tipe": "benarsalah",
  "teks": "Ikan bernapas dengan insang.",
  "gambar": "🐟",
  "jawaban": true,
  "penjelasan": "Benar."
}
```

Tipe `urutkan` (tulis dalam urutan yang benar, aplikasi akan mengacaknya):

```json
{
  "id": "bio-2-x-02",
  "tipe": "urutkan",
  "teks": "Urutkan!",
  "urutan": [
    { "gambar": "🥚", "label": "Telur" },
    { "gambar": "🐣", "label": "Menetas" }
  ]
}
```

Tipe `cocokkan` (setiap pasangan berisi 2 kartu):

```json
{
  "id": "bio-2-x-03",
  "tipe": "cocokkan",
  "teks": "Cocokkan!",
  "pasangan": [
    [
      { "gambar": "🐰", "label": "Kelinci" },
      { "gambar": "🥕", "label": "Wortel" }
    ],
    [
      { "gambar": "🐒", "label": "Monyet" },
      { "gambar": "🍌", "label": "Pisang" }
    ]
  ]
}
```

Tipe `kelompokkan` (nomor kelompok mulai dari 0):

```json
{
  "id": "bio-2-x-04",
  "tipe": "kelompokkan",
  "teks": "Darat atau air?",
  "kelompok": [
    { "label": "Darat", "gambar": "🌳" },
    { "label": "Air", "gambar": "🌊" }
  ],
  "item": [
    { "gambar": "🐟", "label": "Ikan", "kelompok": 1 },
    { "gambar": "🐘", "label": "Gajah", "kelompok": 0 }
  ]
}
```

Kolom tambahan `ucap` (opsional) berisi kalimat yang dibacakan jika berbeda dari `teks`.

## Menambah mata pelajaran baru

1. Salin `data/biologi.json` menjadi misalnya `data/fisika.json`, lalu ganti `id`, `nama`, topik, dan soal.
2. Di `data/mapel.json`, ubah baris Fisika menjadi `"aktif": true` dan tambahkan `"file": "data/fisika.json"`.
3. Tambahkan `"data/fisika.json"` ke daftar `ASET` di `sw.js`, lalu naikkan `VERSI` (misalnya `jelajah-ilmu-v2`).

## Sebelum upload perubahan

1. Jalankan `python alat/cek_konten.py`. Perbaiki semua GALAT yang muncul.
2. Jika mengubah file kode (`.js`, `.css`, `.html`) atau menambah gambar, naikkan `VERSI` di `sw.js`.
3. Upload ke GitHub. HP akan mengambil konten baru saat aplikasi dibuka dalam keadaan online.

Progres anak tersimpan di HP (localStorage), jadi tidak hilang saat konten diperbarui. Progres bisa hilang jika data Chrome dihapus, jadi simpan cadangan secara berkala.
