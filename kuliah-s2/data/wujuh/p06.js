/* Al-Wujuh wan-Nazha'ir — Pertemuan 6: al, an-najm, an-nusyuz, al-bathil, at-tawaffi, lam maksurah, khathi'in, matswa, al-kalam, illa, wazir, mu'jizin, ad-du'a */
Kuliah.pertemuan("wujuh", {
  no: 6, motif: "spektrum", motifOpt: { l1: "الكلام", l2: "الدعاء" }, tema: 5, durasi: 30,
  bab: { id: "Wujuh dari kitab Muqatil bin Sulaiman", ar: "من وجوه مقاتل بن سليمان" },
  judul: { id: "Wujuh Aal, An-Najm, An-Nusyuz, Al-Bathil, At-Tawaffi, Al-Kalam, hingga Ad-Du'a", ar: "وجوه آل، والنجم، والنشوز، والباطل، والتوفي، والكلام، إلى الدعاء" },
  ringkas: {
    id: "Pelajaran keenam dari kitab Muqatil: **aal (3)**, **an-najm (3)**, **an-nusyuz (4)**, **al-bathil (4)**, **at-tawaffi (3)**, **lam maksurah (3)**, **khathi'in (3)**, **matswa (3)**, **al-kalam (5)**, **illa (4)**, **wazir (3)**, **mu'jizin (2)**, dan **ad-du'a (6)**. Ada pelajaran akidah penting di sini: *tawaffi* untuk Nabi 'Isa berarti **diangkat ke langit dalam keadaan hidup**.",
    ar: "وجوه: آل، والنجم، والنشوز، والباطل، والتوفي، واللام المكسورة، وخاطئين، ومثوى، والكلام، وإلّا، ووازر، ومعجزين، والدعاء."
  },
  tujuan: [
    { id: "Menyebut tiga wajah at-tawaffi dan menjelaskan maknanya pada Nabi 'Isa 'alaihissalam.", ar: "ذكر وجوه التوفي وبيان معناه في حق عيسى عليه السلام." },
    { id: "Menyebut lima wajah al-kalam dan enam wajah ad-du'a beserta ayat contohnya.", ar: "ذكر وجوه الكلام والدعاء بشواهدها." },
    { id: "Membedakan khathi'in (berdosa) dari khatha' (tidak sengaja).", ar: "التفريق بين الخاطئين والخطأ." },
    { id: "Menjelaskan makna an-nusyuz dan al-bathil di berbagai ayat.", ar: "بيان معاني النشوز والباطل." }
  ],
  isi: [
    { t: "pembuka", id: "Muhadharah keenam dari kitab **Muqatil bin Sulaiman**. Tiga belas lafazh dibahas, sebagian menyentuh **akidah** (tawaffi 'Isa, kalam Allah kepada Musa, syirik sebagai kebatilan) dan sebagian **fiqih keluarga** (nusyuz istri dan suami).", ar: "من كتاب «الوجوه والنظائر في القرآن العظيم» لمقاتل ابن سليمان رحمة الله عليه." },
    { t: "peta", ikon: "prism", pusat: { id: "Pertemuan 6", ar: "المحاضرة السادسة" }, cabang: [
      { id: "Akidah", ar: "العقيدة", sub: [{ id: "Tawaffi (3)", ar: "التوفي" }, { id: "Kalam (5)", ar: "الكلام" }, { id: "Bathil (4)", ar: "الباطل" }] },
      { id: "Ibadah", ar: "العبادة", sub: [{ id: "Du'a (6)", ar: "الدعاء" }, { id: "Khathi'in (3)", ar: "خاطئين" }, { id: "Wazir (3)", ar: "وازر" }] },
      { id: "Keluarga", ar: "الأسرة", sub: [{ id: "Aal (3)", ar: "آل" }, { id: "Nusyuz (4)", ar: "النشوز" }] },
      { id: "Lainnya", ar: "أخرى", sub: [{ id: "Najm, matswa", ar: "النجم، مثوى" }, { id: "Lam, illa, mu'jizin", ar: "اللام، إلّا، معجزين" }] }
    ] },

    { t: "judul", id: "1. Aal (آل) & An-Najm (النجم) — Masing-masing 3 Wajah", ar: "آل والنجم" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Aal = kaumnya (Fir'aun = bangsa Qibthi)", ar: "قومه" }, { ar: "وَلَقَدْ جَاءَ آلَ فِرْعَوْنَ النُّذُرُ", id: "" }, { id: "Al-Qamar 41", ar: "القمر ٤١" }],
      [{ id: "Aal = keluarga di rumah (Luth dan dua putrinya)", ar: "أهل بيت الرجل" }, { ar: "إِلَّا آلَ لُوطٍ ۖ نَّجَّيْنَاهُم بِسَحَرٍ", id: "" }, { id: "Al-Qamar 34", ar: "القمر ٣٤" }],
      [{ id: "Aal = keturunan, walau jauh ke bawah", ar: "ذرية الرجل" }, { ar: "إِنَّ اللَّهَ اصْطَفَىٰ آدَمَ وَنُوحًا وَآلَ إِبْرَاهِيمَ وَآلَ عِمْرَانَ", id: "" }, { id: "Ali 'Imran 33", ar: "آل عمران ٣٣" }],
      [{ id: "Najm = bintang yang bercahaya", ar: "الكوكب" }, { ar: "النَّجْمُ الثَّاقِبُ", id: "" }, { id: "Ath-Thariq 3", ar: "الطارق ٣" }],
      [{ id: "Najm = bagian Al-Qur'an yang turun berangsur", ar: "نجوم القرآن" }, { ar: "وَالنَّجْمِ إِذَا هَوَىٰ", id: "" }, { id: "An-Najm 1", ar: "النجم ١" }],
      [{ id: "Najm = tumbuhan tanpa batang", ar: "النبات الذي لا ساق له" }, { ar: "وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ", id: "" }, { id: "Ar-Rahman 6", ar: "الرحمن ٦" }]
    ] },
    { t: "catatan", gaya: "tanbih", judul: { id: "Koreksi nomor ayat", ar: "تصويب" }, id: "Modul menulis {وَلَقَدْ جَاءَ آلَ فِرْعَوْنَ النُّذُرُ} di Al-Qamar **14**; yang benar **Al-Qamar 41**.", ar: "" },

    { t: "judul", id: "2. An-Nusyuz (النشوز) — 4 Wajah", ar: "النشوز على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Istri durhaka kepada suami", ar: "عصيان المرأة لزوجها" }, { ar: "وَاللَّاتِي تَخَافُونَ نُشُوزَهُنَّ فَعِظُوهُنَّ", id: "" }, { id: "An-Nisa' 34", ar: "النساء ٣٤" }],
      [{ id: "Suami mengutamakan istri lain atasnya", ar: "إيثار الرجل غيرها" }, { ar: "وَإِنِ امْرَأَةٌ خَافَتْ مِن بَعْلِهَا نُشُوزًا أَوْ إِعْرَاضًا", id: "" }, { id: "An-Nisa' 128", ar: "النساء ١٢٨" }],
      [{ id: "Bangkit berdiri dari majelis", ar: "الارتفاع والقيام" }, { ar: "وَإِذَا قِيلَ انشُزُوا فَانشُزُوا", id: "" }, { id: "Al-Mujadilah 11", ar: "المجادلة ١١" }],
      [{ id: "Menghidupkan (tulang)", ar: "الحياة" }, { ar: "وَانظُرْ إِلَى الْعِظَامِ كَيْفَ نُنشِزُهَا", id: "" }, { id: "Al-Baqarah 259", ar: "البقرة ٢٥٩" }]
    ] },
    { t: "p", id: "Pada An-Nisa' 128, solusinya {فَلَا جُنَاحَ عَلَيْهِمَا أَن يُصْلِحَا بَيْنَهُمَا} — keduanya boleh berdamai, antara lain **dengan harta** (istri merelakan sebagian haknya).", ar: "" },

    { t: "judul", id: "3. Al-Bathil (الباطل) — 4 Wajah", ar: "الباطل على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Dusta (al-mubthilun = pendusta azab)", ar: "الكذب" }, { ar: "وَخَسِرَ هُنَالِكَ الْمُبْطِلُونَ", id: "" }, { id: "Ghafir 78", ar: "غافر ٧٨" }],
      [{ id: "Menghapus pahala (ihbath)", ar: "الإحباط" }, { ar: "لَا تُبْطِلُوا صَدَقَاتِكُم بِالْمَنِّ وَالْأَذَىٰ", id: "" }, { id: "Al-Baqarah 264", ar: "البقرة ٢٦٤" }],
      [{ id: "Syirik, yang tidak punya akar", ar: "الشرك" }, { ar: "وَقُلْ جَاءَ الْحَقُّ وَزَهَقَ الْبَاطِلُ ۚ إِنَّ الْبَاطِلَ كَانَ زَهُوقًا", id: "" }, { id: "Al-Isra' 81", ar: "الإسراء ٨١" }],
      [{ id: "Kezaliman", ar: "الظلم" }, { ar: "وَلَا تَأْكُلُوا أَمْوَالَكُم بَيْنَكُم بِالْبَاطِلِ", id: "" }, { id: "Al-Baqarah 188", ar: "البقرة ١٨٨" }]
    ] },
    { t: "catatan", gaya: "hikmah", judul: { id: "Mengapa batil pasti lenyap?", ar: "" }, id: "Muqatil: *al-haqq* adalah tauhid, *al-bathil* adalah syirik. Syirik **pasti lenyap karena tidak punya akar di bumi dan tidak punya cabang di langit** — tidak ada dalil yang menopangnya.", ar: "الشرك كان زهوقًا لأن الشرك ليس له أصل في الأرض ولا فرع في السماء." },

    { t: "judul", id: "4. At-Tawaffi (التوفي) — 3 Wajah", ar: "التوفي على ثلاثة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Tidur — diambil kesadarannya, ruh tetap ada", ar: "قبض الذهن (النوم)" }, { ar: "وَهُوَ الَّذِي يَتَوَفَّاكُم بِاللَّيْلِ", id: "" }, { id: "Al-An'am 60", ar: "الأنعام ٦٠" }],
      [{ id: "Diangkat ke langit dalam keadaan hidup ('Isa)", ar: "القبض إلى السماء" }, { ar: "فَلَمَّا تَوَفَّيْتَنِي كُنتَ أَنتَ الرَّقِيبَ عَلَيْهِمْ", id: "" }, { id: "Al-Ma'idah 117", ar: "المائدة ١١٧" }],
      [{ id: "Dicabut ruhnya = mati", ar: "قبض الأرواح (الموت)" }, { ar: "أَوْ نَتَوَفَّيَنَّكَ فَإِلَيْنَا يُرْجَعُونَ", id: "" }, { id: "Ghafir 77", ar: "غافر ٧٧" }]
    ] },
    { t: "catatan", gaya: "faidah", judul: { id: "Akidah: Nabi 'Isa tidak wafat", ar: "" }, id: "Muqatil menjelaskan: *tawaffaitani* = **Engkau mengangkatku ke langit sedangkan aku masih hidup**. Buktinya, kaum Nasrani menyimpang *setelah 'Isa diangkat*, bukan setelah beliau wafat. Ini sejalan dengan {بَل رَّفَعَهُ اللَّهُ إِلَيْهِ} (An-Nisa' 158). Tidur juga disebut *wafat kecil*: akal dan kesadaran diambil, ruh dan kehidupan tetap ada — karena itu orang tidur bisa bermimpi.", ar: "قبض إلى السماء وهو حي؛ لأن النصارى تنصروا بعدما رفع عيسى وليس بعد موته." },

    { t: "judul", id: "5. Lam Maksurah, Khathi'in, Matswa — Masing-masing 3 Wajah", ar: "اللام المكسورة، وخاطئين، ومثوى" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Li- = kay (agar)", ar: "كي" }, { ar: "لِتُنذِرَ قَوْمًا مَّا أَتَاهُم مِّن نَّذِيرٍ مِّن قَبْلِكَ", id: "" }, { id: "As-Sajdah 3", ar: "السجدة ٣" }],
      [{ id: "Li- = an (bahwa)", ar: "أن" }, { ar: "وَمَا كَانَ اللَّهُ لِيُطْلِعَكُمْ عَلَى الْغَيْبِ", id: "" }, { id: "Ali 'Imran 179", ar: "آل عمران ١٧٩" }],
      [{ id: "Li- = li-alla (agar tidak) — menurut Muqatil", ar: "لئلا" }, { ar: "لِيَكْفُرُوا بِمَا آتَيْنَاهُمْ", id: "" }, { id: "An-Nahl 55", ar: "النحل ٥٥" }],
      [{ id: "Khathi'in = berdosa tanpa syirik", ar: "مذنبين من غير شرك" }, { ar: "اسْتَغْفِرْ لَنَا ذُنُوبَنَا إِنَّا كُنَّا خَاطِئِينَ", id: "" }, { id: "Yusuf 97", ar: "يوسف ٩٧" }],
      [{ id: "Khathi'in = berdosa dengan syirik", ar: "مذنبين من الشرك" }, { ar: "إِنَّ فِرْعَوْنَ وَهَامَانَ وَجُنُودَهُمَا كَانُوا خَاطِئِينَ", id: "" }, { id: "Al-Qashash 8", ar: "القصص ٨" }],
      [{ id: "Akhtha'na = tidak sengaja", ar: "الخطأ ما لم يتعمد" }, { ar: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا", id: "" }, { id: "Al-Baqarah 286", ar: "البقرة ٢٨٦" }],
      [{ id: "Matswa = tempat kembali (neraka)", ar: "مأوى" }, { ar: "وَاللَّهُ يَعْلَمُ مُتَقَلَّبَكُمْ وَمَثْوَاكُمْ", id: "" }, { id: "Muhammad 19", ar: "محمد ١٩" }],
      [{ id: "Matswa = kedudukan", ar: "منزلة" }, { ar: "أَكْرِمِي مَثْوَاهُ", id: "" }, { id: "Yusuf 21", ar: "يوسف ٢١" }],
      [{ id: "Tsawiyan = bermukim", ar: "الإقامة في مكان" }, { ar: "وَمَا كُنتَ ثَاوِيًا فِي أَهْلِ مَدْيَنَ", id: "" }, { id: "Al-Qashash 45", ar: "القصص ٤٥" }]
    ] },
    { t: "catatan", gaya: "info", judul: { id: "Catatan bahasa", ar: "" }, id: "Penafsiran *li-yakfuru* dengan \"agar tidak kafir\" adalah pendapat Muqatil dalam kitab ini. Banyak mufassir lain memahaminya sebagai *lam al-'aqibah* (akibatnya mereka kafir) atau ancaman. Bila dosen memberi penjelasan, ikuti beliau.", ar: "" },

    { t: "judul", id: "6. Al-Kalam (الكلام) — 5 Wajah", ar: "الكلام على خمسة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Allah berbicara langsung kepada Musa, tanpa perantara wahyu", ar: "كلام الله لموسى من غير وحي" }, { ar: "وَكَلَّمَ اللَّهُ مُوسَىٰ تَكْلِيمًا", id: "" }, { id: "An-Nisa' 164", ar: "النساء ١٦٤" }],
      [{ id: "Kalam Allah melalui wahyu: Al-Qur'an", ar: "القرآن" }, { ar: "فَأَجِرْهُ حَتَّىٰ يَسْمَعَ كَلَامَ اللَّهِ", id: "" }, { id: "At-Taubah 6", ar: "التوبة ٦" }],
      [{ id: "Kalimat Allah = ilmu dan keajaiban-Nya", ar: "علم الله وعجائبه" }, { ar: "قُل لَّوْ كَانَ الْبَحْرُ مِدَادًا لِّكَلِمَاتِ رَبِّي", id: "" }, { id: "Al-Kahf 109", ar: "الكهف ١٠٩" }],
      [{ id: "Ucapan makhluk saat sakaratul maut (tak didengar manusia)", ar: "كلام المخلوقين عند الموت" }, { ar: "رَبِّ ارْجِعُونِ ۝ لَعَلِّي أَعْمَلُ صَالِحًا … كَلَّا ۚ إِنَّهَا كَلِمَةٌ هُوَ قَائِلُهَا", id: "" }, { id: "Al-Mu'minun 99–100", ar: "المؤمنون ٩٩–١٠٠" }],
      [{ id: "Ucapan iman terakhir orang kafir saat melihat azab", ar: "آخر الكلام بالإيمان عند المعاينة" }, { ar: "فَلَمَّا رَأَوْا بَأْسَنَا قَالُوا آمَنَّا بِاللَّهِ وَحْدَهُ", id: "" }, { id: "Ghafir 84", ar: "غافر ٨٤" }]
    ] },
    { t: "catatan", gaya: "hikmah", judul: { id: "Taubat sebelum terlambat", ar: "" }, id: "Wajah ke-4 dan ke-5 mengingatkan: orang kafir ketika maut datang dan melihat amal buruknya, **ingin kembali ke dunia** — tetapi dijawab {كَلَّا}. Fir'aun pun berkata {آمَنتُ} saat tenggelam (Yunus 90), namun imannya tidak bermanfaat karena sudah melihat malaikat maut. **Seandainya ia beriman sebelumnya, tentu bermanfaat.**", ar: "فلم ينفعه إيمانه عند معاينته ملك الموت، ولو كان آمن قبل أن يدركه الموت لنفعه." },

    { t: "judul", id: "7. Illa (إلّا) — 4 Wajah", ar: "إلّا على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Pengecualian (istitsna')", ar: "الاستثناء" }, { ar: "الْأَخِلَّاءُ يَوْمَئِذٍ بَعْضُهُمْ لِبَعْضٍ عَدُوٌّ إِلَّا الْمُتَّقِينَ", id: "" }, { id: "Az-Zukhruf 67", ar: "الزخرف ٦٧" }],
      [{ id: "Kalimat baru, bukan pengecualian (musta'naf)", ar: "مستأنف للكلام" }, { ar: "قُل لَّا أَمْلِكُ لِنَفْسِي نَفْعًا وَلَا ضَرًّا إِلَّا مَا شَاءَ اللَّهُ", id: "" }, { id: "Al-A'raf 188", ar: "الأعراف ١٨٨" }],
      [{ id: "Kabar tentang sesuatu", ar: "خبر يُخبر به" }, { ar: "وَمَا نُنَزِّلُهُ إِلَّا بِقَدَرٍ مَّعْلُومٍ", id: "" }, { id: "Al-Hijr 21", ar: "الحجر ٢١" }],
      [{ id: "Selain (ghair)", ar: "غير" }, { ar: "لَوْ كَانَ فِيهِمَا آلِهَةٌ إِلَّا اللَّهُ لَفَسَدَتَا", id: "" }, { id: "Al-Anbiya' 22", ar: "الأنبياء ٢٢" }]
    ] },

    { t: "judul", id: "8. Wazir (وازر) & Mu'jizin (معجزين)", ar: "وازر ومعجزين" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Wazirah = yang memikul", ar: "حامل" }, { ar: "وَلَا تَزِرُ وَازِرَةٌ وِزْرَ أُخْرَىٰ", id: "" }, { id: "Az-Zumar 7", ar: "الزمر ٧" }],
      [{ id: "Azara = menolong ('aun)", ar: "عونًا" }, { ar: "فَآزَرَهُ فَاسْتَغْلَظَ", id: "" }, { id: "Al-Fath 29", ar: "الفتح ٢٩" }],
      [{ id: "Wizr = dosa (itsm)", ar: "إثمًا" }, { ar: "لِيَحْمِلُوا أَوْزَارَهُمْ كَامِلَةً يَوْمَ الْقِيَامَةِ", id: "" }, { id: "An-Nahl 25", ar: "النحل ٢٥" }],
      [{ id: "Mu'jizin = dapat lolos/mendahului (Allah)", ar: "سابقين" }, { ar: "وَمَا أَنتُم بِمُعْجِزِينَ فِي الْأَرْضِ", id: "" }, { id: "Al-'Ankabut 22; Asy-Syura 31", ar: "العنكبوت ٢٢؛ الشورى ٣١" }],
      [{ id: "Mu'ajizin = berusaha menggagalkan (Al-Qur'an)", ar: "مبطلين" }, { ar: "وَالَّذِينَ سَعَوْا فِي آيَاتِنَا مُعَاجِزِينَ", id: "" }, { id: "Al-Hajj 51", ar: "الحج ٥١" }]
    ] },
    { t: "catatan", gaya: "faidah", judul: { id: "Dosa orang yang menyesatkan", ar: "" }, id: "An-Nahl 25: mereka memikul dosa mereka **dengan sempurna**, {وَمِنْ أَوْزَارِ الَّذِينَ يُضِلُّونَهُم بِغَيْرِ عِلْمٍ} — ditambah sebagian dosa orang yang mereka sesatkan. Pelajaran bagi siapa pun yang berbicara tentang agama tanpa ilmu.", ar: "" },

    { t: "judul", id: "9. Ad-Du'a (الدعاء) — 6 Wajah", ar: "الدعاء على ستة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Ucapan (qaul)", ar: "القول" }, { ar: "فَمَا كَانَ دَعْوَاهُمْ إِذْ جَاءَهُم بَأْسُنَا إِلَّا أَن قَالُوا إِنَّا كُنَّا ظَالِمِينَ", id: "" }, { id: "Al-A'raf 5", ar: "الأعراف ٥" }],
      [{ id: "2. Ibadah", ar: "العبادة" }, { ar: "قُلْ أَنَدْعُو مِن دُونِ اللَّهِ مَا لَا يَنفَعُنَا وَلَا يَضُرُّنَا", id: "" }, { id: "Al-An'am 71", ar: "الأنعام ٧١" }],
      [{ id: "3. Menyeru (nida')", ar: "نداء" }, { ar: "فَدَعَا رَبَّهُ أَنِّي مَغْلُوبٌ فَانتَصِرْ", id: "" }, { id: "Al-Qamar 10", ar: "القمر ١٠" }],
      [{ id: "4. Minta tolong (istighatsah)", ar: "الاستغاثة" }, { ar: "وَادْعُوا شُهَدَاءَكُم مِّن دُونِ اللَّهِ", id: "" }, { id: "Al-Baqarah 23", ar: "البقرة ٢٣" }],
      [{ id: "5. Bertanya (su'al)", ar: "السؤال" }, { ar: "قَالُوا ادْعُ لَنَا رَبَّكَ يُبَيِّن لَّنَا مَا هِيَ", id: "" }, { id: "Al-Baqarah 68 & 70", ar: "البقرة ٦٨، ٧٠" }],
      [{ id: "6. Memohon sesuatu yang dihajatkan", ar: "سؤال في طلبه" }, { ar: "ادْعُونِي أَسْتَجِبْ لَكُمْ", id: "" }, { id: "Ghafir 60", ar: "غافر ٦٠" }]
    ] },
    { t: "cek", q: { id: "{قُلْ أَنَدْعُو مِن دُونِ اللَّهِ مَا لَا يَنفَعُنَا} — nad'u bermakna…", ar: "" }, o: [
      { id: "Apakah kami menyembah", ar: "" }, { id: "Apakah kami memanggil", ar: "" }, { id: "Apakah kami meminta tolong", ar: "" }, { id: "Apakah kami bertanya", ar: "" }], j: 0,
      b: { id: "Al-An'am 71: a-na'budu — du'a = ibadah.", ar: "" } },

    { t: "balik", judul: { id: "Uji hafalan", ar: "اختبر حفظك" }, item: [
      { depan: { id: "Ad-Du'a", ar: "الدعاء" }, belakang: { id: "6 wajah", ar: "ستة" } },
      { depan: { id: "Al-Kalam", ar: "الكلام" }, belakang: { id: "5 wajah", ar: "خمسة" } },
      { depan: { id: "Nusyuz / Bathil / Illa", ar: "النشوز / الباطل / إلّا" }, belakang: { id: "Masing-masing 4", ar: "أربعة" } },
      { depan: { id: "Aal / Najm / Tawaffi / Lam / Khathi'in / Matswa / Wazir", ar: "ثلاثة أوجه" }, belakang: { id: "Masing-masing 3", ar: "ثلاثة" } },
      { depan: { id: "Mu'jizin", ar: "معجزين" }, belakang: { id: "2 wajah", ar: "وجهان" } }
    ] },
    { t: "ringkasan", item: [
      { id: "**Tawaffi** (3): tidur, diangkat ke langit hidup-hidup ('Isa), dan mati.", ar: "" },
      { id: "**Kalam** (5): kalam langsung kepada Musa, Al-Qur'an, ilmu Allah, ucapan saat sakaratul maut, iman terlambat saat azab.", ar: "" },
      { id: "**Du'a** (6): ucapan, ibadah, seruan, minta tolong, bertanya, memohon.", ar: "" },
      { id: "**Khathi'in** = berdosa (dengan atau tanpa syirik), berbeda dengan **akhtha'na** = tidak sengaja.", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "النشوز", latin: "an-nusyuz", id: "Nusyuz", def: { id: "Asalnya \"tanah yang meninggi\"; dipakai untuk pembangkangan dalam rumah tangga.", ar: "" } },
    { ar: "الإحباط", latin: "al-ihbath", id: "Ihbath", def: { id: "Terhapusnya pahala amal karena sebab tertentu, seperti mengungkit-ungkit sedekah.", ar: "" } },
    { ar: "التوفي", latin: "at-tawaffi", id: "Tawaffi", def: { id: "Mengambil secara sempurna — bisa tidur, diangkat, atau mati.", ar: "" } },
    { ar: "مستأنف", latin: "musta'naf", id: "Musta'naf", def: { id: "Kalimat baru yang terputus dari sebelumnya.", ar: "" } },
    { ar: "الوزر", latin: "al-wizr", id: "Wizr", def: { id: "Beban; dipakai untuk dosa.", ar: "" } },
    { ar: "الاستغاثة", latin: "al-istighatsah", id: "Istighatsah", def: { id: "Meminta pertolongan dalam keadaan sulit.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "{إِلَّا آلَ لُوطٍ نَّجَّيْنَاهُم بِسَحَرٍ} — aal di sini adalah…", ar: "" }, o: [
        { id: "Luth dan dua putrinya", ar: "" }, { id: "Seluruh kaum Luth", ar: "" }, { id: "Keturunan Luth", ar: "" }, { id: "Pengikut Ibrahim", ar: "" }], j: 0,
        b: { id: "Ahlu bait ar-rajul.", ar: "" } },
      { q: { id: "{وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ} — najm di sini adalah…", ar: "" }, o: [
        { id: "Tumbuhan tanpa batang", ar: "" }, { id: "Bintang di langit", ar: "" }, { id: "Ayat Al-Qur'an", ar: "" }, { id: "Bintang yang jatuh", ar: "" }], j: 0,
        b: { id: "Ar-Rahman 6.", ar: "" } },
      { q: { id: "{وَانظُرْ إِلَى الْعِظَامِ كَيْفَ نُنشِزُهَا} — nunsyizuha bermakna…", ar: "" }, o: [
        { id: "Kami hidupkan", ar: "" }, { id: "Kami tinggikan", ar: "" }, { id: "Kami kumpulkan", ar: "" }, { id: "Kami bungkus", ar: "" }], j: 0,
        b: { id: "Al-Baqarah 259: nuhyiha.", ar: "" } },
      { q: { id: "{لَا تُبْطِلُوا صَدَقَاتِكُم} — ibthal bermakna…", ar: "" }, o: [
        { id: "Menghapus pahala", ar: "" }, { id: "Berdusta", ar: "" }, { id: "Menzalimi", ar: "" }, { id: "Syirik", ar: "" }], j: 0,
        b: { id: "Al-Baqarah 264: ihbath.", ar: "" } },
      { q: { id: "Al-bathil dalam {وَلَا تَأْكُلُوا أَمْوَالَكُم بَيْنَكُم بِالْبَاطِلِ} bermakna…", ar: "" }, o: [
        { id: "Kezaliman", ar: "" }, { id: "Kesyirikan", ar: "" }, { id: "Kebohongan", ar: "" }, { id: "Penghapusan", ar: "" }], j: 0,
        b: { id: "Al-Baqarah 188.", ar: "" } },
      { q: { id: "{وَهُوَ الَّذِي يَتَوَفَّاكُم بِاللَّيْلِ} — tawaffi di sini…", ar: "" }, o: [
        { id: "Tidur", ar: "" }, { id: "Mati", ar: "" }, { id: "Diangkat", ar: "" }, { id: "Dihisab", ar: "" }], j: 0,
        b: { id: "Al-An'am 60.", ar: "" } },
      { q: { id: "Dalil Muqatil bahwa {فَلَمَّا تَوَفَّيْتَنِي} bukan kematian 'Isa adalah…", ar: "" }, o: [
        { id: "Nasrani menyimpang setelah 'Isa diangkat", ar: "" }, { id: "'Isa akan turun di akhir zaman nanti", ar: "" }, { id: "Lafazh tawaffi selalu berarti tidur", ar: "" }, { id: "Ayat ini turun sebelum hijrah Nabi", ar: "" }], j: 0,
        b: { id: "Kaum Nasrani menyimpang setelah 'Isa diangkat, bukan setelah wafatnya.", ar: "" } },
      { q: { id: "{رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا} — akhtha'na bermakna…", ar: "" }, o: [
        { id: "Tidak sengaja", ar: "" }, { id: "Berbuat syirik", ar: "" }, { id: "Dosa besar", ar: "" }, { id: "Lupa shalat", ar: "" }], j: 0,
        b: { id: "Ma lam yata'ammad.", ar: "" } },
      { q: { id: "{أَكْرِمِي مَثْوَاهُ} — matswa bermakna…", ar: "" }, o: [
        { id: "Kedudukannya", ar: "" }, { id: "Tempat tidurnya", ar: "" }, { id: "Makanannya", ar: "" }, { id: "Tempat kembalinya", ar: "" }], j: 0,
        b: { id: "Yusuf 21: ahsini manzilatahu.", ar: "" } },
      { q: { id: "{قُل لَّوْ كَانَ الْبَحْرُ مِدَادًا لِّكَلِمَاتِ رَبِّي} — kalimat bermakna…", ar: "" }, o: [
        { id: "Ilmu dan keajaiban Allah", ar: "" }, { id: "Ayat-ayat Al-Qur'an saja", ar: "" }, { id: "Wahyu kepada para nabi", ar: "" }, { id: "Kalam Allah kepada Musa", ar: "" }], j: 0,
        b: { id: "Al-Kahf 109.", ar: "" } },
      { q: { id: "Illa dalam {لَوْ كَانَ فِيهِمَا آلِهَةٌ إِلَّا اللَّهُ} bermakna…", ar: "" }, o: [
        { id: "Selain", ar: "" }, { id: "Kecuali", ar: "" }, { id: "Kalimat baru", ar: "" }, { id: "Kabar", ar: "" }], j: 0,
        b: { id: "Al-Anbiya' 22: ghair.", ar: "" } },
      { q: { id: "{فَدَعَا رَبَّهُ أَنِّي مَغْلُوبٌ فَانتَصِرْ} (Nuh) — da'a bermakna…", ar: "" }, o: [
        { id: "Menyeru", ar: "" }, { id: "Menyembah", ar: "" }, { id: "Bertanya", ar: "" }, { id: "Berkata", ar: "" }], j: 0,
        b: { id: "Al-Qamar 10: nada.", ar: "" } }
    ],
    bs: [
      { t: { id: "Nusyuz dalam Al-Mujadilah 11 bermakna bangkit dari majelis.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Khathi'in dalam ucapan saudara-saudara Yusuf bermakna berdosa dengan syirik.", ar: "" }, j: false, b: { id: "Berdosa tanpa syirik.", ar: "" } },
      { t: { id: "Wazir dalam {فَآزَرَهُ} bermakna menolong.", ar: "" }, j: true, b: { id: "Al-Fath 29.", ar: "" } },
      { t: { id: "Iman Fir'aun saat tenggelam bermanfaat baginya.", ar: "" }, j: false, b: { id: "Tidak, karena sudah melihat malaikat maut.", ar: "" } },
      { t: { id: "Du'a dalam {ادْعُونِي أَسْتَجِبْ لَكُمْ} bermakna memohon.", ar: "" }, j: true, b: { id: "Salūnī.", ar: "" } },
      { t: { id: "Najm dalam {وَالنَّجْمِ إِذَا هَوَىٰ} menurut Muqatil adalah ayat Al-Qur'an yang turun berangsur.", ar: "" }, j: true, b: { id: "", ar: "" } }
    ],
    jodoh: [
      { a: { id: "{النَّجْمُ الثَّاقِبُ}", ar: "" }, b: { id: "Bintang bercahaya", ar: "" } },
      { a: { id: "{وَخَسِرَ هُنَالِكَ الْمُبْطِلُونَ}", ar: "" }, b: { id: "Para pendusta", ar: "" } },
      { a: { id: "{وَمَا كُنتَ ثَاوِيًا}", ar: "" }, b: { id: "Bermukim", ar: "" } },
      { a: { id: "{وَكَلَّمَ اللَّهُ مُوسَىٰ تَكْلِيمًا}", ar: "" }, b: { id: "Kalam tanpa perantara", ar: "" } },
      { a: { id: "{وَمَا أَنتُم بِمُعْجِزِينَ}", ar: "" }, b: { id: "Tidak bisa lolos", ar: "" } },
      { a: { id: "{وَادْعُوا شُهَدَاءَكُم}", ar: "" }, b: { id: "Minta tolong", ar: "" } }
    ],
    urut: { t: { id: "Urutkan lafazh dari jumlah wajah terbanyak.", ar: "" }, item: [
      { id: "Ad-Du'a (6)", ar: "" }, { id: "Al-Kalam (5)", ar: "" }, { id: "An-Nusyuz (4)", ar: "" }, { id: "At-Tawaffi (3)", ar: "" }, { id: "Mu'jizin (2)", ar: "" } ] },
    pilah: { t: { id: "Pilah: wajah AT-TAWAFFI atau wajah AN-NUSYUZ?", ar: "" }, kategori: [{ id: "At-Tawaffi", ar: "" }, { id: "An-Nusyuz", ar: "" }], item: [
      { t: { id: "Tidur", ar: "" }, k: 0 }, { t: { id: "Diangkat ke langit", ar: "" }, k: 0 }, { t: { id: "Mati", ar: "" }, k: 0 },
      { t: { id: "Bangkit berdiri", ar: "" }, k: 1 }, { t: { id: "Menghidupkan tulang", ar: "" }, k: 1 }, { t: { id: "Istri durhaka", ar: "" }, k: 1 }
    ] },
    isian: [
      { t: { id: "Lafazh ad-du'a memiliki ______ wajah.", ar: "" }, j: { id: "6", ar: "٦" }, x: [{ id: "5", ar: "" }, { id: "4", ar: "" }, { id: "3", ar: "" }] },
      { t: { id: "Menurut Muqatil, al-bathil dalam Al-Isra' 81 adalah ______.", ar: "" }, j: { id: "syirik", ar: "الشرك" }, x: [{ id: "dusta", ar: "" }, { id: "sihir", ar: "" }, { id: "zalim", ar: "" }] }
    ]
  }
});
