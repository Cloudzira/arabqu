# Panduan: Memasang API Quran Foundation di ArabQu (Cloudflare Pages)

Untuk pemula. Ikuti urut dari atas. Kira-kira 30-45 menit, di luar waktu menunggu persetujuan production dari Quran Foundation.

## Apa yang berubah?

| Sebelum | Sesudah |
|---|---|
| ArabQu memanggil `api.quran.com` langsung (API lama tanpa kunci, berstatus *deprecated* sejak 1 Des 2026) | ArabQu memanggil `/api/quran` milik kamu sendiri. File `functions/api/quran.js` yang membawa kunci rahasia ke API Quran Foundation |
| Data kata disimpan di HP tanpa batas waktu | Data kata disimpan paling lama **7 hari**, lalu diperbarui otomatis saat online (syarat Quran Foundation) |
| Ada tombol admin "Unduh kata-quran.json" dan pemuatan `kata-quran.json` | Dihapus (membagikan data mentah lewat file/repo dianggap redistribusi) |
| Huruf Arab memakai font mushaf Madinah (QCF) | **Tetap mushaf Madinah sebagai default sementara**, dengan saklar `ARAB_FONT` di `js/settings.js`: `'qcf'` (mushaf) atau `'amiri'` (Amiri Quran, lisensi OFL). Jika Quran Foundation tidak mengizinkan font mushaf, ubah ke `'amiri'` |
| Belum ada Kebijakan Privasi dan Syarat | `privacy.html` dan `terms.html`, tertaut dari tab Profil |

## Isi paket

```
index.html, config.js, manifest.json, sw.js, css/, js/   aplikasi (struktur modul milik kamu)
js/arab.js              huruf Arab dua mode (mushaf QCF / Amiri Quran), menggantikan js/mushaf.js
js/data.js, js/main.js, js/settings.js   unduh data lewat /api/quran + aturan 7 hari
privacy.html            Kebijakan Privasi   <- ISI email dan alamat pos
terms.html              Syarat Penggunaan   <- ISI email
functions/api/quran.js  perantara untuk Cloudflare Pages (jadi alamat /api/quran)
PANDUAN-QURAN-API.md, README.md
```

## Langkah 1. Daftar di Developer Console Quran Foundation

1. Buka https://dev-console.quran.foundation lalu masuk (atau buat akun).
2. Buat aplikasi baru (https://dev-console.quran.foundation/projects/new). Pilih jenis **Backend/server app** dengan grant **Client Credentials**. Nama label di layar bisa sedikit berbeda; intinya aplikasi yang memakai *client id + client secret*.
3. Isi nama **ArabQu**, deskripsi singkat, dan alamat Kebijakan Privasi serta Syarat: `https://DOMAIN-KAMU/privacy.html` dan `https://DOMAIN-KAMU/terms.html` (domain ArabQu di Cloudflare).
4. Kamu mendapat **Client ID** dan **Client Secret** untuk lingkungan **prelive** (uji coba). Untuk **production** (data lengkap 114 surah) ajukan akses production dan tunggu disetujui.

> **RAHASIA.** Client Secret hanya boleh ada di pengaturan Cloudflare. Jangan tulis di `index.html`, jangan unggah ke GitHub, dan jangan kirim di chat (termasuk ke saya). Jika sempat bocor, buat ulang secret-nya di Developer Console.

Catatan scope: aplikasi *Backend/server* baru memakai scope terpisah (misalnya `content.quran.read`, `content.translations.read`). Bawaan perantara adalah `content.quran.read`. Jika muncul error 403 atau `invalid_scope`, lihat Troubleshooting.

## Langkah 2. Pasang file di GitHub

1. Ganti file lama di repo ArabQu dengan seluruh isi paket. **Hapus file `js/mushaf.js`** (sudah digantikan `js/arab.js`), lalu pastikan `privacy.html` dan `terms.html` ikut terunggah.
2. Buat file perantara: di GitHub klik **Add file > Create new file**, ketik nama `functions/api/quran.js` (garis miring otomatis membuat folder), tempel isi file dari paket, lalu **Commit**. Folder `functions` harus berada di **akar repo**, sejajar dengan `index.html` (sama seperti pada fitur Mutqin AI).
3. Pastikan **tidak ada** file `kata-quran.json` di repo. Jika ada, hapus. Repo publik yang berisi data mentah Quran Foundation dianggap redistribusi.
4. Jika sebelumnya kamu sudah mengunggah folder `api/` (versi Vercel), hapus folder itu.

## Langkah 3. Isi pengaturan di Cloudflare

Buka dash.cloudflare.com > **Workers & Pages** > proyek ArabQu > **Settings > Variables and Secrets** > **Add**. Isi untuk environment **Production**:

| Nama | Jenis | Isi |
|---|---|---|
| `QF_CLIENT_ID` | Secret | Client ID dari Developer Console |
| `QF_CLIENT_SECRET` | Secret | Client Secret |
| `QF_ENV` | Plaintext | `prelive` untuk uji coba, nanti ganti `production` |
| `QF_SCOPE` | Plaintext | (opsional) bawaan `content.quran.read` |

Perubahan variabel baru terbaca pada deployment berikutnya. Buka tab **Deployments** lalu pilih **Retry deployment** pada deployment terbaru (atau cukup commit apa saja ke GitHub).

## Langkah 4. Tes perantara

Membuka `/api/quran?...` langsung di address bar akan ditolak (403). Itu disengaja agar orang lain tidak bisa memakai perantaramu. Tes dari dalam halaman ArabQu:

1. Buka ArabQu di browser komputer, tekan **F12**, buka tab **Console**.
2. Tempel dan tekan Enter:
   ```js
   fetch('/api/quran?path=verses/by_chapter/1&per_page=2').then(r=>r.json()).then(console.log)
   ```
3. Hasil benar: objek berisi `verses` dengan kata-kata Arab. Jika `{error: "not_configured"}`, variabel belum terisi atau belum di-deploy ulang. Jika Console menyebut 404, folder `functions` belum berada di akar repo.

Catatan: lingkungan **prelive hanya berisi surah 1 dan 2**. Tombol "Mulai siapkan data" di aplikasi baru bisa sukses penuh setelah kamu memakai **production**. Selama masih prelive, cukup pastikan tes di atas berhasil.

## Langkah 5. Beralih ke production

1. Setelah akses production disetujui, masukkan Client ID dan Secret **production** ke Cloudflare, ubah `QF_ENV` menjadi `production`, lalu deploy ulang.
2. Di browser, hapus data situs ArabQu (atau pakai mode penyamaran), lalu tekan **Mulai siapkan data**. Prosesnya mengunduh 114 surah.
3. Setelah berhasil, buka `js/settings.js`, cari baris ini dan ubah `true` menjadi `false`:
   ```js
   LEGACY_OK = true;
   ```
   Ini mematikan cadangan ke API lama. (Cadangan itu hanya ada agar aplikasi tidak rusak selama perantara belum siap.)
4. Commit, tunggu deploy selesai.

## Langkah 6. Lengkapi Kebijakan Privasi dan Syarat

Buka `privacy.html` dan `terms.html`, cari tulisan berlatar kuning `[ISI: ...]`, ganti dengan:

- **Email** aktif yang kamu cek rutin. Quran Foundation mensyaratkan email privasi yang valid, dan kebijakan menjanjikan jawaban dalam **30 hari**.
- **Alamat pos** (juga disyaratkan panduan privasi Quran Foundation).

Periksa juga:
- Bagian hosting sudah menyebut **Cloudflare**.
- Poin 8 (anak-anak) menyatakan anak di bawah 13 tahun memakai dengan pendampingan orang tua, menyesuaikan adanya tema anak. Ubah jika kebijakanmu berbeda.
- Terms poin 3 (pengembalian dana) hanya mengarahkan ke kontak. Tambahkan kebijakan refund-mu sendiri jika ada.

Halaman ini draf yang disesuaikan dengan cara kerja ArabQu saat ini, bukan nasihat hukum. Jika penggunanya sudah banyak, minta tinjau oleh ahli hukum.

## Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| `{error:"not_configured"}` (503) | Variabel belum ada / belum deploy ulang | Isi `QF_CLIENT_ID` dan `QF_CLIENT_SECRET`, lalu Retry deployment |
| 404 pada `/api/quran` | Folder `functions` tidak di akar repo | Pindahkan ke `functions/api/quran.js` di akar |
| `{error:"forbidden"}` (403) | Dibuka langsung dari address bar | Normal. Tes lewat Console (Langkah 4) |
| `{error:"upstream_error"}` (502) | Gagal mengambil token | Cek ID/Secret benar, `QF_ENV` cocok dengan kredensial (prelive vs production), dan scope |
| 403 dari Quran Foundation / `invalid_scope` | Scope tidak sesuai izin aplikasimu | Lihat izin di Developer Console. Isi `QF_SCOPE` dengan scope yang diizinkan, dipisah spasi, misalnya `content.quran.read content.translations.read`. Jika kredensialmu memegang scope `content`, isi `content` |
| Gagal mengunduh data (HTTP 404) saat prelive | Prelive hanya punya surah 1-2 | Gunakan production |
| HTTP 429 | Terlalu banyak permintaan | Tunggu lalu coba lagi. Aplikasi otomatis mencoba ulang, dan hasil yang sama dipakai bersama lewat cache server (maks 1 hari) |

## Cara kerja aturan 7 hari di aplikasi

- Data kata punya cap waktu. Umur ≤ 7 hari: dipakai normal.
- Umur > 7 hari dan **online**: tetap dipakai, sementara aplikasi memperbarui data diam-diam (berlaku saat dibuka berikutnya).
- Umur > 7 hari dan **offline** (atau pembaruan gagal sampai 9 hari): data kata dihapus dan muncul layar "Mulai siapkan data". **Progres belajar (XP, runtutan, lencana, kode Premium) tidak ikut terhapus.**
- Pengguna lama yang datanya belum punya cap waktu: hitungan 7 hari dimulai saat mereka membuka versi baru.

Kekurangannya: setelah lebih dari seminggu tanpa internet, pengguna harus online sebentar. Untuk meniadakan batas ini, Quran Foundation menyediakan **Content Sync** (salinan offline resmi yang boleh disimpan lebih lama). Itu perlu diuji dengan kredensial production kamu, jadi dikerjakan sebagai tahap berikutnya.

## Kredit yang sudah ada

Bagian **Tentang** di tab Profil mencantumkan Quran Foundation (Quran.com) sebagai sumber data, menyatakan ArabQu aplikasi independen, dan menyebut font yang sedang aktif (mushaf Madinah/King Fahd Complex lewat Quran Foundation, atau Amiri Quran). Syarat Quran Foundation untuk font mushaf: akun Developer Console aktif dan kredit kepada mereka. Status lisensi font aslinya (KFGQPC) untuk produk berbayar masih menunggu jawaban Quran Foundation; selama menunggu, `ARAB_FONT = 'qcf'`. Jika jawabannya tidak mengizinkan, ubah ke `'amiri'` di `js/settings.js` (dan naikkan versi `sw.js`).
