/**
 * SUARA (TEXT-TO-SPEECH)
 * Memutar bacaan kata Arab memakai suara bawaan perangkat.
 * Jika perangkat tidak punya suara Arab, ikon speaker otomatis disembunyikan.
 */

// Apakah browser mendukung suara (speechSynthesis)?
const TTS = 'speechSynthesis' in window;

// HAS: ada suara Arab di perangkat? AV: suara Arab yang dipilih.
let HAS = false,
  AV = null; /* HAS = ada suara Arab di perangkat; kalau tidak ada, ikon suara disembunyikan */

// Mencari suara Arab di perangkat. Jika tidak ada, ikon speaker disembunyikan lewat CSS.
function voices() {
  if (!TTS) return;
  const v = speechSynthesis.getVoices().filter((x) => /^ar([-_]|$)/i.test(x.lang || ''));
  AV = v.find((x) => /SA|AE|EG/i.test(x.lang)) || v[0] || null;
  HAS = !!AV;
  document.documentElement.classList.toggle('nosnd', !HAS);
}

// Daftar suara kadang baru tersedia belakangan, jadi dicek beberapa kali.
if (TTS) {
  speechSynthesis.onvoiceschanged = voices;
  [0, 400, 1500, 4000].forEach((t) => setTimeout(voices, t));
}

// Mengucapkan kata ke-r (r = nomor urut kata di daftar W).
function say(r) {
  if (!HAS) return;
  const u = new SpeechSynthesisUtterance(W[r][0]);
  u.voice = AV;
  u.lang = AV.lang;
  u.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// Membuat tombol speaker untuk kata ke-r.
const spk = (r) =>
  `<button class="spk" onclick="say(${r})" aria-label="Dengarkan">🔊</button>`; /* disembunyikan lewat CSS jika tidak ada suara Arab */
