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
    <div id="ktr-tabel"></div>
    <div class="ktr-tombol">
      ${lama ? `<button class="btn btn-outline" id="ktr-hapus" onclick="_knlHapus(this)">🗑️ Hapus Penyesuaian</button>` : "<span></span>"}
      <button class="btn btn-accent" id="ktr-simpan" onclick="_knlSimpan()">💾 Simpan Penyesuaian</button>
    </div>`;
  _knlTabel();
}
function _knlTabel() {
  const P = KTR.pilih, e = escapeHtml, el = qs("ktr-tabel"); if (!el) return;
  const { kkm, hasil } = _knlHitung();
  el.innerHTML = `<table class="ktr-tb"><thead><tr><th>No</th><th>Nama Santri</th><th>Nilai Asli</th><th>Penyesuaian</th><th>Nilai Rapor</th></tr></thead><tbody>
    ${hasil.map((x, i) => `<tr class="${x.a != null && x.a < kkm ? "bawah" : ""}"><td>${i + 1}</td><td>${e(x.s.nama)}</td>
      <td class="ang">${x.a == null ? "<span class='ktr-abu'>belum ada</span>" : `${x.a}${x.a < kkm ? " <em>di bawah KKM</em>" : ""}`}</td>
      <td class="ang">${x.a == null ? "" : P.cara === "manual" ? `<input class="input ktr-in" inputmode="decimal" value="${P.manual[x.s.id] ?? ""}" placeholder="0" oninput="KTR.pilih.manual['${x.s.id}']=parseFloat(String(this.value).replace(',','.'))||0;_knlTabelAngka()">` : x.t > 0 ? `<b class="plus">+${x.t}</b>` : "<span class='ktr-abu'>0</span>"}</td>
      <td class="ang" data-n="${x.s.id}">${x.n == null ? "" : `<b>${x.n}</b>`}</td></tr>`).join("")}
  </tbody></table>`;
}
function _knlTabelAngka() { // isi sendiri: perbarui kolom nilai rapor tanpa menggambar ulang input
  const { hasil } = _knlHitung();
  hasil.forEach((x) => { const td = document.querySelector(`.ktr-tb td[data-n="${x.s.id}"]`); if (td && x.n != null) td.innerHTML = `<b>${x.n}</b>`; });
}
async function _knlSimpan() {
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
.ktr-tb{width:100%;border-collapse:collapse;font-size:13px}.ktr-tb th{font-size:11.5px;text-align:left;color:var(--text-secondary);padding:6px;border-bottom:1px solid var(--border-soft,#e2e8f0)}
.ktr-tb td{padding:6px;border-bottom:1px solid var(--border-soft,#f1f5f9)}.ktr-tb .ang{text-align:center;white-space:nowrap}
.ktr-tb tr.bawah td:nth-child(3){color:#DC2626}.ktr-tb em{font-style:normal;font-size:10.5px;background:#FEE2E2;color:#B91C1C;border-radius:6px;padding:1px 5px}
.ktr-tb .plus{color:#059669}.ktr-abu{color:var(--text-secondary);font-size:12px}.ktr-in{width:64px;padding:3px 6px;text-align:center}
.ktr-tombol{display:flex;justify-content:space-between;gap:8px;margin-top:12px;position:sticky;bottom:0;background:var(--card-bg,#fff);padding:8px 0}
.ktr-yakin{border-color:#DC2626!important;color:#DC2626!important}.ktr-kosong,.ktr-muat{padding:20px;text-align:center;color:var(--text-secondary)}
@media(max-width:600px){.ktr-cara{grid-template-columns:1fr}.ktr-ring b{font-size:14px}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
