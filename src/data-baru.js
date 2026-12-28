// ============================================================
//  DATA SISWA & DATA GURU BARU — tampilan saja; simpan, impor, ekspor, dan nonaktifkan tetap lewat fungsi lama.
//  Satu kali ambil data, lalu kelas, pencarian, dan saringan dikerjakan di layar (hemat kuota, tanpa menunggu).
//  Memakai bd- (Beranda), jp-tab (Jadwal), dan pembantu _ab (absen-baru.js).
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["odAktif", "Aktif", "Active", "نشط"], ["odMutasi", "Mutasi", "Transferred", "المنقولون"], ["odNonaktif", "Nonaktif", "Inactive", "غير نشط"], ["odHonda", "Honda", "Local Honorarium", "المكافأة المحلية"], ["odTampil", "Kelompok data", "Data group", "مجموعة البيانات"],
  ["odTambahS", "Tambah Siswa", "Add Student", "إضافة طالب"], ["odTambahG", "Tambah Guru", "Add Teacher", "إضافة معلم"], ["odUbahS", "Ubah Data Siswa", "Edit Student", "تعديل بيانات الطالب"], ["odUbahG", "Ubah Data Guru", "Edit Teacher", "تعديل بيانات المعلم"], ["odKelola", "Kelola", "Manage", "إدارة"], ["odKelolaS", "Kelola Data Siswa", "Manage Student Data", "إدارة بيانات الطلاب"], ["odKelolaG", "Kelola Data Guru", "Manage Teacher Data", "إدارة بيانات المعلمين"],
  ["odNSiswa", "Siswa aktif", "Active students", "الطلاب النشطون"], ["odNKelas", "Di {0} kelas", "In {0} classes", "في {0} صفوف"], ["odPaketB", "Paket B", "Package B", "الباقة ب"], ["odPaketC", "Paket C", "Package C", "الباقة ج"], ["odKelasRentang", "Kelas {0}–{1}", "Grades {0}–{1}", "الصفوف {0}–{1}"], ["odNRata", "Rata-rata per kelas", "Average per class", "المتوسط لكل صف"], ["odNPerSiswa", "siswa", "students", "طلاب"],
  ["odKurang", "Perlu dilengkapi", "Needs completing", "بحاجة إلى إكمال"], ["odKurangKet", "Ketuk untuk melihat", "Tap to view", "اضغط للعرض"], ["odKurangOn", "Sedang disaring", "Filter on", "التصفية مفعّلة"], ["odLengkapSemua", "Semua sudah lengkap", "All complete", "كلها مكتملة"], ["odLengkapN", "{0}% data lengkap", "{0}% complete", "{0}% مكتملة"],
  ["odNGuru", "Guru aktif", "Active teachers", "المعلمون النشطون"], ["odNNon", "{0} nonaktif", "{0} inactive", "{0} غير نشط"], ["odNWali", "Wali kelas", "Homeroom teachers", "رواد الصفوف"], ["odNWaliKet", "Dari {0} kelas", "Of {0} classes", "من {0} صفوف"], ["odNHonda", "Penerima Honda", "Honorarium recipients", "مستلمو المكافأة"], ["odNHondaKet", "{0} bukan penerima", "{0} not receiving", "{0} غير مستلمين"],
  ["odSemua", "Semua", "All", "الكل"], ["odCariS", "Cari nama, NISN, atau orang tua", "Search name, NISN, or parent", "ابحث بالاسم أو الرقم الوطني أو ولي الأمر"], ["odCariG", "Cari nama, jabatan, atau nomor WA", "Search name, position, or WA number", "ابحث بالاسم أو المنصب أو رقم واتساب"], ["odKeTabel", "Lihat sebagai tabel", "Show as table", "عرض كجدول"], ["odKeTabelKet", "Semua kolom data berjajar", "Every column side by side", "كل الأعمدة متجاورة"], ["odKeKartu", "Lihat sebagai kartu", "Show as cards", "عرض كبطاقات"], ["odKeKartuKet", "Ringkas, satu orang satu kartu", "Compact, one card per person", "موجز، بطاقة لكل شخص"],
  ["odJudulS", "Daftar Siswa", "Student List", "قائمة الطلاب"], ["odJudulG", "Daftar Guru", "Teacher List", "قائمة المعلمين"], ["odJumlahS", "{0} siswa", "{0} students", "{0} طلاب"], ["odJumlahG", "{0} guru", "{0} teachers", "{0} معلمين"], ["odLagi", "Tampilkan {0} lagi", "Show {0} more", "عرض {0} أخرى"],
  ["odLengkap", "Lengkap", "Complete", "مكتمل"], ["odBelum", "Belum ada: {0}", "Missing: {0}", "ناقص: {0}"], ["odTakAda", "Belum diisi", "Not filled in", "غير مُدخل"], ["odLihat", "Lihat data {0}", "View {0}", "عرض بيانات {0}"], ["odWa", "Kirim WhatsApp ke {0}", "WhatsApp {0}", "مراسلة {0} عبر واتساب"], ["odWaOrtu", "WA Orang Tua", "WhatsApp Parent", "واتساب ولي الأمر"], ["odWaGuru", "Kirim WA", "WhatsApp", "واتساب"],
  ["odKosongS", "Belum ada data siswa", "No students yet", "لا توجد بيانات طلاب بعد"], ["odKosongSKet", "Tambah satu per satu, atau impor dari Excel lewat Kelola.", "Add students one by one, or import from Excel under Manage.", "أضف الطلاب واحدًا تلو الآخر، أو استورد من Excel عبر «إدارة»."], ["odKosongG", "Belum ada data guru", "No teachers yet", "لا توجد بيانات معلمين بعد"], ["odKosongGKet", "Tambah satu per satu, atau impor dari Excel lewat Kelola.", "Add teachers one by one, or import from Excel under Manage.", "أضف المعلمين واحدًا تلو الآخر، أو استورد من Excel عبر «إدارة»."],
  ["odTiada", "Tidak ada yang cocok", "No matches", "لا توجد نتائج"], ["odTiadaKet", "Periksa ejaan atau hapus saringan.", "Check the spelling or clear the filters.", "تحقق من الإملاء أو أزل التصفية."], ["odHapusSaring", "Hapus saringan", "Clear filters", "إزالة التصفية"], ["odMutasiKosong", "Belum ada siswa mutasi", "No transferred students", "لا يوجد طلاب منقولون"], ["odMutasiKosongKet", "Siswa yang pindah atau lulus tampil di sini.", "Students who move or graduate appear here.", "يظهر هنا الطلاب المنقولون أو المتخرجون."], ["odNonKosong", "Tidak ada guru nonaktif", "No inactive teachers", "لا يوجد معلمون غير نشطين"], ["odNonKosongKet", "Guru yang berhenti mengajar tampil di sini.", "Teachers who stop teaching appear here.", "يظهر هنا المعلمون الذين توقفوا عن التدريس."],
  ["odGagal", "Data gagal dimuat", "Couldn't load the data", "تعذّر تحميل البيانات"], ["odLihatSaja", "Lihat saja. NIK dan No. KK disamarkan.", "View only. NIK and family card numbers are masked.", "للعرض فقط. رقم الهوية ورقم بطاقة العائلة مخفيان."],
  ["odPilih", "Pilih beberapa siswa", "Select several students", "تحديد عدة طلاب"], ["odPilihKet", "Pindah kelas atau nonaktifkan sekaligus", "Move class or deactivate together", "نقل الصف أو إلغاء التنشيط دفعة واحدة"], ["odTerpilih", "terpilih", "selected", "محدد"], ["odPilihSemua", "Pilih semua", "Select all", "تحديد الكل"], ["odSelesai", "Selesai", "Done", "تم"], ["odPindahKe", "Pindahkan ke kelas", "Move to class", "نقل إلى صف"], ["odPindah", "Pindahkan", "Move", "نقل"], ["odNonkan", "Nonaktifkan", "Deactivate", "إلغاء التنشيط"], ["odAktifkan", "Aktifkan lagi", "Reactivate", "إعادة التنشيط"],
  ["odImpor", "Impor dari Excel", "Import from Excel", "استيراد من Excel"], ["odImporSKet", "Tambah banyak siswa sekaligus", "Add many students at once", "إضافة طلاب كثيرين دفعة واحدة"], ["odImporGKet", "Tambah banyak guru sekaligus", "Add many teachers at once", "إضافة معلمين كثيرين دفعة واحدة"], ["odEkspor", "Unduh Excel", "Download Excel", "تنزيل Excel"], ["odEksporKet", "Data lengkap untuk arsip", "Full data for your records", "بيانات كاملة للأرشيف"], ["odFoto", "Unggah foto sekaligus", "Upload photos in bulk", "رفع الصور دفعة واحدة"], ["odFotoKet", "Dicocokkan dari nama berkas", "Matched by file name", "تتم المطابقة باسم الملف"], ["odDapodik", "Cocokkan dengan Dapodik", "Match with Dapodik", "المطابقة مع Dapodik"], ["odDapodikKet", "Temukan siswa yang belum terdaftar", "Find students not yet registered", "العثور على الطلاب غير المسجلين"], ["odWali", "Atur wali kelas", "Set homeroom teachers", "تعيين رواد الصفوف"], ["odWaliKet", "Tentukan guru untuk setiap kelas", "Choose a teacher for each class", "اختيار معلم لكل صف"], ["odBuka", "Buka", "Open", "فتح"],
  ["odHondaYa", "Penerima Honda", "Honorarium Recipients", "مستلمو المكافأة"], ["odHondaTidak", "Bukan Penerima", "Not Receiving", "غير المستلمين"], ["odSalin", "Salin nama", "Copy names", "نسخ الأسماء"], ["odTambah", "Tambah", "Add", "إضافة"], ["odKeluarkan", "Keluarkan {0} dari daftar", "Remove {0} from the list", "إزالة {0} من القائمة"], ["odHondaKosong", "Belum ada guru di daftar ini", "No teachers in this list", "لا يوجد معلمون في هذه القائمة"], ["odImporHonda", "Impor daftar Honda", "Import honorarium list", "استيراد قائمة المكافأة"], ["odImporHondaKet", "Excel berisi kolom Nama dan Status", "Excel with Nama and Status columns", "ملف Excel بعمودي Nama وStatus"],
  ["odNama", "Nama", "Name", "الاسم"], ["odKelas", "Kelas", "Class", "الصف"], ["odAngkatan", "Angkatan", "Cohort", "الدفعة"], ["odNis", "NIS", "NIS", "NIS"], ["odNisn", "NISN", "NISN", "NISN"], ["odNik", "NIK", "NIK", "NIK"], ["odKk", "No. KK", "Family card no.", "رقم بطاقة العائلة"], ["odBpjs", "No. BPJS", "BPJS no.", "رقم BPJS"], ["odKip", "No. KIP", "KIP no.", "رقم KIP"], ["odTempat", "Tempat lahir", "Place of birth", "مكان الميلاد"], ["odTglLahir", "Tanggal lahir", "Date of birth", "تاريخ الميلاد"], ["odAsal", "Sekolah asal", "Previous school", "المدرسة السابقة"], ["odAlamat", "Alamat", "Address", "العنوان"],
  ["odAyah", "Nama ayah", "Father's name", "اسم الأب"], ["odKerjaAyah", "Pekerjaan ayah", "Father's job", "مهنة الأب"], ["odWaAyah", "No. WA ayah", "Father's WhatsApp", "واتساب الأب"], ["odIbu", "Nama ibu", "Mother's name", "اسم الأم"], ["odKerjaIbu", "Pekerjaan ibu", "Mother's job", "مهنة الأم"], ["odWaIbu", "No. WA ibu", "Mother's WhatsApp", "واتساب الأم"], ["odOrtu", "Nama orang tua", "Parent's name", "اسم ولي الأمر"], ["odTglMutasi", "Tanggal mutasi", "Transfer date", "تاريخ النقل"], ["odAlasan", "Alasan", "Reason", "السبب"],
  ["odNip", "NIP/NIK", "NIP/NIK", "NIP/NIK"], ["odJenis", "Jenis guru", "Teacher type", "نوع المعلم"], ["odJabatan", "Jabatan", "Position", "المنصب"], ["odTmt", "Mulai bertugas (TMT)", "Start date (TMT)", "تاريخ بدء العمل"], ["odNoWa", "No. WA", "WhatsApp no.", "رقم واتساب"], ["odEmail", "Email", "Email", "البريد الإلكتروني"], ["odRek", "No. rekening", "Bank account", "رقم الحساب"], ["odPend", "Pendidikan", "Education", "التعليم"], ["odWaliDari", "Wali kelas", "Homeroom of", "رائد الصف"], ["odWaliBadge", "Wali {0}", "Homeroom {0}", "رائد {0}"], ["odBukanWali", "Bukan wali kelas", "Not a homeroom teacher", "ليس رائد صف"], ["odWaliForm", "Kalau diisi, guru mendapat tunjangan wali kelas di slip gaji.", "If set, the teacher gets the homeroom allowance on the payslip.", "عند تحديده يحصل المعلم على بدل ريادة الصف في كشف الراتب."],
  ["odGId", "Identitas", "Identity", "الهوية"], ["odGDok", "Nomor dan Dokumen", "Numbers and Documents", "الأرقام والوثائق"], ["odGOrtu", "Orang Tua", "Parents", "ولي الأمر"], ["odGKon", "Kontak dan Kepegawaian", "Contact and Employment", "التواصل والوظيفة"], ["odGPend", "Pendidikan", "Education", "التعليم"], ["odUbah", "Ubah Data", "Edit", "تعديل"], ["odSimpan", "Simpan", "Save", "حفظ"], ["odKembali", "Kembali", "Back", "السابق"], ["odLanjut", "Lanjut", "Next", "التالي"], ["odUnggah", "Pilih foto", "Choose photo", "اختيار صورة"], ["odTanpaKelas", "Belum ada kelas", "No class yet", "بلا صف"], ["odHondaCek", "Menerima Honda (Honor Daerah)", "Receives the local honorarium (Honda)", "يستلم المكافأة المحلية (Honda)"], ["odTambahPend", "Tambah pendidikan", "Add education", "إضافة مؤهل"], ["odBlmDpk", "Belum di Dapodik", "Not in Dapodik", "غير مسجل في Dapodik"],
  ["odJbTambah", "Tambah jabatan", "Add position", "إضافة منصب"], ["odJbLain", "Jabatan lain (buat baru)", "Other position (create new)", "منصب آخر (إنشاء جديد)"], ["odJbKosong", "Belum ada jabatan. Pilih dari daftar di bawah.", "No position yet. Choose from the list below.", "لا يوجد منصب بعد. اختر من القائمة أدناه."], ["odJbUtama", "★ jabatan utama. Ketuk jabatan lain untuk memindahkannya.", "★ marks the main position. Tap another to change it.", "★ المنصب الرئيسي. اضغط على منصب آخر لتغييره."], ["odJbLepas", "Lepas jabatan ini", "Remove this position", "إزالة هذا المنصب"], ["odJbPh", "Contoh: Koordinator Tahfizh", "Example: Koordinator Tahfizh", "مثال: Koordinator Tahfizh"], ["odBatal", "Batal", "Cancel", "إلغاء"],
  ["odMFile", "Berkasnya kosong", "The file is empty", "الملف فارغ"],
  ["odMYa", "Ya, impor", "Yes, import", "نعم، استورد"],
  ["odMImpG", "Impor {0} guru dari berkas ini?", "Import {0} teachers from this file?", "استيراد {0} معلمين من هذا الملف؟"],
  ["odMImpGL", "Impor {0} guru beserta riwayat pendidikannya? Guru yang namanya sama persis akan diperbarui, tidak dibuat ganda.", "Import {0} teachers with their education history? Teachers with exactly the same name are updated, not duplicated.", "استيراد {0} معلمين مع سجلهم التعليمي؟ يُحدَّث المعلم ذو الاسم المطابق تمامًا ولا يُكرَّر."],
  ["odMImpGOk", "{0} guru berhasil diimpor", "{0} teachers imported", "تم استيراد {0} معلمين"],
  ["odMImpGLOk", "{0} guru diproses: {1} baru, {2} diperbarui. Periksa lagi jenis gurunya di Data Guru.", "{0} teachers processed: {1} new, {2} updated. Check their teacher type in Teacher Data.", "تمت معالجة {0} معلمين: {1} جديد، {2} محدَّث. راجع نوع المعلم في بيانات المعلمين."],
  ["odMImpS", "Impor {0} siswa dari {1} lembar di berkas ini?", "Import {0} students from {1} sheets in this file?", "استيراد {0} طلاب من {1} أوراق في هذا الملف؟"],
  ["odMImpSOk", "{0} siswa berhasil diimpor", "{0} students imported", "تم استيراد {0} طلاب"],
  ["odMImpGagal", "Gagal mengimpor: {0}", "Import failed: {0}", "فشل الاستيراد: {0}"],
  ["odMImpH", "Impor status Honda untuk {0} baris? Nama harus sama persis dengan Data Guru.", "Import honorarium status for {0} rows? Names must match Teacher Data exactly.", "استيراد حالة المكافأة لعدد {0} صفوف؟ يجب أن تطابق الأسماء بيانات المعلمين تمامًا."],
  ["odMImpHTak", "{0} nama tidak ditemukan: {1}", "{0} names not found: {1}", "لم يُعثر على {0} أسماء: {1}"],
  ["odMNama", "Nama wajib diisi", "Name is required", "الاسم مطلوب"],
  ["odMSimpanG", "Data guru tersimpan", "Teacher saved", "تم حفظ بيانات المعلم"],
  ["odMSimpanS", "Data siswa tersimpan", "Student saved", "تم حفظ بيانات الطالب"],
  ["odMGagal", "Gagal: {0}", "Failed: {0}", "فشل: {0}"],
  ["odMNonG", "Nonaktifkan guru ini? Semua jadwal mengajarnya ikut dihapus. Kalau mengajar lagi, jadwalnya harus dibuat ulang.", "Deactivate this teacher? Their whole teaching schedule is deleted too, and must be rebuilt if they return.", "إلغاء تنشيط هذا المعلم؟ سيُحذف جدول تدريسه كله، ويجب إعداده من جديد إن عاد."],
  ["odMNonGOk", "Guru dinonaktifkan dan jadwalnya dihapus", "Teacher deactivated and schedule deleted", "تم إلغاء تنشيط المعلم وحذف جدوله"],
  ["odMYaNon", "Ya, nonaktifkan", "Yes, deactivate", "نعم، ألغِ التنشيط"],
  ["odMNonS", "Nonaktifkan siswa ini? Datanya pindah ke Mutasi dan bisa diaktifkan lagi.", "Deactivate this student? The record moves to Transferred and can be reactivated.", "إلغاء تنشيط هذا الطالب؟ ينتقل سجله إلى «المنقولون» ويمكن تنشيطه لاحقًا."],
  ["odMNonN", "Nonaktifkan {0} siswa", "Deactivate {0} students", "إلغاء تنشيط {0} طلاب"],
  ["odMNonKet", "Datanya pindah ke Mutasi dan bisa diaktifkan lagi.", "Records move to Transferred and can be reactivated.", "تنتقل السجلات إلى «المنقولون» ويمكن تنشيطها لاحقًا."],
  ["odMAlasanPh", "Contoh: pindah sekolah, lulus", "Example: moved school, graduated", "مثال: انتقل إلى مدرسة أخرى، تخرّج"],
  ["odMNonSOk", "{0} siswa dinonaktifkan", "{0} students deactivated", "تم إلغاء تنشيط {0} طلاب"],
  ["odMAktif", "Aktifkan lagi siswa ini?", "Reactivate this student?", "إعادة تنشيط هذا الطالب؟"],
  ["odMAktifOk", "Siswa aktif lagi", "Student reactivated", "تمت إعادة تنشيط الطالب"],
  ["odMPilihKelas", "Pilih kelas tujuan dulu", "Choose the class first", "اختر الصف أولًا"],
  ["odMPindah", "Pindahkan {0} siswa ke {1}?", "Move {0} students to {1}?", "نقل {0} طلاب إلى {1}؟"],
  ["odMPindahOk", "{0} siswa dipindahkan ke {1}", "{0} students moved to {1}", "تم نقل {0} طلاب إلى {1}"],
  ["odMJabOk", "Jabatan baru ditambahkan", "Position added", "تمت إضافة المنصب"],
  ["odMFotoTak", "Tidak ada nama berkas yang cocok dengan nama siswa ({0} berkas)", "No file names match a student ({0} files)", "لا يوجد ملف يطابق اسم طالب ({0} ملفات)"],
  ["odMFotoSisa", "{0} berkas tidak cocok dengan siswa mana pun:", "{0} files match no student:", "{0} ملفات لا تطابق أي طالب:"],
  ["odMFotoJudul", "Unggah Foto Siswa", "Upload Student Photos", "رفع صور الطلاب"],
  ["odMFotoSiap", "{0} foto siap diunggah. Periksa dulu daftarnya.", "{0} photos ready. Check the list first.", "{0} صور جاهزة للرفع. راجع القائمة أولًا."],
  ["odMFotoBerkas", "Nama berkas", "File name", "اسم الملف"],
  ["odMFotoKol", "Foto", "Photo", "الصورة"],
  ["odMFotoYa", "Unggah {0} foto", "Upload {0} photos", "رفع {0} صور"],
  ["odMFotoMulai", "Mulai mengunggah", "Starting upload", "بدء الرفع"],
  ["odMFotoN", "{0} dari {1} foto", "{0} of {1} photos", "{0} من {1} صور"],
  ["odMFotoOk", "Selesai: {0} foto terunggah", "Done: {0} photos uploaded", "تم: رُفعت {0} صور"],
  ["odMFotoGagal", "Selesai: {0} berhasil, {1} gagal", "Done: {0} uploaded, {1} failed", "تم: نجح {0} وفشل {1}"],
  ["odMTutup", "Tutup", "Close", "إغلاق"],
  ["odPFoto", "Unggah foto khusus Admin dan Admin Pendamping", "Only Admin and Assistant Admin can upload photos", "رفع الصور للمدير ومساعد المدير فقط"],
  ["odP1", "Beri nama berkas sama dengan nama siswa di Data Siswa. Contoh: Ahmad Fauzi.jpg", "Name each file exactly like the student. Example: Ahmad Fauzi.jpg", "سمِّ كل ملف باسم الطالب كما في البيانات. مثال: Ahmad Fauzi.jpg"],
  ["odP2", "Pakai foto tegak setengah badan, wajah jelas, latar polos. JPG atau PNG.", "Use upright half-body photos with a clear face and plain background. JPG or PNG.", "استخدم صورًا عمودية نصفية بوجه واضح وخلفية سادة. JPG أو PNG."],
  ["odP3", "Tekan Pilih foto, lalu pilih banyak foto sekaligus.", "Tap Choose photo, then select many photos at once.", "اضغط «اختيار صورة» ثم حدد عدة صور معًا."],
  ["odP4", "Periksa hasil pencocokannya sebelum menyimpan.", "Check the matches before saving.", "راجع نتائج المطابقة قبل الحفظ."],
  ["odP5", "Foto siswa Putri hanya bisa dilihat Pengelola dan guru Putri.", "Photos of girl students are visible only to Management and the girls' teachers.", "صور الطالبات لا يراها إلا الإدارة ومعلمات البنات."],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const OD = { s: { v: "aktif", saring: "", cari: "", kurang: false, b: "kartu", n: 40, pilih: null, rows: null, non: null }, g: { v: "aktif", saring: "", cari: "", kurang: false, b: "kartu", n: 40, rows: null } };
const OD_IK = { wa: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.3A9 9 0 1 0 12 3z"/><path d="M8.8 8.6c0 3.4 3.2 6.6 6.6 6.6l.9-1.7-2.2-1.1-1 1a5 5 0 0 1-2.5-2.5l1-1-1.1-2.2z"/>', cek: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', silang: '<path d="M6 6l12 12M18 6 6 18"/>' };
const _odIk = (k) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OD_IK[k]}</svg>`;
const _odTgl = (iso, o = { day: "numeric", month: "long", year: "numeric" }) => (/^\d{4}-\d\d-\d\d/.test(iso || "") ? _abTgl(String(iso).slice(0, 10), o) : "");
const _odWa = (x, jn) => (jn === "g" ? [x.no_wa] : [x.no_wa_ayah, x.no_wa_ibu]).map(normalisasiNomorWa).find((w) => w.valid)?.nomor || "";
const _odNo = (n) => parseInt(String(n || "").match(/\d+/)?.[0] || "999", 10);
const _odNamaKelas = (id) => (LOOKUP.kelas || []).find((k) => k.id === id)?.nama_kelas || "";
const _odPend = (g) => (g.guru_pendidikan || []).slice().sort((a, b) => (a.urutan || 0) - (b.urutan || 0)).map((p) => [p.jenjang, p.nama_institusi].filter(Boolean).join(" ")).join(", ");
const _odKelola = (jn) => (jn === "g" ? true : dsBolehKelola());
// Kolom yang dianggap wajib; dipakai untuk "Perlu dilengkapi"
const _odKurang = (x, jn) => (jn === "g"
  ? [["odNip", x.nip_nik], ["odTglLahir", x.tanggal_lahir], ["odNoWa", _odWa(x, "g")], ["odRek", x.no_rekening], ["odPend", (x.guru_pendidikan || []).length]]
  : [["odNisn", x.nisn], ["odNik", x.nik], ["odKk", x.no_kk], ["odTglLahir", x.tanggal_lahir], ["odOrtu", x.nama_ayah || x.nama_ibu], ["odWaOrtu", _odWa(x, "s")]]).filter(([, v]) => !v).map(([k]) => t(k));
const _odRupa = (x, kls = "") => (x.foto_url ? imgFotoKecil(_abE(x.foto_url), `class="od-ft ${kls}"`) : `<span class="od-ft ${kls}" aria-hidden="true">${_abE(_inisial(x.nama))}</span>`);

function _odSaring(jn) {
  const O = OD[jn], q = O.cari.trim().toLowerCase(), aktif = O.v === "aktif", A = jn === "s" ? (aktif ? O.rows : O.non) || [] : O.rows.filter((g) => !!g.status_aktif === aktif);
  return A.filter((x) => (!O.saring || (jn === "s" ? x.kelas_id : x.jenis_guru || "dalam") === O.saring) && (!O.kurang || !aktif || _odKurang(x, jn).length)
    && (!q || (jn === "s" ? [x.nama, x.nisn, x.nis, x.nama_ayah, x.nama_ibu] : [x.nama, x.jabatan, x.no_wa, x.email]).join(" ").toLowerCase().includes(q)));
}
function _odKartu(x, jn) {
  const O = OD[jn], id = _abE(x.id), aktif = O.v === "aktif", K = aktif ? _odKurang(x, jn) : [], wa = _odWa(x, jn), nama = _abE(x.nama), wali = jn === "g" && _odNamaKelas(x.wali_kelas_id);
  const baris = jn === "s" ? `${_abE(x.kelas?.nama_kelas ? brKelasNama(x.kelas.nama_kelas) : t("odTanpaKelas"))}${x.nisn ? ` · NISN ${_abAngka(_abE(x.nisn))}` : ""}` : `<bdi>${_abE(x.jabatan ? namaJabatanTampil(x.jabatan) : labelJenisGuru(x.jenis_guru))}</bdi>`;
  const ket = !aktif ? `<em>${_abE([_odTgl(x.tanggal_mutasi), x.alasan_mutasi].filter(Boolean).join(" · ") || (jn === "g" ? labelJenisGuru(x.jenis_guru) : "-"))}</em>` : K.length ? `<em class="bd-jr">${brT("odBelum", K.length > 3 ? K.slice(0, 2).join(", ") + " +" + (K.length - 2) : K.join(", "))}</em>` : `<em class="bd-ok">${_odIk("cek")}${t("odLengkap")}</em>`;
  const cap = [wali && `<i>${_abE(brT("odWaliBadge", brKelasNama(wali)))}</i>`, jn === "g" && aktif && x.penerima_honda && `<i>${t("odHonda")}</i>`, jn === "s" && typeof dpkTanda === "function" && /belum/.test(dpkTanda(x)) && `<i class="bd-no">${t("odBlmDpk")}</i>`].filter(Boolean).join("");
  const isi = `${_odRupa(x)}<span class="od-tk"><b><bdi>${nama}</bdi></b><small>${baris}</small>${cap ? `<span class="od-cap">${cap}</span>` : ""}${ket}</span>`;
  if (O.pilih) return `<label class="od-or od-plh"><input type="checkbox" class="ds-check" value="${id}" ${O.pilih.has(x.id) ? "checked" : ""} onchange="odCentang(this)"><span class="od-isi">${isi}</span></label>`;
  return `<article class="od-or"><button type="button" class="od-isi" onclick="odProfil('${jn}','${id}')" aria-label="${_abE(brT("odLihat", x.nama))}">${isi}</button>${!aktif && _odKelola(jn) ? `<button type="button" class="bd-ak" onclick="${jn === "s" ? "aktifkanKembaliSiswa" : "aktifkanKembaliGuru"}('${id}')">${t("odAktifkan")}</button>` : aktif && wa && _odKelola(jn) ? `<a class="od-wa" href="https://wa.me/${wa}" target="_blank" rel="noopener" aria-label="${_abE(brT("odWa", x.nama))}">${_odIk("wa")}</a>` : ""}</article>`;
}
const OD_KOLOM = {
  s: [["odKelas", (x) => _abE(x.kelas?.nama_kelas ? brKelasNama(x.kelas.nama_kelas) : "")], ["odAngkatan", "angkatan"], ["odTempat", "tempat_lahir"], ["odTglLahir", (x) => _odTgl(x.tanggal_lahir)], ["odNis", "nis"], ["odNisn", "nisn"], ["odNik", "nik"], ["odKk", "no_kk"], ["odBpjs", "no_bpjs"], ["odKip", "no_kip"], ["odAsal", "sekolah_asal"], ["odAlamat", "alamat_asal"], ["odAyah", "nama_ayah"], ["odKerjaAyah", "pekerjaan_ayah"], ["odWaAyah", "no_wa_ayah"], ["odIbu", "nama_ibu"], ["odKerjaIbu", "pekerjaan_ibu"], ["odWaIbu", "no_wa_ibu"]],
  g: [["odJabatan", (x) => _abE(namaJabatanTampil(x.jabatan))], ["odJenis", (x) => labelJenisGuru(x.jenis_guru)], ["odWaliDari", (x) => { const k = _odNamaKelas(x.wali_kelas_id); return k ? _abE(brKelasNama(k)) : ""; }], ["odTempat", "tempat_lahir"], ["odTglLahir", (x) => _odTgl(x.tanggal_lahir)], ["odTmt", (x) => _odTgl(x.tmt)], ["odPend", (x) => _abE(_odPend(x))], ["odNoWa", "no_wa"], ["odEmail", "email"]],
};
const _odTabel = (L, jn) => `<div class="od-gulir" tabindex="0" role="region" aria-label="${t(jn === "s" ? "odJudulS" : "odJudulG")}"><table class="od-tb"><thead><tr><th>${t("odNama")}</th>${OD_KOLOM[jn].map(([k]) => `<th>${t(k)}</th>`).join("")}</tr></thead><tbody>${L.map((x) => `<tr><th scope="row"><button type="button" onclick="odProfil('${jn}','${_abE(x.id)}')">${_odRupa(x, "od-kc")}<bdi>${_abE(x.nama)}</bdi></button></th>${OD_KOLOM[jn].map(([, f]) => { const v = typeof f === "function" ? f(x) : _abE(x[f]); return `<td>${v ? `<bdi>${v}</bdi>` : "–"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
function _odDaftar(jn) {
  const O = OD[jn], L = _odSaring(jn), aktif = O.v === "aktif", saring = O.cari.trim() || O.saring || (O.kurang && aktif), n = O.pilih ? L.length : O.n;
  if (jn === "s" && !aktif && !O.non) return loadingHTML();
  if (!L.length) return saring ? _abKosong("kartu", t("odTiada"), t("odTiadaKet"), `<button type="button" class="btn btn-outline" onclick="odBersih('${jn}')">${t("odHapusSaring")}</button>`)
    : !aktif ? _abKosong(jn === "s" ? "topi" : "kartu", t(jn === "s" ? "odMutasiKosong" : "odNonKosong"), t(jn === "s" ? "odMutasiKosongKet" : "odNonKosongKet"))
    : _abKosong(jn === "s" ? "topi" : "kartu", t(jn === "s" ? "odKosongS" : "odKosongG"), t(jn === "s" ? "odKosongSKet" : "odKosongGKet"), _odKelola(jn) ? _odTambah(jn) : "");
  const T = L.slice(0, n);
  return (O.b === "tabel" && aktif && !O.pilih ? _odTabel(T, jn) : `<div class="od-kisi">${T.map((x) => _odKartu(x, jn)).join("")}</div>`) + (L.length > T.length ? `<div class="od-lagi"><button type="button" class="btn btn-outline" onclick="OD.${jn}.n+=80;_odIsiDaftar('${jn}')">${brT("odLagi", Math.min(80, L.length - T.length))}</button></div>` : "");
}
const _odTambah = (jn) => `<button type="button" class="btn btn-accent" onclick="${jn === "s" ? "openFormSiswa" : "openFormGuru"}(null)">${t(jn === "s" ? "odTambahS" : "odTambahG")}</button>`;
const _odAn = (img, l, a, k, bar) => `<div class="bd-an"><span class="bd-ik3">${_abImg(img)}</span><span><span class="bd-l">${l}</span><span class="bd-a">${a}</span>${bar != null ? `<span class="bd-tr"><i style="width:${bar}%"></i></span>` : ""}<span class="bd-k">${k}</span></span></div>`;
function _odAngka(jn) {
  const O = OD[jn], A = O.rows.filter((x) => jn === "s" || x.status_aktif), K = A.filter((x) => _odKurang(x, jn).length).length, p = A.length ? Math.floor(((A.length - K) / A.length) * 100) : 0;
  const kurang = `<button type="button" class="bd-an od-krg" aria-pressed="${O.kurang}" onclick="odKurangSaja('${jn}')" ${K || O.kurang ? "" : "disabled"}><span class="bd-ik3">${_abImg("nota")}</span><span><span class="bd-l">${t("odKurang")}</span><span class="bd-a">${K}</span><span class="bd-tr"><i style="width:${p}%"></i></span><span class="bd-k">${!K ? t("odLengkapSemua") : O.kurang ? t("odKurangOn") : brT("odLengkapN", p)}</span></span></button>`;
  if (jn === "g") { const W = new Set(A.map((g) => g.wali_kelas_id).filter(Boolean)).size, k = (LOOKUP.kelas || []).length; return _odAn("kartu", t("odNGuru"), A.length, brT("odNNon", O.rows.length - A.length)) + _odAn("papan", t("odNWali"), W, brT("odNWaliKet", k), k ? Math.min(100, (W / k) * 100) : 0) + _odAn("koin", t("odNHonda"), A.filter((g) => g.penerima_honda === true).length, brT("odNHondaKet", A.filter((g) => g.penerima_honda === false).length)) + kurang; }
  const nk = new Set(A.map((s) => s.kelas_id).filter(Boolean)).size, r = (a, b) => { const n = A.filter((s) => { const x = _odNo(s.kelas?.nama_kelas); return x >= a && x <= b; }).length; return [n, brT("odKelasRentang", a, b), A.length ? (n / A.length) * 100 : 0]; };
  return _odAn("topi", t("odNSiswa"), A.length, brT("odNKelas", nk)) + (STATE.ruang === "A" ? _odAn("papan", t("odNRata"), nk ? Math.round(A.length / nk) : 0, t("odNPerSiswa")) : _odAn("jurnal", t("odPaketB"), ...r(7, 9)) + _odAn("piagam", t("odPaketC"), ...r(10, 12))) + kurang;
}
function _odTab(jn) {
  const O = OD[jn], aktif = O.v === "aktif", A = jn === "s" ? (aktif ? O.rows : O.non) || [] : O.rows.filter((g) => !!g.status_aktif === aktif), H = {}; A.forEach((x) => { const k = jn === "s" ? x.kelas_id : x.jenis_guru || "dalam"; if (k) H[k] = (H[k] || 0) + 1; });
  const D = jn === "s" ? (LOOKUP.kelas || []).filter((k) => H[k.id]).sort((a, b) => dsUrutKelas(a.nama_kelas) - dsUrutKelas(b.nama_kelas)).map((k) => [k.id, brKelasNama(k.nama_kelas)]) : ["dalam", "luar", "sukarelawan", "afiliasi", "ekskul"].filter((k) => H[k]).map((k) => [k, labelJenisGuru(k)]);
  if (O.saring && !H[O.saring]) O.saring = "";
  return D.length < 2 ? "" : `<div class="jp-tab" role="group" data-gk-isi="#od-daftar-${jn}" aria-label="${t(jn === "s" ? "odKelas" : "odJenis")}">${[["", t("odSemua")], ...D].map(([k, n]) => `<button type="button" aria-pressed="${O.saring === k}" onclick="odSaring('${jn}','${_abE(k)}')">${_abE(n)}<small>${k ? H[k] : A.length}</small></button>`).join("")}</div>`;
}
function _odHonda() {
  const kol = (ya) => { const L = OD.g.rows.filter((g) => g.status_aktif && g.penerima_honda === ya).sort((a, b) => a.nama.localeCompare(b.nama)), m = ya ? "honda" : "nonhonda";
    return `<section class="bd-kt3 od-k6"><div class="bd-hd"><h2>${t(ya ? "odHondaYa" : "odHondaTidak")}</h2><span class="bd-cp">${brT("odJumlahG", L.length)}</span></div><div class="od-dua"><button type="button" class="btn btn-accent" onclick="bukaTambahGuruHonda('${m}')">${t("odTambah")}</button><button type="button" class="btn btn-outline" onclick="salinDaftarGuruHonda('${m}')" ${L.length ? "" : "disabled"}>${t("odSalin")}</button></div>${L.map((g) => `<div class="bd-tg">${_odRupa(g, "od-kc")}<div><b><bdi>${_abE(g.nama)}</bdi></b><small><bdi>${_abE(namaJabatanTampil(g.jabatan) || labelJenisGuru(g.jenis_guru))}</bdi></small></div><button type="button" class="bd-ak od-x" onclick="hapusDariDaftarHonda('${_abE(g.id)}')" aria-label="${_abE(brT("odKeluarkan", g.nama))}">${_odIk("silang")}</button></div>`).join("") || _abKosong("koin", t("odHondaKosong"), "")}</section>`; };
  return kol(true) + kol(false);
}
function _odIsi(jn) {
  const O = OD[jn]; if (O.v === "honda") return _odHonda();
  const aktif = O.v === "aktif", kosong = jn === "s" ? aktif && !O.rows.length : aktif && !O.rows.some((g) => g.status_aktif);
  if (kosong) return `<section class="bd-kt3 bd-k12">${_odDaftar(jn)}</section>`;
  return (aktif && !O.pilih ? `<section class="bd-kt3 bd-k12 od-rk">${_odAngka(jn)}</section>` : "") + `<section class="bd-kt3 bd-k12"><div class="od-tab" id="od-tab-${jn}">${_odTab(jn)}</div><div id="od-daftar-${jn}">${_odDaftar(jn)}</div></section>`;
}
function _odIsiDaftar(jn) {
  if (OD[jn].pilih) { const ada = new Set(_odSaring(jn).map((x) => x.id)); OD[jn].pilih.forEach((id) => ada.has(id) || OD[jn].pilih.delete(id)); _odPita(); } // yang tidak tampil tidak ikut diproses, jadi tidak ikut dihitung
  qs("od-daftar-" + jn).innerHTML = _odDaftar(jn); }
function _odGambar(jn) {
  const O = OD[jn], akar = _odKerangka(jn), kel = _odKelola(jn), V = jn === "s" ? [["aktif", "odAktif"], ["mutasi", "odMutasi"]] : [["aktif", "odAktif"], ["non", "odNonaktif"], ["honda", "odHonda"]];
  const ada = jn === "s" ? O.rows.length || O.v !== "aktif" : O.rows.length || O.v !== "aktif", cari = t(jn === "s" ? "odCariS" : "odCariG");
  akar.innerHTML = `<div class="jp-bar od-bar">${kel ? `<div class="bd-pl" role="group" data-gk-isi="#od-isi-${jn} > *" aria-label="${t("odTampil")}">${V.map(([v, n]) => `<button type="button" aria-pressed="${O.v === v}" onclick="odKe('${jn}','${v}')">${t(n)}</button>`).join("")}</div>` : `<span class="bd-cp">${t("odLihatSaja")}</span>`}${ada && O.v !== "honda" ? `<input type="search" class="input jp-cari" placeholder="${cari}" aria-label="${cari}" value="${_abE(O.cari)}" oninput="OD.${jn}.cari=this.value;OD.${jn}.n=40;_odIsiDaftar('${jn}')">` : ""}${kel ? `<span class="jp-aksi"><button type="button" class="btn btn-outline" onclick="odKelola('${jn}')">${t("odKelola")}</button>${ada ? _odTambah(jn).replace(">", ` aria-label="${t(jn === "s" ? "odTambahS" : "odTambahG")}"><span class="od-plus" aria-hidden="true">+</span><span class="od-tl">`).replace("</button>", "</span></button>") : ""}</span>` : ""}</div><div id="od-isi-${jn}" class="jp-isi">${_odIsi(jn)}</div>`;
  if (jn === "s") _odPita();
}
function _odKerangka(jn) { // kepala lama diganti; isian berkas (impor, foto) tetap dipakai fungsi lama
  let akar = qs("od-akar-" + jn); if (akar) return akar;
  const hal = qs(jn === "s" ? "page-data-siswa" : "page-data-guru"), berkas = [...hal.querySelectorAll("input[type=file]")]; hal.textContent = "";
  akar = document.createElement("div"); akar.id = "od-akar-" + jn; akar.className = "bd"; hal.append(akar, ...berkas); berkas.forEach((b) => (b.hidden = true));
  if (jn === "g") hal.insertAdjacentHTML("beforeend", '<input type="file" id="honda-file-input" accept=".xlsx,.xls,.csv" hidden onchange="handleImportHonda(event)">');
  return akar;
}
const _odFokus = (sel) => document.querySelector(sel)?.focus({ preventScroll: true });
function odKe(jn, v) {
  const O = OD[jn]; if (O.v === v) return; Object.assign(O, { v, saring: "", kurang: false, n: 40 }); if (O.pilih) O.pilih = null; _odGambar(jn); _odFokus(`#od-akar-${jn} .bd-pl [aria-pressed=true]`);
  if (jn === "s" && v === "mutasi" && !O.non) _odMuatMutasi();
}
async function _odMuatMutasi() {
  try { OD.s.non = await apiGetSiswaNonaktif(null); } catch (e) { console.error(e); if (OD.s.v === "mutasi") qs("od-daftar-s").innerHTML = _odGagal("s"); return; }
  if (OD.s.v === "mutasi") gkGeser(() => [qs("od-isi-s").firstElementChild], () => { qs("od-isi-s").innerHTML = _odIsi("s"); }, 0);
}
function odSaring(jn, k) { OD[jn].saring = k; OD[jn].n = 40; const w = qs("od-tab-" + jn), g = w.querySelector(".jp-tab")?.scrollLeft; w.innerHTML = _odTab(jn); const b = w.querySelector(".jp-tab"); b.scrollLeft = g; _odIsiDaftar(jn); b.querySelector("[aria-pressed=true]").focus({ preventScroll: true }); }
function odBentuk(jn) { const O = OD[jn]; if (O.v !== "aktif") { O.v = "aktif"; O.saring = ""; } O.b = O.b === "tabel" ? "kartu" : "tabel"; gkGeser(() => [qs("od-daftar-" + jn)], () => _odGambar(jn), 1); }
function _odUlangIsi(jn) { gkGeser(() => [qs("od-daftar-" + jn)], () => { const O = OD[jn]; qs("od-tab-" + jn).innerHTML = _odTab(jn); _odIsiDaftar(jn); const b = document.querySelector(`#od-akar-${jn} .od-krg`); if (b) { b.setAttribute("aria-pressed", O.kurang); const k = b.querySelector(".bd-k"); if (!b.disabled && parseInt(b.querySelector(".bd-a").textContent, 10)) k.textContent = O.kurang ? t("odKurangOn") : brT("odLengkapN", Math.floor(parseFloat(b.querySelector(".bd-tr i").style.width))); } }, 0); }
function odKurangSaja(jn) { OD[jn].kurang = !OD[jn].kurang; OD[jn].n = 40; _odUlangIsi(jn); }
function odBersih(jn) { Object.assign(OD[jn], { saring: "", cari: "", kurang: false, n: 40 }); document.querySelector(`#od-akar-${jn} .jp-cari`).value = ""; _odUlangIsi(jn); }

// Pilih beberapa siswa: id dan kelas isian sama dengan yang dibaca pindahkanKelasSiswaBulk / nonaktifkanSiswaBulk
function odPilih(on) { closeModal(); const O = OD.s; O.pilih = on ? new Set() : null; if (O.v !== "aktif") O.v = "aktif"; gkGeser(() => [qs("od-daftar-s")], () => _odGambar("s"), 0); }
function odCentang(c) { OD.s.pilih[c.checked ? "add" : "delete"](c.value); _odPita(); }
function odSemua() { const L = _odSaring("s"), P = OD.s.pilih, on = !L.every((x) => P.has(x.id)); L.forEach((x) => P[on ? "add" : "delete"](x.id)); document.querySelectorAll("#od-daftar-s .ds-check").forEach((c) => (c.checked = P.has(c.value))); _odPita(); }
function _odPita() {
  let p = qs("od-pita"); const P = OD.s.pilih; if (!P) return void p?.remove();
  if (!p) { p = document.createElement("div"); p.id = "od-pita"; p.className = "bd od-pita"; p.innerHTML = `<b><span data-angka id="od-np">0</span> ${t("odTerpilih")}</b><button type="button" class="btn btn-ghost" onclick="odSemua()">${t("odPilihSemua")}</button><select id="ds-bulk-kelas-target" class="input" aria-label="${t("odPindahKe")}"><option value="">${t("odPindahKe")}</option>${(LOOKUP.kelas || []).map((k) => `<option value="${_abE(k.id)}">${_abE(brKelasNama(k.nama_kelas))}</option>`).join("")}</select><button type="button" class="btn btn-accent od-pp" onclick="pindahkanKelasSiswaBulk()">${t("odPindah")}</button><button type="button" class="btn btn-outline jp-bahaya od-pp" onclick="nonaktifkanSiswaBulk()">${t("odNonkan")}</button><button type="button" class="btn btn-outline" onclick="odPilih(false)">${t("odSelesai")}</button>`; qs("page-data-siswa").append(p); }
  qs("od-np").textContent = P.size; p.querySelectorAll(".od-pp").forEach((b) => (b.disabled = !P.size));
}
function odKelola(jn) {
  const brs = (img, a, b, klik) => `<div class="bd-tg"><span class="bd-ik3">${_abImg(img)}</span><div><b>${t(a)}</b><small>${t(b)}</small></div><button type="button" class="bd-ak" onclick="closeModal();${klik}" aria-label="${t(a)}">${t("odBuka")}</button></div>`;
  openModal(`<h3>${t(jn === "s" ? "odKelolaS" : "odKelolaG")}</h3><div class="bd jp-kelola">${jn === "s"
    ? brs("papan", OD.s.b === "tabel" ? "odKeKartu" : "odKeTabel", OD.s.b === "tabel" ? "odKeKartuKet" : "odKeTabelKet", "odBentuk('s')") + brs("kartu", "odPilih", "odPilihKet", "odPilih(true)") + brs("data", "odImpor", "odImporSKet", "qs('siswa-file-input').click()") + brs("jurnal", "odEkspor", "odEksporKet", "eksporDataSiswaAdministrasi()") + (dsBolehFoto() ? brs("piagam", "odFoto", "odFotoKet", "dsPanduanFoto()") : "") + brs("soal", "odDapodik", "odDapodikKet", "dpkBuka()")
    : brs("jurnal", OD.g.b === "tabel" ? "odKeKartu" : "odKeTabel", OD.g.b === "tabel" ? "odKeKartuKet" : "odKeTabelKet", "odBentuk('g')") + brs("papan", "odWali", "odWaliKet", "bukaKelolaWaliKelasSemua()") + brs("data", "odImpor", "odImporGKet", "qs('guru-file-input').click()") + brs("jurnal", "odEkspor", "odEksporKet", "eksporDataGuru()") + brs("koin", "odImporHonda", "odImporHondaKet", "qs('honda-file-input').click()")}</div>`);
}

// Profil: ketuk satu orang untuk melihat semua datanya. Yang belum diisi ditandai.
function odProfil(jn, id) {
  const O = OD[jn], x = [...(O.rows || []), ...(O.non || [])].find((r) => String(r.id) === id); if (!x) return;
  if (jn === "s" && dsBolehDataAsli() && !isAdmin() && typeof _rgLog === "function") _rgLog("lihat-nik", { siswa: x.nama }); // pembukaan data asli tetap tercatat
  const G = jn === "s" ? [["odGId", ["odKelas", "odAngkatan", "odTempat", "odTglLahir", "odAsal", "odAlamat"]], ["odGDok", ["odNis", "odNisn", "odNik", "odKk", "odBpjs", "odKip"]], ["odGOrtu", ["odAyah", "odKerjaAyah", "odWaAyah", "odIbu", "odKerjaIbu", "odWaIbu"]]] : [["odGId", ["odJabatan", "odJenis", "odWaliDari", "odNip", "odTempat", "odTglLahir"]], ["odGKon", ["odNoWa", "odEmail", "odRek", "odTmt", "odAlamat", "odPend"]]];
  const C = Object.fromEntries([...OD_KOLOM[jn], ...(jn === "g" ? [["odNip", "nip_nik"], ["odRek", "no_rekening"], ["odAlamat", "alamat_domisili"]] : [])]), wa = _odWa(x, jn), kel = _odKelola(jn), aktif = O.v !== "mutasi" && x.status_aktif !== false;
  openModal(`<div class="od-kp">${_odRupa(x, "od-bs")}<div><h3><bdi>${_abE(x.nama)}</bdi></h3><small>${jn === "s" ? _abE(x.kelas?.nama_kelas ? brKelasNama(x.kelas.nama_kelas) : t("odTanpaKelas")) : `<bdi>${_abE(namaJabatanTampil(x.jabatan) || labelJenisGuru(x.jenis_guru))}</bdi>`}</small></div></div>
    <div class="od-pf">${G.map(([j, F]) => `<section><h4>${t(j)}</h4><dl>${F.map((k) => { const f = C[k], v = typeof f === "function" ? f(x) : _abE(x[f]); return `<div><dt>${t(k)}</dt><dd class="${v ? "" : "od-ksg"}">${v ? `<bdi>${v}</bdi>` : t("odTakAda")}</dd></div>`; }).join("")}</dl></section>`).join("")}</div>${jn === "s" && x._samar ? `<p class="bd-nt3">${t("odLihatSaja")}</p>` : ""}
    ${kel ? `<div class="jp-kaki">${aktif && isAdmin() ? `<button type="button" class="btn btn-outline jp-bahaya" onclick="closeModal();${jn === "s" ? "hapusSiswa" : "hapusGuru"}('${_abE(x.id)}')">${t("odNonkan")}</button>` : ""}${wa ? `<a class="btn btn-outline" href="https://wa.me/${wa}" target="_blank" rel="noopener">${t(jn === "s" ? "odWaOrtu" : "odWaGuru")}</a>` : ""}${x._samar ? "" : `<button type="button" class="btn btn-accent" onclick="odUbah('${jn}','${_abE(x.id)}')">${t("odUbah")}</button>`}</div>` : ""}`, { lebar: true });
}
function odUbah(jn, id) { const O = OD[jn], x = [...(O.rows || []), ...(O.non || [])].find((r) => String(r.id) === id); if (x) (jn === "s" ? openFormSiswa : openFormGuru)(x); }

const _odGagal = (jn) => _abKosong("data", t("odGagal"), t("abGagalKet"), `<button type="button" class="btn btn-accent" onclick="${jn === "s" ? "OD.s.v='aktif';renderDataSiswa()" : "renderDataGuru()"}">${t("abUlang")}</button>`);
async function _odMuat(jn) {
  const O = OD[jn], akar = _odKerangka(jn); if (!O.rows) akar.innerHTML = `<div class="bd-k12">${loadingHTML()}</div>`;
  try { await ensureLookups(); O.rows = await (jn === "s" ? apiGetAllSiswa(null) : apiGetAllGuru()); if (jn === "s" && O.non) O.non = O.v === "mutasi" ? await apiGetSiswaNonaktif(null) : null; }
  catch (e) { console.error(e); if (!O.rows) akar.innerHTML = `<section class="bd-kt3 bd-k12">${_odGagal(jn)}</section>`; else toast(t("odGagal"), "err"); return; }
  if (O.pilih) O.pilih = new Set([...O.pilih].filter((id) => O.rows.some((x) => x.id === id)));
  _odGambar(jn);
}
window.renderDataSiswaInit = async function () { if (typeof dpkMuatSnap === "function") await dpkMuatSnap(); return _odMuat("s"); };
window.renderDataSiswa = () => _odMuat("s");
window.renderDataGuruInit = window.renderDataGuru = () => _odMuat("g");

// Isian jabatan lama dipakai apa adanya; hanya tulisannya yang mengikuti bahasa
const _odJabAsli = _gfJabHtml;
_gfJabHtml = () => [["＋ Tambah jabatan…", "odJbTambah"], ["✎ Jabatan lain (buat baru)…", "odJbLain"], ["Belum ada jabatan — pilih dari daftar di bawah.", "odJbKosong"], ["★ menandai jabatan utama — klik label lain untuk memindahkannya.", "odJbUtama"], ["Lepas jabatan ini", "odJbLepas"], ["Nama jabatan baru, mis. Koordinator Tahfizh", "odJbPh"], [">Tambah</button>", "odTambah"], [">Batal</button>", "odBatal"]].reduce((h, [a, k]) => h.replaceAll(a, a.endsWith("</button>") ? `>${t(k)}</button>` : t(k)), _odJabAsli());
// Formulir: id kolom sama dengan yang dibaca simpanFormSiswa / simpanFormGuru
const _odF = (id, n, isi, kls = "") => `<div class="field ${kls}"><label class="form-label" for="${id}">${t(n)}</label>${isi}</div>`;
const _odI = (id, n, v, o = "", kls = "") => _odF(id, n, `<input id="${id}" class="input" value="${_abE(v)}" ${o}>`, kls);
const _odWaI = (id, n, v) => _odF(id, n, `<input id="${id}" class="input" inputmode="tel" dir="ltr" value="${_abE(v)}" oninput="_cekNomorWaInput(this)"><div class="pesan-kolom"></div>`);
const _odDg = (id, n, v, p) => _odF(id, n, `<input id="${id}" class="input" inputmode="numeric" dir="ltr" value="${_abE(v)}" oninput="_cekPanjangDigit(this,${p},'${t(n)}')"><div class="pesan-kolom"></div>`);
const _odFotoI = (p, row) => `<div class="field od-l"><div class="od-unf"><img id="${p}-foto-preview" src="${_abE(row?.foto_url)}" alt="" class="od-ft od-bs" style="${row?.foto_url ? "" : "display:none"}"><label class="btn btn-outline">${t("odUnggah")}<input type="file" id="${p}-foto" accept="image/*" hidden onchange="previewFotoInput(this,'${p}-foto-preview')"></label></div></div>`;
const _odKelasOps = (id, kosong) => `<option value="">${t(kosong)}</option>` + (LOOKUP.kelas || []).map((k) => `<option value="${_abE(k.id)}" ${k.id === id ? "selected" : ""}>${_abE(brKelasNama(k.nama_kelas))}</option>`).join("");
function _odForm(judul, langkah, simpan) {
  openModal(`<h3>${t(judul)}</h3><div class="stepper-form">${langkah.map(([j], i) => `<button type="button" class="stepper-item" data-ke="${i + 1}" onclick="odLangkah(${i + 1})" aria-label="${t(j)}"><span class="stepper-no">${i + 1}</span><span class="stepper-judul">${t(j)}</span></button>`).join("")}</div>
    <div id="od-form">${langkah.map(([, isi], i) => `<div class="langkah-form" data-langkah="${i + 1}" ${i ? "hidden" : ""}><div class="od-fm">${isi}</div></div>`).join("")}</div>
    <div class="stepper-nav"><button type="button" class="btn btn-outline" id="stepper-kembali" onclick="odLangkah(_LANGKAH_FORM-1)">${t("odKembali")}</button><button type="button" class="btn btn-outline" id="stepper-lanjut" onclick="odLangkah(_LANGKAH_FORM+1)">${t("odLanjut")}</button><button type="button" class="btn btn-accent" onclick="${simpan}">${t("odSimpan")}</button></div>`, { lebar: true });
  aturLangkahForm(1);
}
function odLangkah(n) { // salinan yang bergeser keluar harus memuat isian yang baru diketik
  const f = qs("od-form"); f.querySelectorAll("input:not([type=file]):not([type=checkbox])").forEach((i) => i.setAttribute("value", i.value)); f.querySelectorAll("select").forEach((s) => [...s.options].forEach((o) => o.toggleAttribute("selected", o.selected)));
  gkGeser(() => [f], () => aturLangkahForm(n), n > _LANGKAH_FORM ? 1 : -1);
}
window.openFormSiswa = async function (row) {
  if (!dsBolehKelola() || row?._samar) return row && (OD.s.rows ? odProfil("s", String(row.id)) : undefined);
  await ensureLookups(); const r = row || {};
  _odForm(row ? "odUbahS" : "odTambahS", [
    ["odGId", _odFotoI("sf", row) + _odI("sf-nama", "odNama", r.nama, "", "od-l") + _odF("sf-kelas", "odKelas", `<select id="sf-kelas" class="input">${_odKelasOps(row ? r.kelas_id : OD.s.saring, "odTanpaKelas")}</select>`) + _odI("sf-angkatan", "odAngkatan", r.angkatan) + _odI("sf-tempat-lahir", "odTempat", r.tempat_lahir) + _odI("sf-tgl-lahir", "odTglLahir", r.tanggal_lahir, 'type="date"')],
    ["odGDok", _odI("sf-nis", "odNis", r.nis) + _odDg("sf-nisn", "odNisn", r.nisn, 10) + _odDg("sf-nik", "odNik", r.nik, 16) + _odDg("sf-kk", "odKk", r.no_kk, 16) + _odI("sf-bpjs", "odBpjs", r.no_bpjs) + _odI("sf-kip", "odKip", r.no_kip) + _odI("sf-sekolah-asal", "odAsal", r.sekolah_asal, "", "od-l") + _odI("sf-alamat-asal", "odAlamat", r.alamat_asal, "", "od-l")],
    ["odGOrtu", _odI("sf-ayah", "odAyah", r.nama_ayah) + _odI("sf-pekerjaan-ayah", "odKerjaAyah", r.pekerjaan_ayah) + _odWaI("sf-wa-ayah", "odWaAyah", r.no_wa_ayah) + "<span class='od-sp'></span>" + _odI("sf-ibu", "odIbu", r.nama_ibu) + _odI("sf-pekerjaan-ibu", "odKerjaIbu", r.pekerjaan_ibu) + _odWaI("sf-wa-ibu", "odWaIbu", r.no_wa_ibu)],
  ], `simpanFormSiswa('${_abE(r.id)}')`);
};
window.openFormGuru = async function (row) {
  await ensureLookups(); const r = row || {}; let pend = []; if (r.id) { try { pend = await apiGetPendidikanGuru(r.id); } catch (e) { toast(t("odGagal"), "err"); return; } } // tanpa riwayat lama, simpan bisa menimpanya kosong
  _gfJabInit(row);
  _odForm(row ? "odUbahG" : "odTambahG", [
    ["odGId", _odFotoI("gf", row) + _odI("gf-nama", "odNama", r.nama, "", "od-l") + _odI("gf-nik", "odNip", r.nip_nik, 'dir="ltr"') + _odF("gf-jenis", "odJenis", `<select id="gf-jenis" class="input">${["dalam", "luar", "sukarelawan", "afiliasi", "ekskul"].map((j) => `<option value="${j}" ${(r.jenis_guru || "dalam") === j ? "selected" : ""}>${labelJenisGuru(j)}</option>`).join("")}</select>`) + `<div class="field od-l"><span class="form-label">${t("odJabatan")}</span><div id="gf-jabatan-list" class="jab-kotak">${_gfJabHtml()}</div></div><label class="od-l od-ck"><input type="checkbox" id="gf-honda" ${r.penerima_honda ? "checked" : ""}> ${t("odHondaCek")}</label>`],
    ["odGKon", _odI("gf-tempat-lahir", "odTempat", r.tempat_lahir) + _odI("gf-tgl-lahir", "odTglLahir", r.tanggal_lahir, 'type="date"') + _odWaI("gf-wa", "odNoWa", r.no_wa) + _odI("gf-email", "odEmail", r.email, 'type="email" dir="ltr"') + _odI("gf-rekening", "odRek", r.no_rekening) + _odI("gf-tmt", "odTmt", r.tmt, 'type="date"') + _odI("gf-alamat", "odAlamat", r.alamat_domisili, "", "od-l") + _odF("gf-wali-kelas", "odWaliDari", `<select id="gf-wali-kelas" class="input">${_odKelasOps(r.wali_kelas_id, "odBukanWali")}</select><small>${t("odWaliForm")}</small>`, "od-l")],
    ["odGPend", `<div class="od-l"><div id="gf-pendidikan-list">${pend.map((p) => barisPendidikanHtml(p)).join("")}</div><button type="button" class="btn btn-outline" onclick="tambahBarisPendidikan()">${t("odTambahPend")}</button></div>`],
  ], `simpanFormGuru('${_abE(r.id)}')`);
};
