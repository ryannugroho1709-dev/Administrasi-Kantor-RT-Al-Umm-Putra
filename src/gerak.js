// ============================================================
//  GERAK HALUS — animasi aplikasi guru (lihat src/gerak.css). Diadaptasi dari "8 Motion Words":
//  1. Loading logo berputar  2. Dropdown modern (menggantikan daftar bawaan, <select> asli tetap dipakai)
//  3. Pindah halaman searah menu   4. Stagger: isi masuk bergantian 30 ms
//  5. Jendela & pesan tumbuh dari titik ketuk dan kembali (masuk pelan, keluar cepat)   6. Morph: tombol Simpan → putaran → ✓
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

// ── 3 & 4. Pindah halaman: isi masuk searah menu, bergantian 30 ms. Hanya transform & opacity (ringan di HP) ──
const GK_HALUS = "cubic-bezier(.22,1,.36,1)", GK_PEGAS = (getComputedStyle(document.documentElement).getPropertyValue("--gk-pegas") || "").trim() || GK_HALUS;
function gkGerak(el, kf, ms, ease, delay, fill) {
  try { const a = el.animate(kf, { duration: ms, easing: ease || GK_HALUS, delay: delay || 0, fill: fill || "backwards" }); a.finished.catch(() => {}); return a; } catch (e) { return null; }
}
const gkHp = () => innerWidth <= 860;
// kartu yang baru datang (data selesai dimuat) menyusul masuk; yang datang saat halaman masih bergerak ikut halamannya
function gkSusul(akar, ms) {
  let n = 0; const mulai = performance.now();
  const tandai = (el) => { if (n >= 10 || el.closest(".gk-stagger")) return; el.style.setProperty("--gk-i", n++); el.classList.add("gk-stagger"); el.addEventListener("animationend", (e) => { if (e.target === el) el.classList.remove("gk-stagger"); }); };
  if (GK.pantau) GK.pantau.disconnect();
  const p = GK.pantau = new MutationObserver((m) => {
    const t = performance.now() - mulai; if (t > ms) return p.disconnect();
    if (t > 300) m.forEach((x) => x.addedNodes.forEach((el) => { if (el.nodeType !== 1) return; if (el.matches(".card, .ak-alat-baris")) tandai(el); else el.querySelectorAll(".card").forEach(tandai); }));
  });
  p.observe(akar, { childList: true, subtree: true }); setTimeout(() => p.disconnect(), ms);
}
if (typeof showPage === "function") {
  const _gkShow = showPage;
  const urut = (key) => [...document.querySelectorAll("#nav-list .nav-item")].findIndex((x) => x.dataset.key === key);
  showPage = function (key) { // eslint-disable-line no-global-assign
    const lama = typeof STATE !== "undefined" ? STATE.currentPage : null;
    const r = _gkShow.apply(this, arguments);
    try {
      gkLepasMorph();
      const p = document.querySelector(".page.show");
      if (p && !gkKurangi() && lama !== STATE.currentPage) {
        const arah = urut(STATE.currentPage) < urut(lama) ? -1 : 1, s = gkHp() ? "X" : "Y", jauh = (gkHp() ? 24 : 16) * arah;
        [...p.children].filter((x) => x.offsetParent !== null).slice(0, 6).forEach((el, i) => gkGerak(el, [{ opacity: 0, transform: `translate${s}(${jauh}px)` }, { opacity: 1, transform: "none" }], 360, GK_HALUS, i * 30));
        gkSusul(p, 1800);
      }
    } catch (e) {}
    return r;
  };
}

// ── 5. Jendela tumbuh dari tombol yang ditekan, dan kembali ke sana saat ditutup ──
//    (yang menutup hanya bayangannya; jendela asli langsung ditutup supaya alur lain tidak terganggu)
function _gkAsal(o) { // jarak titik ketuk dari tengah layar
  if (!o) return; const x = parseFloat(GK.x), y = parseFloat(GK.y), px = String(GK.x).endsWith("px");
  o.style.setProperty("--gk-dx", (px ? (x - innerWidth / 2) * 0.7 : 0) + "px"); o.style.setProperty("--gk-dy", (px ? (y - innerHeight / 2) * 0.7 : 24) + "px");
}
function _gkBayang(o, pn, tarik) {
  if (gkKurangi() || !o || !pn || !o.classList.contains("open") || !pn.innerHTML) return;
  const r = pn.getBoundingClientRect(), h = pn.cloneNode(true), gulir = pn.scrollTop;
  h.removeAttribute("id"); h.classList.add("gk-hantu"); h.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  const g = getComputedStyle(pn);
  Object.assign(h.style, { left: r.left + "px", top: r.top - (tarik || 0) + "px", width: r.width + "px", height: r.height + "px", maxWidth: "none", maxHeight: "none", overflow: "hidden", background: g.background, borderRadius: g.borderRadius, padding: g.padding, boxShadow: g.boxShadow, transform: "" });
  ["--gk-dx", "--gk-dy"].forEach((v) => h.style.setProperty(v, o.style.getPropertyValue(v))); h.style.setProperty("--gk-tarik", (tarik || 0) + "px");
  h.inert = true; const t = document.createElement("div"); t.className = "gk-tirai-hantu";
  document.body.append(t, h); h.scrollTop = gulir; setTimeout(() => { h.remove(); t.remove(); }, 210);
}
if (typeof closeModal === "function") {
  const _gkTutup = closeModal;
  closeModal = function () { // eslint-disable-line no-global-assign
    try { _gkBayang(document.getElementById("modal-overlay"), document.getElementById("modal-panel")); } catch (e) {}
    gkLepasMorph();
    return _gkTutup.apply(this, arguments);
  };
}
if (typeof openModal === "function") {
  const _gkBuka = openModal;
  openModal = function () { // eslint-disable-line no-global-assign
    gkLepasMorph(); gkTutupDD(true);
    const o = document.getElementById("modal-overlay"); if (o && !o.classList.contains("open")) _gkAsal(o);
    return _gkBuka.apply(this, arguments);
  };
}
if (typeof _dlgBuka === "function" && typeof _dlgTutup === "function") { // konfirmasi & isian (dialog-tema.js)
  const buka = _dlgBuka, tutup = _dlgTutup; let tarik = 0;
  _dlgBuka = function () { // eslint-disable-line no-global-assign
    const o = buka.apply(this, arguments), p = o.querySelector(".dlg-panel"); _gkAsal(o); tarik = 0;
    let y0 = null, t0 = 0, y = 0;
    p.addEventListener("touchstart", (e) => { if (!gkHp() || p.scrollTop > 0 || e.target.closest("input,textarea,select")) return; y0 = e.touches[0].clientY; t0 = e.timeStamp; y = 0; }, { passive: true });
    p.addEventListener("touchmove", (e) => { if (y0 === null) return; y = Math.max(0, e.touches[0].clientY - y0); if (y > 4) { p.style.setProperty("animation", "none", "important"); p.style.transform = `translateY(${y}px)`; } }, { passive: true });
    p.addEventListener("touchend", (e) => {
      if (y0 === null) return; y0 = null; if (y <= 4) return;
      if (y > 90 || y / Math.max(1, e.timeStamp - t0) > 0.6) { tarik = y; if (o.onclick) o.onclick({ target: o }); else _dlgTutup(); } // sama dengan mengetuk di luar kotak = batal
      else { p.style.transform = ""; gkGerak(p, [{ transform: `translateY(${y}px)` }, { transform: "none" }], 420, GK_PEGAS); }
    });
    return o;
  };
  _dlgTutup = function () { // eslint-disable-line no-global-assign
    try { const o = document.getElementById("dlg-tema"); _gkBayang(o, o && o.querySelector(".dlg-panel"), tarik); } catch (e) {}
    tarik = 0; return tutup.apply(this, arguments);
  };
}

// ── Pesan ──
const _GK_PS = {
  ok: ["#17865a", "Alhamdulillah", "M5 12.500l4.500 4.500L19 7.500"], err: ["#c43636", "Astaghfirullah", "M6 6l12 12M18 6L6 18"],
  warn: ["#b67710", "Subhanallah", "M12 6v7M12 17.500v.1"], info: ["#2559c9", "Bismillah", "M12 11v7M12 6.500v.1"],
};
const _gkJenis = (t) => ({ ok: "ok", success: "ok", err: "err", error: "err", warn: "warn", warning: "warn" })[t] || "info";
// opsi: { ms, lafaz, batal(), habis() }. Penghitung waktu berhenti selama tetikus / jari di atas pesan.
function gkPesan(isi, jenis, opsi = {}) {
  const w = document.getElementById("toast-wrap"), j = _gkJenis(jenis), [warna, lafaz, gambar] = _GK_PS[j], tenang = gkKurangi();
  const e = document.createElement("div"); e.className = "gk-ps"; e.setAttribute("role", j === "err" ? "alert" : "status"); e.style.setProperty("--w", warna);
  e.innerHTML = `<div><span class="gk-ps-ik"><svg class="cincin" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="23.5" stroke-width="2.5" pathLength="100" stroke-dasharray="100"/></svg><svg class="gb" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${gambar}"/></svg></span><span class="gk-ps-tx"><small>${opsi.lafaz || lafaz}</small><span>${isi}</span></span>${opsi.batal ? `<button type="button" class="gk-ps-batal">Batalkan</button>` : `<button type="button" class="gk-ps-x" aria-label="Tutup pesan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`}</div>`;
  const semua = () => [...w.querySelectorAll(".gk-ps")];
  const geser = (els, ubah) => { const a = els.map((x) => x.getBoundingClientRect().top); ubah(); if (!tenang) els.forEach((x, i) => { const d = a[i] - x.getBoundingClientRect().top; if (Math.abs(d) > 0.5) gkGerak(x, [{ transform: `translateY(${d}px)` }, { transform: "none" }], 420); }); };
  const lain = semua(); geser(lain, () => w.prepend(e));
  lain.filter((x) => !x.dataset.tutup && !x.dataset.tahan).slice(2).forEach((x) => x._tutup());
  if (opsi.batal) e.dataset.tahan = 1; // "Batalkan" tidak boleh tergusur pesan lain
  const k = e.firstChild, W = k.offsetWidth, H = k.offsetHeight, x0 = W / 2 - 29, bulat = `inset(${(H - 58) / 2}px ${x0}px round 29px)`, utuh = "inset(0px 0px round 29px)", ik = e.querySelector(".gk-ps-ik"), teks = [...k.children].slice(1);
  if (tenang) gkGerak(e, [{ opacity: 0 }, { opacity: 1 }], 120, "linear");
  else {
    gkGerak(e, [{ transform: "translateY(-70px) scale(.7)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }], 620, GK_PEGAS);
    gkGerak(k, [{ clipPath: bulat }, { clipPath: utuh }], 460, GK_HALUS, 170);
    gkGerak(ik, [{ transform: `translateX(${x0}px)` }, { transform: "none" }], 460, GK_HALUS, 170);
    teks.forEach((z) => gkGerak(z, [{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "none" }], 260, GK_HALUS, 330));
    gkGerak(e.querySelector(".gb path"), [{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], 340, "ease-out", 250);
  }
  const ms = opsi.ms || Math.min(11000, (j === "err" ? 6500 : 4000) + Math.max(0, e.querySelector(".gk-ps-tx").textContent.length - 60) * 35);
  const cincin = e.querySelector(".cincin circle").animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], { duration: ms, fill: "both" });
  let sisa = ms, sejak = 0, jam = null;
  const jalan = () => { if (jam || e.dataset.tutup) return; sejak = Date.now(); cincin.play(); jam = setTimeout(() => { e._tutup(); if (opsi.habis) opsi.habis(); }, sisa); };
  const jeda = () => { if (!jam) return; clearTimeout(jam); jam = null; sisa = Math.max(700, sisa - (Date.now() - sejak)); cincin.pause(); };
  e.addEventListener("pointerenter", jeda); e.addEventListener("pointerleave", jalan); e.addEventListener("pointercancel", jalan); jalan();
  e._tutup = () => {
    if (e.dataset.tutup) return; e.dataset.tutup = 1; clearTimeout(jam); jam = null; cincin.cancel(); e.style.pointerEvents = "none";
    if (tenang) { e.remove(); return; }
    const z = "cubic-bezier(.5,0,.2,1)";
    teks.forEach((x) => gkGerak(x, [{ opacity: 1 }, { opacity: 0 }], 90, "linear", 0, "forwards"));
    gkGerak(ik, [{ transform: "none" }, { transform: `translateX(${x0}px)` }], 210, z, 40, "both");
    gkGerak(k, [{ clipPath: utuh }, { clipPath: bulat }], 210, z, 40, "both");
    gkGerak(e, [{ transform: "none", opacity: 1 }, { transform: "translateY(-26px) scale(.6)", opacity: 0 }], 160, "cubic-bezier(.5,0,.8,.4)", 240, "forwards");
    setTimeout(() => geser(semua().filter((x) => x !== e), () => e.remove()), 410);
  };
  k.querySelector("button").onclick = () => { e._tutup(); if (opsi.batal) opsi.batal(); };
  return e;
}
if (typeof toast === "function") toast = function (msg, type = "") { try { playSound(type); } catch (e) {} gkPesan(msg, type); }; // eslint-disable-line no-global-assign
// Hapus dengan "Batalkan": data baru dihapus setelah waktunya habis; menutup aplikasi langsung menjalankannya (lihat index.html)
if (typeof hapusDenganBatal === "function") hapusDenganBatal = function ({ pesan, jalankan, setelah, detik = 5 }) { // eslint-disable-line no-global-assign
  const id = "h" + Date.now() + Math.random().toString(36).slice(2, 6); let kotak = null;
  const eksekusi = async () => {
    if (!_HAPUS_TERTUNDA.has(id)) return;
    _HAPUS_TERTUNDA.delete(id); kotak._tutup();
    try { await jalankan(); toast("Data dihapus", "ok"); if (setelah) await setelah(); }
    catch (e) { console.error(e); toast("Gagal menghapus: " + e.message, "err"); }
  };
  _HAPUS_TERTUNDA.set(id, { eksekusi });
  kotak = gkPesan(pesan, "warn", { ms: detik * 1000, lafaz: "Akan dihapus", habis: eksekusi, batal: () => { _HAPUS_TERTUNDA.delete(id); toast("Penghapusan dibatalkan", "ok"); } });
};

// ── 6. Morph: tombol simpan/kirim → putaran → ✓ (atau bergetar bila gagal) ──
const _GK_KATA_SIMPAN = /^(simpan|kirim|setujui|tautkan|unggah|upload|terapkan|perbarui|buat akun|daftar|ajukan|konfirmasi)/i;
function gkLepasMorph() {
  const b = GK.tombol; GK.tombol = null; clearTimeout(GK.waktuMorph);
  if (b) b.classList.remove("gk-morph");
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
    b.classList.add("gk-morph");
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
          if (type === "ok" || type === "success") { b.classList.add("gk-beres"); b.classList.toggle("lebar", b.offsetWidth > 130); setTimeout(() => b.classList.remove("gk-beres", "lebar"), 1300); }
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
