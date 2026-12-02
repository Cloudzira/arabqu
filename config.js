/* ===== PENGATURAN EDISI ArabQu =====
   Satu aplikasi, dua edisi: GRATIS (hanya Level 1) dan PREMIUM (semua level).
   Premium dibuka dengan kode akses. Pembeli menerima tautan:  https://DOMAIN-KAMU/?akses=KODE
   (atau menempel kode / tautan itu di tab Profil).
   Aplikasi menyimpan hanya hash (SHA-256) kode, bukan kodenya. */
window.ARABQU_CFG={
  freeLevels:1,                                   // jumlah level yang gratis
  buyUrl:'https://lynk.id/kurniapedia/11xywlrl2lrk/checkout',   // tautan checkout produk di Lynk.id
  proHashes:[
    '365b8ba1c3b57f295648a10ff0c01c45467a4a5dbc7563b2413585cf42e48502'   // hash dari kode ARQ-P6ZX-5CNY
  ]
};
/* Ganti kode: di terminal jalankan
   printf '%s' 'KODE-BARU' | tr '[:lower:]' '[:upper:]' | sha256sum
   lalu tempel hasilnya ke proHashes. Hapus hash lama untuk mencabut kode yang bocor. */
