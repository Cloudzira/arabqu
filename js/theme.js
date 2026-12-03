/**
 * TEMA TAMPILAN
 * Tema yang tersedia: 'light' (terang, bawaan), 'dark' (gelap), dan 'anak' (anak-anak).
 * Warna tiap tema didefinisikan di css/style.css (cari :root[data-theme=...]).
 */

// Warna bilah alamat browser (theme-color) untuk tiap tema.
const TC = { light: '#6f58cf', dark: '#17132e', anak: '#f4ab62' };

// Menyesuaikan warna bilah alamat browser dengan tema aktif.
function metaTheme() {
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = TC[document.documentElement.dataset.theme] || TC.light;
}

// Mengganti tema, menyimpannya, lalu menggambar ulang layar yang sedang tampil.
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem('arabqu-theme', t);
  } catch (e) {}
  metaTheme();
  palCss();
  greet();
  if (V === 'profil') profil();
  else if (W.length && document.querySelector('#c .hero')) home();
}
