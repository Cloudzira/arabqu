/**
 * LOGIKA MOTIVASI ISLAMI
 * Memilih kutipan dari MQ (motivation-data.js) yang paling cocok dengan keadaan pengguna:
 * waktu (subuh/pagi/siang/sore/malam), level, kebiasaan belajar, hasil kuis terakhir,
 * hari Jumat, dan bulan Ramadan.
 */

// Label waktu yang ditampilkan di kartu motivasi.
const TL = { subuh: 'Subuh', pagi: 'Pagi', siang: 'Siang', sore: 'Sore', malam: 'Malam' };

// Penggeser pilihan kutipan; bertambah 1 setiap tombol 'Lainnya' ditekan.
let MOT_OFF = 0;

// Membaca keadaan pengguna lalu memilih kalimat pengantar dan kutipan yang paling cocok.
// Urutan prioritas keadaan: level baru selesai > kembali setelah libur > kuis terakhir buruk >
// baru mulai > Ramadan > Jumat > streak >= 3 > level tinggi > sekadar waktu (subuh..malam).
function motCtx() {
  const now = new Date(),
    h = now.getHours(),
    tm =
      h >= 4 && h < 6
        ? 'subuh'
        : h >= 6 && h < 11
          ? 'pagi'
          : h >= 11 && h < 15
            ? 'siang'
            : h >= 15 && h < 18
              ? 'sore'
              : 'malam';
  const k = KID(),
    td = day(now),
    n = S.name ? ', ' + S.name.trim().split(/\s+/)[0] : '',
    dk = Object.keys(S.done).length,
    s = streakNow();
  const ul = LV.filter((_, i) => open(i)),
    top = ul.length ? ul[ul.length - 1].i : 0;
  let st = tm,
    lead = '';
  if (Object.values(S.lc || {}).includes(td)) {
    st = 'win';
    lead = k
      ? `Hore${n}, satu level selesai! Alhamdulillah ya 🎉`
      : `Alhamdulillah${n}, satu level sudah kamu selesaikan. Syukuri, lalu lanjutkan.`;
  } else if (S.last && S.last !== td && S.last !== yest()) {
    st = 'back';
    lead = k
      ? `Yey, kamu kembali${n}! Yuk belajar lagi pelan-pelan.`
      : `Selamat datang kembali${n}. Jeda itu wajar; yang terpenting kamu mau memulai lagi.`;
  } else if (S.lq != null && S.lq < 60 && (S.last === td || S.last === yest())) {
    st = 'hard';
    lead = k
      ? `Tidak apa-apa salah${n}. Salah itu cara kita jadi pintar!`
      : `Hasil latihan terakhir belum sesuai harapan. Itu bagian dari proses belajar${n}.`;
  } else if (dk === 0) {
    st = 'start';
    lead = k
      ? `Ayo mulai petualangan membaca Al-Qur’an${n}! 🌟`
      : `Langkah pertama memang terasa paling berat. Mulailah dengan niat yang baik${n}.`;
  } else if (hijriM() === 9) {
    st = 'ramadan';
    lead = k
      ? `Ramadan datang! Yuk makin semangat belajar Al-Qur’an 🌙`
      : `Bulan Ramadan, waktu terbaik untuk dekat dengan Al-Qur’an${n}.`;
  } else if (now.getDay() === 5) {
    st = 'jumat';
    lead = k
      ? `Hari Jumat! Satu pelajaran kecil hari ini ya 🕌`
      : `Jumat yang penuh berkah. Selipkan satu pelajaran kecil hari ini${n}.`;
  } else if (s >= 3) {
    st = 'streak';
    lead = k
      ? `${s} hari beruntun, hebat${n}! 🔥`
      : `${s} hari beruntun${n}. Pertahankan, sedikit tetapi rutin.`;
  } else if (top >= 2) {
    st = 'lvl';
    lead = k
      ? `Kamu sudah sampai Level ${top + 1}${n}! 🚀`
      : `Kamu sedang di Level ${top + 1}: ${NM[top]}. Naik level adalah buah kesabaran${n}.`;
  } else {
    lead = {
      subuh: 'Subuh yang tenang, awal hari yang penuh berkah.',
      pagi: 'Pagi yang baik untuk menambah ilmu.',
      siang: 'Di sela aktivitas, satu pelajaran kecil sudah cukup.',
      sore: 'Sore hari, tutup harimu dengan kebaikan.',
      malam: 'Malam yang tenang, cocok untuk mengulang kata yang sudah dipelajari.',
    }[tm];
    if (k)
      lead = {
        subuh: 'Selamat Subuh! Semangat pagi ya 🌅',
        pagi: 'Selamat pagi! Yuk belajar kata baru ☀️',
        siang: 'Siang-siang belajar sebentar yuk 🌤️',
        sore: 'Sore yang ceria! Satu pelajaran lagi? 🌇',
        malam: 'Malam yang tenang, yuk ulang kata-kata tadi 🌙',
      }[tm];
  }
  const has = (m, t) => m[4].split(' ').includes(t);
  const both = MQ.filter((m) => has(m, st) && has(m, tm)),
    one = MQ.filter((m) => has(m, st) && !has(m, tm)),
    tmo = MQ.filter((m) => has(m, tm) && !has(m, st));
  const list = [...both, ...one, ...tmo];
  const L = list.length ? list : MQ;
  const m = L[(Math.floor(Date.now() / 864e5) + MOT_OFF) % L.length];
  return { m: m, tm: tm, lead: lead };
}

// Membuat HTML kartu motivasi.
function mot() {
  const c = motCtx(),
    m = c.m;
  return `<div class="mot" id="mot"><div class="mh"><span class="pill">${KID() ? 'Semangat' : 'Motivasi Islami'} · ${TL[c.tm]}</span><button type="button" class="mn" onclick="motNext()" aria-label="Tampilkan motivasi lainnya">↻ Lainnya</button></div>
  <p class="lead">${c.lead}</p><div class="mar">${m[1]}</div><p class="mtr">“${m[2]}”</p><div class="msrc">${m[0] === 'q' ? '📖' : '🌿'} ${m[3]}</div></div>`;
}

// Mengganti ke kutipan berikutnya (tombol 'Lainnya').
function motNext() {
  MOT_OFF++;
  const e = $('mot');
  if (e) e.outerHTML = mot();
}
