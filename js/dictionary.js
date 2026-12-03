/**
 * LAYAR KAMUS
 * Pencarian kata Arab atau artinya.
 */

// Satu baris hasil kamus untuk kata ke-r.
const row = (r) =>
  `<div class="row"><div class="ar mid">${A(r)}</div><div class="mean">${W[r][1]}<br><small>muncul ${W[r][2]} kali, peringkat ke-${r + 1}</small></div>${spk(r)}</div>`;

// Mencari kata (Arab atau arti) dan menampilkan hasilnya. Edisi gratis hanya mencari di Level 1.
function res(v) {
  v = v.trim().toLowerCase();
  const sv = strip(v);
  const lim = PRO ? W.length : LV[0].e,
    idx = !v
      ? range(0, 30)
      : range(0, lim)
          .filter((r) => W[r][1].toLowerCase().includes(v) || strip(W[r][0]).includes(sv))
          .slice(0, 60);
  $('rs').innerHTML =
    (v
      ? `<p class="mut">${idx.length >= 60 ? '60 hasil pertama' : idx.length + ' hasil'}</p>`
      : '<p class="mut">Kata teramai di Al-Qur’an. Ketik di kolom cari untuk mencari kata Arab atau artinya.</p>') +
    idx.map(row).join('') +
    mini();
  hydrate();
}

// Layar Kamus.
function kamus() {
  show(
    `<label class="srch full">${ic('search')}<input id="q" placeholder="Cari kata Arab atau arti…" oninput="res(this.value)" aria-label="Cari kata" autocomplete="off"></label><div id="rs"></div>`,
    'Kamus',
    'kamus',
  );
  res('');
}
