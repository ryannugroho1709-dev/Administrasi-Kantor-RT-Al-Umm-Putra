/* Ulumul Qur'an 2 (Dirasat fi 'Ulum al-Qur'an al-Karim) — Pertemuan 11: Rasm al-Mushaf */
Kuliah.pertemuan("dirasat-uq", {
  no: 11, motif: "kaidah", motifOpt: { lbl: "رسم المصحف" }, tema: 4, durasi: 30,
  bab: { id: "Rasm al-Mushaf", ar: "رسم المصحف" },
  judul: { id: "Rasm Mushaf dan Enam Kaidahnya", ar: "رسم المصحف وقواعده الست" },
  ringkas: {
    id: "Definisi **rasm** (bahasa, istilah) dan **rasm 'Utsmani**; kaidah rasm adalah hasil penelitian atas tulisan sahabat dan **tidak selalu berlaku**, sehingga jalannya adalah **naql**. **Enam kaidah**: (1) **hadzf** — alif (isyarat, ikhtishar, iqtishar), ya', wawu, lam, nun; (2) **ziyadah** — alif, wawu, ya'; (3) **badal** — alif menjadi ya'/wawu, nun menjadi alif, ta' ta'nits (13 kata ditulis ta' terbuka); (4) **hamzah** — di awal, tengah, akhir kata; (5) **fashl dan washl** — 12 kata yang asalnya terpisah tetapi ditulis bersambung; (6) **kata dengan dua qira'at**.",
    ar: "تعريف الرسم والرسم العثماني، وقواعد رسم المصحف الست: الحذف، والزيادة، والبدل، والهمز، والفصل والوصل، وما فيه قراءتان."
  },
  tujuan: [
    { id: "Mendefinisikan rasm secara bahasa dan istilah serta rasm 'Utsmani.", ar: "" },
    { id: "Menyebut enam kaidah rasm mushaf.", ar: "" },
    { id: "Menjelaskan tiga jenis hadzf alif — terutama hadzf isyarah — beserta contohnya.", ar: "" },
    { id: "Memberi contoh ziyadah, badal, kaidah hamzah, dan kata yang ditulis bersambung.", ar: "" },
    { id: "Menjelaskan bagaimana rasm 'Utsmani menampung lebih dari satu qira'at.", ar: "" }
  ],
  isi: [
    { t: "pembuka", id: "Pertemuan kesebelas: **rasm mushaf** — cara penulisan kata-kata Al-Qur'an yang diridhai para sahabat pada masa 'Utsman.", ar: "المحاضرة الحادية عشرة: رسم المصحف." },
    { t: "definisi", judul: { id: "Ar-Rasm", ar: "الرسم" },
      lughah: { id: "**Bekas/jejak** (*al-atsar*); rasm segala sesuatu adalah bekasnya.", ar: "بمعنى الأثر، ورسم كل شيء أثره." },
      istilah: { id: "**Menggambarkan kata dengan huruf-huruf ejaannya, dengan memperhitungkan memulai dan berhenti padanya, agar bahasa yang diucapkan berubah menjadi jejak yang terlihat.** **Rasm 'Utsmani**: cara yang diridhai para sahabat pada masa 'Utsman dalam menulis kata dan huruf Al-Qur'an.", ar: "تصوير الكلمة بحروف هجائها بتقدير الابتداء بها والوقوف عليها." } },
    { t: "catatan", gaya: "tanbih", judul: { id: "Kaidah rasm tidak muththarid", ar: "قواعد غير مطردة" }, id: "Kaidah-kaidah ini disimpulkan ulama dengan **penelitian dan istiqra'** atas tulisan sahabat. Ia **tidak selalu berlaku** — dari setiap kaidah ada sejumlah kata yang keluar — **maka jalan penulisan mushaf adalah naql (penukilan) semata.**", ar: "وهذه القواعد غير مطردة... فطريق الكتابة للمصحف هو النقل وحده." },
    { t: "peta", ikon: "quran", pusat: { id: "Enam kaidah rasm", ar: "قواعد الرسم الست" }, cabang: [
      { id: "1. Hadzf", ar: "الحذف", sub: [{ id: "alif, ya', wawu, lam, nun", ar: "" }] },
      { id: "2. Ziyadah", ar: "الزيادة", sub: [{ id: "alif, wawu, ya'", ar: "" }] },
      { id: "3. Badal", ar: "البدل", sub: [{ id: "alif, nun, ta' ta'nits", ar: "" }] },
      { id: "4. Hamzah", ar: "الهمز", sub: [{ id: "awal, tengah, akhir", ar: "" }] },
      { id: "5. Fashl & washl", ar: "الفصل والوصل", sub: [{ id: "12 kata", ar: "" }] },
      { id: "6. Dua qira'at", ar: "ما فيه قراءتان", sub: [{ id: "satu rasm, beberapa bacaan", ar: "" }] }
    ] },

    { t: "judul", id: "Kaidah 1: Hadzf (Pembuangan)", ar: "قاعدة الحذف" },
    { t: "p", id: "Huruf yang dibuang di sebagian tempat ada lima: **alif, wawu, ya', lam, nun**.", ar: "الألف والواو والياء واللام والنون." },
    { t: "akordion", judul: { id: "Tiga jenis hadzf alif", ar: "حذف الألف" }, item: [
      { judul: { id: "1. Hadzf isyarah", ar: "حذف إشارة" }, id: "Alif dibuang sebagai **isyarat adanya qira'at lain tanpa alif**. {مَالِكِ يَوْمِ الدِّينِ} (Al-Fatihah: 4): 'Ashim dan al-Kisa'i membaca dengan alif, qari' tujuh lainnya tanpa alif — ditulis tanpa alif dengan alif kecil di atasnya. {وَإِن يَأْتُوكُمْ أُسَارَىٰ تُفَادُوهُمْ} (Al-Baqarah: 85): *usara* tanpa alif mengisyaratkan qira'at Hamzah *asra*; *tufaduhum* tanpa alif mengisyaratkan qira'at Ibnu Katsir, Abu 'Amr, Ibnu 'Amir, Hamzah, dan Khalaf: *tafduhum*.", ar: "" },
      { judul: { id: "2. Hadzf ikhtishar", ar: "حذف اختصار" }, id: "Membuang alif dari **jamak mudzakkar/mu'annats salim**, bila setelah alif tidak ada tasydid atau hamzah: {وَالصَّادِقِينَ}, {وَالذَّارِيَاتِ}, {وَالْحَافِظِينَ}.", ar: "" },
      { judul: { id: "3. Hadzf iqtishar", ar: "حذف اقتصار" }, id: "Dibuang pada **satu kata tertentu** tanpa kata-kata serupa di tempat lain: {وَلَوْ تَوَاعَدتُّمْ لَاخْتَلَفْتُمْ فِي الْمِيعَادِ} (Al-Anfal: 42), {الْقَهَّارُ} (Ar-Ra'd: 16).", ar: "" }
    ] },
    { t: "poin", judul: { id: "Dhabit pendekatan hadzf alif", ar: "ضوابط تقريبية" }, item: [
      { id: "Jamak mudzakkar salim dan yang disamakan dengannya, bila setelah alif tidak ada hamzah atau tasydid.", ar: "" },
      { id: "Jamak mu'annats salim: {الْبَيِّنَاتِ}, {الْمُؤْمِنَاتِ}, {ظُلُمَاتٍ}.", ar: "" },
      { id: "Wazan *fa''alin/fa''alun*: {قَوَّامِينَ}, {طَوَّافُونَ}, {الْخَرَّاصُونَ}.", ar: "" },
      { id: "Jamak manqush (kecuali yang dikecualikan): {وَالصَّابِئِينَ}, {طَاغِينَ}, {غَاوِينَ}.", ar: "" },
      { id: "Alif di tengah setelah lam atau di antara dua lam: {عَلَّامُ الْغُيُوبِ}, {ضَلَالٍ مُّبِينٍ}, {الْإِصْلَاحَ}.", ar: "" },
      { id: "Alif dari lafazh tanbih atau nida' yang tidak di akhir: هذا، هؤلاء.", ar: "" }
    ] },
    { t: "tabel", judul: { id: "Hadzf ya', wawu, lam, dan nun", ar: "حذف الياء والواو واللام والنون" }, kolom: [{ id: "Huruf", ar: "" }, { id: "Keadaan & contoh", ar: "" }], baris: [
      [{ id: "**Ya'** (4 keadaan)", ar: "الياء" }, { id: "Ya' sebagai rupa hamzah bersama ya' lain: {مُتَّكِئِينَ}, {الْمُسْتَهْزِئِينَ}; dua ya' tanpa rupa hamzah: {الْأُمِّيِّينَ}, {رَبَّانِيِّينَ}; ya' mutakallim: {وَاتَّقُونِ}, {وَأَطِيعُونِ}; akhir isim manqush saat rafa'/jarr: بَاغٍ، وَالٍ، وَاقٍ", ar: "" }],
      [{ id: "**Wawu** (3 keadaan)", ar: "الواو" }, { id: "Rupa hamzah dengan wawu setelahnya: {وَلَا يَئُودُهُ}, {تُؤْوِيهِ}; bersama wawu lain: {تَلْوُوا}, {فَأْوُوا}; mengikuti lafazh: {وَيَمْحُ اللَّهُ الْبَاطِلَ}, {سَنَدْعُ الزَّبَانِيَةَ}", ar: "" }],
      [{ id: "**Lam** (5 kata)", ar: "اللام" }, { id: "Bertemu lam lain: اللَّيْلِ، اللَّائِي، الَّتِي، اللَّاتِي، الَّذِي", ar: "" }],
      [{ id: "**Nun** (2 tempat)", ar: "النون" }, { id: "{فَنُجِّيَ مَن نَّشَاءُ} dan {وَكَذَٰلِكَ نُجِي الْمُؤْمِنِينَ} — nun kedua dibuang dan ditulis di atasnya", ar: "" }]
    ] },

    { t: "judul", id: "Kaidah 2: Ziyadah (Penambahan)", ar: "قاعدة الزيادة" },
    { t: "p", id: "Menetapkan huruf dalam kata yang **tidak dibaca saat washl maupun waqaf** (ziyadah hakiki); kadang dibaca saat waqaf saja. Hurufnya tiga: **alif, wawu, ya'**.", ar: "إثبات حرف في الكلمة لا يقرأ وصلًا ولا وقفًا." },
    { t: "akordion", item: [
      { judul: { id: "Alif (4 keadaan)", ar: "الألف" }, id: "(1) Setelah **wawu jama'ah** bila tidak bersambung dhamir: {آمَنُوا}, {وَكَفَرُوا}, {اعْدِلُوا}, {نَصَرُوا}, {اشْتَرَوْا}; (2) setelah **wawu asli** fi'il mudhari' mu'tal wawu: {يَدْعُوا}, {نَبْلُوَا}; (3) setelah **wawu tanda rafa'** jamak mudzakkar salim yang nunnya dibuang karena idhafah: {مُرْسِلُو النَّاقَةِ}, {كَاشِفُو الْعَذَابِ}, {مُّلَاقُوا}; (4) tempat-tempat lain: {نَبَؤُا}, {تَفْتَؤُا}, {امْرُؤٌا}, {أَتَوَكَّؤُا}.", ar: "" },
      { judul: { id: "Wawu", ar: "الواو" }, id: "Disepakati pada empat kata: يَا أُولِي، أُولُوا، أُولَاءِ، أُولَاتِ. Diperselisihkan pada {سَأُورِيكُمْ} dan {وَلَأُصَلِّبَنَّكُمْ} — **yang rajih ditambahkan**, dan pengamalannya tanpa menambah.", ar: "والراجح زيادتها... والعمل على عدم زيادتها." },
      { judul: { id: "Ya' (3 jenis)", ar: "الياء" }, id: "(1) Ada hamzah kasrah tanpa alif sebelumnya: {مِن نَّبَإِي الْمُرْسَلِينَ}, {أَفَإِين مَّاتَ}; (2) hamzah kasrah dengan alif sebelumnya — enam kata: تِلْقَاءِي، وَإِيتَاءِي، وَرَاءِي، آنَاءِي، اللَّائِي، بِلِقَاءِي; (3) tanpa hamzah kasrah dan alif — dua kata: {بِأَيِّيكُمُ الْمَفْتُونُ}, {بِأَيْيدٍ}.", ar: "" }
    ] },

    { t: "judul", id: "Kaidah 3: Badal (Penggantian)", ar: "قاعدة البدل" },
    { t: "tabel", judul: { id: "Huruf yang diganti", ar: "الحروف المبدلة" }, kolom: [{ id: "Asal", ar: "" }, { id: "Ditulis sebagai & contoh", ar: "" }], baris: [
      [{ id: "**Alif → ya'**", ar: "الألف ياءً" }, { id: "Alif yang asalnya ya' (هُدَاهُ asal هُدَى، هَوَاهُ asal هَوَى); kata ruba'i isim/fi'il: المَوْتَى، السَّلْوَى، فَتَرَدَّى; menyerupai yang asalnya ya': أَتَى، هُدَى، عَسَى، مُوسَى", ar: "" }],
      [{ id: "**Alif → wawu**", ar: "الألف واوًا" }, { id: "Untuk tafkhim bila asalnya wawu dan tidak di-idhafah-kan — empat kata muththarid: الصَّلَوٰة، الزَّكَوٰة، الحَيَوٰة، الرِّبَوٰا; empat tidak muththarid: بِالْغَدَوٰةِ، كَمِشْكَوٰةٍ، النَّجَوٰةِ، وَمَنَوٰةَ", ar: "" }],
      [{ id: "**Nun → alif**", ar: "النون ألفًا" }, { id: "Tanwin isim manshub tanpa ha' ta'nits dan bukan maqshur: حُكْمًا، عِلْمًا، مُتَّكَأً; nun taukid khafifah setelah fathah: {وَلَيَكُونًا مِّنَ الصَّاغِرِينَ}, {لَنَسْفَعًا بِالنَّاصِيَةِ}; kata **إِذًا**: {قَدْ ضَلَلْتُ إِذًا}, {وَإِذًا لَّا يَلْبَثُونَ}", ar: "" }],
      [{ id: "**Ta' ta'nits**", ar: "تاء التأنيث" }, { id: "Ditulis **ha'** pada isim dan fi'il: dibaca ta' saat washl, ha' saat waqaf — رَحْمَة، نِعْمَة، كَلِمَة: {رَحْمَةً مِّنْ عِندِهِ}", ar: "" }]
    ] },
    { t: "akordion", judul: { id: "13 kata yang ditulis dengan ta' terbuka", ar: "ثلاث عشرة كلمة بالتاء المفتوحة" }, item: [
      { judul: { id: "Rahmat, ni'mat, sunnat", ar: "رحمت، نعمت، سنت" }, id: "**Rahmat**: Al-Baqarah, Al-A'raf, Az-Zukhruf, Hud, Maryam, Ar-Rum. **Ni'mat**: Al-Baqarah, Ali 'Imran, Al-Ma'idah, Ibrahim, Fathir, Luqman, An-Nahl, Ath-Thur. **Sunnat**: Fathir, Al-Anfal, Ghafir.", ar: "" },
      { judul: { id: "Ibnat, syajarat, imra'at, qurrat, baqiyyat", ar: "" }, id: "**Ibnat**: At-Tahrim. **Syajarat**: Ad-Dukhan. **Imra'at**: Ali 'Imran, Yusuf, Al-Qashash, At-Tahrim. **Qurrat**: Al-Qashash. **Baqiyyat**: Hud.", ar: "" },
      { judul: { id: "Fithrat, la'nat, jannat, ma'shiyat, kalimat", ar: "" }, id: "**Fithrat**: Ar-Rum. **La'nat**: Ali 'Imran, An-Nur. **Jannat**: Al-Waqi'ah. **Ma'shiyat**: Al-Mujadilah. **Kalimat**: Al-An'am, Yunus, Ghafir.", ar: "" }
    ] },
    { t: "banding", kiri: { judul: { id: "Ditulis ha' (ة)", ar: "بالهاء" }, poin: [{ id: "Waqaf dengan ha', washl dengan ta'", ar: "" }] },
      kanan: { judul: { id: "Ditulis ta' terbuka (ت)", ar: "بالتاء المفتوحة" }, poin: [{ id: "Dibaca ta' saat washl, dan waqaf (karena kehabisan nafas) juga dengan ta'", ar: "" }] } },

    { t: "judul", id: "Kaidah 4: Hamzah", ar: "قاعدة الهمز" },
    { t: "tabel", judul: { id: "Rupa hamzah", ar: "صورة الهمزة" }, kolom: [{ id: "Letak", ar: "" }, { id: "Aturan & contoh", ar: "" }], baris: [
      [{ id: "**Awal kata**", ar: "أول الكلمة" }, { id: "Selalu di atas **alif**: kasrah di bawahnya (إِيَّاكَ), fathah di atasnya (أَنْعَمْتَ); juga saat washl (ادْعُوا) dan dhammah (أُولَٰئِكَ)", ar: "" }],
      [{ id: "**Tengah, sukun**", ar: "وسطها ساكنة" }, { id: "Ditulis dengan huruf **harakat sebelumnya**: dhammah → wawu (يُؤْفَكُ), fathah → alif (يَأْكُلُونَ), kasrah → ya' (بِئْرٍ)", ar: "" }],
      [{ id: "**Tengah, berharakat, sebelumnya sukun bukan alif**", ar: "" }, { id: "**Tidak diberi rupa**: الْمَشْأَمَةِ، الْأَفْئِدَةَ، مَسْئُولًا", ar: "" }],
      [{ id: "**Tengah, berharakat, sebelumnya alif sukun**", ar: "" }, { id: "Fathah: tanpa rupa (أَبْنَاءَنَا، نِسَاءَنَا); dhammah: wawu (أَبْنَاؤُكُمْ); kasrah: ya' (نِسَائِكُمْ)", ar: "" }],
      [{ id: "**Tengah, berharakat, sebelumnya berharakat**", ar: "" }, { id: "Fathah–fathah: alif (سَأَلَ); fathah–dhammah: wawu (مُؤَجَّلًا، الْفُؤَادَ); fathah–kasrah: ya' (خَاطِئَةٍ، السَّيِّئَةُ); dhammah–fathah: wawu (يَذْرَؤُكُمْ); dhammah–kasrah: ya' (سَنُقْرِئُكَ); dhammah–dhammah: wawu (بِرُءُوسِكُمْ); kasrah: selalu ya' (يَئِسَ، سُئِلَتْ، بَارِئِكُمْ)", ar: "" }],
      [{ id: "**Akhir kata**", ar: "آخرها" }, { id: "Ditulis dengan huruf **harakat sebelumnya** (اقْرَأْ، نَبِّئْ، ذَرَأَ، قُرِئَ، اللُّؤْلُؤُ، تَبُوءُ، الْمَلَأُ، امْرِئٍ، النَّبَإِ); **bila sebelumnya sukun, tidak diberi rupa** (دِفْءٌ، الْخَبْءَ، جَاءَ)", ar: "" }]
    ] },

    { t: "judul", id: "Kaidah 5: Fashl dan Washl", ar: "قاعدة الفصل والوصل" },
    { t: "p", id: "**Maushul**: kata yang bersambung dengan kata setelahnya dalam rasm; **mafshul**: yang terpisah. Kata yang **terpisah** boleh diwaqafkan dalam rangka mengajar, menguji (*ikhtibar*), atau terpaksa (*idhthirar*); kata yang **bersambung** tidak boleh diwaqafkan padanya, melainkan pada kata kedua.", ar: "فإذا كانت الكلمة مفصولة عن غيرها جاز الوقف عليها... أما إذا كانت موصولة بما بعدها لم يجز الوقف عليها." },
    { t: "tabel", judul: { id: "12 kata yang asalnya terpisah tetapi ditulis bersambung", ar: "اثنتا عشرة كلمة" }, kolom: [{ id: "Kata", ar: "" }, { id: "Asal", ar: "" }, { id: "Ayat", ar: "" }], baris: [
      [{ id: "أَلَّا", ar: "" }, { id: "أَنْ لَا", ar: "" }, { id: "{أَلَّا تَزِرُ وَازِرَةٌ وِزْرَ أُخْرَىٰ} (An-Najm: 38)", ar: "" }],
      [{ id: "مِمَّا", ar: "" }, { id: "مِنْ مَا", ar: "" }, { id: "{وَمِمَّا رَزَقْنَاهُمْ يُنفِقُونَ} (Al-Baqarah: 3)", ar: "" }],
      [{ id: "أَيْنَمَا", ar: "" }, { id: "أَيْنَ مَا", ar: "" }, { id: "{فَأَيْنَمَا تُوَلُّوا فَثَمَّ وَجْهُ اللَّهِ} (Al-Baqarah: 115)", ar: "" }],
      [{ id: "بِئْسَمَا", ar: "" }, { id: "بِئْسَ مَا", ar: "" }, { id: "{بِئْسَمَا خَلَفْتُمُونِي مِن بَعْدِي} (Al-A'raf: 150)", ar: "" }],
      [{ id: "لِكَيْلَا", ar: "" }, { id: "لِكَيْ لَا", ar: "" }, { id: "{لِكَيْلَا يَعْلَمَ مِن بَعْدِ عِلْمٍ شَيْئًا} (Al-Hajj: 5)", ar: "" }],
      [{ id: "وَيْكَأَنَّ", ar: "" }, { id: "وَيْ كَأَنَّ", ar: "" }, { id: "{وَيْكَأَنَّهُ لَا يُفْلِحُ الْكَافِرُونَ} (Al-Qashash: 82)", ar: "" }],
      [{ id: "أَلَّنْ", ar: "" }, { id: "أَنْ لَنْ", ar: "" }, { id: "{أَلَّن نَّجْمَعَ عِظَامَهُ} (Al-Qiyamah: 3)", ar: "" }],
      [{ id: "مِمَّنْ", ar: "" }, { id: "مِنْ مَنْ", ar: "" }, { id: "{وَمَنْ أَظْلَمُ مِمَّن مَّنَعَ مَسَاجِدَ اللَّهِ} (Al-Baqarah: 114)", ar: "" }],
      [{ id: "فِيمَ", ar: "" }, { id: "فِي مَا", ar: "" }, { id: "{قَالُوا فِيمَ كُنتُمْ} (An-Nisa': 97)", ar: "" }],
      [{ id: "نِعِمَّا", ar: "" }, { id: "نِعْمَ مَا", ar: "" }, { id: "{إِنَّ اللَّهَ نِعِمَّا يَعِظُكُم بِهِ} (An-Nisa': 58)", ar: "" }],
      [{ id: "يَبْنَؤُمَّ", ar: "" }, { id: "يَا ابْنَ أُمِّ", ar: "" }, { id: "{قَالَ يَبْنَؤُمَّ لَا تَأْخُذْ بِلِحْيَتِي} (Thaha: 94)", ar: "" }],
      [{ id: "كَأَنَّمَا", ar: "" }, { id: "كَأَنَّ مَا", ar: "" }, { id: "{كَأَنَّمَا يَصَّعَّدُ فِي السَّمَاءِ} (Al-An'am: 125)", ar: "" }]
    ] },

    { t: "judul", id: "Kaidah 6: Kata yang Memiliki Dua Qira'at", ar: "ما فيه قراءتان" },
    { t: "banding", kiri: { judul: { id: "Jenis 1: masuk kaidah sebelumnya", ar: "النوع الأول" }, poin: [
        { id: "**Hadzf**: مَلِكِ يَوْمِ الدِّينِ ditulis tanpa alif — 'Ashim, al-Kisa'i, Ya'qub, Khalaf membaca *Maliki*, lainnya *Maliki* tanpa alif", ar: "" },
        { id: "**Hamzah**: {وَأَنَّ عَلَيْهِ النَّشْأَةَ الْأُخْرَىٰ} (An-Najm: 47) ditulis dengan alif, padahal kaidahnya hamzah berharakat setelah sukun tanpa rupa — isyarat qira'at Ibnu Katsir dan Abu 'Amr *an-nasya'ah*", ar: "" },
        { id: "**Badal**: yang diperselisihkan jamak/tunggal ditulis ta' terbuka agar menampung dua qira'at — {غَيَابَتِ الْجُبِّ} (Nafi' dan Abu Ja'far jamak *ghayabat*), {آيَاتٌ لِّلسَّائِلِينَ} (Ibnu Katsir tunggal *ayat*)", ar: "" } ] },
      kanan: { judul: { id: "Jenis 2: rasm sebelum titik menampung beberapa qira'at", ar: "النوع الثاني" }, poin: [
        { id: "{قُلْ فِيهِمَا إِثْمٌ كَبِيرٌ} (Al-Baqarah: 219) — Hamzah & al-Kisa'i: *katsir*; lainnya *kabir*", ar: "" },
        { id: "{نُنشِزُهَا} — Ibnu 'Amir, 'Ashim, Hamzah, al-Kisa'i dengan zai; lainnya dengan ra' *nunsyiruha*", ar: "" },
        { id: "{فَتَبَيَّنُوا} — Hamzah, al-Kisa'i, Khalaf: *fatatsabbatu*", ar: "" },
        { id: "{يَقُصُّ الْحَقَّ} — Abu Ja'far, Nafi', Ibnu Katsir, 'Ashim dengan shad; lainnya *yaqdhi al-haqq*", ar: "" },
        { id: "{فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ} — Ya'qub: *ikhwatikum*", ar: "" } ] } },
    { t: "ringkasan", item: [
      { id: "Rasm: jejak; istilah: menggambarkan kata dengan huruf ejaannya; rasm 'Utsmani: cara yang diridhai sahabat masa 'Utsman. Kaidahnya tidak muththarid — jalannya naql.", ar: "" },
      { id: "Hadzf: alif (isyarah, ikhtishar, iqtishar), ya', wawu, lam (5 kata), nun (2 tempat).", ar: "" },
      { id: "Ziyadah: alif (4 keadaan), wawu (4 kata disepakati), ya' (3 jenis). Badal: alif → ya'/wawu, nun → alif, ta' ta'nits (13 kata ta' terbuka).", ar: "" },
      { id: "Hamzah ditulis mengikuti harakat; setelah sukun tanpa rupa. Fashl–washl: 12 kata ditulis bersambung.", ar: "" },
      { id: "Dua qira'at: lewat kaidah hadzf/hamzah/badal, atau rasm tanpa titik yang menampung beberapa bacaan.", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "الرسم العثماني", latin: "ar-rasm al-'utsmani", id: "Rasm 'Utsmani", def: { id: "Cara penulisan Al-Qur'an yang diridhai sahabat pada masa 'Utsman.", ar: "" } },
    { ar: "حذف الإشارة", latin: "hadzf al-isyarah", id: "Hadzf isyarah", def: { id: "Membuang alif sebagai isyarat ada qira'at lain tanpa alif.", ar: "" } },
    { ar: "حذف الاختصار", latin: "hadzf al-ikhtishar", id: "Hadzf ikhtishar", def: { id: "Membuang alif pada jamak salim.", ar: "" } },
    { ar: "حذف الاقتصار", latin: "hadzf al-iqtishar", id: "Hadzf iqtishar", def: { id: "Membuang alif pada satu kata tertentu saja.", ar: "" } },
    { ar: "البدل", latin: "al-badal", id: "Badal", def: { id: "Menulis satu huruf dengan rupa huruf lain.", ar: "" } },
    { ar: "الموصول والمفصول", latin: "al-maushul wal-mafshul", id: "Washl & fashl", def: { id: "Kata yang ditulis bersambung atau terpisah dari kata setelahnya.", ar: "" } },
    { ar: "مطردة", latin: "muththaridah", id: "Muththarid", def: { id: "Berlaku menyeluruh tanpa pengecualian; kaidah rasm tidak demikian.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "Mengapa jalan penulisan mushaf adalah naql semata?", ar: "" }, o: [
        { id: "Kaidahnya tidak muththarid", ar: "" }, { id: "Karena tidak ada kaidah sama sekali", ar: "" }, { id: "Karena sahabat menulis tanpa aturan", ar: "" }, { id: "Karena rasm berbeda tiap negeri", ar: "" }], j: 0,
        b: { id: "Kaidah hasil istiqra' dan banyak pengecualian.", ar: "" } },
      { q: { id: "Penulisan مَلِكِ يَوْمِ الدِّينِ tanpa alif adalah contoh…", ar: "" }, o: [
        { id: "Hadzf isyarah", ar: "" }, { id: "Hadzf ikhtishar", ar: "" }, { id: "Hadzf iqtishar", ar: "" }, { id: "Badal alif", ar: "" }], j: 0,
        b: { id: "Isyarat adanya qira'at tanpa alif.", ar: "" } },
      { q: { id: "{وَالصَّادِقِينَ} ditulis tanpa alif termasuk…", ar: "" }, o: [
        { id: "Hadzf ikhtishar pada jamak salim", ar: "" }, { id: "Hadzf isyarah karena qira'at lain", ar: "" }, { id: "Hadzf iqtishar pada satu kata", ar: "" }, { id: "Ziyadah pada jamak salim", ar: "" }], j: 0,
        b: { id: "Jamak mudzakkar salim tanpa tasydid atau hamzah setelah alif.", ar: "" } },
      { q: { id: "Lam dibuang dalam rasm bila bertemu lam lain, pada kata…", ar: "" }, o: [
        { id: "الَّذِي", ar: "" }, { id: "اللَّهُ", ar: "" }, { id: "الْقَوْل", ar: "" }, { id: "لِلَّه", ar: "" }], j: 0,
        b: { id: "Lima kata: الليل، اللائي، التي، اللاتي، الذي.", ar: "" } },
      { q: { id: "Alif yang ditambahkan setelah wawu jama'ah pada {آمَنُوا} termasuk kaidah…", ar: "" }, o: [
        { id: "Ziyadah", ar: "" }, { id: "Badal", ar: "" }, { id: "Hadzf", ar: "" }, { id: "Hamzah", ar: "" }], j: 0,
        b: { id: "Ziyadah alif, keadaan pertama.", ar: "" } },
      { q: { id: "Kata الصَّلَوٰة ditulis dengan wawu karena…", ar: "" }, o: [
        { id: "Tafkhim dan asalnya wawu", ar: "" }, { id: "Isyarat qira'at lain", ar: "" }, { id: "Ia jamak mudzakkar salim", ar: "" }, { id: "Hamzahnya berharakat dhammah", ar: "" }], j: 0,
        b: { id: "Badal alif ke wawu: shalah, zakah, hayah, riba.", ar: "" } },
      { q: { id: "{لَنَسْفَعًا بِالنَّاصِيَةِ} ditulis dengan alif karena…", ar: "" }, o: [
        { id: "Nun taukid khafifah ditulis alif", ar: "" }, { id: "Tanwin isim manshub", ar: "" }, { id: "Alif zaidah setelah wawu", ar: "" }, { id: "Isyarat qira'at syadzdzah", ar: "" }], j: 0,
        b: { id: "Badal nun menjadi alif.", ar: "" } },
      { q: { id: "Kata \"rahmat\" ditulis dengan ta' terbuka antara lain di surah…", ar: "" }, o: [
        { id: "Maryam", ar: "" }, { id: "Al-Fatihah", ar: "" }, { id: "Yasin", ar: "" }, { id: "Al-Mulk", ar: "" }], j: 0,
        b: { id: "Al-Baqarah, Al-A'raf, Az-Zukhruf, Hud, Maryam, Ar-Rum.", ar: "" } },
      { q: { id: "Hamzah di tengah kata yang sukun dan sebelumnya kasrah, seperti بِئْرٍ, ditulis di atas…", ar: "" }, o: [
        { id: "Huruf ya'", ar: "" }, { id: "Huruf alif", ar: "" }, { id: "Huruf wawu", ar: "" }, { id: "Tanpa rupa", ar: "" }], j: 0,
        b: { id: "Ditulis dengan huruf harakat sebelumnya.", ar: "" } },
      { q: { id: "Hamzah di akhir kata yang sebelumnya sukun, seperti دِفْءٌ, ditulis…", ar: "" }, o: [
        { id: "Tanpa rupa", ar: "" }, { id: "Di atas alif", ar: "" }, { id: "Di atas wawu", ar: "" }, { id: "Di atas ya'", ar: "" }], j: 0,
        b: { id: "Hamzah mutatharrifah setelah sukun tidak diberi rupa.", ar: "" } },
      { q: { id: "Seorang qari' berhenti pada kata أَيْ dalam {فَأَيْنَمَا تُوَلُّوا}. Menurut kaidah washl…", ar: "" }, o: [
        { id: "Tidak boleh, waqaf pada kata kedua", ar: "" }, { id: "Boleh, karena asalnya terpisah", ar: "" }, { id: "Boleh hanya saat ikhtibar", ar: "" }, { id: "Wajib berhenti di sana", ar: "" }], j: 0,
        b: { id: "Kata maushul tidak boleh diwaqafkan pada bagian pertamanya.", ar: "" } },
      { q: { id: "Penulisan {غَيَابَتِ الْجُبِّ} dengan ta' terbuka bertujuan…", ar: "" }, o: [
        { id: "Menampung qira'at jamak dan tunggal", ar: "" }, { id: "Membedakannya dari kata rahmah", ar: "" }, { id: "Menandakan waqaf dengan ha'", ar: "" }, { id: "Isyarat bahwa ia mansukh", ar: "" }], j: 0,
        b: { id: "Nafi' dan Abu Ja'far membaca jamak.", ar: "" } }
    ],
    bs: [
      { t: { id: "Rasm secara bahasa bermakna jejak.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Kaidah rasm mushaf berlaku menyeluruh tanpa pengecualian.", ar: "" }, j: false, b: { id: "Tidak muththarid.", ar: "" } },
      { t: { id: "Penambahan wawu pada {سَأُورِيكُمْ}: yang rajih ditambah, tetapi pengamalannya tanpa menambah.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Kata yang ditulis ha' dibaca ta' saat waqaf.", ar: "" }, j: false, b: { id: "Waqaf dengan ha', washl dengan ta'.", ar: "" } },
      { t: { id: "{إِثْمٌ كَبِيرٌ} juga dibaca katsir oleh Hamzah dan al-Kisa'i.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Hamzah di awal kata selalu ditulis di atas atau di bawah alif.", ar: "" }, j: true, b: { id: "", ar: "" } }
    ],
    jodoh: [
      { a: { id: "أَلَّا", ar: "" }, b: { id: "أَنْ لَا", ar: "" } },
      { a: { id: "مِمَّنْ", ar: "" }, b: { id: "مِنْ مَنْ", ar: "" } },
      { a: { id: "نِعِمَّا", ar: "" }, b: { id: "نِعْمَ مَا", ar: "" } },
      { a: { id: "يَبْنَؤُمَّ", ar: "" }, b: { id: "يَا ابْنَ أُمِّ", ar: "" } },
      { a: { id: "وَيْكَأَنَّ", ar: "" }, b: { id: "وَيْ كَأَنَّ", ar: "" } },
      { a: { id: "فِيمَ", ar: "" }, b: { id: "فِي مَا", ar: "" } }
    ],
    urut: { t: { id: "Urutkan enam kaidah rasm sebagaimana disebut ulama.", ar: "" }, item: [
      { id: "Hadzf", ar: "" }, { id: "Ziyadah", ar: "" }, { id: "Badal", ar: "" }, { id: "Hamzah", ar: "" }, { id: "Fashl dan washl", ar: "" }, { id: "Yang memiliki dua qira'at", ar: "" } ] },
    pilah: { t: { id: "Pilah contoh: kaidah HADZF, ZIYADAH, atau BADAL?", ar: "" }, kategori: [{ id: "Hadzf", ar: "" }, { id: "Ziyadah", ar: "" }, { id: "Badal", ar: "" }], item: [
      { t: { id: "وَالذَّارِيَاتِ tanpa alif", ar: "" }, k: 0 }, { t: { id: "وَاتَّقُونِ tanpa ya'", ar: "" }, k: 0 },
      { t: { id: "أُولُوا dengan wawu", ar: "" }, k: 1 }, { t: { id: "بِأَيْيدٍ", ar: "" }, k: 1 },
      { t: { id: "الزَّكَوٰة dengan wawu", ar: "" }, k: 2 }, { t: { id: "إِذًا dengan alif", ar: "" }, k: 2 }, { t: { id: "مُوسَى dengan ya'", ar: "" }, k: 2 }
    ] },
    isian: [
      { t: { id: "Kata yang ditulis dengan ta' terbuka berjumlah ______ kata.", ar: "" }, j: { id: "tiga belas", ar: "ثلاث عشرة" }, x: [{ id: "dua belas", ar: "" }, { id: "sepuluh", ar: "" }, { id: "lima", ar: "" }] },
      { t: { id: "Huruf yang dibuang dalam kaidah hadzf ada ______.", ar: "" }, j: { id: "lima", ar: "خمسة" }, x: [{ id: "tiga", ar: "" }, { id: "enam", ar: "" }, { id: "empat", ar: "" }] }
    ]
  }
});
