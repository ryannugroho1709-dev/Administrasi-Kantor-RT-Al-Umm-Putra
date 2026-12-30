// ============================================================
//  SURAT MENYURAT (Ruang Pengelola) — Surat Rekening Bank Kalsel Barabai
//  Dua surat berkop yang siap dicetak + daftar syarat sebagai catatan:
//   • Pembukaan Rekening Tabungan Sekolah Swasta (rekening baru atas nama lembaga)
//   • Perubahan Spesimen (dipakai saat pergantian Kepala PKBM dan/atau Bendahara)
//  Syarat disalin dari lembar syarat Bank Kalsel Barabai (foto dari Bendahara, 28 Des 2026).
//  Data isian & centang syarat disimpan di kv "surat:bank" ruang Pengelola.
//  Isi surat memakai bahasa Indonesia (dokumen resmi); tampilan layar 3 bahasa.
// ============================================================
Object.assign(I18N.id, {
  sbkJudul: "Surat Menyurat", sbkSub: "Dokumen lembaga, surat ke Bank Kalsel Barabai siap cetak, dan arsip surat keluar",
  sbkPilih: "Mana yang dipakai?", sbkPakaiBuka: "Belum punya rekening atas nama lembaga", sbkPakaiSpes: "Ganti Kepala PKBM dan/atau Bendahara",
  sbkPakaiBukaK: "Pakai surat Pembukaan Rekening Sekolah Swasta.", sbkPakaiSpesK: "Pakai surat Perubahan Spesimen. Rekening lama tetap dipakai, hanya tanda tangan pemegangnya yang diganti.",
  sbkBuka: "Pembukaan Rekening Sekolah Swasta", sbkSpes: "Perubahan Spesimen", sbkSyarat: "Syarat yang dibawa ke bank",
  sbkSiap: "siap", sbkCetak: "Isi & Cetak Surat", sbkSimpan: "Simpan", sbkTersimpan: "Tersimpan", sbkGagal: "Gagal menyimpan",
  sbkReset: "Kosongkan centang", sbkMemuat: "Memuat surat…",
  sbkNomor: "Nomor surat", sbkTanggal: "Tanggal surat", sbkKepala: "Kepala PKBM", sbkBendahara: "Bendahara", sbkKepalaLama: "Kepala PKBM lama",
  sbkBendaharaLama: "Bendahara lama", sbkNoRek: "Nomor rekening", sbkSkKepala: "Nomor SK Kepala PKBM", sbkSkBend: "Nomor SK Bendahara", sbkNpwp: "NPWP lembaga",
  sbkYangGanti: "Yang diganti", sbkGantiKepala: "Kepala PKBM", sbkGantiBend: "Bendahara", sbkGantiDua: "Keduanya", sbkKertas: "Kertas", sbkMeterai: "Kotak meterai 10.000",
  sbkKop: "Kop surat", sbkLembaga: "Nama lembaga", sbkIzin: "Izin operasional", sbkAlamat: "Alamat", sbkAlamat2: "Baris alamat ke-2",
  sbkWifi: "Balik Nama IndiHome", sbkPakaiWifi: "Ganti pemilik akun WiFi IndiHome", sbkPakaiWifiK: "Surat ke Telkom saat pengurus berganti. Nomor IndiHome lembaga tersimpan.",
  sbkWifiNo: "Nomor pelanggan", sbkWifiLokasi: "Lokasi (mis. Kantor)", sbkWifiLamaBaris: "Atas nama lama (bila beda)", sbkWifiLama: "Atas nama lama", sbkWifiBaru: "Atas nama baru",
  sbkWifiDaftar: "Nomor IndiHome lembaga", sbkWifiTambah: "Tambah Nomor", sbkWifiK: "Nomor yang diisi tersimpan untuk surat berikutnya.", sbkWifiKosong: "Isi minimal satu nomor pelanggan IndiHome",
  sbkModePerbaiki: "Memperbaiki surat {0}", sbkPerbaikiK: "Perbaikan memakai nomor yang sama dan menggantikan surat lama di arsip, jadi tidak ada surat kembar.",
  sbkSuratBaru: "Buat Surat Baru", sbkNomorTetap: "Nomor tetap sama karena surat ini sedang diperbaiki.", sbkCetakPerbaikan: "Simpan Perbaikan & Cetak", sbkUbah: "Ubah", sbkDiperbaiki: "diperbaiki",
  sbkNpwpJudul: "NPWP Yayasan", sbkNpwpSalin: "Salin NPWP", sbkNpwpTersalin: "NPWP disalin", sbkNpwpKpp: "Terdaftar di",
  sbkRekJudul: "Rekening Lembaga", sbkRekAtas: "Atas nama", sbkRekSalin: "Salin Nomor", sbkRekTersalin: "Nomor rekening disalin",
  sbkPopup: "Izinkan jendela baru (pop-up) untuk mencetak", sbkKurang: "Isi dulu: ", sbkBolehKosong: "Kosongkan bila belum ada; isi tangan setelah dicetak.",
  sbkHanya: "Surat Rekening Bank hanya untuk Admin dan pengurus Pengelola.",
  sbkNpsn: "NPSN",
  sbkStruktur: "Cetak Struktur",
  sbkBerizin: "Lembaga Berizin Resmi", sbkDokumen: "Dokumen Lembaga", sbkIzinJudul: "Izin Operasional", sbkIzinNo: "Nomor", sbkIzinTerbit: "Diterbitkan",
  sbkIzinOleh: "Penerbit", sbkIzinBerdiri: "Didirikan", sbkIzinPeny: "Penyelenggara", sbkIzinBerlaku: "Masa berlaku", sbkIzinAktif: "Berlaku", sbkIzinTetap: "Sampai adanya pencabutan izin", sbkIzinTetapK: "Berlaku tanpa batas waktu",
  sbkIzinHabis: "Masa berlaku habis", sbkIzinHabisK: "Masa berlaku izin ini sudah lewat. Bank bisa meminta izin yang masih berlaku; tanyakan perpanjangannya ke Dinas Pendidikan HST.",
  sbkLihat: "Lihat Berkas", sbkUnggah: "Unggah Berkas", sbkGantiBerkas: "Ganti Berkas", sbkBelumBerkas: "Berkas pindaian belum diunggah",
  sbkMengunggah: "Mengunggah berkas…", sbkTerunggah: "Berkas tersimpan di Arsip",
  sbkSkJudul: "SK Pengelola", sbkSkTerbaru: "Terbaru", sbkSkDitetapkan: "Ditetapkan", sbkSkMulai: "Berlaku mulai", sbkSkOleh: "Ditetapkan oleh",
  sbkSkSusunan: "Susunan pengelola", sbkSkRiwayat: "Riwayat SK", sbkSkTambah: "Tambah SK Baru", sbkSkSebelum: "SK sebelumnya", sbkSkNomor: "Nomor SK",
  sbkSkSusunanK: "Satu baris satu orang, contoh: Ryan Nugroho — Kepala PKBM", sbkSkDipakai: "Nomor SK terbaru otomatis dipakai di surat bank.", sbkSkBerkas: "Berkas SK (PDF atau foto)",
  sbkSkKurang: "Isi nomor SK dan tanggal ditetapkan", sbkSkBelum: "Belum ada SK Pengelola",
  sbkArsip: "Arsip Surat Keluar", sbkArsipKosong: "Belum ada surat keluar. Setiap surat yang dicetak dari halaman ini tersimpan di sini otomatis.",
  sbkCetakUlang: "Cetak Ulang", sbkNomorOtomatis: "Nomor dibuat otomatis dari arsip, boleh diubah.", sbkPerihal: "Perihal", sbkOleh: "Oleh", sbkHapus: "Hapus",
  sbkHapusTanya: "Hapus surat ini dari arsip?", sbkTerhapus: "Surat dihapus dari arsip", sbkSurat: "surat",
});
Object.assign(I18N.en, {
  sbkJudul: "Correspondence", sbkSub: "Institution documents, printable letters to Bank Kalsel Barabai, and the outgoing letters archive",
  sbkPilih: "Which one to use?", sbkPakaiBuka: "No account in the institution's name yet", sbkPakaiSpes: "Change of PKBM Head and/or Treasurer",
  sbkPakaiBukaK: "Use the Private School Account Opening letter.", sbkPakaiSpesK: "Use the Specimen Change letter. The account stays the same; only the signatories change.",
  sbkBuka: "Private School Account Opening", sbkSpes: "Specimen Signature Change", sbkSyarat: "Documents to bring to the bank",
  sbkSiap: "ready", sbkCetak: "Fill in & Print", sbkSimpan: "Save", sbkTersimpan: "Saved", sbkGagal: "Failed to save",
  sbkReset: "Clear ticks", sbkMemuat: "Loading letters…",
  sbkNomor: "Letter number", sbkTanggal: "Letter date", sbkKepala: "PKBM Head", sbkBendahara: "Treasurer", sbkKepalaLama: "Previous PKBM Head",
  sbkBendaharaLama: "Previous Treasurer", sbkNoRek: "Account number", sbkSkKepala: "PKBM Head decree no.", sbkSkBend: "Treasurer decree no.", sbkNpwp: "Institution tax ID (NPWP)",
  sbkYangGanti: "Being replaced", sbkGantiKepala: "PKBM Head", sbkGantiBend: "Treasurer", sbkGantiDua: "Both", sbkKertas: "Paper", sbkMeterai: "Stamp duty box (10,000)",
  sbkKop: "Letterhead", sbkLembaga: "Institution name", sbkIzin: "Operating permit", sbkAlamat: "Address", sbkAlamat2: "Address line 2",
  sbkWifi: "IndiHome Name Transfer", sbkPakaiWifi: "Change the IndiHome WiFi account holder", sbkPakaiWifiK: "Letter to Telkom when management changes. The institution's IndiHome numbers are saved.",
  sbkWifiNo: "Customer number", sbkWifiLokasi: "Location (e.g. Office)", sbkWifiLamaBaris: "Previous holder (if different)", sbkWifiLama: "Previous holder", sbkWifiBaru: "New holder",
  sbkWifiDaftar: "Institution IndiHome numbers", sbkWifiTambah: "Add Number", sbkWifiK: "Numbers entered are saved for the next letter.", sbkWifiKosong: "Enter at least one IndiHome customer number",
  sbkModePerbaiki: "Correcting letter {0}", sbkPerbaikiK: "A correction keeps the same number and replaces the old letter in the archive, so there are no duplicates.",
  sbkSuratBaru: "Create New Letter", sbkNomorTetap: "The number stays the same because this letter is being corrected.", sbkCetakPerbaikan: "Save Correction & Print", sbkUbah: "Edit", sbkDiperbaiki: "corrected",
  sbkNpwpJudul: "Foundation Tax ID (NPWP)", sbkNpwpSalin: "Copy NPWP", sbkNpwpTersalin: "NPWP copied", sbkNpwpKpp: "Registered at",
  sbkRekJudul: "Institution Account", sbkRekAtas: "Account name", sbkRekSalin: "Copy Number", sbkRekTersalin: "Account number copied",
  sbkPopup: "Allow pop-up windows to print", sbkKurang: "Please fill in: ", sbkBolehKosong: "Leave blank if not available yet; write it by hand after printing.",
  sbkHanya: "Bank Account Letters are for Admin and Management staff only.",
  sbkNpsn: "NPSN (school ID)",
  sbkStruktur: "Print Chart",
  sbkBerizin: "Officially Licensed Institution", sbkDokumen: "Institution Documents", sbkIzinJudul: "Operating Permit", sbkIzinNo: "Number", sbkIzinTerbit: "Issued",
  sbkIzinOleh: "Issuer", sbkIzinBerdiri: "Founded", sbkIzinPeny: "Organizer", sbkIzinBerlaku: "Validity", sbkIzinAktif: "Valid", sbkIzinTetap: "Until the permit is revoked", sbkIzinTetapK: "No expiry date",
  sbkIzinHabis: "Expired", sbkIzinHabisK: "This permit's validity period has passed. The bank may ask for a valid permit; ask the HST Education Office about renewal.",
  sbkLihat: "View File", sbkUnggah: "Upload File", sbkGantiBerkas: "Replace File", sbkBelumBerkas: "Scanned file not uploaded yet",
  sbkMengunggah: "Uploading file…", sbkTerunggah: "File saved to Archive",
  sbkSkJudul: "Management Decree", sbkSkTerbaru: "Latest", sbkSkDitetapkan: "Issued", sbkSkMulai: "Effective from", sbkSkOleh: "Issued by",
  sbkSkSusunan: "Management team", sbkSkRiwayat: "Decree History", sbkSkTambah: "Add New Decree", sbkSkSebelum: "Previous decree", sbkSkNomor: "Decree number",
  sbkSkSusunanK: "One person per line, e.g.: Ryan Nugroho — Kepala PKBM", sbkSkDipakai: "The latest decree number is used automatically in bank letters.", sbkSkBerkas: "Decree file (PDF or photo)",
  sbkSkKurang: "Fill in the decree number and issue date", sbkSkBelum: "No management decree yet",
  sbkArsip: "Outgoing Letters Archive", sbkArsipKosong: "No outgoing letters yet. Every letter printed from this page is saved here automatically.",
  sbkCetakUlang: "Reprint", sbkNomorOtomatis: "Number generated from the archive; you may change it.", sbkPerihal: "Subject", sbkOleh: "By", sbkHapus: "Delete",
  sbkHapusTanya: "Delete this letter from the archive?", sbkTerhapus: "Letter deleted from archive", sbkSurat: "letters",
});
Object.assign(I18N.ar, {
  sbkJudul: "المراسلات", sbkSub: "وثائق المؤسسة، ورسائل جاهزة للطباعة إلى بنك كالسل باراباي، وأرشيف الرسائل الصادرة",
  sbkPilih: "أيّها يُستخدم؟", sbkPakaiBuka: "لا يوجد حساب باسم المؤسسة بعد", sbkPakaiSpes: "تغيير رئيس المركز و/أو أمين الصندوق",
  sbkPakaiBukaK: "استخدم رسالة فتح حساب المدرسة الأهلية.", sbkPakaiSpesK: "استخدم رسالة تغيير نموذج التوقيع. يبقى الحساب نفسه، ويتغيّر الموقّعون فقط.",
  sbkBuka: "فتح حساب مدرسة أهلية", sbkSpes: "تغيير نموذج التوقيع", sbkSyarat: "المستندات المطلوبة للبنك",
  sbkSiap: "جاهز", sbkCetak: "تعبئة وطباعة", sbkSimpan: "حفظ", sbkTersimpan: "تم الحفظ", sbkGagal: "فشل الحفظ",
  sbkReset: "مسح العلامات", sbkMemuat: "جارٍ تحميل الرسائل…",
  sbkNomor: "رقم الرسالة", sbkTanggal: "تاريخ الرسالة", sbkKepala: "رئيس المركز", sbkBendahara: "أمين الصندوق", sbkKepalaLama: "رئيس المركز السابق",
  sbkBendaharaLama: "أمين الصندوق السابق", sbkNoRek: "رقم الحساب", sbkSkKepala: "رقم قرار رئيس المركز", sbkSkBend: "رقم قرار أمين الصندوق", sbkNpwp: "الرقم الضريبي للمؤسسة",
  sbkYangGanti: "المُستبدَل", sbkGantiKepala: "رئيس المركز", sbkGantiBend: "أمين الصندوق", sbkGantiDua: "كلاهما", sbkKertas: "الورق", sbkMeterai: "مربع الطابع (10.000)",
  sbkKop: "الترويسة", sbkLembaga: "اسم المؤسسة", sbkIzin: "ترخيص التشغيل", sbkAlamat: "العنوان", sbkAlamat2: "سطر العنوان الثاني",
  sbkWifi: "نقل ملكية IndiHome", sbkPakaiWifi: "تغيير صاحب حساب واي فاي IndiHome", sbkPakaiWifiK: "رسالة إلى تيلكوم عند تغيّر الإدارة. أرقام IndiHome الخاصة بالمؤسسة محفوظة.",
  sbkWifiNo: "رقم المشترك", sbkWifiLokasi: "الموقع (مثل: المكتب)", sbkWifiLamaBaris: "الاسم السابق (إن اختلف)", sbkWifiLama: "الاسم السابق", sbkWifiBaru: "الاسم الجديد",
  sbkWifiDaftar: "أرقام IndiHome للمؤسسة", sbkWifiTambah: "إضافة رقم", sbkWifiK: "تُحفظ الأرقام المدخلة للرسالة القادمة.", sbkWifiKosong: "أدخل رقم مشترك IndiHome واحدًا على الأقل",
  sbkModePerbaiki: "تصحيح الرسالة {0}", sbkPerbaikiK: "التصحيح يحتفظ بالرقم نفسه ويحلّ محل الرسالة القديمة في الأرشيف، فلا تتكرر الرسائل.",
  sbkSuratBaru: "إنشاء رسالة جديدة", sbkNomorTetap: "يبقى الرقم نفسه لأن هذه الرسالة قيد التصحيح.", sbkCetakPerbaikan: "حفظ التصحيح والطباعة", sbkUbah: "تعديل", sbkDiperbaiki: "مُصحَّحة",
  sbkNpwpJudul: "الرقم الضريبي للمؤسسة (NPWP)", sbkNpwpSalin: "نسخ الرقم الضريبي", sbkNpwpTersalin: "نُسخ الرقم الضريبي", sbkNpwpKpp: "مسجّل في",
  sbkRekJudul: "حساب المؤسسة", sbkRekAtas: "باسم", sbkRekSalin: "نسخ الرقم", sbkRekTersalin: "نُسخ رقم الحساب",
  sbkPopup: "اسمح بالنوافذ المنبثقة للطباعة", sbkKurang: "يرجى تعبئة: ", sbkBolehKosong: "اتركه فارغًا إن لم يتوفر بعد، واكتبه باليد بعد الطباعة.",
  sbkHanya: "رسائل الحساب البنكي للمسؤول وطاقم الإدارة فقط.",
  sbkNpsn: "الرقم الوطني للمدرسة (NPSN)",
  sbkStruktur: "طباعة الهيكل",
  sbkBerizin: "مؤسسة مرخّصة رسميًا", sbkDokumen: "وثائق المؤسسة", sbkIzinJudul: "ترخيص التشغيل", sbkIzinNo: "الرقم", sbkIzinTerbit: "تاريخ الإصدار",
  sbkIzinOleh: "جهة الإصدار", sbkIzinBerdiri: "تاريخ التأسيس", sbkIzinPeny: "الجهة المشرفة", sbkIzinBerlaku: "مدة الصلاحية", sbkIzinAktif: "ساري", sbkIzinTetap: "إلى أن يُلغى الترخيص", sbkIzinTetapK: "صالح دون حدّ زمني",
  sbkIzinHabis: "منتهي الصلاحية", sbkIzinHabisK: "انتهت مدة صلاحية هذا الترخيص. قد يطلب البنك ترخيصًا ساريًا؛ اسأل مكتب التعليم في هولو سونغاي تنغاه عن التجديد.",
  sbkLihat: "عرض الملف", sbkUnggah: "رفع الملف", sbkGantiBerkas: "استبدال الملف", sbkBelumBerkas: "لم يُرفع الملف الممسوح بعد",
  sbkMengunggah: "جارٍ رفع الملف…", sbkTerunggah: "حُفظ الملف في الأرشيف",
  sbkSkJudul: "قرار تعيين الإدارة", sbkSkTerbaru: "الأحدث", sbkSkDitetapkan: "تاريخ الإصدار", sbkSkMulai: "يسري من", sbkSkOleh: "أصدره",
  sbkSkSusunan: "أعضاء الإدارة", sbkSkRiwayat: "سجل القرارات", sbkSkTambah: "إضافة قرار جديد", sbkSkSebelum: "القرار السابق", sbkSkNomor: "رقم القرار",
  sbkSkSusunanK: "شخص واحد في كل سطر، مثل: Ryan Nugroho — Kepala PKBM", sbkSkDipakai: "يُستخدم رقم أحدث قرار تلقائيًا في رسائل البنك.", sbkSkBerkas: "ملف القرار (PDF أو صورة)",
  sbkSkKurang: "اكتب رقم القرار وتاريخ إصداره", sbkSkBelum: "لا يوجد قرار تعيين بعد",
  sbkArsip: "أرشيف الرسائل الصادرة", sbkArsipKosong: "لا توجد رسائل صادرة بعد. كل رسالة تُطبع من هذه الصفحة تُحفظ هنا تلقائيًا.",
  sbkCetakUlang: "إعادة الطباعة", sbkNomorOtomatis: "الرقم مولَّد تلقائيًا من الأرشيف، ويمكن تعديله.", sbkPerihal: "الموضوع", sbkOleh: "بواسطة", sbkHapus: "حذف",
  sbkHapusTanya: "حذف هذه الرسالة من الأرشيف؟", sbkTerhapus: "حُذفت الرسالة من الأرشيف", sbkSurat: "رسائل",
});

// syarat (teks asli dari lembar bank; dokumen resmi tetap bahasa Indonesia)
const SBK_SYARAT = {
  buka: [
    "Copy KTP Kepala PKBM", "Copy KTP Bendahara",
    "Surat permohonan pembukaan rekening organisasi atas nama organisasi (pakai kop surat), ditujukan kepada Yth. Kepala Cabang Bank Kalsel Barabai",
    "Copy SK penunjukan Ketua / Kepala PKBM", "Copy SK penunjukan Bendahara", "Copy NPWP organisasi / bawa meterai Rp10.000 1 lembar",
    "Struktur organisasi", "Copy akte pendiri / notaris", "Copy izin operasional / notaris", "Stempel lembaga",
  ],
  spes: [
    "Copy KTP Kepala PKBM", "Copy KTP Bendahara",
    "Surat permohonan perubahan spesimen atas nama Bendahara / Kepala PKBM (pakai kop surat), ditujukan kepada Yth. Kepala Cabang Bank Kalsel Barabai",
    "Copy SK penunjukan Kepala PKBM (bila SK belum keluar, bawa surat undangan pelantikan)", "Copy SK penunjukan Bendahara", "Copy NPWP sekolah", "Stempel lembaga",
    "Khusus sekolah swasta: copy akte pendiri", "Khusus sekolah swasta: copy izin operasional",
  ],
};
const SBK_SURAT = { buka: 2, spes: 2 }; // nomor syarat (0-based) yang dibuat aplikasi ini
const SBK = { d: null, form: null };
const _sbkE = (s) => escapeHtml(s == null ? "" : String(s));
const _sbkKunci = "surat:bank";
const _sbkBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof rgAkses === "function" && rgAkses("Pg") === "U");
// Kepala PKBM & Bendahara diambil dari data Pengelola (sama dengan menu Kantor: jabatan Kepala PKBM, Bendahara BOSP
// "bosp:bendahara"), BUKAN dari pengaturan ruang jenjang yang sedang aktif.
const _sbkNamaPeran = (k) => { const id = ((typeof KT !== "undefined" && KT.peran) || {})[k]?.[0]; const g = id && (KT.guru || []).find((x) => x.id === id); return (g && g.nama) || ""; };
function _sbkBawaan() {
  const kp = typeof _bspKepalaPkbm === "function" ? _bspKepalaPkbm() : null, K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {};
  return {
    lembaga: K.lembaga || "PKBM AL UMM BARABAI", izin: K.izin || "", npsn: K.npsn || "", alamat: K.alamat || "", alamat2: K.alamat2 || "",
    kepala: _sbkNamaPeran("kepala") || (kp && kp.nama) || "", bendahara: _sbkNamaPeran("bendahara"), kertas: "A4", meterai: true, ganti: "dua", wifiBaru: K.lembaga || "PKBM AL UMM BARABAI",
    norek: SBK_REKENING.nomor, npwp: SBK_NPWP.nomor, skKepala: _sbkSkJabatan(/kepala/i), skBend: _sbkSkJabatan(/bendahara/i),
  };
}
const _sbkIsi = () => { const s = { ...((SBK.d || {}).isi || {}) }; Object.keys(s).forEach((k) => { if (s[k] == null || s[k] === "") delete s[k]; }); return { ..._sbkBawaan(), ...s }; };
// nama yang sama dengan data Pengelola tidak disimpan, supaya ikut berubah saat pengurus berganti
function _sbkBersih(o) { const b = _sbkBawaan(), x = { ...o }; ["kepala", "bendahara", "skKepala", "skBend", "norek", "npwp"].forEach((k) => { if (k in x && (!x[k] || x[k] === b[k])) x[k] = null; }); return x; }
async function _sbkMuatPengurus() { if (typeof _ktMuatStaf === "function" && !(KT.guru || []).length) { try { await _ktMuatStaf(); } catch (e) { console.warn("Pengurus PKBM:", e); } } }

// ── Halaman ──
async function sbkBuka() {
  if (!_sbkBoleh()) { toast(t("sbkHanya"), "warn"); return; }
  const sec = _rgBukaHal("pg-surat", t("sbkJudul"), typeof loadingHTML === "function" ? loadingHTML(t("sbkMemuat")) : `<div class="card">${_sbkE(t("sbkMemuat"))}</div>`);
  try {
    const [r] = await Promise.all([supa.from("kuliah_pengaturan").select("nilai").eq("kunci", _sbkKunci).maybeSingle(), _sbkMuatPengurus(), typeof asrMuat === "function" ? asrMuat().catch(() => null) : null]);
    if (r.error) throw r.error;
    SBK.d = (r.data && r.data.nilai) || {};
  } catch (e) { sec.innerHTML = `<div class="card empty-state">${_sbkE(t("sbkGagal"))}: ${_sbkE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="sbkBuka()">↻</button></div>`; return; }
  _sbkGaya(); sbkGambar();
}
function sbkGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-surat") return;
  SBK.bhs = STATE.lang;
  const kartu = (j, img) => {
    const L = SBK_SYARAT[j], c = ((SBK.d || {}).cek || {})[j] || {}, n = L.filter((_, i) => c[i]).length, p = Math.round((n / L.length) * 100);
    return `<section class="bd-kt3 sbk-k6">
      <div class="bd-hd"><span class="bd-ik3 sbk-ik"><img src="assets/beranda/${img}.webp" alt=""></span><h2>${_sbkE(t(j === "buka" ? "sbkBuka" : "sbkSpes"))}</h2>
        <span class="bd-cp ${n === L.length ? "" : "bd-jr"}">${n}/${L.length} ${_sbkE(t("sbkSiap"))}</span></div>
      <span class="bd-tr" aria-hidden="true"><i style="width:${p}%"></i></span>
      <div class="sbk-sub">${_sbkE(t("sbkSyarat"))}</div>
      <ol class="sbk-syarat">${L.map((s, i) => `<li><label><input type="checkbox" ${c[i] ? "checked" : ""} onchange="sbkCentang('${j}',${i},this.checked)"><span>${_sbkE(s)}${SBK_SURAT[j] === i ? ` <b class="sbk-dibuat">✉ ${_sbkE(t("sbkCetak"))}</b>` : ""}${/izin operasional/i.test(s) ? ` <button type="button" class="sbk-dibuat sbk-ke" onclick="event.preventDefault();sbkLihatIzin()">${_sbkE(t("sbkLihat"))}</button>` : /SK penunjukan/i.test(s) ? ` <button type="button" class="sbk-dibuat sbk-ke" onclick="event.preventDefault();sbkLihatSk()">${_sbkE(t("sbkLihat"))}</button>` : ""}${j === "buka" && i === 6 && typeof spbBuka === "function" ? ` <button type="button" class="sbk-dibuat sbk-ke" onclick="event.preventDefault();event.stopPropagation();spbBuka()">${_sbkE(t("sbkStruktur"))}</button>` : ""}</span></label></li>`).join("")}</ol>
      <div class="sbk-aksi"><button class="btn btn-accent" onclick="sbkForm('${j}')">${_sbkE(t("sbkCetak"))}</button>
        ${n ? `<button class="btn btn-ghost btn-sm" onclick="sbkKosongkan('${j}')">${_sbkE(t("sbkReset"))}</button>` : ""}</div>
    </section>`;
  };
  sec.innerHTML = `<div class="bd sbk">
    <section class="bd-kt3 bd-k12 sbk-hero"><div class="sbk-hero-isi"><span class="bd-ik3"><img src="assets/beranda/amplop.webp" alt=""></span>
      <div><h2>${_sbkE(t("sbkJudul"))}</h2><p>${_sbkE(t("sbkSub"))}</p></div>${_sbkSegel()}</div><div class="sbk-kartu2">${sbkKartuRekening()}${sbkKartuNpwp()}</div></section>
    <section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${_sbkE(t("sbkPilih"))}</h2></div>
      <div class="sbk-pilih">
        <button class="sbk-opsi" onclick="sbkForm('spes')"><span class="bd-ik3"><img src="assets/beranda/tukar.webp" alt=""></span><span><b>${_sbkE(t("sbkPakaiSpes"))}</b><small>${_sbkE(t("sbkPakaiSpesK"))}</small></span><em class="bd-cp">${_sbkE(t("sbkSpes"))}</em></button>
        <button class="sbk-opsi" onclick="sbkForm('wifi')"><span class="bd-ik3"><img src="assets/beranda/lonceng.webp" alt=""></span><span><b>${_sbkE(t("sbkPakaiWifi"))}</b><small>${_sbkE(t("sbkPakaiWifiK"))}</small></span><em class="bd-cp">${_sbkE(t("sbkWifi"))}</em></button>
        ${typeof spdForm === "function" ? `<button class="sbk-opsi" onclick="spdForm()"><span class="bd-ik3"><img src="assets/beranda/topi.webp" alt=""></span><span><b>${_sbkE(t("asrJPindahan"))}</b><small>${_sbkE(t("asrJPindahanK"))}</small></span><em class="bd-cp">${_sbkE(t("asrSumberPindahan"))}</em></button>` : ""}
        <button class="sbk-opsi" onclick="sbkForm('buka')"><span class="bd-ik3"><img src="assets/beranda/kartu.webp" alt=""></span><span><b>${_sbkE(t("sbkPakaiBuka"))}</b><small>${_sbkE(t("sbkPakaiBukaK"))}</small></span><em class="bd-cp">${_sbkE(t("sbkBuka"))}</em></button>
      </div></section>
    ${_sbkKartuIzin()}${_sbkKartuSk()}
    ${kartu("spes", "tukar")}${kartu("buka", "kartu")}
    ${_sbkKartuArsip()}
  </div>`;
}
async function _sbkTulis(pot) {
  try { const n = await _kvGabung(_sbkKunci, pot); SBK.d = n && Object.keys(n).length ? n : { ...(SBK.d || {}), ...pot }; return true; }
  catch (e) { toast(t("sbkGagal") + ": " + (e.message || e), "err"); return false; }
}
async function sbkCentang(j, i, v) {
  const c = { ...(((SBK.d || {}).cek || {})[j] || {}), [i]: v };
  if (await _sbkTulis({ cek: { ...((SBK.d || {}).cek || {}), [j]: c } })) sbkGambar();
}
async function sbkKosongkan(j) { if (await _sbkTulis({ cek: { ...((SBK.d || {}).cek || {}), [j]: {} } })) sbkGambar(); }

// ── Isian surat ──
// Surat yang sudah dicetak bisa DIPERBAIKI: nomor & baris arsipnya tetap, tidak menambah arsip baru.
// Membuka formulir jenis yang sama dalam 30 hari terakhir otomatis memperbaiki surat terakhir; "Buat Surat Baru" memberi nomor berikutnya.
const _sbkJudulJenis = (j) => t({ buka: "sbkBuka", spes: "sbkSpes", wifi: "sbkWifi" }[j]);
function _sbkSuratTerakhir(j) {
  const a = _sbkArsipList().find((x) => x.jenis === j); if (!a) return null;
  const hari = (Date.parse(_sbkHariIni()) - Date.parse(a.tgl || "")) / 864e5;
  return hari >= 0 && hari <= 30 ? a : null;
}
function sbkForm(j, arsipId) {
  const ar = arsipId === "baru" ? null : arsipId ? _sbkArsipList().find((x) => x.id === arsipId) : _sbkSuratTerakhir(j);
  const d = ar && ar.d ? { ..._sbkIsi(), ...ar.d } : _sbkIsi();
  const nomor = ar ? ar.nomor : _sbkNomorBaru(_sbkHariIni(), j);
  const f = (k, lbl, opsi = "") => `<label class="field"><span class="form-label">${_sbkE(t(lbl))}</span><input class="input" id="sbk-${k}" value="${_sbkE(k in d && d[k] != null ? d[k] : "")}" ${opsi}></label>`;
  const tgl = (ar && ar.tgl) || _sbkHariIni();
  const wifi = j === "wifi", rows = (d.indihome || []).length ? d.indihome : [{ no: "", lokasi: "", lama: "" }];
  openModal(`<h3>${_sbkE(_sbkJudulJenis(j))}</h3>
    ${ar ? `<div class="sbk-mode"><span><b>${_sbkE(brT("sbkModePerbaiki", ar.nomor))}</b><small>${_sbkE(t("sbkPerbaikiK"))}</small></span><button type="button" class="btn btn-ghost btn-sm" onclick="sbkForm('${j}','baru')">${_sbkE(t("sbkSuratBaru"))}</button></div>` : ""}
    <div class="sbk-form">
      <label class="field"><span class="form-label">${_sbkE(t("sbkNomor"))}</span><input class="input" id="sbk-nomor" value="${_sbkE(nomor)}" placeholder="…/PKBM-AU/…/${new Date().getFullYear()}"><small class="sbk-ket">${_sbkE(t(ar ? "sbkNomorTetap" : "sbkNomorOtomatis"))}</small></label>
      <label class="field"><span class="form-label">${_sbkE(t("sbkTanggal"))}</span><input class="input" type="date" id="sbk-tgl" value="${_sbkE(tgl)}"></label>
      ${j === "spes" ? `<label class="field sbk-penuh"><span class="form-label">${_sbkE(t("sbkYangGanti"))}</span><span class="bd-pl sbk-pl" role="group">${[["kepala", "sbkGantiKepala"], ["bend", "sbkGantiBend"], ["dua", "sbkGantiDua"]].map(([v, l]) => `<button type="button" aria-pressed="${d.ganti === v}" onclick="sbkGanti('${v}')">${_sbkE(t(l))}</button>`).join("")}</span></label>` : ""}
      ${f("kepala", "sbkKepala")}${wifi ? f("skKepala", "sbkSkKepala") : f("bendahara", "sbkBendahara")}
      ${j === "spes" ? `${f("kepalaLama", "sbkKepalaLama")}${f("bendaharaLama", "sbkBendaharaLama")}${f("norek", "sbkNoRek", 'inputmode="numeric"')}` : ""}
      ${wifi ? `${f("kepalaLama", "sbkWifiLama")}${f("wifiBaru", "sbkWifiBaru")}
        <div class="field sbk-penuh"><span class="form-label">${_sbkE(t("sbkWifiDaftar"))}</span><div id="sbk-wifi" class="sbk-wifi">${rows.map(_sbkBarisWifi).join("")}</div>
          <button type="button" class="btn btn-outline btn-sm" onclick="sbkWifiTambah()">+ ${_sbkE(t("sbkWifiTambah"))}</button><small class="sbk-ket">${_sbkE(t("sbkWifiK"))}</small></div>`
        : `${f("skKepala", "sbkSkKepala")}${f("skBend", "sbkSkBend")}${j === "buka" ? f("npwp", "sbkNpwp") : ""}`}
      <p class="sbk-ket sbk-penuh">${_sbkE(t("sbkBolehKosong"))}</p>
      <details class="sbk-penuh"><summary>${_sbkE(t("sbkKop"))}</summary><div class="sbk-form">${f("lembaga", "sbkLembaga")}${f("izin", "sbkIzin")}${f("npsn", "sbkNpsn")}${f("alamat", "sbkAlamat")}${f("alamat2", "sbkAlamat2")}</div></details>
      <label class="field"><span class="form-label">${_sbkE(t("sbkKertas"))}</span><select class="input" id="sbk-kertas">${["A4", "F4"].map((k) => `<option ${d.kertas === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <label class="sbk-cek"><input type="checkbox" id="sbk-meterai" ${d.meterai ? "checked" : ""}> ${_sbkE(t("sbkMeterai"))}</label>
    </div>
    <div class="sbk-tombol"><button class="btn btn-outline" onclick="sbkSimpanForm('${j}')">${_sbkE(t("sbkSimpan"))}</button><button class="btn btn-accent" onclick="sbkCetak('${j}')">${_sbkE(t(ar ? "sbkCetakPerbaikan" : "sbkCetak"))}</button></div>`, { lebar: true });
  SBK.form = { j, ganti: d.ganti || "dua", arsipId: ar ? ar.id : null };
}
function _sbkBarisWifi(x) {
  return `<div class="sbk-wifi-b"><input class="input" data-k="no" inputmode="numeric" placeholder="${_sbkE(t("sbkWifiNo"))}" aria-label="${_sbkE(t("sbkWifiNo"))}" value="${_sbkE(x.no || "")}">
    <input class="input" data-k="lokasi" placeholder="${_sbkE(t("sbkWifiLokasi"))}" aria-label="${_sbkE(t("sbkWifiLokasi"))}" value="${_sbkE(x.lokasi || "")}">
    <input class="input" data-k="lama" placeholder="${_sbkE(t("sbkWifiLamaBaris"))}" aria-label="${_sbkE(t("sbkWifiLamaBaris"))}" value="${_sbkE(x.lama || "")}">
    <button type="button" class="btn btn-ghost btn-sm" aria-label="${_sbkE(t("sbkHapus"))}" onclick="this.parentElement.remove()">✕</button></div>`;
}
function sbkWifiTambah() { const w = qs("sbk-wifi"); if (w) w.insertAdjacentHTML("beforeend", _sbkBarisWifi({})); }
function sbkGanti(v) { SBK.form.ganti = v; document.querySelectorAll(".sbk-pl button").forEach((b, i) => b.setAttribute("aria-pressed", ["kepala", "bend", "dua"][i] === v)); }
function _sbkBaca(j) {
  const v = (id) => ((qs("sbk-" + id) || {}).value || "").trim(), o = {};
  ["kepala", "bendahara", "kepalaLama", "bendaharaLama", "norek", "skKepala", "skBend", "npwp", "wifiBaru", "lembaga", "izin", "npsn", "alamat", "alamat2", "kertas"].forEach((k) => { if (qs("sbk-" + k)) o[k] = v(k); });
  o["nomor_" + j] = v("nomor"); o["tgl_" + j] = v("tgl"); o.meterai = !!(qs("sbk-meterai") || {}).checked; if (j === "spes") o.ganti = SBK.form.ganti;
  if (j === "wifi") o.indihome = [...document.querySelectorAll("#sbk-wifi .sbk-wifi-b")].map((b) => { const x = {}; b.querySelectorAll("input").forEach((i) => { x[i.dataset.k] = i.value.trim(); }); return x; }).filter((x) => x.no || x.lokasi || x.lama);
  return o;
}
// isian umum disimpan (nama, nomor IndiHome, kertas); kepalaLama khusus WiFi tidak menimpa milik surat spesimen
function _sbkIsiSimpan(j, o) { const x = _sbkBersih(o); delete x["nomor_" + j]; delete x["tgl_" + j]; return x; }
async function sbkSimpanForm(j) { const o = _sbkBaca(j); if (await _sbkTulis({ isi: _sbkIsiSimpan(j, o) })) { toast(t("sbkTersimpan"), "ok"); closeModal(); } }
async function sbkCetak(j) {
  const o = _sbkBaca(j), d = { ..._sbkIsi(), ...o };
  const wajib = j === "wifi" ? [["kepala", "sbkKepala"]] : [["kepala", "sbkKepala"], ["bendahara", "sbkBendahara"]];
  const kurang = wajib.filter(([k]) => !d[k]).map(([, l]) => t(l));
  if (kurang.length) { toast(t("sbkKurang") + kurang.join(", "), "warn"); return; }
  if (j === "wifi" && !(d.indihome || []).some((x) => x.no)) { toast(t("sbkWifiKosong"), "warn"); return; }
  const w = window.open("", "_blank"); if (!w) { toast(t("sbkPopup"), "err"); return; }
  w.document.write(_sbkHtmlCetak(j, d)); w.document.close();
  const lama = SBK.form && SBK.form.arsipId ? _sbkArsipList().find((a) => a.id === SBK.form.arsipId) : _sbkArsipList().find((a) => a.jenis === j && a.nomor && a.nomor === d["nomor_" + j]);
  const id = lama ? lama.id : "s" + Date.now().toString(36), snap = { ...d }; delete snap.cek; delete snap.arsip;
  const kini = new Date().toISOString();
  const entri = { jenis: j, nomor: d["nomor_" + j] || "", tgl: d["tgl_" + j] || "", perihal: _sbkPerihal(j), d: snap, oleh: (lama && lama.oleh) || STATE.guruNama || "", t: (lama && lama.t) || kini };
  if (lama) { entri.diubah = kini; entri.diubahOleh = STATE.guruNama || ""; }
  if (await _sbkTulis({ isi: _sbkIsiSimpan(j, o), arsip: { [id]: entri } })) { closeModal(); sbkGambar(); }
}

// ── Lembar surat (dokumen resmi, bahasa Indonesia) ──
function _sbkTglPanjang(iso) { if (!iso) return ""; const x = new Date(iso + "T00:00:00"); return isNaN(x) ? iso : x.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function _sbkHtmlCetak(j, d) {
  const E = _sbkE, p = STATE.pengaturan || {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  const kosong = (v, lebar = 46) => (v ? E(v) : `<span class="isi" style="min-width:${lebar}mm"></span>`);
  const baris = (arr) => `<table class="data">${arr.map(([l, v]) => `<tr><td class="l">${l}</td><td class="t">:</td><td>${v}</td></tr>`).join("")}</table>`;
  const tgl = _sbkTglPanjang(d["tgl_" + j]), nomor = d["nomor_" + j];
  let perihal = _sbkPerihal(j), isi;
  if (j === "buka") {
    isi = `<p>Dengan hormat,</p><p>Yang bertanda tangan di bawah ini:</p>
      ${baris([["Nama", kosong(d.kepala)], ["Jabatan", "Kepala " + E(d.lembaga)], ["Nomor SK", kosong(d.skKepala)]])}
      ${baris([["Nama", kosong(d.bendahara)], ["Jabatan", "Bendahara " + E(d.lembaga)], ["Nomor SK", kosong(d.skBend)]])}
      <p class="rata">dalam hal ini bertindak untuk dan atas nama <b>${E(d.lembaga)}</b>${d.npsn ? ` (NPSN ${E(d.npsn)})` : ""}, dengan ini mengajukan permohonan <b>pembukaan rekening tabungan organisasi</b> atas nama lembaga pada Bank Kalsel Cabang Barabai, dengan data sebagai berikut:</p>
      ${baris([["Nama rekening", "<b>" + E(d.lembaga) + "</b>"], ["Jenis lembaga", "Satuan Pendidikan Nonformal Swasta (PKBM)"], ["Izin operasional", kosong(d.izin, 80)], ["NPWP lembaga", d.npwp ? E(d.npwp) + (d.npwp === SBK_NPWP.nomor ? " (a.n. " + E(SBK_NPWP.nama) + ")" : "") : kosong("")], ["Alamat", E(d.alamat)]])}
      <p class="rata">Rekening tersebut akan digunakan untuk menerima dan mengelola dana operasional lembaga, termasuk Dana BOSP/BOP Kesetaraan. Spesimen tanda tangan rekening adalah Kepala dan Bendahara sebagaimana tersebut di atas.</p>
      <p class="rata">Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>`;
  } else if (j === "wifi") {
    const L = (d.indihome || []).filter((x) => x && x.no);
    const tabel = `<table class="kisi"><thead><tr><th style="width:9mm">No</th><th>Nomor Pelanggan IndiHome</th><th>Lokasi</th><th>Atas Nama Lama</th><th>Atas Nama Baru</th></tr></thead><tbody>
      ${(L.length ? L : [{}, {}]).map((x, i) => `<tr><td>${i + 1}.</td><td><b>${kosong(x.no, 30)}</b></td><td>${kosong(x.lokasi, 20)}</td><td>${kosong(x.lama || d.kepalaLama, 28)}</td><td>${kosong(d.wifiBaru, 28)}</td></tr>`).join("")}</tbody></table>`;
    isi = `<p>Dengan hormat,</p><p>Yang bertanda tangan di bawah ini:</p>
      ${baris([["Nama", kosong(d.kepala)], ["Jabatan", "Kepala " + E(d.lembaga)], ["Nomor SK", kosong(d.skKepala)], ["Alamat kantor", E(d.alamat)]])}
      <p class="rata">dalam hal ini bertindak untuk dan atas nama <b>${E(d.lembaga)}</b>. Sehubungan dengan adanya <b>pergantian pengurus</b> lembaga, dengan ini kami mengajukan permohonan <b>balik nama akun IndiHome</b> milik lembaga sebagai berikut:</p>
      ${tabel}
      <p class="rata">Demikian surat permohonan ini kami sampaikan. Atas bantuan dan kerja samanya, kami ucapkan terima kasih.</p>`;
  } else {
    const g = d.ganti || "dua", gK = g !== "bend", gB = g !== "kepala";
    const siapa = gK && gB ? "Kepala PKBM dan Bendahara" : gK ? "Kepala PKBM" : "Bendahara";
    const tabel = `<table class="kisi"><thead><tr><th>Jabatan</th><th>Spesimen Lama</th><th>Spesimen Baru</th><th>Dasar Penunjukan</th></tr></thead><tbody>
      ${gK ? `<tr><td>Kepala PKBM</td><td>${kosong(d.kepalaLama, 30)}</td><td><b>${kosong(d.kepala, 30)}</b></td><td>SK No. ${kosong(d.skKepala, 28)}</td></tr>` : ""}
      ${gB ? `<tr><td>Bendahara</td><td>${kosong(d.bendaharaLama, 30)}</td><td><b>${kosong(d.bendahara, 30)}</b></td><td>SK No. ${kosong(d.skBend, 28)}</td></tr>` : ""}</tbody></table>`;
    isi = `<p>Dengan hormat,</p><p class="rata">Sehubungan dengan adanya <b>pergantian ${siapa}</b> pada ${E(d.lembaga)}, dengan ini kami mengajukan permohonan <b>perubahan spesimen tanda tangan</b> pada rekening lembaga kami:</p>
      ${baris([["Nomor rekening", "<b>" + kosong(d.norek, 50) + "</b>"], ["Atas nama", "<b>" + E(d.lembaga) + "</b>"]])}
      <p>dengan rincian perubahan sebagai berikut:</p>${tabel}
      <p class="rata">Sejak perubahan ini diproses, spesimen tanda tangan yang berlaku untuk rekening tersebut adalah <b>${kosong(d.kepala)} (Kepala PKBM)</b> dan <b>${kosong(d.bendahara)} (Bendahara)</b>. Spesimen lama dinyatakan tidak berlaku lagi.</p>
      <p class="rata">Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>`;
  }
  const tinggi = d.kertas === "A4" ? 297 : 330;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${E(perihal)} — ${E(d.lembaga)}</title><style>
    @page{size:210mm ${tinggi}mm;margin:0}*{box-sizing:border-box}
    body{margin:0;font:12pt/1.45 "Times New Roman",Times,serif;color:#000}
    .kop{display:grid;grid-template-columns:25mm 1fr;align-items:center;gap:3mm;padding-right:4mm}.kop img{width:25mm;height:25mm;object-fit:contain}
    .kop .tx{text-align:center;line-height:1.25}.kop .s{font-size:8.5pt;letter-spacing:2.6pt;text-transform:uppercase;color:#333}.kop .a{font-size:19pt;font-weight:bold;letter-spacing:1.6pt;margin:.3mm 0 .8mm}
    .kop .b{font-size:9.5pt;font-style:italic;white-space:nowrap}.kop .c{font-size:8.6pt;white-space:nowrap;letter-spacing:-.05pt}
    .garis{border-top:2.4pt solid #000;border-bottom:.8pt solid #000;height:3.6pt;margin:3mm 0 6mm}
    .kepala{display:flex;justify-content:space-between;align-items:flex-start;gap:8mm}.kepala table td{padding:0 2mm 0 0;vertical-align:top}.kepala .kanan{flex:none;max-width:78mm}.kepala .tgl{white-space:nowrap;margin-bottom:4mm}
    .kpd{margin:0;line-height:1.4}p{margin:0 0 2.6mm}.salam{margin-top:5mm}.rata{text-align:justify}
    table.data{margin:0 0 3mm 8mm;border-collapse:collapse}table.data td{vertical-align:top;padding:.3mm 0}table.data .l{width:46mm}table.data .t{width:5mm}
    table.kisi{width:100%;border-collapse:collapse;margin:1mm 0 4mm;font-size:11pt}table.kisi th,table.kisi td{border:1px solid #000;padding:1.5mm 2mm;text-align:left;vertical-align:top}table.kisi th{background:#eee}
    .isi{display:inline-block;border-bottom:1px dotted #000;height:1.1em;vertical-align:bottom}
    .ttd{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:6mm;text-align:center;page-break-inside:avoid;break-inside:avoid}.ttd .ruang{height:22mm;position:relative}
    .meterai{position:absolute;left:4mm;top:3mm;width:22mm;height:17mm;border:1px dashed #555;font-size:8pt;color:#555;display:grid;place-items:center;line-height:1.1}
    .lamp{margin-top:6mm;font-size:11pt;page-break-inside:avoid}.lamp ol{margin:1mm 0 0 6mm;padding:0}
    html{background:#d9dde3}body{width:210mm;min-height:${tinggi}mm;margin:12mm auto;padding:14mm 18mm 16mm 22mm;background:#fff;box-shadow:0 6px 28px rgba(0,0,0,.22)}
    @media print{html{background:none}body{width:auto;min-height:0;margin:0;padding:10mm 18mm 8mm 22mm;box-shadow:none}.tombol{display:none}}.tombol{position:fixed;top:8px;right:8px}.tombol button{font:14px sans-serif;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}
  </style></head><body>
    <div class="tombol"><button onclick="print()">🖨️ Cetak</button></div>
    <div class="kop">${logo ? `<img src="${E(logo)}" alt="">` : "<div></div>"}<div class="tx"><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${E(d.lembaga)}</div>
      ${d.izin || d.npsn ? `<div class="b">${E(d.izin)}${d.npsn ? ` &nbsp;·&nbsp; NPSN : ${E(d.npsn)}` : ""}</div>` : ""}<div class="c">${E(d.alamat)}</div>${d.alamat2 ? `<div class="c">${E(d.alamat2)}</div>` : ""}</div></div>
    <div class="garis"></div>
    <div class="kepala"><table><tr><td>Nomor</td><td>:</td><td>${kosong(nomor, 52)}</td></tr><tr><td>Lampiran</td><td>:</td><td>–</td></tr><tr><td>Perihal</td><td>:</td><td><b>${E(perihal)}</b></td></tr></table>
      <div class="kanan"><div class="tgl">Barabai, ${tgl || kosong("", 36)}</div><div class="kpd">Kepada Yth.<br><b>${j === "wifi" ? "Pimpinan PT Telkom Indonesia" : "Kepala Cabang Bank Kalsel Barabai"}</b><br>di –<br>&nbsp;&nbsp;&nbsp;&nbsp;Barabai</div></div></div>
    <div class="salam"></div>${isi}
    <div class="ttd">${j === "wifi" ? "<div></div>" : `<div>Bendahara,<div class="ruang"></div><b><u>${kosong(d.bendahara)}</u></b></div>`}
      <div>Kepala ${E(d.lembaga)},<div class="ruang">${d.meterai ? `<div class="meterai">Meterai<br>10.000</div>` : ""}</div><b><u>${kosong(d.kepala)}</u></b></div></div>
  </body></html>`;
}

// ── Pemasangan ──
(function sbkPasang() {
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-surat")) PG_MODUL_SIAP.push("pg-surat");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-surat") return sbkBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-surat" && SBK.d && SBK.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("sbkJudul"); sbkGambar(); }
      return h;
    };
  }
})();
function _sbkGaya() {
  if (qs("sbk-gaya")) return;
  const s = document.createElement("style"); s.id = "sbk-gaya";
  s.textContent = `.sbk .sbk-k6{grid-column:span 6}
.sbk .sbk-hero{color:#fff;border-color:transparent;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(135deg,var(--p-deeper),var(--p-deep));background-size:56px,auto}
.sbk-hero-isi{display:flex;align-items:center;gap:16px}.sbk-hero h2{font:700 22px/1.25 var(--tl-serif);margin:0;color:#fff}.sbk-hero p{margin:4px 0 0;color:color-mix(in srgb,#fff 82%,transparent);font-size:13px}
.sbk-hero .bd-ik3{background:color-mix(in srgb,var(--emas) 24%,transparent)}
.sbk-pilih{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sbk .sbk-opsi{display:flex;align-items:center;gap:12px;text-align:start;border:1px solid var(--lis);border-radius:16px;padding:12px 14px;background:linear-gradient(180deg,var(--surface),var(--nl));box-shadow:0 3px 0 var(--lis);min-height:44px}
.sbk-opsi>span:nth-child(2){flex:1;min-width:0}.sbk-opsi small{display:block;color:var(--text-secondary);font-size:12px;line-height:1.45;margin-top:2px}.sbk-opsi em{font-style:normal}
.sbk-opsi .bd-ik3{width:52px;height:52px}.sbk-opsi .bd-ik3 img,.sbk-ik img{width:44px;height:44px}.sbk-ik{width:48px;height:48px;border-radius:14px}
.sbk-sub{font-size:12px;font-weight:700;color:var(--text-secondary);margin:8px 0 4px}
.sbk-syarat{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:2px}.sbk-syarat li{font-size:13px;line-height:1.45}
.sbk-syarat label{display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer}.sbk-syarat input{margin-top:3px;accent-color:var(--accent);width:16px;height:16px;flex:none}
.sbk-syarat input:checked+span{color:var(--text-secondary);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}
.sbk-ke{border:0;font:inherit;cursor:pointer;min-height:26px}.sbk-dibuat{display:inline-block;font-size:11.5px;color:var(--accent);background:var(--accent-soft);border-radius:7px;padding:1px 6px;text-decoration:none}
.sbk-aksi{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.sbk-form{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.sbk-penuh{grid-column:1/-1}.sbk-form details{margin:4px 0}.sbk-form summary{cursor:pointer;font-weight:650;font-size:13px;padding:6px 0}
.sbk-pl{display:inline-flex;align-self:start;width:max-content;max-width:100%}.sbk-pl button{border:0;background:none;font:inherit;font-size:12.5px;font-weight:600;color:var(--text-secondary);border-radius:9px;padding:0 14px;min-height:36px;cursor:pointer}.sbk-pl button[aria-pressed="true"]{background:var(--surface);color:var(--accent);box-shadow:var(--tl-shadow-sm)}
.sbk-ket{font-size:12px;color:var(--text-secondary);margin:2px 0}.sbk-cek{display:flex;gap:8px;align-items:center;font-size:13px;align-self:end;min-height:44px}
.sbk-tombol{display:flex;gap:10px;justify-content:flex-end;margin-top:14px}
.sbk-hero-isi>div:nth-child(2){flex:1;min-width:0}
.sbk-segel{display:flex;align-items:center;gap:10px;padding:8px 14px 8px 10px;border-radius:16px;background:linear-gradient(180deg,color-mix(in srgb,var(--emas) 30%,transparent),color-mix(in srgb,var(--emas) 14%,transparent));border:1px solid color-mix(in srgb,var(--emas) 70%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 3px 0 color-mix(in srgb,var(--emas-tua) 80%,transparent);max-width:340px}
.sbk-segel-cap{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,var(--emas-soft),var(--emas) 60%,var(--emas-tua));box-shadow:0 2px 0 var(--emas-tua),inset 0 1px 0 rgba(255,255,255,.5)}
.sbk-segel-cap svg{width:30px;height:30px;fill:none;stroke:var(--p-deeper);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.sbk-segel b{display:block;font:700 14px/1.2 var(--tl-serif);color:#fff}.sbk-segel small{display:block;font-size:12px;color:color-mix(in srgb,#fff 80%,transparent);font-variant-numeric:tabular-nums}
.sbk-segel em{display:block;font-style:normal;font-size:12px;font-weight:700;color:#fff;margin-top:3px;padding:1px 8px;border-radius:7px;background:color-mix(in srgb,var(--bad) 70%,transparent);width:max-content;max-width:100%}
.sbk-dl{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;margin:8px 0 0}.sbk-dl>div{min-width:0}.sbk-dl dt{font-size:12px;color:var(--text-secondary)}.sbk-dl dd{margin:1px 0 0;font-size:13px;line-height:1.4}.sbk-dl dd small{color:var(--text-secondary);font-size:12px}
.sbk-no{font-variant-numeric:tabular-nums;word-break:break-word}.sbk-dl .sbk-no{color:var(--accent)}
.sbk-awas{margin:10px 0 0;padding:8px 10px;border-radius:10px;font-size:12.5px;line-height:1.45;background:color-mix(in srgb,var(--warn) 14%,var(--surface));border:1px solid color-mix(in srgb,var(--warn) 45%,transparent)}
.sbk-orang{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}.sbk-orang li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:10px;background:var(--nl);font-size:13px}
.sbk-aksi .sbk-ket{align-self:center}.sbk-gulir{overflow-x:auto}.sbk-tabel{min-width:640px}.sbk-tabel td{vertical-align:middle}.sbk-tb{display:flex;gap:6px;justify-content:flex-end;white-space:nowrap}
.sbk-riwayat{display:flex;flex-direction:column;gap:8px}.sbk-rw{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--border-soft);border-radius:12px;background:var(--nl)}.sbk-rw small{display:block;color:var(--text-secondary);font-size:12px;margin-top:2px}
.sbk textarea.input{min-height:90px;resize:vertical}
.sbk .sbk-hero{display:flex;flex-direction:row;align-items:center;gap:18px;flex-wrap:wrap}.sbk-hero .sbk-hero-isi{flex:1 1 420px;min-width:0}
.sbk-rek{flex:0 1 330px;min-width:260px;color:#fff;border-radius:18px;padding:14px 16px 12px;position:relative;overflow:hidden;background:radial-gradient(120% 140% at 100% 0,rgba(247,198,0,.28),transparent 55%),linear-gradient(135deg,#0b3d91,#06245a);border:1px solid rgba(247,198,0,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 4px 0 var(--emas-tua),0 16px 28px -16px rgba(0,0,0,.6)}
.sbk-rek-atas{display:flex;align-items:center;gap:10px}.sbk-rek-logo svg{width:36px;height:36px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}.sbk-rek-bank{flex:1;min-width:0;line-height:1.15}.sbk-rek-bank b{display:block;font:700 15px/1.2 var(--tl-serif);color:#fff}.sbk-rek-bank small{font-size:12px;color:rgba(255,255,255,.75)}
.sbk-rek.sbk-aksel{color:#14213d;background:linear-gradient(160deg,#ffffff,#f3f7f6);border:1px solid rgba(14,138,168,.35);box-shadow:inset 0 1px 0 #fff,0 4px 0 var(--emas-tua),0 16px 28px -16px rgba(0,0,0,.6)}
.sbk-aksel-motif{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.sbk-aksel>*:not(.sbk-aksel-motif):not(.sbk-aksel-rumah){position:relative}
.sbk-aksel .sbk-rek-atas{align-items:flex-start;justify-content:space-between}.sbk-aksel-bank{display:grid;gap:1px}.sbk-aksel-bank svg{width:106px;height:37px;display:block}.sbk-aksel-rumah{position:absolute;inset-inline-end:16px;top:44px;width:96px;height:58px;opacity:.13;pointer-events:none}.sbk-aksel-bank small{font-size:12px;color:#5b6470}
.sbk-aksel-merek svg{width:78px;height:32px;display:block}.sbk-aksel .sbk-rek-cip{display:block;margin-top:8px}
.sbk-aksel .sbk-rek-l,.sbk-aksel .sbk-rek-bawah small{color:#5b6470}.sbk-aksel .sbk-rek-no{color:#0b4f9c;text-shadow:none}.sbk-aksel .sbk-rek-bawah b{color:#14213d}
.sbk-rek-cip{width:34px;height:26px;border-radius:6px;background:linear-gradient(135deg,#f5d77a,#c99a3a);box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.sbk-rek-l{display:block;margin-top:10px;font-size:12px;color:rgba(255,255,255,.75)}.sbk-rek-no{font:700 24px/1.2 ui-monospace,"Cascadia Mono",Consolas,monospace;letter-spacing:2.5px;font-variant-numeric:tabular-nums;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.35)}
.sbk-rek-bawah{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:8px}.sbk-rek-bawah small{display:block;font-size:12px;color:rgba(255,255,255,.75)}.sbk-rek-bawah b{font-size:13px;letter-spacing:.5px}
.sbk-rek-salin{flex:none;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid #a87b25;font:600 12.5px var(--font,inherit);color:#2b1d05;background:linear-gradient(180deg,#f3d27a,#c99a3a);box-shadow:0 2px 0 #8a6220;cursor:pointer}
.sbk-mode{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;padding:9px 12px;border-radius:12px;background:color-mix(in srgb,var(--emas) 14%,var(--surface));border:1px solid color-mix(in srgb,var(--emas) 50%,transparent)}.sbk-mode small{display:block;font-size:12px;color:var(--text-secondary)}
.sbk-wifi{display:flex;flex-direction:column;gap:6px;margin-bottom:6px}.sbk-wifi-b{display:grid;grid-template-columns:1.2fr 1fr 1.2fr auto;gap:6px;align-items:center}
.sbk-pilih{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))!important}
@media(max-width:860px){.sbk-wifi-b{grid-template-columns:1fr 1fr 44px;padding-bottom:6px;border-bottom:1px dashed var(--border-soft)}.sbk-wifi-b input[data-k="no"]{grid-column:1/3}.sbk-wifi-b button{grid-column:3;grid-row:1;min-height:44px}.sbk-mode{flex-direction:column;align-items:stretch}}
.sbk-kartu2{flex:0 1 680px;display:flex;flex-wrap:wrap;gap:14px;min-width:0}.sbk-kartu2>*{flex:1 1 280px}
.sbk-npwp{min-width:260px;border-radius:18px;overflow:hidden;background:#fbfbf8;color:#1f2328;border:1px solid rgba(242,193,78,.7);box-shadow:inset 0 1px 0 #fff,0 4px 0 var(--emas-tua),0 16px 28px -16px rgba(0,0,0,.6)}
.sbk-npwp-atas{display:flex;align-items:center;gap:10px;padding:9px 14px;background:linear-gradient(180deg,#e9bd3f,#cf9f22);color:#2b1d05}.sbk-npwp-lb{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}.sbk-npwp-lb img{width:33px;height:33px;object-fit:contain;display:block}.sbk-npwp-atas b{display:block;font:700 14px/1.2 var(--tl-serif)}.sbk-npwp-atas small{font-size:12px;opacity:.85}
.sbk-npwp-isi{padding:10px 14px 12px}.sbk-npwp-no{font:700 21px/1.25 ui-monospace,"Cascadia Mono",Consolas,monospace;letter-spacing:1px;font-variant-numeric:tabular-nums;color:#14213d}.sbk-npwp-isi>b{display:block;font-size:13px;letter-spacing:.4px;margin-top:2px}.sbk-npwp-isi>small{display:block;font-size:12px;color:#5b6470;line-height:1.4;margin-top:2px}
.sbk-npwp .sbk-rek-bawah small{color:#5b6470}.sbk-npwp .sbk-rek-bawah b{font-size:12px;letter-spacing:0}
@media(max-width:860px){.sbk-kartu2{flex:1 1 100%}.sbk-rek{flex:1 1 100%}.sbk-rek-salin{min-height:44px}.sbk-hero-isi{flex-wrap:wrap}.sbk-segel{max-width:none;width:100%}.sbk-dl{grid-template-columns:1fr}.sbk-rw{flex-direction:column;align-items:stretch}.sbk-tb .btn{min-height:44px}}
@media(max-width:860px){.sbk .sbk-k6{grid-column:span 12}.sbk-opsi em{display:none}.sbk-pilih,.sbk-form{grid-template-columns:1fr}.sbk-tombol .btn,.sbk-aksi .btn{min-height:44px}}`;
  document.head.appendChild(s);
}

// ============================================================
//  DOKUMEN LEMBAGA & ARSIP SURAT KELUAR
//  • Izin Operasional: data tetap di SBK_IZIN (izin terbaru Dinas Pendidikan HST, masa berlaku: sampai adanya pencabutan izin); berkas pindaian
//    diunggah ke Arsip Drive (13 Dokumen Lembaga › Izin Operasional), tautannya di kv surat:bank → izin.berkas.
//  • SK Pengelola: kv surat:bank → sk.{id} (digabung per id); SBK_SK_BAWAAN = SK 2026 dari Ketua Yayasan.
//    Nomor SK terbaru otomatis mengisi "Nomor SK Kepala PKBM/Bendahara" di surat bank.
//  • Arsip Surat Keluar: setiap surat yang dicetak masuk kv surat:bank → arsip.{id} beserta isinya,
//    sehingga bisa dicetak ulang persis sama. Nomor surat berikutnya dibuat otomatis: 001/PKBM-AU/XII/2026.
// ============================================================
// Rekening resmi lembaga di Bank Kalsel (dari Kepala PKBM, 29 Des 2026). Dipakai di Surat Menyurat, Beranda Pengelola,
// dan otomatis mengisi "Nomor rekening" pada surat Perubahan Spesimen.
const SBK_REKENING = { bank: "Bank Kalsel", cabang: "Cabang Barabai", nomor: "2003843648", nama: "PKBM AL UMM BARABAI" };
function sbkKartuRekening() {
  const R = SBK_REKENING;
  // gaya kartu Aksel Card Bank Kalsel: putih, logo Bank Kalsel di kiri atas, AKSEL card di kanan atas, motif sasirangan
  return `<div class="sbk-rek sbk-aksel" role="group" aria-label="${_sbkE(t("sbkRekJudul"))}">
    <svg class="sbk-aksel-motif" viewBox="0 0 330 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150c40-22 80-22 120 0s80 22 120 0 60-22 90-6v56H0z" fill="#0e8aa8" opacity=".14"/><path d="M0 170c40-20 80-20 120 0s80 20 120 0 60-18 90-4v34H0z" fill="#2e9e5b" opacity=".2"/><path d="M0 186c40-14 80-14 120 0s80 14 120 0 60-12 90-2v16H0z" fill="#f2c14e" opacity=".45"/></svg><svg class="sbk-aksel-rumah" viewBox="0 0 100 60" aria-hidden="true"><path d="M4 30 50 4l46 26M16 26v32h68V26M40 58V40h20v18M30 14h40" fill="none" stroke="#0e8aa8" stroke-width="2.2" stroke-linejoin="round"/></svg>
    <div class="sbk-rek-atas"><span class="sbk-aksel-bank" aria-label="Bank Kalsel"><svg viewBox="0 0 96 34" aria-hidden="true"><text x="0" y="13" font-family="Plus Jakarta Sans,Arial,sans-serif" font-size="12" font-weight="600" fill="#0b6b8a">bank</text><circle cx="35" cy="9" r="3.6" fill="#2e9e5b"/><circle cx="35" cy="9" r="1.5" fill="#f2c14e"/><text x="0" y="31" font-family="Plus Jakarta Sans,Arial,sans-serif" font-size="17" font-weight="800" fill="#0b6b8a" letter-spacing=".3">kalsel</text></svg><small>${_sbkE(R.cabang)}</small></span>
      <span class="sbk-aksel-merek" aria-label="Aksel Card"><svg viewBox="0 0 78 32" aria-hidden="true"><text x="78" y="19" text-anchor="end" font-family="Arial Black,Arial,sans-serif" font-size="19" font-style="italic" font-weight="900" fill="#0b4f9c" letter-spacing="-.5">AKSEL</text><text x="76" y="30" text-anchor="end" font-family="Arial,sans-serif" font-size="9" font-style="italic" font-weight="700" fill="#2e9e5b">card</text></svg></span></div>
    <span class="sbk-rek-cip" aria-hidden="true"></span>
    <small class="sbk-rek-l">${_sbkE(t("sbkRekJudul"))}</small>
    <div class="sbk-rek-no" data-angka-diam>${_sbkE(R.nomor)}</div>
    <div class="sbk-rek-bawah"><span><small>${_sbkE(t("sbkRekAtas"))}</small><b>${_sbkE(R.nama)}</b></span>
      <button type="button" class="sbk-rek-salin" onclick="sbkSalinRekening()">${_sbkE(t("sbkRekSalin"))}</button></div></div>`;
}
async function sbkSalinRekening() {
  try { await navigator.clipboard.writeText(SBK_REKENING.nomor); toast(t("sbkRekTersalin"), "ok"); }
  catch (e) { if (typeof promptTema === "function") promptTema(t("sbkRekJudul"), SBK_REKENING.nomor, { judul: SBK_REKENING.bank }); }
}
// NPWP Yayasan Al-Umm (dari kartu NPWP DJP, 29 Des 2026). Otomatis mengisi kolom NPWP lembaga di surat bank.
const SBK_NPWP = { nomor: "02.918.121.1-733.000", nama: "YAYASAN AL-UMM", alamat: "Benua Binjai RT.01 RW.01, Benua Binjai, Barabai, Kab. Hulu Sungai Tengah, Kalimantan Selatan", kpp: "KPP Pratama Barabai" };
function sbkKartuNpwp() {
  const N = SBK_NPWP;
  return `<div class="sbk-npwp" role="group" aria-label="${_sbkE(t("sbkNpwpJudul"))}">
    <div class="sbk-npwp-atas"><span class="sbk-npwp-lb" aria-hidden="true"><img src="assets/logo-kemenkeu.png" alt=""></span>
      <span><b>${_sbkE(t("sbkNpwpJudul"))}</b><small>Direktorat Jenderal Pajak</small></span></div>
    <div class="sbk-npwp-isi"><div class="sbk-npwp-no" data-angka-diam>${_sbkE(N.nomor)}</div><b>${_sbkE(N.nama)}</b><small>${_sbkE(N.alamat)}</small>
      <div class="sbk-rek-bawah"><small>${_sbkE(t("sbkNpwpKpp"))} <b>${_sbkE(N.kpp)}</b></small><button type="button" class="sbk-rek-salin" onclick="sbkSalinNpwp()">${_sbkE(t("sbkNpwpSalin"))}</button></div></div></div>`;
}
async function sbkSalinNpwp() {
  try { await navigator.clipboard.writeText(SBK_NPWP.nomor); toast(t("sbkNpwpTersalin"), "ok"); }
  catch (e) { if (typeof promptTema === "function") promptTema(t("sbkNpwpJudul"), SBK_NPWP.nomor, { judul: SBK_NPWP.nama }); }
}
const SBK_IZIN = {
  nomor: "421.9/182/PD.2/DIK/2019", terbit: "2019-06-18", mulai: "2019-06-18", sampai: "", berdiri: "2017-08-04",
  penerbit: "Dinas Pendidikan Kabupaten Hulu Sungai Tengah", penyelenggara: "Yayasan Al Umm Hulu Sungai Tengah", namaPenyelenggara: "Muhammad Hasbi Ridhani, Lc",
};
const SBK_SK_BAWAAN = {
  "sk-2026-001": {
    nomor: "001/SK-PKBM/Al Umm-HST/XII/2026", ditetapkan: "2026-12-21", mulai: "2027-01-01",
    oleh: "Ketua Yayasan Al Umm Hulu Sungai Tengah", ketua: "Muhammad Hasbi Ridhani, Lc",
    sebelum: "001/SK-PKBM/Al Umm-HST/VII/2022 (1 Juli 2022)",
    susunan: [{ nama: "Ryan Nugroho, S.H., M.A.", jabatan: "Kepala PKBM" }, { nama: "Melda Nurhamna, S.Pd.I", jabatan: "Sekretaris" }, { nama: "Dewi Susilawati", jabatan: "Bendahara" }],
  },
};
const SBK_ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const _sbkTglLayar = (iso) => { if (!iso) return "–"; const x = new Date(iso + "T00:00:00"); return isNaN(x) ? iso : x.toLocaleDateString(typeof brLokal === "function" ? brLokal() : "id-ID", { day: "numeric", month: "long", year: "numeric" }); };
const _sbkHariIni = () => (typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10));
const _sbkIzin = () => ({ ...SBK_IZIN, ...(((SBK.d || {}).izin) || {}) });
function _sbkSkList() {
  const simpan = (SBK.d || {}).sk || {}, semua = { ...SBK_SK_BAWAAN };
  Object.keys(simpan).forEach((id) => { if (simpan[id]) semua[id] = { ...(semua[id] || {}), ...simpan[id] }; else delete semua[id]; });
  return Object.entries(semua).map(([id, v]) => ({ id, ...v })).sort((a, b) => String(b.ditetapkan || "").localeCompare(String(a.ditetapkan || "")));
}
function _sbkSkJabatan(re) { const sk = _sbkSkList().find((x) => (x.susunan || []).some((o) => re.test(o.jabatan || ""))); return sk ? sk.nomor : ""; }
const _sbkArsipList = () => Object.entries(((SBK.d || {}).arsip) || {}).filter(([, v]) => v).map(([id, v]) => ({ id, ...v })).sort((a, b) => String(b.tgl || "").localeCompare(String(a.tgl || "")) || String(b.t || "").localeCompare(String(a.t || "")));
// Nomor baku bersama Arsip Surat (src/arsip-surat.js): kode/urut/PKBM-AU/bulan/tahun, urut satu deret untuk semua surat keluar
function _sbkNomorBaru(tgl, j) {
  if (typeof asrNomorBaru === "function") return asrNomorBaru(asrKodeJenis(j || "buka"), tgl || _sbkHariIni());
  const iso = tgl || _sbkHariIni(), th = iso.slice(0, 4), bl = +iso.slice(5, 7) || 1;
  const urut = _sbkArsipList().filter((a) => String(a.nomor || "").endsWith("/" + th)).map((a) => parseInt(a.nomor, 10) || 0);
  return `${String((urut.length ? Math.max(...urut) : 0) + 1).padStart(3, "0")}/PKBM-AU/${SBK_ROMAWI[bl - 1]}/${th}`;
}
const _sbkPerihal = (j) => ({ buka: "Permohonan Pembukaan Rekening Tabungan Organisasi", wifi: "Permohonan Balik Nama Akun IndiHome" })[j] || "Permohonan Perubahan Spesimen Tanda Tangan Rekening";

// ── tampilan ──
function _sbkSegel() {
  const z = _sbkIzin(), habis = z.sampai && z.sampai < _sbkHariIni();
  return `<div class="sbk-segel ${habis ? "sbk-habis" : ""}" role="note"><span class="sbk-segel-cap" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.2 1.6 2.7-.1.9 2.6 2.2 1.6-.8 2.6.8 2.6-2.2 1.6-.9 2.6-2.7-.1L12 21.5l-2.2-1.6-2.7.1-.9-2.6L4 15.8l.8-2.6L4 10.6l2.2-1.6.9-2.6 2.7.1z"/><path d="m8.6 12.2 2.3 2.3 4.6-4.8"/></svg></span>
    <span><b>${_sbkE(t("sbkBerizin"))}</b><small>${_sbkE(t("sbkIzinJudul"))} · ${_sbkE(z.nomor)}</small>${habis ? `<em>${_sbkE(t("sbkIzinHabis"))} · ${_sbkE(_sbkTglLayar(z.sampai))}</em>` : !z.sampai ? `<small>✓ ${_sbkE(t("sbkIzinTetapK"))}</small>` : ""}</span></div>`;
}
function _sbkTombolBerkas(berkas, lihat, unggah) {
  return berkas ? `<button class="btn btn-accent btn-sm" onclick="${lihat}">${_sbkE(t("sbkLihat"))}</button><button class="btn btn-ghost btn-sm" onclick="${unggah}">${_sbkE(t("sbkGantiBerkas"))}</button>`
    : `<button class="btn btn-outline btn-sm" onclick="${unggah}">${_sbkE(t("sbkUnggah"))}</button><span class="sbk-ket">${_sbkE(t("sbkBelumBerkas"))}</span>`;
}
function _sbkKartuIzin() {
  const z = _sbkIzin(), habis = z.sampai && z.sampai < _sbkHariIni();
  const r = (l, v) => `<div><dt>${_sbkE(t(l))}</dt><dd>${v}</dd></div>`;
  return `<section class="bd-kt3 sbk-k6 sbk-dok"><div class="bd-hd"><span class="bd-ik3 sbk-ik"><img src="assets/beranda/piagam.webp" alt=""></span><h2>${_sbkE(t("sbkIzinJudul"))}</h2>
      <span class="bd-cp ${habis ? "bd-no" : "bd-ok"}">${_sbkE(t(habis ? "sbkIzinHabis" : "sbkIzinAktif"))}</span></div>
    <dl class="sbk-dl">${r("sbkIzinNo", `<b class="sbk-no">${_sbkE(z.nomor)}</b>`)}${r("sbkIzinOleh", _sbkE(z.penerbit))}${r("sbkIzinTerbit", _sbkE(_sbkTglLayar(z.terbit)))}
      ${r("sbkIzinBerdiri", _sbkE(_sbkTglLayar(z.berdiri)))}${r("sbkIzinPeny", `${_sbkE(z.penyelenggara)}<br><small>${_sbkE(z.namaPenyelenggara)}</small>`)}
      ${r("sbkIzinBerlaku", z.sampai ? `${_sbkE(_sbkTglLayar(z.mulai))} – ${_sbkE(_sbkTglLayar(z.sampai))}` : `<b>${_sbkE(t("sbkIzinTetap"))}</b><br><small>${_sbkE(t("sbkIzinTerbit"))} ${_sbkE(_sbkTglLayar(z.mulai))}</small>`)}</dl>
    ${habis ? `<p class="sbk-awas">⚠ ${_sbkE(t("sbkIzinHabisK"))}</p>` : ""}
    <div class="sbk-aksi">${_sbkTombolBerkas(z.berkas, "sbkLihatIzin()", "sbkUnggahIzin()")}</div></section>`;
}
function _sbkKartuSk() {
  const L = _sbkSkList(), sk = L[0];
  if (!sk) return `<section class="bd-kt3 sbk-k6"><div class="bd-hd"><h2>${_sbkE(t("sbkSkJudul"))}</h2></div><div class="empty-state">${_sbkE(t("sbkSkBelum"))}<br><button class="btn btn-accent btn-sm" onclick="sbkFormSk()">${_sbkE(t("sbkSkTambah"))}</button></div></section>`;
  const r = (l, v) => `<div><dt>${_sbkE(t(l))}</dt><dd>${v}</dd></div>`;
  return `<section class="bd-kt3 sbk-k6 sbk-dok"><div class="bd-hd"><span class="bd-ik3 sbk-ik"><img src="assets/beranda/jurnal.webp" alt=""></span><h2>${_sbkE(t("sbkSkJudul"))}</h2>
      <span class="bd-cp">${_sbkE(t("sbkSkTerbaru"))}</span><button class="bd-tx" onclick="sbkRiwayatSk()">${_sbkE(t("sbkSkRiwayat"))} (${L.length})</button></div>
    <dl class="sbk-dl">${r("sbkSkNomor", `<b class="sbk-no">${_sbkE(sk.nomor)}</b>`)}${r("sbkSkOleh", `${_sbkE(sk.oleh || "")}${sk.ketua ? `<br><small>${_sbkE(sk.ketua)}</small>` : ""}`)}
      ${r("sbkSkDitetapkan", _sbkE(_sbkTglLayar(sk.ditetapkan)))}${r("sbkSkMulai", _sbkE(_sbkTglLayar(sk.mulai)))}</dl>
    <div class="sbk-sub">${_sbkE(t("sbkSkSusunan"))}</div>
    <ul class="sbk-orang">${(sk.susunan || []).map((o) => `<li><b>${_sbkE(o.nama)}</b><span class="bd-cp">${_sbkE(o.jabatan)}</span></li>`).join("")}</ul>
    <p class="sbk-ket">✓ ${_sbkE(t("sbkSkDipakai"))}</p>
    <div class="sbk-aksi">${_sbkTombolBerkas(sk.berkas, `sbkLihatSk('${sk.id}')`, `sbkUnggahSk('${sk.id}')`)}<button class="btn btn-ghost btn-sm" onclick="sbkFormSk()">${_sbkE(t("sbkSkTambah"))}</button></div></section>`;
}
function _sbkKartuArsip() {
  const L = _sbkArsipList();
  return `<section class="bd-kt3 bd-k12"><div class="bd-hd"><span class="bd-ik3 sbk-ik"><img src="assets/beranda/amplop.webp" alt=""></span><h2>${_sbkE(t("sbkArsip"))}</h2><span class="bd-cp"><b>${L.length}</b> ${_sbkE(t("sbkSurat"))}</span>${typeof asrBuka === "function" ? `<button class="bd-tx" onclick="rgBukaPengelola('pg-arsip-surat')">${_sbkE(t("asrJudul"))} ›</button>` : ""}</div>
    ${L.length ? `<div class="sbk-gulir"><table class="simple-table sbk-tabel"><thead><tr><th>${_sbkE(t("sbkNomor"))}</th><th>${_sbkE(t("sbkTanggal"))}</th><th>${_sbkE(t("sbkPerihal"))}</th><th>${_sbkE(t("sbkOleh"))}</th><th></th></tr></thead>
      <tbody>${L.map((a) => `<tr><td class="sbk-no">${_sbkE(a.nomor || "–")}</td><td>${_sbkE(_sbkTglLayar(a.tgl))}</td><td>${_sbkE(a.perihal || "")}${a.diubah ? ` <span class="bd-cp">${_sbkE(t("sbkDiperbaiki"))}</span>` : ""}</td><td>${_sbkE(a.oleh || "")}</td>
        <td class="sbk-tb"><button class="btn btn-ghost btn-sm" onclick="sbkForm('${_sbkE(a.jenis)}','${_sbkE(a.id)}')">${_sbkE(t("sbkUbah"))}</button><button class="btn btn-outline btn-sm" onclick="sbkCetakUlang('${_sbkE(a.id)}')">${_sbkE(t("sbkCetakUlang"))}</button><button class="btn btn-ghost btn-sm" aria-label="${_sbkE(t("sbkHapus"))}" onclick="sbkHapusArsip('${_sbkE(a.id)}')">✕</button></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty-state">${_sbkE(t("sbkArsipKosong"))}<br><button class="btn btn-accent btn-sm" onclick="sbkForm('spes')">${_sbkE(t("sbkCetak"))}</button></div>`}</section>`;
}

// ── aksi ──
function sbkLihatIzin() { const b = _sbkIzin().berkas; if (b) arsipLihat(b); else sbkUnggahIzin(); }
function sbkLihatSk(id) { const sk = id ? _sbkSkList().find((x) => x.id === id) : _sbkSkList()[0]; if (sk && sk.berkas) arsipLihat(sk.berkas); else if (sk) sbkUnggahSk(sk.id); }
async function _sbkUnggahBerkas(folder, nama) {
  const f = await arsipPilihBerkas("image/*,application/pdf"); if (!f) return null;
  toast(t("sbkMengunggah"), "info");
  try { const h = await arsipUnggah(f, { jalur: ["13 Dokumen Lembaga", folder], nama, ket: nama, asli: true }); return { id: h.id, url: h.url, nama: h.nama, t: new Date().toISOString(), oleh: STATE.guruNama || "" }; }
  catch (e) { toast(t("sbkGagal") + ": " + (e.message || e), "err"); return null; }
}
async function sbkUnggahIzin() {
  const b = await _sbkUnggahBerkas("Izin Operasional", "Izin Operasional " + SBK_IZIN.nomor.replace(/\//g, "-")); if (!b) return;
  if (await _sbkTulis({ izin: { berkas: b } })) { toast(t("sbkTerunggah"), "ok"); sbkGambar(); }
}
async function sbkUnggahSk(id) {
  const sk = _sbkSkList().find((x) => x.id === id); if (!sk) return;
  const b = await _sbkUnggahBerkas("SK Pengelola", "SK Pengelola " + String(sk.nomor).replace(/\//g, "-")); if (!b) return;
  const { id: _, ...isi } = sk;
  if (await _sbkTulis({ sk: { [id]: { ...isi, berkas: b } } })) { toast(t("sbkTerunggah"), "ok"); if (STATE.currentPage === "pg-surat") sbkGambar(); }
}
function sbkRiwayatSk() {
  const L = _sbkSkList();
  openModal(`<h3>${_sbkE(t("sbkSkRiwayat"))}</h3><div class="sbk-riwayat">${L.map((sk, i) => `<div class="sbk-rw"><div><b class="sbk-no">${_sbkE(sk.nomor)}</b> ${i ? "" : `<span class="bd-cp bd-ok">${_sbkE(t("sbkSkTerbaru"))}</span>`}
      <small>${_sbkE(t("sbkSkDitetapkan"))} ${_sbkE(_sbkTglLayar(sk.ditetapkan))} · ${_sbkE(t("sbkSkMulai"))} ${_sbkE(_sbkTglLayar(sk.mulai))}</small>
      <small>${(sk.susunan || []).map((o) => `${_sbkE(o.nama)} (${_sbkE(o.jabatan)})`).join(" · ")}</small>${sk.sebelum ? `<small>${_sbkE(t("sbkSkSebelum"))}: ${_sbkE(sk.sebelum)}</small>` : ""}</div>
    <div class="sbk-tb">${sk.berkas ? `<button class="btn btn-accent btn-sm" onclick="sbkLihatSk('${sk.id}')">${_sbkE(t("sbkLihat"))}</button>` : `<button class="btn btn-outline btn-sm" onclick="sbkUnggahSk('${sk.id}')">${_sbkE(t("sbkUnggah"))}</button>`}</div></div>`).join("")}</div>
    <div class="sbk-tombol"><button class="btn btn-accent" onclick="sbkFormSk()">${_sbkE(t("sbkSkTambah"))}</button></div>`, { lebar: true });
}
function sbkFormSk() {
  const L = _sbkSkList(), lama = L[0];
  const f = (id, lbl, v = "", tipe = "text") => `<label class="field"><span class="form-label">${_sbkE(t(lbl))}</span><input class="input" id="sbksk-${id}" type="${tipe}" value="${_sbkE(v)}"></label>`;
  openModal(`<h3>${_sbkE(t("sbkSkTambah"))}</h3><div class="sbk-form">
    ${f("nomor", "sbkSkNomor")}${f("oleh", "sbkSkOleh", lama ? lama.oleh : "Ketua Yayasan Al Umm Hulu Sungai Tengah")}
    ${f("ditetapkan", "sbkSkDitetapkan", _sbkHariIni(), "date")}${f("mulai", "sbkSkMulai", "", "date")}
    <label class="field sbk-penuh"><span class="form-label">${_sbkE(t("sbkSkSusunan"))}</span><textarea class="input" id="sbksk-susunan" rows="4" placeholder="${_sbkE(t("sbkSkSusunanK"))}">${_sbkE((lama ? lama.susunan || [] : []).map((o) => `${o.nama} — ${o.jabatan}`).join("\n"))}</textarea><small class="sbk-ket">${_sbkE(t("sbkSkSusunanK"))}</small></label>
    <label class="field sbk-penuh"><span class="form-label">${_sbkE(t("sbkSkBerkas"))}</span><input class="input" id="sbksk-berkas" type="file" accept="image/*,application/pdf"></label>
  </div><div class="sbk-tombol"><button class="btn btn-accent" onclick="sbkSimpanSk()">${_sbkE(t("sbkSimpan"))}</button></div>`, { lebar: true });
}
async function sbkSimpanSk() {
  const v = (k) => ((qs("sbksk-" + k) || {}).value || "").trim(), lama = _sbkSkList()[0];
  if (!v("nomor") || !v("ditetapkan")) { toast(t("sbkSkKurang"), "warn"); return; }
  const susunan = v("susunan").split(/\n+/).map((b) => b.split(/\s+[—–-]\s+/)).filter((p) => p[0] && p[0].trim()).map((p) => ({ nama: p[0].trim(), jabatan: (p.slice(1).join(" - ") || "").trim() }));
  const sk = { nomor: v("nomor"), oleh: v("oleh"), ditetapkan: v("ditetapkan"), mulai: v("mulai"), susunan, ketua: lama ? lama.ketua || "" : "", sebelum: lama ? lama.nomor : "", dibuat: new Date().toISOString(), dibuatOleh: STATE.guruNama || "" };
  const file = (qs("sbksk-berkas") || {}).files && qs("sbksk-berkas").files[0];
  if (file) {
    toast(t("sbkMengunggah"), "info");
    try { const h = await arsipUnggah(file, { jalur: ["13 Dokumen Lembaga", "SK Pengelola"], nama: "SK Pengelola " + sk.nomor.replace(/\//g, "-"), ket: sk.nomor, asli: true }); sk.berkas = { id: h.id, url: h.url, nama: h.nama, t: sk.dibuat, oleh: sk.dibuatOleh }; }
    catch (e) { toast(t("sbkGagal") + ": " + (e.message || e), "err"); return; }
  }
  if (await _sbkTulis({ sk: { ["sk" + Date.now().toString(36)]: sk } })) { toast(t("sbkTersimpan"), "ok"); closeModal(); sbkGambar(); }
}
function sbkCetakUlang(id) {
  const a = _sbkArsipList().find((x) => x.id === id); if (!a || !a.d) return;
  const w = window.open("", "_blank"); if (!w) { toast(t("sbkPopup"), "err"); return; }
  w.document.write(_sbkHtmlCetak(a.jenis, a.d)); w.document.close();
}
async function sbkHapusArsip(id) {
  if (!(await konfirmasiTema(t("sbkHapusTanya"), { judul: t("sbkArsip"), teksYa: t("sbkHapus") }))) return;
  if (await _sbkTulis({ arsip: { [id]: null } })) { toast(t("sbkTerhapus"), "ok"); sbkGambar(); }
}
