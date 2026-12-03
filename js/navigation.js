/**
 * NAVIGASI & KERANGKA HALAMAN
 * Mengatur menu bawah/samping, pindah tab, dan fungsi show() yang
 * menampilkan isi halaman ke layar.
 */

// Memperbarui sapaan di menu dan tanggal di header (tanggal hanya terlihat di Beranda).
function greet() {
  $('gr').textContent =
    (KID() ? 'Halo, ' : 'Assalamu’alaikum, ') +
    (S.name || (KID() ? 'Sahabat Cilik' : 'Sahabat')) +
    '!' +
    (KID() ? ' 🌟' : '');
  $('dt').innerHTML =
    `<b>${hijri()}</b>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`;
}

// Daftar menu: [kunci, label, ikon].
const NAV = [
  ['home', 'Beranda', 'home'],
  ['quiz', 'Latihan', 'play'],
  ['kamus', 'Kamus', 'book'],
  ['hadiah', 'Hadiah', 'gift'],
  ['profil', 'Profil', 'user'],
];

// Membuat tombol menu SATU kali saja. Dibuat ulang tiap pindah layar akan membuat ketukan kadang hilang.
function buildNav() {
  /* menu bawah dibuat SEKALI. Sebelumnya dibuat ulang tiap pindah layar sehingga ketukan kadang hilang */
  $('nav').innerHTML = NAV.map(
    (n) =>
      `<button type="button" class="nv" data-k="${n[0]}" aria-label="${n[1]}">${ic(n[2])}<span>${n[1]}</span></button>`,
  ).join('');
  $('nav').addEventListener('click', (e) => {
    const b = e.target.closest('.nv');
    if (b) go(b.dataset.k);
  });
}

// Menandai menu yang sedang aktif.
function setNav(k) {
  V = k;
  document.querySelectorAll('#nav .nv').forEach((b) => {
    const on = b.dataset.k === k;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

// Nama tab aktif ada di V. BUSY = true saat data kata sedang diunduh.
let BUSY = false; /* true saat data kata sedang diunduh */

// Pindah ke tab k. Jika data kata belum ada, tampilkan layar persiapan data.
function go(k) {
  if (BUSY) {
    msg('Data sedang disiapkan, tunggu sebentar');
    return;
  }
  if (!W.length) {
    setup();
    return;
  } /* data belum ada: sebelumnya menu Latihan/Kamus/Hadiah error diam-diam */
  try {
    ({ home: home, quiz: () => startQuiz(-1), kamus: kamus, hadiah: hadiah, profil: profil })[k]();
  } catch (e) {
    console.error(e);
    msg('Terjadi kendala, coba lagi');
  }
}

// Menampilkan halaman: isi HTML h, judul t, dan menu aktif k. Semua layar memakai fungsi ini.
function show(h, t, k) {
  $('c').innerHTML = h;
  $('ttl').textContent = t;
  $('dt').style.display = t === 'Beranda' ? '' : 'none'; /* tanggal hanya tampil di tab Beranda */
  setNav(k);
  scrollTo(0, 0);
  hydrate();
}
