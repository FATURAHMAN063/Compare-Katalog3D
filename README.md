# Katalog 3D UMKM Interaktif

Prototipe penelitian untuk katalog produk UMKM dengan visualisasi 3D interaktif,
bagian dari penelitian payung dosen mengenai perbandingan teknologi web 3D
(X3DOM sebagai baseline, teknologi pembanding masih dalam evaluasi).

Tujuan prototipe ini **bukan** e-commerce production-ready, melainkan
*shared research/experimental testbed*: satu aplikasi katalog, satu dataset
produk, satu set aset 3D, yang bisa diuji dengan beberapa mesin render untuk
mendukung penelitian beberapa mahasiswa secara paralel.

## Cara menjalankan

1. Buka folder ini di VS Code.
2. Klik kanan pada `index.html` → **Open with Live Server** (ekstensi
   [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)).
3. Model 3D **wajib** dijalankan lewat server (bukan dibuka langsung sebagai
   file `file://`) agar X3DOM dapat memuat `<inline>` model dengan benar.

Tidak ada langkah instalasi (`npm install`) — semua dependency sudah
di-vendor secara lokal di folder `vendor/`, tidak butuh koneksi internet
kecuali untuk iframe video profil UMKM.

## Dependency (di-vendor lokal, versi dikunci)

| Library | Versi | Lokasi | Alasan vendoring |
|---|---|---|---|
| Vue 3 | 3.5.41 (build produksi) | `vendor/vue-3.5.41.global.prod.js` | lihat [docs/DECISIONS.md](docs/DECISIONS.md) |
| X3DOM | 1.8.3 | `vendor/x3dom-1.8.3/` | idem |

## Struktur project

```
index.html                       shell aplikasi (Vue, in-DOM template)
data.js                          data produk — SAAT INI DUMMY, lihat peringatan di dalamnya
vendor/                          library pihak ketiga, versi dikunci
assets/models/_placeholder/      model 3D placeholder untuk verifikasi (kubus.x3d)
log-perbaikan.txt                riwayat perbaikan bug & perubahan teknis, kronologis
docs/
  First Promt.md / .txt          prompt riset awal (arsitektur & roadmap)
  DECISIONS.md                   catatan keputusan arsitektur beserta alasan & trade-off
```

## ⚠️ Status data saat ini

`data.js` berisi **data dummy/contoh**, bukan data produk resmi dari dosen —
lihat banner peringatan di awal file tersebut. Model 3D yang direferensikan
juga baru placeholder (satu kubus polos), belum model produk sungguhan.

## Status pengembangan

Proyek sedang di **Fase 1 — Stabilisasi & Reproducibility** dari roadmap
penelitian. Riwayat perubahan teknis ada di [log-perbaikan.txt](log-perbaikan.txt).
Rencana fase berikutnya (refactor extensibility, renderer kedua, low/high
poly, research mode, benchmark) ada di [docs/First Promt.md](docs/First%20Promt.md).
