/**
 * DATA KATA AL-QUR'AN
 * Mengambil data kata dari API Quran.com sekali saja, lalu menyimpannya di perangkat
 * (localStorage) agar aplikasi bisa dipakai offline.
 */

// Mengunduh JSON dari alamat u. Mencoba ulang sampai 5 kali jika gagal sementara.
async function getJ(u) {
  let err;
  for (let t = 1; t <= 5; t++) {
    try {
      const r = await fetch(u);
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
    cs = range(1, 115);
  let n = 0;
  async function chap(c) {
    for (let p = 1; p;) {
      const j = await getJ(
        `${API}/verses/by_chapter/${c}?language=id&words=true&word_fields=text_uthmani,code_v2,v2_page,page_number&per_page=50&page=${p}`,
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
          if (!e.c && w.code_v2) {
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
    if (m) out.push([a, m[0], e.n, e.c, e.p]);
  });
  return out.sort((x, y) => y[2] - x[2] || x[0].length - y[0].length || (x[0] < y[0] ? -1 : 1));
}

// Layar 'Menyiapkan kamus' (muncul jika data kata belum ada).
function setup(m) {
  show(
    `<div class="hero"><div><h2>Menyiapkan kamus Al-Qur’an</h2><p>Data seluruh kata disiapkan sekali saja dan butuh internet. Setelah itu aplikasi bisa dipakai offline.</p></div><div class="win"><div class="ar">الكلمات</div></div></div>
  ${m ? `<p class="fb no">${m}</p>` : ''}<button class="btn b" onclick="runBuild()">Mulai siapkan data</button>`,
    'ArabQu',
    'home',
  );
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
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(W));
    } catch (e) {}
    BUSY = false;
    init();
    home();
  } catch (e) {
    BUSY = false;
    W = [];
    setup('Gagal mengunduh data (' + e.message + '). Periksa internet lalu coba lagi.');
  }
}

// Mengunduh data kata sebagai berkas JSON (khusus mode ?admin).
function dl() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(W)], { type: 'application/json' }));
  a.download = DATA_FILE;
  a.click();
}
