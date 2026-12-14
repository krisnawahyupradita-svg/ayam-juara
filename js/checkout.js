/* ============================================================
   CHECKOUT.JS - ringkasan, validasi form, voucher, simpan transaksi
   jQuery dipakai pada: toggle field (slide), voucher, shake error
   ============================================================ */
// VARIABEL STATE: kode voucher yang sedang dipakai ('' = belum ada).
let voucherAktif = "";

// DOM: mengambil form pemesanan.
const form = document.getElementById("formOrder");

// FUNCTION: mengembalikan tipe pesanan yang dipilih (dinein / takeaway / delivery)
// dengan mencari radio button yang sedang :checked.
function tipeTerpilih() {
  return form.querySelector('input[name="tipe"]:checked').value;
}

/* ---------- Ringkasan pesanan ---------- */
// FUNCTION: menampilkan daftar pesanan di panel Ringkasan.
// Jika kosong tampil pesan + tombol ke halaman menu; jika ada, LOOPING forEach membuat satu baris per item.
// Di sini jumlah item bisa diubah (- dan +) tanpa kembali ke halaman menu.
function renderRingkasan() {
  const items = Cart.get();
  const box = document.getElementById("ringkasan");

  if (items.length === 0) {
    box.innerHTML = `<div class="cart-empty"><p>Keranjang kosong.</p><br><a href="menu.html" class="btn btn-primary btn-sm">Pilih Menu</a></div>`;
  } else {
    let html = "";
    items.forEach(it => {
      const m = cariMenu(it.id);
      if (!m) return;
      html += `
        <div class="cart-row">
          <div class="em">${visualMenu(m)}</div>
          <div>
            <div class="nm">${m.nama}</div>
            <div class="qty">
              <button type="button" data-act="min" data-id="${m.id}" aria-label="Kurangi">−</button>
              <span>${it.qty}</span>
              <button type="button" data-act="plus" data-id="${m.id}" aria-label="Tambah">+</button>
            </div>
          </div>
          <div class="amt">${rupiah(m.harga * it.qty)}</div>
        </div>`;
    });
    box.innerHTML = html;
  }
  document.getElementById("jmlItem").textContent = "(" + Cart.count() + " item)";
  hitungUlang();
}

// FUNCTION: menghitung dan menampilkan ulang subtotal, diskon, pajak, ongkir, dan total memakai hitungTotal().
// jQuery toggleClass('hidden') menyembunyikan baris Diskon atau Ongkir jika nilainya 0.
// Dipanggil setiap ada perubahan: qty berubah, tipe pesanan berubah, atau voucher dipasang.
function hitungUlang() {
  const t = hitungTotal(Cart.subtotal(), tipeTerpilih(), voucherAktif);
  document.getElementById("rSub").textContent = rupiah(t.subtotal);
  document.getElementById("rPajak").textContent = rupiah(t.pajak);
  document.getElementById("rTotal").textContent = rupiah(t.total);
  $("#rowDisc").toggleClass("hidden", t.diskon === 0);
  $("#rDisc").text("- " + rupiah(t.diskon));
  $("#rowOngkir").toggleClass("hidden", t.ongkir === 0);
  $("#rOngkir").text(rupiah(t.ongkir));

  // voucher tidak lagi memenuhi syarat (misal item dikurangi)
  if (voucherAktif && !t.voucher) {
    voucherAktif = "";
    setVMsg("Voucher dilepas: minimal belanja tidak terpenuhi.", false);
  }
  return t;
}

// EVENT DELEGATION tombol - dan + di ringkasan: ubah qty lalu gambar ulang ringkasan.
document.getElementById("ringkasan").addEventListener("click", e => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const id = parseInt(b.dataset.id, 10);
  const item = Cart.get().find(it => it.id === id);
  if (!item) return;
  Cart.setQty(id, item.qty + (b.dataset.act === "plus" ? 1 : -1));
  renderRingkasan();
});

/* ---------- Voucher (jQuery) ---------- */
// FUNCTION kecil (jQuery): menampilkan pesan voucher berwarna hijau (ok) atau merah (bad) dengan efek fadeIn.
function setVMsg(teks, ok) {
  $("#vMsg").text(teks).removeClass("ok bad").addClass(ok ? "ok" : "bad").hide().fadeIn(250);
}

// jQuery EVENT: klik tombol Pakai. Pengecekan bertahap (SELECTION): kosong? lalu kode ada di CONFIG? lalu belanja memenuhi minimal?
// Jika semua lolos, voucher dipasang dan total dihitung ulang.
$("#btnVoucher").on("click", function () {
  const kode = $("#voucher").val().trim().toUpperCase();
  if (kode === "") return setVMsg("Masukkan kode voucher dulu.", false);
  const v = CONFIG.vouchers[kode];
  if (!v) return setVMsg("Kode voucher tidak ditemukan.", false);
  if (Cart.subtotal() < v.minBelanja)
    return setVMsg("Minimal belanja " + rupiah(v.minBelanja) + " untuk voucher ini.", false);
  voucherAktif = kode;
  setVMsg("Voucher dipakai: " + v.ket, true);
  hitungUlang();
});

/* ---------- Tampilkan / sembunyikan field sesuai tipe (jQuery) ---------- */
// jQuery EVENT: saat tipe pesanan diganti, kolom yang relevan muncul dan yang tidak relevan menghilang dengan animasi (slideDown / slideUp).
// Dine-in menampilkan Nomor Meja; Antar menampilkan Alamat; Take Away menyembunyikan keduanya. Ongkir juga dihitung ulang.
$('input[name="tipe"]').on("change", function () {
  const tipe = tipeTerpilih();
  if (tipe === "dinein") $("#f-meja").hide().removeClass("hidden").slideDown(250);
  else $("#f-meja").slideUp(200, function () { $(this).addClass("hidden").removeClass("invalid"); });

  if (tipe === "delivery") $("#f-alamat").hide().removeClass("hidden").slideDown(250);
  else $("#f-alamat").slideUp(200, function () { $(this).addClass("hidden").removeClass("invalid"); });
  hitungUlang();
});

/* ---------- Validasi form ---------- */
// VALIDASI: OBJECT berisi aturan setiap kolom. Tiap aturan adalah function yang mengembalikan true (benar) atau false (salah).
// nama: minimal 3 huruf tanpa angka (regex) | hp: diawali 08 lalu 8-11 angka (total 10-13 digit) | meja: 1 sampai 30
// alamat: minimal 10 karakter | bayar: harus dipilih.
// Regex (/.../) adalah pola teks; .test(v) mengecek apakah teks v cocok dengan pola.
const aturan = {
  nama: v => /^[A-Za-z\s.'-]{3,}$/.test(v.trim()),
  hp: v => /^08\d{8,11}$/.test(v.trim()),
  meja: v => { const n = parseInt(v, 10); return n >= 1 && n <= 30; },
  alamat: v => v.trim().length >= 10,
  bayar: v => v !== ""
};

// FUNCTION: memeriksa satu kolom memakai aturan di atas, lalu memberi class 'invalid' (merah, pesan error tampil) atau 'valid' (hijau).
// Kolom yang sedang disembunyikan (class hidden) dilewati dan dianggap benar.
function cekField(nama) {
  const input = document.getElementById(nama);
  const wrap = document.getElementById("f-" + nama);
  if (wrap.classList.contains("hidden")) return true;
  const ok = aturan[nama](input.value);
  wrap.classList.toggle("invalid", !ok);
  wrap.classList.toggle("valid", ok);
  return ok;
}

// validasi real-time
// Object.keys + forEach: memasang listener ke SEMUA kolom sekaligus.
// blur = saat pengguna pindah dari kolom, langsung dicek. input = saat mengetik, tanda error hilang begitu isinya benar.
Object.keys(aturan).forEach(n => {
  const el = document.getElementById(n);
  el.addEventListener("blur", () => cekField(n));
  el.addEventListener("input", () => { if (document.getElementById("f-" + n).classList.contains("invalid")) cekField(n); });
});

/* ---------- Submit ---------- */
// EVENT LISTENER submit: bagian terpenting halaman ini. Urutannya:
// 1) preventDefault agar form tidak reload. 2) Cek keranjang tidak kosong. 3) Validasi kolom sesuai tipe pesanan.
// 4) Jika ada yang salah, tampilkan error dan berhenti. 5) Jika benar, susun object transaksi, simpan, kosongkan keranjang, tampilkan struk.
form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (Cart.count() === 0) {
    toast("Keranjang masih kosong!", "err");
    return;
  }

  const tipe = tipeTerpilih();
  // Daftar kolom yang wajib dicek: nama, hp, bayar selalu; meja hanya untuk dine-in; alamat hanya untuk antar (push menambah ke array).
  const cek = ["nama", "hp", "bayar"];
  if (tipe === "dinein") cek.push("meja");
  if (tipe === "delivery") cek.push("alamat");

  // LOOPING: cek semua kolom. Jika ada satu saja yang salah, valid menjadi false.
  let valid = true;
  cek.forEach(n => { if (!cekField(n)) valid = false; });

  // Jika tidak valid: toast error, fokus ke kolom salah pertama, tombol bergetar (jQuery animate), lalu return = berhenti, data tidak disimpan.
  if (!valid) {
    toast("Periksa kembali data yang berwarna merah.", "err");
    $(".field.invalid").first().find("input,textarea,select").trigger("focus");
    $("#btnBayar").animate({ marginLeft: "-8px" }, 60).animate({ marginLeft: "8px" }, 60).animate({ marginLeft: 0 }, 60);
    return;
  }

  // Susun object transaksi
  const t = hitungTotal(Cart.subtotal(), tipe, voucherAktif);
  // detail = salinan isi keranjang (id, nama, harga, qty).
  // Disalin supaya struk lama tidak berubah walaupun harga di data.js diubah kemudian.
  const detail = Cart.get().map(it => {
    const m = cariMenu(it.id);
    return { id: m.id, nama: m.nama, harga: m.harga, qty: it.qty, emoji: m.emoji };
  });

  // OBJECT transaksi: semua data pesanan dalam satu object. Inilah yang disimpan ke LocalStorage
  // dan dibaca oleh halaman Cek Pesanan dan Admin.
  // status awal selalu 'Diproses'; admin yang kemudian mengubahnya menjadi Disajikan lalu Selesai.
  const order = {
    id: Orders.newId(),
    waktu: new Date().toISOString(),
    nama: document.getElementById("nama").value.trim(),
    hp: document.getElementById("hp").value.trim(),
    tipe: tipe,
    meja: tipe === "dinein" ? document.getElementById("meja").value : "",
    alamat: tipe === "delivery" ? document.getElementById("alamat").value.trim() : "",
    bayar: document.getElementById("bayar").value,
    catatan: document.getElementById("catatan").value.trim(),
    items: detail,
    subtotal: t.subtotal, diskon: t.diskon, voucher: t.voucher,
    pajak: t.pajak, ongkir: t.ongkir, total: t.total,
    status: "Diproses"
  };

  // Simpan transaksi, lalu kosongkan keranjang.
  Orders.add(order);
  Cart.clear();

  // Tampilkan struk di modal (jendela popup). Tombol 'Cek Pesanan' diberi link berisi ID transaksi
  // (riwayat.html?q=ID) agar langsung membuka pesanan ini.
  document.getElementById("isiStruk").innerHTML = buatStruk(order);
  document.getElementById("linkCek").href = "riwayat.html?q=" + encodeURIComponent(order.id);
  document.getElementById("modalStruk").classList.add("show");
  // Bersihkan form dan reset tampilan: voucher, penanda merah/hijau, dan ringkasan.
  form.reset();
  $('input[name="tipe"]:checked').trigger("change");
  voucherAktif = "";
  $("#vMsg").text("");
  $(".field").removeClass("valid invalid");
  renderRingkasan();
});

// Menutup modal struk: lewat tombol x atau klik area gelap di luar kotak (e.target.id === 'modalStruk').
document.getElementById("tutupStruk").addEventListener("click", () => {
  document.getElementById("modalStruk").classList.remove("show");
});
document.getElementById("modalStruk").addEventListener("click", e => {
  if (e.target.id === "modalStruk") e.currentTarget.classList.remove("show");
});

// Gambar ringkasan pertama kali saat halaman dibuka.
renderRingkasan();
