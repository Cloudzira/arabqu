/**
 * STATE (DATA YANG SEDANG DIPAKAI APLIKASI)
 * "State" artinya data yang berubah selama aplikasi dipakai.
 *
 * Glosarium nama singkat yang sering muncul di seluruh kode:
 *   W   = daftar SEMUA kata Al-Qur'an. Tiap kata berupa array:
 *         [teks Arab, arti, jumlah kemunculan, kode glyph mushaf, nomor halaman mushaf]
 *         (dua kolom terakhir hanya ada jika ARAB_FONT = 'qcf' di settings.js)
 *         Urutannya dari kata yang paling sering muncul.
 *   LV  = daftar level. Tiap level: {i: nomor urut, s: indeks kata awal, e: indeks kata akhir,
 *         n: jumlah pelajaran}
 *   TOT = jumlah kemunculan seluruh kata (dipakai menghitung persentase cakupan)
 *   V   = nama tab yang sedang aktif ('home', 'quiz', 'kamus', 'hadiah', 'profil')
 *   DP  = event "pasang aplikasi" dari browser (untuk tombol Pasang di Profil)
 *   S   = progres belajar pengguna. Disimpan di localStorage dengan kunci 'arabqu2'.
 *         Isi S:
 *           xp     : total poin pengalaman
 *           streak : hari beruntun belajar
 *           last   : tanggal terakhir belajar (format yyyy-mm-dd)
 *           done   : pelajaran yang selesai -> { nomorPelajaran: jumlahBintang }
 *           name   : nama panggilan (dicetak di sertifikat)
 *           bs     : rekor streak terbaik
 *           lc     : tanggal selesai tiap level -> { nomorLevel: tanggal }
 *           bd     : tanggal tiap lencana diraih -> { idLencana: tanggal }
 *           ho     : koreksi tanggal Hijriyah (-2 sampai +2 hari)
 *           mf     : 1 = huruf mushaf Madinah, 0 = teks biasa (Amiri Quran)
 *           lq     : persen benar pada kuis terakhir (untuk motivasi)
 */

// Apakah tema anak-anak sedang aktif?
const KID = () => document.documentElement.dataset.theme === 'anak';

// Lihat glosarium di bagian atas file ini untuk arti W, LV, TOT, V, DP.
let W = [],
  LV = [],
  TOT = 0,
  V = 'home',
  DP = null; // W = kata: [arab, arti, jumlah muncul], urut dari tersering

// Data progres pengguna (lihat glosarium di atas). Nilai awal ditimpa data tersimpan.
let S = { xp: 0, streak: 0, last: '', done: {}, name: '', bs: 0, lc: {}, bd: {}, ho: 0, mf: 1 };

// Membaca progres tersimpan dari localStorage.
try {
  S = Object.assign(S, JSON.parse(localStorage.getItem('arabqu2')));
} catch (e) {}

// Pilihan huruf disembunyikan (SHOW_MF = false), jadi mengikuti ARAB_FONT di settings.js.
if (!SHOW_MF) S.mf = ARAB_FONT === 'qcf' ? 1 : 0;

// Menyimpan progres (S) ke localStorage. Panggil setiap kali S berubah.
const save = () => {
  try {
    localStorage.setItem('arabqu2', JSON.stringify(S));
  } catch (e) {}
};

// Streak yang berlaku sekarang: 0 jika kemarin & hari ini belum belajar.
const streakNow = () => (S.last === day(new Date()) || S.last === yest() ? S.streak : 0);

// Menyimpan event 'pasang aplikasi' dari browser agar bisa dipicu lewat tombol di Profil.
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  DP = e;
});
