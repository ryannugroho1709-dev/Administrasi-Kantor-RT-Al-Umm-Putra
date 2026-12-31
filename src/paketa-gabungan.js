// ============================================================
//  🏛️ INSENTIF & YAYASAN — PAKET A (31 Des 2026)
//  Menu kedua keuangan Paket A (menu pertama: Insentif Guru = tabel insentif tutor, SPP, pengaturan).
//  Satu layar untuk melihat semuanya: uang masuk, uang keluar, saldo; kebutuhan insentif guru;
//  berapa yang dibantu yayasan (dibulatkan ke atas per Rp 1 juta, lebihnya disimpan di "Uang Kas Paket A"
//  dan suatu saat dipakai meringankan bantuan yayasan); dan persen bantuan yayasan tiap bulan & tahun (target: turun).
//  Tab: Ringkasan (baru) · Uang Masuk & Keluar (isian Laporan Bulanan) · Grafik Yayasan (rincian & presentasi).
//  Mesin hitung tetap satu: pkaHitungBulan, pkaDataTahun, _pkaKas* di src/paketa-keuangan.js. Data tidak berubah bentuk.
// ============================================================
Object.assign(I18N.id, {
  pkgMenu: "Insentif & Yayasan", pkgSub: "Uang masuk-keluar, kebutuhan insentif, dan bantuan yayasan Paket A", pkgBulan: "Pilih bulan",
  pkgAkses: "Khusus Admin, Bendahara, Penyelenggara, dan Kepala PKBM di ruang Paket A",
  pkgTabRingkas: "Ringkasan", pkgTabUang: "Uang Masuk & Keluar", pkgTabTren: "Grafik Yayasan",
  pkgMasuk: "Uang masuk", pkgKeluar: "Uang keluar", pkgSaldo: "Saldo bulan ini", pkgKebutuhan: "Kebutuhan insentif guru",
  pkgMasukKet: "SPP {0} siswa + pemasukan lain", pkgKeluarKet: "Operasional (makan, snack, galon, dll.)", pkgSaldoKet: "Uang masuk − uang keluar", pkgKebutuhanKet: "{0} penerima",
  pkgBantuJudul: "Bantuan Yayasan", pkgBantuSub: "Dari kebutuhan insentif sampai transfer yayasan",
  pkgLKebutuhan: "Kebutuhan insentif guru", pkgLSaldo: "Saldo uang Paket A bulan ini", pkgLKombel: "Sisa anggaran Kombel (makan & snack)", pkgLBosp: "Honor tutor dari BOSP", pkgBatal: "Batal", pkgSimpan: "Simpan", pkgSppTambah: "SPP dibayar yayasan", pkgSppY: "SPP {0} dibayar yayasan", pkgSppYKet: "Ikut ditransfer yayasan, di luar bantuan insentif. Hitung siswa ini sebagai sudah membayar SPP.", pkgSppNama: "Nama siswa", pkgSppN: "Nominal", pkgSppWajib: "Isi nama siswa dan nominalnya", pkgSppHapus: "Hapus", pkgSppHapusTanya: "Hapus SPP {0} ({1}) dari transfer yayasan?", pkgTfRinci: "Insentif {0} + SPP {1}", pkgBospAtur: "Atur", pkgBospAtur1: "Tahun {0}: {1} per bulan", pkgBospRkas: "Dari Draft RKAS {0}", pkgBospKosong: "Belum diisi untuk tahun {0}", pkgLLain: "Dibayar dari sumber lain / Uang Kas",
  pkgLKurang: "Kekurangan yang perlu dibantu", pkgLTransfer: "Transfer yayasan (dibulatkan)", pkgLTransferKet: "Dibulatkan ke atas per Rp 1 juta", pkgLTransferIsi: "Sesuai nominal yang diisi",
  pkgLSisa: "Sisa pembulatan → disimpan di Uang Kas", pkgLKurangTf: "Transfer kurang dari kekurangan", pkgLKas: "Saldo Uang Kas Paket A", pkgKasBelum: "Akun \"Uang Kas Paket A\" belum dibuat di Kas Bendahara",
  pkgTercatat: "Sudah tercatat", pkgCatat: "Catat sisa ke Uang Kas", pkgPerbarui: "Perbarui catatan Uang Kas", pkgUbahTf: "Ubah nominal transfer", pkgBulatkan: "Bulatkan ke {0}", pkgPakaiKas: "Pakai Uang Kas untuk insentif",
  pkgTfLabel: "Nominal transfer yayasan", pkgTfJudul: "Transfer Yayasan",
  pkgPersenJudul: "Persen Dibantu Yayasan", pkgPersenSub: "Target: tiap bulan dan tiap tahun makin kecil",
  pkgBulanIni: "Bulan ini", pkgDariIns: "dari kebutuhan insentif", pkgTahun: "Tahun {0}", pkgTurun: "turun {0} dari bulan lalu", pkgNaik: "naik {0} dari bulan lalu", pkgSama: "sama dengan bulan lalu",
  pkgTargetOk: "Bagus, bantuan yayasan turun.", pkgTargetNaik: "Bantuan yayasan naik; cek SPP yang belum dibayar dan pengeluaran.",
  pkgKosong: "Belum ada data insentif bulan ini.", pkgKosongLangkah: "Isi tabel di menu Insentif Guru dulu.", pkgKeInsentif: "Buka Insentif Guru",
  pkgUbahUang: "Ubah uang masuk & keluar", pkgGagal: "Gagal memuat:", pkgGagalSimpan: "Gagal menyimpan:", pkgTersimpan: "Tersimpan",
  pkgKolBulan: "Bulan", pkgKolPersen: "Persen dibantu yayasan",
  pkgLKurangAwal: "Sebelum pembulatan", pkgCaraJudul: "Cara pembulatan transfer yayasan", pkgAtas: "Bulat ke atas", pkgAtasKet: "lebihnya {0} masuk kas", pkgBawah: "Bulat ke bawah", pkgBawahKet: "kurangnya {0} ditombok dari kas", pkgPas: "sudah pas, tanpa kas",
  pkgBukuJudul: "Buku kas", pkgBukuKetAtas: "tempat menyimpan lebih pembulatan", pkgBukuKetBawah: "tempat mengambil tombok", pkgTanpaBuku: "Belum ada buku kas di Kas Bendahara ruang ini.", pkgSaldoKurang: "saldo kurang",
  pkgLMasukKe: "Lebih pembulatan → masuk {0}", pkgLTombok: "Ditombok dari {0}", pkgSetelah: "Saldo {0} setelah dicatat", pkgCatatKe: "Catat ke {0}", pkgCatatDari: "Catat tombok dari {0}", pkgLTransferBawah: "Dibulatkan ke bawah per Rp 1 juta",
  pkgGanti: "Catatan kas pembulatan sebelumnya ({0}) akan dibatalkan. Lanjut?", pkgGantiJudul: "Ganti cara pembulatan", pkgLanjut: "Lanjut", pkgKurangJudul: "Saldo tidak cukup", pkgKurangPesan: "Saldo {0} hanya {1}. Tetap catat?", pkgTetap: "Tetap catat",
  pkgCetak: "Laporan PDF untuk Yayasan", pkgPop: "Izinkan jendela baru (pop-up) untuk membuat PDF", pkgMenyusun: "Menyusun laporan…",
  pkgPakaiDari: "Pakai {0} untuk insentif", pkgKasNominal: "Nominal dari {0} (saldo {1})", pkgKasDicatat: "{0} dicatat di {1}",
});
Object.assign(I18N.en, {
  pkgMenu: "Incentives & Foundation", pkgSub: "Income and spending, incentive needs, and foundation support for Paket A", pkgBulan: "Choose month",
  pkgAkses: "Only for Admins, the Treasurer, the Organizer, and the PKBM Head in the Paket A space",
  pkgTabRingkas: "Summary", pkgTabUang: "Income & Spending", pkgTabTren: "Foundation Chart",
  pkgMasuk: "Income", pkgKeluar: "Spending", pkgSaldo: "This month's balance", pkgKebutuhan: "Teacher incentives needed",
  pkgMasukKet: "Fees from {0} students + other income", pkgKeluarKet: "Operations (meals, snacks, water, etc.)", pkgSaldoKet: "Income − spending", pkgKebutuhanKet: "{0} recipients",
  pkgBantuJudul: "Foundation Support", pkgBantuSub: "From incentive needs to the foundation transfer",
  pkgLKebutuhan: "Teacher incentives needed", pkgLSaldo: "Paket A balance this month", pkgLKombel: "Remaining Kombel budget (meals & snacks)", pkgLBosp: "Tutor pay from BOSP", pkgBatal: "Cancel", pkgSimpan: "Save", pkgSppTambah: "Tuition paid by the foundation", pkgSppY: "{0}'s tuition paid by the foundation", pkgSppYKet: "Transferred by the foundation on top of incentive support. Count this student as having paid tuition.", pkgSppNama: "Student name", pkgSppN: "Amount", pkgSppWajib: "Fill in the student name and amount", pkgSppHapus: "Remove", pkgSppHapusTanya: "Remove {0}'s tuition ({1}) from the foundation transfer?", pkgTfRinci: "Incentives {0} + tuition {1}", pkgBospAtur: "Set", pkgBospAtur1: "Year {0}: {1} per month", pkgBospRkas: "From RKAS draft {0}", pkgBospKosong: "Not set for {0}", pkgLLain: "Paid from other sources / Cash Fund",
  pkgLKurang: "Shortfall to be covered", pkgLTransfer: "Foundation transfer (rounded)", pkgLTransferKet: "Rounded up to the next Rp 1 million", pkgLTransferIsi: "As entered",
  pkgLSisa: "Rounding surplus → kept in the Cash Fund", pkgLKurangTf: "Transfer is below the shortfall", pkgLKas: "Paket A Cash Fund balance", pkgKasBelum: "The \"Uang Kas Paket A\" account is not yet in the Treasurer's Cash Book",
  pkgTercatat: "Recorded", pkgCatat: "Record surplus in Cash Fund", pkgPerbarui: "Update Cash Fund record", pkgUbahTf: "Change transfer amount", pkgBulatkan: "Round to {0}", pkgPakaiKas: "Use Cash Fund for incentives",
  pkgTfLabel: "Foundation transfer amount", pkgTfJudul: "Foundation Transfer",
  pkgPersenJudul: "Share Supported by the Foundation", pkgPersenSub: "Goal: smaller every month and every year",
  pkgBulanIni: "This month", pkgDariIns: "of incentives needed", pkgTahun: "Year {0}", pkgTurun: "down {0} from last month", pkgNaik: "up {0} from last month", pkgSama: "same as last month",
  pkgTargetOk: "Good, foundation support went down.", pkgTargetNaik: "Foundation support went up; check unpaid fees and spending.",
  pkgKosong: "No incentive data for this month yet.", pkgKosongLangkah: "Fill in the table in Teacher Incentives first.", pkgKeInsentif: "Open Teacher Incentives",
  pkgUbahUang: "Edit income & spending", pkgGagal: "Failed to load:", pkgGagalSimpan: "Failed to save:", pkgTersimpan: "Saved",
  pkgKolBulan: "Month", pkgKolPersen: "Foundation share",
  pkgLKurangAwal: "Before rounding", pkgCaraJudul: "How to round the foundation transfer", pkgAtas: "Round up", pkgAtasKet: "extra {0} goes to cash", pkgBawah: "Round down", pkgBawahKet: "missing {0} covered from cash", pkgPas: "already exact, no cash needed",
  pkgBukuJudul: "Cash book", pkgBukuKetAtas: "where the rounding surplus is kept", pkgBukuKetBawah: "where the top-up is taken from", pkgTanpaBuku: "No cash book in this space's Cash Book yet.", pkgSaldoKurang: "balance too low",
  pkgLMasukKe: "Rounding surplus → into {0}", pkgLTombok: "Covered from {0}", pkgSetelah: "{0} balance after recording", pkgCatatKe: "Record in {0}", pkgCatatDari: "Record top-up from {0}", pkgLTransferBawah: "Rounded down to the Rp 1 million",
  pkgGanti: "The previous rounding cash record ({0}) will be cancelled. Continue?", pkgGantiJudul: "Change rounding method", pkgLanjut: "Continue", pkgKurangJudul: "Balance too low", pkgKurangPesan: "{0} balance is only {1}. Record anyway?", pkgTetap: "Record anyway",
  pkgCetak: "PDF Report for the Foundation", pkgPop: "Allow pop-up windows to create the PDF", pkgMenyusun: "Preparing the report…",
  pkgPakaiDari: "Use {0} for incentives", pkgKasNominal: "Amount from {0} (balance {1})", pkgKasDicatat: "{0} recorded in {1}",
});
Object.assign(I18N.ar, {
  pkgMenu: "الحوافز ودعم المؤسسة", pkgSub: "الدخل والمصروفات واحتياج الحوافز ودعم المؤسسة لبرنامج الباقة أ", pkgBulan: "اختر الشهر",
  pkgAkses: "خاص بالمشرفين وأمين الصندوق والمنظِّم ورئيس المركز في قسم الباقة أ",
  pkgTabRingkas: "الملخص", pkgTabUang: "الدخل والمصروفات", pkgTabTren: "رسم دعم المؤسسة",
  pkgMasuk: "الدخل", pkgKeluar: "المصروفات", pkgSaldo: "رصيد هذا الشهر", pkgKebutuhan: "احتياج حوافز المعلمين",
  pkgMasukKet: "رسوم {0} طالبًا + دخل آخر", pkgKeluarKet: "التشغيل (وجبات، وجبات خفيفة، ماء، إلخ)", pkgSaldoKet: "الدخل − المصروفات", pkgKebutuhanKet: "{0} مستفيدًا",
  pkgBantuJudul: "دعم المؤسسة", pkgBantuSub: "من احتياج الحوافز إلى تحويل المؤسسة",
  pkgLKebutuhan: "احتياج حوافز المعلمين", pkgLSaldo: "رصيد الباقة أ هذا الشهر", pkgLKombel: "باقي ميزانية Kombel (الوجبات)", pkgLBosp: "أجور المعلمين من BOSP", pkgBatal: "إلغاء", pkgSimpan: "حفظ", pkgSppTambah: "رسوم دراسية تدفعها المؤسسة", pkgSppY: "رسوم {0} تدفعها المؤسسة", pkgSppYKet: "تحوّلها المؤسسة إضافةً إلى دعم الحوافز. احسب هذا الطالب ممن دفعوا الرسوم.", pkgSppNama: "اسم الطالب", pkgSppN: "المبلغ", pkgSppWajib: "اكتب اسم الطالب والمبلغ", pkgSppHapus: "حذف", pkgSppHapusTanya: "حذف رسوم {0} ({1}) من تحويل المؤسسة؟", pkgTfRinci: "الحوافز {0} + الرسوم {1}", pkgBospAtur: "تحديد", pkgBospAtur1: "سنة {0}: {1} شهريًا", pkgBospRkas: "من مسودة RKAS {0}", pkgBospKosong: "غير محدد لسنة {0}", pkgLLain: "مدفوع من مصادر أخرى / الصندوق النقدي",
  pkgLKurang: "العجز المطلوب تغطيته", pkgLTransfer: "تحويل المؤسسة (مقرَّب)", pkgLTransferKet: "مقرَّب إلى أعلى لكل مليون روبية", pkgLTransferIsi: "حسب المبلغ المُدخل",
  pkgLSisa: "فائض التقريب ← يُحفظ في الصندوق النقدي", pkgLKurangTf: "التحويل أقل من العجز", pkgLKas: "رصيد الصندوق النقدي للباقة أ", pkgKasBelum: "حساب \"Uang Kas Paket A\" غير موجود بعد في دفتر الصندوق",
  pkgTercatat: "مسجَّل", pkgCatat: "سجِّل الفائض في الصندوق", pkgPerbarui: "حدِّث سجل الصندوق", pkgUbahTf: "غيِّر مبلغ التحويل", pkgBulatkan: "قرِّب إلى {0}", pkgPakaiKas: "استخدم الصندوق للحوافز",
  pkgTfLabel: "مبلغ تحويل المؤسسة", pkgTfJudul: "تحويل المؤسسة",
  pkgPersenJudul: "نسبة دعم المؤسسة", pkgPersenSub: "الهدف: تقلّ كل شهر وكل سنة",
  pkgBulanIni: "هذا الشهر", pkgDariIns: "من احتياج الحوافز", pkgTahun: "سنة {0}", pkgTurun: "انخفض {0} عن الشهر الماضي", pkgNaik: "ارتفع {0} عن الشهر الماضي", pkgSama: "مثل الشهر الماضي",
  pkgTargetOk: "أحسنتم، انخفض دعم المؤسسة.", pkgTargetNaik: "ارتفع دعم المؤسسة؛ راجعوا الرسوم غير المدفوعة والمصروفات.",
  pkgKosong: "لا توجد بيانات حوافز لهذا الشهر بعد.", pkgKosongLangkah: "املأ الجدول في قائمة حوافز المعلمين أولًا.", pkgKeInsentif: "افتح حوافز المعلمين",
  pkgUbahUang: "عدِّل الدخل والمصروفات", pkgGagal: "فشل التحميل:", pkgGagalSimpan: "فشل الحفظ:", pkgTersimpan: "تم الحفظ",
  pkgKolBulan: "الشهر", pkgKolPersen: "نسبة دعم المؤسسة",
  pkgLKurangAwal: "قبل التقريب", pkgCaraJudul: "طريقة تقريب تحويل المؤسسة", pkgAtas: "التقريب إلى أعلى", pkgAtasKet: "الزيادة {0} تدخل الصندوق", pkgBawah: "التقريب إلى أسفل", pkgBawahKet: "النقص {0} يُغطّى من الصندوق", pkgPas: "المبلغ مضبوط، لا حاجة للصندوق",
  pkgBukuJudul: "دفتر الصندوق", pkgBukuKetAtas: "مكان حفظ فائض التقريب", pkgBukuKetBawah: "مكان أخذ التغطية", pkgTanpaBuku: "لا يوجد دفتر صندوق في هذا القسم بعد.", pkgSaldoKurang: "الرصيد غير كافٍ",
  pkgLMasukKe: "فائض التقريب ← إلى {0}", pkgLTombok: "مغطّى من {0}", pkgSetelah: "رصيد {0} بعد التسجيل", pkgCatatKe: "سجِّل في {0}", pkgCatatDari: "سجِّل التغطية من {0}", pkgLTransferBawah: "مقرَّب إلى أسفل لكل مليون روبية",
  pkgGanti: "سيُلغى سجل التقريب السابق ({0}). هل تتابع؟", pkgGantiJudul: "تغيير طريقة التقريب", pkgLanjut: "متابعة", pkgKurangJudul: "الرصيد غير كافٍ", pkgKurangPesan: "رصيد {0} {1} فقط. هل تسجّل على أي حال؟", pkgTetap: "سجِّل على أي حال",
  pkgCetak: "تقرير PDF للمؤسسة", pkgPop: "اسمح بالنوافذ المنبثقة لإنشاء ملف PDF", pkgMenyusun: "جارٍ إعداد التقرير…",
  pkgPakaiDari: "استخدم {0} للحوافز", pkgKasNominal: "المبلغ من {0} (الرصيد {1})", pkgKasDicatat: "سُجِّل {0} في {1}",
});

const PKG_IKON = '<path d="M3 21h18M4.5 10h15M12 3l8 5v2H4V8z"/><path d="M7 10v8M12 10v8M17 10v8"/>';
const _pkgBln = (ym, gaya = "long") => { const [y, m] = ym.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(brLokal(), { month: gaya, year: "numeric" }); };
const _pkgP = (x) => `${(Number(x) || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
const _pkgBulat = (n) => Math.ceil((Number(n) || 0) / 1e6) * 1e6;

// ── buka halaman ──
async function pkgBuka() {
  if (typeof pkaBoleh !== "function" || !pkaBoleh()) { toast(t("pkgAkses"), "err"); return; }
  // sematan di halaman Insentif Guru dikosongkan supaya id pka-* tidak ganda (digambar ulang saat halaman itu dibuka lagi)
  const semat = qs("pka-sematan"); if (semat) semat.innerHTML = ""; PKA._semat = false;
  PKA.mode = "gab"; PKA.ym = PKA.ym || _pkaYm(); PKA.bhsGab = STATE.lang;
  if (!["ringkas", "laporan", "yayasan"].includes(PKA.tab)) PKA.tab = "ringkas";
  _rgBukaHal("pka-gabungan", t("pkgMenu"), `<div id="pka-gab">
    <div class="nh-papan pkg-papan"><div class="pkg-atas"><div><h2>${t("pkgMenu")}</h2><small>${t("pkgSub")}</small></div>
      <div class="pkg-alat">      <input type="month" id="pka-bulan" class="input" aria-label="${t("pkgBulan")}" value="${PKA.ym}" onchange="PKA.ym=this.value;pkaGambar(true)"><button class="bd-t3 em" onclick="pkgCetak()">${t("pkgCetak")}</button></div></div>
      <div class="pka-tab" id="pka-tab" role="tablist"></div></div>
    <div class="pka-isi" id="pka-isi"></div></div>`);
  await pkaGambar(true);
}

// tren 12 bulan: bulan lain diingat per bulan terpilih, bulan terpilih selalu dari hitungan terbaru
async function pkgTren(H) {
  if (!PKA._pkgTren || PKA._pkgTren.ym !== PKA.ym) PKA._pkgTren = { ym: PKA.ym, D: await pkaDataTahun(PKA.ym) };
  const D = PKA._pkgTren.D.filter((x) => x.ym !== H.ym);
  if (H.insentif) D.push(H);
  return D.sort((a, b) => a.ym.localeCompare(b.ym));
}

// ── tab Ringkasan ──
async function pkgHtmlRingkas() {
  try { await pkaSiswa(); } catch (e) {}
  const H = await pkaHitungBulan(PKA.ym);
  if (!H.insentif) return `<div class="card empty-state"><b>${t("pkgKosong")}</b><p>${t("pkgKosongLangkah")}</p><button class="btn btn-accent" onclick="pkgKeInsentif()">${t("pkgKeInsentif")}</button></div>`;
  const masuk = H.spp + H.masukLain, saldo = masuk - H.keluar, penerima = Object.values(PKA.bln || {}).filter((r) => r && r.aktif !== false && pkaTotal(r)).length;
  const boleh = pkaBoleh();
  let daftar = [], galatKas = ""; try { daftar = await pkgKasDaftar(); } catch (e) { galatKas = e.message || String(e); }
  const S = pkgKeadaan(H, daftar);
  const D = await pkgTren(H), i = D.findIndex((x) => x.ym === H.ym), lalu = i > 0 ? D[i - 1] : null, beda = lalu ? H.persen - lalu.persen : null;
  const th = H.ym.slice(0, 4), tahun = {}; D.forEach((x) => { const p = (tahun[x.ym.slice(0, 4)] = tahun[x.ym.slice(0, 4)] || { ins: 0, yay: 0 }); p.ins += x.insentif; p.yay += x.yayasan; });
  const kartu = (img, l, v, k, kelas = "") => `<div class="bd-kt3 bd-an bd-k3 ${kelas}"><span class="bd-ik3"><img src="assets/beranda/${img}.webp" alt=""></span><span><span class="bd-l">${l}</span><span class="bd-a pkg-rp">${v}</span><span class="bd-k">${k}</span></span></div>`;
  const tanda = (n) => (n > 0 ? "− " : n < 0 ? "+ " : "") + _pkaRp(Math.abs(n));
  const baris = (l, v, k, kelas = "") => `<div class="pkg-lb ${kelas}"><span>${l}${k ? `<small>${k}</small>` : ""}</span><b>${v}</b></div>`;
  const mx = Math.max(...D.map((x) => x.persen), 1);
  return `<div class="bd pkg">
    ${kartu("koin", t("pkgMasuk"), _pkaRp(masuk), brT("pkgMasukKet", H.bayar))}
    ${kartu("nota", t("pkgKeluar"), _pkaRp(H.keluar), t("pkgKeluarKet"))}
    ${kartu("kartu", t("pkgSaldo"), (saldo < 0 ? "−" : "") + _pkaRp(Math.abs(saldo)), t("pkgSaldoKet"), saldo < 0 ? "pkg-minus" : "")}
    ${kartu("amplop", t("pkgKebutuhan"), _pkaRp(H.insentif), brT("pkgKebutuhanKet", penerima))}
    <section class="bd-kt3 bd-k7">
      <div class="bd-hd"><h2>${t("pkgBantuJudul")}</h2><button class="bd-tx" onclick="PKA.tab='laporan';pkaGambar()">${t("pkgUbahUang")}</button></div>
      <p class="pkg-sub">${t("pkgBantuSub")} · ${_pkgBln(H.ym)}</p>
      ${baris(t("pkgLKebutuhan"), _pkaRp(H.insentif))}
      ${baris(t("pkgLSaldo"), tanda(saldo))}
      ${H.kombel ? baris(t("pkgLKombel"), tanda(H.kombel)) : ""}
      ${baris(t("pkgLBosp") + (boleh ? ` <button class="bd-tx pkg-bosp" onclick="pkaAturHonorBosp('${th}')">${t("pkgBospAtur")}</button>` : ""), H.honorBosp ? tanda(H.honorBosp) : "–", H.honorBospSumber === "atur" ? brT("pkgBospAtur1", th, _pkaRp(H.honorBosp)) : H.honorBospSumber === "rkas" ? brT("pkgBospRkas", th) : brT("pkgBospKosong", th))}
      ${H.sumberLain - S.tombok ? baris(t("pkgLLain"), tanda(H.sumberLain - S.tombok)) : ""}
      ${baris(t("pkgLKurang"), _pkaRp(S.K), t("pkgLKurangAwal"), "pkg-kurang")}
      ${S.K ? pkgHtmlBulat(H, S, daftar, galatKas, boleh) : ""}
    </section>
    <section class="bd-kt3 bd-k5">
      <div class="bd-hd"><h2>${t("pkgPersenJudul")}</h2><button class="bd-tx" onclick="PKA.tab='yayasan';pkaGambar()">${t("pkgTabTren")}</button></div>
      <p class="pkg-sub">${t("pkgPersenSub")}</p>
      <div class="pkg-besar"><div><small>${t("pkgBulanIni")}</small><b>${_pkgP(H.persen)}</b>
        <span class="bd-cp ${beda == null ? "" : beda <= 0 ? "bd-ok" : "bd-no"}">${beda == null ? _pkgBln(H.ym) : beda < 0 ? "▼ " + brT("pkgTurun", _pkgP(-beda)) : beda > 0 ? "▲ " + brT("pkgNaik", _pkgP(beda)) : "= " + t("pkgSama")}</span></div>
        ${tahun[th] ? `<div><small>${brT("pkgTahun", th)}</small><b>${_pkgP(tahun[th].ins ? (tahun[th].yay / tahun[th].ins) * 100 : 0)}</b><span class="bd-k">${_pkaRp(tahun[th].yay)} / ${_pkaRp(tahun[th].ins)}</span></div>` : ""}</div>
      ${beda != null ? `<p class="pkg-pesan ${beda <= 0 ? "ok" : "naik"}">${beda <= 0 ? t("pkgTargetOk") : t("pkgTargetNaik")}</p>` : ""}
      <ul class="pkg-tren" aria-label="${t("pkgKolPersen")}">${D.slice(-12).map((x, j, A) => { const p = A[j - 1], d = p ? x.persen - p.persen : 0;
        return `<li class="${x.ym === H.ym ? "ini" : ""}"><span>${_pkgBln(x.ym, "short")}</span><span class="bd-tr"><i style="width:${Math.max(2, (x.persen / mx) * 100)}%"></i></span><b>${_pkgP(x.persen)}</b><em class="${d < 0 ? "turun" : d > 0 ? "naik" : ""}">${p ? (d < 0 ? "▼" : d > 0 ? "▲" : "=") : ""}</em></li>`; }).join("")}</ul>
      ${Object.keys(tahun).length > 1 ? `<div class="pkg-tahun">${Object.entries(tahun).map(([y, p]) => `<span>${brT("pkgTahun", y)}: <b>${_pkgP(p.ins ? (p.yay / p.ins) * 100 : 0)}</b></span>`).join("")}</div>` : ""}
    </section></div>`;
}

// ── aksi (memakai fungsi kas yang sudah ada; semuanya menggambar ulang tab aktif lewat pkaGambar) ──
async function pkgTransfer(n) { try { await pkaSimpanKeu({ transfer: Number(n) || null }); toast(t("pkgTersimpan"), "ok"); } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); } pkaGambar(); }
async function pkgUbahTransfer(awal) {
  const v = await promptTema(t("pkgTfLabel"), Number(awal) ? Number(awal).toLocaleString("id-ID") : "", { judul: t("pkgTfJudul") });
  if (v == null) return; await pkgTransfer(_pkaN(v));
}

// ════════════ PEMBULATAN TRANSFER YAYASAN & BUKU KAS (31 Des 2026) ════════════
// Dua cara, dipilih per bulan (pka:keu:YYYY-MM → bulat: "atas" | "bawah", kasAkun: id buku kas):
//  • Bulat ke atas  : yayasan mentransfer ke atas per Rp 1 juta, lebihnya dicatat MASUK ke buku kas terpilih (keu.kasMasuk).
//  • Bulat ke bawah : yayasan mentransfer ke bawah per Rp 1 juta, kekurangannya ditombok dari buku kas terpilih:
//                     kas KELUAR + baris "Dibayar dari sumber lain" bertanda tombok:1 (mengurangi beban yayasan).
// Buku kas = semua akun aktif di Kas Bendahara ruang ini (Uang Kas Paket A, Kas Daftar Ulang, Cashback BOP, dll.).
async function pkgKasDaftar() {
  const a = await supa.from("kas_akun").select("id,nama,saldo_awal").eq("aktif", true).order("nama"); if (a.error) throw a.error;
  const r = await supa.from("kas_transaksi").select("jenis,nominal,akun_id,akun_tujuan_id").eq("dihapus", false); if (r.error) throw r.error;
  const s = {}; (a.data || []).forEach((x) => (s[x.id] = Number(x.saldo_awal) || 0));
  (r.data || []).forEach((x) => { const n = Number(x.nominal) || 0;
    if (x.jenis === "masuk") { if (s[x.akun_id] != null) s[x.akun_id] += n; }
    else if (x.jenis === "keluar") { if (s[x.akun_id] != null) s[x.akun_id] -= n; }
    else { if (s[x.akun_id] != null) s[x.akun_id] -= n; if (s[x.akun_tujuan_id] != null) s[x.akun_tujuan_id] += n; } });
  return (a.data || []).map((x) => ({ id: x.id, nama: x.nama, saldo: s[x.id] }))
    .sort((p, q) => (q.nama === PKA_KAS) - (p.nama === PKA_KAS) || p.nama.localeCompare(q.nama, "id"));
}
function pkgKeadaan(H, daftar) {
  const keu = PKA.keu || {}, tombokE = Object.entries(keu.sumberLain || {}).filter(([, x]) => x && x.tombok);
  const tombok = tombokE.reduce((s, [, x]) => s + (Number(x.n) || 0), 0);
  // dibulatkan per Rp 1 juta SEBELUM dipotong honor tutor BOSP (cara Bendahara: 15.837.100 → 16.000.000, lalu − 1.800.000 = 14.200.000)
  const B = Number(H.honorBosp) || 0, K = H.yayasan + tombok, cara = keu.bulat === "bawah" ? "bawah" : "atas";
  const atas = K > 0 ? Math.max(0, _pkgBulat(K + B) - B) : 0, bawah = K > 0 ? Math.max(0, Math.floor((K + B) / 1e6) * 1e6 - B) : 0;
  // SPP siswa yang dibayar yayasan ikut dalam transfer, di luar bantuan insentif
  const sppY = Object.entries(keu.sppYayasan || {}).filter(([, x]) => x && Number(x.n)), sppYn = sppY.reduce((s, [, x]) => s + (Number(x.n) || 0), 0);
  const bawaan = (daftar.find((x) => x.nama === PKA_KAS) || daftar[0] || {}).id;
  const akun = daftar.find((x) => x.id === keu.kasAkun) || daftar.find((x) => x.id === bawaan) || null;
  const km = keu.kasMasuk || null, tf = cara === "atas" ? Number(keu.transfer) || atas : bawah, n = cara === "atas" ? tf - K : K - bawah;
  const tercatat = cara === "atas" ? (km && km.id ? { id: km.id, n: Number(km.n) || 0, akun: km.akun || bawaan, no: km.no } : null)
    : tombokE[0] ? { sid: tombokE[0][0], id: tombokE[0][1].kas, n: Number(tombokE[0][1].n) || 0, akun: tombokE[0][1].akun || bawaan, no: tombokE[0][1].no } : null;
  const sudah = !!(tercatat && tercatat.n === n && akun && tercatat.akun === akun.id);
  // saldo buku terpilih setelah dicatat (catatan lama yang sudah masuk saldo diperhitungkan)
  const lama = tercatat && akun && tercatat.akun === akun.id ? tercatat.n * (cara === "atas" ? 1 : -1) : 0;
  const setelah = akun && akun.saldo != null ? akun.saldo - lama + (cara === "atas" ? n : -n) : null;
  return { K, B, atas, bawah, cara, akun, tf, n, tercatat, sudah, tombok, tombokE, setelah, sppY, sppYn, total: tf + sppYn };
}
function pkgHtmlBulat(H, S, daftar, galat, boleh) {
  const rp = (v) => (v < 0 ? "−" : "") + "Rp " + Math.round(Math.abs(v || 0)).toLocaleString("id-ID");
  const nm = S.akun ? escapeHtml(S.akun.nama) : "";
  const pYay = H.insentif ? (Math.max(0, S.cara === "atas" ? S.K : S.bawah) / H.insentif) * 100 : 0;
  const opsi = (c, judul, v, ket) => `<button type="button" aria-pressed="${S.cara === c}" ${boleh ? `onclick="pkgCara('${c}')"` : "disabled"}><span>${judul}</span><b>${_pkaRp(v)}</b><small>${ket}</small></button>`;
  const sisaAtas = S.atas - S.K, sisaBawah = S.K - S.bawah;
  return `<div class="pkg-judul-kecil">${t("pkgCaraJudul")}</div>
    <div class="pkg-cara" role="group" aria-label="${t("pkgCaraJudul")}">
      ${opsi("atas", "▲ " + t("pkgAtas"), S.cara === "atas" ? S.tf : S.atas, sisaAtas || S.cara === "atas" && S.n ? brT("pkgAtasKet", _pkaRp(S.cara === "atas" ? S.n : sisaAtas)) : t("pkgPas"))}
      ${opsi("bawah", "▼ " + t("pkgBawah"), S.bawah, sisaBawah ? brT("pkgBawahKet", _pkaRp(sisaBawah)) : t("pkgPas"))}
    </div>
    <div class="pkg-judul-kecil">${t("pkgBukuJudul")} <small>${S.cara === "atas" ? t("pkgBukuKetAtas") : t("pkgBukuKetBawah")}</small></div>
    ${galat ? `<p class="pkg-sub pkg-merah">${t("pkgGagal")} ${escapeHtml(galat)}</p>` : !daftar.length ? `<p class="pkg-sub">${t("pkgTanpaBuku")}</p>` : `<div class="pkg-buku" role="radiogroup" aria-label="${t("pkgBukuJudul")}">
      ${daftar.map((x) => { const pilih = S.akun && S.akun.id === x.id, kurang = S.cara === "bawah" && S.n > 0 && (x.saldo || 0) < S.n && !(S.tercatat && S.tercatat.akun === x.id);
        return `<button type="button" role="radio" aria-checked="${pilih}" class="${pilih ? "on" : ""}" ${boleh ? `onclick="pkgAkun('${x.id}')"` : "disabled"}><span>${escapeHtml(x.nama)}</span><b>${x.saldo == null ? "–" : rp(x.saldo)}</b>${kurang ? `<small class="pkg-merah">${t("pkgSaldoKurang")}</small>` : ""}</button>`; }).join("")}</div>`}
    ${S.akun && S.n ? `${_pkgBaris(S.cara === "atas" ? brT("pkgLMasukKe", nm) : brT("pkgLTombok", nm), `${_pkaRp(Math.abs(S.n))}${S.sudah ? `<small class="pkg-ok">✓ ${t("pkgTercatat")}${S.tercatat.no ? " · " + escapeHtml(S.tercatat.no) : ""}</small>` : ""}`, "", S.n < 0 ? "pkg-merah" : "")}
      ${S.setelah != null ? _pkgBaris(brT("pkgSetelah", nm), rp(S.setelah), "", S.setelah < 0 ? "pkg-merah" : "") : ""}
      ${boleh && !S.sudah && S.n > 0 ? `<div class="pkg-tombol"><button class="btn btn-sm btn-accent" onclick="pkgCatat(this)">${S.tercatat ? t("pkgPerbarui") : S.cara === "atas" ? brT("pkgCatatKe", nm) : brT("pkgCatatDari", nm)}</button></div>` : ""}` : ""}
    ${S.sppY.map(([id, x]) => _pkgBaris(brT("pkgSppY", escapeHtml(x.nama || "-")) + (boleh ? ` <button class="bd-tx pkg-hapus" aria-label="${t("pkgSppHapus")}" onclick="pkgSppHapus('${id}')">✕</button>` : ""), "+ " + _pkaRp(x.n), t("pkgSppYKet"))).join("")}
    ${boleh ? `<div class="pkg-tombol"><button class="btn btn-sm btn-ghost" onclick="pkgSppTambah()">＋ ${t("pkgSppTambah")}</button></div>` : ""}
    ${_pkgBaris(t("pkgLTransfer"), `${_pkaRp(S.total)}<small>${S.sppYn ? brT("pkgTfRinci", _pkaRp(S.tf), _pkaRp(S.sppYn)) + " · " : ""}${_pkgP(pYay)} ${t("pkgDariIns")}</small>`, S.cara === "atas" ? (Number(PKA.keu.transfer) && Number(PKA.keu.transfer) !== S.atas ? t("pkgLTransferIsi") : t("pkgLTransferKet")) : t("pkgLTransferBawah"), "pkg-emas")}
    ${boleh ? `<div class="pkg-tombol">${S.cara === "atas" && Number(PKA.keu.transfer) && Number(PKA.keu.transfer) !== S.atas ? `<button class="btn btn-sm btn-outline" onclick="pkgTransfer(${S.atas})">${brT("pkgBulatkan", _pkaRp(S.atas))}</button>` : ""}
      ${S.cara === "atas" ? `<button class="btn btn-sm btn-ghost" onclick="pkgUbahTransfer(${S.tf})">${t("pkgUbahTf")}</button>` : ""}
      ${S.akun && S.akun.saldo > 0 ? `<button class="btn btn-sm btn-ghost" onclick="pkgPakaiKas()">${brT("pkgPakaiDari", nm)}</button>` : ""}</div>` : ""}`;
}
// SPP siswa yang dibayar yayasan (ikut ditransfer bersama bantuan insentif)
function pkgSppTambah() {
  openModal(`<h3>${t("pkgSppTambah")}</h3><p class="pkg-sub">${t("pkgSppYKet")}</p>
    <label class="pka-f"><span>${t("pkgSppNama")}</span><input class="input" id="pkg-spp-nama" autocomplete="off"></label>
    <label class="pka-f"><span>${t("pkgSppN")}</span><input class="input" id="pkg-spp-n" inputmode="numeric" value="${(PKA.atur.spp || 0).toLocaleString("id-ID")}" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')"></label>
    <div class="pka-tombol"><button class="btn btn-ghost" onclick="closeModal()">${t("pkgBatal")}</button><button class="btn btn-accent" style="flex:1" onclick="pkgSppSimpan(this)">${t("pkgSimpan")}</button></div>`);
  setTimeout(() => qs("pkg-spp-nama")?.focus(), 50);
}
async function pkgSppSimpan(btn) {
  const nama = (qs("pkg-spp-nama")?.value || "").trim(), n = _pkaN(qs("pkg-spp-n")?.value);
  if (!nama || !n) { toast(t("pkgSppWajib"), "warn"); return; }
  btn.disabled = true;
  try { const id = "s" + Date.now().toString(36); await pkaSimpanKeu({ sppYayasan: { ...(PKA.keu.sppYayasan || {}), [id]: { nama, n } } }); closeModal(); toast(t("pkgTersimpan"), "ok"); }
  catch (e) { btn.disabled = false; toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); return; }
  pkaGambar();
}
async function pkgSppHapus(id) {
  const x = (PKA.keu.sppYayasan || {})[id]; if (!x) return;
  if (!(await konfirmasiTema(brT("pkgSppHapusTanya", x.nama, _pkaRp(x.n)), { judul: t("pkgSppHapus"), teksYa: t("pkgSppHapus") }))) return;
  try { const s = { ...(PKA.keu.sppYayasan || {}) }; delete s[id]; await pkaSimpanKeu({ sppYayasan: s }); } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); }
  pkaGambar();
}
const _pkgBaris = (l, v, k, kelas = "") => `<div class="pkg-lb ${kelas}"><span>${l}${k ? `<small>${k}</small>` : ""}</span><b>${v}</b></div>`;
async function _pkgKeadaanBaru() { const H = await pkaHitungBulan(PKA.ym); return pkgKeadaan(H, await pkgKasDaftar()); }
async function _pkgBatalKas(id) { if (!id) return; const r = await supa.from("kas_transaksi").update({ dihapus: true, diubah_at: new Date().toISOString() }).eq("id", id); if (r.error) throw r.error; }
// batalkan catatan pembulatan cara yang sedang aktif (dipakai saat ganti cara)
async function _pkgHapusCatatan(S) {
  if (S.cara === "atas") { await _pkgBatalKas(S.tercatat && S.tercatat.id); await pkaSimpanKeu({ kasMasuk: null }); return; }
  const sl = { ...(PKA.keu.sumberLain || {}) };
  for (const [sid, x] of S.tombokE) { await _pkgBatalKas(x.kas); sl[sid] = null; }
  await pkaSimpanKeu({ sumberLain: sl }); S.tombokE.forEach(([sid]) => delete PKA.keu.sumberLain[sid]);
}
async function pkgCara(c) {
  try {
    const S = await _pkgKeadaanBaru(); if (S.cara === c) return;
    if (S.tercatat && !(await konfirmasiTema(brT("pkgGanti", S.tercatat.no || _pkaRp(S.tercatat.n)), { judul: t("pkgGantiJudul"), teksYa: t("pkgLanjut") }))) return;
    if (S.tercatat) await _pkgHapusCatatan(S);
    await pkaSimpanKeu({ bulat: c, transfer: null });
  } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); }
  pkaGambar();
}
async function pkgAkun(id) { try { await pkaSimpanKeu({ kasAkun: id }); } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); } pkaGambar(); }
async function pkgCatat(btn) {
  if (btn) btn.disabled = true;
  try {
    const S = await _pkgKeadaanBaru(); if (!S.akun || S.n <= 0) { pkaGambar(); return; }
    const nm = S.akun.nama, bln = _pkaNamaBln(PKA.ym);
    if (S.cara === "bawah" && S.setelah != null && S.setelah < 0 && !(await konfirmasiTema(brT("pkgKurangPesan", nm, _pkaRp(S.akun.saldo)), { judul: t("pkgKurangJudul"), teksYa: t("pkgTetap") }))) { if (btn) btn.disabled = false; return; }
    if (S.cara === "atas") {
      const x = await _pkaKasTulis(S.tercatat, "masuk", S.n, "Pembulatan Transfer Yayasan", `Lebih pembulatan transfer yayasan untuk insentif ${bln} (transfer ${_pkaRp(S.tf)}, kekurangan ${_pkaRp(S.K)})`, S.akun.id);
      await pkaSimpanKeu({ transfer: S.tf, kasMasuk: { id: x.id, n: S.n, no: x.nomor_bukti, akun: S.akun.id } });
    } else {
      const x = await _pkaKasTulis(S.tercatat, "keluar", S.n, "Bantuan Honor Tutor", `Tombok pembulatan transfer yayasan untuk insentif ${bln} (transfer ${_pkaRp(S.bawah)}, kekurangan ${_pkaRp(S.K)})`, S.akun.id);
      const sid = (S.tercatat && S.tercatat.sid) || "t" + Date.now().toString(36);
      await pkaSimpanKeu({ transfer: S.bawah, sumberLain: { ...(PKA.keu.sumberLain || {}), [sid]: { ket: `Tombok pembulatan dari ${nm} (${x.nomor_bukti})`, n: S.n, kas: x.id, tombok: 1, akun: S.akun.id, no: x.nomor_bukti } } });
    }
    toast(brT("pkgKasDicatat", _pkaRp(S.n), nm), "ok");
  } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); }
  pkaGambar();
}
// pakai buku kas terpilih untuk meringankan insentif (nominal bebas, di luar pembulatan)
async function pkgPakaiKas() {
  let S; try { S = await _pkgKeadaanBaru(); } catch (e) { toast(t("pkgGagal") + " " + (e.message || e), "err"); return; }
  if (!S.akun) return; const nm = S.akun.nama;
  const v = _pkaN(await promptTema(brT("pkgKasNominal", nm, _pkaRp(S.akun.saldo)), "", { judul: brT("pkgPakaiDari", nm) })); if (!v) return;
  if (v > (S.akun.saldo || 0) && !(await konfirmasiTema(brT("pkgKurangPesan", nm, _pkaRp(S.akun.saldo)), { judul: t("pkgKurangJudul"), teksYa: t("pkgTetap") }))) return;
  try {
    const x = await _pkaKasTulis(null, "keluar", v, "Bantuan Honor Tutor", `Meringankan honor tutor ${_pkaNamaBln(PKA.ym)} (mengurangi bantuan yayasan)`, S.akun.id), id = "s" + Date.now().toString(36);
    await pkaSimpanKeu({ sumberLain: { ...(PKA.keu.sumberLain || {}), [id]: { ket: `Dari ${nm} (${x.nomor_bukti})`, n: v, kas: x.id, akun: S.akun.id } } });
    toast(brT("pkgKasDicatat", _pkaRp(v), nm), "ok");
  } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); }
  pkaGambar();
}

// ════════════ 📄 LAPORAN UNTUK YAYASAN (PDF, 31 Des 2026) ════════════
// Dibaca pengurus yayasan (usia lanjut): huruf besar, kontras tinggi, kalimat sederhana, angka rata kanan.
// Isi: ringkasan dalam kalimat, sebelum & sesudah pembulatan, uang masuk, uang keluar, perhitungan bantuan yayasan,
// rincian insentif per guru, persen bantuan yayasan 12 bulan, tanda tangan. Boleh lebih dari satu halaman:
// jarak tepi tiap halaman memakai baris kepala/kaki tabel yang berulang (@page margin 0 → tanpa header/footer browser).
async function pkgCetak() {
  const w = window.open("", "_blank"); if (!w) { toast(t("pkgPop"), "err"); return; }
  w.document.write(`<p style="font:16px sans-serif;padding:30px">${escapeHtml(t("pkgMenyusun"))}</p>`);
  try {
    try { await pkaSiswa(); } catch (e) {}
    const H = await pkaHitungBulan(PKA.ym); let daftar = []; try { daftar = await pkgKasDaftar(); } catch (e) {}
    const S = pkgKeadaan(H, daftar), D = await pkgTren(H);
    let kepala = "", bendahara = "";
    try { if (typeof _ktMuatStaf === "function" && typeof KT !== "undefined" && !(KT.guru || []).length) await _ktMuatStaf(); if (typeof _sbkNamaPeran === "function") { kepala = _sbkNamaPeran("kepala"); } } catch (e) {}
    // bendahara jenjang = Data Guru ruang ini berjabatan Bendahara (Paket A: Listi). Bukan bendahara PKBM (hanya untuk BOP),
    // dan bukan pengaturan kop (nama_bendahara di sana milik Putra).
    try { bendahara = (typeof _guruDenganJabatan === "function" && _guruDenganJabatan("bendahara")?.nama) || ""; } catch (e) {}
    w.document.open(); w.document.write(pkgHtmlLaporan(H, S, D, { kepala, bendahara })); w.document.close();
  } catch (e) { w.document.body.innerHTML = `<p style="font:16px sans-serif;padding:30px;color:#b91c1c">${escapeHtml(t("pkgGagal") + " " + (e.message || e))}</p>`; }
}
function pkgHtmlLaporan(H, S, D, ttd) {
  const E = escapeHtml, rp = (n) => (n < 0 ? "− " : "") + "Rp " + Math.round(Math.abs(Number(n) || 0)).toLocaleString("id-ID");
  const ang = (n) => (Number(n) ? Math.round(Number(n)).toLocaleString("id-ID") : "–");
  const W = typeof _warnaDok === "function" ? _warnaDok() : { tua: "#0b2a6b", utama: "#1546a8", lembut: "#e8eefb" };
  const K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : { lembaga: "PKBM AL UMM BARABAI", izin: "", npsn: "", alamat: "", alamat2: "" };
  const bln = _pkaNamaBln(H.ym), [ty, tb] = H.ym.split("-").map(Number), keu = PKA.keu || {}, spp = PKA.atur.spp || 0;
  const hari = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" });
  const masuk = H.spp + H.masukLain, saldo = masuk - H.keluar, lainSumber = H.sumberLain - S.tombok;
  const nmKas = S.akun ? S.akun.nama : "kas";
  const i = D.findIndex((x) => x.ym === H.ym), lalu = i > 0 ? D[i - 1] : null;
  const pYay = H.insentif ? (Math.max(0, S.cara === "atas" ? S.K : S.bawah) / H.insentif) * 100 : 0;
  const pLalu = lalu ? lalu.persen : null, beda = pLalu == null ? null : pYay - pLalu, P = (x) => (Number(x) || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "%";
  // ── insentif per guru (urut sama dengan tabel Insentif Tutor) ──
  const rows = pkaBarisUrut().filter((r) => pkaTotal(r));
  let no = 0, grup = "";
  const tot = { gaji: 0, tunj: 0, jam: 0, pot: 0, total: 0 }, perStatus = {};
  const barisGuru = rows.map((r) => {
    const st = _pkaStatus(r.status), Sx = PKA_STATUS.find((s) => s[0] === st) || PKA_STATUS[3];
    const gaji = (r.pokok || 0) + (r.kinerja || 0), tunj = (r.tunjJab || 0) + (r.transport || 0) + (r.bersih || 0) + (r.ekskul || 0) + (r.lain || 0);
    const jam = (r.jam || 0) * (r.tarifJam || 0) + (r.jamAgama || 0) * (r.tarifAgama || 0) + (r.jamGanti || 0) * (r.tarifGanti || 0), pot = pkaSanksi(r), total = pkaTotal(r);
    tot.gaji += gaji; tot.tunj += tunj; tot.jam += jam; tot.pot += pot; tot.total += total;
    const ps = (perStatus[st] = perStatus[st] || { nama: Sx[1], n: 0, total: 0 }); ps.n++; ps.total += total;
    const kepalaGrup = st !== grup ? ((grup = st), `<tr class="grup"><td colspan="7">${E(Sx[1])} (${E(Sx[0])})</td></tr>`) : "";
    return kepalaGrup + `<tr><td class="no">${++no}</td><td><b>${E(r.nama || "-")}</b><small>${E(r.jab || "")}</small></td><td class="r">${ang(gaji)}</td><td class="r">${ang(tunj)}</td><td class="r">${ang(jam)}</td><td class="r">${pot ? "− " + ang(pot) : "–"}</td><td class="r b">${ang(total)}</td></tr>`;
  }).join("");
  // ── tunjangan per jabatan: rincian tersimpan (jabRinci) atau dipecah dari teks jabatan tambahan ──
  const jabItem = (r) => {
    if (Array.isArray(r.jabRinci) && r.jabRinci.some((x) => x && Number(x.n))) return r.jabRinci.filter((x) => x && x.j).map((x) => ({ j: x.j, n: Number(x.n) || null }));
    const p = typeof pkaJrPecah === "function" ? pkaJrPecah(r.jabTambah) : String(r.jabTambah || "").split(/\s*[,/;]\s*/).filter(Boolean);
    return p.length === 1 ? [{ j: p[0], n: r.tunjJab || 0 }] : p.map((j) => ({ j, n: null }));
  };
  let noJ = 0, belumRinci = 0;
  const barisJab = rows.filter((r) => r.tunjJab || r.jabTambah).map((r) => {
    const it = jabItem(r), gab = it.length > 1, kosong = it.some((x) => x.n == null);
    if (gab && kosong) belumRinci++;
    const isi = it.length ? it : [{ j: "(jabatan belum ditulis)", n: r.tunjJab || 0 }];
    const nomor = ++noJ, span = isi.length + (gab ? 1 : 0);
    return isi.map((x, k) => `<tr class="${k ? "lanjut" : ""}">${k ? "" : `<td class="no" rowspan="${span}">${nomor}</td><td rowspan="${span}"><b>${E(r.nama || "-")}</b><small>${E(r.jab || "")}</small></td>`}<td>${gab ? `<span class="ke-n">${k + 1}.</span> ` : ""}${E(x.j)}</td><td class="r">${x.n == null ? `<i class="blm">belum dirinci</i>` : ang(x.n)}</td></tr>`).join("")
      + (gab ? `<tr class="sub"><td>Jumlah ${isi.length} jabatan${kosong ? `<small>nominal per jabatan belum dibakukan, yang tercatat hanya totalnya</small>` : ""}</td><td class="r b">${ang(r.tunjJab)}</td></tr>` : "");
  }).join("");
  const totJab = rows.reduce((s, r) => s + (r.tunjJab || 0), 0);
  // ── rincian penghasilan per guru ──
  const sk = (PKA.atur && PKA.atur.sanksi) || { tanpa: 30000, pribadi: 20000, sakit: 10000 };
  const thKerja = (tmt) => { if (!tmt) return ""; const a = new Date(tmt + "T00:00:00"); if (isNaN(a)) return ""; const n = ty - a.getFullYear() - (tb - 1 < a.getMonth() ? 1 : 0); return a.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) + (n >= 1 ? ` (${n} tahun)` : " (kurang dari 1 tahun)"); };
  let noK = 0;
  const kartuGuru = rows.map((r) => {
    const st = _pkaStatus(r.status), Sx = PKA_STATUS.find((s) => s[0] === st) || PKA_STATUS[3], L = [];
    const tambah = (l, v, k) => { if (Number(v)) L.push(`<tr><td>${l}${k ? `<small>${k}</small>` : ""}</td><td class="r">${v < 0 ? "− " + ang(-v) : ang(v)}</td></tr>`); };
    tambah("Gaji pokok", r.pokok); tambah("Tunjangan kinerja", r.kinerja);
    if (r.tunjJab) { const it = jabItem(r); L.push(`<tr><td>Tunjangan jabatan${it.length ? `<small>${it.map((x) => E(x.j) + (x.n != null && it.length > 1 ? " " + ang(x.n) : "")).join("<br>")}</small>` : ""}</td><td class="r">${ang(r.tunjJab)}</td></tr>`); }
    tambah("Transport", r.transport); tambah("Tambahan kebersihan", r.bersih); tambah("Tambahan ekskul", r.ekskul); tambah("Tambahan lain bulan ini", r.lain);
    tambah("Mengajar", (r.jam || 0) * (r.tarifJam || 0), `${ang(r.jam)} jam × ${ang(r.tarifJam)}`);
    tambah("Mapel agama", (r.jamAgama || 0) * (r.tarifAgama || 0), `${ang(r.jamAgama)} jam × ${ang(r.tarifAgama)}`);
    tambah("Menggantikan guru lain", (r.jamGanti || 0) * (r.tarifGanti || 0), `${ang(r.jamGanti)} jam × ${ang(r.tarifGanti)}`);
    const alasan = [[r.sTanpa, "tanpa keterangan", sk.tanpa], [r.sPribadi, "izin pribadi", sk.pribadi], [r.sSakit, "sakit", sk.sakit]].filter((x) => Number(x[0])).map((x) => `${x[0]} hari ${x[1]} × ${ang(x[2])}`).join(", ");
    tambah("Potongan ketidakhadiran", -pkaSanksi(r), alasan);
    return `<div class="kg"><div class="kg-h"><span class="kg-no">${++noK}</span><div><b>${E(r.nama || "-")}</b><small>${E(r.jab || "")}</small><small>${E(Sx[1])}${r.tmt && st !== "Honorer" ? " · mulai bertugas " + E(thKerja(r.tmt)) : ""}</small></div></div>
      <table>${L.join("")}<tr class="kg-t"><td>Diterima</td><td class="r">${rp(pkaTotal(r))}</td></tr></table>${r.ket ? `<div class="kg-ket">Catatan: ${E(r.ket)}</div>` : ""}</div>`;
  }).join("");
  // ── catatan perubahan bulan ini ──
  const catatan = rows.map((r) => { const kn = typeof pkaKenaikan === "function" ? pkaKenaikan(r, H.ym) : null, c = [];
    if (kn && kn.bulanIni) c.push(`jadwal kenaikan gaji pokok berkala (${kn.th} tahun masa kerja)`);
    if (r.tmt && r.tmt.slice(0, 7) === H.ym) c.push("mulai bertugas bulan ini");
    if (r.ket) c.push(E(r.ket));
    return c.length ? `<li><b>${E(r.nama)}</b>: ${c.join("; ")}</li>` : ""; }).join("");
  // ── uang masuk & keluar ──
  const lain = Object.values(keu.masukLain || {}).filter((x) => x && Number(x.n));
  const keluar = Object.values(keu.keluar || {}).filter((x) => x && _pkaJml(x));
  const langkah = [["Kebutuhan insentif guru", H.insentif, ""], ["Dikurangi saldo uang Paket A bulan ini", -saldo, "uang masuk dikurangi uang keluar"]];
  if (H.kombel) langkah.push(["Dikurangi sisa anggaran Kombel", -H.kombel, "untuk makan siang dan snack"]);
  if (H.honorBosp) langkah.push(["Dikurangi honor tutor dari BOSP", -H.honorBosp, `dana BOSP tahun ${ty} untuk honor tutor, ${rp(H.honorBosp)} per bulan`]);
  if (lainSumber) langkah.push(["Dikurangi bayaran dari sumber lain", -lainSumber, ""]);
  const caraTeks = S.cara === "atas" ? "dibulatkan ke atas" : "dibulatkan ke bawah";
  const kalimatBosp = S.B && S.K ? ` Pembulatan dihitung sebelum dipotong honor BOSP: ${rp(S.K + S.B)} ${caraTeks} menjadi ${rp((S.cara === "atas" ? S.atas : S.bawah) + S.B)}, lalu dikurangi ${rp(S.B)}.` : "";
  const sppTeks = S.sppY.map(([, x]) => `SPP ${E(x.nama || "-")} ${rp(x.n)}`).join(", ");
  const kalimatSpp = S.sppYn ? `<p>Yayasan juga membayar ${sppTeks}. Jadi <b>jumlah transfer yayasan ${rp(S.total)}</b>.</p>` : "";
  const kalimatSelisih = !S.n ? "Angkanya sudah bulat, tidak ada selisih." : S.cara === "atas" ? `Lebihnya <b>${rp(S.n)}</b> disimpan di <b>${E(nmKas)}</b>, untuk meringankan bantuan yayasan di bulan berikutnya.` : `Kurangnya <b>${rp(S.n)}</b> ditutup dari <b>${E(nmKas)}</b>.`;
  const mx = Math.max(...D.map((x) => x.persen), 1);
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><base href="${E(new URL(".", location.href).href)}"><title>Laporan Insentif Paket A ${E(bln)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}html{background:#e4e8ee}
body{margin:0;font:12.5pt/1.55 "Plus Jakarta Sans",Calibri,"Segoe UI",Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.alat{position:sticky;top:0;z-index:5;padding:10px 16px;background:#fff;border-bottom:1px solid #d5dbe5;text-align:end}.alat button{min-height:44px;padding:0 22px;border:0;border-radius:10px;background:${W.tua};color:#fff;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer}
.kertas{width:210mm;margin:16px auto;background:#fff;box-shadow:0 2px 14px rgba(20,30,50,.14);padding:0 17mm}
table.hal{width:100%;border-collapse:collapse}table.hal>thead td,table.hal>tfoot td{height:13mm;padding:0}table.hal>tbody>tr>td{padding:0}
.kop{display:flex;align-items:center;gap:5mm;padding-bottom:3mm;border-bottom:3px double ${W.tua}}.kop img{width:21mm;height:21mm;object-fit:contain}
.kop .s{font-size:10pt;color:#333}.kop .a{font-size:19pt;line-height:1.15;font-weight:800;letter-spacing:.06em;color:${W.tua}}.kop .b,.kop .c{font-size:9.5pt;color:#333}
h1{font-size:17pt;text-align:center;margin:6mm 0 1mm;letter-spacing:.03em}.sub{text-align:center;font-size:13pt;margin:0 0 5mm}
h2{font-size:14.5pt;margin:7mm 0 2.5mm;padding:2mm 3mm;background:${W.lembut};border-inline-start:5px solid ${W.tua};break-after:avoid}
.inti{border:2px solid ${W.tua};border-radius:4mm;padding:4mm 5mm;font-size:13.5pt;line-height:1.7;break-inside:avoid}.inti p{margin:0 0 2mm}.inti b{white-space:nowrap}
.kotak{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:4mm;break-inside:avoid}.kotak div{border:1.5px solid #9aa4b2;border-radius:3mm;padding:3mm 4mm}.kotak small{display:block;font-size:11pt;color:#333}.kotak b{display:block;font-size:17pt;font-variant-numeric:tabular-nums}
.kotak .emas{border-color:#b8860b;background:#fff8e6}.kotak .tua{border-color:${W.tua};background:${W.lembut}}
table.d{width:100%;border-collapse:collapse;font-size:12pt;font-variant-numeric:tabular-nums}table.d th{background:${W.tua};color:#fff;font-weight:700;padding:2mm 2.5mm;text-align:start;font-size:11.5pt}
table.d td{padding:2mm 2.5mm;border-bottom:1px solid #c9d0da;vertical-align:top}table.d tr{break-inside:avoid}table.d thead{display:table-header-group}
table.d td.r,table.d th.r{text-align:end;white-space:nowrap}table.d td.no{color:#444;width:9mm}table.d td small{display:block;font-size:10.5pt;color:#444}
table.d tr.jml td{font-weight:800;border-top:2px solid #111;border-bottom:2px solid #111;background:#f3f5f8}table.d tr.grup td{background:${W.lembut};font-weight:700;font-size:11.5pt}
table.d.guru{table-layout:fixed}table.d.guru th,table.d.guru td{padding-inline:1.6mm}table.d.guru th{font-size:10.5pt}table.d.guru tr.jml td{font-size:11pt}table.d td.bln{white-space:nowrap}
table.d tr.hasil td{font-weight:800;font-size:13pt;background:#fff1d6}table.d .b{font-weight:800}
.banding{display:grid;grid-template-columns:1fr auto 1fr;gap:3mm;align-items:stretch;break-inside:avoid}.banding>div{border:2px solid #9aa4b2;border-radius:3mm;padding:3mm 4mm;text-align:center}.banding small{display:block;font-size:11pt}.banding b{display:block;font-size:18pt}.banding .ke{border:0;display:grid;place-items:center;font-size:22pt;color:${W.tua}}.banding .sesudah{border-color:#b8860b;background:#fff8e6}
.cat{font-size:11.5pt;color:#333;margin:2mm 0 0}.bar{display:inline-block;height:3.2mm;background:${W.utama};border-radius:2px;vertical-align:middle}
.turun{color:#166534;font-weight:700}.naik{color:#b91c1c;font-weight:700}
.ttd{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:10mm;text-align:center;break-inside:avoid}.ttd .tg{grid-column:2;white-space:nowrap;margin-bottom:-6mm}.ttd .nm{margin-top:22mm;font-weight:700;text-decoration:underline}
.baca{border:1.5px dashed #9aa4b2;border-radius:3mm;padding:3mm 5mm;margin:0 0 2mm;font-size:11.5pt;break-inside:avoid}.baca p{margin:1mm 0}.baca ol{margin:1mm 0 0;padding-inline-start:6mm;columns:2;column-gap:8mm}.baca li{margin:.4mm 0}
table.d.jab{table-layout:fixed}table.d.jab tr.lanjut td{border-top:0}table.d.jab td[rowspan]{border-bottom:1px solid #9aa4b2}table.d.jab tr.sub td{text-align:start;background:#f6f7f9;font-weight:700;border-bottom:1px solid #9aa4b2}table.d.jab tr.sub td.r{text-align:end}table.d.jab tr{break-inside:auto}
.ke-n{display:inline-block;min-width:5mm;color:#444;font-weight:700}.blm{color:#92400e;font-size:10.5pt}.awas{color:#92400e;font-weight:600}
.kgs{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;align-items:start}.kg{border:1.5px solid #9aa4b2;border-radius:3mm;padding:3mm 3.5mm;break-inside:avoid;font-size:11pt}
.kg-h{display:flex;gap:2.5mm;align-items:flex-start;padding-bottom:2mm;margin-bottom:1.5mm;border-bottom:1px solid #c9d0da}.kg-h b{font-size:12.5pt;display:block}.kg-h small{display:block;font-size:9.5pt;color:#444;line-height:1.35}
.kg-no{flex:none;width:7mm;height:7mm;border-radius:50%;background:${W.tua};color:#fff;display:grid;place-items:center;font-size:9.5pt;font-weight:700}
.kg table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.kg td{padding:.8mm 0;vertical-align:top}.kg td.r{text-align:end;white-space:nowrap;padding-inline-start:2mm}.kg td small{display:block;font-size:9.5pt;color:#555;line-height:1.35}
.kg tr.kg-t td{border-top:2px solid #111;padding-top:1.5mm;font-weight:800;font-size:12pt}.kg-ket{margin-top:1.5mm;font-size:9.5pt;color:#444;font-style:italic}
.lamp{break-before:page;margin-top:2mm;padding-top:6mm;border-top:3px double ;text-align:center}.lamp-j{font-size:20pt;font-weight:800;letter-spacing:.2em;color:}.lamp .sub{margin:1mm 0 0}
 screen{.lamp{margin-top:14mm}}
.catat{margin:0;padding-inline-start:6mm}.catat li{margin:1mm 0}
@media print{html{background:#fff}.alat{display:none}.kertas{margin:0;box-shadow:none;width:auto}}
</style></head><body>
<div class="alat"><button onclick="print()">Cetak / Simpan PDF</button></div>
<div class="kertas"><table class="hal"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<div class="kop"><img src="assets/logo-pkbm-256.png" alt=""><div><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${E(K.lembaga)}</div><div class="b">${E(K.izin)}${K.npsn ? " · NPSN: " + E(K.npsn) : ""}</div><div class="c">${E(K.alamat)}${K.alamat2 ? ", " + E(K.alamat2.split(" · ")[0]) : ""}</div></div></div>
<h1>LAPORAN KEUANGAN DAN INSENTIF GURU PAKET A</h1><p class="sub">Bulan ${E(bln)}</p>
<div class="baca"><b>Cara membaca laporan ini</b>
  <p>Cukup baca <b>Ringkasan</b> di halaman ini untuk mengetahui besar bantuan yayasan bulan ini. Laporan utama selesai sampai tanda tangan:</p>
  <ol><li>Sebelum dan sesudah dibulatkan</li><li>Uang masuk</li><li>Uang keluar</li><li>Perhitungan bantuan yayasan</li>${D.length ? "<li>Persen dibantu yayasan per bulan</li>" : ""}</ol>
  <p><b>Lampiran</b> sesudah tanda tangan berisi rincian untuk diperiksa bila perlu: rekap insentif, tunjangan per jabatan, penghasilan setiap guru${catatan ? ", dan catatan perubahan" : ""}.</p>
</div>

<h2>Ringkasan</h2>
<div class="inti">
  <p>Bulan ini <b>insentif guru</b> yang harus dibayar sebesar <b>${rp(H.insentif)}</b> untuk ${rows.length} orang.</p>
  <p>Uang Paket A bulan ini (uang masuk dikurangi uang keluar) sebesar <b>${rp(saldo)}</b>${H.honorBosp ? `, ditambah <b>honor tutor dari BOSP</b> sebesar <b>${rp(H.honorBosp)}</b>` : ""}${H.kombel ? `, ditambah sisa anggaran Kombel <b>${rp(H.kombel)}</b>` : ""}${lainSumber ? `, ditambah sumber lain <b>${rp(lainSumber)}</b>` : ""}. Semuanya dapat menutup <b>${rp(H.insentif - S.K)}</b>.</p>
  <p>Kekurangannya <b>${rp(S.K)}</b>. Supaya mudah ditransfer, angka ini <b>${caraTeks}</b> menjadi <b>${rp(S.tf)}</b>.${kalimatBosp} ${kalimatSelisih}</p>
  ${kalimatSpp}
  <p>Jadi bantuan yayasan bulan ini <b>${P(pYay)}</b> dari kebutuhan insentif${beda == null ? "." : `, <span class="${beda <= 0 ? "turun" : "naik"}">${beda < 0 ? "turun" : beda > 0 ? "naik" : "sama dengan"} ${beda ? P(Math.abs(beda)) + " dibanding" : ""} bulan lalu (${P(pLalu)})</span>.`}</p>
</div>
<div class="kotak">
  <div><small>Uang masuk</small><b>${rp(masuk)}</b></div><div><small>Uang keluar</small><b>${rp(H.keluar)}</b></div>
  <div><small>Kebutuhan insentif guru</small><b>${rp(H.insentif)}</b></div><div class="tua"><small>Kekurangan (sebelum dibulatkan)</small><b>${rp(S.K)}</b></div>
  ${H.honorBosp ? `<div><small>Saldo uang Paket A</small><b>${rp(saldo)}</b></div><div><small>Honor tutor dari BOSP</small><b>${rp(H.honorBosp)}</b></div>` : ""}
  <div class="emas"><small>${S.sppYn ? "Jumlah transfer yayasan (insentif + SPP)" : "Transfer yayasan (sesudah dibulatkan)"}</small><b>${rp(S.total)}</b></div><div><small>Persen dibantu yayasan</small><b>${P(pYay)}</b></div>
</div>

<h2>1. Sebelum dan Sesudah Dibulatkan</h2>
<div class="banding"><div><small>Sebelum dibulatkan</small><b>${rp(S.K)}</b><small>kekurangan sebenarnya</small></div><div class="ke">→</div><div class="sesudah"><small>Sesudah dibulatkan</small><b>${rp(S.tf)}</b><small>yang ditransfer yayasan</small></div></div>
<table class="d" style="margin-top:3mm"><tbody>
  <tr><td>Cara pembulatan</td><td class="r b">${S.cara === "atas" ? "Ke atas (per Rp 1 juta)" : "Ke bawah (per Rp 1 juta)"}</td></tr>
  <tr><td>Selisih pembulatan</td><td class="r b">${rp(Math.abs(S.n))}</td></tr>
  <tr><td>${S.cara === "atas" ? "Selisih disimpan di" : "Selisih diambil dari"}</td><td class="r b">${E(nmKas)}</td></tr>
  ${S.akun && S.akun.saldo != null ? `<tr><td>Saldo ${E(nmKas)} sesudah pembulatan</td><td class="r b">${rp(S.setelah)}</td></tr>` : ""}
  ${S.B && S.K ? `<tr><td>Dibulatkan sebelum dipotong honor BOSP<small>${rp(S.K + S.B)} → ${rp((S.cara === "atas" ? S.atas : S.bawah) + S.B)}, lalu − ${rp(S.B)}</small></td><td class="r b">${rp(S.tf)}</td></tr>` : ""}
  <tr><td>Status pencatatan di Kas Bendahara</td><td class="r b">${!S.n ? "Tidak perlu" : S.sudah ? "Sudah dicatat" + (S.tercatat && S.tercatat.no ? " (" + E(S.tercatat.no) + ")" : "") : "Belum dicatat"}</td></tr>
</tbody></table>

<h2>2. Uang Masuk</h2>
<table class="d"><thead><tr><th>Keterangan</th><th class="r">Jumlah</th></tr></thead><tbody>
  <tr><td>Iuran SPP bulan ${E(bln)}<small>${H.bayar} siswa membayar × ${rp(spp)}${H.belum > 0 ? ` · ${H.belum} siswa belum membayar` : H.belum < 0 ? ` · termasuk ${-H.belum} pembayaran tunggakan` : ""}</small></td><td class="r">${rp(H.spp)}</td></tr>
  ${lain.map((x) => `<tr><td>${E(x.ket || "Pemasukan lain")}</td><td class="r">${rp(x.n)}</td></tr>`).join("")}
  <tr class="jml"><td>Jumlah uang masuk</td><td class="r">${rp(masuk)}</td></tr></tbody></table>

<h2>3. Uang Keluar (Operasional)</h2>
<table class="d"><thead><tr><th>Keterangan</th><th class="r">Banyak</th><th class="r">Harga</th><th class="r">Jumlah</th></tr></thead><tbody>
  ${keluar.length ? keluar.map((x) => `<tr><td>${E(x.ket || "-")}</td><td class="r">${Number(x.qty) ? ang(x.qty) : "–"}</td><td class="r">${Number(x.harga) ? ang(x.harga) : "–"}</td><td class="r">${rp(_pkaJml(x))}</td></tr>`).join("") : `<tr><td colspan="4">Tidak ada pengeluaran.</td></tr>`}
  <tr class="jml"><td colspan="3">Jumlah uang keluar</td><td class="r">${rp(H.keluar)}</td></tr>
  <tr class="jml"><td colspan="3">Saldo bulan ini (uang masuk − uang keluar)</td><td class="r">${rp(saldo)}</td></tr></tbody></table>

<h2>4. Perhitungan Bantuan Yayasan</h2>
<table class="d"><tbody>
  ${langkah.map(([l, v, k], j) => `<tr><td>${E(l)}${k ? `<small>${E(k)}</small>` : ""}</td><td class="r">${j === 0 ? rp(v) : v <= 0 ? "− " + rp(-v) : "+ " + rp(v)}</td></tr>`).join("")}
  <tr class="jml"><td>Kekurangan (sebelum dibulatkan)</td><td class="r">${rp(S.K)}</td></tr>
  <tr><td>Pembulatan ${S.cara === "atas" ? "ke atas" : "ke bawah"}<small>${S.cara === "atas" ? "lebihnya masuk" : "kurangnya diambil dari"} ${E(nmKas)}</small></td><td class="r">${S.n ? (S.cara === "atas" ? "+ " : "− ") + rp(Math.abs(S.n)) : "–"}</td></tr>
  <tr class="${S.sppYn ? "jml" : "hasil"}"><td>Transfer yayasan untuk insentif (sesudah dibulatkan)</td><td class="r">${rp(S.tf)}</td></tr>
  ${S.sppY.map(([, x]) => `<tr><td>Ditambah SPP ${E(x.nama || "-")} dibayar yayasan<small>di luar bantuan insentif</small></td><td class="r">+ ${rp(x.n)}</td></tr>`).join("")}
  ${S.sppYn ? `<tr class="hasil"><td>Jumlah transfer yayasan</td><td class="r">${rp(S.total)}</td></tr>` : ""}</tbody></table>

${D.length ? `<h2>5. Persen Dibantu Yayasan per Bulan</h2>
<p class="cat">Target: persen bantuan yayasan makin kecil setiap bulan dan setiap tahun.</p>
<table class="d"><thead><tr><th>Bulan</th><th class="r">Insentif</th><th class="r">Bantuan yayasan</th><th class="r">Persen</th><th>Dibanding bulan sebelumnya</th></tr></thead><tbody>
  ${D.slice(-12).map((x, j, A) => { const p = A[j - 1], v = x.ym === H.ym ? pYay : x.persen, d = p ? v - p.persen : null, yay = x.ym === H.ym ? Math.max(0, S.cara === "atas" ? S.K : S.bawah) : x.yayasan;
    return `<tr><td class="bln">${E(_pkaNamaBln(x.ym))}</td><td class="r">${ang(x.insentif)}</td><td class="r">${ang(yay)}</td><td class="r b">${P(v)}</td><td><span class="bar" style="width:${Math.max(2, (v / mx) * 30)}mm"></span> ${d == null ? "" : `<span class="${d <= 0 ? "turun" : "naik"}">${d < 0 ? "▼ turun" : d > 0 ? "▲ naik" : "= sama"} ${d ? P(Math.abs(d)) : ""}</span>`}</td></tr>`; }).join("")}</tbody></table>` : ""}

<div class="ttd"><div class="tg">Barabai, ${E(hari)}</div>
  <div>Mengetahui,<br>Kepala PKBM<div class="nm">${ttd.kepala ? E(ttd.kepala) : "(.................................)"}</div></div>
  <div>Dibuat oleh,<br>Bendahara Paket A<div class="nm">${ttd.bendahara ? E(ttd.bendahara) : "(.................................)"}</div></div></div>

<div class="lamp"><div class="lamp-j">LAMPIRAN</div><p class="sub">Rincian Laporan Keuangan dan Insentif Guru Paket A · Bulan ${E(bln)}</p><p class="cat" style="text-align:center">Lampiran ini berisi bukti dan rincian angka di halaman utama, untuk diperiksa bila diperlukan.</p></div>

<h2>Lampiran 1. Rekap Insentif Guru</h2>
<p class="cat">Angka dalam Rupiah. Gaji = gaji pokok + tunjangan kinerja. Tunjangan = tunjangan jabatan (rinciannya di Lampiran 2), transport, kebersihan, ekskul, dan tambahan lain. Honor jam = jam mengajar, mapel agama, dan menggantikan. Potongan = sanksi ketidakhadiran. Rincian setiap guru ada di Lampiran 3.</p>

<table class="d guru"><colgroup><col style="width:8mm"><col><col style="width:24mm"><col style="width:23mm"><col style="width:22mm"><col style="width:20mm"><col style="width:25mm"></colgroup><thead><tr><th>No</th><th>Nama dan Jabatan</th><th class="r">Gaji</th><th class="r">Tunjangan</th><th class="r">Honor jam</th><th class="r">Potongan</th><th class="r">Diterima</th></tr></thead><tbody>
  ${barisGuru}
  <tr class="jml"><td colspan="2">Jumlah (${rows.length} orang)</td><td class="r">${ang(tot.gaji)}</td><td class="r">${ang(tot.tunj)}</td><td class="r">${ang(tot.jam)}</td><td class="r">${tot.pot ? "− " + ang(tot.pot) : "–"}</td><td class="r">${ang(tot.total)}</td></tr></tbody></table>
<table class="d" style="margin-top:3mm"><thead><tr><th>Kelompok pegawai</th><th class="r">Orang</th><th class="r">Jumlah insentif</th></tr></thead><tbody>
  ${Object.values(perStatus).map((x) => `<tr><td>${E(x.nama)}</td><td class="r">${x.n}</td><td class="r">${rp(x.total)}</td></tr>`).join("")}</tbody></table>

<h2>Lampiran 2. Rincian Tunjangan Jabatan</h2>
<p class="cat">Setiap jabatan tambahan ditulis satu per satu. Guru yang memegang lebih dari satu jabatan diberi nomor 1, 2, 3, lalu jumlahnya.</p>
${barisJab ? `<table class="d jab"><colgroup><col style="width:8mm"><col style="width:52mm"><col><col style="width:27mm"></colgroup><thead><tr><th>No</th><th>Nama guru</th><th>Jabatan tambahan</th><th class="r">Tunjangan</th></tr></thead><tbody>
  ${barisJab}
  <tr class="jml"><td colspan="3">Jumlah tunjangan jabatan (${noJ} orang)</td><td class="r">${ang(totJab)}</td></tr></tbody></table>
${belumRinci ? `<p class="cat awas">Ada ${belumRinci} guru dengan jabatan gabungan yang nominal per jabatannya belum dibakukan. Yang tercatat baru jumlahnya.</p>` : ""}` : `<p>Tidak ada tunjangan jabatan bulan ini.</p>`}

<h2>Lampiran 3. Rincian Penghasilan Setiap Guru</h2>
<p class="cat">Asal setiap rupiah yang diterima guru, dari gaji pokok sampai potongan.</p>
<div class="kgs">${kartuGuru}</div>

${catatan ? `<h2>Lampiran 4. Catatan Perubahan Bulan Ini</h2><ul class="catat">${catatan}</ul>` : ""}
</td></tr></tbody></table></div></body></html>`;
}
function pkgKeInsentif() { const el = document.querySelector('#nav-list [data-key="insentif"]'); if (el) el.click(); else if (typeof navigate === "function") navigate("insentif"); }

// ── menu (ruang Paket A, yang boleh membuka keuangan), pencarian, ganti bahasa ──
(function () {
  if (typeof RG_IKON !== "undefined") RG_IKON["pka-gabungan"] = PKG_IKON;
  if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR)) CF_FITUR.push({ get j() { return t("pkgMenu"); }, i: "🏛️", get l() { return t("pkgMenu"); }, k: "insentif gabungan yayasan bantuan yayasan beban yayasan uang masuk keluar saldo spp paket a pembulatan transfer uang kas persen foundation", a: () => pkgBuka(), s: () => typeof pkaBoleh === "function" && pkaBoleh() });
  const asli = renderSidebar;
  renderSidebar = function () { // eslint-disable-line no-global-assign
    const h = asli.apply(this, arguments);
    try {
      const nav = qs("nav-list"); if (typeof RG === "undefined" || !RG.siap || STATE.ruang !== "A" || !nav || nav.querySelector('[data-key="pka-gabungan"]') || typeof pkaBoleh !== "function" || !pkaBoleh()) return h;
      const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === "pka-gabungan" ? " active" : ""); el.dataset.key = "pka-gabungan";
      el.innerHTML = `${rgSvg("pka-gabungan")}<span>${t("pkgMenu")}</span>`; el.onclick = () => pkgBuka();
      const ins = nav.querySelector('[data-key="insentif"]'), balik = nav.querySelector(".rg-balik");
      if (ins) ins.after(el); else if (balik) balik.before(el); else nav.appendChild(el);
    } catch (e) { console.warn("Menu Insentif & Yayasan:", e); }
    return h;
  };
  const segar = refreshCurrentPage;
  refreshCurrentPage = function () { // eslint-disable-line no-global-assign
    const h = segar.apply(this, arguments);
    if (STATE.currentPage === "pka-gabungan" && PKA.bhsGab !== STATE.lang) pkgBuka();
    return h;
  };
  const s = document.createElement("style");
  s.textContent = `
  #pka-gab .pkg-papan{padding:18px 20px 14px;margin-bottom:16px}
  #pka-gab .pkg-atas{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:12px}
  #pka-gab .pkg-atas h2{margin:0;font-family:var(--tl-serif);font-size:21px;color:#fff}#pka-gab .pkg-atas small{display:block;font-size:12px;color:#f3dfae}
  #pka-gab .pkg-atas input[type=month]{width:auto;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:12px;color-scheme:dark;min-height:40px}
  #pka-gab .pkg-alat{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#pka-gab .pkg-alat .bd-t3{min-height:40px;white-space:nowrap}
  #pka-gab .pka-tab{background:none;border:0;padding:0}
  #pka-gab .pka-isi{overflow:visible;padding:0 0 90px}
  .pkg .bd-an .pkg-rp{font-size:22px;font-variant-numeric:tabular-nums;white-space:nowrap}
  .pkg .pkg-minus .pkg-rp{color:var(--bad)}
  .pkg .pkg-rp,.pkg-lb>b,.pkg-besar b,.pkg-besar .bd-k,.pkg-tren b{direction:ltr;unicode-bidi:isolate}
  .pkg-sub{margin:-4px 0 10px;font-size:12px;color:var(--text-secondary)}
  .pkg-lb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed var(--border-soft);font-size:13px}
  .pkg-lb small{display:block;font-size:12px;color:var(--text-secondary);font-weight:500}.pkg-lb b{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums}
  .pkg-lb.pkg-kurang{margin-top:4px;padding:11px 12px;border:0;border-radius:12px;background:color-mix(in srgb,var(--warn) 14%,var(--surface));font-size:14.5px}
  .pkg-lb.pkg-emas{padding:11px 12px;border:0;border-radius:12px;margin-top:6px;background:color-mix(in srgb,var(--emas) 18%,var(--surface));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--emas) 45%,transparent);font-size:14.5px}
  .pkg-lb.pkg-merah b{color:var(--bad)}.pkg-lb .pkg-ok{color:var(--ok);font-weight:700}
  .pkg-lb.pkg-kas{margin-top:6px;border-bottom:0;font-weight:700}
  .pkg-judul-kecil{margin:14px 0 6px;font-size:12.5px;font-weight:750;color:var(--text-primary)}.pkg-judul-kecil small{font-weight:500;color:var(--text-secondary);margin-inline-start:4px}
  .pkg-cara{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pkg-cara button,.pkg-buku button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:start;font:inherit;cursor:pointer;border:1px solid var(--border-soft);background:var(--surface);border-radius:14px;padding:10px 12px;box-shadow:var(--tl-shadow-sm);color:var(--text-primary);transition:transform .2s var(--tl-ease),box-shadow .2s,border-color .2s}
  .pkg-cara button:hover,.pkg-buku button:hover{transform:translateY(-2px)}
  .pkg-cara button span{font-size:12px;font-weight:700;color:var(--text-secondary)}.pkg-cara button b{font-size:17px;font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}.pkg-cara button small{font-size:12px;color:var(--text-secondary)}
  .pkg-cara button[aria-pressed=true]{border-color:var(--emas);background:color-mix(in srgb,var(--emas) 14%,var(--surface));box-shadow:inset 0 0 0 1px var(--emas),var(--tl-shadow-sm)}.pkg-cara button[aria-pressed=true] span{color:var(--emas-tua)}
  .pkg-buku{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
  .pkg-buku button span{font-size:12.5px;font-weight:650;line-height:1.3}.pkg-buku button b{font-size:14px;font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}.pkg-buku button small{font-size:12px}
  .pkg-buku button.on{border-color:var(--accent);background:var(--accent-soft);box-shadow:inset 0 0 0 1px var(--accent),var(--tl-shadow-sm)}
  .pkg-cara button:disabled,.pkg-buku button:disabled{cursor:default;transform:none}
  .pkg-merah{color:var(--bad)!important}
  .pkg-tombol{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:6px 0}
  .pkg-besar{display:flex;gap:12px;flex-wrap:wrap}.pkg-besar>div{flex:1;min-width:140px;padding:12px 14px;border-radius:14px;background:var(--nl);box-shadow:var(--tl-shadow-sm)}
  .pkg-besar small{display:block;font-size:12px;color:var(--text-secondary);font-weight:600}.pkg-besar b{display:block;font-size:27px;font-weight:750;font-variant-numeric:tabular-nums;margin:2px 0 4px}
  .pkg-pesan{margin:10px 0 4px;padding:8px 12px;border-radius:10px;font-size:12.5px}.pkg-pesan.ok{background:color-mix(in srgb,var(--ok) 13%,var(--surface))}.pkg-pesan.naik{background:color-mix(in srgb,var(--bad) 12%,var(--surface))}
  .pkg-tren{list-style:none;margin:10px 0 0;padding:0}
  .pkg-tren li{display:grid;grid-template-columns:72px 1fr 52px 16px;gap:8px;align-items:center;padding:5px 0;font-size:12.5px}
  .pkg-tren li .bd-tr{margin:0;height:10px}.pkg-tren li b{text-align:end;font-variant-numeric:tabular-nums}
  .pkg-tren li.ini span:first-child,.pkg-tren li.ini b{color:var(--accent);font-weight:800}
  .pkg-tren em{font-style:normal;font-size:11px}.pkg-tren em.turun{color:var(--ok)}.pkg-tren em.naik{color:var(--bad)}
  .pkg-tahun{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;padding-top:8px;border-top:1px solid var(--border-soft);font-size:12.5px;color:var(--text-secondary)}
  @media (max-width:860px){#pka-gab .pkg-papan{padding:14px 14px 12px}#pka-gab .pkg-atas small{display:none}#pka-gab .pkg-alat{width:100%}#pka-gab .pkg-alat>*{flex:1 1 100%;min-height:44px}#pka-gab .pkg-atas input[type=month]{width:100%}.pkg .bd-an .pkg-rp{font-size:18px}.pkg-tombol .btn{min-height:44px}}`;
  document.head.appendChild(s);
})();
