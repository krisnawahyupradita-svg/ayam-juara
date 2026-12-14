/* ============================================================
   MENU.JS - katalog menu, filter, cari, urutkan, keranjang
   ============================================================ */
// VARIABEL STATE: menyimpan kategori yang sedang dipilih. Nilai awal 'semua'.
let kategoriAktif = "semua";

// DOM: mengambil elemen-elemen HTML dengan document.getElementById lalu disimpan di variabel agar mudah dipakai ulang.
const elGrid = document.getElementById("menuGrid");
const elChips = document.getElementById("chips");
const elCari = document.getElementById("cari");
const elUrut = document.getElementById("urut");
const elInfo = document.getElementById("hasilInfo");
const elCart = document.getElementById("cartItems");

/* ---------- Chip kategori ---------- */
// FUNCTION: membuat tombol kategori (Semua, Ayam, Paket, ...).
// LOOPING forEach pada array KATEGORI; tiap tombol dibuat dengan createElement.
// Tombol yang cocok dengan kategoriAktif diberi class 'on' (warna menyala).
// EVENT LISTENER click: mengganti kategoriAktif lalu menggambar ulang tombol dan daftar menu.
function renderChips() {
  elChips.innerHTML = "";
  KATEGORI.forEach(k => {
    const b = document.createElement("button");
    b.className = "chip" + (k.key === kategoriAktif ? " on" : "");
    b.textContent = k.label;
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => {
      kategoriAktif = k.key;
      renderChips();
      renderMenu();
    });
    elChips.appendChild(b);
  });
}

/* ---------- Katalog menu ---------- */
// FUNCTION utama: menyaring, mengurutkan, lalu menampilkan menu di halaman.
// Dipanggil ulang setiap kali pengguna mengetik, mengganti kategori, atau mengganti urutan.
function renderMenu() {
  // 1) FILTER: menu lolos jika kategorinya cocok DAN nama atau deskripsinya mengandung kata yang dicari (includes).
  // Huruf dibuat kecil semua agar pencarian tidak peduli huruf besar/kecil.
  const kata = elCari.value.trim().toLowerCase();
  let data = MENU.filter(m => {
    const cocokKat = kategoriAktif === "semua" || m.kategori === kategoriAktif;
    const cocokCari = m.nama.toLowerCase().includes(kata) || m.desk.toLowerCase().includes(kata);
    return cocokKat && cocokCari;
  });

  // 2) URUTKAN dengan SELECTION switch-case: sort() membandingkan dua menu (a, b).
  // Contoh a.harga - b.harga = termurah dulu.
  switch (elUrut.value) {
    case "murah": data.sort((a, b) => a.harga - b.harga); break;
    case "mahal": data.sort((a, b) => b.harga - a.harga); break;
    case "rating": data.sort((a, b) => b.rating - a.rating); break;
    case "nama": data.sort((a, b) => a.nama.localeCompare(b.nama)); break;
  }

  elInfo.textContent = "Menampilkan " + data.length + " menu";

  // 3) Jika hasil kosong, tampilkan pesan 'Menu tidak ditemukan' lalu berhenti (return).
  if (data.length === 0) {
    elGrid.innerHTML = `<div class="empty"><p>Menu tidak ditemukan. Coba kata kunci lain.</p></div>`;
    return;
  }

  // 4) LOOPING for...of: menyusun HTML satu kartu untuk setiap menu, lalu memasukkannya ke halaman sekaligus lewat innerHTML.
  let html = "";
  for (const m of data) {
    const badge = m.badge ? `<span class="badge ${m.badge.includes("Pedas") ? "hot" : ""}">${m.badge}</span>` : "";
    html += `
      <article class="card">
        <div class="card-img t-${m.kategori}">${badge}${visualMenu(m)}</div>
        <div class="card-body">
          <div class="rating">★ ${m.rating}</div>
          <h3>${m.nama}</h3>
          <p>${m.desk}</p>
          <div class="card-foot">
            <span class="price">${rupiah(m.harga)}</span>
            <button class="add-btn" data-id="${m.id}" aria-label="Tambah ${m.nama}">+</button>
          </div>
        </div>
      </article>`;
  }
  elGrid.innerHTML = html;
}

/* ---------- Keranjang ---------- */
// FUNCTION: menampilkan isi keranjang dan total di panel keranjang.
// Jika kosong tampil pesan kosong; jika ada isi, map() membuat satu baris per item (nama, harga x qty, tombol - + dan hapus).
function renderCart() {
  const items = Cart.get();
  if (items.length === 0) {
    elCart.innerHTML = `<div class="cart-empty"><p>Keranjang masih kosong.<br>Yuk pilih menu dulu!</p></div>`;
  } else {
    elCart.innerHTML = items.map(it => {
      const m = cariMenu(it.id);
      if (!m) return "";
      return `
        <div class="cart-row">
          <div class="em">${visualMenu(m)}</div>
          <div>
            <div class="nm">${m.nama}</div>
            <div class="sub">${rupiah(m.harga)} x ${it.qty} = <b>${rupiah(m.harga * it.qty)}</b></div>
            <div class="qty">
              <button data-act="min" data-id="${m.id}" aria-label="Kurangi">−</button>
              <span>${it.qty}</span>
              <button data-act="plus" data-id="${m.id}" aria-label="Tambah">+</button>
            </div>
          </div>
          <button class="rm" data-act="del" data-id="${m.id}" aria-label="Hapus ${m.nama}">✕</button>
        </div>`;
    }).join("");
  }

  // Total dihitung dengan hitungTotal() dari app.js. Di halaman menu belum ada voucher dan ongkir, jadi tipe 'dinein' dan voucher kosong.
  const t = hitungTotal(Cart.subtotal(), "dinein", "");
  document.getElementById("sSub").textContent = rupiah(t.subtotal);
  document.getElementById("sPajak").textContent = rupiah(t.pajak);
  document.getElementById("sTotal").textContent = rupiah(t.total);

  // Tombol keranjang melayang (khusus HP): ditampilkan hanya jika keranjang ada isinya (toggle class 'kosong').
  const fc = document.getElementById("floatCart");
  fc.classList.toggle("kosong", items.length === 0);
  document.getElementById("fcJml").textContent = Cart.count();
  document.getElementById("fcTotal").textContent = rupiah(t.total);

  // Tombol Checkout dibuat pudar dan tidak bisa diklik jika keranjang kosong.
  const btn = document.getElementById("btnCheckout");
  btn.style.opacity = items.length ? 1 : .5;
  btn.style.pointerEvents = items.length ? "auto" : "none";
}

/* ---------- Event listener ---------- */
// EVENT LISTENER: 'input' = setiap huruf diketik, 'change' = pilihan urutan berubah. Menu langsung digambar ulang.
elCari.addEventListener("input", renderMenu);
elUrut.addEventListener("change", renderMenu);

// EVENT DELEGATION pada daftar menu: satu listener menangani semua tombol + (kartu dibuat dinamis).
// Alurnya: baca id menu, Cart.add, toast, efek pop, lalu renderCart() agar panel keranjang ikut berubah.
elGrid.addEventListener("click", e => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id, 10);
  Cart.add(id);
  toast(cariMenu(id).nama + " ditambahkan", "ok");
  btn.classList.add("pop");
  setTimeout(() => btn.classList.remove("pop"), 400);
  renderCart();
});

// EVENT DELEGATION pada keranjang: tombol - + dan x dibedakan lewat atribut data-act (min / plus / del).
// SELECTION if / else if: plus = qty + 1, min = qty - 1 (jika jadi 0 item otomatis terhapus), selain itu = hapus item.
elCart.addEventListener("click", e => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const id = parseInt(b.dataset.id, 10);
  const item = Cart.get().find(it => it.id === id);
  if (!item) return;
  if (b.dataset.act === "plus") Cart.setQty(id, item.qty + 1);
  else if (b.dataset.act === "min") Cart.setQty(id, item.qty - 1);
  else Cart.remove(id);
  renderCart();
});

// Tombol Kosongkan: confirm() menampilkan kotak konfirmasi bawaan browser; jika dijawab OK, keranjang dikosongkan.
document.getElementById("btnKosong").addEventListener("click", () => {
  if (Cart.count() === 0) return toast("Keranjang sudah kosong");
  if (confirm("Kosongkan semua pesanan?")) { Cart.clear(); renderCart(); toast("Keranjang dikosongkan"); }
});

// Dijalankan sekali saat halaman dibuka: gambar tombol kategori, daftar menu, dan keranjang.
renderChips();
renderMenu();
renderCart();
