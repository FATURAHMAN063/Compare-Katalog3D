// =====================================================================
// !! DATA PLACEHOLDER - BUKAN DATA RESMI DARI DOSEN !!
// File ini digenerate oleh AI sebagai pengganti sementara karena
// data.js asli tidak ada dalam paket file yang diterima.
// SELURUH isi (nama produk, harga, kontak, dsb) adalah karangan/dummy
// dan WAJIB diganti begitu data produk UMKM yang sebenarnya tersedia.
// Field "file3d" menunjuk ke assets/models/_placeholder/kubus.x3d
// (model kubus sederhana) hanya untuk memverifikasi jalur render 3D
// berjalan - BUKAN model produk sungguhan.
// Lihat log-perbaikan.txt untuk riwayat perubahan.
// =====================================================================

const TOKO_DATA = {
    profil: {
        nama: "Kriya Kayu Nusantara",
        tagline: "Kerajinan Kayu Asli, Kualitas Premium",
        deskripsi: "Kami adalah UMKM yang memproduksi kerajinan kayu handmade dengan bahan baku pilihan dari hutan lestari. Setiap produk dibuat dengan teliti oleh pengrajin lokal berpengalaman.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    kategori: ["Semua", "Furnitur", "Dekorasi", "Peralatan Dapur"],
    produk: [
        {
            id: 1,
            nama: "Kursi Kayu Jati Minimalis",
            kategori: "Furnitur",
            isFlagship: true,
            deskripsiSingkat: "Kursi kayu jati dengan desain minimalis modern.",
            deskripsiLengkap: "Kursi kayu jati solid dengan finishing natural, dirancang dengan gaya minimalis modern agar cocok untuk ruang tamu maupun ruang kerja. Tahan lama dan nyaman digunakan sehari-hari.",
            hargaNormal: 1500000,
            hargaDiskon: 1250000,
            waAdmin: "6281234567890",
            linkMarketplace: "https://www.tokopedia.com/",
            // Diarahkan ke model placeholder untuk verifikasi jalur render 3D.
            // Produk lain (id 2-4) masih menunjuk file .x3d yang belum ada.
            file3d: "assets/models/_placeholder/kubus.x3d",
            gambar2d: [
                "gambar/kursi-jati-1.jpg",
                "gambar/kursi-jati-2.jpg"
            ],
            testi: [
                { nama: "Budi Santoso", komentar: "Kualitas kayunya bagus, kokoh dan rapi." },
                { nama: "Siti Aminah", komentar: "Pengiriman cepat, sesuai foto." }
            ]
        },
        {
            id: 2,
            nama: "Meja Kopi Kayu Mahoni",
            kategori: "Furnitur",
            isFlagship: false,
            deskripsiSingkat: "Meja kopi kecil dari kayu mahoni pilihan.",
            deskripsiLengkap: "Meja kopi berukuran kompak, terbuat dari kayu mahoni pilihan dengan permukaan halus dan kaki kokoh. Cocok untuk ruang tamu berukuran kecil hingga sedang.",
            hargaNormal: 850000,
            hargaDiskon: 750000,
            waAdmin: "6281234567890",
            linkMarketplace: "https://www.tokopedia.com/",
            file3d: "meja-mahoni.x3d",
            gambar2d: [
                "gambar/meja-mahoni-1.jpg",
                "gambar/meja-mahoni-2.jpg"
            ],
            testi: [
                { nama: "Andi Wijaya", komentar: "Ukurannya pas untuk apartemen saya." }
            ]
        },
        {
            id: 3,
            nama: "Vas Bunga Ukir Kayu",
            kategori: "Dekorasi",
            isFlagship: true,
            deskripsiSingkat: "Vas bunga dengan ukiran khas Nusantara.",
            deskripsiLengkap: "Vas bunga dari kayu dengan motif ukiran tradisional Nusantara, dibuat manual oleh pengrajin lokal. Cocok sebagai hiasan ruangan maupun hadiah spesial.",
            hargaNormal: 300000,
            hargaDiskon: 250000,
            waAdmin: "6281234567890",
            linkMarketplace: "https://www.tokopedia.com/",
            file3d: "vas-ukir.x3d",
            gambar2d: [
                "gambar/vas-ukir-1.jpg",
                "gambar/vas-ukir-2.jpg"
            ],
            testi: [
                { nama: "Rina Marlina", komentar: "Ukirannya halus dan detail sekali." },
                { nama: "Joko Prasetyo", komentar: "Cocok buat hadiah pernikahan." }
            ]
        },
        {
            id: 4,
            nama: "Talenan Kayu Serbaguna",
            kategori: "Peralatan Dapur",
            isFlagship: false,
            deskripsiSingkat: "Talenan kayu tebal untuk kebutuhan dapur.",
            deskripsiLengkap: "Talenan kayu solid dengan ketebalan optimal, aman digunakan untuk memotong bahan makanan sehari-hari. Permukaan halus dan mudah dibersihkan.",
            hargaNormal: 120000,
            hargaDiskon: 95000,
            waAdmin: "6281234567890",
            linkMarketplace: "https://www.tokopedia.com/",
            file3d: "talenan.x3d",
            gambar2d: [
                "gambar/talenan-1.jpg",
                "gambar/talenan-2.jpg"
            ],
            testi: [
                { nama: "Dewi Lestari", komentar: "Awet dan tidak mudah retak." }
            ]
        }
    ]
};
