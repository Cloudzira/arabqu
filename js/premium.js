/**
 * EDISI PREMIUM (KODE AKSES)
 * Menentukan apakah pengguna memakai edisi Gratis atau Premium.
 * Kode akses tidak disimpan polos; yang disimpan dan dicocokkan hanya hash SHA-256-nya.
 * Daftar hash yang sah ada di config.js.
 */

/* ===== PREMIUM (kode akses) =====
   Alur checkout: Beli di Lynk.id -> pembeli menerima tautan ?akses=KODE (atau kodenya) -> aplikasi mencocokkan hash SHA-256 -> Premium aktif.
   Hanya satu tempat untuk memasukkan kode: tab Profil. Tempat lain hanya menampilkan ajakan singkat (up). */
// Tabel konstanta SHA-256.
const K256 = [],
  H256 = [];

// Menyiapkan tabel konstanta SHA-256 (K256 & H256) dari bilangan prima.
(function () {
  const pr = (n) => {
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };
  for (let n = 2, c = 0; c < 64; n++)
    if (pr(n)) {
      K256.push(Math.floor((Math.cbrt(n) % 1) * 4294967296));
      if (c < 8) H256.push(Math.floor((Math.sqrt(n) % 1) * 4294967296));
      c++;
    }
})();

// SHA-256 versi JavaScript murni. Dipakai jika crypto.subtle tidak tersedia (mis. alamat http biasa).
function sha256js(str) {
  /* cadangan jika crypto.subtle tidak ada (mis. dibuka lewat http biasa) */
  const m = new TextEncoder().encode(str),
    l = m.length,
    n = ((l + 9 + 63) >> 6) << 6,
    b = new Uint8Array(n),
    dv = new DataView(b.buffer);
  b.set(m);
  b[l] = 128;
  dv.setUint32(n - 8, Math.floor((l * 8) / 4294967296));
  dv.setUint32(n - 4, (l * 8) >>> 0);
  const h = H256.slice(),
    w = new Uint32Array(64),
    r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15],
        c = w[i - 2];
      w[i] =
        (w[i - 16] +
          (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) +
          w[i - 7] +
          (r(c, 17) ^ r(c, 19) ^ (c >>> 10))) >>>
        0;
    }
    let [a, bb, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 =
          (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) >>> 0,
        t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = bb;
      bb = a;
      a = (t1 + t2) >>> 0;
    }
    [a, bb, c, d, e, f, g, hh].forEach((v, i) => (h[i] = (h[i] + v) >>> 0));
  }
  return h.map((x) => x.toString(16).padStart(8, '0')).join('');
}

/* kode dinormalkan: boleh ditempel utuh dari tautan (…?akses=KODE), huruf besar/kecil & spasi diabaikan */
// Merapikan kode atau tautan yang ditempel pengguna menjadi kode saja (huruf besar).
const cleanKode = (t) => {
  t = String(t || '').trim();
  const m = t.match(/[?&]akses=([^&#\s]+)/i);
  if (m) t = decodeURIComponent(m[1]);
  return t.replace(/\s+/g, '').toUpperCase();
};

// Menghitung hash SHA-256 dari kode akses.
async function sha(t) {
  const k = cleanKode(t);
  try {
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  return sha256js(k);
}

// Apakah tautan beli di config.js valid?
const buyOk = () => /^https?:\/\//.test(CFG.buyUrl || '');

// true jika Premium baru saja diaktifkan lewat tautan ?akses=KODE.
let JUSTPRO = false;

// Memeriksa status Premium: dari data tersimpan dan dari parameter ?akses= di alamat.
async function initPro() {
  try {
    const h = localStorage.getItem('arabqu-pro');
    PRO = !!h && CFG.proHashes.includes(h);
  } catch (e) {} // hash yang dicabut di config.js otomatis tidak berlaku lagi
  try {
    const u = new URL(location.href),
      k = u.searchParams.get('akses');
    if (k) {
      const h = await sha(k);
      if (CFG.proHashes.includes(h)) {
        if (!PRO) JUSTPRO = true;
        PRO = true;
        try {
          localStorage.setItem('arabqu-pro', h);
        } catch (e) {}
      } else if (!PRO) setTimeout(() => msg('Kode pada tautan tidak valid. Hubungi penjual.'), 800);
      u.searchParams.delete('akses');
      history.replaceState(null, '', u.pathname + u.search + u.hash); // sembunyikan kode dari alamat
    }
  } catch (e) {}
}

// Memproses kode akses yang diketik/ditempel pengguna.
async function unlock(v) {
  if (!cleanKode(v)) {
    msg('Ketik kode akses dulu');
    return;
  }
  const h = await sha(v);
  if (!CFG.proHashes.includes(h)) {
    msg('Kode tidak valid. Periksa lagi, lalu coba ulang.');
    return;
  }
  PRO = true;
  try {
    localStorage.setItem('arabqu-pro', h);
  } catch (e) {}
  msg('Premium aktif. Terima kasih! 🎉');
  confetti();
  greet();
  home();
}

// Tombol 'Beli ArabQu Premium'.
const buy = () =>
  buyOk()
    ? `<a class="btn b" href="${CFG.buyUrl}" target="_blank" rel="noopener" onclick="return goBuy()">🔓 Beli ArabQu Premium</a>`
    : `<p class="fb no">Tautan pembelian belum diatur oleh pengelola aplikasi.</p>`;

/* Formulir lengkap (beli + aktivasi): HANYA di tab Profil */
// Formulir lengkap pembelian & aktivasi (hanya ditampilkan di tab Profil).
function wall(t) {
  const n = LV.length,
    more = n ? Math.max(0, W.length - LV[0].e) : 0;
  return `<div class="pw"><div style="font-size:38px">🔓</div><h3 class="sh" style="font-size:21px">${t || 'Buka semua level dengan ArabQu Premium'}</h3>
  <p class="mut">Gratis: Level 1${n ? ` (${LV[0].e - LV[0].s} kata)` : ''}. Premium: Level 2 sampai ${n || 10}${n ? ` (${more.toLocaleString('id-ID')} kata lainnya)` : ''}, kamus lengkap, dan sertifikat semua level.</p>
  ${buy()}
  <ol class="stp mut"><li>Klik Beli ArabQu Premium dan selesaikan pembayaran.</li><li>Buka tautan akses yang dikirim ke emailmu. Premium aktif otomatis.</li><li>Atau tempel kode / tautannya di bawah, lalu ketuk Aktifkan.</li></ol>
  <div class="nm"><input id="kd" placeholder="Kode akses atau tautan" aria-label="Kode akses" autocapitalize="characters" autocomplete="off" onkeydown="if(event.key==='Enter')unlock(this.value)"><button class="btn" onclick="unlock($('kd').value)">Aktifkan</button></div></div>`;
}

/* Ajakan singkat untuk layar lain: tombol beli + arahkan ke Profil, tanpa formulir ganda */
// Ajakan singkat untuk membeli Premium (ditampilkan di layar lain).
const up = (t) =>
  PRO
    ? ''
    : `<div class="up"><div><b>🔓 ${t || 'Buka semua level dengan Premium'}</b><br><small>Level 2${LV.length > 2 ? ' sampai ' + LV.length : ''}, kamus lengkap, dan sertifikat semua level.</small></div><div class="ua">${buyOk() ? `<a class="btn" href="${CFG.buyUrl}" target="_blank" rel="noopener" onclick="return goBuy()">Beli Premium</a>` : ''}<button class="btn ghost" onclick="profil()">Punya kode?</button></div></div>`;

// Ajakan singkat di bawah hasil kamus.
const mini = () => up('Kamus lengkap ada di Premium');
