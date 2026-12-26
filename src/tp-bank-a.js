// ============================================================
//  BANK TUJUAN PEMBELAJARAN (TP) — PAKET A, SEMESTER GENAP  (draf, dipilih & disunting guru di Peta Pertemuan)
//  Disusun dari CP 2025 (Kepka BSKAP 046/H/KR/2025) Fase A (kelas 1–2), B (3–4), C (5–6).
//  CP resmi hanya per fase; pembagian ke kelas & semester adalah usulan lembaga.
//  Penempatan per kelas diselaraskan dengan contoh alur TP di Panduan Mata Pelajaran 2025 (Kemendikdasmen); kalimatnya tulisan lembaga.
//  Satu baris = satu TP:  [*]<nomor elemen CP> Judul | Tujuan pembelajaran | pertanyaan numerasi (bila cocok)
//  "*" = disarankan sebagai materi Inti. Nomor elemen mengikuti urutan elemen di src/cp-data/2025/<mapel>.json.
// ============================================================
window.TPB = window.TPB || {};
(function (T) {
  const isi = (k, o) => { T[k] = Object.assign(T[k] || {}, o); };
  isi("matematika", {
    1: `*1 Bilangan sampai 50 | Membaca, menulis, dan membandingkan bilangan cacah sampai 50. | Mana yang lebih banyak: 34 atau 43? Bagaimana kamu tahu?
*1 Puluhan dan satuan | Menentukan nilai tempat puluhan dan satuan serta mengurai bilangan. | 27 itu berapa puluhan dan berapa satuan?
*1 Penjumlahan sampai 20 | Menjumlahkan dua bilangan dengan hasil sampai 20 memakai benda konkret. | Ada 8 kurma, ditambah 6. Jadi berapa?
*1 Pengurangan sampai 20 | Mengurangkan bilangan sampai 20 memakai benda konkret. | Ada 15 pensil, dipinjam 7. Sisa berapa?
2 Makna sama dengan | Menjelaskan arti tanda "=" pada kalimat penjumlahan dan pengurangan. | 5 + 3 = 4 + ... Berapa isinya?
2 Pola gambar dan warna | Mengenali, meniru, dan melanjutkan pola gambar, warna, atau bunyi.
3 Panjang dan berat benda | Membandingkan panjang dan berat dua benda secara langsung. | Meja ini berapa jengkal panjangnya?
*4 Bangun datar dan bangun ruang | Mengenal segitiga, segiempat, lingkaran, balok, kubus, dan bola di sekitar.
4 Posisi benda | Menyebutkan posisi benda: kanan, kiri, depan, belakang, atas, dan bawah.
5 Mengelompokkan benda | Menyortir benda dan mencatat banyaknya dengan turus. | Kelompok mana yang paling banyak? Selisihnya berapa?`,
    2: `*1 Bilangan sampai 100 | Membaca, menulis, membandingkan, dan mengurutkan bilangan sampai 100. | Urutkan dari yang terkecil: 71, 17, 70.
*1 Penjumlahan dan pengurangan | Menyelesaikan penjumlahan dan pengurangan dalam cerita sehari-hari dengan bantuan benda konkret. | Uang 20 dibelanjakan 13. Sisanya berapa?
*1 Kelompok sama banyak | Menghitung banyak benda dalam beberapa kelompok yang sama banyak sebagai pengenalan perkalian. | 4 piring, tiap piring 3 kue. Semuanya berapa?
*1 Setengah dan seperempat | Menunjukkan pecahan setengah dan seperempat dengan membagi benda sama banyak. | Setengah dari 8 kurma berapa?
2 Kalimat matematika | Melengkapi bilangan yang belum diketahui pada penjumlahan dan pengurangan sampai 20. | 9 + ... = 15
2 Melanjutkan pola | Membuat dan melanjutkan pola gambar, warna, atau gerakan.
*3 Mengukur dengan satuan tidak baku | Mengukur dan memperkirakan panjang dan berat dengan jengkal, langkah, atau benda lain. | Perkirakan dulu, lalu ukur: selisihnya berapa?
3 Membandingkan lama waktu | Membandingkan lama dua kegiatan sehari-hari. | Mana lebih lama: berwudu atau salat Isya?
*4 Menyusun dan mengurai bangun datar | Menyusun dan mengurai segitiga, segiempat, dan segi banyak. | Persegi dipotong miring menjadi berapa segitiga?
*5 Turus dan piktogram | Menyajikan data paling banyak 4 kategori dengan turus dan piktogram. | Berapa anak semuanya pada data ini?`,
    3: `*1 Bilangan sampai 1.000 | Membaca, menulis, membandingkan, dan menentukan nilai tempat bilangan sampai 1.000. | Angka 4 pada 547 nilainya berapa?
*1 Penjumlahan dan pengurangan sampai 1.000 | Menyelesaikan masalah penjumlahan dan pengurangan bilangan cacah sampai 1.000. | 325 halaman dibaca 148. Sisa berapa?
*1 Perkalian sampai 100 | Menghitung perkalian sampai 100 dengan gambar, benda, dan simbol. | 6 saf, tiap saf 8 orang. Berapa jamaah?
*1 Pembagian sampai 100 | Menghitung pembagian sampai 100 sebagai kebalikan perkalian. | 42 buku dibagi 7 anak, tiap anak berapa?
*1 Pecahan sederhana | Membandingkan pecahan berpembilang satu dan pecahan berpenyebut sama. | Mana lebih besar: 1/3 atau 1/5?
2 Bilangan yang belum diketahui | Menemukan bilangan yang hilang dalam penjumlahan dan pengurangan sampai 100. | ... - 25 = 40
*3 Panjang dan berat satuan baku | Mengukur dengan cm, m, g, dan kg serta mengubah satuannya. | 2 m 30 cm itu berapa cm?
4 Ciri bangun datar | Menjelaskan ciri segiempat, segitiga, dan segi banyak.
*5 Tabel dan diagram gambar | Menyajikan dan membaca data pada tabel dan diagram gambar. | Berapa selisih data terbanyak dan tersedikit?`,
    4: `*1 Bilangan sampai 10.000 | Membaca, membandingkan, dan mengurai bilangan cacah sampai 10.000. | Uraikan 6.408 menurut nilai tempatnya.
*1 Masalah perkalian dan pembagian | Menyelesaikan masalah sehari-hari dengan perkalian dan pembagian sampai 100. | 96 telur, tiap wadah 12. Perlu berapa wadah?
*1 Faktor dan kelipatan | Menentukan faktor dan kelipatan suatu bilangan. | Sebutkan semua faktor dari 12.
*1 Pecahan senilai | Menemukan pecahan senilai dengan gambar dan simbol. | 1/2 = .../8
1 Pecahan dan desimal | Mengenal hubungan pecahan persepuluhan dan perseratusan dengan desimal. | 3/10 ditulis desimal berapa?
2 Pola bilangan | Mengembangkan pola bilangan yang membesar dan mengecil. | 3, 7, 11, ... Suku berikutnya?
*3 Luas dan volume | Mengukur dan memperkirakan luas dan volume dengan satuan baku bilangan cacah. | Lantai 4 m x 3 m, luasnya berapa?
4 Menyusun bangun datar | Menyusun dan mengurai bangun datar dengan lebih dari satu cara.
*5 Diagram batang | Menyajikan dan menafsirkan diagram batang skala satu satuan. | Batang tertinggi menunjukkan nilai berapa?`,
    5: `*1 Operasi pecahan | Menjumlahkan dan mengurangkan pecahan, termasuk pecahan campuran. | 1/2 + 1/3 = ?
*1 Perkalian dan pembagian pecahan | Mengalikan dan membagi pecahan dengan bilangan asli. | 3 x 2/5 = ?
*1 KPK dan FPB | Menyelesaikan masalah sehari-hari dengan KPK dan FPB. | Lampu A menyala tiap 4 detik, B tiap 6 detik. Kapan bersamaan?
1 Pecahan, desimal, dan persen | Mengubah pecahan ke desimal dan persen serta membandingkannya. | 3/4 sama dengan berapa persen?
*3 Keliling dan luas | Menentukan keliling dan luas segitiga dan segiempat. | Persegi panjang 8 cm x 5 cm. Keliling dan luasnya?
3 Sudut | Mengukur besar sudut pada bangun datar. | Sudut siku-siku berapa derajat?
*4 Kubus dan balok | Mengurai kubus dan balok serta mengenali pandangan depan, atas, dan samping. | Kubus punya berapa rusuk?
*5 Data dan tabel frekuensi | Menyajikan data dalam tabel frekuensi dan diagram batang serta menarik informasi. | Berapa banyak data seluruhnya?
2 Pola bilangan | Menemukan aturan pola yang memakai perkalian atau pembagian lalu menentukan bilangan berikutnya. | 2, 6, 18, ... Bilangan berikutnya?`,
    6: `*1 Operasi hitung bilangan besar | Menyelesaikan operasi hitung bilangan cacah sampai 100.000 termasuk soal uang. | Rp50.000 dibelikan 3 buku @Rp12.500. Kembalinya?
*1 Pecahan, desimal, persen | Menyelesaikan masalah yang memuat pecahan, desimal, dan persen. | Diskon 20% dari Rp40.000 berapa?
*2 Rasio dan proporsi | Menyelesaikan masalah rasio satuan dan proporsi. | 3 kg beras Rp45.000. Harga 5 kg?
*3 Luas gabungan bangun datar | Menghitung keliling dan luas gabungan segitiga dan segiempat. | Bagaimana kamu memecah bangun ini?
3 Durasi waktu | Menghitung lama waktu suatu kegiatan. | Mulai 07.45 selesai 09.20. Berapa lama?
*4 Bangun ruang dan denah | Membandingkan ciri bangun ruang dan menentukan letak pada peta berpetak. | Letak masjid di petak mana?
*5 Membaca data | Menganalisis data pada tabel, piktogram, dan diagram untuk menarik kesimpulan. | Kesimpulan apa yang didukung data ini?
5 Kemungkinan | Menentukan kejadian yang lebih mungkin dan kurang mungkin terjadi. | Dari 5 bola merah dan 2 biru, mana lebih mungkin terambil?
*1 Pemantapan persiapan ujian akhir | Mengerjakan soal campuran seluruh elemen dan membahas kesalahan yang sering terjadi. | Soal mana yang masih keliru, dan mengapa?`,
  });
  isi("bindo", {
    1: `*2 Membaca suku kata dan kata | Membaca suku kata dan kata sederhana dengan lancar.
*2 Membaca kalimat pendek | Membaca kalimat pendek tentang diri dan keluarga lalu menyebutkan isinya.
*4 Menulis huruf dan kata | Menulis huruf, kata, dan nama sendiri dengan rapi.
*4 Menulis kalimat sederhana | Menulis satu sampai dua kalimat tentang diri atau keluarga. | Ada berapa kata dalam kalimatmu?
*1 Menyimak cerita | Menyimak cerita pendek dan menjawab siapa, apa, dan di mana. | Ada berapa tokoh dalam cerita?
3 Memperkenalkan diri dan keluarga | Menceritakan diri dan keluarga dengan santun.
3 Bertanya dan menjawab | Mengajukan pertanyaan dan menjawab dengan kalimat yang sopan.
4 Huruf kapital dan titik | Memakai huruf kapital di awal kalimat dan tanda titik di akhir.`,
    2: `*2 Membaca nyaring lancar | Membaca teks pendek dengan lancar dan intonasi yang tepat. | Berapa kata yang bisa kamu baca dalam satu menit?
*2 Memahami isi bacaan | Menjawab pertanyaan tentang isi bacaan kesehatan dan lingkungan.
*1 Pesan cerita | Menyimak cerita dan menyebutkan pesan baiknya.
*4 Menulis beberapa kalimat | Menulis 3 sampai 5 kalimat runtut tentang kegiatan sehari-hari. | Tulis kegiatanmu berurutan beserta jamnya.
*3 Menceritakan kembali | Menceritakan kembali isi bacaan dengan urutan yang benar.
4 Tanda baca | Memakai titik, koma, dan tanda tanya dengan tepat.
3 Menanggapi teman | Menanggapi pendapat teman dengan santun.
4 Menulis kartu ucapan atau petunjuk | Menulis teks pendek sesuai keperluan, misalnya petunjuk sederhana. | Ada berapa langkah dalam petunjukmu?`,
    3: `*2 Ide pokok paragraf | Menemukan ide pokok dan ide pendukung dalam bacaan pendek.
*2 Memahami cerita | Menjelaskan tokoh, tempat, dan urutan kejadian dalam cerita.
*1 Informasi dari teks lisan | Menyimak penjelasan dan mencatat hal penting.
*4 Menulis paragraf | Menulis satu paragraf dengan ide pokok yang jelas.
*3 Menceritakan pengalaman | Menceritakan pengalaman dengan urutan dan suara yang jelas.
4 Kosakata baru dan makna | Memakai kosakata baru dalam kalimat sesuai maknanya.
4 Teks petunjuk | Menulis petunjuk melakukan sesuatu secara berurutan. | Berapa langkah dan berapa lama waktunya?
2 Puisi anak | Membaca puisi dan menjelaskan isinya dengan kata sendiri.`,
    4: `*2 Informasi tersurat | Menemukan informasi penting dan ide pokok dalam teks nonsastra. | Angka apa saja dalam teks dan apa artinya?
*2 Pesan dalam cerita | Menyimpulkan pesan cerita dengan bukti dari teks.
*4 Menulis teks laporan pengamatan | Menulis hasil pengamatan dengan kalimat yang beragam. | Tulis hasil ukur dari pengamatanmu.
*3 Berdiskusi | Menyampaikan pendapat dan menanggapi sesuai tata cara diskusi.
*1 Menyimak dan meringkas | Menyimak teks lalu menyampaikan ringkasannya.
4 Kalimat efektif sederhana | Memperbaiki kalimat dan ejaan dalam tulisan sendiri.
4 Menulis surat | Menulis surat pribadi atau resmi sederhana.
2 Membaca tabel dan gambar dalam teks | Menjelaskan informasi dari tabel, gambar, atau denah. | Apa isi baris terbesar pada tabel?`,
    5: `*2 Menganalisis teks informasi | Menganalisis informasi dan menyimpulkan isi teks. | Data angka mana yang mendukung isi teks?
*2 Nilai dalam cerita | Menjelaskan watak tokoh dan nilai dalam cerita dengan bukti.
*4 Teks eksplanasi | Menulis penjelasan tentang suatu peristiwa dengan urutan sebab-akibat.
*4 Menulis cerita | Menulis cerita dari pengalaman atau imajinasi dengan alur yang jelas.
*3 Presentasi | Mempresentasikan gagasan dengan efektif dan santun.
1 Menyimak kritis | Membedakan fakta dan pendapat dari teks yang didengar.
4 Makna denotatif dan konotatif | Memakai kata bermakna sebenarnya dan kiasan dengan tepat.
2 Membandingkan dua teks | Membandingkan isi dua teks dengan topik sama. | Sebutkan jumlah persamaan dan perbedaannya.`,
    6: `*2 Menyimpulkan teks | Menyimpulkan isi teks tersurat dan tersirat. | Bacalah tabel dalam teks: apa kesimpulannya?
*2 Unsur cerita | Menganalisis tokoh, latar, alur, dan amanat cerita.
*4 Teks pendapat | Menulis pendapat dengan alasan yang masuk akal.
*3 Pidato singkat | Menyampaikan pidato singkat dengan runtut dan santun.
4 Menulis formulir dan surat resmi | Mengisi formulir dan menulis surat resmi sederhana.
4 Ejaan dan kalimat kompleks | Menulis kalimat kompleks dengan ejaan yang benar.
1 Menyimak berita | Menganalisis isi berita dengan pertanyaan 5W+1H.
*2 Pemantapan persiapan ujian akhir | Berlatih soal bacaan sastra dan informasi serta membahas alasannya. | Dari 10 soal, berapa yang benar dan mana yang perlu diulang?`,
  });
  isi("bing", {
    1: `*1 Greetings | Mengucapkan dan menjawab salam serta memperkenalkan nama dalam bahasa Inggris.
*1 Numbers 1-20 | Menyebutkan angka 1 sampai 20 dalam bahasa Inggris. | How many pencils? Count them.
1 Colors | Menyebutkan warna benda di sekitar.
*1 My family | Menyebutkan anggota keluarga.
1 Things in the classroom | Menyebutkan benda di kelas dan mengikuti perintah sederhana.
1 Fruits and food | Menyebutkan nama buah dan makanan.`,
    2: `*1 Parts of body | Menyebutkan anggota tubuh dan mengikuti perintah gerak. | How many fingers do you have?
*1 Animals | Menyebutkan nama hewan dan ciri sederhananya.
*1 Numbers 1-50 | Menyebutkan dan mencocokkan angka 1 sampai 50. | What number comes after 29?
1 Days of the week | Menyebutkan nama hari secara berurutan.
1 Daily activities | Menyebutkan kegiatan sehari-hari dengan kata kerja sederhana.
1 My house | Menyebutkan ruangan dan benda di rumah.`,
    3: `*1 Introducing myself | Memperkenalkan diri dan bertanya jawab sederhana dengan teman.
*2 Reading simple words | Membaca kata dan kalimat pendek tentang benda sekitar.
*1 Telling time | Menanyakan dan menyebutkan jam. | What time is it? 7 + 2 hours later?
3 Writing about me | Menulis 2 sampai 3 kalimat tentang diri sendiri.
1 Likes and dislikes | Menyatakan hal yang disukai dan tidak disukai.
2 Places around me | Memahami teks pendek tentang tempat di sekitar.
3 My daily schedule | Menuliskan jadwal harian sederhana. | How many activities do you have?`,
    4: `*1 Asking and giving directions | Bertanya dan menunjukkan arah sederhana.
*2 Simple descriptive text | Memahami teks pendek yang menggambarkan orang, hewan, atau benda.
*3 Describing things | Menulis kalimat yang menggambarkan suatu benda. | How long or how big is it?
1 Shopping | Melakukan tanya jawab jual beli sederhana. | 2 books at Rp5,000 each. How much?
2 Signs and rules | Memahami tanda dan aturan sederhana.
3 Invitation card | Menulis kartu undangan atau ucapan sederhana.
1 Hobbies | Bertanya dan bercerita tentang hobi.`,
    5: `*1 Daily routines | Menceritakan rutinitas dengan simple present tense.
*2 Main idea of short texts | Menemukan gagasan utama dan rincian teks pendek.
*3 Procedure text | Menulis langkah membuat sesuatu secara urut. | How many steps and minutes?
1 Comparing things | Membandingkan benda memakai bigger, smaller, dan sejenisnya. | Which is longer: 25 cm or 1/4 m?
2 Past experiences | Memahami cerita pendek tentang kejadian lampau.
3 Writing a short message | Menulis pesan pendek sesuai keperluan.
1 Health problems | Menyampaikan keluhan kesehatan dan memberi saran sederhana.`,
    6: `*1 Past activities | Menceritakan kegiatan yang telah lalu dengan simple past tense.
*2 Recount text | Memahami alur dan rincian teks pengalaman.
*3 Writing my experience | Menulis pengalaman pendek secara runtut.
1 Future plans | Menyatakan rencana dengan will dan going to.
2 Information from tables and schedules | Membaca informasi dari jadwal atau tabel berbahasa Inggris. | What time does it start and how long?
*2 Review for final exam | Berlatih soal bacaan dan kosakata yang sudah dipelajari.`,
  });
  isi("pancasila", {
    1: `*1 Lambang dan sila Pancasila | Menyebutkan sila Pancasila dan simbolnya. | Ada berapa sila? Sila ke-3 lambangnya apa?
*2 Aturan di rumah | Menceritakan dan mematuhi aturan di rumah.
*3 Mengenal diri dan teman | Menghargai perbedaan diri dan teman.
4 Lingkungan tempat tinggal | Mengenal lingkungan rumah dan sekolah sebagai bagian Indonesia.
4 Bekerja sama | Mempraktikkan kerja sama menjaga kebersihan.
1 Bendera dan lagu kebangsaan | Mengenal bendera negara dan lagu kebangsaan.`,
    2: `*1 Penerapan sila di keluarga | Memberi contoh penerapan sila Pancasila dalam keluarga.
*2 Aturan keluarga dan akibatnya | Menjelaskan manfaat aturan dan akibat bila dilanggar.
*3 Bhinneka Tunggal Ika | Menjelaskan arti semboyan dengan contoh perbedaan di sekitar.
4 Menjaga lingkungan bersama | Bekerja sama menjaga lingkungan sekolah. | Hitung jenis sampah yang terkumpul.
4 Ciri lingkungan tempat tinggal | Menceritakan ciri daerah tempat tinggal.
3 Menghargai agama dan bahasa | Bersikap baik kepada orang yang berbeda bahasa dan kebiasaan.`,
    3: `*1 Makna sila Pancasila | Menjelaskan makna tiap sila dengan contoh sehari-hari.
*2 Hak dan kewajiban anak | Membedakan hak dan kewajiban di rumah dan sekolah. | Buat daftar: berapa hak dan berapa kewajibanmu?
*3 Keberagaman teman | Menghargai budaya, suku, dan bahasa teman.
4 RT, RW, desa, dan kecamatan | Mengenal wilayah tempat tinggal sebagai bagian NKRI.
4 Kerja sama dalam keberagaman | Menunjukkan kerja sama walau berbeda.
1 Bahasa persatuan | Bangga dan terbiasa berbahasa Indonesia yang baik.`,
    4: `*1 Perumus Pancasila | Menceritakan tokoh perumus Pancasila dan sikap teladannya.
*2 Aturan sekolah dan masyarakat | Menjelaskan dan menerapkan aturan di sekolah dan lingkungan.
*2 Kewajiban sebelum hak | Memberi contoh melaksanakan kewajiban dan memperoleh hak.
*3 Kekayaan budaya sekitar | Menjelaskan budaya daerah yang sesuai dan patut dijaga.
4 Persatuan di lingkungan | Menunjukkan sikap menjaga persatuan.
4 Peta wilayah kecamatan | Mengenal batas wilayah pada peta sederhana. | Ada berapa desa di kecamatanmu?`,
    5: `*1 Hubungan antarsila | Menjelaskan sila-sila sebagai satu kesatuan.
*2 Norma, hak, dan kewajiban | Menerapkan norma, hak, dan kewajiban sebagai warga.
*2 Musyawarah | Mempraktikkan musyawarah membuat kesepakatan kelas.
*1 Makna sila dalam kehidupan | Memberi contoh penerapan makna tiap sila di rumah, sekolah, dan masyarakat.
3 Menjaga keberagaman budaya | Menyajikan contoh sikap menghormati budaya daerah.
4 Kabupaten dan provinsi | Mengenal kabupaten dan provinsi sebagai bagian NKRI. | Berapa kabupaten/kota di provinsimu?`,
    6: `*1 Sejarah lahirnya Pancasila | Menjelaskan urutan sejarah kelahiran Pancasila. | Urutkan peristiwanya menurut tanggal.
*1 Pancasila pandangan hidup | Menguraikan nilai Pancasila sebagai dasar negara dan pandangan hidup.
*2 Pembukaan UUD 1945 | Menjelaskan isi pokok Pembukaan UUD 1945. | Ada berapa alinea? Apa isi tiap alinea?
*4 Gotong royong dan bela negara | Menunjukkan gotong royong sebagai wujud bela negara.
*3 Persatuan dalam perbedaan | Memberi solusi sederhana saat ada perselisihan.
2 Membuat aturan bersama | Menyusun aturan bersama lewat musyawarah.
*1 Pemantapan akhir jenjang | Mengulang materi pokok dan berlatih soal.`,
  });
  // IPAS dibagi dua: ipa (alam) dan ips (sosial) — mapel "IPAS" memakai keduanya
  isi("ipa", {
    3: `*1 Pancaindra | Menjelaskan bentuk dan fungsi pancaindra serta cara merawatnya.
*1 Siklus hidup makhluk hidup | Menjelaskan tahap hidup hewan dan tumbuhan. | Berapa hari tiap tahap kupu-kupu?
*1 Sumber dan bentuk energi | Menjelaskan sumber dan bentuk energi di sekitar.
1 Merawat hewan dan tumbuhan | Menjelaskan upaya pelestarian makhluk hidup.
2 Mengamati dan mencatat | Mengamati suatu gejala dan mencatat hasilnya dengan rapi. | Catat hasil ukur dalam tabel.`,
    4: `*1 Gaya dan pengaruhnya | Membedakan jenis gaya dan pengaruhnya pada gerak dan bentuk benda. | Dorongan mana yang menempuh jarak terjauh?
*1 Wujud zat | Membedakan benda padat, cair, dan gas.
*1 Perubahan wujud zat | Menjelaskan mencair, membeku, dan menguap lewat percobaan. | Berapa menit es mencair?
1 Pelestarian sumber daya alam | Mengusulkan cara menjaga air, tanah, dan hutan.
1 Tumbuhan dan bagian tubuhnya | Menjelaskan bagian tumbuhan dan peranannya bagi kehidupan.
2 Percobaan sederhana | Merencanakan percobaan dan menyimpulkan hasil dengan panduan guru. | Bandingkan hasil ukur dua percobaan.
1 Perubahan bentuk energi | Memberi contoh perubahan energi pada alat sehari-hari. | Ada berapa perubahan energi pada kipas angin?`,
    5: `*1 Sistem pernapasan dan peredaran darah | Menjelaskan fungsi organ dan cara menjaga kesehatannya. | Berapa denyut nadimu per menit sebelum dan sesudah berlari?
*1 Sistem pencernaan | Menjelaskan urutan pencernaan makanan dan cara merawatnya.
*1 Ekosistem dan rantai makanan | Menganalisis hubungan makhluk hidup dengan lingkungannya.
1 Bunyi | Menjelaskan sumber, perambatan, dan sifat bunyi.
1 Cahaya | Menjelaskan sifat cahaya melalui percobaan. | Ukur panjang bayangan pada dua jarak.
2 Menyajikan data percobaan | Mengolah data dalam tabel dan grafik lalu menjelaskannya. | Apa arti titik tertinggi pada grafik?`,
    6: `*1 Tata surya | Menjelaskan susunan tata surya sebagai tanda kebesaran Allah. | Urutkan planet menurut jaraknya.
*1 Rotasi dan revolusi bumi | Menjelaskan akibat rotasi dan revolusi bumi. | Bumi berputar 360 derajat dalam 24 jam. Satu jam berapa derajat?
*1 Energi alternatif | Menjelaskan sumber energi alternatif dan cara menghemat energi. | Hitung hemat listrik bila lampu dimatikan 3 jam.
1 Perubahan iklim dan lingkungan | Mengusulkan upaya menjaga lingkungan di sekitar.
2 Projek percobaan | Merancang dan melaporkan percobaan sederhana.
*1 Pemantapan akhir jenjang | Mengulang materi pokok IPA dan berlatih soal.`,
  });
  isi("ips", {
    3: `*1 Peran anggota masyarakat | Menjelaskan tugas orang-orang di rumah, sekolah, dan sekitar.
*1 Denah lingkungan | Membaca dan membuat denah sederhana. | Berapa langkah dari kelas ke masjid?
1 Kebutuhan dan keinginan | Membedakan kebutuhan dan keinginan. | Uang Rp10.000: apa yang didahulukan?
1 Interaksi sosial | Memberi contoh hubungan baik dengan tetangga dan teman.
2 Mewawancarai sederhana | Bertanya kepada warga sekitar dan menceritakan hasilnya.
1 Sejarah kampung kita | Menceritakan asal-usul kampung atau tokoh setempat dari cerita orang tua. | Kejadian itu kira-kira berapa tahun yang lalu?`,
    4: `*1 Peta kabupaten dan provinsi | Menunjukkan letak kabupaten dan provinsi pada peta. | Hitung jarak dua kota dengan skala peta.
*1 Bentang alam | Mengelompokkan bentang alam dan hubungannya dengan pekerjaan penduduk.
*1 Kegiatan ekonomi | Menjelaskan produksi, distribusi, dan konsumsi di sekitar.
1 Nilai mata uang | Memakai uang dengan bijak dalam jual beli. | Belanja Rp17.500, uang Rp20.000. Kembalinya?
1 Budaya dan kearifan daerah | Menjelaskan kebiasaan baik di daerah serta hubungannya dengan alam dan pekerjaan penduduk.`,
    5: `*1 Letak geografis Indonesia | Menjelaskan letak dan kondisi geografis Indonesia dengan peta. | Selisih waktu WITA dan WIB berapa jam?
*1 Pahlawan daerah | Menceritakan perjuangan pahlawan di daerah sekitar. | Urutkan peristiwa menurut tahunnya.
1 Kegiatan ekonomi masyarakat | Menjelaskan kegiatan ekonomi di lingkungan sekitar.
1 Warisan budaya | Menjelaskan upaya menjaga warisan budaya yang baik.
2 Membaca peta dan data | Mengolah informasi dari peta dan tabel. | Daerah mana yang penduduknya terbanyak?`,
    6: `*1 Perjuangan kemerdekaan | Menjelaskan perjuangan bangsa dan nilai yang bisa diteladani. | Berapa tahun jarak antara dua peristiwa ini?
*1 Kegiatan ekonomi dan perdagangan | Menjelaskan jual beli dan peran masyarakat dalam ekonomi. | Beli Rp8.000, jual Rp10.000. Untung berapa?
1 Indonesia dan negara tetangga | Mengenal letak negara tetangga pada peta.
1 Kebencanaan | Menjelaskan bencana di daerah sekitar dan cara bersiap.
1 Keragaman budaya Indonesia | Menjelaskan keragaman budaya di Indonesia dan sikap saling menghormati.
*1 Pemantapan akhir jenjang | Mengulang materi pokok IPS dan berlatih soal.`,
  });
  isi("pjok", {
    1: `*1 Gerak dasar jalan dan lari | Mempraktikkan jalan, lari, dan lompat dengan benar. | Berapa detik kamu berlari 20 meter?
*1 Melempar dan menangkap | Mempraktikkan melempar dan menangkap bola besar. | Berapa tangkapan berhasil dari 10?
2 Mematuhi aturan bermain | Bermain dengan jujur dan menaati aturan.
*4 Kebersihan diri | Mempraktikkan kebiasaan bersih dan sehat.
3 Aktivitas menyenangkan | Mengikuti permainan dan menyebutkan manfaatnya.`,
    2: `*1 Gerak keseimbangan | Mempraktikkan gerak keseimbangan dan berpindah tempat. | Berapa detik kamu bertahan satu kaki?
*1 Menendang dan menggiring | Mempraktikkan menendang dan menggiring bola.
2 Bekerja sama dalam tim | Bekerja sama saat bermain kelompok.
*4 Makanan bergizi | Menyebutkan makanan bergizi seimbang dan manfaatnya.
4 Bahaya dan mencari bantuan | Mengenali keadaan berbahaya dan cara meminta bantuan.`,
    3: `*1 Kombinasi gerak dasar | Menggabungkan lari, lompat, dan lempar dalam permainan. | Hitung skor kelompokmu.
*2 Permainan bola kecil | Menerapkan strategi sederhana dalam kasti atau sejenisnya.
1 Senam dasar | Mempraktikkan gerak senam lantai sederhana dengan aman.
*4 Pola makan sehat | Mengenali pola makan sehat untuk kegiatan harian.
3 Aktivitas jasmani di asrama dan rumah | Menyebutkan kegiatan yang membuat tubuh bugar.`,
    4: `*1 Permainan bola besar | Mempraktikkan mengoper dan menerima bola. | Berapa operan berhasil dari 10?
*2 Strategi bermain | Memecahkan masalah gerak dalam permainan.
1 Bela diri dasar | Mempraktikkan sikap dan gerak dasar pencak silat.
*4 Pertolongan pertama luka ringan | Mempraktikkan penanganan luka ringan.
4 Risiko kesehatan | Mengenali akibat kurang gerak dan cara mencegahnya. | Hitung denyut nadimu dalam satu menit.`,
    5: `*1 Variasi permainan bola besar | Menyesuaikan gerak dalam permainan sepak bola, voli, atau basket.
*1 Atletik | Mempraktikkan lari, lompat, dan lempar. | Rata-rata tiga lompatanmu berapa?
2 Merancang aturan permainan | Membuat aturan permainan yang adil.
*3 Kebugaran jasmani | Melakukan latihan kebugaran dan menjelaskan manfaatnya.
4 Gizi dan aktivitas | Menjelaskan kandungan gizi untuk menunjang kegiatan. | Baca angka energi pada kemasan makanan.`,
    6: `*1 Strategi gerak permainan | Menerapkan strategi gerak dalam berbagai permainan.
*1 Senam dan bela diri | Merangkai gerak senam atau pencak silat.
*3 Latihan kebugaran terukur | Melatih daya tahan dan kekuatan secara teratur. | Buat catatan kemajuan sepekan.
2 Peran dalam tim | Menjalankan berbagai peran dalam tim.
4 Penanganan cedera | Mempraktikkan penanganan cedera sesuai prinsip pertolongan pertama.`,
  });
  isi("seni", {
    1: `*1 Garis, bentuk, dan warna | Menyebutkan garis, bentuk, dan warna pada benda sekitar. | Ada berapa bentuk segitiga pada gambar?
*4 Menggambar tumbuhan dan benda | Membuat gambar tumbuhan atau benda di sekitar.
3 Mencoba alat dan bahan | Mencoba krayon, pensil warna, dan kertas.
4 Kolase sederhana | Membuat kolase dari kertas atau daun.
2 Menceritakan karya | Menceritakan karya sendiri.`,
    2: `*1 Bentuk di sekitar | Mengenali unsur rupa pada benda di sekitar.
*4 Menggambar lingkungan | Menggambar rumah, masjid, atau kebun.
*4 Mencetak motif | Membuat motif dengan cap dari bahan alam. | Lanjutkan pola motif berikutnya.
3 Melipat dan menempel | Mencoba teknik lipat dan tempel.
2 Memajang karya | Menghargai karya sendiri dan teman.`,
    3: `*1 Unsur rupa dan irama | Mengenali unsur rupa dan pengulangan pada motif. | Motif ini berulang tiap berapa kotak?
*4 Motif tumbuhan | Membuat hiasan bermotif tumbuhan.
3 Teknik mewarnai | Mencoba gradasi dan percampuran warna.
4 Kerajinan bahan bekas | Membuat benda pakai dari bahan bekas.
2 Mengapresiasi karya teman | Memberi tanggapan baik pada karya teman.`,
    4: `*1 Keseimbangan dan kesatuan | Mengenali prinsip desain pada benda di sekitar.
*4 Motif geometris | Merancang motif geometris. | Berapa sumbu simetri motifmu?
*4 Kaligrafi sederhana | Membuat tulisan indah dengan jarak yang seimbang.
3 Prosedur memakai alat | Memakai alat dengan urutan yang aman.
5 Karya untuk kelas | Membuat karya yang memperindah kelas.`,
    5: `*1 Prinsip desain | Menjelaskan unsur dan prinsip desain pada karya.
*4 Poster ajakan baik | Membuat poster tentang kebersihan atau adab.
3 Variasi teknik | Mencoba arsir, dusel, dan cat air.
*4 Kaligrafi hias | Membuat kaligrafi dengan hiasan tumbuhan atau geometris. | Bagi bidang gambar menjadi bagian yang sama.
2 Menilai karya | Menilai karya memakai istilah seni rupa.`,
    6: `*4 Karya sesuai minat | Membuat karya dari hasil pengamatan dan imajinasi.
*1 Menganalisis karya | Menjelaskan unsur rupa pada karya daerah.
3 Mengolah bahan sekitar | Mencoba bahan dari lingkungan sekitar.
*4 Kerajinan fungsional | Membuat benda hias atau pakai sederhana. | Hitung bahan dan biaya yang dibutuhkan.
5 Pameran akhir | Menyiapkan pameran karya akhir jenjang.`,
  });
  isi("pai", {
    1: `*1 Huruf hijaiah berharakat | Membaca huruf hijaiah berharakat dengan benar. | Berapa jumlah huruf hijaiah?
*1 Surah pendek | Membaca dan menghafal surah pendek pilihan guru.
*4 Tata cara bersuci | Mempraktikkan wudu dengan tertib. | Berapa kali tiap anggota wudu dibasuh?
*2 Rukun iman | Menyebutkan enam rukun iman.
3 Memuji Allah | Membiasakan tasbih, tahmid, dan takbir.
5 Kisah nabi | Menceritakan kisah nabi pilihan dan teladannya.`,
    2: `*4 Salat fardu | Mempraktikkan gerakan dan bacaan salat fardu. | Berapa jumlah rakaat salat fardu sehari semalam?
*4 Azan, ikamah, dan zikir | Melafalkan azan, ikamah, dan zikir setelah salat.
*1 Hadis kebersihan | Menjelaskan pesan hadis tentang kebersihan.
*2 Iman kepada malaikat | Menyebutkan malaikat dan tugasnya.
2 Asmaulhusna | Menyebutkan beberapa asmaulhusna dan artinya.
5 Kisah nabi dan rasul | Mengambil pelajaran dari kisah nabi dan rasul.`,
    3: `*1 Hadis kewajiban salat | Menjelaskan ayat dan hadis tentang kewajiban salat.
*2 Sifat-sifat Allah | Menyebutkan sifat Allah sesuai dalil yang diajarkan guru.
*3 Berbakti kepada orang tua | Memberi contoh adab kepada orang tua dan guru.
*4 Salat Jumat dan salat sunah | Menjelaskan ketentuan salat Jumat dan salat sunah. | Berapa rakaat rawatib muakkad dalam sehari?
5 Nabi Muhammad sebelum menjadi rasul | Menceritakan masa kecil dan muda Nabi Muhammad. | Urutkan peristiwa menurut usia beliau.
3 Berbaik sangka kepada Allah | Memberi contoh berbaik sangka kepada Allah.`,
    4: `*2 Iman kepada kitab dan rasul | Menjelaskan iman kepada kitab dan rasul Allah.
*1 Menjaga hubungan baik | Menjelaskan ayat dan hadis tentang hubungan baik dengan sesama.
*4 Salat sunah | Menjelaskan dan mempraktikkan salat Rawatib, Duha, dan Tahajud. | Berapa rakaat Rawatib dalam sehari menurut yang diajarkan guru?
4 Balig dan taklif | Menjelaskan tanda balig dan tanggung jawabnya.
*5 Dakwah periode Makkah | Menceritakan dakwah Nabi di Makkah. | Berapa tahun dakwah di Makkah?
3 Adab kepada pendidik | Mempraktikkan adab kepada guru.`,
    5: `*2 Iman kepada hari akhir | Menjelaskan iman kepada hari akhir dan pengaruhnya.
*3 Adab kepada teman dan tetangga | Mempraktikkan adab kepada teman dan tetangga.
*5 Nabi Muhammad periode Madinah | Menceritakan hijrah dan kehidupan di Madinah.
*4 Puasa Ramadan | Menjelaskan syarat, rukun, dan pembatal puasa. | Berapa jam puasa hari ini?
*4 Makanan halal dan haram | Menjelaskan makanan dan minuman halal dan haram beserta dalilnya.
4 Puasa sunah | Menyebutkan macam puasa sunah dan waktunya. | Berapa hari puasa Senin-Kamis dalam sebulan?
1 Ayat dan hadis tentang keragaman | Menjelaskan pesan ayat dan hadis tentang keragaman.`,
    6: `*2 Qada dan qadar | Menjelaskan iman kepada takdir dengan contoh ikhtiar.
*5 Khulafaurasyidin | Menceritakan keteladanan empat khalifah. | Berapa lama masa tiap khalifah?
*4 Zakat, infak, dan sedekah | Membedakan zakat, infak, sedekah, dan hadiah. | Zakat fitrah 4 orang, masing-masing 1 sha', jumlahnya?
3 Berdoa dan bertawakal | Mempraktikkan doa dan tawakal setelah ikhtiar.
3 Adab kepada hewan dan tumbuhan | Memberi contoh menyayangi hewan dan tumbuhan.
*1 Pemantapan akhir jenjang | Mengulang surah, praktik ibadah, dan materi pokok.`,
  });
})(window.TPB);
