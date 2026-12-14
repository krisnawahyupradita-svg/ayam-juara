/* ============================================================
   DATA MENU - Array of Object
   ============================================================ */
// ARRAY OF OBJECT: setiap menu adalah satu object dengan properti yang sama.
// id = nomor unik, nama, kategori (ayam / paket / side / minuman), harga (angka tanpa titik),
// foto = lokasi file gambar, emoji = cadangan jika foto gagal dimuat, rating, desk = deskripsi, badge = label kecil di kartu.
// Menambah menu baru cukup menambah satu object di sini, tampilan di semua halaman ikut berubah otomatis.
const MENU = [
  // ---- AYAM ----
  { id: 1, nama: "Ayam Goreng Original", kategori: "ayam", harga: 22000, foto: "assets/menu/ayam-goreng-original.jpg", emoji: "🍗", rating: 4.7,
    desk: "Ayam goreng renyah bumbu rempah rahasia, disajikan dengan sambal terasi.", badge: "Best Seller" },
  { id: 2, nama: "Ayam Geprek Juara", kategori: "ayam", harga: 25000, foto: "assets/menu/ayam-geprek-juara.jpg", emoji: "🌶️", rating: 4.9,
    desk: "Ayam crispy digeprek dengan sambal bawang level pedas pilihanmu.", badge: "Pedas" },
  { id: 3, nama: "Ayam Bakar Madu", kategori: "ayam", harga: 27000, foto: "assets/menu/ayam-bakar-madu.jpg", emoji: "🍖", rating: 4.8,
    desk: "Dibakar perlahan dengan olesan madu dan kecap manis, aroma smokey.", badge: "" },
  { id: 4, nama: "Ayam Penyet Sambal Ijo", kategori: "ayam", harga: 26000, foto: "assets/menu/ayam-penyet-sambal-ijo.jpg", emoji: "🥬", rating: 4.6,
    desk: "Ayam goreng penyet dengan sambal ijo cabai rawit segar.", badge: "" },
  { id: 5, nama: "Ayam Crispy Keju", kategori: "ayam", harga: 28000, foto: "assets/menu/ayam-crispy-keju.jpg", emoji: "🧀", rating: 4.8,
    desk: "Balutan tepung crispy dengan taburan keju leleh gurih.", badge: "Baru" },
  { id: 6, nama: "Ayam Rica-Rica", kategori: "ayam", harga: 27000, foto: "assets/menu/ayam-rica-rica.jpg", emoji: "🍛", rating: 4.5,
    desk: "Potongan ayam dimasak dengan bumbu rica khas Manado.", badge: "" },
  { id: 7, nama: "Chicken Katsu Lada Hitam", kategori: "ayam", harga: 29000, foto: "assets/menu/chicken-katsu-lada-hitam.jpg", emoji: "🥘", rating: 4.7,
    desk: "Fillet ayam katsu dengan saus lada hitam yang kaya rasa.", badge: "" },
  { id: 8, nama: "Ayam Goreng Utuh (1 Ekor)", kategori: "ayam", harga: 75000, foto: "assets/menu/ayam-1-ekor.jpg", emoji: "🐔", rating: 4.9,
    desk: "Satu ekor ayam utuh digoreng renyah bumbu rempah, cocok untuk dibagi ramai-ramai.", badge: "1 Ekor" },

  // ---- PAKET ----
  { id: 11, nama: "Paket Hemat Pelajar", kategori: "paket", harga: 18000, foto: "assets/menu/paket-hemat-pelajar.jpg", emoji: "🎒", rating: 4.6,
    desk: "1 Ayam goreng paha bawah + Nasi + Es teh manis.", badge: "Hemat" },
  { id: 12, nama: "Paket Juara 1", kategori: "paket", harga: 32000, foto: "assets/menu/paket-juara-1.jpg", emoji: "🏆", rating: 4.9,
    desk: "1 Ayam geprek/original + Nasi + Lalapan + Es teh manis.", badge: "Best Seller" },
  { id: 13, nama: "Paket Berdua", kategori: "paket", harga: 55000, foto: "assets/menu/paket-berdua.jpg", emoji: "💑", rating: 4.8,
    desk: "2 Ayam pilihan + 2 Nasi + 1 Kentang goreng + 2 Es teh manis.", badge: "Populer" },
  { id: 14, nama: "Paket Keluarga", kategori: "paket", harga: 115000, foto: "assets/menu/paket-keluarga.jpg", emoji: "👨‍👩‍👧‍👦", rating: 4.9,
    desk: "1 Ayam goreng utuh (1 ekor) + 4 Nasi + 4 Es teh manis + 1 Kentang goreng.", badge: "Untuk 4 Orang" },

  // ---- SIDE ----
  { id: 21, nama: "Nasi Putih", kategori: "side", harga: 5000, foto: "assets/menu/nasi-putih.jpg", emoji: "🍚", rating: 4.5, desk: "Nasi putih pulen hangat.", badge: "" },
  { id: 22, nama: "Kentang Goreng", kategori: "side", harga: 15000, foto: "assets/menu/kentang-goreng.jpg", emoji: "🍟", rating: 4.6, desk: "Kentang goreng renyah dengan bumbu tabur.", badge: "" },
  { id: 23, nama: "Tahu Tempe Goreng", kategori: "side", harga: 10000, foto: "assets/menu/tahu-tempe-goreng.jpg", emoji: "🟨", rating: 4.4, desk: "3 potong tahu dan tempe goreng gurih.", badge: "" },
  { id: 24, nama: "Lalapan Segar", kategori: "side", harga: 6000, foto: "assets/menu/lalapan-segar.jpg", emoji: "🥒", rating: 4.3, desk: "Timun, kol, tomat dan kemangi segar.", badge: "" },
  { id: 25, nama: "Sambal Matah", kategori: "side", harga: 5000, foto: "assets/menu/sambal-matah.jpg", emoji: "🧅", rating: 4.7, desk: "Sambal matah khas Bali, segar dan wangi.", badge: "" },
  { id: 9, nama: "Saus Lava", kategori: "side", harga: 4000, foto: "assets/menu/saus-lava.jpg", emoji: "🌋", rating: 4.8, desk: "Saus lava pedas manis yang meleleh, cocok untuk cocolan ayam.", badge: "Pedas" },
  { id: 10, nama: "Saus Keju", kategori: "side", harga: 5000, foto: "assets/menu/saus-keju.jpg", emoji: "🧀", rating: 4.8, desk: "Saus keju creamy gurih, enak untuk ayam dan kentang goreng.", badge: "Baru" },

  // ---- MINUMAN ----
  { id: 31, nama: "Es Teh Manis", kategori: "minuman", harga: 6000, foto: "assets/menu/es-teh-manis.jpg", emoji: "🧋", rating: 4.6, desk: "Teh manis dingin penyegar dahaga.", badge: "" },
  { id: 32, nama: "Es Jeruk Peras", kategori: "minuman", harga: 9000, foto: "assets/menu/es-jeruk-peras.jpg", emoji: "🍊", rating: 4.5, desk: "Jeruk peras asli dengan es batu.", badge: "" },
  { id: 33, nama: "Lemon Tea", kategori: "minuman", harga: 10000, foto: "assets/menu/lemon-tea.jpg", emoji: "🍋", rating: 4.6, desk: "Teh lemon segar dan asam manis.", badge: "" },
  { id: 34, nama: "Es Kopi Susu", kategori: "minuman", harga: 15000, foto: "assets/menu/es-kopi-susu.jpg", emoji: "☕", rating: 4.8, desk: "Kopi susu gula aren kekinian.", badge: "Baru" },
  { id: 35, nama: "Air Mineral", kategori: "minuman", harga: 4000, foto: "assets/menu/air-mineral.jpg", emoji: "💧", rating: 4.2, desk: "Air mineral botol 600 ml.", badge: "" }
];

// Daftar tombol filter kategori di halaman menu. 'key' dicocokkan dengan properti kategori pada MENU.
const KATEGORI = [
  { key: "semua", label: "Semua" },
  { key: "ayam", label: "Ayam" },
  { key: "paket", label: "Paket" },
  { key: "side", label: "Pendamping" },
  { key: "minuman", label: "Minuman" }
];

// Konfigurasi biaya & voucher
const CONFIG = {
  // pajak 0.10 = 10%, ongkir = biaya antar (rupiah).
  // Voucher bertipe 'persen' (potong sekian persen) atau 'nominal' (potong rupiah tetap).
  // minBelanja = syarat belanja minimal agar voucher berlaku.
  pajak: 0.10,        // PPN 10%
  ongkir: 8000,       // biaya antar
  vouchers: {
    "AYAMJUARA10": { tipe: "persen", nilai: 10, minBelanja: 30000, ket: "Diskon 10%" },
    "HEMAT5K":     { tipe: "nominal", nilai: 5000, minBelanja: 50000, ket: "Potongan Rp 5.000" },
    "JUARA20":     { tipe: "persen", nilai: 20, minBelanja: 100000, ket: "Diskon 20%" }
  }
};
