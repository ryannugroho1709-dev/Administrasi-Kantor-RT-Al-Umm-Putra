// ============================================================
//  PENYESUAIAN NILAI (KATROL) — kolom khusus di LUAR bobot persentase.
//  • Nilai akhir dihitung seperti biasa (UH/Tugas/UTS/UAS/Kehadiran × bobot) = NILAI ASLI.
//  • Wali kelas / admin menambahkan "Penyesuaian" per mapel per santri SESUDAH perhitungan bobot,
//    jadi bobot yang sudah ditetapkan tidak berubah. Nilai rapor = nilai asli + penyesuaian (maks 100).
//  • Cara: Katrol Adil (urutan santri tetap, nilai tertinggi tetap, yang tuntas sejak awal tetap di atas),
//    Naik ke KKM, atau Isi Sendiri.
//  • Disimpan di kv "katrol:<tahun>:<semester>:<kelasId>" = { <mapelId>: { cara, g, oleh, t, s: { <siswaId>: { a: asli, d: tambahan } } } }
//    (digabung lewat _kvGabung, tidak menimpa mapel lain). Nilai asli guru mapel TIDAK diubah.
// ============================================================
const KTR = { c: {}, janji: null, pilih: null };

async function ktrMuat() {
  try {
    const r = await supa.from("kuliah_pengaturan").select("kunci,nilai").like("kunci", "katrol:%");
    if (!r.error) { const c = {}; (r.data || []).forEach((x) => { c[x.kunci] = x.nilai || {}; }); KTR.c = c; }
  } catch (e) { console.warn("Penyesuaian nilai tidak termuat", e); }
  return KTR.c;
}
const _knlKunci = (tahun, semester, kelasId) => `katrol:${tahun}:${semester}:${kelasId}`;
function ktrEntri(row) {
  if (!row || !row.siswa_id || !row.mapel_id || !row.kelas_id) return null;
  const m = KTR.c[_knlKunci(row.tahun_ajaran, row.semester, row.kelas_id)]?.[row.mapel_id];
  const x = m?.s?.[row.siswa_id];
  return x && Number(x.d) ? x : null;
}

// Nilai akhir rapor = nilai asli (bobot) + penyesuaian. Input Nilai guru memakai {_asli:true} → tetap nilai asli.
(function () {
  if (typeof hitungNilaiAkhir !== "function" || hitungNilaiAkhir._ktr) return;
  const asli = hitungNilaiAkhir;
  let dalam = 0;
  const baru = function (row) {
    dalam++;
    let h;
    try { h = asli(row); } finally { dalam--; }
    if (dalam > 0 || !h || !row || row._asli) return h; // panggilan dalam (mapel gabungan) tidak ditambah dua kali
    const k = ktrEntri(row);
    if (!k || !(h.nilaiAkhir > 0)) return h;
    const n = Math.min(100, Math.round((h.nilaiAkhir + Number(k.d)) * 10) / 10);
    return { ...h, nilaiAsli: h.nilaiAkhir, tambahan: Math.round((n - h.nilaiAkhir) * 10) / 10, nilaiAkhir: n };
  };
  baru._ktr = true;
  hitungNilaiAkhir = baru;
})();
function hitungNilaiAsli(row) { return row ? hitungNilaiAkhir({ ...row, _asli: true }) : null; }

// Halaman rapor menunggu data penyesuaian terbaru dulu
["renderRaporWaliKelas", "renderRaporUmum", "renderRaporDiniyyah", "eksporRaporKelas", "bukaCetakRapor", "bukaPeringkatKelas", "bukaNilaiTambahan"].forEach((nama) => {
  const f = window[nama];
  if (typeof f !== "function" || f._ktr) return;
  const w = async function () { await ktrMuat(); return f.apply(this, arguments); };
  w._ktr = true;
  window[nama] = w;
});
if (typeof supa !== "undefined") setTimeout(ktrMuat, 1500);

// ── Rumus ──────────────────────────────────────────────────
// Katrol Adil: di bawah KKM → KKM sampai KKM+g (urutan tetap); di atas KKM → KKM+g sampai nilai tertinggi
function ktrOlah(n, info, cara, g) {
  n = Number(n); const { min, max, kkm } = info;
  if (cara === "kkm") return Math.max(n, kkm);
  if (cara !== "adil" || min >= kkm) return n;
  g = Math.max(1, Number(g) || 3);
  if (n < kkm) return kkm + ((n - min) * g) / Math.max(1e-9, kkm - min);
  if (max <= kkm) return kkm + g;
  const atas = Math.max(max, kkm + g);
  return kkm + g + ((n - kkm) * (atas - (kkm + g))) / (max - kkm);
}

// ── Tampilan ───────────────────────────────────────────────
async function bukaKatrol(kelasId, semester, tahun) {
  openModal(`<div class="ktr"><h3>⚖️ Penyesuaian Nilai</h3><div class="ktr-muat">Memuat nilai kelas…</div></div>`, { lebar: 760 });
  try {
    const [siswa, rowsR] = await Promise.all([
      apiGetSiswaByKelas(kelasId),
      supa.from("nilai_rapor").select("*").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun),
      ktrMuat(),
    ]);
    if (rowsR.error) throw rowsR.error;
    const kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId);
    KTR.pilih = { kelasId, semester, tahun, kelas, siswa: siswa || [], rows: rowsR.data || [], mapelId: null, cara: "adil", g: 3, manual: {} };
    _knlGambar();
  } catch (e) {
    console.error(e);
    const el = document.querySelector(".ktr .ktr-muat"); if (el) el.textContent = "Gagal memuat: " + (e.message || e);
  }
}
function _knlDataMapel(mapelId) {
  const P = KTR.pilih, kkm = kkmMapel(mapelId, P.kelasId);
  const daftar = P.siswa.map((s) => {
    const row = P.rows.find((r) => r.siswa_id === s.id && r.mapel_id === mapelId);
    const a = row ? hitungNilaiAsli(row)?.nilaiAkhir : null;
    return { s, row, a: a > 0 ? a : null };
  });
  const ada = daftar.filter((x) => x.a != null).map((x) => x.a);
  return { kkm, daftar, info: { min: ada.length ? Math.min(...ada) : 0, max: ada.length ? Math.max(...ada) : 0, kkm } };
}
function _knlSimpanan(mapelId) {
  const P = KTR.pilih;
  return KTR.c[_knlKunci(P.tahun, P.semester, P.kelasId)]?.[mapelId] || null;
}
function _knlGambar() {
  const P = KTR.pilih, e = escapeHtml;
  const mapelIds = [...new Set(P.rows.map((r) => r.mapel_id))];
  const mapel = mapelIds.map((id) => {
    const m = (LOOKUP.mapel || []).find((x) => x.id === id), d = _knlDataMapel(id), bawah = d.daftar.filter((x) => x.a != null && x.a < d.kkm).length;
    return { id, nama: m?.nama_mapel || "-", bawah, kkm: d.kkm, sudah: !!_knlSimpanan(id) };
  }).filter((m) => m.nama !== "-").sort((a, b) => b.bawah - a.bawah || a.nama.localeCompare(b.nama, "id"));
  if (!P.mapelId) P.mapelId = (mapel.find((m) => m.bawah) || mapel[0])?.id || null;
  const chip = (m) => `<button class="ktr-mp ${m.id === P.mapelId ? "on" : ""}" onclick="_knlPilihMapel('${m.id}')"><b>${e(m.nama)}</b><span>${m.bawah ? `${m.bawah} di bawah KKM ${m.kkm}` : `semua tuntas (KKM ${m.kkm})`}</span>${m.sudah ? `<i>✓ Disesuaikan</i>` : ""}</button>`;
  const panel = document.querySelector(".ktr");
  if (!panel) return;
  panel.innerHTML = `<h3>⚖️ Penyesuaian Nilai</h3>
    <p class="ktr-sub">${e(P.kelas?.nama_kelas || "")} · Semester ${e(P.semester)} ${e(P.tahun)}</p>
    <div class="ktr-ket">Penyesuaian ditambahkan <b>sesudah</b> perhitungan bobot (UH, Tugas, UTS, UAS, Kehadiran), jadi persentase bobot tidak berubah. <b>Nilai asli tetap tersimpan</b> untuk evaluasi; yang masuk rapor = nilai asli + penyesuaian.</div>
    ${mapel.length ? `<div class="ktr-mps">${mapel.map(chip).join("")}</div><div id="ktr-isi"></div>` : `<div class="ktr-kosong">Belum ada nilai mapel di kelas ini.</div>`}`;
  if (mapel.length) _knlIsi();
}
function _knlPilihMapel(id) {
  const P = KTR.pilih; P.mapelId = id; P.manual = {};
  const ada = _knlSimpanan(id);
  P.cara = ada?.cara || "adil"; P.g = ada?.g || 3;
  if (ada?.cara === "manual") Object.entries(ada.s || {}).forEach(([sid, x]) => { P.manual[sid] = x.d; });
  document.querySelectorAll(".ktr-mp").forEach((b) => b.classList.toggle("on", b.getAttribute("onclick").includes(`'${id}'`)));
  _knlIsi();
}
function _knlHitung() {
  const P = KTR.pilih, d = _knlDataMapel(P.mapelId);
  const hasil = d.daftar.map((x) => {
    if (x.a == null) return { ...x, n: null, t: 0 };
    let n;
    if (P.cara === "manual") n = Math.min(100, x.a + (Number(P.manual[x.s.id]) || 0));
    else n = Math.min(100, Math.round(ktrOlah(x.a, d.info, P.cara, P.g)));
    n = Math.max(x.a, n); // penyesuaian tidak pernah menurunkan nilai
    return { ...x, n, t: Math.round((n - x.a) * 10) / 10 };
  });
  return { ...d, hasil };
}
function _knlIsi() {
  const P = KTR.pilih, e = escapeHtml, el = qs("ktr-isi"); if (!el || !P.mapelId) return;
  const { kkm, hasil, info } = _knlHitung(), ada = hasil.filter((x) => x.a != null);
  const lama = _knlSimpanan(P.mapelId);
  const berubah = lama ? ada.filter((x) => lama.s?.[x.s.id] && Math.abs(Number(lama.s[x.s.id].a) - x.a) >= 0.1).length : 0;
  const rata = (k) => ada.length ? (ada.reduce((s, x) => s + x[k], 0) / ada.length).toFixed(1) : "-";
  const naik = ada.filter((x) => x.t > 0).length, tuntasA = ada.filter((x) => x.a >= kkm).length, tuntasN = ada.filter((x) => x.n >= kkm).length;
  const cara = (k, l, ket) => `<label class="${P.cara === k ? "on" : ""}"><input type="radio" name="ktr-cara" value="${k}" ${P.cara === k ? "checked" : ""} onchange="KTR.pilih.cara=this.value;_knlIsi()"><b>${l}</b><span>${ket}</span></label>`;
  el.innerHTML = `
    <div class="ktr-cara">
      ${cara("adil", "⚖️ Katrol Adil", "Disarankan · urutan santri tetap, yang tuntas sejak awal tetap di atas")}
      ${cara("kkm", "⬆️ Naik ke KKM", "Yang di bawah KKM dibuat tepat KKM, lainnya tetap")}
      ${cara("manual", "✍️ Isi Sendiri", "Tambahan diisi per santri")}
    </div>
    ${P.cara === "adil" ? `<div class="ktr-g">Selisih penghargaan untuk yang tuntas sejak awal: <input class="input" inputmode="numeric" value="${P.g}" oninput="KTR.pilih.g=Math.max(1,Math.min(10,parseInt(this.value)||3));_knlTabel()"> poin <small>(yang dikatrol mendapat ${kkm}–${kkm + Number(P.g) - 1}; yang sudah tuntas mulai ${kkm + Number(P.g)})</small></div>` : ""}
    ${P.cara === "adil" && info.min >= kkm ? `<div class="ktr-info">Semua santri sudah tuntas, tidak ada yang perlu dikatrol.</div>` : ""}
    ${berubah ? `<div class="ktr-warn">⚠️ Nilai asli ${berubah} santri berubah sejak penyesuaian terakhir (mis. sesudah remedial). Periksa lalu simpan ulang.</div>` : ""}
    <div class="ktr-ring">
      <div><b>${tuntasA} → ${tuntasN}</b><span>Tuntas (dari ${ada.length})</span></div>
      <div><b>${naik}</b><span>Santri Disesuaikan</span></div>
      <div><b>${rata("a")} → ${rata("n")}</b><span>Rata-rata Kelas</span></div>
    </div>
    ${lama ? `<div class="ktr-riwayat">🕓 Terakhir disimpan ${lama.oleh ? `oleh <b>${e(lama.oleh)}</b> ` : ""}${lama.t ? new Date(lama.t).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""} · cara: ${{ adil: "Katrol Adil", kkm: "Naik ke KKM", manual: "Isi Sendiri" }[lama.cara] || lama.cara}</div>` : ""}
    ${hasil.some((x) => x.t > KTR_BESAR) ? `<div class="ktr-warn">⚠️ Ada santri yang naik lebih dari ${KTR_BESAR} poin (ditandai oranye). Nilai aslinya jauh di bawah KKM — pertimbangkan remedial lebih dulu.</div>` : ""}
    <div id="ktr-tabel"></div>
    <div class="ktr-tombol">
      ${lama ? `<button class="btn btn-outline" id="ktr-hapus" onclick="_knlHapus(this)">🗑️ Hapus Penyesuaian</button>` : "<span></span>"}
      <button class="btn btn-accent" id="ktr-simpan" onclick="_knlSimpan()">💾 Simpan Penyesuaian</button>
    </div>`;
  _knlTabel();
}
const KTR_BESAR = 15; // tambahan di atas ini ditandai untuk diperiksa
const _knlAngka = (v) => (v == null ? "" : Number.isInteger(v) ? String(v) : Number(v).toFixed(1));
function _knlTabel() {
  const P = KTR.pilih, e = escapeHtml, el = qs("ktr-tabel"); if (!el) return;
  const { kkm, hasil } = _knlHitung();
  const status = (x) => x.a == null ? "" : x.a >= kkm ? (x.t > 0 ? '<span class="ktr-st ok">Tuntas</span>' : '<span class="ktr-st ok">Tuntas</span>')
    : x.n >= kkm ? '<span class="ktr-st naik">Naik ke tuntas</span>' : '<span class="ktr-st bawah">Belum tuntas</span>';
  el.innerHTML = `<div class="ktr-bungkus"><table class="ktr-tb"><colgroup><col style="width:44px"><col><col style="width:96px"><col style="width:110px"><col style="width:96px"><col style="width:128px"></colgroup>
    <thead><tr><th class="c">No</th><th>Nama Santri</th><th class="c">Nilai Asli</th><th class="c">Penyesuaian</th><th class="c">Nilai Rapor</th><th class="c">Keterangan</th></tr></thead><tbody>
    ${hasil.map((x, i) => `<tr class="${x.a != null && x.a < kkm ? "bawah" : ""}"><td class="c no">${i + 1}</td><td class="nm">${e(x.s.nama)}</td>
      <td class="c asli">${x.a == null ? "<span class='ktr-abu'>–</span>" : _knlAngka(x.a)}</td>
      <td class="c">${x.a == null ? "" : P.cara === "manual" ? `<input class="input ktr-in" inputmode="decimal" value="${P.manual[x.s.id] ?? ""}" placeholder="0" oninput="KTR.pilih.manual['${x.s.id}']=parseFloat(String(this.value).replace(',','.'))||0;_knlTabelAngka()">` : x.t > 0 ? `<b class="plus ${x.t > KTR_BESAR ? "besar" : ""}" ${x.t > KTR_BESAR ? 'title="Tambahan besar — periksa kembali"' : ""}>+${_knlAngka(x.t)}</b>` : "<span class='ktr-abu'>0</span>"}</td>
      <td class="c rapor" data-n="${x.s.id}">${x.n == null ? "" : `<b>${_knlAngka(x.n)}</b>`}</td>
      <td class="c">${status(x)}</td></tr>`).join("")}
  </tbody></table></div>`;
}
function _knlTabelAngka() { // isi sendiri: perbarui kolom nilai rapor tanpa menggambar ulang input
  const { hasil } = _knlHitung();
  hasil.forEach((x) => { const td = document.querySelector(`.ktr-tb td[data-n="${x.s.id}"]`); if (td && x.n != null) td.innerHTML = `<b>${_knlAngka(x.n)}</b>`; });
}
function _knlBoleh(kelasId) { return (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek()) || (typeof guruWaliKelasDari === "function" && guruWaliKelasDari(kelasId)?.id === STATE.guruId); }
async function _knlSimpan() {
  if (!_knlBoleh(KTR.pilih.kelasId)) { toast("Penyesuaian nilai hanya boleh oleh wali kelas ini, Kepala Sekolah, atau Admin", "err"); return; }
  const P = KTR.pilih, tb = qs("ktr-simpan"), { hasil } = _knlHitung();
  const s = {}; hasil.forEach((x) => { if (x.a != null && x.t > 0) s[x.s.id] = { a: x.a, d: x.t }; });
  tb.disabled = true; tb.textContent = "⏳ Menyimpan…";
  try {
    const kunci = _knlKunci(P.tahun, P.semester, P.kelasId);
    const isi = { cara: P.cara, g: P.g, oleh: STATE.guruNama || "", t: new Date().toISOString(), s };
    // ganti seluruh data mapel ini: hapus dulu (null) lalu isi, agar santri yang tidak lagi disesuaikan ikut terhapus
    await _kvGabung(kunci, { [P.mapelId]: null });
    KTR.c[kunci] = await _kvGabung(kunci, { [P.mapelId]: isi });
    toast(`✅ Penyesuaian ${Object.keys(s).length} santri disimpan`, "ok");
    _knlGambar();
  } catch (e) { console.error(e); toast("Gagal menyimpan: " + (e.message || e), "err"); tb.disabled = false; tb.textContent = "💾 Simpan Penyesuaian"; }
}
async function _knlHapus(btn) {
  if (!_knlBoleh(KTR.pilih.kelasId)) { toast("Hanya wali kelas ini, Kepala Sekolah, atau Admin", "err"); return; }
  if (!btn.dataset.yakin) { btn.dataset.yakin = "1"; btn.textContent = "Ketuk sekali lagi untuk menghapus"; btn.classList.add("ktr-yakin"); return; }
  const P = KTR.pilih, kunci = _knlKunci(P.tahun, P.semester, P.kelasId);
  btn.disabled = true;
  try { KTR.c[kunci] = await _kvGabung(kunci, { [P.mapelId]: null }); toast("Penyesuaian dihapus; rapor kembali memakai nilai asli", "ok"); P.cara = "adil"; _knlGambar(); }
  catch (e) { toast("Gagal menghapus: " + (e.message || e), "err"); btn.disabled = false; }
}

// Tombol di halaman Rapor Wali Kelas (grup "Isi Data")
(function () {
  const amati = new MutationObserver(() => {
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Isi Data/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".ktr-btn")) return;
    const kelasId = qs("rw-kelas")?.value, semester = qs("rw-semester")?.value, tahun = qs("rw-tahun")?.value;
    if (!kelasId) return;
    const b = document.createElement("button");
    b.className = "ktr-btn"; b.textContent = "⚖️ Penyesuaian Nilai";
    b.onclick = () => bukaKatrol(qs("rw-kelas").value, qs("rw-semester").value, qs("rw-tahun").value);
    grup.appendChild(b);
  });
  document.addEventListener("DOMContentLoaded", () => amati.observe(document.body, { childList: true, subtree: true }));
  if (document.readyState !== "loading") amati.observe(document.body, { childList: true, subtree: true });
})();

(function () {
  const css = `
.ktr h3{margin:0}.ktr-sub{margin:2px 0 10px;color:var(--text-secondary);font-size:13px}
.ktr-ket{font-size:12.5px;line-height:1.55;background:rgba(5,150,105,.07);border:1px solid rgba(5,150,105,.2);border-radius:12px;padding:10px 12px;margin-bottom:12px}
.ktr-mps{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px}
.ktr-mp{flex:0 0 auto;text-align:left;border:1.5px solid var(--border-soft,#e2e8f0);background:var(--card-bg,#fff);border-radius:12px;padding:8px 12px;cursor:pointer;min-width:150px}
.ktr-mp b{display:block;font-size:13px}.ktr-mp span{font-size:11px;color:var(--text-secondary)}.ktr-mp i{display:block;font-style:normal;font-size:11px;color:#059669;font-weight:600}
.ktr-mp.on{border-color:#059669;background:rgba(5,150,105,.08)}
.ktr-cara{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}
.ktr-cara label{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:8px 10px;cursor:pointer}
.ktr-cara label.on{border-color:#059669;background:rgba(5,150,105,.08)}.ktr-cara input{display:none}
.ktr-cara b{display:block;font-size:13px}.ktr-cara span{font-size:11px;color:var(--text-secondary);line-height:1.35}
.ktr-g{font-size:12.5px;margin-bottom:10px}.ktr-g input{width:54px;display:inline-block;padding:4px 6px;text-align:center}.ktr-g small{color:var(--text-secondary)}
.ktr-info{font-size:12.5px;color:#059669;margin-bottom:8px}.ktr-warn{font-size:12.5px;background:#FEF3C7;border-radius:10px;padding:8px 10px;margin-bottom:8px;color:#92400E}
.ktr-ring{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.ktr-ring div{background:var(--bg-soft,#f8fafc);border-radius:12px;padding:8px;text-align:center}.ktr-ring b{display:block;font-size:16px}.ktr-ring span{font-size:11px;color:var(--text-secondary)}
.ktr-bungkus{border:1px solid var(--border-soft,#e2e8f0);border-radius:12px;overflow:auto;max-height:52vh}
.ktr-tb{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;table-layout:fixed;font-variant-numeric:tabular-nums}.ktr-tb th{position:sticky;top:0;z-index:1;background:var(--bg-soft,#f1f5f9);font-size:11.5px;font-weight:700;text-align:left;color:var(--text-secondary);padding:9px 10px;border-bottom:1px solid var(--border-soft,#e2e8f0)}
.ktr-tb .c{text-align:center}.ktr-tb td.nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ktr-tb td.no{color:var(--text-secondary)}.ktr-tb tbody tr:nth-child(even) td{background:rgba(148,163,184,.06)}
.ktr-st{display:inline-block;font-size:10.5px;font-weight:700;border-radius:99px;padding:2px 8px;white-space:nowrap}.ktr-st.ok{background:#DCFCE7;color:#166534}.ktr-st.naik{background:#DBEAFE;color:#1E40AF}.ktr-st.bawah{background:#FEE2E2;color:#B91C1C}
.ktr-tb .plus.besar{color:#C2410C;background:#FFEDD5;border-radius:6px;padding:1px 6px}.ktr-riwayat{font-size:11.5px;color:var(--text-secondary);margin:-2px 0 8px}
.ktr-tb td{padding:8px 10px;border-bottom:1px solid var(--border-soft,#f1f5f9);vertical-align:middle}.ktr-tb .ang{text-align:center;white-space:nowrap}
.ktr-tb tr.bawah td.asli{color:#DC2626;font-weight:700}.ktr-tb em{font-style:normal;font-size:10.5px;background:#FEE2E2;color:#B91C1C;border-radius:6px;padding:1px 5px}
.ktr-tb .plus{color:#059669}.ktr-abu{color:var(--text-secondary);font-size:12px}.ktr-in{width:70px;padding:4px 6px;text-align:center;margin:0 auto;display:block}
.ktr-tombol{display:flex;justify-content:space-between;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--border-soft,#e2e8f0)}
.ktr-yakin{border-color:#DC2626!important;color:#DC2626!important}.ktr-kosong,.ktr-muat{padding:20px;text-align:center;color:var(--text-secondary)}
@media(max-width:600px){.ktr-tb colgroup col:nth-child(6){width:0}.ktr-tb th:nth-child(6),.ktr-tb td:nth-child(6){display:none}.ktr-tb colgroup col:nth-child(3),.ktr-tb colgroup col:nth-child(4),.ktr-tb colgroup col:nth-child(5){width:74px}.ktr-cara{grid-template-columns:1fr}.ktr-ring b{font-size:14px}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

// ============================================================
//  NILAI MURNI — kumpulan nilai asli SEMUA mapel per kelas (sebelum penyesuaian),
//  berdampingan dengan nilai rapor. Ketuk nama santri → kartu per santri + cetak untuk orang tua.
// ============================================================
const NM = { d: null, lihat: "dua" };
async function bukaNilaiMurni(kelasId, semester, tahun) {
  openModal(`<div class="nm"><h3>📊 Nilai Murni</h3><div class="ktr-muat">Memuat nilai semua mapel…</div></div>`);
  try {
    const [siswa, rowsR] = await Promise.all([
      apiGetSiswaByKelas(kelasId),
      supa.from("nilai_rapor").select("*").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun),
      ktrMuat(),
    ]);
    if (rowsR.error) throw rowsR.error;
    const rows = rowsR.data || [], kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId);
    const mapel = [...new Set(rows.map((r) => r.mapel_id))].map((id) => (LOOKUP.mapel || []).find((m) => m.id === id)).filter(Boolean)
      .map((m) => ({ id: m.id, nama: m.nama_mapel, kkm: kkmMapel(m.id, kelasId) }))
      .filter((m) => rows.some((r) => r.mapel_id === m.id && hitungNilaiAsli(r)?.nilaiAkhir > 0))
      .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    const sel = {};
    (siswa || []).forEach((s) => mapel.forEach((m) => {
      const r = rows.find((x) => x.siswa_id === s.id && x.mapel_id === m.id); if (!r) return;
      const a = hitungNilaiAsli(r)?.nilaiAkhir, n = hitungNilaiAkhir(r)?.nilaiAkhir;
      if (a > 0) sel[s.id + "|" + m.id] = { a: Math.round(a), n: Math.round(n) };
    }));
    NM.d = { kelasId, semester, tahun, kelas, siswa: siswa || [], mapel, sel };
    _nmGambar();
  } catch (e) { console.error(e); const el = document.querySelector(".nm .ktr-muat"); if (el) el.textContent = "Gagal memuat: " + (e.message || e); }
}
const _nmSingkat = (n) => { let k = String(n).replace(/\(.*?\)/g, "").replace(/^Bahasa\s+/i, "B. ").replace(/^Pendidikan\s+/i, "Pend. ").replace(/Ilmu Pengetahuan Alam/i, "IPA").replace(/Ilmu Pengetahuan Sosial/i, "IPS").trim(); return k.length <= 14 ? k : k.slice(0, 13) + "."; };
function _nmGambar() {
  const D = NM.d, e = escapeHtml, el = document.querySelector(".nm"); if (!el) return;
  const dua = NM.lihat === "dua";
  const rata = (arr) => (arr.length ? (arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(1) : "-");
  const adaKatrol = Object.values(D.sel).some((x) => x.n !== x.a);
  const baris = D.siswa.map((s, i) => {
    const nil = D.mapel.map((m) => D.sel[s.id + "|" + m.id]).filter(Boolean);
    return `<tr><td class="nm-no">${i + 1}</td><td class="nm-nama"><a href="#" onclick="event.preventDefault();_nmSantri('${s.id}')">${e(s.nama)}</a></td>
      ${D.mapel.map((m) => { const x = D.sel[s.id + "|" + m.id]; if (!x) return `<td class="nm-c kosong">–</td>`;
        return `<td class="nm-c ${x.a < m.kkm ? "bawah" : ""}"><b>${x.a}</b>${dua && x.n !== x.a ? `<small>→ ${x.n}</small>` : ""}</td>`; }).join("")}
      <td class="nm-c rt"><b>${rata(nil.map((x) => x.a))}</b>${dua && adaKatrol ? `<small>→ ${rata(nil.map((x) => x.n))}</small>` : ""}</td>
      <td class="nm-c rt">${D.mapel.filter((m) => (D.sel[s.id + "|" + m.id]?.a ?? 999) < m.kkm).length || ""}</td></tr>`;
  }).join("");
  const kaki = `<tr class="nm-kaki"><td></td><td>Rata-rata Kelas</td>${D.mapel.map((m) => { const v = D.siswa.map((s) => D.sel[s.id + "|" + m.id]).filter(Boolean); return `<td class="nm-c"><b>${rata(v.map((x) => x.a))}</b></td>`; }).join("")}<td></td><td></td></tr>
    <tr class="nm-kaki"><td></td><td>Di Bawah KKM</td>${D.mapel.map((m) => { const n = D.siswa.filter((s) => (D.sel[s.id + "|" + m.id]?.a ?? 999) < m.kkm).length; return `<td class="nm-c ${n ? "bawah" : ""}">${n || "✓"}</td>`; }).join("")}<td></td><td></td></tr>`;
  el.innerHTML = `<h3>📊 Nilai Murni</h3>
    <p class="ktr-sub">${e(D.kelas?.nama_kelas || "")} · Semester ${e(D.semester)} ${e(D.tahun)} · ${D.siswa.length} santri · ${D.mapel.length} mapel</p>
    <div class="ktr-ket"><b>Nilai murni</b> = nilai asli hasil belajar santri (bobot UH, Tugas, UTS, UAS, Kehadiran) <b>sebelum</b> penyesuaian. Angka merah = di bawah KKM. ${adaKatrol ? "Angka kecil <b>→</b> = nilai rapor sesudah penyesuaian." : "Belum ada penyesuaian nilai di kelas ini."} Ketuk nama santri untuk kartu nilai dan cetak untuk orang tua.</div>
    <div class="nm-alat">${adaKatrol ? `<div class="ujt-tab" style="margin:0;flex:1"><button class="${dua ? "on" : ""}" onclick="NM.lihat='dua';_nmGambar()">Murni &amp; Rapor</button><button class="${!dua ? "on" : ""}" onclick="NM.lihat='murni';_nmGambar()">Murni Saja</button></div>` : "<span></span>"}
      <button class="btn btn-outline btn-sm" onclick="_nmCetak()">🖨️ Cetak Semua</button></div>
    <div class="nm-bungkus"><table class="nm-tb"><thead><tr><th>No</th><th class="nm-nama">Nama Santri</th>${D.mapel.map((m) => `<th title="${e(m.nama)} · KKM ${m.kkm}">${e(_nmSingkat(m.nama))}<small>KKM ${m.kkm}</small></th>`).join("")}<th>Rata-rata</th><th title="Jumlah mapel di bawah KKM">&lt;KKM</th></tr></thead>
    <tbody>${baris}${kaki}</tbody></table></div>`;
}
function _nmBarisSantri(sid) {
  const D = NM.d;
  return D.mapel.map((m) => ({ m, x: D.sel[sid + "|" + m.id] })).filter((o) => o.x);
}
function _nmSantri(sid) {
  const D = NM.d, e = escapeHtml, s = D.siswa.find((x) => x.id === sid), el = document.querySelector(".nm"); if (!s || !el) return;
  const L = _nmBarisSantri(sid), rata = (k) => (L.length ? (L.reduce((a, o) => a + o.x[k], 0) / L.length).toFixed(1) : "-");
  el.innerHTML = `<button class="btn btn-ghost btn-sm" onclick="_nmGambar()">‹ Kembali ke Semua Santri</button>
    <h3 style="margin-top:8px">${e(s.nama)}</h3><p class="ktr-sub">${e(D.kelas?.nama_kelas || "")} · Semester ${e(D.semester)} ${e(D.tahun)}</p>
    <div class="ktr-ring"><div><b>${rata("a")}</b><span>Rata-rata Nilai Murni</span></div><div><b>${rata("n")}</b><span>Rata-rata Nilai Rapor</span></div><div><b>${L.filter((o) => o.x.a < o.m.kkm).length}</b><span>Mapel Di Bawah KKM</span></div></div>
    <div class="ktr-bungkus"><table class="ktr-tb"><colgroup><col><col style="width:64px"><col style="width:120px"><col style="width:100px"><col style="width:96px"></colgroup><thead><tr><th>Mapel</th><th class="c">KKM</th><th class="c">Nilai Murni</th><th class="c">Penyesuaian</th><th class="c">Nilai Rapor</th></tr></thead><tbody>
    ${L.map((o) => `<tr class="${o.x.a < o.m.kkm ? "bawah" : ""}"><td>${e(o.m.nama)}</td><td class="ang">${o.m.kkm}</td><td class="ang asli">${o.x.a}</td><td class="ang">${o.x.n > o.x.a ? `<b class="plus">+${o.x.n - o.x.a}</b>` : "<span class='ktr-abu'>0</span>"}</td><td class="ang"><b>${o.x.n}</b></td></tr>`).join("")}
    </tbody></table></div>
    <div class="ktr-tombol"><span></span><button class="btn btn-accent" onclick="_nmCetak('${sid}')">🖨️ Cetak untuk Orang Tua</button></div>`;
  document.getElementById("modal-panel")?.scrollTo?.({ top: 0 });
}
// Cetak: semua santri (tabel kelas) atau satu santri (kartu untuk orang tua)
function _nmCetak(sid) {
  const D = NM.d, e = escapeHtml, lembaga = STATE.pengaturan?.nama_pkbm || "PKBM Al Umm Barabai";
  const kop = `<div class="kop"><b>${e(lembaga.toUpperCase())}</b><span>LAPORAN NILAI MURNI${sid ? " SANTRI" : ""}</span><small>${e(D.kelas?.nama_kelas || "")} · Semester ${e(D.semester)} · Tahun Ajaran ${e(D.tahun)}</small></div>`;
  let isi;
  if (sid) {
    const s = D.siswa.find((x) => x.id === sid), L = _nmBarisSantri(sid);
    isi = `<p>Nama Santri: <b>${e(s?.nama || "")}</b></p>
      <table><thead><tr><th>No</th><th>Mata Pelajaran</th><th>KKM</th><th>Nilai Murni</th><th>Penyesuaian</th><th>Nilai Rapor</th></tr></thead><tbody>
      ${L.map((o, i) => `<tr><td class="c">${i + 1}</td><td>${e(o.m.nama)}</td><td class="c">${o.m.kkm}</td><td class="c">${o.x.a}${o.x.a < o.m.kkm ? "*" : ""}</td><td class="c">${o.x.n > o.x.a ? "+" + (o.x.n - o.x.a) : "-"}</td><td class="c"><b>${o.x.n}</b></td></tr>`).join("")}
      </tbody></table>
      <p class="ket">Nilai murni adalah nilai asli hasil belajar ananda sebelum penyesuaian. Tanda * = di bawah KKM. Nilai rapor adalah nilai yang tercantum di rapor sesudah penyesuaian oleh sekolah.</p>`;
  } else {
    isi = `<table><thead><tr><th>No</th><th>Nama Santri</th>${D.mapel.map((m) => `<th>${e(_nmSingkat(m.nama))}</th>`).join("")}</tr></thead><tbody>
      ${D.siswa.map((s, i) => `<tr><td class="c">${i + 1}</td><td>${e(s.nama)}</td>${D.mapel.map((m) => { const x = D.sel[s.id + "|" + m.id]; return `<td class="c">${x ? x.a + (x.a < m.kkm ? "*" : "") : "-"}</td>`; }).join("")}</tr>`).join("")}
      </tbody></table><p class="ket">Nilai murni (sebelum penyesuaian). Tanda * = di bawah KKM.</p>`;
  }
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela baru (pop-up) untuk mencetak", "err"); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Nilai Murni</title><style>
    @page{size:A4 ${sid ? "portrait" : "landscape"};margin:14mm}body{font-family:"Segoe UI",Arial,sans-serif;color:#1F2328;font-size:10.5pt}
    .kop{text-align:center;border-bottom:3px double #1F5A3D;padding-bottom:8px;margin-bottom:12px}.kop b{display:block;color:#1F5A3D;letter-spacing:2px;font-size:13pt}.kop span{display:block;font-weight:700;color:#1B2A41;font-size:12pt;margin-top:2px}.kop small{color:#5B6470}
    table{width:100%;border-collapse:collapse}th,td{border:.6pt solid #8C9792;padding:4px 6px}th{background:#E3EAE6;font-size:9.5pt}tr:nth-child(even) td{background:#EEF1EF}.c{text-align:center}.ket{font-size:9pt;color:#5B6470;margin-top:8px}
  </style></head><body>${kop}${isi}<script>onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}
(function () {
  const amati = new MutationObserver(() => {
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Hasil/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".nm-btn")) return;
    const b = document.createElement("button");
    b.className = "nm-btn"; b.textContent = "📊 Nilai Murni";
    b.onclick = () => bukaNilaiMurni(qs("rw-kelas").value, qs("rw-semester").value, qs("rw-tahun").value);
    grup.querySelector("em").after(b);
  });
  const mulai = () => amati.observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== "loading") mulai(); else document.addEventListener("DOMContentLoaded", mulai);
  const st = document.createElement("style");
  st.textContent = `#modal-panel:has(.nm){max-width:min(1180px,96vw)}
.nm-alat{display:flex;gap:8px;align-items:center;margin-bottom:10px}
.nm-bungkus{overflow:auto;max-height:62vh;border:1px solid var(--border-soft,#e2e8f0);border-radius:12px}
.nm-tb{border-collapse:separate;border-spacing:0;font-size:12.5px;min-width:100%}
.nm-tb th{position:sticky;top:0;background:var(--bg-soft,#f1f5f9);z-index:2;padding:6px 8px;font-size:11px;white-space:nowrap;text-align:center;border-bottom:1px solid var(--border-soft,#e2e8f0)}
.nm-tb th small{display:block;font-weight:500;color:var(--text-secondary);font-size:10px}
.nm-tb td{padding:5px 8px;border-bottom:1px solid var(--border-soft,#f1f5f9)}
.nm-tb .nm-nama{position:sticky;left:0;background:var(--card-bg,#fff);z-index:1;text-align:left;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.nm-tb th.nm-nama{z-index:3;background:var(--bg-soft,#f1f5f9)}.nm-tb .nm-nama a{color:inherit;font-weight:600;text-decoration:none}.nm-tb .nm-nama a:hover{color:#059669}
.nm-c{text-align:center;white-space:nowrap}.nm-c small{display:block;font-size:10px;color:#059669;font-weight:700}.nm-c.bawah b,.nm-c.bawah{color:#DC2626}.nm-c.kosong{color:var(--text-secondary)}
.nm-c.rt{background:rgba(5,150,105,.05)}.nm-no{color:var(--text-secondary);text-align:center}
.nm-kaki td{background:var(--bg-soft,#f8fafc);font-weight:700;font-size:11.5px}`;
  document.head.appendChild(st);
})();
