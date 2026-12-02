/**
 * KALENDER HIJRIYAH
 * Menghitung tanggal Hijriyah dari tanggal Masehi.
 * Cara utama memakai Intl (kalender Umm al-Qura bawaan browser);
 * jika tidak tersedia dipakai hitungan tabular sebagai cadangan.
 */

// Nama 12 bulan Hijriyah.
const HM = [
  'Muharam',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jumadilawal',
  'Jumadilakhir',
  'Rajab',
  'Syakban',
  'Ramadan',
  'Syawal',
  'Zulkaidah',
  'Zulhijah',
];

// Hitungan tanggal Hijriyah cara tabular (cadangan jika Intl tidak tersedia).
function hijriTab(d) {
  /* hitungan tabular (cadangan jika browser tidak punya kalender Islam) */
  const y = d.getFullYear(),
    m = d.getMonth() + 1,
    dd = d.getDate(),
    a = Math.floor((14 - m) / 12),
    yy = y + 4800 - a,
    mm = m + 12 * a - 3;
  const jd =
    dd +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  return l - Math.floor((709 * hm) / 24) + ' ' + HM[hm - 1] + ' ' + (30 * n + j - 30) + ' H';
}

// Tanggal Hijriyah dari Intl (Umm al-Qura). Nama bulan memakai daftar HM agar konsisten.
function hijriIntl(d) {
  /* angka hari/bulan/tahun dari Intl (Umm al-Qura), nama bulan dari daftar sendiri: aman dari nama Gregorian di HP */
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    if (!/islamic/.test(f.resolvedOptions().calendar)) return null;
    const o = {};
    f.formatToParts(d).forEach((x) => (o[x.type] = x.value));
    const dd = +o.day,
      m = +o.month,
      y = +o.year;
    if (dd >= 1 && dd <= 30 && m >= 1 && m <= 12 && y > 1400 && y < 1700)
      return dd + ' ' + HM[m - 1] + ' ' + y + ' H';
  } catch (e) {}
  return null;
}

// Teks tanggal Hijriyah, contoh '22 Jumadilakhir 1448 H'. Sudah memperhitungkan koreksi S.ho.
function hijri(d) {
  d = new Date((d || new Date()).getTime() + (S.ho || 0) * 864e5);
  return hijriIntl(d) || hijriTab(d);
}

// Menggeser koreksi tanggal Hijriyah sebanyak v hari (batas -2 sampai +2).
function hoSet(v) {
  S.ho = Math.max(-2, Math.min(2, (S.ho || 0) + v));
  save();
  greet();
  profil();
}

// Nomor bulan Hijriyah saat ini (9 = Ramadan).
function hijriM() {
  return HM.indexOf(hijri().split(' ')[1]) + 1;
} /* nomor bulan hijriyah (9 = Ramadan) */
