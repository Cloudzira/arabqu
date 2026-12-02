/**
 * DATA MOTIVASI ISLAMI
 * Kumpulan ayat Al-Qur'an dan hadits pendek sebagai bahan motivasi.
 *
 * Cara menambah kutipan: tambahkan satu baris baru di dalam daftar MQ dengan format
 *   [jenis, 'teks Arab', 'terjemah', 'sumber', 'tag1 tag2 ...']
 *
 *   jenis : 'q' untuk ayat Al-Qur'an, 'h' untuk hadits
 *   tag   : kapan kutipan ini cocok ditampilkan, boleh lebih dari satu
 *           keadaan : start back hard win streak lvl kata
 *           khusus  : ramadan jumat
 *           waktu   : subuh pagi siang sore malam
 * Pastikan teks Arab, terjemah, dan sumber sudah diperiksa kebenarannya.
 */

/* ===== MOTIVASI ISLAMI =====
   Pesan singkat (ayat Al-Qur’an & hadits) yang menyesuaikan waktu, level, dan keadaan belajar.
   Format: [jenis, teks Arab, terjemah, sumber, "tag tag ..."]
   Tag keadaan: start back hard win streak lvl kata | khusus: ramadan jumat | waktu: subuh pagi siang sore malam
   Tambah kutipan baru cukup dengan menambah satu baris di daftar MQ. */
const MQ = [
  [
    'q',
    'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',
    'Bacalah dengan (menyebut) nama Tuhanmu yang menciptakan.',
    'QS. Al-‘Alaq: 1',
    'start pagi kata',
  ],
  [
    'q',
    'وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِنْ مُدَّكِرٍ',
    'Dan sungguh, telah Kami mudahkan Al-Qur’an untuk peringatan, maka adakah orang yang mau mengambil pelajaran?',
    'QS. Al-Qamar: 17',
    'start hard kata',
  ],
  [
    'q',
    'وَقُلْ رَبِّ زِدْنِي عِلْمًا',
    'Dan katakanlah: ‘Ya Tuhanku, tambahkanlah ilmu kepadaku.’',
    'QS. Thaha: 114',
    'streak lvl kata pagi',
  ],
  [
    'q',
    'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    'Maka sesungguhnya bersama kesulitan ada kemudahan. Sesungguhnya bersama kesulitan ada kemudahan.',
    'QS. Al-Insyirah: 5–6',
    'hard back',
  ],
  [
    'q',
    'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.',
    'QS. Al-Baqarah: 286',
    'hard lvl',
  ],
  [
    'q',
    'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
    'QS. Ar-Ra‘d: 28',
    'malam sore',
  ],
  [
    'q',
    'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',
    'Dan orang-orang yang bersungguh-sungguh (mencari keridaan) Kami, benar-benar akan Kami tunjukkan kepada mereka jalan-jalan Kami.',
    'QS. Al-‘Ankabut: 69',
    'streak lvl back',
  ],
  [
    'q',
    'لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    'Sungguh, jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu.',
    'QS. Ibrahim: 7',
    'win sore',
  ],
  [
    'q',
    'هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ',
    'Apakah sama orang-orang yang mengetahui dengan orang-orang yang tidak mengetahui?',
    'QS. Az-Zumar: 9',
    'pagi siang kata',
  ],
  [
    'q',
    'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنْكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ',
    'Allah akan mengangkat derajat orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat.',
    'QS. Al-Mujadilah: 11',
    'win lvl',
  ],
  [
    'q',
    'إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا',
    'Sungguh, bacaan (Al-Qur’an) saat fajar itu disaksikan (oleh malaikat).',
    'QS. Al-Isra’: 78',
    'subuh',
  ],
  [
    'q',
    'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
    'Dan bacalah Al-Qur’an itu dengan perlahan-lahan.',
    'QS. Al-Muzzammil: 4',
    'malam subuh kata',
  ],
  [
    'q',
    'شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ',
    'Bulan Ramadan adalah (bulan) yang di dalamnya diturunkan Al-Qur’an.',
    'QS. Al-Baqarah: 185',
    'ramadan',
  ],
  [
    'q',
    'وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنْتُمُ الْأَعْلَوْنَ إِنْ كُنْتُمْ مُؤْمِنِينَ',
    'Janganlah kamu (merasa) lemah dan janganlah (pula) bersedih hati, padahal kamulah orang-orang yang paling tinggi (derajatnya), jika kamu orang-orang beriman.',
    'QS. Ali ‘Imran: 139',
    'back hard',
  ],
  [
    'q',
    'فَاذْكُرُونِي أَذْكُرْكُمْ',
    'Maka ingatlah kepada-Ku, Aku pun akan ingat kepadamu.',
    'QS. Al-Baqarah: 152',
    'malam sore',
  ],
  [
    'q',
    'وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    'Dan barang siapa bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)nya.',
    'QS. Ath-Thalaq: 3',
    'start hard siang',
  ],
  [
    'q',
    'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَى',
    'Dan sungguh, kelak Tuhanmu pasti memberikan karunia-Nya kepadamu sehingga engkau menjadi puas.',
    'QS. Ad-Duha: 5',
    'sore hard',
  ],
  [
    'q',
    'وَالْعَصْرِ إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
    'Demi masa. Sungguh, manusia berada dalam kerugian, kecuali orang-orang yang beriman dan mengerjakan kebajikan serta saling menasihati untuk kebenaran dan saling menasihati untuk kesabaran.',
    'QS. Al-‘Ashr: 1–3',
    'sore siang',
  ],
  [
    'h',
    'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    'Sebaik-baik kalian adalah orang yang belajar Al-Qur’an dan mengajarkannya.',
    'HR. Bukhari',
    'start streak win siang kata',
  ],
  [
    'h',
    'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    'Barang siapa menempuh jalan untuk mencari ilmu, Allah mudahkan baginya jalan menuju surga.',
    'HR. Muslim',
    'start lvl pagi siang',
  ],
  [
    'h',
    'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    'Amalan yang paling dicintai Allah adalah yang paling terus-menerus (dikerjakan), meskipun sedikit.',
    'HR. Bukhari & Muslim',
    'streak back pagi malam',
  ],
  [
    'h',
    'وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ',
    'Orang yang membaca Al-Qur’an dengan terbata-bata dan merasa berat, baginya dua pahala.',
    'HR. Bukhari & Muslim',
    'hard lvl back',
  ],
  [
    'h',
    'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا',
    'Barang siapa membaca satu huruf dari Kitab Allah, baginya satu kebaikan, dan satu kebaikan dibalas sepuluh kali lipatnya.',
    'HR. Tirmidzi',
    'kata start pagi siang',
  ],
  [
    'h',
    'اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ',
    'Bacalah Al-Qur’an, karena ia akan datang pada hari kiamat sebagai pemberi syafaat bagi pembacanya.',
    'HR. Muslim',
    'jumat malam ramadan',
  ],
  [
    'h',
    'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ',
    'Sesungguhnya setiap amal tergantung pada niatnya.',
    'HR. Bukhari & Muslim',
    'start subuh',
  ],
  [
    'h',
    'اللَّهُمَّ بَارِكْ لِأُمَّتِي فِي بُكُورِهَا',
    'Ya Allah, berkahilah umatku pada waktu paginya.',
    'HR. Abu Dawud & Tirmidzi',
    'subuh pagi',
  ],
  [
    'h',
    'خَيْرُ يَوْمٍ طَلَعَتْ عَلَيْهِ الشَّمْسُ يَوْمُ الْجُمُعَةِ',
    'Sebaik-baik hari yang matahari terbit padanya adalah hari Jumat.',
    'HR. Muslim',
    'jumat',
  ],
  [
    'h',
    'احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجَزْ',
    'Bersemangatlah atas hal yang bermanfaat bagimu, mohonlah pertolongan Allah, dan jangan merasa lemah.',
    'HR. Muslim',
    'back start siang',
  ],
  ['h', 'إِنَّ الدِّينَ يُسْرٌ', 'Sesungguhnya agama (Islam) itu mudah.', 'HR. Bukhari', 'hard malam sore'],
  [
    'h',
    'مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ',
    'Barang siapa menunjukkan kepada kebaikan, baginya pahala seperti pahala orang yang mengerjakannya.',
    'HR. Muslim',
    'win',
  ],
];
