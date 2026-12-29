// ============================================================
//  STRUKTUR ORGANISASI PKBM AL UMM (Ruang Pengelola › Tata Kelola)
//  • Bagan diambil dari data yang sama dengan Kantor › Direktori › Struktur:
//    petugas tiap jabatan (_ktMuatStaf: jabatan guru, Bendahara BOSP "bosp:bendahara", Penyelenggara per jenjang,
//    pengaturan Kantor) dan susunan atasan (ksInduk). Ubah petugas/susunan tetap lewat Kantor, supaya satu sumber.
//  • Ekspor: Cetak / simpan PDF lewat jendela cetak, Unduh PDF, Unduh Gambar (PNG). Kertas F4/A4 mendatar.
//  • Pilihan jabatan yang ikut dicetak disimpan di perangkat ini saja (localStorage).
//  Dokumen cetak berbahasa Indonesia; tampilan layar 3 bahasa.
// ============================================================
Object.assign(I18N.id, {
  spbJudul: "Struktur Organisasi", spbSub: "PKBM Al Umm Barabai · bagan pengurus yang siap dicetak",
  spbBagan: "Bagan Pengurus", spbCetak: "Cetak / PDF", spbPdf: "Unduh PDF", spbPng: "Unduh Gambar", spbKertas: "Kertas", spbTahun: "Tahun pelajaran",
  spbTtd: "Tanda tangan Kepala PKBM", spbIkut: "Jabatan yang ikut dicetak", spbBelum: "belum ditetapkan", spbMemuat: "Memuat struktur…",
  spbGagal: "Gagal memuat struktur", spbUbah: "Ubah petugas & susunan di Kantor", spbUbahK: "Petugas tiap jabatan dan atasannya diatur di Kantor › Direktori › Struktur.",
  spbMembuat: "Menyiapkan berkas…", spbJadi: "Berkas diunduh", spbPopup: "Izinkan jendela baru (pop-up) untuk mencetak", spbOrang: "orang", spbJabatan: "jabatan",
  spbUlang: "Muat ulang", spbAturTtd: "Tanda Tangan & Stempel", spbTtdBelum: "Tanda tangan atau cap stempel Kepala PKBM belum ada. Atur lewat tombol Tanda Tangan & Stempel.",
  spbP_yayasan: "Ketua Yayasan", spbP_kepala: "Kepala PKBM", spbP_sekretaris: "Sekretaris", spbP_bendahara: "Bendahara & Admin ARKAS", spbP_dapodik: "Operator Dapodik",
  spbP_penyA: "Penyelenggara Paket A", spbP_penyPa: "Penyelenggara Paket B & C Putra", spbP_penyPi: "Penyelenggara Paket B & C Putri",
  spbP_adminA: "Admin Paket A", spbP_adminPa: "Admin Putra", spbP_adminPi: "Admin Putri", spbP_it: "Tim IT", spbP_desain: "Tim Desain & Konten",
});
Object.assign(I18N.en, {
  spbJudul: "Organization Chart", spbSub: "PKBM Al Umm Barabai · printable management chart",
  spbBagan: "Management Chart", spbCetak: "Print / PDF", spbPdf: "Download PDF", spbPng: "Download Image", spbKertas: "Paper", spbTahun: "Academic year",
  spbTtd: "PKBM Head signature", spbIkut: "Positions to print", spbBelum: "not assigned", spbMemuat: "Loading chart…",
  spbGagal: "Failed to load chart", spbUbah: "Change staff & structure in Office", spbUbahK: "Staff for each position and their superiors are set in Office › Directory › Structure.",
  spbMembuat: "Preparing file…", spbJadi: "File downloaded", spbPopup: "Allow pop-up windows to print", spbOrang: "people", spbJabatan: "positions",
  spbUlang: "Reload", spbAturTtd: "Signature & Stamp", spbTtdBelum: "The PKBM Head's signature or stamp is not set yet. Use the Signature & Stamp button.",
  spbP_yayasan: "Foundation Chair", spbP_kepala: "PKBM Head", spbP_sekretaris: "Secretary", spbP_bendahara: "Treasurer & ARKAS Admin", spbP_dapodik: "Dapodik Operator",
  spbP_penyA: "Package A Coordinator", spbP_penyPa: "Package B & C Coordinator (Boys)", spbP_penyPi: "Package B & C Coordinator (Girls)",
  spbP_adminA: "Package A Admin", spbP_adminPa: "Boys' Admin", spbP_adminPi: "Girls' Admin", spbP_it: "IT Team", spbP_desain: "Design & Content Team",
});
Object.assign(I18N.ar, {
  spbJudul: "الهيكل التنظيمي", spbSub: "مركز الأم باراباي · مخطط الإدارة جاهز للطباعة",
  spbBagan: "مخطط الإدارة", spbCetak: "طباعة / PDF", spbPdf: "تنزيل PDF", spbPng: "تنزيل صورة", spbKertas: "الورق", spbTahun: "العام الدراسي",
  spbTtd: "توقيع رئيس المركز", spbIkut: "المناصب المطبوعة", spbBelum: "لم يُعيَّن", spbMemuat: "جارٍ تحميل الهيكل…",
  spbGagal: "فشل تحميل الهيكل", spbUbah: "تغيير الموظفين والهيكل في المكتب", spbUbahK: "يُحدَّد موظفو كل منصب ورؤساؤهم في المكتب › الدليل › الهيكل.",
  spbMembuat: "جارٍ تجهيز الملف…", spbJadi: "تم تنزيل الملف", spbPopup: "اسمح بالنوافذ المنبثقة للطباعة", spbOrang: "أشخاص", spbJabatan: "مناصب",
  spbUlang: "إعادة التحميل", spbAturTtd: "التوقيع والختم", spbTtdBelum: "لم يُضف توقيع رئيس المركز أو ختمه بعد. استخدم زر التوقيع والختم.",
  spbP_yayasan: "رئيس المؤسسة", spbP_kepala: "رئيس المركز", spbP_sekretaris: "السكرتير", spbP_bendahara: "أمين الصندوق ومسؤول ARKAS", spbP_dapodik: "مشغّل داپوديك",
  spbP_penyA: "منسق الحزمة أ", spbP_penyPa: "منسق الحزمتين ب وج (بنين)", spbP_penyPi: "منسق الحزمتين ب وج (بنات)",
  spbP_adminA: "مسؤول الحزمة أ", spbP_adminPa: "مسؤول البنين", spbP_adminPi: "مسؤولة البنات", spbP_it: "فريق التقنية", spbP_desain: "فريق التصميم والمحتوى",
});

// nama jabatan di dokumen resmi (bahasa Indonesia)
const SPB_DOK = {
  yayasan: "Ketua Yayasan", kepala: "Kepala PKBM", sekretaris: "Sekretaris", bendahara: "Bendahara & Admin ARKAS", dapodik: "Operator Dapodik",
  "peny-A": "Penyelenggara Paket A", "peny-Pa": "Penyelenggara Paket B & C Putra", "peny-Pi": "Penyelenggara Paket B & C Putri",
  "admin-A": "Admin Paket A", "admin-Pa": "Admin Putra", "admin-Pi": "Admin Putri", it: "Tim IT", desain: "Tim Desain & Konten",
};
const SPB_IKUT_BAWAAN = ["yayasan", "kepala", "sekretaris", "bendahara", "dapodik", "peny-A", "peny-Pa", "peny-Pi", "admin-A", "admin-Pa", "admin-Pi"];
const SPB = { siap: false, opsi: null };
const _spbE = (s) => escapeHtml(s == null ? "" : String(s));
const _spbKunciT = (k) => "spbP_" + k.replace("-", "");
const _spbNama = (k) => ((KT.peran || {})[k] || []).map((id) => ((KT.guru || []).find((g) => g.id === id) || {}).nama).filter(Boolean);
function _spbOpsi() {
  if (SPB.opsi) return SPB.opsi;
  let s = {}; try { s = JSON.parse(localStorage.getItem("spb:opsi") || "{}"); } catch (e) {}
  const p = STATE.pengaturan || {};
  SPB.opsi = { kertas: s.kertas || "F4", ttd: s.ttd !== false, ikut: Array.isArray(s.ikut) ? s.ikut : SPB_IKUT_BAWAAN.slice(), tahun: s.tahun || p.tahun_ajaran || "" };
  return SPB.opsi;
}
function _spbSimpanOpsi() { try { localStorage.setItem("spb:opsi", JSON.stringify(SPB.opsi)); } catch (e) {} }
// susunan pohon (atasan) dari Kantor; jabatan yang tidak dicetak dilewati → anaknya naik ke atasan terdekat yang dicetak
function _spbPohon(ikut) {
  const induk = typeof ksInduk === "function" ? ksInduk() : (typeof KS_BAWAAN !== "undefined" ? { ...KS_BAWAAN } : {});
  const urut = (typeof KT_PERAN !== "undefined" ? KT_PERAN.map((p) => p.kode) : Object.keys(SPB_DOK)).filter((k) => k in induk);
  const naik = (k) => { let a = induk[k], n = 0; while (a && !ikut.includes(a) && n++ < 20) a = induk[a]; return a || null; };
  const anak = {}; const akar = [];
  urut.filter((k) => ikut.includes(k)).forEach((k) => { const a = naik(k); if (a) (anak[a] = anak[a] || []).push(k); else akar.push(k); });
  return { akar, anak };
}

// ── Halaman ──
async function spbBuka(muatUlang) {
  const sec = _rgBukaHal("pg-struktur", t("spbJudul"), typeof loadingHTML === "function" ? loadingHTML(t("spbMemuat")) : `<div class="card">${_spbE(t("spbMemuat"))}</div>`);
  try {
    if (typeof _ktMuatStaf !== "function") throw new Error("kantor.js");
    if (muatUlang || !(KT.guru || []).length) await _ktMuatStaf();
    if (muatUlang) SPB.ttd = undefined;
    await _spbSiapTtd();
  } catch (e) {
    sec.innerHTML = `<div class="card empty-state"><b>${_spbE(t("spbGagal"))}</b><br>${_spbE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="spbBuka(true)">${_spbE(t("spbUlang"))}</button></div>`; return;
  }
  _spbGaya(); spbGambar();
}
function spbGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-struktur") return;
  SPB.bhs = STATE.lang;
  const o = _spbOpsi(), { akar, anak } = _spbPohon(o.ikut);
  const kotak = (k) => { const n = _spbNama(k); return `<div class="spb-kt ${k === "kepala" || k === "yayasan" ? "spb-utama" : ""}"><small>${_spbE(t(_spbKunciT(k)))}</small>${n.length ? n.map((x) => `<b>${_spbE(x)}</b>`).join("") : `<i>${_spbE(t("spbBelum"))}</i>`}</div>`; };
  const cabang = (k) => `<li>${kotak(k)}${(anak[k] || []).length ? `<ul>${anak[k].map(cabang).join("")}</ul>` : ""}</li>`;
  const semua = Object.keys(SPB_DOK), terisi = o.ikut.filter((k) => _spbNama(k).length).length;
  const orang = new Set(o.ikut.flatMap((k) => (KT.peran || {})[k] || [])).size;
  sec.innerHTML = `<div class="bd spb">
    <section class="bd-kt3 bd-k12 spb-hero"><div class="spb-hero-isi"><span class="bd-ik3"><img src="assets/beranda/papan.webp" alt=""></span>
      <div><h2>${_spbE(t("spbJudul"))}</h2><p>${_spbE(t("spbSub"))}</p></div>
      <div class="spb-hero-angka"><span><b>${terisi}</b> ${_spbE(t("spbJabatan"))}</span><span><b>${orang}</b> ${_spbE(t("spbOrang"))}</span></div></div>
      <div class="spb-aksi"><button class="bd-t3 em" onclick="spbCetak()">${_spbE(t("spbCetak"))}</button><button class="bd-t3 pt" onclick="spbUnduh('pdf')">${_spbE(t("spbPdf"))}</button><button class="bd-t3 pt" onclick="spbUnduh('png')">${_spbE(t("spbPng"))}</button>${typeof ksAturTtd === "function" ? `<button class="bd-t3 pt" onclick="spbAturTtd()">${_spbE(t("spbAturTtd"))}</button>` : ""}</div></section>
    <section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${_spbE(t("spbBagan"))}</h2><button class="bd-tx" onclick="spbBuka(true)">${_spbE(t("spbUlang"))}</button></div>
      <div class="spb-gulir"><ul class="spb-pohon">${akar.map(cabang).join("")}</ul></div></section>
    <section class="bd-kt3 bd-k7"><div class="bd-hd"><h2>${_spbE(t("spbIkut"))}</h2></div>
      <div class="spb-pilih">${semua.map((k) => `<label class="spb-cip"><input type="checkbox" ${o.ikut.includes(k) ? "checked" : ""} onchange="spbIkut('${k}',this.checked)"><span>${_spbE(t(_spbKunciT(k)))}</span></label>`).join("")}</div></section>
    <section class="bd-kt3 bd-k5"><div class="bd-hd"><h2>${_spbE(t("spbCetak"))}</h2></div>
      <div class="spb-form">
        <label class="field"><span class="form-label">${_spbE(t("spbKertas"))}</span><select class="input" onchange="spbAtur('kertas',this.value)">${["F4", "A4"].map((k) => `<option ${o.kertas === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        <label class="field"><span class="form-label">${_spbE(t("spbTahun"))}</span><input class="input" value="${_spbE(o.tahun)}" placeholder="2026/2027" onchange="spbAtur('tahun',this.value.trim())"></label>
        <label class="spb-cek"><input type="checkbox" ${o.ttd ? "checked" : ""} onchange="spbAtur('ttd',this.checked)"> ${_spbE(t("spbTtd"))}</label>
      </div>
      ${typeof ktBuka === "function" ? `<div class="bd-nt3">${_spbE(t("spbUbahK"))}<div><button class="btn btn-outline btn-sm spb-ke-kantor" onclick="spbKeKantor()">${_spbE(t("spbUbah"))}</button></div></div>` : ""}
    </section>
  </div>`;
  requestAnimationFrame(_spbTengah);
}
function _spbTengah() { const g = document.querySelector(".spb-gulir"); if (g && g.scrollWidth > g.clientWidth) g.scrollLeft = (g.scrollWidth - g.clientWidth) / 2 * (document.dir === "rtl" ? -1 : 1); }
function spbIkut(k, v) { const o = _spbOpsi(); o.ikut = v ? [...new Set([...o.ikut, k])] : o.ikut.filter((x) => x !== k); _spbSimpanOpsi(); spbGambar(); }
function spbAtur(k, v) { _spbOpsi()[k] = v; _spbSimpanOpsi(); }
async function spbKeKantor() { await ktBuka(); setTimeout(() => { if (typeof kmDirektori === "function") kmDirektori("struktur"); }, 700); }

// ── Lembar cetak (dokumen resmi, bahasa Indonesia) ──
function _spbLembar() {
  const E = _spbE, o = _spbOpsi(), { akar, anak } = _spbPohon(o.ikut), w = typeof _warnaDok === "function" ? _warnaDok() : { tua: "#0b2a6b", utama: "#1546a8", lembut: "#e8eefb" };
  const K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {}, p = STATE.pengaturan || {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  const lembaga = K.lembaga || "PKBM AL UMM BARABAI";
  const kotak = (k) => { const n = _spbNama(k); return `<div class="kt ${k === "kepala" || k === "yayasan" ? "utama" : ""}"><div class="jb">${E(SPB_DOK[k] || k)}</div>${n.length ? n.map((x) => `<div class="nm">${E(x)}</div>`).join("") : `<div class="nm kosong">………………………</div>`}</div>`; };
  const cabang = (k) => `<li>${kotak(k)}${(anak[k] || []).length ? `<ul>${anak[k].map(cabang).join("")}</ul>` : ""}</li>`;
  const kepala = _spbNama("kepala")[0] || "";
  const td = SPB.ttd || {}, tdImg = td.ttd && td.ttd.img, tdCap = td.cap && td.cap.img;
  const tgl = new Date((typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10)) + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const css = `.spb-lb{box-sizing:border-box;font-family:"Times New Roman",Times,serif;color:#000;background:#fff}.spb-lb *{box-sizing:border-box}
.spb-lb .kop{display:grid;grid-template-columns:22mm 1fr 22mm;align-items:center;gap:3mm}.spb-lb .kop img{width:20mm;height:20mm;object-fit:contain}
.spb-lb .kop .tx{text-align:center;line-height:1.2}.spb-lb .kop .a{font-size:17pt;font-weight:bold;letter-spacing:.5pt}.spb-lb .kop .b{font-size:10pt}.spb-lb .kop .c{font-size:9pt}
.spb-lb .garis{border-top:3pt solid #000;border-bottom:1pt solid #000;height:4pt;margin:2mm 0 4mm}
.spb-lb h1{text-align:center;font-size:15pt;margin:0;letter-spacing:1pt}.spb-lb .th{text-align:center;font-size:11.5pt;margin:1mm 0 5mm}
.spb-lb ul{list-style:none;margin:0;padding:6mm 0 0;display:flex;justify-content:center;position:relative}
.spb-lb>.pohon{padding-top:0}.spb-lb li{position:relative;padding:6mm 1.6mm 0;display:flex;flex-direction:column;align-items:center}
.spb-lb li::before,.spb-lb li::after{content:"";position:absolute;top:0;width:50%;height:6mm;border-top:1.2pt solid ${w.tua}}
.spb-lb li::before{right:50%}.spb-lb li::after{left:50%;border-left:1.2pt solid ${w.tua}}
.spb-lb li:only-child::before,.spb-lb li:only-child::after{border-top:0}.spb-lb li:only-child::before{display:none}
.spb-lb li:first-child::before,.spb-lb li:last-child::after{border-top:0}.spb-lb li:last-child::before{border-right:1.2pt solid ${w.tua};border-radius:0 2mm 0 0}.spb-lb li:first-child::after{border-radius:2mm 0 0 0}
.spb-lb ul ul::before{content:"";position:absolute;top:0;left:50%;height:6mm;border-left:1.2pt solid ${w.tua}}
.spb-lb>.pohon>li::before,.spb-lb>.pohon>li::after{display:none}.spb-lb>.pohon>li{padding-top:0}
.spb-lb .kt{border:1.2pt solid ${w.tua};border-radius:2mm;min-width:30mm;max-width:46mm;text-align:center;background:#fff;overflow:hidden}
.spb-lb .kt .jb{background:${w.lembut};color:${w.tua};font-weight:bold;font-size:9.5pt;padding:1.2mm 2mm;border-bottom:1pt solid ${w.tua};line-height:1.2}
.spb-lb .kt .nm{font-size:10pt;padding:1.2mm 2mm;line-height:1.25}.spb-lb .kt .nm+.nm{border-top:.6pt dashed #999}.spb-lb .kt .kosong{color:#777}
.spb-lb .kt.utama{min-width:52mm;max-width:64mm}.spb-lb .kt.utama .jb{background:${w.tua};color:#fff;font-size:10.5pt}.spb-lb .kt.utama .nm{font-weight:bold;font-size:11pt}
.spb-lb .ttd{display:flex;justify-content:flex-end;margin-top:8mm;font-size:11.5pt;page-break-inside:avoid}.spb-lb .ttd>div{text-align:center;min-width:70mm}.spb-lb .ttd .ruang{height:24mm;position:relative}.spb-lb .ttd .cap{position:absolute;left:0;top:-4mm;height:30mm;opacity:.9}.spb-lb .ttd .tt{position:absolute;left:50%;top:0;transform:translateX(-35%);height:23mm;max-width:62mm}`;
  const html = `<div class="spb-lb">
    <div class="kop">${logo ? `<img src="${E(logo)}" alt="" crossorigin="anonymous">` : "<div></div>"}<div class="tx"><div class="a">${E(lembaga)}</div>
      ${K.izin || K.npsn ? `<div class="b">${E(K.izin || "")}${K.npsn ? ` &nbsp;·&nbsp; NPSN : ${E(K.npsn)}` : ""}</div>` : ""}<div class="c">${E(K.alamat || "")}</div>${K.alamat2 ? `<div class="c">${E(K.alamat2)}</div>` : ""}</div><div></div></div>
    <div class="garis"></div>
    <h1>STRUKTUR ORGANISASI ${E(lembaga)}</h1><div class="th">${o.tahun ? `Tahun Pelajaran ${E(o.tahun)}` : "&nbsp;"}</div>
    <ul class="pohon">${akar.map(cabang).join("")}</ul>
    ${o.ttd ? `<div class="ttd"><div>Barabai, ${E(tgl)}<br>Kepala ${E(lembaga)},<div class="ruang">${tdCap ? `<img class="cap" src="${tdCap}" alt="">` : ""}${tdImg ? `<img class="tt" src="${tdImg}" alt="">` : ""}</div><b><u>${kepala ? E(kepala) : "……………………………"}</u></b></div></div>` : ""}
  </div>`;
  return { css, html, judul: `Struktur Organisasi ${lembaga}` };
}
// tanda tangan & cap stempel Kepala PKBM: sumber yang sama dengan Kantor › Struktur (kantor-struktur.js, kv bosp:kantor:ttd)
async function _spbSiapTtd() {
  if (SPB.ttd !== undefined) return SPB.ttd;
  try { SPB.ttd = typeof _ksAmbilTtd === "function" ? await _ksAmbilTtd() : null; } catch (e) { SPB.ttd = null; }
  return SPB.ttd;
}
function _spbPesanTtd() { const td = SPB.ttd || {}; if (_spbOpsi().ttd && (!td.ttd || !td.cap)) toast(t("spbTtdBelum"), "warn"); }
function spbAturTtd() { if (typeof ksAturTtd === "function") ksAturTtd(); }
const _spbUkuran = () => (_spbOpsi().kertas === "A4" ? { w: 297, h: 210 } : { w: 330, h: 215 });
async function spbCetak() {
  const w = window.open("", "_blank"); if (!w) { toast(t("spbPopup"), "err"); return; }
  if ((!(KT.guru || []).length) && typeof _ktMuatStaf === "function") { try { await _ktMuatStaf(); } catch (e) {} }
  await _spbSiapTtd(); _spbPesanTtd();
  const L = _spbLembar(), u = _spbUkuran();
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${_spbE(L.judul)}</title><style>
    @page{size:${u.w}mm ${u.h}mm;margin:0}body{margin:0;padding:10mm 12mm}${L.css}
    .tombol{position:fixed;top:8px;right:8px}.tombol button{font:14px sans-serif;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}@media print{.tombol{display:none}}
  </style></head><body><div class="tombol"><button onclick="print()">🖨️ Cetak</button></div>${L.html}
  <script>// kecilkan bagan bila lebih lebar dari kertas
  addEventListener("load",function(){var p=document.querySelector(".pohon"),cs=getComputedStyle(document.body),b=document.body.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(p&&p.scrollWidth>b){p.style.zoom=(b/p.scrollWidth).toFixed(3);}});<\/script></body></html>`);
  w.document.close();
}
async function spbUnduh(jenis) {
  if (typeof html2canvas !== "function" || (jenis === "pdf" && !(window.jspdf && window.jspdf.jsPDF))) { spbCetak(); return; }
  await _spbSiapTtd(); _spbPesanTtd();
  const L = _spbLembar(), u = _spbUkuran(), px = 4; // 4 px per mm ≈ 100 dpi, skala 2 → ±200 dpi
  toast(t("spbMembuat"), "info");
  const wadah = document.createElement("div");
  wadah.style.cssText = `position:fixed;left:-99999px;top:0;width:${(u.w - 24) * px}px;background:#fff;padding:0`;
  wadah.innerHTML = `<style>${L.css.replace(/(\d+(?:\.\d+)?)mm/g, (m, n) => (n * px).toFixed(1) + "px").replace(/(\d+(?:\.\d+)?)pt/g, (m, n) => (n * px * 0.3528).toFixed(1) + "px")}</style>${L.html}`;
  document.body.appendChild(wadah);
  try {
    const p = wadah.querySelector(".pohon"); if (p && p.scrollWidth > wadah.clientWidth) p.style.zoom = (wadah.clientWidth / p.scrollWidth).toFixed(3);
    await Promise.all([...wadah.querySelectorAll("img")].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    const kanvas = await html2canvas(wadah.querySelector(".spb-lb"), { scale: 2, useCORS: true, backgroundColor: "#fff" });
    const nama = L.judul.replace(/[^\w ]+/g, "").replace(/\s+/g, "-");
    if (jenis === "png") {
      const a = document.createElement("a"); a.href = kanvas.toDataURL("image/png"); a.download = nama + ".png"; a.click();
    } else {
      const doc = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: [u.h, u.w] });
      const lebar = u.w - 24, tinggi = Math.min(u.h - 20, (kanvas.height / kanvas.width) * lebar), lebarAkhir = (kanvas.width / kanvas.height) * tinggi;
      doc.addImage(kanvas.toDataURL("image/jpeg", 0.95), "JPEG", (u.w - lebarAkhir) / 2, 10, lebarAkhir, tinggi);
      doc.save(nama + ".pdf");
    }
    toast(t("spbJadi"), "ok");
  } catch (e) { console.warn("Unduh struktur:", e); spbCetak(); }
  finally { wadah.remove(); }
}

// ── Pemasangan ──
(function spbPasang() {
  if (typeof RG_IKON !== "undefined") RG_IKON["pg-struktur"] = '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>';
  if (typeof RG_MENU_PENGELOLA !== "undefined") { const g = RG_MENU_PENGELOLA.find((x) => x.group === "Administrasi"); if (g && !g.items.some((x) => x[0] === "pg-struktur")) g.items.unshift(["pg-struktur", "", "Struktur Organisasi"]); }
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-struktur")) PG_MODUL_SIAP.push("pg-struktur");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-struktur") return spbBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-struktur" && SPB.bhs && SPB.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("spbJudul"); spbGambar(); }
      return h;
    };
  }
})();
function _spbGaya() {
  if (qs("spb-gaya")) return;
  const s = document.createElement("style"); s.id = "spb-gaya";
  s.textContent = `.spb .spb-hero{color:#fff;border-color:transparent;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(135deg,var(--p-deeper),var(--p-deep));background-size:56px,auto}
.spb-hero-isi{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.spb-hero-isi>div:nth-child(2){flex:1;min-width:200px}
.spb-hero h2{font:700 22px/1.25 var(--tl-serif);margin:0;color:#fff}.spb-hero p{margin:4px 0 0;color:color-mix(in srgb,#fff 82%,transparent)}
.spb-hero .bd-ik3{background:color-mix(in srgb,var(--emas) 24%,transparent)}
.spb-hero-angka{display:flex;gap:10px}.spb-hero-angka span{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:6px 12px;font-size:12px}.spb-hero-angka b{display:block;font-size:22px;color:var(--emas-soft);font-variant-numeric:tabular-nums}
.spb-aksi{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.spb-gulir{overflow-x:auto;padding-bottom:6px}
.spb-pohon,.spb-pohon ul{list-style:none;margin:0;padding:22px 0 0;display:flex;justify-content:center;position:relative}
.spb-pohon{padding-top:0;width:max-content;min-width:100%}
.spb-pohon li{position:relative;padding:22px 5px 0;display:flex;flex-direction:column;align-items:center}
.spb-pohon li::before,.spb-pohon li::after{content:"";position:absolute;top:0;inset-inline-end:50%;width:50%;height:22px;border-top:2px solid color-mix(in srgb,var(--accent) 45%,var(--border-soft))}
.spb-pohon li::after{inset-inline-end:auto;inset-inline-start:50%;border-inline-start:2px solid color-mix(in srgb,var(--accent) 45%,var(--border-soft))}
.spb-pohon li:only-child::before{display:none}.spb-pohon li:only-child::after{border-top:0}
.spb-pohon li:first-child::before,.spb-pohon li:last-child::after{border-top:0}
.spb-pohon li:last-child::before{border-inline-end:2px solid color-mix(in srgb,var(--accent) 45%,var(--border-soft))}
.spb-pohon ul::before{content:"";position:absolute;top:0;inset-inline-start:50%;height:22px;border-inline-start:2px solid color-mix(in srgb,var(--accent) 45%,var(--border-soft))}
.spb-pohon>li{padding-top:0}.spb-pohon>li::before,.spb-pohon>li::after{display:none}
.spb-kt{min-width:128px;max-width:178px;text-align:center;border:1px solid var(--lis);border-radius:14px;background:linear-gradient(180deg,var(--surface),var(--nl));box-shadow:0 3px 0 var(--lis);padding:8px 10px}
.spb-kt small{display:block;font-size:11.5px;font-weight:700;color:var(--accent);line-height:1.3;margin-bottom:3px}.spb-kt b{display:block;font-size:12.5px;line-height:1.35;color:var(--text-primary)}.spb-kt b+b{border-top:1px dashed var(--border-soft);margin-top:3px;padding-top:3px}
.spb-kt i{font-size:12px;color:var(--text-secondary)}
.spb-kt.spb-utama{min-width:190px;max-width:250px;background:linear-gradient(160deg,var(--accent2),var(--accent));border-color:transparent;box-shadow:0 3px 0 color-mix(in srgb,var(--accent) 60%,#000),var(--tl-shadow)}
.spb-kt.spb-utama small{color:var(--emas-soft)}.spb-kt.spb-utama b{color:#fff;font-size:13.5px}.spb-kt.spb-utama i{color:rgba(255,255,255,.8)}
.spb-pilih{display:flex;flex-wrap:wrap;gap:8px}
.spb-cip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--lis);border-radius:11px;padding:0 12px;min-height:38px;font-size:12.5px;font-weight:600;background:var(--surface);cursor:pointer;box-shadow:0 2px 0 var(--lis)}
.spb-cip input{accent-color:var(--accent);width:16px;height:16px}.spb-cip:has(input:checked){background:var(--accent-soft);color:var(--accent)}
.spb-form{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.spb-cek{grid-column:1/-1;display:flex;gap:8px;align-items:center;font-size:13px;min-height:40px}
.spb-ke-kantor{margin-top:8px}
@media(max-width:860px){.spb .bd-k7,.spb .bd-k5{grid-column:span 12}.spb-form{grid-template-columns:1fr}.spb-aksi .bd-t3,.spb-cip,.spb-ke-kantor{min-height:44px}.spb-hero-angka{width:100%}}`;
  document.head.appendChild(s);
}
