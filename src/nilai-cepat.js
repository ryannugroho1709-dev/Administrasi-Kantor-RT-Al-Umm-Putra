// ============================================================
//  ISI NILAI CEPAT (Input Nilai): Tempel dari WA beberapa kolom sekaligus, Dengan suara, Isi cepat satu per satu,
//  Isi sama untuk semua, Salin daftar nama. Semua hanya MENGISI TABEL; tersimpan setelah guru menekan Simpan Nilai.
//  Pencocok nama: nama pendek, potongan nama, dan salah ketik dikenali. Nama yang bisa berarti dua siswa TIDAK ditebak.
//  Awalan: ny. Memakai pencocok dasar nilai-tempel.js dan tabel nilai-baru.js. Pasangan gaya: nilai-cepat.css
// ============================================================
[
  ["nyTempel", "Tempel dari WA", "Paste from WhatsApp", "لصق من واتساب"], ["nyCepat", "Isi cepat", "Quick entry", "إدخال سريع"], ["nySama", "Isi sama", "Same for all", "درجة موحدة"], ["nySalin", "Salin daftar nama", "Copy name list", "نسخ قائمة الأسماء"], ["nySuara", "Dengan suara", "By voice", "بالصوت"], ["nyHenti", "Berhenti", "Stop", "إيقاف"],
  ["nySalinK", "Kirim ke WA, isi angkanya, lalu tempel kembali.", "Send it to WhatsApp, add the grades, then paste it back.", "أرسلها عبر واتساب واكتب الدرجات ثم الصقها هنا."],
  ["nyTeks", "Nama dan nilai", "Names and grades", "الأسماء والدرجات"], ["nyTeksK", "Nama pendek boleh. Tanggal, nama pengirim, nomor urut, dan emoji diabaikan.", "Short names are fine. Dates, sender names, numbering, and emoji are ignored.", "يمكن كتابة الاسم المختصر. ويُهمل التاريخ واسم المرسل والترقيم والرموز."],
  ["nyAmbil", "Ambil yang disalin", "Paste copied text", "إدراج المنسوخ"], ["nyAmbilG", "Tekan lama kotaknya, lalu pilih Tempel", "Press and hold the box, then choose Paste", "اضغط مطولًا على المربع ثم اختر لصق"],
  ["nyBaca", "{0} nama terbaca, {1} nilai per siswa", "{0} names found, {1} grades each", "عدد الأسماء: {0}، والدرجات لكل طالب: {1}"], ["nyBaca0", "Tempel daftarnya di kotak ini.", "Paste the list in the box.", "الصق القائمة في المربع."], ["nySepuluh", "Semua nilainya 10 ke bawah. Pastikan skalanya 0 sampai 100.", "Every grade is 10 or less. Check that the scale is 0 to 100.", "كل الدرجات 10 فأقل. تأكد أن المقياس من 0 إلى 100."],
  ["nyKe", "Nilai ke-{0} untuk", "Grade {0} goes to", "الدرجة {0} للعمود"], ["nyUntuk", "Masuk ke kolom", "Goes to column", "إلى العمود"], ["nyKolBaru", "+ {0} baru", "+ New {0}", "+ {0} جديد"], ["nyKolSama", "Ada kolom yang dipilih dua kali", "A column is chosen twice", "اختير عمود مرتين"],
  ["nyBulat", "Bulatkan (70,5 menjadi 71)", "Round (70.5 becomes 71)", "تقريب (70.5 تصبح 71)"], ["nyCocok", "Cocokkan Nama", "Match Names", "مطابقة الأسماء"], ["nyUbah", "Ubah teks", "Edit text", "تعديل النص"],
  ["nyPasti", "Cocok", "Matched", "مطابق"], ["nyPeriksa", "Periksa", "Check", "للمراجعة"], ["nyTidak", "Pilih siswanya", "Choose the student", "اختر الطالب"],
  ["nyKembar", "Lebih dari satu siswa cocok. Pilih yang benar.", "More than one student fits. Choose the right one.", "ينطبق على أكثر من طالب. اختر الصحيح."], ["nyNihil", "Nama ini tidak ada di kelas. Pilih siswanya atau lewati.", "No such name in this class. Choose the student or skip.", "لا يوجد هذا الاسم في الصف. اختر الطالب أو تخطَّه."], ["nyMirip", "Namanya mirip. Pastikan orangnya benar.", "The name is similar. Make sure it is the right person.", "الاسم مشابه. تأكد من الشخص."],
  ["nyGanda", "Siswa ini dipilih di dua baris.", "This student is chosen in two rows.", "اختير هذا الطالب في سطرين."], ["nyKurang", "Jumlah nilainya berbeda dari baris lain. Periksa kotaknya.", "The number of grades differs from other rows. Check the boxes.", "عدد الدرجات يختلف عن بقية الأسطر. راجع المربعات."], ["nyLuar", "Nilai harus 0 sampai 100.", "Grades must be 0 to 100.", "يجب أن تكون الدرجة بين 0 و100."], ["nySkala", "Tertulis {0}. Ubah dulu ke skala 0 sampai 100.", "Written as {0}. Convert it to 0 to 100 first.", "مكتوبة {0}. حوّلها أولًا إلى مقياس 0–100."],
  ["nyIngat", "Diingat dari isian sebelumnya.", "Remembered from an earlier entry.", "محفوظ من إدخال سابق."], ["nyLompat", "Lewati baris ini", "Skip this row", "تخطي هذا السطر"], ["nyMungkin", "Paling mirip", "Closest", "الأقرب"], ["nySemua", "Semua siswa", "All students", "كل الطلاب"], ["nyLama", "sebelumnya {0}", "was {0}", "سابقًا {0}"], ["nyBelum", "{0} siswa tidak ada di teks", "{0} students not in the text", "طلاب غير موجودين في النص: {0}"], ["nyTanpa", "{0} baris tidak dipakai", "{0} lines not used", "أسطر غير مستخدمة: {0}"],
  ["nyTimpa", "Ganti nilai yang sudah ada", "Replace existing grades", "استبدال الدرجات الموجودة"], ["nyIsi", "Isi {0} Siswa", "Fill {0} Students", "إدخال درجات {0}"], ["nyIsi0", "Belum ada nilai yang bisa diisikan", "No grades to fill in yet", "لا توجد درجات لإدخالها"], ["nyGantiK", "Kelas atau mapelnya sudah berganti. Ulangi dari awal.", "The class or subject has changed. Start again.", "تغيّر الصف أو المادة. ابدأ من جديد."],
  ["nyJadi", "{0} nilai sudah diisikan. Periksa, lalu tekan Simpan Nilai.", "{0} grades filled in. Check them, then press Save Grades.", "أُدخلت {0} درجة. راجعها ثم اضغط حفظ الدرجات."], ["nyUrung", "Urungkan", "Undo", "تراجع"], ["nyUrungJ", "Isian dikembalikan", "Entries restored", "أُعيدت المدخلات"],
  ["nyDengarK", "Sebut nama lalu nilainya, misalnya “Fauzan delapan puluh”.", "Say the name, then the grade, in Indonesian.", "اذكر الاسم ثم الدرجة بالإندونيسية."], ["nyDengarP", "Suara diolah oleh layanan peramban Anda.", "Speech is processed by your browser’s service.", "تعالج خدمة المتصفح الصوت."], ["nySuara0", "Peramban ini belum mendukung isi dengan suara. Pakai Chrome.", "This browser does not support voice entry. Use Chrome.", "هذا المتصفح لا يدعم الإدخال الصوتي. استخدم Chrome."], ["nyMik", "Mikrofon belum diizinkan", "Microphone access is not allowed", "لم يُسمح باستخدام الميكروفون"],
  ["nyTersalin", "Daftar nama tersalin. Tempel di WA atau catatan.", "Name list copied. Paste it into WhatsApp or notes.", "نُسخت قائمة الأسماء. الصقها في واتساب أو الملاحظات."], ["nyNilaiK", "Nilai", "Grades", "درجات"],
  ["nySiswaKe", "Siswa {0} dari {1}", "Student {0} of {1}", "الطالب {0} من {1}"], ["nySebelum", "Sebelumnya", "Previous", "السابق"], ["nyLanjut", "Lanjut", "Next", "التالي"], ["nyHapus", "Hapus angka", "Delete digit", "حذف رقم"], ["nySelesai", "Selesai", "Done", "تم"], ["nySelesaiK", "{0} terisi, {1} masih kosong", "{0} filled, {1} still empty", "المدخل: {0}، والفارغ: {1}"], ["nyKosongT", "Isi yang kosong", "Fill the empty ones", "إكمال الفارغ"], ["nyTabel", "Lihat tabel", "View table", "عرض الجدول"],
  ["nySatu", "Nilai untuk semua", "Grade for everyone", "الدرجة للجميع"], ["nyHanya", "Hanya yang masih kosong", "Only the empty ones", "الفارغة فقط"], ["nyAkan", "{0} siswa akan terisi", "{0} students will be filled", "عدد الطلاب المشمولين: {0}"],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

const NY = { kol: [], baris: [], siswa: [], urung: null, dengar: null };
const NY_IKON = { tempel: '<path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M9 3h6v4H9zM8 12h8M8 16h5"/>', cepat: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', sama: '<path d="M5 9h14M5 15h14"/>', salin: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>', suara: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>' };
const _nyI = (k) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${NY_IKON[k]}</svg>`;

// ── Pencocok nama ──────────────────────────────────────────
const _nyRangka = (s) => s.replace(/[aiueo]/g, ""), _nyUmum = (x) => x === "muhammad" || x === "ahmad" || x === "abdul";
{ const dasar = _ntSkorToken; _ntSkorToken = function (p, s) { // nama pendek: potongan akhir (Zan), singkatan (Fzn), potongan tengah
  const e = (x) => x.replace(/dz/g, "z").replace(/oi/g, "ai").replace(/ou/g, "au"), v = p === s ? 1 : Math.min(0.93, dasar(e(p), e(s))); if (v >= 0.75 || p.length < 3) return v; const a = _ntSederhana(p), b = _ntSederhana(s), lg = (x) => _ntSederhana(e(x)).replace(/au|ou/g, "o").replace(/[pv]/g, "f"); if (lg(p).length >= 4 && lg(p) === lg(s)) return Math.max(v, 0.76); // Nopal = Naufal
  if (a.length >= 3 && b.endsWith(a)) return Math.max(v, 0.74); if (p[0] === s[0] && !/[aiueo]/.test(p.slice(1)) && _nyRangka(a) === _nyRangka(b)) return Math.max(v, 0.74); if (a.length >= 4 && b.includes(a)) return Math.max(v, 0.68); return v; }; }
function _nySkor(pt, st) {
  if (!pt.length || !st.length) return 0; let v = _ntSkor(pt, st);
  const gab = (L, i) => _ntSederhana(L[i] + L[i + 1]), dekat = (a, b) => a === b || (Math.min(a.length, b.length) >= 7 && _ntLev(a, b) <= 1); // Nurhasan = Nur Hasan, Abdurrahman = Abdul Rahman
  if (pt.length === 1 && pt[0].length >= 5) for (let i = 0; i < st.length - 1; i++) if (dekat(_ntSederhana(pt[0]), gab(st, i))) v = Math.max(v, 0.92);
  if (pt.length > 1) for (let i = 0; i < pt.length - 1; i++) st.forEach((s) => { if (dekat(gab(pt, i), _ntSederhana(s))) { const sisa = pt.filter((_, k) => k !== i && k !== i + 1); v = Math.max(v, sisa.length ? 0.5 + _ntSkor(sisa, st.filter((x) => x !== s)) * 0.45 : 0.92); } });
  if (pt.every(_nyUmum)) v = pt.every((p) => st.includes(p)) ? 0.7 : 0; // hanya "Ahmad" atau "M"
  else if (pt.length > 1 && pt.every((p) => _nyUmum(p) || p.length === 1)) { const sisa = [...st]; if (pt.every((p) => { const i = sisa.findIndex((s) => (p.length === 1 ? !_nyUmum(s) && s[0] === p : s === p)); if (i >= 0) sisa.splice(i, 1); return i >= 0; })) v = Math.max(v, 0.66); } // "Ahmad F"
  if (pt.length === 1 && pt[0].length >= 2 && pt[0].length <= 4 && st.length > 1 && st.map((x) => x[0]).join("") === pt[0]) v = Math.max(v, 0.6); // singkatan huruf depan
  return v;
}
// Hasil: siswaId terisi hanya bila satu orang yang jelas lebih cocok. Bila dua orang sama-sama cocok: kembar, guru memilih.
_ntCocokkan = function (baris, siswa) {
  const alias = _ntAlias(), tk = siswa.map((s) => _ntToken(s.nama)), nm = tk.map((x) => x.join(" ")), bn = baris.map((b) => _ntNormal(b.nama)), ada = baris.map((b) => b.nilai !== null && !!b.nama), skor = baris.map((b, i) => tk.map((s) => (b.nama ? _nySkor(bn[i].split(" ").filter(Boolean), s) : 0))), hit = new Map(), pakai = new Set();
  const ambil = (bi, si, x) => { hit.set(bi, { si, ...x }); pakai.add(si); };
  baris.forEach((b, bi) => { if (!ada[bi]) return; const S = nm.flatMap((n, i) => (n === bn[bi] ? [i] : [])), B = bn.flatMap((n, i) => (n === bn[bi] && ada[i] ? [i] : [])); if (S.length === 1) { if (!pakai.has(S[0])) ambil(bi, S[0], { v: 1, pasti: true }); } else if (S.length > 1 && S.length === B.length) ambil(bi, S[B.indexOf(bi)], { v: 0.79 }); else if (S.length > 1) b.kembar = true; });
  baris.forEach((b, bi) => { if (!ada[bi] || hit.has(bi) || bn.filter((x, i) => x === bn[bi] && ada[i]).length > 1) return; const si = siswa.findIndex((s) => s.id === alias[bn[bi]]); if (si >= 0 && !pakai.has(si)) { b.kembar = false; ambil(bi, si, { v: 1, pasti: true, ingat: true }); } });
  const P = []; skor.forEach((r, bi) => { if (ada[bi] && !baris[bi].kembar) r.forEach((v, si) => v >= 0.45 && P.push([v, bi, si])); }); P.sort((a, b) => b[0] - a[0]).forEach(([v, bi, si]) => { if (!hit.has(bi) && !pakai.has(si)) ambil(bi, si, { v }); });
  const punya = {}; hit.forEach((h, bi) => (punya[h.si] = bi));
  return baris.map((b, bi) => {
    const r = skor[bi], h = hit.get(bi), saran = r.map((v, si) => [v, si]).filter(([v]) => v >= 0.3).sort((x, y) => y[0] - x[0]).slice(0, 6); let status = "tidak", siswaId = "", kembar = !!b.kembar;
    if (h && !h.pasti && h.v !== 0.79) { // siswa lain yang hampir sama cocoknya, dan bukan milik baris yang jelas lebih cocok
      const dekat = r.flatMap((v, si) => (si !== h.si && v >= h.v - 0.17 ? [si] : [])); kembar = dekat.some((si) => { const bj = punya[si]; return bj == null || !(hit.get(bj).pasti || skor[bj][si] > r[si] + 0.05); }); if (dekat.length && !kembar) h.v = Math.min(h.v, 0.79); }
    if (h && !kembar) { siswaId = siswa[h.si].id; status = h.pasti || h.v >= 0.8 ? "pasti" : "periksa"; }
    return { ...b, siswaId, status, kembar, ingat: !!h?.ingat && !kembar, saran, skorPilih: siswaId ? h.v : 0 };
  });
};

// ── Pembaca teks: WA, catatan, Excel, suara ────────────────
const _nyLabelRe = () => /(?<![\p{L}\d])(ulangan\s*harian|uh|ph|tp|tugas|tgs|sum|uts|pts|sts|uas|pas|sas|pat|sat)(?!\p{L})\s*\.?\s*(\d{1,2}(?!\d|[.,]\d))?/giu;
const _nyJenis = (l) => (/^(ul|uh|ph|tp)/i.test(l) ? "uh" : /^(t|sum)/i.test(l) ? "tugas" : /^[ups]ts$/i.test(l) ? "uts" : "uas");
const _nyAngkaRe = "(?<![\\d.,])\\d{1,3}(?:[.,]\\d{1,2})?(?![\\d])";
function _nyBersih(s) {
  return _ntAngka(s).normalize("NFKC").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufe0f]/g, "")
    .replace(/^\s*\[[^\]]*\d[^\]]*\]\s*[^:\t]{1,45}:\s*/, "").replace(/^\s*\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4},?\s+\d{1,2}[.:]\d{2}(?:[.:]\d{2})?\s*(?:[ap]\.?m\.?)?\s*[-–]\s*[^:\t]{1,45}:\s*/i, "")
    .replace(/\p{Extended_Pictographic}|[*_~`"“”()[\]{}<>✓✗•▪►]/gu, " ").replace(/[’‘]/g, "'").replace(/\d+(?:[/,]\d+){2,}/g, (x) => x.replace(/[/,]/g, " ")).replace(/(\d)\s*\/\s*100(?!\d)/g, "$1").replace(/\d{4,}/g, " ");
}
const _nyNama = (s) => s.replace(/^\s*\d{1,3}\s*[.):-]\s*|^\s*\d{1,3}\s+(?=\p{L})/u, "").replace(/^\s*nama\s*[:=]\s*/i, "").replace(/^[\s:=|,;–&-]+|[\s:=|,;–&-]+$/g, "").replace(/\s+/g, " ");
function nyUrai(teks) {
  const H = []; let kepala = null; const A = (x) => { const n = Number(String(x).replace(",", ".")); return Number.isFinite(n) ? _ntBulat(n) : null; }, labels = (s) => [...s.matchAll(_nyLabelRe())].map((m) => ({ j: _nyJenis(m[1]), n: m[2] ? Number(m[2]) : null }));
  String(teks || "").replace(/\r/g, "").split("\n").forEach((asli, i) => {
    const tambah = (x) => H.push({ no: i + 1, asli: asli.trim(), nilai: [], ...x });
    if (asli.includes("\t")) { // salinan Excel: sel kosong tetap dihitung sebagai kolom
      const sel = asli.split("\t").map((x) => _ntAngka(x).trim()), k = sel.findIndex((x) => (x.match(/\p{L}/gu) || []).length > 1 || /^\p{L}$/u.test(x)); if (k < 0) return sel.some(Boolean) ? tambah({ nama: "" }) : 0; const sisa = sel.slice(k + 1).filter((x) => !/^\d{4,}$/.test(x));
      if (/^(no|nama|nis|siswa|name)\b/i.test(sel[k]) && !sisa.some((x) => /^\d/.test(x))) { const L = sel.slice(k + 1).map((x) => labels(x)[0] || null); if (L.some(Boolean)) kepala = L.slice(L.findIndex(Boolean)); return; }
      while (sisa.length && !sisa[sisa.length - 1]) sisa.pop(); const V = sisa.map((x) => (/^\d{1,3}([.,]\d+)?$/.test(x) ? A(x) : null)); return tambah({ nama: _nyNama(sel[k]), nilai: V.some((v) => v !== null) ? V : [], excel: true });
    }
    let s = _nyBersih(asli); if (!s.trim()) return; const skala = s.match(/(\d{1,2})\s*\/\s*(10|20|25|30|40|50)(?!\d)/); s = s.replace(/^\s*nama\s*[:=]\s*(?=\p{L})/iu, "");
    if (!/\p{L}/u.test(s)) { const V = (s.match(new RegExp(_nyAngkaRe, "g")) || []).map(A), p = H[H.length - 1]; if (V.length && p && p.nama && !p.nilai.length) p.nilai = V; else if (V.length) tambah({ nama: "" }); return; } // angka di baris bawah namanya
    const isi = s.replace(/^\s*\d{1,3}\s*[.):-]\s*/, ""), L0 = [...isi.matchAll(_nyLabelRe())];
    if (/^\s*(no|nama|nilai|daftar|rekap|kelas|mapel|mata\s+pelajaran|semester|assalamu?|bismillah|berikut|ini\s+nilai|grades?|درجات)(?!\p{L})/iu.test(isi) || (L0[0] && !isi.slice(0, L0[0].index).trim())) { const L = labels(isi.replace(/(kelas|semester)\s*\d+/gi, "")); if (L.length) kepala = L; return; }
    if (skala) return tambah({ nama: _nyNama(s.slice(0, skala.index)), skala: skala[0] });
    if (L0.length && new RegExp(_nyAngkaRe).test(isi.slice(L0[0].index))) { // "Fauzan UH1: 80, UTS 75"
      const lab = L0.map((m, k) => { const ekor = isi.slice(m.index + m[0].length, L0[k + 1]?.index), v = ekor.match(new RegExp(_nyAngkaRe)); return v ? { j: _nyJenis(m[1]), n: m[2] ? Number(m[2]) : null, v: A(v[0]) } : m[2] ? { j: _nyJenis(m[1]), n: null, v: A(m[2]) } : null; }).filter(Boolean); return tambah({ nama: _nyNama(isi.slice(0, L0[0].index)), lab });
    }
    const N = "(?:" + _nyAngkaRe + "|(?<!\\p{L})(?:x|kosong)(?!\\p{L}))", re = new RegExp("(\\p{L}[^\\d]*?)[\\s:=|,;–-]*(" + _nyAngkaRe + "(?:[\\s,;|/&+–-]+" + N + ")*)", "giu"); let ada = false, m; // boleh beberapa siswa dalam satu baris
    while ((m = re.exec(isi))) { const nama = _nyNama(m[1]); if (!/\p{L}{2}/u.test(nama)) continue; ada = true; tambah({ nama, nilai: m[2].match(new RegExp(N, "giu")).map((x) => (/\d/.test(x) ? A(x) : null)) }); }
    if (!ada) tambah({ nama: _nyNama(isi) });
  });
  const berlabel = H.filter((b) => b.lab?.length); // samakan urutan kolom semua baris berlabel
  if (berlabel.length) { const K = []; berlabel.forEach((b) => b.lab.forEach((l) => { if (!K.some((k) => k.j === l.j && k.n === l.n)) K.push({ j: l.j, n: l.n }); })); berlabel.forEach((b) => { b.nilai = K.map((k) => b.lab.find((l) => l.j === k.j && l.n === k.n)?.v ?? null); b.excel = true; }); kepala = K; }
  const pakai = H.filter((b) => b.nama && (b.nilai.length || b.skala)), hit = {}; pakai.forEach((b) => b.nilai.length && !b.excel && (hit[b.nilai.length] = (hit[b.nilai.length] || 0) + 1));
  const maks = Math.max(1, ...pakai.map((b) => b.nilai.length)), lazim = Number(Object.entries(hit).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] || maks); pakai.forEach((b) => (b.beda = !b.excel && !b.skala && b.nilai.length !== lazim));
  return { baris: pakai, sisa: H.filter((b) => !pakai.includes(b)), kepala: kepala && kepala.length === maks ? kepala : null, maks };
}
// "delapan puluh lima" → 85
function nyKataAngka(teks) {
  const S = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"], K = []; let n = null, satuan = false; const tutup = () => { if (n !== null) K.push(String(n)); n = null; satuan = false; };
  String(teks).toLowerCase().split(/\s+/).filter(Boolean).forEach((k) => { const d = S.indexOf(k); if (k === "seratus") { tutup(); n = 100; } else if (k === "sepuluh" || k === "sebelas") { if (!(n >= 20 && !satuan)) tutup(); n = (n || 0) + (k === "sepuluh" ? 10 : 11); } else if (k === "puluh" && n !== null && n < 10) { n *= 10; satuan = false; } else if (k === "belas" && n !== null && n < 10) n += 10; else if (k === "koma" && n !== null) { n += ","; } else if (d >= 0) { if (typeof n === "string") n += d; else if (n === null) n = d; else if (!satuan && n >= 20 && n % 10 === 0) n += d; else if (n < 10 && n > 0) n = n * 10 + d; else { tutup(); n = d; } satuan = true; } else { tutup(); K.push(k); } });
  tutup(); return K.join(" ");
}

// ── Kolom dan pengisian ke tabel ───────────────────────────
const _nyCls = { uh: "nilai-uh", tugas: "nilai-tugas", uts: "nilai-uts", uas: "nilai-uas" };
const _nyKotak = (tr, kol) => { const [j, k] = [kol.slice(0, kol.indexOf("|")), kol.slice(kol.indexOf("|") + 1)]; return k ? tr.querySelector(`.${_nyCls[j]}[data-kolom="${CSS.escape(k)}"]`) : tr.querySelector("." + _nyCls[j]); };
const _nyTr = (id) => document.querySelector(`#input-nilai-table tr[data-siswa="${CSS.escape(id)}"]`), _nyTrs = () => qsa("#input-nilai-table tbody tr[data-siswa]");
function nyKolom(baru) {
  const S = NILAI_STATE, pk = S.pola?.pakai || {}, rata = S.pola?.pola === "rata", L = [], nama = (j, k, i) => (rata ? k : _nhKol(j, k, i) + (/^(Ulangan Harian|Tugas|UH)\s*\d+$/i.test(k) ? "" : " · " + k));
  if (pk.uh) { S.kolomUH.forEach((k, i) => L.push(["uh|" + k, nama("uh", k, i)])); if (baru) L.push(["uh|+", brT("nyKolBaru", rata ? "TP" : t("nhUh"))]); }
  if (pk.tugas) { S.kolomTugas.forEach((k, i) => L.push(["tugas|" + k, nama("tg", k, i)])); if (baru) L.push(["tugas|+", brT("nyKolBaru", rata ? "SUM" : t("nhTugas"))]); }
  if (pk.utsBisa && (baru || S.adaUTS)) L.push(["uts|", t("nhUts")]); if (pk.uas) L.push(["uas|", t(S.pola?.pola === "satu" ? "nhNilai" : "nhUas")]); return L;
}
const _nyKosong = (kol) => !kol.endsWith("|+") && _nyTrs().every((tr) => !_nyKotak(tr, kol)?.value);
function _nyTebakKolom(n, kepala) { // judul kolom di teks menang; selain itu kolom kosong berurutan
  const S = NILAI_STATE, K = nyKolom(true).map((x) => x[0]), isi = K.filter((k) => !k.endsWith("|+")), H = [];
  if (kepala) kepala.forEach((k) => { let v = null; if (k) { const D = isi.filter((x) => x.startsWith(k.j + "|")); v = k.j === "uh" || k.j === "tugas" ? (k.n ? D[k.n - 1] || k.j + "|+" : D.find((x) => !H.includes(x) && _nyKosong(x)) || D.find((x) => !H.includes(x)) || k.j + "|+") : k.j + "|"; } H.push(v && K.includes(v) ? v : ""); });
  else if (n === 1 && K.includes(NT.target)) H.push(NT.target); else { const kosong = isi.filter(_nyKosong), U = n > 1 && n >= isi.length ? isi : kosong.length >= n ? kosong : isi; for (let i = 0; i < n; i++) H.push(U[i] || ""); }
  return H;
}
const _nyPilihKolom = (id, v, baru, klik) => `<select id="${id}" class="input" onchange="${klik}">${v === "" ? `<option value="">–</option>` : ""}${nyKolom(baru).map(([a, l]) => `<option value="${_abE(a)}" ${a === v ? "selected" : ""}>${_abE(l)}</option>`).join("")}</select>`;
const _nyKet = () => { const m = NILAI_STATE.sub || (LOOKUP.mapel || []).find((x) => x.id === qs("nl-mapel").value)?.nama_mapel || "", k = (LOOKUP.kelas || []).find((x) => x.id === qs("nl-kelas").value)?.nama_kelas; return `<bdi>${_abE(m)}</bdi> · ${_abE(brKelasNama(k))}`; };
function _nySiap() {
  if (NC.hak !== "ubah") return void toast(t("nhLihat"), "err"); if (!NH.siap || NILAI_STATE.sub === "rekap" || !_nyTrs().length) return void toast(t("nhPilih0"), "warn"); NY.kunci = _nhKunci() + NILAI_STATE.sub; return true;
}
// data: [{ id, nilai: [per kolom, null = biarkan] }]
async function _nyIsikan(data, kol, timpa) {
  if (NY.kunci !== _nhKunci() + NILAI_STATE.sub || NH.sibuk || !NH.siap) return void toast(t("nyGantiK"), "err"); const S = NILAI_STATE; kol = [...kol];
  if (kol.some((k, i) => k === "uts|" ? !S.adaUTS : k.endsWith("|+"))) { _simpanIsianTabelKeState(); kol.forEach((k, i) => { if (k === "uts|") S.adaUTS = true; if (!k.endsWith("|+")) return; const uh = k[0] === "u", D = uh ? S.kolomUH : S.kolomTugas, dasar = S.pola?.pola === "rata" ? (uh ? "TP" : "SUM") : uh ? "Ulangan Harian" : "Tugas"; let n = D.length + 1; while (D.includes(`${dasar} ${n}`)) n++; D.push(`${dasar} ${n}`); kol[i] = `${k.split("|")[0]}|${dasar} ${n}`; }); await gambarTabelNilai(); }
  const U = []; let isi = 0; data.forEach(({ id, nilai }) => { const tr = _nyTr(id); if (!tr) return; let ubah = false; kol.forEach((k, i) => { const v = nilai[i], x = k && v != null ? _nyKotak(tr, k) : null; if (!x || (!timpa && x.value !== "") || x.value === String(v)) return; U.push([id, k, x.value]); x.value = v; x.classList.remove("nl-salah"); x.classList.add("ny-baru"); isi++; ubah = true; }); if (ubah) _hitungUlangBarisNilai(tr); });
  if (!isi) return 0; NY.urung = U; NY.urungKunci = NY.kunci; _tandaiNilaiBelumDisimpan(); document.querySelector("#ny-pita")?.remove(); qs("nh-pita")?.insertAdjacentHTML("beforeend", `<div id="ny-pita">${_nhPita("info", brT("nyJadi", isi), `<button type="button" class="btn btn-outline btn-sm" onclick="nyUrungkan()">${t("nyUrung")}</button>`)}</div>`); qs("ny-pita")?.scrollIntoView({ block: "center", behavior: gkKurangi() ? "auto" : "smooth" }); toast(brT("nyJadi", isi), "ok"); return isi;
}
function nyUrungkan() { const U = NY.urung; if (!U || NY.urungKunci !== _nhKunci() + NILAI_STATE.sub) return void toast(t("nyGantiK"), "err"); const T = new Set(); U.forEach(([id, k, v]) => { const tr = _nyTr(id), x = tr && _nyKotak(tr, k); if (x) { x.value = v; x.classList.remove("ny-baru"); T.add(tr); } }); T.forEach((tr) => _hitungUlangBarisNilai(tr)); NY.urung = null; _tandaiNilaiBelumDisimpan(); qs("ny-pita")?.remove(); toast(t("nyUrungJ"), "ok"); }

// ── Tempel dari WA ─────────────────────────────────────────
nlTempelNilai = function () {
  if (!_nySiap()) return; NY.kol = []; NY.tanda = "";
  openModal(`<div class="ny-j"><h3>${t("nyTempel")}</h3><p class="hr-ket">${_nyKet()}</p><div id="ny-w"><div id="ny-isi"></div></div></div>`, { lebar: true }); _nyLangkah1();
};
function _nyLangkah1() {
  qs("ny-isi").innerHTML = `<div class="ny-tb3"><button type="button" class="btn btn-outline" onclick="nyAmbil()">${_nyI("tempel")}<span>${t("nyAmbil")}</span></button><button type="button" class="btn btn-outline" onclick="nySalinNama()">${_nyI("salin")}<span>${t("nySalin")}</span></button><button type="button" class="btn btn-outline" id="ny-mik" aria-pressed="false" onclick="nyDengar()">${_nyI("suara")}<span>${t("nySuara")}</span></button></div>
    <p id="ny-dgr" class="ny-dgr" role="status" hidden></p><label class="ny-l" for="ny-teks">${t("nyTeks")}</label><textarea id="ny-teks" class="input" rows="8" spellcheck="false" placeholder="Fauzan 80&#10;Farisi 75 90&#10;Hasan (85)" oninput="_nyBaca()">${_abE(NY.teks || "")}</textarea><p class="hr-ket">${t("nyTeksK")}</p>
    <div id="ny-baca" role="status"></div><div id="ny-kol" class="ny-kol"></div><label class="ny-cek"><input type="checkbox" id="ny-bulat" ${_ntPakaiBulat() ? "checked" : ""} onchange="_ntSetBulat(this.checked)"><span>${t("nyBulat")}</span></label>
    <div class="ny-kaki"><button type="button" class="bd-t3 em" onclick="_nyLanjut()">${t("nyCocok")}</button></div>`; NY.tanda = ""; _nyBaca();
}
function _nyBaca() {
  const T = qs("ny-teks"); if (!T) return; NY.teks = T.value; const H = (NY.hasil = nyUrai(T.value)), n = H.baris.length ? H.maks : 0, V = H.baris.flatMap((b) => b.nilai).filter((v) => v !== null), tanda = n + JSON.stringify(H.kepala);
  qs("ny-baca").innerHTML = `<b>${H.baris.length ? brT("nyBaca", H.baris.length, n) : t("nyBaca0")}</b>${V.length > 2 && V.every((v) => v <= 10) ? `<p class="ny-awas">${t("nySepuluh")}</p>` : ""}`; if (tanda === NY.tanda) return; NY.tanda = tanda; NY.kol = n ? _nyTebakKolom(n, H.kepala) : [];
  qs("ny-kol").innerHTML = NY.kol.map((k, i) => `<label><span>${n > 1 ? brT("nyKe", i + 1) : t("nyUntuk")}</span>${_nyPilihKolom("ny-k" + i, k, true, `NY.kol[${i}]=this.value`)}</label>`).join("");
}
async function nyAmbil() { let s = ""; try { s = await navigator.clipboard.readText(); } catch (e) { /* tidak diizinkan */ } const T = qs("ny-teks"); if (!T) return; if (!s.trim()) { T.focus(); return void toast(t("nyAmbilG"), "info"); } T.value = (T.value.trim() ? T.value.trimEnd() + "\n" : "") + s; _nyBaca(); }
async function nySalinNama() {
  if (!qs("ny-teks") && !_nySiap()) return; const m = NILAI_STATE.sub || (LOOKUP.mapel || []).find((x) => x.id === qs("nl-mapel").value)?.nama_mapel, k = (LOOKUP.kelas || []).find((x) => x.id === qs("nl-kelas").value)?.nama_kelas, teks = `${t("nyNilaiK")} ${m} · ${brKelasNama(k)}\n` + NILAI_STATE.rows.map((r, i) => `${i + 1}. ${r.siswa.nama}: `).join("\n");
  try { await navigator.clipboard.writeText(teks); toast(t("nyTersalin"), "ok"); } catch (e) { salinTema(t("nySalin"), teks); }
}
function _nyLanjut() {
  _nyBaca(); NY.dengar?.stop(); const H = NY.hasil, K = NY.kol; if (!H.baris.length) { qs("ny-teks").focus(); return void toast(t("nyBaca0"), "warn"); } if (!K.some(Boolean) || K.some((k, i) => k && !k.endsWith("|+") && K.indexOf(k) !== i)) return void toast(t(K.some(Boolean) ? "nyKolSama" : "nyUntuk"), "err");
  NY.siswa = NILAI_STATE.rows.map((r) => r.siswa); NY.baris = _ntCocokkan(H.baris.map((b) => ({ ...b, nilai: b.nilai.length ? b.nilai : [], kembar: false })), NY.siswa).map((b) => ({ ...b, nilai: K.map((_, i) => b.nilai[i] ?? null) }));
  const bobot = (b) => (!b.siswaId ? 0 : b.status === "periksa" || b.beda || b.skala ? 1 : 2); NY.baris = NY.baris.map((b, i) => [b, i]).sort((a, b) => bobot(a[0]) - bobot(b[0]) || a[1] - b[1]).map((x) => x[0]); gkGeser(() => [qs("ny-isi")], _nyLangkah2, 1); qs("modal-panel").scrollTop = 0;
}
const _nyNm = (s) => _abE(s.nama) + (NY.siswa.filter((x) => x.nama === s.nama).length > 1 && s.nis ? ` (${_abE(s.nis)})` : ""); // nama sama persis: NIS ikut tampil
const _nySalah = (v) => v !== null && !(v >= 0 && v <= 100);
function _nyLangkah2() {
  const L = nyKolom(true), K = NY.kol; qs("ny-isi").innerHTML = `<div id="ny-rk" class="ny-rk" role="status"></div><div class="ny-df">${NY.baris.map((b, i) => `<div class="ny-b" id="ny-b${i}"></div>`).join("")}</div><div id="ny-blm"></div>${NY.hasil.sisa.length ? `<details class="nh-lipat"><summary>${brT("nyTanpa", NY.hasil.sisa.length)}</summary>${NY.hasil.sisa.map((b) => `<p dir="auto">${_abE(b.asli)}</p>`).join("")}</details>` : ""}
    <label class="ny-cek"><input type="checkbox" id="ny-timpa" checked onchange="_nyAngka()"><span>${t("nyTimpa")}</span></label><div class="ny-kaki"><button type="button" class="btn btn-outline" onclick="gkGeser(()=>[qs('ny-isi')],_nyKembali,-1)">${t("nyUbah")}</button><button type="button" class="bd-t3 em" id="ny-ok" onclick="_nyTerapkan()"></button></div>`;
  NY.label = K.map((k) => L.find((x) => x[0] === k)?.[1] || ""); NY.baris.forEach((_, i) => _nyBaris(i)); _nyAngka();
}
function _nyKembali() { const K = [...NY.kol]; _nyLangkah1(); if (K.length === NY.kol.length) { NY.kol = K; K.forEach((k, i) => { const s = qs("ny-k" + i); if (s) s.value = k; }); } }
const _nyDobel = (i) => { const id = NY.baris[i].siswaId; return !!id && NY.baris.some((b, j) => j !== i && b.siswaId === id); };
function _nyBaris(i) {
  const b = NY.baris[i], w = qs("ny-b" + i), g = _nyDobel(i), pilih = !b.siswaId && !b.lewat, st = g || pilih ? "no" : b.lewat ? "" : b.status === "periksa" || b.beda || b.skala || b.nilai.some(_nySalah) ? "jr" : "ok", saran = b.saran.map(([, si]) => NY.siswa[si]), id = new Set(saran.map((s) => s.id)), op = (s) => `<option value="${_abE(s.id)}" ${s.id === b.siswaId ? "selected" : ""}>${_nyNm(s)}</option>`, tr = b.siswaId && _nyTr(b.siswaId);
  const pesan = g ? t("nyGanda") : pilih ? t(b.kembar ? "nyKembar" : "nyNihil") : b.lewat ? "" : b.nilai.some(_nySalah) ? t("nyLuar") : b.skala ? brT("nySkala", b.skala) : b.beda ? t("nyKurang") : b.status === "periksa" ? t("nyMirip") : b.ingat && !b.dipilih ? t("nyIngat") : "";
  w.className = "ny-b " + (st && "ny-" + st); w.innerHTML = `<div class="ny-at"><bdi>${_abE(b.nama)}</bdi><span class="bd-cp ${st ? "bd-" + st : ""}">${b.lewat ? t("nyLompat") : t(g || pilih ? "nyTidak" : st === "ok" ? "nyPasti" : "nyPeriksa")}</span></div>
    ${pilih && saran.length ? `<div class="ny-sr">${saran.slice(0, 4).map((s) => `<button type="button" data-id="${_abE(s.id)}" onclick="_nyPilih(${i},this.dataset.id)"><bdi>${_nyNm(s)}</bdi></button>`).join("")}</div>` : ""}<div class="ny-is"><select class="input" aria-label="${t("nhSiswa")}: ${_abE(b.nama)}" onchange="_nyPilih(${i},this.value)"><option value="">${t(b.lewat ? "nyLompat" : "nyTidak")}</option>${b.lewat ? "" : `<option value="-">${t("nyLompat")}</option>`}${saran.length ? `<optgroup label="${t("nyMungkin")}">${saran.map(op).join("")}</optgroup>` : ""}<optgroup label="${t("nySemua")}">${NY.siswa.filter((s) => !id.has(s.id)).map(op).join("")}</optgroup></select>
    ${NY.kol.map((k, j) => { const l = tr && k && !k.endsWith("|+") ? _nyKotak(tr, k)?.value : ""; return k ? `<label><small>${_abE(NY.label[j])}</small><input class="input" type="number" inputmode="decimal" min="0" max="100" step="any" value="${b.nilai[j] ?? ""}" oninput="_nyNilai(${i},${j},this.value)">${l && l !== String(b.nilai[j] ?? "") && b.nilai[j] !== null ? `<small class="ny-lm">${brT("nyLama", _abE(l))}</small>` : ""}</label>` : ""; }).join("")}</div>${pesan ? `<p class="ny-ps">${pesan}</p>` : ""}`;
}
function _nyPilih(i, id) { const b = NY.baris[i], lama = NY.baris.map((_, j) => _nyDobel(j)); b.lewat = id === "-"; b.siswaId = b.lewat ? "" : id; b.status = id ? "pasti" : "tidak"; b.dipilih = !!b.siswaId; _nyBaris(i); NY.baris.forEach((_, j) => j !== i && _nyDobel(j) !== lama[j] && _nyBaris(j)); _nyAngka(); }
function _nyNilai(i, j, v) { NY.baris[i].nilai[j] = v === "" ? null : Number(v); _nyAngka(); }
const _nyPakai = () => NY.baris.filter((b) => b.siswaId && b.nilai.some((v, j) => NY.kol[j] && v !== null));
function _nyAngka() {
  const P = _nyPakai(), pilih = NY.baris.filter((b) => !b.siswaId && !b.lewat).length, cek = P.filter((b) => b.status === "periksa" || b.beda || b.skala).length, ganda = NY.baris.some((_, i) => _nyDobel(i)), luar = P.some((b) => b.nilai.some(_nySalah)), ada = new Set(NY.baris.map((b) => b.siswaId)), blm = NY.siswa.filter((s) => !ada.has(s.id));
  qs("ny-rk").innerHTML = [["ok", "nyPasti", P.length - cek], ["jr", "nyPeriksa", cek], ["no", "nyTidak", pilih]].map(([c, l, n]) => `<span class="bd-cp ${n ? "bd-" + c : ""}">${t(l)} <b>${n}</b></span>`).join(""); qs("ny-blm").innerHTML = blm.length ? `<details class="nh-lipat" ${qs("ny-blm").querySelector("details")?.open ? "open" : ""}><summary>${brT("nyBelum", blm.length)}</summary><p>${blm.map((s) => `<bdi>${_abE(s.nama)}</bdi>`).join(" · ")}</p></details>` : "";
  const o = qs("ny-ok"); o.textContent = P.length ? brT("nyIsi", P.length) : t("nyIsi0"); o.disabled = !P.length || ganda || luar;
}
async function _nyTerapkan() {
  const P = _nyPakai(), aktif = NY.kol.map((k, i) => (k ? i : -1)).filter((i) => i >= 0), kol = aktif.map((i) => NY.kol[i]), timpa = qs("ny-timpa").checked, alias = {}; if (!P.length) return; closeModal(); const n = await _nyIsikan(P.map((b) => ({ id: b.siswaId, nilai: aktif.map((i) => b.nilai[i]) })), kol, timpa); if (n === undefined) return; if (n === 0) return void toast(t("nyIsi0"), "info");
  P.forEach((b) => { if (b.dipilih || (b.status === "pasti" && !b.kembar)) alias[_ntNormal(b.nama)] = b.siswaId; }); _ntSimpanAlias(alias); if (kol.length === 1 && !kol[0].endsWith("|+")) NT.target = kol[0]; NY.teks = "";
}

// ── Dengan suara: hasilnya menjadi baris teks, lalu diperiksa seperti tempelan ──
function nyDengar() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (NY.dengar) return NY.dengar.stop(); if (!SR) return void toast(t("nySuara0"), "warn"); const r = new SR(); let jalan = true; r.lang = "id-ID"; r.continuous = true; r.interimResults = true;
  const tampil = (s) => { const d = qs("ny-dgr"), b = qs("ny-mik"); if (!d) return; d.hidden = !NY.dengar; if (NY.dengar) d.innerHTML = `<b>${s ? _abE(s) : t("nyDengarK")}</b><small>${t("nyDengarP")}</small>`; b.setAttribute("aria-pressed", !!NY.dengar); b.lastElementChild.textContent = t(NY.dengar ? "nyHenti" : "nySuara"); };
  r.onresult = (e) => { const T = qs("ny-teks"); if (!T) return NY.dengar?.stop(); let tunda = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (!x.isFinal) tunda += x[0].transcript; else if (x[0].confidence !== 0) { T.value = (T.value.trim() ? T.value.trimEnd() + "\n" : "") + nyKataAngka(x[0].transcript); T.scrollTop = T.scrollHeight; _nyBaca(); } } tampil(tunda); };
  r.onerror = (e) => { if (/not-allowed|service/.test(e.error)) { jalan = false; toast(t("nyMik"), "err"); } }; r.onend = () => { if (jalan && NY.dengar && qs("ny-teks")) { try { return r.start(); } catch (x) { /* sudah berhenti */ } } NY.dengar = null; tampil(); };
  NY.dengar = { stop() { jalan = false; try { r.stop(); } catch (x) { /* sudah berhenti */ } } }; try { r.start(); tampil(); } catch (x) { NY.dengar = null; tampil(); toast(t("nyMik"), "err"); }
}
{ const tutup = closeModal; closeModal = function () { NY.dengar?.stop(); clearTimeout(NY.jeda); return tutup.apply(this, arguments); }; }

// ── Isi cepat: satu siswa satu layar ───────────────────────
function nyCepat() {
  if (!_nySiap()) return; const K = nyKolom(false).map((x) => x[0]); if (!K.length) return; const kol = K.includes(NT.target) && !_nyPenuh(NT.target) ? NT.target : K.find((k) => !_nyPenuh(k)) || K[0]; NY.c = { kol, i: 0, buf: null };
  openModal(`<div class="ny-j ny-c" tabindex="-1" onkeydown="_nyTombol(event)"><h3>${t("nyCepat")}</h3><p class="hr-ket">${_nyKet()}</p><label class="ny-l">${t("nyUntuk")}${_nyPilihKolom("ny-ck", kol, false, "_nyCKolom(this.value)")}</label><span class="bd-tr"><i id="ny-cb"></i></span><div id="ny-ct"><div id="ny-or"></div></div>
    <div class="ny-pad" dir="ltr">${["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "<"].map((x) => `<button type="button" onclick="_nyKetik('${x}')" ${x === "<" ? `aria-label="${t("nyHapus")}"` : ""}>${x === "<" ? "⌫" : x}</button>`).join("")}</div><div class="ny-kaki"><button type="button" class="btn btn-outline" onclick="_nyPindah(-1)">${t("nySebelum")}</button><button type="button" class="bd-t3 em" onclick="_nyPindah(1)">${t("nyLanjut")}</button></div></div>`);
  _nyCAwal(); setTimeout(() => document.querySelector(".ny-c")?.focus({ preventScroll: true }), 60);
}
const _nyPenuh = (k) => _nyTrs().every((tr) => _nyKotak(tr, k)?.value), _nyCx = () => _nyKotak(_nyTrs()[NY.c.i], NY.c.kol);
function _nyCAwal() { const T = _nyTrs(), i = T.findIndex((tr) => !_nyKotak(tr, NY.c.kol).value); NY.c.i = Math.max(0, i); NY.c.buf = null; NY.c.usai = false; _nyCGambar(); }
function _nyCKolom(k) { clearTimeout(NY.jeda); NY.c.kol = k; gkGeser(() => [qs("ny-or")], _nyCAwal, 1); document.querySelector(".ny-c").focus({ preventScroll: true }); }
function _nyCGambar() {
  const T = _nyTrs(), c = NY.c, isi = T.filter((tr) => _nyKotak(tr, c.kol).value).length, w = qs("ny-or"); qs("ny-cb").style.width = Math.round((isi / T.length) * 100) + "%"; document.querySelector(".ny-c").classList.toggle("usai", !!c.usai);
  if (c.usai) return void (w.innerHTML = `<div class="ny-us">${NH_CAP}<h4>${t("nySelesai")}</h4><p>${brT("nySelesaiK", isi, T.length - isi)}</p><div class="ny-kaki"><button type="button" class="btn btn-outline" onclick="${isi < T.length ? "gkGeser(()=>[qs('ny-or')],_nyCAwal,-1)" : "closeModal()"}">${t(isi < T.length ? "nyKosongT" : "nyTabel")}</button><button type="button" class="bd-t3 em" onclick="closeModal();simpanSemuaNilai()">${t("nhSimpan")}</button></div></div>`);
  const tr = T[c.i], n = tr.querySelector(".nh-nm b").textContent; w.innerHTML = `<div class="ny-si nh-papan"><span class="nh-av" data-w="${c.i % 5}" aria-hidden="true">${_nhInisial(n)}</span><div><small>${brT("nySiswaKe", c.i + 1, T.length)}</small><b><bdi>${_abE(n)}</bdi></b></div><output id="ny-v" data-angka-diam aria-live="polite"></output></div>`; _nyCNilai();
}
function _nyCNilai() { const o = qs("ny-v"); if (!o) return; const v = _nyCx().value, k = NILAI_STATE.kkm; o.textContent = (NY.c.buf ?? v.replace(".", ",")) || "–"; o.className = NY.c.buf === null && v ? "lama" : v && k && Number(v) < k ? "kr" : ""; }
function _nyKetik(x) {
  const c = NY.c; if (!c || c.usai) return; clearTimeout(NY.jeda); let b = c.buf ?? (x === "<" ? _nyCx().value.replace(".", ",") : ""); b = x === "<" ? b.slice(0, -1) : x === "," ? (b && !b.includes(",") ? b + "," : b) : (b === "0" ? "" : b) + x; const n = b === "" ? "" : Number(b.replace(",", "."));
  if (n > 100 || /,\d{3}/.test(b)) return void (gkKurangi() || gkGerak(qs("ny-v"), [{ transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 240)); c.buf = b; const i = _nyCx(); i.value = n; i.classList.remove("nl-salah"); _hitungUlangBarisNilai(i.closest("tr")); _tandaiNilaiBelumDisimpan(); _nyCNilai();
  if (x !== "<" && !b.includes(",") && (n === 100 || (b.length === 2 && n > 10))) NY.jeda = setTimeout(() => qs("ny-or") && _nyPindah(1), 650); // 10 menunggu, bisa jadi 100
}
function _nyPindah(d) { const c = NY.c, n = _nyTrs().length; clearTimeout(NY.jeda); if (c.usai || (d < 0 && !c.i)) return; NT.target = c.kol; gkGeser(() => [qs("ny-or")], () => { c.buf = null; if (c.i + d >= n) c.usai = true; else c.i += d; _nyCGambar(); }, d); if (c.usai) _nhCapkan(qs("ny-or")); document.querySelector(".ny-c").focus({ preventScroll: true }); }
function _nyTombol(e) { if (e.target.matches("select") || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (/^\d$/.test(k)) _nyKetik(k); else if (k === "," || k === ".") _nyKetik(","); else if (k === "Backspace") _nyKetik("<"); else if (k === "Enter" && !e.target.matches("button")) _nyPindah(1); else if (k === "ArrowDown" || k === "PageDown") _nyPindah(1); else if (k === "ArrowUp" || k === "PageUp") _nyPindah(-1); else return; e.preventDefault(); }

// ── Isi sama untuk semua ───────────────────────────────────
function nySama() {
  if (!_nySiap()) return; const K = nyKolom(true).map((x) => x[0]), kol = K.find((k) => !k.endsWith("|+") && !_nyPenuh(k)) || K[0]; openModal(`<div class="ny-j"><h3>${t("nySama")}</h3><p class="hr-ket">${_nyKet()}</p><div class="ny-kol"><label><span>${t("nyUntuk")}</span>${_nyPilihKolom("ny-sk", kol, true, "_nySHitung()")}</label><label><span>${t("nySatu")}</span><input id="ny-sv" class="input ny-bsr" type="number" inputmode="decimal" min="0" max="100" step="any" oninput="_nySHitung()"></label></div><label class="ny-cek"><input type="checkbox" id="ny-sh" checked onchange="_nySHitung()"><span>${t("nyHanya")}</span></label><p id="ny-sn" class="hr-ket" role="status"></p><div class="ny-kaki"><button type="button" class="bd-t3 em" id="ny-so" onclick="_nySIsi()"></button></div></div>`); _nySHitung(); setTimeout(() => qs("ny-sv")?.focus(), 60);
}
const _nySData = () => { const k = qs("ny-sk").value, baru = k.endsWith("|+"); return _nyTrs().filter((tr) => !qs("ny-sh").checked || baru || !_nyKotak(tr, k)?.value).map((tr) => tr.dataset.siswa); };
function _nySHitung() { const v = qs("ny-sv").value, n = _nySData().length, o = qs("ny-so"), salah = v !== "" && _nySalah(Number(v)); qs("ny-sn").textContent = salah ? t("nyLuar") : brT("nyAkan", n); o.textContent = brT("nyIsi", n); o.disabled = v === "" || salah || !n; }
async function _nySIsi() { const v = Number(qs("ny-sv").value), k = qs("ny-sk").value, D = _nySData(), timpa = !qs("ny-sh").checked; closeModal(); if ((await _nyIsikan(D.map((id) => ({ id, nilai: [v] })), [k], timpa)) === 0) toast(t("nyIsi0"), "info"); }

const nyAlat = () => `<div class="ny-alat"><button type="button" class="btn btn-accent" onclick="nlTempelNilai()">${_nyI("tempel")}<span>${t("nyTempel")}</span></button><button type="button" class="btn btn-outline" onclick="nyCepat()">${_nyI("cepat")}<span>${t("nyCepat")}</span></button><button type="button" class="btn btn-outline" onclick="nySama()">${_nyI("sama")}<span>${t("nySama")}</span></button></div>`;
