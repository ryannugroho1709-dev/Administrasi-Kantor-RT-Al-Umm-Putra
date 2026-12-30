// ============================================================
//  PORTAL SANTRI — TANTANG TEMAN: adu cepat menjawab, langsung (menu Tahfizh)
//  Alur: ruang tunggu → tantang → gunting batu kertas → pemenang pilih peran → 5 giliran, tukar peran, 5 giliran.
//  Penyerang mencetak angka bila benar DAN (penjaga salah atau lebih lambat). Waktu dihitung di HP masing-masing sejak soal tampil.
//  Pilihan game (ttGame): Voli 3D (voli3d.html, putra & putri), atau yang lama: putra Pinalti 3D (pinalti3d.html), putri Taman Lentera. HP tanpa 3D = Taman Lentera.
//  Hemat Supabase: Realtime Broadcast tanpa database. Tersambung HANYA selama di ruang tunggu (maks 5 menit diam) atau bertanding.
//  Tiap giliran hanya 1 pesan per pemain. Hasil dikirim ke server 1 kali (functions/_tantang.js). Bot tidak memakai Supabase sama sekali.
//  Soal dibuat di HP dari benih yang sama (PEMBUAT di portal-murojaah.js), jadi soalnya tidak perlu dikirim.
// ============================================================
const TT = { info: null, soket: null, lobi: null, hadir: {}, ajak: null, masuk: null, main: null, pesan: 0 };
const TT_RONDE = 10, TT_DETIK = 20, TT_ISI = 10, TT_SAMBUNG = 8; // TT_ISI: orang per ruang tunggu (kabar masuk dikirim ke semua yang ada di ruang itu), TT_SAMBUNG: sambungan ruang tunggu per HP per hari
// tujuh level lawan COM: [nama, keterangan, peluang benar, tercepat & terlama menjawab (detik), waktu soal, warna]
const TT_LV = [["Beginner", "Pemula, sering salah", .35, 10, 18, 25, "#4fae72,#23703f"], ["Amateur", "Santai, masih banyak salah", .5, 8, 14, 22, "#35a39a,#146861"], ["Regular", "Lumayan, soal bervariasi", .64, 6.5, 11, 20, "#3a8fc9,#1a5690"], ["Professional", "Teliti dan cukup cepat", .77, 5, 9, 18, "#5b74d6,#2f3f98"], ["Top Player", "Jarang salah", .87, 4, 7, 16, "#8a5fd0,#532f97"], ["Superstar", "Cepat, banyak ayat mirip", .94, 3, 5.5, 14, "#d9693a,#98340f"], ["Legend", "Hampir tidak pernah salah", .985, 2.2, 4, 12, "#d6a11c,#855008"]];
const TT_TENANG = matchMedia("(prefers-reduced-motion:reduce)").matches, TT_SERI = "M5 9h14M5 15h14", TT_KALAH = "M4 7l6 6 4-4 6 7M20 11v5h-5";
const TT_IKON = "M13 2 4 14h6l-1 8 9-12h-6z";
const TT_TANGAN = { b: ["✊", "Batu"], g: ["✌️", "Gunting"], k: ["✋", "Kertas"] }, TT_KALAHKAN = { b: "g", g: "k", k: "b" };
const ttPutri = () => P.r === "Pi" || (P.r === "A" && /^p/i.test(String((P.data && P.data.santri && P.data.santri.jk) || "")));
const ttGame = () => (lsP.get("ps:tt:g", "voli") === "lama" ? "" : "voli"), ttLama = () => (ttPutri() ? "Taman Lentera" : "Pinalti"), ttNamaGame = (g) => (g === "voli" ? "Voli" : ttLama());
const TT_BOLA = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 12c-1.5-3.5-.8-6.5 1.5-8.800M12 12c3.800-.4 6.700.8 8.600 3.300M12 12c-2.300 3-5.200 4-8.300 3.200M8.200 4c-2 3-2.300 6-.9 9.300M20.900 10.5c-3-1.800-6-2-9.200-.8M14.300 20.700c2.100-2.700 2.700-5.600 1.800-8.600";
const ttKata = () => (TT.main && TT.main.g === "voli" && !TT.main.taman ? { serang: "Pemukul", jaga: "Penahan", masuk: "Smash masuk!", gagal: "Diblok!", s: "Smash bolanya", j: "Blok smashnya" } : TT.main && TT.main.taman ? { serang: "Penyala", jaga: "Penjaga Angin", masuk: "Menyala!", gagal: "Padam!", s: "Nyalakan lentera", j: "Tahan lenteranya" } : { serang: "Penendang", jaga: "Kiper", masuk: "GOL!", gagal: "Ditangkap!", s: "Cetak gol", j: "Jaga gawang" });
// riwayat pertemuan (dari data milik sendiri): m main, w menang, s seri, k kalah, r lima hasil terakhir [skor saya, skor lawan, juz, tanggal]
const ttTemu = (id) => { const t = (TT.info && TT.info.temu) || {}, [m, w, s] = (t.l || {})[id] || [0, 0, 0]; return { m, w, s, k: m - w - s, r: (t.r || []).filter((x) => x[0] === id).slice(0, 5).map((x) => x.slice(1)) }; };
const ttCatatTemu = (id, s, l, juz) => { const t = TT.info && TT.info.temu; if (!t) return; const o = (t.l = t.l || {})[id] || [0, 0, 0]; t.l[id] = [o[0] + 1, o[1] + (s > l ? 1 : 0), o[2] + (s === l ? 1 : 0)]; t.r = [[id, s, l, juz, ""], ...(t.r || [])]; };
const ttWsk = (s, l) => (s > l ? ["M", "m", "Menang"] : s === l ? ["S", "s", "Seri"] : ["K", "k", "Kalah"]);
const ttTidur = (ms) => new Promise((r) => setTimeout(r, ms));
const ttHash = async (s) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))).slice(0, 18))).replace(/\+/g, "-").replace(/\//g, "_");

// ════════════ SAMBUNGAN (WebSocket Supabase Realtime, tanpa pustaka) ════════════
function ttSoket(url, kunci) {
  const s = { ws: null, kanal: {}, tutup: false, ref: 0, antre: [], coba: 0 };
  const kirimMentah = (o) => { const t = JSON.stringify(o); if (s.ws && s.ws.readyState === 1) s.ws.send(t); else if (o.event !== "heartbeat" && o.event !== "phx_join") s.antre.push(t); };
  const gabung = (k) => { k.jr = String(++s.ref); k.siap = false; kirimMentah({ topic: k.topik, event: "phx_join", ref: k.jr, join_ref: k.jr, payload: { config: { broadcast: { ack: false, self: false }, presence: { key: k.kunci || "", enabled: !!k.kunci }, postgres_changes: [], private: false }, access_token: kunci } }); };
  function buka() {
    const ws = (s.ws = new WebSocket(url.replace(/^http/, "ws") + "/realtime/v1/websocket?vsn=1.0.0&apikey=" + encodeURIComponent(kunci)));
    ws.onopen = () => { if (s.ws !== ws) return; s.coba = 0; Object.values(s.kanal).forEach(gabung); };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; } const k = s.kanal[m.topic]; if (!k) return;
      if (m.event === "phx_reply" && m.ref === k.jr) {
        if (m.payload && m.payload.status === "ok") { k.siap = true; k.tunggu.splice(0).forEach((f) => f()); s.antre.splice(0).forEach((t) => ws.send(t)); if (k.lagi) k.lagi(); k.lagi = k.sambungLagi; }
        else if (k.gagal) k.gagal();
      } else if (m.event === "broadcast") { TT.pesan++; k.terima(m.payload && m.payload.payload); }
      else if (m.event === "presence_state") { TT.pesan++; if (k.hadir(m.payload, null) !== false) { TT.pesan++; kirimMentah({ topic: k.topik, event: "presence", ref: String(++s.ref), join_ref: k.jr, payload: { type: "presence", event: "track", payload: { x: 1 } } }); } }
      else if (m.event === "presence_diff") { TT.pesan++; k.hadir(m.payload.joins || {}, m.payload.leaves || {}); }
    };
    ws.onclose = () => { if (s.tutup || s.ws !== ws) return; Object.values(s.kanal).forEach((k) => (k.siap = false)); if (++s.coba > 8) { Object.values(s.kanal).forEach((k) => k.gagal && k.gagal()); return; } setTimeout(() => !s.tutup && buka(), Math.min(4000, 600 * s.coba)); };
  }
  s.t = setInterval(() => kirimMentah({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++s.ref) }), 25000);
  s.masuk = (nama, o) => { const k = Object.assign({ topik: "realtime:" + nama, tunggu: [], terima() {}, hadir() {} }, o); s.kanal[k.topik] = k; if (s.ws && s.ws.readyState === 1) gabung(k); k.kirim = (p) => { TT.pesan++; kirimMentah({ topic: k.topik, event: "broadcast", ref: String(++s.ref), join_ref: k.jr, payload: { type: "broadcast", event: "x", payload: p } }); }; k.pasti = () => new Promise((r) => (k.siap ? r() : k.tunggu.push(r))); k.keluar = () => { kirimMentah({ topic: k.topik, event: "phx_leave", ref: String(++s.ref), join_ref: k.jr, payload: {} }); delete s.kanal[k.topik]; }; return k; };
  s.putus = () => { s.tutup = true; clearInterval(s.t); try { s.ws.close(); } catch (e) {} };
  buka(); return s;
}
function ttPutus() { clearInterval(TT.jaga); clearTimeout(TT.tAjak); if (TT.soket) TT.soket.putus(); TT.soket = TT.lobi = TT.ajak = TT.masuk = null; TT.hadir = {}; }
addEventListener("pagehide", () => { if (TT.main) TT.main.kirim({ e: "pg" }); ttPutus(); });

// ════════════ RUANG TUNGGU ════════════
const TT_JUD = ["Tantang Teman", "ADU CEPAT LANGSUNG"];
const ttJuz = () => Math.max(1, Math.min(30, +lsP.get("ps:tt:juz", 30) || 30));
async function bukaTantang() {
  if (P.data && P.data.tutup) return layarTutup();
  ttGaya(); ttPutus(); kerangkaGame(...TT_JUD, `<div class="kartu kaca masuk" style="text-align:center;padding:26px;color:#5a5474">Memuat…</div>`, "ttKeluar()");
  try { TT.info = await api("tantang"); } catch (e) { return kerangkaGame(...TT_JUD, `<div class="kartu kaca masuk" style="text-align:center;padding:22px"><p style="margin:0 0 12px;color:var(--tx);font-weight:800">${escP(e.message)}</p><button class="tombol" onclick="bukaTantang()">Coba Lagi</button></div>`, "ttKeluar()"); }
  const i = TT.info, s = i.saya, bisa = i.lobi && !i.galat;
  if (i.perluJk) return kerangkaGame(...TT_JUD, `<div class="kartu kaca masuk"><p style="margin:0 0 12px;color:var(--tx);font-weight:800">Supaya bertemu lawan yang sesuai, kamu:</p><div class="grid2">${[["L", "Laki-laki", 1], ["P", "Perempuan", 2]].map(([k, n, w]) => `<button class="tombol" style="background:linear-gradient(150deg,var(--c${w}a),var(--c${w}b))" onclick="ttJk('${k}')">${n}</button>`).join("")}</div></div>`, "ttKeluar()");
  kerangkaGame(...TT_JUD, `
    <div class="kartu tt-hero masuk${ttPutri() ? " taman" : ""}"><div style="display:flex;gap:12px;align-items:center"><span class="tt-lambang">${svgP(TT_IKON, 30, 1.8)}</span><div style="flex:1;min-width:0"><b style="display:block;font-size:20px;line-height:1.2">Siapa lebih cepat?</b><small style="font-size:13px">Soal hafalan sama, jawab bersamaan</small></div></div>
      <div class="tt-angka">${[[s.w, "menang"], [s.s, "seri"], [i.hanyaBot ? "∞" : Math.max(0, i.batas - s.n), "sisa lawan teman"]].map(([v, t]) => `<div><b>${v}</b><small>${t}</small></div>`).join("")}</div>
      <label style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700">Juz yang diadu<select class="isian" id="tt-juz" style="flex:1;color:#173b45" onchange="lsP.set('ps:tt:juz',+this.value)">${[...Array(30)].map((_, n) => `<option value="${30 - n}" ${30 - n === ttJuz() ? "selected" : ""}>Juz ${30 - n}</option>`).join("")}</select></label>
      <div class="tt-game" role="group" aria-label="Pilih game">${[["voli", TT_BOLA, "Voli", "Smash dan blok"], ["lama", ttPutri() ? D.lampu : D.piala, ttLama(), ttPutri() ? "Nyalakan lentera" : "Tendang dan tangkap"]].map(([k, ik, n, t]) => `<button aria-pressed="${(ttGame() ? "voli" : "lama") === k}" onclick="ttPilihGame('${k}')">${svgP(ik, 24, 1.8)}<span><b>${n}</b><small>${t}</small></span></button>`).join("")}</div></div>
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 8px">Teman yang Siap</p><div id="tt-lobi" aria-live="polite">${bisa ? "" : `<p class="tt-ket">${escP(i.galat || "Akun ini hanya bisa mencoba melawan COM.")}</p>`}</div>${bisa ? `<button class="tombol garis lebar" style="margin-top:10px;color:#166534" onclick="ttAjakWa()">Ajak Teman Lewat WhatsApp</button>` : ""}</div>
    <div class="grid2 urut">${[["Lawan COM", "7 level, tanpa batas", D.putar, 1, "ttCom()"], ["Peringkat", "Menang terbanyak", D.piala, 3, "ttPeringkat()"], ...(isGuru() ? [] : [["Riwayat", "Menang & kalah lawan siapa", D.ceklis, 2, "ttRiwayat()"], ["Duel Bergantian", "Teman tidak perlu online", D.jam, 4, "ttKeluar();bukaDuel()"]])].map(([n, k, ik, w, f]) => `<button class="kaca pegas" onclick="${f}" style="border-radius:22px;padding:14px;text-align:left;display:flex;gap:10px;flex-direction:column">${icP(ik, w, 44, 15, 21)}<span><b style="display:block;font-size:14px;color:var(--tx)">${n}</b><small style="font-size:12.5px;color:#5a5474">${k}</small></span></button>`).join("")}</div>
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 6px">Cara Main</p>${["Kamu dan temanmu membuka halaman ini, lalu salah satu menantang.", `Gunting batu kertas. Yang menang memilih ${ttGame() ? "smash atau blok dulu" : "jadi " + (ttPutri() ? "penyala lentera atau penjaga angin" : "penendang atau kiper")}.`, "Soal muncul di kedua HP. Yang benar dan lebih cepat memenangkan giliran itu.", "Setelah 5 giliran, tukar peran. Angka terbanyak menang."].concat(i.hanyaBot ? [] : [`Main bersama teman dibatasi ${i.batas} kali sehari. Lawan COM tanpa batas.`]).map((t, n) => `<div class="tt-cara"><i>${n + 1}</i><span>${t}</span></div>`).join("")}<p class="tt-ket" style="margin-top:8px">Tidak menambah poin murojaah. Aturan jujur tetap berlaku: tanpa melihat mushaf.</p></div>`, "ttKeluar()");
  if (bisa) ttSambung();
}
function ttPilihGame(k) { lsP.set("ps:tt:g", k); const y = scrollY; document.querySelectorAll(".tt-game button").forEach((b, i) => b.setAttribute("aria-pressed", (i ? "lama" : "voli") === k)); getar(10); scrollTo(0, y); }
const ttCom = () => (ttGame() ? ttVoli() : ttPilihLevel());
// Voli lawan COM: game penuh di layar sendiri, tanpa batas dan tanpa server
function ttVoli() {
  if ($p("tt-voli")) return; ttPutus(); const e = document.createElement("div"); e.id = "tt-voli"; e.style.cssText = "position:fixed;inset:0;z-index:45;background:#071d22";
  const tutup = () => { clearTimeout(t); window.VOLI_DATA = null; e.remove(); document.documentElement.style.overflow = ""; }, ganti = () => { if (!e.isConnected) return; tutup(); lsP.set("ps:tt:g", "lama"); toastP("Voli belum bisa dibuka di HP ini. Coba game yang satunya."); bukaTantang(); }, t = setTimeout(ganti, 25000);
  window.VOLI_DATA = { jenis: ttPutri() ? "putri" : "putra", juz: ttJuz(), juzBaru: (j) => lsP.set("ps:tt:juz", j), siap: () => clearTimeout(t), biasa: ganti, keluar() { tutup(); bukaTantang(); } };
  e.innerHTML = `<iframe src="voli3d.html" title="Voli Sambung Ayat" allow="autoplay; fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`; document.body.appendChild(e); document.documentElement.style.overflow = "hidden";
}
async function ttJk(k) { try { await kirim("jk", { jk: k }); P.data.santri.jk = k; } catch (e) { return toastP(e.message); } bukaTantang(); }
function ttKeluar() { ttPutus(); keluarGame(); }
function ttSambung() {
  const i = TT.info, hr = i.lobi, c = lsP.get("tt:s", {}), n = c.h === hr ? c.n : 0; ttPutus(); TT.diam = Date.now();
  if (n >= TT_SAMBUNG) return ttLobiTidur("Kamu sudah sering membuka ruang tunggu hari ini. Lanjut besok, atau latihan melawan COM.", true);
  lsP.set("tt:s", { h: hr, n: n + 1 }); TT.soket = ttSoket(i.url, i.kunci); ttLobiMasuk(1);
  TT.jaga = setInterval(() => { // lepas sambungan bila halaman ditinggalkan, HP disimpan, atau 5 menit diam
    if (TT.main) return; if (!$p("tt-lobi") && !document.querySelector(".tt-tunggu")) return ttPutus();
    if (document.hidden) TT.sembunyi = TT.sembunyi || Date.now(); else TT.sembunyi = 0;
    if ((TT.sembunyi && Date.now() - TT.sembunyi > 45e3) || Date.now() - TT.diam > 5 * 60e3) ttLobiTidur("Sambungan dihentikan supaya hemat.");
  }, 5000);
}
function ttLobiMasuk(no) {
  TT.no = no; const l = (TT.lobi = TT.soket.masuk(TT.info.lobi + (no > 1 ? "-" + no : ""), { kunci: P.akun.id, terima: ttLobiPesan, gagal: () => ttLobiTidur("Sambungan terputus. Periksa internet."),
    hadir(masuk, pergi) { if (!pergi && no < 20 && Object.keys(masuk).filter((x) => x !== P.akun.id).length >= TT_ISI) { l.keluar(); ttLobiMasuk(no + 1); return false; } if (!pergi) TT.hadir = {}; else Object.keys(pergi).forEach((id) => { if (!masuk[id]) delete TT.hadir[id]; }); Object.keys(masuk).forEach((id) => (TT.hadir[id] = 1)); ttLobiGambar(); } }));
  ttLobiGambar();
}
function ttLobiTidur(t, habis) { ttPutus(); const e = $p("tt-lobi"); if (e) e.innerHTML = `<p class="tt-ket">${t}</p>${habis ? "" : `<button class="tombol lebar" onclick="ttSambung()">Sambungkan Lagi</button>`}`; }
function ttLobiGambar() {
  const e = $p("tt-lobi"); if (!e || !TT.lobi) return; const t = TT.info.teman.filter((x) => TT.hadir[x.id]);
  e.innerHTML = (TT.no > 1 ? `<p class="tt-ket">Ruang tunggu ${TT.no}</p>` : "") + (!TT.lobi.siap ? `<p class="tt-ket">Menyambungkan…</p>` : t.length ? t.map((x) => `<div class="tt-teman"><span class="tt-huruf">${escP(x.nama.charAt(0))}</span><span style="flex:1;min-width:0"><b>${escP(x.nama)}</b><small>${escP(x.kelas)}${((t) => (t.m ? ` · menang ${t.w}, kalah ${t.k}` : ""))(ttTemu(x.id))}</small></span><button class="tombol" onclick="ttTantang('${escP(x.id)}')">Tantang</button></div>`).join("") : `<p class="tt-ket">Belum ada teman di sini. Ajak temanmu membuka menu Tantang Teman, namanya akan muncul sendiri.</p>`);
}
function ttAjakWa() {
  const t = `Assalamu'alaikum. Aku ${(P.data.santri || {}).nama || "temanmu"} mengajakmu adu cepat hafalan di Portal Santri. Buka portal, lalu Tahfizh, lalu Tantang Teman. Aku tunggu di sana ya:\n${location.origin}/portal?r=${encodeURIComponent(P.r || "Pa")}`;
  window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
}
const ttNama = (id) => (TT.info.teman.find((x) => x.id === id) || {}).nama;

// ── menantang & ditantang ──
async function ttTantang(id) {
  if (TT.ajak || TT.masuk || TT.main || !TT.lobi) return; TT.diam = Date.now(); const juz = ttJuz(), g = ttGame(); TT.ajak = { b: id };
  lembar("Menantang", `<div class="tt-tunggu"><b>${escP(ttNama(id))}</b><p>${ttNamaGame(g)}, Juz ${juz}. Menunggu jawaban…</p><button class="tombol garis lebar" onclick="ttBatalAjak()">Batalkan</button></div>`);
  try {
    const [r] = await Promise.all([kirim("tantangMulai", { lawan: id, juz }), muatJuz(juz)]); if (!TT.ajak || !TT.soket) return; r.g = g; TT.ajak = r;
    const k = ttRuang(r, "a"); await Promise.race([k.kanal.pasti(), ttTidur(8000).then(() => { throw new Error("Sambungan lambat. Coba lagi."); })]); if (TT.ajak !== r) return;
    TT.lobi.kirim({ e: "aj", ke: id, dari: r.a, id: r.id, t: r.t, juz, g, tanda: r.tanda });
    TT.tAjak = setTimeout(() => { if (TT.ajak === r) { ttBatalAjak(); toastP("Temanmu belum menjawab. Coba lagi nanti."); } }, 30000);
  } catch (e) { ttBatalAjak(); toastP(e.message); }
}
function ttBatalAjak() { clearTimeout(TT.tAjak); const r = TT.ajak; TT.ajak = null; if (r && r.ruang) r.ruang.kanal.keluar(); if (r && r.id && TT.lobi) TT.lobi.kirim({ e: "bt", ke: r.b, id: r.id }); tutupLembar(); }
function ttLobiPesan(m) {
  if (!m || m.ke !== P.akun.id || TT.main) return;
  if (m.e === "aj") {
    if (TT.ajak || TT.masuk || !ttNama(m.dari)) return TT.lobi.kirim({ e: "tk", ke: m.dari, id: m.id, s: 1 });
    const juz = Math.round(+m.juz); if (!(juz >= 1 && juz <= 30)) return; TT.masuk = m; TT.diam = Date.now(); getar(80); bunyi(true);
    lembar("Kamu Ditantang!", `<div class="tt-tunggu"><b>${escP(ttNama(m.dari))}</b><p>${ttNamaGame(m.g)}: adu cepat hafalan Juz ${juz}</p><div class="grid2"><button class="tombol" style="background:linear-gradient(150deg,#22a35a,#15703c)" onclick="ttTerima()">Terima</button><button class="tombol garis" style="color:#b91c1c" onclick="ttTolak()">Nanti Dulu</button></div></div>`);
    setTimeout(() => { if (TT.masuk === m && !m.jalan) { TT.masuk = null; tutupLembar(); } }, 30000);
  } else if (m.e === "bt" && TT.masuk && TT.masuk.id === m.id && !TT.masuk.jalan) { TT.masuk = null; tutupLembar(); toastP("Tantangan dibatalkan"); }
  else if (m.e === "tk" && TT.ajak && TT.ajak.id === m.id) { const r = TT.ajak; TT.ajak = null; clearTimeout(TT.tAjak); if (r.ruang) r.ruang.kanal.keluar(); tutupLembar(); toastP(m.s ? "Temanmu sedang sibuk" : "Temanmu belum bisa sekarang"); }
}
function ttTolak() { const m = TT.masuk; TT.masuk = null; tutupLembar(); if (m && TT.lobi) TT.lobi.kirim({ e: "tk", ke: m.dari, id: m.id }); }
async function ttTerima() {
  const m = TT.masuk; if (!m || m.jalan) return; m.jalan = true; lembar("Menyiapkan", `<div class="tt-tunggu"><p>Masuk ke pertandingan…</p></div>`);
  try {
    const isi = { id: m.id, a: m.dari, b: P.akun.id, t: m.t, juz: Math.round(+m.juz), g: m.g === "voli" ? "voli" : "", tanda: m.tanda }, [r] = await Promise.all([kirim("tantangMasuk", isi), muatJuz(isi.juz)]);
    if (!TT.soket) throw new Error("Sambungan terputus. Coba lagi."); const o = Object.assign(isi, r), k = ttRuang(o, "b"); await k.kanal.pasti(); k.kirim({ e: "ha" });
    if (!(await k.tunggu("ok0", 12000, 3000))) { k.kanal.keluar(); throw new Error("Temanmu tidak menjawab. Coba lagi."); }
    TT.masuk = null; ttMulai(k);
  } catch (e) { const x = TT.masuk; TT.masuk = null; tutupLembar(); toastP(e.message); if (x && TT.lobi) TT.lobi.kirim({ e: "tk", ke: x.dari, id: x.id }); }
}

// ── ruang tanding: pesan disimpan menurut kunci, jadi aman walau datang lebih awal, dobel, atau diminta ulang ──
function ttBuatMain(o, saya) {
  const M = { o, saya, lain: saya === "a" ? "b" : "a", juz: o.juz, kotak: {}, dengar: {}, akhir: [], skor: { a: 0, b: 0 }, hasil: [], pergi: false };
  M.terima = (m) => {
    if (!m || typeof m.e !== "string") return; if (m.e === "mt") return M.akhir.forEach((x) => M.kanal && M.kanal.kirim(x)); if (m.e === "pg") { M.pergi = true; return Object.values(M.dengar).forEach((f) => f(null)); }
    if (m.e === "ha" && saya === "a") { M.kirim({ e: "ok", k: 0 }); if (!M.jalan && TT.ajak === o) { clearTimeout(TT.tAjak); TT.ajak = null; ttMulai(M); } return; }
    const k = m.e + (m.k || 0); if (M.kotak[k]) return; M.kotak[k] = m; if (M.dengar[k]) M.dengar[k](m);
  };
  M.kirim = (m) => { if (m.e !== "mt" && m.e !== "pg") M.akhir = [...M.akhir, m].slice(-2); if (M.bot) M.bot(m); else M.kanal.kirim(m); };
  // menunggu pesan lawan; bila lama, minta dikirim ulang. null = lawan terputus
  M.tunggu = (k, ms, minta = 14000) => new Promise((r) => { if (M.kotak[k]) return r(M.kotak[k]); if (M.pergi) return r(null); const u = M.bot ? 0 : setInterval(() => M.kirim({ e: "mt" }), minta), t = setTimeout(() => M.dengar[k](null), ms); M.dengar[k] = (v) => { clearInterval(u); clearTimeout(t); delete M.dengar[k]; r(v); }; });
  return M;
}
function ttRuang(o, saya) { const M = ttBuatMain(o, saya); M.kanal = TT.soket.masuk(o.topik, { terima: M.terima, sambungLagi: () => { M.akhir.forEach((x) => M.kanal.kirim(x)); M.kirim({ e: "mt" }); } }); o.ruang = M; return M; }

// ════════════ SOAL (sama di kedua HP) ════════════
function ttSoal(juz, id, lv = 2) { // lv hanya untuk lawan COM; antar-teman selalu campuran baku
  const a = G.juzData[juz], rnd = benih(`tantang|${id}|${juz}`), soal = [], pakai = new Set(), urut = kocok(rnd, lv < 2 ? ["sambung", "sambung", "lengkapi", "lengkapi", "lengkapi", "lengkapi", "lengkapi", "tebak", "tebak", "tebak"] : lv > 4 ? ["sambung", "sambung", "sambung", "lengkapi", "awal", "awal", "awal", "mirip", "mirip", "mirip"] : ["sambung", "sambung", "sambung", "lengkapi", "lengkapi", "lengkapi", "awal", "awal", "tebak", "mirip"]); G._ingin = null;
  const ganda = (s) => { // potongan ayat yang muncul di lebih dari satu tempat punya lebih dari satu jawaban: jangan dipakai
    const f = s.jenis === "sambung" ? (x) => potong(x[3], 16, true) : s.jenis === "awal" ? (x) => potong(x[3], 4, true) : s.jenis === "tebak" ? (x) => potong(x[3], 12) : null;
    return f && a.filter((x) => polos(f(x)).join(" ") === polos(s.teks).join(" ")).length > 1;
  };
  for (let c = 0; soal.length < TT_RONDE && c < 400; c++) {
    const s = PEMBUAT[c < 200 ? urut[soal.length] : "lengkapi"](rnd, a); if (!s || !s.opsi || s.opsi.length < 3 || (pakai.has(s.ref[0]) && c < 300)) continue;
    if (new Set(s.opsi.map((o) => polos(o.t).join(" ") || o.t)).size < s.opsi.length || s.opsi.filter((o) => o.benar).length !== 1 || ganda(s)) continue;
    if (lv < 2 && s.opsi.length > 3) s.opsi.splice(s.opsi.findIndex((o) => !o.benar), 1); // dua level awal: tiga pilihan saja
    pakai.add(s.ref[0]); soal.push(s);
  }
  return soal;
}

// ════════════ PANGGUNG ════════════
function ttPanggung(M) { // hasil: { diam(), tembak(n, k, gol) → promise }
  const el = $p("tt-latar");
  const taman = () => { M.taman = true; const lentera = (h) => el.querySelectorAll(".tt-l").forEach((l, i) => { l.setAttribute("class", "tt-l"); if (h > 0 || (h === 0 && i % 2 === 0) || (h < 0 && i === 7)) setTimeout(() => l.classList.add("nyala"), TT_TENANG ? 0 : 160 + i * 130); else l.classList.add("padam"); }); el.innerHTML = ttTaman(); ttSkor(M); return { sisi() {}, akhir(h) { const q = $p("tt-seru"); if (q) q.hidden = true; lentera(h); }, diam() { const q = $p("tt-seru"); if (q) q.hidden = true; }, async tembak(n, k, gol, r, milik) { const l = $p("tt-l" + r); if (l) l.classList.add(gol ? "nyala" : "padam", milik); bunyi(gol); ttSeru(gol ? "Menyala!" : "Padam!"); await ttTidur(2300); } }; };
  const V = M.g === "voli", DT = V ? "VOLI_DATA" : "PINALTI_DATA", W3 = V ? "VOLI" : "PINALTI"; if (ttPutri() && !V) return Promise.resolve(taman());
  return new Promise((beres) => {
    let usai = null, siap = false; const gagal = () => { if (siap === "x") return; const u = usai; siap = "x"; clearTimeout(t); window[DT] = null; const g = taman(); if (M.panggung) M.panggung = g; beres(g); if (u) u(); }, t = setTimeout(gagal, 15000);
    window[DT] = { adu: true, jenis: ttPutri() ? "putri" : "putra", soal: [{ t: "", o: ["", "", "", ""], b: 0 }], usai() { const u = usai; usai = null; if (u) u(); }, biasa: gagal, siap() {
      if (siap) return; siap = true; clearTimeout(t); const W = el.querySelector("iframe").contentWindow;
      beres({ sisi: (jaga) => W[W3].adu.sisi(jaga), akhir: (h) => W[W3].adu.akhir(h), diam() { const a = $p("tt-soal").getBoundingClientRect(), b = $p("tt-bawah").getBoundingClientRect(); W[W3].adu.diam(innerHeight / 2 - (a.bottom + b.top) / 2); }, tembak: (n, k, gol) => new Promise((r) => { const j = setTimeout(() => { usai = null; r(); }, 9000); usai = () => { clearTimeout(j); r(); }; W[W3].adu.tembak(n, k, gol); }) });
    } };
    el.innerHTML = `<iframe src="${V ? "voli3d.html" : "pinalti3d.html"}" title="Lapangan" tabindex="-1" allow="autoplay"></iframe>`;
  });
}
function ttTaman() { // sepuluh lentera di dahan, tanpa tokoh
  const l = (i) => { const x = 40 + (i % 5) * 80, y = i < 5 ? 96 : 206; return `<g id="tt-l${i}" class="tt-l" transform="translate(${x} ${y})"><path d="M0-46V-20" stroke="#8b6a45" stroke-width="2"/><circle class="sinar" r="36"/><path class="kaca" d="M-13-16h26l5 24-7 14h-22l-7-14z"/><path d="M-15-16h30l-5-8h-20zM-11 22h22v5h-22z" fill="#6b4a2c"/><path class="api" d="M0-8c7 9 9 13 5 19a7 7 0 0 1-10 0c-4-6-2-10 5-19z"/></g>`; };
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M-20 56c90-22 330-26 440-6M-20 166c100-20 320-20 440-2" stroke="#5a3f2b" stroke-width="9" fill="none" stroke-linecap="round"/>${[...Array(26)].map((_, i) => `<path d="M${i * 17 - 10} ${(i % 2 ? 44 : 156) + (i * 7) % 12}q9-14 18 0q-9 8-18 0z" fill="${["#2f7d5b", "#3f9a6a", "#d987a4"][i % 3]}"/>`).join("")}${[...Array(10)].map((_, i) => l(i)).join("")}</svg>`;
}
function ttSeru(t) { const e = $p("tt-seru"); if (!e) return; e.textContent = t; e.hidden = true; void e.offsetWidth; e.hidden = false; }

// ════════════ PERTANDINGAN ════════════
const ttMenangLv = () => lsP.get("tt:lv:" + ((P.akun && P.akun.id) || ""), {}); // level yang pernah dikalahkan, disimpan di HP ini
function ttPilihLevel() {
  const w = ttMenangLv();
  lembar("Pilih Level COM", `<p class="tt-ket">Juz ${ttJuz()}. Makin tinggi levelnya, COM makin cepat dan teliti, dan waktumu makin pendek.</p><div class="tt-level">${TT_LV.map(([n, k, , , , d, c], i) => `<button onclick="ttBot(${i})"><i style="background:linear-gradient(150deg,${c})">${i + 1}</i><span><b>${n}</b><small>${k}</small></span><em class="${w[i] ? "ya" : ""}">${w[i] ? "Pernah menang" : d + " detik"}</em></button>`).join("")}</div>`);
}
function ttBot(lv) {
  if (!TT_LV[lv]) return ttPilihLevel(); tutupLembar();
  const L = TT_LV[lv], juz = ttJuz(), id = "bot-" + Math.random().toString(36).slice(2), M = ttBuatMain({ id, juz }, "a"); let kunci = "bgk"[Math.floor(Math.random() * 3)];
  ttPutus(); M.namaLawan = "COM " + L[0]; M.lv = lv; M.detik = L[5];
  M.bot = (m) => setTimeout(async () => {
    if (m.e === "j") { clearTimeout(M.tBot); if (M.jBot) M.jBot(); } // sudah dijawab: COM tidak ditunggu lama, waktunya tetap dicatat sesuai levelnya
    else if (m.e === "sk") { kunci = "bgk"[Math.floor(Math.random() * 3)]; M.terima({ e: "sk", k: m.k, h: await ttHash(kunci + "|bot") }); } else if (m.e === "sb") M.terima({ e: "sb", k: m.k, p: kunci, n: "bot" });
  }, 500 + Math.random() * 900);
  M.botPeran = () => setTimeout(() => M.terima({ e: "pr", p: Math.random() < 0.5 ? "serang" : "jaga" }), 1500);
  M.botJawab = (i, s) => { const w = (L[3] + Math.random() * (L[4] - L[3])) * 1000, b = s.opsi.findIndex((o) => o.benar), n = Math.random() < L[2] ? b : (b + 1) % s.opsi.length; const kirim = () => { M.jBot = null; M.terima({ e: "j", k: i, n, w: Math.round(w) }); }; M.jBot = kirim; M.tBot = setTimeout(kirim, w); };
  muatJuz(juz).then(() => ttMulai(M)).catch(() => toastP("Data juz belum bisa dimuat. Periksa internet."));
}
async function ttMulai(M) {
  if (M.jalan || TT.main) return; M.jalan = true; M.g = M.o.g; TT.main = M; tutupLembar(); clearTimeout(TT.tAjak);
  if (TT.lobi) { TT.lobi.keluar(); TT.lobi = null; } // tidak lagi menerima kabar ruang tunggu
  if (!M.bot) M.namaLawan = ttNama(M.o[M.lain]) || "Lawan"; ttGaya();
  const el = document.createElement("div"); el.id = "tt-main"; if (ttPutri()) el.className = "taman";
  el.innerHTML = `<div id="tt-latar"></div><div class="tt-hud"><div class="tt-atas"><div class="tt-skor"><span id="tt-ns">Kamu</span><b id="tt-s">0 : 0</b><span id="tt-nl">${escP(M.bot ? TT_LV[M.lv][0] : M.namaLawan)}</span></div><button class="tt-x" aria-label="Berhenti" onclick="ttTanyaHenti()">${svgP("M6 6l12 12M18 6 6 18", 20, 2.4)}</button></div><div id="tt-soal"></div><div id="tt-tengah"></div><div id="tt-bawah"></div></div><div id="tt-seru" role="status" hidden></div>`;
  document.body.appendChild(el); document.documentElement.style.overflow = "hidden"; if (window.tandaGame) el.querySelector("#tt-latar").after(tandaGame(el, "#tt-main .tt-skor,#tt-soal .tt-kartu,#tt-main .tt-tamat"));
  const putus = () => { throw { putus: true }; }, cek = (v) => (TT.main !== M ? putus() : v || putus());
  try {
    M.soal = ttSoal(M.juz, M.o.id, M.lv); if (M.soal.length < TT_RONDE) throw { galat: "Soal juz ini belum cukup. Pilih juz lain." };
    const siapPanggung = ttPanggung(M).then((p) => (M.panggung = p));
    if (!M.bot) { await ttKartuTemu(M); cek(true); }
    // ── gunting batu kertas: janji (hash) dulu, baru dibuka, jadi tidak ada yang bisa mengintip ──
    let pemenang = null;
    for (let k = 0; !pemenang; k++) {
      const p = await ttSuit(k); cek(true); const n = Math.random().toString(36).slice(2, 10); M.kirim({ e: "sk", k, h: await ttHash(p + "|" + n) }); const h = cek(await M.tunggu("sk" + k, 40000));
      M.kirim({ e: "sb", k, p, n }); const l = cek(await M.tunggu("sb" + k, 20000)); if (!TT_TANGAN[l.p] || (await ttHash(l.p + "|" + l.n)) !== h.h) throw { galat: "Data lawan tidak cocok. Pertandingan dihentikan." };
      const seri = l.p === p, menang = TT_KALAHKAN[p] === l.p; $p("tt-tengah").innerHTML = `<div class="tt-suit hasil"><div><span>${TT_TANGAN[p][0]}</span><small>Kamu</small></div><div><span>${TT_TANGAN[l.p][0]}</span><small>${escP(M.namaLawan)}</small></div></div><p class="tt-kata">${seri ? "Seri, ulangi lagi" : menang ? "Kamu menang!" : "Lawan menang"}</p>`; if (!seri) bunyi(menang); await ttTidur(1900); cek(true);
      if (!seri) pemenang = menang ? M.saya : M.lain;
    }
    await siapPanggung; cek(true); let peran;
    if (pemenang === M.saya) { peran = await ttPeran(); cek(true); M.kirim({ e: "pr", p: peran }); M.dulu = peran === "serang" ? M.saya : M.lain; }
    else { $p("tt-tengah").innerHTML = `<p class="tt-kata">${escP(M.namaLawan)} sedang memilih peran…</p>`; if (M.bot) M.botPeran(); peran = cek(await M.tunggu("pr0", 40000)).p; M.dulu = peran === "serang" ? M.lain : M.saya; }
    M.t0 = Date.now();
    for (let i = 0; i < TT_RONDE; i++) await ttRonde(M, i, cek);
    // ── selesai: kedua HP menyepakati skor, satu yang mengirim ke server ──
    const sa = M.skor.a, sb = M.skor.b; let catat = "";
    if (!M.bot) {
      $p("tt-tengah").innerHTML = `<p class="tt-kata">Menyimpan hasil…</p>`; M.kirim({ e: "sp", h: await ttHash(`${M.o.kode}|${sa}:${sb}`) }); const l = cek(await M.tunggu("sp0", 25000)), aku = sa === sb ? M.saya === "a" : (sa > sb) === (M.saya === "a");
      if (aku) { try { await kirim("tantangSelesai", { id: M.o.id, a: M.o.a, b: M.o.b, t: M.o.t, juz: M.juz, tanda: M.o.tanda, sa, sb, sepakat: l.h }); catat = "Hasil sudah dicatat"; } catch (e) { catat = e.message; } M.kirim({ e: "ct", c: catat }); M.tercatat = catat === "Hasil sudah dicatat"; await ttTidur(400); }
      else { const c = await M.tunggu("ct0", 12000, 20000); catat = c ? String(c.c).slice(0, 120) : "Hasil dikirim oleh HP temanmu"; M.tercatat = !c || catat === "Hasil sudah dicatat"; }
      if (M.tercatat) ttCatatTemu(M.o[M.lain], M.skor[M.saya], M.skor[M.lain], M.juz); ttPutus(); // sambungan dilepas sebelum adegan akhir
    }
    await ttAkhir(M); if (TT.main !== M) return; ttTutup(M); ttHasil(M, catat);
  } catch (e) {
    if (e instanceof Error) console.error(e); if (TT.main !== M) return; const pergi = M.pergi; if (!M.bot && !pergi) M.kirim({ e: "pg" }); await ttTidur(150); ttTutup(M);
    kerangkaGame("Pertandingan Berhenti", "TANTANG TEMAN", `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px">${icP(D.jam, 4, 62, 20, 28)}<h3 style="margin:14px 0 4px;color:var(--tx)">${e && e.galat ? "Tidak bisa dilanjutkan" : pergi ? "Temanmu keluar" : "Sambungan terputus"}</h3><p style="margin:0;color:#5a5474;font-size:14px">${escP((e && e.galat) || "Pertandingan ini tidak dicatat dan tidak mengurangi jatahmu.")}</p></div><button class="tombol lebar" onclick="bukaTantang()">Kembali ke Tantang Teman</button>`, "bukaTantang()");
  }
}
function ttTutup(M) { TT.main = null; clearTimeout(M.tBot); clearInterval(M.tSoal); ttPutus(); const e = $p("tt-main"); if (e) e.remove(); window.PINALTI_DATA = window.VOLI_DATA = null; document.documentElement.style.overflow = ""; }
function ttTanyaHenti() { if (TT.main && TT.main.lanjut) return TT.main.lanjut(); lembar("Berhenti Bertanding?", `<p style="margin:0 0 12px;color:var(--tx);font-size:14px">Pertandingan ini tidak akan dicatat untuk kalian berdua.</p><div class="grid2"><button class="tombol" onclick="tutupLembar()">Lanjut Main</button><button class="tombol garis" style="color:#b91c1c" onclick="ttHenti()">Berhenti</button></div>`); }
async function ttHenti() { const M = TT.main; tutupLembar(); if (!M) return; if (!M.bot) { M.kirim({ e: "pg" }); await ttTidur(200); } Object.values(M.dengar).forEach((f) => f(null)); ttTutup(M); bukaTantang(); }

// kartu pertemuan sebelum bertanding: berapa kali bertemu, siapa lebih sering menang, dan lima hasil terakhir
const ttMuka = (nama, w) => `<span class="tt-muka" style="background:linear-gradient(150deg,${w})">${escP(String(nama).charAt(0))}</span>`, TT_W1 = "#1f9d7a,#0c5a4d", TT_W2 = "#e08a1c,#9a4d0b";
function ttTemuIsi(t, nama) {
  const p = (n) => (t.m ? (n / t.m) * 100 : 0), bar = [[t.w, "m"], [t.s, "s"], [t.k, "k"]].filter(([n]) => n).map(([n, c]) => `<i class="${c}" style="width:${p(n)}%"></i>`).join("");
  return t.m ? `<div class="tt-h2h"><div><b class="m">${t.w}</b><small>menang</small></div><div><b>${t.s}</b><small>seri</small></div><div><b class="k">${t.k}</b><small>kalah</small></div></div><div class="tt-bar" role="img" aria-label="Kamu menang ${t.w}, seri ${t.s}, kalah ${t.k} dari ${t.m} tanding">${bar}</div>
    ${t.r.length ? `<div class="tt-lima"><small>${t.r.length > 1 ? t.r.length + " hasil terakhir" : "Hasil terakhir"}</small><div>${t.r.map(([a, b]) => { const [h, c, n] = ttWsk(a, b); return `<span class="${c}" aria-label="${n} ${a} lawan ${b}"><b>${h}</b><em>${a}:${b}</em></span>`; }).join("")}</div></div>` : ""}` : `<p class="tt-pertama">Belum pernah bertanding dengan ${escP(nama)}. Bismillah, ini yang pertama!</p>`;
}
async function ttKartuTemu(M) {
  const id = M.o[M.lain], t = ttTemu(id), saya = (P.data.santri || {}).nama || "Kamu", T = $p("tt-tengah");
  T.innerHTML = `<div class="tt-vs"><p>Juz ${M.juz} · ${t.m ? `Pertemuan ke-${t.m + 1}` : "Pertemuan pertama"}</p><div class="tt-dua"><div class="kiri">${ttMuka(saya, TT_W1)}<b>${escP(saya)}</b><small>Kamu</small></div><strong>VS</strong><div class="kanan">${ttMuka(M.namaLawan, TT_W2)}<b>${escP(M.namaLawan)}</b><small>Lawan</small></div></div>${ttTemuIsi(t, M.namaLawan)}</div>`;
  bunyi(true); await ttTidur(t.m ? 5200 : 3800);
}
// adegan akhir: menang, kalah, atau seri
function ttAkhir(M) {
  const s = M.skor[M.saya], l = M.skor[M.lain], h = Math.sign(s - l), T = $p("tt-tengah"), B = $p("tt-bawah"), J = $p("tt-soal"); J.innerHTML = T.innerHTML = B.innerHTML = ""; $p("tt-main").classList.add("akhir", h > 0 ? "menang" : h ? "kalah" : "seri"); M.panggung.akhir(h);
  J.innerHTML = `<div class="tt-tamat"><b>${h > 0 ? "Kamu Menang!" : h ? "Kamu Kalah" : "Seri!"}</b><div>${s} : ${l}</div><p>${h > 0 ? "Alhamdulillah, hafalanmu kuat dan cepat." : h ? `${escP(M.namaLawan)} lebih cepat kali ini. Murojaah lagi, lalu balas!` : "Sama kuat. Salaman dulu, lalu tanding lagi."}</p></div>`;
  B.innerHTML = `<button class="tt-lanjut">Lihat Hasil</button>`; if (h > 0) { konfeti(160); bunyi(true); } else if (h < 0) bunyi(false);
  return new Promise((r) => { const j = setTimeout(() => M.lanjut(), 12000); M.lanjut = () => { clearTimeout(j); M.lanjut = null; r(); }; B.querySelector("button").onclick = () => M.lanjut && M.lanjut(); B.querySelector("button").focus({ preventScroll: true }); });
}
// pilihan dengan batas waktu: lewat waktunya, dipilihkan
const ttPilih = (tombol, detik, bawaan) => new Promise((r) => { let s = detik; const T = $p("tt-tengah"), t = setInterval(() => { const e = $p("tt-sisa"); if (!T.isConnected) return clearInterval(t), r(bawaan); if (e) e.textContent = --s; if (s <= 0) pilih(bawaan); }, 1000), pilih = (v) => { clearInterval(t); getar(15); r(v); }; T.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => pilih(b.dataset.v))); });
async function ttSuit(k) {
  $p("tt-tengah").innerHTML = `<p class="tt-kata">Gunting Batu Kertas</p><div class="tt-suit">${Object.entries(TT_TANGAN).map(([v, [i, n]]) => `<button data-v="${v}"><span>${i}</span><small>${n}</small></button>`).join("")}</div><p class="tt-kecil">Pilih dalam <b id="tt-sisa">12</b> detik. Pemenang memilih peran.</p>`;
  const v = await ttPilih(null, 12, "bgk"[Math.floor(Math.random() * 3)]); const T = $p("tt-tengah"); if (T) T.innerHTML = `<div class="tt-suit hasil"><div><span>${TT_TANGAN[v][0]}</span><small>Pilihanmu</small></div></div><p class="tt-kecil">Menunggu lawan memilih…</p>`; return v;
}
function ttPeran() {
  const q = ttKata(); $p("tt-tengah").innerHTML = `<p class="tt-kata">Kamu mulai sebagai apa?</p><div class="tt-suit dua"><button data-v="serang"><b>${q.serang}</b><small>${q.s}</small></button><button data-v="jaga"><b>${q.jaga}</b><small>${q.j}</small></button></div><p class="tt-kecil">Setelah 5 giliran, tukar peran. <b id="tt-sisa">12</b> detik.</p>`;
  return ttPilih(null, 12, "serang");
}
function ttSkor(M) { const e = $p("tt-s"); if (e) e.textContent = `${M.skor[M.saya]} : ${M.skor[M.lain]}`; }
async function ttRonde(M, i, cek) {
  const DT = M.detik || TT_DETIK, s = M.soal[i], serang = i < 5 ? M.dulu : M.dulu === "a" ? "b" : "a", aku = serang === M.saya, q = ttKata(), H = "ABCD", T = $p("tt-tengah"), J = $p("tt-soal"), B = $p("tt-bawah");
  M.panggung.sisi(!aku); J.innerHTML = B.innerHTML = ""; T.innerHTML = `<p class="tt-kecil">Giliran ${i + 1} dari ${TT_RONDE}${i === 5 ? ". Tukar peran!" : ""}</p><p class="tt-kata">Kamu ${aku ? q.serang : q.jaga}</p>`; await ttTidur(i % 5 ? 1100 : 2000); cek(true); T.innerHTML = "";
  J.innerHTML = `<div class="tt-kartu"><div class="tt-info"><span>${aku ? q.serang : q.jaga}, giliran ${i + 1}</span><b id="tt-det">${DT}</b></div><p>${s.tanya.replace("Dengarkan ayat ini, lalu pilih", "Pilih")}</p><div class="quran tt-ayat">${s.teksHtml || escP(s.teks)}</div><div class="tt-garis"><i style="animation-duration:${DT}s"></i></div></div>`;
  B.innerHTML = s.opsi.map((o, n) => `<button data-n="${n}"><b>${H[n]}</b><span class="${s.opsiLatin ? "" : "quran"}">${o.html ? o.t : escP(o.t)}</span></button>`).join(""); M.panggung.diam();
  const mulai = performance.now(); if (M.bot) M.botJawab(i, s);
  const jw = await new Promise((r) => { // sekali ketuk langsung terkunci
    const sudah = (n) => { clearInterval(M.tSoal); removeEventListener("keydown", tombol); r({ e: "j", k: i, n, w: Math.min(DT * 1000, Math.round(performance.now() - mulai)) }); }, tombol = (e) => { const n = H.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && n >= 0 && s.opsi[n] && !e.ctrlKey && !e.metaKey) sudah(n); };
    addEventListener("keydown", tombol); B.querySelectorAll("button").forEach((b) => (b.onclick = () => sudah(+b.dataset.n)));
    M.tSoal = setInterval(() => { if (!B.isConnected) return sudah(-1); const x = DT - (performance.now() - mulai) / 1000, d = $p("tt-det"); if (d) d.textContent = Math.max(0, Math.ceil(x)); if (x <= 0) sudah(-1); }, 200);
  }); cek(true);
  M.kirim(jw); getar(12); B.querySelectorAll("button").forEach((b) => { b.disabled = true; b.classList.toggle("on", +b.dataset.n === jw.n); }); const g = J.querySelector(".tt-garis i"); if (g) g.style.animationPlayState = "paused";
  T.innerHTML = `<p class="tt-kecil">${jw.n < 0 ? "Waktu habis" : "Terkunci dalam " + ttDtk(jw.w)}. Menunggu lawan…</p>`;
  const lw = cek(await M.tunggu("j" + i, 45000, 24000)), benar = s.opsi.findIndex((o) => o.benar), ok = (x) => x.n === benar, S1 = aku ? jw : lw, J1 = aku ? lw : jw, gol = ok(S1) && (!ok(J1) || +S1.w <= +J1.w);
  if (gol) M.skor[serang]++; M.hasil.push({ s, gol, aku, ok: ok(jw), w: jw.w, lok: ok(lw), lw: +lw.w, ref: s.info });
  T.innerHTML = J.innerHTML = ""; const ket = (x) => (x.n < 0 ? "tidak menjawab" : (ok(x) ? "benar, " : "salah, ") + ttDtk(+x.w));
  B.innerHTML = `<div class="tt-ulas"><div><span class="${ok(jw) ? "b" : ""}">Kamu ${ket(jw)}</span><span class="${ok(lw) ? "b" : ""}">Lawan ${ket(lw)}</span></div><p>Jawaban: <span class="${s.opsiLatin ? "" : "quran"}">${s.opsi[benar].html ? s.opsi[benar].t : escP(s.opsi[benar].t)}</span></p><small>${escP(s.info)}</small></div>`;
  const n = S1.n >= 0 ? S1.n : i % s.opsi.length; await M.panggung.tembak(n, s.opsi.length, gol, i, serang === M.saya ? "aku" : "lawan"); cek(true); ttSkor(M); B.innerHTML = "";
}
const ttDtk = (ms) => (ms / 1000).toFixed(1).replace(".", ",") + " detik";
function ttHasil(M, catat) {
  const s = M.skor[M.saya], l = M.skor[M.lain], menang = s > l, seri = s === l, naik = M.bot && menang && TT_LV[M.lv + 1];
  if (M.bot && menang) lsP.set("tt:lv:" + ((P.akun && P.akun.id) || ""), { ...ttMenangLv(), [M.lv]: 1 });
  kerangkaGame("Hasil Tanding", `JUZ ${M.juz} · TANTANG TEMAN`, `<div class="kartu tt-hero masuk ${menang ? "h-menang" : seri ? "h-seri" : "h-kalah"}" style="text-align:center"><span class="tt-lambang" style="margin:0 auto">${svgP(menang ? D.piala : seri ? TT_SERI : TT_KALAH, 30, 1.9)}</span><b style="font-size:26px;line-height:1.2">${seri ? "Seri!" : menang ? "Kamu Menang!" : "Kamu Kalah"}</b><div class="tt-akhir">${s} : ${l}</div><small style="font-size:13px">Kamu dan ${escP(M.namaLawan)}${catat ? `<br>${escP(catat)}` : M.bot ? "<br>Latihan melawan COM, tidak masuk peringkat" : ""}</small></div>
    <button class="tombol lebar" onclick="${M.bot ? `ttBot(${naik ? M.lv + 1 : M.lv})` : "bukaTantang()"}">${naik ? "Lanjut ke " + naik[0] : M.bot ? "Main Lagi" : "Tanding Lagi"}</button>${M.bot ? `<button class="tombol garis lebar" style="margin-top:8px;color:var(--dk)" onclick="ttPilihLevel()">Pilih Level Lain</button><button class="tombol garis lebar" style="margin-top:8px;color:var(--dk)" onclick="bukaTantang()">Kembali</button>` : ""}
    ${M.bot ? "" : `<div class="kartu kaca masuk" style="margin-top:12px"><p class="judul-bag" style="margin:0 0 8px">Kamu lawan ${escP(M.namaLawan)}</p><div class="tt-terang">${ttTemuIsi(ttTemu(M.o[M.lain]), M.namaLawan)}</div></div>`}
    <div class="kartu kaca masuk" style="margin-top:12px"><p class="judul-bag" style="margin:0 0 6px">Ulasan Soal</p>${M.hasil.map((h, i) => `<div class="tt-baris"><i class="${h.ok ? "b" : ""}">${i + 1}</i><div><b>${escP(h.ref)}</b><span class="${h.s.opsiLatin ? "" : "quran"}">${(({ t, html }) => (html ? t : escP(t)))(h.s.opsi.find((o) => o.benar))}</span><small>Kamu ${h.ok ? "benar" : "salah"} ${ttDtk(h.w)}, lawan ${h.lok ? "benar" : "salah"} ${ttDtk(h.lw)}</small></div></div>`).join("")}</div>`, "bukaTantang()");
}
function ttRiwayat() {
  ttPutus(); const t = (TT.info && TT.info.temu) || { l: {}, r: [] }, nm = (id) => ttNama(id) || "Santri lain", s = (TT.info && TT.info.saya) || {}, l = Object.keys(t.l || {}).map((id) => ({ id, ...ttTemu(id) })).sort((a, b) => b.m - a.m || b.w - a.w), tgl = (d) => { const x = new Date(d + "T00:00:00"); return isNaN(x) ? "Baru saja" : x.toLocaleDateString("id-ID", { day: "numeric", month: "short" }); };
  kerangkaGame("Riwayat Tanding", "MENANG DAN KALAH", !l.length ? `<div class="kartu kaca masuk" style="text-align:center;padding:26px 16px">${icP(D.ceklis, 2, 58, 20, 26)}<p style="color:var(--tx);font-weight:800;margin:12px 0">Belum ada tanding yang tercatat.</p><button class="tombol" onclick="bukaTantang()">Kembali</button></div>` : `
    <div class="kartu tt-hero masuk${ttPutri() ? " taman" : ""}"><b style="font-size:18px">${s.m || 0} kali bertanding</b><div class="tt-angka">${[[s.w || 0, "menang"], [s.s || 0, "seri"], [Math.max(0, (s.m || 0) - (s.w || 0) - (s.s || 0)), "kalah"]].map(([v, n]) => `<div><b>${v}</b><small>${n}</small></div>`).join("")}</div></div>
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 4px">Lawan yang Pernah Ditemui</p>${l.map((x) => `<details class="tt-lawan"><summary><span class="tt-huruf">${escP(nm(x.id).charAt(0))}</span><span style="flex:1;min-width:0"><b>${escP(nm(x.id))}</b><small>${x.m} kali bertemu</small></span><span class="tt-wl"><i class="m">${x.w}</i><i class="s">${x.s}</i><i class="k">${x.k}</i></span></summary><div class="tt-terang">${ttTemuIsi(x, nm(x.id))}</div></details>`).join("")}<p class="tt-ket" style="margin:8px 0 0">Hijau menang, abu-abu seri, merah kalah. Ketuk nama untuk melihat rinciannya.</p></div>
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 4px">Tanding Terakhir</p>${t.r.slice(0, 15).map(([id, a, b, j, d]) => { const [h, c] = ttWsk(a, b); return `<div class="tt-teman"><span class="tt-huruf w-${c}">${h}</span><span style="flex:1;min-width:0"><b>${escP(nm(id))}</b><small>Juz ${j} · ${tgl(d)}</small></span><b class="tt-m">${a} : ${b}</b></div>`; }).join("")}</div>`, "bukaTantang()");
}
async function ttPeringkat() {
  ttPutus(); kerangkaGame("Peringkat Tanding", "MENANG TERBANYAK", `<div class="kartu kaca" style="text-align:center;padding:26px;color:#5a5474">Memuat…</div>`, "bukaTantang()");
  let d; try { d = await api("tantangPeringkat"); } catch (e) { d = { galat: e.message }; } if (!document.querySelector(".kepala-game")) return;
  const baris = (x) => `<div class="tt-teman${x.saya ? " saya" : ""}"><span class="tt-huruf n${Math.min(4, x.no)}">${x.no}</span><span style="flex:1;min-width:0"><b>${x.saya ? "Kamu" : escP(x.nama)}</b><small>${escP(x.kelas)} · ${x.m} tanding</small></span><b class="tt-m">${x.w} menang</b></div>`;
  document.querySelector(".isi").innerHTML = d.galat || !d.atas.length ? `<div class="kartu kaca" style="text-align:center;padding:26px 16px">${icP(D.piala, 3, 58, 20, 26)}<p style="color:var(--tx);font-weight:800;margin:12px 0">${escP(d.galat || "Belum ada yang bertanding. Jadilah yang pertama.")}</p><button class="tombol" onclick="bukaTantang()">Kembali</button></div>`
    : `<div class="kartu kaca" style="padding:6px 12px">${d.atas.map(baris).join("")}</div>${d.saya && d.saya.no > d.atas.length ? `<div class="kartu kaca" style="padding:6px 12px">${baris(d.saya)}</div>` : ""}<p class="tt-ket" style="text-align:center">Diperbarui tiap 5 menit. Lawan COM tidak dihitung.</p>`;
}

// pemberitahuan game baru di Beranda; hilang setelah ditutup atau dibuka
function htmlKabarVoli() { return _duelLihat().includes("voli1") || (P.data && P.data.tutup) ? "" : `<div class="duel-kabar menang" id="dk-voli1"><span class="dk-pedang">${svgP(TT_BOLA, 28, 1.8)}</span><div class="dk-teks"><small>GAME BARU</small><b>Voli Sambung Ayat</b><em>Mabar dengan teman 2 kali sehari, lawan COM tanpa batas</em></div><button class="dk-tombol pegas" onclick="duelTandaiLihat('voli1');bukaTantang()">Main</button><button class="dk-x" aria-label="Tutup" onclick="duelTandaiLihat('voli1')">✕</button></div>`; }
function ttGaya() {
  if ($p("tt-gaya")) return; const s = document.createElement("style"); s.id = "tt-gaya";
  s.textContent = `
.tt-hero{color:#fff;background:linear-gradient(150deg,#0b3b3a,#17705a 60%,#2c8f4d);box-shadow:0 16px 28px -16px #0b3b3a;display:grid;gap:12px}.tt-hero.taman{background:linear-gradient(150deg,#3b2259,#7a3f78 60%,#c0657f);box-shadow:0 16px 28px -16px #3b2259}
.tt-hero.h-kalah{background:linear-gradient(150deg,#2b3550,#4a4f72 60%,#7a5468);box-shadow:0 16px 28px -16px #2b3550}.tt-hero.h-seri{background:linear-gradient(150deg,#0d3c66,#2a6f9e);box-shadow:0 16px 28px -16px #0d3c66}
.tt-vs{width:min(100%,430px);padding:16px 14px 18px;border-radius:24px;background:rgba(5,24,28,.95);animation:ttVs .5s cubic-bezier(.2,1.2,.4,1)}.taman .tt-vs{background:rgba(30,16,52,.92)}.tt-vs>p{margin:0 0 12px;font-size:14px;font-weight:700;color:#ffd76a}@keyframes ttVs{from{transform:scale(.86);opacity:0}}
.tt-dua{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.tt-dua>strong{font-size:26px;color:#ffd76a}.tt-dua>div{min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px}.tt-dua b{max-width:100%;font-size:15px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tt-dua small{font-size:12.5px;opacity:.85}.tt-muka{width:64px;height:64px;border-radius:22px;display:grid;place-items:center;font-size:28px;font-weight:800;color:#fff;margin-bottom:4px}
.tt-dua .kiri{animation:ttKiri .55s .1s cubic-bezier(.2,1.1,.4,1) backwards}.tt-dua .kanan{animation:ttKanan .55s .1s cubic-bezier(.2,1.1,.4,1) backwards}@keyframes ttKiri{from{transform:translateX(-60px);opacity:0}}@keyframes ttKanan{from{transform:translateX(60px);opacity:0}}
.tt-h2h{display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;text-align:center}.tt-h2h b{display:block;font-size:34px;line-height:1.05;font-variant-numeric:tabular-nums}.tt-h2h b.m{color:#5fe3a1}.tt-h2h b.k{color:#ff9d8c}.tt-h2h small{font-size:13px}
.tt-bar{display:flex;gap:3px;height:9px;margin-top:9px}.tt-bar i{border-radius:9px;background:#93a4ad}.tt-bar .m,.tt-wl .m,.tt-lima .m b,.tt-huruf.w-m{background:#1c9a5b}.tt-bar .k,.tt-wl .k,.tt-lima .k b,.tt-huruf.w-k{background:#c8402f}.tt-wl .s,.tt-lima .s b,.tt-huruf.w-s{background:#5d6f7a}
.tt-lima{margin-top:12px;text-align:center}.tt-lima small{font-size:12.5px;opacity:.9}.tt-lima>div{display:flex;justify-content:center;gap:8px;margin-top:6px}.tt-lima span{display:grid;justify-items:center;gap:3px}.tt-lima span b{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:14px;color:#fff}.tt-lima em{font-style:normal;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}.tt-pertama{margin:14px 0 0;font-size:14.5px;line-height:1.45}
.tt-terang{color:var(--tx)}.tt-terang .tt-h2h{margin-top:4px}.tt-terang .tt-h2h b.m{color:#12744a}.tt-terang .tt-h2h b.k{color:#b3301f}
.tt-lawan+.tt-lawan{border-top:1px solid rgba(0,0,0,.07)}.tt-lawan summary{display:flex;align-items:center;gap:10px;padding:10px 2px;cursor:pointer;list-style:none}.tt-lawan summary::-webkit-details-marker{display:none}.tt-lawan summary b{display:block;font-size:14px;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-lawan summary small{font-size:12.5px;color:#5a5474}.tt-lawan>div{padding:0 0 14px}.tt-wl{display:flex;gap:4px}.tt-wl i{min-width:30px;height:30px;padding:0 6px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:14px;color:#fff}
.tt-tamat{text-align:center;padding:12px 14px 14px;border-radius:20px;background:rgba(5,24,28,.8);animation:ttVs .5s cubic-bezier(.2,1.3,.4,1)}.tt-tamat>b{display:block;font-size:clamp(30px,9vw,42px);line-height:1.1;font-weight:800}.tt-tamat>div{font-size:clamp(40px,13vw,60px);font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}.tt-tamat p{margin:4px 0 0;font-size:14.5px;line-height:1.4}.menang .tt-tamat>b{color:#ffd23f}.kalah .tt-tamat>b{color:#ffb4a2}.seri .tt-tamat>b{color:#a9dcff}.kalah #tt-latar{filter:saturate(.55) brightness(.82)}.akhir .tt-atas .tt-skor{visibility:hidden}
#tt-bawah .tt-lanjut{grid-column:1/-1;justify-content:center;text-align:center;font-size:16px;color:#2b2000;background:#ffd23f!important;box-shadow:none!important}
.tt-level{display:grid;gap:7px}.tt-level button{display:flex;align-items:center;gap:11px;min-height:54px;padding:6px 12px 6px 8px;border:0;border-radius:16px;font-family:inherit;text-align:left;color:var(--tx);background:rgba(255,255,255,.85);box-shadow:0 1px 4px rgba(20,30,70,.14)}.tt-level button:active{transform:scale(.98)}.tt-level button:focus-visible{outline:3px solid #2f6fe0}.tt-level i{width:40px;height:40px;flex:none;border-radius:13px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:17px;color:#fff}.tt-level span{flex:1;min-width:0}.tt-level b{display:block;font-size:15px}.tt-level small{font-size:12.5px;color:#5a5474}.tt-level em{font-style:normal;font-size:12.5px;font-weight:700;color:#5a5474;white-space:nowrap}.tt-level em.ya{color:#12744a}
.tt-lambang{width:56px;height:56px;flex:0 0 56px;border-radius:18px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}
.tt-angka{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.tt-angka div{padding:9px 4px;border-radius:14px;background:rgba(255,255,255,.16)}.tt-angka b{display:block;font-size:22px;line-height:1.1}.tt-angka small{font-size:12.5px}
.tt-game{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tt-game button{display:flex;align-items:center;gap:9px;min-height:58px;padding:8px 10px;border:0;border-radius:16px;font-family:inherit;text-align:left;color:#fff;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}.tt-game button span{min-width:0}.tt-game b{display:block;font-size:15px;line-height:1.2}.tt-game small{font-size:12.5px;line-height:1.25;display:block}.tt-game [aria-pressed=true]{background:#fff;color:#173b45;box-shadow:none}.tt-game button:focus-visible{outline:3px solid #ffd23f}.tt-game svg{flex:none}
.tt-akhir{font-size:62px;font-weight:800;line-height:1.05;font-variant-numeric:tabular-nums}
.tt-ket{margin:0 0 10px;font-size:13.5px;line-height:1.5;color:#5a5474}
.tt-teman{display:flex;align-items:center;gap:10px;padding:9px 2px}.tt-teman+.tt-teman{border-top:1px solid rgba(0,0,0,.07)}.tt-teman b{display:block;font-size:14px;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-teman small{font-size:12.5px;color:#5a5474}.tt-teman .tombol{padding:9px 14px;min-height:42px;font-size:13.5px}.tt-teman.saya{background:rgba(240,162,74,.2);border-radius:12px;padding-inline:8px}.tt-m{white-space:nowrap}
.tt-huruf{width:40px;height:40px;flex:0 0 40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;background:linear-gradient(150deg,#2b7fb8,#174a86)}.tt-huruf.n1{background:linear-gradient(150deg,#d9a21f,#96590a)}.tt-huruf.n2{background:linear-gradient(150deg,#8494a8,#56657a)}.tt-huruf.n3{background:linear-gradient(150deg,#d9793a,#a5440f)}
.tt-cara{display:flex;gap:10px;align-items:center;padding:6px 0;font-size:14px;color:var(--tx)}.tt-cara i{width:28px;height:28px;flex:0 0 28px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(150deg,#2b7fb8,#174a86)}
.tt-tunggu{text-align:center;color:var(--tx)}.tt-tunggu b{font-size:19px}.tt-tunggu p{margin:6px 0 16px;font-size:14.5px}
#tt-main{position:fixed;inset:0;z-index:45;background:#071d22;color:#fff;overflow:hidden}#tt-main.taman{background:radial-gradient(90% 50% at 50% 100%,#7a3f5c,transparent),linear-gradient(180deg,#1c1238,#4a2a5e)}
#tt-latar,#tt-latar iframe{position:absolute;inset:0;width:100%;height:100%;border:0}#tt-latar{pointer-events:none}#tt-latar svg{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;width:100%;max-width:620px;height:min(38vh,300px)}
.tt-l .sinar{fill:#ffd76a;opacity:0}.tt-l .kaca{fill:#46345f;stroke:#c9a56a;stroke-width:2}.tt-l .api{fill:#6d5a86}.tt-l.nyala .sinar{opacity:.38;transition:opacity .7s}.tt-l.nyala .kaca{fill:#ffb648}.tt-l.nyala .api{fill:#fff6cf}.tt-l.nyala.lawan .sinar{fill:#7fd6ff}.tt-l.nyala.lawan .kaca{fill:#3f9fd0}.tt-l.padam{opacity:.45}
.tt-hud{position:absolute;inset:0;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}
.tt-atas{display:flex;gap:8px;align-items:center}.tt-skor{flex:1;min-width:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:rgba(5,24,28,.84)}.taman .tt-skor,.taman .tt-x{background:rgba(30,16,52,.84)}.tt-skor span{font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-skor span:last-child{text-align:right}.tt-skor b{font-size:24px;line-height:1;font-variant-numeric:tabular-nums}
.tt-x{width:46px;height:46px;flex:none;border:0;border-radius:14px;color:#fff;background:rgba(5,24,28,.84);display:grid;place-items:center}
#tt-soal,#tt-bawah{flex:none}.tt-kartu{background:#f7fbf7;color:#0b2b31;border-radius:16px;padding:10px 14px 12px}.tt-info{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:#3b6166}.tt-info b{font-size:20px;color:#0b2b31;font-variant-numeric:tabular-nums}.tt-kartu p{margin:0;font-size:14.5px;font-weight:600;line-height:1.35}
.tt-ayat{max-height:27vh;overflow-y:auto;scrollbar-width:thin;padding:0 4px 8px;font-size:clamp(20px,5.4vw,26px);line-height:1.95;color:#0b2b31;text-align:center}
.tt-garis{height:6px;margin-top:8px;border-radius:9px;background:#d3e2dd;overflow:hidden}.tt-garis i{display:block;height:100%;background:#e08a1c;transform-origin:left;animation:ttHabis linear forwards}@keyframes ttHabis{to{transform:scaleX(0)}}
#tt-tengah{flex:1;min-height:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px}.tt-kata{margin:0;padding:6px 18px 8px;border-radius:16px;background:rgba(4,20,24,.72);font-size:clamp(24px,7vw,34px);font-weight:800;line-height:1.15;}.tt-kecil{margin:0;padding:7px 14px;border-radius:12px;font-size:14px;font-weight:700;background:rgba(4,20,24,.8)}
.tt-suit{display:flex;gap:10px;justify-content:center}.tt-suit>*{width:clamp(92px,27vw,122px);padding:14px 6px;border:0;border-radius:20px;color:#0b2b31;background:#f7fbf7;font-family:inherit;text-align:center}.tt-suit span{display:block;font-size:50px;line-height:1.15}.tt-suit small{font-size:14px;font-weight:700}.tt-suit button{box-shadow:0 5px 0 #c98b1b;background:#ffe08a}.tt-suit button:active{transform:translateY(4px);box-shadow:0 1px 0 #c98b1b}.tt-suit.dua>*{width:clamp(130px,42vw,190px)}.tt-suit.dua b{display:block;font-size:20px}
#tt-bawah{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:46vh;overflow-y:auto}#tt-bawah button{display:flex;align-items:center;gap:9px;min-height:58px;padding:6px 10px 6px 8px;border:0;border-radius:14px;font-family:inherit;font-size:15px;font-weight:700;text-align:left;color:#fff;background:#0f383f;box-shadow:inset 0 0 0 2px #3a6f74}.taman #tt-bawah button{background:#38234f;box-shadow:inset 0 0 0 2px #8a6a9e}#tt-bawah button b{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.16)}#tt-bawah button span{flex:1;min-width:0}#tt-bawah button .quran{color:#fff;font-size:clamp(16px,4.3vw,20px);line-height:1.75;text-align:right}#tt-bawah button.on{background:#ffd23f!important;color:#2b2000;box-shadow:none}#tt-bawah button.on .quran{color:#2b2000}#tt-bawah button:disabled:not(.on){opacity:.55}#tt-bawah button:focus-visible{outline:3px solid #ffd23f}
.tt-ulas{grid-column:1/-1;background:#f7fbf7;color:#0b2b31;border-radius:16px;padding:10px 14px}.tt-ulas>div{display:flex;flex-wrap:wrap;gap:6px}.tt-ulas>div span{padding:4px 10px;border-radius:9px;font-size:13px;font-weight:700;background:#fbdcd8;color:#8c1d14}.tt-ulas>div .b{background:#cdf1da;color:#0d5a2c}.tt-ulas p{margin:4px 0 0;font-size:14px}.tt-ulas .quran{font-size:19px;color:#0b2b31}.tt-ulas small{font-size:12.5px;color:#3b6166}
#tt-seru{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:clamp(46px,14vw,90px);font-weight:800;color:#ffd76a;text-shadow:0 4px 18px #000;pointer-events:none;animation:ttSeru .45s cubic-bezier(.2,1.5,.4,1)}#tt-seru[hidden]{display:none}@keyframes ttSeru{from{transform:scale(.4);opacity:0}}
.tt-baris{display:flex;gap:10px;padding:9px 0}.tt-baris+.tt-baris{border-top:1px solid rgba(0,0,0,.07)}.tt-baris>i{width:28px;height:28px;flex:0 0 28px;border-radius:10px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:13px;color:#fff;background:#c2342b}.tt-baris>i.b{background:#15803d}.tt-baris>div{flex:1;min-width:0}.tt-baris b{display:block;font-size:13.5px;color:var(--tx)}.tt-baris div>span{display:block;font-size:15px;color:var(--tx)}.tt-baris .quran{font-size:19px;text-align:right}.tt-baris small{font-size:12.5px;color:#5a5474}
@media(max-height:500px) and (min-width:600px){.tt-hud{max-width:none}#tt-latar svg{right:51%;width:48%}#tt-soal,#tt-bawah{width:50%;margin-left:auto}#tt-tengah{min-height:0}.tt-ayat{max-height:24vh;font-size:19px;line-height:1.75}#tt-bawah button{min-height:44px}}
.taman .tt-tamat{background:rgba(30,16,52,.86)}
@media(max-height:500px){.tt-vs{padding:8px 14px 10px}.tt-vs>p{margin-bottom:4px}.tt-dua>div{display:grid;grid-template-columns:auto 1fr;column-gap:9px;text-align:left}.tt-dua .tt-muka{grid-row:span 2;margin:0}.tt-dua b{-webkit-line-clamp:1}.tt-muka{width:42px;height:42px;border-radius:14px;font-size:20px}.tt-h2h{margin-top:4px}.tt-h2h b{font-size:24px}.tt-lima{margin-top:5px}.tt-lima small{display:none}}
@media(prefers-reduced-motion:reduce){#tt-seru,.tt-vs,.tt-tamat,.tt-dua>div{animation:none!important}}`;
  document.head.appendChild(s);
}
