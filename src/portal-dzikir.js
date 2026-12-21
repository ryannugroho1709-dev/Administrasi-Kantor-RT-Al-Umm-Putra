// ═══════════════════════════════════════════════════════════
//  PORTAL SANTRI — 🌅 DZIKIR PAGI & PETANG + 📿 TASBIH
//  Isi & cara kerja DISALIN dari aplikasi Kesantrian (Kesantrian RT Putra AL UMM - DEV) supaya sama persis;
//  yang disesuaikan hanya warna (ikut tema jenjang), dialog bertema, hiasan, dan sambungan ke Mutaba'ah.
//  Kemajuan disimpan di HP (localStorage) — tidak memakai database. Bangun ulang: alat bangun-dzikir.js.
// ═══════════════════════════════════════════════════════════
function qs(id) { return document.getElementById(id); }
function escH(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function dzAdmin() { return false; }
function dzKelola() {}
function dzMuatServer() {}
function dzHalaman() { const l = document.getElementById("lapis"); return l && l.classList.contains("buka") ? document.getElementById("page-dzikir") : null; }
function dzGulirAtas() { const l = document.getElementById("lembar"); if (l) l.scrollTop = 0; }

var DZIKIR_DATA = [
  { id: 'taawudz', w: 'ps', ul: 1, judul: "Ta'awudz", sumber: 'Pembuka bacaan',
    ar: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
    lt: "A'ūdzu billāhi minasy-syaithānir-rajīm.", ti: "Aku berlindung kepada Allah dari setan yang terkutuk." },
  { id: 'kursi', w: 'ps', ul: 1, judul: 'Ayat Kursi (QS. Al-Baqarah: 255)', sumber: 'HR. Al-Hakim 1: 562 (dishahihkan Al-Albani)',
    fd: 'Dijaga dari gangguan sampai waktu berikutnya.',
    ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    lt: "Allāhu lā ilāha illā huwal-ḥayyul-qayyūm, lā ta'khudzuhū sinatuw wa lā nawm, lahū mā fis-samāwāti wa mā fil-arḍ, man dzal-ladzī yasyfa'u 'indahū illā bi'idznih, ya'lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai'im min 'ilmihī illā bimā syā', wasi'a kursiyyuhus-samāwāti wal-arḍ, wa lā ya'ūduhū ḥifzhuhumā, wa huwal-'aliyyul-'azhīm.",
    ti: "Allah, tidak ada Tuhan (yang berhak disembah) selain Dia, Yang Maha Hidup, terus-menerus mengurus (makhluk-Nya); tidak mengantuk dan tidak tidur. Milik-Nya apa yang di langit dan di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang di hadapan dan di belakang mereka, dan mereka tidak mengetahui sesuatu pun dari ilmu-Nya kecuali apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi, dan Dia tidak merasa berat memelihara keduanya; Dia Mahatinggi, Mahaagung." },
  { id: 'ikhlas', w: 'ps', ul: 3, judul: 'Surat Al-Ikhlas', sumber: 'HR. Abu Daud no. 5082, Tirmidzi no. 3575',
    fd: 'Tiga surat (Al-Ikhlas, Al-Falaq, An-Nas) masing-masing 3x — mencukupi dari segala yang dikhawatirkan.',
    ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ﴿٤﴾",
    lt: "Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad.",
    ti: "Katakanlah, \"Dialah Allah, Yang Maha Esa. Allah tempat meminta segala sesuatu. (Allah) tidak beranak dan tidak diperanakkan, dan tidak ada sesuatu yang setara dengan-Nya.\"" },
  { id: 'falaq', w: 'ps', ul: 3, judul: 'Surat Al-Falaq', sumber: 'HR. Abu Daud no. 5082, Tirmidzi no. 3575',
    ar: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِنْ شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾",
    lt: "Qul a'ūdzu birabbil-falaq. Min syarri mā khalaq. Wa min syarri ghāsiqin idzā waqab. Wa min syarrin-naffātsāti fil-'uqad. Wa min syarri ḥāsidin idzā ḥasad.",
    ti: "Katakanlah, \"Aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk yang Dia ciptakan, dari kejahatan malam apabila telah gelap gulita, dari kejahatan perempuan-perempuan penyihir yang meniup pada buhul-buhul (tali), dan dari kejahatan orang yang dengki apabila dia dengki.\"" },
  { id: 'nas', w: 'ps', ul: 3, judul: 'Surat An-Nas', sumber: 'HR. Abu Daud no. 5082, Tirmidzi no. 3575',
    ar: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾",
    lt: "Qul a'ūdzu birabbin-nās. Malikin-nās. Ilāhin-nās. Min syarril-waswāsil-khannās. Alladzī yuwaswisu fī shudūrin-nās. Minal-jinnati wan-nās.",
    ti: "Katakanlah, \"Aku berlindung kepada Tuhannya manusia, Raja manusia, sembahan manusia, dari kejahatan (bisikan) setan yang bersembunyi, yang membisikkan (kejahatan) ke dalam dada manusia, dari (golongan) jin dan manusia.\"" },
  { id: 'mulku', w: 'ps', ul: 1, judul: ['Doa memasuki pagi', 'Doa memasuki petang'], sumber: 'HR. Muslim no. 2723',
    fd: 'Memohon kebaikan hari/malam ini dan sesudahnya, serta perlindungan dari malas, buruknya usia tua, azab neraka dan kubur.',
    ar: ["أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
         "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ"],
    lt: ["Ashbaḥnā wa ashbaḥal-mulku lillāh, walḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr. Rabbi as'aluka khaira mā fī hādzal-yaumi wa khaira mā ba'dah, wa a'ūdzu bika min syarri mā fī hādzal-yaumi wa syarri mā ba'dah. Rabbi a'ūdzu bika minal-kasali wa sū'il-kibar. Rabbi a'ūdzu bika min 'adzābin fin-nāri wa 'adzābin fil-qabr.",
         "Amsaynā wa amsal-mulku lillāh, walḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr. Rabbi as'aluka khaira mā fī hādzihil-lailati wa khaira mā ba'dahā, wa a'ūdzu bika min syarri mā fī hādzihil-lailati wa syarri mā ba'dahā. Rabbi a'ūdzu bika minal-kasali wa sū'il-kibar. Rabbi a'ūdzu bika min 'adzābin fin-nāri wa 'adzābin fil-qabr."],
    ti: ["Kami memasuki waktu pagi dan kerajaan hanya milik Allah; segala puji bagi Allah. Tidak ada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Mahakuasa atas segala sesuatu. Wahai Rabbku, aku memohon kebaikan hari ini dan kebaikan sesudahnya; aku berlindung kepada-Mu dari keburukan hari ini dan keburukan sesudahnya. Wahai Rabbku, aku berlindung dari kemalasan dan buruknya usia tua; dari azab di neraka dan azab di kubur.",
         "Kami memasuki waktu petang dan kerajaan hanya milik Allah; segala puji bagi Allah. Tidak ada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Mahakuasa atas segala sesuatu. Wahai Rabbku, aku memohon kebaikan malam ini dan kebaikan sesudahnya; aku berlindung kepada-Mu dari keburukan malam ini dan keburukan sesudahnya. Wahai Rabbku, aku berlindung dari kemalasan dan buruknya usia tua; dari azab di neraka dan azab di kubur."] },
  { id: 'bika', w: 'ps', ul: 1, judul: 'Allāhumma bika ashbaḥnā', sumber: 'HR. Tirmidzi no. 3391, Abu Daud no. 5068',
    ar: ["اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
         "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ"],
    lt: ["Allāhumma bika ashbaḥnā, wa bika amsaynā, wa bika naḥyā, wa bika namūt, wa ilaikan-nusyūr.",
         "Allāhumma bika amsaynā, wa bika ashbaḥnā, wa bika naḥyā, wa bika namūt, wa ilaikal-mashīr."],
    ti: ["Ya Allah, dengan-Mu kami memasuki waktu pagi dan dengan-Mu kami memasuki waktu petang; dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu kebangkitan.",
         "Ya Allah, dengan-Mu kami memasuki waktu petang dan dengan-Mu kami memasuki waktu pagi; dengan-Mu kami hidup dan dengan-Mu kami mati, dan kepada-Mu tempat kembali."] },
  { id: 'sayyidul', w: 'ps', ul: 1, judul: 'Sayyidul Istighfar', sumber: 'HR. Bukhari no. 6306',
    fd: 'Barang siapa membacanya dengan yakin lalu wafat pada hari/malam itu, ia termasuk penghuni surga.',
    ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    lt: "Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa anā 'abduka, wa anā 'alā 'ahdika wa wa'dika mastatha'tu, a'ūdzu bika min syarri mā shana'tu, abū'u laka bini'matika 'alayya, wa abū'u bidzanbī, faghfirlī fa innahū lā yaghfirudz-dzunūba illā anta.",
    ti: "Ya Allah, Engkau Rabbku, tidak ada Tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu; aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu atasku dan aku mengakui dosaku, maka ampunilah aku; sungguh tidak ada yang dapat mengampuni dosa selain Engkau." },
  { id: 'badan', w: 'ps', ul: 3, judul: 'Memohon keselamatan badan', sumber: 'HR. Abu Daud no. 5090',
    ar: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ",
    lt: "Allāhumma 'āfinī fī badanī, Allāhumma 'āfinī fī sam'ī, Allāhumma 'āfinī fī baṣarī, Lā ilāha illā anta. Allāhumma innī a'ūdzu bika minal-kufri wal-faqr, Allāhumma innī a'ūdzu bika min 'adzābil-qabr, Lā ilāha illā anta.",
    ti: "Ya Allah, berilah keselamatan pada badanku. Ya Allah, berilah keselamatan pada pendengaranku. Ya Allah, berilah keselamatan pada penglihatanku, tiada Ilah (yang berhak disembah) kecuali Engkau. Ya Allah, sesungguhnya aku berlindung kepada-Mu dari kekufuran dan kefakiran. Aku berlindung kepada-Mu dari siksa kubur, tiada Ilah (yang berhak disembah) kecuali Engkau." },
  { id: 'afiyah', w: 'ps', ul: 1, judul: "Doa 'afwu & 'afiyah (ampunan dan keselamatan)", sumber: 'HR. Abu Daud no. 5074, Ibnu Majah no. 3871',
    ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    lt: "Allāhumma innī as'alukal-'afwa wal-'āfiyata fid-dunyā wal-ākhirah. Allāhumma innī as'alukal-'afwa wal-'āfiyata fī dīnī wa dunyāya wa ahlī wa mālī. Allāhummastur 'aurātī wa āmin rau'ātī. Allāhummaḥfazhnī min baini yadayya wa min khalfī wa 'an yamīnī wa 'an syimālī wa min fauqī, wa a'ūdzu bi'azhamatika an ughtāla min taḥtī.",
    ti: "Ya Allah, aku memohon ampunan dan keselamatan di dunia dan akhirat. Ya Allah, aku memohon ampunan dan keselamatan dalam agamaku, duniaku, keluargaku, dan hartaku. Ya Allah, tutupilah aibku dan tenteramkan rasa takutku. Ya Allah, jagalah aku dari depan, belakang, kanan, kiri, dan atasku; aku berlindung dengan keagungan-Mu dari dihantam (kebinasaan) dari arah bawahku." },
  { id: 'alimal', w: 'ps', ul: 1, judul: "Doa 'Ālimal-ghaibi wasy-syahādah", sumber: 'HR. Tirmidzi no. 3392, Abu Daud no. 5067',
    ar: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَىٰ نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَىٰ مُسْلِمٍ",
    lt: "Allāhumma 'ālimal-ghaibi wasy-syahādah, fāthiras-samāwāti wal-arḍ, rabba kulli syai'in wa malīkah, asyhadu allā ilāha illā anta, a'ūdzu bika min syarri nafsī wa min syarrisy-syaithāni wa syirkih, wa an aqtarifa 'alā nafsī sū'an aw ajurrahū ilā muslim.",
    ti: "Ya Allah, Yang Maha Mengetahui yang gaib dan yang nyata, Pencipta langit dan bumi, Rabb dan Penguasa segala sesuatu. Aku bersaksi tidak ada Tuhan selain Engkau. Aku berlindung kepada-Mu dari keburukan diriku, dari keburukan setan dan ajakannya kepada kesyirikan, dan dari melakukan keburukan atas diriku atau menyeretnya kepada seorang muslim." },
  { id: 'bismillah', w: 'ps', ul: 3, judul: 'Bismillāhilladzī lā yadhurru…', sumber: 'HR. Abu Daud no. 5088-5089, Tirmidzi no. 3388, Ibnu Majah no. 3869',
    fd: 'Tidak tertimpa bahaya yang datang tiba-tiba.',
    ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    lt: "Bismillāhilladzī lā yadhurru ma'asmihī syai'un fil-arḍi wa lā fis-samā', wa huwas-samī'ul-'alīm.",
    ti: "Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dia Maha Mendengar lagi Maha Mengetahui." },
  { id: 'ridha', w: 'ps', ul: 3, judul: "Ridha kepada Allah, Islam & Nabi saw.", sumber: 'HR. Abu Daud no. 5072, Tirmidzi no. 3389',
    fd: 'Menjadi hak orang yang membacanya untuk diridhai Allah pada hari kiamat.',
    ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    lt: "Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi Muḥammadin shallallāhu 'alaihi wa sallama nabiyyā.",
    ti: "Aku ridha Allah sebagai Rabb, Islam sebagai agama, dan Muhammad saw. sebagai nabi." },
  { id: 'kalimat', w: 's', ul: 3, judul: "A'ūdzu bikalimātillāhit-tāmmāt", sumber: 'HR. Tirmidzi no. 3604, Ahmad 2: 290 (dibaca petang)',
    fd: 'Dilindungi dari gangguan (sengatan/penyakit mendadak) pada malam itu.',
    ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    lt: "A'ūdzu bikalimātillāhit-tāmmāti min syarri mā khalaq.", ti: "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang Dia ciptakan." },
  { id: 'hayyu', w: 'ps', ul: 1, judul: 'Yā Ḥayyu yā Qayyūm', sumber: 'Riwayat Ibnu As-Sunni, An-Nasa\'i (doa yang diajarkan Nabi saw. kepada Fathimah)',
    ar: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ",
    lt: "Yā ḥayyu yā qayyūmu biraḥmatika astaghīts, aslih lī sya'nī kullahū, wa lā takilnī ilā nafsī tharfata 'ain.",
    ti: "Wahai Yang Maha Hidup, wahai Yang Maha Mengurus (makhluk-Nya), dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan Engkau serahkan aku kepada diriku sendiri meski sekejap mata." },
  { id: 'fitrah', w: 'ps', ul: 1, judul: 'Di atas fitrah Islam & agama Ibrahim', sumber: 'HR. Ahmad 3: 406',
    ar: ["أَصْبَحْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ",
         "أَمْسَيْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ"],
    lt: ["Ashbaḥnā 'alā fithratil-islām, wa 'alā kalimatil-ikhlāsh, wa 'alā dīni nabiyyinā Muḥammadin shallallāhu 'alaihi wa sallam, wa 'alā millati abīnā Ibrāhīma ḥanīfan muslimā wa mā kāna minal-musyrikīn.",
         "Amsaynā 'alā fithratil-islām, wa 'alā kalimatil-ikhlāsh, wa 'alā dīni nabiyyinā Muḥammadin shallallāhu 'alaihi wa sallam, wa 'alā millati abīnā Ibrāhīma ḥanīfan muslimā wa mā kāna minal-musyrikīn."],
    ti: ["Kami memasuki waktu pagi di atas fitrah Islam, kalimat ikhlas, agama Nabi kami Muhammad saw., dan agama bapak kami Ibrahim yang lurus lagi berserah diri, dan beliau bukan termasuk orang-orang musyrik.",
         "Kami memasuki waktu petang di atas fitrah Islam, kalimat ikhlas, agama Nabi kami Muhammad saw., dan agama bapak kami Ibrahim yang lurus lagi berserah diri, dan beliau bukan termasuk orang-orang musyrik."] },
  { id: 'subhan100', w: 'ps', ul: 100, judul: 'Subḥānallāhi wa biḥamdih (100x)', sumber: 'HR. Muslim no. 2692',
    fd: 'Dosa-dosanya diampuni walau sebanyak buih di lautan.',
    ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", lt: "Subḥānallāhi wa biḥamdih.", ti: "Mahasuci Allah dan segala puji bagi-Nya." },
  { id: 'tahlil10', w: 'ps', ul: 10, judul: 'Tahlil (10x)', sumber: 'HR. An-Nasa\'i dalam Al-Kubra 6: 10',
    ar: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    lt: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    ti: "Tidak ada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Mahakuasa atas segala sesuatu." },
  { id: 'tahlil100', w: 'ps', ul: 100, judul: 'Tahlil (100x dalam sehari)', sumber: 'HR. Bukhari no. 3293, Muslim no. 2691',
    ar: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    lt: "Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa 'alā kulli syai'in qadīr.",
    ti: "Tidak ada Tuhan selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan pujian, dan Dia Mahakuasa atas segala sesuatu." },
  { id: 'adada', w: 'p', ul: 3, judul: "Subḥānallāhi wa biḥamdihī 'adada khalqih…", sumber: 'HR. Muslim no. 2726 (pagi)',
    ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
    lt: "Subḥānallāhi wa biḥamdihī 'adada khalqih, wa riḍā nafsih, wa zinata 'arsyih, wa midāda kalimātih.",
    ti: "Mahasuci Allah dan segala puji bagi-Nya sebanyak bilangan makhluk-Nya, seridha diri-Nya, seberat timbangan 'Arsy-Nya, dan sebanyak tinta kalimat-kalimat-Nya." },
  { id: 'ilmu', w: 'p', ul: 1, judul: 'Doa ilmu bermanfaat & rezeki halal', sumber: 'HR. Ibnu Majah no. 925, Ahmad 6: 305 (setelah salam shalat Subuh)',
    ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    lt: "Allāhumma innī as'aluka 'ilman nāfi'ā, wa rizqan thayyibā, wa 'amalan mutaqabbalā.",
    ti: "Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima." },
  { id: 'istighfar', w: 'ps', ul: 100, judul: 'Istighfar (100x dalam sehari)', sumber: 'HR. Bukhari no. 6307, Muslim no. 2702',
    ar: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", lt: "Astaghfirullāha wa atūbu ilaih.", ti: "Aku memohon ampun kepada Allah dan bertobat kepada-Nya." }
];

var DZ = { mode: 'p', pref: { skala: 1, latin: true, arti: true, getar: true, layar: false }, hari: {}, selesai: { p: [], s: [] }, buka: {}, lock: null };
function dzPilih(x, f) { var v = x[f]; return Array.isArray(v) ? v[DZ.mode === 'p' ? 0 : 1] : v; }
function dzMuat() {
  try {
    var r = JSON.parse(localStorage.getItem('dzikir_v1') || '{}');
    if (r.pref) { for (var k in r.pref) DZ.pref[k] = r.pref[k]; }
    DZ.hari = r.hari || {}; DZ.selesai = r.selesai || { p: [], s: [] };
    if (!DZ.selesai.p) DZ.selesai.p = []; if (!DZ.selesai.s) DZ.selesai.s = [];
  } catch (e) {}
}
function dzSimpan() {
  try {
    var kunci = Object.keys(DZ.hari).sort(); while (kunci.length > 8) delete DZ.hari[kunci.shift()];   // simpan 8 sesi terakhir saja
    DZ.selesai.p = DZ.selesai.p.slice(-60); DZ.selesai.s = DZ.selesai.s.slice(-60);
    localStorage.setItem('dzikir_v1', JSON.stringify({ pref: DZ.pref, hari: DZ.hari, selesai: DZ.selesai }));
  } catch (e) {}
}
function dzTanggal() { return (typeof todayWITA === 'function') ? todayWITA() : new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10); }
function dzJamWita() { return new Date(Date.now() + 8 * 3600000).getUTCHours(); }
function dzKey() { return dzTanggal() + '_' + DZ.mode; }
function dzSesi() { var k = dzKey(); if (!DZ.hari[k]) DZ.hari[k] = { done: {}, n: {} }; return DZ.hari[k]; }
function dzDaftar() { return DZIKIR_DATA.filter(function(x) { return x.w.indexOf(DZ.mode === 'p' ? 'p' : 's') > -1; }); }

function initDzikirPage() {
  dzMuat();
  dzMuatServer(true);
  DZ.mode = dzJamWita() < 12 ? 'p' : 's';   // sebelum pukul 12.00 WITA = pagi, sesudahnya = petang (bisa diganti)
  DZ.buka = {};
  dzRender();
  dzAturLayar();
}
function dzGantiMode(m) { if (DZ.mode === m) return; DZ.mode = m; DZ.buka = {}; dzRender(); var p = dzHalaman(); if (p) dzGulirAtas({ top: 0 }); }
function dzStreak() {
  var set = {}; (DZ.selesai[DZ.mode] || []).forEach(function(d) { set[d] = 1; });
  var n = 0, t = new Date(dzTanggal() + 'T00:00:00Z');
  if (!set[t.toISOString().slice(0, 10)]) t = new Date(t.getTime() - 86400000);   // hari ini belum selesai tidak memutus rangkaian
  while (set[t.toISOString().slice(0, 10)]) { n++; t = new Date(t.getTime() - 86400000); }
  return n;
}
function dzHitungSelesai() { var s = dzSesi(); return dzDaftar().filter(function(x) { return s.done[x.id]; }).length; }
function dzHeaderHtml() {
  var tot = dzDaftar().length, sel = dzHitungSelesai(), pct = tot ? Math.round(sel / tot * 100) : 0, pagi = DZ.mode === 'p', st = dzStreak();
  var grad = pagi ? 'linear-gradient(135deg,#F59E0B,var(--c1b))' : 'linear-gradient(135deg,var(--g2),var(--c1b))';
  return '<div class="rounded-2xl p-4 text-white" style="background:' + grad + ';box-shadow:0 6px 18px ' + (pagi ? 'rgba(234,88,12,.3)' : 'rgba(var(--accent-rgb),.35)') + '">'
    + '<div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full shrink-0 flex items-center justify-center text-[22px]" style="background:rgba(255,255,255,.22)">' + (pagi ? '🌅' : '🌙') + '</span>'
    + '<div class="flex-1 min-w-0"><p style="font-size:14px;font-weight:900;margin:0">Dzikir ' + (pagi ? 'Pagi' : 'Petang') + '</p><p style="font-size:10px;margin:2px 0 0;opacity:.92">' + (pagi ? 'Sesudah Subuh hingga waktu Dhuha' : 'Sesudah Ashar hingga Maghrib / awal malam') + '</p></div>'
    + '<div style="text-align:right"><p style="font-size:22px;font-weight:900;margin:0;line-height:1">' + pct + '%</p><p style="font-size:9.5px;margin:2px 0 0;opacity:.9">' + sel + ' / ' + tot + '</p></div></div>'
    + '<div style="height:7px;border-radius:5px;background:rgba(255,255,255,.28);margin-top:11px"><div style="height:7px;border-radius:5px;width:' + pct + '%;background:#fff;transition:width .35s"></div></div>'
    + '<p style="font-size:10.5px;margin:8px 0 0;opacity:.95">' + (st > 0 ? '🔥 ' + st + ' hari berturut-turut menyelesaikan dzikir ' + (pagi ? 'pagi' : 'petang') : 'Mulai rangkaian harimu — selesaikan semua dzikir hari ini.') + '</p></div>';
}
function dzRender() {
  var box = qs('dz-isi'); if (!box) return;
  if (DZ.mode === 't') { dzRenderTasbih(); return; }
  var p = DZ.pref, pagi = DZ.mode === 'p', daftar = dzDaftar(), s = dzSesi();
  var h = '<div class="flex gap-2 mb-3">'
    + dzTabsInner() + '</div>'
    + '<div id="dz-header">' + dzHeaderHtml() + '</div>'
    + '<div class="flex flex-wrap gap-1.5 my-3">'
    + dzChip('A−', 'dzSkala(-0.1)') + dzChip('A+', 'dzSkala(0.1)')
    + dzChip((p.latin ? '✓ ' : '') + 'Latin', 'dzPref(\'latin\')') + dzChip((p.arti ? '✓ ' : '') + 'Arti', 'dzPref(\'arti\')')
    + dzChip((p.getar ? '✓ ' : '') + '📳 Getar', 'dzPref(\'getar\')') + dzChip((p.layar ? '✓ ' : '') + '💡 Layar menyala', 'dzPref(\'layar\')')
    + dzChip('↺ Ulangi', 'dzUlangi()') + (typeof dzAdmin === 'function' && dzAdmin() ? dzChip('⚙️ Kelola', 'dzKelola()') : '') + '</div>';
  var aktifId = null; for (var i = 0; i < daftar.length; i++) { if (!s.done[daftar[i].id]) { aktifId = daftar[i].id; break; } }
  var no = 0;
  daftar.forEach(function(x) {
    no++;
    var selesai = !!s.done[x.id], judul = dzPilih(x, 'judul');
    if (selesai && !DZ.buka[x.id]) {
      h += '<div id="dz-k-' + x.id + '" onclick="dzBuka(\'' + x.id + '\')" class="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 mb-2" style="background:rgba(5,150,105,.1);border:1px solid rgba(5,150,105,.28);cursor:pointer"><span class="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-black text-white" style="background:#059669">✓</span><p style="font-size:11.5px;font-weight:800;margin:0;color:#047857;flex:1">' + no + '. ' + escH(judul) + '</p><span style="font-size:10px;color:#047857">' + (x.ul > 1 ? x.ul + '×' : '') + '</span></div>';
      return;
    }
    var aktif = x.id === aktifId;
    h += '<div id="dz-k-' + x.id + '" class="neu-flat rounded-2xl p-3.5 mb-3" style="' + (aktif ? 'border:2px solid ' + (pagi ? '#F59E0B' : 'var(--c1b)') + ';' : '') + '">'
      + '<div class="flex items-start gap-2.5"><span class="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[12px] font-black text-white" style="background:' + (pagi ? '#F59E0B' : 'var(--c1b)') + '">' + no + '</span>'
      + '<div class="min-w-0 flex-1"><p style="font-size:12.5px;font-weight:800;margin:0;color:var(--text-primary)">' + escH(judul) + '</p>'
      + '<span style="display:inline-block;margin-top:3px;font-size:9.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:' + (x.ul > 1 ? 'rgba(220,38,38,.12);color:#DC2626' : 'rgba(100,116,139,.15);color:#64748B') + '">' + (x.ul > 1 ? 'Dibaca ' + x.ul + '×' : 'Dibaca 1×') + '</span></div></div>'
      + '<p dir="rtl" style="font-family:\'Amiri Quran\',\'Amiri\',\'Scheherazade New\',serif;font-size:' + Math.round(26 * p.skala) + 'px;line-height:2.15;text-align:right;margin:10px 0 4px;color:var(--text-primary)">' + escH(dzPilih(x, 'ar')) + '</p>'
      + (p.latin ? '<p style="font-size:' + Math.round(11.5 * p.skala) + 'px;font-style:italic;line-height:1.6;margin:6px 0 0;color:var(--accent)">' + escH(dzPilih(x, 'lt')) + '</p>' : '')
      + (p.arti ? '<p style="font-size:' + Math.round(11 * p.skala) + 'px;line-height:1.6;margin:6px 0 0;color:var(--text-secondary)">' + escH(dzPilih(x, 'ti')) + '</p>' : '')
      + (x.fd ? '<p style="font-size:10.5px;margin:7px 0 0;padding:6px 9px;border-radius:9px;background:rgba(245,158,11,.12);color:#92400E">✨ ' + escH(x.fd) + '</p>' : '')
      + '<p style="font-size:9.5px;margin:7px 0 0;color:var(--text-secondary)">📚 ' + escH(x.sumber) + '</p>'
      + dzAksiHtml(x, s) + '</div>';
  });
  if (daftar.length && dzHitungSelesai() === daftar.length) {
    h += '<div class="rounded-2xl p-4 text-center" style="background:linear-gradient(135deg,rgba(5,150,105,.16),var(--surface));border:1.5px solid rgba(5,150,105,.35)"><p style="font-size:22px;margin:0">🤲</p><p style="font-size:13px;font-weight:900;margin:4px 0 2px;color:#047857">Alhamdulillah, dzikir ' + (pagi ? 'pagi' : 'petang') + ' selesai</p><p dir="rtl" style="font-family:\'Amiri\',serif;font-size:20px;margin:4px 0;color:var(--text-primary)">تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ</p><p style="font-size:10.5px;margin:0;color:var(--text-secondary)">Semoga Allah menerima amal kita semua.</p></div>';
  }
  h += '<p style="font-size:9.5px;line-height:1.5;text-align:center;margin:14px 0 4px;color:var(--text-secondary)">Daftar & jumlah bacaan: rumaysho.com (Hisnul Muslim). Transliterasi & terjemahan ringkas — mohon ditashih ustadz/pembimbing. Dzikir lain yang lebih lengkap tetap merujuk kitab.</p>';
  box.innerHTML = h;
}
function dzChip(label, fn) { return '<button onclick="' + fn + '" class="text-[10.5px] font-bold px-3 py-1.5 rounded-xl neu-press" style="border:none;font-family:inherit;cursor:pointer;background:var(--surface);color:var(--text-primary)">' + label + '</button>'; }
function dzAksiHtml(x, s) {
  if (x.ul > 1) return dzAksiRing(x, s);
  return '<button onclick="dzCentang(\'' + x.id + '\')" class="w-full mt-3" style="height:46px;border:none;border-radius:14px;cursor:pointer;font-family:inherit;font-size:13px;font-weight:800;background:rgba(5,150,105,.14);color:#059669">✓ Sudah dibaca</button>';
}
function dzGetar(pola) { if (DZ.pref.getar && navigator.vibrate) { try { navigator.vibrate(pola); } catch (e) {} } }
function dzItem(id) { return DZIKIR_DATA.find(function(x) { return x.id === id; }); }
function dzSelesaiItem(id) {
  var s = dzSesi(); s.done[id] = 1; dzSimpan();
  var daftar = dzDaftar();
  if (dzHitungSelesai() === daftar.length) {   // semua selesai -> catat hari ini untuk rangkaian
    var a = DZ.selesai[DZ.mode]; var t = dzTanggal(); if (a.indexOf(t) < 0) { a.push(t); dzSimpan(); }
    dzGetar([60, 40, 60, 40, 120]);
  }
  var idx = daftar.findIndex(function(x) { return x.id === id; }), next = null;
  for (var i = idx + 1; i < daftar.length; i++) { if (!s.done[daftar[i].id]) { next = daftar[i].id; break; } }
  dzRender();
  var el = next ? qs('dz-k-' + next) : null;
  if (el) setTimeout(function() { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }, 120);
}
function dzTap(id) {
  var x = dzItem(id), s = dzSesi(); if (!x || s.done[id]) return;
  s.n[id] = (s.n[id] || 0) + 1; var n = s.n[id];
  if (n >= x.ul) { s.n[id] = x.ul; dzGetar([40, 30, 80]); setTimeout(function() { dzSelesaiItem(id); }, 180); return; }
  dzGetar(12); dzSimpan();
  dzRingUpdate(id, n, x.ul);
}
function dzUndo(id) { var s = dzSesi(); if (s.done[id]) return; if ((s.n[id] || 0) > 0) { s.n[id]--; dzSimpan(); dzRender(); } }
function dzCentang(id) { dzGetar(30); dzSelesaiItem(id); }
function dzBuka(id) { DZ.buka[id] = true; var s = dzSesi(); delete s.done[id]; if (dzItem(id) && dzItem(id).ul > 1) s.n[id] = 0; dzSimpan(); dzRender(); }
async function dzUlangi() { if (!await dzTanya('Ulangi dzikir ' + (DZ.mode === 'p' ? 'pagi' : 'petang') + ' dari awal?')) return; delete DZ.hari[dzKey()]; var a = DZ.selesai[DZ.mode], i = a.indexOf(dzTanggal()); if (i > -1) a.splice(i, 1); DZ.buka = {}; dzSimpan(); dzRender(); }
function dzSkala(d) { DZ.pref.skala = Math.max(0.8, Math.min(1.7, Math.round((DZ.pref.skala + d) * 10) / 10)); dzSimpan(); dzRender(); }
function dzPref(k) { DZ.pref[k] = !DZ.pref[k]; dzSimpan(); dzRender(); if (k === 'layar') dzAturLayar(); }
// Layar tetap menyala selama halaman dzikir terbuka (bila diaktifkan & didukung perangkat)
function dzAturLayar() {
  try {
    if (!DZ.pref.layar || !navigator.wakeLock) { if (DZ.lock) { DZ.lock.release(); DZ.lock = null; } return; }
    navigator.wakeLock.request('screen').then(function(l) { DZ.lock = l; }).catch(function() {});
    if (!DZ.cek) DZ.cek = setInterval(function() { var p = dzHalaman(); if (!p || p.classList.contains('hidden')) { if (DZ.lock) { try { DZ.lock.release(); } catch (e) {} DZ.lock = null; } clearInterval(DZ.cek); DZ.cek = null; } }, 4000);
  } catch (e) {}
}


var TS_PRESET = [
  { l: 'Subḥānallāh', ar: 'سُبْحَانَ اللَّهِ', t: 33 },
  { l: 'Alḥamdulillāh', ar: 'الْحَمْدُ لِلَّهِ', t: 33 },
  { l: 'Allāhu Akbar', ar: 'اللَّهُ أَكْبَرُ', t: 33 },
  { l: 'Lā ilāha illallāh', ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ', t: 100 },
  { l: 'Astaghfirullāh', ar: 'أَسْتَغْفِرُ اللَّهَ', t: 100 },
  { l: 'Ṣalawat Nabi', ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', t: 100 },
  { l: 'Lā ḥaula wa lā quwwata', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', t: 100 },
  { l: 'Subḥānallāhi wa biḥamdih', ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', t: 100 },
  { l: 'Bebas (tanpa teks)', ar: '', t: 0 }
];
var TS = { idx: 0, target: 33, n: 0, putaran: 0, hari: {}, total: 0, bunyi: true, kustom: '', ctx: null };
function tsMuat() {
  try { var r = JSON.parse(localStorage.getItem('tasbih_v1') || '{}'); ['idx', 'target', 'n', 'putaran', 'total', 'bunyi', 'kustom'].forEach(function(k) { if (r[k] !== undefined) TS[k] = r[k]; }); TS.hari = r.hari || {}; } catch (e) {}
}
function tsSimpan() {
  try { var k = Object.keys(TS.hari).sort(); while (k.length > 14) delete TS.hari[k.shift()]; localStorage.setItem('tasbih_v1', JSON.stringify({ idx: TS.idx, target: TS.target, n: TS.n, putaran: TS.putaran, total: TS.total, bunyi: TS.bunyi, kustom: TS.kustom, hari: TS.hari })); } catch (e) {}
}
function tsBip(kuat) {
  if (!TS.bunyi) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; TS.ctx = TS.ctx || new AC();
    var o = TS.ctx.createOscillator(), g = TS.ctx.createGain(); o.type = 'sine'; o.frequency.value = kuat ? 660 : 880;
    g.gain.setValueAtTime(0.0001, TS.ctx.currentTime); g.gain.exponentialRampToValueAtTime(kuat ? 0.25 : 0.12, TS.ctx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, TS.ctx.currentTime + (kuat ? 0.5 : 0.07));
    o.connect(g); g.connect(TS.ctx.destination); o.start(); o.stop(TS.ctx.currentTime + (kuat ? 0.55 : 0.09));
  } catch (e) {}
}
// Cincin progres (SVG). r=46 pada viewBox 100 -> keliling ≈ 289.03
function dzRingSvg(n, total, tebal) {
  var K = 289.03, p = total > 0 ? Math.min(1, n / total) : 0;
  return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)"><defs><linearGradient id="dzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--accent2)"/><stop offset="100%" stop-color="var(--accent)"/></linearGradient></defs>'
    + '<circle cx="50" cy="50" r="46" fill="none" stroke="rgba(var(--accent-rgb),.14)" stroke-width="' + tebal + '"/>'
    + '<circle class="dz-ring-arc" cx="50" cy="50" r="46" fill="none" stroke="url(#dzg)" stroke-width="' + tebal + '" stroke-linecap="round" stroke-dasharray="' + (K * p).toFixed(2) + ' ' + K + '" style="transition:stroke-dasharray .15s ease"/></svg>';
}
function dzRingUpdate(id, n, total) {
  var el = qs('dz-n-' + id), btn = qs('dz-c-' + id);
  if (el) el.firstChild.nodeValue = n;
  if (btn) { var arc = btn.querySelector('.dz-ring-arc'); if (arc) arc.setAttribute('stroke-dasharray', (289.03 * Math.min(1, n / total)).toFixed(2) + ' 289.03'); btn.classList.remove('dz-pop'); void btn.offsetWidth; btn.classList.add('dz-pop'); }
}
function dzAksiRing(x, s) {
  var n = s.n[x.id] || 0;
  return '<style>.dz-pop{animation:dzPop .18s ease}@keyframes dzPop{0%{transform:scale(1)}40%{transform:scale(.94)}100%{transform:scale(1)}}.dz-ringbtn{touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}</style>'
    + '<div class="flex items-center justify-center gap-4 mt-3">'
    + '<button id="dz-c-' + x.id + '" class="dz-ringbtn" onclick="dzTap(\'' + x.id + '\')" aria-label="Hitung" style="position:relative;width:132px;height:132px;border:none;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 30%,rgba(var(--accent-rgb),.22),rgba(var(--accent-rgb),.06));box-shadow:0 8px 22px rgba(var(--accent-rgb),.22),inset 0 2px 6px rgba(255,255,255,.25);font-family:inherit;color:var(--text-primary)">'
    + dzRingSvg(n, x.ul, 5)
    + '<span style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%"><span id="dz-n-' + x.id + '" style="font-size:38px;font-weight:900;line-height:1">' + n + '</span><span style="font-size:12px;font-weight:700;opacity:.65;margin-top:2px">/ ' + x.ul + '</span></span></button>'
    + '<div class="flex flex-col gap-2"><button onclick="dzUndo(\'' + x.id + '\')" aria-label="Kurangi" style="width:44px;height:44px;border:none;border-radius:50%;cursor:pointer;font-size:18px;background:var(--surface);color:var(--text-secondary)">↶</button>'
    + '<button onclick="dzCentang(\'' + x.id + '\')" aria-label="Tandai selesai" title="Tandai selesai" style="width:44px;height:44px;border:none;border-radius:50%;cursor:pointer;font-size:16px;background:rgba(5,150,105,.14);color:#059669">✓</button></div></div>'
    + '<p style="font-size:10px;text-align:center;margin:6px 0 0;color:var(--text-secondary)">Ketuk lingkaran setiap selesai membaca</p>';
}

// ── Halaman TASBIH bebas ──
function dzRenderTasbih() {
  tsMuat();
  var box = qs('dz-isi'); if (!box) return;
  var pr = TS_PRESET[TS.idx] || TS_PRESET[0], tgl = dzTanggal(), hariIni = TS.hari[tgl] || 0;
  var target = TS.target, tak = target === 0;
  var teksAr = TS.idx === TS_PRESET.length - 1 ? (TS.kustom || '') : pr.ar;
  var h = '<div class="flex gap-2 mb-3">' + dzTabsInner() + '</div>'
    + '<div class="rounded-3xl p-4 text-center" style="background:linear-gradient(160deg,rgba(var(--accent-rgb),.16),var(--surface));box-shadow:0 6px 20px rgba(0,0,0,.06)">'
    + '<p style="font-size:11px;font-weight:800;margin:0 0 2px;color:var(--text-secondary)">📿 Tasbih Digital</p>'
    + (teksAr ? '<p dir="rtl" style="font-family:\'Amiri Quran\',\'Amiri\',serif;font-size:' + Math.round(30 * DZ.pref.skala) + 'px;line-height:1.9;margin:4px 0 0;color:var(--text-primary)">' + escH(teksAr) + '</p>' : '')
    + '<p style="font-size:12px;font-weight:800;margin:2px 0 10px;color:var(--accent)">' + escH(TS.idx === TS_PRESET.length - 1 ? 'Dzikir bebas' : pr.l) + '</p>'
    + '<button id="ts-btn" class="dz-ringbtn" onclick="tsTap()" aria-label="Hitung" style="position:relative;width:min(70vw,270px);height:min(70vw,270px);border:none;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 28%,rgba(var(--accent-rgb),.28),rgba(var(--accent-rgb),.07));box-shadow:0 14px 34px rgba(var(--accent-rgb),.28),inset 0 3px 10px rgba(255,255,255,.3);font-family:inherit;color:var(--text-primary)">'
    + dzRingSvg(TS.n, tak ? 0 : target, 4)
    + tsManik()
    + '<span style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%"><span id="ts-n" style="font-size:' + (TS.n > 999 ? 54 : 72) + 'px;font-weight:900;line-height:1">' + TS.n + '</span>'
    + '<span id="ts-t" style="font-size:15px;font-weight:700;opacity:.65;margin-top:4px">' + (tak ? 'tanpa target' : '/ ' + target) + '</span></span></button>'
    + '<div class="flex justify-center gap-5 mt-4" style="font-size:11px;color:var(--text-secondary)"><span>🔁 Putaran <b id="ts-p" style="color:var(--text-primary)">' + TS.putaran + '</b></span><span>📅 Hari ini <b id="ts-h" style="color:var(--text-primary)">' + hariIni + '</b></span><span>∑ Total <b id="ts-tot" style="color:var(--text-primary)">' + TS.total + '</b></span></div>'
    + '<div class="flex justify-center gap-2 mt-3"><button onclick="tsUndo()" class="text-[11px] font-bold px-4 py-2 rounded-xl" style="border:none;font-family:inherit;cursor:pointer;background:var(--surface);color:var(--text-primary)">↶ Kurangi</button>'
    + '<button onclick="tsReset()" class="text-[11px] font-bold px-4 py-2 rounded-xl" style="border:none;font-family:inherit;cursor:pointer;background:rgba(220,38,38,.1);color:#DC2626">↺ Ulang dari 0</button></div></div>'
    + '<p class="text-[10.5px] font-bold mt-4 mb-1.5" style="color:var(--text-secondary)">TARGET HITUNGAN</p><div class="flex flex-wrap gap-1.5">'
    + [33, 99, 100, 300, 1000].map(function(t) { return dzChipOn(t + '×', 'tsTarget(' + t + ')', TS.target === t); }).join('')
    + dzChipOn('∞ Bebas', 'tsTarget(0)', tak) + dzChipOn('✎ Lain…', 'tsTargetLain()', [0, 33, 99, 100, 300, 1000].indexOf(TS.target) < 0) + '</div>'
    + '<p class="text-[10.5px] font-bold mt-4 mb-1.5" style="color:var(--text-secondary)">PILIH DZIKIR</p><div class="flex flex-wrap gap-1.5">'
    + TS_PRESET.map(function(p, i) { return dzChipOn(p.l, 'tsPreset(' + i + ')', TS.idx === i); }).join('') + '</div>'
    + (TS.idx === TS_PRESET.length - 1 ? '<input type="text" dir="rtl" placeholder="Tulis dzikir sendiri (opsional)" value="' + escH(TS.kustom) + '" oninput="TS.kustom=this.value;tsSimpan()" style="width:100%;margin-top:8px;font-size:18px;font-family:\'Amiri\',serif"/>' : '')
    + '<div class="flex flex-wrap gap-1.5 mt-4">' + dzChip((DZ.pref.getar ? '✓ ' : '') + '📳 Getar', 'dzPref(\'getar\')') + dzChip((TS.bunyi ? '✓ ' : '') + '🔊 Bunyi klik', 'tsBunyi()') + dzChip((DZ.pref.layar ? '✓ ' : '') + '💡 Layar menyala', 'dzPref(\'layar\')') + '</div>'
    + '<p style="font-size:9.5px;text-align:center;margin:14px 0 4px;color:var(--text-secondary)">Hitungan tersimpan di HP ini dan tidak hilang saat aplikasi ditutup. Target tercapai = getar &amp; putaran bertambah, hitungan lanjut dari 0.</p>';
  box.innerHTML = h;
}
function dzChipOn(label, fn, on) { return '<button onclick="' + fn + '" class="text-[10.5px] font-bold px-3 py-1.5 rounded-xl neu-press" style="border:none;font-family:inherit;cursor:pointer;' + (on ? 'background:var(--accent);color:#fff' : 'background:var(--surface);color:var(--text-primary)') + '">' + escH(label) + '</button>'; }
// butiran hiasan di tepi cincin (hanya untuk target kecil agar tetap rapi)
function tsManik() {
  var t = TS.target; if (!t || t > 40) return '';
  var h = '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">';
  for (var i = 0; i < t; i++) { var a = (i / t) * 2 * Math.PI - Math.PI / 2, x = 50 + 38 * Math.cos(a), y = 50 + 38 * Math.sin(a); h += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (t > 33 ? 1.1 : 1.4) + '" fill="' + (i < TS.n ? 'var(--accent)' : 'rgba(var(--accent-rgb),.25)') + '"/>'; }
  return h + '</svg>';
}
function tsTap() {
  tsMuat(); TS.n++; TS.total++; var tgl = dzTanggal(); TS.hari[tgl] = (TS.hari[tgl] || 0) + 1;
  var tercapai = TS.target > 0 && TS.n >= TS.target;
  if (tercapai) { TS.putaran++; TS.n = 0; dzGetar([50, 40, 50, 40, 140]); tsBip(true); } else { dzGetar(12); tsBip(false); }
  tsSimpan();
  var set = function(id, v) { var e = qs(id); if (e) e.textContent = v; };
  set('ts-n', TS.n); set('ts-p', TS.putaran); set('ts-h', TS.hari[tgl]); set('ts-tot', TS.total);
  var b = qs('ts-btn');
  if (b) {
    var arc = b.querySelector('.dz-ring-arc'); if (arc) arc.setAttribute('stroke-dasharray', (TS.target > 0 ? (289.03 * Math.min(1, TS.n / TS.target)) : 0).toFixed(2) + ' 289.03');
    if (TS.target > 0 && TS.target <= 40) { var cs = b.querySelectorAll('svg')[1]; if (cs) { var dots = cs.querySelectorAll('circle'); for (var i = 0; i < dots.length; i++) dots[i].setAttribute('fill', i < TS.n ? 'var(--accent)' : 'rgba(var(--accent-rgb),.25)'); } }
    b.classList.remove('dz-pop'); void b.offsetWidth; b.classList.add('dz-pop');
  }
}
function tsUndo() { tsMuat(); if (TS.n > 0) { TS.n--; TS.total = Math.max(0, TS.total - 1); var t = dzTanggal(); TS.hari[t] = Math.max(0, (TS.hari[t] || 0) - 1); tsSimpan(); dzRenderTasbih(); } }
async function tsReset() { if (!await dzTanya('Ulang hitungan dari 0? (Putaran & total hari ini tetap tersimpan)')) return; tsMuat(); TS.n = 0; tsSimpan(); dzRenderTasbih(); }
function tsTarget(t) { tsMuat(); TS.target = t; TS.n = 0; tsSimpan(); dzRenderTasbih(); }
async function tsTargetLain() { var v = parseInt(await dzTanyaIsi('Target hitungan (angka):', String(TS.target || 100)), 10); if (v > 0 && v <= 100000) tsTarget(v); }
function tsPreset(i) { tsMuat(); TS.idx = i; var p = TS_PRESET[i]; if (p && p.t > 0) TS.target = p.t; TS.n = 0; tsSimpan(); dzRenderTasbih(); }
function tsBunyi() { tsMuat(); TS.bunyi = !TS.bunyi; tsSimpan(); dzRenderTasbih(); if (TS.bunyi) tsBip(false); }
function dzTabsInner() {
  var tab = [['p', '🌅 Pagi', '#F59E0B'], ['s', '🌙 Petang', 'var(--c1b)'], ['t', '📿 Tasbih', 'var(--c2b)']];
  return tab.map(function(x) { var on = DZ.mode === x[0]; return '<button onclick="dzGantiMode(\'' + x[0] + '\')" class="flex-1 text-[12px] font-extrabold py-2.5 rounded-xl" style="border:none;font-family:inherit;cursor:pointer;' + (on ? 'background:' + x[2] + ';color:#fff;box-shadow:0 4px 12px ' + x[2] + '55' : 'background:var(--surface);color:var(--text-secondary)') + '">' + x[1] + '</button>'; }).join('');
}
