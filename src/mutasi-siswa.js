// ============================================================
//  MUTASI SISWA — siswa pindahan masuk & siswa keluar (Ruang Pengelola › Data)
//  • Satu proses per siswa, 5 tahap:
//      Masuk : Permohonan → Surat Bersedia Menerima → Berkas → Masuk Data Siswa → Dapodik
//      Keluar: Permohonan → Surat Keterangan Pindah → Rapor & Berkas → Nonaktifkan di Data Siswa → Dapodik
//  • Data: kv "mutasi:siswa" (ruang Pengelola) → { kasus: { id: {...} } }. Lewat _kvGabung (tambal, tidak menimpa).
//  • Surat dibuat lewat formulir surat pindahan (src/surat-pindahan.js) dan tercatat di Arsip Surat dengan nomor baku.
//    Surat pindahan di Arsip yang belum punya proses ikut tampil di sini (mulai di tahap Berkas) — tersimpan saat pertama diproses.
//  • Masuk Data Siswa = baris baru di tabel siswa jenjang tujuan; Keluar = status_aktif false + tanggal & alasan mutasi
//    (Buku Induk membacanya). Siswa tidak pernah dihapus. Tulis lintas ruang memakai supaSemua + ruang_id.
//  • Berkas pindaian ke Arsip Drive: "15 Mutasi Siswa" › Siswa Masuk / Siswa Keluar › tahun.
// ============================================================
Object.assign(I18N.id, {
  mtsTakBerubah: "Data siswa tidak berubah. Mungkin tidak ada izin untuk jenjang ini, atau siswa sudah tidak ada.", mtsJudul: "Mutasi Siswa", mtsMemuat: "Memuat mutasi siswa…", mtsGagal: "Gagal", mtsHanya: "Mutasi Siswa hanya untuk Kepala PKBM, Sekretaris PKBM, dan Admin Dapodik yang terdaftar di ruang Kantor PKBM",
  mtsMasuk: "Masuk", mtsKeluar: "Keluar", mtsCari: "Cari nama, NISN, sekolah, kelas…", mtsKelola: "Kelola", mtsBaruMasuk: "+ Siswa Pindahan Masuk", mtsBaruKeluar: "+ Catat Siswa Keluar",
  mtsNMasuk: "Masuk bulan ini", mtsNKeluar: "Keluar bulan ini", mtsNProses: "Masih diproses", mtsNProsesK: "Belum sampai tahap akhir", mtsNSelesai: "Selesai tahun {0}", mtsNSemua: "Semua beres",
  mtsTahapN: "Tahap {0} dari {1}", mtsSelesai: "Selesai", mtsBerikut: "Berikutnya: {0}", mtsLanjut: "Lanjutkan", mtsLihat: "Lihat", mtsSekarang: "Sekarang", mtsMenunggu: "Menunggu tahap sebelumnya.",
  mtsDari: "dari {0}", mtsKe: "ke {0}", mtsDariArsip: "dari Arsip Surat",
  mtsKosongMasuk: "Belum ada siswa pindahan masuk.", mtsKosongKeluar: "Belum ada siswa yang keluar.", mtsTakAda: "Tidak ada yang cocok dengan “{0}”.", mtsHapusCari: "Hapus pencarian",
  mtsT_mohon: "Permohonan", mtsT_surat: "Surat Bersedia Menerima", mtsT_berkas: "Berkas", mtsT_data: "Masuk Data Siswa", mtsT_dapodik: "Dapodik",
  mtsT_suratK: "Surat Pindah Sekolah", mtsT_berkasK: "Rapor & Berkas", mtsT_nonaktif: "Nonaktifkan di Data Siswa", mtsT_dapodikK: "Dapodik",
  mtsK_mohon: "Data calon siswa dan wali dicatat.", mtsK_surat: "Surat untuk sekolah asal, nomor baku tercatat di Arsip Surat.", mtsK_berkas: "Kelengkapan dari sekolah asal dan wali. Tidak semua wajib.",
  mtsK_data: "Siswa terdaftar di jenjang dan kelasnya, lalu ikut Buku Induk.", mtsK_dapodik: "Admin Dapodik menarik data siswa dari sekolah asal.",
  mtsK_mohonK: "Wali mengajukan pindah; sekolah tujuan dan alasan dicatat.", mtsK_suratK: "Surat keluar berkop PKBM, nomor baku tercatat di Arsip Surat.", mtsK_berkasK: "Rapor dan berkas siswa diserahkan ke wali.",
  mtsK_nonaktif: "Status siswa menjadi tidak aktif dengan tanggal dan alasan; tercatat di Buku Induk. Tidak dihapus.", mtsK_dapodikK: "Admin Dapodik mengeluarkan siswa (mutasi keluar) di Dapodik.",
  mtsB_pindah: "Surat pindah dari sekolah asal", mtsB_rapor: "Rapor terakhir", mtsB_kk: "Kartu Keluarga", mtsB_akta: "Akta kelahiran", mtsB_nisn: "Surat keterangan NISN / Dapodik", mtsB_foto: "Pas foto",
  mtsB_raporAsli: "Rapor asli", mtsB_ijazah: "Ijazah / STTB (bila ada)", mtsB_terima: "Tanda terima dari wali",
  mtsUbahData: "Ubah data", mtsWali: "Wali", mtsBelumDiisi: "belum diisi", mtsNomor: "Nomor", mtsDiArsip: "tercatat di Arsip Surat", mtsCetakUlang: "Cetak ulang", mtsBukaArsip: "Buka di Arsip Surat",
  mtsBuatSuratM: "Buat Surat Bersedia Menerima", mtsBuatSuratK: "Buat Surat Pindah Sekolah", mtsSuratK: "Isian dari Permohonan langsung terbawa ke surat. Tanda tangan dan stempel bisa dari aplikasi.",
  mtsUnggah: "Unggah", mtsUnggahL: "Unggah pindaian {0}", mtsLihatB: "Lihat {0}", mtsBerkasLanjut: "Lanjut ke tahap berikutnya", mtsMengunggah: "Mengunggah…", mtsTerunggah: "Berkas tersimpan di Arsip Drive",
  mtsKelasTujuan: "Kelas tujuan", mtsPilihKelas: "— pilih kelas —", mtsPilihKelasDulu: "Pilih dulu kelas tujuannya", mtsMasukkan: "Masukkan ke Data Siswa",
  mtsMasukK: "Satu tombol: siswa dibuat di Data Siswa dengan data dari Permohonan.", mtsMasukYa: "Masukkan {0} ke Data Siswa {1}?", mtsMasukJadi: "{0} sudah masuk Data Siswa",
  mtsSudahAda: "{0} dengan NISN ini sudah ada di Data Siswa, jadi disambungkan saja (tidak dibuat ganda).", mtsTerdaftar: "Terdaftar di Data Siswa {0}.",
  mtsNonaktifkan: "Nonaktifkan siswa", mtsNonaktifYa: "Nonaktifkan {0}? Riwayat nilai dan absen tetap tersimpan.", mtsNonaktifJadi: "{0} dinonaktifkan", mtsTakAktifSejak: "Tidak aktif sejak {0}. Alasan: {1}",
  mtsTanpaSiswa: "Siswa ini belum tersambung ke Data Siswa. Ubah data lalu pilih siswanya.",
  mtsDapodikM: "Tugas Admin Dapodik: tarik data siswa dari sekolah asal (NISN {0}).", mtsDapodikK2: "Tugas Admin Dapodik: keluarkan siswa dengan jenis mutasi keluar.", mtsDapodikTandai: "Tandai selesai di Dapodik",
  mtsDapodikJadi: "Selesai di Dapodik ({0}).", mtsProsesSelesai: "Proses {0} selesai",
  mtsUbahSurat: "Ubah surat (nomor tetap)", mtsHapus: "Hapus", mtsHapusYa: "Hapus proses {0} beserta suratnya ({1})?", mtsHapusHanya: "Hanya Admin utama yang bisa menghapus",
  mtsBatalkan: "Batalkan proses", mtsBatalYa: "Batalkan proses {0}? Surat yang sudah dibuat ditandai Batal di Arsip Surat. Data Siswa tidak diubah.", mtsDibatalkan: "Proses {0} dibatalkan", mtsTutup: "Tutup",
  mtsFormMasuk: "Siswa Pindahan Masuk", mtsFormKeluar: "Catat Siswa Keluar", mtsFormSub: "Tahap 1 · Permohonan",
  mtsNama: "Nama lengkap", mtsNisn: "NISN", mtsJk: "Jenis kelamin", mtsL: "Laki-laki", mtsP: "Perempuan", mtsAsal: "Sekolah asal", mtsTujuan: "Sekolah tujuan", mtsAlasan: "Alasan pindah",
  mtsTempat: "Tempat lahir", mtsTglLahir: "Tanggal lahir", mtsAyah: "Nama ayah", mtsIbu: "Nama ibu kandung", mtsAlamat: "Alamat", mtsNamaWali: "Nama wali", mtsHp: "No. HP wali",
  mtsTglMasuk: "Tanggal masuk", mtsTglKeluar: "Tanggal keluar", mtsPilihSiswa: "Pilih siswa aktif", mtsCariSiswa: "Ketik nama atau NISN siswa…", mtsMemuatSiswa: "Memuat daftar siswa…", mtsSiswaTerpilih: "Siswa terpilih",
  mtsWajib: "Isi dulu: {0}", mtsInfoMasuk: "Hanya nama dan kelas tujuan yang wajib. Data lain bisa dilengkapi nanti.", mtsInfoKeluar: "Siswa tidak dihapus. Di tahap 4 statusnya menjadi tidak aktif dan tercatat di Buku Induk.",
  mtsBatal: "Batal", mtsSimpan: "Simpan & lanjut", mtsTersimpan: "Tersimpan",
  mtsKelolaJudul: "Kelola Mutasi Siswa", mtsUnduh: "Unduh rekap mutasi (Excel)", mtsUnduhK: "Siswa masuk dan keluar beserta tahapnya, untuk laporan Dapodik dan BOSP.", mtsFolder: "Folder berkas di Drive",
  mtsAkses: "Yang bisa memproses: Kepala PKBM, Sekretaris PKBM, dan Admin Dapodik (diatur di Kantor PKBM › Atur Petugas), serta Admin.", mtsKelasN: "Kelas {0}", mtsJenjangA: "Paket A", mtsJenjangPa: "Paket B & C Putra", mtsJenjangPi: "Paket B & C Putri",
});
Object.assign(I18N.en, {
  mtsTakBerubah: "Student data was not changed. You may lack permission for this level, or the student no longer exists.", mtsJudul: "Student Transfers", mtsMemuat: "Loading student transfers…", mtsGagal: "Failed", mtsHanya: "Student Transfers are only for the PKBM Head, PKBM Secretary, and Dapodik admin registered in the PKBM Office room",
  mtsMasuk: "Incoming", mtsKeluar: "Outgoing", mtsCari: "Search name, NISN, school, class…", mtsKelola: "Manage", mtsBaruMasuk: "+ Incoming Transfer", mtsBaruKeluar: "+ Record Student Leaving",
  mtsNMasuk: "In this month", mtsNKeluar: "Out this month", mtsNProses: "In progress", mtsNProsesK: "Not at the final step yet", mtsNSelesai: "Completed in {0}", mtsNSemua: "All done",
  mtsTahapN: "Step {0} of {1}", mtsSelesai: "Done", mtsBerikut: "Next: {0}", mtsLanjut: "Continue", mtsLihat: "View", mtsSekarang: "Now", mtsMenunggu: "Waiting for the previous step.",
  mtsDari: "from {0}", mtsKe: "to {0}", mtsDariArsip: "from Letter Archive",
  mtsKosongMasuk: "No incoming transfer students yet.", mtsKosongKeluar: "No students have left yet.", mtsTakAda: "Nothing matches “{0}”.", mtsHapusCari: "Clear search",
  mtsT_mohon: "Request", mtsT_surat: "Acceptance Letter", mtsT_berkas: "Documents", mtsT_data: "Add to Student Data", mtsT_dapodik: "Dapodik",
  mtsT_suratK: "School Transfer Letter", mtsT_berkasK: "Report & Documents", mtsT_nonaktif: "Deactivate in Student Data", mtsT_dapodikK: "Dapodik",
  mtsK_mohon: "Student and guardian details are recorded.", mtsK_surat: "Letter to the previous school; the standard number is recorded in the Letter Archive.", mtsK_berkas: "Documents from the previous school and guardian. Not all are required.",
  mtsK_data: "The student is enrolled in the level and class, then appears in the Master Register.", mtsK_dapodik: "The Dapodik admin pulls the student record from the previous school.",
  mtsK_mohonK: "The guardian requests a transfer; destination school and reason are recorded.", mtsK_suratK: "Outgoing letter with the PKBM letterhead; the standard number is recorded in the Letter Archive.", mtsK_berkasK: "Report and documents are handed to the guardian.",
  mtsK_nonaktif: "The student becomes inactive with a date and reason, recorded in the Master Register. Never deleted.", mtsK_dapodikK: "The Dapodik admin records the outgoing transfer in Dapodik.",
  mtsB_pindah: "Transfer letter from previous school", mtsB_rapor: "Latest report card", mtsB_kk: "Family card (KK)", mtsB_akta: "Birth certificate", mtsB_nisn: "NISN / Dapodik statement", mtsB_foto: "Passport photo",
  mtsB_raporAsli: "Original report card", mtsB_ijazah: "Certificate (if any)", mtsB_terima: "Guardian's receipt",
  mtsUbahData: "Edit details", mtsWali: "Guardian", mtsBelumDiisi: "not filled in", mtsNomor: "Number", mtsDiArsip: "recorded in the Letter Archive", mtsCetakUlang: "Reprint", mtsBukaArsip: "Open in Letter Archive",
  mtsBuatSuratM: "Create Acceptance Letter", mtsBuatSuratK: "Create School Transfer Letter", mtsSuratK: "Request details carry over to the letter. Signature and stamp can come from the app.",
  mtsUnggah: "Upload", mtsUnggahL: "Upload scan of {0}", mtsLihatB: "View {0}", mtsBerkasLanjut: "Go to the next step", mtsMengunggah: "Uploading…", mtsTerunggah: "File saved to Drive archive",
  mtsKelasTujuan: "Destination class", mtsPilihKelas: "— choose class —", mtsPilihKelasDulu: "Choose the destination class first", mtsMasukkan: "Add to Student Data",
  mtsMasukK: "One button: the student is created in Student Data with the request details.", mtsMasukYa: "Add {0} to Student Data {1}?", mtsMasukJadi: "{0} added to Student Data",
  mtsSudahAda: "{0} with this NISN already exists in Student Data, so it is linked instead (no duplicate).", mtsTerdaftar: "Enrolled in Student Data {0}.",
  mtsNonaktifkan: "Deactivate student", mtsNonaktifYa: "Deactivate {0}? Grades and attendance history are kept.", mtsNonaktifJadi: "{0} deactivated", mtsTakAktifSejak: "Inactive since {0}. Reason: {1}",
  mtsTanpaSiswa: "This student is not linked to Student Data yet. Edit details and choose the student.",
  mtsDapodikM: "Dapodik admin task: pull the student record from the previous school (NISN {0}).", mtsDapodikK2: "Dapodik admin task: remove the student as an outgoing transfer.", mtsDapodikTandai: "Mark done in Dapodik",
  mtsDapodikJadi: "Done in Dapodik ({0}).", mtsProsesSelesai: "{0}'s process is complete",
  mtsUbahSurat: "Edit letter (same number)", mtsHapus: "Delete", mtsHapusYa: "Delete the process for {0} and its letter ({1})?", mtsHapusHanya: "Only the main Admin can delete",
  mtsBatalkan: "Cancel process", mtsBatalYa: "Cancel {0}'s process? Letters already made are marked Void in the Letter Archive. Student Data is not changed.", mtsDibatalkan: "{0}'s process cancelled", mtsTutup: "Close",
  mtsFormMasuk: "Incoming Transfer Student", mtsFormKeluar: "Record Student Leaving", mtsFormSub: "Step 1 · Request",
  mtsNama: "Full name", mtsNisn: "NISN", mtsJk: "Gender", mtsL: "Male", mtsP: "Female", mtsAsal: "Previous school", mtsTujuan: "Destination school", mtsAlasan: "Reason for transfer",
  mtsTempat: "Place of birth", mtsTglLahir: "Date of birth", mtsAyah: "Father's name", mtsIbu: "Mother's name", mtsAlamat: "Address", mtsNamaWali: "Guardian name", mtsHp: "Guardian phone",
  mtsTglMasuk: "Entry date", mtsTglKeluar: "Leaving date", mtsPilihSiswa: "Choose an active student", mtsCariSiswa: "Type a student's name or NISN…", mtsMemuatSiswa: "Loading students…", mtsSiswaTerpilih: "Selected student",
  mtsWajib: "Please fill in: {0}", mtsInfoMasuk: "Only name and destination class are required. Other details can be added later.", mtsInfoKeluar: "The student is never deleted. At step 4 they become inactive and are recorded in the Master Register.",
  mtsBatal: "Cancel", mtsSimpan: "Save & continue", mtsTersimpan: "Saved",
  mtsKelolaJudul: "Manage Student Transfers", mtsUnduh: "Download transfer summary (Excel)", mtsUnduhK: "Incoming and outgoing students with their steps, for Dapodik and BOSP reports.", mtsFolder: "Documents folder in Drive",
  mtsAkses: "Who can process: PKBM Head, PKBM Secretary, and Dapodik admin (set in PKBM Office › Staff settings), plus Admin.", mtsKelasN: "Grade {0}", mtsJenjangA: "Package A", mtsJenjangPa: "Package B & C Boys", mtsJenjangPi: "Package B & C Girls",
});
Object.assign(I18N.ar, {
  mtsTakBerubah: "لم تتغير بيانات الطالب؛ ربما لا توجد صلاحية لهذه المرحلة، أو أن الطالب لم يعد موجودًا.", mtsJudul: "انتقال الطلاب", mtsMemuat: "جارٍ تحميل انتقالات الطلاب…", mtsGagal: "تعذّر", mtsHanya: "انتقال الطلاب متاح لرئيس المركز وسكرتيره ومسؤول داپوديك المسجَّلين في مكتب المركز فقط",
  mtsMasuk: "الوافدون", mtsKeluar: "المغادرون", mtsCari: "ابحث بالاسم أو NISN أو المدرسة أو الصف…", mtsKelola: "إدارة", mtsBaruMasuk: "+ طالب منقول وافد", mtsBaruKeluar: "+ تسجيل طالب مغادر",
  mtsNMasuk: "الوافدون هذا الشهر", mtsNKeluar: "المغادرون هذا الشهر", mtsNProses: "قيد المعالجة", mtsNProsesK: "لم تصل إلى المرحلة الأخيرة", mtsNSelesai: "اكتملت في {0}", mtsNSemua: "كلها مكتملة",
  mtsTahapN: "المرحلة {0} من {1}", mtsSelesai: "مكتمل", mtsBerikut: "التالي: {0}", mtsLanjut: "متابعة", mtsLihat: "عرض", mtsSekarang: "الآن", mtsMenunggu: "بانتظار المرحلة السابقة.",
  mtsDari: "من {0}", mtsKe: "إلى {0}", mtsDariArsip: "من أرشيف الرسائل",
  mtsKosongMasuk: "لا يوجد طلاب منقولون وافدون بعد.", mtsKosongKeluar: "لم يغادر أي طالب بعد.", mtsTakAda: "لا نتائج مطابقة لـ «{0}».", mtsHapusCari: "مسح البحث",
  mtsT_mohon: "الطلب", mtsT_surat: "رسالة الموافقة على القبول", mtsT_berkas: "الوثائق", mtsT_data: "الإضافة إلى بيانات الطلاب", mtsT_dapodik: "داپوديك",
  mtsT_suratK: "شهادة الانتقال", mtsT_berkasK: "الشهادة الدراسية والوثائق", mtsT_nonaktif: "إيقاف القيد في بيانات الطلاب", mtsT_dapodikK: "داپوديك",
  mtsK_mohon: "تُسجَّل بيانات الطالب وولي الأمر.", mtsK_surat: "رسالة إلى المدرسة السابقة، ويُسجَّل رقمها المعتمد في أرشيف الرسائل.", mtsK_berkas: "وثائق من المدرسة السابقة وولي الأمر، وليست كلها إلزامية.",
  mtsK_data: "يُقيَّد الطالب في المرحلة والصف، ثم يظهر في سجل القيد العام.", mtsK_dapodik: "يسحب مسؤول داپوديك بيانات الطالب من المدرسة السابقة.",
  mtsK_mohonK: "يطلب ولي الأمر الانتقال، وتُسجَّل المدرسة المنتقَل إليها والسبب.", mtsK_suratK: "رسالة صادرة بترويسة المركز، ويُسجَّل رقمها المعتمد في أرشيف الرسائل.", mtsK_berkasK: "تُسلَّم الشهادة والوثائق إلى ولي الأمر.",
  mtsK_nonaktif: "يصبح الطالب غير نشط مع التاريخ والسبب، ويُسجَّل في سجل القيد. لا يُحذف أبدًا.", mtsK_dapodikK: "يسجّل مسؤول داپوديك انتقال الطالب إلى خارج المركز.",
  mtsB_pindah: "رسالة الانتقال من المدرسة السابقة", mtsB_rapor: "آخر شهادة دراسية", mtsB_kk: "بطاقة العائلة", mtsB_akta: "شهادة الميلاد", mtsB_nisn: "إفادة NISN / داپوديك", mtsB_foto: "صورة شخصية",
  mtsB_raporAsli: "الشهادة الدراسية الأصلية", mtsB_ijazah: "شهادة التخرج (إن وجدت)", mtsB_terima: "إيصال استلام من ولي الأمر",
  mtsUbahData: "تعديل البيانات", mtsWali: "ولي الأمر", mtsBelumDiisi: "غير مُدخل", mtsNomor: "الرقم", mtsDiArsip: "مسجَّل في أرشيف الرسائل", mtsCetakUlang: "إعادة الطباعة", mtsBukaArsip: "فتح في أرشيف الرسائل",
  mtsBuatSuratM: "إنشاء رسالة الموافقة على القبول", mtsBuatSuratK: "إنشاء شهادة الانتقال", mtsSuratK: "تنتقل بيانات الطلب إلى الرسالة مباشرة، ويمكن إضافة التوقيع والختم من التطبيق.",
  mtsUnggah: "رفع", mtsUnggahL: "رفع نسخة {0}", mtsLihatB: "عرض {0}", mtsBerkasLanjut: "الانتقال إلى المرحلة التالية", mtsMengunggah: "جارٍ الرفع…", mtsTerunggah: "حُفظ الملف في أرشيف Drive",
  mtsKelasTujuan: "الصف المقصود", mtsPilihKelas: "— اختر الصف —", mtsPilihKelasDulu: "اختر الصف المقصود أولًا", mtsMasukkan: "الإضافة إلى بيانات الطلاب",
  mtsMasukK: "بزر واحد يُنشأ الطالب في بيانات الطلاب ببيانات الطلب.", mtsMasukYa: "إضافة {0} إلى بيانات طلاب {1}؟", mtsMasukJadi: "أُضيف {0} إلى بيانات الطلاب",
  mtsSudahAda: "{0} بهذا الرقم NISN موجود في بيانات الطلاب، فرُبط به دون تكرار.", mtsTerdaftar: "مقيَّد في بيانات طلاب {0}.",
  mtsNonaktifkan: "إيقاف قيد الطالب", mtsNonaktifYa: "إيقاف قيد {0}؟ يبقى سجل الدرجات والحضور محفوظًا.", mtsNonaktifJadi: "أُوقف قيد {0}", mtsTakAktifSejak: "غير نشط منذ {0}. السبب: {1}",
  mtsTanpaSiswa: "هذا الطالب غير مرتبط ببيانات الطلاب بعد. عدّل البيانات واختر الطالب.",
  mtsDapodikM: "مهمة مسؤول داپوديك: سحب بيانات الطالب من المدرسة السابقة (NISN {0}).", mtsDapodikK2: "مهمة مسؤول داپوديك: إخراج الطالب بنوع انتقال إلى الخارج.", mtsDapodikTandai: "تعليم الإنجاز في داپوديك",
  mtsDapodikJadi: "أُنجز في داپوديك ({0}).", mtsProsesSelesai: "اكتملت معاملة {0}",
  mtsUbahSurat: "تعديل الرسالة (بالرقم نفسه)", mtsHapus: "حذف", mtsHapusYa: "حذف معاملة {0} مع رسالتها ({1})؟", mtsHapusHanya: "الحذف متاح للمشرف الرئيسي فقط",
  mtsBatalkan: "إلغاء المعاملة", mtsBatalYa: "إلغاء معاملة {0}؟ تُعلَّم الرسائل المنشأة بالإلغاء في أرشيف الرسائل، ولا تتغير بيانات الطلاب.", mtsDibatalkan: "أُلغيت معاملة {0}", mtsTutup: "إغلاق",
  mtsFormMasuk: "طالب منقول وافد", mtsFormKeluar: "تسجيل طالب مغادر", mtsFormSub: "المرحلة 1 · الطلب",
  mtsNama: "الاسم الكامل", mtsNisn: "رقم NISN", mtsJk: "الجنس", mtsL: "ذكر", mtsP: "أنثى", mtsAsal: "المدرسة السابقة", mtsTujuan: "المدرسة المنتقَل إليها", mtsAlasan: "سبب الانتقال",
  mtsTempat: "مكان الميلاد", mtsTglLahir: "تاريخ الميلاد", mtsAyah: "اسم الأب", mtsIbu: "اسم الأم", mtsAlamat: "العنوان", mtsNamaWali: "اسم ولي الأمر", mtsHp: "هاتف ولي الأمر",
  mtsTglMasuk: "تاريخ الالتحاق", mtsTglKeluar: "تاريخ المغادرة", mtsPilihSiswa: "اختر طالبًا نشطًا", mtsCariSiswa: "اكتب اسم الطالب أو رقم NISN…", mtsMemuatSiswa: "جارٍ تحميل الطلاب…", mtsSiswaTerpilih: "الطالب المختار",
  mtsWajib: "يرجى تعبئة: {0}", mtsInfoMasuk: "الاسم والصف المقصود فقط إلزاميان، ويمكن إكمال البقية لاحقًا.", mtsInfoKeluar: "لا يُحذف الطالب أبدًا؛ في المرحلة 4 يصبح غير نشط ويُسجَّل في سجل القيد.",
  mtsBatal: "إلغاء", mtsSimpan: "حفظ ومتابعة", mtsTersimpan: "تم الحفظ",
  mtsKelolaJudul: "إدارة انتقال الطلاب", mtsUnduh: "تنزيل ملخص الانتقالات (Excel)", mtsUnduhK: "الطلاب الوافدون والمغادرون مع مراحلهم، لتقارير داپوديك وBOSP.", mtsFolder: "مجلد الوثائق في Drive",
  mtsAkses: "يعالجها: رئيس المركز وسكرتيره ومسؤول داپوديك (يُحدَّدون في مكتب المركز › إعداد الموظفين)، والمشرف العام.", mtsKelasN: "الصف {0}", mtsJenjangA: "الحزمة أ", mtsJenjangPa: "الحزمة ب وج (بنين)", mtsJenjangPi: "الحزمة ب وج (بنات)",
});

const MTS_KUNCI = "mutasi:siswa";
const MTS = { d: null, tab: "masuk", cari: "", kelas: null, siswa: null, buka: null, bhs: "", pilih: null };
const MTS_TAHAP = { masuk: ["mohon", "surat", "berkas", "data", "dapodik"], keluar: ["mohon", "suratK", "berkasK", "nonaktif", "dapodikK"] };
const MTS_BERKAS = { masuk: ["pindah", "rapor", "kk", "akta", "nisn", "foto"], keluar: ["raporAsli", "ijazah", "terima"] };
const _mtsE = (s) => escapeHtml(s == null ? "" : String(s));
const _mtsHari = () => (typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10));
const _mtsTgl = (iso) => { if (!iso) return ""; const d = new Date(String(iso).slice(0, 10) + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString(typeof brLokal === "function" ? brLokal() : "id-ID", { day: "numeric", month: "long", year: "numeric" }); };
const _mtsBulan = (ym) => new Date(ym + "-01T00:00:00").toLocaleDateString(typeof brLokal === "function" ? brLokal() : "id-ID", { month: "long", year: "numeric" });
const _mtsJenjang = (r) => (r ? t("mtsJenjang" + r) : "");
const _mtsTingkat = (nama) => { const m = String(nama || "").match(/\d+/); return m ? +m[0] : 0; };
const _mtsRomawi = (n) => (typeof SPD_ROMAWI !== "undefined" && n ? SPD_ROMAWI[n - 1] : String(n || ""));
const _mtsKelasTeks = (k) => [k.kelasNama || (k.tingkat ? brT("mtsKelasN", _mtsRomawi(k.tingkat)) : ""), _mtsJenjang(k.ruang)].filter(Boolean).join(" · ");
const _mtsSelesai = (k) => (k.tahap || 0) >= 5;

// ── Data ──
async function mtsMuat() {
  const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", MTS_KUNCI).maybeSingle();
  if (r.error) throw r.error; MTS.d = (r.data && r.data.nilai) || {};
}
async function mtsTulis(pot) {
  try { const n = await _kvGabung(MTS_KUNCI, pot); MTS.d = n && Object.keys(n).length ? n : { ...(MTS.d || {}), ...pot }; return true; }
  catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); return false; }
}
// isian proses dari surat pindah di Arsip (untuk proses maya, dan memulihkan proses yang datanya terhapus)
function _mtsDariArsip(aid, v) {
  const d = v.d || {}, kl = +d.sKelas || 0;
  return { arah: v.jenis === "pindahKeluar" ? "keluar" : "masuk", nama: d.sNama || "", nisn: d.sNisn || "", jk: d.sJk || "", tingkat: kl,
    ruang: d.sRuang || (!kl ? "" : kl <= 6 ? "A" : d.sJk === "Laki-laki" ? "Pa" : d.sJk === "Perempuan" ? "Pi" : ""), siswaId: d.siswaId || "",
    sekolah: d.sAsal || "", alasan: d.sAlasan || "", tempat: d.sTempat || "", tglLahir: d.sTgl || "", ayah: d.sAyah || "", ibu: d.sIbu || "", alamat: d.sAlamat || "",
    wali: d.wNama || "", tgl: v.tgl || "", suratId: aid, suratNomor: v.nomor };
}
// proses tersimpan + surat pindahan di Arsip yang belum punya proses (maya, id "a-<id arsip>")
function mtsList() {
  const ak = ((ASR.d || {}).keluar) || {};
  const K = Object.entries(((MTS.d || {}).kasus) || {}).filter(([, v]) => v && !v.batal).map(([id, v]) => {
    const s = v.suratId && ak[v.suratId];
    return !v.arah && s ? { id, ..._mtsDariArsip(v.suratId, s), ...v, pulih: true } : { id, ...v }; // data lama yang terhapus diambil lagi dari suratnya
  }).filter((k) => k.arah);
  const pakai = new Set(Object.values(((MTS.d || {}).kasus) || {}).filter(Boolean).map((k) => k.suratId).filter(Boolean)), btl = ((ASR.d || {}).batal) || {};
  Object.entries(ak).forEach(([aid, v]) => {
    if (!v || pakai.has(aid) || btl[aid] || (v.jenis !== "pindahan" && v.jenis !== "pindahKeluar")) return;
    K.push({ id: "a-" + aid, maya: true, ..._mtsDariArsip(aid, v), tahap: 2, berkas: {} });
  });
  return K;
}
const mtsCari1 = (id) => mtsList().find((k) => k.id === id);
// proses maya disimpan dulu sebelum diubah → id tersimpan
async function _mtsNyata(id) {
  if (!String(id).startsWith("a-")) return id;
  const k = mtsCari1(id); if (!k) return null;
  const baru = "m" + Date.now().toString(36), isi = { ...k, t: new Date().toISOString(), oleh: STATE.guruNama || "" };
  delete isi.id; delete isi.maya;
  if (!(await mtsTulis({ kasus: { [baru]: isi } }))) return null;
  if (MTS.buka === id) MTS.buka = baru;
  return baru;
}
// Simpan perubahan satu proses. Penyimpanan mengganti seluruh isi satu proses, jadi isi lama digabung dulu di sini
// (dulu hanya potongannya yang dikirim, sehingga nama dan arah proses ikut terhapus).
async function _mtsSimpanKasus(id, pot) {
  try { await mtsMuat(); } catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); return false; }
  if (pot === null) return mtsTulis({ kasus: { [id]: null } });
  const k = mtsCari1(id) || {}, lama = { ...k }; delete lama.id; delete lama.maya; delete lama.pulih;
  const isi = { ...lama, ...pot, berkas: { ...(lama.berkas || {}), ...(pot.berkas || {}) } };
  return mtsTulis({ kasus: { [id]: isi } });
}
async function mtsUbah(id, pot) { const n = await _mtsNyata(id); if (!n) return null; return (await _mtsSimpanKasus(n, pot)) ? n : null; }

// ── Halaman ──
async function mtsBuka() {
  if (typeof asrCekAkses === "function" && !(await asrCekAkses())) { toast(t("mtsHanya"), "warn"); return; }
  const sec = _rgBukaHal("pg-mutasi", t("mtsJudul"), typeof loadingHTML === "function" ? loadingHTML(t("mtsMemuat")) : `<div class="card">${_mtsE(t("mtsMemuat"))}</div>`);
  try { await Promise.all([mtsMuat(), typeof asrMuat === "function" ? asrMuat() : null, _mtsMuatKelas().catch(() => null)]); }
  catch (e) { sec.innerHTML = `<div class="card empty-state">${_mtsE(t("mtsGagal"))}: ${_mtsE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="mtsBuka()">↻</button></div>`; return; }
  _mtsGaya(); mtsGambar();
}
function mtsGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-mutasi") return;
  MTS.bhs = STATE.lang;
  const L = mtsList(), n = (a) => L.filter((k) => k.arah === a).length;
  const pl = (v) => `<button type="button" aria-pressed="${MTS.tab === v}" onclick="mtsTab('${v}')">${_mtsE(t(v === "masuk" ? "mtsMasuk" : "mtsKeluar"))} <b>${n(v)}</b></button>`;
  sec.innerHTML = `<div class="bd mts">
    <section class="bd-kt3 bd-k12 mts-alat">
      <span class="bd-pl" role="group" aria-label="${_mtsE(t("mtsJudul"))}" data-gk-isi="#mts-daftar">${pl("masuk")}${pl("keluar")}</span>
      <label class="mts-cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
        <input class="input" id="mts-cari" type="search" value="${_mtsE(MTS.cari)}" placeholder="${_mtsE(t("mtsCari"))}" aria-label="${_mtsE(t("mtsCari"))}" oninput="mtsCariKetik(this.value)"></label>
      <button class="btn btn-outline" onclick="mtsKelola()">${_mtsE(t("mtsKelola"))}</button>
      <button class="btn btn-accent" id="mts-utama" onclick="mtsForm(MTS.tab)">${_mtsE(t(MTS.tab === "masuk" ? "mtsBaruMasuk" : "mtsBaruKeluar"))}</button>
    </section>
    <section class="bd-kt3 bd-k12 od-rk mts-rk" id="mts-rk">${_mtsPita(L)}</section>
    <section class="bd-kt3 bd-k12 mts-wadah"><div id="mts-daftar">${_mtsDaftar()}</div></section>
  </div>`;
}
const _mtsAn = (img, l, a, k) => `<div class="bd-an"><span class="bd-ik3"><img src="assets/beranda/${img}.webp" width="56" height="56" alt="" decoding="async"></span><span><span class="bd-l">${_mtsE(l)}</span><span class="bd-a">${a}</span><span class="bd-k">${_mtsE(k)}</span></span></div>`;
function _mtsPita(L) {
  const h = _mtsHari(), bl = h.slice(0, 7), th = h.slice(0, 4), proses = L.filter((k) => !_mtsSelesai(k)).length;
  return _mtsAn("topi", t("mtsNMasuk"), L.filter((k) => k.arah === "masuk" && String(k.tgl).startsWith(bl)).length, _mtsBulan(bl))
    + _mtsAn("tukar", t("mtsNKeluar"), L.filter((k) => k.arah === "keluar" && String(k.tgl).startsWith(bl)).length, _mtsBulan(bl))
    + _mtsAn("jam", t("mtsNProses"), proses, proses ? t("mtsNProsesK") : t("mtsNSemua"))
    + _mtsAn("medali", brT("mtsNSelesai", th), L.filter((k) => _mtsSelesai(k) && String(k.tgl).startsWith(th)).length, "");
}
function _mtsSaring(L) {
  const q = MTS.cari.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!q.length) return L;
  return L.filter((k) => { const s = [k.nama, k.nisn, k.sekolah, k.alasan, k.kelasNama, _mtsKelasTeks(k), k.suratNomor, k.wali, _mtsTgl(k.tgl), k.tgl].filter(Boolean).join(" ").toLowerCase(); return q.every((w) => s.includes(w)); });
}
function _mtsDaftar() {
  const L = _mtsSaring(mtsList().filter((k) => k.arah === MTS.tab)).sort((a, b) => String(b.tgl || "").localeCompare(String(a.tgl || "")));
  if (!L.length) {
    if (MTS.cari.trim()) return `<div class="empty-state">${_mtsE(brT("mtsTakAda", MTS.cari.trim()))}<br><button class="btn btn-outline btn-sm" onclick="mtsCariKetik('',true)">${_mtsE(t("mtsHapusCari"))}</button></div>`;
    return `<div class="empty-state"><img src="assets/beranda/${MTS.tab === "masuk" ? "topi" : "tukar"}.webp" width="72" height="72" alt=""><p>${_mtsE(t(MTS.tab === "masuk" ? "mtsKosongMasuk" : "mtsKosongKeluar"))}</p>
      <button class="btn btn-accent btn-sm" onclick="mtsForm(MTS.tab)">${_mtsE(t(MTS.tab === "masuk" ? "mtsBaruMasuk" : "mtsBaruKeluar"))}</button></div>`;
  }
  let bl = "", h = "";
  L.forEach((k) => { const b = String(k.tgl || "").slice(0, 7); if (b && b !== bl) { bl = b; h += `<h3 class="mts-bln">${_mtsE(_mtsBulan(b))}</h3>`; } h += _mtsKartu(k); });
  return h;
}
function _mtsKartu(k) {
  const T = MTS_TAHAP[k.arah], n = T.length, sel = _mtsSelesai(k), tp = Math.min(k.tahap || 0, n);
  const st = sel ? `<span class="bd-cp bd-ok">✓ ${_mtsE(t("mtsSelesai"))}</span>` : `<span class="bd-cp bd-jr">● ${_mtsE(brT("mtsTahapN", tp + 1, n))}</span>`;
  const bar = T.map((_, i) => `<i class="${i < tp ? "ok" : i === tp ? "kini" : ""}"></i>`).join("");
  const arahT = k.sekolah ? brT(k.arah === "masuk" ? "mtsDari" : "mtsKe", k.sekolah) : "";
  return `<button type="button" class="mts-k" onclick="mtsProses('${_mtsE(k.id)}')">
    <span class="mts-av ${k.arah === "keluar" ? "kel" : ""}" aria-hidden="true">${_mtsE((k.nama || "?").trim()[0] || "?")}</span>
    <span class="mts-isi"><span class="mts-nm">${_mtsE(k.nama || "–")} ${st}${k.maya ? ` <span class="bd-cp">${_mtsE(t("mtsDariArsip"))}</span>` : ""}</span>
      <small>${_mtsE([_mtsKelasTeks(k), arahT, _mtsTgl(k.tgl)].filter(Boolean).join(" · "))}</small>
      <span class="mts-bar" aria-hidden="true">${bar}<em>${tp}/${n}</em></span></span>
    <span class="mts-lj"><small>${_mtsE(sel ? t("mtsSelesai") : brT("mtsBerikut", t("mtsT_" + T[tp])))}</small><span class="btn btn-sm ${sel ? "btn-outline" : "btn-accent"}">${_mtsE(t(sel ? "mtsLihat" : "mtsLanjut"))}</span></span>
  </button>`;
}
function mtsTab(v) {
  if (v === MTS.tab) return; MTS.tab = v;
  document.querySelectorAll(".mts-alat .bd-pl button").forEach((b, i) => b.setAttribute("aria-pressed", String((i ? "keluar" : "masuk") === v)));
  const u = qs("mts-utama"); if (u) u.textContent = t(v === "masuk" ? "mtsBaruMasuk" : "mtsBaruKeluar");
  const w = qs("mts-daftar"); if (w) w.innerHTML = _mtsDaftar(); // penanda & geser isi: otomatis dari gerak.js (bd-pl + data-gk-isi)
}
let _mtsTunda = 0;
function mtsCariKetik(v, langsung) {
  MTS.cari = v; if (langsung) { const i = qs("mts-cari"); if (i) i.value = v; }
  clearTimeout(_mtsTunda); _mtsTunda = setTimeout(() => { const w = qs("mts-daftar"); if (w) w.innerHTML = _mtsDaftar(); }, langsung ? 0 : 160);
}
function mtsSegarkan() {
  if (STATE.currentPage !== "pg-mutasi") return;
  const r = qs("mts-rk"), w = qs("mts-daftar"); if (!r || !w) return mtsGambar();
  const L = mtsList(); r.innerHTML = _mtsPita(L); w.innerHTML = _mtsDaftar();
  document.querySelectorAll(".mts-alat .bd-pl button b").forEach((b, i) => { b.textContent = L.filter((k) => k.arah === (i ? "keluar" : "masuk")).length; });
}

// ── Jendela proses ──
function mtsProses(id) {
  const k = mtsCari1(id); if (!k) return; MTS.buka = id;
  openModal(`<div class="mts-j" id="mts-proses">${_mtsProsesIsi(k)}</div>`, { lebar: true }); _mtsGaya();
}
function _mtsProsesUlang() { const w = qs("mts-proses"), k = MTS.buka && mtsCari1(MTS.buka); if (w && k) w.innerHTML = _mtsProsesIsi(k); mtsSegarkan(); }
function _mtsProsesIsi(k) {
  const T = MTS_TAHAP[k.arah], tp = Math.min(k.tahap || 0, T.length), id = _mtsE(k.id);
  const tahap = T.map((kode, i) => {
    const ok = i < tp, kini = i === tp;
    return `<div class="mts-th ${ok ? "ok" : kini ? "kini" : ""}"><span class="mts-bul" aria-hidden="true">${ok ? "✓" : i + 1}</span><div>
      <h4>${_mtsE(t("mtsT_" + kode))} ${ok ? `<span class="bd-cp bd-ok">${_mtsE(t("mtsSelesai"))}</span>` : kini ? `<span class="bd-cp bd-jr">${_mtsE(t("mtsSekarang"))}</span>` : ""}</h4>
      <p>${_mtsE(t("mtsK_" + kode))}</p><div class="mts-kotak">${_mtsKotak(k, i, ok, kini)}</div></div></div>`;
  }).join("");
  return `<div class="mts-jh nh-papan"><span class="mts-av ${k.arah === "keluar" ? "kel" : ""}" aria-hidden="true">${_mtsE((k.nama || "?").trim()[0] || "?")}</span>
      <div><h3>${_mtsE(k.nama || "–")}</h3><small>${_mtsE([t(k.arah === "masuk" ? "mtsMasuk" : "mtsKeluar"), _mtsKelasTeks(k)].filter(Boolean).join(" · "))}</small></div></div>
    <div class="mts-tahap">${tahap}</div>
    <div class="asr-tombol">${typeof isAdmin === "function" && isAdmin() ? `<button class="btn btn-ghost asr-bahaya" onclick="mtsHapus('${id}')">${_mtsE(t("mtsHapus"))}</button>` : ""}<button class="btn btn-ghost asr-bahaya" onclick="mtsBatalkan('${id}')">${_mtsE(t("mtsBatalkan"))}</button><button class="btn btn-outline" onclick="closeModal()">${_mtsE(t("mtsTutup"))}</button></div>`;
}
function _mtsKotak(k, i, ok, kini) {
  const id = _mtsE(k.id), E = _mtsE, tunggu = `<span class="mts-redup">${E(t("mtsMenunggu"))}</span>`;
  if (i === 0) {
    const ttl = [k.tempat, _mtsTgl(k.tglLahir)].filter(Boolean).join(", ");
    return `<b>${E(k.nama || "–")}</b>${k.jk ? " · " + E(k.jk) : ""}${k.nisn ? " · NISN " + E(k.nisn) : ""}${ttl ? " · " + E(ttl) : ""}<br>
      ${E(_mtsKelasTeks(k))}${k.sekolah ? " · " + E(t(k.arah === "masuk" ? "mtsAsal" : "mtsTujuan")) + ": " + E(k.sekolah) : ""}${k.alasan ? `<br>${E(t("mtsAlasan"))}: ${E(k.alasan)}` : ""}<br>
      ${E(t("mtsWali"))}: ${E(k.wali || t("mtsBelumDiisi"))}${k.hp ? " · " + E(k.hp) : ""}
      <div class="mts-tb"><button class="btn btn-ghost btn-sm" onclick="mtsForm('${k.arah}','${id}')">${E(t("mtsUbahData"))}</button></div>`;
  }
  if (i === 1) {
    if (k.suratId) return `${E(t("mtsNomor"))} <b class="asr-mono mts-no">${E(k.suratNomor || "")}</b> · ${E(t("mtsDiArsip"))}
      <div class="mts-tb"><button class="btn btn-outline btn-sm" onclick="asrCetakUlang('pindahan','${E(k.suratId)}')">${E(t("mtsCetakUlang"))}</button><button class="btn btn-outline btn-sm" onclick="closeModal();spdForm('${E(k.suratId)}')">✎ ${E(t("mtsUbahSurat"))}</button><button class="btn btn-ghost btn-sm" onclick="closeModal();rgBukaPengelola('pg-arsip-surat')">${E(t("mtsBukaArsip"))}</button></div>`;
    return kini ? `${E(t("mtsSuratK"))}<div class="mts-tb"><button class="btn btn-accent btn-sm" onclick="mtsBuatSurat('${id}')">${E(t(k.arah === "masuk" ? "mtsBuatSuratM" : "mtsBuatSuratK"))}</button></div>` : tunggu;
  }
  if (i === 2) {
    const B = MTS_BERKAS[k.arah], bk = k.berkas || {};
    const isi = B.map((b, j) => { const x = bk[j], nm = t("mtsB_" + b); return `<div class="mts-bk ${x ? "ada" : ""}"><label><input type="checkbox" ${x ? "checked" : ""} ${kini ? "" : "disabled"} onchange="mtsCentang('${id}',${j},this.checked)"> <span>${E(nm)}</span></label>
      ${x && x.url ? `<button class="btn btn-ghost btn-sm" onclick="mtsLihatBerkas('${id}',${j})" aria-label="${E(brT("mtsLihatB", nm))}">${E(t("mtsLihat"))}</button>` : ""}
      ${kini || ok ? `<button class="btn btn-ghost btn-sm" onclick="mtsUnggahBerkas('${id}',${j})" aria-label="${E(brT("mtsUnggahL", nm))}">⇪ ${E(t("mtsUnggah"))}</button>` : ""}</div>`; }).join("");
    return `<div class="mts-bks">${isi}</div>${kini ? `<div class="mts-tb"><button class="btn btn-accent btn-sm" onclick="mtsMaju('${id}',3)">${E(t("mtsBerkasLanjut"))}</button></div>` : ""}`;
  }
  if (i === 3) {
    if (k.arah === "masuk") {
      if (ok) return E(brT("mtsTerdaftar", _mtsKelasTeks(k)));
      if (!kini) return tunggu;
      const kelas = (MTS.kelas || []).filter((x) => ["A", "Pa", "Pi"].includes(x.ruang_id));
      const pilih = _mtsKelasAwal(k, kelas);
      const og = ["A", "Pa", "Pi"].map((r) => { const kk = kelas.filter((x) => x.ruang_id === r); return kk.length ? `<optgroup label="${E(_mtsJenjang(r))}">${kk.map((x) => `<option value="${E(x.id)}" ${pilih && String(x.id) === String(pilih.id) ? "selected" : ""}>${E(x.nama_kelas)}</option>`).join("")}</optgroup>` : ""; }).join("");
      return `${E(t("mtsMasukK"))}<label class="field mts-kls"><span class="form-label">${E(t("mtsKelasTujuan"))}</span><select class="input" id="mts-kelas"><option value="">${E(t("mtsPilihKelas"))}</option>${og}</select></label>
        <div class="mts-tb"><button class="btn btn-accent btn-sm" onclick="mtsMasukData('${id}')">${E(t("mtsMasukkan"))}</button></div>`;
    }
    if (ok) return E(brT("mtsTakAktifSejak", _mtsTgl(k.tgl), k.alasan || t("mtsT_suratK")));
    if (!kini) return tunggu;
    return k.siswaId ? `<div class="mts-tb"><button class="btn btn-accent btn-sm" onclick="mtsNonaktif('${id}')">${E(t("mtsNonaktifkan"))}</button></div>` : `<span class="mts-redup">${E(t("mtsTanpaSiswa"))}</span>`;
  }
  if (ok) return E(brT("mtsDapodikJadi", _mtsTgl(String((k.dapodik && k.dapodik.t) || "").slice(0, 10)) || "✓"));
  if (!kini) return tunggu;
  return `${E(k.arah === "masuk" ? brT("mtsDapodikM", k.nisn || "–") : t("mtsDapodikK2"))}<div class="mts-tb"><button class="btn btn-accent btn-sm" onclick="mtsDapodik('${id}')">${E(t("mtsDapodikTandai"))}</button></div>`;
}

// kelas tujuan bawaan: yang sudah dipilih, atau kelas pertama yang tingkatnya cocok
// (tingkat 1–6 Paket A; 7 ke atas Putra/Putri menurut jenis kelamin)
function _mtsKelasAwal(k, kelas) {
  if (k.kelasId) { const x = kelas.find((y) => String(y.id) === String(k.kelasId)); if (x) return x; }
  if (!k.tingkat) return null;
  const r = k.ruang || (k.tingkat <= 6 ? "A" : k.jk === "Laki-laki" ? "Pa" : k.jk === "Perempuan" ? "Pi" : "");
  return kelas.find((x) => x.tingkat === k.tingkat && (!r || x.ruang_id === r)) || null;
}
// tulis ke tabel siswa sebagai ruang jenjangnya (sama seperti menambah siswa dari Data Siswa jenjang itu)
const _mtsSiswaDb = (q, ruang) => (ruang ? q.setHeader("x-ruang", ruang) : q);

// ── Aksi tiap tahap ──
async function mtsMaju(id, ke, pesan) {
  const k = mtsCari1(id); if (!k) return;
  const n = await mtsUbah(id, { tahap: Math.max(k.tahap || 0, ke) }); if (!n) return;
  if (pesan) toast(pesan, "ok"); MTS.buka = n; _mtsProsesUlang();
}
async function mtsBuatSurat(id) {
  const n = await _mtsNyata(id); if (!n) return; const k = mtsCari1(n); if (!k) return;
  closeModal();
  spdForm(null, { mutasiId: n, jenisSurat: k.arah, siswaId: k.arah === "keluar" ? k.siswaId || null : null, sRuang: k.ruang || null, sNama: k.nama || "", sNisn: k.nisn || "", sJk: k.jk || "", sKelas: k.tingkat || "", sTempat: k.tempat || "", sTgl: k.tglLahir || "",
    sAyah: k.ayah || "", sIbu: k.ibu || "", sAlamat: k.alamat || "", sAsal: k.sekolah || "", sAlasan: k.alasan || "" });
}
// dipanggil surat-pindahan.js setelah surat tersimpan di Arsip
async function mtsSuratJadi(mutasiId, arsipId, nomor) {
  try { if (!MTS.d) await mtsMuat(); } catch (e) { return; }
  const k = mtsCari1(mutasiId); if (!k) return;
  if (!(await _mtsSimpanKasus(mutasiId, { suratId: arsipId, suratNomor: nomor, tahap: Math.max(k.tahap || 0, 2) }))) return;
  if (STATE.currentPage === "pg-mutasi") { mtsSegarkan(); mtsProses(mutasiId); }
}
async function mtsCentang(id, j, v) {
  const k = mtsCari1(id); if (!k) return;
  const lama = (k.berkas || {})[j];
  const n = await mtsUbah(id, { berkas: { [j]: v ? lama || { t: new Date().toISOString(), oleh: STATE.guruNama || "" } : null } });
  if (n) { MTS.buka = n; _mtsProsesUlang(); }
}
async function mtsUnggahBerkas(id, j) {
  const f = typeof arsipPilihBerkas === "function" ? await arsipPilihBerkas("image/*,application/pdf") : null; if (!f) return;
  const k = mtsCari1(id); if (!k) return;
  const nm = t("mtsB_" + MTS_BERKAS[k.arah][j]), th = String(k.tgl || _mtsHari()).slice(0, 4);
  toast(t("mtsMengunggah"), "info");
  try {
    const h = await arsipUnggah(f, { jalur: ["15 Mutasi Siswa", k.arah === "masuk" ? "Siswa Masuk" : "Siswa Keluar", th], nama: `${k.nama} - ${I18N.id["mtsB_" + MTS_BERKAS[k.arah][j]] || nm}`.replace(/[\\/:*?"<>|#%]+/g, "-").slice(0, 140), ket: k.nama || "", asli: /pdf/.test(f.type) });
    const n = await mtsUbah(id, { berkas: { [j]: { id: h.id, url: h.url, nama: h.nama, t: new Date().toISOString(), oleh: STATE.guruNama || "" } } });
    if (n) { toast(t("mtsTerunggah"), "ok"); MTS.buka = n; _mtsProsesUlang(); }
  } catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); }
}
function mtsLihatBerkas(id, j) { const k = mtsCari1(id), b = k && (k.berkas || {})[j]; if (b && b.url && typeof arsipLihat === "function") arsipLihat(b); }
async function _mtsMuatKelas() {
  if (MTS.kelas) return MTS.kelas;
  const r = await supaSemua.from("kelas").select("id,nama_kelas,ruang_id").order("nama_kelas");
  if (r.error) throw r.error;
  MTS.kelas = (r.data || []).map((x) => ({ ...x, tingkat: _mtsTingkat(x.nama_kelas) })).sort((a, b) => a.tingkat - b.tingkat || a.nama_kelas.localeCompare(b.nama_kelas));
  return MTS.kelas;
}
async function mtsMasukData(id) {
  const k = mtsCari1(id); if (!k) return;
  const kl = (MTS.kelas || []).find((x) => String(x.id) === String((qs("mts-kelas") || {}).value));
  if (!kl) { toast(t("mtsPilihKelasDulu"), "warn"); return; }
  const kelasT = `${kl.nama_kelas} · ${_mtsJenjang(kl.ruang_id)}`;
  if (!(await konfirmasiTema(brT("mtsMasukYa", k.nama, kelasT), { judul: t("mtsT_data"), teksYa: t("mtsMasukkan") }))) return;
  try {
    let siswaId = null;
    if (k.nisn) { // NISN sudah ada di jenjang itu → sambungkan, jangan ganda
      const c = await _mtsSiswaDb(supa.from("siswa").select("id,nama").eq("nisn", k.nisn).eq("ruang_id", kl.ruang_id).eq("status_aktif", true).limit(1), kl.ruang_id);
      if (c.error) throw c.error; if (c.data && c.data[0]) { siswaId = c.data[0].id; toast(brT("mtsSudahAda", c.data[0].nama), "info"); }
    }
    if (!siswaId) {
      const row = { nama: k.nama, nisn: k.nisn || null, kelas_id: kl.id, sekolah_asal: k.sekolah || null, tempat_lahir: k.tempat || null, tanggal_lahir: k.tglLahir || null,
        nama_ayah: k.ayah || null, nama_ibu: k.ibu || null, alamat_asal: k.alamat || null, status_aktif: true, ruang_id: kl.ruang_id };
      const r = await _mtsSiswaDb(supa.from("siswa").insert(row).select("id").single(), kl.ruang_id);
      if (r.error) throw r.error; siswaId = r.data.id;
    }
    const n = await mtsUbah(id, { siswaId, ruang: kl.ruang_id, kelasId: kl.id, kelasNama: kl.nama_kelas, tingkat: kl.tingkat, tahap: Math.max(k.tahap || 0, 4) });
    if (n) { toast(brT("mtsMasukJadi", k.nama), "ok"); MTS.buka = n; _mtsProsesUlang(); }
  } catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); }
}
async function mtsNonaktif(id) {
  const k = mtsCari1(id); if (!k || !k.siswaId) return;
  if (!(await konfirmasiTema(brT("mtsNonaktifYa", k.nama), { judul: t("mtsT_nonaktif"), teksYa: t("mtsNonaktifkan") }))) return;
  try {
    const alasan = ["Pindah sekolah", k.sekolah ? "ke " + k.sekolah : "", k.alasan ? "(" + k.alasan + ")" : ""].filter(Boolean).join(" ").slice(0, 250);
    const r = await _mtsSiswaDb(supa.from("siswa").update({ status_aktif: false, tanggal_mutasi: k.tgl || _mtsHari(), alasan_mutasi: alasan }).eq("id", k.siswaId).select("id"), k.ruang);
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error(t("mtsTakBerubah")); // ditolak diam-diam (0 baris): jangan bilang berhasil
    const n = await mtsUbah(id, { tahap: Math.max(k.tahap || 0, 4) });
    if (n) { toast(brT("mtsNonaktifJadi", k.nama), "ok"); MTS.buka = n; _mtsProsesUlang(); }
  } catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); }
}
async function mtsDapodik(id) {
  const k = mtsCari1(id); if (!k) return;
  const n = await mtsUbah(id, { dapodik: { t: new Date().toISOString(), oleh: STATE.guruNama || "" }, tahap: 5 });
  if (n) { toast(brT("mtsProsesSelesai", k.nama), "ok"); MTS.buka = n; _mtsProsesUlang(); }
}
async function mtsBatalkan(id) {
  const k = mtsCari1(id); if (!k) return;
  if (!(await konfirmasiTema(brT("mtsBatalYa", k.nama), { judul: t("mtsBatalkan"), teksYa: t("mtsBatalkan") }))) return;
  if (k.suratId && typeof asrTulis === "function") await asrTulis({ batal: { [k.suratId]: { t: new Date().toISOString(), oleh: STATE.guruNama || "", alasan: "Proses mutasi dibatalkan" } } });
  if (!k.maya && !(await _mtsSimpanKasus(id, { batal: { t: new Date().toISOString(), oleh: STATE.guruNama || "" } }))) return;
  closeModal(); toast(brT("mtsDibatalkan", k.nama), "ok"); mtsSegarkan();
}

// Hapus proses beserta suratnya (misalnya uji coba) — khusus Admin utama, ada tombol Batalkan
async function mtsHapus(id) {
  if (!(typeof isAdmin === "function" && isAdmin())) { toast(t("mtsHapusHanya"), "warn"); return; }
  const k = mtsCari1(id); if (!k) return;
  closeModal();
  hapusDenganBatal({
    pesan: _mtsE(brT("mtsHapusYa", k.nama || "–", k.suratNomor || "–")),
    jalankan: async () => {
      if (!k.maya) await _mtsSimpanKasus(id, null);
      if (k.suratId && typeof asrTulis === "function") await asrTulis({ keluar: { [k.suratId]: null } });
      mtsSegarkan();
    },
    setelah: () => {},
  });
}
// ── Formulir permohonan ──
async function mtsForm(arah, id) {
  const k = id ? mtsCari1(id) : null, m = arah === "masuk", hari = _mtsHari();
  const v = (x) => _mtsE((k && k[x]) || "");
  const f = (x, l, opsi = "", penuh) => `<label class="field${penuh ? " mts-penuh" : ""}"><span class="form-label">${_mtsE(t(l))}</span><input class="input" id="mtsf-${x}" value="${v(x)}" ${opsi}></label>`;
  if (m) { try { await _mtsMuatKelas(); } catch (e) { toast(t("mtsGagal") + ": " + (e.message || e), "err"); return; } }
  MTS.pilih = k && k.siswaId ? { id: k.siswaId, nama: k.nama, nisn: k.nisn, ruang_id: k.ruang, kelas_id: k.kelasId, kelas: k.kelasNama, tingkat: k.tingkat } : null;
  const kelasOpsi = m ? `<option value="">${_mtsE(t("mtsPilihKelas"))}</option>` + ["A", "Pa", "Pi"].map((r) => { const kk = (MTS.kelas || []).filter((x) => x.ruang_id === r); return kk.length ? `<optgroup label="${_mtsE(_mtsJenjang(r))}">${kk.map((x) => `<option value="${_mtsE(x.id)}" ${k && String(k.kelasId) === String(x.id) ? "selected" : ""}>${_mtsE(x.nama_kelas)}</option>`).join("")}</optgroup>` : ""; }).join("") : "";
  const jk = `<label class="field"><span class="form-label">${_mtsE(t("mtsJk"))}</span><select class="input" id="mtsf-jk"><option value="">—</option>${[["Laki-laki", "mtsL"], ["Perempuan", "mtsP"]].map(([x, l]) => `<option value="${x}" ${k && k.jk === x ? "selected" : ""}>${_mtsE(t(l))}</option>`).join("")}</select></label>`;
  openModal(`<h3>${_mtsE(t(m ? "mtsFormMasuk" : "mtsFormKeluar"))}</h3><p class="asr-ket">${_mtsE(t("mtsFormSub"))}</p>
    ${m ? "" : `<div class="field mts-penuh"><span class="form-label">${_mtsE(t("mtsPilihSiswa"))}</span><input class="input" id="mtsf-cari" type="search" placeholder="${_mtsE(t("mtsCariSiswa"))}" aria-label="${_mtsE(t("mtsCariSiswa"))}" oninput="mtsCariSiswa(this.value)" onfocus="mtsCariSiswa(this.value)">
      <div class="mts-hasil" id="mtsf-hasil" role="listbox"></div><div class="mts-pilih" id="mtsf-pilih">${_mtsPilihTeks()}</div></div>`}
    <div class="mts-form">
      ${m ? `${f("nama", "mtsNama", 'maxlength="120"', true)}${f("nisn", "mtsNisn", 'inputmode="numeric" maxlength="12"')}${jk}
        <label class="field"><span class="form-label">${_mtsE(t("mtsKelasTujuan"))}</span><select class="input" id="mtsf-kelas">${kelasOpsi}</select></label>
        ${f("sekolah", "mtsAsal", 'maxlength="120"')}${f("tempat", "mtsTempat", 'maxlength="60"')}
        <label class="field"><span class="form-label">${_mtsE(t("mtsTglLahir"))}</span><input class="input" type="date" id="mtsf-tglLahir" value="${v("tglLahir")}"></label>
        ${f("ayah", "mtsAyah", 'maxlength="120"')}${f("ibu", "mtsIbu", 'maxlength="120"')}${f("alamat", "mtsAlamat", 'maxlength="200"', true)}`
        : `${f("sekolah", "mtsTujuan", 'maxlength="120"', true)}${f("alasan", "mtsAlasan", 'maxlength="200"', true)}`}
      ${f("wali", "mtsNamaWali", 'maxlength="120"')}${f("hp", "mtsHp", 'inputmode="tel" maxlength="20"')}
      <label class="field"><span class="form-label">${_mtsE(t(m ? "mtsTglMasuk" : "mtsTglKeluar"))}</span><input class="input" type="date" id="mtsf-tgl" value="${_mtsE((k && k.tgl) || hari)}"></label>
    </div>
    <p class="asr-ket mts-info">ℹ️ ${_mtsE(t(m ? "mtsInfoMasuk" : "mtsInfoKeluar"))}</p>
    <div class="asr-tombol"><button class="btn btn-ghost" onclick="closeModal()">${_mtsE(t("mtsBatal"))}</button><button class="btn btn-accent" onclick="mtsSimpanForm('${arah}'${k ? `,'${_mtsE(k.id)}'` : ""})">${_mtsE(t("mtsSimpan"))}</button></div>`);
  _mtsGaya();
}
function _mtsPilihTeks() {
  const p = MTS.pilih; if (!p) return "";
  return `<span class="bd-cp bd-ok">✓ ${_mtsE(t("mtsSiswaTerpilih"))}</span> <b>${_mtsE(p.nama)}</b> · ${_mtsE([p.kelas, _mtsJenjang(p.ruang_id), p.nisn ? "NISN " + p.nisn : ""].filter(Boolean).join(" · "))}`;
}
async function mtsCariSiswa(q) {
  const h = qs("mtsf-hasil"); if (!h) return;
  if (!MTS.siswa) {
    h.innerHTML = `<div class="mts-redup">${_mtsE(t("mtsMemuatSiswa"))}</div>`;
    try {
      const [s] = await Promise.all([supaSemua.from("siswa").select("id,nama,nisn,kelas_id,ruang_id,tempat_lahir,tanggal_lahir,nama_ayah,nama_ibu,alamat_asal").eq("status_aktif", true).order("nama"), _mtsMuatKelas()]);
      if (s.error) throw s.error;
      const kl = Object.fromEntries((MTS.kelas || []).map((x) => [x.id, x]));
      MTS.siswa = (s.data || []).map((x) => ({ ...x, kelas: (kl[x.kelas_id] || {}).nama_kelas || "", tingkat: (kl[x.kelas_id] || {}).tingkat || 0 }));
    } catch (e) { h.innerHTML = `<div class="mts-redup">${_mtsE(t("mtsGagal"))}: ${_mtsE(e.message || e)}</div>`; return; }
  }
  const w = String(q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) { h.innerHTML = ""; return; }
  const L = MTS.siswa.filter((x) => w.every((k) => `${x.nama} ${x.nisn || ""} ${x.kelas}`.toLowerCase().includes(k))).slice(0, 8);
  h.innerHTML = L.map((x) => `<button type="button" role="option" class="mts-op" onclick="mtsPilihSiswa('${_mtsE(x.id)}')"><b>${_mtsE(x.nama)}</b><small>${_mtsE([x.kelas, _mtsJenjang(x.ruang_id), x.nisn ? "NISN " + x.nisn : ""].filter(Boolean).join(" · "))}</small></button>`).join("")
    || `<div class="mts-redup">${_mtsE(brT("mtsTakAda", q))}</div>`;
}
function mtsPilihSiswa(sid) {
  const x = (MTS.siswa || []).find((s) => String(s.id) === String(sid)); if (!x) return;
  MTS.pilih = x; const p = qs("mtsf-pilih"); if (p) p.innerHTML = _mtsPilihTeks();
  const h = qs("mtsf-hasil"); if (h) h.innerHTML = ""; const c = qs("mtsf-cari"); if (c) c.value = "";
}
async function mtsSimpanForm(arah, id) {
  const m = arah === "masuk", v = (x) => ((qs("mtsf-" + x) || {}).value || "").trim(), kurang = [];
  const lama = id ? mtsCari1(id) : null;
  let isi;
  if (m) {
    const kl = (MTS.kelas || []).find((x) => String(x.id) === v("kelas"));
    if (!v("nama")) kurang.push(t("mtsNama")); if (!kl) kurang.push(t("mtsKelasTujuan"));
    if (kurang.length) { toast(brT("mtsWajib", kurang.join(", ")), "warn"); return; }
    isi = { arah, nama: v("nama"), nisn: v("nisn"), jk: v("jk"), ruang: kl.ruang_id, kelasId: kl.id, kelasNama: kl.nama_kelas, tingkat: kl.tingkat, sekolah: v("sekolah"),
      tempat: v("tempat"), tglLahir: v("tglLahir"), ayah: v("ayah"), ibu: v("ibu"), alamat: v("alamat"), wali: v("wali"), hp: v("hp"), tgl: v("tgl") || _mtsHari() };
  } else {
    const p = MTS.pilih;
    if (!p) { toast(brT("mtsWajib", t("mtsPilihSiswa")), "warn"); return; }
    isi = { arah, siswaId: p.id, nama: p.nama, nisn: p.nisn || "", ruang: p.ruang_id, kelasId: p.kelas_id, kelasNama: p.kelas, tingkat: p.tingkat, tempat: p.tempat_lahir || (lama && lama.tempat) || "",
      tglLahir: p.tanggal_lahir || (lama && lama.tglLahir) || "", ayah: p.nama_ayah || (lama && lama.ayah) || "", ibu: p.nama_ibu || (lama && lama.ibu) || "", alamat: p.alamat_asal || (lama && lama.alamat) || "",
      sekolah: v("sekolah"), alasan: v("alasan"), wali: v("wali"), hp: v("hp"), tgl: v("tgl") || _mtsHari() };
  }
  let n;
  if (lama) n = await mtsUbah(id, isi);
  else { n = "m" + Date.now().toString(36); if (!(await mtsTulis({ kasus: { [n]: { ...isi, tahap: 1, berkas: {}, t: new Date().toISOString(), oleh: STATE.guruNama || "" } } }))) n = null; }
  if (!n) return;
  toast(t("mtsTersimpan"), "ok"); MTS.tab = arah; mtsGambar(); mtsProses(n);
}

// ── Kelola ──
function mtsKelola() {
  openModal(`<h3>${_mtsE(t("mtsKelolaJudul"))}</h3><div class="asr-kelola">
    <div class="asr-sub">${_mtsE(t("mtsUnduh"))}</div><p class="asr-ket">${_mtsE(t("mtsUnduhK"))}</p>
    <div class="asr-tombol asr-kiri"><button class="btn btn-outline" onclick="mtsUnduhExcel()">${_mtsE(t("mtsUnduh"))}</button>
      ${typeof isAdmin === "function" && isAdmin() && typeof ARSIP_DRIVE_ROOT !== "undefined" ? `<a class="btn btn-ghost" href="${ARSIP_DRIVE_ROOT}" target="_blank" rel="noopener">${_mtsE(t("mtsFolder"))}</a>` : ""}</div>
    <p class="asr-ket">ℹ️ ${_mtsE(t("mtsAkses"))}</p></div>`);
}
function mtsUnduhExcel() {
  if (typeof XLSX === "undefined") { toast("Excel", "err"); return; }
  const tahapNama = (k) => (_mtsSelesai(k) ? "Selesai" : I18N.id["mtsT_" + MTS_TAHAP[k.arah][k.tahap || 0]] || "");
  const baris = (a) => mtsList().filter((k) => k.arah === a).sort((x, y) => String(x.tgl).localeCompare(String(y.tgl))).map((k, i) => ({
    No: i + 1, Tanggal: k.tgl || "", Nama: k.nama || "", NISN: k.nisn || "", "Jenis Kelamin": k.jk || "", Jenjang: k.ruang ? I18N.id["mtsJenjang" + k.ruang] : "", Kelas: k.kelasNama || (k.tingkat ? "Kelas " + _mtsRomawi(k.tingkat) : ""),
    [a === "masuk" ? "Sekolah Asal" : "Sekolah Tujuan"]: k.sekolah || "", ...(a === "keluar" ? { Alasan: k.alasan || "" } : {}), "Nomor Surat": k.suratNomor || "",
    Berkas: Object.values(k.berkas || {}).filter(Boolean).length + "/" + MTS_BERKAS[a].length, Tahap: tahapNama(k), Wali: k.wali || "", "HP Wali": k.hp || "" }));
  const wb = XLSX.utils.book_new();
  [["masuk", "Siswa Masuk"], ["keluar", "Siswa Keluar"]].forEach(([a, nm]) => { const b = baris(a); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(b.length ? b : [{ Keterangan: "(kosong)" }]), nm); });
  XLSX.writeFile(wb, `Rekap Mutasi Siswa PKBM Al Umm ${_mtsHari()}.xlsx`);
}

function _mtsGaya() {
  if (document.getElementById("mts-gaya")) return;
  const s = document.createElement("style"); s.id = "mts-gaya";
  s.textContent = `
.mts .mts-alat{display:flex;flex-direction:row;align-items:center;gap:10px;flex-wrap:wrap}
.mts-cari{flex:1;min-width:200px;position:relative;display:block}.mts-cari svg{position:absolute;inset-inline-start:11px;top:50%;transform:translateY(-50%);width:16px;height:16px;stroke:var(--text-secondary);fill:none;stroke-width:2;pointer-events:none}.mts-cari .input{padding-inline-start:34px;width:100%}
.mts-rk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.mts-wadah{padding:12px}#mts-daftar{display:flex;flex-direction:column;gap:10px}
.mts-bln{font:700 14px var(--tl-serif);color:var(--text-secondary);display:flex;align-items:center;gap:10px;margin:4px 2px 0}.mts-bln::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--emas),transparent)}
.mts-k{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px;border:1px solid var(--border-soft);border-radius:14px;background:var(--surface);box-shadow:var(--tl-shadow-sm);cursor:pointer;text-align:start;width:100%;color:inherit;font:inherit;transition:transform .3s var(--tl-ease),box-shadow .3s var(--tl-ease)}
.mts-k:hover{transform:translateY(-2px);box-shadow:var(--tl-shadow)}
.mts-av{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-weight:800;font-size:17px;color:#fff;background:linear-gradient(160deg,var(--accent2,var(--accent)),var(--p-deep));box-shadow:0 3px 0 var(--p-deeper);flex:none}
.mts-av.kel{background:linear-gradient(160deg,color-mix(in srgb,var(--text-secondary) 70%,var(--surface)),var(--text-secondary));box-shadow:0 3px 0 color-mix(in srgb,var(--text-secondary) 70%,#000)}
.mts-isi{display:flex;flex-direction:column;gap:2px;min-width:0}.mts-nm{font-weight:700;font-size:14.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.mts-isi small,.mts-lj small{color:var(--text-secondary);font-size:12px}
.mts-bar{display:flex;gap:4px;align-items:center;margin-top:6px}.mts-bar i{flex:1;height:7px;border-radius:99px;background:var(--nl);border:1px solid var(--border-soft)}
.mts-bar i.ok{background:var(--ok);border-color:transparent}.mts-bar i.kini{background:linear-gradient(90deg,var(--emas),var(--emas-tua));border-color:transparent}.mts-bar em{font-style:normal;font-size:12px;color:var(--text-secondary);margin-inline-start:6px;font-variant-numeric:tabular-nums}
.mts-lj{display:flex;flex-direction:column;align-items:flex-end;gap:6px;text-align:end}
.mts-jh{display:flex;align-items:center;gap:12px;border-radius:14px;padding:12px 14px;margin-bottom:12px;color:#fff}.mts-jh h3{margin:0;color:#fff;font-family:var(--tl-serif)}.mts-jh small{color:var(--emas-soft)}
.mts-th{display:grid;grid-template-columns:34px minmax(0,1fr);gap:12px;position:relative;padding-bottom:14px}
.mts-th:not(:last-child)::before{content:"";position:absolute;inset-inline-start:16px;top:34px;bottom:0;width:2px;background:var(--border-soft)}.mts-th.ok:not(:last-child)::before{background:var(--ok)}
.mts-bul{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid var(--border-soft);background:var(--surface);color:var(--text-secondary);z-index:1}
.mts-th.ok .mts-bul{background:var(--ok);border-color:var(--ok);color:#fff}.mts-th.kini .mts-bul{background:linear-gradient(180deg,var(--emas),var(--emas-tua));border-color:var(--emas-tua);color:#3a2a06;box-shadow:0 0 0 4px var(--emas-soft)}
.mts-th h4{margin:5px 0 2px;font-size:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mts-th p{margin:0 0 8px;color:var(--text-secondary);font-size:12.5px}
.mts-kotak{border:1px solid var(--border-soft);background:var(--nl);border-radius:12px;padding:10px 12px;font-size:13px}.mts-th:not(.kini):not(.ok) .mts-kotak{opacity:.6}
.mts-tb{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.mts-redup{color:var(--text-secondary)}.mts-no{color:var(--accent)}
.mts-bks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.mts-bk{display:flex;align-items:center;gap:4px;padding:4px 6px 4px 10px;border-radius:10px;background:var(--surface);border:1px solid var(--border-soft);min-height:44px}.mts-bk.ada{border-color:color-mix(in srgb,var(--ok) 45%,var(--surface))}
.mts-bk label{display:flex;align-items:center;gap:8px;flex:1;font-weight:600;cursor:pointer;min-width:0}.mts-bk input{width:18px;height:18px;accent-color:var(--ok);flex:none}
.mts-kls{display:block;margin-top:8px;max-width:320px}
.mts-form{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;margin-top:6px}.mts-penuh{grid-column:1/-1}
.mts-hasil{display:flex;flex-direction:column;gap:4px;margin-top:6px}.mts-op{display:flex;flex-direction:column;align-items:flex-start;text-align:start;border:1px solid var(--border-soft);background:var(--surface);border-radius:10px;padding:8px 10px;cursor:pointer;color:inherit;font:inherit;min-height:44px}
.mts-op small{color:var(--text-secondary)}.mts-pilih{margin-top:6px}.mts-info{margin:14px 0 16px;line-height:1.5}.mts-ubah{justify-content:flex-start;margin-top:10px}.asr-ket+.field{margin-top:8px}
@media (max-width:860px){.mts{padding-bottom:76px}.mts-cari{order:3;flex-basis:100%}.mts-alat .btn{min-height:44px}.mts-rk{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mts-k{grid-template-columns:44px minmax(0,1fr)}.mts-av{width:44px;height:44px}.mts-lj{grid-column:1/-1;flex-direction:row;justify-content:space-between;align-items:center;text-align:start}
  .mts-bks,.mts-form{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
}

(function mtsPasang() {
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-mutasi")) PG_MODUL_SIAP.push("pg-mutasi");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-mutasi") return mtsBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-mutasi" && MTS.d && MTS.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("mtsJudul"); mtsGambar(); }
      return h;
    };
  }
})();
