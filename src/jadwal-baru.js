// ============================================================
//  JADWAL PELAJARAN BARU — tampilan saja; simpan, impor, dan hapus tetap lewat fungsi lama.
//  Tiga tampilan: Jadwal Saya, Per Hari, Per Kelas. Memakai bd- (Beranda) dan kamus/ikon absen-baru.js.
// ============================================================
[ // kunci, Indonesia, Inggris, Arab
  ["jpSaya", "Jadwal Saya", "My Schedule", "جدولي"], ["jpHari", "Per Hari", "By Day", "حسب اليوم"], ["jpKelas", "Per Kelas", "By Class", "حسب الصف"], ["jpPilih", "Tampilan jadwal", "Schedule view", "طريقة عرض الجدول"],
  ["jpNJam", "Jam mengajar", "Teaching periods", "حصص التدريس"], ["jpNJamKet", "Setiap pekan", "Every week", "كل أسبوع"], ["jpNHari", "Hari mengajar", "Teaching days", "أيام التدريس"], ["jpNHariKet", "Hari ini: {0} kelas", "Today: {0} classes", "اليوم: {0} حصص"], ["jpNKelas", "Kelas diajar", "Classes taught", "الصفوف المدرَّسة"], ["jpNMapel", "Mapel diajar", "Subjects taught", "المواد المدرَّسة"],
  ["jpJudulSaya", "Jadwal Mengajar Sepekan", "My Teaching Week", "جدول التدريس الأسبوعي"], ["jpHariIni", "Hari ini", "Today", "اليوم"], ["jpMilik", "Jadwal saya", "My class", "حصتي"],
  ["jpGanjil", "Ganjil", "Odd", "فردي"], ["jpGenap", "Genap", "Even", "زوجي"], ["jpPekanN", "Pekan {0}", "Week {0}", "الأسبوع {0}"], ["jpIniGanjil", "Pekan ini: ganjil", "This week: odd", "هذا الأسبوع: فردي"], ["jpIniGenap", "Pekan ini: genap", "This week: even", "هذا الأسبوع: زوجي"],
  ["jpCari", "Cari guru, mapel, atau kelas", "Search teacher, subject, or class", "ابحث عن معلم أو مادة أو صف"], ["jpTanpa", "Guru belum cocok", "Teacher not matched", "المعلم غير مطابق"], ["jpTanpaGuru", "Belum ada guru", "No teacher yet", "لا يوجد معلم بعد"],
  ["jpKosong", "Jadwal belum dibuat", "No schedule yet", "لم يُنشأ الجدول بعد"], ["jpKosongAdm", "Tambah jadwal satu per satu, atau impor dari Excel lewat Kelola.", "Add classes one by one, or import from Excel under Manage.", "أضف الحصص واحدة تلو الأخرى، أو استوردها من Excel عبر «إدارة»."], ["jpKosongGuru", "Jadwal akan tampil setelah disusun admin.", "The schedule appears once the admin sets it up.", "سيظهر الجدول بعد أن يُعدّه المدير."],
  ["jpSayaKosong", "Belum ada jadwal mengajar", "No teaching schedule yet", "لا يوجد جدول تدريس بعد"], ["jpSayaKosongKet", "Kalau seharusnya ada, minta admin memeriksa nama guru di jadwal.", "If there should be one, ask the admin to check the teacher name in the schedule.", "إن كان من المفترض وجوده، فاطلب من المدير مراجعة اسم المعلم في الجدول."],
  ["jpHariKosong", "Tidak ada pelajaran", "No classes", "لا توجد حصص"], ["jpHariKosongKet", "Pilih hari lain di atas.", "Choose another day above.", "اختر يومًا آخر أعلاه."], ["jpTakAda", "Tidak ada yang cocok", "No matches", "لا توجد نتائج"], ["jpTakAdaKet", "Periksa ejaan atau pilih hari lain.", "Check the spelling or choose another day.", "تحقق من الإملاء أو اختر يومًا آخر."],
  ["jpGagal", "Jadwal gagal dimuat", "Couldn't load the schedule", "تعذّر تحميل الجدول"],
  ["jpTambah", "Tambah Jadwal", "Add Class", "إضافة حصة"], ["jpUbah", "Ubah Jadwal", "Edit Class", "تعديل الحصة"], ["jpKelola", "Kelola", "Manage", "إدارة"], ["jpKelolaJudul", "Kelola Jadwal", "Manage Schedule", "إدارة الجدول"], ["jpBuka", "Buka", "Open", "فتح"], ["jpHapus", "Hapus", "Delete", "حذف"], ["jpKembali", "Kembali ke Jadwal", "Back to Schedule", "العودة إلى الجدول"],
  ["jpSusun", "Susun Jadwal Semester", "Build Semester Schedule", "إعداد جدول الفصل"], ["jpSusunKet", "Atur jam, tugas guru, lalu susun otomatis", "Set periods and teachers, then generate", "حدد الحصص والمعلمين ثم أنشئ تلقائيًا"], ["jpBuilder", "Susun lewat tabel", "Edit in a table", "التحرير في جدول"], ["jpBuilderKet", "Isi sel satu per satu, bentrok terlihat", "Fill in cells and see conflicts", "املأ الخلايا مع إظهار التعارضات"],
  ["jpImpor", "Impor dari Excel", "Import from Excel", "استيراد من Excel"], ["jpImporKet", "Masukkan banyak jadwal sekaligus", "Add many classes at once", "إضافة حصص كثيرة دفعة واحدة"], ["jpCocok", "Cocokkan nama guru", "Match teacher names", "مطابقة أسماء المعلمين"], ["jpCocokKet", "Jalankan setelah menambah guru baru", "Run after adding new teachers", "نفّذها بعد إضافة معلمين جدد"],
  ["jpMinggu", "Pekan ganjil dan genap", "Odd and even weeks", "الأسابيع الفردية والزوجية"], ["jpMingguKet", "Untuk jadwal yang berselang-seling", "For classes that alternate weekly", "للحصص المتناوبة أسبوعيًا"], ["jpHapusPaket", "Hapus satu paket", "Delete one package", "حذف باقة واحدة"], ["jpHapusPaketKet", "Hanya jadwal Paket B atau C", "Only Package B or C classes", "حصص الحزمة ب أو ج فقط"], ["jpHapusSemua", "Hapus semua jadwal", "Delete the whole schedule", "حذف الجدول كله"], ["jpHapusSemuaKet", "Untuk mengulang dari awal", "To start over", "للبدء من جديد"],
  ["jpFHari", "Hari", "Day", "اليوم"], ["jpFMulai", "Jam mulai", "Start time", "وقت البدء"], ["jpFSelesai", "Jam selesai", "End time", "وقت الانتهاء"], ["jpFMapel", "Mapel", "Subject", "المادة"], ["jpFKelas", "Kelas", "Class", "الصف"], ["jpFGuru", "Guru", "Teacher", "المعلم"], ["jpFUlang", "Berlaku di", "Applies to", "يسري على"], ["jpFTiap", "Setiap pekan", "Every week", "كل أسبوع"], ["jpFGanjil", "Pekan ganjil saja", "Odd weeks only", "الأسابيع الفردية فقط"], ["jpFGenap", "Pekan genap saja", "Even weeks only", "الأسابيع الزوجية فقط"],
  ["jpFPekan", "Pekan tertentu dalam sebulan", "Specific weeks of the month", "أسابيع محددة من الشهر"], ["jpFPekanKet", "Kosongkan kalau mengajar setiap pekan. Pekan 1 adalah tanggal 1–7.", "Leave empty if taught every week. Week 1 is the 1st–7th.", "اتركه فارغًا إن كانت الحصة أسبوعية. الأسبوع 1 هو من 1 إلى 7."], ["jpFSimpan", "Simpan", "Save", "حفظ"], ["jpFMapelPh", "Contoh: Nahwu", "Example: Nahwu", "مثال: النحو"], ["jpFKelasPh", "Contoh: Kelas 10", "Example: Kelas 10", "مثال: Kelas 10"],
  // pesan singkat & jendela kelola (index.html, modul jadwal)
  ["dlgJudul", "Konfirmasi", "Confirm", "تأكيد"], ["dlgYa", "Ya, lanjutkan", "Yes, continue", "نعم، تابع"],
  ["jpTWajib", "Mapel dan kelas wajib diisi", "Subject and class are required", "المادة والصف مطلوبان"], ["jpTJam", "Jam selesai harus setelah jam mulai. Jam 12 siang ditulis 12:00.", "End time must be after start time. Noon is 12:00.", "يجب أن يكون وقت الانتهاء بعد وقت البدء. الظهر يُكتب 12:00."], ["jpTSimpan", "Jadwal tersimpan", "Class saved", "حُفظت الحصة"], ["jpTHapus", "Jadwal dihapus", "Class deleted", "حُذفت الحصة"], ["jpTGagal", "Gagal: {0}", "Failed: {0}", "تعذّر ذلك: {0}"], ["jpBatal", "Batal", "Cancel", "إلغاء"],
  ["jpMTeks", "Pilih satu tanggal sebagai pekan 1 (ganjil). Pekan berikutnya dihitung berselang-seling sampai akhir tahun ajaran. Lalu buat dua jadwal di hari dan jam yang sama: satu untuk pekan ganjil, satu untuk pekan genap.", "Choose a date as week 1 (odd). Later weeks alternate until the end of the school year. Then create two classes on the same day and time: one for odd weeks, one for even weeks.", "اختر تاريخًا يمثل الأسبوع 1 (فردي)، وتتناوب الأسابيع التالية حتى نهاية العام الدراسي. ثم أنشئ حصتين في اليوم والوقت نفسيهما: واحدة للأسابيع الفردية وأخرى للزوجية."], ["jpMTgl", "Tanggal pekan 1 (ganjil)", "Date of week 1 (odd)", "تاريخ الأسبوع 1 (فردي)"], ["jpMPilih", "Pilih tanggal dulu", "Choose a date first", "اختر التاريخ أولًا"], ["jpMSimpan", "Tanggal pekan 1 tersimpan", "Week 1 date saved", "حُفظ تاريخ الأسبوع 1"], ["jpMTanya", "Hapus tanggal pekan 1? Jadwal ganjil dan genap tetap tersimpan, tetapi semuanya akan tampil setiap pekan.", "Delete the week 1 date? Odd and even classes stay saved, but all of them will show every week.", "هل تريد حذف تاريخ الأسبوع 1؟ تبقى الحصص الفردية والزوجية محفوظة، لكنها ستظهر كلها كل أسبوع."], ["jpMHapus", "Tanggal pekan 1 dihapus", "Week 1 date deleted", "حُذف تاريخ الأسبوع 1"],
  ["jpSTanya", "Hapus SEMUA jadwal pelajaran? Absen dan jurnal yang sudah tercatat tidak ikut terhapus.", "Delete the ENTIRE class schedule? Recorded attendance and journals are kept.", "هل تريد حذف الجدول الدراسي كله؟ لن يُحذف الحضور والسجلات المسجّلة."], ["jpSYakin", "Yakin? Ini tidak bisa dibatalkan.", "Are you sure? This can't be undone.", "هل أنت متأكد؟ لا يمكن التراجع عن ذلك."], ["jpSYa", "Ya, hapus", "Yes, delete", "نعم، احذف"], ["jpSSelesai", "Semua jadwal sudah dihapus", "The whole schedule was deleted", "حُذف الجدول كله"],
  ["jpPKet", "Hanya jadwal di kelas dengan paket ini yang dihapus. Absen dan jurnal yang sudah tercatat tetap aman.", "Only classes in this package are deleted. Recorded attendance and journals are kept.", "تُحذف حصص هذه الحزمة فقط. يبقى الحضور والسجلات المسجّلة."], ["jpPPilih", "Paket", "Package", "الحزمة"], ["jpPTanya", "Hapus semua jadwal {0}? Paket lain tidak berubah.", "Delete the whole {0} schedule? Other packages stay the same.", "هل تريد حذف جدول {0} كله؟ لن تتغير الباقات الأخرى."], ["jpPTiada", "Tidak ada kelas {0}", "No {0} classes", "لا توجد صفوف {0}"], ["jpPSelesai", "Jadwal {0} sudah dihapus", "The {0} schedule was deleted", "حُذف جدول {0}"],
  ["jpCTanya", "Cocokkan nama guru di semua jadwal yang belum punya guru?", "Match teacher names in every class without a teacher?", "هل تريد مطابقة أسماء المعلمين في جميع الحصص التي بلا معلم؟"], ["jpCYa", "Cocokkan", "Match", "مطابقة"], ["jpCTiada", "Semua jadwal sudah punya guru", "Every class already has a teacher", "لكل حصة معلم بالفعل"], ["jpCHasil", "{0} dari {1} jadwal sudah dicocokkan", "{0} of {1} classes matched", "تمت مطابقة {0} من {1} حصص"],
  ["jpITiada", "Tidak ada baris yang bisa diimpor", "No rows could be imported", "لا توجد صفوف يمكن استيرادها"], ["jpIHasil", "{0} jadwal berhasil diimpor", "{0} classes imported", "تم استيراد {0} حصص"], ["jpITanpa", "{0} jadwal belum punya guru yang cocok. Tambahkan gurunya di Data Guru, lalu pilih Kelola, Cocokkan nama guru.", "{0} classes have no matching teacher. Add them in Teacher Data, then choose Manage, Match teacher names.", "{0} حصص بلا معلم مطابق. أضف المعلم في بيانات المعلمين ثم اختر «إدارة» ثم «مطابقة أسماء المعلمين»."],
].forEach(([k, id, en, ar]) => {  I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const JPJ = { v: "", hari: "", kelas: "", cari: "" };
const _jpAngka = (n) => parseInt(String(n || "").match(/\d+/)?.[0] || "999", 10);
const _jpJam = (x) => String(x || "").slice(0, 5);
const _jpRona = (s) => { const M = [...new Set(JADWAL_CACHE.map((j) => j.mapel?.nama_mapel || "-"))].sort(); return Math.round((210 + M.indexOf(s || "-") * 137.5) % 360); }; // warna tiap mapel dibuat berjauhan
const _jpUrut = (a, b) => _jpJam(a.jam_mulai).localeCompare(_jpJam(b.jam_mulai)) || _jpAngka(a.kelas?.nama_kelas) - _jpAngka(b.kelas?.nama_kelas);
const _jpSaya = () => (STATE.guruId ? JADWAL_CACHE.filter((j) => j.guru_id === STATE.guruId) : []);
const _jpKelas = () => [...new Set(JADWAL_CACHE.map((j) => j.kelas?.nama_kelas).filter(Boolean))].sort((a, b) => _jpAngka(a) - _jpAngka(b) || a.localeCompare(b));
const _jpKini = (j) => { const w = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()); return j.hari === hariIniIndo() && w >= _jpJam(j.jam_mulai) && w < _jpJam(j.jam_selesai); };

// Isian jam 24 jam (bukan AM/PM, supaya siang dan malam tidak tertukar). Boleh diketik 1140, 11.40, atau 11:40.
function jamBaca(s) { const a = String(s).trim().split(/\D+/).filter(Boolean); let h, m; if (a.length === 1) { const d = a[0]; if (d.length > 4) return ""; h = d.length < 3 ? d : d.slice(0, -2); m = d.length < 3 ? "0" : d.slice(-2); } else if (a.length === 2) [h, m] = a; else return ""; return +h < 24 && +m < 60 ? `${h.padStart(2, "0")}:${m.padStart(2, "0")}` : ""; }
const jam24 = (id, v, x = "") => `<input type="text" inputmode="numeric" maxlength="5" autocomplete="off" dir="ltr" class="input" id="${id}" value="${v || ""}" data-lama="${v || ""}" placeholder="07:30" onfocus="this.select()" onchange="this.value=this.value.trim()?jamBaca(this.value)||this.dataset.lama:'';this.dataset.lama=this.value" ${x}>`;
// Jam berurutan di database disimpan satu baris (10.30–12.00); di layar dipisah lagi per jam pelajaran. Titik belahnya mengikuti batas jam kelas atau hari itu yang terdekat.
const _jpMnt = (w) => { const [a, b] = _jpJam(w).split(":").map(Number); return a * 60 + b; }, _jpTulis = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
function _jpPecah(rows) {
  const L = {}, B = {}; JADWAL_CACHE.forEach((j) => { if (!j.jam_mulai || !j.jam_selesai) return; const a = _jpMnt(j.jam_mulai), b = _jpMnt(j.jam_selesai); if (b - a >= 25) L[j.kelas_id] = Math.min(L[j.kelas_id] || 999, b - a); [j.hari, j.kelas_id].forEach((k) => (B[k] = B[k] || new Set()).add(a).add(b)); });
  return rows.flatMap((j) => {
    if (!j.jam_mulai || !j.jam_selesai) return [j]; const a = _jpMnt(j.jam_mulai), b = _jpMnt(j.jam_selesai), n = Math.round((b - a) / (L[j.kelas_id] || 45)); if (n < 2) return [j]; const T = [a];
    for (let i = 1; i < n; i++) { const p = a + ((b - a) * i) / n, dekat = (S) => [...(S || [])].filter((x) => x > a && x < b && Math.abs(x - p) <= 7).sort((x, y) => Math.abs(x - p) - Math.abs(y - p))[0]; T.push(dekat([...(B[j.kelas_id] || []), ...(B[j.hari] || [])]) ?? Math.round(p)); }
    T.push(b); return T.slice(1).map((v, i) => ({ ...j, jam_mulai: _jpTulis(T[i]), jam_selesai: _jpTulis(v) }));
  });
}
// Baris tabel = jam pelajaran, bukan setiap perbedaan menit: jam yang sebagian besar berimpit (10.15–11.00 dan 10.30–11.15) sebaris.
// S: [[mulai, selesai]] → [{ m, s, ada(m, s) }]; m dan s = jam yang paling banyak dipakai di baris itu
function _jpBaris(S) {
  const H = {}; S.forEach(([m, s]) => { const k = _jpJam(m) + "|" + _jpJam(s); H[k] = (H[k] || 0) + 1; }); const R = [];
  Object.keys(H).sort().forEach((k) => { const [a, b] = k.split("|").map(_jpMnt), r = R.find((x) => (Math.min(b, x.b) - Math.max(a, x.a)) / Math.max(b - a, x.b - x.a) > 0.5); r ? r.K.push(k) : R.push({ a, b, K: [k] }); });
  let u = ""; return R.map((r) => { const urut = r.K.slice().sort((x, y) => H[y] - H[x]), [m, s] = (urut.find((k) => k.slice(0, 5) >= u) || urut[0]).split("|"); u = s; return { m, s, ada: (x, y) => r.K.includes(_jpJam(x) + "|" + _jpJam(y)) }; });
}
// Guru yang sama di jam yang sama: bentrok, juga bila mapelnya sama. Hanya terlihat oleh admin.
function _jpBentrok() {
  const P = {}, G = {}; if (!isAdmin()) return P; const pk = (j) => ({ tm: j.tipe_minggu, pb: (j.pekan_bulan || []).join(",") }); JADWAL_CACHE.forEach((j) => j.guru_id && (G[j.guru_id + j.hari] = G[j.guru_id + j.hari] || []).push(j));
  Object.values(G).forEach((L) => L.forEach((a) => L.forEach((b) => { if (a !== b && a.kelas_id !== b.kelas_id && a.jam_mulai < b.jam_selesai && b.jam_mulai < a.jam_selesai && _jsuPekanBentrok(pk(a), pk(b))) (P[a.id] = P[a.id] || []).push(b); }))); return P;
}

// Satu kotak pelajaran. Admin mengetuknya untuk mengubah atau menghapus.
function _jpKotak(j, isi, beda) { // beda: jamnya tidak sama dengan jam di awal baris, jadi ditulis di kotaknya
  const saya = STATE.guruId && j.guru_id === STATE.guruId, tipe = j.tipe_minggu && j.tipe_minggu !== "setiap_minggu" ? j.tipe_minggu : "", ini = tipe && tipeMingguPadaTanggal(tanggalISO()), kini = _jpKini(j);
  const guru = j.guru?.nama ? `<bdi>${_abE(j.guru.nama)}</bdi>` : j.guru_asal ? `<span class="jp-warn">${t("jpTanpa")}: <bdi>${_abE(j.guru_asal)}</bdi></span>` : `<span class="jp-warn">${t("jpTanpaGuru")}</span>`, kelas = _abE(brKelasNama(j.kelas?.nama_kelas)), btk = (JPJ.btk?.[j.id] || []).filter((b) => b.jam_mulai.slice(0, 5) < _jpJam(j.jam_selesai) && b.jam_selesai.slice(0, 5) > _jpJam(j.jam_mulai));
  const tanda = [btk.length && `<i class="jp-btk">${brT("sjBtk", _abE([...new Set(btk.map((b) => brKelasNama(b.kelas?.nama_kelas)))].join(", ")))}</i>`, kini && isi !== "hari" && `<i class="jp-kini">${t("abKini")}</i>`, tipe && `<i>${t(tipe === "ganjil" ? "jpGanjil" : "jpGenap")}</i>`, j.pekan_bulan?.length && `<i>${brT("jpPekanN", j.pekan_bulan.slice().sort().join(", "))}</i>`, saya && isi !== "saya" && `<i class="jp-milik">${t("jpMilik")}</i>`].filter(Boolean).join("");
  const el = isAdmin() ? "button" : "div";
  return `<${el} class="jp-ktk ${saya && isi !== "saya" ? "jp-saya" : ""} ${kini && isi !== "hari" ? "jp-jalan" : ""} ${ini && ini !== tipe ? "jp-redup" : ""} ${beda ? "jp-beda" : ""} ${btk.length ? "jp-tbr" : ""}" style="--h:${_jpRona(j.mapel?.nama_mapel)}"${isAdmin() ? ` type="button" onclick="jpUbah('${_abE(j.id)}')" aria-label="${t("jpUbah")}: ${_abE(j.mapel?.nama_mapel)}, ${kelas}, ${_abPukul(j.jam_mulai)}"` : ""}>
    <time>${_abAngka(_abPukul(j.jam_mulai) + "–" + _abPukul(j.jam_selesai))}</time><b><bdi>${_abE(j.mapel?.nama_mapel || "-")}</bdi></b><small>${isi === "saya" ? kelas : isi === "kelas" ? guru : `${kelas}<br>${guru}`}</small>${tanda ? `<span>${tanda}</span>` : ""}</${el}>`;
}
// Tabel sepekan: baris = jam pelajaran, kolom = hari. Di HP kotak yang sama tersusun per hari.
// Per Hari di komputer: kolom = kelas, supaya kelas selalu di tempat yang sama
function _jpPekan(rows, isi, kls) {
  const P = _jpPecah(rows.filter((j) => j.jam_mulai && j.jam_selesai)), R = _jpBaris(P.map((j) => [j.jam_mulai, j.jam_selesai])), ke = (j) => R.findIndex((r) => r.ada(j.jam_mulai, j.jam_selesai)), H = kls || HARI_URUT.filter((h) => h !== "Minggu" || rows.some((j) => j.hari === h)), ini = kls ? "" : hariIniIndo(), kini = new Set(kls ? P.filter(_jpKini).map(ke) : []);
  const jam = R.map((r, i) => `<span class="jp-w ${kini.has(i) ? "jp-ini" : ""}" style="grid-area:${i + 2}/1">${_abPukul(r.m)}<small>${_abPukul(r.s)}</small></span>`).join("");
  const kolom = H.map((h, c) => {
    const L = P.filter((j) => (kls ? j.kelas?.nama_kelas : j.hari) === h).sort(_jpUrut), sel = []; L.forEach((j) => { const a = ke(j); (sel[a] = sel[a] || []).push(j); });
    return `<div class="jp-kol ${h === ini ? "jp-ini" : ""} ${L.length ? "" : "jp-tiada"}" style="grid-area:1/${c + 2}/${R.length + 2}/${c + 3}"></div><h3 class="${h === ini ? "jp-ini" : ""} ${L.length ? "" : "jp-tiada"}" style="grid-area:1/${c + 2}">${kls ? _abE(brKelasNama(h)) : t("hari_" + h)}${h === ini ? `<small>${t("jpHariIni")}</small>` : ""}</h3>`
      + sel.map((s, a) => `<div class="jp-sel" style="grid-area:${a + 2}/${c + 2}">${s.map((j) => _jpKotak(j, isi, _jpJam(j.jam_mulai) !== R[a].m || _jpJam(j.jam_selesai) !== R[a].s)).join("")}</div>`).join("");
  }).join("");
  return `<div class="jp-gulir ${kls ? "jp-klsk" : ""}"><div class="jp-pekan" style="--n:${H.length}">${jam}${kolom}</div></div>`;
}
function _jpDaftarHari() {
  const q = JPJ.cari.trim().toLowerCase(), L = JADWAL_CACHE.filter((j) => j.hari === JPJ.hari && (!q || [j.mapel?.nama_mapel, j.guru?.nama, j.guru_asal, brKelasNama(j.kelas?.nama_kelas)].join(" ").toLowerCase().includes(q))).sort(_jpUrut);
  if (L.length && !matchMedia("(max-width:860px)").matches && L.every((j) => j.kelas?.nama_kelas)) return _jpPekan(L, "kelas", q ? _jpKelas().filter((k) => L.some((j) => j.kelas.nama_kelas === k)) : _jpKelas());
  const P = _jpPecah(L), R = _jpBaris(P.map((j) => [j.jam_mulai, j.jam_selesai]));
  return L.length ? R.map((r) => { const G = P.filter((j) => r.ada(j.jam_mulai, j.jam_selesai)).sort((a, b) => _jpAngka(a.kelas?.nama_kelas) - _jpAngka(b.kelas?.nama_kelas)), on = G.some(_jpKini); return `<div class="jp-jam ${on ? "jp-ini" : ""}"><span class="jp-w">${_abPukul(r.m)}<small>${_abPukul(r.s)}</small>${on ? `<em>${t("abSekarang")}</em>` : ""}</span><div>${G.map((j) => _jpKotak(j, "hari", _jpJam(j.jam_mulai) !== r.m || _jpJam(j.jam_selesai) !== r.s)).join("")}</div></div>`; }).join("") : _abKosong("kalender", t(q ? "jpTakAda" : "jpHariKosong"), t(q ? "jpTakAdaKet" : "jpHariKosongKet"));
}
function _jpIsi() {
  if (JPJ.v === "saya") {
    const L = _jpSaya(); if (!L.length) return `<section class="bd-kt3 bd-k12">${_abKosong("kalender", t("jpSayaKosong"), t("jpSayaKosongKet"))}</section>`;
    const u = (f) => new Set(L.map(f)).size, an = (img, l, a, k) => `<div class="bd-kt3 bd-an bd-k3"><span class="bd-ik3">${_abImg(img)}</span><span><span class="bd-l">${l}</span><span class="bd-a">${a}</span>${k ? `<span class="bd-k">${k}</span>` : ""}</span></div>`, nama = (f) => { const s = [...new Set(L.map(f).filter(Boolean))]; return s.length > 3 ? s.slice(0, 3).join(", ") + "…" : s.join(", "); };
    return an("jam", t("jpNJam"), _jpPecah(L).length, t("jpNJamKet")) + an("kalender", t("jpNHari"), u((j) => j.hari), brT("jpNHariKet", L.filter((j) => j.hari === hariIniIndo()).length)) + an("papan", t("jpNKelas"), u((j) => j.kelas_id), _abE([...new Set(L.map((j) => j.kelas?.nama_kelas).filter(Boolean))].sort((a, b) => _jpAngka(a) - _jpAngka(b)).map((k, i) => (i ? brKelasNama(k).replace(t("brKelas") + " ", "") : brKelasNama(k))).join(", "))) + an("topi", t("jpNMapel"), u((j) => j.mapel_id), `<bdi>${_abE(nama((j) => j.mapel?.nama_mapel))}</bdi>`)
      + `<section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${t("jpJudulSaya")}</h2></div>${_jpPekan(L, "saya")}</section>`;
  }
  if (JPJ.v === "kelas") {
    const K = _jpKelas(); if (!K.includes(JPJ.kelas)) JPJ.kelas = _jpSaya()[0]?.kelas?.nama_kelas || K[0]; const L = JADWAL_CACHE.filter((j) => j.kelas?.nama_kelas === JPJ.kelas);
    return `<section class="bd-kt3 bd-k12"><div class="jp-tab" role="group" data-gk-isi=".jp-gulir" aria-label="${t("jpKelas")}">${K.map((k, i) => `<button type="button" aria-pressed="${k === JPJ.kelas}" onclick="jpKe('kelas',${i})">${_abE(brKelasNama(k))}</button>`).join("")}</div>${_jpPekan(L, "kelas")}</section>`;
  }
  const H = HARI_URUT.filter((h) => JADWAL_CACHE.some((j) => j.hari === h)); if (!H.includes(JPJ.hari)) JPJ.hari = H.includes(hariIniIndo()) ? hariIniIndo() : H[0];
  return `<section class="bd-kt3 bd-k12"><div class="jp-atas2"><div class="jp-tab" role="group" data-gk-isi="#jp-daftar" aria-label="${t("jpHari")}">${H.map((h) => `<button type="button" aria-pressed="${h === JPJ.hari}" onclick="jpKe('hari','${h}')">${t("hari_" + h)}${h === hariIniIndo() ? `<small>${t("jpHariIni")}</small>` : ""}</button>`).join("")}</div>
    <input type="search" class="input jp-cari" placeholder="${t("jpCari")}" aria-label="${t("jpCari")}" value="${_abE(JPJ.cari)}" oninput="JPJ.cari=this.value;qs('jp-daftar').innerHTML=_jpDaftarHari()"></div><div id="jp-daftar">${_jpDaftarHari()}</div></section>`;
}
function _jpGambar() {
  JPJ.btk = _jpBentrok(); const akar = _jpKerangka(), susun = JB_MODE !== "list", adm = isAdmin(); qs("jadwal-builder").style.display = susun ? "" : "none";
  if (susun) return void (akar.innerHTML = `<div class="bd-k12"><button type="button" class="btn btn-outline" onclick="toggleJadwalMode()">${t("jpKembali")}</button></div>`);
  if (!JADWAL_CACHE.length) return void (akar.innerHTML = `<section class="bd-kt3 bd-k12">${_abKosong("kalender", t("jpKosong"), t(adm ? "jpKosongAdm" : "jpKosongGuru"), adm ? `<span class="jp-aksi"><button type="button" class="btn btn-accent" onclick="openEditJadwal(null)">${t("jpTambah")}</button><button type="button" class="btn btn-outline" onclick="jpKelola()">${t("jpKelola")}</button></span>` : "")}</section>`);
  if (!JPJ.v) JPJ.v = _jpSaya().length ? "saya" : "hari";
  const pekan = JADWAL_CACHE.some((j) => /ganjil|genap/.test(j.tipe_minggu || "")) && tipeMingguPadaTanggal(tanggalISO());
  akar.innerHTML = `<div class="jp-bar"><div class="bd-pl" role="group" data-gk-isi="#jadwal-grid > *" aria-label="${t("jpPilih")}">${[["saya", "jpSaya"], ["hari", "jpHari"], ["kelas", "jpKelas"]].filter(([v]) => v !== "saya" || STATE.guruId).map(([v, n]) => `<button type="button"${v === "hari" ? ' id="jd-view-daftar"' : ""} aria-pressed="${JPJ.v === v}" onclick="jpKe('v','${v}')">${t(n)}</button>`).join("")}</div>
    ${pekan ? `<span class="bd-cp">${t(pekan === "ganjil" ? "jpIniGanjil" : "jpIniGenap")}</span>` : ""}${adm ? `<span class="jp-aksi"><button type="button" class="btn btn-outline" onclick="jpKelola()">${t("jpKelola")}</button><button type="button" class="btn btn-accent" onclick="openEditJadwal(null)">${t("jpTambah")}</button></span>` : `<span class="jp-aksi cj-g"><button type="button" class="btn btn-outline" onclick="cjBuka()" aria-label="${t("cjJ")}">${svgIkon("dkp-cetak")}<span>${t("cjTb")}</span></button></span>`}</div><div id="jadwal-grid" class="jp-isi">${_jpIsi()}</div>`;
}
function jpKe(k, v) { JPJ[k] = k === "kelas" ? _jpKelas()[v] : v; _jpGambar(); (document.querySelector(`#jp-akar .${k === "v" ? "bd-pl" : "jp-tab"} [aria-pressed=true]`) || {}).focus?.({ preventScroll: true }); }
function jpUbah(id) { const j = JADWAL_CACHE.find((x) => x.id === id); if (j) openEditJadwal(j); }
function _jpKerangka() { // kepala lama diganti; penyusun jadwal (jadwal-builder, jadwal-susun) dan isian berkas tetap
  let akar = qs("jp-akar"); if (akar) return akar;
  const hal = qs("page-jadwal"), berkas = qs("jadwal-file-input"); [...hal.children].forEach((c) => !["jadwal-builder", "jadwal-susun"].includes(c.id) && c.remove());
  akar = document.createElement("div"); akar.id = "jp-akar"; akar.className = "bd"; hal.prepend(akar); if (berkas) hal.append(berkas); return akar;
}
function jpKelola() {
  const brs = (img, a, b, klik, bahaya) => `<div class="bd-tg"><span class="bd-ik3">${_abImg(img)}</span><div><b>${t(a)}</b><small>${t(b)}</small></div><button type="button" class="bd-ak ${bahaya ? "jp-bahaya" : ""}" onclick="closeModal();${klik}" aria-label="${t(a)}">${t(bahaya ? "jpHapus" : "jpBuka")}</button></div>`;
  openModal(`<h3>${t("jpKelolaJudul")}</h3><div class="bd jp-kelola">${brs("kalender", "jpSusun", "jpSusunKet", "jsuBuka()")}${brs("tukar", "gpJ", "gpMenuK", "gpBuka()")}${brs("nota", "cjJ", "cjMenuK", "cjBuka()")}${brs("data", "jpImpor", "jpImporKet", "qs('jadwal-file-input').click()")}${brs("kartu", "jpCocok", "jpCocokKet", "cocokkanUlangGuruJadwal()")}${brs("tukar", "jpMinggu", "jpMingguKet", "bukaAturMingguGanjilGenap()")}${brs("nota", "jpHapusPaket", "jpHapusPaketKet", "hapusJadwalPerPaket()", 1)}${brs("nota", "jpHapusSemua", "jpHapusSemuaKet", "hapusSemuaJadwal()", 1)}</div>`);
}
window.renderJadwalPage = async function () {
  const akar = _jpKerangka(); if (!JADWAL_CACHE.length) akar.innerHTML = `<div class="bd-k12">${loadingHTML()}</div>`;
  try { JADWAL_CACHE = await apiGetSemuaJadwal(); }
  catch (e) { console.error(e); akar.innerHTML = `<section class="bd-kt3 bd-k12">${_abKosong("kalender", t("jpGagal"), t("abGagalKet"), `<button type="button" class="btn btn-accent" onclick="renderJadwalPage()">${t("abUlang")}</button>`)}</section>`; return; }
  _jpGambar();
};
window.toggleJadwalMode = function () { JB_MODE = JB_MODE === "list" ? "builder" : "list"; _jpGambar(); if (JB_MODE !== "list") renderJadwalBuilder(); };
window.setJadwalView = function (m) { jpKe("v", m === "tabel" ? "kelas" : "hari"); };

// Formulir tambah / ubah — id kolom sama dengan yang dibaca simpanJadwalManual
window.openEditJadwal = function (row) {
  const o = (v, n, on) => `<option value="${_abE(v)}" ${on ? "selected" : ""}>${_abE(n)}</option>`, f = (id, n, isi) => `<div class="field"><label class="form-label" for="${id}">${t(n)}</label>${isi}</div>`, tipe = row?.tipe_minggu || "setiap_minggu", semua = (k, n) => [...new Set(JADWAL_CACHE.map((j) => j[k]?.[n]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id", { numeric: true })).map((x) => `<option value="${_abE(x)}">`).join("");
  openModal(`<h3>${t(row ? "jpUbah" : "jpTambah")}</h3><div class="jp-form">
    ${f("jf-hari", "jpFHari", `<select id="jf-hari" class="input">${HARI_URUT.map((h) => o(h, t("hari_" + h), (row?.hari || JPJ.hari) === h)).join("")}</select>`)}
    ${f("jf-mulai", "jpFMulai", jam24("jf-mulai", _jpJam(row?.jam_mulai) || "07:00"))}${f("jf-selesai", "jpFSelesai", jam24("jf-selesai", _jpJam(row?.jam_selesai) || "07:45"))}
    ${f("jf-mapel", "jpFMapel", `<input id="jf-mapel" class="input" list="jp-lm" placeholder="${t("jpFMapelPh")}" value="${_abE(row?.mapel?.nama_mapel)}"><datalist id="jp-lm">${semua("mapel", "nama_mapel")}</datalist>`)}${f("jf-kelas", "jpFKelas", `<input id="jf-kelas" class="input" list="jp-lk" placeholder="${t("jpFKelasPh")}" value="${_abE(row?.kelas?.nama_kelas)}"><datalist id="jp-lk">${semua("kelas", "nama_kelas")}</datalist>`)}
    ${f("jf-guru", "jpFGuru", `<select id="jf-guru" class="input"><option value="">-</option>${STATE.daftarGuru.map((g) => o(g.id, g.nama, row?.guru_id === g.id)).join("")}</select>`)}${f("jf-tipe-minggu", "jpFUlang", `<select id="jf-tipe-minggu" class="input">${o("setiap_minggu", t("jpFTiap"), tipe === "setiap_minggu")}${o("ganjil", t("jpFGanjil"), tipe === "ganjil")}${o("genap", t("jpFGenap"), tipe === "genap")}</select>`)}
    <fieldset class="field"><legend class="form-label">${t("jpFPekan")}</legend><div class="jp-pk">${[1, 2, 3, 4, 5].map((p) => `<label><input type="checkbox" class="jf-pekan-cb" value="${p}" ${(row?.pekan_bulan || []).includes(p) ? "checked" : ""}><span>${p}</span></label>`).join("")}</div><small>${t("jpFPekanKet")}</small></fieldset></div>
    <div class="jp-kaki">${row ? `<button type="button" class="btn btn-outline jp-bahaya" onclick="closeModal();hapusJadwal('${_abE(row.id)}')">${t("jpHapus")}</button>` : ""}<button type="button" class="btn btn-accent" onclick="simpanJadwalManual('${_abE(row?.id)}')">${t("jpFSimpan")}</button></div>`);
};

matchMedia("(max-width:860px)").addEventListener("change", () => { if (JADWAL_CACHE.length && qs("jp-daftar")) _jpGambar(); });
