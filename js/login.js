/* ============================================================
   LOGIN.JS - halaman login admin (auth demo sisi-klien)
   ============================================================ */
// OBJECT berisi akun admin (demo). Ini login sisi-klien: cukup untuk tugas kuliah,
// tetapi di aplikasi sungguhan pengecekan harus dilakukan di server.
const ADMIN = { username: "admin", password: "admin123" };
const KEY_SESSION = "ayamjuara_admin";

// sudah login -> langsung ke dashboard
// Jika admin sudah login sebelumnya (tanda tersimpan di sessionStorage), langsung dialihkan ke dashboard.
// sessionStorage mirip LocalStorage tetapi otomatis hilang saat tab atau browser ditutup.
if (sessionStorage.getItem(KEY_SESSION) === "1") location.replace("admin.html");

// EVENT LISTENER submit pada form login.
// e.preventDefault() mencegah halaman reload bawaan form agar bisa dicek dulu lewat JavaScript.
document.getElementById("formLogin").addEventListener("submit", function (e) {
  e.preventDefault();
  const u = document.getElementById("user").value.trim();
  const p = document.getElementById("pass").value;
  // VALIDASI: kolom kosong, class 'invalid' ditambahkan (jQuery toggleClass) sehingga kotak berwarna merah dan pesan error muncul.
  $("#f-user").toggleClass("invalid", u === "");
  $("#f-pass").toggleClass("invalid", p === "");
  if (u === "" || p === "") return;

  // SELECTION: username dan password cocok, simpan tanda login, tampilkan toast, lalu pindah ke admin.html setelah 0,7 detik (setTimeout).
  // Jika salah: toast error dan kotak login 'bergetar' dengan jQuery animate.
  if (u === ADMIN.username && p === ADMIN.password) {
    sessionStorage.setItem(KEY_SESSION, "1");
    toast("Login berhasil! Mengalihkan ke dashboard...", "ok");
    setTimeout(() => location.href = "admin.html", 700);
  } else {
    toast("Username atau password salah.", "err");
    $(".panel").animate({ marginLeft: "-10px" }, 60).animate({ marginLeft: "10px" }, 60).animate({ marginLeft: "auto" }, 60);
  }
});
