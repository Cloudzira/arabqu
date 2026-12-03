/**
 * HURUF ARAB
 * Semua teks Arab di aplikasi memakai font Amiri Quran (lisensi SIL Open Font License,
 * dimuat dari Google Fonts). Fungsi A(r) membungkus kata Arab ke-r agar ditampilkan.
 */

// Membuat HTML kata Arab ke-r (atau teks p jika diberikan).
const A = (r, p) => `<span class="aw">${p || W[r][0]}</span>`;
