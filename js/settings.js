/**
 * PENGATURAN APLIKASI
 * Berisi angka dan teks tetap (konstanta) yang dipakai di banyak tempat.
 * Ubah nilai di sini jika ingin mengubah perilaku dasar aplikasi.
 *
 * Catatan: pengaturan edisi (kode premium, tautan beli) ada di file config.js
 * di folder utama, bukan di sini.
 */

// Alamat perantara milik sendiri ke API Quran Foundation (lihat functions/api/quran.js dan PANDUAN-QURAN-API.md).
const API = '/api/quran';

// Cadangan sementara ke API lama jika perantara belum dipasang. Setelah /api/quran berjalan, ubah LEGACY_OK menjadi false.
const LEGACY = 'https://api.quran.com/api/v4',
  LEGACY_OK = true;

// Kunci penyimpanan data kata beserta cap waktunya. Aturan Quran Foundation: data tidak boleh disimpan lebih dari 7 hari tanpa diperbarui.
const DATA_KEY = 'arabqu-kata-v1',
  TS_KEY = 'arabqu-kata-ts',
  MAX_AGE = 7 * 864e5, // batas simpan: 7 hari (dalam milidetik)
  GRACE = 2 * 864e5; // toleransi 2 hari jika pembaruan otomatis gagal

// Font huruf Arab. 'qcf' = huruf mushaf Madinah (font QCF v4 dari Quran Foundation), 'amiri' = Amiri Quran (font Google, lisensi OFL).
// SEMENTARA 'qcf' sambil menunggu jawaban Quran Foundation soal izin. Jika tidak diizinkan, ubah menjadi 'amiri'
// (naikkan juga versi di sw.js). Data kata yang sudah tersimpan tetap bisa dipakai.
const ARAB_FONT = 'qcf';

// Tampilkan pilihan "Mushaf Madinah / Teks biasa" di tab Profil? false = disembunyikan, huruf mengikuti ARAB_FONT.
const SHOW_MF = false;

// Batas peringkat kata untuk tiap level. Contoh: Level 1 = kata ke-1 sampai 60.
const LC = [0, 60, 200, 500, 1000, 2000, 3500, 5500, 8000, 11000, 1e9]; // batas peringkat kata per level

// Nama tiap level (urut dari Level 1 sampai 10).
const NM = [
  'PEMULA',
  'DASAR',
  'UMUM',
  'MENENGAH',
  'LANJUT',
  'MAHIR',
  'AHLI',
  'PAKAR',
  'CENDEKIA',
  'MUMTAZ',
];

// Jumlah pilihan jawaban di kuis untuk tiap level (makin tinggi, makin banyak).
const NO = [3, 4, 4, 4, 5, 5, 5, 6, 6, 6]; // jumlah pilihan jawaban per level

// Bentuk logo ArabQu (path SVG) diambil dari index.html, dipakai lagi saat menggambar sertifikat.
const LOGO_D = document
  .querySelector('#aqlogo path')
  .getAttribute('d'); /* bentuk logo ArabQu (dipakai di sertifikat) */

// Tautan beli cadangan, dipakai jika config.js belum termuat.
const BUY =
  'https://lynk.id/kurniapedia/11xywlrl2lrk/checkout'; /* cadangan jika config.js belum termuat / masih versi lama di cache */

// Pengaturan edisi. Nilai dari config.js menimpa nilai bawaan di sini.
const CFG = Object.assign({ freeLevels: 1, buyUrl: BUY, proHashes: [] }, window.ARABQU_CFG || {});

if (!/^https?:\/\//.test(CFG.buyUrl || '')) CFG.buyUrl = BUY;

// Membuka halaman pembelian. Jika pop-up diblokir (mode aplikasi), pindah halaman langsung.
function goBuy() {
  const w = window.open(CFG.buyUrl, '_blank', 'noopener');
  if (!w) location.href = CFG.buyUrl;
  return false;
} /* tetap jalan di mode aplikasi (PWA) yang memblokir tab baru */

// true jika kode akses premium sudah diaktifkan di perangkat ini.
let PRO = false; // true jika kode akses premium sudah diaktifkan

// Apakah level ke-i terkunci karena edisi gratis? (true = terkunci)
const edLock = (i) => !PRO && i >= CFG.freeLevels; // level terkunci karena edisi gratis
