// ============================================================
//  PORTAL SANTRI — inti (portal.html)
//  Masuk: link /portal?r=A|Pa|Pi → pilih kelas → nama → tanggal lahir → PIN 4–8 angka → (tawaran) sidik jari.
//  Tiap kali dibuka: sidik jari (bila aktif) atau PIN. Token 90 hari dari /api/portal.
//  Beberapa akun dalam satu HP (kakak-adik) disimpan di localStorage "ps:akun".
//  Menu: Beranda · Tahfizh · [Murojaah] · Akademik · Layanan. Game & klasemen: portal-murojaah.js
// ============================================================
const RUANG_P = { A: { nama: "Paket A", foto: "assets/foto/gedung-paket-a.jpg", warna: "#0b8a6c" }, Pa: { nama: "Paket B & C Putra", foto: "assets/foto/gedung-asrama.jpg", warna: "#0b1a4a" }, Pi: { nama: "Paket B & C Putri", foto: "assets/foto/gedung-putri.jpg", warna: "#7c3aed" } };
const BULAN_P = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const P = { r: null, akun: null, data: null, tab: "beranda", daftar: null, berita: null, pasang: null };
const $p = (id) => document.getElementById(id);
const escP = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lsP = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const b64uP = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dariB64uP = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const angkaP = (n) => Number(n || 0).toLocaleString("id-ID");
const panggilan = (nama) => String(nama || "").split(/\s+/)[0] || "Santri";

// ── ikon garis ──
const D = {
  rumah: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", quran: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM9 7h6M9 11h6", topi: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  chat: "M4 5h16v11H9l-5 4z", piala: "M8 4h8v5a4 4 0 0 1-8 0zM6 5H3v2a3 3 0 0 0 3 3M18 5h3v2a3 3 0 0 1-3 3M12 13v4M8 21h8", mik: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  ceklis: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9", grafik: "M4 20V10M10 20V4M16 20v-7M22 20H2", kal: "M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2zM8 2v4M16 2v4",
  hati: "M12 21s-7-4.5-7-11a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 6.5-7 11-7 11z", bug: "M8 8h8v8a4 4 0 0 1-8 0zM9 4l2 3M15 4l-2 3M3 12h5M16 12h5", lampu: "M9 18h6M10 21h4M12 3a6 6 0 0 1 4 10.5c-.8.8-1 1.5-1 2.5H9c0-1-.2-1.7-1-2.5A6 6 0 0 1 12 3z",
  medali: "M8 2l4 6 4-6M12 22a6 6 0 1 0 0-12 6 6 0 0 0 0 12z", jam: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", api: "M12 22c4 0 7-3 7-7 0-5-5-7-4-12-3 2-6 5-6 9-1-1-2-2-2-4-2 2-2 4-2 7 0 4 3 7 7 7z",
  bintang: "M12 2l3 6 6 1-4.5 4 1 6.5L12 16l-5.5 3.5 1-6.5L3 9l6-1z", orang: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", lonceng: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  jari: "M12 11v3M8 8a5 5 0 0 1 9 3v2M6 12a6 6 0 0 1 1-4M17 16c0 2-1 4-2 5M9 14c0 3 1 5 2 7M12 6a7 7 0 0 0-7 7c0 2 .5 4 1.5 6", kunci: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  keluar: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10", unduh: "M12 3v12M7 10l5 5 5-5M5 21h14", ganti: "M4 7h13l-3-3M20 17H7l3 3", kiri: "M15 5l-7 7 7 7", wa: "M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z",
  putar: "M5 4l14 8-14 8z", ulang: "M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0 0 13 2M19 9A7 7 0 0 0 6 7",
};
const svgP = (d, n = 22, w = 2.2) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const icP = (d, k = 1, n = 54, r = 18, s = 24) => `<span class="ic ic${k}" style="width:${n}px;height:${n}px;border-radius:${r}px">${svgP(d, s)}</span>`;

// ── avatar 3D unik: hewan × warna × aksesoris (bawaan dari id santri) ──
const AV_WARNA = [["#ffd6b5", "#f08a4b"], ["#c4a3ff", "#7c3aed"], ["#ffb0d8", "#e5338f"], ["#6fdcff", "#0b7cc2"], ["#7beaa4", "#15a046"], ["#ffe585", "#d99a06"], ["#b3c4ff", "#5b6cf0"], ["#fda4af", "#e11d48"], ["#99f6e4", "#0d9488"], ["#d9f99d", "#65a30d"], ["#fdba74", "#c2410c"], ["#e9d5ff", "#9333ea"]];
const AV_HEWAN = ["Kucing", "Kelinci", "Beruang", "Panda", "Rubah", "Burung Hantu"];
const AV_AKS = ["Tanpa Aksesoris", "Peci", "Kacamata", "Mahkota", "Syal", "Bintang", "Bunga", "Headphone"];
function hashP(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function avatarBawaan(id) { const h = hashP(id); return { h: h % 6, w: (h >>> 4) % 12, k: (h >>> 9) % 8 }; }
function avatarSVG(av, id, n = 64) {
  const a = av && typeof av === "object" ? av : avatarBawaan(id), [w1, w2] = AV_WARNA[a.w % 12], hw = a.h % 6, k = a.k % 8, g = "g" + hashP(id + JSON.stringify(a)).toString(36);
  const telinga = [`<path d="M14 24 10 6l14 10M50 24l4-18-14 10" fill="url(#${g})"/>`, `<ellipse cx="22" cy="12" rx="6" ry="15" fill="url(#${g})"/><ellipse cx="42" cy="12" rx="6" ry="15" fill="url(#${g})"/><ellipse cx="22" cy="13" rx="3" ry="10" fill="#fff" opacity=".55"/><ellipse cx="42" cy="13" rx="3" ry="10" fill="#fff" opacity=".55"/>`,
    `<circle cx="15" cy="18" r="8" fill="url(#${g})"/><circle cx="49" cy="18" r="8" fill="url(#${g})"/>`, `<circle cx="15" cy="18" r="8" fill="#2a2140"/><circle cx="49" cy="18" r="8" fill="#2a2140"/>`,
    `<path d="M12 28 8 6l16 12M52 28l4-22-16 12" fill="url(#${g})"/><path d="M13 22 11 11l7 6M51 22l2-11-7 6" fill="#fff" opacity=".6"/>`, `<path d="M16 20 12 8l10 8M48 20l4-12-10 8" fill="url(#${g})"/>`][hw];
  const muka = hw === 3 ? `<ellipse cx="23" cy="34" rx="7" ry="8" fill="#2a2140" transform="rotate(-15 23 34)"/><ellipse cx="41" cy="34" rx="7" ry="8" fill="#2a2140" transform="rotate(15 41 34)"/>` : hw === 5 ? `<circle cx="23" cy="33" r="9" fill="#fff"/><circle cx="41" cy="33" r="9" fill="#fff"/>` : "";
  const mata = `<circle cx="23" cy="34" r="3.2" fill="${hw === 3 ? "#fff" : "#2a2140"}"/><circle cx="41" cy="34" r="3.2" fill="${hw === 3 ? "#fff" : "#2a2140"}"/><circle cx="24.2" cy="32.8" r="1.1" fill="#fff"/><circle cx="42.2" cy="32.8" r="1.1" fill="#fff"/>`;
  const mulut = hw === 5 ? `<path d="M29 40l3 4 3-4z" fill="#f59e0b"/>` : `<ellipse cx="32" cy="41" rx="2.6" ry="1.8" fill="#2a2140"/><path d="M28 44q4 3 8 0" stroke="#2a2140" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  const pipi = `<circle cx="17" cy="42" r="3.2" fill="#ff8fb1" opacity=".7"/><circle cx="47" cy="42" r="3.2" fill="#ff8fb1" opacity=".7"/>`;
  const aks = ["", `<path d="M18 19q14-9 28 0v-6q-14-6-28 0z" fill="#1f2937"/><path d="M20 15q12-5 24 0" stroke="#fbbf24" stroke-width="1.6" fill="none"/>`, `<circle cx="23" cy="34" r="7" fill="none" stroke="#1f2937" stroke-width="2.4"/><circle cx="41" cy="34" r="7" fill="none" stroke="#1f2937" stroke-width="2.4"/><path d="M30 34h4" stroke="#1f2937" stroke-width="2.4"/>`,
    `<path d="M20 16l4-10 4 7 4-9 4 9 4-7 4 10z" fill="#fbbf24" stroke="#d97706" stroke-width="1.2"/>`, `<path d="M14 52q18 8 36 0l-2 8q-16 6-32 0z" fill="#ef4444"/><path d="M40 55l4 8 4-2-3-7" fill="#dc2626"/>`,
    `<path d="M50 10l2 5 5 .5-4 3.5 1 5-4-2.5-4 2.5 1-5-4-3.5 5-.5z" fill="#fde047" stroke="#eab308"/>`, `<circle cx="46" cy="14" r="3" fill="#fde047"/><circle cx="46" cy="9" r="3.4" fill="#f9a8d4"/><circle cx="50.5" cy="12.5" r="3.4" fill="#f9a8d4"/><circle cx="49" cy="17.5" r="3.4" fill="#f9a8d4"/><circle cx="43" cy="17.5" r="3.4" fill="#f9a8d4"/><circle cx="41.5" cy="12.5" r="3.4" fill="#f9a8d4"/>`,
    `<path d="M12 34a20 20 0 0 1 40 0" stroke="#1f2937" stroke-width="3.5" fill="none"/><rect x="7" y="30" width="8" height="12" rx="4" fill="#ef4444"/><rect x="49" y="30" width="8" height="12" rx="4" fill="#ef4444"/>`][k];
  return `<svg width="${n}" height="${n}" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></radialGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${g}b)"/>${telinga}<circle cx="32" cy="36" r="19" fill="url(#${g})"/><ellipse cx="26" cy="25" rx="7" ry="4" fill="#fff" opacity=".5"/>${muka}${mata}${pipi}${mulut}${aks}</svg>`;
}

// ── alat tampilan ──
let _toastT;
function toastP(pesan) { const t = $p("toast"); t.textContent = pesan; t.classList.add("on"); clearTimeout(_toastT); _toastT = setTimeout(() => t.classList.remove("on"), 3200); }
function lembar(judul, html) { $p("lembar").innerHTML = `<div class="pegangan"><h3>${judul}</h3><button class="tutup-x pegas" aria-label="Tutup" onclick="tutupLembar()">✕</button></div><div class="urut">${html}</div>`; $p("lapis").classList.add("buka"); }
function tutupLembar() { $p("lapis").classList.remove("buka"); }
function konfeti(n = 140) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $p("konfeti"), x = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight), warna = ["#fbbf24", "#f472b6", "#a78bfa", "#34d399", "#60a5fa", "#fb7185"];
  const k = [...Array(n)].map(() => ({ x: W / 2 + (Math.random() - 0.5) * 80, y: H * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, w: warna[(Math.random() * warna.length) | 0] }));
  let f = 0; (function jalan() { x.clearRect(0, 0, W, H); k.forEach((p) => { p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.w; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 170) requestAnimationFrame(jalan); else x.clearRect(0, 0, W, H); })();
}
function hitungNaik(el, ke) { if (!el) return; const dari = 0, t0 = performance.now(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = angkaP(ke); return; } (function f(t) { const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = angkaP(Math.round(dari + (ke - dari) * e)); if (p < 1) requestAnimationFrame(f); })(t0); }
function getar(ms = 30) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

// ── API ──
async function api(b, q, metode) {
  const h = { "Content-Type": "application/json" }; if (P.akun && P.akun.tok) h.Authorization = "Bearer " + P.akun.tok;
  let r;
  try { r = metode === "POST" ? await fetch("/api/portal", { method: "POST", headers: h, body: JSON.stringify(q || {}) }) : await fetch("/api/portal?b=" + b + (q ? "&" + new URLSearchParams(q) : ""), { headers: h }); }
  catch (e) { throw new Error("Internet terputus. Periksa koneksi lalu coba lagi."); }
  const d = await r.json().catch(() => ({ ok: false, galat: "Server sedang sibuk, coba lagi" }));
  if (d.keluar && P.akun) { simpanAkun({ ...P.akun, tok: null }); P.akun.tok = null; }
  if (!d.ok) { const e = new Error(d.galat || "Gagal"); e.keluar = d.keluar; throw e; }
  return d;
}
const kirim = (aksi, isi) => api("", { aksi, ...(isi || {}) }, "POST");

// ── akun tersimpan di HP ──
const semuaAkun = () => lsP.get("ps:akun", []);
function simpanAkun(a) { const l = semuaAkun().filter((x) => !(x.id === a.id && x.r === a.r)); l.unshift(a); lsP.set("ps:akun", l.slice(0, 6)); }
function hapusAkun(a) { lsP.set("ps:akun", semuaAkun().filter((x) => !(x.id === a.id && x.r === a.r))); }

// ── tema ──
function pasangTema(r) {
  P.r = r; lsP.set("ps:r", r);
  document.getElementById("app").className = "t-" + r; document.body.className = "t-" + r;
  document.querySelector('meta[name="theme-color"]').setAttribute("content", RUANG_P[r].warna);
}
function kepalaFoto(isi, tinggi) {
  return `<div class="kepala" ${tinggi ? `style="height:${tinggi}px"` : ""}><img class="foto kenburns" src="${RUANG_P[P.r].foto}" alt=""><div class="aurora"></div><div class="lapis"></div>
    <span class="titik kerlip" style="left:30%;top:46px;width:6px;height:6px"></span><span class="titik kerlip" style="left:64%;top:120px;width:4px;height:4px;animation-delay:-1.2s"></span><span class="titik kerlip" style="left:12%;top:160px;width:5px;height:5px;animation-delay:-2.1s"></span>${isi}</div>`;
}
const lencanaSekolah = () => `<div class="lencana-sek"><img src="assets/logo-pkbm-256.png" alt="Logo PKBM Al Umm"><span style="font-size:11px;font-weight:800;line-height:1.15">PKBM Al Umm Barabai<br><span style="font-weight:600;opacity:.9">${RUANG_P[P.r].nama}</span></span></div>`;

// ════════════════════ MASUK ════════════════════
const M = { kelas: null, siswa: null, tgl: null, pin: "", pin1: null, mode: null };
async function mulaiPortal() {
  const q = new URLSearchParams(location.search).get("r");
  const r = RUANG_P[q] ? q : lsP.get("ps:r", null);
  if (!r) return layarPilihJenjang();
  pasangTema(r);
  const akun = semuaAkun().filter((a) => a.r === r);
  if (akun.length) return layarAkun(akun);
  layarKelas();
}
function layarPilihJenjang() {
  pasangTema("Pa");
  $p("app").innerHTML = `<div class="layar-masuk">${kepalaFoto(`<div style="position:relative;padding:22px 18px;color:#fff">${lencanaSekolah()}<h1 style="margin:26px 0 4px;font-size:30px">Portal Santri</h1><p style="margin:0;opacity:.92">Pilih jenjangmu</p></div>`)}
    <div class="kotak-masuk kaca urut">${Object.entries(RUANG_P).map(([k, v], i) => `<button class="baris-nama kaca pegas" style="margin-bottom:8px" onclick="location.search='?r=${k}'">${icP(D.topi, i + 1, 46, 16, 22)}<span><b>${v.nama}</b></span></button>`).join("")}</div></div>`;
}
function kerangkaMasuk(judul, sub, isi) {
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="layar-masuk">${kepalaFoto(`<div style="position:relative;padding:20px 18px;color:#fff">${lencanaSekolah()}<h1 style="margin:28px 0 4px;font-size:30px;letter-spacing:-.5px">Portal Santri</h1><p style="margin:0;opacity:.92;font-weight:600">Murojaah, klasemen & semua kebutuhan santri</p></div>`)}
    <div class="kotak-masuk kaca halaman"><p style="margin:0;font-size:11px;font-weight:800;letter-spacing:1px;color:var(--c1b)">${sub}</p><h2 style="margin:4px 0 14px;font-size:21px;color:var(--tx)">${judul}</h2>${isi}</div></div>`;
}
function layarAkun(akun) {
  kerangkaMasuk("Selamat datang kembali", "MASUK", `<div class="daftar-nama urut">${akun.map((a, i) => `<button class="baris-nama kaca pegas" onclick="pilihAkun(${i})"><span style="width:48px;height:48px;border-radius:16px;overflow:hidden;flex:0 0 48px">${avatarSVG(a.av, a.id, 48)}</span><span style="flex:1"><b>${escP(a.nama)}</b><small>${escP(a.kelas || "")}${a.cred ? " · Sidik Jari Aktif" : ""}</small></span>${svgP(a.cred ? D.jari : D.kunci, 22)}</button>`).join("")}</div>
    <button class="tombol garis lebar" style="margin-top:12px" onclick="layarKelas()">${svgP(D.orang, 18)} Masuk dengan Akun Lain</button>`);
  P._akunTampil = akun;
}
function pilihAkun(i) {
  const a = P._akunTampil[i]; P.akun = { ...a }; M.siswa = { id: a.id, nama: a.nama, kelas: a.kelas }; M.tgl = null;
  if (a.cred) return bukaSidik(); // sidik jari aktif → diminta setiap kali dibuka
  if (a.tok) return masukBeranda(); // tanpa sidik jari: sesi tersimpan 90 hari
  layarPin(true);
}
async function ambilDaftar() { if (!P.daftar) P.daftar = await api("santri", { r: P.r }); return P.daftar; }
async function layarKelas() {
  kerangkaMasuk("Kamu kelas berapa?", "LANGKAH 1 DARI 3", `<div style="text-align:center;padding:20px;color:#5a5474">Memuat…</div>`);
  try {
    const d = await ambilDaftar(), kelas = [...new Set(d.santri.map((s) => s.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
    kerangkaMasuk("Kamu kelas berapa?", "LANGKAH 1 DARI 3", `<div class="grid2 urut">${kelas.map((k, i) => `<button class="bento kaca pegas" onclick="layarNama('${escP(k)}')">${icP(D.topi, (i % 4) + 1, 42, 14, 20)}<b>${escP(k)}</b><small>${d.santri.filter((s) => s.kelas === k).length} santri</small></button>`).join("")}</div>${semuaAkun().filter((a) => a.r === P.r).length ? `<button class="tombol garis lebar" style="margin-top:12px" onclick="mulaiPortal()">Kembali</button>` : ""}`);
  } catch (e) { kerangkaMasuk("Gagal memuat", "MASUK", `<p>${escP(e.message)}</p><button class="tombol lebar" onclick="layarKelas()">Coba Lagi</button>`); }
}
function layarNama(kelas) {
  M.kelas = kelas;
  const daftar = P.daftar.santri.filter((s) => s.kelas === kelas);
  kerangkaMasuk("Pilih namamu", "LANGKAH 2 DARI 3 · " + escP(kelas), `<input class="isian" placeholder="Cari nama…" oninput="saringNamaP(this.value)" style="margin-bottom:10px"><div class="daftar-nama urut" id="daftar-nama">${daftar.map((s) => `<button class="baris-nama kaca pegas" data-n="${escP(s.nama.toLowerCase())}" onclick="pilihNama('${s.id}')"><span style="width:42px;height:42px;border-radius:14px;overflow:hidden;flex:0 0 42px">${avatarSVG(null, s.id, 42)}</span><span><b>${escP(s.nama)}</b><small>${s.pin ? "Sudah punya PIN" : "Belum pernah masuk"}</small></span></button>`).join("")}</div><button class="tombol garis lebar" style="margin-top:12px" onclick="layarKelas()">Kembali</button>`);
}
function saringNamaP(v) { v = v.toLowerCase(); document.querySelectorAll("#daftar-nama button").forEach((b) => { b.hidden = !b.dataset.n.includes(v); }); }
function pilihNama(id) {
  M.siswa = P.daftar.santri.find((s) => s.id === id); M.tgl = null;
  const th = new Date().getFullYear(), opsi = (a, b, f) => { let o = ""; for (let i = a; b >= a ? i <= b : i >= b; i += b >= a ? 1 : -1) o += `<option value="${i}">${f ? f(i) : i}</option>`; return o; };
  kerangkaMasuk("Tanggal lahirmu", "LANGKAH 3 DARI 3", `<div style="display:flex;gap:10px;align-items:center;margin-bottom:14px"><span style="width:46px;height:46px;border-radius:16px;overflow:hidden">${avatarSVG(null, id, 46)}</span><b style="color:var(--tx)">${escP(M.siswa.nama)}</b></div>
    <div style="display:grid;grid-template-columns:1fr 1.6fr 1.3fr;gap:8px"><div><label class="lbl" for="tg-h">Tanggal</label><select class="isian" id="tg-h">${opsi(1, 31)}</select></div><div><label class="lbl" for="tg-b">Bulan</label><select class="isian" id="tg-b">${opsi(1, 12, (i) => BULAN_P[i - 1])}</select></div><div><label class="lbl" for="tg-t">Tahun</label><select class="isian" id="tg-t">${opsi(th - 5, th - 22)}</select></div></div>
    <p style="font-size:12px;color:#5a5474;margin:10px 2px">Sesuai data di sekolah. Kalau tidak cocok padahal benar, tekan Lapor Kendala.</p>
    <button class="tombol lebar" id="tb-tgl" onclick="cekTanggal()">Lanjut</button>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="tombol garis" style="flex:1" onclick="layarNama(M.kelas)">Kembali</button><button class="tombol garis" style="flex:1" onclick="laporTanpaMasuk()">Lapor Kendala</button></div>`);
  $p("tg-t").value = th - 12;
}
async function cekTanggal() {
  const p2 = (n) => String(n).padStart(2, "0");
  M.tgl = `${$p("tg-t").value}-${p2($p("tg-b").value)}-${p2($p("tg-h").value)}`;
  const t = $p("tb-tgl"); t.disabled = true; t.textContent = "Memeriksa…";
  try { const d = await kirim("cek", { r: P.r, siswa: M.siswa.id, tgl: M.tgl }); P.akun = null; layarPin(d.punyaPin); }
  catch (e) { t.disabled = false; t.textContent = "Lanjut"; document.querySelector(".kotak-masuk").classList.add("goyang"); setTimeout(() => document.querySelector(".kotak-masuk")?.classList.remove("goyang"), 500); toastP(e.message); getar(120); }
}
function layarPin(punya) {
  M.pin = ""; M.pin1 = null; M.mode = punya ? "masuk" : "buat";
  const judul = punya ? "Masukkan PIN" : "Buat PIN Rahasia";
  kerangkaMasuk(judul, escP(M.siswa.nama), `<p id="pin-ket" style="margin:0;text-align:center;font-size:13px;color:#5a5474">${punya ? "PIN 4 sampai 8 angka milikmu" : "4 sampai 8 angka. Jangan beri tahu siapa pun."}</p>
    <div class="pin-titik" id="pin-titik">${[...Array(8)].map(() => "<i></i>").join("")}</div>
    <div class="papan">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button onclick="tekanPin('${n}')">${n}</button>`).join("")}<button onclick="tekanPin('h')" aria-label="Hapus">⌫</button><button onclick="tekanPin('0')">0</button><button onclick="tekanPin('ok')" aria-label="Selesai" style="color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))">✓</button></div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="tombol garis" style="flex:1" onclick="mulaiPortal()">Kembali</button>${punya ? `<button class="tombol garis" style="flex:1" onclick="laporTanpaMasuk(true)">Lupa PIN</button>` : ""}</div>`);
}
function tekanPin(k) {
  getar(12);
  if (k === "h") M.pin = M.pin.slice(0, -1); else if (k === "ok") return selesaiPin(); else if (M.pin.length < 8) M.pin += k;
  document.querySelectorAll("#pin-titik i").forEach((i, n) => i.classList.toggle("terisi", n < M.pin.length));
}
async function selesaiPin() {
  if (M.pin.length < 4) { toastP("PIN minimal 4 angka"); return; }
  if (M.mode === "buat" && M.pin1 === null) { M.pin1 = M.pin; M.pin = ""; $p("pin-ket").textContent = "Ulangi PIN yang sama untuk memastikan"; document.querySelectorAll("#pin-titik i").forEach((i) => i.classList.remove("terisi")); return; }
  if (M.mode === "buat" && M.pin1 !== M.pin) { toastP("PIN tidak sama, ulangi dari awal"); getar(120); return layarPin(false); }
  try {
    const d = await kirim("masuk", { r: P.r, siswa: M.siswa.id, pin: M.pin, tgl: M.tgl || undefined });
    const lama = semuaAkun().find((a) => a.id === M.siswa.id && a.r === P.r) || {};
    P.akun = { ...lama, r: P.r, id: M.siswa.id, nama: M.siswa.nama, kelas: M.siswa.kelas, tok: d.token };
    simpanAkun(P.akun); sessionStorage.setItem("ps:buka", "1");
    if (d.baru) konfeti(80);
    await masukBeranda();
    if (!P.akun.cred && window.PublicKeyCredential) setTimeout(tawarSidik, 900);
  } catch (e) {
    M.pin = ""; document.querySelectorAll("#pin-titik i").forEach((i) => i.classList.remove("terisi"));
    const k = document.querySelector(".kotak-masuk"); k.classList.add("goyang"); setTimeout(() => k.classList.remove("goyang"), 500); toastP(e.message); getar(150);
  }
}
// ── sidik jari ──
async function bukaSidik() {
  kerangkaMasuk("Tempelkan Sidik Jari", escP(P.akun.nama), `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px 0"><button class="ic ic1 denyut pegas" style="width:96px;height:96px;border-radius:32px;border:0" onclick="bukaSidik()" aria-label="Pindai sidik jari">${svgP(D.jari, 46, 2)}</button><p style="margin:0;font-size:13px;color:#5a5474;text-align:center">Sentuh tombol lalu tempel jari di sensor HP</p></div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="tombol garis" style="flex:1" onclick="mulaiPortal()">Kembali</button><button class="tombol garis" style="flex:1" onclick="layarPin(true)">Pakai PIN</button></div>`);
  try {
    const { tantangan } = await api("tantangan");
    const h = await navigator.credentials.get({ publicKey: { challenge: dariB64uP(tantangan), allowCredentials: [{ type: "public-key", id: dariB64uP(P.akun.cred), transports: ["internal"] }], userVerification: "required", timeout: 60000 } });
    const d = await kirim("sidikMasuk", { r: P.r, siswa: P.akun.id, credId: P.akun.cred, clientData: b64uP(h.response.clientDataJSON), authData: b64uP(h.response.authenticatorData), signature: b64uP(h.response.signature) });
    P.akun.tok = d.token; simpanAkun(P.akun); sessionStorage.setItem("ps:buka", "1"); getar(40); masukBeranda();
  } catch (e) { if (e && e.name !== "NotAllowedError" && e.name !== "AbortError") toastP(e.message || "Sidik jari gagal"); }
}
function tawarSidik() {
  lembar("Masuk Lebih Cepat", `<div style="text-align:center;padding:6px 0 4px"><span class="ic ic1 denyut" style="width:84px;height:84px;border-radius:28px">${svgP(D.jari, 42, 2)}</span><p style="color:var(--tx);font-size:14px">Aktifkan sidik jari supaya besok cukup tempel jari, tanpa mengetik PIN.</p></div><button class="tombol lebar" onclick="daftarSidik()">Aktifkan Sidik Jari</button><button class="tombol garis lebar" style="margin-top:8px" onclick="tutupLembar()">Nanti Saja</button>`);
}
async function daftarSidik() {
  try {
    const { tantangan } = await api("tantangan");
    const k = await navigator.credentials.create({ publicKey: { challenge: dariB64uP(tantangan), rp: { name: "Portal Santri PKBM Al Umm" }, user: { id: new TextEncoder().encode(P.akun.id.slice(0, 60)), name: P.akun.nama, displayName: P.akun.nama },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, timeout: 60000, attestation: "none" } });
    const spki = k.response.getPublicKey && k.response.getPublicKey();
    if (!spki) throw new Error("HP ini belum mendukung sidik jari untuk portal. Tetap bisa pakai PIN.");
    await kirim("sidikDaftar", { credId: b64uP(k.rawId), spki: b64uP(spki), alg: k.response.getPublicKeyAlgorithm(), clientData: b64uP(k.response.clientDataJSON) });
    P.akun.cred = b64uP(k.rawId); simpanAkun(P.akun); tutupLembar(); konfeti(60); toastP("Sidik jari aktif. Besok cukup tempel jari.");
  } catch (e) { if (e && e.name !== "NotAllowedError") toastP(e.message || "Gagal mengaktifkan sidik jari"); }
}
async function matikanSidik() { try { await kirim("sidikHapus", { credId: P.akun.cred }); } catch (e) {} P.akun.cred = null; simpanAkun(P.akun); toastP("Sidik jari dimatikan"); bukaProfil(); }

// ════════════════════ UTAMA ════════════════════
async function masukBeranda() {
  try { P.data = await api("beranda"); }
  catch (e) { if (e.keluar) { toastP(e.message); return mulaiPortal(); } toastP(e.message); return; }
  P.akun.av = P.data.av; P.akun.kelas = P.data.santri.kelas; simpanAkun(P.akun);
  if (P.data.tutup) return layarTutup();
  gambarUtama("beranda");
  if (!P.berita) api("berita").then((d) => { P.berita = d.berita; if (P.tab === "beranda") isiBerita(); }).catch(() => {});
}
function layarTutup() {
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="tutup-portal"><div class="masuk"><span class="ic ic1" style="width:96px;height:96px;border-radius:32px">${svgP(D.jam, 44)}</span><h2 style="margin:18px 0 6px;font-size:24px">Portal Sedang Istirahat</h2><p style="margin:0 0 6px;opacity:.95">Waktunya ${(P.data.jamTutup || []).map((x) => x[0] + "–" + x[1]).join(", ")} portal ditutup supaya kamu bisa belajar dan beristirahat.</p><p style="margin:0 0 18px;opacity:.95">Sampai jumpa nanti, ${escP(panggilan(P.data.santri.nama))}.</p><button class="tombol garis" onclick="bukaLayanan('lapor')">Lapor Kendala</button></div></div>`;
}
function gambarUtama(tab, mundur) {
  P.tab = tab; const d = P.data, rk = d.rekap;
  const isi = { beranda: htmlBeranda, tahfizh: () => htmlGrup("tahfizh"), akademik: () => htmlGrup("akademik"), layanan: () => htmlGrup("layanan") }[tab]();
  $p("app").innerHTML = `${kepalaFoto(`<div style="position:relative;padding:16px 16px 0;display:flex;justify-content:space-between;align-items:center">${lencanaSekolah()}<button class="ikon-kaca pegas" aria-label="Profil dan Pengaturan" onclick="bukaProfil()">${svgP(D.orang, 20)}</button></div>
    <div style="position:relative;padding:16px 16px 0;display:flex;gap:14px;align-items:center"><button class="avatar-bingkai denyut pegas" aria-label="Ubah avatar" onclick="bukaAvatar()"><span style="display:block">${avatarSVG(d.av, d.santri.id, 72)}</span></button>
    <div style="color:#fff;flex:1;min-width:0"><p style="margin:0;font-size:12.5px;opacity:.92">Assalamu'alaikum,</p><p style="margin:1px 0 0;font-size:21px;font-weight:800;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escP(d.santri.nama)}</p>
    <div class="bar" style="margin-top:7px;height:8px"><i style="width:${Math.min(100, ((rk.p % 500) / 500) * 100)}%"></i></div><p style="margin:4px 0 0;font-size:11px;font-weight:700;opacity:.95">${escP(d.santri.kelas)} · Level ${Math.floor(rk.p / 500) + 1} · ${angkaP(500 - (rk.p % 500))} poin lagi</p></div></div>`)}
    <div class="statbar urut">${[[D.api, 3, rk.s, "Hari Streak"], [D.bintang, 1, rk.p, "Poin"], [D.piala, 2, rk.peringkat ? "#" + rk.peringkat : "-", "Peringkat"]].map(([ik, k, v, n], i) => `<div class="stat kaca"><span class="ic ic${k}" style="width:34px;height:34px;border-radius:12px">${svgP(ik, 17, 2.4)}</span><span><b id="st-${i}">${typeof v === "number" ? 0 : v}</b><small>${n}</small></span></div>`).join("")}</div>
    <div class="isi halaman ${mundur ? "mundur" : ""}">${isi}</div>`;
  hitungNaik($p("st-0"), rk.s); hitungNaik($p("st-1"), rk.p);
  gambarNav(); if (tab === "beranda") isiBerita(); window.scrollTo({ top: 0 });
}
function gambarNav() {
  const n = $p("nav"); n.hidden = false;
  const t = [["beranda", "Beranda", D.rumah], ["tahfizh", "Tahfizh", D.quran], ["fab"], ["akademik", "Akademik", D.topi], ["layanan", "Layanan", D.chat]];
  n.innerHTML = `<div>${t.map(([k, l, ik]) => k === "fab" ? `<button class="ic ic2 fab denyut pegas" aria-label="Murojaah" onclick="bukaMurojaah()">${svgP(D.quran, 26, 2.3)}</button>` : `<button class="${P.tab === k ? "on" : ""}" onclick="pindahTab('${k}')">${svgP(ik, 21, 2.3)}<span>${l}</span><i></i></button>`).join("")}</div>`;
}
const URUT_TAB = ["beranda", "tahfizh", "akademik", "layanan"];
function pindahTab(k) { if (k === P.tab) return; getar(10); gambarUtama(k, URUT_TAB.indexOf(k) < URUT_TAB.indexOf(P.tab)); }

function htmlBeranda() {
  const d = P.data, juz = lsP.get("ps:juz", 30), sudah = (d.harianSelesai || []).includes(juz);
  return `<button class="tantangan pegas masuk" onclick="bukaMurojaah(${juz}, true)"><div class="kilau" style="position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)"></div>
      <span style="font-size:10.5px;font-weight:800;letter-spacing:.8px;opacity:.92">TANTANGAN HARI INI</span><span style="display:block;margin-top:3px;font-size:20px;font-weight:800">Juz ${juz} · 10 Soal</span>
      <span style="display:block;margin-top:4px;font-size:12px;opacity:.95">${sudah ? "Sudah selesai hari ini. Main lagi untuk latihan." : "Selesaikan untuk menjaga streak dan naik klasemen"}</span>
      <span class="chip" style="margin-top:10px">${sudah ? "Selesai" : "Mulai Sekarang"} ${svgP(D.putar, 12)}</span></button>
    <button class="kartu kaca pegas masuk" onclick="G.bagian='pilihan';lsP.set('ps:bagian','pilihan');bukaMurojaah()" style="border:0;width:100%;text-align:left;display:flex;gap:12px;align-items:center;font-family:inherit">${icP(D.quran, 4, 46, 16, 22)}<span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:var(--tx)">Murojaah Pilihan</b><small style="display:block;color:#5a5474;font-size:11.5px">Perjalanan 30 Juz · ${(d.rekap.lj || []).length}/30 tuntas</small><span class="bar" style="display:block;background:rgba(0,0,0,.07);height:7px;margin-top:6px"><i style="width:${Math.round(((d.rekap.lj || []).length / 30) * 100)}%;background:linear-gradient(90deg,var(--c4a),var(--c4b))"></i></span></span>${svgP(D.kanan || D.putar, 18)}</button>
    <div class="grid2 urut">${[["Tahfizh", "Hafalan & Klasemen", D.quran, 1, "pindahTab('tahfizh')"], ["Klasemen", d.rekap.peringkat ? `Kamu di urutan ${d.rekap.peringkat}` : "Lihat peringkat", D.piala, 3, "bukaKlasemen()"], ["Akademik", "Ujian & Kehadiran", D.topi, 4, "pindahTab('akademik')"], ["Layanan", "BK, Lapor, Saran", D.chat, 2, "pindahTab('layanan')"]]
      .map(([n, s, ik, k, f]) => `<button class="bento kaca pegas" onclick="${f}">${icP(ik, k, 46, 16, 23)}<span><b style="display:block">${n}</b><small>${s}</small></span></button>`).join("")}</div>
    <p class="judul-bag">Berita Al Umm</p><div class="berita kaca" id="berita"><div style="padding:60px 0;text-align:center;color:#5a5474;font-size:13px">Memuat berita…</div></div>`;
}
let _beritaT;
function isiBerita() {
  const el = $p("berita"); if (!el || !P.berita) return;
  if (!P.berita.length) { el.innerHTML = `<div style="padding:60px 0;text-align:center;color:#5a5474;font-size:13px">Belum ada berita</div>`; return; }
  el.innerHTML = `<div class="rel" id="berita-rel">${P.berita.map((b) => `<a href="${escP(b.link)}" target="_blank" rel="noopener">${b.foto ? `<img src="${escP(b.foto)}" alt="" loading="lazy">` : ""}<span>${escP(b.judul)}</span></a>`).join("")}</div><div class="titik-nav">${P.berita.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`;
  let i = 0; clearInterval(_beritaT);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  _beritaT = setInterval(() => { const r = $p("berita-rel"); if (!r) return clearInterval(_beritaT); i = (i + 1) % P.berita.length; r.style.transform = `translateX(-${i * 100}%)`; document.querySelectorAll("#berita .titik-nav i").forEach((t, n) => t.classList.toggle("on", n === i)); }, 4500);
}
// ── kelompok fitur ──
const GRUP = {
  tahfizh: { judul: "Tahfizh", ket: "Hafalan, murojaah dan ibadah harian", isi: [["Murojaah", "30 Juz · 5 Mode", D.quran, 1, "bukaMurojaah()"], ["Klasemen", "Per Juz & Pekan", D.piala, 3, "bukaKlasemen()"], ["Hafalan Saya", "Dari Ustadz", D.ceklis, 2, "bukaHafalan()"], ["Setor Suara", "Disimak Sistem", D.mik, 4, "bukaSetor()"], ["Mutaba'ah", "Ibadah Harian", D.jam, 2, "bukaMutabaah()"], ["Lencana", "Prestasi Murojaah", D.medali, 1, "bukaLencana()"], ["Duel", "Tantang Teman", D.piala, 4, "bukaDuel()"], ["Doa Al-Qur'an", "Dengan Audio", D.quran, 3, "bukaDoa()"]] },
  akademik: { judul: "Akademik", ket: "Pelajaran umum dan diniyyah", isi: [["Ujian", "Latihan & Ujian", D.ceklis, 1, "bukaUjian()"], ["Kehadiran", "Rekap Saya", D.kal, 2, "bukaHadir()"], ["Nilai", "Resmi dari Sekolah", D.grafik, 3, "bukaNilai()"], ["Materi", "Dari Jurnal Guru", D.topi, 4, "bukaMateri()"], ["Jadwal", "Pelajaran", D.jam, 1, "bukaJadwal()"], ["Olimpiade", "Umum & Diniyyah", D.medali, 3, "bukaOlimpiade()"]] },
  layanan: { judul: "Layanan", ket: "Terkirim lewat WhatsApp ke petugas jenjangmu", isi: [["Konsultasi BK", "Pribadi", D.hati, 2, "bukaLayanan('bk')"], ["Lapor Kendala", "Termasuk Lupa PIN", D.bug, 1, "bukaLayanan('lapor')"], ["Saran Fitur", "Ide & Tampilan", D.lampu, 3, "bukaLayanan('saran')"], ["Profil", "Avatar, PIN, Sidik Jari", D.orang, 4, "bukaProfil()"], ["Kalender", "Hijriah & Kaldik", D.kal, 1, "bukaKalender()"]] },
};
function htmlGrup(k) {
  const g = GRUP[k];
  return `<div class="kartu kaca masuk"><p style="margin:0;font-size:17px;font-weight:800;color:var(--tx)">${g.judul}</p><p style="margin:2px 0 14px;font-size:12px;color:#5a5474">${g.ket}</p>
    <div class="grid3 urut">${g.isi.map(([n, s, ik, w, f]) => `<button class="ubin pegas" onclick="${f || `segera('${n}')`}"><span style="position:relative">${icP(ik, f ? w : "g", 56, 19, 25)}${f ? "" : `<span style="position:absolute;top:-6px;right:-10px;font-size:9px;font-weight:800;padding:2px 6px;border-radius:99px;background:#fff;color:#5a5474;box-shadow:0 2px 6px rgba(0,0,0,.15)">Segera</span>`}</span><b>${n}</b><small>${s}</small></button>`).join("")}</div></div>
    ${k === "tahfizh" ? `<div class="kartu kaca masuk" style="display:flex;gap:12px;align-items:center;animation-delay:.12s">${icP(D.piala, 3, 46, 16, 22)}<div><b style="font-size:14px;color:var(--tx)">${P.data.rekap.peringkat ? `Peringkat ${P.data.rekap.peringkat} dari ${P.data.rekap.dari}` : "Belum masuk klasemen"}</b><p style="margin:2px 0 0;font-size:12px;color:#5a5474">${P.data.rekap.peringkat ? "Terus jaga streak harianmu" : "Selesaikan tantangan pertama untuk masuk klasemen"}</p></div></div>` : ""}`;
}
// ── Lencana: dihitung dari rekap murojaah (tanpa data tambahan) ──
function daftarLencana() {
  const r = P.data.rekap, lj = (r.lj || []).length, sm = Math.max(r.sm || 0, r.s || 0);
  return [
    ["Langkah Pertama", "Selesaikan 1 murojaah", r.m || 0, 1, D.bintang, 1],
    ["Istiqamah 3 Hari", "Streak harian 3 hari", sm, 3, D.api, 3],
    ["Istiqamah 7 Hari", "Streak harian 7 hari", sm, 7, D.api, 2],
    ["Istiqamah 30 Hari", "Streak harian 30 hari", sm, 30, D.api, 1],
    ["Nilai Sempurna", "Benar 10 dari 10", r.sp || 0, 1, D.ceklis, 4],
    ["Sempurna 10 Kali", "10 kali nilai sempurna", r.sp || 0, 10, D.ceklis, 2],
    ["Juz Amma Tuntas", "Tuntaskan Juz 30", (r.lj || []).includes(30) ? 1 : 0, 1, D.quran, 4],
    ["5 Juz Tuntas", "Perjalanan 30 Juz", lj, 5, D.quran, 1],
    ["10 Juz Tuntas", "Perjalanan 30 Juz", lj, 10, D.quran, 3],
    ["20 Juz Tuntas", "Perjalanan 30 Juz", lj, 20, D.quran, 2],
    ["Khatam Murojaah", "Tuntaskan 30 juz", lj, 30, D.medali, 3],
    ["500 Poin", "Kumpulkan 500 poin", r.p || 0, 500, D.piala, 1],
    ["2.000 Poin", "Kumpulkan 2.000 poin", r.p || 0, 2000, D.piala, 3],
    ["10.000 Poin", "Kumpulkan 10.000 poin", r.p || 0, 10000, D.piala, 2],
  ];
}
function bukaLencana() {
  const L = daftarLencana(), dapat = L.filter((x) => x[2] >= x[3]).length;
  lembar("Lencana Saya", `<p style="margin:0 0 12px;color:#5a5474;font-size:13px">${dapat} dari ${L.length} lencana sudah diraih. Terus murojaah dengan jujur.</p>
    <div class="grid3">${L.map(([n, k, nilai, target, ik, w]) => { const ok = nilai >= target, pr = Math.min(100, Math.round((nilai / target) * 100)); return `<div style="text-align:center;padding:10px 4px;border-radius:18px;background:${ok ? "linear-gradient(150deg,#fff,var(--g3))" : "rgba(0,0,0,.03)"}"><span style="display:inline-block;${ok ? "" : "filter:grayscale(1);opacity:.45"}">${icP(ik, w, 52, 18, 24)}</span><b style="display:block;font-size:11.5px;color:var(--tx);margin-top:6px;line-height:1.2">${n}</b><small style="display:block;font-size:10px;color:#5a5474">${ok ? "Diraih" : k}</small>${ok ? "" : `<span class="bar" style="display:block;background:rgba(0,0,0,.08);height:5px;margin:5px 8px 0"><i style="width:${pr}%;background:var(--c2b)"></i></span>`}</div>`; }).join("")}</div>`);
}
function segera(n) { toastP(`${n} sedang disiapkan, insyaAllah segera hadir`); }
function bukaUjian() { location.href = "santri.html?ruang=" + P.r; }
async function bukaHadir(bln) {
  const now = new Date(Date.now() + 8 * 3600e3), b = bln || now.toISOString().slice(0, 7);
  lembar("Kehadiran Saya", `<p style="text-align:center;color:#5a5474">Memuat…</p>`);
  try {
    const d = await api("hadir", { bulan: b }), [y, m] = b.split("-").map(Number), akhir = new Date(y, m, 0).getDate(), awal = new Date(y, m - 1, 1).getDay();
    const peta = Object.fromEntries(d.hari.map((x) => [x.t, x.s])), WARNA = { H: ["#22c55e", "Hadir"], S: ["#f59e0b", "Sakit"], I: ["#3b82f6", "Izin"], A: ["#ef4444", "Alpha"] };
    const kode = (s) => { s = String(s || "").toUpperCase(); return s.startsWith("H") ? "H" : s.startsWith("S") ? "S" : s.startsWith("I") ? "I" : s.startsWith("A") ? "A" : ""; };
    const hit = { H: 0, S: 0, I: 0, A: 0 }; d.hari.forEach((x) => { const k = kode(x.s); if (k) hit[k]++; });
    const geser = (n) => { const t = new Date(y, m - 1 + n, 1); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}`; };
    let sel = ""; for (let i = 0; i < awal; i++) sel += "<span></span>";
    for (let t = 1; t <= akhir; t++) { const k = kode(peta[`${b}-${String(t).padStart(2, "0")}`]); sel += `<span style="height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;${k ? `background:${WARNA[k][0]};color:#fff;box-shadow:inset 0 2px 1px rgba(255,255,255,.4)` : "background:#fff;color:#9a95b0"}">${t}</span>`; }
    $p("lembar").querySelector(".urut").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="tutup-x" aria-label="Bulan sebelumnya" onclick="bukaHadir('${geser(-1)}')">‹</button><b style="color:var(--tx)">${BULAN_P[m - 1]} ${y}</b><button class="tutup-x" aria-label="Bulan berikutnya" onclick="bukaHadir('${geser(1)}')">›</button></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;font-size:10.5px;font-weight:800;color:#5a5474;text-align:center;margin-bottom:5px">${["Ahd", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((h) => `<span>${h}</span>`).join("")}</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${sel}</div>
      <div class="grid2" style="margin-top:14px;grid-template-columns:repeat(4,1fr)">${Object.entries(WARNA).map(([k, [w, n]]) => `<div class="kaca" style="border-radius:16px;padding:8px;text-align:center"><b style="font-size:18px;color:${w}">${hit[k]}</b><small style="display:block;font-size:10.5px;color:#5a5474">${n}</small></div>`).join("")}</div>`;
  } catch (e) { $p("lembar").querySelector(".urut").innerHTML = `<p>${escP(e.message)}</p>`; }
}

// ════════════════════ LAYANAN (WA) ════════════════════
const JUDUL_LAYANAN = { lapor: "Lapor Kendala", saran: "Saran Fitur", bk: "Konsultasi BK" };
function waNomor(n) { let d = String(n || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "62" + d.slice(1); return d; }
function waktuP() { const t = new Date(); return t.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }) + " " + t.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }); }
function perangkatP() { const u = navigator.userAgent; const m = u.match(/Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_]+/); return (m ? m[0].replace(/_/g, ".") : "Perangkat") + (/Chrome\/(\d+)/.test(u) ? " · Chrome " + u.match(/Chrome\/(\d+)/)[1] : ""); }
function sapaan(nama) { return /dewi|ustadzah|ummu/i.test(nama) ? "Ustadzah" : "Ustadz"; }
function bukaLayanan(jenis) {
  const d = P.data, kt = d && d.kontak && d.kontak[jenis];
  if (jenis === "bk" && P.r === "A" && !d.santri.jk) return lembar("Konsultasi BK", `<p style="color:var(--tx);font-size:14px;margin-top:0">Supaya diteruskan ke guru BK yang tepat, kamu:</p><div class="grid2"><button class="bento kaca pegas" onclick="pilihJk('L')">${icP(D.orang, 4, 46, 16, 22)}<b>Laki-laki</b></button><button class="bento kaca pegas" onclick="pilihJk('P')">${icP(D.orang, 2, 46, 16, 22)}<b>Perempuan</b></button></div>`);
  const pilihan = jenis === "lapor" ? ["Masuk / Lupa PIN", "Murojaah", "Klasemen", "Ujian & Latihan", "Kehadiran", "Tampilan", "Lainnya"] : jenis === "saran" ? ["Fitur Baru", "Tampilan", "Game", "Lainnya"] : ["Belajar", "Hafalan", "Teman", "Keluarga", "Pribadi", "Lainnya"];
  const ket = { lapor: "Ceritakan kendalanya. Data HP dan waktu ikut terlampir otomatis.", saran: "Punya ide fitur atau tampilan? Sampaikan langsung.", bk: "Ceritamu hanya dibaca guru BK. Tulis dengan jujur dan sopan." }[jenis];
  lembar(JUDUL_LAYANAN[jenis], `<p style="margin:0 0 12px;font-size:13px;color:#5a5474">${ket}</p>
    <label class="lbl" for="ly-bag">${jenis === "bk" ? "Tentang" : "Bagian"}</label><select class="isian" id="ly-bag" style="margin-bottom:12px">${pilihan.map((x) => `<option>${x}</option>`).join("")}</select>
    <label class="lbl" for="ly-isi">${jenis === "lapor" ? "Apa kendalanya" : jenis === "saran" ? "Saranmu" : "Ceritakan"}</label><textarea class="isian" id="ly-isi" rows="5" style="resize:none;margin-bottom:12px" placeholder="${jenis === "lapor" ? "Contoh: suara qari tidak keluar di soal 3" : ""}"></textarea>
    <div class="kaca" style="border-radius:16px;padding:10px 12px;font-size:12.5px;color:var(--tx);margin-bottom:12px">Dikirim ke <b>${escP(kt && kt.nama ? kt.nama : "petugas")}</b> lewat WhatsApp.</div>
    <button class="tombol wa lebar" onclick="kirimLayanan('${jenis}')">${svgP(D.wa, 20)} Kirim Lewat WhatsApp</button>`);
}
async function pilihJk(jk) { try { const r = await kirim("jk", { jk }); P.data.santri.jk = jk; P.data.kontak = r.kontak; bukaLayanan("bk"); } catch (e) { toastP(e.message); } }
function kirimLayanan(jenis) {
  const d = P.data, kt = (d.kontak || {})[jenis] || {}, isi = $p("ly-isi").value.trim(), bag = $p("ly-bag").value;
  if (isi.length < 5) { toastP("Tulis dulu isinya ya"); $p("ly-isi").focus(); return; }
  if (!kt.wa) { toastP("Nomor WA petugas belum tercatat. Sampaikan langsung ke wali kelas."); return; }
  const judul = { lapor: "Laporan Kendala Portal Santri", saran: "Saran Fitur Portal Santri", bk: "Konsultasi BK" }[jenis];
  const teks = `Assalamu'alaikum ${sapaan(kt.nama)} ${String(kt.nama).split(",")[0]}.\n\n*${judul}*\nNama: ${d.santri.nama}\nKelas: ${d.santri.kelas} (${RUANG_P[P.r].nama})\n${jenis === "bk" ? "Tentang" : "Bagian"}: ${bag}\n${jenis === "lapor" ? "Kendala" : jenis === "saran" ? "Saran" : "Cerita"}: ${isi}\n${jenis === "lapor" ? `Perangkat: ${perangkatP()}\n` : ""}Waktu: ${waktuP()}\n\nJazakumullahu khairan.`;
  window.open(`https://wa.me/${waNomor(kt.wa)}?text=${encodeURIComponent(teks)}`, "_blank"); tutupLembar();
}
// Lapor dari layar masuk (belum punya sesi), misalnya lupa PIN / tanggal lahir tidak cocok
async function laporTanpaMasuk(lupaPin) {
  let kt = null; try { kt = (await ambilDaftar()).kontak; } catch (e) {}
  const s = M.siswa || {}, nama = s.nama || "", kelas = s.kelas || M.kelas || "";
  lembar(lupaPin ? "Lupa PIN" : "Lapor Kendala", `<p style="margin:0 0 12px;font-size:13px;color:#5a5474">${lupaPin ? "Petugas akan me-reset PIN-mu. Setelah itu masuk lagi dengan tanggal lahir lalu buat PIN baru." : "Ceritakan kendalanya."}</p>
    <label class="lbl" for="lt-nama">Nama</label><input class="isian" id="lt-nama" value="${escP(nama)}" style="margin-bottom:10px"><label class="lbl" for="lt-kelas">Kelas</label><input class="isian" id="lt-kelas" value="${escP(kelas)}" style="margin-bottom:10px">
    <label class="lbl" for="lt-isi">Keterangan</label><textarea class="isian" id="lt-isi" rows="3" style="resize:none;margin-bottom:12px">${lupaPin ? "Saya lupa PIN, mohon di-reset." : ""}</textarea>
    <button class="tombol wa lebar" onclick="kirimLaporLuar('${kt && kt.wa ? waNomor(kt.wa) : ""}','${escP(kt && kt.nama ? kt.nama : "")}')">${svgP(D.wa, 20)} Kirim Lewat WhatsApp</button>`);
}
function kirimLaporLuar(wa, namaPetugas) {
  if (!wa) { toastP("Nomor petugas belum tercatat. Sampaikan ke wali kelas."); return; }
  const teks = `Assalamu'alaikum ${sapaan(namaPetugas)} ${String(namaPetugas).split(",")[0]}.\n\n*Laporan Kendala Portal Santri*\nNama: ${$p("lt-nama").value}\nKelas: ${$p("lt-kelas").value} (${RUANG_P[P.r].nama})\nKendala: ${$p("lt-isi").value}\nPerangkat: ${perangkatP()}\nWaktu: ${waktuP()}\n\nJazakumullahu khairan.`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(teks)}`, "_blank"); tutupLembar();
}

// ════════════════════ PROFIL ════════════════════
function bukaProfil() {
  const a = P.akun, sidik = !!a.cred, bisaSidik = !!window.PublicKeyCredential;
  const baris = (ik, k, judul, sub, f) => `<button class="baris-nama kaca pegas" onclick="${f}">${icP(ik, k, 44, 15, 21)}<span style="flex:1"><b>${judul}</b><small>${sub}</small></span></button>`;
  lembar("Profil", `<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><span style="width:72px;height:72px;border-radius:24px;overflow:hidden;box-shadow:0 10px 20px -8px rgba(0,0,0,.35)">${avatarSVG(P.data.av, a.id, 72)}</span><div><b style="font-size:17px;color:var(--tx)">${escP(a.nama)}</b><p style="margin:2px 0 0;font-size:12.5px;color:#5a5474">${escP(P.data.santri.kelas)} · ${RUANG_P[P.r].nama}</p></div></div>
    <div class="daftar-nama" style="max-height:none">${baris(D.bintang, 3, "Ubah Avatar", "Pilih hewan, warna & aksesoris", "bukaAvatar()")}
    ${bisaSidik ? baris(D.jari, 1, sidik ? "Matikan Sidik Jari" : "Aktifkan Sidik Jari", sidik ? "Sekarang aktif di HP ini" : "Masuk cukup tempel jari", sidik ? "matikanSidik()" : "daftarSidik()") : ""}
    ${baris(D.kunci, 4, "Ganti PIN", "HP lain otomatis keluar", "bukaGantiPin()")}
    ${P.pasang ? baris(D.unduh, 2, "Pasang di HP", "Muncul sebagai aplikasi di layar HP", "pasangAplikasi()") : ""}
    ${baris(D.ganti, 2, "Ganti Akun", "Kakak/adik di HP yang sama", "gantiAkun()")}
    ${baris(D.keluar, 3, "Keluar", "Hapus akun ini dari HP", "keluarAkun()")}</div>`);
}
function bukaAvatar() {
  P._av = { ...(P.data.av || avatarBawaan(P.akun.id)) };
  const gambar = () => {
    const a = P._av;
    $p("lembar").querySelector(".urut").innerHTML = `<div style="display:flex;justify-content:center;margin-bottom:12px"><span class="letup" style="width:120px;height:120px;border-radius:38px;overflow:hidden;box-shadow:0 18px 30px -12px rgba(0,0,0,.4)">${avatarSVG(a, P.akun.id, 120)}</span></div>
      <label class="lbl">Hewan</label><div style="display:flex;gap:8px;overflow:auto;padding:4px 2px 10px">${AV_HEWAN.map((n, i) => `<button class="pegas" aria-label="${n}" onclick="P._av.h=${i};P._gAv()" style="border:0;padding:0;border-radius:18px;overflow:hidden;flex:0 0 56px;height:56px;${i === a.h ? "box-shadow:0 0 0 3px var(--c1b)" : ""}">${avatarSVG({ ...a, h: i, k: 0 }, P.akun.id, 56)}</button>`).join("")}</div>
      <label class="lbl">Warna</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${AV_WARNA.map(([w1, w2], i) => `<button class="pegas" aria-label="Warna ${i + 1}" onclick="P._av.w=${i};P._gAv()" style="width:38px;height:38px;border-radius:13px;border:0;background:linear-gradient(150deg,${w1},${w2});${i === a.w ? "box-shadow:0 0 0 3px #fff,0 0 0 5px var(--c1b)" : "box-shadow:inset 0 2px 1px rgba(255,255,255,.5)"}"></button>`).join("")}</div>
      <label class="lbl">Aksesoris</label><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">${AV_AKS.map((n, i) => `<button class="pegas" onclick="P._av.k=${i};P._gAv()" style="border:0;border-radius:99px;padding:8px 12px;font-size:12px;font-weight:800;${i === a.k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))" : "background:#fff;color:var(--tx)"}">${n}</button>`).join("")}</div>
      <button class="tombol lebar" onclick="simpanAvatar()">Simpan Avatar</button>`;
  };
  P._gAv = gambar; lembar("Avatar Saya", ""); gambar();
}
async function simpanAvatar() { try { await kirim("avatar", { av: P._av }); P.data.av = { ...P._av }; P.akun.av = P.data.av; simpanAkun(P.akun); tutupLembar(); konfeti(50); gambarUtama(P.tab); } catch (e) { toastP(e.message); } }
function bukaGantiPin() {
  lembar("Ganti PIN", `<label class="lbl" for="gp-l">PIN Lama</label><input class="isian" id="gp-l" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:10px"><label class="lbl" for="gp-b">PIN Baru (4–8 angka)</label><input class="isian" id="gp-b" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:10px"><label class="lbl" for="gp-u">Ulangi PIN Baru</label><input class="isian" id="gp-u" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:14px"><button class="tombol lebar" onclick="simpanPinBaru()">Simpan PIN</button>`);
}
async function simpanPinBaru() {
  const l = $p("gp-l").value, b = $p("gp-b").value, u = $p("gp-u").value;
  if (!/^\d{4,8}$/.test(b)) return toastP("PIN baru harus 4 sampai 8 angka"); if (b !== u) return toastP("Ulangan PIN baru tidak sama");
  try { const d = await kirim("gantiPin", { lama: l, baru: b }); P.akun.tok = d.token; simpanAkun(P.akun); tutupLembar(); toastP("PIN berhasil diganti"); } catch (e) { toastP(e.message); }
}
function gantiAkun() { tutupLembar(); sessionStorage.removeItem("ps:buka"); $p("nav").hidden = true; mulaiPortal(); }
function keluarAkun() { hapusAkun(P.akun); P.akun = null; P.data = null; tutupLembar(); sessionStorage.removeItem("ps:buka"); $p("nav").hidden = true; mulaiPortal(); }
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); P.pasang = e; });
async function pasangAplikasi() { if (!P.pasang) return; P.pasang.prompt(); await P.pasang.userChoice.catch(() => {}); P.pasang = null; tutupLembar(); }

// ── mulai ──
(function () {
  // HP yang sama dibuka lagi dalam sesi yang sama (belum ditutup) → langsung beranda tanpa sidik jari ulang
  const r = new URLSearchParams(location.search).get("r") || lsP.get("ps:r", null);
  const a = RUANG_P[r] && semuaAkun().find((x) => x.r === r && x.tok);
  const satu = RUANG_P[r] && semuaAkun().filter((x) => x.r === r).length === 1;
  if (a && (sessionStorage.getItem("ps:buka") || (satu && !a.cred))) { pasangTema(r); P.akun = { ...a }; masukBeranda(); }
  else mulaiPortal();
})();
