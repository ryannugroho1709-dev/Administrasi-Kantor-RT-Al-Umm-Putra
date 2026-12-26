// ============================================================
//  PORTAL SANTRI (admin, per ruang) — menu "Portal Santri"
//  Halaman santri: /portal?r=<ruang> (portal.html + functions/api/portal.js).
//  Data (kuliah_pengaturan ruang aktif, selalu digabung lewat _kvGabung):
//    portal:akun  (status masuk, sidik jari; Reset PIN = h:null & v+1 → semua HP santri itu keluar)
//    muroj:rekap  (poin, streak) · muroj:h:<tgl> (tantangan harian) · portal:atur (jam tutup)
// ============================================================
const PSA = { tab: "santri", akun: {}, rekap: {}, hari: {}, atur: {}, mtb: {}, siswa: [], kelas: "" };
const PSA_AMAL_BAWAAN = ["Sholat Subuh", "Sholat Dzuhur", "Sholat Ashar", "Sholat Maghrib", "Sholat Isya", "Tilawah Al-Qur'an", "Murojaah Hafalan", "Dzikir Pagi", "Dzikir Petang", "Sholat Dhuha", "Qiyamul Lail", "Berbakti & Membantu"].map((n, b) => ({ b, n }));
const _psaAmal = () => (Array.isArray(PSA.atur.amal) && PSA.atur.amal.length ? PSA.atur.amal : PSA_AMAL_BAWAAN);
const _psaAmalAktif = () => _psaAmal().filter((x) => !x.mati);
const _psaBit = (m) => _psaAmalAktif().filter((a) => m & (1 << a.b)).length;
const _psaE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const PSA_DOMAIN = "https://pkbm.al-umm.or.id";
const _psaRuang = () => STATE.ruang || "Pa";
const _psaNamaRuang = () => ({ A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" }[_psaRuang()] || "");
const _psaLink = () => `${PSA_DOMAIN}/portal?r=${_psaRuang()}`;
const _psaHari = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
// "portal:akun" tidak bisa dibaca anon (24 Des 2026) → lewat /api/kv (disaring: tanpa hash PIN)
async function _psaKv(k) { if (k === "portal:akun") return (await _kvServer("baca", { kunci: k })).isi || {}; const { data } = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", k).maybeSingle(); return (data && data.nilai) || {}; }

async function renderPortalSantriInit() {
  const root = qs("portal-santri-root"); if (!root) return;
  root.innerHTML = loadingHTML();
  try {
    const [akun, rekap, hari, atur, mtb, kelas, siswa] = await Promise.all([_psaKv("portal:akun").catch((e) => { toast("Status masuk santri tidak bisa dimuat: " + e.message, "warn"); return {}; }), _psaKv("muroj:rekap"), _psaKv("muroj:h:" + _psaHari()), _psaKv("portal:atur"), _psaKv("mutabaah:" + _psaHari().slice(0, 7)),
      supa.from("kelas").select("id,nama_kelas"), supa.from("siswa").select("id,nama,kelas_id,status_aktif").order("nama")]);
    const nk = Object.fromEntries((kelas.data || []).map((k) => [k.id, k.nama_kelas]));
    Object.assign(PSA, { akun, rekap, hari, atur, mtb, siswa: (siswa.data || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => ({ ...s, kelas: nk[s.kelas_id] })) });
    psaGambar();
  } catch (e) { root.innerHTML = `<div class="card empty-state">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
function psaGambar() {
  const root = qs("portal-santri-root"), s = PSA.siswa, hariIni = new Set(Object.keys(PSA.hari).map((k) => k.split("|")[0]));
  const masuk = s.filter((x) => PSA.akun[x.id] && PSA.akun[x.id].h).length, main = s.filter((x) => hariIni.has(x.id)).length, sidik = s.filter((x) => ((PSA.akun[x.id] || {}).sj || []).length).length;
  const kelasList = [...new Set(s.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  _psaGaya(); root.classList.add("psa3d");
  root.innerHTML = `<div class="card psa-kepala"><div class="psa-kepala-kiri"><span class="psa-i3d" style="--a:#6ee7b7;--b:#059669;--c:#064e3b">🎓</span><div><div class="psa-kecil">Link Portal Santri ${_psaNamaRuang()}</div><div class="psa-link">${_psaLink()}</div></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="psaSalin()">📋 Salin Link</button><button class="btn btn-outline" onclick="psaBagikan()">💬 Bagikan WA</button><a class="btn btn-accent" href="/portal?r=${_psaRuang()}" target="_blank" rel="noopener">👁️ Lihat Portal</a><button class="btn btn-outline" onclick="psaUjiCoba()" title="Masuk sebagai santri maya untuk mencoba semua fitur. Tidak ada data yang tersimpan.">🧪 Akun Uji Coba</button></div></div>
    <div class="psa-stat-grid">
      ${[["Sudah Masuk", masuk, s.length, "🔓", "--a:#6ee7b7;--b:#059669;--c:#064e3b"], ["Murojaah Hari Ini", main, s.length, "📖", "--a:#f3e3b5;--b:#d6b779;--c:#8a6a32"], ["Sidik Jari Aktif", sidik, masuk, "👆", "--a:#bfdbfe;--b:#3b82f6;--c:#172554"]].map(([n, a, b, i, w]) => `<div class="card psa-stat"><span class="psa-i3d" style="${w}">${i}</span><div><div class="psa-kecil">${n}</div><div class="psa-angka">${a}<span> / ${b}</span></div><div class="psa-pita"><i style="width:${b ? Math.round((a / b) * 100) : 0}%;background:linear-gradient(90deg,var(--b),var(--a))" ></i></div></div></div>`).join("")}${_psaRuang() === "Pa" ? `<div class="card psa-stat" style="cursor:pointer" onclick="psaInfoTahfizh()" title="Sambungan ke aplikasi tahfizh (menu Hafalan Saya)"><span class="psa-i3d" style="--a:#c7d2fe;--b:#6366f1;--c:#312e81">🔗</span><div><div class="psa-kecil">Sambungan Tahfizh</div><div id="psa-tfz" style="font-size:15px;font-weight:800;margin-top:6px">${_psaTfzRingkas()}</div></div></div>` : ""}</div>
    <div class="pwl-tab">${[["santri", "🎓 Santri"], ["nilai", "📊 Nilai"], ["olimpiade", "🏅 Olimpiade"], ["peta", "🗺️ Peta Hafalan"], ["oba", "🏮 Coba OBA 3D"], ...(_psaRuang() !== "Pa" ? [["hafal", "📖 Hafalan"]] : []), ["musabaqah", "🎙️ Musabaqah"], ...(typeof isAdmin === "function" && isAdmin() ? [["setor", "🔒 Rekaman Sima'an"]] : []), ...(typeof isAdmin === "function" && isAdmin() ? [["nasyid", "🎵 Nasyid Al-Umm"]] : []), ["amal", "🤲 Indikator Mutaba'ah"], ["atur", "⏰ Jam Buka"]].map(([k, l]) => `<button class="${PSA.tab === k ? "on" : ""}" onclick="PSA.tab='${k}';psaGambar()">${l}</button>`).join("")}</div>
    ${PSA.tab === "oba" ? `<div id="psa-oba">${loadingHTML()}</div>` : PSA.tab === "hafal" ? psaHtmlHafal() : PSA.tab === "atur" ? psaHtmlAtur() : PSA.tab === "amal" ? psaHtmlAmal() : PSA.tab === "nilai" ? `<div id="psa-nilai" class="card">${loadingHTML()}</div>` : PSA.tab === "olimpiade" ? `<div id="psa-ol">${loadingHTML()}</div>` : PSA.tab === "peta" ? `<div id="psa-peta">${loadingHTML()}</div>` : PSA.tab === "musabaqah" ? `<div id="psa-ms">${loadingHTML()}</div>` : PSA.tab === "setor" ? `<div id="psa-ss">${loadingHTML()}</div>` : PSA.tab === "nasyid" ? `<div id="psa-ns">${loadingHTML()}</div>` : `${psaHtmlSantri(s, hariIni, kelasList)}`}`;
}
// ── daftar santri: kartu per santri (rapi di HP maupun laptop) ──
const PSA_WK = { 1: "#db2777", 2: "#ea580c", 3: "#ca8a04", 4: "#16a34a", 5: "#0891b2", 6: "#4f46e5", 7: "#0284c7", 8: "#15803d", 9: "#d97706", 10: "#9333ea", 11: "#dc2626", 12: "#334155" };
const _psaWk = (k) => PSA_WK[parseInt(String(k).replace(/\D/g, "")) || 0] || "#64748b";
function _psaGaya() {
  if (document.getElementById("psa-gaya")) return;
  const st = document.createElement("style"); st.id = "psa-gaya";
  st.textContent = `.psa-kls{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.psa-kls button{border:1px solid var(--border);background:var(--card-bg,#fff);color:var(--text-primary);border-radius:99px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;display:inline-flex;gap:6px;align-items:center}.psa-kls button i{width:9px;height:9px;border-radius:50%;display:inline-block}.psa-kls button.on{color:#fff;border-color:transparent}
.psa-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.psa-alat input{flex:1;min-width:160px}
.psa-row{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--border)}
.psa-av{width:40px;height:40px;border-radius:13px;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:15px}
.psa-nm{min-width:0}.psa-nm b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}.psa-nm small{display:flex;gap:5px;flex-wrap:wrap;margin-top:3px}
.psa-chip{display:inline-block;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:700;white-space:nowrap;background:var(--accent-soft,#eef2ff);color:var(--text-secondary)}
.psa-chip.ok{background:#dcfce7;color:#15803d}.psa-chip.no{background:#f1f5f9;color:#64748b}.psa-chip.bhy{background:#fee2e2;color:#b91c1c}.psa-chip.hp{background:#ffedd5;color:#c2410c}
.psa-st{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.psa-st span{min-width:54px;text-align:center;border-radius:11px;background:var(--bg-secondary,#f8fafc);border:1px solid var(--border);padding:4px 6px;line-height:1.15}.psa-st span b{display:block;font-size:14px;font-variant-numeric:tabular-nums}.psa-st span small{font-size:10px;color:var(--text-secondary);white-space:nowrap}
.psa-ak{grid-column:2/-1;display:flex;gap:6px;justify-content:flex-end}
@media(max-width:640px){.psa-row{grid-template-columns:42px minmax(0,1fr)}.psa-st{grid-column:1/-1;justify-content:flex-start}.psa-st span{flex:1;min-width:0}.psa-ak{grid-column:1/-1;justify-content:flex-start}}`;
  st.textContent += `
/* ── gaya 3D premium (20 Des 2026) ── */
.psa3d{--b3d:0 1px 0 rgba(255,255,255,.95) inset,0 2px 3px rgba(6,78,59,.05),0 14px 28px -14px rgba(6,78,59,.28),0 30px 50px -34px rgba(23,37,84,.4)}
.psa3d>.card,.psa3d .psa-stat{border-radius:22px;border:1px solid rgba(6,78,59,.07);box-shadow:var(--b3d)}
.psa-kepala{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:radial-gradient(100% 140% at 100% 0%,rgba(214,183,121,.28),transparent 55%),linear-gradient(135deg,#022c22,#064e3b 50%,#047857)!important;color:#fff;border:0!important;position:relative;overflow:hidden}
.psa-kepala::after{content:"";position:absolute;width:160px;height:160px;right:-50px;top:-70px;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.35),rgba(255,255,255,.05) 60%);pointer-events:none}
.psa-kepala>*{position:relative;z-index:1}.psa-kepala-kiri{display:flex;gap:12px;align-items:center;min-width:0}
.psa-kepala .psa-kecil{color:rgba(255,255,255,.75)}.psa-link{font-weight:800;font-size:15px;word-break:break-all}
.psa-kepala .btn{border-radius:99px!important;font-weight:700;transition:transform .2s}
.psa-kepala .btn-outline{background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08))!important;color:#fff!important;border:1px solid rgba(255,255,255,.3)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 0 -1px rgba(0,0,0,.25),0 10px 16px -10px rgba(0,0,0,.5)}
.psa-kepala .btn-accent{background:linear-gradient(180deg,#fbf1d3,#d6b779)!important;color:#3b2a0c!important;border:0!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 0 rgba(92,69,32,.3),0 3px 0 -1px #5c4520,0 10px 16px -8px rgba(0,0,0,.5)}
.psa-kepala .btn:active{transform:translateY(2px)}
.psa-i3d{--a:#6ee7b7;--b:#059669;--c:#064e3b;position:relative;flex:0 0 46px;width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:21px;background:radial-gradient(130% 100% at 30% 12%,var(--a) 0%,var(--b) 50%,var(--c) 115%);box-shadow:inset 0 2px 1px rgba(255,255,255,.6),inset 0 -5px 8px -2px color-mix(in srgb,var(--c) 75%,transparent),0 4px 0 -1px var(--c),0 14px 18px -8px color-mix(in srgb,var(--b) 75%,transparent);transform:translateY(-2px)}
.psa-i3d::before{content:"";position:absolute;left:16%;right:16%;top:7%;height:36%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,0))}
.psa-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:14px 0}
.psa-stat{margin:0!important;display:flex;gap:12px;align-items:center;transition:transform .35s cubic-bezier(.3,1.6,.5,1),box-shadow .35s}.psa-stat>div{flex:1;min-width:0}
.psa-stat:hover{transform:translateY(-4px)}
.psa-kecil{font-size:12px;color:var(--text-secondary);font-weight:600}
.psa-angka{font-size:26px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}.psa-angka span{font-size:13px;color:var(--text-secondary);font-weight:700}
.psa-pita{height:8px;border-radius:99px;background:#e8eeeb;box-shadow:inset 0 1px 3px rgba(6,78,59,.18);margin-top:6px;overflow:hidden}.psa-pita i{display:block;height:100%;border-radius:99px;box-shadow:0 0 8px rgba(16,185,129,.4)}
.psa3d .pwl-tab button{border-radius:99px;box-shadow:inset 0 1px 0 #fff,0 3px 0 -1px rgba(6,78,59,.12),0 8px 14px -10px rgba(6,78,59,.4);transition:transform .2s}
.psa3d .pwl-tab button.on{background:linear-gradient(180deg,#10b981,#047857)!important;color:#fff!important;border-color:transparent!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 3px 0 -1px #064e3b,0 10px 16px -8px rgba(4,120,87,.7)}
.psa3d .pwl-tab button:active,.psa-kls button:active{transform:translateY(2px)}
.psa3d .psa-kls button{box-shadow:inset 0 1px 0 #fff,0 3px 0 -1px rgba(15,23,42,.1);transition:transform .2s}
.psa3d .psa-kls button.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 0 -1px rgba(0,0,0,.3),0 10px 16px -8px rgba(0,0,0,.35)}
.psa3d .psa-alat input{border-radius:14px!important;border:1px solid rgba(6,78,59,.12)!important;background:linear-gradient(180deg,#f4f7f6,#fff)!important;box-shadow:inset 0 2px 4px rgba(6,78,59,.1)!important;padding:10px 14px!important;font:inherit;font-size:14px;min-height:42px;outline:none}
.psa3d .psa-alat input:focus{box-shadow:inset 0 2px 4px rgba(6,78,59,.1),0 0 0 3px rgba(16,185,129,.25)!important}
.psa3d .psa-row{border-bottom:0;margin:0 0 10px;padding:12px;border-radius:18px;background:linear-gradient(180deg,#fff,#fafcfb);box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(6,78,59,.06),0 10px 18px -14px rgba(6,78,59,.45);transition:transform .3s cubic-bezier(.3,1.6,.5,1),box-shadow .3s}
.psa3d .psa-row:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(6,78,59,.08),0 18px 26px -16px rgba(6,78,59,.5)}
.psa3d .psa-av{--w:#64748b;width:42px;height:42px;border-radius:14px;background:radial-gradient(130% 100% at 30% 12%,color-mix(in srgb,var(--w) 45%,#fff) 0%,var(--w) 50%,color-mix(in srgb,var(--w) 60%,#000) 115%);box-shadow:inset 0 2px 1px rgba(255,255,255,.55),inset 0 -4px 6px -2px color-mix(in srgb,var(--w) 50%,#000),0 4px 0 -1px color-mix(in srgb,var(--w) 55%,#000),0 12px 16px -8px var(--w);text-shadow:0 2px 2px rgba(0,0,0,.3);transform:translateY(-2px)}
.psa3d .psa-st span{border:0;background:linear-gradient(180deg,#f6f9f8,#eef3f1);box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(6,78,59,.07),0 3px 0 -1px rgba(6,78,59,.1);border-radius:13px;padding:5px 8px}
@media (prefers-reduced-motion:reduce){.psa3d *{transition:none!important}}`;
  document.head.appendChild(st);
}
function psaHtmlSantri(s, hariIni, kelasList) {
  _psaGaya();
  const cari = (PSA.cari || "").toLowerCase(), daftar = s.filter((x) => (!PSA.kelas || x.kelas === PSA.kelas) && (!cari || x.nama.toLowerCase().includes(cari)));
  const nAmal = _psaAmalAktif().length;
  return `<div class="card"><div class="psa-kls"><button class="${!PSA.kelas ? "on" : ""}" style="${!PSA.kelas ? "background:var(--accent,#1546a8)" : ""}" onclick="PSA.kelas='';psaGambar()">Semua Kelas · ${s.length}</button>${kelasList.map((k) => `<button class="${PSA.kelas === k ? "on" : ""}" style="${PSA.kelas === k ? "background:" + _psaWk(k) : ""}" onclick="PSA.kelas='${_psaE(k)}';psaGambar()"><i style="background:${PSA.kelas === k ? "#fff" : _psaWk(k)}"></i>${_psaE(k)} · ${s.filter((x) => x.kelas === k).length}</button>`).join("")}</div>
    <div class="psa-alat"><input class="form-control" placeholder="Cari nama santri" value="${_psaE(PSA.cari || "")}" oninput="PSA.cari=this.value;clearTimeout(PSA._tc);PSA._tc=setTimeout(()=>{psaGambar();const el=document.querySelector('.psa-alat input');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},300)"><button class="btn btn-outline" onclick="psaSalinBelum()">📋 Salin Daftar Belum Murojaah</button></div>
    ${daftar.length ? daftar.map((x) => { const a = PSA.akun[x.id] || {}, r = PSA.rekap[x.id] || {}, v = Object.values(PSA.mtb[x.id] || {}).filter(Boolean), hp = v.filter((m) => m & 8192).length;
      const st = a.h ? `<span class="psa-chip ok">Aktif</span>${(a.sj || []).length ? '<span class="psa-chip">Sidik Jari</span>' : ""}` : '<span class="psa-chip no">Belum Masuk</span>';
      return `<div class="psa-row"><div class="psa-av" style="--w:${_psaWk(x.kelas)}">${_psaE(x.nama.trim()[0] || "?")}</div>
        <div class="psa-nm"><b title="${_psaE(x.nama)}">${_psaE(x.nama)}</b><small><span class="psa-chip" style="background:${_psaWk(x.kelas)}1a;color:${_psaWk(x.kelas)}">${_psaE(x.kelas)}</span>${st}${Math.max(a.kunci || 0, a.kunciT || 0) > Date.now() ? '<span class="psa-chip bhy">Terkunci</span>' : ""}${hariIni.has(x.id) ? '<span class="psa-chip ok">✓ Murojaah Hari Ini</span>' : ""}${r.kk ? `<span class="psa-chip bhy" title="Keluar aplikasi saat murojaah">Keluar ${r.kk}x</span>` : ""}${hp ? `<span class="psa-chip hp" title="Hari dengan HP lebih dari 2 jam bulan ini">HP &gt;2 jam ${hp}x</span>` : ""}</small></div>
        <div class="psa-st"><span><b>${Number(r.p || 0).toLocaleString("id-ID")}</b><small>Poin</small></span><span><b>${r.s || 0}</b><small>Beruntun</small></span><span><b>${(r.lj || []).length}/30</b><small>Juz Tuntas</small></span><span title="Mutaba'ah bulan ini"><b>${v.length ? Math.round(v.reduce((t, m) => t + _psaBit(m), 0) / v.length) + "/" + nAmal : "–"}</b><small>${v.length ? v.length + " hari" : "Mutaba'ah"}</small></span></div>
        ${a.h || a.kunci || a.kunciT ? `<div class="psa-ak"><button class="btn btn-sm btn-outline" onclick="psaReset('${x.id}')">🔑 Reset PIN</button></div>` : ""}</div>`; }).join("") : `<div class="empty-state" style="padding:20px;text-align:center;color:var(--text-secondary)">Tidak ada santri yang cocok.</div>`}</div>`;
}
// ── cek sambungan aplikasi tahfizh (secret TAHFIZH_KUNCI di Cloudflare) ──
function _psaTfzRingkas() {
  const t = PSA.tfz; if (!t) { setTimeout(psaCekTahfizh, 50); return "Memeriksa…"; }
  if (t.galat && !t.kunci) return `<span style="color:var(--text-secondary);font-size:12px">${_psaE(t.galat)}</span>`;
  if (!t.kunci) return '<span style="color:#b45309">Kunci belum dipasang</span>';
  if (t.galat) return '<span style="color:#dc2626">Kunci salah / gagal</span>';
  return `<span style="color:#16a34a">Tersambung</span><span style="display:block;font-size:12px;color:var(--text-secondary);font-weight:600">${t.cocok}/${t.total} nama cocok${t.belum.length ? " · ketuk untuk lihat" : ""}</span>`;
}
async function psaCekTahfizh() {
  if (PSA._tfzJalan) return; PSA._tfzJalan = true;
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch("/api/portal?b=cekTahfizh&r=Pa", { headers: { Authorization: "Bearer " + tok } });
    PSA.tfz = r.headers.get("content-type")?.includes("json") ? await r.json() : { galat: "Hanya bisa dicek di situs online" };
  } catch (e) { PSA.tfz = { galat: "Hanya bisa dicek di situs online" }; }
  PSA._tfzJalan = false; const el = qs("psa-tfz"); if (el) el.innerHTML = _psaTfzRingkas();
}
function psaInfoTahfizh() {
  const t = PSA.tfz; if (!t || !t.kunci || t.galat) { toast(t && t.galat ? "Sambungan gagal: " + t.galat : "Kunci TAHFIZH_KUNCI belum terpasang di Cloudflare", "error"); return; }
  if (!t.belum.length) { toast(`Semua ${t.total} santri cocok dengan aplikasi tahfizh`, "success"); return; }
  const isi = `<p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Nama santri berikut tidak ditemukan di aplikasi tahfizh (dicocokkan huruf demi huruf, tanpa spasi/tanda). Samakan ejaan nama di salah satu aplikasi supaya menu Hafalan Saya terisi.</p>${t.belum.map((x) => `<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border)"><span>${_psaE(x.nama)}</span><small style="color:var(--text-secondary)">${_psaE(x.kelas)}</small></div>`).join("")}`;
  openModal(`<h3>📖 Nama Belum Cocok (${t.belum.length})</h3>${isi}`);
}
function psaHtmlAtur() {
  const t = PSA.atur.tutup || [["21:00", "04:00"]], H = ["Ahd", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  return `<div class="card"><p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Di jam ini portal santri tertutup (tampil "Portal Sedang Istirahat") dan hasil murojaah tidak disimpan. Hari kosong = berlaku setiap hari. <b>Berlaku sekaligus untuk ketiga jenjang (Paket A, B&C Putra, B&C Putri)</b>; jenjang lain diatur dari ruangnya masing-masing (bawaan 21:00–04:00).</p>
    <div id="psa-jam">${t.map((x, i) => `<div class="psa-baris" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;padding:10px;border:1px solid var(--border);border-radius:12px">
      <input type="time" class="form-control" style="max-width:130px" value="${x[0]}"> s.d. <input type="time" class="form-control" style="max-width:130px" value="${x[1]}">
      <span style="display:flex;gap:4px;flex-wrap:wrap">${H.map((h, d) => `<label style="font-size:12px;display:flex;gap:2px;align-items:center"><input type="checkbox" value="${d}" ${Array.isArray(x[2]) && x[2].includes(d) ? "checked" : ""}>${h}</label>`).join("")}</span>
      <button class="btn btn-sm btn-outline" onclick="this.closest('.psa-baris').remove()">Hapus</button></div>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="psaTambahJam()">➕ Tambah Jam Tutup</button><button class="btn btn-accent" onclick="psaSimpanAtur()">💾 Simpan</button></div>
    <p style="font-size:12px;color:var(--text-secondary);margin-bottom:0">Contoh: 21:00–04:00 (malam, setiap hari) dan 07:30–12:00 Sen–Kam (jam pelajaran).</p></div>`;
}
function psaTambahJam() { PSA.atur = { ...PSA.atur, tutup: [...psaBacaJam(), ["07:30", "12:00", [1, 2, 3, 4]]] }; psaGambar(); }
function psaBacaJam() { return [...document.querySelectorAll("#psa-jam .psa-baris")].map((b) => { const i = b.querySelectorAll('input[type="time"]'), hari = [...b.querySelectorAll('input[type="checkbox"]:checked')].map((c) => +c.value); return hari.length ? [i[0].value, i[1].value, hari] : [i[0].value, i[1].value]; }).filter((x) => x[0] && x[1]); }
// gabungkan satu kunci kv ke ruang tertentu (bukan hanya ruang aktif) memakai sesi admin
async function _psaKvGabungRuang(ruang, kunci, isi) {
  if (typeof _KV_SENSITIF !== "undefined" && _KV_SENSITIF.test(kunci)) { await _kvServer("gabung", { r: ruang, kunci, isi }); return; }
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const r = await fetch(window.SUPABASE_URL + "/rest/v1/rpc/kv_gabung", { method: "POST", headers: { apikey: window.SUPABASE_ANON_KEY, Authorization: "Bearer " + (tok || window.SUPABASE_ANON_KEY), "Content-Type": "application/json", "x-ruang": ruang }, body: JSON.stringify({ p_kunci: kunci, p_isi: isi }) });
  if (!r.ok) throw new Error((await r.text()).slice(0, 160) || "Gagal menyimpan ke " + ruang);
}
async function psaSimpanAtur() {
  try { const tutup = psaBacaJam(); await _kvGabung("portal:atur", { tutup }); // ruang aktif dulu, lalu dua jenjang lainnya
    const lain = ["A", "Pa", "Pi"].filter((x) => x !== _psaRuang()), gagal = [];
    for (const x of lain) { try { await _psaKvGabungRuang(x, "portal:atur", { tutup }); } catch (e) { gagal.push(x); } }
    if (gagal.length) toast("Tersimpan, tetapi gagal untuk jenjang: " + gagal.join(", "), "warn"); PSA.atur.tutup = tutup; if (!gagal.length) toast("Jam buka portal disimpan untuk ketiga jenjang", "success"); psaGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
// ── Indikator Mutaba'ah (adab & ibadah harian) — bit tidak pernah dipakai ulang supaya catatan lama tidak tertukar ──
function psaHtmlAmal() {
  const a = _psaAmal();
  return `<div class="card"><p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Daftar amal yang dicentang santri setiap hari di menu Mutaba'ah. Indikator yang disembunyikan tidak tampil di HP santri, tetapi catatan lamanya tetap aman. Maksimal 16 indikator tambahan.</p>
    <div id="psa-amal">${a.map((x) => `<div class="psa-amal" data-b="${x.b}" style="display:flex;gap:8px;align-items:center;margin-bottom:8px;padding:8px 10px;border:1px solid var(--border);border-radius:12px;${x.mati ? "opacity:.55" : ""}">
      <input class="form-control" maxlength="40" value="${_psaE(x.n)}" style="flex:1">
      <label style="font-size:12px;display:flex;gap:4px;align-items:center;white-space:nowrap"><input type="checkbox" ${x.mati ? "" : "checked"}> Tampil</label></div>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="psaTambahAmal()">➕ Tambah Indikator</button><button class="btn btn-accent" onclick="psaSimpanAmal()">💾 Simpan</button></div></div>`;
}
function _psaBacaAmal() { return [...document.querySelectorAll("#psa-amal .psa-amal")].map((el) => ({ b: +el.dataset.b, n: el.querySelector('input.form-control').value.trim(), mati: !el.querySelector('input[type="checkbox"]').checked })).filter((x) => x.n).map((x) => (x.mati ? x : { b: x.b, n: x.n })); }
function psaTambahAmal() {
  const l = _psaBacaAmal(), pakai = new Set(_psaAmal().map((x) => x.b).concat(l.map((x) => x.b))); let b = 14; while (pakai.has(b) && b < 30) b++;
  if (b >= 30) { toast("Indikator tambahan sudah penuh (16). Sembunyikan atau ganti nama yang tidak dipakai.", "error"); return; }
  PSA.atur = { ...PSA.atur, amal: [...l, { b, n: "Indikator Baru" }] }; psaGambar();
  const el = document.querySelector('#psa-amal .psa-amal:last-child input.form-control'); if (el) { el.focus(); el.select(); }
}
async function psaSimpanAmal() {
  const amal = _psaBacaAmal(); if (!amal.filter((x) => !x.mati).length) { toast("Minimal satu indikator harus tampil", "error"); return; }
  try { await _kvGabung("portal:atur", { amal }); PSA.atur = { ...PSA.atur, amal }; toast("Indikator Mutaba'ah tersimpan", "success"); psaGambar(); } catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
// ── Akun Uji Coba: token santri maya dari server (khusus admin), dibuka di tab baru; tidak ada data yang tersimpan ──
async function psaUjiCoba() {
  const w = window.open("about:blank", "_blank");
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    if (!tok) throw new Error("sesi akun tidak ditemukan. Keluar lalu masuk lagi dengan akun (email) admin.");
    const r = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ aksi: "ujiToken", r: _psaRuang() }) });
    const d = await r.json(); if (!d.ok) throw new Error(d.galat || "Gagal");
    const url = `/portal?r=${_psaRuang()}#uji=${encodeURIComponent(d.token)}`; if (w) w.location = url; else location.href = url;
  } catch (e) { if (w) w.close(); toast("Akun uji coba gagal dibuka: " + e.message, "error"); }
}
async function psaReset(id) {
  const x = PSA.siswa.find((s) => s.id === id); if (!x) return;
  const ok = await konfirmasiTema(`PIN ${x.nama} akan dihapus dan semua HP yang memakai akun ini otomatis keluar (sidik jari ikut dihapus).\n\nSantri lalu masuk lagi dengan tanggal lahir dan membuat PIN baru. Poin dan klasemen tetap aman.`, { judul: "Reset PIN Santri", ikon: "🔑", teksYa: "Ya, Reset PIN" });
  if (!ok) return;
  try {
    // dikerjakan server (/api/kv resetPin): h:null, v+1, gagal/kunci/kx/sj/pr dikosongkan — anon tidak bisa lagi menulis portal:akun
    const d = await _kvServer("resetPin", { r: _psaRuang(), id }), a = PSA.akun[id] || {};
    PSA.akun = { ...PSA.akun, [id]: { ...a, h: null, v: d.v, sj: [] } }; toast("PIN " + x.nama + " sudah di-reset", "success"); psaGambar();
  } catch (e) { toast("Gagal reset: " + e.message, "error"); }
}
function psaSalin() { navigator.clipboard.writeText(_psaLink()).then(() => toast("Link disalin", "success")).catch(() => toast(_psaLink())); }
function psaBagikan() {
  const teks = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nAlhamdulillah, PKBM Al Umm Barabai membuka *Portal Santri* ${_psaNamaRuang()}: murojaah hafalan 30 juz dengan suara qari, tantangan harian, klasemen, kehadiran, dan layanan konsultasi.\n\nCara masuk:\n1. Buka ${_psaLink()}\n2. Pilih kelas dan nama\n3. Isi tanggal lahir\n4. Buat PIN 4 sampai 8 angka (rahasiakan)\n\nKalau lupa PIN atau tanggal lahir tidak cocok, tekan tombol Lapor Kendala di halaman masuk.\n\nJazakumullahu khairan.`;
  window.open("https://wa.me/?text=" + encodeURIComponent(teks), "_blank");
}
function psaSalinBelum() {
  const sudah = new Set(Object.keys(PSA.hari).map((k) => k.split("|")[0]));
  const belum = PSA.siswa.filter((x) => (!PSA.kelas || x.kelas === PSA.kelas) && !sudah.has(x.id));
  const teks = `Santri yang belum murojaah hari ini (${_psaHari()})${PSA.kelas ? " · " + PSA.kelas : ""}:\n` + belum.map((x, i) => `${i + 1}. ${x.nama} (${x.kelas})`).join("\n");
  navigator.clipboard.writeText(teks).then(() => toast(`${belum.length} nama disalin`, "success")).catch(() => toast("Gagal menyalin", "error"));
}

// ── tab Nilai & Olimpiade (diisi setelah psaGambar) ──
const _psaGambarDasar = psaGambar;
psaGambar = function () { _psaGambarDasar(); if (PSA.tab === "nilai") psaNilaiIsi(); if (PSA.tab === "olimpiade") psaOlIsi(); if (PSA.tab === "peta") psaPetaIsi(); if (PSA.tab === "setor") psaSsIsi(); if (PSA.tab === "musabaqah") psaMsIsi(); if (PSA.tab === "nasyid") psaNsIsi(); if (PSA.tab === "oba" && typeof psaObaIsi === "function") psaObaIsi(); };

// NILAI: salinan nilai rapor resmi (hitungNilaiAkhir + penyesuaian/katrol) → kv "portal:nilai", dibaca santri di portal
async function psaNilaiIsi() {
  const el = qs("psa-nilai"); if (!el) return;
  try {
    const [terbit, sem] = await Promise.all([_psaKv("portal:nilai"), supa.from("nilai_rapor").select("tahun_ajaran,semester").limit(2000)]);
    const daftar = [...new Set((sem.data || []).map((x) => x.tahun_ajaran + "|" + x.semester))].sort().reverse();
    el.innerHTML = `<p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Santri hanya melihat nilai setelah diterbitkan di sini. Nilai dihitung dengan rumus rapor yang sama (bobot per mapel dan penyesuaian nilai), lalu disalin ke portal. Kalau nilai diubah guru, tekan Terbitkan lagi.</p>
      <div style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary,#f4f4f5);margin-bottom:12px;font-size:13px">${terbit.sem && terbit.s ? `Sedang tampil di portal: <b>${_psaE(terbit.sem.replace("|", " · "))}</b> (diterbitkan ${new Date(terbit.t).toLocaleString("id-ID")}, ${Object.keys(terbit.s).length} santri)` : "Belum ada nilai yang diterbitkan ke portal."}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select class="form-control" id="psa-sem" style="max-width:240px">${daftar.map((d) => `<option value="${_psaE(d)}">${_psaE(d.replace("|", " · "))}</option>`).join("")}</select>
      <button class="btn btn-accent" onclick="psaTerbitNilai()">📤 Terbitkan ke Portal</button>${terbit.sem && terbit.s ? `<button class="btn btn-outline" onclick="psaTarikNilai()">Sembunyikan dari Portal</button>` : ""}</div>`;
  } catch (e) { el.innerHTML = `Gagal memuat: ${_psaE(e.message)}`; }
}
async function psaTerbitNilai() {
  const sem = (qs("psa-sem") || {}).value; if (!sem) return toast("Belum ada data nilai", "error");
  const [ta, smt] = sem.split("|");
  const ok = await konfirmasiTema(`Nilai rapor ${ta} semester ${smt} akan ditampilkan ke setiap santri (hanya nilainya sendiri) di Portal Santri.`, { judul: "Terbitkan Nilai", ikon: "📤", teksYa: "Ya, Terbitkan" });
  if (!ok) return;
  try {
    if (typeof ensureLookups === "function") await ensureLookups();
    if (typeof ktrMuat === "function") await ktrMuat();
    const data = []; // diambil bertahap: database membatasi 1000 baris per permintaan
    for (let i = 0; ; i += 1000) { const { data: d, error } = await supa.from("nilai_rapor").select("*").eq("tahun_ajaran", ta).eq("semester", smt).order("id").range(i, i + 999); if (error) throw error; data.push(...(d || [])); if (!d || d.length < 1000) break; }
    const nm = Object.fromEntries(((typeof LOOKUP !== "undefined" && LOOKUP.mapel) || []).map((m) => [m.id, m.nama_mapel]));
    const aktif = new Set(PSA.siswa.map((s) => s.id)), s = {};
    (data || []).forEach((r) => { if (!aktif.has(r.siswa_id)) return; const h = hitungNilaiAkhir(r); if (!h || !(h.nilaiAkhir > 0)) return; (s[r.siswa_id] = s[r.siswa_id] || []).push([nm[r.mapel_id] || "Mapel", h.nilaiAkhir]); });
    Object.values(s).forEach((x) => x.sort((a, b) => a[0].localeCompare(b[0])));
    await _kvGabung("portal:nilai", { sem, t: Date.now(), s });
    toast(`Nilai ${Object.keys(s).length} santri diterbitkan ke portal`, "success"); psaNilaiIsi();
  } catch (e) { toast("Gagal menerbitkan: " + e.message, "error"); }
}
async function psaTarikNilai() {
  if (!(await konfirmasiTema("Nilai tidak akan tampil lagi di Portal Santri sampai diterbitkan ulang.", { judul: "Sembunyikan Nilai", ikon: "🙈", teksYa: "Ya, Sembunyikan" }))) return;
  try { await _kvGabung("portal:nilai", { sem: null, s: null, t: Date.now() }); toast("Nilai disembunyikan dari portal", "success"); psaNilaiIsi(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// OLIMPIADE: bank soal per ruang kv "olimpiade:soal" { id: { kat, jj, mapel, tanya, opsi:[4], kunci, bahas, oleh, t } }
const PSO = { kat: "umum", bank: {} };
async function psaOlIsi() {
  const el = qs("psa-ol"); if (!el) return;
  try { PSO.bank = await _psaKv("olimpiade:soal"); } catch (e) { el.innerHTML = `<div class="card">Gagal memuat: ${_psaE(e.message)}</div>`; return; }
  const semua = Object.entries(PSO.bank).filter(([, v]) => v), isi = semua.filter(([, v]) => v.kat === PSO.kat).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  const JJ = { semua: "Semua Jenjang", A: "Paket A", B: "Paket B", C: "Paket C" };
  el.innerHTML = `<div class="card"><p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Bank soal olimpiade untuk santri ruang ini. Santri mendapat 10 soal acak sesuai jenjangnya; jawaban dinilai di server. Soal bisa diambil dari soal OSN/KSM tahun lalu yang Antum miliki.</p>
    <div class="pwl-tab">${[["umum", "Mapel Umum"], ["diniyyah", "Diniyyah"]].map(([k, n]) => `<button class="${PSO.kat === k ? "on" : ""}" onclick="PSO.kat='${k}';psaOlIsi()">${n} (${semua.filter(([, v]) => v.kat === k).length})</button>`).join("")}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin:10px 0"><select class="form-control" id="pso-jj">${Object.entries(JJ).map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select><input class="form-control" id="pso-mapel" placeholder="Mapel (mis. Matematika, Fiqih)"></div>
    <textarea class="form-control" id="pso-teks" rows="9" placeholder="Tempel satu atau banyak soal, dipisah baris kosong. Contoh:&#10;&#10;Hasil dari 12 x 12 adalah ...&#10;A. 124&#10;B. 144&#10;C. 154&#10;D. 164&#10;Kunci: B&#10;Pembahasan: 12 x 12 = 144"></textarea>
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-accent" onclick="psaOlSimpan()">💾 Simpan Soal</button><span id="pso-info" style="font-size:12px;color:var(--text-secondary);align-self:center"></span></div></div>
    <div class="card"><b>${isi.length} soal ${PSO.kat === "umum" ? "Mapel Umum" : "Diniyyah"}</b>${isi.map(([id, v], i) => `<div style="padding:10px 0;border-bottom:1px solid var(--border)"><div style="display:flex;gap:8px;justify-content:space-between"><small style="color:var(--text-secondary)">${i + 1}. ${_psaE(JJ[v.jj || "semua"])}${v.mapel ? " · " + _psaE(v.mapel) : ""}</small><button class="btn btn-sm btn-outline" onclick="psaOlHapus('${id}')">Hapus</button></div><div style="white-space:pre-line;font-size:13px;margin:4px 0" dir="auto">${_psaE(v.tanya)}</div><div style="font-size:12px">${v.opsi.map((o, k) => `<span style="margin-right:10px;${k === +v.kunci ? "font-weight:800;color:#16a34a" : ""}">${"ABCD"[k]}. ${_psaE(o)}</span>`).join("")}</div></div>`).join("") || `<p style="color:var(--text-secondary);font-size:13px">Belum ada soal.</p>`}</div>`;
}
function psaOlParse(teks) {
  return teks.split(/\n\s*\n/).map((blok) => {
    const baris = blok.split("\n").map((b) => b.trim()).filter(Boolean), opsi = [], tanya = []; let kunci = -1, bahas = "";
    baris.forEach((b) => { let m; if ((m = b.match(/^([A-Da-d])[.)]\s*(.+)$/)) && tanya.length) opsi["ABCD".indexOf(m[1].toUpperCase())] = m[2]; else if ((m = b.match(/^kunci\s*[:=]\s*([A-Da-d])/i))) kunci = "ABCD".indexOf(m[1].toUpperCase()); else if ((m = b.match(/^pembahasan\s*[:=]\s*(.+)$/i))) bahas = m[1]; else if (!opsi.length) tanya.push(b); });
    return { tanya: tanya.join("\n"), opsi, kunci, bahas };
  }).filter((s) => s.tanya || s.opsi.length);
}
async function psaOlSimpan() {
  const soal = psaOlParse(qs("pso-teks").value), salah = soal.findIndex((s) => !s.tanya || s.opsi.filter(Boolean).length !== 4 || s.kunci < 0);
  if (!soal.length) return toast("Belum ada soal yang ditempel", "error");
  if (salah >= 0) return (qs("pso-info").textContent = `Soal ke-${salah + 1} belum lengkap: perlu pertanyaan, pilihan A–D, dan baris "Kunci: X".`);
  const jj = qs("pso-jj").value, mapel = qs("pso-mapel").value.trim(), oleh = (STATE.guru && STATE.guru.nama) || "", isi = {};
  soal.forEach((s, i) => { isi[Date.now().toString(36) + i + Math.random().toString(36).slice(2, 5)] = { ...s, kat: PSO.kat, jj, mapel, oleh, t: Date.now() }; });
  try { await _kvGabung("olimpiade:soal", isi); toast(`${soal.length} soal disimpan`, "success"); psaOlIsi(); } catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
async function psaOlHapus(id) {
  if (!(await konfirmasiTema("Soal ini akan dihapus dari bank soal olimpiade.", { judul: "Hapus Soal", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { await _kvGabung("olimpiade:soal", { [id]: null }); toast("Soal dihapus", "success"); psaOlIsi(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ── PETA HAFALAN (untuk ustadz halaqah): dari kv "muroj:peta" yang diisi Portal Santri (murojaah, ulang ayat, ziyadah) ──
let _psaSurah = null;
const _psaNmSurah = (n) => (_psaSurah && _psaSurah[n] ? _psaSurah[n][1] : "Surah " + n);
const _psaTgl = (n) => { const d = new Date(Date.now() + 8 * 3600e3 - n * 864e5); return d.toISOString().slice(0, 10); };
function _psaRingkasPeta(p) {
  p = p || {}; const hari = _psaTgl(0), batas = _psaTgl(6);
  const lemah = Object.entries(p.ps || {}).filter(([, v]) => v[1] >= 3).map(([k, v]) => ({ s: +k, b: v[0], n: v[1], p: Math.round((v[0] / v[1]) * 100) })).sort((a, b) => a.p - b.p || b.n - a.n);
  return { lemah, zy7: Object.entries(p.zy || {}).filter(([t]) => t >= batas).reduce((a, [, n]) => a + (+n || 0), 0), zyHari: +(p.zy || {})[hari] || 0, zt: +p.zt || 0, tz: +p.tz || 3, ul: (p.ul || []).length, ulJatuh: (p.ul || []).filter((u) => u[2] <= hari).length };
}
async function psaPetaIsi() {
  const el = qs("psa-peta"); if (!el) return;
  try {
    const [peta, sj] = await Promise.all([_psaKv("muroj:peta"), _psaSurah ? null : fetch("assets/quran/surah.json").then((r) => r.json()).catch(() => null)]);
    if (sj) _psaSurah = sj; PSA.peta = peta;
    const daftar = PSA.siswa.filter((x) => !PSA.kelas || x.kelas === PSA.kelas).map((x) => ({ ...x, r: _psaRingkasPeta(peta[x.id]) }));
    const agg = {}; daftar.forEach((x) => Object.entries((peta[x.id] || {}).ps || {}).forEach(([k, v]) => { const a = agg[k] || [0, 0, 0]; agg[k] = [a[0] + v[0], a[1] + v[1], a[2] + 1]; }));
    const sulit = Object.entries(agg).filter(([, v]) => v[1] >= 5).map(([k, v]) => ({ s: +k, p: Math.round((v[0] / v[1]) * 100), n: v[1], o: v[2] })).sort((a, b) => a.p - b.p).slice(0, 10);
    const warna = (p) => (p >= 85 ? "#16a34a" : p >= 60 ? "#d97706" : "#dc2626");
    const kelasList = [...new Set(PSA.siswa.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
    const aktif = daftar.filter((x) => x.r.lemah.length || x.r.zt || x.r.ul);
    el.innerHTML = `<div class="card"><div class="psa-kls"><button class="${!PSA.kelas ? "on" : ""}" style="${!PSA.kelas ? "background:var(--accent,#1546a8)" : ""}" onclick="PSA.kelas='';psaGambar()">Semua Kelas</button>${kelasList.map((k) => `<button class="${PSA.kelas === k ? "on" : ""}" style="${PSA.kelas === k ? "background:" + _psaWk(k) : ""}" onclick="PSA.kelas='${_psaE(k)}';psaGambar()"><i style="background:${PSA.kelas === k ? "#fff" : _psaWk(k)}"></i>${_psaE(k)}</button>`).join("")}</div>
      <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary)">Diisi otomatis dari Portal Santri: persentase benar murojaah per surah, ayat yang pernah salah (diulang 1, 3, 7 hari), dan ziyadah (hafalan baru) yang dicatat santri sendiri. Ziyadah di sini catatan latihan, bukan pengganti setoran ke ustadz.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-outline" onclick="psaSalinPeta()">📋 Salin Laporan untuk Ustadz</button></div></div>
    <div class="card"><h3 style="margin:0 0 8px">Surah Paling Sering Salah${PSA.kelas ? " · " + _psaE(PSA.kelas) : ""}</h3>${sulit.length ? sulit.map((x) => `<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--border-color,#e5e7eb)"><b style="flex:1">${_psaE(_psaNmSurah(x.s))}</b><small style="color:var(--text-secondary)">${x.o} santri · ${x.n} soal</small><div style="width:110px;height:8px;border-radius:9px;background:#eef2f7;overflow:hidden"><i style="display:block;height:100%;width:${x.p}%;background:${warna(x.p)}"></i></div><b style="width:42px;text-align:right;color:${warna(x.p)}">${x.p}%</b></div>`).join("") : '<p style="margin:0;color:var(--text-secondary)">Belum cukup data (minimal 5 soal per surah).</p>'}</div>
    <div class="card"><h3 style="margin:0 0 8px">Per Santri · ${aktif.length} dari ${daftar.length} sudah ada data</h3>${aktif.length ? aktif.map((x) => `<div class="psa-row"><div class="psa-av" style="--w:${_psaWk(x.kelas)}">${_psaE(x.nama.trim()[0] || "?")}</div><div class="psa-nm"><b>${_psaE(x.nama)}</b><small>${x.r.lemah.slice(0, 3).map((l) => `<span class="psa-chip" style="background:${warna(l.p)}1a;color:${warna(l.p)}">${_psaE(_psaNmSurah(l.s))} ${l.p}%</span>`).join("") || '<span class="psa-chip">Belum ada surah lemah</span>'}</small></div>
      <div class="psa-st"><span><b>${x.r.zyHari}/${x.r.tz}</b><small>Ziyadah Hari Ini</small></span><span><b>${x.r.zy7}</b><small>Ayat 7 Hari</small></span><span><b>${x.r.ulJatuh}/${x.r.ul}</b><small>Ayat Diulang</small></span></div></div>`).join("") : '<p style="margin:0;color:var(--text-secondary)">Belum ada santri yang memakai fitur ini.</p>'}</div>`;
  } catch (e) { el.innerHTML = `<div class="card">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
function psaSalinPeta() {
  const peta = PSA.peta || {}, daftar = PSA.siswa.filter((x) => !PSA.kelas || x.kelas === PSA.kelas).map((x) => ({ ...x, r: _psaRingkasPeta(peta[x.id]) })).filter((x) => x.r.lemah.length || x.r.zt);
  const teks = `Laporan Peta Hafalan Portal Santri (${_psaTgl(0)})${PSA.kelas ? " - " + PSA.kelas : ""}\n\n` + daftar.map((x, i) => `${i + 1}. ${x.nama} (${x.kelas})\n   Ziyadah 7 hari: ${x.r.zy7} ayat, ayat perlu diulang: ${x.r.ulJatuh}\n   Perlu diperkuat: ${x.r.lemah.slice(0, 3).map((l) => _psaNmSurah(l.s) + " " + l.p + "%").join(", ") || "-"}`).join("\n") + "\n\nPersentase = jawaban benar murojaah per surah.";
  navigator.clipboard.writeText(teks).then(() => toast(`Laporan ${daftar.length} santri disalin`, "success")).catch(() => toast("Gagal menyalin", "error"));
}

// ── MUSABAQAH: rekaman hafalan santri (Google Drive Arsip PKBM/11 Portal Santri/Musabaqah) dinilai ustadz ──
//    kv "muroj:rekam" { <rid>: { sid, nama, kelas, s, a1, a2, t, tgl, f, d, n } } — nilai ditulis per rid (digabung, tidak menimpa rekaman lain)
const PSA_RUBRIK = [["h", "Kelancaran Hafalan", 50], ["tj", "Tajwid", 25], ["fs", "Fashahah (Makhraj)", 15], ["ad", "Adab & Suara", 10]];
const PSM = { st: "tunggu", data: {} };
async function psaMsIsi() {
  const el = qs("psa-ms"); if (!el) return;
  try {
    const [data, sj] = await Promise.all([_psaKv("muroj:rekam"), _psaSurah ? null : fetch("assets/quran/surah.json").then((r) => r.json()).catch(() => null)]);
    if (sj) _psaSurah = sj; PSM.data = data; psaMsGambar();
  } catch (e) { el.innerHTML = `<div class="card">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
function psaMsGambar() {
  const el = qs("psa-ms"); if (!el) return;
  const semua = Object.entries(PSM.data).filter(([, x]) => x && x.sid && (!PSA.kelas || x.kelas === PSA.kelas)).sort((a, b) => b[1].t - a[1].t);
  const daftar = semua.filter(([, x]) => (PSM.st === "tunggu" ? !x.n : !!x.n));
  const kelasList = [...new Set(PSA.siswa.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  el.innerHTML = `<div class="card"><div class="psa-kls"><button class="${!PSA.kelas ? "on" : ""}" style="${!PSA.kelas ? "background:var(--accent,#1546a8)" : ""}" onclick="PSA.kelas='';psaMsGambar()">Semua Kelas</button>${kelasList.map((k) => `<button class="${PSA.kelas === k ? "on" : ""}" style="${PSA.kelas === k ? "background:" + _psaWk(k) : ""}" onclick="PSA.kelas='${_psaE(k)}';psaMsGambar()"><i style="background:${PSA.kelas === k ? "#fff" : _psaWk(k)}"></i>${_psaE(k)}</button>`).join("")}</div>
      <div class="pwl-tab" style="margin-top:8px"><button class="${PSM.st === "tunggu" ? "on" : ""}" onclick="PSM.st='tunggu';psaMsGambar()">Menunggu Penilaian (${semua.filter(([, x]) => !x.n).length})</button><button class="${PSM.st === "nilai" ? "on" : ""}" onclick="PSM.st='nilai';psaMsGambar()">Sudah Dinilai (${semua.filter(([, x]) => x.n).length})</button></div>
      <p style="margin:8px 0 0;font-size:13px;color:var(--text-secondary)">Santri merekam bacaan dari hafalan di Portal Santri (maksimal 3 rekaman per hari). Nilai: Kelancaran Hafalan 50, Tajwid 25, Fashahah 15, Adab & Suara 10. Nilai dan catatan langsung terlihat oleh santri dan orang tua.</p></div>
    ${daftar.length ? daftar.map(([rid, x]) => `<div class="card psa-ms" id="ms-${rid}"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="psa-av" style="--w:${_psaWk(x.kelas)}">${_psaE((x.nama || "?").trim()[0])}</div><div style="flex:1;min-width:180px"><b>${_psaE(x.nama)}</b> <span class="psa-chip" style="background:${_psaWk(x.kelas)}1a;color:${_psaWk(x.kelas)}">${_psaE(x.kelas)}</span><div style="font-size:13px;color:var(--text-secondary)">${_psaE(_psaNmSurah(x.s))} ayat ${x.a1}${x.a2 > x.a1 ? "–" + x.a2 : ""} · ${_psaE(x.tgl)}${x.d ? " · " + Math.floor(x.d / 60) + ":" + String(x.d % 60).padStart(2, "0") : ""}</div></div>
        <button class="btn btn-outline btn-sm" onclick="psaMsDengar('${rid}')">▶️ Dengarkan</button></div>
      <div id="msa-${rid}" style="margin-top:8px"></div>
      <div class="psa-ms-nilai">${PSA_RUBRIK.map(([k, n, m]) => `<label><span>${n} <small>(0–${m})</small></span><input class="form-control" inputmode="numeric" data-k="${k}" data-m="${m}" value="${x.n && x.n[k] != null ? x.n[k] : ""}" oninput="psaMsHitung('${rid}')"></label>`).join("")}<label class="lebar"><span>Catatan untuk santri</span><input class="form-control" data-k="c" maxlength="300" value="${_psaE((x.n && x.n.c) || "")}" placeholder="Misalnya: perhatikan mad di ayat 5"></label></div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><b id="mst-${rid}">Total: ${x.n ? x.n.tot : "–"}</b>${x.n ? `<small style="color:var(--text-secondary)">Dinilai ${_psaE(x.n.oleh || "")} · ${_psaE(x.n.tgl || "")}</small>` : ""}<button class="btn btn-accent btn-sm" style="margin-left:auto" onclick="psaMsSimpan('${rid}')">💾 Simpan Nilai</button></div></div>`).join("") : `<div class="card empty-state" style="text-align:center;color:var(--text-secondary)">${PSM.st === "tunggu" ? "Tidak ada rekaman yang menunggu penilaian." : "Belum ada rekaman yang dinilai."}</div>`}`;
  if (!document.getElementById("psa-ms-gaya")) { const st = document.createElement("style"); st.id = "psa-ms-gaya"; st.textContent = ".psa-ms-nilai{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:10px}.psa-ms-nilai label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:600}.psa-ms-nilai label.lebar{grid-column:1/-1}.psa-ms-nilai small{font-weight:400;color:var(--text-secondary)}"; document.head.appendChild(st); }
}
function _psaMsBaca(rid) {
  const kotak = qs("ms-" + rid), n = {}; let galat = "";
  kotak.querySelectorAll("input[data-k]").forEach((i) => { const k = i.dataset.k; if (k === "c") { n.c = i.value.trim().slice(0, 300); return; } const v = i.value.trim(); if (v === "") { galat = "Isi semua nilai"; return; } const x = Number(v.replace(",", ".")); if (!(x >= 0 && x <= +i.dataset.m)) galat = "Nilai di luar batas"; n[k] = Math.round(x * 10) / 10; });
  n.tot = Math.round(PSA_RUBRIK.reduce((t, [k]) => t + (+n[k] || 0), 0) * 10) / 10; return { n, galat };
}
function psaMsHitung(rid) { const { n } = _psaMsBaca(rid); const el = qs("mst-" + rid); if (el) el.textContent = "Total: " + n.tot; }
async function psaMsDengar(rid) {
  const x = PSM.data[rid], el = qs("msa-" + rid); if (!x || !el) return;
  el.innerHTML = '<small style="color:var(--text-secondary)">Memuat rekaman dari Arsip PKBM…</small>';
  try {
    const j = await _arsipKirim({ aksi: "lihat", id: x.f });
    const bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    el.innerHTML = `<audio controls autoplay style="width:100%" src="${URL.createObjectURL(new Blob([u8], { type: j.mime }))}"></audio>`;
  } catch (e) { el.innerHTML = `<small style="color:#dc2626">Gagal memutar: ${_psaE(e.message)}</small>`; }
}
async function psaMsSimpan(rid) {
  const x = PSM.data[rid]; if (!x) return;
  const { n, galat } = _psaMsBaca(rid); if (galat) return toast(galat + " (lihat batas tiap aspek)", "error");
  n.oleh = (typeof STATE !== "undefined" && STATE.guruNama) || "Ustadz"; n.tgl = _psaTgl(0);
  try { await _kvGabung("muroj:rekam", { [rid]: { ...x, n } }); PSM.data[rid] = { ...x, n }; toast("Nilai tersimpan, santri dan orang tua bisa melihatnya", "success"); psaMsGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}

// ── REKAMAN SETOR SUARA (khusus admin utama): rekaman latihan Setor Suara/Tarteel yang disimpan diam-diam ──
//    kv "muroj:setor" { rid: { sid, nama, kelas, s, a1, a2, juz, n, b, t, w, tgl, f, d } } · Drive: Arsip PKBM/11 Portal Santri/Setor Suara
const PSS = { data: {}, cari: "" };
async function psaSsIsi() {
  const el = qs("psa-ss"); if (!el) return;
  if (!(typeof isAdmin === "function" && isAdmin())) { el.innerHTML = '<div class="card">Khusus admin.</div>'; return; }
  try {
    const [data, sj] = await Promise.all([_psaKv("muroj:setor"), _psaSurah ? null : fetch("assets/quran/surah.json").then((r) => r.json()).catch(() => null)]);
    if (sj) _psaSurah = sj; PSS.data = data; psaSsGambar();
  } catch (e) { el.innerHTML = `<div class="card">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
function psaSsGambar() {
  const el = qs("psa-ss"); if (!el) return;
  const k = PSS.cari.toLowerCase(), semua = Object.entries(PSS.data).filter(([, x]) => x && x.sid && (!PSA.kelas || x.kelas === PSA.kelas) && (!k || String(x.nama).toLowerCase().includes(k))).sort((a, b) => (b[1].tgl || "").localeCompare(a[1].tgl || "") || b[0].localeCompare(a[0]));
  const kelasList = [...new Set(PSA.siswa.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  const nmS = (n) => (_psaSurah && _psaSurah[n] ? _psaSurah[n][1] : "Surah " + n);
  el.innerHTML = `<div class="card"><div class="psa-kls"><button style="${!PSA.kelas ? "background:var(--accent,#1546a8);color:#fff" : ""}" onclick="PSA.kelas='';psaSsGambar()">Semua Kelas</button>${kelasList.map((kl) => `<button style="${PSA.kelas === kl ? "background:" + _psaWk(kl) + ";color:#fff" : ""}" onclick="PSA.kelas='${_psaE(kl)}';psaSsGambar()"><i style="background:${_psaWk(kl)}"></i>${_psaE(kl)}</button>`).join("")}</div>
      <div class="psa-alat"><input class="form-control" placeholder="Cari nama santri" value="${_psaE(PSS.cari)}" oninput="PSS.cari=this.value;clearTimeout(PSS._t);PSS._t=setTimeout(psaSsGambar,250)"></div>
      <p style="margin:0;font-size:13px;color:var(--text-secondary)">🔒 Hanya admin utama yang melihat halaman ini. Rekaman diambil otomatis saat santri memakai Sima'an Mandiri (mode Hafalan atau Tarteel) (maksimal 5 per santri per hari), tersimpan di Arsip PKBM / 11 Portal Santri / Setor Suara. Di Portal Santri dan Portal Wali tidak ada pemberitahuan rekaman. Angka kata cocok adalah perkiraan pengenal suara, bukan nilai.</p></div>
    ${semua.length ? semua.slice(0, 150).map(([rid, x]) => `<div class="card" style="padding:12px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="psa-av" style="background:${_psaWk(x.kelas)}">${_psaE((x.nama || "?").trim()[0])}</div><div style="flex:1;min-width:180px"><b>${_psaE(x.nama)}</b> <span class="psa-chip" style="background:${_psaWk(x.kelas)}1a;color:${_psaWk(x.kelas)}">${_psaE(x.kelas || "")}</span><br><small style="color:var(--text-secondary)">${_psaE(x.tgl)} · ${_psaE(nmS(x.s))} ayat ${x.a1}–${x.a2} · ${x.w === "tarteel" ? "Mode Tarteel" : "Mode Setor"} · ${x.b}/${x.t} kata cocok${x.d ? " · " + Math.round(x.d / 60) + " menit " + (x.d % 60) + " detik" : ""}</small></div>
      <button class="btn btn-outline btn-sm" onclick="psaSsDengar('${rid}')">▶️ Dengarkan</button></div><div id="ssa-${rid}" style="margin-top:8px"></div></div>`).join("") : '<div class="card empty-state">Belum ada rekaman Setor Suara.</div>'}`;
}
async function psaSsDengar(rid) {
  const x = PSS.data[rid], el = qs("ssa-" + rid); if (!x || !el) return;
  el.innerHTML = '<small style="color:var(--text-secondary)">Memuat rekaman dari Arsip PKBM…</small>';
  try {
    const j = await _arsipKirim({ aksi: "lihat", id: x.f });
    const bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    el.innerHTML = `<audio controls autoplay style="width:100%" src="${URL.createObjectURL(new Blob([u8], { type: j.mime }))}"></audio>`;
  } catch (e) { el.innerHTML = `<small style="color:#dc2626">Gagal memutar: ${_psaE(e.message)}</small>`; }
}

// ── cek sambungan rekaman santri → Google Drive (secret Cloudflare ARSIP_KUNCI = Script Property BOT_KUNCI) ──
async function psaCekArsip() {
  const el = qs("psa-arsip"); if (el) el.textContent = "Memeriksa…";
  let t;
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch("/api/portal?b=cekArsip", { headers: { Authorization: "Bearer " + tok } });
    const d = r.headers.get("content-type")?.includes("json") ? await r.json() : { galat: "Hanya bisa dicek di situs online" };
    t = d.ok ? '<span style="color:#16a34a">Tersambung</span><span style="display:block;font-size:12px;color:var(--text-secondary);font-weight:600">Folder dibuat saat rekaman pertama masuk</span>'
      : `<span style="color:#dc2626">${_psaE(d.galat || "Gagal")}</span>`;
  } catch (e) { t = '<span style="color:#dc2626">Hanya bisa dicek di situs online</span>'; }
  PSA.arsip = t; const e2 = qs("psa-arsip"); if (e2) e2.innerHTML = t;
}

// ── NASYID AL-UMM (admin): unggah ke Google Drive "11 Portal Santri/Nasyid Al-Umm", santri hanya bisa mendengar ──
//    Daftar di kv "nasyid:daftar" lewat /api/nasyid (functions/api/nasyid.js). Perlu skrip Arsip PKBM versi dengan aksi nasyidAmbil.
async function _psaNsApi(isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const r = await fetch("/api/nasyid" + (isi ? "" : "?semua=1"), isi ? { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify(isi) } : { headers: { Authorization: "Bearer " + tok } });
  const d = r.headers.get("content-type")?.includes("json") ? await r.json() : { ok: false, galat: "Hanya bisa di situs online" };
  if (!d.ok) throw new Error(d.galat || "Gagal"); return d.daftar || [];
}
const _psaDurasi = (d) => d ? Math.floor(d / 60) + ":" + String(Math.round(d % 60)).padStart(2, "0") : "";
async function psaNsIsi() {
  const el = qs("psa-ns"); if (!el) return;
  try { PSA.ns = (await _psaNsApi()).sort((a, b) => (a.urut || 0) - (b.urut || 0)); } catch (e) { el.innerHTML = `<div class="card">${_psaE(e.message)}</div>`; return; }
  el.innerHTML = `<div class="card"><p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Nasyid diputar di Portal Santri (menu Nasyid Al-Umm). Santri hanya bisa mendengar, tidak ada tombol unduh. Berkas disimpan di Google Drive <b>Arsip PKBM › 11 Portal Santri › Nasyid Al-Umm</b>. Format MP3 / M4A, sebaiknya di bawah 6 MB supaya ringan.</p>
    <div class="psa-alat"><input id="psa-ns-judul" class="form-control" placeholder="Judul Nasyid" maxlength="80"><input id="psa-ns-ket" class="form-control" placeholder="Keterangan (opsional), mis. Munsyid" maxlength="120"></div>
    <div class="psa-alat"><input id="psa-ns-berkas" type="file" accept="audio/*,.mp3,.m4a" class="form-control"><button class="btn btn-accent" id="psa-ns-unggah" onclick="psaNsUnggah()">⬆️ Unggah Nasyid</button></div></div>
    <div class="card">${PSA.ns.length ? PSA.ns.map((x, i) => `<div class="psa-row" style="grid-template-columns:40px minmax(0,1fr) auto"><span class="psa-i3d" style="--a:#d9f99d;--b:#16a34a;--c:#14532d;width:36px;height:36px;font-size:17px">🎵</span>
      <div style="min-width:0"><b style="display:block${x.sembunyi ? ";opacity:.5" : ""}">${_psaE(x.judul)}</b><small style="color:var(--text-secondary)">${_psaE(x.ket || "")}${x.d ? " · " + _psaDurasi(x.d) : ""}${x.sembunyi ? " · Disembunyikan" : ""}</small></div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end"><button class="btn btn-sm btn-outline" title="Dengarkan" onclick="psaNsDengar('${x.id}',this)">▶</button><button class="btn btn-sm btn-outline" title="Naikkan" ${i ? "" : "disabled"} onclick="psaNsGeser(${i},-1)">↑</button><button class="btn btn-sm btn-outline" title="Turunkan" ${i < PSA.ns.length - 1 ? "" : "disabled"} onclick="psaNsGeser(${i},1)">↓</button>
        <button class="btn btn-sm btn-outline" onclick="psaNsUbah('${x.id}')">✏️ Ubah</button><button class="btn btn-sm btn-outline" onclick="psaNsSembunyi('${x.id}',${!x.sembunyi})">${x.sembunyi ? "👁️ Tampilkan" : "🙈 Sembunyikan"}</button><button class="btn btn-sm btn-outline" onclick="psaNsHapus('${x.id}')">🗑️</button></div></div>`).join("") : '<p style="margin:0;color:var(--text-secondary)">Belum ada nasyid. Unggah yang pertama di atas.</p>'}</div>`;
}
async function psaNsUnggah() {
  const judul = qs("psa-ns-judul").value.trim(), ket = qs("psa-ns-ket").value.trim(), f = qs("psa-ns-berkas").files[0], b = qs("psa-ns-unggah");
  if (!judul) return toast("Isi judul nasyid dulu", "error");
  if (!f) return toast("Pilih berkas audio dulu", "error");
  if (f.size > 20 * 1024 * 1024) return toast("Berkas lebih dari 20 MB, kecilkan dulu", "error");
  b.disabled = true; b.textContent = "Mengunggah…";
  try {
    const d = await new Promise((res) => { const a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => res(isFinite(a.duration) ? a.duration : 0); a.onerror = () => res(0); a.src = URL.createObjectURL(f); setTimeout(() => res(0), 8000); });
    const up = await arsipUnggah(f, { jalur: ["11 Portal Santri", "Nasyid Al-Umm"], nama: judul, ket: "Nasyid Al-Umm untuk Portal Santri" });
    await _psaNsApi({ aksi: "simpan", id: up.id, judul, ket, d, urut: (PSA.ns || []).reduce((m, x) => Math.max(m, x.urut || 0), 0) + 1 });
    toast("Nasyid tersimpan dan tampil di Portal Santri", "success"); psaNsIsi();
  } catch (e) { toast("Gagal mengunggah: " + e.message, "error"); b.disabled = false; b.textContent = "⬆️ Unggah Nasyid"; }
}
async function psaNsUbah(id) {
  const x = (PSA.ns || []).find((n) => n.id === id); if (!x) return;
  const judul = await promptTema("Judul Nasyid", x.judul); if (judul == null || !String(judul).trim()) return;
  const ket = await promptTema("Keterangan (boleh kosong)", x.ket || ""); if (ket == null) return;
  try { await _psaNsApi({ aksi: "simpan", id, judul: String(judul).trim(), ket: String(ket).trim(), urut: x.urut, d: x.d }); toast("Disimpan", "success"); psaNsIsi(); } catch (e) { toast(e.message, "error"); }
}
async function psaNsSembunyi(id, v) { try { await _psaNsApi({ aksi: "sembunyi", id, v }); psaNsIsi(); } catch (e) { toast(e.message, "error"); } }
async function psaNsHapus(id) {
  const x = (PSA.ns || []).find((n) => n.id === id); if (!x) return;
  if (!(await konfirmasiTema(`Hapus "${x.judul}" dari daftar Portal Santri? Berkasnya tetap ada di Google Drive.`))) return;
  try { await _psaNsApi({ aksi: "hapus", id }); toast("Dihapus dari daftar", "success"); psaNsIsi(); } catch (e) { toast(e.message, "error"); }
}
async function psaNsGeser(i, arah) {
  const L = PSA.ns, j = i + arah; if (!L[j]) return;
  const a = L[i], b = L[j];
  try { await _psaNsApi({ aksi: "simpan", id: a.id, judul: a.judul, ket: a.ket, d: a.d, urut: j + 1 }); await _psaNsApi({ aksi: "simpan", id: b.id, judul: b.judul, ket: b.ket, d: b.d, urut: i + 1 }); psaNsIsi(); } catch (e) { toast(e.message, "error"); }
}
async function psaNsDengar(id, btn) {
  if (PSA._nsA) { PSA._nsA.pause(); const lama = PSA._nsId; PSA._nsA = null; PSA._nsId = null; document.querySelectorAll("#psa-ns button[title=Dengarkan]").forEach((x) => (x.textContent = "▶")); if (lama === id) return; }
  btn.textContent = "…";
  try {
    const r = await fetch("/api/nasyid?f=" + encodeURIComponent(id)); if (!r.ok) throw new Error(await r.text());
    const a = new Audio(URL.createObjectURL(await r.blob())); PSA._nsA = a; PSA._nsId = id; a.onended = () => (btn.textContent = "▶"); await a.play(); btn.textContent = "⏸";
  } catch (e) { btn.textContent = "▶"; toast("Gagal memutar: " + e.message, "error"); }
}

// ── HAFALAN SANTRI (jenjang tanpa aplikasi tahfizh, mis. B&C Putri): admin menempel daftar dari WA → dicocokkan → kv "portal:hafalan" ──
function psaHtmlHafal() { setTimeout(psaHfIsi, 0); return `<div id="psa-hf" class="card">${loadingHTML()}</div>`; }
async function psaHfIsi() {
  const el = qs("psa-hf"); if (!el) return;
  PSA.hf = await _psaKv("portal:hafalan");
  const urut = PSA.siswa.slice().sort((a, b) => (parseInt(a.kelas.replace(/\D/g, "")) || 0) - (parseInt(b.kelas.replace(/\D/g, "")) || 0) || a.nama.localeCompare(b.nama));
  const isi = urut.filter((s) => PSA.hf[s.id]), belum = urut.filter((s) => !PSA.hf[s.id]);
  const teks = (h) => (h.prog ? h.prog : `${h.juz} Juz${h.hal ? " " + h.hal + " Halaman" : ""}`);
  el.innerHTML = `<b>📖 Hafalan Santri</b><p style="font-size:13px;color:var(--text-secondary);margin:4px 0 10px">Tampil di Portal Santri menu <b>Hafalan Saya</b>. Tempel daftar dari WhatsApp dengan format <code>1. Nama: 4 juz 10 halaman</code> di bawah judul <code>*Kelas 8*</code>. Nama dicocokkan otomatis dengan data santri kelas itu.</p>
    <textarea id="psa-hf-teks" class="input form-control" rows="7" placeholder="*Kelas 8*&#10;1. Nama Santri: 4 juz 10 halaman&#10;2. Nama Santri: Tajwid Syafi'i"></textarea>
    <div style="display:flex;gap:8px;margin:8px 0 14px"><button class="btn btn-accent" onclick="psaHfBaca()">🔍 Baca & Cocokkan</button></div><div id="psa-hf-hasil"></div>
    <div class="psa-kecil" style="margin:6px 0">Sudah terisi: <b>${isi.length}</b> dari ${urut.length} santri${belum.length ? ` · belum: ${belum.length}` : ""}</div>
    ${isi.map((s) => `<div class="psa-row" style="grid-template-columns:minmax(0,1fr) auto"><div class="psa-nm"><b>${_psaE(s.nama)}</b><small><span class="psa-chip">${_psaE(s.kelas)}</span></small></div><span class="psa-chip ok">${_psaE(teks(PSA.hf[s.id]))}</span></div>`).join("")}
    ${belum.length ? `<details style="margin-top:10px"><summary style="cursor:pointer;font-size:12.5px;font-weight:700">Lihat ${belum.length} santri yang belum terisi</summary>${belum.map((s) => `<div style="font-size:12.5px;padding:4px 0">${_psaE(s.nama)} · ${_psaE(s.kelas)}</div>`).join("")}</details>` : ""}`;
}
function psaHfBaca() {
  const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim(), rapat = (s) => norm(s).replace(/ /g, "");
  let kls = "", baris = [];
  for (const b of String(qs("psa-hf-teks").value || "").replace(/[\u200e\u200f]/g, "").split(/\r?\n/)) {
    const k = b.match(/kelas\s*(\d+)/i); if (k && !/:/.test(b)) { kls = k[1]; continue; }
    const m = b.match(/^\s*\d+[.)]\s*(.+?)\s*[:\-–]\s*(.+?)\s*$/); if (!m) continue;
    const nama = m[1].trim(), isi = m[2].trim(), j = isi.match(/(\d+)\s*juz(?:\s*(\d+))?/i);
    const calon = PSA.siswa.filter((s) => (!kls || String(s.kelas).replace(/\D/g, "") === kls) && (norm(s.nama) === norm(nama) || rapat(s.nama).includes(rapat(nama))));
    baris.push({ nama, isi, juz: j ? +j[1] : null, hal: j && j[2] ? +j[2] : 0, prog: /tajwid/i.test(isi) ? "Tajwid Asy-Syafi'i" : "", s: calon.length === 1 ? calon[0] : null, ganda: calon.length > 1 });
  }
  PSA.hfBaru = baris;
  const ok = baris.filter((x) => x.s && (x.juz != null || x.prog)), gagal = baris.filter((x) => !ok.includes(x));
  qs("psa-hf-hasil").innerHTML = !baris.length ? `<p style="color:var(--text-secondary)">Tidak ada baris yang terbaca.</p>` : `<div class="card" style="background:var(--bg-secondary,#f8fafc)"><b>${ok.length} cocok</b>${gagal.length ? ` · <span style="color:#b91c1c">${gagal.length} belum cocok</span>` : ""}
    ${gagal.map((x) => `<div style="font-size:12.5px;color:#b91c1c;padding:2px 0">• ${_psaE(x.nama)}: ${x.ganda ? "lebih dari satu santri bernama mirip" : x.s ? "isi hafalan tidak terbaca" : "tidak ada di data santri kelas ini"}</div>`).join("")}
    <div style="margin-top:8px"><button class="btn btn-accent" ${ok.length ? "" : "disabled"} onclick="psaHfSimpan()">💾 Simpan ${ok.length} Hafalan</button></div></div>`;
}
async function psaHfSimpan() {
  const t = Date.now(), isi = {};
  (PSA.hfBaru || []).filter((x) => x.s && (x.juz != null || x.prog)).forEach((x) => { isi[x.s.id] = x.prog ? { juz: 0, hal: 0, prog: x.prog, t } : { juz: x.juz, hal: x.hal, t }; });
  try { await _kvGabung("portal:hafalan", isi); toast(Object.keys(isi).length + " hafalan disimpan dan tampil di Portal Santri", "success"); psaHfIsi(); } catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
