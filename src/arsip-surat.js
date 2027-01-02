// ============================================================
//  ARSIP SURAT — buku agenda surat masuk & surat keluar + NOMOR SURAT BAKU
//  • Nomor surat keluar baku (sama dengan arsip sejak awal): [urut 3 digit]/PKBM-AU/[bulan romawi]/[tahun], contoh 001/PKBM-AU/XII/2026.
//    Nomor urut berjalan per tahun untuk SEMUA surat keluar (surat bank, surat pindahan, dan surat lain yang dicatat),
//    jadi tidak pernah kembar. Tanpa kode klasifikasi (keputusan Kepala PKBM, 31 Des 2026).
//  • Data: kv "surat:agenda" (ruang Pengelola) → { keluar:{id}, masuk:{id}, berkasBank:{id}, penanda:{…} }.
//    Surat bank tetap di kv "surat:bank" → arsip, ikut tampil di sini (satu daftar surat keluar).
//  • Berkas pindaian ke Arsip Drive: "14 Arsip Surat" › Surat Keluar / Surat Masuk › tahun.
// ============================================================
Object.assign(I18N.id, {
  asrJudul: "Arsip Surat", asrKeluar: "Surat Keluar", asrMasuk: "Surat Masuk", asrCari: "Cari nomor, perihal, nama, pengirim, bulan…",
  asrKelola: "Kelola", asrBuat: "Buat Surat", asrCatatMasuk: "Catat Surat Masuk", asrMemuat: "Memuat arsip surat…", asrGagal: "Arsip surat gagal dimuat",
  asrHanya: "Surat-menyurat hanya untuk Kepala PKBM, Sekretaris PKBM, dan Admin Dapodik yang terdaftar di ruang Kantor PKBM", asrNoBerikut: "Nomor berikutnya", asrNSurat: "surat",
  asrNKeluar: "Surat keluar", asrNMasuk: "Surat masuk", asrNBelum: "Belum dipindai", asrNBelumK: "Unggah pindaian yang sudah ditandatangani",
  asrNTahun: "Tahun {0}", asrNSemua: "Semua sudah dipindai", asrHasil: "{0} surat ditemukan", asrTakAda: "Tidak ada surat yang cocok dengan \"{0}\".",
  asrHapusCari: "Hapus pencarian", asrKosongKeluar: "Belum ada surat keluar. Surat yang dibuat dari aplikasi tercatat di sini otomatis, lengkap dengan nomornya.",
  asrKosongMasuk: "Belum ada surat masuk. Catat setiap surat yang diterima beserta pindaiannya supaya mudah dicari.",
  asrKepada: "Kepada", asrDari: "Dari", asrOleh: "Dicatat oleh", asrAgenda: "No. agenda", asrTglTerima: "Tanggal diterima", asrTglSurat: "Tanggal surat",
  asrNomor: "Nomor surat", asrPerihal: "Perihal", asrTujuan: "Tujuan surat", asrPengirim: "Pengirim / asal surat", asrRingkas: "Ringkasan isi",
  asrSifat: "Sifat", asrSifatBiasa: "Biasa", asrSifatPenting: "Penting", asrSifatSegera: "Segera", asrSifatRahasia: "Rahasia",
  asrDispo: "Disposisi kepada", asrDispoCatatan: "Catatan disposisi", asrBerkas: "Berkas pindaian (PDF atau foto)", asrBerkasAda: "Pindaian",
  asrBerkasBelum: "Belum dipindai", asrLihat: "Lihat Berkas", asrUnggah: "Unggah Pindaian", asrGantiBerkas: "Ganti Pindaian", asrCetakUlang: "Cetak Ulang",
  asrTandaBatal: "Batal", asrTandaiBatal: "Tandai batal (percobaan / duplikat)", asrBatalkanTanda: "Pulihkan, surat ini asli", asrBatalK: "Nomornya tetap tercatat dan tidak dipakai lagi, tapi surat ini tidak dihitung sebagai surat keluar.", asrDitandaiBatal: "Surat {0} ditandai batal", asrDipulihkan: "Surat {0} dipulihkan",
  asrUbah: "Ubah", asrHapus: "Hapus", asrBukaBank: "Buka di Surat Menyurat", asrSimpan: "Simpan", asrBatal: "Batal", asrLainnya: "Aksi lain",
  asrTersimpan: "Surat tersimpan di arsip", asrTerhapus: "Surat dihapus dari arsip", asrMengunggah: "Mengunggah berkas…", asrTerunggah: "Pindaian tersimpan",
  asrWajib: "Isi dulu: {0}", asrNomorGanti: "Nomor {0} sudah dipakai surat lain, diganti menjadi {1}",
  asrNomorOto: "Nomor dibuat otomatis dan tidak akan kembar.", asrNomorTetap: "Nomor tetap karena surat ini sudah tercatat.",
  asrPilihJenis: "Surat apa yang dibuat?", asrJPindahK: "Surat Pindah Sekolah", asrJPindahKK: "Untuk siswa yang keluar, dibuat sebelum mutasi di Dapodik; data dari Data Siswa", asrJPindahan: "Penerimaan Siswa Pindahan", asrJPindahanK: "Surat keterangan bersedia menerima siswa pindahan, berkop dan bernomor",
  asrJBank: "Surat ke Bank / IndiHome", asrJBankK: "Pembukaan rekening, perubahan spesimen, balik nama IndiHome",
  asrJenisS: "Jenis surat", asrJenisPh: "Misal: SP I, Surat Tugas", asrJenisK: "Ketik jenis baru bila belum ada, nanti tersimpan untuk surat berikutnya", asrSNama: "Nama siswa (bila surat untuk siswa)", asrTtd: "Ditandatangani oleh", asrTtdK: "Nama yang memegang dua jabatan hanya ditulis dengan jabatan tertingginya", asrTtdKepala: "Kepala PKBM", asrTtdAam: "Mudir 'Aam", asrTtdTanfidz: "Mudir Tanfidz", asrSpRiwayat: "Sudah menerima: {0}", asrSpBelum: "Belum pernah menerima SP", asrSpSaran: "Disarankan: {0}", asrSpPakai: "Pakai", asrSpHabis: "Sudah sampai SP III: {0}", asrHanyaJ: "Arsip surat jenjang hanya untuk Mudir Tanfidz, Tata Usaha, Kepala PKBM, dan Admin",
  asrJManual: "Catat surat keluar lain", asrJManualK: "Surat yang diketik di Word: ambil nomor baku lalu unggah pindaiannya",
  asrKelolaJudul: "Kelola Arsip Surat", asrFormatK: "Nomor urut · PKBM-AU · bulan (angka Romawi) · tahun. Urutan berlanjut untuk semua surat keluar dan mulai dari 001 lagi setiap tahun.",
  asrFormat: "Format nomor baku", asrUnduh: "Unduh Buku Agenda (Excel)", asrUnduhK: "Surat keluar dan surat masuk dalam dua lembar",
  asrFolder: "Folder pindaian di Drive", asrSumberBank: "Surat bank", asrSumberPindahan: "Siswa pindahan", asrSumberManual: "Surat lain",
  asrHapusYa: "Surat {0} dari arsip", asrBankHapus: "Surat bank dihapus dari halaman Surat Menyurat.", asrSiswa: "Siswa",
  asrJenis_pindahan: "Penerimaan siswa pindahan", asrJenis_pindahKeluar: "Siswa pindah keluar", asrJenis_buka: "Pembukaan rekening bank", asrJenis_spes: "Perubahan spesimen bank", asrJenis_wifi: "Balik nama IndiHome", asrJenis_manual: "Surat keluar lain",
});
Object.assign(I18N.en, {
  asrJudul: "Letter Archive", asrKeluar: "Outgoing", asrMasuk: "Incoming", asrCari: "Search number, subject, name, sender, month…",
  asrKelola: "Manage", asrBuat: "New Letter", asrCatatMasuk: "Record Incoming Letter", asrMemuat: "Loading letter archive…", asrGagal: "The letter archive failed to load",
  asrHanya: "Letters are only for the PKBM Head, PKBM Secretary, and Dapodik admin registered in the PKBM Office room", asrNoBerikut: "Next number", asrNSurat: "letters",
  asrNKeluar: "Outgoing letters", asrNMasuk: "Incoming letters", asrNBelum: "Not scanned", asrNBelumK: "Upload the signed scan",
  asrNTahun: "Year {0}", asrNSemua: "All scanned", asrHasil: "{0} letters found", asrTakAda: "No letters match \"{0}\".",
  asrHapusCari: "Clear search", asrKosongKeluar: "No outgoing letters yet. Letters made in the app are recorded here automatically, with their numbers.",
  asrKosongMasuk: "No incoming letters yet. Record every letter received with its scan so it is easy to find.",
  asrKepada: "To", asrDari: "From", asrOleh: "Recorded by", asrAgenda: "Agenda no.", asrTglTerima: "Date received", asrTglSurat: "Letter date",
  asrNomor: "Letter number", asrPerihal: "Subject", asrTujuan: "Addressed to", asrPengirim: "Sender / origin", asrRingkas: "Summary",
  asrSifat: "Type", asrSifatBiasa: "Normal", asrSifatPenting: "Important", asrSifatSegera: "Urgent", asrSifatRahasia: "Confidential",
  asrDispo: "Forward to", asrDispoCatatan: "Forwarding note", asrBerkas: "Scanned file (PDF or photo)", asrBerkasAda: "Scanned",
  asrBerkasBelum: "Not scanned", asrLihat: "View File", asrUnggah: "Upload Scan", asrGantiBerkas: "Replace Scan", asrCetakUlang: "Reprint",
  asrTandaBatal: "Void", asrTandaiBatal: "Mark as void (test / duplicate)", asrBatalkanTanda: "Restore, this letter is genuine", asrBatalK: "The number stays recorded and is never reused, but the letter is not counted as outgoing mail.", asrDitandaiBatal: "Letter {0} marked as void", asrDipulihkan: "Letter {0} restored",
  asrUbah: "Edit", asrHapus: "Delete", asrBukaBank: "Open in Correspondence", asrSimpan: "Save", asrBatal: "Cancel", asrLainnya: "More actions",
  asrTersimpan: "Letter saved to the archive", asrTerhapus: "Letter removed from the archive", asrMengunggah: "Uploading file…", asrTerunggah: "Scan saved",
  asrWajib: "Please fill in: {0}", asrNomorGanti: "Number {0} is already used, changed to {1}",
  asrNomorOto: "The number is generated automatically and never repeats.", asrNomorTetap: "The number stays because this letter is already recorded.",
  asrPilihJenis: "Which letter?", asrJPindahK: "School Transfer Letter", asrJPindahKK: "For a student leaving, made before the Dapodik transfer; details from Student Data", asrJPindahan: "Transfer Student Acceptance", asrJPindahanK: "Statement of willingness to accept a transfer student, with letterhead and number",
  asrJBank: "Letter to Bank / IndiHome", asrJBankK: "Account opening, signature specimen change, IndiHome ownership",
  asrJenisS: "Letter type", asrJenisPh: "E.g. SP I, Assignment Letter", asrJenisK: "Type a new type if missing; it is saved for the next letter", asrSNama: "Student name (if the letter is for a student)", asrTtd: "Signed by", asrTtdK: "A person holding two positions is listed only with the highest one", asrTtdKepala: "PKBM Head", asrTtdAam: "General Director (Mudir 'Aam)", asrTtdTanfidz: "Executive Director (Mudir Tanfidz)", asrSpRiwayat: "Already received: {0}", asrSpBelum: "No warning letter yet", asrSpSaran: "Suggested: {0}", asrSpPakai: "Use", asrSpHabis: "Already at SP III: {0}", asrHanyaJ: "The level letter archive is only for the Mudir Tanfidz, administration staff, PKBM Head, and Admin",
  asrJManual: "Record another outgoing letter", asrJManualK: "For letters typed in Word: take a standard number, then upload the scan",
  asrKelolaJudul: "Manage Letter Archive", asrFormatK: "Sequence number · PKBM-AU · month (Roman numeral) · year. The sequence continues across all outgoing letters and restarts at 001 each year.",
  asrFormat: "Standard number format", asrUnduh: "Download Agenda Book (Excel)", asrUnduhK: "Outgoing and incoming letters in two sheets",
  asrFolder: "Scan folder in Drive", asrSumberBank: "Bank letter", asrSumberPindahan: "Transfer student", asrSumberManual: "Other letter",
  asrHapusYa: "Letter {0} from the archive", asrBankHapus: "Bank letters are removed on the Correspondence page.", asrSiswa: "Student",
  asrJenis_pindahan: "Transfer student acceptance", asrJenis_pindahKeluar: "Student transferring out", asrJenis_buka: "Bank account opening", asrJenis_spes: "Bank specimen change", asrJenis_wifi: "IndiHome ownership", asrJenis_manual: "Other outgoing letter",
});
Object.assign(I18N.ar, {
  asrJudul: "أرشيف الرسائل", asrKeluar: "الصادرة", asrMasuk: "الواردة", asrCari: "ابحث بالرقم أو الموضوع أو الاسم أو المرسل أو الشهر…",
  asrKelola: "إدارة", asrBuat: "رسالة جديدة", asrCatatMasuk: "تسجيل رسالة واردة", asrMemuat: "جارٍ تحميل أرشيف الرسائل…", asrGagal: "تعذّر تحميل أرشيف الرسائل",
  asrHanya: "المراسلات متاحة لرئيس المركز وسكرتيره ومسؤول داپوديك المسجَّلين في مكتب المركز فقط", asrNoBerikut: "الرقم التالي", asrNSurat: "رسالة",
  asrNKeluar: "الرسائل الصادرة", asrNMasuk: "الرسائل الواردة", asrNBelum: "غير ممسوحة", asrNBelumK: "ارفع النسخة الموقّعة الممسوحة",
  asrNTahun: "سنة {0}", asrNSemua: "كلها ممسوحة", asrHasil: "عُثر على {0} رسالة", asrTakAda: "لا توجد رسائل تطابق \"{0}\".",
  asrHapusCari: "مسح البحث", asrKosongKeluar: "لا توجد رسائل صادرة بعد. الرسائل المنشأة في التطبيق تُسجَّل هنا تلقائيًا مع أرقامها.",
  asrKosongMasuk: "لا توجد رسائل واردة بعد. سجّل كل رسالة تصل مع نسختها الممسوحة ليسهل العثور عليها.",
  asrKepada: "إلى", asrDari: "من", asrOleh: "سجّلها", asrAgenda: "رقم القيد", asrTglTerima: "تاريخ الاستلام", asrTglSurat: "تاريخ الرسالة",
  asrNomor: "رقم الرسالة", asrPerihal: "الموضوع", asrTujuan: "الجهة المرسَل إليها", asrPengirim: "المرسل / الجهة", asrRingkas: "ملخص المضمون",
  asrSifat: "النوع", asrSifatBiasa: "عادية", asrSifatPenting: "مهمة", asrSifatSegera: "عاجلة", asrSifatRahasia: "سرية",
  asrDispo: "إحالة إلى", asrDispoCatatan: "ملاحظة الإحالة", asrBerkas: "الملف الممسوح (PDF أو صورة)", asrBerkasAda: "ممسوحة",
  asrBerkasBelum: "غير ممسوحة", asrLihat: "عرض الملف", asrUnggah: "رفع النسخة الممسوحة", asrGantiBerkas: "استبدال النسخة", asrCetakUlang: "إعادة الطباعة",
  asrTandaBatal: "ملغاة", asrTandaiBatal: "وضع علامة إلغاء (تجربة / مكررة)", asrBatalkanTanda: "استعادة، هذه رسالة أصلية", asrBatalK: "يبقى الرقم مسجّلًا ولا يُستعمل مرة أخرى، لكن الرسالة لا تُحسب ضمن الرسائل الصادرة.", asrDitandaiBatal: "وُضعت علامة الإلغاء على الرسالة {0}", asrDipulihkan: "استُعيدت الرسالة {0}",
  asrUbah: "تعديل", asrHapus: "حذف", asrBukaBank: "فتح في صفحة المراسلات", asrSimpan: "حفظ", asrBatal: "إلغاء", asrLainnya: "إجراءات أخرى",
  asrTersimpan: "حُفظت الرسالة في الأرشيف", asrTerhapus: "حُذفت الرسالة من الأرشيف", asrMengunggah: "جارٍ رفع الملف…", asrTerunggah: "حُفظت النسخة الممسوحة",
  asrWajib: "يرجى تعبئة: {0}", asrNomorGanti: "الرقم {0} مستخدم، فغُيِّر إلى {1}",
  asrNomorOto: "يُنشأ الرقم تلقائيًا ولا يتكرر.", asrNomorTetap: "يبقى الرقم ثابتًا لأن الرسالة مسجّلة.",
  asrPilihJenis: "أي رسالة تريد؟", asrJPindahK: "رسالة الانتقال من المدرسة", asrJPindahKK: "للطالب المغادر، تُعدّ قبل تسجيل الانتقال في داپوديك؛ البيانات من بيانات الطلاب", asrJPindahan: "قبول طالب منقول", asrJPindahanK: "إفادة بالاستعداد لقبول طالب منقول، بترويسة ورقم",
  asrJBank: "رسالة إلى البنك / IndiHome", asrJBankK: "فتح حساب، تغيير نموذج التوقيع، نقل ملكية IndiHome",
  asrJenisS: "نوع الرسالة", asrJenisPh: "مثال: إنذار 1، رسالة تكليف", asrJenisK: "اكتب نوعًا جديدًا إن لم يوجد، ويُحفظ للرسائل القادمة", asrSNama: "اسم الطالب (إن كانت الرسالة لطالب)", asrTtd: "الموقِّع", asrTtdK: "من يشغل منصبين يُذكر بأعلاهما فقط", asrTtdKepala: "رئيس المركز", asrTtdAam: "المدير العام", asrTtdTanfidz: "المدير التنفيذي", asrSpRiwayat: "استلم سابقًا: {0}", asrSpBelum: "لم يستلم إنذارًا بعد", asrSpSaran: "المقترح: {0}", asrSpPakai: "استخدم", asrSpHabis: "وصل إلى الإنذار الثالث: {0}", asrHanyaJ: "أرشيف رسائل المرحلة متاح للمدير التنفيذي والإدارة ورئيس المركز والمشرف فقط",
  asrJManual: "تسجيل رسالة صادرة أخرى", asrJManualK: "لرسالة مكتوبة في Word: خذ رقمًا قياسيًا ثم ارفع نسختها الممسوحة",
  asrKelolaJudul: "إدارة أرشيف الرسائل", asrFormatK: "الرقم التسلسلي · PKBM-AU · الشهر (بالأرقام الرومانية) · السنة. يستمر التسلسل لكل الرسائل الصادرة ويبدأ من 001 كل سنة.",
  asrFormat: "صيغة الرقم القياسية", asrUnduh: "تنزيل دفتر القيد (Excel)", asrUnduhK: "الصادرة والواردة في ورقتين",
  asrFolder: "مجلد النسخ في Drive", asrSumberBank: "رسالة بنك", asrSumberPindahan: "طالب منقول", asrSumberManual: "رسالة أخرى",
  asrHapusYa: "الرسالة {0} من الأرشيف", asrBankHapus: "تُحذف رسائل البنك من صفحة المراسلات.", asrSiswa: "الطالب",
  asrJenis_pindahan: "قبول طالب منقول", asrJenis_pindahKeluar: "انتقال طالب إلى مدرسة أخرى", asrJenis_buka: "فتح حساب بنكي", asrJenis_spes: "تغيير نموذج توقيع البنك", asrJenis_wifi: "نقل ملكية IndiHome", asrJenis_manual: "رسالة صادرة أخرى",
});

const ASR_KUNCI = "surat:agenda";
const ASR_KODE_RUANG = { Pg: "PKBM-AU", A: "PA-AU", Pa: "RTPA-AU", Pi: "RTPI-AU" };
const asrUnit = () => ASR_KODE_RUANG[STATE.ruang] || "PKBM-AU";
const asrDiPkbm = () => !STATE.ruang || STATE.ruang === "Pg";
const ASR_ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];


const ASR_SIFAT = ["Biasa", "Penting", "Segera", "Rahasia"];
const ASR_DISPO = ["Kepala PKBM", "Sekretaris", "Bendahara", "Admin Dapodik"];
const ASR = { d: null, bank: null, tab: "keluar", cari: "", bhs: null };
const _asrE = (s) => escapeHtml(s == null ? "" : String(s));
const _asrHariIni = () => (typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10));
// Surat-menyurat: Admin, atau Kepala PKBM / Sekretaris PKBM / Admin Dapodik yang terdaftar di ruang Kantor PKBM (Pg).
// Pemegang jabatan diambil dari "Atur Petugas Kantor" (bosp:kantor:atur), cadangannya jabatan di Data Guru — sama dengan Kantor PKBM.
const ASR_AKSES = { ids: null };
async function asrMuatAkses() {
  if (ASR_AKSES.ids) return ASR_AKSES.ids;
  try {
    const [jm, gj, at] = await Promise.all([
      supaSemua.from("jabatan_master").select("id,kode,nama"), supaSemua.from("guru_jabatan").select("guru_id,jabatan_id"),
      supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", "bosp:kantor:atur").eq("ruang_id", "*").maybeSingle(),
    ]);
    const jab = jm.data || [], pegang = gj.data || [], atur = ((at.data && at.data.nilai) || {}).peran || {};
    const oleh = (rx) => pegang.filter((p) => { const j = jab.find((x) => x.id === p.jabatan_id); return j && rx.test(j.kode + " " + j.nama); }).map((p) => p.guru_id);
    const peran = { kepala: /kepala_pkbm|kepala pkbm/i, sekretaris: /sekretaris|^tu\b|tata usaha/i, dapodik: /dapodik|operator/i };
    ASR_AKSES.ids = [...new Set(Object.entries(peran).flatMap(([k, rx]) => (Array.isArray(atur[k]) && atur[k].length ? atur[k] : oleh(rx))))];
  } catch (e) { ASR_AKSES.ids = []; }
  return ASR_AKSES.ids;
}
const asrBoleh = () => (typeof isAdmin === "function" && isAdmin())
  || (!asrDiPkbm() && typeof isKepsekOrTU === "function" && isKepsekOrTU())
  || (!!ASR_AKSES.ids && ASR_AKSES.ids.includes(STATE.guruId) && (typeof rgAkses !== "function" || rgAkses(asrDiPkbm() ? "Pg" : STATE.ruang) === "U"));
async function asrCekAkses() { if (typeof isAdmin === "function" && isAdmin()) return true; await asrMuatAkses(); return asrBoleh(); }
const _asrTgl = (iso) => { if (!iso) return "–"; const x = new Date(iso + "T00:00:00"); return isNaN(x) ? iso : x.toLocaleDateString(typeof brLokal === "function" ? brLokal() : "id-ID", { day: "numeric", month: "long", year: "numeric" }); };
const _asrBulan = (iso) => { const x = new Date((iso || "").slice(0, 7) + "-01T00:00:00"); return isNaN(x) ? "–" : x.toLocaleDateString(typeof brLokal === "function" ? brLokal() : "id-ID", { month: "long", year: "numeric" }); };


// ── Nomor baku ──
// format baku sama dengan arsip: tanpa kode klasifikasi di depan (dipertahankan sebagai fungsi supaya pemanggil tetap sama)
const asrKodeJenis = () => "";
function asrUrutDari(nomor) { const p = String(nomor || "").split("/").map((s) => s.trim()), i = p.indexOf(asrUnit()), v = parseInt(i > 0 ? p[i - 1] : p[0], 10); return isNaN(v) ? 0 : v; }
const asrTahunDari = (nomor) => (String(nomor || "").match(/(\d{4})\s*$/) || [])[1] || "";
function asrSusunNomor(kode, urut, iso) {
  const d = iso || _asrHariIni(), bl = +d.slice(5, 7) || 1;
  return `${kode ? kode + "/" : ""}${String(urut).padStart(3, "0")}/${asrUnit()}/${ASR_ROMAWI[bl - 1]}/${d.slice(0, 4)}`;
}
// semua nomor surat keluar yang sudah terpakai (surat bank + buku agenda), kecuali milik id tertentu
function _asrNomorTerpakai(kecuali) {
  const bank = Object.entries((((typeof SBK !== "undefined" && SBK.d) || ASR.bank || {}).arsip) || {}).filter(([id, v]) => v && id !== kecuali).map(([, v]) => v.nomor);
  const ag = Object.entries(((ASR.d || {}).keluar) || {}).filter(([id, v]) => v && id !== kecuali).map(([, v]) => v.nomor);
  return [...bank, ...ag].filter(Boolean);
}
function asrNomorBaru(kode, tgl, kecuali) {
  const iso = tgl || _asrHariIni(), th = iso.slice(0, 4);
  const urut = _asrNomorTerpakai(kecuali).filter((n) => asrTahunDari(n) === th).map(asrUrutDari);
  return asrSusunNomor(kode, (urut.length ? Math.max(...urut) : 0) + 1, iso);
}
const asrNomorDipakai = (nomor, kecuali) => { const u = asrUrutDari(nomor), th = asrTahunDari(nomor); return _asrNomorTerpakai(kecuali).some((n) => n === nomor || (asrTahunDari(n) === th && asrUrutDari(n) === u)); };
function _asrAgendaMasukBaru(th, kecuali) {
  const u = Object.entries(((ASR.d || {}).masuk) || {}).filter(([id, v]) => v && id !== kecuali && String(v.tglTerima || "").startsWith(th)).map(([, v]) => parseInt(v.agenda, 10) || 0);
  return String((u.length ? Math.max(...u) : 0) + 1).padStart(3, "0");
}

// ── Data ──
async function asrMuat() {
  const [a, b] = await Promise.all([
    supa.from("kuliah_pengaturan").select("nilai").eq("kunci", ASR_KUNCI).maybeSingle(),
    supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "surat:bank").maybeSingle(),
  ]);
  if (a.error) throw a.error; if (b.error) throw b.error;
  ASR.d = (a.data && a.data.nilai) || {}; ASR.bank = (b.data && b.data.nilai) || {};
  if (typeof SBK !== "undefined") SBK.d = ASR.bank;
}
async function asrTulis(pot) {
  try { const n = await _kvGabung(ASR_KUNCI, pot); ASR.d = n && Object.keys(n).length ? n : { ...(ASR.d || {}), ...pot }; return true; }
  catch (e) { toast(t("asrGagal") + ": " + (e.message || e), "err"); return false; }
}
// Simpan satu surat keluar dengan nomor yang dipastikan belum terpakai (data dibaca ulang dulu). → entri tersimpan | null
async function asrSimpanKeluar(id, entri) {
  try { await asrMuat(); } catch (e) { toast(t("asrGagal") + ": " + (e.message || e), "err"); return null; }
  const lama = ((ASR.d || {}).keluar || {})[id];
  if (!lama && asrNomorDipakai(entri.nomor, id)) {
    const baru = asrNomorBaru(entri.kode, entri.tgl, id);
    toast(brT("asrNomorGanti", entri.nomor, baru), "warn"); entri.nomor = baru;
  }
  const kini = new Date().toISOString();
  const isi = { ...(lama || {}), ...entri, oleh: (lama && lama.oleh) || STATE.guruNama || "", t: (lama && lama.t) || kini };
  if (lama) { isi.diubah = kini; isi.diubahOleh = STATE.guruNama || ""; }
  return (await asrTulis({ keluar: { [id]: isi } })) ? { id, ...isi } : null;
}

function asrKeluarList() {
  const ag = Object.entries(((ASR.d || {}).keluar) || {}).filter(([, v]) => v).map(([id, v]) => ({ id, sumber: v.jenis === "pindahan" || v.jenis === "pindahKeluar" ? "pindahan" : "manual", ...v }));
  const bb = ((ASR.d || {}).berkasBank) || {};
  const bk = Object.entries(((ASR.bank || {}).arsip) || {}).filter(([, v]) => v).map(([id, v]) => ({
    id, sumber: "bank", jenis: v.jenis, nomor: v.nomor, tgl: v.tgl, perihal: v.perihal, oleh: v.oleh, t: v.t, diubah: v.diubah,
    tujuan: v.jenis === "wifi" ? "Pimpinan PT Telkom Indonesia" : "Kepala Cabang Bank Kalsel Barabai", berkas: bb[id] || null,
  }));
  const bt = ((ASR.d || {}).batal) || {};
  [...ag, ...bk].forEach((x) => { x.batal = !!bt[x.sumber === "bank" ? "bank:" + x.id : x.id]; });
  return [...ag, ...bk].sort((a, b) => String(b.tgl || "").localeCompare(String(a.tgl || "")) || asrUrutDari(b.nomor) - asrUrutDari(a.nomor));
}
const asrMasukList = () => Object.entries(((ASR.d || {}).masuk) || {}).filter(([, v]) => v).map(([id, v]) => ({ id, ...v }))
  .sort((a, b) => String(b.tglTerima || "").localeCompare(String(a.tglTerima || "")) || (parseInt(b.agenda, 10) || 0) - (parseInt(a.agenda, 10) || 0));

// pencarian: semua kata harus ada (nomor, perihal, tujuan/pengirim, nama siswa, tanggal & bulan dalam huruf)
function _asrTeksCari(x) {
  const d = x.d || {};
  return [x.nomor, x.agenda, x.jenisNama, x.sNama, x.ttdNama, x.ttdJab, x.perihal, x.tujuan, x.pengirim, x.ringkas, x.oleh, x.dispo, x.dispoCatatan, x.sifat, d.sNama, d.sNisn, d.sAsal, d.sKelasTeks,
    x.tgl, x.tglTerima, x.tglSurat, _asrTgl(x.tgl || x.tglTerima), _asrTgl(x.tglSurat), t("asrJenis_" + (x.jenis || "manual")), x.batal ? "batal " + t("asrTandaBatal") : ""]
    .filter(Boolean).join(" ").toLowerCase();
}
function asrSaring(L) {
  const q = ASR.cari.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return q.length ? L.filter((x) => { const s = _asrTeksCari(x); return q.every((w) => s.includes(w)); }) : L;
}

// ── Halaman ──
async function asrBuka() {
  if (!(await asrCekAkses())) { toast(t(asrDiPkbm() ? "asrHanya" : "asrHanyaJ"), "warn"); return; }
  const sec = _rgBukaHal("pg-arsip-surat", t("asrJudul"), typeof loadingHTML === "function" ? loadingHTML(t("asrMemuat")) : `<div class="card">${_asrE(t("asrMemuat"))}</div>`);
  try { await asrMuat(); }
  catch (e) { sec.innerHTML = `<div class="card empty-state">${_asrE(t("asrGagal"))}: ${_asrE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="asrBuka()">↻</button></div>`; return; }
  _asrGaya(); asrGambar();
}
function asrGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-arsip-surat") return;
  ASR.bhs = STATE.lang;
  const K = asrKeluarList(), M = asrMasukList();
  const pl = (v, l, n) => `<button type="button" aria-pressed="${ASR.tab === v}" onclick="asrTab('${v}')">${_asrE(t(l))} <b>${n}</b></button>`;
  sec.innerHTML = `<div class="bd asr">
    <section class="bd-kt3 bd-k12 asr-alat">
      <span class="bd-pl" role="group" aria-label="${_asrE(t("asrJudul"))}" data-gk-isi="#asr-daftar">${pl("keluar", "asrKeluar", K.filter((x) => !x.batal).length)}${pl("masuk", "asrMasuk", M.length)}</span>
      <label class="asr-cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
        <input class="input" id="asr-cari" type="search" value="${_asrE(ASR.cari)}" placeholder="${_asrE(t("asrCari"))}" aria-label="${_asrE(t("asrCari"))}" oninput="asrCariKetik(this.value)"></label>
      <button class="btn btn-outline" onclick="asrKelola()">${_asrE(t("asrKelola"))}</button>
      <button class="btn btn-accent" id="asr-utama" onclick="${ASR.tab === "keluar" ? "asrPilihBuat()" : "asrFormMasuk()"}">${_asrE(t(ASR.tab === "keluar" ? "asrBuat" : "asrCatatMasuk"))}</button>
    </section>
    <section class="bd-kt3 bd-k12 od-rk asr-rk" id="asr-rk">${_asrPita(K, M)}</section>
    <section class="bd-kt3 bd-k12 asr-wadah"><div id="asr-daftar">${_asrDaftar()}</div></section>
  </div>`;
}
const _asrAn = (img, l, a, k) => `<div class="bd-an"><span class="bd-ik3"><img src="assets/beranda/${img}.webp" width="56" height="56" alt="" decoding="async"></span><span><span class="bd-l">${_asrE(l)}</span><span class="bd-a">${a}</span><span class="bd-k">${_asrE(k)}</span></span></div>`;
function _asrPita(K, M) {
  const th = _asrHariIni().slice(0, 4), nb = asrNomorBaru(asrKodeJenis("manual"));
  const belum = [...K, ...M].filter((x) => !x.berkas && !x.batal).length;
  return _asrAn("amplop", t("asrNKeluar"), K.filter((x) => !x.batal).filter((x) => asrTahunDari(x.nomor) === th || String(x.tgl || "").startsWith(th)).length, brT("asrNTahun", th))
    + _asrAn("lonceng", t("asrNMasuk"), M.filter((x) => String(x.tglTerima || "").startsWith(th)).length, brT("asrNTahun", th))
    + _asrAn("nota", t("asrNBelum"), belum, belum ? t("asrNBelumK") : t("asrNSemua"))
    + `<div class="bd-an"><span class="bd-ik3"><img src="assets/beranda/kartu.webp" width="56" height="56" alt="" decoding="async"></span><span><span class="bd-l">${_asrE(t("asrNoBerikut"))}</span><span class="bd-a" data-angka-diam>${String(asrUrutDari(nb)).padStart(3, "0")}</span><span class="bd-k asr-mono">…/${_asrE(nb.split("/").slice(-3).join("/"))}</span></span></div>`;
}
function _asrDaftar() {
  const keluar = ASR.tab === "keluar", L = asrSaring(keluar ? asrKeluarList() : asrMasukList());
  if (!L.length) {
    if (ASR.cari.trim()) return `<div class="empty-state">${_asrE(brT("asrTakAda", ASR.cari.trim()))}<br><button class="btn btn-outline btn-sm" onclick="asrCariKetik('',true)">${_asrE(t("asrHapusCari"))}</button></div>`;
    return `<div class="empty-state"><img src="assets/beranda/${keluar ? "amplop" : "lonceng"}.webp" width="72" height="72" alt="">
      <p>${_asrE(t(keluar ? "asrKosongKeluar" : "asrKosongMasuk"))}</p><button class="btn btn-accent btn-sm" onclick="${keluar ? "asrPilihBuat()" : "asrFormMasuk()"}">${_asrE(t(keluar ? "asrBuat" : "asrCatatMasuk"))}</button></div>`;
  }
  let bln = "", h = ASR.cari.trim() ? `<div class="asr-hasil">${_asrE(brT("asrHasil", L.length))}</div>` : "";
  L.forEach((x) => {
    const b = (keluar ? x.tgl : x.tglTerima || "").slice(0, 7);
    if (b !== bln) { bln = b; h += `<h3 class="asr-bln">${_asrE(_asrBulan(b))}</h3>`; }
    h += keluar ? _asrBarisKeluar(x) : _asrBarisMasuk(x);
  });
  return h;
}
function _asrChipBerkas(x) { return x.berkas ? `<span class="bd-cp bd-ok">✓ ${_asrE(t("asrBerkasAda"))}</span>` : `<span class="bd-cp bd-jr">○ ${_asrE(t("asrBerkasBelum"))}</span>`; }
function _asrBarisKeluar(x) {
  const id = _asrE(x.id), src = _asrE(x.sumber), d = x.d || {};
  const label = x.sumber === "bank" ? t("asrSumberBank") : x.sumber === "pindahan" ? t("asrSumberPindahan") : t("asrSumberManual");
  const p = String(x.nomor || "").split("/");
  return `<article class="asr-b${x.batal ? " asr-batal" : ""}">
    <div class="asr-no" aria-hidden="true"><b data-angka-diam>${_asrE(String(asrUrutDari(x.nomor) || "–").padStart(3, "0"))}</b><small>${_asrE(p.slice(-2).join("/"))}</small></div>
    <div class="asr-isi"><div class="asr-nomor asr-mono">${_asrE(x.nomor || "–")}</div>
      ${x.jenisNama ? `<span class="bd-cp asr-jn">${_asrE(x.jenisNama)}</span> ` : ""}<b>${_asrE(x.perihal || "")}</b>${x.sNama ? ` <span class="asr-siswa">· ${_asrE(x.sNama)}</span>` : ""}${d.sNama ? ` <span class="asr-siswa">· ${_asrE(d.sNama)}${d.sKelasTeks ? ", " + _asrE(d.sKelasTeks) : ""}</span>` : ""}
      <small>${_asrE(t("asrKepada"))}: ${_asrE(x.tujuan || "–")} · ${_asrE(_asrTgl(x.tgl))}${x.ttdNama ? ` · ✍ ${_asrE(x.ttdNama)} (${_asrE(x.ttdJab || "")})` : ""}${x.oleh ? ` · ${_asrE(x.oleh)}` : ""}</small></div>
    <div class="asr-st"><span class="bd-cp">${_asrE(label)}</span>${x.batal ? `<span class="bd-cp bd-no">✕ ${_asrE(t("asrTandaBatal"))}</span>` : _asrChipBerkas(x)}</div>
    <div class="asr-tb">
      ${x.batal ? "" : x.sumber === "manual" ? "" : `<button class="btn btn-outline btn-sm" onclick="asrCetakUlang('${src}','${id}')">${_asrE(t("asrCetakUlang"))}</button>`}
      ${x.batal ? "" : x.berkas ? `<button class="btn btn-accent btn-sm" onclick="asrLihatBerkas('keluar','${src}','${id}')">${_asrE(t("asrLihat"))}</button>` : `<button class="btn btn-ghost btn-sm" onclick="asrUnggahBerkas('keluar','${src}','${id}')">${_asrE(t("asrUnggah"))}</button>`}
      <button class="btn btn-ghost btn-sm asr-lain" aria-label="${_asrE(t("asrLainnya"))}" onclick="asrMenuKeluar('${src}','${id}')">⋯</button></div>
  </article>`;
}
function _asrBarisMasuk(x) {
  const id = _asrE(x.id), sifat = x.sifat && x.sifat !== "Biasa" ? `<span class="bd-cp bd-no">${_asrE(t("asrSifat" + x.sifat))}</span>` : "";
  return `<article class="asr-b asr-m">
    <div class="asr-no" aria-hidden="true"><b data-angka-diam>${_asrE(x.agenda || "–")}</b><small>${_asrE(t("asrAgenda"))}</small></div>
    <div class="asr-isi"><div class="asr-nomor asr-mono">${_asrE(x.nomor || "–")}</div><b>${_asrE(x.perihal || "")}</b>
      <small>${_asrE(t("asrDari"))}: ${_asrE(x.pengirim || "–")} · ${_asrE(t("asrTglTerima"))} ${_asrE(_asrTgl(x.tglTerima))}${x.dispo ? ` · ➜ ${_asrE(x.dispo)}` : ""}</small></div>
    <div class="asr-st">${sifat}${_asrChipBerkas(x)}</div>
    <div class="asr-tb">
      ${x.berkas ? `<button class="btn btn-accent btn-sm" onclick="asrLihatBerkas('masuk','masuk','${id}')">${_asrE(t("asrLihat"))}</button>` : `<button class="btn btn-ghost btn-sm" onclick="asrUnggahBerkas('masuk','masuk','${id}')">${_asrE(t("asrUnggah"))}</button>`}
      <button class="btn btn-ghost btn-sm" onclick="asrFormMasuk('${id}')">${_asrE(t("asrUbah"))}</button>
      <button class="btn btn-ghost btn-sm asr-lain" aria-label="${_asrE(t("asrHapus"))}" onclick="asrHapus('masuk','${id}')">✕</button></div>
  </article>`;
}
function asrTab(v) {
  if (ASR.tab === v) return;
  ASR.tab = v;
  document.querySelectorAll(".asr-alat .bd-pl button").forEach((b, i) => b.setAttribute("aria-pressed", (i === 0) === (v === "keluar")));
  const u = qs("asr-utama"); if (u) { u.textContent = t(v === "keluar" ? "asrBuat" : "asrCatatMasuk"); u.setAttribute("onclick", v === "keluar" ? "asrPilihBuat()" : "asrFormMasuk()"); }
  const w = qs("asr-daftar"); if (w) w.innerHTML = _asrDaftar();
}
let _asrTunda = null;
function asrCariKetik(v, segera) {
  ASR.cari = v; clearTimeout(_asrTunda);
  const jalan = () => { const w = qs("asr-daftar"); if (w) w.innerHTML = _asrDaftar(); const i = qs("asr-cari"); if (segera && i) { i.value = v; i.focus(); } };
  if (segera) jalan(); else _asrTunda = setTimeout(jalan, 120);
}
function asrSegarkan() {
  if (STATE.currentPage !== "pg-arsip-surat") return;
  const r = qs("asr-rk"), w = qs("asr-daftar");
  if (!r || !w) return asrGambar();
  r.innerHTML = _asrPita(asrKeluarList(), asrMasukList()); w.innerHTML = _asrDaftar();
  document.querySelectorAll(".asr-alat .bd-pl button b").forEach((b, i) => { b.textContent = i ? asrMasukList().length : asrKeluarList().length; });
}

// ── Buat surat ──
function asrPilihBuat() {
  const o = (fn, img, j, k) => `<button class="asr-opsi" onclick="closeModal();${fn}"><span class="bd-ik3"><img src="assets/beranda/${img}.webp" alt=""></span><span><b>${_asrE(t(j))}</b><small>${_asrE(t(k))}</small></span></button>`;
  openModal(`<h3>${_asrE(t("asrPilihJenis"))}</h3><div class="asr-opsi-l">
    ${asrDiPkbm() ? o("spdForm()", "topi", "asrJPindahan", "asrJPindahanK") : ""}
    ${asrDiPkbm() ? o("spdForm(null,{jenisSurat:'keluar'})", "tukar", "asrJPindahK", "asrJPindahKK") : ""}
    ${asrDiPkbm() ? o("rgBukaPengelola('pg-surat')", "kartu", "asrJBank", "asrJBankK") : ""}
    ${o("asrFormKeluar()", "jurnal", "asrJManual", "asrJManualK")}</div>`);
}
const _asrF = (id, lbl, val, opsi = "", penuh) => `<label class="field${penuh ? " asr-penuh" : ""}"><span class="form-label">${_asrE(t(lbl))}</span><input class="input" id="${id}" value="${_asrE(val || "")}" ${opsi}></label>`;

// Jenis surat: bawaan + yang ditambah sendiri (tersimpan per ruang di buku agenda)
const ASR_JENIS_BAWAAN = ["SP I", "SP II", "SP III", "Surat Keterangan", "Surat Tugas", "Surat Undangan", "Surat Pemberitahuan", "Surat Permohonan"];
const asrDaftarJenis = () => [...new Set([...ASR_JENIS_BAWAAN, ...((((ASR.d || {}).jenisSurat) || []).filter(Boolean))])];
const _asrSpLevel = (j) => { const m = String(j || "").match(/\bSP\s*(III|II|I|[123])\b/i); return m ? ({ I: 1, II: 2, III: 3, 1: 1, 2: 2, 3: 3 })[m[1].toUpperCase()] : 0; };
// Riwayat SP siswa di ruang ini → { riwayat: "SP I (3 Jan 2027)", saran: "SP II" }
function asrSpSaran(nama) {
  const n = String(nama || "").trim().toLowerCase(); if (!n) return null;
  const L = asrKeluarList().filter((x) => !x.batal && String(x.sNama || "").trim().toLowerCase() === n && _asrSpLevel(x.jenisNama))
    .sort((a, b) => _asrSpLevel(a.jenisNama) - _asrSpLevel(b.jenisNama));
  const max = L.length ? _asrSpLevel(L[L.length - 1].jenisNama) : 0;
  return { riwayat: L.map((x) => `${x.jenisNama} (${_asrTgl(x.tgl)})`).join(", "), saran: max >= 3 ? "" : ["SP I", "SP II", "SP III"][max] };
}
// Penanda tangan: Kepala PKBM > Mudir 'Aam > Mudir Tanfidz (Kepala Sekolah jenjang). Nama yang sama → jabatan tertinggi saja.
const ASR_TTD = {};
async function asrMuatTtd() {
  const r = STATE.ruang || "Pg"; if (ASR_TTD[r]) return ASR_TTD[r];
  const L = [];
  try {
    const [jm, gj] = await Promise.all([supaSemua.from("jabatan_master").select("id,kode,nama"), supaSemua.from("guru_jabatan").select("guru_id,jabatan_id,ruang_id")]);
    const jab = jm.data || [], peg = gj.data || [];
    const aturan = [
      [1, "asrTtdKepala", (j) => /kepala_pkbm|kepala pkbm/i.test(j.kode + " " + j.nama), () => true],
      [2, "asrTtdAam", (j) => /mudir\s*['’`]?\s*a?am|mudir\s*umum/i.test(j.nama), () => true],
      [3, "asrTtdTanfidz", (j) => /kepala_sekolah|kepala sekolah|mudir\s*tanfi|penyelenggara/i.test(j.kode + " " + j.nama), (p) => r !== "Pg" && p.ruang_id === r],
    ];
    const pegang = {};
    aturan.forEach(([rank, kunci, cocok, diRuang]) => peg.forEach((p) => {
      const j = jab.find((x) => x.id === p.jabatan_id); if (!j || !cocok(j) || !diRuang(p)) return;
      if (!pegang[p.guru_id] || pegang[p.guru_id].rank > rank) pegang[p.guru_id] = { rank, kunci };
    }));
    const ids = Object.keys(pegang);
    if (ids.length) {
      const g = await supaSemua.from("guru").select("id,nama").in("id", ids);
      (g.data || []).forEach((x) => L.push({ id: x.id, nama: x.nama, ...pegang[x.id] }));
    }
  } catch (e) { console.warn("Penanda tangan surat:", e); }
  ASR_TTD[r] = L.sort((a, b) => a.rank - b.rank || String(a.nama).localeCompare(String(b.nama)));
  return ASR_TTD[r];
}
async function asrFormKeluar(id) {
  const x = id ? ((ASR.d || {}).keluar || {})[id] : null, tgl = (x && x.tgl) || _asrHariIni(), kode = "";
  const ttd = await asrMuatTtd();
  let siswa = [];
  try { const s = await supa.from("siswa").select("nama").eq("status_aktif", true).order("nama"); siswa = (s.data || []).map((v) => v.nama); } catch (e) { /* daftar nama hanya bantuan */ }
  const ttdPilih = x ? x.ttdId : (ttd[0] || {}).id;
  openModal(`<h3>${_asrE(t("asrJManual"))}</h3><div class="asr-form">
    <label class="field"><span class="form-label">${_asrE(t("asrTglSurat"))}</span><input class="input" type="date" id="asrk-tgl" value="${_asrE(tgl)}" ${x ? "" : 'onchange="asrNomorPratinjau()"'}></label>
    <div class="field asr-penuh"><span class="form-label">${_asrE(t("asrNomor"))}</span><div class="asr-nomor-besar asr-mono" id="asrk-nomor">${_asrE(x ? x.nomor : asrNomorBaru(kode, tgl))}</div><small class="asr-ket">${_asrE(t(x ? "asrNomorTetap" : "asrNomorOto"))}</small></div>
    <label class="field"><span class="form-label">${_asrE(t("asrJenisS"))}</span><input class="input" id="asrk-jenis" list="asrk-jenis-l" maxlength="80" value="${_asrE((x && x.jenisNama) || "")}" oninput="asrSpCek()" placeholder="${_asrE(t("asrJenisPh"))}">
      <datalist id="asrk-jenis-l">${asrDaftarJenis().map((j) => `<option value="${_asrE(j)}">`).join("")}</datalist><small class="asr-ket">${_asrE(t("asrJenisK"))}</small></label>
    <label class="field"><span class="form-label">${_asrE(t("asrSNama"))}</span><input class="input" id="asrk-snama" list="asrk-snama-l" maxlength="120" value="${_asrE((x && x.sNama) || "")}" oninput="asrSpCek()">
      <datalist id="asrk-snama-l">${siswa.map((n) => `<option value="${_asrE(n)}">`).join("")}</datalist></label>
    <div class="asr-penuh asr-sp" id="asrk-sp" hidden></div>
    ${_asrF("asrk-perihal", "asrPerihal", x && x.perihal, 'maxlength="200"', true)}
    ${_asrF("asrk-tujuan", "asrTujuan", x && x.tujuan, 'maxlength="200"', true)}
    <label class="field asr-penuh"><span class="form-label">${_asrE(t("asrTtd"))}</span><select class="input" id="asrk-ttd">
      ${ttd.map((p) => `<option value="${_asrE(p.id)}"${String(p.id) === String(ttdPilih) ? " selected" : ""}>${_asrE(p.nama)} — ${_asrE(t(p.kunci))}</option>`).join("")}
      ${x && x.ttdId && !ttd.some((p) => String(p.id) === String(x.ttdId)) ? `<option value="${_asrE(x.ttdId)}" selected>${_asrE(x.ttdNama)} — ${_asrE(x.ttdJab || "")}</option>` : ""}</select>
      <small class="asr-ket">${_asrE(t("asrTtdK"))}</small></label>
    <label class="field asr-penuh"><span class="form-label">${_asrE(t("asrRingkas"))}</span><textarea class="input" id="asrk-ringkas" rows="2" maxlength="500">${_asrE((x && x.ringkas) || "")}</textarea></label>
    ${x ? "" : `<label class="field asr-penuh"><span class="form-label">${_asrE(t("asrBerkas"))}</span><input class="input" type="file" id="asrk-berkas" accept="image/*,application/pdf"></label>`}
  </div><div class="asr-tombol"><button class="btn btn-ghost" onclick="closeModal()">${_asrE(t("asrBatal"))}</button><button class="btn btn-accent" onclick="asrSimpanFormKeluar(${x ? `'${_asrE(id)}'` : ""})">${_asrE(t("asrSimpan"))}</button></div>`);
  asrSpCek();
}
// Surat peringatan: tunjukkan riwayat siswa dan pilih tingkat berikutnya otomatis
function asrSpCek() {
  const j = qs("asrk-jenis"), n = qs("asrk-snama"), box = qs("asrk-sp"); if (!j || !n || !box) return;
  if (!(_asrSpLevel(j.value) || /peringatan/i.test(j.value)) || !n.value.trim()) { box.hidden = true; return; }
  const s = asrSpSaran(n.value); if (!s) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = s.saran
    ? `<span class="bd-cp ${s.riwayat ? "bd-jr" : "bd-ok"}">${_asrE(s.riwayat ? brT("asrSpRiwayat", s.riwayat) : t("asrSpBelum"))}</span> <b>${_asrE(brT("asrSpSaran", s.saran))}</b>${j.value !== s.saran ? ` <button type="button" class="btn btn-outline btn-sm" onclick="qs('asrk-jenis').value='${s.saran}';asrSpCek()">${_asrE(t("asrSpPakai"))}</button>` : ""}`
    : `<span class="bd-cp bd-no">⚠ ${_asrE(brT("asrSpHabis", s.riwayat))}</span>`;
  const p = qs("asrk-perihal"); if (p && (!p.value.trim() || /^Surat Peringatan (I|II|III)$/.test(p.value.trim())) && _asrSpLevel(j.value)) p.value = "Surat Peringatan " + ["I", "II", "III"][_asrSpLevel(j.value) - 1];
}
function asrNomorPratinjau() { const n = qs("asrk-nomor"); if (n) n.textContent = asrNomorBaru("", qs("asrk-tgl").value); }
async function asrSimpanFormKeluar(id) {
  const v = (k) => ((qs("asrk-" + k) || {}).value || "").trim(), kurang = [];
  if (!v("perihal")) kurang.push(t("asrPerihal")); if (!v("tujuan")) kurang.push(t("asrTujuan"));
  if (kurang.length) { toast(brT("asrWajib", kurang.join(", ")), "warn"); return; }
  const lama = id ? ((ASR.d || {}).keluar || {})[id] : null, kode = "", tgl = lama ? lama.tgl : v("tgl") || _asrHariIni();
  const p = (ASR_TTD[STATE.ruang || "Pg"] || []).find((q) => String(q.id) === v("ttd"));
  const entri = { jenis: (lama && lama.jenis) || "manual", kode, tgl, nomor: lama ? lama.nomor : asrNomorBaru(kode, tgl), perihal: v("perihal"), tujuan: v("tujuan"), ringkas: v("ringkas"),
    jenisNama: v("jenis"), sNama: v("snama"),
    ttdId: p ? p.id : (lama && lama.ttdId) || "", ttdNama: p ? p.nama : (lama && lama.ttdNama) || "", ttdJab: p ? I18N.id[p.kunci] : (lama && lama.ttdJab) || "" };
  const file = (qs("asrk-berkas") || {}).files && qs("asrk-berkas").files[0];
  const baru = id || "k" + Date.now().toString(36);
  const s = await asrSimpanKeluar(baru, entri); if (!s) return;
  if (entri.jenisNama && !asrDaftarJenis().includes(entri.jenisNama)) await asrTulis({ jenisSurat: [...(((ASR.d || {}).jenisSurat) || []), entri.jenisNama] });
  closeModal(); toast(t("asrTersimpan") + " · " + s.nomor, "ok");
  if (file) await _asrUnggahFile(file, "keluar", "manual", baru);
  asrSegarkan();
}

// ── Surat masuk ──
function asrFormMasuk(id) {
  const x = id ? ((ASR.d || {}).masuk || {})[id] : null, hari = _asrHariIni();
  const dispo = (x && x.dispo) || "";
  openModal(`<h3>${_asrE(t("asrCatatMasuk"))}</h3><div class="asr-form">
    <label class="field"><span class="form-label">${_asrE(t("asrTglTerima"))}</span><input class="input" type="date" id="asrm-tglTerima" value="${_asrE((x && x.tglTerima) || hari)}"></label>
    <div class="field"><span class="form-label">${_asrE(t("asrAgenda"))}</span><div class="asr-nomor-besar asr-mono">${_asrE(x ? x.agenda : _asrAgendaMasukBaru(hari.slice(0, 4)))}</div></div>
    ${_asrF("asrm-nomor", "asrNomor", x && x.nomor, 'maxlength="120"')}
    <label class="field"><span class="form-label">${_asrE(t("asrTglSurat"))}</span><input class="input" type="date" id="asrm-tglSurat" value="${_asrE((x && x.tglSurat) || "")}"></label>
    ${_asrF("asrm-pengirim", "asrPengirim", x && x.pengirim, 'maxlength="200"', true)}
    ${_asrF("asrm-perihal", "asrPerihal", x && x.perihal, 'maxlength="200"', true)}
    <label class="field"><span class="form-label">${_asrE(t("asrSifat"))}</span><select class="input" id="asrm-sifat">${ASR_SIFAT.map((s) => `<option value="${s}" ${((x && x.sifat) || "Biasa") === s ? "selected" : ""}>${_asrE(t("asrSifat" + s))}</option>`).join("")}</select></label>
    <label class="field"><span class="form-label">${_asrE(t("asrDispo"))}</span><input class="input" id="asrm-dispo" list="asrm-dispo-l" value="${_asrE(dispo)}"><datalist id="asrm-dispo-l">${ASR_DISPO.map((d) => `<option value="${_asrE(d)}">`).join("")}</datalist></label>
    <label class="field asr-penuh"><span class="form-label">${_asrE(t("asrRingkas"))}</span><textarea class="input" id="asrm-ringkas" rows="2" maxlength="500">${_asrE((x && x.ringkas) || "")}</textarea></label>
    ${_asrF("asrm-dispoCatatan", "asrDispoCatatan", x && x.dispoCatatan, 'maxlength="300"', true)}
    ${x ? "" : `<label class="field asr-penuh"><span class="form-label">${_asrE(t("asrBerkas"))}</span><input class="input" type="file" id="asrm-berkas" accept="image/*,application/pdf"></label>`}
  </div><div class="asr-tombol"><button class="btn btn-ghost" onclick="closeModal()">${_asrE(t("asrBatal"))}</button><button class="btn btn-accent" onclick="asrSimpanMasuk(${x ? `'${_asrE(id)}'` : ""})">${_asrE(t("asrSimpan"))}</button></div>`);
}
async function asrSimpanMasuk(id) {
  const v = (k) => ((qs("asrm-" + k) || {}).value || "").trim(), kurang = [];
  if (!v("perihal")) kurang.push(t("asrPerihal")); if (!v("pengirim")) kurang.push(t("asrPengirim"));
  if (kurang.length) { toast(brT("asrWajib", kurang.join(", ")), "warn"); return; }
  try { await asrMuat(); } catch (e) { toast(t("asrGagal") + ": " + (e.message || e), "err"); return; }
  const baru = id || "m" + Date.now().toString(36), lama = ((ASR.d || {}).masuk || {})[baru], kini = new Date().toISOString();
  const tglTerima = v("tglTerima") || _asrHariIni();
  const isi = { ...(lama || {}), agenda: lama && String(lama.tglTerima || "").slice(0, 4) === tglTerima.slice(0, 4) ? lama.agenda : _asrAgendaMasukBaru(tglTerima.slice(0, 4), baru),
    tglTerima, nomor: v("nomor"), tglSurat: v("tglSurat"), pengirim: v("pengirim"), perihal: v("perihal"), sifat: v("sifat") || "Biasa",
    dispo: v("dispo"), dispoCatatan: v("dispoCatatan"), ringkas: v("ringkas"), oleh: (lama && lama.oleh) || STATE.guruNama || "", t: (lama && lama.t) || kini };
  if (lama) { isi.diubah = kini; isi.diubahOleh = STATE.guruNama || ""; }
  const file = (qs("asrm-berkas") || {}).files && qs("asrm-berkas").files[0];
  if (!(await asrTulis({ masuk: { [baru]: isi } }))) return;
  closeModal(); toast(t("asrTersimpan"), "ok");
  if (file) await _asrUnggahFile(file, "masuk", "masuk", baru);
  asrSegarkan();
}

// ── Berkas pindaian ──
function _asrCariEntri(arah, src, id) {
  if (arah === "masuk") return ((ASR.d || {}).masuk || {})[id];
  const bt = ((ASR.d || {}).batal) || {};
  if (src === "bank") { const a = ((ASR.bank || {}).arsip || {})[id]; return a ? { ...a, berkas: (((ASR.d || {}).berkasBank) || {})[id], batal: !!bt["bank:" + id] } : null; }
  const k = ((ASR.d || {}).keluar || {})[id]; return k ? { ...k, batal: !!bt[id] } : null;
}
async function _asrUnggahFile(file, arah, src, id) {
  const x = _asrCariEntri(arah, src, id); if (!x) return;
  const th = String((arah === "masuk" ? x.tglTerima : x.tgl) || _asrHariIni()).slice(0, 4);
  const nama = [arah === "masuk" ? "Agenda " + x.agenda : "", x.nomor, x.perihal].filter(Boolean).join(" ").replace(/[\\/:*?"<>|#%]+/g, "-").slice(0, 140);
  toast(t("asrMengunggah"), "info");
  try {
    const h = await arsipUnggah(file, { jalur: ["14 Arsip Surat", arah === "masuk" ? "Surat Masuk" : "Surat Keluar", th], nama, ket: x.nomor || x.perihal || "", asli: /pdf/.test(file.type) });
    const b = { id: h.id, url: h.url, nama: h.nama, t: new Date().toISOString(), oleh: STATE.guruNama || "" };
    const pot = arah === "masuk" ? { masuk: { [id]: { ...x, berkas: b } } } : src === "bank" ? { berkasBank: { [id]: b } } : { keluar: { [id]: { ...x, batal: undefined, berkas: b } } }; // batal disimpan terpisah (ASR.d.batal)
    if (await asrTulis(pot)) toast(t("asrTerunggah"), "ok");
  } catch (e) { toast(t("asrGagal") + ": " + (e.message || e), "err"); }
}
async function asrUnggahBerkas(arah, src, id) {
  const f = await arsipPilihBerkas("image/*,application/pdf"); if (!f) return;
  await _asrUnggahFile(f, arah, src, id); asrSegarkan();
}
function asrLihatBerkas(arah, src, id) { const x = _asrCariEntri(arah, src, id); if (x && x.berkas) arsipLihat(x.berkas); }

// ── Aksi surat keluar ──
function asrMenuKeluar(src, id) {
  const x = _asrCariEntri("keluar", src, id); if (!x) return;
  const b = (fn, l, kls = "btn-outline") => `<button class="btn ${kls}" onclick="closeModal();${fn}">${_asrE(t(l))}</button>`;
  const ubah = src === "bank" ? b(`rgBukaPengelola('pg-surat')`, "asrBukaBank") : src === "pindahan" ? b(`spdForm('${_asrE(id)}')`, "asrUbah") : b(`asrFormKeluar('${_asrE(id)}')`, "asrUbah");
  openModal(`<h3 class="asr-mono">${_asrE(x.nomor || "")}</h3><p class="asr-ket">${_asrE(x.perihal || "")}</p><div class="asr-menu">
    ${x.batal ? "" : ubah}${x.berkas && !x.batal ? b(`asrUnggahBerkas('keluar','${_asrE(src)}','${_asrE(id)}')`, "asrGantiBerkas") : ""}
    ${b(`asrTandaiBatal('${_asrE(src)}','${_asrE(id)}')`, x.batal ? "asrBatalkanTanda" : "asrTandaiBatal", x.batal ? "btn-accent" : "btn-outline")}<p class="asr-ket">${_asrE(t("asrBatalK"))}</p>
    ${src === "bank" ? `<p class="asr-ket">${_asrE(t("asrBankHapus"))}</p>` : !(typeof isAdmin === "function" && isAdmin()) ? "" : b(`asrHapus('keluar','${_asrE(id)}')`, "asrHapus", "btn-ghost asr-bahaya")}</div>`);
}
// Tandai batal: surat percobaan/duplikat. Nomornya tetap tercatat (tidak dipakai ulang), tapi tidak dihitung sebagai surat keluar.
// Disimpan di kv surat:agenda → batal { "bank:<id>" | "<id agenda>": { t, oleh } }; null = dipulihkan.
async function asrTandaiBatal(src, id) {
  const x = _asrCariEntri("keluar", src, id); if (!x) return;
  const k = src === "bank" ? "bank:" + id : id, jadi = !x.batal;
  if (await asrTulis({ batal: { [k]: jadi ? { t: new Date().toISOString(), oleh: STATE.guruNama || "" } : null } })) {
    toast(brT(jadi ? "asrDitandaiBatal" : "asrDipulihkan", x.nomor || ""), "ok"); asrSegarkan();
  }
}
function asrCetakUlang(src, id) {
  if (src === "bank") { if (typeof sbkCetakUlang === "function") { SBK.d = ASR.bank; sbkCetakUlang(id); } return; }
  const x = ((ASR.d || {}).keluar || {})[id];
  if (x && (x.jenis === "pindahan" || x.jenis === "pindahKeluar") && typeof spdCetakArsip === "function") spdCetakArsip(id);
}
async function asrHapus(arah, id) {
  const x = ((ASR.d || {})[arah] || {})[id]; if (!x) return;
  hapusDenganBatal({
    pesan: _asrE(brT("asrHapusYa", x.nomor || x.agenda || x.perihal || "")),
    jalankan: async () => { await asrTulis({ [arah]: { [id]: null } }); asrSegarkan(); },
    setelah: () => {},
  });
}

// ── Kelola ──
function asrKelola() {
  openModal(`<h3>${_asrE(t("asrKelolaJudul"))}</h3>
    <div class="asr-kelola"><div class="asr-sub">${_asrE(t("asrFormat"))}</div>
      <div class="asr-format asr-mono"><span>001</span>/${asrUnit()}/<span>XII</span>/<span>2026</span></div><p class="asr-ket">${_asrE(t("asrFormatK"))}</p>
      <div class="asr-sub">${_asrE(t("asrUnduh"))}</div><p class="asr-ket">${_asrE(t("asrUnduhK"))}</p>
      <div class="asr-tombol asr-kiri"><button class="btn btn-outline" onclick="asrUnduhExcel()">${_asrE(t("asrUnduh"))}</button>
        ${typeof isAdmin === "function" && isAdmin() && typeof ARSIP_DRIVE_ROOT !== "undefined" ? `<a class="btn btn-ghost" href="${ARSIP_DRIVE_ROOT}" target="_blank" rel="noopener">${_asrE(t("asrFolder"))}</a>` : ""}</div></div>`);
}
function asrUnduhExcel() {
  if (typeof XLSX === "undefined") { toast("Excel", "err"); return; }
  const kel = asrKeluarList().slice().reverse().map((x, i) => ({ No: i + 1, "Nomor Surat": x.nomor || "", Status: x.batal ? "Batal (percobaan/duplikat)" : "Terkirim", Tanggal: x.tgl || "", Perihal: x.perihal || "", Tujuan: x.tujuan || "", Siswa: (x.d && x.d.sNama) || "", Ringkasan: x.ringkas || "", Pindaian: x.berkas ? x.berkas.url || "Ada" : "Belum", "Dicatat oleh": x.oleh || "" }));
  const mas = asrMasukList().slice().reverse().map((x) => ({ "No Agenda": x.agenda || "", "Tanggal Diterima": x.tglTerima || "", "Nomor Surat": x.nomor || "", "Tanggal Surat": x.tglSurat || "", Pengirim: x.pengirim || "", Perihal: x.perihal || "", Sifat: x.sifat || "", Disposisi: x.dispo || "", "Catatan Disposisi": x.dispoCatatan || "", Ringkasan: x.ringkas || "", Pindaian: x.berkas ? x.berkas.url || "Ada" : "Belum", "Dicatat oleh": x.oleh || "" }));
  const wb = XLSX.utils.book_new();
  [[kel, "Surat Keluar"], [mas, "Surat Masuk"]].forEach(([b, n]) => { const ws = XLSX.utils.json_to_sheet(b.length ? b : [{ Keterangan: "(kosong)" }]); Object.keys(ws).forEach((a) => { if (a[0] !== "!" && ws[a].t === "n") { ws[a].t = "s"; ws[a].v = String(ws[a].v); } }); XLSX.utils.book_append_sheet(wb, ws, n); });
  XLSX.writeFile(wb, `Buku Agenda Surat PKBM Al Umm ${_asrHariIni()}.xlsx`);
}

// ── Gaya ──
function _asrGaya() {
  if (qs("asr-gaya")) return;
  const s = document.createElement("style"); s.id = "asr-gaya";
  s.textContent = `.asr .asr-alat{display:flex;flex-direction:row;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px}
.asr .asr-alat .bd-pl{flex:none}.asr .asr-alat .bd-pl b{font-variant-numeric:tabular-nums;opacity:.75;margin-inline-start:2px}
.asr-cari{flex:1 1 240px;position:relative;display:flex;align-items:center}.asr-cari svg{position:absolute;inset-inline-start:11px;width:17px;height:17px;fill:none;stroke:var(--text-secondary);stroke-width:2;stroke-linecap:round;pointer-events:none}
.asr-cari .input{padding-inline-start:36px;width:100%}
.asr-mono{font-variant-numeric:tabular-nums;letter-spacing:.2px;direction:ltr;unicode-bidi:isolate}[dir=rtl] .asr-nomor,[dir=rtl] .asr-nomor-besar{text-align:right}.asr-no small{direction:ltr;unicode-bidi:isolate}
.asr .asr-wadah{padding:6px 14px 12px}
.asr-hasil{font-size:12px;font-weight:700;color:var(--accent);padding:8px 2px 0}
.asr-bln{margin:12px 2px 6px;font:700 13px var(--tl-serif);color:var(--text-secondary);display:flex;align-items:center;gap:8px}.asr-bln::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--emas),transparent)}
.asr-batal{opacity:.62;background:color-mix(in srgb,var(--bad) 4%,var(--surface))}.asr-batal .asr-nomor,.asr-batal .asr-no b{text-decoration:line-through;text-decoration-color:var(--bad)}
.asr-b{display:grid;grid-template-columns:62px 1fr auto auto;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--border-soft);border-radius:14px;background:var(--surface);box-shadow:var(--tl-shadow-sm);margin-bottom:8px}
.asr-no{display:flex;flex-direction:column;align-items:center;justify-content:center;height:54px;border-radius:12px;color:#fff;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(160deg,var(--accent),var(--p-deeper));background-size:56px,auto;box-shadow:inset 0 -2px 0 var(--emas)}
.asr-no b{font:800 19px/1 "Plus Jakarta Sans",sans-serif;font-variant-numeric:tabular-nums}.asr-no small{font-size:10.5px;opacity:.85;margin-top:3px;white-space:nowrap}
.asr-m .asr-no{background-image:var(--tl-pola),linear-gradient(160deg,var(--emas),var(--emas-tua))}
.asr-isi{min-width:0;line-height:1.4}.asr-isi b{font-size:13.5px}.asr-isi small{display:block;color:var(--text-secondary);font-size:12px;margin-top:2px}
.asr-nomor{font-size:12px;font-weight:700;color:var(--accent)}.asr-siswa{font-size:12.5px;color:var(--text-primary);font-weight:600}
.asr-st{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.asr-tb{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.asr-opsi-l{display:grid;gap:10px}.asr-opsi{display:flex;align-items:center;gap:12px;text-align:start;padding:12px;border:1px solid var(--border-soft);border-radius:14px;background:var(--surface);box-shadow:var(--tl-shadow-sm);cursor:pointer;font:inherit;color:var(--text-primary)}
.asr-opsi:hover{border-color:var(--accent)}.asr-opsi .bd-ik3 img{width:46px;height:46px}.asr-opsi b{display:block;font-size:14px}.asr-opsi small{color:var(--text-secondary);font-size:12px}
.asr-form{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.asr-penuh{grid-column:1/-1}.asr-form textarea{resize:vertical}
.asr-nomor-besar{font:800 16px "Plus Jakarta Sans",sans-serif;color:var(--accent);background:var(--accent-soft);border:1px dashed rgba(var(--accent-rgb),.4);border-radius:10px;padding:8px 12px}
.asr-sp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent) 7%,var(--surface));border:1px solid var(--border-soft);font-size:13px}
.asr-jn{margin-inline-end:4px;font-weight:700}
.asr-ket{font-size:12px;color:var(--text-secondary);margin:4px 0 0}.asr-tombol{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap}.asr-tombol.asr-kiri{justify-content:flex-start;margin-top:6px}
.asr-menu{display:grid;gap:8px;margin-top:10px}.asr-bahaya{color:var(--bad)!important}
.asr-sub{font:700 14px var(--tl-serif);margin:14px 0 4px}.asr-sub:first-child{margin-top:0}
.asr-format{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-weight:800;font-size:14px;background:var(--nl);border-radius:12px;padding:10px 12px}.asr-format span{background:var(--emas-soft);color:var(--emas-tua);border-radius:8px;padding:2px 8px}
.asr-kd-l{display:grid;gap:6px;margin-top:8px}.asr-kd{display:grid;grid-template-columns:1fr 120px;align-items:center;gap:10px;font-size:13px}
@media(max-width:860px){.asr .asr-alat{gap:8px}.asr .asr-alat .bd-pl{flex:1 1 100%}.asr .asr-alat .btn{flex:1;min-height:44px}
.asr-b{grid-template-columns:54px 1fr;gap:10px}.asr-st{grid-column:2;flex-direction:row;justify-content:flex-start;flex-wrap:wrap}.asr-tb{grid-column:1/-1;justify-content:stretch}.asr-tb .btn{flex:1;min-height:44px}.asr-tb .asr-lain{flex:0 0 48px}
.asr-batal{grid-template-columns:54px 1fr auto}.asr-batal .asr-tb{grid-column:3;grid-row:1/span 2;align-self:start}.asr-batal .asr-st{grid-column:2}.asr-batal .asr-tb .btn{flex:0 0 auto}
.asr-form{grid-template-columns:1fr}.asr-tombol .btn{flex:1;min-height:44px}.asr-kd{grid-template-columns:1fr 100px}}`;
  document.head.appendChild(s);
}

// ── Pemasangan ──
(function asrPasang() {
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-arsip-surat")) PG_MODUL_SIAP.push("pg-arsip-surat");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-arsip-surat") return asrBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof renderSidebar === "function") {
    const asliSb = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asliSb.apply(this, arguments);
      try {
        if (typeof RG === "undefined" || !RG.siap || asrDiPkbm() || !asrBoleh()) return h;
        const nav = qs("nav-list"); if (!nav || nav.querySelector("[data-key=\"pg-arsip-surat\"]")) return h;
        const el = document.createElement("div");
        el.className = "nav-item" + (STATE.currentPage === "pg-arsip-surat" ? " active" : ""); el.dataset.key = "pg-arsip-surat";
        el.innerHTML = `${typeof rgSvg === "function" ? rgSvg("pg-arsip-surat") : ""}<span>${_asrE(t("smM_pg-arsip-surat"))}</span>`; el.onclick = () => asrBuka();
        const balik = nav.querySelector(".rg-balik"); if (balik) balik.before(el); else nav.appendChild(el);
      } catch (e) { console.warn("Menu Arsip Surat:", e); }
      return h;
    };
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-arsip-surat" && ASR.d && ASR.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("asrJudul"); asrGambar(); }
      return h;
    };
  }
})();
