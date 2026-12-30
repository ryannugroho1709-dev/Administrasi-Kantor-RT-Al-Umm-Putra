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
  chat: "M4 5h16v11H9l-5 4z", piala: "M8 4h8v5a4 4 0 0 1-8 0zM6 5H3v2a3 3 0 0 0 3 3M18 5h3v2a3 3 0 0 1-3 3M12 13v4M8 21h8", simak: "M12 12c-2-1.5-4.5-2-7-1.5v6.5c2.5-.5 5 0 7 1.5 2-1.5 4.5-2 7-1.5v-6.5c-2.5-.5-5 0-7 1.5zM12 12v6.5M6 19l12 3M18 19L6 22M9 7.5a4.2 4.2 0 0 1 6 0M6.8 4.8a7.4 7.4 0 0 1 10.4 0", mik: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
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

// ── hash (dipakai avatar: src/portal-avatar.js) ──
function hashP(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// ── alat tampilan ──
let _toastT;
function toastP(pesan) { const t = $p("toast"); t.textContent = pesan; t.classList.add("on"); clearTimeout(_toastT); _toastT = setTimeout(() => t.classList.remove("on"), 3200); }
function lembar(judul, html) { $p("lembar").innerHTML = `<div class="pegangan"><h3>${judul}</h3><button class="tutup-x pegas" aria-label="Tutup" onclick="tutupLembar()">✕</button></div><div class="urut">${html}</div>`; $p("lapis").classList.add("buka"); }
function tutupLembar() { $p("lapis").classList.remove("buka"); if (typeof hentikanSetor === "function" && typeof ST !== "undefined" && ST.rek) hentikanSetor(true); }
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
  if (P.akun && P.akun.id && typeof prSaya === "function" && prSaya(P.akun.r, P.akun.id)) h["X-PR"] = prSaya(P.akun.r, P.akun.id); // penanda HP ini (riwayat masuk)
  let r;
  try { r = metode === "POST" ? await fetch("/api/portal", { method: "POST", headers: h, body: JSON.stringify(q || {}) }) : await fetch("/api/portal?b=" + b + (q ? "&" + new URLSearchParams(q) : ""), { headers: h }); }
  catch (e) { throw new Error("Internet terputus. Periksa koneksi lalu coba lagi."); }
  const d = await r.json().catch(() => ({ ok: false, gangguan: true, galat: "Portal sedang sibuk, bukan salahmu. Coba lagi beberapa menit lagi ya." }));
  if (d.keluar && P.akun) { simpanAkun({ ...P.akun, tok: null }); P.akun.tok = null; }
  if (!d.ok) { const e = new Error(d.galat || "Gagal"); e.keluar = d.keluar; e.data = d; throw e; }
  return d;
}
const kirim = (aksi, isi) => api("", { aksi, ...(isi || {}) }, "POST");

// ── akun tersimpan di HP ──
const semuaAkun = () => lsP.get("ps:akun", []);
function simpanAkun(a) { if (a && a.guru) return; const l = semuaAkun().filter((x) => !(x.id === a.id && x.r === a.r)); l.unshift(a); lsP.set("ps:akun", l.slice(0, 6)); }
// sesi terbuka = sudah memasukkan PIN/sidik jari sejak aplikasi dibuka (sessionStorage hilang saat aplikasi/tab ditutup)
const kunciSesi = (a) => a.r + ":" + a.id;
function bukaSesi(a) { try { sessionStorage.setItem("ps:buka", kunciSesi(a)); } catch (e) {} }
const sesiTerbuka = (a) => { try { return sessionStorage.getItem("ps:buka") === kunciSesi(a); } catch (e) { return false; } };
// id perangkat dari server (bukti HP ini sudah pernah masuk dengan tanggal lahir + PIN), disimpan terpisah supaya tetap ada walau akun dihapus dari daftar
const prSaya = (r, id) => (lsP.get("ps:pr", {}) || {})[r + ":" + id] || undefined;
function simpanPr(r, id, pr) { if (!pr) return; const m = lsP.get("ps:pr", {}) || {}; m[r + ":" + id] = pr; lsP.set("ps:pr", m); }
function hapusAkun(a) { lsP.set("ps:akun", semuaAkun().filter((x) => !(x.id === a.id && x.r === a.r))); }

// ── tema ──
function pasangTema(r) {
  const hg = document.body.classList.contains("hal-guru"); P.r = r; if (!hg) lsP.set("ps:r", r); // ruang guru tidak mengubah jenjang santri di HP ini
  document.getElementById("app").className = "t-" + r; document.body.className = "t-" + r + (hg ? " hal-guru" : "");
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
  pasangTema("Pa"); const r = P.r; P.r = "";
  kerangkaMasuk("Pilih jenjangmu", "SELAMAT DATANG", `<div class="urut">${Object.entries(RUANG_P).map(([k, v], i) => `<button class="baris-nama kaca pegas" style="margin-bottom:8px" onclick="location.search='?r=${k}'">${icP(D.topi, i + 1, 46, 16, 22)}<span><b>${v.nama}</b></span></button>`).join("")}</div>`); P.r = r;
}
function kerangkaMasuk(judul, sub, isi) {
  $p("nav").hidden = true;
  // gaya gelap kaca, senada dengan layar Masuk Akun Guru; warna cahaya mengikuti tema jenjang
  $p("app").innerHTML = `<div class="masuk-gelap">${P.r ? `<img class="latar-foto" src="${RUANG_P[P.r].foto}" alt="">` : ""}<div class="cahaya"></div><div class="panel-masuk">
    <div class="kepala-masuk"><div class="logo-masuk"><img src="assets/logo-pkbm-256.png" alt="Logo PKBM Al Umm"></div><small>PKBM AL-UMM BARABAI${P.r ? " · " + RUANG_P[P.r].nama.toUpperCase() : ""}</small><b>Portal Santri</b><span>Murojaah, klasemen & semua kebutuhan santri</span></div>
    <div class="halaman"><p class="sub-masuk">${sub}</p><h2>${judul}</h2>${isi}<button class="lapor-bawah pegas" onclick="laporTanpaMasuk()">${svgP(D.wa, 15)} Ada kendala masuk? Lapor ke admin</button></div></div></div>`;
}
// pesan berhasil/gagal langsung di kotak masuk (selain toast), supaya santri tahu hasilnya
function kabarMasuk(jenis, teks, judul) { // judul: ganti tulisan "Berhasil"/"Gagal Masuk"
  const h = document.querySelector(".panel-masuk .halaman"); if (!h) return toastP(teks);
  let el = h.querySelector(".kabar-masuk"); if (!el) { el = document.createElement("div"); const j = h.querySelector("h2"); j ? j.after(el) : h.prepend(el); }
  el.className = "kabar-masuk " + jenis; el.setAttribute("role", jenis === "ok" ? "status" : "alert");
  const kd = /gangguan|sibuk|terputus/i.test(teks) ? "Lainnya" : /tanggal lahir/i.test(teks) ? "Tanggal lahir tidak cocok" : /tunggu|terkunci|terlalu banyak/i.test(teks) ? "Akun terkunci / harus menunggu" : /PIN/.test(teks) ? "Lupa PIN" : "Lainnya";
  el.innerHTML = `<span>${jenis === "ok" ? "✓" : "!"}</span><div><b>${judul || (jenis === "ok" ? "Berhasil" : "Gagal Masuk")}</b>${escP(teks)}${jenis === "ok" ? "" : `<button class="lapor-kabar" onclick="laporTanpaMasuk('${kd}')">💬 Lapor ke admin</button>`}</div>`;
  if (jenis !== "ok") { const pn = document.querySelector(".panel-masuk"); if (pn) { pn.classList.remove("goyang"); void pn.offsetWidth; pn.classList.add("goyang"); } getar(140); }
}
const namaPanggil = (n) => String(n || "").trim().split(/\s+/).find((x) => !/^(muhammad|muhamad|moh\.?|m\.?|ahmad|abdul|abd\.?)$/i.test(x)) || String(n || "").trim().split(/\s+/)[0] || "";
// ucapan salam sesudah berhasil masuk (sekali per buka aplikasi)
function salamMasuk() {
  if (!P.akun || sessionStorage.getItem("ps:salam") === P.akun.id) return; sessionStorage.setItem("ps:salam", P.akun.id);
  const jam = +new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 13), waktu = jam < 11 ? "Selamat pagi" : jam < 15 ? "Selamat siang" : jam < 18 ? "Selamat sore" : "Selamat malam";
  const el = document.createElement("div"); el.className = "salam-masuk"; el.setAttribute("role", "status");
  el.innerHTML = `<div class="salam-kartu"><span class="salam-av">${avatarSVG(P.akun.av, P.akun.id, 76)}</span><small>${waktu}</small><b class="salam-arab">السَّلَامُ عَلَيْكُمْ</b><h3>Assalamu'alaikum, ${escP(namaPanggil(P.akun.nama))}!</h3><p>${escP(P.akun.nama)}${P.akun.kelas ? " · " + escP(P.akun.kelas) : ""}<br>Semangat murojaah hari ini, semoga Allah mudahkan.</p></div>`;
  el.querySelector(".salam-kartu").insertAdjacentHTML("beforeend", `${typeof putarSalam === "function" ? `<button class="salam-senyap" onclick="event.stopPropagation();SALAM_SUARA.atur(!SALAM_SUARA.senyap());this.textContent=SALAM_SUARA.senyap()?'Nyalakan Suara Salam':'Matikan Suara Salam'">${SALAM_SUARA.senyap() ? "Nyalakan Suara Salam" : "Matikan Suara Salam"}</button>` : ""}`);
  el.onclick = () => el.remove(); document.body.appendChild(el); setTimeout(() => el.classList.add("pergi"), 4200); setTimeout(() => el.remove(), 4800);
  if (P.akun.guru && typeof putarSalamGuru === "function") return putarSalamGuru(waktu);
  if (typeof putarSalam === "function") putarSalam(`Assalamualaikum, ${namaUcap(P.akun.nama)}. ${waktu}, selamat datang di Portal Santri Al Umm.`, "salam-santri-" + waktu.split(" ")[1].toLowerCase());
}
function layarAkun(akun) {
  kerangkaMasuk("Selamat datang kembali", "MASUK", `<div class="daftar-nama urut">${akun.map((a, i) => `<button class="baris-nama kaca pegas" onclick="pilihAkun(${i})"><span style="width:48px;height:48px;border-radius:16px;overflow:hidden;flex:0 0 48px">${avatarSVG(a.av, a.id, 48)}</span><span style="flex:1"><b>${escP(a.nama)}</b><small>${escP(a.kelas || "")}${a.cred ? " · Sidik Jari Aktif" : ""}</small></span>${svgP(a.cred ? D.jari : D.kunci, 22)}</button>`).join("")}</div>
    <button class="tombol garis lebar" style="margin-top:12px" onclick="layarKelas()">${svgP(D.orang, 18)} Masuk dengan Akun Lain</button>`);
  P._akunTampil = akun;
}
function pilihAkun(i) {
  const a = P._akunTampil[i]; P.akun = { ...a }; M.siswa = { id: a.id, nama: a.nama, kelas: a.kelas }; M.tgl = null;
  if (a.cred) return bukaSidik(); // sidik jari aktif → diminta setiap kali dibuka
  if (a.tok && sesiTerbuka(a)) return masukBeranda(); // aplikasi belum ditutup sejak masuk tadi
  // selain itu WAJIB PIN (keamanan: teman yang meminjam HP tidak bisa langsung membuka akun)
  layarPin(true);
}
async function ambilDaftar() { if (!P.daftar) P.daftar = await api("santri", { r: P.r }); return P.daftar; }
// warna khas tiap kelas (sama dengan warna kelas di aplikasi guru: 7 biru langit, 8 hijau, 9 kuning, 10 ungu, 11 merah, 12 abu)
const WARNA_KELAS = { 1: ["#f9a8d4", "#db2777"], 2: ["#fdba74", "#ea580c"], 3: ["#fde047", "#ca8a04"], 4: ["#86efac", "#16a34a"], 5: ["#67e8f9", "#0891b2"], 6: ["#a5b4fc", "#4f46e5"], 7: ["#7dd3fc", "#0284c7"], 8: ["#86efac", "#15803d"], 9: ["#fcd34d", "#d97706"], 10: ["#d8b4fe", "#9333ea"], 11: ["#fca5a5", "#dc2626"], 12: ["#cbd5e1", "#334155"] };
function ikonKelas(k, n = 46) { const a = parseInt(String(k).replace(/\D/g, "")) || 0, [w1, w2] = WARNA_KELAS[a] || ["#c4b5fd", "#7c3aed"]; return `<span class="ic" style="width:${n}px;height:${n}px;border-radius:${n / 3}px;background:linear-gradient(150deg,${w1},${w2});--sh:${w2};font-size:${n * 0.45}px;font-weight:800">${a || "?"}</span>`; }
async function layarKelas() {
  kerangkaMasuk("Kamu kelas berapa?", "LANGKAH 1 DARI 3", `<div style="text-align:center;padding:20px;color:#5a5474">Memuat…</div>`);
  try {
    const d = await ambilDaftar(), kelas = [...new Set(d.santri.map((s) => s.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
    kerangkaMasuk("Kamu kelas berapa?", "LANGKAH 1 DARI 3", `<div class="grid2 urut">${kelas.map((k, i) => `<button class="bento kaca pegas" onclick="layarNama('${escP(k)}')" style="border-bottom:4px solid ${(WARNA_KELAS[parseInt(k.replace(/\D/g, "")) || 0] || ["", "#7c3aed"])[1]}">${ikonKelas(k)}<b>${escP(k)}</b><small>${d.santri.filter((s) => s.kelas === k).length} santri</small></button>`).join("")}</div>${semuaAkun().filter((a) => a.r === P.r).length ? `<button class="tombol garis lebar" style="margin-top:12px" onclick="mulaiPortal()">Kembali</button>` : ""}`);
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
    <div style="display:grid;grid-template-columns:1fr 1.6fr 1.3fr;gap:8px"><div><label class="lbl" for="tg-h">Tanggal</label><select class="isian" id="tg-h" onchange="lihatTanggal()"><option value="">Pilih</option>${opsi(1, 31)}</select></div><div><label class="lbl" for="tg-b">Bulan</label><select class="isian" id="tg-b" onchange="lihatTanggal()"><option value="">Pilih</option>${opsi(1, 12, (i) => BULAN_P[i - 1])}</select></div><div><label class="lbl" for="tg-t">Tahun</label><select class="isian" id="tg-t" onchange="lihatTanggal()"><option value="">Pilih</option>${opsi(th - 5, th - 22)}</select></div></div>
    <div id="tg-lihat" role="status" hidden style="margin-top:12px;padding:10px 12px;border-radius:14px;text-align:center;font-size:13px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);color:#fff"></div>
    <p style="font-size:12px;color:#5a5474;margin:10px 2px">Sesuai data di sekolah. Kalau tidak cocok padahal benar, tekan Lapor Kendala.</p>
    <button class="tombol lebar" id="tb-tgl" onclick="cekTanggal()">Lanjut</button>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="tombol garis" style="flex:1" onclick="layarNama(M.kelas)">Kembali</button><button class="tombol garis" style="flex:1" onclick="laporTanpaMasuk()">Lapor Kendala</button></div>`);
}
// tanggal yang dipilih ditulis jelas supaya salah pilih ketahuan sebelum dikirim
function tanggalDipilih() {
  const h = +$p("tg-h").value, b = +$p("tg-b").value, t = +$p("tg-t").value; if (!h || !b || !t) return null;
  const p2 = (n) => String(n).padStart(2, "0"), ada = new Date(Date.UTC(t, b - 1, h)).getUTCDate() === h; // 31 Februari dsb. tidak ada
  return { ada, iso: `${t}-${p2(b)}-${p2(h)}`, teks: `${h} ${BULAN_P[b - 1]} ${t}` };
}
function lihatTanggal() {
  const el = $p("tg-lihat"), x = tanggalDipilih(); el.hidden = !x; if (!x) return;
  el.innerHTML = x.ada ? `Tanggal lahirmu: <b>${x.teks}</b>` : `<b>${x.teks}</b> tidak ada di kalender`;
}
async function cekTanggal() {
  const x = tanggalDipilih();
  if (!x) return kabarMasuk("gagal", "Pilih tanggal, bulan, dan tahun lahirmu dulu.", "Belum Lengkap");
  if (!x.ada) return kabarMasuk("gagal", `${x.teks} tidak ada di kalender. Periksa lagi pilihanmu.`, "Tanggal Keliru");
  M.tgl = x.iso;
  const t = $p("tb-tgl"); t.disabled = true; t.textContent = "Memeriksa…";
  try { const d = await kirim("cek", { r: P.r, siswa: M.siswa.id, tgl: M.tgl }); P.akun = null; layarPin(d.punyaPin); kabarMasuk("ok", `Tanggal lahir cocok. Assalamu'alaikum, ${namaPanggil(M.siswa.nama)}! ${d.punyaPin ? "Sekarang masukkan PIN-mu." : "Sekarang buat PIN rahasiamu."}`); getar(30); }
  catch (e) { t.disabled = false; t.textContent = "Lanjut"; if ((e.data || {}).gangguan) return kabarMasuk("gagal", e.message, "Portal Sedang Gangguan"); kabarMasuk("gagal", (/tidak cocok/.test(e.message) ? `Kamu memilih ${x.teks}. ` : "") + e.message); }
}
function layarPin(punya) {
  M.pin = ""; M.pin1 = null; M.mode = punya ? "masuk" : "buat";
  const judul = punya ? "Masukkan PIN" : "Buat PIN Rahasia";
  kerangkaMasuk(judul, escP(M.siswa.nama), `<p id="pin-ket" style="margin:0;text-align:center;font-size:13px;color:#5a5474">${punya ? "Masukkan PIN milikmu" : "6 sampai 8 angka, jangan berurutan atau tanggal lahir. Jangan beri tahu siapa pun."}</p>
    <div class="pin-titik" id="pin-titik">${[...Array(8)].map(() => "<i></i>").join("")}</div>
    <div class="papan">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button onclick="tekanPin('${n}')">${n}</button>`).join("")}<button onclick="tekanPin('h')" aria-label="Hapus">⌫</button><button onclick="tekanPin('0')">0</button><button onclick="tekanPin('ok')" aria-label="Selesai" style="color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))">✓</button></div>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="tombol garis" style="flex:1" onclick="mulaiPortal()">Kembali</button>${punya ? `<button class="tombol garis" style="flex:1" onclick="laporTanpaMasuk(true)">Lupa PIN</button>` : ""}</div>`);
}
function tekanPin(k) {
  getar(12);
  if (k === "h") M.pin = M.pin.slice(0, -1); else if (k === "ok") return selesaiPin(); else if (M.pin.length < 8) M.pin += k;
  document.querySelectorAll("#pin-titik i").forEach((i, n) => i.classList.toggle("terisi", n < M.pin.length));
}
// cek cepat di HP (server tetap memeriksa, termasuk tanggal lahir)
function pinMudah(p) { if (p.length < 6) return "PIN minimal 6 angka"; if (/^(\d)\1+$/.test(p)) return "PIN tidak boleh angka yang sama semua"; if ("01234567890123456789".includes(p) || "98765432109876543210".includes(p)) return "PIN tidak boleh angka berurutan"; if (/^(\d\d)\1+$/.test(p)) return "PIN tidak boleh pola berulang"; return ""; }
async function selesaiPin() {
  const buat = M.mode === "buat";
  if (M.pin.length < (buat ? 6 : 4)) { kabarMasuk("gagal", buat ? "PIN minimal 6 angka" : "PIN minimal 4 angka"); return; }
  if (buat && M.pin1 === null) { const m = pinMudah(M.pin); if (m) { M.pin = ""; document.querySelectorAll("#pin-titik i").forEach((i) => i.classList.remove("terisi")); return kabarMasuk("gagal", m + ". Buat yang sulit ditebak teman."); } M.pin1 = M.pin; M.pin = ""; $p("pin-ket").textContent = "Ulangi PIN yang sama untuk memastikan"; document.querySelectorAll("#pin-titik i").forEach((i) => i.classList.remove("terisi")); return; }
  if (buat && M.pin1 !== M.pin) { layarPin(false); return kabarMasuk("gagal", "PIN kedua tidak sama dengan yang pertama. Ulangi dari awal."); }
  try {
    const d = await kirim("masuk", { r: P.r, siswa: M.siswa.id, pin: M.pin, tgl: M.tgl || undefined, pr: prSaya(P.r, M.siswa.id) });
    simpanPr(P.r, M.siswa.id, d.perangkat);
    const lama = semuaAkun().find((a) => a.id === M.siswa.id && a.r === P.r) || {};
    P.akun = { ...lama, r: P.r, id: M.siswa.id, nama: M.siswa.nama, kelas: M.siswa.kelas, tok: d.token };
    simpanAkun(P.akun); bukaSesi(P.akun);
    if (d.baru) konfeti(80);
    const pinLama = M.pin; M.pin = "";
    await masukBeranda();
    if (d.gantiPin) return setTimeout(() => wajibGantiPin(pinLama), 700); // PIN lama terlalu mudah ditebak → wajib diganti
    // HP dipakai beberapa anak (kakak-adik): sidik jari TIDAK ditawarkan, karena sidik jari/pola kunci HP milik siapa pun yang bisa membuka HP itu → tiap anak pakai PIN sendiri
    if (!P.akun.cred && window.PublicKeyCredential && semuaAkun().filter((x) => !String(x.id).startsWith("uji-")).length <= 1) setTimeout(tawarSidik, 900);
  } catch (e) {
    M.pin = ""; document.querySelectorAll("#pin-titik i").forEach((i) => i.classList.remove("terisi"));
    const dt = e.data || {};
    if (dt.perluTgl) { try { await ambilDaftar(); M.kelas = M.siswa.kelas; pilihNama(M.siswa.id); return kabarMasuk("ok", e.message, "PIN Sudah Di-reset"); } catch (x) { return kabarMasuk("gagal", x.message); } }
    if (dt.pinLemah) { layarPin(false); return kabarMasuk("gagal", e.message + ". Buat PIN lain."); }
    kabarMasuk("gagal", e.message, dt.gangguan ? "Portal Sedang Gangguan" : "");
  }
}
// PIN lama (4–5 angka / mudah ditebak) wajib diganti setelah masuk
function wajibGantiPin(lama) {
  P._pinLama = lama;
  lembar("🔐 Ganti PIN Dulu Ya", `<div style="text-align:center">${icP(D.kunci, 2, 60, 20, 26)}</div><p style="color:var(--tx);font-size:13.5px;margin:10px 0">PIN-mu sekarang <b>mudah ditebak teman</b> (terlalu pendek, berurutan, atau memakai tanggal lahir). Supaya akunmu tidak dibuka orang lain, buat PIN baru <b>6–8 angka</b>.</p>
    <label class="lbl" for="wg-b">PIN Baru</label><input class="isian" id="wg-b" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="margin-bottom:10px">
    <label class="lbl" for="wg-u">Ulangi PIN Baru</label><input class="isian" id="wg-u" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="margin-bottom:14px">
    <button class="tombol lebar" onclick="simpanWajibPin()">${svgP(D.kunci, 18)} Simpan PIN Baru</button><p style="margin:10px 0 0;font-size:11.5px;color:#5a5474;text-align:center">Jangan beri tahu siapa pun, termasuk teman dekat.</p><button class="lapor-bawah pegas" style="color:#16a34a" onclick="laporTanpaMasuk('Lainnya')">${svgP(D.wa, 15)} Ada kendala? Lapor ke admin</button>`);
  const x = document.querySelector("#lembar .tutup-x"); if (x) x.style.display = "none";
}
async function simpanWajibPin() {
  const b = $p("wg-b").value, u = $p("wg-u").value, m = pinMudah(b);
  if (!/^\d{6,8}$/.test(b)) return toastP("PIN baru harus 6 sampai 8 angka"); if (m) return toastP(m); if (b !== u) return toastP("Ulangan PIN baru tidak sama");
  try { const d = await kirim("gantiPin", { lama: P._pinLama, baru: b, pr: prSaya(P.r, P.akun.id) }); P.akun.tok = d.token; simpanAkun(P.akun); P._pinLama = null; tutupLembar(); toastP("PIN baru tersimpan. Akunmu lebih aman 🔒"); konfeti(50); }
  catch (e) { toastP(e.message); }
}
// ── peringatan & riwayat masuk: tahu kalau akun dibuka di perangkat lain ──
const hpIni = (x, m) => (m.iniD && x.d ? x.d === m.iniD : x.l === m.ini);
// kartu ringan di beranda (tidak menghalangi): "akunmu juga dibuka di …". Beda aplikasi di HP yang sama (Chrome/Opera/Google) juga tercatat, cukup tekan "Itu Saya".
function cekMasukLain() {
  const m = P.data && P.data.masuk; if (!m || P.data.uji) return false;
  const kunci = "ps:lgLihat:" + P.r + ":" + P.akun.id, lihat = lsP.get(kunci, 0);
  const lain = (m.lg || []).filter((x) => x.t > lihat && !hpIni(x, m) && x.t > Date.now() - 14 * 864e5);
  if (!lain.length) { lsP.set(kunci, Date.now()); return false; }
  const x = lain[lain.length - 1], isi = document.querySelector("#app .isi"); if (!isi || $p("kartu-lain")) return false;
  isi.insertAdjacentHTML("afterbegin", `<div class="kartu kaca masuk" id="kartu-lain" style="border:2px solid #f59e0b;background:linear-gradient(150deg,rgba(254,243,199,.95),rgba(255,255,255,.9))">
    <div style="display:flex;gap:10px;align-items:center">${icP(D.kunci, 3, 40, 14, 18)}<div style="flex:1;min-width:0"><b style="font-size:13.5px;color:var(--tx)">Akunmu juga dibuka di ${lain.length > 1 ? lain.length + " tempat lain" : "tempat lain"}</b>
      <small style="display:block;color:#5a5474">${escP(x.l || "Perangkat")} · ${escP(new Date(x.t).toLocaleString("id-ID", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</small></div></div>
    <p style="margin:8px 0 10px;font-size:12px;color:#5a5474">Kalau itu kamu sendiri (aplikasi atau HP lain), abaikan saja. Kalau <b>bukan kamu</b>, ganti PIN supaya semua perangkat lain keluar.</p>
    <div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;padding:9px" onclick="lsP.set('${kunci}', Date.now());$p('kartu-lain').remove()">Itu Saya</button><button class="tombol" style="flex:1;padding:9px" onclick="lsP.set('${kunci}', Date.now());$p('kartu-lain').remove();bukaGantiPin()">${svgP(D.kunci, 15)} Ganti PIN</button></div></div>`);
  return false; // tidak menghalangi jendela lain (nama panggilan dll.)
}
function bukaRiwayatMasuk() {
  const m = (P.data && P.data.masuk) || { lg: [] };
  lembar("Riwayat Masuk", `<p style="margin:0 0 10px;font-size:12.5px;color:#5a5474">8 kali masuk terakhir. Perangkat ini: <b>${escP(m.ini || "-")}</b></p>
    ${(m.lg || []).slice().reverse().map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:8px;display:flex;gap:10px;align-items:center">${icP(hpIni(x, m) ? D.ceklis : D.orang, hpIni(x, m) ? 4 : 2, 34, 12, 15)}<div style="flex:1"><b style="font-size:13px;color:var(--tx)">${escP(x.l || "Perangkat")}</b>${hpIni(x, m) ? ' <small style="color:#16a34a;font-weight:800">· HP ini</small>' : ""}${x.b ? ' <small style="color:#d97706;font-weight:800">· perangkat baru</small>' : ""}<small style="display:block;color:#5a5474">${escP(new Date(x.t).toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</small></div></div>`).join("") || '<p style="color:#5a5474">Belum ada catatan. Riwayat mulai dicatat sejak pembaruan keamanan.</p>'}
    <button class="tombol lebar" style="margin-top:6px" onclick="bukaGantiPin()">${svgP(D.kunci, 18)} Ganti PIN</button>`);
}
// ── sidik jari ──
async function bukaSidik() {
  kerangkaMasuk("Tempelkan Sidik Jari", escP(P.akun.nama), `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px 0"><button class="ic ic1 denyut pegas" style="width:96px;height:96px;border-radius:32px;border:0" onclick="bukaSidik()" aria-label="Pindai sidik jari">${svgP(D.jari, 46, 2)}</button><p style="margin:0;font-size:13px;color:#5a5474;text-align:center">Sentuh tombol lalu tempel jari di sensor HP</p></div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="tombol garis" style="flex:1" onclick="mulaiPortal()">Kembali</button><button class="tombol garis" style="flex:1" onclick="layarPin(true)">Pakai PIN</button></div>`);
  try {
    const { tantangan } = await api("tantangan");
    const h = await navigator.credentials.get({ publicKey: { challenge: dariB64uP(tantangan), allowCredentials: [{ type: "public-key", id: dariB64uP(P.akun.cred), transports: ["internal"] }], userVerification: "required", timeout: 60000 } });
    const d = await kirim("sidikMasuk", { r: P.r, siswa: P.akun.id, pr: prSaya(P.r, P.akun.id), credId: P.akun.cred, clientData: b64uP(h.response.clientDataJSON), authData: b64uP(h.response.authenticatorData), signature: b64uP(h.response.signature) });
    P.akun.tok = d.token; simpanPr(P.r, P.akun.id, d.perangkat); simpanAkun(P.akun); bukaSesi(P.akun); getar(40); masukBeranda();
  } catch (e) { if (e && e.name !== "NotAllowedError" && e.name !== "AbortError") kabarMasuk("gagal", e.message || "Sidik jari gagal"); }
}
function tawarSidik() {
  lembar("Masuk Lebih Cepat", `<div style="text-align:center;padding:6px 0 4px"><span class="ic ic1 denyut" style="width:84px;height:84px;border-radius:28px">${svgP(D.jari, 42, 2)}</span><p style="color:var(--tx);font-size:14px">Aktifkan sidik jari supaya besok cukup tempel jari, tanpa mengetik PIN.</p>${semuaAkun().length > 1 ? `<p style="font-size:12.5px;color:#92400e;background:#fef3c7;border-radius:12px;padding:8px 10px;text-align:left">HP ini dipakai lebih dari satu santri. Sidik jari HP tidak bisa membedakan jari siapa: semua jari yang tersimpan di HP bisa membuka akun mana pun di HP ini. Untuk HP bersama, lebih aman memakai PIN masing-masing.</p>` : ""}</div><button class="tombol lebar" onclick="daftarSidik()">Aktifkan Sidik Jari</button><button class="tombol garis lebar" style="margin-top:8px" onclick="tutupLembar()">Nanti Saja</button>`);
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
  catch (e) { if (P.akun && P.akun.guru) { if (e.keluar) try { sessionStorage.removeItem("ps:guru"); } catch (x) {} return layarGuruGagal(e.message); } if (e.keluar) { toastP(e.message); return mulaiPortal(); } toastP(e.message); return; }
  P.akun.av = P.data.av; P.akun.kelas = P.data.santri.kelas;
  if (P.akun.guru) { // Murojaah Guru: progres tersimpan atas nama guru (id dari server), tidak masuk daftar akun santri
    P.akun.id = P.data.santri.id; P.data.santri.pg = String(P.data.santri.nama || "").split(",")[0];
    try { sessionStorage.setItem("ps:guru", JSON.stringify(P.akun)); } catch (e) {}
  } else simpanAkun(P.akun);
  document.body.classList.toggle("mode-uji", !!P.data.uji); // pita "Mode Uji Coba" (portal.html)
  document.body.classList.toggle("akun-guru", !!P.akun.guru);
  if (P.data.tutup) return layarTutup();
  gambarUtama("beranda"); salamMasuk(); if (typeof oblAjak === "function") oblAjak(); // ajakan mencoba OBA Dunia 3D (src/oba-lentera.js)
  if (P.akun.guru && P.bukaGuru) { const b = P.bukaGuru; P.bukaGuru = null; setTimeout(() => bukaFiturGuru(b), 350); }
  if (P.akun.guru) return; // guru: tanpa nama panggilan, peringatan akun ganda & lomba santri
  const adaPeringatan = cekMasukLain(); // akun dibuka di perangkat lain?
  if (!adaPeringatan && !P.data.uji && !P.data.santri.pg) setTimeout(tanyaPanggilan, 1800); // nama panggilan klasemen: dipilih sekali
  if (typeof muatChampions === "function" && !P.data.uji) muatChampions();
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
    <div style="position:relative;padding:16px 16px 0;display:flex;gap:14px;align-items:center"><button class="avatar-bingkai denyut pegas" aria-label="Ubah avatar" onclick="${isGuru() ? "bukaKlasemenGuru()" : "bukaAvatar()"}"><span style="display:block">${avatarSVG(d.av, d.santri.id, 72)}</span></button>
    <div style="color:#fff;flex:1;min-width:0"><p style="margin:0;font-size:12.5px;opacity:.92">Assalamu'alaikum,</p><p style="margin:1px 0 0;font-size:21px;font-weight:800;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escP(d.santri.nama)}</p>
    <div class="bar" style="margin-top:7px;height:8px"><i style="width:${Math.min(100, ((rk.p % 500) / 500) * 100)}%"></i></div><p style="margin:4px 0 0;font-size:11px;font-weight:700;opacity:.95">${escP(d.santri.kelas)} · Level ${Math.floor(rk.p / 500) + 1} · ${angkaP(500 - (rk.p % 500))} poin lagi</p></div></div>`)}
    <div class="statbar urut">${[[D.api, 3, rk.s, "Hari Streak"], [D.bintang, 1, rk.p, "Poin"], [D.piala, 2, rk.peringkat ? "#" + rk.peringkat : "-", "Peringkat"]].map(([ik, k, v, n], i) => `<div class="stat kaca"><span class="ic ic${k}" style="width:34px;height:34px;border-radius:12px">${svgP(ik, 17, 2.4)}</span><span><b id="st-${i}">${typeof v === "number" ? 0 : v}</b><small>${n}</small></span></div>`).join("")}</div>
    <div class="isi halaman ${mundur ? "mundur" : ""}">${isi}</div>`;
  hitungNaik($p("st-0"), rk.s); hitungNaik($p("st-1"), rk.p);
  gambarNav(); if (tab === "beranda") isiBerita(); window.scrollTo({ top: 0 });
}
function gambarNav() {
  const n = $p("nav"); n.hidden = false;
  // Tahfizh = tombol besar di tengah (2 kiri, 2 kanan) supaya bar tetap seimbang
  const t = isGuru() ? [["beranda", "Beranda", D.rumah], ["papan", "Istiqomah", D.piala], ["fab"], ["metode", "Metode", D.lampu], ["profil", "Profil", D.orang]] : [["beranda", "Beranda", D.rumah], ["akademik", "Akademik", D.topi], ["fab"], ["layanan", "Layanan", D.chat], ["profil", "Profil", D.orang]];
  n.innerHTML = `<div>${t.map(([k, l, ik]) => k === "fab" ? `<button class="fab-wadah ${P.tab === "tahfizh" ? "on" : ""}" aria-label="Tahfizh" onclick="pindahTab('tahfizh')"><span class="ic ic2 fab pegas">${svgP(D.quran, 26, 2.3)}</span><span>Tahfizh</span></button>` : `<button class="${P.tab === k ? "on" : ""}" onclick="${k === "profil" ? "bukaProfil()" : k === "papan" ? "bukaKlasemenGuru()" : k === "metode" ? "bukaMetode()" : `pindahTab('${k}')`}">${svgP(ik, 21, 2.3)}<span>${l}</span><i></i></button>`).join("")}</div>`;
}
const URUT_TAB = ["beranda", "tahfizh", "akademik", "layanan"];
function pindahTab(k) { if (k === P.tab) return; getar(10); gambarUtama(k, URUT_TAB.indexOf(k) < URUT_TAB.indexOf(P.tab)); }

function htmlBeranda() {
  const d = P.data, juz = lsP.get("ps:juz", 30), sudah = (d.harianSelesai || []).includes(juz);
  const guru = isGuru();
  return `${guru ? htmlApresiasiGuru() : `<div id="champ-slot">${typeof htmlChampSlot === "function" ? htmlChampSlot() : ""}</div>${typeof htmlDuelKabar === "function" ? htmlDuelKabar() : ""}${typeof htmlKabarVoli === "function" ? htmlKabarVoli() : ""}`}<div id="obl-slot">${typeof oblKartu === "function" ? oblKartu() : ""}</div><button class="tantangan pegas masuk" onclick="bukaMurojaah(${juz}, true)"><div class="kilau" style="position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)"></div>
      <span style="font-size:10.5px;font-weight:800;letter-spacing:.8px;opacity:.92">TANTANGAN HARI INI</span><span style="display:block;margin-top:3px;font-size:20px;font-weight:800">Juz ${juz} · 10 Soal</span>
      <span style="display:block;margin-top:4px;font-size:12px;opacity:.95">${sudah ? "Sudah selesai hari ini. Main lagi untuk latihan." : guru ? "Jaga istiqomah, raih medali, beri teladan santri" : "Selesaikan untuk menjaga streak dan naik klasemen"}</span>
      <span class="chip" style="margin-top:10px">${sudah ? "Selesai" : "Mulai Sekarang"} ${svgP(D.putar, 12)}</span></button>
    <button class="kartu kaca pegas masuk" onclick="G.bagian='pilihan';lsP.set('ps:bagian','pilihan');bukaMurojaah()" style="border:0;width:100%;text-align:left;display:flex;gap:12px;align-items:center;font-family:inherit">${icP(D.quran, 4, 46, 16, 22)}<span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:var(--tx)">Murojaah Pilihan</b><small style="display:block;color:#5a5474;font-size:11.5px">Perjalanan 30 Juz · ${(d.rekap.lj || []).length}/30 tuntas</small><span class="bar" style="display:block;background:rgba(0,0,0,.07);height:7px;margin-top:6px"><i style="width:${Math.round(((d.rekap.lj || []).length / 30) * 100)}%;background:linear-gradient(90deg,var(--c4a),var(--c4b))"></i></span></span>${svgP(D.kanan || D.putar, 18)}</button>
    <div class="grid2 urut">${((guru ? [["Tahfizh", "Semua fitur murojaah", D.quran, 1, "pindahTab('tahfizh')"], ["Istiqomah", d.rekap.peringkat ? `Urutan ${d.rekap.peringkat} dari ${d.rekap.dari} guru` : "Medali & peringkat guru", D.piala, 3, "bukaKlasemenGuru()"], ["Metode Hafalan", "Menghafal & murojaah", D.lampu, 4, "bukaMetode()"], ["Sima'an Mandiri", "Murojaah disimak", D.simak, 2, "bukaSetor()"]] : null) || [["Tahfizh", "Hafalan & Klasemen", D.quran, 1, "pindahTab('tahfizh')"], ["Klasemen", d.rekap.peringkat ? `Kamu di urutan ${d.rekap.peringkat}` : "Lihat peringkat", D.piala, 3, "bukaKlasemen()"], ["Akademik", "Ujian & Kehadiran", D.topi, 4, "pindahTab('akademik')"], ["Layanan", "BK, Lapor, Saran", D.chat, 2, "pindahTab('layanan')"]])
      .map(([n, s, ik, k, f]) => `<button class="bento kaca pegas" onclick="${f}">${icP(ik, k, 46, 16, 23)}<span><b style="display:block">${n}</b><small>${s}</small></span></button>`).join("")}</div>
    ${htmlGameAlumm()}
    ${htmlVideoPanduan()}
    <p class="judul-bag">Berita Rumah Tahfizh Al-Umm Barabai</p><div class="berita kaca" id="berita"><div style="padding:60px 0;text-align:center;color:#5a5474;font-size:13px">Memuat berita…</div></div>`;
}
// ── Video Panduan: video disimpan di YouTube (bukan di server kita), diputar di dalam portal.
// yt = ID video YouTube Shorts (bagian setelah /shorts/ pada tautan). Kosong = kartu "Segera Tayang".
const VIDEO_PANDUAN = [
  { judul: "Mengenal Portal Santri", durasi: "2:41", gambar: "assets/panduan/portal-santri.webp", yt: "lXNf6-mtBts" },
  { judul: "Al-Umm Of Champions (AOC)", durasi: "", gambar: "", yt: "" },
];
function htmlVideoPanduan() {
  return `<p class="judul-bag">Video Panduan</p><div class="vp-baris">${VIDEO_PANDUAN.map((v, i) => `<button class="vp-kartu pegas${v.yt ? "" : " vp-segera"}" onclick="bukaVideoPanduan(${i})">${v.gambar ? `<img src="${v.gambar}" alt="" loading="lazy">` : `<span class="vp-kosong">🎬</span>`}<span class="vp-main">${v.yt ? "▶" : "⏳"}</span><span class="vp-teks"><b>${escP(v.judul)}</b><small>${v.yt ? (v.durasi ? v.durasi + " menit" : "Tonton") : "Segera Tayang"}</small></span></button>`).join("")}</div>`;
}
function bukaVideoPanduan(i) {
  const v = VIDEO_PANDUAN[i]; if (!v) return;
  if (!v.yt) { if (typeof toastP === "function") toastP("Videonya segera tayang, insya Allah."); return; }
  const o = document.createElement("div"); o.className = "vp-layar"; o.id = "vp-layar";
  o.innerHTML = `<div class="vp-bingkai"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.yt)}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="${escP(v.judul)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div class="vp-bawah"><b>${escP(v.judul)}</b><a href="https://youtube.com/shorts/${encodeURIComponent(v.yt)}" target="_blank" rel="noopener">Buka di YouTube</a></div><button class="vp-tutup" onclick="tutupVideoPanduan()" aria-label="Tutup">✕</button>`;
  document.body.appendChild(o);
  try { if (typeof NS !== "undefined" && NS.a && !NS.a.paused) { NS.a.pause(); if (typeof nsSegarkan === "function") nsSegarkan(); } } catch (e) {}
  if (typeof hentikanAudio === "function") hentikanAudio();
}
function tutupVideoPanduan() { const o = document.getElementById("vp-layar"); if (o) o.remove(); }
let _beritaT;
function isiBerita() {
  const el = $p("berita"); if (!el || !P.berita) return;
  if (!P.berita.length) { el.innerHTML = `<div style="padding:60px 0;text-align:center;color:#5a5474;font-size:13px">Belum ada berita</div>`; return; }
  el.innerHTML = `<div class="rel" id="berita-rel">${P.berita.map((b) => b.aoc ? `<a href="#" class="berita-aoc" onclick="event.preventDefault();bukaChampions(${b.aoc === "buka" ? `'${escP(b.lid)}'` : ""})"><i class="ba-piala">🏆</i><small>${b.aoc === "juara" ? "PENGUMUMAN JUARA" : "AL-UMM OF CHAMPIONS"}</small><b>${escP(b.judul)}</b>${b.juara ? `<em>${b.juara.map((n, i) => `${["🥇", "🥈", "🥉"][i]} ${escP(n)}`).join("<br>")}</em>` : `<em>${escP(b.sub || "")}</em>`}</a>` : `<a href="${escP(b.link)}" target="_blank" rel="noopener">${b.foto ? `<img src="${escP(b.foto)}" alt="" loading="lazy">` : ""}<span>${escP(b.judul)}</span></a>`).join("")}</div><div class="titik-nav">${P.berita.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`;
  let i = 0; clearInterval(_beritaT);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  _beritaT = setInterval(() => { const r = $p("berita-rel"); if (!r) return clearInterval(_beritaT); i = (i + 1) % P.berita.length; r.style.transform = `translateX(-${i * 100}%)`; document.querySelectorAll("#berita .titik-nav i").forEach((t, n) => t.classList.toggle("on", n === i)); }, 4500);
}
// ── kelompok fitur ──
const GRUP = {
  tahfizh: { judul: "Tahfizh", ket: "Hafalan, murojaah dan ibadah harian", isi: [["Murojaah", "30 Juz · Ziyadah", D.quran, 1, "bukaMurojaah()"], ["Klasemen", "Per Juz & Pekan", D.piala, 3, "bukaKlasemen()"], ["Hafalan Saya", "Dari Ustadz", D.ceklis, 2, "bukaHafalan()"], ["Sima'an Mandiri", "Murojaah Disimak", D.simak, 4, "bukaSetor()"], ["Mutaba'ah", "Ibadah Harian", D.jam, 2, "bukaMutabaah()"], ["Lencana", "Prestasi Murojaah", D.medali, 1, "bukaLencana()"], ["Kartu Surat", "Nomor & Jumlah Ayat", KS_IKON, 3, "bukaKartuSurat()"], ["Tantang Teman", "Adu Cepat Langsung", TT_IKON, 1, "bukaTantang()"], ["Duel", "Bergantian", D.piala, 4, "bukaDuel()"], ["Doa Al-Qur'an", "Dengan Audio", D.quran, 3, "bukaDoa()"], ["Dzikir Pagi Petang", "& Tasbih Digital", D.hati, 1, "bukaDzikir()"], ["Musabaqah", "Rekam, Dinilai Ustadz", D.mik, 2, "bukaMusabaqah()"], ["Metode Hafalan", "Menghafal & Murojaah", D.lampu, 4, "bukaMetode()"]] },
  akademik: { judul: "Akademik", ket: "Pelajaran umum dan diniyyah", isi: [["Ruang Belajar", "TKA · Bahasa · MTK", D.lampu, 4, "bukaAkademik()"], ["Ujian", "Latihan & Ujian", D.ceklis, 1, "bukaUjian()"], ["Kehadiran", "Rekap Saya", D.kal, 2, "bukaHadir()"], ["Nilai", "Resmi dari Sekolah", D.grafik, 3, "bukaNilai()"], ["Materi", "Dari Jurnal Guru", D.topi, 4, "bukaMateri()"], ["Jadwal", "Pelajaran", D.jam, 1, "bukaJadwal()"], ["Olimpiade", "Umum & Diniyyah", D.medali, 3, "bukaOlimpiade()"], ["OBA", "Olimpiade B. Arab", D.piala, 2, "bukaOba()"]] },
  layanan: { judul: "Layanan", ket: "Terkirim lewat WhatsApp ke petugas jenjangmu", isi: [["Konsultasi BK", "Pribadi", D.hati, 2, "bukaLayanan('bk')"], ["Lapor Kendala", "Termasuk Lupa PIN", D.bug, 1, "bukaLayanan('lapor')"], ["Saran Fitur", "Ide & Tampilan", D.lampu, 3, "bukaLayanan('saran')"], ["Kalender", "Hijriah & Kaldik", D.kal, 1, "bukaKalender()"]] },
};
function htmlGrup(k) {
  const g = isGuru() && k === "tahfizh" ? { judul: "Tahfizh Guru", ket: "Murojaah harian, metode hafalan & ibadah", isi: GRUP.tahfizh.isi.filter((x) => !["Hafalan Saya", "Duel", "Tantang Teman", "Musabaqah"].includes(x[0])).map((x) => (x[0] === "Klasemen" ? ["Istiqomah", "Antar Ustadz", D.piala, 3, "bukaKlasemenGuru()"] : x)) } : GRUP[k];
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
// Ujian: langsung ke kelas & nama santri ini (tetap konfirmasi "Benar ini kamu?"), dengan tombol kembali ke Portal Santri
function bukaUjian() { const s = (P.data && P.data.santri) || {}; location.href = "santri.html?" + new URLSearchParams({ ruang: P.r, dari: "portal", s: s.id || "", kelas: s.kelas || "" }); }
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
// ── Lapor kendala masuk/PIN langsung ke WA admin (permintaan admin 24 Des 2026): santri pilih kendalanya, nama & kelas terisi otomatis ──
const WA_ADMIN_PORTAL = "6281556551629";
const KENDALA_MASUK = [["🔑", "Lupa PIN"], ["📅", "Tanggal lahir tidak cocok"], ["⏳", "Akun terkunci / harus menunggu"], ["🕵️", "Akunku dibuka orang lain"], ["🔍", "Namaku tidak ada di daftar"], ["📵", "Aplikasi error / tidak bisa dibuka"], ["💬", "Lainnya"]];
function laporTanpaMasuk(awal) {
  const s = M.siswa || P.akun || {}, nama = s.nama || "", kelas = s.kelas || M.kelas || "";
  const pilih = awal === true ? "Lupa PIN" : typeof awal === "string" ? awal : "";
  P._kendala = pilih;
  lembar("💬 Lapor Kendala ke Admin", `<p style="margin:0 0 10px;font-size:13px;color:#5a5474">Laporan dikirim lewat WhatsApp ke admin Portal Santri. ${pilih === "Lupa PIN" ? "Admin akan me-reset PIN-mu, lalu kamu masuk lagi dengan tanggal lahir dan membuat PIN baru." : "Pilih kendalanya, admin akan membantu."}</p>
    <p class="lbl" style="margin:0 0 6px">Kendalanya apa?</p>
    <div class="pil-kendala">${KENDALA_MASUK.map(([ik, n]) => `<button class="pegas${n === pilih ? " on" : ""}" onclick="P._kendala='${n}';document.querySelectorAll('.pil-kendala button').forEach(b=>b.classList.toggle('on',b.dataset.k==='${n}'))" data-k="${n}"><span>${ik}</span>${n}</button>`).join("")}</div>
    <label class="lbl" for="lt-nama">Akun siapa? (nama lengkap)</label><input class="isian" id="lt-nama" value="${escP(nama)}" placeholder="Nama lengkap santri" style="margin-bottom:10px">
    <label class="lbl" for="lt-kelas">Kelas</label><input class="isian" id="lt-kelas" value="${escP(kelas)}" placeholder="mis. Kelas 8" style="margin-bottom:10px">
    <label class="lbl" for="lt-isi">Ceritakan sedikit (boleh kosong)</label><textarea class="isian" id="lt-isi" rows="3" style="resize:none;margin-bottom:12px" placeholder="mis. sudah coba 3 kali tetap salah"></textarea>
    <button class="tombol wa lebar" onclick="kirimLaporLuar()">${svgP(D.wa, 20)} Kirim ke Admin Lewat WhatsApp</button>`);
}
function kirimLaporLuar() {
  const nama = $p("lt-nama").value.trim(), kelas = $p("lt-kelas").value.trim(), kendala = P._kendala || "";
  if (!kendala) return toastP("Pilih dulu kendalanya");
  if (!nama) return toastP("Tulis nama lengkap pemilik akun");
  const teks = `Assalamu'alaikum Ustadz.\n\n*Laporan Kendala Portal Santri*\nAkun: ${nama}\nKelas: ${kelas || "-"} (${P.r && RUANG_P[P.r] ? RUANG_P[P.r].nama : "-"})\nKendala: *${kendala}*${$p("lt-isi").value.trim() ? "\nKeterangan: " + $p("lt-isi").value.trim() : ""}\nPerangkat: ${perangkatP()}\nWaktu: ${waktuP()}\n\nJazakumullahu khairan.`;
  window.open(`https://wa.me/${WA_ADMIN_PORTAL}?text=${encodeURIComponent(teks)}`, "_blank"); tutupLembar(); toastP("Laporan dibuka di WhatsApp, tinggal tekan kirim");
}
// ════════════════════ PROFIL ════════════════════
function bukaProfil() {
  if (isGuru()) return bukaProfilGuru();
  const a = P.akun, sidik = !!a.cred, bisaSidik = !!window.PublicKeyCredential;
  const baris = (ik, k, judul, sub, f) => `<button class="baris-nama kaca pegas" onclick="${f}">${icP(ik, k, 44, 15, 21)}<span style="flex:1"><b>${judul}</b><small>${sub}</small></span></button>`;
  lembar("Profil", `<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><span style="width:72px;height:72px;border-radius:24px;overflow:hidden;box-shadow:0 10px 20px -8px rgba(0,0,0,.35)">${avatarSVG(P.data.av, a.id, 72)}</span><div><b style="font-size:17px;color:var(--tx)">${escP(a.nama)}</b><p style="margin:2px 0 0;font-size:12.5px;color:#5a5474">${escP(P.data.santri.kelas)} · ${RUANG_P[P.r].nama}</p></div></div>
    <div class="daftar-nama" style="max-height:none">${baris(D.bintang, 3, "Ubah Avatar", "Pilih hewan, warna & aksesoris", "bukaAvatar()")}
    ${bisaSidik ? baris(D.jari, 1, sidik ? "Matikan Sidik Jari" : "Aktifkan Sidik Jari", sidik ? "Sekarang aktif di HP ini" : "Masuk cukup tempel jari", sidik ? "matikanSidik()" : "daftarSidik()") : ""}
    ${baris(D.kunci, 4, "Ganti PIN", "HP lain otomatis keluar", "bukaGantiPin()")}
    ${baris(D.jam, 1, "Riwayat Masuk", "Perangkat yang membuka akunmu", "bukaRiwayatMasuk()")}
    ${baris(D.wa, 3, "Lapor Kendala Akun", "PIN, akun dibuka orang lain, dll.", "laporTanpaMasuk()")}
    ${sudahTerpasang() ? "" : baris(D.unduh, 2, "Pasang di HP", "Jadikan aplikasi di layar depan HP", "pasangAplikasi()")}
    ${baris(D.ganti, 2, "Ganti Akun", "Kakak/adik di HP yang sama", "gantiAkun()")}
    ${baris(D.keluar, 3, "Keluar", "Hapus akun ini dari HP", "keluarAkun()")}</div>`);
}
async function simpanAvatar() { try { await kirim("avatar", { av: P._av }); P.data.av = { ...P._av }; P.akun.av = P.data.av; simpanAkun(P.akun); tutupLembar(); konfeti(50); gambarUtama(P.tab); } catch (e) { toastP(e.message); } }
function bukaGantiPin() {
  lembar("Ganti PIN", `<label class="lbl" for="gp-l">PIN Lama</label><input class="isian" id="gp-l" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:10px"><label class="lbl" for="gp-b">PIN Baru (6–8 angka)</label><input class="isian" id="gp-b" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:10px"><label class="lbl" for="gp-u">Ulangi PIN Baru</label><input class="isian" id="gp-u" type="password" inputmode="numeric" maxlength="8" style="margin-bottom:14px"><button class="tombol lebar" onclick="simpanPinBaru()">Simpan PIN</button>`);
}
async function simpanPinBaru() {
  const l = $p("gp-l").value, b = $p("gp-b").value, u = $p("gp-u").value;
  if (!/^\d{6,8}$/.test(b)) return toastP("PIN baru harus 6 sampai 8 angka"); if (pinMudah(b)) return toastP(pinMudah(b)); if (b !== u) return toastP("Ulangan PIN baru tidak sama");
  try { const d = await kirim("gantiPin", { lama: l, baru: b, pr: prSaya(P.r, P.akun.id) }); P.akun.tok = d.token; simpanAkun(P.akun); tutupLembar(); toastP("PIN berhasil diganti"); } catch (e) { toastP(e.message); }
}
function gantiAkun() { tutupLembar(); sessionStorage.removeItem("ps:buka"); $p("nav").hidden = true; mulaiPortal(); }
function keluarAkun() { hapusAkun(P.akun); P.akun = null; P.data = null; tutupLembar(); sessionStorage.removeItem("ps:buka"); $p("nav").hidden = true; mulaiPortal(); }
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); P.pasang = e; });
const sudahTerpasang = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
async function pasangAplikasi() {
  if (P.pasang) { P.pasang.prompt(); const r = await P.pasang.userChoice.catch(() => ({})); P.pasang = null; tutupLembar(); if (r && r.outcome === "accepted") toastP("Portal Santri sedang dipasang di layar HP"); return; }
  // peramban belum menawarkan pemasangan otomatis (iPhone, atau Chrome belum siap) → langkah manual
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), langkah = ios
    ? [["1", "Buka halaman ini di Safari"], ["2", "Ketuk tombol Bagikan (kotak dengan panah ke atas) di bawah layar"], ["3", "Pilih Tambah ke Layar Utama, lalu ketuk Tambah"]]
    : [["1", "Buka halaman ini di Google Chrome"], ["2", "Ketuk tombol titik tiga di kanan atas"], ["3", "Pilih Instal Aplikasi atau Tambahkan ke Layar Utama, lalu ketuk Instal"]];
  lembar("Pasang di HP", `<div style="text-align:center;margin-bottom:12px">${icP(D.unduh, 2, 72, 24, 34)}<p style="margin:10px 0 0;font-size:13.5px;color:var(--tx)">Setelah dipasang, Portal Santri muncul di layar depan HP seperti aplikasi dan langsung terbuka tanpa mengetik alamat.</p></div>
    <div class="daftar-nama" style="max-height:none">${langkah.map(([n, t]) => `<div class="baris-nama kaca" style="cursor:default"><span class="ic ic2" style="width:36px;height:36px;border-radius:12px;font-weight:800">${n}</span><span style="flex:1"><b style="font-size:13.5px">${t}</b></span></div>`).join("")}</div>`);
}
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("portal-sw.js", { scope: "portal" }).catch(() => {}));

// ── mulai ──
(function () {
  // Akun Uji Coba dari menu admin: /portal?r=Pa#uji=<token> (tidak menyimpan data apa pun)
  const uji = (location.hash.match(/uji=([^&]+)/) || [])[1], ru = new URLSearchParams(location.search).get("r");
  if (uji && RUANG_P[ru]) { history.replaceState(null, "", location.pathname + location.search); pasangTema(ru); P.akun = { r: ru, id: "uji-" + ru, nama: "Santri Uji Coba", kelas: "", tok: decodeURIComponent(uji) }; simpanAkun(P.akun); bukaSesi(P.akun); }
  // Murojaah Guru dari aplikasi guru: /portal?r=Pa#guru=<token>&gn=<nama>&buka=<fitur> — akun guru TIDAK masuk daftar akun santri di HP,
  // hanya disimpan di sessionStorage (hilang saat tab ditutup; buka lagi lewat menu Murojaah Guru)
  lsP.set("ps:akun", semuaAkun().filter((x) => !x.guru)); // bersihkan akun guru versi lama dari daftar akun santri
  // Ruang Murojaah Guru = alamat sendiri /murojaah-guru (atau ?guru=1): tidak pernah menampilkan layar masuk/klasemen santri
  const halGuru = /murojaah-guru/.test(location.pathname) || new URLSearchParams(location.search).get("guru") === "1";
  const nantiSiap = (f) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f()); // tunggu portal-guru.js dkk. termuat
  if (halGuru) document.body.classList.add("hal-guru");
  const guru = (location.hash.match(/guru=([^&]+)/) || [])[1];
  if (guru && RUANG_P[ru]) {
    const gn = decodeURIComponent((location.hash.match(/gn=([^&]+)/) || [])[1] || "Guru"), buka = (location.hash.match(/buka=([a-z]+)/) || [])[1] || "";
    history.replaceState(null, "", location.pathname + location.search); pasangTema(ru);
    P.akun = { r: ru, id: "", nama: gn, kelas: "Guru", tok: decodeURIComponent(guru), guru: true }; P.bukaGuru = buka;
    try { sessionStorage.setItem("ps:guru", JSON.stringify(P.akun)); } catch (e) {}
    return nantiSiap(masukBeranda);
  }
  if (halGuru) {
    try { const g = JSON.parse(sessionStorage.getItem("ps:guru") || "null"); if (g && g.tok && RUANG_P[g.r] && (!ru || ru === g.r)) { pasangTema(g.r); P.akun = g; return nantiSiap(masukBeranda); } } catch (e) {}
    pasangTema(RUANG_P[ru] ? ru : "Pa");
    return nantiSiap(() => layarMasukGuru(RUANG_P[ru] ? ru : "Pa"));
  }
  if (P.akun && String(P.akun.id).startsWith("uji-") || semuaAkun().some((x) => String(x.id).startsWith("uji-") && x.r === ru)) document.body.classList.add("ada-uji");
  // HP yang sama dibuka lagi dalam sesi yang sama (belum ditutup) → langsung beranda tanpa sidik jari ulang
  const r = new URLSearchParams(location.search).get("r") || lsP.get("ps:r", null);
  const a = RUANG_P[r] && semuaAkun().find((x) => x.r === r && x.tok && sesiTerbuka(x));
  const satu = RUANG_P[r] && semuaAkun().filter((x) => x.r === r).length === 1;
  if (a) { pasangTema(r); P.akun = { ...a }; masukBeranda(); } // tanpa sesi terbuka → pilih akun lalu PIN / sidik jari
  else mulaiPortal();
})();

// ── tanda online untuk Monitor Online admin (tiap 1 menit selama portal terbuka; akun uji coba tidak dikirim) ──
function _psOnline() { if (document.hidden || !P.data || P.data.uji || !P.akun) return; kirim("online", { hal: ({ beranda: "Beranda", tahfizh: "Tahfizh", akademik: "Akademik", layanan: "Layanan" })[P.tab] || P.tab || "" }).catch(() => {}); }
setInterval(_psOnline, 60000); setTimeout(_psOnline, 6000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) _psOnline(); });

// ════════════════════ NAMA PANGGILAN (klasemen) ════════════════════
// Dipilih sekali: satu kata dari nama lengkap atau potongannya (Danadyaksa → Aksa), supaya podium tidak "Muhammad" semua.
// Server memeriksa: harus dari nama sendiri; kembar di kelas yang sama → yang nama lengkapnya lebih panjang memilih lain.
const LAZIM_P = /^(muhammad|muhamad|moh|mohammad|m|ahmad|achmad|abdul|abd|al)$/i;
function saranPanggilan(nama) {
  const kap = (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(), w = String(nama || "").replace(/[^A-Za-z' ]/g, " ").trim().split(/\s+/).filter(Boolean);
  const inti = w.filter((x) => !LAZIM_P.test(x)), s = [];
  if (!inti.length) return [...new Set(w.map(kap))]; // namanya memang hanya "Muhammad" dst.
  const vok = (c) => /[aiueo]/i.test(c || ""), potongan = [];
  inti.forEach((x) => { s.push(kap(x)); const t = x.replace(/'/g, "").toLowerCase(); if (t.length < 5) return;
    for (let i = 1; i <= t.length - 3; i++) { const ek = t.slice(i); if (ek.length <= 5 && (vok(t[i]) && !vok(t[i - 1]) || (!vok(t[i]) && vok(t[i + 1]) && !vok(t[i - 1])))) potongan.push(kap(ek)); } // potongan akhir: Danadyaksa → Aksa, Yaksa
    for (let n = 3; n <= 5 && n < t.length; n++) if (vok(t[n - 1])) potongan.push(kap(t.slice(0, n))); }); // potongan awal: Dana
  s.push(...potongan);
  return [...new Set(s)].slice(0, 10);
}
function tanyaPanggilan(galat) {
  if (!P.data || P.data.uji) return;
  const s = P.data.santri, saran = saranPanggilan(s.nama);
  lembar("Pilih Nama Panggilanmu", `<p style="margin:0 0 6px;color:var(--tx);font-size:13.5px">${s.pgUlang ? "Nama panggilanmu ternyata sama dengan teman sekelas yang namanya lebih pendek. Pilih yang lain ya." : "Nama ini tampil di <b>podium klasemen</b> supaya teman-teman tahu itu kamu. Cukup dipilih <b>sekali</b>."}</p>
    <p style="margin:0 0 10px;font-size:12px;color:#5a5474">Ambil dari namamu sendiri: <b>${escP(s.nama)}</b></p>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">${saran.map((x, i) => `<button class="chip pegas" style="border:0;padding:9px 14px;font-size:14px;font-weight:800;background:linear-gradient(150deg,var(--c${(i % 4) + 1}a),var(--c${(i % 4) + 1}b));color:#fff" onclick="$p('pg-isi').value='${escP(x)}'">${escP(x)}</button>`).join("")}</div>
    <label class="lbl" for="pg-isi">Atau ketik potongan namamu</label>
    <input class="isian" id="pg-isi" maxlength="15" autocomplete="off" placeholder="mis. ${escP(saran[0] || "Aksa")}" value="${escP(s.pg || "")}">
    ${galat ? `<p style="margin:8px 0 0;color:#e11d48;font-size:12.5px;font-weight:700">${escP(galat)}</p>` : ""}
    <button class="tombol lebar" style="margin-top:12px" onclick="simpanPanggilan()">✓ Simpan Nama Panggilan</button>`);
}
async function simpanPanggilan() {
  const pg = ($p("pg-isi").value || "").trim(); if (!pg) return toastP("Pilih atau ketik nama panggilan dulu");
  try { const h = await kirim("panggilan", { pg }); P.data.santri.pg = h.pg; P.data.santri.pgUlang = false; tutupLembar(); toastP(`Nama panggilanmu: ${h.pg}`); konfeti(60); }
  catch (e) { tanyaPanggilan(e.message); }
}
