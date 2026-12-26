// ============================================================
//  REFERENSI ASLI ARKAS — SSH (Standar Satuan Harga) + Rekening, dan KIRIM DRAFT GABUNGAN ke Rancangan BOSP
//  • assets/arkas/ssh-arkas.json: 21.647 barang SSH/SBU yang rekeningnya tersedia untuk BOSP Kesetaraan,
//    diambil dari data referensi ARKAS 4.3.2 (diperbarui server ARKAS 17 Nov 2026). Harga = BATAS ATAS
//    (di ARKAS batas bawah selalu 0). Awalan "SSH27." / "SBU27." = versi 2027.
//  • Cara kerja ARKAS: pilih BARANG SSH dulu → rekening ikut barang itu → harga tidak boleh melebihi batas atas.
//    Baris Kertas Kerja menyimpan ssh:{kb,nama,sat,atas,kr} dan kodeRek, supaya tidak perlu dicari ulang di ARKAS.
//  • Draft RKAS Gabungan (3 jenjang) bisa dikirim Bendahara ke Rancangan BOSP → kv umum tahun itu:
//    draft_gab {versi, t, oleh, total, baris:{id: baris KK}, tertinggal:[…]}, riwayat di draft_gab_riwayat.
//    Rancangan BOSP lalu memakai baris itu (+ Honor Pengelola + Kegiatan Bersama) tanpa menunggu tiap ruang mengajukan.
//  Dimuat SETELAH bosp.js, bosp-plus.js, bosp-gabung.js, bosp-bersama.js (membungkus fungsi-fungsi di sana).
// ============================================================
const BSP_REK_ARKAS = {"5.1.02.01.01.0001":"Belanja Bahan-Bahan Bangunan dan Konstruksi","5.1.02.01.01.0002":"Belanja Bahan-Bahan Kimia","5.1.02.01.01.0004":"Belanja Bahan-Bahan Bakar dan Pelumas","5.1.02.01.01.0005":"Belanja Bahan-Bahan Baku Praktek KBM","5.1.02.01.01.0008":"Belanja Bahan-Bahan/Bibit Tanaman","5.1.02.01.01.0009":"Belanja Bahan-Isi Tabung Pemadam Kebakaran","5.1.02.01.01.0010":"Belanja Bahan-Isi Tabung Gas","5.1.02.01.01.0011":"Belanja Bahan-Bahan/Bibit Ternak/Bibit Ikan","5.1.02.01.01.0012":"Belanja Bahan-Bahan Lainnya","5.1.02.01.01.0013":"Belanja Suku Cadang-Suku Cadang Alat Angkutan","5.1.02.01.01.0016":"Belanja Suku Cadang-Suku Cadang Alat Laboratorium","5.1.02.01.01.0017":"Belanja Suku Cadang-Suku Cadang Alat Pemancar","5.1.02.01.01.0018":"Belanja Suku Cadang-Suku Cadang Alat Studio dan Komunikasi","5.1.02.01.01.0019":"Belanja Suku Cadang-Suku Cadang Alat Pertanian","5.1.02.01.01.0020":"Belanja Suku Cadang-Suku Cadang Alat Bengkel","5.1.02.01.01.0024":"Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor","5.1.02.01.01.0025":"Belanja Alat/Bahan untuk Kegiatan Kantor- Kertas dan Cover","5.1.02.01.01.0026":"Belanja Alat/Bahan untuk Kegiatan Kantor- Bahan Cetak dan Penggandaan","5.1.02.01.01.0027":"Belanja Alat/Bahan untuk Kegiatan Kantor-Benda Pos","5.1.02.01.01.0029":"Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Komputer","5.1.02.01.01.0030":"Belanja Alat/Bahan untuk Kegiatan Kantor-Perabot Kantor","5.1.02.01.01.0031":"Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Listrik","5.1.02.01.01.0032":"Belanja Alat/Bahan untuk Kegiatan Kantor-Perlengkapan Dinas","5.1.02.01.01.0034":"Belanja Alat/Bahan untuk Kegiatan Kantor- Perlengkapan Pendukung Olahraga","5.1.02.01.01.0035":"Belanja Alat/Bahan untuk Kegiatan Kantor- Suvenir/Cendera Mata","5.1.02.01.01.0036":"Belanja Alat/Bahan untuk Kegiatan Kantor-Alat/Bahan untuk Kegiatan Kantor Lainnya","5.1.02.01.01.0037":"Belanja Obat-Obat-Obatan","5.1.02.01.01.0043":"Belanja Natura dan Pakan-Natura","5.1.02.01.01.0045":"Belanja Natura dan Pakan-Natura dan Pakan Lainnya","5.1.02.01.01.0052":"Belanja Makanan dan Minuman Rapat","5.1.02.01.01.0053":"Belanja Makanan dan Minuman Jamuan Tamu","5.1.02.01.01.0055":"Belanja Makanan dan Minuman pada Fasilitas Pelayanan Urusan Pendidikan","5.1.02.01.01.0064":"Belanja Pakaian Dinas Lapangan (PDL)","5.1.02.01.01.0066":"Belanja Pakaian Dinas Upacara (PDU)","5.1.02.01.01.0067":"Belanja Pakaian Penyelamatan","5.1.02.01.01.0069":"Belanja Pakaian Teknik","5.1.02.01.01.0071":"Belanja Pakaian Kerja Laboratorium","5.1.02.01.01.0072":"Belanja Pakaian Kerja Bengkel","5.1.02.01.01.0074":"Belanja Pakaian Adat Daerah","5.1.02.01.01.0075":"Belanja Pakaian Batik Tradisional","5.1.02.01.01.0076":"Belanja Pakaian Olahraga","5.1.02.01.01.0077":"Belanja Pakaian Paskibraka","5.1.02.01.02.0003":"Belanja Komponen-Komponen Peralatan","5.1.02.02.01.0003":"Honorarium Narasumber atau Pembahas, Moderator, Pembawa Acara, dan Panitia","5.1.02.02.01.0004":"Honorarium Tim Pelaksana Kegiatan dan Sekretariat Tim Pelaksana Kegiatan","5.1.02.02.01.0006":"Honorarium Penyuluhan atau Pendampingan","5.1.02.02.01.0007":"Honorarium Rohaniwan","5.1.02.02.01.0008":"Honorarium Tim Penyusunan Jurnal, Buletin, Majalah, Pengelola Teknologi Informasi dan Pengelola Website","5.1.02.02.01.0009":"Honorarium Penyelenggara Ujian","5.1.02.02.01.0011":"Honorarium Penyelenggaraan Kegiatan Pendidikan dan Pelatihan","5.1.02.02.01.0013":"Belanja Jasa Tenaga Pendidikan / Honorarium Guru","5.1.02.02.01.0015":"Belanja Jasa Tenaga Laboratorium","5.1.02.02.01.0016":"Belanja Jasa Tenaga Penanganan Prasarana dan Sarana Umum / Upah Tukang","5.1.02.02.01.0025":"Belanja Jasa Tenaga Kesenian dan Kebudayaan","5.1.02.02.01.0026":"Belanja Jasa Tenaga Administrasi","5.1.02.02.01.0027":"Belanja Jasa Tenaga Operator Komputer","5.1.02.02.01.0029":"Belanja Jasa Tenaga Ahli","5.1.02.02.01.0030":"Belanja Jasa Tenaga Kebersihan","5.1.02.02.01.0031":"Belanja Jasa Tenaga Keamanan","5.1.02.02.01.0035":"Belanja Jasa Tenaga Teknisi Mekanik dan Listrik","5.1.02.02.01.0036":"Belanja Jasa Audit/Surveillance ISO","5.1.02.02.01.0037":"Belanja Jasa Juri Perlombaan/Pertandingan","5.1.02.02.01.0038":"Belanja Jasa Tata Rias","5.1.02.02.01.0041":"Belanja Jasa Pemasangan Instalasi Telepon, Air, dan Listrik","5.1.02.02.01.0042":"Belanja Jasa Pelaksanaan Transaksi Keuangan","5.1.02.02.01.0049":"Belanja Jasa Pencucian Pakaian, Alat Kesenian dan Kebudayaan, serta Alat Rumah Tangga","5.1.02.02.01.0050":"Belanja Jasa Kalibrasi","5.1.02.02.01.0051":"Belanja Jasa Pengolahan Sampah","5.1.02.02.01.0052":"Belanja Jasa Pembersihan, Pengendalian Hama, dan Fumigasi","5.1.02.02.01.0057":"Belanja Jasa Operator Kapal","5.1.02.02.01.0059":"Belanja Tagihan Telepon","5.1.02.02.01.0060":"Belanja Tagihan Air","5.1.02.02.01.0061":"Belanja Tagihan Listrik","5.1.02.02.01.0062":"Belanja Langganan Jurnal/Surat Kabar/Majalah","5.1.02.02.01.0063":"Belanja Kawat/Faksimili/Internet/TV Berlangganan","5.1.02.02.01.0064":"Belanja Paket/Pengiriman","5.1.02.02.01.0065":"Belanja Penambahan Daya","5.1.02.02.01.0066":"Belanja Registrasi/Keanggotaan","5.1.02.02.01.0067":"Belanja Pembayaran Bea, dan Perizinan","5.1.02.02.01.0071":"Belanja Lembur","5.1.02.02.02.0008":"Belanja Asuransi Barang Milik Daerah","5.1.02.02.03.0002":"Belanja Sewa Tanah untuk Bangunan Gedung Perdagangan/Perusahaan/Pendidikan","5.1.02.02.04.0001":"Belanja Sewa Tractor","5.1.02.02.04.0010":"Belanja Sewa Alat Pengangkat","5.1.02.02.04.0012":"Belanja Sewa Alat Besar Darat Lainnya","5.1.02.02.04.0022":"Belanja Sewa Electric Generating Set","5.1.02.02.04.0023":"Belanja Sewa Pompa","5.1.02.02.04.0031":"Belanja Sewa Peralatan Selam","5.1.02.02.04.0036":"Belanja Sewa Kendaraan Bermotor Penumpang","5.1.02.02.04.0037":"Belanja Sewa Kendaraan Bermotor Angkutan Barang","5.1.02.02.04.0038":"Belanja Sewa Kendaraan Bermotor Beroda Dua","5.1.02.02.04.0039":"Belanja Sewa Kendaraan Bermotor Beroda Tiga","5.1.02.02.04.0049":"Belanja Sewa Alat Angkutan Apung Bermotor untuk Penumpang","5.1.02.02.04.0117":"Belanja Sewa Alat Kantor Lainnya","5.1.02.02.04.0118":"Belanja Sewa Mebel","5.1.02.02.04.0123":"Belanja Sewa Alat Rumah Tangga Lainnya (Home Use)","5.1.02.02.04.0132":"Belanja Sewa Peralatan Studio Audio","5.1.02.02.04.0133":"Belanja Sewa Peralatan Studio Video dan Film","5.1.02.02.04.0134":"Belanja Sewa Peralatan Studio Gambar","5.1.02.02.04.0137":"Belanja Sewa Alat Studio Lainnya","5.1.02.02.04.0140":"Belanja Sewa Alat Komunikasi Radio HF/FM","5.1.02.02.04.0308":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Bahasa Indonesia","5.1.02.02.04.0309":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Matematika","5.1.02.02.04.0310":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Dasar","5.1.02.02.04.0311":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Lanjutan","5.1.02.02.04.0312":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Menengah","5.1.02.02.04.0313":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPA Atas","5.1.02.02.04.0314":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:IPS","5.1.02.02.04.0315":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Agama","5.1.02.02.04.0316":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Keterampilan","5.1.02.02.04.0317":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Kesenian","5.1.02.02.04.0318":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:Olahraga","5.1.02.02.04.0319":"Belanja Sewa Alat Peraga Praktik Sekolah Bidang Studi:PKN","5.1.02.02.04.0320":"Belanja Sewa Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)","5.1.02.02.04.0321":"Belanja Sewa Alat Peraga Kejuruan","5.1.02.02.04.0322":"Belanja Sewa Alat Peraga PAUD/TK","5.1.02.02.04.0355":"Belanja Sewa Peralatan Umum","5.1.02.02.04.0406":"Belanja Sewa Komputer Unit Lainnya","5.1.02.02.04.0411":"Belanja Sewa Peralatan Komputer Lainnya","5.1.02.02.05.0009":"Belanja Sewa Bangunan Gedung Tempat Pertemuan","5.1.02.02.05.0011":"Belanja Sewa Bangunan Gedung Tempat Olahraga","5.1.02.02.05.0030":"Belanja Sewa Bangunan Gedung Tempat Kerja Lainnya","5.1.02.02.12.0001":"Belanja Kursus Singkat/Pelatihan","5.1.02.03.02.0036":"Belanja Pemeliharaan Alat Angkutan-Alat Angkutan Darat Bermotor-Kendaraan Bermotor Penumpang","5.1.02.03.02.0113":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Mesin Ketik","5.1.02.03.02.0115":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Reproduksi (Penggandaan) / Pemeliaharaan Printer","5.1.02.03.02.0116":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Penyimpan Perlengkapan Kantor","5.1.02.03.02.0117":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Kantor-Alat Kantor Lainnya","5.1.02.03.02.0118":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Mebel","5.1.02.03.02.0120":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pembersih","5.1.02.03.02.0121":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pendingin","5.1.02.03.02.0123":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Rumah Tangga Lainnya (Home Use)","5.1.02.03.02.0124":"Belanja Pemeliharaan Alat Kantor dan Rumah Tangga-Alat Rumah Tangga-Alat Pemadam Kebakaran","5.1.02.03.02.0308":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Bahasa Indonesia","5.1.02.03.02.0309":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Matematika","5.1.02.03.02.0310":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:IPA Dasar","5.1.02.03.02.0311":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:IPA Lanjutan","5.1.02.03.02.0312":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:IPA Menengah","5.1.02.03.02.0313":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:IPA Atas","5.1.02.03.02.0314":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:IPS","5.1.02.03.02.0315":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Agama","5.1.02.03.02.0316":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Keterampilan","5.1.02.03.02.0317":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Kesenian","5.1.02.03.02.0318":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:Olahraga","5.1.02.03.02.0319":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Praktik Sekolah Bidang Studi:PKN","5.1.02.03.02.0320":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)","5.1.02.03.02.0321":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga Kejuruan","5.1.02.03.02.0322":"Belanja Pemeliharaan Alat Laboratorium-Alat Peraga Praktik Sekolah-Alat Peraga PAUD/TK","5.1.02.03.02.0404":"Belanja Pemeliharaan Komputer-Komputer Unit-Komputer Jaringan","5.1.02.03.02.0405":"Belanja Pemeliharaan Komputer-Komputer Unit-Personal Computer","5.1.02.03.02.0407":"Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Mainframe","5.1.02.03.02.0408":"Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Mini Computer","5.1.02.03.02.0409":"Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Personal Computer","5.1.02.03.02.0410":"Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Jaringan","5.1.02.03.02.0411":"Belanja Pemeliharaan Komputer-Peralatan Komputer-Peralatan Komputer Lainnya","5.1.02.03.02.0463":"Belanja Pemeliharaan Alat Peraga-Alat Peraga Pelatihan dan Percontohan-Alat Peraga Pelatihan","5.1.02.03.02.0504":"Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Atletik","5.1.02.03.02.0505":"Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Permainan","5.1.02.03.02.0506":"Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Senam","5.1.02.03.02.0507":"Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Air","5.1.02.03.02.0508":"Belanja Pemeliharaan Peralatan Olahraga-Peralatan Olahraga-Peralatan Olahraga Udara","5.1.02.03.03.0001":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Kantor","5.1.02.03.03.0002":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gudang","5.1.02.03.03.0005":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Laboratorium","5.1.02.03.03.0006":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Kesehatan","5.1.02.03.03.0008":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Ibadah","5.1.02.03.03.0009":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Pertemuan","5.1.02.03.03.0010":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Pendidikan","5.1.02.03.03.0011":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Olahraga","5.1.02.03.03.0013":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung untuk Pos Jaga","5.1.02.03.03.0016":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Perpustakaan","5.1.02.03.03.0030":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Gedung Tempat Kerja Lainnya","5.1.02.03.03.0033":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Bangunan Parkir","5.1.02.03.03.0036":"Belanja Pemeliharaan Bangunan Gedung-Bangunan Gedung Tempat Kerja-Taman","5.1.02.03.04.0075":"Belanja Pemeliharaan Instalasi-Instalasi Air Bersih/Air Baku-Instalasi Air Permukaan","5.1.02.03.04.0076":"Belanja Pemeliharaan Instalasi-Instalasi Air Bersih/Air Baku-Instalasi Air Sumber/Mata Air","5.1.02.03.05.0001":"Belanja Pemeliharaan Bahan Perpustakaan-Bahan Perpustakaan Tercetak-Buku Umum","5.1.02.03.05.0021":"Belanja Pemeliharaan Bahan Perpustakaan-Musik-Musik Lainnya","5.1.02.03.05.0028":"Belanja Pemeliharaan Barang Bercorak Kesenian/Kebudayaan/Olahraga-Barang Bercorak Kesenian-Alat Musik","5.1.02.03.05.0030":"Belanja Pemeliharaan Barang Bercorak Kesenian/Kebudayaan/Olahraga-Barang Bercorak Kesenian-Alat Peraga Kesenian","5.1.02.04.01.0001":"Belanja Perjalanan Dinas Biasa / Luar Daerah","5.1.02.04.01.0003":"Belanja Perjalanan Dinas Dalam Kota / Dalam Daerah","5.1.02.04.01.0004":"Belanja Perjalanan Dinas Paket Meeting Dalam Kota","5.1.02.04.01.0005":"Belanja Perjalanan Dinas Paket Meeting Luar Kota","5.2.02.01.03.0003":"Belanja Modal Compressor","5.2.02.01.03.0004":"Belanja Modal Electric Generating Set","5.2.02.01.03.0005":"Belanja Modal Pompa","5.2.02.03.03.0010":"Belanja Modal Alat Timbangan/Biara","5.2.02.05.01.0001":"Belanja Modal Mesin Ketik","5.2.02.05.01.0002":"Belanja Modal Mesin Hitung/Mesin Jumlah","5.2.02.05.01.0003":"Belanja Modal Alat Reproduksi (Penggandaan)","5.2.02.05.01.0004":"Belanja Modal Alat Penyimpan Perlengkapan Kantor","5.2.02.05.01.0005":"Belanja Modal Alat Kantor Lainnya","5.2.02.05.02.0001":"Belanja Modal Mebel","5.2.02.05.02.0002":"Belanja Modal Alat Pengukur Waktu","5.2.02.05.02.0003":"Belanja Modal Alat Pembersih","5.2.02.05.02.0004":"Belanja Modal Alat Pendingin","5.2.02.05.02.0005":"Belanja Modal Alat Dapur","5.2.02.05.02.0006":"Belanja Modal Alat Rumah Tangga Lainnya (Home Use)","5.2.02.05.02.0007":"Belanja Modal Alat Pemadam Kebakaran","5.2.02.06.01.0001":"Belanja Modal Peralatan Studio Audio","5.2.02.06.01.0002":"Belanja Modal Peralatan Studio Video dan Film","5.2.02.06.01.0003":"Belanja Modal Peralatan Studio Gambar","5.2.02.06.01.0004":"Belanja Modal Peralatan Cetak","5.2.02.06.02.0001":"Belanja Modal Alat Komunikasi Telephone","5.2.02.06.02.0002":"Belanja Modal Alat Komunikasi Radio SSB","5.2.02.06.02.0003":"Belanja Modal Alat Komunikasi Radio HF/FM","5.2.02.06.03.0003":"Belanja Modal Peralatan Pemancar VHF/FM","5.2.02.06.03.0008":"Belanja Modal Peralatan Antena VHF/FM","5.2.02.06.03.0010":"Belanja Modal Peralatan Antena SHF/Parabola","5.2.02.06.03.0019":"Belanja Modal Switcher Antena","5.2.02.08.01.0006":"Belanja Modal Alat Laboratorium Bahan Bangunan Konstruksi","5.2.02.08.01.0011":"Belanja Modal Alat Laboratorium Umum","5.2.02.08.01.0012":"Belanja Modal Alat Laboratorium Mikrobiologi","5.2.02.08.01.0013":"Belanja Modal Alat Laboratorium Kimia","5.2.02.08.01.0020":"Belanja Modal Alat Laboratorium Fisika","5.2.02.08.01.0041":"Belanja Modal Alat Laboratorium Pertanian","5.2.02.08.01.0042":"Belanja Modal Alat Laboratorium Elektronika dan Daya","5.2.02.08.01.0048":"Belanja Modal Alat Laboratorium Biologi","5.2.02.08.03.0001":"Alat Peraga Praktek Sekolah Bidang Studi:Bahasa Indonesia","5.2.02.08.03.0002":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Matematika","5.2.02.08.03.0003":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Dasar","5.2.02.08.03.0004":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Lanjutan","5.2.02.08.03.0005":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Menengah","5.2.02.08.03.0006":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPA Atas","5.2.02.08.03.0007":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:IPS","5.2.02.08.03.0008":"Alat Peraga Praktek Sekolah Bidang Studi:Agama","5.2.02.08.03.0009":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Keterampilan","5.2.02.08.03.0010":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Kesenian","5.2.02.08.03.0011":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:Olahraga","5.2.02.08.03.0012":"Belanja Modal Alat Peraga Praktek Sekolah Bidang Studi:PKN","5.2.02.08.03.0013":"Belanja Modal Alat Peraga Luar Biasa (Tuna Netra, Terapi Fisik, Tuna Daksa, dan Tuna Rungu)","5.2.02.08.03.0014":"Belanja Modal Alat Peraga Kejuruan","5.2.02.08.03.0015":"Belanja Modal Alat Peraga PAUD/TK","5.2.02.08.03.0016":"Belanja Modal Alat Peraga Praktik Sekolah Lainnya","5.2.02.10.01.0001":"Belanja Modal Komputer Jaringan","5.2.02.10.01.0002":"Belanja Modal Personal Computer","5.2.02.10.02.0001":"Belanja Modal Peralatan Mainframe","5.2.02.10.02.0002":"Belanja Modal Peralatan Mini Computer","5.2.02.10.02.0003":"Belanja Modal Peralatan Personal Computer","5.2.02.10.02.0004":"Belanja Modal Peralatan Jaringan","5.2.02.10.02.0005":"Belanja Modal Peralatan Komputer Lainnya","5.2.02.16.01.0001":"Belanja Modal Alat Peraga Pelatihan","5.2.02.16.01.0002":"Belanja Modal Alat Peraga Percontohan","5.2.02.18.01.0001":"Belanja Modal Rambu Bersuar","5.2.02.18.01.0002":"Belanja Modal Rambu Tidak Bersuar","5.2.02.19.01.0001":"Belanja Modal Peralatan Olahraga Atletik","5.2.02.19.01.0002":"Belanja Modal Peralatan Permainan","5.2.02.19.01.0003":"Belanja Modal Peralatan Senam","5.2.02.19.01.0004":"Belanja Modal Peralatan Olahraga Air","5.2.02.19.01.0005":"Belanja Modal Peralatan Olahraga Udara","5.2.04.02.06.0005":"Belanja Modal Bangunan Pelengkap Air Bersih/Air Baku","5.2.04.03.01.0005":"Belanja Modal Instalasi Air Bersih/Air Baku Lainnya","5.2.04.03.05.0002":"Belanja Modal Instalasi Pembangkit Listrik Tenaga Diesel (PLTD)","5.2.04.04.02.0002":"Belanja Modal Jaringan Distribusi","5.2.04.04.02.0003":"Belanja Modal Jaringan Listrik Lainnya","5.2.04.04.03.0005":"Belanja Modal Jaringan Telepon Lainnya","5.2.05.01.01.0001":"Belanja Modal Buku Umum","5.2.05.01.01.0002":"Belanja Modal Buku Filsafat","5.2.05.01.01.0003":"Belanja Modal Buku Agama","5.2.05.01.01.0004":"Belanja Modal Buku Ilmu Sosial","5.2.05.01.01.0005":"Belanja Modal Buku Ilmu Bahasa","5.2.05.01.01.0006":"Belanja Modal Buku Matematika dan Pengetahuan Alam","5.2.05.01.01.0007":"Belanja Modal Buku Ilmu Pengetahuan Praktis","5.2.05.01.01.0008":"Belanja Modal Buku Arsitektur, Kesenian, dan Olahraga","5.2.05.01.01.0009":"Belanja Modal Buku Geografi, Biografi, dan Sejarah","5.2.05.01.01.0010":"Belanja Modal Serial","5.2.05.01.02.0001":"Belanja Modal Audio Visual","5.2.05.01.02.0002":"Belanja Modal Bentuk Mikro (Microform)","5.2.05.01.03.0001":"Belanja Modal Bahan Kartografi","5.2.05.01.03.0002":"Belanja Modal Naskah (Manuskrip)/Asli","5.2.05.01.03.0003":"Belanja Modal Lukisan dan Ukiran","5.2.05.01.04.0001":"Belanja Modal Karya Musik","5.2.05.02.01.0001":"Belanja Modal Alat Musik","5.2.05.02.01.0002":"Belanja Modal Lukisan","5.2.05.02.01.0003":"Belanja Modal Alat Peraga Kesenian","5.2.05.02.02.0001":"Belanja Modal Pahatan","5.2.05.02.02.0002":"Belanja Modal Maket, Miniatur, Replika, Foto Dokumen, dan Benda Bersejarah","5.2.05.02.02.0003":"Belanja Modal Barang Kerajinan","5.2.05.08.01.0005":"Belanja Modal Software","5.2.1.01.001.":"Honorarium Tim Pelaksana Kegiatan","5.2.1.01.002.":"Honorarium Panitia Pengadaan Barang dan Jasa","5.2.1.01.003.":"Honorarium Bendahara/Pembantu Bendaraha/ppk-skpd/pembantu ppk-skpd","5.2.1.01.004.":"Honorarium Moderator","5.2.1.01.005.":"Honorarium Tim Pelaksana Kegiatan","5.2.1.02.001.":"Honorarium Tenaga Kontrak","5.2.1.02.002.":"Honorarium Anggota Tim Pelaksana Kegiatan","5.2.1.03.001.":"Uang Lembur PNS","5.2.1.03.002.":"Uang Lembur Non PNS","5.2.1.05.001.":"Belanja Kursus-kursus singkat/pelatihan","5.2.1.05.002.":"Belanja sosialisasi","5.2.1.05.003.":"Belanja Bimbingan Teknis","5.2.2.01.001.":"Belanja alat tulis kantor","5.2.2.01.003.":"Belanja alat listrik dan elektronika (lampu pijar, batery keri","5.2.2.01.004.":"Belanja perangko/meterai","5.2.2.01.005.":"Belanja peralatan kebersihan dan bahan pembersih","5.2.2.01.006.":"Belanja bahan gas","5.2.2.01.008.":"Belanja Dokumentasi","5.2.2.01.009.":"Belanja Dekorasi","5.2.2.02.001.":"Belanja bahan baku bangunan","5.2.2.02.002.":"Belanja bahan/bibit tanaman","5.2.2.02.004.":"Belanja bahan obat-obatan","5.2.2.02.005.":"Belanja bahan kimia","5.2.2.02.006.":"Belanja bahan praktek KBM","5.2.2.02.008.":"Hadiah lomba/Cinderamata","5.2.2.02.010.":"Belanja papan nama","5.2.2.02.011.":"Belanja Alat-alat pertanian","5.2.2.02.013.":"Belanja materi/Media BKB","5.2.2.03.001.":"Belanja telephon/kawat/faximile/internet","5.2.2.03.002.":"Belanja air","5.2.2.03.003.":"Belanja listrik","5.2.2.03.005.":"Belanja surat kabar/majalah","5.2.2.03.006.":"Belanja jasa tenaga harian lepas/upah tenaga","5.2.2.03.010.":"Belanja tes kesehatan","5.2.2.03.011.":"Belanja jasa pentas seni/pertunjukan","5.2.2.03.012.":"Belanja jasa publikasi","5.2.2.03.013.":"Belanja pemeriksaan/pengujian bahan","5.2.2.03.015.":"Belanja jasa pelayanan medik/kesehatan","5.2.2.03.017.":"Belanja Jasa Kebersihan","5.2.2.03.020.":"Transport peserta penyuluhan/pembinaan/pelatihan","5.2.2.03.022.":"Belanja kunjungan wisata peserta Fam Tour","5.2.2.03.027.":"Belanja akomodasi dan transportasi","5.2.2.04.001.":"Belanja Premi Asuransi Kesehatan","5.2.2.05.001.":"Belanja pemeliharaan kendaraan","5.2.2.05.003.":"Belanja Bahan Bakar Minyak dan Pelumas","5.2.2.06.001.":"Belanja Cetak","5.2.2.06.002.":"Belanja Penggandaan/Foto copy","5.2.2.08.001.":"Belanja Sewa Sarana Mobilitas Darat","5.2.2.10.001.":"Belanja sewa meja/kursi/tenda/sound sistem/generator","5.2.2.10.006.":"Belanja sewa pakaian adat/tradisional","5.2.2.11.001.":"Belanja makanan dan minuman harian pegawai","5.2.2.11.002.":"Belanja makanan dan minuman rapat","5.2.2.11.003.":"Belanja makanan dan minuman tamu","5.2.2.11.006.":"Belanja makanan tambahan untuk anak sekolah","5.2.2.14.004.":"Belanja pakaian olah raga","5.2.2.15.001.":"Belanja perjalanan dinas dalam daerah","5.2.2.18.001.":"Belanja pemeliharaan perlatan kantor","5.2.2.18.002.":"Belanja pemeliharaan perlengkapan kantor","5.2.2.23.001.":"Belanja jasa narasumber","5.2.2.25..":"Buku Pembelajaran Termasuk Buku Referensi, Pengayaan","5.2.2.25.010.":"Buku KBM (termasuk Buku Pengayaan, Buku Referensi, Literasi)","5.2.3.01.019.":"Belanja modal pengadaan tanah sarana umum tempat pembuangan ak","5.2.3.02.009.":"Belanja modal pengadaan mesin pengolah air bersih (reservoir o","5.2.3.10.010.":"Belanja modal pengadaan papan visual elektronik","5.2.3.10.012.":"Belanja Modal pengadaan mesin Absensi elektronik","5.2.3.10.016.":"Belanja modal mesin pemotong rumput","5.2.3.11.002.":"Belanja modal pengadaan almari","5.2.3.11.005.":"Belanja modal pengadaan white board","5.2.3.11.007.":"Belanja modal AC","5.2.3.11.009.":"Belanaj Modal Mesin pompa air","5.2.3.11.011.":"Belanja Modal Kipas Angin","5.2.3.11.016.":"Belanja modal penampungan air/water torn","5.2.3.12.001.":"Belanja modal pengadaan komputer mainframe/server","5.2.3.12.002.":"Belanja modal pengadaan komputer /PC","5.2.3.12.003.":"Belanja modal pengadaan printer","5.2.3.12.004.":"Belanja modal pengadaan notebook/laptop","5.2.3.12.006.":"Belanja modal pengadaan monitor/display","5.2.3.12.007.":"Belanja modal pengadaan CPU","5.2.3.12.008.":"Belanja modal pengadaan UPS/Stabilizer","5.2.3.12.009.":"Belanja modal pengadaan kelengkapan komputer","5.2.3.12.010.":"Belanja modal pengadaan peralatan jaringan komputer","5.2.3.13.004.":"Belanja modal pengadaan kursi kerja","5.2.3.13.009.":"Belanja modal pengadaan rak","5.2.3.13.010.":"Belanja modal pengadaan meja kursi siswa","5.2.3.14.008.":"Belanja Modal Rice Cooker","5.2.3.15.002.":"Belanja modal pengadaan jam dinding/meja","5.2.3.16.003.":"Belanja modal pengadaan proyektor","5.2.3.17.001.":"Belanja modal pengadaan telepon","5.2.3.17.008.":"Belanja modal pengadaan sound sistem","5.2.3.19.005.":"Belanja modal pengadaan alat-alat kedoketeran bedah","5.2.3.19.013.":"Belanja modal pengadaan alat-alat farmasi","5.2.3.20.009.":"Belanja modal pengadaan alat-alat peraga/praktik sekolah","5.2.3.24.005.":"Belanja modal pembangunan taman","5.2.3.26.015.":"Belanja modal bangunan/tempat olahraga","5.2.3.27.001.":"Belanja modal pengadaan buku matematika","5.2.3.27.002.":"Belanja modal pengadaan buku fisika","5.2.3.27.003.":"Belanja modal pengadaan buku kimia","5.2.3.27.004.":"Belanja modal pengadaan buku biologi","5.2.3.27.009.":"Belanja modal pengadaan buku bahasa dan sastra","5.2.3.27.010.":"Belanja modal pengadaan buku keagamaan","5.2.3.27.012.":"Belanja modal pengadaan buku seni dan budaya","5.2.3.27.013.":"Belanja modal pengadaan buku ilmu pengetahuan umum","5.2.3.27.014.":"Belanja modal pengadaan buku ilmu pengetahuan sosial","5.2.3.27.015.":"Belanja modal pengadaan buku ilmu politik dan ketatanegaraan","5.2.3.27.016.":"Belanja modal pengadaan buku pengetahuan dan teknologi","5.2.3.27.019.":"Belanja modal pengadaan buku ekonomi dan keuangan","5.2.3.27.022.":"Belanja modal pengadaan buku naskah","5.2.3.27.025.":"Belanja modal pengadaan buku peta/atlas/globe","5.2.3.27.027.":"Buku K13","5.2.3.31.001.":"Belanja modal alat olah raga"};
const BSP_ARKAS = { siap: false, janji: null, barang: [], sumber: "", gagal: "" };
const _saE = (s) => (typeof _bspE === "function" ? _bspE(s) : String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]));
const _saRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _saNorm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

function bspMuatArkas() {
  if (BSP_ARKAS.siap) return Promise.resolve(BSP_ARKAS);
  if (!BSP_ARKAS.janji) BSP_ARKAS.janji = fetch("/assets/arkas/ssh-arkas.json?v=1")
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((j) => {
      BSP_ARKAS.barang = (j.barang || []).map(([kb, nama, sat, atas, kr]) => { const nm = String(nama).replace(/\s+/g, " ").trim(); return { kb, nama: nm, sat, atas: Number(atas) || 0, kr, n: _saNorm(nm + " " + kb + " " + sat), v27: /^(SSH|SBU)27\./i.test(nm) }; });
      BSP_ARKAS.sumber = j.sumber || ""; BSP_ARKAS.siap = true; BSP_ARKAS.gagal = "";
      return BSP_ARKAS;
    })
    .catch((e) => { BSP_ARKAS.janji = null; BSP_ARKAS.gagal = e.message || String(e); throw e; });
  return BSP_ARKAS.janji;
}
// Cari barang SSH: semua kata harus ada; versi 2027 didahulukan, lalu nama terpendek.
function bspCariSshArkas(q, kr, n = 40) {
  const kata = _saNorm(q).split(" ").filter(Boolean), out = [];
  for (const x of BSP_ARKAS.barang) { if (kr && x.kr !== kr) continue; if (kata.every((w) => x.n.includes(w))) out.push(x); }
  out.sort((a, b) => b.v27 - a.v27 || a.nama.length - b.nama.length);
  return { total: out.length, daftar: out.slice(0, n) };
}
const bspNamaRekArkas = (kr) => BSP_REK_ARKAS[kr] || "";
const _saJenisKode = (kr) => (/^5\.2\./.test(kr) ? "modal" : kr === "5.1.02.02.01.0013" ? "pegawai" : "barang");
// rekening aplikasi untuk kode rekening ARKAS (bila belum ada di daftar aplikasi → nama asli ARKAS)
function bspRekDariKode(kr) {
  const r = BSP_REK.find((x) => x.kode === kr);
  return r ? { rek: r.nama, jenis: r.jenis } : { rek: BSP_REK_ARKAS[kr] || kr, jenis: _saJenisKode(kr) };
}

// ── Nama asli ARKAS ditampilkan di bawah kode rekening (Data Rekening & pilihan rekening) ──
if (typeof bspKodeRekHtml === "function") {
  const _saKodeRekAsli = bspKodeRekHtml;
  bspKodeRekHtml = function (r) {
    const asli = r && r.kode ? BSP_REK_ARKAS[r.kode] : "";
    const beda = asli && _saNorm(asli).replace(/^belanja /, "") !== _saNorm(r.nama).replace(/^belanja /, "");
    return _saKodeRekAsli(r) + (r && r.kode && !asli ? ` <em class="sa-rek-tidak" title="Kode ini tidak ada di daftar rekening ARKAS BOSP Kesetaraan">⚠️ tidak ada di ARKAS</em>` : "") + (beda ? `<small class="sa-rek-asli">🏛️ Di ARKAS: ${_saE(asli)}</small>` : "");
  };
}
if (typeof _bspGambarRek === "function") {
  const _saGambarRekAsli = _bspGambarRek;
  _bspGambarRek = function (sec) {
    _saGambarRekAsli(sec);
    const el = (sec || qs("page-rg")) && document.querySelector("#page-rg .bsp-rv-tab");
    if (el && !document.querySelector(".sa-rek-link")) el.insertAdjacentHTML("afterend", `<div class="sa-rek-link"><span class="sa-ik">🏛️</span><span><b>${Object.keys(BSP_REK_ARKAS).length} rekening asli ARKAS & 21.647 barang SSH</b><small>Kode dan nama rekening di aplikasi sudah dicocokkan dengan daftar ARKAS 4.3.2 (Desember 2026). Cari barang dan batas harganya di Data SSH.</small></span><button class="btn btn-sm sa-btn-ungu" onclick="BSP_SSHV.sumber='arkas';bspBukaSSH()">🔍 Buka Data SSH ARKAS</button></div>`);
  };
}

// ============================================================
//  PILIH BARANG SSH di formulir Isi Detail Anggaran
// ============================================================
function _saHtmlPanel() {
  return `<div class="sa-panel" id="sa-panel"><div class="sa-panel-h"><span class="sa-ik">🏷️</span><div class="sa-panel-isi" id="sa-terpilih"></div>
    <button class="btn btn-sm sa-btn-ungu" id="sa-tombol" onclick="_saBukaCari()">🔍 Pilih Barang SSH</button></div>
    <div id="sa-cari" class="sa-cari" hidden><div class="sa-cari-baris"><input id="sa-q" class="input" placeholder="Cari barang SSH ARKAS, mis. kertas hvs, snack rapat, honor tutor, tinta" oninput="clearTimeout(window._saT);window._saT=setTimeout(_saDaftar,200)">
      <label class="sa-cek"><input type="checkbox" id="sa-semua" onchange="_saDaftar()"> Semua rekening</label></div>
      <small id="sa-info" class="sa-info"></small><div id="sa-daftar" class="bsp-pilihan sa-daftar"></div></div></div>`;
}
function _saGambarTerpilih() {
  const el = qs("sa-terpilih"); if (!el || !BSP.edit) return;
  const x = BSP.edit.ssh;
  el.innerHTML = x ? `<b>${_saE(x.nama)}</b><small><span class="sa-chip">${_saE(x.kb)}</span> Batas atas <b>${_saRp(x.atas)}</b> / ${_saE(x.sat)} · rekening ${_saE(x.kr)}</small>
      <small class="sa-aksi"><a href="#" onclick="_saSamakanUraian();return false">↳ Pakai nama SSH sebagai uraian</a> · <a href="#" onclick="_saLepas();return false">✕ Lepas</a></small>`
    : `<b>Barang SSH ARKAS belum dipilih</b><small>Pilih barangnya supaya rekening, satuan, dan batas harga sama dengan ARKAS — tidak perlu dicari ulang saat input.</small>`;
  const t = qs("sa-tombol"); if (t) t.textContent = x ? "🔁 Ganti" : "🔍 Pilih Barang SSH";
  qs("sa-panel")?.classList.toggle("dipilih", !!x);
}
async function _saBukaCari() {
  const c = qs("sa-cari"); if (!c) return;
  c.hidden = !c.hidden; if (c.hidden) return;
  const q = qs("sa-q"); if (q && !q.value) q.value = String(qs("bsp-uraian")?.value || "").split(/[,(]/)[0].slice(0, 40).trim();
  q?.focus();
  qs("sa-info").textContent = "Memuat data SSH ARKAS…";
  try { await bspMuatArkas(); } catch (e) { qs("sa-info").textContent = "Data SSH ARKAS gagal dimuat: " + e.message; return; }
  _saDaftar();
}
function _saDaftar() {
  const el = qs("sa-daftar"), info = qs("sa-info"); if (!el || !BSP_ARKAS.siap || !BSP.edit) return;
  const kr = qs("sa-semua")?.checked ? "" : (BSP_REK.find((r) => r.nama === BSP.edit.dasar.rek) || {}).kode || "";
  const q = qs("sa-q")?.value || "", h = bspCariSshArkas(q, kr, 40);
  BSP._saHasil = h.daftar;
  info.innerHTML = kr ? `Di rekening <b>${_saE(kr)} ${_saE(bspNamaRekArkas(kr))}</b>: ${h.total.toLocaleString("id-ID")} barang cocok. ${h.total ? "" : "Centang <b>Semua rekening</b> untuk mencari di rekening lain."}` : `Semua rekening: ${h.total.toLocaleString("id-ID")} barang cocok${h.total > 40 ? " (40 teratas — perjelas kata kuncinya)" : ""}.`;
  el.innerHTML = h.daftar.map((x, i) => `<button class="bsp-opsi sa-opsi" onclick="_saPilih(${i})"><span class="sa-harga">${_saRp(x.atas)}<small>/ ${_saE(x.sat)}</small></span><span><b>${_saE(x.nama)}</b><small>${x.v27 ? `<em class="sa-v27">2027</em> ` : ""}${_saE(x.kr)} · ${_saE(bspNamaRekArkas(x.kr))}</small></span></button>`).join("")
    || `<div class="bsp-kosong">Tidak ada barang SSH yang cocok. Coba kata lain${kr ? " atau centang Semua rekening" : ""}. Bila memang tidak ada di SSH, jangan dikarang — catat dan tanyakan ke Dinas.</div>`;
}
function _saPilih(i) {
  const x = (BSP._saHasil || [])[i], E = BSP.edit; if (!x || !E) return;
  E.ssh = { kb: x.kb, nama: x.nama, sat: x.sat, atas: x.atas, kr: x.kr };
  const r = bspRekDariKode(x.kr), rekLama = E.dasar.rek;
  E.dasar.rek = r.rek; E.dasar.jenis = r.jenis;
  const inp = document.querySelectorAll(".bsp-detail .bsp-f input[disabled]")[1]; if (inp) inp.value = r.rek + " (" + x.kr + ")";
  if (rekLama && rekLama !== r.rek) toast(`Rekening mengikuti barang SSH (seperti ARKAS): ${x.kr} ${bspNamaRekArkas(x.kr)}`, "info");
  const ur = qs("bsp-uraian"); if (ur && !ur.value.trim()) { ur.value = x.nama.slice(0, 500); qs("bsp-uraian-n").textContent = ur.value.length + "/500"; }
  const h = qs("bsp-harga"); if (h && !_bspAngka(h.value)) h.value = Number(x.atas).toLocaleString("id-ID");
  E.kartu.forEach((k) => { if (!String(k.sat || "").trim()) k.sat = x.sat; });
  qs("sa-cari").hidden = true;
  _bspKartu(); _saGambarTerpilih(); _bspCekSSH();
}
function _saSamakanUraian() { const ur = qs("bsp-uraian"), x = BSP.edit && BSP.edit.ssh; if (!ur || !x) return; ur.value = x.nama.slice(0, 500); qs("bsp-uraian-n").textContent = ur.value.length + "/500"; }
function _saLepas() { if (!BSP.edit) return; BSP.edit.ssh = null; _saGambarTerpilih(); _bspCekSSH(); }

if (typeof bspIsiDetail === "function") {
  const _saIsiDetailAsli = bspIsiDetail;
  bspIsiDetail = function (id, sisip) {
    _saIsiDetailAsli(id, sisip);
    if (!BSP.edit) return;
    BSP.edit.ssh = sisip ? null : BSP.edit.dasar.ssh || null;
    const kotak = document.querySelector(".bsp-detail .bsp-kotak-isi");
    if (kotak && !qs("sa-panel")) kotak.insertAdjacentHTML("beforebegin", _saHtmlPanel());
    if (BSP.edit.ssh) { const inp = document.querySelectorAll(".bsp-detail .bsp-f input[disabled]")[1]; if (inp) inp.value = BSP.edit.dasar.rek + " (" + BSP.edit.ssh.kr + ")"; }
    _saGambarTerpilih(); _bspCekSSH();
    bspMuatArkas().catch(() => {});
  };
}
// pemeriksaan harga: barang SSH ARKAS yang dipilih → harga tidak boleh melebihi batas atas
if (typeof _bspCekSSH === "function") {
  const _saCekAsli = _bspCekSSH;
  _bspCekSSH = function () {
    const E = BSP.edit, el = qs("bsp-ssh"); if (!el) return;
    if (!E || !E.ssh) { _saCekAsli(); if (E && !el.className.includes("salah") && !el.className.includes("ok")) el.innerHTML += ` <a href="#" onclick="_saBukaCari();return false">Pilih barang SSH ARKAS</a>`; return; }
    const x = E.ssh, hs = [_bspAngka(qs("bsp-harga")?.value), ...(E.beda ? E.kartu.map((k) => _bspAngka(k.harga)) : [])].filter(Boolean), lebih = hs.filter((h) => h > x.atas);
    el.innerHTML = `SSH ARKAS: batas atas <b>${_saRp(x.atas)}</b> / ${_saE(x.sat)}${hs.length ? (lebih.length ? ` — ✗ melebihi batas (ARKAS akan menolak)` : " — ✓ sesuai") : ""}`;
    el.className = hs.length ? (lebih.length ? "bsp-ssh-salah" : "bsp-ssh-ok") : "bsp-ssh-info";
  };
}
if (typeof _bspValidasiSSH === "function") {
  const _saValidasiAsli = _bspValidasiSSH;
  _bspValidasiSSH = function (uraian, hargaList) {
    const x = BSP.edit && BSP.edit.ssh;
    if (!x) return _saValidasiAsli(uraian, hargaList);
    const lebih = hargaList.filter((h) => h && h > x.atas);
    return lebih.length ? `Harga ${_saRp(Math.max(...lebih))} melebihi batas atas SSH ARKAS "${x.nama}" (${_saRp(x.atas)} / ${x.sat}). Turunkan harga atau pilih barang SSH lain — jangan dikarang.` : "";
  };
}

// ── Isi Cepat: tambahkan saran dari SSH ARKAS ──
if (typeof bspTambah === "function") {
  const _saTambahAsli = bspTambah;
  bspTambah = function () { _saTambahAsli(); bspMuatArkas().catch(() => {}); };
}
if (typeof _bspSaranCepat === "function") {
  const _saSaranAsli = _bspSaranCepat;
  _bspSaranCepat = function (q) {
    _saSaranAsli(q);
    const el = qs("bsp-saran"); if (!el || !BSP_ARKAS.siap || _saNorm(q).length < 3) return;
    const h = bspCariSshArkas(q, "", 6); BSP._saCepat = h.daftar;
    if (!h.daftar.length) return;
    el.querySelector(".bsp-kosong")?.remove();
    el.insertAdjacentHTML("beforeend", `<div class="sa-cepat-judul">🏛️ Barang SSH ARKAS (${h.total.toLocaleString("id-ID")} cocok) — rekening & batas harga ikut barang</div>` + h.daftar.map((x, i) => `<button class="bsp-opsi sa-opsi" onclick="_saPakaiCepat(${i})"><span class="sa-harga">${_saRp(x.atas)}<small>/ ${_saE(x.sat)}</small></span><span><b>${_saE(x.nama)}</b><small>${x.v27 ? `<em class="sa-v27">2027</em> ` : ""}${_saE(x.kr)} · ${_saE(bspNamaRekArkas(x.kr))}</small></span></button>`).join(""));
  };
}
function _saPakaiCepat(i) {
  const x = (BSP._saCepat || [])[i]; if (!x) return;
  const r = bspRekDariKode(x.kr), t = typeof bspTebak === "function" ? bspTebak(x.nama) : null;
  BSP.draf = { kode: "", kegiatan: "", rek: r.rek, jenis: r.jenis, uraian: x.nama.slice(0, 500), satuan: x.sat, harga: x.atas, ssh: { kb: x.kb, nama: x.nama, sat: x.sat, atas: x.atas, kr: x.kr } };
  if (t && t.kode && BSP_KEG.find((k) => k.kode === t.kode)) { BSP.draf.kode = t.kode; BSP.draf.kegiatan = _bspNamaKeg(t.kode); bspIsiDetail(null); return; }
  // kegiatan belum bisa ditebak → pilih kegiatan dulu (rekening tidak perlu dipilih lagi)
  const q = qs("bsp-q"); if (q) { q.focus(); q.scrollIntoView({ block: "center", behavior: "smooth" }); }
  qs("bsp-saran").innerHTML = `<div class="sa-terpilih-cepat">✅ <b>${_saE(x.nama)}</b> (${_saRp(x.atas)} / ${_saE(x.sat)}) terpilih. Sekarang <b>pilih kegiatannya</b> di daftar bawah.</div>`;
}
if (typeof _bspPilihKeg === "function") {
  const _saPilihKegAsli = _bspPilihKeg;
  _bspPilihKeg = function (kode) {
    const lama = BSP.draf;
    if (lama && lama.ssh) { const k = BSP_KEG.find((x) => x.kode === kode); if (!k) return; BSP.draf = { ...lama, kode, kegiatan: k.uraian }; bspIsiDetail(null); return; }
    _saPilihKegAsli(kode);
  };
}

// ============================================================
//  HALAMAN DATA SSH: tab SSH ARKAS (21.647 barang) di samping SSH buatan Bendahara
// ============================================================
if (typeof BSP_SSHV !== "undefined") { BSP_SSHV.sumber = BSP_SSHV.sumber || "arkas"; BSP_SSHV.kr = BSP_SSHV.kr || ""; BSP_SSHV.q = BSP_SSHV.q || ""; }
if (typeof _bspGambarSSH === "function") {
  const _saGambarSSHAsli = _bspGambarSSH;
  _bspGambarSSH = function (sec) {
    sec = sec || qs("page-rg"); if (!sec || STATE.currentPage !== "pg-ssh") return;
    const tab = `<div class="sa-tab"><button class="${BSP_SSHV.sumber === "arkas" ? "aktif" : ""}" onclick="BSP_SSHV.sumber='arkas';_bspGambarSSH()">🏛️ SSH ARKAS 2027</button><button class="${BSP_SSHV.sumber !== "arkas" ? "aktif" : ""}" onclick="BSP_SSHV.sumber='bend';_bspGambarSSH()">📒 SSH Tambahan Bendahara (${_bspSshItems().length})</button></div>`;
    if (BSP_SSHV.sumber !== "arkas") { _saGambarSSHAsli(sec); sec.querySelector(".bsp-atas")?.insertAdjacentHTML("afterend", tab); return; }
    if (!BSP_ARKAS.siap) {
      sec.innerHTML = `<div class="bsp">${tab}<div class="card"><div class="rg-memuat">${BSP_ARKAS.gagal ? "Gagal memuat data SSH ARKAS: " + _saE(BSP_ARKAS.gagal) : "Memuat 21.647 barang SSH ARKAS…"}</div></div></div>`;
      if (!BSP_ARKAS.gagal) bspMuatArkas().then(() => _bspGambarSSH()).catch(() => _bspGambarSSH());
      return;
    }
    const jml = {}; BSP_ARKAS.barang.forEach((x) => { jml[x.kr] = (jml[x.kr] || 0) + 1; });
    const h = bspCariSshArkas(BSP_SSHV.q, BSP_SSHV.kr, 200), n27 = BSP_ARKAS.barang.filter((x) => x.v27).length;
    sec.innerHTML = `<div class="bsp sa-ssh">
      <div class="bsp-atas"><div><h2 class="bsp-judul">Data SSH (Batas Harga)</h2><div class="bsp-sub">DATA REFERENSI ASLI ARKAS · ${BSP_ARKAS.barang.length.toLocaleString("id-ID")} BARANG/JASA · ${Object.keys(jml).length} REKENING</div></div></div>
      ${tab}
      <div class="sa-hero"><span class="sa-hero-ik">🏛️</span><div><b>${BSP_ARKAS.barang.length.toLocaleString("id-ID")} barang SSH/SBU siap dipakai</b><small>${_saE(BSP_ARKAS.sumber)}. Hanya barang yang rekeningnya tersedia untuk BOSP Kesetaraan. ${n27.toLocaleString("id-ID")} di antaranya versi 2027 (awalan SSH27./SBU27.) — dahulukan untuk anggaran 2027.</small></div></div>
      <div class="sa-kartu3"><div style="--w:#7c3aed"><b>1</b><span>Pilih barang SSH dulu</span><small>Di Isi Detail Anggaran: tombol 🔍 Pilih Barang SSH</small></div><div style="--w:#0f766e"><b>2</b><span>Rekening ikut barang</span><small>Sama seperti ARKAS — tidak menebak dari nama</small></div><div style="--w:#dc2626"><b>3</b><span>Harga ≤ batas atas</span><small>Bila lebih, aplikasi menolak (ARKAS juga)</small></div></div>
      <div class="sa-saring"><input class="input" id="sa-ssh-q" placeholder="Cari nama barang, spesifikasi, satuan, atau kode barang…" value="${_saE(BSP_SSHV.q)}" oninput="BSP_SSHV.q=this.value;clearTimeout(window._saT2);window._saT2=setTimeout(()=>{_bspGambarSSH();const i=qs('sa-ssh-q');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},250)">
        <select onchange="BSP_SSHV.kr=this.value;_bspGambarSSH()"><option value="">Semua rekening</option>${Object.keys(BSP_REK_ARKAS).filter((k) => jml[k]).map((k) => `<option value="${k}" ${BSP_SSHV.kr === k ? "selected" : ""}>${k} ${_saE(BSP_REK_ARKAS[k])} (${jml[k]})</option>`).join("")}</select></div>
      <div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>Kode Barang</th><th>Nama Barang / Spesifikasi</th><th>Satuan</th><th>Batas Atas</th><th>Rekening</th></tr></thead><tbody>
        ${h.daftar.map((x) => `<tr><td><code class="sa-kode">${_saE(x.kb)}</code></td><td>${x.v27 ? `<em class="sa-v27">2027</em> ` : ""}<b>${_saE(x.nama)}</b></td><td>${_saE(x.sat)}</td><td class="sa-angka">${_saRp(x.atas)}</td><td><code class="bsp-rek-kode">${_saE(x.kr)}</code><small>${_saE(bspNamaRekArkas(x.kr))}</small></td></tr>`).join("") || `<tr><td colspan="5" class="bsp-kosong">Tidak ditemukan. Bila barangnya memang tidak ada di SSH, jangan dikarang — catat dan tanyakan ke Dinas.</td></tr>`}
      </tbody></table></div><small class="bsp-ket">Menampilkan ${h.daftar.length.toLocaleString("id-ID")} dari ${h.total.toLocaleString("id-ID")} barang yang cocok${h.total > h.daftar.length ? " — perjelas pencarian" : ""}.</small></div>`;
  };
}

// ============================================================
//  KIRIM DRAFT RKAS GABUNGAN → RANCANGAN BOSP
// ============================================================
// Rincian Draft ketiga jenjang (RK._kbSiap dari Kesiapan) → baris Kertas Kerja. Baris yang belum lengkap tidak dikirim.
function _saBarisDraft() {
  const siap = [], kurang = [];
  (RK._kbSiap || []).forEach((x) => {
    const bl = Object.entries(x.perBulan || {}).filter(([m, v]) => Number(v) && +m >= 1 && +m <= 12);
    const alasan = !x.kode ? "belum ada kode kegiatan" : !x.rek ? "belum ada rekening belanja" : !bl.length ? "bulannya belum dijadwalkan" : "";
    if (alasan) { kurang.push({ ruang: x.ruang, uraian: String(x.uraian || "").trim(), jumlah: Number(x.jumlah) || 0, alasan }); return; }
    const h = Number(x.harga) || 0;
    siap.push({ id: "d" + x.ruang + "-" + String(x.id).replace(/[^\w-]/g, ""), ruang: x.ruang, kode: x.kode, kegiatan: x.kegiatan || _bspNamaKeg(x.kode), rek: x.rek, kodeRek: x.kodeRek || "", jenis: _bspJenisRek(x.rek), uraian: String(x.uraian || "").trim(), harga: h || 1,
      bulan: Object.fromEntries(bl.map(([m, v]) => [m, { jml: h ? Math.round((Number(v) / h) * 100) / 100 : Number(v), sat: h ? x.sat || "" : "Rupiah" }])) });
  });
  return { siap, kurang };
}
async function bspKirimDraftGab() {
  if (!bspBendahara()) { toast("Hanya Bendahara BOSP yang bisa mengirim ke Rancangan BOSP", "warn"); return; }
  const th = RK.th, { siap, kurang } = _saBarisDraft();
  if (!siap.length) { toast("Belum ada rincian Draft yang lengkap untuk dikirim", "warn"); return; }
  const total = siap.reduce((a, b) => a + bspTotalBaris(b), 0), tk = kurang.reduce((a, x) => a + x.jumlah, 0), tanpaKode = siap.filter((b) => !b.kodeRek).length;
  let lama = null;
  try { const r = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", _bspKunciUmum(th)).eq("ruang_id", "*").maybeSingle(); lama = r.data && r.data.nilai && r.data.nilai.draft_gab; } catch (e) {}
  const versi = ((lama && lama.versi) || 0) + 1;
  const pesan = `Kirim ${siap.length} rincian Draft RKAS Gabungan (${_saRp(total)}) ke Rancangan BOSP ${th} sebagai VERSI ${versi}?`
    + (lama ? ` Versi ${lama.versi} (${_saRp(lama.total)}) akan diganti.` : "")
    + (kurang.length ? ` ${kurang.length} rincian (${_saRp(tk)}) BELUM lengkap dan TIDAK ikut dikirim — lengkapi dulu di Draft jenjangnya.` : "")
    + (tanpaKode ? ` ${tanpaKode} baris belum punya kode rekening (tampil "Belum Ada").` : "")
    + " Data di ARKAS tidak berubah — ini hanya ke aplikasi.";
  if (!(await konfirmasiTema(pesan, { judul: "Kirim ke Rancangan BOSP", ikon: "📤", teksYa: "Ya, Kirim Versi " + versi }))) return;
  try {
    const isi = { versi, t: Date.now(), oleh: STATE.guruNama || "", total, n: siap.length, baris: Object.fromEntries(siap.map((b) => [b.id, b])), tertinggal: kurang };
    await _bspGabungUmum(_bspKunciUmum(th), { draft_gab: null });
    const hasil = await _bspGabungUmum(_bspKunciUmum(th), { draft_gab: isi, draft_gab_riwayat: { [versi]: { t: isi.t, oleh: isi.oleh, total, n: siap.length, tertinggal: kurang.length } } });
    if (hasil && typeof hasil === "object" && hasil.draft_gab) BSP.umum = hasil; else BSP.umum = { ...(BSP.umum || {}), draft_gab: isi };
    toast(`Terkirim: Versi ${versi} kini menjadi isi Rancangan BOSP ${th} ✓`, "ok");
    if (typeof _rgLog === "function") _rgLog("bosp-kirim-draft", { tahun: th, versi, total });
    closeModal(); BSP.th = th; BSP.f = { ...(BSP.f || {}), sumber: "draft" }; bspBukaBendahara(th);
  } catch (e) { toast("Gagal mengirim: " + (e.message || e), "err"); }
}
if (typeof kbUjiKK === "function") {
  const _saUjiAsli = kbUjiKK;
  kbUjiKK = function () {
    _saUjiAsli();
    const p = document.querySelector(".kbu > p.bsp-ket"); if (!p) return;
    const { siap, kurang } = _saBarisDraft(), d = BSP.umum && BSP.umum.draft_gab, tot = siap.reduce((a, b) => a + bspTotalBaris(b), 0);
    p.insertAdjacentHTML("afterend", `<div class="sa-kirim"><span class="sa-ik">📤</span><div><b>${d ? `Versi ${d.versi} sudah dikirim ${new Date(d.t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} (${_saRp(d.total)})` : "Belum pernah dikirim ke Rancangan BOSP"}</b>
      <small>${siap.length} rincian lengkap siap dikirim (${_saRp(tot)})${kurang.length ? ` · <b class="sa-merah">${kurang.length} belum lengkap tidak ikut</b> (tanpa kode kegiatan, rekening, atau bulan)` : ""}. Honor Pengelola & Kegiatan Bersama tetap ditambahkan otomatis di Rancangan BOSP.</small></div>
      ${bspBendahara() ? `<button class="btn sa-btn-ungu" onclick="bspKirimDraftGab()">📤 ${d ? "Kirim Ulang (Versi " + (d.versi + 1) + ")" : "Kirim ke Rancangan BOSP"}</button>` : `<small>Hanya Bendahara BOSP yang bisa mengirim.</small>`}</div>`);
  };
}
// Rancangan BOSP memakai Draft Gabungan yang dikirim (bisa dialihkan ke Kertas Kerja per ruang)
const _saDraftGab = () => { const d = (BSP.umum || {}).draft_gab; return d && d.baris && Object.keys(d.baris).length ? d : null; };
if (typeof _bspBarisGab === "function") {
  const _saBarisGabAsli = _bspBarisGab;
  _bspBarisGab = function () {
    const d = _saDraftGab(); if (!d || (BSP.f && BSP.f.sumber === "ruang")) return _saBarisGabAsli();
    return Object.entries(d.baris).map(([id, b]) => ({ ...b, id, oleh: d.oleh, kodeRek: ((BSP.umum.rek || {})[b.ruang + ":" + id]) || b.kodeRek || (BSP_REK.find((x) => x.nama === b.rek) || {}).kode || "" }))
      .concat(_bspBarisPengelolaGab(), typeof kbBarisGab === "function" ? kbBarisGab() : []);
  };
}
if (typeof _bspGambarGab === "function") {
  const _saGambarGabAsli = _bspGambarGab;
  _bspGambarGab = function () {
    _saGambarGabAsli();
    if (STATE.currentPage !== "pg-bosp" || BSP.mode === "review") return;
    const atas = document.querySelector("#page-rg .bsp-atas"); if (!atas) return;
    const d = _saDraftGab(), pakai = d && !(BSP.f && BSP.f.sumber === "ruang");
    const tk = d && (d.tertinggal || []), tkRp = tk ? tk.reduce((a, x) => a + (x.jumlah || 0), 0) : 0;
    atas.insertAdjacentHTML("afterend", d ? `<div class="sa-sumber ${pakai ? "draft" : ""}"><span class="sa-ik">${pakai ? "📥" : "🏫"}</span>
        <div><b>${pakai ? `Isi Kertas Kerja ini: Draft RKAS Gabungan versi ${d.versi}` : "Isi Kertas Kerja ini: Kertas Kerja per Ruang"}</b>
        <small>Draft versi ${d.versi} dikirim ${new Date(d.t).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} oleh ${_saE(d.oleh || "Bendahara")} · ${d.n || Object.keys(d.baris).length} rincian · ${_saRp(d.total)} (+ Honor Pengelola & Kegiatan Bersama)</small>
        ${tk && tk.length ? `<details class="sa-tertinggal"><summary>⚠️ ${tk.length} rincian (${_saRp(tkRp)}) belum ikut — belum lengkap di Draft</summary><ul>${tk.map((x) => `<li><span>${_saE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(x.ruang) : x.ruang)} · ${_saE(x.uraian)} <em>${_saE(x.alasan)}</em></span><b>${_saRp(x.jumlah)}</b></li>`).join("")}</ul></details>` : ""}</div>
        <div class="sa-sumber-tombol"><button class="btn btn-sm ${pakai ? "sa-btn-ungu" : "btn-outline"}" onclick="BSP.f.sumber='draft';_bspGambarGab()">📥 Draft Gabungan</button><button class="btn btn-sm ${!pakai ? "sa-btn-biru" : "btn-outline"}" onclick="BSP.f.sumber='ruang';_bspGambarGab()">🏫 Per Ruang</button></div></div>`
      : bspBendahara() ? `<div class="sa-sumber"><span class="sa-ik">💡</span><div><b>Draft RKAS Gabungan bisa langsung dikirim ke sini</b><small>Tidak perlu menunggu tiap jenjang mengajukan Kertas Kerja: buka Draft RKAS Gabungan → Kesiapan ke Kertas Kerja → 🧪 Uji Coba → 📤 Kirim ke Rancangan BOSP.</small></div>${typeof rkBukaGabungan === "function" ? `<div class="sa-sumber-tombol"><button class="btn btn-sm sa-btn-ungu" onclick="rkBukaGabungan(${BSP.th})">📂 Buka Draft Gabungan</button></div>` : ""}</div>` : "");
  };
}

// ============================================================
//  DRAFT RKAS = ARKAS → SINKRON KE RANCANGAN BOSP
//  Tiap rincian Draft sudah menyimpan ark:{k: kode kegiatan ARKAS, u: barang SSH/SBU ARKAS}. Dari situ:
//  kode kegiatan pasti (bukan tebakan kamus), rekening belanja ikut barang SSH-nya (seperti di ARKAS).
//  Rancangan BOSP menampilkan status sinkron dan tombol Sinkronkan (Bendahara) → draft_gab versi baru.
// ============================================================
const _saNrm = (s) => String(s || "").toLowerCase().replace(/\b(ssh27|sbu27)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
let _saIdx = null;
function _saIndeks() {
  const B = (typeof BSP_ARKAS !== "undefined" && BSP_ARKAS.barang) || [];
  if (_saIdx && _saIdx.n === B.length) return _saIdx.d;
  const d = B.map((b) => { const s = _saNrm(b.nama); return { b, s, t: new Set(s.split(" ")) }; });
  _saIdx = { n: B.length, d }; return d;
}
// barang SSH ARKAS yang namanya tercatat di Draft (nama di Draft kadang dipendekkan / diberi keterangan dalam kurung)
function _saBarangDariArk(u) {
  if (!u || typeof BSP_ARKAS === "undefined" || !BSP_ARKAS.siap) return null;
  const v27 = /^\s*(ssh27|sbu27)/i.test(u), D = _saIndeks();
  const pilih = (c) => c.sort((a, b) => (v27 ? b.b.v27 - a.b.v27 : 0) || a.s.length - b.s.length)[0].b;
  for (const q of [_saNrm(u), _saNrm(String(u).replace(/\([^)]*\)/g, " "))]) {
    if (!q) continue;
    const tk = q.split(" ");
    let c = D.filter((x) => x.s.startsWith(q)); if (c.length) return pilih(c);
    c = D.filter((x) => tk.every((w) => x.t.has(w))); if (c.length) return pilih(c);
  }
  return null;
}
// kode kegiatan + rekening resmi satu rincian Draft dari catatan ARKAS-nya (null bila belum dicatat)
function saRekDariArk(x) {
  const a = x && x.ark; if (!a || !a.k) return null;
  const u = String(a.u || ""), b = _saBarangDariArk(u), nmRek = (k) => (typeof bspNamaRekArkas === "function" && bspNamaRekArkas(k)) || "";
  let rek = "", kodeRek = "";
  if (b) { kodeRek = b.kr; rek = nmRek(b.kr); }
  else if (/^honor (guru|tutor)/i.test(u)) rek = "Belanja Jasa Tenaga Pendidikan (Honorarium Guru/Tutor)";
  else if (/^05\.02\.0[35]$/.test(a.k) && /buku/i.test(u)) { kodeRek = "5.2.05.01.01.0001"; rek = nmRek(kodeRek) || "Belanja Modal Buku Umum"; }
  if (rek && !kodeRek) kodeRek = ((typeof BSP_REK !== "undefined" && BSP_REK.find((r) => r.nama === rek)) || {}).kode || "";
  return { kode: a.k, kegiatan: _bspNamaKeg(a.k), rek, kodeRek, jenis: rek ? _bspJenisRek(rek) : "", ssh: b ? b.nama : u, dariArkas: true };
}
// Kesiapan, kategori Juknis, dan kiriman ke Rancangan BOSP memakai catatan ARKAS lebih dulu, baru tebakan kamus
if (typeof kbTebakDraft === "function") {
  const _saTebakAsli = kbTebakDraft;
  kbTebakDraft = function (x) {
    const a = saRekDariArk(x); if (!a) return _saTebakAsli.apply(this, arguments);
    if (!a.rek) { const g = _saTebakAsli.apply(this, arguments); if (g && g.rek) { a.rek = g.rek; a.jenis = g.jenis || _bspJenisRek(g.rek); a.kodeRek = (BSP_REK.find((r) => r.nama === g.rek) || {}).kode || ""; } }
    return a;
  };
}
// rincian Draft ketiga jenjang yang siap dikirim, dihitung langsung dari Draft (tidak perlu membuka Kesiapan dulu)
function _saSiapDraft() {
  if (!RK.gab) return RK._kbSiap || [];
  return ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis && x.jumlah).map((x) => {
    const t = kbTebakDraft(x), rr = t && t.rek ? BSP_REK.find((z) => z.nama === t.rek) : null;
    return { ...x, kode: t ? t.kode : "", kegiatan: t ? t.kegiatan : "", rek: t ? t.rek : "", kodeRek: (t && t.kodeRek) || (rr && rr.kode) || "", ssh: t && t.ssh };
  });
}
if (typeof _saBarisDraft === "function") {
  const _saBarisDraftAsli = _saBarisDraft;
  _saBarisDraft = function () {
    if (!RK.gab) return _saBarisDraftAsli();
    const simpan = RK._kbSiap; RK._kbSiap = _saSiapDraft();
    try {
      const h = _saBarisDraftAsli(), ssh = Object.fromEntries(RK._kbSiap.map((x) => ["d" + x.ruang + "-" + String(x.id).replace(/[^\w-]/g, ""), x.ssh]));
      h.siap.forEach((b) => { if (ssh[b.id]) b.ssh = { nama: ssh[b.id] }; });
      return h;
    } finally { RK._kbSiap = simpan; }
  };
}
// jejak Draft (jumlah per bulan per rincian) → untuk tahu apakah Rancangan BOSP masih sama dengan Draft terbaru
function _saJejakDraft(gab) {
  const simpan = RK.gab; RK.gab = gab;
  try {
    const out = {};
    ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis && x.jumlah).forEach((x) => {
      out["d" + x.ruang + "-" + String(x.id).replace(/[^\w-]/g, "")] = Object.entries(x.perBulan || {}).filter(([, v]) => Number(v)).map(([m, v]) => m + ":" + Math.round(v)).sort().join(",");
    });
    return out;
  } finally { RK.gab = simpan; }
}
const _saJejakGab = (d) => Object.fromEntries(Object.entries((d && d.baris) || {}).map(([id, b]) => [id, BSP_12.filter((m) => bspTotalBulan(b, m)).map((m) => m + ":" + Math.round(bspTotalBulan(b, m))).sort().join(",")]));
async function _saMuatDraftJenjang(th) {
  const r = await supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", "bosp:rkas:" + th);
  if (r.error) throw r.error;
  return Object.fromEntries(["A", "Pa", "Pi"].map((x) => [x, (r.data || []).find((d) => d.ruang_id === x)?.nilai || {}]));
}
// bandingkan Rancangan BOSP (draft_gab) dengan Draft RKAS terbaru → {sama, baru, hilang, ubah, totalDraft}
async function saCekSinkron(th) {
  const gab = await _saMuatDraftJenjang(th), a = _saJejakDraft(gab), b = _saJejakGab(_saDraftGab());
  const baru = Object.keys(a).filter((k) => !(k in b)), hilang = Object.keys(b).filter((k) => !(k in a)), ubah = Object.keys(a).filter((k) => k in b && a[k] !== b[k]);
  const simpan = RK.gab; RK.gab = gab; let totalDraft = 0;
  try { totalDraft = ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis).reduce((s, x) => s + (Number(x.jumlah) || 0), 0); } finally { RK.gab = simpan; }
  return { sama: !baru.length && !hilang.length && !ubah.length && !!_saDraftGab(), baru: baru.length, hilang: hilang.length, ubah: ubah.length, totalDraft, gab };
}
// tombol di Rancangan BOSP: muat Draft ketiga jenjang lalu kirim sebagai versi baru (konfirmasi tetap muncul)
async function saSinkronDraft() {
  if (!bspBendahara()) { toast("Hanya Bendahara BOSP yang bisa menyinkronkan", "warn"); return; }
  const tombol = document.querySelector(".sa-sinkron button"); if (tombol) { tombol.disabled = true; tombol.textContent = "Menyiapkan…"; }
  try {
    RK.th = BSP.th; RK.gab = await _saMuatDraftJenjang(BSP.th); RK._kbSiap = null;
    await Promise.all([typeof bspMuatArkas === "function" ? bspMuatArkas().catch(() => {}) : null, typeof bspMuatRekening === "function" ? bspMuatRekening().catch(() => {}) : null]);
    await bspKirimDraftGab();
  } catch (e) { toast("Gagal menyinkronkan: " + (e.message || e), "err"); }
  finally { const t = document.querySelector(".sa-sinkron button"); if (t) { t.disabled = false; t.textContent = "🔄 Sinkronkan dari Draft RKAS"; } }
}
// kartu ruang di Rancangan BOSP ikut Draft yang dikirim (bukan Kertas Kerja usulan lama)
function saBarisRuangDraft(r) {
  const d = _saDraftGab(); if (!d || (BSP.f && BSP.f.sumber === "ruang")) return null;
  return Object.entries(d.baris).filter(([, b]) => b.ruang === r).map(([id, b]) => ({ ...b, id }))
    .concat(_bspPengelola().length ? _bspBarisPengelolaRuang(r) : [], typeof kbBarisRuang === "function" ? kbBarisRuang(r) : []);
}
if (typeof _bspGambarGab === "function") {
  const _saGambarGab2 = _bspGambarGab;
  _bspGambarGab = function () {
    _saGambarGab2();
    if (STATE.currentPage !== "pg-bosp" || BSP.mode === "review") return;
    const tempat = document.querySelector("#page-rg .sa-sumber") || document.querySelector("#page-rg .bsp-atas"); if (!tempat) return;
    const th = BSP.th, d = _saDraftGab(), bend = bspBendahara();
    tempat.insertAdjacentHTML("afterend", `<div class="sa-sinkron memuat"><span class="sa-ik">⏳</span><div><b>Memeriksa kesamaan dengan Draft RKAS…</b></div></div>`);
    saCekSinkron(th).then((c) => {
      const el = document.querySelector("#page-rg .sa-sinkron"); if (!el || BSP.th !== th) return;
      const isiPg = typeof bspTotalPengelola === "function" ? bspTotalPengelola() : 0, isiKb = (typeof kbBarisGab === "function" ? kbBarisGab() : []).reduce((a, b) => a + bspTotalBaris(b), 0);
      const total = c.totalDraft + isiPg + isiKb, pagu = Number(((BSP.umum || {}).pagu || {}).total) || 0;
      const rinci = [c.baru && `${c.baru} rincian baru`, c.ubah && `${c.ubah} berubah nominal/bulan`, c.hilang && `${c.hilang} sudah dihapus di Draft`].filter(Boolean).join(" · ");
      el.className = "sa-sinkron " + (c.sama ? "sama" : "beda");
      el.innerHTML = `<span class="sa-ik">${c.sama ? "✅" : "🔄"}</span><div><b>${c.sama ? `Rancangan BOSP sudah sama dengan Draft RKAS (= ARKAS)` : d ? `Draft RKAS sudah berubah sejak versi ${d.versi} dikirim` : "Rancangan BOSP belum memakai Draft RKAS"}</b>
        <small>Draft 3 jenjang ${_saRp(c.totalDraft)} + Honor Pengelola ${_saRp(isiPg)} + Kegiatan Bersama ${_saRp(isiKb)} = <b>${_saRp(total)}</b>${pagu ? ` dari pagu ${_saRp(pagu)}${total === pagu ? " ✓" : ` (selisih ${_saRp(pagu - total)})`}` : ""}${rinci ? ` · ${rinci}` : ""}</small></div>
        ${bend ? `<div class="sa-sumber-tombol"><button class="btn btn-sm ${c.sama ? "btn-outline" : "sa-btn-ungu"}" onclick="saSinkronDraft()">🔄 Sinkronkan dari Draft RKAS</button></div>` : c.sama ? "" : `<small>Minta Bendahara BOSP menyinkronkan.</small>`}`;
    }).catch((e) => { const el = document.querySelector("#page-rg .sa-sinkron"); if (el) el.remove(); console.warn("cek sinkron", e); });
  };
}
