// ============================================================
//  NILAI TAMBAHAN RAPOR — untuk Wali Kelas (dan Admin/Kepala Sekolah)
//  Satu layar untuk mengisi nilai & capaian (CP) baris rapor yang TIDAK diisi guru mapel lewat Input Nilai:
//    • baris Susunan Rapor bersumber "✍️ Diisi Wali Kelas" (Keterampilan, Pemberdayaan, Mulok, Kebudayaan, …)
//    • mapel bertanda "tanpa guru" (diisi wali kelas)
//  Fitur: isi cepat untuk semua / santri tercentang / yang masih kosong; tiap santri boleh beda nilai & CP;
//  "Ambil dari mapel lain" per santri (nilai selalu ikut nilai terbaru mapel itu, CP tetap boleh diubah);
//  ringkasan Asal Nilai supaya Kepala Sekolah tahu nilai diambil dari mana.
//  Data baris wali kelas: kv rapor:manual:<kelasId>:<sem>:<ta> → { siswaId: { namaBaris: { n, cp, dari?, dariNama?, oleh, t } } }
//  Mapel tanpa guru: tabel nilai_rapor (uas = [{nama:"Nilai", nilai}]), asal nilai dicatat di kv yang sama dengan kunci "#<mapelId>".
// ============================================================
const NTR = { idx: 0, sel: new Set(), tunda: {}, gambarT: null, c: null };
const _ntrE = (s) => escapeHtml(String(s ?? ""));
const _ntrC = () => NTR.c;

function _ntrItem() {
  const c = _ntrC(); if (!c) return [];
  const manual = (c.susunan?.baris || []).filter((b) => (b.src || []).includes("manual")).map((b) => ({ jenis: "manual", nama: b.nama, g: b.g, kunci: b.nama }));
  const ada = new Set(manual.map((x) => x.nama.toLowerCase()));
  const tanpaGuru = (LOOKUP.mapel || []).filter((m) => m.tanpa_guru && !ada.has(String(m.nama_mapel).toLowerCase())).map((m) => ({ jenis: "mapel", id: m.id, nama: m.nama_mapel, kunci: "#" + m.id }));
  return [...manual, ...tanpaGuru];
}
const _ntrIkon = (nama) => /terampil|tik|informatika|prakarya|kreatif/i.test(nama) ? "🛠️" : /berdaya|wirausaha/i.test(nama) ? "🌱" : /lokal|mulok|banjar|daerah/i.test(nama) ? "🏞️" : /budaya|seni/i.test(nama) ? "🎨" : /bahasa/i.test(nama) ? "🗣️" : /olahraga|pjok|jasmani/i.test(nama) ? "⚽" : "📘";
const _ntrWarna = (i) => ["#0F766E", "#7C3AED", "#D97706", "#2563EB", "#DB2777", "#059669", "#DC2626"][i % 7];

// nilai santri pada satu item → { n, cp, dari, dariNama, otomatis }
function _ntrBaca(it, s) {
  const c = _ntrC(), man = c.susunan?.manual || {};
  if (it.jenis === "manual") {
    const m = man[s.id]?.[it.nama] || {};
    let n = m.n ?? null, cpDari = "";
    if (m.dari) { const v = _ntrNilaiDari(s.id, m.dari); if (v) { n = v.n; cpDari = v.cp; } }
    return { n, cp: m.cp || "", cpDari, dari: m.dari || "", dariNama: m.dariNama || "" };
  }
  const row = c.nilaiSemua.find((x) => x.siswa_id === s.id && x.mapel_id === it.id), asal = man[s.id]?.[it.kunci] || {};
  const n = row ? (hitungNilaiAkhir(row)?.nilaiAkhir || null) : null;
  return { n, cp: row?.capaian_pembelajaran || "", cpDari: "", dari: asal.dari || "", dariNama: asal.dariNama || "" };
}
// nilai terbaru dari mapel lain untuk satu santri ("mapelId" atau "mapelId::Bagian")
function _ntrNilaiDari(sid, src) {
  const [id, sub] = String(src).split("::"), row = _ntrC().nilaiSemua.find((x) => x.siswa_id === sid && x.mapel_id === id);
  if (!row) return null;
  const r = sub ? lensaSub(row, sub) : row, na = hitungNilaiAkhir(r)?.nilaiAkhir;
  return na > 0 ? { n: na, cp: sub ? cpSub(row.capaian_pembelajaran, sub) : cpTampil(row.capaian_pembelajaran) } : null;
}
// pilihan "Ambil dari" untuk santri (mapel yang sudah ada nilainya)
function _ntrPilihanDari(sid, kecuali) {
  const out = [];
  _ntrC().nilaiSemua.filter((x) => x.siswa_id === sid && x.mapel_id !== kecuali).forEach((row) => {
    const m = (LOOKUP.mapel || []).find((x) => x.id === row.mapel_id); if (!m || m.tanpa_guru) return;
    const subs = typeof subMapel === "function" ? subMapel(m.id) : [];
    if (subs.length) subs.forEach((sb) => { const v = _ntrNilaiDari(sid, m.id + "::" + sb); if (v) out.push({ src: m.id + "::" + sb, nama: sb, n: v.n }); });
    else { const v = _ntrNilaiDari(sid, m.id); if (v) out.push({ src: m.id, nama: m.nama_mapel, n: v.n }); }
  });
  return out.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}
const _ntrPredikat = (n) => (n >= 90 ? "sangat baik" : n >= 80 ? "baik" : n >= 70 ? "cukup baik" : "masih perlu bimbingan");

// ── Buka ──
// prefix: "rw" (Rapor Wali Kelas), "ru" (Rapor Umum), atau kosong (pakai kelas yang sedang dibuka / kelas perwalian)
async function bukaNilaiTambahan(prefix) {
  await ensureLookups();
  let kelasId = prefix && qs(prefix + "-kelas")?.value, semester = prefix && qs(prefix + "-semester")?.value, tahun = prefix && qs(prefix + "-tahun")?.value;
  const rw = typeof RAPOR_WK_CACHE !== "undefined" ? RAPOR_WK_CACHE : null;
  if (!kelasId && rw) ({ kelasId, semester, tahun } = rw);
  if (!kelasId) { const g = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId); kelasId = g?.wali_kelas_id; }
  if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  if (!semester || !tahun) { const a = semesterAktifSekarang(); semester = semester || a.semester; tahun = tahun || a.ta; }
  if (rw && rw.kelasId === kelasId && rw.semester === semester && rw.tahun === tahun && rw.susunan) NTR.c = rw;
  else {
    setGlobalLoading(true, t("rjMuat"));
    try {
      const kelasObj = LOOKUP.kelas.find((k) => k.id === kelasId), siswaList = await apiGetSiswaByKelas(kelasId);
      const nilaiSemua = await supa.from("nilai_rapor").select("*,mapel(nama_mapel,kategori,kkm,tanpa_guru,masuk_umum,masuk_diniyyah)").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun).then(unwrap);
      const susunan = await rsSiapkan(kelasObj, nilaiSemua, { semester, tahun });
      NTR.c = { kelasId, semester, tahun, siswaList, nilaiSemua, kelasObj, susunan };
    } catch (e) { toast(brT("njGagal", e.message || e), "err"); return; }
    finally { setGlobalLoading(false); }
  }
  const c = _ntrC();
  if (!c || !c.susunan) { toast(t("nhGagal"), "err"); return; }
  const wali = typeof guruWaliKelasDari === "function" ? guruWaliKelasDari(c.kelasId) : null;
  const boleh = (typeof _rwkBolehAtur === "function" && _rwkBolehAtur()) || wali?.id === STATE.guruId || (STATE.ruang === "A" && typeof rgPendamping === "function" && rgPendamping()); // Paket A: Admin Pendamping = petugas pengisi nilai

  if (!boleh) { toast(t("rjHakWali"), "err"); return; }
  if (!c.susunan.manual) c.susunan.manual = (await _kvAmbil(_rsKvManual(c.kelasId, c.semester, c.tahun), {}).catch(() => ({}))) || {};
  NTR.sel = new Set(); if (NTR.idx >= _ntrItem().length) NTR.idx = 0;
  _ntrGambar();
}

function _ntrGambar() {
  const c = _ntrC(), e = _ntrE, L = _ntrItem(), siswa = c.siswaList || [], kelas = c.kelasObj?.nama_kelas || "";
  const terisi = (it) => siswa.filter((s) => _ntrBaca(it, s).n > 0).length, total = L.length * siswa.length, sudah = L.reduce((n, it) => n + terisi(it), 0), persen = total ? Math.round((sudah * 100) / total) : 0;
  const kepala = njKp("nota", t("rjTmJ"), `${_njKls(kelas)} · ${e(_nhPrd(c.semester, c.tahun))}`, L.length ? njCincin(persen, t("rjTerisi")) : "");
  if (!L.length) {
    const atur = typeof _rwkBolehAtur === "function" && _rwkBolehAtur();
    return njLukis("tambahan", `<div class="ntx">${kepala}<div class="empty-state"><b>${t("rjTm0")}</b><p>${t(atur ? "rjTm0K" : "rjTm0M")}</p>${atur ? `<button type="button" class="btn btn-accent" onclick="closeModal();setTimeout(()=>bukaSusunanRapor(_rsPaket('${e(kelas)}')),150)">${t("rjSusB")}</button>` : ""}</div></div>`);
  }
  const it = L[NTR.idx] || L[0], n = NTR.sel.size;
  const kartu = siswa.map((s) => {
    const v = _ntrBaca(it, s), pilihan = _ntrPilihanDari(s.id, it.id);
    return `<div class="rj-s ${v.n > 0 ? "isi" : ""}" id="ntx-s-${s.id}"><div class="rj-s1"><label><input type="checkbox" data-f="cek${s.id}" ${NTR.sel.has(s.id) ? "checked" : ""} onchange="_ntrPilih('${s.id}',this.checked)">${_njAv(s.nama)}<span><b><bdi>${e(s.nama)}</bdi></b><small>${v.dari ? brT("rjDari", _njAksen(v.dariNama || _rsLabelSrc(v.dari))) : t("rjManual")}</small></span></label>
      ${v.dari ? `<button type="button" class="bd-tx" onclick="_ntrLepasDari('${s.id}')">${t("rjLepas")}</button>` : ""}<input class="input rj-n" data-f="n${s.id}" type="text" inputmode="decimal" value="${v.n ?? ""}" placeholder="–" aria-label="${t("nhNilai")}: ${e(s.nama)}" ${v.dari ? "readonly" : ""} onchange="_ntrUbahNilai('${s.id}',this.value)"></div>
      <textarea class="input" dir="auto" rows="2" data-f="c${s.id}" aria-label="${t("nhCp")}: ${e(s.nama)}" placeholder="${v.cpDari ? e(v.cpDari.slice(0, 90)) : t("nhCpPh")}" oninput="_ntrUbahCp('${s.id}',this.value)">${e(v.cp)}</textarea>
      <div class="rj-s2">${pilihan.length ? `<select class="input" aria-label="${t("rjAmbilDr")}: ${e(s.nama)}" onchange="if(this.value)_ntrAmbilDari('${s.id}',this.value)"><option value="">${t("rjAmbilDr")}</option>${pilihan.map((p) => `<option value="${e(p.src)}" ${v.dari === p.src ? "selected" : ""}>${e(p.nama)}: ${p.n}</option>`).join("")}</select>` : ""}<small class="rj-st" id="ntx-st-${s.id}" role="status"></small></div></div>`;
  }).join("");
  const kalimat = ["Mampu mempraktikkan", "Terampil menggunakan", "Aktif dan bertanggung jawab dalam", "Mampu menghasilkan karya", "Perlu bimbingan dalam"];
  const mapelKelas = [...new Map(c.nilaiSemua.filter((x) => x.mapel_id !== it.id).map((x) => [x.mapel_id, (LOOKUP.mapel || []).find((m) => m.id === x.mapel_id)])).values()].filter((m) => m && !m.tanpa_guru)
    .flatMap((m) => { const subs = typeof subMapel === "function" ? subMapel(m.id) : []; return subs.length ? subs.map((sb) => ({ src: m.id + "::" + sb, nama: sb })) : [{ src: m.id, nama: m.nama_mapel }]; }).sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  njLukis("tambahan", `<div class="ntx">${kepala}
    <div class="rj-geser" data-gulir="baris" role="group" aria-label="${t("rjBaris")}">${L.map((x, i) => `<button type="button" class="nj-pil" data-f="it${i}" aria-pressed="${x === it}" onclick="_ntrBaris(${i})"><span><b>${_njMapel(x.nama)}</b><small>${brT("njEkN", terisi(x), siswa.length)}</small></span></button>`).join("")}</div>
    <div id="rj-tm"><section class="bd-kt3"><h4>${brT("rjCepat", _njMapel(it.nama))}<button type="button" class="btn btn-outline btn-sm" onclick="ntrTempel()">${t("rjTempel")}</button></h4>
      <div class="rj-cpt"><label>${t("nhNilai")}<input id="ntx-c-n" class="input" type="text" inputmode="decimal" placeholder="85" value="${e(NTR.cn || "")}" oninput="NTR.cn=this.value"></label><label>${t("nhCp")}<textarea id="ntx-c-cp" class="input" dir="auto" rows="2" placeholder="${t("nhCpPh")}" oninput="NTR.ccp=this.value">${e(NTR.ccp || "")}</textarea></label></div>
      <details class="nj-lipat"><summary>${t("rjAwal")}</summary><div class="nj-chips" dir="ltr">${kalimat.map((k) => `<button type="button" class="nj-chip" onclick="_ntrKalimat(this.textContent)">${k}</button>`).join("")}</div></details>
      <div class="rj-tb"><button type="button" class="btn btn-accent" onclick="_ntrTerapkan('semua')">${t("rjKeSemua")}</button><button type="button" class="btn btn-outline" onclick="_ntrTerapkan('kosong')">${t("rjKeKosong")}</button><button type="button" class="btn btn-outline" id="rj-kp" onclick="_ntrTerapkan('pilih')" ${n ? "" : "disabled"}>${brT("rjKePilih", n)}</button></div></section>
    <section class="bd-kt3"><h4>${t("nhSiswa")}<button type="button" class="bd-tx" onclick="_ntrCpOtomatis()">${t("rjCpOto")}</button></h4>
      <div class="nj-tb"><button type="button" class="btn btn-outline" onclick="NTR.sel=${n === siswa.length ? "new Set()" : "new Set(_ntrC().siswaList.map(s=>s.id))"};_ntrGambar()">${t(n === siswa.length ? "njKosongkan" : "njPilihS")}</button><select id="ntx-c-dari" class="input" aria-label="${t("rjAmbilDr")}"><option value="">${t("rjAmbilDr")}</option>${mapelKelas.map((m) => `<option value="${e(m.src)}">${e(m.nama)}</option>`).join("")}</select><button type="button" class="btn btn-outline" id="rj-am" onclick="_ntrDariMassal()" ${n ? "" : "disabled"}>${brT("rjAmbil", n)}</button></div>
      <p class="hr-ket">${t("rjOtoS")}</p><div class="rj-df">${kartu}</div></section>${_ntrAsal(L)}</div></div>`);
}
function _ntrBaris(i) { const d = i - NTR.idx; if (!d) return; gkGeser(() => [qs("rj-tm")], () => { NTR.idx = i; NTR.sel = new Set(); NTR.cn = NTR.ccp = ""; _ntrGambar(); }, d > 0 ? 1 : -1); }
function _ntrKalimat(k) { const el = qs("ntx-c-cp"); el.value = (el.value ? el.value.trim() + " " : "") + k + " "; NTR.ccp = el.value; el.focus(); }

function _ntrAsal(L) {
  const c = _ntrC(), e = _ntrE, baris = [];
  (c.siswaList || []).forEach((s) => L.forEach((it) => { const v = _ntrBaca(it, s); if (v.dari) baris.push(`<div class="nj-it"><p><b><bdi>${e(s.nama)}</bdi></b><b>${v.n ?? "–"}</b></p><small>${e(it.nama)} · ${brT("rjDari", _njAksen(v.dariNama || _rsLabelSrc(v.dari)))}${c.susunan.manual?.[s.id]?.[it.kunci]?.oleh ? ` · ${brT("rjOleh", _njAksen(c.susunan.manual[s.id][it.kunci].oleh))}` : ""}</small></div>`); }));
  return baris.length ? `<details class="nj-lipat bd-kt3"><summary>${brT("rjAsal", baris.length)}</summary><div class="nj-lp-i">${baris.join("")}</div></details>` : "";
}

// ── Simpan ──
async function _ntrSimpanManual(potongan) { // potongan: { siswaId: { kunci: nilaiBaru|null } }
  const c = _ntrC(), man = c.susunan.manual || (c.susunan.manual = {}), kirim = {};
  Object.entries(potongan).forEach(([sid, isi]) => {
    const row = { ...(man[sid] || {}) };
    Object.entries(isi).forEach(([k, v]) => { if (v == null) delete row[k]; else row[k] = { ...(row[k] || {}), ...v, oleh: STATE.guruNama || STATE.namaGuru || "", t: Date.now() }; });
    man[sid] = row; kirim[sid] = row;
  });
  const hasil = await _kvGabung(_rsKvManual(c.kelasId, c.semester, c.tahun), kirim);
  if (hasil && typeof hasil === "object") c.susunan.manual = hasil;
  _ntrSegarkanLatar();
}
async function _ntrSimpanMapel(sid, mapelId, n, cp) {
  const c = _ntrC();
  await apiSimpanNilaiRapor({ siswa_id: sid, mapel_id: mapelId, kelas_id: c.kelasId, semester: c.semester, tahun_ajaran: c.tahun, uas: [{ nama: "Nilai", nilai: Number(n) || 0 }], capaian_pembelajaran: cp || "", diisi_oleh: "wali_kelas" });
  let row = c.nilaiSemua.find((x) => x.siswa_id === sid && x.mapel_id === mapelId);
  if (!row) { row = { siswa_id: sid, mapel_id: mapelId, kelas_id: c.kelasId, ulangan_harian: [], tugas: [], uts: [], mapel: (LOOKUP.mapel || []).find((m) => m.id === mapelId) }; c.nilaiSemua.push(row); }
  row.uas = [{ nama: "Nilai", nilai: Number(n) || 0 }]; row.capaian_pembelajaran = cp || "";
  _ntrSegarkanLatar();
}
function _ntrSegarkanLatar() { NTR.ubah = true; }
// setelah modal ditutup: gambar ulang halaman Rapor Wali Kelas bila datanya sama
setInterval(() => { if (NTR.ubah && !document.querySelector(".ntx")) { NTR.ubah = false; try { if (typeof RAPOR_WK_CACHE !== "undefined" && RAPOR_WK_CACHE === NTR.c && qs("rapor-walikelas-content")?.querySelector(".rwk")) _rwkGambar(); } catch (e) {} } }, 700);
function _ntrStatus(sid, teks, galat) { const el = qs("ntx-st-" + sid); if (el) { el.textContent = teks; el.className = "rj-st " + (galat ? "nj-merah" : "ok"); } }
const _ntrAngka = (v) => { const s = String(v ?? "").replace(",", ".").trim(); if (s === "") return null; const n = Number(s); return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n * 10) / 10)) : NaN; };

async function _ntrUbahNilai(sid, val) {
  const it = _ntrItem()[NTR.idx], n = _ntrAngka(val);
  if (Number.isNaN(n)) { _ntrStatus(sid, t("nyLuar"), true); return; }
  _ntrStatus(sid, t("njMenyimpan"));
  try {
    if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { n } } });
    else await _ntrSimpanMapel(sid, it.id, n, _ntrBaca(it, { id: sid }).cp);
    _ntrStatus(sid, "✓ " + t("njTersimpan")); qs("ntx-s-" + sid)?.classList.toggle("isi", n > 0);
  } catch (e) { _ntrStatus(sid, brT("njGagal", e.message || e), true); }
}
function _ntrUbahCp(sid, val) {
  clearTimeout(NTR.tunda[sid]); _ntrStatus(sid, "…");
  NTR.tunda[sid] = setTimeout(async () => {
    const it = _ntrItem()[NTR.idx];
    try {
      if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { cp: val.trim() } } });
      else { const v = _ntrBaca(it, { id: sid }); await _ntrSimpanMapel(sid, it.id, v.n || 0, val.trim()); }
      _ntrStatus(sid, "✓ " + t("njTersimpan"));
    } catch (e) { _ntrStatus(sid, brT("njGagal", e.message || e), true); }
  }, 800);
}
function _ntrPilih(sid, on) { if (on) NTR.sel.add(sid); else NTR.sel.delete(sid); const n = NTR.sel.size; [["rj-kp", "rjKePilih"], ["rj-am", "rjAmbil"]].forEach(([id, k]) => { const b = qs(id); if (b) { b.disabled = !n; b.textContent = brT(k, n); } }); }

async function _ntrTerapkan(sasaran) {
  const it = _ntrItem()[NTR.idx], c = _ntrC(), n = _ntrAngka(qs("ntx-c-n").value), cp = qs("ntx-c-cp").value.trim();
  if (Number.isNaN(n)) { toast(t("nyLuar"), "err"); return; }
  if (n == null && !cp) { toast(t("rjIsiDulu"), "warn"); return; }
  const target = (c.siswaList || []).filter((s) => sasaran === "semua" || (sasaran === "pilih" ? NTR.sel.has(s.id) : !(_ntrBaca(it, s).n > 0)));
  if (!target.length) { toast(t(sasaran === "kosong" ? "rjPenuh" : "njEkS0"), "warn"); return; }
  const adaIsi = target.filter((s) => _ntrBaca(it, s).n > 0 || _ntrBaca(it, s).cp).length;
  if (adaIsi && sasaran !== "kosong" && !(await konfirmasiTema(brT("rjTimpa", adaIsi, _ntrE(it.nama)), { judul: brT("rjCepat", _ntrE(it.nama)), teksYa: t("njTerap") }))) return;
  try {
    setGlobalLoading(true, t("njMenyimpan"));
    if (it.jenis === "manual") {
      const pot = {}; target.forEach((s) => { const v = {}; if (n != null) { v.n = n; v.dari = ""; v.dariNama = ""; } if (cp) v.cp = cp; pot[s.id] = { [it.kunci]: v }; });
      await _ntrSimpanManual(pot);
    } else {
      for (const s of target) { const lama = _ntrBaca(it, s); await _ntrSimpanMapel(s.id, it.id, n != null ? n : lama.n || 0, cp || lama.cp); }
    }
    NTR.cn = NTR.ccp = ""; toast(brT("rjTmOk", it.nama, target.length), "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
async function _ntrAmbilDari(sid, src) {
  const it = _ntrItem()[NTR.idx], v = _ntrNilaiDari(sid, src), nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, "");
  if (!v) { toast(t("rjDari0"), "err"); return; }
  try {
    if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: src, dariNama: nama, n: v.n, cp: _ntrBaca(it, { id: sid }).cp || v.cp } } });
    else { await _ntrSimpanMapel(sid, it.id, v.n, _ntrBaca(it, { id: sid }).cp || v.cp); await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: src, dariNama: nama } } }); }
    toast(brT("rjDariOk", it.nama, nama, v.n), "ok"); _ntrGambar();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
async function _ntrDariMassal() {
  const src = qs("ntx-c-dari").value; if (!src) { toast(t("rjPilihM"), "warn"); return; }
  const it = _ntrItem()[NTR.idx], nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, ""), c = _ntrC();
  const target = (c.siswaList || []).filter((s) => NTR.sel.has(s.id)), tanpa = [];
  try {
    setGlobalLoading(true, t("njMenyimpan"));
    const pot = {};
    for (const s of target) {
      const v = _ntrNilaiDari(s.id, src); if (!v) { tanpa.push(s.nama); continue; }
      if (it.jenis === "manual") pot[s.id] = { [it.kunci]: { dari: src, dariNama: nama, n: v.n, cp: _ntrBaca(it, s).cp || v.cp } };
      else { await _ntrSimpanMapel(s.id, it.id, v.n, _ntrBaca(it, s).cp || v.cp); pot[s.id] = { [it.kunci]: { dari: src, dariNama: nama } }; }
    }
    if (Object.keys(pot).length) await _ntrSimpanManual(pot);
    toast(brT("rjDariN", Object.keys(pot).length, nama) + (tanpa.length ? " " + brT("rjDariK", tanpa.length) : ""), tanpa.length ? "warn" : "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
async function _ntrLepasDari(sid) {
  const it = _ntrItem()[NTR.idx];
  try { await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: "", dariNama: "" } } }); toast(t("rjLepasOk"), "ok"); _ntrGambar(); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
async function _ntrCpOtomatis() {
  const it = _ntrItem()[NTR.idx], c = _ntrC(), nama = it.nama.toLowerCase();
  const target = (c.siswaList || []).filter((s) => { const v = _ntrBaca(it, s); return v.n > 0 && !v.cp; });
  if (!target.length) { toast(t("rjCp0"), "warn"); return; }
  try {
    setGlobalLoading(true, t("njMenyimpan"));
    const kal = (n) => `Ananda menunjukkan kemampuan ${_ntrPredikat(n)} dalam ${nama}.`;
    if (it.jenis === "manual") { const pot = {}; target.forEach((s) => { pot[s.id] = { [it.kunci]: { cp: kal(_ntrBaca(it, s).n) } }; }); await _ntrSimpanManual(pot); }
    else for (const s of target) { const v = _ntrBaca(it, s); await _ntrSimpanMapel(s.id, it.id, v.n, kal(v.n)); }
    toast(brT("rjCpN", target.length), "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}


// ============================================================
//  📋 TEMPEL NILAI (salin dari Excel / WA / catatan) — untuk baris Nilai Tambahan Rapor.
//  Pakai pencocok nama yang sama dengan Input Nilai (nilai-tempel.js). Boleh ada kolom capaian.
// ============================================================
const NTT = { teks: "", baris: [], santri: [] };
function _nttUrai(teks) {
  const out = [];
  String(teks || "").replace(/\r/g, "").split("\n").forEach((baris, i) => {
    if (!baris.trim()) return;
    const sel = baris.split("\t").map((x) => x.trim());
    if (!/[0-9]/.test(baris) && /nama/i.test(baris)) return; // baris judul kolom Excel
    let cp = "", inti = baris;
    if (sel.length >= 3) { // Excel: No | Nama | Nilai | Capaian
      const k = sel.findIndex((x, j) => j > 0 && /^[0-9]{1,3}([.,][0-9]{1,3})?$/.test(x));
      if (k > 0) { cp = sel.slice(k + 1).filter(Boolean).join(" "); inti = sel.slice(0, k + 1).join("\t"); }
    } else if (sel.length === 1) { // WA: "Fadhil 85 - Mampu …"
      const m = baris.match(/^(.*?[^0-9][\s:=]*[0-9]{1,3}(?:[.,][0-9]{1,3})?)\s*[-–|:]\s+([A-Za-z].{3,})$/);
      if (m) { inti = m[1]; cp = m[2].trim(); }
    }
    const r = (typeof _ntUrai === "function" ? _ntUrai(inti) : [])[0];
    if (r) out.push({ ...r, no: i + 1, cp });
  });
  return out;
}
function ntrTempel() {
  const it = _ntrItem()[NTR.idx]; if (!it) return;
  if (typeof _ntUrai !== "function") { toast(t("nhGagal"), "err"); return; }
  const e = _ntrE, c = _ntrC();
  njLukis("tambahan", `<div class="ntx">${njKp("nota", brT("rjTpJ", _njMapel(it.nama)), `${_njKls(c.kelasObj)} · ${e(_nhPrd(c.semester, c.tahun))}`, `<button type="button" class="nh-kaca" onclick="_ntrGambar()">${t("njKembali")}</button>`)}
    <section class="bd-kt3"><h4><label for="ntt-teks">${t("nyTeks")}</label></h4><textarea id="ntt-teks" class="input" dir="auto" rows="10" spellcheck="false" placeholder="Abdillah 88&#10;Arganta 80 - Terampil menggunakan alat">${e(NTT.teks)}</textarea><p class="hr-ket">${t("rjTpK")}</p>
    ${njCek("ntt-bulat", t("nyBulat"), "", _ntPakaiBulat(), "")}</section>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="_ntrGambar()">${t("njBatal")}</button><button type="button" class="btn btn-accent" onclick="_nttLanjut()">${t("nyCocok")}</button></div></div>`);
  qs("modal-panel").scrollTop = 0; setTimeout(() => qs("ntt-teks")?.focus({ preventScroll: true }), 60);
}
function _nttLanjut() {
  NTT.teks = qs("ntt-teks").value; _ntSetBulat(qs("ntt-bulat")?.checked !== false);
  const b = _nttUrai(NTT.teks); if (!b.length) { toast(t("nyBaca0"), "err"); return; }
  NTT.santri = _ntrC().siswaList || [];
  NTT.baris = _ntCocokkan(b, NTT.santri);
  _nttGambar();
}
function _nttPilih(i, id) { const b = NTT.baris[i]; if (!b) return; NTT.cp = qs("ntt-cp") ? qs("ntt-cp").checked : true; b.lewat = id === "-"; b.siswaId = b.lewat ? "" : id; b.status = b.siswaId ? "pasti" : "tidak"; _nttGambar(); }
function _nttGambar() {
  const e = _ntrE, B = NTT.baris, it = _ntrItem()[NTR.idx], c = _ntrC(), pakai = new Map(); B.forEach((b, i) => { if (b.siswaId && b.nilai !== null && !b.galat) pakai.set(b.siswaId, (pakai.get(b.siswaId) || []).concat(i)); });
  const ganda = new Set([...pakai.values()].filter((x) => x.length > 1).flat()), n = { pasti: 0, periksa: 0, tidak: 0 }; B.forEach((b) => { if (b.nilai !== null && !b.galat && !b.lewat) n[b.siswaId ? (b.status === "pasti" ? "pasti" : "periksa") : "tidak"]++; });
  const urut = NTT.santri.slice().sort((a, b) => a.nama.localeCompare(b.nama, "id")), belum = NTT.santri.filter((s) => !pakai.has(s.id)), jadi = n.pasti + n.periksa;
  const op = (s, b) => `<option value="${s.id}" ${s.id === b.siswaId ? "selected" : ""}>${e(s.nama)}</option>`;
  const baris = B.map((b, i) => {
    const g = ganda.has(i), st = b.galat ? "no" : g || (!b.siswaId && !b.lewat) ? "no" : b.lewat ? "" : b.status === "pasti" ? "ok" : "jr", saranId = new Set((b.saran || []).map(([, si]) => NTT.santri[si].id));
    const pesan = b.galat ? t("nyLuar") : g ? t("nyGanda") : b.lewat ? "" : !b.siswaId ? t("nyNihil") : b.status === "pasti" ? "" : t("nyMirip");
    return `<div class="ny-b ${st && "ny-" + st}"><div class="ny-at"><bdi>${e(b.nama || "–")}</bdi><span><span class="bd-cp ${st && "bd-" + st}">${t(b.lewat ? "nyLompat" : st === "ok" ? "nyPasti" : st === "jr" ? "nyPeriksa" : b.galat ? "nyPeriksa" : "nyTidak")}</span> <b class="nj-rk-n">${b.nilai === null ? "–" : String(b.nilai).replace(".", ",")}</b></span></div>
      ${b.galat ? "" : `<select class="input nj-lebar" data-f="ntt${i}" aria-label="${t("nhSiswa")}: ${e(b.nama)}" onchange="_nttPilih(${i},this.value)"><option value="">${t("nyTidak")}</option><option value="-" ${b.lewat ? "selected" : ""}>${t("nyLompat")}</option>${saranId.size ? `<optgroup label="${t("nyMungkin")}">${b.saran.map(([, si]) => op(NTT.santri[si], b)).join("")}</optgroup>` : ""}<optgroup label="${t("nySemua")}">${urut.filter((s) => !saranId.has(s.id)).map((s) => op(s, b)).join("")}</optgroup></select>`}
      ${pesan ? `<p class="ny-ps">${pesan}</p>` : ""}${b.cp ? `<p class="ny-ps" dir="auto">${e(b.cp)}</p>` : ""}</div>`; }).join("");
  njLukis("tambahan", `<div class="ntx">${njKp("nota", brT("rjTpJ", _njMapel(it.nama)), `${_njKls(c.kelasObj)} · ${e(_nhPrd(c.semester, c.tahun))}`, `<button type="button" class="nh-kaca" onclick="ntrTempel()">${t("nyUbah")}</button>`)}
    <div class="ny-rk" role="status">${[["ok", "nyPasti", n.pasti], ["jr", "nyPeriksa", n.periksa], ["no", "nyTidak", n.tidak]].map(([k, l, x]) => `<span class="bd-cp ${x ? "bd-" + k : ""}">${t(l)} <b>${x}</b></span>`).join("")}</div>
    <div class="ny-df">${baris}</div>${belum.length ? `<details class="nj-lipat"><summary>${brT("nyBelum", belum.length)}</summary><p class="hr-ket">${belum.map((s) => `<bdi>${e(s.nama)}</bdi>`).join(" · ")}</p></details>` : ""}${B.some((b) => b.cp) ? njCek("ntt-cp", t("rjTpCp"), t("rjTpCpK"), NTT.cp !== false, "") : ""}
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="ntrTempel()">${t("nyUbah")}</button><button type="button" class="btn btn-accent" ${ganda.size || !jadi ? "disabled" : ""} onclick="_nttSimpan()">${jadi ? brT("rjTpS", jadi) : t("nyIsi0")}</button></div></div>`);
}
async function _nttSimpan() {
  const it = _ntrItem()[NTR.idx], B = NTT.baris.filter((b) => b.siswaId && b.nilai !== null && !b.galat);
  if (!B.length) { toast(t("nyIsi0"), "err"); return; }
  if (new Set(B.map((b) => b.siswaId)).size !== B.length) { toast(t("nyGanda"), "err"); return; }
  const pakaiCp = qs("ntt-cp") ? qs("ntt-cp").checked : false;
  try {
    setGlobalLoading(true, t("njMenyimpan"));
    if (it.jenis === "manual") {
      const pot = {}; B.forEach((b) => { const v = { n: b.nilai, dari: "", dariNama: "" }; if (pakaiCp && b.cp) v.cp = b.cp; pot[b.siswaId] = { [it.kunci]: v }; });
      await _ntrSimpanManual(pot);
    } else {
      for (const b of B) { const lama = _ntrBaca(it, { id: b.siswaId }); await _ntrSimpanMapel(b.siswaId, it.id, b.nilai, pakaiCp && b.cp ? b.cp : lama.cp); }
    }
    NTT.teks = ""; toast(brT("rjTmOk", it.nama, B.length), "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
