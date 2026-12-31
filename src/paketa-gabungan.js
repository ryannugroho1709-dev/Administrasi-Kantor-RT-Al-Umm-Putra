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
  pkgLKebutuhan: "Kebutuhan insentif guru", pkgLSaldo: "Saldo uang Paket A bulan ini", pkgLKombel: "Sisa anggaran Kombel (makan & snack)", pkgLBosp: "Honor tutor dari BOSP", pkgLLain: "Dibayar dari sumber lain / Uang Kas",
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
  pkgPakaiDari: "Pakai {0} untuk insentif", pkgKasNominal: "Nominal dari {0} (saldo {1})", pkgKasDicatat: "{0} dicatat di {1}",
});
Object.assign(I18N.en, {
  pkgMenu: "Incentives & Foundation", pkgSub: "Income and spending, incentive needs, and foundation support for Paket A", pkgBulan: "Choose month",
  pkgAkses: "Only for Admins, the Treasurer, the Organizer, and the PKBM Head in the Paket A space",
  pkgTabRingkas: "Summary", pkgTabUang: "Income & Spending", pkgTabTren: "Foundation Chart",
  pkgMasuk: "Income", pkgKeluar: "Spending", pkgSaldo: "This month's balance", pkgKebutuhan: "Teacher incentives needed",
  pkgMasukKet: "Fees from {0} students + other income", pkgKeluarKet: "Operations (meals, snacks, water, etc.)", pkgSaldoKet: "Income − spending", pkgKebutuhanKet: "{0} recipients",
  pkgBantuJudul: "Foundation Support", pkgBantuSub: "From incentive needs to the foundation transfer",
  pkgLKebutuhan: "Teacher incentives needed", pkgLSaldo: "Paket A balance this month", pkgLKombel: "Remaining Kombel budget (meals & snacks)", pkgLBosp: "Tutor pay from BOSP", pkgLLain: "Paid from other sources / Cash Fund",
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
  pkgPakaiDari: "Use {0} for incentives", pkgKasNominal: "Amount from {0} (balance {1})", pkgKasDicatat: "{0} recorded in {1}",
});
Object.assign(I18N.ar, {
  pkgMenu: "الحوافز ودعم المؤسسة", pkgSub: "الدخل والمصروفات واحتياج الحوافز ودعم المؤسسة لبرنامج الباقة أ", pkgBulan: "اختر الشهر",
  pkgAkses: "خاص بالمشرفين وأمين الصندوق والمنظِّم ورئيس المركز في قسم الباقة أ",
  pkgTabRingkas: "الملخص", pkgTabUang: "الدخل والمصروفات", pkgTabTren: "رسم دعم المؤسسة",
  pkgMasuk: "الدخل", pkgKeluar: "المصروفات", pkgSaldo: "رصيد هذا الشهر", pkgKebutuhan: "احتياج حوافز المعلمين",
  pkgMasukKet: "رسوم {0} طالبًا + دخل آخر", pkgKeluarKet: "التشغيل (وجبات، وجبات خفيفة، ماء، إلخ)", pkgSaldoKet: "الدخل − المصروفات", pkgKebutuhanKet: "{0} مستفيدًا",
  pkgBantuJudul: "دعم المؤسسة", pkgBantuSub: "من احتياج الحوافز إلى تحويل المؤسسة",
  pkgLKebutuhan: "احتياج حوافز المعلمين", pkgLSaldo: "رصيد الباقة أ هذا الشهر", pkgLKombel: "باقي ميزانية Kombel (الوجبات)", pkgLBosp: "أجور المعلمين من BOSP", pkgLLain: "مدفوع من مصادر أخرى / الصندوق النقدي",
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
      <input type="month" id="pka-bulan" class="input" aria-label="${t("pkgBulan")}" value="${PKA.ym}" onchange="PKA.ym=this.value;pkaGambar(true)"></div>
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
      ${H.honorBosp ? baris(t("pkgLBosp"), tanda(H.honorBosp)) : ""}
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
  const K = H.yayasan + tombok, atas = _pkgBulat(K), bawah = Math.floor(K / 1e6) * 1e6, cara = keu.bulat === "bawah" ? "bawah" : "atas";
  const bawaan = (daftar.find((x) => x.nama === PKA_KAS) || daftar[0] || {}).id;
  const akun = daftar.find((x) => x.id === keu.kasAkun) || daftar.find((x) => x.id === bawaan) || null;
  const km = keu.kasMasuk || null, tf = cara === "atas" ? Number(keu.transfer) || atas : bawah, n = cara === "atas" ? tf - K : K - bawah;
  const tercatat = cara === "atas" ? (km && km.id ? { id: km.id, n: Number(km.n) || 0, akun: km.akun || bawaan, no: km.no } : null)
    : tombokE[0] ? { sid: tombokE[0][0], id: tombokE[0][1].kas, n: Number(tombokE[0][1].n) || 0, akun: tombokE[0][1].akun || bawaan, no: tombokE[0][1].no } : null;
  const sudah = !!(tercatat && tercatat.n === n && akun && tercatat.akun === akun.id);
  // saldo buku terpilih setelah dicatat (catatan lama yang sudah masuk saldo diperhitungkan)
  const lama = tercatat && akun && tercatat.akun === akun.id ? tercatat.n * (cara === "atas" ? 1 : -1) : 0;
  const setelah = akun && akun.saldo != null ? akun.saldo - lama + (cara === "atas" ? n : -n) : null;
  return { K, atas, bawah, cara, akun, tf, n, tercatat, sudah, tombok, tombokE, setelah };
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
    ${_pkgBaris(t("pkgLTransfer"), `${_pkaRp(S.tf)}<small>${_pkgP(pYay)} ${t("pkgDariIns")}</small>`, S.cara === "atas" ? (Number(PKA.keu.transfer) && Number(PKA.keu.transfer) !== S.atas ? t("pkgLTransferIsi") : t("pkgLTransferKet")) : t("pkgLTransferBawah"), "pkg-emas")}
    ${boleh ? `<div class="pkg-tombol">${S.cara === "atas" && Number(PKA.keu.transfer) && Number(PKA.keu.transfer) !== S.atas ? `<button class="btn btn-sm btn-outline" onclick="pkgTransfer(${S.atas})">${brT("pkgBulatkan", _pkaRp(S.atas))}</button>` : ""}
      ${S.cara === "atas" ? `<button class="btn btn-sm btn-ghost" onclick="pkgUbahTransfer(${S.tf})">${t("pkgUbahTf")}</button>` : ""}
      ${S.akun && S.akun.saldo > 0 ? `<button class="btn btn-sm btn-ghost" onclick="pkgPakaiKas()">${brT("pkgPakaiDari", nm)}</button>` : ""}</div>` : ""}`;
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
  @media (max-width:860px){#pka-gab .pkg-papan{padding:14px 14px 12px}#pka-gab .pkg-atas small{display:none}#pka-gab .pkg-atas input[type=month]{width:100%}.pkg .bd-an .pkg-rp{font-size:18px}.pkg-tombol .btn{min-height:44px}}`;
  document.head.appendChild(s);
})();
