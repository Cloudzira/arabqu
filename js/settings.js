/**
 * PENGATURAN APLIKASI
 * Berisi angka dan teks tetap (konstanta) yang dipakai di banyak tempat.
 * Ubah nilai di sini jika ingin mengubah perilaku dasar aplikasi.
 *
 * Catatan: pengaturan edisi (kode premium, tautan beli) ada di file config.js
 * di folder utama, bukan di sini.
 */

// Alamat API Quran.com dan nama berkas/kunci tempat data kata disimpan.
const API = 'https://api.quran.com/api/v4',
  DATA_FILE = 'kata-quran.json',
  DATA_KEY = 'arabqu-kata-v1';

// Batas peringkat kata untuk tiap level. Contoh: Level 1 = kata ke-1 sampai 60.
const LC = [0, 60, 200, 500, 1000, 2000, 3500, 5500, 8000, 11000, 1e9]; // batas peringkat kata per level

// Nama tiap level (urut dari Level 1 sampai 10).
const NM = [
  'Pemula',
  'Dasar',
  'Umum',
  'Menengah',
  'Lanjut',
  'Mahir',
  'Ahli',
  'Pakar',
  'Langka',
  'Sangat langka',
];

// Jumlah pilihan jawaban di kuis untuk tiap level (makin tinggi, makin banyak).
const NO = [3, 4, 4, 4, 5, 5, 5, 6, 6, 6]; // jumlah pilihan jawaban per level

// Mode pengelola: aktif jika alamat web memakai ?admin (menampilkan tombol unduh data).
const admin = location.search.includes('admin');

const SHOW_MF = false; /* ubah ke true jika ingin menampilkan lagi pilihan "Mushaf Madinah / Teks biasa" di tab Profil */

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
