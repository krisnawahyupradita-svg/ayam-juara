/* ============================================================
   RIWAYAT.JS - halaman pelanggan: cek pesanan via No. HP / ID Transaksi
   Pelanggan hanya melihat pesanannya sendiri (tanpa data pendapatan).
   ============================================================ */
// REGEX validasi input. POLA_HP: nomor HP Indonesia (08 + 8-11 angka).
// POLA_ID: format ID transaksi TRX-tanggal(8 angka)-nomor. Huruf besar/kecil tidak dibedakan (flag i).
const POLA_HP = /^08\d{8,11}$/;
const POLA_ID = /^TRX-\d{8}-\d+$/i;
// Urutan tahapan pesanan dari awal sampai akhir. Dipakai untuk menggambar tracker.
const URUTAN_STATUS = ["Diproses", "Disajikan", "Selesai"];

// DOM: mengambil form pencarian, kolom input, dan tempat hasil.
const formCek = document.getElementById("formCek");
const inKunci = document.getElementById("kunci");
const boxHasil = document.getElementById("hasil");

// FUNCTION: menggambar tracker 3 langkah (Diproses, Disajikan, Selesai).
// indexOf mencari posisi status sekarang. Langkah sampai posisi itu diberi class 'done' (hijau),
// langkah yang sedang berjalan diberi class 'now' (berdenyut).
function trackerStatus(status) {
  const idx = URUTAN_STATUS.indexOf(status);
  const ikon = ["1", "2", "3"];
  return `<div class="tracker">` + URUTAN_STATUS.map((s, i) =>
    `<div class="step ${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}"><span>${ikon[i]}</span><small>${s}</small></div>`
  ).join("") + `</div>`;
}

// FUNCTION: membuat HTML satu kartu pesanan (ID, waktu, status, tracker, ringkasan item, total, tombol struk).
// map + join menggabungkan daftar item menjadi satu kalimat, contoh: '2x Ayam Geprek, 1x Es Teh'.
function kartuPesanan(o) {
  const waktu = new Date(o.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const ringkas = o.items.map(it => `${it.qty}x ${escapeHTML(it.nama)}`).join(", ");
  return `
    <article class="order-card">
      <div class="oc-top">
        <div><b>${o.id}</b><br><small style="color:var(--muted)">${waktu} · ${LABEL_TIPE[o.tipe]}${o.tipe === "dinein" ? " #" + o.meja : ""}</small></div>
        <span class="st ${o.status}">${o.status}</span>
      </div>
      ${trackerStatus(o.status)}
      <p class="oc-items">${ringkas}</p>
      <div class="oc-foot">
        <span class="price">${rupiah(o.total)}</span>
        <button class="btn btn-outline btn-sm" data-id="${o.id}">Lihat Struk</button>
      </div>
    </article>`;
}

// FUNCTION pencarian. SELECTION: jika yang diketik berpola ID transaksi, cari 1 pesanan dengan ID itu;
// selain itu dianggap No. HP, tampilkan semua pesanan dengan No. HP itu.
// Privasi: pelanggan tidak bisa melihat daftar semua transaksi, hanya hasil dari kunci yang ia ketik.
function cari(kunci) {
  const k = kunci.trim();
  const semua = Orders.get();
  if (POLA_ID.test(k)) return semua.filter(o => o.id.toLowerCase() === k.toLowerCase());
  return semua.filter(o => o.hp === k);
}

// EVENT LISTENER submit: alurnya validasi format, cari, lalu tampilkan hasil.
// Format salah: kolom merah. Tidak ketemu: pesan 'tidak ditemukan'.
// Ketemu: tampil jumlah pesanan, total belanja (reduce), dan kartu pesanan.
formCek.addEventListener("submit", function (e) {
  e.preventDefault();
  const k = inKunci.value.trim();
  const valid = POLA_HP.test(k) || POLA_ID.test(k);
  $("#f-kunci").toggleClass("invalid", !valid);
  if (!valid) { boxHasil.innerHTML = ""; return; }

  const hasil = cari(k);
  if (hasil.length === 0) {
    boxHasil.innerHTML = `<div class="empty panel"><p>Pesanan tidak ditemukan.<br>Periksa kembali No. HP / ID Transaksi kamu.</p></div>`;
    return;
  }
  const total = hasil.reduce((t, o) => t + o.total, 0);
  boxHasil.innerHTML =
    `<p style="margin-bottom:1rem;font-weight:600">Ditemukan ${hasil.length} pesanan · Total belanja kamu: <span style="color:var(--red)">${rupiah(total)}</span></p>` +
    hasil.map(kartuPesanan).join("");
  // jQuery: kartu dimunculkan satu per satu dengan jeda (delay) dan efek fadeIn.
  $("#hasil .order-card").hide().each(function (i) { $(this).delay(i * 90).fadeIn(300); });
});

// EVENT LISTENER input: begitu isi kolom sudah benar, tanda merah langsung hilang.
inKunci.addEventListener("input", () => { if ($("#f-kunci").hasClass("invalid")) $("#f-kunci").toggleClass("invalid", !(POLA_HP.test(inKunci.value.trim()) || POLA_ID.test(inKunci.value.trim()))); });

// EVENT DELEGATION: klik tombol 'Lihat Struk' pada kartu, cari transaksi dengan ID itu (find), lalu tampilkan struknya di modal.
boxHasil.addEventListener("click", e => {
  const b = e.target.closest("button[data-id]");
  if (!b) return;
  const o = Orders.get().find(x => x.id === b.dataset.id);
  document.getElementById("isiStruk").innerHTML = buatStruk(o);
  document.getElementById("modalStruk").classList.add("show");
});

// Menutup modal struk (tombol x atau klik di luar kotak).
document.getElementById("tutupStruk").addEventListener("click", () => document.getElementById("modalStruk").classList.remove("show"));
document.getElementById("modalStruk").addEventListener("click", e => { if (e.target.id === "modalStruk") e.currentTarget.classList.remove("show"); });

// Dukungan link langsung dari checkout: riwayat.html?q=...
// URLSearchParams membaca parameter ?q=... dari alamat halaman.
// Jika ada (datang dari tombol Cek Pesanan di checkout), kolom terisi otomatis dan pencarian langsung dijalankan.
const qParam = new URLSearchParams(location.search).get("q");
if (qParam) { inKunci.value = qParam; formCek.requestSubmit(); }
