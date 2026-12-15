// ============================================================
//  UJIAN ONLINE — PENATAAN DAFTAR (tetap rapi walau sudah bertahun-tahun)
//  • Satu bilah penyaring untuk Sesi & Bank Soal: cari judul, Tahun Ajaran, Semester, Kelas, Mapel, "Mapel Saya".
//  • Sesi dipisah tab: 🟢 Sedang Dibuka / 📁 Sudah Ditutup (per 10, "Tampilkan Lebih Banyak").
//  • Tombol pengaturan game di kartu sesi dilipat ke "🎮 Atur Game" supaya kartu tidak penuh.
//  • Bank soal dikelompokkan per Kelas · Mapel dan bisa dilipat.
//  Pilihan penyaring diingat di perangkat (localStorage "ujTata").
// ============================================================
const UJT = { st: (() => { try { return JSON.parse(localStorage.getItem("ujTata") || "{}"); } catch (e) { return {}; } })(), lebih: 10, ajar: null };
const _ujtSimpan = () => { try { localStorage.setItem("ujTata", JSON.stringify(UJT.st)); } catch (e) {} };
const _ujtE = (s) => escapeHtml(String(s ?? ""));
const _ujtAngka = (nama) => parseInt(String(nama || "").replace(/\D/g, ""), 10) || 0;

function _ujtTaSesi(s) {
  if (s.tahun_ajaran) return { ta: s.tahun_ajaran, smt: s.semester || "" };
  const x = _ujSemesterSekarang(String(s.created_at || "").slice(0, 10));
  return { ta: x.ta || "", smt: x.semester || "" };
}
function _ujtTaKini() { const x = _ujSemesterSekarang(); return { ta: x.ta || "", smt: x.semester || "" }; }
function _ujtBankDari(s) { return (UJ.bankSemua || UJ.bank || []).find((x) => x.id === s.bank_id) || {}; }
function _ujtKelasBank(b) { const t = _ujTingkatBank(b); return (t.length ? t : [String(b.tingkat || "").replace(/\D/g, "")]).map(String).filter(Boolean); }
// mapel & kelas yang diajar guru yang sedang masuk (untuk "Mapel Saya"; admin pun bisa memakainya)
async function _ujtMuatAjar() {
  if (UJT.ajar || !STATE.guruId) return;
  UJT.ajar = UJ.ajarSaya || await supa.from("jadwal_pelajaran").select("mapel_id,kelas_id").eq("guru_id", STATE.guruId).eq("aktif", true).then(unwrap).catch(() => []);
  _ujtGambarSemua();
}
const _ujtCari = () => String(UJT.st.cari || "").trim().toLowerCase();
function _ujtCocokSesi(s) {
  const st = UJT.st, b = _ujtBankDari(s), w = _ujtTaSesi(s);
  if (st.ta && st.ta !== "semua" && w.ta !== st.ta) return false;
  if (st.smt && w.smt !== st.smt) return false;
  if (st.kelas && String(_ujtAngka(_ujNamaKelas(s.kelas_id))) !== st.kelas) return false;
  if (st.mapel && (b.mapel_id ? _ujNamaMapelTampil(b) : "") !== st.mapel) return false;
  if (st.saya && UJT.ajar && !(s.guru_id === STATE.guruId || UJT.ajar.some((a) => a.mapel_id === b.mapel_id && a.kelas_id === s.kelas_id))) return false;
  const q = _ujtCari(); if (q && !`${b.judul || ""} ${b.mapel_id ? _ujNamaMapelTampil(b) : ""} ${_ujNamaKelas(s.kelas_id)} ${s.token || ""}`.toLowerCase().includes(q)) return false;
  return true;
}
function _ujtCocokBank(b) {
  const st = UJT.st;
  if (st.kelas && !_ujtKelasBank(b).includes(st.kelas)) return false;
  if (st.mapel && _ujNamaMapelTampil(b) !== st.mapel) return false;
  if (st.saya && UJT.ajar && !(b.dibuat_oleh === STATE.guruId || UJT.ajar.some((a) => a.mapel_id === b.mapel_id))) return false;
  const q = _ujtCari(); if (q && !`${b.judul || ""} ${_ujNamaMapelTampil(b)} bab ${b.bab || ""} ${b.kode || ""}`.toLowerCase().includes(q)) return false;
  return true;
}

// ── Bilah penyaring ─────────────────────────────────────────
function _ujtBar() {
  const panel = document.querySelector("#ujian-root .uj3-panel"); if (!panel) return;
  let bar = qs("ujt-bar");
  if (!bar) { bar = document.createElement("div"); bar.id = "ujt-bar"; bar.className = "card ujt-bar"; panel.before(bar); }
  if (bar.contains(document.activeElement) && document.activeElement.id === "ujt-cari") { _ujtRingkas(); return; } // sedang mengetik: jangan gambar ulang
  const st = UJT.st, kini = _ujtTaKini();
  if (st.ta === undefined) st.ta = kini.ta;
  const semuaSesi = UJ.sesi || [], semuaBank = UJ.bank || [];
  const taAda = [...new Set([kini.ta, ...semuaSesi.map((s) => _ujtTaSesi(s).ta)].filter(Boolean))].sort().reverse();
  const kelasAda = [...new Set([...semuaSesi.map((s) => String(_ujtAngka(_ujNamaKelas(s.kelas_id)))), ...semuaBank.flatMap(_ujtKelasBank)].filter((k) => k && k !== "0"))].sort((a, b) => a - b);
  const mapelAda = [...new Set([...semuaBank.map(_ujNamaMapelTampil), ...semuaSesi.map((s) => { const b = _ujtBankDari(s); return b.mapel_id ? _ujNamaMapelTampil(b) : ""; })].filter((m) => m && m !== "-"))].sort((a, b) => a.localeCompare(b, "id"));
  const chip = (aktif, teks, klik) => `<button class="ujt-chip ${aktif ? "on" : ""}" onclick="${klik}">${teks}</button>`;
  bar.innerHTML = `
    <div class="ujt-baris1">
      <label class="ujt-cari"><span>🔍</span><input id="ujt-cari" placeholder="Cari judul, mapel, bab, token…" value="${_ujtE(st.cari || "")}" oninput="UJT.st.cari=this.value;_ujtSimpan();clearTimeout(UJT._t);UJT._t=setTimeout(_ujtGambarSemua,200)"></label>
      <select onchange="UJT.st.ta=this.value;UJT.lebih=10;_ujtSimpan();_ujtGambarSemua()" title="Tahun Ajaran">${taAda.map((t) => `<option value="${_ujtE(t)}" ${st.ta === t ? "selected" : ""}>📅 ${_ujtE(t)}${t === kini.ta ? " (sekarang)" : ""}</option>`).join("")}<option value="semua" ${st.ta === "semua" ? "selected" : ""}>📅 Semua Tahun</option></select>
      <select onchange="UJT.st.smt=this.value;UJT.lebih=10;_ujtSimpan();_ujtGambarSemua()" title="Semester"><option value="">Semua Semester</option>${["Ganjil", "Genap"].map((s) => `<option ${st.smt === s ? "selected" : ""}>${s}</option>`).join("")}</select>
      <select onchange="UJT.st.mapel=this.value;_ujtSimpan();_ujtGambarSemua()" title="Mapel"><option value="">📘 Semua Mapel</option>${mapelAda.map((m) => `<option ${st.mapel === m ? "selected" : ""}>${_ujtE(m)}</option>`).join("")}</select>
    </div>
    <div class="ujt-baris2">
      ${chip(!st.kelas, "Semua Kelas", "UJT.st.kelas='';_ujtSimpan();_ujtGambarSemua()")}
      ${kelasAda.map((k) => chip(st.kelas === k, `Kelas ${k}`, `UJT.st.kelas='${k}';_ujtSimpan();_ujtGambarSemua()`)).join("")}
      ${UJT.ajar && UJT.ajar.length ? `<span class="ujt-pisah"></span>${chip(!!st.saya, "👤 Mapel Saya", "UJT.st.saya=!UJT.st.saya;_ujtSimpan();_ujtGambarSemua()")}` : ""}
      ${st.cari || st.kelas || st.mapel || st.smt || st.saya || (st.ta && st.ta !== kini.ta) ? `<button class="ujt-reset" onclick="UJT.st={ta:'${_ujtE(kini.ta)}'};UJT.lebih=10;_ujtSimpan();_ujtGambarSemua()">✕ Hapus Saringan</button>` : ""}
    </div>
    <div class="ujt-ringkas" id="ujt-ringkas"></div>`;
  _ujtRingkas();
}
function _ujtRingkas() {
  const el = qs("ujt-ringkas"); if (!el) return;
  const s = (UJ.sesi || []).filter(_ujtCocokSesi), b = (UJ.bank || []).filter(_ujtCocokBank);
  el.innerHTML = `<b>${s.filter((x) => x.dibuka).length}</b> sesi dibuka · <b>${s.filter((x) => !x.dibuka).length}</b> sesi ditutup · <b>${b.length}</b> bank soal`;
}
function _ujtGambarSemua() { _ujGambarSesi(); _ujGambarBank(); }

// ── Sesi: tab Dibuka / Ditutup ─────────────────────────────
(function () {
  const asli = window._ujGambarSesi; if (typeof asli !== "function" || asli._ujt) return;
  const baru = function () {
    const el = qs("uj-sesi"); if (!el) return asli.apply(this, arguments);
    _ujtBar(); _ujtMuatAjar();
    const semua = UJ.sesi || [], f = semua.filter(_ujtCocokSesi), buka = f.filter((s) => s.dibuka), tutup = f.filter((s) => !s.dibuka);
    let tab = UJT.st.tab || "buka"; if (tab === "buka" && !buka.length && tutup.length) tab = "tutup";
    const tampil = tab === "buka" ? buka : tutup.slice(0, UJT.lebih);
    UJ.sesi = tampil;
    try { asli.apply(this, arguments); } finally { UJ.sesi = semua; }
    if (!tampil.length) el.innerHTML = `<div class="uj-kosong">${semua.length ? "Tidak ada sesi untuk saringan ini." : "Belum ada sesi. Pilih bank soal di bawah lalu tekan <b>▶ Buka sesi</b>."}</div>`;
    // lipat tombol pengaturan game
    el.querySelectorAll(".uj-item .uj-aksi").forEach((aksi) => {
      const game = [...aksi.querySelectorAll("button")].filter((b) => /Benar\/Salah|Ubah Jawaban:|Papan di HP/.test(b.textContent));
      if (!game.length) return;
      const d = document.createElement("details"); d.className = "ujt-game";
      d.innerHTML = `<summary>🎮 Atur Game</summary><div></div>`;
      game.forEach((b) => d.lastElementChild.appendChild(b));
      aksi.prepend(d);
    });
    el.insertAdjacentHTML("afterbegin", `<div class="ujt-tab">
      <button class="${tab === "buka" ? "on" : ""}" onclick="UJT.st.tab='buka';_ujtSimpan();_ujGambarSesi()">🟢 Sedang Dibuka <span>${buka.length}</span></button>
      <button class="${tab === "tutup" ? "on" : ""}" onclick="UJT.st.tab='tutup';_ujtSimpan();_ujGambarSesi()">📁 Sudah Ditutup <span>${tutup.length}</span></button></div>`);
    if (tab === "tutup" && tutup.length > UJT.lebih) el.insertAdjacentHTML("beforeend", `<button class="ujt-lebih" onclick="UJT.lebih+=20;_ujGambarSesi()">Tampilkan Lebih Banyak (${tutup.length - UJT.lebih} lagi)</button>`);
    _ujtRingkas();
  };
  baru._ujt = true;
  window._ujGambarSesi = baru;
})();

// ── Bank soal: saringan bersama + kelompok yang bisa dilipat ─
(function () {
  const asli = window._ujGambarBank; if (typeof asli !== "function" || asli._ujt) return;
  const baru = function () {
    const el = qs("uj-bank"); if (!el) return asli.apply(this, arguments);
    _ujtBar();
    const semua = UJ.bank || [], saring = UJ.saring, f = semua.filter(_ujtCocokBank);
    UJ.bank = f; UJ.saring = {};
    try { asli.apply(this, arguments); } finally { UJ.bank = semua; UJ.saring = saring; }
    if (!f.length && semua.length) el.innerHTML = `<div class="uj-kosong">Tidak ada bank soal untuk saringan ini.</div>`;
    const judul = [...el.querySelectorAll(".uj-grup-judul")], adaSaring = !!(UJT.st.kelas || UJT.st.mapel || _ujtCari() || UJT.st.saya);
    UJT.buka = UJT.buka || {};
    judul.forEach((j, i) => {
      const daftar = j.nextElementSibling; if (!daftar || !daftar.classList.contains("uj-daftar")) return;
      const kunci = j.childNodes[0]?.textContent?.trim() || String(i);
      const d = document.createElement("details"); d.className = "ujt-grup";
      d.open = adaSaring || judul.length <= 3 || !!UJT.buka[kunci];
      d.ontoggle = () => { UJT.buka[kunci] = d.open; };
      const sm = document.createElement("summary"); sm.innerHTML = j.innerHTML;
      j.replaceWith(d); d.append(sm, daftar);
    });
    _ujtRingkas();
  };
  baru._ujt = true;
  window._ujGambarBank = baru;
})();

(function () {
  const css = `
#uj-bank .uj-saring{display:none}
.ujt-bar{padding:12px 14px;margin-bottom:12px}
.ujt-baris1{display:flex;gap:8px;flex-wrap:wrap}
.ujt-cari{flex:1 1 220px;display:flex;align-items:center;gap:6px;border:1.5px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:0 10px;background:var(--card-bg,#fff)}
.ujt-cari input{border:0;outline:0;background:none;flex:1;padding:9px 0;font:inherit;font-size:13.5px;color:inherit}
.ujt-baris1 select{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:8px 10px;font:inherit;font-size:13px;background:var(--card-bg,#fff);color:inherit;flex:0 1 auto;max-width:100%}
.ujt-baris2{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}
.ujt-chip{border:1.5px solid var(--border-soft,#e2e8f0);background:var(--card-bg,#fff);color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.ujt-chip.on{background:#059669;border-color:#059669;color:#fff}
.ujt-pisah{width:1px;height:20px;background:var(--border-soft,#e2e8f0);margin:0 4px}
.ujt-reset{border:0;background:none;color:#DC2626;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;margin-left:auto}
.ujt-ringkas{font-size:12px;color:var(--text-secondary);margin-top:8px}
.ujt-tab{display:flex;gap:4px;background:var(--bg-soft,#f1f5f9);border-radius:12px;padding:4px;margin-bottom:10px}
.ujt-tab button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--text-secondary)}
.ujt-tab button.on{background:var(--card-bg,#fff);color:inherit;box-shadow:0 4px 12px -6px rgba(15,23,42,.35)}
.ujt-tab span{display:inline-block;min-width:20px;padding:0 6px;border-radius:999px;background:rgba(5,150,105,.12);color:#059669;font-size:11.5px;margin-left:4px}
.ujt-lebih{display:block;width:100%;margin-top:8px;border:1.5px dashed var(--border-soft,#cbd5e1);background:none;border-radius:12px;padding:10px;font:inherit;font-weight:600;cursor:pointer;color:var(--text-secondary)}
.ujt-game{position:relative}.ujt-game summary{list-style:none;cursor:pointer;border:1.5px solid var(--border-soft,#e2e8f0);border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600;white-space:nowrap}
.ujt-game summary::-webkit-details-marker{display:none}
.ujt-game[open] > div{display:flex;flex-direction:column;gap:6px;position:absolute;right:0;top:calc(100% + 6px);z-index:20;background:var(--card-bg,#fff);border-radius:14px;padding:10px;box-shadow:0 18px 40px -12px rgba(15,23,42,.35);min-width:230px}
.ujt-grup{border:1px solid var(--border-soft,#e2e8f0);border-radius:14px;margin-bottom:8px;overflow:visible}
.ujt-grup > summary{cursor:pointer;padding:10px 14px;font-weight:800;font-size:12.5px;letter-spacing:.3px;text-transform:uppercase;display:flex;align-items:center;gap:8px}
.ujt-grup > summary span{background:rgba(5,150,105,.12);color:#059669;border-radius:999px;padding:0 8px;font-size:11.5px}
.ujt-grup > .uj-daftar{padding:0 10px 10px}
@media(max-width:620px){.ujt-baris1 select{flex:1 1 45%}.ujt-game[open] > div{right:auto;left:0}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
