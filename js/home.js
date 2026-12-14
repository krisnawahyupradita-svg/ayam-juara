/* ============================================================
   HOME.JS - Halaman beranda
   Fitur jQuery: counter animasi, slider testimoni, accordion FAQ, back-to-top
   ============================================================ */

/* ---------- Render menu favorit (DOM + looping) ---------- */
// FUNCTION: membuat HTML 1 kartu menu dari 1 object menu (m).
// Template literal menyisipkan data (nama, harga, rating) ke dalam HTML.
// SELECTION (operator ?:): badge hanya dibuat kalau menu punya badge; badge 'Pedas' diberi class 'hot' (merah).
function kartuMenu(m) {
  const badge = m.badge ? `<span class="badge ${m.badge.includes("Pedas") ? "hot" : ""}">${m.badge}</span>` : "";
  return `
    <article class="card reveal">
      <div class="card-img t-${m.kategori}">${badge}${visualMenu(m)}</div>
      <div class="card-body">
        <div class="rating">★ ${m.rating}</div>
        <h3>${m.nama}</h3>
        <p>${m.desk}</p>
        <div class="card-foot">
          <span class="price">${rupiah(m.harga)}</span>
          <button class="add-btn" data-id="${m.id}" aria-label="Tambah ${m.nama} ke keranjang">+</button>
        </div>
      </div>
    </article>`;
}

// FUNCTION: menampilkan menu favorit dan paket di beranda.
// favIds = daftar id menu favorit. map(cariMenu) mengubah id menjadi object menu, filter(Boolean) membuang yang tidak ditemukan.
// DOM: innerHTML mengisi elemen #favGrid dengan kartu hasil map().join().
function renderHome() {
  const favIds = [2, 8, 12, 5, 3, 34, 22, 1];
  const fav = favIds.map(cariMenu).filter(Boolean);
  document.getElementById("favGrid").innerHTML = fav.map(kartuMenu).join("");

  // Paket diambil dengan filter (kategori 'paket'). slice(1) melewati paket pertama (Hemat Pelajar),
  // sisanya ditampilkan sebagai kartu promo. LOOPING forEach membuat satu kartu untuk setiap paket.
  const paket = MENU.filter(m => m.kategori === "paket");
  let html = "";
  paket.slice(1).forEach(p => {
    html += `
      <article class="promo-card reveal">
        <div class="pc-img">${p.foto ? visualMenu(p) : `<span class="big">${p.emoji}</span>`}</div>
        <h3>${p.nama}</h3>
        <p>${p.desk}</p>
        <span class="price">${rupiah(p.harga)}</span>
        <button class="btn btn-primary add-btn-paket" data-id="${p.id}">Pesan Paket</button>
      </article>`;
  });
  document.getElementById("paketGrid").innerHTML = html;
}

// Jalankan fungsi di atas sekali saat halaman dibuka.
renderHome();

/* ---------- EventListener: tambah ke keranjang (event delegation) ---------- */
// EVENT LISTENER dengan EVENT DELEGATION: satu listener di seluruh halaman menangani semua tombol +
// (kartu dibuat lewat JavaScript, jadi tidak bisa dipasang listener satu per satu).
// e.target.closest(...) mencari tombol yang diklik; data-id pada tombol dibaca lewat btn.dataset.id.
// Lalu menu masuk keranjang (Cart.add), muncul toast, dan tombol diberi efek 'pop'.
document.addEventListener("click", function (e) {
  const btn = e.target.closest(".add-btn, .add-btn-paket");
  if (!btn) return;
  const id = parseInt(btn.dataset.id, 10);
  const m = cariMenu(id);
  Cart.add(id);
  toast(m.nama + " ditambahkan", "ok");
  btn.classList.add("pop");
  setTimeout(() => btn.classList.remove("pop"), 400);
});

/* ============================================================
   jQuery
   ============================================================ */
// JQUERY: $(function(){...}) dijalankan saat halaman siap (sama seperti DOMContentLoaded).
// Bagian ini memakai jQuery untuk 4 fitur: counter angka, slider testimoni, accordion FAQ, dan tombol kembali ke atas.
$(function () {
  // observer reveal untuk elemen yang dirender dinamis
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { $(e.target).addClass("in"); io.unobserve(e.target); }
    }), { threshold: 0.1 });
    $(".reveal").each(function () { io.observe(this); });
  } else { $(".reveal").addClass("in"); }

  /* 1. Counter animasi statistik hero */
  // jQuery .animate() menganimasikan angka dari 0 ke target (atribut data-count) selama 1,8 detik.
  // step dipanggil di setiap frame untuk menampilkan angka sementara; complete memastikan angka akhir tepat.
  $("[data-count]").each(function () {
    const $el = $(this);
    const target = parseFloat($el.data("count"));
    const desimal = $el.data("decimal");
    $({ n: 0 }).animate({ n: target }, {
      duration: 1800,
      easing: "swing",
      step: function (now) {
        $el.text(desimal ? (now / 10).toFixed(1) : Math.floor(now).toLocaleString("id-ID") + (target >= 1000 ? "+" : ""));
      },
      complete: function () {
        $el.text(desimal ? (target / 10).toFixed(1) : target.toLocaleString("id-ID") + (target >= 1000 ? "+" : ""));
      }
    });
  });

  /* 2. Slider testimoni otomatis */
  // Slider testimoni: slide aktif ditampilkan dengan fadeIn, slide lama disembunyikan dengan fadeOut.
  // Titik navigasi (dots) dibuat otomatis lewat .append sesuai jumlah slide.
  const $slides = $("#testi .testi-slide");
  const $dots = $("#dots");
  let idx = 0, timer;
  $slides.each(function (i) { $dots.append(`<button aria-label="Testimoni ${i + 1}" class="${i === 0 ? "on" : ""}"></button>`); });

  // tampil(i): sembunyikan slide sekarang (fadeOut), lalu tampilkan slide ke-i (fadeIn) dan tandai titik yang aktif.
  function tampil(i) {
    $slides.eq(idx).fadeOut(250, function () {
      idx = i;
      $slides.eq(idx).fadeIn(350);
      $dots.children().removeClass("on").eq(idx).addClass("on");
    });
  }
  // mulai(): setInterval memindahkan slide otomatis tiap 4,5 detik.
  // (idx + 1) % jumlah slide membuat urutan berputar kembali ke slide pertama.
  function mulai() { timer = setInterval(() => tampil((idx + 1) % $slides.length), 4500); }
  // Klik titik: hentikan timer, pindah ke slide yang dipilih (index titik), lalu mulai timer lagi.
  $dots.on("click", "button", function () {
    clearInterval(timer);
    tampil($(this).index());
    mulai();
  });
  mulai();

  /* 3. Accordion FAQ */
  // Accordion FAQ: klik pertanyaan, jawabannya terbuka dengan slideToggle,
  // dan pertanyaan lain yang sedang terbuka ditutup (slideUp).
  $("#faq .faq-q").on("click", function () {
    const $item = $(this).closest(".faq-item");
    $item.siblings(".open").removeClass("open").find(".faq-a").slideUp(250);
    $item.toggleClass("open").find(".faq-a").slideToggle(250);
  });

  /* 4. Tombol kembali ke atas */
  // Tombol kembali ke atas: muncul (fadeIn) jika halaman sudah di-scroll lebih dari 500px, hilang (fadeOut) jika tidak.
  // Saat diklik, animate scrollTop menggulung halaman ke atas dengan halus selama 0,6 detik.
  const $top = $("#toTop");
  $(window).on("scroll", function () {
    $(this).scrollTop() > 500 ? $top.fadeIn(200) : $top.fadeOut(200);
  });
  $top.on("click", function () { $("html, body").animate({ scrollTop: 0 }, 600); });
});
