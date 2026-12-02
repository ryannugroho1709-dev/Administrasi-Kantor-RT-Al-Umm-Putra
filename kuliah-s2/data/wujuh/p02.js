/* Al-Wujuh wan-Nazha'ir — Pertemuan 2: wujuh dari kitab Muqatil bin Sulaiman: al-khizyu, ba'u, ar-rahmah, al-furqan, falaula, lamma, husna, qanitun, imam, ummah, syiqaq, wajh, adz-dzikr */
Kuliah.pertemuan("wujuh", {
  no: 2, motif: "spektrum", motifOpt: { l1: "الرحمة", l2: "الذكر" }, tema: 5, durasi: 30,
  bab: { id: "Wujuh dari kitab Muqatil bin Sulaiman", ar: "من وجوه مقاتل بن سليمان" },
  judul: { id: "Wujuh Al-Khizyu, Ar-Rahmah, Al-Furqan, Lamma, Imam, Ummah, hingga Adz-Dzikr", ar: "وجوه الخزي، والرحمة، والفرقان، ولمّا، والإمام، والأمة، إلى الذكر" },
  ringkas: {
    id: "Mulai pertemuan ini, materi diambil dari kitab **Al-Wujuh wan-Nazha'ir karya Muqatil bin Sulaiman**. Dibahas tiga belas lafazh: **al-khizyu (4)**, **ba'u (4)**, **ar-rahmah (11)**, **al-furqan (3)**, **falaula (3)**, **lamma (6)**, **husna (2 diuraikan)**, **qanitun (2)**, **imam (5)**, **ummah (9)**, **syiqaq (3)**, **wajh/wijhah (5)**, dan **adz-dzikr (16)** — masing-masing dengan ayat contohnya.",
    ar: "من شرح كتاب الوجوه والنظائر لمقاتل بن سليمان: وجوه الخزي، وباءوا، والرحمة، والفرقان، وفلولا، ولمّا، وحسنًا، وقانتون، وإمام، وأمة، وشقاق، ووجه ووجهة، والذكر."
  },
  tujuan: [
    { id: "Menyebut wajah-wajah ar-rahmah dan adz-dzikr beserta ayat contohnya.", ar: "ذكر وجوه الرحمة والذكر بشواهدها." },
    { id: "Membedakan makna lafazh-lafazh huruf seperti lamma dan falaula sesuai konteks.", ar: "التفريق بين معاني لمّا وفلولا بحسب السياق." },
    { id: "Menjelaskan makna imam dan ummah di berbagai ayat.", ar: "بيان معاني الإمام والأمة في مواضعها." },
    { id: "Menentukan wajah kata dari sebuah ayat yang belum pernah dilihat sebelumnya.", ar: "تحديد وجه اللفظ في آية جديدة." }
  ],
  isi: [
    { t: "pembuka", id: "Pertemuan kedua beralih ke **syarah kitab Al-Wujuh wan-Nazha'ir karya Muqatil bin Sulaiman** *rahimahullah* — kitab paling awal yang sampai kepada kita dalam ilmu ini. Cara Muqatil sederhana: menyebut lafazh, jumlah wajahnya, lalu tiap wajah dengan satu ayat dan kalimat \"*ya'ni…*\" (maksudnya…). Perhatikan betapa banyak kata yang ternyata punya makna berbeda: *ar-rahmah* sebelas, *adz-dzikr* enam belas!", ar: "من شرح كتاب الوجوه والنظائر في القرآن العظيم لمقاتل بن سليمان رحمه الله." },
    { t: "peta", ikon: "prism", pusat: { id: "Pertemuan 2", ar: "المحاضرة الثانية" }, cabang: [
      { id: "Kata benda", ar: "أسماء", sub: [{ id: "Rahmah (11)", ar: "الرحمة" }, { id: "Dzikr (16)", ar: "الذكر" }, { id: "Ummah (9)", ar: "الأمة" }, { id: "Imam (5)", ar: "إمام" }] },
      { id: "Kata kerja", ar: "أفعال", sub: [{ id: "Ba'u (4)", ar: "باءوا" }, { id: "Khizyu (4)", ar: "الخزي" }] },
      { id: "Huruf", ar: "حروف", sub: [{ id: "Lamma (6)", ar: "لمّا" }, { id: "Falaula (3)", ar: "فلولا" }] },
      { id: "Lain-lain", ar: "أخرى", sub: [{ id: "Furqan, syiqaq, wajh", ar: "الفرقان، الشقاق، الوجه" }, { id: "Husna, qanitun", ar: "حسنًا، قانتون" }] }
    ] },

    { t: "judul", id: "1. Al-Khizyu (الخزي) — 4 Wajah", ar: "الخزي على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Dibunuh dan diusir (Quraizhah & Bani Nadhir)", ar: "القتل والجلاء" }, { ar: "فَمَا جَزَاءُ مَن يَفْعَلُ ذَٰلِكَ مِنكُمْ إِلَّا خِزْيٌ فِي الْحَيَاةِ الدُّنْيَا", id: "" }, { id: "Al-Baqarah 85", ar: "البقرة ٨٥" }],
      [{ id: "Azab", ar: "العذاب" }, { ar: "وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ", id: "" }, { id: "Ali 'Imran 194", ar: "آل عمران ١٩٤" }],
      [{ id: "Kehinaan (dzull, hawan)", ar: "الذل والهوان" }, { ar: "إِنَّكَ مَن تُدْخِلِ النَّارَ فَقَدْ أَخْزَيْتَهُ", id: "" }, { id: "Ali 'Imran 192", ar: "آل عمران ١٩٢" }],
      [{ id: "Dipermalukan (fadhihah)", ar: "الفضيحة" }, { ar: "فَاتَّقُوا اللَّهَ وَلَا تُخْزُونِ فِي ضَيْفِي", id: "" }, { id: "Hud 78", ar: "هود ٧٨" }]
    ] },

    { t: "judul", id: "2. Ba'u (باءوا) dan Turunannya — 4 Wajah", ar: "باءوا على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Layak mendapat (istaujabu)", ar: "استوجبوا" }, { ar: "وَبَاءُوا بِغَضَبٍ مِّنَ اللَّهِ", id: "" }, { id: "Ali 'Imran 112", ar: "آل عمران ١١٢" }],
      [{ id: "Singgah/menempati (yanzilu)", ar: "ينزل" }, { ar: "يَتَبَوَّأُ مِنْهَا حَيْثُ يَشَاءُ", id: "" }, { id: "Yusuf 56", ar: "يوسف ٥٦" }],
      [{ id: "Menempatkan (tuwaththin)", ar: "توطّن" }, { ar: "وَإِذْ غَدَوْتَ مِنْ أَهْلِكَ تُبَوِّئُ الْمُؤْمِنِينَ مَقَاعِدَ لِلْقِتَالِ", id: "" }, { id: "Ali 'Imran 121", ar: "آل عمران ١٢١" }],
      [{ id: "Kembali membawa (tarji'u)", ar: "ترجع" }, { ar: "إِنِّي أُرِيدُ أَن تَبُوءَ بِإِثْمِي وَإِثْمِكَ", id: "" }, { id: "Al-Ma'idah 29", ar: "المائدة ٢٩" }]
    ] },

    { t: "judul", id: "3. Ar-Rahmah (الرحمة) — 11 Wajah", ar: "الرحمة على أحد عشر وجهًا" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Agama Islam", ar: "دين الإسلام" }, { ar: "وَاللَّهُ يَخْتَصُّ بِرَحْمَتِهِ مَن يَشَاءُ", id: "" }, { id: "Al-Baqarah 105", ar: "البقرة ١٠٥" }],
      [{ id: "2. Surga", ar: "الجنة" }, { ar: "أُولَٰئِكَ يَرْجُونَ رَحْمَتَ اللَّهِ", id: "" }, { id: "Al-Baqarah 218", ar: "البقرة ٢١٨" }],
      [{ id: "3. Hujan", ar: "المطر" }, { ar: "فَانظُرْ إِلَىٰ آثَارِ رَحْمَتِ اللَّهِ", id: "" }, { id: "Ar-Rum 50", ar: "الروم ٥٠" }],
      [{ id: "4. Kenabian", ar: "النبوة" }, { ar: "أَمْ عِندَهُمْ خَزَائِنُ رَحْمَةِ رَبِّكَ", id: "" }, { id: "Shad 9", ar: "ص ٩" }],
      [{ id: "5. Nikmat", ar: "النعمة" }, { ar: "وَلَوْلَا فَضْلُ اللَّهِ عَلَيْكَ وَرَحْمَتُهُ", id: "" }, { id: "An-Nisa' 113", ar: "النساء ١١٣" }],
      [{ id: "6. Al-Qur'an", ar: "القرآن" }, { ar: "قُلْ بِفَضْلِ اللَّهِ وَبِرَحْمَتِهِ فَبِذَٰلِكَ فَلْيَفْرَحُوا", id: "" }, { id: "Yunus 58", ar: "يونس ٥٨" }],
      [{ id: "7. Rezeki", ar: "الرزق" }, { ar: "رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً", id: "" }, { id: "Al-Kahf 10", ar: "الكهف ١٠" }],
      [{ id: "8. Pertolongan/kemenangan", ar: "النصر" }, { ar: "إِنْ أَرَادَ بِكُمْ سُوءًا أَوْ أَرَادَ بِكُمْ رَحْمَةً", id: "" }, { id: "Al-Ahzab 17", ar: "الأحزاب ١٧" }],
      [{ id: "9. Keselamatan ('afiyah)", ar: "العافية" }, { ar: "أَوْ أَرَادَنِي بِرَحْمَةٍ", id: "" }, { id: "Az-Zumar 38", ar: "الزمر ٣٨" }],
      [{ id: "10. Kasih sayang (mawaddah)", ar: "المودة" }, { ar: "رُحَمَاءُ بَيْنَهُمْ", id: "" }, { id: "Al-Fath 29", ar: "الفتح ٢٩" }],
      [{ id: "11. Iman", ar: "الإيمان" }, { ar: "إِن كُنتُ عَلَىٰ بَيِّنَةٍ مِّن رَّبِّي وَآتَانِي مِنْهُ رَحْمَةً", id: "" }, { id: "Hud 63 (juga Hud 28)", ar: "هود ٦٣" }]
    ] },
    { t: "catatan", gaya: "tanbih", judul: { id: "Koreksi nomor ayat", ar: "تصويب" }, id: "Modul menulis {أُولَٰئِكَ يَرْجُونَ رَحْمَتَ اللَّهِ} di Al-Baqarah **128**; yang benar **Al-Baqarah 218**.", ar: "" },
    { t: "cek", q: { id: "{فَانظُرْ إِلَىٰ آثَارِ رَحْمَتِ اللَّهِ كَيْفَ يُحْيِي الْأَرْضَ} — rahmah di sini bermakna…", ar: "" }, o: [
      { id: "Hujan", ar: "" }, { id: "Surga", ar: "" }, { id: "Rezeki", ar: "" }, { id: "Nikmat", ar: "" }], j: 0,
      b: { id: "Ar-Rum 50: bekas hujan yang menghidupkan bumi.", ar: "" } },

    { t: "judul", id: "4. Al-Furqan (الفرقان) — 3 Wajah", ar: "الفرقان على ثلاثة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Al-Qur'an", ar: "القرآن" }, { ar: "تَبَارَكَ الَّذِي نَزَّلَ الْفُرْقَانَ عَلَىٰ عَبْدِهِ", id: "" }, { id: "Al-Furqan 1", ar: "الفرقان ١" }],
      [{ id: "Kemenangan (Badar)", ar: "النصر" }, { ar: "وَمَا أَنزَلْنَا عَلَىٰ عَبْدِنَا يَوْمَ الْفُرْقَانِ يَوْمَ الْتَقَى الْجَمْعَانِ", id: "" }, { id: "Al-Anfal 41", ar: "الأنفال ٤١" }],
      [{ id: "Jalan keluar dari syubhat", ar: "المخرج" }, { ar: "وَبَيِّنَاتٍ مِّنَ الْهُدَىٰ وَالْفُرْقَانِ", id: "" }, { id: "Al-Baqarah 185", ar: "البقرة ١٨٥" }]
    ] },

    { t: "judul", id: "5. Falaula (فلولا) — 3 Wajah", ar: "فلولا على ثلاثة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Maka tidak (falam)", ar: "فلم" }, { ar: "فَلَوْلَا كَانَتْ قَرْيَةٌ آمَنَتْ فَنَفَعَهَا إِيمَانُهَا", id: "" }, { id: "Yunus 98", ar: "يونس ٩٨" }],
      [{ id: "Mengapa tidak (fahalla)", ar: "فهلا" }, { ar: "فَلَوْلَا إِن كُنتُمْ غَيْرَ مَدِينِينَ", id: "" }, { id: "Al-Waqi'ah 86", ar: "الواقعة ٨٦" }],
      [{ id: "Seandainya tidak (falau ma)", ar: "فلو ما" }, { ar: "فَلَوْلَا فَضْلُ اللَّهِ عَلَيْكُمْ وَرَحْمَتُهُ لَكُنتُم مِّنَ الْخَاسِرِينَ", id: "" }, { id: "Al-Baqarah 64", ar: "البقرة ٦٤" }]
    ] },

    { t: "judul", id: "6. Lamma / Lima (لما) — 6 Wajah", ar: "لما على ستة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "\"Ma\" (lam-nya shilah)", ar: "ما، واللام صلة" }, { ar: "وَإِنَّ مِنَ الْحِجَارَةِ لَمَا يَتَفَجَّرُ مِنْهُ الْأَنْهَارُ", id: "" }, { id: "Al-Baqarah 74", ar: "البقرة ٧٤" }],
      [{ id: "\"Lam\" — belum (alif-nya shilah)", ar: "لم، والألف صلة" }, { ar: "وَلَمَّا يَعْلَمِ اللَّهُ الَّذِينَ جَاهَدُوا مِنكُمْ", id: "" }, { id: "Ali 'Imran 142", ar: "آل عمران ١٤٢" }],
      [{ id: "Ketika (hina)", ar: "حين" }, { ar: "لَمَّا آمَنُوا كَشَفْنَا عَنْهُمْ عَذَابَ الْخِزْيِ", id: "" }, { id: "Yunus 98", ar: "يونس ٩٨" }],
      [{ id: "Kecuali (illa; mim-nya shilah)", ar: "إلا" }, { ar: "وَإِن كُلٌّ لَّمَّا جَمِيعٌ لَّدَيْنَا مُحْضَرُونَ", id: "" }, { id: "Yasin 32", ar: "يس ٣٢" }],
      [{ id: "Dengan rakus (syadidan)", ar: "شديدًا" }, { ar: "وَتَأْكُلُونَ التُّرَاثَ أَكْلًا لَّمًّا", id: "" }, { id: "Al-Fajr 19", ar: "الفجر ١٩" }],
      [{ id: "Yang (alladzi)", ar: "الذي" }, { ar: "مُصَدِّقًا لِّمَا بَيْنَ يَدَيْهِ", id: "" }, { id: "Al-Baqarah 97", ar: "البقرة ٩٧" }]
    ] },
    { t: "catatan", gaya: "faidah", judul: { id: "Perhatikan tulisannya", ar: "تنبيه" }, id: "Huruf *lam-mim-alif* ini bisa dibaca **lamā**, **lammā**, atau **limā** dan berganti makna sesuai baca dan konteksnya. Muqatil menghimpunnya sebagai satu lafazh tulisan (nazhir), lalu memilah maknanya (wujuh). Modul menulis Ali 'Imran **148**; ayat {وَلَمَّا يَعْلَمِ اللَّهُ} ada di **Ali 'Imran 142**.", ar: "" },

    { t: "judul", id: "7. Husna (حُسنًا) dan Qanitun (قانتون)", ar: "حسنًا وقانتون" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "اللفظ والوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Husna = benar (tentang Nabi Muhammad ﷺ)", ar: "حسنًا: حقًّا" }, { ar: "وَقُولُوا لِلنَّاسِ حُسْنًا", id: "" }, { id: "Al-Baqarah 83", ar: "البقرة ٨٣" }],
      [{ id: "Hasanan = ikhlas mengharap pahala", ar: "حسنًا: محتسبًا" }, { ar: "مَّن ذَا الَّذِي يُقْرِضُ اللَّهَ قَرْضًا حَسَنًا", id: "" }, { id: "Al-Baqarah 245", ar: "البقرة ٢٤٥" }],
      [{ id: "Qanitun = mengakui penghambaan", ar: "قانتون: مقرّون بالعبودية" }, { ar: "بَل لَّهُ مَا فِي السَّمَاوَاتِ وَالْأَرْضِ كُلٌّ لَّهُ قَانِتُونَ", id: "" }, { id: "Al-Baqarah 116", ar: "البقرة ١١٦" }],
      [{ id: "Qanitin = taat", ar: "قانتين: مطيعين" }, { ar: "وَقُومُوا لِلَّهِ قَانِتِينَ", id: "" }, { id: "Al-Baqarah 238", ar: "البقرة ٢٣٨" }]
    ] },
    { t: "catatan", gaya: "tanbih", judul: { id: "Perlu dicek ke dosen", ar: "يحتاج إلى مراجعة" }, id: "Modul menyebut *husna* **tiga wajah**, tetapi yang diuraikan hanya **dua** (haqqan dan muhtasiban). Wajah ketiga belum tertulis di modul — tanyakan kepada dosen. Nomor ayat {وَقُولُوا لِلنَّاسِ حُسْنًا} tertulis 38; yang benar **Al-Baqarah 83**.", ar: "" },

    { t: "judul", id: "8. Imam (إمام) — 5 Wajah", ar: "إمام على خمسة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Pemimpin dalam kebaikan", ar: "قائد في الخير" }, { ar: "إِنِّي جَاعِلُكَ لِلنَّاسِ إِمَامًا", id: "" }, { id: "Al-Baqarah 124", ar: "البقرة ١٢٤" }],
      [{ id: "Kitab catatan amal", ar: "كتاب الأعمال" }, { ar: "يَوْمَ نَدْعُو كُلَّ أُنَاسٍ بِإِمَامِهِمْ", id: "" }, { id: "Al-Isra' 71", ar: "الإسراء ٧١" }],
      [{ id: "Lauh Mahfuzh", ar: "اللوح المحفوظ" }, { ar: "وَكُلَّ شَيْءٍ أَحْصَيْنَاهُ فِي إِمَامٍ مُّبِينٍ", id: "" }, { id: "Yasin 12", ar: "يس ١٢" }],
      [{ id: "Taurat", ar: "التوراة" }, { ar: "وَمِن قَبْلِهِ كِتَابُ مُوسَىٰ إِمَامًا وَرَحْمَةً", id: "" }, { id: "Hud 17", ar: "هود ١٧" }],
      [{ id: "Jalan yang jelas", ar: "الطريق الواضح" }, { ar: "وَإِنَّهُمَا لَبِإِمَامٍ مُّبِينٍ", id: "" }, { id: "Al-Hijr 79", ar: "الحجر ٧٩" }]
    ] },

    { t: "judul", id: "9. Ummah (أمة) — 9 Wajah", ar: "أمة على تسعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Sekelompok ('ushbah)", ar: "عُصبة" }, { ar: "وَمِن ذُرِّيَّتِنَا أُمَّةً مُّسْلِمَةً لَّكَ", id: "" }, { id: "Al-Baqarah 128", ar: "البقرة ١٢٨" }],
      [{ id: "2. Agama (millah)", ar: "ملة" }, { ar: "كَانَ النَّاسُ أُمَّةً وَاحِدَةً", id: "" }, { id: "Al-Baqarah 213", ar: "البقرة ٢١٣" }],
      [{ id: "3. Tahun-tahun (sinin)", ar: "سنين" }, { ar: "وَلَئِنْ أَخَّرْنَا عَنْهُمُ الْعَذَابَ إِلَىٰ أُمَّةٍ مَّعْدُودَةٍ", id: "" }, { id: "Hud 8", ar: "هود ٨" }],
      [{ id: "4. Kaum", ar: "قوم" }, { ar: "أَن تَكُونَ أُمَّةٌ هِيَ أَرْبَىٰ مِنْ أُمَّةٍ", id: "" }, { id: "An-Nahl 92", ar: "النحل ٩٢" }],
      [{ id: "5. Imam dalam kebaikan", ar: "إمامًا في الخير" }, { ar: "إِنَّ إِبْرَاهِيمَ كَانَ أُمَّةً", id: "" }, { id: "An-Nahl 120", ar: "النحل ١٢٠" }],
      [{ id: "6. Umat-umat terdahulu", ar: "الأمم الخالية" }, { ar: "وَلِكُلِّ أُمَّةٍ رَّسُولٌ", id: "" }, { id: "Yunus 47", ar: "يونس ٤٧" }],
      [{ id: "7. Umat Muhammad ﷺ yang muslim", ar: "المسلمون خاصة" }, { ar: "كُنتُمْ خَيْرَ أُمَّةٍ أُخْرِجَتْ لِلنَّاسِ", id: "" }, { id: "Ali 'Imran 110", ar: "آل عمران ١١٠" }],
      [{ id: "8. Umat Muhammad ﷺ yang kafir", ar: "الكفار خاصة" }, { ar: "كَذَٰلِكَ أَرْسَلْنَاكَ فِي أُمَّةٍ قَدْ خَلَتْ مِن قَبْلِهَا أُمَمٌ", id: "" }, { id: "Ar-Ra'd 30", ar: "الرعد ٣٠" }],
      [{ id: "9. Makhluk (khalq)", ar: "خلقًا" }, { ar: "وَلَا طَائِرٍ يَطِيرُ بِجَنَاحَيْهِ إِلَّا أُمَمٌ أَمْثَالُكُم", id: "" }, { id: "Al-An'am 38", ar: "الأنعام ٣٨" }]
    ] },
    { t: "catatan", gaya: "tanbih", judul: { id: "Koreksi", ar: "تصويب" }, id: "Modul menulis {وَمِن ذُرِّيَّتِنَا أُمَّةً} sebagai \"Al-Hijr 128\" — yang benar **Al-Baqarah 128**; dan {إِلَّا أُمَمٌ أَمْثَالُكُم} tertulis Al-An'am 132 — yang benar **Al-An'am 38**. Bandingkan dengan wajah *ummah* di Pertemuan 1 (versi Ibnul Jauzi): tiap penulis bisa berbeda jumlah wajahnya.", ar: "" },

    { t: "judul", id: "10. Syiqaq (شقاق) — 3 Wajah", ar: "شقاق على ثلاثة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Kesesatan yang jauh", ar: "ضلالًا" }, { ar: "وَإِنَّ الَّذِينَ اخْتَلَفُوا فِي الْكِتَابِ لَفِي شِقَاقٍ بَعِيدٍ", id: "" }, { id: "Al-Baqarah 176", ar: "البقرة ١٧٦" }],
      [{ id: "Permusuhan", ar: "عداوة" }, { ar: "ذَٰلِكَ بِأَنَّهُمْ شَاقُّوا اللَّهَ وَرَسُولَهُ", id: "" }, { id: "Al-Anfal 13", ar: "الأنفال ١٣" }],
      [{ id: "Perselisihan (khilaf)", ar: "خلافًا" }, { ar: "وَإِنْ خِفْتُمْ شِقَاقَ بَيْنِهِمَا", id: "" }, { id: "An-Nisa' 35", ar: "النساء ٣٥" }]
    ] },

    { t: "judul", id: "11. Wajh dan Wijhah (وجه، وجهة) — 5 Wajah", ar: "الوجه والوجهة على خمسة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Agama/kiblat (millah)", ar: "ملة" }, { ar: "وَلِكُلٍّ وِجْهَةٌ هُوَ مُوَلِّيهَا", id: "" }, { id: "Al-Baqarah 148", ar: "البقرة ١٤٨" }],
      [{ id: "Agama (ikhlas)", ar: "الدين" }, { ar: "وَمَنْ أَحْسَنُ دِينًا مِّمَّنْ أَسْلَمَ وَجْهَهُ لِلَّهِ", id: "" }, { id: "An-Nisa' 125", ar: "النساء ١٢٥" }],
      [{ id: "Allah 'Azza wa Jalla", ar: "الله عز وجل" }, { ar: "فَأَيْنَمَا تُوَلُّوا فَثَمَّ وَجْهُ اللَّهِ", id: "" }, { id: "Al-Baqarah 115", ar: "البقرة ١١٥" }],
      [{ id: "Wajah itu sendiri", ar: "الوجه بعينه" }, { ar: "يَوْمَ تَبْيَضُّ وُجُوهٌ وَتَسْوَدُّ وُجُوهٌ", id: "" }, { id: "Ali 'Imran 106", ar: "آل عمران ١٠٦" }],
      [{ id: "Awal (pagi hari)", ar: "أوّل" }, { ar: "آمِنُوا بِالَّذِي أُنزِلَ عَلَى الَّذِينَ آمَنُوا وَجْهَ النَّهَارِ", id: "" }, { id: "Ali 'Imran 72", ar: "آل عمران ٧٢" }]
    ] },
    { t: "catatan", gaya: "info", judul: { id: "Sikap Ahlus Sunnah", ar: "" }, id: "Penafsiran *wajhullah* dengan \"Allah\" di Al-Baqarah 115 adalah ucapan Muqatil dalam kitab ini; Ahlus Sunnah tetap menetapkan sifat wajah bagi Allah sesuai keagungan-Nya tanpa menyerupakan. Bila dosen memberi penjelasan khusus di sini, ikuti penjelasan beliau.", ar: "" },

    { t: "judul", id: "12. Adz-Dzikr (الذكر) — 16 Wajah", ar: "الذكر على ستة عشر وجهًا" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Taat dan beramal", ar: "الطاعة والعمل" }, { ar: "فَاذْكُرُونِي أَذْكُرْكُمْ", id: "" }, { id: "Al-Baqarah 152", ar: "البقرة ١٥٢" }],
      [{ id: "2. Dengan lisan", ar: "باللسان" }, { ar: "الَّذِينَ يَذْكُرُونَ اللَّهَ قِيَامًا وَقُعُودًا", id: "" }, { id: "Ali 'Imran 191", ar: "آل عمران ١٩١" }],
      [{ id: "3. Dengan hati", ar: "بالقلب" }, { ar: "أَوْ ظَلَمُوا أَنفُسَهُمْ ذَكَرُوا اللَّهَ", id: "" }, { id: "Ali 'Imran 135", ar: "آل عمران ١٣٥" }],
      [{ id: "4. Perkara/urusan", ar: "الأمر" }, { ar: "اذْكُرْنِي عِندَ رَبِّكَ", id: "" }, { id: "Yusuf 42", ar: "يوسف ٤٢" }],
      [{ id: "5. Menjaga/menghafal", ar: "الحفظ" }, { ar: "خُذُوا مَا آتَيْنَاكُم بِقُوَّةٍ وَاذْكُرُوا مَا فِيهِ", id: "" }, { id: "Al-Baqarah 63", ar: "البقرة ٦٣" }],
      [{ id: "6. Kemuliaan (syaraf)", ar: "الشرف" }, { ar: "لَقَدْ أَنزَلْنَا إِلَيْكُمْ كِتَابًا فِيهِ ذِكْرُكُمْ", id: "" }, { id: "Al-Anbiya' 10", ar: "الأنبياء ١٠" }],
      [{ id: "7. Nasihat (wa'zh)", ar: "الوعظ" }, { ar: "فَلَمَّا نَسُوا مَا ذُكِّرُوا بِهِ", id: "" }, { id: "Al-An'am 44", ar: "الأنعام ٤٤" }],
      [{ id: "8. Berita (khabar)", ar: "الخبر" }, { ar: "قُلْ سَأَتْلُو عَلَيْكُم مِّنْهُ ذِكْرًا", id: "" }, { id: "Al-Kahf 83", ar: "الكهف ٨٣" }],
      [{ id: "9. Wahyu", ar: "الوحي" }, { ar: "أَأُنزِلَ عَلَيْهِ الذِّكْرُ مِن بَيْنِنَا", id: "" }, { id: "Shad 8", ar: "ص ٨" }],
      [{ id: "10. Al-Qur'an", ar: "القرآن" }, { ar: "وَهَٰذَا ذِكْرٌ مُّبَارَكٌ أَنزَلْنَاهُ", id: "" }, { id: "Al-Anbiya' 50", ar: "الأنبياء ٥٠" }],
      [{ id: "11. Taurat (ahludz-dzikr = ahli Taurat)", ar: "التوراة" }, { ar: "فَاسْأَلُوا أَهْلَ الذِّكْرِ", id: "" }, { id: "Al-Anbiya' 7", ar: "الأنبياء ٧" }],
      [{ id: "12. Lauh Mahfuzh", ar: "اللوح المحفوظ" }, { ar: "وَلَقَدْ كَتَبْنَا فِي الزَّبُورِ مِن بَعْدِ الذِّكْرِ", id: "" }, { id: "Al-Anbiya' 105", ar: "الأنبياء ١٠٥" }],
      [{ id: "13. Penjelasan (bayan)", ar: "البيان" }, { ar: "أَوَعَجِبْتُمْ أَن جَاءَكُمْ ذِكْرٌ مِّن رَّبِّكُمْ", id: "" }, { id: "Al-A'raf 63", ar: "الأعراف ٦٣" }],
      [{ id: "14. Bahan renungan (tafakkur)", ar: "التفكر" }, { ar: "إِنْ هُوَ إِلَّا ذِكْرٌ لِّلْعَالَمِينَ", id: "" }, { id: "Shad 87", ar: "ص ٨٧" }],
      [{ id: "15. Shalat lima waktu", ar: "الصلوات الخمس" }, { ar: "فَإِذَا أَمِنتُمْ فَاذْكُرُوا اللَّهَ كَمَا عَلَّمَكُم", id: "" }, { id: "Al-Baqarah 239", ar: "البقرة ٢٣٩" }],
      [{ id: "16. Shalat 'Ashar", ar: "صلاة العصر" }, { ar: "إِنِّي أَحْبَبْتُ حُبَّ الْخَيْرِ عَن ذِكْرِ رَبِّي", id: "" }, { id: "Shad 32", ar: "ص ٣٢" }]
    ] },
    { t: "cek", q: { id: "{فَاسْأَلُوا أَهْلَ الذِّكْرِ} — menurut Muqatil, ahludz-dzikr adalah…", ar: "" }, o: [
      { id: "Ahli Taurat, seperti Ibnu Salam", ar: "" }, { id: "Para penghafal Al-Qur'an dari sahabat", ar: "" }, { id: "Orang-orang yang banyak berdzikir", ar: "" }, { id: "Para malaikat penjaga Lauh Mahfuzh", ar: "" }], j: 0,
      b: { id: "Dzikr di sini = Taurat (wajah ke-11).", ar: "" } },

    { t: "balik", judul: { id: "Uji hafalan: berapa wajahnya?", ar: "كم وجهًا؟" }, item: [
      { depan: { id: "Adz-Dzikr", ar: "الذكر" }, belakang: { id: "16 wajah", ar: "ستة عشر" } },
      { depan: { id: "Ar-Rahmah", ar: "الرحمة" }, belakang: { id: "11 wajah", ar: "أحد عشر" } },
      { depan: { id: "Ummah", ar: "أمة" }, belakang: { id: "9 wajah", ar: "تسعة" } },
      { depan: { id: "Lamma", ar: "لما" }, belakang: { id: "6 wajah", ar: "ستة" } },
      { depan: { id: "Imam / Wajh", ar: "إمام / وجه" }, belakang: { id: "Masing-masing 5", ar: "خمسة" } },
      { depan: { id: "Khizyu / Ba'u", ar: "الخزي / باءوا" }, belakang: { id: "Masing-masing 4", ar: "أربعة" } },
      { depan: { id: "Furqan / Falaula / Syiqaq", ar: "الفرقان / فلولا / شقاق" }, belakang: { id: "Masing-masing 3", ar: "ثلاثة" } },
      { depan: { id: "Qanitun", ar: "قانتون" }, belakang: { id: "2 wajah", ar: "وجهان" } }
    ] },
    { t: "ringkasan", item: [
      { id: "Sumber pertemuan ini: **kitab Muqatil bin Sulaiman**, kitab tertua yang sampai dalam ilmu wujuh.", ar: "" },
      { id: "**Rahmah** bisa berarti Islam, surga, hujan, kenabian, nikmat, Al-Qur'an, rezeki, kemenangan, 'afiyah, mawaddah, iman.", ar: "" },
      { id: "**Dzikr** punya 16 wajah — dari taat, lisan, hati, hingga shalat lima waktu dan shalat 'Ashar.", ar: "" },
      { id: "Lafazh huruf seperti **lamma** dan **falaula** juga punya wujuh — maknanya berubah sesuai baca dan konteks.", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "صلة", latin: "shilah", id: "Shilah (huruf tambahan)", def: { id: "Huruf yang tidak menambah makna pokok, hanya penguat susunan — misalnya lam dalam {لَمَا يَتَفَجَّرُ}.", ar: "" } },
    { ar: "الجلاء", latin: "al-jala'", id: "Jala'", def: { id: "Pengusiran dari negeri — seperti yang menimpa Bani Nadhir.", ar: "" } },
    { ar: "محتسبًا", latin: "muhtasiban", id: "Muhtasib", def: { id: "Beramal dengan ikhlas mengharap pahala dari Allah.", ar: "" } },
    { ar: "اللوح المحفوظ", latin: "al-lauh al-mahfuzh", id: "Lauh Mahfuzh", def: { id: "Kitab tempat Allah menuliskan takdir segala sesuatu.", ar: "" } },
    { ar: "العصبة", latin: "al-'ushbah", id: "'Ushbah", def: { id: "Sekelompok orang.", ar: "" } },
    { ar: "الشقاق", latin: "asy-syiqaq", id: "Syiqaq", def: { id: "Perpecahan: masing-masing berada di sisi (syiqq) yang berlainan.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "Kitab yang disyarah mulai pertemuan ini adalah karya…", ar: "" }, o: [
        { id: "Muqatil bin Sulaiman", ar: "" }, { id: "Ibnul Jauzi al-Baghdadi", ar: "" }, { id: "Al-Husain ad-Damighani", ar: "" }, { id: "Yahya bin Sallam", ar: "" }], j: 0,
        b: { id: "Al-Wujuh wan-Nazha'ir karya Muqatil.", ar: "" } },
      { q: { id: "{وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ} — al-khizyu di sini bermakna…", ar: "" }, o: [
        { id: "Azab akhirat", ar: "" }, { id: "Diusir", ar: "" }, { id: "Dipermalukan", ar: "" }, { id: "Dibunuh", ar: "" }], j: 0,
        b: { id: "Ali 'Imran 194: jangan Engkau azab kami.", ar: "" } },
      { q: { id: "{إِنِّي أُرِيدُ أَن تَبُوءَ بِإِثْمِي وَإِثْمِكَ} — tabu'a bermakna…", ar: "" }, o: [
        { id: "Engkau kembali membawa", ar: "" }, { id: "Engkau layak mendapatkannya", ar: "" }, { id: "Engkau menempati", ar: "" }, { id: "Engkau menempatkan", ar: "" }], j: 0,
        b: { id: "Al-Ma'idah 29: tarji'u.", ar: "" } },
      { q: { id: "{أَمْ عِندَهُمْ خَزَائِنُ رَحْمَةِ رَبِّكَ} — rahmah di sini…", ar: "" }, o: [
        { id: "Kenabian", ar: "" }, { id: "Hujan", ar: "" }, { id: "Rezeki", ar: "" }, { id: "Surga-Nya", ar: "" }], j: 0,
        b: { id: "Shad 9: kunci-kunci kenabian.", ar: "" } },
      { q: { id: "{رُحَمَاءُ بَيْنَهُمْ} ditafsirkan Muqatil dengan…", ar: "" }, o: [
        { id: "Saling mencintai", ar: "" }, { id: "Saling menolong", ar: "" }, { id: "Saling memaafkan", ar: "" }, { id: "Saling menasihati", ar: "" }], j: 0,
        b: { id: "Al-Fath 29: mutawaddin (mawaddah).", ar: "" } },
      { q: { id: "Yaumul Furqan dalam Al-Anfal 41 bermakna…", ar: "" }, o: [
        { id: "Hari kemenangan Badar", ar: "" }, { id: "Hari turunnya Al-Qur'an", ar: "" }, { id: "Hari kiamat yang memisahkan", ar: "" }, { id: "Hari Fathu Makkah", ar: "" }], j: 0,
        b: { id: "Furqan = nashr: Allah memisahkan hak dan batil dengan menolong Nabi-Nya.", ar: "" } },
      { q: { id: "{فَلَوْلَا إِن كُنتُمْ غَيْرَ مَدِينِينَ} — falaula bermakna…", ar: "" }, o: [
        { id: "Fahalla (mengapa tidak)", ar: "" }, { id: "Falam (maka tidak)", ar: "" }, { id: "Falau ma (seandainya tidak)", ar: "" }, { id: "Illa (kecuali)", ar: "" }], j: 0,
        b: { id: "Al-Waqi'ah 86.", ar: "" } },
      { q: { id: "{وَتَأْكُلُونَ التُّرَاثَ أَكْلًا لَّمًّا} — lamman bermakna…", ar: "" }, o: [
        { id: "Dengan rakus", ar: "" }, { id: "Ketika itu", ar: "" }, { id: "Kecuali harta", ar: "" }, { id: "Yang tersisa", ar: "" }], j: 0,
        b: { id: "Al-Fajr 19: akl syadid.", ar: "" } },
      { q: { id: "{وَإِن كُلٌّ لَّمَّا جَمِيعٌ لَّدَيْنَا مُحْضَرُونَ} — lamma bermakna…", ar: "" }, o: [
        { id: "Illa (kecuali)", ar: "" }, { id: "Hina (ketika)", ar: "" }, { id: "Lam (belum)", ar: "" }, { id: "Alladzi (yang)", ar: "" }], j: 0,
        b: { id: "Yasin 32: illa jami'un ladaina.", ar: "" } },
      { q: { id: "{يَوْمَ نَدْعُو كُلَّ أُنَاسٍ بِإِمَامِهِمْ} — imam di sini adalah…", ar: "" }, o: [
        { id: "Kitab catatan amal", ar: "" }, { id: "Nabi yang diutus kepada mereka", ar: "" }, { id: "Lauh Mahfuzh", ar: "" }, { id: "Pemimpin dunia", ar: "" }], j: 0,
        b: { id: "Al-Isra' 71.", ar: "" } },
      { q: { id: "{إِلَىٰ أُمَّةٍ مَّعْدُودَةٍ} (Hud 8) — ummah bermakna…", ar: "" }, o: [
        { id: "Tahun-tahun", ar: "" }, { id: "Kaum tertentu", ar: "" }, { id: "Agama", ar: "" }, { id: "Makhluk", ar: "" }], j: 0,
        b: { id: "Sinin ma'dudah.", ar: "" } },
      { q: { id: "Wajh dalam {وَجْهَ النَّهَارِ} (Ali 'Imran 72) bermakna…", ar: "" }, o: [
        { id: "Awal siang", ar: "" }, { id: "Wajah itu sendiri", ar: "" }, { id: "Agama", ar: "" }, { id: "Kiblat", ar: "" }], j: 0,
        b: { id: "Berimanlah di awal siang dan kafirlah di akhirnya.", ar: "" } },
      { q: { id: "Dzikr dalam {لَقَدْ أَنزَلْنَا إِلَيْكُمْ كِتَابًا فِيهِ ذِكْرُكُمْ} bermakna…", ar: "" }, o: [
        { id: "Kemuliaan kalian", ar: "" }, { id: "Nasihat untuk kalian", ar: "" }, { id: "Berita tentang kalian", ar: "" }, { id: "Hafalan kalian", ar: "" }], j: 0,
        b: { id: "Al-Anbiya' 10: syaraf.", ar: "" } },
      { q: { id: "Dzikr dalam Shad 32 {عَن ذِكْرِ رَبِّي} ditafsirkan dengan…", ar: "" }, o: [
        { id: "Shalat 'Ashar", ar: "" }, { id: "Shalat lima waktu", ar: "" }, { id: "Membaca Taurat", ar: "" }, { id: "Dzikir lisan", ar: "" }], j: 0,
        b: { id: "Wajah ke-16.", ar: "" } }
    ],
    bs: [
      { t: { id: "Rahmah dalam {رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً} (Al-Kahf 10) bermakna rezeki.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Ummah dalam {كُنتُمْ خَيْرَ أُمَّةٍ} mencakup orang kafir dari umat Muhammad ﷺ.", ar: "" }, j: false, b: { id: "Khusus kaum muslimin.", ar: "" } },
      { t: { id: "Syiqaq dalam {وَإِنْ خِفْتُمْ شِقَاقَ بَيْنِهِمَا} bermakna perselisihan suami-istri.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Qanitun dalam Al-Baqarah 116 bermakna orang-orang yang shalat malam.", ar: "" }, j: false, b: { id: "Mengakui penghambaan.", ar: "" } },
      { t: { id: "Furqan dalam Al-Baqarah 185 bermakna jalan keluar dari syubhat.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Dzikr dalam {وَاذْكُرُوا مَا فِيهِ} (Al-Baqarah 63) bermakna jagalah isinya.", ar: "" }, j: true, b: { id: "Al-hifzh.", ar: "" } }
    ],
    jodoh: [
      { a: { id: "{وَبَاءُوا بِغَضَبٍ}", ar: "" }, b: { id: "Layak mendapat", ar: "" } },
      { a: { id: "{وَلِكُلٍّ وِجْهَةٌ}", ar: "" }, b: { id: "Millah/kiblat", ar: "" } },
      { a: { id: "{إِمَامٍ مُّبِينٍ} (Yasin 12)", ar: "" }, b: { id: "Lauh Mahfuzh", ar: "" } },
      { a: { id: "{إِنَّ إِبْرَاهِيمَ كَانَ أُمَّةً}", ar: "" }, b: { id: "Imam dalam kebaikan", ar: "" } },
      { a: { id: "{ذَٰلِكَ بِأَنَّهُمْ شَاقُّوا اللَّهَ}", ar: "" }, b: { id: "Permusuhan", ar: "" } },
      { a: { id: "{لِّمَا بَيْنَ يَدَيْهِ}", ar: "" }, b: { id: "Yang (alladzi)", ar: "" } }
    ],
    urut: { t: { id: "Urutkan lafazh dari jumlah wajah terbanyak.", ar: "" }, item: [
      { id: "Adz-Dzikr (16)", ar: "" }, { id: "Ar-Rahmah (11)", ar: "" }, { id: "Ummah (9)", ar: "" }, { id: "Lamma (6)", ar: "" }, { id: "Imam (5)", ar: "" }, { id: "Furqan (3)", ar: "" } ] },
    pilah: { t: { id: "Pilah: wajah AR-RAHMAH atau wajah ADZ-DZIKR?", ar: "" }, kategori: [{ id: "Ar-Rahmah", ar: "" }, { id: "Adz-Dzikr", ar: "" }], item: [
      { t: { id: "Hujan", ar: "" }, k: 0 }, { t: { id: "Kenabian", ar: "" }, k: 0 }, { t: { id: "'Afiyah", ar: "" }, k: 0 }, { t: { id: "Mawaddah", ar: "" }, k: 0 },
      { t: { id: "Kemuliaan", ar: "" }, k: 1 }, { t: { id: "Wahyu", ar: "" }, k: 1 }, { t: { id: "Shalat 'Ashar", ar: "" }, k: 1 }, { t: { id: "Tafakkur", ar: "" }, k: 1 }
    ] },
    isian: [
      { t: { id: "Lafazh adz-dzikr menurut Muqatil memiliki ______ wajah.", ar: "" }, j: { id: "16", ar: "١٦" }, x: [{ id: "11", ar: "" }, { id: "9", ar: "" }, { id: "17", ar: "" }] },
      { t: { id: "Lafazh ar-rahmah memiliki ______ wajah.", ar: "" }, j: { id: "11", ar: "١١" }, x: [{ id: "16", ar: "" }, { id: "5", ar: "" }, { id: "9", ar: "" }] }
    ]
  }
});
