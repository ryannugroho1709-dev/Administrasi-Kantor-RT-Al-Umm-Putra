// ============================================================
//  SURAT MENYURAT (Ruang Pengelola) — Surat Rekening Bank Kalsel Barabai
//  Dua surat berkop yang siap dicetak + daftar syarat sebagai catatan:
//   • Pembukaan Rekening Tabungan Sekolah Swasta (rekening baru atas nama lembaga)
//   • Perubahan Spesimen (dipakai saat pergantian Kepala PKBM dan/atau Bendahara)
//  Syarat disalin dari lembar syarat Bank Kalsel Barabai (foto dari Bendahara, 28 Des 2026).
//  Data isian & centang syarat disimpan di kv "surat:bank" ruang Pengelola.
//  Isi surat memakai bahasa Indonesia (dokumen resmi); tampilan layar 3 bahasa.
// ============================================================
Object.assign(I18N.id, {
  sbkJudul: "Surat Rekening Bank", sbkSub: "Bank Kalsel Cabang Barabai · surat berkop siap cetak dan daftar syarat",
  sbkPilih: "Mana yang dipakai?", sbkPakaiBuka: "Belum punya rekening atas nama lembaga", sbkPakaiSpes: "Ganti Kepala PKBM dan/atau Bendahara",
  sbkPakaiBukaK: "Pakai surat Pembukaan Rekening Sekolah Swasta.", sbkPakaiSpesK: "Pakai surat Perubahan Spesimen. Rekening lama tetap dipakai, hanya tanda tangan pemegangnya yang diganti.",
  sbkBuka: "Pembukaan Rekening Sekolah Swasta", sbkSpes: "Perubahan Spesimen", sbkSyarat: "Syarat yang dibawa ke bank",
  sbkSiap: "siap", sbkCetak: "Isi & Cetak Surat", sbkSimpan: "Simpan", sbkTersimpan: "Tersimpan", sbkGagal: "Gagal menyimpan",
  sbkReset: "Kosongkan centang", sbkMemuat: "Memuat surat…",
  sbkNomor: "Nomor surat", sbkTanggal: "Tanggal surat", sbkKepala: "Kepala PKBM", sbkBendahara: "Bendahara", sbkKepalaLama: "Kepala PKBM lama",
  sbkBendaharaLama: "Bendahara lama", sbkNoRek: "Nomor rekening", sbkSkKepala: "Nomor SK Kepala PKBM", sbkSkBend: "Nomor SK Bendahara", sbkNpwp: "NPWP lembaga",
  sbkYangGanti: "Yang diganti", sbkGantiKepala: "Kepala PKBM", sbkGantiBend: "Bendahara", sbkGantiDua: "Keduanya", sbkKertas: "Kertas", sbkMeterai: "Kotak meterai 10.000",
  sbkKop: "Kop surat", sbkLembaga: "Nama lembaga", sbkIzin: "Izin operasional", sbkAlamat: "Alamat", sbkAlamat2: "Baris alamat ke-2",
  sbkPopup: "Izinkan jendela baru (pop-up) untuk mencetak", sbkKurang: "Isi dulu: ", sbkBolehKosong: "Kosongkan bila belum ada; isi tangan setelah dicetak.",
  sbkHanya: "Surat Rekening Bank hanya untuk Admin dan pengurus Pengelola.",
  sbkNpsn: "NPSN",
  sbkStruktur: "Cetak Struktur",
});
Object.assign(I18N.en, {
  sbkJudul: "Bank Account Letters", sbkSub: "Bank Kalsel Barabai Branch · printable letterhead letters and requirement lists",
  sbkPilih: "Which one to use?", sbkPakaiBuka: "No account in the institution's name yet", sbkPakaiSpes: "Change of PKBM Head and/or Treasurer",
  sbkPakaiBukaK: "Use the Private School Account Opening letter.", sbkPakaiSpesK: "Use the Specimen Change letter. The account stays the same; only the signatories change.",
  sbkBuka: "Private School Account Opening", sbkSpes: "Specimen Signature Change", sbkSyarat: "Documents to bring to the bank",
  sbkSiap: "ready", sbkCetak: "Fill in & Print", sbkSimpan: "Save", sbkTersimpan: "Saved", sbkGagal: "Failed to save",
  sbkReset: "Clear ticks", sbkMemuat: "Loading letters…",
  sbkNomor: "Letter number", sbkTanggal: "Letter date", sbkKepala: "PKBM Head", sbkBendahara: "Treasurer", sbkKepalaLama: "Previous PKBM Head",
  sbkBendaharaLama: "Previous Treasurer", sbkNoRek: "Account number", sbkSkKepala: "PKBM Head decree no.", sbkSkBend: "Treasurer decree no.", sbkNpwp: "Institution tax ID (NPWP)",
  sbkYangGanti: "Being replaced", sbkGantiKepala: "PKBM Head", sbkGantiBend: "Treasurer", sbkGantiDua: "Both", sbkKertas: "Paper", sbkMeterai: "Stamp duty box (10,000)",
  sbkKop: "Letterhead", sbkLembaga: "Institution name", sbkIzin: "Operating permit", sbkAlamat: "Address", sbkAlamat2: "Address line 2",
  sbkPopup: "Allow pop-up windows to print", sbkKurang: "Please fill in: ", sbkBolehKosong: "Leave blank if not available yet; write it by hand after printing.",
  sbkHanya: "Bank Account Letters are for Admin and Management staff only.",
  sbkNpsn: "NPSN (school ID)",
  sbkStruktur: "Print Chart",
});
Object.assign(I18N.ar, {
  sbkJudul: "رسائل الحساب البنكي", sbkSub: "بنك كالسل فرع باراباي · رسائل بترويسة جاهزة للطباعة وقوائم المتطلبات",
  sbkPilih: "أيّها يُستخدم؟", sbkPakaiBuka: "لا يوجد حساب باسم المؤسسة بعد", sbkPakaiSpes: "تغيير رئيس المركز و/أو أمين الصندوق",
  sbkPakaiBukaK: "استخدم رسالة فتح حساب المدرسة الأهلية.", sbkPakaiSpesK: "استخدم رسالة تغيير نموذج التوقيع. يبقى الحساب نفسه، ويتغيّر الموقّعون فقط.",
  sbkBuka: "فتح حساب مدرسة أهلية", sbkSpes: "تغيير نموذج التوقيع", sbkSyarat: "المستندات المطلوبة للبنك",
  sbkSiap: "جاهز", sbkCetak: "تعبئة وطباعة", sbkSimpan: "حفظ", sbkTersimpan: "تم الحفظ", sbkGagal: "فشل الحفظ",
  sbkReset: "مسح العلامات", sbkMemuat: "جارٍ تحميل الرسائل…",
  sbkNomor: "رقم الرسالة", sbkTanggal: "تاريخ الرسالة", sbkKepala: "رئيس المركز", sbkBendahara: "أمين الصندوق", sbkKepalaLama: "رئيس المركز السابق",
  sbkBendaharaLama: "أمين الصندوق السابق", sbkNoRek: "رقم الحساب", sbkSkKepala: "رقم قرار رئيس المركز", sbkSkBend: "رقم قرار أمين الصندوق", sbkNpwp: "الرقم الضريبي للمؤسسة",
  sbkYangGanti: "المُستبدَل", sbkGantiKepala: "رئيس المركز", sbkGantiBend: "أمين الصندوق", sbkGantiDua: "كلاهما", sbkKertas: "الورق", sbkMeterai: "مربع الطابع (10.000)",
  sbkKop: "الترويسة", sbkLembaga: "اسم المؤسسة", sbkIzin: "ترخيص التشغيل", sbkAlamat: "العنوان", sbkAlamat2: "سطر العنوان الثاني",
  sbkPopup: "اسمح بالنوافذ المنبثقة للطباعة", sbkKurang: "يرجى تعبئة: ", sbkBolehKosong: "اتركه فارغًا إن لم يتوفر بعد، واكتبه باليد بعد الطباعة.",
  sbkHanya: "رسائل الحساب البنكي للمسؤول وطاقم الإدارة فقط.",
  sbkNpsn: "الرقم الوطني للمدرسة (NPSN)",
  sbkStruktur: "طباعة الهيكل",
});

// syarat (teks asli dari lembar bank; dokumen resmi tetap bahasa Indonesia)
const SBK_SYARAT = {
  buka: [
    "Copy KTP Kepala PKBM", "Copy KTP Bendahara",
    "Surat permohonan pembukaan rekening organisasi atas nama organisasi (pakai kop surat), ditujukan kepada Yth. Kepala Cabang Bank Kalsel Barabai",
    "Copy SK penunjukan Ketua / Kepala PKBM", "Copy SK penunjukan Bendahara", "Copy NPWP organisasi / bawa meterai Rp10.000 1 lembar",
    "Struktur organisasi", "Copy akte pendiri / notaris", "Copy izin operasional / notaris", "Stempel lembaga",
  ],
  spes: [
    "Copy KTP Kepala PKBM", "Copy KTP Bendahara",
    "Surat permohonan perubahan spesimen atas nama Bendahara / Kepala PKBM (pakai kop surat), ditujukan kepada Yth. Kepala Cabang Bank Kalsel Barabai",
    "Copy SK penunjukan Kepala PKBM (bila SK belum keluar, bawa surat undangan pelantikan)", "Copy SK penunjukan Bendahara", "Copy NPWP sekolah", "Stempel lembaga",
    "Khusus sekolah swasta: copy akte pendiri", "Khusus sekolah swasta: copy izin operasional",
  ],
};
const SBK_SURAT = { buka: 2, spes: 2 }; // nomor syarat (0-based) yang dibuat aplikasi ini
const SBK = { d: null, form: null };
const _sbkE = (s) => escapeHtml(s == null ? "" : String(s));
const _sbkKunci = "surat:bank";
const _sbkBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof rgAkses === "function" && rgAkses("Pg") === "U");
// Kepala PKBM & Bendahara diambil dari data Pengelola (sama dengan menu Kantor: jabatan Kepala PKBM, Bendahara BOSP
// "bosp:bendahara"), BUKAN dari pengaturan ruang jenjang yang sedang aktif.
const _sbkNamaPeran = (k) => { const id = ((typeof KT !== "undefined" && KT.peran) || {})[k]?.[0]; const g = id && (KT.guru || []).find((x) => x.id === id); return (g && g.nama) || ""; };
function _sbkBawaan() {
  const kp = typeof _bspKepalaPkbm === "function" ? _bspKepalaPkbm() : null, K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : {};
  return {
    lembaga: K.lembaga || "PKBM AL UMM BARABAI", izin: K.izin || "", npsn: K.npsn || "", alamat: K.alamat || "", alamat2: K.alamat2 || "",
    kepala: _sbkNamaPeran("kepala") || (kp && kp.nama) || "", bendahara: _sbkNamaPeran("bendahara"), kertas: "F4", meterai: true, ganti: "dua",
  };
}
const _sbkIsi = () => { const s = { ...((SBK.d || {}).isi || {}) }; Object.keys(s).forEach((k) => { if (s[k] == null || s[k] === "") delete s[k]; }); return { ..._sbkBawaan(), ...s }; };
// nama yang sama dengan data Pengelola tidak disimpan, supaya ikut berubah saat pengurus berganti
function _sbkBersih(o) { const b = _sbkBawaan(), x = { ...o }; ["kepala", "bendahara"].forEach((k) => { if (k in x && (!x[k] || x[k] === b[k])) x[k] = null; }); return x; }
async function _sbkMuatPengurus() { if (typeof _ktMuatStaf === "function" && !(KT.guru || []).length) { try { await _ktMuatStaf(); } catch (e) { console.warn("Pengurus PKBM:", e); } } }

// ── Halaman ──
async function sbkBuka() {
  if (!_sbkBoleh()) { toast(t("sbkHanya"), "warn"); return; }
  const sec = _rgBukaHal("pg-surat", t("sbkJudul"), typeof loadingHTML === "function" ? loadingHTML(t("sbkMemuat")) : `<div class="card">${_sbkE(t("sbkMemuat"))}</div>`);
  try {
    const [r] = await Promise.all([supa.from("kuliah_pengaturan").select("nilai").eq("kunci", _sbkKunci).maybeSingle(), _sbkMuatPengurus()]);
    if (r.error) throw r.error;
    SBK.d = (r.data && r.data.nilai) || {};
  } catch (e) { sec.innerHTML = `<div class="card empty-state">${_sbkE(t("sbkGagal"))}: ${_sbkE(e.message || e)}<br><button class="btn btn-accent btn-sm" onclick="sbkBuka()">↻</button></div>`; return; }
  _sbkGaya(); sbkGambar();
}
function sbkGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-surat") return;
  SBK.bhs = STATE.lang;
  const kartu = (j, img) => {
    const L = SBK_SYARAT[j], c = ((SBK.d || {}).cek || {})[j] || {}, n = L.filter((_, i) => c[i]).length, p = Math.round((n / L.length) * 100);
    return `<section class="bd-kt3 sbk-k6">
      <div class="bd-hd"><span class="bd-ik3 sbk-ik"><img src="assets/beranda/${img}.webp" alt=""></span><h2>${_sbkE(t(j === "buka" ? "sbkBuka" : "sbkSpes"))}</h2>
        <span class="bd-cp ${n === L.length ? "" : "bd-jr"}">${n}/${L.length} ${_sbkE(t("sbkSiap"))}</span></div>
      <span class="bd-tr" aria-hidden="true"><i style="width:${p}%"></i></span>
      <div class="sbk-sub">${_sbkE(t("sbkSyarat"))}</div>
      <ol class="sbk-syarat">${L.map((s, i) => `<li><label><input type="checkbox" ${c[i] ? "checked" : ""} onchange="sbkCentang('${j}',${i},this.checked)"><span>${_sbkE(s)}${SBK_SURAT[j] === i ? ` <b class="sbk-dibuat">✉ ${_sbkE(t("sbkCetak"))}</b>` : ""}${j === "buka" && i === 6 && typeof spbBuka === "function" ? ` <button type="button" class="sbk-dibuat sbk-ke" onclick="event.preventDefault();event.stopPropagation();spbBuka()">${_sbkE(t("sbkStruktur"))}</button>` : ""}</span></label></li>`).join("")}</ol>
      <div class="sbk-aksi"><button class="btn btn-accent" onclick="sbkForm('${j}')">${_sbkE(t("sbkCetak"))}</button>
        ${n ? `<button class="btn btn-ghost btn-sm" onclick="sbkKosongkan('${j}')">${_sbkE(t("sbkReset"))}</button>` : ""}</div>
    </section>`;
  };
  sec.innerHTML = `<div class="bd sbk">
    <section class="bd-kt3 bd-k12 sbk-hero"><div class="sbk-hero-isi"><span class="bd-ik3"><img src="assets/beranda/amplop.webp" alt=""></span>
      <div><h2>${_sbkE(t("sbkJudul"))}</h2><p>${_sbkE(t("sbkSub"))}</p></div></div></section>
    <section class="bd-kt3 bd-k12"><div class="bd-hd"><h2>${_sbkE(t("sbkPilih"))}</h2></div>
      <div class="sbk-pilih">
        <button class="sbk-opsi" onclick="sbkForm('spes')"><span class="bd-ik3"><img src="assets/beranda/tukar.webp" alt=""></span><span><b>${_sbkE(t("sbkPakaiSpes"))}</b><small>${_sbkE(t("sbkPakaiSpesK"))}</small></span><em class="bd-cp">${_sbkE(t("sbkSpes"))}</em></button>
        <button class="sbk-opsi" onclick="sbkForm('buka')"><span class="bd-ik3"><img src="assets/beranda/kartu.webp" alt=""></span><span><b>${_sbkE(t("sbkPakaiBuka"))}</b><small>${_sbkE(t("sbkPakaiBukaK"))}</small></span><em class="bd-cp">${_sbkE(t("sbkBuka"))}</em></button>
      </div></section>
    ${kartu("spes", "tukar")}${kartu("buka", "kartu")}
  </div>`;
}
async function _sbkTulis(pot) {
  try { const n = await _kvGabung(_sbkKunci, pot); SBK.d = n && Object.keys(n).length ? n : { ...(SBK.d || {}), ...pot }; return true; }
  catch (e) { toast(t("sbkGagal") + ": " + (e.message || e), "err"); return false; }
}
async function sbkCentang(j, i, v) {
  const c = { ...(((SBK.d || {}).cek || {})[j] || {}), [i]: v };
  if (await _sbkTulis({ cek: { ...((SBK.d || {}).cek || {}), [j]: c } })) sbkGambar();
}
async function sbkKosongkan(j) { if (await _sbkTulis({ cek: { ...((SBK.d || {}).cek || {}), [j]: {} } })) sbkGambar(); }

// ── Isian surat ──
function sbkForm(j) {
  const d = _sbkIsi(), s = (k) => _sbkE(d[k + "_" + j] ?? d[k] ?? "");
  const f = (k, lbl, opsi = "") => `<label class="field"><span class="form-label">${_sbkE(t(lbl))}</span><input class="input" id="sbk-${k}" value="${_sbkE(k in d ? d[k] : "")}" ${opsi}></label>`;
  const tgl = d["tgl_" + j] || (typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10));
  openModal(`<h3>${_sbkE(t(j === "buka" ? "sbkBuka" : "sbkSpes"))}</h3>
    <div class="sbk-form">
      <label class="field"><span class="form-label">${_sbkE(t("sbkNomor"))}</span><input class="input" id="sbk-nomor" value="${s("nomor")}" placeholder="…/PKBM-AU/…/${new Date().getFullYear()}"></label>
      <label class="field"><span class="form-label">${_sbkE(t("sbkTanggal"))}</span><input class="input" type="date" id="sbk-tgl" value="${_sbkE(tgl)}"></label>
      ${j === "spes" ? `<label class="field sbk-penuh"><span class="form-label">${_sbkE(t("sbkYangGanti"))}</span><span class="bd-pl sbk-pl" role="group">${[["kepala", "sbkGantiKepala"], ["bend", "sbkGantiBend"], ["dua", "sbkGantiDua"]].map(([v, l]) => `<button type="button" aria-pressed="${d.ganti === v}" onclick="sbkGanti('${v}')">${_sbkE(t(l))}</button>`).join("")}</span></label>` : ""}
      ${f("kepala", "sbkKepala")}${f("bendahara", "sbkBendahara")}
      ${j === "spes" ? `${f("kepalaLama", "sbkKepalaLama")}${f("bendaharaLama", "sbkBendaharaLama")}${f("norek", "sbkNoRek", 'inputmode="numeric"')}` : ""}
      ${f("skKepala", "sbkSkKepala")}${f("skBend", "sbkSkBend")}${j === "buka" ? f("npwp", "sbkNpwp") : ""}
      <p class="sbk-ket sbk-penuh">${_sbkE(t("sbkBolehKosong"))}</p>
      <details class="sbk-penuh"><summary>${_sbkE(t("sbkKop"))}</summary><div class="sbk-form">${f("lembaga", "sbkLembaga")}${f("izin", "sbkIzin")}${f("npsn", "sbkNpsn")}${f("alamat", "sbkAlamat")}${f("alamat2", "sbkAlamat2")}</div></details>
      <label class="field"><span class="form-label">${_sbkE(t("sbkKertas"))}</span><select class="input" id="sbk-kertas">${["F4", "A4"].map((k) => `<option ${d.kertas === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
      <label class="sbk-cek"><input type="checkbox" id="sbk-meterai" ${d.meterai ? "checked" : ""}> ${_sbkE(t("sbkMeterai"))}</label>
    </div>
    <div class="sbk-tombol"><button class="btn btn-outline" onclick="sbkSimpanForm('${j}')">${_sbkE(t("sbkSimpan"))}</button><button class="btn btn-accent" onclick="sbkCetak('${j}')">${_sbkE(t("sbkCetak"))}</button></div>`, { lebar: true });
  SBK.form = { j, ganti: d.ganti || "dua" };
}
function sbkGanti(v) { SBK.form.ganti = v; document.querySelectorAll(".sbk-pl button").forEach((b, i) => b.setAttribute("aria-pressed", ["kepala", "bend", "dua"][i] === v)); }
function _sbkBaca(j) {
  const v = (id) => ((qs("sbk-" + id) || {}).value || "").trim(), o = {};
  ["kepala", "bendahara", "kepalaLama", "bendaharaLama", "norek", "skKepala", "skBend", "npwp", "lembaga", "izin", "npsn", "alamat", "alamat2", "kertas"].forEach((k) => { if (qs("sbk-" + k)) o[k] = v(k); });
  o["nomor_" + j] = v("nomor"); o["tgl_" + j] = v("tgl"); o.meterai = !!(qs("sbk-meterai") || {}).checked; if (j === "spes") o.ganti = SBK.form.ganti;
  return o;
}
async function sbkSimpanForm(j) { const o = _sbkBaca(j); if (await _sbkTulis({ isi: _sbkBersih(o) })) { toast(t("sbkTersimpan"), "ok"); closeModal(); } }
async function sbkCetak(j) {
  const o = _sbkBaca(j), d = { ..._sbkIsi(), ...o };
  const kurang = [["kepala", "sbkKepala"], ["bendahara", "sbkBendahara"]].filter(([k]) => !d[k]).map(([, l]) => t(l));
  if (kurang.length) { toast(t("sbkKurang") + kurang.join(", "), "warn"); return; }
  const w = window.open("", "_blank"); if (!w) { toast(t("sbkPopup"), "err"); return; }
  _sbkTulis({ isi: _sbkBersih(o) });
  w.document.write(_sbkHtmlCetak(j, d)); w.document.close();
}

// ── Lembar surat (dokumen resmi, bahasa Indonesia) ──
function _sbkTglPanjang(iso) { if (!iso) return ""; const x = new Date(iso + "T00:00:00"); return isNaN(x) ? iso : x.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
function _sbkHtmlCetak(j, d) {
  const E = _sbkE, p = STATE.pengaturan || {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  const kosong = (v, lebar = 46) => (v ? E(v) : `<span class="isi" style="min-width:${lebar}mm"></span>`);
  const baris = (arr) => `<table class="data">${arr.map(([l, v]) => `<tr><td class="l">${l}</td><td class="t">:</td><td>${v}</td></tr>`).join("")}</table>`;
  const tgl = _sbkTglPanjang(d["tgl_" + j]), nomor = d["nomor_" + j];
  const lampiran = j === "buka" ? SBK_SYARAT.buka.filter((_, i) => i !== 2 && i !== 9) : SBK_SYARAT.spes.filter((_, i) => i !== 2 && i !== 6);
  let perihal, isi;
  if (j === "buka") {
    perihal = "Permohonan Pembukaan Rekening Tabungan Organisasi";
    isi = `<p>Dengan hormat,</p><p>Yang bertanda tangan di bawah ini:</p>
      ${baris([["Nama", kosong(d.kepala)], ["Jabatan", "Kepala " + E(d.lembaga)], ["Nomor SK", kosong(d.skKepala)]])}
      ${baris([["Nama", kosong(d.bendahara)], ["Jabatan", "Bendahara " + E(d.lembaga)], ["Nomor SK", kosong(d.skBend)]])}
      <p class="rata">dalam hal ini bertindak untuk dan atas nama <b>${E(d.lembaga)}</b>${d.npsn ? ` (NPSN ${E(d.npsn)})` : ""}, dengan ini mengajukan permohonan <b>pembukaan rekening tabungan organisasi</b> atas nama lembaga pada Bank Kalsel Cabang Barabai, dengan data sebagai berikut:</p>
      ${baris([["Nama rekening", "<b>" + E(d.lembaga) + "</b>"], ["Jenis lembaga", "Satuan Pendidikan Nonformal Swasta (PKBM)"], ["Izin operasional", kosong(d.izin, 80)], ["NPWP lembaga", kosong(d.npwp)], ["Alamat", E(d.alamat)], ["Penanggung jawab rekening", `${kosong(d.kepala)} (Kepala) dan ${kosong(d.bendahara)} (Bendahara)`]])}
      <p class="rata">Rekening tersebut akan digunakan untuk menerima dan mengelola dana operasional lembaga, termasuk Dana BOSP/BOP Kesetaraan. Spesimen tanda tangan rekening adalah Kepala dan Bendahara sebagaimana tersebut di atas.</p>
      <p class="rata">Sebagai bahan pertimbangan, bersama ini kami lampirkan persyaratan yang diperlukan. Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>`;
  } else {
    const g = d.ganti || "dua", gK = g !== "bend", gB = g !== "kepala";
    const siapa = gK && gB ? "Kepala PKBM dan Bendahara" : gK ? "Kepala PKBM" : "Bendahara";
    perihal = "Permohonan Perubahan Spesimen Tanda Tangan Rekening";
    const tabel = `<table class="kisi"><thead><tr><th>Jabatan</th><th>Spesimen Lama</th><th>Spesimen Baru</th><th>Dasar Penunjukan</th></tr></thead><tbody>
      ${gK ? `<tr><td>Kepala PKBM</td><td>${kosong(d.kepalaLama, 30)}</td><td><b>${kosong(d.kepala, 30)}</b></td><td>SK No. ${kosong(d.skKepala, 28)}</td></tr>` : ""}
      ${gB ? `<tr><td>Bendahara</td><td>${kosong(d.bendaharaLama, 30)}</td><td><b>${kosong(d.bendahara, 30)}</b></td><td>SK No. ${kosong(d.skBend, 28)}</td></tr>` : ""}</tbody></table>`;
    isi = `<p>Dengan hormat,</p><p class="rata">Sehubungan dengan adanya <b>pergantian ${siapa}</b> pada ${E(d.lembaga)}, dengan ini kami mengajukan permohonan <b>perubahan spesimen tanda tangan</b> pada rekening lembaga kami:</p>
      ${baris([["Nomor rekening", "<b>" + kosong(d.norek, 50) + "</b>"], ["Atas nama", "<b>" + E(d.lembaga) + "</b>"]])}
      <p>dengan rincian perubahan sebagai berikut:</p>${tabel}
      <p class="rata">Sejak perubahan ini diproses, spesimen tanda tangan yang berlaku untuk rekening tersebut adalah <b>${kosong(d.kepala)} (Kepala PKBM)</b> dan <b>${kosong(d.bendahara)} (Bendahara)</b>. Spesimen lama dinyatakan tidak berlaku lagi.</p>
      <p class="rata">Sebagai kelengkapan, bersama ini kami lampirkan persyaratan yang diperlukan. Demikian permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>`;
  }
  const tinggi = d.kertas === "A4" ? 297 : 330;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${E(perihal)} — ${E(d.lembaga)}</title><style>
    @page{size:210mm ${tinggi}mm;margin:14mm 18mm 16mm 22mm}*{box-sizing:border-box}
    body{margin:0;font:12pt/1.5 "Times New Roman",Times,serif;color:#000}
    .kop{display:grid;grid-template-columns:24mm 1fr;align-items:center;gap:3mm}.kop img{width:23mm;height:23mm;object-fit:contain}
    .kop .tx{text-align:center;line-height:1.2;padding-right:24mm}.kop .a{font-size:16pt;font-weight:bold;letter-spacing:.5pt}.kop .b{font-size:10.5pt}.kop .c{font-size:9.5pt}
    .garis{border-top:3pt solid #000;border-bottom:1pt solid #000;height:4pt;margin:2.5mm 0 5mm}
    .kepala{display:flex;justify-content:space-between;gap:8mm}.kepala table td{padding:0 2mm 0 0;vertical-align:top}
    .kpd{margin:5mm 0 4mm}p{margin:0 0 3mm}.rata{text-align:justify}
    table.data{margin:0 0 3mm 8mm;border-collapse:collapse}table.data td{vertical-align:top;padding:.3mm 0}table.data .l{width:46mm}table.data .t{width:5mm}
    table.kisi{width:100%;border-collapse:collapse;margin:1mm 0 4mm;font-size:11pt}table.kisi th,table.kisi td{border:1px solid #000;padding:1.5mm 2mm;text-align:left;vertical-align:top}table.kisi th{background:#eee}
    .isi{display:inline-block;border-bottom:1px dotted #000;height:1.1em;vertical-align:bottom}
    .ttd{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:8mm;text-align:center;page-break-inside:avoid}.ttd .ruang{height:24mm;position:relative}
    .meterai{position:absolute;left:4mm;top:3mm;width:22mm;height:17mm;border:1px dashed #555;font-size:8pt;color:#555;display:grid;place-items:center;line-height:1.1}
    .lamp{margin-top:6mm;font-size:11pt;page-break-inside:avoid}.lamp ol{margin:1mm 0 0 6mm;padding:0}
    @media print{.tombol{display:none}}.tombol{position:fixed;top:8px;right:8px}.tombol button{font:14px sans-serif;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}
  </style></head><body>
    <div class="tombol"><button onclick="print()">🖨️ Cetak</button></div>
    <div class="kop">${logo ? `<img src="${E(logo)}" alt="">` : "<div></div>"}<div class="tx"><div class="a">${E(d.lembaga)}</div>
      ${d.izin || d.npsn ? `<div class="b">${E(d.izin)}${d.npsn ? ` &nbsp;·&nbsp; NPSN : ${E(d.npsn)}` : ""}</div>` : ""}<div class="c">${E(d.alamat)}</div>${d.alamat2 ? `<div class="c">${E(d.alamat2)}</div>` : ""}</div></div>
    <div class="garis"></div>
    <div class="kepala"><table><tr><td>Nomor</td><td>:</td><td>${kosong(nomor, 52)}</td></tr><tr><td>Lampiran</td><td>:</td><td>1 (satu) berkas</td></tr><tr><td>Perihal</td><td>:</td><td><b>${E(perihal)}</b></td></tr></table>
      <div>Barabai, ${tgl || kosong("", 36)}</div></div>
    <div class="kpd">Kepada Yth.<br><b>Kepala Cabang Bank Kalsel Barabai</b><br>di –<br>&nbsp;&nbsp;&nbsp;&nbsp;Barabai</div>
    ${isi}
    <div class="ttd"><div>Bendahara,<div class="ruang"></div><b><u>${kosong(d.bendahara)}</u></b></div>
      <div>Kepala ${E(d.lembaga)},<div class="ruang">${d.meterai ? `<div class="meterai">Meterai<br>10.000</div>` : ""}</div><b><u>${kosong(d.kepala)}</u></b></div></div>
    <div class="lamp"><b>Lampiran:</b><ol>${lampiran.map((x) => `<li>${E(x.replace(/^Khusus sekolah swasta: c/, "C"))}</li>`).join("")}</ol></div>
  </body></html>`;
}

// ── Pemasangan ──
(function sbkPasang() {
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-surat")) PG_MODUL_SIAP.push("pg-surat");
  if (typeof rgBukaPengelola === "function") {
    const asli = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key === "pg-surat") return sbkBuka(); return asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
  }
  if (typeof refreshCurrentPage === "function") {
    const segar = refreshCurrentPage;
    refreshCurrentPage = function () { // eslint-disable-line no-global-assign
      const h = segar.apply(this, arguments);
      if (STATE.currentPage === "pg-surat" && SBK.d && SBK.bhs !== STATE.lang) { const j = qs("topbar-title"); if (j) j.textContent = t("sbkJudul"); sbkGambar(); }
      return h;
    };
  }
})();
function _sbkGaya() {
  if (qs("sbk-gaya")) return;
  const s = document.createElement("style"); s.id = "sbk-gaya";
  s.textContent = `.sbk .sbk-k6{grid-column:span 6}
.sbk .sbk-hero{color:#fff;border-color:transparent;background-color:var(--p-deep);background-image:var(--tl-pola),linear-gradient(135deg,var(--p-deeper),var(--p-deep));background-size:56px,auto}
.sbk-hero-isi{display:flex;align-items:center;gap:16px}.sbk-hero h2{font:700 22px/1.25 var(--tl-serif);margin:0;color:#fff}.sbk-hero p{margin:4px 0 0;color:color-mix(in srgb,#fff 82%,transparent);font-size:13px}
.sbk-hero .bd-ik3{background:color-mix(in srgb,var(--emas) 24%,transparent)}
.sbk-pilih{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sbk .sbk-opsi{display:flex;align-items:center;gap:12px;text-align:start;border:1px solid var(--lis);border-radius:16px;padding:12px 14px;background:linear-gradient(180deg,var(--surface),var(--nl));box-shadow:0 3px 0 var(--lis);min-height:44px}
.sbk-opsi>span:nth-child(2){flex:1;min-width:0}.sbk-opsi small{display:block;color:var(--text-secondary);font-size:12px;line-height:1.45;margin-top:2px}.sbk-opsi em{font-style:normal}
.sbk-opsi .bd-ik3{width:52px;height:52px}.sbk-opsi .bd-ik3 img,.sbk-ik img{width:44px;height:44px}.sbk-ik{width:48px;height:48px;border-radius:14px}
.sbk-sub{font-size:12px;font-weight:700;color:var(--text-secondary);margin:8px 0 4px}
.sbk-syarat{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:2px}.sbk-syarat li{font-size:13px;line-height:1.45}
.sbk-syarat label{display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer}.sbk-syarat input{margin-top:3px;accent-color:var(--accent);width:16px;height:16px;flex:none}
.sbk-syarat input:checked+span{color:var(--text-secondary);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}
.sbk-ke{border:0;font:inherit;cursor:pointer;min-height:26px}.sbk-dibuat{display:inline-block;font-size:11.5px;color:var(--accent);background:var(--accent-soft);border-radius:7px;padding:1px 6px;text-decoration:none}
.sbk-aksi{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.sbk-form{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.sbk-penuh{grid-column:1/-1}.sbk-form details{margin:4px 0}.sbk-form summary{cursor:pointer;font-weight:650;font-size:13px;padding:6px 0}
.sbk-pl{display:inline-flex;align-self:start;width:max-content;max-width:100%}.sbk-pl button{border:0;background:none;font:inherit;font-size:12.5px;font-weight:600;color:var(--text-secondary);border-radius:9px;padding:0 14px;min-height:36px;cursor:pointer}.sbk-pl button[aria-pressed="true"]{background:var(--surface);color:var(--accent);box-shadow:var(--tl-shadow-sm)}
.sbk-ket{font-size:12px;color:var(--text-secondary);margin:2px 0}.sbk-cek{display:flex;gap:8px;align-items:center;font-size:13px;align-self:end;min-height:44px}
.sbk-tombol{display:flex;gap:10px;justify-content:flex-end;margin-top:14px}
@media(max-width:860px){.sbk .sbk-k6{grid-column:span 12}.sbk-opsi em{display:none}.sbk-pilih,.sbk-form{grid-template-columns:1fr}.sbk-tombol .btn,.sbk-aksi .btn{min-height:44px}}`;
  document.head.appendChild(s);
}
