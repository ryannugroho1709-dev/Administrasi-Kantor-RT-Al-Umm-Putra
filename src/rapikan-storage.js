// ============================================================
//  RAPIKAN PENYIMPANAN (Admin) — Pengaturan Ruang → ☁️ Arsip Drive → kartu "🧹 Rapikan Penyimpanan Supabase"
//  Kuota Storage gratis Supabase 1 GB. Isi bucket "foto" (Des 2026 ±404 MB) kebanyakan berkas lama yang
//  sudah tidak dirujuk data mana pun (foto santri/guru yang sudah diganti, logo terunggah 5×, dll).
//   1. 🔍 Periksa   : daftar semua berkas + cocokkan nama berkas dengan isi tabel yang menyimpan tautan.
//   2. ☁️ Cadangkan & hapus yang tidak dipakai : salin UTUH (mutu asli) ke Drive "Arsip PKBM/99 Cadangan Supabase/…",
//      baru dihapus dari Supabase. Gagal mencadangkan → TIDAK dihapus.
//   3. 📚 PDF Modul Ajar lama → Drive "11 Modul Ajar/<ruang>", tautan modul diganti /buku/<id> (seperti unggahan baru).
//   4. 🗜️ Rampingkan foto besar yang masih dipakai: foto ASLI disimpan utuh dulu di Drive "99 Cadangan Supabase/
//      Foto Asli/…" (nama santri/guru di nama berkas, untuk cetak), salinan di aplikasi jadi JPEG lebar 1200 px mutu 0,92
//      (tetap tajam; pas foto 3×4 cetak 300 dpi hanya butuh ±360 px). Logo → PNG 600 px.
//   5. ↩️ Kembalikan: setiap berkas yang dipindah/dirampingkan dicatat di kuliah_pengaturan "bosp:rapikan-storage"
//      (ruang "*") → { jalur: { j: hapus|modul|ramping, d: idDrive, m: mime, b: ukuran, t, n: nama, ul: urlLama, i: [idModul] } }.
//      Tombol Kembalikan mengambil berkas dari Drive (aksi "lihat" skrip Arsip) lalu menaruhnya lagi di alamat semula.
//  Pengaman: hanya folder tertentu; berkas < 3 hari dilewati; bila satu tabel rujukan gagal dibaca → berhenti.
// ============================================================
const RPS = { daftar: null, jalan: false, henti: false };
(function () {
  const s = document.createElement("style");
  s.textContent = `
  #rs-kartu .rs-judul{display:flex;gap:10px;align-items:center}
  #rs-kartu .rs-ikon{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;background:rgba(255,255,255,.2);flex-shrink:0}
  #rs-kartu .rs-ikon.kecil{width:36px;height:36px;font-size:17px;background:rgba(var(--accent-rgb),.14)}
  #rs-kartu .rs-kecil{font-size:12px;color:var(--text-secondary)}
  #rs-kartu .rs-hero{display:flex;gap:12px;align-items:center;padding:14px;border-radius:16px;color:#fff;background:linear-gradient(135deg,var(--accent2),var(--accent));box-shadow:0 6px 18px rgba(var(--accent-rgb),.3);animation:fadeInUp .35s ease both}
  #rs-kartu .rs-hero .rs-kecil{color:rgba(255,255,255,.85)}
  #rs-kartu .rs-besar{font-size:24px;font-weight:800;line-height:1.2}
  #rs-kartu .rs-besar small{font-size:13px;font-weight:600;opacity:.8}
  #rs-kartu .rs-tabel-bungkus{overflow-x:auto;margin:12px 0}
  #rs-kartu .rs-tabel{width:100%;border-collapse:collapse;font-size:13px}
  #rs-kartu .rs-tabel th,#rs-kartu .rs-tabel td{padding:7px 8px;border-bottom:1px solid var(--border-soft);text-align:left;color:var(--text-primary)}
  #rs-kartu .rs-tabel th{font-size:11.5px;color:var(--text-secondary);font-weight:700}
  #rs-kartu .rs-tabel td:first-child{white-space:nowrap}
  #rs-kartu .rs-ang{text-align:right!important;white-space:nowrap;font-variant-numeric:tabular-nums}
  #rs-kartu .rs-chip{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700}
  #rs-kartu .rs-chip.merah{background:rgba(220,38,38,.1);color:#dc2626;border:1px solid rgba(220,38,38,.18)}
  #rs-kartu .rs-chip.hijau{background:rgba(5,150,105,.1);color:#059669}
  #rs-kartu .rs-aksi{display:grid;gap:8px}
  #rs-kartu .rs-btn{display:grid;grid-template-columns:34px 1fr;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;width:100%;padding:10px 12px;border-radius:14px;cursor:pointer;font:inherit;transition:transform .15s,box-shadow .15s}
  #rs-kartu .rs-btn span{grid-row:1/3;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px}
  #rs-kartu .rs-btn b{font-size:13.5px}
  #rs-kartu .rs-btn small{font-size:11.5px;opacity:.8}
  #rs-kartu .rs-btn:not([disabled]):active{transform:scale(.97)}
  #rs-kartu .rs-btn[disabled]{opacity:.45;cursor:not-allowed}
  #rs-kartu .rs-btn.hijau{background:rgba(5,150,105,.1);color:#059669;border:1px solid rgba(5,150,105,.18)}
  #rs-kartu .rs-btn.hijau span{background:rgba(5,150,105,.18)}
  #rs-kartu .rs-btn.merah{background:rgba(220,38,38,.08);color:#dc2626;border:1px solid rgba(220,38,38,.18)}
  #rs-kartu .rs-btn.merah span{background:rgba(220,38,38,.16)}
  #rs-kartu .rs-btn.ungu{background:rgba(124,58,237,.08);color:#7c3aed;border:1px solid rgba(124,58,237,.18)}
  #rs-kartu .rs-btn.ungu span{background:rgba(124,58,237,.16)}
  #rs-kartu .rs-btn.biru{background:rgba(59,130,246,.08);color:#2563eb;border:1px solid rgba(59,130,246,.18)}
  #rs-kartu .rs-btn.biru span{background:rgba(59,130,246,.16)}
  #rs-kartu .rs-btn.kuning{background:rgba(217,119,6,.08);color:#b45309;border:1px solid rgba(217,119,6,.2)}
  #rs-kartu .rs-btn.kuning span{background:rgba(217,119,6,.16)}
  #rs-kartu .rs-rinci{margin-top:10px;font-size:12.5px}
  #rs-kartu .rs-rinci summary{cursor:pointer;color:var(--accent);font-weight:600}
  #rs-kartu .rs-daftar{max-height:240px;overflow:auto;margin-top:6px}
  #rs-kartu .rs-daftar div{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed var(--border-soft);word-break:break-all}
  #rs-kartu .rs-daftar span{white-space:nowrap;color:var(--text-secondary)}
  #rs-kartu .rs-daftar button{white-space:nowrap;flex-shrink:0;align-self:center}
  #rs-kartu .rs-proses{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--text-secondary)}
  #rs-kartu .rs-putar{width:16px;height:16px;border-radius:50%;border:2px solid rgba(var(--accent-rgb),.25);border-top-color:var(--accent);animation:rsPutar .8s linear infinite}
  @keyframes rsPutar{to{transform:rotate(360deg)}}
  #rs-kartu .rs-galat{color:#dc2626;font-size:13px}
  #rs-kartu .rs-prog{margin-top:12px;padding:12px;border-radius:14px;background:rgba(var(--accent-rgb),.06);border:1px solid rgba(var(--accent-rgb),.14)}
  #rs-kartu .rs-prog-kepala{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px}
  #rs-kartu .rs-bar{height:8px;border-radius:999px;background:rgba(var(--accent-rgb),.12);overflow:hidden;margin-bottom:6px}
  #rs-kartu .rs-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent2),var(--accent));transition:width .3s}`;
  document.head.appendChild(s);
})();
Object.assign(RPS, { nama: {}, riwayat: null, terakhir: [] });
const RPS_KUNCI = "bosp:rapikan-storage";
const RPS_FOLDER_HAPUS = ["siswa", "guru", "logo", "kaldik-latar", "modul-ajar", "soal-ujian"];
const RPS_TABEL = ["siswa", "guru", "kuliah_pengaturan", "modul_ajar", "kop_soal", "ujian_bank", "kuliah_modul", "silabus",
  "kaldik_item", "kas_transaksi", "bop_laporan_foto", "bop_realisasi", "pengaturan_rapor", "bel_sekolah_item", "cp_atp", "ruang"];
const RPS_KOLOM_SEKOLAH = "logo_kiri_url,logo_kanan_url,kaldik_latar_url,ttd_bendahara_url";
const RPS_JENIS = { hapus: ["☁️", "Dicadangkan & dihapus"], modul: ["📚", "PDF Modul Ajar ke Drive"], ramping: ["🗜️", "Foto dirampingkan"] };
const _rpsMB = (b) => (b / 1048576).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " MB";
const _rpsN = (n) => Number(n || 0).toLocaleString("id-ID");
const _rpsE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _rpsPublik = (p) => `${window.SUPABASE_URL}/storage/v1/object/public/foto/${p.split("/").map(encodeURIComponent).join("/")}`;
const _rpsDasar = (p) => p.split("/").pop().replace(/\.[^.]+$/, "");
const _rpsGambar = (p) => /\.(jpe?g|png|webp|jfif|heic|bmp)$/i.test(p);
const _rpsTgl = (t) => new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

async function _rpsDaftarFolder(awal, hasil) {
  for (let off = 0; ; off += 1000) {
    const { data, error } = await supa.storage.from("foto").list(awal, { limit: 1000, offset: off, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error("Daftar berkas gagal (" + (awal || "/") + "): " + error.message);
    for (const x of data || []) {
      const jalur = (awal ? awal + "/" : "") + x.name;
      if (!x.id) await _rpsDaftarFolder(jalur, hasil);
      else hasil.push({ jalur, ukuran: (x.metadata && x.metadata.size) || 0, mime: (x.metadata && x.metadata.mimetype) || "", dibuat: x.created_at || x.updated_at || null });
    }
    if (!data || data.length < 1000) break;
  }
  return hasil;
}
// Isi tabel-tabel yang menyimpan tautan berkas → satu teks besar untuk dicocokkan (+ nama pemilik foto)
async function _rpsKorpus(lapor) {
  const K = window.SUPABASE_ANON_KEY, U = window.SUPABASE_URL, teks = [];
  const ambil = async (tabel, kolom, ruang) => {
    for (let off = 0; ; off += 1000) {
      const r = await fetch(`${U}/rest/v1/${tabel}?select=${kolom}`, { headers: { apikey: K, Authorization: "Bearer " + K, "x-ruang": ruang, Range: `${off}-${off + 999}` } });
      if (!r.ok) throw new Error(`Tabel ${tabel} tidak terbaca (${r.status}). Pemeriksaan dihentikan supaya tidak ada berkas terpakai yang ikut terhapus.`);
      const j = await r.json(); teks.push(JSON.stringify(j));
      if ((tabel === "siswa" || tabel === "guru") && Array.isArray(j)) j.forEach((x) => { if (x.foto_url && x.nama) RPS.nama[_rpsDasar(String(x.foto_url).split("?")[0])] = x.nama; });
      if (!Array.isArray(j) || j.length < 1000) break;
    }
  };
  for (let i = 0; i < RPS_TABEL.length; i++) { lapor(`Membaca rujukan ${i + 1}/${RPS_TABEL.length + 1}: ${RPS_TABEL[i]}…`); await ambil(RPS_TABEL[i], RPS_TABEL[i] === "siswa" ? "nama,foto_url" : "*", "*"); }
  lapor("Membaca rujukan: pengaturan sekolah…");
  for (const r of ["*", "Pa", "Pi", "A", "Pg"]) await ambil("pengaturan_sekolah", RPS_KOLOM_SEKOLAH, r);
  return teks.join("\n").replace(/\\/g, "");
}

// ── Catatan pemindahan (untuk ↩️ Kembalikan) ──
async function _rpsMuatRiwayat() {
  const { data, error } = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", RPS_KUNCI).eq("ruang_id", "*").maybeSingle();
  if (error) throw new Error("Catatan pemindahan tidak terbaca: " + error.message);
  RPS.riwayat = (data && data.nilai) || {};
  return RPS.riwayat;
}
async function _rpsCatat(jalur, isi) {
  await _bspGabungUmum(RPS_KUNCI, { [jalur]: isi });
  if (RPS.riwayat) { if (isi === null) delete RPS.riwayat[jalur]; else RPS.riwayat[jalur] = isi; }
}

async function rsPeriksa() {
  if (RPS.jalan) return;
  const out = qs("rs-hasil"); if (!out) return;
  const lapor = (t) => { out.innerHTML = `<div class="rs-proses"><span class="rs-putar"></span>${_rpsE(t)}</div>`; };
  RPS.jalan = true;
  try {
    lapor("Mendaftar berkas di Storage…");
    const semua = await _rpsDaftarFolder("", []);
    const korpus = await _rpsKorpus(lapor);
    try { await _rpsMuatRiwayat(); } catch (e) { RPS.riwayat = RPS.riwayat || {}; }
    const batasBaru = Date.now() - 3 * 864e5;
    semua.forEach((f) => {
      const atas = f.jalur.split("/")[0];
      f.atas = atas;
      f.dipakai = korpus.indexOf(_rpsDasar(f.jalur)) >= 0;
      f.baru = f.dibuat && new Date(f.dibuat).getTime() > batasBaru;
      f.bolehHapus = RPS_FOLDER_HAPUS.includes(atas) && !f.dipakai && !f.baru;
      f.modulPdf = f.dipakai && /^modul-ajar\/file\/.+\.pdf$/i.test(f.jalur);
      f.besar = f.dipakai && _rpsGambar(f.jalur) && f.ukuran > 300 * 1024 && /^(siswa|guru|logo|modul-ajar\/cover)\//.test(f.jalur) && !(RPS.riwayat && RPS.riwayat[f.jalur]);
    });
    RPS.daftar = semua; rsGambar();
  } catch (e) { out.innerHTML = `<div class="rs-galat">❌ ${_rpsE(e.message)}</div>`; }
  finally { RPS.jalan = false; }
}

function rsGambar() {
  const out = qs("rs-hasil"); if (!out || !RPS.daftar) return;
  const D = RPS.daftar, jml = (a) => a.reduce((s, f) => s + f.ukuran, 0);
  const hapus = D.filter((f) => f.bolehHapus), modul = D.filter((f) => f.modulPdf), besar = D.filter((f) => f.besar);
  const perFolder = {};
  D.forEach((f) => { const p = (perFolder[f.atas] ||= { n: 0, b: 0, yn: 0, yb: 0 }); p.n++; p.b += f.ukuran; if (f.bolehHapus) { p.yn++; p.yb += f.ukuran; } });
  const baris = Object.entries(perFolder).sort((a, b) => b[1].b - a[1].b).map(([k, p]) =>
    `<tr><td>📁 ${_rpsE(k)}</td><td class="rs-ang">${_rpsN(p.n)}</td><td class="rs-ang">${_rpsMB(p.b)}</td><td class="rs-ang">${p.yn ? `<span class="rs-chip merah">${_rpsN(p.yn)} · ${_rpsMB(p.yb)}</span>` : `<span class="rs-chip hijau">—</span>`}</td></tr>`).join("");
  const kira = jml(hapus) + jml(modul) + jml(besar) * 0.7;
  const nRiw = Object.keys(RPS.riwayat || {}).length;
  out.innerHTML = `
    <div class="rs-hero"><span class="rs-ikon">💾</span><div><div class="rs-kecil">Isi Storage sekarang</div><div class="rs-besar">${_rpsMB(jml(D))} <small>dari 1 GB</small></div>
      <div class="rs-kecil">${_rpsN(D.length)} berkas · bisa dihemat ±${_rpsMB(kira)}</div></div></div>
    <div class="rs-tabel-bungkus"><table class="rs-tabel"><thead><tr><th>Folder</th><th>Berkas</th><th>Ukuran</th><th>Tidak dipakai</th></tr></thead><tbody>${baris}</tbody></table></div>
    <div class="rs-aksi">
      <button class="rs-btn merah" ${hapus.length ? "" : "disabled"} onclick="rsCadangkanHapus()"><span>☁️</span><b>Cadangkan ke Drive &amp; hapus yang tidak dipakai</b><small>${_rpsN(hapus.length)} berkas · ${_rpsMB(jml(hapus))} · disalin utuh, mutu asli</small></button>
      <button class="rs-btn ungu" ${modul.length ? "" : "disabled"} onclick="rsPindahModul()"><span>📚</span><b>Pindahkan PDF Modul Ajar lama ke Drive</b><small>${_rpsN(modul.length)} berkas · ${_rpsMB(jml(modul))}</small></button>
      <button class="rs-btn biru" ${besar.length ? "" : "disabled"} onclick="rsPerkecil()"><span>🗜️</span><b>Rampingkan foto besar (foto asli disimpan utuh di Drive)</b><small>${_rpsN(besar.length)} berkas · ${_rpsMB(jml(besar))} · di aplikasi tetap tajam (1200 px)</small></button>
      <button class="rs-btn kuning" onclick="rsBukaRiwayat()"><span>↩️</span><b>Riwayat &amp; Kembalikan</b><small>${nRiw ? `${_rpsN(nRiw)} berkas bisa dikembalikan ke tempat semula` : "Belum ada berkas yang dipindah"}</small></button>
    </div>
    <details class="rs-rinci"><summary>Lihat daftar berkas yang tidak dipakai (${_rpsN(hapus.length)})</summary>
      <div class="rs-daftar">${hapus.sort((a, b) => b.ukuran - a.ukuran).map((f) => `<div><a href="${_rpsPublik(f.jalur)}" target="_blank" rel="noopener">${_rpsE(f.jalur)}</a><span>${_rpsMB(f.ukuran)}</span></div>`).join("") || "<i>Tidak ada</i>"}</div></details>
    <p class="rg-ket">“Tidak dipakai” = nama berkasnya tidak ditemukan di data santri, guru, pengaturan, modul ajar, soal, kaldik, kas, BOP, dan rapor. Berkas di bawah 3 hari dan folder kas/BOP/kop soal tidak disentuh. Semua berkas disalin utuh dulu ke Drive <b>Arsip PKBM › 99 Cadangan Supabase</b>; bila penyalinan gagal, berkas tidak dihapus. Salah pencet? Buka <b>↩️ Riwayat &amp; Kembalikan</b>.</p>
    <div id="rs-progres"></div><div id="rs-riwayat"></div>`;
}

function _rpsProgres(judul, i, n, ok, gagal, urungkan) {
  const el = qs("rs-progres"); if (!el) return;
  const pct = n ? Math.round((i / n) * 100) : 100;
  el.innerHTML = `<div class="rs-prog"><div class="rs-prog-kepala"><b>${_rpsE(judul)}</b><span>${_rpsN(i)} / ${_rpsN(n)}</span></div>
    <div class="rs-bar"><i style="width:${pct}%"></i></div>
    <div class="rs-kecil">✅ ${_rpsN(ok)} berhasil${gagal.length ? ` · ❌ ${_rpsN(gagal.length)} gagal` : ""}${RPS.jalan ? ` · <button class="btn btn-ghost btn-sm" onclick="RPS.henti=true">⏹ Hentikan</button>` : ""}</div>
    ${urungkan && ok ? `<button class="rs-btn kuning" style="margin-top:8px" onclick="rsUrungkanTerakhir()"><span>↩️</span><b>Batalkan yang barusan</b><small>${_rpsN(RPS.terakhir.length)} berkas dikembalikan ke tempat semula</small></button>` : ""}
    ${gagal.length ? `<details class="rs-rinci"><summary>Rincian gagal</summary><div class="rs-daftar">${gagal.slice(0, 50).map((g) => `<div>${_rpsE(g)}</div>`).join("")}</div></details>` : ""}</div>`;
}
// Mencadangkan = mengunduh dari Supabase, jadi memakai kuota Egress (5 GB per bulan). Sekali jalan paling banyak 100 MB; sisanya dilanjutkan hari lain.
const RPS_MAKS = 100 * 1048576;
function _rpsJatah(daftar) {
  let n = 0; const L = daftar.filter((f) => { if (n && n + f.ukuran > RPS_MAKS) return false; n += f.ukuran; return true; });
  if (L.length < daftar.length) toast(`Demi kuota unduhan Supabase, sekali jalan paling banyak 100 MB: ${L.length} dari ${daftar.length} berkas. Sisanya lanjutkan besok.`);
  return L;
}
async function _rpsUnduh(jalur) {
  const r = await fetch(_rpsPublik(jalur) + "?t=" + Date.now());
  if (!r.ok) throw new Error("unduh " + r.status);
  const b = await r.blob();
  return new File([b], jalur.split("/").pop(), { type: b.type || "application/octet-stream" });
}
async function _rpsSiap() {
  if (RPS.jalan) return false;
  if (!(typeof rgBisaPengaturan === "function" && rgBisaPengaturan())) { toast("Hanya Admin", "err"); return false; }
  if (!(await arsipMuat())) { toast("Arsip Drive belum tersambung", "err"); return false; }
  if (!(await _arsipToken())) { toast("Masuk akun admin dulu supaya bisa mengunggah ke Drive", "err"); return false; }
  if (!RPS.riwayat) { try { await _rpsMuatRiwayat(); } catch (e) { toast(e.message, "err"); return false; } }
  return true;
}
// Salin berkas UTUH (mutu asli, tanpa dikecilkan) ke Drive → { id, nama }
async function _rpsCadangkan(f, folderDrive, sudahUnduh) {
  if (f.ukuran > 25 * 1024 * 1024) throw new Error("lebih dari 25 MB, dilewati");
  const file = sudahUnduh || (await _rpsUnduh(f.jalur)); // berkas yang sudah diunduh tidak diunduh lagi (hemat kuota)
  const bag = f.jalur.split("/"), namaBerkas = bag.pop();
  const pemilik = RPS.nama[_rpsDasar(f.jalur)];
  const nama = (pemilik ? String(pemilik).replace(/[\\/:*?"<>|#%]+/g, "-").trim() + " - " : "") + namaBerkas;
  const h = await arsipUnggah(file, { jalur: [...folderDrive, ...bag], nama, ket: "Cadangan utuh dari Supabase Storage: foto/" + f.jalur, asli: true });
  if (!h || !h.id) throw new Error("Drive tidak mengembalikan id berkas");
  return { h, file, pemilik };
}

async function rsCadangkanHapus() {
  if (!(await _rpsSiap())) return;
  const L = _rpsJatah(RPS.daftar.filter((f) => f.bolehHapus));
  if (!confirm(`Cadangkan ${L.length} berkas (${_rpsMB(L.reduce((s, f) => s + f.ukuran, 0))}) UTUH ke Drive "Arsip PKBM/99 Cadangan Supabase", lalu hapus dari Supabase?\n\nBerkas yang gagal dicadangkan tidak dihapus. Bisa dikembalikan lewat ↩️ Riwayat & Kembalikan.`)) return;
  RPS.jalan = true; RPS.henti = false; RPS.terakhir = [];
  let ok = 0; const gagal = [];
  for (let i = 0; i < L.length && !RPS.henti; i++) {
    const f = L[i]; _rpsProgres("☁️ Mencadangkan & menghapus", i, L.length, ok, gagal);
    try {
      const { h, file, pemilik } = await _rpsCadangkan(f, ["99 Cadangan Supabase"]);
      await _rpsCatat(f.jalur, { j: "hapus", d: h.id, m: file.type || f.mime, b: f.ukuran, t: Date.now(), n: pemilik || "" });
      const bag = f.jalur.split("/");
      const ikut = /^(siswa|guru)\//.test(f.jalur) ? [`kecil360/${bag[0]}/${_rpsDasar(f.jalur)}.jpg`, `kecil/${bag[0]}/${_rpsDasar(f.jalur)}.jpg`] : [];
      const { error } = await supa.storage.from("foto").remove([f.jalur, ...ikut]);
      if (error) { await _rpsCatat(f.jalur, null).catch(() => {}); throw new Error("hapus: " + error.message); }
      f.terhapus = true; RPS.terakhir.push(f.jalur); ok++;
    } catch (e) { gagal.push(f.jalur + " — " + e.message); }
  }
  RPS.jalan = false; _rpsProgres("☁️ Selesai mencadangkan & menghapus", L.length, L.length, ok, gagal, true);
  RPS.daftar = RPS.daftar.filter((f) => !f.terhapus);
  toast(`${_rpsN(ok)} berkas dipindah ke Drive${gagal.length ? `, ${_rpsN(gagal.length)} gagal` : ""}`, gagal.length ? "err" : "ok");
}

async function rsPindahModul() {
  if (!(await _rpsSiap())) return;
  const L = _rpsJatah(RPS.daftar.filter((f) => f.modulPdf));
  if (!confirm(`Pindahkan ${L.length} PDF Modul Ajar (${_rpsMB(L.reduce((s, f) => s + f.ukuran, 0))}) ke Drive "11 Modul Ajar"? Tautan modul diganti otomatis, lalu salinan di Supabase dihapus. Bisa dikembalikan lewat ↩️ Riwayat & Kembalikan.`)) return;
  RPS.jalan = true; RPS.henti = false; RPS.terakhir = [];
  let ok = 0; const gagal = [];
  for (let i = 0; i < L.length && !RPS.henti; i++) {
    const f = L[i]; _rpsProgres("📚 Memindahkan PDF Modul Ajar", i, L.length, ok, gagal);
    try {
      const dasar = _rpsDasar(f.jalur);
      const { data: baris, error: e1 } = await supaSemua.from("modul_ajar").select("id,file_url,file_nama,ruang_id").like("file_url", `%${dasar}%`);
      if (e1) throw new Error(e1.message);
      if (!baris || !baris.length) throw new Error("baris modul tidak ditemukan, dilewati");
      const r0 = baris[0];
      const ruang = typeof rgNamaPendek === "function" ? rgNamaPendek(r0.ruang_id) : (r0.ruang_id || "Umum");
      const file = await _rpsUnduh(f.jalur);
      const nama = /\.pdf$/i.test(r0.file_nama || "") ? r0.file_nama : f.jalur.split("/").pop();
      const h = await arsipUnggah(new File([file], nama, { type: "application/pdf" }), { jalur: ["11 Modul Ajar", ruang], nama, ket: "Buku Modul Ajar (dipindah dari Supabase)", asli: true });
      if (!h || !h.id) throw new Error("Drive tidak mengembalikan id berkas");
      const baru = `/buku/${h.id}/${encodeURIComponent(h.nama || nama)}`;
      await _rpsCatat(f.jalur, { j: "modul", d: h.id, m: "application/pdf", b: f.ukuran, t: Date.now(), n: nama, ul: r0.file_url, i: baris.map((b) => b.id) });
      for (const b of baris) {
        const { data: up, error: e2 } = await supaSemua.from("modul_ajar").update({ file_url: baru }).eq("id", b.id).select("id");
        if (e2 || !up || !up.length) {
          for (const c of baris) await supaSemua.from("modul_ajar").update({ file_url: r0.file_url }).eq("id", c.id);
          await _rpsCatat(f.jalur, null).catch(() => {});
          throw new Error("tautan modul gagal diganti" + (e2 ? ": " + e2.message : "") + " — dikembalikan, berkas Supabase tidak dihapus");
        }
      }
      const { error: e3 } = await supa.storage.from("foto").remove([f.jalur]);
      if (e3) throw new Error("hapus salinan lama: " + e3.message + " (tautan sudah ke Drive)");
      f.terhapus = true; RPS.terakhir.push(f.jalur); ok++;
    } catch (e) { gagal.push(f.jalur + " — " + e.message); }
  }
  RPS.jalan = false; _rpsProgres("📚 Selesai memindahkan PDF Modul Ajar", L.length, L.length, ok, gagal, true);
  RPS.daftar = RPS.daftar.filter((f) => !f.terhapus);
  if (typeof MODUL_AJAR_BUKU_CACHE !== "undefined") try { MODUL_AJAR_BUKU_CACHE.length = 0; } catch (e) {}
  toast(`${_rpsN(ok)} PDF Modul Ajar dipindah ke Drive${gagal.length ? `, ${_rpsN(gagal.length)} gagal` : ""}`, gagal.length ? "err" : "ok");
}

// Foto → JPEG lebar maks 1200 px mutu 0,92 (tetap tajam); logo (PNG, bisa transparan) → PNG sisi maks 600 px
async function _rpsKecilkan(file, logo) {
  const bmp = await createImageBitmap(file);
  const maks = logo ? 600 : 1200, sk = Math.min(1, maks / (logo ? Math.max(bmp.width, bmp.height) : bmp.width));
  let w = bmp.width, h = bmp.height, src = bmp;
  while (w * 0.5 > bmp.width * sk) { const c = document.createElement("canvas"); c.width = Math.round(w * 0.5); c.height = Math.round(h * 0.5); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, c.width, c.height); src = c; w = c.width; h = c.height; }
  const a = document.createElement("canvas"); a.width = Math.round(bmp.width * sk); a.height = Math.round(bmp.height * sk);
  const x = a.getContext("2d"); x.imageSmoothingQuality = "high";
  if (!logo) { x.fillStyle = "#fff"; x.fillRect(0, 0, a.width, a.height); }
  x.drawImage(src, 0, 0, a.width, a.height);
  return new Promise((ok) => a.toBlob(ok, logo ? "image/png" : "image/jpeg", 0.92));
}
async function rsPerkecil() {
  if (!(await _rpsSiap())) return;
  const L = _rpsJatah(RPS.daftar.filter((f) => f.besar));
  if (!confirm(`Rampingkan ${L.length} foto/logo besar?\n\n• Foto ASLI disimpan utuh dulu di Drive "99 Cadangan Supabase/Foto Asli" (nama santri/guru tertulis di nama berkas) — untuk cetak.\n• Di aplikasi foto jadi lebar 1200 px mutu tinggi, tetap tajam. Alamat foto tidak berubah.\n• Bisa dikembalikan lewat ↩️ Riwayat & Kembalikan.`)) return;
  RPS.jalan = true; RPS.henti = false; RPS.terakhir = [];
  let ok = 0, hemat = 0; const gagal = [];
  for (let i = 0; i < L.length && !RPS.henti; i++) {
    const f = L[i]; _rpsProgres("🗜️ Merampingkan foto", i, L.length, ok, gagal);
    try {
      const logo = /^logo\//.test(f.jalur) && !/\.jpe?g$/i.test(f.jalur);
      const asli = await _rpsUnduh(f.jalur);
      const kecil = await _rpsKecilkan(asli, logo);
      if (!kecil || kecil.size > f.ukuran * 0.8) { ok++; continue; } // sudah cukup ramping, tidak diubah
      const { h, pemilik } = await _rpsCadangkan(f, ["99 Cadangan Supabase", "Foto Asli"], asli);
      await _rpsCatat(f.jalur, { j: "ramping", d: h.id, m: asli.type || f.mime, b: f.ukuran, t: Date.now(), n: pemilik || "" });
      const { error } = await supa.storage.from("foto").upload(f.jalur, kecil, { upsert: true, contentType: kecil.type, cacheControl: "3600" });
      if (error) { await _rpsCatat(f.jalur, null).catch(() => {}); throw new Error(error.message); }
      hemat += f.ukuran - kecil.size; f.ukuran = kecil.size; f.besar = false; RPS.terakhir.push(f.jalur); ok++;
    } catch (e) { gagal.push(f.jalur + " — " + e.message); }
  }
  RPS.jalan = false; _rpsProgres(`🗜️ Selesai — hemat ${_rpsMB(hemat)}`, L.length, L.length, ok, gagal, true);
  toast(`Foto dirampingkan, hemat ${_rpsMB(hemat)}`, gagal.length ? "err" : "ok");
}

// ── ↩️ KEMBALIKAN: ambil berkas dari Drive, taruh lagi di alamat semula ──
async function _rpsPulihkan(jalur) {
  const e = RPS.riwayat && RPS.riwayat[jalur];
  if (!e) throw new Error("tidak ada di catatan");
  const j = await _arsipKirim({ aksi: "lihat", id: e.d });
  if (!j || !j.data) throw new Error("berkas di Drive tidak terbaca");
  const bin = atob(j.data), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const blob = new Blob([u8], { type: e.m || j.mime || "application/octet-stream" });
  const { error } = await supa.storage.from("foto").upload(jalur, blob, { upsert: true, contentType: blob.type, cacheControl: "3600" });
  if (error) throw new Error("taruh kembali: " + error.message);
  if (e.j === "modul" && e.ul && Array.isArray(e.i)) {
    for (const id of e.i) {
      const { error: e2 } = await supaSemua.from("modul_ajar").update({ file_url: e.ul }).eq("id", id).select("id");
      if (e2) throw new Error("tautan modul: " + e2.message);
    }
    if (typeof MODUL_AJAR_BUKU_CACHE !== "undefined") try { MODUL_AJAR_BUKU_CACHE.length = 0; } catch (x) {}
  }
  await _rpsCatat(jalur, null); // salinan di Drive tetap ada sebagai cadangan
}
async function _rpsPulihkanBanyak(daftar, judul) {
  if (!(await _rpsSiap())) return;
  RPS.jalan = true; RPS.henti = false;
  let ok = 0; const gagal = [];
  for (let i = 0; i < daftar.length && !RPS.henti; i++) {
    _rpsProgres(judul, i, daftar.length, ok, gagal);
    try { await _rpsPulihkan(daftar[i]); ok++; } catch (e) { gagal.push(daftar[i] + " — " + e.message); }
  }
  RPS.jalan = false; _rpsProgres(judul.replace(/…$/, "") + " — selesai", daftar.length, daftar.length, ok, gagal);
  RPS.terakhir = RPS.terakhir.filter((j) => RPS.riwayat && RPS.riwayat[j]);
  toast(`${_rpsN(ok)} berkas dikembalikan ke tempat semula${gagal.length ? `, ${_rpsN(gagal.length)} gagal` : ""}`, gagal.length ? "err" : "ok");
  if (gagal.some((g) => /tidak terbaca|Aksi|izin|akses/i.test(g))) toast("Bila gagal mengambil dari Drive: coba dengan akun admin yang dulu memindahkannya, atau unduh manual dari folder 99 Cadangan Supabase.", "err");
  if (qs("rs-riwayat") && qs("rs-riwayat").innerHTML) rsBukaRiwayat();
}
async function rsUrungkanTerakhir() {
  const L = RPS.terakhir.slice();
  if (!L.length) return;
  if (!confirm(`Kembalikan ${L.length} berkas yang barusan dipindah ke tempat semula di Supabase?`)) return;
  await _rpsPulihkanBanyak(L, "↩️ Mengembalikan…");
}
async function rsKembalikan(jalur) {
  if (!confirm(`Kembalikan berkas ini ke tempat semula?\n${jalur}`)) return;
  await _rpsPulihkanBanyak([jalur], "↩️ Mengembalikan…");
}
async function rsKembalikanJenis(jenis) {
  const L = Object.keys(RPS.riwayat || {}).filter((k) => !jenis || RPS.riwayat[k].j === jenis);
  if (!L.length) return;
  if (!confirm(`Kembalikan ${L.length} berkas (${(RPS_JENIS[jenis] || ["", "semua"])[1]}) ke tempat semula di Supabase?`)) return;
  await _rpsPulihkanBanyak(L, "↩️ Mengembalikan…");
}
async function rsBukaRiwayat() {
  const el = qs("rs-riwayat"); if (!el) return;
  el.innerHTML = `<div class="rs-proses"><span class="rs-putar"></span>Memuat riwayat…</div>`;
  try { await _rpsMuatRiwayat(); } catch (e) { el.innerHTML = `<div class="rs-galat">❌ ${_rpsE(e.message)}</div>`; return; }
  const R = RPS.riwayat, kunci = Object.keys(R).sort((a, b) => (R[b].t || 0) - (R[a].t || 0));
  if (!kunci.length) { el.innerHTML = `<div class="rs-prog"><b>↩️ Riwayat</b><div class="rs-kecil" style="margin-top:4px">Belum ada berkas yang dipindah. Semua masih di tempat semula.</div></div>`; return; }
  const kel = {};
  kunci.forEach((k) => (kel[R[k].j] ||= []).push(k));
  el.innerHTML = `<div class="rs-prog"><div class="rs-prog-kepala"><b>↩️ Riwayat &amp; Kembalikan</b><span>${_rpsN(kunci.length)} berkas</span></div>
    <div class="rs-kecil">Kembalikan = berkas diambil dari Drive lalu ditaruh lagi di alamat semula, jadi tampil lagi di aplikasi. Salinannya di Drive tetap disimpan.</div>
    ${Object.entries(kel).map(([j, ks]) => `<details class="rs-rinci" ${Object.keys(kel).length === 1 ? "open" : ""}><summary>${(RPS_JENIS[j] || ["📄", j])[0]} ${(RPS_JENIS[j] || ["", j])[1]} — ${_rpsN(ks.length)} berkas · ${_rpsMB(ks.reduce((s, k) => s + (R[k].b || 0), 0))}</summary>
      <button class="rs-btn kuning" style="margin:6px 0" onclick="rsKembalikanJenis('${j}')"><span>↩️</span><b>Kembalikan semua (${_rpsN(ks.length)})</b><small>${(RPS_JENIS[j] || ["", j])[1]}</small></button>
      <div class="rs-daftar">${ks.map((k) => `<div><span style="color:var(--text-primary);white-space:normal">${R[k].n ? `<b>${_rpsE(R[k].n)}</b> · ` : ""}${_rpsE(k)}<br><small>${_rpsTgl(R[k].t)} · ${_rpsMB(R[k].b || 0)}</small></span><button class="btn btn-ghost btn-sm" onclick="rsKembalikan(${_rpsE(JSON.stringify(k))})">↩️ Kembalikan</button></div>`).join("")}</div></details>`).join("")}</div>`;
}

// ── Tempel kartu di tab ☁️ Arsip Drive ──
(function () {
  if (typeof rgBukaPengaturan !== "function") return;
  const sebelum = rgBukaPengaturan;
  rgBukaPengaturan = async function (tab) {
    await sebelum.apply(this, arguments);
    if (tab !== "arsip" || !(typeof rgBisaPengaturan === "function" && rgBisaPengaturan())) return;
    const sec = document.querySelector("#rg-atur .card") || document.querySelector(".rg-tab")?.closest(".card");
    if (!sec || document.getElementById("rs-kartu")) return;
    const k = document.createElement("div");
    k.className = "card"; k.id = "rs-kartu"; k.style.marginTop = "12px";
    k.innerHTML = `<div class="rs-judul"><span class="rs-ikon kecil">🧹</span><div><b>Rapikan Penyimpanan Supabase</b><div class="rs-kecil">Kuota gratis 1 GB. Berkas lama disalin utuh ke Drive Arsip PKBM, lalu dihapus dari Supabase. Bisa dikembalikan.</div></div></div>
      <button class="rs-btn hijau" style="margin-top:10px" onclick="rsPeriksa()"><span>🔍</span><b>Periksa isi Storage</b><small>Hanya membaca, belum ada yang diubah</small></button>
      <div id="rs-hasil" style="margin-top:10px"></div>`;
    sec.after(k);
    if (RPS.daftar) rsGambar();
  };
})();
