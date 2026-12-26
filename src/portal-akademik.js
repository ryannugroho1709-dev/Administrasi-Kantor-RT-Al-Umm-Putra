// ============================================================
//  PORTAL SANTRI — AKADEMIK · RUANG BELAJAR (25 Des 2026)
//  4 kartu dengan satu mesin: 🎓 TKA (numerasi & literasi) · 🕌 Bahasa Arab (OBA + gaya TOAFL) · 🗽 Bahasa Inggris (gaya TOEFL/SAT)
//  · 📐 Matematika (gaya SAT + Olimpiade Matematika 4 level: Fundamental → Olympiad Mastery).
//  Soal dari Bank Soal Satu Pintu (Aplikasi Kantor → Bank Soal → 🎓 Akademik). Server: functions/_akademik.js.
//  • Mode Belajar: benar/salah & pembahasan langsung tampil setelah menjawab.
//  • Tryout: tampilan mirip aplikasi ujian TKA (hitung mundur, Ragu-ragu, peta nomor, ukuran huruf), dinilai di server.
//  • Jenis soal: pilihan ganda · PG kompleks (jawaban > 1) · benar/salah per pernyataan · isian singkat.
// ============================================================
const AK = { d: null, k: "", lt: null, pk: null, t: null, huruf: +lsP.get("ps:akd:huruf", 1) || 1 };
const AK_K = {
  tka: { n: "TKA", ket: "Numerasi & Literasi", emo: "🎓", g: ["#818cf8", "#4338ca"], w: 1 },
  arab: { n: "Bahasa Arab", ket: "OBA & gaya TOAFL", emo: "🕌", g: ["#34d399", "#047857"], w: 2 },
  inggris: { n: "Bahasa Inggris", ket: "Gaya TOEFL & SAT", emo: "🗽", g: ["#f472b6", "#be185d"], w: 4 },
  mtk: { n: "Matematika", ket: "Gaya SAT & Olimpiade", emo: "📐", g: ["#fbbf24", "#c2410c"], w: 3 },
};
const AK_MODE = { belajar: "Mode Belajar", campur: "Tantangan Harian", ulang: "Ulang Soal Salah", olim: "Latihan Olimpiade", tryout: "Tryout", naik: "Ujian Naik Level" };
const AK_HURUF = "ABCDEF";
const _akAr = (s) => /[\u0600-\u06FF]/.test(String(s || ""));
const _akLs = (k) => "ps:akd:" + k + ":" + ((P.akun && P.akun.r + ":" + P.akun.id) || "x");
const akSalah = (k) => lsP.get(_akLs("salah:" + k), []) || [];
function akCatatSalah(k, id, salah) { let l = akSalah(k).filter((x) => x !== id); if (salah) l.unshift(id); lsP.set(_akLs("salah:" + k), l.slice(0, 80)); }
const akMenit = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), j = Math.floor(s / 3600); return (j ? j + ":" + String(Math.floor((s % 3600) / 60)).padStart(2, "0") : Math.floor(s / 60)) + ":" + String(s % 60).padStart(2, "0"); };
const akPersen = (b, n) => (n ? Math.round((b / n) * 100) : 0);
const akGrad = (k) => `linear-gradient(140deg,${AK_K[k].g[0]},${AK_K[k].g[1]})`;
const akTeks = (t) => (t ? `<div class="${_akAr(t) ? "quran" : ""}" dir="auto" style="margin:0 0 10px;padding:12px;border-radius:16px;background:rgba(255,255,255,.7);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06);font-size:calc(${_akAr(t) ? 24 : 14.5}px * var(--akh,1));${_akAr(t) ? "text-align:center;" : ""}color:var(--tx);line-height:${_akAr(t) ? 2 : 1.7};white-space:pre-line">${escP(t)}</div>` : "");
// cocokkan jawaban di HP (sama dengan functions/_bank.js cocok) — dipakai Mode Belajar saja; tryout dinilai di server
const _akAngka = (v) => {
  let t = String(v == null ? "" : v).trim().replace(/[−–]/g, "-").replace(/\s+/g, " "), m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/); // pecahan campuran
  if (m) return +m[4] ? (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]) : NaN;
  t = t.replace(/ /g, "").replace(",", "."); const persen = t.endsWith("%"); if (persen) t = t.slice(0, -1);
  m = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); const n = m ? (+m[2] ? +m[1] / +m[2] : NaN) : /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
  return persen ? n / 100 : n;
};
const _akSamaRapi = (t) => String(t).toLowerCase().replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ]+/g, (x) => "^" + [...x].map((c) => "0123456789-nx"["⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ".indexOf(c)]).join("")).replace(/\^\(([^()]*)\)/g, "^$1").replace(/√\((\d+)\)/g, "√$1").replace(/\s*([-+*\/=:<>≤≥^(),])\s*/g, "$1").replace(/\s+/g, " ").trim();
// satu kunci isian vs jawaban: nilai yang sama dibenarkan (1/2 = 0,5 = 50%); kunci diawali "=" → bentuknya harus persis
function _akSama(k, jw) {
  k = String(k).trim(); if (/^=[^=]/.test(k)) return _akSamaRapi(k.slice(1)).replace(",", ".") === _akSamaRapi(jw).replace(",", ".");
  const a = _akAngka(k), b = _akAngka(jw); if (!Number.isFinite(a) || !Number.isFinite(b)) return _akSamaRapi(k) === _akSamaRapi(jw);
  const pa = k.endsWith("%"), pb = String(jw).trim().endsWith("%"); // kunci 50%, dijawab 50 (atau sebaliknya): tanda % boleh tertinggal
  return Math.abs(a - b) < 1e-6 || (pa !== pb && Math.abs((pa ? a * 100 : a) - (pb ? b * 100 : b)) < 1e-6);
}

function akCocok(s, j) {
  const jn = s.jenis || "pg";
  if (jn === "pg") return j === s.kunci;
  if (jn === "mcma") return Array.isArray(j) && j.length === s.kunci.length && [...j].sort((a, b) => a - b).every((x, i) => x === s.kunci[i]);
  if (jn === "bs") return Array.isArray(j) && j.length === s.kunci.length && j.every((x, i) => x === s.kunci[i]);
  const jw = String(j == null ? "" : j).trim(); if (!jw) return false;
  return String(s.kunci).split("|").some((k) => _akSama(k, jw));
}
const akTerjawab = (s, j) => (s.jenis === "mcma" ? Array.isArray(j) && j.length > 0 : s.jenis === "bs" ? Array.isArray(j) && j.length === s.opsi.length && j.every((x) => x === 0 || x === 1) : s.jenis === "isian" ? String(j == null ? "" : j).trim() !== "" : Number.isInteger(j));
const akKunciRapi = (k) => String(k).split("|").map((x) => x.trim().replace(/^=(?=[^=])/, "")).join(" atau ");
const akKunciTeks = (s) => (s.jenis === "isian" ? akKunciRapi(s.kunci) : s.jenis === "bs" ? s.opsi.map((o, i) => `${i + 1}. ${s.kunci[i] ? "Benar" : "Salah"}`).join(" · ") : s.jenis === "mcma" ? s.kunci.map((k) => AK_HURUF[k]).join(", ") : AK_HURUF[s.kunci] || "-");
const akJawabTeks = (s, j) => (!akTerjawab(s, j) ? "Tidak dijawab" : s.jenis === "isian" ? String(j) : s.jenis === "bs" ? j.map((x, i) => `${i + 1}. ${x ? "Benar" : "Salah"}`).join(" · ") : s.jenis === "mcma" ? j.map((k) => AK_HURUF[k]).join(", ") : AK_HURUF[j]);

(function akGaya() { // gaya khusus layar ujian (peta nomor, ragu-ragu, pernyataan benar/salah)
  if (document.getElementById("ak-gaya")) return;
  const st = document.createElement("style"); st.id = "ak-gaya";
  st.textContent = `.ak-kartu4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ak-k{position:relative;overflow:hidden;border:0;border-radius:24px;padding:14px 12px;text-align:left;color:#fff;min-height:150px;display:flex;flex-direction:column;box-shadow:0 18px 30px -16px rgba(40,20,90,.55)}
.ak-k .emo{font-size:34px;line-height:1;filter:drop-shadow(0 4px 6px rgba(0,0,0,.2))}.ak-k b{font-size:16px;margin-top:8px}.ak-k small{opacity:.92;font-size:11.5px}.ak-k .bawah{margin-top:auto;padding-top:8px}.ak-k .garis{height:6px;border-radius:6px;background:rgba(255,255,255,.3);overflow:hidden}.ak-k .garis i{display:block;height:100%;background:#fff;border-radius:6px}
.ak-k .gel{position:absolute;right:-20px;top:-20px;width:90px;height:90px;border-radius:50%;background:rgba(255,255,255,.16)}.ak-k.tutup{filter:grayscale(.85);opacity:.7}
.ak-op{width:100%;border:0;border-radius:18px;padding:12px 14px;display:flex;gap:10px;align-items:center;text-align:left;color:var(--tx);font:inherit;font-size:calc(14.5px * var(--akh,1));font-weight:700;transition:transform .2s cubic-bezier(.3,1.7,.5,1),box-shadow .2s}
.ak-op .huruf{flex:0 0 32px;height:32px;border-radius:11px;display:grid;place-items:center;font-size:13px;font-weight:800;color:#fff}.ak-op:active{transform:scale(.97)}
.ak-op.dipilih{background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 0 0 3px var(--c1b)}.ak-op.benar{background:linear-gradient(150deg,#d9fbe6,#a7f3c8);box-shadow:0 0 0 3px #22c55e}.ak-op.salah{background:linear-gradient(150deg,#ffe1e6,#fecdd3);box-shadow:0 0 0 3px #f43f5e}
.ak-cek{flex:0 0 26px;height:26px;border-radius:8px;border:2.5px solid var(--c1b);display:grid;place-items:center;color:#fff;font-size:15px}.ak-op.dipilih .ak-cek{background:var(--c1b)}.ak-op.benar .ak-cek{background:#16a34a;border-color:#16a34a}.ak-op.salah .ak-cek{background:#e11d48;border-color:#e11d48}
.ak-bs{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;margin-bottom:8px}.ak-bs p{flex:1;margin:0;font-size:calc(14px * var(--akh,1));color:var(--tx);line-height:1.5}.ak-bs button{border:0;border-radius:12px;padding:8px 10px;font:inherit;font-size:12px;font-weight:800;background:#fff;color:var(--tx);box-shadow:inset 0 0 0 2px rgba(0,0,0,.08)}
.ak-bs button.on-b{background:linear-gradient(150deg,#34d399,#059669);color:#fff;box-shadow:none}.ak-bs button.on-s{background:linear-gradient(150deg,#fb7185,#e11d48);color:#fff;box-shadow:none}.ak-bs.benar{box-shadow:0 0 0 3px #22c55e}.ak-bs.salah{box-shadow:0 0 0 3px #f43f5e}
.ak-tanda{border:0;border-radius:12px;padding:9px 18px;min-height:44px;font:inherit;font-size:14px;font-weight:800;color:var(--dk);background:#fff;box-shadow:inset 0 0 0 1.5px var(--c1a)}
.ak-isian{width:100%;box-sizing:border-box;border:0;border-radius:16px;padding:14px;font:inherit;font-size:22px;font-weight:800;text-align:center;color:var(--tx);background:#fff;box-shadow:inset 0 0 0 2px var(--c1a)}
.ak-cbt-atas{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ak-no{font-weight:900;font-size:15px;color:var(--dk)}.ak-ragu{border:0;border-radius:16px;padding:12px 10px;font:inherit;font-weight:800;font-size:13.5px;background:#fff;color:#a16207;box-shadow:inset 0 0 0 2px #facc15}.ak-ragu.on{background:linear-gradient(150deg,#fde047,#eab308);color:#422006;box-shadow:none}
.ak-peta{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:7px}.ak-peta button{border:0;border-radius:12px;padding:10px 0;font:inherit;font-weight:800;background:#fff;color:var(--tx);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.1)}.ak-peta button.isi{color:#fff;background:linear-gradient(150deg,#34d399,#059669);box-shadow:none}.ak-peta button.ragu{background:linear-gradient(150deg,#fde047,#eab308);color:#422006;box-shadow:none}.ak-peta button.kini{outline:3px solid var(--c1b);outline-offset:2px}
.ak-lgd{display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;color:#5a5474;margin-top:10px}.ak-lgd i{display:inline-block;width:12px;height:12px;border-radius:4px;vertical-align:-2px;margin-right:4px}
.ak-bahas{margin-top:10px;padding:12px;border-radius:16px;background:linear-gradient(150deg,#fffbeb,#fef3c7);box-shadow:inset 0 0 0 1.5px #fcd34d;font-size:13px;color:#422006;line-height:1.6;white-space:pre-line}
.ak-lv{border-radius:22px;padding:12px;margin-bottom:10px;position:relative;overflow:hidden}.ak-lv .no{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-weight:900;color:#fff;font-size:18px}.ak-lv.kunci{opacity:.62;filter:grayscale(.5)}
.ak-chip{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:99px;padding:7px 11px;font:inherit;font-size:12px;font-weight:800;background:#fff;color:var(--tx);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.08);margin:0 6px 6px 0}
.ak-bar{height:8px;border-radius:8px;background:rgba(0,0,0,.07);overflow:hidden}.ak-bar i{display:block;height:100%;border-radius:8px}`;
  document.head.appendChild(st);
})();

// ── penjaga keluar aplikasi: latihan 2x = berhenti, tryout 5x = dihentikan ──
const _akTerdeteksi = terdeteksiKeluar, _akTanya = tanyaKeluar;
terdeteksiKeluar = function () { // eslint-disable-line no-global-assign
  if (G.mode !== "akdLatih" && G.mode !== "akdPaket") return _akTerdeteksi.apply(this, arguments);
  if (!G.aktif || Date.now() - G.tKeluar < 1500) return;
  G.tKeluar = Date.now(); G.keluar++; getar([80, 60, 80]);
  const paket = G.mode === "akdPaket", batas = paket ? 5 : 2;
  if (paket && AK.pk && !AK.pk.naik) lsP.set(_akLs("k:" + AK.pk.pid), G.keluar);
  if (G.keluar >= batas) return paket ? akKirimPaket(true) : akLatihSelesai(true);
  lembar("Peringatan", `<div style="text-align:center">${icP(D.bug, 2, 64, 22, 28)}<p style="margin:12px 0 6px;font-weight:800;color:var(--tx)">Kamu keluar dari aplikasi (${G.keluar} dari ${batas})</p><p style="margin:0 0 14px;font-size:13px;color:#5a5474">${paket ? `Keluar ${batas} kali membuat ${AK.pk && AK.pk.naik ? "ujian" : "tryout"} dihentikan dan nilainya 0.` : "Jika keluar sekali lagi, latihan dihentikan tanpa poin."}</p><button class="tombol lebar" onclick="tutupLembar()">Lanjutkan</button></div>`);
};
tanyaKeluar = function () { // eslint-disable-line no-global-assign
  if (G.mode === "akdLatih") return lembar("Berhenti Latihan?", `<p style="margin-top:0;color:var(--tx)">Soal yang sudah dijawab tetap dihitung poinnya.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut</button><button class="tombol" style="flex:1" onclick="tutupLembar();akLatihSelesai(false)">Berhenti</button></div>`);
  if (G.mode === "akdPaket" && AK.pk && AK.pk.naik) return akKonfirmasiKirim();
  if (G.mode === "akdPaket") return lembar("Tinggalkan Sementara?", `<p style="margin-top:0;color:var(--tx)">Jawabanmu tersimpan di HP ini, tetapi <b>waktu tetap berjalan</b>. Buka lagi dari menu Akademik sebelum waktu habis.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut Mengerjakan</button><button class="tombol" style="flex:1" onclick="tutupLembar();akTinggalkan()">Tinggalkan</button></div>`);
  return _akTanya.apply(this, arguments);
};

// ════════════ RUANG BELAJAR (beranda 4 kartu) ════════════
async function bukaAkademik(k) {
  if (!AK.d || !k) kerangkaGame("Ruang Belajar", "AKADEMIK", `<div class="kartu kaca" style="text-align:center;padding:40px 14px;color:#5a5474">Memuat…</div>`);
  try { AK.d = await api("akd"); } catch (e) { return kerangkaGame("Ruang Belajar", "AKADEMIK", kosongP(D.bug, "Belum bisa dibuka", escP(e.message))); }
  return k ? akKartu(k) : akHub();
}
function akHitungMundur(tgl) { if (!tgl) return null; const n = Math.ceil((Date.parse(tgl + "T07:30:00+08:00") - Date.now()) / 864e5); return n >= 0 ? n : null; }
function akHub() {
  const d = AK.d, r = d.rekap, hm = akHitungMundur(d.atur.tgl);
  const kartu = Object.entries(AK_K).map(([k, w], i) => {
    const x = d.kartu[k] || {}, rk = x.rk || {}, p = akPersen(rk.b, rk.n), tutup = !x.buka;
    return `<button class="ak-k pegas masuk${tutup ? " tutup" : ""}" style="background:${akGrad(k)};animation-delay:${i * 60}ms" onclick="${tutup ? `toastP('${w.n} sedang ditutup ustadz')` : `akKartu('${k}')`}"><span class="gel"></span><span class="emo">${w.emo}</span><b>${w.n}</b><small>${w.ket}</small>
      <span class="bawah"><small style="display:flex;justify-content:space-between"><span>${tutup ? "🔒 Ditutup" : angkaP(x.n) + " soal"}</span><span>${rk.n ? p + "% benar" : "Belum mulai"}</span></small><span class="garis" style="display:block;margin-top:5px"><i style="width:${p}%"></i></span></span></button>`;
  }).join("");
  const aktif = (d.paket || []).filter((p) => p.st === "buka" && !p.selesai);
  kerangkaGame("Ruang Belajar", "AKADEMIK · " + escP(d.jenjang).toUpperCase(), `
    <div class="kartu kaca masuk" style="padding:14px">
      <div style="display:flex;gap:12px;align-items:center">${icP(D.topi, 1, 50, 17, 24)}<div style="flex:1;min-width:0"><b style="color:var(--tx);font-size:15px">Ahlan, ${escP(String(d.nama || "").split(" ")[0])}!</b><small style="display:block;color:#5a5474">Pilih pelajaran, belajar sedikit tiap hari.</small></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px">${[[D.bintang, angkaP(r.p), "Poin", 1], [D.api, r.s, "Hari beruntun", 3], [D.piala, r.peringkat ? "#" + r.peringkat : "-", "Peringkat", 2]].map(([ik, v, t, w]) => `<div class="ic${w}" style="border-radius:16px;padding:9px 4px;text-align:center;color:#fff">${svgP(ik, 16)}<b style="display:block;font-size:18px">${v}</b><small style="font-size:10.5px">${t}</small></div>`).join("")}</div>
      ${hm != null ? `<div style="margin-top:10px;padding:10px 12px;border-radius:16px;background:${akGrad("tka")};color:#fff;display:flex;gap:10px;align-items:center">${svgP(D.jam, 20)}<span style="flex:1;font-size:13px;font-weight:700">${hm === 0 ? "TKA hari ini. Bismillah, semangat!" : "Menuju TKA"}</span>${hm ? `<b style="font-size:22px">${hm}</b><small>hari lagi</small>` : ""}</div>` : ""}
      ${d.atur.pesan ? `<p style="margin:10px 0 0;font-size:12.5px;color:var(--tx);background:rgba(255,255,255,.7);border-radius:14px;padding:9px 11px">📣 ${escP(d.atur.pesan)}</p>` : ""}</div>
    ${aktif.length ? `<button class="kartu kaca pegas masuk" onclick="akKartu('${aktif[0].kartu}')" style="width:100%;border:0;margin-top:10px;display:flex;gap:10px;align-items:center;text-align:left;box-shadow:0 0 0 3px #facc15">${icP(D.ceklis, 3, 44, 15, 21)}<span style="flex:1"><b style="color:var(--tx);font-size:13.5px">${aktif.length} tryout sedang dibuka</b><small style="display:block;color:#5a5474">${escP(aktif[0].judul)}</small></span>${svgP("M9 18l6-6-6-6", 20)}</button>` : ""}
    <p class="judul-bag" style="margin:14px 2px 8px">Pilih Pelajaran</p>
    <div class="ak-kartu4">${kartu}</div>
    ${(r.riw || []).length ? `<p class="judul-bag" style="margin:14px 2px 8px">Riwayat Terakhir</p><div class="kartu kaca" style="padding:6px 12px">${r.riw.slice(0, 6).map(akBarisRiw).join("")}</div>` : ""}
    <div class="grid2" style="margin-top:12px"><button class="tombol garis" style="color:var(--dk)" onclick="akKlasemen()">${svgP(D.piala, 16)} Klasemen</button><button class="tombol garis" style="color:var(--dk)" onclick="akInfo('tka')">${svgP(D.lampu, 16)} Tentang TKA</button></div>`);
}
function akBarisRiw(x) {
  const w = AK_K[x.k] || AK_K.tka, p = x.v != null ? x.v : akPersen(x.b, x.n);
  return `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.05)"><span style="font-size:22px">${w.emo}</span><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escP(x.j || AK_MODE[x.md] || "Latihan")} · ${w.n}</b><small style="color:#5a5474">${new Date(x.t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${x.b}/${x.n} benar</small></span><b style="color:${p >= 75 ? "#16a34a" : p >= 50 ? "#d97706" : "#dc2626"}">${p}${x.v != null ? "" : "%"}</b></div>`;
}
async function akKlasemen() {
  muatLembar("Klasemen Ruang Belajar");
  try {
    const d = await api("akdKlasemen"), med = ["🥇", "🥈", "🥉"];
    isiLembar(d.atas.length ? d.atas.map((x, i) => `<div style="display:flex;gap:10px;align-items:center;padding:9px 4px;border-bottom:1px solid rgba(0,0,0,.05);${d.saya && d.saya.id === x.id ? "background:rgba(255,255,255,.6);border-radius:12px" : ""}"><b style="width:26px;text-align:center;color:var(--dk)">${med[i] || x.no}</b><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.nama)}</b><small style="color:#5a5474">${escP(x.kelas)}${x.s ? ` · ${x.s} hari beruntun` : ""}</small></span><b style="color:var(--c2b)">${angkaP(x.p)}</b></div>`).join("") + (d.saya && d.saya.no > 30 ? `<p style="text-align:center;font-size:12.5px;color:#5a5474">Peringkatmu #${d.saya.no} dari ${d.total}</p>` : "")
      : kosongP(D.piala, "Klasemen masih kosong", "Jadilah yang pertama mengumpulkan poin!"));
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}
function akInfo(k) {
  if (k === "mtk") return lembar("Olimpiade Matematika", `<div class="kartu kaca" style="padding:12px;font-size:12.5px;color:var(--tx);line-height:1.7"><b>4 level pembinaan</b> untuk SD, SMP, dan SMA. Kedalaman materi berbeda tiap jenjang.</div>
    ${[1, 2, 3, 4].map((v) => { const L = AK.d.level[v]; return `<div class="kaca" style="border-radius:16px;padding:10px 12px;margin-top:8px;display:flex;gap:10px;align-items:center">${icP(D.medali, ((v - 1) % 4) + 1, 38, 13, 18)}<span style="flex:1"><b style="display:block;color:var(--tx);font-size:13px">Level ${v} · ${L[0]}</b><small style="color:#5a5474">${L[1]} · naik level bila nilai ujian ≥ ${L[2]}</small></span></div>`; }).join("")}
    <div class="kartu kaca" style="padding:12px;margin-top:8px;font-size:12.5px;color:var(--tx);line-height:1.8"><b>4 pilar:</b> Teori Bilangan · Aljabar · Geometri · Kombinatorika (logika & pembuktian dilatih di semua pilar).<br><b>Tiap materi 5 tahap:</b> pahami konsep → latihan terbimbing → latihan mandiri → soal tantangan → ujian.<br><b>Ujian naik level:</b> sekali sehari per level.</div>`);
  const jj = AK.d.jj;
  lembar("Tentang TKA", `<div class="kartu kaca" style="padding:12px;font-size:12.5px;color:var(--tx);line-height:1.7"><b>Tes Kemampuan Akademik (TKA)</b> dari Kemendikdasmen (Pusmendik) mengukur kemampuan akademik murid secara terstandar.</div>
    <div class="kartu kaca" style="padding:12px;margin-top:8px;font-size:12.5px;color:var(--tx);line-height:1.8">${jj === "C" ? "<b>Paket C (setara SMA):</b> mapel wajib <b>Matematika, Bahasa Indonesia, Bahasa Inggris</b>, ditambah 2 mapel pilihan (Bahasa Arab termasuk pilihan)." : `<b>${jj === "A" ? "Paket A (setara SD)" : "Paket B (setara SMP)"}:</b> <b>Matematika</b> (numerasi) dan <b>Bahasa Indonesia</b> (literasi membaca).`}<br>📐 Matematika: bilangan, aljabar, geometri & pengukuran, data & peluang.<br>📖 Bahasa Indonesia: memahami teks informasi dan teks sastra.</div>
    <div class="kartu kaca" style="padding:12px;margin-top:8px;font-size:12.5px;color:var(--tx);line-height:1.8"><b>Bentuk soal:</b><br>🔘 Pilihan ganda: satu jawaban benar<br>☑️ Pilihan ganda kompleks: jawaban benar lebih dari satu<br>⚖️ Benar/Salah: tiap pernyataan dinilai</div>
    <p style="margin:10px 2px 0;font-size:11.5px;color:#5a5474">Sumber: Kerangka Asesmen TKA, Pusmendik Kemendikdasmen.</p>`);
}

// ════════════ HALAMAN SATU KARTU ════════════
function akKartu(k) {
  const d = AK.d, x = d.kartu[k], w = AK_K[k]; if (!x) return;
  if (!x.buka) return toastP(w.n + " sedang ditutup ustadz");
  AK.k = k;
  const rk = x.rk || {}, salah = akSalah(k).length, tp = d.rekap.tp || {}, hm = k === "tka" ? akHitungMundur(d.atur.tgl) : null;
  const paket = (d.paket || []).filter((p) => p.kartu === k);
  const ST = { buka: ["Dibuka", "#16a34a"], nanti: ["Terjadwal", "#2563eb"], tutup: ["Ditutup", "#9ca3af"] };
  const htmlPaket = paket.map((p) => {
    const [stN, stW] = ST[p.st] || ST.tutup, nilai = p.selesai ? `<b style="font-size:20px;color:${p.nilai >= 75 ? "#16a34a" : p.nilai >= 50 ? "#d97706" : "#dc2626"}">${p.nilai}</b>` : p.st === "buka" ? `<span class="ic ic3" style="width:36px;height:36px;border-radius:12px">${svgP("M9 18l6-6-6-6", 18)}</span>` : "";
    return `<button class="kaca pegas" ${!p.selesai && p.st === "buka" ? `onclick="akInfoPaket('${p.pid}')"` : p.selesai ? `onclick="toastP('Nilaimu ${p.nilai}${p.g ? " (dihentikan)" : ""} · ${p.b} soal benar')"` : ""} style="width:100%;border:0;border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;text-align:left">
      ${icP(D.ceklis, 3, 44, 15, 21)}<span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:14px">${escP(p.judul)}</b><small style="color:#5a5474">${p.n} soal · ${p.menit} menit · <b style="color:${stW}">${p.selesai ? (p.g ? "Dihentikan" : "Selesai") : p.mulai ? "Sedang dikerjakan" : stN}</b>${p.st === "nanti" && p.buka ? " · " + new Date(p.buka).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</small></span>${nilai}</button>`;
  }).join("");
  // latihan per mapel → topik (dengan akurasi dari riwayat)
  const htmlMapel = Object.entries(x.sub || {}).map(([m, topik]) => {
    const nM = Object.values(topik).reduce((a, b) => a + b, 0), akM = Object.entries(tp).filter(([key]) => key.startsWith(k + "|" + m + "|")).reduce((a, [, v]) => ({ b: a.b + v.b, n: a.n + v.n }), { b: 0, n: 0 });
    return `<div class="kartu kaca masuk" style="padding:12px;margin-bottom:10px"><div style="display:flex;gap:10px;align-items:center"><span style="font-size:26px">${m === "mtk" ? "📐" : m === "bindo" ? "📖" : m === "bing" ? "🗽" : "🕌"}</span><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:14px">${escP(d.mapelNama[m] || m)}</b><small style="color:#5a5474">${angkaP(nM)} soal · ${Object.keys(topik).length} topik${akM.n ? ` · ${akPersen(akM.b, akM.n)}% benar` : ""}</small></span><button class="tombol" style="padding:9px 12px;font-size:12.5px" onclick="akMulai('${k}','belajar','${m}','')">Belajar</button></div>
      ${akM.n ? `<div class="ak-bar" style="margin:9px 0 4px"><i style="width:${akPersen(akM.b, akM.n)}%;background:${akGrad(k)}"></i></div>` : ""}
      <div style="margin-top:8px">${Object.entries(topik).sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => { const a = tp[k + "|" + m + "|" + t]; return `<button class="ak-chip pegas" onclick="akMulai('${k}','belajar','${m}',this.dataset.t)" data-t="${escP(t)}">${escP(t)} <small style="color:#5a5474">${n}</small>${a && a.n ? `<small style="color:${akPersen(a.b, a.n) >= 75 ? "#16a34a" : "#dc2626"}">· ${akPersen(a.b, a.n)}%</small>` : ""}</button>`; }).join("")}</div></div>`;
  }).join("");
  const bahan = (d.atur.bahan || []).filter((b) => b.k === k);
  const gaya = Object.entries(x.gaya || {}).filter(([g]) => g !== "olim" && !(k === "tka" && g === "tka")).map(([g, n]) => `<span class="ak-chip">${{ tka: "🎓 TKA", sat: "🇺🇸 Gaya SAT", toefl: "🗽 Gaya TOEFL", toafl: "🕌 Gaya TOAFL" }[g] || g} <small style="color:#5a5474">${n}</small></span>`).join("");
  kerangkaGame(w.n, "RUANG BELAJAR · " + w.ket.toUpperCase(), `
    <div class="kartu masuk" style="padding:14px;background:${akGrad(k)};color:#fff;position:relative;overflow:hidden;box-shadow:0 18px 30px -16px rgba(40,20,90,.55)">
      <span style="position:absolute;right:-6px;bottom:-18px;font-size:92px;opacity:.18">${w.emo}</span>
      <div style="display:flex;gap:12px;align-items:center;position:relative"><span style="font-size:40px">${w.emo}</span><div><b style="font-size:17px">${w.n}</b><small style="display:block;opacity:.92">${w.ket} · ${escP(d.jenjang)}</small></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;position:relative">${[[angkaP(x.n), "Soal latihan"], [rk.n ? akPersen(rk.b, rk.n) + "%" : "-", "Jawaban benar"], [angkaP(rk.m || 0), "Kali berlatih"]].map(([v, t]) => `<div style="background:rgba(255,255,255,.2);border-radius:14px;padding:8px 4px;text-align:center"><b style="display:block;font-size:18px">${v}</b><small style="font-size:10.5px;opacity:.92">${t}</small></div>`).join("")}</div>
      ${hm != null ? `<p style="margin:10px 0 0;font-size:12.5px;font-weight:800;position:relative">⏳ ${hm ? hm + " hari lagi menuju TKA" : "TKA hari ini, semangat!"}</p>` : ""}</div>
    ${k === "arab" ? `<button class="kartu kaca pegas masuk" onclick="bukaOba()" style="width:100%;border:0;margin-top:10px;display:flex;gap:12px;align-items:center;text-align:left">${icP(D.medali, 2, 46, 16, 22)}<span style="flex:1"><b style="color:var(--tx);font-size:14px">Olimpiade Bahasa Arab (OBA)</b><small style="display:block;color:#5a5474">Tantangan harian, kilat, tryout OBA, Fahmul Masmu', Hiwar</small></span>${svgP("M9 18l6-6-6-6", 20)}</button>` : ""}
    ${htmlPaket ? `<p class="judul-bag" style="margin:14px 2px 8px">Tryout dari Ustadz</p>${htmlPaket}` : ""}
    ${k === "mtk" ? akHtmlOlim() : ""}
    <p class="judul-bag" style="margin:14px 2px 8px">${k === "mtk" ? "Latihan Matematika" : "Latihan"}</p>
    ${x.n ? `<div class="grid2" style="margin-bottom:10px">
      <button class="kaca pegas" onclick="akMulai('${k}','campur','','')" style="border:0;border-radius:18px;padding:12px;text-align:left">${icP(D.bintang, 3, 40, 14, 19)}<b style="display:block;margin-top:8px;color:var(--tx);font-size:13.5px">Tantangan Harian</b><small style="color:#5a5474;font-size:11.5px">${d.rekap.harian ? "Sudah hari ini · poin setengah" : "10 soal campur, jaga streak 🔥"}</small></button>
      <button class="kaca pegas" ${salah ? `onclick="akMulai('${k}','ulang','','')"` : "disabled"} style="border:0;border-radius:18px;padding:12px;text-align:left;${salah ? "" : "opacity:.5"}">${icP(D.ulang, 2, 40, 14, 19)}<b style="display:block;margin-top:8px;color:var(--tx);font-size:13.5px">Ulang Soal Salah</b><small style="color:#5a5474;font-size:11.5px">${salah ? salah + " soal menunggu" : "Belum ada soal salah"}</small></button></div>
      ${htmlMapel}${gaya ? `<div style="margin-top:2px">${gaya}</div>` : ""}`
      : kosongP(D.topi, "Soal Sedang Disiapkan", "Ustadz sedang mengisi Bank Soal " + w.n + " untuk jenjangmu.")}
    ${bahan.length ? `<p class="judul-bag" style="margin:14px 2px 8px">Bahan Belajar</p><div class="kartu kaca" style="padding:6px 12px">${bahan.map((b) => `<a href="${escP(b.u)}" target="_blank" rel="noopener" style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.05);text-decoration:none"><span style="font-size:20px">📚</span><b style="flex:1;color:var(--tx);font-size:13px">${escP(b.j)}</b>${svgP("M9 18l6-6-6-6", 16)}</a>`).join("")}</div>` : ""}
    <div class="grid2" style="margin-top:12px"><button class="tombol garis" style="color:var(--dk)" onclick="akHub()">${svgP(D.kiri, 16)} Semua Pelajaran</button><button class="tombol garis" style="color:var(--dk)" onclick="akInfo('${k === "mtk" ? "mtk" : "tka"}')">${svgP(D.lampu, 16)} ${k === "mtk" ? "Tentang Olimpiade" : "Tentang TKA"}</button></div>`, "akHub()");
}
// peta jalan Olimpiade Matematika: 4 level × pilar, level berikutnya terbuka setelah lulus ujian naik level
function akHtmlOlim() {
  const d = AK.d, ol = d.rekap.ol || {}, mat = d.materi || {}, ada = Object.keys(d.ol || {}).length || Object.keys(mat).length;
  if (!ada) return `<p class="judul-bag" style="margin:14px 2px 8px">🧠 Olimpiade Matematika</p><div class="kartu kaca" style="padding:12px;font-size:12.5px;color:#5a5474;text-align:center">Peta level Olimpiade (Fundamental → Olympiad Mastery) akan terbuka setelah ustadz mengisi soal olimpiade.</div>`;
  return `<p class="judul-bag" style="margin:14px 2px 8px">🧠 Olimpiade Matematika</p>` + [1, 2, 3, 4].map((v) => {
    const L = d.level[v], mt = mat[v], pilar = d.ol[v] || {}, n = mt ? mt.topik.length : Object.values(pilar).reduce((a, b) => a + b, 0), lulus = ol[v], terbuka = v === 1 || !!ol[v - 1], hariIni = d.rekap.naikHari === v;
    const warna = ["#818cf8,#4338ca", "#34d399,#047857", "#fbbf24,#c2410c", "#f472b6,#be185d"][v - 1];
    return `<div class="ak-lv kaca masuk${terbuka ? "" : " kunci"}" style="animation-delay:${v * 50}ms;${lulus ? "box-shadow:0 0 0 3px #22c55e" : ""}"><div style="display:flex;gap:10px;align-items:center"><span class="no" style="background:linear-gradient(150deg,${warna})">${lulus ? "✓" : v}</span><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:14px">Level ${v} · ${L[0]}</b><small style="color:#5a5474">${terbuka ? `${mt ? n + " materi · soal selalu baru" : angkaP(n) + " soal"} · lulus ≥ ${L[2]}${lulus ? ` · nilaimu ${lulus.n}` : ""}` : "🔒 Lulus level " + (v - 1) + " dulu"}</small></span></div>
      ${terbuka && n ? `<div style="margin-top:9px">${mt ? akHtmlMateri(mt, v) : Object.entries(pilar).map(([t, c]) => `<button class="ak-chip pegas" onclick="akMulai('mtk','olim','',this.dataset.t,${v})" data-t="${escP(t)}">${escP(t)} <small style="color:#5a5474">${c}</small></button>`).join("")}</div>
      <div style="display:flex;gap:8px;margin-top:4px"><button class="tombol garis" style="flex:1;padding:10px;font-size:12.5px;color:var(--dk)" onclick="akMulai('mtk','olim','','',${v})">Latihan Campur</button><button class="tombol" style="flex:1;padding:10px;font-size:12.5px;${hariIni ? "opacity:.6" : ""}" onclick="akNaik(${v})">${lulus ? "Ulangi Ujian" : "Ujian Naik Level"}</button></div>` : terbuka ? `<small style="display:block;margin-top:6px;color:#5a5474">Soal level ini sedang disiapkan ustadz.</small>` : ""}</div>`;
  }).join("");
}

// daftar materi level yang soalnya dibuat dari pola: modul → pertemuan, dengan tanda sudah berapa soal dikerjakan
function akHtmlMateri(mt, lv) {
  const per = mt.topik.length / mt.modul.length, tp = AK.d.rekap.tp || {};
  return mt.modul.map((m, i) => {
    const isi = mt.topik.slice(i * per, (i + 1) * per), sudah = isi.filter((_, j) => mt.n[i * per + j] >= 10).length;
    return `<details class="kaca" style="border-radius:14px;padding:9px 11px;margin-bottom:7px"><summary style="cursor:pointer;display:flex;gap:9px;align-items:center;list-style:none"><span class="ic${(i % 4) + 1}" style="flex:0 0 28px;height:28px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:900;font-size:13px">${i + 1}</span><b style="flex:1;min-width:0;color:var(--tx);font-size:13px">${escP(m)}</b><small style="color:${sudah === per ? "#16a34a" : "#5a5474"};font-weight:800">${sudah === per ? "✓ " : ""}${sudah}/${per}</small>${svgP("M6 9l6 6 6-6", 15)}</summary>
      <div style="margin-top:9px">${isi.map((t, j) => { const n = mt.n[i * per + j], a = tp["mtk|mtk|" + t], p = a && a.n ? akPersen(a.b, a.n) : null; return `<button class="ak-chip pegas" onclick="akMulai('mtk','olim','',this.dataset.t,${lv})" data-t="${escP(t)}">${n >= 10 ? "✅ " : ""}${escP(t)}${p != null ? `<small style="color:${p >= 75 ? "#16a34a" : "#dc2626"}">${p}%</small>` : ""}</button>`; }).join("")}</div></details>`;
  }).join("");
}

// ════════════ MODE BELAJAR (latihan, pembahasan langsung) ════════════
async function akMulai(k, mode, m, t, lv) {
  tutupLembar();
  try {
    const q = { k, m: mode }; if (m) q.s = m; if (t) q.t = t; if (lv) q.lv = lv; if (mode === "ulang") q.ids = akSalah(k).slice(0, 40).join(",");
    const d = await api("akdSoal", q);
    AK.lt = { k, mode, m: m || "", t: t || "", lv: lv || 0, soal: d.soal, i: 0, b: 0, n: 0, jawab: [], mulai: Date.now(), sel: null, cek: false };
  } catch (e) { return toastP(e.message); }
  G.mode = "akdLatih"; pasangPenjaga(); akTampilLatih();
}
function akJudulLatih() { const lt = AK.lt, w = AK_K[lt.k]; return `${w.n.toUpperCase()} · ${(AK_MODE[lt.mode] || "").toUpperCase()}${lt.t ? " · " + escP(lt.t).toUpperCase() : lt.m && AK.d.mapelNama[lt.m] ? " · " + AK.d.mapelNama[lt.m].toUpperCase() : ""}${lt.lv ? " · LEVEL " + lt.lv : ""}`; }
function akTampilLatih() {
  const lt = AK.lt, s = lt.soal[lt.i]; if (!s) return akLatihSelesai(false);
  if (!G.aktif) return;
  lt.cek = false; lt.sel = s.jenis === "mcma" ? [] : s.jenis === "bs" ? s.opsi.map(() => null) : s.jenis === "isian" ? "" : null;
  kerangkaGame(`Soal ${lt.i + 1} dari ${lt.soal.length}`, akJudulLatih(), `<div class="kartu kaca masuk" style="--akh:${AK.huruf}">
      <div style="display:flex;gap:4px;margin-bottom:10px">${lt.soal.map((_, n) => `<i style="flex:1;height:6px;border-radius:6px;background:${n < lt.i ? (lt.jawab[n] && lt.jawab[n].ok ? "#22c55e" : "#f43f5e") : n === lt.i ? "var(--c1b)" : "rgba(0,0,0,.08)"}"></i>`).join("")}</div>
      <small style="color:var(--c2b);font-weight:800">${escP(AK.d.mapelNama[s.mapel] || "")}${s.topik ? " · " + escP(s.topik) : ""}${s.jenis !== "pg" ? " · " + { mcma: "Pilih semua jawaban benar", bs: "Benar atau salah?", isian: "Tulis jawabanmu" }[s.jenis] : ""}</small>
      <div style="margin-top:8px">${akTeks(s.teks)}</div>
      <p style="margin:0;font-size:calc(16px * var(--akh,1));color:var(--tx);line-height:1.6;white-space:pre-line;font-weight:700" dir="auto">${s.gambar ? s.gambar + " " : ""}${escP(s.tanya)}</p></div>
    <div id="ak-jawab" style="--akh:${AK.huruf};margin-top:10px">${akHtmlJawab(s, lt.sel, false)}</div>
    <div id="ak-bawah" style="margin-top:12px">${s.jenis === "pg" ? "" : `<button class="tombol lebar" onclick="akPeriksa()">${svgP(D.ceklis, 16)} Periksa Jawaban</button>`}</div>`, "tanyaKeluar()");
}
// tombol − dan / untuk isian: papan angka di sebagian HP (iPhone) tidak punya keduanya
const akTombolTanda = (aksi) => `<div style="display:flex;gap:8px;justify-content:center;margin-top:9px">${[["-", "− minus"], ["/", "/ per"]].map(([t, n]) => `<button type="button" class="ak-tanda pegas" onpointerdown="event.preventDefault()" onclick="akTanda('${t}','${aksi}')">${n}</button>`).join("")}${window.RUMUS ? RUMUS.tombol("ak-isian") : ""}</div>`;
function akTanda(t, aksi) {
  const el = $p("ak-isian"); if (!el || el.disabled) return; let v = el.value;
  if (t === "-") v = v.startsWith("-") ? v.slice(1) : "-" + v; else if (v && !v.includes("/")) v += "/";
  el.value = v; window[aksi](v); el.focus(); try { el.setSelectionRange(v.length, v.length); } catch (e) { /* abaikan */ }
}
// area jawaban sesuai jenis soal. hasil (opsional) = { j, kunci } untuk menandai benar/salah
function akHtmlJawab(s, j, kunci, aksi = "akPilih") {
  const ada = kunci !== false && kunci != null;
  if (s.jenis === "isian") return `<div data-rumus-lingkup><input class="ak-isian" id="ak-isian" inputmode="${s.huruf ? "text" : "decimal"}" autocomplete="off" maxlength="60" data-rumus="isi" placeholder="Jawaban…" value="${escP(j || "")}" ${ada ? "disabled" : ""} oninput="${aksi}(this.value)">${ada ? "" : akTombolTanda(aksi)}${ada ? `<p style="margin:8px 0 0;text-align:center;font-weight:800;color:${akCocok({ ...s, kunci }, j) ? "#16a34a" : "#dc2626"}">${akCocok({ ...s, kunci }, j) ? "✓ Benar" : "Jawaban benar: " + escP(akKunciRapi(kunci))}</p>` : ""}</div>`;
  if (s.jenis === "bs") return s.opsi.map((o, n) => { const x = (j || [])[n], k = ada ? kunci[n] : null; return `<div class="ak-bs kaca${ada ? (x === k ? " benar" : " salah") : ""}"><p dir="auto">${escP(o)}</p><button class="${x === 1 ? "on-b" : ""}" ${ada ? "disabled" : `onclick="${aksi}([${n},1])"`}>Benar</button><button class="${x === 0 ? "on-s" : ""}" ${ada ? "disabled" : `onclick="${aksi}([${n},0])"`}>Salah</button></div>${ada && x !== k ? `<small style="display:block;margin:-4px 0 8px 12px;color:#dc2626;font-weight:800">Seharusnya: ${k ? "Benar" : "Salah"}</small>` : ""}`; }).join("");
  const multi = s.jenis === "mcma";
  return `<div style="display:flex;flex-direction:column;gap:9px">${s.opsi.map((o, n) => {
    const pilih = multi ? (j || []).includes(n) : j === n, benar = ada && (multi ? kunci.includes(n) : kunci === n);
    const kelas = ada ? (benar ? " benar" : pilih ? " salah" : "") : pilih ? " dipilih" : "";
    return `<button class="ak-op kaca${kelas}" ${ada ? "disabled" : `onclick="${aksi}(${n})"`}>${multi ? `<span class="ak-cek">${pilih ? "✓" : ""}</span>` : `<span class="huruf ic${(n % 4) + 1}">${AK_HURUF[n]}</span>`}<span class="${_akAr(o) ? "quran" : ""}" dir="auto" style="flex:1;text-align:${_akAr(o) ? "right" : "left"};${_akAr(o) ? "font-size:calc(22px * var(--akh,1))" : ""}">${escP(o)}</span>${ada && benar ? "✅" : ada && pilih ? "❌" : ""}</button>`;
  }).join("")}</div>`;
}
function akUbahJawab(s, sel, v) { // nilai baru jawaban dari ketukan
  if (s.jenis === "mcma") { const a = new Set(sel || []); a.has(v) ? a.delete(v) : a.add(v); return [...a].sort((x, y) => x - y); }
  if (s.jenis === "bs") { const a = [...(sel || s.opsi.map(() => null))]; a[v[0]] = a[v[0]] === v[1] ? null : v[1]; return a; }
  return v;
}
function akPilih(v) {
  const lt = AK.lt; if (!lt || lt.cek) return; const s = lt.soal[lt.i];
  lt.sel = akUbahJawab(s, lt.sel, v); getar(10);
  if (s.jenis === "pg") return akPeriksa();
  if (s.jenis !== "isian") $p("ak-jawab").innerHTML = akHtmlJawab(s, lt.sel, false);
}
function akPeriksa() {
  const lt = AK.lt; if (!lt || lt.cek) return; const s = lt.soal[lt.i];
  if (!akTerjawab(s, lt.sel)) return toastP(s.jenis === "bs" ? "Tentukan benar/salah semua pernyataan dulu" : s.jenis === "isian" ? "Tulis jawabanmu dulu" : "Pilih jawaban dulu");
  lt.cek = true; const ok = akCocok(s, lt.sel); lt.n++; if (ok) lt.b++;
  lt.jawab.push({ s, j: lt.sel, ok }); akCatatSalah(lt.k, s.id, !ok);
  getar(ok ? 20 : [60, 40, 60]);
  $p("ak-jawab").innerHTML = akHtmlJawab(s, lt.sel, s.kunci);
  const akhir = lt.i >= lt.soal.length - 1;
  $p("ak-bawah").innerHTML = `<div class="kartu masuk letup" style="padding:12px;text-align:center;background:${ok ? "linear-gradient(150deg,#d9fbe6,#a7f3c8)" : "linear-gradient(150deg,#ffe1e6,#fecdd3)"}"><b style="font-size:16px;color:${ok ? "#166534" : "#9f1239"}">${ok ? ["Mumtaz! Benar 🎉", "Hebat, tepat sekali!", "Benar! Lanjutkan 💪"][lt.n % 3] : s.bahas ? "Belum tepat, ayo pahami pembahasannya" : "Belum tepat, perhatikan jawaban yang benar"}</b>${!ok && s.jenis === "pg" ? `<small style="display:block;color:#9f1239;margin-top:2px">Jawaban benar: ${AK_HURUF[s.kunci]}</small>` : ""}</div>
    ${s.bahas ? `<div class="ak-bahas masuk" dir="auto"><b>💡 Pembahasan</b><br>${escP(s.bahas)}</div>` : ""}
    <button class="tombol lebar" style="margin-top:10px" onclick="akLanjut()">${akhir ? "Lihat Hasil" : "Soal Berikutnya"} ${svgP("M9 18l6-6-6-6", 16)}</button>`;
  if (ok && typeof konfeti === "function" && lt.b % 5 === 0) konfeti(50);
}
function akLanjut() { const lt = AK.lt; if (!lt) return; lt.i++; if (lt.i >= lt.soal.length) return akLatihSelesai(false); akTampilLatih(); }
async function akLatihSelesai(gugur) {
  const lt = AK.lt; if (!lt || lt.selesai) return; lt.selesai = true;
  lepasPenjaga(); tutupLembar(); G.mode = "harian";
  const d = Math.max(1, Math.round((Date.now() - lt.mulai) / 1000)), judul = akJudulLatih();
  kerangkaGame("Hasil Latihan", judul, `<div class="kartu kaca" style="text-align:center;padding:24px">Menghitung poin…</div>`);
  let r = null, galat = "";
  if (lt.n > 0 && !gugur) {
    const tp = {}; lt.jawab.forEach(({ s, ok }) => { const key = s.mapel + "|" + s.topik; tp[key] = tp[key] || { b: 0, n: 0 }; tp[key].n++; if (ok) tp[key].b++; });
    try { r = await kirim("akdLatih", { kartu: lt.k, mode: lt.mode, n: lt.n, b: lt.b, d: Math.max(d, lt.n * 2), tp, ...(lt.mode === "olim" ? { ids: lt.jawab.map((x) => x.s.id) } : {}) }); } catch (e) { galat = e.message; }
  }
  const persen = akPersen(lt.b, lt.n), hebat = !gugur && lt.n >= 5 && persen >= 80;
  kerangkaGame("Hasil Latihan", judul, `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(gugur ? D.bug : hebat ? D.piala : D.medali, gugur ? 2 : 3, 70, 24, 30)}
      <h3 style="margin:14px 0 4px;color:var(--tx)">${gugur ? "Latihan Dihentikan" : `${lt.b} dari ${lt.n} Benar`}</h3>
      <p style="margin:0;color:#5a5474;font-size:13px">${gugur ? "Kamu keluar aplikasi 2 kali." : hebat ? "Mumtaz! Pertahankan semangatmu." : persen >= 60 ? "Jayyid! Sedikit lagi menuju mumtaz." : "Terus berlatih, ulangi soal yang salah ya."}</p>
      ${r ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px">${[["+" + angkaP(r.poin), "Poin"], [angkaP(r.total), "Total poin"], [r.streak, "Hari beruntun"]].map(([v, t], i) => `<div class="ic${i + 1}" style="border-radius:14px;padding:9px 4px;color:#fff"><b style="display:block;font-size:18px">${v}</b><small style="font-size:10.5px">${t}</small></div>`).join("")}</div>${r.harianBaru ? `<p style="margin:10px 0 0;font-size:12.5px;color:var(--c2b);font-weight:800">Tantangan harian selesai! 🔥</p>` : ""}` : galat ? `<p style="margin:10px 0 0;font-size:12.5px;color:#dc2626">Poin belum tersimpan: ${escP(galat)}</p>` : ""}</div>
    ${lt.jawab.filter((x) => !x.ok).length ? `<p class="judul-bag" style="margin:12px 2px 8px">Soal yang Perlu Diulang</p>${lt.jawab.filter((x) => !x.ok).map(({ s, j }) => `<div class="kartu kaca" style="padding:12px;border-left:4px solid #f43f5e;margin-bottom:8px"><p style="margin:0;font-size:13px;color:var(--tx);white-space:pre-line" dir="auto">${escP(s.tanya)}</p><small style="display:block;color:#dc2626;margin-top:4px">Jawabanmu: ${escP(akJawabTeks(s, j))}</small><small style="display:block;color:#16a34a">Jawaban benar: ${escP(akKunciTeks(s))}</small></div>`).join("")}` : ""}
    <div class="grid2" style="margin-top:10px"><button class="tombol garis" style="color:var(--dk)" onclick="bukaAkademik('${lt.k}')">Kembali</button><button class="tombol" onclick="akMulai('${lt.k}','${lt.mode}','${lt.m}',this.dataset.t,${lt.lv || 0})" data-t="${escP(lt.t)}">Latihan Lagi</button></div>`, `bukaAkademik('${lt.k}')`);
  if (hebat) konfeti(140);
}

// ════════════ TRYOUT & UJIAN NAIK LEVEL (tampilan mirip aplikasi ujian TKA) ════════════
function akInfoPaket(pid) {
  const p = ((AK.d && AK.d.paket) || []).find((x) => x.pid === pid); if (!p) return;
  lembar("Tryout " + (AK_K[p.kartu] || AK_K.tka).n, `<div style="text-align:center"><div style="font-size:52px">${(AK_K[p.kartu] || AK_K.tka).emo}</div><h3 style="margin:8px 0 2px;color:var(--tx)">${escP(p.judul)}</h3><p style="margin:0;color:#5a5474;font-size:13px">${p.n} soal · ${p.menit} menit${p.olv ? " · Olimpiade Level " + p.olv : ""}</p></div>
    <div class="kartu kaca" style="padding:12px;margin-top:12px;font-size:12.5px;color:var(--tx);line-height:1.8">⏱️ Waktu mulai berjalan saat kamu menekan Mulai, dan <b>tetap berjalan</b> walau aplikasi ditutup.<br>🟨 Tandai <b>Ragu-ragu</b> pada soal yang ingin diperiksa lagi, lalu buka <b>Daftar Soal</b>.<br>📵 Keluar aplikasi <b>5 kali</b> = dihentikan, nilai 0.<br>✍️ Hanya bisa dikerjakan <b>satu kali</b>.</div>
    <p style="margin:12px 0;font-size:12px;color:#5a5474;text-align:center">${p.mulai ? "Kamu sudah mulai sebelumnya, lanjutkan sekarang." : "Pastikan internet stabil dan baterai cukup."}</p>
    <button class="tombol lebar" onclick="tutupLembar();akMulaiPaket('${pid}')">${p.mulai ? "Lanjutkan" : "Mulai, Bismillah"}</button>`);
}
async function akMulaiPaket(pid) {
  let d; try { d = await api("akdPaket", { p: pid }); } catch (e) { return toastP(e.message); }
  AK.pk = { pid, judul: d.judul, kartu: d.kartu, soal: d.soal, akhir: Date.now() + d.sisa, i: 0, jawab: lsP.get(_akLs("j:" + pid), {}) || {}, ragu: lsP.get(_akLs("r:" + pid), {}) || {} };
  G.mode = "akdPaket"; pasangPenjaga(); G.keluar = +lsP.get(_akLs("k:" + pid), 0) || 0;
  clearInterval(AK.t); AK.t = setInterval(akDetak, 1000);
  if (d.sisa <= 0) return akKirimPaket(false);
  akTampilPaket();
}
async function akNaik(lv) {
  const L = AK.d.level[lv];
  lembar("Ujian Naik Level " + lv, `<div style="text-align:center"><div style="font-size:52px">🧠</div><h3 style="margin:8px 0 2px;color:var(--tx)">Level ${lv} · ${L[0]}</h3><p style="margin:0;color:#5a5474;font-size:13px">Lulus bila nilai ≥ ${L[2]}</p></div>
    <div class="kartu kaca" style="padding:12px;margin-top:12px;font-size:12.5px;color:var(--tx);line-height:1.8">📝 Soal diambil dari level ini, dinilai di server.<br>📅 Hanya bisa dicoba <b>sekali sehari</b> per level.<br>📵 Keluar aplikasi 5 kali = dihentikan.<br>🏅 Lulus pertama kali: +${100 * lv} poin & level berikutnya terbuka.</div>
    <button class="tombol lebar" style="margin-top:12px" onclick="tutupLembar();akMulaiNaik(${lv})">Mulai Ujian</button>`);
}
async function akMulaiNaik(lv) {
  let d; try { d = await api("akdNaik", { lv }); } catch (e) { return toastP(e.message); }
  AK.pk = { naik: lv, pid: "naik" + lv, judul: "Ujian Naik Level " + lv + " · " + d.nama, kartu: "mtk", soal: d.soal, akhir: Date.now() + d.menit * 60e3, i: 0, jawab: {}, ragu: {} };
  G.mode = "akdPaket"; pasangPenjaga();
  clearInterval(AK.t); AK.t = setInterval(akDetak, 1000);
  akTampilPaket();
}
function akDetak() {
  const pk = AK.pk; if (!pk) return clearInterval(AK.t);
  const sisa = pk.akhir - Date.now(), el = $p("ak-sisa");
  if (el) { el.textContent = akMenit(sisa); el.parentElement.style.background = sisa < 5 * 60e3 ? "linear-gradient(150deg,#fb7185,#e11d48)" : "linear-gradient(150deg,var(--c3a),var(--c3b))"; }
  if (sisa <= 0) { clearInterval(AK.t); toastP("Waktu habis, jawaban dikirim"); akKirimPaket(false); }
}
function akTampilPaket() {
  const pk = AK.pk; if (!pk) return; const s = pk.soal[pk.i], j = pk.jawab[s.id], akhir = pk.i === pk.soal.length - 1;
  const terjawab = pk.soal.filter((v) => akTerjawab(v, pk.jawab[v.id])).length, ragu = !!pk.ragu[s.id];
  const mapelBaru = pk.i === 0 || pk.soal[pk.i - 1].mapel !== s.mapel;
  kerangkaGame(`Soal No. ${pk.i + 1}`, `${pk.naik ? "UJIAN NAIK LEVEL" : "TRYOUT"} · ${escP(pk.judul).toUpperCase()}`, `<div class="kartu kaca masuk" style="--akh:${AK.huruf}">
      <div class="ak-cbt-atas"><span class="chip" style="background:linear-gradient(150deg,var(--c3a),var(--c3b))">${svgP(D.jam, 13)} <span id="ak-sisa">${akMenit(pk.akhir - Date.now())}</span></span>
        <button class="chip pegas" style="border:0;background:linear-gradient(150deg,var(--c1a),var(--c1b))" onclick="akPeta()">${svgP("M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z", 13)} ${terjawab}/${pk.soal.length}</button>
        <span style="flex:1"></span><button class="ak-chip pegas" style="margin:0" onclick="akHuruf(-1)">A−</button><button class="ak-chip pegas" style="margin:0" onclick="akHuruf(1)">A+</button></div>
      <div class="ak-bar" style="margin:10px 0"><i style="width:${(terjawab / pk.soal.length) * 100}%;background:linear-gradient(90deg,var(--c1a),var(--c1b))"></i></div>
      ${AK.d && AK.d.mapelNama[s.mapel] ? `<small style="color:var(--c2b);font-weight:800">${mapelBaru ? "📘 " : ""}${escP(AK.d.mapelNama[s.mapel])}${s.jenis !== "pg" ? " · " + { mcma: "Pilih semua jawaban benar", bs: "Tentukan benar/salah tiap pernyataan", isian: "Tulis jawabanmu" }[s.jenis] : ""}</small>` : ""}
      <div style="margin-top:8px">${akTeks(s.teks)}</div>
      <p style="margin:0;font-size:calc(16px * var(--akh,1));color:var(--tx);line-height:1.6;white-space:pre-line;font-weight:700" dir="auto">${s.gambar ? s.gambar + " " : ""}${escP(s.tanya)}</p></div>
    <div id="ak-jawab" style="--akh:${AK.huruf};margin-top:10px">${akHtmlJawab(s, j, false, "akPilihPaket")}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px"><button class="tombol garis" style="padding:12px 6px;color:var(--dk)" ${pk.i ? "" : "disabled"} onclick="akPindah(-1)">${svgP(D.kiri, 16)} Sebelum</button>
      <button class="ak-ragu pegas${ragu ? " on" : ""}" onclick="akRagu()">${ragu ? "🟨 Ragu" : "Ragu-ragu"}</button>
      ${akhir ? `<button class="tombol" style="padding:12px 6px" onclick="akKonfirmasiKirim()">${svgP(D.ceklis, 16)} Selesai</button>` : `<button class="tombol" style="padding:12px 6px" onclick="akPindah(1)">Lanjut ${svgP("M9 18l6-6-6-6", 16)}</button>`}</div>
    ${akhir ? "" : `<button class="tombol garis lebar" style="margin-top:8px;color:var(--dk)" onclick="akKonfirmasiKirim()">${svgP(D.ceklis, 16)} Kirim Jawaban</button>`}`, "tanyaKeluar()");
}
function akSimpanLs() { const pk = AK.pk; if (!pk || pk.naik) return; lsP.set(_akLs("j:" + pk.pid), pk.jawab); lsP.set(_akLs("r:" + pk.pid), pk.ragu); }
function akPilihPaket(v) {
  const pk = AK.pk, s = pk.soal[pk.i]; pk.jawab[s.id] = akUbahJawab(s, pk.jawab[s.id], v); akSimpanLs();
  if (s.jenis === "isian") return;
  getar(10); $p("ak-jawab").innerHTML = akHtmlJawab(s, pk.jawab[s.id], false, "akPilihPaket");
}
function akRagu() { const pk = AK.pk, s = pk.soal[pk.i]; pk.ragu[s.id] = !pk.ragu[s.id]; if (!pk.ragu[s.id]) delete pk.ragu[s.id]; akSimpanLs(); akTampilPaket(); }
function akHuruf(a) { AK.huruf = Math.max(0.9, Math.min(1.45, Math.round((AK.huruf + a * 0.15) * 100) / 100)); lsP.set("ps:akd:huruf", AK.huruf); document.querySelectorAll("[style*='--akh']").forEach((el) => el.style.setProperty("--akh", AK.huruf)); }
function akPindah(a) { const pk = AK.pk; pk.i = Math.max(0, Math.min(pk.soal.length - 1, pk.i + a)); akTampilPaket(); }
function akPeta() {
  const pk = AK.pk;
  lembar("Daftar Soal", `<div class="ak-peta">${pk.soal.map((s, n) => { const isi = akTerjawab(s, pk.jawab[s.id]), rg = pk.ragu[s.id]; return `<button class="pegas${rg ? " ragu" : isi ? " isi" : ""}${n === pk.i ? " kini" : ""}" onclick="tutupLembar();AK.pk.i=${n};akTampilPaket()">${n + 1}</button>`; }).join("")}</div>
    <div class="ak-lgd"><span><i style="background:#10b981"></i>Sudah dijawab</span><span><i style="background:#eab308"></i>Ragu-ragu</span><span><i style="background:#fff;box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.2)"></i>Belum dijawab</span></div>`);
}
function akKonfirmasiKirim() {
  const pk = AK.pk, isi = pk.soal.filter((v) => akTerjawab(v, pk.jawab[v.id])).length, kosong = pk.soal.length - isi, ragu = Object.keys(pk.ragu).length;
  lembar("Kirim Jawaban?", `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center">${[[isi, "Dijawab", "#059669"], [ragu, "Ragu-ragu", "#ca8a04"], [kosong, "Kosong", "#dc2626"]].map(([v, t, c]) => `<div class="kaca" style="border-radius:16px;padding:10px 4px"><b style="display:block;font-size:22px;color:${c}">${v}</b><small style="color:#5a5474">${t}</small></div>`).join("")}</div>
    <p style="margin:12px 0 14px;font-size:13px;color:#5a5474;text-align:center">${kosong || ragu ? "Periksa lagi soal yang kosong atau ragu-ragu sebelum mengirim. " : ""}Setelah dikirim, jawaban tidak bisa diubah.</p>
    <div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar();${kosong || ragu ? "akPeta()" : ""}">Periksa Lagi</button><button class="tombol" style="flex:1" onclick="tutupLembar();akKirimPaket(false)">Kirim</button></div>`);
}
function akTinggalkan() { clearInterval(AK.t); lepasPenjaga(); G.mode = "harian"; const k = AK.pk && AK.pk.kartu; AK.pk = null; bukaAkademik(k); }
async function akKirimPaket(gugur) {
  const pk = AK.pk; if (!pk || pk.kirim) return; pk.kirim = true;
  clearInterval(AK.t); lepasPenjaga(); tutupLembar(); G.mode = "harian";
  const judul = pk.naik ? "Hasil Ujian Naik Level" : "Hasil Tryout", kembali = `bukaAkademik('${pk.kartu}')`;
  kerangkaGame(judul, escP(pk.judul).toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:24px">Mengirim & menilai jawaban…</div>`);
  try {
    const r = await kirim(pk.naik ? "akdNaik" : "akdKirim", pk.naik ? { lv: pk.naik, jawab: pk.jawab, gugur } : { p: pk.pid, jawab: pk.jawab, k: G.keluar, gugur });
    if (!pk.naik) { ["j:", "r:", "k:"].forEach((x) => lsP.set(_akLs(x + pk.pid), null)); }
    const lulus = pk.naik ? r.lulus : r.nilai >= 75, peta = Object.fromEntries((r.rinci || []).map((h) => [h.id, h]));
    const pm = Object.entries(r.permapel || {});
    kerangkaGame(judul, escP(pk.judul).toUpperCase(), `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(gugur ? D.bug : lulus ? D.piala : D.medali, gugur ? 2 : lulus ? 3 : 1, 70, 24, 30)}
        <p style="margin:12px 0 0;font-size:12px;font-weight:800;color:#5a5474;letter-spacing:1px">NILAI</p><div class="letup" style="font-size:56px;font-weight:900;line-height:1.1;color:${lulus ? "#16a34a" : r.nilai >= 50 ? "#d97706" : "#dc2626"}">${r.nilai}</div>
        <p style="margin:4px 0 0;color:var(--tx);font-weight:800">${gugur ? "Dihentikan: keluar aplikasi 5 kali" : `${r.b} dari ${r.n} soal benar`}</p>
        ${pk.naik ? `<span class="chip" style="margin-top:10px;background:${lulus ? "linear-gradient(150deg,#34d399,#059669)" : "linear-gradient(150deg,#fb923c,#ea580c)"}">${lulus ? `Lulus Level ${pk.naik}!${r.poin ? " +" + r.poin + " poin" : ""}` : `Belum mencapai ${r.batas}. Berlatih lagi, coba besok!`}</span>` : ""}
        ${pm.length > 1 ? `<div style="margin-top:14px;text-align:left">${pm.map(([m, v]) => `<div style="margin-top:8px"><small style="display:flex;justify-content:space-between;color:var(--tx);font-weight:800"><span>${escP((AK.d && AK.d.mapelNama[m]) || m)}</span><span>${v.b}/${v.n}</span></small><div class="ak-bar" style="margin-top:4px"><i style="width:${akPersen(v.b, v.n)}%;background:${akGrad(pk.kartu)}"></i></div></div>`).join("")}</div>` : ""}</div>
      ${r.rinci ? `<p class="judul-bag" style="margin:12px 2px 8px">Pembahasan</p>${pk.soal.map((s, k) => { const h = peta[s.id] || {}; return `<div class="kartu kaca" style="padding:12px;margin-bottom:8px;border-left:4px solid ${h.benar ? "#22c55e" : "#f43f5e"}"><small style="font-weight:800;color:${h.benar ? "#16a34a" : "#dc2626"}">${k + 1}. ${h.benar ? "Benar" : akTerjawab(s, h.j) ? "Belum tepat" : "Tidak dijawab"}</small><p style="margin:4px 0;font-size:13px;color:var(--tx);white-space:pre-line" dir="auto">${escP(s.tanya)}</p>${!h.benar ? `<small style="display:block;color:#dc2626">Jawabanmu: ${escP(akJawabTeks(s, h.j))}</small>` : ""}<small style="display:block;color:#16a34a">Jawaban benar: ${escP(akKunciTeks({ ...s, kunci: h.kunci }))}</small>${h.bahas ? `<div class="ak-bahas" dir="auto">${escP(h.bahas)}</div>` : ""}</div>`; }).join("")}` : ""}
      <button class="tombol lebar" style="margin-top:10px" onclick="${kembali}">Kembali</button>`, kembali);
    if (lulus && !gugur) konfeti(160);
  } catch (e) {
    pk.kirim = false; AK.pk = pk;
    kerangkaGame(judul, "AKADEMIK", `<div class="kartu kaca" style="text-align:center;padding:20px">${icP(D.bug, 2, 56, 19, 25)}<p style="color:var(--tx);font-weight:800">Jawaban belum terkirim</p><p style="font-size:13px;color:#5a5474">${escP(e.message)}<br>Jawabanmu masih tersimpan di HP ini.</p></div><button class="tombol lebar" onclick="akKirimPaket(${gugur})">Coba Kirim Lagi</button>`);
    return;
  }
  AK.pk = null;
}
