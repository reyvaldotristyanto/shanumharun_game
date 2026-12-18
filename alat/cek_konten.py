"""Periksa file konten Jelajah Ilmu sebelum di-upload.

Cara pakai (dari folder utama proyek):
    python alat/cek_konten.py

Skrip ini mencari kesalahan umum: JSON rusak, id soal ganda, indeks jawaban
di luar jangkauan, kelompok tidak ada, dan file gambar yang tidak ditemukan.
"""

import json
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
TIPE = {"pilih", "benarsalah", "urutkan", "cocokkan", "kelompokkan"}
EKSTENSI_GAMBAR = (".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif")

galat: list[str] = []
peringatan: list[str] = []


def muat(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        galat.append(f"{path.relative_to(AKAR)}: file tidak ditemukan")
    except json.JSONDecodeError as e:
        galat.append(
            f"{path.relative_to(AKAR)}: JSON rusak di baris {e.lineno}, kolom {e.colno} ({e.msg})"
        )
    return None


def cek_gambar(g, lokasi):
    if (
        isinstance(g, str)
        and g.lower().endswith(EKSTENSI_GAMBAR)
        and not (AKAR / g).exists()
    ):
        galat.append(f"{lokasi}: gambar '{g}' tidak ditemukan")


def cek_soal(s, lokasi, level_ada):
    tipe = s.get("tipe")
    if tipe not in TIPE:
        galat.append(
            f"{lokasi}: tipe '{tipe}' tidak dikenal. Pilih salah satu: {', '.join(sorted(TIPE))}"
        )
        return
    if not s.get("teks"):
        galat.append(f"{lokasi}: 'teks' kosong")
    cek_gambar(s.get("gambar"), lokasi)

    if tipe == "pilih":
        opsi = s.get("pilihan", [])
        if len(opsi) < 2:
            galat.append(f"{lokasi}: 'pilihan' minimal 2")
        j = s.get("jawaban")
        if not isinstance(j, int) or not 0 <= j < len(opsi):
            galat.append(
                f"{lokasi}: 'jawaban' harus angka 0 sampai {len(opsi) - 1} (urutan pilihan, mulai dari 0)"
            )
        for o in opsi:
            if not (o.get("label") or o.get("gambar")):
                galat.append(f"{lokasi}: ada pilihan tanpa label dan tanpa gambar")
            cek_gambar(o.get("gambar"), lokasi)
    elif tipe == "benarsalah":
        if not isinstance(s.get("jawaban"), bool):
            galat.append(
                f"{lokasi}: 'jawaban' harus true atau false (tanpa tanda kutip)"
            )
    elif tipe == "urutkan":
        u = s.get("urutan", [])
        if len(u) < 2:
            galat.append(f"{lokasi}: 'urutan' minimal 2")
        for o in u:
            cek_gambar(o.get("gambar"), lokasi)
    elif tipe == "cocokkan":
        p = s.get("pasangan", [])
        if len(p) < 2:
            galat.append(f"{lokasi}: 'pasangan' minimal 2")
        for pas in p:
            if not isinstance(pas, list) or len(pas) != 2:
                galat.append(f"{lokasi}: setiap pasangan harus berisi tepat 2 kartu")
                continue
            for o in pas:
                cek_gambar(o.get("gambar"), lokasi)
    elif tipe == "kelompokkan":
        k = s.get("kelompok", [])
        if len(k) < 2:
            galat.append(f"{lokasi}: 'kelompok' minimal 2")
        for it in s.get("item", []):
            if not isinstance(it.get("kelompok"), int) or not 0 <= it["kelompok"] < len(
                k
            ):
                galat.append(
                    f"{lokasi}: item '{it.get('label')}' punya kelompok {it.get('kelompok')}, padahal hanya ada 0 sampai {len(k) - 1}"
                )
            cek_gambar(it.get("gambar"), lokasi)
    if not s.get("penjelasan"):
        peringatan.append(f"{lokasi}: belum ada 'penjelasan'")


def main():
    cfg = muat(AKAR / "data/pengaturan.json")
    mapel = muat(AKAR / "data/mapel.json")
    level_ada = set()
    if cfg:
        for p in cfg.get("profil", []):
            level_ada.update(p.get("level", []))
        if len(cfg.get("bintangTahap", [])) != 4:
            galat.append(
                "pengaturan.json: 'bintangTahap' harus berisi 4 angka (telur, tahap 1, tahap 2, tahap 3)"
            )
        for pt in cfg.get("partner", []):
            if len(pt.get("nama", [])) != 4:
                galat.append(
                    f"pengaturan.json: partner '{pt.get('id')}' harus punya 4 nama"
                )

    semua_id: dict[str, str] = {}
    jumlah = 0
    for m in (mapel or {}).get("mapel", []):
        if not m.get("aktif"):
            continue
        k = muat(AKAR / m["file"])
        if not k:
            continue
        for t in k.get("topik", []):
            if t.get("level") not in level_ada:
                peringatan.append(
                    f"{m['file']} topik '{t.get('id')}': level {t.get('level')} tidak dipakai profil mana pun"
                )
            for s in t.get("soal", []):
                jumlah += 1
                lokasi = f"{m['file']} > {t.get('id')} > {s.get('id', '(tanpa id)')}"
                sid = s.get("id")
                if not sid:
                    galat.append(f"{lokasi}: soal tanpa 'id'")
                elif sid in semua_id:
                    galat.append(
                        f"{lokasi}: id '{sid}' sudah dipakai di {semua_id[sid]}"
                    )
                else:
                    semua_id[sid] = lokasi
                cek_soal(s, lokasi, level_ada)
        id_kartu = [c.get("id") for c in k.get("koleksi", [])]
        if len(id_kartu) != len(set(id_kartu)):
            galat.append(f"{m['file']}: ada id kartu koleksi yang ganda")
        for c in k.get("koleksi", []):
            cek_gambar(c.get("gambar"), f"{m['file']} > koleksi > {c.get('id')}")

    for p in peringatan:
        print("PERINGATAN:", p)
    for g in galat:
        print("GALAT:", g)
    if galat:
        print(f"\nDitemukan {len(galat)} galat. Perbaiki dulu sebelum upload.")
        sys.exit(1)
    print(f"\nKonten aman. {jumlah} soal diperiksa.")


if __name__ == "__main__":
    main()
