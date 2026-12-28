# TRAP

Gunakan Node.js 22.12+ atau 24 dan npm. Jalankan perintah dari folder yang berisi package.json.

- `npm ci` memasang dependensi dari lockfile.
- `npm run dev` menjalankan server pengembangan.
- `npm test` memeriksa pencarian, filter, pengurutan, dan kelengkapan aset.
- `npm run build` membuat situs statis di dist. Sajikan dari root domain, termasuk direktori shop.

## Struktur

- src/main.jsx memasang aplikasi, provider, font, dan stylesheet. Urutan impor CSS menjaga prioritas aturan lama.
- src/App.jsx menyusun halaman dan meneruskan status intro hero ke header.
- src/pages berisi HomePage dan ShopPage. src/layout berisi navigasi, overlay, serta footer.
- src/features memisahkan hero, koleksi unggulan, kategori, custom, pencarian, dan Wishlist.
- src/components memuat Quick View, tanda grafis, dan judul animasi yang digunakan bersama.
- src/hooks/useScrollReveal.js mengamati kemunculan bagian halaman sekali per kunjungan.
- src/services memisahkan URL dan penyimpanan lokal. Pertahankan kunci trapSaved dan trapRecent agar data browser lama terbaca.
- src/data/posts.json berisi identitas desain dan metadata Instagram. Nama file mengacu pada public. Pertahankan ID yang sudah dipakai Wishlist. Urutan produk dan pilihan koleksi dikelola di src/data/catalog.js.

## Pemeriksaan manual

Uji homepage dan /shop pada desktop dan HP. Cek hero otomatis dan manual, perpindahan kategori, filter, Quick View, zoom, Wishlist, Undo, perbandingan kaus, dan Back to Top. Pengaturan reduced motion mengikuti preferensi perangkat.

Untuk membuat versi HTML mandiri, jalankan `npm run offline`. Buka TRAP.html di root proyek. Pada versi tersebut Shop memakai ?page=shop agar tautan berfungsi tanpa server.
