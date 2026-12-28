// ============================================================
//  ABSEN MENGAWAS BARU — tampilan saja; menyimpan tetap lewat juAbsenMengawas, juJurnalMengawas, juPulangMengawas, izmKirim.
//  Memakai komponen ab- (absen-baru) dan bd- (Beranda). Dimuat setelah absen-baru.js.
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["awKini", "Sedang mengawas", "Supervising now", "المراقبة جارية"], ["awNanti", "Sesi berikutnya", "Next session", "الجلسة القادمة"], ["awTutup", "Sesi sudah selesai", "Session has ended", "انتهت الجلسة"],
  ["awSesi", "Sesi {0}", "Session {0}", "الجلسة {0}"], ["awRuang", "Ruang {0}", "Room {0}", "القاعة {0}"],
  ["awRekan", "Mengawas bersama", "Supervising with", "المراقبة مع"], ["awSendiri", "Mengawas sendiri", "Supervising alone", "مراقبة منفردة"], ["awSendiriKet", "Tidak ada rekan di sesi ini", "No partner in this session", "لا يوجد زميل في هذه الجلسة"],
  ["awKetMasuk", "Tekan saat mulai mengawas, sampai pukul {0}", "Tap when you start, until {0}", "اضغط عند بدء المراقبة، حتى الساعة {0}"],
  ["awKetJurnal", "Catat siswa yang hadir. Absen pulang terbuka pukul {0}", "Record student attendance. Check-out opens at {0}", "سجّل حضور الطلاب. يُفتح الانصراف الساعة {0}"],
  ["awKetOto", "Jurnal yang masih kosong akan diisi otomatis", "An empty journal will be filled automatically", "سيُملأ السجل الفارغ تلقائيًا"],
  ["awIsiDulu", "Isi jurnal sendiri", "Fill the journal myself", "ملء السجل بنفسي"],
  ["awRampung", "Alhamdulillah, tugas mengawas selesai", "Alhamdulillah, supervision is done", "الحمد لله، اكتملت المراقبة"], ["awRampungKet", "Sesi: {0}. Kehadiran dan jurnal sudah lengkap. Jazakumullahu khairan.", "Sessions: {0}. Attendance and journals are complete. Jazakumullahu khairan.", "الجلسات: {0}. اكتمل الحضور والسجلات. جزاكم الله خيرًا."],
  ["awTiada", "Tidak ada tugas mengawas hari ini", "No supervision today", "لا توجد مراقبة لك اليوم"], ["awTiadaKet", "Kalau seharusnya mengawas, minta admin memasukkan nama ke Jadwal Ujian.", "If you should be supervising, ask the admin to add you to the Exam Schedule.", "إن كان من المفترض أن تراقب، فاطلب من المدير إضافة اسمك إلى جدول الاختبارات."],
  ["awLibur", "Hari ini tidak ada pelajaran", "No classes today", "لا توجد دروس اليوم"], ["awLiburKet", "{0}. Tidak perlu absen mengajar.", "{0}. No teaching check-in needed.", "{0}. لا حاجة إلى تسجيل حضور التدريس."],
  ["awJadwal", "Jadwal Ujian", "Exam Schedule", "جدول الاختبارات"], ["awCuti", "Tidak ada sesi yang perlu diawasi", "No sessions to supervise", "لا توجد جلسات للمراقبة"], ["awCutiKet", "Pengajuan izin atau sakit sudah disetujui.", "Your leave or sick request was approved.", "تمت الموافقة على طلب الإذن أو المرض."],
  ["awHariIni", "Sesi Mengawas Hari Ini", "Today's Supervision", "جلسات المراقبة اليوم"], ["awGabung", "Mengawas {0} kelas sekaligus. Sekali absen berlaku untuk semuanya.", "Supervising {0} classes at once. One check-in covers them all.", "مراقبة {0} صفوف معًا. يكفي تسجيل واحد للجميع."],
  ["awTakAbsen", "Pelajaran libur karena {0}. Jadwal mengajar tidak perlu diabsen.", "Classes are off for {0}. No teaching check-in needed.", "الدروس متوقفة بسبب {0}. لا حاجة إلى تسجيل حضور التدريس."],
  ["awHalang", "Berhalangan Mengawas?", "Can't Supervise?", "هل لديك عذر عن المراقبة؟"], ["awUntuk", "Untuk sesi", "For session", "للجلسة"],
  ["awIzinKet", "Ada keperluan, tidak bisa mengawas", "Something came up", "لديك أمر طارئ"], ["awSakitKet", "Tidak bisa mengawas karena sakit", "Unable to supervise due to illness", "تتعذر المراقبة بسبب المرض"],
  ["awGanti", "Minta digantikan", "Ask for a substitute", "طلب بديل"], ["awGantiKet", "Guru lain mengawas di sesi ini", "Another teacher takes this session", "يراقب معلم آخر هذه الجلسة"],
  ["awTukar", "Tukar sesi", "Swap sessions", "تبديل الجلسة"], ["awTukarKet", "Bertukar dengan pengawas sesi lain", "Swap with another session's supervisor", "التبديل مع مراقب جلسة أخرى"],
  ["awTakBisa", "Semua sesi hari ini sudah dimulai, selesai, atau diajukan.", "All of today's sessions have started, ended, or been requested.", "جميع جلسات اليوم بدأت أو انتهت أو قُدِّم طلب بشأنها."],
  ["awTunggu", "Menunggu persetujuan", "Waiting for approval", "بانتظار الموافقة"], ["awSetuju", "Disetujui", "Approved", "تمت الموافقة"], ["awTolak", "Ditolak", "Declined", "مرفوض"],
  ["awFJudul", "Ajukan Halangan Mengawas", "Supervision Request", "طلب بشأن المراقبة"], ["awFGuru", "Guru pengganti", "Substitute teacher", "المعلم البديل"], ["awFPilihGuru", "Pilih guru", "Choose a teacher", "اختر المعلم"], ["awFGuruKet", "Hanya guru yang tidak mengawas di sesi ini. Sebaiknya sudah dihubungi dulu.", "Only teachers free in this session. Best to contact them first.", "المعلمون غير المكلفين بهذه الجلسة فقط. يُستحسن التواصل معهم أولًا."],
  ["awFSlot", "Tukar dengan", "Swap with", "التبديل مع"], ["awFPilihSlot", "Pilih sesi", "Choose a session", "اختر الجلسة"], ["awFTakAda", "Belum ada sesi yang bisa ditukar tanpa bentrok.", "No session can be swapped without a conflict.", "لا توجد جلسة يمكن تبديلها دون تعارض."],
  ["awFAlasan", "Alasan", "Reason", "السبب"], ["awFAlasanPh", "Contoh: ada keperluan keluarga", "Example: a family matter", "مثال: أمر عائلي"], ["awFKirim", "Kirim Pengajuan", "Send Request", "إرسال الطلب"], ["awFBatal", "Batal", "Cancel", "إلغاء"],
  // pesan singkat (jadwal-ujian.js, jurnal-mengawas.js, absen-mengawas.js, izin-mengawas.js)
  ["awTCatat", "Mencatat kehadiran…", "Recording attendance…", "جارٍ تسجيل الحضور…"], ["awTMasuk", "Absen masuk tercatat. Selamat mengawas.", "Check-in recorded. Have a good session.", "تم تسجيل الحضور. وفقكم الله."], ["awTMasukG", "Absen masuk tercatat untuk {0} kelas. Selamat mengawas.", "Check-in recorded for {0} classes. Have a good session.", "تم تسجيل الحضور لعدد {0} من الصفوف. وفقكم الله."],
  ["awTBuka", "Absen pulang terbuka 10 menit sebelum sesi selesai ({0})", "Check-out opens 10 minutes before the session ends ({0})", "يُفتح الانصراف قبل نهاية الجلسة بعشر دقائق ({0})"], ["awTBelum", "Belum absen masuk di sesi ini", "Not checked in for this session yet", "لم يُسجَّل الحضور في هذه الجلسة بعد"], ["awTPulang", "Absen pulang tercatat. Sesi ini sudah lengkap.", "Check-out recorded. This session is complete.", "تم تسجيل الانصراف. اكتملت هذه الجلسة."], ["awTIsi", "Isi jurnal mengawas dulu, baru absen pulang", "Fill in the supervision journal before checking out", "املأ سجل المراقبة قبل الانصراف"], ["awTOto", "Jurnal diisi otomatis dan masih bisa diubah", "The journal was filled automatically; you can still edit it", "مُلئ السجل تلقائيًا ويمكن تعديله"],
  ["awTPendek", "Materi terlalu singkat. Tulis bab atau materi yang diujikan.", "The topic is too short. Type the chapters or topics tested.", "الدرس قصير جدًا. اكتب الأبواب أو الدروس المختبرة."], ["awTSimpan", "Menyimpan jurnal…", "Saving journal…", "جارٍ حفظ السجل…"], ["awTJurnal", "Jurnal tersimpan dan absensi siswa masuk rekap. Jangan lupa absen pulang.", "Journal saved and student attendance recorded. Don't forget to check out.", "حُفظ السجل وأُدرج حضور الطلاب في الملخص. لا تنسَ تسجيل الانصراف."], ["awTJurnalSql", "Jurnal tersimpan, tetapi absensi siswa belum masuk rekap. Hubungi admin.", "Journal saved, but student attendance isn't in the summary yet. Contact the admin.", "حُفظ السجل، لكن حضور الطلاب لم يُدرج في الملخص. تواصل مع المدير."],
  ["awTJenis", "Pilih jenis pengajuan dulu", "Choose a request type first", "اختر نوع الطلب أولًا"], ["awTAlasan", "Tulis alasannya", "Write the reason", "اكتب السبب"], ["awTGuru", "Pilih guru pengganti", "Choose a substitute teacher", "اختر المعلم البديل"], ["awTSlot", "Pilih sesi yang mau ditukar", "Choose a session to swap", "اختر الجلسة المراد تبديلها"], ["awTKirim", "Mengirim pengajuan…", "Sending request…", "جارٍ إرسال الطلب…"], ["awTTerkirim", "Pengajuan terkirim. Menunggu persetujuan admin atau kepala sekolah.", "Request sent. Waiting for the admin or principal to approve.", "أُرسل الطلب. بانتظار موافقة المدير."], ["awTGagal", "Gagal: {0}", "Failed: {0}", "تعذّر ذلك: {0}"],
  ["awJurnalKls", "Jurnal {0}", "Journal {0}", "سجل {0}"],
].forEach(([k, id, en, ar]) => {  I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });
AB_IKON.orang = '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.400c2.100.8 3.500 2.900 3.500 5.600"/>';

const AWB = { t: 0, tanda: "", pilih: "" };
const _awJenis = { izin: ["amplop", "abIzin", "awIzinKet"], sakit: ["nota", "abSakit", "awSakitKet"], tukar_pengawas: ["topi", "awGanti", "awGantiKet"], tukar_jadwal: ["tukar", "awTukar", "awTukarKet"] };
const _awKelas = (ids) => ids.map((id, i) => { const n = brKelasNama(_juAngkaKelas(id)); return i ? n.replace(t("brKelas") + " ", "") : n; }).join(" + ");
const _awRentang = (s) => _abAngka(_abPukul(s.mulai) + "–" + _abPukul(s.selesai));

// Sesi mengawas hari ini; beberapa kelas di sesi yang sama menjadi satu
function _awSesi() {
  const hari = tanggalISO(), jam = _juMenit(_juJamWita()), G = {};
  _juTugasGuru(STATE.guruId, hari, hari).forEach((x) => { const g = `${x.j.id}|${x.sesi.mulai}`; (G[g] = G[g] || []).push(x); });
  return Object.values(G).map((xs) => {
    const x = xs[0], h = JU._hadir?.[x.j.id]?.[`${x.kunci}|${STATE.guruId}`] || null, jr = _jmData(x.j.id, x.kunci), a = xs.map((y) => izmData(y.j.id, y.kunci)).find(Boolean) || null, w = _jmJendelaPulang(x), mulai = _juMenit(x.sesi.mulai), akhir = _juMenit(x.sesi.selesai);
    const k = h?.pulang ? "selesai" : h ? (w === "buka" ? "pulang" : w === "lewat" ? "habis" : jr ? "tunggu" : "jurnal") : a?.status === "disetujui" && /izin|sakit/.test(a.jenis) ? "cuti" : jam < mulai - 30 ? "nanti" : jam <= akhir ? "siap" : "lewat";
    return { x, xs, h, jr, a, k, jam, mulai, akhir, id: `${x.j.id}~${x.kunci}`, mapel: [...new Set(xs.map((y) => _juLabelSlot(y.s)))].join(" / "), rekan: [...new Set(xs.flatMap((y) => y.s.p || []))].filter((g) => g !== STATE.guruId).map(_juNamaGuru) };
  }).sort((a, b) => a.mulai - b.mulai);
}
const _awPanggil = (f, x) => `${f}('${_abE(x.j.id)}','${_abE(x.kunci)}')`;
const _awBesar = (img, h, p, tombol = "") => `<div class="ab-rampung">${_abImg(img)}<div><h1>${h}</h1><p>${p}</p></div>${tombol}</div>`;
const _awKeJadwal = () => `<button type="button" class="bd-t3 em" onclick="showPage('jadwal-ujian','page-jadwal-ujian','menuJadwalUjian')">${t("awJadwal")}</button>`;

function _awHero(L, libur) {
  if (!L.length) return libur && !(libur.ujian && !/tahfi|hafal|qur/i.test(libur.judul || "")) ? _awBesar("kalender", t("awLibur"), brT("awLiburKet", `<bdi>${_abE(String(libur.judul || "").split(" — ")[0])}</bdi>`)) : _awBesar("kalender", t("awTiada"), t("awTiadaKet"), _awKeJadwal());
  const f = _abFokus(L);
  if (!f) return L.some((s) => /lewat|habis/.test(s.k)) ? _awBesar("jam", t("abLewat"), t("abAdmin"), _awKeJadwal()) : L.every((s) => s.k === "cuti") ? _awBesar("amplop", t("awCuti"), t("awCutiKet")) : _awBesar("medali", t("awRampung"), brT("awRampungKet", L.filter((s) => s.k === "selesai").length), `<button type="button" class="bd-t3 em" onclick="showPage('jurnal-guru','page-jurnal-guru','menuJurnalGuru')">${t("abLihatJurnal")}</button>`);
  const { x, xs, h, jr, k, jam, mulai, akhir } = f, jalan = jam >= mulai && jam < akhir, bukaPulang = _amJamMundur(x.sesi.selesai, 10), bukaMasuk = _amJamMundur(x.sesi.mulai, 30);
  const waktu = jalan ? [Math.round(((jam - mulai) / (akhir - mulai || 1)) * 100), brT("abSisa", akhir - jam)] : jam < mulai ? [0, mulai - jam <= 90 ? brT("abMulai", mulai - jam) : brT("abMulaiJam", _abPukul(x.sesi.mulai))] : [100, t("awTutup")];
  const langkah = (ikon, nama, sudah, aktif, ket, sambung) => `<li class="${sudah ? "ab-sudah" : aktif ? "ab-kini" : ""} ${sambung ? "ab-sambung" : ""}"${aktif ? ' aria-current="step"' : ""}><span class="ab-bl">${_abSvg(sudah ? "cek" : ikon)}</span><b>${nama}</b><small>${ket}</small></li>`;
  const tombol = { siap: ["masuk", "abBtnMasuk", "juAbsenMengawas", brT("awKetMasuk", _abPukul(x.sesi.selesai))], jurnal: ["jurnal", "abBtnJurnal", "juJurnalMengawas", brT("awKetJurnal", bukaPulang)], pulang: ["pulang", "abBtnPulang", "juPulangMengawas", jr ? "" : t("awKetOto")] }[k];
  const aksi = tombol ? `<button type="button" class="bd-t3 em" onclick="${_awPanggil(tombol[2], x)}">${_abSvg(tombol[0])}${t(tombol[1])}</button>${tombol[3] ? `<span>${tombol[3]}</span>` : ""}${k === "pulang" && !jr ? `<button type="button" class="aw-tx" onclick="${_awPanggil("juJurnalMengawas", x)}">${t("awIsiDulu")}</button>` : ""}`
    : `<button type="button" class="bd-t3 em" disabled>${_abSvg("kunci")}${brT("abBuka", k === "tunggu" ? bukaPulang : bukaMasuk)}</button>${k === "tunggu" ? `<span>${t("abKetTunggu")}</span>` : ""}`;
  return `<div class="ab-atas"><div><span class="ab-tanda ${jalan ? "ab-jalan" : ""}"><i></i>${t(jalan ? (h ? "awKini" : "abKini") : jam < mulai ? "awNanti" : "awTutup")}</span><h1><bdi>${_abE(f.mapel)}</bdi></h1>
      <div class="ab-sub"><span>${_abE(_awKelas(xs.map((y) => y.kelasId)))}</span><span>${brT("awSesi", x.ke)}${t("ijKoma")}${_awRentang(x.sesi)}</span>${x.s.ruang ? `<span>${brT("awRuang", `<bdi>${_abE(x.s.ruang)}</bdi>`)}</span>` : ""}</div>
      <div class="ab-waktu"><span aria-hidden="true"><i style="width:${waktu[0]}%"></i></span><span>${waktu[1]}</span></div></div>
      <div class="ab-gps aw-rekan"><span class="aw-org">${_abSvg("orang")}</span><div>${f.rekan.length ? `<small>${t("awRekan")}</small><b>${f.rekan.map((n) => `<bdi>${_abE(n)}</bdi>`).join("<br>")}</b>` : `<b>${t("awSendiri")}</b><small>${t("awSendiriKet")}</small>`}</div></div></div>
    <div class="ab-kaca"><ol class="ab-lk">
      ${langkah("masuk", t("abMasuk"), h, k === "siap", h ? _abJam(h.t) : k === "siap" ? t("abSekarang") : bukaMasuk)}
      ${langkah("jurnal", t("abJurnal"), jr, k === "jurnal", jr ? t("abTerisi") : k === "jurnal" ? t("abSekarang") : t("abBelum"), h)}
      ${langkah("pulang", t("abPulang"), h?.pulang, k === "pulang", k === "pulang" ? t("abSekarang") : h ? bukaPulang : t("abBelum"), jr)}
    </ol><div class="ab-aksi">${aksi}</div></div>`;
}
function _awBaris(s, f) {
  const { x, xs, h, jr, a, k } = s, aktif = s === f, chip = { selesai: ["bd-ok", "abSelesai"], jurnal: ["bd-jr", "abPerluJurnal"], tunggu: ["bd-jr", "abPerluPulang"], pulang: ["bd-jr", "abPerluPulang"], siap: ["bd-jr", "abSiap"], nanti: ["", "abLaterChip"], lewat: ["bd-no", "abTidak"], habis: ["bd-no", "abLewat"], cuti: ["bd-jr", a?.jenis === "sakit" ? "abSakit" : "abIzin"] }[k];
  const ket = [brT("awSesi", x.ke), x.s.ruang && brT("awRuang", `<bdi>${_abE(x.s.ruang)}</bdi>`), h && brT("abJamMasuk", _abJam(h.t)), h?.pulang && brT("abJamPulang", _abJam(h.pulang)), k === "nanti" && brT("abBuka", _amJamMundur(x.sesi.mulai, 30)), /lewat|habis/.test(k) && t("abAdmin")].filter(Boolean).join(" · ");
  const aksi = k === "selesai" ? ["juJurnalMengawas", "abUbah"] : aktif ? null : { siap: ["juAbsenMengawas", "abBtnMasuk"], jurnal: ["juJurnalMengawas", "abBtnJurnal"], pulang: ["juPulangMengawas", "abBtnPulang"] }[k];
  const titik = [["masuk", h, "abMasuk"], ["jurnal", jr, "abJurnal"], ["pulang", h?.pulang, "abPulang"]].map(([i, ok, n]) => { const l = `${t(n)}: ${t(ok ? "abSelesai" : "abBelum")}`; return `<span class="${ok ? "ab-sudah" : ""}" role="img" title="${l}" aria-label="${l}">${_abSvg(ok ? "cek" : i)}</span>`; }).join("");
  const st = a && k !== "cuti" ? `<small class="aw-aju ${a.status === "ditolak" ? "aw-no" : ""}">${t((_awJenis[a.jenis] || _awJenis.izin)[1])}: ${t({ disetujui: "awSetuju", ditolak: "awTolak" }[a.status] || "awTunggu")}</small>` : "";
  return `<div class="ab-brs ${aktif ? "ab-aktif" : ""}"><time>${_abPukul(x.sesi.mulai)}<small>${_abPukul(x.sesi.selesai)}</small></time><div class="ab-isi"><b><bdi>${_abE(s.mapel)}</bdi> · ${_abE(_awKelas(xs.map((y) => y.kelasId)))}</b><small>${ket}</small>${xs.length > 1 ? `<small>${brT("awGabung", xs.length)}</small>` : ""}${st}</div>
    ${k === "cuti" ? "" : `<div class="ab-3">${titik}</div>`}<span class="bd-cp ${chip[0]}">${t(chip[1])}</span>${h ? xs.slice(1).filter((y) => !_jmData(y.j.id, y.kunci)).map((y) => `<button type="button" class="bd-ak" onclick="${_awPanggil("juJurnalMengawas", y)}">${brT("awJurnalKls", _abE(_awKelas([y.kelasId])))}</button>`).join("") : ""}${aksi ? `<button type="button" class="bd-ak" onclick="${_awPanggil(aksi[0], x)}">${t(aksi[1])}</button>` : ""}</div>`;
}
function _awHalangan(L) {
  const B = L.filter((s) => /nanti|siap/.test(s.k) && !s.a), n = (STATE.jurnalTertunda || []).length; if (!B.some((s) => s.id === AWB.pilih)) AWB.pilih = B[0]?.id || "";
  const nama = (s) => `${_abE(s.mapel)}${t("ijKoma")}${_abPukul(s.x.sesi.mulai)}`;
  const brs = (img, a, b, klik, teks, mati) => `<div class="bd-tg"><span class="bd-ik3">${_abImg(img)}</span><div><b>${a}</b><small>${b}</small></div><button type="button" class="bd-ak ab-halang" onclick="${klik}" ${mati ? "disabled" : ""} aria-label="${teks}: ${a}">${teks}</button></div>`;
  return `<div class="bd-hd"><h2>${t("awHalang")}</h2></div>${n ? brs("jurnal", brT("abTertunda", n), t("abTertundaKet"), "tampilkanJurnalTertunda()", t("abIsi")) : ""}
    ${B.length > 1 ? `<label class="aw-untuk">${t("awUntuk")}<select class="input" onchange="AWB.pilih=this.value">${B.map((s) => `<option value="${_abE(s.id)}" ${s.id === AWB.pilih ? "selected" : ""}>${nama(s)}</option>`).join("")}</select></label>` : B.length ? `<p class="aw-untuk1">${t("awUntuk")}: <b>${nama(B[0])}</b></p>` : ""}
    ${Object.entries(_awJenis).map(([k, [img, a, b]]) => brs(img, t(a), t(b), `awAjukan('${k}')`, t("abAjukan"), !B.length)).join("")}${B.length ? "" : `<p class="bd-nt3">${t("awTakBisa")}</p>`}`;
}
function awAjukan(jenis) { if (!AWB.pilih) return; const i = AWB.pilih.indexOf("~"); izmForm(AWB.pilih.slice(0, i), AWB.pilih.slice(i + 1), jenis); }

// Gambar per bagian, hanya yang berubah, supaya kartu tidak berkedip saat disegarkan
function _awTulis(id, html) { const el = qs(id); if (el && el._isi !== html) { el._isi = html; el.innerHTML = html; } }
function _awGambar(L, libur) {
  const penuh = !STATE.jadwalHariIni.length, wadah = qs("am-wadah"); if (!wadah) return;
  if (!L.length && !penuh) return wadah.remove();
  const bentuk = [penuh, !!L.length].join();
  if (wadah.dataset.bentuk !== bentuk || !qs("aw-hero") === penuh) {
    if (penuh) { const w = qs("absensi-guru-list"); [...w.children].forEach((c) => c !== wadah && c.remove()); }
    wadah.dataset.bentuk = bentuk;
    wadah.innerHTML = `<div class="bd ${penuh ? "" : "aw-jarak"}">${penuh ? `<section class="ab-hero" id="aw-hero"></section>` : ""}${L.length ? `<section class="bd-kt3 bd-k7" id="aw-daftar"></section><section class="bd-kt3 bd-k5 ab-tg3" id="aw-halang"></section>` : ""}</div>`;
  }
  const f = penuh ? _abFokus(L) : null; _awTulis("aw-hero", _awHero(L, libur)); if (!L.length) return;
  _awTulis("aw-daftar", `<div class="bd-hd"><h2>${t("awHariIni")}</h2><span class="bd-cp">${brT("abDari", L.filter((s) => s.k === "selesai").length, L.length)}</span></div>${L.map((s) => _awBaris(s, f)).join("")}${penuh && libur ? `<p class="bd-nt3">${brT("awTakAbsen", `<bdi>${_abE(String(libur.judul || "").split(" — ")[0])}</bdi>`)}</p>` : ""}`);
  _awTulis("aw-halang", _awHalangan(L));
}
// Data diambil ulang paling cepat tiap 3 menit; di antaranya cukup digambar ulang dari data yang sudah ada
window.amIsiAbsensi = async function () {
  if (!qs("am-wadah") || !STATE.guruId) return;
  const libur = _liburKbmHariIni(), hari = tanggalISO();
  try {
    if (!JU.daftar.length) { JU.daftar = (await _kvAmbil(_JU_KUNCI, []).catch(() => [])) || []; await ensureLookups(); }
    const ids = [...new Set(_juTugasGuru(STATE.guruId, hari, hari).map((x) => x.j.id))], tanda = [STATE.ruang, STATE.guruId, hari, ...ids].join("|");
    if (ids.length && (AWB.tanda !== tanda || Date.now() - AWB.t > 180000)) { await Promise.all([_juMuatHadir(ids), _jmMuat(ids), izmMuat(ids)]); AWB.tanda = tanda; AWB.t = Date.now(); }
    if (!ids.length && !libur) return qs("am-wadah")?.remove();
    _awGambar(_awSesi(), libur);
  } catch (e) { console.warn("Absen mengawas:", e); if (libur && !STATE.jadwalHariIni.length && !qs("aw-hero")) _awGambar([], libur); }
};
window.amIsiAbsensi._izm = true; // izin & tukar sudah termasuk di sini
(function () {
  const asli = window.renderAbsensiGuru;
  window.renderAbsensiGuru = function () {
    if (!STATE.guruId || STATE.jadwalHariIni.length || !_liburKbmHariIni()) {
      const r = asli.apply(this, arguments), w = qs("absensi-guru-list"); // hari biasa: kartu mengawas menyusul di bawah bila ada tugasnya
      if (w && STATE.guruId && !qs("am-wadah")) { w.insertAdjacentHTML("beforeend", `<div id="am-wadah"></div>`); amIsiAbsensi(); }
      return r;
    }
    qs("absensi-guru-list").innerHTML = `<div id="am-wadah">${loadingHTML()}</div>`; amIsiAbsensi();
  };
  window.renderAbsensiGuru._am = true;
})();

// ── Formulir pengajuan (kolom & penyimpanan sama dengan izin-mengawas.js) ──
window.izmForm = function (jadwalId, kunci, jenis) {
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return;
  const [tgl, sid, kelasId] = kunci.split("|"), sesi = _juSesiPada(j, tgl, j.sesi.find((x) => x.id === sid)), hr = (d) => _abTgl(d, { weekday: "long", day: "numeric", month: "short" });
  const guru = (LOOKUP.guruAll || []).filter((g) => g.id !== STATE.guruId && !(j.slot?.[kunci]?.p || []).includes(g.id) && !_juBentrok(j, tgl, sid, kelasId, g.id).length).sort((a, b) => a.nama.localeCompare(b.nama, "id")), tukar = [];
  Object.entries(j.slot || {}).forEach(([k2, s2]) => {
    const [t2, sid2, kelas2] = k2.split("|"); if (t2 < tanggalISO() || !j.hari.includes(t2) || !_juLabelSlot(s2) || (t2 === tgl && sid2 === sid)) return;
    (s2.p || []).forEach((g2) => { if (g2 !== STATE.guruId && !_juBentrok(j, t2, sid2, kelas2, STATE.guruId).length && !_juBentrok(j, tgl, sid, kelasId, g2).length) tukar.push({ k2, g2, t2, sesi2: _juSesiPada(j, t2, j.sesi.find((x) => x.id === sid2)), kelas2, s2 }); });
  });
  tukar.sort((a, b) => a.t2.localeCompare(b.t2) || a.sesi2.mulai.localeCompare(b.sesi2.mulai)); IZM.tukar = tukar;
  openModal(`<h3>${t("awFJudul")}</h3><p class="aw-ket"><bdi>${_abE(_juLabelSlot(j.slot[kunci]))}</bdi> · ${_abE(_awKelas([kelasId]))} · ${hr(tgl)}${t("ijKoma")}${_awRentang(sesi)}</p>
    <div class="aw-pil4">${Object.entries(_awJenis).map(([k, [img, a, b]]) => `<label class="aw-pil"><input type="radio" name="izm-jenis" value="${k}" onchange="izmGantiJenis()" ${k === jenis ? "checked" : ""}>${_abImg(img)}<span><b>${t(a)}</b><small>${t(b)}</small></span></label>`).join("")}</div>
    <div id="izm-pengganti" class="field"><label class="form-label" for="izm-guru">${t("awFGuru")}</label><select id="izm-guru" class="input"><option value="">${t("awFPilihGuru")}</option>${guru.map((g) => `<option value="${_abE(g.id)}">${_abE(g.nama)}</option>`).join("")}</select><small>${t("awFGuruKet")}</small></div>
    <div id="izm-tukar" class="field"><label class="form-label" for="izm-slot">${t("awFSlot")}</label><select id="izm-slot" class="input"><option value="">${t("awFPilihSlot")}</option>${tukar.map((x, i) => `<option value="${i}">${hr(x.t2)}${t("ijKoma")}${_abPukul(x.sesi2.mulai)} · ${_abE(_juLabelSlot(x.s2))} · ${_abE(_awKelas([x.kelas2]))} · ${_abE(_juNamaGuru(x.g2))}</option>`).join("")}</select>${tukar.length ? "" : `<small>${t("awFTakAda")}</small>`}</div>
    <div class="field"><label class="form-label" for="izm-alasan">${t("awFAlasan")}</label><textarea id="izm-alasan" class="input" rows="2" placeholder="${t("awFAlasanPh")}"></textarea></div>
    <div class="aw-kaki"><button type="button" class="btn btn-outline" onclick="closeModal()">${t("awFBatal")}</button><button type="button" class="btn btn-accent" onclick="izmKirim('${_abE(jadwalId)}','${_abE(kunci)}')">${t("awFKirim")}</button></div>`);
  izmGantiJenis();
};
