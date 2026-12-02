/**
 * SERTIFIKAT
 * Menggambar sertifikat level sebagai gambar PNG memakai elemen <canvas>.
 * Semua ukuran memakai koordinat piksel pada kanvas 1600 x 1130.
 */

// Membuat & menampilkan sertifikat level ke-i.
// Langkah: (1) muat font, (2) gambar latar & bingkai, (3) gambar teks, (4) segel & nomor,
// (5) ubah kanvas jadi gambar PNG yang bisa diunduh.
async function cert(i) {
  if (!S.name) {
    msg('Isi namamu dulu di menu Profil');
    profil();
    return;
  }
  const l = LV[i];
  if (doneIn(l) !== l.n) return;
  const SF = '"Playfair Display",Georgia,"Times New Roman",serif',
    CG = '"Cormorant Garamond",Georgia,"Times New Roman",serif',
    SC = '"Great Vibes","Playfair Display",Georgia,serif',
    AR = '"Amiri Quran",Amiri,"Scheherazade New",serif';
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('80px "Amiri Quran"', 'شهادة بسم الله'),
        document.fonts.load('700 40px "Playfair Display"'),
        document.fonts.load('600 30px "Cormorant Garamond"'),
        document.fonts.load('italic 600 30px "Cormorant Garamond"'),
        document.fonts.load('100px "Great Vibes"', S.name),
      ]),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  } catch (e) {}
  const Wd = 1600,
    Ht = 1130,
    cx = Wd / 2,
    c = document.createElement('canvas');
  c.width = Wd;
  c.height = Ht;
  const x = c.getContext('2d');
  const INK = '#1f1650',
    PUR = '#4b3a9e',
    MUT = '#6d6890',
    DG = '#9a7420',
    DEEP = '#2a1e66';
  const gold = (x0, y0, x1, y1) => {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    [
      [0, '#8c6a1f'],
      [0.22, '#d9b04a'],
      [0.45, '#fff0b0'],
      [0.62, '#d4a63c'],
      [0.85, '#a47a22'],
      [1, '#7a5a16'],
    ].forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  };
  const star = (px, py, r, rot) => {
    x.beginPath();
    for (let j = 0; j < 16; j++) {
      const a = rot + (j * Math.PI) / 8,
        rr = j % 2 ? r * 0.62 : r;
      x[j ? 'lineTo' : 'moveTo'](px + Math.cos(a) * rr, py + Math.sin(a) * rr);
    }
    x.closePath();
  };
  const ls = (v) => {
    if ('letterSpacing' in x) x.letterSpacing = v + 'px';
  };
  const fit = (t, wt, sz, maxW, fam) => {
    do {
      x.font = `${wt} ${sz}px ${fam}`;
      sz -= 2;
    } while (x.measureText(t).width > maxW && sz > 16);
  };
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  /* latar: bingkai indigo + kertas gading */
  let g = x.createLinearGradient(0, 0, Wd, Ht);
  g.addColorStop(0, '#2a1e66');
  g.addColorStop(1, '#150f3a');
  x.fillStyle = g;
  x.fillRect(0, 0, Wd, Ht);
  x.strokeStyle = gold(0, 0, Wd, Ht);
  x.lineWidth = 3;
  x.strokeRect(16, 16, Wd - 32, Ht - 32);
  const P = 40;
  g = x.createRadialGradient(cx, Ht / 2, 120, cx, Ht / 2, Wd * 0.62);
  g.addColorStop(0, '#fffdf6');
  g.addColorStop(1, '#f2e9d2');
  x.fillStyle = g;
  x.fillRect(P, P, Wd - 2 * P, Ht - 2 * P);
  /* pola geometris Islami (khatam) yang sangat halus */
  x.save();
  x.beginPath();
  x.rect(P, P, Wd - 2 * P, Ht - 2 * P);
  x.clip();
  x.strokeStyle = 'rgba(176,138,48,.13)';
  x.lineWidth = 1.6;
  for (let gx = P; gx < Wd; gx += 110)
    for (let gy = P; gy < Ht; gy += 110) {
      star(gx, gy, 36, 0);
      x.stroke();
      x.beginPath();
      x.arc(gx + 55, gy + 55, 9, 0, 7);
      x.stroke();
    }
  x.restore();
  /* bingkai emas berlapis */
  x.strokeStyle = gold(0, 0, Wd, Ht);
  x.lineWidth = 7;
  x.strokeRect(P + 14, P + 14, Wd - 2 * P - 28, Ht - 2 * P - 28);
  x.lineWidth = 2;
  x.strokeRect(P + 30, P + 30, Wd - 2 * P - 60, Ht - 2 * P - 60);
  x.strokeStyle = DEEP;
  x.lineWidth = 1.5;
  x.strokeRect(P + 38, P + 38, Wd - 2 * P - 76, Ht - 2 * P - 76);
  /* ornamen sudut */
  [
    [P + 22, P + 22],
    [Wd - P - 22, P + 22],
    [Wd - P - 22, Ht - P - 22],
    [P + 22, Ht - P - 22],
  ].forEach((q) => {
    x.fillStyle = '#fbf5e4';
    x.beginPath();
    x.arc(q[0], q[1], 50, 0, 7);
    x.fill();
    x.strokeStyle = gold(q[0] - 50, q[1] - 50, q[0] + 50, q[1] + 50);
    x.lineWidth = 4;
    x.beginPath();
    x.arc(q[0], q[1], 50, 0, 7);
    x.stroke();
    x.lineWidth = 1.5;
    x.beginPath();
    x.arc(q[0], q[1], 43, 0, 7);
    x.stroke();
    x.fillStyle = gold(q[0] - 36, q[1] - 36, q[0] + 36, q[1] + 36);
    star(q[0], q[1], 36, 0);
    x.fill();
    x.fillStyle = DEEP;
    star(q[0], q[1], 22, Math.PI / 8);
    x.fill();
    x.fillStyle = gold(q[0] - 9, q[1] - 9, q[0] + 9, q[1] + 9);
    x.beginPath();
    x.arc(q[0], q[1], 8, 0, 7);
    x.fill();
  });
  /* nomor sertifikat */
  let hs = 0;
  for (const ch of S.name + '|' + i + '|' + (S.lc[i] || ''))
    hs = (hs * 31 + ch.charCodeAt(0)) >>> 0;
  const no =
    'No. AQ-' +
    String(i + 1).padStart(2, '0') +
    '-' +
    (S.lc[i] || day(new Date())).replace(/-/g, '') +
    '-' +
    hs.toString(36).toUpperCase().padStart(4, '0').slice(0, 4);
  /* kepala: nomor sertifikat, judul Arab, judul Latin */
  x.fillStyle = DG;
  x.font = `700 28px ${SF}`;
  ls(6);
  x.fillText(no, cx + 3, 160);
  ls(0);
  x.fillStyle = INK;
  x.font = `400 112px ${AR}`;
  x.fillText('شهادة تقدير', cx, 290);
  x.fillStyle = DG;
  x.font = `700 36px ${SF}`;
  ls(14);
  x.fillText('SERTIFIKAT PENCAPAIAN', cx + 7, 355);
  ls(0);
  x.strokeStyle = gold(cx - 280, 0, cx + 280, 0);
  x.lineWidth = 2.5;
  [
    [cx - 290, cx - 34],
    [cx + 34, cx + 290],
  ].forEach((a) => {
    x.beginPath();
    x.moveTo(a[0], 392);
    x.lineTo(a[1], 392);
    x.stroke();
  });
  x.fillStyle = gold(cx - 14, 378, cx + 14, 406);
  star(cx, 392, 15, Math.PI / 8);
  x.fill();
  /* penerima */
  x.fillStyle = MUT;
  x.font = `italic 600 34px ${CG}`;
  x.fillText('Dengan bangga diberikan kepada', cx, 452);
  x.fillStyle = INK;
  fit(S.name, '400', 150, Wd - 440, SC);
  x.fillText(S.name, cx, 575);
  g = x.createLinearGradient(330, 0, Wd - 330, 0);
  g.addColorStop(0, 'rgba(201,154,46,0)');
  g.addColorStop(0.2, '#c99a2e');
  g.addColorStop(0.5, '#f0d27a');
  g.addColorStop(0.8, '#c99a2e');
  g.addColorStop(1, 'rgba(201,154,46,0)');
  x.strokeStyle = g;
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(330, 606);
  x.lineTo(Wd - 330, 606);
  x.stroke();
  x.fillStyle = MUT;
  x.font = `600 34px ${CG}`;
  x.fillText('yang telah menamatkan seluruh pelajaran pada', cx, 664);
  x.fillStyle = PUR;
  const lt = `Level ${i + 1}: ${NM[i]}`;
  fit(lt, '800', 68, Wd - 360, SF);
  x.fillText(lt, cx, 748);
  let cnt = 0;
  for (let r = l.s; r < l.e; r++) cnt += W[r][2];
  const pct = ((cnt / TOT) * 100).toFixed(1).replace('.', ',');
  const t2 = `dan mengenal ${(l.e - l.s).toLocaleString('id-ID')} kata Al-Qur’an (peringkat ${l.s + 1} sampai ${l.e}) yang mencakup ${pct}% teks Al-Qur’an.`;
  x.fillStyle = INK;
  fit(t2, '600', 33, Wd - 340, CG);
  x.fillText(t2, cx, 798);
  /* kiri: tanggal terbit */
  const dt = new Date((S.lc[i] || day(new Date())) + 'T12:00:00'),
    lx = 335;
  x.strokeStyle = gold(lx - 150, 0, lx + 150, 0);
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(lx - 150, 900);
  x.lineTo(lx + 150, 900);
  x.stroke();
  x.fillStyle = DG;
  x.font = `700 18px ${SF}`;
  ls(6);
  x.fillText('DITERBITKAN', lx + 3, 935);
  ls(0);
  x.fillStyle = INK;
  fit(
    dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    '600',
    34,
    330,
    CG,
  );
  x.fillText(
    dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    lx,
    975,
  );
  x.fillStyle = MUT;
  fit(hijri(dt), 'italic 600', 28, 330, CG);
  x.fillText(hijri(dt), lx, 1011);
  /* kanan: tanda tangan merek */
  const rx = Wd - 335;
  x.fillStyle = PUR;
  x.font = `400 72px ${SC}`;
  x.fillText('ArabQu', rx, 955);
  x.strokeStyle = gold(rx - 150, 0, rx + 150, 0);
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(rx - 150, 972);
  x.lineTo(rx + 150, 972);
  x.stroke();
  x.fillStyle = DG;
  x.font = `700 18px ${SF}`;
  ls(6);
  x.fillText('KURNIAPEDIA', rx + 3, 1002);
  ls(0);
  x.fillStyle = MUT;
  x.font = `italic 600 24px ${CG}`;
  x.fillText('kurniapedia.my.id', rx, 1032);
  /* segel emas di tengah bawah */
  const sx = cx,
    sy = 926;
  x.fillStyle = gold(sx - 100, sy - 100, sx + 100, sy + 100);
  x.beginPath();
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2,
      r = k % 2 ? 90 : 99;
    x[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  x.closePath();
  x.fill();
  x.fillStyle = DEEP;
  x.beginPath();
  x.arc(sx, sy, 80, 0, 7);
  x.fill();
  x.strokeStyle = '#f3d98a';
  x.lineWidth = 2.5;
  x.beginPath();
  x.arc(sx, sy, 72, 0, 7);
  x.stroke();
  const lsz = 70;
  try {
    x.save();
    x.translate(sx - lsz / 2, sy - 60);
    x.scale(lsz / 684, lsz / 684);
    x.translate(-169, -136);
    const lg = x.createLinearGradient(0, 154, 0, 799);
    lg.addColorStop(0, '#fff0b0');
    lg.addColorStop(1, '#d4a63c');
    x.fillStyle = lg;
    x.fill(new Path2D(LOGO_D), 'evenodd');
    x.restore();
  } catch (e) {}
  x.fillStyle = '#f3d98a';
  x.font = `700 15px ${SF}`;
  ls(3);
  x.fillText('LEVEL ' + (i + 1), sx + 1.5, sy + 40);
  ls(0);
  const url = c.toDataURL('image/png'),
    fn = ('Sertifikat-ArabQu-Level-' + (i + 1) + '-' + S.name).replace(/[^\w\-]+/g, '_') + '.png';
  const o = document.createElement('div');
  o.className = 'ov';
  o.innerHTML = `<img alt="Sertifikat ArabQu Level ${i + 1}" src="${url}"><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><a class="btn" href="${url}" download="${fn}">Unduh gambar</a><button class="btn ghost" style="background:#fff" onclick="this.closest('.ov').remove()">Tutup</button></div>`;
  document.body.appendChild(o);
  confetti();
}
