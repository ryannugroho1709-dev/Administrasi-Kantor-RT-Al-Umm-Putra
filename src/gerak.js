// ============================================================
//  GERAK HALUS — animasi aplikasi guru (lihat src/gerak.css). Diadaptasi dari "8 Motion Words":
//  1. Loading logo berputar  2. Dropdown modern (menggantikan daftar bawaan, <select> asli tetap dipakai)
//  3. Shared element: halaman tumbuh dari menu yang diketuk   4. Stagger: kartu masuk bergantian 40 ms
//  5. Exit animation: modal keluar 150 ms   6. Morph: tombol Simpan → putaran → ✓
//  7. Rolling numbers: angka dasbor bergulir   8. Reduced motion: dihormati (gerak besar dimatikan)
//  Dimuat paling akhir; semua pembungkus aman bila fungsi aslinya tidak ada.
// ============================================================
const gkKurangi = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

// ── 1. Loading: logo di dalam cincin berputar ──
if (typeof loadingHTML === "function") {
  loadingHTML = function (label, small) { // eslint-disable-line no-global-assign
    const logo = typeof urlLogoSekolah === "function" && urlLogoSekolah() ? urlLogoSekolah() : "assets/logo-pkbm-256.png";
    return `<div class="gk-muat${small ? " kecil" : ""}" role="status" aria-label="${label || "Memuat"}"><div class="gk-cincin"><div class="gk-logo"><img src="${logo}" alt="" onerror="this.src='assets/logo-pkbm-256.png'"></div></div>${label !== false ? `<div class="gk-label">${label || "Memuat..."}</div>` : ""}</div>`;
  };
  try { const sp = document.getElementById("gl-spinner"); if (sp) sp.innerHTML = ""; } catch (e) {} // dibuat ulang dengan gaya baru saat dipakai
}

// ── 2. Dropdown modern ──
const GK_DD = { el: null, sel: null, sentuh: null };
const _GK_CENTANG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function _gkBolehDD(s) {
  return s && s.tagName === "SELECT" && !s.multiple && !(s.size > 1) && !s.disabled && s.options.length > 0 && !s.closest("[data-gk-asli]") && s.dataset.gk !== "asli";
}
function gkTutupDD(segera) {
  const el = GK_DD.el; if (!el) return;
  GK_DD.el = null; if (GK_DD.sel) GK_DD.sel.classList.remove("gk-buka"); GK_DD.sel = null;
  if (segera || gkKurangi()) return el.remove();
  el.classList.add("tutup"); setTimeout(() => el.remove(), 150);
}
function gkBukaDD(s) {
  gkTutupDD(true);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ops = [...s.options].filter((o) => !o.hidden);
  const el = document.createElement("div"); el.className = "gk-dd"; el.setAttribute("role", "listbox");
  const baris = (o) => `<button type="button" class="gk-dd-op${o.selected ? " pilih" : ""}" data-i="${o.index}" role="option" aria-selected="${o.selected}"${o.disabled ? " disabled" : ""}><span>${esc(o.textContent)}</span>${_GK_CENTANG}</button>`;
  const isi = () => [...s.children].map((c) => c.tagName === "OPTGROUP"
    ? `<div class="gk-dd-grup">${esc(c.label)}</div>` + [...c.children].filter((o) => !o.hidden).map(baris).join("")
    : c.tagName === "OPTION" && !c.hidden ? baris(c) : "").join("");
  el.innerHTML = (ops.length > 10 ? `<div class="gk-dd-cari"><input type="search" placeholder="🔎 Cari…" aria-label="Cari pilihan"></div>` : "") + `<div class="gk-dd-daftar">${isi()}</div>`;
  document.body.appendChild(el);
  // posisi: di bawah kolom; bila tidak muat, di atas
  const r = s.getBoundingClientRect(), lebar = Math.max(r.width, 180), vh = innerHeight, vw = innerWidth;
  el.style.minWidth = lebar + "px"; el.style.left = Math.max(8, Math.min(r.left, vw - Math.min(lebar, vw - 16) - 8)) + "px";
  const tinggi = el.offsetHeight, bawah = vh - r.bottom - 8;
  if (bawah < Math.min(tinggi, 240) && r.top > bawah) { el.classList.add("atas"); el.style.bottom = (vh - r.top + 6) + "px"; el.style.maxHeight = Math.min(r.top - 16, 420) + "px"; }
  else { el.style.top = (r.bottom + 6) + "px"; el.style.maxHeight = Math.max(160, Math.min(bawah - 8, 420)) + "px"; }
  GK_DD.el = el; GK_DD.sel = s; s.classList.add("gk-buka");
  el.querySelector(".pilih")?.scrollIntoView({ block: "nearest" });
  const cari = el.querySelector(".gk-dd-cari input");
  if (cari) {
    cari.oninput = () => { const q = cari.value.trim().toLowerCase(); el.querySelectorAll(".gk-dd-op").forEach((b) => { b.hidden = !!q && !b.textContent.toLowerCase().includes(q); }); el.querySelectorAll(".gk-dd-grup").forEach((g) => { let n = g.nextElementSibling, ada = false; while (n && !n.classList.contains("gk-dd-grup")) { if (!n.hidden) ada = true; n = n.nextElementSibling; } g.hidden = !ada; }); };
    if (matchMedia("(pointer:fine)").matches) setTimeout(() => cari.focus(), 30);
  }
  el.addEventListener("click", (e) => {
    const b = e.target.closest(".gk-dd-op"); if (!b || b.disabled) return;
    const o = s.options[+b.dataset.i]; gkTutupDD();
    if (o && !o.selected) { s.value = o.value; s.selectedIndex = o.index; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true })); }
    try { s.focus({ preventScroll: true }); } catch (x) {}
  });
  el.addEventListener("keydown", (e) => {
    const semua = [...el.querySelectorAll(".gk-dd-op:not([hidden]):not([disabled])")]; if (!semua.length) return;
    const i = semua.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const j = e.key === "ArrowDown" ? Math.min(semua.length - 1, i + 1) : Math.max(0, i - 1); semua[j].focus(); }
    else if (e.key === "Escape") { e.preventDefault(); gkTutupDD(); try { s.focus(); } catch (x) {} }
  });
}
document.addEventListener("mousedown", (e) => {
  if (GK_DD.el && !GK_DD.el.contains(e.target) && e.target !== GK_DD.sel) gkTutupDD();
  const s = e.target.closest && e.target.closest("select");
  if (e.button !== 0 || !_gkBolehDD(s)) return;
  e.preventDefault(); // cegah daftar bawaan
  if (GK_DD.sel === s) return gkTutupDD();
  try { s.focus({ preventScroll: true }); } catch (x) {}
  gkBukaDD(s);
}, true);
// HP: buka saat ketukan (bukan saat menggeser layar)
document.addEventListener("touchstart", (e) => {
  if (GK_DD.el && !GK_DD.el.contains(e.target)) { const s0 = e.target.closest && e.target.closest("select"); if (s0 !== GK_DD.sel) gkTutupDD(); }
  const s = e.target.closest && e.target.closest("select"); const t = e.touches[0];
  GK_DD.sentuh = _gkBolehDD(s) && t ? { s, x: t.clientX, y: t.clientY } : null;
}, { capture: true, passive: true });
document.addEventListener("touchend", (e) => {
  const d = GK_DD.sentuh; GK_DD.sentuh = null; if (!d) return;
  const t = e.changedTouches[0]; if (!t || Math.abs(t.clientX - d.x) > 10 || Math.abs(t.clientY - d.y) > 10) return;
  e.preventDefault(); // tanpa ini HP membuka daftar bawaan
  if (GK_DD.sel === d.s) return gkTutupDD();
  gkBukaDD(d.s);
}, { capture: true, passive: false });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && GK_DD.el) gkTutupDD(); }, true);
addEventListener("resize", () => gkTutupDD(true));
document.addEventListener("scroll", (e) => { if (GK_DD.el && !GK_DD.el.contains(e.target)) gkTutupDD(true); }, true);

// ── titik ketuk terakhir (asal tumbuhnya halaman) ──
const GK = { x: "50%", y: "30%", tombol: null, waktuMorph: 0, pantau: null };
document.addEventListener("pointerdown", (e) => { GK.x = e.clientX + "px"; GK.y = e.clientY + "px"; }, true);

// ── 3 & 4. Shared element + Stagger saat pindah halaman ──
function gkStagger(akar, ms) {
  if (gkKurangi() || !akar) return;
  let n = 0; const mulai = performance.now();
  const tandai = (el) => { if (n >= 14 || el.classList.contains("gk-stagger")) return; el.style.setProperty("--gk-i", n++); el.classList.add("gk-stagger"); el.addEventListener("animationend", () => el.classList.remove("gk-stagger"), { once: true }); };
  akar.querySelectorAll(".card, .rg-kartu, .ak-alat-baris").forEach((el) => { if (el.offsetParent !== null && el.getBoundingClientRect().top < innerHeight) tandai(el); });
  // isi halaman sering datang belakangan (memuat data) → kartu baru dalam 1,5 detik pertama ikut bergantian
  if (GK.pantau) GK.pantau.disconnect();
  GK.pantau = new MutationObserver((m) => {
    if (performance.now() - mulai > (ms || 1500)) { GK.pantau.disconnect(); return; }
    m.forEach((x) => x.addedNodes.forEach((el) => { if (el.nodeType !== 1) return; if (el.matches(".card, .ak-alat-baris")) tandai(el); el.querySelectorAll && el.querySelectorAll(".card").forEach(tandai); }));
  });
  GK.pantau.observe(akar, { childList: true, subtree: true });
}
if (typeof showPage === "function") {
  const _gkShow = showPage;
  showPage = function (key) { // eslint-disable-line no-global-assign
    const lama = typeof STATE !== "undefined" ? STATE.currentPage : null;
    const r = _gkShow.apply(this, arguments);
    try {
      gkLepasMorph();
      const p = document.querySelector(".page.show");
      if (p && !gkKurangi() && lama !== STATE.currentPage) {
        p.style.setProperty("--gk-x", GK.x); p.style.setProperty("--gk-y", GK.y);
        p.classList.remove("gk-halaman"); void p.offsetWidth; p.classList.add("gk-halaman");
        p.addEventListener("animationend", (e) => { if (e.target === p) p.classList.remove("gk-halaman"); }, { once: true });
        gkStagger(p);
      }
    } catch (e) {}
    return r;
  };
}

// ── 5. Exit animation: modal keluar 150 ms (bayangan; modal asli langsung ditutup supaya alur lain tidak terganggu) ──
if (typeof closeModal === "function") {
  const _gkTutup = closeModal;
  closeModal = function () { // eslint-disable-line no-global-assign
    try {
      const ov = document.getElementById("modal-overlay"), pn = document.getElementById("modal-panel");
      if (!gkKurangi() && ov && pn && ov.classList.contains("open") && pn.innerHTML) {
        const r = pn.getBoundingClientRect(), h = pn.cloneNode(true);
        h.removeAttribute("id"); h.classList.add("gk-modal-hantu"); h.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
        Object.assign(h.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", maxHeight: "none" });
        const t = document.createElement("div"); t.className = "gk-tirai-hantu";
        document.body.append(t, h); setTimeout(() => { h.remove(); t.remove(); }, 170);
      }
    } catch (e) {}
    gkLepasMorph();
    return _gkTutup.apply(this, arguments);
  };
}
if (typeof openModal === "function") {
  const _gkBuka = openModal;
  openModal = function () { gkLepasMorph(); gkTutupDD(true); const r = _gkBuka.apply(this, arguments); try { gkStagger(document.getElementById("modal-panel"), 600); } catch (e) {} return r; }; // eslint-disable-line no-global-assign
}

// ── 6. Morph: tombol simpan/kirim → putaran → ✓ (atau bergetar bila gagal) ──
const _GK_KATA_SIMPAN = /^(simpan|kirim|setujui|tautkan|unggah|upload|terapkan|perbarui|buat akun|daftar|ajukan|konfirmasi)/i;
function gkLepasMorph() {
  const b = GK.tombol; GK.tombol = null; clearTimeout(GK.waktuMorph);
  if (b) { b.classList.remove("gk-morph"); b.style.width = ""; }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("button.btn, button.bk2-btn, button.ak-tombol");
  if (!b || b.disabled || gkKurangi() || b.closest(".gk-dd")) return;
  const teks = b.textContent.replace(/[^\p{L}\p{N}\s]/gu, "").trim();
  if (!_GK_KATA_SIMPAN.test(teks)) return;
  gkLepasMorph(); GK.tombol = b;
  // baru berubah bila proses lebih lama dari 0,3 detik (klik yang langsung selesai tidak berkedip)
  GK.waktuMorph = setTimeout(() => {
    if (GK.tombol !== b || !b.isConnected) return;
    b.style.width = b.offsetWidth + "px"; b.classList.add("gk-morph");
    GK.waktuMorph = setTimeout(gkLepasMorph, 12000); // pengaman: jangan pernah macet
  }, 300);
}, true);
if (typeof toast === "function") {
  const _gkToast = toast;
  toast = function (msg, type) { // eslint-disable-line no-global-assign
    try {
      const b = GK.tombol;
      if (b) {
        gkLepasMorph();
        if (b.isConnected && !gkKurangi()) {
          if (type === "ok" || type === "success") { b.classList.add("gk-beres"); setTimeout(() => b.classList.remove("gk-beres"), 1100); }
          else if (type === "err" || type === "error") { b.classList.add("gk-gagal"); setTimeout(() => b.classList.remove("gk-gagal"), 450); }
        }
      }
    } catch (e) {}
    return _gkToast.apply(this, arguments);
  };
}
if (typeof setGlobalLoading === "function") {
  const _gkGL = setGlobalLoading;
  setGlobalLoading = function (aktif) { // eslint-disable-line no-global-assign
    if (aktif) gkLepasMorph();
    const sp = document.getElementById("gl-spinner"); if (aktif && sp && !sp.querySelector(".gk-muat:not(.kecil)")) sp.innerHTML = loadingHTML(false); // loading layar penuh: ukuran besar
    return _gkGL.apply(this, arguments);
  };
}

// ── 7. Rolling numbers: angka dasbor bergulir digit demi digit ──
if (typeof countUp === "function") {
  const _gkHitung = countUp;
  countUp = function (el, target, duration) { // eslint-disable-line no-global-assign
    const n = Number(target);
    if (!el || gkKurangi() || isNaN(n) || n < 0) return _gkHitung.apply(this, arguments);
    const teks = Math.round(n).toLocaleString("id-ID");
    let d = 0;
    el.innerHTML = `<span class="gk-gulir" aria-label="${teks}">${[...teks].map((c) => /\d/.test(c)
      ? `<i aria-hidden="true"><b style="--gk-i:${d++}" data-d="${c}">${"0123456789".split("").map((x) => `<s>${x}</s>`).join("")}</b></i>`
      : `<i aria-hidden="true">${c}</i>`).join("")}</span>`;
    requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll("b[data-d]").forEach((b) => { b.style.transform = `translateY(-${(+b.dataset.d) * 1.15}em)`; })));
    setTimeout(() => { if (el.querySelector(".gk-gulir")) el.textContent = teks; }, 1500 + d * 45);
  };
}
