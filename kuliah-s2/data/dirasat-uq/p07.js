/* Ulumul Qur'an 2 (Dirasat fi 'Ulum al-Qur'an al-Karim) — Pertemuan 7: Al-Wahy */
Kuliah.pertemuan("dirasat-uq", {
  no: 7, motif: "sanad", motifOpt: { items: ["الله", "جبريل", "محمد ﷺ", "الصحابة"], big: "الوحي", lbl: "الوحي" }, tema: 4, durasi: 30,
  bab: { id: "Al-Wahy", ar: "الوحي" },
  judul: { id: "Wahyu: Makna, Jenis, Cara Turunnya, dan Bukti Terjadinya", ar: "الوحي: تعريفه وأنواعه وكيفيته وأدلة وقوعه" },
  ringkas: {
    id: "Makna **wahyu secara bahasa** (pemberitahuan yang cepat dan tersembunyi) beserta **enam bentuknya** dalam Al-Qur'an; makna **syar'i** dan perbedaannya dengan makna bahasa; **empat jenis wahyu syar'i** (mimpi, kalam langsung, ilham di hati, melalui Jibril); cara Allah mewahyukan kepada malaikat dan kepada rasul-Nya; **dua keadaan Jibril datang** kepada Nabi ﷺ (seperti gemerincing lonceng dengan tanda-tanda beratnya, dan menjelma manusia); serta dalil kemungkinan dan terjadinya wahyu dari Al-Qur'an, Sunnah, dan akal.",
    ar: "تعريف الوحي لغة وأنواعه الستة، وتعريفه شرعًا وأنواعه الأربعة، وكيفية الوحي إلى الملائكة وإلى الرسل، وحالتا وحي الملك إلى الرسول ﷺ، وأدلة إمكان الوحي ووقوعه."
  },
  tujuan: [
    { id: "Mendefinisikan wahyu secara bahasa dan menyebut enam bentuknya beserta ayatnya.", ar: "تعريف الوحي لغة وذكر أنواعه الستة." },
    { id: "Menjelaskan makna syar'i wahyu, batasan-batasannya, dan bedanya dengan makna bahasa.", ar: "بيان معنى الوحي شرعًا والفرق بينه وبين المعنى اللغوي." },
    { id: "Menyebut empat jenis wahyu syar'i, membedakan wahyu jali dan khafi.", ar: "ذكر أنواع الوحي الشرعي والتفريق بين الجلي والخفي." },
    { id: "Menjelaskan dua keadaan Jibril mendatangi Nabi ﷺ dan tanda-tanda beratnya wahyu.", ar: "بيان حالتي وحي الملك إلى الرسول ﷺ." },
    { id: "Mengemukakan dalil kemungkinan dan terjadinya wahyu.", ar: "ذكر أدلة إمكان الوحي ووقوعه." }
  ],
  isi: [
    { t: "pembuka", id: "Pertemuan ketujuh membahas **al-wahy** — dasar seluruh ilmu Al-Qur'an, karena Al-Qur'an sampai kepada kita melalui wahyu.", ar: "المحاضرة السابعة: الوحي." },
    { t: "definisi", judul: { id: "Al-Wahy", ar: "الوحي" },
      lughah: { id: "**Pemberitahuan secara tersembunyi** (*i'lam fi khafa'*). Al-Harrali: menyampaikan makna ke dalam jiwa secara tersembunyi. Al-Azhari: isyarat dan ima'; tulisan juga disebut wahyu. Ar-Raghib: isyarat yang cepat. Ada yang berkata: ucapan dengan simbol dan sindiran. Ibnu Taimiyah: **pemberitahuan cepat yang tersembunyi, baik saat terjaga maupun tidur.** Kesimpulannya: **pemberitahuan yang tersembunyi, cepat, dan khusus bagi yang dituju sehingga tersembunyi dari selainnya.**", ar: "هو الإعلام الخفي السريع الخاص بمن يوجه إليه بحيث يخفى على غيره." },
      istilah: { id: "Sebagian mendefinisikan dengan **yang diwahyukan**: *kalam Allah yang diturunkan kepada salah seorang nabi-Nya* / *apa yang Allah turunkan kepada para nabi berupa kabar gaib dan syariat*. Sebagian dengan **proses mewahyukan**: ***pemberitahuan Allah kepada salah seorang nabi-Nya tentang hukum syar'i atau semisalnya***.", ar: "هو إعلام الله لأحد أنبيائه بحكم شرعي أو نحوه." } },
    { t: "tabel", judul: { id: "Enam bentuk wahyu secara bahasa dalam Al-Qur'an", ar: "أنواع الوحي بالمعنى اللغوي" }, kolom: [{ id: "Bentuk", ar: "" }, { id: "Ayat", ar: "" }], baris: [
      [{ id: "**Ilham fitri** kepada manusia yang bersih fitrahnya", ar: "الإلهام الفطري للإنسان" }, { id: "{وَأَوْحَيْنَا إِلَىٰ أُمِّ مُوسَىٰ أَنْ أَرْضِعِيهِ} (Al-Qashash: 7) — Kami mengilhamkannya", ar: "" }],
      [{ id: "**Ilham naluri** kepada hewan", ar: "الإلهام الغريزي للحيوان" }, { id: "{وَأَوْحَىٰ رَبُّكَ إِلَى النَّحْلِ أَنِ اتَّخِذِي مِنَ الْجِبَالِ بُيُوتًا} (An-Nahl: 68)", ar: "" }],
      [{ id: "**Perintah kauni** kepada benda mati", ar: "الأمر الكوني للجمادات" }, { id: "{وَأَوْحَىٰ فِي كُلِّ سَمَاءٍ أَمْرَهَا} (Fushshilat: 12)", ar: "" }],
      [{ id: "Perintah Allah kepada **malaikat**", ar: "ما يلقيه الله إلى ملائكته" }, { id: "{إِذْ يُوحِي رَبُّكَ إِلَى الْمَلَائِكَةِ أَنِّي مَعَكُمْ فَثَبِّتُوا الَّذِينَ آمَنُوا} (Al-Anfal: 12)", ar: "" }],
      [{ id: "**Isyarat cepat** dengan anggota badan", ar: "الإشارة السريعة بجارحة" }, { id: "Zakariya: {فَأَوْحَىٰ إِلَيْهِمْ أَن سَبِّحُوا بُكْرَةً وَعَشِيًّا} (Maryam: 11)", ar: "" }],
      [{ id: "**Bisikan setan**", ar: "وسوسة الشيطان" }, { id: "{وَإِنَّ الشَّيَاطِينَ لَيُوحُونَ إِلَىٰ أَوْلِيَائِهِمْ} (Al-An'am: 121) — membisikkan", ar: "" }]
    ] },
    { t: "poin", judul: { id: "Batasan definisi syar'i \"pemberitahuan Allah kepada salah seorang nabi-Nya dengan hukum syar'i\"", ar: "شرح قيود التعريف الشرعي" }, item: [
      { id: "**\"Pemberitahuan\"** — mencakup semua jenis wahyu syar'i.", ar: "قولهم هو إعلام: فيشمل أنواع الوحي بمعناه الشرعي." },
      { id: "**\"Dari Allah\"** — membatasi wahyu syar'i hanya dari Allah.", ar: "فيه قصر للوحي الشرعي بأنه وحي من الله لا غير." },
      { id: "**\"Kepada salah seorang nabi-Nya\"** — membatasinya pada para nabi.", ar: "قصر الوحي على الأنبياء." },
      { id: "**\"Dengan hukum syar'i atau semisalnya\"** — menjelaskan isinya: hukum perintah/larangan, atau perkara gaib seperti kisah dan kabar.", ar: "فيدخل فيها الأمور الغيبية كالقصص والأخبار." },
      { id: "**Beda dengan makna bahasa**: perbedaan **umum dan khusus** — bahasa umum, syariat khusus.", ar: "هو فرق بين عام في اللغة وخاص في الشرع." }
    ] },

    { t: "judul", id: "Empat Jenis Wahyu Syar'i", ar: "أنواع الوحي الشرعي" },
    { t: "akordion", item: [
      { judul: { id: "1. Mimpi (wahyu dalam tidur)", ar: "ما يكون منامًا" }, id: "**Jenis pertama yang dialami Nabi ﷺ** — 'Aisyah: *\"Wahyu pertama yang dimulai kepada Rasulullah ﷺ adalah mimpi yang benar dalam tidur\"* (Al-Bukhari & Muslim). **Tidak ada Al-Qur'an yang turun melalui mimpi.** Ada yang menyebut hadits turunnya Al-Kautsar: Nabi ﷺ tertidur sejenak lalu mengangkat kepala tersenyum — *\"Baru saja turun kepadaku sebuah surah\"*; **yang shahih**: \"tidur sejenak\" itu adalah **keadaan beliau saat menerima wahyu**, menyerupai kantuk tetapi bukan tidur.", ar: "أول ما بدئ به رسول الله ﷺ من الوحي الرؤيا الصالحة في النوم." },
      { judul: { id: "2. Kalam langsung antara hamba dan Rabbnya", ar: "ما كان مكالمة بين العبد وربه" }, id: "Seperti Musa: {وَكَلَّمَ اللَّهُ مُوسَىٰ تَكْلِيمًا} (An-Nisa': 164); {وَلَمَّا جَاءَ مُوسَىٰ لِمِيقَاتِنَا وَكَلَّمَهُ رَبُّهُ} (Al-A'raf: 143) — pembicaraan langsung.", ar: "" },
      { judul: { id: "3. Ilham yang Allah tanamkan di hati nabi sebagai ilmu dharuri", ar: "ما يكون إلهامًا يقذفه الله في قلب النبي" }, id: "Hadits Ibnu Mas'ud: *\"Sesungguhnya Ruhul Qudus meniupkan ke dalam hatiku bahwa suatu jiwa tidak akan mati hingga sempurna rezekinya; maka bertakwalah kepada Allah dan perbaguslah dalam mencari.\"*", ar: "إن روح القدس نفث في روعي..." },
      { judul: { id: "4. Melalui perantara malaikat wahyu, Jibril — wahyu jali", ar: "ما يكون بواسطة أمين الوحي جبريل" }, id: "Jenis yang **paling masyhur dan paling banyak**, disebut **wahyu jali**; tiga jenis sebelumnya **wahyu khafi**. **Al-Qur'an turun dengan jenis ini**: {نَزَلَ بِهِ الرُّوحُ الْأَمِينُ ۝ عَلَىٰ قَلْبِكَ لِتَكُونَ مِنَ الْمُنذِرِينَ ۝ بِلِسَانٍ عَرَبِيٍّ مُّبِينٍ} (Asy-Syu'ara': 193–195); {قُلْ نَزَّلَهُ رُوحُ الْقُدُسِ مِن رَّبِّكَ بِالْحَقِّ} (An-Nahl: 102).", ar: "وهو المصطلح عليه بالوحي الجلي، وما قبله من الأنواع وحي خفي." }
    ] },

    { t: "judul", id: "Cara Allah Mewahyukan", ar: "كيفية الوحي" },
    { t: "sub", id: "Kepada para malaikat", ar: "كيفية وحي الله إلى الملائكة" },
    { t: "p", id: "{إِذْ يُوحِي رَبُّكَ إِلَى الْمَلَائِكَةِ أَنِّي مَعَكُمْ} — di Badar; {وَإِذْ قَالَ رَبُّكَ لِلْمَلَائِكَةِ إِنِّي جَاعِلٌ فِي الْأَرْضِ خَلِيفَةً} — di awal penciptaan.", ar: "" },
    { t: "hadits", ar: "إِذَا قَضَى اللَّهُ الْأَمْرَ فِي السَّمَاءِ ضَرَبَتِ الْمَلَائِكَةُ بِأَجْنِحَتِهَا خُضْعَانًا لِقَوْلِهِ، كَأَنَّهُ سِلْسِلَةٌ عَلَى صَفْوَانٍ، فَإِذَا فُزِّعَ عَنْ قُلُوبِهِمْ قَالُوا: مَاذَا قَالَ رَبُّكُمْ؟ قَالُوا لِلَّذِي قَالَ: الْحَقَّ، وَهُوَ الْعَلِيُّ الْكَبِيرُ", id: "\"Bila Allah memutuskan suatu urusan di langit, para malaikat mengepakkan sayapnya tunduk kepada firman-Nya, seakan bunyi rantai di atas batu licin. Ketika rasa takut telah hilang dari hati mereka, mereka bertanya: 'Apa yang difirmankan Rabb kalian?' Mereka menjawab: 'Yang haq, dan Dia Mahatinggi lagi Mahabesar.'\"", src: "Al-Bukhari, dari Abu Hurairah" },
    { t: "p", id: "Hadits **an-Nawwas bin Sam'an**: bila Allah berfirman dengan wahyu, langit-langit bergetar hebat karena takut kepada Allah; penghuni langit pingsan dan sujud; **yang pertama mengangkat kepala adalah Jibril**, Allah berbicara kepadanya dengan wahyu yang Ia kehendaki; Jibril melewati malaikat tiap langit yang bertanya \"Apa yang difirmankan Rabb kita, wahai Jibril?\" — \"Yang haq, dan Dia Mahatinggi lagi Mahabesar\"; hingga Jibril membawa wahyu ke tempat yang Allah perintahkan. **Maka jelas: Al-Qur'an adalah kalam Allah yang Jibril dengar dari Rabbnya lalu ia sampaikan kepada Nabi ﷺ sebagaimana ia dengar** — {وَإِنَّكَ لَتُلَقَّى الْقُرْآنَ مِن لَّدُنْ حَكِيمٍ عَلِيمٍ} (An-Naml: 6). Nabi ﷺ dan Jibril tidak punya wewenang mengubahnya, hanya menyampaikan: {قُلْ مَا يَكُونُ لِي أَنْ أُبَدِّلَهُ مِن تِلْقَاءِ نَفْسِي ۖ إِنْ أَتَّبِعُ إِلَّا مَا يُوحَىٰ إِلَيَّ} (Yunus: 15).", ar: "" },
    { t: "sub", id: "Kepada para rasul", ar: "كيفية وحي الله إلى رسله" },
    { t: "p", id: "**Tanpa perantara malaikat**: lewat mimpi, kalam langsung, atau ilham (tiga jenis di atas). **Melalui malaikat**: ulama banyak membahasnya — apakah malaikat melepaskan sifat malaikatnya agar dipahami rasul manusia, atau rasul naik melampaui sifat manusiawinya. Yang tampak dari Sunnah: **sifat manusiawi Nabi ﷺ tidak berubah**, tetapi ada keadaan tertentu yang menimpa beliau saat wahyu; sementara malaikat diberi kemampuan menjelma dan kecepatan gerak berbeda dengan manusia.", ar: "والذي يظهر في السنة أن النبي ﷺ لا تتغير صفته البشرية." },

    { t: "judul", id: "Dua Keadaan Jibril Mendatangi Nabi ﷺ", ar: "حالتا وحي الملك إلى الرسول ﷺ" },
    { t: "banding", kiri: { judul: { id: "Seperti gemerincing lonceng", ar: "مثل صلصلة الجرس" }, poin: [
        { id: "*Shalshalah al-jaras*: bunyi besi beradu, lalu dipakai untuk setiap dentang yang bergema", ar: "" },
        { id: "**Paling berat** bagi beliau — *\"…dan itulah yang paling berat bagiku\"* (Al-Bukhari)", ar: "وهو أشده علي" } ] },
      kanan: { judul: { id: "Menjelma menjadi laki-laki", ar: "في صورة رجل" }, poin: [
        { id: "*\"Kadang malaikat menjelma kepadaku sebagai seorang laki-laki, lalu berbicara kepadaku dan aku memahami apa yang ia katakan\"*", ar: "وأحيانًا يتمثل لي الملك رجلًا فيكلمني فأعي ما يقول" },
        { id: "Dalam rupa **Dihyah al-Kalbi**, dan rupa **a'rabi** dalam hadits yang masyhur", ar: "" } ] } },
    { t: "akordion", judul: { id: "Tanda-tanda yang menimpa Nabi ﷺ pada keadaan pertama", ar: "ما يعتري النبي ﷺ في الحالة الأولى" }, item: [
      { judul: { id: "Sangat berat", ar: "شدته عليه" }, id: "*\"Aku mendengar gemerincing, lalu aku diam ketika itu; tidak sekali pun aku diwahyui kecuali aku mengira jiwaku akan dicabut.\"*", ar: "فما من مرة يوحى إلي إلا ظننت أن نفسي تفيض." },
      { judul: { id: "Berkeringat deras walau di hari yang sangat dingin", ar: "العرق الشديد" }, id: "Zaid bin Tsabit: *\"Aku menulis wahyu untuk Rasulullah ﷺ; bila wahyu turun kepadanya, beliau diliputi buraha' (sangat payah) dan berkeringat seperti mutiara, lalu hilang darinya.\"*", ar: "أخذته برحاء شديدة وعرق عرقًا شديدًا مثل الجمان." },
      { judul: { id: "Tubuhnya menjadi sangat berat", ar: "ثقل جسمه" }, id: "'Aisyah: *\"Wahyu turun kepada Rasulullah ﷺ saat beliau di atas untanya, lalu unta itu menghentakkan lehernya ke tanah\"* karena beratnya.", ar: "فتضرب بجرانها." },
      { judul: { id: "Mendengkur seperti orang tidur", ar: "الغطيط" }, id: "Shafwan bin Ya'la (Al-Bukhari): ia memasukkan kepala ke bawah kain yang menaungi Nabi ﷺ — *\"wajah beliau memerah dan beliau mendengkur\"* — seperti pingsan, padahal bukan.", ar: "محمر الوجه وهو يغط." },
      { judul: { id: "Ada suara yang terdengar sahabat", ar: "دوي كدوي النحل" }, id: "'Umar (Ahmad): *\"Bila wahyu turun kepada Rasulullah ﷺ, terdengar di dekat wajahnya bunyi seperti dengungan lebah.\"*", ar: "يسمع عند وجهه دوي كدوي النحل." }
    ] },
    { t: "catatan", gaya: "info", id: "Modul menyebut keadaan-keadaan ini sebagai \"enam perkara\" pada tugas, tetapi dalam teks yang tersedia hanya lima yang tertulis (perkara kelima tidak tercantum). Silakan cek ke catatan perkuliahan/dosen untuk perkara yang hilang.", ar: "" },

    { t: "judul", id: "Kemungkinan dan Terjadinya Wahyu", ar: "إمكانية الوحي ووقوعه" },
    { t: "catatan", gaya: "faidah", judul: { id: "Dalil kemungkinan (dari penemuan modern)", ar: "دليل الإمكان" }, id: "Sebagian orang meragukan wahyu. Penulis membawakan dalil: **telepon genggam** memungkinkan berbicara dengan orang di ujung bumi, mendengar suaranya, bahkan melihat rupanya; televisi dan radio memindahkan suara dan gambar ke seluruh penjuru. **Jika Allah memampukan manusia melakukan itu, tidakkah Dia mampu mengutus malaikat membawa wahyu kepada Rasul-Nya ﷺ? Tentu, Dia Mahakuasa.**", ar: "أفلا يقدر سبحانه وتعالى على إرسال ملك بالوحي؟ بلى هو قادر." },
    { t: "banding", judul: { id: "Dalil terjadinya wahyu", ar: "أدلة وقوع الوحي" }, kiri: { judul: { id: "Al-Qur'an & Sunnah", ar: "من الكتاب والسنة" }, poin: [
        { id: "{وَمَا يَنطِقُ عَنِ الْهَوَىٰ ۝ إِنْ هُوَ إِلَّا وَحْيٌ يُوحَىٰ} (An-Najm: 3–4)", ar: "" },
        { id: "{وَمَا أَرْسَلْنَا مِن قَبْلِكَ مِن رَّسُولٍ إِلَّا نُوحِي إِلَيْهِ…} (Al-Anbiya': 25); {ذَٰلِكَ مِمَّا أَوْحَىٰ إِلَيْكَ رَبُّكَ مِنَ الْحِكْمَةِ} (Al-Isra': 39)", ar: "" },
        { id: "{إِنَّا أَوْحَيْنَا إِلَيْكَ كَمَا أَوْحَيْنَا إِلَىٰ نُوحٍ وَالنَّبِيِّينَ مِن بَعْدِهِ} (An-Nisa': 163) — engkau bukan rasul pertama, bahkan rasul terakhir", ar: "" },
        { id: "Hadits 'Aisyah tentang permulaan wahyu; hadits al-Harits bin Hisyam: *\"Bagaimana wahyu datang kepadamu?\"*", ar: "" } ] },
      kanan: { judul: { id: "Dalil akal", ar: "دليل عقلي" }, poin: [
        { id: "Kenabian dan kerasulan telah tetap; nabi itu **jujur dan ma'shum**", ar: "" },
        { id: "Orang jujur yang ma'shum mengabarkan bahwa ia diberi wahyu, maka **wajib dibenarkan**", ar: "" },
        { id: "Konsekuensinya: wahyu kepada Nabi ﷺ tetap terjadi. Sahabat dan semua yang hidup bersama beliau mengetahuinya; tidak ada yang mengingkari kecuali kaum **ladiniyyun** (sekuler) di masa belakangan", ar: "" } ] } },
    { t: "ringkasan", item: [
      { id: "Bahasa: pemberitahuan tersembunyi yang cepat dan khusus; enam bentuk: ilham fitri, naluri hewan, perintah kauni, kepada malaikat, isyarat, bisikan setan.", ar: "" },
      { id: "Syar'i: pemberitahuan Allah kepada salah seorang nabi-Nya dengan hukum syar'i atau semisalnya; beda dengan bahasa: umum–khusus.", ar: "" },
      { id: "Empat jenis: mimpi (pertama dialami, tanpa Al-Qur'an), kalam langsung (Musa), ilham di hati (Ruhul Qudus meniupkan), melalui Jibril (wahyu jali — Al-Qur'an).", ar: "" },
      { id: "Jibril datang seperti gemerincing lonceng (paling berat: keringat, berat badan, dengkur, dengung lebah) atau menjelma laki-laki (Dihyah, a'rabi).", ar: "" },
      { id: "Kemungkinan wahyu: analogi telepon; terjadinya: ayat, hadits, dan akal (nabi jujur lagi ma'shum).", ar: "" }
    ] }
  ],
  istilah: [
    { ar: "الوحي", latin: "al-wahy", id: "Wahyu", def: { id: "Bahasa: pemberitahuan tersembunyi dan cepat; syar'i: pemberitahuan Allah kepada nabi-Nya.", ar: "" } },
    { ar: "الوحي الجلي", latin: "al-wahy al-jali", id: "Wahyu jali", def: { id: "Wahyu melalui Jibril; dengannya Al-Qur'an turun.", ar: "" } },
    { ar: "الوحي الخفي", latin: "al-wahy al-khafi", id: "Wahyu khafi", def: { id: "Mimpi, kalam langsung, dan ilham di hati.", ar: "" } },
    { ar: "صلصلة الجرس", latin: "shalshalah al-jaras", id: "Gemerincing lonceng", def: { id: "Keadaan datangnya wahyu yang paling berat bagi Nabi ﷺ.", ar: "" } },
    { ar: "البرحاء", latin: "al-buraha'", id: "Buraha'", def: { id: "Sangat payah karena beratnya wahyu.", ar: "" } },
    { ar: "الغطيط", latin: "al-ghathith", id: "Ghathith", def: { id: "Dengkur seperti orang tidur saat menerima wahyu.", ar: "" } },
    { ar: "روح القدس", latin: "ruh al-qudus", id: "Ruhul Qudus", def: { id: "Jibril 'alaihis salam.", ar: "" } },
    { ar: "اللادينيون", latin: "al-ladiniyyun", id: "Kaum sekuler", def: { id: "Yang mengingkari wahyu di masa belakangan.", ar: "" } }
  ],
  latihan: {
    pg: [
      { q: { id: "{وَأَوْحَىٰ رَبُّكَ إِلَى النَّحْلِ} termasuk wahyu dalam makna bahasa berupa…", ar: "" }, o: [
        { id: "Ilham naluri kepada hewan", ar: "" }, { id: "Ilham fitri kepada manusia", ar: "" }, { id: "Perintah kauni kepada benda mati", ar: "" }, { id: "Isyarat cepat dengan anggota badan", ar: "" }], j: 0,
        b: { id: "Ilham gharizi: Allah mengilhamkan naluri kepada lebah.", ar: "" } },
      { q: { id: "Wahyu kepada ibu Musa agar menyusuinya termasuk…", ar: "" }, o: [
        { id: "Ilham fitri, bukan kenabian", ar: "" }, { id: "Wahyu jali melalui malaikat Jibril", ar: "" }, { id: "Kalam langsung dari Allah kepadanya", ar: "" }, { id: "Bisikan yang tidak diketahui sumbernya", ar: "" }], j: 0,
        b: { id: "Ilham fitri untuk manusia yang bersih fitrahnya; wahyu syar'i khusus para nabi.", ar: "" } },
      { q: { id: "{فَأَوْحَىٰ إِلَيْهِمْ أَن سَبِّحُوا بُكْرَةً وَعَشِيًّا} — wahyu Zakariya kepada kaumnya berupa…", ar: "" }, o: [
        { id: "Isyarat dengan anggota badan", ar: "" }, { id: "Tulisan di atas lembaran", ar: "" }, { id: "Ilham ke dalam hati mereka", ar: "" }, { id: "Perintah kauni dari Allah", ar: "" }], j: 0,
        b: { id: "Al-isyarah as-sari'ah bi jarihah.", ar: "" } },
      { q: { id: "Perbedaan makna bahasa dan syar'i wahyu adalah perbedaan…", ar: "" }, o: [
        { id: "Umum dan khusus", ar: "" }, { id: "Hakikat dan majaz", ar: "" }, { id: "Lafazh dan makna", ar: "" }, { id: "Mutlak dan muqayyad", ar: "" }], j: 0,
        b: { id: "Bahasa umum, syariat khusus.", ar: "" } },
      { q: { id: "Jenis wahyu pertama yang dialami Nabi ﷺ adalah…", ar: "" }, o: [
        { id: "Mimpi yang benar dalam tidur", ar: "" }, { id: "Jibril menjelma laki-laki", ar: "" }, { id: "Kalam langsung tanpa perantara", ar: "" }, { id: "Gemerincing lonceng di Gua Hira'", ar: "" }], j: 0,
        b: { id: "Hadits 'Aisyah (Al-Bukhari & Muslim).", ar: "" } },
      { q: { id: "Tentang hadits turunnya Al-Kautsar saat Nabi ﷺ \"tertidur sejenak\", yang shahih menurut modul…", ar: "" }, o: [
        { id: "Itu keadaan saat wahyu, bukan tidur", ar: "" }, { id: "Al-Kautsar memang turun melalui mimpi", ar: "" }, { id: "Itu ilham yang ditiupkan ke hati", ar: "" }, { id: "Hadits itu tidak ada asalnya", ar: "" }], j: 0,
        b: { id: "Tidak ada Al-Qur'an yang turun lewat mimpi.", ar: "" } },
      { q: { id: "Hadits \"Ruhul Qudus meniupkan ke dalam hatiku…\" adalah contoh wahyu jenis…", ar: "" }, o: [
        { id: "Ilham di hati nabi", ar: "" }, { id: "Mimpi yang benar", ar: "" }, { id: "Kalam langsung", ar: "" }, { id: "Jibril menjelma", ar: "" }], j: 0,
        b: { id: "Jenis ketiga: ilham dengan ilmu dharuri.", ar: "" } },
      { q: { id: "Al-Qur'an turun dengan jenis wahyu…", ar: "" }, o: [
        { id: "Jali, melalui Jibril", ar: "" }, { id: "Khafi, melalui ilham", ar: "" }, { id: "Khafi, melalui mimpi", ar: "" }, { id: "Kalam langsung tanpa malaikat", ar: "" }], j: 0,
        b: { id: "{نَزَلَ بِهِ الرُّوحُ الْأَمِينُ}.", ar: "" } },
      { q: { id: "Menurut hadits an-Nawwas, malaikat yang pertama mengangkat kepala setelah firman Allah adalah…", ar: "" }, o: [
        { id: "Jibril", ar: "" }, { id: "Mikail", ar: "" }, { id: "Israfil", ar: "" }, { id: "Malaikat maut", ar: "" }], j: 0,
        b: { id: "Allah lalu berbicara kepadanya dengan wahyu yang Ia kehendaki.", ar: "" } },
      { q: { id: "Hadits Zaid bin Tsabit tentang keringat seperti mutiara menunjukkan bahwa wahyu…", ar: "" }, o: [
        { id: "Sangat berat bagi Nabi ﷺ", ar: "" }, { id: "Hanya turun di musim panas", ar: "" }, { id: "Ditulis sebelum diucapkan", ar: "" }, { id: "Turun lewat mimpi beliau", ar: "" }], j: 0,
        b: { id: "Buraha' dan keringat deras walau di hari dingin.", ar: "" } },
      { q: { id: "Seseorang meragukan wahyu karena \"mustahil pesan sampai tanpa terlihat\". Dalil kemungkinan yang dipakai penulis adalah…", ar: "" }, o: [
        { id: "Telepon yang menyampaikan suara", ar: "" }, { id: "Ijma' para sahabat tentang wahyu", ar: "" }, { id: "Mukjizat terbelahnya bulan purnama", ar: "" }, { id: "Kisah Jibril dalam rupa Dihyah", ar: "" }], j: 0,
        b: { id: "Bila Allah memampukan manusia, tentu Dia lebih mampu.", ar: "" } },
      { q: { id: "Inti dalil akal tentang terjadinya wahyu adalah…", ar: "" }, o: [
        { id: "Nabi jujur dan ma'shum mengabarkannya", ar: "" }, { id: "Semua agama mengakui wahyu", ar: "" }, { id: "Al-Qur'an memakai bahasa Arab", ar: "" }, { id: "Sahabat menulis setiap wahyu", ar: "" }], j: 0,
        b: { id: "Yang jujur lagi ma'shum mengabarkan, maka wajib dibenarkan.", ar: "" } }
    ],
    bs: [
      { t: { id: "Bisikan setan juga disebut wahyu secara bahasa.", ar: "" }, j: true, b: { id: "{وَإِنَّ الشَّيَاطِينَ لَيُوحُونَ إِلَىٰ أَوْلِيَائِهِمْ}.", ar: "" } },
      { t: { id: "Wahyu syar'i bisa diberikan kepada selain nabi.", ar: "" }, j: false, b: { id: "Dibatasi pada para nabi.", ar: "" } },
      { t: { id: "Keadaan gemerincing lonceng adalah yang paling berat bagi Nabi ﷺ.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Saat menerima wahyu, sifat manusiawi Nabi ﷺ berubah menjadi malaikat.", ar: "" }, j: false, b: { id: "Sifat manusiawinya tidak berubah.", ar: "" } },
      { t: { id: "Jibril pernah datang dalam rupa Dihyah al-Kalbi.", ar: "" }, j: true, b: { id: "", ar: "" } },
      { t: { id: "Nabi ﷺ berwenang mengganti sebagian lafazh Al-Qur'an.", ar: "" }, j: false, b: { id: "{مَا يَكُونُ لِي أَنْ أُبَدِّلَهُ مِن تِلْقَاءِ نَفْسِي}.", ar: "" } }
    ],
    jodoh: [
      { a: { id: "Ibu Musa", ar: "" }, b: { id: "Ilham fitri", ar: "" } },
      { a: { id: "Lebah", ar: "" }, b: { id: "Ilham naluri", ar: "" } },
      { a: { id: "Langit", ar: "" }, b: { id: "Perintah kauni", ar: "" } },
      { a: { id: "Zakariya kepada kaumnya", ar: "" }, b: { id: "Isyarat", ar: "" } },
      { a: { id: "Musa di miqat", ar: "" }, b: { id: "Kalam langsung", ar: "" } },
      { a: { id: "Setan kepada walinya", ar: "" }, b: { id: "Bisikan", ar: "" } }
    ],
    urut: { t: { id: "Urutkan perjalanan wahyu menurut hadits an-Nawwas.", ar: "" }, item: [
      { id: "Allah berfirman dengan wahyu", ar: "" }, { id: "Langit bergetar, penghuninya sujud", ar: "" }, { id: "Jibril pertama mengangkat kepala", ar: "" }, { id: "Allah berbicara kepada Jibril", ar: "" }, { id: "Jibril melewati malaikat tiap langit", ar: "" }, { id: "Jibril menyampaikan ke tempat yang diperintahkan", ar: "" } ] },
    pilah: { t: { id: "Pilah: wahyu JALI atau KHAFI?", ar: "" }, kategori: [{ id: "Jali", ar: "" }, { id: "Khafi", ar: "" }], item: [
      { t: { id: "Jibril seperti gemerincing lonceng", ar: "" }, k: 0 }, { t: { id: "Jibril menjelma laki-laki", ar: "" }, k: 0 }, { t: { id: "Turunnya Al-Qur'an", ar: "" }, k: 0 },
      { t: { id: "Mimpi yang benar", ar: "" }, k: 1 }, { t: { id: "Kalam langsung kepada Musa", ar: "" }, k: 1 }, { t: { id: "Ruhul Qudus meniupkan ke hati", ar: "" }, k: 1 }
    ] },
    isian: [
      { t: { id: "'Umar: bila wahyu turun, terdengar di dekat wajah Nabi ﷺ bunyi seperti dengungan ______.", ar: "" }, j: { id: "lebah", ar: "النحل" }, x: [{ id: "angin", ar: "" }, { id: "lonceng", ar: "" }, { id: "air", ar: "" }] },
      { t: { id: "Al-Wahy secara bahasa: pemberitahuan secara ______.", ar: "" }, j: { id: "tersembunyi", ar: "خفاء" }, x: [{ id: "terang-terangan", ar: "" }, { id: "tertulis", ar: "" }, { id: "berulang", ar: "" }] }
    ]
  }
});
