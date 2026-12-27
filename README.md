# Komparasi Format 3D X3DOM (X3D vs glTF vs GLB) — CraftWood Studio

Proyek **Cloudflare Workers Free + Workers Static Assets + R2** untuk pengujian performa katalog 3D furnitur UMKM (_CraftWood Studio_).

## Arsitektur

- **Static Assets (`public/`)**: menyajikan halaman komparasi `index.html` (`v1.4`) beserta fallback lokal `vendor/x3dom/` (`v1.8.3` full build) saat `www.x3dom.org` mengalami gangguan/timeout.
- **Worker Same-Origin Proxy (`src/index.ts`)**: melayani `/models/*` langsung melalui streaming dari bucket R2 `craftwood-3d-models` pada origin yang sama (agar `PerformanceResourceTiming` akurat, bebas batas 25 MiB per file, mendukung `HEAD` dan HTTP `Range`, normalisasi _case-sensitivity_ folder, serta deduplikasi `/models/gltf/Texture/*` ke `models/Texture/*`).

## Parameter URL Pengujian

- `?model=11&format=glb&metrics=1` — langsung memuat nomor model, format (`x3d` | `gltf` | `glb`), dan membuka panel metrik.
- `?nocache=1` pada aset `/models/*` — memaksa `Cache-Control: no-store` untuk skenario _cold cache_.

## Perintah

```bash
npm install
npm run dev      # Jalankan lokal (cf dev)
npm run check    # Generate types + lint + typecheck
npm test         # Unit test di runtime workerd
npm run build    # Build produksi (cf build)
npm run deploy   # Deploy ke Cloudflare Workers (cf deploy)
```
