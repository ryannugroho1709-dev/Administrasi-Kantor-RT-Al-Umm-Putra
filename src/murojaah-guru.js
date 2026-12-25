// ============================================================
//  MUROJAAH GURU (25 Des 2026) — menu untuk SEMUA guru
//  Guru berlatih murojaah 30 juz, Mushaf Madinah 15 baris, Sima'an Mandiri & teknik hafal nomor ayat,
//  memakai Portal Santri dalam MODE GURU (sesi uji coba, /api/portal aksi "guruToken"):
//  • tidak ada data yang tersimpan, tidak masuk klasemen santri;
//  • rekaman Sima'an guru TIDAK dikirim ke Drive.
//  Syarat: guru masuk aplikasi dengan akun (email), karena server memeriksa sesi akun.
// ============================================================
// ikon Sima'an Mandiri: mushaf di atas rehal + gelombang suara (sama dengan ikon di Portal Santri)
const MJG_IK_SIMAK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12c-2-1.5-4.5-2-7-1.5v6.5c2.5-.5 5 0 7 1.5 2-1.5 4.5-2 7-1.5v-6.5c-2.5-.5-5 0-7 1.5zM12 12v6.5M6 19l12 3M18 19L6 22M9 7.5a4.2 4.2 0 0 1 6 0M6.8 4.8a7.4 7.4 0 0 1 10.4 0"/></svg>';
const MJG_FITUR = [
  { k: "murojaah", ik: "📖", n: "Murojaah 30 Juz", s: "Tantangan harian, Sambung Ayat, Alamat Ayat, Peta Mushaf, dan mode lainnya", rgb: "59,130,246", hex: "#2563eb" },
  { k: "mushaf", ik: "🕋", n: "Mushaf Madinah", s: "15 baris persis cetakan Madinah · baca, dengar & uji hafalan per halaman", rgb: "15,118,110", hex: "#0f766e" },
  { k: "setor", ik: MJG_IK_SIMAK, n: "Sima'an Mandiri", s: "Murojaah dengan penyimak: baca hafalan, aplikasi menyimak & menandai kata yang benar", rgb: "124,58,237", hex: "#7c3aed" },
  { k: "teknik", ik: "💡", n: "Teknik Hafal Nomor Ayat", s: "Cara cepat mengingat nomor ayat, halaman & letaknya", rgb: "217,119,6", hex: "#d97706" },
];
const _mjgE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _mjgNamaRuang = (r) => ({ A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" }[r] || "");

function renderMurojaahGuru() {
  const root = qs("murojaah-guru-root"); if (!root) return;
  const r = STATE.ruang || "Pa";
  root.innerHTML = `
    <div class="card" style="padding:0;overflow:hidden;animation:fadeInUp .45s ease both">
      <div style="position:relative;padding:20px 18px;color:#fff;background:linear-gradient(135deg,#115e59,#0f766e 55%,#134e4a);box-shadow:0 6px 18px rgba(15,118,110,.3)">
        <div style="position:absolute;inset:0;opacity:.14;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 22 22'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='1'%3E%3Crect x='6' y='6' width='10' height='10'/%3E%3Crect x='6' y='6' width='10' height='10' transform='rotate(45 11 11)'/%3E%3C/g%3E%3C/svg%3E&quot;) 0 0/28px 28px"></div>
        <div style="position:relative;display:flex;gap:14px;align-items:center">
          <span style="width:54px;height:54px;border-radius:18px;flex:0 0 54px;display:flex;align-items:center;justify-content:center;font-size:28px;background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 1.5px rgba(233,196,106,.7)">🕌</span>
          <div style="flex:1;min-width:0"><div style="font-family:'Amiri Quran','Amiri',serif;font-size:20px;line-height:1.4;color:#fde68a">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</div>
            <h3 style="margin:2px 0 2px;font-size:19px;color:#fff">Murojaah Guru</h3>
            <p style="margin:0;font-size:12.5px;opacity:.92">Latihan yang sama dengan santri ${_mjgE(_mjgNamaRuang(r))}, khusus untuk ustadz &amp; ustadzah.</p></div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;padding:14px">
        ${MJG_FITUR.map((f, i) => `<button class="neu-press" onclick="bukaMurojaahGuru('${f.k}')" style="display:flex;gap:12px;align-items:center;text-align:left;border-radius:18px;padding:14px;cursor:pointer;background:linear-gradient(135deg,rgba(${f.rgb},.13),var(--surface));border:1px solid rgba(${f.rgb},.22);color:var(--text-primary);animation:fadeInUp .45s ease ${0.06 * (i + 1)}s both">
          <span style="width:46px;height:46px;border-radius:15px;flex:0 0 46px;display:flex;align-items:center;justify-content:center;font-size:23px;background:rgba(${f.rgb},.18);color:${f.hex}">${f.ik}</span>
          <span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px;color:${f.hex}">${f.n}</b><small style="display:block;font-size:12px;color:var(--text-secondary);line-height:1.45;margin-top:2px">${f.s}</small></span>
          <span style="font-size:18px;color:${f.hex}">›</span></button>`).join("")}
      </div>
    </div>
    <div class="card" style="display:flex;gap:12px;align-items:flex-start;animation:fadeInUp .45s ease .3s both;background:linear-gradient(135deg,rgba(5,150,105,.1),var(--surface));border:1px solid rgba(5,150,105,.2)">
      <span style="width:36px;height:36px;border-radius:50%;flex:0 0 36px;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(5,150,105,.18)">🔒</span>
      <div style="font-size:12.5px;line-height:1.6;color:var(--text-secondary)"><b style="color:var(--text-primary)">Mode Guru = latihan pribadi.</b> Hasil latihan tidak disimpan, tidak masuk klasemen santri, dan rekaman suara guru <b>tidak</b> dikirim ke Drive. Portal terbuka di tab baru dengan pita hijau "MODE GURU".<br>Perlu masuk aplikasi dengan <b>akun (email)</b>. Belum punya akun? Minta admin membuatkannya di Pengaturan → Akun Guru.</div>
    </div>`;
}

async function bukaMurojaahGuru(buka) {
  const r = STATE.ruang || "Pa", w = window.open("about:blank", "_blank");
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    if (!tok) throw new Error("Masuk dulu dengan akun (email) guru. Belum punya akun? Minta admin membuatkannya.");
    const res = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ aksi: "guruToken", r }) });
    const d = await res.json(); if (!d.ok) throw new Error(d.galat || "Gagal membuka Murojaah Guru");
    const url = `/portal?r=${r}#guru=${encodeURIComponent(d.token)}&gn=${encodeURIComponent(d.nama || "Guru")}&buka=${buka}`;
    if (w) w.location = url; else location.href = url;
  } catch (e) { if (w) w.close(); toast(e.message, "error"); }
}
