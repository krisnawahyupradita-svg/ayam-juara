/* ============================================================
   APP.JS - fungsi bersama semua halaman
   (Store keranjang & pesanan via LocalStorage, toast, navbar)
   ============================================================ */
// Nama key untuk LocalStorage. LocalStorage = penyimpanan di browser (pasangan key dan value berupa teks)
// yang tidak hilang walau halaman di-refresh atau pindah halaman.
// Keranjang disimpan di KEY_CART, daftar transaksi disimpan di KEY_ORDERS.
const KEY_CART = "ayamjuara_cart";
const KEY_ORDERS = "ayamjuara_orders";

/* ---------- Helper umum ---------- */
// FUNCTION: mengubah angka 22000 menjadi teks "Rp 22.000".
// toLocaleString("id-ID") memberi titik pemisah ribuan sesuai format Indonesia.
function rupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

/* Visual menu: foto jika ada, emoji sebagai cadangan */
// FUNCTION: menentukan gambar yang tampil di kartu menu.
// SELECTION (if): kalau menu punya foto, pakai tag <img>; kalau tidak, pakai emoji.
// onerror = cadangan: jika file foto gagal dimuat, <img> otomatis diganti emoji.
// Template literal (tanda ` `) dipakai untuk menyusun HTML dengan menyisipkan variabel lewat ${...}.
function visualMenu(m) {
  if (!m.foto) return `<span>${m.emoji}</span>`;
  return `<img class="foto" src="${m.foto}" alt="${escapeHTML(m.nama)}" loading="lazy" onerror="this.outerHTML='<span>${m.emoji}</span>'">`;
}

// FUNCTION: mencari 1 menu di array MENU berdasarkan id-nya.
// LOOPING (for) membaca array satu per satu, SELECTION (if) mengecek id yang cocok.
// Mengembalikan object menu, atau null kalau tidak ketemu.
function cariMenu(id) {
  for (let i = 0; i < MENU.length; i++) {      // looping + selection
    if (MENU[i].id === id) return MENU[i];
  }
  return null;
}

// FUNCTION: membaca data dari LocalStorage. Data tersimpan sebagai teks JSON,
// jadi diubah kembali menjadi array/object dengan JSON.parse.
// try...catch: kalau data kosong atau rusak, tidak error dan mengembalikan array kosong [].
function bacaStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch (e) { return []; }
}
// FUNCTION: menyimpan data ke LocalStorage. JSON.stringify mengubah array/object menjadi teks supaya bisa disimpan.
function simpanStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

/* ---------- Keranjang (object Cart) ---------- */
// OBJECT Cart: kumpulan fungsi (method) untuk mengelola keranjang belanja.
// Isi keranjang berupa array of object, contoh: [{ id: 2, qty: 3 }] artinya menu id 2 dibeli 3 porsi.
// Semua method membaca dan menyimpan lewat LocalStorage, jadi isi keranjang tidak hilang saat pindah halaman.
const Cart = {
  // get: ambil isi keranjang dari LocalStorage.
  get() { return bacaStorage(KEY_CART); },
  // save: simpan keranjang, lalu perbarui angka badge di navbar.
  save(items) { simpanStorage(KEY_CART, items); updateBadge(); },
  // add: tambah menu ke keranjang. Jika sudah ada, qty ditambah 1; jika belum, item baru dimasukkan (push) dengan qty 1.
  // find() mencari item yang id-nya sama.
  add(id) {
    const items = this.get();
    const ada = items.find(it => it.id === id);
    if (ada) { ada.qty++; } else { items.push({ id: id, qty: 1 }); }
    this.save(items);
  },
  // setQty: ubah jumlah porsi. Jika qty <= 0 item dihapus (filter), kalau tidak qty item diganti (forEach).
  setQty(id, qty) {
    let items = this.get();
    if (qty <= 0) { items = items.filter(it => it.id !== id); }
    else { items.forEach(it => { if (it.id === id) it.qty = qty; }); }
    this.save(items);
  },
  // remove: hapus satu item. filter() menyisakan item yang id-nya BUKAN id yang dihapus.
  remove(id) { this.save(this.get().filter(it => it.id !== id)); },
  clear() { this.save([]); },
  // count: total semua porsi di keranjang. reduce() menjumlahkan qty setiap item (angka di badge navbar).
  count() { return this.get().reduce((t, it) => t + it.qty, 0); },
  // subtotal: jumlah harga semua item (harga x qty).
  // Harga diambil dari data MENU lewat cariMenu(), bukan dari LocalStorage, jadi selalu harga terbaru.
  subtotal() {
    let total = 0;
    this.get().forEach(it => {
      const m = cariMenu(it.id);
      if (m) total += m.harga * it.qty;
    });
    return total;
  }
};

/* ---------- Hitung total (dipakai menu & checkout) ---------- */
// FUNCTION inti perhitungan total (dipakai di halaman menu dan checkout).
// Rumus: total = (subtotal - diskon) + pajak 10% dari (subtotal - diskon) + ongkir.
// Parameter: subtotal, tipe pesanan (delivery kena ongkir), dan kode voucher.
function hitungTotal(subtotal, tipePesanan, kodeVoucher) {
  let diskon = 0, voucherOk = null;
  // Cek voucher: kode diubah ke huruf besar lalu dicari di CONFIG.vouchers (OBJECT berisi daftar voucher).
  const v = CONFIG.vouchers[(kodeVoucher || "").toUpperCase()];
  // SELECTION: voucher berlaku hanya jika kodenya ada DAN subtotal memenuhi minimal belanja.
  // Voucher tipe persen: subtotal x nilai / 100. Voucher tipe nominal: potongan rupiah tetap.
  if (v && subtotal >= v.minBelanja) {
    diskon = v.tipe === "persen" ? Math.round(subtotal * v.nilai / 100) : v.nilai;
    voucherOk = kodeVoucher.toUpperCase();
  }
  // Pajak dihitung dari harga setelah diskon. Math.round membulatkan agar tidak ada koma.
  // Ongkir hanya untuk tipe 'delivery' dan hanya jika ada isi keranjang.
  const setelahDiskon = subtotal - diskon;
  const pajak = Math.round(setelahDiskon * CONFIG.pajak);
  const ongkir = tipePesanan === "delivery" && subtotal > 0 ? CONFIG.ongkir : 0;
  // Mengembalikan semua angka dalam satu object supaya mudah dipakai halaman lain.
  return { subtotal, diskon, pajak, ongkir, voucher: voucherOk, total: setelahDiskon + pajak + ongkir };
}

/* ---------- Pesanan / Transaksi ---------- */
// OBJECT Orders: mengelola daftar transaksi di LocalStorage (key ayamjuara_orders).
// Dipakai oleh checkout (menambah), cek pesanan pelanggan (membaca), dan admin (membaca, ubah status, hapus).
const Orders = {
  get() { return bacaStorage(KEY_ORDERS); },
  save(list) { simpanStorage(KEY_ORDERS, list); },
  // add: transaksi baru dimasukkan paling depan (unshift) supaya yang terbaru tampil di atas.
  add(order) { const l = this.get(); l.unshift(order); this.save(l); },
  // update: ubah sebagian data transaksi (misalnya status).
  // Object.assign menggabungkan 'patch' ke transaksi yang id-nya cocok.
  update(id, patch) {
    const l = this.get();
    l.forEach(o => { if (o.id === id) Object.assign(o, patch); });
    this.save(l);
  },
  remove(id) { this.save(this.get().filter(o => o.id !== id)); },
  clear() { this.save([]); },
  // newId: membuat ID unik, contoh TRX-20261214-00127 = TRX + tanggal (tahun, bulan, hari) + nomor urut + 2 angka acak.
  // padStart(2, "0") menambah angka 0 di depan supaya selalu 2 digit.
  newId() {
    const d = new Date();
    const tgl = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const urut = String(this.get().length + 1).padStart(3, "0");
    return "TRX-" + tgl + "-" + urut + Math.floor(Math.random() * 90 + 10);
  }
};

/* ---------- Toast ---------- */
// FUNCTION toast: notifikasi kecil yang muncul lalu hilang sendiri.
// DOM: membuat elemen baru dengan document.createElement, memberi class, mengisi teks, lalu menempelkannya ke halaman (appendChild).
// setTimeout: menjalankan kode setelah jeda. Setelah 2,6 detik toast memudar, 0,4 detik kemudian dihapus (remove).
function toast(pesan, tipe) {
  let box = document.getElementById("toast-box");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast-box";
    document.body.appendChild(box);
  }
  const t = document.createElement("div");
  t.className = "toast " + (tipe || "");
  t.textContent = pesan;
  box.appendChild(t);
  setTimeout(() => {
    t.style.transition = "opacity .4s, transform .4s";
    t.style.opacity = "0"; t.style.transform = "translateX(30px)";
    setTimeout(() => t.remove(), 400);
  }, 2600);
}

/* ---------- Navbar ---------- */
// FUNCTION: memperbarui angka di menu Keranjang (navbar).
// querySelectorAll mengambil semua elemen berclass .cart-badge, lalu forEach mengisi jumlah item.
// Class 'bump' ditambahkan sebentar untuk efek membesar (animasi CSS).
function updateBadge() {
  const b = document.querySelectorAll(".cart-badge");
  b.forEach(el => {
    el.textContent = Cart.count();
    el.classList.add("bump");
    setTimeout(() => el.classList.remove("bump"), 300);
  });
}

// FUNCTION keamanan: mengubah karakter berbahaya (< > & " ') menjadi kode aman.
// Dipakai untuk teks yang diketik pengguna (nama, alamat) supaya tidak bisa menyisipkan tag HTML atau script (XSS).
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// EVENT LISTENER: kode di dalamnya dijalankan setelah seluruh HTML selesai dimuat.
// Bagian ini aktif di semua halaman: badge keranjang, burger menu, bayangan navbar, dan animasi muncul saat scroll.
document.addEventListener("DOMContentLoaded", () => {
  // Badge awal
  document.querySelectorAll(".cart-badge").forEach(el => el.textContent = Cart.count());

  // Burger menu mobile
  const burger = document.getElementById("burger");
  const links = document.getElementById("navLinks");
  // Tombol burger (tampilan HP): setiap diklik, class 'open' ditambah atau dilepas (toggle) sehingga menu terbuka atau tertutup.
  if (burger && links) {
    burger.addEventListener("click", () => {
      links.classList.toggle("open");
      burger.setAttribute("aria-expanded", links.classList.contains("open"));
    });
  }

  // Bayangan navbar saat scroll
  const nav = document.querySelector(".navbar");
  // Setiap halaman di-scroll lebih dari 20px, navbar diberi class 'scrolled' (muncul bayangan).
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 20);
  });

  // Animasi reveal saat scroll (IntersectionObserver)
  const els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    // IntersectionObserver memantau elemen berclass .reveal. Saat elemen masuk layar (isIntersecting),
    // elemen diberi class 'in' sehingga animasi fade-in berjalan, lalu pemantauan dihentikan (unobserve) supaya hanya sekali.
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  } else { els.forEach(el => el.classList.add("in")); }
});
