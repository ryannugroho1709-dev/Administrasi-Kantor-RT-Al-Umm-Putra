/* Al-Wujuh wan-Nazha'ir — Pertemuan 7: u'budu, shirath, awau, jihad, mustadh'afin, awwal, qalil, qadha, yasir, dhalal, ayah, yaum, akhirah, nur */
Kuliah.pertemuan("wujuh", {
  no: 7, motif: "spektrum", motifOpt: { l1: "قضى", l2: "النور" }, tema: 5, durasi: 30,
  bab: { id: "Wujuh dari kitab Muqatil bin Sulaiman", ar: "من وجوه مقاتل بن سليمان" },
  judul: { id: "Wujuh U'budu, Ash-Shirath, Al-Jihad, Awwal, Qalil, Qadha, Dhalal, Al-Akhirah, hingga An-Nur", ar: "وجوه اعبدوا، والصراط، والجهاد، وأول، وقليل، وقضى، والضلال، والآخرة، والنور" },
  ringkas: {
    id: "Pelajaran ketujuh dari kitab Muqatil: **u'budu (3)**, **ash-shirath (2)**, **awau (2)**, **al-jihad (3)**, **al-mustadh'afin (3)**, **awwal (4)**, **qalil (6)**, **qadha (10)**, **yasir (3)**, **dhalal (8)**, **ayah (2)**, **yaum (4)**, **al-akhirah (5)**, dan **an-nur (10)**. Dua lafazh terbesar — *qadha* dan *an-nur* — masing-masing punya sepuluh wajah.",
    ar: "وجوه: اعبدوا، والصراط، وآووا، والجهاد، والمستضعفين، وأول، وقليل، وقضى، ويسير، وضلال، وآية، ويوم، والآخرة، والنور."
  },
  tujuan: [
    { id: "Menyebut sepuluh wajah qadha dan sepuluh wajah an-nur beserta ayat contohnya.", ar: "ذكر وجوه قضى والنور بشواهدها." },
    { id: "Menjelaskan delapan wajah adh-dhalal dan membedakan dhalal yang kufur dari yang bukan kufur.", ar: "بيان وجوه الضلال والتفريق بين ما هو كفر وما ليس بكفر." },
    { id: "Menyebut wajah-wajah al-jihad, al-mustadh'afin, dan awwal.", ar: "ذكر وجوه الجهاد والمستضعفين وأول." },
    { id: "Menjelaskan makna al-yaum dan al-akhirah dalam berbagai ayat.", ar: "بيان معاني اليوم والآخرة." }
  ],
  isi: [
    { t: "pembuka", id: "Muhadharah ketujuh dari kitab **Muqatil bin Sulaiman**. Empat belas lafazh dibahas. Perhatikan bahwa satu lafazh yang sama — misalnya *dhalal* — bisa bermakna **kufur**, tetapi bisa juga hanya **lupa** atau **tidak tahu**. Karena itu jangan tergesa-gesa memvonis kafir hanya karena lafazhnya.", ar: "من كتاب «الوجوه والنظائر في القرآن العظيم» لمقاتل ابن سليمان رحمة الله عليه." },
    { t: "peta", ikon: "prism", pusat: { id: "Pertemuan 7", ar: "المحاضرة السابعة" }, cabang: [
      { id: "Ibadah & jalan", ar: "العبادة والطريق", sub: [{ id: "U'budu (3)", ar: "اعبدوا" }, { id: "Shirath (2)", ar: "الصراط" }, { id: "Jihad (3)", ar: "الجهاد" }] },
      { id: "Orang & jumlah", ar: "الناس والعدد", sub: [{ id: "Mustadh'afin (3)", ar: "المستضعفين" }, { id: "Awwal (4)", ar: "أول" }, { id: "Qalil (6)", ar: "قليل" }] },
      { id: "10 wajah", ar: "عشرة أوجه", sub: [{ id: "Qadha (10)", ar: "قضى" }, { id: "An-Nur (10)", ar: "النور" }] },
      { id: "Lainnya", ar: "أخرى", sub: [{ id: "Dhalal (8)", ar: "الضلال" }, { id: "Yaum (4), Akhirah (5)", ar: "اليوم، الآخرة" }, { id: "Awau, yasir, ayah", ar: "آووا، يسير، آية" }] }
    ] },

    { t: "judul", id: "1. U'budu (اعبدوا), Ash-Shirath (الصراط), Awau (آووا)", ar: "اعبدوا والصراط وآووا" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "U'budu = tauhidkanlah", ar: "وحّدوا" }, { ar: "اعْبُدُوا اللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُ", id: "" }, { id: "Hud 50", ar: "هود ٥٠" }],
      [{ id: "Ya'budun = menaati (dalam syirik)", ar: "يطيعون" }, { ar: "أَهَٰؤُلَاءِ إِيَّاكُمْ كَانُوا يَعْبُدُونَ", id: "" }, { id: "Saba' 40", ar: "سبأ ٤٠" }],
      [{ id: "'Ibad = hamba sahaya (mamalik)", ar: "المماليك" }, { ar: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ", id: "" }, { id: "Az-Zumar 53", ar: "الزمر ٥٣" }],
      [{ id: "Shirath = jalan (thariq)", ar: "الطريق" }, { ar: "وَلَا تَقْعُدُوا بِكُلِّ صِرَاطٍ تُوعِدُونَ", id: "" }, { id: "Al-A'raf 86", ar: "الأعراف ٨٦" }],
      [{ id: "Shirath = agama (din)", ar: "الدين" }, { ar: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", id: "" }, { id: "Al-Fatihah 6", ar: "الفاتحة ٦" }],
      [{ id: "Awau = merangkul (melindungi Nabi ﷺ)", ar: "ضمّوا" }, { ar: "وَالَّذِينَ آوَوا وَّنَصَرُوا", id: "" }, { id: "Al-Anfal 72", ar: "الأنفال ٧٢" }],
      [{ id: "Awaina = kami sampai/berhenti", ar: "انتهينا" }, { ar: "أَرَأَيْتَ إِذْ أَوَيْنَا إِلَى الصَّخْرَةِ", id: "" }, { id: "Al-Kahf 63", ar: "الكهف ٦٣" }]
    ] },

    { t: "judul", id: "2. Al-Jihad (الجهاد) & Al-Mustadh'afin (المستضعفين) — Masing-masing 3 Wajah", ar: "الجهاد والمستضعفين" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Jihad dengan ucapan (dengan Al-Qur'an)", ar: "الجهاد بالقول" }, { ar: "وَجَاهِدْهُم بِهِ جِهَادًا كَبِيرًا", id: "" }, { id: "Al-Furqan 52", ar: "الفرقان ٥٢" }],
      [{ id: "Jihad = berperang dengan senjata", ar: "القتال بالسلاح" }, { ar: "لَّا يَسْتَوِي الْقَاعِدُونَ مِنَ الْمُؤْمِنِينَ … وَالْمُجَاهِدُونَ فِي سَبِيلِ اللَّهِ", id: "" }, { id: "An-Nisa' 95", ar: "النساء ٩٥" }],
      [{ id: "Jihad = beramal", ar: "العمل" }, { ar: "وَمَن جَاهَدَ فَإِنَّمَا يُجَاهِدُ لِنَفْسِهِ", id: "" }, { id: "Al-'Ankabut 6", ar: "العنكبوت ٦" }],
      [{ id: "Mustadh'afin = orang yang ditindas di Makkah", ar: "المقهورين في أرض مكة" }, { ar: "قَالُوا كُنَّا مُسْتَضْعَفِينَ فِي الْأَرْضِ", id: "" }, { id: "An-Nisa' 97", ar: "النساء ٩٧" }],
      [{ id: "Mustadh'afin = pengikut lemah para pemimpin kufur", ar: "الضعفاء الأتباع للقادة" }, { ar: "يَقُولُ الَّذِينَ اسْتُضْعِفُوا لِلَّذِينَ اسْتَكْبَرُوا", id: "" }, { id: "Saba' 31–33", ar: "سبأ ٣١–٣٣" }],
      [{ id: "Mustadh'afin = orang lemah tanpa daya", ar: "عجزة لا قوة لهم" }, { ar: "إِلَّا الْمُسْتَضْعَفِينَ مِنَ الرِّجَالِ وَالنِّسَاءِ وَالْوِلْدَانِ", id: "" }, { id: "An-Nisa' 98", ar: "النساء ٩٨" }]
    ] },
    { t: "catatan", gaya: "hikmah", judul: { id: "Jihad tidak hanya perang", ar: "" }, id: "Al-Furqan 52 adalah ayat **Makkiyah** — sebelum perang disyariatkan. Jihad *besar* di sana adalah **berdakwah dengan Al-Qur'an**. Al-'Ankabut 6 juga memaknai jihad sebagai **beramal kebaikan**, yang manfaatnya kembali kepada pelakunya sendiri.", ar: "" },

    { t: "judul", id: "3. Awwal (أول) — 4 Wajah", ar: "أول على أربعة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Orang Yahudi pertama yang kafir kepada Nabi ﷺ", ar: "أول من كفر من اليهود" }, { ar: "وَلَا تَكُونُوا أَوَّلَ كَافِرٍ بِهِ", id: "" }, { id: "Al-Baqarah 41", ar: "البقرة ٤١" }],
      [{ id: "Orang pertama yang bertauhid di Makkah", ar: "أول الموحدين من أهل مكة" }, { ar: "قُلْ إِن كَانَ لِلرَّحْمَٰنِ وَلَدٌ فَأَنَا أَوَّلُ الْعَابِدِينَ", id: "" }, { id: "Az-Zukhruf 81", ar: "الزخرف ٨١" }],
      [{ id: "Orang pertama yang membenarkan bahwa Allah tidak terlihat di dunia (Musa)", ar: "أول المصدقين بأن الله لا يُرى في الدنيا" }, { ar: "سُبْحَانَكَ تُبْتُ إِلَيْكَ وَأَنَا أَوَّلُ الْمُؤْمِنِينَ", id: "" }, { id: "Al-A'raf 143", ar: "الأعراف ١٤٣" }],
      [{ id: "Bani Israil pertama yang beriman kepada Musa (para penyihir)", ar: "أول من آمن من بني إسرائيل" }, { ar: "أَن كُنَّا أَوَّلَ الْمُؤْمِنِينَ", id: "" }, { id: "Asy-Syu'ara' 51", ar: "الشعراء ٥١" }]
    ] },
    { t: "catatan", gaya: "faidah", judul: { id: "Melihat Allah: di dunia tidak, di akhirat ya", ar: "" }, id: "Al-A'raf 143 menunjukkan Allah **tidak dapat dilihat di dunia** — gunung pun hancur ketika Allah menampakkan diri kepadanya. Adapun di **akhirat**, Ahlus Sunnah meyakini orang-orang beriman **melihat Allah**, sebagaimana {وُجُوهٌ يَوْمَئِذٍ نَّاضِرَةٌ ۝ إِلَىٰ رَبِّهَا نَاظِرَةٌ} (Al-Qiyamah 22–23).", ar: "" },

    { t: "judul", id: "4. Qalil (قليل) — 6 Wajah", ar: "قليل على ستة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Sedikit, remeh (harta dunia)", ar: "يسير" }, { ar: "لِيَشْتَرُوا بِهِ ثَمَنًا قَلِيلًا", id: "" }, { id: "Al-Baqarah 79", ar: "البقرة ٧٩" }],
      [{ id: "Riya' dan sum'ah", ar: "رياء وسمعة" }, { ar: "وَلَا يَأْتُونَ الْبَأْسَ إِلَّا قَلِيلًا", id: "" }, { id: "Al-Ahzab 18", ar: "الأحزاب ١٨" }],
      [{ id: "Tidak sama sekali", ar: "لا شيء" }, { ar: "قَلِيلًا مَّا تَشْكُرُونَ", id: "" }, { id: "Al-A'raf 10", ar: "الأعراف ١٠" }],
      [{ id: "Sedikit di tengah yang banyak", ar: "القليل في الكثير" }, { ar: "إِنَّ هَٰؤُلَاءِ لَشِرْذِمَةٌ قَلِيلُونَ", id: "" }, { id: "Asy-Syu'ara' 54", ar: "الشعراء ٥٤" }],
      [{ id: "313 orang (pasukan Thalut, seperti ahli Badar)", ar: "ثلاثمائة وثلاثة عشر" }, { ar: "فَشَرِبُوا مِنْهُ إِلَّا قَلِيلًا مِّنْهُمْ", id: "" }, { id: "Al-Baqarah 249", ar: "البقرة ٢٤٩" }],
      [{ id: "80 jiwa (penumpang kapal Nuh)", ar: "ثمانين نفسًا" }, { ar: "وَمَا آمَنَ مَعَهُ إِلَّا قَلِيلٌ", id: "" }, { id: "Hud 40", ar: "هود ٤٠" }]
    ] },
    { t: "catatan", gaya: "info", judul: { id: "Angka dari riwayat", ar: "" }, id: "Angka 313 dan 80 (40 laki-laki, 40 perempuan) adalah penjelasan Muqatil dari riwayat; ayatnya sendiri hanya menyebut *qalil*.", ar: "" },

    { t: "judul", id: "5. Qadha (قضى) — 10 Wajah", ar: "قضى على عشرة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Mewasiatkan/memerintahkan", ar: "وصّى" }, { ar: "وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ", id: "" }, { id: "Al-Isra' 23", ar: "الإسراء ٢٣" }],
      [{ id: "2. Memberitahukan", ar: "أخبر" }, { ar: "وَقَضَيْنَا إِلَىٰ بَنِي إِسْرَائِيلَ فِي الْكِتَابِ", id: "" }, { id: "Al-Isra' 4", ar: "الإسراء ٤" }],
      [{ id: "3. Selesai", ar: "فرغ" }, { ar: "فَإِذَا قَضَيْتُم مَّنَاسِكَكُمْ", id: "" }, { id: "Al-Baqarah 200", ar: "البقرة ٢٠٠" }],
      [{ id: "4. Berbuat", ar: "فعل" }, { ar: "فَاقْضِ مَا أَنتَ قَاضٍ", id: "" }, { id: "Thaha 72", ar: "طه ٧٢" }],
      [{ id: "5. Menurunkan (kematian)", ar: "النزول" }, { ar: "يَا مَالِكُ لِيَقْضِ عَلَيْنَا رَبُّكَ", id: "" }, { id: "Az-Zukhruf 77", ar: "الزخرف ٧٧" }],
      [{ id: "6. Wajib terjadi (azab kaum Nuh)", ar: "وجب" }, { ar: "وَقُضِيَ الْأَمْرُ وَاسْتَوَتْ عَلَى الْجُودِيِّ", id: "" }, { id: "Hud 44", ar: "هود ٤٤" }],
      [{ id: "7. Tertulis di Lauh Mahfuzh", ar: "كتابًا" }, { ar: "وَكَانَ أَمْرًا مَّقْضِيًّا", id: "" }, { id: "Maryam 21", ar: "مريم ٢١" }],
      [{ id: "8. Menyempurnakan", ar: "تمّ" }, { ar: "فَلَمَّا قَضَىٰ مُوسَى الْأَجَلَ", id: "" }, { id: "Al-Qashash 29 (lih. 28)", ar: "القصص ٢٩، ٢٨" }],
      [{ id: "9. Memutuskan", ar: "فصل" }, { ar: "وَقُضِيَ بَيْنَهُم بِالْحَقِّ", id: "" }, { id: "Az-Zumar 69", ar: "الزمر ٦٩" }],
      [{ id: "10. Menciptakan", ar: "خلق" }, { ar: "فَقَضَاهُنَّ سَبْعَ سَمَاوَاتٍ", id: "" }, { id: "Fushshilat 12", ar: "فصلت ١٢" }]
    ] },
    { t: "cek", q: { id: "{وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ} — qadha di sini bermakna…", ar: "" }, o: [
      { id: "Mewasiatkan", ar: "" }, { id: "Menciptakan", ar: "" }, { id: "Memberitahukan", ar: "" }, { id: "Menyelesaikan", ar: "" }], j: 0,
      b: { id: "Al-Isra' 23: wa washsha rabbuka.", ar: "" } },

    { t: "judul", id: "6. Yasir (يسير) — 3 Wajah", ar: "يسير على ثلاثة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Mudah (bagi Allah menulis semuanya di Kitab)", ar: "هيّنًا" }, { ar: "إِنَّ ذَٰلِكَ فِي كِتَابٍ ۚ إِنَّ ذَٰلِكَ عَلَى اللَّهِ يَسِيرٌ", id: "" }, { id: "Al-Hajj 70", ar: "الحج ٧٠" }],
      [{ id: "Cepat, tanpa tertahan", ar: "سريعًا" }, { ar: "ذَٰلِكَ كَيْلٌ يَسِيرٌ", id: "" }, { id: "Yusuf 65", ar: "يوسف ٦٥" }],
      [{ id: "Tersembunyi, sedikit demi sedikit", ar: "خفيًّا" }, { ar: "ثُمَّ قَبَضْنَاهُ إِلَيْنَا قَبْضًا يَسِيرًا", id: "" }, { id: "Al-Furqan 46", ar: "الفرقان ٤٦" }]
    ] },

    { t: "judul", id: "7. Adh-Dhalal (الضلال) — 8 Wajah", ar: "الضلال على ثمانية أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Kesesatan = kufur (ghayy)", ar: "الغيّ وهو الكفر" }, { ar: "وَلَأُضِلَّنَّهُمْ وَلَأُمَنِّيَنَّهُمْ", id: "" }, { id: "An-Nisa' 119", ar: "النساء ١١٩" }],
      [{ id: "2. Menggelincirkan, bukan kufur", ar: "الاستزلال وليس بكفر" }, { ar: "لَهَمَّت طَّائِفَةٌ مِّنْهُمْ أَن يُضِلُّوكَ", id: "" }, { id: "An-Nisa' 113", ar: "النساء ١١٣" }],
      [{ id: "3. Kerugian", ar: "خسران" }, { ar: "وَمَا كَيْدُ الْكَافِرِينَ إِلَّا فِي ضَلَالٍ", id: "" }, { id: "Ghafir 25", ar: "غافر ٢٥" }],
      [{ id: "4. Kesengsaraan", ar: "الشقاء" }, { ar: "إِنْ أَنتُمْ إِلَّا فِي ضَلَالٍ كَبِيرٍ", id: "" }, { id: "Al-Mulk 9", ar: "الملك ٩" }],
      [{ id: "5. Menghapus (amal)", ar: "الإبطال" }, { ar: "الَّذِينَ كَفَرُوا وَصَدُّوا عَن سَبِيلِ اللَّهِ أَضَلَّ أَعْمَالَهُمْ", id: "" }, { id: "Muhammad 1", ar: "محمد ١" }],
      [{ id: "6. Salah (jalan)", ar: "خطأ" }, { ar: "مَنْ أَضَلُّ سَبِيلًا", id: "" }, { id: "Al-Furqan 42", ar: "الفرقان ٤٢" }],
      [{ id: "7. Tidak tahu (jahalah) — ucapan Musa", ar: "جهالة" }, { ar: "قَالَ فَعَلْتُهَا إِذًا وَأَنَا مِنَ الضَّالِّينَ", id: "" }, { id: "Asy-Syu'ara' 20", ar: "الشعراء ٢٠" }],
      [{ id: "8. Lupa (nisyan)", ar: "النسيان" }, { ar: "أَن تَضِلَّ إِحْدَاهُمَا فَتُذَكِّرَ إِحْدَاهُمَا الْأُخْرَىٰ", id: "" }, { id: "Al-Baqarah 282", ar: "البقرة ٢٨٢" }]
    ] },
    { t: "catatan", gaya: "tanbih", judul: { id: "Jangan salah paham", ar: "" }, id: "Ketika Musa berkata {وَأَنَا مِنَ الضَّالِّينَ}, maksudnya **\"aku tidak tahu\"** (bahwa pukulannya akan membunuh) — bukan \"aku sesat/kafir\". Demikian juga Al-Baqarah 282: *tadhilla* = **lupa** isi persaksian. Para nabi ma'shum dari kekufuran.", ar: "" },

    { t: "judul", id: "8. Ayah (آية) & Al-Yaum (يوم)", ar: "آية ويوم" },
    { t: "tabel", kolom: [{ id: "Lafazh & makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Ayah = pelajaran ('ibrah)", ar: "عبرة" }, { ar: "وَجَعَلْنَا ابْنَ مَرْيَمَ وَأُمَّهُ آيَةً", id: "" }, { id: "Al-Mu'minun 50", ar: "المؤمنون ٥٠" }],
      [{ id: "Ayah = tanda ('alamah)", ar: "علامة" }, { ar: "وَآيَةٌ لَّهُمْ أَنَّا حَمَلْنَا ذُرِّيَّتَهُمْ", id: "" }, { id: "Yasin 41", ar: "يس ٤١" }],
      [{ id: "Yaum = enam hari penciptaan", ar: "الأيام الستة" }, { ar: "فَقَضَاهُنَّ سَبْعَ سَمَاوَاتٍ فِي يَوْمَيْنِ", id: "" }, { id: "Fushshilat 9–12", ar: "فصلت ٩–١٢" }],
      [{ id: "Yaum = hari ukuran dunia", ar: "أيام الدنيا" }, { ar: "فِي يَوْمٍ كَانَ مِقْدَارُهُ أَلْفَ سَنَةٍ مِّمَّا تَعُدُّونَ", id: "" }, { id: "As-Sajdah 5", ar: "السجدة ٥" }],
      [{ id: "Al-Yaum = hari kiamat", ar: "يوم القيامة" }, { ar: "فَالْيَوْمَ لَا تُظْلَمُ نَفْسٌ شَيْئًا", id: "" }, { id: "Yasin 54", ar: "يس ٥٤" }],
      [{ id: "Yaum = ketika (hin)", ar: "حين" }, { ar: "وَسَلَامٌ عَلَيْهِ يَوْمَ وُلِدَ وَيَوْمَ يَمُوتُ وَيَوْمَ يُبْعَثُ حَيًّا", id: "" }, { id: "Maryam 15", ar: "مريم ١٥" }]
    ] },
    { t: "p", id: "Muqatil menjelaskan As-Sajdah 5: perjalanan turun-naiknya Jibril dari langit ke bumi sehari saja, padahal bagi selain Jibril jaraknya **seribu tahun** perjalanan.", ar: "" },

    { t: "judul", id: "9. Al-Akhirah (الآخرة) — 5 Wajah", ar: "الآخرة على خمسة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "Hari kiamat (kebangkitan)", ar: "القيامة" }, { ar: "وَإِنَّ الَّذِينَ لَا يُؤْمِنُونَ بِالْآخِرَةِ عَنِ الصِّرَاطِ لَنَاكِبُونَ", id: "" }, { id: "Al-Mu'minun 74", ar: "المؤمنون ٧٤" }],
      [{ id: "Surga", ar: "الجنة" }, { ar: "مَا لَهُ فِي الْآخِرَةِ مِنْ خَلَاقٍ", id: "" }, { id: "Al-Baqarah 102", ar: "البقرة ١٠٢" }],
      [{ id: "Jahannam secara khusus", ar: "جهنم خاصة" }, { ar: "يَحْذَرُ الْآخِرَةَ وَيَرْجُو رَحْمَةَ رَبِّهِ", id: "" }, { id: "Az-Zumar 9", ar: "الزمر ٩" }],
      [{ id: "Alam kubur (pertanyaan Munkar-Nakir)", ar: "القبر" }, { ar: "يُثَبِّتُ اللَّهُ الَّذِينَ آمَنُوا بِالْقَوْلِ الثَّابِتِ فِي الْحَيَاةِ الدُّنْيَا وَفِي الْآخِرَةِ", id: "" }, { id: "Ibrahim 27", ar: "إبراهيم ٢٧" }],
      [{ id: "Yang terakhir (agama 'Isa)", ar: "الأخير" }, { ar: "مَا سَمِعْنَا بِهَٰذَا فِي الْمِلَّةِ الْآخِرَةِ", id: "" }, { id: "Shad 7", ar: "ص ٧" }]
    ] },
    { t: "catatan", gaya: "faidah", judul: { id: "Dalil adanya pertanyaan kubur", ar: "" }, id: "Ibrahim 27 menjadi salah satu dalil **fitnah kubur**: Allah meneguhkan orang beriman dengan *al-qaul ats-tsabit* (kalimat tauhid) ketika ditanya oleh **Munkar dan Nakir**.", ar: "" },

    { t: "judul", id: "10. An-Nur (النور) — 10 Wajah", ar: "النور على عشرة أوجه" },
    { t: "tabel", kolom: [{ id: "Makna", ar: "الوجه" }, { id: "Ayat contoh", ar: "الشاهد" }, { id: "Surah", ar: "السورة" }], baris: [
      [{ id: "1. Agama Islam", ar: "دين الإسلام" }, { ar: "يُرِيدُونَ أَن يُطْفِئُوا نُورَ اللَّهِ بِأَفْوَاهِهِمْ", id: "" }, { id: "At-Taubah 32", ar: "التوبة ٣٢" }],
      [{ id: "2. Iman", ar: "الإيمان" }, { ar: "وَجَعَلْنَا لَهُ نُورًا يَمْشِي بِهِ فِي النَّاسِ", id: "" }, { id: "Al-An'am 122", ar: "الأنعام ١٢٢" }],
      [{ id: "3. Petunjuk (huda)", ar: "الهدى" }, { ar: "اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ۚ مَثَلُ نُورِهِ", id: "" }, { id: "An-Nur 35", ar: "النور ٣٥" }],
      [{ id: "4. Nabi ﷺ (nabi dari keturunan nabi)", ar: "النبي ﷺ" }, { ar: "نُّورٌ عَلَىٰ نُورٍ", id: "" }, { id: "An-Nur 35", ar: "النور ٣٥" }],
      [{ id: "5. Cahaya siang", ar: "ضوء النهار" }, { ar: "وَجَعَلَ الظُّلُمَاتِ وَالنُّورَ", id: "" }, { id: "Al-An'am 1", ar: "الأنعام ١" }],
      [{ id: "6. Cahaya bulan", ar: "ضوء القمر" }, { ar: "وَجَعَلَ الْقَمَرَ فِيهِنَّ نُورًا", id: "" }, { id: "Nuh 16", ar: "نوح ١٦" }],
      [{ id: "7. Cahaya orang beriman di atas shirath", ar: "الضوء على الصراط" }, { ar: "يَسْعَىٰ نُورُهُم بَيْنَ أَيْدِيهِمْ", id: "" }, { id: "Al-Hadid 12", ar: "الحديد ١٢" }],
      [{ id: "8. Penjelasan halal-haram dalam Taurat", ar: "بيان الحلال والحرام في التوراة" }, { ar: "إِنَّا أَنزَلْنَا التَّوْرَاةَ فِيهَا هُدًى وَنُورٌ", id: "" }, { id: "Al-Ma'idah 44", ar: "المائدة ٤٤" }],
      [{ id: "9. Penjelasan halal-haram dalam Al-Qur'an", ar: "بيان الحلال والحرام في القرآن" }, { ar: "فَآمِنُوا بِاللَّهِ وَرَسُولِهِ وَالنُّورِ الَّذِي أَنزَلْنَا", id: "" }, { id: "At-Taghabun 8", ar: "التغابن ٨" }],
      [{ id: "10. Cahaya Rabb 'azza wa jalla", ar: "ضوء الرب عز وجل" }, { ar: "وَأَشْرَقَتِ الْأَرْضُ بِنُورِ رَبِّهَا", id: "" }, { id: "Az-Zumar 69", ar: "الزمر ٦٩" }]
    ] },
    { t: "catatan", gaya: "hikmah", judul: { id: "Wahyu seperti cahaya dalam gelap", ar: "" }, id: "Muqatil menjelaskan wajah ke-8 dan ke-9: penjelasan **halal, haram, perintah, dan larangan** dalam Taurat dan Al-Qur'an itu **seperti cahaya di tengah kegelapan**. Tanpa wahyu, manusia meraba-raba dalam gelap.", ar: "فهو بمنزلة النور في الظلمة." },

    { t: "balik", judul: { id: "Uji hafalan", ar: "اختبر حفظك" }, item: [
      { depan: { id: "Qadha / An-Nur", ar: "قضى / النور" }, belakang: { id: "Masing-masing 10", ar: "عشرة" } },
      { depan: { id: "Adh-Dhalal", ar: "الضلال" }, belakang: { id: "8 wajah", ar: "ثمانية" } },
      { depan: { id: "Qalil", ar: "قليل" }, belakang: { id: "6 wajah", ar: "ستة" } },
      { depan: { id: "Al-Akhirah", ar: "الآخرة" }, belakang: { id: "5 wajah", ar: "خمسة" } },
      { depan: { id: "Awwal / Yaum", ar: "أول / يوم" }, belakang: { id: "Masing-masing 4", ar: "أربعة" } },
      { depan: { id: "U'budu / Jihad / Mustadh'afin / Yasir", ar: "ثلاثة أوجه" }, belakang: { id: "Masing-masing 3", ar: "ثلاثة" } },
      { depan: { id: "Shirath / Awau / Ayah", ar: "وجهان" }, belakang: { id: "Masing-masing 2", ar: "اثنان" } }
    ] },
    { t: "ringkasan", item: [
      { id: "**Qadha** (10): mewasiatkan, memberitahukan, selesai, berbuat, menurunkan, wajib, tertulis, menyempurnakan, memutuskan, menciptakan.", ar: "" },
      { id: "**An-Nur** (10): Islam, iman, petunjuk, Nabi ﷺ, cahaya siang, cahaya bulan, cahaya di shirath, Taurat, Al-Qur'an, cahaya Rabb.", ar: "" },
      { id: "**Dhalal** tidak selalu kufur: bisa berarti lupa, tidak tahu, salah, rugi, atau sengsara.", ar: "" },
      { id: "**Jihad** mencakup dakwah dengan Al-Qur'an, perang, dan amal saleh.", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "المماليك", latin: "al-mamalik", id: "Mamalik", def: { id: "Hamba sahaya, budak yang dimiliki.", ar: "" } },
    { ar: "المستضعفين", latin: "al-mustadh'afin", id: "Mustadh'afin", def: { id: "Orang yang dianggap atau dibuat lemah.", ar: "" } },
    { ar: "الاستزلال", latin: "al-istizlal", id: "Istizlal", def: { id: "Berusaha menggelincirkan seseorang dari kebenaran.", ar: "" } },
    { ar: "الرياء والسمعة", latin: "ar-riya' was-sum'ah", id: "Riya' & sum'ah", def: { id: "Beramal supaya dilihat dan didengar orang.", ar: "" } },
    { ar: "اللوح المحفوظ", latin: "al-lauh al-mahfuzh", id: "Lauh Mahfuzh", def: { id: "Kitab tempat Allah menuliskan takdir segala sesuatu.", ar: "" } },
    { ar: "خلاق", latin: "khalaq", id: "Khalaq", def: { id: "Bagian, nasib baik.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "{أَهَٰؤُلَاءِ إِيَّاكُمْ كَانُوا يَعْبُدُونَ} (Saba' 40) — ya'budun bermakna…", ar: "" }, o: [
        { id: "Menaati", ar: "" }, { id: "Mentauhidkan", ar: "" }, { id: "Memperbudak", ar: "" }, { id: "Memuliakan", ar: "" }], j: 0,
        b: { id: "Yuthi'un dalam syirik.", ar: "" } },
      { q: { id: "Ash-shirath dalam {اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ} menurut Muqatil adalah…", ar: "" }, o: [
        { id: "Agama", ar: "" }, { id: "Jembatan", ar: "" }, { id: "Jalan raya", ar: "" }, { id: "Kitab", ar: "" }], j: 0,
        b: { id: "Ad-din al-mustaqim.", ar: "" } },
      { q: { id: "{وَجَاهِدْهُم بِهِ جِهَادًا كَبِيرًا} — jihad di sini dengan…", ar: "" }, o: [
        { id: "Al-Qur'an (ucapan)", ar: "" }, { id: "Pedang dan panah", ar: "" }, { id: "Harta dan jiwa", ar: "" }, { id: "Hijrah ke Madinah", ar: "" }], j: 0,
        b: { id: "Al-Furqan 52 — bihi = bil-Qur'an.", ar: "" } },
      { q: { id: "Mustadh'afin dalam Saba' 31–33 adalah…", ar: "" }, o: [
        { id: "Pengikut para pemimpin kufur", ar: "" }, { id: "Muslim tertindas di Makkah", ar: "" }, { id: "Anak-anak dan para wanita", ar: "" }, { id: "Orang miskin di kota Madinah", ar: "" }], j: 0,
        b: { id: "Al-atba' lil-qadah.", ar: "" } },
      { q: { id: "{وَأَنَا أَوَّلُ الْمُؤْمِنِينَ} (ucapan Musa) maksudnya…", ar: "" }, o: [
        { id: "Pertama membenarkan Allah tak terlihat di dunia", ar: "" }, { id: "Pertama beriman dari kalangan penduduk Mesir", ar: "" }, { id: "Pertama yang mendapat wahyu dari Bani Israil", ar: "" }, { id: "Pertama yang bertaubat setelah menyembah anak sapi", ar: "" }], j: 0,
        b: { id: "Al-A'raf 143.", ar: "" } },
      { q: { id: "{وَلَا يَأْتُونَ الْبَأْسَ إِلَّا قَلِيلًا} — qalil di sini bermakna…", ar: "" }, o: [
        { id: "Riya' dan sum'ah", ar: "" }, { id: "Sedikit orangnya", ar: "" }, { id: "Tidak sama sekali", ar: "" }, { id: "Waktu yang singkat", ar: "" }], j: 0,
        b: { id: "Al-Ahzab 18.", ar: "" } },
      { q: { id: "Qalil dalam {وَمَا آمَنَ مَعَهُ إِلَّا قَلِيلٌ} menurut Muqatil berjumlah…", ar: "" }, o: [
        { id: "80 jiwa", ar: "" }, { id: "313 jiwa", ar: "" }, { id: "40 jiwa", ar: "" }, { id: "12 jiwa", ar: "" }], j: 0,
        b: { id: "40 laki-laki dan 40 perempuan.", ar: "" } },
      { q: { id: "{فَإِذَا قَضَيْتُم مَّنَاسِكَكُمْ} — qadha bermakna…", ar: "" }, o: [
        { id: "Selesai", ar: "" }, { id: "Wajib", ar: "" }, { id: "Memutuskan", ar: "" }, { id: "Menulis", ar: "" }], j: 0,
        b: { id: "Al-Baqarah 200: faraghtum.", ar: "" } },
      { q: { id: "{فَقَضَاهُنَّ سَبْعَ سَمَاوَاتٍ} — qadha bermakna…", ar: "" }, o: [
        { id: "Menciptakan", ar: "" }, { id: "Mewasiatkan", ar: "" }, { id: "Memberitakan", ar: "" }, { id: "Menyelesaikan", ar: "" }], j: 0,
        b: { id: "Fushshilat 12: fa-khalaqahunna.", ar: "" } },
      { q: { id: "{ثُمَّ قَبَضْنَاهُ إِلَيْنَا قَبْضًا يَسِيرًا} — yasir bermakna…", ar: "" }, o: [
        { id: "Tersembunyi", ar: "" }, { id: "Cepat", ar: "" }, { id: "Mudah", ar: "" }, { id: "Sedikit", ar: "" }], j: 0,
        b: { id: "Al-Furqan 46: khafiyyan.", ar: "" } },
      { q: { id: "{قَالَ فَعَلْتُهَا إِذًا وَأَنَا مِنَ الضَّالِّينَ} — dhallin bermakna…", ar: "" }, o: [
        { id: "Tidak tahu", ar: "" }, { id: "Orang kafir", ar: "" }, { id: "Orang rugi", ar: "" }, { id: "Orang lupa", ar: "" }], j: 0,
        b: { id: "Asy-Syu'ara' 20: jahalah.", ar: "" } },
      { q: { id: "Al-akhirah dalam Ibrahim 27 menurut Muqatil adalah…", ar: "" }, o: [
        { id: "Alam kubur", ar: "" }, { id: "Surga", ar: "" }, { id: "Hari kiamat", ar: "" }, { id: "Jahannam", ar: "" }], j: 0,
        b: { id: "Ketika ditanya Munkar dan Nakir.", ar: "" } },
      { q: { id: "{وَجَعَلْنَا لَهُ نُورًا يَمْشِي بِهِ فِي النَّاسِ} — nur di sini…", ar: "" }, o: [
        { id: "Keimanan", ar: "" }, { id: "Al-Qur'an", ar: "" }, { id: "Cahaya siang", ar: "" }, { id: "Kitab Taurat", ar: "" }], j: 0,
        b: { id: "Al-An'am 122.", ar: "" } },
      { q: { id: "{يُرِيدُونَ أَن يُطْفِئُوا نُورَ اللَّهِ} — nur di sini…", ar: "" }, o: [
        { id: "Agama Islam", ar: "" }, { id: "Cahaya bulan", ar: "" }, { id: "Petunjuk", ar: "" }, { id: "Iman", ar: "" }], j: 0,
        b: { id: "At-Taubah 32.", ar: "" } }
    ],
    bs: [
      { t: { id: "'Ibadi dalam Az-Zumar 53 menurut Muqatil bermakna hamba sahayaku.", ar: "" }, j: true, b: { id: "Al-mamalik.", ar: "" } },
      { t: { id: "Awaina dalam kisah Musa dan pemuda di Al-Kahf 63 bermakna kami merangkul.", ar: "" }, j: false, b: { id: "Bermakna kami sampai/berhenti (intahaina).", ar: "" } },
      { t: { id: "Dhalal dalam {أَن تَضِلَّ إِحْدَاهُمَا} bermakna lupa.", ar: "" }, j: true, b: { id: "Al-Baqarah 282.", ar: "" } },
      { t: { id: "Al-akhirah dalam Shad 7 bermakna hari kiamat.", ar: "" }, j: false, b: { id: "Bermakna agama yang terakhir (agama 'Isa).", ar: "" } },
      { t: { id: "Yaum dalam Maryam 15 bermakna ketika (hin).", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Jihad dalam Al-'Ankabut 6 bermakna beramal.", ar: "" }, j: true, b: { id: "", ar: "" } }
    ],
    jodoh: [
      { a: { id: "{وَالَّذِينَ آوَوا وَّنَصَرُوا}", ar: "" }, b: { id: "Merangkul", ar: "" } },
      { a: { id: "{وَقَضَيْنَا إِلَىٰ بَنِي إِسْرَائِيلَ}", ar: "" }, b: { id: "Memberitahukan", ar: "" } },
      { a: { id: "{فَاقْضِ مَا أَنتَ قَاضٍ}", ar: "" }, b: { id: "Berbuat", ar: "" } },
      { a: { id: "{وَجَعَلْنَا ابْنَ مَرْيَمَ وَأُمَّهُ آيَةً}", ar: "" }, b: { id: "Pelajaran", ar: "" } },
      { a: { id: "{أَضَلَّ أَعْمَالَهُمْ}", ar: "" }, b: { id: "Menghapus", ar: "" } },
      { a: { id: "{وَجَعَلَ الْقَمَرَ فِيهِنَّ نُورًا}", ar: "" }, b: { id: "Cahaya bulan", ar: "" } }
    ],
    urut: { t: { id: "Urutkan lafazh dari jumlah wajah terbanyak.", ar: "" }, item: [
      { id: "Qadha (10)", ar: "" }, { id: "Adh-Dhalal (8)", ar: "" }, { id: "Qalil (6)", ar: "" }, { id: "Al-Akhirah (5)", ar: "" }, { id: "Awwal (4)", ar: "" }, { id: "Ash-Shirath (2)", ar: "" } ] },
    pilah: { t: { id: "Pilah: wajah ADH-DHALAL atau wajah AN-NUR?", ar: "" }, kategori: [{ id: "Adh-Dhalal", ar: "" }, { id: "An-Nur", ar: "" }], item: [
      { t: { id: "Lupa", ar: "" }, k: 0 }, { t: { id: "Kerugian", ar: "" }, k: 0 }, { t: { id: "Kesengsaraan", ar: "" }, k: 0 },
      { t: { id: "Iman", ar: "" }, k: 1 }, { t: { id: "Agama Islam", ar: "" }, k: 1 }, { t: { id: "Cahaya bulan", ar: "" }, k: 1 }
    ] },
    isian: [
      { t: { id: "Lafazh qadha dan an-nur masing-masing memiliki ______ wajah.", ar: "" }, j: { id: "10", ar: "١٠" }, x: [{ id: "8", ar: "" }, { id: "6", ar: "" }, { id: "5", ar: "" }] },
      { t: { id: "Dhalal dalam Al-Mulk 9 menurut Muqatil bermakna ______.", ar: "" }, j: { id: "kesengsaraan", ar: "الشقاء" }, x: [{ id: "kekufuran", ar: "" }, { id: "kelupaan", ar: "" }, { id: "kesalahan", ar: "" }] }
    ]
  }
});
