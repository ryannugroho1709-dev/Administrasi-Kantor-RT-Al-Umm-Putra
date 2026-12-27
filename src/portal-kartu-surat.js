// ============================================================
//  PORTAL SANTRI — KARTU SURAT: buka-tutup kartu mencari pasangan (menu Tahfizh)
//  Tujuan: hafal nomor surat & jumlah ayat 114 surat. Level tanpa batas, peringkat = level terjauh.
//  • Data surat dari assets/quran/surah.json (jumlah ayat 6.236, sama dengan mushaf di portal).
//  • Surat tiap level tetap (sama untuk semua orang), hanya letak kartunya yang diacak ulang; jadi kisi-kisi selalu cocok.
//  • Dalam satu level tidak ada dua surat dengan jumlah ayat yang sama, sehingga pasangan selalu pasti.
//  • Server: functions/_kartu-surat.js (level harus berurutan, waktu harus wajar). Tidak menambah poin murojaah.
// ============================================================
const KS = { l: 0, main: 0, siap: false, papan: null, g: null };
const KS_JENIS = {
  nomor: { n: "Nama & Nomor", d: "Cocokkan nama surat dengan nomor urutnya" },
  ayat: { n: "Nama & Jumlah Ayat", d: "Cocokkan nama surat dengan jumlah ayatnya" },
  campur: { n: "Campuran", d: "Ada yang nomor, ada yang jumlah ayat" },
  angka: { n: "Nomor & Jumlah Ayat", d: "Tanpa nama surat. Cocokkan nomor dengan jumlah ayatnya" },
};
const KS_IKON = "M4 6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15 7l3.500.900a2 2 0 0 1 1.400 2.500l-2.300 8.600a2 2 0 0 1-2.500 1.400l-3-.8M9.500 9l1 2 2 .3-1.500 1.400.4 2-1.900-1-1.900 1 .4-2L6.500 11.300l2-.3z";

// SAMA dengan aturanKartu() di functions/_kartu-surat.js: ubah keduanya bersama-sama
function ksAturan(l) {
  const p = l <= 2 ? 3 : l <= 6 ? 4 : l <= 14 ? 6 : l <= 26 ? 8 : l <= 44 ? 10 : 12;
  return { pasang: p, detik: Math.round(p * (5 + 11 * Math.pow(0.975, l - 1))) };
}
const ksIntip = (l) => Math.max(2, Math.min(8, ksAturan(l).pasang) - Math.floor(l / 20)); // detik melihat semua kartu di awal
const ksKolom = (p) => (p <= 3 || p === 6 ? 3 : 4);
const ksJenis = (l) => (l >= 30 && l % 4 === 0 ? "angka" : ["campur", "nomor", "ayat"][l % 3]);
function ksCakupan(l) { // surat makin luas setiap naik tahap
  const awal = l <= 4 ? 105 : l <= 14 ? 93 : l <= 24 ? 78 : l <= 34 ? 67 : l <= 44 ? 58 : l <= 59 ? 36 : l <= 79 ? 18 : 1;
  const d = []; for (let i = awal; i <= 114; i++) d.push(i); if (awal > 1 && l > 4) d.unshift(1);
  return { awal, d, teks: awal === 1 ? "Semua 114 surat" : `${l > 4 ? "Al-Fatihah dan surat" : "Surat"} ke-${awal} sampai 114` };
}
function ksAcak(benih) { let a = benih >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ksKocok = (d, r) => { const a = [...d]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ksS = (n) => { const x = G.surah[n]; return { no: +n, ar: x[0], nm: x[1], ayat: x[2], juz: x[3][0] }; };
function ksSurat(l) { // surat pada level l: tetap untuk semua orang
  const r = ksAcak(l * 7919 + 13), at = ksAturan(l), jenis = ksJenis(l), pakai = new Set(), hasil = [];
  for (const n of ksKocok(ksCakupan(l).d, r)) {
    const s = ksS(n); if (pakai.has(s.ayat)) continue;
    pakai.add(s.ayat); hasil.push({ ...s, tipe: jenis === "campur" ? (hasil.length % 2 ? "ayat" : "nomor") : jenis });
    if (hasil.length === at.pasang) break;
  }
  return hasil;
}

// ── simpanan di HP: level yang belum sempat terkirim ──
const _ksLs = (k) => "ps:kartu:" + k + ":" + P.akun.r + ":" + P.akun.id;
async function ksMuat() {
  if (!G.surah) G.surah = await (await fetch("assets/quran/surah.json")).json();
  await ksKirimTunda().catch(() => {});
  const d = await api("kartuSurat"); KS.l = Math.max(d.l, ksUji() ? KS.l : 0); KS.main = d.m;
}
const ksUji = () => !!(P.data && P.data.uji);
async function ksKirimTunda() {
  const t = lsP.get(_ksLs("tunda"), null); if (!t) return;
  try { const r = await kirim("kartuLevel", t); lsP.set(_ksLs("tunda"), null); KS.l = Math.max(KS.l, r.l); return r; }
  catch (e) { if (e.data && !e.data.gangguan) lsP.set(_ksLs("tunda"), null); throw e; } // ditolak server: jangan dicoba terus
}

function ksGaya() {
  if ($p("ks-gaya")) return; const s = document.createElement("style"); s.id = "ks-gaya";
  s.textContent = `
.ks-hero{position:relative;overflow:hidden;color:#fff;background:linear-gradient(145deg,#0f2f4f,#14606b 58%,#1c8a6f);box-shadow:0 16px 28px -16px #14606b}
.ks-hero>*{position:relative}.ks-hero svg.pola{position:absolute;inset:0;opacity:.13}
.ks-baris{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid rgba(0,0,0,.06)}.ks-baris:last-child{border-bottom:0}
.ks-no{width:38px;height:38px;flex:0 0 38px;border-radius:13px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13.5px;background:linear-gradient(150deg,#2b7fb8,#174a86)}
.ks-ayat{flex:0 0 auto;padding:6px 10px;border-radius:12px;font-weight:800;font-size:13px;color:#7a3d00;background:#ffe7bd}
.ks-ar{font-family:'Amiri Quran','Amiri',serif;font-size:20px;line-height:1.7;color:var(--tx);white-space:nowrap}
.ks-main{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;color:#fff;background:radial-gradient(120% 70% at 50% 0,#1d7a72,transparent 62%),linear-gradient(170deg,#0f3b56,#0b2238)}
.ks-dalam{width:100%;max-width:560px;margin:0 auto;padding:12px 12px 14px;flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}
.ks-atas{display:flex;align-items:center;gap:10px}.ks-atas b{font-size:17px}.ks-atas small{display:block;font-size:12px;opacity:.92}
.ks-waktu{margin-left:auto;min-width:64px;text-align:center;padding:7px 10px;border-radius:14px;font-weight:800;font-size:18px;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.16)}
.ks-waktu.gawat{background:#c2342b}
.ks-garis{height:7px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}.ks-garis i{display:block;height:100%;width:100%;border-radius:9px;background:linear-gradient(90deg,#ffd976,#f0a24a);transform-origin:left}
.ks-papan{flex:1;min-height:0;display:grid;gap:8px;perspective:900px}
.ks-k{border:0;padding:0;background:none;position:relative;min-width:0;min-height:0;border-radius:16px;font-family:inherit}
.ks-k:focus-visible{outline:3px solid #ffd976;outline-offset:2px}
.ks-k>span{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .38s cubic-bezier(.3,1.2,.5,1)}
.ks-k.buka>span{transform:rotateY(180deg)}
.ks-k i{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;font-style:normal;overflow:hidden;padding:4px;text-align:center}
.ks-blk{background:linear-gradient(150deg,#2ba58c,#12626b);box-shadow:inset 0 0 0 2px rgba(255,217,118,.65),0 8px 14px -8px #000;color:#ffd976}
.ks-dpn{transform:rotateY(180deg);box-shadow:0 8px 14px -8px #000}
.ks-dpn.nama{background:linear-gradient(160deg,#fffdf5,#efe6cf);color:#173b45}.ks-dpn.nomor{background:linear-gradient(160deg,#3a93cc,#174a86);color:#fff}.ks-dpn.ayat{background:linear-gradient(160deg,#ffd98a,#eb9d3c);color:#4d2600}
.ks-dpn .a{font-family:'Amiri Quran','Amiri',serif;font-size:clamp(15px,var(--hr),30px);line-height:1.55}.ks-dpn .n{font-weight:800;font-size:clamp(11px,calc(var(--hr)*.5),15px);line-height:1.2;overflow-wrap:anywhere}
.ks-dpn .x{font-weight:800;font-size:clamp(20px,calc(var(--hr)*1.15),38px);line-height:1.1}
.ks-k.cocok .ks-dpn{box-shadow:0 0 0 3px #7df0b4,0 0 22px -2px #7df0b4}.ks-k.cocok{animation:ksCocok .5s}
.ks-k.beda .ks-dpn{box-shadow:0 0 0 3px #ff8f85}.ks-k.beda{animation:goyang .4s}
@keyframes ksCocok{45%{transform:scale(1.1)}}
.ks-umum{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;font-size:15px;font-weight:800}
.ks-tahap{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ks-tahap div{border-radius:16px;padding:10px 4px;text-align:center;color:#fff}.ks-tahap b{display:block;font-size:18px}.ks-tahap small{font-size:11.5px}`;
  document.head.appendChild(s);
}
const KS_BINTANG = `<svg viewBox="0 0 40 40" width="62%" style="max-width:52px" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.800"><rect x="9" y="9" width="22" height="22"/><rect x="9" y="9" width="22" height="22" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="5"/></g></svg>`;
const KS_POLA = `<svg class="pola" width="100%" height="100%" aria-hidden="true"><defs><pattern id="kspt" width="34" height="34" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-width="1.200"><rect x="9" y="9" width="16" height="16"/><rect x="9" y="9" width="16" height="16" transform="rotate(45 17 17)"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#kspt)"/></svg>`;
const ksBaris = (s, tanda) => `<div class="ks-baris"><span class="ks-no">${s.no}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:var(--tx)">${escP(s.nm)}</b><small style="font-size:12px;color:#5a5474">${tanda || "Juz " + s.juz}</small></span><span class="ks-ar" dir="rtl">${s.ar}</span><span class="ks-ayat">${s.ayat} ayat</span></div>`;

// ════════════ HALAMAN UTAMA ════════════
async function bukaKartuSurat() {
  if (P.data && P.data.tutup) return layarTutup();
  ksGaya(); ksTutupPapan(); const jud = ["Kartu Surat", "HAFAL NOMOR & JUMLAH AYAT"];
  kerangkaGame(...jud, `<div class="kartu kaca masuk" style="text-align:center;padding:26px;color:#5a5474">Memuat…</div>`);
  try { await ksMuat(); } catch (e) { return kerangkaGame(...jud, `<div class="kartu kaca masuk" style="text-align:center;padding:22px"><p style="margin:0 0 12px;color:var(--tx);font-weight:800">${escP(e.message)}</p><button class="tombol" onclick="bukaKartuSurat()">Coba Lagi</button></div>`); }
  const l = KS.l + 1, at = ksAturan(l), jn = KS_JENIS[ksJenis(l)];
  kerangkaGame(...jud, `
    <div class="kartu ks-hero masuk">${KS_POLA}
      <div style="display:flex;align-items:center;gap:12px"><span style="width:58px;height:58px;flex:0 0 58px;border-radius:18px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center">${svgP(KS_IKON, 32, 1.8)}</span>
        <div style="flex:1;min-width:0"><small style="font-size:12.5px;font-weight:700">${KS.l ? `Level ${angkaP(KS.l)} sudah tuntas` : "Mulai dari awal"}</small><b style="display:block;font-size:24px;line-height:1.2">Level ${angkaP(l)}</b><small style="font-size:12.5px">${jn.d}</small></div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">${[`${at.pasang * 2} kartu`, `${at.detik} detik`, ksCakupan(l).teks].map((t) => `<span style="padding:5px 10px;border-radius:99px;font-size:12px;font-weight:800;background:rgba(255,255,255,.18)">${t}</span>`).join("")}</div>
      <button class="tombol lebar" style="color:#4d2600;background:linear-gradient(150deg,#ffe29a,#f0a24a);box-shadow:0 10px 18px -8px #000" onclick="ksKisi(${l})">${svgP(D.putar, 16)} Main Level ${angkaP(l)}</button></div>
    <div class="grid2 urut">${[["Kisi-kisi 114 Surat", "Nomor, juz, jumlah ayat", D.quran, 1, "ksDaftar()"], ["Peringkat", "Siapa paling jauh", D.piala, 3, "ksPeringkat()"]].map(([n, k, ik, w, f]) => `<button class="kaca pegas" onclick="${f}" style="border-radius:22px;padding:14px;text-align:left;display:flex;flex-direction:column;gap:8px">${icP(ik, w, 44, 15, 21)}<span><b style="display:block;font-size:14px;color:var(--tx)">${n}</b><small style="font-size:12px;color:#5a5474">${k}</small></span></button>`).join("")}</div>
    ${KS.l ? `<div class="kartu kaca masuk" style="display:flex;gap:10px;align-items:center"><label class="lbl" for="ks-ulang" style="margin:0;flex:1">Latih lagi level lama</label><select class="isian" id="ks-ulang" style="width:auto;padding:9px 12px">${[...Array(Math.min(KS.l, 200))].map((_, i) => `<option value="${KS.l - i}">Level ${KS.l - i}</option>`).join("")}</select><button class="tombol garis" style="padding:10px 14px;font-size:13px" onclick="ksKisi(+$p('ks-ulang').value)">Buka</button></div>` : ""}
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 6px">Cara Main</p>${["Pelajari dulu kisi-kisi surat di level itu.", "Semua kartu terbuka sebentar. Ingat letaknya.", "Buka dua kartu. Kalau sepasang, kartunya tetap terbuka.", "Temukan semua pasangan sebelum waktu habis untuk naik level."].map((t, i) => `<div style="display:flex;gap:10px;align-items:center;padding:6px 0"><span class="ks-no" style="width:28px;height:28px;flex-basis:28px;border-radius:10px;font-size:12.5px">${i + 1}</span><span style="font-size:13.5px;color:var(--tx)">${t}</span></div>`).join("")}
      <p style="margin:8px 0 0;font-size:12px;color:#5a5474">Levelnya tidak ada habisnya. Kartu makin banyak, surat makin luas, dan waktu makin singkat. Game ini tidak menambah poin murojaah.</p></div>`);
}

// ════════════ KISI-KISI ════════════
async function ksKisi(l) {
  l = Math.max(1, Math.min(KS.l + 1, Math.round(l) || 1)); const d = ksSurat(l).sort((a, b) => a.no - b.no), at = ksAturan(l), jn = KS_JENIS[ksJenis(l)];
  kerangkaGame(`Level ${angkaP(l)}`, "KISI-KISI", `
    <div class="kartu kaca masuk"><b style="font-size:15px;color:var(--tx)">${jn.n}</b><p style="margin:2px 0 10px;font-size:13px;color:#5a5474">${jn.d}. Hafalkan ${d.length} surat ini, lalu tekan Saya Siap.</p>
      <div class="ks-tahap">${[[at.pasang * 2, "kartu"], [at.detik, "detik"], [ksIntip(l), "detik mengintip"]].map(([v, t], i) => `<div style="background:linear-gradient(150deg,var(--c${i + 1}a),var(--c${i + 1}b))"><b>${v}</b><small>${t}</small></div>`).join("")}</div></div>
    <div class="kartu kaca masuk" style="padding:6px 12px">${d.map((s) => ksBaris(s, s.tipe === "nomor" ? "Yang dicari: nomor" : s.tipe === "ayat" ? "Yang dicari: jumlah ayat" : "Nomor dan jumlah ayat")).join("")}</div>
    <button class="tombol lebar" style="position:sticky;bottom:12px" onclick="ksMulai(${l})">${svgP(D.putar, 16)} Saya Siap</button>`, "bukaKartuSurat()");
}
function ksDaftar() {
  kerangkaGame("Kisi-kisi 114 Surat", "NOMOR & JUMLAH AYAT", `
    <div class="kartu kaca masuk" style="display:flex;gap:8px"><input class="isian" id="ks-cari" aria-label="Cari surat" placeholder="Cari nama atau nomor" style="flex:1;min-width:0" oninput="ksIsiDaftar()"><select class="isian" id="ks-juz" aria-label="Pilih juz" style="width:auto" onchange="ksIsiDaftar()"><option value="0">Semua juz</option>${[...Array(30)].map((_, i) => `<option value="${30 - i}">Juz ${30 - i}</option>`).join("")}</select></div>
    <div class="kartu kaca masuk" style="padding:6px 12px" id="ks-daftar"></div>`, "bukaKartuSurat()");
  ksIsiDaftar();
}
function ksIsiDaftar() {
  const q = $p("ks-cari").value.toLowerCase().replace(/[^a-z0-9]/g, ""), j = +$p("ks-juz").value, d = [];
  for (let n = 1; n <= 114; n++) { const x = G.surah[n], s = ksS(n); if (j && !(x[3][0] <= j && x[3][1] >= j)) continue; if (q && String(n) !== q && !s.nm.toLowerCase().replace(/[^a-z]/g, "").includes(q)) continue; d.push(s); }
  $p("ks-daftar").innerHTML = d.length ? d.map((s) => ksBaris(s)).join("") : `<p style="text-align:center;color:#5a5474;font-size:13px">Tidak ada surat yang cocok. Coba kata lain atau pilih semua juz.</p>`;
}

// ════════════ PERINGKAT ════════════
async function ksPeringkat(g) {
  const guru = g === undefined ? isGuru() : !!g;
  const tab = (k, n) => `<button class="pegas" onclick="ksPeringkat(${k})" style="flex:1;border:0;border-radius:14px;padding:10px;font-size:13px;font-weight:800;${+guru === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))" : "background:transparent;color:var(--tx)"}">${n}</button>`;
  const atas = `<div class="kartu kaca" style="padding:6px;display:flex;gap:4px">${tab(0, "Santri")}${tab(1, "Guru")}</div>`, jud = ["Peringkat Kartu Surat", guru ? "ANTAR GURU" : "GABUNGAN PUTRA & PUTRI"], no = (KS.minta = (KS.minta || 0) + 1);
  kerangkaGame(...jud, atas + `<div class="kartu kaca" style="text-align:center;padding:26px;color:#5a5474">Memuat…</div>`, "bukaKartuSurat()");
  let d; try { d = await api("kartuPeringkat", { g: guru ? 1 : 0 }); } catch (e) { d = { galat: e.message }; }
  if (no !== KS.minta || !document.querySelector(".kepala-game")) return; // sudah pindah tab
  const warna = (n) => (n === 1 ? "linear-gradient(150deg,#f3c64f,#a8650a)" : n === 2 ? "linear-gradient(150deg,#a9b6c6,#5b6b80)" : n === 3 ? "linear-gradient(150deg,#ee9d5e,#b0480f)" : "linear-gradient(150deg,#2b7fb8,#174a86)");
  const baris = (x) => `<div class="ks-baris" style="${x.saya ? "border-radius:14px;background:rgba(240,162,74,.2);box-shadow:0 0 0 2px #f0a24a" : ""}"><span class="ks-no" style="background:${warna(x.no)}">${x.no}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${x.saya ? (isGuru() ? "Anda" : "Kamu") : escP(x.nama)}</b><small style="font-size:12px;color:#5a5474">${escP(x.ket)}</small></span><span class="ks-ayat">Level ${angkaP(x.l)}</span></div>`;
  document.querySelector(".isi").innerHTML = atas + (d.galat ? `<div class="kartu kaca" style="text-align:center"><p style="color:var(--tx);font-weight:800">${escP(d.galat)}</p><button class="tombol" onclick="ksPeringkat(${+guru})">Coba Lagi</button></div>`
    : !d.atas.length ? `<div class="kartu kaca" style="text-align:center;padding:26px 16px">${icP(D.piala, 3, 58, 20, 26)}<p style="color:var(--tx);font-weight:800;margin:12px 0 4px">Belum ada yang masuk peringkat</p><p style="margin:0 0 12px;font-size:13px;color:#5a5474">Selesaikan Level 1 untuk jadi yang pertama.</p><button class="tombol" onclick="bukaKartuSurat()">Mulai Main</button></div>`
    : `<div class="kartu kaca" style="padding:6px 10px">${d.atas.map(baris).join("")}</div>${d.saya && d.saya.no > d.atas.length ? `<div class="kartu kaca" style="padding:6px 10px">${baris(d.saya)}</div>` : ""}<p style="text-align:center;font-size:12px;color:#5a5474;margin:0">${angkaP(d.total)} pemain. Urutan dari level terjauh; bila sama, yang lebih dulu sampai ada di atas. Diperbarui tiap 2 menit.</p>`);
}

// ════════════ PERMAINAN ════════════
function ksTutupPapan() { const g = KS.g; if (g) { clearInterval(g.iv); g.tunda.forEach(clearTimeout); } KS.g = null; if (KS.papan) { KS.papan.remove(); KS.papan = null; } document.documentElement.style.overflow = ""; }
function ksMuka(s, sisi, hanyaArab) {
  if (sisi === "nama") return { k: "nama", h: `<span class="a" dir="rtl">${s.ar}</span>${hanyaArab ? "" : `<span class="n">${escP(s.nm)}</span>`}`, t: s.nm };
  return sisi === "nomor" ? { k: "nomor", h: `<span class="n">Surat ke</span><span class="x">${s.no}</span>`, t: "Surat ke " + s.no } : { k: "ayat", h: `<span class="x">${s.ayat}</span><span class="n">ayat</span>`, t: s.ayat + " ayat" };
}
function ksMulai(l) {
  ksTutupPapan(); const d = ksSurat(l), at = ksAturan(l), kartu = [];
  d.forEach((s, i) => (s.tipe === "angka" ? ["nomor", "ayat"] : ["nama", s.tipe]).forEach((x) => kartu.push({ i, ...ksMuka(s, x, l >= 50) })));
  const g = (KS.g = { l, d, at, kartu: ksKocok(kartu, Math.random), pilih: [], dapat: 0, salah: 0, sulit: new Set(), kunci: true, mulai: 0, tunda: [], iv: 0, selesai: false });
  const kol = ksKolom(at.pasang), bar = Math.ceil(g.kartu.length / kol), el = (KS.papan = document.createElement("div"));
  el.className = "ks-main"; el.innerHTML = `<div class="ks-dalam"><div class="ks-atas"><button class="ikon-kaca pegas" aria-label="Berhenti" onclick="ksTanyaKeluar()">${svgP(D.kiri, 20)}</button><div><b>Level ${angkaP(l)}</b><small id="ks-ket">Ingat letak kartunya…</small></div><span class="ks-waktu" id="ks-waktu" role="timer">${at.detik}</span></div>
    <div class="ks-garis"><i id="ks-garis"></i></div>
    <div class="ks-papan" id="ks-papan" style="grid-template-columns:repeat(${kol},minmax(0,1fr));grid-template-rows:repeat(${bar},minmax(0,1fr))">${g.kartu.map((k, n) => `<button class="ks-k buka" data-n="${n}" aria-label="Kartu ${n + 1}" onclick="ksBuka(${n})"><span><i class="ks-blk">${KS_BINTANG}</i><i class="ks-dpn ${k.k}">${k.h}</i></span></button>`).join("")}</div></div>`;
  document.body.appendChild(el); document.documentElement.style.overflow = "hidden"; if (window.tandaGame) el.querySelector(".ks-garis").after(tandaGame(el)); ksUkur(kol, bar);
  try { history.pushState({ kartu: 1 }, ""); } catch (e) {}
  const nanti = (f, ms) => g.tunda.push(setTimeout(() => { if (KS.g === g) f(); }, ms));
  g.nanti = nanti; let sisa = ksIntip(l); const ket = () => ($p("ks-ket").textContent = `Ingat letaknya… ${sisa}`); ket();
  for (let i = 1; i < sisa; i++) nanti(() => { sisa--; ket(); }, i * 1000);
  nanti(() => {
    el.querySelectorAll(".ks-k").forEach((k) => k.classList.remove("buka")); g.kunci = false; g.mulai = Date.now(); ksKet(); getar(15); const a = el.querySelector(".ks-k"); if (a) a.focus({ preventScroll: true });
    g.iv = setInterval(ksDetak, 200);
  }, ksIntip(l) * 1000);
}
function ksUkur(kol, bar) { // huruf mengikuti ukuran kartu; papan tidak melar di layar tinggi
  const p = $p("ks-papan"); if (!p) return; const w = (p.clientWidth - 8 * (kol - 1)) / kol, ruang = p.parentNode.clientHeight - p.offsetTop - 8, h = Math.min(w * 1.3, (ruang - 8 * (bar - 1)) / bar);
  p.style.flex = "0 0 auto"; p.style.height = h * bar + 8 * (bar - 1) + "px"; p.style.setProperty("--hr", Math.min(w * 0.26, h * 0.27) + "px");
}
window.addEventListener("resize", () => { const g = KS.g; if (g && KS.papan) { const p = $p("ks-papan"); if (!p) return; const k = ksKolom(g.at.pasang); p.style.flex = "1"; p.style.height = ""; ksUkur(k, Math.ceil(g.kartu.length / k)); } });
const ksKet = () => { const g = KS.g, e = $p("ks-ket"); if (g && e) e.textContent = `${g.dapat} dari ${g.d.length} pasangan`; };
function ksDetak() {
  const g = KS.g; if (!g || g.selesai) return; const sisa = Math.max(0, g.at.detik - (Date.now() - g.mulai) / 1000), w = $p("ks-waktu");
  w.textContent = Math.ceil(sisa); w.classList.toggle("gawat", sisa <= 10); $p("ks-garis").style.transform = `scaleX(${sisa / g.at.detik})`;
  if (sisa <= 0) ksSelesai(false);
}
function ksBuka(n) {
  const g = KS.g; if (!g || g.kunci || g.selesai || g.pilih.includes(n)) return;
  const el = KS.papan.querySelectorAll(".ks-k"), k = g.kartu[n]; if (k.dapat) return;
  el[n].classList.add("buka"); el[n].setAttribute("aria-label", k.t); g.pilih.push(n); getar(8); if (g.pilih.length < 2) return;
  const [a, b] = g.pilih, x = g.kartu[a], y = g.kartu[b]; g.pilih = [];
  if (x.i === y.i) {
    x.dapat = y.dapat = true; g.dapat++; bunyi(true); getar(25); [a, b].forEach((i) => { el[i].classList.add("cocok"); el[i].setAttribute("aria-disabled", "true"); }); ksKet();
    if (g.dapat === g.d.length) { g.selesai = true; clearInterval(g.iv); g.lama = (Date.now() - g.mulai) / 1000; g.nanti(() => ksSelesai(true), 700); }
    return;
  }
  g.kunci = true; g.salah++; [x.i, y.i].forEach((i) => g.sulit.add(i));
  g.nanti(() => [a, b].forEach((i) => el[i].classList.add("beda")), 300);
  g.nanti(() => { [a, b].forEach((i) => { el[i].classList.remove("buka", "beda"); el[i].setAttribute("aria-label", `Kartu ${i + 1}`); }); g.kunci = false; }, 900);
}
document.addEventListener("keydown", (e) => { // laptop: tombol panah memindah kartu, Enter/Spasi membuka
  const g = KS.g; if (!g || !KS.papan || !/^Arrow/.test(e.key) || $p("lapis").classList.contains("buka")) return;
  const el = [...KS.papan.querySelectorAll(".ks-k")], kol = ksKolom(g.at.pasang), n = Math.max(0, el.indexOf(document.activeElement)), ke = n + { ArrowRight: 1, ArrowLeft: -1, ArrowDown: kol, ArrowUp: -kol }[e.key];
  e.preventDefault(); if (el[ke]) el[ke].focus();
});
window.addEventListener("popstate", () => { if (KS.g && KS.papan) { try { history.pushState({ kartu: 1 }, ""); } catch (e) {} ksTanyaKeluar(); } });
function ksTanyaKeluar() {
  if (!KS.g) return bukaKartuSurat();
  lembar("Berhenti Main?", `<p style="margin:0 0 14px;font-size:14px;color:#5a5474">Level ${angkaP(KS.g.l)} belum tuntas, jadi belum dicatat. Waktu tetap berjalan.</p><button class="tombol lebar" onclick="tutupLembar()">Lanjut Main</button><button class="tombol garis lebar" style="margin-top:8px" onclick="tutupLembar();bukaKartuSurat()">Berhenti</button>`);
}
async function ksSelesai(menang) {
  const g = KS.g; if (!g || (g.selesai && !menang)) return; g.selesai = true; clearInterval(g.iv); const { l, d, at, sulit, salah } = g, lama = Math.min(at.detik, g.lama || at.detik), baru = menang && l > KS.l;
  tutupLembar(); ksTutupPapan();
  const ulang = d.filter((_, i) => sulit.has(i)).sort((a, b) => a.no - b.no);
  if (menang) { konfeti(baru ? 160 : 70); getar([30, 40, 30]); } else getar([80, 60, 80]);
  if (baru) lsP.set(_ksLs("tunda"), { l, d: Math.round(lama * 10) / 10 });
  kerangkaGame(menang ? "Level Tuntas!" : "Waktu Habis", `LEVEL ${angkaP(l)}`, `
    <div class="kartu ks-hero masuk" style="text-align:center;${menang ? "" : "background:linear-gradient(145deg,#3b3357,#6a4a72)"}">${KS_POLA}<b style="display:block;font-size:22px">${menang ? "Barakallahu fiik!" : `Sudah ${g.dapat} dari ${d.length} pasangan`}</b>
      <p style="margin:4px 0 12px;font-size:13.5px">${menang ? `Semua ${d.length} pasangan ditemukan.` : "Pelajari lagi kisi-kisinya, lalu coba sekali lagi."}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[[Math.round(lama) + " dtk", "waktu"], [salah, "salah buka"], [Math.round((g.dapat / Math.max(1, g.dapat + salah)) * 100) + "%", "ketepatan"]].map(([v, t]) => `<div style="padding:10px 4px;border-radius:16px;background:rgba(255,255,255,.16)"><b style="display:block;font-size:18px">${v}</b><small style="font-size:12px">${t}</small></div>`).join("")}</div>
      <p id="ks-simpan" role="status" style="margin:12px 0 0;font-size:13px;font-weight:700">${baru ? "Mencatat levelmu…" : menang ? "Latihan ulang. Peringkatmu tidak berubah." : ""}</p></div>
    <div id="ks-aksi">${baru ? "" : ksAksi(menang, l)}</div>
    ${ulang.length ? `<div class="kartu kaca masuk" style="padding:12px"><p class="judul-bag" style="margin:0 0 4px">Perlu Diulang</p><p style="margin:0 0 4px;font-size:12.5px;color:#5a5474">Surat yang tadi sempat salah dipasangkan.</p>${ulang.map((s) => ksBaris(s)).join("")}</div>` : ""}`, "bukaKartuSurat()");
  if (baru) ksCatat(l);
}
const ksAksi = (menang, l) => menang ? `<button class="tombol lebar" onclick="ksKisi(${l + 1})">${svgP(D.putar, 16)} Lanjut Level ${angkaP(l + 1)}</button><button class="tombol garis lebar" style="margin-top:8px" onclick="ksPeringkat()">${svgP(D.piala, 16)} Lihat Peringkat</button>`
  : `<button class="tombol lebar" onclick="ksMulai(${l})">${svgP(D.ulang, 16)} Coba Lagi</button><button class="tombol garis lebar" style="margin-top:8px" onclick="ksKisi(${l})">${svgP(D.quran, 16)} Buka Kisi-kisi</button>`;
async function ksCatat(l) {
  const tulis = (t, a) => { const s = $p("ks-simpan"), k = $p("ks-aksi"); if (s) s.textContent = t; if (k) k.innerHTML = a; };
  tulis("Mencatat levelmu…", "");
  try { await ksKirimTunda(); if (ksUji()) KS.l = Math.max(KS.l, l); tulis(ksUji() ? "Akun uji coba: level tidak disimpan." : `Level ${angkaP(KS.l)} sudah tercatat.`, ksAksi(true, l)); }
  catch (e) { const bisa = !!lsP.get(_ksLs("tunda"), null); tulis(e.message, bisa ? `<button class="tombol lebar" onclick="ksCatat(${l})">Kirim Ulang</button>` : `<button class="tombol lebar" onclick="bukaKartuSurat()">Kembali</button>`); }
}
