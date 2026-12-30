// ============================================================
//  📄 DOKUMEN CP-ATP — cetak berkop, unduh Word/Excel, dan impor kembali ke Peta Mengajar (src/peta-ajar.js)
//  • Kop dari KOPAM_BAWAAN (sama dengan amplop ujian & surat bank). Tanda tangan hanya Kepala PKBM.
//  • Cetak: kedua semester yang sudah tersimpan. Word/Excel: semester yang sedang dibuka, supaya impornya tidak tertukar.
//  • Impor mencocokkan baris lewat kolom "No"; hasilnya masuk ke layar dulu, guru sendiri yang menekan Simpan.
//  Isi dokumen selalu bahasa Indonesia (dokumen resmi); tombol dan pesannya tiga bahasa.
// ============================================================
Object.assign(I18N.id, {
  dkpTombol: "Dokumen CP-ATP", dkpKet: "Isi dokumen diambil dari peta yang sedang dibuka.", dkpCetak: "Cetak / PDF", dkpCetakK: "Dokumen berkop, siap ditandatangani", dkpWord: "Unduh Word", dkpWordK: "Diisi atau diubah di Word, lalu diimpor", dkpExcel: "Unduh Excel", dkpExcelK: "Diisi atau diubah di Excel, lalu diimpor",
  dkpImpor: "Impor Word / Excel", dkpImporK: "Masukkan kembali berkas yang sudah diisi", dkpSiap: "Menyiapkan dokumen…", dkpUnduhOk: "Berkas terunduh. Setelah diisi, masukkan lagi lewat Impor.", dkpGagal: "Gagal: {0}", dkpJendela: "Izinkan jendela baru untuk mencetak", dkpKosong: "Belum ada peta tersimpan untuk dicetak",
  dkpJenis: "Berkas harus Word (.docx) atau Excel (.xlsx)", dkpBesar: "Berkas terlalu besar, paling besar 5 MB", dkpTakTabel: "Tabel materi tidak ditemukan. Pakai berkas yang diunduh dari sini, dan jangan ubah judul kolomnya.", dkpTakIsi: "Tabelnya masih kosong", dkpLainJ: "Berkas Berbeda", dkpLain: "Berkas ini dibuat untuk {0}. Tetap pakai untuk {1}?", dkpPakai: "Pakai",
  dkpHasil: "Periksa Hasil Impor", dkpUbah: "Diubah", dkpBaru: "Materi baru", dkpHilang: "Tidak ada di berkas, ditandai Lewati", dkpSama: "Tidak ada perubahan. Isi berkas sama dengan peta ini.", dkpBatal: "Batal", dkpMasuk: "Masukkan ke Peta", dkpBerhasil: "Sudah dimasukkan. Periksa, lalu tekan Simpan Draf.", dkpBuku: "Buku", dkpTgl: "Nomor pertemuan diubah", dkpTtdBelum: "Tanda tangan atau stempel belum terbaca. Atur di Pengelola › Struktur Organisasi.",
});
Object.assign(I18N.en, {
  dkpTombol: "CP-ATP Document", dkpKet: "The document is filled from the map you have open.", dkpCetak: "Print / PDF", dkpCetakK: "With letterhead, ready to sign", dkpWord: "Download Word", dkpWordK: "Fill in or edit in Word, then import", dkpExcel: "Download Excel", dkpExcelK: "Fill in or edit in Excel, then import",
  dkpImpor: "Import Word / Excel", dkpImporK: "Bring back the completed file", dkpSiap: "Preparing document…", dkpUnduhOk: "File downloaded. Once filled in, bring it back with Import.", dkpGagal: "Failed: {0}", dkpJendela: "Allow new windows to print", dkpKosong: "No saved map to print yet",
  dkpJenis: "The file must be Word (.docx) or Excel (.xlsx)", dkpBesar: "File is too large, 5 MB at most", dkpTakTabel: "Material table not found. Use the file downloaded from here and keep its column headings.", dkpTakIsi: "The table is still empty", dkpLainJ: "Different File", dkpLain: "This file was made for {0}. Use it for {1} anyway?", dkpPakai: "Use",
  dkpHasil: "Check Import Result", dkpUbah: "Changed", dkpBaru: "New material", dkpHilang: "Missing from the file, marked as Skipped", dkpSama: "No changes. The file matches this map.", dkpBatal: "Cancel", dkpMasuk: "Add to Map", dkpBerhasil: "Added. Check it, then press Save Draft.", dkpBuku: "Book", dkpTgl: "Meeting numbers changed", dkpTtdBelum: "Signature or stamp could not be read. Set it in Pengelola › Organization Structure.",
});
Object.assign(I18N.ar, {
  dkpTombol: "وثيقة CP-ATP", dkpKet: "تُملأ الوثيقة من الخريطة المفتوحة.", dkpCetak: "طباعة / PDF", dkpCetakK: "بترويسة رسمية وجاهزة للتوقيع", dkpWord: "تنزيل Word", dkpWordK: "املأ أو عدّل في Word ثم استورد", dkpExcel: "تنزيل Excel", dkpExcelK: "املأ أو عدّل في Excel ثم استورد",
  dkpImpor: "استيراد Word / Excel", dkpImporK: "أعد الملف بعد تعبئته", dkpSiap: "جارٍ إعداد الوثيقة…", dkpUnduhOk: "تم تنزيل الملف. بعد تعبئته أعده بالاستيراد.", dkpGagal: "فشل: {0}", dkpJendela: "اسمح بفتح نافذة جديدة للطباعة", dkpKosong: "لا توجد خريطة محفوظة للطباعة",
  dkpJenis: "يجب أن يكون الملف Word ‏(.docx) أو Excel ‏(.xlsx)", dkpBesar: "الملف كبير جدًا، الحد الأقصى 5 ميغابايت", dkpTakTabel: "لم يُعثر على جدول المواد. استخدم الملف المنزّل من هنا ولا تغيّر عناوين الأعمدة.", dkpTakIsi: "الجدول ما زال فارغًا", dkpLainJ: "ملف مختلف", dkpLain: "هذا الملف أُعدّ لـ {0}. هل تستخدمه لـ {1}؟", dkpPakai: "استخدم",
  dkpHasil: "مراجعة نتيجة الاستيراد", dkpUbah: "تم تعديلها", dkpBaru: "مواد جديدة", dkpHilang: "غير موجودة في الملف، وُضعت كمتجاوَزة", dkpSama: "لا تغييرات. الملف مطابق لهذه الخريطة.", dkpBatal: "إلغاء", dkpMasuk: "إدراج في الخريطة", dkpBerhasil: "تم الإدراج. راجعها ثم اضغط حفظ المسودة.", dkpBuku: "الكتاب", dkpTgl: "تغيّرت أرقام الحصص", dkpTtdBelum: "تعذّرت قراءة التوقيع أو الختم. اضبطهما في الإدارة › الهيكل التنظيمي.",
});

const DKP = { kepala: null, hasil: null, ttd: null };
const DKP_WARNA = { A: ["#0b4a3c", "#eaf3ef"], Pa: ["#0b2a6b", "#edf1f8"], Pi: ["#7d1a4a", "#f8eef3"] }; // warna dokumen per jenjang, bukan warna layar
const DKP_BK = { "": "", ada: "Ada", tidak: "Tidak ada" };
const _dkpKop = () => { const k = KOPAM_BAWAAN; return { ...k, izin: k.izin.replace(/\s*\/\s*/g, "/") }; };
const _dkpMode = (sem, fn) => { const s = PA.sem; PA.sem = sem; try { return fn(); } finally { PA.sem = s; } };
const dkpTombolHTML = () => `<button class="btn btn-sm btn-ghost" onclick="dkpBuka()">${svgIkon("dkp-dok")} ${t("dkpTombol")}</button>`;

// ── Nama Kepala PKBM dari jabatan (bukan kepala sekolah tiap ruang) ──
async function _dkpKepala() {
  if (DKP.kepala != null) return DKP.kepala;
  try {
    const j = _paData(await supaSemua.from("jabatan_master").select("id").eq("kode", "kepala_pkbm")).map((x) => x.id);
    const g = j.length ? _paData(await supaSemua.from("guru_jabatan").select("guru_id,is_utama").in("jabatan_id", j)) : [];
    const calon = g.sort((a, b) => !!b.is_utama - !!a.is_utama).map((x) => PA.guru.find((y) => y.id === x.guru_id)).find(Boolean);
    DKP.kepala = (calon && calon.nama) || null; // kosong tidak diingat: daftar guru mungkin belum selesai dimuat
  } catch (e) { console.warn("Kepala PKBM:", e); return ""; }
  return DKP.kepala || "";
}
// Tanda tangan & stempel Kepala PKBM: yang diatur di Pengelola › Struktur Organisasi, cadangannya milik Jadwal Ujian (kunci tertutup, lewat server
// dengan akun guru). Hanya dipakai bila namanya memang nama Kepala PKBM. Khusus hasil cetak; Word/Excel tidak memuatnya karena bisa disunting.
async function _dkpTtd() {
  if (DKP.ttd) return DKP.ttd; const kepala = await _dkpKepala(), depan = (x) => String(x || "").split(",")[0].trim().toLowerCase(), h = { ttd: "", cap: "" };
  const pakai = (a, c) => { if (!h.ttd && a && a.img && kepala && depan(a.nama) === depan(kepala)) h.ttd = a.img; if (!h.cap && c && c.img) h.cap = c.img; };
  try { const x = _paData(await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", "bosp:kantor:ttd").eq("ruang_id", "*"))[0], v = (x && x.nilai) || {}; pakai(v.kepala, v.cap); } catch (e) { console.warn("Tanda tangan:", e); }
  for (const r of new Set([PA.ruang, "Pa"])) { if (h.ttd && h.cap) break; const [a, c] = await Promise.all(["ttd:kepala_sekolah", "ttd:stempel"].map((kunci) => _kvServer("baca", { r, kunci }).then((y) => y.isi).catch(() => null))); pakai(a, c); }
  if (h.ttd && h.cap) DKP.ttd = h; return h;
}
// tanggal dokumen = terakhir isinya berubah (td, dicatat saat menyimpan); yang belum disimpan = hari ini
function _dkpTanggal(p) { return new Date(Math.max(...p.map((x) => (x && (x.td || x.t)) || Date.now()))).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }); }
// nomor pertemuan tiap TP: [1,2,3,7] → "1–3, 7"
function _dkpRentang(n) { const h = []; n.forEach((x) => { const a = h[h.length - 1]; if (a && x === a[1] + 1) a[1] = x; else h.push([x, x]); }); return h.map(([a, b]) => (a === b ? String(a) : `${a}–${b}`)).join(", "); }
function _dkpAngka(s) {
  const h = new Set();
  String(s || "").split(/[,;&]|\bdan\b/i).forEach((x) => { const m = x.trim().match(/^(\d{1,3})(?:\s*(?:[-–—]|s\/d|s\.d\.?|sampai)\s*(\d{1,3}))?$/i); if (!m) return; const a = +m[1], b = +(m[2] || m[1]); for (let i = a; i <= Math.min(b, a + 60); i++) if (i > 0) h.add(i); });
  return [...h].sort((a, b) => a - b);
}
// semua yang dibutuhkan satu dokumen
async function _dkpData(k, m, p, sem = PA.sem) {
  const mp = _paMapel(m), kl = _paKelas(k), tk = _paTingkat(kl.nama_kelas), bg = _paBagian(mp, tk), fase = _paFase(tk), cp = [], nmEl = {};
  for (const id of new Set(bg.map((b) => b.cp).filter(Boolean))) {
    const d = await _cpMuatMapel(id), f = d && d.fase[fase]; if (!f) continue;
    cp.push({ id, nama: _cpJudulRapi(d.nama), elemen: f.elemen }); f.elemen.forEach((e, i) => (nmEl[`${id}|${i + 1}`] = e.nama));
  }
  const r = _dkpMode(sem, () => _paRingkas(k, m, p)), tgl = (p && p.tgl) || {}, pt = {};
  r.s.slot.forEach((s, i) => (tgl[s.k] || []).forEach((id) => (pt[id] = pt[id] || []).push([i + 1, s.d])));
  const guru = (_paPasangan().find((x) => x.k === k && x.m === m) || { g: [] }).g;
  return { k, m, p, sem, mapel: mp.nama_mapel || "", kelas: kl.nama_kelas || "", tk, fase, kitab: !bg.length, cp, nmEl, r, pt, guru: [...guru].map((id) => (PA.guru.find((g) => g.id === id) || {}).nama).filter(Boolean).join("; "), kepala: await _dkpKepala() };
}
const _dkpKelas = (d) => (/kelas/i.test(d.kelas) ? d.kelas : "Kelas " + d.kelas);
const _dkpProgram = (d) => `${_paPaket(d.tk)} (setara ${d.tk <= 6 ? "SD" : d.tk <= 9 ? "SMP" : "SMA"})`;
const _dkpNama = (d) => `CP-ATP ${d.mapel} ${_dkpKelas(d)} ${_paSemNm(d.sem)} ${PA.th}`.replace(/[\\/:*?"<>|]+/g, "-");
const _dkpJudul = (d) => (d.kitab ? "Target Pembelajaran Mapel Agama" : "Capaian dan Alur Tujuan Pembelajaran");
const _dkpElemen = (d, x) => d.nmEl[`${x.cp}|${x.el}`] || x.bg || "";
const _dkpStatus = (p) => (PA.ed && PA.ed === p ? (PA.kotor || PA.ed.baru ? "Draf, belum disimpan" : PA_STATUS[_paStatus((PA.peta[p.k] || {})[p.m])][0]) : PA_STATUS[_paStatus(p)][0]);
const DKP_ACUAN = () => `${CP_VERSI[CP_VERSI.length - 1].judul}, ${CP_VERSI[CP_VERSI.length - 1].dasar.replace("Keputusan Kepala BSKAP Nomor", "Kepka BSKAP")}`;
const DKP_CATATAN = "Inti: dibahas penuh. Ringkas: dibahas singkat. Bila siswa yang paham di bawah 75%, materi disarankan diulang.";

// ── Jendela pilihan ──
function dkpBuka() {
  const E = PA.ed; if (!E) return; const boleh = _paBolehSusun(E.k, E.m);
  const b = (ikon, jd, ket, aksi) => `<button class="dkp-pil" onclick="${aksi}"><i>${svgIkon(ikon)}</i><span><b>${t(jd)}</b><small>${t(ket)}</small></span></button>`;
  openModal(`<div class="sp-modal"><h3 class="dkp-jd">${t("dkpTombol")}</h3><p class="bsp-ket"><b>${_paE(_paMapel(E.m).nama_mapel)} · ${_paE(_paKelas(E.k).nama_kelas)} · ${_paSemNm()} ${PA.th}</b><br>${t("dkpKet")}</p>
    <div class="dkp-daftar">${b("dkp-cetak", "dkpCetak", "dkpCetakK", `paCetak('${E.k}','${E.m}')`)}${b("dkp-dok", "dkpWord", "dkpWordK", "dkpUnduh('word')")}${b("dkp-tabel", "dkpExcel", "dkpExcelK", "dkpUnduh('excel')")}${boleh ? b("dkp-masuk", "dkpImpor", "dkpImporK", "document.getElementById('dkp-berkas').click()") : ""}</div>
    <input type="file" id="dkp-berkas" accept=".docx,.xlsx" hidden onchange="dkpImpor(this)"></div>`);
}

// ── Cetak ──
function _dkpJendela() {
  const w = window.open("", "_blank"); if (!w) { toast(t("dkpJendela"), "err"); return null; }
  const [tua, lembut] = DKP_WARNA[PA.ruang] || DKP_WARNA.Pa;
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><base href="${_paE(new URL(".", location.href).href)}"><title>Dokumen CP-ATP</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}html{background:#e4e8ee}body{margin:0;font:9pt/1.45 "Plus Jakarta Sans",Calibri,"Segoe UI",Arial,sans-serif;color:#1c2433;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.alat{position:sticky;top:0;z-index:5;padding:10px 16px;background:#fff;border-bottom:1px solid #d5dbe5;text-align:end}.alat button{min-height:44px;padding:0 22px;border:0;border-radius:10px;background:${tua};color:#fff;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer}
.lb{position:relative;width:297mm;height:209.9mm;margin:16px auto;padding:10mm 15mm 0;background:#fff;box-shadow:0 2px 14px rgba(20,30,50,.14);overflow:hidden}.lb::before{content:"";position:absolute;top:0;left:0;right:0;height:3mm;background:${tua}}.isi{height:186mm}
.kaki{position:absolute;left:15mm;right:15mm;bottom:6.5mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#6a7487}
.kop{display:flex;align-items:center;gap:5mm;padding-bottom:3.5mm;border-bottom:.8pt solid #cfd6e1}.kop img{width:19mm;height:19mm;object-fit:contain}.kop .s{font-size:8pt;color:#566076}.kop .a{font-size:17pt;line-height:1.2;font-weight:800;color:${tua}}.kop .b{font-size:8.2pt}.kop .kn{margin-inline-start:auto;width:100mm;text-align:end;font-size:7.8pt;line-height:1.5;color:#566076}
.jd{display:flex;align-items:flex-end;justify-content:space-between;gap:10mm;padding:3.6mm 0 2.6mm}.jd h1{margin:0;font-size:18pt;line-height:1.2;font-weight:800}.jd p{margin:.8mm 0 0;font-size:9.5pt;color:#566076}.jd .mp{flex:none;max-width:105mm;padding:2.4mm 5mm;border-radius:2mm;background:${tua};color:#fff}.jd .mp b{display:block;font-size:12.5pt;line-height:1.25}.jd .mp span{font-size:8.5pt}
.id{display:grid;grid-template-columns:52mm 62mm 1fr 52mm;gap:2mm 6mm;padding:2mm 5mm;border-radius:2mm;background:${lembut}}.id span{display:block;font-size:7.4pt;color:#566076}.id b{font-size:9.2pt;font-weight:600}
h2{display:flex;align-items:baseline;justify-content:space-between;margin:0;padding:3.6mm 0 1.6mm;font-size:11.5pt;font-weight:700;color:${tua}}h2 small{font-size:8.2pt;font-weight:500;color:#566076}
table{width:100%;border-collapse:collapse}th{padding:1.7mm 2.2mm;text-align:start;font-size:8pt;font-weight:700;color:#fff;background:${tua}}th:first-child{border-radius:1.2mm 0 0 1.2mm}th:last-child{border-radius:0 1.2mm 1.2mm 0}td{padding:1.7mm 2.2mm;vertical-align:top;border-bottom:.6pt solid #dce1ea}
.dt td{font-size:8.6pt}.dt td b{font-size:9pt}.dt small{display:block;color:#6a7487;font-size:7.6pt}.dt .no{font-weight:700;color:${tua}}.cp td{font-size:7.8pt;line-height:1.36;padding-top:1.1mm;padding-bottom:1.1mm}.cp td b{color:${tua};font-size:8.4pt}
.dl{white-space:nowrap}.dl::before{content:"";display:inline-block;width:2mm;height:2mm;margin-inline-end:1.5mm;border-radius:50%;border:.9pt solid ${tua}}.dl.inti::before{background:${tua}}.tg{text-align:center!important}.ket{margin:0;padding-top:2mm;font-size:7.8pt;color:#566076}
.ttd{display:flex;justify-content:flex-end;padding-top:5mm}.ttd>div{width:78mm;text-align:center;font-size:9.2pt}.ttd .r{position:relative;height:26mm}.ttd .r img{position:absolute}.ttd .tt{left:50%;top:1mm;height:22mm;max-width:58mm;transform:translateX(-38%);object-fit:contain}.ttd .cap{left:7mm;top:.5mm;height:28mm;opacity:.9;mix-blend-mode:multiply}.ttd b{position:relative;font-weight:700}
@media print{html{background:none}.alat{display:none}.lb{margin:0;box-shadow:none;break-after:page}.lb:last-child{break-after:auto}}</style>
</head><body><div class="alat"><button onclick="print()">${_paE(t("dkpCetak"))}</button></div><div id="dok"><p style="padding:24px">${_paE(t("dkpSiap"))}</p></div></body></html>`); w.document.close(); return w;
}
const _dkpHuruf = (w) => Promise.race([Promise.all([400, 600, 700, 800].map((b) => w.document.fonts.load(`${b} 12px "Plus Jakarta Sans"`))), new Promise((ok) => setTimeout(ok, 3000))]).catch(() => {});
// rencana yang sudah disahkan dicetak apa adanya, walaupun jadwal berjalannya sudah bergeser (peta-realisasi.js)
const _dkpResmi = (p) => (p && p.status === "disahkan" && p.rk && p.rk.s === "sah" ? { ...p, tgl: p.rk.tgl, buku: p.rk.buku || p.buku } : p);
async function dkpCetak(daftar) {
  const w = _dkpJendela(); if (!w) return;
  try {
    // semester lain ikut dicetak bila sudah tersimpan
    const lain = PA.sem === "ganjil" ? "genap" : "ganjil", kelas = [...new Set(daftar.map((x) => x.k))];
    const kunci = _dkpMode(lain, () => kelas.map((k) => _paKunciPeta(k))), peta2 = Object.fromEntries(_paData(await _paDb("kuliah_pengaturan", "kunci,nilai").in("kunci", kunci)).map((x) => [x.kunci.split(":")[3], x.nilai || {}]));
    const semua = [];
    for (const x of daftar) {
      const q = (peta2[x.k] || {})[x.m], d = [await _dkpData(x.k, x.m, _dkpResmi(x.p))]; if (_paStatus(q) !== "kosong") d.push(await _dkpData(x.k, x.m, _dkpResmi(q), lain));
      semua.push(d.sort((a, b) => (a.sem === "ganjil" ? 0 : 1) - (b.sem === "ganjil" ? 0 : 1)));
    }
    const ttd = await _dkpTtd(); if (w.closed) return; if (!ttd.ttd || !ttd.cap) toast(t("dkpTtdBelum"), "warn");
    await _dkpHuruf(w); if (w.closed) return;
    const dok = w.document.getElementById("dok"); dok.innerHTML = "";
    semua.forEach((d) => _dkpSusunHalaman(w.document, dok, _dkpHtml(d, ttd), `PKBM Al-Umm Barabai · ${_dkpJudul(d[0])} · ${d[0].mapel} ${_dkpKelas(d[0])}`));
    w.document.title = semua.length === 1 ? _dkpNama(semua[0][0]) : `Buku Kurikulum ${PA_RUANG[PA.ruang].nama} ${PA.th}`.replace(/\//g, "-");
  } catch (e) { console.error(e); if (!w.closed) w.close(); toast(brT("dkpGagal", e.message || e), "err"); }
}
function _dkpIdentitas(d, s) {
  return [["Program", _dkpProgram(d)], ["Tahun Pelajaran", PA.th], ["Mata Pelajaran", d.mapel], ["Semester", s.map((x) => _paSemNm(x.sem)).join(" dan ")], [d.kitab ? "Kelas" : "Kelas / Fase", d.kitab ? _dkpKelas(d) : `${_dkpKelas(d)} / Fase ${d.fase}`], ["Guru Mapel", d.guru || "–"], [d.kitab ? "Kitab yang Dipakai" : "Buku yang Dipakai", [...new Set(s.map((x) => String((x.p && x.p.buku) || "").trim()).filter(Boolean))].join("; ")], ["Status", s.map((x) => (new Set(s.map((y) => _dkpStatus(y.p))).size > 1 ? _paSemNm(x.sem) + ": " : "") + _dkpStatus(x.p)).filter((v, i, a) => a.indexOf(v) === i).join("; ")]];
}
function _dkpKopHtml() { const K = _dkpKop(), e = _paE; return `<div class="kop"><img src="assets/logo-pkbm-256.png" alt=""><div><div class="s">Pusat Kegiatan Belajar Masyarakat</div><div class="a">${e(K.lembaga)}</div><div class="b">${e(K.izin)} · NPSN: ${e(K.npsn)}</div></div><div class="kn">${e(K.alamat)}<br>${K.alamat2.split(" · ").map(e).join("<br>")}</div></div>`; }
function _dkpHtml(s, T = {}) {
  const d = s[0], e = _paE, idn = _dkpIdentitas(d, s), huruf = ["A", "B", "C", "D"]; let h = 0;
  const kepala = d.kitab ? `<th style="width:46mm">Bab / Fasal Kitab</th><th>Target: siswa mampu…</th><th style="width:52mm">Cara Mengecek Paham</th><th style="width:20mm">Halaman</th><th style="width:20mm">Kedalaman</th><th style="width:33mm">Pertemuan</th>` : `<th style="width:31mm">Elemen CP</th><th>Materi dan Tujuan Pembelajaran</th><th style="width:56mm">Cek Paham</th><th style="width:20mm">Kedalaman</th><th style="width:24mm">Ada di Buku</th><th style="width:33mm">Pertemuan</th>`;
  const tglDok = _dkpTanggal(s.map((x) => x.p));
  return `${_dkpKopHtml()}
    <div class="jd"><div><h1>${_dkpJudul(d)}</h1><p>Tahun Pelajaran ${e(PA.th)} · Semester ${s.map((x) => _paSemNm(x.sem)).join(" dan ")}</p></div><div class="mp"><b>${e(d.mapel)}</b><span>${e(_dkpKelas(d))}${d.kitab ? "" : ` · Fase ${d.fase}`}</span></div></div>
    <div class="id">${[0, 5, 6, 7].map((i) => `<div><span>${idn[i][0]}</span><b>${e(idn[i][1] || "–")}</b></div>`).join("")}</div>
    ${d.cp.length ? `<h2>${huruf[h++]}. Capaian Pembelajaran Fase ${d.fase}</h2>${d.cp.map((c) => `<table class="cp"><thead><tr><th style="width:34mm">Elemen</th><th>${d.cp.length > 1 ? e(c.nama) : "Capaian Pembelajaran"}</th></tr></thead><tbody>${c.elemen.map((x) => `<tr><td><b>${e(x.nama)}</b></td><td>${x.cp.map(e).join("<br>")}</td></tr>`).join("")}</tbody></table>`).join("")}<p class="ket">Acuan: ${e(DKP_ACUAN())}</p>` : ""}
    ${s.map((x) => `<h2>${huruf[h++]}. Semester ${_paSemNm(x.sem)}<small>${x.r.pakai.length} materi · ${x.r.s.slot.length} pertemuan</small></h2><table class="dt"><thead><tr><th class="tg" style="width:13mm">No</th>${kepala}</tr></thead><tbody>${x.r.pakai.map((z) => {
      const pt = x.pt[z.id] || [], ptH = `${_dkpRentang(pt.map((a) => a[0])) || "–"}${pt.length ? `<small>${pt.map((a) => _spTgl(a[1])).join(", ")}</small>` : ""}`;
      return d.kitab ? `<tr><td class="tg no">${e(z.no)}</td><td><b>${e(z.j)}</b></td><td>${e(z.t)}</td><td>${e(z.n)}</td><td>${e(z.hl)}</td><td><span class="dl ${z.pr}">${PA_PR[z.pr][0]}</span></td><td>${ptH}</td></tr>`
        : `<tr><td class="tg no">${e(z.no)}</td><td>${e(_dkpElemen(x, z))}</td><td><b>${e(z.j)}</b><br>${e(z.t)}</td><td>${e(z.n)}</td><td><span class="dl ${z.pr}">${PA_PR[z.pr][0]}</span></td><td>${DKP_BK[_paBk(z)] || "–"}</td><td>${ptH}</td></tr>`; }).join("")}</tbody></table>${x.r.lewati.length ? `<p class="ket"><b>Tidak dipakai semester ini:</b> ${x.r.lewati.map((z) => e(z.j) + (z.als ? ` (${e(z.als)})` : "")).join("; ")}</p>` : ""}`).join("")}
    <p class="ket">${DKP_CATATAN}</p><div class="ttd"><div>Barabai, ${tglDok}<br>Kepala PKBM Al-Umm Barabai<div class="r">${T.ttd ? `<img class="tt" src="${e(T.ttd)}" alt="">` : ""}${T.ttd && T.cap ? `<img class="cap" src="${e(T.cap)}" alt="">` : ""}</div>${d.kepala ? `<b>${e(d.kepala)}</b>` : "(....................................)"}</div></div>`;
}
// bagi isi ke lembar A4: tabel dipotong antarbaris dan kepala tabelnya diulang
function _dkpSusunHalaman(doc, dok, html, kaki) {
  const src = doc.createElement("div"); src.innerHTML = html; const lembar = []; let isi;
  const baru = () => { const l = doc.createElement("section"); l.className = "lb"; isi = doc.createElement("div"); isi.className = "isi"; l.appendChild(isi); dok.appendChild(l); lembar.push(l); };
  const luber = () => { const a = isi.lastElementChild; return a && a.getBoundingClientRect().bottom > isi.getBoundingClientRect().bottom + .5; };
  // judul bagian yang tertinggal sendirian di bawah halaman ikut pindah
  const pindah = (el) => { const j = el.previousElementSibling; el.remove(); const bawa = j && j.tagName === "H2" ? j : null; if (bawa) bawa.remove(); baru(); if (bawa) isi.appendChild(bawa); isi.appendChild(el); };
  baru();
  [...src.children].forEach((el) => {
    if (el.tagName !== "TABLE" || !el.tHead) { isi.appendChild(el); if (luber() && isi.children.length > 1) pindah(el); return; }
    const baris = [...el.tBodies[0].rows], salin = () => { const x = el.cloneNode(false); x.appendChild(el.tHead.cloneNode(true)); x.appendChild(doc.createElement("tbody")); return x; };
    let tb = salin(); isi.appendChild(tb);
    baris.forEach((r) => {
      tb.tBodies[0].appendChild(r); if (!luber()) return;
      if (tb.tBodies[0].rows.length === 1) { if (isi.children.length > 1) pindah(tb); return; }
      r.remove(); baru(); tb = salin(); isi.appendChild(tb); tb.tBodies[0].appendChild(r);
    });
  });
  // tanda tangan tidak boleh sendirian di halaman terakhir: bawa baris terakhir tabel
  const akhir = lembar[lembar.length - 1].firstElementChild;
  if (lembar.length > 1 && !akhir.querySelector("table")) {
    const tbl = [...lembar[lembar.length - 2].querySelectorAll("table.dt")].pop();
    if (tbl && tbl.tBodies[0].rows.length > 2) { const x = tbl.cloneNode(false); x.appendChild(tbl.tHead.cloneNode(true)); const b = doc.createElement("tbody"); b.append(...[...tbl.tBodies[0].rows].slice(-2)); x.appendChild(b); const ket = []; for (let n = tbl.nextElementSibling; n; n = n.nextElementSibling) ket.push(n); akhir.prepend(x, ...ket); }
  }
  lembar.forEach((l, i) => { const f = doc.createElement("div"); f.className = "kaki"; const a = doc.createElement("span"), b = doc.createElement("span"); a.textContent = kaki; b.textContent = `Halaman ${i + 1} dari ${lembar.length}`; f.append(a, b); l.appendChild(f); });
}

// ── Unduh Word / Excel ──
const DKP_KOL = { umum: ["No", "Elemen CP", "Materi", "Tujuan Pembelajaran", "Cek Paham", "Kedalaman", "Ada di Buku", "Pertemuan"], kitab: ["No", "Bab / Fasal Kitab", "Target: siswa mampu…", "Cara Mengecek Paham", "Halaman", "Kedalaman", "Pertemuan"] };
function _dkpBaris(d) {
  return d.r.tp.map((x) => { const pt = _dkpRentang((d.pt[x.id] || []).map((a) => a[0])), pr = PA_PR[x.pr] ? PA_PR[x.pr][0] : ""; return d.kitab ? [x.no, x.j, x.t, x.n, x.hl, pr, pt] : [x.no, _dkpElemen(d, x), x.j, x.t, x.n, pr, DKP_BK[_paBk(x)], pt]; }).map((b) => b.map((v) => String(v == null ? "" : v)));
}
const _dkpKode = (d) => `Kode berkas: ${PA.ruang}|${PA.th}|${d.sem}|${d.mapel}|${d.kelas}`;
const DKP_CARA = "Cara mengisi: ubah isi tabel, hapus baris yang tidak perlu, atau tambah baris baru dengan kolom No dikosongkan. Judul kolom jangan diubah. Kedalaman diisi Inti, Ringkas, atau Lewati. Pertemuan diisi nomor, misalnya 1–2.";
async function dkpUnduh(jenis) {
  const E = PA.ed; if (!E) return; toast(t("dkpSiap"), "info");
  try {
    const d = await _dkpData(E.k, E.m, E), blob = jenis === "word" ? await _dkpWord(d) : await _dkpExcel(d);
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${_dkpNama(d)}.${jenis === "word" ? "docx" : "xlsx"}`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    toast(t("dkpUnduhOk"), "ok");
  } catch (e) { console.error(e); toast(brT("dkpGagal", e.message || e), "err"); }
}
async function _dkpWord(d) {
  const JSZip = await _rcMuatJSZip(), z = new JSZip(), K = _dkpKop(), [tua] = (DKP_WARNA[PA.ruang] || DKP_WARNA.Pa).map((x) => x.slice(1)), L = 15138;
  const X = (s) => _paE(String(s == null ? "" : s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ""));
  const R = (s, o = {}) => `<w:r><w:rPr>${o.f ? `<w:rFonts w:ascii="${o.f}" w:hAnsi="${o.f}" w:cs="${o.f}"/>` : ""}${o.b ? "<w:b/>" : ""}${o.u ? '<w:u w:val="single"/>' : ""}${o.c ? `<w:color w:val="${o.c}"/>` : ""}<w:sz w:val="${o.z || 19}"/></w:rPr>${String(s == null ? "" : s).split("\n").map((x, i) => `${i ? "<w:br/>" : ""}<w:t xml:space="preserve">${X(x)}</w:t>`).join("")}</w:r>`;
  // urutan elemen rPr mengikuti skema: rFonts, b, color, sz, u
  const RR = (s, o) => R(s, o).replace(/(<w:u [^>]*\/>)(.*?)(<w:sz [^>]*\/>)/, "$2$3$1");
  const P = (isi, o = {}) => `<w:p><w:pPr>${o.kn ? "<w:keepNext/>" : ""}<w:spacing w:before="${o.sb || 0}" w:after="${o.sa || 0}"/>${o.ind ? `<w:ind w:left="${o.ind}"/>` : ""}<w:jc w:val="${o.al || "left"}"/></w:pPr>${isi}</w:p>`;
  const garis = (n, w, c = "7C8594") => ["top", "left", "bottom", "right", "insideH", "insideV"].map((s) => `<w:${s} w:val="${n}" w:sz="${w}" w:space="0" w:color="${c}"/>`).join("");
  const TB = (lebar, baris, polos) => `<w:tbl><w:tblPr><w:tblW w:w="${L}" w:type="dxa"/><w:tblBorders>${polos ? garis("nil", 0) : garis("single", 4, "D3DAE5").replace(/<w:(left|right|insideV) w:val="single"/g, '<w:$1 w:val="nil"')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${lebar.map((x) => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid>${baris.join("")}</w:tbl>`;
  const TR = (lebar, sel, kepala) => `<w:tr><w:trPr><w:cantSplit/>${kepala ? "<w:tblHeader/>" : ""}</w:trPr>${sel.map((s, i) => `<w:tc><w:tcPr><w:tcW w:w="${lebar[i]}" w:type="dxa"/>${kepala ? `<w:shd w:val="clear" w:color="auto" w:fill="${tua}"/>` : ""}</w:tcPr>${s}</w:tc>`).join("")}</w:tr>`;
  let nSdt = 100;
  const pilih = (v, opsi) => `<w:sdt><w:sdtPr><w:id w:val="${++nSdt}"/><w:dropDownList>${opsi.map((x) => `<w:listItem w:displayText="${x}" w:value="${x}"/>`).join("")}</w:dropDownList></w:sdtPr><w:sdtContent>${R(v || " ", { z: 18 })}</w:sdtContent></w:sdt>`;
  const kol = DKP_KOL[d.kitab ? "kitab" : "umum"], lb = d.kitab ? [700, 3000, 4838, 2900, 1200, 1250, 1250] : [700, 1750, 2700, 4188, 2450, 1150, 950, 1250], iP = kol.indexOf("Kedalaman"), iB = kol.indexOf("Ada di Buku");
  const isi = _dkpBaris(d); if (!isi.length) for (let i = 0; i < 12; i++) isi.push(kol.map(() => ""));
  const idn = _dkpIdentitas(d, [d]), li = [2200, 5369, 2200, 5369], h2 = (s) => P(R(s, { b: 1, z: 22, c: tua }), { sb: 200, sa: 80, kn: 1 });
  let logo = null; try { const r = await fetch("assets/logo-pkbm-256.png"); if (r.ok) logo = await r.arrayBuffer(); } catch (e) { console.warn("Logo dilewati:", e); }
  const gbr = logo ? `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="756000" cy="756000"/><wp:docPr id="1" name="Logo"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="756000" cy="756000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>` : "";
  const tg = { al: "center" }, lk = [1450, 7388, 6300], lc = [2300, 12838];
  const kop = TB(lk, [TR(lk, [P(gbr), P(R("Pusat Kegiatan Belajar Masyarakat", { z: 17, c: "566076" })) + P(R(K.lembaga, { b: 1, z: 34, c: tua })) + P(R(`${K.izin} · NPSN: ${K.npsn}`, { z: 17 })), P(R(K.alamat, { z: 16, c: "566076" }), { al: "right", sb: 60 }) + P(R(K.alamat2, { z: 16, c: "566076" }), { al: "right" })])], true)
    + `<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="18" w:space="1" w:color="${tua}"/></w:pBdr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>`;
  const badan = kop + P(R(_dkpJudul(d).toUpperCase(), { b: 1, z: 26 }), tg) + P(R(`Semester ${_paSemNm(d.sem)} Tahun Pelajaran ${PA.th}`), { al: "center", sa: 120 })
    + TB(li, [0, 2, 4, 6].map((i) => TR(li, [P(R(idn[i][0])), P(R(idn[i][1], { b: 1 })), P(R(idn[i + 1][0])), P(R(idn[i + 1][1], { b: 1 }))])), true)
    + (d.cp.length ? h2(`A. Capaian Pembelajaran Fase ${d.fase}`) + d.cp.map((c) => TB(lc, [TR(lc, [P(R("Elemen", { b: 1, z: 18, c: "FFFFFF" })), P(R(d.cp.length > 1 ? c.nama : "Capaian Pembelajaran", { b: 1, z: 18, c: "FFFFFF" }))], true), ...c.elemen.map((x) => TR(lc, [P(R(x.nama, { b: 1, z: 17 })), x.cp.map((y) => P(R(y, { z: 17 }))).join("")]))])).join(P("")) + P(R(`Acuan: ${DKP_ACUAN()}`, { z: 17 }), { sb: 60 }) : "")
    + h2(`${d.cp.length ? "B" : "A"}. ${d.kitab ? "Target" : "Alur Tujuan Pembelajaran"} Semester ${_paSemNm(d.sem)}`) + P(R(DKP_CARA, { z: 17, c: "555555" }), { sa: 80, kn: 1 })
    + TB(lb, [TR(lb, kol.map((x) => P(R(x, { b: 1, z: 18, c: "FFFFFF" }))), true), ...isi.map((b) => TR(lb, b.map((v, i) => P(i === iP ? pilih(v, ["Inti", "Ringkas", "Lewati"]) : i === iB ? pilih(v, ["Ada", "Tidak ada"]) : R(v, { z: 18, b: kol[i] === "Materi" || kol[i].startsWith("Bab") })))))])
    + P(R(DKP_CATATAN, { z: 17 }), { sb: 80, sa: 160 })
    + [[`Barabai, ${_dkpTanggal([d.p])}`, 0], ["Kepala PKBM Al-Umm Barabai", 900], [d.kepala || "(....................................)", 0]].map(([s, a], i) => P(RR(s, { b: i === 2 && !!d.kepala, u: i === 2 && !!d.kepala }), { al: "center", ind: 9800, sa: a, kn: i < 2 })).join("")
    + P(R(_dkpKode(d), { z: 14, c: "888888" }), { sb: 160 });
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"', xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", ct = "application/vnd.openxmlformats-officedocument.wordprocessingml.";
  const fld = (k) => `<w:fldSimple w:instr="${k}">${R("1", { z: 16 })}</w:fldSimple>`;
  z.file("[Content_Types].xml", `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${ct}footer+xml"/></Types>`);
  z.file("_rels/.rels", `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/></Relationships>`);
  z.file("word/_rels/document.xml.rels", `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${logo ? `<Relationship Id="rId1" Type="${rel}/image" Target="media/logo.png"/>` : ""}<Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId3" Type="${rel}/footer" Target="footer1.xml"/></Relationships>`);
  if (logo) z.file("word/media/logo.png", logo);
  z.file("word/styles.xml", `${xml}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`);
  z.file("word/footer1.xml", `${xml}<w:ftr ${ns}>${P(R(`PKBM Al-Umm Barabai · ${d.mapel} ${_dkpKelas(d)} · Halaman `, { z: 16 }) + fld("PAGE") + R(" dari ", { z: 16 }) + fld("NUMPAGES"), { al: "right" })}</w:ftr>`);
  z.file("word/document.xml", `${xml}<w:document ${ns}><w:body>${badan}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="680" w:right="850" w:bottom="794" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return z.generateAsync({ type: "blob", mimeType: ct + "document", compression: "DEFLATE" });
}
async function _dkpExcel(d) {
  if (typeof ExcelJS === "undefined") throw new Error("pustaka Excel belum termuat, muat ulang halaman");
  const wb = new ExcelJS.Workbook(), K = _dkpKop(), [tua] = (DKP_WARNA[PA.ruang] || DKP_WARNA.Pa).map((x) => "FF" + x.slice(1).toUpperCase()), kol = DKP_KOL[d.kitab ? "kitab" : "umum"], N = kol.length;
  const hal = { pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: .5, right: .5, top: .5, bottom: .5, header: .2, footer: .2 } } }, g = { style: "thin", color: { argb: "FFD3DAE5" } }, kotak = { top: g, bottom: g, left: g, right: g };
  const ws = wb.addWorksheet("ATP", hal), lb = d.kitab ? [7, 30, 52, 32, 12, 12, 14] : [8, 20, 28, 46, 32, 12, 13, 14]; lb.forEach((x, i) => (ws.getColumn(i + 1).width = x));
  const tulis = (b, s, o = {}) => { ws.mergeCells(b, o.dari || 1, b, N); Object.assign(ws.getCell(b, o.dari || 1), { value: s, font: { name: o.f || "Calibri", size: o.z || 10, bold: !!o.b, color: { argb: o.c || "FF111111" } }, alignment: { horizontal: o.al || "center", vertical: "middle", wrapText: !!o.wr } }); };
  tulis(1, K.lembaga, { z: 18, b: 1, c: tua }); tulis(2, `${K.izin} · NPSN: ${K.npsn}`); tulis(3, K.alamat, { z: 9, c: "FF566076" }); tulis(4, K.alamat2, { z: 9, c: "FF566076" }); ws.getRow(1).height = 26;
  for (let c = 1; c <= N; c++) ws.getCell(4, c).border = { bottom: { style: "medium", color: { argb: tua } } };
  try { const r = await fetch("assets/logo-pkbm-256.png"); if (r.ok) ws.addImage(wb.addImage({ buffer: await r.arrayBuffer(), extension: "png" }), { tl: { col: .3, row: .15 }, ext: { width: 78, height: 78 } }); } catch (e) { console.warn("Logo dilewati:", e); }
  tulis(6, _dkpJudul(d).toUpperCase(), { z: 14, b: 1 }); tulis(7, `Semester ${_paSemNm(d.sem)} Tahun Pelajaran ${PA.th}`);
  let b = 9; const rl = N - 3; _dkpIdentitas(d, [d]).forEach(([a, v], i) => { // dua lajur, supaya tanda tangan muat di halaman pertama
    const kn = i % 2, c1 = kn ? rl : 1, c2 = kn ? rl + 1 : 3, akhir = kn ? N : rl - 1; if (!kn) ws.mergeCells(b, 1, b, 2); ws.getCell(b, c1).value = a; if (akhir > c2) ws.mergeCells(b, c2, b, akhir);
    Object.assign(ws.getCell(b, c2), { value: v, font: { bold: true }, numFmt: "@", alignment: { horizontal: "left" } }); if (kn) b++;
  });
  b++; tulis(b, DKP_CARA, { al: "left", wr: 1, z: 9, c: "FF555555" }); ws.getRow(b).height = 28; b++;
  const kpl = ws.getRow(b); kpl.height = 22; kol.forEach((x, i) => Object.assign(kpl.getCell(i + 1), { value: x, font: { bold: true, color: { argb: "FFFFFFFF" } }, fill: { type: "pattern", pattern: "solid", fgColor: { argb: tua } }, border: kotak, alignment: { vertical: "middle", horizontal: "center", wrapText: true } })); hal.baris = b; b++;
  const isi = _dkpBaris(d), kosong = isi.length ? 3 : 12; for (let i = 0; i < kosong; i++) isi.push(kol.map(() => ""));
  const iP = kol.indexOf("Kedalaman"), iB = kol.indexOf("Ada di Buku");
  isi.forEach((r) => {
    let tinggi = 1; r.forEach((v, i) => { const c = ws.getCell(b, i + 1); Object.assign(c, { value: v || null, numFmt: "@", border: kotak, font: { size: 10, bold: kol[i] === "Materi" || kol[i].startsWith("Bab") }, alignment: { vertical: "top", wrapText: true, horizontal: i === 0 ? "center" : "left" } }); tinggi = Math.max(tinggi, Math.ceil(v.length / (lb[i] * .95)));
      if (i === iP || i === iB) c.dataValidation = { type: "list", allowBlank: true, formulae: [i === iP ? '"Inti,Ringkas,Lewati"' : '"Ada,Tidak ada"'] }; });
    ws.getRow(b).height = Math.max(18, tinggi * 13.5 + 4); b++;
  });
  tulis(b, "Keterangan: " + DKP_CATATAN, { al: "left", z: 9 }); b++;
  [[`Barabai, ${_dkpTanggal([d.p])}`], ["Kepala PKBM Al-Umm Barabai"], [""], [""], [d.kepala || "(....................................)", !!d.kepala]].forEach(([s, tb]) => { tulis(b, s, { dari: N - 3, b: tb }); b++; });
  tulis(++b, _dkpKode(d), { al: "left", z: 8, c: "FF888888" });
  ws.views = [{ state: "frozen", ySplit: hal.baris }]; ws.pageSetup.printTitlesRow = `${hal.baris}:${hal.baris}`;
  if (d.cp.length) {
    const w2 = wb.addWorksheet("CP Resmi", hal); w2.getColumn(1).width = 28; w2.getColumn(2).width = 120; w2.addRow([`Capaian Pembelajaran Fase ${d.fase}`]).font = { bold: true, size: 13 }; w2.addRow([`Acuan: ${DKP_ACUAN()}`]); w2.addRow([]);
    d.cp.forEach((c) => { const h = w2.addRow(["Elemen", c.nama]); h.eachCell((x) => Object.assign(x, { font: { bold: true, color: { argb: "FFFFFFFF" } }, fill: { type: "pattern", pattern: "solid", fgColor: { argb: tua } }, border: kotak })); c.elemen.forEach((x) => { const s = x.cp.join("\n"), r = w2.addRow([x.nama, s]); r.height = Math.min(400, Math.ceil(s.length / 115) * 14 + 6); r.eachCell((y) => Object.assign(y, { border: kotak, alignment: { wrapText: true, vertical: "top" } })); }); w2.addRow([]); });
  }
  return new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

// ── Impor ──
const _dkpRapi = (s) => String(s == null ? "" : s).replace(/[ \t\u00a0]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
// berkas → daftar tabel, tiap tabel = baris berisi teks; `teks` = seluruh tulisan (untuk kode berkas)
async function _dkpBaca(f) {
  const buf = await f.arrayBuffer();
  if (/\.xlsx$/i.test(f.name)) {
    const wb = XLSX.read(buf, { type: "array" }), tabel = wb.SheetNames.map((n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: "" }));
    return { tabel, teks: tabel.flat(2).join("\n") };
  }
  const JSZip = await _rcMuatJSZip(), zip = await JSZip.loadAsync(buf), x = zip.file("word/document.xml"); if (!x) throw new Error(t("dkpJenis"));
  const doc = new DOMParser().parseFromString(await x.async("string"), "application/xml"), W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", G = (e, n) => [...e.getElementsByTagNameNS(W, n)];
  const teksP = (p) => G(p, "*").filter((e) => ["t", "br", "tab"].includes(e.localName) && !(e.parentNode && e.parentNode.localName === "tabs")).map((e) => (e.localName === "t" ? e.textContent : e.localName === "br" ? "\n" : " ")).join("");
  const tabel = G(doc, "tbl").map((tb) => G(tb, "tr").map((r) => G(r, "tc").flatMap((c) => { const s = +((G(c, "gridSpan")[0] || { getAttributeNS: () => 1 }).getAttributeNS(W, "val") || 1); return [G(c, "p").map(teksP).join("\n"), ...Array(Math.max(0, s - 1)).fill("")]; })));
  return { tabel, teks: G(doc, "p").map(teksP).join("\n") };
}
const DKP_POLA = { no: /^no\.?$/i, el: /^elemen/i, j: /^(materi|bab)/i, t: /^(tujuan|target)/i, n: /^(cek|cara)/i, pr: /^kedalaman/i, bk: /^ada di buku/i, hl: /^halaman/i, pt: /^pertemuan/i };
function _dkpUrai(b) {
  for (const tb of b.tabel) for (let i = 0; i < tb.length; i++) {
    const kol = {}; tb[i].forEach((v, n) => { const s = _dkpRapi(v); for (const k in DKP_POLA) if (kol[k] == null && DKP_POLA[k].test(s)) { kol[k] = n; break; } });
    if (kol.no == null || kol.j == null || kol.t == null) continue;
    const baris = [];
    for (const r of tb.slice(i + 1)) { if (r.some((v) => /^\s*keterangan:/i.test(v))) break; const o = {}; for (const k in kol) o[k] = _dkpRapi(r[kol[k]]); if (o.j || o.t) baris.push(o); }
    let buku = null; b.tabel.flat().some((r) => { const n = r.findIndex((v) => /^(buku|kitab) yang dipakai$/i.test(_dkpRapi(v))); if (n < 0) return false; buku = _dkpRapi(r.slice(n + 1).find((v) => _dkpRapi(v)) || ""); if (/^(status)$/i.test(buku)) buku = ""; return true; });
    return { kol, baris, buku, kode: (b.teks.match(/Kode berkas: ([^\n]+)/) || [])[1] || "" };
  }
  return null;
}
async function dkpImpor(el) {
  const f = el.files[0], E = PA.ed; el.value = ""; if (!f || !E || !_paBolehSusun(E.k, E.m)) return;
  if (!/\.(docx|xlsx)$/i.test(f.name)) { toast(t("dkpJenis"), "err"); return; } if (f.size > 5e6) { toast(t("dkpBesar"), "err"); return; }
  try {
    const u = _dkpUrai(await _dkpBaca(f)); if (!u) { toast(t("dkpTakTabel"), "err"); return; } if (!u.baris.length) { toast(t("dkpTakIsi"), "warn"); return; }
    const d = await _dkpData(E.k, E.m, E); if (PA.ed !== E) return;
    const kini = _dkpKode(d).replace("Kode berkas: ", ""), nama = (k) => { const [, th, s, m, kl] = k.split("|"); return `<b>${_paE([m, kl, `${s ? _paSemNm(s) : ""} ${th || ""}`].filter(Boolean).join(" · "))}</b>`; };
    if (u.kode && u.kode.trim() !== kini && !(await konfirmasiTema(brT("dkpLain", nama(u.kode), nama(kini)), { judul: t("dkpLainJ"), teksYa: t("dkpPakai") }))) return;
    DKP.hasil = { E, ..._dkpCocok(u, d, E) }; _dkpTampilHasil();
  } catch (e) { console.error(e); toast(brT("dkpGagal", e.message || e), "err"); }
}
// cocokkan baris berkas dengan TP yang ada; yang tidak ada di berkas ditandai Lewati, bukan dihapus
function _dkpCocok(u, d, E) {
  const sisa = new Map(E.tp.map((x) => [String(x.no).toLowerCase(), x])), ubah = [], baru = [], tp = [], pt = new Map(), elemen = {}; let geser = false;
  d.cp.forEach((c) => c.elemen.forEach((e, i) => (elemen[_dkpRapi(e.nama).toLowerCase()] = { cp: c.id, el: i + 1 })));
  let noT = Math.max(0, ...E.tp.map((x) => +(String(x.no).match(/^T(\d+)$/) || [])[1] || 0));
  const ada = (k) => u.kol[k] != null, prDari = (s) => (/^ringkas/i.test(s) ? "ringkas" : /^lewat/i.test(s) ? "lewati" : /^inti/i.test(s) ? "inti" : ""), bkDari = (s) => (/^(tidak|✕|x$)/i.test(s) ? "tidak" : /^(ada|ya|✓)/i.test(s) ? "ada" : "");
  u.baris.forEach((b) => {
    const lama = b.no ? sisa.get(b.no.toLowerCase()) : null, z = lama ? { ...lama } : { id: _paId(), no: "T" + ++noT, j: "", t: "", n: "", el: 0, cp: "", bg: "", pr: "inti", als: "" }; if (lama) sisa.delete(b.no.toLowerCase());
    const isi = { j: _paBersih(b.j || b.t).slice(0, 90), t: b.t.slice(0, 800) }; if (ada("n")) isi.n = b.n.slice(0, 400); if (ada("hl")) isi.hl = b.hl.slice(0, 40); if (ada("bk")) isi.bk = bkDari(b.bk); if (ada("pr") && prDari(b.pr)) isi.pr = prDari(b.pr);
    const e = ada("el") && elemen[b.el.toLowerCase()]; if (e && b.el !== _dkpElemen(d, z)) Object.assign(isi, e);
    if (!lama) { Object.assign(z, isi); baru.push(z); }
    else { const beda = Object.keys(isi).filter((k) => _dkpRapi(k === "j" ? _paBersih(z[k]).slice(0, 90) : z[k]) !== String(isi[k])); if (beda.length) { beda.forEach((k) => (z[k] = isi[k])); ubah.push(z); } }
    tp.push(z);
    if (ada("pt")) { const n = _dkpAngka(b.pt), dulu = lama ? (d.pt[z.id] || []).map((a) => a[0]) : []; if (n.join() !== dulu.join()) geser = true; if (n.length) pt.set(z.id, n); }
  });
  const hilang = [...sisa.values()].filter((x) => x.pr !== "lewati").map((x) => ({ ...x, pr: "lewati", als: String(x.als || "").trim() || "Dihapus di berkas" }));
  tp.push(...hilang, ...[...sisa.values()].filter((x) => x.pr === "lewati"));
  const buku = u.buku != null && u.buku !== String(E.buku || "").trim() ? u.buku.slice(0, 120) : null, urut = tp.map((x) => x.id).join() !== E.tp.map((x) => x.id).join();
  return { tp, ubah, baru, hilang, buku, geser, pt, beda: !!(ubah.length || baru.length || hilang.length || buku != null || geser || urut) };
}
function _dkpTampilHasil() {
  const h = DKP.hasil, k = (jd, d, w) => (d.length ? `<section class="dkp-grup ${w}"><h4>${t(jd)} <b>${d.length}</b></h4><ul>${d.map((x) => `<li>${_paE(x.j)}</li>`).join("")}</ul></section>` : "");
  openModal(`<div class="sp-modal"><h3 class="dkp-jd">${t("dkpHasil")}</h3>${h.beda ? k("dkpUbah", h.ubah, "u") + k("dkpBaru", h.baru, "b") + k("dkpHilang", h.hilang, "h") + (h.geser ? `<p>${t("dkpTgl")}</p>` : "") + (h.buku != null ? `<p>${t("dkpBuku")}: <b>${_paE(h.buku || "–")}</b></p>` : "") : `<div class="empty-state">${t("dkpSama")}</div>`}
    <div class="bsp-aksi-bawah"><button class="btn btn-outline" onclick="closeModal()">${t("dkpBatal")}</button>${h.beda ? `<button class="btn btn-accent" onclick="dkpPakai()">${t("dkpMasuk")}</button>` : ""}</div></div>`);
}
function dkpPakai() {
  const h = DKP.hasil, E = PA.ed; if (!h || h.E !== E) return; DKP.hasil = null;
  E.tp = h.tp; if (h.buku != null) E.buku = h.buku; const lewat = new Set(E.tp.filter((x) => x.pr === "lewati").map((x) => x.id));
  if (h.geser && h.pt.size) { // nomor pertemuan dari berkas; ulangan & cadangan yang tidak tertimpa tetap
    const slot = _paPertemuan(E.k, E.m).slot, isi = {}; h.pt.forEach((n, id) => { if (!lewat.has(id)) n.forEach((i) => { const s = slot[i - 1]; if (s && (isi[s.k] = isi[s.k] || []).length < 2) isi[s.k].push(id); }); });
    slot.forEach((s) => (E.tgl[s.k] = isi[s.k] || (E.tgl[s.k] || []).filter((v) => v === "uh" || v === "cad")));
  } else if (!h.pt.size) _paOtomatis();
  Object.keys(E.tgl).forEach((k) => (E.tgl[k] = E.tgl[k].filter((v) => !lewat.has(v))));
  PA.kotor = true; PA.langkah = 1; closeModal(); _paGambar(); toast(t("dkpBerhasil"), "ok");
}
Object.assign(IKON_GARIS, {
  "dkp-dok": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', "dkp-tabel": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  "dkp-cetak": '<path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>', "dkp-masuk": '<path d="M12 3v12M8 11l4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
});
