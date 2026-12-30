// ============================================================
//  KEBIJAKAN HONDA (29 Des 2026) — Ruang Pengelola, halaman "pg-khonda", awalan khd
//  Isi awal = dokumen "Kebijakan HONDA.doc" (Yayasan Al Umm – PKBM Al Umm Barabai, Non-ASN).
//  Bisa diubah per tahun: kv "honda:kebijakan:<tahun>" (tiap bagian kunci sendiri, digabung lewat _kvGabung),
//  daftar tahun di kv "honda:kebijakan" { daftar: { "2026": true } }.
//  Hitungan penerima memakai data menu Honda (DN_ISI.honda, khusus Admin utama): ijazah (pend) & TMT dari sana,
//  kategori (Full Time / Part Time / Cuti) dipilih sekali per orang → orang: { "<id honda>": { kat, ij, masa, kuliah, ikut } }.
//  Presentasi rapat: layar penuh, panah/klik pindah, laser (L), pena (P), hapus coretan (C), ubah bagian (E), Esc tutup.
// ============================================================
Object.assign(I18N.id, {
  khdJudul: "Kebijakan Honda", khdSub: "Aturan penerima, potongan, dan dana kesejahteraan tutor. Bisa diubah tiap tahun.", khdKelola: "Kelola", khdSajikan: "Mulai Presentasi",
  khdUbah: "Ubah", khdSimpan: "Simpan", khdTersimpan: "Tersimpan", khdGagal: "Gagal menyimpan", khdMemuat: "Memuat kebijakan…", khdGagalMuat: "Kebijakan belum bisa dibuka", khdCobaLagi: "Coba Lagi",
  khdAwal: "Isi awal dari dokumen Kebijakan Honda, belum pernah diubah.", khdDiubah: "Terakhir diubah {0}", khdBerlaku: "Berlaku Tahun {0}", khdHanya: "Kebijakan Honda hanya untuk Pengelola.",
  khdPendahuluan: "Pendahuluan", khdKriteria: "Kriteria Penerima", khdPotong: "Kebijakan Pemotongan", khdMengapa: "Mengapa ada potongan?", khdKategori: "Kategori Potongan", khdTabelK: "Nominal yang diterima. Potongan dihitung dari jatah semula.",
  khdKelolaDana: "Pengelolaan Dana Potongan", khdGuna: "Peruntukan Dana Potongan", khdCuti: "Ketentuan Cuti", khdCatatan: "Catatan", khdNotulen: "Catatan Rapat", khdNotulenK: "Tulis keputusan dan masukan saat rapat. Tersimpan untuk tahun ini.",
  khdHitung: "Hitung Cepat", khdHitungK: "Pilih kategori, ijazah, dan masa kerja.", khdSemula: "Jatah semula (2 bulan)", khdDiterima: "Diterima", khdPotongan: "Potongan", khdIjazah: "Ijazah", khdMasa: "Masa Kerja", khdKat: "Kategori",
  khdBelumTentu: "Belum ditentukan", khdData: "Penerima Honda {0}", khdDataK: "Ijazah dan TMT diambil dari menu Honda. Kategori cukup dipilih sekali, lalu tersimpan.", khdHanyaAdmin: "Data penerima hanya terlihat oleh Admin utama.",
  khdKosongData: "Belum ada penerima Honda untuk tahun ini. Isi dulu datanya di menu Honda.", khdBukaHonda: "Buka Honda", khdIkut: "Ikut dihitung", khdKuliah: "Sedang kuliah", khdThn: "{0} thn",
  khdKurangSetahun: "Masa kerja belum 1 tahun", khdTmtKosong: "TMT belum diisi", khdPerluTentu: "Perlu ditentukan", khdLewat10: "Lebih dari 10 tahun, memakai kolom terakhir",
  khdPenerima: "Penerima", khdTotalJatah: "Total jatah", khdTotalTerima: "Total diterima", khdTotalPotong: "Dana potongan", khdPerCair: "per pencairan (2 bulan)", khdSetahun: "setahun ({0}× pencairan)", khdCairSetahun: "Pencairan dalam setahun",
  khdSebaran: "Sebaran per Ruang", khdTanpaRuang: "Belum terhubung ke Data Guru", khdRencana: "Rencana Penggunaan Dana", khdSisa: "Sisa dana", khdKurangDana: "Kekurangan dana", khdNominalSetahun: "Nominal setahun",
  khdTahunBaru: "Tahun Baru", khdTahunBaruK: "Salin kebijakan tahun ini menjadi tahun baru, lalu ubah yang berbeda.", khdTahunIsi: "Tahun kebijakan baru", khdTahunAda: "Tahun itu sudah ada", khdTahunSalah: "Tulis tahun 4 angka, misalnya 2027",
  khdCetak: "Cetak / PDF", khdCetakK: "Dokumen kebijakan rapi berkop, siap ditandatangani.", khdAsli: "Kembalikan Isi Awal", khdAsliK: "Isi kebijakan tahun ini dikembalikan ke dokumen asli. Kategori penerima dan catatan rapat tidak ikut terhapus. Lanjutkan?",
  khdDitetapkan: "Ditetapkan", khdTgl: "Tanggal", khdOleh: "Nama", khdJabatan: "Jabatan", khdSatuBaris: "Satu baris satu butir", khdNama: "Nama", khdKet: "Keterangan", khdMaksCuti: "Maksimal cuti (bulan)", khdPersenCuti: "Honda saat cuti (%)",
  khdPengantar: "Pengantar", khdAlasan: "Alasan", khdDasar: "Dasar", khdLabelIjazah: "Nama baris ijazah", khdLabelMasa: "Nama kolom masa kerja", khdJudulDok: "Judul", khdSubDok: "Sub judul", khdTambah: "Tambah Butir", khdHapus: "Hapus",
  khdSebelum: "Sebelumnya", khdBerikut: "Berikutnya", khdLaser: "Laser", khdPena: "Pena", khdHapusCoret: "Hapus Coretan", khdLayarPenuh: "Layar Penuh", khdTutup: "Tutup", khdUbahSlide: "Ubah Bagian Ini",
  khdPintasan: "Panah: pindah · L: laser · P: pena · C: hapus coretan · E: ubah · Esc: tutup", khdBahanRapat: "Bahan Rapat", khdPenutup: "Terima Kasih", khdPenutupK: "Mari bermusyawarah untuk kesejahteraan bersama.",
  khdP1: "Adil", khdP2: "Amanah", khdP3: "Transparan", khdP4: "Kebersamaan", khdDana: "Dana Potongan & Rencana", khdRingkas: "Ringkasan", khdKolomTerbaik: "Tertinggi", khdMaksBulan: "Maks. {0} bulan", khdPersenJatah: "{0}% dari jatah",
});
Object.assign(I18N.en, {
  khdJudul: "Honda Policy", khdSub: "Rules for recipients, deductions, and the tutor welfare fund. Editable every year.", khdKelola: "Manage", khdSajikan: "Start Presentation",
  khdUbah: "Edit", khdSimpan: "Save", khdTersimpan: "Saved", khdGagal: "Failed to save", khdMemuat: "Loading policy…", khdGagalMuat: "The policy could not be opened", khdCobaLagi: "Try Again",
  khdAwal: "Original content from the Honda Policy document, never edited.", khdDiubah: "Last edited {0}", khdBerlaku: "Valid For {0}", khdHanya: "The Honda Policy is for the Management office only.",
  khdPendahuluan: "Introduction", khdKriteria: "Recipient Criteria", khdPotong: "Deduction Policy", khdMengapa: "Why deductions?", khdKategori: "Deduction Categories", khdTabelK: "Amount received. Deductions are counted from the original allowance.",
  khdKelolaDana: "Managing the Deduction Fund", khdGuna: "Use of the Deduction Fund", khdCuti: "Leave Rules", khdCatatan: "Note", khdNotulen: "Meeting Notes", khdNotulenK: "Write decisions and input during the meeting. Saved for this year.",
  khdHitung: "Quick Calculator", khdHitungK: "Choose category, certificate, and years of service.", khdSemula: "Original allowance (2 months)", khdDiterima: "Received", khdPotongan: "Deduction", khdIjazah: "Certificate", khdMasa: "Years of Service", khdKat: "Category",
  khdBelumTentu: "Not set", khdData: "Honda Recipients {0}", khdDataK: "Certificate and start date come from the Honda menu. Choose each category once; it is saved.", khdHanyaAdmin: "Recipient data is visible to the main Admin only.",
  khdKosongData: "No Honda recipients for this year yet. Fill in the data in the Honda menu first.", khdBukaHonda: "Open Honda", khdIkut: "Counted", khdKuliah: "Currently studying", khdThn: "{0} yrs",
  khdKurangSetahun: "Less than 1 year of service", khdTmtKosong: "Start date is empty", khdPerluTentu: "Needs a decision", khdLewat10: "More than 10 years, using the last column",
  khdPenerima: "Recipients", khdTotalJatah: "Total allowance", khdTotalTerima: "Total received", khdTotalPotong: "Deduction fund", khdPerCair: "per payout (2 months)", khdSetahun: "per year ({0}× payouts)", khdCairSetahun: "Payouts per year",
  khdSebaran: "Spread per Unit", khdTanpaRuang: "Not linked to Teacher Data yet", khdRencana: "Fund Use Plan", khdSisa: "Remaining fund", khdKurangDana: "Fund shortfall", khdNominalSetahun: "Amount per year",
  khdTahunBaru: "New Year", khdTahunBaruK: "Copy this year's policy into a new year, then edit what differs.", khdTahunIsi: "New policy year", khdTahunAda: "That year already exists", khdTahunSalah: "Write a 4-digit year, e.g. 2027",
  khdCetak: "Print / PDF", khdCetakK: "A neat letterhead policy document, ready to sign.", khdAsli: "Restore Original", khdAsliK: "This year's policy text returns to the original document. Recipient categories and meeting notes are kept. Continue?",
  khdDitetapkan: "Set", khdTgl: "Date", khdOleh: "Name", khdJabatan: "Position", khdSatuBaris: "One item per line", khdNama: "Name", khdKet: "Description", khdMaksCuti: "Maximum leave (months)", khdPersenCuti: "Honda during leave (%)",
  khdPengantar: "Introduction", khdAlasan: "Reason", khdDasar: "Basis", khdLabelIjazah: "Certificate row names", khdLabelMasa: "Service column names", khdJudulDok: "Title", khdSubDok: "Subtitle", khdTambah: "Add Item", khdHapus: "Delete",
  khdSebelum: "Previous", khdBerikut: "Next", khdLaser: "Laser", khdPena: "Pen", khdHapusCoret: "Clear Drawing", khdLayarPenuh: "Full Screen", khdTutup: "Close", khdUbahSlide: "Edit This Part",
  khdPintasan: "Arrows: move · L: laser · P: pen · C: clear · E: edit · Esc: close", khdBahanRapat: "Meeting Material", khdPenutup: "Thank You", khdPenutupK: "Let us deliberate for our shared welfare.",
  khdP1: "Fair", khdP2: "Trustworthy", khdP3: "Transparent", khdP4: "Togetherness", khdDana: "Deduction Fund & Plan", khdRingkas: "Summary", khdKolomTerbaik: "Highest", khdMaksBulan: "Max. {0} months", khdPersenJatah: "{0}% of allowance",
});
Object.assign(I18N.ar, {
  khdJudul: "سياسة الحافز المحلي (هوندا)", khdSub: "قواعد المستحقين والاستقطاعات وصندوق رعاية المعلمين. قابلة للتعديل كل سنة.", khdKelola: "إدارة", khdSajikan: "بدء العرض",
  khdUbah: "تعديل", khdSimpan: "حفظ", khdTersimpan: "تم الحفظ", khdGagal: "فشل الحفظ", khdMemuat: "جارٍ تحميل السياسة…", khdGagalMuat: "تعذّر فتح السياسة", khdCobaLagi: "حاول مرة أخرى",
  khdAwal: "المحتوى الأصلي من وثيقة سياسة هوندا، لم يُعدَّل بعد.", khdDiubah: "آخر تعديل {0}", khdBerlaku: "سارية لسنة {0}", khdHanya: "سياسة هوندا خاصة بمكتب الإدارة.",
  khdPendahuluan: "مقدمة", khdKriteria: "شروط المستحقين", khdPotong: "سياسة الاستقطاع", khdMengapa: "لماذا الاستقطاع؟", khdKategori: "فئات الاستقطاع", khdTabelK: "المبلغ المستلَم، والاستقطاع محسوب من الحصة الأصلية.",
  khdKelolaDana: "إدارة أموال الاستقطاع", khdGuna: "مصارف أموال الاستقطاع", khdCuti: "أحكام الإجازة", khdCatatan: "ملاحظة", khdNotulen: "محضر الاجتماع", khdNotulenK: "اكتب القرارات والمقترحات أثناء الاجتماع، وتُحفظ لهذه السنة.",
  khdHitung: "حساب سريع", khdHitungK: "اختر الفئة والمؤهل ومدة الخدمة.", khdSemula: "الحصة الأصلية (شهران)", khdDiterima: "المستلَم", khdPotongan: "الاستقطاع", khdIjazah: "المؤهل", khdMasa: "مدة الخدمة", khdKat: "الفئة",
  khdBelumTentu: "لم تُحدَّد", khdData: "مستحقو هوندا {0}", khdDataK: "المؤهل وتاريخ المباشرة من قائمة هوندا. تُختار الفئة مرة واحدة ثم تُحفظ.", khdHanyaAdmin: "بيانات المستحقين يراها المسؤول الرئيسي فقط.",
  khdKosongData: "لا يوجد مستحقون لهذه السنة بعد. أدخل البيانات في قائمة هوندا أولًا.", khdBukaHonda: "فتح هوندا", khdIkut: "مشمول بالحساب", khdKuliah: "يدرس حاليًا", khdThn: "{0} سنة",
  khdKurangSetahun: "مدة الخدمة أقل من سنة", khdTmtKosong: "تاريخ المباشرة فارغ", khdPerluTentu: "يحتاج إلى تحديد", khdLewat10: "أكثر من 10 سنوات، يُستخدم العمود الأخير",
  khdPenerima: "المستحقون", khdTotalJatah: "إجمالي الحصص", khdTotalTerima: "إجمالي المستلَم", khdTotalPotong: "أموال الاستقطاع", khdPerCair: "لكل صرف (شهران)", khdSetahun: "في السنة ({0} صرفات)", khdCairSetahun: "عدد الصرفات في السنة",
  khdSebaran: "التوزيع حسب الوحدة", khdTanpaRuang: "غير مرتبط ببيانات المعلمين بعد", khdRencana: "خطة استخدام الأموال", khdSisa: "المتبقي", khdKurangDana: "العجز", khdNominalSetahun: "المبلغ في السنة",
  khdTahunBaru: "سنة جديدة", khdTahunBaruK: "انسخ سياسة هذه السنة إلى سنة جديدة ثم عدّل المختلف.", khdTahunIsi: "سنة السياسة الجديدة", khdTahunAda: "هذه السنة موجودة", khdTahunSalah: "اكتب السنة بأربعة أرقام، مثل 2027",
  khdCetak: "طباعة / PDF", khdCetakK: "وثيقة السياسة بترويسة رسمية جاهزة للتوقيع.", khdAsli: "استعادة الأصل", khdAsliK: "يعود نص سياسة هذه السنة إلى الوثيقة الأصلية، وتبقى فئات المستحقين ومحضر الاجتماع. هل تتابع؟",
  khdDitetapkan: "الاعتماد", khdTgl: "التاريخ", khdOleh: "الاسم", khdJabatan: "المنصب", khdSatuBaris: "بند واحد في كل سطر", khdNama: "الاسم", khdKet: "الوصف", khdMaksCuti: "أقصى مدة للإجازة (شهر)", khdPersenCuti: "هوندا أثناء الإجازة (٪)",
  khdPengantar: "تمهيد", khdAlasan: "السبب", khdDasar: "الأساس", khdLabelIjazah: "أسماء صفوف المؤهل", khdLabelMasa: "أسماء أعمدة مدة الخدمة", khdJudulDok: "العنوان", khdSubDok: "العنوان الفرعي", khdTambah: "إضافة بند", khdHapus: "حذف",
  khdSebelum: "السابق", khdBerikut: "التالي", khdLaser: "مؤشر ليزر", khdPena: "قلم", khdHapusCoret: "مسح الرسم", khdLayarPenuh: "ملء الشاشة", khdTutup: "إغلاق", khdUbahSlide: "تعديل هذا الجزء",
  khdPintasan: "الأسهم: تنقّل · L: ليزر · P: قلم · C: مسح · E: تعديل · Esc: إغلاق", khdBahanRapat: "مادة الاجتماع", khdPenutup: "شكرًا لكم", khdPenutupK: "فلنتشاور من أجل الخير المشترك.",
  khdP1: "عدل", khdP2: "أمانة", khdP3: "شفافية", khdP4: "تكافل", khdDana: "أموال الاستقطاع والخطة", khdRingkas: "ملخص", khdKolomTerbaik: "الأعلى", khdMaksBulan: "حتى {0} أشهر", khdPersenJatah: "{0}٪ من الحصة",
});

// ── Isi awal (dokumen asli) ──
const KBH_RB = (a) => a.map((r) => r.map((v) => v * 1000));
function KBH_BAWAAN() {
  return {
    judul: "Kebijakan Penerima dan Pengelolaan Honor Daerah (Honda)",
    sub: "Pegawai Yayasan Al Umm – PKBM Al Umm Barabai (Non-ASN)",
    pembuka: "Dalam rangka mewujudkan pengelolaan Honor Daerah (Honda) yang adil, transparan, dan berorientasi pada kesejahteraan bersama, ditetapkan beberapa kebijakan sebagai berikut:",
    kriteria: [
      "Pegawai yang telah memiliki masa kerja minimal satu tahun, dengan tetap mempertimbangkan etos kerja, loyalitas, dedikasi, dan kontribusi terhadap lembaga.",
      "Siap untuk terlibat langsung/tidak langsung dalam kegiatan kePKBMan (secara khusus).",
      "Dipertimbangkan asas adil dan merata sesuai data pagu BOSP (banyaknya peserta didik per jenjang).",
    ],
    potongDasar: "Pemotongan Honda diberlakukan secara proporsional dengan mempertimbangkan jenjang ijazah dan masa kerja masing-masing penerima.",
    potongAlasan: "Kebijakan ini diberlakukan karena tidak seluruh pegawai yayasan mendapatkan kesempatan untuk menerima Honda. Apabila seluruh pegawai yayasan memperoleh Honda, maka kebijakan pemotongan ini tidak perlu diberlakukan.",
    semula: 900000,
    ijazah: ["SMA tidak kuliah", "SMA sedang kuliah", "D2/D3", "S1", "S2"],
    masa: ["1–2 thn", "3–4 thn", "5–6 thn", "7–8 thn", "9–10 thn"],
    kat: [
      { id: "ft", nama: "Pegawai Full Time", ket: "Musyrif/musyrifah asrama", tabel: KBH_RB([[600, 650, 700, 750, 800], [620, 670, 720, 770, 820], [640, 690, 740, 790, 840], [670, 720, 770, 820, 870], [700, 750, 800, 850, 900]]) },
      { id: "pt", nama: "Pegawai Part Time", ket: "Masuk per jam pelajaran; kurang 25% dari full time", tabel: KBH_RB([[450, 490, 525, 565, 600], [465, 505, 540, 580, 615], [480, 520, 555, 595, 630], [505, 540, 580, 615, 655], [525, 565, 600, 640, 675]]) },
      { id: "ftc", nama: "Pegawai Full Time Cuti", ket: "Kurang 50% dari jatah asal", tabel: KBH_RB([[300, 325, 350, 375, 400], [310, 335, 360, 385, 410], [320, 345, 370, 395, 420], [335, 360, 385, 410, 435], [350, 375, 400, 425, 450]]) },
      { id: "ptc", nama: "Pegawai Part Time Cuti", ket: "Kurang 50% dari jatah asal", tabel: KBH_RB([[225, 245, 265, 280, 300], [235, 250, 270, 290, 310], [240, 260, 280, 295, 315], [250, 270, 290, 310, 325], [265, 280, 300, 320, 340]]) },
    ],
    pengelolaan: "Dana hasil pemotongan Honda dikelola oleh penanggung jawab khusus yang ditunjuk, dengan persetujuan penyelenggara lembaga. Pengelolaan dana harus dilakukan secara amanah dan dapat dipertanggungjawabkan.",
    gunaPengantar: "Dana potongan Honda sepenuhnya diperuntukkan bagi tambahan kesejahteraan seluruh tutor pada jenjang masing-masing, dengan penggunaan antara lain:",
    guna: [{ t: "Subsidi pengadaan seragam tutor.", rp: 0 }, { t: "Jamuan atau konsumsi tutor pada kesempatan tertentu.", rp: 0 }, { t: "Iuran ASTINA.", rp: 0 }, { t: "Santunan bagi tutor yang mengalami musibah.", rp: 0 }, { t: "Kebutuhan lain yang relevan dan bertujuan menunjang kesejahteraan tutor.", rp: 0 }],
    cutiMaks: 4, cutiPersen: 50,
    cuti: [
      "Pegawai yang mengambil cuti tetap berhak menerima Honda selama maksimal empat bulan masa cuti, dengan nominal hanya sebesar 50% dari jatah Honda semula.",
      "Jika masih menambah cuti, maka hak penerimaan Honda akan dialihkan secara internal kepada pegawai lain yang siap menjalankan tugas dan memenuhi ketentuan lembaga.",
      "Dalam proses pengalihan tersebut, nama penerima awal tetap digunakan untuk keperluan administrasi rekening, sedangkan pengelolaan dan pembagian nominal mengikuti ketentuan internal yang berlaku. Penerima awal hanya memperoleh hak sebatas penggunaan nama rekening yang bersangkutan dan tidak lagi memiliki hak atas keseluruhan nominal Honda yang dialihkan.",
    ],
    catatan: "Seluruh kebijakan ini disusun secara proporsional dengan mengedepankan prinsip keadilan, amanah, transparansi, dan semangat kebersamaan demi kesejahteraan seluruh keluarga besar Yayasan Al Umm.",
    cair: 6, tetap: { tgl: "", oleh: "", jabatan: "" }, notulen: "", orang: {},
  };
}
const KBH_ISI = ["judul", "sub", "pembuka", "kriteria", "potongDasar", "potongAlasan", "semula", "ijazah", "masa", "kat", "pengelolaan", "gunaPengantar", "guna", "cutiMaks", "cutiPersen", "cuti", "catatan", "cair", "tetap"];
const KBH = { th: "2026", daftar: {}, simpan: {}, v: null, kat: 0, sl: 0, alat: "", hit: { k: 0, i: 3, m: 0 } };
const _khdKunci = (th) => "honda:kebijakan:" + th;
const _khdE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s == null ? "" : s)) : String(s == null ? "" : s));
const _khdRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _khdRb = (n) => Math.round((Number(n) || 0) / 1000).toLocaleString("id-ID") + "rb";
const _khdBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof rgAkses === "function" && rgAkses("Pg") === "U");
const _khdTh = (k, n) => (typeof brT === "function" ? brT(k, n) : t(k).replace("{0}", n));

// ── Muat & simpan ──
async function khdBuka() {
  if (!_khdBoleh()) { toast(t("khdHanya"), "warn"); return; }
  const sec = _rgBukaHal("pg-khonda", t("khdJudul"), typeof loadingHTML === "function" ? loadingHTML(t("khdMemuat")) : `<div class="card">${_khdE(t("khdMemuat"))}</div>`);
  try {
    const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "honda:kebijakan").maybeSingle(); if (r.error) throw r.error;
    KBH.daftar = ((r.data && r.data.nilai) || {}).daftar || {};
    if (!KBH.daftar[KBH.th] && Object.keys(KBH.daftar).length && !KBH.dipilih) KBH.th = Object.keys(KBH.daftar).sort().pop();
    await _khdMuatTahun(KBH.th);
  } catch (e) { sec.innerHTML = `<div class="card empty-state">${_khdE(t("khdGagalMuat"))}: ${_khdE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="khdBuka()">${_khdE(t("khdCobaLagi"))}</button></div>`; return; }
  _khdGaya(); khdGambar();
  if (typeof isAdmin === "function" && isAdmin() && typeof _dnMuatServer === "function") { // data penerima (terenkripsi, khusus Admin)
    try { await Promise.all([_dnMuatServer(), typeof _hdMuatGuru === "function" && !(HD.guru || []).length ? _hdMuatGuru() : null]); } catch (e) { console.warn("Honda:", e); }
    _khdSegarData();
  }
}
async function _khdMuatTahun(th) {
  const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", _khdKunci(th)).maybeSingle(); if (r.error) throw r.error;
  KBH.th = th; KBH.simpan = (r.data && r.data.nilai) || {}; _khdSusun();
}
function _khdSusun() { const b = KBH_BAWAAN(), s = KBH.simpan || {}; KBH.v = { ...b }; Object.keys(s).forEach((k) => { if (s[k] != null) KBH.v[k] = s[k]; }); KBH.v.orang = s.orang || {}; }
async function _khdTulis(pot) {
  try {
    const n = await _kvGabung(_khdKunci(KBH.th), { ...pot, diubah: { tgl: new Date().toISOString(), oleh: STATE.guruNama || "" } });
    KBH.simpan = n && Object.keys(n).length ? n : (typeof _kvTerapkan === "function" ? _kvTerapkan(KBH.simpan, pot) : { ...KBH.simpan, ...pot });
    if (!KBH.daftar[KBH.th]) { await _kvGabung("honda:kebijakan", { daftar: { [KBH.th]: true } }); KBH.daftar[KBH.th] = true; }
    _khdSusun(); return true;
  } catch (e) { toast(t("khdGagal") + ": " + (e.message || e), "err"); return false; }
}

// ── Hitungan ──
const _khdTahunList = () => [...new Set([...Object.keys(KBH.daftar), KBH.th])].sort();
function _khdIjDari(pend, kuliah) { const p = String(pend || "").toUpperCase(); if (/^SMA|SMK|MA\b|PAKET C/.test(p)) return kuliah ? 1 : 0; if (/^D[23]/.test(p)) return 2; if (/^S1/.test(p)) return 3; if (/^S2/.test(p)) return 4; return null; }
function _khdMasaDari(tmt, th) { if (!/^\d{4}-\d{2}-\d{2}/.test(tmt || "")) return null; const a = new Date(tmt + "T00:00:00"), z = new Date(th + "-12-31T00:00:00"); let n = z.getFullYear() - a.getFullYear(); if (z.getMonth() < a.getMonth() || (z.getMonth() === a.getMonth() && z.getDate() < a.getDate())) n--; return n; }
const _khdKolom = (m) => (m == null || m < 1 ? null : Math.min(4, Math.floor((m - 1) / 2)));
const _khdNilai = (k, i, c) => { const v = KBH.v, K = v.kat[k]; return K && i != null && c != null && K.tabel[i] ? Number(K.tabel[i][c]) || 0 : null; };
function _khdOrang(x) {
  const o = (KBH.v.orang || {})[x.id] || {}, v = KBH.v, ij = o.ij != null && o.ij !== "" ? Number(o.ij) : _khdIjDari(x.pend, o.kuliah), masa = o.masa != null && o.masa !== "" ? Number(o.masa) : _khdMasaDari(x.tmt, KBH.th);
  const k = v.kat.findIndex((z) => z.id === o.kat), kol = _khdKolom(masa), terima = k >= 0 ? _khdNilai(k, ij, kol) : null, catat = [];
  if (k < 0) catat.push(t("khdKat") + ": " + t("khdBelumTentu"));
  if (ij == null) catat.push(t("khdIjazah") + " " + (x.pend || "-") + ": " + t("khdPerluTentu"));
  if (masa == null) catat.push(t("khdTmtKosong")); else if (masa < 1) catat.push(t("khdKurangSetahun")); else if (masa > 10) catat.push(t("khdLewat10"));
  return { x, o, ij, masa, k, kol, terima, pot: terima == null ? null : v.semula - terima, catat, ikut: o.ikut !== false };
}
function _khdPenerima() {
  if (!(typeof isAdmin === "function" && isAdmin()) || typeof DN_ISI === "undefined" || !DN_ISI.honda || typeof _hdPenerima !== "function") return null;
  const a = KBH.th + "-01-01", z = KBH.th + "-12-31";
  return _hdPenerima().filter((x) => !(/^\d{4}-/.test(x.tmt || "") && x.tmt > z) && (x.status !== "Nonaktif" || (x.berhenti && x.berhenti >= a))).map(_khdOrang);
}
function _khdRingkas(L) {
  const H = L.filter((r) => r.ikut), ok = H.filter((r) => r.terima != null), cair = Number(KBH.v.cair) || 6;
  const jatah = ok.length * KBH.v.semula, terima = ok.reduce((s, r) => s + r.terima, 0), pot = jatah - terima;
  return { n: H.length, ok: ok.length, belum: H.length - ok.length, jatah, terima, pot, cair, potTh: pot * cair };
}
function _khdSebaran(L) {
  const peta = {};
  L.filter((r) => r.ikut).forEach((r) => { const g = typeof _hdGuruDari === "function" && (HD.guru || []).length ? _hdGuruDari(r.x)[0] : null, id = g && (g.ruang || [])[0]; const nama = id ? ((typeof RG !== "undefined" && (RG.daftar || []).find((z) => z.id === id)) || { nama: id }).nama : t("khdTanpaRuang"); peta[nama] = (peta[nama] || 0) + 1; });
  return Object.entries(peta).sort((a, b) => b[1] - a[1]);
}

// ── Halaman ──
function khdGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-khonda" || !KBH.v) return;
  KBH.bhs = STATE.lang;
  const v = KBH.v, d = KBH.simpan.diubah, tgl = d && d.tgl ? (typeof brLokal === "function" ? new Date(d.tgl).toLocaleDateString(brLokal(), { day: "numeric", month: "long", year: "numeric" }) : d.tgl.slice(0, 10)) : "";
  const ub = (b) => `<button class="bd-tx" onclick="khdUbah('${b}')">${_khdE(t("khdUbah"))}</button>`;
  sec.innerHTML = `<div class="bd khd" id="khd-isi">
    <section class="bd-kt3 bd-k12 khd-hero"><div class="khd-hero-isi"><span class="bd-ik3"><img src="assets/beranda/kartu.webp" alt=""></span>
      <div class="khd-hero-tx"><h2>${_khdE(t("khdJudul"))}</h2><p>${_khdE(v.judul)} · ${_khdE(v.sub)}</p></div></div>
      <div class="khd-alat"><div class="bd-pl" role="group" aria-label="${_khdE(t("khdBerlaku").replace("{0}", ""))}">${_khdTahunList().map((th) => `<button aria-pressed="${th === KBH.th}" onclick="khdTahun('${th}')">${th}</button>`).join("")}</div>
        <span class="khd-ket">${_khdE(tgl ? t("khdDiubah").replace("{0}", tgl) + (d.oleh ? " · " + d.oleh : "") : t("khdAwal"))}</span>
        <button class="nh-kaca btn btn-sm" onclick="khdKelola()">${_khdE(t("khdKelola"))}</button><button class="bd-t3 em" onclick="khdSaji(0)">${_khdE(t("khdSajikan"))}</button></div></section>
    <section class="bd-kt3 bd-k7"><div class="bd-hd"><h2>${_khdE(t("khdKriteria"))}</h2>${ub("kriteria")}</div><p class="khd-p">${_khdE(v.pembuka)}</p>
      <ol class="khd-ol">${v.kriteria.map((s) => `<li>${_khdE(s)}</li>`).join("")}</ol></section>
    <section class="bd-kt3 bd-k5"><div class="bd-hd"><h2>${_khdE(t("khdPotong"))}</h2>${ub("potong")}</div>
      <div class="khd-semula"><span>${_khdE(t("khdSemula"))}</span><b data-angka>${_khdRp(v.semula)}</b></div>
      <p class="khd-p">${_khdE(v.potongDasar)}</p><p class="khd-p khd-redup"><b>${_khdE(t("khdMengapa"))}</b> ${_khdE(v.potongAlasan)}</p></section>
    <section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${_khdE(t("khdKategori"))}</h2>${ub("kat")}</div>
      <div class="bd-pl khd-katpl" role="group" data-gk-isi="#khd-tabel">${v.kat.map((k, i) => `<button aria-pressed="${i === KBH.kat}" onclick="khdKat(${i})">${_khdE(k.nama)}</button>`).join("")}</div>
      <div id="khd-tabel">${_khdTabel(KBH.kat)}</div></section>
    <section class="bd-kt3 khd-k6"><div class="bd-hd"><h2>${_khdE(t("khdGuna"))}</h2>${ub("guna")}</div><p class="khd-p">${_khdE(v.pengelolaan)}</p><p class="khd-p">${_khdE(v.gunaPengantar)}</p>
      <ol class="khd-ol">${v.guna.map((g) => `<li>${_khdE(g.t)}${g.rp ? ` <span class="bd-cp">${_khdRp(g.rp)}</span>` : ""}</li>`).join("")}</ol></section>
    <section class="bd-kt3 khd-k6"><div class="bd-hd"><h2>${_khdE(t("khdCuti"))}</h2>${ub("cuti")}</div>
      <div class="khd-chip2"><span class="bd-cp bd-jr">${_khdE(_khdTh("khdMaksBulan", v.cutiMaks))}</span><span class="bd-cp">${_khdE(_khdTh("khdPersenJatah", v.cutiPersen))}</span></div>
      ${v.cuti.map((s) => `<p class="khd-p">${_khdE(s)}</p>`).join("")}<p class="khd-p khd-redup"><b>${_khdE(t("khdCatatan"))}:</b> ${_khdE(v.catatan)}</p></section>
    <section class="bd-kt3 bd-k12" id="khd-data">${_khdKartuData()}</section>
    <section class="bd-kt3 bd-k5"><div class="bd-hd"><h2>${_khdE(t("khdHitung"))}</h2></div><div id="khd-hit">${_khdHitungHtml("h")}</div></section>
    <section class="bd-kt3 bd-k7"><div class="bd-hd"><h2>${_khdE(t("khdNotulen"))}</h2></div><p class="khd-ket2">${_khdE(t("khdNotulenK"))}</p>
      <textarea class="input khd-notulen" id="khd-not-h" rows="5">${_khdE(v.notulen)}</textarea><div class="khd-kanan"><button class="btn btn-accent btn-sm" onclick="khdSimpanNotulen('khd-not-h',this)">${_khdE(t("khdSimpan"))}</button></div></section>
  </div>`;
}
function _khdTabel(k) {
  const v = KBH.v, K = v.kat[k]; if (!K) return "";
  const maks = Math.max(...K.tabel.flat().map(Number));
  return `<p class="khd-ket2"><b>${_khdE(K.nama)}</b>${K.ket ? " · " + _khdE(K.ket) : ""} — ${_khdE(t("khdTabelK"))}</p>
    <div class="khd-gulung"><table class="khd-tb"><thead><tr><th>${_khdE(t("khdIjazah"))} \\ ${_khdE(t("khdMasa"))}</th>${v.masa.map((m) => `<th>${_khdE(m)}</th>`).join("")}</tr></thead>
    <tbody>${v.ijazah.map((ij, i) => `<tr><th>${_khdE(ij)}</th>${v.masa.map((_, c) => { const n = Number(K.tabel[i][c]) || 0; return `<td class="${n === maks ? "top" : ""}"><b>${_khdRb(n)}</b><small>${_khdE(t("khdPotongan"))} ${_khdRb(v.semula - n)}</small></td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function khdKat(i) { KBH.kat = i; const el = qs("khd-tabel"); if (el) el.innerHTML = _khdTabel(i); qsa(".khd-katpl button").forEach((b, j) => b.setAttribute("aria-pressed", j === i)); }
function _khdKartuData() {
  const hd = `<div class="bd-hd"><h2>${_khdE(_khdTh("khdData", KBH.th))}</h2>${typeof hdBuka === "function" && typeof isAdmin === "function" && isAdmin() ? `<button class="bd-tx" onclick="hdBuka()">${_khdE(t("khdBukaHonda"))}</button>` : ""}</div>`;
  if (!(typeof isAdmin === "function" && isAdmin())) return hd + `<div class="empty-state">${_khdE(t("khdHanyaAdmin"))}</div>`;
  const L = _khdPenerima();
  if (!L) return hd + (typeof DN_ISI !== "undefined" && DN_ISI.galat ? `<div class="empty-state">${_khdE(DN_ISI.galat)}</div>` : (typeof loadingHTML === "function" ? loadingHTML(t("khdMemuat")) : ""));
  if (!L.length) return hd + `<div class="empty-state">${_khdE(t("khdKosongData"))}<br><button class="btn btn-accent btn-sm" onclick="hdBuka()">${_khdE(t("khdBukaHonda"))}</button></div>`;
  const R = _khdRingkas(L), v = KBH.v, S = _khdSebaran(L);
  const opsi = (a, val, kosong) => (kosong ? `<option value="">${_khdE(kosong)}</option>` : "") + a.map(([k, n]) => `<option value="${_khdE(k)}" ${String(k) === String(val) ? "selected" : ""}>${_khdE(n)}</option>`).join("");
  return hd + `<p class="khd-ket2">${_khdE(t("khdDataK"))}</p>
    <div class="od-rk khd-rk"><span>${_khdE(t("khdPenerima"))} <b>${R.n}</b></span><span>${_khdE(t("khdTotalJatah"))} <b>${_khdRp(R.jatah)}</b></span><span>${_khdE(t("khdTotalTerima"))} <b>${_khdRp(R.terima)}</b></span>
      <span>${_khdE(t("khdTotalPotong"))} <b>${_khdRp(R.pot)}</b> <small>${_khdE(t("khdPerCair"))}</small></span><span><b>${_khdRp(R.potTh)}</b> <small>${_khdE(_khdTh("khdSetahun", R.cair))}</small></span>
      ${R.belum ? `<span class="bd-cp bd-jr">${R.belum} ${_khdE(t("khdPerluTentu"))}</span>` : ""}</div>
    ${S.length ? `<div class="khd-sebar">${S.map(([n, j]) => `<div><span>${_khdE(n)}</span><span class="bd-tr"><i style="width:${Math.round((j / R.n) * 100)}%"></i></span><b>${j}</b></div>`).join("")}</div>` : ""}
    <div class="khd-gulung"><table class="khd-tb khd-org"><thead><tr><th>${_khdE(t("khdNama"))}</th><th>${_khdE(t("khdKat"))}</th><th>${_khdE(t("khdIjazah"))}</th><th>${_khdE(t("khdMasa"))}</th><th>${_khdE(t("khdDiterima"))}</th><th>${_khdE(t("khdPotongan"))}</th><th>${_khdE(t("khdIkut"))}</th></tr></thead><tbody>
    ${L.map((r) => `<tr class="${r.ikut ? "" : "mati"}"><td><b>${_khdE(r.x.nama)}</b><small>${_khdE(r.x.pend || "-")}${r.x.tmt ? " · TMT " + _khdE(r.x.tmt) : ""}${r.x.status === "Nonaktif" ? " · Nonaktif" : ""}</small>${r.catat.length ? `<small class="khd-kuning">${_khdE(r.catat.join(" · "))}</small>` : ""}</td>
      <td data-l="${_khdE(t("khdKat"))}"><select class="input" aria-label="${_khdE(t("khdKat"))}" onchange="khdOrang('${r.x.id}','kat',this.value)">${opsi(v.kat.map((k) => [k.id, k.nama]), r.o.kat, t("khdBelumTentu"))}</select></td>
      <td data-l="${_khdE(t("khdIjazah"))}"><select class="input" aria-label="${_khdE(t("khdIjazah"))}" onchange="khdOrang('${r.x.id}','ij',this.value)">${opsi(v.ijazah.map((n, i) => [i, n]), r.ij, t("khdPerluTentu"))}</select></td>
      <td data-l="${_khdE(t("khdMasa"))}"><input class="input khd-masa" inputmode="numeric" aria-label="${_khdE(t("khdMasa"))}" value="${r.masa == null ? "" : r.masa}" onchange="khdOrang('${r.x.id}','masa',this.value.replace(/\\D/g,''))"> <small>${_khdE(r.kol == null ? "" : v.masa[r.kol])}</small></td>
      <td data-l="${_khdE(t("khdDiterima"))}"><b>${r.terima == null ? "—" : _khdRp(r.terima)}</b></td><td data-l="${_khdE(t("khdPotongan"))}">${r.pot == null ? "—" : _khdRp(r.pot)}</td>
      <td data-l="${_khdE(t("khdIkut"))}"><input type="checkbox" aria-label="${_khdE(t("khdIkut"))}" ${r.ikut ? "checked" : ""} onchange="khdOrang('${r.x.id}','ikut',this.checked)"></td></tr>`).join("")}</tbody></table></div>`;
}
function _khdSegarData() { const el = qs("khd-data"); if (el && STATE.currentPage === "pg-khonda") el.innerHTML = _khdKartuData(); if (KBH.buka) _khdSajiGambar(0); }
async function khdOrang(id, f, val) {
  const o = { ...((KBH.v.orang || {})[id] || {}) };
  if (f === "ij") { const x = (DN_ISI.honda || {})[id] || {}; delete o.kuliah; o.ij = val === "" || Number(val) === _khdIjDari(x.pend, false) ? null : Number(val); }
  else if (f === "masa") { const x = (DN_ISI.honda || {})[id] || {}; o.masa = val === "" || Number(val) === _khdMasaDari(x.tmt, KBH.th) ? null : Number(val); }
  else if (f === "ikut") o.ikut = val ? null : false;
  else o[f] = val || null;
  Object.keys(o).forEach((k) => { if (o[k] == null) delete o[k]; });
  if (await _khdTulis({ orang: { [id]: Object.keys(o).length ? o : null } })) { if (!Object.keys(o).length) delete KBH.v.orang[id]; _khdSegarData(); }
}
async function khdTahun(th) {
  if (th === KBH.th) return;
  const lama = KBH.th, arah = th > lama ? 1 : -1;
  try { KBH.dipilih = true; await _khdMuatTahun(th); } catch (e) { toast(t("khdGagalMuat") + ": " + (e.message || e), "err"); return; }
  const isi = () => [...document.querySelectorAll("#khd-isi > section:not(.khd-hero)")];
  if (typeof gkGeser === "function") gkGeser(isi, () => khdGambar(), arah); else khdGambar();
}
function _khdHitungHtml(w) {
  const v = KBH.v, h = KBH.hit, n = _khdNilai(h.k, h.i, h.m) || 0;
  const sel = (f, a, val) => `<select class="input" onchange="KBH.hit.${f}=Number(this.value);khdHitungSegar()">${a.map((x, i) => `<option value="${i}" ${i === val ? "selected" : ""}>${_khdE(x)}</option>`).join("")}</select>`;
  return `<p class="khd-ket2">${_khdE(t("khdHitungK"))}</p><div class="khd-hit ${w}">
    <label>${_khdE(t("khdKat"))}${sel("k", v.kat.map((k) => k.nama), h.k)}</label><label>${_khdE(t("khdIjazah"))}${sel("i", v.ijazah, h.i)}</label><label>${_khdE(t("khdMasa"))}${sel("m", v.masa, h.m)}</label></div>
    <div class="khd-hasil"><div><span>${_khdE(t("khdDiterima"))}</span><b data-angka>${_khdRp(n)}</b></div><div class="pot"><span>${_khdE(t("khdPotongan"))}</span><b data-angka>${_khdRp(v.semula - n)}</b></div>
      <span class="bd-tr" aria-hidden="true"><i style="width:${Math.round((n / v.semula) * 100)}%"></i></span></div>`;
}
function khdHitungSegar() { qsa(".khd-hitw").forEach((el) => { el.innerHTML = _khdHitungHtml("s"); }); const h = qs("khd-hit"); if (h) h.innerHTML = _khdHitungHtml("h"); }
async function khdSimpanNotulen(id, btn) { const el = qs(id); if (!el) return; if (btn) btn.disabled = true; if (await _khdTulis({ notulen: el.value })) { toast(t("khdTersimpan"), "ok"); qsa(".khd-notulen").forEach((x) => { if (x !== el) x.value = el.value; }); } if (btn) btn.disabled = false; }

// ── Ubah bagian ──
function khdUbah(bag) {
  const v = KBH.v, ta = (id, val, r = 3) => `<textarea class="input" id="${id}" rows="${r}">${_khdE(val)}</textarea>`, lbl = (n, h) => `<label class="khd-f"><span>${_khdE(n)}</span>${h}</label>`;
  const uang = (id, val) => `<input class="input" id="${id}" inputmode="numeric" value="${formatRibuan(val || 0)}" oninput="this.value=formatRibuan(this.value)">`;
  let h = "";
  if (bag === "kriteria") h = lbl(t("khdJudulDok"), `<input class="input" id="khd-u-judul" value="${_khdE(v.judul)}">`) + lbl(t("khdSubDok"), `<input class="input" id="khd-u-sub" value="${_khdE(v.sub)}">`) + lbl(t("khdPendahuluan"), ta("khd-u-pembuka", v.pembuka)) + lbl(t("khdKriteria") + " — " + t("khdSatuBaris"), ta("khd-u-kriteria", v.kriteria.join("\n"), 6));
  else if (bag === "potong") h = lbl(t("khdSemula"), uang("khd-u-semula", v.semula)) + lbl(t("khdDasar"), ta("khd-u-dasar", v.potongDasar)) + lbl(t("khdAlasan"), ta("khd-u-alasan", v.potongAlasan, 4))
    + lbl(t("khdLabelIjazah"), `<div class="khd-5">${v.ijazah.map((x, i) => `<input class="input" id="khd-u-ij${i}" value="${_khdE(x)}">`).join("")}</div>`) + lbl(t("khdLabelMasa"), `<div class="khd-5">${v.masa.map((x, i) => `<input class="input" id="khd-u-ms${i}" value="${_khdE(x)}">`).join("")}</div>`);
  else if (bag === "kat") { const k = KBH.kat, K = v.kat[k]; h = `<div class="khd-katu" role="group">${v.kat.map((z, i) => `<button type="button" class="btn btn-sm ${i === k ? "btn-accent" : "btn-outline"}" aria-pressed="${i === k}" onclick="KBH.kat=${i};khdUbah('kat')">${_khdE(z.nama)}</button>`).join("")}</div>`
    + lbl(t("khdNama"), `<input class="input" id="khd-u-knama" value="${_khdE(K.nama)}">`) + lbl(t("khdKet"), `<input class="input" id="khd-u-kket" value="${_khdE(K.ket)}">`)
    + `<div class="khd-gulung"><table class="khd-tb khd-tbu"><thead><tr><th></th>${v.masa.map((m) => `<th>${_khdE(m)}</th>`).join("")}</tr></thead><tbody>${v.ijazah.map((ij, i) => `<tr><th>${_khdE(ij)}</th>${v.masa.map((_, c) => `<td><input class="input" id="khd-u-c${i}-${c}" inputmode="numeric" aria-label="${_khdE(ij + " " + v.masa[c])}" value="${formatRibuan(K.tabel[i][c])}" oninput="this.value=formatRibuan(this.value)"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
  else if (bag === "guna") h = lbl(t("khdKelolaDana"), ta("khd-u-kelola", v.pengelolaan)) + lbl(t("khdPengantar"), ta("khd-u-gpeng", v.gunaPengantar)) + lbl(t("khdCairSetahun"), `<input class="input" id="khd-u-cair" inputmode="numeric" value="${_khdE(v.cair)}">`)
    + `<div class="khd-f"><span>${_khdE(t("khdGuna"))} · ${_khdE(t("khdNominalSetahun"))}</span><div id="khd-u-guna">${v.guna.map((g) => _khdBarisGuna(g)).join("")}</div><button type="button" class="btn btn-outline btn-sm" onclick="qs('khd-u-guna').insertAdjacentHTML('beforeend',_khdBarisGuna({t:'',rp:0}))">+ ${_khdE(t("khdTambah"))}</button></div>`;
  else if (bag === "cuti") h = `<div class="khd-5 dua">${lbl(t("khdMaksCuti"), `<input class="input" id="khd-u-cmaks" inputmode="numeric" value="${_khdE(v.cutiMaks)}">`)}${lbl(t("khdPersenCuti"), `<input class="input" id="khd-u-cpersen" inputmode="numeric" value="${_khdE(v.cutiPersen)}">`)}</div>`
    + lbl(t("khdCuti") + " — " + t("khdSatuBaris"), ta("khd-u-cuti", v.cuti.join("\n"), 7)) + lbl(t("khdCatatan"), ta("khd-u-catatan", v.catatan))
    + `<div class="khd-5 tiga">${lbl(t("khdDitetapkan") + " · " + t("khdTgl"), `<input class="input" type="date" id="khd-u-ttgl" value="${_khdE(v.tetap.tgl)}">`)}${lbl(t("khdOleh"), `<input class="input" id="khd-u-toleh" value="${_khdE(v.tetap.oleh)}">`)}${lbl(t("khdJabatan"), `<input class="input" id="khd-u-tjab" value="${_khdE(v.tetap.jabatan)}">`)}</div>`;
  const judul = { kriteria: "khdKriteria", potong: "khdPotong", kat: "khdKategori", guna: "khdGuna", cuti: "khdCuti" }[bag];
  openModal(`<div class="khd-ubah"><h3>${_khdE(t(judul))} · ${_khdE(KBH.th)}</h3>${h}
    <div class="khd-kanan"><button class="btn btn-accent" onclick="khdSimpanUbah('${bag}',this)">${_khdE(t("khdSimpan"))}</button></div></div>`, { lebar: true });
}
const _khdBarisGuna = (g) => `<div class="khd-guna"><input class="input" value="${_khdE(g.t)}" aria-label="${_khdE(t("khdKet"))}"><input class="input" inputmode="numeric" value="${g.rp ? formatRibuan(g.rp) : ""}" placeholder="Rp" aria-label="${_khdE(t("khdNominalSetahun"))}" oninput="this.value=formatRibuan(this.value)"><button type="button" class="btn btn-ghost btn-sm" aria-label="${_khdE(t("khdHapus"))}" onclick="this.parentElement.remove()">✕</button></div>`;
async function khdSimpanUbah(bag, btn) {
  const val = (id) => (qs(id) || {}).value || "", baris = (id) => val(id).split("\n").map((s) => s.trim()).filter(Boolean), v = KBH.v;
  let pot = {};
  if (bag === "kriteria") pot = { judul: val("khd-u-judul").trim(), sub: val("khd-u-sub").trim(), pembuka: val("khd-u-pembuka").trim(), kriteria: baris("khd-u-kriteria") };
  else if (bag === "potong") pot = { semula: parseRibuan(val("khd-u-semula")) || v.semula, potongDasar: val("khd-u-dasar").trim(), potongAlasan: val("khd-u-alasan").trim(), ijazah: v.ijazah.map((x, i) => val("khd-u-ij" + i).trim() || x), masa: v.masa.map((x, i) => val("khd-u-ms" + i).trim() || x) };
  else if (bag === "kat") { const k = KBH.kat, kat = v.kat.map((z) => ({ ...z, tabel: z.tabel.map((r) => [...r]) })); kat[k].nama = val("khd-u-knama").trim() || kat[k].nama; kat[k].ket = val("khd-u-kket").trim(); kat[k].tabel = v.ijazah.map((_, i) => v.masa.map((__, c) => parseRibuan(val(`khd-u-c${i}-${c}`)))); pot = { kat }; }
  else if (bag === "guna") pot = { pengelolaan: val("khd-u-kelola").trim(), gunaPengantar: val("khd-u-gpeng").trim(), cair: Math.max(1, parseInt(val("khd-u-cair"), 10) || 6), guna: qsa("#khd-u-guna .khd-guna").map((d) => { const i = d.querySelectorAll("input"); return { t: i[0].value.trim(), rp: parseRibuan(i[1].value) }; }).filter((g) => g.t) };
  else if (bag === "cuti") pot = { cutiMaks: parseInt(val("khd-u-cmaks"), 10) || v.cutiMaks, cutiPersen: parseInt(val("khd-u-cpersen"), 10) || v.cutiPersen, cuti: baris("khd-u-cuti"), catatan: val("khd-u-catatan").trim(), tetap: { tgl: val("khd-u-ttgl"), oleh: val("khd-u-toleh").trim(), jabatan: val("khd-u-tjab").trim() } };
  btn.disabled = true;
  if (await _khdTulis(pot)) { closeModal(); toast(t("khdTersimpan"), "ok"); khdGambar(); if (KBH.buka) _khdSajiGambar(0); } else btn.disabled = false;
}
function khdKelola() {
  openModal(`<div class="khd-ubah"><h3>${_khdE(t("khdKelola"))} · ${_khdE(t("khdJudul"))} ${_khdE(KBH.th)}</h3>
    <button class="khd-opsi" onclick="closeModal();khdCetak()"><b>${_khdE(t("khdCetak"))}</b><small>${_khdE(t("khdCetakK"))}</small></button>
    <button class="khd-opsi" onclick="khdTahunBaru()"><b>${_khdE(t("khdTahunBaru"))}</b><small>${_khdE(t("khdTahunBaruK"))}</small></button>
    <button class="khd-opsi" onclick="khdAsli()"><b>${_khdE(t("khdAsli"))}</b><small>${_khdE(t("khdAwal"))}</small></button></div>`);
}
async function khdTahunBaru() {
  closeModal();
  const th = String((await promptTema(t("khdTahunIsi"), String(Number(KBH.th) + 1), { judul: t("khdTahunBaru") })) || "").trim(); if (!th) return;
  if (!/^\d{4}$/.test(th)) { toast(t("khdTahunSalah"), "warn"); return; }
  if (KBH.daftar[th]) { toast(t("khdTahunAda"), "warn"); return; }
  const salin = {}; KBH_ISI.forEach((k) => { salin[k] = KBH.v[k]; }); salin.orang = KBH.v.orang || {};
  const arah = th > KBH.th ? 1 : -1; KBH.th = th; KBH.simpan = {}; KBH.dipilih = true;
  if (await _khdTulis(salin)) { toast(t("khdTersimpan"), "ok"); const isi = () => [...document.querySelectorAll("#khd-isi > section:not(.khd-hero)")]; gkGeser(isi, () => khdGambar(), arah); _khdSegarData(); }
}
async function khdAsli() {
  closeModal();
  if (!(await konfirmasiTema(t("khdAsliK"), { judul: t("khdAsli"), teksYa: t("khdAsli") }))) return;
  const pot = {}; KBH_ISI.forEach((k) => { pot[k] = null; });
  if (await _khdTulis(pot)) { toast(t("khdTersimpan"), "ok"); khdGambar(); _khdSegarData(); }
}

// ── Presentasi ──
function _khdSlides() {
  const v = KBH.v, P = [t("khdP1"), t("khdP2"), t("khdP3"), t("khdP4")], L = _khdPenerima(), S = [];
  const hd = (j, n) => `<div class="s-hd"><span class="s-no">${n}</span><h2>${_khdE(j)}</h2><span class="s-th">${_khdE(KBH.th)}</span></div>`;
  const p = typeof STATE !== "undefined" ? STATE.pengaturan || {} : {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  S.push({ bag: "kriteria", html: `<div class="s-judul">${logo ? `<img src="${_khdE(logo)}" alt="">` : ""}<span class="s-lbl">${_khdE(t("khdBahanRapat"))} · ${_khdE(KBH.th)}</span><h1>${_khdE(v.judul)}</h1><p>${_khdE(v.sub)}</p><div class="s-prinsip">${P.map((x) => `<span>${_khdE(x)}</span>`).join("")}</div></div>` });
  S.push({ bag: "kriteria", html: hd(t("khdKriteria"), 1) + `<div class="s-isi"><p class="s-lead">${_khdE(v.pembuka)}</p><div class="s-kartu">${v.kriteria.map((s, i) => `<div><em>${i + 1}</em><p>${_khdE(s)}</p></div>`).join("")}</div></div>` });
  S.push({ bag: "potong", html: hd(t("khdPotong"), 2) + `<div class="s-isi s-dua"><div><p class="s-lead">${_khdE(v.potongDasar)}</p><div class="s-kotak"><b>${_khdE(t("khdMengapa"))}</b><p>${_khdE(v.potongAlasan)}</p></div></div>
    <div class="s-besar"><span>${_khdE(t("khdSemula"))}</span><b data-angka>${_khdRp(v.semula)}</b><small>${_khdE(t("khdIjazah"))} × ${_khdE(t("khdMasa"))}</small></div></div>` });
  S.push({ bag: "kat", html: hd(t("khdKategori"), 3) + `<div class="s-isi"><div class="s-kat">${v.kat.map((k, i) => { const a = k.tabel.flat().map(Number); return `<button onclick="khdSajiKe(${4 + i})"><em>${i + 1}</em><b>${_khdE(k.nama)}</b><small>${_khdE(k.ket)}</small><span>${_khdRb(Math.min(...a))} – ${_khdRb(Math.max(...a))}</span></button>`; }).join("")}</div></div>` });
  v.kat.forEach((k, i) => S.push({ bag: "kat", kat: i, html: hd(k.nama, "3." + (i + 1)) + `<div class="s-isi s-tbw">${_khdTabel(i)}</div>` }));
  S.push({ bag: "guna", html: hd(t("khdKelolaDana") + " & " + t("khdGuna"), 4) + `<div class="s-isi s-dua"><div><p class="s-lead">${_khdE(v.pengelolaan)}</p><div class="s-kotak"><p>${_khdE(v.gunaPengantar)}</p></div></div>
    <ol class="s-ol">${v.guna.map((g) => `<li>${_khdE(g.t)}</li>`).join("")}</ol></div>` });
  S.push({ bag: "cuti", html: hd(t("khdCuti"), 5) + `<div class="s-isi s-dua"><div class="s-besar"><span>${_khdE(t("khdCuti"))}</span><b>${_khdE(_khdTh("khdMaksBulan", v.cutiMaks))}</b><small>${_khdE(_khdTh("khdPersenJatah", v.cutiPersen))}</small></div>
    <div class="s-langkah">${v.cuti.map((s, i) => `<div><em>${i + 1}</em><p>${_khdE(s)}</p></div>`).join("")}</div></div>` });
  if (L && L.length) {
    const R = _khdRingkas(L), Sb = _khdSebaran(L), guna = v.guna.reduce((s, g) => s + (Number(g.rp) || 0), 0), sisa = R.potTh - guna;
    S.push({ bag: "data", html: hd(_khdTh("khdData", KBH.th), 6) + `<div class="s-isi"><div class="s-angka"><div><span>${_khdE(t("khdPenerima"))}</span><b data-angka>${R.n}</b></div><div><span>${_khdE(t("khdTotalJatah"))}</span><b data-angka>${_khdRp(R.jatah)}</b></div>
      <div><span>${_khdE(t("khdTotalTerima"))}</span><b data-angka>${_khdRp(R.terima)}</b></div><div class="em"><span>${_khdE(t("khdTotalPotong"))} · ${_khdE(t("khdPerCair"))}</span><b data-angka>${_khdRp(R.pot)}</b></div></div>
      <div class="s-org">${L.filter((r) => r.ikut).map((r) => `<div><b>${_khdE(r.x.nama)}</b><small>${r.k >= 0 ? _khdE(v.kat[r.k].nama) : `<i class="s-kuning">${_khdE(t("khdBelumTentu"))}</i>`} · ${_khdE(r.ij == null ? "-" : v.ijazah[r.ij])} · ${_khdE(r.masa == null ? "-" : _khdTh("khdThn", r.masa))}</small><span>${r.terima == null ? "—" : _khdRb(r.terima)}</span></div>`).join("")}</div>
      ${Sb.length ? `<div class="s-sebar">${Sb.map(([n, j]) => `<span>${_khdE(n)} <b>${j}</b></span>`).join("")}</div>` : ""}</div>` });
    S.push({ bag: "guna", html: hd(t("khdDana"), 7) + `<div class="s-isi s-dua"><div class="s-besar"><span>${_khdE(t("khdTotalPotong"))} · ${_khdE(_khdTh("khdSetahun", R.cair))}</span><b data-angka>${_khdRp(R.potTh)}</b><small>${_khdE(_khdRp(R.pot))} ${_khdE(t("khdPerCair"))}</small></div>
      <div><table class="s-rencana"><tbody>${v.guna.map((g) => `<tr><td>${_khdE(g.t)}</td><td>${g.rp ? _khdRp(g.rp) : "—"}</td></tr>`).join("")}</tbody><tfoot><tr><th>${_khdE(sisa >= 0 ? t("khdSisa") : t("khdKurangDana"))}</th><th class="${sisa >= 0 ? "ok" : "no"}">${_khdRp(Math.abs(sisa))}</th></tr></tfoot></table>
      <p class="s-kecil">${_khdE(t("khdRencana"))} · ${_khdE(t("khdNominalSetahun"))}</p></div></div>` });
  }
  S.push({ bag: "hitung", html: hd(t("khdHitung"), "✦") + `<div class="s-isi"><div class="khd-hitw">${_khdHitungHtml("s")}</div></div>` });
  S.push({ bag: "notulen", html: hd(t("khdNotulen"), "✎") + `<div class="s-isi"><p class="s-lead">${_khdE(t("khdNotulenK"))}</p><textarea class="input khd-notulen s-not" id="khd-not-s">${_khdE(v.notulen)}</textarea><div class="khd-kanan"><button class="bd-t3 em" onclick="khdSimpanNotulen('khd-not-s',this)">${_khdE(t("khdSimpan"))}</button></div></div>` });
  S.push({ bag: "cuti", html: `<div class="s-judul"><span class="s-lbl">${_khdE(v.judul)}</span><h1>${_khdE(t("khdPenutup"))}</h1><p>${_khdE(t("khdPenutupK"))}</p><p class="s-catatan">${_khdE(v.catatan)}</p></div>` });
  return S;
}
function khdSaji(i) {
  if (!KBH.v) return; KBH.sl = i || 0; KBH.buka = true; KBH.alat = "";
  let el = qs("khd-saj"); if (el) el.remove();
  el = document.createElement("div"); el.id = "khd-saj"; el.className = "khd-saj"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", t("khdSajikan"));
  const b = (f, k, ikon) => `<button class="khd-bt" onclick="${f}" aria-label="${_khdE(t(k))}" title="${_khdE(t(k))}">${ikon}<span>${_khdE(t(k))}</span></button>`;
  el.innerHTML = `<div class="khd-pg" id="khd-pg"><div class="khd-slw" id="khd-slw"></div><canvas class="khd-kanvas" id="khd-kanvas"></canvas><div class="khd-laser" id="khd-laser" aria-hidden="true"></div></div>
    <div class="khd-bar">${b("khdSajiPindah(-1)", "khdSebelum", "‹")}<span class="khd-no" id="khd-no"></span>${b("khdSajiPindah(1)", "khdBerikut", "›")}
      <span class="khd-sela"></span><span id="khd-alat">${b("khdAlat('laser')", "khdLaser", "◉")}${b("khdAlat('pena')", "khdPena", "✎")}</span>${b("khdCoretHapus()", "khdHapusCoret", "⌫")}
      <span class="khd-sela"></span>${b("khdSajiUbah()", "khdUbahSlide", "✐")}${b("khdLayar()", "khdLayarPenuh", "⛶")}${b("khdSajiTutup()", "khdTutup", "✕")}<span class="khd-pintas">${_khdE(t("khdPintasan"))}</span></div>`;
  document.body.appendChild(el); document.body.classList.add("khd-terbuka");
  _khdSajiGambar(0); _khdPasangAlat();
  if (typeof gkGerak === "function" && !(typeof gkKurangi === "function" && gkKurangi())) gkGerak(qs("khd-slw"), [{ transform: "translateY(18px) scale(.97)" }, { transform: "none" }], 420, typeof GK_PEGAS !== "undefined" ? GK_PEGAS : "ease-out");
  if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  document.addEventListener("keydown", _khdTombol);
}
function _khdSajiGambar(arah) {
  const w = qs("khd-slw"); if (!w) return;
  const S = _khdSlides(); KBH.sl = Math.max(0, Math.min(S.length - 1, KBH.sl)); KBH.slides = S;
  const isi = () => `<div class="khd-sl" id="khd-sl" data-bag="${S[KBH.sl].bag}">${S[KBH.sl].html}</div>`;
  if (arah && typeof gkGeser === "function" && w.firstElementChild) gkGeser(() => [qs("khd-sl")], () => { w.innerHTML = isi(); }, arah); else w.innerHTML = isi();
  const n = qs("khd-no"); if (n) n.textContent = `${KBH.sl + 1} / ${S.length}`;
  khdCoretHapus();
}
function khdSajiPindah(d) { const n = (KBH.slides || []).length, ke = KBH.sl + d; if (ke < 0 || ke >= n) return; KBH.sl = ke; _khdSajiGambar(d); }
function khdSajiKe(i) { const d = i > KBH.sl ? 1 : -1; KBH.sl = i; _khdSajiGambar(d); }
function khdSajiUbah() { const s = (KBH.slides || [])[KBH.sl]; if (!s) return; if (s.bag === "data") { khdSajiTutup(); setTimeout(() => { const el = qs("khd-data"); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 250); return; } if (s.bag === "hitung" || s.bag === "notulen") return; if (s.kat != null) KBH.kat = s.kat; khdUbah(s.bag); }
function khdSajiTutup() {
  const el = qs("khd-saj"); KBH.buka = false; document.removeEventListener("keydown", _khdTombol); document.body.classList.remove("khd-terbuka");
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  if (!el) return;
  const a = typeof gkGerak === "function" && !(typeof gkKurangi === "function" && gkKurangi()) ? gkGerak(el, [{ transform: "none" }, { transform: "translateY(24px) scale(.98)", opacity: 0 }], 200, "ease-in", 0, "forwards") : null;
  if (a) a.finished.then(() => el.remove(), () => el.remove()); else el.remove();
  if (STATE.currentPage === "pg-khonda") khdGambar();
}
function khdLayar() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
function _khdModalBuka() { const m = qs("modal-overlay"); return m && getComputedStyle(m).display !== "none"; }
function _khdTombol(e) {
  if (!KBH.buka || _khdModalBuka()) return;
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === "Escape") e.target.blur(); return; }
  const rtl = document.documentElement.dir === "rtl", k = e.key;
  if (["ArrowRight", "PageDown", " "].includes(k)) { e.preventDefault(); khdSajiPindah(k === "ArrowRight" && rtl ? -1 : 1); }
  else if (["ArrowLeft", "PageUp"].includes(k)) { e.preventDefault(); khdSajiPindah(k === "ArrowLeft" && rtl ? 1 : -1); }
  else if (k === "Home") khdSajiKe(0); else if (k === "End") khdSajiKe((KBH.slides || []).length - 1);
  else if (/^[lL]$/.test(k)) khdAlat("laser"); else if (/^[pP]$/.test(k)) khdAlat("pena"); else if (/^[cC]$/.test(k)) khdCoretHapus(); else if (/^[eE]$/.test(k)) khdSajiUbah(); else if (/^[fF]$/.test(k)) khdLayar();
  else if (k === "Escape") { if (KBH.alat) khdAlat(KBH.alat); else khdSajiTutup(); }
}
function khdAlat(a) {
  KBH.alat = KBH.alat === a ? "" : a;
  const pg = qs("khd-pg"); if (!pg) return; pg.dataset.alat = KBH.alat;
  qsa("#khd-alat .khd-bt").forEach((b, i) => b.setAttribute("aria-pressed", (i === 0 && KBH.alat === "laser") || (i === 1 && KBH.alat === "pena")));
  if (!KBH.alat) qs("khd-laser").classList.remove("hidup");
}
function khdCoretHapus() { const c = qs("khd-kanvas"); if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height); }
function _khdPasangAlat() {
  const pg = qs("khd-pg"), c = qs("khd-kanvas"), las = qs("khd-laser"), ctx = c.getContext("2d"); let gores = null;
  const ukur = () => { const r = pg.getBoundingClientRect(), d = window.devicePixelRatio || 1, data = c.width ? ctx.getImageData(0, 0, c.width, c.height) : null; c.width = r.width * d; c.height = r.height * d; if (data) ctx.putImageData(data, 0, 0); };
  ukur(); KBH.ukur = ukur; window.addEventListener("resize", ukur);
  const titik = (e) => { const r = pg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  pg.addEventListener("pointermove", (e) => {
    const [x, y] = titik(e);
    if (KBH.alat === "laser") { las.classList.add("hidup"); las.style.transform = `translate(${x}px,${y}px)`; }
    if (KBH.alat === "pena" && gores) { const d = window.devicePixelRatio || 1; ctx.lineTo(x * d, y * d); ctx.stroke(); }
  });
  pg.addEventListener("pointerleave", () => las.classList.remove("hidup"));
  pg.addEventListener("pointerdown", (e) => {
    if (KBH.alat !== "pena") return;
    e.preventDefault(); pg.setPointerCapture(e.pointerId); const [x, y] = titik(e), d = window.devicePixelRatio || 1, g = getComputedStyle(document.documentElement);
    ctx.strokeStyle = (g.getPropertyValue("--emas") || "").trim() || "gold"; ctx.lineWidth = 4 * d; ctx.lineCap = ctx.lineJoin = "round"; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 3 * d;
    ctx.beginPath(); ctx.moveTo(x * d, y * d); gores = true;
  });
  pg.addEventListener("pointerup", () => { gores = null; });
  pg.addEventListener("click", (e) => { if (KBH.alat || e.target.closest("button,select,textarea,input,a,label")) return; const r = pg.getBoundingClientRect(), kiri = e.clientX - r.left < r.width * 0.3; khdSajiPindah((kiri ? -1 : 1) * (document.documentElement.dir === "rtl" ? -1 : 1)); });
}

// ── Cetak ──
function khdCetak() {
  const v = KBH.v, E = _khdE, w = window.open("", "_blank"); if (!w) return;
  const p = STATE.pengaturan || {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {};
  const tb = (k) => `<div class="blok"><h4>${E(k.nama)}${k.ket ? ` <small>(${E(k.ket)})</small>` : ""}</h4><table><thead><tr><th rowspan="2">Kategori Ijazah</th><th colspan="${v.masa.length}">Masa Kerja</th></tr><tr>${v.masa.map((m) => `<th>${E(m)}</th>`).join("")}</tr></thead>
    <tbody>${v.ijazah.map((ij, i) => `<tr><td class="l">${i + 1}. ${E(ij)}</td>${v.masa.map((_, c) => { const n = Number(k.tabel[i][c]) || 0; return `<td>${_khdRb(n)}<br><small>pot. ${_khdRb(v.semula - n)}</small></td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
  const tgl = v.tetap.tgl ? new Date(v.tetap.tgl + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${E(v.judul)} ${E(KBH.th)}</title><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}html{background:#d9dde3}
    body{width:210mm;margin:12mm auto;background:#fff;box-shadow:0 6px 28px rgba(0,0,0,.22);font:10.5pt/1.5 "Segoe UI",Arial,sans-serif;color:#1F2328}
    .lembar{width:100%;border-collapse:collapse}.lembar>thead td{height:12mm}.lembar>tfoot td{height:12mm}.lembar>tbody>tr>td{padding:0 18mm 0 20mm}
    .kop{display:grid;grid-template-columns:22mm 1fr;align-items:center;gap:3mm}.kop img{width:22mm;height:22mm;object-fit:contain}.kop .tx{text-align:center;line-height:1.25}
    .kop .s{font-size:8pt;letter-spacing:2.4pt;text-transform:uppercase;color:#5B6470}.kop .a{font-size:17pt;font-weight:700;letter-spacing:1.4pt;color:#1F5A3D}.kop .c{font-size:8.4pt;white-space:nowrap;color:#5B6470}
    .garis{border-top:2pt solid #1F5A3D;border-bottom:.6pt solid #1F5A3D;height:3pt;margin:3mm 0 5mm}
    h1{font-size:13.5pt;text-align:center;margin:0;color:#1B2A41;text-transform:uppercase;letter-spacing:.4pt}h2.sub{font-size:10.5pt;text-align:center;margin:1mm 0 5mm;font-weight:600;color:#1B2A41}
    h3{font-size:11pt;margin:5mm 0 1.5mm;color:#1B2A41;border-left:3pt solid #1F5A3D;padding-left:2.5mm}h4{font-size:10pt;margin:3mm 0 1.5mm}h4 small{font-weight:400;color:#5B6470}
    p{margin:0 0 2mm;text-align:justify}ol,ul{margin:0 0 2mm;padding-left:6mm}li{margin-bottom:1mm}
    table:not(.lembar){width:100%;border-collapse:collapse;font-size:9.5pt;font-variant-numeric:tabular-nums}table:not(.lembar) th,table:not(.lembar) td{border:.6pt solid #8C9792;padding:1.2mm 1.5mm;text-align:center;vertical-align:middle}
    table:not(.lembar) thead th{background:#E3EAE6;color:#1B2A41}table:not(.lembar) tbody tr:nth-child(even){background:#EEF1EF}table:not(.lembar) td.l{text-align:left;white-space:nowrap}td small{color:#5B6470;font-size:8pt}
    .blok{break-inside:avoid;page-break-inside:avoid;margin-bottom:3mm}.catatan{margin-top:4mm;padding:2.5mm 3mm;border:.6pt solid #8C9792;border-left:3pt solid #1F5A3D;font-size:9.8pt}
    .ttd{margin-top:8mm;margin-left:auto;width:70mm;text-align:center;break-inside:avoid}.ttd .r{height:22mm}
    @media print{html{background:none}body{width:auto;margin:0;box-shadow:none}}
  </style></head><body><table class="lembar"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
    <div class="kop">${logo ? `<img src="${E(logo)}" alt="">` : "<div></div>"}<div class="tx"><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${E(K.lembaga || "PKBM AL UMM BARABAI")}</div>${K.alamat ? `<div class="c">${E(K.alamat)}</div>` : ""}</div></div><div class="garis"></div>
    <h1>${E(v.judul)}</h1><h2 class="sub">${E(v.sub)} · Tahun ${E(KBH.th)}</h2><p>${E(v.pembuka)}</p>
    <h3>1. Kriteria Penerima Honda</h3><p>Pegawai yayasan yang berhak diprioritaskan sebagai penerima Honda adalah:</p><ul>${v.kriteria.map((s) => `<li>${E(s)}</li>`).join("")}</ul>
    <h3>2. Kebijakan Pemotongan Honda</h3><p>${E(v.potongDasar)}</p><p>${E(v.potongAlasan)}</p><p>Jatah Honda semula ${_khdRp(v.semula)} per pencairan (dua bulan). Pemotongan Honda dikelompokkan ke dalam ${v.kat.length} kategori:</p>
    ${v.kat.map(tb).join("")}
    <h3>3. Pengelolaan Dana Potongan</h3><p>${E(v.pengelolaan)}</p>
    <h3>4. Peruntukan Dana Potongan</h3><p>${E(v.gunaPengantar)}</p><ol>${v.guna.map((g) => `<li>${E(g.t)}</li>`).join("")}</ol>
    <h3>5. Ketentuan bagi Pegawai yang Mengambil Cuti</h3>${v.cuti.map((s) => `<p>${E(s)}</p>`).join("")}
    <div class="catatan"><b>Catatan:</b> ${E(v.catatan)}</div>
    ${v.tetap.oleh ? `<div class="ttd">Barabai, <span style="white-space:nowrap">${E(tgl)}</span><br>${E(v.tetap.jabatan)}<div class="r"></div><b><u>${E(v.tetap.oleh)}</u></b></div>` : ""}
  </td></tr></tbody></table></body></html>`);
  w.document.close();
}

// ── Pemasangan ──
(function khdPasang() {
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-khonda")) PG_MODUL_SIAP.push("pg-khonda");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-khonda") return khdBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-khonda" && KBH.v && KBH.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("khdJudul"); khdGambar(); _khdSegarData(); }
      return h;
    };
  }
})();
function _khdGaya() {
  if (qs("khd-gaya")) return;
  const s = document.createElement("style"); s.id = "khd-gaya";
  s.textContent = `.khd .khd-k6{grid-column:span 6}
.khd .khd-hero{color:#fff;border-color:transparent;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(135deg,var(--p-deeper),var(--p-deep));background-size:56px,auto;box-shadow:var(--tl-shadow),inset 0 -2px 0 var(--emas)}
.khd-hero-isi{display:flex;gap:14px;align-items:center}.khd-hero-tx h2{font-family:var(--tl-serif);font-size:24px;margin:0;color:#fff}.khd-hero-tx p{margin:4px 0 0;opacity:.88;font-size:13px}
.khd-alat{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}.khd-alat .bd-pl{flex:none}.khd-ket{flex:1;min-width:140px;font-size:12px;opacity:.85}
.khd-p{font-size:13px;line-height:1.6;margin:0 0 8px;color:var(--text-primary)}.khd-redup{color:var(--text-secondary)}.khd-ket2{font-size:12px;color:var(--text-secondary);margin:0 0 10px}
.khd-ol{margin:0;padding-inline-start:20px;display:grid;gap:6px;font-size:13px;line-height:1.55}.khd-ol li::marker{color:var(--emas-tua);font-weight:700}
.khd-semula{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;margin-bottom:10px;background:color-mix(in srgb,var(--emas) 14%,var(--surface));border:1px solid color-mix(in srgb,var(--emas) 45%,transparent);box-shadow:var(--tl-shadow-sm)}
.khd-semula span{font-size:12px;color:var(--text-secondary)}.khd-semula b{font-size:27px;font-variant-numeric:tabular-nums;color:var(--emas-tua)}
.khd-katpl{margin-bottom:10px;max-width:100%;overflow-x:auto}.khd-chip2{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.khd-gulung{overflow-x:auto;border-radius:12px}.khd-tb{width:100%;border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums;font-size:13px}
.khd-tb th,.khd-tb td{padding:9px 10px;border-bottom:1px solid var(--border-soft);text-align:center;vertical-align:middle}.khd-tb thead th{background:var(--nl);color:var(--text-secondary);font-size:12px;font-weight:600;white-space:nowrap}
.khd-tb tbody th{text-align:start;white-space:nowrap;font-weight:600;color:var(--text-primary)}.khd-tb td b{display:block;font-size:15px;color:var(--text-primary)}.khd-tb td small{display:block;font-size:12px;color:var(--bad)}
.khd-tb td.top{background:color-mix(in srgb,var(--emas) 16%,var(--surface))}.khd-tb td.top b{color:var(--emas-tua)}
.khd-org td,.khd-org th{text-align:start}.khd-org td small{color:var(--text-secondary);font-size:12px}.khd-org select{min-width:130px;padding:6px 8px}.khd-org tr.mati{opacity:.55}.khd-masa{width:58px;padding:6px 8px;text-align:center}
.khd-kuning{display:block;color:color-mix(in srgb,var(--warn) 80%,var(--text-primary)) !important;font-style:normal}
.khd-rk{display:flex;flex-wrap:wrap;gap:8px 18px;margin-bottom:12px}.khd-rk b{font-variant-numeric:tabular-nums}.khd-rk small{color:var(--text-secondary)}
.khd-sebar{display:grid;gap:6px;margin-bottom:12px;max-width:560px}.khd-sebar div{display:grid;grid-template-columns:150px 1fr 34px;gap:10px;align-items:center;font-size:12px}.khd-sebar b{text-align:end}
.khd-hit{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.khd-hit label{display:grid;gap:4px;font-size:12px;color:var(--text-secondary)}
.khd-hasil{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.khd-hasil>div{padding:12px;border-radius:14px;background:var(--nl);box-shadow:var(--tl-shadow-sm)}.khd-hasil span{display:block;font-size:12px;color:var(--text-secondary)}
.khd-hasil b{font-size:22px;font-variant-numeric:tabular-nums;color:var(--ok)}.khd-hasil .pot b{color:var(--bad)}.khd-hasil .bd-tr{grid-column:1/-1}
.khd-notulen{width:100%;resize:vertical;font:inherit}.khd-kanan{display:flex;justify-content:flex-end;margin-top:10px}
.khd-ubah{display:grid;gap:12px}.khd-ubah h3{margin:0;font-family:var(--tl-serif)}.khd-f{display:grid;gap:5px;font-size:12px;color:var(--text-secondary)}.khd-f textarea{resize:vertical;font:inherit}
.khd-5{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.khd-5.dua{grid-template-columns:1fr 1fr;gap:10px}.khd-5.tiga{grid-template-columns:1fr 1.4fr 1.4fr;gap:10px}
.khd-katu{display:flex;flex-wrap:wrap;gap:6px}.khd-tbu input{width:92px;padding:6px;text-align:center}.khd-guna{display:grid;grid-template-columns:1fr 140px 44px;gap:6px;margin-bottom:6px}
.khd-opsi{display:grid;gap:2px;text-align:start;padding:14px 16px;border-radius:14px;border:1px solid var(--border-soft);background:var(--surface);box-shadow:var(--tl-shadow-sm);cursor:pointer;font:inherit;color:var(--text-primary)}.khd-opsi small{color:var(--text-secondary);font-size:12px}
.khd-opsi:hover{border-color:var(--emas)}
body.khd-terbuka{overflow:hidden}
.khd-saj{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;background-color:var(--p-deeper);background-image:var(--tl-pola),radial-gradient(circle at 50% 0%,var(--p-deep),var(--p-deeper) 70%);background-size:56px,auto}
.khd-pg{flex:1;min-height:0;position:relative;display:grid;place-items:center;padding:14px;overflow:hidden}.khd-slw{display:grid;place-items:center;width:100%;height:100%;position:relative}
.khd-pg[data-alat="laser"],.khd-pg[data-alat="laser"] *{cursor:none !important}.khd-pg[data-alat="pena"],.khd-pg[data-alat="pena"] *{cursor:crosshair !important}
.khd-kanvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.khd-pg[data-alat="pena"] .khd-kanvas{pointer-events:auto}
.khd-laser{position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0 18%,#ff2d2d 30%,rgba(255,45,45,.35) 60%,transparent 72%);box-shadow:0 0 18px 6px rgba(255,40,40,.55);display:none;z-index:3}
.khd-laser.hidup{display:block}
.khd-sl{width:min(100%,calc((100dvh - 96px) * 16 / 9));aspect-ratio:16/9;container-type:size;position:relative;overflow:hidden;border-radius:18px;background:var(--surface);color:var(--text-primary);box-shadow:var(--tl-shadow-lg),0 0 0 1.5px color-mix(in srgb,var(--emas) 60%,transparent);display:flex;flex-direction:column;font-size:2cqw}
.s-hd{display:flex;align-items:center;gap:1.6cqw;padding:2.2cqw 3cqw;color:#fff;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(120deg,var(--p-deeper),var(--p-deep));background-size:56px,auto;border-bottom:.35cqw solid var(--emas)}
.s-hd h2{margin:0;flex:1;font-family:var(--tl-serif);font-size:3.3cqw;line-height:1.15;color:#fff}.s-no{display:grid;place-items:center;min-width:5cqw;height:5cqw;padding:0 1cqw;border-radius:2.5cqw;background:linear-gradient(160deg,var(--emas),var(--emas-tua));color:#fff;font-weight:800;font-size:2.2cqw;box-shadow:0 .4cqw 1cqw rgba(0,0,0,.3)}
.s-th{font-size:1.6cqw;padding:.5cqw 1.4cqw;border:1px solid color-mix(in srgb,var(--emas) 70%,transparent);border-radius:99px;color:var(--emas-soft)}
.s-isi{flex:1;min-height:0;padding:2.6cqw 3.4cqw;display:flex;flex-direction:column;gap:1.8cqw;overflow:hidden}.s-dua{display:grid;grid-template-columns:1.15fr 1fr;gap:3cqw;align-items:center}
.s-lead{font-size:2.15cqw;line-height:1.55;margin:0;color:var(--text-primary)}.s-kecil{font-size:1.4cqw;color:var(--text-secondary);margin:.8cqw 0 0}
.s-kartu{display:grid;grid-template-columns:repeat(3,1fr);gap:1.8cqw;flex:1}.s-kartu>div,.s-langkah>div{position:relative;padding:2cqw;border-radius:1.6cqw;background:var(--surface);border:1px solid var(--border-soft);box-shadow:var(--tl-shadow)}
.s-kartu em,.s-langkah em,.s-kat em{display:grid;place-items:center;width:4.2cqw;height:4.2cqw;border-radius:50%;font-style:normal;font-weight:800;color:#fff;background:linear-gradient(160deg,var(--accent),var(--p-deep));box-shadow:0 .4cqw .9cqw rgba(var(--accent-rgb),.4);margin-bottom:1.2cqw;font-size:2cqw}
.s-kartu p,.s-langkah p{margin:0;font-size:1.85cqw;line-height:1.5}
.s-kotak{margin-top:1.8cqw;padding:1.8cqw 2cqw;border-radius:1.4cqw;background:color-mix(in srgb,var(--warn) 12%,var(--surface));border-inline-start:.6cqw solid var(--warn)}.s-kotak b{font-size:1.9cqw}.s-kotak p{margin:.5cqw 0 0;font-size:1.75cqw;line-height:1.5}
.s-besar{display:grid;gap:.8cqw;justify-items:center;text-align:center;padding:3cqw 2cqw;border-radius:2cqw;color:#fff;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(150deg,var(--p-deep),var(--p-deeper));background-size:56px,auto;box-shadow:var(--tl-shadow-lg),inset 0 0 0 .25cqw color-mix(in srgb,var(--emas) 70%,transparent)}
.s-besar span{font-size:1.7cqw;opacity:.85}.s-besar b{font-size:5.4cqw;font-variant-numeric:tabular-nums;color:var(--emas-soft);line-height:1.1}.s-besar small{font-size:1.5cqw;opacity:.8}
.s-kat{display:grid;grid-template-columns:repeat(4,1fr);gap:1.6cqw;flex:1}.s-kat button{display:flex;flex-direction:column;align-items:flex-start;text-align:start;gap:.6cqw;padding:2cqw;border-radius:1.6cqw;border:1px solid var(--border-soft);background:var(--surface);box-shadow:var(--tl-shadow);cursor:pointer;font:inherit;color:inherit}
.s-kat b{font-family:var(--tl-serif);font-size:2.2cqw}.s-kat small{font-size:1.5cqw;color:var(--text-secondary);flex:1}.s-kat span{font-size:2.1cqw;font-weight:800;color:var(--emas-tua);font-variant-numeric:tabular-nums}.s-kat button:hover{border-color:var(--emas)}
.s-tbw .khd-ket2{font-size:1.55cqw;margin:0}.s-tbw .khd-gulung{overflow:visible}.s-tbw .khd-tb{font-size:1.7cqw}.s-tbw .khd-tb th,.s-tbw .khd-tb td{padding:1cqw .9cqw}.s-tbw .khd-tb thead th{font-size:1.5cqw}.s-tbw .khd-tb td b{font-size:2.15cqw}.s-tbw .khd-tb td small{font-size:1.3cqw}
.s-ol{margin:0;padding-inline-start:3cqw;display:grid;gap:1.1cqw;font-size:2cqw;line-height:1.45}.s-ol li::marker{color:var(--emas-tua);font-weight:800}
.s-langkah{display:grid;gap:1.2cqw}.s-langkah>div{display:flex;gap:1.4cqw;align-items:flex-start;padding:1.4cqw 1.6cqw}.s-langkah em{flex:none;margin:0;width:3.4cqw;height:3.4cqw;font-size:1.7cqw}.s-langkah p{font-size:1.6cqw}
.s-angka{display:grid;grid-template-columns:repeat(4,1fr);gap:1.4cqw}.s-angka>div{padding:1.4cqw 1.6cqw;border-radius:1.4cqw;background:var(--nl);box-shadow:var(--tl-shadow-sm)}.s-angka span{display:block;font-size:1.35cqw;color:var(--text-secondary)}.s-angka b{font-size:2.6cqw;font-variant-numeric:tabular-nums}
.s-angka .em{background:linear-gradient(160deg,color-mix(in srgb,var(--emas) 30%,var(--surface)),var(--surface));box-shadow:var(--tl-shadow-sm),inset 0 0 0 1px var(--emas)}.s-angka .em b{color:var(--emas-tua)}
.s-org{flex:1;min-height:0;columns:2;column-gap:2.4cqw;font-size:1.45cqw;overflow:hidden}.s-org>div{break-inside:avoid;display:grid;grid-template-columns:1fr auto;gap:0 1cqw;padding:.55cqw 0;border-bottom:1px solid var(--border-soft)}
.s-org small{grid-column:1;color:var(--text-secondary);font-size:1.2cqw}.s-org span{grid-row:1/3;grid-column:2;align-self:center;font-weight:800;font-variant-numeric:tabular-nums;color:var(--accent)}
.s-sebar{display:flex;flex-wrap:wrap;gap:.8cqw}.s-sebar span{font-size:1.35cqw;padding:.4cqw 1.2cqw;border-radius:99px;background:var(--accent-soft);color:var(--accent)}
.s-rencana{width:100%;border-collapse:collapse;font-size:1.75cqw}.s-rencana td,.s-rencana th{padding:1cqw;border-bottom:1px solid var(--border-soft);text-align:start}.s-rencana td:last-child,.s-rencana th:last-child{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
.s-rencana tfoot th{font-size:2cqw;border-bottom:0}.s-rencana .ok{color:var(--ok)}.s-rencana .no{color:var(--bad)}
.khd-hitw{max-width:80%;margin:0 auto;width:100%;font-size:1.8cqw}.khd-hitw .khd-ket2{font-size:1.6cqw}.khd-hitw .khd-hit{gap:1.4cqw}.khd-hitw .khd-hit label{font-size:1.5cqw}.khd-hitw select{font-size:1.9cqw;padding:1cqw}
.khd-hitw .khd-hasil{gap:1.6cqw;margin-top:2cqw}.khd-hitw .khd-hasil>div{padding:2cqw}.khd-hitw .khd-hasil span{font-size:1.5cqw}.khd-hitw .khd-hasil b{font-size:4.6cqw}
.s-not{flex:1;min-height:0;font-size:1.9cqw;line-height:1.5;resize:none}
.s-judul{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1.4cqw;padding:4cqw 8cqw;color:#fff;background-color:var(--p-deep);background-image:var(--tl-pola),radial-gradient(circle at 50% 30%,var(--p-deep),var(--p-deeper));background-size:56px,auto}
.s-judul img{width:10cqw;height:10cqw;object-fit:contain;filter:drop-shadow(0 .6cqw 1.2cqw rgba(0,0,0,.35))}.s-lbl{font-size:1.6cqw;letter-spacing:.35cqw;text-transform:uppercase;color:var(--emas-soft)}
.s-judul h1{margin:0;font-family:var(--tl-serif);font-size:4.6cqw;line-height:1.15;color:#fff;text-shadow:0 .3cqw 1cqw rgba(0,0,0,.3)}.s-judul p{margin:0;font-size:2.1cqw;opacity:.9}.s-catatan{max-width:80%;font-size:1.6cqw !important;opacity:.75 !important}
.s-prinsip{display:flex;gap:1.2cqw;margin-top:1.4cqw}.s-prinsip span{padding:.8cqw 2cqw;border-radius:99px;font-size:1.8cqw;font-weight:700;color:var(--p-deeper);background:linear-gradient(160deg,var(--emas-soft),var(--emas));box-shadow:0 .4cqw 1cqw rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.6)}
.khd-bar{flex:none;display:flex;align-items:center;gap:6px;padding:8px 14px;color:#fff;background:color-mix(in srgb,var(--p-deeper) 85%,black);border-top:1px solid color-mix(in srgb,var(--emas) 40%,transparent);overflow-x:auto}
.khd-bt{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.khd-bt:hover{background:rgba(255,255,255,.16)}.khd-bt[aria-pressed="true"]{background:linear-gradient(160deg,var(--emas),var(--emas-tua));border-color:var(--emas);color:#fff}
.s-kuning{font-style:normal;color:color-mix(in srgb,var(--warn) 80%,var(--text-primary))}#khd-alat{display:inline-flex;gap:6px}.khd-no{min-width:64px;text-align:center;font-variant-numeric:tabular-nums;font-weight:700}.khd-sela{width:1px;height:26px;background:rgba(255,255,255,.2);margin:0 4px}.khd-pintas{margin-inline-start:auto;font-size:12px;opacity:.65;white-space:nowrap}
@media (max-width:860px){.khd .khd-k6{grid-column:1/-1}.khd-hit{grid-template-columns:1fr}.khd-5{grid-template-columns:1fr 1fr}.khd-5.tiga{grid-template-columns:1fr}.khd-sebar div{grid-template-columns:110px 1fr 30px}
  .khd-bt span{display:none}.khd-bt{min-height:44px;min-width:44px;justify-content:center;font-size:18px}.khd-pintas{display:none}.khd-alat .bd-t3{flex:1}
  .khd-org thead{display:none}.khd-org tr{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 0;border-bottom:1px solid var(--border-soft)}.khd-org td{border:0;padding:2px 0}.khd-org td:first-child{grid-column:1/-1}
  .khd-org td[data-l]::before{content:attr(data-l);display:block;font-size:12px;color:var(--text-secondary)}.khd-org select{min-width:0;width:100%}}`;
  document.head.appendChild(s);
}
