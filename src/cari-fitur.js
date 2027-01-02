// ============================================================
//  🔍 PENCARIAN — satu kotak untuk menu, fitur, siswa, guru, dan alumni (Ctrl+K, "/", atau kotak Cari di bilah atas).
//  Menggantikan Cari Fitur, Cari Cepat, dan Pencarian Cepat (Pengelola). Fitur ditampilkan beserta LETAKNYA; orang
//  beserta rincian singkat dan tombol membuka datanya. Semua mengikuti hak akses akun yang sedang masuk:
//  • siswa & guru ruang ini: Admin, Kepala Sekolah/TU, atau yang diberi akses Data Siswa / Data Guru
//  • semua jenjang + alumni: Admin dan anggota ruang Pengelola (bukan Mode Lihat)
// ============================================================
const _cfAdmin = () => typeof isAdmin === "function" && isAdmin();
const _cfAdminUtama = () => _cfAdmin() && !(typeof isAdminKedua === "function" && isAdminKedua());
const _cfAturUjian = () => typeof _juBolehAtur === "function" && _juBolehAtur();
const _cfTunggu = (cek, ms = 8000) => new Promise((r) => { const t0 = Date.now(); const iv = setInterval(() => { let ok = false; try { ok = cek(); } catch (e) {} if (ok || Date.now() - t0 > ms) { clearInterval(iv); r(ok); } }, 150); });
const _cfEditorUjian = async () => { await _cfTunggu(() => JU.daftar && JU.daftar.length && qs("ju-wadah")); const j = _juJadwalAktif(); if (j && _cfAturUjian()) juBukaEditor(j.id); return j; };

// ── kata kunci untuk setiap menu utama ──
const CF_KATA_MENU = {
  "portal-santri": "portal santri siswa akun pin", "rangkuman-santri": "rangkuman santri siswa", "survei-wali": "portal wali santri siswa orang tua survei",
  dashboard: "beranda dasbor halaman utama ringkasan", "absensi-guru": "absen masuk pulang kehadiran guru tutor presensi selfie lokasi", monitor: "pantau kelas berjalan monitoring hari ini",
  "rekap-siswa": "rekap kehadiran santri siswa persen alpha izin sakit", "riwayat-absen": "riwayat absen alpha klarifikasi terlambat tukar jam izin", "jurnal-guru": "jurnal mengajar materi kelas absensi santri",
  jadwal: "jadwal pelajaran roster jam mengajar mapel kelas", kurikulum: "kurikulum capaian pembelajaran cp", silabus: "silabus atp alur tujuan pembelajaran peta mengajar dokumen cp-atp cetak word excel impor realisasi laporan tertinggal materi pindahan", "modul-ajar": "modul ajar rpp unduh perangkat ajar",
  kaldik: "kalender akademik agenda libur ujian kegiatan tanggal", ujian: "ujian online bank soal latihan token cbt", "jadwal-ujian": "jadwal ujian pengawas uas uts sumatif pas pat tahfizh",
  "kop-soal": "kop soal kepala soal word cetak naskah", "input-nilai": "input nilai rapor harian uh tugas tempel nilai", "rapor-umum": "rapor umum cetak raport nilai mapel umum",
  "rapor-diniyyah": "rapor diniyyah raport diniyah pesantren", rapor: "rapor wali kelas catatan wali sikap ekskul kenaikan", "bop-laporan": "laporan bop bosp spj", "bop-data": "data bop bosp anggaran",
  kas: "kas bendahara uang masuk keluar transaksi saldo bku", insentif: "insentif honor gaji slip gaji tutor", "insentif-musyrif": "insentif musyrif honor musyrif asrama", "laporan-kinerja": "insentif gabungan guru musyrif laporan kinerja tutor capaian slip",
  kepsek: "perizinan izin sakit persetujuan kepala sekolah penyelenggara tukar jam antrian", "data-guru": "data guru tutor ptk pegawai jabatan biodata", "data-siswa": "data siswa santri peserta didik biodata nisn nik mutasi",
  "riwayat-terhapus": "riwayat terhapus sampah pulihkan hapus restore", pengaturan: "pengaturan sekolah kop logo nama lembaga tahun ajaran", "bel-sekolah": "bel sekolah jam bel suara", kuliah: "kuliah kampus s1 s2 tugas kuliah",
};
// ── fitur di dalam halaman (letaknya ditulis lengkap) ──
const CF_FITUR = [
  { j: "Game Al-Umm", i: "🎮", l: "Murojaah Guru › Game Al-Umm", k: "game permainan main voli pinalti lentera negeri bilangan kartu surat", m: "murojaah-guru", s: () => true, a: () => bukaMurojaahGuru("game") },
  { j: "Cap Stempel di PDF", i: "🔵", l: "Jadwal Ujian › ✏️ Susun › ✍️ Tanda Tangan › Cap Stempel", k: "stempel cap logo stempel basah tanda tangan pdf", m: "jadwal-ujian", s: _cfAturUjian, a: () => juTandaTangan() },
  { j: "Tanda Tangan Penyelenggara", i: "✍️", l: "Jadwal Ujian › ✏️ Susun › ✍️ Tanda Tangan", k: "tanda tangan ttd paraf signature kepala sekolah penyelenggara", m: "jadwal-ujian", s: _cfAturUjian, a: () => juTandaTangan() },
  { j: "Pindah / Tukar Jadwal Ujian", i: "↔️", l: "Jadwal Ujian › ✏️ Susun › tekan lama mapel / ↔️ Pindah/Tukar", k: "tukar jam pindah jadwal geser seret drag ujian sesi", m: "jadwal-ujian", s: _cfAturUjian, a: async () => { await _cfEditorUjian(); toast("Tekan lama mapel lalu geser, atau ketuk ↔️ Pindah/Tukar di selnya", "info"); } },
  { j: "Mapel yang Diujikan", i: "📚", l: "Jadwal Ujian › ✏️ Susun › ⚙️ Pengaturan Ujian › Mapel yang Diujikan", k: "mapel tidak diujikan centang mapel ujian tahfizh muhadhoroh pengaturan ujian", m: "jadwal-ujian", s: _cfAturUjian, a: async () => { await _cfEditorUjian(); JU.aturBuka = true; _juGambarEditor(); document.querySelector(".ju-atur")?.scrollIntoView({ behavior: "smooth" }); } },
  { j: "Hari, Sesi & Jam Ujian", i: "🕒", l: "Jadwal Ujian › ✏️ Susun › ⚙️ Pengaturan Ujian", k: "hari ujian sesi jam ujian jumat sabtu kelas peserta jenis ujian", m: "jadwal-ujian", s: _cfAturUjian, a: async () => { await _cfEditorUjian(); JU.aturBuka = true; _juGambarEditor(); } },
  { j: "Cek Sebelum Dibagikan (soal belum terkumpul)", i: "🔎", l: "Jadwal Ujian › ✏️ Susun › panel Cek Sebelum Dibagikan", k: "soal terkumpul belum terkumpul cek jadwal pengumpulan soal belum masuk jadwal", m: "jadwal-ujian", s: _cfAturUjian, a: async () => { await _cfEditorUjian(); document.querySelector(".juc-panel")?.scrollIntoView({ behavior: "smooth" }); } },
  { j: "Pengumpulan Soal Ujian", i: "📥", l: "Jadwal Ujian › 📥 Pengumpulan soal", k: "kumpulkan soal kirim soal word pdf fisik rekap soal batas pengumpulan", m: "jadwal-ujian", a: async () => { await _cfTunggu(() => JU.daftar && JU.daftar.length); const j = _juJadwalAktif(); if (j && typeof juPengumpulanSoal === "function") juPengumpulanSoal(j.id); } },
  { j: "Susun Merata / Susun dari Jadwal", i: "🧠", l: "Jadwal Ujian › ✏️ Susun › 🧠 Susun Merata / 🪄 Susun dari Jadwal", k: "susun otomatis jadwal ujian merata acak otomatis", m: "jadwal-ujian", s: _cfAturUjian, a: () => _cfEditorUjian() },
  { j: "Pengawas Otomatis", i: "⚡", l: "Jadwal Ujian › ✏️ Susun › ⚡ Pengawas Otomatis", k: "pengawas otomatis bagi pengawas beban mengawas", m: "jadwal-ujian", s: _cfAturUjian, a: () => _cfEditorUjian() },
  { j: "Absen Mengawas Ujian", i: "✋", l: "Jadwal Ujian › Saya Mengawas › ✋ Absen Mengawas", k: "absen mengawas hadir pengawas ujian gabungan", m: "jadwal-ujian" },
  { j: "Layar Penuh Jadwal Ujian", i: "⛶", l: "Jadwal Ujian › ⛶ Layar Penuh", k: "layar penuh fullscreen landscape zoom jadwal ujian", m: "jadwal-ujian", a: async () => { await _cfTunggu(() => JU.daftar && JU.daftar.length); juLayarPenuh(); } },
  { j: "Cetak / PDF & Bagikan WA Jadwal Ujian", i: "🖨️", l: "Jadwal Ujian › 🖨️ PDF / 💬 WA", k: "cetak pdf print bagikan wa whatsapp jadwal pengawas", m: "jadwal-ujian" },
  { j: "Ujian Online & Token", i: "💻", l: "Ujian › Ujian Online", k: "ujian online token sesi lab komputer cbt latihan", m: "ujian" },
  { j: "Bank Soal", i: "🗃️", l: "Ujian › Bank Soal", k: "bank soal buat soal pilihan ganda uraian essay", m: "ujian" },
  { j: "Koreksi Uraian", i: "📝", l: "Ujian › hasil sesi › nilai uraian", k: "koreksi uraian essay nilai manual saran nilai", m: "ujian" },
  { j: "Tempel Nilai dari Excel/WA", i: "📋", l: "Input Nilai › Tempel Nilai", k: "tempel nilai paste nilai excel cocokkan nama", m: "input-nilai" },
  { j: "Izin / Sakit Tutor", i: "🤒", l: "Absensi Guru › Izin/Sakit", k: "izin sakit cuti tidak masuk tugas kelas pengganti", m: "absensi-guru" },
  { j: "Tukar Jam Mengajar", i: "🔁", l: "Jadwal Pelajaran › Tukar/Pindah Jam", k: "tukar jam pindah jam mengajar ganti jadwal", m: "jadwal" },
  { j: "Guru Pengganti", i: "🙋", l: "Jadwal Pelajaran › Kelola › Guru Pengganti", k: "guru pengganti badal inval menggantikan guru izin sakit kosong berhalangan", m: "jadwal", s: () => _gpBoleh(), a: () => gpBuka() },
  { j: "Cetak Jadwal Pelajaran", i: "🖨️", l: "Jadwal Pelajaran › Cetak", k: "cetak jadwal pdf print jadwal kelas guru satu sekolah roster", m: "jadwal", a: () => cjBuka() },
  { j: "Unduh PDF Jadwal Semester", i: "📄", l: "Susun Jadwal › Satu layar › PDF", k: "unduh download pdf jadwal rincian per guru semua kelas semester draf susun", m: "jadwal", s: () => _jsuBoleh(), a: async () => { await jsuBuka(); if (JSU.d) { JSU.tab = "susun"; jsuGambar(); sylBuka(); syuBuka(); } } },
  { j: "Klarifikasi Alpha", i: "❗", l: "Riwayat Absen › Klarifikasi", k: "alpha klarifikasi alasan tidak absen", m: "riwayat-absen" },
  { j: "Slip Gaji", i: "🧾", l: "Insentif › Slip Gaji", k: "slip gaji honor cetak slip insentif bulan", m: "insentif" },
  { j: "Simulasi Insentif Semester", i: "🧮", l: "Insentif Guru › Kelola › Simulasi semester", k: "simulasi insentif naik kenaikan tarif guru dalam luar usulan laporan yayasan perkiraan honor semester januari", m: "insentif", s: () => isAdmin(), a: () => sigBuka() },
  { j: "Kenaikan Kelas & Catatan Wali", i: "🎓", l: "Rapor Wali Kelas", k: "naik kelas kenaikan catatan wali kelas sikap", m: "rapor" },
  { j: "Nilai Tambahan Rapor (Keterampilan, Pemberdayaan, Mulok)", i: "✍️", l: "Rapor Wali Kelas › ✍️ Nilai Tambahan Rapor", k: "nilai tambahan keterampilan pemberdayaan mulok muatan lokal mapel tidak diujikan cp capaian wali kelas isi nilai manual ambil nilai mapel lain", m: "rapor", a: async () => { await _cfTunggu(() => typeof RAPOR_WK_CACHE !== "undefined" && RAPOR_WK_CACHE); bukaNilaiTambahan("rw"); } },
  { j: "Kalender Akademik & Libur", i: "📅", l: "Kalender Akademik", k: "libur agenda tanggal merah ujian kegiatan desain kalender", m: "kaldik" },
  // akun & keamanan
  { j: "Profil Saya & Dokumen Pribadi", i: "👤", l: "Klik nama Anda (kanan atas) › Profil", k: "profil biodata data diri pendidikan ktp kk ijazah sertifikat sk foto", a: () => bukaMenuAkun() },
  { j: "Masuk dengan Sidik Jari", i: "👆", l: "Halaman masuk › ikon sidik jari (khusus HP)", k: "sidik jari fingerprint login biometrik", a: () => (typeof kaDaftarSidik === "function" ? kaDaftarSidik() : bukaMenuAkun()) },
  { j: "Tema, Warna & Mode Gelap", i: "✨", l: "Bilah atas › ✨", k: "tema warna mode gelap dark terang tampilan", a: () => bukaPilihPalet() },
  { j: "Ganti Bahasa", i: "🌐", l: "Bilah atas › pilihan bahasa", k: "bahasa inggris arab english language", a: () => qs("lang-switch")?.focus() },
  // pengaturan ruang (admin utama)
  { j: "Absensi Wajib per Jenjang", i: "🕌", l: "Pengaturan Ruang › 🧩 Fitur Per Ruang › Absensi Wajib Tutor", k: "absensi wajib sakelar alpha otomatis on off jenjang", s: _cfAdminUtama, a: () => rgBukaPengaturan("fitur") },
  { j: "Akses Admin Kedua", i: "🔐", l: "Pengaturan › Akses Admin Kedua", k: "admin kedua akses izin menu hak akses pendamping", s: _cfAdminUtama, m: "pengaturan" },
  { j: "Akun Guru & Reset Kata Sandi", i: "🔑", l: "Pengaturan Ruang › 🔐 Akun Guru", k: "akun guru reset sandi kata sandi email login buat akun", s: _cfAdminUtama, a: () => rgBukaPengaturan("akun") },
  { j: "Catatan Aktivitas", i: "📜", l: "Pengaturan Ruang › 📜 Catatan Aktivitas", k: "log aktivitas riwayat perubahan siapa mengubah", s: _cfAdminUtama, a: () => rgBukaPengaturan("log") },
  { j: "Guru per Ruang", i: "👥", l: "Pengaturan Ruang › 👥 Guru Per Ruang", k: "guru per ruang pindah ruang anggota ruang", s: _cfAdminUtama, a: () => rgBukaPengaturan("anggota") },
  // keuangan BOSP (jenjang)
  { j: "Kertas Kerja BOSP", i: "📒", l: "Menu kiri › Kertas Kerja BOSP", k: "kertas kerja bosp arkas usulan pagu tahap", s: () => typeof bspBolehSusun === "function" && bspBolehSusun(), a: () => bspBukaKK() },
  { j: "Draft RKAS & Realisasi", i: "🗂️", l: "Menu kiri › Draft RKAS", k: "draft rkas realisasi nota belanja bosp bulan kegiatan", s: () => typeof _rkBoleh === "function" && _rkBoleh(), a: () => rkBuka() },
  // Pengelola
  { j: "Buku Induk Siswa", i: "📘", l: "Ruang Pengelola › Data Induk › Buku Induk Siswa", k: "buku induk lembar induk no induk nis kelengkapan data", pg: "pg-induk" },
  { j: "Buku Klaper", i: "🔤", l: "Ruang Pengelola › Data Induk › Buku Klaper", k: "buku klaper abjad indeks siswa", pg: "pg-klaper" },
  { j: "Alumni", i: "🎖️", l: "Ruang Pengelola › Data Induk › Alumni", k: "alumni lulusan paket c tracer pendataan dinas", pg: "pg-alumni" },
  { j: "Arsip e-Ijazah", i: "📄", l: "Ruang Pengelola › Data Induk › Alumni › Arsip e-Ijazah", k: "ijazah e-ijazah eijazah pdf ijazah folder drive", pg: "pg-alumni" },
  { j: "SOP Induk & Capaian", i: "📋", l: "Ruang Pengelola › Mutu Lembaga › SOP Induk", k: "sop tupoksi tugas pokok ceklis capaian penanggung jawab pj", pg: "pg-sop" },
  { j: "Struktur Organisasi PKBM", i: "🏛️", l: "Ruang Pengelola › Tata Kelola › Struktur Organisasi", k: "struktur organisasi bagan pengurus kepala pkbm bendahara sekretaris yayasan cetak print pdf gambar ekspor", pg: "pg-struktur" },
  { j: "Surat Pembukaan Rekening Bank (Sekolah Swasta)", i: "🏦", l: "Ruang Pengelola › Tata Kelola › Surat Menyurat", k: "rekening bank kalsel barabai buka rekening tabungan organisasi sekolah swasta surat permohonan kop syarat", pg: "pg-surat" },
  { j: "Surat Perubahan Spesimen (Ganti Kepala / Bendahara)", i: "✍️", l: "Ruang Pengelola › Tata Kelola › Surat Menyurat", k: "spesimen specimen tanda tangan rekening bank kalsel ganti kepala pkbm bendahara pergantian surat permohonan syarat", pg: "pg-surat" },
  { j: "Izin Operasional PKBM (Lembaga Berizin)", i: "📜", l: "Ruang Pengelola › Tata Kelola › Surat Menyurat", k: "izin operasional dinas pendidikan berizin legalitas masa berlaku 421.9 dokumen lembaga", pg: "pg-surat" },
  { j: "SK Pengelola PKBM (Arsip SK)", i: "📑", l: "Ruang Pengelola › Tata Kelola › Surat Menyurat", k: "sk pengelola surat keputusan ketua yayasan kepala sekretaris bendahara nomor sk riwayat arsip", pg: "pg-surat" },
  { j: "Arsip Surat (Surat Masuk & Surat Keluar)", i: "🗂️", l: "Ruang Pengelola › Tata Kelola › Arsip Surat", k: "arsip surat keluar masuk agenda buku agenda nomor surat baku otomatis pindaian scan disposisi cari berkas cetak ulang administrasi sekretaris", pg: "pg-arsip-surat" },
  { j: "Surat Penerimaan Siswa Pindahan", i: "🎒", l: "Ruang Pengelola › Tata Kelola › Arsip Surat › Buat Surat", k: "surat pindahan siswa pindah mutasi masuk bersedia menerima keterangan dapodik nuptk kop sekolah asal", pg: "pg-arsip-surat" },
  { j: "Mutasi Siswa (Pindahan Masuk & Siswa Keluar)", i: "🔁", l: "Ruang Pengelola › Data › Mutasi Siswa", k: "mutasi siswa pindahan masuk keluar pindah sekolah surat keterangan pindah berkas dapodik nonaktif buku induk tarik data sekolah asal tujuan", pg: "pg-mutasi" },
  { j: "Surat Pindah Sekolah (Siswa Keluar)", i: "📄", l: "Ruang Pengelola › Tata Kelola › Arsip Surat › Buat Surat", k: "surat pindah sekolah keterangan pindah siswa keluar orang tua wali pekerjaan tembusan mudir ttd stempel sebelum mutasi dapodik", pg: "pg-arsip-surat" },
  { j: "Surat Peringatan Siswa (SP I, II, III) & Surat Keluar Jenjang", i: "⚠️", l: "Ruang jenjang › Arsip Surat › Buat Surat", k: "sp sp1 sp2 sp3 surat peringatan teguran siswa nomor surat jenjang putra putri paket a mudir tanfidz", a: () => asrBuka() },
  { j: "SOP & Tugas Saya", i: "✅", l: "Menu kiri › SOP & Tugas", k: "sop tugas saya ceklis harian pekanan baca pahami pengingat", s: () => STATE.ruang !== "Pg", a: () => sopBuka("saya") },
  { j: "Kebijakan Honda (Potongan & Presentasi Rapat)", i: "📊", l: "Ruang Pengelola › Anggaran BOSP › Kebijakan Honda", k: "kebijakan honda honor daerah potongan pemotongan full time part time cuti ijazah masa kerja dana kesejahteraan tutor presentasi rapat astina", pg: "pg-khonda" },
  { j: "Rancangan BOSP (ARKAS)", i: "💰", l: "Ruang Pengelola › Anggaran BOSP › Rancangan BOSP", k: "rancangan bosp arkas pagu honor pengelola bendahara", pg: "pg-bosp" },
  { j: "Draft RKAS Semua Jenjang", i: "🗂️", l: "Ruang Pengelola › Anggaran BOSP › Draft RKAS Jenjang", k: "rkas jenjang pantau realisasi", pg: "pg-rkas" },
  { j: "Data SSH (Batas Harga)", i: "🏷️", l: "Ruang Pengelola › Anggaran BOSP › Data SSH", k: "ssh standar harga batas harga satuan", pg: "pg-ssh" },
  { j: "Buku Induk Siswa (Semua Jenjang)", i: "🎓", l: "Ruang Pengelola › Data Induk › Buku Induk Siswa", k: "peserta didik rekap siswa semua jenjang unduh excel buku induk aktif nonaktif lulus", pg: "pg-induk" },
  { j: "Buku Induk Guru & PTK", i: "👤", l: "Ruang Pengelola › Data Induk › Buku Induk Guru & PTK", k: "ptk guru dapodik nuptk honda akun jadwal nonaktif", pg: "pg-induk-guru" },
  // Kantor Maya (admin / yang diizinkan menonton)
  { j: "Kantor Maya PKBM", i: "🏢", l: "Menu kiri › Kantor PKBM", k: "kantor maya virtual 3d headquarters rapat petugas", s: _cfAdmin, a: () => ktBuka() },
  { j: "Struktur Organisasi (ubah sendiri)", i: "🧭", l: "Kantor PKBM › 🏢 Direktori › Struktur", k: "struktur organisasi bagan atasan bawahan susunan", s: _cfAdmin, a: async () => { await ktBuka(); await _cfTunggu(() => KT.staf && KT.staf.length && typeof kmDirektori === "function"); kmDirektori("struktur"); } },
  { j: "Coffee Break / Istirahat", i: "☕", l: "Kantor PKBM › ☕ Istirahat", k: "istirahat coffee break ngopi pojok kopi kopi kue", s: _cfAdmin, a: () => ktBuka() },
  { j: "Sholat Berjamaah & Waktu Sholat", i: "🕌", l: "Kantor PKBM › 🌗 Suasana", k: "sholat salat waktu sholat musholla adzan dzuhur ashar maghrib", s: _cfAdmin, a: async () => { await ktBuka(); await _cfTunggu(() => typeof ksPanel === "function" && KT.renderer); ksPanel(); } },
  { j: "Siang / Malam & Suara Kantor", i: "🌗", l: "Kantor PKBM › 🌗 Suasana", k: "siang malam pagi sore suasana suara latar jam pulang kehadiran nyata", s: _cfAdmin, a: async () => { await ktBuka(); await _cfTunggu(() => typeof ksPanel === "function" && KT.renderer); ksPanel(); } },
  { j: "Tiket Tim IT (keluhan aplikasi)", i: "🎫", l: "Kantor PKBM › 🎫 Tiket", k: "tiket keluhan error bug aplikasi tim it laporan masalah", s: _cfAdmin, a: async () => { await ktBuka(); await _cfTunggu(() => KT.staf && KT.staf.length); ktTiketBuka(); } },
  { j: "Petugas Kantor & Izin Menyaksikan", i: "⚙️", l: "Kantor PKBM › ⚙️", k: "pengaturan kantor petugas peran penonton izin menyaksikan keliling", s: _cfAdminUtama, a: async () => { await ktBuka(); await _cfTunggu(() => KT.staf && KT.staf.length); ktAturBuka(); } },
];

// ── kumpulkan & saring sesuai hak akses ──
function _cfMenu(key) { for (const g of MENU) for (const it of g.items) if (it.key === key) return { ...it, grup: g.group }; return null; }
function _cfBolehMenu(it) {
  if (!it || !it.fase1) return false;
  if (it.kuliahOnly && !(typeof kulBolehAkses === "function" && kulBolehAkses())) return false;
  if (it.ppdbOnly && !(typeof ppdbBolehAkses === "function" && ppdbBolehAkses())) return false;
  if (typeof RG !== "undefined" && RG.siap && STATE.ruang !== "Pg") {
    if (it.ruangPa && STATE.ruang !== "Pa") return false;
    if (rgKhususPengisi(it.key) || (it.key !== "dashboard" && !it.kuliahOnly && !rgAdaFitur(it.key))) return false;
  }
  if (it.adminOnly && !adaAksesModul(it.key) && !(it.kepsekAllowed && isKepsekOrTU()) && !(it.bendaharaAllowed && typeof isBendahara === "function" && isBendahara()) && !(it.kepalaAllowed && typeof isKepsek === "function" && isKepsek()) && !(it.rangkumanAllowed && typeof bolehRangkuman === "function" && bolehRangkuman())) return false;
  return true;
}
function _cfBoleh(e) {
  try {
    if (e.s && !e.s()) return false;
    if (e.pg) return _cfAdmin() || (typeof rgAkses === "function" && rgAkses("Pg") === "U");
    if (e.m) return _cfBolehMenu(_cfMenu(e.m));
    return true;
  } catch (x) { return false; }
}
function _cfDaftar() {
  const menu = MENU.flatMap((g) => g.items.map((it) => ({ ...it, grup: (typeof smGrup === "function" && smGrup(it.key)) || g.group }))).filter(_cfBolehMenu)
    .map((it) => ({ id: "menu:" + it.key, j: t(it.i18n), i: it.icon, l: `Menu kiri › ${it.grup} › ${t(it.i18n)}`, k: CF_KATA_MENU[it.key] || "", m: it.key, menu: true }));
  const fitur = CF_FITUR.map((e, n) => ({ ...e, id: "f:" + n })).filter(_cfBoleh);
  return [...fitur, ...menu];
}
const _cfNorm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ");
function _cfCari(q) {
  const kata = _cfNorm(q).split(/\s+/).filter(Boolean); const semua = _cfDaftar();
  if (!kata.length) return [];
  return semua.map((e) => {
    const judul = _cfNorm(e.j), teks = `${judul} ${_cfNorm(e.l)} ${_cfNorm(e.k)}`;
    const awal = (t, w) => (" " + t).includes(" " + w); // cocok dari awal kata ("kas" tidak cocok dengan "klarifikasi")
    if (!kata.every((w) => awal(teks, w))) return null;
    let skor = 0; kata.forEach((w) => { if (judul.startsWith(w)) skor += 4; else if (awal(judul, w)) skor += 3; else if (awal(_cfNorm(e.k), w)) skor += 2; else skor += 1; });
    if (!e.menu) skor += 0.5; return { e, skor };
  }).filter(Boolean).sort((a, b) => b.skor - a.skor).slice(0, 25).map((x) => x.e);
}

// ── DATA ORANG (siswa, guru, alumni) ──
// Disimpan PER AKUN + RUANG + HAK AKSES (kunci). Begitu akun diganti, data akun sebelumnya langsung dibuang dan
// hak akses dicek lagi setiap kali hasil ditampilkan — daftar yang dimuat admin tidak pernah terbawa ke guru lain.
const CU = { q: "", saring: "semua", i: 0, hasil: [], data: null, muat: "", galat: "" };
function _cuHak() {
  if (!STATE.guruId) return { pg: false, siswa: false, guru: false };
  const pg = _cfAdmin() || (typeof rgAkses === "function" && rgAkses("Pg") === "U"); // semua jenjang + alumni
  const pimpinan = typeof isKepsekOrTU === "function" && isKepsekOrTU();
  return { pg, siswa: pg || adaAksesModul("data-siswa") || pimpinan, guru: pg || adaAksesModul("data-guru") || pimpinan };
}
const _cuKunci = () => { const h = _cuHak(); return [STATE.guruId || "", STATE.ruang || "", +h.pg, +h.siswa, +h.guru].join("|"); };
function _cuData() { // data yang sah untuk akun ini, atau null
  if (CU.data && CU.data.kunci !== _cuKunci()) CU.data = null;
  return CU.data;
}
const _cuNamaRg = (r) => (typeof rgNamaPendek === "function" && r ? rgNamaPendek(r) : "");
async function _cuMuat() {
  const h = _cuHak(), kunci = _cuKunci(), ada = _cuData();
  if (!(h.siswa || h.guru) || CU.muat === kunci || (ada && Date.now() - ada.t < 600000)) return;
  CU.muat = kunci; CU.galat = "";
  const isi = (r) => { if (r.error) throw r.error; return r.data || []; };
  try {
    const db = h.pg ? supaSemua : supa;
    const qSiswa = () => { const q = db.from("siswa").select("id,nama,nis,nisn,nik,no_kk,no_wa_ayah,no_wa_ibu,nama_ayah,nama_ibu,kelas_id,ruang_id,status_aktif,alasan_mutasi,tanggal_mutasi").order("nama"); return h.pg ? q : q.eq("status_aktif", true); };
    const qGuru = () => { const q = db.from("guru").select("id,nama,nip_nik,no_wa,email,jabatan,ruang,status_aktif").order("nama"); return h.pg ? q : q.eq("status_aktif", true); };
    const [s, k, g] = await Promise.all([
      h.siswa ? qSiswa().then(isi) : [], h.siswa ? db.from("kelas").select("id,nama_kelas").then(isi) : [], h.guru ? qGuru().then(isi) : [],
      h.pg && typeof alMuat === "function" ? alMuat().catch(() => {}) : null,
    ]);
    if (kunci !== _cuKunci()) return; // akun/ruang berganti selagi memuat → hasilnya dibuang
    const kelas = Object.fromEntries(k.map((x) => [x.id, typeof formatKelasLabel === "function" ? formatKelasLabel(x.nama_kelas) : x.nama_kelas]));
    CU.data = { kunci, t: Date.now(),
      siswa: s.filter((x) => x.nama).map((x) => { const on = x.status_aktif !== false, lulus = /lulus|tamat/i.test(x.alasan_mutasi || ""), th = String(x.tanggal_mutasi || "").slice(0, 4), kl = kelas[x.kelas_id] || "";
        return { jenis: "siswa", id: x.id, rg: x.ruang_id, kelasId: x.kelas_id, aktif: on, j: x.nama, l: [on ? kl || "Belum berkelas" : "", _cuNamaRg(x.ruang_id)].filter(Boolean).join(" · "), stat: on ? "Aktif" : `${lulus ? "Lulus" : "Keluar"} ${th}`.trim(),
          d: [["Kelas", on ? kl : ""], ["Jenjang", _cuNamaRg(x.ruang_id)], ["No. Induk", x.nis], ["NISN", x.nisn]], n: [["No. Induk", x.nis], ["NISN", x.nisn], ["NIK", x.nik], ["No. KK", x.no_kk], ["WA ayah", x.no_wa_ayah], ["WA ibu", x.no_wa_ibu]], ortu: [["Ayah", x.nama_ayah], ["Ibu", x.nama_ibu]] }; }),
      guru: g.filter((x) => x.nama).map((x) => ({ jenis: "guru", id: x.id, aktif: x.status_aktif !== false, wa: x.no_wa, j: x.nama, l: [x.jabatan || "Guru", (x.ruang || []).map(_cuNamaRg).filter(Boolean).join(", ")].filter(Boolean).join(" · "), stat: x.status_aktif === false ? "Nonaktif" : "Aktif",
        d: [["Jabatan", x.jabatan || "Guru"], ["Ruang", (x.ruang || []).map(_cuNamaRg).filter(Boolean).join(", ")], ["WhatsApp", x.no_wa]], n: [["NIP/NIK", x.nip_nik], ["WA", x.no_wa]], ortu: [["Email", x.email]] })),
      alumni: h.pg && typeof _alDaftar === "function" ? _alDaftar().map((x) => ({ jenis: "alumni", id: x.id, j: x.nama, l: x.lulus ? "Lulus " + x.lulus : "Alumni", stat: "Alumni", ijazah: typeof alUrlIjazah === "function" ? alUrlIjazah(x) : null, d: [["Tahun lulus", x.lulus], ["NISN", x.nisn], ["No. HP", x.hp]], n: [["NISN", x.nisn], ["NIK", x.nik], ["HP", x.hp], ["No. ijazah", x.no_ijazah]] })) : [] };
  } catch (e) { console.warn("Pencarian:", e); if (kunci === _cuKunci()) CU.galat = "gagal"; }
  finally { if (CU.muat === kunci) CU.muat = ""; if (_cuTerbuka()) _cuTampil(true); }
}

// ── MENCARI ──
const _cuKata = (q) => _cfNorm(q).split(/\s+/).filter(Boolean);
const _cuAngka = (s) => String(s || "").replace(/\D/g, "");
const _cuJalur = (e) => e.l.split("›").map((x) => x.replace(/[^\p{L}\p{N}\s&/().,+-]/gu, "").replace(/\s+/g, " ").trim()).filter(Boolean);
function _cuLetak(e) { const j = _cuJalur(e).filter((x) => x !== "Menu kiri"); if (j.length > 1 && _cfNorm(j[j.length - 1]) === _cfNorm(e.j)) j.pop(); return j.join("  ›  "); }
function _cuFitur(q) { // "santri" dan "siswa" dianggap sama; judul kembar ditampilkan sekali
  const lain = /santri/i.test(q) ? q.replace(/santri/gi, "siswa") : /siswa/i.test(q) ? q.replace(/siswa/gi, "santri") : "", sudah = new Set();
  return [..._cfCari(q), ...(lain ? _cfCari(lain) : [])].filter((e) => { const n = _cfNorm(e.j.replace(/\(.*?\)/g, "")).trim(); if (sudah.has(n)) return false; sudah.add(n); return true; }).map((e) => ({ ...e, jenis: "fitur" }));
}
function _cuOrang(jenis, q) {
  const d = _cuData(), h = _cuHak(); if (!d || q.trim().length < 2 || !(jenis === "alumni" ? h.pg : h[jenis])) return [];
  const kata = _cuKata(q), ang = _cuAngka(q), hasil = [];
  const awal = (teks) => { const x = " " + _cfNorm(teks); return kata.length > 0 && kata.every((w) => x.includes(" " + w)); };
  for (const x of d[jenis]) {
    if (awal(x.j + " " + x.l)) { hasil.push([awal(x.j) ? (x.aktif === false ? 1 : 0) : 2, x]); continue; }
    const no = ang.length >= 4 && (x.n || []).find(([, v]) => _cuAngka(v).includes(ang)), o = !no && (x.ortu || []).find(([, v]) => v && (awal(v) || (v.includes("@") && v.toLowerCase().includes(q.trim().toLowerCase()))));
    if (no || o) hasil.push([3, { ...x, sebab: (no || o).join(" ") }]);
  }
  return hasil.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

// ── TAMPILAN ──
const CU_KEL = [["fitur", "Menu & Fitur"], ["siswa", "Siswa"], ["guru", "Guru"], ["alumni", "Alumni"]];
const _cuSvg = (p) => `<svg class="cu-svg" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const CU_KACA = _cuSvg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>');
const _cuTerbuka = () => !!qs("cu") && qs("cu").classList.contains("buka");
const _cuInisial = (n) => String(n).replace(/^(ust(adz|adzah)?\.?|h\.|hj\.)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
function _cuTanda(s, q) {
  const k = _cuKata(q).filter((w) => w.length > 1); if (!k.length) return escapeHtml(s);
  // ditandai dulu dengan karakter khusus, baru di-escape → aman dari HTML di nama
  return escapeHtml(String(s).replace(new RegExp("(^|[^\\p{L}\\p{N}])(" + k.join("|") + ")", "giu"), "$1\u0001$2\u0002")).replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
}
function _cuIkon(e) {
  if (e.jenis !== "fitur") return `<span class="cu-ava" aria-hidden="true">${escapeHtml(_cuInisial(e.j))}</span>`;
  if (e.m && IKON_GARIS[e.m]) return _cuSvg(IKON_GARIS[e.m]);
  const p = e.pg && typeof RG_IKON !== "undefined" && RG_IKON[e.pg]; return _cuSvg(p || '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>');
}
// Tombol untuk satu orang: [tulisan, aksi@ruang] — hanya yang memang boleh dibuka akun ini
function _cuAksi(e) {
  const h = _cuHak(), boleh = (k) => _cfBolehMenu(_cfMenu(k)), a = [], diPg = STATE.ruang === "Pg";
  if (e.jenis === "siswa") {
    const sini = e.rg === STATE.ruang || (!h.pg && !diPg), bisaRuang = sini || (typeof rgAkses === "function" && rgAkses(e.rg) !== "-"), rg = sini ? STATE.ruang : e.rg;
    const data = e.aktif && bisaRuang && boleh("data-siswa") ? [["Buka data siswa", "data@" + rg]] : [], induk = h.pg ? [["Buka lembar induk", "induk@Pg"]] : [];
    a.push(...(sini ? [...data, ...induk] : [...induk, ...data]));
    if (e.aktif && e.kelasId && bisaRuang) { if (boleh("rekap-siswa")) a.push(["Lihat rekap kehadiran", "rekap@" + rg]); if (boleh("rapor-umum")) a.push(["Lihat rapor umum", "rapor@" + rg]); }
  } else if (e.jenis === "guru") {
    const sini = !diPg && (LOOKUP.guruAll || []).some((x) => x.id === e.id) && boleh("data-guru");
    if (sini) a.push(["Buka data guru", "guru@" + STATE.ruang]); if (h.pg) a.push(["Buka buku induk guru", "ptk@Pg"]);
    if (e.wa && normalisasiNomorWa(e.wa).valid) a.push(["Kirim WhatsApp", "wa@"]);
  } else { a.push(["Buka data alumni", "alumni@Pg"]); if (e.ijazah) a.push([e.ijazah.gabung ? "Buka e-Ijazah angkatan" : "Buka e-Ijazah", "ijazah@"]); }
  return a;
}
const _cuKunciAkhir = () => "cariAkhir:" + (STATE.guruId || "");
function _cuAkhir() { try { const a = JSON.parse(localStorage.getItem(_cuKunciAkhir()) || "[]"), semua = _cfDaftar(); return a.map((j) => semua.find((x) => x.j === j)).filter(Boolean).slice(0, 5).map((e) => ({ ...e, jenis: "fitur" })); } catch (e) { return []; } }
function _cuCatat(e) { try { const a = JSON.parse(localStorage.getItem(_cuKunciAkhir()) || "[]"); localStorage.setItem(_cuKunciAkhir(), JSON.stringify([e.j, ...a.filter((x) => x !== e.j)].slice(0, 8))); } catch (x) {} } // hanya fitur; nama orang tidak pernah disimpan

function _cuTampil(tetap) {
  const h = _cuHak(), q = CU.q.trim(), wadah = qs("cu-daftar"), orang = h.siswa || h.guru, pilih = tetap ? CU.hasil[CU.i] : null;
  if (tetap && qs("cu-isi").classList.contains("lihat")) return; // HP: sedang membaca rincian
  qs("cu-isi").classList.remove("lihat"); CU.hasil = [];
  const baris = (e) => {
    const n = CU.hasil.push(e) - 1, ket = e.jenis === "fitur" ? _cuLetak(e) : [e.l, e.sebab].filter(Boolean).join(" · ");
    return `<button type="button" class="cu-baris" role="option" id="cu-b${n}" data-n="${n}" tabindex="-1">${_cuIkon(e)}<span class="cu-teks"><b>${_cuTanda(e.j, q)}</b><small>${escapeHtml(ket)}</small></span>${e.stat ? `<span class="cu-stat ${e.stat === "Aktif" ? "aktif" : ""}">${escapeHtml(e.stat)}</span>` : ""}</button>`;
  };
  let html = "", tab = "";
  if (!q) {
    const akhir = _cuAkhir(), contoh = ["tukar jadwal", "izin sakit", "slip gaji", ...(_cfAturUjian() ? ["stempel"] : []), ...(h.pg ? ["buku induk"] : ["kalender"])];
    html = (akhir.length ? `<div class="cu-kel">Terakhir dibuka</div>${akhir.map(baris).join("")}` : "") + `<div class="cu-kel">Coba cari</div><div class="cu-coba">${contoh.map((c) => `<button type="button">${c}</button>`).join("")}</div>`;
  } else {
    const isi = { fitur: _cuFitur(q), siswa: _cuOrang("siswa", q), guru: _cuOrang("guru", q), alumni: _cuOrang("alumni", q) }, jml = (k) => isi[k].length;
    const total = CU_KEL.reduce((a, [k]) => a + jml(k), 0), kel = CU_KEL.filter(([k]) => k === "fitur" || (k === "alumni" ? h.pg : h[k]));
    if (CU.saring !== "semua" && !kel.some(([k]) => k === CU.saring)) CU.saring = "semua";
    // nama orang didahulukan kecuali ada menu yang judulnya diawali kata itu
    const w = _cuKata(q)[0], menuDulu = !w || isi.fitur.some((e) => _cfNorm(e.j).startsWith(w)), urut = menuDulu ? kel : [...kel.slice(1), kel[0]];
    urut.forEach(([k, nama]) => {
      if (!jml(k) || (CU.saring !== "semua" && CU.saring !== k)) return;
      const batas = CU.saring === "semua" ? 5 : 40, sisa = jml(k) - batas;
      html += `<div class="cu-kel">${nama}</div>${isi[k].slice(0, batas).map(baris).join("")}` + (sisa > 0 ? (CU.saring === "semua" ? `<div class="cu-coba"><button type="button" data-semua="${k}">Tampilkan ${sisa} lagi</button></div>` : `<div class="cu-info">Masih ada ${sisa} lagi. Ketik lebih lengkap untuk mempersempit.</div>`) : "");
    });
    if (orang && q.length >= 2 && CU.muat) html += `<div class="cu-info">Memuat data siswa dan guru…</div>`;
    else if (orang && CU.galat && !_cuData()) html += `<div class="cu-info">Data siswa dan guru gagal dimuat. <button type="button" data-ulang="1">Coba lagi</button></div>`;
    else if (!html) html = `<div class="cu-kosong"><b>Tidak ada yang cocok dengan “${escapeHtml(CU.q.trim())}”</b>${total ? `Ada ${total} hasil di kelompok lain.<div class="cu-coba"><button type="button" data-semua="semua">Lihat semua hasil</button></div>` : "Coba kata yang lebih pendek. Bisa juga fitur itu di luar hak akses akun ini."}</div>`;
    if (kel.length > 1) tab = [["semua", "Semua"], ...kel].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === CU.saring}">${n}<i>${k === "semua" ? total : jml(k)}</i></button>`).join("");
  }
  qs("cu-saring").innerHTML = tab; qs("cu-saring").style.display = tab ? "" : "none";
  wadah.innerHTML = html; if (!tetap) wadah.scrollTop = 0;
  CU.i = pilih ? Math.max(0, CU.hasil.findIndex((x) => x.jenis === pilih.jenis && x.id === pilih.id)) : 0;
  qs("cu-isi").classList.toggle("polos", !CU.hasil.length); _cuTandai();
}
function _cuTandai(gulir) {
  qsa("#cu-daftar .cu-baris").forEach((b, n) => { const on = n === CU.i; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on && gulir) b.scrollIntoView({ block: "nearest" }); });
  const e = CU.hasil[CU.i]; qs("cu-input").setAttribute("aria-activedescendant", e ? "cu-b" + CU.i : ""); if (e) _cuRinci(e); else qs("cu-rinci").innerHTML = "";
}
function _cuRinci(e) {
  const w = qs("cu-rinci"), aksi = e.jenis === "fitur" ? [["Buka sekarang", ""]] : _cuAksi(e);
  w.innerHTML = `<button type="button" class="cu-kembali">‹ Kembali ke hasil</button>${_cuIkon(e)}<h4>${escapeHtml(e.j)}</h4>`
    + (e.jenis === "fitur" ? `<p>Letaknya di aplikasi</p><ol class="cu-jalur">${_cuJalur(e).map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ol>`
      : `<p>${{ siswa: "Siswa", guru: "Guru", alumni: "Alumni" }[e.jenis]}${e.stat && e.jenis !== "alumni" ? " · " + escapeHtml(e.stat) : ""}</p><dl>${e.d.filter(([, v]) => v).map(([a, v]) => `<dt>${a}</dt><dd>${escapeHtml(v)}</dd>`).join("")}</dl>`)
    + `<div class="cu-aksi">${aksi.map(([n], i) => `<button type="button" data-a="${i}">${n}</button>`).join("")}</div>`;
  w.querySelector(".cu-kembali").onclick = () => qs("cu-isi").classList.remove("lihat");
  w.querySelectorAll(".cu-aksi button").forEach((b) => { b.onclick = () => _cuPakai(e, aksi[+b.dataset.a][1]); });
}
function _cuPakai(e, aksi) {
  if (e.jenis === "fitur") { cuTutup(true); _cuCatat(e); return cfJalankan(e.id); }
  if (aksi === undefined) aksi = (_cuAksi(e)[0] || [])[1]; if (!aksi) return;
  cuTutup(true);
  if (aksi === "wa@") return void window.open("https://wa.me/" + normalisasiNomorWa(e.wa).nomor, "_blank", "noopener");
  if (aksi === "ijazah@") return void window.open(e.ijazah.url, "_blank", "noopener");
  return _cuBukaOrang(`org:${aksi}:${e.id}`);
}
// Tunggu sampai isi halaman selesai dimuat (kerangka abu-abu hilang) supaya pilihan kelas tidak tertimpa muatan awal
const _cuDiam = async (id) => { await new Promise((r) => setTimeout(r, 60)); return _cfTunggu(() => qs(id) && qs(id).innerHTML && !qs(id).querySelector(".skel-wrap"), 12000); };
async function _cuBukaOrang(kode) {
  const m = /^org:(\w+)@(\w*):(.+)$/.exec(kode); if (!m) return; const [, aksi, rg, id] = m, h = _cuHak();
  try {
    if (rg && STATE.ruang !== rg) return rgAkses(rg) === "-" ? toast("Akun ini tidak bisa membuka ruang itu", "warn") : _cfPindah(rg, kode);
    if (rg === "Pg" && !h.pg) return toast("Data ini di luar hak akses akun ini", "warn");
    const hal = (k) => { const it = _cfMenu(k); if (!_cfBolehMenu(it)) { toast("Halaman ini di luar hak akses akun ini", "warn"); return false; } showPage(it.key, it.page, it.i18n); return STATE.currentPage === k; };
    const hilang = () => toast("Datanya tidak ditemukan. Mungkin baru saja diubah atau dihapus.", "warn");
    if (aksi === "induk") { await rgBukaPengelola("pg-induk"); return (BI.siswa || []).some((x) => x.id === id) ? biLembar(id) : hilang(); }
    if (aksi === "ptk") { await rgBukaPengelola("pg-induk-guru"); return (BI.guru || []).some((x) => x.id === id) ? biLembarGuru(id) : hilang(); }
    if (aksi === "alumni") { await rgBukaPengelola("pg-alumni"); return (AL.data || {})[id] ? alDetail(id) : hilang(); }
    if (aksi === "guru") { if (!hal("data-guru")) return; await ensureLookups(); const g = (LOOKUP.guruAll || []).find((x) => x.id === id); return g ? openFormGuru(g) : hilang(); }
    const r = await supa.from("siswa").select("*,kelas(nama_kelas)").eq("id", id).maybeSingle(); if (r.error) throw r.error; if (!r.data) return hilang();
    if (aksi === "data") { if (!hal("data-siswa")) return; await ensureLookups(); return openFormSiswa(r.data); }
    if (aksi === "rekap") { if (!hal("rekap-siswa")) return; await _cuDiam("rekap-siswa-table"); if (STATE.currentPage !== "rekap-siswa") return; return hrKeSiswa(r.data.kelas_id, id); }
    if (aksi === "rapor") { if (!hal("rapor-umum")) return; await _cuDiam("rapor-umum-content"); if (STATE.currentPage !== "rapor-umum") return; qs("ru-kelas").value = r.data.kelas_id; await onGantiKelasRapor("ru"); await _cuDiam("rapor-umum-content"); qs("ru-siswa").value = id; return renderRaporUmum(); }
  } catch (x) { console.warn("Pencarian:", x); toast("Belum bisa dibuka. Coba lagi sebentar.", "err"); }
}

// Layar masuk, pilihan ruang, kunci PIN admin, dan masuk harian: pencarian tidak boleh terbuka di atas/di baliknya
const _cuTerkunci = () => !!document.querySelector("#ak-masuk,#rg-pilih,#kh-kunci,.ka-lapis") || (typeof KA !== "undefined" && KA.terkunci);
function cfBuka() {
  if (!STATE.guruId || _cuTerbuka() || _cuTerkunci() || qs("modal-overlay")?.classList.contains("open")) return; // jangan menimpa layar masuk, PIN, pilihan ruang, atau formulir
  _cuPasang(); CU.dari = document.activeElement; CU.q = ""; CU.saring = "semua"; const inp = qs("cu-input"), h = _cuHak(); inp.value = "";
  inp.placeholder = h.siswa ? "Cari siswa, guru, atau menu" : h.guru ? "Cari guru atau menu" : "Cari menu atau fitur";
  _cuTampil(); qs("cu").classList.add("buka"); inp.focus();
}
function cuTutup(pindah) { if (!_cuTerbuka()) return; qs("cu").classList.remove("buka"); qs("cu-input").blur(); CU.hasil = []; setTimeout(() => { if (!_cuTerbuka()) { qs("cu-daftar").innerHTML = ""; qs("cu-rinci").innerHTML = ""; } }, 260); if (!pindah && CU.dari && CU.dari.focus) CU.dari.focus(); }
function _cuPasang() {
  if (qs("cu")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="cu" id="cu" role="dialog" aria-modal="true" aria-label="Pencarian"><div class="cu-panel"><div class="cu-atas">${CU_KACA}<input id="cu-input" type="text" role="combobox" aria-expanded="true" aria-controls="cu-daftar" aria-label="Cari" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="cu-tutup">Tutup</button></div><div class="cu-saring" id="cu-saring"></div><div class="cu-isi" id="cu-isi"><div class="cu-daftar" id="cu-daftar" role="listbox" aria-label="Hasil"></div><aside class="cu-rinci" id="cu-rinci"></aside></div><div class="cu-kaki"><span><kbd>↑</kbd><kbd>↓</kbd> pilih</span><span><kbd>Enter</kbd> buka</span><span><kbd>Esc</kbd> tutup</span></div></div></div>`);
  const inp = qs("cu-input"), d = qs("cu-daftar"), sempit = () => innerWidth <= 860;
  inp.oninput = () => { CU.q = inp.value; if (!CU.q.trim()) CU.saring = "semua"; else if (CU.q.trim().length >= 2) _cuMuat(); _cuTampil(); };
  inp.onkeydown = (ev) => {
    const n = CU.hasil.length;
    if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && n) { ev.preventDefault(); CU.i = (CU.i + (ev.key === "ArrowDown" ? 1 : -1) + n) % n; _cuTandai(true); }
    else if (ev.key === "Enter" && n && !ev.isComposing) { ev.preventDefault(); const e = CU.hasil[CU.i]; if (sempit() && e.jenis !== "fitur") { inp.blur(); qs("cu-isi").classList.add("lihat"); } else _cuPakai(e); }
  };
  d.onmousemove = (ev) => { const b = ev.target.closest(".cu-baris"); if (b && +b.dataset.n !== CU.i && !sempit()) { CU.i = +b.dataset.n; _cuTandai(); } };
  d.onclick = (ev) => {
    const b = ev.target.closest(".cu-baris"), c = ev.target.closest(".cu-coba button, [data-ulang]");
    if (b) { const e = CU.hasil[CU.i = +b.dataset.n]; _cuTandai(); if (sempit() && e.jenis !== "fitur") { inp.blur(); qs("cu-isi").classList.add("lihat"); } else _cuPakai(e); return; }
    if (!c) return;
    if (c.dataset.ulang) _cuMuat(); else if (c.dataset.semua) CU.saring = c.dataset.semua; else CU.q = inp.value = c.textContent;
    if (CU.q.trim().length >= 2) _cuMuat(); _cuTampil(); if (!sempit()) inp.focus();
  };
  qs("cu-saring").onclick = (ev) => { const b = ev.target.closest("button"); if (b) { CU.saring = b.dataset.k; _cuTampil(); if (!sempit()) inp.focus(); } };
  document.querySelector("#cu .cu-tutup").onclick = () => cuTutup(); qs("cu").onmousedown = (ev) => { if (ev.target.id === "cu") cuTutup(); };
  new MutationObserver(() => { if (_cuTerkunci()) { CU.data = null; if (_cuTerbuka()) cuTutup(true); } }).observe(document.body, { childList: true }); // layar kunci muncul → tutup & buang data
}
// Ctrl+K atau "/" membuka; Esc menutup; Tab tetap di dalam kotak
document.addEventListener("keydown", (ev) => {
  const buka = _cuTerbuka(), el = ev.target, ketik = /^(INPUT|TEXTAREA|SELECT|MATH-FIELD)$/.test(el.tagName || "") || el.isContentEditable;
  if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === "k") { if (!STATE.guruId) return; ev.preventDefault(); buka ? cuTutup() : cfBuka(); }
  else if (ev.key === "/" && !ketik && !buka) { if (!STATE.guruId) return; ev.preventDefault(); cfBuka(); }
  else if (ev.key === "Escape" && buka) { ev.stopPropagation(); cuTutup(); }
  else if (ev.key === "Tab" && buka) {
    const f = [...qs("cu").querySelectorAll("input,button:not([tabindex='-1'])")].filter((x) => x.offsetParent), a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  }
}, true);

const _cfRuangJenjang = () => { const s = (typeof RG !== "undefined" && RG.saya) || {}; if (["A", "Pa", "Pi"].includes(s.ruang_utama)) return s.ruang_utama; return (s.ruang || []).find((r) => ["A", "Pa", "Pi"].includes(r)) || "Pa"; };
function _cfPindah(r, id) { try { sessionStorage.setItem("cf:buka", JSON.stringify({ id, t: Date.now() })); } catch (e) {} toast("Pindah ruang dulu…", "info"); rgPindah(r); }
async function cfJalankan(id) {
  if (String(id).startsWith("org:")) return _cuBukaOrang(id); // lanjutan membuka data orang setelah pindah ruang
  const e = _cfDaftar().find((x) => x.id === id); if (!e) return;
  closeModal();
  try {
    if (e.pg) { if (STATE.ruang !== "Pg") return _cfPindah("Pg", id); await rgBukaPengelola(e.pg); }
    else if (e.m) { if (typeof RG !== "undefined" && STATE.ruang === "Pg" && !["pengaturan"].includes(e.m)) return _cfPindah(_cfRuangJenjang(), id); const it = _cfMenu(e.m); if (it) showPage(it.key, it.page, it.i18n); }
    if (e.a) { if (e.m || e.pg) await new Promise((r) => setTimeout(r, 500)); await e.a(); }
  } catch (x) { console.warn("Cari fitur:", x); toast("Fitur ini belum bisa dibuka dari sini — letaknya: " + e.l, "info"); }
}
// lanjutkan membuka setelah pindah ruang
setTimeout(async () => {
  try {
    const s = JSON.parse(sessionStorage.getItem("cf:buka") || "null"); if (!s || Date.now() - s.t > 60000) return;
    sessionStorage.removeItem("cf:buka");
    await _cfTunggu(() => typeof RG !== "undefined" && RG.siap && STATE.guruId, 15000);
    setTimeout(() => cfJalankan(s.id), 800);
  } catch (e) {}
}, 1200);
// Satu tombol pencarian: kotak "Cari" di bilah atas (komputer) dan kaca pembesar di bilah HP
(function cfPasang() {
  const pasang = () => {
    const atas = qs("topbar-controls"), hp = qs("mobile-cari-btn");
    if (atas && !qs("cf-tombol")) atas.insertAdjacentHTML("afterbegin", `<button type="button" class="cu-pemicu" id="cf-tombol" onclick="cfBuka()" aria-label="Cari">${CU_KACA}<span data-i18n="brCari">${t("brCari")}</span><kbd>Ctrl K</kbd></button>`);
    if (hp && !hp.querySelector("svg")) { hp.innerHTML = CU_KACA; hp.setAttribute("aria-label", "Cari"); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang); else pasang();
})();
