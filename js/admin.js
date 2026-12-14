/* ============================================================
   ADMIN.JS - dashboard pendapatan, kelola transaksi
   (Auth demo sisi-klien memakai sessionStorage)
   ============================================================ */
// Key penanda login di sessionStorage (harus sama dengan di login.js).
const KEY_SESSION = "ayamjuara_admin";

// FUNCTION: mengembalikan true jika tanda login ada. Dipakai sebagai 'gerbang' halaman admin (lihat baris paling bawah).
function sudahLogin() { return sessionStorage.getItem(KEY_SESSION) === "1"; }

// FUNCTION: menampilkan dashboard setelah login: isi tanggal hari ini, munculkan halaman (jQuery fadeIn),
// lalu gambar statistik dan tabel.
function tampilkanDash() {
  document.getElementById("tglSekarang").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("#dash").fadeIn(300);
  renderStats();
  renderTabel();
}

// EVENT LISTENER tombol Keluar: hapus tanda login lalu kembali ke halaman login.
document.getElementById("btnLogout").addEventListener("click", () => {
  sessionStorage.removeItem(KEY_SESSION);
  location.href = "login.html";
});

// OBJECT sebagai kamus alur status: Diproses, Disajikan, lalu Selesai.
// Status 'Selesai' tidak punya tahap berikutnya sehingga tombol lanjut tidak tampil.
const NEXT_STATUS = { Diproses: "Disajikan", Disajikan: "Selesai" };
// DOM: mengambil bagian tabel dan kolom pencarian / filter.
const tbody = document.getElementById("tbody");
const cariTrx = document.getElementById("cariTrx");
const filterStatus = document.getElementById("filterStatus");

// FUNCTION: menghitung 4 kartu statistik dari semua transaksi.
// LOOPING bersarang (forEach di dalam forEach): menjumlahkan pendapatan (omzet), jumlah porsi,
// dan menghitung berapa kali tiap menu terjual.
function renderStats() {
  const data = Orders.get();
  let omzet = 0, porsi = 0;
  const hitung = {};                                // object counter menu

  data.forEach(o => {
    omzet += o.total;
    o.items.forEach(it => {
      porsi += it.qty;
      hitung[it.nama] = (hitung[it.nama] || 0) + it.qty;
    });
  });

  // Mencari menu terlaris: for...in membaca setiap properti object 'hitung', lalu menyimpan yang jumlahnya paling besar.
  let top = "-", max = 0;
  for (const nama in hitung) {
    if (hitung[nama] > max) { max = hitung[nama]; top = nama; }
  }

  // Tampilkan hasilnya dengan animasi hitung naik (fungsi animasiAngka di bawah).
  animasiAngka("#stTrx", data.length, false);
  animasiAngka("#stOmzet", omzet, true);
  animasiAngka("#stItem", porsi, false);
  $("#stTop").text(top === "-" ? "-" : top + " (" + max + "x)");
}

// FUNCTION jQuery: animasi angka naik dari 0 ke target.
// Trik $({n:0}).animate: jQuery menganimasikan nilai n, lalu setiap frame (step) nilainya ditulis ke elemen.
function animasiAngka(sel, target, uang) {
  $({ n: 0 }).animate({ n: target }, {
    duration: 700,
    step: now => $(sel).text(uang ? rupiah(Math.floor(now)) : Math.floor(now)),
    complete: () => $(sel).text(uang ? rupiah(target) : target)
  });
}

// FUNCTION: menggambar tabel transaksi. FILTER berdasarkan kata pencarian (nama atau ID) dan status,
// lalu LOOPING forEach membuat satu baris <tr> per transaksi.
// Atribut data-label dipakai CSS agar tabel berubah menjadi kartu di layar HP.
// Tombol 'lanjut status' hanya muncul jika masih ada status berikutnya (NEXT_STATUS).
function renderTabel() {
  const kata = cariTrx.value.trim().toLowerCase();
  const st = filterStatus.value;
  const data = Orders.get().filter(o => {
    const cocokKata = o.nama.toLowerCase().includes(kata) || o.id.toLowerCase().includes(kata);
    const cocokStatus = st === "semua" || o.status === st;
    return cocokKata && cocokStatus;
  });

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="kosong"><div class="empty"><p>Belum ada transaksi. <a href="menu.html" style="color:var(--red);font-weight:600">Buat pesanan pertama →</a></p></div></td></tr>`;
    return;
  }

  let html = "";
  data.forEach(o => {
    const jml = o.items.reduce((t, it) => t + it.qty, 0);
    const waktu = new Date(o.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
    const next = NEXT_STATUS[o.status];
    html += `
      <tr data-id="${o.id}">
        <td data-label="No. Transaksi"><b>${o.id}</b></td>
        <td data-label="Waktu">${waktu}</td>
        <td data-label="Pelanggan"><span>${escapeHTML(o.nama)}<br><small style="color:var(--muted)">${escapeHTML(o.hp)}</small></span></td>
        <td data-label="Tipe">${LABEL_TIPE[o.tipe]}${o.tipe === "dinein" ? " #" + o.meja : ""}</td>
        <td data-label="Item">${jml} porsi</td>
        <td data-label="Total"><span><b>${rupiah(o.total)}</b><br><small style="color:var(--muted)">${o.bayar}</small></span></td>
        <td data-label="Status"><span class="st ${o.status}">${o.status}</span></td>
        <td class="aksi"><div class="act">
          <button class="mini-btn" data-act="detail">Struk</button>
          ${next ? `<button class="mini-btn" data-act="next">→ ${next}</button>` : ""}
          <button class="mini-btn del" data-act="hapus">Hapus</button>
        </div></td>
      </tr>`;
  });
  tbody.innerHTML = html;
}

/* ---------- Event listener ---------- */
// EVENT LISTENER pencarian dan filter status: tabel digambar ulang setiap ada perubahan.
cariTrx.addEventListener("input", renderTabel);
filterStatus.addEventListener("change", renderTabel);

// EVENT DELEGATION pada tabel: satu listener untuk semua tombol di semua baris.
// switch-case membedakan aksi lewat data-act: 'detail' (lihat struk), 'next' (naikkan status),
// 'hapus' (hapus transaksi, jQuery fadeOut dulu).
tbody.addEventListener("click", e => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const tr = btn.closest("tr");
  const id = tr.dataset.id;
  const order = Orders.get().find(o => o.id === id);

  switch (btn.dataset.act) {
    case "detail":
      document.getElementById("isiStruk").innerHTML = buatStruk(order);
      document.getElementById("modalStruk").classList.add("show");
      break;
    case "next":
      Orders.update(id, { status: NEXT_STATUS[order.status] });
      toast("Status " + id + " → " + NEXT_STATUS[order.status], "ok");
      renderTabel();
      break;
    case "hapus":
      if (confirm("Hapus transaksi " + id + "?")) {
        $(tr).fadeOut(300, function () {
          Orders.remove(id);
          renderTabel();
          renderStats();
          toast("Transaksi dihapus");
        });
      }
      break;
  }
  if (btn.dataset.act === "next") renderStats();
});

// Tombol Hapus Semua: dengan konfirmasi, mengosongkan seluruh transaksi lalu menyegarkan tabel dan statistik.
document.getElementById("btnHapusSemua").addEventListener("click", () => {
  if (Orders.get().length === 0) return toast("Belum ada transaksi");
  if (confirm("Hapus SEMUA riwayat transaksi? Tindakan ini tidak bisa dibatalkan.")) {
    Orders.clear();
    renderTabel();
    renderStats();
    toast("Semua riwayat dihapus");
  }
});

// EXPORT CSV: mengubah data transaksi menjadi file .csv yang bisa dibuka di Excel.
// Langkah: susun array baris (header + data), gabungkan jadi teks (join), buat file di memori (Blob),
// lalu buat link download tak terlihat dan klik otomatis.
// Tanda kutip ganda di dalam data di-escape agar kolom tidak rusak.
document.getElementById("btnCsv").addEventListener("click", () => {
  const data = Orders.get();
  if (data.length === 0) return toast("Tidak ada data untuk diexport", "err");
  const baris = [["No Transaksi", "Waktu", "Pelanggan", "HP", "Tipe", "Pembayaran", "Item", "Subtotal", "Diskon", "Pajak", "Ongkir", "Total", "Status"]];
  data.forEach(o => {
    baris.push([o.id, o.waktu, o.nama, o.hp, LABEL_TIPE[o.tipe], o.bayar,
      o.items.map(i => i.qty + "x " + i.nama).join("; "), o.subtotal, o.diskon, o.pajak, o.ongkir, o.total, o.status]);
  });
  const csv = baris.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "riwayat-transaksi-ayam-juara.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("CSV berhasil diunduh", "ok");
});

// Menutup modal struk.
document.getElementById("tutupStruk").addEventListener("click", () => document.getElementById("modalStruk").classList.remove("show"));
document.getElementById("modalStruk").addEventListener("click", e => {
  if (e.target.id === "modalStruk") e.currentTarget.classList.remove("show");
});

// Gerbang: belum login -> arahkan ke halaman login
if (!sudahLogin()) { location.replace("login.html"); } else { tampilkanDash(); }
