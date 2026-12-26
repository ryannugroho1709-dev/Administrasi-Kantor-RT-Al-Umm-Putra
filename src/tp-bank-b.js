// ============================================================
//  BANK TUJUAN PEMBELAJARAN (TP) — PAKET B (kelas 7–9), SEMESTER GENAP  (draf; format lihat tp-bank-a.js)
//  Disusun dari CP 2025 Fase D. Pembagian ke kelas & semester adalah usulan lembaga, boleh diubah guru.
//  Penempatan per kelas diselaraskan dengan contoh alur TP di Panduan Mata Pelajaran 2025 (Kemendikdasmen); kalimatnya tulisan lembaga.
// ============================================================
window.TPB = window.TPB || {};
(function (T) {
  const isi = (k, o) => { T[k] = Object.assign(T[k] || {}, o); };
  isi("matematika", {
    7: `*2 Bentuk aljabar | Menyatakan situasi sehari-hari dalam bentuk aljabar. | Harga 3 buku dan 2 pena bila buku x dan pena y?
*2 Menyederhanakan bentuk aljabar | Menyederhanakan bentuk aljabar dengan sifat komutatif, asosiatif, dan distributif. | 3x + 5 - x + 2 = ?
*2 Persamaan linear satu variabel | Menyelesaikan persamaan linear satu variabel dan masalahnya. | 2x + 7 = 19, x = ?
2 Pertidaksamaan linear satu variabel | Menyelesaikan pertidaksamaan linear satu variabel. | 3x < 12, nilai x yang mungkin?
*4 Hubungan antarsudut | Menentukan besar sudut pada garis berpotongan dan garis sejajar yang dipotong transversal. | Sudut pelurus 65 derajat berapa?
4 Jumlah sudut segitiga | Menentukan sudut yang belum diketahui pada segitiga. | Dua sudutnya 50 dan 60. Sudut ketiga?
*5 Diagram batang dan lingkaran | Menyajikan dan membaca data dalam diagram batang dan lingkaran. | Bagian 25% dari 40 santri berapa orang?
4 Kesebangunan | Menentukan syarat dua bangun sebangun dan menghitung sisi yang belum diketahui. | Tiang 2 m bayangannya 3 m. Pohon yang bayangannya 9 m tingginya berapa?`,
    8: `*2 Relasi dan fungsi | Menjelaskan relasi dan fungsi dengan diagram panah, tabel, dan grafik. | f(x) = 2x + 1, f(4) = ?
*2 Persamaan garis lurus | Menentukan gradien dan persamaan garis lurus. | Gradien garis lewat (0,1) dan (2,5)?
*2 Sistem persamaan linear dua variabel | Menyelesaikan SPLDV dalam masalah sehari-hari. | 2 buku + 1 pena Rp13.000; 1 buku + 1 pena Rp8.000. Harga buku?
*4 Teorema Pythagoras | Menunjukkan dan memakai teorema Pythagoras. | Sisi 6 dan 8, sisi miringnya?
*3 Luas permukaan dan volume prisma dan limas | Menentukan luas permukaan dan volume prisma dan limas. | Volume balok 5 x 4 x 3?
5 Mean, median, modus | Menentukan dan menafsirkan ukuran pemusatan data. | Rata-rata 6, 7, 8, 9?
4 Jaring-jaring bangun ruang | Membuat jaring-jaring prisma dan limas.`,
    9: `*4 Kekongruenan dan kesebangunan | Memakai sifat kekongruenan dan kesebangunan pada segitiga dan segiempat. | Tinggi tiang bila bayangannya 6 m, tongkat 1 m berbayang 2 m?
*3 Tabung, kerucut, dan bola | Menentukan luas permukaan dan volume tabung, kerucut, dan bola. | Volume tabung r = 7, t = 10?
*3 Lingkaran | Menghitung keliling, luas, panjang busur, dan luas juring. | Luas juring 90 derajat dengan r = 14?
*5 Peluang | Menentukan peluang dan frekuensi relatif kejadian tunggal. | Peluang mata dadu genap?
*4 Transformasi geometri | Menentukan hasil pergeseran, pencerminan, perputaran, dan perbesaran pada bidang koordinat. | Titik (2, 3) dicerminkan terhadap sumbu X menjadi titik berapa?
5 Sampel dan perbandingan data | Mengambil sampel dan membandingkan dua kelompok data. | Kelompok mana yang datanya lebih merata?
*1 Pemantapan TKA: bilangan dan aljabar | Berlatih soal bilangan, rasio, dan aljabar serta membahas kesalahan. | Soal tipe apa yang paling sering keliru?
*4 Pemantapan TKA: geometri dan data | Berlatih soal geometri, pengukuran, dan data.`,
  });
  isi("bindo", {
    7: `*2 Menganalisis teks prosedur | Menganalisis tujuan, bahan, dan langkah dalam teks prosedur. | Berapa langkah dan total waktunya?
*4 Menulis teks prosedur | Menulis teks prosedur dengan kalimat perintah yang jelas.
*2 Memahami berita | Menemukan unsur 5W+1H dan makna tersirat dalam berita. | Angka apa yang dipakai berita ini?
*3 Membacakan berita | Menyampaikan berita dengan suara dan intonasi yang jelas.
*4 Menulis tanggapan buku | Menulis tanggapan terhadap buku yang dibaca.
4 Surat pribadi dan surat resmi | Menulis surat dengan susunan dan bahasa yang tepat.
1 Menyimak pesan | Menganalisis pesan dari teks yang didengar.`,
    8: `*2 Menganalisis iklan, slogan, dan poster | Menilai pesan dan cara membujuk pada iklan, slogan, dan poster. | Benarkah klaim "diskon 50%" pada iklan ini?
*4 Menulis artikel ilmiah populer | Menulis artikel pendek dengan fakta dan sumber. | Sertakan satu data angka dan artinya.
*2 Menganalisis karya fiksi | Menganalisis unsur intrinsik cerita.
*4 Menulis puisi | Menulis puisi dengan pilihan kata yang tepat.
*3 Pidato | Menyampaikan pidato dengan susunan yang runtut.
1 Menyimak ulasan | Menganalisis pandangan dalam ulasan yang didengar.
4 Ejaan dan kalimat efektif | Memperbaiki tulisan sendiri sesuai kaidah.`,
    9: `*2 Teks diskusi | Menganalisis pendapat pro dan kontra dalam teks diskusi.
*4 Menulis pendapat | Menulis pendapat pro/kontra dengan alasan dan bukti. | Data apa yang menguatkan pendapatmu?
*2 Pemantapan TKA: teks informasi | Berlatih menemukan gagasan, simpulan, dan makna tersirat teks informasi. | Apa simpulan dari tabel dalam teks?
*2 Pemantapan TKA: teks sastra | Berlatih memahami tokoh, latar, dan amanat teks sastra.
3 Mempresentasikan usulan | Menyampaikan usul dan solusi secara lisan.
4 Menulis pengalaman inspiratif | Menulis cerita inspiratif yang runtut.
1 Menyimak dan menilai gagasan | Menilai gagasan dari ceramah yang didengar.`,
  });
  isi("bing", {
    7: `*1 School activities | Bertanya jawab tentang kegiatan di sekolah dan asrama.
*2 Descriptive text | Memahami teks deskripsi tentang orang, tempat, dan benda.
*3 Writing descriptive text | Menulis deskripsi pendek dengan susunan yang tepat. | Include size, number, or distance.
1 Asking and giving help | Meminta dan menawarkan bantuan dengan sopan.
2 Schedules and signs | Memahami jadwal dan tanda di tempat umum. | How long is the lesson?
3 Procedure text | Menulis langkah membuat sesuatu. | How many grams or minutes?`,
    8: `*1 Telling past events | Menceritakan kejadian lampau dengan simple past tense.
*2 Recount text | Memahami alur, rincian, dan makna tersirat teks recount.
*3 Writing recount | Menulis pengalaman pribadi secara runtut.
1 Giving opinions | Menyatakan setuju dan tidak setuju dengan alasan.
2 Notices and announcements | Memahami pengumuman dan pesan pendek. | When does it start and end?
3 Comparing things | Menulis perbandingan dua hal. | Compare the prices using numbers.`,
    9: `*2 Narrative text | Memahami alur dan pesan cerita.
*2 Report text | Memahami gagasan utama dan rincian teks laporan. | What do the numbers in the text show?
*3 Writing a short report | Menulis laporan pendek tentang hewan, tumbuhan, atau tempat.
1 Expressing hopes and plans | Menyatakan harapan dan rencana setelah lulus.
*2 Reading review | Berlatih soal bacaan dan kosakata.
3 Letters and messages | Menulis surat atau pesan sesuai keperluan.`,
  });
  isi("pancasila", {
    7: `*3 Keberagaman Indonesia | Mengenali keberagaman suku, agama, ras, dan antargolongan serta sikap yang tepat. | Baca data jumlah suku: apa artinya?
*4 Proklamasi Kemerdekaan | Menjelaskan peristiwa dan makna proklamasi. | Susun garis waktu peristiwanya.
4 Menjaga keutuhan wilayah | Memberi contoh menjaga lingkungan dan persatuan.
2 Menerapkan norma | Menerapkan norma dalam kehidupan di asrama dan masyarakat.`,
    8: `*2 Peraturan perundang-undangan | Menjelaskan tata urutan peraturan di Indonesia. | Urutkan dari yang tertinggi.
*2 Fungsi dan kedudukan UUD 1945 | Menjelaskan sejarah dan fungsi UUD 1945.
*4 Wilayah NKRI | Menjelaskan wilayah Indonesia dalam wawasan nusantara. | Berapa luas laut dibanding darat?
*3 Menjaga budaya daerah | Menjelaskan pelestarian kearifan lokal yang baik.
1 Pancasila sebagai pandangan hidup | Memberi contoh penerapan nilai Pancasila.`,
    9: `*2 Hak dan kewajiban warga negara | Menjelaskan dan menerapkan hak dan kewajiban warga negara.
*2 Kemerdekaan berpendapat | Menyampaikan pendapat dengan santun dan bertanggung jawab di era informasi.
*4 Menjaga keutuhan NKRI | Menjelaskan ancaman terhadap keutuhan negara dan cara menghadapinya.
*1 Hubungan Pancasila, UUD, dan NKRI | Menjelaskan keterkaitan Pancasila, UUD 1945, Bhinneka Tunggal Ika, dan NKRI.
3 Tradisi dan masyarakat global | Menunjukkan tanggung jawab menjaga budaya baik.
1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  isi("ipa", {
    7: `*1 Gerak dan gaya | Menganalisis jarak, kecepatan, dan pengaruh gaya pada benda. | 60 km ditempuh 2 jam. Kecepatannya?
*1 Klasifikasi makhluk hidup | Mengelompokkan makhluk hidup menurut cirinya. | Berapa kelompok yang kamu temukan?
*1 Ekologi | Menganalisis hubungan makhluk hidup dan lingkungannya.
*1 Pelestarian lingkungan | Mengusulkan upaya mencegah kerusakan lingkungan.
1 Bumi dan tata surya | Menjelaskan susunan tata surya dan gerak bumi. | Berapa lama bumi mengelilingi matahari?
2 Menyelidiki lingkungan sekitar | Mengamati lingkungan dan menyajikan data. | Sajikan hasil dalam tabel dan grafik.`,
    8: `*1 Usaha dan energi | Menjelaskan hubungan usaha dan energi. | Gaya 20 N sejauh 3 m, usahanya?
*1 Pesawat sederhana | Menjelaskan keuntungan pesawat sederhana. | Kuasa untuk beban 100 N bila keuntungan 4?
*1 Getaran, gelombang, dan bunyi | Menganalisis getaran, gelombang, dan bunyi. | 30 getaran dalam 10 detik, frekuensinya?
*1 Cahaya dan alat optik | Menjelaskan pemantulan, pembiasan, dan alat optik.
1 Unsur, senyawa, dan campuran | Membedakan unsur, senyawa, dan campuran.
2 Praktikum dan laporan | Melakukan percobaan dan menulis laporan.
1 Zat aditif dan adiktif | Menjelaskan jenis zat aditif dan zat adiktif serta akibatnya bagi tubuh.`,
    9: `*1 Listrik | Menerapkan konsep listrik dan menghitung energi listrik. | Lampu 10 watt menyala 12 jam, berapa Wh?
*1 Kemagnetan | Menjelaskan kemagnetan dan pemanfaatannya.
*1 Pewarisan sifat | Menganalisis pewarisan sifat pada makhluk hidup. | Aa x Aa, peluang aa berapa?
*1 Bioteknologi konvensional | Membuat dan menjelaskan produk bioteknologi sederhana. | Berapa gram ragi untuk 1 kg bahan?
1 Tanah dan lingkungan | Menjelaskan peran tanah dan cara menjaganya.
1 Perubahan iklim | Menjelaskan hubungan kegiatan manusia dengan perubahan iklim dan upaya menguranginya. | Apa yang ditunjukkan grafik suhu ini dari tahun ke tahun?
*2 Pemantapan akhir jenjang | Mengulang materi pokok IPA dan berlatih soal.`,
  });
  isi("ips", {
    7: `*1 Potensi sumber daya alam | Menjelaskan potensi sumber daya alam dan pelestariannya.
*1 Kegiatan ekonomi | Menjelaskan produksi, distribusi, konsumsi, dan kebutuhan. | Susun anggaran dari uang saku Rp100.000.
*1 Harga dan pasar | Menjelaskan permintaan, penawaran, dan harga. | Bila stok turun, harga cenderung bagaimana?
1 Kerajaan Hindu-Buddha dan Islam | Menjelaskan perkembangan kerajaan di Nusantara. | Urutkan menurut abadnya.
2 Penelitian sosial sederhana | Mengumpulkan data di sekitar dan menyajikannya.`,
    8: `*1 Penjajahan dan perlawanan | Menjelaskan kedatangan bangsa Barat dan perlawanan rakyat. | Susun garis waktunya.
*1 Pergerakan kebangsaan | Menjelaskan tumbuhnya kesadaran kebangsaan.
*1 Perdagangan antarwilayah | Menjelaskan perdagangan antardaerah dan antarnegara. | Hitung selisih ekspor dan impor pada tabel.
1 Mobilitas dan perubahan sosial | Menjelaskan perpindahan penduduk dan perubahan sosial.
1 Lembaga keuangan | Menjelaskan jenis dan fungsi lembaga keuangan, termasuk yang sesuai syariah.
2 Membaca peta dan data | Menafsirkan peta tematik dan tabel. | Wilayah mana yang paling padat?`,
    9: `*1 Indonesia setelah merdeka | Menjelaskan perkembangan Indonesia setelah kemerdekaan. | Susun urutan peristiwanya.
*1 Perubahan iklim dan bencana | Menjelaskan penyebab, dampak, dan mitigasi bencana. | Baca grafik curah hujan: bulan berapa rawan?
*1 Ekonomi kreatif dan kewirausahaan | Merancang usaha sederhana. | Hitung modal, harga jual, dan laba.
1 Perdagangan internasional | Menjelaskan manfaat dan tantangan perdagangan internasional.
1 Ekonomi digital | Menjelaskan manfaat dan risiko jual beli serta pembayaran digital.
1 Belajar dari negara maju | Membandingkan potensi dan kemajuan beberapa negara dengan Indonesia. | Data apa yang membedakan kedua negara pada tabel ini?
*1 Pemantapan akhir jenjang | Mengulang materi pokok IPS dan berlatih soal.`,
  });
  isi("inform", {
    7: `*2 Dokumen dan presentasi | Membuat dokumen dan presentasi sederhana.
*1 Lembar kerja | Mengolah data sederhana pada lembar kerja. | Pakai rumus SUM untuk menjumlah data.
*2 Fakta, opini, dan hoaks | Membedakan fakta, opini, dan hoaks.
2 Mesin pencari | Mencari informasi dengan kata kunci tepat dan menilai sumbernya.
1 Berpikir komputasional | Memecah masalah menjadi langkah kecil. | Berapa langkah paling sedikit?`,
    8: `*1 Data terstruktur | Mengurutkan dan menyaring data pada lembar kerja. | Berapa rata-rata data ini?
*2 Jaringan dan internet | Menjelaskan jaringan lokal dan internet.
*2 Komponen komputer | Menjelaskan perangkat komputer dan fungsinya.
1 Pseudocode | Menuliskan langkah penyelesaian dalam pseudocode.
2 Adab dan jejak digital | Menjaga jejak digital dan adab di dunia maya.`,
    9: `*2 Membuat konten bermanfaat | Membuat konten digital yang bermanfaat dan jujur.
*2 Keamanan data | Menjaga kata sandi dan data pribadi serta mengenali malware.
*1 Mengolah himpunan data | Menyelesaikan persoalan dengan data terstruktur. | Buat grafik dan jelaskan artinya.
1 Projek informatika | Membuat projek sederhana berkelompok.
2 Menilai informasi | Memeriksa kebenaran informasi dari beberapa sumber.
2 Sehat di dunia digital | Mengatur waktu memakai gawai dan menjaga perhatian saat belajar. | Berapa jam gawai dipakai dalam sepekan?`,
  });
  isi("pjok", {
    7: `*1 Permainan bola kecil | Mempraktikkan keterampilan bola kecil. | Berapa pukulan berhasil dari 10?
*1 Pencak silat | Mempraktikkan pukulan, tendangan, dan tangkisan dasar.
*1 Senam lantai | Mempraktikkan gerak senam lantai dengan aman.
*3 Kebugaran | Mengukur dan melatih kebugaran. | Hitung denyut nadi sebelum dan sesudah latihan.
4 Pola makan sehat | Merancang menu sehat dan seimbang.`,
    8: `*1 Permainan bola besar | Menerapkan keterampilan gerak dalam permainan bola besar.
*2 Strategi dan kerja tim | Menerapkan strategi dan kepemimpinan dalam permainan. | Catat skor dan hitung persentase operan berhasil.
*1 Atletik | Mempraktikkan lari, lompat, dan lempar. | Rata-rata tiga percobaanmu?
3 Mencegah kurang gerak | Menyusun rencana aktivitas jasmani mingguan.
4 Pertolongan pertama | Mempraktikkan penanganan cedera.`,
    9: `*1 Variasi permainan | Mentransfer keterampilan gerak ke berbagai permainan.
*3 Program latihan pribadi | Menyusun dan menjalankan program kebugaran. | Buat grafik kemajuan empat pekan.
2 Aturan adil dan inklusif | Mengubah aturan agar semua dapat ikut bermain.
*4 Bahaya rokok dan zat terlarang | Menjelaskan risiko dan cara menjauhinya.
4 Gizi sesuai kebutuhan | Menganalisis kebutuhan gizi. | Hitung energi dari label makanan.`,
  });
  isi("seni", {
    7: `*4 Kaligrafi dasar | Membuat kaligrafi sederhana dengan ukuran huruf yang seimbang. | Berapa perbandingan tinggi dan lebar hurufnya?
*4 Ragam hias | Mendesain ragam hias tumbuhan dan geometris pada benda.
3 Eksplorasi bahan sekitar | Mencoba bahan yang ada di lingkungan.
2 Apresiasi karya | Menanggapi karya sendiri dan teman dengan istilah seni rupa.
5 Karya untuk lingkungan | Membuat karya yang bermanfaat bagi asrama.`,
    8: `*4 Poster | Merancang poster berisi ajakan kebaikan.
*3 Teknik cetak | Mencoba teknik cetak sederhana. | Ulangi motif dengan jarak yang sama.
*1 Unsur dan prinsip desain | Menganalisis unsur dan prinsip desain pada karya.
4 Gambar bangunan dan perspektif | Menggambar bangunan dengan perspektif sederhana. | Tentukan skala gambarmu.
2 Membandingkan karya | Membandingkan fungsi dan unsur dua karya.`,
    9: `*4 Karya fungsional | Membuat karya yang punya kegunaan. | Hitung bahan dan biaya.
*3 Teknik campuran | Memadukan beberapa teknik dan bahan.
*5 Pameran karya | Menyiapkan pameran karya akhir jenjang.
2 Refleksi proses berkarya | Menuliskan refleksi proses berkarya.
1 Analisis karya nusantara | Menganalisis unsur rupa pada karya nusantara.`,
  });
  isi("prakarya", {
    7: `*1 Mengenal kerajinan tekstil | Mengenali bahan, alat, dan teknik kerajinan tekstil.
*3 Jahit tangan dasar | Mempraktikkan tusuk jelujur, tikam jejak, dan som. | Atur jarak tusuk 5 mm.
*2 Merancang produk sederhana | Merancang sapu tangan, tempat pensil, atau sejenisnya. | Hitung kain yang dibutuhkan.
*3 Membuat produk | Membuat produk sesuai rancangan.
4 Menilai hasil | Menilai hasil dan menuliskan perbaikannya.`,
    8: `*1 Ragam sulam | Mengenali ragam sulam dan kegunaannya.
*3 Sulam dasar | Mempraktikkan tusuk hias dasar.
*2 Desain hiasan | Merancang motif tumbuhan atau geometris. | Perbesar motif dua kali.
*3 Produk bersulam | Membuat produk bersulam.
4 Evaluasi produk | Menilai kerapian dan kegunaan produk.`,
    9: `*1 Produk khas daerah | Mengamati kerajinan khas daerah.
*2 Merancang produk pakai | Merancang produk pakai beserta ukurannya. | Hitung biaya bahan.
*3 Membuat dan mengemas | Membuat produk dan kemasannya.
3 Menampilkan produk | Menata produk untuk pameran.
4 Refleksi proses | Menuliskan refleksi dan saran perbaikan.`,
  });
  isi("media", {
    7: `*1 Ide konten baik | Merancang ide konten yang bermanfaat dan sesuai adab.
*3 Desain gambar sederhana | Membuat desain dengan aplikasi sederhana. | Tentukan ukuran gambar dalam piksel.
*2 Naskah dan storyboard | Menulis naskah dan urutan gambar. | Total durasinya berapa detik?
3 Foto dan pencahayaan | Mengambil foto benda dengan pencahayaan yang baik.
4 Berbagi dengan aman | Menjelaskan cara berbagi konten yang aman dengan izin.`,
    8: `*1 Merancang konten untuk sasaran | Merancang konten sesuai sasaran.
*2 Tahap produksi | Menerapkan praproduksi, produksi, dan pascaproduksi.
*3 Konten tulisan, gambar, dan audio | Membuat dan menyunting konten tulisan, gambar, dan audio sesuai kebutuhan. | Berapa detik bagian yang perlu dipotong?
5 Menilai konten | Menilai konten dan memperbaikinya.
4 Publikasi terjadwal | Menyusun jadwal publikasi.`,
    9: `*1 Konten pesanan | Merancang konten sesuai permintaan lembaga.
*3 Desain dan video lanjutan | Membuat konten gabungan gambar, audio, dan video.
*4 Portofolio | Menyusun portofolio karya.
5 Nilai jual konten | Menilai cara meningkatkan nilai jual konten. | Hitung biaya dan harga jual.
2 Kerja tim produksi | Membagi peran dalam tim produksi.`,
  });
})(window.TPB);
