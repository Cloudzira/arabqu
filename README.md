# ArabQu – Belajar Kosa Kata Al Quran

Aplikasi web (PWA) untuk mengenal seluruh kata Al-Qur'an, dimulai dari kata yang paling sering muncul.
Ada level bertingkat, kuis, kamus, lencana, sertifikat, dan motivasi Islami.

Aplikasi ini **murni HTML + CSS + JavaScript biasa** (tanpa framework, tanpa proses build).
Cukup buka lewat server web statis, misalnya Cloudflare Pages.

## Menjalankan di komputer

Browser tidak mengizinkan fitur offline (service worker) jika file dibuka langsung (`file://`).
Jalankan server lokal sederhana dari folder ini:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Struktur folder

```
arabqu-main/
├── index.html          Kerangka halaman (HTML). Hanya struktur, tanpa logika.
├── config.js           PENGATURAN EDISI: kode premium (hash) dan tautan beli. Sering diedit.
├── manifest.json       Data aplikasi untuk dipasang di HP (nama, ikon, warna).
├── privacy.html        Kebijakan Privasi (isi email & alamat pos sebelum rilis).
├── terms.html          Syarat Penggunaan.
├── PANDUAN-QURAN-API.md  Cara memasang API Quran Foundation (Cloudflare).
├── functions/api/quran.js  Perantara ke API Quran Foundation (berjalan di Cloudflare Pages, alamat /api/quran).
├── sw.js               Service worker: membuat aplikasi bisa offline + popup pembaruan.
├── css/
│   └── style.css       Seluruh gaya tampilan, dibagi menjadi bagian bernomor (lihat daftar isi di atas file).
├── js/                 Seluruh logika. Satu file = satu topik (lihat tabel di bawah).
└── icon-*.png, favicon*  Ikon aplikasi.
```

### Peta file JavaScript

Urutan di tabel = urutan pemuatan di `index.html`. **Jangan mengubah urutannya**,
karena file di bawah memakai fungsi/variabel dari file di atasnya.

| File | Isi |
|---|---|
| `settings.js` | Konstanta: batas level, nama level, jumlah pilihan jawaban |
| `utils.js` | Alat kecil: `$`, ikon, `range`, `shuf`, format tanggal, pesan singkat |
| `state.js` | Data yang sedang dipakai (`W`, `LV`, `S`) + **glosarium nama singkat** |
| `speech.js` | Suara bacaan kata (text-to-speech) |
| `theme.js` | Ganti tema terang / gelap / anak |
| `hijri.js` | Hitung tanggal Hijriyah |
| `navigation.js` | Menu, pindah tab, fungsi `show()` |
| `arab.js` | Huruf Arab, dua mode sesuai `ARAB_FONT` di `settings.js`: mushaf Madinah (font QCF v4) atau Amiri Quran. Fungsi `A(r)` |
| `premium.js` | Edisi gratis vs premium (kode akses) |
| `levels.js` | Level dan pelajaran |
| `data.js` | Mengunduh data kata lewat perantara `/api/quran`, menyimpannya, dan aturan simpan 7 hari |
| `home.js` | Layar Beranda, daftar pelajaran, layar belajar |
| `dictionary.js` | Layar Kamus |
| `profile.js` | Layar Profil / pengaturan |
| `motivation-data.js` | **Daftar ayat & hadits** motivasi (tambah kutipan di sini) |
| `motivation.js` | Logika memilih motivasi sesuai waktu/level/keadaan |
| `rewards.js` | Lencana, XP, konfeti, layar Hadiah |
| `certificate.js` | Menggambar sertifikat (canvas) |
| `quiz.js` | Kuis |
| `main.js` | Titik masuk: `boot()` + pendaftaran service worker |

## Cara membaca kode (untuk pemula)

1. Mulai dari `js/state.js` – bagian atasnya menjelaskan arti nama singkat seperti `W`, `LV`, `S`.
2. Baca `js/main.js` → fungsi `boot()` untuk memahami apa yang terjadi saat aplikasi dibuka.
3. Setiap layar adalah satu fungsi yang membuat teks HTML lalu memanggil `show(html, judul, menu)`:
   `home()`, `kamus()`, `hadiah()`, `profil()`, ...
4. Tombol di HTML memakai `onclick="namaFungsi()"`. Karena itu fungsi-fungsi layar sengaja
   dibuat global (tidak dibungkus module).
5. Setiap fungsi/konstanta penting sudah diberi komentar `//` satu baris di atasnya.

## Tugas yang sering dilakukan

| Ingin... | Lakukan |
|---|---|
| Mengganti kode premium | Edit `config.js` (ikuti petunjuk di dalamnya) |
| Mengganti tautan beli | Edit `buyUrl` di `config.js` |
| Menambah ayat/hadits motivasi | Tambah satu baris di `MQ` pada `js/motivation-data.js` |
| Mengubah warna tema | Edit variabel warna di bagian 1, 2, atau 15 pada `css/style.css` |
| Mengubah batas level | Edit `LC` di `js/settings.js` |
| Mengganti font Arab (mushaf ↔ Amiri Quran) | Ubah `ARAB_FONT` menjadi `'qcf'` atau `'amiri'` di `js/settings.js`, lalu naikkan versi `sw.js` |
| Mematikan cadangan API lama setelah perantara jalan | Ubah `LEGACY_OK` menjadi `false` di `js/settings.js` |
| Mengubah tampilan sertifikat | Edit `js/certificate.js` (komentar menjelaskan tiap bagian) |
| Menambah lencana | Tambah satu objek di `BD` pada `js/rewards.js` |

## Setiap kali rilis versi baru

1. Naikkan angka versi cache di `sw.js` (`arabqu-v1.1` → `arabqu-v1.2`).
   Tanpa ini, pengguna lama tidak melihat popup "Pembaruan tersedia".
2. Jika menambah file JS/CSS/HTML baru: daftarkan di `index.html` (untuk JS/CSS) **dan** di daftar `SHELL` pada `sw.js`.
3. Unggah semua file ke hosting (mis. Cloudflare Pages).

## Gaya penulisan kode

- Format otomatis memakai [Prettier](https://prettier.io) (aturan ada di `.prettierrc`).
  Jalankan: `npx prettier --write .`
- Komentar memakai bahasa Indonesia.
- Nama singkat lama (mis. `W`, `S`, `LV`) dipertahankan agar sesuai dengan data yang sudah
  tersimpan di perangkat pengguna; artinya dijelaskan di glosarium `js/state.js`.
- Data pengguna disimpan di `localStorage` dengan kunci `arabqu2` (progres), `arabqu-theme`
  (tema), `arabqu-pro` (hash kode premium), dan `arabqu-kata-v1` (data kata).
  **Jangan mengganti nama kunci ini**, atau progres pengguna lama akan hilang.
  Ada juga `arabqu-kata-ts` (cap waktu unduh data kata, untuk aturan simpan 7 hari).

## Data Al-Qur'an dan perizinan (PENTING)

Data kata dan arti per kata berasal dari API Quran Foundation (Quran.com). Syaratnya yang berlaku untuk ArabQu:

- Kunci API (Client Secret) hanya boleh ada di pengaturan Cloudflare, **tidak** di kode. Aplikasi memanggil `/api/quran`; `functions/api/quran.js` yang membawa kuncinya.
- Data kata disimpan di perangkat **maksimal 7 hari**, lalu diperbarui otomatis saat online (`MAX_AGE` di `js/settings.js`, logikanya di `boot()` pada `js/main.js`). Progres belajar tidak ikut terhapus.
- **Jangan** menaruh berkas data kata (mis. `kata-quran.json`) di repo atau hosting; itu dianggap membagikan ulang data.
- Service worker sengaja tidak menyimpan jawaban `/api/` di cache.
- Font mushaf (QCF) hanya boleh dipakai dengan akun Developer Console aktif + kredit Quran Foundation, dan status lisensi font aslinya (KFGQPC) untuk produk berbayar masih menunggu jawaban Quran Foundation. Sementara `ARAB_FONT = 'qcf'`; jika tidak diizinkan, ubah ke `'amiri'`.
- Quran Foundation harus dikredit (sudah ada di Profil > Tentang), dan wajib ada Kebijakan Privasi & Syarat (`privacy.html`, `terms.html`).

Langkah pemasangan lengkap: lihat `PANDUAN-QURAN-API.md`.
