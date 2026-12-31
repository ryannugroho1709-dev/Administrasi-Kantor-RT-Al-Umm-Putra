// ============================================================
//  PANTAUAN GURU — siapa yang sudah dan belum membuat Peta Mengajar, dengan pengingat WhatsApp (pasangan: peta-ajar.js)
//  Untuk Kepala PKBM, penyelenggara, dan kepala sekolah (_paPimpinan), di ruang jenjang maupun Ruang Pengelola.
//  Satu guru = semua mapel × kelas yang diajarnya menurut Jadwal Pelajaran:
//    belum  = tidak satu pun peta dibuat;  proses = ada yang masih draf, perlu diperbaiki, atau belum dibuat;  sudah = semua diajukan.
//  Mapel diniyah tanpa draf TP belum ditagih (menunggu kitab), kecuali gurunya sudah membuatnya sendiri.
//  kv "bosp:ingat-peta:<TP>:<sem>" (ruang "*"): { batas:"YYYY-MM-DD", tpl:{jenis:teks}, g_<guruId>:{t,o,n} } — catatan pengingat dilihat bersama.
//  Isi pesan WA selalu bahasa Indonesia (dibaca guru), tidak mengikuti bahasa layar.
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["pguTab", "Guru", "Teachers", "المعلمون"], ["pguSusun", "Susun Peta", "Build Map", "إعداد الخريطة"], ["pguPantau", "Pantauan", "Monitoring", "المتابعة"], ["pguTampil", "Tampilan pantauan", "Monitoring view", "عرض المتابعة"], ["pguJenjang", "Jenjang", "Level", "المرحلة"],
  ["pguMenu", "Pantauan Guru: Peta Mengajar", "Teacher Monitor: Teaching Maps", "متابعة المعلمين: خرائط التدريس"], ["pguMuat", "Memuat jadwal dan peta…", "Loading schedule and maps…", "جارٍ تحميل الجدول والخرائط…"],
  ["pguGanjil", "Ganjil", "Odd", "الأول"], ["pguGenap", "Genap", "Even", "الثاني"], ["pguSem", "Semester", "Semester", "الفصل"], ["pguTh", "Tahun pelajaran", "School year", "العام الدراسي"],
  ["pguBelum", "Belum membuat", "Not started", "لم يبدأ"], ["pguProses", "Belum selesai", "In progress", "قيد الإعداد"], ["pguSudah", "Sudah diajukan", "Submitted", "تم التقديم"], ["pguPersen", "Peta diajukan", "Maps submitted", "الخرائط المقدمة"],
  ["pguKBelum", "Belum satu pun peta", "No maps yet", "لا توجد أي خريطة"], ["pguKProses", "Masih ada yang kurang", "Some still missing", "ما زال بعضها ناقصًا"], ["pguKSudah", "Semua mapelnya lengkap", "All subjects complete", "كل المواد مكتملة"], ["pguKPersen", "{0} dari {1} peta", "{0} of {1} maps", "{0} من {1} خريطة"],
  ["pguSemua", "Semua guru", "All teachers", "كل المعلمين"], ["pguNGuru", "{0} guru", "{0} teachers", "المعلمون: {0}"], ["pguCari", "Cari nama guru atau mapel", "Search teacher or subject", "ابحث باسم المعلم أو المادة"], ["pguLihatSemua", "Lihat semua", "Show all", "عرض الكل"],
  ["pguAju", "{0} dari {1} diajukan", "{0} of {1} submitted", "قُدّم {0} من {1}"], ["pguIngat", "Diingatkan {0}, {1}", "Reminded {0}, {1}", "ذُكِّر {0}، {1}"], ["pguIngatN", "Diingatkan {0}× terakhir {1}", "Reminded {0}×, last {1}", "ذُكِّر {0} مرات، آخرها {1}"], ["pguBelumIngat", "Belum diingatkan", "Not reminded yet", "لم يُذكَّر بعد"],
  ["pguWa", "Kirim WhatsApp ke {0}", "WhatsApp {0}", "مراسلة {0} عبر واتساب"], ["pguLihat", "Lihat peta {0}", "View {0}'s maps", "عرض خرائط {0}"], ["pguNoWa", "Nomor WA belum ada", "No WhatsApp number", "لا يوجد رقم واتساب"], ["pguNoWaK", "Lengkapi nomornya di Data Guru, atau salin pesannya.", "Add the number in Teacher Data, or copy the message.", "أضف الرقم في بيانات المعلمين، أو انسخ الرسالة."],
  ["pguIngatkan", "Ingatkan", "Remind", "تذكير"], ["pguIngatkanN", "Ingatkan {0} guru", "Remind {0} teachers", "تذكير المعلمين ({0})"], ["pguKelola", "Kelola", "Manage", "إدارة"],
  ["pguTakAda", "Tidak ada guru yang cocok", "No matching teachers", "لا يوجد معلم مطابق"], ["pguTakAdaK", "Ubah kata pencarian atau pilih kelompok lain.", "Change the search or choose another group.", "غيّر كلمة البحث أو اختر مجموعة أخرى."], ["pguKosong", "Belum ada jadwal pelajaran", "No class schedule yet", "لا يوجد جدول دراسي بعد"], ["pguKosongK", "Daftar guru muncul setelah Jadwal Pelajaran jenjang ini diisi.", "Teachers appear once this level's class schedule is filled in.", "يظهر المعلمون بعد ملء الجدول الدراسي لهذه المرحلة."],
  ["pguGagal", "Data pantauan gagal dimuat", "Couldn't load monitoring data", "تعذّر تحميل بيانات المتابعة"], ["pguCoba", "Coba lagi", "Try again", "إعادة المحاولة"],
  ["pguDin", "{0} guru hanya mengajar mapel diniyah: belum ditagih, menunggu kitabnya.", "{0} teachers only teach religious subjects: not due yet, awaiting the books.", "معلمو المواد الشرعية فقط ({0}): غير مطالبين حاليًا بانتظار الكتب."],
  ["pguS_kosong", "Belum dibuat", "Not created", "لم تُعدّ"], ["pguS_draf", "Masih draf", "Draft", "مسودة"], ["pguS_kembali", "Perlu diperbaiki", "Needs revision", "تحتاج إلى تعديل"], ["pguS_usulan", "Menunggu diperiksa", "Awaiting review", "بانتظار المراجعة"], ["pguS_diperiksa", "Menunggu pengesahan", "Awaiting approval", "بانتظار الاعتماد"], ["pguS_disahkan", "Disahkan", "Approved", "معتمدة"],
  ["pguBuka", "Buka", "Open", "فتح"], ["pguTutup", "Tutup", "Close", "إغلاق"], ["pguKelas", "Kelas", "Class", "الصف"],
  ["pguJudulWa", "Pesan WhatsApp", "WhatsApp Message", "رسالة واتساب"], ["pguTpl", "Templat", "Template", "القالب"], ["pguIsi", "Isi pesan (boleh diubah)", "Message (editable)", "نص الرسالة (قابل للتعديل)"], ["pguKirim", "Buka WhatsApp", "Open WhatsApp", "فتح واتساب"], ["pguSalin", "Salin", "Copy", "نسخ"], ["pguTersalin", "Pesan tersalin", "Message copied", "تم نسخ الرسالة"], ["pguLewati", "Lewati", "Skip", "تخطٍّ"], ["pguKe", "Guru {0} dari {1}", "Teacher {0} of {1}", "المعلم {0} من {1}"], ["pguHabis", "Semua guru di daftar ini sudah dibuka pesannya", "Every teacher on this list has been messaged", "فُتحت الرسائل لكل المعلمين في هذه القائمة"], ["pguCatatG", "Pesan terbuka, tetapi catatan pengingat gagal disimpan", "Message opened, but the reminder note was not saved", "فُتحت الرسالة، لكن تعذّر حفظ سجل التذكير"],
  ["pguT_belum", "Belum membuat", "Not started", "لم يبدأ"], ["pguT_proses", "Belum selesai", "In progress", "قيد الإعداد"], ["pguT_kembali", "Perlu diperbaiki", "Needs revision", "تحتاج إلى تعديل"], ["pguT_sudah", "Ucapan terima kasih", "Thank you", "رسالة شكر"], ["pguT_grup", "Pengumuman grup", "Group announcement", "إعلان للمجموعة"],
  ["pguNomor", "Lengkapi nomor WA guru", "Complete teachers' WhatsApp numbers", "استكمال أرقام واتساب المعلمين"], ["pguNomorK", "{0} guru belum punya nomor", "{0} teachers have no number", "بدون رقم: {0}"], ["pguNomorB", "Lengkapi {0} nomor WA", "Add {0} WhatsApp numbers", "أضف أرقام واتساب ({0})"], ["pguMinta", "Pesan minta nomor ke grup", "Ask for numbers in the group", "طلب الأرقام في المجموعة"], ["pguMintaK", "Guru membalas dengan nama dan nomornya", "Teachers reply with name and number", "يرد المعلمون بالاسم والرقم"],
  ["pguTempel", "Tempel balasan dari grup (nama dan nomor)", "Paste the group replies (name and number)", "ألصق ردود المجموعة (الاسم والرقم)"], ["pguCocokkan", "Cocokkan", "Match", "مطابقة"], ["pguCocokN", "{0} nomor terisi. Periksa dulu sebelum menyimpan.", "{0} numbers filled in. Check them before saving.", "مُلئت الأرقام: {0}. راجعها قبل الحفظ."], ["pguTakCocok", "Tidak cocok dengan nama mana pun: {0}", "Didn't match any name: {0}", "لم تطابق أي اسم: {0}"], ["pguPeriksa", "Periksa: ditulis \"{0}\"", "Check: written as \"{0}\"", "تحقّق: كُتب \"{0}\""],
  ["pguNoSalah", "Nomor {0} belum benar", "The number for {0} is not valid", "رقم {0} غير صحيح"], ["pguNoGanda", "Nomor {0} sama dengan milik {1}", "The number for {0} is the same as {1}'s", "رقم {0} مطابق لرقم {1}"], ["pguNoAda", "Belum ada nomor yang diisi", "No numbers entered yet", "لم يُدخل أي رقم بعد"], ["pguNoSimpan", "{0} nomor tersimpan di Data Guru", "{0} numbers saved to Teacher Data", "حُفظت الأرقام في بيانات المعلمين: {0}"], ["pguNoGagal", "Belum tersimpan: {0}", "Not saved: {0}", "لم تُحفظ: {0}"], ["pguSimpanNo", "Simpan nomor", "Save numbers", "حفظ الأرقام"],
  ["pguKelolaJ", "Kelola Pantauan", "Manage Monitoring", "إدارة المتابعة"], ["pguGrup", "Pesan untuk grup WA", "Message for the WA group", "رسالة لمجموعة واتساب"], ["pguGrupK", "Daftar nama yang belum selesai, siap dikirim", "Names still outstanding, ready to send", "أسماء من لم يكملوا، جاهزة للإرسال"], ["pguAturT", "Ubah templat pesan", "Edit message templates", "تعديل قوالب الرسائل"], ["pguAturTK", "Berlaku untuk semua penyelenggara", "Shared by all coordinators", "مشتركة بين جميع المشرفين"],
  ["pguBatas", "Batas pengajuan", "Submission deadline", "آخر موعد للتقديم"], ["pguBatasK", "Dipakai di semua pesan", "Used in every message", "يُستخدم في كل الرسائل"], ["pguTanda", "Kata dalam kurung kurawal diganti otomatis: {0}", "Words in braces are filled in automatically: {0}", "تُملأ الكلمات بين الأقواس تلقائيًا: {0}"], ["pguAsal", "Kembalikan ke bawaan", "Restore default", "استعادة الأصل"], ["pguSimpan", "Simpan", "Save", "حفظ"], ["pguTersimpan", "Tersimpan", "Saved", "تم الحفظ"], ["pguGagalS", "Gagal menyimpan: {0}", "Could not save: {0}", "تعذّر الحفظ: {0}"], ["pguKosongT", "Isi pesannya dulu", "Write the message first", "اكتب الرسالة أولًا"], ["pguCetak", "Cetak Buku Kurikulum", "Print Curriculum Book", "طباعة كتاب المنهج"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const PGU = { kunci: "", d: {}, wa: {}, galat: false, saring: "", cari: "", antre: null, dalam: "" };
const PGU_ST = { kosong: "bd-no", draf: "bd-jr", kembali: "bd-no", usulan: "bd-ok", diperiksa: "bd-ok", disahkan: "bd-ok" };
const PGU_KLS = { belum: ["pguBelum", "bd-no"], proses: ["pguProses", "bd-jr"], sudah: ["pguSudah", "bd-ok"] };
const PGU_SALAM = "Assalamu'alaikum warahmatullahi wabarakatuh.\n\n", PGU_CARA = "Caranya:\n1. Buka {tautan}\n2. Masuk ke *Silabus & Prosem*, lalu *Peta Mengajar*\n3. Pilih mapel dan kelas, cocokkan materinya dengan buku\n4. Tekan *Susun Otomatis*, lalu *Ajukan ke Penyelenggara*\n\n";
const PGU_TPL = {
  belum: `${PGU_SALAM}Ustadz/Ustadzah *{nama}*, kami mengingatkan Peta Mengajar semester {semester} di {jenjang} yang belum dibuat:\n{daftar}\n\nMohon diajukan paling lambat *{batas}*. Drafnya sudah disiapkan di aplikasi, tinggal dipilih sesuai buku.\n\n${PGU_CARA}Bila ada kendala, silakan balas pesan ini. Jazakumullahu khairan.`,
  proses: `${PGU_SALAM}Ustadz/Ustadzah *{nama}*, terima kasih sudah mulai menyusun Peta Mengajar semester {semester} di {jenjang}. Yang masih perlu diselesaikan:\n{daftar}\n\nMohon dilengkapi lalu tekan *Ajukan ke Penyelenggara* paling lambat *{batas}*.\n\nBuka: {tautan}\n\nBila ada kendala, silakan balas pesan ini. Jazakumullahu khairan.`,
  kembali: `${PGU_SALAM}Ustadz/Ustadzah *{nama}*, Peta Mengajar berikut sudah kami periksa dan perlu diperbaiki:\n{daftar}\n\nMohon diperbaiki lalu diajukan lagi paling lambat *{batas}*.\n\nBuka: {tautan}\n\nJazakumullahu khairan.`,
  sudah: `${PGU_SALAM}Ustadz/Ustadzah *{nama}*, Peta Mengajar semester {semester} di {jenjang} sudah kami terima:\n{daftar}\n\nTerima kasih atas kerja samanya. Saat mengajar nanti, materinya muncul otomatis di jurnal. Jazakumullahu khairan.`,
  grup: `${PGU_SALAM}Bapak dan Ibu guru {jenjang}, berikut yang belum menyelesaikan *Peta Mengajar* semester {semester}:\n\n{daftar}\n\nMohon diajukan paling lambat *{batas}*.\n\n${PGU_CARA}Yang sudah mengajukan, kami ucapkan terima kasih. Jazakumullahu khairan.`,
};
const PGU_TANDA = ["nama", "jenjang", "semester", "daftar", "batas", "tautan"];

const _pguKunci = () => `bosp:ingat-peta:${PA.th}:${PA.sem}`;
const _pguBoleh = () => _paPimpinan() && !STATE.modeLihat;
const _pguSem = () => `${t(PA.sem === "ganjil" ? "pguGanjil" : "pguGenap")} ${PA.th}`;
const _pguNamaKls = (id) => String(_paKelas(id).nama_kelas || "").replace(/^kelas\s*/i, "");
const _pguJam = (t0) => new Date(t0).toLocaleString(brLokal(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" });
function _pguBatas() { // tanggal yang sudah lewat tidak dipakai di pesan baru: mundur ke tiga hari lagi
  const a = PGU.d.batas || (PA.th === "2026/2027" && PA.sem === "genap" ? "2027-01-03" : ""), ini = tanggalISO();
  if (a >= ini) return a; const d = new Date(ini + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 3); return d.toISOString().slice(0, 10);
}
const _pguBatasTeks = () => new Date(_pguBatas() + "T00:00:00Z").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace("Minggu", "Ahad");

// ── Data ──
async function pguMuat() { // nomor WA & catatan pengingat; dipanggil _paMuat saat pantauan dibuka
  const kunci = _pguKunci(); PGU.galat = false;
  const [g, k] = await Promise.all([supaSemua.from("guru").select("id,nama,no_wa,status_aktif,ruang,ruang_nonaktif"), supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", kunci).eq("ruang_id", "*").maybeSingle()]);
  PGU.wa = Object.fromEntries(_paData(g).map((x) => [x.id, x])); if (k.error) throw k.error;
  PGU.d = (k.data && k.data.nilai) || {}; PGU.kunci = kunci;
}
function _pguDaftar() {
  const o = new Map(), din = new Set();
  _paPasangan().forEach((x) => {
    const p = (PA.peta[x.k] || {})[x.m], st = _paStatus(p), tagih = st !== "kosong" || _paBagian(_paMapel(x.m), _paTingkat(_paKelas(x.k).nama_kelas)).length > 0;
    x.g.forEach((id) => {
      if (!id || !_paGuru(id) || (PGU.wa[id] && PGU.wa[id].status_aktif === false)) return; if (!tagih) { din.add(id); return; }
      if (!o.has(id)) o.set(id, { id, nama: _paGuru(id), p: [] }); o.get(id).p.push({ k: x.k, m: x.m, st, mapel: _paMapel(x.m).nama_mapel || "?", kls: _pguNamaKls(x.k), cat: (p && p.catatan) || "" });
    });
  });
  const d = [...o.values()].map((x) => {
    const aju = x.p.filter((y) => PGU_ST[y.st] === "bd-ok").length, kosong = x.p.every((y) => y.st === "kosong");
    return { ...x, aju, grup: aju === x.p.length ? "sudah" : kosong ? "belum" : "proses", log: PGU.d["g_" + x.id] || null, wa: normalisasiNomorWa((PGU.wa[x.id] || {}).no_wa) };
  }), U = ["belum", "proses", "sudah"];
  d.sort((a, b) => U.indexOf(a.grup) - U.indexOf(b.grup) || a.nama.localeCompare(b.nama, "id"));
  return { d, din: [...din].filter((id) => !o.has(id)).map(_paGuru).filter(Boolean).sort() };
}
// mapel yang sama digabung: [{ mapel, st, kls:[..] }]
function _pguGabung(p) { const o = new Map(); p.forEach((x) => { const k = x.mapel + "|" + x.st; if (!o.has(k)) o.set(k, { mapel: x.mapel, st: x.st, kls: [], cat: [] }); const y = o.get(k); if (!y.kls.includes(x.kls)) y.kls.push(x.kls); if (x.cat) y.cat.push(x.cat); }); return [...o.values()]; }

// ── Gambar: seluruh halaman pantauan (Guru, Realisasi, Rencana) ──
function pguTampil(v) {
  const kini = prlPantauMode(), U = ["guru", "realisasi", "rencana"]; if (v === kini) return;
  const jalan = () => { PA.pantau = v; const a = () => [document.getElementById("pgu-isi")]; gkGeser(a, () => _paGambar(), Math.sign(U.indexOf(v) - U.indexOf(kini))); };
  if (v === "guru" || PGU.dalam === `${PA.ruang}|${_pguKunci()}`) return jalan();
  const w = document.getElementById("pgu-isi"); if (w) w.setAttribute("aria-busy", "true"); // jurnal satu semester baru diambil saat dibutuhkan
  const kunci = `${PA.ruang}|${_pguKunci()}`; _paMuatPantau().then(() => { if (kunci !== `${PA.ruang}|${_pguKunci()}`) return; PGU.dalam = kunci; jalan(); }).catch((e) => { if (w) w.removeAttribute("aria-busy"); toast(t("pguGagal") + ": " + (e.message || e), "err"); _paGambar(); });
}
function pguGambar(w) {
  document.querySelectorAll(".pgu").forEach((x) => { if (!w.contains(x)) x.remove(); }); // sisa halaman ruang lain: id-nya sama
  if (PA.memuat && w.querySelector("#pgu-isi")) { w.querySelector("#pgu-isi").setAttribute("aria-busy", "true"); return; }
  const v = prlPantauMode(), D = v === "guru" && !PA.memuat && !PGU.galat ? _pguDaftar() : null, sisa = D ? D.d.filter((x) => x.grup !== "sudah").length : 0;
  const isi = PA.memuat ? `<section class="bd-kt3 bd-k12">${loadingHTML(t("pguMuat"))}</section>` : v !== "guru" ? `<div class="pa pa-${PA.ruang} pgu-dalam">${_paHtmlPantau()}</div>`
    : PGU.galat ? `<section class="bd-kt3 bd-k12 ab-kosong">${_abImg("papan")}<b>${t("pguGagal")}</b><button type="button" class="btn btn-accent" onclick="_paMuat()">${t("pguCoba")}</button></section>` : _pguHtml(D);
  w.innerHTML = `<div class="pgu"><div class="nh-bar nh-papan pgu-bar">
      <div class="bd-pl pgu-pl" role="group" aria-label="${t("pguTampil")}">${PA.pengelola ? "" : `<button type="button" aria-pressed="false" onclick="paPilih('mode','daftar')">${t("pguSusun")}</button>`}${[["guru", "pguTab"], ["realisasi", "prlTab"], ["rencana", "prlRencana"]].map(([k, n]) => `<button type="button" aria-pressed="${k === v}" onclick="pguTampil('${k}')">${t(n)}</button>`).join("")}</div>
      ${PA.pengelola || _paPeny() || _paKepala() ? `<label class="nh-f"><select class="input" aria-label="${t("pguJenjang")}" onchange="paPilih('ruang',this.value)">${Object.entries(PA_RUANG).map(([k, r]) => `<option value="${k}" ${k === PA.ruang ? "selected" : ""}>${_paE(r.nama)}</option>`).join("")}</select></label>` : ""}
      <div class="nh-aksi"><button type="button" class="nh-kaca nh-prd" onclick="pguKelola()"><small>${t("pguKelola")}</small><b>${_pguSem()}</b></button>${sisa && _pguBoleh() ? `<button type="button" class="bd-t3 em" onclick="pguAntre()">${brT("pguIngatkanN", sisa)}</button>` : ""}</div></div>
    <div id="pgu-isi" class="${v === "guru" || PA.memuat ? "bd" : ""}">${isi}</div></div>`;
}
function _pguHtml({ d, din }) {
  if (!d.length) return `<section class="bd-kt3 bd-k12 ab-kosong">${_abImg("kalender")}<b>${t("pguKosong")}</b><p>${t("pguKosongK")}</p></section>`;
  const n = (g) => d.filter((x) => x.grup === g).length, aju = d.reduce((a, x) => a + x.aju, 0), semua = d.reduce((a, x) => a + x.p.length, 0);
  const ubin = (g, gb, l, k) => `<button type="button" class="bd-an od-krg" aria-pressed="${PGU.saring === g}" onclick="pguSaring('${g}')"><span class="bd-ik3">${_abImg(gb)}</span><span><span class="bd-l">${t(l)}</span><span class="bd-a">${n(g)}</span><span class="bd-k">${t(k)}</span></span></button>`;
  return `<section class="bd-kt3 bd-k12 od-rk">${ubin("belum", "lonceng", "pguBelum", "pguKBelum")}${ubin("proses", "jurnal", "pguProses", "pguKProses")}${ubin("sudah", "medali", "pguSudah", "pguKSudah")}
      <div class="bd-an"><span class="bd-ik3">${_abImg("papan")}</span><span><span class="bd-l">${t("pguPersen")}</span><span class="bd-a"><span data-angka>${semua ? Math.round((aju / semua) * 100) : 0}</span>%</span><span class="bd-k">${brT("pguKPersen", aju, semua)}</span></span></div></section>
    <section class="bd-kt3 bd-k12"><div class="bd-hd pgu-hd"><h2 id="pgu-jd"></h2><input type="search" class="input jp-cari" placeholder="${t("pguCari")}" aria-label="${t("pguCari")}" value="${_paE(PGU.cari)}" oninput="PGU.cari=this.value;_pguIsi()"></div>${_pguBolehNo() && _pguTanpaNo().length ? `<button type="button" class="btn btn-outline pgu-nb" onclick="pguNomor()">${brT("pguNomorB", _pguTanpaNo().length)}</button>` : ""}<div id="pgu-daftar">${_pguKartu(d)}</div>
      ${din.length ? `<details class="pgu-din"><summary>${brT("pguDin", din.length)}</summary><p>${din.map(_paE).join(", ")}</p></details>` : ""}</section>`;
}
function _pguCocok(d) { const q = PGU.cari.trim().toLowerCase(); return d.filter((x) => (!PGU.saring || x.grup === PGU.saring) && (!q || (x.nama + " " + x.p.map((y) => y.mapel).join(" ")).toLowerCase().includes(q))); }
function _pguKartu(semua) {
  const d = _pguCocok(semua), jd = `${t(PGU.saring ? PGU_KLS[PGU.saring][0] : "pguSemua")} · ${brT("pguNGuru", d.length)}`; requestAnimationFrame(() => { const h = document.getElementById("pgu-jd"); if (h) h.textContent = jd; });
  if (!d.length) return `<div class="ab-kosong"><b>${t("pguTakAda")}</b><p>${t("pguTakAdaK")}</p><button type="button" class="btn btn-outline" onclick="pguSemua()">${t("pguLihatSemua")}</button></div>`;
  return `<div class="od-kisi pgu-ks">${d.map((x) => { const [l, w] = PGU_KLS[x.grup], id = _paE(x.id);
    return `<article class="od-or"><button type="button" class="od-isi" onclick="pguLihat('${id}')" aria-label="${_paE(brT("pguLihat", x.nama))}"><span class="od-ft" aria-hidden="true">${_paE(_inisial(x.nama))}</span><span class="od-tk"><b>${_paE(x.nama)}</b><span class="pgu-st"><span class="bd-cp ${w}">${t(l)}</span><small>${brT("pguAju", x.aju, x.p.length)}</small></span>
        <span class="od-cap">${_pguGabung(x.p).map((y) => `<i class="pgu-m ${PGU_ST[y.st]}" title="${t("pguS_" + y.st)}">${PGU_ST[y.st] === "bd-ok" ? "✓ " : ""}${_paE(y.mapel)} ${_paE(y.kls.join(", "))}</i>`).join("")}</span>${x.log ? `<em>${x.log.n > 1 ? brT("pguIngatN", x.log.n, _pguJam(x.log.t)) : brT("pguIngat", _pguJam(x.log.t), _paE(x.log.o || ""))}</em>` : x.grup !== "sudah" ? `<em>${t("pguBelumIngat")}</em>` : ""}</span></button>
      ${_pguBoleh() ? `<button type="button" class="od-wa${x.wa.valid ? "" : " pgu-no"}" onclick="pguPesan('${id}')" aria-label="${_paE(x.wa.valid ? brT("pguWa", x.nama) : `${x.nama}: ${t("pguNoWa")}`)}" title="${_paE(x.wa.valid ? t("pguIngatkan") : t("pguNoWa"))}">${_odIk("wa")}</button>` : ""}</article>`; }).join("")}</div>`;
}
function _pguIsi() { const e = document.getElementById("pgu-daftar"); if (e) e.innerHTML = _pguKartu(_pguDaftar().d); }
function pguSaring(g) {
  const U = ["", "belum", "proses", "sudah"], lama = PGU.saring; PGU.saring = lama === g ? "" : g;
  document.querySelectorAll(".pgu .od-krg").forEach((b, i) => b.setAttribute("aria-pressed", U[i + 1] === PGU.saring));
  gkGeser(() => [document.getElementById("pgu-daftar")], _pguIsi, Math.sign(U.indexOf(PGU.saring) - U.indexOf(lama)));
}
function pguSemua() { PGU.saring = ""; PGU.cari = ""; _paGambar(); }
function pguLihat(id) {
  const x = _pguDaftar().d.find((y) => y.id === id); if (!x) return;
  openModal(`<div class="pgu-jn"><div class="od-kp"><span class="od-ft od-bs" aria-hidden="true">${_paE(_inisial(x.nama))}</span><div><h3>${_paE(x.nama)}</h3><small>${brT("pguAju", x.aju, x.p.length)} · ${_pguSem()}</small></div></div>
    <ul class="pgu-ls">${x.p.map((y) => `<li><span><b>${_paE(y.mapel)}</b><small>${t("pguKelas")} ${_paE(y.kls)}${y.st === "kembali" && y.cat ? ` · ${_paE(y.cat)}` : ""}</small></span><span class="bd-cp ${PGU_ST[y.st]}">${t("pguS_" + y.st)}</span>${y.st !== "kosong" ? `<button type="button" class="btn btn-outline btn-sm" onclick="closeModal();paTinjau('${_paE(y.k)}','${_paE(y.m)}')">${t("pguBuka")}</button>` : ""}</li>`).join("")}</ul>
    <div class="pgu-ak">${_pguBoleh() ? `<button type="button" class="btn btn-wa" onclick="pguPesan('${_paE(id)}')">${_odIk("wa")} WhatsApp</button>` : ""}<button type="button" class="btn btn-outline" onclick="closeModal()">${t("pguTutup")}</button></div></div>`);
}

// ── Pesan WhatsApp ──
const _pguTpl = (j) => (PGU.d.tpl && PGU.d.tpl[j]) || PGU_TPL[j];
const _pguJenis = (x) => (x.grup === "proses" && x.p.some((y) => y.st === "kembali") && !x.p.some((y) => ["kosong", "draf"].includes(y.st)) ? "kembali" : x.grup);
function _pguTeks(j, x, d) {
  const ket = { kosong: "belum dibuat", draf: "masih draf, belum diajukan", kembali: "perlu diperbaiki" };
  const p = x ? x.p.filter((y) => (j === "sudah" ? PGU_ST[y.st] === "bd-ok" : j === "kembali" ? y.st === "kembali" : PGU_ST[y.st] !== "bd-ok")) : [], baris = _pguGabung(p.length || !x ? p : x.p).map((y) => `- ${y.mapel}, kelas ${y.kls.join(", ")}${j === "proses" && ket[y.st] ? ` (${ket[y.st]})` : ""}${j === "kembali" && y.cat.length ? `: ${[...new Set(y.cat)].join("; ")}` : ""}`);
  const grup = () => [["belum", "Belum membuat"], ["proses", "Belum selesai"]].map(([g, n]) => [n, d.filter((y) => y.grup === g)]).filter(([, a]) => a.length).map(([n, a]) => `*${n} (${a.length})*\n${a.map((y, i) => `${i + 1}. ${y.nama}: ${[...new Set(y.p.filter((z) => PGU_ST[z.st] !== "bd-ok").map((z) => z.mapel))].join(", ")}`).join("\n")}`).join("\n\n");
  const isi = { nama: x ? x.nama : "", jenjang: (PA_RUANG[PA.ruang] || {}).nama || "", semester: `${PA.sem === "ganjil" ? "Ganjil" : "Genap"} ${PA.th}`, daftar: j === "grup" ? grup() : baris.join("\n"), batas: _pguBatasTeks(), tautan: "https://pkbm.al-umm.or.id" };
  return _pguTpl(j).replace(/\{(\w+)\}/g, (a, k) => (k in isi ? isi[k] : a));
}
function pguAntre() { const a = _pguDaftar().d.filter((x) => x.grup !== "sudah").sort((x, y) => ((x.log || {}).t || 0) - ((y.log || {}).t || 0)); if (!a.length) return; PGU.antre = { id: a.map((x) => x.id), i: 0 }; _pguJendela(a[0].id); } // yang paling lama tidak diingatkan lebih dulu
function pguPesan(id) { PGU.antre = null; _pguJendela(id); }
function _pguJendela(id) {
  if (!_pguBoleh()) return; const x = _pguDaftar().d.find((y) => y.id === id); if (!x) return; const A = PGU.antre, j = _pguJenis(x);
  openModal(`<div class="pgu-jn"><div class="od-kp"><span class="od-ft" aria-hidden="true">${_paE(_inisial(x.nama))}</span><div><h3>${_paE(x.nama)}</h3><small>${A ? brT("pguKe", A.i + 1, A.id.length) + " · " : ""}${x.wa.valid ? `<bdi dir="ltr">+${_paE(x.wa.nomor)}</bdi>` : t("pguNoWa")}${x.log ? ` · ${brT("pguIngat", _pguJam(x.log.t), _paE(x.log.o || ""))}` : ""}</small></div></div>
    ${x.wa.valid ? "" : `<p class="pgu-ktr">${t("pguNoWaK")}</p>`}
    <div class="field"><label class="form-label" for="pgu-j">${t("pguTpl")}</label><select id="pgu-j" class="input" onchange="qs('pgu-teks').value=_pguTeks(this.value,_pguDaftar().d.find((y)=>y.id==='${_paE(id)}'))">${["belum", "proses", "kembali", "sudah"].map((k) => `<option value="${k}" ${k === j ? "selected" : ""}>${t("pguT_" + k)}</option>`).join("")}</select></div>
    <div class="field"><label class="form-label" for="pgu-teks">${t("pguIsi")}</label><textarea id="pgu-teks" class="input" dir="ltr" rows="12">${_paE(_pguTeks(j, x))}</textarea></div>
    <div class="pgu-ak">${x.wa.valid ? `<button type="button" class="btn btn-wa" onclick="pguKirim('${_paE(id)}')">${_odIk("wa")} ${t("pguKirim")}</button>` : ""}<button type="button" class="btn btn-outline" onclick="pguSalin()">${t("pguSalin")}</button>${A ? `<button type="button" class="btn btn-ghost" onclick="_pguLanjut()">${t("pguLewati")}</button>` : ""}</div></div>`);
}
const _pguBukaWa = (nomor, teks) => window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`, "_blank", "noopener");
async function pguSalin() { const e = qs("pgu-teks"); try { await navigator.clipboard.writeText(e.value); } catch (x) { e.select(); document.execCommand("copy"); } toast(t("pguTersalin"), "ok"); }
function _pguLanjut() { const A = PGU.antre; if (A && ++A.i < A.id.length) return _pguJendela(A.id[A.i]); PGU.antre = null; closeModal(); if (A) toast(t("pguHabis"), "ok"); }
function pguKirim(id) {
  if (!_pguBoleh()) return; const x = _pguDaftar().d.find((y) => y.id === id), teks = qs("pgu-teks").value.trim(); if (!x || !x.wa.valid) return; if (!teks) return toast(t("pguKosongT"), "warn");
  _pguBukaWa(x.wa.nomor, teks); // langsung dari ketukan, supaya tidak diblokir peramban
  if (qs("pgu-j").value !== "sudah") _pguSimpan({ ["g_" + id]: { t: Date.now(), o: String(STATE.guruNama || "").split(",")[0], n: ((x.log || {}).n || 0) + 1 } }).then(_pguIsi).catch((e) => { console.warn("Catatan pengingat:", e); toast(t("pguCatatG"), "warn"); });
  if (PGU.antre) _pguLanjut(); else closeModal();
}
async function _pguSimpan(pot) { const k = _pguKunci(), n = await _bspGabungUmum(k, pot); if (k !== _pguKunci()) return; PGU.d = n && typeof n === "object" && !Array.isArray(n) && Object.keys(n).length ? n : { ...PGU.d, ...pot }; }

// ── Kelola: semester, batas, pesan grup, templat ──
function pguKelola() {
  const [y] = PA.th.split("/").map(Number), b = _pguBoleh(), guru = prlPantauMode() === "guru" && !PA.memuat && !PGU.galat;
  const baris = (f, a, k) => `<button type="button" class="pgu-br" onclick="${f}"><span><b>${t(a)}</b><small>${t(k)}</small></span></button>`;
  openModal(`<div class="pgu-jn"><h3>${t("pguKelolaJ")}</h3><div class="pgu-2"><div class="field"><label class="form-label" for="pgu-th">${t("pguTh")}</label><select id="pgu-th" class="input" onchange="closeModal();paPilih('th',this.value)">${[y - 1, y, y + 1].map((n) => `<option ${n === y ? "selected" : ""}>${n}/${n + 1}</option>`).join("")}</select></div>
      <div class="field"><label class="form-label" for="pgu-sm">${t("pguSem")}</label><select id="pgu-sm" class="input" onchange="closeModal();paPilih('sem',this.value)">${[["ganjil", "pguGanjil"], ["genap", "pguGenap"]].map(([k, n]) => `<option value="${k}" ${k === PA.sem ? "selected" : ""}>${t(n)}</option>`).join("")}</select></div></div>
    ${guru && b ? `<div class="field"><label class="form-label" for="pgu-bt">${t("pguBatas")}</label><input id="pgu-bt" class="input" type="date" value="${_pguBatas()}" onchange="pguSetBatas(this.value)"><small>${t("pguBatasK")}</small></div>${baris("pguGrup()", "pguGrup", "pguGrupK")}${baris("pguTemplat('belum')", "pguAturT", "pguAturTK")}` : ""}${guru && _pguBolehNo() && _pguTanpaNo().length ? `<button type="button" class="pgu-br" onclick="pguNomor()"><span><b>${t("pguNomor")}</b><small>${brT("pguNomorK", _pguTanpaNo().length)}</small></span></button>` : ""}</div>`);
}
async function pguSetBatas(v) { if (!_pguBoleh() || !/^\d{4}-\d\d-\d\d$/.test(v)) return; try { await _pguSimpan({ batas: v }); toast(t("pguTersimpan"), "ok"); } catch (e) { toast(brT("pguGagalS", e.message || e), "err"); } }
function pguGrup() {
  const d = _pguDaftar().d; openModal(`<div class="pgu-jn"><h3>${t("pguGrup")}</h3><div class="field"><label class="form-label" for="pgu-teks">${t("pguIsi")}</label><textarea id="pgu-teks" class="input" dir="ltr" rows="15">${_paE(_pguTeks("grup", null, d))}</textarea></div>
    <div class="pgu-ak"><button type="button" class="btn btn-wa" onclick="_pguBukaWa('',qs('pgu-teks').value)">${_odIk("wa")} ${t("pguKirim")}</button><button type="button" class="btn btn-outline" onclick="pguSalin()">${t("pguSalin")}</button></div></div>`);
}
function pguTemplat(j) {
  openModal(`<div class="pgu-jn"><h3>${t("pguAturT")}</h3><div class="field"><label class="form-label" for="pgu-tj">${t("pguTpl")}</label><select id="pgu-tj" class="input" onchange="qs('pgu-tt').value=_pguTpl(this.value)">${Object.keys(PGU_TPL).map((k) => `<option value="${k}" ${k === j ? "selected" : ""}>${t("pguT_" + k)}</option>`).join("")}</select></div>
    <div class="field"><textarea id="pgu-tt" class="input" dir="ltr" rows="13" aria-label="${t("pguTpl")}">${_paE(_pguTpl(j))}</textarea><small>${brT("pguTanda", `<bdi dir="ltr">${PGU_TANDA.map((x) => `{${x}}`).join(" ")}</bdi>`)}</small></div>
    <div class="pgu-ak"><button type="button" class="btn btn-accent" onclick="pguSimpanTpl(this)">${t("pguSimpan")}</button><button type="button" class="btn btn-outline" onclick="qs('pgu-tt').value=PGU_TPL[qs('pgu-tj').value]">${t("pguAsal")}</button></div></div>`);
}
async function pguSimpanTpl(btn) {
  const j = qs("pgu-tj").value, v = qs("pgu-tt").value.trim(); if (!_pguBoleh()) return; if (!v) return toast(t("pguKosongT"), "warn"); btn.disabled = true;
  try { await _pguSimpan({ tpl: { ...(PGU.d.tpl || {}), [j]: v === PGU_TPL[j] ? "" : v } }); toast(t("pguTersimpan"), "ok"); } catch (e) { toast(brT("pguGagalS", e.message || e), "err"); } btn.disabled = false;
}

// ── Lengkapi nomor WA: semua guru aktif di jenjang ini yang nomornya kosong atau salah; hak sama dengan mengubah Data Guru ──
const _pguBolehNo = () => !STATE.modeLihat && (isAdmin() || (!_paLuar() && (adaAksesModul("data-guru") || isKepsekOrTU())));
const _pguTanpaNo = () => Object.values(PGU.wa).filter((g) => (g.ruang || []).includes(PA.ruang) && !(g.ruang_nonaktif || []).includes(PA.ruang) && g.status_aktif !== false && !normalisasiNomorWa(g.no_wa).valid).sort((a, b) => a.nama.localeCompare(b.nama, "id"));
const _pguKata = (s) => String(s || "").split(",")[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’`‘]/g, "").replace(/[^a-z]+/g, " ").trim().split(" ").filter((k) => k.length > 2 && !["ustadz", "ustadzah", "ustad", "ustadah", "ibu", "bapak", "nama", "nomor", "guru", "kak", "umi", "ummi", "wali", "kelas", "spd", "amd"].includes(k));
// "Nama 0812…" per baris, atau nama di baris atas nomornya → { isi:{id:{nomor,asli,ragu}}, sisa:[baris] }
function _pguCocokNo(teks, daftar) {
  const isi = {}, sisa = []; let atas = "";
  String(teks || "").split(/\n/).forEach((b) => {
    b = b.replace(/^\s*\[[^\]]*\]\s*/, "").replace(/^\s*\d{1,3}[.)]\s+/, "").trim(); const m = b.match(/(?:\+?\s*62|0)[\s.-]*8(?:[\s.-]*\d){7,11}(?!\d)|(?<!\d)8(?:[\s.-]*\d){8,11}(?!\d)/);
    if (!m) { if (b) atas = b; return; } const nama = b.replace(m[0], " ").replace(/[~:=|-]+/g, " ").trim(), asli = _pguKata(nama).length ? nama : atas, k = _pguKata(asli), n = normalisasiNomorWa(m[0]); atas = ""; if (!n.valid) return sisa.push(b);
    const s = daftar.map((g) => { const x = _pguKata(g.nama), kena = x.filter((y) => k.includes(y)).length; return { g, kena, penuh: kena === x.length }; }).filter((x) => x.kena).sort((x, y) => y.kena - x.kena || y.penuh - x.penuh);
    if (!s.length || (s[1] && s[1].kena === s[0].kena && s[1].penuh === s[0].penuh)) return sisa.push(b); // tidak ada, atau lebih dari satu yang mungkin
    isi[s[0].g.id] = { nomor: n.nomor, asli, ragu: !s[0].penuh };
  });
  return { isi, sisa };
}
function pguNomor() {
  if (!_pguBolehNo()) return; const d = _pguTanpaNo(); if (!d.length) return closeModal();
  openModal(`<div class="pgu-jn"><h3>${t("pguNomor")}</h3><button type="button" class="pgu-br" onclick="pguMinta()"><span><b>${t("pguMinta")}</b><small>${t("pguMintaK")}</small></span></button>
    <div class="field"><label class="form-label" for="pgu-tp">${t("pguTempel")}</label><textarea id="pgu-tp" class="input" dir="ltr" rows="3" placeholder="Fulanah 0812 3456 7890"></textarea></div><div class="pgu-ak"><button type="button" class="btn btn-outline" onclick="pguCocokkan()">${t("pguCocokkan")}</button></div><p class="pgu-ktr" id="pgu-ht" role="status" hidden></p>
    <div class="pgu-nl">${d.map((g) => `<label><span><b>${_paE(g.nama)}</b><small></small></span><input class="input" data-pgu-no="${_paE(g.id)}" inputmode="tel" dir="ltr" autocomplete="off" placeholder="08…" value="${_paE(g.no_wa || "")}"></label>`).join("")}</div>
    <div class="pgu-ak"><button type="button" class="btn btn-accent" onclick="pguSimpanNo(this)">${t("pguSimpanNo")}</button></div></div>`);
}
function pguCocokkan() {
  const { isi, sisa } = _pguCocokNo(qs("pgu-tp").value, _pguTanpaNo()), h = qs("pgu-ht"), n = Object.keys(isi).length;
  Object.entries(isi).forEach(([id, x]) => { const e = document.querySelector(`[data-pgu-no="${id}"]`); if (!e) return; e.value = x.nomor.replace(/^62/, "0"); e.parentElement.querySelector("small").textContent = x.ragu ? brT("pguPeriksa", x.asli) : ""; });
  h.hidden = false; h.textContent = brT("pguCocokN", n) + (sisa.length ? " " + brT("pguTakCocok", sisa.join("; ")) : "");
}
async function pguSimpanNo(btn) {
  if (!_pguBolehNo()) return; const isi = [];
  for (const e of document.querySelectorAll("[data-pgu-no]")) {
    const g = PGU.wa[e.dataset.pguNo], v = e.value.trim(); if (!g || !v || v === String(g.no_wa || "").trim()) continue; const n = normalisasiNomorWa(v);
    if (!n.valid) { e.focus(); return toast(brT("pguNoSalah", g.nama), "err"); }
    const sama = Object.values(PGU.wa).find((x) => x.id !== g.id && normalisasiNomorWa(x.no_wa).nomor === n.nomor) || (isi.find((x) => x.nomor === n.nomor) || {}).g; if (sama) { e.focus(); return toast(brT("pguNoGanda", g.nama, sama.nama), "err"); }
    isi.push({ g, nomor: n.nomor });
  }
  if (!isi.length) return toast(t("pguNoAda"), "warn"); btn.disabled = true;
  const hasil = await Promise.all(isi.map(async (x) => { // hanya bila nomornya belum diubah orang lain sejak dimuat
    try { let q = supaSemua.from("guru").update({ no_wa: x.nomor }).eq("id", x.g.id); q = x.g.no_wa == null ? q.is("no_wa", null) : q.eq("no_wa", x.g.no_wa); const r = await q.select("id"); if (r.error) throw r.error; if (!(r.data || []).length) return x.g.nama; } catch (e) { console.warn("Nomor WA:", e); return x.g.nama; }
    x.g.no_wa = x.nomor; const l = (LOOKUP.guruAll || []).find((y) => y.id === x.g.id); if (l) l.no_wa = x.nomor; return "";
  })), gagal = hasil.filter(Boolean), ok = isi.length - gagal.length;
  btn.disabled = false; if (ok) { _rgLog("guru-nomor-wa", { jenjang: PA.ruang, jumlah: ok }); toast(brT("pguNoSimpan", ok), "ok"); _paGambar(); }
  if (gagal.length) toast(brT("pguNoGagal", gagal.join(", ")), "err"); else closeModal();
}
function pguMinta() {
  const d = _pguTanpaNo(), teks = `${PGU_SALAM}Bapak dan Ibu guru ${(PA_RUANG[PA.ruang] || {}).nama || ""}, untuk melengkapi Data Guru, mohon yang namanya di bawah ini mengirimkan nomor WhatsApp aktif:\n\n${d.map((g, i) => `${i + 1}. ${g.nama}`).join("\n")}\n\nCukup balas dengan format:\n*Nama lengkap 08xxxxxxxxxx*\n\nBila tidak ingin mengirim di grup, silakan kirim langsung ke admin jenjang. Jazakumullahu khairan.`;
  openModal(`<div class="pgu-jn"><h3>${t("pguMinta")}</h3><div class="field"><label class="form-label" for="pgu-teks">${t("pguIsi")}</label><textarea id="pgu-teks" class="input" dir="ltr" rows="15">${_paE(teks)}</textarea></div>
    <div class="pgu-ak"><button type="button" class="btn btn-wa" onclick="_pguBukaWa('',qs('pgu-teks').value)">${_odIk("wa")} ${t("pguKirim")}</button><button type="button" class="btn btn-outline" onclick="pguSalin()">${t("pguSalin")}</button></div></div>`);
}

// ── Pintu masuk & bahasa ──
function pguBuka() {
  PA.pantau = "guru"; if (STATE.ruang === "Pg") return rgBukaPengelola("pg-peta");
  PA.mode = "pantau"; SILABUS_TAB_AKTIF = "peta"; showPage("silabus", "page-silabus", "menuSilabus");
}
(function () {
  if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR)) CF_FITUR.push({ get j() { return t("pguMenu"); }, i: "📋", get l() { return `${t("smM_pg-peta")} › ${t("pguTab")}`; }, k: "pantauan guru sudah belum membuat peta mengajar cp atp ingatkan wa whatsapp templat penyelenggara kepala pkbm teacher monitor", a: () => pguBuka(), s: () => STATE.ruang === "Pg" || isAdmin() || _atpPeny() || _spBoleh() });
  const segar = refreshCurrentPage; let bhs = STATE.lang;
  refreshCurrentPage = function () { // eslint-disable-line no-global-assign
    const h = segar.apply(this, arguments);
    if (bhs !== STATE.lang) { bhs = STATE.lang; if (PA.mode === "pantau" && !PA.ed && !PA.memuat && document.querySelector(".pgu")) _paGambar(); }
    return h;
  };
})();
