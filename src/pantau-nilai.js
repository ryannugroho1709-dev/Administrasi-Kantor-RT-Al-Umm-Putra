// ============================================================
//  PANTAU KELENGKAPAN NILAI — Kepala Sekolah / Admin (semua kelas) & Wali Kelas (kelasnya)
//  Komponen WAJIB per mapel mengikuti Pola Penilaian di ⚖️ Bobot & KKM:
//    • Standar      : UH + Tugas + UAS          • UAS + Kehadiran : UAS
//    • Satu nilai   : salah satu nilai terisi    • Atur sendiri    : komponen yang berbobot (UH/Tugas/UTS/UAS)
//    • Otomatis     : mengikuti yang dipakai guru — ada UH: UH (+Tugas) + UAS · hanya Tugas: Tugas + UAS · hanya ujian: UAS
//  Mapel yang dipantau = mapel di Susunan Rapor kelas itu. Guru = pengampu di jadwal pelajaran.
// ============================================================
const PNL = { kelas: "", data: {}, buka: "" };
const _PNL_K = { uh: ["ulangan_harian", "UH"], tugas: ["tugas", "Tugas"], uts: ["uts", "UTS"], uas: ["uas", "UAS"] };
const _pnlBolehSemua = () => isAdmin() || (typeof isKepsek === "function" && isKepsek());

function _pnlWajib(mapelId, rowsMapel) {
  const p = typeof polaNilai === "function" ? polaNilai(mapelId) : { pola: "otomatis", pakai: {} };
  if (p.pola === "satu" || p.pola === "rata") return ["satu"];

  if (p.pola === "ujian") return ["uas"];
  if (p.pola === "tugas") return ["tugas", "uas"];
  if (p.pola === "standar") return ["uh", "tugas", "uas"];
  if (p.pola === "khusus") return ["uh", "tugas", "uts", "uas"].filter((k) => k === "uts" ? p.pakai.utsWajib : p.pakai[k]);
  const pakaiTugas = rowsMapel.some((r) => hitungTotalKomponen(r.tugas) > 0), pakaiUh = rowsMapel.some((r) => hitungTotalKomponen(r.ulangan_harian) > 0);
  if (!pakaiUh && pakaiTugas) return ["tugas", "uas"]; // guru memakai tugas, bukan ulangan harian
  if (!pakaiUh && !pakaiTugas && rowsMapel.some((r) => hitungTotalKomponen(r.uas) > 0)) return ["uas"]; // guru hanya mengadakan ujian
  return pakaiTugas ? ["uh", "tugas", "uas"] : ["uh", "uas"];
}
const _pnlAda = (r, k) => !!r && (k === "satu" ? ["ulangan_harian", "tugas", "uts", "uas"].some((x) => hitungTotalKomponen(r[x]) > 0) : hitungTotalKomponen(r[_PNL_K[k][0]]) > 0);

async function _pnlMuatKelas(kelasId, semester, tahun) {
  const kelas = LOOKUP.kelas.find((k) => k.id === kelasId); if (!kelas) return null;
  const [siswa, nilai, jadwal] = await Promise.all([
    apiGetSiswaByKelas(kelasId),
    supa.from("nilai_rapor").select("*").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun).then(unwrap),
    supa.from("jadwal_pelajaran").select("mapel_id,guru_id").eq("kelas_id", kelasId).then((r) => r.data || []).catch(() => []),
  ]);
  const sus = typeof rsSiapkan === "function" ? await rsSiapkan(kelas, nilai).catch(() => null) : null;
  let ids = sus ? [...new Set(sus.baris.flatMap((b) => (b.src || []).map((x) => String(x).split("::")[0])))] : [...new Set(nilai.map((n) => n.mapel_id))];
  // mapel diniyyah (rapor diniyyah) — sama dengan yang tampil di rapor diniyyah kelas ini
  const dipakai = new Set(jadwal.map((j) => j.mapel_id).filter(Boolean));
  const din = typeof _rcMapelDiniyyah === "function" ? _rcMapelDiniyyah(kelas, dipakai, nilai.map((n) => ({ ...n, kelas_id: kelasId })))
    : (LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah && (!dipakai.size || dipakai.has(m.id) || nilai.some((n) => n.mapel_id === m.id)));
  const dinIds = new Set(din.map((m) => m.id));
  ids = [...ids.filter((id) => !dinIds.has(id)), ...din.map((m) => m.id)];
  ids = ids.filter((id) => (LOOKUP.mapel || []).some((m) => m.id === id));
  const wali = guruWaliKelasDari(kelasId);
  const mapel = ids.map((id) => {
    const m = LOOKUP.mapel.find((x) => x.id === id), rows = nilai.filter((n) => n.mapel_id === id), wajib = _pnlWajib(id, rows);
    const guru = m.tanpa_guru ? (wali ? [wali.id] : []) : [...new Set(jadwal.filter((j) => j.mapel_id === id && j.guru_id).map((j) => j.guru_id))];
    const kkm = typeof kkmMapel === "function" ? kkmMapel(m, kelasId) : (m.kkm ?? 70);
    const per = siswa.map((s) => { const r = rows.find((n) => n.siswa_id === s.id); const kurang = wajib.filter((k) => !_pnlAda(r, k)); const na = r ? (hitungNilaiAkhir(r)?.nilaiAkhir || null) : null; return { s, kurang, r, na }; });
    const belum = {}; wajib.forEach((k) => { belum[k] = per.filter((x) => x.kurang.includes(k)).length; });
    const bawah = per.filter((x) => x.na > 0 && x.na < kkm);
    return { id, nama: m.nama_mapel, din: dinIds.has(id), tanpaGuru: !!m.tanpa_guru, wajib, guru, per, belum, kkm, bawah, lengkap: per.filter((x) => !x.kurang.length).length };
  });
  return { kelas, siswa, mapel };
}
const _pnlNamaGuru = (ids) => ids.map((g) => (LOOKUP.guruAll || []).find((x) => x.id === g)?.nama).filter(Boolean).join(", ") || "Guru belum diatur di jadwal";
const _pnlLabelK = (k) => k === "satu" ? "Nilai" : _PNL_K[k][1];

async function bukaPantauNilai(prefix) {
  await ensureLookups();
  const pilih = qs(prefix + "-kelas")?.value || "";
  const semester = qs(prefix + "-semester")?.value, tahun = qs(prefix + "-tahun")?.value;
  const semua = _pnlBolehSemua();
  const kelasSaya = (LOOKUP.kelas || []).filter((k) => semua || guruWaliKelasDari(k.id)?.id === STATE.guruId);
  if (!kelasSaya.length) { toast("Pemantauan ini untuk Kepala Sekolah, Admin, dan Wali Kelas", "err"); return; }
  PNL.semester = semester; PNL.tahun = tahun; PNL.kelasList = kelasSaya; PNL.buka = "";
  PNL.kelas = semua && !pilih ? "__semua" : kelasSaya.some((k) => k.id === pilih) ? pilih : kelasSaya[0].id;
  await _pnlMuat();
}
async function _pnlMuat() {
  openModal(`<h3>📋 Pantau Kelengkapan Nilai</h3><div style="padding:20px;text-align:center;color:var(--text-secondary)">⏳ Memeriksa nilai…</div>`, { lebar: true });
  try {
    const ids = PNL.kelas === "__semua" ? PNL.kelasList.map((k) => k.id) : [PNL.kelas];
    const hasil = await Promise.all(ids.map((id) => _pnlMuatKelas(id, PNL.semester, PNL.tahun)));
    PNL.data = {}; hasil.filter(Boolean).forEach((d) => { PNL.data[d.kelas.id] = d; });
    _pnlGambar();
  } catch (e) { console.error(e); toast("Gagal memeriksa nilai: " + (e.message || e), "err"); closeModal(); }
}
function _pnlGambar() {
  const e = escapeHtml, D = Object.values(PNL.data);
  const opsi = `${_pnlBolehSemua() ? `<option value="__semua" ${PNL.kelas === "__semua" ? "selected" : ""}>Semua Kelas</option>` : ""}${PNL.kelasList.map((k) => `<option value="${k.id}" ${PNL.kelas === k.id ? "selected" : ""}>${e(k.nama_kelas)}</option>`).join("")}`;
  const warna = (p) => p >= 100 ? "#15803D" : p >= 60 ? "#B45309" : "#B91C1C";
  const blokKelas = (d) => {
    const tot = d.mapel.length * d.siswa.length, ok = d.mapel.reduce((t, m) => t + m.lengkap, 0), p = tot ? Math.round((ok / tot) * 100) : 0;
    const baris = d.mapel.map((m) => { const pm = d.siswa.length ? Math.round((m.lengkap / d.siswa.length) * 100) : 0, kunci = d.kelas.id + "|" + m.id;
      return `<tr style="cursor:pointer" onclick="PNL.buka=PNL.buka==='${kunci}'?'':'${kunci}';_pnlGambar()"><td><b>${e(m.nama)}</b><br><small style="color:var(--text-secondary)">${e(_pnlNamaGuru(m.guru))}</small></td>
        <td style="font-size:11px">${m.wajib.map(_pnlLabelK).join(" + ")}</td>
        <td>${m.wajib.map((k) => m.belum[k] ? `<span class="badge badge-red" style="margin:1px">${_pnlLabelK(k)} belum ${m.belum[k]}</span>` : `<span class="badge badge-green" style="margin:1px">${_pnlLabelK(k)} ✓</span>`).join(" ")}</td>
        <td style="text-align:center;font-weight:800;color:${warna(pm)}">${m.lengkap}/${d.siswa.length}</td></tr>
        ${PNL.buka === kunci ? `<tr><td colspan="4" style="background:var(--surface-2,#F8FAFC)">${m.per.filter((x) => x.kurang.length).map((x) => `<div style="font-size:12px;padding:2px 0">⬜ ${e(x.s.nama)} — belum: <b>${x.kurang.map(_pnlLabelK).join(", ")}</b></div>`).join("") || '<div style="font-size:12px">Semua santri lengkap ✓</div>'}</td></tr>` : ""}`; }).join("");
    return `<div style="margin:10px 0 4px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b>${e(d.kelas.nama_kelas)}</b><span style="font-size:12px;color:${warna(p)};font-weight:800">${p}% lengkap</span>
      <span style="font-size:11.5px;color:var(--text-secondary)">${d.siswa.length} santri · ${d.mapel.filter((m) => m.lengkap < d.siswa.length).length} mapel belum lengkap</span>
      <button class="btn btn-sm btn-outline" style="margin-left:auto" onclick="pnlSalinWa('${d.kelas.id}')">📋 Salin Pengingat WA</button></div>
      <div style="overflow:auto"><table class="simple-table" style="width:100%;font-size:12px"><thead><tr><th style="text-align:left">Mapel · Guru</th><th>Wajib</th><th style="text-align:left">Yang Belum</th><th>Lengkap</th></tr></thead><tbody>${baris || '<tr><td colspan="4">Belum ada mapel di susunan rapor.</td></tr>'}</tbody></table></div>`;
  };
  openModal(`<h3>📋 Pantau Kelengkapan Nilai</h3>
    <div style="font-size:11.5px;color:var(--text-secondary);margin:-8px 0 8px">Semester ${e(PNL.semester || "")} ${e(PNL.tahun || "")} · komponen wajib mengikuti <b>Pola Penilaian</b> tiap mapel di ⚖️ Bobot &amp; KKM (Standar = UH + Tugas + UAS, UAS + Kehadiran = UAS saja, Otomatis = UH + UAS, ditambah Tugas bila guru memakai tugas). Ketuk mapel untuk melihat nama santri yang belum.</div>
    <select class="input" style="max-width:260px" onchange="PNL.kelas=this.value;PNL.buka='';_pnlMuat()">${opsi}</select>
    <div style="max-height:60vh;overflow:auto">${D.map(blokKelas).join("") || '<p>Tidak ada data.</p>'}</div>`, { lebar: true });
}
function pnlSalinWa(kelasId) {
  const d = PNL.data[kelasId]; if (!d) return;
  const per = {}; d.mapel.filter((m) => m.lengkap < d.siswa.length).forEach((m) => { const g = _pnlNamaGuru(m.guru); (per[g] = per[g] || []).push(`- ${m.nama}: ${m.wajib.filter((k) => m.belum[k]).map((k) => `${_pnlLabelK(k)} belum ${m.belum[k]} santri`).join(", ")}`); });
  const isi = Object.entries(per).map(([g, L]) => `*${g}*\n${L.join("\n")}`).join("\n\n");
  const teks = isi ? `*Pengingat Input Nilai ${d.kelas.nama_kelas}*\nSemester ${PNL.semester} ${PNL.tahun}\n\nAssalamu'alaikum. Berikut nilai yang belum lengkap:\n\n${isi}\n\nMohon dilengkapi di menu Input Nilai. Jazakumullahu khairan.` : `*${d.kelas.nama_kelas}*: semua nilai sudah lengkap.`;
  const t = typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
  navigator.clipboard.writeText(t).then(() => toast("Tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err"));
}
