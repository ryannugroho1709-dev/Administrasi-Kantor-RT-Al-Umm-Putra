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
  pkgLKurang: "Kekurangan = dibantu yayasan", pkgLTransfer: "Transfer yayasan (dibulatkan)", pkgLTransferKet: "Dibulatkan ke atas per Rp 1 juta", pkgLTransferIsi: "Sesuai nominal yang diisi",
  pkgLSisa: "Sisa pembulatan → disimpan di Uang Kas", pkgLKurangTf: "Transfer kurang dari kekurangan", pkgLKas: "Saldo Uang Kas Paket A", pkgKasBelum: "Akun \"Uang Kas Paket A\" belum dibuat di Kas Bendahara",
  pkgTercatat: "Sudah tercatat", pkgCatat: "Catat sisa ke Uang Kas", pkgPerbarui: "Perbarui catatan Uang Kas", pkgUbahTf: "Ubah nominal transfer", pkgBulatkan: "Bulatkan ke {0}", pkgPakaiKas: "Pakai Uang Kas untuk insentif",
  pkgTfLabel: "Nominal transfer yayasan", pkgTfJudul: "Transfer Yayasan",
  pkgPersenJudul: "Persen Dibantu Yayasan", pkgPersenSub: "Target: tiap bulan dan tiap tahun makin kecil",
  pkgBulanIni: "Bulan ini", pkgDariIns: "dari kebutuhan insentif", pkgTahun: "Tahun {0}", pkgTurun: "turun {0} dari bulan lalu", pkgNaik: "naik {0} dari bulan lalu", pkgSama: "sama dengan bulan lalu",
  pkgTargetOk: "Bagus, bantuan yayasan turun.", pkgTargetNaik: "Bantuan yayasan naik; cek SPP yang belum dibayar dan pengeluaran.",
  pkgKosong: "Belum ada data insentif bulan ini.", pkgKosongLangkah: "Isi tabel di menu Insentif Guru dulu.", pkgKeInsentif: "Buka Insentif Guru",
  pkgUbahUang: "Ubah uang masuk & keluar", pkgGagal: "Gagal memuat:", pkgGagalSimpan: "Gagal menyimpan:", pkgTersimpan: "Tersimpan",
  pkgKolBulan: "Bulan", pkgKolPersen: "Persen dibantu yayasan",
});
Object.assign(I18N.en, {
  pkgMenu: "Incentives & Foundation", pkgSub: "Income and spending, incentive needs, and foundation support for Paket A", pkgBulan: "Choose month",
  pkgAkses: "Only for Admins, the Treasurer, the Organizer, and the PKBM Head in the Paket A space",
  pkgTabRingkas: "Summary", pkgTabUang: "Income & Spending", pkgTabTren: "Foundation Chart",
  pkgMasuk: "Income", pkgKeluar: "Spending", pkgSaldo: "This month's balance", pkgKebutuhan: "Teacher incentives needed",
  pkgMasukKet: "Fees from {0} students + other income", pkgKeluarKet: "Operations (meals, snacks, water, etc.)", pkgSaldoKet: "Income − spending", pkgKebutuhanKet: "{0} recipients",
  pkgBantuJudul: "Foundation Support", pkgBantuSub: "From incentive needs to the foundation transfer",
  pkgLKebutuhan: "Teacher incentives needed", pkgLSaldo: "Paket A balance this month", pkgLKombel: "Remaining Kombel budget (meals & snacks)", pkgLBosp: "Tutor pay from BOSP", pkgLLain: "Paid from other sources / Cash Fund",
  pkgLKurang: "Shortfall = foundation support", pkgLTransfer: "Foundation transfer (rounded)", pkgLTransferKet: "Rounded up to the next Rp 1 million", pkgLTransferIsi: "As entered",
  pkgLSisa: "Rounding surplus → kept in the Cash Fund", pkgLKurangTf: "Transfer is below the shortfall", pkgLKas: "Paket A Cash Fund balance", pkgKasBelum: "The \"Uang Kas Paket A\" account is not yet in the Treasurer's Cash Book",
  pkgTercatat: "Recorded", pkgCatat: "Record surplus in Cash Fund", pkgPerbarui: "Update Cash Fund record", pkgUbahTf: "Change transfer amount", pkgBulatkan: "Round to {0}", pkgPakaiKas: "Use Cash Fund for incentives",
  pkgTfLabel: "Foundation transfer amount", pkgTfJudul: "Foundation Transfer",
  pkgPersenJudul: "Share Supported by the Foundation", pkgPersenSub: "Goal: smaller every month and every year",
  pkgBulanIni: "This month", pkgDariIns: "of incentives needed", pkgTahun: "Year {0}", pkgTurun: "down {0} from last month", pkgNaik: "up {0} from last month", pkgSama: "same as last month",
  pkgTargetOk: "Good, foundation support went down.", pkgTargetNaik: "Foundation support went up; check unpaid fees and spending.",
  pkgKosong: "No incentive data for this month yet.", pkgKosongLangkah: "Fill in the table in Teacher Incentives first.", pkgKeInsentif: "Open Teacher Incentives",
  pkgUbahUang: "Edit income & spending", pkgGagal: "Failed to load:", pkgGagalSimpan: "Failed to save:", pkgTersimpan: "Saved",
  pkgKolBulan: "Month", pkgKolPersen: "Foundation share",
});
Object.assign(I18N.ar, {
  pkgMenu: "الحوافز ودعم المؤسسة", pkgSub: "الدخل والمصروفات واحتياج الحوافز ودعم المؤسسة لبرنامج الباقة أ", pkgBulan: "اختر الشهر",
  pkgAkses: "خاص بالمشرفين وأمين الصندوق والمنظِّم ورئيس المركز في قسم الباقة أ",
  pkgTabRingkas: "الملخص", pkgTabUang: "الدخل والمصروفات", pkgTabTren: "رسم دعم المؤسسة",
  pkgMasuk: "الدخل", pkgKeluar: "المصروفات", pkgSaldo: "رصيد هذا الشهر", pkgKebutuhan: "احتياج حوافز المعلمين",
  pkgMasukKet: "رسوم {0} طالبًا + دخل آخر", pkgKeluarKet: "التشغيل (وجبات، وجبات خفيفة، ماء، إلخ)", pkgSaldoKet: "الدخل − المصروفات", pkgKebutuhanKet: "{0} مستفيدًا",
  pkgBantuJudul: "دعم المؤسسة", pkgBantuSub: "من احتياج الحوافز إلى تحويل المؤسسة",
  pkgLKebutuhan: "احتياج حوافز المعلمين", pkgLSaldo: "رصيد الباقة أ هذا الشهر", pkgLKombel: "باقي ميزانية Kombel (الوجبات)", pkgLBosp: "أجور المعلمين من BOSP", pkgLLain: "مدفوع من مصادر أخرى / الصندوق النقدي",
  pkgLKurang: "العجز = دعم المؤسسة", pkgLTransfer: "تحويل المؤسسة (مقرَّب)", pkgLTransferKet: "مقرَّب إلى أعلى لكل مليون روبية", pkgLTransferIsi: "حسب المبلغ المُدخل",
  pkgLSisa: "فائض التقريب ← يُحفظ في الصندوق النقدي", pkgLKurangTf: "التحويل أقل من العجز", pkgLKas: "رصيد الصندوق النقدي للباقة أ", pkgKasBelum: "حساب \"Uang Kas Paket A\" غير موجود بعد في دفتر الصندوق",
  pkgTercatat: "مسجَّل", pkgCatat: "سجِّل الفائض في الصندوق", pkgPerbarui: "حدِّث سجل الصندوق", pkgUbahTf: "غيِّر مبلغ التحويل", pkgBulatkan: "قرِّب إلى {0}", pkgPakaiKas: "استخدم الصندوق للحوافز",
  pkgTfLabel: "مبلغ تحويل المؤسسة", pkgTfJudul: "تحويل المؤسسة",
  pkgPersenJudul: "نسبة دعم المؤسسة", pkgPersenSub: "الهدف: تقلّ كل شهر وكل سنة",
  pkgBulanIni: "هذا الشهر", pkgDariIns: "من احتياج الحوافز", pkgTahun: "سنة {0}", pkgTurun: "انخفض {0} عن الشهر الماضي", pkgNaik: "ارتفع {0} عن الشهر الماضي", pkgSama: "مثل الشهر الماضي",
  pkgTargetOk: "أحسنتم، انخفض دعم المؤسسة.", pkgTargetNaik: "ارتفع دعم المؤسسة؛ راجعوا الرسوم غير المدفوعة والمصروفات.",
  pkgKosong: "لا توجد بيانات حوافز لهذا الشهر بعد.", pkgKosongLangkah: "املأ الجدول في قائمة حوافز المعلمين أولًا.", pkgKeInsentif: "افتح حوافز المعلمين",
  pkgUbahUang: "عدِّل الدخل والمصروفات", pkgGagal: "فشل التحميل:", pkgGagalSimpan: "فشل الحفظ:", pkgTersimpan: "تم الحفظ",
  pkgKolBulan: "الشهر", pkgKolPersen: "نسبة دعم المؤسسة",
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
  const tf = Number(PKA.keu.transfer) || 0, bulat = _pkgBulat(H.yayasan), kirim = tf || bulat, sisa = kirim - H.yayasan, km = PKA.keu.kasMasuk || null, boleh = pkaBoleh();
  const sudah = km && km.id && Number(km.n) === sisa;
  let akun = null, kas = null; try { akun = await _pkaKasAkun(); if (akun) kas = await _pkaKasSaldo(akun); } catch (e) {}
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
      ${H.sumberLain ? baris(t("pkgLLain"), tanda(H.sumberLain)) : ""}
      ${baris(t("pkgLKurang"), `${_pkaRp(H.yayasan)}<small>${_pkgP(H.persen)} ${t("pkgDariIns")}</small>`, "", "pkg-kurang")}
      ${H.yayasan ? `${baris(t("pkgLTransfer"), _pkaRp(kirim), tf ? t("pkgLTransferIsi") : t("pkgLTransferKet"), "pkg-emas")}
        ${baris(sisa >= 0 ? t("pkgLSisa") : t("pkgLKurangTf"), `${_pkaRp(Math.abs(sisa))}${sudah ? `<small class="pkg-ok">✓ ${t("pkgTercatat")} · ${escapeHtml(km.no || "")}</small>` : ""}`, "", sisa < 0 ? "pkg-merah" : "")}
        ${boleh ? `<div class="pkg-tombol">${sisa > 0 && !sudah && akun ? `<button class="btn btn-sm btn-accent" onclick="pkgCatat(this)">${km && km.id ? t("pkgPerbarui") : t("pkgCatat")}</button>` : ""}
          ${tf && tf !== bulat ? `<button class="btn btn-sm btn-outline" onclick="pkgTransfer(${bulat})">${brT("pkgBulatkan", _pkaRp(bulat))}</button>` : ""}
          <button class="btn btn-sm btn-ghost" onclick="pkgUbahTransfer(${kirim})">${t("pkgUbahTf")}</button></div>` : ""}` : ""}
      ${baris(t("pkgLKas"), kas == null ? "–" : (kas < 0 ? "−" : "") + "Rp " + Math.round(Math.abs(kas)).toLocaleString("id-ID"), akun ? "" : t("pkgKasBelum"), "pkg-kas")}
      ${boleh && akun && kas > 0 ? `<div class="pkg-tombol"><button class="btn btn-sm btn-outline" onclick="pkgPakaiKas(${kas})">${t("pkgPakaiKas")}</button></div>` : ""}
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
async function pkgCatat(btn) {
  if (!Number(PKA.keu.transfer)) { const H = await pkaHitungBulan(PKA.ym); try { await pkaSimpanKeu({ transfer: _pkgBulat(H.yayasan) }); } catch (e) { toast(t("pkgGagalSimpan") + " " + (e.message || e), "err"); return; } }
  await pkaCatatLebih(btn);
}
async function pkgPakaiKas(saldo) { await pkaAmbilKas(saldo); }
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
