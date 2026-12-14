/* ============================================================
   STRUK.JS - membuat HTML struk (dipakai checkout & riwayat)
   ============================================================ */
// OBJECT sebagai kamus: mengubah kode tipe pesanan (dinein) menjadi teks yang enak dibaca (Dine-in).
const LABEL_TIPE = { dinein: "Dine-in", takeaway: "Take Away", delivery: "Antar" };

// FUNCTION: menyusun HTML struk dari 1 object transaksi (o).
// Dipakai di checkout, halaman cek pesanan pelanggan, dan dashboard admin.
// Baris item dibuat dengan LOOPING forEach; baris diskon, ongkir, alamat, dan catatan hanya muncul jika ada (SELECTION ?:).
// escapeHTML dipakai pada teks dari pengguna agar aman.
function buatStruk(o) {
  let baris = "";
  o.items.forEach(it => {
    baris += `<div class="r"><span>${escapeHTML(it.nama)}</span></div>
              <div class="r"><span>&nbsp;&nbsp;${it.qty} x ${rupiah(it.harga)}</span><span>${rupiah(it.qty * it.harga)}</span></div>`;
  });
  const tgl = new Date(o.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  return `
    <h3>AYAM JUARA</h3>
    <div class="c">Jl. Raya Serang-Jakarta, Walantaka, Serang</div>
    <hr>
    <div class="r"><span>No</span><span>${o.id}</span></div>
    <div class="r"><span>Tanggal</span><span>${tgl}</span></div>
    <div class="r"><span>Pelanggan</span><span>${escapeHTML(o.nama)}</span></div>
    <div class="r"><span>Tipe</span><span>${LABEL_TIPE[o.tipe]}${o.tipe === "dinein" ? " (Meja " + o.meja + ")" : ""}</span></div>
    ${o.tipe === "delivery" ? `<div class="r"><span>Alamat</span><span style="text-align:right;max-width:60%">${escapeHTML(o.alamat)}</span></div>` : ""}
    <div class="r"><span>Bayar</span><span>${o.bayar}</span></div>
    <hr>
    ${baris}
    <hr>
    <div class="r"><span>Subtotal</span><span>${rupiah(o.subtotal)}</span></div>
    ${o.diskon ? `<div class="r"><span>Diskon (${o.voucher})</span><span>- ${rupiah(o.diskon)}</span></div>` : ""}
    <div class="r"><span>Pajak 10%</span><span>${rupiah(o.pajak)}</span></div>
    ${o.ongkir ? `<div class="r"><span>Ongkir</span><span>${rupiah(o.ongkir)}</span></div>` : ""}
    <div class="r t"><span>TOTAL</span><span>${rupiah(o.total)}</span></div>
    ${o.catatan ? `<hr><div class="c">Catatan: ${escapeHTML(o.catatan)}</div>` : ""}
    <hr>
    <div class="c">Terima kasih sudah jajan di Ayam Juara!</div>`;
}
