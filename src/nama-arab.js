// ============================================================
//  📜 DAFTAR NAMA ARAB — semua santri & guru ruang ini, dicek satu per satu
//  Tersimpan di "rapor:arab" (digabung per nama, tidak menimpa yang lain). Kosong = memakai usulan otomatis.
//  Dipakai Rapor Diniyyah (layar & Word). Butuh rapor-cetak.js & rapor-diniyyah-ar.js.
// ============================================================
const DNA = { tab: "santri", kelas: "", cari: "", saring: "semua", siswa: [], guru: [] };
// Kamus tambahan nama umum (usulan lebih tepat daripada ejaan bunyi)
Object.assign(RC_KAMUS, {
  abbas: "عباس", akhmad: "أحمد", ahmed: "أحمد", fauzi: "فوزي", fauzan: "فوزان", hasbi: "حسبي", ridhani: "رضاني", rahmani: "رحماني", adli: "عدلي", alimul: "عليم", subki: "سبكي", zahidi: "زاهدي",
  majidi: "مجيدي", gani: "غني", arief: "عارف", arif: "عارف", hidayat: "هداية", hidayatullah: "هداية الله", noor: "نور", maulana: "مولانا", syarifuddin: "شريف الدين", nasrullah: "نصر الله",
  aminah: "آمنة", fatimah: "فاطمة", fatmah: "فاطمة", khadijah: "خديجة", aisyah: "عائشة", aisya: "عائشة", aishah: "عائشة", zainab: "زينب", maryam: "مريم", ruqayyah: "رقية", safiyyah: "صفية", shafiyyah: "صفية", hafshah: "حفصة", hafsah: "حفصة",
  khairunnisa: "خير النساء", khairinnisa: "خير النساء", zahratunnisa: "زهرة النساء", nabila: "نبيلة", nabilah: "نبيلة", najwa: "نجوى", nur: "نور", nurul: "نور", azizah: "عزيزة",
  rahmah: "رحمة", rahma: "رحمة", rahmi: "رحمي", hasanah: "حسنة", husna: "حسنى", salsabila: "سلسبيلا", shalihah: "صالحة", jannah: "جنة", sakinah: "سكينة", latifah: "لطيفة", lathifah: "لطيفة", syifa: "شفاء",
  qonita: "قانتة", humaira: "حميراء", humairoh: "حميراء", amira: "أميرة", amirah: "أميرة", hafizah: "حافظة", hafidzah: "حافظة", zahra: "زهراء", zahrah: "زهراء", syahidah: "شهيدة", ulfa: "ألفة",
  abdurrozaq: "عبد الرزاق", abdurrazaq: "عبد الرزاق", abdulloh: "عبد الله", habibi: "حبيبي", habibie: "حبيبي", azhar: "أزهر", luqmanul: "لقمان", hakim: "حكيم", dzakwan: "ذكوان", firdaus: "فردوس", mufid: "مفيد", mufti: "مفتي",
  syuraih: "شريح", syurayh: "شريح", rasyid: "رشيد", mishary: "مشاري", rabbani: "رباني", unais: "أنيس", uwais: "أويس", fatih: "فاتح", hafizy: "حافظي", azky: "أزكى", nawal: "نوال", rifqy: "رفقي", zakaria: "زكريا", "ar'razi": "الرازي",
  muzakki: "مزكي", ridho: "رضا", ridha: "رضا", ramadhan: "رمضان", firos: "فراس", farros: "فراس", sayyid: "سيد", althaf: "ألطاف", ilham: "إلهام", mahendra: "مهندرا", adhyaksa: "أدهياكسا", fadhil: "فاضل", faqih: "فقيه",
  salahuddin: "صلاح الدين", shalahuddin: "صلاح الدين", nashrullah: "نصر الله", ihsani: "إحساني", darma: "درما", khalif: "خليف", assudais: "السديس", sudais: "السديس", aidan: "عيدان",
});
async function bukaDaftarNamaArab(tab) {
  if (tab) DNA.tab = tab; DNA.siswa = []; DNA.guru = []; DNA.muat = true; _dnaGambar();
  try {
    await ensureLookups(); await _rcAmbilArab(true);
    RC_ARAB.jk = RC_ARAB.jk || {}; RC_ARAB.gelar = RC_ARAB.gelar || {};
    const X = STATE.ruang, ambil = (r) => { if (r.error) throw r.error; return r.data || []; };
    const [sw, gr] = await Promise.all([
      supa.from("siswa").select("id,nama,kelas_id,status_aktif").order("nama").then((r) => ambil(r).filter((s) => s.status_aktif !== false)),
      supaSemua.from("guru").select("id,nama,ruang,ruang_utama,status_aktif").eq("status_aktif", true).order("nama").then((r) => ambil(r).filter((g) => X === "Pg" || String(g.ruang || "").split(",").includes(X))),
    ]);
    const urutK = (id) => { const k = (LOOKUP.kelas || []).find((x) => x.id === id); return parseInt(String(k?.nama_kelas || "").match(/\d+/)?.[0] || "99", 10); };
    DNA.siswa = sw.sort((a, b) => urutK(a.kelas_id) - urutK(b.kelas_id) || a.nama.localeCompare(b.nama, "id"));
    DNA.guru = gr; DNA.muat = false; if (njAda("dna")) _dnaGambar();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); if (njAda("dna")) closeModal(); }
}
const _dnaKelas = (id) => (LOOKUP.kelas || []).find((k) => k.id === id)?.nama_kelas || "-";
function _dnaBaris() {
  const q = DNA.cari.toLowerCase();
  if (DNA.tab === "santri") return DNA.siswa.filter((s) => (!DNA.kelas || s.kelas_id === DNA.kelas) && (!q || s.nama.toLowerCase().includes(q) || String(RC_ARAB.siswa[s.id] || "").includes(DNA.cari)))
    .map((s) => ({ id: s.id, latin: s.nama, info: _dnaKelas(s.kelas_id), simpan: RC_ARAB.siswa[s.id] || "", usul: _rcUsulArab(s.nama) }));
  return DNA.guru.filter((g) => !q || g.nama.toLowerCase().includes(q) || String(RC_ARAB.guru[g.id] || "").includes(DNA.cari))
    .map((g) => ({ id: g.id, latin: g.nama, info: "", simpan: RC_ARAB.guru[g.id] ? _rcIntiGuruAr(g) : "", usul: _rcUsulArab(g.nama), g }));
}
function _dnaGambar() {
  const e = escapeHtml, S = DNA.tab === "santri", kpl = (k, isi) => njKp("mushaf", t("nhArD"), k, isi);
  if (DNA.muat) return njLukis("dna", `<div class="dna">${kpl(t("rjDnK"))}${loadingHTML()}</div>`);
  const semua = _dnaBaris(), cek = semua.filter((b) => b.simpan).length, persen = semua.length ? Math.round((cek / semua.length) * 100) : 0;
  const tab = (k, l, n) => `<button type="button" data-f="tab${k}" aria-pressed="${DNA.tab === k}" onclick="_dnaTab('${k}')">${t(l)} (${n})</button>`, op = (v, l, kini) => `<option value="${v}" ${v === kini ? "selected" : ""}>${l}</option>`;
  njLukis("dna", `<div class="dna">${kpl(t("rjDnK"), njCincin(persen, t("rjDicek")))}
    <div class="nj-alat2"><div class="bd-pl nj-pl" role="group">${tab("santri", "nhSiswa", DNA.siswa.length)}${tab("guru", "nhGuru", DNA.guru.length)}</div></div>
    <div class="nj-alat2 rj-saring"><input id="dna-cari" type="search" class="input" placeholder="${t("njCari")}" aria-label="${t("njCari")}" value="${e(DNA.cari)}" oninput="_dnaCari(this.value)">${S ? `<select class="input" aria-label="${t("nhKelas")}" data-f="kls" onchange="DNA.kelas=this.value;gkGeser(()=>[qs('dna-df')],_dnaIsi,1)">${op("", t("rjSmKls"), DNA.kelas)}${(LOOKUP.kelas || []).map((k) => op(k.id, _njKls(k), DNA.kelas)).join("")}</select>` : ""}<select class="input" aria-label="${t("rjDicek")}" data-f="saring" onchange="DNA.saring=this.value;gkGeser(()=>[qs('dna-df')],_dnaIsi,1)">${op("semua", t("njSemua"), DNA.saring)}${op("usul", t("rjBlmCek"), DNA.saring)}${op("ok", t("rjSdhCek"), DNA.saring)}</select><button type="button" class="btn btn-outline" onclick="_dnaUnduh()">${t("rjUnduh")}</button></div>
    ${S ? "" : `<section class="bd-kt3"><h4>${t("rjFmt")}</h4><div class="nj-chips">${Object.entries(RC_FORMAT_GURU).map(([k, l]) => `<button type="button" class="nj-chip" data-f="fmt${k}" aria-pressed="${(RC_ARAB.format_guru || "gelar") === k}" onclick="_dnaSimpanFormat('${k}')"><bdi>${e(l)}</bdi></button>`).join("")}</div></section>`}
    <p class="hr-ket">${t("rjDnC")}</p><div id="dna-df" class="rj-dna"></div></div>`);
  _dnaIsi();
}
function _dnaTab(k) { if (k === DNA.tab) return; gkGeser(() => [document.querySelector(".dna")], () => { DNA.tab = k; _dnaGambar(); }, k === "guru" ? 1 : -1); }
function _dnaIsi() {
  const e = escapeHtml, el = qs("dna-df"); if (!el) return; const jenis = DNA.tab === "santri" ? "siswa" : "guru", L = _dnaBaris().filter((b) => DNA.saring === "semua" || (DNA.saring === "usul" ? !b.simpan : !!b.simpan));
  njTetap(el, L.map((b) => {
    const pr = b.g ? _rcPerempuan(b.g) : false, jk = (v, on, l) => `<button type="button" lang="ar" data-f="jk${v}${b.id}" aria-pressed="${on}" onclick="_dnaSimpan('jk','${b.id}','${v}')">${l}</button>`;
    return `<div class="rj-dn ${b.simpan ? "ok" : ""}"><div class="rj-dn-n"><b><bdi>${e(b.latin)}</bdi></b>${b.info ? `<small>${_njKls(b.info)}</small>` : ""}</div>
      <input class="input rj-arb" dir="rtl" lang="ar" data-f="ar${b.id}" aria-label="${t("rjArab")}: ${e(b.latin)}" value="${e(b.simpan || b.usul)}" onchange="_dnaSimpan('${jenis}','${b.id}',this.value)">
      ${b.simpan ? `<span class="bd-cp bd-ok">✓ ${t("rjDicek")}</span>` : `<button type="button" class="btn btn-outline btn-sm" data-f="bn${b.id}" onclick="_dnaSimpan('${jenis}','${b.id}',this.previousElementSibling.value)">${t("rjBenar")}</button>`}
      ${b.g ? `<div class="rj-dn-g"><p lang="ar" dir="rtl">${e(_rcSusunGuruAr(b.g))}</p><label>${t("rjGelar")}<input class="input rj-arb" dir="rtl" lang="ar" data-f="gl${b.id}" value="${e(RC_ARAB.gelar[b.id] ?? "")}" placeholder="${e(_rcGelarAr(b.latin).join("، ") || "–")}" onchange="_dnaSimpan('gelar','${b.id}',this.value)"></label><span class="nj-hrf">${jk("L", !pr, "الأستاذ")}${jk("P", pr, "الأستاذة")}</span></div>` : ""}</div>`; }).join("") || `<div class="empty-state"><b>${t(DNA.saring === "usul" && !DNA.cari ? "rjDnBeres" : "njCari0")}</b></div>`);
}
function _dnaCari(v) { DNA.cari = v; clearTimeout(DNA.t); DNA.t = setTimeout(_dnaIsi, 250); }
function _dnaAngka() { const c = qs("nj-cc"), S = _dnaBaris(), p = S.length ? Math.round((S.filter((b) => b.simpan).length / S.length) * 100) : 0; if (c) { c.style.setProperty("--p", p); c.querySelector("b").textContent = p; } }
async function _dnaSimpan(jenis, id, nilai) {
  const v = String(nilai || "").trim();
  try {
    const hasil = await _kvGabung("rapor:arab", { [jenis]: { [id]: v || null } });
    RC_ARAB = { siswa: {}, guru: {}, mapel: {}, mudir: "", tempat: "بارابي", jk: {}, gelar: {}, ...hasil };
    ["siswa", "guru", "gelar", "jk"].forEach((k) => { RC_ARAB[k] = RC_ARAB[k] || {}; Object.keys(RC_ARAB[k]).forEach((x) => { if (RC_ARAB[k][x] == null || RC_ARAB[k][x] === "") delete RC_ARAB[k][x]; }); });
    if (njAda("dna")) { _dnaIsi(); _dnaAngka(); } toast(t(v ? "njTersimpan" : "rjDnUsul"), "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
async function _dnaSimpanFormat(f) {
  try { const h = await _kvGabung("rapor:arab", { format_guru: f }); RC_ARAB.format_guru = h.format_guru; _dnaGambar(); toast(t("njTersimpan"), "ok"); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
function _dnaUnduh() {
  if (!window.XLSX) { toast(t("nhGagal"), "err"); return; }
  const wb = XLSX.utils.book_new();
  const s = DNA.siswa.map((x, i) => ({ No: i + 1, Kelas: _dnaKelas(x.kelas_id), "Nama Latin": x.nama, "Nama Arab": RC_ARAB.siswa[x.id] || _rcUsulArab(x.nama), Status: RC_ARAB.siswa[x.id] ? "Sudah dicek" : "Usulan otomatis", "Perbaikan (bila salah)": "" }));
  const g = DNA.guru.map((x, i) => ({ No: i + 1, "Nama Latin": x.nama, "Nama Arab": _rcIntiGuruAr(x), "Gelar Arab": _rcGelarGuruAr(x), "Tertulis di Rapor": _rcSusunGuruAr(x), Status: RC_ARAB.guru[x.id] ? "Sudah dicek" : "Usulan otomatis", "Perbaikan (bila salah)": "" }));
  const a = XLSX.utils.json_to_sheet(s), b = XLSX.utils.json_to_sheet(g);
  a["!cols"] = [{ wch: 4 }, { wch: 10 }, { wch: 32 }, { wch: 32 }, { wch: 16 }, { wch: 30 }];
  b["!cols"] = [{ wch: 4 }, { wch: 32 }, { wch: 28 }, { wch: 34 }, { wch: 50 }, { wch: 16 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, a, "Santri"); XLSX.utils.book_append_sheet(wb, b, "Guru");
  XLSX.writeFile(wb, `Daftar Nama Arab - ${STATE.ruang}.xlsx`);
}
