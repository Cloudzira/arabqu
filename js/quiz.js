/**
 * KUIS
 * Alur kuis: startQuiz() -> ask() menampilkan soal -> ans() memeriksa jawaban ->
 * done() menampilkan hasil, memberi XP/bintang, dan membuka lencana.
 * Makin tinggi level, pilihan jawaban makin banyak dan makin mirip.
 */

// State kuis. Q = antrean soal, total = jumlah soal, correct = jawaban benar,
// wrong = kata yang salah, cur = nomor pelajaran (-1 = latihan acak), gain = XP, lv = level, pool = kata untuk pilihan.
let Q = [],
  total = 0,
  correct = 0,
  wrong = [],
  cur = 0,
  gain = 0,
  locked = false,
  lv = 0,
  pool = [];

// Ukuran kemiripan dua kata (dipakai agar pilihan jawaban di level tinggi makin mirip).
const sim = (x, w) =>
  Math.abs(x[0].length - w[0].length) + (strip(x[0])[0] === strip(w[0])[0] ? 0 : 2);

// Memulai kuis untuk pelajaran g (g = -1: latihan acak dari level yang terbuka).
function startQuiz(g) {
  if (g >= 0 && edLock(lvOf(g * 10))) return lvl(lvOf(g * 10));
  cur = g;
  let rs, l;
  if (g < 0) {
    const ul = LV.filter((_, i) => open(i));
    l = ul[ul.length - 1];
    rs = shuf(range(0, l.e)).slice(0, 10);
    pool = range(0, l.e);
  } else {
    rs = range(g * 10, Math.min(g * 10 + 10, W.length));
    l = LV[lvOf(g * 10)];
    pool = range(l.s, l.e);
  }
  lv = l.i;
  const T = lv < 1 ? [0, 1] : lv < 3 ? [0, 1, 2] : [0, 1, 2, 1];
  Q = shuf(rs).map((r, n) => ({ r: r, t: T[n % T.length] === 2 && !HAS ? 0 : T[n % T.length] }));
  total = Q.length;
  correct = 0;
  wrong = [];
  gain = 0;
  ask();
}

// Menampilkan soal berikutnya.
function ask() {
  if (!Q.length) return done();
  const q = Q[0],
    w = W[q.r];
  locked = false;
  let cand = shuf(pool.filter((r) => r !== q.r && W[r][1] !== w[1])).slice(0, 40);
  if (lv >= 2) cand.sort((x, y) => sim(W[x], w) - sim(W[y], w));
  const opts = shuf([q.r].concat(cand.slice(0, NO[lv] - 1)));
  const shown = A(q.r); /* harakat selalu tampil di semua level */
  const prompt =
    q.t === 1
      ? `<b style="font-size:26px">${w[1]}</b>`
      : q.t === 2
        ? `<button class="spk" style="font-size:56px" onclick="say(${q.r})" aria-label="Dengarkan">🔊</button>`
        : `<div class="ar" style="font-size:60px">${shown}</div>${spk(q.r)}`;
  show(
    `<div class="top"><button class="x" onclick="home()" aria-label="Keluar dari kuis">✕</button><div class="bar"><i style="width:${(correct / total) * 100}%"></i></div></div>
  <div class="q"><p class="mut">${q.t === 1 ? 'Apa bahasa Arabnya?' : q.t === 2 ? 'Dengarkan, lalu pilih artinya' : 'Apa arti kata ini?'}</p>${prompt}</div>
  ${opts.map((o) => `<button class="opt ${q.t === 1 ? 'ar' : ''}" data-id="${o}" onclick="ans(${o})">${q.t === 1 ? A(o) : W[o][1]}</button>`).join('')}
  <div id="fb"></div>`,
    'Kuis',
    cur < 0 ? 'quiz' : 'home',
  );
  if (q.t === 2) say(q.r);
}

// Memeriksa jawaban. Jawaban salah akan muncul lagi di akhir antrean.
function ans(id) {
  if (locked) return;
  locked = true;
  const q = Q.shift(),
    ok = id === q.r,
    w = W[q.r];
  document.querySelectorAll('.opt').forEach((b) => {
    const n = +b.dataset.id;
    if (n === q.r) b.classList.add('ok');
    else if (n === id) b.classList.add('bad');
  });
  if (ok) {
    correct++;
    gain += 10;
  } else {
    wrong.push(q.r);
    Q.push({ r: q.r, t: q.t === 1 ? 0 : 1 });
  }
  say(q.r);
  $('fb').innerHTML =
    `<div class="fb ${ok ? 'good' : 'no'}"><b>${ok ? 'Benar!' : 'Belum tepat, kata ini akan muncul lagi.'}</b><br><span class="ar mid">${A(q.r)}</span> ${w[1]}<br><small>muncul ${w[2]} kali di Al-Qur’an</small></div><button class="btn b" onclick="ask()">Lanjut</button>`;
  hydrate();
}

// Layar hasil kuis: bintang, XP, level/lencana baru, dan kata yang perlu diulang.
function done() {
  const miss = [...new Set(wrong)],
    st = miss.length <= 1 ? 3 : miss.length <= 4 ? 2 : 1;
  const before = LV.filter((_, i) => open(i)).length;
  if (cur >= 0) S.done[cur] = Math.max(S.done[cur] || 0, st);
  const after = LV.filter((_, i) => open(i)).length,
    t = day(new Date());
  if (S.last !== t) {
    S.streak = S.last === yest() ? S.streak + 1 : 1;
    S.last = t;
  }
  S.bs = Math.max(S.bs || 0, S.streak);
  gain += 20;
  S.xp += gain;
  S.lq = Math.round(((total - miss.length) / total) * 100);
  const R = sync();
  save();
  show(
    `<div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div>
  <h3 class="sh" style="text-align:center">Kuis selesai, +${gain} XP</h3>
  ${mot()}
  ${after > before ? `<p class="fb good" style="text-align:center"><b>Level ${after} terbuka!</b> ${NM[after - 1]}</p>` : ''}
  <p class="mut" style="text-align:center">Streak kamu: ${streakNow()} hari</p>
  ${R.nb.length ? `<div class="fb good" style="text-align:center"><b>Lencana baru!</b><br>${R.nb.map((b) => `<span style="font-size:36px" title="${b.n}">${b.e}</span>`).join(' ')}<br><small>${R.nb.map((b) => b.n).join(', ')}</small></div>` : ''}
  ${R.nc.map((i) => `<button class="btn b" onclick="cert(${i})">🎓 Sertifikat Level ${i + 1} sudah siap, lihat</button>`).join('')}
  ${!PRO && LV.length > CFG.freeLevels && doneIn(LV[CFG.freeLevels - 1]) >= Math.ceil(LV[CFG.freeLevels - 1].n * 0.8) ? up('Kamu sudah menamatkan Level 1! 🎉') : ''}
  ${miss.length ? `<h3 class="sh" style="font-size:20px">Perlu diulang</h3>${miss.map((r) => `<div class="row"><div class="ar mid">${A(r)}</div><div class="mean">${W[r][1]}</div></div>`).join('')}` : '<p style="text-align:center">Tidak ada kata yang salah. Mantap!</p>'}
  ${cur >= 0 && (cur + 1) * 10 < W.length && lvOf((cur + 1) * 10) === lvOf(cur * 10) ? `<button class="btn b" onclick="study(${cur + 1})">Pelajaran berikutnya</button>` : ''}
  <button class="btn b ghost" onclick="startQuiz(${cur})">Ulangi kuis</button>
  <button class="btn b ghost" onclick="home()">Kembali ke beranda</button>`,
    'Hasil',
    cur < 0 ? 'quiz' : 'home',
  );
  if (st === 3 || R.nb.length || R.nc.length) confetti();
}
