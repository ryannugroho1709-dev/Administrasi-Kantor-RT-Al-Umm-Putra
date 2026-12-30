// ============================================================
//  📈 REALISASI PETA — rencana yang disahkan dikunci, kenyataannya dicatat di sampingnya
//  • Rencana = rk di peta ({tgl, buku, t, s:"sah"|"draf"}): disimpan saat Kepala PKBM mengesahkan, atau sebelum geseran pertama dari jurnal.
//    tgl di peta = jadwal yang sedang berjalan (boleh bergeser). Keterlambatan selalu dihitung dari rk.
//  • Status tiap TP dihitung dari jurnal + cek paham. Guru hanya mengisi tindak lanjut untuk yang tidak kebagian pertemuan.
//  • Tindak lanjut untuk TP Inti baru berlaku setelah disetujui penyelenggara/Kepala PKBM; Ringkas cukup dicatat.
//  Data: "realisasi:<TP>:<sem>:<kelasId>" → { "<mapelId>|<tpId>": {rc, als, ket, pr, oleh, t, ok:{o,t}, tolak:{o,t,c}, tp}, "lap|<mapelId>": {o, t} }
// ============================================================
Object.assign(I18N.id, {
  prlTab: "Realisasi", prlRencana: "Rencana", prlTuntas: "Tuntas", prlAjar: "Sudah Diajarkan", prlKuat: "Perlu Penguatan", prlRingkas: "Diringkas", prlPindah: "Dipindah", prlTunggu: "Menunggu Persetujuan", prlBelum: "Belum Terlaksana", prlNanti: "Belum Waktunya",
  prlSesuai: "Sesuai Rencana", prlAtur: "Dengan Penyesuaian", prlTinggal: "Tertinggal", prlPerhatian: "Perlu Perhatian", prlMulai: "Belum Mulai", prlKosong: "Belum Ada Peta", prlTertinggal: "{0} pertemuan",
  prlKet: "Terisi sendiri dari jurnal dan cek paham. Isi tindak lanjut hanya untuk materi yang tidak sempat diajarkan.", prlDraf: "Rencana ini belum disahkan, jadi tanggal rencananya masih bisa berubah.", prlSimpanDulu: "Simpan perubahan peta dulu, lalu buka Realisasi.",
  prlNyata: "Terlaksana", prlPaham: "Paham", prlPertemuan: "{0} pertemuan", prlBelumCek: "Belum dicek", prlJadwalLagi: "Dijadwalkan lagi {0}", prlTakKebagian: "Tidak kebagian pertemuan lagi",
  prlTindak: "Isi Tindak Lanjut", prlUbah: "Ubah", prlApa: "Rencana untuk materi ini", prlKenapa: "Kenapa belum sempat?", prlRcJadwal: "Ajarkan di pertemuan berikutnya", prlRcRingkas: "Dibahas singkat", prlRcTugas: "Diberikan sebagai tugas", prlRcPindah: "Pindah ke semester berikutnya",
  prlAlWaktu: "Waktu kurang", prlAlUlang: "Siswa perlu mengulang", prlAlLibur: "Libur atau kegiatan", prlAlLain: "Lainnya", prlCatatan: "Catatan (wajib bila memilih Lainnya)", prlSimpan: "Simpan", prlIntiKet: "Materi Inti: berlaku setelah disetujui penyelenggara.", prlAkhir: "Kelas akhir paket, jadi materi tidak bisa dipindah ke semester berikutnya.",
  prlWPilih: "Pilih rencana dan alasannya dulu", prlWCatat: "Tulis catatannya dulu", prlOk: "Tindak lanjut tersimpan", prlOkAju: "Tersimpan, menunggu persetujuan", prlHabis: "Tidak ada pertemuan tersisa. Pilih tindak lanjut lain.", prlJadwalOk: "Materi masuk ke pertemuan berikutnya", prlJatuh: "Materi ini jadi tidak kebagian: {0}", prlGagal: "Gagal: {0}",
  prlSetuju: "Setujui", prlTolak: "Kembalikan", prlTolakTanya: "Apa yang perlu diubah guru?", prlDisetujui: "Disetujui {0}", prlDitolak: "Dikembalikan: {0}", prlPutusOk: "Keputusan tersimpan",
  prlLaporan: "Laporan Semester", prlCetak: "Cetak Laporan", prlSahkan: "Sahkan Laporan", prlSahTanya: "Sahkan laporan realisasi {0}?", prlSahOk: "Laporan disahkan", prlSah: "Disahkan {0}, {1}", prlSahNanti: "Laporan bisa disahkan mulai {0}, setelah semua sisa materi ada tindak lanjutnya.",
  prlSisa: "{0} materi belum ada tindak lanjut", prlDari: "{0} dari {1} materi diajarkan", prlSemuaKelas: "Semua Kelas", prlPosisi: "Posisi", prlMapel: "Mapel dan Guru", prlSisaJ: "Belum Terlaksana", prlBuka: "Buka", prlKelas: "Kelas", prlTakAda: "Belum ada jadwal pelajaran.", prlAju: "Perlu Persetujuan", prlRuang: "Untuk menyetujui atau mengesahkan, masuk ke ruang jenjangnya.",
  prlBahan: "Bahan Kurikulum Al-Umm", prlBahanK: "Terkumpul dari kelas sungguhan. Pakai saat menyusun kurikulum dan buku ajar sendiri.", prlLama: "Butuh waktu lebih", prlSulit: "Sulit dipahami siswa", prlGeser: "Dipindah atau diringkas", prlLamaI: "rencana {0}, nyata {1} pertemuan", prlNihil: "Belum ada data.",
  prlAsal: "{0} materi pindahan dari semester lalu", prlMasuk: "Masukkan ke Peta", prlMasukOk: "Materi pindahan dimasukkan", prlMuatGagal: "Realisasi gagal dimuat: {0}", prlKosongIsi: "Belum ada peta yang tersimpan. Realisasi muncul setelah guru menyimpan petanya.",
});
Object.assign(I18N.en, {
  prlTab: "Progress", prlRencana: "Plan", prlTuntas: "Completed", prlAjar: "Taught", prlKuat: "Needs Reinforcement", prlRingkas: "Shortened", prlPindah: "Moved", prlTunggu: "Awaiting Approval", prlBelum: "Not Yet Taught", prlNanti: "Not Due Yet",
  prlSesuai: "On Track", prlAtur: "With Adjustments", prlTinggal: "Behind", prlPerhatian: "Needs Attention", prlMulai: "Not Started", prlKosong: "No Map Yet", prlTertinggal: "{0} meetings",
  prlKet: "Filled in from journals and understanding checks. Add a follow-up only for topics you could not teach.", prlDraf: "This plan has not been approved, so its dates can still change.", prlSimpanDulu: "Save the map changes first, then open Progress.",
  prlNyata: "Done", prlPaham: "Understood", prlPertemuan: "{0} meetings", prlBelumCek: "Not checked", prlJadwalLagi: "Rescheduled to {0}", prlTakKebagian: "No meeting left for it",
  prlTindak: "Add Follow-up", prlUbah: "Change", prlApa: "Plan for this topic", prlKenapa: "Why was it not taught?", prlRcJadwal: "Teach it in the next meeting", prlRcRingkas: "Covered briefly", prlRcTugas: "Given as an assignment", prlRcPindah: "Move to the next semester",
  prlAlWaktu: "Not enough time", prlAlUlang: "Students needed review", prlAlLibur: "Holiday or event", prlAlLain: "Other", prlCatatan: "Note (required for Other)", prlSimpan: "Save", prlIntiKet: "Core topic: takes effect once the organizer approves.", prlAkhir: "This is the final class of the program, so topics cannot be moved to the next semester.",
  prlWPilih: "Choose a plan and a reason first", prlWCatat: "Write a note first", prlOk: "Follow-up saved", prlOkAju: "Saved, awaiting approval", prlHabis: "No meetings left. Choose another follow-up.", prlJadwalOk: "Topic added to the next meeting", prlJatuh: "These topics no longer have a meeting: {0}", prlGagal: "Failed: {0}",
  prlSetuju: "Approve", prlTolak: "Return", prlTolakTanya: "What should the teacher change?", prlDisetujui: "Approved by {0}", prlDitolak: "Returned: {0}", prlPutusOk: "Decision saved",
  prlLaporan: "Semester Report", prlCetak: "Print Report", prlSahkan: "Approve Report", prlSahTanya: "Approve the progress report for {0}?", prlSahOk: "Report approved", prlSah: "Approved by {0}, {1}", prlSahNanti: "The report can be approved from {0}, once every remaining topic has a follow-up.",
  prlSisa: "{0} topics without a follow-up", prlDari: "{0} of {1} topics taught", prlSemuaKelas: "All Classes", prlPosisi: "Position", prlMapel: "Subject and Teacher", prlSisaJ: "Not Yet Taught", prlBuka: "Open", prlKelas: "Class", prlTakAda: "No timetable yet.", prlAju: "Needs Approval", prlRuang: "To approve, enter that program's room.",
  prlBahan: "Al-Umm Curriculum Material", prlBahanK: "Collected from real classes. Use it to write your own curriculum and textbooks.", prlLama: "Needs more time", prlSulit: "Hard for students", prlGeser: "Moved or shortened", prlLamaI: "planned {0}, took {1} meetings", prlNihil: "No data yet.",
  prlAsal: "{0} topics carried over from last semester", prlMasuk: "Add to Map", prlMasukOk: "Carried-over topics added", prlMuatGagal: "Could not load progress: {0}", prlKosongIsi: "No saved maps yet. Progress appears once teachers save their maps.",
});
Object.assign(I18N.ar, {
  prlTab: "التنفيذ", prlRencana: "الخطة", prlTuntas: "مكتمل", prlAjar: "تم تدريسه", prlKuat: "يحتاج إلى تعزيز", prlRingkas: "مختصر", prlPindah: "منقول", prlTunggu: "بانتظار الموافقة", prlBelum: "لم يُنفَّذ", prlNanti: "لم يحن وقته",
  prlSesuai: "وفق الخطة", prlAtur: "مع تعديلات", prlTinggal: "متأخر", prlPerhatian: "يحتاج إلى متابعة", prlMulai: "لم يبدأ", prlKosong: "لا توجد خريطة", prlTertinggal: "عدد الحصص: {0}",
  prlKet: "تُملأ تلقائيًا من السجل واختبار الفهم. أضف المتابعة فقط للمواد التي لم تُدرَّس.", prlDraf: "لم تُعتمد هذه الخطة بعد، لذلك قد تتغير تواريخها.", prlSimpanDulu: "احفظ تغييرات الخريطة أولًا ثم افتح التنفيذ.",
  prlNyata: "المنفَّذ", prlPaham: "الفهم", prlPertemuan: "عدد الحصص: {0}", prlBelumCek: "لم يُختبر", prlJadwalLagi: "أُعيدت جدولته إلى {0}", prlTakKebagian: "لا توجد حصة متبقية له",
  prlTindak: "إضافة متابعة", prlUbah: "تعديل", prlApa: "خطة هذه المادة", prlKenapa: "لماذا لم تُدرَّس؟", prlRcJadwal: "تدريسها في الحصة القادمة", prlRcRingkas: "شُرحت باختصار", prlRcTugas: "أُعطيت واجبًا", prlRcPindah: "نقلها إلى الفصل الدراسي القادم",
  prlAlWaktu: "ضيق الوقت", prlAlUlang: "احتاج الطلاب إلى الإعادة", prlAlLibur: "عطلة أو نشاط", prlAlLain: "سبب آخر", prlCatatan: "ملاحظة (مطلوبة عند اختيار سبب آخر)", prlSimpan: "حفظ", prlIntiKet: "مادة أساسية: تسري بعد موافقة المشرف.", prlAkhir: "هذا آخر صف في البرنامج، لذلك لا يمكن نقل المواد إلى الفصل القادم.",
  prlWPilih: "اختر الخطة والسبب أولًا", prlWCatat: "اكتب الملاحظة أولًا", prlOk: "حُفظت المتابعة", prlOkAju: "حُفظت وبانتظار الموافقة", prlHabis: "لا توجد حصص متبقية. اختر متابعة أخرى.", prlJadwalOk: "أُضيفت المادة إلى الحصة القادمة", prlJatuh: "هذه المواد لم تعد لها حصة: {0}", prlGagal: "فشل: {0}",
  prlSetuju: "موافقة", prlTolak: "إعادة", prlTolakTanya: "ما الذي ينبغي أن يغيّره المعلم؟", prlDisetujui: "وافق عليه {0}", prlDitolak: "أُعيد: {0}", prlPutusOk: "حُفظ القرار",
  prlLaporan: "تقرير الفصل الدراسي", prlCetak: "طباعة التقرير", prlSahkan: "اعتماد التقرير", prlSahTanya: "اعتماد تقرير التنفيذ: {0}؟", prlSahOk: "اعتُمد التقرير", prlSah: "اعتمده {0}، {1}", prlSahNanti: "يمكن اعتماد التقرير ابتداءً من {0} بعد إضافة متابعة لكل المواد المتبقية.",
  prlSisa: "مواد بلا متابعة: {0}", prlDari: "دُرِّس {0} من {1}", prlSemuaKelas: "كل الصفوف", prlPosisi: "الوضع", prlMapel: "المادة والمعلم", prlSisaJ: "لم يُنفَّذ", prlBuka: "فتح", prlKelas: "الصف", prlTakAda: "لا يوجد جدول دراسي بعد.", prlAju: "يحتاج إلى موافقة", prlRuang: "للموافقة أو الاعتماد، ادخل إلى قسم المرحلة.",
  prlBahan: "مادة منهج الأم", prlBahanK: "مجموعة من واقع الصفوف. استعملها عند إعداد المنهج والكتب الخاصة.", prlLama: "تحتاج إلى وقت أطول", prlSulit: "صعبة على الطلاب", prlGeser: "منقولة أو مختصرة", prlLamaI: "المخطط {0}، والفعلي {1}", prlNihil: "لا توجد بيانات بعد.",
  prlAsal: "مواد منقولة من الفصل الماضي: {0}", prlMasuk: "إضافة إلى الخريطة", prlMasukOk: "أُضيفت المواد المنقولة", prlMuatGagal: "تعذّر تحميل التنفيذ: {0}", prlKosongIsi: "لا توجد خرائط محفوظة بعد. يظهر التنفيذ بعد أن يحفظ المعلمون خرائطهم.",
});
const prlLabel = () => t("prlTab");
const PRL = { kunci: "", jr: [], f: null };
const PRL_ST = { tuntas: ["prlTuntas", "bd-ok"], ajar: ["prlAjar", "bd-ok"], kuat: ["prlKuat", "bd-jr"], ringkas: ["prlRingkas", ""], pindah: ["prlPindah", ""], tunggu: ["prlTunggu", "bd-jr"], belum: ["prlBelum", "bd-no"], nanti: ["prlNanti", ""] };
const PRL_POS = { perhatian: ["prlPerhatian", "bd-no"], tinggal: ["prlTinggal", "bd-jr"], sesuai: ["prlSesuai", "bd-ok"], atur: ["prlAtur", "bd-jr"], mulai: ["prlMulai", ""], kosong: ["prlKosong", ""] };
const PRL_RC = { jadwal: "prlRcJadwal", ringkas: "prlRcRingkas", tugas: "prlRcTugas", pindah: "prlRcPindah" };
const PRL_ALS = { waktu: "prlAlWaktu", ulang: "prlAlUlang", libur: "prlAlLibur", lain: "prlAlLain" };
const PRL_SAH_HARI = 21; // laporan bisa disahkan mulai 21 hari sebelum KBM berakhir
const _prlKunci = (k, th = PA.th, sem = PA.sem) => `realisasi:${th}:${sem}:${k}`;
const _prlDok = (k, ...n) => String(I18N.id[k]).replace(/\{(\d)\}/g, (_, i) => n[i]);
function _prlTgl(d, o = { day: "numeric", month: "short" }, lokal = brLokal()) { return new Date(String(d).slice(0, 10) + "T00:00:00").toLocaleDateString(lokal, o); }
const _prlWaktu = (ms) => new Date(ms).toLocaleDateString(brLokal(), { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Makassar" });
const _prlNama = (s) => String(s || "").split(",")[0];
const _prlCp = (st, P = PRL_ST) => `<span class="bd-cp ${P[st][1]}">${t(P[st][0])}</span>`;

// rencana yang dikunci: tanggal yang sudah lewat memakai rencana lama, yang akan datang memakai jadwal baru
function prlRk(lama, tgl, s) {
  const ini = _spHariIni(), rk = lama && lama.rk && lama.rk.tgl, hasil = {};
  if (rk) Object.entries(rk).forEach(([k, v]) => { if (k.slice(0, 10) < ini) hasil[k] = v; });
  Object.entries(tgl || {}).forEach(([k, v]) => { if (!rk || k.slice(0, 10) >= ini) hasil[k] = v; });
  return { tgl: hasil, buku: (lama && lama.buku) || "", t: Date.now(), s };
}

// ── Hitung keadaan satu mapel di satu kelas ──
function prlHitung(k, m, p, jr, r = _paRingkas(k, m, p)) {
  const ini = _spHariIni(), rk = (p && p.rk && p.rk.tgl) || (p && p.tgl) || {}, kini = (p && p.tgl) || {}, real = PA.real[k] || {}, paham = PA.paham[k] || {}, no = {};
  const urut = Object.fromEntries(r.s.slot.map((s, i) => [s.k, i + 1])), ada = new Set(r.s.slot.map((s) => s.k)), awal = (r.s.rentang || {}).awal, jalan = !!awal && ini >= awal;
  jr.forEach((j) => new Set(_paNoJurnal(j.materi_pokok)).forEach((n) => (no[n] = no[n] || []).push(String(j.tanggal).slice(0, 10))));
  const tp = r.pakai.map((x) => {
    const ren = Object.keys(rk).filter((z) => (rk[z] || []).includes(x.id)).sort(), maju = Object.keys(kini).filter((z) => z.slice(0, 10) >= ini && ada.has(z) && (kini[z] || []).includes(x.id)).sort();
    const nyata = (no[String(x.no)] || []).slice().sort(), c = paham[`${m}|${x.id}`], cek = c && c.pct != null ? c : null, v = real[`${m}|${x.id}`], isi = v && v.rc && !v.tolak, sah = isi && (x.pr !== "inti" || v.ok);
    const akhir = ren.length ? ren[ren.length - 1].slice(0, 10) : "";
    const st = nyata.length && cek && cek.pct >= PA_BATAS ? "tuntas" : sah && v.rc === "pindah" ? "pindah" : isi && !sah ? "tunggu" : nyata.length ? (cek ? "kuat" : "ajar") : sah ? "ringkas" : jalan && (akhir ? akhir < ini || !maju.length : !maju.length) ? "belum" : "nanti";
    return { x, ren, renNo: ren.map((z) => urut[z]).filter(Boolean), maju, nyata, cek, v, st, perlu: st === "belum" && !maju.length };
  });
  const byId = Object.fromEntries(tp.map((z) => [z.x.id, z])), lewat = Object.keys(rk).filter((z) => z.slice(0, 10) < ini && (rk[z] || []).some((i) => byId[i]));
  const lag = lewat.filter((z) => rk[z].some((i) => byId[i] && !byId[i].nyata.length && !["ringkas", "pindah"].includes(byId[i].st))).length;
  return { tp, lag, pos: !tp.length ? "kosong" : lag > 2 ? "perhatian" : lag ? "tinggal" : tp.some((z) => ["pindah", "ringkas"].includes(z.st)) ? "atur" : lewat.length || tp.some((z) => z.nyata.length) ? "sesuai" : "mulai", diajar: tp.filter((z) => z.nyata.length).length, perlu: tp.filter((z) => z.perlu), tunggu: tp.filter((z) => z.st === "tunggu"), lap: real[`lap|${m}`], akhir: (r.s.rentang || {}).akhir, r };
}

// ── Muat & tulis ──
async function prlLangkah() {
  const E = PA.ed; if (!E) return; const kunci = [PA.ruang, PA.th, PA.sem, E.k, E.m].join("|"); PA.langkah = 4; PRL.kunci = ""; PRL.galat = ""; _paGambar();
  if (PA.kotor || E.baru) return;
  try {
    const r = _paKonteks("", () => _spRentang(PA.sem));
    const [kv, jr] = await Promise.all([_paDb("kuliah_pengaturan", "kunci,nilai").in("kunci", [_prlKunci(E.k), `paham:${PA.th}:${PA.sem}:${E.k}`]),
      r.awal ? _paSemua(() => _paDb("jurnal_kelas", "id,tanggal,materi_pokok").eq("kelas_id", E.k).eq("mapel_id", E.m).gte("tanggal", r.awal).lte("tanggal", r.akhir || "2999-12-31").order("id")) : []]);
    if (PA.ed !== E) return; const d = Object.fromEntries(_paData(kv).map((x) => [x.kunci.split(":")[0], x.nilai || {}]));
    PA.real[E.k] = d.realisasi || {}; PA.paham[E.k] = d.paham || {}; PRL.jr = jr; PRL.kunci = kunci;
  } catch (e) { console.error(e); if (PA.ed !== E) return; PRL.galat = brT("prlMuatGagal", e.message || e); }
  if (PA.langkah === 4) _paGambar();
}
async function prlTinjau(k, m) { await paSunting(k, m); if (PA.ed && PA.ed.k === k && PA.ed.m === m) prlLangkah(); }
async function _prlTulis(k, isi) {
  if (PA.pengelola || STATE.modeLihat || STATE.ruang !== PA.ruang) throw new Error(t("prlRuang"));
  const baru = await _kvGabung(_prlKunci(k), isi); PA.real[k] = baru && Object.keys(baru).length ? baru : _kvTerapkan(PA.real[k], isi);
}
const _prlPemeriksa = () => !PA.pengelola && !STATE.modeLihat && (_paPeny() || _paKepala());
const _prlKepala = () => !PA.pengelola && !STATE.modeLihat && _paKepala();
const _prlTingkatAkhir = (k) => PA.sem === "genap" && [6, 9, 12].includes(_paTingkat(_paKelas(k).nama_kelas));

// ── Langkah 4: realisasi satu mapel ──
function _prlCatat(z, dok) {
  const T = dok ? _prlDok : (k, ...n) => (n.length ? brT(k, ...n) : t(k)), tg = (d) => _prlTgl(d, undefined, dok ? "id-ID" : undefined), h = [], v = z.v;
  if (z.st === "belum") h.push(z.maju.length ? T("prlJadwalLagi", tg(z.maju[0])) : T("prlTakKebagian"));
  if (v && v.rc) h.push(`${T(PRL_RC[v.rc])} · ${T(PRL_ALS[v.als] || "prlAlLain")}${v.ket ? `: ${v.ket}` : ""}`);
  if (v && v.ok) h.push(T("prlDisetujui", _prlNama(v.ok.o))); if (v && v.tolak) h.push(T("prlDitolak", v.tolak.c || ""));
  if (z.cek && z.cek.pct < PA_BATAS && z.cek.lanjut) h.push(z.cek.lanjut);
  return h;
}
function prlHtml() {
  const E = PA.ed, p = (PA.peta[E.k] || {})[E.m];
  if (PA.kotor || E.baru) return `<div class="pa-info kurang">${t("prlSimpanDulu")}</div>`;
  if (PRL.galat) return `<div class="pa-info kurang">${_paE(PRL.galat)}</div>`;
  if (PRL.kunci !== [PA.ruang, PA.th, PA.sem, E.k, E.m].join("|")) return loadingHTML();
  const h = prlHitung(E.k, E.m, p, PRL.jr), boleh = _paBolehSusun(E.k, E.m), periksa = _prlPemeriksa(), jml = h.tp.length;
  const baris = h.tp.map((z) => { const x = z.x, id = _paE(x.id);
    return `<li class="prl-br"><div class="prl-jd"><b>${_paE(x.no)} · ${_paE(x.j)}</b><small>${_paE(x.t)}</small></div>
      <dl><div><dt>${t("prlRencana")}</dt><dd>${z.ren.length ? `${brT("prlPertemuan", z.ren.length)}<small>${z.ren.map((d) => _prlTgl(d)).join(", ")}</small>` : "–"}</dd></div>
        <div><dt>${t("prlNyata")}</dt><dd>${z.nyata.length ? `${brT("prlPertemuan", z.nyata.length)}<small>${z.nyata.map((d) => _prlTgl(d)).join(", ")}</small>` : "–"}</dd></div>
        <div><dt>${t("prlPaham")}</dt><dd>${z.cek ? `${z.cek.pct}%` : z.nyata.length ? t("prlBelumCek") : "–"}</dd></div></dl>
      <div class="prl-st">${_prlCp(z.st)}${_prlCatat(z).map((c) => `<small>${_paE(c)}</small>`).join("")}
        ${boleh && (z.perlu || ["tunggu", "ringkas", "pindah", "kuat"].includes(z.st)) && !h.lap ? `<button class="btn btn-sm ${z.perlu ? "btn-accent" : "btn-ghost"}" onclick="prlIsi('${id}')">${t(z.v && z.v.rc ? "prlUbah" : "prlTindak")}</button>` : ""}
        ${periksa && z.st === "tunggu" ? _prlTombolPutus(E.k, E.m, x.id) : ""}</div></li>`; }).join("");
  const dari = h.akhir ? _spGeserHari(h.akhir, -PRL_SAH_HARI) : "", siap = dari && _spHariIni() >= dari && !h.perlu.length && !h.tunggu.length;
  return `<div class="prl"><div class="prl-atas">${_prlCp(h.pos, PRL_POS)}${h.lag ? `<b class="prl-lag">${brT("prlTertinggal", h.lag)}</b>` : ""}<span>${brT("prlDari", h.diajar, jml)}</span>${h.perlu.length ? `<span class="merah">${brT("prlSisa", h.perlu.length)}</span>` : ""}<i class="bd-tr"><i style="width:${jml ? Math.round((h.diajar / jml) * 100) : 0}%"></i></i></div>
    <p class="pa-ket">${t("prlKet")}${p.status !== "disahkan" ? ` ${t("prlDraf")}` : ""}</p><ul class="prl-daftar">${baris}</ul>
    <div class="pa-kotak prl-lap"><h4>${t("prlLaporan")}</h4><p>${h.lap ? brT("prlSah", _paE(_prlNama(h.lap.o)), _prlWaktu(h.lap.t)) : dari ? brT("prlSahNanti", _prlTgl(dari, { day: "numeric", month: "long", year: "numeric" })) : ""}</p>
      <div class="pa-alat"><button class="btn btn-outline" onclick="prlCetak('${E.k}','${E.m}')">${t("prlCetak")}</button>${_prlKepala() && siap && !h.lap ? `<button class="btn btn-accent" onclick="prlSahkan()">${t("prlSahkan")}</button>` : ""}</div></div></div>`;
}
const _prlTombolPutus = (k, m, id) => `<span class="prl-putus"><button class="btn btn-sm btn-accent" onclick="prlPutus('${k}','${m}','${_paE(id)}',true)">${t("prlSetuju")}</button><button class="btn btn-sm btn-outline" onclick="prlPutus('${k}','${m}','${_paE(id)}',false)">${t("prlTolak")}</button></span>`;
function _spGeserHari(iso, n) { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return _spISO(d); }

// ── Tindak lanjut guru ──
function prlIsi(id) {
  const E = PA.ed, x = E && E.tp.find((z) => z.id === id); if (!x || !_paBolehSusun(E.k, E.m)) return;
  const v = (PA.real[E.k] || {})[`${E.m}|${id}`] || {}, akhir = _prlTingkatAkhir(E.k); PRL.f = { id, rc: v.rc || "", als: v.als || "" };
  const pil = (grup, daftar) => `<div class="prl-pil" role="group">${daftar.map(([k, l]) => `<button type="button" data-g="${grup}" aria-pressed="${PRL.f[grup] === k}" onclick="prlPilih(this,'${grup}','${k}')">${t(l)}</button>`).join("")}</div>`;
  openModal(`<div class="sp-modal"><h3 class="dkp-jd">${_paE(x.no)} · ${_paE(x.j)}</h3>${x.pr === "inti" ? `<p class="bsp-ket">${t("prlIntiKet")}</p>` : ""}
    <h4 class="prl-h">${t("prlApa")}</h4>${pil("rc", Object.entries(PRL_RC).filter(([k]) => k !== "pindah" || !akhir))}${akhir ? `<p class="bsp-ket">${t("prlAkhir")}</p>` : ""}
    <h4 class="prl-h">${t("prlKenapa")}</h4>${pil("als", Object.entries(PRL_ALS))}
    <input id="prl-ket" class="input" maxlength="200" aria-label="${t("prlCatatan")}" placeholder="${t("prlCatatan")}" value="${_paE(v.ket || "")}">
    <div class="prl-kaki"><button class="btn btn-accent" onclick="prlSimpan(this)">${t("prlSimpan")}</button></div></div>`);
}
function prlPilih(el, grup, k) { PRL.f[grup] = k; el.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === el))); }
async function prlSimpan(tombol) {
  const E = PA.ed, f = PRL.f, x = E && f && E.tp.find((z) => z.id === f.id); if (!x || !_paBolehSusun(E.k, E.m)) return; const ket = (qs("prl-ket").value || "").trim(), kunci = `${E.m}|${x.id}`;
  if (!f.rc || !f.als) { toast(t("prlWPilih"), "warn"); return; } if (f.als === "lain" && ket.length < 4) { toast(t("prlWCatat"), "warn"); return; }
  tombol.disabled = true;
  try {
    if (f.rc === "jadwal") {
      // baca jadwal terbaru dulu: jurnal bisa saja sudah menggesernya dari HP lain
      const p = ((_paData(await _paDb("kuliah_pengaturan", "nilai").eq("kunci", _paKunciPeta(E.k)))[0] || {}).nilai || {})[E.m]; if (!p) throw new Error(t("prlKosongIsi"));
      const ada = new Set(_paPertemuan(E.k, E.m).slot.map((s) => s.k)), g = _pjGeser(Object.fromEntries(Object.entries(p.tgl || {}).filter(([k]) => ada.has(k) || k.slice(0, 10) <= _spHariIni())), _spHariIni(), [x.id]);
      if (g.jatuh.includes(x.id)) { toast(t("prlHabis"), "warn"); return; }
      await _paTulis(E.k, E.m, { tgl: g.tgl, ...(p.rk ? {} : { rk: prlRk(null, p.tgl, "draf") }) });
      if ((PA.real[E.k] || {})[kunci]) await _prlTulis(E.k, { [kunci]: null });
      E.tgl = JSON.parse(JSON.stringify(g.tgl)); const nm = g.jatuh.map((i) => (E.tp.find((z) => z.id === i) || {}).j).filter(Boolean);
      toast(nm.length ? brT("prlJatuh", nm.join(", ")) : t("prlJadwalOk"), nm.length ? "warn" : "ok");
    } else {
      const { no, j, t: isi, n, el, cp, bg, hl } = x;
      await _prlTulis(E.k, { [kunci]: { rc: f.rc, als: f.als, ket, pr: x.pr, oleh: STATE.guruNama || "", t: Date.now(), ok: null, tolak: null, tp: f.rc === "pindah" ? { no, j, t: isi, n, el, cp, bg, hl } : null }, [`lap|${E.m}`]: null });
      toast(t(x.pr === "inti" ? "prlOkAju" : "prlOk"), "ok");
    }
    if (typeof _rgLog === "function") _rgLog("realisasi-" + f.rc, { kelas: _paKelas(E.k).nama_kelas, mapel: _paMapel(E.m).nama_mapel, tp: x.no });
    closeModal(); paSegar();
  } catch (e) { console.error(e); toast(brT("prlGagal", e.message || e), "err"); } finally { tombol.disabled = false; }
}

// ── Persetujuan & pengesahan ──
async function prlPutus(k, m, id, setuju) {
  if (!_prlPemeriksa()) return; const v = (PA.real[k] || {})[`${m}|${id}`]; if (!v) return; let c = "";
  if (!setuju) { c = await promptTema(t("prlTolakTanya"), "", { judul: t("prlTolak") }); if (!c || !c.trim()) return; }
  const o = { o: STATE.guruNama || "", t: Date.now() };
  try { await _prlTulis(k, { [`${m}|${id}`]: setuju ? { ok: o, tolak: null } : { ok: null, tolak: { ...o, c: c.trim() } } }); toast(t("prlPutusOk"), "ok"); paSegar(); } catch (e) { toast(brT("prlGagal", e.message || e), "err"); }
}
async function prlSahkan() {
  const E = PA.ed; if (!E || !_prlKepala()) return; const nm = `${_paMapel(E.m).nama_mapel} ${_paKelas(E.k).nama_kelas}`;
  if (!(await konfirmasiTema(brT("prlSahTanya", _paE(nm)), { judul: t("prlSahkan"), teksYa: t("prlSahkan") }))) return;
  try { await _prlTulis(E.k, { [`lap|${E.m}`]: { o: STATE.guruNama || "", t: Date.now() } }); if (typeof _rgLog === "function") _rgLog("realisasi-sah", { kelas: _paKelas(E.k).nama_kelas, mapel: _paMapel(E.m).nama_mapel }); toast(t("prlSahOk"), "ok"); paSegar(); } catch (e) { toast(brT("prlGagal", e.message || e), "err"); }
}

// ── Pantauan penyelenggara & Kepala PKBM ──
function prlTampil(v) { const isi = () => [document.querySelector(".prl-pantau")]; if (PA.pantau === v) return; const jalan = () => { PA.pantau = v; _paGambar(); }; if (typeof gkGeser === "function") gkGeser(isi, jalan, v === "rencana" ? 1 : -1); else jalan(); }
const prlPantauMode = () => PA.pantau || (Object.values(PA.peta).some((x) => Object.values(x || {}).some((p) => p && (p.tp || []).length)) ? "realisasi" : "rencana");
function prlHtmlSaring() {
  const md = prlPantauMode();
  return `<div class="pa-saring"><button class="${md === "realisasi" ? "on" : ""}" aria-pressed="${md === "realisasi"}" onclick="prlTampil('realisasi')">${t("prlTab")}</button><button class="${md === "rencana" ? "on" : ""}" aria-pressed="${md === "rencana"}" onclick="prlTampil('rencana')">${t("prlRencana")}</button>
    <select class="input prl-kls" aria-label="${t("prlKelas")}" onchange="paPilih('kls',this.value)"><option value="">${t("prlSemuaKelas")}</option>${PA.kelas.map((k) => `<option value="${k.id}" ${k.id === PA.kls ? "selected" : ""}>${_paE(k.nama_kelas)}</option>`).join("")}</select>
    ${md === "realisasi" ? `<button class="pa-kanan" onclick="prlCetak('${PA.kls}')">${t("prlCetak")}</button>` : `<button class="pa-kanan" onclick="paCetak('${PA.kls}')">🖨️ Buku Kurikulum</button>`}</div>`;
}
function prlHtmlPantau(d) {
  const U = ["perhatian", "tinggal", "atur", "sesuai", "mulai", "kosong"], b = d.map((x) => ({ ...x, h: prlHitung(x.k, x.m, x.p, x.jr, x.r) })).sort((a, c) => U.indexOf(a.h.pos) - U.indexOf(c.h.pos) || c.h.lag - a.h.lag), n = (s) => b.filter((x) => x.h.pos === s).length;
  const kls = (x) => _paE(_paKelas(x.k).nama_kelas), mp = (x) => _paE(_paMapel(x.m).nama_mapel), aju = b.flatMap((x) => x.h.tunggu.map((z) => ({ x, z }))), semua = b.flatMap((x) => x.h.tp.map((z) => ({ x, z })));
  const kotak = (jd, isi) => `<div class="pa-kotak"><h4>${t(jd)}</h4>${isi.slice(0, 10).join("") || `<p>${t("prlNihil")}</p>`}</div>`, item = ({ x, z }, ket) => `<p>${mp(x)} · ${_paE(z.x.j)} <small>${kls(x)}, ${_paE(ket)}</small></p>`;
  const lama = semua.filter(({ z }) => z.ren.length && z.nyata.length > z.ren.length).sort((a, c) => c.z.nyata.length - c.z.ren.length - (a.z.nyata.length - a.z.ren.length)), sulit = semua.filter(({ z }) => z.cek && z.cek.pct < PA_BATAS).sort((a, c) => a.z.cek.pct - c.z.cek.pct), geser = semua.filter(({ z }) => ["pindah", "ringkas"].includes(z.st));
  return `<div class="pa-ubin">${[["prlPerhatian", n("perhatian"), "--bad"], ["prlTinggal", n("tinggal"), "--warn"], ["prlAtur", n("atur"), "--emas-tua"], ["prlSesuai", n("sesuai"), "--ok"], ["prlTunggu", aju.length, "--accent"], ["prlKosong", n("kosong"), "--text-secondary"]].map(([l, v, w]) => `<div style="--sw:var(${w})"><b>${v}</b><span>${t(l)}</span></div>`).join("")}</div>
    ${aju.length ? `<div class="pa-kotak prl-aju"><h4>${t("prlAju")}</h4>${PA.pengelola ? `<p>${t("prlRuang")}</p>` : ""}<ul class="prl-daftar">${aju.map(({ x, z }) => `<li class="prl-br dua"><div class="prl-jd"><b>${_paE(z.x.j)}</b><small>${mp(x)} · ${kls(x)} · ${_paE(_prlNama(z.v.oleh))}</small></div><div class="prl-st">${_prlCatat(z).map((c) => `<small>${_paE(c)}</small>`).join("")}${_prlPemeriksa() ? _prlTombolPutus(x.k, x.m, z.x.id) : ""}</div></li>`).join("")}</ul></div>` : ""}
    <div class="pa-tabel prl-tabel"><table><thead><tr><th>${t("prlKelas")}</th><th>${t("prlMapel")}</th><th>${t("prlPosisi")}</th><th>${t("prlNyata")}</th><th>${t("prlPaham")}</th><th>${t("prlSisaJ")}</th><th></th></tr></thead><tbody>${b.map((x) => { const h = x.h, sisa = h.tp.filter((z) => z.st === "belum");
      return `<tr><td>${kls(x)}</td><td><b>${mp(x)}</b><small>${_paE([...x.g].map(_paGuru).filter(Boolean).join(", ") || "–")}</small></td><td>${_prlCp(h.pos, PRL_POS)}${h.lag ? `<small>${brT("prlTertinggal", h.lag)}</small>` : ""}</td>
        <td class="${h.tp.length ? "" : "nol"}" data-l="${t("prlNyata")}">${h.tp.length ? `<i class="bd-tr"><i style="width:${Math.round((h.diajar / h.tp.length) * 100)}%"></i></i>${h.diajar}/${h.tp.length}` : "–"}</td><td class="${x.paham == null ? "nol" : ""}" data-l="${t("prlPaham")}">${x.paham == null ? "–" : `<b class="${x.paham < PA_BATAS ? "merah" : "hijau"}">${x.paham}%</b>`}</td>
        <td class="${sisa.length ? "" : "nol"}" data-l="${t("prlSisaJ")}">${sisa.length ? `${sisa.slice(0, 2).map((z) => _paE(z.x.j)).join(", ")}${sisa.length > 2 ? ` +${sisa.length - 2}` : ""}${h.perlu.length ? `<small class="merah">${brT("prlSisa", h.perlu.length)}</small>` : ""}` : "–"}</td><td>${h.tp.length ? `<button class="btn btn-sm btn-ghost" onclick="prlTinjau('${x.k}','${x.m}')">${t("prlBuka")}</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="7">${t("prlTakAda")}</td></tr>`}</tbody></table></div>
    <h3 class="prl-bahan">${t("prlBahan")}</h3><p class="pa-ket">${t("prlBahanK")}</p><div class="pa-ajukan">${kotak("prlLama", lama.map((a) => item(a, brT("prlLamaI", a.z.ren.length, a.z.nyata.length))))}${kotak("prlSulit", sulit.map((a) => item(a, `${a.z.cek.pct}%`)))}${kotak("prlGeser", geser.map((a) => item(a, `${t(PRL_RC[a.z.v.rc])} · ${t(PRL_ALS[a.z.v.als] || "prlAlLain")}`)))}</div>`;
}

// ── Materi pindahan dari semester sebelumnya ──
async function prlMuatAsal() {
  const E = PA.ed; if (!E) return; const [y] = PA.th.split("/").map(Number), genap = PA.sem === "genap", tk = _paTingkat(_paKelas(E.k).nama_kelas), nm = _paMapel(E.m).nama_mapel;
  const kls = genap ? [E.k] : PA.kelas.filter((k) => _paTingkat(k.nama_kelas) === tk - 1).map((k) => k.id); if (!kls.length) return;
  const d = _paData(await _paDb("kuliah_pengaturan", "kunci,nilai").in("kunci", kls.map((k) => _prlKunci(k, genap ? PA.th : `${y - 1}/${y}`, genap ? "ganjil" : "genap")))), sudah = new Set();
  E.asal = d.flatMap((x) => Object.entries(x.nilai || {}).filter(([k, v]) => { const [m, id] = k.split("|"); return v && v.rc === "pindah" && v.tp && !v.tolak && (v.pr !== "inti" || v.ok) && (m === E.m || _paMapel(m).nama_mapel === nm) && !sudah.has(id) && sudah.add(id); }).map(([k, v]) => ({ ...v.tp, id: "pd-" + k.split("|")[1], pr: v.pr === "ringkas" ? "ringkas" : "inti", als: "", bk: "" })));
}
function prlHtmlAsal(boleh) {
  const E = PA.ed, d = (E.asal || []).filter((x) => !E.tp.some((z) => z.id === x.id)); if (!d.length) return "";
  return `<div class="pa-info prl-asal"><span><b>${brT("prlAsal", d.length)}</b><br>${d.map((x) => _paE(x.j)).join(", ")}</span>${boleh ? `<button class="btn btn-sm btn-accent" onclick="prlMasuk()">${t("prlMasuk")}</button>` : ""}</div>`;
}
function prlMasuk() {
  const E = PA.ed, d = (E.asal || []).filter((x) => !E.tp.some((z) => z.id === x.id)); if (!d.length) return; let n = Math.max(0, ...E.tp.map((x) => +(String(x.no).match(/^P(\d+)$/) || [])[1] || 0));
  E.tp.unshift(...d.map((x) => ({ ...x, no: "P" + ++n }))); PA.kotor = true; if (E.baru) _paOtomatis(); paSegar(); toast(t("prlMasukOk"), "ok");
}

// ── Cetak laporan (bahasa dokumen: Indonesia) ──
async function prlCetak(kelasId, mapelId) {
  const E = PA.ed, d = _paPasangan().filter((x) => (!kelasId || x.k === kelasId) && (!mapelId || x.m === mapelId)).map((x) => ({ ...x, p: (PA.peta[x.k] || {})[x.m] })).filter((x) => x.p && (x.p.tp || []).length);
  if (!d.length) { toast(t("prlKosongIsi"), "warn"); return; } const w = _dkpJendela(); if (!w) return;
  try {
    const ttd = await _dkpTtd(), kepala = await _dkpKepala(); await _dkpHuruf(w); if (w.closed) return; const dok = w.document.getElementById("dok"); dok.innerHTML = "";
    let tanpaTtd = false;
    d.forEach((x) => { const h = prlHitung(x.k, x.m, x.p, E ? PRL.jr : PA.jurnal.filter((j) => j.kelas_id === x.k && j.mapel_id === x.m)); if (h.lap && !ttd.ttd) tanpaTtd = true; _dkpSusunHalaman(w.document, dok, _prlLaporan(x, h, ttd, kepala), `PKBM Al-Umm Barabai · Laporan Realisasi Pembelajaran · ${_paMapel(x.m).nama_mapel} ${_paKelas(x.k).nama_kelas}`); });
    if (tanpaTtd) toast(t("dkpTtdBelum"), "warn");
    w.document.title = `Laporan Realisasi ${d.length === 1 ? `${_paMapel(d[0].m).nama_mapel} ${_paKelas(d[0].k).nama_kelas}` : PA_RUANG[PA.ruang].nama} ${_paSemNm()} ${PA.th}`.replace(/[\\/:*?"<>|]+/g, "-");
  } catch (e) { console.error(e); if (!w.closed) w.close(); toast(brT("prlGagal", e.message || e), "err"); }
}
function _prlLaporan(x, h, T, kepala) {
  const e = _paE, tk = _paTingkat(_paKelas(x.k).nama_kelas), kl = _paKelas(x.k).nama_kelas || "", tg = (d) => _prlTgl(d, undefined, "id-ID"), hit = (s) => h.tp.filter((z) => z.st === s).length, guru = [...x.g].map((id) => (PA.guru.find((g) => g.id === id) || {}).nama).filter(Boolean).join("; ");
  const ada = Object.keys(PRL_ST).filter(hit).map((s) => `${_prlDok(PRL_ST[s][0])} ${hit(s)}`).join(" · "), panjang = { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" };
  return `${_dkpKopHtml()}<div class="jd"><div><h1>Laporan Realisasi Pembelajaran</h1><p>Tahun Pelajaran ${e(PA.th)} · Semester ${_paSemNm()}</p></div><div class="mp"><b>${e(_paMapel(x.m).nama_mapel)}</b><span>${e(/kelas/i.test(kl) ? kl : "Kelas " + kl)}</span></div></div>
    <div class="id">${[["Program", `${_paPaket(tk)} (setara ${tk <= 6 ? "SD" : tk <= 9 ? "SMP" : "SMA"})`], ["Guru Mapel", guru || "–"], ["Posisi", _prlDok(PRL_POS[h.pos][0]) + (h.lag ? ` (${h.lag} pertemuan)` : "")], ["Laporan", h.lap ? "Disahkan" : "Belum disahkan"]].map(([a, b]) => `<div><span>${a}</span><b>${e(b)}</b></div>`).join("")}</div>
    <h2>Rencana dan Realisasi<small>${h.diajar} dari ${h.tp.length} materi diajarkan</small></h2>
    <table class="dt"><thead><tr><th class="tg" style="width:13mm">No</th><th>Materi dan Tujuan Pembelajaran</th><th style="width:40mm">Rencana</th><th style="width:40mm">Terlaksana</th><th class="tg" style="width:17mm">Paham</th><th style="width:34mm">Status</th><th style="width:52mm">Keterangan</th></tr></thead><tbody>${h.tp.map((z) => `<tr><td class="tg no">${e(z.x.no)}</td><td><b>${e(z.x.j)}</b><br>${e(z.x.t)}</td><td>${z.ren.length ? `${z.ren.length} pertemuan<small>${z.ren.map(tg).join(", ")}</small>` : "–"}</td><td>${z.nyata.length ? `${z.nyata.length} pertemuan<small>${z.nyata.map(tg).join(", ")}</small>` : "–"}</td><td class="tg">${z.cek ? z.cek.pct + "%" : "–"}</td><td><b>${_prlDok(PRL_ST[z.st][0])}</b></td><td>${_prlCatat(z, true).map(e).join("<br>") || "–"}</td></tr>`).join("")}</tbody></table>
    <p class="ket"><b>Ringkasan:</b> ${ada}.</p>${h.r.lewati.length ? `<p class="ket"><b>Tidak dipakai sejak awal:</b> ${h.r.lewati.map((z) => e(z.j) + (z.als ? ` (${e(z.als)})` : "")).join("; ")}</p>` : ""}
    <div class="ttd"><div>Barabai, ${new Date(h.lap ? h.lap.t : Date.now()).toLocaleDateString("id-ID", panjang)}<br>Kepala PKBM Al-Umm Barabai<div class="r">${h.lap && T.ttd ? `<img class="tt" src="${e(T.ttd)}" alt="">${T.cap ? `<img class="cap" src="${e(T.cap)}" alt="">` : ""}` : ""}</div>${kepala ? `<b>${e(kepala)}</b>` : "(....................................)"}</div></div>`;
}
