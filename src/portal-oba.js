// ============================================================
//  PORTAL SANTRI — OBA (Olimpiade Bahasa Arab) · 25 Des 2026
//  Soal dari Bank Soal Satu Pintu guru (src/bank-soal.js → functions/_bank.js). Server: functions/_oba.js.
//  • Latihan gaya murojaah: ⭐ Tantangan Harian · ⚡ Kilat 60 detik · 🎯 Per Topik · 🔁 Ulang Soal Salah
//    (benar/salah tidak diberitahukan saat menjawab; kunci & pembahasan semua soal tampil di akhir, seperti murojaah tahfizh)
//  • Tryout & Ujian dari guru: format juknis OBA (50/75/100 soal), waktu berjalan di server, dinilai di server,
//    keluar aplikasi 5 kali = dihentikan (juknis: tanda block 5 kali = diskualifikasi).
// ============================================================
const OB = { d: null, mode: "harian", topik: "", level: 0, soal: [], i: 0, b: 0, n: 0, salahIni: [], jawabIni: [], mulai: 0, t: null, sisa: 0, kunci: false, pk: null };
const OB_D = { dengar: "M3 14v-2a9 9 0 0 1 18 0v2M3 14a2 2 0 0 1 2-2h1v7H5a2 2 0 0 1-2-2zM21 14a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z", petir: "M13 2 3 14h9l-1 8 10-12h-9z", target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z", kanan: "M9 18l6-6-6-6", kisi: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" };
const OB_MODE = {
  harian: { n: "Tantangan Harian", ket: "10 soal, sama untuk satu jenjang", ik: D.bintang, w: 3, detik: 30 },
  kilat: { n: "Kilat 60 Detik", ket: "Jawab sebanyak mungkin", ik: OB_D.petir, w: 2, detik: 0 },
  topik: { n: "Per Topik", ket: "Latih materi yang lemah", ik: OB_D.target, w: 1, detik: 30 },
  ulang: { n: "Ulang Soal Salah", ket: "Soal yang pernah keliru", ik: D.ulang, w: 1, detik: 30 },
};
OB_MODE.level = { n: "Latihan Level", ket: "20 soal", ik: D.piala, w: 4, detik: 45 };
// 4 level tiap jenjang (nama dari Al Umm, juknis tidak mengatur level): [nama, Arab, warna muda, warna tua]
const OB_LEVEL = { 1: ["Dasar", "المبتدئ", "#34d399", "#047857"], 2: ["Madya", "المتوسط", "#60a5fa", "#1d4ed8"], 3: ["Mahir", "المتقدم", "#fbbf24", "#b45309"], 4: ["Juara", "المتميز", "#a78bfa", "#6d28d9"] };
const OB_HURUF = "ABCDE";
const _obAr = (s) => /[\u0600-\u06FF]/.test(String(s || ""));
const _obKunciLs = (k) => "ps:oba:" + k + ":" + ((P.akun && P.akun.r + ":" + P.akun.id) || "x");
const obSalah = () => lsP.get(_obKunciLs("salah"), []) || [];
function obCatatSalah(id, salah) { let l = obSalah().filter((x) => x !== id); if (salah) l.unshift(id); lsP.set(_obKunciLs("salah"), l.slice(0, 60)); }
const obMenit = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const obTeks = (t, besar) => (t ? `<p class="${_obAr(t) ? "quran" : ""}" dir="auto" style="margin:8px 0 0;font-size:${_obAr(t) ? (besar ? 28 : 24) : 15}px;${_obAr(t) ? "text-align:center;" : ""}color:var(--tx);line-height:${_obAr(t) ? 2 : 1.6};white-space:pre-line">${escP(t)}</p>` : "");

// ── penjaga keluar aplikasi: latihan 2x = berhenti, tryout/ujian 5x = dihentikan ──
const _obTerdeteksi = terdeteksiKeluar, _obTanya = tanyaKeluar;
terdeteksiKeluar = function () { // eslint-disable-line no-global-assign
  if (G.mode !== "oba" && G.mode !== "obaPaket" && G.mode !== "obaMasmu") return _obTerdeteksi.apply(this, arguments);
  if (!G.aktif || Date.now() - G.tKeluar < 1500) return;
  G.tKeluar = Date.now(); G.keluar++; getar([80, 60, 80]);
  const paket = G.mode === "obaPaket", batas = paket ? 5 : 2;
  if (paket && OB.pk) lsP.set(_obKunciLs("k:" + OB.pk.pid), G.keluar);
  if (G.keluar >= batas) return paket ? obKirimPaket(true) : G.mode === "obaMasmu" ? obMasmuKirim(true) : obSelesai(true);
  lembar("Peringatan", `<div style="text-align:center">${icP(D.bug, 2, 64, 22, 28)}<p style="margin:12px 0 6px;font-weight:800;color:var(--tx)">Kamu keluar dari aplikasi (${G.keluar} dari ${batas})</p><p style="margin:0 0 14px;font-size:13px;color:#5a5474">${paket ? `Seperti aturan OBA, keluar ${batas} kali membuat ${OB.pk && OB.pk.jenis === "ujian" ? "ujian" : "tryout"} dihentikan dan nilainya 0.` : "Jika keluar sekali lagi, latihan dihentikan tanpa poin."}</p><button class="tombol lebar" onclick="tutupLembar()">Saya Mengerti</button></div>`);
};
tanyaKeluar = function () { // eslint-disable-line no-global-assign
  if (G.mode === "oba") return lembar("Berhenti Latihan?", `<p style="margin-top:0;color:var(--tx)">Soal yang sudah dijawab tetap dihitung poinnya.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut</button><button class="tombol" style="flex:1" onclick="tutupLembar();obSelesai(false)">Berhenti</button></div>`);
  if (G.mode === "obaPaket") return lembar("Tinggalkan Sementara?", `<p style="margin-top:0;color:var(--tx)">Jawabanmu tersimpan di HP ini, tetapi <b>waktu tetap berjalan</b>. Buka lagi dari menu OBA sebelum waktu habis.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut Mengerjakan</button><button class="tombol" style="flex:1" onclick="tutupLembar();obTinggalkan()">Tinggalkan</button></div>`);
  if (G.mode === "obaMasmu") return lembar("Berhenti Menyimak?", `<p style="margin-top:0;color:var(--tx)">Tulisan dan jawabanmu di sesi ini tidak disimpan.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut</button><button class="tombol" style="flex:1" onclick="tutupLembar();obMasmuBatal()">Berhenti</button></div>`);
  return _obTanya.apply(this, arguments);
};

// ════════════ BERANDA OBA ════════════
async function bukaOba() {
  muatLembar("Olimpiade Bahasa Arab");
  try {
    const d = (OB.d = await api("oba")), r = d.rekap, salah = obSalah().length, nTopik = Object.keys(d.topik || {}).length;
    const ST = { buka: ["Dibuka", "#16a34a"], nanti: ["Terjadwal", "#2563eb"], tutup: ["Ditutup", "#9ca3af"] };
    const paket = (d.paket || []).map((p) => {
      const [stN, stW] = ST[p.st] || ST.tutup, ujian = p.jenis === "ujian";
      const aksi = p.selesai ? `<b style="font-size:20px;color:${p.nilai >= d.lulus ? "#16a34a" : "#dc2626"}">${p.nilai}</b>` : p.st === "buka" ? `<span class="ic ic${ujian ? 2 : 3}" style="width:36px;height:36px;border-radius:12px">${svgP(OB_D.kanan, 18)}</span>` : "";
      return `<button class="kaca pegas" ${!p.selesai && p.st === "buka" ? `onclick="obInfoPaket('${p.pid}')"` : p.selesai ? `onclick="toastP('Nilaimu ${p.nilai}${p.g ? " (dihentikan)" : ""} · ${p.b} soal benar')"` : ""} style="width:100%;border:0;border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;text-align:left">
        ${icP(ujian ? D.ceklis : D.topi, ujian ? 2 : 3, 44, 15, 21)}<span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:14px">${escP(p.judul)}</b><small style="color:#5a5474">${ujian ? "Ujian" : "Tryout"} · ${p.n} soal · ${p.menit} menit · <b style="color:${stW}">${p.selesai ? (p.g ? "Dihentikan" : "Selesai") : p.mulai ? "Sedang dikerjakan" : stN}</b>${p.st === "nanti" && p.buka ? " · " + new Date(p.buka).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</small></span>${aksi}</button>`;
    }).join("");
    isiLembar(`<div class="kartu kaca masuk" style="padding:14px;background:linear-gradient(140deg,var(--g1),var(--g2));color:#fff;position:relative;overflow:hidden">
        <p class="quran" style="position:absolute;left:10px;bottom:-14px;margin:0;font-size:40px;opacity:.16;color:#fff">اللُّغَةُ العَرَبِيَّةُ</p>
        <div style="display:flex;gap:12px;align-items:center;position:relative"><span class="ic ic3" style="width:52px;height:52px;border-radius:18px">${svgP(D.medali, 26)}</span><div style="min-width:0"><b style="font-size:16px">Olimpiade Bahasa Arab</b><small style="display:block;opacity:.92;font-size:12px">${escP(d.kategori)} · ${escP(d.kelasOba)}</small></div></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;position:relative">${[[D.bintang, angkaP(r.p), "Poin"], [D.api, r.s, "Hari beruntun"], [D.piala, r.peringkat ? "#" + r.peringkat : "-", "Peringkat"]].map(([ik, v, t]) => `<div style="background:rgba(255,255,255,.18);border-radius:14px;padding:8px 4px;text-align:center">${svgP(ik, 16)}<b style="display:block;font-size:18px">${v}</b><small style="font-size:10.5px;opacity:.9">${t}</small></div>`).join("")}</div></div>
      ${paket ? `<p class="judul-bag" style="margin:12px 2px 8px">Tryout & Ujian dari Ustadz</p>${paket}` : ""}
      ${d.jumlahSoal >= 3 && d.level ? `<p class="judul-bag" style="margin:12px 2px 8px">Pilih Level</p><div class="grid2">${d.level.map((v) => { const [nm, ar, a, b] = OB_LEVEL[v.l], ada = v.n >= 3; return `<button class="pegas" ${ada ? `onclick="obMulai('level','',${v.l})"` : "disabled"} style="position:relative;overflow:hidden;border:0;border-radius:18px;padding:12px;text-align:left;color:#fff;background:linear-gradient(145deg,${a},${b} 75%);box-shadow:0 12px 20px -12px ${b};${ada ? "" : "filter:grayscale(.75);opacity:.6"}"><span class="quran" style="position:absolute;left:10px;right:10px;top:4px;text-align:right;font-size:17px;color:#fff;opacity:.85">${ar}</span><small style="font-weight:800;font-size:11px">LEVEL ${v.l}</small><b style="display:flex;align-items:center;gap:6px;font-size:18px;margin-top:12px">${nm}${v.kini && ada ? `<span style="font-size:10px;font-weight:800;background:rgba(255,255,255,.28);border-radius:99px;padding:2px 8px">Levelmu</span>` : ""}</b><small style="font-size:11.5px">${ada ? `${angkaP(Math.min(v.sudah, v.n))} dari ${angkaP(v.n)} soal` : "Sedang disiapkan"}${v.terbaik != null ? ` · terbaik <b>${v.terbaik}</b>` : ""}</small><i style="display:block;height:5px;border-radius:5px;margin-top:8px;background:rgba(255,255,255,.3);overflow:hidden"><i style="display:block;height:100%;border-radius:5px;background:#fff;width:${v.n ? Math.min(100, (v.sudah / v.n) * 100) : 0}%"></i></i></button>`; }).join("")}</div>` : ""}
      <p class="judul-bag" style="margin:12px 2px 8px">Latihan</p>
      ${d.jumlahSoal >= 3 ? `<div class="grid2">${Object.entries(OB_MODE).filter(([k]) => k !== "level").map(([k, m]) => {
        const mati = (k === "ulang" && !salah) || (k === "topik" && !nTopik), selesaiH = k === "harian" && r.harian;
        return `<button class="kaca pegas" ${mati ? "disabled" : `onclick="${k === "topik" ? "obPilihTopik()" : `obMulai('${k}')`}"`} style="border:0;border-radius:18px;padding:12px;text-align:left;${mati ? "opacity:.5" : ""}">${icP(m.ik, m.w, 40, 14, 19)}<b style="display:block;margin-top:8px;color:var(--tx);font-size:13.5px">${m.n}</b><small style="color:#5a5474;font-size:11.5px">${selesaiH ? "Sudah hari ini · poin setengah" : k === "ulang" ? (salah ? salah + " soal menunggu" : "Belum ada soal salah") : m.ket}</small></button>`;
      }).join("")}</div>
      <p style="margin:8px 2px 0;font-size:11.5px;color:#5a5474;text-align:center">${angkaP(d.jumlahSoal)} soal latihan untuk ${escP(d.jenjang)} · ${nTopik} topik</p>` : kosongP(D.topi, "Soal Sedang Disiapkan", "Ustadz sedang mengisi Bank Soal Bahasa Arab untuk jenjangmu.")}
      ${(d.masmu || []).length ? `<p class="judul-bag" style="margin:14px 2px 8px">Fahmul Masmu' · Menyimak</p>${d.masmu.map((m, i) => `<button class="kaca pegas" onclick="obMasmu('${m.id}')" style="width:100%;border:0;border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;text-align:left">${icP(OB_D.dengar, (i % 4) + 1, 42, 14, 20)}<span style="flex:1;min-width:0"><b class="${_obAr(m.judul) ? "quran" : ""}" style="display:block;color:var(--tx);font-size:${_obAr(m.judul) ? 18 : 14}px;line-height:1.5;text-align:${_obAr(m.judul) ? "right" : "left"}">${escP(m.judul)}</b><small style="color:#5a5474">Dengar, tulis ulang${m.nSoal ? `, ${m.nSoal} soal` : ""}${m.sumber ? " · " + escP(m.sumber) : ""}</small></span>${m.terbaik != null ? `<b style="font-size:16px;color:${m.terbaik >= 80 ? "#16a34a" : m.terbaik >= 60 ? "#d97706" : "#dc2626"}">${m.terbaik}%</b>` : `<span class="ic ic2" style="width:34px;height:34px;border-radius:12px">${svgP(OB_D.kanan, 16)}</span>`}</button>`).join("")}` : ""}
      ${(d.hiwar || []).length ? `<p class="judul-bag" style="margin:14px 2px 8px">Hiwar · Latihan Bercakap</p>${d.hiwar.map((h, i) => `<button class="kaca pegas" onclick="obHiwar('${h.id}')" style="width:100%;border:0;border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;text-align:left">${icP(D.chat, ((i + 2) % 4) + 1, 42, 14, 20)}<span style="flex:1;min-width:0"><b class="${_obAr(h.judul) ? "quran" : ""}" style="display:block;color:var(--tx);font-size:${_obAr(h.judul) ? 18 : 14}px;line-height:1.5;text-align:${_obAr(h.judul) ? "right" : "left"}">${escP(h.judul)}</b><small style="color:#5a5474">${HW_SUASANA[h.tema] ? "📍 " + escP(HW_SUASANA[h.tema][0]) + " · " : ""}${h.nBaris} baris · <span dir="auto">${escP(h.peran.A)}</span> & <span dir="auto">${escP(h.peran.B)}</span>${h.sumber ? "<br>📖 " + escP(h.sumber) : ""}</small></span>${h.terbaik >= 0 ? `<b style="font-size:16px;color:${h.terbaik >= 80 ? "#16a34a" : h.terbaik >= 60 ? "#d97706" : "#dc2626"}">${h.terbaik}</b>` : `<span class="ic ic4" style="width:34px;height:34px;border-radius:12px">${svgP(OB_D.kanan, 16)}</span>`}</button>`).join("")}` : ""}
      <div class="grid2" style="margin-top:12px"><button class="tombol garis" style="color:var(--dk)" onclick="obKlasemen()">${svgP(D.piala, 16)} Klasemen</button><button class="tombol garis" style="color:var(--dk)" onclick="obInfo()">${svgP(D.lampu, 16)} Tentang OBA</button></div>`);
  } catch (e) { isiLembar(kosongP(D.bug, "Belum bisa dibuka", escP(e.message))); }
}
function obPilihTopik() {
  const t = Object.entries((OB.d && OB.d.topik) || {}).sort((a, b) => a[0].localeCompare(b[0]));
  lembar("Pilih Topik", `<div style="display:flex;flex-direction:column;gap:8px">${t.map(([k, n], i) => `<button class="kaca pegas" onclick="tutupLembar();obMulai('topik','${escP(k).replace(/'/g, "\\'")}')" style="border:0;border-radius:16px;padding:11px 12px;display:flex;gap:10px;align-items:center;text-align:left">${icP(OB_D.target, (i % 4) + 1, 34, 12, 16)}<b style="flex:1;color:var(--tx);font-size:13.5px">${escP(k)}</b><small style="color:#5a5474">${n} soal</small></button>`).join("")}</div>`);
}
async function obKlasemen() {
  muatLembar("Klasemen OBA");
  try {
    const d = await api("obaKlasemen"), med = ["🥇", "🥈", "🥉"];
    isiLembar(d.atas.length ? `${d.atas.map((x, i) => `<div style="display:flex;gap:10px;align-items:center;padding:9px 4px;border-bottom:1px solid rgba(0,0,0,.05);${d.saya && d.saya.id === x.id ? "background:rgba(255,255,255,.6);border-radius:12px" : ""}"><b style="width:26px;text-align:center;color:var(--dk)">${med[i] || x.no}</b><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.nama)}</b><small style="color:#5a5474">${escP(x.kelas)}${x.s ? ` · ${x.s} hari beruntun` : ""}</small></span><b style="color:var(--c2b)">${angkaP(x.p)}</b></div>`).join("")}${d.saya && d.saya.no > 30 ? `<p style="text-align:center;font-size:12.5px;color:#5a5474">Peringkatmu: <b>#${d.saya.no}</b> dari ${d.total}</p>` : ""}`
      : kosongP(D.piala, "Klasemen masih kosong", "Jadilah yang pertama mengumpulkan poin OBA!"));
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}
function obInfo() {
  const d = OB.d || {}, T = d.tahap || {};
  lembar("Tentang OBA", `<div class="kartu kaca" style="padding:12px"><b style="color:var(--tx)">Olimpiade Bahasa Arab Nasional</b><p style="margin:4px 0 0;font-size:12.5px;color:#5a5474;line-height:1.6">Diselenggarakan Forum MGMP Bahasa Arab se-Indonesia. Semua soal pilihan ganda, dikerjakan daring.</p></div>
    ${[["K", "Tingkat Kab/Kota", 1], ["P", "Tingkat Provinsi", 2], ["N", "Tingkat Nasional", 3]].map(([k, n, w]) => `<div class="kaca" style="border-radius:16px;padding:10px 12px;margin-top:8px;display:flex;gap:10px;align-items:center">${icP(D.medali, w, 38, 13, 18)}<span style="flex:1"><b style="display:block;color:var(--tx);font-size:13px">${n}</b><small style="color:#5a5474">${T[k] ? `${T[k].n} soal · ${T[k].menit} menit` : ""}</small></span></div>`).join("")}
    <div class="kartu kaca" style="padding:12px;margin-top:8px;font-size:12.5px;color:var(--tx);line-height:1.7"><b>Kategorimu:</b> ${escP(d.kategori || "-")} (${escP(d.kelasOba || "")})<br><b>Lolos ke tahap berikutnya:</b> nilai minimal ${d.lulus || 80}<br><b>Aturan:</b> keluar dari layar ujian 5 kali = didiskualifikasi</div>
    <p class="judul-bag" style="margin:10px 2px 6px">Buku rujukan</p><div class="kartu kaca" style="padding:10px 12px;font-size:12.5px;color:var(--tx);line-height:1.8">${(d.rujukan || []).map((x) => `📖 ${escP(x)}`).join("<br>")}</div>`);
}

// ════════════ LATIHAN ════════════
async function obMulai(mode, topik, level) {
  tutupLembar(); OB.mode = mode; OB.topik = topik || ""; OB.level = mode === "level" ? level || 1 : 0;
  try {
    const q = { m: mode }; if (topik) q.t = topik; if (OB.level) q.l = OB.level; if (mode === "ulang") q.ids = obSalah().slice(0, 30).join(",");
    const d = await api("obaSoal", q); OB.soal = d.soal;
  } catch (e) { return toastP(e.message); }
  OB.i = 0; OB.b = 0; OB.n = 0; OB.salahIni = []; OB.jawabIni = []; OB.mulai = Date.now(); OB.kunci = false;
  G.mode = "oba"; pasangPenjaga(); obHitung(3);
}
function obHitung(n) {
  if (!G.aktif || G.mode !== "oba") return;
  if (n === 0) { if (OB.mode === "kilat") { OB.sisa = 60; clearInterval(OB.t); OB.t = setInterval(obDetak, 1000); } return obTampil(); }
  kerangkaGame(OB_MODE[OB.mode].n, "OLIMPIADE BAHASA ARAB", `<div class="kartu kaca" style="text-align:center;padding:50px 14px"><p style="margin:0;color:#5a5474;font-weight:800">${OB.mode === "kilat" ? "60 detik, jawab secepatnya!" : "Bismillah, bersiap…"}</p><div class="ic ic2 letup" style="width:110px;height:110px;border-radius:36px;font-size:54px;font-weight:800;margin:18px auto 0">${n}</div></div>`, "tanyaKeluar()");
  getar(15); setTimeout(() => obHitung(n - 1), 750);
}
function obDetak() {
  OB.sisa--; const el = $p("ob-sisa"); if (el) el.textContent = OB.sisa;
  const bar = $p("ob-bar"); if (bar) bar.style.width = (OB.sisa / (OB.mode === "kilat" ? 60 : OB_MODE[OB.mode].detik)) * 100 + "%";
  if (OB.sisa <= 0) { clearInterval(OB.t); if (OB.mode === "kilat") return obSelesai(false); if (!OB.kunci) { toastP("Waktu habis"); obJawab(-1); } }
}
// seperti murojaah tahfizh: benar/salah TIDAK diberitahukan saat menjawab; semua kunci & pembahasan tampil di akhir
function obTampil() {
  const s = OB.soal[OB.i]; if (!s) return obSelesai(false);
  if (!G.aktif) return;
  OB.kunci = false; const m = OB_MODE[OB.mode];
  if (m.detik) { OB.sisa = m.detik; clearInterval(OB.t); OB.t = setInterval(obDetak, 1000); }
  const total = OB.mode === "kilat" ? 60 : m.detik;
  const atas = OB.mode === "kilat" ? `<b style="color:var(--c2b);font-size:13px">${OB.n} dijawab</b>` : `<div style="display:flex;gap:4px;flex:1">${OB.soal.map((_, n) => `<i style="flex:1;height:6px;border-radius:6px;background:${n < OB.i ? "var(--c2b)" : n === OB.i ? "var(--c1b)" : "rgba(0,0,0,.08)"};opacity:${n < OB.i ? ".55" : "1"}"></i>`).join("")}</div>`;
  kerangkaGame(OB.mode === "kilat" ? `Soal ${OB.i + 1}` : `Soal ${OB.i + 1} dari ${OB.soal.length}`, `OBA · ${OB.level ? "LEVEL " + OB.level + " " + OB_LEVEL[OB.level][0].toUpperCase() : m.n.toUpperCase()}${OB.topik ? " · " + escP(OB.topik).toUpperCase() : ""}`, `<div class="kartu kaca masuk">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">${atas}<span class="chip" style="background:linear-gradient(150deg,var(--c3a),var(--c3b));flex:0 0 auto">${svgP(D.jam, 13)} <span id="ob-sisa">${OB.sisa}</span></span></div>
      <div class="bar" style="background:rgba(0,0,0,.06);height:6px;margin:10px 0"><i id="ob-bar" style="width:${(OB.sisa / total) * 100}%;background:linear-gradient(90deg,var(--c3a),var(--c3b));transition:width 1s linear"></i></div>
      <small style="color:var(--c2b);font-weight:800">${escP(s.topik)}</small>
      <p style="margin:4px 0 0;font-size:15px;color:var(--tx);line-height:1.6;white-space:pre-line" dir="auto">${s.gambar ? s.gambar + " " : ""}${escP(s.tanya)}</p>${obTeks(s.teks, true)}</div>
    <div style="display:flex;flex-direction:column;gap:9px" class="urut">${s.opsi.map((o, n) => `<button class="pilihan kaca" id="ob-op-${n}" onclick="obJawab(${n})"><span class="ic ic${(n % 4) + 1} huruf">${OB_HURUF[n]}</span><span class="${_obAr(o) ? "quran" : ""}" dir="auto" style="flex:1;text-align:${_obAr(o) ? "right" : "left"};font-weight:700;font-size:${_obAr(o) ? 22 : 14}px">${escP(o)}</span></button>`).join("")}</div>
    <p style="margin:10px 0 0;text-align:center;font-size:12px;color:#5a5474">Benar atau salah baru terlihat di akhir.</p>`, "tanyaKeluar()");
}
function obJawab(n) {
  if (OB.kunci) return; OB.kunci = true; if (OB.mode !== "kilat") clearInterval(OB.t);
  const s = OB.soal[OB.i], ok = n === s.kunci; OB.n++;
  if (ok) OB.b++; else OB.salahIni.push(s);
  OB.jawabIni.push({ s, j: n });
  obCatatSalah(s.id, !ok);
  const el = $p("ob-op-" + n); if (el) el.classList.add("dipilih", "letup");
  document.querySelectorAll(".pilihan").forEach((b) => (b.disabled = true));
  getar(12);
  setTimeout(() => { if (!G.aktif || G.mode !== "oba") return; OB.i++; if (OB.i >= OB.soal.length) return obSelesai(false); obTampil(); }, 320);
}
async function obSelesai(gugur) {
  clearInterval(OB.t); lepasPenjaga(); tutupLembar(); G.mode = "harian";
  const m = OB_MODE[OB.mode], d = Math.max(1, Math.round((Date.now() - OB.mulai) / 1000));
  kerangkaGame("Hasil Latihan", "OBA · " + m.n.toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:24px">Menghitung poin…</div>`);
  let r = null, galat = "";
  if (OB.n > 0) { try { r = await kirim("obaLatih", { g3: typeof OBL !== "undefined" && OBL.d3 ? 1 : undefined, mode: OB.mode, n: OB.n, b: OB.b, d, gugur, jw: OB.jawabIni.map(({ s, j }) => [s.id, j === s.kunci ? 1 : 0]), l: OB.level || undefined, topik: OB.topik || (OB.mode === "topik" ? "" : undefined) }); } catch (e) { galat = e.message; } }
  const persen = OB.n ? Math.round((OB.b / OB.n) * 100) : 0, hebat = !gugur && OB.n >= 5 && persen >= 80;
  kerangkaGame("Hasil Latihan", "OBA · " + m.n.toUpperCase(), `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(gugur ? D.bug : hebat ? D.piala : D.medali, gugur ? 2 : 3, 70, 24, 30)}
      <h3 style="margin:14px 0 4px;color:var(--tx)">${gugur ? "Latihan Dihentikan" : `${OB.b} dari ${OB.n} Benar`}</h3>
      <p style="margin:0;color:#5a5474;font-size:13px">${gugur ? "Kamu keluar aplikasi 2 kali." : hebat ? "Mumtaz! Pertahankan, insyaAllah juara." : persen >= 60 ? "Jayyid! Sedikit lagi menuju mumtaz." : "Terus berlatih, ulangi soal yang salah ya."}</p>
      ${r ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px">${[["+" + angkaP(r.poin), "Poin"], [angkaP(r.total), "Total poin"], [r.streak, "Hari beruntun"]].map(([v, t], i) => `<div class="ic${i + 1}" style="border-radius:14px;padding:9px 4px;color:#fff"><b style="display:block;font-size:18px">${v}</b><small style="font-size:10.5px">${t}</small></div>`).join("")}</div>${r.harianBaru ? `<p style="margin:10px 0 0;font-size:12.5px;color:var(--c2b);font-weight:800">Tantangan harian selesai! 🔥</p>` : ""}` : galat ? `<p style="margin:10px 0 0;font-size:12.5px;color:#dc2626">${escP(galat)}</p>` : ""}</div>
    ${OB.jawabIni.length ? `<p class="judul-bag" style="margin:12px 2px 8px">Kunci & Pembahasan</p>${OB.jawabIni.map(({ s, j }, k) => { const ok = j === s.kunci; return `<div class="kartu kaca" style="padding:12px;border-left:4px solid ${ok ? "#22c55e" : "#f43f5e"}"><small style="font-weight:800;color:${ok ? "#16a34a" : "#dc2626"}">${k + 1}. ${ok ? "Benar" : j < 0 ? "Waktu habis" : "Belum tepat"}</small><p style="margin:4px 0 0;font-size:13px;color:var(--tx);white-space:pre-line" dir="auto">${escP(s.tanya)}</p>${obTeks(s.teks)}${!ok && j >= 0 ? `<small style="display:block;color:#dc2626;margin-top:4px">✗ Jawabanmu: <span dir="auto">${escP(s.opsi[j])}</span></small>` : ""}<small style="display:block;color:#16a34a;margin-top:2px">✓ Jawaban benar: <b dir="auto">${escP(s.opsi[s.kunci])}</b></small>${s.bahas ? `<p style="margin:4px 0 0;font-size:12px;color:#5a5474" dir="${/[A-Za-z]/.test(s.bahas) ? "ltr" : "auto"}">${escP(s.bahas)}</p>` : ""}</div>`; }).join("")}` : ""}
    <div class="grid2" style="margin-top:10px"><button class="tombol garis" style="color:var(--dk)" onclick="keluarGame();bukaOba()">Kembali</button><button class="tombol" onclick="obMulai('${OB.mode}','${escP(OB.topik).replace(/'/g, "\\'")}',${OB.level})">Main Lagi</button></div>`);
  if (hebat) konfeti(140);
}

// ════════════ TRYOUT & UJIAN (ruang ujian gaya olimpiade, tampilan .ox-* di src/portal-oba.css) ════════════
document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="src/portal-oba.css?v=1">');
const OX_D = { bendera: "M5 21V4M5 4h11l-2 4 2 4H5", kirim: "M22 2 11 13M22 2l-7 20-4-9-9-4z" };
const _oxLevel = (t) => (t && t.length ? "Level " + t.map((l) => OB_LEVEL[l][0]).join(", ") : "Semua level");
function obInfoPaket(pid) {
  const p = ((OB.d && OB.d.paket) || []).find((x) => x.pid === pid); if (!p) return;
  const ujian = p.jenis === "ujian", aturan = [["⏱️", "Waktu berjalan terus sejak tombol Mulai ditekan, walau aplikasi ditutup."], ["📵", "Keluar aplikasi <b>5 kali</b> = dihentikan, nilai 0 (seperti aturan OBA)."], ["🚩", "Soal boleh dilompati, ditandai ragu-ragu, dan diubah sebelum dikirim."], ["✍️", "Hanya bisa dikerjakan <b>satu kali</b>."]];
  lembar(ujian ? "Ujian OBA" : "Tryout OBA", `<div style="text-align:center;color:#fff;border-radius:22px;padding:20px 14px;background:radial-gradient(120% 90% at 50% 0,#28519f,#0d1c44 70%)"><span style="width:58px;height:58px;border-radius:50%;display:inline-grid;place-items:center;color:#4a3300;background:radial-gradient(circle at 32% 28%,#fff3c4,#e9bd4d 55%,#b9851c)">${svgP(D.medali, 28)}</span><h3 style="margin:10px 0 2px;color:#fff">${escP(p.judul)}</h3><small style="color:#c7d3f0">${escP((OB.d.tahap[p.tahap] || {}).nama || "")} · ${escP(OB.d.jenjang)} · ${_oxLevel(p.tingkat)}</small>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px">${[[p.n, "Soal"], [p.menit, "Menit"], [OB.d.lulus || 80, "Nilai lolos"]].map(([v, t]) => `<div style="background:rgba(255,255,255,.12);border-radius:14px;padding:9px 4px"><b style="display:block;font-size:22px;color:#ffe08a">${v}</b><small style="font-size:11.5px">${t}</small></div>`).join("")}</div></div>
    <div class="kartu kaca" style="padding:12px 14px;margin-top:12px;font-size:13px;color:var(--tx);line-height:1.55;display:grid;gap:8px">${aturan.map(([i, t]) => `<div style="display:flex;gap:9px"><span>${i}</span><span>${t}</span></div>`).join("")}</div>
    <label style="display:flex;gap:10px;align-items:center;margin:12px 2px;font-size:13px;font-weight:700;color:var(--tx)"><input type="checkbox" style="width:22px;height:22px;flex:0 0 auto" onchange="$p('ox-mulai').disabled=!this.checked"> Saya mengerjakan sendiri dengan jujur, tanpa bantuan.</label>
    <button class="tombol lebar" id="ox-mulai" disabled onclick="tutupLembar();obMulaiPaket('${pid}')">${p.mulai ? "Lanjutkan" : "Mulai, Bismillah"}</button>`);
}
async function obMulaiPaket(pid) {
  let d; try { d = await api("obaPaket", { p: pid }); } catch (e) { return toastP(e.message); }
  OB.pk = { pid, judul: d.judul, jenis: d.jenis, tahap: d.tahap || "", nama: d.nama || "", kelas: d.kelas || "", jenjang: d.jenjang || "", soal: d.soal, akhir: Date.now() + d.sisa, sisaLalu: d.sisa, i: 0, jawab: lsP.get(_obKunciLs("j:" + pid), {}) || {}, ragu: lsP.get(_obKunciLs("r:" + pid), {}) || {} };
  G.mode = "obaPaket"; pasangPenjaga(); G.keluar = +lsP.get(_obKunciLs("k:" + pid), 0) || 0;
  clearInterval(OB.t); OB.t = setInterval(obDetakPaket, 1000);
  if (d.sisa <= 0) return obKirimPaket(false);
  const kosong = d.soal.findIndex((s) => !(s.id in OB.pk.jawab)); OB.pk.i = Math.max(0, kosong); // lanjut di soal pertama yang belum dijawab
  obTampilPaket();
}
const _oxWarnaJam = (sisa) => (sisa < 5 * 60e3 ? " merah" : sisa < 10 * 60e3 ? " kuning" : "");
function obDetakPaket() {
  const pk = OB.pk; if (!pk) return clearInterval(OB.t);
  const sisa = pk.akhir - Date.now(), el = $p("ob-sisa");
  if (el) { el.textContent = obMenit(sisa); el.parentElement.className = "ox-jam" + _oxWarnaJam(sisa); }
  [10, 5, 1].forEach((m) => { if (pk.sisaLalu > m * 60e3 && sisa <= m * 60e3 && sisa > 0) { toastP(`⏰ Sisa waktu ${m} menit`); getar([60, 40, 60]); } });
  pk.sisaLalu = sisa;
  if (sisa <= 0) { clearInterval(OB.t); toastP("Waktu habis, jawaban dikirim"); obKirimPaket(false); }
}
const _oxHitung = () => { const pk = OB.pk, isi = pk.soal.filter((s) => s.id in pk.jawab).length; return { isi, ragu: pk.soal.filter((s) => pk.ragu[s.id]).length, kosong: pk.soal.length - isi, n: pk.soal.length }; };
const _oxPeta = () => { const pk = OB.pk; return `<div class="ox-peta">${pk.soal.map((s, n) => { const isi = s.id in pk.jawab, rg = pk.ragu[s.id]; return `<button class="${rg ? "ragu" + (isi ? "" : " kosong") : isi ? "ada" : ""}${n === pk.i ? " kini" : ""}" aria-label="Soal ${n + 1}, ${isi ? "dijawab" : "kosong"}${rg ? ", ragu-ragu" : ""}" onclick="obKe(${n})">${n + 1}</button>`; }).join("")}</div>
  <div class="ox-lgd"><span><i style="background:#0f9f6e"></i>Dijawab</span><span><i style="background:#e59a0c"></i>Ragu-ragu</span><span><i style="background:#fff;box-shadow:inset 0 0 0 1.5px #aab6d1"></i>Kosong</span></div>`; };
const _oxKotak = (h) => `<div class="ox-hit">${[[h.isi, "Dijawab", "#e3f6ee", "#08714c"], [h.ragu, "Ragu-ragu", "#fff3d9", "#8a5700"], [h.kosong, "Kosong", h.kosong ? "#fde6ea" : "#eef1f7", h.kosong ? "#b3142f" : "#55617f"]].map(([v, t, bg, c]) => `<div style="background:${bg};color:${c}"><b>${v}</b><small>${t}</small></div>`).join("")}</div>`;
function _oxLayar(isi, bawah) {
  const pk = OB.pk, h = _oxHitung(), sisa = pk.akhir - Date.now();
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="ox" id="ox" style="--oxh:${+lsP.get("ps:oba:huruf", 1) || 1}"><header class="ox-atas"><div class="ox-atas-isi">
      <button class="ox-keluar" aria-label="Tinggalkan ujian" onclick="tanyaKeluar()">${svgP(D.kiri, 18)}</button><span class="ox-lambang">${svgP(D.medali, 21)}</span>
      <div class="ox-nama"><b>${escP(pk.judul)}</b><small>${escP([pk.nama, pk.jenjang].filter(Boolean).join(" · "))}</small></div>
      <div class="ox-jam${_oxWarnaJam(sisa)}" role="timer">${svgP(D.jam, 17)}<span id="ob-sisa">${obMenit(sisa)}</span></div></div>
      <div class="ox-maju"><i id="ox-maju" style="width:${(h.isi / h.n) * 100}%"></i></div></header>${isi}
      ${bawah ? `<footer class="ox-bawah"><div>${bawah}</div></footer>` : ""}</div>`;
}
function obTampilPaket(arah) {
  const pk = OB.pk; if (!pk) return; pk.tinjau = false;
  const s = pk.soal[pk.i], j = pk.jawab[s.id], rg = !!pk.ragu[s.id], akhir = pk.i === pk.soal.length - 1, ar = (t) => (_obAr(t) && !/[A-Za-z]{3}/.test(t) ? " ar" : "");
  _oxLayar(`<div class="ox-badan dua"><main class="ox-kertas gerak" style="--dx:${arah < 0 ? -14 : 14}px">
      <div class="ox-kepala"><span class="ox-no"><b>${pk.i + 1}</b>dari ${pk.soal.length}</span><button class="ox-kecil" aria-label="Kecilkan huruf" onclick="obHuruf(-1)">A−</button><button class="ox-kecil" aria-label="Besarkan huruf" onclick="obHuruf(1)">A+</button></div>
      <div class="ox-soal"><p class="ox-tanya${ar(s.tanya)}" dir="auto">${s.gambar ? s.gambar + " " : ""}${escP(s.tanya)}</p>${s.teks ? `<div class="ox-teks${ar(s.teks)}${s.teks.length > 130 ? " bacaan" : ""}" dir="auto">${escP(s.teks)}</div>` : ""}</div>
      <div class="ox-opsi" role="radiogroup">${s.opsi.map((o, n) => `<button class="ox-op${j === n ? " on" : ""}" role="radio" aria-checked="${j === n}" onclick="obPilihPaket(${n})"><span class="hrf">${OB_HURUF[n]}</span><span class="ox-i${ar(o)}" dir="auto">${escP(o)}</span></button>`).join("")}</div></main>
      <aside class="ox-sisi ox-kertas"><div class="ox-pad"><h3 style="font-size:15px;margin-bottom:10px">Nomor Soal</h3><div id="ox-peta">${_oxPeta()}</div><button class="ox-tb kirim" style="width:100%;margin-top:14px" onclick="obTinjau()">${svgP(D.ceklis, 17)} Tinjau & Kirim</button></div></aside></div>`,
  `<button class="ox-tb peta" aria-label="Nomor soal" onclick="obKisi()">${svgP(OB_D.kisi, 18)}</button><button class="ox-tb sebelum" ${pk.i ? "" : "disabled"} aria-label="Soal sebelumnya" onclick="obPindah(-1)">${svgP(D.kiri, 17)}<span>Sebelumnya</span></button>
    <button class="ox-tb ragu${rg ? " on" : ""}" id="ox-ragu" aria-pressed="${rg}" onclick="obRagu()">${svgP(OX_D.bendera, 17)}Ragu</button>
    ${akhir ? `<button class="ox-tb kirim" onclick="obTinjau()">Tinjau ${svgP(D.ceklis, 17)}</button>` : `<button class="ox-tb utama" onclick="obPindah(1)">Berikutnya ${svgP(OB_D.kanan, 17)}</button>`}`);
}
function _oxSegar() { const h = _oxHitung(), p = $p("ox-peta"), m = $p("ox-maju"); if (p) p.innerHTML = _oxPeta(); if (m) m.style.width = (h.isi / h.n) * 100 + "%"; }
function obPilihPaket(n) {
  const pk = OB.pk, s = pk.soal[pk.i]; if (!s || !(n < s.opsi.length)) return;
  pk.jawab[s.id] = n; lsP.set(_obKunciLs("j:" + pk.pid), pk.jawab); getar(12);
  document.querySelectorAll(".ox-op").forEach((b, k) => { b.classList.toggle("on", k === n); b.setAttribute("aria-checked", k === n); });
  _oxSegar();
}
function obRagu() {
  const pk = OB.pk, id = pk.soal[pk.i].id; if (pk.ragu[id]) delete pk.ragu[id]; else pk.ragu[id] = 1;
  lsP.set(_obKunciLs("r:" + pk.pid), pk.ragu); getar(12);
  const b = $p("ox-ragu"); if (b) { b.classList.toggle("on", !!pk.ragu[id]); b.setAttribute("aria-pressed", !!pk.ragu[id]); } _oxSegar();
}
function obHuruf(a) { const h = Math.max(0.85, Math.min(1.45, Math.round(((+lsP.get("ps:oba:huruf", 1) || 1) + a * 0.15) * 100) / 100)); lsP.set("ps:oba:huruf", h); const el = $p("ox"); if (el) el.style.setProperty("--oxh", h); }
function obPindah(a) { const pk = OB.pk, ke = pk.i + a; if (ke < 0 || ke >= pk.soal.length) return; pk.i = ke; obTampilPaket(a); }
function obKe(n) { tutupLembar(); const a = n - OB.pk.i; OB.pk.i = n; obTampilPaket(a); }
function obKisi() { lembar("Nomor Soal", `${_oxPeta()}<button class="tombol lebar" style="margin-top:14px" onclick="tutupLembar();obTinjau()">${svgP(D.ceklis, 17)} Tinjau & Kirim</button>`); }
// halaman tinjau sebelum mengirim: jumlah dijawab / ragu / kosong, lalu ketuk nomor untuk kembali ke soalnya
function obTinjau() {
  const pk = OB.pk; if (!pk) return; pk.tinjau = true; const h = _oxHitung();
  _oxLayar(`<div class="ox-badan" style="max-width:720px"><div class="ox-kertas gerak"><div class="ox-pad"><h3>Tinjau Jawaban</h3><p class="ox-ket">${h.kosong || h.ragu ? "Masih ada soal yang kosong atau ragu-ragu. Ketuk nomornya untuk memeriksa lagi." : "Semua soal sudah dijawab. Ketuk nomor bila ingin memeriksa lagi."}</p>${_oxKotak(h)}<div style="margin-top:16px">${_oxPeta()}</div></div></div></div>`,
  `<button class="ox-tb" style="grid-column:1/3" onclick="obTampilPaket(-1)">${svgP(D.kiri, 17)}Kembali</button><button class="ox-tb kirim" style="grid-column:3/-1" onclick="obKonfirmasiKirim()">${svgP(OX_D.kirim, 17)}Kirim Jawaban</button>`);
}
function obKonfirmasiKirim() {
  const h = _oxHitung();
  lembar("Kirim Jawaban?", `${_oxKotak(h)}<p style="margin:14px 0;font-size:13.5px;line-height:1.55;color:var(--tx);text-align:center">${h.kosong ? `<b>${h.kosong} soal masih kosong</b> dan akan dihitung salah. ` : ""}Setelah dikirim, jawaban tidak bisa diubah.</p>
    <div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Periksa Lagi</button><button class="tombol" style="flex:1" onclick="tutupLembar();obKirimPaket(false)">Kirim</button></div>`);
}
// papan ketik (laptop): A–E / 1–5 pilih, panah pindah soal, R ragu-ragu
document.addEventListener("keydown", (e) => {
  const pk = OB.pk; if (!pk || pk.tinjau || pk.kirim || !G.aktif || G.mode !== "obaPaket" || e.ctrlKey || e.metaKey || e.altKey || $p("lapis").classList.contains("buka")) return;
  const k = e.key.toUpperCase(), n = k.length === 1 ? Math.max(OB_HURUF.indexOf(k), "12345".indexOf(k)) : -1;
  if (n >= 0) obPilihPaket(n); else if (e.key === "ArrowRight") obPindah(1); else if (e.key === "ArrowLeft") obPindah(-1); else if (k === "R") obRagu(); else return;
  e.preventDefault();
});
function obTinggalkan() { clearInterval(OB.t); lepasPenjaga(); G.mode = "harian"; OB.pk = null; keluarGame(); bukaOba(); }
// predikat umum pesantren (bukan ketentuan juknis; juknis hanya menetapkan batas 80)
const _oxPredikat = (n) => (n >= 90 ? "مُمْتَازٌ" : n >= 80 ? "جَيِّدٌ جِدًّا" : n >= 65 ? "جَيِّدٌ" : "");
async function obKirimPaket(gugur) {
  const pk = OB.pk; if (!pk || pk.kirim) return; pk.kirim = true;
  clearInterval(OB.t); lepasPenjaga(); tutupLembar(); G.mode = "harian"; $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="ox"><div class="ox-sunyi"><div><span class="ox-lambang letup" style="width:76px;height:76px">${svgP(D.medali, 36)}</span><p style="font-weight:800;margin:16px 0 4px">Mengirim & menilai jawaban…</p><small style="color:#c7d3f0">Jangan tutup aplikasi dulu</small></div></div></div>`;
  try {
    const r = await kirim("obaKirim", { p: pk.pid, jawab: pk.jawab, k: G.keluar, gugur });
    ["j:", "k:", "r:"].forEach((x) => lsP.set(_obKunciLs(x + pk.pid), null));
    const peta = Object.fromEntries((r.rinci || []).map((h) => [h.id, h])), K = 2 * Math.PI * 72, kosong = r.kosong || 0, w = r.lulus ? "#34d399" : "#e3b341";
    $p("app").innerHTML = `<div class="ox"><div class="ox-badan" style="max-width:720px;padding-bottom:28px">
      <section class="ox-piagam"><span class="ox-lambang" style="margin:0 auto">${svgP(gugur ? D.bug : r.lulus ? D.piala : D.medali, 21)}</span><h2>${escP(pk.nama || "Hasil")}</h2><small>${escP([pk.judul, pk.tahap, pk.jenjang].filter(Boolean).join(" · "))}</small>
        <div class="ox-cincin"><svg width="164" height="164" viewBox="0 0 164 164"><circle cx="82" cy="82" r="72" stroke="rgba(255,255,255,.14)"/><circle class="ox-i" id="ox-cin" cx="82" cy="82" r="72" stroke="${w}" stroke-dasharray="${K}" stroke-dashoffset="${K}"/></svg><div><b id="ox-nilai">0</b><span>dari 100</span></div></div>
        ${!gugur && _oxPredikat(r.nilai) ? `<div class="ox-pred">${_oxPredikat(r.nilai)}</div>` : ""}<span class="ox-lulus" style="background:${gugur ? "#c81e3a" : r.lulus ? "#0f9f6e" : "rgba(255,255,255,.14)"}">${gugur ? "Dihentikan: keluar aplikasi 5 kali" : r.lulus ? "Mencapai batas lolos OBA (80)" : "Belum mencapai batas lolos 80, terus berlatih!"}</span></section>
      <section class="ox-kertas ox-pad"><div class="ox-hit" style="grid-template-columns:repeat(4,1fr)">${[[r.b, "Benar", "#e3f6ee", "#08714c"], [Math.max(0, r.n - r.b - kosong), "Salah", "#fde6ea", "#b3142f"], [kosong, "Kosong", "#eef1f7", "#55617f"], [obMenit(r.d * 1000), "Waktu", "#e8effe", "#1d4ed8"]].map(([v, t, bg, c]) => `<div style="background:${bg};color:${c}"><b style="font-size:20px">${v}</b><small>${t}</small></div>`).join("")}</div>
        ${r.perTopik ? `<h3 style="font-size:15px;margin-top:18px">Kekuatan per Materi</h3>${Object.entries(r.perTopik).sort((a, b) => b[1].b / b[1].n - a[1].b / a[1].n).map(([t, v]) => { const p = Math.round((v.b / v.n) * 100); return `<div class="ox-tp"><span>${escP(t)}</span><i><u style="width:${p}%;background:${p >= 80 ? "#0f9f6e" : p >= 60 ? "#e59a0c" : "#d92d4a"}"></u></i><span>${v.b}/${v.n}</span></div>`; }).join("")}` : ""}</section>
      ${r.rinci ? `<h3 style="margin:6px 2px 0;font-size:16px">Kunci & Pembahasan</h3>${pk.soal.map((s, k) => { const h = peta[s.id] || {}; return `<section class="ox-kertas ox-bahas" style="border-left-color:${h.benar ? "#0f9f6e" : h.j < 0 ? "#aab6d1" : "#d92d4a"}"><small style="font-weight:800;color:${h.benar ? "#08714c" : h.j < 0 ? "#55617f" : "#b3142f"}">${k + 1}. ${h.benar ? "Benar" : h.j < 0 ? "Tidak dijawab" : "Belum tepat"}</small><p style="margin:4px 0;font-size:13.5px;white-space:pre-line" dir="auto">${escP(s.tanya)}</p>${obTeks(s.teks)}${!h.benar && h.j >= 0 ? `<small style="display:block;color:#b3142f">✗ Jawabanmu: <span dir="auto">${escP(s.opsi[h.j] || "")}</span></small>` : ""}<small style="display:block;color:#08714c">✓ Jawaban benar: <b dir="auto">${escP(s.opsi[h.kunci] || "")}</b></small>${h.bahas ? `<p style="margin:5px 0 0;font-size:12.5px;line-height:1.6;color:#55617f" dir="${/[A-Za-z]/.test(h.bahas) ? "ltr" : "auto"}">${escP(h.bahas)}</p>` : ""}</section>`; }).join("")}` : `<p style="text-align:center;font-size:13px;color:#55617f;margin:4px 0">Kunci jawaban akan dibahas ustadz.</p>`}
      <button class="ox-tb utama" onclick="keluarGame();bukaOba()">${svgP(D.kiri, 17)}Kembali ke OBA</button></div></div>`;
    setTimeout(() => { const c = $p("ox-cin"); if (c) c.style.strokeDashoffset = K * (1 - r.nilai / 100); hitungNaik($p("ox-nilai"), r.nilai); }, 60);
    if (r.lulus && !gugur) konfeti(160);
  } catch (e) {
    pk.kirim = false;
    $p("app").innerHTML = `<div class="ox"><div class="ox-sunyi"><div style="max-width:340px"><span class="ox-lambang">${svgP(D.bug, 21)}</span><h2 style="color:#fff;font-size:19px;margin:14px 0 4px">Jawaban belum terkirim</h2><p style="font-size:13.5px;line-height:1.6;color:#c7d3f0">${escP(e.message)}<br>Jawabanmu masih tersimpan di HP ini.</p><button class="ox-tb kirim" style="width:100%" onclick="obKirimPaket(${!!gugur})">${svgP(OX_D.kirim, 17)}Coba Kirim Lagi</button></div></div></div>`;
    return;
  }
  OB.pk = null;
}

// ════════════ FAHMUL MASMU' (menyimak) ════════════
// 1) dengar rekaman (batas putar dari ustadz) → 2) tulis ulang dari nol → 3) soal pemahaman (kunci di akhir) → 4) hasil: persentase & naskah per kata
const OMS = { m: null, putar: 0, tulis: "", i: 0, jawab: [], mulai: 0, audio: null, kirim: false };
async function obMasmu(id) {
  tutupLembar();
  let m; try { m = await api("obaMasmu", { id }); } catch (e) { return toastP(e.message); }
  Object.assign(OMS, { m, putar: 0, tulis: "", i: 0, jawab: [], mulai: Date.now(), kirim: false });
  try { if (OMS.audio) OMS.audio.pause(); } catch (e) {}
  OMS.audio = new Audio(m.audio); OMS.audio.preload = "auto";
  OMS.audio.addEventListener("timeupdate", obMsBar); OMS.audio.addEventListener("ended", () => { obMsBar(); obMsTombol(); });
  OMS.audio.addEventListener("error", () => toastP("Rekaman belum bisa diputar. Periksa internet."));
  G.mode = "obaMasmu"; pasangPenjaga(); obMsTulis();
}
const _msSisa = () => (OMS.m.putar ? Math.max(0, OMS.m.putar - OMS.putar) : Infinity);
function obMsPutar() {
  const a = OMS.audio; if (!a) return;
  if (!a.paused) { a.pause(); return obMsTombol(); }
  const dariAwal = a.ended || a.currentTime < 0.5;
  if (dariAwal) { if (_msSisa() <= 0) return toastP("Kesempatan memutar rekaman sudah habis"); OMS.putar++; a.currentTime = 0; }
  a.play().catch(() => toastP("Rekaman belum bisa diputar")); getar(12); setTimeout(obMsTombol, 50);
}
function obMsBar() { const a = OMS.audio, b = $p("ms-bar"); if (a && b && a.duration) b.style.width = (a.currentTime / a.duration) * 100 + "%"; const t = $p("ms-waktu"); if (t && a && a.duration) t.textContent = obMenit((a.duration - a.currentTime) * 1000); }
function obMsTombol() {
  const a = OMS.audio, b = $p("ms-tb"), s = $p("ms-sisa"); if (!b || !a) return;
  b.innerHTML = svgP(a.paused ? D.putar : "M7 5h3v14H7zM14 5h3v14h-3z", 30);
  if (s) s.textContent = OMS.m.putar ? `Sisa putar: ${_msSisa()} dari ${OMS.m.putar}` : "Boleh diputar berulang";
}
function obMsTulis() {
  const m = OMS.m;
  kerangkaGame("Fahmul Masmu'", "MENYIMAK · TULIS ULANG", `<div class="kartu kaca masuk" style="text-align:center;padding:18px 14px">
      <b class="${_obAr(m.judul) ? "quran" : ""}" style="display:block;color:var(--tx);font-size:${_obAr(m.judul) ? 22 : 15}px;line-height:1.6">${escP(m.judul)}</b>${m.sumber ? `<small style="color:#5a5474">${escP(m.sumber)}</small>` : ""}
      <button id="ms-tb" class="ic ic2 pegas" style="width:78px;height:78px;border-radius:26px;border:0;margin:14px auto 8px;display:flex" aria-label="Putar rekaman" onclick="obMsPutar()">${svgP(D.putar, 30)}</button>
      <div class="bar" style="background:rgba(0,0,0,.06);height:6px;margin:6px 0"><i id="ms-bar" style="width:0%;background:linear-gradient(90deg,var(--c2a),var(--c2b));transition:width .25s linear"></i></div>
      <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#5a5474;font-weight:700"><span id="ms-sisa"></span><span id="ms-waktu"></span></div></div>
    <div class="kartu kaca" style="padding:12px"><b style="color:var(--tx);font-size:13.5px">Tulis ulang yang kamu dengar</b><small style="display:block;color:#5a5474;margin:2px 0 8px">Pakai papan ketik Arab. Naskah kira-kira ${angkaP(m.nKata)} kata${m.harakat ? " · harakat ikut dinilai" : " · harakat tidak dinilai"}.</small>
      <textarea id="ms-tulis" dir="rtl" rows="7" class="quran" oninput="OMS.tulis=this.value;obMsHitung()" placeholder="اكتب ما سمعته هنا…" style="width:100%;box-sizing:border-box;border:2px dashed var(--c1a);border-radius:16px;padding:10px 12px;font-size:22px;line-height:1.9;background:rgba(255,255,255,.7);resize:vertical">${escP(OMS.tulis)}</textarea>
      <small id="ms-hitung" style="display:block;text-align:left;color:#5a5474;margin-top:4px"></small></div>
    <button class="tombol lebar" onclick="obMsLanjut()">${m.soal.length ? `Lanjut ke ${m.soal.length} Soal Pemahaman` : "Kirim Tulisan"} ${svgP(OB_D.kanan, 16)}</button>`, "tanyaKeluar()");
  obMsTombol(); obMsHitung();
}
function obMsHitung() { const el = $p("ms-hitung"); if (el) el.textContent = `${angkaP(OMS.tulis.split(/\s+/).filter(Boolean).length)} kata ditulis`; }
function obMsLanjut() {
  if (!OMS.tulis.trim()) return toastP("Tulis dulu yang kamu dengar");
  if (!/[\u0600-\u06FF]/.test(OMS.tulis)) return toastP("Tulis dengan huruf Arab ya");
  try { OMS.audio.pause(); } catch (e) {}
  if (!OMS.m.soal.length) return obMasmuKirim(false);
  OMS.i = 0; obMsSoal();
}
function obMsSoal() {
  const s = OMS.m.soal[OMS.i]; if (!s) return obMasmuKirim(false);
  kerangkaGame(`Soal ${OMS.i + 1} dari ${OMS.m.soal.length}`, "MENYIMAK · PEMAHAMAN", `<div class="kartu kaca masuk">
      <div style="display:flex;gap:4px;margin-bottom:12px">${OMS.m.soal.map((_, n) => `<i style="flex:1;height:6px;border-radius:6px;background:${n < OMS.i ? "var(--c2b)" : n === OMS.i ? "var(--c1b)" : "rgba(0,0,0,.08)"}"></i>`).join("")}</div>
      <p style="margin:0;font-size:15px;color:var(--tx);line-height:1.6;white-space:pre-line" dir="auto">${escP(s.tanya)}</p>${obTeks(s.teks, true)}</div>
    <div style="display:flex;flex-direction:column;gap:9px" class="urut">${s.opsi.map((o, n) => `<button class="pilihan kaca" id="ms-op-${n}" onclick="obMsJawab(${n})"><span class="ic ic${(n % 4) + 1} huruf">${OB_HURUF[n]}</span><span class="${_obAr(o) ? "quran" : ""}" dir="auto" style="flex:1;text-align:${_obAr(o) ? "right" : "left"};font-weight:700;font-size:${_obAr(o) ? 22 : 14}px">${escP(o)}</span></button>`).join("")}</div>
    <p style="margin:10px 0 0;text-align:center;font-size:12px;color:#5a5474">Benar atau salah baru terlihat di akhir.</p>`, "tanyaKeluar()");
}
function obMsJawab(n) {
  if (OMS.jawab[OMS.i] != null) return; OMS.jawab[OMS.i] = n; getar(12);
  const el = $p("ms-op-" + n); if (el) el.classList.add("dipilih", "letup");
  document.querySelectorAll(".pilihan").forEach((b) => (b.disabled = true));
  setTimeout(() => { if (G.mode !== "obaMasmu") return; OMS.i++; obMsSoal(); }, 320);
}
function obMasmuBatal() { try { OMS.audio.pause(); } catch (e) {} lepasPenjaga(); G.mode = "harian"; keluarGame(); bukaOba(); }
async function obMasmuKirim(gugur) {
  if (OMS.kirim) return; OMS.kirim = true;
  try { OMS.audio.pause(); } catch (e) {}
  lepasPenjaga(); tutupLembar(); G.mode = "harian";
  const m = OMS.m, b = m.soal.filter((s, k) => OMS.jawab[k] === s.kunci).length;
  kerangkaGame("Hasil Menyimak", "FAHMUL MASMU'", `<div class="kartu kaca" style="text-align:center;padding:24px">Menilai tulisan…</div>`);
  let r;
  try { r = await kirim("obaMasmu", { id: m.id, tulis: OMS.tulis, b, gugur, d: Math.round((Date.now() - OMS.mulai) / 1000) }); }
  catch (e) { OMS.kirim = false; return kerangkaGame("Hasil Menyimak", "FAHMUL MASMU'", `<div class="kartu kaca" style="text-align:center;padding:20px">${icP(D.bug, 2, 56, 19, 25)}<p style="color:var(--tx);font-weight:800">Tulisan belum terkirim</p><p style="font-size:13px;color:#5a5474">${escP(e.message)}</p></div><button class="tombol lebar" onclick="obMasmuKirim(${gugur})">Coba Kirim Lagi</button><button class="tombol garis lebar" style="margin-top:8px;color:var(--dk)" onclick="keluarGame();bukaOba()">Kembali</button>`); }
  const w = r.persen >= 80 ? "#16a34a" : r.persen >= 60 ? "#d97706" : "#dc2626";
  const ST = { 1: "background:rgba(34,197,94,.16);color:#15803d", 2: "background:rgba(245,158,11,.2);color:#b45309", 0: "background:rgba(244,63,94,.14);color:#be123c;text-decoration:underline wavy rgba(244,63,94,.6)" };
  kerangkaGame("Hasil Menyimak", "FAHMUL MASMU'", `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(gugur ? D.bug : r.persen >= 80 ? D.piala : OB_D.dengar, gugur ? 2 : 3, 66, 22, 28)}
      <p style="margin:12px 0 0;font-size:12px;font-weight:800;color:#5a5474;letter-spacing:1px">KETEPATAN TULISAN</p><div class="letup" style="font-size:54px;font-weight:900;line-height:1.1;color:${w}">${gugur ? 0 : r.persen}%</div>
      <p style="margin:4px 0 0;color:var(--tx);font-size:13px">${gugur ? "Dihentikan: keluar aplikasi 2 kali" : `${r.benar} dari ${r.nKata} kata tepat${r.harakatSalah ? ` · ${r.harakatSalah} harakat keliru` : ""}${r.lebih ? ` · ${r.lebih} kata lebih` : ""}`}</p>
      ${r.nSoal ? `<p style="margin:4px 0 0;color:var(--tx);font-size:13px">Soal pemahaman: <b>${r.b} dari ${r.nSoal} benar</b></p>` : ""}
      <div style="display:flex;justify-content:center;gap:8px;margin-top:10px">${[["+" + angkaP(r.poin), "Poin"], [r.terbaik + "%", "Terbaik"]].map(([v, t], i) => `<div class="ic${i + 1}" style="border-radius:14px;padding:8px 14px;color:#fff"><b style="display:block;font-size:17px">${v}</b><small style="font-size:10.5px">${t}</small></div>`).join("")}</div></div>
    <p class="judul-bag" style="margin:12px 2px 6px">Naskah asli</p>
    <div class="kartu kaca" style="padding:12px"><div class="quran" style="font-size:22px;line-height:2.3;text-align:right">${r.kata.map((k) => `<span title="${k.st === 2 ? "Kamu menulis: " + escP(k.tulis) : ""}" style="border-radius:8px;padding:0 3px;${ST[k.st]}">${escP(k.w)}</span>`).join(" ")}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:11.5px;color:#5a5474"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(34,197,94,.5)"></i> tepat</span>${m.harakat ? `<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(245,158,11,.6)"></i> harakat keliru</span>` : ""}<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(244,63,94,.5)"></i> terlewat / salah tulis</span></div></div>
    <p class="judul-bag" style="margin:12px 2px 6px">Tulisanmu</p><div class="kartu kaca quran" style="padding:12px;font-size:20px;line-height:2;text-align:right;white-space:pre-wrap">${escP(OMS.tulis)}</div>
    ${m.soal.length ? `<p class="judul-bag" style="margin:12px 2px 8px">Kunci Soal Pemahaman</p>${m.soal.map((s, k) => { const j = OMS.jawab[k], ok = j === s.kunci; return `<div class="kartu kaca" style="padding:12px;border-left:4px solid ${ok ? "#22c55e" : "#f43f5e"}"><small style="font-weight:800;color:${ok ? "#16a34a" : "#dc2626"}">${k + 1}. ${ok ? "Benar" : j == null ? "Tidak dijawab" : "Belum tepat"}</small><p style="margin:4px 0 0;font-size:13px;color:var(--tx);white-space:pre-line" dir="auto">${escP(s.tanya)}</p>${obTeks(s.teks)}${!ok && j != null ? `<small style="display:block;color:#dc2626">✗ Jawabanmu: <span dir="auto">${escP(s.opsi[j])}</span></small>` : ""}<small style="display:block;color:#16a34a">✓ Jawaban benar: <b dir="auto">${escP(s.opsi[s.kunci])}</b></small>${s.bahas ? `<p style="margin:4px 0 0;font-size:12px;color:#5a5474" dir="${/[A-Za-z]/.test(s.bahas) ? "ltr" : "auto"}">${escP(s.bahas)}</p>` : ""}</div>`; }).join("")}` : ""}
    <div class="grid2" style="margin-top:10px"><button class="tombol garis" style="color:var(--dk)" onclick="keluarGame();bukaOba()">Kembali</button><button class="tombol" onclick="obMasmu('${m.id}')">Ulangi</button></div>`);
  if (!gugur && r.persen >= 80) konfeti(140);
}

// ════════════ HIWAR (percakapan dua arah, dinilai dari ucapan) ════════════
// Santri memilih tokoh A / B / Berdua (dua santri bergantian di satu HP). Baris tokoh lawan muncul sendiri; baris tokohnya harus DIUCAPKAN.
// Seperti Sima'an Mandiri: kata menyala saat diucapkan benar, percakapan baru berlanjut bila baris sudah sesuai (≥ 80% kata, urut).
const HW = { h: null, peran: "A", sembunyi: true, i: 0, hasil: [], rek: null, cocok: 0, coba: 0, mulai: 0, aktif: false, t: null };
const _hwRapi = (w) => String(w || "").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\u0621-\u064A0-9]/g, "");
const _hwKata = (s) => String(s || "").split(/\s+/).filter((w) => _hwRapi(w));
function _hwMirip(a, b) {
  if (a === b) return true; if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, beda = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++beda > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return beda + (a.length - i) + (b.length - j) <= 1;
}
// berapa kata baris (urut dari awal) yang sudah terucap: kata dicari maju di hasil pengenalan suara
function _hwHitung(target, ucap) { const T = target.map(_hwRapi), U = _hwKata(ucap).map(_hwRapi); let j = 0, n = 0; for (const t of T) { let k = j; while (k < U.length && !_hwMirip(t, U[k])) k++; if (k < U.length) { n++; j = k + 1; } } return n; }
const _hwSR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
async function obHiwar(id) {
  tutupLembar();
  let h; try { h = await api("obaHiwar", { id }); } catch (e) { return toastP(e.message); }
  HW.h = h; try { if (HW.au) HW.au.pause(); } catch (e) {} HW.au = h.audio ? new Audio(h.audio) : null; if (HW.au) HW.au.preload = "auto";
  if (!_hwSR()) return lembar("Hiwar", kosongP(D.mik, "Belum Didukung di HP Ini", "Buka Portal Santri dengan Google Chrome agar ucapanmu bisa disimak sistem."));
  const tb = (k, judul, ket, w) => `<button class="kaca pegas" onclick="obHwMulai('${k}')" style="width:100%;border:0;border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;text-align:left">${icP(D.mik, w, 42, 14, 20)}<span style="flex:1"><b style="display:block;color:var(--tx);font-size:14px" dir="auto">${judul}</b><small style="color:#5a5474">${ket}</small></span></button>`;
  lembar("Pilih Peran", `<p class="${_obAr(h.judul) ? "quran" : ""}" style="margin:0 0 4px;text-align:center;font-weight:800;color:var(--tx);font-size:${_obAr(h.judul) ? 22 : 15}px">${escP(h.judul)}</p><p style="margin:0 0 12px;text-align:center;font-size:12px;color:#5a5474">${h.baris.length} baris percakapan${h.sumber ? " · " + escP(h.sumber) : ""}</p>
    ${tb("A", "Jadi " + escP(h.peran.A), `Kamu mengucapkan ${h.baris.filter((b) => b.p === "A").length} baris, lawan bicara dari aplikasi`, 1)}
    ${tb("B", "Jadi " + escP(h.peran.B), `Kamu mengucapkan ${h.baris.filter((b) => b.p === "B").length} baris, lawan bicara dari aplikasi`, 2)}
    ${tb("AB", "Berdua di satu HP", "Dua santri bergantian, semua baris diucapkan", 3)}
    <p style="margin:10px 0 6px;font-size:12px;font-weight:800;color:#5a5474">Cara tampil</p><div class="grid2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="hw-mode">${[[true, "Tarteel", "Kata muncul saat diucapkan benar"], [false, "Lihat Teks", "Teks terlihat, kata menyala hijau"]].map(([v, j, s]) => `<button type="button" class="kaca pegas" onclick="HW.sembunyi=${v};document.querySelectorAll('#hw-mode button').forEach(b=>b.style.boxShadow='');this.style.boxShadow='0 0 0 3px var(--c1b)'" style="border:0;border-radius:16px;padding:10px;text-align:left;${HW.sembunyi === v ? "box-shadow:0 0 0 3px var(--c1b)" : ""}"><b style="display:block;color:var(--tx);font-size:13.5px">${j}</b><small style="color:#5a5474;font-size:11.5px">${s}</small></button>`).join("")}</div>
    <p style="margin:8px 0 0;font-size:11.5px;color:#5a5474">Izinkan mikrofon saat diminta. Ucapkan dengan jelas; kata akan menyala hijau bila sudah tepat.</p>`);
}
function obHwMulai(peran) {
  tutupLembar(); Object.assign(HW, { peran, i: 0, hasil: [], mulai: Date.now(), aktif: true, coba: 0, cocok: 0, bicara: -1 });
  obHwGambar(); setTimeout(obHwLangkah, 500);
}
const _hwSaya = (b) => HW.peran === "AB" || b.p === HW.peran;
// warna tokoh: putra biru & toska, putri ungu & merah muda (tidak ada pink di hiwar putra)
const HW_TEMA = { Pa: { A: ["#1d4ed8", "#3b82f6", "#dbeafe"], B: ["#0f766e", "#14b8a6", "#ccfbf1"] }, Pi: { A: ["#6d28d9", "#a78bfa", "#ede9fe"], B: ["#be185d", "#f472b6", "#fce7f3"] } };
const _hwTema = () => HW_TEMA[HW.h && HW.h.untuk === "Pi" ? "Pi" : "Pa"];
const _hwInisial = (n) => escP([...String(n || "?").replace(/[\u064B-\u065F\u0670]/g, "")][0] || "?");
// suasana latar per tema hiwar (kunci sama dengan BS_TEMA di bank-soal.js): [nama tempat, warna atas, warna bawah, warna obrolan, benda-benda]
const HW_SUASANA = { kenal: ["Perkenalan", "#0e7490", "#083344", "#ecfeff", "🤝👋🌍✈️🗺️"], keluarga: ["Ruang Keluarga", "#b45309", "#3b1d08", "#fff7ed", "🛋️🖼️🌿💡📺"], rumah: ["Rumah", "#15803d", "#052e16", "#f0fdf4", "🏠🛏️🚪🔑🌿"],
  sekolah: ["Ruang Kelas", "#1d4ed8", "#172554", "#eff6ff", "🏫📚✏️📐🎒"], masjid: ["Masjid", "#047857", "#022c22", "#ecfdf5", "🕌🌙📿✨🤲"], makan: ["Ruang Makan", "#c2410c", "#431407", "#fff7ed", "🍽️🍲🥤🍞🍉"], pasar: ["Pasar", "#ea580c", "#431407", "#fffbeb", "🛒🍎🥕⚖️🏷️"],
  harian: ["Kegiatan Harian", "#4338ca", "#1e1b4b", "#eef2ff", "⏰☀️🍳🚿🌙"], kerja: ["Tempat Kerja", "#475569", "#0f172a", "#f8fafc", "💼🏢💻🔧🩺"], sehat: ["Klinik", "#0f766e", "#042f2e", "#f0fdfa", "🏥🩺💊🌡️🚑"], jalan: ["Perjalanan", "#0369a1", "#082f49", "#f0f9ff", "✈️🚌🧳🗺️🚉"],
  cuaca: ["Alam & Cuaca", "#0284c7", "#0c4a6e", "#f0f9ff", "☀️☁️🌧️🌈🌳"], olahraga: ["Lapangan", "#16a34a", "#14532d", "#f0fdf4", "⚽🏀🏸🏃🥇"], perpus: ["Perpustakaan", "#9a3412", "#292524", "#fafaf9", "📚📖🔖✏️💡"], libur: ["Liburan", "#0891b2", "#164e63", "#ecfeff", "🏖️🌴⛱️📷🐚"],
  haji: ["Haji & Umrah", "#92400e", "#1c1917", "#fffbeb", "🕋🕌🤲🌙✨"], kota: ["Kota", "#475569", "#0f172a", "#f8fafc", "🏙️🚦🚕🏦📍"] };
const _hwSuasana = () => HW_SUASANA[HW.h && HW.h.tema] || null;
function _hwLatar(S) { // benda-benda suasana melayang pelan di belakang kartu panggilan
  if (!S) return "";
  const pos = [[19, 8, 30, -12], [72, 10, 28, 10], [27, 62, 26, 8], [62, 60, 34, -6], [92, 3, 20, 14]];
  return `<div class="hw-latar">${[...S[4].matchAll(/\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic}|\ufe0f)*/gu)].map((m, k) => pos[k] ? `<i style="left:${pos[k][0]}%;top:${pos[k][1]}%;font-size:${pos[k][2]}px;--r:${pos[k][3]}deg;animation-delay:${k * 0.7}s">${m[0]}</i>` : "").join("")}</div><span class="hw-tempat">📍 ${escP(S[0])}</span>`;
}
function obHwGambar() {
  const h = HW.h, T = _hwTema(), n = h.baris.length, sampai = Math.min(HW.i, n - 1), giliran = h.baris[HW.i];
  const sayaGiliran = HW.aktif && giliran && _hwSaya(giliran), bicaraP = HW.bicara >= 0 ? h.baris[HW.bicara].p : sayaGiliran ? giliran.p : "";
  const av = (p, besar) => `<span class="hw-av${bicaraP === p ? " on" : ""}" style="--w1:${T[p][0]};--w2:${T[p][1]};width:${besar ? 58 : 34}px;height:${besar ? 58 : 34}px;font-size:${besar ? 26 : 16}px">${_hwInisial(h.peran[p])}</span>`;
  const label = (p) => (HW.peran === "AB" ? "" : HW.peran === p ? "kamu" : HW.au ? "suara asli" : "aplikasi");
  // kartu atas: dua tokoh saling berhadapan + titik kemajuan tiap baris
  const S = _hwSuasana();
  const atas = `<div class="kartu masuk hw-panggung"${S ? ` style="background:radial-gradient(120% 140% at 50% 0%,${S[1]} 0%,${S[2]} 75%)"` : ""}>${_hwLatar(S)}<div class="hw-tokoh">${av("A", 1)}<b dir="auto">${escP(h.peran.A)}</b><small>${label("A")}</small></div>
    <div class="hw-tengah"><small>${HW.bicara >= 0 ? "sedang berbicara…" : sayaGiliran ? "giliran " + escP(h.peran[giliran.p]) : HW.aktif ? "tersambung" : "selesai"}</small><span class="hw-gel${HW.bicara >= 0 || sayaGiliran ? " on" : ""}"><i></i><i></i><i></i><i></i><i></i></span>
      <div class="hw-titik">${h.baris.map((b, k) => `<i class="${HW.hasil[k] || (k < HW.i && !_hwSaya(b)) ? "ok" : k === HW.i ? "kini" : ""}" style="--w:${T[b.p][1]}"></i>`).join("")}</div></div>
    <div class="hw-tokoh">${av("B", 1)}<b dir="auto">${escP(h.peran.B)}</b><small>${label("B")}</small></div></div>`;
  const gel = h.baris.slice(0, sampai + 1).map((b, k) => {
    const kanan = b.p === "B", saya = _hwSaya(b), kini = k === HW.i && saya && HW.aktif, kata = _hwKata(b.t), w = T[b.p], hs = HW.hasil[k];
    const isi = kini ? kata.map((x, m) => `<span style="display:inline-block;transition:all .2s;border-radius:6px;padding:0 2px;${m < HW.cocok ? "color:#15803d;background:rgba(34,197,94,.18)" : HW.sembunyi ? "color:#64748b;filter:blur(7px);opacity:.5" : "color:#94a3b8"}">${escP(x)}</span>`).join(" ") : escP(b.t);
    return `<div class="hw-baris${kanan ? " kanan" : ""}${k === sampai ? " masuk" : ""}">${av(b.p)}<div class="hw-bubble${kini ? " kini" : ""}" style="--w1:${w[0]};--w2:${w[1]};--w3:${w[2]}">
      <small><span dir="auto">${escP(h.peran[b.p])}</span>${kini ? `<span class="hw-tag">giliranmu</span>` : ""}${!kini && _hwKlip(b) && !saya ? `<button class="hw-ulang" onclick="obHwDengarLagi(${k})" aria-label="Putar lagi">${svgP(OB_D.dengar, 12)}</button>` : ""}${hs ? `<span class="hw-skor" style="color:${hs.lewat ? "#d97706" : "#16a34a"}">${hs.lewat ? "dilewati" : "✓ " + Math.round(hs.skor * 100) + "%"}</span>` : ""}</small>
      <div class="quran">${isi}</div></div></div>`;
  }).join("");
  const dok = sayaGiliran ? `<div class="kartu kaca hw-dok masuk"><button class="hw-mik" onclick="obHwUlang()" aria-label="Dengarkan ulang">${svgP(D.mik, 30)}<i></i><i></i></button>
      <p id="hw-status">Ucapkan baris ${escP(h.peran[giliran.p])}</p><small id="hw-dengar" class="quran"></small>
      <div class="hw-aksi">${_hwKlip(giliran) ? `<button style="--w:13,148,136" onclick="obHwContoh()">${svgP(OB_D.dengar, 15)} Contoh</button>` : ""}<button style="--w:217,119,6" onclick="obHwUlang()">${svgP(D.ulang, 15)} Ulangi</button><button style="--w:100,116,139" onclick="obHwLewati()">Lewati ${svgP(OB_D.kanan, 15)}</button></div></div>` : "";
  kerangkaGame(`Baris ${Math.min(HW.i + 1, n)} dari ${n}`, "HIWAR · " + (HW.peran === "AB" ? "BERDUA" : "JADI " + escP(h.peran[HW.peran]).toUpperCase()), `${atas}<div class="kartu kaca hw-obrolan" id="hw-obrolan"${S ? ` style="background:linear-gradient(180deg,${S[3]},rgba(255,255,255,.85))"` : ""}>${gel}</div>${dok}`, "obHwKeluar()");
  const o = $p("hw-obrolan"); if (o && o.lastElementChild) setTimeout(() => o.lastElementChild.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
}
function obHwDengarLagi(k) { const b = HW.h.baris[k]; if (!_hwKlip(b) || HW.bicara >= 0) return; const lanjut = !!HW.rek; obHwBerhenti(); obHwPutarKlip(b, () => { if (lanjut && HW.aktif) obHwDengar(); }); }
function obHwLangkah() {
  if (!HW.aktif) return; const b = HW.h.baris[HW.i];
  if (!b) return obHwSelesai();
  HW.cocok = 0; HW.coba = 1; obHwGambar();
  if (!_hwSaya(b) && _hwKlip(b)) { HW.hasil[HW.i] = null; HW.bicara = HW.i; obHwGambar(); obHwPutarKlip(b, () => { HW.bicara = -1; if (!HW.aktif) return; HW.i++; obHwLangkah(); }); return; } // lawan bicara bersuara (rekaman asli)
  if (!_hwSaya(b)) { HW.hasil[HW.i] = null; clearTimeout(HW.t); HW.t = setTimeout(() => { if (!HW.aktif) return; HW.i++; obHwLangkah(); }, 1200 + _hwKata(b.t).length * 420); return; } // baris lawan bicara
  obHwDengar();
}
function obHwDengar() {
  obHwBerhenti(); const SR = _hwSR(), b = HW.h.baris[HW.i], target = _hwKata(b.t); if (!SR || !b) return;
  const r = new SR(); HW.rek = r; r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1; let teks = "", dasar = HW.cocok; // dasar: kata yang sudah cocok sebelum sesi dengar ini (Chrome mulai ulang saat hening)
  r.onresult = (e) => {
    if (HW.rek !== r) return; let semua = "";
    for (let k = 0; k < e.results.length; k++) semua += " " + (e.results[k][0].transcript || "");
    teks = semua.trim(); const n = dasar + _hwHitung(target.slice(dasar), teks), d = $p("hw-dengar"); if (d) d.textContent = teks.split(/\s+/).slice(-8).join(" ");
    if (n > HW.cocok) { HW.cocok = n; getar(10); obHwWarnai(); }
    if (HW.cocok >= Math.ceil(target.length * 0.8) && HW.cocok > 0) obHwTerima(HW.cocok / target.length);
  };
  r.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { HW.aktif = false; toastP("Izinkan mikrofon untuk Portal Santri lalu coba lagi"); } };
  r.onend = () => { if (HW.rek === r && HW.aktif) setTimeout(() => { if (HW.rek === r && HW.aktif) { dasar = HW.cocok; try { r.start(); } catch (e) {} } }, 250); }; // Chrome berhenti saat hening: dengarkan lagi
  try { r.start(); } catch (e) {}
}
function obHwWarnai() { // perbarui warna kata tanpa menggambar ulang seluruh layar
  const o = $p("hw-obrolan"); if (!o) return; const gel = o.lastElementChild && o.lastElementChild.querySelectorAll(".quran span"); if (!gel) return;
  gel.forEach((s, n) => { if (n < HW.cocok && s.style.color !== "rgb(21, 128, 61)") { s.style.color = "#15803d"; s.style.background = "rgba(34,197,94,.18)"; s.style.filter = ""; s.style.opacity = ""; s.animate([{ transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" }); } });
}
function obHwBerhenti() { const r = HW.rek; HW.rek = null; if (r) { try { r.onend = null; r.abort(); } catch (e) {} } }
function obHwTerima(skor) {
  obHwBerhenti(); HW.hasil[HW.i] = { skor: Math.min(1, skor), coba: HW.coba }; getar([20, 40, 20]);
  const st = $p("hw-status"); if (st) st.textContent = "Tepat! بَارَكَ اللهُ فِيْكَ";
  setTimeout(() => { if (!HW.aktif) return; HW.i++; obHwLangkah(); }, 700);
}
function obHwUlang() { HW.coba++; HW.cocok = 0; obHwGambar(); obHwDengar(); }
function obHwLewati() { const b = HW.h.baris[HW.i], n = _hwKata(b.t).length; obHwBerhenti(); HW.hasil[HW.i] = { skor: (HW.cocok / n) * 0.5, coba: HW.coba, lewat: 1 }; HW.i++; obHwLangkah(); }
function obHwKeluar() {
  lembar("Berhenti Hiwar?", `<p style="margin-top:0;color:var(--tx)">Nilai hiwar ini tidak disimpan.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1;color:var(--dk)" onclick="tutupLembar()">Lanjut</button><button class="tombol" style="flex:1" onclick="tutupLembar();HW.aktif=false;clearTimeout(HW.t);obHwBerhenti();obHwHentiSuara();keluarGame();bukaOba()">Berhenti</button></div>`);
}
async function obHwSelesai() {
  HW.aktif = false; obHwBerhenti(); obHwHentiSuara(); clearTimeout(HW.t);
  const saya = HW.h.baris.map((b, k) => ({ b, k, hs: HW.hasil[k] })).filter((x) => _hwSaya(x.b));
  const nilai = Math.round(Math.max(0, saya.reduce((a, x) => a + ((x.hs && x.hs.skor) || 0) * 100 - Math.max(0, ((x.hs && x.hs.coba) || 1) - 1) * 5, 0) / Math.max(1, saya.length)));
  kerangkaGame("Hasil Hiwar", "HIWAR", `<div class="kartu kaca" style="text-align:center;padding:24px">Menyimpan nilai…</div>`);
  let r = null, galat = "";
  try { r = await kirim("obaHiwar", { id: HW.h.id, peran: HW.peran, nilai, d: Math.round((Date.now() - HW.mulai) / 1000) }); } catch (e) { galat = e.message; }
  const w = nilai >= 80 ? "#16a34a" : nilai >= 60 ? "#d97706" : "#dc2626";
  kerangkaGame("Hasil Hiwar", "HIWAR · " + (HW.peran === "AB" ? "BERDUA" : "JADI " + escP(HW.h.peran[HW.peran]).toUpperCase()), `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(nilai >= 80 ? D.piala : D.mik, 3, 66, 22, 28)}
      <p style="margin:12px 0 0;font-size:12px;font-weight:800;color:#5a5474;letter-spacing:1px">NILAI HIWAR</p><div class="letup" style="font-size:54px;font-weight:900;line-height:1.1;color:${w}">${nilai}</div>
      <p style="margin:4px 0 0;color:var(--tx);font-size:13px">${saya.filter((x) => x.hs && !x.hs.lewat).length} dari ${saya.length} baris tepat diucapkan${saya.some((x) => x.hs && x.hs.lewat) ? ` · ${saya.filter((x) => x.hs && x.hs.lewat).length} dilewati` : ""}</p>
      ${r ? `<div style="display:flex;justify-content:center;gap:8px;margin-top:10px">${[["+" + angkaP(r.poin || 0), "Poin"], [r.terbaik != null ? r.terbaik : nilai, "Terbaik"]].map(([v, t], i) => `<div class="ic${i + 1}" style="border-radius:14px;padding:8px 14px;color:#fff"><b style="display:block;font-size:17px">${v}</b><small style="font-size:10.5px">${t}</small></div>`).join("")}</div>` : galat ? `<p style="margin:10px 0 0;font-size:12.5px;color:#dc2626">${escP(galat)}</p>` : ""}</div>
    <p class="judul-bag" style="margin:12px 2px 8px">Rincian baris</p>
    ${saya.map((x) => `<div class="kartu kaca" style="padding:10px 12px;border-left:4px solid ${x.hs && !x.hs.lewat ? "#22c55e" : "#f59e0b"}"><small style="font-weight:800;color:#5a5474" dir="auto">${escP(HW.h.peran[x.b.p])} · ${x.hs ? (x.hs.lewat ? "dilewati" : `tepat ${Math.round(x.hs.skor * 100)}%${x.hs.coba > 1 ? ` · ${x.hs.coba} kali mencoba` : ""}`) : "-"}</small><div class="quran" style="font-size:20px;text-align:right;line-height:1.9">${escP(x.b.t)}</div></div>`).join("")}
    <div class="grid2" style="margin-top:10px"><button class="tombol garis" style="color:var(--dk)" onclick="keluarGame();bukaOba()">Kembali</button><button class="tombol" onclick="obHiwar('${HW.h.id}')">Ulangi</button></div>`);
  if (nilai >= 80) konfeti(140);
}
// ── rekaman asli: potongan per baris (baris.a = [mulai, selesai] detik) ──
const _hwKlip = (b) => !!(HW.au && b && Array.isArray(b.a));
function obHwPutarKlip(b, selesai) {
  const au = HW.au; if (!au) return selesai && selesai();
  clearInterval(HW.tk); clearTimeout(HW.t); let beres = false;
  const akhir = () => { if (beres) return; beres = true; clearInterval(HW.tk); clearTimeout(HW.t); try { au.pause(); } catch (e) {} setTimeout(() => selesai && selesai(), 350); };
  try { au.currentTime = b.a[0]; } catch (e) {}
  au.play().catch(() => { toastP("Ketuk layar untuk mengizinkan suara"); akhir(); });
  HW.tk = setInterval(() => { if (au.currentTime >= b.a[1] || au.ended) akhir(); }, 40);
  HW.t = setTimeout(akhir, (b.a[1] - b.a[0]) * 1000 + 2500); // cadangan bila rekaman macet
}
function obHwContoh() { // dengar contoh ucapan baris sendiri, lalu sistem menyimak lagi
  const b = HW.h.baris[HW.i]; if (!_hwKlip(b)) return; obHwBerhenti();
  const st = $p("hw-status"); if (st) st.textContent = "Dengarkan contohnya…";
  obHwPutarKlip(b, () => { if (!HW.aktif) return; const s = $p("hw-status"); if (s) s.textContent = "Sekarang giliranmu: ucapkan barisnya"; obHwDengar(); });
}
function obHwHentiSuara() { clearInterval(HW.tk); try { if (HW.au) HW.au.pause(); } catch (e) {} }
(function () { // gaya gelombang suara "sedang berbicara"
  const s = document.createElement("style");
  s.textContent = ".hw-gel{display:flex;gap:3px;align-items:center;height:22px}.hw-gel i{width:4px;height:6px;border-radius:3px;background:rgba(255,255,255,.75);transition:height .2s}.hw-gel.on i{animation:hwGel .9s ease-in-out infinite}.hw-gel.on i:nth-child(2){animation-delay:.15s}.hw-gel.on i:nth-child(3){animation-delay:.3s}.hw-gel.on i:nth-child(4){animation-delay:.45s}@keyframes hwGel{0%,100%{height:6px}50%{height:24px}}";
  s.textContent += ".hw-panggung{display:flex;align-items:center;gap:6px;padding:14px 10px;color:#fff;background:radial-gradient(120% 140% at 50% 0%,#1e3a8a 0%,#0f172a 70%);box-shadow:0 10px 26px rgba(15,23,42,.35);border-radius:24px;position:relative;overflow:hidden}.hw-panggung>.hw-tokoh,.hw-panggung>.hw-tengah{position:relative;z-index:1}"
    + ".hw-latar{position:absolute;inset:0;pointer-events:none}.hw-latar i{position:absolute;font-style:normal;opacity:.36;filter:saturate(1.2);transform:rotate(var(--r));animation:hwApung 6s ease-in-out infinite}@keyframes hwApung{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-6px) rotate(calc(var(--r) * -1))}}"
    + ".hw-tempat{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:2;font-size:10.5px;font-weight:800;letter-spacing:.3px;background:rgba(255,255,255,.16);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.22);border-radius:99px;padding:2px 10px;white-space:nowrap}.hw-panggung:has(.hw-tempat){padding-top:30px}"
    + ".hw-tokoh{flex:0 0 76px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}.hw-tokoh b{font-size:14px;line-height:1.2}.hw-tokoh small{font-size:10.5px;opacity:.7}"
    + ".hw-tengah{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px}.hw-tengah>small{font-size:11.5px;opacity:.85;font-weight:700}"
    + ".hw-av{position:relative;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;color:#fff;font-family:'Amiri','Scheherazade New',serif;font-weight:700;background:linear-gradient(145deg,var(--w2),var(--w1));box-shadow:0 4px 12px rgba(0,0,0,.18)}"
    + ".hw-av.on::after{content:'';position:absolute;inset:-5px;border-radius:50%;border:2px solid var(--w2);animation:hwCincin 1.4s ease-out infinite}@keyframes hwCincin{0%{transform:scale(.9);opacity:1}100%{transform:scale(1.35);opacity:0}}"
    + ".hw-titik{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}.hw-titik i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.22);transition:all .3s}.hw-titik i.ok{background:var(--w)}.hw-titik i.kini{background:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.25);transform:scale(1.2)}"
    + ".hw-obrolan{padding:12px;display:grid;gap:12px}.hw-baris{display:flex;gap:8px;align-items:flex-end}.hw-baris.kanan{flex-direction:row-reverse}"
    + ".hw-bubble{max-width:82%;border-radius:20px 20px 20px 6px;padding:8px 12px;background:linear-gradient(150deg,var(--w3),#fff);border:1px solid color-mix(in srgb,var(--w2) 30%,transparent);box-shadow:0 3px 10px rgba(15,23,42,.06)}.hw-baris.kanan .hw-bubble{border-radius:20px 20px 6px 20px}"
    + ".hw-bubble.kini{border:2px dashed var(--w2);box-shadow:0 0 0 4px color-mix(in srgb,var(--w2) 18%,transparent)}"
    + ".hw-bubble small{display:flex;gap:6px;align-items:center;font-weight:800;font-size:11px;color:var(--w1)}.hw-bubble .quran{font-size:23px;line-height:1.9;text-align:right;color:var(--tx)}"
    + ".hw-tag{background:var(--w1);color:#fff;border-radius:8px;padding:1px 7px;font-size:10px}.hw-skor{margin-left:auto}.hw-ulang{border:0;background:color-mix(in srgb,var(--w2) 18%,transparent);color:var(--w1);border-radius:8px;width:22px;height:20px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}"
    + ".hw-dok{text-align:center;padding:16px 14px}.hw-mik{position:relative;width:74px;height:74px;border-radius:50%;border:0;color:#fff;cursor:pointer;background:linear-gradient(145deg,#2563eb,#0d9488);box-shadow:0 10px 24px rgba(37,99,235,.35);display:inline-flex;align-items:center;justify-content:center}"
    + ".hw-mik i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(37,99,235,.5);animation:hwCincin 1.8s ease-out infinite}.hw-mik i+i{animation-delay:.9s}"
    + "#hw-status{margin:10px 0 2px;font-weight:800;color:var(--tx);font-size:15px}#hw-dengar{display:block;min-height:30px;color:#5a5474;font-size:18px}"
    + ".hw-aksi{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}.hw-aksi button{flex:1;min-width:92px;border:1px solid rgba(var(--w),.25);background:rgba(var(--w),.1);color:rgb(var(--w));border-radius:14px;padding:9px 10px;font-weight:800;font-size:13px;display:inline-flex;gap:6px;align-items:center;justify-content:center;cursor:pointer}.hw-aksi button:active{transform:scale(.96)}";
  document.head.appendChild(s);
})();
