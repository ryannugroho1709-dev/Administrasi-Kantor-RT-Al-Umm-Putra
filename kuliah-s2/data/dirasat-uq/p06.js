/* Ulumul Qur'an 2 (Dirasat fi 'Ulum al-Qur'an al-Karim) — Pertemuan 6: Tafsir bil-ma'tsur dan tafsir bir-ra'yi */
Kuliah.pertemuan("dirasat-uq", {
  no: 6, motif: "mizan", motifOpt: { l1: "المأثور", l2: "الرأي", lbl: "التفسير بالمأثور والتفسير بالرأي" }, tema: 4, durasi: 30,
  bab: { id: "Tafsir bil-Ma'tsur & bir-Ra'yi", ar: "التفسير بالمأثور والرأي" },
  judul: { id: "Tafsir bil-Ma'tsur dan Tafsir bir-Ra'yi", ar: "التفسير بالمأثور والتفسير بالرأي" },
  ringkas: {
    id: "Definisi **tafsir** (bahasa: dari *fasr* atau kebalikan *safr* — menyingkap; istilah) dan **dua manhaj pokok**. **Tafsir bil-ma'tsur**: definisi, kedudukannya (paling utama), tiga hal yang harus diwaspadai, dua jenisnya, **empat sumbernya** (Al-Qur'an, Sunnah, perkataan sahabat, tabi'in), **tiga sebab perbedaan tafsir salaf** (qira'at, i'rab, lafazh bermakna ganda), hukumnya, dan **kitab-kitabnya** (ath-Thabari, Ibnu Katsir, *Ad-Durr al-Mantsur*, *Adhwa' al-Bayan*). **Tafsir bir-ra'yi**: definisi, **mahmud** (boleh, tiga dalil) dan **madzmum** (haram, tiga dalil), serta contoh kitabnya (*Al-Kasysyaf* az-Zamakhsyari, *Mafatih al-Ghaib* ar-Razi).",
    ar: "تعريف التفسير ومنهجاه: التفسير بالمأثور (تعريفه ومكانته ومصادره وأسباب اختلاف السلف وحكمه ومؤلفاته)، والتفسير بالرأي (المحمود والمذموم وأحكامهما ومؤلفاته)."
  },
  tujuan: [
    { id: "Mendefinisikan tafsir secara bahasa dan istilah.", ar: "تعريف التفسير لغة واصطلاحًا." },
    { id: "Mendefinisikan tafsir bil-ma'tsur, menyebut dua jenis dan empat sumbernya.", ar: "تعريف التفسير بالمأثور ونوعيه ومصادره." },
    { id: "Menjelaskan tiga sebab perbedaan tafsir salaf beserta contohnya.", ar: "بيان أسباب اختلاف السلف في التفسير." },
    { id: "Menyebut ciri dan metode kitab-kitab tafsir bil-ma'tsur utama.", ar: "ذكر مميزات كتب التفسير بالمأثور." },
    { id: "Membedakan tafsir bir-ra'yi mahmud dan madzmum beserta hukum dan dalilnya.", ar: "التفريق بين التفسير بالرأي المحمود والمذموم." }
  ],
  isi: [
    { t: "pembuka", id: "Pertemuan keenam membahas **dua manhaj pokok tafsir**: tafsir bil-ma'tsur dan tafsir bir-ra'yi. Dibuka dengan pujian kepada Allah atas nikmat yang tak terhitung — {وَإِن تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا} (An-Nahl: 18).", ar: "المحاضرة السادسة: التفسير بالمأثور والتفسير بالرأي." },
    { t: "definisi", judul: { id: "At-Tafsir", ar: "التفسير" },
      lughah: { id: "Ahli bahasa berbeda: (1) wazan *taf'il* dari **al-fasr** — menjelaskan dan menyingkap maksud lafazh yang musykil: {وَلَا يَأْتُونَكَ بِمَثَلٍ إِلَّا جِئْنَاكَ بِالْحَقِّ وَأَحْسَنَ تَفْسِيرًا} (Al-Furqan: 33) — yakni penjelasan dan perincian; (2) **kebalikan dari *safr*** — juga bermakna menyingkap: *safarat al-mar'ah* (wanita membuka kerudung dari wajahnya), *asfara ash-shubh* (subuh menjadi terang).", ar: "تفعيل من الفسر بمعنى الإبانة وكشف المراد عن اللفظ المشكل، وقيل: مقلوب من سفر." },
      istilah: { id: "**Ilmu yang dengannya dipahami Kitabullah yang diturunkan kepada Nabi-Nya Muhammad ﷺ, dijelaskan makna-maknanya, dan dikeluarkan hukum-hukum serta hikmah-hikmahnya.**", ar: "هو علم يفهم به كتاب الله تعالى المنزل على نبيه محمد ﷺ، وبيان معانيه، واستخراج أحكامه وحكمه." } },

    { t: "judul", id: "Tafsir bil-Ma'tsur", ar: "التفسير بالمأثور" },
    { t: "p", id: "**Definisi**: menjelaskan makna ayat dengan apa yang datang dalam **Al-Qur'an, Sunnah, atau perkataan sahabat**. Tafsir ini bersandar pada riwayat yang shahih; mufassir tidak berijtihad menjelaskan makna tanpa dalil, dan **berhenti pada hal yang tidak bermanfaat diketahui**.", ar: "هو بيان معنى الآية بما ورد في الكتاب أو السنة أو أقوال الصحابة." },
    { t: "catatan", gaya: "faidah", judul: { id: "Kedudukannya", ar: "مكانته" }, id: "**Jenis tafsir yang paling utama dan paling tinggi secara mutlak**, karena ia tafsir Al-Qur'an dengan Al-Qur'an, dengan sabda Nabi ﷺ, atau dengan perkataan sahabat yang menyaksikan turunnya — ahli bahasa dan fasahah, yang menyaksikan qarinah dan keadaan saat turunnya yang tidak disaksikan selain mereka.", ar: "هو أفضل أنواع التفسير وأعلاها على الإطلاق." },
    { t: "poin", judul: { id: "Tiga hal yang harus diwaspadai dalam tafsir bil-ma'tsur", ar: "أمور ينبغي التحرز عنها" }, item: [
      { id: "Sisipan **musuh Islam** dari kalangan zindiq Yahudi dan lainnya yang berpura-pura Islam, menyusupkan kabar-kabar yang diubah dari kitab mereka.", ar: "ما دسه أعداء الإسلام من زنادقة اليهود." },
      { id: "Sisipan **aliran batil dan sekte menyimpang** seperti Rafidhah: hadits palsu yang dinisbatkan secara dusta kepada Nabi ﷺ atau sahabat.", ar: "ما دسه أصحاب المذاهب الباطلة كالرافضة." },
      { id: "Banyak perkataan yang dinisbatkan kepada sahabat **tanpa sanad**, sehingga yang shahih bercampur dengan yang tidak.", ar: "نقل كثير من الأقوال المنسوبة إلى الصحابة بغير إسناد." }
    ] },
    { t: "hukum", judul: { id: "Dua jenis tafsir bil-ma'tsur dan hukumnya", ar: "نوعا التفسير بالمأثور وحكمه" }, item: [
      { h: "wajib", judul: { id: "Yang ditunjukkan dalil keshahihannya", ar: "ما دلت الأدلة على صحته" }, id: "**Wajib diterima**, tidak boleh ditolak dan tidak boleh berpaling darinya.", ar: "يجب قبوله ولا يجوز رده ولا العدول عنه." },
      { h: "haram", judul: { id: "Yang tidak shahih", ar: "ما لم يصح" }, id: "**Wajib ditolak**, tidak boleh diterima atau disibukkan dengannya — kecuali untuk menelitinya dan mengingatkan penyimpangannya agar tidak ada yang tertipu.", ar: "يجب رده ولا يجوز قبوله ولا الاشتغال به إلا لتمحيصه." }
    ] },
    { t: "tabel", judul: { id: "Empat sumber tafsir bil-ma'tsur", ar: "مصادر التفسير المأثور" }, kolom: [{ id: "Sumber", ar: "المصدر" }, { id: "Contoh", ar: "المثال" }], baris: [
      [{ id: "**1. Al-Qur'an**", ar: "القرآن" }, { id: "{فَتَلَقَّىٰ آدَمُ مِن رَّبِّهِ كَلِمَاتٍ} (Al-Baqarah: 37) ditafsirkan dengan {قَالَا رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ} (Al-A'raf: 23)", ar: "" }],
      [{ id: "**2. Sunnah**", ar: "السنة" }, { id: "{وَأَنزَلْنَا إِلَيْكَ الذِّكْرَ لِتُبَيِّنَ لِلنَّاسِ مَا نُزِّلَ إِلَيْهِمْ} (An-Nahl: 44). Contoh: *al-maghdhub 'alaihim* = Yahudi, *adh-dhallin* = Nasrani; benang putih dan hitam = **putihnya siang dan hitamnya malam**", ar: "" }],
      [{ id: "**3. Perkataan sahabat**", ar: "أقوال الصحابة" }, { id: "Karena kekhususan mereka: menyertai Rasulullah ﷺ, menyaksikan qarinah, peristiwa, dan kejadian; contohnya sangat banyak di kitab-kitab tafsir", ar: "" }],
      [{ id: "**4. Perkataan tabi'in**", ar: "أقوال التابعين" }, { id: "Yang menerima tafsir dari sahabat — dirujuk bila tidak ditemukan dalam tiga sumber sebelumnya", ar: "" }]
    ] },
    { t: "akordion", judul: { id: "Tiga sebab perbedaan tafsir salaf", ar: "أسباب اختلاف السلف في التفسير" }, item: [
      { judul: { id: "1. Ayat memiliki lebih dari satu qira'at", ar: "تعدد القراءة" }, id: "{لَقَالُوا إِنَّمَا سُكِّرَتْ أَبْصَارُنَا بَلْ نَحْنُ قَوْمٌ مَّسْحُورُونَ} (Al-Hijr: 14–15). Qatadah: yang membaca **sukkirat** (bertasydid) maknanya *suddat* (ditutup); yang membaca **sukirat** (ringan) maknanya *suhirat* (disihir).", ar: "من قرأ سكّرت بالتشديد فيكون معناها سدت، ومن قرأها سكِرت مخففة فتكون معناها سحرت." },
      { judul: { id: "2. Perbedaan i'rab", ar: "الاختلاف في الإعراب" }, id: "{وَمَا يَعْلَمُ تَأْوِيلَهُ إِلَّا اللَّهُ ۗ وَالرَّاسِخُونَ فِي الْعِلْمِ يَقُولُونَ آمَنَّا بِهِ} (Ali 'Imran: 7). Bila **\"ar-rasikhun\" di-'athaf-kan** pada lafzhul jalalah → orang yang mendalam ilmunya juga mengetahui ta'wilnya. Bila **\"ar-rasikhun\" mubtada'** dan khabarnya {يَقُولُونَ آمَنَّا بِهِ} → mereka tidak mengetahuinya.", ar: "الخلاف هنا مبني على الخلاف في الإعراب." },
      { judul: { id: "3. Lafazh mengandung lebih dari satu makna (musytarak)", ar: "احتمال اللفظ أكثر من معنى" }, id: "**Qaswarah** — pemanah atau singa; **an-nikah** — akad atau persetubuhan (watha'); **al-qur'** — haidh atau suci.", ar: "القسورة: الرامي والأسد، النكاح: العقد والوطء، القرء: الحيض والطهر." }
    ] },
    { t: "tabel", judul: { id: "Kitab-kitab tafsir bil-ma'tsur terpenting", ar: "أهم المؤلفات في التفسير بالمأثور" }, kolom: [{ id: "Kitab & penulis", ar: "" }, { id: "Keistimewaan", ar: "" }], baris: [
      [{ id: "**Jami' al-Bayan 'an Ta'wil Ayi al-Qur'an** — Abu Ja'far Muhammad bin Jarir **ath-Thabari** (w. 310 H)", ar: "جامع البيان — الطبري" }, { id: "Bersandar pada atsar dari Nabi ﷺ, sahabat, tabi'in; **berpegang pada isnad**; mengarahkan dan menarjih pendapat; menyebut wajah i'rab; teliti menyimpulkan hukum. An-Nawawi: *\"Umat berijma' bahwa belum ada yang menyusun seperti tafsir ath-Thabari.\"* Ibnu Taimiyah: *\"Tafsir yang paling shahih di tangan manusia… menyebut perkataan salaf dengan sanad yang tetap, tanpa bid'ah, tidak menukil dari yang tertuduh seperti Muqatil bin Bukair dan al-Kalbi.\"* Ath-Thabari: alim qira'at, imam tafsir, ahli hadits, syaikh sejarawan, punya mazhab fiqih sendiri", ar: "" }],
      [{ id: "**Tafsir al-Qur'an al-'Azhim** — al-Hafizh **Ibnu Katsir** (w. 774 H), peringkat kedua setelah ath-Thabari", ar: "تفسير القرآن العظيم — ابن كثير" }, { id: "Metode: (1) menyebut ayat lalu menafsirkannya ringkas, **mengumpulkan ayat-ayat yang serupa** dan membandingkannya; (2) membawakan hadits marfu'; (3) lalu perkataan sahabat, tabi'in, dan ulama salaf; (4) **mengingatkan kemungkaran israiliyyat**, kadang global kadang rinci", ar: "" }],
      [{ id: "**Ad-Durr al-Mantsur fit-Tafsir bil-Ma'tsur** — Jalaluddin **as-Suyuthi** (w. 911 H)", ar: "الدر المنثور — السيوطي" }, { id: "Ringkasan tafsirnya *Turjuman al-Qur'an*: hanya **matan atsar**, disertai penisbatan ke kitab yang mengeluarkannya", ar: "" }],
      [{ id: "**Adhwa' al-Bayan fi Idhah al-Qur'an bil-Qur'an** — Muhammad al-Amin **asy-Syinqithi** (w. 1393 H); sampai akhir Al-Mujadilah, dilanjutkan muridnya **'Athiyyah Muhammad Salim**", ar: "أضواء البيان — الشنقيطي" }, { id: "**Tafsir Al-Qur'an dengan Al-Qur'an**, hanya dengan qira'at sab'iyyah mutawatirah; penjelasan hukum fiqih dengan istinbath teliti dan dalil kuat; tahqiq masalah bahasa dan ushul; pembahasan sanad hadits", ar: "" }]
    ] },

    { t: "judul", id: "Tafsir bir-Ra'yi", ar: "التفسير بالرأي" },
    { t: "p", id: "**Definisi**: menafsirkan Al-Qur'an dengan **ijtihad**. Terbagi dua: **mahmud** (terpuji) dan **madzmum** (tercela).", ar: "هو تفسير القرآن بالاجتهاد." },
    { t: "banding", kiri: { judul: { id: "Ra'yi mahmud — boleh", ar: "الرأي المحمود" }, poin: [
        { id: "Bersandar pada **Al-Qur'an dan Sunnah**, oleh orang yang **alim bahasa Arab** dan gayanya, serta kaidah dan ushul syariat", ar: "المستمد من القرآن والسنة، وكان صاحبه عالمًا باللغة العربية" },
        { id: "Dalil 1: {أَفَلَا يَتَدَبَّرُونَ الْقُرْآنَ أَمْ عَلَىٰ قُلُوبٍ أَقْفَالُهَا} (Muhammad: 24) — setiap yang mentadabburi akan menghasilkan makna", ar: "" },
        { id: "Dalil 2: doa Nabi ﷺ untuk Ibnu 'Abbas *\"…ajarkan ia ta'wil\"* — andai tafsir hanya naql, tak ada keistimewaan baginya", ar: "" },
        { id: "Dalil 3: **sahabat berbeda dan berijtihad** dalam tafsir — mereka tahu Nabi ﷺ membolehkannya", ar: "" } ] },
      kanan: { judul: { id: "Ra'yi madzmum — haram", ar: "الرأي المذموم" }, poin: [
        { id: "Tafsir dengan **ra'yu dan hawa nafsu semata**; kebanyakan pelakunya ahli bid'ah yang meyakini aqidah batil lalu menafsirkan Al-Qur'an sesuai keyakinannya", ar: "تفسير بمجرد الرأي والهوى" },
        { id: "Ibnu Taimiyah: *\"Menafsirkan Al-Qur'an dengan ra'yu semata adalah haram.\"*", ar: "فأما تفسير القرآن بمجرد الرأي فحرام" },
        { id: "Dalil: {وَأَن تَقُولُوا عَلَى اللَّهِ مَا لَا تَعْلَمُونَ} (Al-Baqarah: 169); {وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ} (Al-Isra': 36); *\"Siapa berkata tentang Al-Qur'an tanpa ilmu, hendaklah ia menempati tempat duduknya di neraka\"* (at-Tirmidzi, Ahmad)", ar: "" } ] } },
    { t: "akordion", judul: { id: "Kitab tafsir bir-ra'yi madzmum yang perlu diwaspadai", ar: "أهم المؤلفات في التفسير بالرأي المذموم" }, item: [
      { judul: { id: "Al-Kasysyaf — az-Zamakhsyari (w. 538 H)", ar: "الكشاف — الزمخشري" }, id: "Abul Qasim Mahmud bin 'Umar az-Zamakhsyari, **imam bahasa yang Mu'tazilah** dan mendakwahkannya. Perhatiannya besar pada **wajah-wajah i'jaz** dan keindahan nazham, tetapi sedikit berdalil dengan hadits, kadang membawakan hadits palsu (terutama fadhilah surah), dan **memenuhi tafsirnya dengan aqidah Mu'tazilah yang disusupkan halus** — al-Bulqini: *\"Aku mengeluarkan i'tizal dari Al-Kasysyaf dengan penjepit.\"* Ia keras terhadap Ahlus Sunnah. Adz-Dzahabi (*Al-Mizan*): *\"…shalih, tetapi da'i i'tizal; semoga Allah melindungi kita — waspadalah dari Kasysyaf-nya.\"* Bila hendak membacanya, rujuklah ***Al-Intishaf*** karya **Ibnul Munayyir**.", ar: "استخرجت من الكشاف اعتزالًا بالمناقيش." },
      { judul: { id: "Mafatih al-Ghaib — Fakhruddin ar-Razi", ar: "مفاتيح الغيب — الرازي" }, id: "Muhammad bin 'Umar ar-Razi, imam tafsir dan ilmu kalam, juga dokter yang mahir. Di akhir hayat menyesal menyibukkan diri dengan kalam: *\"Andai aku tidak menyibukkan diri dengan ilmu kalam\"* lalu menangis. Tafsir paling luas dalam ilmu kalam, menempuh jalan filsuf dan mutakallimin, melebar ke matematika, fisika, astronomi, kedokteran — hingga dikatakan **\"di dalamnya ada segala sesuatu kecuali tafsir.\"** Juga dicela karena memaparkan dalil ahli bid'ah panjang lebar lalu membantahnya lemah: *\"Ia menyebut syubhat tunai dan membantahnya kredit.\"* Belum selesai (sampai Al-Anbiya'), dilanjutkan muridnya al-Khuwayyi dan disempurnakan Najmuddin al-Qamuli.", ar: "إنه يورد الشبه نقدًا ويحلها نسيئة." }
    ] },
    { t: "ringkasan", item: [
      { id: "Tafsir: bahasa = menyingkap (fasr/safr); istilah = ilmu memahami Kitabullah, menjelaskan makna, mengeluarkan hukum dan hikmah.", ar: "" },
      { id: "Ma'tsur = dengan Al-Qur'an, Sunnah, perkataan sahabat (dan tabi'in); paling utama; yang shahih wajib diterima, yang tidak shahih wajib ditolak.", ar: "" },
      { id: "Sebab beda tafsir salaf: qira'at (sukkirat/sukirat), i'rab (ar-rasikhun), lafazh musytarak (qaswarah, nikah, qur').", ar: "" },
      { id: "Kitab ma'tsur: ath-Thabari, Ibnu Katsir, Ad-Durr al-Mantsur, Adhwa' al-Bayan.", ar: "" },
      { id: "Ra'yi mahmud boleh (bersandar dalil dan ilmu bahasa); ra'yi madzmum haram. Waspadai Al-Kasysyaf (Mu'tazilah — baca Al-Intishaf) dan Mafatih al-Ghaib.", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "التفسير", latin: "at-tafsir", id: "Tafsir", def: { id: "Ilmu memahami Kitabullah, menjelaskan makna, dan mengeluarkan hukum serta hikmahnya.", ar: "" } },
    { ar: "التفسير بالمأثور", latin: "at-tafsir bil-ma'tsur", id: "Tafsir bil-ma'tsur", def: { id: "Menjelaskan ayat dengan Al-Qur'an, Sunnah, atau perkataan sahabat.", ar: "" } },
    { ar: "التفسير بالرأي", latin: "at-tafsir bir-ra'yi", id: "Tafsir bir-ra'yi", def: { id: "Menafsirkan Al-Qur'an dengan ijtihad; mahmud atau madzmum.", ar: "" } },
    { ar: "المشترك اللفظي", latin: "al-musytarak al-lafzhi", id: "Lafazh musytarak", def: { id: "Satu lafazh dengan lebih dari satu makna, seperti al-qur'.", ar: "" } },
    { ar: "الاعتزال", latin: "al-i'tizal", id: "I'tizal", def: { id: "Paham Mu'tazilah, yang disusupkan az-Zamakhsyari dalam Al-Kasysyaf.", ar: "" } },
    { ar: "القسورة", latin: "al-qaswarah", id: "Qaswarah", def: { id: "Bermakna pemanah atau singa.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "Makna bahasa \"tafsir\" yang disebut sebagai kebalikan dari *safr* adalah…", ar: "" }, o: [
        { id: "Menyingkap, seperti membuka kerudung", ar: "" }, { id: "Bepergian jauh untuk menuntut ilmu", ar: "" }, { id: "Menulis kitab dalam beberapa jilid", ar: "" }, { id: "Membaca dengan suara yang keras", ar: "" }], j: 0,
        b: { id: "Safarat al-mar'ah: membuka kerudung dari wajah; asfara ash-shubh: terang.", ar: "" } },
      { q: { id: "Mengapa tafsir bil-ma'tsur disebut paling utama secara mutlak?", ar: "" }, o: [
        { id: "Bersumber wahyu dan saksi turunnya", ar: "" }, { id: "Ditulis oleh ulama yang paling banyak", ar: "" }, { id: "Isinya lebih ringkas dari tafsir lain", ar: "" }, { id: "Disusun sesuai urutan turunnya ayat", ar: "" }], j: 0,
        b: { id: "Al-Qur'an dengan Al-Qur'an, dengan sabda Nabi ﷺ, atau dengan perkataan saksi turunnya.", ar: "" } },
      { q: { id: "Seorang peneliti menemukan atsar tafsir yang dinisbatkan kepada sahabat tetapi tidak shahih. Sikapnya…", ar: "" }, o: [
        { id: "Ditolak, kecuali untuk diteliti", ar: "" }, { id: "Diterima karena berasal dari sahabat", ar: "" }, { id: "Diterima bila maknanya terasa bagus", ar: "" }, { id: "Disimpan tanpa diberi komentar", ar: "" }], j: 0,
        b: { id: "Jenis kedua: wajib ditolak, tidak disibukkan kecuali untuk tamhish dan tanbih.", ar: "" } },
      { q: { id: "Penafsiran {فَتَلَقَّىٰ آدَمُ مِن رَّبِّهِ كَلِمَاتٍ} dengan doa di Al-A'raf: 23 adalah contoh tafsir dengan…", ar: "" }, o: [
        { id: "Al-Qur'an", ar: "" }, { id: "Sunnah", ar: "" }, { id: "Perkataan sahabat", ar: "" }, { id: "Ra'yu mahmud", ar: "" }], j: 0,
        b: { id: "Sumber pertama: Al-Qur'an.", ar: "" } },
      { q: { id: "Penafsiran *al-maghdhub 'alaihim* sebagai Yahudi adalah contoh tafsir dengan…", ar: "" }, o: [
        { id: "Sunnah Nabi ﷺ", ar: "" }, { id: "Ijtihad tabi'in", ar: "" }, { id: "Qira'at syadzdzah", ar: "" }, { id: "Israiliyyat", ar: "" }], j: 0,
        b: { id: "Tafsir Nabi ﷺ terhadap Al-Fatihah: 7.", ar: "" } },
      { q: { id: "Perbedaan tafsir {سُكِّرَتْ أَبْصَارُنَا} antara \"ditutup\" dan \"disihir\" bersumber dari perbedaan…", ar: "" }, o: [
        { id: "Qira'at", ar: "" }, { id: "I'rab", ar: "" }, { id: "Lafazh musytarak", ar: "" }, { id: "Sebab nuzul", ar: "" }], j: 0,
        b: { id: "Qatadah: sukkirat (tasydid) = suddat; sukirat (ringan) = suhirat.", ar: "" } },
      { q: { id: "Perbedaan apakah \"ar-rasikhun fil-'ilm\" mengetahui ta'wil mutasyabih bersumber dari perbedaan…", ar: "" }, o: [
        { id: "I'rab: 'athaf atau mubtada'", ar: "" }, { id: "Qira'at: tasydid atau takhfif", ar: "" }, { id: "Makna lafazh yang musytarak", ar: "" }, { id: "Riwayat sahabat yang berbeda", ar: "" }], j: 0,
        b: { id: "Bila 'athaf, mereka tahu; bila mubtada', mereka tidak tahu.", ar: "" } },
      { q: { id: "Siapa yang berkata: \"Umat berijma' bahwa belum ada yang menyusun seperti tafsir ath-Thabari\"?", ar: "" }, o: [
        { id: "An-Nawawi", ar: "" }, { id: "Ibnu Taimiyah", ar: "" }, { id: "Adz-Dzahabi", ar: "" }, { id: "As-Suyuthi", ar: "" }], j: 0,
        b: { id: "An-Nawawi; Ibnu Taimiyah menyebutnya tafsir paling shahih.", ar: "" } },
      { q: { id: "Ciri khas metode Ibnu Katsir yang disebut pertama adalah…", ar: "" }, o: [
        { id: "Mengumpulkan ayat-ayat yang serupa", ar: "" }, { id: "Menyebut matan atsar tanpa sanad", ar: "" }, { id: "Memakai qira'at sab'iyyah saja", ar: "" }, { id: "Banyak membahas ilmu kalam", ar: "" }], j: 0,
        b: { id: "Menafsirkan ringkas lalu mengumpulkan ayat yang serupa dan membandingkannya.", ar: "" } },
      { q: { id: "Tafsir yang khusus menafsirkan Al-Qur'an dengan Al-Qur'an dan hanya dengan qira'at sab'iyyah mutawatirah adalah…", ar: "" }, o: [
        { id: "Adhwa' al-Bayan", ar: "" }, { id: "Ad-Durr al-Mantsur", ar: "" }, { id: "Jami' al-Bayan", ar: "" }, { id: "Mafatih al-Ghaib", ar: "" }], j: 0,
        b: { id: "Karya asy-Syinqithi.", ar: "" } },
      { q: { id: "Kitab yang disarankan dibaca bersama Al-Kasysyaf untuk menyaring paham Mu'tazilah adalah…", ar: "" }, o: [
        { id: "Al-Intishaf karya Ibnul Munayyir", ar: "" }, { id: "Al-Mizan karya adz-Dzahabi", ar: "" }, { id: "Al-Itqan karya as-Suyuthi", ar: "" }, { id: "Al-Burhan karya az-Zarkasyi", ar: "" }], j: 0,
        b: { id: "Al-Intishaf fima Tadhammanahu al-Kasysyaf min al-I'tizal.", ar: "" } },
      { q: { id: "Ungkapan \"menyebut syubhat tunai dan membantahnya kredit\" ditujukan kepada…", ar: "" }, o: [
        { id: "Fakhruddin ar-Razi", ar: "" }, { id: "Az-Zamakhsyari", ar: "" }, { id: "Ibnu Katsir", ar: "" }, { id: "Ath-Thabari", ar: "" }], j: 0,
        b: { id: "Ar-Razi dicela karena memaparkan dalil ahli bid'ah panjang lalu membantahnya lemah.", ar: "" } }
    ],
    bs: [
      { t: { id: "Tafsir bir-ra'yi seluruhnya haram.", ar: "" }, j: false, b: { id: "Yang mahmud boleh; yang madzmum haram.", ar: "" } },
      { t: { id: "Doa Nabi ﷺ untuk Ibnu 'Abbas dijadikan dalil bolehnya tafsir bir-ra'yi mahmud.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Tafsir Fakhruddin ar-Razi selesai ditulis sendiri hingga akhir Al-Qur'an.", ar: "" }, j: false, b: { id: "Sampai Al-Anbiya', dilanjutkan al-Khuwayyi dan al-Qamuli.", ar: "" } },
      { t: { id: "Az-Zamakhsyari termasuk imam bahasa yang bermazhab Mu'tazilah.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Ad-Durr al-Mantsur adalah ringkasan tafsir Turjuman al-Qur'an.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Perkataan tabi'in didahulukan atas perkataan sahabat dalam tafsir.", ar: "" }, j: false, b: { id: "Tabi'in dirujuk setelah Al-Qur'an, Sunnah, dan sahabat.", ar: "" } }
    ],
    jodoh: [
      { a: { id: "Jami' al-Bayan", ar: "" }, b: { id: "Ath-Thabari", ar: "" } },
      { a: { id: "Tafsir al-Qur'an al-'Azhim", ar: "" }, b: { id: "Ibnu Katsir", ar: "" } },
      { a: { id: "Ad-Durr al-Mantsur", ar: "" }, b: { id: "As-Suyuthi", ar: "" } },
      { a: { id: "Adhwa' al-Bayan", ar: "" }, b: { id: "Asy-Syinqithi", ar: "" } },
      { a: { id: "Al-Kasysyaf", ar: "" }, b: { id: "Az-Zamakhsyari", ar: "" } },
      { a: { id: "Mafatih al-Ghaib", ar: "" }, b: { id: "Fakhruddin ar-Razi", ar: "" } }
    ],
    urut: { t: { id: "Urutkan sumber tafsir bil-ma'tsur sesuai urutan rujukannya.", ar: "" }, item: [
      { id: "Al-Qur'an", ar: "" }, { id: "Sunnah Nabi ﷺ", ar: "" }, { id: "Perkataan sahabat", ar: "" }, { id: "Perkataan tabi'in", ar: "" } ] },
    pilah: { t: { id: "Pilah: kitab tafsir BIL-MA'TSUR atau BIR-RA'YI MADZMUM?", ar: "" }, kategori: [{ id: "Bil-ma'tsur", ar: "" }, { id: "Bir-ra'yi madzmum", ar: "" }], item: [
      { t: { id: "Jami' al-Bayan", ar: "" }, k: 0 }, { t: { id: "Tafsir Ibnu Katsir", ar: "" }, k: 0 }, { t: { id: "Ad-Durr al-Mantsur", ar: "" }, k: 0 }, { t: { id: "Adhwa' al-Bayan", ar: "" }, k: 0 },
      { t: { id: "Al-Kasysyaf", ar: "" }, k: 1 }, { t: { id: "Mafatih al-Ghaib", ar: "" }, k: 1 }
    ] },
    isian: [
      { t: { id: "Al-Bulqini: \"Aku mengeluarkan i'tizal dari Al-Kasysyaf dengan ______.\"", ar: "" }, j: { id: "penjepit", ar: "المناقيش" }, x: [{ id: "pena", ar: "" }, { id: "timbangan", ar: "" }, { id: "saringan", ar: "" }] },
      { t: { id: "Al-qur' bisa bermakna haidh atau ______.", ar: "" }, j: { id: "suci", ar: "الطهر" }, x: [{ id: "nifas", ar: "" }, { id: "'iddah", ar: "" }, { id: "talak", ar: "" }] }
    ]
  }
});
