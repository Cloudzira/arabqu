/**
 * LAYAR BERANDA, DAFTAR PELAJARAN, DAN BELAJAR
 * Berisi layar utama (home), daftar pelajaran per level (lvl),
 * dan layar belajar 10 kata (study).
 */

// Menyimpan nama panggilan (maksimal 20 huruf, karakter berbahaya dibuang).
function setName(v) {
  S.name = v
    .trim()
    .slice(0, 20)
    .replace(/[<>&"]/g, '');
  save();
  greet();
  msg('Tersimpan');
  V === 'profil' ? profil() : home();
}

// Layar Beranda: sapaan, kata hari ini, kartu motivasi, statistik, dan daftar level.
function home() {
  const ul = LV.filter((_, i) => open(i));
  let next = -1;
  for (const l of ul) {
    const g = lessonsOf(l).find((g) => !S.done[g]);
    if (g !== undefined) {
      next = g;
      break;
    }
  }
  let known = 0,
    kw = 0;
  const dk = Object.keys(S.done);
  dk.forEach((k) => {
    for (let r = +k * 10; r < Math.min(+k * 10 + 10, W.length); r++) {
      known += W[r][2];
      kw++;
    }
  });
  const pct = ((known / TOT) * 100).toFixed(1),
    wi = Math.floor(Date.now() / 864e5) % Math.min(W.length, 500),
    k = W[wi];
  const card = (c, col, ico, lab, val, sub) =>
    `<div class="sc" style="background:var(--${c})"><div class="t"><span class="ic" style="background:${col}">${ic(ico)}</span><span class="ln" style="background:${col}"></span></div><small>${lab}</small><b>${val}</b><em>${sub}</em></div>`;
  show(
    `${oldBanner()}<div class="hero"><div>
    <h2>${KID() ? 'Halo, ' + (S.name || 'Sahabat Cilik') + '! 🌟' : 'Assalamu’alaikum, ' + (S.name || 'Sahabat') + '!'}</h2>
    <p>Ada <b>${W.length.toLocaleString('id-ID')}</b> kata Al-Qur’an menunggumu. Kamu sudah mengenal <b>${kw}</b> kata, sekitar <b>${pct}%</b> teksnya. Satu pelajaran kecil hari ini cukup berarti.</p>
    ${S.name ? '' : `<p class="mut"><a href="#" onclick="profil();return false"><b>Isi namamu di Profil</b></a> agar tercetak di sertifikat.</p>`}
    <button class="btn" onclick="${next >= 0 ? `study(${next})` : 'startQuiz(-1)'}">${ic('play')} Mulai belajar hari ini</button></div>
    <div class="win"><span class="pill">Kata hari ini</span><div class="ar">${A(wi)}</div><b>${k[1]}</b><br><small>muncul ${k[2]} kali</small><br>${spk(wi)}</div></div>
  ${mot()}<div class="st">${card('c1', '#7f6bd6', 'book', 'Kata dikenal', kw, 'dari ' + W.length + ' kata')}${card('c2', '#e0707f', 'cal', 'Hari konsisten', streakNow(), streakNow() ? 'Pertahankan!' : 'Mulai dari hari ini')}${card('c3', '#d9962a', 'check', 'Pelajaran selesai', dk.length, 'dari ' + Math.ceil(W.length / 10))}${card('c4', '#5f8be0', 'moon', 'Cakupan Al-Qur’an', pct + '%', 'teks yang kamu kenali')}</div>
  <div class="eb">Jalur belajar</div><h3 class="sh">Naik level, kenali seluruh kata.</h3>
  <div class="lvs">${LV.map((l) => `<button class="lv ${open(l.i) ? '' : 'lock'}" onclick="lvl(${l.i})"><span class="bd">${open(l.i) ? l.i + 1 : '🔒'}</span><span class="g"><b>${NM[l.i]}</b><small>${edLock(l.i) ? 'Premium · ' : ''}kata ke-${l.s + 1} sampai ${l.e}</small><div class="bar"><i style="width:${(doneIn(l) / l.n) * 100}%"></i></div></span><small>${doneIn(l)}/${l.n}</small></button>`).join('')}</div>${up()}`,
    'Beranda',
    'home',
  );
}

// Layar daftar pelajaran untuk level ke-i.
function lvl(i) {
  const l = LV[i];
  let h = `<button class="back" onclick="home()">‹ Beranda</button>`;
  if (edLock(i)) h += up('Level ' + (i + 1) + ' ada di ArabQu Premium');
  else if (!open(i)) {
    const p = LV[i - 1];
    h += `<p class="fb no">Level ini terkunci. Selesaikan minimal 80% pelajaran Level ${i} (sekarang ${doneIn(p)} dari ${p.n}, butuh ${Math.ceil(p.n * 0.8)}).</p>`;
  } else
    h += `<p class="mut">${l.n} pelajaran, 10 kata per pelajaran. Makin tinggi level, kata makin jarang dan soal makin sulit.</p><div class="grid">${lessonsOf(
      l,
    )
      .map(
        (g) =>
          `<button class="chip" onclick="study(${g})"><b>${g + 1}</b><br><small>${'★'.repeat(S.done[g] || 0) || '–'}</small></button>`,
      )
      .join('')}</div>`;
  show(h, `Level ${i + 1}: ${NM[i]}`, 'home');
}

// Layar belajar untuk pelajaran ke-g (10 kata).
function study(g) {
  const rs = range(g * 10, Math.min(g * 10 + 10, W.length)),
    i = lvOf(g * 10);
  if (edLock(i)) return lvl(i);
  show(
    `<button class="back" onclick="lvl(${i})">‹ Level ${i + 1}</button><p class="mut">Pelajari kata-kata ini, lalu mulai kuis.</p>
  ${rs.map((r) => `<div class="row"><div class="ar mid">${A(r)}</div><div class="mean">${W[r][1]}<br><small>muncul ${W[r][2]} kali</small></div>${spk(r)}</div>`).join('')}
  <button class="btn b" onclick="startQuiz(${g})">Mulai kuis</button>`,
    `Pelajaran ${g + 1}`,
    'home',
  );
}
