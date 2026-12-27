// ============================================================
//  PANTAUAN UMK — apakah penghasilan guru Putra & SD (Paket A) sudah sesuai UMK HST. Khusus Admin utama.
//  Per orang per bulan = Insentif utama (bulan terbaru di semester) + Mengajar (rata-rata semester) + Tambahan (rata-rata)
//    + Honda (otomatis dari data Honda) + Tutor BOP (yang BENAR-BENAR diterima, diatur per orang per tahun).
//  Putra: insentif_musyrif, slip_gaji, kv insentif:tambahan:YYYY-MM, wali kelas bagi rapor. SD: kv pka:insentif:YYYY-MM.
//  Bulan yang honor mengajarnya masih kosong untuk semua orang dianggap belum diisi: tidak masuk rata-rata & grafik.
//  Setelan terenkripsi lewat /api/dinas, jenis "u": u:<tahun><id20> = { pantau, honda, lain, bop:{st,n,pot} }; tahun yang belum
//    diatur mengikuti tahun sebelumnya. u:umk<tahun> = { n, rata }. u:honda<tahun> = { id20: rupiah } (catatan Honda tahun itu).
//  HST tidak punya UMK sendiri → mengikuti UMP Kalsel (2027: Kepgub 100.3.3.1/0871/KUM/2026).
// ============================================================
Object.assign(I18N.id, {
  umMenu: "Pantauan UMK", umKet: "Penghasilan guru Putra dan SD dari PKBM Al-Umm dibanding UMK Hulu Sungai Tengah.", umAturUmk: "Atur UMK", umKhusus: "Pantauan UMK hanya bisa dibuka Admin utama", umMemuat: "Menghitung insentif…", umGagalMuat: "Data insentif gagal dimuat:", umCoba: "Coba lagi", umGuruGagal: "Data Guru belum bisa dibaca.",
  umKosong: "Belum ada insentif Putra atau SD yang tercatat.", umKosongKet: "Isi dulu insentif bulanan di menu Keuangan, lalu muat ulang halaman ini.", umPutra: "Putra", umSd: "SD", umDua: "Putra & SD", umJenjang: "Jenjang", umSemester: "Semester", umBanding: "Dibanding UMK", umTahunN: "Tahun {t}",
  umUtama: "Insentif utama", umAjar: "Mengajar", umTamb: "Tambahan", umHonda: "Honda", umBop: "Tutor BOP", umGaris: "UMK HST", umJt: "{n} jt", umRb: "{n} rb",
  umUmkTh: "UMK HST {t}", umPerBulan: "Per bulan, mengikuti UMP Kalsel", umSudah: "Sudah sesuai", umBelum: "Belum sesuai", umOrang: "{n} orang", umDari: "Dari {n} orang yang dipantau", umTotKurang: "Total kurang {n} per bulan", umRata: "Rata-rata diterima", umPersen: "{n}% dari UMK",
  umServer: "Honda dan Tutor BOP belum ikut dihitung.", umCekJudul: "{n} orang tercantum sebagai Tutor BOP", umCekKet: "di Draft RKAS {t}, tetapi belum diatur berapa yang benar-benar diterima. Nilainya belum dihitung.", umLihatNama: "Lihat nama",
  umTahunan: "Naik atau turun per tahun", umTahunanKet: "Rata-rata yang diterima per orang tiap bulan.", umSatuTahun: "Baru ada satu tahun. Tahun berikutnya muncul sendiri; rata-rata tahun lalu bisa diisi lewat Atur UMK.", umBulanan: "Per bulan {t}", umLengkap: "Data lengkap:", umSejak: "{r} sejak {b}", umBelumIsi: "{r} {b} belum dihitung karena honor mengajarnya belum diisi.", umBelumLengkap: "Belum ada bulan yang honor mengajarnya sudah diisi.", umNaik: "naik", umTurun: "turun", umNBulan: "{n} bulan", umIsian: "isian sendiri", umDiterima: "Diterima", umRataOrang: "Rata-rata diterima per orang", umSelisih: "Selisih",
  umDaftar: "Daftar guru", umDaftarKet: "Ketuk nama untuk rincian, grafik orangnya, dan pengaturan Honda atau Tutor BOP.", umCari: "Cari nama", umStatus: "Status", umSemuaSt: "Semua status", umStOk: "Sudah sesuai UMK", umStKr: "Belum sesuai UMK", umStCek: "Tutor BOP perlu dicek", umStLepas: "Tidak dipantau ({n})", umTakAda: "Tidak ada nama yang cocok. Ubah kata pencarian atau pilihan statusnya.", umOk: "Sesuai UMK",
  umCatatan: "UMK berlaku untuk pekerja penuh waktu. Guru yang hanya mengajar beberapa jam sepekan bisa dikeluarkan dari pantauan lewat rinciannya. HST tidak menetapkan UMK sendiri, jadi mengikuti UMP Kalimantan Selatan.", umSumber: "Sumber: ANTARA",
  umTerima1: "Diterima per bulan", umLebih: "Lebih dari UMK {t}", umKurang: "Kurang dari UMK {t}", umBulanBaru: "Bulan terbaru di semester ini", umRataSem: "Rata-rata satu semester", umSendiri: "Diisi sendiri", umOtoHonda: "Otomatis dari data Honda", umPerTahun: "Per tahun", umAtur: "Pengaturan tahun {t}", umIkut: "Masih mengikuti pengaturan tahun {t}.",
  umBop0: "Tidak dapat Tutor BOP", umBopPenuh: "Diterima penuh", umBopPotong: "Diterima sebagian (dipotong)", umBopTidak: "Hanya tercantum namanya, tidak menerima", umInsBop: "Insentif Tutor BOP", umTertulis: "Tertulis per bulan", umPotong: "Dipotong per bulan", umHondaBln: "Honda per bulan", umLain: "Tambahan tetap lain per bulan", umOtoN: "Otomatis {n}", umOtoTidak: "Otomatis: tidak dapat", umPantau: "Ikut dipantau (hilangkan centang bila hanya mengajar beberapa jam)",
  umHitNol: "Dihitung Rp 0 karena uangnya tidak diterima orang ini.", umHit: "Dihitung {n} per bulan.", umSimpan: "Simpan", umTutup: "Tutup", umBatal: "Batal", umIsiN: "Isi dulu nominal Tutor BOP per bulan", umIsiPot: "Potongan harus diisi dan tidak lebih dari nominalnya", umTersimpan: "Pengaturan disimpan", umUmkSimpan: "UMK disimpan", umGagalSimpan: "Gagal menyimpan:",
  umFormJudul: "UMK Hulu Sungai Tengah", umFormKet: "Diperbarui setiap Desember setelah Keputusan Gubernur keluar. Kolom rata-rata dipakai untuk grafik tahun yang insentifnya belum tercatat di aplikasi.", umTahun: "Tahun", umKolUmk: "UMK per bulan", umKolRata: "Rata-rata insentif", umOtoApp: "Otomatis dari aplikasi",
});
Object.assign(I18N.en, {
  umMenu: "Minimum Wage Monitor", umKet: "Putra and SD teachers' income from PKBM Al-Umm compared with the Hulu Sungai Tengah minimum wage.", umAturUmk: "Set minimum wage", umKhusus: "Only the main admin can open the Minimum Wage Monitor", umMemuat: "Calculating incentives…", umGagalMuat: "Could not load incentive data:", umCoba: "Try again", umGuruGagal: "Teacher data could not be read.",
  umKosong: "No Putra or SD incentives recorded yet.", umKosongKet: "Fill in the monthly incentives in the Finance menu first, then reload this page.", umPutra: "Putra", umSd: "SD", umDua: "Putra & SD", umJenjang: "Level", umSemester: "Semester", umBanding: "Compared with", umTahunN: "Year {t}",
  umUtama: "Main incentive", umAjar: "Teaching", umTamb: "Additional", umHonda: "Honda", umBop: "BOP tutor", umGaris: "HST minimum wage", umJt: "{n} m", umRb: "{n} k",
  umUmkTh: "HST minimum wage {t}", umPerBulan: "Per month, follows the South Kalimantan rate", umSudah: "Meets the wage", umBelum: "Below the wage", umOrang: "{n} people", umDari: "Of {n} people monitored", umTotKurang: "Total shortfall {n} per month", umRata: "Average received", umPersen: "{n}% of minimum wage",
  umServer: "Honda and BOP tutor pay are not included yet.", umCekJudul: "{n} people are listed as BOP tutors", umCekKet: "in the {t} draft budget, but the amount they actually receive is not set. It is not counted yet.", umLihatNama: "Show names",
  umTahunan: "Up or down by year", umTahunanKet: "Average received per person each month.", umSatuTahun: "Only one year so far. The next year appears by itself; last year's average can be entered in Set minimum wage.", umBulanan: "By month {t}", umLengkap: "Complete data:", umSejak: "{r} since {b}", umBelumIsi: "{r} {b} is not counted yet because its teaching pay has not been filled in.", umBelumLengkap: "No month has its teaching pay filled in yet.", umNaik: "up", umTurun: "down", umNBulan: "{n} months", umIsian: "entered manually", umDiterima: "Received", umRataOrang: "Average received per person", umSelisih: "Difference",
  umDaftar: "Teacher list", umDaftarKet: "Tap a name for details, a personal chart, and Honda or BOP tutor settings.", umCari: "Search name", umStatus: "Status", umSemuaSt: "All statuses", umStOk: "Meets minimum wage", umStKr: "Below minimum wage", umStCek: "BOP tutor needs checking", umStLepas: "Not monitored ({n})", umTakAda: "No matching names. Change the search or the status filter.", umOk: "Meets the wage",
  umCatatan: "The minimum wage applies to full-time workers. Teachers with only a few hours a week can be excluded in their details. HST does not set its own rate, so it follows the South Kalimantan provincial minimum wage.", umSumber: "Source: ANTARA",
  umTerima1: "Received per month", umLebih: "Above {t} minimum wage", umKurang: "Below {t} minimum wage", umBulanBaru: "Latest month this semester", umRataSem: "Semester average", umSendiri: "Entered manually", umOtoHonda: "Automatic from Honda data", umPerTahun: "By year", umAtur: "Settings for {t}", umIkut: "Still using the {t} settings.",
  umBop0: "No BOP tutor pay", umBopPenuh: "Received in full", umBopPotong: "Received in part (deducted)", umBopTidak: "Listed by name only, receives nothing", umInsBop: "BOP tutor incentive", umTertulis: "Recorded per month", umPotong: "Deducted per month", umHondaBln: "Honda per month", umLain: "Other fixed addition per month", umOtoN: "Automatic {n}", umOtoTidak: "Automatic: none", umPantau: "Include in monitoring (untick if teaching only a few hours)",
  umHitNol: "Counted as Rp 0 because this person does not receive the money.", umHit: "Counted as {n} per month.", umSimpan: "Save", umTutup: "Close", umBatal: "Cancel", umIsiN: "Enter the monthly BOP tutor amount first", umIsiPot: "Enter a deduction that is not more than the amount", umTersimpan: "Settings saved", umUmkSimpan: "Minimum wage saved", umGagalSimpan: "Could not save:",
  umFormJudul: "Hulu Sungai Tengah minimum wage", umFormKet: "Update every December after the Governor's decree. The average column is used in the chart for years not recorded in the app.", umTahun: "Year", umKolUmk: "Monthly wage", umKolRata: "Average incentive", umOtoApp: "Automatic from the app",
});
Object.assign(I18N.ar, {
  umMenu: "متابعة الحد الأدنى للأجور", umKet: "دخل معلمي البنين والابتدائية من الأمّ مقارنةً بالحد الأدنى للأجور في هولو سونغاي تنغاه.", umAturUmk: "ضبط الحد الأدنى", umKhusus: "هذه الصفحة للمدير الرئيسي فقط", umMemuat: "جارٍ حساب المكافآت…", umGagalMuat: "تعذّر تحميل بيانات المكافآت:", umCoba: "أعد المحاولة", umGuruGagal: "تعذّرت قراءة بيانات المعلمين.",
  umKosong: "لا توجد مكافآت مسجلة للبنين أو الابتدائية.", umKosongKet: "أدخل المكافآت الشهرية من قائمة المالية أولًا ثم أعد تحميل الصفحة.", umPutra: "البنين", umSd: "الابتدائية", umDua: "البنين والابتدائية", umJenjang: "المرحلة", umSemester: "الفصل الدراسي", umBanding: "مقارنةً بحد", umTahunN: "سنة {t}",
  umUtama: "المكافأة الأساسية", umAjar: "التدريس", umTamb: "إضافية", umHonda: "هوندا", umBop: "معلم BOP", umGaris: "الحد الأدنى للأجور", umJt: "{n} مليون", umRb: "{n} ألف",
  umUmkTh: "الحد الأدنى للأجور {t}", umPerBulan: "شهريًا، وفق حد كاليمنتان الجنوبية", umSudah: "بلغ الحد", umBelum: "دون الحد", umOrang: "{n} شخصًا", umDari: "من {n} شخصًا تحت المتابعة", umTotKurang: "مجموع النقص {n} شهريًا", umRata: "متوسط المستلَم", umPersen: "{n}% من الحد الأدنى",
  umServer: "لم تُحسب هوندا ومكافأة معلم BOP بعد.", umCekJudul: "{n} أشخاص مسجلون معلمين في BOP", umCekKet: "في مسودة ميزانية {t}، ولم يُحدَّد المبلغ المستلَم فعلًا، فلم يُحسب بعد.", umLihatNama: "عرض الأسماء",
  umTahunan: "الارتفاع والانخفاض سنويًا", umTahunanKet: "متوسط ما يستلمه الشخص كل شهر.", umSatuTahun: "لا توجد إلا سنة واحدة. تظهر السنة التالية تلقائيًا، ويمكن إدخال متوسط السنة الماضية من ضبط الحد الأدنى.", umBulanan: "شهريًا {t}", umLengkap: "البيانات المكتملة:", umSejak: "{r} منذ {b}", umBelumIsi: "لم يُحسب {r} لشهر {b} لأن مكافأة التدريس لم تُدخل بعد.", umBelumLengkap: "لم تُدخل مكافأة التدريس لأي شهر بعد.", umNaik: "ارتفاع", umTurun: "انخفاض", umNBulan: "{n} أشهر", umIsian: "إدخال يدوي", umDiterima: "المستلَم", umRataOrang: "متوسط المستلَم للشخص", umSelisih: "الفرق",
  umDaftar: "قائمة المعلمين", umDaftarKet: "اضغط على الاسم لعرض التفاصيل والرسم البياني وإعدادات هوندا أو معلم BOP.", umCari: "ابحث عن اسم", umStatus: "الحالة", umSemuaSt: "كل الحالات", umStOk: "بلغ الحد الأدنى", umStKr: "دون الحد الأدنى", umStCek: "معلم BOP يحتاج مراجعة", umStLepas: "خارج المتابعة ({n})", umTakAda: "لا يوجد اسم مطابق. غيّر البحث أو الحالة.", umOk: "بلغ الحد",
  umCatatan: "الحد الأدنى للأجور خاص بالعاملين بدوام كامل. يمكن استثناء من يدرّس ساعات قليلة من صفحة تفاصيله. لا تحدد هولو سونغاي تنغاه حدًا خاصًا بها فتتبع حد كاليمنتان الجنوبية.", umSumber: "المصدر: ANTARA",
  umTerima1: "المستلَم شهريًا", umLebih: "أعلى من حد {t}", umKurang: "أقل من حد {t}", umBulanBaru: "آخر شهر في هذا الفصل", umRataSem: "متوسط الفصل", umSendiri: "إدخال يدوي", umOtoHonda: "تلقائي من بيانات هوندا", umPerTahun: "سنويًا", umAtur: "إعدادات سنة {t}", umIkut: "ما زالت تتبع إعدادات سنة {t}.",
  umBop0: "لا يستلم مكافأة BOP", umBopPenuh: "يستلمها كاملة", umBopPotong: "يستلم جزءًا منها (مع خصم)", umBopTidak: "اسمه مسجل فقط ولا يستلم", umInsBop: "مكافأة معلم BOP", umTertulis: "المسجل شهريًا", umPotong: "الخصم شهريًا", umHondaBln: "هوندا شهريًا", umLain: "إضافة ثابتة أخرى شهريًا", umOtoN: "تلقائي {n}", umOtoTidak: "تلقائي: لا يستلم", umPantau: "ضمن المتابعة (أزل العلامة لمن يدرّس ساعات قليلة)",
  umHitNol: "يُحسب Rp 0 لأن هذا الشخص لا يستلم المال.", umHit: "يُحسب {n} شهريًا.", umSimpan: "حفظ", umTutup: "إغلاق", umBatal: "إلغاء", umIsiN: "أدخل مبلغ معلم BOP الشهري أولًا", umIsiPot: "أدخل خصمًا لا يزيد على المبلغ", umTersimpan: "تم حفظ الإعدادات", umUmkSimpan: "تم حفظ الحد الأدنى", umGagalSimpan: "تعذّر الحفظ:",
  umFormJudul: "الحد الأدنى للأجور في هولو سونغاي تنغاه", umFormKet: "يُحدَّث كل ديسمبر بعد صدور قرار المحافظ. يُستخدم عمود المتوسط في رسم السنوات غير المسجلة في التطبيق.", umTahun: "السنة", umKolUmk: "الحد الشهري", umKolRata: "متوسط المكافأة", umOtoApp: "تلقائي من التطبيق",
});
const _umT = (k, isi) => t(k).replace(/\{(\w)\}/g, (_, h) => (isi || {})[h] ?? "");
const _umBln = (ym, gaya) => new Date(+ym.slice(0, 4), +ym.slice(5) - 1, 1).toLocaleDateString({ en: "en-GB", ar: "ar" }[STATE.lang] || "id-ID", { month: gaya || "long" });
const UM = { ruang: "", st: "", cari: "", sem: "", banding: "", d: null };
const UM_UMK = { 2024: 3282812, 2025: 3496194, 2026: 3725000, 2027: 4055221 };
const UM_SUMBER = "https://www.antaranews.com/berita/5923199/daftar-umk-kalimantan-selatan-2027-ini-rincian-tiap-daerah";
const UM_BAG = [["utama", "umUtama"], ["ajar", "umAjar"], ["tamb", "umTamb"], ["honda", "umHonda"], ["bop", "umBop"]]; // warnanya kelas um-w-<kunci> di dinas.css
const UM_BOP = [["", "umBop0"], ["penuh", "umBopPenuh"], ["potong", "umBopPotong"], ["tidak", "umBopTidak"]];
const UM_RUANG = { Pa: "umPutra", A: "umSd" };
const _umId = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);
const _umYm = (t, b) => `${t}-${String(b).padStart(2, "0")}`;
const _umSem = (ym) => `${ym.slice(0, 4)}-${+ym.slice(5) > 6 ? 2 : 1}`;
const _umNmSem = (s) => { const b = s.endsWith("2") ? ["07", "12"] : ["01", "06"]; return `${_umBln(s.slice(0, 4) + "-" + b[0])}–${_umBln(s.slice(0, 4) + "-" + b[1])} ${s.slice(0, 4)}`; };
const _umAngka = (n) => n.toLocaleString(STATE.lang === "en" ? "en-GB" : "id-ID", { maximumFractionDigits: 2 });
const _umJt = (n) => (Math.abs(n) >= 1e6 ? _umT("umJt", { n: _umAngka(n / 1e6) }) : _umT("umRb", { n: _umAngka(Math.round(n / 1000)) }));
const _umSelisih = (n) => "\u2066" + (n >= 0 ? "+ " : "− ") + _dnRp(Math.abs(n)) + "\u2069"; // dikunci kiri-ke-kanan supaya tandanya tidak pindah di tampilan Arab
const _umJml = (o) => UM_BAG.reduce((a, [k]) => a + (o[k] || 0), 0);
const _umU = (k) => (DN_ISI.honda || {})["u:" + k];

// ── Muat ──
async function _umBaris(tabel, kolom, saring) {
  const out = [];
  for (let i = 0; ; i += 1000) { const r = await saring(supaSemua.from(tabel).select(kolom)).order("id").range(i, i + 999); if (r.error) throw r.error; out.push(...(r.data || [])); if ((r.data || []).length < 1000) return out; }
}
async function _umMuat() {
  const kv = (f) => f(supaSemua.from("kuliah_pengaturan").select("ruang_id,kunci,nilai")).then((r) => { if (r.error) throw r.error; return r.data || []; });
  const [, , mus, slip, K, kal, kls, wali] = await Promise.all([
    _dnMuatServer(true), _hdMuatGuru(),
    _umBaris("insentif_musyrif", "id,guru_id,bulan,tahun,jumlah,musyrif_penugasan!inner(aktif)", (q) => q.eq("ruang_id", "Pa").eq("musyrif_penugasan.aktif", true).gt("jumlah", 0)),
    _umBaris("slip_gaji", "id,guru_id,bulan,tahun,total,tunjangan_wali_kelas", (q) => q.eq("ruang_id", "Pa").gt("total", 0)),
    kv((q) => q.or("and(ruang_id.eq.Pa,kunci.like.insentif:tambahan:%),and(ruang_id.eq.Pa,kunci.eq.insentif:wali-rapor),and(ruang_id.eq.A,kunci.like.pka:insentif:%),and(ruang_id.eq.A,kunci.eq.pka:aturan),and(ruang_id.in.(A,Pa),kunci.like.bosp:rkas:%)")),
    _umBaris("kaldik_item", "id,judul,tanggal_mulai,tanggal_selesai", (q) => q.eq("ruang_id", "Pa").ilike("judul", "%rap%")).catch(() => []),
    _umBaris("kelas", "id,wali_kelas_id", (q) => q.eq("ruang_id", "Pa")).catch(() => []),
    supaSemua.from("guru").select("id,wali_kelas_id").not("wali_kelas_id", "is", null).then((r) => r.data || []),
  ]);
  if (!HD.guru) throw new Error(t("umGuruGagal") + " " + (HD.galatGuru || ""));
  const guru = Object.fromEntries(HD.guru.map((g) => [_umId(g.id), g])), orang = {}, data = { Pa: {}, A: {} };
  const catat = (ruang, ym, id, nama, bag, n) => {
    if (!n) return;
    if (!orang[id]) orang[id] = { id, nama: (guru[id] && guru[id].nama) || nama || "Tanpa nama", ruang: new Set(), aktif: !guru[id] || guru[id].status_aktif };
    orang[id].ruang.add(ruang);
    const o = ((data[ruang][ym] = data[ruang][ym] || {})[id] = data[ruang][ym][id] || {}); o[bag] = (o[bag] || 0) + n;
  };
  mus.forEach((r) => catat("Pa", _umYm(r.tahun, r.bulan), _umId(r.guru_id), "", "utama", Number(r.jumlah)));
  slip.forEach((r) => catat("Pa", _umYm(r.tahun, r.bulan), _umId(r.guru_id), "", "ajar", Number(r.total)));
  K.filter((k) => k.kunci.startsWith("insentif:tambahan:")).forEach((k) => (Array.isArray(k.nilai) ? k.nilai : []).forEach((x) => catat("Pa", k.kunci.slice(-7), _umId(x.guru_id), "", "tamb", Number(x.jumlah) || 0)));
  // wali kelas bagi rapor: aturan yang sama dengan _insentifWaliRapor (kesimpulan.js)
  const wr = { aktif: true, jumlah: 200000, ...((K.find((k) => k.kunci === "insentif:wali-rapor") || {}).nilai || {}) }, idKls = new Set(kls.map((x) => x.id));
  if (wr.aktif && +wr.jumlah > 0) Object.keys(data.Pa).forEach((ym) => {
    if (!kal.some((k) => /rapor|raport|rapot/i.test(k.judul || "") && String(k.tanggal_mulai).slice(0, 7) <= ym && String(k.tanggal_selesai || k.tanggal_mulai).slice(0, 7) >= ym)) return;
    const w = new Set(kls.map((x) => x.wali_kelas_id).filter(Boolean)); wali.forEach((g) => { const x = kls.find((a) => a.id === g.wali_kelas_id); if (idKls.has(g.wali_kelas_id) && !x.wali_kelas_id) w.add(g.id); });
    const sudah = new Set(slip.filter((r) => _umYm(r.tahun, r.bulan) === ym && Number(r.tunjangan_wali_kelas) > 0).map((r) => r.guru_id));
    w.forEach((id) => { const g = guru[_umId(id)]; if (g && g.status_aktif && !sudah.has(id)) catat("Pa", ym, _umId(id), "", "tamb", +wr.jumlah); });
  });
  // SD: pegawai yang belum ditautkan ke akun guru dicocokkan lewat nama
  const at = (K.find((k) => k.kunci === "pka:aturan") || {}).nilai || {}, sk = { ...PKA_ATURAN_BAWAAN.sanksi, ...(at.sanksi || {}) };
  const cariGuru = (nama) => { const m = _hdNmG(nama), g = m && _hdGuruAktif().filter((x) => _hdNmG(x.nama) === m); return g && g.length === 1 ? _umId(g[0].id) : ""; };
  K.filter((k) => k.kunci.startsWith("pka:insentif:")).forEach((k) => Object.entries(k.nilai || {}).forEach(([pid, r]) => {
    if (!r || r.aktif === false) return;
    const id = r.guru_id && guru[_umId(r.guru_id)] ? _umId(r.guru_id) : cariGuru(r.nama) || _umId(pid), ym = k.kunci.slice(-7), n = (f) => Number(r[f]) || 0;
    catat("A", ym, id, r.nama, "utama", n("pokok") + n("kinerja") + n("tunjJab") + n("transport") + n("bersih") + n("ekskul"));
    catat("A", ym, id, r.nama, "ajar", n("jam") * n("tarifJam") + n("jamAgama") * n("tarifAgama") + n("jamGanti") * n("tarifGanti"));
    catat("A", ym, id, r.nama, "tamb", n("lain") - n("sTanpa") * sk.tanpa - n("sPribadi") * sk.pribadi - n("sSakit") * sk.sakit);
  }));
  // bulan berjalan baru dihitung mulai tanggal 25; bulan yang akan datang tidak dihitung
  const kini = new Date(), batas = _umYm(kini.getFullYear(), kini.getMonth() + 1), sahKini = kini.getDate() >= 25, isi = {}, lengkap = {};
  for (const r of ["Pa", "A"]) {
    isi[r] = Object.keys(data[r]).filter((m) => m < batas || (m === batas && sahKini)).sort();
    lengkap[r] = isi[r].filter((m) => Object.values(data[r][m]).some((o) => o.ajar));
  }
  // nama tutor di Draft RKAS → penanda "perlu dicek", tidak pernah dihitung sebelum diatur admin
  const rkas = {};
  K.filter((k) => k.kunci.startsWith("bosp:rkas:")).forEach((k) => {
    const v = k.nilai || {}, th = k.kunci.slice(-4), kel = v.kel || {};
    Object.values(v.item || {}).forEach((i) => {
      if (!i || i.coret || i.dihapus || !/honor|insentif|upah/i.test((i.uraian || "") + ((kel[i.kel] || {}).nama || ""))) return;
      const m = String(i.uraian || "").match(/tutor\s+(.{4,})$/i), id = m && cariGuru(m[1]); if (id) (rkas[th] = rkas[th] || {})[id] = Number(i.harga) || 0;
    });
  });
  const honda = {}; if (DN_ISI.honda) _hdAktif().forEach((x) => _hdGuruDari(x).forEach((g) => { honda[_umId(g.id)] = Number(x.besaran) || 0; }));
  UM.d = { orang, data, isi, lengkap, rkas, honda, guru };
  const th = String(kini.getFullYear());
  if (Object.keys(honda).length && JSON.stringify(_umU("honda" + th) || {}) !== JSON.stringify(honda)) _hdSimpan({ ["u:honda" + th]: honda }).catch((e) => console.warn("Catatan Honda tahunan:", e));
}

// ── Hitung ──
const _umUmk = (th) => Number((_umU("umk" + th) || {}).n) || UM_UMK[th] || 0;
function _umAtur(id, th) { for (let t = +th; t >= 2024; t--) { const a = _umU(t + id); if (a) return { ...a, dari: t }; } return {}; }
function _umTetap(id, th) { // Honda, BOP, dan tambahan tetap tahun itu
  const a = _umAtur(id, th), kini = String(new Date().getFullYear()), h = th === kini ? UM.d.honda : _umU("honda" + th) || {}, b = a.bop || {};
  return { a, honda: a.honda != null ? a.honda : h[id] || 0, lain: a.lain || 0, bop: b.st === "penuh" ? b.n || 0 : b.st === "potong" ? Math.max(0, (b.n || 0) - (b.pot || 0)) : 0 };
}
const _umRuangPakai = () => (UM.ruang ? [UM.ruang] : ["Pa", "A"]);
function _umDaftar(sem) {
  const D = UM.d, th = sem.slice(0, 4), out = [];
  const blok = (a) => Object.fromEntries(["Pa", "A"].map((r) => [r, a[r].filter((m) => _umSem(m) === sem)])), isi = blok(D.isi), lkp = blok(D.lengkap);
  const calon = new Set(Object.keys(D.orang)); Object.keys(D.honda).forEach((id) => { if ([].concat((D.guru[id] || {}).ruang || []).some((r) => UM_RUANG[r])) calon.add(id); });
  calon.forEach((id) => {
    const g = D.guru[id], p = D.orang[id] || { id, nama: g.nama, ruang: new Set(), aktif: true }, x = { id, nama: p.nama, ruang: new Set(), utama: 0, ajar: 0, tamb: 0 };
    for (const r of ["Pa", "A"]) {
      const akhir = isi[r][isi[r].length - 1]; if (akhir) x.utama += (D.data[r][akhir][id] || {}).utama || 0;
      const rata = lkp[r].length ? lkp[r] : isi[r], mulai = rata.findIndex((m) => D.data[r][m][id]);
      if (mulai >= 0) { const B = rata.slice(mulai); B.forEach((m) => { const o = D.data[r][m][id] || {}; x.ajar += (o.ajar || 0) / B.length; x.tamb += (o.tamb || 0) / B.length; }); }
      if (isi[r].some((m) => D.data[r][m][id])) x.ruang.add(r);
    }
    if (g) [].concat(g.ruang || []).forEach((r) => { if (UM_RUANG[r]) x.ruang.add(r); });
    if (!x.ruang.size || (!p.aktif && !x.utama)) return;
    const t = _umTetap(id, th); x.honda = t.honda; x.bop = t.bop; x.tamb += t.lain; x.a = t.a; x.total = Math.round(_umJml(x)); x.cek = !(t.a.bop) && (D.rkas[th] || {})[id];
    if (x.total > 0) out.push(x);
  });
  return out;
}
// rata-rata per orang untuk sekumpulan bulan (atau satu orang bila id diisi)
function _umRata(bulan, id) {
  const D = UM.d; let n = 0, tot = 0;
  bulan.forEach((ym) => {
    const per = {}; (id ? ["Pa", "A"] : _umRuangPakai()).forEach((r) => { if (D.lengkap[r].includes(ym)) Object.entries(D.data[r][ym]).forEach(([k, o]) => { if (!id || k === id) per[k] = (per[k] || 0) + _umJml(o); }); });
    Object.entries(per).forEach(([k, v]) => { const t = _umTetap(k, ym.slice(0, 4)); if (!id && t.a.pantau === false) return; n++; tot += v + t.honda + t.bop + t.lain; });
  });
  return n ? tot / n : 0;
}
const _umBulanAda = (id) => [...new Set((id ? ["Pa", "A"] : _umRuangPakai()).flatMap((r) => UM.d.lengkap[r]))].sort();
function _umTahunan(id) {
  const B = _umBulanAda(id), th = new Set(B.map((m) => m.slice(0, 4)));
  if (!id) Object.keys(DN_ISI.honda || {}).forEach((k) => { const m = k.match(/^u:umk(\d{4})$/); if (m && Number(DN_ISI.honda[k].rata)) th.add(m[1]); });
  return [...th].sort().map((y) => { const m = B.filter((x) => x.startsWith(y)); return { l: y, n: m.length ? _umRata(m, id) : Number(_umU("umk" + y).rata) || 0, umk: _umUmk(y), ket: m.length ? _umT("umNBulan", { n: m.length }) : t("umIsian") }; }).filter((x) => x.n);
}

// ── Tampilan ──
function umGrafik(L, naik) {
  if (!L.length) return `<div class="dn-kosong">${t("umBelumLengkap")}</div>`;
  const mx = Math.max(...L.map((x) => Math.max(x.n, x.umk))) * 1.12;
  return `<div class="um-graf" style="--k:${L.length}">${L.map((x, i) => {
    const s = naik && i ? x.n - L[i - 1].n : null, d = x.n - x.umk;
    return `<div class="um-kol" tabindex="0" role="img" aria-label="${x.l}: ${t("umDiterima")} ${_dnRp(x.n)}, ${t("umGaris")} ${_dnRp(x.umk)}, ${t("umSelisih")} ${_umSelisih(d)}"><div class="um-tiang"><i class="um-garis" style="bottom:${(x.umk / mx) * 100}%"></i><i class="um-btg" style="height:${(x.n / mx) * 100}%;--i:${i}"><em>${_umJt(x.n)}</em></i></div><b>${x.l}</b><small>${s == null ? x.ket || "" : `<span class="${s >= 0 ? "um-naik" : "um-turun"}">${s >= 0 ? "▲ " + t("umNaik") : "▼ " + t("umTurun")} ${_umJt(Math.abs(s))}</span>`}</small>
      <div class="um-tip" aria-hidden="true"><b>${x.l}</b>${t("umDiterima")} ${_dnRp(x.n)}<br>${t("umGaris")} ${_dnRp(x.umk)}<br>${_umSelisih(d)}</div></div>`; }).join("")}</div>
    <div class="um-ket"><span><i class="um-w-utama"></i>${t(naik === "satu" ? "umDiterima" : "umRataOrang")}</span><span><i class="grs"></i>${t("umGaris")}</span></div>`;
}
const _umBatang = (x, umk) => { const mx = Math.max(umk, x.total) * 1.02 || 1; return `<span class="um-bar" role="img" aria-label="${_umT("umPersen", { n: Math.round((x.total / (umk || 1)) * 100) })}"><span class="um-isi">${UM_BAG.map(([k, n]) => (x[k] > 0 ? `<i class="um-w-${k}" style="width:${(x[k] / mx) * 100}%" title="${t(n)}: ${_dnRp(x[k])}"></i>` : "")).join("")}</span><u style="inset-inline-start:${(umk / mx) * 100}%"></u></span>`; };
const _umChip = (d) => `<span class="um-chip ${d >= 0 ? "ok" : "kr"}">${d >= 0 ? "✓ " + t("umOk") : t("umBelum")}</span>`;

async function umBuka() {
  if (!isAdmin()) { toast(t("umKhusus"), "warn"); return; }
  const sec = _rgBukaHal("umk", t("umMenu"), `<div class="card">${loadingHTML(t("umMemuat"))}</div>`);
  try { await _umMuat(); } catch (e) { if (STATE.currentPage === "umk") sec.innerHTML = `<div class="card empty-state">${t("umGagalMuat")} ${_dnE(e.message || e)}<br><button class="btn btn-accent" onclick="umBuka()">${t("umCoba")}</button></div>`; return; }
  umUlang();
}
function _umTampil() {
  const th = UM.banding || UM.sem.slice(0, 4), umk = _umUmk(th);
  const semua = _umDaftar(UM.sem).filter((x) => !UM.ruang || x.ruang.has(UM.ruang)).map((x) => ({ ...x, d: x.total - umk })), pantau = semua.filter((x) => x.a.pantau !== false);
  const q = UM.cari.trim().toLowerCase();
  const L = (UM.st === "lepas" ? semua.filter((x) => x.a.pantau === false) : pantau.filter((x) => !UM.st || (UM.st === "ok" ? x.d >= 0 : UM.st === "kr" ? x.d < 0 : x.cek))).filter((x) => !q || x.nama.toLowerCase().includes(q)).sort((a, b) => b.total - a.total || a.nama.localeCompare(b.nama, "id"));
  return { th, umk, semua, pantau, L };
}
function umGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "umk" || !UM.d) return;
  UM.bhs = STATE.lang; qs("topbar-title").textContent = t("umMenu");
  const S = [...new Set(["Pa", "A"].flatMap((r) => UM.d.isi[r].map(_umSem)))].sort().reverse(); if (!S.includes(UM.sem)) UM.sem = S[0] || "";
  if (!UM.sem) { sec.innerHTML = `<div class="card empty-state"><b>${t("umKosong")}</b><p>${t("umKosongKet")}</p><button class="btn btn-accent" onclick="umBuka()">${t("umCoba")}</button></div>`; return; }
  const { th, umk, pantau, semua } = _umTampil(), ok = pantau.filter((x) => x.d >= 0).length, rata = pantau.length ? pantau.reduce((a, x) => a + x.total, 0) / pantau.length : 0, kurang = pantau.reduce((a, x) => a + Math.max(0, -x.d), 0), cek = pantau.filter((x) => x.cek).length;
  const T = _umTahunan(), thG = UM.sem.slice(0, 4), B = _umBulanAda().filter((m) => m.startsWith(thG)), mulai = ["Pa", "A"].filter((r) => UM.d.lengkap[r].length && (!UM.ruang || UM.ruang === r)).map((r) => _umT("umSejak", { r: t(UM_RUANG[r]), b: `${_umBln(UM.d.lengkap[r][0])} ${UM.d.lengkap[r][0].slice(0, 4)}` })).join(", "), kosong = ["Pa", "A"].filter((r) => !UM.ruang || UM.ruang === r).flatMap((r) => UM.d.isi[r].filter((m) => m.startsWith(thG) && !UM.d.lengkap[r].includes(m)).map((m) => _umT("umBelumIsi", { r: t(UM_RUANG[r]), b: _umBln(m) }))).join(" ");
  sec.innerHTML = `<div class="dn">
    <header class="dn-hero">${_dnSvg(UM_IKON)}<div><h2>${t("umMenu")}</h2><p>${t("umKet")}</p></div>
      <div class="dn-aksi"><button class="dn-b emas" onclick="umFormUmk()">${t("umAturUmk")}</button></div></header>
    ${DN_ISI.honda ? "" : `<div class="dn-pesan bahaya"><b>${t("umServer")}</b> ${_dnE(DN_ISI.galat)} <button class="dn-b kecil" onclick="umBuka()">${t("umCoba")}</button></div>`}
    <div class="dn-kepala"><div class="dn-pilih" role="group" aria-label="${t("umJenjang")}">${[["", "umDua"], ["Pa", "umPutra"], ["A", "umSd"]].map(([k, n]) => `<button aria-pressed="${k === UM.ruang}" onclick="umRuang('${k}')">${t(n)}</button>`).join("")}</div>
      <div class="um-sel"><label>${t("umSemester")}<select onchange="UM.sem=this.value;UM.banding='';umUlang()">${_hdOpsi(S.map((s) => [s, _umNmSem(s)]), UM.sem)}</select></label><label>${t("umBanding")}<select onchange="UM.banding=this.value;umUlang()">${_hdOpsi([...new Set([...Object.keys(UM_UMK), thG])].sort().filter((y) => y >= thG).map((y) => [y, _umT("umTahunN", { t: y })]), th)}</select></label></div></div>
    <div class="dn-angka">
      <div class="inti"><span>${_umT("umUmkTh", { t: th })}</span><b>${_dnRp(umk)}</b><small>${t("umPerBulan")}</small></div>
      <div><span>${t("umSudah")}</span><b class="um-ok">${_umT("umOrang", { n: ok })}</b><small>${_umT("umDari", { n: pantau.length })}</small></div>
      <div><span>${t("umBelum")}</span><b class="um-kr">${_umT("umOrang", { n: pantau.length - ok })}</b><small>${_umT("umTotKurang", { n: _dnRp(kurang) })}</small></div>
      <div><span>${t("umRata")}</span><b>${_dnRp(rata)}</b><small>${_umT("umPersen", { n: umk ? Math.round((rata / umk) * 100) : 0 })}</small></div></div>
    ${cek ? `<div class="dn-pesan"><b>${_umT("umCekJudul", { n: cek })}</b> ${_umT("umCekKet", { t: thG })} <button class="dn-b kecil" onclick="umStatus('cek')">${t("umLihatNama")}</button></div>` : ""}
    <div class="um-dua"><section class="dn-kartu"><h3>${t("umTahunan")}</h3><p class="dn-ket">${t(T.length > 1 ? "umTahunanKet" : "umSatuTahun")}</p>${umGrafik(T, true)}</section>
      <section class="dn-kartu"><h3>${_umT("umBulanan", { t: thG })}</h3><p class="dn-ket">${mulai ? `${t("umLengkap")} ${mulai}.` : ""} ${kosong}</p>${umGrafik(B.map((m) => ({ l: _umBln(m, "short"), n: _umRata([m]), umk: _umUmk(thG) })))}</section></div>
    <section class="dn-kartu"><h3>${t("umDaftar")}</h3><p class="dn-ket">${t("umDaftarKet")}</p>
      <div class="dn-saring"><input placeholder="${t("umCari")}" aria-label="${t("umCari")}" value="${_dnE(UM.cari)}" oninput="UM.cari=this.value;umDaftar()"><select id="um-saring" aria-label="${t("umStatus")}" onchange="umStatus(this.value)">${_hdOpsi([["", t("umSemuaSt")], ["ok", t("umStOk")], ["kr", t("umStKr")], ["cek", t("umStCek")], ["lepas", _umT("umStLepas", { n: semua.length - pantau.length })]], UM.st)}</select></div>
      <div class="um-ket">${UM_BAG.map(([k, n]) => `<span><i class="um-w-${k}"></i>${t(n)}</span>`).join("")}<span><i class="grs"></i>${t("umGaris")}</span></div>
      <div id="um-daftar"></div></section>
    <div class="dn-pesan ok">${t("umCatatan")} <a href="${UM_SUMBER}" target="_blank" rel="noopener">${t("umSumber")}</a></div></div>`;
  umDaftar(true);
}
function umDaftar(gerak) {
  const el = qs("um-daftar"); if (!el) return;
  const { umk, L } = _umTampil();
  el.innerHTML = L.length ? L.map((x, i) => `<button class="um-org${gerak ? " masuk" : ""}" style="--i:${Math.min(i, 12)}" onclick="umRinci('${x.id}')"><span class="um-nm"><b>${_dnE(x.nama)}</b><small>${["Pa", "A"].filter((r) => x.ruang.has(r)).map((r) => t(UM_RUANG[r])).join(" & ")}${x.cek ? ` · <em>${t("umStCek")}</em>` : ""}</small></span>${_umBatang(x, umk)}<span class="um-tot"><b>${_dnRp(x.total)}</b><small class="${x.d >= 0 ? "um-naik" : "um-turun"}">${_umSelisih(x.d)}</small></span>${_umChip(x.d)}</button>`).join("") : `<div class="dn-kosong">${t("umTakAda")}</div>`;
}
function umUlang() { umGambar(); dnHidup(qs("page-rg")); }
function umRuang(r) { UM.ruang = r; umUlang(); }
function umStatus(s) { UM.st = s; const p = qs("um-saring"); if (p) p.value = s; umDaftar(true); if (s === "cek") qs("um-daftar").scrollIntoView({ behavior: gkKurangi() ? "auto" : "smooth", block: "center" }); }

// ── Rincian & setelan satu orang ──
function umRinci(id) {
  const { umk, th, semua } = _umTampil(), x = semua.find((a) => a.id === id); if (!x) return;
  const y = UM.sem.slice(0, 4), a = x.a, b = a.bop || {}, usul = (UM.d.rkas[y] || {})[id] || 0, B = _umBulanAda(id).filter((m) => m.startsWith(y) && _umRata([m], id)), T = _umTahunan(id), auto = (y === String(new Date().getFullYear()) ? UM.d.honda : _umU("honda" + y) || {})[id] || 0;
  const rp = (i, l, v, ket) => `<label>${l}<input id="${i}" inputmode="numeric" value="${v ? formatRibuan(String(v)) : v === 0 ? "0" : ""}" placeholder="${ket || "0"}" oninput="this.value=formatRibuan(this.value)"></label>`;
  const ket = { utama: "umBulanBaru", ajar: "umRataSem", tamb: "umRataSem", honda: a.honda != null ? "umSendiri" : "umOtoHonda", bop: (UM_BOP.find((z) => z[0] === (b.st || "")) || UM_BOP[0])[1] };
  openModal(`<div class="dn um-jendela"><h3>${_dnE(x.nama)}</h3><div class="um-hasil ${x.d >= 0 ? "ok" : "kr"}"><div><small>${t("umTerima1")}</small><b>${_dnRp(x.total)}</b></div><div><small>${_umT(x.d >= 0 ? "umLebih" : "umKurang", { t: th })}</small><b>${_umSelisih(x.d)}</b></div></div>
    ${_umBatang(x, umk)}<table><tbody>${UM_BAG.map(([k, n]) => `<tr><td><i class="um-ttk um-w-${k}"></i><b>${t(n)}</b><small>${t(ket[k])}</small></td><td class="r">${x[k] < 0 ? _umSelisih(x[k]) : _dnRp(x[k])}</td></tr>`).join("")}</tbody></table>
    ${B.length ? `<h4>${_umT("umBulanan", { t: y })}</h4>${umGrafik(B.map((m) => ({ l: _umBln(m, "short"), n: _umRata([m], id), umk: _umUmk(y) })), "satu")}` : ""}${T.length > 1 ? `<h4>${t("umPerTahun")}</h4>${umGrafik(T, true)}` : ""}
    <h4>${_umT("umAtur", { t: y })}</h4>${a.dari && String(a.dari) !== y ? `<p class="dn-ket">${_umT("umIkut", { t: a.dari })}</p>` : ""}
    <div class="dn-f"><label class="penuh">${t("umInsBop")}<select id="um-st" onchange="umBopUbah()">${_hdOpsi(UM_BOP.map(([k, n]) => [k, t(n)]), b.st || "")}</select></label>
      ${rp("um-n", t("umTertulis"), b.n || usul || null)}${rp("um-pot", t("umPotong"), b.pot || null)}
      ${rp("um-honda", t("umHondaBln"), a.honda != null ? a.honda : null, auto ? _umT("umOtoN", { n: formatRibuan(String(auto)) }) : t("umOtoTidak"))}${rp("um-lain", t("umLain"), a.lain || null)}
      <label class="cek penuh"><input type="checkbox" id="um-pantau" ${a.pantau === false ? "" : "checked"}> ${t("umPantau")}</label></div>
    <p class="dn-ket" id="um-hit" aria-live="polite"></p><div class="dn-aksi"><button class="btn btn-accent" onclick="umSimpan('${id}',this)">${t("umSimpan")}</button><button class="btn btn-outline" onclick="closeModal()">${t("umTutup")}</button></div></div>`);
  umBopUbah(); ["um-n", "um-pot"].forEach((k) => qs(k).addEventListener("input", umBopUbah));
}
function umBopUbah() {
  const st = qs("um-st").value, n = angkaRibuan(qs("um-n").value), p = angkaRibuan(qs("um-pot").value);
  qs("um-n").parentElement.hidden = !st || st === "tidak"; qs("um-pot").parentElement.hidden = st !== "potong";
  qs("um-hit").textContent = !st ? "" : st === "tidak" ? t("umHitNol") : _umT("umHit", { n: _dnRp(st === "potong" ? Math.max(0, n - p) : n) });
}
async function umSimpan(id, btn) {
  const st = qs("um-st").value, n = angkaRibuan(qs("um-n").value), pot = angkaRibuan(qs("um-pot").value), h = qs("um-honda").value.trim();
  if ((st === "penuh" || st === "potong") && !n) { toast(t("umIsiN"), "warn"); qs("um-n").focus(); return; }
  if (st === "potong" && (!pot || pot > n)) { toast(t("umIsiPot"), "warn"); qs("um-pot").focus(); return; }
  const isi = { pantau: qs("um-pantau").checked, honda: h === "" ? null : angkaRibuan(h), lain: angkaRibuan(qs("um-lain").value), bop: { st, n: st && st !== "tidak" ? n : 0, pot: st === "potong" ? pot : 0 } };
  btn.disabled = true;
  try { await _hdSimpan({ ["u:" + UM.sem.slice(0, 4) + id]: isi }); closeModal(); toast(t("umTersimpan"), "ok"); umGambar(); } catch (e) { btn.disabled = false; toast(t("umGagalSimpan") + " " + (e.message || e), "err"); }
}

// ── UMK per tahun ──
function umFormUmk() {
  const T = [...new Set([...Object.keys(UM_UMK), String(new Date().getFullYear()), String(new Date().getFullYear() + 1)])].sort(), ada = new Set(["Pa", "A"].flatMap((r) => UM.d.lengkap[r].map((m) => m.slice(0, 4))));
  const inp = (id, l, v) => `<input id="${id}" aria-label="${l}" inputmode="numeric" value="${v ? formatRibuan(String(v)) : ""}" oninput="this.value=formatRibuan(this.value)">`;
  openModal(`<div class="dn um-jendela"><h3>${t("umFormJudul")}</h3><p class="dn-ket">${t("umFormKet")}</p>
    <div class="um-umk"><b>${t("umTahun")}</b><b>${t("umKolUmk")}</b><b>${t("umKolRata")}</b>${T.map((y) => `<b>${y}</b>${inp("uk-" + y, `${t("umKolUmk")} ${y}`, _umUmk(y))}${ada.has(y) ? `<small>${t("umOtoApp")}</small>` : inp("ur-" + y, `${t("umKolRata")} ${y}`, (_umU("umk" + y) || {}).rata)}`).join("")}</div>
    <div class="dn-aksi"><button class="btn btn-accent" onclick="umSimpanUmk('${T.join(",")}',this)">${t("umSimpan")}</button><button class="btn btn-outline" onclick="closeModal()">${t("umBatal")}</button></div></div>`);
}
async function umSimpanUmk(T, btn) {
  const isi = {}; T.split(",").forEach((y) => { const lama = _umU("umk" + y) || {}, n = angkaRibuan(qs("uk-" + y).value), r = qs("ur-" + y), rata = r ? angkaRibuan(r.value) : Number(lama.rata) || 0; if (n !== _umUmk(y) || rata !== (Number(lama.rata) || 0)) isi["u:umk" + y] = { n, rata }; });
  if (!Object.keys(isi).length) { closeModal(); return; }
  btn.disabled = true;
  try { await _hdSimpan(isi); closeModal(); toast(t("umUmkSimpan"), "ok"); umUlang(); } catch (e) { btn.disabled = false; toast(t("umGagalSimpan") + " " + (e.message || e), "err"); }
}

// ── Menu: semua ruang, hanya Admin utama ──
const UM_IKON = '<path d="M12 3v18M7 21h10M5 7h14"/><path d="m5 7-3 7h6zM19 7l-3 7h6z"/><path d="M2 14a3 3 0 0 0 6 0M16 14a3 3 0 0 0 6 0"/>';
(function () {
  if (typeof RG_IKON !== "undefined") RG_IKON.umk = UM_IKON;
  if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR)) CF_FITUR.push({ get j() { return t("umMenu"); }, i: "⚖️", get l() { return t("umMenu"); }, k: "pantauan umk umr ump upah minimum gaji insentif guru sesuai kurang putra sd hst minimum wage", a: () => umBuka(), s: () => isAdmin() });
  const asli = renderSidebar;
  renderSidebar = function () { // eslint-disable-line no-global-assign
    const h = asli.apply(this, arguments);
    try {
      const nav = qs("nav-list"); if (typeof RG === "undefined" || !RG.siap || !STATE.ruang || !STATE.guruId || !nav || !isAdmin() || nav.querySelector('[data-key="umk"]')) return h;
      const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === "umk" ? " active" : ""); el.dataset.key = "umk"; el.innerHTML = `${rgSvg("umk")}<span>${t("umMenu")}</span>`; el.onclick = () => umBuka();
      const balik = nav.querySelector(".rg-balik"); if (balik) balik.before(el); else nav.appendChild(el);
    } catch (e) { console.warn("Menu UMK:", e); }
    return h;
  };
  // digambar ulang hanya bila bahasanya memang berganti, supaya pencarian yang sedang diketik tidak hilang
  const segar = refreshCurrentPage;
  refreshCurrentPage = function () { // eslint-disable-line no-global-assign
    const h = segar.apply(this, arguments);
    if (STATE.currentPage === "umk" && UM.d && UM.bhs !== STATE.lang) umUlang();
    return h;
  };
})();
