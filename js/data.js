/**
 * DATA KATA AL-QUR'AN
 * Mengambil data kata dari API Quran Foundation (lewat perantara /api/quran milik sendiri),
 * lalu menyimpannya di perangkat (localStorage) agar aplikasi bisa dipakai offline.
 *
 * Aturan Quran Foundation: data tidak boleh disimpan lebih dari 7 hari tanpa diperbarui.
 * Karena itu data diberi cap waktu (TS_KEY) dan diperbarui otomatis (lihat boot() di main.js).
 */

// Mengunduh JSON dari perantara. path = alamat API, params = parameter query.
// Mencoba ulang sampai 5 kali jika gagal sementara.
async function getJ(path, params) {
  let err;
  for (let t = 1; t <= 5; t++) {
    try {
      let r = await fetch(`${API}?path=${encodeURIComponent(path)}&${params}`);
      // Perantara belum dipasang/diatur: pakai API lama sementara (selama LEGACY_OK = true).
      if ((r.status === 404 || r.status === 503) && LEGACY_OK) {
        r = await fetch(`${LEGACY}/${path}?${params}`);
      }
      if (r.ok) return await r.json();
      err = new Error('HTTP ' + r.status);
      if (r.status !== 429 && r.status < 500) break;
    } catch (e) {
      err = e;
    }
    await new Promise((s) => setTimeout(s, 1500 * t));
  }
  throw err;
}

// Mengunduh seluruh kata dari 114 surah, menghitung kemunculan & arti terbanyak, lalu mengurutkannya.
async function build(prog) {
  const M = new Map(),
    cs = range(1, 115),
    QCF = ARAB_FONT === 'qcf'; // true: ikut mengambil kode glyph & nomor halaman mushaf
  let n = 0;
  async function chap(c) {
    for (let p = 1; p; ) {
      const j = await getJ(
        `verses/by_chapter/${c}`,
        `language=id&words=true&word_fields=${QCF ? 'text_uthmani,code_v2,v2_page,page_number' : 'text_uthmani'}&per_page=50&page=${p}`,
      );
      j.verses.forEach((v) =>
        v.words.forEach((w) => {
          if (w.char_type_name !== 'word') return;
          const a = (w.text_uthmani || w.text || '').trim();
          if (!a) return;
          const m = ((w.translation && w.translation.text) || '').trim();
          let e = M.get(a);
          if (!e) {
            e = { n: 0, t: new Map(), c: '', p: 0 };
            M.set(a, e);
          }
          if (QCF && !e.c && w.code_v2) {
            e.c = w.code_v2;
            e.p = w.v2_page || w.page_number || 0;
          }
          e.n++;
          e.t.set(m, (e.t.get(m) || 0) + 1);
        }),
      );
      p = j.pagination && j.pagination.next_page;
    }
    prog(++n);
  }
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (cs.length) await chap(cs.shift());
    }),
  );
  const out = [];
  M.forEach((e, a) => {
    const m = [...e.t].filter((x) => x[0]).sort((x, y) => y[1] - x[1])[0];
    if (m) out.push(QCF ? [a, m[0], e.n, e.c, e.p] : [a, m[0], e.n]);
  });
  return out.sort((x, y) => y[2] - x[2] || x[0].length - y[0].length || (x[0] < y[0] ? -1 : 1));
}

// Layar 'Menyiapkan kamus' (muncul jika data kata belum ada).
function setup(m) {
  show(
    `<div class="hero"><div><h2>Menyiapkan kamus Al-Qur’an</h2><p>Data seluruh kata diunduh saat pertama kali dan butuh internet. Setelah itu aplikasi bisa dipakai offline, lalu data diperbarui otomatis tiap 7 hari saat kamu online.</p></div><div class="win"><div class="ar">الكلمات</div></div></div>
  ${m ? `<p class="fb no">${m}</p>` : ''}<button class="btn b" onclick="runBuild()">Mulai siapkan data</button>`,
    'ArabQu',
    'home',
  );
}

// Menyimpan data kata beserta cap waktunya ke perangkat.
function saveData(d) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(d));
    localStorage.setItem(TS_KEY, String(Date.now()));
  } catch (e) {}
}

// Menghapus data kata dari perangkat (progres belajar TIDAK ikut terhapus).
function purgeData() {
  try {
    localStorage.removeItem(DATA_KEY);
    localStorage.removeItem(TS_KEY);
  } catch (e) {}
  W = [];
}

// Memperbarui data kata diam-diam di latar belakang. Hasilnya dipakai saat aplikasi dibuka berikutnya,
// supaya pelajaran yang sedang berjalan tidak bergeser.
async function refreshData() {
  try {
    const nw = await build(() => {});
    // Pengaman: jangan timpa data lengkap dengan data yang jauh lebih sedikit.
    if (nw.length >= W.length * 0.9) saveData(nw);
  } catch (e) {}
}

// Menjalankan build() dengan bilah kemajuan, lalu menyimpan hasilnya ke perangkat.
async function runBuild() {
  show(
    `<h3 class="sh">Menyiapkan data…</h3><div class="bar"><i id="pb" style="width:0"></i></div><p class="mut" id="pt">Mengunduh surah 0 dari 114</p>`,
    'ArabQu',
    'home',
  );
  BUSY = true;
  try {
    W = await build((n) => {
      $('pb').style.width = (n / 114) * 100 + '%';
      $('pt').textContent = `Mengunduh surah ${n} dari 114`;
    });
    saveData(W);
    BUSY = false;
    init();
    home();
  } catch (e) {
    BUSY = false;
    W = [];
    setup('Gagal mengunduh data (' + e.message + '). Periksa internet lalu coba lagi.');
  }
}
