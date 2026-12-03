/**
 * SERVICE WORKER ArabQu
 *
 * Service worker adalah skrip yang berjalan di latar belakang browser.
 * Tugasnya di sini: menyimpan file aplikasi agar bisa dibuka OFFLINE, dan
 * memberi tahu aplikasi jika ada versi baru.
 *
 * Strategi: "jaringan dulu". File milik aplikasi selalu diambil dari internet
 * jika tersedia (jadi pembaruan, termasuk config.js, langsung berlaku). Cache
 * hanya dipakai saat offline. Kunci cache dibuat tanpa ?query, sehingga tautan
 * ?akses=KODE tidak pernah tersimpan di cache.
 *
 * PENTING: setiap kali mengubah file aplikasi, naikkan angka V (arabqu-v11 ->
 * arabqu-v12, dst.) agar pengguna melihat popup "Pembaruan tersedia".
 * Jika menambah file JS/CSS baru, tambahkan juga ke daftar SHELL.
 */

// Nama/versi cache. Ganti angkanya setiap rilis.
const V = 'arabqu-v1.2',
  // Daftar file yang disimpan saat pertama kali dipasang (agar bisa offline).
  SHELL = [
    './',
    'index.html',
    'privacy.html',
    'terms.html',
    'manifest.json',
    'config.js',
    'css/style.css',
    'js/settings.js',
    'js/utils.js',
    'js/state.js',
    'js/speech.js',
    'js/theme.js',
    'js/hijri.js',
    'js/navigation.js',
    'js/arab.js',
    'js/premium.js',
    'js/levels.js',
    'js/data.js',
    'js/home.js',
    'js/dictionary.js',
    'js/profile.js',
    'js/motivation-data.js',
    'js/motivation.js',
    'js/rewards.js',
    'js/certificate.js',
    'js/quiz.js',
    'js/main.js',
    'icon-180.png',
    'icon-192.png',
    'icon-512.png',
    'favicon-32.png',
    'favicon.ico',
  ];
// 1) INSTALL: simpan semua file di SHELL ke cache.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)));
});
// 2) MESSAGE: versi baru menunggu sampai pengguna menekan "Perbarui sekarang" di popup (pesan SKIP_WAITING).
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
// 3) ACTIVATE: hapus cache versi lama.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  );
});
// 4) FETCH: dijalankan setiap aplikasi meminta sebuah file.
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Data Al-Qur'an (perantara /api/ dan API lama) TIDAK boleh ikut tersimpan di cache service worker
  // (aturan Quran Foundation: data maksimal 7 hari; penyimpanannya diatur aplikasi di localStorage).
  if (u.hostname === 'api.quran.com' || u.pathname.startsWith('/api/')) return;
  // File milik aplikasi sendiri: ambil dari internet dulu, simpan salinannya; jika offline pakai salinan.
  if (u.origin === location.origin) {
    const key = new Request(u.origin + u.pathname);
    e.respondWith(
      fetch(r)
        .then((res) => {
          if (res.ok) {
            const c = res.clone();
            caches.open(V).then((x) => x.put(key, c));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(key)
            .then(
              (h) => h || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()),
            ),
        ),
    );
    return;
  }
  // Font Google (termasuk Amiri Quran) dan font mushaf: pakai salinan cache jika ada, kalau belum ada ambil lalu simpan.
  if (/fonts\.(googleapis|gstatic)\.com|verses\.quran\.(com|foundation)/.test(u.hostname)) {
    e.respondWith(
      caches.match(r).then(
        (hit) =>
          hit ||
          fetch(r).then((res) => {
            if (res.ok) {
              const c = res.clone();
              caches.open(V).then((x) => x.put(r, c));
            }
            return res;
          }),
      ),
    );
  }
});
