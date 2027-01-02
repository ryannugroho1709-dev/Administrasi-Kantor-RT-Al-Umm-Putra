// ============================================================
//  SUSUN MENU — merapikan menu samping (lihat src/susun-menu.css)
//  • Menu dikelompokkan ulang menurut PEKERJAAN, bukan urutan fitur dibuat. Menu harian selalu tampil;
//    kelompok lain dilipat (akordeon, satu terbuka) dan kelompok halaman yang sedang dibuka ikut terbuka.
//  • Komputer: tombol lipat → rel ikon yang melebar saat disentuh tetikus. HP: laci dengan tirai pudar,
//    bisa digeser ke kiri / tombol Esc untuk menutup.
//  • Berkas ini HANYA memindah elemen yang sudah dibuat renderSidebar (hak akses, gembok, lencana, dan
//    aksinya tetap milik fitur masing-masing). Menu baru yang belum terdaftar di SM_* masuk "Lainnya",
//    jadi tidak pernah hilang.
//  Dimuat paling akhir, setelah semua fitur yang menambah menu.
// ============================================================
// Nama kelompok, bagian, dan menu ada di kamus 3 bahasa: src/bahasa-beranda.js (awalan sm; nama menu: smM_ + kode menu).
// [id, kunci nama, warna ikon, ikon garis, daftar menu, bagian besar]; id "" = selalu tampil tanpa judul
const SM_JENJANG = [
  ["", "", "", "", ["dashboard", "absensi-guru", "jurnal-guru", "jadwal", "sop", "video-panduan", "kantor"]],
  ["ajar", "smAjar", "#86efac", '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', ["kosp", "kurikulum", "silabus", "modul-ajar", "kaldik"], "smBgAkademik"],
  ["ujian", "smUjian", "#fdba74", '<path d="M9 3h6v3H9z"/><path d="M9 4.5H6V21h12V4.5h-3"/><path d="m9 13 2 2 4-4"/>', ["bank-soal", "kop-soal", "jadwal-ujian", "ujian", "ujian-tahfizh", "rg-santri"], "smBgAkademik"],
  ["nilai", "smNilai", "#fde047", '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>', ["input-nilai", "rapor-umum", "rapor-diniyyah", "rapor", "rapor-paket-a", "nilai-quran", "rapor-pend"], "smBgAkademik"],
  ["santri", "smSiswa", "#c4b5fd", '<circle cx="8.5" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.4"/><path d="M2.5 20c.5-3.6 3-5.6 6-5.6s5.5 2 6 5.6"/><path d="M16.5 14.6c2.7 0 4.5 1.6 5 4.4"/>', ["data-siswa", "rekap-siswa", "rangkuman-santri", "champions"], "smBgSiswa"],
  ["portal", "smPortal", "#7dd3fc", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>', ["ppdb", "portal-santri", "survei-wali"], "smBgSiswa"],
  ["guru", "smGuru", "#5eead4", '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.5 1.6-2.2 3-2.2s2.5.7 3 2.2"/><path d="M14.5 10h4M14.5 13.5h4"/>', ["data-guru", "honda", "monitor", "riwayat-absen", "kepsek", "murojaah-guru"], "smBgManajemen"],
  ["uang", "smUang", "#fcd34d", '<path d="M4 7a2 2 0 0 1 2-2h11v3"/><path d="M4 7v10a2 2 0 0 0 2 2h14V8H5"/><path d="M16 13.5h.01"/>', ["kas", "bayar-wali", "insentif", "pka-gabungan", "insentif-musyrif", "laporan-kinerja", "umk"], "smBgManajemen"],
  ["bosp", "smBosp", "#fca5a5", '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M16 3.6A9 9 0 0 1 20.4 8H16z"/>', ["bsp-rkas", "bsp-kk", "bop-data", "bop-laporan", "pajak-makan", "rg-cekbarang"], "smBgManajemen"],
  ["lembaga", "smLembaga", "#cbd5e1", '<path d="M3 21h18M4.5 10h15M12 3l8 5v2H4V8z"/><path d="M7 10v8M12 10v8M17 10v8M4.5 18h15"/>', ["rg-profil", "pg-arsip-surat", "bel-sekolah", "pengaturan", "rg-atur", "riwayat-terhapus"], "smBgManajemen"],
  ["pribadi", "smPribadi", "#f9a8d4", '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>', ["kuliah"], "smPribadi"],
];
const SM_PENGELOLA = [
  ["", "", "", "", ["pg-beranda", "video-panduan", "kantor"]],
  ["data", "smData", "#7dd3fc", '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>', ["pg-induk", "pg-klaper", "pg-induk-guru", "pg-mutasi", "pg-alumni", "honda", "umk"]],
  ["uang", "smBosp", "#fcd34d", '<rect x="2.5" y="6" width="19" height="13" rx="2"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>', ["pg-bosp", "pg-rkas", "pg-real", "pg-khonda", "pg-rkas-real", "pg-ssh", "pajak-makan", "rg-cekbarang", "pg-rek", "pg-juknis"]],
  ["kelola", "smMutu", "#86efac", '<path d="M12 3 4.5 6v5.5c0 4.5 3 7.8 7.5 9.5 4.5-1.7 7.5-5 7.5-9.5V6z"/><path d="m9 11.8 2.2 2.2 4-4.3"/>', ["pg-sop", "pg-kosp", "pg-peta", "pg-cp", "pg-rapor-pend"]],
  ["atur", "smLembaga", "#cbd5e1", '<path d="M3 21h18M4.5 10h15M12 3l8 5v2H4V8z"/><path d="M7 10v8M12 10v8M17 10v8M4.5 18h15"/>', ["pg-struktur", "pg-surat", "pg-arsip-surat", "rg-atur"]],
];
const SM_SEGERA = ["segera", "smSegera", "#94a3b8", '<path d="M6 3h12M6 21h12M7 3v3a5 5 0 0 0 10 0V3M7 21v-3a5 5 0 0 1 10 0v3"/>', []];
// Menu yang disisipkan fitur lain tanpa data-key → dikenali dari penandanya
const SM_TANDA = { sop: "sop", kosp: "kosp", kantor: "kantor", raporPend: "rapor-pend", rkas: "bsp-rkas", bsp: "bsp-kk", cekbarang: "rg-cekbarang" };
const SM = { buka: null, aktif: null, siap: false };
const _smPeta = () => (typeof RG !== "undefined" && RG.siap && STATE.ruang === "Pg" ? SM_PENGELOLA : SM_JENJANG);
const _smKunci = (el) => el.dataset.key || SM_TANDA[Object.keys(SM_TANDA).find((k) => el.dataset[k])] || "";
const _smLebar = () => matchMedia("(min-width:861px)").matches;
const _smSvg = (isi, kelas) => `<svg class="${kelas}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${isi}</svg>`;
// Nama kelompok sebuah menu (dipakai pencarian supaya petunjuk letaknya sama dengan yang terlihat)
function smGrup(key) { const g = SM_JENJANG.find((x) => x[4].includes(key)); return g ? t(g[1] || "smUtama") : ""; }
// Nama menu sesuai bahasa; menu yang belum ada di kamus memakai nama dari fiturnya
const _smNama = (k, asli) => { const n = STATE.lang && STATE.lang !== "id" && (window.I18N[STATE.lang] || {})["smM_" + k]; return n || asli; };

// ── Ikon: yang masih emoji diberi ikon garis, yang kembar dibedakan ──
Object.assign(IKON_GARIS, {
  jadwal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11M3 14.5h18"/>',
  ujian: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="m9 10 2 2 4-4"/>',
  "murojaah-guru": '<path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z"/><path d="M12 6.5V19.5"/>',
  "bayar-wali": '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h3"/>',
  "portal-santri": '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  "rangkuman-santri": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 16v-3M12 16V8M16 16v-5"/>',
  champions: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4c0 3 1.2 5 3.5 5M17 6h3c0 3-1.2 5-3.5 5M12 14v4M8 21h8M9.5 18h5"/>',
  "survei-wali": '<circle cx="8" cy="7" r="3"/><circle cx="16.5" cy="8" r="2.5"/><circle cx="12.3" cy="14.5" r="2"/><path d="M2.5 20c.3-4 2.5-6.5 5.5-6.5M21.5 20c-.3-3.5-2-6-4.8-6M8.8 21c.3-1.8 1.6-2.8 3.5-2.8s3.2 1 3.5 2.8"/>',
  kuliah: '<path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9.5 5.5V4a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v1.5M6 14h12M10 14v2.5h4V14"/>',
  kantor: '<path d="M4 21V5l8-2v18M12 8l8 2v11M2 21h20"/><path d="M7.5 8.5h1M7.5 12.5h1M7.5 16.5h1M15.5 13.5h1M15.5 17h1"/>',
});
if (typeof RG_IKON !== "undefined") RG_IKON["rg-profil"] = '<path d="M3 21h18M4.5 10h15M12 3l8 5v2H4v-2z"/><path d="M6.5 10v8M10.2 10v8M13.8 10v8M17.5 10v8M4.5 18h15"/>';

// ── Akordeon ──
function _smTerapkanBuka() {
  document.querySelectorAll("#nav-list .sm-blok").forEach((b) => {
    const on = b.dataset.grup === SM.buka;
    b.classList.toggle("buka", on);
    b.querySelector(".sm-judul").setAttribute("aria-expanded", on);
    b.querySelector(".sm-isi").inert = !on;
  });
}
function smBuka(id) {
  SM.buka = SM.buka === id ? null : id;
  _smTerapkanBuka(); smCair();
  const b = document.querySelector(`#nav-list .sm-blok[data-grup="${id}"]`);
  if (SM.buka && b) setTimeout(() => { if (SM.buka === id && b.isConnected) b.scrollIntoView({ block: "nearest", behavior: gkKurangi() ? "auto" : "smooth" }); }, 280);
}

// ── Susun ulang isi #nav-list ──
function _smSusun() {
  const nav = qs("nav-list"), item = [...nav.querySelectorAll(".nav-item")];
  if (!item.length) return;
  const peta = _smPeta().map((g) => [...g.slice(0, 4), [], g[5]]), segera = [...SM_SEGERA.slice(0, 4), []], sisa = [];
  const urut = _smPeta().map((g) => g[4]);
  let balik = null;
  item.forEach((el) => {
    const k = _smKunci(el);
    el.setAttribute("role", "button"); el.tabIndex = 0;
    const nama = el.querySelector("span:not(.nav-icon):not(.nav-badge):not(.nav-badge-count):not(.nav-kunci)");
    if (k === "kantor" && document.documentElement.classList.contains("tema-elegan")) el.firstElementChild.outerHTML = svgIkon("kantor");
    if (nama) { const asli = nama.textContent.trim(), n = _smNama(k, asli); if (n !== asli) { nama.textContent = n; el.title = n; } }
    if (el.classList.contains("active")) el.setAttribute("aria-current", "page");
    if (!el.title && nama) el.title = nama.textContent.trim();
    if (el.classList.contains("rg-balik")) { balik = el; return; }
    if (k.startsWith("pg-") && el.querySelector(".nav-badge")) { segera[4].push(el); return; }
    const i = urut.findIndex((u) => u.includes(k));
    if (i < 0) sisa.push(el); else peta[i][4].push([urut[i].indexOf(k), el]);
  });
  peta.forEach((g) => { // urut sesuai daftar; menu bergembok di belakang
    g[4] = g[4].sort((a, b) => a[1].classList.contains("rg-terkunci") - b[1].classList.contains("rg-terkunci") || a[0] - b[0]).map((x) => x[1]);
  });
  if (segera[4].length) peta.push(segera);
  if (sisa.length) { const l = peta.find((g) => g[0] === "atur"); if (l) l[4].push(...sisa); else peta.push(["sisa", "smLainnya", "#cbd5e1", SM_PENGELOLA[4][3], sisa, "smLainnya"]); }

  nav.innerHTML = "";
  let grupAktif = null, n = 0, bagianKini = "";
  peta.forEach(([id, kunci, warna, ikon, isi, bagian]) => {
    if (!isi.length) return; const nama = kunci && t(kunci);
    isi.forEach((el) => { const s = el.querySelector(".nav-badge"); if (s) s.textContent = t("smSegeraTanda"); });
    if (bagian && bagian !== bagianKini) { const l = document.createElement("div"); l.className = "sm-bagian"; l.textContent = t(bagian); l.style.setProperty("--i", n); nav.appendChild(l); bagianKini = bagian; }
    if (!id || isi.length === 1) { // menu harian, atau kelompok berisi satu menu: tidak perlu dilipat
      const d = document.createElement("div"); d.className = id ? "sm-tunggal" : "sm-harian"; d.style.setProperty("--i", n++); d.append(...isi); nav.appendChild(d); return;
    }
    const b = document.createElement("div"); b.className = "sm-blok"; b.dataset.grup = id; b.style.setProperty("--i", n++); b.style.setProperty("--w", warna);
    const lencana = isi.reduce((a, el) => a + (parseInt((el.querySelector(".nav-badge-count") || {}).textContent, 10) || 0), 0);
    b.innerHTML = `<button type="button" class="sm-judul" aria-expanded="false" title="${nama}"><i>${_smSvg(ikon, "sm-ikon")}</i><span>${nama}</span>${lencana ? `<em class="nav-badge-count">${lencana > 99 ? "99+" : lencana}</em>` : ""}${_smSvg('<path d="m9 6 6 6-6 6"/>', "sm-panah")}</button><div class="sm-isi"><div></div></div>`;
    b.querySelector(".sm-judul").onclick = () => smBuka(id);
    b.querySelector(".sm-isi > div").append(...isi);
    if (isi.some((el) => el.classList.contains("active"))) { grupAktif = id; b.classList.add("ada-aktif"); }
    nav.appendChild(b);
  });
  let kaki = qs("sm-kaki");
  if (!kaki) { kaki = document.createElement("div"); kaki.id = "sm-kaki"; nav.after(kaki); }
  if (balik) { // Pindah Ruang: baris sendiri di bawah, di luar semua kelompok
    let ruang = ""; try { ruang = brRuang("Ruang", STATE.ruang, rgNamaPendek(STATE.ruang)); } catch (e) {}
    const aksi = balik.onclick; balik.title = t("smPindahKet"); balik.onclick = () => { toggleSidebar(false); aksi.call(balik); };
    balik.innerHTML = `${_smSvg('<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>', "ikon-garis")}<span>${t("smPindah")}</span>${ruang ? `<small class="sm-ruang">${escapeHtml(ruang)}</small>` : ""}`;
  }
  kaki.replaceChildren(...(balik ? [balik] : []));
  smProfil();
  nav.querySelectorAll('[data-key="kepsek"]').forEach((p) => [p, p.closest(".sm-blok")].forEach((e) => e && e.querySelector(".nav-badge-count") && e.querySelector(".nav-badge-count").classList.add("genting"))); // izin menunggu persetujuan = merah
  return grupAktif;
}

// ── Kartu profil di kaki menu: foto & nama (→ menu akun) ──
function _smJabatan() {
  try {
    if (isAdmin()) return t("smAdmin");
    const j = _jabatanGuru(STATE.guruId).map((x) => x.nama).filter(Boolean);
    if (j.length) return j.join(" · ");
    const g = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId) || (STATE.daftarGuru || []).find((x) => x.id === STATE.guruId);
    return (g && g.jabatan) || t("smJabGuru");
  } catch (e) { return t("smJabGuru"); }
}
function smProfil() {
  const kaki = qs("sm-kaki"); if (!kaki) return;
  kaki.querySelector(".mw-profil")?.remove();
  if (!STATE.guruId || !STATE.guruNama) return; // belum masuk → tombol pindah ruang biasa yang tampil
  const nama = _namaSingkatTopbar(STATE.guruNama), foto = (qs("guru-pill-foto") || document.createElement("i")).getAttribute("src");
  const inisial = nama.replace(/^(ust(adz|adzah)?\.?|h\.|hj\.)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
  const d = document.createElement("div"); d.className = "mw-profil";
  d.innerHTML = `<button type="button" class="mw-akun" title="${escapeHtml(STATE.guruNama)} — ${t("smAkun")}"><span class="mw-foto">${escapeHtml(inisial)}</span><span class="mw-nama"><b>${escapeHtml(nama)}</b><small>${escapeHtml(_smJabatan())}</small></span></button>`;
  if (foto) { const img = new Image(); img.alt = ""; img.onload = () => d.querySelector(".mw-foto").replaceChildren(img); img.src = foto; } // alamat sama dengan foto di bilah atas → tidak diunduh dua kali
  d.querySelector(".mw-akun").onclick = () => { toggleSidebar(false); bukaMenuAkun(); };
  kaki.appendChild(d);
}

// ── Gerak cair ("liquid notch"): bola menu aktif tenggelam ke dalam bilah, lalu muncul di menu baru dan
//    tepi bilah melekuk mengikutinya. Komputer: di tepi kanan menu samping · HP: di atas navigasi bawah. ──
const _smArab = () => document.documentElement.dir === "rtl"; // Arab: menu di kanan layar, bola di tepi kirinya
const SM_CAIR = { samping: null, bawah: null, y: null, kunci: "", hp: "", raf: 0 };
const _SM_LEKUK = "M34 0C34 17 31 23 23 30C15 37 6 42 6 55C6 68 15 73 23 80C31 87 34 93 34 110";
function _smBola(ikon, bawah) {
  const d = document.createElement("div"); d.className = "sm-cair" + (bawah ? " bawah" : ""); d.setAttribute("aria-hidden", "true");
  d.innerHTML = `<svg viewBox="0 0 34 110"><path class="isi" d="${_SM_LEKUK}z"/><path class="tepi" d="${_SM_LEKUK}"/></svg><b></b>`;
  if (ikon) { const k = ikon.cloneNode(true); k.removeAttribute("style"); d.lastChild.appendChild(k); }
  return d;
}
function _smCairMasuk(d, bawah, tunda) {
  if (gkKurangi()) return;
  const s = bawah ? "Y" : "X", dalam = bawah || _smArab() ? 32 : -32;
  gkGerak(d.firstChild, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 620, GK_PEGAS, tunda);
  gkGerak(d.lastChild, [{ transform: `translate${s}(${dalam}px) scale(.55)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }], 680, GK_PEGAS, tunda + 50);
}
function _smCairKeluar(d, bawah) {
  if (gkKurangi()) return d.remove();
  const s = bawah ? "Y" : "X", dalam = bawah || _smArab() ? 32 : -32, z = "cubic-bezier(.5,0,.75,.3)";
  gkGerak(d.lastChild, [{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.55 }, { transform: `translate${s}(${dalam}px) scale(.55)`, opacity: 0 }], 210, z, 0, "forwards");
  gkGerak(d.firstChild, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], 230, z, 40, "forwards");
  setTimeout(() => d.remove(), 290);
}
// menu yang ditandai: menu aktif, atau judul kelompoknya bila sedang terlipat
function _smSasaran() {
  const a = document.querySelector("#nav-list .nav-item.active"); if (!a) return null;
  const b = a.closest(".sm-blok"); return b && !b.classList.contains("buka") ? b.querySelector(".sm-judul") : a;
}
function _smCairLetak() { // ikut gulir, lipatan, dan lebar menu
  const d = SM_CAIR.samping, el = d && _smSasaran(); if (!el) return;
  const r = el.getBoundingClientRect(), n = qs("nav-list").getBoundingClientRect(), s = qs("sidebar").getBoundingClientRect(), y = r.top + r.height / 2;
  d.style.transform = `translate(${_smArab() ? s.left : s.right - 34}px,${y - 55}px)`;
  d.classList.toggle("sembunyi", y < n.top + 18 || y > n.bottom - 18);
}
function smCair(pindah) {
  const el = document.documentElement.classList.contains("sm-mewah") && _smLebar() ? _smSasaran() : null, kunci = el ? (el.dataset.key || el.title || "") + "|" + el.className.includes("sm-judul") : "";
  document.querySelectorAll("#nav-list .sm-di-bola").forEach((x) => x.classList.remove("sm-di-bola"));
  if (el) el.classList.add("sm-di-bola");
  if (el && pindah) { const n = qs("nav-list"), r = el.getBoundingClientRect(), k = n.getBoundingClientRect(); if (r.top < k.top + 20 || r.bottom > k.bottom - 30) n.scrollTop += r.top - k.top - k.height / 2; } // dibuka dari pencarian: menunya digulirkan ke tampilan
  if (kunci !== SM_CAIR.kunci || !SM_CAIR.samping !== !el) {
    const lama = SM_CAIR.samping; SM_CAIR.kunci = kunci; SM_CAIR.samping = null;
    if (lama) _smCairKeluar(lama);
    if (el) { const ik = el.querySelector("svg") || el.firstElementChild, d = SM_CAIR.samping = _smBola(ik); qs("app").appendChild(d); _smCairLetak(); _smCairMasuk(d, false, lama ? 130 : 0); }
  }
  // selama lipatan bergerak (0,3 detik) letaknya diikuti terus
  cancelAnimationFrame(SM_CAIR.raf); const akhir = performance.now() + 420;
  const ikut = () => { _smCairLetak(); if (performance.now() < akhir) SM_CAIR.raf = requestAnimationFrame(ikut); }; ikut(); setTimeout(_smCairLetak, 450);
}
if (typeof renderBottomNav === "function") {
  const _smBawah = renderBottomNav;
  renderBottomNav = function () { // eslint-disable-line no-global-assign
    const nav = qs("bottom-nav"), lama = nav && nav.querySelector(".sm-cair"), h = _smBawah.apply(this, arguments);
    try {
      const it = nav ? [...nav.querySelectorAll(".bn-item")] : []; if (!it.length || !STATE.currentPage) return h;
      const a = it.find((x) => x.classList.contains("active")) || it[it.length - 1], i = it.indexOf(a), kunci = String(i); // halaman lain → tombol Menu
      a.classList.add("sm-di-bola"); a.setAttribute("aria-current", "page");
      const d = _smBola(a.querySelector("svg"), true); const letak = ((i + 0.5) / it.length) * 100; d.style.left = (_smArab() ? 100 - letak : letak) + "%"; nav.appendChild(d);
      if (SM_CAIR.hp !== kunci) { if (lama && SM_CAIR.hp !== "") { nav.appendChild(lama); _smCairKeluar(lama, true); } _smCairMasuk(d, true, SM_CAIR.hp === "" ? 0 : 130); SM_CAIR.hp = kunci; }
    } catch (e) { console.warn("Navigasi bawah:", e); }
    return h;
  };
}

(function smPasang() {
  if (typeof renderSidebar !== "function") return;
  const asli = renderSidebar;
  renderSidebar = function () { // eslint-disable-line no-global-assign
    const nav = qs("nav-list"), gulir = nav.scrollTop;
    const h = asli.apply(this, arguments);
    try {
      const grup = _smSusun(), kini = (STATE.ruang || "") + "|" + STATE.currentPage, pindah = kini !== SM.aktif;
      if (pindah) { if (grup) SM.buka = grup; SM.aktif = kini; }
      nav.classList.toggle("sm-diam", !pindah); // digambar ulang tanpa pindah halaman → jangan memantul lagi
      nav.classList.add("sm-seketika"); _smTerapkanBuka(); nav.scrollTop = gulir; void nav.offsetHeight; nav.classList.remove("sm-seketika");
      smCair(pindah);
    } catch (e) { console.warn("Susun menu:", e); }
    return h;
  };

  // tombol lipat (komputer) di kepala menu samping
  const sb = qs("sidebar"), akar = document.documentElement;
  const tombol = document.createElement("button");
  tombol.type = "button"; tombol.id = "sm-lipat"; tombol.innerHTML = _smSvg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path class="sm-lipat-panah" d="m16 9.5-2.5 2.5 2.5 2.5"/>', "ikon-garis");
  const terap = (ciut) => { akar.classList.toggle("sm-ciut", ciut); tombol.title = t(ciut ? "smLebar" : "smCiut"); tombol.setAttribute("aria-label", tombol.title); };
  let ciut = false; try { ciut = localStorage.getItem("menuCiut") === "1"; } catch (e) {}
  terap(ciut);
  akar.classList.add("sm-mewah");
  tombol.onclick = () => { ciut = !ciut; try { localStorage.setItem("menuCiut", ciut ? "1" : "0"); } catch (e) {} terap(ciut); tombol.blur(); sb.classList.toggle("sm-tahan", ciut); };
  ["mouseenter", "mouseleave"].forEach((x) => sb.addEventListener(x, () => sb.classList.remove("sm-tahan"))); // baru diciutkan: jangan langsung melebar lagi selama tetikus masih di situ
  sb.querySelector(".brand").appendChild(tombol);

  qs("nav-list").addEventListener("scroll", _smCairLetak, { passive: true });
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => _smCairLetak()); ro.observe(sb); ro.observe(qs("nav-list")); }
  matchMedia("(min-width:861px)").addEventListener("change", () => smCair());

  // papan ketik: Enter/Spasi membuka menu, Esc menutup laci
  sb.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("nav-item")) { e.preventDefault(); e.target.click(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !_smLebar() && sb.classList.contains("open")) toggleSidebar(false); });
  // HP: geser ke kiri untuk menutup laci
  let t0 = null;
  sb.addEventListener("touchstart", (e) => { t0 = e.touches[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  sb.addEventListener("touchend", (e) => { const s = e.changedTouches[0]; if (t0 && s && !_smLebar() && (s.clientX - t0.x) * (_smArab() ? -1 : 1) < -60 && Math.abs(s.clientY - t0.y) < 50) toggleSidebar(false); t0 = null; }, { passive: true });
  // bahasa diganti → judul halaman di bilah atas dan tombol lipat ikut (menunya sendiri digambar ulang renderSidebar)
  const label = () => { const a = document.querySelector("#nav-list .nav-item.active > span:not([class])"); return a ? a.textContent.trim() : ""; };
  const bhs = applyLanguage;
  applyLanguage = function () { // eslint-disable-line no-global-assign
    const j = qs("topbar-title"), lama = label(), sama = j && lama && j.textContent.trim() === lama, h = bhs.apply(this, arguments);
    if (sama && label()) j.textContent = label();
    terap(ciut); SM_CAIR.samping && _smCairLetak();
    if (qs("tur-baru") && typeof _turKartuBaru === "function") _turKartuBaru(); // kartu Fitur baru di Beranda
    return h;
  };
  // foto/nama di bilah atas berganti → kartu profil ikut
  if (typeof _perbaruiFotoGuruPill === "function") { const f = _perbaruiFotoGuruPill; _perbaruiFotoGuruPill = function () { const r = f.apply(this, arguments); smProfil(); return r; }; } // eslint-disable-line no-global-assign
  renderSidebar();
})();
