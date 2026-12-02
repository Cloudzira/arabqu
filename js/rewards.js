/**
 * HADIAH: LENCANA, XP, KONFETI
 * Daftar lencana (BD), pengecekan lencana/sertifikat baru, dan layar Hadiah.
 * Pembuatan gambar sertifikat ada di certificate.js.
 */

// Daftar lencana. f = syarat lencana; menerima statistik dari stat().
const BD = [
  { id: 'a1', e: '🌱', n: 'Langkah Pertama', d: 'Selesaikan 1 pelajaran', f: (s) => s.les >= 1 },
  { id: 'a2', e: '📘', n: 'Rajin Belajar', d: 'Selesaikan 10 pelajaran', f: (s) => s.les >= 10 },
  { id: 'a3', e: '📚', n: 'Kutu Buku', d: 'Selesaikan 50 pelajaran', f: (s) => s.les >= 50 },
  { id: 'w1', e: '🔤', n: '50 Kata', d: 'Kenali 50 kata', f: (s) => s.kw >= 50 },
  { id: 'w2', e: '✨', n: '100 Kata', d: 'Kenali 100 kata', f: (s) => s.kw >= 100 },
  { id: 'w3', e: '🌟', n: '500 Kata', d: 'Kenali 500 kata', f: (s) => s.kw >= 500 },
  { id: 'w4', e: '🏅', n: '1.000 Kata', d: 'Kenali 1.000 kata', f: (s) => s.kw >= 1000 },
  { id: 's1', e: '⭐', n: 'Bintang Tiga', d: 'Raih 3 bintang di 1 pelajaran', f: (s) => s.s3 >= 1 },
  {
    id: 's2',
    e: '🌠',
    n: 'Bintang Terang',
    d: 'Raih 3 bintang di 10 pelajaran',
    f: (s) => s.s3 >= 10,
  },
  {
    id: 'k1',
    e: '🔥',
    n: '3 Hari Beruntun',
    d: 'Belajar 3 hari berturut-turut',
    f: (s) => s.st >= 3,
  },
  {
    id: 'k2',
    e: '🚀',
    n: '7 Hari Beruntun',
    d: 'Belajar 7 hari berturut-turut',
    f: (s) => s.st >= 7,
  },
  {
    id: 'k3',
    e: '👑',
    n: '30 Hari Beruntun',
    d: 'Belajar 30 hari berturut-turut',
    f: (s) => s.st >= 30,
  },
  { id: 'x1', e: '🎈', n: '100 XP', d: 'Kumpulkan 100 XP', f: (s) => s.xp >= 100 },
  { id: 'x2', e: '🎁', n: '500 XP', d: 'Kumpulkan 500 XP', f: (s) => s.xp >= 500 },
  { id: 'x3', e: '🏆', n: '1.000 XP', d: 'Kumpulkan 1.000 XP', f: (s) => s.xp >= 1000 },
  {
    id: 'l1',
    e: '🎓',
    n: 'Lulus Level 1',
    d: 'Selesaikan semua pelajaran Level 1',
    f: (s) => s.lv >= 1,
  },
  { id: 'l3', e: '🏰', n: 'Lulus 3 Level', d: 'Selesaikan 3 level', f: (s) => s.lv >= 3 },
  { id: 'l5', e: '🕌', n: 'Lulus 5 Level', d: 'Selesaikan 5 level', f: (s) => s.lv >= 5 },
];

// Menghitung statistik pengguna untuk memeriksa syarat lencana.
function stat() {
  const dk = Object.keys(S.done);
  let kw = 0;
  dk.forEach((k) => {
    kw += Math.min(+k * 10 + 10, W.length) - +k * 10;
  });
  return {
    kw: kw,
    les: dk.length,
    s3: dk.filter((k) => S.done[k] >= 3).length,
    xp: S.xp,
    st: Math.max(S.bs || 0, streakNow()),
    lv: LV.filter((l) => doneIn(l) === l.n).length,
  };
}

// Memeriksa lencana & sertifikat yang baru diraih; hasilnya dikembalikan agar bisa diumumkan.
function sync() {
  /* cek lencana & sertifikat yang baru diraih */
  const s = stat(),
    t = day(new Date()),
    nb = [],
    nc = [];
  BD.forEach((b) => {
    if (!S.bd[b.id] && b.f(s)) {
      S.bd[b.id] = t;
      nb.push(b);
    }
  });
  LV.forEach((l) => {
    if (doneIn(l) === l.n && !S.lc[l.i]) {
      S.lc[l.i] = t;
      nc.push(l.i);
    }
  });
  return { nb: nb, nc: nc };
}

// Memformat tanggal yyyy-mm-dd menjadi teks Indonesia.
const fd = (v, m) =>
  new Date(v + 'T12:00:00').toLocaleDateString('id-ID', {
    day: 'numeric',
    month: m || 'long',
    year: 'numeric',
  });

// Animasi konfeti perayaan (dimatikan jika pengguna memilih mengurangi animasi).
function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const e = KID() ? ['⭐', '🎉', '🌈', '🎈', '✨'] : ['⭐', '🎉', '✨', '🌙'];
  for (let i = 0; i < 26; i++) {
    const d = document.createElement('span');
    d.className = 'cf';
    d.textContent = e[i % e.length];
    d.style.left = Math.random() * 96 + 'vw';
    d.style.animationDelay = Math.random() * 0.8 + 's';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3500);
  }
}

// Layar Hadiah: daftar lencana dan sertifikat.
function hadiah() {
  sync();
  save();
  const got = BD.filter((b) => S.bd[b.id]).length;
  show(
    `<p class="mut">${got} dari ${BD.length} lencana sudah kamu raih, total ${S.xp} XP. Belajar rutin dan raih bintang untuk membuka lencana berikutnya.</p>
  <div class="bg">${BD.map((b) => `<div class="bgi ${S.bd[b.id] ? '' : 'off'}"><div class="e">${b.e}</div><b>${b.n}</b><small>${b.d}</small>${S.bd[b.id] ? `<small>✓ ${fd(S.bd[b.id], 'short')}</small>` : ''}</div>`).join('')}</div>
  <div class="eb">Sertifikat</div><h3 class="sh">Selesaikan semua pelajaran di satu level.</h3>
  ${S.name ? '' : '<p class="fb no">Isi namamu di menu Profil supaya tercetak di sertifikat.</p>'}
  ${LV.map((l) => {
    const ok = doneIn(l) === l.n;
    return `<div class="row"><span class="bd">${l.i + 1}</span><div class="mean">Level ${l.i + 1}: ${NM[l.i]}<br><small>${doneIn(l)} dari ${l.n} pelajaran${ok && S.lc[l.i] ? ', selesai ' + fd(S.lc[l.i], 'short') : ''}</small></div>${ok ? `<button class="btn" style="padding:10px 18px;font-size:14px" onclick="cert(${l.i})">🎓 Lihat</button>` : edLock(l.i) ? '<small>🔒 Premium</small>' : '<small>🔒</small>'}</div>`;
  }).join('')}${up()}`,
    'Hadiah',
    'hadiah',
  );
}
