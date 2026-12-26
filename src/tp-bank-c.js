// ============================================================
//  BANK TUJUAN PEMBELAJARAN (TP) — PAKET C (kelas 10–12), SEMESTER GENAP  (draf; format lihat tp-bank-a.js)
//  Kelas 10 = Fase E, kelas 11–12 = Fase F (CP 2025). Pembagian ke kelas & semester adalah usulan lembaga.
//  Penempatan per kelas diselaraskan dengan contoh alur TP di Panduan Mata Pelajaran 2025 (Kemendikdasmen); kalimatnya tulisan lembaga.
// ============================================================
window.TPB = window.TPB || {};
(function (T) {
  const isi = (k, o) => { T[k] = Object.assign(T[k] || {}, o); };
  isi("matematika", {
    10: `*2 Sistem pertidaksamaan linear dua variabel | Menyelesaikan masalah sistem pertidaksamaan linear dua variabel. | Apakah (2,3) memenuhi x + y < 6?
*2 Persamaan dan fungsi kuadrat | Menyelesaikan persamaan kuadrat dan menggambar grafik fungsinya. | Akar x² - 5x + 6 = 0?
2 Fungsi eksponensial | Menyelesaikan persamaan dan fungsi eksponensial. | 2^x = 32, x = ?
*3 Trigonometri dasar | Memakai sinus, cosinus, dan tangen sudut lancip. | Tinggi pohon bila jarak 10 m dan sudut 45 derajat?
*4 Kuartil dan box plot | Menentukan kuartil dan menafsirkan box plot. | Jangkauan interkuartil data ini?
4 Diagram pencar | Menjelaskan hubungan dua variabel dengan diagram pencar. | Hubungannya naik, turun, atau tidak ada?`,
    11: `*2 Komposisi dan invers fungsi | Menentukan komposisi dan invers fungsi. | f(x) = 2x + 3, inversnya?
*3 Lingkaran | Menjelaskan hubungan busur, tali busur, sudut pusat, dan sudut keliling. | Sudut pusat 80 derajat, sudut kelilingnya?
*1 Barisan dan deret | Menerapkan barisan dan deret aritmetika dan geometri. | Suku ke-10 dari 3, 7, 11, ...?
*2 Transformasi fungsi | Menjelaskan pergeseran dan perubahan grafik fungsi. | y = x² digeser 3 ke kanan menjadi?
1 Pinjaman dan bunga | Menghitung pertumbuhan pinjaman berbunga sebagai model matematika, disertai penjelasan hukum riba. | Berapa total yang membengkak setelah 3 tahun?`,
    12: `*4 Permutasi dan kombinasi | Menghitung banyak susunan dan pilihan. | Memilih 2 dari 5 santri ada berapa cara?
*4 Peluang kejadian majemuk | Menentukan peluang kejadian saling lepas dan saling bebas. | Peluang dua dadu berjumlah 7?
*4 Regresi linear sederhana | Memperkirakan garis yang paling sesuai dengan data. | Perkirakan nilai y saat x = 10.
4 Asosiasi dan sebab-akibat | Membedakan hubungan data dan sebab-akibat.
*2 Pemantapan akhir jenjang | Berlatih soal seluruh elemen dan membahas kesalahan. | Tipe soal mana yang masih sulit?`,
  });
  isi("bindo", {
    10: `*2 Teks negosiasi | Mengevaluasi isi dan cara bernegosiasi yang santun. | Hitung selisih tawaran dan kesepakatannya.
*4 Menulis teks negosiasi | Menulis teks negosiasi untuk mencapai kesepakatan.
*2 Biografi tokoh | Mengevaluasi teladan dalam teks biografi. | Susun garis waktu tokohnya.
*4 Menulis biografi singkat | Menulis biografi singkat ulama atau tokoh.
*2 Puisi | Menafsirkan makna dan gaya bahasa puisi.
3 Presentasi gagasan | Mempresentasikan gagasan secara runtut dan kritis.
1 Menyimak kritis | Mengevaluasi pesan dari ceramah atau siaran.`,
    11: `*2 Karya ilmiah | Mengevaluasi susunan dan bukti dalam karya ilmiah. | Apakah data mendukung simpulannya?
*4 Menulis karya ilmiah sederhana | Menulis karya ilmiah sederhana dengan rujukan.
*2 Resensi buku | Membandingkan isi beberapa resensi.
*4 Menulis resensi | Menulis resensi buku yang bermanfaat.
3 Diskusi dan sanggahan | Menyampaikan sanggahan dengan adab dan logika.
1 Mengapresiasi teks sastra | Mengapresiasi teks sastra yang didengar.`,
    12: `*2 Artikel opini dan editorial | Mengevaluasi pendapat dan bukti dalam artikel opini. | Periksa angka yang dipakai penulis.
*4 Menulis artikel opini | Menulis artikel opini yang logis.
*4 Surat lamaran | Menulis surat lamaran kerja atau pendaftaran studi.
3 Gelar wicara | Menyajikan gagasan dalam gelar wicara.
*2 Pemantapan akhir jenjang | Berlatih soal bacaan informasi dan sastra.`,
  });
  isi("bing", {
    10: `*2 Narrative text | Menganalisis alur dan pesan tersirat cerita.
*1 Expressing opinions | Menyatakan pendapat dan alasannya.
*3 Writing recount | Menulis pengalaman atau peristiwa bersejarah. | Put the events in order by year.
2 Descriptive and report text | Menyimpulkan informasi dari teks deskripsi dan laporan. | What do the numbers mean?
3 Presenting ideas | Mempresentasikan gagasan dengan media sederhana.`,
    11: `*2 Analytical exposition | Mengevaluasi pendapat dan alasan dalam teks eksposisi.
*3 Writing exposition | Menulis eksposisi pendek dengan alasan yang jelas. | Use one statistic to support it.
*1 Discussing current issues | Berdiskusi tentang isu terkini.
2 Explanation text | Memahami penjelasan tentang suatu proses.
3 Formal letters | Menulis surat resmi.`,
    12: `*2 News and articles | Mengevaluasi informasi tersurat dan tersirat dalam artikel. | Check the figures in the article.
*3 Application letter | Menulis surat lamaran atau motivasi.
*1 Interview | Melakukan tanya jawab wawancara.
3 Revising my writing | Memperbaiki tata bahasa dan tanda baca tulisan sendiri.
*2 Final review | Berlatih soal bacaan dan kosakata.`,
  });
  isi("pancasila", {
    10: `*3 Bhinneka Tunggal Ika sebagai modal sosial | Menjelaskan makna semboyan sebagai modal hidup bersama.
*3 Gotong royong dan ekonomi | Menjelaskan gotong royong dalam ekonomi yang adil. | Hitung pembagian hasil koperasi.
*4 Pertahanan dan keamanan | Menjelaskan sistem pertahanan dan keamanan negara.
*4 Indonesia dalam hubungan antarnegara | Menganalisis peran Indonesia dalam hubungan antarnegara.
2 Taat hukum | Menerapkan perilaku taat hukum.`,
    11: `*2 Demokrasi dan keterbukaan informasi | Menunjukkan sikap bertanggung jawab di era keterbukaan informasi.
*4 Sistem pemerintahan | Menganalisis sistem pemerintahan dan lembaga negara. | Baca bagan: berapa lembaga dan apa tugasnya?
*2 Perubahan UUD 1945 | Menjelaskan masa berlakunya UUD 1945 dan alasan perubahannya.
1 Keterkaitan sila-sila | Menjelaskan keterkaitan sila-sila Pancasila.`,
    12: `*2 Pelanggaran hak dan kewajiban | Menganalisis kasus pelanggaran hak dan pengingkaran kewajiban serta solusinya.
*1 Pancasila di kehidupan global | Menganalisis peluang dan tantangan penerapan nilai Pancasila.
*3 Konflik dan solusi | Menganalisis potensi konflik keberagaman dan solusinya.
*4 Ancaman terhadap negara | Menganalisis ancaman, tantangan, hambatan, dan gangguan.
3 Kegiatan gotong royong | Merancang kegiatan gotong royong. | Susun anggaran kegiatannya.
*2 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("sejarah", {
    10: `*1 Berpikir sejarah | Menjelaskan urutan waktu, sebab-akibat, dan perubahan dalam sejarah. | Susun garis waktu peristiwa.
*1 Kerajaan Islam di Nusantara | Menjelaskan perkembangan kerajaan Islam dan pengaruhnya.
*1 Masuknya Islam ke Nusantara | Menjelaskan teori dan bukti masuknya Islam. | Selisih abad antara dua teori itu?
2 Menilai sumber sejarah | Membedakan sumber primer dan sekunder.`,
    11: `*1 Pergerakan kebangsaan | Menjelaskan tumbuhnya organisasi pergerakan. | Urutkan menurut tahun berdirinya.
*1 Pendudukan Jepang | Menjelaskan keadaan pada masa pendudukan Jepang.
*1 Proklamasi kemerdekaan | Menjelaskan peristiwa sekitar proklamasi dan peran ulama.
2 Penelitian sejarah lokal | Mengumpulkan informasi sejarah daerah.`,
    12: `*1 Masa pemerintahan Suharto | Menjelaskan perkembangan pada masa pemerintahan Suharto. | Baca tabel ekonomi: apa perubahannya?
*1 Reformasi | Menjelaskan penyebab dan perkembangan Reformasi.
2 Menilai peristiwa dengan adil | Menilai peristiwa dari beberapa sumber.
*1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("geografi", {
    10: `*1 Litosfer | Menjelaskan susunan bumi dan pengaruhnya bagi kehidupan.
*1 Atmosfer | Menjelaskan cuaca, iklim, dan pengaruhnya. | Hitung rata-rata suhu sepekan.
*1 Hidrosfer | Menjelaskan siklus air dan pemanfaatan perairan.
1 Peta dan penginderaan jauh | Memakai peta dan citra untuk membaca wilayah. | Skala 1:100.000, 3 cm berapa km?
2 Mengamati lingkungan | Mengamati dan melaporkan gejala geografi di sekitar.`,
    11: `*1 Kependudukan | Menganalisis jumlah, sebaran, dan masalah penduduk. | Hitung kepadatan penduduk kabupatenmu.
*1 Lingkungan hidup dan perubahan iklim | Menjelaskan perubahan iklim dan pelestarian lingkungan.
*1 Kebencanaan | Menjelaskan jenis bencana dan mitigasinya.
2 Projek peta tematik | Membuat peta tematik sederhana.`,
    12: `*1 Pembangunan wilayah | Menganalisis wilayah dan perkembangannya.
*1 Kerja sama antarnegara | Menjelaskan kerja sama dan ciri negara maju dan berkembang. | Bandingkan dua indikator pada tabel.
2 Menganalisis data wilayah | Mengolah data wilayah menjadi grafik.
*1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("ekonomi", {
    10: `*1 Lembaga keuangan bank dan nonbank | Membedakan produk keuangan dan risikonya, termasuk tinjauan riba.
*1 Laporan keuangan pribadi | Menyusun catatan keuangan pribadi. | Hitung sisa uang saku sebulan.
*1 Pasar dan harga keseimbangan | Menjelaskan permintaan, penawaran, dan keseimbangan. | Pada harga berapa jumlahnya sama?
2 Mengamati masalah ekonomi | Mengamati masalah ekonomi di sekitar dan mengusulkan solusi.`,
    11: `*1 Ketenagakerjaan | Menjelaskan masalah ketenagakerjaan dan solusinya. | Hitung tingkat pengangguran dari tabel.
*1 Uang dan inflasi | Menjelaskan uang, inflasi, dan akibatnya. | Harga naik 5% dari Rp20.000 menjadi?
*1 APBN dan pajak | Menjelaskan APBN dan APBD serta fungsinya.
2 Menganalisis data ekonomi | Menafsirkan grafik dan tabel ekonomi.`,
    12: `*1 Akuntansi dasar | Mencatat transaksi dalam persamaan dasar akuntansi. | Harta 10 juta, utang 3 juta, modalnya?
*1 Laporan keuangan usaha | Menyusun laporan keuangan sederhana. | Hitung laba dari data ini.
1 Perdagangan internasional | Menjelaskan perdagangan internasional dan dampaknya.
*1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("sosiologi", {
    10: `*1 Status dan peran sosial | Menjelaskan status dan peran individu dalam kelompok.
*1 Interaksi dan lembaga sosial | Menjelaskan hubungan sosial dan peran lembaga sosial.
*1 Penyimpangan dan pengendalian sosial | Menjelaskan penyimpangan dan cara mencegahnya. | Baca data kasus: naik atau turun?
2 Penelitian sosial sederhana | Mewawancarai dan melaporkan hasil pengamatan. | Sajikan jawaban dalam persen.`,
    11: `*1 Konflik sosial | Menganalisis penyebab konflik dan penyelesaiannya.
*1 Integrasi sosial | Menjelaskan cara membangun persatuan masyarakat.
*2 Projek pemberdayaan | Merancang kegiatan pemberdayaan masyarakat. | Susun anggaran dan sasaran.
2 Mengkaji masalah sosial | Mengkaji masalah sosial di sekitar. | Buat tabel hasil kajian.`,
    12: `*1 Perubahan sosial | Menganalisis perubahan sosial budaya dan dampaknya.
*1 Globalisasi | Menjelaskan globalisasi dan sikap yang tepat.
*1 Kesetaraan dalam perbedaan sosial | Menjelaskan sikap adil dalam perbedaan sosial.
*1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("biologi", {
    10: `*1 Ekosistem | Menganalisis hubungan antarkomponen ekosistem. | Bila energi turun 90% tiap tingkat, sisanya?
*1 Perubahan lingkungan | Menjelaskan pencemaran dan upaya mengatasinya.
1 Keanekaragaman hayati | Menjelaskan klasifikasi dan pelestarian keanekaragaman hayati.
2 Percobaan lingkungan | Merancang pengamatan lingkungan dan melaporkannya.`,
    11: `*1 Sistem organ dan koordinasi | Menganalisis kerja sama sistem organ tubuh. | Hitung denyut nadi dan artinya.
2 Pengamatan ilmiah | Melakukan pengamatan dan menulis laporan.
1 Sintesis protein | Menjelaskan peran DNA dan RNA dalam pembentukan protein secara sederhana.`,
    12: `*1 Pewarisan sifat | Menerapkan prinsip pewarisan sifat. | Perbandingan keturunan Aa x Aa?
1 Bioteknologi modern | Menganalisis bioteknologi modern dan etikanya.
2 Kajian ilmiah | Menilai informasi ilmiah dari beberapa sumber.
1 Pertumbuhan dan perkembangan | Menjelaskan pertumbuhan makhluk hidup.`,
  });
  isi("kimia", {
    10: `*1 Struktur atom | Menjelaskan partikel penyusun atom. | Nomor atom 11, massa 23. Neutronnya?
*1 Reaksi kimia dan persamaannya | Menulis dan menyetarakan persamaan reaksi. | Setarakan: H2 + O2 menjadi H2O.
1 Stoikiometri dasar | Menghitung jumlah zat dalam reaksi. | 18 gram air berapa mol?
2 Percobaan sederhana | Melakukan percobaan dengan aman dan melaporkannya.`,
    11: `*1 Laju reaksi | Menjelaskan faktor yang memengaruhi laju reaksi. | Bandingkan waktu dua percobaan.
1 Kesetimbangan kimia | Menjelaskan kesetimbangan dan penerapannya.
2 Praktikum | Melakukan praktikum dan mengolah data.`,
    12: `*1 Senyawa karbon | Menjelaskan senyawa karbon di sekitar.
1 Sel elektrokimia | Menjelaskan baterai dan korosi.
2 Kajian kimia sehari-hari | Mengkaji penggunaan bahan kimia di rumah. | Baca takaran pada label.`,
  });
  isi("fisika", {
    10: `*1 Gerak parabola | Menganalisis gerak dua dimensi. | Di titik puncak, kecepatan tegaknya berapa?
*1 Energi alternatif | Menganalisis pemanfaatan energi alternatif. | Panel 100 W selama 5 jam, energinya?
1 Pengukuran | Memakai alat ukur dengan benar. | Baca hasil jangka sorong ini.
2 Percobaan gerak | Merancang percobaan gerak dan mengolah datanya.`,
    11: `*1 Fluida | Menerapkan hukum fluida dalam kehidupan sehari-hari. | Tekanan pada kedalaman 2 m?
*1 Kalor dan termodinamika | Menghitung perpindahan kalor dan menjelaskan hukum termodinamika pada alat sehari-hari. | Berapa kalor untuk memanaskan 1 kg air dari 25°C ke 75°C? (c = 4.200 J/kg°C)
1 Gelombang | Menganalisis gejala gelombang. | v = f x lambda, berapa v?
2 Praktikum | Melakukan praktikum dan mengolah data.`,
    12: `*1 Rangkaian listrik | Mengevaluasi rangkaian listrik. | V = 12, R = 4. Arusnya?
1 Elektromagnetik | Menjelaskan gejala elektromagnetik dan pemanfaatannya.
2 Kajian teknologi | Mengkaji penerapan fisika pada teknologi.
1 Fisika modern | Menjelaskan gejala kuantum dan radioaktivitas serta pemanfaatannya.`,
  });
  isi("inform", {
    10: `*2 Pengolah dokumen dan angka | Mengolah dokumen, lembar kerja, dan presentasi secara terpadu. | Pakai rumus IF dan AVERAGE.
*1 Algoritma dan pseudocode | Merancang penyelesaian masalah dalam pseudocode. | Berapa langkah untuk 10 data?
*2 Memeriksa fakta | Memeriksa kebenaran informasi dengan membaca lateral.
2 Keamanan jaringan dasar | Menerapkan pengaturan keamanan dasar.
2 Hak cipta dan adab digital | Menghargai karya orang lain dan menjaga adab digital.`,
    11: `*3 Mengolah data | Mengolah data terpercaya untuk mengambil keputusan. | Buat tabel ringkasan dan jelaskan.
*2 Konten digital | Membuat konten digital yang bermanfaat.
*2 Keamanan data dan kata sandi | Mengelola kata sandi dan melindungi data.
1 Memilih solusi terbaik | Membandingkan beberapa cara penyelesaian. | Cara mana yang langkahnya paling sedikit?
4 Program sederhana | Membuat program sederhana.`,
    12: `*1 Merancang produk digital | Menjelaskan tahap pengembangan produk digital.
*4 Projek program atau lembar kerja | Membuat projek yang berguna bagi lembaga. | Uji dengan 5 data berbeda.
*2 Hukum dan etika digital | Menjelaskan aturan digital di Indonesia.
3 Laporan berbasis data | Menyusun laporan berdasarkan data.`,
  });
  isi("pjok", {
    10: `*1 Permainan bola | Menerapkan keterampilan gerak khusus dalam permainan. | Hitung persentase tembakan berhasil.
*1 Pencak silat | Merangkai gerak serang dan bela dengan aman.
*3 Kebugaran terukur | Mengikuti latihan kebugaran dan mengukur hasilnya. | Buat grafik hasil empat pekan.
2 Kepemimpinan tim | Mengambil keputusan dan memimpin dalam tim.
4 Pertolongan pertama | Mempraktikkan pertolongan pertama.`,
    11: `*1 Evaluasi keterampilan gerak | Menilai dan memperbaiki keterampilan gerak.
*3 Program kebugaran | Menyusun program kebugaran pribadi. | Hitung denyut nadi maksimalmu.
*4 Gaya hidup sehat | Mengajak orang lain hidup sehat.
2 Sportivitas | Menilai perilaku jujur dalam permainan.`,
    12: `*3 Hasil program kebugaran | Mengevaluasi hasil program kebugaran. | Bandingkan data awal dan akhir.
*1 Strategi permainan | Mengevaluasi strategi dalam permainan.
*4 Tindakan penyelamatan | Mempraktikkan tindakan penyelamatan sesuai prosedur.
4 Pola makan seimbang | Mengajak pola makan seimbang.`,
  });
  isi("seni", {
    10: `*4 Kaligrafi atau desain | Membuat kaligrafi atau desain dengan gaya pilihan. | Tentukan perbandingan ukuran karyamu.
*3 Seni dan bidang lain | Menghubungkan seni dengan bidang ilmu lain.
*5 Karya ajakan kebaikan | Membuat karya yang mengajak kepada kebaikan.
2 Refleksi karya | Menuliskan refleksi karya sendiri dan teman.`,
    11: `*1 Eksplorasi unsur rupa | Mengeksplorasi unsur rupa dan prinsip desain.
*4 Karya fungsional | Membuat karya yang berguna. | Hitung biaya bahan.
*3 Potensi bahan sekitar | Menganalisis bahan di lingkungan sekitar.
2 Apresiasi | Menilai karya dengan istilah yang tepat.`,
    12: `*4 Karya akhir | Membuat karya akhir dengan teknik yang dikuasai. | Susun jadwal dan anggaran.
*5 Pameran | Menyelenggarakan pameran karya.
2 Portofolio | Menyusun portofolio dan refleksi.`,
  });
  isi("prakarya", {
    10: `*1 Kerajinan nusantara | Mengeksplorasi kerajinan nusantara dari sisi guna dan nilai jual.
*2 Rancangan produk | Merancang produk sesuai kebutuhan pasar. | Hitung ukuran dan biaya bahan.
*3 Membuat dan mengemas | Membuat produk bernilai jual beserta kemasannya. | Tentukan harga jualnya.
4 Evaluasi produk | Mengevaluasi produk dan memberi saran perbaikan.`,
    11: `*1 Peluang usaha | Menganalisis peluang usaha kerajinan.
*2 Proposal usaha | Menyusun proposal usaha sederhana. | Hitung modal dan titik impas.
*3 Produksi dan pengemasan | Membuat produk sesuai proposal.
4 Evaluasi usaha | Mengevaluasi proses produksi.`,
    12: `*3 Pemasaran produk | Memasarkan produk dengan jujur. | Hitung laba penjualan.
*4 Evaluasi wirausaha | Mengevaluasi seluruh kegiatan wirausaha.
*2 Strategi pemasaran | Menyusun strategi pemasaran.
1 Peluang lanjutan | Mencari peluang usaha setelah lulus.`,
  });
  isi("media", {
    10: `*1 Konten wirausaha | Merancang konten sebagai produk usaha.
*2 Manajemen produksi | Mengatur tahap produksi secara efisien. | Susun jadwal dan anggaran.
*3 Produksi audio dan video | Membuat konten audio atau video yang baik.
4 Publikasi berkelanjutan | Menyusun jadwal publikasi.
5 Menilai jangkauan | Menilai tanggapan terhadap konten. | Hitung persentase tanggapan.`,
    11: `*1 Ciri khas kreator | Merancang ciri khas karya yang baik dan jujur.
*3 Produksi lanjutan | Memakai perangkat untuk produksi yang lebih baik.
5 Pengembangan usaha | Menyusun rencana usaha konten. | Hitung biaya dan pemasukan.`,
    12: `*2 Projek konten akhir | Mengelola projek konten dari awal sampai akhir.
*1 Portofolio profesional | Menyusun portofolio karya.
*5 Usaha konten | Mengevaluasi pengembangan usaha konten. | Bandingkan target dan hasil.
*4 Berbagai platform | Menyesuaikan konten untuk beberapa platform.
4 Etika publikasi | Menerapkan adab dan aturan publikasi.`,
  });
})(window.TPB);
