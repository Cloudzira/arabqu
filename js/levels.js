/**
 * LEVEL & PELAJARAN
 * Kata dibagi menjadi 10 level (batasnya ada di konstanta LC di settings.js).
 * Setiap pelajaran berisi 10 kata. Level berikutnya terbuka setelah 80% pelajaran level
 * sebelumnya selesai.
 */

// Level untuk kata ber-peringkat r.
const lvOf = (r) => {
  for (let i = 0; i < 10; i++) if (r < LC[i + 1]) return i;
};

// Menyusun daftar level (LV) dari data kata W dan menghitung total kemunculan (TOT).
function init() {
  LV = [];
  TOT = W.reduce((s, w) => s + w[2], 0);
  for (let i = 0; i < 10; i++) {
    const s = LC[i],
      e = Math.min(LC[i + 1], W.length);
    if (s < e) LV.push({ i: i, s: s, e: e, n: Math.ceil((e - s) / 10) });
  }
}

// Nomor-nomor pelajaran milik level l.
const lessonsOf = (l) => range(l.s / 10, l.s / 10 + l.n);

// Jumlah pelajaran yang sudah selesai di level l.
const doneIn = (l) => lessonsOf(l).filter((g) => S.done[g]).length;

// Apakah level ke-i terbuka? Syarat: bukan terkunci edisi, dan 80% pelajaran level sebelumnya selesai.
const open = (i) => !edLock(i) && (i === 0 || doneIn(LV[i - 1]) >= Math.ceil(LV[i - 1].n * 0.8)); // level terbuka jika 80% level sebelumnya selesai
