// ============================================================
//  RAPOR PKBM PAKET A (ruang A). Alat bersama: src/ujian-tahfizh.js (UT.alat). Tampilan: rapor-paket-a.css, nh- (nilai-baru), nj- (nilai-jendela). Kamus: rka…. Uji: .claude/bahan-rapor/uji-rp.html
//  • Tidak menyimpan data sendiri: nilai dari Input Nilai (TP + SUM), Mulok/Pemberdayaan/Keterampilan dari Nilai Tambahan,
//    ekskul & catatan dari Rapor Wali Kelas, absen dari rekap kehadiran. Isi baris = _rcDataPkbm (sama dengan versi Word).
//  • Cetakan mengikuti berkas "FORMAT RAPOR Terbaru": F4, hitam, abu-abu hanya di kepala tabel, logo latar tipis (hemat tinta).
//  • Peringkat memakai nilai murni (sebelum Penyesuaian Nilai), seperti lembar "NILAI MURNI" di berkas; tidak tercetak di rapor.
// ============================================================
[
  ["rkaTSiap", "Kelengkapan", "Completeness", "الاكتمال"], ["rkaTLeger", "Leger", "Grade Ledger", "كشف الدرجات"], ["rkaTRapor", "Rapor", "Report", "التقرير"], ["rkaSiapC", "siap cetak", "ready", "جاهز"], ["rkaNilai", "Nilai", "Grades", "الدرجات"], ["rkaCp", "Capaian", "Outcomes", "الكفايات"], ["rkaCat", "Catatan wali kelas", "Homeroom note", "ملاحظة مربي الصف"], ["rkaCatS", "Catatan", "Notes", "الملاحظات"], ["rkaEks", "Ekskul", "Clubs", "الأنشطة"], ["rkaNisn", "NISN", "NISN", "NISN"],
  ["rkaDari", "{0} dari {1}", "{0} of {1}", "{0} من {1}"], ["rkaRg", "Isi rapor semua kelas", "Report content, all classes", "محتوى تقارير كل الصفوف"], ["rkaRgK", "Isian dari Input Nilai, nilai tambahan, dan wali kelas masuk ke rapor dengan sendirinya.", "Entries from Grade Entry, additional grades, and homeroom teachers flow into the report automatically.", "تنتقل المدخلات من إدخال الدرجات والدرجات الإضافية ومربي الصف إلى التقرير تلقائيًا."],
  ["rkaWali0", "Wali kelas belum diatur", "No homeroom teacher set", "لم يُعيَّن مربي الصف"], ["rkaNSiap", "{0} siap", "{0} ready", "الجاهز: {0}"], ["rkaSiap", "Siap cetak", "Ready to print", "جاهز للطباعة"], ["rkaBelum", "Belum lengkap", "Incomplete", "غير مكتمل"], ["rkaKur", "Nilai yang belum ada ({0} mapel)", "Missing grades ({0} subjects)", "درجات ناقصة ({0} من المواد)"], ["rkaSmS", "semua siswa", "all students", "كل الطلاب"], ["rkaNS", "{0} siswa", "{0} students", "عدد الطلاب: {0}"], ["rkaMul", "Mulok dan keterampilan", "Local content and skills", "المحتوى المحلي والمهارات"], ["rkaLihat", "Lihat rapor", "View report", "عرض التقرير"],
  ["rkaLgK", "Merah: di bawah KKM. Hijau: 90 ke atas. Peringkat memakai nilai murni dan tidak tercetak di rapor.", "Red: below the passing grade (KKM). Green: 90 and above. Ranking uses raw grades and is not printed on the report.", "الأحمر: أقل من الحد الأدنى للنجاح (KKM). الأخضر: 90 فأكثر. الترتيب حسب الدرجات الأصلية ولا يُطبع في التقرير."], ["rkaRt", "Rata-rata", "Average", "المتوسط"], ["rkaPr", "Peringkat", "Rank", "الترتيب"], ["rkaSis", "Siswa", "Student", "الطالب"], ["rkaRtK", "Rata-rata mapel", "Subject average", "متوسط المادة"],
  ["rkaS0", "Belum ada siswa", "No students yet", "لا يوجد طلاب بعد"], ["rkaS0K", "Pilih kelas lain di bagian atas.", "Choose another class above.", "اختر صفًا آخر في الأعلى."], ["rkaG", "Kelas ini belum bisa dimuat", "This class couldn't be loaded", "تعذّر تحميل هذا الصف"], ["rkaK0", "Belum ada kelas untuk Anda", "No class for you yet", "لا يوجد صف لك بعد"], ["rkaK0K", "Halaman ini untuk wali kelas, kepala PKBM, dan admin.", "This page is for homeroom teachers, the principal, and admins.", "هذه الصفحة لمربي الصفوف والمدير والإدارة."], ["rkaUlang", "Coba lagi", "Try again", "إعادة المحاولة"],
  ["rkaBlm", "{0} belum ada", "{0} missing", "{0} غير موجود"], ["rkaBlmN", "{0}: kurang {1} mapel", "{0}: {1} subjects missing", "{0}: ينقص {1} من المواد"], ["rkaKsg", "Masih kosong: {0}. Rapor tetap bisa dicetak.", "Still empty: {0}. The report can still be printed.", "ما زال فارغًا: {0}. يمكن طباعة التقرير مع ذلك."], ["rkaKur1", "{0} belum ada: {1}.", "{0} missing: {1}.", "{0} غير موجود: {1}."],
  ["rkaKlK", "Isi rapor", "Report content", "محتوى التقرير"], ["rkaKlA", "Aturan dan hasil", "Rules and results", "القواعد والنتائج"], ["rkaIn", "Input nilai", "Grade entry", "إدخال الدرجات"], ["rkaInK", "TP dan SUM tiap mapel", "TP and SUM per subject", "درجات TP وSUM لكل مادة"], ["rkaWk", "Ekskul dan catatan", "Clubs and notes", "الأنشطة والملاحظات"], ["rkaWkK", "Diisi wali kelas", "Filled by the homeroom teacher", "يملؤها مربي الصف"], ["rkaMulK", "Nilai yang diisi wali kelas {0}", "Grades filled by the homeroom teacher, {0}", "درجات يملؤها مربي الصف، {0}"], ["rkaSus", "Susunan mapel", "Subject layout", "ترتيب المواد"], ["rkaSusK", "Urutan dan sumber nilai di rapor", "Order and grade sources", "الترتيب ومصادر الدرجات"], ["rkaCara", "Cara menilai", "Grading method", "طريقة التقييم"], ["rkaCaraK", "Rata-rata, satu nilai, atau ujian", "Average, single grade, or exams", "متوسط أو درجة واحدة أو اختبارات"], ["rkaKat", "Penyesuaian nilai", "Grade adjustment", "تعديل الدرجات"], ["rkaKatK", "Untuk {0}", "For {0}", "لـ {0}"], ["rkaXls", "Unduh leger Excel", "Download Excel ledger", "تنزيل الكشف Excel"], ["rkaXlsK", "Nilai rapor dan nilai murni {0}", "Report and raw grades, {0}", "درجات التقرير والدرجات الأصلية، {0}"], ["rkaUl", "Periksa ulang", "Check again", "إعادة الفحص"], ["rkaUlK", "Ambil isian terbaru", "Get the latest entries", "جلب أحدث المدخلات"], ["rkaXls0", "Pembuat Excel belum termuat. Muat ulang halaman.", "The Excel maker isn't loaded. Reload the page.", "أداة Excel غير محمّلة. أعد تحميل الصفحة."], ["rkaXlsOk", "Berkas Excel dibuat.", "Excel file created.", "أُنشئ ملف Excel."],
  ["rkaCtK", "{0}, {1}. Kertas F4.", "{0}, {1}. F4 paper.", "{0}، {1}. ورق F4."], ["rkaPdf", "Cetak atau PDF", "Print or PDF", "طباعة أو PDF"], ["rkaPdfK", "Langsung ke printer atau simpan PDF", "Send to printer or save as PDF", "إلى الطابعة أو حفظ PDF"], ["rkaWord", "Word", "Word", "Word"], ["rkaWordK", "Berkas yang masih bisa diubah", "A file you can still edit", "ملف قابل للتعديل"], ["rkaPS", "Pilih yang siap", "Select ready ones", "تحديد الجاهز"], ["rkaCtB", "Cetak {0} rapor", "Print {0} reports", "طباعة {0} من التقارير"], ["rkaWdB", "Buat Word {0} rapor", "Create Word for {0} reports", "إنشاء Word لـ {0} من التقارير"], ["rkaCt0", "Pilih siswa dulu", "Choose students first", "اختر الطلاب أولًا"], ["rkaCtW", "{0} rapor yang dipilih belum lengkap. Bagian yang kosong tercetak kosong.", "{0} selected reports are incomplete. Empty parts print blank.", "{0} من التقارير المحددة غير مكتملة، وتُطبع أجزاؤها الناقصة فارغة."], ["rkaPop", "Izinkan pop-up untuk mencetak atau menyimpan PDF.", "Allow pop-ups to print or save as PDF.", "اسمح بالنوافذ المنبثقة للطباعة أو حفظ PDF."], ["rkaPrat", "Pratinjau rapor {0}", "Report preview, {0}", "معاينة تقرير {0}"], ["rkaWdOk", "Berkas Word dibuat.", "Word file created.", "أُنشئ ملف Word."], ["rkaKkm", "KKM {0}", "KKM {0}", "KKM {0}"], ["rkaKrg", "{0} siswa belum diberi peringkat karena nilainya belum lengkap.", "{0} students are not ranked yet because their grades are incomplete.", "لم يُرتَّب {0} من الطلاب بعد لأن درجاتهم غير مكتملة."], ["rkaCek", "Kosong: {0}", "Empty: {0}", "فارغ: {0}"], ["rkaCtE", "Masih kosong: {0}. Periksa dulu sebelum mencetak.", "Still empty: {0}. Check before printing.", "ما زال فارغًا: {0}. راجعه قبل الطباعة."], ["rkaKoreksi", "Lengkapi", "Complete", "إكمال"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });
const RPA = (() => {
  const A = UT.alat, { e, $, f, rt, kls, pendek, tingkat, semKini, semGeser, semNm } = A, HAL = "rapor-paket-a";
  const N = { th: "", sem: "", tab: "siap", kel: "", id: "", K: {}, galat: {}, urut: 0, muat: false, bhs: "", arah: 0, pilih: new Set(), buka: new Set(), jenis: "pdf" };
  const Sem = () => (N.sem === "genap" ? "Genap" : "Ganjil"), boleh = () => !(typeof rgKhususPengisi === "function" && rgKhususPengisi(HAL));
  const semuaKelas = () => isAdmin() || rgPendamping() || isKepsek(); // selain itu: wali kelas, hanya kelasnya sendiri
  const kelas = () => (LOOKUP.kelas || []).filter((k) => semuaKelas() || (guruWaliKelasDari(k.id) || {}).id === STATE.guruId).sort((a, b) => tingkat(a.nama_kelas) - tingkat(b.nama_kelas) || a.nama_kelas.localeCompare(b.nama_kelas));

  // ── data ──
  async function muatKelas(id) {
    const k = await _rcKonteks(id, Sem(), N.th); k.arsip = prkArsip(Sem(), N.th); k.S = k.siswa.map((s) => olah(k, s)); // semester arsip: peringkat memakai aturan lama
    const pk = ((k.S[0] || {}).murni || []).map((_, i) => k.S.some((x) => x.murni[i] != null)), B = k.susunan.baris, idM = (b) => String((b.src || []).find((q) => q !== "manual") || "").split("::")[0]; k.kkm = [...B.filter((b) => b.g !== "p"), ...B.filter((b) => b.g === "p")].map((b) => kkmMapel(idM(b), k.kelas.id)); k.S.forEach((x) => (x.krg = !k.arsip && x.jm > 0 && x.murni.some((v, i) => pk[i] && v == null)));
    const u = k.S.filter((x) => x.jm > 0 && !x.krg).sort((a, b) => b.jm - a.jm); u.forEach((x, i) => (x.rank = i && u[i - 1].jm === x.jm ? u[i - 1].rank : i + 1)); return k;
  }
  function olah(k, s) {
    const d = _rcDataPkbm(k, s), L = [...d.u, ...d.p], nl = k.nilai.filter((n) => n.siswa_id === s.id), ada = L.filter((x) => typeof x.nilai === "number");
    const m = rsBaris(k.susunan, nl.map((n) => ({ ...n, _asli: true, _lama: k.arsip })), s.id), murni = [...m.u, ...m.p].map((x) => (x.na > 0 ? x.na : null)), kur = [];
    const tN = L.filter((x) => typeof x.nilai !== "number").map((x) => x.mapel), tC = L.filter((x) => typeof x.nilai === "number" && x.cp === "-").map((x) => x.mapel);
    if (tN.length) kur.push(["rkaNilai", tN]); if (tC.length) kur.push(["rkaCp", tC]); if (!d.peta.catatan.trim()) kur.push(["rkaCat", []]);
    const ket = []; if (!d.e.length) ket.push("rkaEks"); if (!String(s.nisn || "").trim()) ket.push("rkaNisn");
    return { s, d, L, murni, jm: murni.reduce((a, v) => a + (v || 0), 0), rata: rt(ada.map((x) => x.nilai)), nN: ada.length, nC: ada.length - tC.length, kur, ket, siap: !kur.length && !ket.length, cek: !kur.length && !!ket.length };
  }
  // Isi lama tetap tampil sampai data baru siap, lalu bergeser (tanpa kedip)
  async function muat(segar) {
    const ini = ++N.urut; if (!N.th) [N.th, N.sem] = semKini(); if (segar && typeof hematBacaBersihkan === "function") hematBacaBersihkan();
    const K = {}, G = {}, w = $("rka-isi"); N.muat = true; if (w && w.querySelector(".bd")) { w.setAttribute("aria-busy", "true"); w.inert = true; } else gambar();
    try { await ensureLookups(); await Promise.all([_rsMuat(true), typeof ktrMuat === "function" ? ktrMuat() : null]); } catch (x) { console.warn(x); }
    if (!kelas().some((k) => k.id === N.kel)) N.kel = (kelas().find((k) => (guruWaliKelasDari(k.id) || {}).id === STATE.guruId) || kelas()[0] || {}).id || "";
    await Promise.all(kelas().map((k) => muatKelas(k.id).then((v) => { K[k.id] = v; }, (x) => { console.error(x); G[k.id] = x.message || String(x); })));
    if (ini !== N.urut) return; N.K = K; N.galat = G; N.muat = false; const v = $("rka-isi"); if (v) { v.removeAttribute("aria-busy"); v.inert = false; }
    v && v.querySelector(".bd") ? gkGeser(() => [$("rka-isi")], gambar, N.arah) : gambar(); N.arah = 0;
  }

  // ── layar ──
  const nk = (k) => e(brKelasNama((k || {}).nama_kelas)), kelNama = () => nk((LOOKUP.kelas || []).find((k) => k.id === N.kel)), prd = () => _nhPrd(Sem(), N.th), nil = (v) => typeof v.nilai === "number", ps = (a, b) => (b ? Math.floor((a / b) * 100) : 0);
  function buka() {
    if (!boleh()) return toast(rgPesanPengisi(HAL), "warn");
    if (typeof _jurnalTertundaMengunci === "function" && _jurnalTertundaMengunci()) { tampilkanJurnalTertunda(); return; }
    _rgBukaHal(HAL, t("smM_" + HAL), `<div class="rka" id="rp-hal"></div>`); muat(true);
  }
  function gambar() {
    const w = $("rp-hal"); if (!w) return; const dk = !w.querySelector(".nh-bar") || N.bhs !== STATE.lang;
    if (dk) { N.bhs = STATE.lang; qs("topbar-title").textContent = t("smM_" + HAL);
      w.innerHTML = `<div class="bd nh-atas"><div class="nh-bar nh-papan"><label class="nh-f nh-f-kelas" id="rka-fk"><span>${t("nhKelas")}</span><select class="input" id="rka-kel" aria-label="${t("nhKelas")}" onchange="RPA.kel(this.value)"></select></label><div class="jp-tab rka-tab" data-gk-isi="#rka-isi">${["siap", "leger", "rapor"].map((k) => `<button type="button" data-k="${k}" onclick="RPA.tab('${k}')">${t({ siap: "rkaTSiap", leger: "rkaTLeger", rapor: "rkaTRapor" }[k])}</button>`).join("")}</div>
        <div class="nh-aksi"><button type="button" class="nh-kaca nh-prd" onclick="RPA.periode()"><small>${t("nhPeriode")}</small><b id="rka-prd"></b></button><button type="button" class="nh-kaca" onclick="RPA.kelola()">${t("nhKelola")}</button><button type="button" class="bd-t3 em" onclick="RPA.cetakBuka()">${t("nhCetak")}</button></div></div></div><div id="rka-isi" class="nh-isi"></div>`; }
    w.querySelectorAll(".rka-tab button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === N.tab))); $("rka-fk").classList.toggle("sembunyi", N.tab === "siap"); $("rka-prd").textContent = prd();
    const s = $("rka-kel"), o = kelas().map((k) => `<option value="${e(k.id)}">${nk(k)}</option>`).join(""); if (s.dataset.o !== o) { s.innerHTML = o; s.dataset.o = o; } s.value = N.kel;
    const v = $("rka-isi"); if (N.muat && !Object.keys(N.K).length) return void (v.innerHTML = loadingHTML());
    v.innerHTML = `<div class="bd">${kelas().length ? { siap: gSiap, leger: gLeger, rapor: gRapor }[N.tab]() : `<section class="bd-kt3 bd-k12">${_abKosong("topi", t("rkaK0"), t("rkaK0K"))}</section>`}</div>`; if (N.tab === "rapor") pasang();
  }
  const isiKartu = (img, a, b, tb = "") => `<section class="bd-kt3 bd-k12">${_abKosong(img, a, b, tb)}</section>`;
  const gagal = () => (!N.K[N.kel] ? isiKartu("lonceng", t("rkaG"), e(N.galat[N.kel] || ""), `<button type="button" class="btn btn-accent" onclick="RPA.muat(1)">${t("rkaUlang")}</button>`) : N.K[N.kel].S.length ? "" : isiKartu("topi", t("rkaS0"), t("rkaS0K")));

  function gSiap() {
    const Z = kelas().map((k) => [k, N.K[k.id]]), S = Z.flatMap(([, k]) => (k ? k.S : [])), jl = S.reduce((a, x) => a + x.L.length, 0), jn = S.reduce((a, x) => a + x.nN, 0), jc = S.reduce((a, x) => a + x.nC, 0), ct = S.filter((x) => x.d.peta.catatan.trim()).length, sp = S.filter((x) => x.siap).length;
    const ak = (k, a, b) => `<div><dt>${t(k)}</dt><dd class="bd-a"><b>${ps(a, b)}</b><small>%</small></dd><span class="bd-tr"><i style="width:${ps(a, b)}%"></i></span><small>${brT("rkaDari", a, b)}</small></div>`;
    const br = (k, a, b) => `<li class="${a >= b && b ? "ok" : ""}"><span>${t(k)}</span><span class="bd-tr"><i style="width:${ps(a, b)}%"></i></span><b>${a}<small>/${b}</small></b></li>`;
    return `<section class="bd-kt3 bd-k12 rka-rk"><div class="nh-ring" style="--nhp:${ps(sp, S.length)}%"><span><b class="bd-a"><b>${sp}</b><small>/${S.length}</small></b><small>${t("rkaSiapC")}</small></span></div><div class="rka-rt"><h2>${t(Z.length > 1 ? "rkaRg" : "rkaKlK")}</h2><p class="hr-ket">${t("rkaRgK")}</p></div><dl>${ak("rkaNilai", jn, jl)}${ak("rkaCp", jc, jl)}${ak("rkaCatS", ct, S.length)}</dl></section>
      <div class="bd-k12 rka-rak">${Z.map(([k, z]) => {
        if (!z) return `<article class="rka-bk gagal"><div class="rka-pg" aria-hidden="true"><span>${tingkat(k.nama_kelas)}</span></div><div class="rka-is"><h3>${nk(k)}</h3><p class="hr-ket">${t("rkaG")}: ${e(N.galat[k.id])}</p><button type="button" class="btn btn-outline" onclick="RPA.muat(1)">${t("rkaUlang")}</button></div></article>`;
        const n = z.S.length, jm = (f0) => z.S.reduce((q, x) => q + f0(x), 0), w = guruWaliKelasDari(k.id), s = z.S.filter((x) => x.siap).length, penuh = n && s === n, tN = {}; z.S.forEach((x) => (x.kur.find((q) => q[0] === "rkaNilai") || [0, []])[1].forEach((m) => (tN[m] = (tN[m] || 0) + 1))); const kN = Object.entries(tN);
        return `<article class="rka-bk ${penuh ? "ok" : ""}"><div class="rka-pg" aria-hidden="true"><span>${tingkat(k.nama_kelas)}</span></div><div class="rka-is"><header><div><h3>${nk(k)}</h3><small>${w ? `<bdi>${e(pendek(w.nama))}</bdi>` : t("rkaWali0")} · ${brT("rkaNS", n)}</small></div>${penuh ? NH_CAP : `<span class="bd-cp ${s ? "bd-jr" : "bd-no"}">${brT("rkaNSiap", s)}</span>`}</header>
          <ul>${br("rkaNilai", jm((x) => x.nN), jm((x) => x.L.length))}${br("rkaCp", jm((x) => x.nC), jm((x) => x.L.length))}${br("rkaCatS", z.S.filter((x) => x.d.peta.catatan.trim()).length, n)}${br("rkaEks", z.S.filter((x) => x.d.e.length).length, n)}${br("rkaNisn", z.S.filter((x) => !x.ket.includes("rkaNisn")).length, n)}</ul>
          ${kN.length ? `<details><summary>${brT("rkaKur", kN.length)}</summary><p>${kN.map(([m, j]) => `<span class="rka-m"><bdi>${e(m)}</bdi> <small>${j === n ? t("rkaSmS") : brT("rkaNS", j)}</small></span>`).join("")}</p></details>` : ""}
          <footer><button type="button" class="btn btn-outline" onclick="RPA.wali('${e(k.id)}')">${t("rkaMul")}</button><button type="button" class="btn btn-accent" onclick="RPA.lihat('${e(k.id)}')">${t("rkaLihat")}</button></footer></div></article>`; }).join("")}</div>`;
  }

  const PD = [[/agama/i, "PAI"], [/pancasila/i, "PPKn"], [/bahasa indonesia/i, "B. Indo"], [/matematika/i, "MTK"], [/pengetahuan alam/i, "IPAS"], [/jasmani/i, "PJOK"], [/seni/i, "SBdP"], [/inggris/i, "B. Ing"], [/lokal/i, "Mulok"], [/pemberdayaan/i, "Daya"], [/keterampilan/i, "Terampil"]], sk = (n) => (PD.find(([r]) => r.test(n)) || [0, n])[1];
  const warna = (v, m) => (v < m ? "kr" : v >= 90 ? "em" : "");
  // HP: ketuk nama membuka nilai per mapel di tempat; komputer: langsung ke rapornya
  function baris(b, id, sid) { if (!matchMedia("(max-width:700px)").matches) return lihat(id, sid); const r = b.closest("tr"), a = r.offsetHeight, bk = r.classList.toggle("bk"); bk ? N.buka.add(sid) : N.buka.delete(sid); b.setAttribute("aria-expanded", bk); if (!gkKurangi()) { r.style.overflow = "hidden"; const g = gkGerak(r, [{ height: a + "px" }, { height: r.offsetHeight + "px" }], bk ? 320 : 200); g ? (g.onfinish = g.oncancel = () => (r.style.overflow = "")) : (r.style.overflow = ""); } }
  function gLeger() {
    const x = gagal(); if (x) return x; const k = N.K[N.kel], M = k.S[0].L, rm = M.map((_, i) => rt(k.S.map((s) => s.L[i]).filter((v) => v && nil(v)).map((v) => v.nilai))), kg = k.S.filter((s) => s.krg).length, kk = k.kkm;
    return `<section class="bd-kt3 bd-k12 nh-kt"><div class="bd-hd"><h2>${t("rkaTLeger")} · ${kelNama()}</h2><span class="bd-cp">${brT("rkaNS", k.S.length)}</span></div><p class="hr-ket">${t("rkaLgK")}${k.arsip ? ` <b>${t("njRkArs")}</b>` : ""}${kg ? ` <b>${brT("rkaKrg", kg)}</b>` : ""}</p>
      <div class="nh-gulir"><table class="nh-tb rka-lg"><thead><tr><th class="nh-nm">${t("rkaSis")}<small>KKM</small></th>${M.map((m, j) => `<th title="${e(m.mapel)}">${e(sk(m.mapel))}<small>${kk[j]}</small></th>`).join("")}<th>${t("rkaRt")}</th><th>${t("rkaPr")}</th></tr></thead>
      <tbody>${k.S.map((s, i) => `<tr class="${N.buka.has(s.s.id) ? "bk" : ""}"><td class="nh-nm"><button type="button" class="rka-nm" aria-expanded="${N.buka.has(s.s.id)}" onclick="RPA.baris(this,'${e(k.kelas.id || N.kel)}','${e(s.s.id)}')"><span class="nh-av" data-w="${i % 5}" aria-hidden="true">${_nhInisial(s.s.nama)}</span><b><bdi>${e(s.s.nama)}</bdi></b><i class="rka-pn" aria-hidden="true">${_abSvg("kanan")}</i></button></td>${s.L.map((v, j) => `<td data-label="${e(sk(v.mapel))}${nil(v) && v.nilai < kk[j] ? "\n" + brT("rkaKkm", kk[j]) : ""}" class="rka-n ${nil(v) ? warna(v.nilai, kk[j]) : "ks"}"><span>${nil(v) ? v.nilai : "–"}</span></td>`).join("")}<td class="rka-h" data-label="${t("rkaRt")}"><b class="rka-ra">${f(s.rata)}</b></td><td class="rka-h" data-label="${t("rkaPr")}">${s.rank ? `<span class="rka-md ${s.rank < 4 ? "j" + s.rank : ""}">${s.rank}</span>` : s.krg ? `<em class="bd-cp bd-jr rka-bl">${t("rkaBelum")}</em>` : "–"}</td><td class="rka-br"><button type="button" class="btn btn-outline" onclick="RPA.lihat('${e(k.kelas.id || N.kel)}','${e(s.s.id)}')">${t("rkaLihat")}</button></td></tr>`).join("")}</tbody>
      <tfoot><tr><td class="nh-nm"><b>${t("rkaRtK")}</b></td>${rm.map((v, i) => `<td data-label="${e(sk(M[i].mapel))}"><span>${f(v)}</span></td>`).join("")}<td data-label="${t("rkaRt")}"><b class="rka-ra">${f(rt(k.S.map((s) => s.rata).filter((v) => v != null)))}</b></td><td></td></tr></tfoot></table></div></section>`;
  }

  // ── pilihan ──
  const TAB = ["siap", "leger", "rapor"];
  function tab(k) { if (N.tab === k) return; N.tab = k; gambar(); } // gerak tab dari gerak.js (data-gk-isi)
  function kel(v) { const L = kelas().map((k) => k.id), a = L.indexOf(v) > L.indexOf(N.kel) ? 1 : -1; N.kel = v; N.id = ""; gkGeser(() => [$("rka-isi")], gambar, a); }
  function lihat(id, sid) { const a = TAB.indexOf(N.tab) < 2 ? 1 : 0; N.kel = id; N.id = sid || ""; N.tab = "rapor"; gkGeser(() => [$("rka-isi")], gambar, a); window.scrollTo({ top: 0, behavior: gkKurangi() ? "auto" : "smooth" }); }
  function siswa(v) { const S = N.K[N.kel].S, i = S.findIndex((x) => x.s.id === N.id), j = S.findIndex((x) => x.s.id === v); if (i === j || j < 0) return; N.id = v; gkGeser(() => [$("rka-org")], () => { orang(); pasang(); }, j > i ? 1 : -1); tanda(); }
  function geser(d) { const S = N.K[N.kel].S, x = S[S.findIndex((y) => y.s.id === N.id) + d]; if (x) siswa(x.s.id); }
  function gantiSem(v) { const [a, b] = v.split("|"); N.arah = a + b > N.th + N.sem ? 1 : -1; if (a.slice(0, 4) === N.th.slice(0, 4)) N.arah = b === "genap" ? 1 : -1; [N.th, N.sem] = [a, b]; return muat(); }
  function periode() {
    const kn = semKini(), P = [-2, -1, 0, 1].map((n) => (n ? semGeser(kn, n) : kn)); if (!P.some((x) => x[0] === N.th && x[1] === N.sem)) P.push([N.th, N.sem]);
    openModal(`<h3>${t("nhPeriode")}</h3><div class="hr-plh nh-2">${P.map(([th, s]) => `<label class="aw-pil"><input type="radio" name="rka-sem" value="${th}|${s}" ${th === N.th && s === N.sem ? "checked" : ""}>${_abImg(s === "genap" ? "topi" : "kalender")}<span><b>${_nhSem(s === "genap" ? "Genap" : "Ganjil")}</b><small>${th}</small></span></label>`).join("")}</div><button type="button" class="btn btn-accent hr-pbs" onclick="RPA.pakaiPrd()">${t("nhTampil")}</button>`);
  }
  function pakaiPrd() { const v = document.querySelector("[name=rka-sem]:checked").value; closeModal(); if (v !== N.th + "|" + N.sem) gantiSem(v); }
  function kelola() {
    const b = (img, a, k, klik) => `<button type="button" class="hr-pl" onclick="closeModal();${klik}"><span class="bd-ik3">${_abImg(img)}</span><span><b>${t(a)}</b><small>${k}</small></span></button>`, gr = (j, L) => `<h4 class="hr-h4">${t(j)}</h4><div class="hr-plh nh-2">${L.filter(Boolean).join("")}</div>`, ada = !!N.K[N.kel], at = _rwkBolehAtur();
    openModal(`<h3>${t("nhKelola")} · ${t("smM_" + HAL)}</h3>${gr("rkaKlK", [b("nota", "rkaIn", t("rkaInK"), "RPA.ke('input-nilai')"), b("jurnal", "rkaWk", t("rkaWkK"), "RPA.ke('rapor')"), ada && b("kartu", "rkaMul", brT("rkaMulK", kelNama()), `RPA.wali('${e(N.kel)}')`)])}${gr("rkaKlA", [at && b("papan", "rkaSus", t("rkaSusK"), "bukaSusunanRapor('A')"), at && b("tukar", "rkaCara", t("rkaCaraK"), "bukaPengaturanPenilaian('pola')"), ada && _knlBoleh(N.kel) && b("medali", "rkaKat", brT("rkaKatK", kelNama()), "RPA.katrol()"), ada && b("data", "rkaXls", brT("rkaXlsK", kelNama()), "RPA.excel()"), b("jam", "rkaUl", t("rkaUlK"), "RPA.muat(1)")])}`, { lebar: true });
  }
  async function excel(kembalikan) {
    const k = N.K[N.kel]; if (!k) return; if (typeof ExcelJS === "undefined") return toast(t("rkaXls0"), "err");
    try {
      const wb = new ExcelJS.Workbook(), M = (k.S[0] || { L: [] }).L;
      [["Nilai rapor", (s) => s.L.map((v) => (typeof v.nilai === "number" ? v.nilai : ""))], ["Nilai murni", (s) => s.murni.map((v) => v ?? "")]].forEach(([nm, isi], i) => {
        const ws = wb.addWorksheet(nm, { views: [{ state: "frozen", ySplit: 3, xSplit: 2 }], pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } }), n = M.length + 6;
        ws.columns = [5, 32, 11, 14, ...M.map(() => 11), 11, 11].map((width) => ({ width })); [`${nm} ${kls(k.kelas.nama_kelas)}`, semNm(N.th, N.sem)].forEach((t, r) => { ws.mergeCells(r + 1, 1, r + 1, n); Object.assign(ws.getCell(r + 1, 1), { value: t, font: { bold: !r, size: r ? 11 : 14 } }); });
        ws.addRow(["No", "Nama siswa", "NIS", "NISN", ...M.map((m) => sk(m.mapel)), "Rata-rata", "Peringkat"]).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F6B55" } }; c.alignment = { wrapText: true, vertical: "middle" }; });
        k.S.forEach((s, j) => { const v = isi(s), r = rt(v.filter((q) => q !== "")); ws.addRow([j + 1, s.s.nama, s.s.nis || "", s.s.nisn || "", ...v, r == null ? "" : Math.round(r * 10) / 10, s.rank || (s.krg ? "Belum lengkap" : "")]).eachCell((c) => (c.border = { bottom: { style: "thin", color: { argb: "FFCFE0D8" } } })); });
      });
      const b = await wb.xlsx.writeBuffer(); if (kembalikan === true) return b; _rcUnduh(new Blob([b], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Leger_${kls(k.kelas.nama_kelas).replace(/\s+/g, "_")}_${Sem()}_${N.th.replace("/", "-")}.xlsx`); toast(t("rkaXlsOk"), "ok");
    } catch (x) { console.error(x); toast(brT("njGagal", x.message), "err"); }
  }

  // ── cetakan ──
  const CSS = `@page{size:210mm 330mm;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff;color:#000;font:12pt/1.2 "Times New Roman",Times,serif}.hl{width:210mm;height:329.5mm;padding:20mm 19mm 0;position:relative;break-after:page;overflow:hidden}.hl:last-child{break-after:auto}.is{height:290mm;position:relative}.wm{position:absolute;left:50%;top:164mm;width:132mm;transform:translate(-50%,-50%);opacity:.13}.nk{position:absolute;right:21mm;bottom:12mm;font:italic 9pt Calibri,Arial,sans-serif}
    .jd{text-align:center;font-weight:700;line-height:1.4;padding-bottom:6mm}table{border-collapse:collapse;width:100%;table-layout:fixed}.d td{padding:0 1mm;vertical-align:top}.i{margin-bottom:6mm}.i th,.i td{border:.6pt solid #000;padding:1mm 1.6mm;overflow-wrap:break-word}.i th{background:#ececec;text-align:center}.i tr{break-inside:avoid}.c{text-align:center}.gr td{font-weight:700;padding:1.8mm}.cp{font-size:11pt;white-space:pre-line}.kl{padding:0 0 2mm 2mm;font-weight:700}.kt td{height:27mm;vertical-align:top;white-space:pre-line}.hd th{width:50%}.ab{width:87mm}.ab th{text-align:left}.ab td{border:0;padding:1.3mm 1.6mm}.ab tr{border:.6pt solid #000}
    .tt{display:grid;grid-template-columns:1fr 1fr 1.5fr;text-align:center;padding-top:2mm;white-space:nowrap}.tt>div{height:46mm;display:flex;flex-direction:column;justify-content:space-between}`;
  const TT = "................................";
  function bagian(x, k) {

    const { d, s } = x, p = d.peta, eks = [...d.e, ...Array.from({ length: Math.max(0, 2 - d.e.length) }, (_, i) => ({ no: d.e.length + i + 1, nama: "", ket: "" }))];
    const br = (v) => `<tr><td class="c">${v.no}</td><td>${e(v.mapel)}</td><td class="c">${typeof v.nilai === "number" ? v.nilai : ""}</td><td class="cp">${v.cp === "-" ? "" : e(v.cp)}</td></tr>`, ab = (l, v) => `<tr><td>${l}</td><td>:</td><td class="c">${v} Hari</td></tr>`;
    return `<div class="sumber" data-n="${e(s.nama)}"><div class="jd">LAPORAN HASIL BELAJAR<br>(RAPOR)</div>
      <div style="padding-bottom:5mm"><table class="d"><colgroup><col style="width:46mm"><col style="width:4mm"><col><col style="width:27mm"><col style="width:4mm"><col style="width:29mm"></colgroup><tr><td>Nama Peserta Didik</td><td>:</td><td>${e(p.nama)}</td><td>Kelas</td><td>:</td><td>${e(p.kelas)}</td></tr><tr><td>NIS/NISN</td><td>:</td><td>${e(p.nis)}</td><td>Fase</td><td>:</td><td>${p.fase}</td></tr><tr><td>Sekolah</td><td>:</td><td><b>${e(p.sekolah)}</b></td><td>Semester</td><td>:</td><td>${p.semester}</td></tr><tr><td>Alamat</td><td>:</td><td>${e(`${p.alamat1} ${p.alamat2}`.trim())}</td><td>Tahun Ajaran</td><td>:</td><td>${p.tahun}</td></tr></table></div>
      <div class="kl">Lembar Isi Mata Pelajaran</div>
      <table class="i pecah"><colgroup><col style="width:9mm"><col style="width:40mm"><col style="width:15mm"><col></colgroup><thead><tr><th>No</th><th>Mata Pelajaran/ Muatan Pemberdayaan dan Keterampilan</th><th>Nilai Akhir</th><th>Capaian Kompetensi</th></tr></thead><tbody><tr class="gr"><td colspan="4">Kelompok Mata Pelajaran Umum</td></tr>${d.u.map(br).join("")}<tr class="gr"><td colspan="4">Muatan Pemberdayaan dan Keterampilan</td></tr>${d.p.map(br).join("")}</tbody></table>
      <table class="i pecah"><colgroup><col style="width:9mm"><col style="width:55mm"><col></colgroup><thead><tr><th>No</th><th>Ekstrakurikuler</th><th>Keterangan</th></tr></thead><tbody>${eks.map((v) => `<tr><td class="c">${v.no}</td><td>${e(v.nama) || "&nbsp;"}</td><td>${v.ket === "-" ? "" : e(v.ket)}</td></tr>`).join("")}</tbody></table>
      <table class="i ab"><colgroup><col style="width:56mm"><col style="width:5mm"><col></colgroup><tr><th colspan="3">Ketidakhadiran</th></tr>${ab("Sakit", p.sakit)}${ab("Izin", p.izin)}${ab("Tanpa Keterangan", p.alpha)}</table>
      <table class="i kt"><tr><th>Catatan Wali Kelas</th></tr><tr><td>${e(p.catatan)}</td></tr></table><table class="i kt"><tr><th>Tanggapan Orang Tua/Wali Murid</th></tr><tr><td></td></tr></table>
      ${Sem() === "Genap" ? `<table class="i"><tr><th>Keputusan</th></tr><tr><td>Berdasarkan pencapaian seluruh kompetensi, peserta didik dinyatakan: <b>${tingkat(k.kelas.nama_kelas) === 6 ? (d.tinggal ? "Belum lulus" : "Lulus") : d.tinggal ? `Tinggal di kelas ${e(p.kelas)}` : `Naik ke kelas ${e(p.tujuan)}`}</b></td></tr></table>` : ""}
      <div class="tt"><div><p style="margin:0"><br><br>Orang Tua/ Wali</p><span>(&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;)</span></div><div><p style="margin:0"><br>Mengetahui<br>Kepala PKBM</p><span>${e(p.kepala) || TT}</span></div><div><p style="margin:0">${e(p.tempat)}, ${p.tanggal}<br><br>Wali Kelas ${e(p.kelas_romawi)}</p><span>${e(p.wali) || TT}</span></div></div></div>`;
  }
  const judul = (L) => `Rapor_PKBM_${L.length === 1 ? L[0].s.nama : kls(N.K[N.kel].kelas.nama_kelas).replace(/\s+/g, "_")}_${Sem()}_${N.th.replace("/", "-")}`;
  const dok = (L) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${e(judul(L))}</title><style>${CSS}</style></head><body>${L.map((x) => bagian(x, N.K[N.kel])).join("")}</body></html>`;
  // potong isi menjadi halaman F4: baris tabel tidak terbelah, kepala tabel diulang, judul kelompok ikut baris pertamanya
  function halaman(doc) {
    const p = STATE.pengaturan || {}, lg = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), L = lg ? new URL(lg, document.baseURI).href : "";
    [...doc.querySelectorAll(".sumber")].forEach((src) => {
      let no = 0, is; const baru = () => { const h = doc.createElement("section"); h.className = "hl"; h.innerHTML = `${L ? `<img class="wm" src="${e(L)}" alt="">` : ""}<div class="is"></div><div class="nk">${e(src.dataset.n)} ${++no}</div>`; src.before(h); is = h.querySelector(".is"); }, lebih = () => is.scrollHeight > is.clientHeight + 1; baru();
      [...src.children].forEach((el) => {
        is.appendChild(el); if (!lebih()) return;
        if (!el.classList.contains("pecah")) { if (is.children.length > 1) { const kl = el.previousElementSibling; baru(); if (kl && kl.classList.contains("kl")) is.appendChild(kl); is.appendChild(el); } return; }
        const R = [...el.tBodies[0].rows]; R.forEach((r) => r.remove()); let t = el, b = el.tBodies[0];
        const pindah = () => { const n = el.cloneNode(true); n.tBodies[0].textContent = ""; if (!b.rows.length) t.remove(); baru(); is.appendChild(n); t = n; b = n.tBodies[0]; };
        R.forEach((r) => { b.appendChild(r); if (!lebih() || (b.rows.length === 1 && is.children.length === 1)) return; const g = r.previousElementSibling; r.remove(); const bawa = g && g.classList.contains("gr") ? g : null; if (bawa) bawa.remove(); pindah(); if (bawa) b.appendChild(bawa); b.appendChild(r); });
      }); src.remove();
    });
  }
  const kini = () => { const k = N.K[N.kel]; if (!k) return null; return k.S.find((x) => x.s.id === N.id) || k.S[0] || null; };
  function gRapor() {
    const q = gagal(); if (q) return q; const k = N.K[N.kel]; N.id = kini().s.id; setTimeout(tanda, 0);
    return `<section class="bd-kt3 bd-k12 nh-kt rka-kt"><div class="nh-strip" tabindex="-1">${k.S.map((y, i) => `<button type="button" class="nh-sw ${y.siap ? "ok" : ""}" data-id="${e(y.s.id)}" onclick="RPA.siswa('${e(y.s.id)}')" title="${e(y.s.nama)}"><span data-w="${i % 5}" style="--p:${ps(y.nN + y.nC + (y.d.peta.catatan.trim() ? 1 : 0), y.L.length * 2 + 1)}%"><i class="rka-in">${_nhInisial(y.s.nama)}</i></span><small><bdi>${e(String(y.s.nama).split(" ").slice(0, 2).join(" "))}</bdi></small></button>`).join("")}</div><div id="rka-org">${orangIsi()}</div></section>`;
  }
  function tanda() { const w = document.querySelector(".rka .nh-strip"); if (!w) return; w.querySelectorAll(".nh-sw").forEach((b) => { if (b.dataset.id !== N.id) return b.removeAttribute("aria-current"); b.setAttribute("aria-current", "true"); const x = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; if (b.offsetLeft < w.scrollLeft + 8 || b.offsetLeft + b.offsetWidth > w.scrollLeft + w.clientWidth - 8) w.scrollTo({ left: x, behavior: gkKurangi() ? "auto" : "smooth" }); }); }
  function orang() { $("rka-org").innerHTML = orangIsi(); }
  function orangIsi() {
    const k = N.K[N.kel], x = kini(), i = k.S.indexOf(x), ck = (ok, l) => `<span class="bd-cp ${ok ? "bd-ok" : ""}">${ok ? "✓" : "○"} ${t(l)}</span>`, pn = (d, ik, l) => `<button type="button" class="nh-kaca nh-gs" onclick="RPA.geser(${d})" ${k.S[i + d] ? "" : "disabled"} aria-label="${t(l)}">${_abSvg(ik)}</button>`, kr = (n) => !x.kur.some((q) => q[0] === n);
    const wl = (x.kur.find((q) => q[0] === "rkaNilai") || [0, []])[1].some((m) => /lokal|pemberdayaan|keterampilan/i.test(m));
    return `<div class="nh-or nh-papan ${x.siap ? "ok" : ""}">${pn(-1, "kiri", "nhLalu")}<span class="nh-bk" data-w="${i % 5}"><i class="rka-in b">${_nhInisial(x.s.nama)}</i></span><div class="nh-or-t"><small>${brT("nhKe", i + 1, k.S.length)}</small><h2><bdi>${e(x.s.nama)}</bdi></h2><div class="hr-sts">${ck(kr("rkaNilai"), "rkaNilai")}${ck(kr("rkaCp"), "rkaCp")}${ck(kr("rkaCat"), "rkaCatS")}${ck(x.d.e.length, "rkaEks")}${ck(!x.ket.includes("rkaNisn"), "rkaNisn")}</div></div>${NH_CAP}${pn(1, "kanan", "nhLanjut")}</div>
      ${x.kur.length || x.ket.length ? `<div class="nh-pitas rka-pt">${x.kur.length ? _nhPita("warn", x.kur.map(([a, b]) => (b.length ? brT("rkaKur1", t(a), `<bdi>${e(b.join(", "))}</bdi>`) : brT("rkaBlm", t(a)) + ".")).join(" "), `<button type="button" class="btn btn-outline btn-sm" onclick="${wl ? `RPA.wali('${e(N.kel)}')` : `RPA.kelola()`}">${t("rkaKoreksi")}</button>`) : ""}${x.ket.length ? _nhPita("info", brT("rkaKsg", x.ket.map((q) => t(q)).join(", "))) : ""}</div>` : ""}
      <div class="nh-papan nh-meja rka-mj"><div id="rp-kt" dir="ltr"></div></div>`;
  }
  // Lembar F4 yang sama dengan hasil cetak, tiap halaman tampil sebagai kertas di atas meja
  function pasang() {
    const w = $("rp-kt"), x = kini(); if (!w || !x) return; w.style.height = Math.ceil(1245 * Math.min(1, w.clientWidth / 794)) + "px";
    w.innerHTML = `<iframe title="${brT("rkaPrat", e(x.s.nama))}" sandbox="allow-same-origin" tabindex="-1"></iframe>`; const i = w.firstChild;
    i.onload = () => { const d = i.contentDocument; if (!d || !d.querySelector(".sumber")) return; halaman(d); const g = d.createElement("style"); g.textContent = "html{overflow:hidden}body{background:transparent}.hl{background:#fff;margin-bottom:22px;box-shadow:0 10px 26px -8px rgba(0,0,0,.55)}.hl:last-child{margin-bottom:0}"; d.head.append(g); ukur(); }; i.srcdoc = dok([x]);
  }
  function ukur() { const w = $("rp-kt"), i = w && w.querySelector("iframe"); if (!i || !i.contentDocument || !i.contentDocument.body) return; const k = Math.min(1, w.clientWidth / 794), H = [...i.contentDocument.querySelectorAll(".hl")], tg = H.reduce((a, h) => a + h.offsetHeight, 0) + Math.max(0, H.length - 1) * 22 || 1245; i.style.height = tg + "px"; i.style.transform = `scale(${k})`; w.style.height = Math.ceil(tg * k) + "px"; } addEventListener("resize", ukur);

  // ── jendela cetak ──
  function cetakBuka() {
    const k = N.K[N.kel]; if (!k || !k.S.length) return toast(t("rkaS0"), "warn");
    N.pilih = new Set((N.tab === "rapor" ? [kini()] : k.S.filter((x) => x.siap)).map((x) => x.s.id)); lukis();
  }
  function lukis() {
    const k = N.K[N.kel], P = k.S.filter((x) => N.pilih.has(x.s.id)), kr = P.filter((x) => x.kur.length).length, ks = ["rkaEks", "rkaNisn"].map((q) => [q, P.filter((x) => x.ket.includes(q)).length]).filter((q) => q[1]), n = P.length, pil = (j, a, b) => `<button type="button" class="nj-pil" data-f="j${j}" aria-pressed="${N.jenis === j}" onclick="RPA.jenis('${j}')"><span><b>${t(a)}</b><small>${t(b)}</small></span></button>`;
    njLukis("rkacetak", `${njKp("piagam", t("nhCetak"), brT("rkaCtK", kelNama(), e(prd())))}<div class="rj-2">${pil("pdf", "rkaPdf", "rkaPdfK")}${pil("word", "rkaWord", "rkaWordK")}</div>
      <section class="bd-kt3"><h4>${t("nhSiswa")}<span class="bd-cp">${brT("rkaDari", n, k.S.length)}</span></h4><div class="nj-tb rka-tb">${kelas().length > 1 ? `<select class="input" data-f="kel" aria-label="${t("nhKelas")}" onchange="RPA.pilihSemua('kel',this.value)">${kelas().filter((x) => N.K[x.id]).map((x) => `<option value="${e(x.id)}" ${x.id === N.kel ? "selected" : ""}>${nk(x)}</option>`).join("")}</select>` : ""}<button type="button" class="btn btn-outline" data-f="siap" onclick="RPA.pilihSemua('siap')">${t("rkaPS")}</button><button type="button" class="btn btn-outline" data-f="semua" onclick="RPA.pilihSemua('${n === k.S.length ? "" : "semua"}')">${t(n === k.S.length ? "njKosongkan" : "njPilihS")}</button></div>
      <div class="rka-pl" data-gulir="d">${k.S.map((x) => `<label class="rj-ck"><input type="checkbox" data-f="s${e(x.s.id)}" ${N.pilih.has(x.s.id) ? "checked" : ""} onchange="RPA.pilih('${e(x.s.id)}',this.checked)"><bdi>${e(x.s.nama)}</bdi><span class="bd-cp ${x.siap ? "bd-ok" : x.cek ? "bd-jr" : "bd-no"}">${x.cek ? brT("rkaCek", x.ket.map((q) => t(q)).join(", ")) : t(x.siap ? "rkaSiap" : "rkaBelum")}</span></label>`).join("")}</div></section>
      ${kr || ks.length ? `<div class="nh-pitas">${kr ? _nhPita("warn", brT("rkaCtW", kr)) : ""}${ks.length ? _nhPita("warn", brT("rkaCtE", ks.map(([q, j]) => `${t(q)} (${brT("rkaNS", j)})`).join(", "))) : ""}</div>` : ""}<div class="nj-kk"><button type="button" class="btn btn-accent" id="rka-ok" data-f="ok" ${n ? "" : "disabled"} onclick="RPA.cetak()">${n ? brT(N.jenis === "word" ? "rkaWdB" : "rkaCtB", n) : t("rkaCt0")}</button></div>`);
  }
  function pilih(id, on) { on ? N.pilih.add(id) : N.pilih.delete(id); lukis(); }
  function pilihSemua(c, v) { if (c === "kel") { kel(v); c = "siap"; } const S = N.K[N.kel].S; N.pilih = new Set((c === "semua" ? S : c === "siap" ? S.filter((x) => x.siap) : []).map((x) => x.s.id)); lukis(); }
  function jenis(j) { N.jenis = j; lukis(); }
  async function cetak() {
    const k = N.K[N.kel], L = k.S.filter((x) => N.pilih.has(x.s.id)); if (!L.length) return toast(t("rkaCt0"), "warn");
    if (N.jenis === "word") {
      const b = $("rka-ok"); if (b) { b.disabled = true; b.textContent = t("rjSusun"); } const kl = (LOOKUP.kelas || []).find((x) => x.id === N.kel);
      try { if (L.length === 1) await _rcEkspor("pkbm", N.kel, Sem(), N.th, L[0].s.id); else { RCP.kelas = [kl]; RCP.siswa = { [N.kel]: k.S.map((x) => x.s) }; RCP.pilih = new Set(L.map((x) => x.s.id)); await _rcEksporPilihan("pkbm", Sem(), N.th); } toast(t("rkaWdOk"), "ok"); if (njAda("rkacetak")) closeModal(); } catch (q) { console.error(q); toast(brT("njGagal", q.message), "err"); if (njAda("rkacetak")) lukis(); }
      return;
    }
    const w = window.open("", "_blank"); if (!w) return toast(t("rkaPop"), "err");
    try { w.document.open(); w.document.write(dok(L)); w.document.close(); halaman(w.document); const im = [...w.document.images]; Promise.race([Promise.all(im.map((m) => (m.decode ? m.decode().catch(() => {}) : 0))), new Promise((r) => setTimeout(r, 5000))]).then(() => setTimeout(() => w.print(), 200)); closeModal(); } catch (x) { console.error(x); w.close(); toast(brT("njGagal", x.message), "err"); }
  }

  // ── ke halaman pengisian ──
  function ke(key) { const m = MENU.flatMap((x) => x.items).find((x) => x.key === key); if (m) showPage(m.key, m.page, m.i18n); }
  function wali(id) { populateSelect("ru-kelas", LOOKUP.kelas, "id", "nama_kelas"); qs("ru-kelas").value = id; qs("ru-semester").value = Sem(); qs("ru-tahun").value = N.th; bukaNilaiTambahan("ru"); }

  function menu() {
    if (typeof RG_IKON !== "undefined") RG_IKON[HAL] = '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 12h7M9 15.500h7M9 19h4"/>';
    const asli = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asli.apply(this, arguments);
      try {
        const nav = qs("nav-list"); if (!nav || !RG.siap || STATE.ruang !== A.RUANG || !boleh() || nav.querySelector(`[data-key="${HAL}"]`)) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === HAL ? " active" : ""); el.dataset.key = HAL; el.innerHTML = `${rgSvg(HAL)}<span>${t("smM_" + HAL)}</span>`; el.onclick = buka;
        const s = nav.querySelector('[data-key="nilai-quran"]'); if (s) s.before(el); else nav.appendChild(el);
      } catch (x) { console.warn("Menu Rapor PKBM:", x); }
      return h;
    };
    if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Rapor PKBM Paket A", i: "📘", l: "Menu kiri › Penilaian & Rapor › Rapor PKBM", k: "rapor pkbm paket a leger peringkat cetak kelengkapan nilai capaian", s: () => STATE.ruang === A.RUANG && boleh(), a: buka });
  }
  if (typeof renderSidebar === "function" && typeof RG !== "undefined") menu();
  if (typeof refreshCurrentPage === "function") { const segar = refreshCurrentPage; refreshCurrentPage = function () { const h = segar.apply(this, arguments); if (STATE.currentPage === HAL && N.bhs !== STATE.lang) gambar(); return h; }; } // eslint-disable-line no-global-assign
  return { buka, muat, tab, gantiSem, kel, siswa, geser, lihat, baris, ke, wali, kelola, periode, pakaiPrd, cetakBuka, pilih, pilihSemua, jenis, cetak, katrol: () => bukaKatrol(N.kel, Sem(), N.th), excel, _d: N, _dok: dok, _halaman: halaman };
})();
