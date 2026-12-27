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
  if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  if (!semester || !tahun) { const a = semesterAktifSekarang(); semester = semester || a.semester; tahun = tahun || a.ta; }
  if (rw && rw.kelasId === kelasId && rw.semester === semester && rw.tahun === tahun && rw.susunan) NTR.c = rw;
  else {
    setGlobalLoading(true, "Memuat nilai kelas…");
    try {
      const kelasObj = LOOKUP.kelas.find((k) => k.id === kelasId), siswaList = await apiGetSiswaByKelas(kelasId);
      const nilaiSemua = await supa.from("nilai_rapor").select("*,mapel(nama_mapel,kategori,kkm,tanpa_guru,masuk_umum,masuk_diniyyah)").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun).then(unwrap);
      const susunan = await rsSiapkan(kelasObj, nilaiSemua, { semester, tahun });
      NTR.c = { kelasId, semester, tahun, siswaList, nilaiSemua, kelasObj, susunan };
    } catch (e) { toast("Gagal memuat: " + (e.message || e), "err"); return; }
    finally { setGlobalLoading(false); }
  }
  const c = _ntrC();
  if (!c || !c.susunan) { toast("Susunan rapor kelas ini belum bisa dimuat", "err"); return; }
  const wali = typeof guruWaliKelasDari === "function" ? guruWaliKelasDari(c.kelasId) : null;
  const boleh = (typeof _rwkBolehAtur === "function" && _rwkBolehAtur()) || wali?.id === STATE.guruId || (STATE.ruang === "A" && typeof rgPendamping === "function" && rgPendamping()); // Paket A: Admin Pendamping = petugas pengisi nilai

  if (!boleh) { toast("Hanya wali kelas ini, Kepala Sekolah, atau Admin", "err"); return; }
  if (!c.susunan.manual) c.susunan.manual = (await _kvAmbil(_rsKvManual(c.kelasId, c.semester, c.tahun), {}).catch(() => ({}))) || {};
  NTR.sel = new Set(); if (NTR.idx >= _ntrItem().length) NTR.idx = 0;
  _ntrGambar();
}

function _ntrGambar() {
  const c = _ntrC(), e = _ntrE, L = _ntrItem(), siswa = c.siswaList || [];
  const kelas = c.kelasObj?.nama_kelas || "";
  const terisi = (it) => siswa.filter((s) => _ntrBaca(it, s).n > 0).length;
  const total = L.length * siswa.length, sudah = L.reduce((t, it) => t + terisi(it), 0), persen = total ? Math.round((sudah * 100) / total) : 0;
  const bolehAtur = typeof _rwkBolehAtur === "function" && _rwkBolehAtur();
  const hero = `<div class="ntx-hero"><i class="ntx-orb a"></i><i class="ntx-orb b"></i>
    <div class="ntx-h-teks"><span class="ntx-pil">✍️ Diisi Wali Kelas</span><h2>Nilai Tambahan Rapor</h2><p>${e(kelas)} · Semester ${e(c.semester)} ${e(c.tahun)}</p></div>
    <div class="ntx-cincin" style="--p:${persen}"><b>${persen}%</b><small>terisi</small></div></div>`;
  if (!L.length) {
    openModal(`<div class="ntx">${hero}<div class="ntx-badan"><div class="ntx-kosong"><div class="ntx-kosong-ik">🧾</div><b>Belum ada baris rapor yang diisi wali kelas</b>
      <p>Baris seperti <b>Keterampilan</b>, <b>Pemberdayaan</b>, atau <b>Muatan Lokal</b> perlu ditandai <b>“✍️ Diisi Wali Kelas”</b> di <b>Susunan Rapor</b> lebih dulu. Setelah itu, baris tersebut muncul di sini untuk diisi nilai dan capaiannya.</p>
      ${bolehAtur ? `<button class="btn btn-accent" onclick="closeModal();setTimeout(()=>bukaSusunanRapor(_rsPaket('${e(kelas)}')),150)">🧾 Buka Susunan Rapor</button>` : `<p class="ntx-ket">Minta Kepala Sekolah atau Admin menandainya di menu <b>Rapor Wali Kelas → 🧾 Susunan Rapor</b>.</p>`}</div>
      ${_ntrPanduan()}</div></div>`, { lebar: true });
    return;
  }
  const it = L[NTR.idx] || L[0];
  const chips = L.map((x, i) => { const t = terisi(x); return `<button class="ntx-chip ${i === NTR.idx ? "on" : ""}" style="--w:${_ntrWarna(i)}" onclick="NTR.idx=${i};NTR.sel=new Set();_ntrGambar()"><span>${_ntrIkon(x.nama)}</span><b>${e(x.nama)}</b><em class="${t >= siswa.length ? "ok" : ""}">${t}/${siswa.length}</em></button>`; }).join("");
  const nSel = NTR.sel.size;
  const kartu = siswa.map((s, i) => {
    const v = _ntrBaca(it, s), av = _rwxAv ? _rwxAv(s.nama) : { h: 160, i: "?" };
    const pilihan = _ntrPilihanDari(s.id, it.id);
    const sumber = v.dari ? `<span class="ntx-src dari">🔗 Dari ${e(v.dariNama || _rsLabelSrc(v.dari))}<button title="Lepas, kembali diisi manual" onclick="_ntrLepasDari('${s.id}')">✕</button></span>` : `<span class="ntx-src">✍️ Diisi manual</span>`;
    return `<div class="ntx-s ${v.n > 0 ? "isi" : ""} ${NTR.sel.has(s.id) ? "pilih" : ""}" id="ntx-s-${s.id}">
      <div class="ntx-s-atas"><label class="ntx-cek"><input type="checkbox" ${NTR.sel.has(s.id) ? "checked" : ""} onchange="_ntrPilih('${s.id}',this.checked)"><i></i></label>
        <span class="ntx-av" style="--h:${av.h}">${e(av.i)}</span><div class="ntx-nm"><b>${i + 1}. ${e(s.nama)}</b>${sumber}</div>
        <input class="ntx-n" type="text" inputmode="decimal" value="${v.n ?? ""}" placeholder="Nilai" ${v.dari ? "readonly title='Nilai mengikuti mapel sumber. Lepas sumber untuk mengisi manual.'" : ""} onchange="_ntrUbahNilai('${s.id}',this.value)"></div>
      <textarea class="ntx-cp" rows="2" placeholder="${v.cpDari ? "Capaian dari mapel sumber: " + e(v.cpDari.slice(0, 90)) : "Capaian pembelajaran (CP) ananda…"}" oninput="_ntrUbahCp('${s.id}',this.value)">${e(v.cp)}</textarea>
      <div class="ntx-s-bawah"><select class="ntx-dari" onchange="if(this.value)_ntrAmbilDari('${s.id}',this.value)"><option value="">🔗 Ambil Nilai Dari Mapel Lain…</option>${pilihan.map((p) => `<option value="${e(p.src)}" ${v.dari === p.src ? "selected" : ""}>${e(p.nama)} — ${p.n}</option>`).join("")}</select><span class="ntx-status" id="ntx-st-${s.id}"></span></div></div>`;
  }).join("");
  const kalimat = ["Mampu mempraktikkan", "Terampil menggunakan", "Aktif dan bertanggung jawab dalam", "Mampu menghasilkan karya", "Perlu bimbingan dalam"];
  const mapelKelas = [...new Map(c.nilaiSemua.filter((x) => x.mapel_id !== it.id).map((x) => [x.mapel_id, (LOOKUP.mapel || []).find((m) => m.id === x.mapel_id)])).values()].filter((m) => m && !m.tanpa_guru)
    .flatMap((m) => { const subs = typeof subMapel === "function" ? subMapel(m.id) : []; return subs.length ? subs.map((sb) => ({ src: m.id + "::" + sb, nama: sb })) : [{ src: m.id, nama: m.nama_mapel }]; }).sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  openModal(`<div class="ntx">${hero}
    <div class="ntx-badan">
      <div class="ntx-chips">${chips}</div>
      <div class="ntx-cepat">
        <div class="ntx-cepat-h"><button class="btn btn-sm btn-accent ntx-tempel" onclick="ntrTempel()" title="Salin nama & nilai dari Excel / WA lalu tempel">📋 Tempel dari Excel / WA</button><b>⚡ Isi Cepat — ${e(it.nama)}</b><small>${it.jenis === "manual" ? "Baris rapor diisi wali kelas" : "Mapel tanpa guru"} · nilai &amp; capaian bisa sama untuk semua, lalu ubah santri yang berbeda</small></div>
        <div class="ntx-cepat-isi">
          <label class="ntx-f"><span>Nilai</span><input id="ntx-c-n" type="text" inputmode="decimal" placeholder="mis. 85"></label>
          <label class="ntx-f lebar"><span>Capaian Pembelajaran (CP)</span><textarea id="ntx-c-cp" rows="2" placeholder="mis. Mampu mempraktikkan pembuatan kerajinan dari bahan alam dengan rapi."></textarea></label>
        </div>
        <div class="ntx-kalimat">${kalimat.map((k) => `<button onclick="const t=qs('ntx-c-cp');t.value=(t.value?t.value.trim()+' ':'')+'${k} ';t.focus()">${k}…</button>`).join("")}</div>
        <div class="ntx-terap"><button class="btn btn-accent" onclick="_ntrTerapkan('semua')">Terapkan ke Semua Santri</button><button class="btn btn-outline" onclick="_ntrTerapkan('pilih')" ${nSel ? "" : "disabled"}>Ke Yang Dicentang (${nSel})</button><button class="btn btn-outline" onclick="_ntrTerapkan('kosong')">Ke Yang Masih Kosong</button></div>
        <div class="ntx-terap2"><span>🔗 Untuk santri tercentang, ambil nilai dari:</span><select id="ntx-c-dari"><option value="">pilih mapel…</option>${mapelKelas.map((m) => `<option value="${_ntrE(m.src)}">${_ntrE(m.nama)}</option>`).join("")}</select><button class="btn btn-sm btn-outline" onclick="_ntrDariMassal()" ${nSel ? "" : "disabled"}>Ambil (${nSel})</button>
          <button class="btn btn-sm btn-ghost" onclick="_ntrCpOtomatis()" title="Mengisi capaian yang masih kosong sesuai nilai tiap santri">✨ Capaian Otomatis (yang kosong)</button></div>
      </div>
      <div class="ntx-daftar-h"><label class="ntx-cek"><input type="checkbox" ${nSel === siswa.length && nSel ? "checked" : ""} onchange="NTR.sel=this.checked?new Set(_ntrC().siswaList.map(s=>s.id)):new Set();_ntrGambar()"><i></i></label><b>Pilih Semua</b><small>Tersimpan otomatis setiap kali diubah.</small></div>
      <div class="ntx-daftar">${kartu}</div>
      ${_ntrAsal(L)}
      ${_ntrPanduan()}
    </div></div>`, { lebar: true });
}

function _ntrAsal(L) {
  const c = _ntrC(), e = _ntrE, baris = [];
  (c.siswaList || []).forEach((s) => L.forEach((it) => { const v = _ntrBaca(it, s); if (v.dari) baris.push(`<tr><td>${e(s.nama)}</td><td>${e(it.nama)}</td><td>🔗 ${e(v.dariNama || _rsLabelSrc(v.dari))}</td><td style="text-align:center">${v.n ?? "-"}</td><td>${e(c.susunan.manual?.[s.id]?.[it.kunci]?.oleh || "")}</td></tr>`); }));
  return `<details class="ntx-asal" ${baris.length ? "open" : ""}><summary>🔎 Asal Nilai <small>untuk Kepala Sekolah — nilai yang diambil dari mapel lain (${baris.length})</small></summary>
    ${baris.length ? `<div class="ntx-tabel"><table><thead><tr><th>Santri</th><th>Baris Rapor</th><th>Diambil Dari</th><th>Nilai</th><th>Diatur Oleh</th></tr></thead><tbody>${baris.join("")}</tbody></table></div>` : `<p class="ntx-ket">Semua nilai di sini diisi langsung oleh wali kelas.</p>`}</details>`;
}
function _ntrPanduan() {
  return `<details class="ntx-panduan"><summary>📖 Cara Pakai</summary><ol>
    <li>Pilih baris rapor di atas (mis. <b>Keterampilan</b>).</li>
    <li><b>Nilai sama untuk semua?</b> Isi <b>Isi Cepat</b> lalu tekan <b>Terapkan ke Semua Santri</b>. Setelah itu ubah santri yang nilainya berbeda langsung di kartunya.</li>
    <li><b>Hanya beberapa santri?</b> Centang santrinya, lalu tekan <b>Ke Yang Dicentang</b>.</li>
    <li><b>Ambil dari mapel lain</b> (mis. Keterampilan santri A dari TIK, santri B dari Prakarya): pilih di kotak <b>🔗 Ambil Nilai Dari Mapel Lain</b> pada kartu santri. Nilainya selalu mengikuti nilai terbaru mapel itu; capaian tetap boleh diubah. Kepala Sekolah bisa melihatnya di bagian <b>Asal Nilai</b>.</li>
    <li>Baris yang belum muncul di sini ditandai <b>✍️ Diisi Wali Kelas</b> oleh Kepala Sekolah/Admin di <b>🧾 Susunan Rapor</b>.</li></ol></details>`;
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
function _ntrStatus(sid, teks, galat) { const el = qs("ntx-st-" + sid); if (el) { el.textContent = teks; el.className = "ntx-status " + (galat ? "galat" : "ok"); } }
const _ntrAngka = (v) => { const s = String(v ?? "").replace(",", ".").trim(); if (s === "") return null; const n = Number(s); return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n * 10) / 10)) : NaN; };

async function _ntrUbahNilai(sid, val) {
  const it = _ntrItem()[NTR.idx], n = _ntrAngka(val);
  if (Number.isNaN(n)) { _ntrStatus(sid, "Nilai harus angka 0–100", true); return; }
  _ntrStatus(sid, "Menyimpan…");
  try {
    if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { n } } });
    else await _ntrSimpanMapel(sid, it.id, n, _ntrBaca(it, { id: sid }).cp);
    _ntrStatus(sid, "Tersimpan ✓"); qs("ntx-s-" + sid)?.classList.toggle("isi", n > 0);
  } catch (e) { _ntrStatus(sid, "Gagal: " + (e.message || e), true); }
}
function _ntrUbahCp(sid, val) {
  clearTimeout(NTR.tunda[sid]); _ntrStatus(sid, "…");
  NTR.tunda[sid] = setTimeout(async () => {
    const it = _ntrItem()[NTR.idx];
    try {
      if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { cp: val.trim() } } });
      else { const v = _ntrBaca(it, { id: sid }); await _ntrSimpanMapel(sid, it.id, v.n || 0, val.trim()); }
      _ntrStatus(sid, "Tersimpan ✓");
    } catch (e) { _ntrStatus(sid, "Gagal: " + (e.message || e), true); }
  }, 800);
}
function _ntrPilih(sid, on) { if (on) NTR.sel.add(sid); else NTR.sel.delete(sid); qs("ntx-s-" + sid)?.classList.toggle("pilih", on); const n = NTR.sel.size; qsa(".ntx-terap button")[1] && (qsa(".ntx-terap button")[1].disabled = !n, qsa(".ntx-terap button")[1].textContent = `Ke Yang Dicentang (${n})`); const b = document.querySelector(".ntx-terap2 .btn-outline"); if (b) { b.disabled = !n; b.textContent = `Ambil (${n})`; } }

async function _ntrTerapkan(sasaran) {
  const it = _ntrItem()[NTR.idx], c = _ntrC(), n = _ntrAngka(qs("ntx-c-n").value), cp = qs("ntx-c-cp").value.trim();
  if (Number.isNaN(n)) { toast("Nilai harus angka 0–100", "err"); return; }
  if (n == null && !cp) { toast("Isi nilai atau capaian dulu", "warn"); return; }
  const target = (c.siswaList || []).filter((s) => sasaran === "semua" || (sasaran === "pilih" ? NTR.sel.has(s.id) : !(_ntrBaca(it, s).n > 0)));
  if (!target.length) { toast(sasaran === "kosong" ? "Semua santri sudah terisi" : "Belum ada santri yang dicentang", "warn"); return; }
  const adaIsi = target.filter((s) => _ntrBaca(it, s).n > 0 || _ntrBaca(it, s).cp).length;
  if (adaIsi && sasaran !== "kosong" && !(await konfirmasiTema(`${adaIsi} dari ${target.length} santri sudah punya nilai/capaian ${it.nama}. Timpa dengan isian baru?`, { ikon: "✍️", judul: "Terapkan Isi Cepat", teksYa: "Ya, Terapkan" }))) return;
  try {
    setGlobalLoading(true, `Menyimpan ${it.nama} untuk ${target.length} santri…`);
    if (it.jenis === "manual") {
      const pot = {}; target.forEach((s) => { const v = {}; if (n != null) { v.n = n; v.dari = ""; v.dariNama = ""; } if (cp) v.cp = cp; pot[s.id] = { [it.kunci]: v }; });
      await _ntrSimpanManual(pot);
    } else {
      for (const s of target) { const lama = _ntrBaca(it, s); await _ntrSimpanMapel(s.id, it.id, n != null ? n : lama.n || 0, cp || lama.cp); }
    }
    toast(`✍️ ${it.nama} tersimpan untuk ${target.length} santri`, "ok");
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
async function _ntrAmbilDari(sid, src) {
  const it = _ntrItem()[NTR.idx], v = _ntrNilaiDari(sid, src), nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, "");
  if (!v) { toast("Mapel itu belum punya nilai untuk santri ini", "err"); return; }
  try {
    if (it.jenis === "manual") await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: src, dariNama: nama, n: v.n, cp: _ntrBaca(it, { id: sid }).cp || v.cp } } });
    else { await _ntrSimpanMapel(sid, it.id, v.n, _ntrBaca(it, { id: sid }).cp || v.cp); await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: src, dariNama: nama } } }); }
    toast(`🔗 ${it.nama} diambil dari ${nama} (${v.n})`, "ok"); _ntrGambar();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function _ntrDariMassal() {
  const src = qs("ntx-c-dari").value; if (!src) { toast("Pilih mapel sumber dulu", "warn"); return; }
  const it = _ntrItem()[NTR.idx], nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, ""), c = _ntrC();
  const target = (c.siswaList || []).filter((s) => NTR.sel.has(s.id)), tanpa = [];
  try {
    setGlobalLoading(true, `Mengambil nilai ${nama}…`);
    const pot = {};
    for (const s of target) {
      const v = _ntrNilaiDari(s.id, src); if (!v) { tanpa.push(s.nama); continue; }
      if (it.jenis === "manual") pot[s.id] = { [it.kunci]: { dari: src, dariNama: nama, n: v.n, cp: _ntrBaca(it, s).cp || v.cp } };
      else { await _ntrSimpanMapel(s.id, it.id, v.n, _ntrBaca(it, s).cp || v.cp); pot[s.id] = { [it.kunci]: { dari: src, dariNama: nama } }; }
    }
    if (Object.keys(pot).length) await _ntrSimpanManual(pot);
    toast(`🔗 ${Object.keys(pot).length} santri diambil dari ${nama}${tanpa.length ? ` · ${tanpa.length} belum punya nilai ${nama}` : ""}`, tanpa.length ? "warn" : "ok");
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
async function _ntrLepasDari(sid) {
  const it = _ntrItem()[NTR.idx];
  try { await _ntrSimpanManual({ [sid]: { [it.kunci]: { dari: "", dariNama: "" } } }); toast("Sumber dilepas — nilai bisa diisi manual", "ok"); _ntrGambar(); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function _ntrCpOtomatis() {
  const it = _ntrItem()[NTR.idx], c = _ntrC(), nama = it.nama.toLowerCase();
  const target = (c.siswaList || []).filter((s) => { const v = _ntrBaca(it, s); return v.n > 0 && !v.cp; });
  if (!target.length) { toast("Tidak ada santri bernilai yang capaiannya masih kosong", "warn"); return; }
  try {
    setGlobalLoading(true, "Mengisi capaian…");
    const kal = (n) => `Ananda menunjukkan kemampuan ${_ntrPredikat(n)} dalam ${nama}.`;
    if (it.jenis === "manual") { const pot = {}; target.forEach((s) => { pot[s.id] = { [it.kunci]: { cp: kal(_ntrBaca(it, s).n) } }; }); await _ntrSimpanManual(pot); }
    else for (const s of target) { const v = _ntrBaca(it, s); await _ntrSimpanMapel(s.id, it.id, v.n, kal(v.n)); }
    toast(`✨ Capaian ${target.length} santri terisi — silakan disesuaikan`, "ok");
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}

(function () {
  const css = `
#modal-panel:has(.ntx){max-width:980px;padding:0;overflow-x:hidden;background:#F4F6FB}
#modal-panel:has(.ntx) #modal-close-btn{z-index:5;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.35)}
.ntx{font-size:13px;color:#0F172A}
.ntx-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;padding:24px 64px 30px 22px;background:linear-gradient(135deg,#7C2D12 0%,#C2410C 40%,#F59E0B 100%);color:#fff;border-radius:1.4rem 1.4rem 0 0}
.ntx-orb{position:absolute;border-radius:50%;pointer-events:none;opacity:.35}.ntx-orb.a{width:200px;height:200px;right:-60px;top:-80px;background:radial-gradient(circle,#FEF3C7,transparent 70%)}.ntx-orb.b{width:160px;height:160px;left:35%;bottom:-90px;background:radial-gradient(circle,#FDE68A,transparent 70%)}
.ntx-h-teks{flex:1;position:relative}.ntx-h-teks h2{margin:6px 0 2px;font-family:'Playfair Display',serif;font-size:23px;font-weight:800}.ntx-h-teks p{margin:0;font-size:12.5px;opacity:.9}
.ntx-pil{display:inline-block;font-size:11px;font-weight:800;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:3px 10px}
.ntx-cincin{position:relative;width:84px;height:84px;border-radius:50%;flex-shrink:0;display:grid;place-content:center;text-align:center;background:conic-gradient(#FEF08A calc(var(--p)*1%),rgba(255,255,255,.2) 0)}
.ntx-cincin::before{content:"";position:absolute;inset:8px;border-radius:50%;background:#9A3412}.ntx-cincin b,.ntx-cincin small{position:relative}.ntx-cincin b{font-size:19px;line-height:1}.ntx-cincin small{font-size:9.5px;opacity:.85;text-transform:uppercase;letter-spacing:.6px}
.ntx-badan{padding:0 16px 18px;margin-top:-16px;position:relative}
.ntx-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:thin}
.ntx-chip{flex-shrink:0;display:flex;align-items:center;gap:8px;background:#fff;border:2px solid transparent;border-radius:16px;padding:9px 12px;cursor:pointer;box-shadow:0 6px 18px -10px rgba(15,23,42,.35);color:inherit;font:inherit}
.ntx-chip span{font-size:18px}.ntx-chip b{font-size:13px}.ntx-chip em{font-style:normal;font-size:11px;font-weight:800;background:#FEE2E2;color:#B91C1C;border-radius:99px;padding:2px 8px}.ntx-chip em.ok{background:#DCFCE7;color:#15803D}
.ntx-chip.on{border-color:var(--w);background:color-mix(in srgb,var(--w) 8%,#fff)}
.ntx-cepat{background:#fff;border-radius:18px;padding:14px;box-shadow:0 10px 26px -18px rgba(15,23,42,.45);border:1px solid rgba(15,23,42,.06);margin-bottom:12px}
.ntx-tempel{float:right;margin-left:8px}.ntx-cepat-h b{font-size:14.5px}.ntx-cepat-h small{display:block;color:#64748B;font-size:11.5px;margin-top:2px}
.ntx-cepat-isi{display:grid;grid-template-columns:120px 1fr;gap:10px;margin-top:10px}
.ntx-f span{display:block;font-size:11px;font-weight:800;color:#64748B;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px}
.ntx-f input,.ntx-f textarea,.ntx-n,.ntx-cp,.ntx-dari,.ntx-terap2 select{width:100%;border:1.5px solid #E2E8F0;border-radius:12px;padding:9px 11px;font:inherit;background:#F8FAFC;color:inherit;outline:none;box-sizing:border-box}
.ntx-f input:focus,.ntx-f textarea:focus,.ntx-n:focus,.ntx-cp:focus{border-color:#F59E0B;background:#fff;box-shadow:0 0 0 3px rgba(245,158,11,.15)}
.ntx-kalimat{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ntx-kalimat button{border:1px dashed #F59E0B;background:#FFFBEB;color:#92400E;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:600;cursor:pointer}
.ntx-terap{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.ntx-terap .btn{flex:1;min-width:150px}
.ntx-terap2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px;padding-top:10px;border-top:1px dashed #E2E8F0;font-size:12px;color:#475569}.ntx-terap2 select{width:auto;min-width:160px;padding:6px 10px}
.ntx-daftar-h{display:flex;align-items:center;gap:8px;margin:4px 4px 8px}.ntx-daftar-h small{margin-left:auto;color:#64748B;font-size:11px}
.ntx-daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.ntx-s{background:#fff;border-radius:16px;padding:12px;border:1.5px solid rgba(15,23,42,.06);box-shadow:0 8px 20px -16px rgba(15,23,42,.45);border-left:5px solid #FCA5A5;transition:.15s}
.ntx-s.isi{border-left-color:#22C55E}.ntx-s.pilih{border-color:#F59E0B;background:#FFFBEB}
.ntx-s-atas{display:flex;align-items:center;gap:9px}
.ntx-av{width:36px;height:36px;border-radius:11px;flex-shrink:0;display:grid;place-content:center;font-weight:800;font-size:12.5px;color:#fff;background:linear-gradient(135deg,hsl(var(--h),65%,48%),hsl(calc(var(--h) + 40),70%,38%))}
.ntx-nm{flex:1;min-width:0}.ntx-nm b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ntx-src{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;font-weight:700;color:#92400E;background:#FEF3C7;border-radius:99px;padding:1px 8px;margin-top:2px}.ntx-src.dari{background:#DBEAFE;color:#1D4ED8}.ntx-src button{border:0;background:none;color:inherit;cursor:pointer;font-size:11px;padding:0 0 0 2px}
.ntx-n{width:74px !important;text-align:center;font-weight:800;font-size:16px !important;padding:7px 6px !important}.ntx-n[readonly]{background:#EFF6FF;color:#1D4ED8}
.ntx-cp{margin-top:8px;font-size:12.5px;resize:vertical;min-height:52px}
.ntx-s-bawah{display:flex;align-items:center;gap:8px;margin-top:6px}.ntx-dari{flex:1;padding:6px 8px !important;font-size:11.5px !important}
.ntx-status{font-size:11px;font-weight:700;white-space:nowrap}.ntx-status.ok{color:#15803D}.ntx-status.galat{color:#B91C1C}
.ntx-cek{display:inline-flex;cursor:pointer}.ntx-cek input{display:none}.ntx-cek i{width:20px;height:20px;border-radius:7px;border:2px solid #CBD5E1;background:#fff;display:grid;place-content:center;transition:.15s}.ntx-cek input:checked+i{background:#F59E0B;border-color:#F59E0B}.ntx-cek input:checked+i::after{content:"✓";color:#fff;font-size:13px;font-weight:900;font-style:normal}
.ntx-asal,.ntx-panduan{background:#fff;border-radius:16px;padding:12px 14px;margin-top:12px;border:1px solid rgba(15,23,42,.06)}
.ntx-asal summary,.ntx-panduan summary{cursor:pointer;font-weight:800}.ntx-asal summary small{font-weight:500;color:#64748B}
.ntx-tabel{overflow:auto;margin-top:8px}.ntx-tabel table{width:100%;border-collapse:collapse;font-size:12px}.ntx-tabel th,.ntx-tabel td{padding:6px 8px;border-bottom:1px solid #EEF2F7;text-align:left}.ntx-tabel th{background:#F8FAFC;font-size:11px;text-transform:uppercase;color:#64748B}
.ntx-panduan ol{margin:8px 0 0;padding-left:20px;line-height:1.65;font-size:12.5px}
.ntx-ket{color:#64748B;font-size:12px}
.ntx-kosong{background:#fff;border-radius:18px;padding:26px 20px;text-align:center;box-shadow:0 10px 26px -18px rgba(15,23,42,.45)}.ntx-kosong-ik{font-size:42px}.ntx-kosong p{color:#475569;line-height:1.6;max-width:520px;margin:8px auto 14px}
@media(max-width:640px){
  #modal-overlay:has(.ntx){padding:0;align-items:flex-end}
  #modal-panel:has(.ntx){max-width:100%;width:100%;max-height:94dvh;border-radius:1.4rem 1.4rem 0 0}
  .ntx-hero{padding:22px 56px 28px 16px}.ntx-h-teks h2{font-size:19px}.ntx-cincin{width:66px;height:66px}.ntx-cincin b{font-size:15px}
  .ntx-badan{padding:0 10px 14px}.ntx-cepat-isi{grid-template-columns:1fr}.ntx-daftar{grid-template-columns:1fr}.ntx-terap .btn{min-width:100%}
}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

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
  if (typeof _ntUrai !== "function") { toast("Fitur tempel belum termuat, muat ulang halaman", "err"); return; }
  const e = _ntrE, c = _ntrC();
  openModal(`<div class="nt-modal"><h3>📋 Tempel Nilai — ${e(it.nama)}</h3>
    <div class="nt-ket">${e(c.kelasObj?.nama_kelas || "")} · Semester ${e(c.semester)} ${e(c.tahun)}</div>
    <label class="field"><span class="form-label">Tempel nama &amp; nilai (satu santri per baris). Kolom capaian boleh ikut.</span>
      <textarea id="ntt-teks" class="input nt-teks" rows="11" placeholder="Dari Excel (salin kolom Nama, Nilai, Capaian):&#10;Abdillah Unais	88	Mampu membuat kaligrafi dengan rapi&#10;&#10;Dari WA:&#10;1. Abdillah 88&#10;2. M Arganta 80 - Terampil menggunakan alat">${e(NTT.teks)}</textarea></label>
    <label class="nt-timpa"><input type="checkbox" id="ntt-bulat" ${_ntPakaiBulat() ? "checked" : ""}> Bulatkan ke angka bulat (70,5 → 71)</label>
    <div class="nt-kaki">Nomor urut di depan diabaikan · "M" dibaca Muhammad · salah ketik nama dikenali. Dari Excel: blok kolom <b>Nama</b>, <b>Nilai</b>, dan (boleh) <b>Capaian</b>, lalu salin dan tempel di sini. Dari WA: tulis capaian sesudah tanda "-".</div>
    <div class="nt-aksi"><button class="btn btn-outline" onclick="_ntrGambar()">← Kembali</button><button class="btn btn-accent" onclick="_nttLanjut()">🔎 Cocokkan Nama →</button></div></div>`);
  setTimeout(() => qs("ntt-teks")?.focus(), 60);
}
function _nttLanjut() {
  NTT.teks = qs("ntt-teks").value; _ntSetBulat(qs("ntt-bulat")?.checked !== false);
  const b = _nttUrai(NTT.teks); if (!b.length) { toast("Tempel daftar nama & nilainya dulu", "err"); return; }
  NTT.santri = _ntrC().siswaList || [];
  NTT.baris = _ntCocokkan(b, NTT.santri);
  _nttGambar();
}
function _nttPilih(i, id) { const b = NTT.baris[i]; if (!b) return; b.siswaId = id; b.status = id ? "pasti" : "tidak"; const d = document.querySelector(".nt-daftar"), g = d?.scrollTop || 0; _nttGambar(); const d2 = document.querySelector(".nt-daftar"); if (d2) d2.scrollTop = g; }
function _nttGambar() {
  const e = _ntrE, B = NTT.baris, it = _ntrItem()[NTR.idx];
  const pakai = new Map(); B.forEach((b, i) => { if (b.siswaId && b.nilai !== null && !b.galat) pakai.set(b.siswaId, (pakai.get(b.siswaId) || []).concat(i)); });
  const ganda = new Set([...pakai.values()].filter((x) => x.length > 1).flat());
  const n = { pasti: 0, periksa: 0, tidak: 0 }; B.forEach((b) => { if (b.nilai !== null && !b.galat) n[b.siswaId ? (b.status === "pasti" ? "pasti" : "periksa") : "tidak"]++; });
  const urut = NTT.santri.slice().sort((a, b) => a.nama.localeCompare(b.nama, "id")), belum = NTT.santri.filter((s) => !pakai.has(s.id));
  const adaCp = B.some((b) => b.cp);
  openModal(`<div class="nt-modal nt-lebar"><h3>🔎 Cocokkan Nama — ${e(it.nama)}</h3>
    <div class="nt-ringkas"><span class="ok">✅ ${n.pasti} Cocok</span><span class="awas">⚠️ ${n.periksa} Periksa</span><span class="bahaya">❓ ${n.tidak} Belum Ketemu</span>${ganda.size ? `<span class="bahaya">⛔ ${ganda.size} baris memilih santri yang sama</span>` : ""}</div>
    <div class="nt-daftar">${B.map((b, i) => {
      const st = b.galat ? "galat" : ganda.has(i) ? "ganda" : !b.siswaId ? "tidak" : b.status, saranId = new Set((b.saran || []).map(([, si]) => NTT.santri[si].id));
      return `<div class="nt-b ${st}"><div class="nt-asal"><small>${b.no}.</small><b>${e(b.nama || "(tanpa nama)")}</b><em>${b.nilai === null ? "–" : String(b.nilai).replace(".", ",")}</em></div>
        ${b.galat ? `<div class="nt-pesan">⛔ ${e(b.galat)} — baris ini dilewati</div>` : `<select class="input nt-pilih" onchange="_nttPilih(${i},this.value)"><option value="">— Lewati Baris Ini —</option>
          ${(b.saran || []).length ? `<optgroup label="Paling Mirip">${b.saran.map(([v, si]) => `<option value="${NTT.santri[si].id}" ${NTT.santri[si].id === b.siswaId ? "selected" : ""}>${e(NTT.santri[si].nama)} · ${Math.round(v * 100)}%</option>`).join("")}</optgroup>` : ""}
          <optgroup label="Semua Santri">${urut.filter((s) => !saranId.has(s.id)).map((s) => `<option value="${s.id}" ${s.id === b.siswaId ? "selected" : ""}>${e(s.nama)}</option>`).join("")}</optgroup></select>
        <div class="nt-pesan">${st === "pasti" ? "✅ cocok" : st === "ganda" ? "⛔ santri ini dipilih di baris lain" : st === "periksa" ? "⚠️ nama mirip — pastikan santrinya benar" : "❓ nama tidak ditemukan — pilih santri atau lewati"}${b.cp ? ` · 📝 ${e(b.cp.slice(0, 70))}${b.cp.length > 70 ? "…" : ""}` : ""}</div>`}</div>`; }).join("")}</div>
    ${belum.length ? `<details class="nt-belum"><summary>👥 ${belum.length} Santri Tidak Ada di Tempelan</summary><div>${belum.map((s) => e(s.nama)).join(" · ")}</div></details>` : ""}
    ${adaCp ? `<label class="nt-timpa"><input type="checkbox" id="ntt-cp" checked> Isi juga capaian dari tempelan (menimpa capaian lama)</label>` : ""}
    <div class="nt-aksi"><button class="btn btn-outline" onclick="ntrTempel()">← Ubah Tempelan</button>
      <button class="btn btn-accent" ${ganda.size ? "disabled" : ""} onclick="_nttSimpan()">💾 Simpan ${n.pasti + n.periksa} Nilai</button></div></div>`, { lebar: true });
}
async function _nttSimpan() {
  const it = _ntrItem()[NTR.idx], B = NTT.baris.filter((b) => b.siswaId && b.nilai !== null && !b.galat);
  if (!B.length) { toast("Belum ada nilai yang cocok dengan santri", "err"); return; }
  if (new Set(B.map((b) => b.siswaId)).size !== B.length) { toast("Masih ada santri yang dipilih dua kali", "err"); return; }
  const pakaiCp = qs("ntt-cp") ? qs("ntt-cp").checked : false;
  try {
    setGlobalLoading(true, `Menyimpan ${it.nama} untuk ${B.length} santri…`);
    if (it.jenis === "manual") {
      const pot = {}; B.forEach((b) => { const v = { n: b.nilai, dari: "", dariNama: "" }; if (pakaiCp && b.cp) v.cp = b.cp; pot[b.siswaId] = { [it.kunci]: v }; });
      await _ntrSimpanManual(pot);
    } else {
      for (const b of B) { const lama = _ntrBaca(it, { id: b.siswaId }); await _ntrSimpanMapel(b.siswaId, it.id, b.nilai, pakaiCp && b.cp ? b.cp : lama.cp); }
    }
    NTT.teks = ""; toast(`📋 ${B.length} nilai ${it.nama} tersimpan`, "ok");
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); _ntrGambar(); }
}
