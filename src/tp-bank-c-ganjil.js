// ============================================================
//  BANK TUJUAN PEMBELAJARAN (TP) — PAKET C (kelas 10–12), SEMESTER GANJIL  (draf; format lihat tp-bank-a.js)
//  Kelas 10 = Fase E, kelas 11–12 = Fase F (CP 2025). Pembagian ke kelas & semester adalah usulan lembaga.
//  Penempatan per kelas mengikuti contoh alur TP di Panduan Mata Pelajaran 2025 (Kemendikdasmen); kalimatnya tulisan lembaga.
// ============================================================
window.TPBG = window.TPBG || {};
(function (T) {
  const isi = (k, o) => { T[k] = Object.assign(T[k] || {}, o); };
  isi("matematika", {
    10: `*1 Sifat bilangan berpangkat | Memakai sifat pangkat bulat untuk menyederhanakan perhitungan. | 3⁵ : 3² = ?
*1 Pangkat pecahan dan akar | Mengubah pangkat pecahan ke bentuk akar dan menghitungnya. | 8 pangkat 2/3 = ?
*2 Pertidaksamaan linear dua variabel | Menggambar daerah penyelesaian pertidaksamaan linear dua variabel. | Apakah (1, 2) memenuhi x + y ≤ 4?
*2 Persamaan kuadrat | Menentukan akar persamaan kuadrat dengan pemfaktoran dan rumus. | x² - 5x + 6 = 0. Nilai x?
4 Histogram dan dot plot | Memilih dan membaca histogram atau dot plot. | Rentang mana yang paling banyak datanya?`,
    11: `*1 Barisan aritmetika dan geometri | Menentukan suku ke-n barisan aritmetika dan geometri. | Suku ke-8 dari 2, 5, 8, ...?
*2 Fungsi dan grafiknya | Memilih fungsi linear, kuadrat, atau eksponensial yang cocok dengan suatu keadaan. | Data 2, 4, 8, 16 cocok dengan fungsi apa?
*2 Operasi fungsi | Menghitung penjumlahan, pengurangan, dan perkalian fungsi. | f(x) = x + 1, g(x) = 2x. (f + g)(3) = ?
*3 Unsur lingkaran | Menjelaskan jari-jari, tali busur, busur, juring, dan garis singgung. | Juring 90° dengan jari-jari 14 cm. Luasnya?`,
    12: `*4 Statistika dua variabel | Merancang penyelidikan tentang hubungan dua variabel. | Variabel apa yang dibandingkan?
*4 Aturan pencacahan | Menghitung banyak kemungkinan dengan aturan perkalian. | 3 baju dan 4 sarung, ada berapa pasangan?
*4 Peluang dan frekuensi harapan | Menghitung peluang dan frekuensi harapan. | Dadu dilempar 60 kali. Harapan muncul angka 6?
*1 Pemantapan barisan dan deret | Menyelesaikan masalah barisan dan deret. | Tabungan Rp10.000 bertambah Rp2.000 tiap pekan. Jumlah setelah 5 pekan?
*3 Pemantapan geometri | Menyelesaikan masalah lingkaran dan trigonometri. | Tangga 5 m bersandar 60°. Tinggi ujungnya?`,
  });
  isi("bindo", {
    10: `*2 Teks laporan hasil observasi | Mengevaluasi isi dan ketepatan data laporan hasil observasi. | Data mana yang perlu diperiksa lagi?
*4 Menulis laporan observasi | Menulis laporan observasi yang logis dan rapi.
*2 Teks anekdot dan kritik | Memahami kritik yang santun dalam teks anekdot tanpa merendahkan orang.
*3 Menyampaikan gagasan | Menyampaikan gagasan secara runtut dalam diskusi.
*2 Hikayat dan cerita pendek | Membandingkan nilai dalam hikayat dan cerita pendek.
1 Menilai isi ceramah | Mengevaluasi gagasan dalam teks yang didengar.
4 Kalimat efektif | Memperbaiki kalimat agar jelas dan hemat.`,
    11: `*2 Teks argumentasi | Mengevaluasi alasan dan bukti dalam teks argumentasi. | Apakah angka dalam teks mendukung kesimpulannya?
*4 Menulis argumentasi | Menulis argumentasi yang logis dengan bukti.
*2 Teks eksplanasi | Menjelaskan hubungan sebab-akibat dalam teks eksplanasi.
*3 Menyajikan ulasan | Menyajikan ulasan kritis tentang bacaan.
4 Menulis cerita pendek | Menulis cerita pendek bernilai baik.
1 Menyimak diskusi | Mengevaluasi pandangan dalam diskusi yang didengar.`,
    12: `*2 Teks sejarah | Mengevaluasi informasi dan sudut pandang dalam teks sejarah. | Berapa tahun rentang peristiwanya?
*4 Menulis esai | Menulis esai tentang isu yang dekat dengan kehidupan.
*2 Menilai kebenaran informasi | Menilai informasi dengan kaidah berpikir logis.
*3 Mempertahankan pendapat | Mempertahankan pendapat dengan data dan adab.
4 Mengolah karya sastra | Menulis ulang cerita dengan sudut pandang baru.`,
  });
  isi("bing", {
    10: `*1 Talking about self and others | Memperkenalkan diri dan membicarakan orang lain.
*2 Descriptive text | Menganalisis deskripsi tempat atau tokoh.
*3 Writing descriptive text | Menulis deskripsi dengan susunan yang tepat.
1 Congratulating and complimenting | Memberi selamat dan pujian yang wajar.
2 Recount text | Memahami urutan peristiwa dalam teks recount. | How many years passed between the two events?`,
    11: `*1 Suggestions and offers | Memberi saran dan tawaran.
*2 Reading fiction | Mengevaluasi informasi tersurat dan tersirat dalam cerita.
*3 Writing personal stories | Menulis cerita pengalaman dengan susunan yang baik.
1 Giving opinions | Menyampaikan pendapat tentang topik yang dibahas.
2 Procedure and tips | Memahami petunjuk dan kiat dalam teks. | How many minutes does the whole process take?`,
    12: `*1 Offering services | Menawarkan bantuan dan layanan secara formal.
*2 Reading nonfiction | Mengevaluasi informasi dalam teks nonfiksi. | What does the number in paragraph two show?
*3 Writing captions and reports | Menulis keterangan gambar dan laporan pendek.
1 Defending an argument | Mempertahankan pendapat dengan alasan.
2 Finding main ideas | Menemukan gagasan utama teks panjang.`,
  });
  isi("pancasila", {
    10: `*1 Gagasan para perumus Pancasila | Menganalisis pandangan para perumus tentang dasar negara. | Susun garis waktu sidang perumusan dasar negara.
*1 Kedudukan Pancasila | Menganalisis Pancasila sebagai dasar negara, pandangan hidup, dan ideologi.
*2 Tata urutan peraturan | Menganalisis tata urutan peraturan perundang-undangan.
2 Pancasila sumber hukum | Menjelaskan Pancasila sebagai sumber hukum negara.
*4 Kedudukan warga negara | Menjelaskan peran dan kedudukan warga negara.`,
    11: `*1 Rumusan dan makna sila | Menjelaskan rumusan sila dan kaitannya satu sama lain.
*4 Demokrasi berdasarkan Pancasila | Menjelaskan praktik demokrasi dan musyawarah di Indonesia.
*2 Pemberlakuan UUD 1945 | Menganalisis masa pemberlakuan UUD 1945. | Berapa kali UUD 1945 diubah?
4 Lembaga-lembaga negara | Menjelaskan tugas lembaga negara. | Lembaga mana yang anggotanya terbanyak pada bagan?`,
    12: `*1 Pancasila identitas bangsa | Membiasakan perilaku yang sesuai nilai Pancasila.
*2 Hak dan kewajiban warga negara | Menganalisis pelaksanaan hak dan kewajiban warga negara.
*2 Perlindungan hukum | Menjelaskan perlindungan dan penegakan hukum. | Apa yang ditunjukkan data kasus dari tahun ke tahun?
4 Menjaga ketahanan negara | Menjelaskan peran pelajar dalam menjaga ketahanan negara.
3 Hidup rukun di masyarakat | Menyusun langkah menjaga kerukunan masyarakat.`,
  });
  isi("sejarah", {
    10: `*1 Pengantar ilmu sejarah | Menjelaskan manusia, ruang, dan waktu dalam sejarah.
*1 Sumber dan penelitian sejarah | Menjelaskan langkah penelitian sejarah.
*1 Asal-usul nenek moyang bangsa | Menjelaskan asal-usul bangsa Indonesia dan jalur rempah dengan pandangan yang sesuai Islam.
1 Kerajaan Hindu-Buddha | Menjelaskan perkembangan kerajaan Hindu-Buddha sebagai pengetahuan sejarah. | Kerajaan mana yang berdiri lebih dahulu, selisih berapa tahun?
2 Garis waktu | Menyusun garis waktu peristiwa. | Tahun 1511 termasuk abad ke berapa?`,
    11: `*1 Kedatangan bangsa Barat | Menjelaskan tujuan dan akibat kedatangan bangsa Barat.
*1 Kebijakan penjajah | Menjelaskan tanam paksa dan kebijakan penjajah lainnya. | Apa arti angka hasil tanam paksa pada tabel?
*1 Perlawanan rakyat daerah | Menjelaskan perlawanan rakyat dan ulama, termasuk Perang Banjar. | Berapa tahun Perang Banjar berlangsung?
2 Menganalisis sebab-akibat | Menganalisis sebab-akibat peristiwa sejarah.`,
    12: `*1 Mempertahankan kemerdekaan | Menjelaskan perjuangan bersenjata dan diplomasi.
*1 Awal kemerdekaan | Menjelaskan keadaan politik dan ekonomi pada awal kemerdekaan.
*1 Masa pemerintahan Sukarno | Menjelaskan demokrasi parlementer dan demokrasi terpimpin. | Berapa kali kabinet berganti pada masa parlementer?
2 Membandingkan sumber | Membandingkan beberapa sumber tentang satu peristiwa.`,
  });
  isi("geografi", {
    10: `*1 Konsep dasar geografi | Menjelaskan objek, prinsip, dan pendekatan geografi.
*1 Dasar pemetaan | Membaca skala, simbol, dan koordinat peta. | Skala 1 : 25.000, jarak 8 cm. Berapa km?
*1 Sistem Informasi Geografis | Menjelaskan manfaat SIG dan peta digital.
2 Langkah penelitian geografi | Menyusun pertanyaan dan rencana pengamatan. | Berapa titik yang perlu diamati?`,
    11: `*1 Posisi strategis Indonesia | Menjelaskan keuntungan letak Indonesia. | Beda 15° bujur sama dengan berapa jam?
*1 Sumber daya alam Indonesia | Menganalisis pemanfaatan sumber daya alam secara bertanggung jawab.
*1 Keanekaragaman hayati | Menjelaskan sebaran flora dan fauna serta penyebabnya.
2 Membaca data sumber daya | Mengolah data sumber daya menjadi grafik. | Provinsi mana penghasil terbesar?`,
    12: `*1 Konsep wilayah | Menjelaskan wilayah formal dan fungsional.
*1 Interaksi antarwilayah | Menganalisis interaksi desa dan kota. | Kota mana yang tarikannya lebih kuat menurut jumlah penduduk dan jaraknya?
*1 Pembangunan berkelanjutan | Menjelaskan pembangunan yang menjaga lingkungan.
2 Menilai pembangunan daerah | Menilai pembangunan daerah dari data. | Indikator mana yang meningkat?`,
  });
  isi("ekonomi", {
    10: `*1 Hakikat ilmu ekonomi | Menjelaskan kebutuhan, kelangkaan, dan pilihan.
*1 Masalah pokok ekonomi | Menjelaskan produksi, distribusi, dan konsumsi.
*1 Biaya peluang | Menentukan biaya peluang dari suatu pilihan. | Pilih kerja Rp100.000 atau kerja Rp80.000. Berapa biaya peluangnya?
1 Pelaku ekonomi | Menjelaskan peran rumah tangga, perusahaan, dan pemerintah.
2 Mengamati kegiatan ekonomi | Mengamati usaha di sekitar dan mencatatnya. | Berapa pendapatan sehari usaha itu?`,
    11: `*1 Aliran pendapatan | Menjelaskan aliran barang, jasa, dan uang antarpelaku ekonomi.
*1 Pendapatan nasional | Menghitung dan menafsirkan pendapatan nasional dan pendapatan per kapita. | Pendapatan 1.000 triliun, penduduk 250 juta. Per kapita?
*1 Pertumbuhan dan kemiskinan | Menganalisis pertumbuhan ekonomi, kesenjangan, dan solusinya termasuk zakat. | Dari 200 menjadi 210, tumbuh berapa persen?
1 Keuangan digital | Menjelaskan manfaat, risiko, dan hukum layanan keuangan digital.
2 Mencari data ekonomi | Mengumpulkan data ekonomi dari sumber terpercaya.`,
    12: `*1 Kerja sama ekonomi antarnegara | Menjelaskan bentuk dan manfaat kerja sama ekonomi.
*1 Hambatan perdagangan | Menjelaskan tarif, kuota, dan pengaruhnya. | Barang Rp100.000 dikenai bea 10%. Harganya menjadi?
*1 Persamaan dasar akuntansi | Menjelaskan harta, utang, dan modal. | Harta 50 juta, utang 15 juta. Modalnya?
2 Neraca perdagangan | Menganalisis data ekspor dan impor. | Surplus atau defisit?`,
  });
  isi("sosiologi", {
    10: `*1 Sosiologi sebagai ilmu | Menjelaskan fungsi dan objek sosiologi.
*1 Individu, kelompok, dan masyarakat | Menjelaskan hubungan individu dan kelompok.
*1 Sosialisasi dan nilai | Menjelaskan pembentukan kepribadian serta nilai dan norma.
1 Ragam gejala sosial | Mengidentifikasi gejala sosial di sekitar.
2 Observasi sosial | Mengamati dan mencatat gejala sosial. | Berapa persen responden yang setuju?`,
    11: `*1 Masalah sosial | Menganalisis penyebab dan akibat masalah sosial.
*1 Kemiskinan dan kesenjangan | Menjelaskan kemiskinan dan solusi berbasis zakat dan kepedulian. | Berapa persen penduduk miskin pada data?
*1 Pemberdayaan masyarakat | Menjelaskan tahap pemberdayaan masyarakat.
2 Mengolah data sosial | Mengolah hasil wawancara dan angket menjadi tabel.`,
    12: `*1 Kelompok sosial | Menjelaskan jenis dan pembentukan kelompok sosial.
*1 Perbedaan dan lapisan sosial | Menjelaskan perbedaan dan lapisan sosial di masyarakat.
*1 Hidup dalam masyarakat beragam | Menjelaskan sikap adil di masyarakat yang beragam.
2 Laporan penelitian | Menyusun laporan penelitian sosial. | Berapa responden yang mewakili?`,
  });
  isi("biologi", {
    10: `*1 Klasifikasi makhluk hidup | Menerapkan prinsip klasifikasi dan penamaan ilmiah.
*1 Virus | Menjelaskan ciri, peranan, dan pencegahan penyakit karena virus. | 1 orang menulari 2 orang. Setelah 5 kali penularan, berapa kasus baru?
*1 Bakteri | Menjelaskan peranan bakteri yang menguntungkan dan merugikan. | Membelah tiap 20 menit. Dari 1 sel, setelah 1 jam?
1 Jamur | Menjelaskan ciri dan peranan jamur.
2 Pengamatan mikroskop | Memakai mikroskop dan mencatat hasil pengamatan.`,
    11: `*1 Struktur dan fungsi sel | Menjelaskan organel sel dan fungsinya.
*1 Transpor membran | Menjelaskan difusi, osmosis, dan transpor aktif.
*1 Pembelahan sel | Membedakan mitosis dan meiosis. | Sel 46 kromosom, hasil meiosis berapa kromosom?
1 Enzim dan metabolisme | Menjelaskan kerja enzim, respirasi, dan fotosintesis. | Pada suhu berapa enzim paling aktif menurut grafik?
2 Percobaan sel dan enzim | Melakukan percobaan osmosis atau enzim.`,
    12: `*1 Materi genetik | Menjelaskan hubungan DNA, gen, dan kromosom.
*1 Hukum Mendel | Menghitung perbandingan keturunan. | Aa x Aa menghasilkan perbandingan sifat berapa?
1 Kelainan bawaan | Menjelaskan pewarisan kelainan pada manusia. | Berapa persen kemungkinan anak membawa sifat itu?
2 Menganalisis silsilah | Membaca bagan silsilah pewarisan sifat.`,
  });
  isi("kimia", {
    10: `*1 Kimia di sekitar kita | Menjelaskan peran kimia dan aturan keselamatan.
*1 Materi dan perubahannya | Membedakan unsur, senyawa, campuran, dan perubahannya.
*1 Partikel materi | Membedakan atom, molekul, dan ion.
1 Hukum dasar kimia | Menerapkan hukum kekekalan massa. | 4 g zat A dan 6 g zat B habis bereaksi. Massa hasilnya?
2 Mengukur dalam percobaan | Mengukur massa dan volume dengan teliti. | Berapa rata-rata tiga kali pengukuran?`,
    11: `*1 Struktur atom dan sistem periodik | Menghubungkan susunan elektron dengan letak unsur. | Nomor atom 11, elektron terluarnya berapa?
*1 Ikatan kimia | Membedakan ikatan ion, kovalen, dan logam.
1 Bentuk molekul dan gaya antarmolekul | Menghubungkan bentuk molekul dengan sifat zat.
*1 Perubahan entalpi | Membedakan reaksi yang melepas dan menyerap panas. | ΔH = -50 kJ. Reaksi melepas atau menyerap panas?
2 Percobaan panas reaksi | Mengukur perubahan suhu reaksi.`,
    12: `*1 Larutan elektrolit | Membedakan larutan yang menghantar listrik dan yang tidak.
*1 Sifat koligatif larutan | Menjelaskan kenaikan titik didih dan penurunan titik beku. | Larutan mana yang titik didihnya lebih tinggi menurut tabel?
1 Reaksi redoks | Menentukan zat yang teroksidasi dan tereduksi.
2 Percobaan larutan | Menguji daya hantar larutan di sekitar.`,
  });
  isi("fisika", {
    10: `*1 Besaran dan satuan | Menjelaskan besaran pokok, turunan, dan satuannya. | 72 km/jam berapa m/s?
*1 Angka penting dan ketelitian | Menulis hasil ukur dengan angka penting yang tepat. | 0,050 ada berapa angka penting?
*1 Vektor dan gerak lurus | Menjumlahkan vektor dan menganalisis gerak lurus. | Berjalan 3 m ke timur lalu 4 m ke utara. Perpindahannya?
2 Mengolah data pengukuran | Mengolah data pengukuran menjadi grafik.`,
    11: `*1 Gerak dan gaya | Menganalisis gerak benda dengan hukum Newton. | Gaya 20 N, massa 4 kg. Percepatannya?
*1 Usaha, energi, dan momentum | Menghitung usaha, energi, dan momentum. | Benda 2 kg bergerak 3 m/s. Energi kinetiknya?
1 Keseimbangan benda | Menjelaskan torsi dan keseimbangan pada bangunan atau alat.
2 Percobaan hukum Newton | Merancang percobaan hubungan gaya dan percepatan.`,
    12: `*1 Listrik statis | Menjelaskan muatan, medan, dan potensial listrik.
*1 Arus dan hambatan | Menerapkan hukum Ohm dan Kirchhoff. | Hambatan 2 ohm dan 4 ohm disusun seri. Totalnya?
1 Medan magnet | Menjelaskan medan magnet di sekitar arus listrik.
2 Percobaan listrik | Mengukur arus dan tegangan dengan aman.`,
  });
  isi("inform", {
    10: `*1 Struktur data dan pengurutan | Menjelaskan pencarian dan pengurutan data. | Berapa kali tukar untuk mengurutkan 3, 1, 2?
*1 Mengumpulkan data berkualitas | Melaksanakan pengumpulan data yang tertib. | Berapa data yang kosong atau ganda?
*2 Sistem komputer dan sistem operasi | Menjelaskan cara kerja komputer dan peran sistem operasi.
*2 Pencarian lanjutan | Memakai mesin pencari dengan beberapa syarat.
2 Kata sandi dan autentikasi | Menerapkan kata sandi kuat dan autentikasi dua langkah.`,
    11: `*1 Strategi algoritma | Membandingkan strategi penyelesaian masalah. | Cara mana yang langkahnya paling sedikit?
*4 Dasar pemrograman | Menulis program dengan percabangan dan perulangan. | Berapa kali perulangan ini berjalan?
*2 Riset dengan mesin pencari | Mencari dan menilai sumber untuk riset.
3 Sumber data terbuka | Mengambil data dari sumber yang sah dan terpercaya.
1 Jaringan komputer | Menjelaskan model jaringan dan mengatasi gangguan sederhana.`,
    12: `*4 Program dengan struktur data | Membuat program yang mengolah daftar data. | Berapa rata-rata nilai dari daftar itu?
*3 Prediksi sederhana dari data | Membuat perkiraan dari data yang ada. | Bila naik 5 tiap bulan, bulan keenam berapa?
*2 Memeriksa gambar dan video | Memeriksa kebenaran gambar dan video.
2 Transaksi digital yang aman | Menjelaskan keamanan dan hukum transaksi digital.`,
  });
  isi("pjok", {
    10: `*1 Permainan bola kecil | Menerapkan keterampilan khusus bola kecil dalam permainan.
*1 Atletik | Memperbaiki teknik lari, lompat, dan lempar. | Berapa persen peningkatan catatanmu?
2 Kejujuran bertanding | Menunjukkan sikap jujur dan menilai pengaruhnya.
*4 Risiko gaya hidup | Mengevaluasi risiko rokok, kurang tidur, dan kurang gerak.
3 Tes kebugaran | Mengukur kebugaran awal. | Berapa kali baring duduk dalam 60 detik?`,
    11: `*1 Permainan bola besar | Menganalisis dan memperbaiki keterampilan bermain.
*1 Pencak silat | Mengevaluasi rangkaian gerak pencak silat.
*2 Strategi tim | Mengevaluasi strategi dan pembagian peran.
*3 Prinsip latihan | Menjelaskan prinsip latihan yang aman dan bertahap. | Zona latihan 60% dari denyut maksimal 200 berapa?`,
    12: `*1 Menilai keterampilan pilihan | Menilai keterampilan olahraga pilihannya.
*3 Program latihan mandiri | Menjalankan program latihan mandiri. | Berapa menit total latihan dalam 4 pekan?
2 Menjadi pengatur permainan | Berperan sebagai wasit atau pengatur pertandingan.
*4 Mengajak hidup sehat | Mengajak orang lain hidup aktif melalui media yang baik.`,
  });
  isi("seni", {
    10: `*1 Eksplorasi unsur dan prinsip | Mengeksplorasi unsur rupa dan prinsip desain di sekitar.
*4 Gambar perspektif | Menggambar bangunan dengan satu atau dua titik hilang.
*3 Bahan sekitar | Mencoba potensi bahan lokal untuk berkarya.
2 Menanggapi karya | Menanggapi karya dengan kosakata seni rupa. | Berapa nilai tiap aspek karya itu?`,
    11: `*1 Analisis karya | Menganalisis unsur dan prinsip desain dalam karya terapan.
*4 Kaligrafi dan ornamen | Membuat kaligrafi dengan ornamen yang serasi. | Berapa perbandingan panjang dan lebar bidangnya?
*3 Alat dan teknik | Menerapkan alat dan bahan sesuai gagasan.
5 Isu di sekitar | Mengangkat isu sekitar menjadi gagasan karya.`,
    12: `*1 Membandingkan desain | Membandingkan keefektifan desain pada beberapa benda.
*4 Rancangan karya akhir | Merancang karya akhir beserta bahan dan jadwalnya. | Berapa hari untuk setiap tahap?
*3 Kerja sama lintas bidang | Menghubungkan seni dengan bidang lain dalam karya bersama.
2 Refleksi proses | Merefleksikan perkembangan karya.`,
  });
  isi("prakarya", {
    10: `*1 Produk nusantara | Mengamati kerajinan nusantara dan sisi kenyamanannya.
*1 Nilai ekonomi kerajinan | Menganalisis harga dan nilai jual kerajinan. | Biaya Rp15.000, dijual Rp25.000. Labanya?
*2 Memodifikasi bahan dan bentuk | Merancang perubahan bahan atau bentuk produk.
3 Contoh produk | Membuat contoh awal produk.
4 Masukan pengguna | Mengumpulkan masukan dari calon pembeli. | Berapa persen yang menyukai produk?`,
    11: `*1 Potensi diri dan lingkungan | Menganalisis kekuatan dan peluang usaha.
*2 Perencanaan produk | Merencanakan produk, bahan, dan biaya. | Berapa biaya untuk 10 buah?
*3 Membuat contoh produk | Membuat contoh produk usaha.
4 Menilai kelayakan | Menilai kelayakan produk dan harga. | Berapa buah agar balik modal?`,
    12: `*1 Peluang pasar | Menganalisis kebutuhan pasar terkini.
*2 Rencana usaha | Menyusun rencana usaha lengkap. | Berapa modal awalnya?
*3 Produksi massal kecil | Membuat produk dalam jumlah kecil dengan mutu seragam. | Dari 20 buah, berapa yang cacat?
4 Refleksi produksi | Merefleksikan kerja tim dan proses produksi.`,
  });
  isi("media", {
    10: `*1 Ide produk digital | Merancang konten yang bernilai guna dan jujur.
*2 Perencanaan produksi | Menyusun rencana, anggaran, dan pembagian tugas. | Berapa biaya dan berapa hari pengerjaannya?
*3 Perangkat dan jaringan | Memilih perangkat dan jaringan yang sesuai. | Video 300 MB pada 10 MB per detik terkirim berapa detik?
3 Fotografi benda | Memotret produk dengan cahaya dan susunan yang baik.
5 Prinsip nilai jual | Menjelaskan hal yang membuat konten bernilai jual.`,
    11: `*1 Merancang citra karya | Menentukan tema, gaya, dan pesan karya yang konsisten.
*2 Mengevaluasi praproduksi | Mengevaluasi rencana dan naskah konten.
*2 Mengevaluasi produksi | Mengevaluasi proses pengambilan gambar dan suara. | Berapa menit bahan mentah untuk 1 menit hasil?
3 Penyuntingan | Menyunting konten dengan rapi dan sesuai adab.`,
    12: `*3 Perangkat keras produksi | Memakai perangkat keras untuk produksi yang baik.
*3 Perangkat lunak produksi | Memakai perangkat lunak untuk penyuntingan lanjutan.
*4 Mengelompokkan platform | Membandingkan platform menurut sasaran dan aturannya. | Platform mana yang jangkauannya terbesar pada data?
5 Rencana usaha konten | Menyusun rencana usaha konten yang halal.`,
  });
})(window.TPBG);
