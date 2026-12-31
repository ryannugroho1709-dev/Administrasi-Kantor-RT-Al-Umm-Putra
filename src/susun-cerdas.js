// ============================================================
//  SUSUN JADWAL CERDAS: waktu dan batas tiap guru, jam khusus mapel, tempel waktu dari WA, kebiasaan dari jadwal sekarang,
//  pemeriksaan sebelum menyusun, dan jalan keluar bila belum muat. Awalan: sc. Dimuat sesudah susun-baru.js.
//  Draf "jadwal:susun": waktu { guru | "m:"+mapel : { hari: "x" | [dari,sampai] | [[dari,sampai],…] } }, batas { guru: { maks, hari } }.
//  Isi waktu = jam yang BISA; hari yang tidak ditulis berarti bebas. batas 0 atau kosong = tanpa batas.
// ============================================================
[
  ["scGuru", "Guru", "Teacher", "المعلم"], ["scMapel", "Mapel", "Subject", "المادة"], ["scKet", "Ketuk jam yang tidak bisa. Ketuk nama hari untuk sehari penuh.", "Tap periods that are unavailable. Tap a day name for the whole day.", "اضغط على الحصص غير المتاحة، أو على اسم اليوم لليوم كله."],
  ["scKetM", "Tentukan jam yang boleh dipakai mapel ini, misalnya PJOK hanya pagi.", "Choose the periods this subject may use, e.g. PE only in the morning.", "حدد الحصص المسموحة لهذه المادة، مثل التربية البدنية صباحًا فقط."],
  ["scBisa", "Bisa", "Available", "متاح"], ["scTdk", "Tidak bisa", "Unavailable", "غير متاح"], ["scLain", "Mengajar di jenjang lain", "Teaching in another level", "يدرّس في مرحلة أخرى"],
  ["scMuat", "Tugas {0} JP, waktunya cukup {1} JP", "{0} periods assigned, time for {1}", "التكليف {0} حصة والوقت يكفي {1}"], ["scMaks", "Paling banyak JP sehari", "Most periods a day", "أقصى حصص في اليوم"], ["scHari", "Paling banyak hari datang", "Most days at school", "أقصى أيام الحضور"], ["scBebas", "Bebas", "No limit", "بلا حد"],
  ["scUlang", "Bisa semua", "All available", "متاح كله"], ["scTempel", "Tempel dari WA", "Paste from WhatsApp", "لصق من واتساب"], ["scBiasa", "Baca dari jadwal sekarang", "Learn from the current schedule", "استنتاج من الجدول الحالي"],
  ["scTmpK", "Salin jawaban guru apa adanya, satu guru satu baris. Nama pendek boleh.", "Paste teachers’ replies as they are, one per line. Short names are fine.", "الصق ردود المعلمين كما هي، سطر لكل معلم. يمكن اختصار الاسم."], ["scTmp0", "Belum ada hari atau jam yang terbaca", "No days or times recognised yet", "لم يُتعرف على أيام أو أوقات"], ["scTmpH", "{0} aturan terbaca", "{0} rules found", "عدد القواعد: {0}"], ["scTmpP", "Pakai {0} aturan", "Use {0} rules", "استخدام {0} قواعد"], ["scTmpOk", "Waktu {0} guru atau mapel disimpan", "Saved limits for {0} teachers or subjects", "حُفظت أوقات {0} من المعلمين أو المواد"],
  ["scSemua", "Semua hari", "Every day", "كل الأيام"], ["scTiada", "Tidak ada hari yang bisa", "No day available", "لا يوجد يوم متاح"], ["scMaksR", "maks {0} JP sehari", "max {0} a day", "{0} حصص يوميًا كحد أقصى"], ["scHariR", "maks {0} hari", "max {0} days", "{0} أيام كحد أقصى"],
  ["scBsK", "Guru ini di jadwal sekarang hanya mengajar di hari berikut. Centang yang memang begitu.", "In the current schedule these teachers only teach on the days shown. Tick the ones that are true.", "هؤلاء المعلمون يدرّسون الآن في الأيام المبينة فقط. ضع علامة على الصحيح منها."], ["scBs0", "Tidak ada kebiasaan khusus", "No special pattern found", "لا يوجد نمط خاص"], ["scBs0K", "Semua guru sudah diatur, atau mengajar di semua hari.", "Every teacher is already set, or teaches every day.", "كل المعلمين مضبوطون أو يدرّسون كل الأيام."], ["scBsKr", "tugasnya {0} JP, hari ini hanya cukup {1}", "has {0} periods, these days fit only {1}", "التكليف {0} وهذه الأيام تكفي {1} فقط"], ["scBsP", "Simpan yang dicentang", "Save ticked", "حفظ المحدد"],
  ["scMaksG", "Paling banyak JP seorang guru dalam sehari", "Most periods per teacher per day", "أقصى حصص للمعلم في اليوم"], ["scPadat", "Kumpulkan hari mengajar guru", "Group each teacher’s days", "تجميع أيام المعلم"], ["scPadatK", "Guru datang di hari sesedikit mungkin", "Teachers come in on as few days as possible", "يحضر المعلم في أقل عدد من الأيام"],
  ["scCekJ", "Pemeriksaan awal", "Pre-check", "فحص أولي"], ["scCekOk", "Waktu guru dan jam kelas cukup", "Teacher time and class periods are enough", "أوقات المعلمين وحصص الصفوف كافية"], ["scAtur", "Atur waktu", "Set time", "ضبط الوقت"], ["scUbahJp", "Ubah pembagian", "Edit assignments", "تعديل التكليف"], ["scPindah", "{0} {1} ke {2}", "{0} {1} to {2}", "{0} {1} إلى {2}"], ["scCekK", "{0} butuh {1} JP, tetapi waktu gurunya hanya bisa mengisi {2}.", "{0} needs {1} periods, but its teachers’ time can fill only {2}.", "يحتاج {0} إلى {1} حصة، وأوقات معلميه تملأ {2} فقط."], ["scLagi", "dan {0} hal lain", "and {0} more", "و{0} أخرى"],
  ["scMutu1", "Jam kosong guru di sela mengajar", "Teachers’ idle periods between lessons", "حصص الفراغ بين دروس المعلمين"], ["scMutu2", "Rata-rata hari datang tiap guru", "Average days at school per teacher", "متوسط أيام حضور المعلم"], ["scMutuK", "Terbaik dari {0} susunan yang dicoba", "Best of {0} arrangements tried", "الأفضل من {0} ترتيبات"],
  ["scJl", "Carikan jalan keluar", "Find a way out", "ابحث عن حل"], ["scJlK", "Aplikasi mencoba beberapa perubahan kecil, lalu menunjukkan yang berhasil.", "The app tries a few small changes and shows the ones that work.", "يجرب التطبيق تغييرات صغيرة ويعرض ما ينجح."], ["scJlC", "Mencoba {0} dari {1}", "Trying {0} of {1}", "تجربة {0} من {1}"], ["scJlH", "Pilih jalan keluar", "Choose a way out", "اختر حلًا"], ["scJlHK", "Tanyakan dulu ke gurunya sebelum memakai.", "Check with the teacher before using it.", "اسأل المعلم قبل الاستخدام."], ["scJl0", "Satu perubahan kecil belum cukup", "One small change is not enough", "تغيير صغير واحد لا يكفي"], ["scJl0K", "Longgarkan waktu beberapa guru, atau kurangi JP.", "Relax several teachers’ limits or reduce periods.", "خفف قيود عدة معلمين أو قلّل الحصص."], ["scJlP", "Semua terpasang", "Everything placed", "رُتّب الكل"], ["scJlS", "sisa {0} JP", "{0} periods left", "يبقى {0}"], ["scJlY", "Pakai", "Use", "استخدام"],
  ["scSr1", "{0} bisa hari {1}", "{0} is available on {1}", "{0} متاح يوم {1}"], ["scSr2", "{0} bisa sepanjang hari {1}", "{0} is available all day {1}", "{0} متاح طوال يوم {1}"], ["scSr3", "{0} mengajar sampai {1} JP sehari", "{0} teaches up to {1} periods a day", "{0} يدرّس حتى {1} حصص يوميًا"], ["scSr4", "{0} datang {1} hari", "{0} comes in {1} days", "{0} يحضر {1} أيام"], ["scSr5", "{0} {1} diajar {2}", "{0} {1} taught by {2}", "{0} {1} يدرّسها {2}"], ["scSr6", "{0} {1} dikurangi {2} JP", "{0} {1} reduced by {2}", "تقليل {0} {1} بمقدار {2}"], ["scSr7", "{0} boleh di semua jam", "{0} allowed in any period", "{0} مسموحة في كل الحصص"], ["scSr8", "Batas JP guru sehari dinaikkan jadi {0}", "Raise the daily teacher limit to {0}", "رفع الحد اليومي للمعلم إلى {0}"],
  ["scPenuh", "Guru melewati batas sehari", "Over the teacher’s daily limit", "يتجاوز الحد اليومي للمعلم"], ["scTutupM", "Mapel ini tidak boleh di jam ini", "This subject isn’t allowed in this period", "هذه المادة غير مسموحة في هذه الحصة"], ["scCekB", "{0} guru melewati batas hari atau JP", "{0} teachers over their day or period limit", "معلمون تجاوزوا الحد: {0}"],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

const SC = { mp: false, wm: "", teks: "", hsl: null, cek: [], jl: null, bs: null };
const SC_NOL = "00:00", SC_AKHIR = "23:59", _scMp = (id) => String(id).startsWith("m:"), _scNama = (id) => (_scMp(id) ? _sjM(id.slice(2)) : `<bdi>${_sjE(_jsuNamaGuru(id))}</bdi>`);

// ── Hitungan dasar ──
const _scWin = (w) => (!w ? [[SC_NOL, SC_AKHIR]] : w === "x" ? [] : Array.isArray(w[0]) ? w : [w]); // isi waktu → daftar rentang yang bisa
const _scRapi = (L) => { L = L.filter((x) => x[0] < x[1]).sort((a, b) => (a[0] < b[0] ? -1 : 1)); return !L.length ? "x" : L.length === 1 ? (L[0][0] <= SC_NOL && L[0][1] >= SC_AKHIR ? undefined : L[0]) : L; };
const _scKelas = (id) => { const K = [...new Set(Object.entries(JSU.d.tugas || {}).filter(([kk, a]) => a && (_scMp(id) ? kk.endsWith("|" + id.slice(2)) : a.g === id)).map(([kk]) => kk.split("|")[0]))].filter((k) => JSU.kls.some((x) => x.id === k)); return K.length ? K : JSU.kls.map((k) => k.id); };
function _scSlot(id, tambah = []) { // jam belajar yang mungkin dipakai guru atau mapel, per hari
  const H = {}; new Set([..._scKelas(id), ...tambah]).forEach((k) => _sjSlot(k).forEach((s) => { const L = (H[s.h] = H[s.h] || []); if (!L.some((x) => x.m === s.m && x.s === s.s)) L.push({ h: s.h, m: s.m, s: s.s }); })); Object.values(H).forEach((L) => L.sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : a.m < b.m ? 1 : -1))); return H;
}
const _scLuar = (g, h, m, s) => JSU.lain.find((r) => r.guru_id === g && r.hari === h && r.jam_mulai.slice(0, 5) < s && r.jam_selesai.slice(0, 5) > m);
const _scBatas = (g, d = JSU.d) => { const b = (d.batas || {})[g] || {}, m = Number(b.maks) || Number((d.aturan || {}).maksG) || 0; return { maks: m || 99, hari: Number(b.hari) || 9 }; };
const _scJpLuar = (g, h, menit = 40) => JSU.lain.filter((r) => r.guru_id === g && r.hari === h).reduce((n, r) => n + Math.max(1, Math.round((_jsuMnt(r.jam_selesai) - _jsuMnt(r.jam_mulai)) / menit)), 0);
function _scMuat(g, waktu, tambah) { // JP terbanyak yang muat di waktu seorang guru
  const W = waktu || ((JSU.d.waktu || {})[g] || {}), b = _scBatas(g), N = []; let wajib = 0;
  Object.entries(_scSlot(g, tambah)).forEach(([h, L]) => { let n = 0, akhir = ""; L.forEach((s) => { if (s.m < akhir || _sjTutup(g, h, s.m, s.s, { [g]: W }) || _scLuar(g, h, s.m, s.s)) return; n++; akhir = s.s; }); const l = _scJpLuar(g, h); N.push([l > 0, Math.min(n, Math.max(0, b.maks - l))]); });
  N.sort((x, y) => y[0] - x[0] || y[1] - x[1]); return N.reduce((a, [luar, n]) => (luar || wajib < b.hari ? (wajib++, a + n) : a), 0);
}

// ── Jendela waktu guru dan mapel ──
function sjWaktu(g) { if (g) { SC.mp = _scMp(g); SC[SC.mp ? "wm" : "wg"] = g; } _scWaktuL(); }
function _scWaktuL() {
  const T = Object.entries(JSU.d.tugas || {}).filter(([, a]) => a), W = JSU.d.waktu || {}, ids = SC.mp ? [...new Set(T.map(([kk]) => "m:" + kk.split("|")[1]))].sort((a, b) => _jsuMapel(a.slice(2)).localeCompare(_jsuMapel(b.slice(2)), "id")) : [...new Set(T.filter(([, a]) => a.g).map(([, a]) => a.g))].sort((a, b) => _jsuNamaGuru(a).localeCompare(_jsuNamaGuru(b), "id"));
  const ada = (x) => Object.keys(W[x] || {}).length > 0 || Object.values((JSU.d.batas || {})[x] || {}).some(Boolean), kk = SC.mp ? "wm" : "wg"; if (!ids.includes(SC[kk])) SC[kk] = ids.find(ada) || ids[0] || ""; const g = SC[kk], S = g ? _scSlot(g) : {}, b = (JSU.d.batas || {})[g] || {}, beban = SC.mp ? 0 : _sjBeban()[g] || 0, muat = SC.mp || !g ? 0 : _scMuat(g);
  const lkh = (k, v, max) => `<div class="sj-jpb"><span>${t(k === "maks" ? "scMaks" : "scHari")}</span><span class="sj-jp"><button type="button" onclick="_scBts('${k}',${Math.max(0, v - 1)})" aria-label="−" ${v ? "" : "disabled"}>−</button><b data-angka-diam>${v || t("scBebas")}</b><button type="button" onclick="_scBts('${k}',${Math.min(max, v + 1)})" aria-label="+">+</button></span></div>`;
  njLukis("sjWaktu", `${njKp("jam", t("sjWaktu"), t(SC.mp ? "scKetM" : "scKet"))}
    <section class="bd-kt3"><div class="sc-at"><div class="bd-pl" role="group" aria-label="${t("sjWaktu")}">${[[false, "scGuru"], [true, "scMapel"]].map(([v, l]) => `<button type="button" aria-pressed="${SC.mp === v}" onclick="SC.mp=${v};_scWaktuL()">${t(l)}</button>`).join("")}</div><select class="input" id="sj-wg" aria-label="${t(SC.mp ? "scMapel" : "scGuru")}" onchange="sjWaktu(this.value)">${ids.map((x) => `<option value="${x}" ${x === g ? "selected" : ""}>${_sjE(_scMp(x) ? _jsuMapel(x.slice(2)) : _jsuNamaGuru(x))}${ada(x) ? " ●" : ""}</option>`).join("")}</select></div>
    ${g ? `<div class="sc-gd" style="--n:${JS_HARI.filter((h) => S[h]).length}">${JS_HARI.filter((h) => S[h]).map((h) => { const buka = S[h].filter((s) => !_sjTutup(g, h, s.m, s.s)).length; return `<div><button type="button" class="sc-h" aria-pressed="${buka > 0}" onclick="_scHari('${h}')">${_sjH(h)}</button>${S[h].map((s, i) => { const on = !_sjTutup(g, h, s.m, s.s), l = !SC.mp && _scLuar(g, h, s.m, s.s); return `<button type="button" class="${l ? "sc-l" : ""}" aria-pressed="${on}" aria-label="${_sjH(h)} ${_abPukul(s.m)}, ${t(l ? "scLain" : on ? "scBisa" : "scTdk")}" onclick="_scSel('${h}',${i})"><bdi dir="ltr">${_abPukul(s.m)}</bdi></button>`; }).join("")}</div>`; }).join("")}</div>
    <div class="sc-lg"><span><i class="sc-on"></i>${t("scBisa")}</span><span><i class="sc-of"></i>${t("scTdk")}</span>${!SC.mp && JSU.lain.some((r) => r.guru_id === g) ? `<span><i class="sc-ln"></i>${t("scLain")}</span>` : ""}${Object.keys(W[g] || {}).length ? `<button type="button" class="bd-tx" onclick="_scTulis(SC.mp?SC.wm:SC.wg,{})">${t("scUlang")}</button>` : ""}</div>
    ${SC.mp ? "" : `<p class="sc-mt"><span class="bd-cp ${muat >= beban ? "bd-ok" : "bd-no"}">${brT("scMuat", _jsuAngka(beban), muat)}</span></p>`}` : `<p class="hr-ket">${t("sjTugas0")}</p>`}</section>
    ${SC.mp || !g ? "" : `<section class="bd-kt3 sc-bt">${lkh("maks", Number(b.maks) || 0, 12)}${lkh("hari", Number(b.hari) || 0, 6)}</section>`}
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="scBiasa()">${t("scBiasa")}</button><button type="button" class="btn btn-accent" onclick="scTempel()">${t("scTempel")}</button></div>`);
}
function _scTulis(id, w) { _jsuSimpan({ waktu: { [id]: w } }); _scWaktuL(); jsuGambar(); }
function _scBts(k, v) { _jsuSimpan({ batas: { [SC.wg]: { ...((JSU.d.batas || {})[SC.wg] || {}), [k]: v } } }); _scWaktuL(); jsuGambar(); }
function _scPasang(id, h, buka) { // buka: true/false tiap jam pada hari itu → rentang; jam terbuka yang berurutan disatukan
  const L = _scSlot(id)[h], w = { ...((JSU.d.waktu || {})[id] || {}) }, R = []; delete w[h]; if (!buka.every(Boolean)) { L.forEach((s, i) => { if (!buka[i]) return; if (i && buka[i - 1] && R.length) R[R.length - 1][1] = s.s; else R.push([s.m, s.s]); }); w[h] = _scRapi(R); } _scTulis(id, w);
}
function _scSel(h, i) { const id = SC.mp ? SC.wm : SC.wg, B = _scSlot(id)[h].map((s) => !_sjTutup(id, h, s.m, s.s)); B[i] = !B[i]; _scPasang(id, h, B); }
function _scHari(h) { const id = SC.mp ? SC.wm : SC.wg, L = _scSlot(id)[h], ada = L.some((s) => !_sjTutup(id, h, s.m, s.s)); _scPasang(id, h, L.map(() => !ada)); }

// ── Tempel waktu guru dari WA ──
const SC_HR = { senin: "Senin", sen: "Senin", selasa: "Selasa", sel: "Selasa", rabu: "Rabu", rab: "Rabu", kamis: "Kamis", kam: "Kamis", jumat: "Jumat", "jum'at": "Jumat", jum: "Jumat", sabtu: "Sabtu", sab: "Sabtu", ahad: "Minggu", minggu: "Minggu" };
const SC_JAM = "(\\d{1,2})(?:[.:](\\d{2}))?(?!\\s*(?:jp|hari|x|kali)\\b|\\d)", SC_SD = "\\s*(?:-|–|s\\.?\\s*/?\\s*d\\.?|sampai|hingga|ke)\\s*(?:(?:jam|pukul|pkl)\\.?\\s*)?";
const SC_RX = new RegExp([
  "(?<tdk>\\b(?:tidak|tdk|gak|ga|nggak|ngga|enggak|belum|blm|g)\\s+(?:bisa|bs|dapat|sanggup|ada|mengajar|ngajar|masuk)\\b|\\b(?:kecuali|selain|libur|berhalangan|halangan|izin|jangan|off)\\b)",
  "(?<bisa>\\b(?:hanya|cuma|cuman|bisa|bs|dapat|sanggup|siap|kosong|longgar|available)\\b)",
  "(?<maks>\\b(?:maks(?:imal)?|max|paling banyak)\\.?\\s*(?<mn>\\d{1,2})\\s*(?<mj>jp|jam|hari)\\b(?:\\s*(?:pelajaran|sehari|per hari|sepekan|seminggu))*|\\b(?<hn>[1-6])\\s*hari(?:\\s*(?:saja|aja|sepekan|seminggu))\\b)",
  "(?<semua>\\b(?:setiap|semua|tiap)\\s+hari\\b)",
  "(?<ke>\\bjam\\s*(?:pelajaran\\s*)?ke\\s*-?\\s*(?<k1>\\d{1,2})(?:" + SC_SD + "(?:ke\\s*-?\\s*)?(?<k2>\\d{1,2}))?)",
  "(?<hari>\\b(?:senin|sen|selasa|sel|rabu|rab|kamis|kam|jumat|jum['’`]?at|jum|sabtu|sab|ahad|minggu)\\b)(?:(?<sd>" + SC_SD + ")(?:hari\\s*)?(?<hari2>\\b(?:senin|selasa|rabu|kamis|jumat|jum['’`]?at|sabtu|ahad|minggu)\\b))?",
  "(?<dari>\\b(?:setelah|sesudah|mulai|dari|di\\s*atas|diatas|selepas)\\s*(?:jam|pukul|pkl)?\\.?\\s*)" + SC_JAM.replace("(\\d{1,2})", "(?<d1>\\d{1,2})").replace("(\\d{2})", "(?<d2>\\d{2})") + "(?:" + SC_SD + SC_JAM.replace("(\\d{1,2})", "(?<d3>\\d{1,2})").replace("(\\d{2})", "(?<d4>\\d{2})") + ")?",
  "(?<sblm>\\b(?:sebelum|sampai|s/?d|hingga|di\\s*bawah|paling lambat)\\s*(?:jam|pukul|pkl)?\\.?\\s*)" + SC_JAM.replace("(\\d{1,2})", "(?<e1>\\d{1,2})").replace("(\\d{2})", "(?<e2>\\d{2})"),
  "(?:\\b(?:jam|pukul|pkl)\\.?\\s*)?(?<!\\d)" + SC_JAM.replace("(\\d{1,2})", "(?<a1>\\d{1,2})").replace("(\\d{2})", "(?<a2>\\d{2})") + SC_SD + SC_JAM.replace("(\\d{1,2})", "(?<a3>\\d{1,2})").replace("(\\d{2})", "(?<a4>\\d{2})"),
  "(?<bagian>\\b(?:pagi|siang)\\b)",
].join("|"), "giu");
function scUrai(teks) { // → { out: [{ gt, id, yakin, w, b }], gagal }
  const out = [], gagal = [], ingat = {}, jam = (a, b) => { const n = Number(a); return n > 23 || Number(b || 0) > 59 ? null : String(n < 6 ? n + 12 : n).padStart(2, "0") + ":" + (b || "00"); }, nHr = (s) => SC_HR[s.toLowerCase().replace(/[’`]/g, "'")]; let nama = "";
  const siapa = (s) => { const G = _sjCocokG(s, ingat), M = _sjCocokM(s); if (G.v < 0.7 && M.v >= 0.8 && Object.keys(JSU.d.tugas || {}).some((k) => k.endsWith("|" + M.id) && JSU.d.tugas[k])) return { id: "m:" + M.id, v: M.v }; return { id: G.id || "", v: G.v }; };
  String(teks).split(/\r?\n/).forEach((b0) => {
    let pengirim = "", b = b0.replace(/^\s*\[?\d{1,2}[/.]\d{1,2}[/.]?\d{0,4},?\s+\d{1,2}[.:]\d{2}(?:[.:]\d{2})?\]?\s*(?:-\s*)?([^:]{1,40}):\s*(?=\S)/, (_, p) => ((pengirim = p), "")).replace(/[*_~•▪️●✅👉]/gu, " ").replace(/^\s*(?:\d{1,2}[.)]\s|[-–+]\s)/, "").trim(); if (!b) return;
    const R = [...b.matchAll(SC_RX)]; if (!R.length) { const s = b.replace(/[:=\-–\s]+$/, ""); if (siapa(s).v >= 0.55) nama = s; else gagal.push(b0.trim()); return; }
    const awal = b.slice(0, R[0].index).replace(/\b(?:saya|ana|insya\s*allah|untuk|hari|mengajar|ngajar|di|pada|jam|pukul|assalamu\S*|afwan|maaf)\b/gi, " ").replace(/[:=,\-–.\s]+$/, "").replace(/^[,.\s]+/, "").trim(); if (awal && (siapa(awal).v >= 0.55 || (!pengirim && /[:=]\s*$/.test(b.slice(0, R[0].index).replace(/\s*(?:hanya|hari|jam)?\s*$/i, ""))))) nama = awal; else if (pengirim) nama = pengirim; else if (awal) return void gagal.push(b0.trim()); if (!nama) return void gagal.push(b0.trim());
    const A = []; let c = { neg: false, h: [], j: null }; const bts = {}, tutup = () => { if (c.h.length || c.j) A.push(c); c = { neg: c.neg, h: [], j: null }; };
    for (const { groups: g } of R) {
      if (g.tdk) { tutup(); c.neg = true; } else if (g.bisa) { if (c.neg || c.j) tutup(); c.neg = false; }
      else if (g.maks) { if (g.hn || /hari/i.test(g.mj)) bts.hari = Math.min(6, Number(g.hn || g.mn)); else bts.maks = Number(g.mn); }
      else if (g.semua) { if (c.j && c.h.length) tutup(); c.h.push(...JS_HARI); }
      else if (g.hari) { if (c.j && c.h.length) tutup(); const p = nHr(g.hari), q = g.hari2 && nHr(g.hari2), i = JS_HARI.indexOf(p), j = JS_HARI.indexOf(q); c.h.push(...(q && i >= 0 && j > i ? JS_HARI.slice(i, j + 1) : [p, q].filter(Boolean))); }
      else { const P = g.ke ? { ke: [Number(g.k1), Number(g.k2 || g.k1)] } : g.dari ? [jam(g.d1, g.d2), g.d3 ? jam(g.d3, g.d4) : SC_AKHIR] : g.sblm ? [SC_NOL, jam(g.e1, g.e2)] : g.bagian ? (/pagi/i.test(g.bagian) ? [SC_NOL, "10:00"] : ["10:00", SC_AKHIR]) : [jam(g.a1, g.a2), jam(g.a3, g.a4)]; if (P.ke || (P[0] && P[1] && P[0] < P[1])) (c.j = c.j || []).push(P); }
    }
    tutup(); if (!A.length && !Object.keys(bts).length) return void gagal.push(b0.trim());
    const S = siapa(nama), sl = S.id ? _scSlot(S.id) : _scSlot("-"), jamH = (h, J) => (J || [[SC_NOL, SC_AKHIR]]).flatMap((p) => { if (!p.ke) return [p]; const L = sl[h] || [], q = L.slice(p.ke[0] - 1, p.ke[1]); return q.length ? [[q[0].m, q[q.length - 1].s]] : []; }), ada = A.some((x) => !x.neg && x.h.length), W = {}; let y = out.find((o) => o.gt === nama); if (y) Object.assign(W, y.W);
    if (ada && !y?.ada) JS_HARI.forEach((h) => (W[h] = [])); const dasar = (h) => W[h] || [[SC_NOL, SC_AKHIR]];
    A.filter((x) => !x.neg).forEach((x) => (x.h.length ? x.h : ada ? [] : JS_HARI).forEach((h) => (W[h] = x.h.length ? [...(W[h] || []), ...jamH(h, x.j)] : jamH(h, x.j)))); // jam tanpa hari = berlaku semua hari
    A.filter((x) => x.neg).forEach((x) => (x.h.length ? x.h : JS_HARI).forEach((h) => (W[h] = jamH(h, x.j).reduce((L, [p, q]) => L.flatMap(([m, s]) => (q <= m || p >= s ? [[m, s]] : [[m, p], [q, s]].filter((z) => z[0] < z[1]))), dasar(h)))));
    if (!y) out.push((y = { gt: nama, id: S.id, v: S.v, b: {} })); y.W = W; y.ada = y.ada || ada; Object.assign(y.b, bts); y.w = {}; Object.entries(W).forEach(([h, L]) => { if (!JS_HARI.includes(h)) return; const r = _scRapi(L); if (r) y.w[h] = r; });
  });
  return { out, gagal };
}
function _scRingkas(w, b = {}) { // chip hari dan jam yang bisa
  const H = JS_HARI.filter((h) => _scSlot("-")[h]), B = H.filter((h) => w[h] !== "x"), pol = !Object.keys(w).length; return (pol ? (Object.keys(b).length ? [] : [t("scSemua")]) : B.length ? B.map((h) => _sjH(h) + (w[h] ? ` <bdi dir="ltr">${_scWin(w[h]).map(([m, s]) => (m <= SC_NOL ? `≤ ${_abPukul(s)}` : s >= SC_AKHIR ? `≥ ${_abPukul(m)}` : `${_abPukul(m)}–${_abPukul(s)}`)).join(", ")}</bdi>` : "")) : [t("scTiada")]).concat(b.maks ? brT("scMaksR", b.maks) : [], b.hari ? brT("scHariR", b.hari) : []).map((x) => `<span class="bd-cp">${x}</span>`).join("");
}
function scTempel() { SC.hsl = null; _scTempelL(); }
function _scTempelL() {
  const H = SC.hsl; if (!H) return njLukis("sjTempelW", `${njKp("jam", t("scTempel"), t("scTmpK"))}<section class="bd-kt3"><textarea class="input sj-tx" id="sc-tx" aria-label="${t("scTempel")}" placeholder="Ust. Bilal: Senin, Rabu jam 8-10&#10;Khalid tidak bisa Jumat dan Sabtu&#10;Fathur: Selasa s.d. Kamis setelah jam 9, maks 4 JP sehari&#10;PJOK: pagi">${_sjE(SC.teks)}</textarea></section>${_sjKk("_scTempelB()", t("sjTmpBaca"))}`);
  const G = STATE.daftarGuru || [], n = H.out.filter((x) => x.id && !x.lewat).length;
  njLukis("sjTempelW", `${njKp("jam", brT("scTmpH", H.out.length), t("sjTmpBaca"))}<div class="sj-tp" data-gulir="scw">${H.out.map((x, i) => `<section class="bd-kt3 ${x.lewat ? "sj-lw" : x.id ? "" : "sj-krg"}"><div class="sc-br"><span>${x.id ? `<b>${_scNama(x.id)}</b>` : `<b><bdi>${_sjE(x.gt)}</bdi></b><select class="input" aria-label="${t("sjTmpG")}" onchange="SC.hsl.out[${i}].id=this.value;_scTempelL()"><option value="">${t("sjTmpG")}</option>${G.map((g) => `<option value="${g.id}">${_sjE(g.nama)}</option>`).join("")}</select>`}</span><button type="button" class="bd-tx" aria-pressed="${!!x.lewat}" onclick="SC.hsl.out[${i}].lewat=!SC.hsl.out[${i}].lewat;_scTempelL()">${t(x.lewat ? "sjUrung" : "sjLewat")}</button></div><div class="sj-ss">${_scRingkas(x.w, x.b)}</div></section>`).join("")}${H.gagal.length ? `<section class="bd-kt3 sj-krg"><h4>${t("sjTmpL")}</h4>${H.gagal.map((g) => `<p class="hr-ket"><bdi>${_sjE(g)}</bdi></p>`).join("")}</section>` : ""}</div>${_sjKk("_scTempelP()", brT("scTmpP", n), `<button type="button" class="btn btn-outline" onclick="scTempel()">${t("sjTmpUbah")}</button>`)}`);
}
function _scTempelB() { SC.teks = qs("sc-tx").value; const h = scUrai(SC.teks); if (!h.out.length) return toast(t("scTmp0"), "warn"); SC.hsl = h; _scTempelL(); }
function _scTempelP() {
  const L = SC.hsl.out.filter((x) => x.id && !x.lewat); if (!L.length) return toast(t("sjTmpG"), "warn"); const waktu = {}, batas = {}; L.forEach((x) => { if (Object.keys(x.w).length || !Object.keys(x.b).length) waktu[x.id] = x.w; if (!_scMp(x.id) && Object.keys(x.b).length) batas[x.id] = { ...((JSU.d.batas || {})[x.id] || {}), ...x.b }; });
  _jsuSimpan({ waktu, batas }); SC.teks = ""; SC.hsl = null; toast(brT("scTmpOk", L.length), "ok"); jsuGambar(); sjWaktu(L[0].id);
}

// ── Kebiasaan: guru yang di jadwal sekarang hanya mengajar di hari tertentu ──
function _scKebiasaan() {
  const H = JS_HARI.filter((h) => _scSlot("-")[h]), D = {}, b = _sjBeban(); [...(typeof JADWAL_CACHE !== "undefined" ? JADWAL_CACHE : []), ...JSU.lain].forEach((r) => r.guru_id && (D[r.guru_id] = D[r.guru_id] || new Set()).add(r.hari));
  return Object.keys(b).filter((g) => D[g] && !Object.keys((JSU.d.waktu || {})[g] || {}).length).map((g) => { const w = {}; H.forEach((h) => D[g].has(h) || (w[h] = "x")); const muat = _scMuat(g, w); return { g, w, beban: b[g], muat, on: Object.keys(w).length >= 2 && muat >= b[g] }; }).filter((x) => Object.keys(x.w).length).sort((x, y) => Object.keys(y.w).length - Object.keys(x.w).length || _jsuNamaGuru(x.g).localeCompare(_jsuNamaGuru(y.g), "id"));
}
function scBiasa() {
  const L = (SC.bs = _scKebiasaan()); njLukis("sjBiasa", `${njKp("kalender", t("scBiasa"), t("scBsK"))}<section class="bd-kt3">${L.length ? `<div class="sj-tp sc-bs">${L.map((x, i) => njCek("sc-b" + i, `<bdi>${_sjE(_jsuNamaGuru(x.g))}</bdi>`, `${JS_HARI.filter((h) => _scSlot("-")[h] && x.w[h] !== "x").map(_sjH).join(", ")}${x.muat < x.beban ? ` · <em class="sj-w">${brT("scBsKr", _jsuAngka(x.beban), x.muat)}</em>` : ""}`, x.on, `SC.bs[${i}].on=this.checked`)).join("")}</div>` : _abKosong("medali", t("scBs0"), t("scBs0K"))}</section>${_sjKk(L.length ? "_scBiasaP()" : "sjWaktu()", t(L.length ? "scBsP" : "sjWaktu"))}`);
}
function _scBiasaP() { const L = SC.bs.filter((x) => x.on); if (L.length) { _jsuSimpan({ waktu: Object.fromEntries(L.map((x) => [x.g, x.w])) }); toast(brT("scTmpOk", L.length), "ok"); jsuGambar(); } sjWaktu(L[0]?.g); }

// ── JP yang pasti tidak muat (guru kehabisan waktu, kelas kehabisan jam) disisihkan dulu, supaya tidak mendesak pelajaran lain ──
function _scSisih(T) {
  const K = [], b = _sjBeban(), ambil = (L, n) => { L = L.filter((x) => x.n > 0); while (n > 0 && L.length) { L.sort((x, y) => (y.n >= n) - (x.n >= n) || (x.n >= n ? x.n - y.n : y.n - x.n)); const x = L[0], q = Math.min(n, x.n); x.n -= q; n -= q; K.push({ K: x.K, m: x.m, g: x.g, n: q }); if (!x.n) L.shift(); } };
  Object.entries(b).forEach(([g, n]) => { const m = _scMuat(g); if (n > m) ambil(T.filter((x) => x.g === g), Math.ceil(n - m)); });
  JSU.kls.forEach(({ id: k }) => { const L = T.filter((x) => x.K.length === 1 && x.K[0] === k), p = _jsuTugas(k).reduce((a, x) => a + x.jp, 0) - _sjSlot(k).length - K.filter((x) => x.K.includes(k)).reduce((a, x) => a + x.n, 0); if (p > 0) ambil(L, Math.ceil(p)); }); return K;
}
async function _scMesin(soal, kurang, o) { const h = await sjMesin(soal, o); kurang.forEach((x) => { const y = h.sisa.find((z) => z.m === x.m && z.K.join() === x.K.join()); y ? (y.n += x.n) : h.sisa.push({ ...x }); }); return h; }

// ── Pemeriksaan sebelum menyusun ──
function _scGanti(g, m, K, jp) { // guru lain yang sudah mengajar mapel ini dan masih punya waktu
  const b = _sjBeban(); return [...new Set(Object.entries(JSU.d.tugas || {}).filter(([kk, a]) => a && a.g && a.g !== g && kk.endsWith("|" + m)).map(([, a]) => a.g))].map((x) => ({ x, sisa: _scMuat(x, null, K) - (b[x] || 0) })).filter((y) => y.sisa >= jp).sort((p, q) => q.sisa - p.sisa).map((y) => y.x);
}
function _scIsiKelas(k) { // JP terbanyak yang bisa diisi di satu kelas menurut waktu guru dan mapelnya
  const S = _sjSlot(k), P = _jsuTugas(k).flatMap((a) => { const L = S.map((s, i) => (_sjTutup("m:" + a.m, s.h, s.m, s.s) || (a.g && (_sjTutup(a.g, s.h, s.m, s.s) || _scLuar(a.g, s.h, s.m, s.s))) ? -1 : i)).filter((i) => i >= 0); return Array.from({ length: Math.ceil(a.jp) }, () => L); }), di = {}; let n = 0;
  const cari = (i, lihat) => P[i].some((s) => { if (lihat.has(s)) return false; lihat.add(s); if (di[s] === undefined || cari(di[s], lihat)) { di[s] = i; return true; } return false; }); P.forEach((_, i) => { if (cari(i, new Set())) n++; }); return { perlu: P.length, bisa: n };
}
function scCek() {
  const L = [], b = _sjBeban(), buruk = new Set();
  _jsuKelasUrut().forEach(({ id: k }) => { const p = _jsuTugas(k).reduce((a, x) => a + x.jp, 0), n = _sjSlot(k).length; if (p > n) { buruk.add(k); L.push({ t: brT("sjSbPenuh", _sjKl(k), _jsuAngka(p), n), a: [[t("scUbahJp"), () => { closeModal(); JSU.kelas = k; sjTab("tugas"); }]] }); } });
  Object.entries(b).forEach(([g, n]) => { const m = _scMuat(g); if (n <= m) return; _scKelas(g).forEach((k) => buruk.add(k)); const a = [[t("scAtur"), () => sjWaktu(g)]], T = Object.entries(JSU.d.tugas).filter(([, v]) => v && v.g === g && !v.gb).map(([kk, v]) => ({ kk, k: kk.split("|")[0], m: kk.split("|")[1], v })).sort((x, y) => (x.v.jp < n - m) - (y.v.jp < n - m) || x.v.jp - y.v.jp); for (const x of T) { const s = _scGanti(g, x.m, [x.k], x.v.jp)[0]; if (s) { a.push([brT("scPindah", _sjM(x.m), _sjKl(x.k), _sjG(s)), () => { _sjPasangTugas([{ k: x.k, m: x.m, g: s, jp: x.v.jp }]); jsuGambar(); sjOto(); }]); break; } } L.push({ t: brT("sjSbGuru", _sjG(g), _jsuAngka(n), m), a }); });
  _jsuKelasUrut().forEach(({ id: k }) => { if (buruk.has(k)) return; const q = _scIsiKelas(k); if (q.bisa < q.perlu) L.push({ t: brT("scCekK", _sjKl(k), q.perlu, q.bisa), a: [[t("scAtur"), () => sjWaktu()]] }); });
  return (SC.cek = L);
}
const _scCekH = () => { const L = scCek(); return `<section class="bd-kt3 sc-ck"><h4>${t("scCekJ")}</h4>${L.length ? L.slice(0, 4).map((x, i) => `<div><p>${x.t}</p><span>${x.a.map(([l], j) => `<button type="button" class="btn btn-outline" onclick="SC.cek[${i}].a[${j}][1]()"><span>${l}</span></button>`).join("")}</span></div>`).join("") + (L.length > 4 ? `<p class="hr-ket">${brT("scLagi", L.length - 4)}</p>` : "") : `<p class="sc-ok">${_sjI("cek")} ${t("scCekOk")}</p>`}</section>`; };
const _scAturanH = (a) => `<div class="sj-jpb sc-mg"><span>${t("scMaksG")}</span><span class="sj-jp"><button type="button" onclick="_sjAtur({maksG:${Math.max(0, (a.maksG || 0) - 1)}})" aria-label="−" ${a.maksG ? "" : "disabled"}>−</button><b data-angka-diam>${a.maksG || t("scBebas")}</b><button type="button" onclick="_sjAtur({maksG:${Math.min(12, (a.maksG || 0) + 1)}})" aria-label="+">+</button></span></div>${njCek("sc-pd", t("scPadat"), t("scPadatK"), !!a.padat, "_sjAtur({padat:this.checked})")}`;
const _scMutuH = (H, n) => `<section class="bd-kt3 sc-mu"><div><b data-angka>${H.lubang}</b><small>${t("scMutu1")}</small></div><div><b data-angka>${_jsuAngka(Math.round((H.hadir / Math.max(1, H.nGuru)) * 10) / 10)}</b><small>${t("scMutu2")}</small></div>${n > 1 ? `<p class="hr-ket">${brT("scMutuK", n)}</p>` : ""}</section>`;
function _scLewat() { // guru yang melewati batas JP sehari atau batas hari di draf
  const D = {}, dari = {}; JSU.kls.forEach((k) => _sjSlot(k.id).forEach((s) => _jsuIsi(k.id, s.id).forEach((e) => { const g = _jsuGuru(k.id, e); if (!g) return; const x = ((D[g] = D[g] || {})[s.h] = D[g][s.h] || new Set()); x.add(s.m); (dari[g + s.h] = dari[g + s.h] || []).push([k.id, s.id]); }))); JSU.lain.forEach((r) => { if (D[r.guru_id]) D[r.guru_id][r.hari] = D[r.guru_id][r.hari] || new Set(); });
  return Object.entries(D).flatMap(([g, H]) => { const b = _scBatas(g), p = Object.entries(H).find(([h, S]) => S.size && S.size + _scJpLuar(g, h) > b.maks), q = !p && Object.keys(H).length > b.hari && Object.entries(H).filter(([, S]) => S.size).sort((x, y) => x[1].size - y[1].size)[0], z = p || q; return z ? [{ g, k: dari[g + z[0]][0][0], sid: dari[g + z[0]][0][1] }] : []; });
}

// ── Jalan keluar: tiap perubahan kecil benar-benar dicoba dengan mesin penyusun ──
function _scUsul(sisa) {
  const U = [], d = JSU.d, G = [...new Set(sisa.map((x) => x.g).filter(Boolean))], ada = new Set(), masuk = (l, p) => { const s = JSON.stringify(p); if (!ada.has(s)) { ada.add(s); U.push({ l, p }); } };
  sisa.forEach((x) => { const N = x.K.filter((k) => _jsuTugas(k).reduce((a, y) => a + y.jp, 0) > _sjSlot(k).length); if (N.length) { const a = d.tugas[x.K[0] + "|" + x.m], jp = Number(a.jp) - x.n; if (jp >= 1) masuk(brT("scSr6", _sjM(x.m), _sjKls(x.K), x.n), { tugas: Object.fromEntries(x.K.map((k) => [k + "|" + x.m, { ...d.tugas[k + "|" + x.m], jp }])) }); } if (Object.keys((d.waktu || {})["m:" + x.m] || {}).length) masuk(brT("scSr7", _sjM(x.m)), { waktu: { ["m:" + x.m]: {} } }); });
  G.forEach((g) => { const b = (d.batas || {})[g] || {}, mk = _scBatas(g).maks; if (b.maks) masuk(brT("scSr3", _sjG(g), b.maks + 1), { batas: { [g]: { ...b, maks: b.maks + 1 } } }); else if (mk < 99) masuk(brT("scSr8", mk + 1), { aturan: { maksG: mk + 1 } }); if (b.hari && b.hari < 6) masuk(brT("scSr4", _sjG(g), b.hari + 1), { batas: { [g]: { ...b, hari: b.hari + 1 } } }); });
  sisa.forEach((x) => { if (!x.g) return; const a = d.tugas[x.K[0] + "|" + x.m]; _scGanti(x.g, x.m, x.K, Number(a.jp)).slice(0, 2).forEach((s) => masuk(brT("scSr5", _sjM(x.m), _sjKls(x.K), _sjG(s)), { tugas: Object.fromEntries(x.K.map((k) => [k + "|" + x.m, { ...d.tugas[k + "|" + x.m], g: s }])) })); });
  const S = {}; G.forEach((g) => { S[g] = _scSlot(g); }); G.flatMap((g) => Object.entries((d.waktu || {})[g] || {}).filter(([h]) => S[g][h]).map(([h, w]) => ({ g, h, w, n: S[g][h].filter((s) => _sjTutup(g, h, s.m, s.s)).length }))).filter((x) => x.n).sort((a, b) => b.n - a.n).forEach(({ g, h, w }) => { const z = { ...d.waktu[g] }; delete z[h]; masuk(brT(w === "x" ? "scSr1" : "scSr2", _sjG(g), _sjH(h)), { waktu: { [g]: z } }); });
  return U.slice(0, 10);
}
async function scJalan() {
  const R = SJ.hsl; if (!R || SJ.kerja) return; const d = JSU.d, U = _scUsul(R.H.sisa), n0 = _sjSisaN(R.H), dasar = _jsuGabungObj(d, { isi: R.balik }), H = []; SJ.kerja = { cukup: 0 };
  njLukis("sjJalur", `${njKp("papan", t("scJl"), t("scJlK"))}<section class="bd-kt3 sj-jl"><b class="bd-a" data-angka-diam id="sc-pn">${brT("scJlC", 0, U.length)}</b><span class="bd-tr"><i id="sc-pb"></i></span><button type="button" class="btn btn-outline" onclick="SJ.kerja&&(SJ.kerja.cukup=1)">${t("sjCukup")}</button></section>`);
  try { for (let i = 0; i < U.length && !SJ.kerja.cukup && njAda("sjJalur"); i++) { qs("sc-pn").textContent = brT("scJlC", i + 1, U.length); qs("sc-pb").style.width = ((i + 1) / U.length) * 100 + "%"; let soal; try { JSU.d = _jsuGabungObj(dasar, U[i].p); soal = _sjSoal(SJ.ulang); } finally { JSU.d = d; } const h = await _scMesin(soal.soal, soal.kurang, { waktu: 1500, berhenti: () => SJ.kerja.cukup || !njAda("sjJalur") }), n = _sjSisaN(h); if (n < n0) H.push({ ...U[i], n }); if (H.filter((x) => !x.n).length >= 4) break; } } finally { SJ.kerja = null; }
  if (JSU.d !== d || !njAda("sjJalur")) return; SC.jl = H.sort((a, b) => a.n - b.n).slice(0, 5);
  njLukis("sjJalur", `${njKp(H.length ? "medali" : "papan", t(H.length ? "scJlH" : "scJl0"), t(H.length ? "scJlHK" : "scJl0K"))}${H.length ? `<div class="hr-plh">${SC.jl.map((x, i) => `<button type="button" class="hr-pl" onclick="_scPakai(${i})"><span><b>${x.l}</b><small class="${x.n ? "sj-w" : "sc-ok"}">${x.n ? brT("scJlS", x.n) : t("scJlP")}</small></span><span class="bd-cp">${t("scJlY")}</span></button>`).join("")}</div>` : ""}<div class="nj-kk"><button type="button" class="btn btn-outline" onclick="closeModal()">${t("sjPakaiH")}</button><button type="button" class="btn btn-accent" onclick="sjWaktu()">${t("scAtur")}</button></div>`);
}
async function _scPakai(i) { const x = SC.jl[i], R = SJ.hsl; if (!x || SJ.kerja) return; SJ.diam = 1; try { _jsuSimpan({ isi: R.balik }); } finally { SJ.diam = 0; } SJ.urung.splice(R.urung); SJ.hsl = null; _jsuSimpan(x.p); await sjJalan(); }
