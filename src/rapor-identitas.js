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

async function _ridMuat(kelasId) {
  const kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId);
  const kol = "id,nama,nis,ruang_id,kelas_id," + RID_ISIAN.filter((x) => x[2] === "s").map((x) => x[0]).join(",");
  const siswa = ((await supaSemua.from("siswa").select(kol).eq("kelas_id", kelasId).eq("status_aktif", true)).data || [])
    .sort((a, b) => String(a.nis || "~").localeCompare(String(b.nis || "~"), "id", { numeric: true }) || a.nama.localeCompare(b.nama, "id"));
  const kunci = siswa.map((s) => `bosp:induk:${s.ruang_id}:${s.id}`), tambah = {};
  if (kunci.length) ((await supaSemua.from("kuliah_pengaturan").select("kunci,nilai").eq("ruang_id", "*").in("kunci", kunci)).data || []).forEach((r) => { tambah[r.kunci.split(":").slice(3).join(":")] = r.nilai || {}; });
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
async function bukaDataSantri(kelasId) {
  kelasId = kelasId || RAPOR_WK_CACHE?.kelasId; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  openModal(`<div class="rid"><div class="rid-muat">⏳ Memeriksa data santri…</div></div>`, { lebar: true });
  try { await _ridMuat(kelasId); _ridGambarData(); } catch (e) { console.error(e); document.querySelector(".rid").innerHTML = `<p>Gagal memuat: ${_ridE(e.message || e)}</p>`; }
}
function _ridGambarData() {
  const el = document.querySelector(".rid"); if (!el) return;
  const { kelas, siswa, usulan } = RID, boleh = _ridBolehPutus();
  const milikKelas = Object.entries(usulan).filter(([, u]) => siswa.some((s) => s.id === u.siswa_id));
  const menunggu = milikKelas.filter(([, u]) => u.status === "menunggu");
  const wajibKurang = siswa.filter((s) => _ridKurang(s, true).length);
  const baris = siswa.map((s) => {
    const nisnCek = s.nisn && (!/^\d{10}$/.test(String(s.nisn)) || siswa.some((y) => y.id !== s.id && y.nisn === s.nisn));
    const w = _ridKurang(s, true), lain = _ridKurang(s).filter((x) => !x[4]), tunggu = menunggu.filter(([, u]) => u.siswa_id === s.id).length;
    return `<div class="rid-s ${w.length ? "kurang" : ""}">
      <div class="rid-s-nama"><b>${_ridE(s.nama)}</b><small>NIS ${_ridE(s.nis || "-")} · NISN ${_ridE(s.nisn || "belum ada")}</small></div>
      <div class="rid-chip">${w.map((x) => `<span class="w">${_ridE(x[1])}</span>`).join("")}${nisnCek ? `<span class="w">NISN Perlu Dicek</span>` : ""}${lain.length ? `<span>${lain.length} data identitas kosong</span>` : ""}${!w.length && !lain.length ? `<span class="ok">Lengkap</span>` : ""}${tunggu ? `<span class="tg">${tunggu} usulan menunggu</span>` : ""}</div>
      <div class="rid-s-aksi"><button class="btn btn-sm btn-outline" onclick="_ridFormUsul('${s.id}')">✏️ Ajukan Perbaikan</button>${w.length || lain.length ? `<button class="btn btn-sm rid-wa" onclick="_ridWaWali('${s.id}')">💬 Tanya Wali Santri</button>` : ""}</div></div>`;
  }).join("");
  const kartuUsul = (id, u) => {
    const s = siswa.find((x) => x.id === u.siswa_id) || {};
    const isi = Object.entries(u.isi || {}).map(([k, v]) => { const d = RID_ISIAN.find((x) => x[0] === k); const lama = s.id ? _ridNilai(s, k) : ""; return `<li><b>${_ridE(d ? d[1] : k)}:</b> ${lama ? `<s>${_ridE(lama)}</s> → ` : ""}${_ridE(k.includes("tanggal") || k === "tgl_diterima" ? _ridTgl(v) || v : v)}</li>`; }).join("");
    return `<div class="rid-u ${u.status}"><div class="rid-u-atas"><b>${_ridE(u.nama)}</b><span class="rid-st">${{ menunggu: "Menunggu", diterima: "Diterima", ditolak: "Ditolak" }[u.status] || u.status}</span></div>
      <small>Diajukan ${_ridE(u.oleh || "-")} · ${new Date(u.t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}${u.diputus_oleh ? ` · diputus ${_ridE(u.diputus_oleh)}` : ""}</small>
      ${isi ? `<ul>${isi}</ul>` : ""}${u.catatan ? `<p class="rid-cat">Catatan: ${_ridE(u.catatan)}</p>` : ""}${u.alasan ? `<p class="rid-cat">Alasan ditolak: ${_ridE(u.alasan)}</p>` : ""}
      ${boleh && u.status === "menunggu" ? `<div class="rid-s-aksi"><button class="btn btn-sm btn-accent" onclick="_ridPutus('${id}',true,this)">✅ Terima &amp; Perbarui Data</button><button class="btn btn-sm btn-outline" onclick="_ridPutus('${id}',false,this)">Tolak</button></div>` : ""}</div>`;
  };
  const riwayat = milikKelas.sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  el.innerHTML = `<div class="rid-hero"><span>🪪 Data Santri</span><h3>${_ridE(kelas?.nama_kelas || "")} · Kelengkapan Data</h3>
      <p>${wajibKurang.length ? `<b>${wajibKurang.length} dari ${siswa.length} santri</b> belum lengkap NISN/Alamat` : `NISN &amp; Alamat semua santri sudah lengkap`}${menunggu.length ? ` · ${menunggu.length} usulan menunggu persetujuan` : ""}</p></div>
    <p class="rid-ket">NISN dan Alamat <b>wajib</b> (tercetak di rapor). Data lain dipakai halaman Identitas Santri. Wali kelas <b>mengajukan</b> perbaikan (atau melapor bila datanya belum tahu); setelah <b>diterima Admin/Kepala</b>, data santri langsung diperbarui.</p>
    ${menunggu.length && boleh ? `<div class="rid-judul">📨 Usulan Menunggu Persetujuan</div><div class="rid-ugrid">${menunggu.map(([id, u]) => kartuUsul(id, u)).join("")}</div>` : ""}
    <div class="rid-judul">👥 Santri</div><div class="rid-daftar">${baris || "<p>Tidak ada santri.</p>"}</div>
    ${riwayat.length ? `<details class="rid-riw"><summary>🕘 Riwayat Usulan (${riwayat.length})</summary><div class="rid-ugrid">${riwayat.map(([id, u]) => kartuUsul(id, u)).join("")}</div></details>` : ""}`;
}
function _ridFormUsul(sid) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const kolom = ([k, lbl, , tipe, w]) => {
    const v = _ridNilai(s, k), id = "rid-f-" + k;
    const input = tipe.startsWith("pilih:") ? `<select class="input" id="${id}"><option value="">—</option>${tipe.slice(6).split(",").map((o) => { const [a, b] = o.split("="); return `<option value="${a}" ${v === a ? "selected" : ""}>${b}</option>`; }).join("")}</select>`
      : `<input class="input" id="${id}" type="${tipe === "number" ? "text" : tipe}" ${tipe === "number" || k === "nisn" ? 'inputmode="numeric"' : ""} value="${_ridE(v)}">`;
    return `<label class="${!v ? "kosong" : ""}">${_ridE(lbl)}${w ? " <i>wajib</i>" : ""}${input}</label>`;
  };
  const el = document.querySelector(".rid"); if (!el) return;
  el.innerHTML = `<div class="rid-hero"><span>✏️ Ajukan Perbaikan</span><h3>${_ridE(s.nama)}</h3><p>Ubah/isi yang perlu saja — kotak kuning masih kosong. Data baru berlaku setelah diterima Admin/Kepala.</p></div>
    <div class="rid-form">${RID_ISIAN.map(kolom).join("")}
      <label class="lebar">Catatan / Laporan (mis. "NISN belum punya, sedang diurus orang tua")<textarea class="input" id="rid-f-catatan" rows="2"></textarea></label></div>
    <div class="rid-s-aksi" style="margin-top:12px"><button class="btn btn-accent" onclick="_ridKirimUsul('${sid}',this)">📨 Kirim ke Admin</button><button class="btn btn-outline" onclick="_ridGambarData()">Kembali</button></div>`;
}
async function _ridKirimUsul(sid, btn) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const isi = {};
  RID_ISIAN.forEach(([k]) => { const v = (qs("rid-f-" + k)?.value || "").trim(); if (v && v !== _ridNilai(s, k)) isi[k] = v; });
  const catatan = (qs("rid-f-catatan")?.value || "").trim();
  if (isi.nisn && !/^\d{10}$/.test(isi.nisn)) { toast("NISN harus 10 angka", "err"); return; }
  ["anak_ke", "jml_saudara"].forEach((k) => { if (isi[k] && !/^\d{1,2}$/.test(isi[k])) delete isi[k]; });
  if (!Object.keys(isi).length && !catatan) { toast("Belum ada perubahan atau catatan", "err"); return; }
  const id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  btn.disabled = true;
  try {
    await _kvGabung("data:usulan", { [id]: { siswa_id: sid, nama: s.nama, kelas: RID.kelas?.nama_kelas || "", isi, catatan, oleh: STATE.guruNama || "", oleh_id: STATE.guruId || "", t: Date.now(), status: "menunggu" } });
    toast(Object.keys(isi).length ? "Usulan terkirim — menunggu persetujuan Admin" : "Laporan terkirim ke Admin", "ok");
    await _ridMuat(RID.kelas.id); _ridGambarData(); _ridSegarkanPita();
  } catch (e) { toast("Gagal mengirim: " + (e.message || e), "err"); btn.disabled = false; }
}
async function _ridPutus(id, terima, btn) {
  if (!_ridBolehPutus()) { toast("Hanya Admin/Kepala yang dapat memutuskan", "err"); return; }
  const u = RID.usulan[id]; if (!u || u.status !== "menunggu") return;
  let alasan = "";
  if (!terima) {
    if (btn.dataset.yakin !== "1") { btn.dataset.yakin = "1"; btn.textContent = "Yakin Tolak"; const i = document.createElement("input"); i.className = "input rid-alasan"; i.placeholder = "Alasan ditolak (boleh kosong)"; btn.parentNode.prepend(i); i.focus(); return; }
    alasan = (btn.parentNode.querySelector(".rid-alasan")?.value || "").trim();
  }
  btn.disabled = true;
  try {
    if (terima && Object.keys(u.isi || {}).length) {
      const s = RID.siswa.find((x) => x.id === u.siswa_id) || (await supaSemua.from("siswa").select("id,ruang_id").eq("id", u.siswa_id).maybeSingle()).data;
      if (!s) throw new Error("Santri tidak ditemukan");
      const isiS = {}, isiT = {};
      Object.entries(u.isi).forEach(([k, v]) => { const d = RID_ISIAN.find((x) => x[0] === k); if (d) (d[2] === "s" ? isiS : isiT)[k] = v; });
      if (Object.keys(isiS).length) { const r = await supaSemua.from("siswa").update(isiS).eq("id", s.id); if (r.error) throw r.error; }
      if (Object.keys(isiT).length) await _bspGabungUmum(`bosp:induk:${s.ruang_id}:${s.id}`, { ...isiT, t: Date.now(), oleh: STATE.guruNama || "" });
      if (typeof BI !== "undefined" && BI) BI.t = 0;
    }
    await _kvGabung("data:usulan", { [id]: { status: terima ? "diterima" : "ditolak", alasan, diputus_oleh: STATE.guruNama || "", t_putus: Date.now() } });
    toast(terima ? "Diterima — data santri diperbarui" : "Usulan ditolak", "ok");
    await _ridMuat(RID.kelas.id); _ridGambarData(); _ridSegarkanPita();
  } catch (e) { console.error(e); toast("Gagal: " + (e.message || e), "err"); btn.disabled = false; }
}
function _ridWaWali(sid) {
  const s = RID.siswa.find((x) => x.id === sid); if (!s) return;
  const kurang = _ridKurang(s).map((x) => "- " + x[1]).join("\n");
  const wali = guruWaliKelasDari(RID.kelas?.id);
  const teks = `Assalamu'alaikum warahmatullah, Bapak/Ibu wali santri *${s.nama}*.\n\nKami sedang melengkapi data rapor dan buku induk ananda di PKBM Al Umm Barabai. Mohon bantuannya mengirimkan data berikut:\n${kurang}\n\nBoleh dibalas lewat chat ini (NISN bisa dilihat di kartu NISN atau ijazah sebelumnya). Jazakumullahu khairan.\n\n${wali ? wali.nama + ", " : ""}Wali Kelas ${RID.kelas?.nama_kelas || ""}`;
  const aman = typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
  const raw = s.no_wa_ayah || s.no_wa_ibu, nomor = raw ? (typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(raw) : String(raw).replace(/\D/g, "").replace(/^0/, "62")) : "";
  if (!nomor) { navigator.clipboard.writeText(aman).then(() => toast("Nomor wali santri belum ada — pesan disalin, kirim manual", "err")); return; }
  window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(aman)}`, "_blank");
}

// ───────────── 📘 SAMPUL, PROFIL SEKOLAH & IDENTITAS (F4) ─────────────
const _ridBolehSampul = (nk) => _ridBolehPutus() || [7, 10].includes(_ridTingkat(nk));
async function bukaSampulIdentitas(kelasId) {
  kelasId = kelasId || RAPOR_WK_CACHE?.kelasId; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  openModal(`<div class="rid"><div class="rid-muat">⏳ Menyiapkan…</div></div>`, { lebar: true });
  await Promise.all([_ridMuat(kelasId), _ridProfil()]);
  _ridGambarSampul();
}
function _ridGambarSampul() {
  const el = document.querySelector(".rid"); if (!el) return;
  const { kelas, siswa } = RID, p = RID.profil, hari = new Date().toISOString().slice(0, 10);
  // ringkasan per isian (diterima_kelas otomatis dari kelas → tidak dihitung)
  const isian = RID_ISIAN.filter(([k]) => !/^(diterima_kelas|nama_wali|alamat_wali|pekerjaan_wali|no_wa_ibu)$/.test(k));
  const statIsi = isian.map(([k, l, , , w]) => ({ k, l: k === "no_wa_ayah" ? "No. Telepon" : l, w, kosong: siswa.filter((s) => _ridKurang(s).some((x) => x[0] === k)) })).filter((x) => x.kosong.length);
  const lengkap = siswa.filter((s) => !_ridKurang(s).length).length, pWajib = siswa.filter((s) => !_ridKurang(s, true).length).length;
  const persen = siswa.length ? Math.round((pWajib / siswa.length) * 100) : 100;
  const chip = (x) => `<button class="rid-ci ${x.w ? "w" : ""}" onclick="this.classList.toggle('buka')"><b>${x.kosong.length}</b><span>${_ridE(x.l)}</span><em>${x.kosong.map((s) => _ridE(s.nama)).join(" · ")}</em></button>`;
  el.innerHTML = `<div class="rid-hero biru"><div class="rid-hero-isi"><span>📘 Siap Cetak · F4 8,5 × 13 inci</span><h3>Sampul &amp; Identitas Santri</h3><p>${_ridE(kelas?.nama_kelas || "")} · ${siswa.length} santri · 3 halaman per santri</p></div>
      <div class="rid-cincin" style="--p:${persen}"><b>${persen}%</b><small>NISN &amp; alamat</small></div></div>
    <div class="rid-hal">
      <div><div class="rid-mini sampul"><i></i><s></s><u></u></div><b>1 · Sampul</b><small>Nama &amp; NIS/NISN tiap santri</small></div>
      <div><div class="rid-mini profil"><i></i><s></s><s></s><s></s></div><b>2 · Profil Sekolah</b><small>Sama untuk semua santri</small></div>
      <div><div class="rid-mini ident"><s></s><s></s><s></s><u></u></div><b>3 · Identitas Santri</b><small>Foto 3×4 &amp; tanda tangan diisi manual</small></div></div>
    <div class="rid-panel"><div class="rid-panel-j">⚙️ Pengaturan Cetak</div>
      <div class="rid-form">
        <label>Santri<select class="input" id="rid-c-siswa"><option value="">Semua santri (${siswa.length})</option>${siswa.map((s) => `<option value="${s.id}">${_ridE(s.nama)}</option>`).join("")}</select></label>
        <label>Halaman<select class="input" id="rid-c-hal"><option value="123">Sampul, Profil &amp; Identitas</option><option value="1">Sampul saja</option><option value="2">Profil Sekolah saja</option><option value="3">Identitas saja</option><option value="23">Profil + Identitas</option></select></label>
        <label>Tempat<input class="input" id="rid-c-tempat" value="${_ridE(p.tempat)}"></label>
        <label>Tanggal <i>kosongkan = isi tangan</i><input class="input" id="rid-c-tgl" type="date" value="${hari}"></label>
        <label class="lebar">Penanda Tangan<input class="input" id="rid-c-ttd" value="${_ridE((typeof _namaPejabat === "function" && _namaPejabat({})) || "")}"></label>
      </div></div>
    <div class="rid-panel"><div class="rid-panel-j">🧾 Kelengkapan Data <small>${pWajib}/${siswa.length} santri lengkap NISN &amp; Alamat · ${lengkap}/${siswa.length} lengkap semua</small></div>
      ${statIsi.length ? `<p class="rid-ket">Ketuk kotak untuk melihat nama santrinya. Bagian yang kosong tercetak kosong (bisa ditulis tangan).</p><div class="rid-cigrid">${statIsi.map(chip).join("")}</div>
        <button class="btn btn-sm btn-outline" style="margin-top:8px" onclick="_ridGambarData()">🪪 Lengkapi Data Santri</button>` : `<p class="rid-ket" style="margin:0">✅ Semua data identitas santri sudah lengkap.</p>`}</div>
    <div class="rid-kaki"><button class="btn btn-accent" onclick="_ridCetak()">🖨️ Buka Halaman Cetak</button>${_ridBolehPutus() ? `<button class="btn btn-outline" onclick="_ridUbahProfil()">🏫 Ubah Profil Sekolah</button>` : ""}</div>`;
}
function _ridUbahProfil() {
  const el = document.querySelector(".rid"), p = RID.profil; if (!el) return;
  el.innerHTML = `<div class="rid-hero biru"><span>🏫 Admin</span><h3>Profil Sekolah di Rapor</h3><p>Dipakai halaman Profil Sekolah &amp; sampul — sama untuk semua ruang dan semua santri.</p></div>
    <div class="rid-form">${RID_PROFIL_LABEL.map(([k, l]) => `<label class="${/alamat/.test(k) ? "lebar" : ""}">${_ridE(l)}<input class="input" id="rid-p-${k}" value="${_ridE(p[k] || "")}"></label>`).join("")}</div>
    <div class="rid-s-aksi" style="margin-top:12px"><button class="btn btn-accent" onclick="_ridSimpanProfil(this)">💾 Simpan</button><button class="btn btn-outline" onclick="_ridGambarSampul()">Kembali</button></div>`;
}
async function _ridSimpanProfil(btn) {
  if (!_ridBolehPutus()) return;
  const v = {}; RID_PROFIL_LABEL.forEach(([k]) => { v[k] = (qs("rid-p-" + k)?.value || "").trim(); });
  btn.disabled = true;
  try { await _kvGabung("profil:sekolah-rapor", v); RID.profil = { ...RID_PROFIL_BAWAAN, ...v }; RID.profil.jabatan_ttd = String(RID.profil.jabatan_ttd || "").replace(/^Ketua\b/i, "Kepala"); toast("Profil sekolah tersimpan", "ok"); _ridGambarSampul(); }
  catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); btn.disabled = false; }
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
  kelasId = kelasId || (typeof RAPOR_WK_CACHE !== "undefined" ? RAPOR_WK_CACHE?.kelasId : "") || "";
  openModal(`<div class="rid"><div class="rid-muat">⏳ Menyiapkan…</div></div>`, { lebar: true });
  if (!RLB.warna) RLB.warna = { ...RID_WARNA_ANGKATAN, ...((await _kvAmbil("profil:warna-angkatan", {}).catch(() => ({}))) || {}) };
  RLB.kelas = kelasId; await _rlbMuat(); _rlbGambar();
}
async function _rlbMuat() {
  let q = supaSemua.from("siswa").select("id,nama,nis,nisn,angkatan,kelas_id,ruang_id").eq("status_aktif", true);
  q = RLB.kelas ? q.eq("kelas_id", RLB.kelas) : q.eq("ruang_id", STATE.ruang || "Pa");
  const urutK = (id) => parseInt(String((LOOKUP.kelas || []).find((k) => k.id === id)?.nama_kelas || "").match(/\d+/)?.[0] || "99", 10);
  RLB.siswa = ((await q).data || []).sort((a, b) => urutK(a.kelas_id) - urutK(b.kelas_id) || String(a.nis || "~").localeCompare(String(b.nis || "~"), "id", { numeric: true }) || a.nama.localeCompare(b.nama, "id"));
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
  const el = document.querySelector(".rid"); if (!el) return;
  const E = _ridE, boleh = _ridBolehPutus();
  const kelasOpsi = `<option value="">Semua Kelas</option>` + (LOOKUP.kelas || []).filter((k) => !STATE.ruang || !k.ruang_id || k.ruang_id === STATE.ruang).map((k) => `<option value="${k.id}" ${k.id === RLB.kelas ? "selected" : ""}>${E(k.nama_kelas)}</option>`).join("");
  const angk = [...new Set(RLB.siswa.map((s) => s._angk).filter((x) => x != null))].sort((a, b) => a - b);
  const kosong = RLB.siswa.filter((s) => !String(s.nisn || "").trim()).length;
  el.innerHTML = `<div class="rid-hero biru"><div class="rid-hero-isi"><span>🏷️ Siap Cetak · A4 · 14 label per halaman</span><h3>Label Nama Sampul Rapor</h3><p>Ukuran sama dengan file Word sekolah: kotak nama 89,5 × 18,2 mm + kotak NIS/NISN 89,5 × 7,9 mm. Warna kotak nama menandai angkatan.</p></div></div>
    <div class="rlb-atur">
      <label>Kelas <select id="rlb-kelas" onchange="RLB.kelas=this.value;_rlbMuat().then(_rlbGambar)">${kelasOpsi}</select></label>
      <div class="rlb-warna">${angk.map((a) => `<label title="Angkatan ${a}"><input type="color" value="${RLB.warna[a] || "#E5E7EB"}" ${boleh ? "" : "disabled"} onchange="RLB.warna[${a}]=this.value;_rlbSimpanWarna(${a})"><span>Angkatan ${_rlbRom(a)}<small>${[...new Set(RLB.siswa.filter((s) => s._angk === a).map((s) => (LOOKUP.kelas || []).find((k) => k.id === s.kelas_id)?.nama_kelas || ""))].join(", ")}</small></span></label>`).join("") || "<em>Angkatan belum tercatat</em>"}</div>
    </div>
    ${kosong ? `<div class="rid-pita-k">⚠️ ${kosong} santri belum punya NISN — tercetak "-". Lengkapi lewat 🪪 Data Santri.</div>` : ""}
    <div class="rlb-pilih"><b>${RLB.pilih.size}/${RLB.siswa.length} dipilih</b> <button class="btn btn-sm btn-outline" onclick="RLB.pilih=new Set(RLB.siswa.map(s=>s.id));_rlbGambar()">Pilih Semua</button> <button class="btn btn-sm btn-outline" onclick="RLB.pilih=new Set();_rlbGambar()">Kosongkan</button></div>
    <div class="rlb-grid">${RLB.siswa.map((s) => `<label class="rlb-item ${RLB.pilih.has(s.id) ? "on" : ""}"><input type="checkbox" ${RLB.pilih.has(s.id) ? "checked" : ""} onchange="this.checked?RLB.pilih.add('${s.id}'):RLB.pilih.delete('${s.id}');this.parentNode.classList.toggle('on',this.checked);document.querySelector('.rlb-pilih b').textContent=RLB.pilih.size+'/'+RLB.siswa.length+' dipilih'">${_rlbKartu(s, E)}</label>`).join("")}</div>
    <button class="btn btn-accent" style="width:100%;margin-top:12px" onclick="_rlbCetak()">🖨️ Cetak Label (${Math.ceil(RLB.pilih.size / 14) || 0} halaman A4)</button>`;
}
async function _rlbSimpanWarna(a) {
  try { await _kvGabung("profil:warna-angkatan", { [a]: RLB.warna[a] }); toast(`Warna Angkatan ${_rlbRom(a)} tersimpan`, "ok"); _rlbGambar(); } catch (e) { toast("Gagal menyimpan warna: " + e.message, "err"); }
}
function _rlbCetak() {
  const daftar = RLB.siswa.filter((s) => RLB.pilih.has(s.id)); if (!daftar.length) { toast("Pilih santri dulu", "err"); return; }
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
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela pop-up untuk mencetak", "err"); return; }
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
  const w = window.open("", "_blank"); if (!w) { toast("Jendela baru diblokir browser — izinkan pop-up", "err"); return; }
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
  const st = document.createElement("style");
  st.textContent = `#modal-panel:has(.rid){max-width:min(1020px,96vw)}
.rlb-atur{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:12px 0}.rlb-atur select{margin-left:6px;padding:6px 10px;border-radius:10px;border:1px solid #cbd5e1}
.rlb-warna{display:flex;flex-wrap:wrap;gap:8px}.rlb-warna label{display:flex;align-items:center;gap:6px;border:1px solid #e2e8f0;border-radius:12px;padding:4px 10px 4px 4px;background:#fff;font-size:12px}.rlb-warna input{width:34px;height:28px;border:0;padding:0;background:none;cursor:pointer}.rlb-warna span{display:flex;flex-direction:column;font-weight:700}.rlb-warna small{font-weight:400;color:#64748b}
.rlb-pilih{display:flex;gap:8px;align-items:center;margin:6px 0 10px;font-size:13px}
.rlb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;max-height:52vh;overflow:auto;padding:2px}
.rlb-item{display:flex;gap:8px;align-items:center;cursor:pointer;opacity:.45}.rlb-item.on{opacity:1}.rlb-item .lb{flex:1;font-family:"Times New Roman",serif}
.rlb-item .nm{min-height:54px;border:1px solid #000;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;padding:0 8px;transform-origin:center}.rlb-item .nm{font-size:16px!important}
.rlb-item .no{height:26px;border:1px solid #000;border-top:0;display:flex;align-items:center;justify-content:center;font-size:14px;background:#fff}
.rid-hero{background:linear-gradient(135deg,#7c2d12,#b45309);color:#fff;border-radius:18px;padding:16px 20px;margin-bottom:12px}.rid-hero.biru{background:linear-gradient(135deg,#1e3a8a,#0f766e)}
.rid-hero span{font-size:11px;font-weight:800;background:rgba(255,255,255,.2);border-radius:99px;padding:3px 10px}.rid-hero h3{margin:8px 0 2px;color:#fff;font-size:20px}.rid-hero p{margin:0;font-size:12.5px;opacity:.95}
.rid-muat{padding:30px;text-align:center;color:var(--text-secondary)}.rid-ket{font-size:12px;color:var(--text-secondary);margin:0 0 10px;line-height:1.55}
.rid-judul{font-weight:800;font-size:13px;margin:12px 0 6px}
.rid-daftar{display:flex;flex-direction:column;gap:6px}.rid-s{display:grid;grid-template-columns:minmax(170px,1.2fr) 2fr auto;gap:8px;align-items:center;border:1.5px solid var(--border-soft,#e2e8f0);border-radius:14px;padding:9px 12px}
.rid-s.kurang{border-color:#fcd34d;background:#fffbeb}.rid-s-nama b{display:block;font-size:13.5px}.rid-s-nama small{font-size:11px;color:var(--text-secondary)}
.rid-chip{display:flex;flex-wrap:wrap;gap:4px}.rid-chip span{font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;background:#f1f5f9;color:#475569}.rid-chip .w{background:#fee2e2;color:#991b1b}.rid-chip .ok{background:#d1fae5;color:#065f46}.rid-chip .tg{background:#dbeafe;color:#1e40af}
.rid-s-aksi{display:flex;gap:6px;flex-wrap:wrap}.rid-alasan{flex-basis:100%;font-size:12px}.rid-wa{background:#25d366!important;color:#fff!important;border:0!important}
.rid-ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}.rid-u{border:1.5px solid #bfdbfe;background:#eff6ff;border-radius:14px;padding:10px 12px;font-size:12.5px}.rid-u.diterima{border-color:#a7f3d0;background:#ecfdf5}.rid-u.ditolak{border-color:#fecaca;background:#fef2f2}
.rid-u-atas{display:flex;justify-content:space-between;gap:6px}.rid-st{font-size:11px;font-weight:800}.rid-u small{color:var(--text-secondary);font-size:11px}.rid-u ul{margin:6px 0;padding-left:18px;line-height:1.5}.rid-cat{margin:4px 0;font-size:12px}
.rid-riw{margin-top:12px}.rid-riw summary{cursor:pointer;font-weight:700;font-size:13px}.rid-kl{font-size:12px;line-height:1.6;max-height:180px;overflow:auto}
.rid-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px 12px}.rid-form label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700}.rid-form label i{font-style:normal;font-weight:600;color:#b45309;font-size:10.5px}
.rid-form label.kosong .input{background:#fef9c3;border-color:#facc15}.rid-form .lebar{grid-column:1/-1}
.rid-hal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}.rid-hal>div{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:16px;padding:10px;text-align:center;background:var(--card-bg,#fff)}.rid-hal b{display:block;font-size:13px;margin-top:8px}.rid-hal small{display:block;font-size:11px;color:var(--text-secondary);margin-top:2px}
.rid-pita{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:10px 0 0;padding:9px 12px;border-radius:12px;background:#fffbeb;border:1.5px solid #fcd34d;font-size:12.5px;color:#78350f}.rid-pita button{border:0;border-radius:99px;padding:6px 12px;font-weight:800;background:#b45309;color:#fff;cursor:pointer}
.rid-hero.biru{display:flex;align-items:center;justify-content:space-between;gap:12px}.rid-cincin{width:78px;height:78px;border-radius:50%;flex:none;display:grid;place-content:center;text-align:center;background:conic-gradient(#a7f3d0 calc(var(--p)*1%),rgba(255,255,255,.2) 0);position:relative}.rid-cincin::before{content:"";position:absolute;inset:7px;border-radius:50%;background:#174a6b}.rid-cincin b,.rid-cincin small{position:relative;color:#fff}.rid-cincin b{font-size:17px}.rid-cincin small{font-size:9.5px;opacity:.85}.rid-mini{width:56px;height:78px;margin:0 auto;border-radius:4px;background:#fff;border:1px solid #cbd5e1;box-shadow:0 3px 8px rgba(15,23,42,.1);position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px}.rid-mini.sampul{outline:1.5px solid #1F5A3D;outline-offset:-5px}.rid-mini i{width:22px;height:22px;border-radius:50%;background:radial-gradient(#facc15 45%,#dc2626 47%,#dc2626 60%,transparent 62%);margin:6px 0 4px}.rid-mini s{display:block;height:3px;width:100%;background:#cbd5e1;border-radius:2px}.rid-mini u{display:block;height:7px;width:80%;background:#E3EAE6;border:1px solid #1F5A3D}.rid-mini.profil::after,.rid-mini.ident::after{content:"";position:absolute;left:50%;top:55%;width:30px;height:30px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(#facc15 45%,#dc2626 47%,#dc2626 60%,transparent 62%);opacity:.18}.rid-mini.ident u{margin-top:auto;width:12px;height:16px;border:1px dashed #64748b;background:none;align-self:flex-start}.rid-panel{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:16px;padding:12px 14px;margin-bottom:10px;background:var(--card-bg,#fff)}.rid-panel-j{font-weight:800;font-size:13.5px;margin-bottom:10px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}.rid-panel-j small{font-weight:600;font-size:11.5px;color:var(--text-secondary)}.rid-cigrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}.rid-ci{display:flex;flex-wrap:wrap;align-items:center;gap:6px;text-align:left;border:1.5px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:7px 10px;cursor:pointer;font:inherit}.rid-ci b{font-size:15px;color:#b45309;min-width:20px}.rid-ci span{font-size:12px;font-weight:700;flex:1}.rid-ci.w{border-color:#fca5a5;background:#fef2f2}.rid-ci.w b{color:#b91c1c}.rid-ci em{display:none;flex-basis:100%;font-style:normal;font-size:11px;line-height:1.5;color:var(--text-secondary)}.rid-ci.buka{grid-column:1/-1}.rid-ci.buka em{display:block}.rid-kaki{display:flex;gap:8px;flex-wrap:wrap;position:sticky;bottom:-1px;background:var(--card-bg,#fff);padding:10px 0 2px}@media(max-width:640px){.rid-hero.biru{flex-direction:column;align-items:flex-start}.rid-s{grid-template-columns:1fr}.rid-hal{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
