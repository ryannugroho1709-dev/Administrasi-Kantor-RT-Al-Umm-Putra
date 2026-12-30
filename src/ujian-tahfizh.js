// ============================================================
//  UJIAN TAHFIZH — jadwal, ujian berwaktu, latihan, dan hasil (ruang Paket A). Layar ujian: src/ujian-tahfizh.css; halaman: src/tahfizh-baru.css. Kamus: tq….
//  • Aturan nilai (keputusan 27 Des 2026): tetap salah setelah 3 kesempatan −3; mad, nun sukun, mim sukun −1;
//    bisa membetulkan sebelum 3 kali = tidak dikurangi. Nilai surah = 100 − pengurangan, nilai ujian = rata-rata surah yang diuji.
//  • Yang menguji: penguji di jadwal itu, atau pengelola tahfizh (admin, pendamping, kepala/TU, koordinator tahfizh).
//  • Bila ujian lebih dari sekali, guru memilih nilai yang dipakai.
//  • Catatan ujian disimpan di perangkat tiap 2 detik dan ke server saat berubah (paling sering 15 detik) → bisa dilanjutkan.
//  • Dokumen (PDF, Excel, WhatsApp) dan catatan untuk rapor tetap berbahasa Indonesia; yang tiga bahasa hanya layarnya.
//  Data (kuliah_pengaturan, per ruang):
//  Semua kunci tahfizh:* tertutup dari luar (SQL 16): baca & tulis HANYA lewat _kvServer / _kvAmbil / _kvGabung (src/profil.js), jangan lewat supa.
//    "tahfizh:ujian:<TP>:<sem>:<id>" → { siswa, nama, kelas, kelasNm, uji, ujiNm, dari, sampai, tgl, jam, menit, st, jalan, hasil, oleh, t }
//    "tahfizh:pakai:<TP>:<sem>"      → { [siswaId]: id ujian yang nilainya dipakai }
//    "tahfizh:atur"                  → { lulus, besar, kecil, koor:[guruId] }
// ============================================================
[
  ["tqJadwal", "Jadwal", "Schedule", "الجدول"], ["tqHasil", "Hasil", "Results", "النتائج"], ["tqTambah", "Tambah Jadwal", "Add Schedule", "إضافة موعد"], ["tqLatih", "Latihan Menguji", "Practice Exam", "تدريب على الاختبار"], ["tqLatihK", "Coba dengan siswa latihan. Nilainya tidak disimpan.", "Try with a practice student. Nothing is saved.", "جرّب مع طالب تدريبي، ولا تُحفظ الدرجة."],
  ["tqHanyaA", "Halaman ini ada di ruang Paket A", "This page belongs to the Paket A room", "هذه الصفحة في غرفة الحزمة أ"], ["tqGagal", "Belum bisa dimuat", "Could not load", "تعذّر التحميل"], ["tqKlsS", "Semua kelas", "All classes", "كل الصفوف"], ["tqBelumSimpan", "Belum tersimpan: {0}", "Not saved: {0}", "لم يُحفظ: {0}"], ["tqBelumHapus", "Belum terhapus: {0}", "Not deleted: {0}", "لم يُحذف: {0}"], ["tqHapusOk", "Terhapus", "Deleted", "تم الحذف"],
  ["tqNext", "Ujian berikutnya", "Next exam", "الاختبار القادم"], ["tqPutus", "Ujian terputus, catatannya aman", "Exam interrupted, notes are safe", "انقطع الاختبار والملاحظات محفوظة"], ["tqMulai", "Mulai ujian", "Start exam", "ابدأ الاختبار"], ["tqLanjutU", "Lanjutkan ujian", "Resume exam", "متابعة الاختبار"], ["tqMenit", "{0} menit", "{0} min", "{0} دقيقة"], ["tqSampai", "{0} sampai {1}", "{0} to {1}", "{0} إلى {1}"],
  ["tqRkJ", "Ujian semester ini", "Exams this semester", "اختبارات هذا الفصل"], ["tqRkK", "Yang selesai diuji langsung masuk tab Hasil.", "Finished exams go straight to the Results tab.", "تنتقل الاختبارات المنتهية مباشرة إلى تبويب النتائج."], ["tqSdUji", "sudah diuji", "tested", "تم اختبارهم"], ["tqTunggu", "Menunggu", "Waiting", "في الانتظار"], ["tqRata", "Rata-rata", "Average", "المتوسط"], ["tqUlang", "Mengulang", "Retake", "إعادة"], ["tqUlangK", "Jadwalkan lagi", "Reschedule", "أعد الجدولة"], ["tqLewatK", "{0} terlewat", "{0} missed", "{0} فائت"], ["tqTepat", "Tidak ada yang terlewat", "None missed", "لا يوجد فائت"],
  ["tqJdJ", "Jadwal ujian", "Exam schedule", "جدول الاختبارات"], ["tqSaya", "Jadwal saya", "Mine", "جدولي"], ["tqSemua", "Semua", "All", "الكل"], ["tqTgA", "{0} dari {1} sudah diuji", "{0} of {1} tested", "تم اختبار {0} من {1}"], ["tqTgS", "Semua sudah diuji", "All tested", "تم اختبار الجميع"], ["tqHariIni", "Hari ini", "Today", "اليوم"],
  ["tqJalan", "Berjalan", "In progress", "جارٍ"], ["tqSudah", "Sudah diuji", "Tested", "تم الاختبار"], ["tqLewat", "Terlewat", "Missed", "فائت"], ["tqRinci", "Rincian", "Details", "التفاصيل"], ["tqUbah", "Ubah", "Edit", "تعديل"],
  ["tqJd0", "Belum ada jadwal", "No schedule yet", "لا يوجد جدول بعد"], ["tqJd0S", "Belum ada jadwal menguji untuk Anda", "You have no exams to give yet", "ليس لديك مواعيد اختبار بعد"], ["tqJd0K", "Tekan Tambah Jadwal untuk menyusunnya.", "Press Add Schedule to create one.", "اضغط إضافة موعد لإعداده."], ["tqJd0G", "Jadwal disusun koordinator tahfizh. Sambil menunggu, coba latihan dulu.", "The tahfizh coordinator sets the schedule. Try a practice exam meanwhile.", "يضع منسق التحفيظ الجدول. جرّب التدريب أثناء الانتظار."],
  ["tqHsJ", "Hasil ujian", "Exam results", "نتائج الاختبار"], ["tqHsK", "Tiap butir satu surah. Emas: 95 ke atas. Merah: di bawah batas {0}.", "Each bead is one surah. Gold: 95 and above. Red: below {0}.", "كل حبة سورة واحدة. الذهبي: 95 فأكثر. الأحمر: أقل من {0}."], ["tqPilihN", "Pilih nilai yang dipakai", "Choose the grade to use", "اختر الدرجة المعتمدة"], ["tqUjianN", "Ujian {0}: {1} ({2})", "Exam {0}: {1} ({2})", "الاختبار {0}: {1} ({2})"], ["tqUjianKe", "Ujian {0}", "Exam {0}", "الاختبار {0}"], ["tqUjiLagi", "Uji lagi", "Test again", "اختبار مجددًا"], ["tqN0", "Nilai belum dipilih", "No grade chosen", "لم تُختر الدرجة"], ["tqHs0", "Belum ada hasil", "No results yet", "لا توجد نتائج بعد"], ["tqHs0K", "Nilai muncul setelah ujian selesai.", "Grades appear once an exam is finished.", "تظهر الدرجات بعد انتهاء الاختبار."], ["tqPakaiOk", "Nilai yang dipakai tersimpan", "Grade choice saved", "تم حفظ الدرجة المعتمدة"], ["tqDipakai", "Dipakai di rapor", "Used in report", "معتمدة في التقرير"],
  ["tqP5", "Mumtaz", "Mumtaz", "ممتاز"], ["tqP4", "Jayyid Jiddan", "Jayyid Jiddan", "جيد جدًا"], ["tqP3", "Jayyid", "Jayyid", "جيد"], ["tqP2", "Maqbul", "Maqbul", "مقبول"], ["tqP1", "Perlu Bimbingan", "Needs Guidance", "يحتاج إلى توجيه"], ["tqLulus", "Lulus", "Passed", "ناجح"],
  ["tqSurah", "Surah", "Surah", "السورة"], ["tqNilai", "Nilai", "Grade", "الدرجة"], ["tqJs0", "Lupa", "Forgot", "نسيان"], ["tqJs1", "Dibetulkan", "Self-corrected", "صحّحه"], ["tqJs2", "Mad", "Madd", "المد"], ["tqJs3", "Nun & Mim", "Nun & Mim", "النون والميم"], ["tqCatU", "Catatan penguji", "Examiner's note", "ملاحظة المختبِر"], ["tqHapusH", "Hapus hasil", "Delete result", "حذف النتيجة"],
  ["tqHpH", "Hapus hasil ujian ini?", "Delete this exam result?", "حذف نتيجة هذا الاختبار؟"], ["tqHpJ", "Hapus jadwal ini?", "Delete this schedule?", "حذف هذا الموعد؟"], ["tqHpHK", "Nilai {0} akan hilang dan tidak bisa dikembalikan.", "The grade {0} will be lost and cannot be restored.", "ستُفقد الدرجة {0} ولا يمكن استعادتها."], ["tqHpJK", "Ujian ini sedang berjalan, catatannya ikut hilang.", "This exam is in progress; its notes will be lost too.", "هذا الاختبار جارٍ، وستُفقد ملاحظاته."], ["tqHapus", "Hapus", "Delete", "حذف"], ["tqBatal", "Batal", "Cancel", "إلغاء"], ["tqKembali", "Kembali", "Back", "رجوع"],
  ["tqEks", "Ekspor jadwal", "Export schedule", "تصدير الجدول"], ["tqEksK", "PDF, Excel, atau WhatsApp, tanpa nilai", "PDF, Excel, or WhatsApp, without grades", "PDF أو Excel أو واتساب، دون الدرجات"], ["tqEksI", "Yang sudah diuji ikut dicoret. Nilainya tidak dicantumkan.", "Tested students are crossed out. Grades are not included.", "يُشطب من تم اختباره، ولا تُذكر الدرجات."], ["tqTgl", "Tanggal", "Date", "التاريخ"], ["tqTglS", "Semua tanggal", "All dates", "كل التواريخ"], ["tqPenguji", "Penguji", "Examiner", "المختبِر"], ["tqPengujiS", "Semua penguji", "All examiners", "كل المختبِرين"], ["tqEksN", "{0} jadwal akan diekspor", "{0} schedules will be exported", "سيتم تصدير {0} موعدًا"], ["tqEksPdf", "Cetak atau simpan", "Print or save", "طباعة أو حفظ"], ["tqEksXls", "Bisa diolah lagi", "Editable sheet", "جدول قابل للتعديل"], ["tqEksWa", "Buka WhatsApp", "Open WhatsApp", "فتح واتساب"], ["tqSalin", "Salin teks", "Copy text", "نسخ النص"], ["tqSalinK", "Untuk ditempel di grup", "To paste in a group", "للصقه في المجموعة"], ["tqWaP", "Jadwalnya terlalu panjang untuk dibuka langsung. Pakai Salin teks, atau pilih satu tanggal.", "The schedule is too long to open directly. Use Copy text, or pick one date.", "الجدول طويل جدًا لفتحه مباشرة. استخدم نسخ النص أو اختر تاريخًا واحدًا."], ["tqSalinOk", "Teks jadwal tersalin, tempel di WhatsApp", "Schedule copied, paste it in WhatsApp", "تم نسخ الجدول، الصقه في واتساب"], ["tqSalinG", "Belum tersalin. Coba tombol WhatsApp.", "Not copied. Try the WhatsApp button.", "لم يُنسخ. جرّب زر واتساب."], ["tqPdfOk", "Pilih \"Simpan sebagai PDF\" di jendela cetak", "Choose \"Save as PDF\" in the print window", "اختر \"حفظ بصيغة PDF\" في نافذة الطباعة"],
  ["tqAtur", "Pengaturan ujian", "Exam settings", "إعدادات الاختبار"], ["tqAturK", "Batas lulus, suara, dan koordinator", "Passing grade, sounds, and coordinators", "درجة النجاح والأصوات والمنسقون"], ["tqBatas", "Batas nilai lulus", "Passing grade", "درجة النجاح"], ["tqBatasK", "Hanya saran untuk penguji", "Only a suggestion for examiners", "مجرد اقتراح للمختبِر"], ["tqSuara", "Suara saat menguji", "Exam sounds", "أصوات الاختبار"], ["tqSB", "Kelas 3–6", "Grades 3–6", "الصفوف 3–6"], ["tqSK", "Kelas 1–2", "Grades 1–2", "الصفان 1–2"], ["tqSKk", "Lembut: tanpa jantung dan layar merah", "Soft: no heartbeat or red screen", "هادئ: دون نبضات أو شاشة حمراء"], ["tqSn0", "Penuh", "Full", "كامل"], ["tqSn1", "Tanpa detik", "No ticking", "دون تكتكة"], ["tqSn2", "Lembut", "Soft", "هادئ"], ["tqSn3", "Mati", "Off", "صامت"], ["tqSnL", "Suara", "Sound", "الصوت"],
  ["tqCth", "Contoh suara", "Sound samples", "نماذج الأصوات"], ["tqCthK", "Detik hanya berbunyi di 1 menit terakhir.", "Ticking only plays in the last minute.", "تُسمع التكتكة في الدقيقة الأخيرة فقط."], ["tqC0", "Ditegur", "Warned", "تنبيه"], ["tqC1", "Kesempatan terakhir", "Last chance", "الفرصة الأخيرة"], ["tqC2", "Tetap salah", "Still wrong", "ما زال خطأ"], ["tqC3", "Mad, nun, mim", "Madd, nun, mim", "المد والنون والميم"], ["tqC4", "Waktu habis", "Time is up", "انتهى الوقت"], ["tqC5", "Teguran lembut", "Soft warning", "تنبيه هادئ"],
  ["tqKoor", "Koordinator tahfizh", "Tahfizh coordinators", "منسقو التحفيظ"], ["tqKoorK", "Tercatat juga sebagai jabatan di Data Guru.", "Also recorded as a position in Teacher Data.", "يُسجَّل أيضًا كمنصب في بيانات المعلمين."], ["tqKoor0", "Belum ada", "None yet", "لا يوجد"], ["tqKoorT", "Tambah koordinator", "Add coordinator", "إضافة منسق"], ["tqPilGuru", "Pilih guru", "Choose a teacher", "اختر معلمًا"], ["tqKoorL", "Lepas {0} dari koordinator", "Remove {0} as coordinator", "إزالة {0} من المنسقين"], ["tqKoorOk", "Koordinator tahfizh tercatat di Data Guru", "Tahfizh coordinator recorded in Teacher Data", "تم تسجيل منسق التحفيظ في بيانات المعلمين"], ["tqKoorX", "Jabatan koordinator tahfizh dilepas", "Tahfizh coordinator role removed", "أُزيل منصب منسق التحفيظ"], ["tqAturOk", "Pengaturan tersimpan", "Settings saved", "تم حفظ الإعدادات"], ["tqGuru", "Guru", "Teacher", "معلم"],
  ["tqFmU", "Ubah jadwal", "Edit schedule", "تعديل الموعد"], ["tqFmK", "Pilih siswa, waktu, lalu surahnya", "Choose students, time, then surahs", "اختر الطلاب والوقت ثم السور"], ["tqFmW", "Waktu dan penguji", "Time and examiner", "الوقت والمختبِر"], ["tqFmS", "Surah yang diuji", "Surahs to test", "السور المختبَرة"], ["tqJamM", "Jam mulai", "Start time", "وقت البدء"], ["tqLama", "Menit per siswa", "Minutes per student", "الدقائق لكل طالب"], ["tqDari", "Dari surah", "From surah", "من سورة"], ["tqKe", "Sampai surah", "To surah", "إلى سورة"], ["tqAda", "sudah dijadwalkan", "already scheduled", "مجدول مسبقًا"], ["tqSw0", "Belum ada siswa aktif di kelas ini.", "No active students in this class.", "لا يوجد طلاب نشطون في هذا الصف."], ["tqUrut", "{0} siswa berurutan, {1} sampai {2}", "{0} students in a row, {1} to {2}", "{0} طلاب بالتتابع، من {1} إلى {2}"], ["tqUrut1", "{0} sampai {1}", "{0} to {1}", "من {0} إلى {1}"], ["tqJmlS", "{0} surah", "{0} surahs", "{0} سور"], ["tqSimpanJ", "Simpan jadwal", "Save schedule", "حفظ الموعد"], ["tqW1", "Pilih siswanya dulu", "Choose students first", "اختر الطلاب أولًا"], ["tqW2", "Isi tanggal dan jamnya dulu", "Fill in the date and time first", "أدخل التاريخ والوقت أولًا"], ["tqW3", "Pilih pengujinya dulu", "Choose the examiner first", "اختر المختبِر أولًا"], ["tqW4", "ujian ini sudah dimulai atau dihapus", "this exam has already started or been deleted", "بدأ هذا الاختبار أو حُذف"], ["tqJdOk", "{0} jadwal tersimpan", "{0} schedules saved", "تم حفظ {0} موعدًا"],
  // layar ujian
  ["tqL0", "Siswa lupa di ayat 2. Ketuk angka 2.", "The student forgets verse 2. Tap number 2.", "نسي الطالب الآية 2. اضغط الرقم 2."], ["tqL1", "Tekan Tegur sekali. Nilai belum berkurang.", "Press Warn once. No deduction yet.", "اضغط تنبيه مرة. لا خصم بعد."], ["tqL2", "Siswa ingat lagi. Tekan Bisa membetulkan.", "The student remembers. Press Self-corrected.", "تذكّر الطالب. اضغط صحّح بنفسه."], ["tqL3", "Sekarang salah di ayat 4. Ketuk angka 4.", "Now a mistake in verse 4. Tap number 4.", "الآن خطأ في الآية 4. اضغط الرقم 4."], ["tqL4", "Tetap salah. Tekan Tegur sampai 3 kali, nilai turun 3.", "Still wrong. Press Warn 3 times, the grade drops by 3.", "ما زال خطأ. اضغط تنبيه 3 مرات فتنقص الدرجة 3."], ["tqL5", "Mad kurang panjang. Tekan Mad, nilai turun 1.", "The madd is too short. Press Madd, the grade drops by 1.", "المد قصير. اضغط المد فتنقص الدرجة 1."], ["tqL6", "Salah tekan? Tekan Urungkan, nilainya kembali.", "Pressed by mistake? Press Undo, the grade returns.", "ضغطت خطأ؟ اضغط تراجع فتعود الدرجة."], ["tqL7", "Surah ini selesai. Tekan Surah selesai.", "This surah is done. Press Surah done.", "انتهت هذه السورة. اضغط انتهت السورة."], ["tqL8", "Ketuk jam untuk mendengar 10 detik terakhir.", "Tap the clock to hear the last 10 seconds.", "اضغط الساعة لسماع آخر 10 ثوانٍ."], ["tqL9", "Sudah paham? Coba bebas, lalu tekan Akhiri.", "Got it? Try freely, then press Finish.", "فهمت؟ جرّب بحرية ثم اضغط إنهاء."],
  ["tqLSalah", "Belum tepat, coba lagi", "Not quite, try again", "ليس صحيحًا، حاول مجددًا"], ["tqLKe", "Latihan {0} dari {1}", "Practice {0} of {1}", "التدريب {0} من {1}"], ["tqKeluar", "Keluar", "Exit", "خروج"], ["tqLNama", "Siswa Latihan", "Practice Student", "طالب تدريبي"], ["tqLayar", "Ujian tahfizh", "Tahfizh exam", "اختبار التحفيظ"], ["tqDijeda", "Dijeda", "Paused", "متوقف"], ["tqHabis", "Waktu habis", "Time is up", "انتهى الوقت"], ["tqSisa", "Sisa waktu", "Time left", "الوقت المتبقي"], ["tqSrS", "surah selesai", "surahs done", "سور منتهية"], ["tqSalahN", "{0} kesalahan", "{0} mistakes", "{0} أخطاء"], ["tqNl", "nilai", "grade", "الدرجة"], ["tqPilAyat", "Pilih ayat", "Choose verse", "اختر الآية"], ["tqAyat", "Ayat {0}", "Verse {0}", "الآية {0}"],
  ["tqLupaA", "Lupa atau salah, ayat {0}", "Forgot or wrong, verse {0}", "نسيان أو خطأ، الآية {0}"], ["tqTajA", "Tajwid, ayat {0}", "Tajwid, verse {0}", "التجويد، الآية {0}"], ["tqKsm", "{0} dari 3 kesempatan", "{0} of 3 chances", "{0} من 3 فرص"], ["tqTegur", "Tegur, kesempatan {0}", "Warn, chance {0}", "تنبيه، الفرصة {0}"], ["tqTegur3", "Tetap salah, kurangi 3", "Still wrong, deduct 3", "ما زال خطأ، اخصم 3"], ["tqJ_lupa", "Lupa atau salah", "Forgot or wrong", "نسيان أو خطأ"], ["tqJ_sendat", "Bisa membetulkan", "Self-corrected", "صحّح بنفسه"], ["tqJ_mad", "Mad", "Madd", "المد"], ["tqJ_nun", "Nun sukun", "Nun sukun", "النون الساكنة"], ["tqJ_mim", "Mim sukun", "Mim sukun", "الميم الساكنة"],
  ["tqSrOk", "Surah selesai", "Surah done", "انتهت السورة"], ["tqSrLj", "Surah selesai, lanjut", "Surah done, next", "انتهت السورة، التالي"], ["tqLanjut", "Lanjutkan", "Resume", "متابعة"], ["tqJeda", "Jeda", "Pause", "إيقاف"], ["tqUrung", "Urungkan", "Undo", "تراجع"], ["tqAkhiri", "Akhiri", "Finish", "إنهاء"], ["tqCtJ", "Catatan kesalahan", "Mistake log", "سجل الأخطاء"], ["tqCtN", "{0} catatan", "{0} notes", "{0} ملاحظات"], ["tqCt0", "Belum ada kesalahan. Barakallahu fiikum.", "No mistakes yet. Barakallahu fiikum.", "لا أخطاء بعد. بارك الله فيكم."], ["tqSrAy", "{0} ayat {1}", "{0} verse {1}", "{0} الآية {1}"],
  ["tqAkJ", "Akhiri ujian sekarang?", "Finish the exam now?", "إنهاء الاختبار الآن؟"], ["tqAkK", "Masih ada {0} surah yang belum diuji. Nilainya dikosongkan.", "{0} surahs are not tested yet. Their grades stay empty.", "بقيت {0} سور دون اختبار، وستبقى درجاتها فارغة."], ["tqAkS", "Semua surah sudah diuji.", "All surahs have been tested.", "تم اختبار كل السور."], ["tqAkY", "Akhiri ujian", "Finish exam", "إنهاء الاختبار"], ["tqAkT", "Lanjut menguji", "Keep testing", "متابعة الاختبار"],
  ["tqHLat", "Hasil latihan", "Practice result", "نتيجة التدريب"], ["tqHUj", "Hasil ujian tahfizh", "Tahfizh exam result", "نتيجة اختبار التحفيظ"], ["tqHSr", "{0} dari {1} surah", "{0} of {1} surahs", "{0} من {1} سور"], ["tqHMn", "{0} dari {1} menit", "{0} of {1} min", "{0} من {1} دقيقة"], ["tqHLatK", "Latihan selesai. Di ujian asli, penguji memilih Lulus atau Mengulang di sini, lalu nilainya masuk Hasil.", "Practice done. In a real exam, the examiner chooses Passed or Retake here, then the grade goes to Results.", "انتهى التدريب. في الاختبار الحقيقي يختار المختبِر ناجح أو إعادة هنا، ثم تنتقل الدرجة إلى النتائج."], ["tqLatSl", "Selesai latihan", "Finish practice", "إنهاء التدريب"], ["tqLatUl", "Ulangi latihan", "Practice again", "إعادة التدريب"], ["tqSaran", "Saran", "Suggestion", "اقتراح"], ["tqSr1", "lanjutkan, {0} surah belum diuji", "continue, {0} surahs not tested", "تابع، بقيت {0} سور"], ["tqSr2", "Lulus, mencapai batas {0}", "Passed, reached {0}", "ناجح، بلغ الحد {0}"], ["tqSr3", "Mengulang, di bawah batas {0}", "Retake, below {0}", "إعادة، أقل من الحد {0}"], ["tqLulusS", "Lulus, simpan nilai", "Passed, save grade", "ناجح، احفظ الدرجة"], ["tqKmb", "Kembali ke ujian", "Back to exam", "العودة إلى الاختبار"],
  ["tqCpK", "Boleh kosong. Terbaca oleh musyrif.", "Optional. The musyrif can read it.", "اختياري، ويقرؤها المشرف."], ["tqCpP", "Tulis yang perlu dilatih", "Write what needs practice", "اكتب ما يحتاج إلى تدريب"], ["tqCpR", "Cantumkan catatan ini di rapor", "Show this note in the report", "أدرج هذه الملاحظة في التقرير"], ["tqRcS", "Rincian per surah", "Details per surah", "التفاصيل لكل سورة"], ["tqRcK", "Surah yang belum diuji tetap kosong", "Untested surahs stay empty", "تبقى السور غير المختبَرة فارغة"],
  ["tqG1", "Belum bisa dimulai, periksa internet: {0}", "Cannot start, check the internet: {0}", "تعذّر البدء، تحقق من الإنترنت: {0}"], ["tqG2", "Ujian ini sudah selesai", "This exam is already finished", "انتهى هذا الاختبار"], ["tqG3", "Jadwal ini sudah dihapus", "This schedule was deleted", "حُذف هذا الموعد"], ["tqG4", "Ujian ini sedang berjalan", "This exam is in progress", "هذا الاختبار جارٍ"], ["tqG4K", "{0} mungkin sedang diuji di HP lain. Lanjutkan di sini?", "{0} may be tested on another phone. Continue here?", "ربما يُختبر {0} على هاتف آخر. هل تتابع هنا؟"], ["tqG5", "Internet terputus. Ujian tetap jalan, catatan aman di HP ini.", "Internet lost. The exam continues, notes are safe on this phone.", "انقطع الإنترنت. يستمر الاختبار والملاحظات محفوظة على هذا الهاتف."], ["tqG6", "Nilai belum tersimpan, catatannya aman di HP ini. Coba lagi: {0}", "Grade not saved, notes are safe on this phone. Try again: {0}", "لم تُحفظ الدرجة والملاحظات محفوظة على هذا الهاتف. حاول مجددًا: {0}"], ["tqSimpanOk", "Nilai {0} tersimpan", "Grade for {0} saved", "تم حفظ درجة {0}"], ["tqSimpanW", "Nilai {0} tersimpan, tetapi nilai yang dipakai perlu dipilih di Hasil", "Grade for {0} saved, but choose the grade to use in Results", "تم حفظ درجة {0}، لكن اختر الدرجة المعتمدة في النتائج"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });
const UT = (() => {
  const HAL = "ujian-tahfizh", RUANG = "A";
  const JS = [["Lupa", 3], ["Dibetulkan", 0], ["Mad", 1], ["Nun & Mim", 1]];
  const JL = { lupa: 0, sendat: 1, mad: 2, nun: 3, mim: 3 };
  const CEPAT = ["Mad masih sering pendek", "Dengung nun dan mim perlu dilatih", "Hafalan perlu murajaah", "Bacaan sudah lancar"]; // masuk ke rapor, jadi tetap berbahasa Indonesia
  const LT = ["ayat2", "tegur", "sendat", "ayat4", "tegur3", "mad", "urung", "lanjut", "jam", "bebas"]; // kalimatnya: tqL0…tqL9
  const D = { th: "", sem: "", ujian: {}, pakai: {}, atur: { lulus: 75, besar: 0, kecil: 2, koor: [] }, siswa: [], kelas: [], guru: [], tab: "jadwal", saya: null, fKelas: "", siap: false, galat: "", bhs: "", arah: 0 };
  let SQ = null, E = null, F = null, sel = null, lay = null, dlg = null, TF = null, urut = 0;
  const e = (s) => escapeHtml(String(s == null ? "" : s)), $ = (i) => document.getElementById(i);
  const f = (n) => (n == null ? "-" : (Math.round(n * 10) / 10).toLocaleString("id-ID")), rt = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const nh = (a) => Math.max(0, 100 - a.reduce((s, x, i) => s + x * JS[i][1], 0));
  const pred = (n) => (n == null ? "-" : n >= 95 ? "Mumtaz" : n >= 85 ? "Jayyid Jiddan" : n >= 75 ? "Jayyid" : n >= 65 ? "Maqbul" : "Perlu Bimbingan"); // untuk dokumen
  const predT = (n) => (n == null ? "–" : t("tqP" + (n >= 95 ? 5 : n >= 85 ? 4 : n >= 75 ? 3 : n >= 65 ? 2 : 1))); // untuk layar
  const batasMenit = (v) => Math.min(180, Math.max(1, Math.round(+v) || 15));
  const su = (n) => (SQ[n] ? SQ[n][1] : "Surah " + n), ar = (n) => (SQ[n] ? SQ[n][0].normalize("NFC").replace(/[ً-ٰٟۖ-ۭـ]/g, "").replace(/ٱ/g, "ا") : ""), ay = (n) => (SQ[n] ? SQ[n][2] : 1);
  const sn = (n) => (STATE.lang === "ar" ? ar(n) : su(n)); // nama surah di layar mengikuti bahasa
  const daftar = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + (b >= a ? i : -i));
  const tingkat = (nm) => +(String(nm || "").match(/\d+/) || [9])[0];
  const kls = (n) => { const s = formatKelasLabel(String(n || "-")); return /^kelas/i.test(s) ? s : "Kelas " + s; };
  const pendek = (n) => String(n || "").split(",")[0];
  const tg = (x, o) => (x ? new Date(x + "T12:00:00").toLocaleDateString("id-ID", o || { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-");
  const tgl = (x, o) => (x ? new Date(x + "T12:00:00").toLocaleDateString(brLokal(), o || { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-");

  // ── hak akses ──
  const lihat = () => !!STATE.modeLihat || !STATE.guruId;
  const kepala = () => !lihat() && (isAdmin() || rgPendamping() || isKepsekOrTU());
  // Koordinator = jabatan "Koordinator Tahfizh" di Data Guru (daftar lama di tahfizh:atur.koor tetap dibaca)
  const RJ = /koordinator.*tah?fi|tah?fi.*koordinator/i, NJ = "Koordinator Tahfizh", jabKoor = (id) => _jabatanGuru(id).some((j) => RJ.test(j.nama || ""));
  const daftarKoor = () => [...new Set([...(LOOKUP.guruJabatan || []).filter((j) => j.jabatan_master && RJ.test(j.jabatan_master.nama || "")).map((j) => j.guru_id), ...(D.atur.koor || [])])];
  const kelola = () => kepala() || (!lihat() && ((D.atur.koor || []).includes(STATE.guruId) || jabKoor(STATE.guruId)));
  const bolehUji = (x) => !lihat() && (x.uji === STATE.guruId || kelola());

  // ── data ──
  const kUjian = (id) => `tahfizh:ujian:${D.th}:${D.sem}:${id}`, kPakai = () => `tahfizh:pakai:${D.th}:${D.sem}`;
  function semKini(iso = tanggalISO()) { const [y, m, d] = iso.split("-").map(Number); return m >= 7 && !(m === 12 && d > 20) ? [`${y}/${y + 1}`, "ganjil"] : [m === 12 ? `${y}/${y + 1}` : `${y - 1}/${y}`, "genap"]; }
  function semGeser([th, s], n) { const y = +th.slice(0, 4), k = y * 2 + (s === "genap" ? 1 : 0) + n, a = Math.floor(k / 2); return [`${a}/${a + 1}`, k % 2 ? "genap" : "ganjil"]; }
  const semNm = (th, s) => `Semester ${s === "genap" ? "Genap" : "Ganjil"} ${th}`;
  async function muatSurah() { if (!SQ) { const r = await fetch("assets/quran/surah.json"); if (!r.ok) throw new Error("daftar surah gagal dimuat"); SQ = await r.json(); } }
  async function ambil(segar) { // juga dipakai Nilai & Rapor Qur'an (src/nilai-quran.js)
    const ini = ++urut; if (segar && typeof hematBacaBersihkan === "function") hematBacaBersihkan();
    if (!D.th) [D.th, D.sem] = semKini();
    try {
      await Promise.all([ensureLookups(), muatSurah()]);
      const [u, atur, pk, s, g] = await Promise.all([
        _kvServer("daftar", { awalan: kUjian("") }).then((x) => x.isi || []),
        _kvAmbil("tahfizh:atur", null), _kvAmbil(kPakai(), {}),
        supa.from("siswa").select("id,nama,kelas_id").eq("status_aktif", true).order("nama").then(unwrap),
        supaSemua.from("guru").select("id,nama,ruang").eq("status_aktif", true).order("nama").then(unwrap),
      ]);
      if (ini !== urut) return false;
      D.ujian = Object.fromEntries(u.filter((x) => x.nilai).map((x) => [x.kunci.split(":").pop(), x.nilai]));
      if (atur) Object.assign(D.atur, atur);
      D.pakai = pk || {};
      D.siswa = s; D.kelas = LOOKUP.kelas; D.guru = g.filter((x) => (x.ruang || []).includes(RUANG));
      D.siap = true; D.galat = "";
    } catch (x) { console.error(x); if (ini !== urut) return false; D.galat = x.message || String(x); }
    return true;
  }
  async function tulis(id, x) { await _kvServer("simpanBaris", { baris: [{ kunci: kUjian(id), nilai: x }] }); D.ujian[id] = x; }
  async function segarkan(id) { const x = await _kvAmbil(kUjian(id), null); if (x) D.ujian[id] = x; else delete D.ujian[id]; return D.ujian[id]; }
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const semua = () => Object.entries(D.ujian).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.tgl + a.jam + a.nama).localeCompare(b.tgl + b.jam + b.nama));
  const selesai = (x) => x.st === "Lulus" || x.st === "Mengulang";
  const KS = "ut:jalan";
  const lokal = () => { try { const x = JSON.parse(localStorage.getItem(KS)); return x && x.guru === STATE.guruId ? x : null; } catch (x) { return null; } };
  const lokalTulis = (x) => { try { if (x) localStorage.setItem(KS, JSON.stringify(x)); else localStorage.removeItem(KS); } catch (y) {} };

  // ── bagian tampilan ──
  const g = (n, k = "") => `<img src="assets/beranda/${n}.webp" alt="" class="${k}" width="56" height="56">`;
  const inis = (n) => pendek(n).replace(/[^\p{L} ]/gu, "").trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(), av = (n) => `<span class="av" aria-hidden="true">${e(inis(n))}</span>`;
  const avN = (n, i) => `<span class="nh-av" data-w="${i % 5}" aria-hidden="true">${e(inis(n))}</span>`;
  const cin = (p, isi, ket) => `<div class="cn"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="utE" x2="1" y2="1"><stop stop-color="#f7dd9c"/><stop offset="1" stop-color="#b9862f"/></linearGradient></defs><circle cx="60" cy="60" r="51" stroke="rgba(0,0,0,.38)" stroke-width="12"/><circle cx="60" cy="60" r="51" stroke="url(#utE)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${Math.max(0, p || 0) * 3.204} 400" ${p ? "" : 'opacity="0"'}/></svg><span><b class="num">${isi}</b><small>${ket}</small></span></div>`;
  const hd = (i, j, k = "", x = "") => `<div class="hd">${i ? g(i) : ""}<div><h2>${j}</h2>${k ? `<p class="r">${k}</p>` : ""}</div>${x}</div>`;
  const opsi = (a, p) => a.map(([v, n]) => `<option value="${e(v)}" ${String(v) === String(p) ? "selected" : ""}>${e(n)}</option>`).join("");
  const opsiSurah = (p) => opsi(daftar(114, 1).map((n) => [n, `${sn(n)} (${n})`]), p);
  const rentang = (x) => (x.dari === x.sampai ? su(x.dari) : `${su(x.dari)} sampai ${su(x.sampai)}`), rentangT = (x) => (x.dari === x.sampai ? sn(x.dari) : brT("tqSampai", sn(x.dari), sn(x.sampai)));
  const stT = (x) => t({ Lulus: "tqLulus", Mengulang: "tqUlang", Berjalan: "tqJalan" }[x.st] || "tqTunggu"), nmKls = (n) => e(brKelasNama(n)), jamT = (j) => `<bdi dir="ltr">${e(String(j || "").replace(":", "."))}</bdi>`;
  const ring = (p, isi, ket, k = "") => `<div class="nh-ring ${k}" style="--nhp:${Math.max(0, Math.min(100, p || 0))}%"><span><b class="bd-a">${isi}</b>${ket ? `<small>${ket}</small>` : ""}</span></div>`;

  // ── halaman ──
  function buka() {
    if (STATE.ruang !== RUANG) return toast(t("tqHanyaA"), "warn");
    if (typeof _jurnalTertundaMengunci === "function" && _jurnalTertundaMengunci()) { tampilkanJurnalTertunda(); toast(t("jaKunciT"), "warn"); return; }
    if (STATE.currentPage === "absensi-guru" && typeof stopGPSMonitor === "function") stopGPSMonitor();
    sel = _rgBukaHal(HAL, t("smM_" + HAL), `<div class="rka tq" id="ut-hal"></div>`); gambar(); muat();
  }
  const isiHal = () => [$("ut-isi")].filter(Boolean);
  function kerangka(w) {
    D.bhs = STATE.lang; qs("topbar-title").textContent = t("smM_" + HAL); const kl = D.siap && kelola();
    w.innerHTML = `<div class="bd nh-atas"><div class="nh-bar nh-papan"><div class="jp-tab rka-tab" data-gk-isi="#ut-isi">${[["jadwal", "tqJadwal"], ["hasil", "tqHasil"]].map(([k, j]) => `<button type="button" data-k="${k}" onclick="UT.tab('${k}')">${t(j)}</button>`).join("")}</div>
      <label class="nh-f nh-f-kelas tq-fk" ><span>${t("nhKelas")}</span><select class="input" id="ut-kls" aria-label="${t("nhKelas")}" onchange="UT.saring(this.value)"></select></label>
      <div class="nh-aksi"><button type="button" class="nh-kaca nh-prd" onclick="UT.periode()"><small>${t("nhPeriode")}</small><b id="ut-prd"></b></button><button type="button" class="nh-kaca" onclick="UT.menuKelola()">${t("nhKelola")}</button>${kl ? `<button type="button" class="bd-t3 em" onclick="UT.form()">${t("tqTambah")}</button>` : `<button type="button" class="bd-t3 em" onclick="UT.latihan()">${t("tqLatih")}</button>`}</div></div></div><div id="ut-isi" class="nh-isi"></div>`; w.dataset.kl = kl ? 1 : 0;
  }
  function gambar() {
    const w = $("ut-hal"); if (!w) return; if (!w.querySelector(".nh-bar") || D.bhs !== STATE.lang || w.dataset.kl !== (D.siap && kelola() ? "1" : "0")) kerangka(w);
    w.querySelectorAll(".rka-tab button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === D.tab))); $("ut-prd").textContent = D.th ? _nhPrd(D.sem === "genap" ? "Genap" : "Ganjil", D.th) : "";
    const s = $("ut-kls"), o = opsi([["", t("tqKlsS")], ...D.kelas.map((k) => [k.id, brKelasNama(k.nama_kelas)])], D.fKelas); if (s.dataset.o !== o) { s.innerHTML = o; s.dataset.o = o; } s.value = D.fKelas;
    const v = $("ut-isi");
    if (!D.siap) { v.innerHTML = D.galat ? `<div class="bd"><section class="bd-kt3 bd-k12">${_abKosong("lonceng", t("tqGagal"), e(D.galat), `<button type="button" class="btn btn-accent" onclick="UT.muat(1)">${t("rkaUlang")}</button>`)}</section></div>` : loadingHTML(); return; }
    const L = semua(); v.innerHTML = `<div class="bd">${D.tab === "hasil" ? hasil(L) : jadwal(L)}</div>`;
  }
  // Isi lama tetap tampil sampai data baru siap, lalu bergeser (tanpa kedip)
  async function muat(segar) {
    const v = $("ut-isi"), ada = v && v.querySelector(".bd"); if (ada) { v.setAttribute("aria-busy", "true"); v.inert = true; }
    const ok = await ambil(segar); if (!ok) return; const x = $("ut-isi"); if (x) { x.removeAttribute("aria-busy"); x.inert = false; }
    if (D.galat && D.siap && ada) toast(brT("njGagal", D.galat), "err"); ada && D.arah ? gkGeser(isiHal, gambar, D.arah) : gambar(); D.arah = 0;
  }
  function jadwal(L) {
    const l = lokal(), hari = tanggalISO(), lx = l && l.th === D.th && l.sem === D.sem && D.ujian[l.id]; if (l && l.th === D.th && l.sem === D.sem && (!lx || selesai(lx))) lokalTulis(null);
    const putus = lx && !selesai(lx) ? { id: l.id, ...lx } : L.find((x) => x.st === "Berjalan" && x.uji === STATE.guruId);
    const n = putus || L.find((x) => x.st === "Terjadwal" && x.uji === STATE.guruId && x.tgl >= hari) || (kelola() && L.find((x) => x.st === "Terjadwal" && x.tgl >= hari));
    const saya = D.saya == null ? !kelola() && L.some((x) => x.uji === STATE.guruId) : D.saya, sd = L.filter(selesai), rr = rt(sd.map((x) => x.hasil.n)), lw = L.filter((x) => x.st === "Terjadwal" && x.tgl < hari).length, ul = sd.filter((x) => x.st === "Mengulang").length;
    const ak = (k, a, b) => `<div><dt>${t(k)}</dt><dd class="bd-a">${a}</dd><small>${b}</small></div>`;
    return `${n ? `<section class="bd-k12 nh-papan tq-tk"><span class="bd-ik3">${g(putus ? "jam" : "mushaf")}</span><div class="tq-tk-t"><small>${putus ? t("tqPutus") : `${t("tqNext")} · ${n.tgl === hari ? t("tqHariIni") : tgl(n.tgl, { weekday: "long", day: "numeric", month: "long" })}`}</small><h2><bdi>${e(n.nama)}</bdi></h2><p>${nmKls(n.kelasNm)} · ${rentangT(n)} · <bdi>${e(pendek(n.ujiNm))}</bdi></p></div><div class="tq-tk-j"><b>${jamT(n.jam)}</b><small>${brT("tqMenit", n.menit)}</small></div><button type="button" class="bd-t3 em" onclick="UT.mulai('${n.id}')">${t(putus ? "tqLanjutU" : "tqMulai")}</button></section>` : ""}
      ${L.length ? `<section class="bd-kt3 bd-k12 rka-rk">${ring(L.length ? (sd.length / L.length) * 100 : 0, `<b>${sd.length}</b><small>/${L.length}</small>`, t("tqSdUji"))}<div class="rka-rt"><h2>${t("tqRkJ")}</h2><p class="hr-ket">${t("tqRkK")}</p></div><dl>${ak("tqTunggu", L.length - sd.length, lw ? brT("tqLewatK", lw) : t("tqTepat"))}${ak("tqRata", rr == null ? "–" : f(rr), predT(rr))}${ak("tqUlang", ul, ul ? t("tqUlangK") : "–")}</dl></section>` : ""}
      <section class="bd-kt3 bd-k12 nh-kt tq-jdk"><div class="bd-hd"><h2>${t("tqJdJ")}</h2><div class="bd-pl"><button type="button" aria-pressed="${!!saya}" onclick="UT.punya(true)">${t("tqSaya")}</button><button type="button" aria-pressed="${!saya}" onclick="UT.punya(false)">${t("tqSemua")}</button></div></div><div id="ut-df">${daftarJd(L, saya)}</div></section>`;
  }
  function daftarJd(L, saya) {
    const J = L.filter((x) => (!saya || x.uji === STATE.guruId) && (!D.fKelas || x.kelas === D.fKelas)), H = {}, hari = tanggalISO(); J.forEach((x) => (H[x.tgl] = H[x.tgl] || []).push(x));
    // yang sudah diuji tetap tampil (dicoret & buram); tanggal yang semuanya selesai pindah ke bawah
    const T = Object.entries(H).sort((a, b) => a[1].every(selesai) - b[1].every(selesai) || a[0].localeCompare(b[0]));
    return T.map(([d, a]) => { const n = a.filter(selesai).length, x0 = new Date(d + "T12:00:00"); return `<div class="tq-hr ${n === a.length ? "sdh" : ""}"><div class="tq-tg ${d === hari ? "ini" : ""}" aria-hidden="true"><i>${x0.toLocaleDateString(brLokal(), { month: "short" })}</i><b data-angka-diam>${x0.getDate()}</b></div><div class="tq-hr-i"><header><h3>${tgl(d)}</h3>${d === hari ? `<span class="bd-cp bd-jr">${t("tqHariIni")}</span>` : ""}<span class="bd-cp ${n === a.length ? "bd-ok" : ""}">${n === a.length ? t("tqTgS") : brT("tqTgA", n, a.length)}</span></header>
      <div class="tq-jd">${a.map((x) => { const s = selesai(x), b = !s && bolehUji(x), lw = x.st === "Terjadwal" && x.tgl < hari; return `<article class="${s ? "sdh" : ""} ${x.st === "Berjalan" ? "jln" : ""} ${lw ? "lwt" : ""}"><div class="tq-jm"><b data-angka-diam>${jamT(x.jam)}</b><small>${brT("tqMenit", x.menit)}</small></div><div class="tq-jd-t"><b><bdi>${e(x.nama)}</bdi></b><span>${nmKls(x.kelasNm)} · <bdi>${e(pendek(x.ujiNm))}</bdi></span><em>${rentangT(x)}</em></div>
        ${x.st === "Berjalan" ? `<span class="bd-cp bd-jr">${t("tqJalan")}</span>` : s ? `<span class="bd-cp ${x.st === "Mengulang" ? "bd-no" : "bd-ok"}">${t(x.st === "Mengulang" ? "tqUlang" : "tqSudah")}</span>` : lw ? `<span class="bd-cp bd-no">${t("tqLewat")}</span>` : ""}
        ${s ? `<footer><button type="button" class="btn btn-outline" onclick="UT.rinci('${x.id}')">${t("tqRinci")}</button></footer>` : b ? `<footer><button type="button" class="btn btn-accent" onclick="UT.mulai('${x.id}')">${t(x.st === "Berjalan" ? "tqLanjutU" : "tqMulai")}</button>${kelola() ? `<button type="button" class="btn btn-outline" onclick="UT.form('${x.id}')">${t("tqUbah")}</button>` : ""}</footer>` : ""}</article>`; }).join("")}</div></div></div>`; }).join("") || _abKosong("kalender", t(saya ? "tqJd0S" : "tqJd0"), t(kelola() ? "tqJd0K" : "tqJd0G"), kelola() ? `<button type="button" class="btn btn-accent" onclick="UT.form()">${t("tqTambah")}</button>` : "");
  }
  // butir tasbih: satu surah satu butir, warna mengikuti nilainya
  const butir = (h, x) => `<div class="tq-tsb" role="img" aria-label="${brT("tqJmlS", Object.keys(h.per).length)}">${daftar(x.dari, x.sampai).filter((n) => h.per[n]).map((n) => { const v = nh(h.per[n]); return `<i class="${v >= 95 ? "em" : v < D.atur.lulus ? "kr" : ""}" title="${e(sn(n))}: ${v}"></i>`; }).join("")}</div>`;
  function hasil(L) {
    const per = {}; L.filter((x) => selesai(x) && (!D.fKelas || x.kelas === D.fKelas)).forEach((x) => (per[x.siswa] = per[x.siswa] || []).push(x));
    const R = Object.entries(per).sort((a, b) => tingkat(a[1][0].kelasNm) - tingkat(b[1][0].kelasNm) || a[1][0].nama.localeCompare(b[1][0].nama, "id"));
    return `<section class="bd-kt3 bd-k12 nh-kt"><div class="bd-hd"><h2>${t("tqHsJ")}</h2><span class="bd-cp">${brT("rkaNS", R.length)}</span></div>${R.length ? `<p class="hr-ket">${brT("tqHsK", D.atur.lulus)}</p>` : ""}${R.length ? `<div class="tq-hs">${R.map(([id, a], i) => {
      const p = a.find((x) => x.id === D.pakai[id]), boleh = a.some(bolehUji), akhir = p || a[a.length - 1], n = p ? p.hasil.n : null;
      return `<article class="${p ? "" : "blm"}"><header>${ring(n, n == null ? "–" : f(n), "", "kc")}<div><b><bdi>${e(a[0].nama)}</bdi></b><span>${nmKls(a[0].kelasNm)}</span><span class="bd-cp ${p ? (n >= D.atur.lulus ? "bd-ok" : "bd-no") : "bd-jr"}">${p ? predT(n) : t("tqN0")}</span></div></header>${butir(akhir.hasil, akhir)}
        ${boleh && (a.length > 1 || !p) ? `<select class="input" aria-label="${t("tqPilihN")}: ${e(a[0].nama)}" onchange="UT.pakai('${e(id)}',this.value)">${p ? "" : `<option value="" selected disabled>${t("tqPilihN")}</option>`}${opsi(a.map((x, j) => [x.id, brT("tqUjianN", j + 1, f(x.hasil.n), stT(x))]), p && p.id)}</select>` : ""}
        <footer><button type="button" class="btn btn-outline" onclick="UT.rinci('${akhir.id}')">${t("tqRinci")}</button>${kelola() ? `<button type="button" class="btn btn-outline" onclick="UT.form('${akhir.id}',1)">${t("tqUjiLagi")}</button>` : ""}</footer></article>`; }).join("")}</div>` : _abKosong("nota", t("tqHs0"), t("tqHs0K"))}</section>`;
  }
  // ── jendela: periode, kelola, pengaturan ──
  const pilSem = () => { const kini = semKini(), P = [-2, -1, 0, 1].map((n) => (n ? semGeser(kini, n) : kini)); if (!P.some((x) => x[0] === D.th && x[1] === D.sem)) P.push([D.th, D.sem]); return P; };
  function periode(fn = "UT.pakaiPrd()") { openModal(`<h3>${t("nhPeriode")}</h3><div class="hr-plh nh-2">${pilSem().map(([th, s]) => `<label class="aw-pil"><input type="radio" name="tq-sem" value="${th}|${s}" ${th === D.th && s === D.sem ? "checked" : ""}>${_abImg(s === "genap" ? "topi" : "kalender")}<span><b>${_nhSem(s === "genap" ? "Genap" : "Ganjil")}</b><small>${th}</small></span></label>`).join("")}</div><button type="button" class="btn btn-accent hr-pbs" onclick="${fn}">${t("nhTampil")}</button>`); }
  function pakaiPrd() { const v = document.querySelector("[name=tq-sem]:checked").value; closeModal(); if (v !== D.th + "|" + D.sem) gantiSem(v); }
  const arahSem = (v) => { const [a, b] = v.split("|"); return a === D.th ? (b === "genap" ? 1 : -1) : a > D.th ? 1 : -1; };
  function gantiSem(v) { D.arah = arahSem(v); [D.th, D.sem] = v.split("|"); return muat(); }
  const tmb = (img, a, k, klik) => `<button type="button" class="hr-pl" onclick="closeModal();${klik}"><span class="bd-ik3">${_abImg(img)}</span><span><b>${a}</b><small>${k}</small></span></button>`;
  function menuKelola() { openModal(`<h3>${t("nhKelola")} · ${t("smM_" + HAL)}</h3><div class="hr-plh nh-2">${[tmb("topi", t("tqLatih"), t("tqLatihK"), "UT.latihan()"), semua().length ? tmb("data", t("tqEks"), t("tqEksK"), "UT.ekspor()") : "", D.siap && kelola() ? tmb("lonceng", t("tqAtur"), t("tqAturK"), "UT.atur()") : "", tmb("jam", t("rkaUl"), t("rkaUlK"), "UT.muat(1)")].join("")}</div>`, { lebar: true }); }
  const pilSuara = (k) => `<div class="bd-pl tq-pl">${[0, 1, 2, 3].map((i) => `<button type="button" data-f="${k}${i}" aria-pressed="${i === +D.atur[k]}" onclick="UT.aturSuara('${k}',${i})">${t("tqSn" + i)}</button>`).join("")}</div>`;
  function atur() {
    if (!kelola()) return; const nm = (id) => pendek((D.guru.find((x) => x.id === id) || { nama: t("tqGuru") }).nama), koor = daftarKoor();
    njLukis("tqatur", `${njKp("lonceng", t("tqAtur"), t("tqAturK"))}<div class="tq-2"><section class="bd-kt3"><div class="tq-br"><label for="ut-lls"><b>${t("tqBatas")}</b><small>${t("tqBatasK")}</small></label><input class="input" id="ut-lls" type="number" min="0" max="100" value="${D.atur.lulus}" onchange="UT.simpanAtur({lulus:Math.min(100,Math.max(0,Math.round(+this.value)||0))})"></div><h4 class="hr-h4">${t("tqSuara")}</h4><p class="tq-lb">${t("tqSB")}</p>${pilSuara("besar")}<p class="tq-lb">${t("tqSK")} <small>${t("tqSKk")}</small></p>${pilSuara("kecil")}</section>
      <section class="bd-kt3"><h4>${t("tqCth")}</h4><p class="hr-ket">${t("tqCthK")}</p><div class="nj-chips">${[["tegur1", 0], ["tegur2", 0], ["lupa", 0], ["tajwid", 0], ["habis", 0], ["tegur1", 2]].map((x, i) => `<button type="button" class="nj-chip nj-chip-t" onclick="UT.bunyi('${x[0]}',${x[1]})">${t("tqC" + i)}</button>`).join("")}</div></section></div>
      ${kepala() ? `<section class="bd-kt3 tq-jr"><h4>${t("tqKoor")}</h4><p class="hr-ket">${t("tqKoorK")}</p><div class="nj-chips">${koor.map((id) => `<button type="button" class="nj-chip nj-chip-t" aria-label="${brT("tqKoorL", e(nm(id)))}" onclick="UT.koor('${e(id)}',0)"><bdi>${e(nm(id))}</bdi> <i aria-hidden="true">×</i></button>`).join("") || `<span class="hr-ket">${t("tqKoor0")}</span>`}</div><select class="input nj-lebar" aria-label="${t("tqKoorT")}" onchange="UT.koor(this.value,1)"><option value="">${t("tqKoorT")}</option>${opsi(D.guru.filter((x) => !koor.includes(x.id)).map((x) => [x.id, pendek(x.nama)]), "")}</select></section>` : ""}`);
  }
  const segar = () => { if (njAda("tqatur")) atur(); gambar(); };
  async function simpanAtur(p) { if (!kelola()) return; const baru = { ...D.atur, ...p }; try { await _kvServer("simpanBaris", { baris: [{ kunci: "tahfizh:atur", nilai: baru }] }); D.atur = baru; toast(t("tqAturOk"), "ok"); } catch (x) { toast(brT("tqBelumSimpan", x.message), "err"); } segar(); }
  // ── jabatan Koordinator Tahfizh di Data Guru ──
  async function jabatanKoor() {
    let j = (LOOKUP.jabatanMaster || []).find((x) => x.aktif !== false && RJ.test(x.nama || "")); if (j) return j;
    j = await apiSimpanJabatanMaster({ kode: "koordinator_tahfizh", nama: NJ, urutan: Math.max(0, ...(LOOKUP.jabatanMaster || []).map((x) => x.urutan || 0)) + 1, aktif: true });
    LOOKUP.jabatanMaster = [...(LOOKUP.jabatanMaster || []), j]; return j;
  }
  async function koor(id, ya) {
    if (!id || !kepala()) return;
    try {
      const gr = (LOOKUP.guruAll || []).find((x) => x.id === id), T = () => supa.from("guru_jabatan");
      const ini = unwrap(await T().select("guru_id,jabatan_id,is_utama,jabatan_master(kode,nama)").eq("guru_id", id)); let teks = (gr && gr.jabatan) || ""; // hanya baris koordinator yang disentuh, jabatan lain dibiarkan
      const bagian = teks.split(/\s*&\s*/).filter((x) => x && !RJ.test(x));
      if (ya) {
        const j = await jabatanKoor();
        const baru = ini.length ? [] : _cocokkanJabatanLama(bagian.join(" & ")); // jabatan lama yang masih berupa teks ikut dicatat
        if (!ini.some((x) => x.jabatan_id === j.id) && !baru.includes(j.id)) baru.push(j.id);
        if (baru.length) unwrap(await T().insert(baru.map((q, i) => ({ guru_id: id, jabatan_id: q, is_utama: !ini.length && !i }))).select());
        teks = [...bagian, j.nama].join(" & ");
      } else {
        const lepas = ini.filter((x) => RJ.test((x.jabatan_master || {}).nama || "")), sisa = ini.filter((x) => !lepas.includes(x));
        for (const x of lepas) unwrap(await T().delete().eq("guru_id", id).eq("jabatan_id", x.jabatan_id));
        if (sisa.length && !sisa.some((x) => x.is_utama)) unwrap(await T().update({ is_utama: true }).eq("guru_id", id).eq("jabatan_id", sisa[0].jabatan_id));
        teks = bagian.join(" & ");
      }
      if (gr) { await apiSimpanGuru({ id, jabatan: teks }); gr.jabatan = teks; }

      if (typeof hematBacaBersihkan === "function") hematBacaBersihkan(); LOOKUP.guruJabatan = await apiGetSemuaGuruJabatan();
      if ((D.atur.koor || []).includes(id)) return simpanAtur({ koor: D.atur.koor.filter((x) => x !== id) });
      toast(t(ya ? "tqKoorOk" : "tqKoorX"), "ok");
    } catch (x) { toast(brT("tqBelumSimpan", x.message), "err"); }
    segar();
  }
  // pilihan "Koordinator Tahfizh" di formulir Data Guru (ruang Paket A), dibuat saat pertama kali dipilih
  if (typeof _gfJabPilihan === "function") {
    const p0 = _gfJabPilihan, t0 = _gfJabTambah, perlu = () => STATE.ruang === RUANG && GF_JAB.mode === "master" && !p0().some((x) => RJ.test(x.nama));
    _gfJabPilihan = () => (perlu() ? [...p0(), { key: "__koor", nama: NJ }] : p0()); // eslint-disable-line no-global-assign
    _gfJabTambah = async (k) => { if (k !== "__koor") return t0(k); try { t0((await jabatanKoor()).id); } catch (x) { toast(brT("tqBelumSimpan", x.message), "err"); _gfJabRender(); } }; // eslint-disable-line no-global-assign
  }
  async function pakai(siswa, id) { try { await _kvGabung(kPakai(), { [siswa]: id }); D.pakai[siswa] = id; toast(t("tqPakaiOk"), "ok"); } catch (x) { toast(brT("tqBelumSimpan", x.message), "err"); } gambar(); }

  // ── kotak tanya di layar ujian (sengaja bukan openModal: harus di atas layar ujian, di bawah kunci PIN) ──
  let fokus = null;
  function dialog(isi, lebar) {
    if (!dlg) {
      const b = document.createElement("div"); b.className = "ut ut-tirai"; b.hidden = true; b.innerHTML = '<div class="tn" role="dialog" aria-modal="true" tabindex="-1"></div>'; document.body.appendChild(b); dlg = b.firstChild;
      b.addEventListener("click", (x) => { if (x.target === b) tutup(); });
      b.addEventListener("keydown", (x) => { if (x.key === "Escape") { x.stopPropagation(); return tutup(); } if (x.key !== "Tab") return; const q = [...dlg.querySelectorAll("button:not(:disabled),input,select")]; if (!q.length) return; const a = document.activeElement; if (x.shiftKey && (a === q[0] || a === dlg)) { x.preventDefault(); q[q.length - 1].focus(); } else if (!x.shiftKey && a === q[q.length - 1]) { x.preventDefault(); q[0].focus(); } });
    }
    const b = dlg.parentNode, baru = b.hidden; if (baru) fokus = document.activeElement;
    dlg.className = "tn" + (lebar ? " lb" : ""); dlg.innerHTML = isi; b.hidden = false; if (baru) dlg.focus({ preventScroll: true });
  }
  function tanya(j, i, ya, fn, tidak = t("tqKembali")) { TF = fn; dialog(`${g("lonceng")}<h2>${j}</h2><p>${i}</p><div class="bs"><button class="t" onclick="UT.tutup()">${tidak}</button><button class="t mr" onclick="UT.ya()">${ya}</button></div>`); }
  const tutup = () => { if (!dlg || dlg.parentNode.hidden) return; dlg.parentNode.hidden = true; dlg.innerHTML = ""; if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true }); fokus = null; }, ya = () => { tutup(); const x = TF; TF = null; if (x) x(); };
  function rinci(id) {
    const x = D.ujian[id]; if (!x || !x.hasil) return; const h = x.hasil, nk = D.pakai[x.siswa] === id, lain = semua().filter((y) => y.siswa === x.siswa && selesai(y));
    njLukis("tqrinci", `${njKp("medali", `<bdi>${e(x.nama)}</bdi>`, `${nmKls(x.kelasNm)} · ${tgl(x.tgl)} · <bdi>${e(pendek(x.ujiNm))}</bdi>`, `<div class="nj-ak"><span><b class="bd-a">${f(h.n)}</b><small>${predT(h.n)}</small></span></div>`)}${lain.length > 1 ? `<div class="bd-pl nj-pl nj-tab" data-gk-isi="#ut-rc">${lain.map((y, i) => `<button type="button" aria-pressed="${y.id === id}" onclick="UT.rinci('${y.id}')">${brT("tqUjianKe", i + 1)}</button>`).join("")}</div>` : ""}
      <div id="ut-rc"><p class="tq-cps"><span class="bd-cp ${x.st === "Lulus" ? "bd-ok" : "bd-no"}">${stT(x)}</span>${nk ? `<span class="bd-cp bd-ok">✓ ${t("tqDipakai")}</span>` : ""}</p><div class="nh-gulir"><table class="nh-tb tq-tb"><thead><tr><th class="nh-nm">${t("tqSurah")}</th>${JS.map((_, i) => `<th>${t("tqJs" + i)}</th>`).join("")}<th>${t("tqNilai")}</th></tr></thead><tbody>${daftar(x.dari, x.sampai).filter((n) => h.per[n]).map((n) => { const v = nh(h.per[n]); return `<tr><td class="nh-nm"><b>${su(n)}</b> <span class="tq-ar" lang="ar" dir="rtl">${ar(n)}</span></td>${h.per[n].map((q, i) => `<td data-label="${t("tqJs" + i)}">${q || "–"}</td>`).join("")}<td data-label="${t("tqNilai")}"><b class="rka-ra ${v < D.atur.lulus ? "kr" : ""}">${v}</b></td></tr>`; }).join("")}</tbody></table></div>${h.cat ? `<div class="nh-pitas tq-jr">${_nhPita("info", `<b>${t("tqCatU")}:</b> <bdi>${e(h.cat)}</bdi>`)}</div>` : ""}</div>
      ${kelola() ? `<div class="nj-kk"><button type="button" class="btn btn-outline nj-merah" onclick="UT.hapus('${id}')">${t("tqHapusH")}</button></div>` : ""}`);
  }
  async function hapus(id) {
    const x = D.ujian[id]; if (!x || !kelola()) return;
    if (!(await konfirmasiTema(`${e(x.nama)}, ${tgl(x.tgl)}.${x.hasil ? " " + brT("tqHpHK", f(x.hasil.n)) : x.st === "Berjalan" ? " " + t("tqHpJK") : ""}`, { judul: t(x.hasil ? "tqHpH" : "tqHpJ"), teksYa: t("tqHapus"), teksTidak: t("tqBatal"), ikon: "🗑️" }))) return;
    try { await _kvServer("hapus", { kunci: kUjian(id) }); } catch (y) { return toast(brT("tqBelumHapus", y.message), "err"); }
    delete D.ujian[id];
    if (D.pakai[x.siswa] === id) { try { await _kvGabung(kPakai(), { [x.siswa]: "" }); delete D.pakai[x.siswa]; } catch (y) { console.warn(y); } }
    toast(t("tqHapusOk"), "ok"); gambar();
  }

  // ── ekspor jadwal: PDF, Excel, WhatsApp (tanpa nilai, supaya aman dibagikan) ──
  let X = null;
  function ekspor() { X = { kelas: D.fKelas, uji: "", tgl: "" }; gEkspor(); }
  const barisEkspor = () => semua().filter((x) => (!X.kelas || x.kelas === X.kelas) && (!X.uji || x.uji === X.uji) && (!X.tgl || x.tgl === X.tgl));
  const perTgl = (a) => { const o = {}; a.forEach((x) => (o[x.tgl] = o[x.tgl] || []).push(x)); return Object.entries(o); };
  const stTeks = (x) => ({ Lulus: "Sudah diuji", Mengulang: "Mengulang", Berjalan: "Sedang diuji" })[x.st] || "Belum";
  function gEkspor() {
    const L = semua(), n = barisEkspor().length, uj = Object.entries(Object.fromEntries(L.map((x) => [x.uji, pendek(x.ujiNm)]))), tt = [...new Set(L.map((x) => x.tgl))], kl = D.kelas.filter((k) => L.some((x) => x.kelas === k.id));
    const p = (k, l, o) => `<label class="tq-f"><span>${t(l)}</span><select class="input" data-f="${k}" onchange="UT.isiEkspor('${k}',this.value)">${opsi(o, X[k])}</select></label>`, b = (img, a, k, klik) => `<button type="button" class="hr-pl" ${n ? "" : "disabled"} onclick="${klik}"><span class="bd-ik3">${_abImg(img)}</span><span><b>${a}</b><small>${t(k)}</small></span></button>`;
    njLukis("tqekspor", `${njKp("data", t("tqEks"), t("tqEksI"), `<div class="nj-ak"><span><b class="bd-a" data-angka>${n}</b><small>${t("tqJadwal")}</small></span></div>`)}<div class="tq-3">${p("tgl", "tqTgl", [["", t("tqTglS")], ...tt.map((x) => [x, tgl(x)])])}${p("kelas", "nhKelas", [["", t("tqKlsS")], ...kl.map((k) => [k.id, brKelasNama(k.nama_kelas)])])}${p("uji", "tqPenguji", [["", t("tqPengujiS")], ...uj])}</div><div class="hr-plh nh-2 tq-jr">${b("nota", "PDF", "tqEksPdf", "UT.pdf()")}${b("data", "Excel", "tqEksXls", "UT.excel()")}${b("megafon", "WhatsApp", "tqEksWa", "UT.wa()")}${b("jurnal", t("tqSalin"), "tqSalinK", "UT.salinTeks()")}</div>`);
  }
  const isiEkspor = (k, v) => { X[k] = v; gEkspor(); };
  const lembaga = () => (STATE.pengaturan || {}).nama_lembaga_kop || "PKBM Al-Umm Barabai", namaBerkas = () => `Jadwal_Ujian_Tahfizh_Paket_A_${D.sem === "genap" ? "Genap" : "Ganjil"}_${D.th.replace("/", "-")}`;
  function htmlPdf(a) {
    const p = STATE.pengaturan || {}, logo = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), sd = a.filter(selesai).length; let n = 0;
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${namaBerkas()}</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:10pt/1.35 "Segoe UI",Arial,sans-serif;color:#12281f;margin:0}
      .kop{display:flex;align-items:center;gap:12px;padding-bottom:9px;border-bottom:1.5pt solid #0f6b55;box-shadow:0 2.5pt 0 #d4a64a}.kop img{width:16mm;height:16mm;object-fit:contain}.kop b{display:block;font-size:9pt;letter-spacing:1.5px;color:#0f6b55;text-transform:uppercase}.kop h1{font:700 17pt/1.2 Georgia,serif;margin:1px 0}.kop span{color:#526860;font-size:9.5pt}
      h2{font-size:11.5pt;margin:16px 0 6px;color:#0b4a3c;break-after:avoid}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid}th{background:#0f6b55;color:#fff;font-size:9pt;text-align:left;padding:6px 7px}td{border-bottom:.6pt solid #cfe0d8;padding:6px 7px;vertical-align:top;overflow-wrap:anywhere}td.n{font-weight:700}tr.s td{color:#9aaba3}tr.s td.n{text-decoration:line-through}tr.b td.st{color:#0f6b55;font-weight:700}
      .kk{margin-top:14px;font-size:8.5pt;color:#526860}@media screen{body{padding:14px;max-width:820px;margin:auto}}</style></head><body><div class="kop">${logo ? `<img src="${e(new URL(logo, document.baseURI).href)}" alt="">` : ""}<div><b>${e(lembaga())}</b><h1>Jadwal Ujian Tahfizh</h1><span>Paket A · ${semNm(D.th, D.sem)}${X.uji ? " · Penguji " + e(pendek(a[0].ujiNm)) : ""}</span></div></div>
      ${perTgl(a).map(([t, r]) => `<h2>${tg(t)}</h2><table><colgroup><col style="width:7%"><col style="width:10%"><col style="width:27%"><col style="width:11%"><col style="width:20%"><col style="width:14%"><col style="width:11%"></colgroup><thead><tr><th>No</th><th>Jam</th><th>Nama siswa</th><th>Kelas</th><th>Surah</th><th>Penguji</th><th>Status</th></tr></thead><tbody>${r.map((x) => `<tr class="${selesai(x) ? "s" : "b"}"><td>${++n}</td><td>${e(x.jam)}</td><td class="n">${e(x.nama)}</td><td>${e(x.kelasNm)}</td><td>${rentang(x)}</td><td>${e(pendek(x.ujiNm))}</td><td class="st">${stTeks(x)}</td></tr>`).join("")}</tbody></table>`).join("")}
      <p class="kk">${sd} dari ${a.length} sudah diuji. Nama yang dicoret sudah selesai ujian. Dicetak ${tg(tanggalISO())}.</p><script>onload=function(){setTimeout(function(){print()},350)}<\/script></body></html>`;
  }
  function pdf() { const w = window.open("", "_blank"); if (!w) return toast(t("rkaPop"), "err"); w.document.open(); w.document.write(htmlPdf(barisEkspor())); w.document.close(); toast(t("tqPdfOk"), "ok"); }
  async function excel(kembalikan) {
    if (typeof ExcelJS === "undefined") return toast(t("rkaXls0"), "err");
    try {
      const a = barisEkspor(), wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Jadwal Tahfizh", { views: [{ state: "frozen", ySplit: 4 }], pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" } });
      ws.columns = [5, 26, 9, 32, 12, 30, 28, 14].map((width) => ({ width }));
      [[lembaga(), 11], ["Jadwal Ujian Tahfizh Paket A", 16], [semNm(D.th, D.sem), 11]].forEach(([t, size], i) => { ws.mergeCells(i + 1, 1, i + 1, 8); Object.assign(ws.getCell(i + 1, 1), { value: t, font: { bold: true, size, color: { argb: "FF0F6B55" } } }); });
      const garis = { style: "thin", color: { argb: "FFCFE0D8" } };
      ws.addRow(["No", "Tanggal", "Jam", "Nama siswa", "Kelas", "Surah", "Penguji", "Status"]).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F6B55" } }; });
      a.forEach((x, i) => { const s = selesai(x); ws.addRow([i + 1, tg(x.tgl), x.jam, x.nama, x.kelasNm, rentang(x), pendek(x.ujiNm), stTeks(x)]).eachCell((c, k) => { c.font = { strike: s && k === 4, bold: k === 4 && !s, color: { argb: s ? "FF9AABA3" : "FF12281F" } }; c.border = { bottom: garis }; c.alignment = { vertical: "top", wrapText: true }; }); });
      const buf = await wb.xlsx.writeBuffer(); if (kembalikan === true) return buf;
      _rcUnduh(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), namaBerkas() + ".xlsx"); toast(t("rkaXlsOk"), "ok");
    } catch (x) { console.error(x); toast(brT("njGagal", x.message), "err"); }
  }
  function teksWa() {
    const a = barisEkspor(), bersih = (s) => String(s).replace(/[*_~`]/g, "").trim();
    return `*JADWAL UJIAN TAHFIZH PAKET A*\n${semNm(D.th, D.sem)}\n\n${perTgl(a).map(([t, r]) => `*${tg(t)}*\n` + r.map((x) => { const s = selesai(x), nm = bersih(x.nama); return `${s ? "✅" : "▪️"} ${x.jam} ${s ? `~${nm}~` : `*${nm}*`} (${bersih(x.kelasNm)}), ${rentang(x)}, penguji ${bersih(pendek(x.ujiNm))}`; }).join("\n")).join("\n\n")}\n\n${a.filter(selesai).length} dari ${a.length} sudah diuji.`;
  }
  function wa() { const isiT = encodeURIComponent(teksWa()); if (isiT.length > 7000) return toast(t("tqWaP"), "warn"); window.open("https://wa.me/?text=" + isiT, "_blank", "noopener"); }
  async function salinTeks() { try { await navigator.clipboard.writeText(teksWa()); toast(t("tqSalinOk"), "ok"); } catch (x) { toast(t("tqSalinG"), "err"); } }

  // ── susun jadwal ──
  function form(id, ulang) {
    const x = id && D.ujian[id]; if (!kelola()) return;
    F = x ? { id: ulang ? "" : id, siswa: [x.siswa], kelas: x.kelas, uji: x.uji, dari: x.dari, sampai: x.sampai, tgl: ulang ? tanggalISO() : x.tgl, jam: x.jam, menit: x.menit, satu: true } : { id: "", siswa: [], kelas: D.fKelas || (D.kelas[0] || {}).id || "", uji: STATE.guruId, dari: 114, sampai: 103, tgl: tanggalISO(), jam: "08:00", menit: 15 };
    if (!D.guru.some((q) => q.id === F.uji)) F.uji = (D.guru[0] || {}).id || ""; gForm();
  }
  function gForm() {
    const s = D.siswa.filter((q) => q.kelas_id === F.kelas), ada = new Set(semua().filter((q) => !selesai(q)).map((q) => q.siswa)), x = F.satu && D.siswa.find((q) => q.id === F.siswa[0]), n = Math.max(1, F.siswa.length), js = Math.abs(F.dari - F.sampai) + 1;
    const p = (l, isi) => `<label class="tq-f"><span>${t(l)}</span>${isi}</label>`;
    njLukis("tqform", `${njKp("kalender", t(F.id ? "tqFmU" : F.satu ? "tqUjiLagi" : "tqTambah"), F.satu ? `<bdi>${e(x ? x.nama : (D.ujian[F.id] || {}).nama || "")}</bdi>` : t("tqFmK"))}
      ${F.satu ? "" : `<section class="bd-kt3 tq-jr"><h4>${t("nhSiswa")}<span class="bd-cp">${brT("rkaDari", F.siswa.length, s.length)}</span></h4><div class="nj-tb"><select class="input" data-f="kelas" aria-label="${t("nhKelas")}" onchange="UT.isi('kelas',this.value)">${opsi(D.kelas.map((k) => [k.id, brKelasNama(k.nama_kelas)]), F.kelas)}</select><button type="button" class="btn btn-outline" data-f="semua" onclick="UT.pilSemua()">${t(s.length && F.siswa.length >= s.length ? "njKosongkan" : "njPilihS")}</button></div><div class="rka-pl tq-pls" data-gulir="s">${s.map((q) => `<label class="rj-ck"><input type="checkbox" data-f="s${e(q.id)}" ${F.siswa.includes(q.id) ? "checked" : ""} onchange="UT.pil('${e(q.id)}',this.checked)"><bdi>${e(q.nama)}</bdi>${ada.has(q.id) ? `<span class="bd-cp bd-jr">${t("tqAda")}</span>` : ""}</label>`).join("") || `<p class="hr-ket">${t("tqSw0")}</p>`}</div></section>`}
      <div class="tq-2"><section class="bd-kt3"><h4>${t("tqFmW")}</h4><div class="tq-g">${p("tqPenguji", `<select class="input" data-f="uji" onchange="UT.isi('uji',this.value)">${opsi(D.guru.map((q) => [q.id, pendek(q.nama)]), F.uji)}</select>`)}${p("tqTgl", `<input class="input" type="date" data-f="tgl" value="${e(F.tgl)}" onchange="UT.isi('tgl',this.value)">`)}${p("tqJamM", `<input class="input" type="time" data-f="jam" value="${e(F.jam)}" onchange="UT.isi('jam',this.value)">`)}${p("tqLama", `<input class="input" type="number" min="1" max="180" data-f="menit" value="${F.menit}" onchange="UT.isi('menit',this.value)">`)}</div>${F.jam ? `<p class="tq-cth">${_abSvg("jam") || ""}${n > 1 ? brT("tqUrut", n, jamT(F.jam), jamT(jamTambah(F.jam, n * F.menit))) : brT("tqUrut1", jamT(F.jam), jamT(jamTambah(F.jam, F.menit)))}</p>` : ""}</section>
      <section class="bd-kt3"><h4>${t("tqFmS")}<span class="bd-cp">${brT("tqJmlS", js)}</span></h4><div class="tq-g">${p("tqDari", `<select class="input" data-f="dari" onchange="UT.isi('dari',this.value)">${opsiSurah(F.dari)}</select>`)}${p("tqKe", `<select class="input" data-f="sampai" onchange="UT.isi('sampai',this.value)">${opsiSurah(F.sampai)}</select>`)}</div><p class="tq-ayt" lang="ar" dir="rtl">${ar(F.dari)}${js > 1 ? ` <i>﴿</i> ${ar(F.sampai)}` : ""}</p></section></div>
      <div class="nj-kk">${F.id ? `<button type="button" class="btn btn-outline nj-merah" onclick="UT.hapus('${F.id}')">${t("tqHapus")}</button>` : ""}<button type="button" class="btn btn-accent" id="ut-simpan" data-f="ok" onclick="UT.simpanForm()">${t("tqSimpanJ")}</button></div>`);
  }
  function isi(k, v) { F[k] = k === "menit" ? batasMenit(v) : k === "dari" || k === "sampai" ? +v : v; if (k === "kelas") F.siswa = []; if (njAda("tqform")) gForm(); return F[k]; }
  function pil(id, ya) { F.siswa = ya ? [...new Set([...F.siswa, id])] : F.siswa.filter((x) => x !== id); gForm(); }
  function pilSemua() { const s = D.siswa.filter((q) => q.kelas_id === F.kelas).map((q) => q.id); F.siswa = F.siswa.length >= s.length ? [] : s; gForm(); }
  const jamTambah = (j, m) => { const [a, b] = j.split(":").map(Number), t = (a * 60 + b + m) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  async function simpanForm() {
    if (!F.siswa.length) return toast(t("tqW1"), "warn"); if (!F.tgl || !F.jam) return toast(t("tqW2"), "warn"); if (!F.uji) return toast(t("tqW3"), "warn");
    const b = $("ut-simpan"); b.disabled = true; const uji = D.guru.find((x) => x.id === F.uji);
    try {
      if (F.id) { const k = await segarkan(F.id); if (!k || k.st !== "Terjadwal") throw new Error(t("tqW4")); }
      const urutS = D.siswa.filter((x) => F.siswa.includes(x.id)), baris = (urutS.length ? urutS : [{ id: F.siswa[0], nama: (D.ujian[F.id] || {}).nama, kelas_id: F.kelas }]).map((s, i) => { const k = D.kelas.find((q) => q.id === s.kelas_id); return [F.id || idBaru() + i, { siswa: s.id, nama: s.nama, kelas: s.kelas_id, kelasNm: k ? kls(k.nama_kelas) : "", uji: uji.id, ujiNm: uji.nama, dari: F.dari, sampai: F.sampai, tgl: F.tgl, jam: jamTambah(F.jam, i * F.menit), menit: F.menit, st: "Terjadwal", oleh: STATE.guruNama || "", t: Date.now() }]; });
      await _kvServer("simpanBaris", { baris: baris.map(([id, n]) => ({ kunci: kUjian(id), nilai: n })) });
      baris.forEach(([id, n]) => (D.ujian[id] = n)); closeModal(); D.tab = "jadwal"; if (D.saya && !baris.some(([, n]) => n.uji === STATE.guruId)) D.saya = false; toast(brT("tqJdOk", baris.length), "ok"); gambar();
    } catch (x) { b.disabled = false; toast(brT("tqBelumSimpan", x.message), "err"); }
  }

  // ── suara ujian: hanya efek (detak, dentum, gong), tanpa melodi; detik berbunyi di 1 menit terakhir ──
  let SU=0,AC=null,dl=null;
  function ac(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state=="suspended"&&!AC.startRendering)AC.resume().catch(()=>{});if(!AC.ujung){const k=AC.createDynamicsCompressor(),g=AC.createGain();g.gain.value=.9;g.connect(k);k.connect(AC.destination);AC.ujung=g}return AC}
  function nada(a,b,t,d,v,tipe){const x=ac(),o=x.createOscillator(),g=x.createGain(),m=x.currentTime+t;o.type=tipe||"sine";o.frequency.setValueAtTime(a,m);o.frequency.exponentialRampToValueAtTime(b,m+d);g.gain.setValueAtTime(.0001,m);g.gain.exponentialRampToValueAtTime(v,m+.008);g.gain.exponentialRampToValueAtTime(.0001,m+d);o.connect(g);g.connect(x.ujung);o.start(m);o.stop(m+d+.03)}
  function desis(fr,t,d,v){const x=ac(),n=Math.ceil(x.sampleRate*d),b=x.createBuffer(1,n,x.sampleRate),q=b.getChannelData(0),s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);s.buffer=b;f.type="bandpass";f.frequency.value=fr;g.gain.value=v;s.connect(f);f.connect(g);g.connect(x.ujung);s.start(x.currentTime+t)}
  const jantung=(v,t=0)=>{nada(95,48,t,.17,v);nada(230,90,t,.1,v*.55,"triangle");nada(80,42,t+.19,.2,v*.8);nada(190,75,t+.19,.11,v*.4,"triangle")};
  const tik=(v,g)=>{desis(g?2600:3400,0,.035,v*2);nada(g?1050:1400,700,0,.03,v*.5,"triangle")};
  const gong=(t,v)=>[1,1.52,2.41,3.86].forEach((k,i)=>nada(196*k,192*k,t,2.2-i*.4,v/(i+1)));
  const BUNYI={mulai(){tik(.5);gong(.12,.45)},tegur1(){nada(300,85,0,.45,.6,"triangle");jantung(.7,.4)},tegur2(){nada(340,70,0,.6,.75,"triangle");desis(500,0,.25,.7);jantung(.9,.4);jantung(1,.85)},lupa(){desis(260,0,.9,1.6);nada(190,38,0,1.2,.9,"sawtooth");nada(120,34,0,1.3,.9);jantung(.8,.95);jantung(.45,1.6)},tajwid(){nada(420,190,0,.16,.5,"triangle");nada(330,120,.15,.24,.55,"triangle")},betul(){desis(1500,0,.35,.35);nada(720,712,.05,.5,.3)},surah(){tik(.4,1);nada(880,874,.04,.6,.28)},selesai(){gong(0,.5);gong(.75,.35)},habis(){gong(0,.7);gong(.7,.7);gong(1.4,.8);jantung(1,.3)}};
  /* mode lembut untuk kelas kecil: ketukan halus, tanpa detak, jantung, dan warna merah */
  const LEMBUT={tegur1(){nada(430,370,0,.22,.22)},tegur2(){nada(400,340,0,.26,.24)},lupa(){nada(360,250,0,.4,.28)},tajwid(){nada(460,400,0,.16,.18)},habis(){gong(0,.3)}};
  function bunyi(k,m=SU){if(m==3)return;try{(m==2&&LEMBUT[k]||BUNYI[k])()}catch(e){}if(m<2&&(k=="lupa"||k=="tegur2"||k=="habis"))try{navigator.vibrate?.(k=="tegur2"?90:[180,90,260])}catch(e){}}
  /* dipanggil sekali tiap detik */
  function detik(d,lalu){if(SU==3)return;try{if(d<=0){if(lalu>0)bunyi("habis")}else if(!SU&&d<=60)tik(d<=10?1.5:1.1,d%2);if(SU>1)return;
  const g=Math.max(E.teg,d<=0||SU?0:d<=10?2:d<=60?1:0);if(g)jantung(g==2?.95:.6,.08);if(g==2)jantung(.8,.58)}catch(e){}}

  // ── ujian ──
  const hitS = (i) => { const a = [0, 0, 0, 0]; E.log.forEach((l) => { if (l.i === i) a[JL[l.j]]++; }); return a; };
  const aj = (k) => (E.lat && LT[E.lat - 1].replace("tegur3", "tegur") === k ? " aj" : "");
  function lat(a) { if (!E.lat) return true; const p = LT[E.lat - 1]; if (p === "bebas") return true; if (p.replace("tegur3", "tegur") !== a) { E.sal = 1; gUji(); return false; } E.sal = 0; if (p !== "tegur3" || E.teg === 2) E.lat++; return true; }
  const sisa = () => (E.jeda ? E.sisa : Math.round((E.akhir - Date.now()) / 1000)), jam = (d) => (d < 0 ? "−" : "") + String(Math.floor(Math.abs(d) / 60)).padStart(2, "0") + ":" + String(Math.abs(d) % 60).padStart(2, "0"), ketj = (d) => t(E.jeda ? "tqDijeda" : d <= 0 ? "tqHabis" : "tqSisa");
  let iv = null, simpanT = 0, berubah = false, kirimJalan = null;
  function detak() {
    if (!E || E.tahap !== "jalan") return; const el = $("ut-jam"); if (!el) return; const d = sisa();
    el.textContent = jam(d); el.parentNode.classList.toggle("hb", d <= 0); el.parentNode.classList.toggle("ak", d > 0 && d <= 60 && !E.jeda && SU < 2);
    if (E.jeda) dl = null; else if (d !== dl) { detik(d, dl); dl = d; } $("ut-ketjam").textContent = ketj(d);
  }
  const jalanKini = () => ({ ix: E.ix, ayat: E.ayat, log: E.log, selesai: E.selesai, sisa: E.tahap === "jalan" ? sisa() : E.sisa, cat: E.cat, cr: E.cr, t: Date.now() });
  function simpanLokal() { if (E && !E.lat && E.id) lokalTulis({ id: E.id, th: D.th, sem: D.sem, guru: STATE.guruId, jalan: jalanKini() }); }
  async function simpanServer(paksa) {
    if (!E || E.lat || !E.id || kirimJalan || (!paksa && (!berubah || Date.now() - simpanT < 15000))) return kirimJalan;
    berubah = false; simpanT = Date.now(); const id = E.id;
    kirimJalan = tulis(id, { ...E.asal, st: "Berjalan", jalan: jalanKini(), t: Date.now() }).then(() => { if (E && E.id === id) E.awan = true; }, (x) => { berubah = true; if (E && E.id === id && E.awan !== false) { E.awan = false; toast(t("tqG5"), "warn"); } console.warn(x); }).finally(() => { kirimJalan = null; });
    return kirimJalan;
  }
  function bukaLayar() {
    if (!lay) { lay = document.createElement("div"); lay.className = "ut ut-layar"; lay.setAttribute("role", "dialog"); lay.setAttribute("aria-label", t("tqLayar")); document.body.appendChild(lay); }
    lay.hidden = false; document.body.classList.add("ut-buka"); clearInterval(iv); let n = 0; iv = setInterval(() => { detak(); if (++n % 20 === 0) { simpanLokal(); simpanServer(); } }, 100);
    try { navigator.wakeLock?.request("screen").then((k) => { if (E) E.kunci = k; else k.release(); }).catch(() => {}); } catch (x) {}
    gUji(); lay.scrollTop = 0;
  }
  function tutupLayar() { clearInterval(iv); iv = null; try { E && E.kunci && E.kunci.release(); } catch (x) {} E = null; if (lay) { lay.hidden = true; lay.innerHTML = ""; } document.body.classList.remove("ut-buka"); }
  const dasar = (o) => ({ tahap: "jalan", teg: 0, ayat: 1, log: [], selesai: [], jeda: false, sisa: 0, cat: "", cr: false, lat: 0, sal: 0, ...o });
  async function mulai(id) {
    const ada = lokal(), x0 = D.ujian[id]; if (!x0 || !bolehUji(x0) || E) return;
    try { ac(); } catch (x) {}
    let x = x0; try { x = await segarkan(id); } catch (y) { if (!(ada && ada.id === id)) return toast(brT("tqG1", y.message), "err"); }
    if (E) return;
    if (!x || selesai(x)) { toast(t(x ? "tqG2" : "tqG3"), "warn"); return gambar(); }
    // catatan terbaru menang: perangkat ini atau server
    const l = ada && ada.id === id ? ada.jalan : null, j = [l, x.jalan].filter(Boolean).sort((a, b) => b.t - a.t)[0];
    if (ada && ada.id !== id && D.ujian[ada.id] && !selesai(D.ujian[ada.id])) { await simpanTertunda(ada); }
    if (!l && x.st === "Berjalan" && Date.now() - (x.t || 0) < 90000 && !(await konfirmasiTema(brT("tqG4K", e(x.nama)), { judul: t("tqG4"), teksYa: t("tqLanjut"), teksTidak: t("tqBatal"), ikon: "⏱️" }))) return;
    if (E) return;
    SU = tingkat(x.kelasNm) < 3 ? +D.atur.kecil : +D.atur.besar; const { jalan, ...asal } = x;
    E = dasar({ id, asal, nama: x.nama, uji: x.ujiNm, dari: x.dari, sampai: x.sampai, menit: x.menit, ix: x.dari });
    if (j) Object.assign(E, { ix: j.ix, ayat: j.ayat || 1, log: j.log || [], selesai: j.selesai || [], cat: j.cat || "", cr: !!j.cr });
    E.akhir = Date.now() + (j ? j.sisa * 1000 : x.menit * 6e4); dl = null; bunyi("mulai"); bukaLayar(); simpanLokal(); berubah = true; simpanServer(true);
  }
  // ujian lain yang tertinggal di perangkat ini dititipkan ke server dulu, supaya tidak tertimpa
  async function simpanTertunda(a) { const x = D.ujian[a.id]; if ((x.jalan || {}).t >= a.jalan.t) return; try { await tulis(a.id, { ...x, st: "Berjalan", jalan: a.jalan, t: Date.now() }); } catch (y) { console.warn(y); } }
  async function latihan() { if (E) return; try { ac(); } catch (x) {} try { await muatSurah(); } catch (x) { return toast(x.message, "err"); } SU = +D.atur.besar; E = dasar({ lat: 1, nama: t("tqLNama"), uji: "", dari: 114, sampai: 112, menit: 5, ix: 114, akhir: Date.now() + 3e5 }); dl = null; bunyi("mulai"); bukaLayar(); }
  const keluarLat = () => { tutupLayar(); gambar(); };
  const ulangLat = () => { tutupLayar(); latihan(); };
  function gUji() {
    if (!E || !lay) return; const rl = $("ut-rl"), ra = $("ut-ay"), a = rl && rl.scrollLeft, b = ra && ra.scrollLeft, sama = ra && +ra.dataset.s === E.ix;
    lay.innerHTML = E.tahap === "jalan" ? uJalan() : uHasil();
    if (a && $("ut-rl")) $("ut-rl").scrollLeft = a; if ($("ut-ay")) $("ut-ay").scrollLeft = sama ? b : Math.max(0, (E.ayat - 4) * 45);
  }
  const geserSurah = (arah) => gkGeser(() => (lay ? lay.querySelectorAll(".ut-gs") : []), () => { berubah = true; simpanLokal(); gUji(); }, arah); // pindah surah: nama, nilai, dan ayatnya bergeser
  function uJalan() {
    const v = nh(hitS(E.ix)), d = sisa(), l = E.log.map((x, k) => ({ ...x, k })).reverse(), dt = daftar(E.dari, E.sampai), n = ay(E.ix), akhir = E.ix === E.sampai;
    return `<section class="pg uj ${E.teg && SU < 2 ? "gw" + E.teg : ""}"><div class="pg-a">${E.lat ? `<div class="lt ${E.sal ? "sa" : ""}" role="status"><div><small>${E.sal ? t("tqLSalah") : brT("tqLKe", E.lat, LT.length)}</small><b>${t("tqL" + (E.lat - 1))}</b></div><button class="t k" onclick="UT.keluarLat()">${t("tqKeluar")}</button></div>` : `${av(E.nama)}<div><h2><bdi>${e(E.nama)}</bdi></h2><p class="r"><bdi>${e(pendek(E.uji))}</bdi> · ${rentangT(E)}</p></div>`}<div class="led ${d <= 0 ? "hb" : ""}${aj("jam")}" ${aj("jam") ? 'role="button" tabindex="0" onclick="UT.jamAkhir()"' : ""}><i></i><span id="ut-jam" dir="ltr">${jam(d)}</span><small id="ut-ketjam">${ketj(d)}</small></div></div>
      <div class="rl" id="ut-rl">${dt.map((i) => { const s = E.selesai.includes(i); return `<button class="${s ? "sl" : ""} ${i === E.ix ? "on" : ""}" onclick="UT.surah(${i})"><b lang="ar" dir="rtl">${ar(i)}</b>${s ? `${t("tqNilai")} ${nh(hitS(i))}` : STATE.lang === "ar" ? i : su(i)}</button>`; }).join("")}</div>
      <div class="sr ut-gs"><div class="kr"><b class="num" dir="ltr">${E.selesai.length} / ${dt.length}</b>${t("tqSrS")}<br>${brT("tqSalahN", E.log.filter((x) => JS[JL[x.j]][1]).length)}</div><div class="tg0"><div class="na" lang="ar" dir="rtl">${ar(E.ix)}</div><div class="nl">${STATE.lang === "ar" ? "" : su(E.ix)}</div></div>${cin(v, v, t("tqNl"))}</div>
      <div class="ay ut-gs ${n > 7 ? "pj" : ""}" id="ut-ay" data-s="${E.ix}" role="group" aria-label="${t("tqPilAyat")}">${Array.from({ length: n }, (_, i) => `<button class="${E.ayat === i + 1 ? "on" : ""}${aj("ayat" + (i + 1))}" aria-label="${brT("tqAyat", i + 1)}" aria-pressed="${E.ayat === i + 1}" onclick="UT.ayat(${i + 1})">${i + 1}</button>`).join("")}</div>
      <div class="pn"><div class="kc"><h3>${brT("tqLupaA", E.ayat)}<span class="gm" role="img" aria-label="${brT("tqKsm", E.teg)}">${[1, 2, 3].map((i) => `<i class="${i <= E.teg ? "is" : ""}"></i>`).join("")}</span></h3><button class="t mr${aj("tegur")}" onclick="UT.tegur()">${E.teg === 2 ? t("tqTegur3") : brT("tqTegur", E.teg + 1)}</button><div class="bs"><button class="t hj${aj("sendat")}" style="flex:1" ${E.teg ? "" : "disabled"} onclick="UT.catat('sendat')">${t("tqJ_sendat")}</button><button class="t" ${E.teg ? "" : "disabled"} onclick="UT.batalTegur()">${t("tqBatal")}</button></div></div>
      <div class="kc"><h3>${brT("tqTajA", E.ayat)}</h3><div class="tg">${["mad", "nun", "mim"].map((j) => `<button class="t${aj(j)}" onclick="UT.catat('${j}')"><b dir="ltr">−1</b>${t("tqJ_" + j)}</button>`).join("")}</div></div></div>
      <div class="bw"><button class="t em${aj("lanjut")}" onclick="UT.lanjut()">${t(akhir ? "tqSrOk" : "tqSrLj")}</button><button class="t" onclick="UT.jeda()">${t(E.jeda ? "tqLanjut" : "tqJeda")}</button><button class="t" aria-label="${t("tqSnL")}: ${t("tqSn" + SU)}" onclick="UT.gantiSuara()"><small>${t("tqSnL")}</small>${t("tqSn" + SU)}</button><button class="t${aj("urung")}" ${E.log.length ? "" : "disabled"} onclick="UT.urung()">${t("tqUrung")}</button><button class="t${aj("bebas")}" onclick="UT.minta()">${t("tqAkhiri")}</button></div></section>
      <section class="k">${hd("nota", t("tqCtJ"), E.log.length ? brT("tqCtN", E.log.length) : t("tqCt0"))}${l.map((x) => { const p = JS[JL[x.j]][1], nm = brT("tqSrAy", sn(x.i), x.a); return `<div class="bi"><span><b>${nm}</b><br><span class="r">${t("tqJ_" + x.j)}</span></span><span class="bs" style="align-items:center"><span class="st ${x.j === "lupa" ? "m" : x.j === "sendat" ? "" : "w"}" dir="ltr">${p ? "−" + p : "0"}</span><button class="t k" aria-label="${t("tqHapus")}: ${nm}" onclick="UT.buangCatatan(${x.k})">${t("tqHapus")}</button></span></div>`; }).join("")}</section>`;
  }
  const ubah = () => { berubah = true; simpanLokal(); gUji(); };
  function catat(j) { if (j !== "lupa" && !lat(j)) return; E.log.push({ i: E.ix, a: E.ayat, j }); if (j === "lupa" || j === "sendat") E.teg = 0; bunyi(j === "lupa" ? "lupa" : j === "sendat" ? "betul" : "tajwid"); ubah(); if (j === "lupa" && SU < 2) lay.querySelector(".pg").classList.add("gt"); }
  function tegur() { if (!lat("tegur")) return; if (++E.teg >= 3) catat("lupa"); else { bunyi("tegur" + E.teg); gUji(); } }
  function batalTegur() { if (lat("batal")) { E.teg = 0; gUji(); } }
  function ayat(i) { if (lat("ayat" + i)) { E.ayat = i; E.teg = 0; gUji(); } }
  function surah(i) { if (i === E.ix || !lat("surah")) return; const dt = daftar(E.dari, E.sampai), a = dt.indexOf(i) > dt.indexOf(E.ix) ? 1 : -1; E.ix = i; E.teg = 0; E.ayat = 1; geserSurah(a); }
  function buangCatatan(k) { if (E.lat && LT[E.lat - 1] !== "bebas") return lat("hapus"); E.log.splice(k, 1); ubah(); }
  function urung() { if (!lat("urung")) return; const x = E.log.pop(); if (x) { E.ix = x.i; E.ayat = x.a; E.teg = 0; ubah(); } }
  function lanjut() {
    if (!lat("lanjut")) return; if (!E.selesai.includes(E.ix)) E.selesai.push(E.ix); const dt = daftar(E.dari, E.sampai), q = dt.indexOf(E.ix); E.teg = 0;
    if (q < dt.length - 1) { E.ix = dt[q + 1]; E.ayat = 1; bunyi("surah"); geserSurah(1); const r = $("ut-rl"), o = r.querySelector(".on"); if (o) { const k = r.getBoundingClientRect(), z = o.getBoundingClientRect(); r.scrollLeft += z.left + z.width / 2 - k.left - k.width / 2; } }
    else if (E.selesai.length < dt.length) { ubah(); minta(); } else akhiri();
  }
  function minta() { if (!lat("akhiri")) return; const n = daftar(E.dari, E.sampai).length - new Set([...E.selesai, ...E.log.map((l) => l.i)]).size; tanya(t("tqAkJ"), n ? brT("tqAkK", n) : t("tqAkS"), t("tqAkY"), akhiri, t("tqAkT")); }
  function jeda() { if (!lat("jeda")) return; if (E.jeda) { E.akhir = Date.now() + E.sisa * 1000; E.jeda = false; } else { E.sisa = sisa(); E.jeda = true; } ubah(); }
  function gantiSuara() { SU = (SU + 1) % 4; gUji(); bunyi("tegur1"); }
  function jamAkhir() { if (lat("jam")) { E.jeda = false; E.akhir = Date.now() + 1e4; dl = null; gUji(); } }
  function akhiri() { if (!E) return; bunyi("selesai"); E.sisa = sisa(); E.log.forEach((l) => { if (!E.selesai.includes(l.i)) E.selesai.push(l.i); }); const dt = daftar(E.dari, E.sampai); E.selesai.sort((a, b) => dt.indexOf(a) - dt.indexOf(b)); E.jeda = true; E.tahap = "hasil"; berubah = true; simpanLokal(); gUji(); lay.scrollTop = 0; }
  function kembali() { Object.assign(E, { tahap: "jalan", jeda: false, akhir: Date.now() + E.sisa * 1000 }); dl = null; gUji(); lay.scrollTop = 0; }
  const nilaiKini = () => rt(E.selesai.map((i) => nh(hitS(i))));
  const tabel = (a, ambil) => `<table><tr><th>${t("tqSurah")}</th>${JS.map((_, i) => `<th class="c">${t("tqJs" + i)}</th>`).join("")}<th class="c">${t("tqNilai")}</th></tr>${a.map((n) => { const v = ambil(n); return `<tr><td><span class="sw">${STATE.lang === "ar" ? "" : `<b>${su(n)}</b>`}<span lang="ar" dir="rtl" style="font:700 18px var(--ar);color:var(--a)">${ar(n)}</span></span></td>${v.map((q) => `<td class="c">${q || "–"}</td>`).join("")}<td class="c"><span class="nb">${nh(v)}</span></td></tr>`; }).join("")}</table>`;
  function uHasil() {
    const n = nilaiKini(), jml = daftar(E.dari, E.sampai).length, bel = jml - E.selesai.length, B = D.atur.lulus, ok = n >= B, kos = n == null ? "disabled" : "";
    return `<section class="pg"><div class="pg-a">${g("medali", "ut-mdl")}<div><p class="r">${t(E.lat ? "tqHLat" : "tqHUj")}</p><h2><bdi>${e(E.nama)}</bdi></h2><p class="r">${brT("tqHSr", E.selesai.length, jml)}${E.lat ? "" : ` · ${brT("tqHMn", `<bdi dir="ltr">${jam(E.menit * 60 - E.sisa)}</bdi>`, E.menit)}`}</p><p class="ut-prd">${predT(n)}</p></div><div class="ut-cnb">${cin(n, f(n), t("tqNl"))}</div></div>
      ${E.lat ? `<p class="sr1">${t("tqHLatK")}</p><div class="bw"><button class="t em" onclick="UT.keluarLat()">${t("tqLatSl")}</button><button class="t" onclick="UT.ulangLat()">${t("tqLatUl")}</button></div></section>` : `<p class="sr1"><b>${t("tqSaran")}:</b> ${bel ? brT("tqSr1", bel) : brT(ok ? "tqSr2" : "tqSr3", B)}</p><div class="bw" id="ut-putus"><button class="t ${!bel && ok ? "em" : "hj"}" ${kos} onclick="UT.kirim('Lulus')">${t("tqLulusS")}</button><button class="t ${!bel && !ok ? "em" : "mr"}" ${kos} onclick="UT.kirim('Mengulang')">${t("tqUlang")}</button><button class="t ${bel ? "em" : ""}" onclick="UT.kembali()">${t("tqKmb")}</button></div></section>
      <section class="k">${hd("jurnal", t("tqCatU"), t("tqCpK"))}<label class="f"><textarea id="ut-cat" rows="3" maxlength="300" dir="auto" aria-label="${t("tqCatU")}" placeholder="${t("tqCpP")}" oninput="UT.tulisCat(this.value)">${e(E.cat)}</textarea></label><div class="bs" style="margin:12px 0">${CEPAT.map((x, i) => `<button class="t k" onclick="UT.cepat(${i})"><bdi>${x}</bdi></button>`).join("")}</div><label class="ce"><input type="checkbox" ${E.cr ? "checked" : ""} onchange="UT.centang(this.checked)"> ${t("tqCpR")}</label></section>
      <section class="k">${hd("nota", t("tqRcS"), bel ? t("tqRcK") : "")}<div class="gl rc">${tabel(E.selesai, hitS)}</div></section>`}`;
  }
  const tulisCat = (v) => { E.cat = v; berubah = true; }, centang = (v) => { E.cr = v; berubah = true; };
  function cepat(i) { const c = E.cat.trim(); if (!c.includes(CEPAT[i])) E.cat = ((c ? c.replace(/[.\s]*$/, ". ") : "") + CEPAT[i] + ".").slice(0, 300); $("ut-cat").value = E.cat; berubah = true; }
  async function kirim(st) {
    if (!E || E.kirim || E.lat) return; E.kirim = true; simpanLokal(); const tb = lay.querySelectorAll("#ut-putus button"); tb.forEach((x) => (x.disabled = true));
    const id = E.id, s = E.asal.siswa, per = {}; E.selesai.forEach((i) => (per[i] = hitS(i)));
    try {
      if (kirimJalan) await kirimJalan; // simpanan berkala yang masih terkirim jangan menimpa hasil akhir
      await tulis(id, { ...E.asal, st, hasil: { n: Math.round(nilaiKini() * 100) / 100, per, cat: E.cat.trim(), cr: E.cr, lama: E.menit * 60 - E.sisa, oleh: STATE.guruNama || "", t: Date.now() }, t: Date.now() });
    } catch (x) { E.kirim = false; gUji(); return toast(brT("tqG6", x.message), "err"); }
    lokalTulis(null); let pesan = brT("tqSimpanOk", E.nama); const nm = E.nama; tutupLayar(); D.tab = "hasil";
    if (st === "Lulus") { try { await _kvGabung(kPakai(), { [s]: id }); D.pakai[s] = id; } catch (x) { pesan = brT("tqSimpanW", nm); } }
    toast(pesan, "ok"); if ($("ut-hal")) gambar();
  }

  // ── menu samping, pencarian, dan pengingat di Beranda ──
  function pasangMenu() {
    if (typeof RG_IKON !== "undefined") RG_IKON[HAL] = '<path d="M12 5.500C10 4 7 3.500 3.500 4v12.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V4C17 3.500 14 4 12 5.500z"/><path d="M12 5.500V18M8 21h8"/>';
    const asli = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asli.apply(this, arguments);
      try {
        const nav = qs("nav-list"); if (!nav || !RG.siap || STATE.ruang !== RUANG || nav.querySelector(`[data-key="${HAL}"]`)) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === HAL ? " active" : ""); el.dataset.key = HAL; el.innerHTML = `${rgSvg(HAL)}<span>${t("smM_" + HAL)}</span>`; el.onclick = buka;
        const s = nav.querySelector('[data-key="jadwal-ujian"],[data-key="ujian"]'); if (s) s.after(el); else nav.appendChild(el);
      } catch (x) { console.warn("Menu Ujian Tahfizh:", x); }
      return h;
    };
    if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Ujian Tahfizh", i: "📖", l: "Menu kiri › Asesmen & Ujian › Ujian Tahfizh", k: "ujian tahfizh hafalan surah penguji jadwal latihan ekspor pdf excel wa koordinator nilai quran", s: () => STATE.ruang === RUANG, a: () => buka() });
    if (typeof window.renderDashboard === "function") { const a = window.renderDashboard; window.renderDashboard = async function () { const r = await a.apply(this, arguments); ingat().catch((x) => console.warn("Pengingat ujian tahfizh:", x)); return r; }; }
  }
  const ING = { t: 0, k: "", d: null };
  async function ingat() {
    const hal = $("page-dashboard"); if (!hal) return; const lama = $("ut-ingat"); if (!RG.siap || STATE.ruang !== RUANG || !STATE.guruId) return lama && lama.remove();
    const [th, s] = semKini(), k = [th, s, STATE.guruId].join("|");
    if (ING.k !== k || Date.now() - ING.t > 600000) { // hanya jadwal milik penguji ini yang dibaca
      ING.d = (await _kvServer("ujianSaya", { th, sem: s })).isi || []; ING.k = k; ING.t = Date.now();
    }
    const d = ING.d.filter((x) => x.st === "Berjalan" || x.tgl >= tanggalISO()).sort((a, b) => (b.st === "Berjalan") - (a.st === "Berjalan") || (a.tgl + a.jam).localeCompare(b.tgl + b.jam)); $("ut-ingat")?.remove(); if (!d.length) return;
    await muatSurah(); const x = d[0], el = document.createElement("div"); el.id = "ut-ingat"; el.className = "ut ut-ingat"; $("ut-ingat")?.remove();
    el.innerHTML = `<div class="nx">${g("mushaf")}<div><small>${x.st === "Berjalan" ? t("brThBelum") : `${t("brThUjian")} · ${x.tgl === tanggalISO() ? t("brHariIniC") : new Date(x.tgl + "T12:00:00").toLocaleDateString(brLokal(), { weekday: "long", day: "numeric", month: "long" })}, ${e(x.jam)}`}</small><strong>${e(x.nama)}</strong><span>${rentangT(x)}${d.length > 1 ? ` · ${brT("brThLagi", d.length - 1)}` : ""}</span></div><button class="t em" onclick="UT.buka()">${t("brBuka")}</button></div>`;
    const awal = hal.querySelector(".dash-hero"); if (awal) awal.after(el); else hal.prepend(el);
  }
  addEventListener("pagehide", simpanLokal); document.addEventListener("visibilitychange", () => { if (document.hidden) simpanLokal(); });
  if (typeof renderSidebar === "function" && typeof RG !== "undefined") pasangMenu();
  if (typeof refreshCurrentPage === "function") { const lama = refreshCurrentPage; refreshCurrentPage = function () { const h = lama.apply(this, arguments); if (STATE.currentPage === HAL && D.bhs !== STATE.lang) gambar(); return h; }; } // eslint-disable-line no-global-assign

  return { buka, muat, tab: (k) => { D.tab = k; gambar(); }, saring: (v) => { const K = ["", ...D.kelas.map((k) => k.id)], a = K.indexOf(v) > K.indexOf(D.fKelas) ? 1 : -1; D.fKelas = v; gkGeser(() => (D.tab === "jadwal" && $("ut-df") ? [$("ut-df")] : isiHal()), gambar, a); }, punya: (v) => { D.saya = v; gambar(); }, gantiSem, periode, pakaiPrd, menuKelola, atur, simpanAtur, aturSuara: (k, i) => { bunyi("tegur1", i); simpanAtur({ [k]: i }); }, koor, pakai, rinci, hapus, ekspor, isiEkspor, pdf, excel, wa, salinTeks, _htmlPdf: () => htmlPdf(barisEkspor()), _teksWa: teksWa, form, isi, pil, pilSemua, simpanForm, tutup, ya, bunyi: (k, m) => bunyi(k, m), mulai, latihan, keluarLat, ulangLat, surah, ayat, tegur, catat, batalTegur, lanjut, urung, jeda, gantiSuara, minta, jamAkhir, buangCatatan, kembali, tulisCat, centang, cepat, kirim, _uji: () => E, _d: D,
    alat: { daftarKoor, D, ambil,
 e, $, f, rt, nh, pred, predT, su, sn, ar, daftar, tingkat, kls, pendek, tg, tgl, lihat, kepala, kelola, semKini, semGeser, semNm, semua, selesai, opsi, ring, tmb, periode, arahSem, inis, lembaga, RUANG } };
})();
