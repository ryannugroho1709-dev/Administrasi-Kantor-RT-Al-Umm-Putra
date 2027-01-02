// ============================================================
//  SURAT KETERANGAN BERSEDIA MENERIMA SISWA PINDAHAN  +  SURAT PINDAH SEKOLAH (siswa keluar, sebelum mutasi Dapodik)
//  • Surat Pindah Sekolah mengikuti templat Kepala PKBM (2 Jan 2027): data dari Data Siswa, orang tua/wali yang mengajukan,
//    tembusan. Isian yang kosong di Data Siswa ikut disimpan ke sana saat surat dibuat (yang sudah terisi tidak ditimpa).
//  • Penandatangan: Kepala PKBM dari data Pengelola (nama + gelar persis seperti di Data Guru),
//    NUPTK & status kepegawaian dari potret Dapodik (kv "dapodik:ptk"). Bukan PNS/P3K → tanpa NIP & pangkat.
//  • Data siswa: diketik atau dipilih dari Data Siswa. Isian yang kosong TIDAK muncul di surat.
//  • Nomor baku dari Arsip Surat (src/arsip-surat.js: 001/PKBM-AU/XII/2026) dan tercatat otomatis sebagai surat keluar.
//  • Tanda tangan & cap stempel Kepala PKBM boleh dipakai atau tidak (pilihan di formulir, diingat). Sumbernya sama dengan
//    cetak Struktur Organisasi (_ksAmbilTtd: kv bosp:kantor:ttd, cadangan ttd:kepala_sekolah & ttd:stempel). Gambar tidak
//    disimpan di arsip; arsip hanya mencatat pilihannya, jadi cetak ulang memakai tanda tangan yang berlaku.
//  • Surat resmi selalu berbahasa Indonesia; tampilan formulir tiga bahasa.
// ============================================================
Object.assign(I18N.id, {
  spdNamaKunci: "Nama siswa tidak bisa diganti saat mengubah surat. Nomor surat tetap sama.",
  spdJudul: "Surat Penerimaan Siswa Pindahan", spdSurat: "Surat", spdPenanda: "Penandatangan", spdSiswa: "Calon Siswa",
  spdDariData: "Dari data Pengelola & Dapodik", spdNomor: "Nomor surat", spdTanggal: "Tanggal surat", spdKertas: "Kertas", spdTapel: "Tahun pelajaran",
  spdKpNama: "Nama Kepala PKBM (dengan gelar)", spdNuptk: "NUPTK", spdStatus: "Status kepegawaian", spdJabatan: "Jabatan", spdTampilStatus: "Tampilkan status kepegawaian di surat", spdTtd: "Pakai tanda tangan & stempel dari aplikasi", spdTtdK: "Matikan bila surat akan ditandatangani dan distempel langsung (basah).", spdTtdBelum: "Tanda tangan atau stempel Kepala PKBM belum tersedia. Atur di Pengelola › Struktur Organisasi.", spdTtdMemuat: "Memuat tanda tangan dan stempel…",
  spdInfoPenanda: "Bukan PNS/P3K: NIP diganti NUPTK dan Pangkat/Gol tidak dipakai. NIK tidak dicetak.",
  spdKetik: "Ketik sendiri", spdPilihData: "Pilih dari Data Siswa", spdCariSiswa: "Ketik nama siswa…", spdMemuatSiswa: "Memuat data siswa…", spdTakAdaSiswa: "Siswa tidak ditemukan",
  spdNama: "Nama lengkap", spdKelasN: "Kelas {0}", spdKelas: "Kelas tujuan", spdPilihKelas: "— pilih kelas —", spdNisn: "NISN", spdTempat: "Tempat lahir", spdTgl: "Tanggal lahir",
  spdJk: "Jenis kelamin", spdL: "Laki-laki", spdP: "Perempuan", spdAyah: "Nama ayah", spdIbu: "Nama ibu kandung", spdAlamat: "Alamat",
  spdJudulKeluar: "Surat Keterangan Pindah Sekolah", spdTujuan: "Sekolah tujuan", spdNpsnTujuan: "NPSN sekolah tujuan", spdAlasan: "Alasan pindah",
  spdSiswaK: "Siswa yang Pindah", spdTahunAk: "Tahun akademik", spdKelasKini: "Kelas sekarang", spdWali: "Orang Tua/Wali yang Mengajukan", spdWJenis: "Diajukan oleh", spdWAyah: "Ayah", spdWIbu: "Ibu", spdWLain: "Wali lain",
  spdWNama: "Nama orang tua/wali", spdWKerja: "Pekerjaan", spdWAlamat: "Alamat", spdTembusan: "Tembusan (satu per baris)", spdJkUnit: "Menentukan Rumah Tahfizh Putra/Putri di surat.",
  spdInfoKeluar: "Pilih siswa dari Data Siswa. Isian yang masih kosong di Data Siswa (NISN, tempat/tanggal lahir, orang tua, pekerjaan, alamat) ikut tersimpan ke Data Siswa saat surat dibuat.",
  spdDataLengkap: "{0} isian kosong dilengkapi di Data Siswa", spdDataGagal: "Surat tersimpan, tapi Data Siswa belum bisa dilengkapi: {0}", spdTakBerubah: "tidak ada izin untuk jenjang ini",
  spdAsal: "Sekolah asal", spdNpsnAsal: "NPSN sekolah asal", spdInfoSiswa: "Hanya nama dan kelas yang wajib. Isian yang kosong tidak muncul di surat.",
  spdPratinjau: "Pratinjau", spdCetak: "Cetak & Simpan ke Arsip", spdCetakUbah: "Simpan Perbaikan & Cetak", spdPopup: "Izinkan jendela baru (pop-up) untuk mencetak",
  spdWajib: "Isi dulu: {0}", spdTersimpan: "Surat {0} tersimpan di Arsip Surat", spdMenyiapkan: "Menyiapkan surat…", spdGagal: "Surat gagal disimpan",
  spdNomorOto: "Nomor baku dari Arsip Surat, dipastikan tidak kembar saat disimpan.", spdNomorTetap: "Nomor tetap karena surat ini sedang diperbaiki.",
  spdTampil: "Baris yang tampil di surat", spdKosongkan: "Kosongkan", spdPaketA: "Paket A setara SD", spdPaketB: "Paket B setara SMP", spdPaketC: "Paket C setara SMA",
});
Object.assign(I18N.en, {
  spdNamaKunci: "The student name cannot be changed when editing a letter. The letter number stays the same.",
  spdJudul: "Transfer Student Acceptance Letter", spdSurat: "Letter", spdPenanda: "Signatory", spdSiswa: "Incoming Student",
  spdDariData: "From management & Dapodik data", spdNomor: "Letter number", spdTanggal: "Letter date", spdKertas: "Paper", spdTapel: "Academic year",
  spdKpNama: "PKBM Head name (with degree)", spdNuptk: "NUPTK", spdStatus: "Employment status", spdJabatan: "Position", spdTampilStatus: "Show employment status on the letter", spdTtd: "Use the signature & stamp saved in the app", spdTtdK: "Turn off if the letter will be signed and stamped by hand.", spdTtdBelum: "The PKBM Head signature or stamp is not available yet. Set it in Management › Organisation Structure.", spdTtdMemuat: "Loading signature and stamp…",
  spdInfoPenanda: "Not a civil servant: NIP is replaced by NUPTK and rank/grade is not used. NIK is not printed.",
  spdKetik: "Type manually", spdPilihData: "Pick from Student Data", spdCariSiswa: "Type a student name…", spdMemuatSiswa: "Loading students…", spdTakAdaSiswa: "No student found",
  spdNama: "Full name", spdKelasN: "Grade {0}", spdKelas: "Destination class", spdPilihKelas: "— choose class —", spdNisn: "NISN", spdTempat: "Place of birth", spdTgl: "Date of birth",
  spdJk: "Gender", spdL: "Male", spdP: "Female", spdAyah: "Father's name", spdIbu: "Mother's name", spdAlamat: "Address",
  spdJudulKeluar: "School Transfer Certificate", spdTujuan: "Destination school", spdNpsnTujuan: "Destination school NPSN", spdAlasan: "Reason for transfer",
  spdSiswaK: "Transferring Student", spdTahunAk: "Academic year", spdKelasKini: "Current class", spdWali: "Requesting Parent/Guardian", spdWJenis: "Requested by", spdWAyah: "Father", spdWIbu: "Mother", spdWLain: "Other guardian",
  spdWNama: "Parent/guardian name", spdWKerja: "Occupation", spdWAlamat: "Address", spdTembusan: "Copies to (one per line)", spdJkUnit: "Decides Boys/Girls Tahfizh House on the letter.",
  spdInfoKeluar: "Pick the student from Student Data. Fields still empty in Student Data (NISN, place/date of birth, parents, occupation, address) are saved back to Student Data when the letter is made.",
  spdDataLengkap: "{0} empty fields completed in Student Data", spdDataGagal: "Letter saved, but Student Data could not be completed: {0}", spdTakBerubah: "no permission for this level",
  spdAsal: "Previous school", spdNpsnAsal: "Previous school NPSN", spdInfoSiswa: "Only name and class are required. Empty fields do not appear on the letter.",
  spdPratinjau: "Preview", spdCetak: "Print & Save to Archive", spdCetakUbah: "Save Correction & Print", spdPopup: "Allow pop-up windows to print",
  spdWajib: "Please fill in: {0}", spdTersimpan: "Letter {0} saved to the Letter Archive", spdMenyiapkan: "Preparing the letter…", spdGagal: "The letter could not be saved",
  spdNomorOto: "Standard number from the Letter Archive, checked for duplicates when saved.", spdNomorTetap: "The number stays because this letter is being corrected.",
  spdTampil: "Rows shown on the letter", spdKosongkan: "Clear", spdPaketA: "Package A (primary equivalent)", spdPaketB: "Package B (junior secondary equivalent)", spdPaketC: "Package C (senior secondary equivalent)",
});
Object.assign(I18N.ar, {
  spdNamaKunci: "لا يمكن تغيير اسم الطالب عند تعديل الرسالة، ويبقى رقم الرسالة كما هو.",
  spdJudul: "إفادة قبول طالب منقول", spdSurat: "الرسالة", spdPenanda: "الموقِّع", spdSiswa: "الطالب المنقول",
  spdDariData: "من بيانات الإدارة وDapodik", spdNomor: "رقم الرسالة", spdTanggal: "تاريخ الرسالة", spdKertas: "الورق", spdTapel: "العام الدراسي",
  spdKpNama: "اسم رئيس المركز (مع اللقب العلمي)", spdNuptk: "رقم NUPTK", spdStatus: "الحالة الوظيفية", spdJabatan: "المنصب", spdTampilStatus: "إظهار الحالة الوظيفية في الرسالة", spdTtd: "استخدام التوقيع والختم المحفوظين في التطبيق", spdTtdK: "أوقفه إن كانت الرسالة ستوقَّع وتُختم يدويًا.", spdTtdBelum: "توقيع رئيس المركز أو ختمه غير متوفر بعد. اضبطه في الإدارة › الهيكل التنظيمي.", spdTtdMemuat: "جارٍ تحميل التوقيع والختم…",
  spdInfoPenanda: "ليس موظفًا حكوميًا: يُستبدل NIP برقم NUPTK ولا تُستخدم الرتبة. لا يُطبع رقم الهوية.",
  spdKetik: "كتابة يدوية", spdPilihData: "اختيار من بيانات الطلاب", spdCariSiswa: "اكتب اسم الطالب…", spdMemuatSiswa: "جارٍ تحميل الطلاب…", spdTakAdaSiswa: "لم يُعثر على الطالب",
  spdNama: "الاسم الكامل", spdKelasN: "الصف {0}", spdKelas: "الصف المقصود", spdPilihKelas: "— اختر الصف —", spdNisn: "الرقم الوطني NISN", spdTempat: "مكان الميلاد", spdTgl: "تاريخ الميلاد",
  spdJk: "الجنس", spdL: "ذكر", spdP: "أنثى", spdAyah: "اسم الأب", spdIbu: "اسم الأم", spdAlamat: "العنوان",
  spdJudulKeluar: "شهادة الانتقال من المدرسة", spdTujuan: "المدرسة المنتقَل إليها", spdNpsnTujuan: "رقم NPSN للمدرسة المنتقَل إليها", spdAlasan: "سبب الانتقال",
  spdSiswaK: "الطالب المنتقل", spdTahunAk: "العام الدراسي", spdKelasKini: "الصف الحالي", spdWali: "ولي الأمر مقدِّم الطلب", spdWJenis: "مقدَّم من", spdWAyah: "الأب", spdWIbu: "الأم", spdWLain: "ولي أمر آخر",
  spdWNama: "اسم ولي الأمر", spdWKerja: "المهنة", spdWAlamat: "العنوان", spdTembusan: "نسخة إلى (سطر لكل جهة)", spdJkUnit: "يحدد دار التحفيظ للبنين أو للبنات في الرسالة.",
  spdInfoKeluar: "اختر الطالب من بيانات الطلاب. الحقول الفارغة في بيانات الطلاب (NISN، مكان وتاريخ الميلاد، الوالدان، المهنة، العنوان) تُحفظ فيها عند إنشاء الرسالة.",
  spdDataLengkap: "اكتمل {0} من الحقول الفارغة في بيانات الطلاب", spdDataGagal: "حُفظت الرسالة، لكن تعذّر إكمال بيانات الطلاب: {0}", spdTakBerubah: "لا صلاحية لهذه المرحلة",
  spdAsal: "المدرسة السابقة", spdNpsnAsal: "رقم NPSN للمدرسة السابقة", spdInfoSiswa: "الاسم والصف فقط إلزاميان. الحقول الفارغة لا تظهر في الرسالة.",
  spdPratinjau: "معاينة", spdCetak: "طباعة وحفظ في الأرشيف", spdCetakUbah: "حفظ التصحيح والطباعة", spdPopup: "اسمح بالنوافذ المنبثقة للطباعة",
  spdWajib: "يرجى تعبئة: {0}", spdTersimpan: "حُفظت الرسالة {0} في أرشيف الرسائل", spdMenyiapkan: "جارٍ تجهيز الرسالة…", spdGagal: "تعذّر حفظ الرسالة",
  spdNomorOto: "رقم قياسي من أرشيف الرسائل، يُتحقَّق من عدم تكراره عند الحفظ.", spdNomorTetap: "يبقى الرقم ثابتًا لأن الرسالة قيد التصحيح.",
  spdTampil: "الأسطر الظاهرة في الرسالة", spdKosongkan: "مسح", spdPaketA: "الحزمة أ (تعادل الابتدائية)", spdPaketB: "الحزمة ب (تعادل المتوسطة)", spdPaketC: "الحزمة ج (تعادل الثانوية)",
});

const SPD = { dpk: null, siswa: null, kelas: null, id: null, nomor: "", sumber: "ketik", ttdData: null };
const SPD_ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const SPD_PERIHAL = "Surat Keterangan Bersedia Menerima Siswa Pindahan";
const SPD_PERIHAL_KELUAR = "Surat Keterangan Pindah Sekolah";
const SPD_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const _spdE = (s) => escapeHtml(s == null ? "" : String(s));
const _spdPaketDok = (k) => (k <= 6 ? "Program Paket A setara SD" : k <= 9 ? "Program Paket B setara SMP" : "Program Paket C setara SMA");
const _spdPaketLayar = (k) => t(k <= 6 ? "spdPaketA" : k <= 9 ? "spdPaketB" : "spdPaketC");
const _spdKelasTeks = (k) => (k ? `${SPD_ROMAWI[k - 1]} (${_spdPaketDok(k)})` : "");
const _spdTglDok = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number); return y && m && d ? `${d} ${SPD_BULAN[m - 1]} ${y}` : iso; };
// nama di tanda tangan: nama orang huruf besar, gelar tetap ("Ryan Nugroho, S.H., M.A" → "RYAN NUGROHO, S.H., M.A")
const _spdNamaTtd = (n) => { const i = n.indexOf(","); return i < 0 ? n.toUpperCase() : n.slice(0, i).toUpperCase() + n.slice(i); };
const _spdTapel = (iso) => { const y = +iso.slice(0, 4), m = +iso.slice(5, 7); return m >= 7 ? `${y}/${y + 1}` : `${y - 1}/${y}`; };
const _spdLogo = () => { const p = STATE.pengaturan || {}, l = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "") || "assets/logo-pkbm-256.png"; try { return new URL(l, location.href).href; } catch (e) { return l; } };
// Surat Pindah Sekolah (siswa keluar) — mengikuti templat Kepala PKBM (2 Jan 2027)
const SPD_TERBILANG = ["Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas", "Dua Belas"];
const SPD_TEMBUSAN = "Mudir Rumah Tahfizh Al Umm Barabai di Barabai\nArsip";
// "Rumah Tahfizh Putri (Paket B setara SMP)"; Paket A tanpa Rumah Tahfizh
const _spdUnit = (d) => { const k = +d.sKelas || 0; if (!k) return ""; const rt = k <= 6 ? "" : d.sJk === "Laki-laki" ? "Rumah Tahfizh Putra " : d.sJk === "Perempuan" ? "Rumah Tahfizh Putri " : ""; return `${rt}(${_spdPaketDok(k).replace("Program ", "")})`; };
const _spdTgl2 = (iso) => { const s = _spdTglDok(iso); return /^\d\s/.test(s) ? "0" + s : s; };
const _spdWaliDari = (x, jenis) => (jenis === "ibu" ? { nama: x.nama_ibu || "", kerja: x.pekerjaan_ibu || "" } : jenis === "ayah" ? { nama: x.nama_ayah || "", kerja: x.pekerjaan_ayah || "" } : null);
const SPD_KOLOM_SISWA = "id,nama,nisn,tempat_lahir,tanggal_lahir,nama_ayah,pekerjaan_ayah,nama_ibu,pekerjaan_ibu,alamat_asal,sekolah_asal,kelas_id,ruang_id,status_aktif";

// ── Penandatangan bawaan ──
async function _spdMuatDpk() {
  if (SPD.dpk) return SPD.dpk;
  try { const r = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", "dapodik:ptk").eq("ruang_id", "*").maybeSingle(); SPD.dpk = (r.data && r.data.nilai) || {}; }
  catch (e) { SPD.dpk = {}; }
  return SPD.dpk;
}
function _spdPenandaBawaan() {
  const id = ((typeof KT !== "undefined" && KT.peran) || {}).kepala?.[0];
  const g = id && ((typeof KT !== "undefined" && KT.guru) || []).find((x) => x.id === id);
  const sk = typeof _sbkSkList === "function" ? ((_sbkSkList()[0] || {}).susunan || []).find((o) => /kepala/i.test(o.jabatan || "")) : null;
  const dp = id ? (((SPD.dpk || {}).ptk) || []).find((d) => d.guru_id === id) : null;
  const simpan = ((ASR.d || {}).penanda) || {};
  return {
    kpNama: (g && g.nama) || (sk && sk.nama) || "", kpNuptk: (dp && dp.nuptk) || simpan.nuptk || "", kpStatus: simpan.status || (dp && /gty|pty|gtt|ptt|honor/i.test(dp.status || "") ? dp.status : "") || "GTY/PTY",
    kpJabatan: simpan.jabatan || "Kepala PKBM Al Umm Barabai", pakaiTtd: simpan.ttd === true, kpTampilStatus: simpan.tampilStatus === true, // bawaan: GTY/PTY tidak dicetak (keputusan Kepala PKBM, 31 Des 2026)
  };
}

// ── Formulir ──
async function spdForm(id, awal) { // awal: isian dari Mutasi Siswa (mutasiId, jenisSurat "masuk"|"keluar", data siswa)
  if (typeof asrCekAkses === "function" && !(await asrCekAkses())) { toast(t("asrHanya"), "warn"); return; }
  try {
    await Promise.all([ASR.d ? null : asrMuat(), typeof _sbkMuatPengurus === "function" ? _sbkMuatPengurus() : null, _spdMuatDpk()]);
  } catch (e) { toast(t("asrGagal") + ": " + (e.message || e), "err"); return; }
  const ar = id ? ((ASR.d || {}).keluar || {})[id] : null, hari = typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10);
  const d = ar && ar.d ? { ...ar.d } : { ..._spdPenandaBawaan(), tgl: hari, kertas: "A4", tapel: _spdTapel(hari), ...(awal || {}) };
  SPD.mutasi = d.mutasiId || null; SPD.jenisSurat = d.jenisSurat === "keluar" ? "keluar" : "masuk"; const keluar = SPD.jenisSurat === "keluar";
  SPD.id = ar ? id : null; SPD.nomor = ar ? ar.nomor : ""; SPD.sumber = "ketik";
  SPD.siswaAsli = null; SPD.siswaId = d.siswaId || null; SPD.siswaRuang = d.sRuang || null;
  if (keluar) {
    if (!d.tembusan) d.tembusan = SPD_TEMBUSAN; if (!d.wJenis) d.wJenis = "ayah";
    if (!d.wNama && d.wJenis === "ayah") d.wNama = d.sAyah || ""; if (!d.wAlamat) d.wAlamat = d.sAlamat || "";
    if (SPD.siswaId) { // dari Mutasi Siswa / perbaikan: baca baris Data Siswa supaya tahu isian yang kosong
      const x = await _spdMuatSatuSiswa(SPD.siswaId, SPD.siswaRuang);
      if (x) { SPD.siswaAsli = x; const w = (!ar && _spdWaliDari(x, d.wJenis)) || {};
        [["sNisn", x.nisn], ["sTempat", x.tempat_lahir], ["sTgl", x.tanggal_lahir], ["wNama", w.nama], ["wKerja", w.kerja], ["wAlamat", x.alamat_asal]].forEach(([k, v]) => { if (!d[k] && v) d[k] = v; }); }
    }
  }
  const f =(k, l, opsi = "", penuh) => `<label class="field${penuh ? " spd-penuh" : ""}"><span class="form-label">${_spdE(t(l))}</span><input class="input" id="spd-${k}" value="${_spdE(d[k] || "")}" ${opsi} oninput="spdGambar()"></label>`;
  const kelasOpsi = `<option value="">${_spdE(t("spdPilihKelas"))}</option>` + SPD_ROMAWI.map((r, i) => `<option value="${i + 1}" ${+d.sKelas === i + 1 ? "selected" : ""}>${_spdE(brT("spdKelasN", r))} · ${_spdE(_spdPaketLayar(i + 1))}</option>`).join("");
  openModal(`<h3>${_spdE(t(keluar ? "spdJudulKeluar" : "spdJudul"))}</h3>
  <div class="spd-tata"><div class="spd-form">
    <section class="spd-k"><h4><span>1</span>${_spdE(t("spdSurat"))}</h4><div class="spd-kisi">
      <div class="field spd-penuh"><span class="form-label">${_spdE(t("spdNomor"))}</span><div class="asr-nomor-besar asr-mono" id="spd-nomor"></div><small class="asr-ket">${_spdE(t(ar ? "spdNomorTetap" : "spdNomorOto"))}</small></div>
      <label class="field"><span class="form-label">${_spdE(t("spdTanggal"))}</span><input class="input" type="date" id="spd-tgl" value="${_spdE(d.tgl || hari)}" oninput="spdGambar()"></label>
      <label class="field"><span class="form-label">${_spdE(t("spdKertas"))}</span><select class="input" id="spd-kertas" onchange="spdGambar()">${["A4", "F4"].map((k) => `<option ${d.kertas === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      ${f("tapel", keluar ? "spdTahunAk" : "spdTapel", 'maxlength="20"', true)}
      ${keluar ? `<label class="field spd-penuh"><span class="form-label">${_spdE(t("spdTembusan"))}</span><textarea class="input" id="spd-tembusan" rows="2" maxlength="400" oninput="spdGambar()">${_spdE(d.tembusan || "")}</textarea></label>` : ""}</div></section>
    <section class="spd-k"><h4><span>2</span>${_spdE(t("spdPenanda"))}<em class="bd-cp bd-ok">✓ ${_spdE(t("spdDariData"))}</em></h4><div class="spd-kisi">
      ${f("kpNama", "spdKpNama", 'maxlength="120"', true)}<div class="spd-kisi spd-penuh">${f("kpNuptk", "spdNuptk", 'inputmode="numeric" maxlength="20"')}${keluar ? `<div hidden>${f("kpStatus", "spdStatus", 'maxlength="40"')}</div>` : f("kpStatus", "spdStatus", 'maxlength="40"')}</div>${f("kpJabatan", "spdJabatan", 'maxlength="120"', true)}</div>
      <label class="spd-cek" ${keluar ? "hidden" : ""}><input type="checkbox" id="spd-kpTampilStatus" ${d.kpTampilStatus !== false ? "checked" : ""} onchange="spdGambar()"> ${_spdE(t("spdTampilStatus"))}</label>
      <label class="spd-cek spd-ttd"><input type="checkbox" id="spd-pakaiTtd" ${d.pakaiTtd ? "checked" : ""} onchange="spdTtdUbah()"> <span><b>${_spdE(t("spdTtd"))}</b><small>${_spdE(t("spdTtdK"))}</small></span></label>
      ${keluar ? "" : `<p class="spd-info">ℹ️ ${_spdE(t("spdInfoPenanda"))}</p>`}</section>
    <section class="spd-k"><h4><span>3</span>${_spdE(t(keluar ? "spdSiswaK" : "spdSiswa"))}</h4>
      ${ar ? "" : `<span class="bd-pl spd-pl" role="group" aria-label="${_spdE(t("spdSiswa"))}"><button type="button" aria-pressed="true" onclick="spdSumber('ketik')">${_spdE(t("spdKetik"))}</button><button type="button" aria-pressed="false" onclick="spdSumber('data')">${_spdE(t("spdPilihData"))}</button></span>
      <div id="spd-cari-w" class="spd-cari-w" hidden><input class="input" id="spd-cari" type="search" placeholder="${_spdE(t("spdCariSiswa"))}" aria-label="${_spdE(t("spdCariSiswa"))}" oninput="spdCariSiswa(this.value)"><div id="spd-hasil" class="spd-hasil" role="listbox"></div></div>`}
      <div class="spd-kisi">
      ${f("sNama", "spdNama", ar ? 'maxlength="120" readonly aria-readonly="true"' : 'maxlength="120"', true)}${ar ? `<small class="asr-ket">${_spdE(t("spdNamaKunci"))}</small>` : ""}
      <label class="field"><span class="form-label">${_spdE(t(keluar ? "spdKelasKini" : "spdKelas"))}</span><select class="input" id="spd-sKelas" onchange="spdGambar()">${kelasOpsi}</select></label>
      ${f("sNisn", "spdNisn", 'inputmode="numeric" maxlength="12"')}${f("sTempat", "spdTempat", 'maxlength="60"')}
      <label class="field"><span class="form-label">${_spdE(t("spdTgl"))}</span><input class="input" type="date" id="spd-sTgl" value="${_spdE(d.sTgl || "")}" oninput="spdGambar()"></label>
      <label class="field${keluar ? " spd-penuh" : ""}"><span class="form-label">${_spdE(t("spdJk"))}</span><select class="input" id="spd-sJk" onchange="spdGambar()"><option value="">—</option>${[["Laki-laki", "spdL"], ["Perempuan", "spdP"]].map(([v, l]) => `<option value="${v}" ${d.sJk === v ? "selected" : ""}>${_spdE(t(l))}</option>`).join("")}</select>${keluar ? `<small class="asr-ket">${_spdE(t("spdJkUnit"))}</small>` : ""}</label>
      ${keluar ? `<h5 class="spd-sub spd-penuh">${_spdE(t("spdWali"))}</h5>
      <label class="field"><span class="form-label">${_spdE(t("spdWJenis"))}</span><select class="input" id="spd-wJenis" onchange="spdWaliJenis()">${[["ayah", "spdWAyah"], ["ibu", "spdWIbu"], ["lain", "spdWLain"]].map(([v, l]) => `<option value="${v}" ${d.wJenis === v ? "selected" : ""}>${_spdE(t(l))}</option>`).join("")}</select></label>
      ${f("wNama", "spdWNama", 'maxlength="120"')}${f("wKerja", "spdWKerja", 'maxlength="80"')}${f("wAlamat", "spdWAlamat", 'maxlength="200"', true)}
      ${f("sAsal", "spdTujuan", 'maxlength="120"', true)}`
      : `${f("sAyah", "spdAyah", 'maxlength="120"')}${f("sIbu", "spdIbu", 'maxlength="120"', true)}${f("sAlamat", "spdAlamat", 'maxlength="200"', true)}
      ${f("sAsal", "spdAsal", 'maxlength="120"')}${f("sNpsnAsal", "spdNpsnAsal", 'inputmode="numeric" maxlength="12"')}`}</div>
      ${keluar ? "" : `<div class="spd-tampil" id="spd-tampil" aria-label="${_spdE(t("spdTampil"))}"></div>`}
      <p class="spd-info">ℹ️ ${_spdE(t(keluar ? "spdInfoKeluar" : "spdInfoSiswa"))}</p></section>
  </div>
  <section class="spd-meja" aria-label="${_spdE(t("spdPratinjau"))}"><div class="spd-bingkai" id="spd-bingkai"><div class="spd-skala" id="spd-skala"><div id="spd-lembar"></div></div></div></section></div>
  <div class="asr-tombol"><button class="btn btn-ghost" onclick="closeModal()">${_spdE(t("asrBatal"))}</button><button class="btn btn-accent" onclick="spdCetak()">${_spdE(t(ar ? "spdCetakUbah" : "spdCetak"))}</button></div>`, { lebar: true });
  _spdGaya(); spdGambar();
  if (keluar && !ar && !SPD.siswaAsli) spdSumber("data"); // siswa keluar: langsung cari di Data Siswa
  if (d.pakaiTtd) spdTtdUbah(); // muat tanda tangan & stempel bila pilihan ini aktif
  if (!SPD._rs) { SPD._rs = true; addEventListener("resize", () => { if (qs("spd-lembar")) _spdSkala(); }); }
}
function _spdBaca() {
  const v = (k) => ((qs("spd-" + k) || {}).value || "").trim();
  const d = {};
  ["tgl", "kertas", "tapel", "kpNama", "kpNuptk", "kpStatus", "kpJabatan", "sNama", "sNisn", "sTempat", "sTgl", "sJk", "sAyah", "sIbu", "sAlamat", "sAsal", "sNpsnAsal", "sAlasan", "wJenis", "wNama", "wKerja", "wAlamat"].forEach((k) => { d[k] = v(k); });
  const tb = qs("spd-tembusan"); if (tb) d.tembusan = tb.value.trim();
  if (SPD.siswaId) { d.siswaId = SPD.siswaId; d.sRuang = SPD.siswaRuang || ""; }
  d.jenisSurat = SPD.jenisSurat || "masuk"; if (SPD.mutasi) d.mutasiId = SPD.mutasi;
  d.sKelas = +v("sKelas") || ""; d.sKelasTeks = _spdKelasTeks(d.sKelas); d.kpTampilStatus = !!(qs("spd-kpTampilStatus") || {}).checked; d.pakaiTtd = !!(qs("spd-pakaiTtd") || {}).checked;
  return d;
}
const _spdNomorKini = (d) => SPD.nomor || asrNomorBaru(asrKodeJenis("pindahan"), d.tgl);
function spdGambar() {
  const w = qs("spd-lembar"); if (!w) return;
  const d = _spdBaca(), nomor = _spdNomorKini(d);
  const n = qs("spd-nomor"); if (n) n.textContent = nomor;
  w.innerHTML = `<div class="spdL ${d.kertas === "F4" ? "f4" : ""}">${_spdIsi(d, nomor, SPD.ttdData)}</div>`;
  const rows = _spdBarisSiswa(d).slice(1, -1);
  const tp = qs("spd-tampil"); if (tp) tp.innerHTML = rows.map(([l, x]) => `<span class="${x ? "ya" : "tdk"}">${x ? "✓" : "✕"} ${_spdE(l)}</span>`).join("");
  _spdSkala();
}
function _spdSkala() {
  const B = qs("spd-bingkai"), S = qs("spd-skala"), L = S && S.firstElementChild && S.firstElementChild.firstElementChild; if (!B || !L) return;
  const s = Math.min(1, B.clientWidth / L.offsetWidth);
  S.style.transform = `scale(${s})`; B.style.height = L.offsetHeight * s + "px";
}

// ── Isi surat (dokumen resmi, bahasa Indonesia) ──
function _spdBarisSiswa(d) {
  const E = _spdE, ttl = [d.sTempat, _spdTglDok(d.sTgl)].filter(Boolean).join(", ");
  const asal = d.sAsal ? E(d.sAsal) + (d.sNpsnAsal ? ` (NPSN ${E(d.sNpsnAsal)})` : "") : "";
  return [["Nama", d.sNama ? `<b>${E(d.sNama.toUpperCase())}</b>` : "<span class=\"kosong\"></span>"], ["NISN", E(d.sNisn)], ["Tempat, Tanggal Lahir", E(ttl)], ["Jenis Kelamin", E(d.sJk)],
    ["Nama Ayah", E(d.sAyah)], ["Nama Ibu Kandung", E(d.sIbu)], ["Alamat", E(d.sAlamat)], [d.jenisSurat === "keluar" ? "Sekolah Tujuan" : "Sekolah Asal", asal], ["Kelas",d.sKelasTeks ? E(d.sKelasTeks) : "<span class=\"kosong\"></span>"]];
}
const _spdKop = () => { const E = _spdE, K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {};
  return `<div class="kop"><img src="${E(_spdLogo())}" alt=""><div class="tx"><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${E(K.lembaga || "PKBM AL UMM BARABAI")}</div>
      ${K.izin || K.npsn ? `<div class="b">${E(K.izin || "")}${K.npsn ? ` &nbsp;·&nbsp; NPSN : ${E(K.npsn)}` : ""}</div>` : ""}<div class="c">${E(K.alamat || "")}</div>${K.alamat2 ? `<div class="c">${E(K.alamat2)}</div>` : ""}</div></div>
    <div class="garis"></div>`; };
// Surat Pindah Sekolah (templat Kepala PKBM): isian kosong tetap tampil sebagai titik-titik supaya bisa ditulis tangan
function _spdIsiKeluar(d, nomor, ttd) {
  const tt = d.pakaiTtd && ttd ? ttd : {}, E = _spdE, kos = "<span class=\"kosong\"></span>", k = +d.sKelas || 0;
  const baris = (rows) => `<table class="d">${rows.map(([l, x]) => `<tr><td class="l">${l}</td><td class="t">:</td><td>${x || kos}</td></tr>`).join("")}</table>`;
  const unit = _spdUnit(d), lembaga = `PKBM Al Umm Barabai${unit ? " " + E(unit) : ""}`;
  const ttl = [d.sTempat, _spdTgl2(d.sTgl)].filter(Boolean).join(", ");
  const tb = String(d.tembusan || "").split("\n").map((x) => x.trim()).filter(Boolean);
  return `${_spdKop()}
    <div class="jdl"><u>SURAT KETERANGAN PINDAH SEKOLAH</u><div>Nomor : ${E(nomor)}</div></div>
    <p class="rata">Yang bertanda tangan di bawah ini, Kepala ${lembaga} Kabupaten Hulu Sungai Tengah Provinsi Kalimantan Selatan, menerangkan bahwa:</p>
    ${baris([["Nama", E(d.sNama)], ["Tempat/tanggal lahir", E(ttl)], ["NISN", E(d.sNisn)], ["Kelas", k ? `${SPD_ROMAWI[k - 1]} (${SPD_TERBILANG[k - 1]})` : ""], ["Tahun Akademik", E(d.tapel)]])}
    <p class="rata">Sesuai dengan permohonan pindah sekolah atas permintaan Orang tua/Wali:</p>
    ${baris([["Nama", E(d.wNama)], ["Pekerjaan", E(d.wKerja)], ["Alamat", E(d.wAlamat)]])}
    <p class="rata sela">Telah mengajukan pindah sekolah dari ${lembaga} ke ${d.sAsal ? E(d.sAsal) : kos}.</p>
    <p class="rata">Demikian surat keterangan pindah ini dibuat untuk dipergunakan sebagaimana mestinya.</p>
    <div class="ttd"><div class="tgl">Hulu Sungai Tengah, ${E(_spdTgl2(d.tgl))}</div><div>${E(d.kpJabatan || "Kepala PKBM Al Umm Barabai")}</div><div class="ruang">${tt.cap ? `<img class="cap" src="${E(tt.cap)}" alt="">` : ""}${tt.ttd ? `<img class="tt" src="${E(tt.ttd)}" alt="">` : ""}</div>
      <div class="nm"><b><u>${d.kpNama ? E(d.kpNama) : kos}</u></b></div>${d.kpNuptk ? `<div class="nip">NUPTK. ${E(d.kpNuptk)}</div>` : ""}</div>
    ${tb.length ? `<div class="tembusan">Tembusan disampaikan dengan hormat kepada :<ol>${tb.map((x) => `<li>${E(x)}</li>`).join("")}</ol></div>` : ""}`;
}
function _spdIsi(d, nomor, ttd) {
  if (d.jenisSurat === "keluar") return _spdIsiKeluar(d, nomor, ttd);
  const tt = d.pakaiTtd && ttd ? ttd : {};
  const E = _spdE, K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {};
  const baris = (rows) => `<table class="d">${rows.filter((r) => r[1]).map(([l, x]) => `<tr><td class="l">${l}</td><td class="t">:</td><td>${x}</td></tr>`).join("")}</table>`;
  const penanda = baris([["Nama", d.kpNama ? `<b>${E(d.kpNama)}</b>` : "<span class=\"kosong\"></span>"], ["NUPTK", E(d.kpNuptk)], ["Status Kepegawaian", d.kpTampilStatus ? E(d.kpStatus) : ""], ["Jabatan", E(d.kpJabatan)]]);
  const dari = d.sAsal ? ` dari <b>${E(d.sAsal)}</b>` : "", tapel = d.tapel ? ` pada Tahun Pelajaran <b>${E(d.tapel)}</b>` : "";
  return `<div class="kop"><img src="${E(_spdLogo())}" alt=""><div class="tx"><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${E(K.lembaga || "PKBM AL UMM BARABAI")}</div>
      ${K.izin || K.npsn ? `<div class="b">${E(K.izin || "")}${K.npsn ? ` &nbsp;·&nbsp; NPSN : ${E(K.npsn)}` : ""}</div>` : ""}<div class="c">${E(K.alamat || "")}</div>${K.alamat2 ? `<div class="c">${E(K.alamat2)}</div>` : ""}</div></div>
    <div class="garis"></div>
    <div class="jdl"><u>SURAT KETERANGAN BERSEDIA MENERIMA SISWA PINDAHAN</u><div>Nomor : ${E(nomor)}</div></div>
    <p>Yang bertanda tangan di bawah ini :</p>${penanda}
    <p>Dengan ini menerangkan bahwa :</p>${baris(_spdBarisSiswa(d))}
    <p class="rata">Telah mengajukan pindah${dari} ke <b>PKBM Al Umm Barabai</b>, Kecamatan Barabai, Kabupaten Hulu Sungai Tengah, Provinsi Kalimantan Selatan, dan kami <b>bersedia menerima</b> siswa yang namanya tersebut di atas pada Kelas ${d.sKelasTeks ? E(d.sKelasTeks) : "<span class=\"kosong\"></span>"}${tapel}.</p>
    <p class="rata">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>
    <div class="ttd"><div class="tgl">Barabai, ${E(_spdTglDok(d.tgl))}</div><div>Kepala PKBM Al Umm Barabai,</div><div class="ruang">${tt.cap ? `<img class="cap" src="${E(tt.cap)}" alt="">` : ""}${tt.ttd ? `<img class="tt" src="${E(tt.ttd)}" alt="">` : ""}</div>
      <b><u>${d.kpNama ? E(_spdNamaTtd(d.kpNama)) : "<span class=\"kosong\"></span>"}</u></b>${d.kpNuptk ? `<div>NUPTK. ${E(d.kpNuptk)}</div>` : ""}</div>`;
}
const SPD_CSS = `.spdL{width:210mm;min-height:297mm;background:#fff;color:#000;font:12pt/1.5 "Times New Roman",Times,serif;padding:12mm 20mm 16mm 22mm;box-sizing:border-box;text-align:left;direction:ltr}
.spdL.f4{min-height:330mm}.spdL *{box-sizing:border-box}
.spdL .kop{display:grid;grid-template-columns:25mm 1fr;align-items:center;gap:3mm;padding-right:4mm}.spdL .kop img{width:25mm;height:25mm;object-fit:contain}
.spdL .kop .tx{text-align:center;line-height:1.25}.spdL .kop .s{font-size:8.5pt;letter-spacing:2.6pt;text-transform:uppercase;color:#333}.spdL .kop .a{font-size:19pt;font-weight:bold;letter-spacing:1.6pt;margin:.3mm 0 .8mm}
.spdL .kop .b{font-size:9.5pt;font-style:italic;white-space:nowrap}.spdL .kop .c{font-size:8.6pt;white-space:nowrap;letter-spacing:-.05pt}
.spdL .garis{border-top:2.4pt solid #000;border-bottom:.8pt solid #000;height:3.6pt;margin:3mm 0 7mm}
.spdL .jdl{text-align:center;margin-bottom:6mm}.spdL .jdl u{font-weight:bold;font-size:12.5pt;letter-spacing:.3pt}.spdL .jdl div{margin-top:.5mm}
.spdL p{margin:0 0 2.4mm}.spdL .rata{text-align:justify}
.spdL table.d{border-collapse:collapse;margin:1mm 0 4mm 6mm}.spdL table.d td{vertical-align:top;padding:.25mm 0;font-size:12pt}.spdL table.d .l{width:46mm}.spdL table.d .t{width:5mm}
.spdL .ttd{margin:9mm 0 0 auto;width:78mm;text-align:center;line-height:1.35;break-inside:avoid;page-break-inside:avoid}.spdL .ttd .tgl{white-space:nowrap}.spdL .ttd .ruang{height:23mm;position:relative}.spdL .ttd .cap{position:absolute;left:1mm;top:-8mm;height:33mm;opacity:.88;mix-blend-mode:multiply;transform:rotate(-6deg)}.spdL .ttd .tt{position:absolute;left:50%;top:0;transform:translateX(-28%);height:22mm;max-width:46mm;mix-blend-mode:multiply}.spdL .ttd .nm,.spdL .ttd .nip{position:relative;white-space:nowrap}.spdL .ttd .nip{font-size:.95em}
.spdL .sela{margin-top:5mm}.spdL .tembusan{margin-top:14mm;font-size:11pt;line-height:1.35}.spdL .tembusan ol{margin:1mm 0 0;padding-left:7mm}
.spdL .kosong{display:inline-block;min-width:40mm;border-bottom:1px dotted #000;height:1.05em;vertical-align:bottom}`;
function _spdHtml(d, nomor, ttd) {
  const tinggi = d.kertas === "F4" ? 330 : 297;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${_spdE(nomor)} — ${_spdE(d.sNama || "")}</title><style>
    @page{size:210mm ${tinggi}mm;margin:0}html{background:#d9dde3}body{margin:0}
    ${SPD_CSS}
    .spdL{margin:12mm auto;box-shadow:0 6px 28px rgba(0,0,0,.22)}
    @media print{html{background:none}.spdL{margin:0;box-shadow:none;min-height:0;padding:10mm 20mm 8mm 22mm}.tombol{display:none}}
    .tombol{position:fixed;top:8px;right:8px}.tombol button{font:14px sans-serif;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}
  </style></head><body><div class="tombol"><button onclick="print()">🖨️ Cetak</button></div><div class="spdL">${_spdIsi(d, nomor, ttd)}</div></body></html>`;
}

// ── Pilih dari Data Siswa ──
async function spdSumber(v) {
  SPD.sumber = v;
  document.querySelectorAll(".spd-pl button").forEach((b, i) => b.setAttribute("aria-pressed", (i === 1) === (v === "data")));
  const w = qs("spd-cari-w"); if (!w) return; w.hidden = v !== "data";
  if (v !== "data") return;
  const h = qs("spd-hasil");
  if (!SPD.siswa) {
    if (h) h.innerHTML = `<div class="spd-ket">${_spdE(t("spdMemuatSiswa"))}</div>`;
    try {
      const [s, k] = await Promise.all([
        supaSemua.from("siswa").select(SPD_KOLOM_SISWA).eq("status_aktif", true).order("nama"),
        supaSemua.from("kelas").select("id,nama_kelas"),
      ]);
      if (s.error) throw s.error;
      const kl = Object.fromEntries((k.data || []).map((x) => [x.id, x.nama_kelas]));
      SPD.siswa = (s.data || []).map((x) => ({ ...x, kelas: kl[x.kelas_id] || "" }));
    } catch (e) { if (h) h.innerHTML = `<div class="spd-ket">${_spdE(t("asrGagal"))}: ${_spdE(e.message || e)}</div>`; return; }
  }
  const c = qs("spd-cari"); if (c) { c.focus(); spdCariSiswa(c.value); }
}
function spdCariSiswa(q) {
  const h = qs("spd-hasil"); if (!h || !SPD.siswa) return;
  const w = String(q || "").trim().toLowerCase();
  const L = (w ? SPD.siswa.filter((x) => String(x.nama || "").toLowerCase().includes(w) || String(x.nisn || "").includes(w)) : SPD.siswa).slice(0, 8);
  h.innerHTML = L.length ? L.map((x) => `<button type="button" role="option" onclick="spdPakaiSiswa('${_spdE(x.id)}')"><b>${_spdE(x.nama)}</b><small>${_spdE([x.kelas, x.nisn ? "NISN " + x.nisn : ""].filter(Boolean).join(" · "))}</small></button>`).join("")
    : `<div class="spd-ket">${_spdE(t("spdTakAdaSiswa"))}</div>`;
}
function spdPakaiSiswa(id) {
  const x = (SPD.siswa || []).find((s) => String(s.id) === String(id)); if (!x) return;
  if (SPD.id && (qs("spd-sNama") || {}).value && String(x.nama).trim().toLowerCase() !== String(qs("spd-sNama").value).trim().toLowerCase()) { toast(t("spdNamaKunci"), "warn"); return; }
  const set = (k, v) => { const el = qs("spd-" + k); if (el) el.value = v || ""; };
  const nk = parseInt(String(x.kelas || "").match(/\d+/)?.[0] || "0", 10);
  set("sNama", x.nama); set("sNisn", x.nisn); set("sTempat", x.tempat_lahir); set("sTgl", x.tanggal_lahir); set("sAyah", x.nama_ayah); set("sIbu", x.nama_ibu);
  set("sAlamat", x.alamat_asal); set("sKelas", nk >= 1 && nk <= 12 ? String(nk) : "");
  set("sJk", x.ruang_id === "Pa" ? "Laki-laki" : x.ruang_id === "Pi" ? "Perempuan" : "");
  if (SPD.jenisSurat === "keluar") { // sekolah tujuan diketik; orang tua/wali dari Data Siswa
    SPD.siswaAsli = x; SPD.siswaId = x.id; SPD.siswaRuang = x.ruang_id || null;
    const wl = _spdWaliDari(x, (qs("spd-wJenis") || {}).value || "ayah");
    if (wl) { set("wNama", wl.nama); set("wKerja", wl.kerja); }
    set("wAlamat", x.alamat_asal);
  } else set("sAsal", x.sekolah_asal);
  const w = qs("spd-cari-w"); if (w) w.hidden = true;
  spdSumber("ketik"); spdGambar();
}
// ganti Ayah/Ibu → isi nama & pekerjaan dari Data Siswa (Wali lain: diketik)
function spdWaliJenis() {
  const x = SPD.siswaAsli, wl = x && _spdWaliDari(x, (qs("spd-wJenis") || {}).value);
  const set = (k, v) => { const el = qs("spd-" + k); if (el) el.value = v || ""; };
  if (wl) { set("wNama", wl.nama); set("wKerja", wl.kerja); } else if (!x || (qs("spd-wJenis") || {}).value === "lain") { set("wNama", ""); set("wKerja", ""); }
  spdGambar();
}
// satu siswa (dari Mutasi Siswa), dibaca sebagai ruang jenjangnya
async function _spdMuatSatuSiswa(id, ruang) {
  try {
    let q = supa.from("siswa").select(SPD_KOLOM_SISWA).eq("id", id).maybeSingle(); if (ruang) q = q.setHeader("x-ruang", ruang);
    const r = await q; return r.error ? null : r.data;
  } catch (e) { return null; }
}
// isian yang kosong di Data Siswa ikut disimpan ke sana (yang sudah terisi tidak ditimpa)
async function _spdLengkapiSiswa(d) {
  const x = SPD.siswaAsli; if (!x || !x.id) return;
  const kol = [["nisn", d.sNisn], ["tempat_lahir", d.sTempat], ["tanggal_lahir", d.sTgl], ["alamat_asal", d.wAlamat]];
  if (d.wJenis === "ayah") kol.push(["nama_ayah", d.wNama], ["pekerjaan_ayah", d.wKerja]);
  if (d.wJenis === "ibu") kol.push(["nama_ibu", d.wNama], ["pekerjaan_ibu", d.wKerja]);
  const pot = {}; kol.forEach(([k, v]) => { if (v && !String(x[k] || "").trim()) pot[k] = v; });
  const n = Object.keys(pot).length; if (!n) return;
  try {
    let q = supa.from("siswa").update(pot).eq("id", x.id).select("id"); if (x.ruang_id) q = q.setHeader("x-ruang", x.ruang_id);
    const r = await q; if (r.error) throw r.error; if (!r.data || !r.data.length) throw new Error(t("spdTakBerubah"));
    Object.assign(x, pot); if (SPD.siswa) { const s = SPD.siswa.find((y) => y.id === x.id); if (s) Object.assign(s, pot); }
    toast(brT("spdDataLengkap", n), "ok");
  } catch (e) { toast(brT("spdDataGagal", e.message || e), "warn"); }
}

// ── Simpan & cetak ──
async function spdCetak() {
  const d = _spdBaca(), kurang = [];
  if (!d.sNama) kurang.push(t("spdNama")); if (!d.sKelas) kurang.push(t(d.jenisSurat === "keluar" ? "spdKelasKini" : "spdKelas")); if (!d.kpNama) kurang.push(t("spdKpNama"));
  if (kurang.length) { toast(brT("spdWajib", kurang.join(", ")), "warn"); return; }
  const w = window.open("", "_blank"); if (!w) { toast(t("spdPopup"), "err"); return; }
  w.document.write(`<p style="font:16px sans-serif;padding:24px">${_spdE(t("spdMenyiapkan"))}</p>`);
  const id = SPD.id || "p" + Date.now().toString(36), kode = SPD.id ? (((ASR.d || {}).keluar || {})[SPD.id] || {}).kode || asrKodeJenis("pindahan") : asrKodeJenis("pindahan");
  const klr = d.jenisSurat === "keluar";
  const entri = { jenis: klr ? "pindahKeluar" : "pindahan", kode, tgl: d.tgl, nomor: _spdNomorKini(d), perihal: klr ? SPD_PERIHAL_KELUAR : SPD_PERIHAL, tujuan: d.sAsal || "Yang berkepentingan",
    ringkas: [d.sNama, d.sKelasTeks ? "Kelas " + d.sKelasTeks : "", d.tapel ? "TP " + d.tapel : ""].filter(Boolean).join(" · "), d };
  const s = await asrSimpanKeluar(id, entri);
  if (!s) { w.close(); toast(t("spdGagal"), "err"); return; }
  // NUPTK/status/jabatan yang diketik sendiri diingat untuk surat berikutnya
  const pb = _spdPenandaBawaan(), pen = {};
  if (d.kpNuptk && d.kpNuptk !== pb.kpNuptk) pen.nuptk = d.kpNuptk; if (d.kpStatus !== pb.kpStatus) pen.status = d.kpStatus;
  if (d.kpJabatan !== pb.kpJabatan) pen.jabatan = d.kpJabatan; if (d.kpTampilStatus !== pb.kpTampilStatus) pen.tampilStatus = d.kpTampilStatus;
  if (d.pakaiTtd !== pb.pakaiTtd) pen.ttd = d.pakaiTtd;
  if (Object.keys(pen).length) await asrTulis({ penanda: pen });
  const ttd = d.pakaiTtd ? await spdTtdMuat() : null;
  w.document.open(); w.document.write(_spdHtml(d, s.nomor, ttd)); w.document.close();
  closeModal(); toast(brT("spdTersimpan", s.nomor), "ok");
  if (klr) await _spdLengkapiSiswa(d);
  if (typeof asrSegarkan === "function") asrSegarkan();
  if (d.mutasiId && typeof mtsSuratJadi === "function") mtsSuratJadi(d.mutasiId, id, s.nomor); // kembali ke proses Mutasi Siswa
}
async function spdCetakArsip(id) {
  const x = ((ASR.d || {}).keluar || {})[id]; if (!x || !x.d) return;
  const w = window.open("", "_blank"); if (!w) { toast(t("spdPopup"), "err"); return; }
  if (x.d.pakaiTtd) w.document.write(`<p style="font:16px sans-serif;padding:24px">${_spdE(t("spdTtdMemuat"))}</p>`);
  const ttd = x.d.pakaiTtd ? await spdTtdMuat() : null;
  w.document.open(); w.document.write(_spdHtml(x.d, x.nomor, ttd)); w.document.close();
}

// ── Tanda tangan & cap stempel Kepala PKBM (sumber sama dengan cetak Struktur Organisasi) ──
async function spdTtdMuat() {
  if (SPD.ttdData && SPD.ttdData.ttd && SPD.ttdData.cap) return SPD.ttdData;
  let h = null;
  try { if (typeof _sbkMuatPengurus === "function") await _sbkMuatPengurus(); h = typeof _ksAmbilTtd === "function" ? await _ksAmbilTtd() : null; } catch (e) { console.warn("Tanda tangan:", e); }
  const o = { ttd: (h && h.ttd && h.ttd.img) || "", cap: (h && h.cap && h.cap.img) || "" }, namaKep = (h && h.namaKep) || "";
  // cadangan: tanda tangan & cap yang diatur di Jadwal Ujian ruang jenjang (kunci tertutup, lewat server) — sama seperti dokumen CP-ATP
  const depan = (x) => String(x || "").split(",")[0].trim().toLowerCase();
  for (const r of ["Pa", "Pi", "A"]) {
    if ((o.ttd && o.cap) || typeof _kvServer !== "function") break;
    const [a, c] = await Promise.all(["ttd:kepala_sekolah", "ttd:stempel"].map((kunci) => _kvServer("baca", { r, kunci }).then((y) => y.isi).catch(() => null)));
    if (!o.ttd && a && a.img && namaKep && depan(a.nama) === depan(namaKep)) o.ttd = a.img;
    if (!o.cap && c && c.img) o.cap = c.img;
  }
  SPD.ttdData = o;
  if (!SPD.ttdData.ttd || !SPD.ttdData.cap) toast(t("spdTtdBelum"), "warn");
  return SPD.ttdData;
}
async function spdTtdUbah() {
  const c = qs("spd-pakaiTtd");
  if (c && c.checked && !(SPD.ttdData && SPD.ttdData.ttd && SPD.ttdData.cap)) { const w = qs("spd-lembar"); if (w) w.setAttribute("aria-busy", "true"); await spdTtdMuat(); if (w) w.removeAttribute("aria-busy"); }
  spdGambar();
}

function _spdGaya() {
  if (qs("spd-gaya")) return;
  const s = document.createElement("style"); s.id = "spd-gaya";
  s.textContent = SPD_CSS + `
.spd-tata{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:14px;align-items:start}
.spd-k{border:1px solid var(--border-soft);border-radius:14px;padding:12px;background:var(--surface);box-shadow:var(--tl-shadow-sm);margin-bottom:10px}
.spd-k h4{margin:0 0 10px;font:700 15px var(--tl-serif);display:flex;align-items:center;gap:8px;flex-wrap:wrap}.spd-k h4>span{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;color:#fff;font:800 12px "Plus Jakarta Sans",sans-serif;background:linear-gradient(180deg,var(--accent),var(--p-deep));box-shadow:0 2px 0 var(--p-deeper)}
.spd-k h4 em{font-style:normal;margin-inline-start:auto;font-family:"Plus Jakarta Sans",sans-serif}
.spd-kisi{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.spd-penuh{grid-column:1/-1}
.spd-cek.spd-ttd{align-items:flex-start;padding:9px 11px;border:1px solid var(--border-soft);border-radius:12px;background:color-mix(in srgb,var(--emas) 8%,var(--surface));color:var(--text-primary)}.spd-cek.spd-ttd input{margin-top:3px}.spd-cek.spd-ttd span{display:flex;flex-direction:column;gap:2px}.spd-cek.spd-ttd small{font-size:12px;color:var(--text-secondary)}
.spd-cek{display:flex;align-items:center;gap:8px;font-size:12.5px;margin-top:8px;color:var(--text-secondary)}
.spd-info{font-size:12px;color:var(--text-secondary);background:color-mix(in srgb,var(--accent) 7%,var(--surface));border:1px solid color-mix(in srgb,var(--accent) 18%,var(--surface));border-radius:10px;padding:7px 10px;margin:10px 0 0}
.spd-k [hidden]{display:none!important}
.spd-sub{margin:6px 0 0;font:700 13.5px var(--tl-serif);color:var(--text-secondary);display:flex;align-items:center;gap:8px}.spd-sub::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--emas),transparent)}
.spd-pl{display:flex;margin-bottom:8px}.spd-pl button{flex:1}
.spd-cari-w{margin-bottom:8px}.spd-hasil{display:grid;gap:4px;margin-top:6px;max-height:220px;overflow:auto}
.spd-hasil button{display:flex;flex-direction:column;align-items:flex-start;text-align:start;border:1px solid var(--border-soft);background:var(--nl);border-radius:10px;padding:7px 10px;cursor:pointer;font:inherit;color:var(--text-primary)}
.spd-hasil button:hover,.spd-hasil button:focus-visible{border-color:var(--accent);background:var(--accent-soft)}.spd-hasil small,.spd-ket{font-size:12px;color:var(--text-secondary)}
.spd-tampil{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.spd-tampil span{font-size:12px;font-weight:700;border-radius:99px;padding:2px 9px;border:1px solid var(--border-soft)}
.spd-tampil .ya{color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--surface));border-color:color-mix(in srgb,var(--ok) 30%,var(--surface))}.spd-tampil .tdk{color:var(--text-secondary);text-decoration:line-through;opacity:.75}
.spd-meja{position:sticky;top:0;background:linear-gradient(180deg,color-mix(in srgb,var(--p-deep) 18%,#cfd6e2),color-mix(in srgb,var(--p-deep) 26%,#b8c2d2));border-radius:16px;padding:14px;box-shadow:inset 0 2px 10px rgba(0,0,0,.18)}
.spd-meja,.spd-form{min-width:0}.spd-bingkai{overflow:hidden;width:100%}.spd-skala{transform-origin:top left;width:max-content}.spd-skala .spdL{box-shadow:0 8px 24px rgba(0,0,0,.25)}
@media(max-width:860px){.spd-tata{grid-template-columns:minmax(0,1fr)}.spd-meja{position:static;padding:8px}.spd-kisi{grid-template-columns:1fr}.spd-pl button{min-height:44px}}`;
  document.head.appendChild(s);
}
