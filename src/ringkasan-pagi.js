// ============================================================
//  RINGKASAN PAGI (Beranda admin, Kepala PKBM, TU) — satu daftar berisi semua yang perlu diselesaikan hari itu.
//  Menggantikan kartu "Perlu keputusan": jam tanpa pengganti, siswa sering tidak hadir, jurnal belum lengkap, dan bukti
//  transfer ditambahkan ke daftar yang sama (_brnTugas, src/beranda-baru.js). Awalan: rgp. Dimuat sesudah beranda-baru.js.
//  Hemat kuota: kehadiran siswa dan jurnal memakai data yang memang sudah dibaca Beranda; nomor WA wali baru dibaca saat dibuka.
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["rgpPagi", "Ringkasan Pagi", "Morning Summary", "ملخص الصباح"], ["rgpHari", "Ringkasan Hari Ini", "Today's Summary", "ملخص اليوم"], ["rgpSiap", "Persiapan {0}", "Preparing for {0}", "الاستعداد ليوم {0}"],
  ["rgpK1", "{0} hal mendesak dan {1} hal lain perlu dilihat.", "Urgent: {0}. Other items to review: {1}.", "العاجل: {0}، وأمور أخرى للمراجعة: {1}."], ["rgpK2", "Tidak ada yang mendesak. {0} hal perlu dilihat.", "Nothing urgent. Items to review: {0}.", "لا يوجد أمر عاجل. للمراجعة: {0}."], ["rgpK3", "{0} hal mendesak perlu diselesaikan.", "Urgent items to resolve: {0}.", "أمور عاجلة تحتاج إلى حل: {0}."], ["rgpK0", "Alhamdulillah, semua sudah beres.", "Alhamdulillah, everything is settled.", "الحمد لله، كل شيء على ما يرام."],
  ["rgpKirim", "Kirim ringkasan", "Send summary", "إرسال الملخص"], ["rgpKirimK", "Nama siswa dan pembayaran tidak ikut dikirim.", "Student names and payments are left out.", "لا تُرسل أسماء الطلاب ولا المدفوعات."], ["rgpWa", "Kirim lewat WA", "Send via WhatsApp", "إرسال عبر واتساب"], ["rgpSalin", "Salin", "Copy", "نسخ"],
  ["rgpKls", "{0} jam mengajar belum ada pengganti", "Class periods without a substitute: {0}", "حصص بلا معلم بديل: {0}"], ["rgpKlsB", "Cari pengganti", "Find substitute", "ابحث عن بديل"], ["rgpSakit", "sakit", "sick", "مريض"], ["rgpIzin", "izin", "on leave", "مستأذن"], ["rgpAcc", "menunggu persetujuan", "awaiting approval", "بانتظار الموافقة"], ["rgpNJam", "{0} jam", "periods: {0}", "الحصص: {0}"],
  ["rgpSis", "{0} siswa sering tidak hadir", "Students often absent: {0}", "طلاب يتكرر غيابهم: {0}"], ["rgpSisJ", "Siswa Sering Tidak Hadir", "Students Often Absent", "الطلاب المتكرر غيابهم"], ["rgpSisK", "Tidak hadir 3 hari atau lebih, atau alpa 2 hari atau lebih, dalam {0} hari belajar terakhir.", "Absent 3 days or more, or unexcused 2 days or more, in the last {0} school days.", "غاب 3 أيام أو أكثر، أو يومين أو أكثر بلا عذر، خلال آخر {0} أيام دراسية."], ["rgpSisR", "Tidak hadir {0} dari {1} hari", "Absent {0} of {1} days", "غاب {0} من {1} أيام"], ["rgpMasuk", "Sudah masuk lagi", "Back in class", "عاد إلى الصف"], ["rgpOrtu", "WA orang tua", "Message parents", "مراسلة ولي الأمر"], ["rgpTanpaWa", "Nomor WA belum ada", "No WhatsApp number", "لا يوجد رقم واتساب"],
  ["rgpH", "Hadir", "Present", "حاضر"], ["rgpS", "Sakit", "Sick", "مريض"], ["rgpI", "Izin", "Excused", "مستأذن"], ["rgpA", "Alpa", "Unexcused", "غائب بلا عذر"], ["rgpX", "Belum tercatat", "Not recorded", "غير مسجل"],
  ["rgpJur", "{0} catatan mengajar belum lengkap", "Incomplete teaching records: {0}", "سجلات تدريس غير مكتملة: {0}"], ["rgpJurK", "{0} guru, 14 hari terakhir", "Teachers: {0}, last 14 days", "عدد المعلمين: {0}، آخر 14 يومًا"], ["rgpJurJ", "Catatan Mengajar Belum Lengkap", "Incomplete Teaching Records", "سجلات التدريس غير المكتملة"], ["rgpJurKet", "Dari 14 hari terakhir. Sesi hari ini belum dihitung.", "From the last 14 days. Today is not counted yet.", "خلال آخر 14 يومًا، ولا يشمل اليوم."], ["rgpNJur", "{0} jurnal", "journals: {0}", "السجلات: {0}"], ["rgpNPul", "{0} absen pulang", "check-outs: {0}", "تسجيل الانصراف: {0}"], ["rgpIngat", "Ingatkan", "Remind", "تذكير"], ["rgpBantu", "Bantu lengkapi", "Help complete", "المساعدة في الإكمال"], ["rgpDis", "Lihat kedisiplinan", "View discipline", "عرض الانضباط"],
  ["rgpByr", "{0} bukti transfer menunggu diperiksa", "Transfer receipts to check: {0}", "إيصالات تحويل بانتظار المراجعة: {0}"], ["rgpByrL", "paling lama {0} hari", "oldest: {0} days", "الأقدم منذ {0} يومًا"], ["rgpSpp", "{0} siswa belum tercatat lunas SPP {1}", "Tuition for {1} not recorded as paid: {0}", "رسوم {1} غير المسجلة كمدفوعة: {0}"], ["rgpSppK", "Dari Portal Wali dan catatan tunai", "From the Parent Portal and cash records", "من بوابة أولياء الأمور والسجلات النقدية"],
  ["rgpOkK", "Tidak ada jam yang menunggu pengganti", "No periods waiting for a substitute", "لا توجد حصص بانتظار بديل"], ["rgpOkG", "{0} jam sudah ada pengganti", "Periods covered: {0}", "حصص تم توفير بديل لها: {0}"], ["rgpOkS", "Kehadiran siswa baik", "Student attendance is good", "حضور الطلاب جيد"], ["rgpOkJ", "Catatan mengajar lengkap", "Teaching records complete", "سجلات التدريس مكتملة"], ["rgpOkB", "Bukti transfer sudah diperiksa", "All receipts checked", "تمت مراجعة الإيصالات"], ["rgpGalat", "Sebagian data belum bisa dimuat", "Some data could not be loaded", "تعذّر تحميل بعض البيانات"], ["rgpTutup", "Selesai", "Done", "تم"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const RGP = { kas: null };
const _rgpNama = (id) => _namaSingkatTopbar((LOOKUP.guruAll || []).find((g) => g.id === id)?.nama || (STATE.daftarGuru || []).find((g) => g.id === id)?.nama || "-");
const _rgpWaGuru = (id) => normalisasiNomorWa((LOOKUP.guruAll || []).find((g) => g.id === id)?.no_wa || (STATE.daftarGuru || []).find((g) => g.id === id)?.no_wa);
const _rgpHadir = (s) => s === "hadir" || s === "hadir_bersyarat";
const _rgpTglId = (iso, o = { weekday: "long", day: "numeric", month: "long" }) => new Intl.DateTimeFormat("id-ID", o).format(_brnTgl(iso)); // pesan WA selalu bahasa Indonesia

// ── 1. DATA (dipanggil dari _brnAmbil) ──
async function rgpAmbil(d, tgl) {
  const tugas = [];
  if (tgl) tugas.push((async () => { const r = await supaSemua.from("pengajuan_izin_sakit").select("guru_id,jenis,status_verifikasi,dihapus").eq("tanggal", tgl).neq("status_verifikasi", "ditolak"); if (r.error) throw r.error; d.berhalangan = (r.data || []).filter((x) => !x.dihapus); })());
  if (typeof bywBoleh === "function" && bywBoleh() && _brnMenu("bayar-wali")) tugas.push((async () => {
    const ruang = STATE.ruang, K = RGP.kas && RGP.kas.ruang === ruang && Date.now() - RGP.kas.t < 900000 ? RGP.kas : null;
    if (!K) { const [kirim, manual] = await Promise.all([_kvAmbil("bayar:kirim", {}), _kvAmbil("bayar:manual", {})]); RGP.kas = { ruang, t: Date.now(), ..._rgpHitungKas(Object.values(kirim || {}), manual || {}, d.hari.slice(0, 7)) }; }
    d.kasWali = RGP.kas;
  })());
  (await Promise.allSettled(tugas)).forEach((r) => { if (r.status === "rejected") { console.warn("Ringkasan pagi:", r.reason); d.tungguGalat = true; } });
}
function _rgpHitungKas(K, manual, bln) {
  const w = K.filter((k) => k.status === "tunggu"), lunas = new Set(K.filter((k) => k.jenis === "spp" && k.status === "terima" && (k.bulan || []).includes(bln)).map((k) => k.s)), cek = new Set(w.filter((k) => k.jenis === "spp" && (k.bulan || []).includes(bln)).map((k) => k.s));
  Object.entries(manual).forEach(([k, v]) => { if (v && k.endsWith("|" + bln)) lunas.add(k.split("|")[0]); });
  return { bln, tunggu: w.length, rp: w.reduce((a, k) => a + Number(k.nominal || 0), 0), lama: w.length ? Math.max(0, Math.floor((Date.now() - Math.min(...w.map((k) => +k.t || Date.now()))) / 864e5)) : 0, lunas: [...lunas], cek: [...cek] };
}
// siswa yang sering tidak hadir pada hari-hari belajar terakhir (paling banyak 6)
function rgpSiswa(d, rekap, murid) {
  const H = [...new Set(rekap.map((r) => r.tanggal))].sort().slice(-6), P = {}; rekap.forEach((r) => { if (H.includes(r.tanggal)) (P[r.siswa_id] = P[r.siswa_id] || {})[r.tanggal] = r.status_harian; });
  const kls = new Map(LOOKUP.kelas.map((k) => [k.id, k.nama_kelas]));
  d.sering = murid.filter((s) => P[s.id]).map((s) => { const st = H.map((h) => P[s.id][h] || ""), n = (x) => st.filter((y) => y === x).length, ada = st.filter(Boolean); return { id: s.id, nama: s.nama || "-", kelas: kls.get(s.kelas_id) || "-", st, A: n("alpha"), S: n("sakit"), I: n("izin"), tak: ada.filter((x) => !_rgpHadir(x)).length, masuk: _rgpHadir(ada[ada.length - 1]) }; })
    .filter((x) => x.tak >= 3 || x.A >= 2).sort((a, b) => a.masuk - b.masuk || b.A - a.A || b.tak - a.tak || a.nama.localeCompare(b.nama));
  d.seringH = H;
}
function rgpJurnal(d, L) { // L: sesi 14 hari terakhir yang belum lengkap, tanpa izin dan sakit
  const G = {}; L.forEach((s) => { const jur = !s.jurnal_id, pul = !jur && !s.jam_pulang && !s.hadir_bersyarat; if ((!jur && !pul) || !s.guru_id) return; const g = (G[s.guru_id] = G[s.guru_id] || { id: s.guru_id, jur: 0, pul: 0, T: {} }), x = (g.T[s.tanggal] = g.T[s.tanggal] || { jur: 0, pul: 0 }); if (jur) { g.jur++; x.jur++; } else { g.pul++; x.pul++; } });
  d.belumLengkap = Object.values(G).sort((a, b) => b.jur + b.pul - a.jur - a.pul);
}

// ── 2. HITUNGAN ──
// jam milik guru yang berhalangan dan belum digantikan; yang sudah lewat atau sudah dipindah tidak dihitung
function _rgpKosong(d) {
  if (!d.berhalangan || !d.peta) return null; const I = new Map(d.berhalangan.map((x) => [x.guru_id, x])), G = {}, kini = _brnKini();
  d.peta.forEach((m) => { const j = m.jadwal, i = I.get(j.guru_id); if (!i || /Dipindah/.test(m.labelKhusus || "") || (m.sesi && m.sesi.jam_masuk) || (d.belajar && _brnMenit(j.jam_selesai || j.jam_mulai) <= kini)) return; const g = (G[j.guru_id] = G[j.guru_id] || { id: j.guru_id, jenis: i.jenis, tunggu: i.status_verifikasi === "menunggu", J: new Set(), L: [] }); g.J.add(`${j.jam_mulai}|${j.mapel_id}`); g.L.push(j); });
  return Object.values(G).sort((a, b) => b.J.size - a.J.size);
}
const _rgpBadal = (d) => (d.peta || []).filter((m) => /Menggantikan/.test(m.jadwal._tukarLabel || "") && !(d.berhalangan || []).some((x) => x.guru_id === m.jadwal.guru_id));
const _rgpNBadal = (d) => new Set(_rgpBadal(d).map((m) => `${m.jadwal.guru_id}|${m.jadwal.jam_mulai}`)).size;
const _rgpNJam = (K) => K.reduce((a, g) => a + g.J.size, 0);
const _rgpDaftar = (A, n = 3) => A.slice(0, n).join(STATE.lang === "ar" ? "، " : ", ") + (A.length > n ? ` +${A.length - n}` : "");
const _rgpBelum = (d) => (d.belumLengkap || []).reduce((a, g) => a + g.jur + g.pul, 0);
const _rgpBln = (b) => new Intl.DateTimeFormat(brLokal(), { month: "long" }).format(_brnTgl(b + "-15"));
// baris untuk daftar tugas Beranda: [ikon, judul, keterangan, tombol, status, label, aksi]
function rgpBaris(d) {
  const a = [], K = _rgpKosong(d) || [], S = d.sering || [], B = d.belumLengkap || [], W = d.kasWali;
  if (K.length) a.push(["papan", brT("rgpKls", _rgpNJam(K)), _rgpDaftar(K.map((g) => `<bdi>${_brnE(_rgpNama(g.id))}</bdi> (${t(g.jenis === "sakit" ? "rgpSakit" : "rgpIzin")}${g.tunggu ? (STATE.lang === "ar" ? "، " : ", ") + t("rgpAcc") : ""})`), 2), t("rgpKlsB"), "no", d.belajar ? t("brMendesak") : _brnLagi(_brnSelisih(d.hari, d.petaTgl)), () => (typeof gpBuka === "function" && _gpBoleh() ? gpBuka({ g: K[0].id, tgl: d.petaTgl }) : showPage("kepsek", "page-kepsek", "menuKepsek"))]);
  if (S.length) a.push(["topi", brT("rgpSis", S.length), _rgpDaftar(S.map((s) => `<bdi>${_brnE(s.nama)}</bdi>`), 2), t("brLihat"), "jr", t("brPekanIni"), () => rgpBukaSiswa()]);
  if (B.length) a.push(["jurnal", brT("rgpJur", _rgpBelum(d)), brT("rgpJurK", B.length), t("brLihat"), "jr", t("brMenunggu"), () => rgpBukaJurnal()]);
  if (W) {
    const buka = () => { RGP.kas = null; BRN.t = 0; _brnMenu("bayar-wali")?.click(); }, sisa = d.siswa ? Math.max(0, d.siswa - W.lunas.length - W.cek.length) : 0;
    if (W.tunggu) a.push(["koin", brT("rgpByr", W.tunggu), formatRupiah(W.rp) + (W.lama ? ` · ${brT("rgpByrL", W.lama)}` : ""), t("brPeriksa"), W.lama >= 7 ? "no" : "jr", W.lama >= 7 ? t("brMendesak") : t("brMenunggu"), buka]);
    if (sisa && W.lunas.length && +d.hari.slice(8) >= 10) a.push(["nota", brT("rgpSpp", sisa, _rgpBln(W.bln)), t("rgpSppK"), t("brLihat"), "", t("brBulanIni"), buka]);
  }
  return a;
}
function _rgpBeres(d) { // yang sudah beres disebut singkat, hanya bila datanya memang berhasil dibaca
  const a = [], K = _rgpKosong(d), n = _rgpNBadal(d); if (K && d.peta.length && (!K.length || n)) a.push(n ? brT("rgpOkG", n) : t("rgpOkK"));
  if (d.sering && !d.sering.length && d.seringH.length) a.push(t("rgpOkS")); if (d.belumLengkap && !d.belumLengkap.length) a.push(t("rgpOkJ")); if (d.kasWali && !d.kasWali.tunggu) a.push(t("rgpOkB")); return a;
}

// ── 3. KARTU ──
function rgpKartu(d, k) {
  const A = _brnTugas(d), M = A.filter((x) => x[4] === "no"), T = BRN.saring === "no" && M.length ? M : A, ok = _rgpBeres(d), galat = d.tungguGalat || !d.peta || !d.sering, lain = A.length - M.length;
  const judul = !d.belajar && d.petaTgl ? brT("rgpSiap", _brnTeks(d.petaTgl, { weekday: "long", day: "numeric", month: "long" })) : t(_brnKini() < 660 ? "rgpPagi" : "rgpHari");
  const pilih = M.length && lain ? `<div class="bd-pl" role="group" aria-label="${t("brSaring")}" data-gk-isi="#rgp-g">${[["semua", brT("brSemua", A.length)], ["no", brT("brMendesakN", M.length)]].map(([v, n]) => `<button type="button" aria-pressed="${BRN.saring === v}" ${_brnAksi(() => { BRN.saring = v; brnGambar(); })}>${n}</button>`).join("")}</div>` : "";
  const ket = !A.length ? (galat ? "" : t("rgpK0")) : M.length ? (lain ? brT("rgpK1", M.length, lain) : brT("rgpK3", M.length)) : brT("rgpK2", lain);
  return `<section class="bd-kt3 bd-g rgp ${k}" style="--n:5"><div class="bd-hd"><div class="rgp-j"><h2>${judul}</h2><p>${ket}</p></div>${pilih}<button type="button" class="bd-ak" ${_brnAksi(() => rgpKirim())}>${t("rgpKirim")}</button></div>
    ${T.length ? `<div class="rgp-g" id="rgp-g">${T.map((x) => `<div class="bd-tg rgp-${x[4] || "bi"}">${_brnIkon(x[0])}<div><b>${x[1]}</b><small data-angka-diam>${x[2]}</small></div><span class="bd-cp ${x[4] ? "bd-" + x[4] : ""}">${x[5]}</span><button type="button" class="bd-ak" ${_brnAksi(x[6])}>${x[3]}</button></div>`).join("")}</div>` : galat ? "" : _brnSunyi("medali", t("brBeres"), t("brBeresKet"))}
    ${ok.length || galat ? `<ul class="rgp-ok" data-angka-diam>${ok.map((x) => `<li>${_brnSvg("ok")}${x}</li>`).join("")}${galat ? `<li class="rgp-gl">${_brnSvg("no")}${t("rgpGalat")}</li>` : ""}</ul>` : ""}</section>`;
}
// dipanggil sesudah pengganti ditetapkan atau dibatalkan, supaya Beranda ikut benar
function rgpSegar() { BRN.t = 0; if (STATE.currentPage === "dashboard") brnMuat(true); }

// ── 4. JENDELA ──
const _rgpKaki = (x = "") => `<footer class="nj-kk">${x}<button type="button" class="btn btn-accent" onclick="closeModal()">${t("rgpTutup")}</button></footer>`;
const _rgpTautWa = (w, pesan, teks, kelas = "btn btn-wa") => (w.valid ? `<a class="${kelas}" target="_blank" rel="noopener" href="https://wa.me/${w.nomor}?text=${encodeURIComponent(pesan)}">${teks}</a>` : `<small class="rgp-tw">${t("rgpTanpaWa")}</small>`);
async function rgpBukaSiswa() {
  const d = BRN.d; if (!d || !d.sering) return; const H = d.seringH, KD = { hadir: "H", hadir_bersyarat: "H", sakit: "S", izin: "I", alpha: "A", "": "X" };
  const lukis = (wa) => njLukis("rgpS", `${njKp("topi", t("rgpSisJ"), brT("rgpSisK", H.length))}<div class="rgp-d" data-angka-diam>${d.sering.map((s) => `<section class="bd-kt3 rgp-s"><header>${_njAv(s.nama)}<div><b><bdi>${_brnE(s.nama)}</bdi></b><small>${_brnE(_brnKelas(s.kelas))} · ${brT("rgpSisR", s.tak, s.st.filter(Boolean).length)}</small></div>${s.masuk ? `<span class="bd-cp bd-ok">${t("rgpMasuk")}</span>` : ""}</header><div class="rgp-kk"><ol>${s.st.map((x, i) => { const c = KD[x] || "X"; return `<li class="rgp-${c}" title="${t("rgp" + c)}"><small>${_brnTeks(H[i], { weekday: "short" })}</small><b>${c === "X" ? "–" : c}</b><span class="rgp-pb">${t("rgp" + c)}</span></li>`; }).join("")}</ol>${wa ? _rgpTautWa(wa[s.id] || { valid: false }, _rgpPesanOrtu(s), t("rgpOrtu")) : `<span class="rgp-tw" aria-busy="true">…</span>`}</div></section>`).join("")}</div><p class="rgp-lg">${["H", "S", "I", "A"].map((c) => `<span class="rgp-${c}"><b>${c}</b>${t("rgp" + c)}</span>`).join("")}</p>${_rgpKaki()}`);
  lukis(null); const wa = {};
  try { const r = await supa.from("siswa").select("id,no_wa_ayah,no_wa_ibu").in("id", d.sering.map((s) => s.id)); if (r.error) throw r.error; (r.data || []).forEach((s) => { const a = normalisasiNomorWa(s.no_wa_ayah), b = normalisasiNomorWa(s.no_wa_ibu); wa[s.id] = a.valid ? a : b; }); } catch (e) { console.warn("Nomor wali:", e); }
  if (njAda("rgpS")) lukis(wa);
}
function _rgpPesanOrtu(s) {
  const R = [s.A && `${s.A} hari tanpa keterangan`, s.S && `${s.S} hari sakit`, s.I && `${s.I} hari izin`].filter(Boolean).join(", "), kl = "Kelas " + formatKelasLabel(s.kelas).replace(/^kelas\s*/i, "").replace(/\s*\bPKBM\b/i, "").trim();
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nBapak/Ibu orang tua dari *${s.nama}* (${kl}), semoga ananda dan keluarga dalam keadaan baik.\n\nKami mencatat ananda tidak hadir ${s.tak} dari ${s.st.filter(Boolean).length} hari belajar terakhir (${R}). ${s.masuk ? "Alhamdulillah ananda sudah masuk kembali. " : ""}Bila ada kendala, mohon kabari kami supaya bisa kami bantu.\n\nJazakumullahu khairan.\nPKBM Al-Umm`;
}
function rgpBukaJurnal() {
  const d = BRN.d; if (!d || !d.belumLengkap) return; const rinci = (g) => [g.jur && brT("rgpNJur", g.jur), g.pul && brT("rgpNPul", g.pul)].filter(Boolean).join(" · ");
  njLukis("rgpJ", `${njKp("jurnal", t("rgpJurJ"), t("rgpJurKet"))}<div class="rgp-d" data-angka-diam>${d.belumLengkap.map((g) => `<section class="bd-kt3 rgp-s"><header>${_njAv(_rgpNama(g.id))}<div><b><bdi>${_brnE(_rgpNama(g.id))}</bdi></b><small>${rinci(g)}</small></div>${_rgpTautWa(_rgpWaGuru(g.id), _rgpPesanGuru(g), t("rgpIngat"))}</header><p class="rgp-tg">${Object.keys(g.T).sort().map((x) => `<span>${_brnTeks(x, { weekday: "short", day: "numeric", month: "short" })}</span>`).join("")}</p></section>`).join("")}</div>${_rgpKaki(`${_brnAda("kepsek") ? `<button type="button" class="btn btn-outline" onclick="closeModal();_keLupaJurnalKepsek()">${t("rgpBantu")}</button>` : ""}<button type="button" class="btn btn-outline" onclick="bukaKedisiplinan('bulan')">${t("rgpDis")}</button>`)}`);
}
function _rgpPesanGuru(g) {
  return `Assalamu'alaikum warahmatullahi wabarakatuh, ${_rgpNama(g.id)}.\n\nMohon bantuannya melengkapi catatan mengajar berikut:\n${Object.keys(g.T).sort().map((x) => `• ${_rgpTglId(x)}: ${[g.T[x].jur && `${g.T[x].jur} jurnal`, g.T[x].pul && `${g.T[x].pul} absen pulang`].filter(Boolean).join(", ")}`).join("\n")}\n\nBila ada yang tidak bisa diisi lagi, silakan kabari admin.\n\nJazakumullahu khairan.`;
}
function _rgpTeks(d) {
  const K = _rgpKosong(d) || [], B = {}, S = {}, w = d.tunggu || {}, P = [], ruang = (RG.daftar.find((x) => x.id === STATE.ruang) || {}).nama || "PKBM Al-Umm", kn = (n) => "Kelas " + formatKelasLabel(n).replace(/^kelas\s*/i, "").replace(/\s*\bPKBM\b/i, "").trim();
  _rgpBadal(d).forEach((m) => { const asal = String(m.jadwal._tukarLabel).replace(/^.*?Menggantikan\s*/, ""); (B[asal] = B[asal] || new Set()).add(_namaSingkatTopbar(m.jadwal.guru?.nama || "-")); }); (d.sering || []).forEach((s) => { S[s.kelas] = (S[s.kelas] || 0) + 1; });
  const halangan = [...K.map((g) => `• ${_rgpNama(g.id)} (${g.jenis === "sakit" ? "sakit" : "izin"}): ${g.J.size} jam *belum ada pengganti*`), ...Object.entries(B).map(([a, x]) => `• ${_namaSingkatTopbar(a)}: digantikan ${[...x].join(", ")}`)];
  if (d.peta && d.berhalangan) P.push(halangan.length ? `*Guru berhalangan*\n${halangan.join("\n")}` : "*Guru berhalangan*\nTidak ada jam yang menunggu pengganti.");
  if (d.belumLengkap) P.push(d.belumLengkap.length ? `*Catatan mengajar belum lengkap* (14 hari terakhir)\n${d.belumLengkap.map((g) => `• ${_rgpNama(g.id)}: ${g.jur + g.pul}`).join("\n")}` : "*Catatan mengajar*\nSemua sudah lengkap.");
  if (d.sering && d.seringH.length) P.push(d.sering.length ? `*Siswa sering tidak hadir*\n${Object.keys(S).sort((a, b) => a.localeCompare(b, "id", { numeric: true })).map((k) => `• ${kn(k)}: ${S[k]} siswa`).join("\n")}` : "*Siswa sering tidak hadir*\nTidak ada.");
  const m = [w.izin && `${w.izin} izin guru`, w.tukar && `${w.tukar} tukar jam`, w.ajuan && `${w.ajuan} pengajuan jurnal`].filter(Boolean); if (m.length) P.push(`*Menunggu persetujuan*\n${m.join(", ")}`);
  return `*Ringkasan ${ruang}*\n${_rgpTglId(d.petaTgl || d.hari, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}\n\n${P.join("\n\n")}`;
}
function rgpKirim() {
  const d = BRN.d; if (!d) return; const x = (RGP.teks = _rgpTeks(d));
  njLukis("rgpK", `${njKp("megafon", t("rgpKirim"), t("rgpKirimK"))}<div class="wa-pratinjau rgp-wa" dir="ltr">${_brnE(x).replace(/\n/g, "<br>").replace(/\*([^*]+)\*/g, "<b>$1</b>")}</div><footer class="nj-kk"><button type="button" class="btn btn-outline" onclick="njSalin(RGP.teks)">${t("rgpSalin")}</button><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x)}">${t("rgpWa")}</a></footer>`);
}
