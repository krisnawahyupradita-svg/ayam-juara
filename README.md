# 🍗 Ayam Juara - Aplikasi Pemesanan Restoran Ayam

UAS Pemrograman Web 1 - Paket D - Absen 10 (Digital Food Ordering: Restoran Ayam)
Universitas Pamulang Kampus Serang

Website pemesanan makanan restoran ayam: menampilkan menu ayam, pilihan paket, mengelola pesanan,
menghitung total pembayaran, dan mencatat transaksi. Tanpa backend, data disimpan di **LocalStorage**.

## Halaman (6, saling terhubung)
| File | Isi |
|---|---|
| `index.html` | Beranda: hero, menu favorit, paket, testimoni, FAQ, kontak |
| `menu.html` | Katalog 24 menu + filter kategori, pencarian, urutkan, keranjang |
| `checkout.html` | Form pemesan (validasi), voucher, total otomatis, struk |
| `riwayat.html` | **Cek Pesanan (pelanggan)**: cari pakai No. HP / ID Transaksi, tracker status, struk |
| `login.html` | **Login Admin** (halaman terpisah, pintasan ada di navbar dan beranda) |
| `admin.html` | **Dashboard Admin** (otomatis diarahkan ke login jika belum masuk): pendapatan, menu terlaris, semua transaksi, ubah status, hapus, export CSV |

## Fitur utama
1. Katalog menu ayam, paket, pendamping, minuman (filter, cari, sort)
2. Keranjang belanja (tambah, kurangi, hapus, kosongkan)
3. Perhitungan total otomatis: subtotal, voucher, pajak 10%, ongkir
4. Checkout dengan validasi form + tipe pesanan (dine-in / take away / antar)
5. Pencatatan transaksi + struk
6. Cek Pesanan pelanggan: hanya bisa melihat pesanan sendiri via No. HP / ID Transaksi
7. Admin: login, pendapatan, menu terlaris, ubah status Diproses → Disajikan → Selesai, export CSV

**Login admin (demo):** username `admin` / password `admin123` (ubah di `js/login.js`). Catatan: login ini simulasi sisi-klien karena soal tidak mewajibkan backend.

Voucher: `AYAMJUARA10` (10%, min 30rb), `HEMAT5K` (5rb, min 50rb), `JUARA20` (20%, min 100rb)

## Pemetaan ke ketentuan soal
- HTML5 + Semantic HTML: `header, nav, main, section, article, aside, footer`
- CSS responsif: CSS Grid/Flexbox, media query (980px, 780px, 520px), burger menu mobile
- JavaScript: function, selection (`if`/`switch`), looping (`for`, `forEach`, `map`), object (`MENU`, `Cart`, `Orders`, `CONFIG`)
- DOM & EventListener: `js/menu.js`, `js/checkout.js`, `js/riwayat.js` (event delegation, input, submit, blur)
- jQuery: `js/home.js` (counter, slider testimoni, accordion FAQ, back-to-top), `js/checkout.js` (voucher, slide field, shake), `js/riwayat.js` (animasi statistik, fadeOut)
- Validasi form: `checkout.html` (nama, HP, meja, alamat, pembayaran)
- LocalStorage: key `ayamjuara_cart` dan `ayamjuara_orders`, sesi admin di sessionStorage `ayamjuara_admin`

## Struktur
```
ayam-juara/
├── index.html, menu.html, checkout.html, riwayat.html, login.html, admin.html
├── css/style.css
├── assets/menu/   (foto menu, dipakai lewat properti `foto` di js/data.js)
└── js/ data.js, app.js, home.js, menu.js, checkout.js, struk.js, riwayat.js, admin.js, login.js, jquery.min.js
```

## Cara menjalankan
Buka `index.html` di browser (tidak perlu server). Butuh internet hanya untuk Google Fonts.

## Cara publish (GitHub Pages)
1. Buat repository baru di GitHub, upload semua isi folder ini
2. Settings → Pages → Source: `main` branch, folder `/ (root)` → Save
3. Link website: `https://USERNAME.github.io/NAMA-REPO/`
