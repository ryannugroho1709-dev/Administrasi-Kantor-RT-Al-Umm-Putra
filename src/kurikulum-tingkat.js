// ============================================================
//  MAPEL KHUSUS TINGKAT — mis. Biologi, Kimia, Fisika hanya di Kelas 10 (Kelas 11–12 tidak ada).
//  Disimpan di kv "kurikulum:tingkat" = { mapelId: ["10"] }  (kosong / tidak ada = semua kelas paketnya).
//  Dipakai: Susunan Rapor (rapor, cetak, Pantau Kelengkapan), Rapor Umum, CP Otomatis/Input Nilai tidak diubah.
// ============================================================
const KURT = { data: null };
// Bawaan sekolah bila belum pernah diatur: sains (Biologi/Kimia/Fisika, IPA) TIDAK ada di Kelas 11–12 (Kelas 7–10 tetap)
const KURT_BAWAAN = [[/^(biologi|kimia|fisika)$|biologi\s*\/\s*kimia|kimia\s*\/\s*fisika|biologi.*fisika|^ipa$|ilmu pengetahuan alam/i, ["11", "12"]]];
// label baris rapor bertema sains (IPA, Biologi, Kimia, Fisika) — dibuang di tingkat yang tidak punya mapel sains
const KURT_SAINS_LABEL = /^(ipa|ilmu pengetahuan alam|biologi|kimia|fisika)\b/i;
function ktSainsDilarang(namaKelas) {
  // tidak ada satu pun mapel sains yang berlaku di tingkat ini (aturan Kurikulum / bawaan 11–12)
  const t = ktTingkat(namaKelas); if (!t) return false;
  const sains = (LOOKUP.mapel || []).filter((m) => KURT_BAWAAN[0][0].test(String(m.nama_mapel || "").trim()));
  if (!sains.length) return KURT_BAWAAN[0][1].includes(t);
  return !sains.some((m) => { const a = ktAturan(m); return a ? a.includes(t) : !KURT_BAWAAN[0][1].includes(t); });
}
async function ktMuat(paksa) {
  if (KURT.data && !paksa) return KURT.data;
  try { KURT.data = (await _kvAmbil("kurikulum:tingkat", {})) || {}; } catch (e) { KURT.data = KURT.data || {}; }
  return KURT.data;
}
const ktTingkat = (namaKelas) => { const m = String(namaKelas || "").match(/\d+/); return m ? String(parseInt(m[0], 10)) : ""; };
function ktAturan(mapel) {
  const m = typeof mapel === "string" ? (LOOKUP.mapel || []).find((x) => x.id === mapel) : mapel; if (!m) return null;
  const d = KURT.data || {};
  if (Object.prototype.hasOwnProperty.call(d, m.id)) return Array.isArray(d[m.id]) && d[m.id].length ? d[m.id] : null;
  const b = KURT_BAWAAN.find(([re]) => re.test(String(m.nama_mapel || "").trim())); if (!b) return null;
  const semua = [...(m.paket_b ? ["7", "8", "9"] : []), ...(m.paket_c ? ["10", "11", "12"] : [])], boleh = semua.filter((t) => !b[1].includes(t));
  return boleh.length && boleh.length < semua.length ? boleh : null;
}
// true bila mapel berlaku di kelas ini
function mapelBerlakuDiKelas(mapel, namaKelas) {
  const a = ktAturan(mapel), t = ktTingkat(namaKelas);
  return !a || !t || a.includes(t);
}

// ── Terapkan ke Susunan Rapor (dipakai rapor wali kelas, cetak, Pantau Kelengkapan) ──
(function () {
  if (typeof rsSiapkan !== "function") return;
  const asli = rsSiapkan;
  rsSiapkan = async function (kelas) {
    await ktMuat();
    const ctx = await asli.apply(this, arguments);
    const nk = kelas?.nama_kelas; if (!ctx || !nk) return ctx;
    ctx.baris = ctx.baris.flatMap((b) => {
      const awal = b.src || [];
      if (!awal.filter((x) => x !== "manual").length) return KURT_SAINS_LABEL.test(String(b.nama || "")) && ktSainsDilarang(nk) ? [] : [b];
      const src = awal.filter((x) => x === "manual" || mapelBerlakuDiKelas(String(x).split("::")[0], nk));
      if (!src.some((x) => x !== "manual") && KURT_SAINS_LABEL.test(String(b.nama || "")) && ktSainsDilarang(nk)) return [];
      return src.length ? [src.length === awal.length ? b : { ...b, src }] : [];
    });
    return ctx;
  };
})();

if (typeof ensureLookups === "function") { const el = ensureLookups; ensureLookups = async function () { const r = await el.apply(this, arguments); ktMuat().catch(() => {}); return r; }; }

// ── Halaman Kurikulum: kartu pengaturan "Mapel Khusus Kelas Tertentu" ──
(function () {
  if (typeof renderKurikulum !== "function") return;
  const asli = renderKurikulum;
  renderKurikulum = async function () {
    await ktMuat(true);
    await asli.apply(this, arguments);
    _ktGambar();
  };
})();
function _ktGambar() {
  const wadah = qs("kurikulum-content"); if (!wadah) return;
  qs("kt-kartu")?.remove();
  const e = escapeHtml;
  const mapel = (LOOKUP.mapel || []).filter((m) => (m.masuk_umum || m.masuk_diniyyah) && (m.paket_b || m.paket_c)).sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel, "id"));
  const baris = mapel.map((m) => {
    const tingkat = [...(m.paket_b ? ["7", "8", "9"] : []), ...(m.paket_c ? ["10", "11", "12"] : [])];
    const a = ktAturan(m), bawaan = !Object.prototype.hasOwnProperty.call(KURT.data || {}, m.id) && a;
    return `<div class="kt-baris ${a ? "khusus" : ""}"><b>${e(m.nama_mapel)}</b>
      <span class="kt-chip">${tingkat.map((t) => `<button type="button" class="${!a || a.includes(t) ? "on" : ""}" onclick="ktUbah('${m.id}','${t}')">Kelas ${t}</button>`).join("")}</span>
      <small>${a ? `Hanya Kelas ${a.join(", ")}${bawaan ? " · aturan bawaan" : ""}` : "Semua kelas paketnya"}</small></div>`;
  }).join("");
  const d = document.createElement("div"); d.className = "card"; d.id = "kt-kartu"; d.style.marginTop = "12px";
  d.innerHTML = `<div style="font-weight:800;font-size:13px">🎓 Mapel per Tingkat Kelas</div>
    <div style="font-size:11px;color:var(--text-secondary);margin:4px 0 10px;line-height:1.55">Ketuk kelas untuk menyalakan/mematikan. Mapel yang dimatikan di suatu kelas <b>tidak muncul</b> di Susunan Rapor, rapor, dan Pantau Kelengkapan kelas itu. Contoh: Biologi, Kimia, Fisika hanya Kelas 10. Tersimpan otomatis.</div>
    <input class="input" placeholder="🔍 Cari mapel" oninput="const q=this.value.toLowerCase();document.querySelectorAll('.kt-baris').forEach(r=>r.style.display=r.querySelector('b').textContent.toLowerCase().includes(q)?'':'none')" style="margin-bottom:8px">
    <div class="kt-daftar">${baris || `<div style="color:var(--text-secondary);font-size:12px">Belum ada mapel dengan Paket B/C.</div>`}</div>`;
  wadah.appendChild(d);
}
async function ktUbah(mapelId, t) {
  if (typeof isAdmin === "function" && !isAdmin()) { toast("Hanya Admin yang bisa mengatur kurikulum", "err"); return; }
  const m = (LOOKUP.mapel || []).find((x) => x.id === mapelId); if (!m) return;
  const semua = [...(m.paket_b ? ["7", "8", "9"] : []), ...(m.paket_c ? ["10", "11", "12"] : [])];
  let a = ktAturan(m) || semua.slice();
  a = a.includes(t) ? a.filter((x) => x !== t) : [...a, t].sort((x, y) => x - y);
  if (!a.length) { toast("Minimal satu kelas — kalau mapel tidak dipakai sama sekali, hilangkan centang Paket-nya di tabel atas", "err"); return; }
  const nilai = a.length === semua.length ? [] : a; // [] = berlaku di semua kelas paketnya
  try {
    KURT.data = (await _kvGabung("kurikulum:tingkat", { [mapelId]: nilai })) || { ...(KURT.data || {}), [mapelId]: nilai };
    if (typeof RS !== "undefined" && RS.dipakai) RS.dipakai = {};
    _ktGambar(); toast(`${m.nama_mapel}: ${nilai.length ? "hanya Kelas " + nilai.join(", ") : "semua kelas"}`, "ok");
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
}
(function () {
  const st = document.createElement("style");
  st.textContent = `.kt-daftar{display:grid;gap:6px;max-height:420px;overflow:auto}
.kt-baris{display:grid;grid-template-columns:minmax(150px,1fr) auto minmax(140px,auto);gap:10px;align-items:center;padding:7px 10px;border:1px solid var(--border-soft,#e2e8f0);border-radius:10px;font-size:12.5px}
.kt-baris.khusus{border-color:#f59e0b;background:#fffbeb}.kt-baris small{color:var(--text-secondary);font-size:11px;text-align:right}
.kt-chip{display:flex;gap:4px;flex-wrap:wrap}.kt-chip button{border:1.5px solid #cbd5e1;background:#fff;color:#64748b;border-radius:99px;padding:3px 10px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;text-decoration:line-through}
.kt-chip button.on{background:#059669;border-color:#059669;color:#fff;text-decoration:none}
@media(max-width:640px){.kt-baris{grid-template-columns:1fr}.kt-baris small{text-align:left}}`;
  document.head.appendChild(st);
})();
