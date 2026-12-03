/**
 * TITIK MASUK APLIKASI
 * boot() dijalankan terakhir: menyiapkan menu, memuat data kata, lalu menampilkan Beranda.
 * Di bawahnya ada pendaftaran service worker (agar aplikasi bisa offline & ada popup pembaruan).
 */

// Dijalankan sekali saat aplikasi dibuka: siapkan menu, cek Premium, muat data kata, lalu tampilkan Beranda.
async function boot() {
  buildNav();
  metaTheme();
  greet();
  voices();
  await initPro();
  try {
    try {
      W = JSON.parse(localStorage.getItem(DATA_KEY)) || [];
    } catch (e) {
      W = [];
    }
    // Aturan 7 hari: cek umur data kata. (Progres belajar di 'arabqu2' tidak pernah ikut terhapus.)
    let stale = '';
    if (Array.isArray(W) && W.length) {
      let ts = +localStorage.getItem(TS_KEY) || 0;
      if (!ts) {
        // Data lama tanpa cap waktu: hitungan 7 hari dimulai dari sekarang (sekali saja).
        ts = Date.now();
        try {
          localStorage.setItem(TS_KEY, String(ts));
        } catch (e) {}
      }
      const age = Date.now() - ts;
      if (age > MAX_AGE && (!navigator.onLine || age > MAX_AGE + GRACE)) {
        // Sudah lewat batas dan tidak bisa diperbarui: hapus data kata, minta unduh ulang.
        purgeData();
        stale =
          'Data kata sudah lebih dari 7 hari dan perlu diperbarui. Sambungkan internet lalu tekan tombol di bawah. Progres belajarmu tetap aman.';
      } else if (age > MAX_AGE) {
        // Masih online: tetap dipakai dulu, perbarui diam-diam di latar belakang.
        setTimeout(refreshData, 4000);
      }
    }
    if (Array.isArray(W) && W.length) {
      init();
      home();
      if (JUSTPRO) {
        msg('Premium aktif. Terima kasih! 🎉');
        confetti();
      }
    } else {
      W = [];
      setup(stale);
    }
  } finally {
    setTimeout(() => {
      $('sp').classList.add('off');
      setTimeout(() => $('sp').remove(), 500);
    }, 500);
  }
}

/* Pemberitahuan pembaruan: versi baru menunggu di service worker, lalu muncul popup saat aplikasi dibuka. */
// Service worker: membuat aplikasi bisa dibuka offline dan memunculkan popup saat ada versi baru.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let shown = false,
    accepted = false;
  const ask = (w) => {
    if (shown) return;
    shown = true;
    const o = document.createElement('div');
    o.className = 'upd';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<div class="win"><div class="ue">${KID() ? '🎈' : '✨'}</div><h3>Pembaruan tersedia</h3><p>Ada versi baru ArabQu dengan perbaikan dan fitur terbaru. Progres belajarmu tetap aman.</p><button class="btn b" id="updGo">Perbarui sekarang</button><button class="btn b ghost" id="updLater">Nanti saja</button></div>`;
    document.body.appendChild(o);
    $('updLater').onclick = () => o.remove();
    $('updGo').onclick = () => {
      accepted = true;
      $('updGo').textContent = 'Memperbarui…';
      w.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(() => location.reload(), 2500);
    };
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (accepted) location.reload();
  });
  navigator.serviceWorker
    .register('sw.js')
    .then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const n = reg.installing;
        if (n)
          n.addEventListener('statechange', () => {
            if (n.state === 'installed' && navigator.serviceWorker.controller) ask(n);
          });
      });
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    })
    .catch(() => {});
}

// Mulai aplikasi.
boot();
