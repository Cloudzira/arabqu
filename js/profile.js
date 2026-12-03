/**
 * LAYAR PROFIL & PENGATURAN
 * Nama panggilan, edisi aplikasi, pilihan tema, koreksi tanggal Hijriyah,
 * pasang aplikasi, bagikan, dan reset progres.
 */

// Penanda konfirmasi reset (tombol reset harus diketuk dua kali).
let rc = 0;

// Menghapus semua progres setelah konfirmasi ketukan kedua. Nama & koreksi Hijriyah dipertahankan.
function reset(b) {
  if (!rc) {
    rc = 1;
    b.textContent = 'Ketuk lagi untuk menghapus semua progres';
    setTimeout(() => {
      rc = 0;
      b.textContent = 'Reset progres';
    }, 4000);
    return;
  }
  S = {
    xp: 0,
    streak: 0,
    last: '',
    done: {},
    name: S.name,
    bs: 0,
    lc: {},
    bd: {},
    ho: S.ho || 0,
    mf: S.mf,
  };
  save();
  rc = 0;
  msg('Progres direset');
  home();
}

// Membagikan tautan aplikasi (menu bagikan bawaan HP, atau salin tautan).
async function share() {
  const u = location.href.split('?')[0],
    t = 'Belajar Kosa Kata Al Quran dengan ArabQu, gratis!';
  try {
    if (navigator.share) await navigator.share({ title: 'ArabQu', text: t, url: u });
    else {
      await navigator.clipboard.writeText(t + ' ' + u);
      msg('Tautan disalin');
    }
  } catch (e) {}
}

// Memicu dialog 'Pasang aplikasi' dari browser.
function inst() {
  DP.prompt();
  DP = null;
  profil();
}

// Footer bersama (kredit & tautan media sosial).
const FOOT = `<footer>
      <div>Crafted with <span class="heart">♥</span> by <a href="https://kurniapedia.my.id/" target="_blank" rel="noopener"><b>Kurniapedia</b></a> 2026</div>
      <div class="soc">
        <a href="https://instagram.com/kurniapedia" target="_blank" rel="noopener" aria-label="Instagram Kurniapedia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
        <a href="https://tiktok.com/@kurniapedia" target="_blank" rel="noopener" aria-label="TikTok Kurniapedia"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.3a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.7 5.7 0 1 0 4.9 5.7V9.4a7.3 7.3 0 0 0 4.3 1.4V7.7a4.3 4.3 0 0 1-3.2-1.9z"/></svg></a>
        <a href="https://kurniapedia.my.id/" target="_blank" rel="noopener" aria-label="Website Kurniapedia"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg></a>
      </div>
    </footer>`; /* footer + ikon medsos: HANYA tampil di tab Profil */

// Layar Profil: nama, edisi, tema, tanggal Hijriyah, pasang/bagikan/reset, tentang.
function profil() {
  const th = document.documentElement.dataset.theme;
  show(
    `<div class="sec" style="margin-top:0"><h3 class="sh">Nama panggilan</h3>
  <div class="nm"><input id="nm" value="${(S.name || '').replace(/"/g, '&quot;')}" placeholder="Namamu" maxlength="20" aria-label="Namamu"><button class="btn" onclick="setName($('nm').value)">Simpan</button></div></div>
  ${oldBanner()}
  <div class="sec"><h3 class="sh">Edisi aplikasi</h3>
  ${PRO ? '<p class="fb good"><b>ArabQu Premium aktif.</b> Semua level dan kamus lengkap terbuka di perangkat ini.</p>' : wall('Kamu memakai versi gratis (Level 1)')}</div>
  <div class="sec"><h3 class="sh">Tampilan</h3>
  <div class="thm">${[
    ['light', '☀️ Terang'],
    ['dark', '🌙 Gelap'],
    ['anak', '🎈 Anak-anak'],
  ]
    .map(
      (t) =>
        `<button class="btn ${th === t[0] ? '' : 'ghost'}" onclick="setTheme('${t[0]}')">${t[1]}</button>`,
    )
    .join('')}</div>
  ${
    SHOW_MF
      ? `<div class="thm" style="grid-template-columns:1fr 1fr"><button class="btn ${S.mf === 0 ? 'ghost' : ''}" onclick="mfSet(1)">Mushaf Madinah</button><button class="btn ${S.mf === 0 ? '' : 'ghost'}" onclick="mfSet(0)">Teks biasa</button></div>
  <p class="mut">Mushaf Madinah memakai font QCF v4 per halaman mushaf. Butuh internet saat pertama kali memuat, lalu tersimpan untuk dipakai offline.</p>`
      : ''
  }</div>
  <div class="sec"><h3 class="sh">Tanggal Hijriyah</h3>
  <p style="margin:0 0 8px">Hari ini: <b>${hijri()}</b></p>
  <div class="thm" style="grid-template-columns:1fr 1fr"><button class="btn ghost" onclick="hoSet(-1)">− 1 hari</button><button class="btn ghost" onclick="hoSet(1)">+ 1 hari</button></div>
  <p class="mut">Dihitung dengan kalender Umm al-Qura (koreksi sekarang: ${(S.ho || 0) > 0 ? '+' : ''}${S.ho || 0} hari). Geser sehari jika penetapan di daerahmu berbeda.</p></div>
  <div class="sec"><h3 class="sh">Aplikasi</h3>
  ${DP ? '<button class="btn b" onclick="inst()">Pasang aplikasi di HP</button>' : ''}
  <button class="btn b ghost" onclick="share()">Bagikan ArabQu</button>
  <button class="btn b ghost" onclick="reset(this)">Reset progres</button></div>
  <div class="sec"><h3 class="sh">Tentang</h3>
  <p class="mut">ArabQu membantu mengenal seluruh kata dalam Al-Qur’an, dimulai dari yang paling sering muncul. Teks Al-Qur’an (tidak diubah) dan terjemah per kata bersumber dari API Quran Foundation (Quran.com). Arti per kata bukan tafsir, jadi untuk makna ayat rujuklah guru atau kitab tafsir. ${ARAB_FONT === 'qcf' ? 'Huruf mushaf Madinah (QCF v4) berasal dari King Fahd Glorious Quran Printing Complex dan dimuat lewat Quran Foundation.' : 'Huruf Arab memakai font Amiri Quran (SIL Open Font License).'} ArabQu adalah aplikasi independen, bukan produk resmi Quran Foundation. Progres tersimpan di perangkat ini; data kata disimpan paling lama 7 hari lalu diperbarui otomatis saat online.</p>
  <p class="mut"><a href="privacy.html">Kebijakan Privasi</a> · <a href="terms.html">Syarat Penggunaan</a></p></div>${FOOT}`,
    'Profil',
    'profil',
  );
}
