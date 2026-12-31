// ============================================================
//  GURU PENGGANTI — saat guru berhalangan, aplikasi mencarikan guru yang kosong di jam itu, lalu mencatatnya sebagai
//  "digantikan" (tukar_jadwal tanpa jam balasan, disetujui) dan menyiapkan pesan WA. Awalan: gp. Dimuat sesudah jadwal-baru.js.
//  Yang dianggap sibuk: mengajar di jenjang ini atau jenjang lain, sudah menggantikan / bertukar / pindah jam, dan izin atau sakit.
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["gpJ", "Guru Pengganti", "Substitute Teacher", "المعلم البديل"], ["gpK", "Aplikasi mencari guru yang kosong di jam itu.", "The app finds teachers who are free at that time.", "يبحث التطبيق عن معلمين متفرغين في ذلك الوقت."], ["gpMenuK", "Carikan pengganti saat guru berhalangan", "Find cover when a teacher is away", "ابحث عن بديل عند غياب المعلم"],
  ["gpTgl", "Tanggal", "Date", "التاريخ"], ["gpG", "Guru yang berhalangan", "Teacher who is away", "المعلم الغائب"], ["gpPilih", "Pilih guru", "Choose a teacher", "اختر المعلم"], ["gpIzin", "Izin", "On leave", "مستأذن"], ["gpSakit", "Sakit", "Sick", "مريض"], ["gpTunggu", "menunggu persetujuan", "awaiting approval", "بانتظار الموافقة"], ["gpAdaIzin", "Berhalangan di tanggal ini", "Away on this date", "الغائبون في هذا التاريخ"],
  ["gpBeres", "sudah ada pengganti", "covered", "تم توفير البديل"], ["gpTanpaIzin", "Belum ada izin tercatat untuk guru ini di tanggal tersebut.", "No leave is recorded for this teacher on that date.", "لا يوجد استئذان مسجّل لهذا المعلم في هذا التاريخ."],
  ["gp0", "Pilih guru dulu", "Choose a teacher first", "اختر المعلم أولًا"], ["gp0K", "Jam mengajarnya dan guru yang kosong akan tampil di sini.", "Their classes and the free teachers will appear here.", "ستظهر هنا حصصه والمعلمون المتفرغون."], ["gpKos", "Tidak ada jam mengajar", "No classes to cover", "لا توجد حصص"], ["gpKosK", "Guru ini tidak mengajar di tanggal tersebut.", "This teacher has no classes on that date.", "ليس لدى هذا المعلم حصص في هذا التاريخ."],
  ["gpTiada", "Semua guru sedang mengajar atau berhalangan di jam ini. Titipkan tugas untuk kelas.", "Every teacher is busy or away at this time. Leave a task for the class.", "جميع المعلمين مشغولون أو غائبون في هذا الوقت. اترك مهمة للصف."],
  ["gpAMapel", "Mengajar {0}", "Teaches {0}", "يدرّس {0}"], ["gpAKelas", "Mengajar kelas ini", "Teaches this class", "يدرّس هذا الصف"], ["gpAAda", "Ada di sekolah, mengajar {0} kali", "At school, teaches {0} times", "حاضر، عدد حصصه: {0}"], ["gpALain", "Mengajar di {0} hari itu", "Teaching at {0} that day", "يدرّس في {0} ذلك اليوم"], ["gpADatang", "Tidak ada jam hari itu", "No classes that day", "لا حصص لديه ذلك اليوم"],
  ["gpABln", "Bulan ini {0} kali", "{0} times this month", "هذا الشهر: {0}"], ["gpAWaktu", "Biasanya tidak bisa jam ini", "Usually unavailable at this time", "غير متاح عادةً في هذا الوقت"], ["gpAAju", "Diajukan guru", "Requested by the teacher", "طلبه المعلم"], ["gpSaran", "Saran", "Suggested", "مقترح"],
  ["gpLain", "Guru lain yang kosong", "Other free teachers", "معلمون متفرغون آخرون"], ["gpTdk", "Tanpa pengganti", "No substitute", "بدون بديل"], ["gpOleh", "Digantikan {0}", "Covered by {0}", "ينوب عنه {0}"], ["gpTukar", "Sudah ditukar atau dipindah", "Already swapped or moved", "تم تبديله أو نقله"], ["gpBatal", "Batalkan", "Undo", "إلغاء"], ["gpKabari", "Kabari", "Notify", "إبلاغ"],
  ["gpSimpan", "Tetapkan {0} pengganti", "Assign {0} substitutes", "تعيين {0} بدلاء"], ["gpSimpan1", "Tetapkan pengganti", "Assign substitute", "تعيين البديل"], ["gpHari0", "Belum ada yang dipilih", "Nothing selected yet", "لم يتم الاختيار بعد"],
  ["gpWa", "Kabari guru pengganti", "Notify the substitutes", "أبلغ المعلمين البدلاء"], ["gpWaK", "Pengganti sudah tercatat dan muncul di menu Absen mereka.", "The cover is recorded and appears in their Attendance menu.", "تم تسجيل البدلاء وتظهر الحصص في قائمة الحضور لديهم."], ["gpWaB", "Kirim WA", "Send WhatsApp", "إرسال واتساب"], ["gpSalin", "Salin pesan", "Copy message", "نسخ الرسالة"], ["gpNoWa", "Nomor WA belum benar", "WhatsApp number isn't valid", "رقم واتساب غير صحيح"], ["gpSelesai", "Selesai", "Done", "تم"],
  ["gpBtT", "Batalkan pengganti ini? Jam ini kembali menjadi jam guru aslinya.", "Undo this cover? The class goes back to its original teacher.", "هل تريد إلغاء هذا البديل؟ تعود الحصة إلى معلمها الأصلي."], ["gpBtY", "Ya, batalkan", "Yes, undo", "نعم، ألغِ"], ["gpBtOk", "Pengganti dibatalkan", "Cover undone", "أُلغي البديل"], ["gpBtAbs", "{0} sudah absen di jam ini, jadi tidak bisa dibatalkan.", "{0} has already checked in for this class, so it can't be undone.", "سجّل {0} حضوره في هذه الحصة، لذا لا يمكن الإلغاء."],
  ["gpBasi", "Data baru saja berubah. Periksa lagi pilihannya.", "The data just changed. Please check your choices again.", "تغيّرت البيانات للتو. راجع اختياراتك."], ["gpGagal", "Belum tersimpan: {0}", "Not saved: {0}", "لم يُحفظ: {0}"], ["gpGMuat", "Data gagal dimuat", "Couldn't load the data", "تعذّر تحميل البيانات"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const GP = { tgl: "", g: "", hari: [], luar: [], tukar: [], izin: [], waktu: {}, pilih: {}, no: 0, sibuk: {}, gagal: false };
const _gpBoleh = () => isAdmin() || (typeof isKepsekOrTU === "function" && isKepsekOrTU());
const _gpNama = (id) => _namaSingkatTopbar((STATE.daftarGuru || []).find((g) => g.id === id)?.nama || (LOOKUP.guruAll || []).find((g) => g.id === id)?.nama || "-");
const _gpRuang = (r) => ({ A: "Paket A", Pa: "Putra", Pi: "Putri" })[r] || (RG.daftar.find((x) => x.id === r) || {}).nama || r;
const _gpIris = (a, b) => a.m < b.s && a.s > b.m;
// jadwal yang benar-benar berlaku pada tanggal itu (pekan ganjil/genap dan pekan ke-n ikut dihitung)
function _gpBerlaku(r, tgl) { const tipe = tipeMingguPadaTanggal(tgl), pk = pekanBulanPadaTanggal(tgl); return (!tipe || !r.tipe_minggu || r.tipe_minggu === "setiap_minggu" || r.tipe_minggu === tipe) && (!r.pekan_bulan || !r.pekan_bulan.length || r.pekan_bulan.includes(pk)); }
const _gpCek = (r) => { if (r.error) throw r.error; return r.data || []; };

async function gpBuka(o = {}) {
  if (!_gpBoleh()) return; Object.assign(GP, { tgl: o.tgl || tanggalISO(), g: o.g || "", pilih: {}, siap: false, gagal: false });
  _gpLukis(); await _gpMuat();
}
async function _gpMuat(diam) {
  const no = ++GP.no, tgl = GP.tgl, hari = _hariDariTanggalISO(tgl), bln = rentangBulan(tgl.slice(0, 7));
  try {
    await ensureLookups(); if (!JADWAL_CACHE.length) JADWAL_CACHE = await apiGetSemuaJadwal();
    const [luar, tukar, izin, draf] = await Promise.all([
      supaSemua.from("jadwal_pelajaran").select("id,guru_id,hari,jam_mulai,jam_selesai,tipe_minggu,pekan_bulan,ruang_id,kelas(nama_kelas)").eq("aktif", true).eq("hari", hari).neq("ruang_id", STATE.ruang).not("guru_id", "is", null).then(_gpCek),
      supaSemua.from("tukar_jadwal").select("id,jenis,status,guru_pengaju_id,guru_tujuan_id,jadwal_asal_id,jadwal_tujuan_id,tanggal_asal,tanggal_tujuan,jam_mulai_baru,jam_selesai_baru").neq("status", "ditolak").or(`and(tanggal_asal.gte.${bln.dari},tanggal_asal.lte.${bln.sampai}),tanggal_tujuan.eq.${tgl}`).then(_gpCek),
      supaSemua.from("pengajuan_izin_sakit").select("guru_id,jenis,status_verifikasi,tugas,dihapus").eq("tanggal", tgl).neq("status_verifikasi", "ditolak").then(_gpCek),
      _kvAmbil("jadwal:susun", null).catch(() => null),
    ]);
    if (no !== GP.no) return;
    Object.assign(GP, { hari: JADWAL_CACHE.filter((j) => j.hari === hari && _gpBerlaku(j, tgl)), luar: luar.filter((r) => r.hari === hari && r.ruang_id !== STATE.ruang && _gpBerlaku(r, tgl)), tukar: tukar.filter((x) => x.status !== "ditolak"), izin: izin.filter((x) => !x.dihapus), waktu: (draf && draf.waktu) || {}, siap: true, gagal: false });
    _gpSibuk(); _gpSarankan();
  } catch (e) { if (no !== GP.no) return; console.error(e); GP.gagal = true; GP.siap = true; }
  if (!diam && njAda("gpJ")) _gpLukis();
}
// Semua jam terpakai tiap guru pada tanggal itu
function _gpSibuk() {
  const S = {}, taruh = (g, m, s, x = {}) => g && (S[g] = S[g] || []).push({ m: _jpJam(m), s: _jpJam(s), ...x }), J = new Map([...GP.hari, ...GP.luar].map((j) => [j.id, j])), pindah = new Set(), T = GP.tukar.filter((x) => x.status === "disetujui");
  T.forEach((x) => { if (x.tanggal_asal === GP.tgl) pindah.add(x.jadwal_asal_id); if (x.jadwal_tujuan_id && x.tanggal_tujuan === GP.tgl) pindah.add(x.jadwal_tujuan_id); });
  J.forEach((j) => { if (!pindah.has(j.id)) taruh(j.guru_id, j.jam_mulai, j.jam_selesai, { r: j.ruang_id && j.ruang_id !== STATE.ruang ? j.ruang_id : "", k: j.kelas_id }); });
  GP.tukar.forEach((x) => { // yang masih menunggu ikut dihitung sibuk, supaya tidak dobel
    const a = J.get(x.jadwal_asal_id), b = J.get(x.jadwal_tujuan_id), q = { t: 1, id: x.jadwal_asal_id, w: x.status !== "disetujui" };
    if (x.jenis === "pindah") { if (x.tanggal_tujuan === GP.tgl) taruh(x.guru_pengaju_id, x.jam_mulai_baru, x.jam_selesai_baru, q); return; }
    if (a && x.tanggal_asal === GP.tgl) taruh(x.guru_tujuan_id, a.jam_mulai, a.jam_selesai, q);
    if (b && x.tanggal_tujuan === GP.tgl) taruh(x.guru_pengaju_id, b.jam_mulai, b.jam_selesai, q);
  });
  GP.sibuk = S;
}
// Jam guru yang berhalangan. Kelas yang belajar bersama (jam dan mapel sama) menjadi satu, cukup satu pengganti.
function _gpJam(g = GP.g) {
  const G = {}; if (!g) return [];
  GP.hari.filter((j) => j.guru_id === g).forEach((j) => { const m = _jpJam(j.jam_mulai), s = _jpJam(j.jam_selesai), k = `${m}|${s}|${j.mapel_id}`; (G[k] = G[k] || { k, m, s, mp: j.mapel_id, nm: j.mapel?.nama_mapel || "-", L: [] }).L.push(j); });
  return Object.values(G).sort((a, b) => a.m.localeCompare(b.m)).map((x) => {
    const T = x.L.map((j) => GP.tukar.find((y) => y.jadwal_asal_id === j.id && y.tanggal_asal === GP.tgl) || GP.tukar.find((y) => y.jadwal_tujuan_id === j.id && y.tanggal_tujuan === GP.tgl)), ok = T.filter((y) => y && y.status === "disetujui");
    return { ...x, tunggu: T.filter((y) => y && y.status !== "disetujui"), beres: ok.length === x.L.length ? ok : null, ada: ok, badal: ok.length && ok.every((y) => y.jenis !== "pindah" && !y.jadwal_tujuan_id) };
  });
}
// Guru yang kosong di jam itu, diurutkan dari yang paling cocok, beserta sebabnya
function _gpCalon(x, lewat = {}) {
  const izin = new Set(GP.izin.map((y) => y.guru_id)), ids = new Set(x.L.map((j) => j.id)), kls = new Set(x.L.map((j) => j.kelas_id)), aju = x.tunggu.map((y) => y.guru_tujuan_id).find(Boolean), h = _hariDariTanggalISO(GP.tgl);
  return (STATE.daftarGuru || []).filter((g) => g.id !== GP.g && g.status_aktif !== false && !izin.has(g.id) && !(GP.sibuk[g.id] || []).some((y) => _gpIris(y, x) && !(y.w && ids.has(y.id))) && !Object.entries(lewat).some(([k, v]) => v === g.id && k !== x.k && _gpIris({ m: k.split("|")[0], s: k.split("|")[1] }, x))).map((g) => {
    const S = GP.sibuk[g.id] || [], sini = S.filter((y) => !y.r), sana = S.find((y) => y.r), punya = JADWAL_CACHE.filter((j) => j.guru_id === g.id), mp = punya.some((j) => j.mapel_id === x.mp), kl = punya.some((j) => kls.has(j.kelas_id)), n = new Set(GP.tukar.filter((y) => y.guru_tujuan_id === g.id && y.status === "disetujui" && y.jenis !== "pindah" && !y.jadwal_tujuan_id && y.tanggal_asal.slice(0, 7) === GP.tgl.slice(0, 7)).map((y) => y.id)).size;
    const w = (GP.waktu[g.id] || {})[h], ttp = w === "x" || (Array.isArray(w) && !(Array.isArray(w[0]) ? w : [w]).some((r) => x.m >= r[0] && x.s <= r[1])), dekat = S.some((y) => y.s === x.m || y.m === x.s), dobel = Object.entries(lewat).some(([k, v]) => v === g.id && k !== x.k);
    const skor = (aju === g.id ? 200 : 0) + (mp ? 40 : 0) + (kl ? 15 : 0) + (sini.length ? 22 : sana ? 4 : -12) + (dekat ? 6 : 0) + (punya.length || sana ? 0 : -30) - sini.length * 4 - n * 7 - (ttp ? 45 : 0) - (dobel ? 9 : 0);
    const A = [aju === g.id && t("gpAAju"), mp && brT("gpAMapel", _abE(x.nm)), kl && t("gpAKelas"), sini.length ? brT("gpAAda", sini.length) : sana ? brT("gpALain", _abE(_gpRuang(sana.r))) : t("gpADatang"), n && brT("gpABln", n)].filter(Boolean);
    return { id: g.id, nama: g.nama, skor, A, ttp };
  }).sort((a, b) => b.skor - a.skor || a.nama.localeCompare(b.nama));
}
function _gpSarankan() { // pilihan awal: calon terbaik di tiap jam, satu per satu supaya tidak dobel
  const P = {}; _gpJam().forEach((x) => { if (x.beres) return; const c = _gpCalon(x, P)[0]; P[x.k] = x.k in GP.pilih && (GP.pilih[x.k] === "" || _gpCalon(x, P).some((y) => y.id === GP.pilih[x.k])) ? GP.pilih[x.k] : c ? c.id : ""; }); GP.pilih = P;
}
const _gpJumlah = () => _gpJam().filter((x) => !x.beres && GP.pilih[x.k]).length;

function _gpKartu(x) {
  const kls = [...new Set(x.L.map((j) => brKelasNama(j.kelas?.nama_kelas)))].map(_abE).join(", "), kep = `<header><span class="gp-w">${_hrSpan(x.m, x.s)}</span><b><bdi>${_abE(x.nm)}</bdi></b><small>${kls}</small></header>`;
  if (x.beres) return `<section class="bd-kt3 gp-jm gp-ok">${kep}<div class="gp-br"><span class="bd-cp bd-ok">${x.badal ? brT("gpOleh", `<bdi>${_abE(_gpNama(x.beres[0].guru_tujuan_id))}</bdi>`) : t("gpTukar")}</span>${x.badal ? `<span><button type="button" class="bd-tx" onclick="_gpKirimLagi('${x.beres[0].guru_tujuan_id}')">${t("gpKabari")}</button><button type="button" class="bd-tx nj-merah" onclick="_gpBatal('${_abE(x.k)}')">${t("gpBatal")}</button></span>` : ""}</div></section>`;
  const C = _gpCalon(x, GP.pilih), p = GP.pilih[x.k], atas = C.slice(0, 3), sisa = C.slice(3); if (p && !atas.some((c) => c.id === p)) { const c = C.find((y) => y.id === p); if (c) { atas.splice(2, 1, c); } }
  const lain = C.filter((c) => !atas.includes(c));
  return `<section class="bd-kt3 gp-jm">${kep}${C.length ? `<div class="gp-cl" role="group" aria-label="${t("gpJ")}">${atas.map((c) => `<button type="button" class="nj-pil" data-f="gp-${_abE(x.k)}-${c.id}" aria-pressed="${c.id === p}" onclick="_gpPilih('${_abE(x.k)}','${c.id}')">${_njAv(c.nama)}<span><b><bdi>${_abE(_namaSingkatTopbar(c.nama))}</bdi>${c === C[0] ? `<i>${t("gpSaran")}</i>` : ""}</b><small>${c.A.join(" · ")}</small>${c.ttp ? `<small class="gp-w2">${t("gpAWaktu")}</small>` : ""}</span></button>`).join("")}</div>
    <div class="gp-br">${lain.length ? `<select class="input" data-f="gp-l-${_abE(x.k)}" aria-label="${t("gpLain")}" onchange="_gpPilih('${_abE(x.k)}',this.value)"><option value="">${t("gpLain")} (${lain.length})</option>${lain.map((c) => `<option value="${c.id}">${_abE(_namaSingkatTopbar(c.nama))}</option>`).join("")}</select>` : "<span></span>"}<button type="button" class="bd-tx" aria-pressed="${!p}" onclick="_gpPilih('${_abE(x.k)}','')">${t("gpTdk")}</button></div>` : `<p class="gp-tk">${t("gpTiada")}</p>`}</section>`;
}
function _gpIsi() {
  if (!GP.siap) return loadingHTML(); if (GP.gagal) return `<section class="bd-kt3">${_abKosong("kalender", t("gpGMuat"), t("abGagalKet"), `<button type="button" class="btn btn-accent" onclick="GP.siap=false;_gpLukis();_gpMuat()">${t("abUlang")}</button>`)}</section>`;
  if (!GP.g) return `<section class="bd-kt3">${_abKosong("tukar", t("gp0"), t("gp0K"))}</section>`;
  const J = _gpJam(); if (!J.length) return `<section class="bd-kt3">${_abKosong("kalender", t("gpKos"), t("gpKosK"))}</section>`;
  return (GP.izin.some((x) => x.guru_id === GP.g) ? "" : `<p class="gp-in">${t("gpTanpaIzin")}</p>`) + J.map(_gpKartu).join("");
}
function _gpLukis() {
  const D = (STATE.daftarGuru || []).filter((g) => g.status_aktif !== false).slice().sort((a, b) => a.nama.localeCompare(b.nama)), ada = new Set(GP.hari.map((j) => j.guru_id)), I = GP.siap ? GP.izin.filter((x, i, a) => ada.has(x.guru_id) && a.findIndex((y) => y.guru_id === x.guru_id) === i) : [], n = GP.siap && !GP.gagal ? _gpJumlah() : 0, J = GP.siap && !GP.gagal ? _gpJam() : [];
  njLukis("gpJ", `${njKp("tukar", t("gpJ"), t("gpK"))}<section class="bd-kt3 gp-at"><div class="gp-2"><div class="field"><label class="form-label" for="gp-tgl">${t("gpTgl")}</label><input type="date" id="gp-tgl" class="input" value="${GP.tgl}" onchange="if(this.value)_gpKe({tgl:this.value})"></div><div class="field"><label class="form-label" for="gp-g">${t("gpG")}</label><select id="gp-g" class="input" onchange="_gpKe({g:this.value})"><option value="">${t("gpPilih")}</option>${D.map((g) => `<option value="${g.id}" ${g.id === GP.g ? "selected" : ""}>${_abE(g.nama)}</option>`).join("")}</select></div></div>
    ${I.length ? `<div class="gp-iz"><small>${t("gpAdaIzin")}</small>${I.map((x) => { const L = _gpJam(x.guru_id), ok = L.length && L.every((y) => y.beres); return `<button type="button" class="nj-chip gp-cp" aria-pressed="${x.guru_id === GP.g}" onclick="_gpKe({g:'${x.guru_id}'})"><b><bdi>${_abE(_gpNama(x.guru_id))}</bdi></b> ${t(x.jenis === "sakit" ? "gpSakit" : "gpIzin")}${x.status_verifikasi === "menunggu" ? `, ${t("gpTunggu")}` : ""}${ok ? ` · <em>${t("gpBeres")}</em>` : ""}</button>`; }).join("")}</div>` : ""}</section>
    <div id="gp-isi">${_gpIsi()}</div>${GP.g && J.some((x) => !x.beres) ? `<footer class="nj-kk"><button type="button" class="btn btn-accent" id="gp-ok" ${n ? "" : "disabled"} onclick="_gpSimpan()">${n > 1 ? brT("gpSimpan", n) : t(n ? "gpSimpan1" : "gpHari0")}</button></footer>` : ""}`);
}
async function _gpKe(o) { // ganti guru atau tanggal: isi lama tetap tampil sampai yang baru siap
  const tglBaru = o.tgl && o.tgl !== GP.tgl, arah = tglBaru && o.tgl < GP.tgl ? -1 : 1; Object.assign(GP, o); GP.pilih = {};
  if (tglBaru) { qs("gp-isi")?.setAttribute("aria-busy", "true"); const no = GP.no + 1; await _gpMuat(true); if (GP.no === no && njAda("gpJ")) gkGeser(() => [qs("gp-isi")], () => { qs("gp-isi").removeAttribute("aria-busy"); _gpLukis(); }, arah); return; }
  if (!GP.siap || GP.gagal) return; _gpSarankan(); gkGeser(() => [qs("gp-isi")], _gpLukis, arah);
}
async function _gpSegar() { if (!njAda("gpJ")) return gpBuka({ tgl: GP.tgl, g: GP.g }); await _gpMuat(true); if (njAda("gpJ")) _gpLukis(); }
function _gpPilih(k, id) { GP.pilih[k] = id; _gpLukis(); }

// ── Simpan ──
let _gpSibukSimpan = false;
async function _gpSimpan() {
  if (_gpSibukSimpan || !_gpBoleh()) return; const mau = { ...GP.pilih }, tgl = GP.tgl, g = GP.g; _gpSibukSimpan = true; setGlobalLoading(true, t("gpSimpan1"));
  try {
    await _gpMuat(true); const J = _gpJam().filter((x) => !x.beres && mau[x.k]); // dicek ulang dengan data terbaru
    if (!J.length || J.some((x) => !_gpCalon(x, mau).some((c) => c.id === mau[x.k]))) { GP.pilih = mau; _gpSarankan(); _gpLukis(); return void toast(t("gpBasi"), "warn"); }
    const kini = new Date().toISOString();
    for (const x of J) for (const j of x.L) {
      if (x.ada.some((y) => y.jadwal_asal_id === j.id)) continue;
      const isi = { guru_pengaju_id: g, jadwal_asal_id: j.id, tanggal_asal: tgl, jenis: "tukar", guru_tujuan_id: mau[x.k], jadwal_tujuan_id: null, tanggal_tujuan: tgl, status: "disetujui", catatan_kepsek: "Guru Pengganti (Admin)", diproses_at: kini }, lama = x.tunggu.find((y) => y.jadwal_asal_id === j.id);
      _gpCek(lama ? await supa.from("tukar_jadwal").update({ ...isi, jam_mulai_baru: null, jam_selesai_baru: null }).eq("id", lama.id).select() : await supa.from("tukar_jadwal").insert(isi).select());
    }
    GP.pilih = {}; await _gpMuat(true); if (typeof rgpSegar === "function") rgpSegar(); if (typeof refreshKepsekBadge === "function") refreshKepsekBadge(); _gpWa(J.map((x) => mau[x.k]));
  } catch (e) { console.error(e); toast(brT("gpGagal", e.message || e), "err"); GP.pilih = mau; await _gpMuat(true); _gpSarankan(); if (njAda("gpJ")) _gpLukis(); }
  finally { _gpSibukSimpan = false; setGlobalLoading(false); }
}
async function _gpBatal(k) {
  const x = _gpJam().find((y) => y.k === k); if (!x || !x.badal || !_gpBoleh()) return; const g = x.beres[0].guru_tujuan_id;
  if (!(await konfirmasiTema(t("gpBtT"), { judul: t("gpBatal"), teksYa: t("gpBtY"), ikon: "↩️" }))) return void _gpSegar();
  try {
    const S = _gpCek(await supa.from("absensi_sesi").select("id,jam_masuk,jadwal_id").eq("guru_id", g).eq("tanggal", GP.tgl).in("jadwal_id", x.L.map((j) => j.id)));
    if (S.some((s) => s.jam_masuk)) toast(brT("gpBtAbs", _gpNama(g)), "warn");
    else { for (const y of x.beres) _gpCek(await supa.from("tukar_jadwal").update({ status: "ditolak", catatan_kepsek: "Pengganti dibatalkan (Admin)", diproses_at: new Date().toISOString() }).eq("id", y.id).select()); toast(t("gpBtOk"), "ok"); if (typeof rgpSegar === "function") rgpSegar(); }
  } catch (e) { console.error(e); toast(brT("gpGagal", e.message || e), "err"); }
  _gpSegar();
}

// ── Pesan WA (selalu bahasa Indonesia), satu pesan untuk satu guru pengganti ──
function _gpPesan(id) {
  const L = _gpJam().filter((x) => x.badal && x.ada.some((y) => y.guru_tujuan_id === id)), tugas = [...new Set(GP.izin.filter((x) => x.guru_id === GP.g).map((x) => String(x.tugas || "").trim()).filter(Boolean))].join("\n");
  const kls = (x) => [...new Set(x.L.map((j) => "Kelas " + formatKelasLabel(j.kelas?.nama_kelas || "-").replace(/^kelas\s*/i, "").replace(/\s*\bPKBM\b/i, "").trim()))].join(", "), tg = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date(GP.tgl + "T12:00:00+08:00"));
  return `Assalamu'alaikum warahmatullahi wabarakatuh, ${_gpNama(id)}.\n\nMohon bantuannya menggantikan *${_gpNama(GP.g)}* yang berhalangan mengajar pada *${tg}*:\n${L.map((x) => `• *${_abPukul(x.m)}–${_abPukul(x.s)}*, ${kls(x)}, ${x.nm}`).join("\n")}${tugas ? `\n\nTugas untuk kelas: ${tugas}` : ""}\n\nJadwal ini sudah muncul di menu *Absen* pada tanggal tersebut. Silakan absen masuk, isi jurnal, lalu absen pulang seperti biasa. Bila berhalangan, mohon segera kabari kami.\n\nJazakumullahu khairan.`;
}
function _gpWa(ids) {
  const U = [...new Set(ids)]; GP.kirim = Object.fromEntries(U.map((id) => [id, _gpPesan(id)]));
  njLukis("gpJ", `${njKp("megafon", t("gpWa"), t("gpWaK"))}${U.map((id) => { const w = normalisasiNomorWa((LOOKUP.guruAll || []).find((g) => g.id === id)?.no_wa); return `<section class="bd-kt3 gp-wa"><h4><bdi>${_abE(_gpNama(id))}</bdi></h4><div class="wa-pratinjau" dir="ltr">${_abE(GP.kirim[id]).replace(/\n/g, "<br>").replace(/\*([^*]+)\*/g, "<b>$1</b>")}</div><div class="gp-tb">${w.valid ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/${w.nomor}?text=${encodeURIComponent(GP.kirim[id])}">${t("gpWaB")}</a>` : `<span class="gp-w2">${t("gpNoWa")}</span>`}<button type="button" class="btn btn-outline" onclick="njSalin(GP.kirim['${id}'])">${t("gpSalin")}</button></div></section>`; }).join("")}<footer class="nj-kk"><button type="button" class="btn btn-accent" onclick="_gpLukis()">${t("gpSelesai")}</button></footer>`);
  const P = qs("modal-panel"); if (P) P.scrollTop = 0;
}
function _gpKirimLagi(id) { _gpWa([id]); }
