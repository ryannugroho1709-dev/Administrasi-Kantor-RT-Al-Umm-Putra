// ============================================================
//  MONITOR ONLINE — admin melihat Tutor (aplikasi utama) & Santri (Portal Santri) yang sedang online
//  • Setiap tutor yang membuka aplikasi mengirim tanda aktif tiap 1 menit (hanya saat layar aplikasi terbuka)
//  • Kartu "Sedang Online" di Dasbor admin → jendela Monitor Online (segar sendiri tiap 20 detik)
//  Server: functions/api/online.js · tanda santri: /api/portal aksi "online"
// ============================================================
const MON_ON = { data: null, tab: "tutor", ruang: "", t: 0 };
const _monRuang = { A: "Paket A", Pa: "B&C Putra", Pi: "B&C Putri" };
function _monHal() { const a = document.querySelector(".nav-item.active"); return (a ? a.textContent : STATE.currentPage || "").replace(/\s+/g, " ").trim(); }
async function _monKirim() {
  try {
    if (document.hidden || !STATE.guruId || typeof _arsipToken !== "function") return;
    const tok = await _arsipToken(); if (!tok) return;
    await fetch("/api/online", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ hal: _monHal(), r: STATE.ruang || "", hp: matchMedia("(max-width: 768px)").matches }) });
  } catch (e) { /* diam: tanda online tidak boleh mengganggu */ }
}
setTimeout(_monKirim, 8000); setInterval(_monKirim, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) _monKirim(); });

async function _monAmbil() {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const r = await fetch("/api/online", { headers: { Authorization: "Bearer " + tok } });
  const d = r.headers.get("content-type")?.includes("json") ? await r.json() : { ok: false, galat: "Hanya bisa dilihat di situs online" };
  if (!d.ok) throw new Error(d.galat || "Gagal memuat"); MON_ON.data = d; MON_ON.t = Date.now(); return d;
}
const _monLalu = (t, kini) => { const m = Math.round((kini - t) / 60000); return m < 1 ? "baru saja" : m + " menit lalu"; };
const _monE = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ── kartu di Dasbor (admin saja) ──
async function _monKartuDasbor() {
  try {
    const page = qs("page-dashboard"); if (!page || !(typeof isAdmin === "function" && isAdmin())) return;
    _monGaya();
    let div = page.querySelector("#mon-dasbor");
    if (!div) { div = document.createElement("div"); div.id = "mon-dasbor"; div.className = "card mon-kartu"; const s = page.querySelector("#pg-ingat") || page.querySelector(".dash-hero"); if (s) s.after(div); else page.prepend(div); }
    const d = await _monAmbil(), nt = d.tutor.filter((x) => x.aktif).length, ns = d.santri.filter((x) => x.aktif).length;
    const on = [...d.tutor.filter((x) => x.aktif).map((x) => ({ ...x, j: "t" })), ...d.santri.filter((x) => x.aktif).map((x) => ({ ...x, j: "s" }))];
    const inisial = (n) => String(n || "?").replace(/^(ust(adz|adzah)?\.?|h\.)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
    div.innerHTML = `<button class="mon-tombol" onclick="bukaMonitorOnline()">
      <span class="mon-kiri"><span class="mon-label"><i class="mon-denyut"></i>${t("brOnline")}</span>
        <span class="mon-wajah">${on.slice(0, 6).map((x) => `<i class="${x.j}" title="${_monE(x.n)}">${_monE(inisial(x.n))}</i>`).join("")}${on.length > 6 ? `<i class="lagi">+${on.length - 6}</i>` : ""}${on.length ? "" : '<small>' + t("brOnlineKosong") + "</small>"}</span></span>
      <span class="mon-angka"><b>${nt}</b><small>${t("brTutor")}</small></span><span class="mon-garis"></span><span class="mon-angka"><b>${ns}</b><small>${t("brSiswa")}</small></span>
      <span class="mon-panah"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></span></button>`;
  } catch (e) { const d = qs("mon-dasbor"); if (d) d.remove(); }
}
(function () {
  const coba = () => {
    if (typeof window.renderDashboard !== "function" || window.renderDashboard._mon) return;
    const asli = window.renderDashboard;
    window.renderDashboard = async function (...a) { const r = await asli.apply(this, a); setTimeout(_monKartuDasbor, 400); return r; };
    window.renderDashboard._mon = true;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", coba); else coba();
  setTimeout(coba, 1500);
  setInterval(() => { if (STATE.currentPage === "dashboard" && !document.hidden && qs("mon-dasbor") && !document.querySelector("#modal-overlay.open")) _monKartuDasbor(); }, 60000);
})();

// ── jendela Monitor Online ──
let _monT = 0;
async function bukaMonitorOnline() {
  _monGaya();
  openModal(`<div class="mon-jendela"><div class="mon-kepala"><span class="mon-label"><i class="mon-denyut"></i>Pantauan Langsung</span><h3>Monitor Online</h3><small>Tutor & santri yang sedang membuka aplikasi</small><div class="mon-ringkas" id="mon-ringkas"></div></div><div id="mon-isi">${typeof loadingHTML === "function" ? loadingHTML() : "Memuat"}</div></div>`);
  await _monGambar(true);
  clearInterval(_monT);
  _monT = setInterval(() => { if (!qs("mon-isi")) return clearInterval(_monT); if (!document.hidden) _monGambar(true); }, 30000);
}
async function _monGambar(ambil) {
  const el = qs("mon-isi"); if (!el) return;
  try { if (ambil || !MON_ON.data) await _monAmbil(); } catch (e) { el.innerHTML = `<p class="mon-kosong">${_monE(e.message)}</p>`; return; }
  const d = MON_ON.data, sn = MON_ON.tab === "santri", L = (sn ? d.santri : d.tutor).filter((x) => !MON_ON.ruang || x.r === MON_ON.ruang);
  const aktif = L.filter((x) => x.aktif), tadi = L.filter((x) => !x.aktif);
  const inisial = (n) => String(n || "?").replace(/^(ust(adz|adzah)?\.?|h\.)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
  const r = qs("mon-ringkas");
  if (r) r.innerHTML = [["tutor", "Tutor", d.tutor], ["santri", "Santri", d.santri]].map(([k, l, a]) => `<button class="${MON_ON.tab === k ? "on" : ""}" onclick="MON_ON.tab='${k}';_monGambar()"><b>${a.filter((x) => x.aktif).length}</b><span>${l} Online</span></button>`).join("");
  const baris = (x) => `<div class="mon-baris ${x.aktif ? "on" : ""}"><span class="mon-av ${sn ? "s" : "t"}">${_monE(inisial(x.n))}<i></i></span><div class="mon-nama"><b>${_monE(x.n || "Tanpa Nama")}</b>
    <small>${[sn ? x.k : "", _monRuang[x.r] || "", sn ? "" : (x.hp ? "HP" : "Laptop")].filter(Boolean).map(_monE).join(" · ")}</small></div>
    ${x.hal ? `<span class="mon-hal">${_monE(x.hal)}</span>` : ""}<span class="mon-waktu">${x.aktif ? "Online" : _monLalu(x.t, d.kini)}</span></div>`;
  el.innerHTML = `<div class="mon-ruang">${[["", "Semua Jenjang"], ["Pa", "B&C Putra"], ["Pi", "B&C Putri"], ["A", "Paket A"]].map(([k, l]) => `<button class="${MON_ON.ruang === k ? "on" : ""}" onclick="MON_ON.ruang='${k}';_monGambar()">${l}</button>`).join("")}</div>
    <div class="mon-sub">Online Sekarang<em>${aktif.length}</em></div>${aktif.length ? `<div class="mon-daftar">${aktif.map(baris).join("")}</div>` : `<div class="mon-hampa">Belum ada ${sn ? "santri" : "tutor"} yang online</div>`}
    ${tadi.length ? `<div class="mon-sub">Aktif 30 Menit Terakhir<em>${tadi.length}</em></div><div class="mon-daftar redup">${tadi.map(baris).join("")}</div>` : ""}
    <p class="mon-kaki">Online berarti membuka aplikasi dalam 2 menit terakhir. Diperbarui otomatis tiap 30 detik.</p>`;
}
function _monGaya() {
  if (document.getElementById("mon-gaya")) return;
  const st = document.createElement("style"); st.id = "mon-gaya";
  st.textContent = `.mon-kartu{padding:0!important;overflow:hidden;border:0!important;border-radius:20px!important;background:linear-gradient(120deg,#0b1d4a 0%,#13306e 60%,#1a3d82 100%)!important;box-shadow:0 14px 30px -18px rgba(11,29,74,.8)!important;position:relative}
.mon-kartu::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 120% at 100% 0%,rgba(212,175,55,.18),transparent 60%);border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(212,175,55,.35)}
.mon-tombol{display:flex;gap:18px;align-items:center;width:100%;border:0;background:none;padding:16px 20px;font:inherit;color:#fff;cursor:pointer;text-align:start}[dir=rtl] .mon-panah{scale:-1 1}
.mon-kiri{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}
.mon-label{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#f3d98b}
.mon-denyut{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 0 0 rgba(52,211,153,.7);animation:monDenyut 1.8s ease-out infinite}
@keyframes monDenyut{70%{box-shadow:0 0 0 9px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
.mon-wajah{display:flex;align-items:center;min-height:32px}.mon-wajah small{font-size:12.5px;color:rgba(255,255,255,.6)}
.mon-wajah i{font-style:normal;width:32px;height:32px;margin-inline-end:-8px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff;box-shadow:0 0 0 2px #13306e;background:linear-gradient(135deg,#3b82f6,#1d4ed8)}
.mon-wajah i.s{background:linear-gradient(135deg,#34d399,#059669)}.mon-wajah i.lagi{background:rgba(255,255,255,.16);font-size:10.5px}
.mon-angka{text-align:center;min-width:52px}.mon-angka b{display:block;font-size:28px;font-weight:800;line-height:1;color:#fff;font-variant-numeric:tabular-nums}.mon-angka small{display:block;margin-top:5px;font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.mon-garis{width:1px;align-self:stretch;margin:4px 0;background:rgba(255,255,255,.14)}
.mon-panah{width:34px;height:34px;flex:0 0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.1);color:#f3d98b}
.mon-tombol:hover .mon-panah{background:rgba(243,217,139,.2)}
@media(max-width:520px){.mon-tombol{gap:12px;padding:14px 16px}.mon-angka{min-width:40px}.mon-angka b{font-size:23px}.mon-panah{display:none}}
.mon-jendela{margin:-6px -4px 0}
.mon-kepala{position:relative;overflow:hidden;margin:0 0 14px;padding:18px 18px 16px;border-radius:18px;color:#fff;background:linear-gradient(125deg,#0b1d4a,#13306e 60%,#1a3d82);box-shadow:inset 0 0 0 1px rgba(212,175,55,.35)}
.mon-kepala::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 120% at 100% 0%,rgba(212,175,55,.2),transparent 60%)}
.mon-kepala h3{margin:6px 0 2px!important;font-size:21px!important;color:#fff!important}.mon-kepala>small{font-size:12.5px;color:rgba(255,255,255,.65)}
.mon-ringkas{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;position:relative;z-index:1}
.mon-ringkas button{display:flex;align-items:baseline;gap:8px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;border-radius:14px;padding:10px 14px;font:inherit;cursor:pointer;text-align:left;transition:.15s}
.mon-ringkas button b{font-size:26px;line-height:1;font-variant-numeric:tabular-nums}.mon-ringkas button span{font-size:12px;color:rgba(255,255,255,.7)}
.mon-ringkas button.on{background:rgba(243,217,139,.16);border-color:rgba(243,217,139,.7)}.mon-ringkas button.on b{color:#f3d98b}
.mon-ruang{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.mon-ruang button{border:1px solid var(--border);background:transparent;color:var(--text-secondary);border-radius:99px;padding:6px 13px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.mon-ruang button.on{background:#0b1d4a;border-color:#0b1d4a;color:#fff}
.mon-sub{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--text-secondary);margin:16px 2px 8px}
.mon-sub em{font-style:normal;min-width:20px;text-align:center;padding:1px 7px;border-radius:99px;background:rgba(15,23,42,.07);color:var(--text-primary);letter-spacing:0}
.mon-sub::after{content:"";flex:1;height:1px;background:var(--border)}
.mon-daftar{display:flex;flex-direction:column;gap:6px}.mon-daftar.redup .mon-baris{opacity:.72}
.mon-baris{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;border:1px solid var(--border);background:var(--card-bg,#fff)}
.mon-av{position:relative;flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,#3b82f6,#1d4ed8)}.mon-av.s{background:linear-gradient(135deg,#34d399,#059669)}
.mon-av i{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#cbd5e1;box-shadow:0 0 0 2px var(--card-bg,#fff)}.mon-baris.on .mon-av i{background:#10b981}
.mon-nama{flex:1;min-width:0}.mon-nama b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mon-nama small{display:block;font-size:12px;color:var(--text-secondary);margin-top:1px}
.mon-hal{flex:0 1 auto;max-width:34%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(11,29,74,.07);color:#13306e}
.mon-waktu{flex:0 0 auto;font-size:11.5px;color:var(--text-secondary);min-width:62px;text-align:right}.mon-baris.on .mon-waktu{color:#059669;font-weight:800}
.mon-hampa{padding:22px;text-align:center;border:1px dashed var(--border);border-radius:14px;font-size:13px;color:var(--text-secondary)}
.mon-kaki{font-size:11.5px;color:var(--text-secondary);margin:14px 2px 0;text-align:center}
@media(max-width:520px){.mon-hal{display:none}}`;
  document.head.appendChild(st);
}
