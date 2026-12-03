/**
 * HURUF ARAB: DUA MODE (diatur oleh ARAB_FONT di settings.js)
 *   'qcf'   : huruf mushaf Madinah (font QCF v4 per halaman mushaf, dimuat dari Quran Foundation)
 *   'amiri' : teks biasa dengan font Amiri Quran (Google Fonts, lisensi OFL)
 * Fungsi A(r) membungkus kata Arab ke-r. Pada mode 'amiri', semua fungsi font mushaf di bawah
 * tidak aktif (tidak ada permintaan font ke server Quran Foundation).
 */

// Memilih huruf mushaf (1) atau teks biasa (0). Hanya dipakai jika SHOW_MF = true.
function mfSet(v) {
  S.mf = v;
  save();
  profil();
}

/* ===== HURUF MUSHAF MADINAH (QCF v4) =====
   Tiap kata disimpan dengan kode glyph (code_v2) dan nomor halaman mushaf, lalu dirender
   dengan font halaman itu (p1..p604). Jika font gagal dimuat, otomatis kembali ke Amiri Quran. */
// Alamat font mushaf per halaman (cadangan kedua dipakai jika yang pertama gagal).
const FB = [
  'https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/',
  'https://verses.quran.com/fonts/quran/hafs/v4/colrv1/woff2/',
];

// Cache font yang sudah/sedang dimuat, per nomor halaman mushaf.
const FP = {};

// Memuat font halaman mushaf ke-p. Hasil: true jika berhasil, false jika gagal/terlalu lama (4 detik).
function fontP(p) {
  return (
    FP[p] ||
    (FP[p] = (async () => {
      for (const b of FB) {
        try {
          const f = new FontFace('QCF4_' + p, 'url(' + b + 'p' + p + '.woff2)');
          await Promise.race([f.load(), new Promise((_, j) => setTimeout(j, 4000))]);
          document.fonts.add(f);
          return true;
        } catch (e) {}
      }
      return false;
    })())
  );
}

// Apakah kata ke-r bisa ditampilkan dengan huruf mushaf?
const mus = (r) => ARAB_FONT === 'qcf' && S.mf !== 0 && W[r].length > 4 && W[r][3] && W[r][4];

// Membuat HTML kata Arab ke-r. Font mushaf dipasang kemudian oleh hydrate().
const A = (r, p) =>
  `<span class="aw"${!p && mus(r) ? ` data-r="${r}"` : ''}>${p || W[r][0]}</span>`;

// Elemen <style> dinamis untuk palet warna font mushaf; PL = daftar halaman yang sudah dimuat.
const PS = document.head.appendChild(document.createElement('style')),
  PL = new Set();

// Font mushaf membawa warna sendiri (hitam), jadi ditimpa dengan warna teks tema agar terbaca di tema gelap.
function palCss() {
  /* font QCF v4 membawa palet warna sendiri (hitam di tema gelap). Semua entri palet ditimpa dengan warna teks tema. */
  const c = (getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#000').trim(),
    oc = Array.from({ length: 32 }, (_, i) => i + ' ' + c).join(',');
  PS.textContent = [...PL]
    .map(
      (p) =>
        `@font-palette-values --aq${p}{font-family:"QCF4_${p}";override-colors:${oc}}.aw.mq[data-pg="${p}"]{font-palette:--aq${p};color:var(--ink)}`,
    )
    .join('');
}

// Mengganti teks Arab biasa dengan huruf mushaf setelah fontnya selesai dimuat.
function hydrate() {
  document.querySelectorAll('#c .aw[data-r]:not(.rdy)').forEach((el) => {
    const w = W[+el.dataset.r],
      t = setTimeout(() => el.classList.add('rdy'), 2500);
    fontP(w[4]).then((ok) => {
      if (ok) {
        el.textContent = w[3];
        el.style.fontFamily = '"QCF4_' + w[4] + '"';
        el.dataset.pg = w[4];
        if (!PL.has(w[4])) {
          PL.add(w[4]);
          palCss();
        }
        el.classList.add('mq');
      }
      clearTimeout(t);
      el.classList.add('rdy');
    });
  });
}

// Apakah data kata di perangkat masih versi lama (tanpa data mushaf)?
const old = () => ARAB_FONT === 'qcf' && S.mf !== 0 && W.length > 0 && W[0].length < 5;

// Banner ajakan memperbarui data jika data masih versi lama.
const oldBanner = () =>
  old()
    ? `<div class="fb no" style="margin:0 0 14px"><b>Perbarui data kata</b><br>Data kata di perangkat ini belum memuat huruf mushaf Madinah (QCF v4). Unduh ulang sekali saja; progres belajarmu tetap tersimpan.<button class="btn b" onclick="runBuild()">Perbarui data (butuh internet)</button></div>`
    : '';
