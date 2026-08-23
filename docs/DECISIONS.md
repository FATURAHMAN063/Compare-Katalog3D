# Catatan Keputusan Arsitektur

Format tiap entri: **Keputusan** → **Alasan** → **Trade-off** → **Kapan ditinjau ulang**.
Tujuan dokumen ini bukan mencatat semua perubahan (itu tugas `log-perbaikan.txt`
dan git log), tapi mencatat *mengapa* keputusan arsitektur diambil, supaya
mahasiswa lain (atau diri sendiri 3 bulan lagi) tidak perlu menebak.

---

## 1. Vendor Vue & X3DOM secara lokal, bukan CDN

**Keputusan:** Vue 3.5.41 (build produksi) dan X3DOM 1.8.3 disalin ke
`vendor/` dan dirujuk lewat path lokal, menggantikan `<script src="https://unpkg.com/vue@3/...">`
dan `http://www.x3dom.org/x3dom/release/...` dari prototipe asli.

**Alasan:** Prototipe ini akan dipakai untuk **benchmark performa render**
(load time, FPS, dsb). CDN tanpa versi terkunci (`vue@3`, `/release/` tanpa
versi) berarti engine yang diukur bisa berubah diam-diam kapan saja — hasil
benchmark bulan ini dan bulan depan tidak lagi bisa dibandingkan secara adil.
Selain itu X3DOM di-load lewat `http://`, yang akan diblokir browser
(mixed content) begitu prototipe di-deploy ke domain HTTPS.

**Trade-off:** Ukuran repo bertambah ±1 MB (dominan dari `x3dom.js`
minified). Update versi library sekarang jadi manual (unduh ulang, ganti
nama folder/file), bukan otomatis lewat CDN.

**Kapan ditinjau ulang:** Kalau nanti proyek pindah ke Vite/npm, vendoring
manual ini digantikan oleh `package.json` + lockfile, yang memberi jaminan
sama (versi terkunci) dengan cara yang lebih standar.

---

## 2. Tunda migrasi ke Vite

**Keputusan:** Belum memindahkan proyek dari CDN/vanilla script ke
Vite + build step. Setup saat ini tetap: buka `index.html` langsung lewat
Live Server.

**Alasan:** Memindahkan build system sekarang berarti menanggung dua
perubahan besar berbarengan dengan refactor arsitektur renderer yang belum
selesai — menyulitkan mencari akar masalah kalau ada yang rusak. Instruksi
dosen di `Info.txt` juga mengasumsikan alur "buka lewat Live Server", dan
menambah kebutuhan `npm install`/Node.js sekarang menambah friksi kolaborasi
untuk mahasiswa yang mungkin belum terbiasa tooling ini. Vendoring (keputusan
#1) sudah memberi manfaat reproducibility yang paling mendesak tanpa build step.

**Trade-off:** Menulis `import` module asli untuk library seperti three.js
lebih merepotkan tanpa bundler (harus cari CDN build yang cocok atau
vendor manual lagi).

**Kapan ditinjau ulang:** Di akhir Fase 4 (setelah renderer kedua/three.js
terintegrasi) — kalau kebutuhan `import` dari npm package terasa jauh lebih
nyaman daripada vendor manual, migrasi ke Vite dengan alasan konkret.

---

## 3. `data.js` saat ini adalah data dummy, bukan dari dosen

**Keputusan:** `data.js` tidak ada dalam paket file yang diterima dari
dosen (folder hanya berisi `index.html` dan `Info.txt`). File ini dibuat
oleh AI berisi 4 produk contoh (kerajinan kayu) agar prototipe bisa berjalan
dan diverifikasi, dengan banner peringatan eksplisit di baris pertama file.

**Alasan:** Tanpa `data.js`, `TOKO_DATA` tidak terdefinisi dan seluruh
aplikasi Vue gagal mount (`ReferenceError`) — prototipe tidak bisa
diverifikasi sama sekali tanpa data pengganti sementara.

**Trade-off:** Risiko data dummy ini keliru dianggap data resmi oleh
mahasiswa lain kalau banner peringatannya tidak dibaca.

**Kapan ditinjau ulang:** Segera setelah dosen memberikan `data.js` asli
atau data produk sungguhan — seluruh isi file (bukan strukturnya) harus
diganti.

---

## 4. Model 3D placeholder (kubus) untuk verifikasi jalur render

**Keputusan:** Dibuat `assets/models/_placeholder/kubus.x3d` — satu kubus
X3D polos berwarna kecoklatan, tanpa tekstur. Hanya produk id 1 (flagship)
di `data.js` yang diarahkan ke model ini; produk id 2-4 sengaja dibiarkan
menunjuk file yang belum ada.

**Alasan:** Sebelum ada model 3D asli dari dosen, jalur render
`data.js -> <inline :url> -> X3DOM` perlu dibuktikan benar-benar bekerja,
bukan hanya diasumsikan. Cakupan sengaja dibatasi satu produk agar
perubahan tetap kecil dan aman (sesuai First Implementation Plan), bukan
memperbaiki seluruh dataset dummy sekaligus.

**Trade-off:** Produk id 2-4 masih akan menampilkan model kosong/error di
panel 3D sampai diberi model asli atau diarahkan ke placeholder juga.

**Kapan ditinjau ulang:** Segera setelah model 3D produk asli (low & high
poly) tersedia dari dosen — folder `_placeholder/` bisa dihapus.

---

## 5. Baseline Git dipisah dari commit perbaikan

**Keputusan:** Commit pertama repo ini adalah rekonstruksi kondisi
`index.html` + `Info.txt` **persis seperti yang diberikan dosen**
(termasuk bug link `wa.me` apa adanya), sebelum perbaikan apa pun
diterapkan sebagai commit terpisah.

**Alasan:** Supaya riwayat Git punya titik referensi yang jelas: "ini yang
dari dosen" vs "ini yang diubah tim". Berguna kalau suatu saat perlu
membandingkan ulang dengan versi asli, atau menjelaskan ke dosen persis apa
yang diubah.

**Trade-off:** Tidak ada — biaya rekonstruksi ini satu kali di awal.
