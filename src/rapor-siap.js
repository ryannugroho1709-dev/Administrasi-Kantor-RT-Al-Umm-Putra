// ============================================================
//  🖨️ KESIAPAN CETAK RAPOR — khusus Admin & Kepala Sekolah (tombol di Rapor Wali Kelas → Hasil)
//  Semua kelas sekaligus: Nilai (semua mapel di susunan rapor), Catatan, Catatan Arab, Ekskul.
//  100% → "✅ Siap Cetak" (langsung buat file rapor sekelas). Belum → daftar kekurangan + WA ke wali kelas.
// ============================================================
const RSP = { data: [], semester: "", tahun: "", muat: false };
const _rspBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek());

async function bukaKesiapanCetak() {
  if (!_rspBoleh()) { toast("Fitur ini khusus Admin dan Kepala Sekolah", "err"); return; }
  const akt = semesterAktifSekarang(), diatur = qs("rw-semester")?.dataset.diatur;
  RSP.semester = (diatur && qs("rw-semester").value) || akt.semester;
  RSP.tahun = (diatur && qs("rw-tahun").value) || akt.ta;
  openModal(`<div class="rsp"><div class="rsp-hero"><span>🖨️ Khusus Admin &amp; Kepala</span><h3>Kesiapan Cetak Rapor</h3><p>Semester ${escapeHtml(RSP.semester)} ${escapeHtml(RSP.tahun)}</p></div><div class="rsp-muat">⏳ Memeriksa kelengkapan semua kelas…</div></div>`, { lebar: true });
  await ensureLookups();
  const kelas = (LOOKUP.kelas || []).slice().sort((a, b) => (parseInt(a.nama_kelas.match(/\d+/)?.[0]) || 0) - (parseInt(b.nama_kelas.match(/\d+/)?.[0]) || 0));
  RSP.data = (await Promise.all(kelas.map((k) => _rspKelas(k).catch((e) => ({ kelas: k, galat: e.message || String(e) }))))).filter((x) => x && (x.galat || x.siswa.length));
  _rspGambar();
}
async function _rspKelas(k) {
  const d = await _pnlMuatKelas(k.id, RSP.semester, RSP.tahun); if (!d) return null;
  const ids = d.siswa.map((s) => s.id);
  const [cat, eks, dat] = ids.length ? await Promise.all([apiGetCatatanKelas(ids, RSP.semester, RSP.tahun).catch(() => []), apiGetEkstrakurikulerKelas(ids, RSP.semester, RSP.tahun).catch(() => []), supaSemua.from("siswa").select("id,nisn,alamat_asal").in("id", ids).then((r) => r.data || [], () => [])]) : [[], [], []];
  const n = d.siswa.length;
  const kurang = (f) => d.siswa.filter((s) => !f(s));
  const catBelum = kurang((s) => (cat.find((c) => c.siswa_id === s.id)?.catatan_wali_kelas || "").trim());
  const arBelum = kurang((s) => (cat.find((c) => c.siswa_id === s.id)?.catatan_wali_kelas_ar || "").trim());
  const eksBelum = kurang((s) => eks.some((x) => x.siswa_id === s.id));
  const datKurang = d.siswa.map((s) => { const x = dat.find((y) => y.id === s.id) || {}; const k = [!String(x.nisn || "").trim() && "NISN", !String(x.alamat_asal || "").trim() && "Alamat"].filter(Boolean); return k.length ? `${s.nama} (${k.join(", ")})` : null; }).filter(Boolean);
  const totNilai = d.mapel.length * n, okNilai = d.mapel.reduce((t, m) => t + m.lengkap, 0);
  const bagian = [
    { k: "Nilai", ok: okNilai, tot: totNilai, ket: d.mapel.filter((m) => m.lengkap < n).map((m) => `${m.nama} (${n - m.lengkap} santri)`) },
    { k: "Catatan", ok: n - catBelum.length, tot: n, ket: catBelum.map((s) => s.nama) },
    { k: "Catatan Arab", ok: n - arBelum.length, tot: n, ket: arBelum.map((s) => s.nama) },
    { k: "Ekskul", ok: n - eksBelum.length, tot: n, ket: eksBelum.map((s) => s.nama) },
    { k: "Data Santri", ok: n - datKurang.length, tot: n, ket: datKurang },
  ];
  const persen = (b) => (b.tot ? Math.floor((b.ok / b.tot) * 100) : 100);
  bagian.forEach((b) => (b.p = persen(b)));
  const total = Math.floor(bagian.reduce((t, b) => t + b.p, 0) / bagian.length);
  return { kelas: k, siswa: d.siswa, wali: guruWaliKelasDari(k.id), bagian, total, siap: bagian.every((b) => b.p === 100) };
}
function _rspGambar() {
  const el = document.querySelector(".rsp"); if (!el) return;
  const e = escapeHtml, D = RSP.data, siap = D.filter((x) => x.siap).length;
  const kartu = (x, i) => {
    if (x.galat) return `<div class="rsp-k"><b>${e(x.kelas.nama_kelas)}</b><p class="rsp-galat">Gagal memeriksa: ${e(x.galat)}</p></div>`;
    const bar = x.bagian.map((b) => `<div class="rsp-bar ${b.p === 100 ? "ok" : ""}"><span>${b.k}</span><i><em style="width:${b.p}%"></em></i><b>${b.p}%</b></div>`).join("");
    const kurang = x.bagian.filter((b) => b.p < 100).map((b) => `<li><b>${b.k}:</b> ${e(b.ket.slice(0, 6).join(", "))}${b.ket.length > 6 ? ` dan ${b.ket.length - 6} lainnya` : ""}</li>`).join("");
    return `<div class="rsp-k ${x.siap ? "siap" : ""}">
      <div class="rsp-k-atas"><div class="rsp-cincin" style="--p:${x.total}"><b>${x.total}%</b></div>
        <div class="rsp-k-nama"><b>${e(x.kelas.nama_kelas)}</b><small>Wali kelas: ${e(x.wali?.nama || "belum diatur")} · ${x.siswa.length} santri</small>
        ${x.siap ? `<span class="rsp-lencana ok">✅ Siap Cetak</span>` : `<span class="rsp-lencana">⏳ Belum Siap</span>`}</div></div>
      ${bar}
      ${kurang ? `<details class="rsp-kurang"><summary>Yang belum lengkap</summary><ul>${kurang}</ul></details>` : ""}
      <div class="rsp-aksi">${x.siap ? `<button class="btn btn-accent btn-sm" onclick="_rspCetak(${i},this)">🖨️ Buat File Rapor</button>` : `<button class="btn btn-sm rsp-wa" onclick="_rspWa(${i})">💬 WA Wali Kelas</button><button class="btn btn-outline btn-sm" onclick="_rspSalin(${i})">📋 Salin Pesan</button>`}</div>
    </div>`;
  };
  el.innerHTML = `<div class="rsp-hero"><span>🖨️ Khusus Admin &amp; Kepala</span><h3>Kesiapan Cetak Rapor</h3><p>Semester ${e(RSP.semester)} ${e(RSP.tahun)} · <b>${siap} dari ${D.length} kelas</b> siap dicetak</p>
      <div class="rsp-ring-besar"><i style="width:${D.length ? (siap / D.length) * 100 : 0}%"></i></div></div>
    <p class="rsp-ket">Siap cetak = <b>100%</b> pada kelima bagian: Nilai semua mapel di Susunan Rapor (sesuai Pola Penilaian), Catatan Wali Kelas, Catatan Arab, Ekskul, dan Data Santri (NISN &amp; Alamat) untuk setiap santri.</p>
    <div class="rsp-grid">${D.map(kartu).join("") || `<p>Tidak ada kelas.</p>`}</div>
    <div class="rsp-kaki"><button class="btn btn-outline btn-sm" onclick="bukaKesiapanCetak()">🔄 Periksa Ulang</button>${D.some((x) => !x.siap && !x.galat) ? `<button class="btn btn-outline btn-sm" onclick="_rspSalinSemua()">📋 Salin Ringkasan Semua Kelas</button>` : ""}</div>`;
}
function _rspPesan(x) {
  const L = x.bagian.filter((b) => b.p < 100).map((b) => `- ${b.k} (${b.p}%): ${b.ket.slice(0, 10).join(", ")}${b.ket.length > 10 ? ` dan ${b.ket.length - 10} lainnya` : ""}`).join("\n");
  const teks = `Assalamu'alaikum ${x.wali?.nama || "Ustadz/Ustadzah"},\n\nRapor *${x.kelas.nama_kelas}* semester ${RSP.semester} ${RSP.tahun} baru *${x.total}%* lengkap. Yang belum:\n${L}\n\nMohon dilengkapi di menu Fitur Rapor (Wali Kelas). Untuk nilai mapel, mohon diingatkan juga guru mapelnya. Untuk NISN/Alamat, ajukan lewat tombol Data Santri atau tanyakan ke wali santri. Jazakumullahu khairan.`;
  return typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
}
function _rspWa(i) {
  const x = RSP.data[i]; if (!x) return;
  const g = x.wali && (LOOKUP.guruAll || []).find((y) => y.id === x.wali.id), raw = g?.no_wa || x.wali?.no_wa;
  const nomor = raw ? (typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(raw) : String(raw).replace(/[^0-9]/g, "").replace(/^0/, "62")) : "";
  if (!nomor) { toast("Nomor WA wali kelas belum ada — pesan disalin, kirim manual", "err"); _rspSalin(i); return; }
  window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(_rspPesan(x))}`, "_blank");
}
function _rspSalin(i) { const x = RSP.data[i]; if (x) navigator.clipboard.writeText(_rspPesan(x)).then(() => toast("Pesan tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err")); }
function _rspSalinSemua() {
  const L = RSP.data.filter((x) => !x.galat).map((x) => `${x.siap ? "[SIAP]" : "[" + x.total + "%]"} ${x.kelas.nama_kelas} - ${x.wali?.nama || "-"}${x.siap ? "" : ": " + x.bagian.filter((b) => b.p < 100).map((b) => `${b.k} ${b.p}%`).join(", ")}`);
  const t = `*Kesiapan Cetak Rapor*\nSemester ${RSP.semester} ${RSP.tahun}\n\n${L.join("\n")}`;
  navigator.clipboard.writeText(typeof waAmanKomputer === "function" ? waAmanKomputer(t) : t).then(() => toast("Ringkasan tersalin", "ok"));
}
async function _rspCetak(i, btn) {
  const x = RSP.data[i]; if (!x) return;
  btn.disabled = true; btn.textContent = "⏳ Menyusun…";
  try { const n = await _rcEkspor("pkbm", x.kelas.id, RSP.semester, RSP.tahun, ""); toast(`🖨️ Rapor ${x.kelas.nama_kelas} (${n} santri) siap`, "ok"); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  btn.disabled = false; btn.textContent = "🖨️ Buat File Rapor";
}
// Tombol di grup "Hasil" Rapor Wali Kelas — hanya untuk Admin & Kepala
(function () {
  const amati = new MutationObserver(() => {
    if (!_rspBoleh()) return;
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Hasil/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".rsp-btn")) return;
    const b = document.createElement("button"); b.className = "rsp-btn"; b.textContent = "✅ Kesiapan Cetak"; b.onclick = bukaKesiapanCetak;
    grup.querySelector("em").after(b);
  });
  const mulai = () => amati.observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== "loading") mulai(); else document.addEventListener("DOMContentLoaded", mulai);
  const st = document.createElement("style");
  st.textContent = `#modal-panel:has(.rsp){max-width:min(1120px,96vw)}
.rsp-hero{background:linear-gradient(135deg,#0f766e,#065f46);color:#fff;border-radius:18px;padding:18px 20px;margin-bottom:12px}.rsp-hero span{font-size:11px;font-weight:800;background:rgba(255,255,255,.18);border-radius:99px;padding:3px 10px}
.rsp-hero h3{margin:8px 0 2px;font-size:21px;color:#fff}.rsp-hero p{margin:0;font-size:12.5px;opacity:.92}.rsp-ring-besar{height:8px;background:rgba(255,255,255,.22);border-radius:99px;margin-top:10px;overflow:hidden}.rsp-ring-besar i{display:block;height:100%;background:#a7f3d0}
.rsp-muat{padding:30px;text-align:center;color:var(--text-secondary)}.rsp-ket{font-size:12px;color:var(--text-secondary);margin:0 0 10px}
.rsp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.rsp-k{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:16px;padding:12px;background:var(--card-bg,#fff)}.rsp-k.siap{border-color:#10b981;background:linear-gradient(180deg,#ecfdf5,transparent 60%)}
.rsp-k-atas{display:flex;gap:10px;align-items:center;margin-bottom:8px}.rsp-k-nama b{display:block;font-size:15px}.rsp-k-nama small{display:block;font-size:11px;color:var(--text-secondary)}
.rsp-cincin{width:56px;height:56px;border-radius:50%;flex:none;display:grid;place-items:center;background:conic-gradient(#10b981 calc(var(--p)*1%),#e2e8f0 0);position:relative}.rsp-cincin::before{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--card-bg,#fff)}.rsp-cincin b{position:relative;font-size:13px}
.rsp-lencana{display:inline-block;margin-top:4px;font-size:11px;font-weight:800;border-radius:99px;padding:2px 9px;background:#fef3c7;color:#92400e}.rsp-lencana.ok{background:#d1fae5;color:#065f46}
.rsp-bar{display:grid;grid-template-columns:92px 1fr 40px;gap:8px;align-items:center;font-size:11.5px;margin:4px 0}.rsp-bar i{height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden}.rsp-bar em{display:block;height:100%;background:#f59e0b;border-radius:99px}.rsp-bar.ok em{background:#10b981}.rsp-bar b{text-align:right}
.rsp-kurang{margin-top:6px;font-size:11.5px}.rsp-kurang summary{cursor:pointer;font-weight:700;color:#b45309}.rsp-kurang ul{margin:6px 0 0;padding-left:18px;line-height:1.5}
.rsp-aksi{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.rsp-wa{background:#25d366!important;color:#fff!important;border:0!important}
.rsp-kaki{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.rsp-galat{color:#b91c1c;font-size:12px}`;
  document.head.appendChild(st);
})();
