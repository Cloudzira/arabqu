/**
 * ALAT BANTU UMUM
 * Fungsi-fungsi kecil yang dipakai di mana-mana: mengambil elemen HTML,
 * membuat ikon, membuat deret angka, mengacak, memformat tanggal, dan
 * menampilkan pesan singkat (toast).
 */

// Singkatan untuk document.getElementById. Contoh: $('c') = elemen dengan id="c".
const $ = (id) => document.getElementById(id);

// Pengaman: layar pembuka (splash) pasti hilang paling lama 7 detik.
setTimeout(() => {
  const s = $('sp');
  if (s) {
    s.classList.add('off');
    setTimeout(() => s.remove(), 500);
  }
}, 7000); /* pengaman: layar pembuka tidak pernah menutupi aplikasi lebih dari 7 detik */

// Kumpulan ikon SVG (isi dalam elemen <svg>), dipanggil lewat fungsi ic('nama').
const I = {
  home: '<path d=\"M4.5 11.2 10.7 5.6a2 2 0 0 1 2.6 0l6.2 5.6\"/><path d=\"M6.5 10v7.5A2.5 2.5 0 0 0 9 20h6a2.5 2.5 0 0 0 2.5-2.5V10\"/><path d=\"M10 20v-4a2 2 0 0 1 4 0v4\"/>',
  play: '<circle cx=\"12\" cy=\"12\" r=\"9.2\"/><path d=\"m10.4 9 4.6 3-4.6 3z\" fill=\"currentColor\"/>',
  book: '<path d=\"M12 7C10.3 5.4 8 4.8 5.6 5.2A1.5 1.5 0 0 0 4.4 6.7v10.1a1 1 0 0 0 1.2 1c2.2-.3 4.4.1 6.4 1.4 2-1.3 4.2-1.7 6.4-1.4a1 1 0 0 0 1.2-1V6.7a1.5 1.5 0 0 0-1.2-1.5C16 4.8 13.7 5.4 12 7z\"/><path d=\"M12 7v11.8\"/>',
  chart:
    '<rect x=\"4\" y=\"12\" width=\"4\" height=\"8\" rx=\"1.8\"/><rect x=\"10\" y=\"4\" width=\"4\" height=\"16\" rx=\"1.8\"/><rect x=\"16\" y=\"8.5\" width=\"4\" height=\"11.5\" rx=\"1.8\"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
};

// Ikon hadiah ditambahkan terpisah karena path-nya panjang.
I.gift =
  '<rect x=\"3.5\" y=\"8.5\" width=\"17\" height=\"4\" rx=\"2\"/><path d=\"M5 12.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-5.5M12 8.5v12M12 8.5C12 6.2 10.6 4.5 9 4.5a2 2 0 0 0 0 4M12 8.5c0-2.3 1.4-4 3-4a2 2 0 0 1 0 4\"/>';

// Membuat elemen <svg> ikon dari nama ikon. Contoh: ic('home').
const ic = (n) =>
  `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

// Membuat deret angka dari a sampai sebelum b. Contoh: range(2,5) -> [2,3,4].
const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

// Mengacak urutan isi array (dipakai untuk soal & pilihan jawaban kuis).
const shuf = (a) =>
  a
    .map((x) => [Math.random(), x])
    .sort((p, q) => p[0] - q[0])
    .map((x) => x[1]);

// Mengubah tanggal menjadi teks yyyy-mm-dd. yest() = tanggal kemarin.
const day = (d) => d.toLocaleDateString('en-CA'),
  yest = () => day(new Date(Date.now() - 864e5));

// Membuang harakat (tanda baca Arab) agar pencarian kata tidak terganggu harakat.
const strip = (s) =>
  s.replace(/ٱ/g, 'ا').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g, '');

// Menampilkan pesan singkat (toast) di layar selama 2,2 detik.
function msg(t) {
  const d = document.createElement('div');
  d.className = 'tt';
  d.textContent = t;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2200);
}
