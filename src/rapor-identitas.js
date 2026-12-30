// ============================================================
//  🪪 DATA SANTRI + 📘 SAMPUL & IDENTITAS RAPOR (Des 2026)
//  1) Kelengkapan data santri (NISN & Alamat wajib, sisanya untuk halaman Identitas) per kelas.
//     Wali kelas: "Ajukan Perbaikan" (isi data / lapor) → masuk kv "data:usulan" → Admin/Kepala/Pengelola
//     menerima → langsung memperbarui tabel siswa + Buku Induk (bosp:induk:<ruang>:<id>). Bisa juga minta ke
//     wali santri lewat WA (tanpa emoji).
//  2) Cetak Sampul + Profil Sekolah + Identitas Santri, kertas F4 8,5 × 13 inci. Profil sekolah sama untuk
//     semua santri (kv global "profil:sekolah-rapor"); foto & tanda tangan dikosongkan untuk diisi manual.
// ============================================================
const RID = { kelas: null, siswa: [], tambah: {}, usulan: {}, profil: null, ringkas: {} };
const RID_PROFIL_BAWAAN = {
  nama: "PKBM AL UMM BARABAI", npsn: "P9970482", akreditasi: "Predikat A (SK BAN PAUD PNF Tanggal 05-12-2022)",
  alamat: "Jl. Masjid Al Umm Barabai, Komp. Bulau Indah Baru, RT 009/ RW 005", telp: "-", desa: "Banua Binjai", kecamatan: "Barabai",
  kabupaten: "Hulu Sungai Tengah", provinsi: "Kalimantan Selatan", kodepos: "71315", website: "-", email: "pkbm.alumm@gmail.com",
  instagram: "@pkbmalumm", facebook: "@Pkbm Al Umm Barabai", yayasan: "YAYASAN AL UMM HULU SUNGAI TENGAH",
  alamat_yayasan: "Jl. Masjid Al Umm Barabai, Komp. Bulau Indah Baru, Desa Banua Binjai, RT. 009 / RW. 005, Kec. Barabai, Kab. Hulu Sungai Tengah, Prov. Kalimantan Selatan, Kode Pos 71315, email pkbm: pkbm.alumm@gmail.com",
  jabatan_ttd: "Kepala PKBM Al Umm Barabai", tempat: "Barabai",
};
const RID_PROFIL_LABEL = [["nama", "Nama Satuan Pendidikan"], ["npsn", "NPSN"], ["akreditasi", "Status Akreditasi"], ["alamat", "Alamat Satuan Pendidikan"], ["telp", "Telepon"], ["desa", "Desa/Kelurahan"], ["kecamatan", "Kecamatan"], ["kabupaten", "Kabupaten/Kota"], ["provinsi", "Provinsi"], ["kodepos", "Kode Pos"], ["website", "Website"], ["email", "Email"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["yayasan", "Nama Yayasan (sampul)"], ["alamat_yayasan", "Alamat Yayasan (sampul)"], ["jabatan_ttd", "Jabatan Penanda Tangan"], ["tempat", "Tempat Tanda Tangan"]];
// Isian data santri: [kunci, label, sumber s=tabel siswa / t=Buku Induk, tipe, wajib?]
const RID_ISIAN = [
  ["nisn", "NISN", "s", "text", true], ["alamat_asal", "Alamat Peserta Didik", "s", "text", true],
  ["tempat_lahir", "Tempat Lahir", "s", "text"], ["tanggal_lahir", "Tanggal Lahir", "s", "date"],
  ["jk", "Jenis Kelamin", "t", "pilih:L=Laki-laki,P=Perempuan"], ["anak_ke", "Anak ke-", "t", "number"], ["jml_saudara", "Dari … Bersaudara", "t", "number"],
  ["sekolah_asal", "Sekolah Asal", "s", "text"], ["diterima_kelas", "Diterima di Kelas", "t", "text"], ["tgl_diterima", "Tanggal Diterima", "t", "date"],
  ["nama_ayah", "Nama Ayah", "s", "text"], ["nama_ibu", "Nama Ibu", "s", "text"], ["alamat_ortu", "Alamat Orang Tua", "t", "text"],
  ["no_wa_ayah", "No. Telepon Ayah", "s", "tel"], ["no_wa_ibu", "No. Telepon Ibu", "s", "tel"],
  ["pekerjaan_ayah", "Pekerjaan Ayah", "s", "text"], ["pekerjaan_ibu", "Pekerjaan Ibu", "s", "text"],
  ["nama_wali", "Nama Wali", "t", "text"], ["alamat_wali", "Alamat Wali", "t", "text"], ["pekerjaan_wali", "Pekerjaan Wali", "t", "text"],
];
const _ridE = (s) => escapeHtml(s == null ? "" : String(s));
const _ridBolehPutus = () => (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek()) || (typeof rgAkses === "function" && rgAkses("Pg") === "U");
const _ridBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const _ridTgl = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]} ${_ridBulan[+m[2] - 1]} ${m[1]}` : ""; };
const _ridTingkat = (nk) => parseInt(String(nk || "").match(/\d+/)?.[0], 10) || 0;

function _ridNilai(s, k) {
  const t = RID.tambah[s.id] || {}, d = RID_ISIAN.find((x) => x[0] === k);
  if (k === "jk") return t.jk || (s.ruang_id === "Pa" ? "L" : s.ruang_id === "Pi" ? "P" : "");
  return String((d && d[2] === "t" ? t[k] : s[k]) ?? "").trim();
}
function _ridKurang(s, hanyaWajib) { return RID_ISIAN.filter(([k, , , , w]) => (hanyaWajib ? w : true) && !/^(nama_wali|alamat_wali|pekerjaan_wali|no_wa_ibu)$/.test(k) && !(k === "no_wa_ayah" && _ridNilai(s, "no_wa_ibu")) && !_ridNilai(s, k)); }

const _ridAda = (r) => { if (r.error) throw r.error; return r.data || []; }; // gagal membaca jangan dianggap "tidak ada siswa"
async function _ridMuat(kelasId) {
  const kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId);
  const kol = "id,nama,nis,ruang_id,kelas_id," + RID_ISIAN.filter((x) => x[2] === "s").map((x) => x[0]).join(",");
  const siswa = (_ridAda(await supaSemua.from("siswa").select(kol).eq("kelas_id", kelasId).eq("status_aktif", true)))
    .sort((a, b) => String(a.nis || "~").localeCompare(String(b.nis || "~"), "id", { numeric: true }) || a.nama.localeCompare(b.nama, "id"));
  const kunci = siswa.map((s) => `bosp:induk:${s.ruang_id}:${s.id}`), tambah = {};
  if (kunci.length) (_ridAda(await supaSemua.from("kuliah_pengaturan").select("kunci,nilai").eq("ruang_id", "*").in("kunci", kunci))).forEach((r) => { tambah[r.kunci.split(":").slice(3).join(":")] = r.nilai || {}; });
  const usulan = (await _kvAmbil("data:usulan", {})) || {};
  Object.assign(RID, { kelas, siswa, tambah, usulan });
  RID.ringkas[kelasId] = { t: Date.now(), kurang: siswa.filter((s) => _ridKurang(s, true).length).length, n: siswa.length };
  return RID;
}
async function _ridProfil() {
  if (!RID.profil) RID.profil = { ...RID_PROFIL_BAWAAN, ...((await _kvAmbil("profil:sekolah-rapor", {})) || {}) };
  RID.profil.jabatan_ttd = String(RID.profil.jabatan_ttd || "").replace(/^Ketua\b/i, "Kepala"); // sebutan resmi: Kepala PKBM
  return RID.profil;
}

// ───────────── 🪪 KELENGKAPAN DATA SANTRI ─────────────
const _ridLbl = (k) => t("rjF_" + k), _ridKpl = (img, j, kanan) => njKp(img, j, _njKls(RID.kelas), kanan);
async function _ridSiap(jenis, muat, gambar) { try { await muat(); if (njAda(jenis)) gambar(); } catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); if (njAda(jenis)) closeModal(); } }
async function bukaDataSantri(kelasId) {
  kelasId = kelasId || RAPOR_WK_CACHE?.kelasId; if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  RID.kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId); njLukis("datasiswa", _ridKpl("data", t("nhId")) + loadingHTML());
  return _ridSiap("datasiswa", () => _ridMuat(kelasId), _ridGambarData);
}
function _ridKartuUsul(id, u) {
  const s = RID.siswa.find((x) => x.id === u.siswa_id) || {}, tg = (k, v) => (k.includes("tanggal") || k === "tgl_diterima" ? _ridTgl(v) || v : v), st = { menunggu: ["bd-jr", "rjUsM"], diterima: ["bd-ok", "rjUsT"], ditolak: ["bd-no", "rjUsX"] }[u.status] || ["", "rjUsM"];
  const isi = Object.entries(u.isi || {}).map(([k, v]) => { const lama = s.id ? _ridNilai(s, k) : ""; return `<p class="rj-krg"><b>${RID_ISIAN.some((x) => x[0] === k) ? _ridLbl(k) : _ridE(k)}</b>${lama && u.status === "menunggu" ? `<s><bdi>${_ridE(tg(k, lama))}</bdi></s> ` : ""}<bdi>${_ridE(tg(k, v))}</bdi></p>`; }).join("");
  return `<div class="nj-it"><p><b><bdi>${_ridE(u.nama)}</bdi></b><span class="bd-cp ${st[0]}">${t(st[1])}</span></p><small>${_njAksen(u.oleh || "–")} · ${new Date(u.t).toLocaleDateString(brLokal(), { day: "numeric", month: "short", year: "numeric" })}</small>${isi}${u.catatan ? `<p class="rj-krg"><b>${t("njCat")}</b><bdi>${_ridE(u.catatan)}</bdi></p>` : ""}${u.alasan ? `<p class="rj-krg"><b>${t("rjUsA")}</b><bdi>${_ridE(u.alasan)}</bdi></p>` : ""}
    ${_ridBolehPutus() && u.status === "menunggu" ? `<div class="rj-tb"><button type="button" class="btn btn-accent" onclick="_ridPutus('${_ridE(id)}',true,this)">${t("rjUsY")}</button><button type="button" class="btn btn-outline" onclick="_ridPutus('${_ridE(id)}',false,this)">${t("rjUsN")}</button></div>` : ""}</div>`;
}
function _ridGambarData() {
  const { siswa, usulan } = RID, milik = Object.entries(usulan).filter(([, u]) => siswa.some((s) => s.id === u.siswa_id)).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)), tunggu = milik.filter(([, u]) => u.status === "menunggu"), lampau = milik.filter(([, u]) => u.status !== "menunggu"), lengkap = siswa.filter((s) => !_ridKurang(s, true).length).length;
  const nilai = (s) => (_ridKurang(s, true).length ? 0 : _ridKurang(s).length ? 1 : 2), baris = siswa.map((s, i) => [s, i]).sort((a, b) => nilai(a[0]) - nilai(b[0]) || a[1] - b[1]).map(([s]) => {
    const cek = s.nisn && (!/^\d{10}$/.test(String(s.nisn)) || siswa.some((y) => y.id !== s.id && y.nisn === s.nisn)), w = _ridKurang(s, true), lain = _ridKurang(s).filter((x) => !x[4]), n = tunggu.filter(([, u]) => u.siswa_id === s.id).length;
    return `<div class="nj-rk rj-ds">${_njAv(s.nama)}<span><b><bdi>${_ridE(s.nama)}</bdi></b><span class="nj-kmp">${w.map((x) => `<em class="bd-cp bd-no">${brT("njKr", _ridLbl(x[0]))}</em>`).join("")}${cek ? `<em class="bd-cp bd-jr">${t("rjNisnC")}</em>` : ""}${lain.length ? `<em class="bd-cp">${brT("rjDtL", lain.length)}</em>` : ""}${!w.length && !lain.length ? `<em class="bd-cp bd-ok">✓ ${t("njPtOk")}</em>` : ""}${n ? `<em class="bd-cp bd-jr">${t("rjUsM")}: ${n}</em>` : ""}</span></span>
      <button type="button" class="btn btn-outline btn-sm" onclick="_ridFormUsul('${s.id}')">${t("rjPerbaiki")}</button>${w.length || lain.length ? `<button type="button" class="nj-wa" aria-label="${brT("rjWaOr", _ridE(s.nama))}" title="${brT("rjWaOr", _ridE(s.nama))}" onclick="_ridWaWali('${s.id}')">${ikonWa(22)}</button>` : ""}</div>`; }).join("");
  njLukis("datasiswa", `${_ridKpl("data", t("nhId"), njCincin(siswa.length ? Math.round((lengkap * 100) / siswa.length) : 0, t("rjWajib")))}<p class="hr-ket">${t("rjDtK")}</p>
    ${tunggu.length ? `<section class="bd-kt3"><h4>${t(_ridBolehPutus() ? "rjUsP" : "rjUsM2")}<span class="bd-cp bd-jr">${tunggu.length}</span></h4><div class="nj-lp-i rj-us">${tunggu.map(([id, u]) => _ridKartuUsul(id, u)).join("")}</div></section>` : ""}
    <div class="nj-rkl nj-1k">${baris || `<div class="empty-state"><b>${t("nhSiswa0")}</b></div>`}</div>${lampau.length ? `<details class="nj-lipat bd-kt3"><summary>${brT("rjUsR", lampau.length)}</summary><div class="nj-lp-i rj-us">${lampau.map(([id, u]) => _ridKartuUsul(id, u)).join("")}</div></details>` : ""}`);
}
function _ridKeData() { gkGeser(() => [document.querySelector('.nj[data-nj="datasiswa"]')], _ridGambarData, -1); }
function _ridFormUsul(sid) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const kolom = ([k, , , tipe, w]) => { const v = _ridNilai(s, k), id = "rid-f-" + k;
    return `<label for="${id}">${_ridLbl(k)}${v ? "" : ` <em class="bd-cp ${w ? "bd-no" : ""}">${t(w ? "rjWajib" : "njKosongK")}</em>`}${tipe.startsWith("pilih:") ? `<select class="input" id="${id}"><option value="">–</option>${["L", "P"].map((a) => `<option value="${a}" ${v === a ? "selected" : ""}>${t("rjJk" + a)}</option>`).join("")}</select>` : `<input class="input" dir="auto" id="${id}" type="${tipe === "number" ? "text" : tipe}" ${tipe === "number" || k === "nisn" ? 'inputmode="numeric"' : ""} value="${_ridE(v)}">`}</label>`; };
  const G = [["rjGr1", ["nisn", "alamat_asal"]], ["rjGr2", ["tempat_lahir", "tanggal_lahir", "jk", "anak_ke", "jml_saudara", "sekolah_asal", "diterima_kelas", "tgl_diterima"]], ["rjGr3", RID_ISIAN.map((x) => x[0]).slice(10)]];
  gkGeser(() => [document.querySelector('.nj[data-nj="datasiswa"]')], () => { njLukis("datasiswa", `${njKp("data", _njAksen(s.nama), t("rjUbK"), `<button type="button" class="nh-kaca" onclick="_ridKeData()">${t("njKembali")}</button>`)}
    ${G.map(([j, L]) => `<section class="bd-kt3"><h4>${t(j)}</h4><div class="rj-fm">${L.map((k) => kolom(RID_ISIAN.find((x) => x[0] === k))).join("")}</div></section>`).join("")}
    <section class="bd-kt3"><h4><label for="rid-f-catatan">${t("rjLap")}</label></h4><textarea class="input nj-lebar" dir="auto" id="rid-f-catatan" rows="2" placeholder="${t("rjLapP")}"></textarea></section>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="_ridKeData()">${t("njBatal")}</button><button type="button" class="btn btn-accent" onclick="_ridKirimUsul('${sid}',this)">${t("rjKirim")}</button></div>`); qs("modal-panel").scrollTop = 0; }, 1);
}
async function _ridKirimUsul(sid, btn) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const isi = {};
  RID_ISIAN.forEach(([k]) => { const v = (qs("rid-f-" + k)?.value || "").trim(); if (v && v !== _ridNilai(s, k)) isi[k] = v; });
  const catatan = (qs("rid-f-catatan")?.value || "").trim();
  if (isi.nisn && !/^\d{10}$/.test(isi.nisn)) { toast(t("rjNisn10"), "err"); return; }
  ["anak_ke", "jml_saudara"].forEach((k) => { if (isi[k] && !/^\d{1,2}$/.test(isi[k])) delete isi[k]; });
  if (!Object.keys(isi).length && !catatan) { toast(t("rjUb0"), "err"); return; }
  const id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  btn.disabled = true;
  try {
    await _kvGabung("data:usulan", { [id]: { siswa_id: sid, nama: s.nama, kelas: RID.kelas?.nama_kelas || "", isi, catatan, oleh: STATE.guruNama || "", oleh_id: STATE.guruId || "", t: Date.now(), status: "menunggu" } });
    toast(t(Object.keys(isi).length ? "rjUsOk" : "rjLapOk"), "ok");
    await _ridMuat(RID.kelas.id); if (njAda("datasiswa")) _ridGambarData(); _ridSegarkanPita();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); btn.disabled = false; }
}
async function _ridPutus(id, terima, btn) {
  if (!_ridBolehPutus()) { toast(t("njBbHak"), "err"); return; }
  const u = RID.usulan[id]; if (!u || u.status !== "menunggu") return;
  let alasan = "";
  if (!terima) { const a = await promptTema(t("rjUsAp"), "", { judul: t("rjUsN"), ikon: "", teksOk: t("rjUsN") }); if (a == null || a === false) return; alasan = String(a).trim(); }
  btn.disabled = true;
  try {
    if (terima && Object.keys(u.isi || {}).length) {
      const s = RID.siswa.find((x) => x.id === u.siswa_id) || (await supaSemua.from("siswa").select("id,ruang_id").eq("id", u.siswa_id).maybeSingle()).data;
      if (!s) throw new Error(t("rjSis0"));
      const isiS = {}, isiT = {};
      Object.entries(u.isi).forEach(([k, v]) => { const d = RID_ISIAN.find((x) => x[0] === k); if (d) (d[2] === "s" ? isiS : isiT)[k] = v; });
      if (Object.keys(isiS).length) { const r = await supaSemua.from("siswa").update(isiS).eq("id", s.id); if (r.error) throw r.error; }
      if (Object.keys(isiT).length) await _bspGabungUmum(`bosp:induk:${s.ruang_id}:${s.id}`, { ...isiT, t: Date.now(), oleh: STATE.guruNama || "" });
      if (typeof BI !== "undefined" && BI) BI.t = 0;
    }
    await _kvGabung("data:usulan", { [id]: { status: terima ? "diterima" : "ditolak", alasan, diputus_oleh: STATE.guruNama || "", t_putus: Date.now() } });
    toast(t(terima ? "rjUsTok" : "rjUsXok"), "ok");
    await _ridMuat(RID.kelas.id); if (njAda("datasiswa")) _ridGambarData(); _ridSegarkanPita();
  } catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); btn.disabled = false; }
}
function _ridWaWali(sid) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const kurang = _ridKurang(s).map((x) => "- " + x[1]).join("\n");
  const wali = guruWaliKelasDari(RID.kelas?.id);
  const teks = `Assalamu'alaikum warahmatullah, Bapak/Ibu orang tua *${s.nama}*.\n\nKami sedang melengkapi data rapor dan buku induk ananda di PKBM Al Umm Barabai. Mohon bantuannya mengirimkan data berikut:\n${kurang}\n\nBoleh dibalas lewat chat ini (NISN bisa dilihat di kartu NISN atau ijazah sebelumnya). Jazakumullahu khairan.\n\n${wali ? wali.nama + ", " : ""}Wali Kelas ${RID.kelas?.nama_kelas || ""}`;
  const aman = typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
  const raw = s.no_wa_ayah || s.no_wa_ibu, nomor = raw ? (typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(raw) : String(raw).replace(/\D/g, "").replace(/^0/, "62")) : "";
  if (!nomor) { toast(t("rjWa0o"), "warn"); njSalin(aman); return; }
  window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(aman)}`, "_blank");
}

// ───────────── 📘 SAMPUL, PROFIL SEKOLAH & IDENTITAS (F4) ─────────────
const _ridBolehSampul = (nk) => _ridBolehPutus() || [7, 10].includes(_ridTingkat(nk));
async function bukaSampulIdentitas(kelasId) {
  kelasId = kelasId || RAPOR_WK_CACHE?.kelasId; if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  RID.kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId); RID.hal = "123"; njLukis("sampul", _ridKpl("mushaf", t("nhSamp")) + loadingHTML());
  return _ridSiap("sampul", () => Promise.all([_ridMuat(kelasId), _ridProfil()]), _ridGambarSampul);
}
function _ridHal(k) { const h = RID.hal.includes(k) ? RID.hal.replace(k, "") : [...RID.hal, k].sort().join(""); if (!h) return void toast(t("rjHal0"), "warn"); RID.hal = h; qs("rid-c-hal").value = h; [..."123"].forEach((x) => document.querySelector(`[data-f="hal${x}"]`).setAttribute("aria-pressed", h.includes(x))); }
function _ridGambarSampul() {
  const { siswa } = RID, p = RID.profil, hari = tanggalISO();
  // ringkasan per isian (diterima_kelas otomatis dari kelas → tidak dihitung)
  const isian = RID_ISIAN.filter(([k]) => !/^(diterima_kelas|nama_wali|alamat_wali|pekerjaan_wali|no_wa_ibu)$/.test(k));
  const stat = isian.map(([k, , , , w]) => ({ k, w, kosong: siswa.filter((s) => _ridKurang(s).some((x) => x[0] === k)) })).filter((x) => x.kosong.length).sort((a, b) => !!b.w - !!a.w);
  const wajib = siswa.filter((s) => !_ridKurang(s, true).length).length, hal = (k, a, b) => `<button type="button" class="nj-pil" data-f="hal${k}" aria-pressed="${RID.hal.includes(k)}" onclick="_ridHal('${k}')"><i class="rj-lbr rj-l${k}" aria-hidden="true"></i><span><b>${t(a)}</b><small>${t(b)}</small></span></button>`;
  njLukis("sampul", `${_ridKpl("mushaf", t("nhSamp"), njCincin(siswa.length ? Math.round((wajib * 100) / siswa.length) : 0, t("rjWajib")))}
    <section class="bd-kt3"><h4>${t("rjHal")}</h4><div class="rj-3">${hal("1", "rjHal1", "rjHal1K")}${hal("2", "rjHal2", "rjHal2K")}${hal("3", "rjHal3", "rjHal3K")}</div><input type="hidden" id="rid-c-hal" value="${RID.hal}">
      <div class="rj-fm"><label for="rid-c-siswa">${t("nhSiswa")}<select class="input" id="rid-c-siswa"><option value="">${brT("rjSmSis", siswa.length)}</option>${siswa.map((s) => `<option value="${s.id}">${_ridE(s.nama)}</option>`).join("")}</select></label>
        <label for="rid-c-tempat">${t("rjTempat")}<input class="input" id="rid-c-tempat" value="${_ridE(p.tempat)}"></label><label for="rid-c-tgl">${t("rjTgl")}<input class="input" id="rid-c-tgl" type="date" value="${hari}"></label><label for="rid-c-ttd">${t("rjTtd")}<input class="input" id="rid-c-ttd" value="${_ridE((typeof _namaPejabat === "function" && _namaPejabat({})) || "")}"></label></div><p class="hr-ket">${t("rjHalK")}</p></section>
    <section class="bd-kt3"><h4>${t("rjDtJ")}<button type="button" class="bd-tx" onclick="bukaDataSantri(RID.kelas.id)">${t("rjLengkapi")}</button></h4>${stat.length ? `<div class="rj-df2">${stat.map((x) => `<details class="nj-lp"><summary><span class="nj-lp-n"><b>${_ridLbl(x.k)}</b></span><span class="bd-cp ${x.w ? "bd-no" : "bd-jr"}">${brT("rjKsN", x.kosong.length)}</span></summary><p class="hr-ket">${x.kosong.map((s) => `<bdi>${_ridE(s.nama)}</bdi>`).join(", ")}</p></details>`).join("")}</div><p class="hr-ket">${t("rjDtKs")}</p>` : `<p class="hr-ket">✓ ${t("rjDtOk")}</p>`}</section>
    <div class="nj-kk">${_ridBolehPutus() ? `<button type="button" class="btn btn-outline" onclick="_ridUbahProfil()">${t("rjPfB")}</button>` : ""}<button type="button" class="btn btn-accent" onclick="_ridCetak()">${t("rjBukaC")}</button></div>`);
}
const _ridKeSampul = () => gkGeser(() => [document.querySelector('.nj[data-nj="sampul"]')], _ridGambarSampul, -1);
function _ridUbahProfil() {
  const p = RID.profil;
  gkGeser(() => [document.querySelector('.nj[data-nj="sampul"]')], () => { njLukis("sampul", `${njKp("papan", t("rjPfJ"), t("rjPfK"), `<button type="button" class="nh-kaca" onclick="_ridKeSampul()">${t("njKembali")}</button>`)}<section class="bd-kt3"><div class="rj-fm">${RID_PROFIL_LABEL.map(([k]) => `<label for="rid-p-${k}" class="${/alamat/.test(k) ? "lebar" : ""}">${t("rjP_" + k)}<input class="input" dir="auto" id="rid-p-${k}" value="${_ridE(p[k] || "")}"></label>`).join("")}</div></section>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="_ridKeSampul()">${t("njBatal")}</button><button type="button" class="btn btn-accent" onclick="_ridSimpanProfil(this)">${t("njSimpan")}</button></div>`); qs("modal-panel").scrollTop = 0; }, 1);
}
async function _ridSimpanProfil(btn) {
  if (!_ridBolehPutus()) return;
  const v = {}; RID_PROFIL_LABEL.forEach(([k]) => { v[k] = (qs("rid-p-" + k)?.value || "").trim(); });
  btn.disabled = true;
  try { await _kvGabung("profil:sekolah-rapor", v); RID.profil = { ...RID_PROFIL_BAWAAN, ...v }; RID.profil.jabatan_ttd = String(RID.profil.jabatan_ttd || "").replace(/^Ketua\b/i, "Kepala"); toast(t("njTersimpan"), "ok"); if (njAda("sampul")) _ridKeSampul(); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); btn.disabled = false; }
}
function _ridLabelJenjang(s, nk) {
  const n = _ridTingkat(nk), paket = n >= 10 ? "Paket C Setara SMA" : n >= 7 ? "Paket B Setara SMP" : "Paket A Setara SD";
  const rumah = s.ruang_id === "Pa" ? "RUMAH TAHFIZH PUTRA" : s.ruang_id === "Pi" ? "RUMAH TAHFIZH PUTRI" : "";
  return { paket, rumah };
}
// Diterima di lembaga ini = kelas AWAL di program (paket) rapor ini, bukan kelas sekarang:
// Paket B → Kelas VII, Paket C → Kelas X (santri lanjutan dari Paket B juga diterima di Paket C pada Kelas X),
// kecuali Buku Induk mencatat kelas diterima lain yang masih dalam paket yang sama (mis. pindahan di Kelas VIII / XI).
function _ridKelasDiterima(teks, nk) {
  const skrg = _ridTingkat(nk), awal = skrg >= 10 ? 10 : skrg >= 7 ? 7 : 1, tercatat = _ridTingkat(teks);
  return tercatat && tercatat >= awal && tercatat <= skrg ? tercatat : awal;
}
function _ridTingkatan(teks, nk) {
  const n = _ridTingkat(nk) ? _ridKelasDiterima(teks, nk) : _ridTingkat(teks); if (!n) return teks || "";
  const rom = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][n] || n;
  const kata = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas", "Dua Belas"][n] || "";
  const tk = n <= 2 ? "I" : n <= 4 ? "II" : n <= 6 ? "III" : n <= 8 ? "III" : n === 9 ? "IV" : n <= 11 ? "V" : "VI"; // tingkatan resmi pendidikan kesetaraan
  return `${n <= 6 ? "" : tk + "/"}${rom} (${kata})`;
}
// ══ LABEL NAMA SAMPUL RAPOR ══════════════════════════════════════════════════════════════════════
// Kartu nama untuk jendela sampul rapor (map kulit). Ukuran persis file Word sekolah "Nama Rapor.docx":
// kotak nama 89,5 × 18,2 mm (nama, Times New Roman 18 tebal) + kotak NIS/NISN 89,5 × 7,9 mm (14), A4 tegak,
// 2 kolom × 7 baris = 14 label per halaman, jarak antar label 40 mm. Warna kotak nama = warna ANGKATAN
// (pastel, bisa diubah Admin; disimpan global "profil:warna-angkatan").
const RID_WARNA_ANGKATAN = { 1: "#C9E4C5", 2: "#C6DEF5", 3: "#FFF0B3", 4: "#F7CAD7", 5: "#DCCEF2", 6: "#FFD9B8", 7: "#BDEBE6", 8: "#E6E0D2", 9: "#D4E9F7", 10: "#F2D7EE" };
const RLB = { warna: null, kelas: "", siswa: [] };
async function bukaLabelSampul(kelasId) {
  RLB.kelas = kelasId || (typeof RAPOR_WK_CACHE !== "undefined" ? RAPOR_WK_CACHE?.kelasId : "") || ""; njLukis("label", njKp("kartu", t("nhLab"), t("rjLbK")) + loadingHTML());
  return _ridSiap("label", async () => { if (!RLB.warna) RLB.warna = { ...RID_WARNA_ANGKATAN, ...((await _kvAmbil("profil:warna-angkatan", {}).catch(() => ({}))) || {}) }; await _rlbMuat(); }, _rlbGambar);
}
async function _rlbKelas(v) { RLB.kelas = v; const w = qs("rlb-df"); w?.setAttribute("aria-busy", "true"); await _ridSiap("label", _rlbMuat, () => gkGeser(() => [qs("rlb-df")], _rlbGambar, 1)); w?.removeAttribute("aria-busy"); }
async function _rlbMuat() {
  let q = supaSemua.from("siswa").select("id,nama,nis,nisn,angkatan,kelas_id,ruang_id").eq("status_aktif", true);
  q = RLB.kelas ? q.eq("kelas_id", RLB.kelas) : q.eq("ruang_id", STATE.ruang || "Pa");
  const urutK = (id) => parseInt(String((LOOKUP.kelas || []).find((k) => k.id === id)?.nama_kelas || "").match(/\d+/)?.[0] || "99", 10);
  RLB.siswa = (_ridAda(await q)).sort((a, b) => urutK(a.kelas_id) - urutK(b.kelas_id) || String(a.nis || "~").localeCompare(String(b.nis || "~"), "id", { numeric: true }) || a.nama.localeCompare(b.nama, "id"));
  RLB.pilih = new Set(RLB.siswa.map((s) => s.id));
  // Warna ikut ANGKATAN KELAS (angkatan terbanyak di kelas itu): santri yang langsung masuk Paket C / pindahan
  // ikut warna teman sekelasnya sekarang, walau di data tercatat angkatan lain.
  const hit = {}; RLB.siswa.forEach((x) => { if (x.angkatan == null) return; const h = (hit[x.kelas_id] ||= {}); h[x.angkatan] = (h[x.angkatan] || 0) + 1; });
  RLB.angkKelas = Object.fromEntries(Object.entries(hit).map(([k, h]) => [k, Number(Object.entries(h).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0])]));
  RLB.siswa.forEach((x) => { x._angk = RLB.angkKelas[x.kelas_id] ?? x.angkatan; });
}
const _rlbRom = (n) => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][n] || String(n);
function _rlbUkuran(nama) { const n = String(nama || "").length; return n > 26 ? Math.max(12, Math.floor((18 * 26) / n * 10) / 10) : 18; }
function _rlbKartu(s, E) {
  const w = RLB.warna[s._angk ?? s.angkatan] || "#E5E7EB";
  return `<div class="lb"><div class="nm" style="background:${w};font-size:${_rlbUkuran(s.nama)}pt">${E(s.nama)}</div><div class="no">${E(s.nis || "-")} / ${E(s.nisn || "-")}</div></div>`;
}
function _rlbGambar() {
  const E = _ridE, boleh = _ridBolehPutus(), S = RLB.siswa, kls = (id) => (LOOKUP.kelas || []).find((k) => k.id === id), angk = [...new Set(S.map((s) => s._angk).filter((x) => x != null))].sort((a, b) => a - b), kosong = S.filter((s) => !String(s.nisn || "").trim()).length;
  const K = (LOOKUP.kelas || []).filter((k) => !STATE.ruang || !k.ruang_id || k.ruang_id === STATE.ruang);
  njLukis("label", `${njKp("kartu", t("nhLab"), t("rjLbK"))}
    <div class="nj-tb"><select id="rlb-kelas" class="input" aria-label="${t("nhKelas")}" onchange="_rlbKelas(this.value)"><option value="">${t("rjSmKls")}</option>${K.map((k) => `<option value="${k.id}" ${k.id === RLB.kelas ? "selected" : ""}>${_njKls(k)}</option>`).join("")}</select><button type="button" class="btn btn-outline" data-f="lbs" onclick="RLB.pilih=new Set(RLB.siswa.map(s=>s.id));_rlbGambar()">${t("njPilihS")}</button><button type="button" class="btn btn-outline" data-f="lbk" onclick="RLB.pilih=new Set();_rlbGambar()">${t("njKosongkan")}</button></div>
    ${angk.length ? `<div class="rj-wrn">${angk.map((a) => `<label><input type="color" value="${RLB.warna[a] || "#E5E7EB"}" ${boleh ? "" : "disabled"} onchange="RLB.warna[${a}]=this.value;_rlbSimpanWarna(${a})"><span><b>${brT("rjAngk", _rlbRom(a))}</b><small>${[...new Set(S.filter((s) => s._angk === a).map((s) => _njKls(kls(s.kelas_id))))].join(", ")}</small></span></label>`).join("")}</div>` : ""}
    ${kosong ? _nhPita("warn", brT("rjLbN", kosong), RLB.kelas ? `<button type="button" class="btn btn-outline btn-sm" onclick="bukaDataSantri('${RLB.kelas}')">${t("rjLengkapi")}</button>` : "") : ""}
    <div id="rlb-df" class="rj-lb">${S.map((s) => `<label><input type="checkbox" data-f="lb${s.id}" ${RLB.pilih.has(s.id) ? "checked" : ""} onchange="this.checked?RLB.pilih.add('${s.id}'):RLB.pilih.delete('${s.id}');_rlbAngka()">${_rlbKartu(s, E)}</label>`).join("") || `<div class="empty-state"><b>${t("nhSiswa0")}</b></div>`}</div>
    <div class="nj-kk"><button type="button" class="btn btn-accent" id="rlb-ok" onclick="_rlbCetak()"></button></div>`);
  _rlbAngka();
}
function _rlbAngka() { const n = RLB.pilih.size, b = qs("rlb-ok"); if (b) { b.disabled = !n; b.textContent = n ? brT("rjLbC", n, Math.ceil(n / 14)) : t("njEkS0"); } }
async function _rlbSimpanWarna(a) {
  try { await _kvGabung("profil:warna-angkatan", { [a]: RLB.warna[a] }); toast(t("njTersimpan"), "ok"); if (njAda("label")) _rlbGambar(); } catch (e) { toast(brT("njGagal", e.message), "err"); }
}
function _rlbCetak() {
  const daftar = RLB.siswa.filter((s) => RLB.pilih.has(s.id)); if (!daftar.length) { toast(t("njEkS0"), "err"); return; }
  const E = _ridE, hal = [];
  for (let i = 0; i < daftar.length; i += 14) hal.push(daftar.slice(i, i + 14));
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Label Sampul Rapor</title><style>
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:"Times New Roman",Times,serif;background:#e5e7eb}
.hal{width:210mm;height:297mm;position:relative;background:#fff;margin:0 auto 8mm;page-break-after:always;overflow:hidden}
.hal:last-child{page-break-after:auto}
.lb{position:absolute;width:89.5mm}
.nm{height:18.2mm;border:.5pt solid #000;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;line-height:1.1;padding:0 2.5mm;white-space:nowrap;overflow:hidden}
.no{height:7.9mm;border:.5pt solid #000;border-top:0;background:#fff;display:flex;align-items:center;justify-content:center;font-size:14pt;letter-spacing:.2pt}
@media print{body{background:#fff}.hal{margin:0}}
</style></head><body>${hal.map((h) => `<div class="hal">${h.map((s, i) => { const kol = i < 7 ? 0 : 1, br = i % 7; return _rlbKartu(s, E).replace('class="lb"', `class="lb" style="left:${kol ? 108.65 : 13.6}mm;top:${(5.2 + br * 40).toFixed(1)}mm"`); }).join("")}</div>`).join("")}
<script>window.onload=()=>setTimeout(()=>window.print(),400)<\/script></body></html>`;
  const w = window.open("", "_blank"); if (!w) { toast(t("njPop"), "err"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

const RID_IKON = {
  ig: `<svg viewBox="0 0 24 24" width="15" height="15"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f58529"/><stop offset=".5" stop-color="#dd2a7b"/><stop offset="1" stop-color="#8134af"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig)"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="#fff"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" width="15" height="15"><circle cx="12" cy="12" r="11" fill="#1877f2"/><path d="M13.4 19v-6h2l.3-2.4h-2.3V9.2c0-.7.2-1.2 1.2-1.2h1.2V5.9c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.7h-2V13h2v6z" fill="#fff"/></svg>`,
  web: `<svg viewBox="0 0 24 24" width="15" height="15"><circle cx="12" cy="12" r="10" fill="none" stroke="#1F5A3D" stroke-width="1.8"/><path d="M2 12h20M12 2c3 3.2 3 16.8 0 20M12 2c-3 3.2-3 16.8 0 20" fill="none" stroke="#1F5A3D" stroke-width="1.5"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" width="15" height="15"><rect x="2" y="5" width="20" height="14" rx="2.5" fill="none" stroke="#1F5A3D" stroke-width="1.8"/><path d="M3 6.5l9 6.5 9-6.5" fill="none" stroke="#1F5A3D" stroke-width="1.8"/></svg>`,
};
// Singkatan baku alamat untuk cetak — isi inti (kampung/jalan, nomor, RT, desa, kecamatan, kabupaten, provinsi) tetap ada
const RID_PROV = { "kalimantan selatan": "Kalsel", "kalimantan tengah": "Kalteng", "kalimantan timur": "Kaltim", "kalimantan barat": "Kalbar", "kalimantan utara": "Kaltara", "jawa timur": "Jatim", "jawa tengah": "Jateng", "jawa barat": "Jabar", "sulawesi selatan": "Sulsel" };
function _ridRingkasAlamat(a) {
  let t = String(a || "").replace(/\s+/g, " ").trim(); if (!t) return t;
  const ganti = [[/\bkabupaten\b\.?/gi, "Kab."], [/\bkab\b\.?/gi, "Kab."], [/\bkecamatan\b\.?/gi, "Kec."], [/\bkec\b\.?/gi, "Kec."], [/\bkelurahan\b\.?/gi, "Kel."], [/\bdesa\b\.?/gi, "Ds."],
    [/\bprovinsi\b\.?/gi, "Prov."], [/\bkompleks?\b\.?|\bkomplek\b\.?|\bkomp\b\.?/gi, "Komp. "], [/\bperumahan\b\.?/gi, "Perum."], [/\bjalan\b\.?/gi, "Jl."], [/\bjl\b\.?/gi, "Jl."], [/\bgang\b\.?/gi, "Gg."], [/\bnomor\b\.?/gi, "No."], [/\bRT\s*\.\s*/g, "RT "], [/\bRW\s*\.\s*/g, "RW "]];
  ganti.forEach(([r, b]) => { t = t.replace(r, b); });
  Object.entries(RID_PROV).forEach(([p, k]) => { t = t.replace(new RegExp("(Prov\\.\\s*)?" + p, "gi"), k); });
  return t.replace(/\s+/g, " ").replace(/\s+,/g, ",").replace(/,(?=\S)/g, ", ").replace(/\.\s*\./g, ".").replace(/\b(Ds|Kel|Kec|Kab|Prov|Jl|Gg|Komp|Perum)\.(\s*\1\.)+/g, "$1.").trim();
}
function _ridCetak() {
  const p = RID.profil, sid = qs("rid-c-siswa").value, hal = qs("rid-c-hal").value, tempat = qs("rid-c-tempat").value.trim(), tgl = qs("rid-c-tgl").value, ttd = qs("rid-c-ttd").value.trim();
  const daftar = sid ? RID.siswa.filter((s) => s.id === sid) : RID.siswa, nk = RID.kelas?.nama_kelas || "";
  const logo = new URL("assets/logo-pkbm-default.png", location.href).href, E = _ridE, B = (s) => E(String(s || "").toUpperCase());
  const latar = `<img class="latar" src="${logo}" alt="">`;
  const judul = (j, kecil) => `<header class="kop ${kecil ? "kecil" : ""}"><div class="lap">LAPORAN</div><div class="sub">PENILAIAN HASIL BELAJAR PESERTA DIDIK</div><div class="sub">${B(p.nama)}</div>${j.rumah ? `<div class="sub">${E(j.rumah)} <span>(${E(j.paket)})</span></div>` : `<div class="sub"><span>(${E(j.paket)})</span></div>`}</header>`;
  const sampul = (s) => { const j = _ridLabelJenjang(s, nk); return `<section class="hal sampul"><div class="bingkai"><i class="sd a"></i><i class="sd b"></i><i class="sd c"></i><i class="sd d"></i>
      ${judul(j)}
      <img class="logo" src="${logo}" alt="">
      <div class="identitas"><div class="lbl">NAMA SANTRI</div><div class="kotak besar">${B(s.nama)}</div>
      <div class="lbl">NIS / NISN</div><div class="kotak">${E(s.nis || "-")} / ${E(s.nisn || "-")}</div></div>
      <footer class="kaki"><b>${B(p.yayasan)}</b><p>${E(p.alamat_yayasan)}</p></footer></div></section>`; };
  const baris = (a, b, ikon) => `<tr><td class="a">${E(a)}</td><td class="t">${a ? ":" : ""}</td><td class="v">${ikon ? `<span class="ik">${ikon}</span>` : ""}${b}</td></tr>`;
  const profil = (s) => { const j = _ridLabelJenjang(s, nk);
    return `<section class="hal profil">${latar}<div class="isi">${judul(j, true)}<div class="garis"></div>
      <table class="tb">${baris("Nama Satuan Pendidikan", `<b>${B(p.nama)}</b>`)}${baris("NPSN", E(p.npsn))}${baris("Status Akreditasi", E(p.akreditasi))}${baris("Alamat Satuan Pendidikan", E(p.alamat))}${baris("Telepon", E(p.telp || "-"))}
      ${baris("Desa/Kelurahan", E(p.desa))}${baris("Kecamatan", E(p.kecamatan))}${baris("Kabupaten/Kota", E(p.kabupaten))}${baris("Provinsi", E(p.provinsi))}${baris("Kode Pos", E(p.kodepos))}
      ${baris("Website", E(p.website || "-"), RID_IKON.web)}${baris("Email", E(p.email), RID_IKON.mail)}${baris("Media Sosial", E(p.instagram || "-"), RID_IKON.ig)}${baris("", E(p.facebook || "-"), RID_IKON.fb)}</table></div></section>`; };
  const identitas = (s) => {
    const v = (k) => _ridNilai(s, k), t = RID.tambah[s.id] || {};
    const ttl = [v("tempat_lahir"), _ridTgl(v("tanggal_lahir"))].filter(Boolean).join(", ");
    const anak = v("anak_ke") ? `${v("anak_ke")}${v("jml_saudara") ? ` dari ${v("jml_saudara")} bersaudara` : ""}` : "";
    const telp = [s.no_wa_ayah, s.no_wa_ibu].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" / ");
    const A = (x) => { const p = String(x || ""), r = _ridRingkasAlamat(p); return r && r !== p ? `<span class="pj">${E(p)}</span><span class="pd">${E(r)}</span>` : E(p); };
    const R = [["1.", "Nama Peserta Didik", `<b>${B(s.nama)}</b>`], ["2.", "NIS / NISN", `${E(s.nis || "")} / ${E(s.nisn || "")}`], ["3.", "Tempat, Tanggal Lahir", E(ttl)], ["4.", "Jenis Kelamin", { L: "Laki-laki", P: "Perempuan" }[v("jk")] || ""], ["5.", "Agama", E(t.agama || "Islam")],
      ["6.", "Anak ke", E(anak)], ["7.", "Alamat Peserta Didik", A(v("alamat_asal"))], ["8.", "Sekolah Asal", A(v("sekolah_asal"))], ["9.", "Diterima di Lembaga Ini", null],
      ["", "a. Tingkatan/Kelas", E(_ridTingkatan(v("diterima_kelas"), nk))], ["", "b. Pada Tanggal", E(_ridTgl(v("tgl_diterima")))], ["10.", "Nama Orang Tua", null],
      ["", "a. Nama Ayah", E(v("nama_ayah"))], ["", "b. Nama Ibu", E(v("nama_ibu"))], ["", "c. Alamat Orang Tua", A(v("alamat_ortu"))], ["", "d. No. Telepon", E(telp)], ["11.", "Pekerjaan Orang Tua", null],
      ["", "a. Ayah", E(v("pekerjaan_ayah"))], ["", "b. Ibu", E(v("pekerjaan_ibu"))], ["12.", "Wali Peserta Didik", null],
      ["", "a. Nama Wali", E(v("nama_wali") || "-")], ["", "b. Alamat Wali", A(v("alamat_wali")) || "-"], ["", "c. Pekerjaan Wali", E(v("pekerjaan_wali") || "-")]];
    return `<section class="hal ident">${latar}<div class="isi"><h2>IDENTITAS SANTRI</h2><div class="garis"></div>
      <table class="tb id">${R.map(([n, l, x]) => `<tr class="${x === null ? "grup" : ""} ${n ? "" : "sub"}"><td class="n">${n}</td><td class="a">${E(l)}</td><td class="t">${x === null ? "" : ":"}</td><td class="v">${x ?? ""}</td></tr>`).join("")}</table>
      <div class="ttd"><div class="foto"><span>Pas Foto<br><b>3 × 4</b></span></div><div class="tt"><div>${E(tempat)}, ${tgl ? E(_ridTgl(tgl)) : "...................................."}</div><div>${E(p.jabatan_ttd)}</div><div class="ruang"></div><div class="nm">${E(ttd || "..........................................")}</div></div></div></div></section>`;
  };
  const halaman = daftar.map((s) => [hal.includes("1") ? sampul(s) : "", hal.includes("2") ? profil(s) : "", hal.includes("3") ? identitas(s) : ""].join("")).join("");
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Sampul & Identitas ${E(nk)}</title><style>
*{box-sizing:border-box}html,body{margin:0;background:#d9dfdc;color:#1F2328;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Cambria,"Times New Roman",Georgia,serif}
.hal{width:var(--pw,8.5in);height:var(--ph,13in);margin:18px auto;background:#fff;position:relative;overflow:hidden;page-break-after:always;break-after:page;box-shadow:0 6px 24px rgba(0,0,0,.12)}
.latar{position:absolute;left:50%;top:54%;width:5.6in;transform:translate(-50%,-50%);opacity:.11;z-index:0;pointer-events:none}
.isi{position:relative;z-index:1;padding:calc(.85in*var(--f,1)) .95in .7in;height:100%;overflow:hidden}.tb td.v{overflow-wrap:anywhere}.pd{display:none}.ringkas .pd{display:inline}.ringkas .pj{display:none}
.kop{text-align:center;color:#1B2A41}.lap{font-size:46pt;font-weight:700;letter-spacing:9pt;line-height:1.05;margin-left:9pt}
.kop .sub{font-size:15.5pt;font-weight:700;line-height:1.4;letter-spacing:.3pt}.kop .sub span{font-weight:700}
.kop.kecil .lap{font-size:26pt;letter-spacing:6pt;margin-left:6pt}.kop.kecil .sub{font-size:13.5pt;line-height:1.35}
.garis{height:4.5pt;border-top:1.6pt solid #1F5A3D;border-bottom:.6pt solid #1F5A3D;margin:.22in 0 .3in}
/* SAMPUL */
.sampul .bingkai{position:absolute;inset:.5in;border:1.6pt solid #1F5A3D;padding:calc(.85in*var(--f,1)) .55in .5in;display:flex;flex-direction:column;align-items:center;text-align:center}
.sampul .bingkai::before{content:"";position:absolute;inset:5pt;border:.6pt solid #1F5A3D;pointer-events:none}
.sd{position:absolute;width:14pt;height:14pt;background:#1F5A3D;transform:rotate(45deg)}.sd.a{top:-7.5pt;left:-7.5pt}.sd.b{top:-7.5pt;right:-7.5pt}.sd.c{bottom:-7.5pt;left:-7.5pt}.sd.d{bottom:-7.5pt;right:-7.5pt}
.sampul .logo{width:calc(2.7in*var(--f,1));height:auto;margin:calc(.75in*var(--f,1)) 0 calc(.7in*var(--f,1))}
.identitas{display:flex;flex-direction:column;align-items:center;width:100%}
.lbl{font-size:12.5pt;font-weight:700;letter-spacing:2.5pt;color:#1B2A41;margin-bottom:6pt}
.kotak{min-width:3.3in;padding:10pt 26pt;background:#E3EAE6;border:1pt solid #1F5A3D;border-left:5pt solid #1F5A3D;font-size:16pt;font-weight:700;letter-spacing:1pt;color:#1B2A41;margin-bottom:20pt}
.kotak.besar{min-width:5.1in;font-size:19pt}
.kaki{margin-top:auto;width:100%;border-top:1.2pt solid #1F5A3D;padding-top:9pt}.kaki b{display:block;font-size:15.5pt;color:#1F5A3D;letter-spacing:1pt;margin-bottom:4pt}.kaki p{margin:0 auto;font-size:10.5pt;line-height:1.45;color:#3a434d;max-width:6in}
/* TABEL */
.tb{width:100%;border-collapse:collapse;font-size:12.5pt}.tb td{padding:7.5pt 4pt;vertical-align:top;line-height:1.38;border-bottom:.6pt dotted #b7c2bc}
.profil .tb{font-size:calc(13pt*var(--f,1))}.profil .tb td{padding:calc(10.5pt*var(--f,1)) 4pt}.tb td.a{width:2.45in;color:#1B2A41}.tb td.t{width:.24in;text-align:center}.tb td.v .ik{display:inline-block;vertical-align:-2pt;margin-right:6pt}.tb td.v .ik svg{display:block}
.ident h2{text-align:center;font-size:19pt;letter-spacing:4pt;margin:0;color:#1B2A41}
.ident .isi{padding-top:calc(.7in*var(--f,1))}.ident .garis{margin:calc(.16in*var(--f,1)) auto calc(.22in*var(--f,1));width:2.2in}
.tb.id{font-size:calc(12pt*var(--f,1))}.tb.id td{padding:calc(3.5pt*var(--f,1)) 4pt}.tb.id td.n{width:.42in;font-weight:700;color:#1F5A3D}.tb.id td.a{width:2.4in}
.tb.id tr.sub td.a{padding-left:.22in}.tb.id tr.grup td{font-weight:700;color:#1B2A41;border-bottom:none;padding-top:7pt}.tb.id tr.grup td.a{color:#1F5A3D}
.ttd{display:flex;justify-content:space-between;align-items:flex-end;margin-top:calc(.28in*var(--f,1));padding:0 .2in}
.foto{width:3cm;height:4cm;border:1.2pt dashed #5B6470;display:flex;align-items:center;justify-content:center;text-align:center;color:#8C9792;font-size:10pt;background:rgba(255,255,255,.7)}.foto b{font-size:13pt}
.tt{font-size:calc(12.5pt*var(--f,1));line-height:1.55;min-width:3.1in}.tt .ruang{height:calc(.9in*var(--f,1))}.tt .nm{font-weight:700;text-decoration:underline}
.alat{position:sticky;top:0;z-index:9;background:#1F5A3D;color:#fff;padding:10px 16px;font:600 14px "Segoe UI",Arial,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.alat button{font:700 14px "Segoe UI",Arial;padding:8px 16px;border-radius:8px;border:0;cursor:pointer;background:#fff;color:#1F5A3D}.alat small{opacity:.85;font-weight:400}
.alat select{font:700 14px "Segoe UI",Arial;padding:7px 10px;border-radius:8px;border:0}.hal.lewat{outline:4px solid #dc2626}.hal.lewat::before{content:"Isi halaman ini terlalu panjang. Singkat alamat/isian santri ini.";position:absolute;top:6px;left:6px;right:6px;z-index:5;background:#dc2626;color:#fff;font:700 13px "Segoe UI",Arial;padding:6px 10px;border-radius:6px}
@media print{html,body{background:#fff}.alat{display:none}.hal{margin:0;box-shadow:none}.hal.lewat{outline:0}.hal.lewat::before{display:none}}
</style></head><body><div class="alat"><button onclick="print()">🖨️ Cetak / Simpan PDF</button><span>${E(nk)} · ${daftar.length} santri</span><label>Kertas <select id="kertas" onchange="pakaiKertas(this.value)"><option value="f4">F4 / Folio (8,5 × 13 in)</option><option value="a4">A4 (21 × 29,7 cm)</option></select></label><small id="saran"></small></div>${halaman}<style id="gaya-kertas"></style><script>
const UK={f4:["8.5in","13in","F4 / Folio (8,5 × 13 in)"],a4:["210mm","297mm","A4"]};
function lebih(el){const t=el.getBoundingClientRect().top,b=el.clientTop+el.clientHeight-parseFloat(getComputedStyle(el).paddingBottom);return [...el.children].filter(c=>!c.classList.contains("sd")).some(c=>c.getBoundingClientRect().bottom-t>b+(el.classList.contains("bingkai")?1:-4));}
function pas(){let lewat=0;document.querySelectorAll(".hal").forEach(h=>{const el=h.querySelector(".bingkai")||h.querySelector(".isi");if(!el)return;h.classList.remove("lewat","ringkas");let f=1;h.style.setProperty("--f",1);if(lebih(el)&&h.querySelector(".pd"))h.classList.add("ringkas");
while(lebih(el)&&f>0.7){f=Math.round((f-0.02)*100)/100;h.style.setProperty("--f",f);}
if(lebih(el)){h.classList.add("lewat");lewat++;}});
document.getElementById("saran").innerHTML=(lewat?'<b style="color:#fecaca">⚠️ '+lewat+' halaman masih terlalu panjang (kotak merah) — singkat isiannya di Data Santri.</b> ':'✓ Semua halaman pas satu lembar. ')+'Di jendela cetak pilih kertas <b>'+UK[document.getElementById("kertas").value][2]+'</b>, skala 100%, margin &quot;Tidak ada&quot;, centang &quot;Grafis latar belakang&quot;.';}
function pakaiKertas(k){try{localStorage.setItem("rid-kertas",k)}catch(e){}const u=UK[k]||UK.f4;document.getElementById("kertas").value=k;
document.getElementById("gaya-kertas").textContent="@page{size:"+u[0]+" "+u[1]+";margin:0}:root{--pw:"+u[0]+";--ph:"+u[1]+"}";pas();}
let k0="f4";try{k0=localStorage.getItem("rid-kertas")||"f4"}catch(e){}
const mulai=()=>pakaiKertas(k0);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>setTimeout(mulai,50));else setTimeout(mulai,300);
window.addEventListener("load",()=>pas());
</script></body></html>`;
  const w = window.open("", "_blank"); if (!w) { toast(t("njPop"), "err"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

// ───────────── Tombol & pita di Rapor Wali Kelas ─────────────
async function _ridSegarkanPita() {
  const c = RAPOR_WK_CACHE, aksi = document.querySelector(".rwx-aksi"); if (!c || !aksi) return;
  const r = RID.ringkas[c.kelasId]; document.querySelector(".rid-pita")?.remove();
  if (!r || !r.kurang) return;
  const d = document.createElement("div"); d.className = "rid-pita";
  d.innerHTML = `<span>⚠️ <b>${r.kurang} santri</b> belum lengkap <b>NISN/Alamat</b> — tercetak kosong di rapor.</span><button onclick="bukaDataSantri()">🪪 Lengkapi Data</button>`;
  aksi.after(d);
}
(function () {
  let sibuk = false;
  const amati = new MutationObserver(() => {
    const c = typeof RAPOR_WK_CACHE !== "undefined" ? RAPOR_WK_CACHE : null; if (!c) return;
    const grup = [...document.querySelectorAll(".rwx-grup")];
    const isi = grup.find((g) => /Isi Data/.test(g.querySelector("em")?.textContent || "")), hasil = grup.find((g) => /Hasil/.test(g.querySelector("em")?.textContent || ""));
    if (isi && !isi.querySelector(".rid-btn")) { const b = document.createElement("button"); b.className = "rid-btn"; b.textContent = "🪪 Data Santri"; b.onclick = () => bukaDataSantri(); isi.appendChild(b); }
    if (hasil && !hasil.querySelector(".rid-btn2") && _ridBolehSampul(c.kelasObj?.nama_kelas)) { const b = document.createElement("button"); b.className = "rid-btn2"; b.textContent = "📘 Sampul & Identitas"; b.onclick = () => bukaSampulIdentitas(); const u = hasil.querySelector(".utama"); if (u) u.before(b); else hasil.appendChild(b); }
    if (hasil && !hasil.querySelector(".rlb-btn")) { const b = document.createElement("button"); b.className = "rlb-btn"; b.textContent = "🏷️ Label Sampul"; b.onclick = () => bukaLabelSampul(); const u = hasil.querySelector(".utama"); if (u) u.before(b); else hasil.appendChild(b); }
    if (isi && !document.querySelector(".rid-pita") && !sibuk) {
      const r = RID.ringkas[c.kelasId];
      if (r && Date.now() - r.t < 120000) { if (r.kurang) _ridSegarkanPita(); return; }
      sibuk = true;
      const kol = "id,nisn,alamat_asal";
      supaSemua.from("siswa").select(kol).eq("kelas_id", c.kelasId).eq("status_aktif", true).then(({ data }) => {
        RID.ringkas[c.kelasId] = { t: Date.now(), kurang: (data || []).filter((s) => !String(s.nisn || "").trim() || !String(s.alamat_asal || "").trim()).length, n: (data || []).length };
        sibuk = false; _ridSegarkanPita();
      }, () => { sibuk = false; });
    }
  });
  const mulai = () => amati.observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== "loading") mulai(); else document.addEventListener("DOMContentLoaded", mulai);
})();
