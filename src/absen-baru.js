// ============================================================
//  ABSENSI GURU & JURNAL BARU — tampilan saja; semua aturan & penyimpanan memakai fungsi lama
//  (handleAbsenMasuk, openJurnalForm, handleAbsenPulang, bukaEditJurnalDariRiwayat, dst.).
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["abKini", "Sedang berlangsung", "In progress", "جارية الآن"],
  ["abNanti", "Kelas berikutnya", "Next class", "الحصة القادمة"],
  ["abTutup", "Kelas sudah selesai", "Class has ended", "انتهت الحصة"],
  ["abSisa", "Sisa {0} menit", "{0} min left", "المتبقي: {0} دقيقة"],
  ["abMulai", "Mulai {0} menit lagi", "Starts in {0} min", "تبدأ بعد {0} دقيقة"],
  ["abMulaiJam", "Mulai pukul {0}", "Starts at {0}", "تبدأ الساعة {0}"],
  ["abMasuk", "Masuk", "Check in", "الحضور"],
  ["abJurnal", "Jurnal", "Journal", "السجل"],
  ["abPulang", "Pulang", "Check out", "الانصراف"],
  ["abBtnMasuk", "Absen Masuk", "Check In", "تسجيل الحضور"],
  ["abBtnJurnal", "Isi Jurnal", "Fill Journal", "ملء السجل"],
  ["abBtnPulang", "Absen Pulang", "Check Out", "تسجيل الانصراف"],
  ["abBuka", "Terbuka pukul {0}", "Opens at {0}", "يُفتح الساعة {0}"],
  ["abTerisi", "Terisi", "Filled", "مكتمل"],
  ["abBelum", "Belum", "Not yet", "ليس بعد"],
  ["abSekarang", "Sekarang", "Now", "الآن"],
  ["abKetMasuk", "Bisa sampai pukul {0}", "Available until {0}", "متاح حتى الساعة {0}"],
  ["abKetJurnal", "Isi sebelum pukul {0} supaya tidak tercatat Alpha", "Fill in before {0} to avoid being marked absent", "املأه قبل الساعة {0} حتى لا تُسجَّل غائبًا"],
  ["abKetTunggu", "Jurnal sudah terisi. Tinggal absen pulang.", "Journal is filled. Only check-out is left.", "تم ملء السجل، وبقي تسجيل الانصراف."],
  ["abKetPulang", "Langkah terakhir, sampai pukul {0}", "Last step, until {0}", "الخطوة الأخيرة، حتى الساعة {0}"],
  ["abLewat", "Batas waktu sudah lewat", "Time limit has passed", "انتهى الوقت المحدد"],
  ["abAdmin", "Hubungi admin untuk perbaikan", "Contact the admin to fix this", "تواصل مع المدير للتصحيح"],
  ["abGpsCari", "Mencari lokasi…", "Finding location…", "جارٍ تحديد الموقع…"],
  ["abGpsNyala", "Pastikan GPS menyala", "Make sure GPS is on", "تأكد من تشغيل GPS"],
  ["abGpsOk", "GPS akurat", "GPS accurate", "الموقع دقيق"],
  ["abGpsJr", "GPS cukup akurat", "GPS fairly accurate", "الموقع مقبول"],
  ["abGpsNo", "GPS belum akurat", "GPS not accurate yet", "الموقع غير دقيق"],
  ["abDalam", "{0} m dari sekolah, di dalam area", "{0} m from school, inside the area", "{0} م من المدرسة، داخل النطاق"],
  ["abLuar", "{0} m dari sekolah, di luar area", "{0} m from school, outside the area", "{0} م من المدرسة، خارج النطاق"],
  ["abRampung", "Alhamdulillah, semua kelas selesai", "Alhamdulillah, all classes are done", "الحمد لله، اكتملت جميع الحصص"],
  ["abRampungKet", "Kelas: {0}. Jurnal terisi: {1}. Jazakumullahu khairan.", "Classes: {0}. Journals filled: {1}. Jazakumullahu khairan.", "الحصص: {0}، السجلات المكتملة: {1}. جزاكم الله خيرًا."],
  ["abLihatJurnal", "Lihat Jurnal", "View Journal", "عرض السجل"],
  ["abTiada", "Tidak ada jadwal mengajar hari ini", "No classes to teach today", "لا توجد حصص لك اليوم"],
  ["abTiadaKet", "Kalau seharusnya ada, periksa Jadwal Pelajaran atau hubungi admin.", "If there should be one, check the Class Schedule or contact the admin.", "إن كان من المفترض وجود حصة، فراجع الجدول الدراسي أو تواصل مع المدير."],
  ["abLihatJadwal", "Lihat Jadwal", "View Schedule", "عرض الجدول"],
  ["abHariIni", "Kelas Hari Ini", "Today's Classes", "حصص اليوم"],
  ["abDari", "{0} dari {1} selesai", "{0} of {1} done", "اكتمل {0} من {1}"],
  ["abSelesai", "Selesai", "Done", "مكتملة"],
  ["abPerluJurnal", "Isi jurnal", "Journal needed", "بانتظار السجل"],
  ["abPerluPulang", "Tinggal pulang", "Check-out left", "بقي الانصراف"],
  ["abSiap", "Bisa absen", "Ready", "متاح الآن"],
  ["abLaterChip", "Nanti", "Later", "لاحقًا"],
  ["abTidak", "Terlewat", "Missed", "فائتة"],
  ["abUbah", "Ubah Jurnal", "Edit Journal", "تعديل السجل"],
  ["abBatal", "Batalkan hadir", "Cancel check-in", "إلغاء الحضور"],
  ["abJamMasuk", "Masuk {0}", "In {0}", "الحضور {0}"],
  ["abJamPulang", "Pulang {0}", "Out {0}", "الانصراف {0}"],
  ["abHalang", "Berhalangan Mengajar?", "Can't Teach Today?", "هل لديك عذر؟"],
  ["abIzin", "Izin", "Leave", "إذن"], ["abIzinKet", "Ada keperluan hari ini", "Something came up today", "لديك أمر طارئ اليوم"],
  ["abSakit", "Sakit", "Sick", "مرض"], ["abSakitKet", "Tidak bisa masuk karena sakit", "Unable to come due to illness", "يتعذر الحضور بسبب المرض"],
  ["abTukar", "Tukar atau pindah jam", "Swap or move a class", "تبديل الحصة أو نقلها"], ["abTukarKet", "Bertukar, digantikan, atau pindah waktu", "Swap, get a substitute, or reschedule", "تبديل أو إنابة أو تغيير الوقت"],
  ["abAjukan", "Ajukan", "Request", "تقديم"],
  ["abMulaiMengajar", "Izin dan sakit tidak bisa diajukan karena semua kelas hari ini sudah dimulai.", "Leave and sick requests are closed because all of today's classes have started.", "لا يمكن تقديم إذن أو مرض لأن جميع حصص اليوم قد بدأت."],
  ["abAjuan", "Ada pengajuan izin atau sakit hari ini", "There is a leave or sick request today", "يوجد طلب إذن أو مرض اليوم"],
  ["abTarik", "Batalkan pengajuan", "Cancel request", "إلغاء الطلب"],
  ["abTertunda", "Jurnal tertunda: {0}", "Pending journals: {0}", "السجلات المؤجلة: {0}"], ["abTertundaKet", "Lengkapi jurnal kelas sebelumnya", "Complete journals from earlier classes", "أكمل سجلات الحصص السابقة"],
  ["abIsi", "Isi", "Fill", "ملء"],
  // Jurnal
  ["abJn", "Jurnal bulan ini", "Journals this month", "سجلات هذا الشهر"], ["abJnKet", "Hari mengisi: {0}", "Days filled: {0}", "أيام التسجيل: {0}"],
  ["abRata", "Kehadiran siswa", "Student attendance", "حضور الطلاب"], ["abRataKet", "Tidak hadir: {0}", "Absences: {0}", "الغياب: {0}"],
  ["abKelasN", "Kelas diajar", "Classes taught", "الصفوف المدرَّسة"], ["abMapelN", "Mapel: {0}", "Subjects: {0}", "المواد: {0}"],
  ["abTundaN", "Jurnal tertunda", "Pending journals", "السجلات المؤجلة"], ["abTundaKosong", "Semua sudah lengkap", "All complete", "الكل مكتمل"], ["abTundaAda", "Perlu dilengkapi", "Needs completing", "بحاجة إلى إكمال"],
  ["abGuruN", "Guru mengisi", "Teachers with journals", "المعلمون المسجِّلون"], ["abGuruKet", "Punya jurnal bulan ini", "Have journals this month", "لديهم سجلات هذا الشهر"],
  ["abBulan", "Bulan", "Month", "الشهر"], ["abGuru", "Guru", "Teacher", "المعلم"], ["abMapel", "Mapel", "Subject", "المادة"], ["abCari", "Cari materi", "Search topics", "البحث في الدروس"], ["abCariKet", "Tulis materi, kelas, atau mapel", "Type a topic, class, or subject", "اكتب الدرس أو الصف أو المادة"],
  ["abSemuaMapel", "Semua mapel", "All subjects", "جميع المواد"],
  ["abEkspor", "Ekspor Word", "Export Word", "تصدير Word"], ["abSblm", "Bulan sebelumnya", "Previous month", "الشهر السابق"], ["abSdh", "Bulan berikutnya", "Next month", "الشهر التالي"],
  ["abKalender", "Kalender Jurnal", "Journal Calendar", "تقويم السجل"], ["abKalKet", "Ketuk tanggal untuk melihat jurnal hari itu.", "Tap a date to see that day's journals.", "اضغط على التاريخ لعرض سجلات ذلك اليوم."],
  ["abCatatan", "Catatan Mengajar", "Teaching Records", "سجل التدريس"], ["abSemuaTgl", "Semua tanggal", "All dates", "كل التواريخ"],
  ["abHadir", "hadir", "present", "حاضر"], ["abNIzin", "Izin {0}", "Leave {0}", "إذن {0}"], ["abNSakit", "Sakit {0}", "Sick {0}", "مرض {0}"], ["abNAlpha", "Alpha {0}", "Absent {0}", "غياب {0}"], ["abNHadir", "Hadir {0}", "Present {0}", "حاضر {0}"],
  ["abLagi", "Tampilkan lagi ({0})", "Show more ({0})", "عرض المزيد ({0})"],
  ["abKosong", "Belum ada jurnal bulan ini", "No journals this month", "لا توجد سجلات هذا الشهر"], ["abKosongKet", "Jurnal otomatis tampil di sini setelah diisi dari halaman Absensi Guru.", "Journals appear here once filled in from the Teacher Attendance page.", "تظهر السجلات هنا بعد ملئها من صفحة حضور المعلم."], ["abKeAbsen", "Buka Absensi Guru", "Open Teacher Attendance", "فتح حضور المعلم"],
  ["abTakAda", "Tidak ada jurnal yang cocok", "No matching journals", "لا توجد سجلات مطابقة"], ["abTakAdaKet", "Ubah kata pencarian atau pilih tanggal lain.", "Change the search or pick another date.", "غيّر كلمة البحث أو اختر تاريخًا آخر."],
  ["abGagal", "Jurnal gagal dimuat", "Couldn't load journals", "تعذّر تحميل السجلات"], ["abGagalKet", "Periksa internet, lalu coba lagi.", "Check your connection, then try again.", "تحقق من الإنترنت ثم أعد المحاولة."], ["abUlang", "Coba lagi", "Try again", "إعادة المحاولة"],
  // Isian jurnal
  ["ijKoma", ", ", ", ", "، "], ["ijNama", "Nama siswa", "Student name", "اسم الطالب"], ["ijTiadaSiswa", "Belum ada data siswa untuk kelas ini.", "No students in this class yet.", "لا توجد بيانات طلاب لهذا الصف."], ["ijTandai", "Hadir semua", "All present", "الكل حاضر"],
  ["ijMateri", "Materi pokok", "Main topic", "الدرس الرئيسي"], ["ijMateriKet", "Terisi otomatis dari pilihan di atas dan boleh ditambah.", "Filled from your selection above; you can add to it.", "يُملأ تلقائيًا من اختيارك أعلاه ويمكنك الإضافة إليه."],
  ["ijMetode", "Metode mengajar (pilih 1–2)", "Teaching method (choose 1–2)", "طريقة التدريس (اختر واحدة أو اثنتين)"], ["ijMaks", "Metode mengajar paling banyak 2. Hapus salah satu dulu.", "Choose up to 2 teaching methods. Remove one first.", "الحد الأقصى طريقتان. أزل إحداهما أولًا."],
  ["ijOto", "Isi Otomatis", "Fill Automatically", "ملء تلقائي"], ["ijOtoUbah", "Lengkapi Otomatis", "Complete Automatically", "إكمال تلقائي"], ["ijSusun", "Menyusun jurnal…", "Preparing journal…", "جارٍ إعداد السجل…"], ["ijJadi", "Sudah terisi. Periksa lalu simpan.", "Filled in. Review, then save.", "تم الملء. راجع ثم احفظ."],
  ["ijOtoKet", "Materi, metode, dan absensi diisi dari presentasi, modul, ujian, dan kebiasaan mengajar.", "Fills topic, method, and attendance from presentations, modules, exams, and your usual methods.", "يملأ الدرس والطريقة والحضور من العروض والوحدات والاختبارات وطرائقك المعتادة."],
  ["ijOtoUbahKet", "Mengganti materi yang terlalu singkat dan melengkapi metode. Absensi siswa tidak diubah.", "Replaces very short topics and completes the method. Student attendance stays the same.", "يستبدل الدرس القصير جدًا ويكمل الطريقة دون تغيير حضور الطلاب."],
  ["ijCepat", "Absen dari presentasi sudah dipasang. Tidak hadir: {0}.", "Attendance from the presentation is applied. Absent: {0}.", "تم تطبيق الحضور من العرض. الغياب: {0}."], ["ijDari", "Diambil dari: {0}.", "Taken from: {0}.", "المصدر: {0}."], ["ijBawaan", "pengaturan bawaan", "default settings", "الإعدادات الافتراضية"],
  ["ijTetap", "Materi yang sudah ditulis tidak diubah.", "The topic you typed was not changed.", "لم يتغير الدرس الذي كتبته."], ["ijTakKetemu", "Materi belum ditemukan. Silakan tulis sendiri.", "No topic found. Please type it in.", "لم يُعثر على درس. يُرجى كتابته."], ["ijUsul", "Ganti dengan usulan: {0}", "Use suggestion: {0}", "استخدم الاقتراح: {0}"],
  ["ijSUjian", "ujian atau latihan di jam ini", "exams or exercises in this period", "اختبارات أو تمارين هذه الحصة"], ["ijSYakin", "materi yang dikonfirmasi setelah presentasi", "topic confirmed after the presentation", "الدرس المؤكد بعد العرض"], ["ijSHal", "halaman presentasi", "presentation pages", "صفحات العرض"], ["ijSTanda", "penanda berikutnya di buku {0}", "next bookmark in {0}", "العلامة التالية في كتاب {0}"],
  ["ijSLanjut", "lanjutan jurnal {0}", "continuation of the {0} journal", "متابعة سجل {0}"], ["ijSMetode", "metode yang biasa dipakai", "your usual methods", "طرائقك المعتادة"], ["ijSAbsen", "absen siswa dari presentasi", "attendance from the presentation", "حضور الطلاب من العرض"], ["ijSIzin", "izin dan sakit dari jam sebelumnya ({0})", "leave and sick from earlier periods ({0})", "الإذن والمرض من الحصص السابقة ({0})"],
  ["ijLanjut", "Lanjutkan materi {0}: {1}", "Continue from {0}: {1}", "متابعة درس {0}: {1}"], ["ijPresentasi", "Dari presentasi hari ini: {0}", "From today's presentation: {0}", "من عرض اليوم: {0}"],
  ["ijSilabus", "Materi dari Silabus", "Topic from Syllabus", "الدرس من المنهج"], ["ijPeta", "Materi dari Peta Mengajar", "Topic from Teaching Map", "الدرس من خريطة التدريس"], ["ijMuat", "Memuat silabus…", "Loading syllabus…", "جارٍ تحميل المنهج…"],
  ["ijJmateri", "Materi baru", "New topic", "درس جديد"], ["ijJulang", "Mengulang", "Review", "مراجعة"], ["ijJtugas", "Penugasan", "Assignment", "واجب"], ["ijJuh", "Ulangan harian", "Class test", "اختبار يومي"], ["ijJuts", "UTS", "Midterm", "اختبار نصف الفصل"], ["ijJuas", "UAS", "Final exam", "اختبار نهاية الفصل"], ["ijJlain", "Lainnya", "Other", "أخرى"],
  ["ijSilKosong", "Silabus mapel ini belum diisi. Tulis materinya langsung di kolom Materi pokok.", "This subject has no syllabus yet. Type the topic below.", "لم يُملأ منهج هذه المادة بعد. اكتب الدرس في الخانة أدناه."], ["ijBab", "Bab", "Chapter", "الباب"], ["ijDariBab", "Dari bab", "From chapter", "من الباب"], ["ijSampaiBab", "Sampai bab", "To chapter", "إلى الباب"], ["ijPilihBab", "Pilih bab", "Choose chapter", "اختر الباب"],
  ["ijGanjil", "Semester Ganjil", "Odd Semester", "الفصل الأول"], ["ijGenap", "Semester Genap", "Even Semester", "الفصل الثاني"], ["ijIni", "sekarang", "current", "الحالي"], ["ijSub", "Sub-bab yang dibahas", "Subtopics covered", "الموضوعات الفرعية"], ["ijSubKosong", "Sub-bab untuk bab ini belum diisi di Silabus. Tambahkan rinciannya di kolom Materi pokok.", "This chapter has no subtopics in the syllabus. Add details in the topic field.", "لا توجد موضوعات فرعية لهذا الباب في المنهج. أضف التفاصيل في خانة الدرس."],
  ["ijSama", "Sama dengan jurnal sebelumnya, jadi dicatat sebagai Mengulang.", "Same as the previous journal, so it is recorded as a review.", "مطابق للسجل السابق، لذلك سُجّل كمراجعة."], ["ijCatat", "Tercatat di jurnal: {0}", "Recorded as: {0}", "يُسجَّل كالتالي: {0}"],
  ["ijWBab", "Pilih bab dulu, atau pilih Lainnya bila di luar silabus.", "Choose a chapter, or pick Other if it is outside the syllabus.", "اختر الباب أولًا، أو اختر «أخرى» إن كان خارج المنهج."], ["ijWSampai", "Pilih sampai bab berapa.", "Choose the last chapter.", "اختر الباب الأخير."], ["ijWSub", "Pilih sub-bab yang dibahas.", "Choose the subtopics covered.", "اختر الموضوعات الفرعية."],
  ["ijPLain", "Tulis materinya di bawah. Peta Mengajar tidak berubah.", "Type the topic below. The Teaching Map stays the same.", "اكتب الدرس أدناه. لن تتغير خريطة التدريس."], ["ijPCad", "Hari ini pertemuan cadangan. Pilih materi yang perlu diulang.", "Today is a spare session. Choose a topic to review.", "اليوم حصة احتياطية. اختر درسًا للمراجعة."], ["ijPKosong", "Belum ada materi terpilih untuk tanggal ini.", "No topic selected for this date.", "لم يُختر درس لهذا التاريخ."], ["ijPilih", "Pilih materi", "Choose topic", "اختر الدرس"], ["ijHapus", "Hapus", "Remove", "إزالة"],
  ["ijTanya", "Apakah materi ini selesai hari ini?", "Did you finish this topic today?", "هل اكتمل هذا الدرس اليوم؟"], ["ijSelesaiCek", "Selesai, cek paham", "Yes, check understanding", "نعم، تحقق من الفهم"], ["ijLit", "Literasi", "Literacy", "القراءة والفهم"], ["ijLitKet", "minta siswa menjelaskan “{0}” dengan kata sendiri.", "ask students to explain “{0}” in their own words.", "اطلب من الطلاب شرح «{0}» بأسلوبهم."], ["ijNum", "Numerasi", "Numeracy", "الحساب"],
  ["ijKetuk", "Ketuk nama siswa yang belum paham. Yang tidak hadir tidak dihitung.", "Tap students who don't understand yet. Absent students are not counted.", "اضغط على أسماء الطلاب الذين لم يفهموا بعد. لا يُحسب الغائبون."], ["ijNol", "Tidak ada siswa hadir.", "No students present.", "لا يوجد طلاب حاضرون."], ["ijPaham", "{0}% paham", "{0}% understand", "نسبة الفهم {0}%"], ["ijKurang", "Di bawah {0}%. Sebaiknya diulang sebelum pindah materi.", "Below {0}%. Best to review before moving on.", "أقل من {0}%. يُستحسن المراجعة قبل الانتقال."], ["ijBaik", "Siap pindah ke materi berikutnya.", "Ready for the next topic.", "جاهزون للدرس التالي."],
  ["ijUlangi", "Ulangi di pertemuan berikutnya. Peta digeser otomatis.", "Review next session. The map shifts automatically.", "المراجعة في الحصة القادمة. تُزاح الخريطة تلقائيًا."], ["ijTerus", "Tetap lanjut, dengan alasan", "Move on, with a reason", "المتابعة مع ذكر السبب"], ["ijAlasan", "Alasan singkat", "Short reason", "سبب مختصر"], ["ijWAlasan", "Tulis alasan melanjutkan materi.", "Write a reason for moving on.", "اكتب سبب المتابعة."], ["ijWPeta", "Pilih materi dari peta, atau pilih Lainnya.", "Choose a topic from the map, or pick Other.", "اختر درسًا من الخريطة، أو اختر «أخرى»."],
  ["ijGeser", "Peta digeser. Materi diulang di pertemuan berikutnya.", "Map shifted. The topic repeats next session.", "أُزيحت الخريطة. سيُعاد الدرس في الحصة القادمة."], ["ijGeserSisa", "Peta digeser. Belum kebagian pertemuan: {0}. Isi tindak lanjutnya di Peta Mengajar › Realisasi.", "Map shifted. Topics without a session: {0}. Add a follow-up in the teaching map, under Progress.", "أُزيحت الخريطة. دروس بلا حصة: {0}. أضف المتابعة في خريطة التدريس، قسم التنفيذ."], ["ijCekGagal", "Jurnal tersimpan, tetapi cek paham gagal disimpan: {0}", "Journal saved, but the understanding check wasn't: {0}", "حُفظ السجل، لكن تعذّر حفظ فحص الفهم: {0}"],
  ["ijGab", "Hari ini mengajar mapel apa?", "Which subject did you teach today?", "أي مادة درّستَ اليوم؟"], ["ijWajib", "wajib", "required", "مطلوب"], ["ijGabKet", "Mapel ini gabungan. Pilihan ini memisahkan materi, nilai, dan CP tiap mapel di rapor.", "This is a combined subject. Your choice separates topics, grades, and learning outcomes on the report card.", "هذه مادة مدمجة. يفصل اختيارك الدروس والدرجات ونواتج التعلم في التقرير."], ["ijWGab", "Pilih dulu mapel yang diajar hari ini: {0}", "Choose today's subject first: {0}", "اختر أولًا مادة اليوم: {0}"],
  ["ijAlasanJ", "Alasan (kenapa tidak tercatat)", "Reason (why it wasn't recorded)", "السبب (لماذا لم يُسجَّل)"], ["ijA0", "Lupa absen masuk", "Forgot to check in", "نسيت تسجيل الحضور"], ["ijA1", "Lupa isi jurnal dan absen pulang", "Forgot journal and check-out", "نسيت السجل وتسجيل الانصراف"], ["ijA2", "HP atau sinyal bermasalah", "Phone or signal problem", "مشكلة في الهاتف أو الإشارة"], ["ijA3", "Aplikasi bermasalah", "App problem", "مشكلة في التطبيق"], ["ijAPh", "Pilih di atas atau tulis sendiri", "Choose above or type your own", "اختر أعلاه أو اكتب بنفسك"], ["ijAKet", "Setelah disetujui, sesi ini tercatat Hadir Bersyarat dan jurnalnya tersimpan.", "Once approved, this session is recorded as Conditionally Present and the journal is saved.", "بعد الموافقة تُسجَّل الحصة «حضور مشروط» ويُحفظ السجل."],
  ["ijKirimAju", "Kirim Pengajuan Hadir", "Send Attendance Request", "إرسال طلب الحضور"], ["ijKirimAdm", "Kirim ke Admin", "Send to Admin", "إرسال إلى الإدارة"], ["ijOkAju", "Pengajuan hadir terkirim. Menunggu persetujuan.", "Request sent. Waiting for approval.", "أُرسل الطلب. بانتظار الموافقة."], ["ijOkAdm", "Laporan jurnal terkirim ke admin.", "Journal report sent to admin.", "أُرسل تقرير السجل إلى الإدارة."],
  ["ijWMateri", "Materi pokok wajib diisi.", "Main topic is required.", "الدرس الرئيسي مطلوب."], ["ijWPendek", "Materi pokok terlalu singkat. Tekan Isi Otomatis atau tulis materi yang diajarkan.", "The topic is too short. Tap Fill Automatically or type what you taught.", "الدرس قصير جدًا. اضغط «ملء تلقائي» أو اكتب ما درّسته."], ["ijWMetode", "Metode mengajar wajib dipilih.", "Choose a teaching method.", "اختر طريقة التدريس."], ["ijWAl", "Alasan wajib diisi supaya admin bisa memutuskan.", "A reason is required so admin can decide.", "السبب مطلوب لتتمكن الإدارة من اتخاذ القرار."], ["ijWAlPendek", "Alasan terlalu singkat. Pilih salah satu tombol atau tulis lebih jelas.", "The reason is too short. Pick a button or write more.", "السبب قصير جدًا. اختر أحد الأزرار أو اكتب بوضوح أكثر."], ["ijGagal", "Gagal menyimpan jurnal: {0}", "Couldn't save the journal: {0}", "تعذّر حفظ السجل: {0}"],
  ["ijAwas", "Jurnal Mengawas Ujian", "Exam Supervision Journal", "سجل مراقبة الاختبار"], ["ijAwasMet", "Otomatis saat mengawas ujian", "Automatic when supervising exams", "تلقائي عند مراقبة الاختبار"], ["ijAwasPh", "Contoh: Bab 1–4, pilihan ganda dan uraian", "Example: Chapters 1–4, multiple choice and essay", "مثال: الأبواب 1–4، اختيار من متعدد ومقالي"], ["ijAwasCat", "Catatan kejadian (boleh kosong, masuk Berita Acara)", "Incident notes (optional, included in the exam report)", "ملاحظات (اختيارية، تُدرج في محضر الاختبار)"], ["ijAwasCatPh", "Contoh: ujian berjalan tertib", "Example: the exam ran smoothly", "مثال: سار الاختبار بانتظام"], ["ijAwasSimpan", "Simpan Jurnal Mengawas", "Save Supervision Journal", "حفظ سجل المراقبة"],
  ["ijGabKls", "Kelas gabungan", "Combined class", "صفوف مدمجة"], ["ijGabMasuk", "Absen Masuk {0} kelas", "Check In {0} classes", "تسجيل حضور {0} صفوف"], ["ijGabPulang", "Absen Pulang {0} kelas", "Check Out {0} classes", "تسجيل انصراف {0} صفوف"], ["ijGabCat", "Jurnal tetap diisi per kelas di bawah.", "Fill in the journal separately for each class below.", "يُملأ السجل لكل صف على حدة أدناه."],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

// Nama metode di layar (yang tersimpan tetap bahasa Indonesia); metode tambahan dari admin tampil apa adanya
const AB_METODE = {
  Ceramah: ["Lecture", "المحاضرة"], Diskusi: ["Discussion", "المناقشة"], "Tanya Jawab": ["Question and Answer", "السؤال والجواب"], Demonstrasi: ["Demonstration", "العرض العملي"], "Bermain Peran": ["Role Play", "لعب الأدوار"],
  "Pembelajaran Berbasis Masalah": ["Problem-Based Learning", "التعلم القائم على المشكلات"], "Pembelajaran Berbasis Proyek": ["Project-Based Learning", "التعلم القائم على المشاريع"], Penemuan: ["Discovery", "الاكتشاف"], Penyelidikan: ["Inquiry", "الاستقصاء"],
  "Curah Gagasan": ["Brainstorming", "العصف الذهني"], "Pembelajaran Kooperatif": ["Cooperative Learning", "التعلم التعاوني"], "Studi Kasus": ["Case Study", "دراسة الحالة"], "Tutor Sebaya": ["Peer Tutoring", "تعليم الأقران"], "Pemetaan Pikiran": ["Mind Mapping", "الخرائط الذهنية"],
  Penugasan: ["Assignment", "الواجبات"], "Studi Lapangan": ["Field Study", "الدراسة الميدانية"], Ulangan: ["Class Test", "الاختبار اليومي"], Tugas: ["Task", "المهام"], Ujian: ["Exam", "الاختبار"],
};
const abMetode = (m) => (AB_METODE[m] && { en: AB_METODE[m][0], ar: AB_METODE[m][1] }[STATE.lang]) || m;
const AB_IKON = {
  masuk: '<path d="M14 4h5v16h-5"/><path d="M4 12h11M11 8l4 4-4 4"/>', jurnal: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 9h6M9 13h6"/>', pulang: '<path d="M3 11 12 4l9 7"/><path d="M6 9.500V20h12V9.500"/><path d="M10 20v-5h4v5"/>',
  cek: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', kunci: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', kiri: '<path d="m15 5-7 7 7 7"/>', kanan: '<path d="m9 5 7 7-7 7"/>',
};
const _abSvg = (k) => `<svg class="ab-ik-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AB_IKON[k]}</svg>`;
const _abE = (s) => escapeHtml(String(s == null ? "" : s));
const _abImg = (k) => `<img src="assets/beranda/${k}.webp" width="56" height="56" alt="" decoding="async">`;
const _abAngka = (s) => `<bdi dir="ltr">${s}</bdi>`;
const _abJam = (d) => (d ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(d instanceof Date ? d : new Date(d)).replace(":", ".") : "");
const _abPukul = (j) => String(j || "").slice(0, 5).replace(":", ".");

// Keadaan satu kelas: nanti → siap → jurnal → tunggu → pulang → selesai (atau lewat / habis / cuti)
function _abKelas(j) {
  const s = sesiUntukJadwal(j.id) || {}, p = STATE.pengaturan || {}, mulai = jamJadwalKeDate(j.jam_mulai), akhir = jamJadwalKeDate(j.jam_selesai), menit = (d, n) => (d ? new Date(d.getTime() + n * 60000) : null);
  const tol = p.toleransi_masuk_menit ?? 30, x = { j, s, mulai, akhir, bukaMasuk: menit(mulai, -tol), batasMasuk: menit(mulai, tol), batasPulang: menit(akhir, p.batas_pulang_menit ?? 100) };
  if (["izin", "sakit", "alpha"].includes(s.status_kehadiran)) x.k = "cuti";
  else if (s.jam_masuk && s.jurnal_id && s.jam_pulang) x.k = "selesai";
  else if (!s.jam_masuk) x.k = cekJendelaAbsenMasuk(j).ok ? "siap" : realNow() < x.bukaMasuk ? "nanti" : "lewat";
  else if (!s.jurnal_id) x.k = "jurnal";
  else { const c = cekJendelaAbsenPulang(j); x.bukaPulang = c.jam ? c.jam.replace(":", ".") : ""; x.k = c.ok || isAdmin() ? "pulang" : c.awal ? "tunggu" : "habis"; }
  return x;
}
const _abFokus = (L) => { for (const k of [["pulang", "jurnal", "tunggu"], ["siap"], ["nanti"]]) { const x = L.find((a) => k.includes(a.k)); if (x) return x; } return null; };
function _abNama(j) { return `<bdi>${_abE(j.mapel?.nama_mapel || "-")}</bdi>`; }

function _abHero(L) {
  const f = _abFokus(L), besar = (img, h, p, tombol) => `<div class="ab-rampung">${_abImg(img)}<div><h1>${h}</h1><p>${p}</p></div>${tombol}</div>`;
  if (!L.length) return besar("kalender", t("abTiada"), t("abTiadaKet"), `<button type="button" class="bd-t3 em" onclick="showPage('jadwal','page-jadwal','menuJadwal')">${t("abLihatJadwal")}</button>`);
  if (!f) { const n = L.filter((x) => x.k === "selesai").length;
    return n === L.length ? besar("medali", t("abRampung"), brT("abRampungKet", n, L.filter((x) => x.s.jurnal_id).length), `<button type="button" class="bd-t3 em" onclick="showPage('jurnal-guru','page-jurnal-guru','menuJurnalGuru')">${t("abLihatJurnal")}</button>`)
      : besar("jam", t("abLewat"), t("abAdmin"), `<button type="button" class="bd-t3 pt" onclick="showPage('riwayat-absen','page-riwayat-absen','menuRiwayatAbsen')">${t("menuRiwayatAbsen")}</button>`); }
  const { j, s, k } = f, kini = realNow(), mnt = (a, b) => Math.max(0, Math.ceil((a - b) / 60000)), jalan = kini >= f.mulai && kini < f.akhir, lama = f.akhir - f.mulai || 1;
  const waktu = jalan ? [Math.round(((kini - f.mulai) / lama) * 100), brT("abSisa", mnt(f.akhir, kini))] : kini < f.mulai ? [0, mnt(f.mulai, kini) <= 90 ? brT("abMulai", mnt(f.mulai, kini)) : brT("abMulaiJam", _abPukul(j.jam_mulai))] : [100, t("abTutup")];
  const langkah = (ikon, nama, sudah, aktif, ket, sambung) => `<li class="${sudah ? "ab-sudah" : aktif ? "ab-kini" : ""} ${sambung ? "ab-sambung" : ""}"${aktif ? ' aria-current="step"' : ""}><span class="ab-bl">${_abSvg(sudah ? "cek" : ikon)}</span><b>${nama}</b><small>${ket}</small></li>`;
  const tombol = { siap: ["masuk", "abBtnMasuk", "handleAbsenMasuk", brT("abKetMasuk", _abJam(f.batasMasuk))], jurnal: ["jurnal", "abBtnJurnal", "openJurnalForm", brT("abKetJurnal", _abJam(f.batasPulang))], pulang: ["pulang", "abBtnPulang", "handleAbsenPulang", brT("abKetPulang", _abJam(f.batasPulang))] }[k];
  const aksi = tombol ? `<button type="button" class="bd-t3 em" onclick="${tombol[2]}('${_abE(j.id)}')">${_abSvg(tombol[0])}${t(tombol[1])}</button><span>${tombol[3]}</span>`
    : `<button type="button" class="bd-t3 em" disabled>${_abSvg("kunci")}${brT("abBuka", k === "tunggu" ? f.bukaPulang : _abJam(f.bukaMasuk))}</button>${k === "tunggu" ? `<span>${t("abKetTunggu")}</span>` : ""}`;
  return `<div class="ab-atas"><div><span class="ab-tanda ${jalan ? "ab-jalan" : ""}"><i></i>${t(jalan ? "abKini" : kini < f.mulai ? "abNanti" : "abTutup")}</span><h1>${_abNama(j)}</h1>
      <div class="ab-sub"><span>${_abE(brKelasNama(j.kelas?.nama_kelas))}</span><span>${_abAngka(_abPukul(j.jam_mulai) + "–" + _abPukul(j.jam_selesai))}</span>${j._tukarInfo ? `<span>${_abE(j._tukarInfo)}</span>` : ""}</div>
      <div class="ab-waktu"><span aria-hidden="true"><i style="width:${waktu[0]}%"></i></span><span>${waktu[1]}</span></div></div>
      <div class="ab-gps" role="status"><span class="ab-radar" id="ab-radar">${_abSvg("pin")}</span><div><b id="ab-gps-a">${t("abGpsCari")}</b><small id="ab-gps-b">${t("abGpsNyala")}</small></div></div></div>
    <div class="ab-kaca"><ol class="ab-lk">
      ${langkah("masuk", t("abMasuk"), s.jam_masuk, k === "siap", s.jam_masuk ? _abJam(s.jam_masuk) : k === "siap" ? t("abSekarang") : _abJam(f.bukaMasuk))}
      ${langkah("jurnal", t("abJurnal"), s.jurnal_id, k === "jurnal", s.jurnal_id ? t("abTerisi") : k === "jurnal" ? t("abSekarang") : t("abBelum"), s.jam_masuk)}
      ${langkah("pulang", t("abPulang"), s.jam_pulang, k === "pulang", k === "pulang" ? t("abSekarang") : k === "tunggu" ? f.bukaPulang : t("abBelum"), s.jurnal_id)}
    </ol><div class="ab-aksi">${aksi}</div></div>`;
}
function _abBaris(x, f) {
  const { j, s, k } = x, aktif = x === f, chip = { selesai: ["bd-ok", "abSelesai"], jurnal: ["bd-jr", "abPerluJurnal"], tunggu: ["bd-jr", "abPerluPulang"], pulang: ["bd-jr", "abPerluPulang"], siap: ["bd-jr", "abSiap"], nanti: ["", "abLaterChip"], lewat: ["bd-no", "abTidak"], habis: ["bd-no", "abLewat"], cuti: ["bd-jr", s.status_kehadiran === "sakit" ? "abSakit" : s.status_kehadiran === "izin" ? "abIzin" : "statusAlpha"] }[k];
  const ket = [s.jam_masuk && brT("abJamMasuk", _abJam(s.jam_masuk)), s.jam_pulang && brT("abJamPulang", _abJam(s.jam_pulang)), k === "nanti" && brT("abBuka", _abJam(x.bukaMasuk)), ["lewat", "habis"].includes(k) && t("abAdmin")].filter(Boolean).join(" · ");
  const aksi = k === "selesai" ? ["openJurnalForm", "abUbah"] : aktif ? null : { jurnal: ["openJurnalForm", "abBtnJurnal"], pulang: ["handleAbsenPulang", "abBtnPulang"], siap: ["handleAbsenMasuk", "abBtnMasuk"] }[k];
  const titik = [["masuk", s.jam_masuk, "abMasuk"], ["jurnal", s.jurnal_id, "abJurnal"], ["pulang", s.jam_pulang, "abPulang"]].map(([i, ok, n]) => `<span class="${ok ? "ab-sudah" : ""}" role="img" title="${t(n)}: ${t(ok ? "abSelesai" : "abBelum")}" aria-label="${t(n)}: ${t(ok ? "abSelesai" : "abBelum")}">${_abSvg(ok ? "cek" : i)}</span>`).join("");
  return `<div class="ab-brs ${aktif ? "ab-aktif" : ""}"><time>${_abPukul(j.jam_mulai)}<small>${_abPukul(j.jam_selesai)}</small></time><div class="ab-isi"><b>${_abNama(j)} · ${_abE(brKelasNama(j.kelas?.nama_kelas))}</b>${ket ? `<small>${ket}</small>` : ""}</div>
    ${k === "cuti" ? "" : `<div class="ab-3">${titik}</div>`}<span class="bd-cp ${chip[0]}">${t(chip[1])}</span>
    ${s.jam_masuk && !s.jam_pulang && k !== "cuti" ? `<button type="button" class="ab-batal" onclick="batalkanAbsenMasuk('${_abE(s.id)}')">${t("abBatal")}</button>` : ""}${aksi ? `<button type="button" class="bd-ak" onclick="${aksi[0]}('${_abE(j.id)}')">${t(aksi[1])}</button>` : ""}</div>`;
}
function _abHalangan() {
  const aju = pengajuanAktifHariIni(), bisa = bisaAjukanIzinSakitHariIni(), n = (STATE.jurnalTertunda || []).length;
  const brs = (img, a, b, klik, teks, mati) => `<div class="bd-tg"><span class="bd-ik3">${_abImg(img)}</span><div><b>${a}</b><small>${b}</small></div><button type="button" class="bd-ak ab-halang" onclick="${klik}" ${mati ? "disabled" : ""} aria-label="${teks}: ${a}">${teks}</button></div>`;
  return `<div class="bd-hd"><h2>${t("abHalang")}</h2></div>${n ? brs("jurnal", brT("abTertunda", n), t("abTertundaKet"), "tampilkanJurnalTertunda()", t("abIsi")) : ""}
    ${aju ? brs("amplop", t("abAjuan"), t(aju.status_kehadiran === "sakit" ? "abSakit" : "abIzin"), "batalkanPengajuanHariIni()", t("abTarik")) : brs("amplop", t("abIzin"), t("abIzinKet"), "openIzinSakit('izin')", t("abAjukan"), !bisa) + brs("nota", t("abSakit"), t("abSakitKet"), "openIzinSakit('sakit')", t("abAjukan"), !bisa)}
    ${brs("tukar", t("abTukar"), t("abTukarKet"), "openAjukanTukarJadwal()", t("abAjukan"))}<div id="tukar-jadwal-riwayat-saya"></div>${!aju && !bisa ? `<p class="bd-nt3">${t("abMulaiMengajar")}</p>` : ""}`;
}
let _abJam30 = 0;
(function pasangAbsen() {
  const asli = window.renderAbsensiGuru;
  const baru = function () {
    const wrap = qs("absensi-guru-list");
    if (!STATE.guruId || (!STATE.jadwalHariIni.length && _liburKbmHariIni())) return asli.apply(this, arguments);
    startGPSMonitor();
    const L = STATE.jadwalHariIni.slice().sort((a, b) => String(a.jam_mulai).localeCompare(String(b.jam_mulai))).map(_abKelas), f = _abFokus(L);
    const kini = L.map((x) => x.k).join(), foto = wrap.dataset.k !== undefined && wrap.dataset.k !== kini ? _gkFoto(wrap.querySelectorAll(".bd-kt3,.ab-hero")) : null; wrap.dataset.k = kini; // status berubah: tampilan lama melebur ke yang baru
    wrap.innerHTML = `<div class="bd"><section class="ab-hero" id="ab-hero">${_abHero(L)}</section>
      ${L.length ? `<section class="bd-kt3 bd-k7"><div class="bd-hd"><h2>${t("abHariIni")}</h2><span class="bd-cp">${brT("abDari", L.filter((x) => x.k === "selesai").length, L.length)}</span></div>${htmlKelasGabungan()}${L.map((x) => _abBaris(x, f)).join("")}</section>` : ""}
      <section class="bd-kt3 ${L.length ? "bd-k5" : "bd-k12"} ab-tg3">${_abHalangan()}</section></div>`;
    _gkLuncur(foto, wrap.querySelectorAll(".bd-kt3,.ab-hero"), 0);
    renderRiwayatTukarSayaWidget(); _updateGPSWidget();
    clearInterval(_abJam30); _abJam30 = setInterval(() => { if (STATE.currentPage !== "absensi-guru") return clearInterval(_abJam30); const h = qs("ab-hero"); if (h && !document.hidden) { h.innerHTML = _abHero(STATE.jadwalHariIni.map(_abKelas)); _updateGPSWidget(); } }, 30000);
  };
  window.renderAbsensiGuru = baru;
  const gps = window._updateGPSWidget;
  window._updateGPSWidget = function () {
    const r = qs("ab-radar"); if (!r) return gps.apply(this, arguments);
    const { acc, jarak } = _GPS, rad = STATE.pengaturan?.radius_meter || 150, luar = jarak != null && jarak > rad;
    r.className = "ab-radar " + (acc == null ? "" : luar || acc > 120 ? "ab-no" : acc > 50 ? "ab-jr" : "ab-ok");
    qs("ab-gps-a").innerHTML = acc == null ? t("abGpsCari") : t(acc <= 50 ? "abGpsOk" : acc <= 120 ? "abGpsJr" : "abGpsNo") + " " + _abAngka("±" + Math.round(acc) + " m");
    qs("ab-gps-b").textContent = acc == null || jarak == null ? t("abGpsNyala") : brT(luar ? "abLuar" : "abDalam", Math.round(jarak));
  };
})();

// ── JURNAL ──
let AB_JR = { tgl: "", cari: "", n: 40 };
const _abTgl = (iso, o) => new Intl.DateTimeFormat(brLokal(), { timeZone: "Asia/Makassar", ...o }).format(new Date(iso + "T12:00:00+08:00"));
function _abRangkaJurnal() {
  const hal = qs("page-jurnal-guru"), ada = qs("ab-jurnal"); if (ada && ada.dataset.bhs === brLokal()) return;
  const lama = { g: qs("jg-guru")?.innerHTML || "", gv: qs("jg-guru")?.value, gd: qs("jg-guru")?.disabled, m: qs("jg-mapel")?.innerHTML || "", mv: qs("jg-mapel")?.value, b: qs("jg-bulan")?.value };
  hal.innerHTML = `<div class="bd" id="ab-jurnal" data-bhs="${brLokal()}"><div id="ab-angka" style="display:contents"></div>
    <section class="bd-kt3 bd-k12"><div class="ab-saring">
      <label>${t("abBulan")}<span class="ab-bln"><button type="button" class="bd-ak" onclick="abBulan(-1)" aria-label="${t("abSblm")}">${_abSvg("kiri")}</button><input type="month" id="jg-bulan" class="input" onchange="renderJurnalGuru()"><button type="button" class="bd-ak" onclick="abBulan(1)" aria-label="${t("abSdh")}">${_abSvg("kanan")}</button></span></label>
      <label>${t("abGuru")}<select id="jg-guru" class="input" onchange="onGantiGuruJurnal()">${lama.g}</select></label><label>${t("abMapel")}<select id="jg-mapel" class="input" onchange="renderJurnalGuru()">${lama.m}</select></label>
      <label>${t("abCari")}<input type="search" id="ab-cari" class="input" placeholder="${t("abCariKet")}" oninput="abCari(this.value)" value="${_abE(AB_JR.cari)}"></label>
      <button type="button" class="btn btn-accent" onclick="bukaEksporJurnal()">${t("abEkspor")}</button></div></section>
    <section class="bd-kt3 bd-k4"><div class="bd-hd"><h2>${t("abKalender")}</h2></div><div id="ab-kal"></div><p class="bd-nt3">${t("abKalKet")}</p></section>
    <section class="bd-kt3 ab-k8"><div class="bd-hd"><h2>${t("abCatatan")}</h2><button type="button" class="bd-tx" id="ab-semua" onclick="abTanggal('')" hidden>${t("abSemuaTgl")}</button></div><div id="jurnal-guru-table"></div></section></div>`;
  if (lama.gv != null) qs("jg-guru").value = lama.gv; qs("jg-guru").disabled = !!lama.gd; if (lama.mv != null) qs("jg-mapel").value = lama.mv; if (lama.b) qs("jg-bulan").value = lama.b;
  const semua = qs("jg-mapel").querySelector('option[value=""]'); if (semua) semua.textContent = t("abSemuaMapel");
}
function abBulan(n) { const [y, m] = (qs("jg-bulan").value || bulanIniISO()).split("-").map(Number), d = new Date(Date.UTC(y, m - 1 + n, 1)); qs("jg-bulan").value = d.toISOString().slice(0, 7); AB_JR.arah = n; renderJurnalGuru(); }
function abCari(v) { AB_JR.cari = v; AB_JR.n = 40; _abDaftar(); }
function abTanggal(tgl) { const lama = AB_JR.tgl; AB_JR.tgl = AB_JR.tgl === tgl ? "" : tgl; AB_JR.n = 40; gkGeser(() => [qs("jurnal-guru-table")], () => { _abKalender(); _abDaftar(); }, AB_JR.tgl && AB_JR.tgl > lama ? 1 : -1); }
const _abAbsen = (j) => (Number(j.jumlah_izin) || 0) + (Number(j.jumlah_sakit) || 0) + (Number(j.jumlah_alpha) || 0);
const _abKosong = (img, a, b, tombol = "") => `<div class="ab-kosong">${_abImg(img)}<b>${a}</b><p>${b}</p>${tombol}</div>`;
function _abAngkaJurnal(semua) {
  const C = JURNAL_GURU_CACHE, u = (f) => new Set(C.map(f)).size, tot = C.reduce((a, j) => a + (Number(j.jumlah_siswa) || 0), 0), abs = C.reduce((a, j) => a + _abAbsen(j), 0), p = tot ? Math.round(((tot - abs) / tot) * 100) : 0, tunda = (STATE.jurnalTertunda || []).length;
  const an = (img, l, a, k, bar) => `<div class="bd-kt3 bd-an bd-k3"><span class="bd-ik3">${_abImg(img)}</span><span><span class="bd-l">${l}</span><span class="bd-a">${a}</span>${bar != null ? `<span class="bd-tr"><i style="width:${bar}%"></i></span>` : ""}<span class="bd-k">${k}</span></span></div>`;
  qs("ab-angka").innerHTML = an("jurnal", t("abJn"), C.length, brT("abJnKet", u((j) => j.tanggal))) + an("topi", t("abRata"), tot ? _abAngka(p + "%") : "–", brT("abRataKet", abs), p) + an("papan", t("abKelasN"), u((j) => j.kelas_id), brT("abMapelN", u((j) => j.mapel_id)))
    + (semua ? an("kartu", t("abGuruN"), u((j) => j.guru_id), t("abGuruKet")) : an("lonceng", t("abTundaN"), tunda, t(tunda ? "abTundaAda" : "abTundaKosong")));
}
function _abKalender() {
  const b = qs("jg-bulan").value || bulanIniISO(), [y, m] = b.split("-").map(Number), n = new Date(y, m, 0).getDate(), geser = (new Date(y, m - 1, 1).getDay() + 6) % 7, H = {}, ini = tanggalISO();
  JURNAL_GURU_CACHE.forEach((j) => (H[j.tanggal] = (H[j.tanggal] || 0) + 1)); const maks = Math.max(1, ...Object.values(H));
  qs("ab-kal").innerHTML = `<div class="ab-kal">${[2, 3, 4, 5, 6, 7, 8].map((d) => `<span>${_abTgl(`2026-11-0${d}`, { weekday: "short" })}</span>`).join("")}${"<i></i>".repeat(geser)}${Array.from({ length: n }, (_, i) => { const d = `${b}-${String(i + 1).padStart(2, "0")}`, c = H[d];
    return `<button type="button" class="${c ? "ab-ada" : ""} ${d === ini ? "ab-ini" : ""}" ${c ? `style="--n:${Math.ceil((c / maks) * 4)}" onclick="abTanggal('${d}')" aria-pressed="${AB_JR.tgl === d}" aria-label="${_abTgl(d, { day: "numeric", month: "long" })}: ${c}"` : "disabled"}>${i + 1}${c ? `<small>${c}</small>` : ""}</button>`; }).join("")}</div>`;
  qs("ab-semua").hidden = !AB_JR.tgl;
}
function _abDaftar() { // bagian "Jurnal Mengawas Ujian" (jurnal-mengawas.js) tetap di bawah daftar saat dicari atau disaring
  const awas = qs("jurnal-guru-table").querySelector(".jm-bagian"); _abIsiDaftar(); if (awas) qs("jurnal-guru-table").append(awas);
}
function _abIsiDaftar() {
  const el = qs("jurnal-guru-table"), semua = isAdmin() && !qs("jg-guru").value, kata = AB_JR.cari.trim().toLowerCase();
  if (!JURNAL_GURU_CACHE.length) { el.innerHTML = _abKosong("jurnal", t("abKosong"), t("abKosongKet"), `<button type="button" class="btn btn-accent" onclick="showPage('absensi-guru','page-absensi-guru','menuAbsensiGuru')">${t("abKeAbsen")}</button>`); return; }
  const L = JURNAL_GURU_CACHE.filter((j) => (!AB_JR.tgl || j.tanggal === AB_JR.tgl) && (!kata || [j.materi_pokok, j.mapel?.nama_mapel, j.kelas?.nama_kelas, j.guru?.nama].join(" ").toLowerCase().includes(kata))).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || String(a.jadwal_pelajaran?.jam_mulai).localeCompare(String(b.jadwal_pelajaran?.jam_mulai)));
  if (!L.length) { el.innerHTML = _abKosong("nota", t("abTakAda"), t("abTakAdaKet")); return; }
  let hari = "";
  el.innerHTML = L.slice(0, AB_JR.n).map((j) => { const kep = j.tanggal === hari ? "" : `<div class="ab-hari">${_abTgl(j.tanggal, { weekday: "long", day: "numeric", month: "long" })}</div>`; hari = j.tanggal;
    const tot = Number(j.jumlah_siswa) || 0, hdr = Math.max(0, tot - _abAbsen(j)), absen = [["abNIzin", j.jumlah_izin], ["abNSakit", j.jumlah_sakit], ["abNAlpha", j.jumlah_alpha]].filter((x) => Number(x[1])).map((x) => brT(x[0], x[1])).join(" · ");
    return `${kep}<button type="button" class="ab-jr" onclick="bukaEditJurnalDariRiwayat('${_abE(j.id)}')" title="${t("abUbah")}"><time>${_abPukul(j.jadwal_pelajaran?.jam_mulai)}<small>${_abPukul(j.jadwal_pelajaran?.jam_selesai)}</small></time>
      <span class="ab-isi"><em>${_abNama(j)} · ${_abE(brKelasNama(j.kelas?.nama_kelas))}${semua ? ` · <bdi>${_abE(j.guru?.nama || "-")}</bdi>` : ""}</em><b dir="auto">${_abE(j.materi_pokok)}</b>${j.deskripsi_otomatis ? `<small dir="auto">${_abE(j.deskripsi_otomatis)}</small>` : ""}</span>
      <span class="ab-hd"><b>${_abAngka(hdr + "/" + tot)}</b> ${t("abHadir")}<span class="bd-tr"><i style="width:${tot ? (hdr / tot) * 100 : 0}%"></i></span>${absen}</span></button>`; }).join("")
    + (L.length > AB_JR.n ? `<button type="button" class="btn btn-outline" style="width:100%;margin-top:14px" onclick="AB_JR.n+=40;_abDaftar()">${brT("abLagi", L.length - AB_JR.n)}</button>` : "");
}
(function pasangJurnal() {
  const init = window.renderJurnalGuruInit;
  window.renderJurnalGuruInit = async function () { _abRangkaJurnal(); return init.apply(this, arguments); };
  window.renderJurnalGuru = async function () {
    _abRangkaJurnal(); AB_JR.tgl = ""; AB_JR.n = 40;
    const guruId = isAdmin() ? qs("jg-guru").value || null : STATE.guruId || null, bulan = qs("jg-bulan").value || bulanIniISO(), mp = qs("jg-mapel").value, minta = guruId + "|" + bulan + "|" + mp; AB_JR.minta = minta;
    const semua = qs("jg-mapel").querySelector('option[value=""]'); if (semua) semua.textContent = t("abSemuaMapel");
    const tb = qs("jurnal-guru-table"), ada = !!tb.querySelector(".ab-jr,.ab-kosong"); // isi lama tetap tampil sampai yang baru datang, tidak berkedip ke kerangka
    if (ada) tb.setAttribute("aria-busy", "true"); else tb.innerHTML = '<div class="bd-rangka"></div>'.repeat(6);
    try { const R = await apiGetJurnalBulanan(guruId, bulan); if (AB_JR.minta !== minta) return; JURNAL_GURU_CACHE = mp ? R.filter((j) => j.mapel_id === mp) : R; _abAngkaJurnal(!guruId); const arah = AB_JR.arah || 0, isi = () => { _abKalender(); _abDaftar(); }; AB_JR.arah = 0; tb.removeAttribute("aria-busy"); if (ada) gkGeser(() => [qs("ab-kal")], () => gkGeser(() => [tb], isi, arah), arah); else isi(); }
    catch (e) { console.error(e); tb.removeAttribute("aria-busy"); if (AB_JR.minta === minta) qs("jurnal-guru-table").innerHTML = _abKosong("nota", t("abGagal"), t("abGagalKet"), `<button type="button" class="btn btn-accent" onclick="renderJurnalGuru()">${t("abUlang")}</button>`); }
  };
  // Isian jurnal: ringkasan hadir/izin/sakit/alpha ikut berubah saat status siswa diketuk
  const buka = window.bukaFormJurnalUnified;
  window.bukaFormJurnalUnified = async function () {
    const r = await buka.apply(this, arguments), tb = qs("tabel-absensi-murid"); if (!tb || !tb.querySelector("input")) return r;
    const d = document.createElement("div"); d.className = "ab-rekap"; d.setAttribute("role", "status"); tb.parentElement.before(d);
    const hitung = () => { const n = (v) => tb.querySelectorAll(`input[value=${v}]:checked`).length; d.innerHTML = [["hadir", "abNHadir", "bd-ok"], ["izin", "abNIzin", ""], ["sakit", "abNSakit", "bd-jr"], ["alpha", "abNAlpha", "bd-no"]].map(([v, k, c]) => `<span class="bd-cp ${n(v) ? c : ""}">${brT(k, n(v))}</span>`).join(""); };
    tb.addEventListener("change", hitung); tb.closest(".field").querySelector("button")?.addEventListener("click", () => setTimeout(hitung)); hitung(); return r;
  };
})();
