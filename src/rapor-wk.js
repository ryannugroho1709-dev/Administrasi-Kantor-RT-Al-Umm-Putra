// ============================================================
//  RAPOR WALI KELAS (sederhana) · EKSKUL · PENGATURAN PENILAIAN (bobot & KKM)
//  • Satu santri per layar: pilih nama / ‹ › ; tiap santri punya tanda kelengkapan (nilai, catatan, ekskul).
//  • Ekskul cukup DIPILIH dari katalog (menu Kurikulum) + predikat; bisa diisikan ke banyak santri sekaligus.
//    (Data "Kelola Ekskul" lama tidak pernah terbaca rapor — rapor memakai rapor_ekstrakurikuler.)
//  • Bobot nilai & KKM per mapel di satu tempat, bisa diubah Admin & Kepala Sekolah.
//  Fungsi simpan yang lama (simpanNilaiTanpaGuru, simpanCatatanWK, simpanKeputusanWK, hapusEkstrakurikulerWK)
//  tetap dipakai — tampilan ini hanya menggambar satu santri dengan id elemen yang sama.
// ============================================================
const RWK = { idx: 0 };
const _rwkBolehAtur = () => isAdmin() || (typeof isKepsek === "function" && isKepsek());

// Semester & tahun ajaran yang sedang berjalan (ikut pengaturan bulan awal tahun ajaran)
function semesterAktifSekarang() {
  const x = typeof _kbTahunAjaran === "function" ? _kbTahunAjaran(bulanIniISO()) : null;
  return { semester: x ? x.semester : hitungSemesterOtomatis(), ta: x ? x.ta : hitungTahunAjaranOtomatis() };
}
// Isi semester/tahun ajaran halaman rapor/nilai sekali saat halaman pertama dibuka (pilihan guru tetap dihormati)
function _rwkAturDefaultSemester(prefix) {
  const sem = qs(prefix + "-semester"), th = qs(prefix + "-tahun");
  if (!sem || !th || sem.dataset.diatur) return;
  const a = semesterAktifSekarang();
  sem.value = a.semester; th.value = a.ta; sem.dataset.diatur = th.dataset.diatur = "1";
}

renderRaporWaliKelasInit = async function () {
  await ensureLookups();
  populateSelect("rw-kelas", LOOKUP.kelas, "id", "nama_kelas");
  _rwkAturDefaultSemester("rw");
  RWK.idx = 0;
  renderRaporWaliKelas();
};

renderRaporWaliKelas = async function () {
  const kelasId = qs("rw-kelas").value;
  const target = qs("rapor-walikelas-content");
  const no = nhWkMulai(target);
  if (!RAPOR_WK_CACHE || RAPOR_WK_CACHE.kelasId !== kelasId || RAPOR_WK_CACHE.semester !== qs("rw-semester").value || RAPOR_WK_CACHE.tahun !== qs("rw-tahun").value) RWK.idx = 0;
  try {
    const semester = qs("rw-semester").value, tahun = qs("rw-tahun").value;
    const kelasObj = LOOKUP.kelas.find((k) => k.id === kelasId);
    const siswaList = await apiGetSiswaByKelas(kelasId, "id,nama,nis,nisn,alamat_asal,foto_url");
    const siswaIds = siswaList.map((s) => s.id);
    const [nilaiSemua, ekskulSemua, catatanSemua] = await Promise.all([
      supa.from("nilai_rapor").select("*,mapel(nama_mapel,kategori,kkm,tanpa_guru,masuk_umum,masuk_diniyyah)").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun).then(unwrap),
      apiGetEkstrakurikulerKelas(siswaIds, semester, tahun),
      apiGetCatatanKelas(siswaIds, semester, tahun),
    ]);
    const susunan = typeof rsSiapkan === "function" ? await rsSiapkan(kelasObj, nilaiSemua, { semester, tahun }).catch(() => null) : null; // urutan = susunan rapor
    if (no !== NH.token[target.id]) return; // kelas atau semester sudah diganti lagi
    RAPOR_WK_CACHE = { kelasId, semester, tahun, siswaList, nilaiSemua, ekskulSemua, catatanSemua, kelasObj, susunan };
    _rwkGambar(no);
  } catch (e) { console.error(e); nhLembarGagal(target, no); }
};

// Kelengkapan rapor satu santri → dipakai di daftar nama & ringkasan
function _rwkStatus(s) {
  const c = RAPOR_WK_CACHE;
  const nilai = c.nilaiSemua.filter((n) => n.siswa_id === s.id);
  const cat = c.catatanSemua.find((x) => x.siswa_id === s.id) || {};
  const ekskul = c.ekskulSemua.filter((e) => e.siswa_id === s.id);
  const cek = { nilai: nilai.length > 0, catatan: !!(cat.catatan_wali_kelas || "").trim(), catatanAr: !!(cat.catatan_wali_kelas_ar || "").trim(), ekskul: ekskul.length > 0 };
  return { nilai, cat, ekskul, cek, lengkap: Object.values(cek).filter(Boolean).length };
}

function _rwkGambar() {
  const c = RAPOR_WK_CACHE, target = qs("rapor-walikelas-content"); if (!c || !target) return;
  const { siswaList, semester, tahun, kelasId, kelasObj } = c;
  const wali = guruWaliKelasDari(kelasId);
  if (!siswaList.length) { target.innerHTML = `<div class="card empty-state">Belum ada santri di kelas ini.</div>`; return; }
  RWK.idx = Math.max(0, Math.min(siswaList.length - 1, RWK.idx));
  const s = siswaList[RWK.idx], st = _rwkStatus(s);
  const semuaLengkap = siswaList.filter((x) => _rwkStatus(x).lengkap === 4).length;
  const mapelTanpaGuru = (LOOKUP.mapel || []).filter((m) => m.tanpa_guru);
  const nilaiBerGuru = st.nilai.filter((n) => !n.mapel?.tanpa_guru);
  const centang = (ok, label) => `<span class="rwk-cek ${ok ? "ok" : ""}">${ok ? "✅" : "⬜"} ${label}</span>`;
  const catatan = st.cat.catatan_wali_kelas !== undefined ? st.cat : { catatan_wali_kelas: "", catatan_wali_kelas_ar: "", keputusan: "Naik", kelas_tujuan: "" };

  target.innerHTML = `<div class="rwk">
    <div class="card rwk-atas">
      <div class="rwk-identitas">${htmlLogoSekolahEditable(34)}
        <div><b>${escapeHtml(kelasObj?.nama_kelas || "")} · Semester ${semester} ${tahun}</b>
          <small>Wali kelas: <b>${wali ? escapeHtml(wali.nama) : `<span style="color:var(--bad)">${t("belumAdaWaliKelas")}</span>`}</b> · ${semuaLengkap}/${siswaList.length} rapor lengkap
          ${isAdmin() ? ` · <a href="#" onclick="bukaGantiWaliKelas('${kelasId}');return false;">ganti</a>` : ""}</small></div></div>
      <div class="rwk-aksi">
        <button class="btn btn-sm rwk-b-emas" onclick="bukaNilaiTambahan('rw')">✍️ Nilai Tambahan Rapor</button>
        <button class="btn btn-sm rwk-b-ungu" onclick="bukaEkskulMassal('rw')">👥 Ekskul banyak santri</button>
        ${_rwkBolehAtur() ? `<button class="btn btn-sm rwk-b-emas" onclick="bukaPengaturanPenilaian()">⚖️ Bobot & KKM</button><button class="btn btn-sm rwk-b-emas" onclick="bukaSusunanRapor(_rsPaket(kelasObj?.nama_kelas))">🧾 Susunan Rapor</button>` : ""}
        <button class="btn btn-sm rwk-b-hijau" onclick="bukaCetakRapor('rw')">🖨️ Cetak Rapor</button>
      </div>
    </div>

    <div class="card rwk-pilih">
      <button class="btn btn-outline btn-sm" onclick="RWK.idx--;_rwkGambar()" ${RWK.idx === 0 ? "disabled" : ""}>‹</button>
      <select class="input" onchange="RWK.idx=Number(this.value);_rwkGambar()">${siswaList.map((x, i) => { const l = _rwkStatus(x).lengkap; return `<option value="${i}" ${i === RWK.idx ? "selected" : ""}>${i + 1}. ${escapeHtml(x.nama)} ${l === 4 ? "✅" : `(${l}/4)`}</option>`; }).join("")}</select>
      <button class="btn btn-outline btn-sm" onclick="RWK.idx++;_rwkGambar()" ${RWK.idx >= siswaList.length - 1 ? "disabled" : ""}>›</button>
    </div>

    <div class="card">
      <div class="rwk-nama"><span class="avatar-huruf">${escapeHtml(String(s.nama).trim()[0] || "?")}</span><div><b>${escapeHtml(s.nama)}</b><small>NIS ${escapeHtml(s.nis || "-")}</small></div></div>
      <div class="rwk-ceklis">${centang(st.cek.nilai, "Nilai")}${centang(st.cek.catatan, "Catatan umum")}${centang(st.cek.catatanAr, "Catatan Arab")}${centang(st.cek.ekskul, "Ekskul")}</div>

      <div class="rwk-judul">📚 Nilai mapel <small>(diisi guru mapel di menu Input Nilai)</small></div>
      <table class="simple-table"><thead><tr><th>Mapel</th><th style="width:60px">KKM</th><th style="width:70px">Nilai</th><th>Capaian</th></tr></thead>
        <tbody>${_rwkBarisNilai(c, st, s)}</tbody></table>

      ${mapelTanpaGuru.length ? `<div class="rwk-judul">✍️ Mapel yang diisi wali kelas</div>
      <table class="simple-table"><thead><tr><th>Mapel</th><th style="width:80px">Nilai</th><th>Capaian</th><th style="width:44px"></th></tr></thead>
        <tbody>${mapelTanpaGuru.map((m) => { const ex = st.nilai.find((n) => n.mapel_id === m.id); const awal = ex ? (hitungNilaiAkhir(ex)?.nilaiAkhir ?? "") : "";
          return `<tr><td>${escapeHtml(m.nama_mapel)}</td><td><input type="number" class="input" id="wk-nilai-${m.id}-${s.id}" value="${awal}" style="width:70px;padding:4px"></td>
            <td><input class="input" id="wk-cp-${m.id}-${s.id}" value="${escapeHtml(ex?.capaian_pembelajaran || "")}" style="padding:4px"></td>
            <td><button class="btn btn-ghost btn-sm" onclick="simpanNilaiTanpaGuru('${s.id}','${m.id}')" title="${t("simpan")}">💾</button></td></tr>`; }).join("")}</tbody></table>` : ""}

      <div class="rwk-judul">🏃 Ekstrakurikuler</div>
      <div class="rwk-ekskul">${st.ekskul.map((e) => `<span class="rwk-ekskul-chip"><b>${escapeHtml(e.nama_ekstrakurikuler)}</b>${e.keterangan ? ` · ${escapeHtml(e.keterangan)}` : ""}
        <button title="Ubah" onclick='bukaFormEkstrakurikulerWK(${JSON.stringify(e).replace(/'/g, "&#39;")},"${s.id}")'>✏️</button><button title="Hapus" onclick="hapusEkstrakurikulerWK('${e.id}')">✕</button></span>`).join("")
        || `<span style="font-size:12px;color:var(--text-secondary)">Belum ada.</span>`}
        <button class="btn btn-ghost btn-sm" onclick="bukaFormEkstrakurikulerWK(null,'${s.id}')">＋ Tambah</button></div>

      <div class="rwk-catatan">
        <div><div class="rwk-judul">📝 Catatan wali kelas (rapor umum)</div>
          <textarea class="input" id="wk-catatan-id-${s.id}" rows="3" placeholder="mis. Ananda rajin dan aktif bertanya; tingkatkan ketelitian dalam menghitung.">${escapeHtml(catatan.catatan_wali_kelas || "")}</textarea>
          <button class="btn btn-ghost btn-sm" onclick="simpanCatatanWK('${s.id}','id')">💾 ${t("simpan")}</button></div>
        <div dir="rtl"><div class="rwk-judul">📝 ملاحظة مربي الفصل <small>(رابور الدينية)</small></div>
          <textarea class="input" id="wk-catatan-ar-${s.id}" rows="3" dir="rtl" style="font-family:'Amiri',serif;font-size:15px">${escapeHtml(catatan.catatan_wali_kelas_ar || "")}</textarea>
          <button class="btn btn-ghost btn-sm" onclick="simpanCatatanWK('${s.id}','ar')">💾 ${t("simpan")}</button></div>
      </div>

      ${semester === "Genap" ? `<div class="rwk-judul">🎓 Keputusan akhir tahun</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
        <select class="input" id="wk-keputusan-${s.id}" style="width:auto"><option value="Naik" ${catatan.keputusan !== "Tinggal" ? "selected" : ""}>Naik</option><option value="Tinggal" ${catatan.keputusan === "Tinggal" ? "selected" : ""}>Tinggal</option></select>
        <input class="input" id="wk-kelas-tujuan-${s.id}" style="width:160px" value="${escapeHtml(catatan.kelas_tujuan || formatKelasLabel(_tebakKelasBerikutnya(kelasObj?.nama_kelas)))}">
        <button class="btn btn-ghost btn-sm" onclick="simpanKeputusanWK('${s.id}')">💾 ${t("simpan")}</button></div>` : ""}

      <div class="rwk-bawah">
        <button class="btn btn-outline" onclick="RWK.idx--;_rwkGambar();scrollTo(0,0)" ${RWK.idx === 0 ? "disabled" : ""}>‹ Santri sebelumnya</button>
        <button class="btn btn-accent" onclick="RWK.idx++;_rwkGambar();scrollTo(0,0)" ${RWK.idx >= siswaList.length - 1 ? "disabled" : ""}>Santri berikutnya ›</button>
      </div>
    </div></div>`;
}

// ── Ekskul: pilih dari katalog + predikat (satu santri) ──
const RWK_PREDIKAT = ["Sangat Baik", "Baik", "Cukup", "Perlu Bimbingan"];
let _RWK_MASTER = null;
async function _rwkMaster() { if (!_RWK_MASTER) { try { _RWK_MASTER = await apiGetEkskulMaster(); } catch (e) { _RWK_MASTER = []; } } return _RWK_MASTER; }
bukaFormEkstrakurikulerWK = async function (row, siswaId) {
  if (!RAPOR_WK_CACHE) return;
  _EKSKUL_WK_CTX = { siswaId, semester: RAPOR_WK_CACHE.semester, tahun: RAPOR_WK_CACHE.tahun };
  const master = await _rwkMaster();
  const nama = row?.nama_ekstrakurikuler || "", ket = row?.keterangan || "";
  const adaDiKatalog = master.some((m) => m.nama_ekskul === nama);
  openModal(`<h3>🏃 Ekstrakurikuler</h3>
    <div class="field"><label class="form-label">Kegiatan</label>
      <select id="ek-pilih" class="input" onchange="qs('ek-nama-wrap').style.display=this.value==='__lain'?'':'none'">
        ${master.map((m) => `<option ${m.nama_ekskul === nama ? "selected" : ""}>${escapeHtml(m.nama_ekskul)}</option>`).join("")}
        <option value="__lain" ${nama && !adaDiKatalog ? "selected" : ""}>Lainnya (ketik sendiri)…</option></select>
      <div id="ek-nama-wrap" style="margin-top:6px;${(nama && !adaDiKatalog) || !master.length ? "" : "display:none"}"><input id="ek-nama" class="input" value="${escapeHtml(nama)}" placeholder="Nama kegiatan"></div>
      ${!master.length ? `<div style="font-size:11px;color:var(--text-secondary);margin-top:4px">Katalog ekskul masih kosong — isi di menu Kurikulum supaya cukup memilih.</div>` : ""}</div>
    <div class="field"><label class="form-label">Predikat / keterangan</label>
      <div class="rwk-predikat">${RWK_PREDIKAT.map((p) => `<button type="button" onclick="qs('ek-ket').value=this.textContent">${p}</button>`).join("")}</div>
      <textarea id="ek-ket" class="input" rows="2" placeholder="mis. Baik — aktif mengikuti latihan">${escapeHtml(ket)}</textarea></div>
    <button class="btn btn-accent" style="width:100%" onclick="simpanEkstrakurikulerWK('${row?.id || ""}')">💾 Simpan</button>`);
  if (!master.length) { const sel = qs("ek-pilih"); sel.value = "__lain"; }
};
// nama dari katalog dipakai bila guru memilih dari daftar (simpanEkstrakurikulerWK membaca #ek-nama)
const _rwkSimpanEkskulAsli = simpanEkstrakurikulerWK;
simpanEkstrakurikulerWK = async function (id) {
  const sel = qs("ek-pilih");
  if (sel && sel.value !== "__lain") { let inp = qs("ek-nama"); if (inp) inp.value = sel.value; }
  return _rwkSimpanEkskulAsli(id);
};

// ── Ekskul untuk banyak santri sekaligus ──
async function bukaEkskulMassal(prefix) {
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast("Pilih kelas dulu", "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  const [siswa, master] = await Promise.all([apiGetSiswaByKelas(kelasId), _rwkMaster()]);
  openModal(`<h3>👥 Isi ekskul untuk banyak santri</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px">Semester ${escapeHtml(semester)} ${escapeHtml(tahun)} · pilih kegiatan, centang santri, simpan sekali.</div>
    <div class="field"><label class="form-label">Kegiatan</label>${master.length
      ? `<select id="ekm-nama" class="input">${master.map((m) => `<option>${escapeHtml(m.nama_ekskul)}</option>`).join("")}</select>`
      : `<input id="ekm-nama" class="input" placeholder="Nama kegiatan (katalog di menu Kurikulum masih kosong)">`}</div>
    <div class="field"><label class="form-label">Predikat</label><div class="rwk-predikat">${RWK_PREDIKAT.map((p, i) => `<button type="button" class="${i === 1 ? "on" : ""}" onclick="qsa('.rwk-predikat button').forEach(b=>b.classList.remove('on'));this.classList.add('on');qs('ekm-ket').value=this.textContent">${p}</button>`).join("")}</div>
      <input id="ekm-ket" class="input" value="Baik"></div>
    <div class="field"><label class="form-label" style="display:flex;justify-content:space-between">Santri <a href="#" onclick="qsa('.ekm-s').forEach(c=>c.checked=!qsa('.ekm-s').every(x=>x.checked));return false;">centang/lepas semua</a></label>
      <div class="rwk-santri-cek">${siswa.map((s) => `<label><input type="checkbox" class="ekm-s" value="${s.id}" checked> ${escapeHtml(s.nama)}</label>`).join("")}</div></div>
    <button class="btn btn-accent" style="width:100%" id="ekm-ok">💾 Simpan untuk santri tercentang</button>`);
  qs("ekm-ok").onclick = async () => {
    const nama = qs("ekm-nama").value.trim(), ket = qs("ekm-ket").value.trim() || null;
    const ids = qsa(".ekm-s").filter((c) => c.checked).map((c) => c.value);
    if (!nama || !ids.length) { toast("Pilih kegiatan dan minimal satu santri", "err"); return; }
    const tb = qs("ekm-ok"); tb.disabled = true; tb.textContent = "Menyimpan…";
    try {
      const ada = await apiGetEkstrakurikulerKelas(ids, semester, tahun);
      let n = 0;
      for (const id of ids) {
        const lama = ada.find((e) => e.siswa_id === id && e.nama_ekstrakurikuler === nama);
        await apiSimpanEkstrakurikuler({ id: lama?.id || undefined, siswa_id: id, semester, tahun_ajaran: tahun, nama_ekstrakurikuler: nama, keterangan: ket }); n++;
      }
      toast(`🏃 ${nama} diisikan ke ${n} santri`, "ok"); closeModal();
      if (prefix === "rw") renderRaporWaliKelas(); else if (typeof onGantiKelasRapor === "function") onGantiKelasRapor(prefix);
    } catch (e) { toast("Gagal: " + e.message, "err"); tb.disabled = false; tb.textContent = "💾 Simpan untuk santri tercentang"; }
  };
}

// ── Pengaturan penilaian: bobot nilai akhir + POLA per mapel + KKM per mapel × kelas (Admin & Kepala Sekolah) ──
const _ppAngkaKelas = (k) => String(k?.nama_kelas || "").replace(/^\s*kelas\s+/i, "").trim();
const PP_K = { uh: "nhUh", tugas: "nhTugas", uts: "nhUts", uas: "nhUas", kehadiran: "njHadirB" };
// Kelompok bobot: [kode, judul, [awalan id, dengan UTS?, bagian, tempat simpan]]
const PP_G = [["njBSt", [["tu", 0, ["uh", "tugas", "uas", "kehadiran"]], ["du", 1, ["uh", "tugas", "uts", "uas", "kehadiran"]]]], ["njBTg", [["ts", 0, ["tugas", "uas", "kehadiran"]], ["td", 1, ["tugas", "uts", "uas", "kehadiran"]]]], ["njBUj", [["us", 0, ["uas", "kehadiran"]], ["ud", 1, ["uts", "uas", "kehadiran"]]]]];
const _ppSaran = (p) => ({ tu: BOBOT_STANDAR_BAWAAN.tanpa_uts, du: BOBOT_STANDAR_BAWAAN.dengan_uts, ts: BOBOT_TUGAS_BAWAAN.tanpa_uts, td: BOBOT_TUGAS_BAWAAN.dengan_uts, us: BOBOT_UJIAN_BAWAAN.tanpa_uts, ud: BOBOT_UJIAN_BAWAAN.dengan_uts })[p];
const _ppIsi = (kunci, id, isi, cls) => `<div class="nj-bi">${kunci.map((k) => `<label class="nj-k-${k}"><span>${t(PP_K[k])}</span><input ${id ? `id="pp-${id}-${k}"` : ""} data-k="${k}" type="number" inputmode="numeric" min="0" max="100" class="input ${cls}" value="${isi?.[k] ?? 0}" oninput="_ppTotalBaris(this)"></label>`).join("")}</div>`;
async function bukaPengaturanPenilaian(tabAwal) {
  if (!_rwkBolehAtur()) { toast(t("njBbHak"), "err"); return; }
  await ensureLookups();
  const cfg = STATE.pengaturan?.bobot_nilai || {}, E = escapeHtml;
  const us = cfg.ujian_saja || BOBOT_UJIAN_BAWAAN, ts = cfg.tugas_saja || BOBOT_TUGAS_BAWAAN;
  const B = { tu: cfg.tanpa_uts || BOBOT_STANDAR_BAWAAN.tanpa_uts, du: cfg.dengan_uts || BOBOT_STANDAR_BAWAAN.dengan_uts, us: us.tanpa_uts, ud: us.dengan_uts, ts: ts.tanpa_uts, td: ts.dengan_uts };
  const kkmKelas = cfg.kkm_kelas || {}, model = cfg.model_mapel || {}, angka = (k) => parseInt(String(k.nama_kelas).match(/\d+/)?.[0] || "99", 10);
  const kelas = (LOOKUP.kelas || []).slice().sort((a, c) => angka(a) - angka(c));
  const mapel = (LOOKUP.mapel || []).slice().sort((a, b2) => (a.masuk_diniyyah - b2.masuk_diniyyah) || a.nama_mapel.localeCompare(b2.nama_mapel, "id"));
  const jenis = (m) => `<small>${t(m.masuk_diniyyah ? "njDin" : "njUmum")}</small>`;
  const kartu = PP_G.map(([jdl, L]) => `<section class="bd-kt3"><h4>${t(jdl)}</h4>${L.map(([p, u, K]) => `<div class="nj-bb" data-p="${p}"><div class="nj-bb-h"><b>${t(u ? "njDenganU" : "njTanpaU")}</b><span class="bd-cp nj-tot" role="status"></span><button type="button" class="bd-tx" onclick="_ppPakaiSaran('${p}')">${t("njSaran")}</button></div><div class="nj-bar" aria-hidden="true">${K.map((k) => `<i class="nj-k-${k}"></i>`).join("")}</div>${_ppIsi(K, p, B[p], "pp-bobot")}</div>`).join("")}</section>`).join("");
  const barisPola = (m) => { const p = polaNilai(m.id).pola, bb = model[m.id]?.bobot || { uh: 20, tugas: 20, uts: 0, uas: 50, kehadiran: 10 };
    return `<div class="njp-pola ${p === "khusus" ? "khusus" : ""}" data-id="${m.id}"><div class="nj-po"><span><b>${E(m.nama_mapel)}</b>${jenis(m)}</span><select class="input" aria-label="${E(m.nama_mapel)}" onchange="this.closest('.njp-pola').classList.toggle('khusus',this.value==='khusus')">${Object.keys(POLA_NILAI).map((k) => `<option value="${k}" ${p === k ? "selected" : ""}>${t("njPo_" + k)}</option>`).join("")}</select></div>
      ${/[/(]/.test(m.nama_mapel) ? `<label class="nj-pis"><span>${t("njPisah")}</span><input class="input pp-sub" data-id="${m.id}" value="${E(subMapel(m.id).join(", "))}" placeholder="${t("njPisahPh")}"></label>` : ""}
      <div class="njp-khusus nj-bb"><div class="nj-bb-h"><span class="bd-cp nj-tot" role="status"></span></div><div class="nj-bar" aria-hidden="true">${Object.keys(PP_K).map((k) => `<i class="nj-k-${k}"></i>`).join("")}</div>${_ppIsi(Object.keys(PP_K), "", bb, "pp-kh")}</div></div>`; };
  const kls = (k) => E(_ppAngkaKelas(k)), kotak = (i) => `type="number" inputmode="numeric" min="0" max="100" data-kol="${i}"`;
  const kkm = `<div class="nj-kkm" data-aktif="0"><table class="nh-tb"><thead><tr><th class="nh-nm">${t("nhMapel")}</th><th data-kol="0">${t("njSemua")}</th>${kelas.map((k, i) => `<th data-kol="${i + 1}">${brT("njKlsN", kls(k))}</th>`).join("")}</tr></thead><tbody>${mapel.map((m) => { const kk = kkmKelas[m.id] || {}, u = m.kkm ?? 70;
    return `<tr><td class="nh-nm">${E(m.nama_mapel)}</td><td data-kol="0"><input ${kotak(0)} class="input pp-kkm" data-id="${m.id}" data-awal="${u}" value="${u}" aria-label="${E(m.nama_mapel)}" oninput="_ppKkmUmum(this)"></td>${kelas.map((k, i) => `<td data-kol="${i + 1}"><input ${kotak(i + 1)} class="input pp-kkm-k ${kk[k.id] != null ? "beda" : ""}" data-mapel="${m.id}" data-kelas="${k.id}" value="${kk[k.id] ?? ""}" placeholder="${u}" aria-label="${E(m.nama_mapel)}, ${brT("njKlsN", kls(k))}" oninput="this.classList.toggle('beda',this.value!=='')"></td>`).join("")}</tr>`; }).join("")}</tbody></table></div>`;
  const tab = tabAwal || "bobot", TB = [["bobot", "njTBobot"], ["pola", "njTPola"], ["kkm", "njTKkm"]];
  openModal(`<div class="bd nj" data-nj="bobot">${njKp("nota", t("njBbJ"), t("njBbK"), `<button type="button" class="nh-kaca" onclick="closeModal();setTimeout(bukaSusunanRapor,150)">${t("nhSus")}</button>`)}
    <div class="bd-pl nj-pl nj-tab njp-tab" data-gk-isi="#nj-bb-isi">${TB.map(([k, l]) => `<button type="button" data-t="${k}" aria-pressed="false" onclick="_ppTab('${k}')">${t(l)}</button>`).join("")}</div>
    <div id="nj-bb-isi">
      <div class="njp-panel" data-p="bobot"><p class="hr-ket">${t("njBbKet")}</p><div class="nj-3">${kartu}</div></div>
      <div class="njp-panel" data-p="pola"><div class="nj-alat"><p class="hr-ket">${t("njPoK")}</p><button type="button" class="btn btn-outline" onclick="_ppUsulPola()">${t("njPoSatu")}</button></div><div class="nj-pol">${mapel.map(barisPola).join("")}</div></div>
      <div class="njp-panel" data-p="kkm"><div class="nj-alat"><p class="hr-ket">${t("njKkmK")}</p><span class="nj-isik"><label for="pp-kol">${t("njIsiKol")}</label><select id="pp-kol" class="input" onchange="_ppKolom()"><option value="0">${t("njSemua")}</option>${kelas.map((k, i) => `<option value="${i + 1}">${brT("njKlsN", kls(k))}</option>`).join("")}</select><input id="pp-kkm-semua" type="number" inputmode="numeric" min="0" max="100" class="input" value="70" aria-label="${t("njTKkm")}"><button type="button" class="btn btn-outline" onclick="_ppIsiKolom()">${t("njTerap")}</button></span></div>${kkm}</div>
    </div>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="closeModal()">${t("njBatal")}</button><button type="button" class="btn btn-accent" id="pp-ok" onclick="_ppSimpan()">${t("njBbSimpan")}</button></div></div>`, { lebar: true });
  _ppTab(tab); _ppKolom(); qsa(".nj-bb").forEach(_ppJumlah);
}
async function _ppSimpan() {
  const cfg = STATE.pengaturan?.bobot_nilai || {}, g = (p) => Object.fromEntries(PP_G.flatMap((x) => x[1]).find((x) => x[0] === p)[2].map((k) => [k, Number(qs(`pp-${p}-${k}`)?.value) || 0]));
  const tuB = g("tu"), duB = g("du"), usB = { tanpa_uts: g("us"), dengan_uts: g("ud") }, tsB = { tanpa_uts: g("ts"), dengan_uts: g("td") };
  const jml = (o) => Object.values(o).reduce((a, x) => a + x, 0), salah = (el) => { el?.scrollIntoView({ block: "center" }); el?.querySelector("input")?.focus({ preventScroll: true }); };
  if ([tuB, duB, usB.tanpa_uts, usB.dengan_uts, tsB.tanpa_uts, tsB.dengan_uts].some((o) => jml(o) !== 100)) { _ppTab("bobot"); salah(document.querySelector('.njp-panel[data-p="bobot"] .nj-bb.salah')); toast(t("njBb100"), "err"); return; }
  // cara tiap mapel
  const modelBaru = {}; let salahKhusus = null;
  qsa(".njp-pola").forEach((el) => {
    const pola = el.querySelector("select").value || "otomatis", id = el.dataset.id;
    if (pola === "khusus") {
      const bb = {}; el.querySelectorAll(".pp-kh").forEach((i) => { bb[i.dataset.k] = Number(i.value) || 0; });
      if (jml(bb) !== 100) salahKhusus = salahKhusus || el;
      modelBaru[id] = { pola, bobot: bb };
    } else if (pola !== "otomatis" || _RE_SATU_NILAI.test(el.querySelector("b").textContent)) modelBaru[id] = { pola };
  });
  if (salahKhusus) { _ppTab("pola"); salah(salahKhusus.querySelector(".nj-bb")); toast(brT("njBbKh", salahKhusus.querySelector("b").textContent), "err"); return; }
  const tb = qs("pp-ok"); tb.disabled = true; tb.textContent = t("njMenyimpan");
  try {
    // KKM khusus per kelas (hanya yang diisi & berbeda dari KKM umum mapelnya)
    const kkmBaru = {};
    qsa(".pp-kkm-k").forEach((i) => { const v = i.value === "" ? null : Number(i.value); const umum = Number(document.querySelector(`.pp-kkm[data-id="${i.dataset.mapel}"]`)?.value);
      if (v != null && v >= 0 && v <= 100 && v !== umum) (kkmBaru[i.dataset.mapel] = kkmBaru[i.dataset.mapel] || {})[i.dataset.kelas] = v; });
    const subBaru = { ...(cfg.sub_mapel || {}) };
    qsa(".pp-sub").forEach((i) => { subBaru[i.dataset.id] = i.value.split(/[,;]/).map((s) => s.trim()).filter(Boolean); if (subBaru[i.dataset.id].length < 2) subBaru[i.dataset.id] = []; });
    const bobotBaru = { ...cfg, tanpa_uts: tuB, dengan_uts: duB, ujian_saja: usB, tugas_saja: tsB, model_mapel: modelBaru, kkm_kelas: kkmBaru, sub_mapel: subBaru };
    const upd = await apiSimpanPengaturanSekolah({ bobot_nilai: bobotBaru });
    STATE.pengaturan = { ...STATE.pengaturan, bobot_nilai: upd?.bobot_nilai || bobotBaru };
    for (const i of qsa(".pp-kkm")) {
      const v = Number(i.value); if (!(v >= 0 && v <= 100) || String(v) === i.dataset.awal) continue;
      unwrap(await supa.from("mapel").update({ kkm: v }).eq("id", i.dataset.id));
      const m = LOOKUP.mapel.find((x) => x.id === i.dataset.id); if (m) m.kkm = v;
    }
    toast(t("njBbOk"), "ok"); closeModal();
    if (STATE.currentPage === "input-nilai" && typeof renderInputNilai === "function") renderInputNilai();
    if (STATE.currentPage === "rapor") renderRaporWaliKelas();
  } catch (e) { toast(brT("njGagal", e.message), "err"); tb.disabled = false; tb.textContent = t("njBbSimpan"); }
}
function _ppTab(k) {
  qsa(".njp-tab button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === k));
  qsa(".njp-panel").forEach((p) => { p.hidden = p.dataset.p !== k; });
}
function _ppKkmUmum(i) { qsa(`.pp-kkm-k[data-mapel="${i.dataset.id}"]`).forEach((x) => { x.placeholder = i.value || 70; }); }
function _ppKolom() { document.querySelector(".nj-kkm").dataset.aktif = qs("pp-kol").value; const n = Number(qs("pp-kol").value); qsa(".nj-kkm [data-kol]").forEach((x) => x.classList.toggle("on", Number(x.dataset.kol) === n)); }
function _ppIsiKolom() { const n = qs("pp-kol").value, v = qs("pp-kkm-semua").value; qsa(`.nj-kkm input[data-kol="${n}"]`).forEach((i) => { i.value = v; i.dispatchEvent(new Event("input")); }); }
function _ppPakaiSaran(p) { const s = _ppSaran(p); Object.keys(s).forEach((k) => { const i = qs(`pp-${p}-${k}`); if (i) i.value = s[k]; }); _ppJumlah(document.querySelector(`.nj-bb[data-p="${p}"]`)); }
function _ppUsulPola() {
  let n = 0;
  qsa(".njp-pola").forEach((el) => { const s = el.querySelector("select"); if (_RE_SATU_NILAI.test(el.querySelector("b").textContent) && s.value !== "satu") { s.value = "satu"; s.dispatchEvent(new Event("change", { bubbles: true })); n++; } });
  toast(n ? brT("njPoSatuN", n) : t("njPoSatu0"), "ok");
}
const _ppTotalBaris = (i) => _ppJumlah(i.closest(".nj-bb"));
function _ppJumlah(w) {
  const I = [...w.querySelectorAll("input[data-k]")], n = I.reduce((a, x) => a + (Number(x.value) || 0), 0), el = w.querySelector(".nj-tot");
  I.forEach((x) => { const s = w.querySelector(`.nj-bar .nj-k-${x.dataset.k}`), v = Number(x.value) || 0; s.style.flexGrow = v; s.hidden = !v; });
  el.textContent = n === 100 ? t("njPas") : n < 100 ? brT("njKurangP", 100 - n) : brT("njLebihP", n - 100); el.className = `bd-cp nj-tot ${n === 100 ? "bd-ok" : "bd-no"}`; w.classList.toggle("salah", n !== 100);
}
// tombol lama "⚖️ Bobot" di Input Nilai diarahkan ke pengaturan gabungan ini
bukaModalBobotNilai = bukaPengaturanPenilaian;

// Nilai mapel sesuai URUTAN RAPOR (Susunan Rapor); mapel yang belum dinilai tetap tampil "Belum"
function _rwkBarisNilai(c, st, s) {
  const kkmDari = (id) => { const m = (LOOKUP.mapel || []).find((x) => x.id === id) || {}; return typeof kkmMapel === "function" ? kkmMapel(m, c.kelasId) : (m.kkm ?? 70); };
  const baris = (nama, v, kkm, cp) => `<tr><td>${escapeHtml(nama)}</td><td style="text-align:center">${kkm ?? "-"}</td><td style="text-align:center">${v == null ? '<span class="badge badge-gray">Belum</span>' : `<b class="${kkm != null && v < kkm ? "rwk-belum" : "rwk-tuntas"}">${v}</b>`}</td><td>${escapeHtml(cp || "-")}</td></tr>`;
  if (c.susunan && typeof rsBaris === "function") {
    const b = rsBaris(c.susunan, st.nilai, s.id), src = c.susunan.baris;
    const kk = (i) => { const id = String((src[i].src || [])[0] || "").split("::")[0]; return id ? kkmDari(id) : null; };
    const iu = src.map((x, i) => i).filter((i) => src[i].g !== "p"), ip = src.map((x, i) => i).filter((i) => src[i].g === "p");
    const tulis = (L, idx) => L.map((x, j) => x.manual ? _rwkBarisManual(c, s, x, idx[j], kk(idx[j])) : baris(x.nama, x.na != null && x.na > 0 ? x.na : null, kk(idx[j]), x.cp)).join("");
    return tulis(b.u, iu) + (b.p.length ? `<tr><td colspan="4" style="background:var(--surface-2,#F1F5F9);font-weight:700;font-size:12px">Muatan Pemberdayaan dan Keterampilan</td></tr>` + tulis(b.p, ip) : "");
  }
  const L = st.nilai.filter((n) => !n.mapel?.tanpa_guru).sort((a, b) => String(a.mapel?.nama_mapel).localeCompare(String(b.mapel?.nama_mapel), "id"));
  return L.map((n) => baris(n.mapel?.nama_mapel, hitungNilaiAkhir(n)?.nilaiAkhir ?? null, kkmDari(n.mapel_id), (typeof cpTampil === "function" ? cpTampil(n.capaian_pembelajaran) : n.capaian_pembelajaran))).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--text-secondary)">Belum ada nilai untuk semester ini.</td></tr>`;
}

// Baris rapor "✍️ Diisi Wali Kelas" (tanpa mapel; diatur di Susunan Rapor): wali kelas mengisi nilai & capaian di sini
function _rwkBarisManual(c, s, x, i, kkm) {
  const m = c.susunan.manual?.[s.id]?.[x.nama] || {}, id = `rsm-${i}-${s.id}`;
  return `<tr style="background:#FFFBEB"><td>${escapeHtml(x.nama)}<br><small style="color:#92400E">✍️ diisi wali kelas</small></td><td style="text-align:center">${kkm ?? "-"}</td>
    <td><input type="number" min="0" max="100" class="input" id="${id}-n" value="${m.n ?? ""}" style="width:70px;padding:4px${m.n ? "" : ";background:#FFF3B0"}"></td>
    <td style="display:flex;gap:4px"><input class="input" id="${id}-cp" value="${escapeHtml(m.cp || "")}" placeholder="Capaian" style="padding:4px;flex:1"><button class="btn btn-ghost btn-sm" title="Simpan" onclick="rwkSimpanManual('${s.id}',${i})">💾</button></td></tr>`;
}
async function rwkSimpanManual(siswaId, i) {
  const c = RAPOR_WK_CACHE, nama = c.susunan.baris[i]?.nama; if (!nama) return;
  const id = `rsm-${i}-${siswaId}`, n = qs(id + "-n").value, cp = qs(id + "-cp").value.trim();
  const row = { ...(c.susunan.manual?.[siswaId] || {}), [nama]: { n: n === "" ? null : Math.max(0, Math.min(100, Number(n))), cp } };
  try { c.susunan.manual = await _kvGabung(_rsKvManual(c.kelasId, c.semester, c.tahun), { [siswaId]: row }); toast("Nilai " + nama + " tersimpan", "ok"); _rwkGambar(); }
  catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
}
