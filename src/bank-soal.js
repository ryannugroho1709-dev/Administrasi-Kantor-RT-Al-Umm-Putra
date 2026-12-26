// ============================================================
//  BANK SOAL — SATU PINTU (25 Des 2026)
//  Satu tempat untuk semua soal pilihan ganda guru, lalu BERCABANG sesuai keperluan & kelas:
//    🎯 Latihan (OBA & Akademik) di Portal Santri · 📝 Tryout · 🧪 Ujian · 🏆 Lomba AOC (Bahasa Arab)
//  Jenis soal: pilihan ganda, PG kompleks (jawaban > 1), benar/salah per pernyataan, isian singkat. Pintu 🎓 Akademik mengatur
//  menu Akademik Portal Santri (TKA · Bahasa Arab · Bahasa Inggris · Matematika + Olimpiade) dan paket tryoutnya.
//  Pintu lain yang sudah ada tetap dibuka dari sini: 📚 Ujian Online per bab (src/ujian.js) & 🏆 AOC (src/champions-admin.js).
//  Data lewat server /api/bank (functions/api/bank.js) dengan sesi akun guru; kunci jawaban tidak pernah dikirim ke santri.
//  OBA: ringkasan juknis OBA ke-9 2026 (Forum MGMP Bahasa Arab se-Indonesia), paket tryout/ujian & hasilnya.
// ============================================================
const BS = { bank: { A: {}, B: {}, C: {} }, paket: {}, peserta: {}, saya: null, tab: "soal", f: { q: "", jj: "", topik: "", lv: 0, guna: "", saya: false, mapel: "" }, tampil: {}, nUjian: null, muat: false, galat: "", edit: null, chart: null };
const BS_JJ = { A: ["Paket A", "SD · kelas 1–6", "5,150,105", "#047857"], B: ["Paket B", "SMP · kelas 7–9", "59,130,246", "#1d4ed8"], C: ["Paket C", "SMA · kelas 10–12", "124,58,237", "#6d28d9"] };
const BS_KELAS = { A: [1, 2, 3, 4, 5, 6], B: [7, 8, 9], C: [10, 11, 12] };
const BS_GUNA = { latihan: ["🎯", "Latihan", "Latihan di Portal Santri (OBA & Akademik)", "5,150,105", "#047857"], tryout: ["📝", "Tryout", "Tryout OBA & Akademik", "217,119,6", "#b45309"], ujian: ["🧪", "Ujian", "Ujian OBA & Akademik", "220,38,38", "#b91c1c"], aoc: ["🏆", "AOC", "Lomba AOC Bahasa Arab", "124,58,237", "#6d28d9"] };
const BS_LV = ["", "Sangat mudah", "Mudah", "Sedang", "Sulit", "Sangat sulit"];
// 4 level OBA tiap jenjang (sama dengan LEVEL_OBA di functions/_bank.js): bintang 1, 2, 3, dan 4–5
const BS_LEVEL = { 1: ["🌱", "Dasar", "5,150,105", "#047857"], 2: ["📘", "Madya", "59,130,246", "#1d4ed8"], 3: ["🔥", "Mahir", "217,119,6", "#b45309"], 4: ["🏆", "Juara", "124,58,237", "#6d28d9"] };
const _bsLevel = (s) => Math.min(4, Math.max(1, +s.lv || 3));
const _bsArab = (s) => /arab/i.test(s.mapel || "Bahasa Arab");
const BS_SUMBER = ["Al-'Arabiyyah baina Yadai Auladina", "Silsilah Al-'Arabiyyah baina Yadaik 1a", "Silsilah Al-'Arabiyyah baina Yadaik 1b", "Silsilah Al-'Arabiyyah baina Yadaik 2a", "Silsilah Al-'Arabiyyah baina Yadaik 2b", "Buku Bahasa Arab Erlangga", "Buku soal SOBA", "Nahwu", "Sharaf", "Balaghah", "Bank soal AOC"];
const BS_TAHAP = { K: { n: 50, menit: 45, nama: "Kab/Kota (OBA-K)" }, P: { n: 75, menit: 60, nama: "Provinsi (OBA-P)" }, N: { n: 100, menit: 75, nama: "Nasional (OBA-N)" }, X: { n: 20, menit: 20, nama: "Bebas" } };
// jenis soal & gaya ujian (fitur Akademik Portal Santri, functions/_akademik.js)
const BS_JENIS = { pg: ["🔘", "Pilihan Ganda", "Satu jawaban benar"], mcma: ["☑️", "PG Kompleks", "Jawaban benar lebih dari satu"], bs: ["⚖️", "Benar / Salah", "Tiap pernyataan dinilai benar atau salah"], isian: ["🔢", "Isian Singkat", "Jawaban angka / kata (gaya SAT)"] };
const BS_GAYA = { "": ["📘", "Umum"], tka: ["🎓", "TKA"], sat: ["🇺🇸", "SAT"], toefl: ["🗽", "TOEFL"], toafl: ["🕌", "TOAFL"], olim: ["🧠", "Olimpiade Matematika"] };
const BS_OLV = ["", "Fundamental", "Intermediate", "Advanced", "Olympiad Mastery"];
const BS_MAPEL = ["Bahasa Arab", "Nahwu", "Sharaf", "Matematika", "Bahasa Indonesia", "Bahasa Inggris"];
const BS_PILAR = ["Teori Bilangan", "Aljabar", "Geometri", "Kombinatorika", "Aritmetika", "Logika", "Statistika & Peluang", "Ketaksamaan", "Barisan & Deret"];
const _bsE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s == null ? "" : s)) : String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
const _bsA = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;");
const _bsAr = (s) => /[\u0600-\u06FF]/.test(String(s || ""));
const _bsRibu = (n) => Math.round(Number(n || 0)).toLocaleString("id-ID");
const _bsWarna = (s) => { const W = [["5,150,105", "#047857"], ["59,130,246", "#1d4ed8"], ["217,119,6", "#b45309"], ["124,58,237", "#6d28d9"], ["219,39,119", "#be185d"], ["13,148,136", "#0f766e"], ["234,88,12", "#c2410c"], ["8,145,178", "#0e7490"], ["220,38,38", "#b91c1c"], ["79,70,229", "#4338ca"]]; let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return W[h % W.length]; };
const _bsW = (rgb, hex) => `--w:${rgb};--wt:${hex}`;
const _bsSemua = () => ["A", "B", "C"].flatMap((jj) => Object.values(BS.bank[jj] || {}).filter((s) => s && s.tanya).map((s) => ({ ...s, jj })));
// Pack Soal OBA (functions/_pack.js): soal tidak ikut dimuat bersama bank umum; tiap bagian dibuka saat diperlukan. Kode bagian, mis. B12 = Paket B, Pack 1, Level 2 (U = khusus ujian)
const BS_BAG = { 1: BS_LEVEL[1], 2: BS_LEVEL[2], 3: BS_LEVEL[3], 4: BS_LEVEL[4], U: ["🔒", "Khusus Ujian", "220,38,38", "#b91c1c"] };
const _bsKode = (id) => { const m = /^OBA-([ABC][1-9][1-4U])-/.exec(String(id || "")); return m ? m[1] : ""; };
const _bsNKode = (k) => ((BS.pack || {})[k] || {}).n || 0;
const _bsAktif = (jj) => +((BS.pack || {})["aktif:" + jj]) || 1;
const _bsNamaKode = (k) => `${BS_JJ[k[0]][0]} · Pack ${k[1]} · ${k[2] === "U" ? "" : "Level " + k[2] + " "}${BS_BAG[k[2]][1]}`;
const _bsDaftarKode = (jj) => Object.keys(BS.pack || {}).filter((k) => /^[ABC][1-9][1-4U]$/.test(k) && _bsNKode(k) && (!jj || k[0] === jj)).sort();
const _bsPackTotal = (jj) => _bsDaftarKode(jj).reduce((a, k) => a + _bsNKode(k), 0);
const _bsIsiKode = (k) => Object.values((BS.packIsi || {})[k] || {}).filter((s) => s && s.tanya).map((s) => ({ ...s, jj: k[0] }));
const _bsAmbil = (jj, id) => { const k = _bsKode(id); return k ? ((BS.packIsi || {})[k] || {})[id] : BS.bank[jj][id]; };
async function _bsMuatKode(k, paksa) { BS.packIsi = BS.packIsi || {}; if (paksa || !BS.packIsi[k]) BS.packIsi[k] = _bsNKode(k) ? (await bsApi("GET", "b=pack&k=" + k)).soal || {} : {}; }
async function bsBukaKode(k) {
  BS.f.pack = k; BS.f.jj = k ? k[0] : BS.f.jj; BS.f.topik = ""; BS.f.lv = 0; BS.f.guna = ""; BS.f.mapel = ""; BS.f.saya = false; BS.tampil = {}; BS.tab = "soal";
  if (k && !(BS.packIsi || {})[k]) { const el = qs("bs-isi"); if (el) el.innerHTML = loadingHTML("Membuka " + _bsNamaKode(k) + "…"); try { await _bsMuatKode(k); } catch (e) { BS.f.pack = ""; toast("Gagal membuka pack: " + e.message, "error"); } }
  bsGambar();
}
async function bsPackAktif(jj, pack) {
  if (!(await konfirmasiTema(`Pakai <b>Pack ${pack}</b> untuk latihan OBA ${BS_JJ[jj][0]}?\n\nSantri akan mendapat soal dari Pack ${pack}. Nilai dan poin mereka tetap. Paket tryout/ujian yang sudah dibuat tetap memakai pack asalnya.`, { judul: "Ganti Pack", ikon: "📦", teksYa: "Pakai Pack " + pack }))) return;
  try { await bsApi("POST", { aksi: "packAktif", jj, pack }); BS.pack["aktif:" + jj] = pack; toast(`Pack ${pack} dipakai untuk ${BS_JJ[jj][0]}`, "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
// jumlah soal yang bisa dipakai sebuah paket tryout/ujian (dihitung dari daftar isi pack, tanpa membuka soalnya)
function _bsTersedia(p) {
  const cocok = (t) => !p.topik || !p.topik.length || p.topik.includes(t), tk = (l) => !p.tingkat || !p.tingkat.length || p.tingkat.includes(+l), pack = p.pack || _bsAktif(p.jj); let n = 0;
  if (p.asal) (p.asal === "U" ? ["U"] : ["1", "2", "3", "4"]).forEach((b) => Object.entries((BS.pack[p.jj + pack + b] || {}).tp || {}).forEach(([t, per]) => { if (cocok(t)) Object.entries(per).forEach(([l, j]) => { if (tk(l)) n += j; }); }));
  if (p.asal !== "U") n += _bsSemua().filter((x) => x.jj === p.jj && _bsArab(x) && (!x.jenis || x.jenis === "pg") && x.guna && x.guna[p.jenis === "ujian" ? "ujian" : "tryout"] && cocok(x.topik) && tk(_bsLevel(x))).length;
  return n;
}
const BS_ASAL = { U: ["🔒", "Khusus Ujian", "tidak pernah keluar di latihan", "220,38,38", "#b91c1c"], L: ["📶", "Soal Level", "sama dengan soal latihan", "59,130,246", "#1d4ed8"], "": ["🗃️", "Bank Umum", "soal buatan guru", "5,150,105", "#047857"] };
function bsPAsal(k) { BS.pf.asal = k; bsPAsalIsi(); }
function bsPAsalIsi() { const p = BS.pf, el = qs("bs-p-asal"); if (el) el.innerHTML = Object.entries(BS_ASAL).map(([k, [ik, n, ket, rgb, hex]]) => `<button type="button" class="${(p.asal || "") === k ? "on" : ""}" style="${_bsW(rgb, hex)}" onclick="bsPAsal('${k}')">${ik} ${n}<br><small style="font-weight:600">${ket} · ${_bsRibu(_bsTersedia({ jj: p.jj, jenis: p.jenis, asal: k, pack: p.pack }))} soal</small></button>`).join(""); }
const _bsAsalBawaan = (jj, jenis) => { const k = jj + _bsAktif(jj); return jenis === "ujian" && _bsNKode(k + "U") ? "U" : [1, 2, 3, 4].some((l) => _bsNKode(k + l)) ? "L" : ""; };
function _bsPackHTML() {
  return `<div class="bs-alat" style="position:static"><b style="font-size:14.5px">📦 Pack Soal OBA</b><div class="bs-catatan">Satu pack dipakai untuk satu tahun, lalu diganti pack berikutnya. HP santri hanya memuat pack dan level yang sedang dikerjakan, jadi tetap hemat data. Soal yang belum pernah dikerjakan selalu keluar lebih dulu. Ketuk angkanya untuk melihat soalnya. Level adalah pembagian Al Umm, bukan dari juknis.</div>
    ${["A", "B", "C"].map((jj) => { const aktif = _bsAktif(jj), packs = [...new Set([aktif, ..._bsDaftarKode(jj).map((k) => +k[1])])].sort();
      return packs.map((pk) => { const on = pk === aktif; return `<div style="display:grid;gap:6px;margin-top:10px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:13px">${BS_JJ[jj][0]} · Pack ${pk}</b>${on ? `<span class="bs-st buka">Dipakai sekarang</span>` : isAdmin() ? `<button class="bs-b kecil" style="${_bsW("5,150,105", "#047857")}" onclick="bsPackAktif('${jj}',${pk})">▶ Pakai pack ini</button>` : ""}</div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${["1", "2", "3", "4", "U"].map((b) => { const k = jj + pk + b, n = _bsNKode(k), [ik, nm, rgb, hex] = BS_BAG[b]; return `<button ${n ? `onclick="bsBukaKode('${k}')" title="Lihat soal"` : "disabled"} style="background:rgba(${rgb},${n ? .1 : .04});border:1px solid rgba(${rgb},.18);color:${hex};border-radius:12px;padding:7px 2px;text-align:center;opacity:${n ? 1 : .55}"><b style="display:block;font-size:16px">${_bsRibu(n)}</b><small style="font-size:10.5px;font-weight:700">${ik} ${b === "U" ? "Ujian" : nm}</small></button>`; }).join("")}</div></div>`; }).join(""); }).join("")}</div>`;
}
const _bsBoleh = (s) => !!BS.saya && (BS.saya.admin || !s.og || String(s.og) === String(BS.saya.id));

async function bsApi(cara, isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  if (!tok) throw new Error("Bank Soal butuh akun (email). Keluar lalu masuk lagi dengan akun guru.");
  const r = cara === "GET" ? await fetch("/api/bank?" + isi, { headers: { Authorization: "Bearer " + tok } })
    : await fetch("/api/bank", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(isi) });
  if (!(r.headers.get("content-type") || "").includes("json")) throw new Error("Bank Soal hanya berjalan di situs online (pkbm.al-umm.or.id)");
  const j = await r.json(); if (!j.ok) throw new Error(j.galat || "Gagal"); return j;
}

async function renderBankSoalInit(tab) {
  if (tab) BS.tab = tab;
  const root = qs("bank-soal-root"); if (!root) return;
  if (!BS.muat) root.innerHTML = loadingHTML("Membuka Bank Soal…");
  try {
    const d = await bsApi("GET", "b=bank");
    BS.bank = d.bank || { A: {}, B: {}, C: {} }; BS.masmu = d.masmu || { A: {}, B: {}, C: {} }; BS.hiwar = d.hiwar || { A: {}, B: {}, C: {} }; BS.paket = d.paket || {}; BS.peserta = d.peserta || {}; BS.akd = d.akd || null; BS.pack = d.pack || {}; BS.packIsi = {}; if (BS.f.pack) { try { await _bsMuatKode(BS.f.pack, true); } catch (e) { BS.f.pack = ""; } } BS.akdEdit = null; BS.saya = d.saya; BS.muat = true; BS.galat = "";
  } catch (e) { BS.galat = e.message; }
  if (BS.nUjian === null && typeof supa !== "undefined") supa.from("ujian_bank").select("id", { count: "exact", head: true }).then((r) => { BS.nUjian = r.count || 0; const el = qs("bs-n-ujian"); if (el) el.textContent = _bsRibu(BS.nUjian) + " bank"; }).catch(() => {});
  bsGambar();
}

function bsGambar() {
  const root = qs("bank-soal-root"); if (!root) return;
  if (BS.galat && !BS.muat) { root.innerHTML = `<div class="bs-kosong"><span class="ik">🔐</span><b>Bank Soal belum bisa dibuka</b><br>${_bsE(BS.galat)}</div>`; return; }
  const semua = _bsSemua(), n = { A: _bsPackTotal("A"), B: _bsPackTotal("B"), C: _bsPackTotal("C") }, nSemua = semua.length + n.A + n.B + n.C; semua.forEach((s) => n[s.jj]++);
  const guru = new Set(semua.map((s) => s.og).filter(Boolean)).size;
  const nPaket = Object.values(BS.paket).filter(Boolean).length;
  const pintu = [
    ["soal", "🗃️", "Soal Pilihan Ganda", "Satu bank untuk semua guru, semua kelas", "5,150,105", "#047857", _bsRibu(nSemua) + " soal"],
    ["oba", "🏅", "OBA 2026", "Juknis, tryout & ujian Olimpiade Bahasa Arab", "217,119,6", "#b45309", nPaket + " paket"],
    ["akd", "🎓", "Akademik Portal", "TKA · B. Arab · B. Inggris · Matematika & Olimpiade", "79,70,229", "#4338ca", Object.values((BS.akd && BS.akd.paket) || {}).filter(Boolean).length + " paket"],
    ["masmu", "🎧", "Fahmul Masmu'", "Dengar rekaman, tulis ulang, jawab soal", "13,148,136", "#0f766e", Object.values(BS.masmu || {}).reduce((a, x) => a + Object.values(x || {}).filter(Boolean).length, 0) + " materi"],
    ["hiwar", "💬", "Hiwar", "Percakapan dua arah, dinilai dari ucapan", "219,39,119", "#be185d", Object.values(BS.hiwar || {}).reduce((a, x) => a + Object.values(x || {}).filter(Boolean).length, 0) + " hiwar"],
    ["ujian", "📚", "Ujian Online per Bab", "Bank soal UH/UTS/UAS yang masuk rapor", "59,130,246", "#1d4ed8", BS.nUjian === null ? "…" : _bsRibu(BS.nUjian) + " bank"],
    ...(isAdmin() ? [["aoc", "🏆", "Lomba AOC", "Al-Umm Of Champions memakai soal dari sini", "124,58,237", "#6d28d9", "Buka"]] : []),
  ];
  root.innerHTML = `<div class="bs">
    <div class="bs-hero"><div class="bs-hero-atas"><span class="bs-hero-ik">🗃️</span><div><h2>Bank Soal · Satu Pintu</h2><p>Semua soal dikumpulkan di sini, lalu diarahkan ke latihan, tryout, ujian, atau lomba sesuai kelasnya.</p></div></div>
      <div class="bs-stat"><div><b id="bs-st-0">0</b><span>Total soal</span></div><div><b id="bs-st-1">0</b><span>Paket A</span></div><div><b id="bs-st-2">0</b><span>Paket B</span></div><div><b id="bs-st-3">0</b><span>Paket C</span></div></div></div>
    <div class="bs-pintu">${pintu.map(([k, ik, j, s, rgb, hex, jml], i) => `<button class="bs-p${BS.tab === k ? " on" : ""}" style="${_bsW(rgb, hex)};animation-delay:${i * 45}ms" onclick="bsPintu('${k}')"><span class="ik">${ik}</span><span><b>${j}</b><small>${s}</small></span><span class="jml"${k === "ujian" ? ' id="bs-n-ujian"' : ""}>${jml}</span></button>`).join("")}</div>
    <div id="bs-isi"></div></div>`;
  [nSemua, n.A, n.B, n.C].forEach((v, i) => { const el = qs("bs-st-" + i); if (el) (typeof countUp === "function" ? countUp(el, v, 900) : (el.textContent = _bsRibu(v))); });
  BS.tab === "oba" ? bsGambarOba() : BS.tab === "akd" ? bsGambarAkd() : BS.tab === "masmu" ? bsGambarMasmu() : BS.tab === "hiwar" ? bsGambarHiwar() : bsGambarSoal();
  if (guru && qs("bs-isi")) qs("bs-isi").dataset.guru = guru;
}
function bsPintu(k) {
  if (k === "ujian") return showPage("ujian", "page-ujian", "menuUjian");
  if (k === "aoc") return showPage("champions", "page-champions", "menuChampions");
  BS.tab = k; bsGambar();
}

// ════════════ SOAL ════════════
function _bsSaring() {
  const f = BS.f, q = f.q.trim().toLowerCase();
  return (f.pack ? _bsIsiKode(f.pack) : _bsSemua()).filter((s) => (!f.jj || s.jj === f.jj) && (!f.topik || s.topik === f.topik) && (!f.lv || s.lv === f.lv) && (!f.guna || (s.guna && s.guna[f.guna]))
    && (!f.mapel || (s.mapel || "Bahasa Arab") === f.mapel) && (!f.saya || (BS.saya && String(s.og) === String(BS.saya.id)))
    && (!q || [s.tanya, s.teks, s.topik, s.sumber, s.bahas, s.oleh, ...(s.opsi || [])].join(" ").toLowerCase().includes(q)));
}
function bsGambarSoal() {
  const el = qs("bs-isi"); if (!el) return;
  const f = BS.f, semua = f.pack ? _bsIsiKode(f.pack) : _bsSemua(), nJ = { A: 0, B: 0, C: 0 }; semua.forEach((s) => nJ[s.jj]++);
  const topik = [...new Set(semua.filter((s) => !f.jj || s.jj === f.jj).map((s) => s.topik))].sort((a, b) => a.localeCompare(b));
  const mapel = [...new Set(semua.map((s) => s.mapel || "Bahasa Arab"))].sort();
  const sudahBawaan = _bsSemua().some((s) => /^AR-SM[AP]-\d+$/.test(s.id));
  el.innerHTML = `<div class="bs-alat">
      <div class="bs-cari">🔎<input id="bs-q" type="search" placeholder="Cari pertanyaan, kata Arab, topik, kitab, nama guru…" value="${_bsE(f.q)}" oninput="bsCari(this.value)"></div>
      ${_bsDaftarKode().length ? `<div class="bs-baris"><select onchange="bsBukaKode(this.value)" style="font-weight:800"><option value="">🗃️ Bank umum guru (${_bsRibu(_bsSemua().length)} soal)</option>${_bsDaftarKode().map((k) => `<option value="${k}" ${f.pack === k ? "selected" : ""}>${BS_BAG[k[2]][0]} ${_bsNamaKode(k)} (${_bsRibu(_bsNKode(k))} soal)</option>`).join("")}</select></div>` : ""}
      <div class="bs-baris"${f.pack ? ` style="display:none"` : ""}>${[["", "Semua", semua.length], ["A", "Paket A", nJ.A], ["B", "Paket B", nJ.B], ["C", "Paket C", nJ.C]].map(([k, t, j]) => `<button class="bs-chip${f.jj === k ? " on" : ""}" onclick="bsSaring('jj','${k}')">${t}<i>${_bsRibu(j)}</i></button>`).join("")}
        <button class="bs-chip${f.saya ? " on" : ""}" onclick="bsSaring('saya',${!f.saya})">👤 Soal saya</button></div>
      <div class="bs-baris">
        <select onchange="bsSaring('topik',this.value)"><option value="">🏷️ Semua topik</option>${topik.map((t) => `<option ${f.topik === t ? "selected" : ""}>${_bsE(t)}</option>`).join("")}</select>
        <select onchange="bsSaring('lv',+this.value)"><option value="0">⭐ Semua tingkat</option>${[1, 2, 3, 4, 5].map((v) => `<option value="${v}" ${f.lv === v ? "selected" : ""}>${"★".repeat(v)} ${BS_LV[v]}</option>`).join("")}</select>
        <select onchange="bsSaring('guna',this.value)"><option value="">🧭 Semua keperluan</option>${Object.entries(BS_GUNA).map(([k, g]) => `<option value="${k}" ${f.guna === k ? "selected" : ""}>${g[0]} ${g[2]}</option>`).join("")}</select>
        ${mapel.length > 1 ? `<select onchange="bsSaring('mapel',this.value)"><option value="">📘 Semua mapel</option>${mapel.map((m) => `<option ${f.mapel === m ? "selected" : ""}>${_bsE(m)}</option>`).join("")}</select>` : ""}
      </div>
      <div class="bs-aksi">
        <button class="bs-b" style="${_bsW("var(--accent-rgb)", "var(--accent)")}" onclick="bsEditor()"><span class="ik">➕</span>Tambah Soal</button>
        <button class="bs-b" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsTempel()"><span class="ik">📋</span>Tempel Banyak Soal</button>
        ${isAdmin() && !sudahBawaan ? `<button class="bs-b" style="${_bsW("59,130,246", "#1d4ed8")}" onclick="bsImporBawaan()"><span class="ik">📥</span>Masukkan 177 Soal AOC</button>` : ""}
        <button class="bs-b" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsUnggahBerkas()"><span class="ik">📂</span>Unggah Berkas Soal</button>
        ${isAdmin() ? `<button class="bs-b" style="${_bsW("217,119,6", "#b45309")}" onclick="bsImporOlimpiade()"><span class="ik">🔄</span>Pindahkan Soal Olimpiade Portal</button>` : ""}
      </div></div>
    <div id="bs-daftar"></div>`;
  bsDaftar();
}
let _bsCariT;
function bsCari(v) { BS.f.q = v; clearTimeout(_bsCariT); _bsCariT = setTimeout(() => { BS.tampil = {}; bsDaftar(); }, 220); }
function bsSaring(k, v) { BS.f[k] = v; if (k === "jj") BS.f.topik = ""; BS.tampil = {}; bsGambarSoal(); }
function bsDaftar() {
  const el = qs("bs-daftar"); if (!el) return;
  const daftar = _bsSaring();
  if (!daftar.length) {
    const kosong = !_bsSemua().length;
    el.innerHTML = `<div class="bs-kosong"><span class="ik">${kosong ? "🗃️" : "🔍"}</span><b>${kosong ? "Bank soal masih kosong" : "Tidak ada soal yang cocok"}</b><br>${kosong ? "Tekan <b>➕ Tambah Soal</b> atau <b>📋 Tempel Banyak Soal</b> untuk mengisi." : "Coba ubah kata kunci atau saringan."}</div>`;
    return;
  }
  const grup = {}; daftar.forEach((s) => { const k = s.jj + "|" + s.topik; (grup[k] = grup[k] || []).push(s); });
  const kunciGrup = Object.keys(grup).sort((a, b) => a.localeCompare(b));
  const bukaSemua = kunciGrup.length <= 3 || !!BS.f.q;
  el.innerHTML = `<p class="bs-catatan" style="margin:0 4px">Menampilkan <b>${_bsRibu(daftar.length)}</b> soal dalam ${kunciGrup.length} kelompok. Ikon kanan atas tiap soal menunjukkan ke mana soal itu diarahkan: 🎯 Latihan · 📝 Tryout · 🧪 Ujian · 🏆 AOC.</p>` + kunciGrup.map((k, gi) => {
    const [jj, topik] = k.split("|"), isi = grup[k].sort((a, b) => (a.lv || 3) - (b.lv || 3) || (a.t || 0) - (b.t || 0)), [rgb, hex] = _bsWarna(topik), batas = BS.tampil[k] || 30;
    return `<details class="bs-grup" style="${_bsW(rgb, hex)};animation-delay:${Math.min(gi, 10) * 40}ms" ${bukaSemua || BS.tampil[k] ? "open" : ""} ontoggle="if(this.open&&!this.dataset.isi){this.dataset.isi=1;bsIsiGrup('${_bsA(k)}')}">
      <summary><span class="titik"></span><span>${_bsE(topik)} <small style="font-weight:700;color:var(--text-secondary)">· ${BS_JJ[jj][0]}</small></span><span class="n">${_bsRibu(isi.length)} soal</span><span class="pnh">›</span></summary>
      <div class="bs-isi" id="bs-g-${_bsA(k).replace(/[^A-Za-z0-9]/g, "_")}">${bukaSemua || BS.tampil[k] ? _bsKartuGrup(isi, batas, k) : ""}</div></details>`;
  }).join("");
  el.querySelectorAll("details[open]").forEach((d) => { d.dataset.isi = 1; });
}
function bsIsiGrup(k) {
  const isi = _bsSaring().filter((s) => s.jj + "|" + s.topik === k).sort((a, b) => (a.lv || 3) - (b.lv || 3) || (a.t || 0) - (b.t || 0));
  const el = qs("bs-g-" + k.replace(/[^A-Za-z0-9]/g, "_")); if (el) el.innerHTML = _bsKartuGrup(isi, BS.tampil[k] || 30, k);
}
function bsLagi(k) { BS.tampil[k] = (BS.tampil[k] || 30) + 30; bsIsiGrup(k); }
function _bsKartuGrup(isi, batas, k) {
  return isi.slice(0, batas).map((s, i) => _bsKartu(s, i)).join("") + (isi.length > batas ? `<button class="bs-b kecil bs-lagi" style="${_bsW("var(--accent-rgb)", "var(--accent)")}" onclick="bsLagi('${_bsA(k)}')">⬇️ Tampilkan ${Math.min(30, isi.length - batas)} soal lagi (sisa ${isi.length - batas})</button>` : "");
}
function _bsKartu(s, i) {
  const [jr, jh] = [BS_JJ[s.jj][2], BS_JJ[s.jj][3]];
  return `<div class="bs-k" style="--i:${Math.min(i, 12)}">
    <div class="bs-k-atas"><span class="bs-no">${i + 1}</span><span class="bs-pil" style="${_bsW(jr, jh)}">${BS_JJ[s.jj][0]}${s.kelas && s.kelas.length ? " · Kls " + s.kelas.join(", ") : ""}</span>
      ${(s.mapel || "Bahasa Arab") !== "Bahasa Arab" ? `<span class="bs-pil" style="${_bsW("100,116,139", "#475569")}">📘 ${_bsE(s.mapel)}</span>` : ""}
      ${s.gaya ? `<span class="bs-pil" style="${_bsW("79,70,229", "#4338ca")}">${BS_GAYA[s.gaya] ? BS_GAYA[s.gaya][0] + " " + BS_GAYA[s.gaya][1] : _bsE(s.gaya)}${s.gaya === "olim" ? " · Lv " + (s.olv || 1) : ""}</span>` : ""}${s.jenis && BS_JENIS[s.jenis] ? `<span class="bs-pil" style="${_bsW("13,148,136", "#0f766e")}">${BS_JENIS[s.jenis][0]} ${BS_JENIS[s.jenis][1]}</span>` : ""}
      <span class="bs-lv" title="Tingkat: ${BS_LV[s.lv || 3]}">${[1, 2, 3, 4, 5].map((v) => `<i class="${v <= (s.lv || 3) ? "on" : ""}"></i>`).join("")}</span>
      <span class="bs-guna">${Object.entries(BS_GUNA).map(([k, g]) => `<span class="${s.guna && s.guna[k] ? "on" : ""}" style="${_bsW(g[3], g[4])}" title="${g[2]}${s.guna && s.guna[k] ? "" : " (tidak dipakai)"}">${g[0]}</span>`).join("")}</span></div>
    <div class="bs-tanya" dir="auto">${s.gambar ? s.gambar + " " : ""}${_bsE(s.tanya)}</div>
    ${s.teks ? `<div class="${_bsAr(s.teks) ? "bs-ar" : "bs-tanya"}" dir="auto">${_bsE(s.teks)}</div>` : ""}
    <div class="bs-opsi">${s.jenis === "isian" ? `<div class="benar"><b>✓</b><span>${_bsE(String(s.kunci).split("|").join("  atau  "))}</span></div>` : (s.opsi || []).map((o, n) => { const ok = s.jenis === "mcma" ? (s.kunci || []).includes(n) : s.jenis === "bs" ? !!(s.kunci || [])[n] : n === s.kunci; return `<div class="${ok && s.jenis !== "bs" ? "benar" : ""}"><b${s.jenis === "bs" ? ` style="color:${ok ? "#047857" : "#b91c1c"}"` : ""}>${s.jenis === "bs" ? (ok ? "B" : "S") : ok ? "✓" : "ABCDEF"[n]}</b><span class="${_bsAr(o) ? "ar" : ""}" dir="auto">${_bsE(o)}</span></div>`; }).join("")}</div>
    <div class="bs-k-bawah">${s.sumber ? `<span>📖 ${_bsE(s.sumber)}</span>` : ""}<span>✍️ ${_bsE(s.oleh || "-")}</span>
      <span class="bs-k-aksi">${_bsBoleh(s) ? `<button title="Ubah" onclick="bsEditor('${s.jj}','${_bsA(s.id)}')">✏️</button>` : ""}<button title="Gandakan (salin jadi soal baru)" onclick="bsEditor('${s.jj}','${_bsA(s.id)}',true)">📄</button>${_bsBoleh(s) ? `<button title="Hapus" onclick="bsHapus('${s.jj}','${_bsA(s.id)}')">🗑️</button>` : ""}</span>
      ${s.bahas ? `<details><summary>💡 Pembahasan</summary><div class="bs-bahas" dir="${/[A-Za-z]/.test(s.bahas) ? "ltr" : "auto"}">${_bsE(s.bahas)}</div></details>` : ""}</div></div>`;
}

// ── editor satu soal ──
function bsEditor(jj, id, salin) {
  const lama = jj && id ? _bsAmbil(jj, id) : null;
  const s = lama ? { ...lama, jj, jenis: lama.jenis || "pg", gaya: lama.gaya || "", olv: lama.olv || 1, opsi: [...(lama.opsi || [])], kunci: Array.isArray(lama.kunci) ? [...lama.kunci] : lama.kunci, guna: { ...(lama.guna || {}) }, kelas: [...(lama.kelas || [])] }
    : { jj: BS.f.jj || "B", kelas: [], mapel: BS.f.mapel || "Bahasa Arab", jenis: "pg", gaya: "", olv: 1, topik: BS.f.topik || "", lv: 3, sumber: "", tanya: "", teks: "", opsi: ["", "", "", ""], kunci: 0, bahas: "", guna: { latihan: true, tryout: true, ujian: true, aoc: true } };
  if (salin) { delete s.id; s.tanya = s.tanya; }
  if (s.jenis === "isian" && !s.opsi.length) s.opsi = ["", ""];
  BS.edit = { s, jjLama: lama && !salin ? jj : null, id: lama && !salin ? id : null };
  const topik = [...new Set([..._bsSemua().map((x) => x.topik), ...BS_PILAR])].sort();
  openModal(`<h3 style="margin:0 0 4px">${lama && !salin ? "✏️ Ubah Soal" : salin ? "📄 Gandakan Soal" : "➕ Tambah Soal"}</h3><p class="bs-catatan" style="margin:0 0 12px">Soal tersimpan di Bank Soal Satu Pintu dan bisa dipakai guru lain. Kunci jawaban tidak terlihat santri.</p>
    <div class="bs-f" id="bs-form" data-rumus-lingkup data-jenjang="${{ A: 1, B: 2, C: 3 }[s.jj] || ""}">
      <label>Jenjang<div class="bs-seg" id="bs-f-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${s.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="bsFJenjang('${k}')">${j[0]}<br><small style="font-weight:600">${j[1]}</small></button>`).join("")}</div></label>
      <label>Untuk kelas <small style="font-weight:600">(kosongkan = semua kelas di jenjang itu)</small><div class="bs-seg" id="bs-f-kelas"></div></label>
      <div class="dua"><label>Mapel<input class="input" id="bs-f-mapel" maxlength="40" value="${_bsE(s.mapel || "Bahasa Arab")}" list="bs-dl-mapel"><datalist id="bs-dl-mapel">${BS_MAPEL.map((m) => `<option value="${m}">`).join("")}</datalist></label>
        <label>Topik / Materi<input class="input" id="bs-f-topik" list="bs-dl-topik" maxlength="50" placeholder="Mis. Mufradat, Aljabar, Teks Informasi" value="${_bsE(s.topik)}"><datalist id="bs-dl-topik">${topik.map((t) => `<option value="${_bsE(t)}">`).join("")}</datalist></label></div>
      <label>Gaya ujian <small style="font-weight:600">· menentukan soal tampil di menu Akademik mana</small><div class="bs-seg" id="bs-f-gaya">${Object.entries(BS_GAYA).map(([k, g]) => `<button type="button" class="${s.gaya === k ? "on" : ""}" style="${_bsW("79,70,229", "#4338ca")}" onclick="bsFGaya('${k}')">${g[0]} ${g[1]}</button>`).join("")}</div></label>
      <label id="bs-f-olv-w" ${s.gaya === "olim" ? "" : "hidden"}>Level Olimpiade<div class="bs-seg" id="bs-f-olv">${[1, 2, 3, 4].map((v) => `<button type="button" class="${s.olv === v ? "on" : ""}" style="${_bsW("219,39,119", "#be185d")}" onclick="bsFOlv(${v})">Level ${v}<br><small style="font-weight:600">${BS_OLV[v]}</small></button>`).join("")}</div></label>
      <label>Jenis soal<div class="bs-seg" id="bs-f-jenis">${Object.entries(BS_JENIS).map(([k, j]) => `<button type="button" class="${s.jenis === k ? "on" : ""}" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsFJenis('${k}')">${j[0]} ${j[1]}<br><small style="font-weight:600">${j[2]}</small></button>`).join("")}</div></label>
      <label>Tingkat kesulitan<div class="bs-seg" id="bs-f-lv">${[1, 2, 3, 4, 5].map((v) => `<button type="button" class="${s.lv === v ? "on" : ""}" style="${_bsW("217,119,6", "#b45309")}" onclick="bsFLv(${v})">${"★".repeat(v)}<br><small style="font-weight:600">${BS_LV[v]}</small></button>`).join("")}</div></label>
      <label>Teks bacaan / teks Arab <small style="font-weight:600">(boleh kosong · untuk soal literasi, tempel teks bacaannya di sini)</small><textarea class="input" id="bs-f-teks" rows="3" maxlength="3000" dir="auto" placeholder="Teks bacaan, tabel, atau النص العربي">${_bsE(s.teks)}</textarea></label>
      <label>Pertanyaan<textarea class="input" id="bs-f-tanya" data-rumus-utama rows="2" maxlength="1500" dir="auto" placeholder="Mis. Apa arti kata berikut?">${_bsE(s.tanya)}</textarea></label>
      ${window.RUMUS ? `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${RUMUS.tombol()}<small style="opacity:.75">Masuk ke kotak yang terakhir diketuk: pertanyaan, pilihan, atau pembahasan.</small></div>` : ""}
      <label><span id="bs-f-opsi-jdl"></span><div class="bs-opsi-ed" id="bs-f-opsi"></div></label>
      <label>Pembahasan <small style="font-weight:600">(muncul setelah santri menjawab latihan)</small><textarea class="input" id="bs-f-bahas" rows="2" maxlength="2000" dir="auto">${_bsE(s.bahas)}</textarea></label>
      <label>Sumber / kitab<input class="input" id="bs-f-sumber" maxlength="80" list="bs-dl-sumber" value="${_bsE(s.sumber)}" placeholder="Mis. Contoh soal resmi TKA Pusmendik 2025"><datalist id="bs-dl-sumber">${BS_SUMBER.map((x) => `<option value="${_bsE(x)}">`).join("")}</datalist></label>
      <label>Arahkan soal ini ke<div class="bs-seg" id="bs-f-guna">${Object.entries(BS_GUNA).map(([k, g]) => `<button type="button" class="${s.guna[k] ? "on" : ""}" style="${_bsW(g[3], g[4])}" onclick="bsFGuna('${k}')">${g[0]} ${g[1]}</button>`).join("")}</div></label>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:4px">
        ${lama && !salin ? "" : `<button class="btn btn-outline" onclick="bsSimpanSoal(true)">💾 Simpan & Tambah Lagi</button>`}
        <button class="btn btn-accent" onclick="bsSimpanSoal(false)">💾 Simpan Soal</button></div>
    </div>`);
  bsFKelas(); bsFOpsi();
}
function _bsBacaForm() {
  const s = BS.edit.s, v = (id) => (qs(id) ? qs(id).value : "");
  s.topik = v("bs-f-topik").trim(); s.mapel = v("bs-f-mapel").trim() || "Bahasa Arab"; s.tanya = v("bs-f-tanya").trim(); s.teks = v("bs-f-teks").trim(); s.bahas = v("bs-f-bahas").trim(); s.sumber = v("bs-f-sumber").trim();
  if (s.jenis === "isian") s.kunci = v("bs-f-isian").trim();
  else document.querySelectorAll("#bs-f-opsi input[type=text]").forEach((x, i) => { s.opsi[i] = x.value.trim(); });
  return s;
}
function bsFJenjang(k) { _bsBacaForm(); BS.edit.s.jj = k; BS.edit.s.kelas = []; qs("bs-form").dataset.jenjang = { A: 1, B: 2, C: 3 }[k]; document.querySelectorAll("#bs-f-jj button").forEach((b, i) => b.classList.toggle("on", "ABC"[i] === k)); bsFKelas(); }
function bsFKelas() { const s = BS.edit.s, el = qs("bs-f-kelas"); if (el) el.innerHTML = BS_KELAS[s.jj].map((k) => `<button type="button" class="${s.kelas.includes(k) ? "on" : ""}" onclick="bsFTogKelas(${k})">Kelas ${k}</button>`).join(""); }
function bsFTogKelas(k) { const s = BS.edit.s; s.kelas = s.kelas.includes(k) ? s.kelas.filter((x) => x !== k) : [...s.kelas, k].sort((a, b) => a - b); bsFKelas(); }
function bsFLv(v) { BS.edit.s.lv = v; document.querySelectorAll("#bs-f-lv button").forEach((b, i) => b.classList.toggle("on", i + 1 === v)); }
function bsFGuna(k) { const g = BS.edit.s.guna; g[k] = !g[k]; document.querySelectorAll("#bs-f-guna button").forEach((b, i) => b.classList.toggle("on", !!g[Object.keys(BS_GUNA)[i]])); }
function bsFGaya(k) { BS.edit.s.gaya = k; document.querySelectorAll("#bs-f-gaya button").forEach((b, i) => b.classList.toggle("on", Object.keys(BS_GAYA)[i] === k)); qs("bs-f-olv-w").hidden = k !== "olim"; if (k === "olim" && qs("bs-f-mapel") && !/matemat/i.test(qs("bs-f-mapel").value)) qs("bs-f-mapel").value = "Matematika"; }
function bsFOlv(v) { BS.edit.s.olv = v; document.querySelectorAll("#bs-f-olv button").forEach((b, i) => b.classList.toggle("on", i + 1 === v)); }
// ganti jenis soal: kunci disesuaikan (pg = indeks · mcma = [indeks] · bs = [1/0 per pernyataan] · isian = teks)
function bsFJenis(k) {
  const s = _bsBacaForm(), lama = s.jenis; if (lama === k) return;
  s.jenis = k; document.querySelectorAll("#bs-f-jenis button").forEach((b, i) => b.classList.toggle("on", Object.keys(BS_JENIS)[i] === k));
  if (!s.opsi.length) s.opsi = ["", "", ""];
  s.kunci = k === "pg" ? (lama === "mcma" && (s.kunci || []).length ? s.kunci[0] : 0) : k === "mcma" ? (Number.isInteger(s.kunci) ? [s.kunci] : []) : k === "bs" ? s.opsi.map(() => 1) : "";
  if (k === "pg" && !(s.kunci >= 0)) s.kunci = 0;
  bsFOpsi();
}
function bsFOpsi() {
  const s = BS.edit.s, el = qs("bs-f-opsi"), jdl = qs("bs-f-opsi-jdl"); if (!el) return;
  const J = { pg: "Pilihan jawaban <small style='font-weight:600'>· ketuk huruf untuk menandai jawaban yang benar</small>", mcma: "Pilihan jawaban <small style='font-weight:600'>· tandai SEMUA jawaban yang benar (lebih dari satu)</small>", bs: "Pernyataan <small style='font-weight:600'>· ketuk B / S untuk kunci tiap pernyataan</small>", isian: "Jawaban benar <small style='font-weight:600'>· bentuk senilai otomatis benar (3/4 = 0,75 = 75%). Jawaban lain dipisah |. Awali = bila bentuknya harus persis (=3/4)</small>" };
  if (jdl) jdl.innerHTML = J[s.jenis] || J.pg;
  if (s.jenis === "isian") { el.innerHTML = `<input type="text" class="input" id="bs-f-isian" data-rumus="teks" maxlength="60" value="${_bsE(typeof s.kunci === "string" ? s.kunci : "")}" placeholder="Mis. 12 atau 3/4">`; return; }
  const on = (i) => (s.jenis === "pg" ? s.kunci === i : s.jenis === "mcma" ? (s.kunci || []).includes(i) : !!(s.kunci || [])[i]);
  const tanda = (i) => (s.jenis === "bs" ? (on(i) ? "B" : "S") : on(i) ? "✓" : "ABCDEF"[i]);
  el.innerHTML = s.opsi.map((o, i) => `<div class="r"><button type="button" class="kunci${on(i) ? " on" : ""}" title="${s.jenis === "bs" ? "Ketuk: Benar / Salah" : "Tandai sebagai jawaban benar"}" onclick="bsFKunci(${i})"${s.jenis === "bs" && !on(i) ? ' style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5"' : ""}>${tanda(i)}</button><input type="text" class="input" maxlength="400" dir="auto" value="${_bsE(o)}" placeholder="${s.jenis === "bs" ? "Pernyataan " + (i + 1) : "Pilihan " + "ABCDEF"[i]}">${s.opsi.length > 2 ? `<button type="button" class="btn btn-sm btn-outline" title="Hapus" onclick="bsFHapusOpsi(${i})">✕</button>` : ""}</div>`).join("")
    + (s.opsi.length < (s.jenis === "bs" ? 6 : 5) ? `<button type="button" class="bs-b kecil" style="${_bsW("var(--accent-rgb)", "var(--accent)")};justify-self:start" onclick="bsFTambahOpsi()">➕ Tambah ${s.jenis === "bs" ? "pernyataan" : "pilihan"}</button>` : "");
}
function bsFKunci(i) {
  const s = _bsBacaForm();
  if (s.jenis === "mcma") { const k = new Set(s.kunci || []); k.has(i) ? k.delete(i) : k.add(i); s.kunci = [...k].sort((a, b) => a - b); }
  else if (s.jenis === "bs") { s.kunci = s.opsi.map((_, n) => (n === i ? ((s.kunci || [])[n] ? 0 : 1) : (s.kunci || [])[n] ? 1 : 0)); }
  else s.kunci = i;
  bsFOpsi();
}
function bsFTambahOpsi() { const s = _bsBacaForm(); s.opsi.push(""); if (s.jenis === "bs") s.kunci = [...(s.kunci || []), 1]; bsFOpsi(); }
function bsFHapusOpsi(i) {
  const s = _bsBacaForm(); s.opsi.splice(i, 1);
  if (s.jenis === "mcma") s.kunci = (s.kunci || []).filter((k) => k !== i).map((k) => (k > i ? k - 1 : k));
  else if (s.jenis === "bs") { s.kunci = [...(s.kunci || [])]; s.kunci.splice(i, 1); }
  else if (s.kunci >= s.opsi.length || s.kunci === i) s.kunci = 0; else if (s.kunci > i) s.kunci--;
  bsFOpsi();
}
async function bsSimpanSoal(lagi) {
  const s = _bsBacaForm();
  if (!s.tanya) return toast("Pertanyaan belum diisi", "error");
  if (!s.topik) return toast("Topik belum diisi", "error");
  if (s.jenis === "isian") { if (!s.kunci) return toast("Isi jawaban yang benar", "error"); }
  else {
    const opsi = s.opsi.filter(Boolean);
    if (opsi.length < 2 || opsi.length !== s.opsi.length) return toast(s.jenis === "bs" ? "Isi semua pernyataan (minimal 2)" : "Isi semua pilihan jawaban (minimal 2)", "error");
    if (new Set(opsi).size !== opsi.length) return toast("Ada pilihan / pernyataan yang sama", "error");
    if (s.jenis === "mcma" && (opsi.length < 3 || !(s.kunci || []).length)) return toast("PG Kompleks: minimal 3 pilihan dan tandai jawaban benarnya", "error");
  }
  if (!Object.values(s.guna).some(Boolean)) return toast("Pilih minimal satu tujuan soal", "error");
  const kirimS = { ...s, id: BS.edit.id || undefined, opsi: s.jenis === "isian" ? [] : s.opsi };
  const pindah = BS.edit.id && BS.edit.jjLama !== s.jj ? { [BS.edit.id]: BS.edit.jjLama } : null;
  try {
    const r = await bsApi("POST", { aksi: "simpan", soal: [kirimS], pindah });
    if (r.tolak) throw new Error("Soal ini milik guru lain, tidak bisa diubah");
    toast(lagi ? "Soal tersimpan · lanjut soal berikutnya" : "Soal tersimpan di Bank Soal", "success");
    const tetap = { jj: s.jj, topik: s.topik, mapel: s.mapel, lv: s.lv, sumber: s.sumber, guna: { ...s.guna }, kelas: [...s.kelas], jenis: s.jenis, gaya: s.gaya, olv: s.olv, teks: s.teks };
    await renderBankSoalInit();
    if (lagi) {
      bsEditor(); Object.assign(BS.edit.s, tetap); qs("bs-f-topik").value = tetap.topik; qs("bs-f-mapel").value = tetap.mapel; qs("bs-f-sumber").value = tetap.sumber; qs("bs-f-teks").value = tetap.teks || "";
      bsFJenjang(tetap.jj); BS.edit.s.kelas = tetap.kelas; bsFKelas(); bsFLv(tetap.lv); bsFGaya(tetap.gaya); bsFOlv(tetap.olv || 1); BS.edit.s.jenis = "pg"; bsFJenis(tetap.jenis);
      document.querySelectorAll("#bs-f-guna button").forEach((b, i) => b.classList.toggle("on", !!tetap.guna[Object.keys(BS_GUNA)[i]])); BS.edit.s.guna = tetap.guna; setTimeout(() => qs("bs-f-tanya") && qs("bs-f-tanya").focus(), 80);
    } else closeModal();
  } catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
async function bsHapus(jj, id) {
  const s = _bsAmbil(jj, id), kd = _bsKode(id); if (!s) return;
  if (!(await konfirmasiTema(`Hapus soal ini dari Bank Soal?\n\n"${_bsE(String(s.tanya).slice(0, 120))}"\n\nSoal yang sudah dipakai di tryout/ujian yang sedang berjalan bisa membuat jumlah soal paket berkurang.`, { judul: "Hapus Soal", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { await bsApi("POST", { aksi: "hapus", ids: [[jj, id]] }); if (kd) { delete BS.packIsi[kd][id]; BS.pack[kd].n--; } else delete BS.bank[jj][id]; toast("Soal dihapus", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ── tempel banyak soal sekaligus ──
const BS_CONTOH = `Apa arti kata berikut? | السَّبُّورَةُ
A. Papan tulis *
B. Pena
C. Penghapus
D. Meja
Pembahasan: السَّبُّورَةُ = papan tulis.

Dhamir yang tepat untuk "kami / kita" adalah…
A. نَحْنُ *
B. أَنْتُمْ
C. هُمْ
D. أَنَا`;
function bsTempel() {
  BS.tempel = { jj: BS.f.jj || "B", lv: 3, guna: { latihan: true, tryout: true, ujian: true, aoc: true }, hasil: [] };
  openModal(`<h3 style="margin:0 0 4px">📋 Tempel Banyak Soal</h3><p class="bs-catatan" style="margin:0 0 10px">Salin soal dari Word / WhatsApp lalu tempel di bawah. Pisahkan tiap soal dengan <b>baris kosong</b>. Tandai jawaban benar dengan <b>*</b> di akhir pilihan (boleh lebih dari satu = PG Kompleks). Teks Arab / bacaan boleh ditulis setelah tanda <b>|</b>.<br>Benar/Salah: akhiri tiap pernyataan dengan <b>[B]</b> atau <b>[S]</b>. Isian: tanpa pilihan, tulis <b>Jawaban: 12</b>.</p>
    <div class="bs-f">
      <label>Jenjang<div class="bs-seg" id="bs-t-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${BS.tempel.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.tempel.jj='${k}';document.querySelectorAll('#bs-t-jj button').forEach((b,i)=>b.classList.toggle('on','ABC'[i]==='${k}'))">${j[0]}</button>`).join("")}</div></label>
      <div class="dua"><label>Mapel<input class="input" id="bs-t-mapel" maxlength="40" list="bs-dl-mapel2" value="${_bsE(BS.f.mapel || "Bahasa Arab")}"><datalist id="bs-dl-mapel2">${BS_MAPEL.map((m) => `<option value="${m}">`).join("")}</datalist></label>
        <label>Topik semua soal<input class="input" id="bs-t-topik" maxlength="50" list="bs-dl-pilar" placeholder="Mis. Mufradat, Aljabar" value="${_bsE(BS.f.topik || "")}"><datalist id="bs-dl-pilar">${BS_PILAR.map((m) => `<option value="${m}">`).join("")}</datalist></label></div>
      <div class="dua"><label>Gaya ujian<select class="input" id="bs-t-gaya" onchange="qs('bs-t-olv-w').hidden=this.value!=='olim'">${Object.entries(BS_GAYA).map(([k, g]) => `<option value="${k}">${g[0]} ${g[1]}</option>`).join("")}</select></label>
        <label>Tingkat<select class="input" id="bs-t-lv">${[1, 2, 3, 4, 5].map((v) => `<option value="${v}" ${v === 3 ? "selected" : ""}>${"★".repeat(v)} ${BS_LV[v]}</option>`).join("")}</select></label></div>
      <label id="bs-t-olv-w" hidden>Level Olimpiade<select class="input" id="bs-t-olv">${[1, 2, 3, 4].map((v) => `<option value="${v}">Level ${v} · ${BS_OLV[v]}</option>`).join("")}</select></label>
      <label>Sumber / kitab<input class="input" id="bs-t-sumber" maxlength="80" list="bs-dl-sumber2"><datalist id="bs-dl-sumber2">${BS_SUMBER.map((x) => `<option value="${_bsE(x)}">`).join("")}</datalist></label>
      <label>Arahkan ke<div class="bs-seg" id="bs-t-guna">${Object.entries(BS_GUNA).map(([k, g]) => `<button type="button" class="on" style="${_bsW(g[3], g[4])}" onclick="BS.tempel.guna['${k}']=!BS.tempel.guna['${k}'];this.classList.toggle('on')">${g[0]} ${g[1]}</button>`).join("")}</div></label>
      <label>Soal<textarea class="input" id="bs-t-isi" rows="10" dir="auto" placeholder="${_bsE(BS_CONTOH)}" oninput="bsTempelPeriksa()"></textarea></label>
      <div id="bs-t-hasil" class="bs-catatan">Belum ada soal terbaca.</div>
      <div style="display:flex;justify-content:flex-end"><button class="btn btn-accent" id="bs-t-simpan" disabled onclick="bsTempelSimpan()">💾 Simpan Soal</button></div></div>`);
}
// urai teks tempelan → soal; jenis dikenali otomatis: * lebih dari satu = PG kompleks · [B]/[S] = benar/salah · "Jawaban: 12" tanpa pilihan = isian
function _bsUrai(teksMasuk) {
  return String(teksMasuk || "").replace(/\r/g, "").split(/\n\s*\n/).map((blok) => {
    const baris = blok.split("\n").map((x) => x.trim()).filter(Boolean); if (!baris.length) return null;
    const s = { tanya: "", teks: "", opsi: [], kunci: -1, bahas: "", jenis: "pg" }; const tanya = [], bintang = [], bs = []; let kunciTeks = "";
    baris.forEach((b) => {
      const m = b.match(/^\(?([A-Fa-f])[\.\)]\s*(.+)$/), pb = b.match(/^(pembahasan|penjelasan|bahas)\s*[:：]\s*(.*)$/i), kj = b.match(/^(kunci|jawaban)\s*[:：]\s*(.+)$/i);
      if (pb) s.bahas = pb[2];
      else if (kj) kunciTeks = kj[2].trim();
      else if (m && s.opsi.length < 6) {
        let o = m[2].trim();
        const tb = o.match(/\s*\[(B|S|Benar|Salah)\]\s*$/i); if (tb) { bs.push(/^b/i.test(tb[1]) ? 1 : 0); o = o.slice(0, tb.index).trim(); }
        if (/\*\s*$/.test(o)) { bintang.push(s.opsi.length); o = o.replace(/\s*\*\s*$/, ""); }
        s.opsi.push(o);
      }
      else if (!s.opsi.length) tanya.push(b.replace(/^\d+[\.\)]\s*/, ""));
    });
    if (bs.length && bs.length === s.opsi.length) { s.jenis = "bs"; s.kunci = bs; }
    else if (!s.opsi.length && kunciTeks) { s.jenis = "isian"; s.kunci = kunciTeks.slice(0, 60); }
    else {
      const huruf = /^[A-Fa-f](\s*[,&]\s*[A-Fa-f])*$/.test(kunciTeks) ? kunciTeks.toUpperCase().match(/[A-F]/g).map((h) => "ABCDEF".indexOf(h)) : [];
      const k = [...new Set([...bintang, ...huruf])].filter((x) => x < s.opsi.length).sort((a, b) => a - b);
      if (k.length > 1) { s.jenis = "mcma"; s.kunci = k; } else s.kunci = k.length ? k[0] : -1;
    }
    const t = tanya.join("\n").replace(/\\\(.*?\\\)/g, (x) => x.replace(/\|/g, "\\vert ")), bagi = t.split("|"); s.tanya = bagi[0].trim(); s.teks = bagi.slice(1).join("|").trim();
    if (!s.tanya && _bsAr(s.teks)) s.tanya = "Pilih jawaban yang tepat!";
    return s;
  }).filter(Boolean);
}
const _bsSahTempel = (s) => !!s.tanya && (s.jenis === "isian" ? !!s.kunci : s.jenis === "bs" ? s.opsi.length >= 2 : s.jenis === "mcma" ? s.opsi.length >= 3 && s.kunci.length > 0 : s.opsi.length >= 2 && s.kunci >= 0);
const _bsKunciTeks = (s) => (s.jenis === "isian" ? "jawaban " + s.kunci : s.jenis === "bs" ? s.kunci.map((x) => (x ? "B" : "S")).join("") : s.jenis === "mcma" ? "kunci " + s.kunci.map((k) => "ABCDEF"[k]).join("+") : s.kunci >= 0 ? "kunci " + "ABCDEF"[s.kunci] : "");
function bsTempelPeriksa() {
  const hasil = _bsUrai(qs("bs-t-isi").value), sah = hasil.filter(_bsSahTempel), salah = hasil.length - sah.length;
  BS.tempel.hasil = sah;
  qs("bs-t-hasil").innerHTML = hasil.length ? `<b style="color:#047857">✅ ${sah.length} soal siap disimpan</b>${salah ? ` · <b class="bs-kurang">⚠️ ${salah} soal belum lengkap</b> (pertanyaan, pilihan, atau tanda kunci belum ada)` : ""}<div class="bs-pratinjau" style="margin-top:6px">${hasil.slice(0, 40).map((s, i) => `<div>${_bsSahTempel(s) ? "✅" : "⚠️"} <b>${i + 1}.</b> ${s.jenis !== "pg" ? BS_JENIS[s.jenis][0] + " " : ""}${_bsE(s.tanya.slice(0, 90))}${s.teks ? ` <span style="font-family:Amiri,serif">${_bsE(s.teks.slice(0, 40))}</span>` : ""} · ${s.jenis === "isian" ? "isian" : s.opsi.length + (s.jenis === "bs" ? " pernyataan" : " pilihan")}${_bsKunciTeks(s) ? " · " + _bsE(_bsKunciTeks(s)) : ""}</div>`).join("")}</div>` : "Belum ada soal terbaca.";
  qs("bs-t-simpan").disabled = !sah.length; qs("bs-t-simpan").textContent = sah.length ? `💾 Simpan ${sah.length} Soal` : "💾 Simpan Soal";
}
async function bsTempelSimpan() {
  const t = BS.tempel, topik = qs("bs-t-topik").value.trim(), mapel = qs("bs-t-mapel").value.trim() || "Bahasa Arab", gaya = qs("bs-t-gaya").value;
  if (!topik) return toast("Isi topik untuk soal-soal ini", "error");
  if (!Object.values(t.guna).some(Boolean)) return toast("Pilih minimal satu tujuan soal", "error");
  const soal = t.hasil.map((s) => ({ ...s, jj: t.jj, topik, mapel, gaya, olv: +qs("bs-t-olv").value || 1, lv: +qs("bs-t-lv").value, sumber: qs("bs-t-sumber").value.trim(), guna: { ...t.guna }, kelas: [] }));
  try { const r = await bsApi("POST", { aksi: "simpan", soal }); toast(`${r.simpan} soal tersimpan di Bank Soal`, "success"); closeModal(); BS.f.jj = t.jj; BS.f.topik = topik; await renderBankSoalInit(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}

// ── impor sumber lama (sekali) ──
async function bsImporBawaan() {
  if (!(await konfirmasiTema("Masukkan 177 soal Bahasa Arab bawaan AOC (89 Paket B, 88 Paket C) ke Bank Soal?\n\nSetelah itu soal-soal ini bisa diubah, ditambah kelasnya, dan diarahkan ke latihan, tryout, ujian, atau lomba.", { judul: "Masukkan Soal AOC", ikon: "📥", teksYa: "Masukkan" }))) return;
  try {
    const bawaan = await (await fetch("assets/champions/bank-arab.json")).json();
    const soal = bawaan.map((x) => ({ id: x.id, jj: x.lv === "C" ? "C" : "B", lv: Math.min(5, Math.max(1, +x.d || 3)), topik: x.topik || "Umum", tanya: x.tanya, teks: x.teks || "", opsi: x.opsi, kunci: 0, bahas: x.info || "", gambar: x.gambar || "", sumber: "Bank soal AOC", mapel: "Bahasa Arab", guna: { latihan: true, tryout: true, ujian: true, aoc: true }, kelas: [] }));
    let n = 0; for (let i = 0; i < soal.length; i += 100) n += (await bsApi("POST", { aksi: "simpan", soal: soal.slice(i, i + 100) })).simpan;
    toast(`${n} soal AOC masuk ke Bank Soal`, "success"); await renderBankSoalInit();
  } catch (e) { toast("Gagal: " + e.message, "error"); }
}
// berkas soal siap pakai (.json: { jenis:"bank-soal", soal:[…] }) — kunci tidak ditaruh di situs/repo yang bisa dibuka umum
function bsUnggahBerkas() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = () => inp.files[0] && inp.files[0].text().then(bsBerkasSoal);
  inp.click();
}
async function bsBerkasSoal(isi) {
  let soal; try { const d = JSON.parse(String(isi).replace(/^\uFEFF/, "")); if (d.jenis !== "bank-soal") throw 0; soal = (d.soal || []).filter((s) => s && s.id && BS_JJ[s.jj] && s.tanya && Array.isArray(s.opsi)); if (!soal.length) throw 0; }
  catch (e) { return toast("Berkas ini bukan berkas Bank Soal", "error"); }
  const kodeB = [...new Set(soal.map((s) => _bsKode(s.id)).filter(Boolean))];
  try { for (const k of kodeB) await _bsMuatKode(k, true); } catch (e) { return toast("Gagal memeriksa isi pack: " + e.message, "error"); }
  const ada = new Set([..._bsSemua(), ...kodeB.flatMap(_bsIsiKode)].map((s) => s.jj + s.id)), baru = soal.filter((s) => !ada.has(s.jj + s.id)), hit = {};
  if (!baru.length) return toast(`Semua ${_bsRibu(soal.length)} soal di berkas ini sudah ada di Bank Soal`, "success");
  baru.forEach((s) => { const kd = _bsKode(s.id), k = kd ? _bsNamaKode(kd) : `${BS_JJ[s.jj][0]} · Bank umum · ${BS_LEVEL[_bsLevel(s)][1]}`; hit[k] = (hit[k] || 0) + 1; });
  if (!(await konfirmasiTema(`Masukkan ${_bsRibu(baru.length)} soal ke Bank Soal?\n\n${Object.entries(hit).map(([k, n]) => `${_bsE(k)}: <b>${_bsRibu(n)} soal</b>`).join("\n")}${baru.length < soal.length ? `\n\n${_bsRibu(soal.length - baru.length)} soal lain sudah ada dan tidak ditimpa.` : ""}`, { judul: "Unggah Berkas Soal", ikon: "📂", teksYa: "Masukkan" }))) return;
  let n = 0;
  try { for (let i = 0; i < baru.length; i += 100) n += (await bsApi("POST", { aksi: "simpan", soal: baru.slice(i, i + 100) })).simpan; toast(`${_bsRibu(n)} soal masuk ke Bank Soal`, "success"); }
  catch (e) { toast(`Baru ${_bsRibu(n)} soal yang masuk (${e.message}). Unggah lagi berkas yang sama untuk melanjutkan.`, "error"); }
  await renderBankSoalInit();
}
async function bsImporOlimpiade() {
  try {
    const d = await bsApi("GET", "b=olimpiade"), ada = new Set(_bsSemua().map((s) => s.id));
    const daftar = []; Object.entries(d.olimpiade || {}).forEach(([r, isi]) => Object.entries(isi || {}).forEach(([id, s]) => { if (s && s.tanya && Array.isArray(s.opsi)) daftar.push({ r, id: "ol" + r + "_" + String(id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 28), s }); }));
    const baru = daftar.filter((x) => !ada.has(x.id));
    if (!baru.length) return toast(daftar.length ? "Semua soal Olimpiade Portal sudah ada di Bank Soal" : "Belum ada soal di Olimpiade Portal", "success");
    if (!(await konfirmasiTema(`Salin ${baru.length} soal dari menu Olimpiade Portal (Portal Santri → Olimpiade) ke Bank Soal?\n\nSoal lama tetap ada di tempat asalnya. Di Bank Soal soal-soal ini diarahkan ke 🎯 Latihan; soal mapel selain Bahasa Arab tidak ikut ke OBA.`, { judul: "Pindahkan Soal Olimpiade", ikon: "🔄", teksYa: "Salin" }))) return;
    const soal = baru.map(({ r, id, s }) => ({ id, jj: ["A", "B", "C"].includes(s.jj) ? s.jj : r === "A" ? "A" : "B", lv: 3, topik: s.mapel || (s.kat === "diniyyah" ? "Diniyyah" : "Umum"), mapel: /arab/i.test(s.mapel || "") ? "Bahasa Arab" : s.mapel || (s.kat === "diniyyah" ? "Diniyyah" : "Umum"), tanya: s.tanya, teks: "", opsi: s.opsi, kunci: +s.kunci || 0, bahas: s.bahas || "", sumber: "Olimpiade Portal", guna: { latihan: true }, kelas: [] }));
    let n = 0; for (let i = 0; i < soal.length; i += 100) n += (await bsApi("POST", { aksi: "simpan", soal: soal.slice(i, i + 100) })).simpan;
    toast(`${n} soal disalin ke Bank Soal`, "success"); await renderBankSoalInit();
  } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ════════════ OBA ════════════
function bsGambarOba() {
  const el = qs("bs-isi"); if (!el) return;
  const tahap = [
    ["1", "Pendaftaran", "16 Mar – 16 Apr 2026", "Daring · Rp300.000 per lembaga (6 murid + 2 guru)", "100,116,139", "#475569", []],
    ["2", "Kab/Kota · OBA-K", "Guru 9 Mei · Murid 16 Mei 2026", "Di sekolah masing-masing, diawasi Zoom", "5,150,105", "#047857", ["50 soal PG", "45 menit"]],
    ["3", "Provinsi · OBA-P", "29 Agustus 2026", "Titik lokasi dari pengurus provinsi", "59,130,246", "#1d4ed8", ["75 soal PG", "60 menit"]],
    ["4", "Nasional · OBA-N", "10–12 November 2026", "Asrama Haji Jakarta", "217,119,6", "#b45309", ["100 soal PG", "75 menit"]],
  ];
  const paket = Object.entries(BS.paket).filter(([, p]) => p).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  const kini = Date.now(), st = (p) => (p.status === "draf" ? "draf" : p.status === "tutup" || (p.tutup && kini > Date.parse(p.tutup)) ? "tutup" : p.buka && kini < Date.parse(p.buka) ? "nanti" : "buka");
  const ST = { draf: "Draf", buka: "Dibuka", nanti: "Terjadwal", tutup: "Ditutup" };
  el.innerHTML = `<div style="display:grid;gap:12px">
    <div class="bs-oba-kepala"><h3>🏅 Olimpiade Bahasa Arab (OBA) ke-9 · 2026</h3><p>Penyelenggara: Forum MGMP Bahasa Arab se-Indonesia · juknis terbit 8 Februari 2026. Seleksi berjenjang, semua soal <b>pilihan ganda</b> di aplikasi ujian daring (CBT).</p>
      <div class="bs-catat-oba">📌 OBA 2026 sudah selesai (final nasional 10–12 November 2026). Paket di bawah dipakai untuk <b>persiapan OBA berikutnya</b> dengan format juknis 2026 sampai juknis baru terbit.</div></div>
    <div class="bs-garis">${tahap.map(([ke, j, tgl, ket, rgb, hex, angka], i) => `<div class="bs-tahap" style="${_bsW(rgb, hex)};animation-delay:${i * 50}ms"><span class="ke">TAHAP ${ke}</span><b>${j}</b><small>📅 ${tgl}<br>${ket}</small>${angka.length ? `<div class="angka">${angka.map((a) => `<span>${a}</span>`).join("")}</div>` : ""}</div>`).join("")}</div>
    <div class="bs-info">
      <div><h4>🎓 Kategori untuk Al Umm</h4><ul><li><b>Paket A</b> → Kategori 9 (SD / PKBM Paket A), kelas 3–5</li><li><b>Paket B berasrama</b> → Kategori 6 (SMP / PKBM Paket B boarding), kelas 7–8</li><li><b>Paket C</b> → juknis hanya menyebut SMA/SMK (Kategori 1–2), kelas 10–11</li><li>Guru Bahasa Arab → Kategori 11 (S1, KTA SIMMALI), standar TOAFL</li></ul></div>
      <div><h4>📖 Materi rujukan</h4><ul><li><b>SD/MI:</b> Al-'Arabiyyah baina Yadai Auladina, Erlangga, buku SOBA</li><li><b>SMP:</b> Silsilah Al-'Arabiyyah baina Yadaik 1a–1b, Erlangga, SOBA (+Nahwu & Sharaf berasrama)</li><li><b>SMA:</b> Erlangga, SOBA, kurikulum nasional (+baina Yadaik 2a–2b berasrama)</li></ul></div>
      <div><h4>🏆 Penilaian & penghargaan</h4><ul><li>Lolos ke tahap berikutnya: nilai <b>≥ 80</b> (kuota sesuai jumlah peserta)</li><li>Nasional: peringkat 1–3 emas, 4–9 perak, 10–15 perunggu</li><li>Keluar dari layar ujian (tanda block) 5 kali = <b>diskualifikasi</b></li><li>Juknis tidak mengatur nilai minus untuk jawaban salah</li></ul></div>
    </div>
    ${_bsPackHTML()}
    <div class="bs-alat" style="position:static"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b style="font-size:14.5px">📦 Paket Tryout & Ujian OBA</b><div class="bs-catatan">Soal diambil acak dari Bank Soal (Bahasa Arab) sesuai jenjang & kelas, berbeda urutan tiap santri, dinilai di server. Santri mengerjakan di Portal Santri → Akademik → OBA.</div></div>
      <button class="bs-b" style="${_bsW("217,119,6", "#b45309")}" onclick="bsPaketForm(null,'tryout')"><span class="ik">📝</span>Tryout Baru</button><button class="bs-b" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsPaketForm(null,'ujian')"><span class="ik">🧪</span>Ujian Baru</button></div></div>
    <div class="bs-paket">${paket.length ? paket.map(([pid, p], i) => {
      const s = st(p), tersedia = _bsTersedia(p);
      const [rgb, hex] = p.jenis === "ujian" ? ["220,38,38", "#b91c1c"] : ["217,119,6", "#b45309"];
      return `<div class="bs-pk" style="${_bsW(rgb, hex)};animation-delay:${i * 40}ms"><span class="ik">${p.jenis === "ujian" ? "🧪" : "📝"}</span>
        <div class="tengah"><b>${_bsE(p.judul)}</b><span class="bs-st ${s}">${ST[s]}</span>
          <small>${p.jenis === "ujian" ? "Ujian" : "Tryout"} · ${BS_TAHAP[p.tahap] ? BS_TAHAP[p.tahap].nama : "Bebas"} · ${BS_JJ[p.jj][0]}${p.kelas && p.kelas.length ? " kelas " + p.kelas.join(", ") : ""} · ${p.n} soal · ${p.menit} menit${p.tingkat && p.tingkat.length ? " · Level " + p.tingkat.map((l) => BS_LEVEL[l][1]).join(", ") : ""}${p.asal ? ` · ${BS_ASAL[p.asal][0]} ${BS_ASAL[p.asal][1]} Pack ${p.pack || 1}` : ""}</small>
          <small>${p.buka ? "🗓️ " + _bsTgl(p.buka) : "🗓️ Bisa dikerjakan kapan saja"}${p.tutup ? " sampai " + _bsTgl(p.tutup) : ""} · 👥 ${_bsRibu(BS.peserta[pid] || 0)} santri selesai · ${tersedia < p.n ? `<span class="bs-kurang">⚠️ soal tersedia ${tersedia} dari ${p.n}</span>` : `✅ ${_bsRibu(tersedia)} soal tersedia`}${p.kunciTampil ? " · kunci tampil setelah selesai" : ""}</small></div>
        <div class="bs-aksi">${s === "buka" || s === "nanti" ? `<button class="bs-b kecil" style="${_bsW("100,116,139", "#475569")}" onclick="bsPaketStatus('${pid}','tutup')">⏸ Tutup</button>` : `<button class="bs-b kecil" style="${_bsW("5,150,105", "#047857")}" onclick="bsPaketStatus('${pid}','buka')">▶ Buka</button>`}
          <button class="bs-b kecil" style="${_bsW("59,130,246", "#1d4ed8")}" onclick="bsHasil('${pid}')">📊 Hasil</button><button class="bs-b kecil" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsPaketForm('${pid}')">✏️ Ubah</button><button class="bs-b kecil" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsPaketHapus('${pid}')">🗑️</button></div></div>`;
    }).join("") : `<div class="bs-kosong"><span class="ik">📦</span><b>Belum ada paket tryout atau ujian</b><br>Buat <b>📝 Tryout Baru</b> dengan format Kab/Kota (50 soal · 45 menit), Provinsi (75 · 60), atau Nasional (100 · 75).</div>`}</div>
    <p class="bs-catatan" style="margin:0 4px">Sumber: Petunjuk Teknis OBA Nasional ke-9 Tahun 2026, Forum MGMP Bahasa Arab se-Indonesia (salinan di Scribd).</p></div>`;
}
const _bsTgl = (v) => { try { return new Date(v).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return v; } };
const _bsLokal = (v) => { if (!v) return ""; const d = new Date(v); if (isNaN(d)) return ""; const z = new Date(d.getTime() - d.getTimezoneOffset() * 60e3); return z.toISOString().slice(0, 16); };

function bsPaketForm(pid, jenis) {
  const p = pid ? { ...BS.paket[pid], pid } : { judul: "", jenis: jenis || "tryout", tahap: "K", jj: "B", kelas: [], n: 50, menit: 45, buka: "", tutup: "", topik: [], kunciTampil: (jenis || "tryout") === "tryout", status: "draf", asal: _bsAsalBawaan("B", jenis || "tryout") };
  BS.pf = p;
  const topik = [...new Set([..._bsSemua().filter((x) => /arab/i.test(x.mapel || "Bahasa Arab")).map((x) => x.topik), ..._bsDaftarKode().flatMap((k) => Object.keys(BS.pack[k].tp || {}))])].sort();
  openModal(`<h3 style="margin:0 0 4px">${pid ? "✏️ Ubah Paket" : p.jenis === "ujian" ? "🧪 Ujian OBA Baru" : "📝 Tryout OBA Baru"}</h3><p class="bs-catatan" style="margin:0 0 12px">Santri mengerjakan sekali. Soal diacak per santri dari Bank Soal, keluar aplikasi 5 kali = dihentikan (seperti juknis OBA).</p>
    <div class="bs-f">
      <label>Judul<input class="input" id="bs-p-judul" maxlength="80" value="${_bsE(p.judul)}" placeholder="Mis. Tryout OBA-K Paket B #1"></label>
      <label>Jenis<div class="bs-seg" id="bs-p-jenis">${[["tryout", "📝 Tryout", "217,119,6", "#b45309"], ["ujian", "🧪 Ujian", "220,38,38", "#b91c1c"]].map(([k, t, rgb, hex]) => `<button type="button" class="${p.jenis === k ? "on" : ""}" style="${_bsW(rgb, hex)}" onclick="setTimeout(bsPAsalIsi);BS.pf.jenis='${k}';document.querySelectorAll('#bs-p-jenis button').forEach(b=>b.classList.toggle('on',b.textContent.includes('${t.slice(3)}')))">${t}</button>`).join("")}</div></label>
      <label>Format juknis OBA<div class="bs-seg" id="bs-p-tahap">${Object.entries(BS_TAHAP).map(([k, t]) => `<button type="button" class="${p.tahap === k ? "on" : ""}" style="${_bsW("5,150,105", "#047857")}" onclick="bsPTahap('${k}')">${t.nama}<br><small style="font-weight:600">${k === "X" ? "atur sendiri" : t.n + " soal · " + t.menit + " mnt"}</small></button>`).join("")}</div></label>
      <div class="dua"><label>Jumlah soal<input class="input" id="bs-p-n" type="number" min="5" max="100" value="${p.n}"></label><label>Waktu (menit)<input class="input" id="bs-p-menit" type="number" min="5" max="180" value="${p.menit}"></label></div>
      <label>Jenjang<div class="bs-seg" id="bs-p-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${p.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.pf.jj='${k}';BS.pf.kelas=[];BS.pf.pack=0;BS.pf.asal=_bsAsalBawaan('${k}',BS.pf.jenis);document.querySelectorAll('#bs-p-jj button').forEach((b,i)=>b.classList.toggle('on','ABC'[i]==='${k}'));bsPKelas();bsPAsalIsi()">${j[0]}</button>`).join("")}</div></label>
      <label>Kelas peserta <small style="font-weight:600">(kosongkan = semua kelas)</small><div class="bs-seg" id="bs-p-kelas"></div></label>
      <label>Ambil soal dari<div class="bs-seg" id="bs-p-asal"></div></label>
      <label>Level kesulitan <small style="font-weight:600">(kosongkan = semua level)</small><div class="bs-seg" id="bs-p-tingkat">${Object.entries(BS_LEVEL).map(([l, [ik, n, rgb, hex]]) => `<button type="button" data-l="${l}" class="${(p.tingkat || []).includes(+l) ? "on" : ""}" style="${_bsW(rgb, hex)}" onclick="this.classList.toggle('on')">${ik} ${n}</button>`).join("")}</div></label>
      <label>Topik <small style="font-weight:600">(kosongkan = semua topik)</small><div class="bs-seg" id="bs-p-topik">${topik.map((t) => `<button type="button" class="${(p.topik || []).includes(t) ? "on" : ""}" onclick="this.classList.toggle('on')">${_bsE(t)}</button>`).join("") || '<small class="bs-catatan">Belum ada soal Bahasa Arab di Bank Soal.</small>'}</div></label>
      <div class="dua"><label>Dibuka mulai <small style="font-weight:600">(boleh kosong)</small><input class="input" id="bs-p-buka" type="datetime-local" value="${_bsLokal(p.buka)}"></label><label>Ditutup <small style="font-weight:600">(boleh kosong)</small><input class="input" id="bs-p-tutup" type="datetime-local" value="${_bsLokal(p.tutup)}"></label></div>
      <label style="display:flex;gap:8px;align-items:center;font-weight:700;color:var(--text-primary)"><input type="checkbox" id="bs-p-kunci" ${p.kunciTampil ? "checked" : ""}> Tampilkan kunci & pembahasan setelah santri selesai</label>
      <label>Status<select class="input" id="bs-p-status"><option value="draf" ${p.status === "draf" ? "selected" : ""}>📝 Draf (belum terlihat santri)</option><option value="buka" ${p.status === "buka" ? "selected" : ""}>▶ Dibuka</option><option value="tutup" ${p.status === "tutup" ? "selected" : ""}>⏸ Ditutup</option></select></label>
      <div style="display:flex;justify-content:flex-end"><button class="btn btn-accent" onclick="bsPaketSimpan()">💾 Simpan Paket</button></div></div>`);
  bsPKelas(); bsPAsalIsi();
}
function bsPTahap(k) { BS.pf.tahap = k; document.querySelectorAll("#bs-p-tahap button").forEach((b, i) => b.classList.toggle("on", Object.keys(BS_TAHAP)[i] === k)); if (k !== "X") { qs("bs-p-n").value = BS_TAHAP[k].n; qs("bs-p-menit").value = BS_TAHAP[k].menit; } }
function bsPKelas() { const p = BS.pf, el = qs("bs-p-kelas"); if (el) el.innerHTML = BS_KELAS[p.jj].map((k) => `<button type="button" class="${(p.kelas || []).includes(k) ? "on" : ""}" onclick="BS.pf.kelas=BS.pf.kelas.includes(${k})?BS.pf.kelas.filter(x=>x!==${k}):[...BS.pf.kelas,${k}];bsPKelas()">Kelas ${k}</button>`).join(""); }
async function bsPaketSimpan() {
  const p = BS.pf, v = (id) => qs(id).value;
  const iso = (x) => (x ? new Date(x).toISOString() : "");
  const kirimP = { pid: p.pid, judul: v("bs-p-judul").trim(), jenis: p.jenis, tahap: p.tahap, jj: p.jj, kelas: p.kelas || [], n: +v("bs-p-n"), menit: +v("bs-p-menit"), buka: iso(v("bs-p-buka")), tutup: iso(v("bs-p-tutup")), topik: [...document.querySelectorAll("#bs-p-topik button.on")].map((b) => b.textContent), asal: p.asal || "", tingkat: [...document.querySelectorAll("#bs-p-tingkat button.on")].map((b) => +b.dataset.l), kunciTampil: qs("bs-p-kunci").checked, status: v("bs-p-status") };
  if (!kirimP.judul) return toast("Isi judul paket", "error");
  if (kirimP.buka && kirimP.tutup && kirimP.tutup <= kirimP.buka) return toast("Waktu tutup harus setelah waktu buka", "error");
  const ada = _bsTersedia({ ...kirimP, pack: p.pack }); if (kirimP.status === "buka" && ada < kirimP.n) return toast(`Soal yang cocok baru ${ada} dari ${kirimP.n}. Kurangi jumlah soal atau ubah pilihannya.`, "error");
  try { const r = await bsApi("POST", { aksi: "paket", p: kirimP }); BS.paket[r.pid] = r.paket; toast("Paket tersimpan", "success"); closeModal(); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsPaketStatus(pid, status) {
  const p = BS.paket[pid]; if (!p) return;
  const tutupLewat = status === "buka" && p.tutup && Date.now() > Date.parse(p.tutup);
  try { const r = await bsApi("POST", { aksi: "paket", p: { ...p, pid, status, tutup: tutupLewat ? "" : p.tutup } }); BS.paket[pid] = r.paket; toast(status === "buka" ? "Paket dibuka untuk santri" : "Paket ditutup", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsPaketHapus(pid) {
  const p = BS.paket[pid]; if (!p) return;
  if (!(await konfirmasiTema(`Hapus paket "${_bsE(p.judul)}"?\n\n${BS.peserta[pid] ? `🗑️ <b>Hasil ${BS.peserta[pid]} santri ikut terhapus</b> dan tidak bisa dikembalikan.` : "Belum ada santri yang mengerjakan."}\n\nSoal di Bank Soal tidak ikut terhapus.`, { judul: "Hapus Paket", ikon: "🗑️", teksYa: "Hapus" }))) return;
  try { await bsApi("POST", { aksi: "hapusPaket", pid }); delete BS.paket[pid]; toast("Paket dihapus", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsHasil(pid, akd) { // akd=1 → paket tryout Akademik
  const p = akd ? (BS.akd && BS.akd.paket[pid]) : BS.paket[pid]; if (!p) return;
  openModal(`<h3 style="margin:0">📊 Hasil · ${_bsE(p.judul)}</h3><div id="bs-hasil">${loadingHTML("Memuat hasil…")}</div>`, { lebar: true });
  try {
    const d = await bsApi("GET", "b=hasil&p=" + encodeURIComponent(pid) + (akd ? "&akd=1" : "")), semua = Object.entries(d.hasil || {}).filter(([, h]) => h);
    const selesai = semua.filter(([, h]) => h.t).sort((a, b) => b[1].nilai - a[1].nilai || a[1].d - b[1].d), jalan = semua.filter(([, h]) => !h.t);
    const nilai = selesai.map(([, h]) => h.nilai), rata = nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length) : 0, lolos = nilai.filter((x) => x >= 80).length;
    const mmss = (d) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`, kls = (v) => (v >= 80 ? "t" : v >= 60 ? "s" : "r"), med = (i) => ["🥇", "🥈", "🥉"][i] || "";
    qs("bs-hasil").innerHTML = `<div class="bs-ringkas" style="margin-top:12px">${[["👥", selesai.length, "Selesai", "59,130,246", "#1d4ed8"], ["📈", rata, "Rata-rata", "124,58,237", "#6d28d9"], ["🏆", nilai.length ? Math.max(...nilai) : 0, "Tertinggi", "217,119,6", "#b45309"], ["✅", lolos, "Lolos ≥ 80", "5,150,105", "#047857"]].map(([ik, v, t, rgb, hex]) => `<div style="${_bsW(rgb, hex)}"><b>${ik} ${_bsRibu(v)}</b><span>${t}</span></div>`).join("")}</div>
      ${selesai.length ? `<div style="height:170px;margin-bottom:12px"><canvas id="bs-grafik"></canvas></div>` : ""}
      ${selesai.length ? `<div style="overflow:auto"><table class="bs-tabel"><thead><tr><th>#</th><th>Nama</th><th>Kelas</th><th>Nilai</th><th>Benar</th><th>Waktu</th><th>Keluar</th><th></th></tr></thead><tbody>${selesai.map(([k, h], i) => `<tr><td>${med(i) || i + 1}</td><td><b>${_bsE(h.nama)}</b>${h.g ? ' <span class="bs-st tutup">Dihentikan</span>' : ""}${h.lewat ? ' <span class="bs-st nanti">Lewat waktu</span>' : ""}</td><td>${_bsE(h.kelas || "")}</td><td><span class="bs-nilai ${kls(h.nilai)}">${h.nilai}</span></td><td>${h.b}/${h.n}</td><td>${mmss(h.d || 0)}</td><td>${h.k ? "⚠️ " + h.k : "-"}</td><td><button class="bs-b kecil" style="${_bsW("100,116,139", "#475569")}" title="Hapus hasil ini supaya santri bisa mengerjakan ulang" onclick="bsUlang('${pid}','${_bsA(k)}',${akd ? 1 : 0})">🔁</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="bs-kosong"><span class="ik">⏳</span>Belum ada santri yang selesai.</div>`}
      ${jalan.length ? `<p class="bs-catatan" style="margin-top:10px">⏳ Sedang / belum menyelesaikan: ${jalan.map(([, h]) => _bsE(h.nama)).join(", ")}</p>` : ""}`;
    if (selesai.length && typeof Chart !== "undefined") {
      if (BS.chart) { try { BS.chart.destroy(); } catch (e) {} }
      const rentang = ["0–39", "40–59", "60–69", "70–79", "80–89", "90–100"], batas = [[0, 39], [40, 59], [60, 69], [70, 79], [80, 89], [90, 100]];
      const css = getComputedStyle(document.documentElement), garis = css.getPropertyValue("--border-soft").trim() || "#e5e7eb", teks = css.getPropertyValue("--text-secondary").trim() || "#6b7280";
      BS.chart = new Chart(qs("bs-grafik"), { type: "bar", data: { labels: rentang, datasets: [{ label: "Santri", data: batas.map(([a, b]) => nilai.filter((v) => v >= a && v <= b).length), backgroundColor: ["#fca5a5", "#fdba74", "#fcd34d", "#93c5fd", "#6ee7b7", "#34d399"], borderRadius: 8 }] },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${c.raw} santri` } } }, scales: { x: { grid: { display: false }, ticks: { color: teks } }, y: { beginAtZero: true, ticks: { precision: 0, color: teks }, grid: { color: garis } } } } });
    }
  } catch (e) { qs("bs-hasil").innerHTML = `<div class="bs-kosong">${_bsE(e.message)}</div>`; }
}
async function bsUlang(pid, k, akd) {
  if (!(await konfirmasiTema("Hapus hasil santri ini supaya ia bisa mengerjakan paket ini lagi?", { judul: "Izinkan Mengulang", ikon: "🔁", teksYa: "Ya, izinkan" }))) return;
  try { await bsApi("POST", { aksi: "hapusHasil", pid, k, akd: akd ? 1 : 0 }); toast("Santri bisa mengerjakan ulang", "success"); const pe = akd ? BS.akd.peserta : BS.peserta; pe[pid] = Math.max(0, (pe[pid] || 1) - 1); bsHasil(pid, akd); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ════════════ FAHMUL MASMU' (menyimak) ════════════
// Ustadz mengunggah rekaman (suara sendiri / berkas yang boleh dipakai pondok) + naskah Arab + soal pemahaman.
// Santri: dengar → tulis ulang dari nol → jawab soal; tulisan dinilai per kata di server (functions/_bank.js nilaiTulisan).
const BS_PUTAR = [[0, "Bebas"], [1, "1 kali"], [2, "2 kali"], [3, "3 kali"], [5, "5 kali"]];
const _bsMasmuSemua = () => ["A", "B", "C"].flatMap((jj) => Object.values((BS.masmu || {})[jj] || {}).filter(Boolean).map((m) => ({ ...m, jj })));
function bsGambarMasmu() {
  const el = qs("bs-isi"); if (!el) return;
  const semua = _bsMasmuSemua().sort((a, b) => (b.t || 0) - (a.t || 0)), f = BS.fm || (BS.fm = { jj: "" });
  const daftar = semua.filter((m) => !f.jj || m.jj === f.jj), nJ = { A: 0, B: 0, C: 0 }; semua.forEach((m) => nJ[m.jj]++);
  el.innerHTML = `<div style="display:grid;gap:12px">
    <div class="bs-oba-kepala" style="background:linear-gradient(135deg,#115e59,#0d9488 55%,#0f766e);box-shadow:0 8px 22px rgba(13,148,136,.3)"><h3>🎧 Fahmul Masmu' · Menyimak</h3><p>Santri mendengar rekaman cerita, <b>menulis ulang dari nol</b> apa yang didengar (dinilai per kata, terlihat persentasenya), lalu menjawab soal pemahaman. Naskah baru terlihat santri setelah tulisannya dikirim.</p>
      <div class="bs-catat-oba">🎙️ Rekaman sebaiknya suara ustadz sendiri, atau berkas yang memang boleh dipakai pondok (bukan diunduh sembarangan dari internet).</div></div>
    <div class="bs-alat"><div class="bs-baris">${[["", "Semua", semua.length], ["A", "Paket A", nJ.A], ["B", "Paket B", nJ.B], ["C", "Paket C", nJ.C]].map(([k, t, j]) => `<button class="bs-chip${f.jj === k ? " on" : ""}" onclick="BS.fm.jj='${k}';bsGambarMasmu()">${t}<i>${j}</i></button>`).join("")}</div>
      <div class="bs-aksi"><button class="bs-b" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsMasmuForm()"><span class="ik">🎙️</span>Tambah Materi Menyimak</button></div></div>
    <div class="bs-paket">${daftar.length ? daftar.map((m, i) => `<div class="bs-pk" style="${_bsW(BS_JJ[m.jj][2], BS_JJ[m.jj][3])};animation-delay:${Math.min(i, 10) * 40}ms"><span class="ik">🎧</span>
        <div class="tengah"><b>${_bsE(m.judul)}</b><small>${BS_JJ[m.jj][0]}${m.kelas && m.kelas.length ? " kelas " + m.kelas.join(", ") : ""} · ${_bsRibu(String(m.teks || "").split(/\s+/).filter(Boolean).length)} kata · ${(m.soal || []).length} soal pemahaman · putar ${m.putar ? m.putar + " kali" : "bebas"}${m.harakat ? " · harakat dinilai" : ""}</small>
          <small>${m.sumber ? "📖 " + _bsE(m.sumber) + " · " : ""}✍️ ${_bsE(m.oleh || "-")}</small>
          <audio controls preload="none" src="${_bsE(m.audio)}" style="width:100%;max-width:420px;height:34px;margin-top:6px"></audio></div>
        <div class="bs-aksi">${_bsBoleh(m) ? `<button class="bs-b kecil" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsMasmuForm('${m.jj}','${_bsA(m.id)}')">✏️ Ubah</button><button class="bs-b kecil" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsMasmuHapus('${m.jj}','${_bsA(m.id)}')">🗑️</button>` : ""}</div></div>`).join("")
      : `<div class="bs-kosong"><span class="ik">🎧</span><b>Belum ada materi menyimak</b><br>Tekan <b>🎙️ Tambah Materi Menyimak</b>: unggah rekaman cerita, tempel naskah Arabnya, lalu (boleh) tambahkan soal pemahaman.</div>`}</div></div>`;
}
function bsMasmuForm(jj, id) {
  const l = jj && id ? BS.masmu[jj][id] : null;
  const m = l ? { ...l, jj, kelas: [...(l.kelas || [])] } : { jj: (BS.fm && BS.fm.jj) || "B", kelas: [], judul: "", sumber: "", audio: "", teks: "", harakat: false, putar: 3, soal: [] };
  BS.mf = { m, jjLama: l ? jj : null, berkas: null };
  const soalTeks = (m.soal || []).map((s) => `${s.tanya}${s.teks ? " | " + s.teks : ""}\n${s.opsi.map((o, i) => `${"ABCDE"[i]}. ${o}${i === s.kunci ? " *" : ""}`).join("\n")}${s.bahas ? "\nPembahasan: " + s.bahas : ""}`).join("\n\n");
  openModal(`<h3 style="margin:0 0 4px">${l ? "✏️ Ubah Materi Menyimak" : "🎙️ Materi Menyimak Baru"}</h3><p class="bs-catatan" style="margin:0 0 12px">Naskah dipakai untuk menilai tulisan santri, jadi harus sama persis dengan isi rekaman.</p>
    <div class="bs-f">
      <label>Judul<input class="input" id="bs-m-judul" maxlength="80" value="${_bsE(m.judul)}" placeholder="Mis. قِصَّةُ الْأَسَدِ وَالْفَأْرِ"></label>
      <label>Jenjang<div class="bs-seg" id="bs-m-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${m.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.mf.m.jj='${k}';BS.mf.m.kelas=[];document.querySelectorAll('#bs-m-jj button').forEach((b,i)=>b.classList.toggle('on','ABC'[i]==='${k}'));bsMKelas()">${j[0]}</button>`).join("")}</div></label>
      <label>Untuk kelas <small style="font-weight:600">(kosongkan = semua kelas)</small><div class="bs-seg" id="bs-m-kelas"></div></label>
      <label>Rekaman<div style="display:grid;gap:6px"><input type="file" id="bs-m-berkas" accept="audio/*" class="input" onchange="bsMBerkas(this)"><input class="input" id="bs-m-audio" maxlength="600" value="${_bsE(m.audio)}" placeholder="…atau tempel tautan rekaman (https://…)" oninput="qs('bs-m-dengar').src=this.value"><audio id="bs-m-dengar" controls preload="none" src="${_bsE(m.audio)}" style="width:100%;height:36px"></audio></div></label>
      <label>Naskah Arab (isi rekaman) <small id="bs-m-nkata" style="font-weight:600"></small><textarea class="input ar" id="bs-m-teks" rows="6" dir="rtl" maxlength="4000" oninput="bsMHitung()" placeholder="اكتب نص القصة كما في التسجيل">${_bsE(m.teks)}</textarea></label>
      <div class="dua"><label>Batas putar rekaman<select class="input" id="bs-m-putar">${BS_PUTAR.map(([v, t]) => `<option value="${v}" ${+m.putar === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Sumber<input class="input" id="bs-m-sumber" maxlength="80" list="bs-dl-sumber3" value="${_bsE(m.sumber)}" placeholder="Mis. Rekaman Ustadz …"><datalist id="bs-dl-sumber3">${BS_SUMBER.map((x) => `<option value="${_bsE(x)}">`).join("")}</datalist></label></div>
      <label style="display:flex;gap:8px;align-items:center;font-weight:700;color:var(--text-primary)"><input type="checkbox" id="bs-m-harakat" ${m.harakat ? "checked" : ""}> Harakat ikut dinilai <small style="font-weight:600;color:var(--text-secondary)">(ejaan benar tapi harakat keliru = setengah nilai)</small></label>
      <label>Soal pemahaman <small style="font-weight:600">(boleh kosong · format sama dengan Tempel Banyak Soal: pisahkan dengan baris kosong, tanda * = jawaban benar)</small><textarea class="input" id="bs-m-soal" rows="6" dir="auto" oninput="bsMSoalCek()" placeholder="${_bsE(BS_CONTOH)}">${_bsE(soalTeks)}</textarea></label>
      <div id="bs-m-soalcek" class="bs-catatan"></div>
      <div style="display:flex;justify-content:flex-end"><button class="btn btn-accent" onclick="bsMasmuSimpan()">💾 Simpan Materi</button></div></div>`);
  bsMKelas(); bsMHitung(); bsMSoalCek();
}
function bsMKelas() { const m = BS.mf.m, el = qs("bs-m-kelas"); if (el) el.innerHTML = BS_KELAS[m.jj].map((k) => `<button type="button" class="${m.kelas.includes(k) ? "on" : ""}" onclick="BS.mf.m.kelas=BS.mf.m.kelas.includes(${k})?BS.mf.m.kelas.filter(x=>x!==${k}):[...BS.mf.m.kelas,${k}];bsMKelas()">Kelas ${k}</button>`).join(""); }
function bsMHitung() { const n = qs("bs-m-teks").value.split(/\s+/).filter(Boolean).length; qs("bs-m-nkata").textContent = n ? `· ${_bsRibu(n)} kata` : ""; }
function bsMSoalCek() {
  const isi = qs("bs-m-soal").value.trim(), hasil = isi ? _bsUrai(isi) : [], sah = hasil.filter((s) => s.tanya && s.opsi.length >= 2 && s.kunci >= 0);
  BS.mf.soal = sah; qs("bs-m-soalcek").innerHTML = !isi ? "Tanpa soal pemahaman: santri hanya menulis ulang." : `<b style="color:#047857">✅ ${sah.length} soal terbaca</b>${hasil.length > sah.length ? ` · <b class="bs-kurang">⚠️ ${hasil.length - sah.length} soal belum lengkap</b> (belum ada tanda * atau pilihan kurang)` : ""}`;
}
function bsMBerkas(inp) {
  const fl = inp.files && inp.files[0]; if (!fl) return;
  if (fl.size > 15 * 1024 * 1024) { inp.value = ""; return toast("Berkas rekaman maksimal 15 MB", "error"); }
  BS.mf.berkas = fl; qs("bs-m-dengar").src = URL.createObjectURL(fl);
}
async function bsMasmuSimpan() {
  const mf = BS.mf, m = mf.m, v = (id) => qs(id).value.trim();
  const isi = { ...m, judul: v("bs-m-judul"), sumber: v("bs-m-sumber"), teks: v("bs-m-teks"), audio: v("bs-m-audio"), putar: +qs("bs-m-putar").value, harakat: qs("bs-m-harakat").checked, soal: mf.soal || [] };
  if (!isi.judul) return toast("Isi judul materi", "error");
  if (!/[\u0600-\u06FF]/.test(isi.teks)) return toast("Tempel naskah Arab isi rekaman", "error");
  if (qs("bs-m-soal").value.trim() && (mf.soal || []).length !== _bsUrai(qs("bs-m-soal").value).length) return toast("Ada soal pemahaman yang belum lengkap", "error");
  if (!mf.berkas && !/^https:\/\//.test(isi.audio)) return toast("Unggah berkas rekaman atau tempel tautannya", "error");
  try {
    if (!isi.id) isi.id = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (mf.berkas) {
      if (typeof supa === "undefined") throw new Error("Penyimpanan berkas tidak tersedia");
      const ext = ((mf.berkas.name.match(/\.([a-z0-9]{2,4})$/i) || [])[1] || "mp3").toLowerCase(), jalur = `masmu/${isi.jj}/${isi.id}-${Date.now().toString(36)}.${ext}`;
      const { error } = await supa.storage.from("foto").upload(jalur, mf.berkas, { upsert: true, contentType: mf.berkas.type || "audio/mpeg", cacheControl: "31536000" });
      if (error) throw new Error("Rekaman belum bisa diunggah (" + error.message + "). Coba tempel tautan rekaman.");
      isi.audio = supa.storage.from("foto").getPublicUrl(jalur).data.publicUrl;
    }
    await bsApi("POST", { aksi: "masmu", m: isi, jjLama: mf.jjLama });
    toast("Materi menyimak tersimpan", "success"); closeModal(); await renderBankSoalInit();
  } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsMasmuHapus(jj, id) {
  const m = BS.masmu[jj][id]; if (!m) return;
  if (!(await konfirmasiTema(`Hapus materi "${_bsE(m.judul)}"?\n\nSantri tidak bisa mengerjakannya lagi. Nilai yang sudah ada tetap tercatat.`, { judul: "Hapus Materi", ikon: "🗑️", teksYa: "Hapus" }))) return;
  try { await bsApi("POST", { aksi: "hapusMasmu", jj, id }); delete BS.masmu[jj][id]; toast("Materi dihapus", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ════════════ HIWAR (percakapan dua arah) ════════════
// Ustadz menempel teks percakapan (format "A: …" / "B: …" atau "NamaTokoh: …"); santri memerankan salah satu tokoh di Portal
// dan baris berikutnya baru muncul bila ucapannya sudah sesuai (pengenalan suara di HP).
const _bsHiwarSemua = () => ["A", "B", "C"].flatMap((jj) => Object.values((BS.hiwar || {})[jj] || {}).filter(Boolean).map((h) => ({ ...h, jj })));
function _bsUraiHiwar(isi) {
  const label = [], baris = [];
  String(isi || "").replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean).forEach((x) => {
    const m = x.match(/^([^:：]{1,30})\s*[:：]\s*(.+)$/); if (!m) { if (baris.length) baris[baris.length - 1].t += " " + x; return; }
    const lb = m[1].trim(); if (!label.includes(lb)) label.push(lb);
    const i = label.indexOf(lb); if (i > 1) return; baris.push({ p: i === 0 ? "A" : "B", t: m[2].trim() });
  });
  const nama = (lb, cad) => (!lb ? cad : /^[AB]$/i.test(lb) ? cad : lb);
  return { baris, peran: { A: nama(label[0], "A"), B: nama(label[1], "B") }, lebih: label.length > 2 };
}
function bsGambarHiwar() {
  const el = qs("bs-isi"); if (!el) return;
  const semua = _bsHiwarSemua().sort((a, c) => (!!c.jilid - !!a.jilid) || (a.jilid || 0) - (c.jilid || 0) || (a.wahdah || 0) - (c.wahdah || 0) || (a.no || 0) - (c.no || 0) || String(a.untuk).localeCompare(String(c.untuk)) || (c.t || 0) - (a.t || 0)), f = BS.fh || (BS.fh = { jj: "" });
  const daftar = semua.filter((h) => !f.jj || h.jj === f.jj), nJ = { A: 0, B: 0, C: 0 }; semua.forEach((h) => nJ[h.jj]++);
  el.innerHTML = `<div style="display:grid;gap:12px">
    <div class="bs-oba-kepala" style="background:linear-gradient(135deg,#831843,#db2777 55%,#be185d);box-shadow:0 8px 22px rgba(219,39,119,.3)"><h3>💬 Hiwar · Percakapan Dua Arah</h3><p>Santri memilih menjadi tokoh A atau B (atau berdua di satu HP), lalu <b>mengucapkan</b> bagiannya. Seperti Sima'an Mandiri: kata muncul saat diucapkan benar, dan percakapan baru berlanjut bila barisnya sudah sesuai. Di akhir muncul nilainya.</p>
      <div class="bs-catat-oba">📖 Tempel teks percakapan dari buku pegangan pondok, persis dengan harakatnya. Pengenalan suara memakai Google Chrome di HP santri.</div></div>
    <div class="bs-alat"><div class="bs-baris">${[["", "Semua", semua.length], ["A", "Paket A", nJ.A], ["B", "Paket B", nJ.B], ["C", "Paket C", nJ.C]].map(([k, t, j]) => `<button class="bs-chip${f.jj === k ? " on" : ""}" onclick="BS.fh.jj='${k}';bsGambarHiwar()">${t}<i>${j}</i></button>`).join("")}</div>
      <div class="bs-aksi"><button class="bs-b" style="${_bsW("59,130,246", "#1d4ed8")}" onclick="bsHiwarTempel()" title="Tempel dua kolom Putra,Putri sekaligus"><span class="ik">📋</span>Tempel Cepat Putra + Putri</button><button class="bs-b" style="${_bsW("219,39,119", "#be185d")}" onclick="bsHiwarForm()"><span class="ik">💬</span>Tambah Hiwar</button></div></div>
    <div class="bs-paket">${daftar.length ? daftar.map((h, i) => `<div class="bs-pk" style="${_bsW(BS_JJ[h.jj][2], BS_JJ[h.jj][3])};animation-delay:${Math.min(i, 10) * 40}ms"><span class="ik" title="${_bsTema(h.tema)[2]}">${_bsTema(h.tema)[1]}</span>
        <div class="tengah"><b dir="auto">${_bsE(h.judul)}</b><small>${BS_JJ[h.jj][0]}${h.kelas && h.kelas.length ? " kelas " + h.kelas.join(", ") : ""}${h.untuk === "Pa" ? " · 👳 putra" : h.untuk === "Pi" ? " · 🧕 putri" : ""}${h.audio ? " · 📞 bersuara" : ` · <span style="color:#c2410c;font-weight:800">🎙️ belum ada rekaman</span>`} · ${h.baris.length} baris · <span dir="auto">${_bsE(h.peran.A)}</span> & <span dir="auto">${_bsE(h.peran.B)}</span></small><small>${h.sumber ? "📖 " + _bsE(h.sumber) + " · " : ""}✍️ ${_bsE(h.oleh || "-")}</small>
          <details style="margin-top:4px"><summary style="cursor:pointer;font-size:12px;font-weight:800;color:#be185d">Lihat percakapan</summary>${_bsGelembung(h)}</details></div>
        <div class="bs-aksi"><button class="bs-b kecil" style="${h.untuk === "Pi" ? _bsW("59,130,246", "#1d4ed8") : _bsW("219,39,119", "#be185d")}" onclick="bsHiwarDuplikat('${h.jj}','${_bsA(h.id)}')" title="Teks & rekaman disalin; tinggal ganti nama tokoh/harakat lalu ketuk bagian suaranya">👯 Salin jadi ${h.untuk === "Pi" ? "Putra" : "Putri"}</button>${_bsBoleh(h) && !h.audio ? `<button class="bs-b kecil" style="${_bsW("234,88,12", "#c2410c")}" onclick="bsHiwarForm('${h.jj}','${_bsA(h.id)}')">🎙️ Tambah Rekaman</button>` : ""}${_bsBoleh(h) ? `<button class="bs-b kecil" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsHiwarForm('${h.jj}','${_bsA(h.id)}')">✏️ Ubah</button><button class="bs-b kecil" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsHiwarHapus('${h.jj}','${_bsA(h.id)}')">🗑️</button>` : ""}</div></div>`).join("")
      : `<div class="bs-kosong"><span class="ik">💬</span><b>Belum ada hiwar</b><br>Tekan <b>💬 Tambah Hiwar</b>, lalu tempel percakapannya baris demi baris.</div>`}</div></div>`;
}
// warna tokoh: putra biru & toska, putri ungu & merah muda
const _bsHWarna = (untuk) => (untuk === "Pi" ? { A: ["124,58,237", "#6d28d9"], B: ["219,39,119", "#be185d"] } : { A: ["59,130,246", "#1d4ed8"], B: ["13,148,136", "#0f766e"] });
function _bsGelembung(h) {
  const W = _bsHWarna(h.untuk != null ? h.untuk : BS.hf && BS.hf.h && BS.hf.h.untuk);
  return `<div style="display:grid;gap:6px;margin-top:8px">${h.baris.map((b) => `<div style="display:flex;${b.p === "A" ? "justify-content:flex-start" : "justify-content:flex-end"}"><div style="max-width:85%;border-radius:14px;padding:6px 10px;background:rgba(${W[b.p][0]},.12)"><small style="display:block;font-weight:800;font-size:10.5px;color:${W[b.p][1]}" dir="auto">${_bsE(h.peran[b.p])}</small><span class="bs-ar" style="display:block;background:none;padding:0;margin:0;font-size:19px">${_bsE(b.t)}</span></div></div>`).join("")}</div>`;
}
function bsHiwarForm(jj, id, awal) { // awal: isian bawaan (lanjut hiwar berikutnya / duplikat jadi putri)
  const l = jj && id ? BS.hiwar[jj][id] : null;
  const h = l ? { ...l, jj, kelas: [...(l.kelas || [])] } : awal ? { peran: { A: "A", B: "B" }, baris: [], judul: "", sumber: "", ...awal, kelas: [...(awal.kelas || [])] } : { jj: (BS.fh && BS.fh.jj) || "B", kelas: [], judul: "", sumber: "", peran: { A: "A", B: "B" }, baris: [] };
  BS.hf = { h, jjLama: l ? jj : null, waktu: h.baris.map((b) => b.a || null), berkas: null, pcm: null, sampai: null };
  const teksAwal = h.baris.map((b) => `${h.peran[b.p]}: ${b.t}`).join("\n");
  openModal(`<h3 style="margin:0 0 4px">${l ? "✏️ Ubah Hiwar" : "💬 Hiwar Baru"}</h3><p class="bs-catatan" style="margin:0 0 12px">Satu baris = satu ucapan. Awali dengan nama tokoh lalu titik dua, misalnya <b>A: …</b> dan <b>B: …</b>, atau nama tokohnya.</p>
    <div class="bs-f">
      <label>Judul<input class="input" id="bs-h-judul" maxlength="80" value="${_bsE(h.judul)}" placeholder="Mis. Perkenalan di sekolah"></label>
      <label>Jenjang<div class="bs-seg" id="bs-h-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${h.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.hf.h.jj='${k}';BS.hf.h.kelas=[];document.querySelectorAll('#bs-h-jj button').forEach((b,i)=>b.classList.toggle('on','ABC'[i]==='${k}'));bsHKelas()">${j[0]}</button>`).join("")}</div></label>
      <label>Untuk kelas <small style="font-weight:600">(kosongkan = semua kelas)</small><div class="bs-seg" id="bs-h-kelas"></div></label>
      <label>Untuk santri <small style="font-weight:600">(sesuaikan dengan suara di rekaman)</small><div class="bs-seg" id="bs-h-untuk">${[["", "👥 Semua", "100,116,139", "#475569"], ["Pa", "👳 Putra · suara laki-laki", "59,130,246", "#1d4ed8"], ["Pi", "🧕 Putri · suara perempuan", "219,39,119", "#be185d"]].map(([k, t, r, w]) => `<button type="button" class="${(h.untuk || "") === k ? "on" : ""}" style="${_bsW(r, w)}" onclick="BS.hf.h.untuk='${k}';document.querySelectorAll('#bs-h-untuk button').forEach((b)=>b.classList.toggle('on',b===this));bsHPratinjau()">${t}</button>`).join("")}</div></label>
      <label>Sumber<input class="input" id="bs-h-sumber" maxlength="80" list="bs-dl-sumber4" value="${_bsE(h.sumber)}" placeholder="Mis. buku pegangan, bab & halaman"><datalist id="bs-dl-sumber4">${BS_SUMBER.map((x) => `<option value="${_bsE(x)}">`).join("")}</datalist></label>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px"><label>Jilid<input class="input" id="bs-h-jilid" type="number" min="1" max="20" value="${h.jilid || ""}"></label><label>Wahdah<input class="input" id="bs-h-wahdah" type="number" min="1" max="60" value="${h.wahdah || ""}"></label><label>Hiwar ke<input class="input" id="bs-h-no" type="number" min="1" max="40" value="${h.no || ""}"></label></div>
      <label>Suasana latar <small style="font-weight:600">(tampil di layar santri)</small><div id="bs-h-tema">${_bsTemaChip(h.tema, "bsHTema")}</div></label>
      <label>Rekaman percakapan <small style="font-weight:600">(opsional: suara lawan bicara diputar per baris, seperti bertelepon)</small>
        <input class="input" type="file" accept="audio/*" onchange="bsHBerkas(this)">
        <input class="input" id="bs-h-audio" style="margin-top:6px" placeholder="…atau tempel tautan rekaman (https://…)" value="${_bsE(h.audio || "")}" onchange="BS.hf.berkas=null;BS.hf.pcm=null;qs('bs-h-dengar').src=this.value.trim()">
        <audio id="bs-h-dengar" controls preload="metadata" style="width:100%;margin-top:6px" src="${_bsE(h.audio || "")}" ontimeupdate="bsHJaga()"></audio>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px"><button type="button" class="bs-b kecil" style="${_bsW("234,88,12", "#c2410c")}" onclick="bsHKetuk()">👆 Mode Ketuk (paling pas)</button><button type="button" class="bs-b kecil" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsHPotong()">✂️ Potong Otomatis</button>
          <label style="display:flex;gap:6px;align-items:center;font-size:12px;font-weight:700;margin:0"><input type="checkbox" id="bs-h-buka" ${h.buka ? "checked" : ""}> Ada pembukaan (judul/nomor) di awal</label><span style="display:flex;gap:4px;align-items:center;font-size:12px;font-weight:700">Rentang detik <input class="input" id="bs-h-dari" type="number" min="0" step="0.5" placeholder="awal" style="width:74px;padding:4px 6px"> – <input class="input" id="bs-h-sampai" type="number" min="0" step="0.5" placeholder="akhir" style="width:74px;padding:4px 6px"></span><button type="button" class="bs-b kecil" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsHPutarSemua()">▶️ Putar Semua Berurutan</button><small id="bs-h-potong-ket" class="bs-catatan"></small></div></label><div id="bs-h-ketuk"></div>
      <label>Teks percakapan<textarea class="input ar" id="bs-h-teks" rows="8" dir="rtl" oninput="bsHPratinjau()" placeholder="A: السَّلَامُ عَلَيْكُمْ&#10;B: وَعَلَيْكُمُ السَّلَامُ">${_bsE(teksAwal)}</textarea></label>
      <div id="bs-h-pratinjau"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="bs-b" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsHiwarSimpan(1)" title="Rekaman, jenjang, kelas & sumber dipakai lagi; mulai ketuk dari akhir hiwar ini">⏭️ Simpan & Lanjut Hiwar Berikutnya</button><button class="btn btn-accent" onclick="bsHiwarSimpan()">💾 Simpan Hiwar</button></div></div>`);
  bsHKelas(); bsHPratinjau(); if (awal && awal.dari) qs("bs-h-dari").value = awal.dari;
}
function bsHTema(k) { BS.hf.h.tema = k; qs("bs-h-tema").innerHTML = _bsTemaChip(k, "bsHTema"); }
function bsHKelas() { const h = BS.hf.h, el = qs("bs-h-kelas"); if (el) el.innerHTML = BS_KELAS[h.jj].map((k) => `<button type="button" class="${h.kelas.includes(k) ? "on" : ""}" onclick="BS.hf.h.kelas=BS.hf.h.kelas.includes(${k})?BS.hf.h.kelas.filter(x=>x!==${k}):[...BS.hf.h.kelas,${k}];bsHKelas()">Kelas ${k}</button>`).join(""); }
function bsHPratinjau() {
  const u = _bsUraiHiwar(qs("bs-h-teks").value); BS.hf.urai = u;
  qs("bs-h-pratinjau").innerHTML = !u.baris.length ? `<p class="bs-catatan">Belum ada baris terbaca. Contoh: <b>A: السَّلَامُ عَلَيْكُمْ</b></p>`
    : `<p class="bs-catatan" style="margin:0"><b style="color:#047857">✅ ${u.baris.length} baris</b> · tokoh A: <b dir="auto">${_bsE(u.peran.A)}</b> (${u.baris.filter((b) => b.p === "A").length} baris) · tokoh B: <b dir="auto">${_bsE(u.peran.B)}</b> (${u.baris.filter((b) => b.p === "B").length} baris)${u.lebih ? ` · <b class="bs-kurang">⚠️ lebih dari 2 tokoh: tokoh ketiga dst. dilewati</b>` : ""}</p><div style="max-height:320px;overflow:auto">${_bsAdaRekaman() ? _bsHBarisWaktu(u) : _bsGelembung({ ...u })}</div>`;
}
async function bsHiwarSimpan(lanjut) {
  const hf = BS.hf, u = hf.urai || _bsUraiHiwar(qs("bs-h-teks").value);
  const isi = { ...hf.h, judul: qs("bs-h-judul").value.trim(), jilid: +qs("bs-h-jilid").value || 0, wahdah: +qs("bs-h-wahdah").value || 0, no: +qs("bs-h-no").value || 0, sumber: qs("bs-h-sumber").value.trim(), peran: u.peran, audio: qs("bs-h-audio").value.trim(), baris: u.baris.map((b, i) => (hf.waktu[i] ? { ...b, a: hf.waktu[i] } : { p: b.p, t: b.t })) };
  if (!isi.judul) return toast("Isi judul hiwar", "error");
  if (u.baris.length < 2 || !u.baris.some((b) => b.p === "A") || !u.baris.some((b) => b.p === "B")) return toast("Percakapan minimal 2 baris dari dua tokoh", "error");
  if (u.baris.some((b) => !/[\u0600-\u06FF]/.test(b.t))) return toast("Setiap baris harus berhuruf Arab", "error");
  try {
    if (!isi.id) isi.id = "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (hf.berkas) {
      if (typeof supa === "undefined") throw new Error("Penyimpanan berkas tidak tersedia");
      const ext = ((hf.berkas.name.match(/\.([a-z0-9]{2,4})$/i) || [])[1] || "mp3").toLowerCase(), jalur = `hiwar/${isi.jj}/${isi.id}-${Date.now().toString(36)}.${ext}`;
      const { error } = await supa.storage.from("foto").upload(jalur, hf.berkas, { upsert: true, contentType: hf.berkas.type || "audio/mpeg", cacheControl: "31536000" });
      if (error) throw new Error("Rekaman belum bisa diunggah (" + error.message + "). Coba tempel tautan rekaman.");
      isi.audio = supa.storage.from("foto").getPublicUrl(jalur).data.publicUrl;
    }
    if (isi.audio && !/^https:\/\//.test(isi.audio)) throw new Error("Tautan rekaman harus diawali https://");
    await bsApi("POST", { aksi: "hiwar", h: isi, jjLama: hf.jjLama }); toast("Hiwar tersimpan", "success"); closeModal(); await renderBankSoalInit();
    if (lanjut) { const akhir = Math.max(0, ...isi.baris.map((b) => (b.a ? b.a[1] : 0))); bsHiwarForm(null, null, { jj: isi.jj, kelas: isi.kelas, sumber: isi.sumber, untuk: isi.untuk, audio: isi.audio, jilid: isi.jilid, wahdah: isi.wahdah, no: isi.no ? isi.no + 1 : 0, tema: isi.tema, dari: akhir ? Math.floor(akhir * 10) / 10 : "" }); setTimeout(() => qs("bs-h-teks") && qs("bs-h-teks").focus(), 300); }
  }
  catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsHiwarHapus(jj, id) {
  const h = BS.hiwar[jj][id]; if (!h) return;
  if (!(await konfirmasiTema(`Hapus hiwar "${_bsE(h.judul)}"?`, { judul: "Hapus Hiwar", ikon: "🗑️", teksYa: "Hapus" }))) return;
  try { await bsApi("POST", { aksi: "hapusHiwar", jj, id }); delete BS.hiwar[jj][id]; toast("Hiwar dihapus", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ── rekaman hiwar: potong per baris ──
const _bsAdaRekaman = () => !!(BS.hf && (BS.hf.berkas || (qs("bs-h-audio") && /^https:\/\//.test(qs("bs-h-audio").value.trim()))));
const _bsDtk = (s) => (s == null ? "-" : (Math.floor(s / 60) + ":" + (s % 60).toFixed(1).padStart(4, "0")));
function _bsHBarisWaktu(u) {
  const w = BS.hf.waktu;
  return `<div style="display:grid;gap:6px;margin-top:8px">${u.baris.map((b, i) => { const a = w[i], wr = _bsHWarna(BS.hf.h.untuk)[b.p];
    return `<div id="bs-h-row-${i}" style="display:flex;gap:8px;align-items:center;border-radius:14px;padding:6px 8px;background:rgba(${wr[0]},.08);border:1px solid rgba(${wr[0]},.18);transition:box-shadow .2s,transform .2s">
      <button type="button" class="bs-b kecil" style="${_bsW(wr[0], wr[1])};min-width:38px" onclick="bsHPutar(${i})" ${a ? "" : "disabled"}>▶</button>
      <div style="flex:1;min-width:0"><small style="font-weight:800;color:${wr[1]}" dir="auto">${i + 1}. ${_bsE(u.peran[b.p])}</small><div class="bs-ar" style="background:none;padding:0;margin:0;font-size:18px">${_bsE(b.t)}</div></div>
      <div style="display:grid;gap:2px;text-align:center;font-size:11px;font-weight:700;color:#475569;white-space:nowrap">${[0, 1].map((k) => `<span style="display:flex;gap:3px;align-items:center"><small style="width:34px;text-align:right;color:#94a3b8">${k ? "selesai" : "mulai"}</small><button type="button" class="bs-geser" onclick="bsHGeser(${i},${k},-0.2)">−</button><input class="bs-dtk" id="bs-h-w-${i}-${k}" inputmode="decimal" value="${a ? _bsDtk(a[k]) : ""}" placeholder="0:00.0" title="Ketik menit:detik, mis. 1:23.5 atau 83.5" onchange="bsHSetel(${i},${k},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"><button type="button" class="bs-geser" onclick="bsHGeser(${i},${k},0.2)">+</button></span>`).join("")}</div></div>`; }).join("")}</div>`;
}
function bsHBerkas(inp) {
  const fl = inp.files && inp.files[0]; if (!fl) return;
  if (fl.size > 25 * 1024 * 1024) { inp.value = ""; return toast("Berkas rekaman maksimal 25 MB", "error"); }
  BS.hf.berkas = fl; BS.hf.pcm = null; qs("bs-h-audio").value = ""; qs("bs-h-dengar").src = URL.createObjectURL(fl); bsHPratinjau();
}
function bsHPutar(i) { const a = BS.hf.waktu[i], el = qs("bs-h-dengar"); if (!a || !el) return; BS.hf.sampai = a[1]; el.currentTime = a[0]; el.play().catch(() => {}); }
function bsHJaga() { const el = qs("bs-h-dengar"); if (el && BS.hf && BS.hf.sampai != null && el.currentTime >= BS.hf.sampai) { el.pause(); BS.hf.sampai = null; } }
// geser / ketik waktu: hanya baris itu yang diperbarui (daftar tidak digambar ulang, jadi tidak meloncat ke atas)
function bsHGeser(i, k, d) { const a = BS.hf.waktu[i]; if (!a) return toast("Isi waktu mulai & selesai dulu", "error"); _bsHAtur(i, k, a[k] + d, true); }
function bsHSetel(i, k, isi) {
  const s = String(isi || "").trim().replace(",", "."), m = s.match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);
  if (!m) { toast("Tulis waktu seperti 1:23.5 atau 83.5", "error"); return _bsHSegarBaris(i); }
  const dtk = (+m[1] || 0) * 60 + +m[2], a = BS.hf.waktu[i] || [dtk, dtk + 2];
  if (!BS.hf.waktu[i]) BS.hf.waktu[i] = k ? [Math.max(0, dtk - 2), dtk] : [dtk, dtk + 2];
  _bsHAtur(i, k, dtk, true);
}
function _bsHAtur(i, k, nilai, putar) {
  const b = [...BS.hf.waktu[i]]; b[k] = Math.max(0, Math.round(nilai * 10) / 10);
  if (b[1] - b[0] < 0.3) { toast("Waktu selesai harus setelah waktu mulai", "error"); return _bsHSegarBaris(i); }
  BS.hf.waktu[i] = b; _bsHSegarBaris(i);
  if (putar) { if (k) { const el = qs("bs-h-dengar"); BS.hf.sampai = b[1]; el.currentTime = Math.max(b[0], b[1] - 1.5); el.play().catch(() => {}); } else bsHPutar(i); } // waktu selesai: dengar 1,5 detik terakhir
}
function _bsHSegarBaris(i) {
  const a = BS.hf.waktu[i]; [0, 1].forEach((k) => { const el = qs(`bs-h-w-${i}-${k}`); if (el) el.value = a ? _bsDtk(a[k]) : ""; });
  const row = qs("bs-h-row-" + i), tb = row && row.querySelector("button"); if (tb) tb.disabled = !a;
}
// cari bagian bersuara dari rekaman (jeda hening = batas ucapan), lalu bagi sesuai jumlah baris
async function bsHPotong() {
  const hf = BS.hf, u = hf.urai || _bsUraiHiwar(qs("bs-h-teks").value), ket = qs("bs-h-potong-ket");
  if (!_bsAdaRekaman()) return toast("Unggah rekaman atau tempel tautannya dulu", "error");
  if (u.baris.length < 2) return toast("Tempel teks percakapan dulu agar jumlah baris diketahui", "error");
  try {
    ket.textContent = "⏳ Membaca rekaman…";
    if (!hf.pcm) {
      const buf = hf.berkas ? await hf.berkas.arrayBuffer() : await (await fetch(qs("bs-h-audio").value.trim())).arrayBuffer();
      const ac = new (window.AudioContext || window.webkitAudioContext)(), aud = await ac.decodeAudioData(buf); try { ac.close(); } catch (e) {}
      const ch = aud.getChannelData(0), sr = aud.sampleRate, lang = Math.round(sr * 0.02), rms = [];
      for (let i = 0; i + lang <= ch.length; i += lang) { let s = 0; for (let j = i; j < i + lang; j++) s += ch[j] * ch[j]; rms.push(Math.sqrt(s / lang)); }
      hf.pcm = { rms, durasi: aud.duration };
    }
    const dari = Math.max(0, +qs("bs-h-dari").value || 0), sampai = +qs("bs-h-sampai").value || hf.pcm.durasi, i0 = Math.floor(dari / 0.02), i1 = Math.min(hf.pcm.rms.length, Math.ceil(sampai / 0.02));
    if (i1 - i0 < 50) { ket.textContent = ""; return toast("Rentang detik terlalu pendek", "error"); }
    const seg = _bsSegmen(hf.pcm.rms.slice(i0, i1), u.baris.length + (qs("bs-h-buka").checked ? 1 : 0)).map((s) => [Math.round((s[0] + dari) * 100) / 100, Math.round((s[1] + dari) * 100) / 100]); // satu trek bisa berisi beberapa hiwar
    const hasil = qs("bs-h-buka").checked ? seg.slice(1) : seg;
    hf.waktu = u.baris.map((_, i) => hasil[i] || null);
    ket.innerHTML = `✅ ${hasil.length} potongan dari rekaman ${_bsDtk(hf.pcm.durasi)}. Tekan ▶ tiap baris untuk memeriksa; geser − / + bila kurang pas.`;
    bsHPratinjau();
  } catch (e) { ket.textContent = ""; toast("Rekaman tidak bisa dibaca: " + e.message, "error"); }
}
function _bsSegmen(rms, n) {
  const urut = [...rms].sort((a, b) => a - b), p95 = urut[Math.floor(urut.length * 0.95)] || 0, p10 = urut[Math.floor(urut.length * 0.1)] || 0;
  const batas = p10 + (p95 - p10) * 0.12, dt = 0.02;
  let seg = [], mulai = -1, hening = 0;
  rms.forEach((v, i) => {
    if (v > batas) { if (mulai < 0) mulai = i; hening = 0; }
    else if (mulai >= 0 && ++hening >= 18) { seg.push([mulai, i - hening + 1]); mulai = -1; hening = 0; } // jeda ≥ 0,36 detik
  });
  if (mulai >= 0) seg.push([mulai, rms.length]);
  seg = seg.filter((s) => (s[1] - s[0]) * dt >= 0.25); // buang klik/napas pendek
  while (seg.length > n) { let k = 0, min = Infinity; for (let i = 0; i < seg.length - 1; i++) { const g = seg[i + 1][0] - seg[i][1]; if (g < min) { min = g; k = i; } } seg.splice(k, 2, [seg[k][0], seg[k + 1][1]]); } // gabungkan jeda terpendek
  return seg.map((s) => [Math.max(0, Math.round((s[0] * dt - 0.12) * 100) / 100), Math.round((s[1] * dt + 0.2) * 100) / 100]);
}
async function bsHPutarSemua() { // dengar seluruh percakapan baris demi baris untuk memeriksa kecocokan teks & rekaman
  const hf = BS.hf, el = qs("bs-h-dengar"); if (!el || !hf.waktu.some(Boolean)) return toast("Potong rekaman dulu", "error");
  const id = (hf.urutan = Date.now()), bersih = () => document.querySelectorAll('[id^="bs-h-row-"]').forEach((r) => { r.style.boxShadow = ""; r.style.transform = ""; });
  for (let i = 0; i < hf.waktu.length; i++) {
    const a = hf.waktu[i]; if (!a) continue; if (hf.urutan !== id || !qs("bs-h-dengar")) return;
    bersih(); const row = qs("bs-h-row-" + i); if (row) { row.style.boxShadow = "0 0 0 3px rgba(124,58,237,.55)"; row.style.transform = "scale(1.01)"; row.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    bsHPutar(i); await new Promise((ok) => setTimeout(ok, ((a[1] - a[0]) * 1000) / (el.playbackRate || 1) + 450));
  }
  bersih();
}

// ── Mode Ketuk: ustadz mendengar rekaman & mengetuk saat tiap baris mulai diucapkan (paling pas, tanpa tebakan) ──
const BS_LAJU = [0.5, 0.75, 1, 1.25, 1.5, 2];
function bsHKetuk() {
  const hf = BS.hf, u = hf.urai || _bsUraiHiwar(qs("bs-h-teks").value), el = qs("bs-h-dengar");
  if (!_bsAdaRekaman()) return toast("Unggah rekaman atau tempel tautannya dulu", "error");
  if (u.baris.length < 2) return toast("Tempel teks percakapan dulu", "error");
  hf.kt = { i: -1, t: [], laju: hf.kt ? hf.kt.laju : 1, jalan: false };
  el.playbackRate = hf.kt.laju; bsHKetukGambar();
  if (!hf.ktKey) { hf.ktKey = (e) => { if (BS.hf && BS.hf.kt && BS.hf.kt.jalan && e.code === "Space" && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) { e.preventDefault(); bsHKetukTap(); } }; document.addEventListener("keydown", hf.ktKey); }
  qs("bs-h-ketuk").scrollIntoView({ block: "center", behavior: "smooth" });
}
function bsHKetukGambar() {
  const hf = BS.hf, kt = hf.kt, u = hf.urai, box = qs("bs-h-ketuk"); if (!box || !kt) return;
  const n = u.baris.length, i = kt.i, kini = u.baris[Math.max(0, i)], brk = u.baris[i + 1], selesai = i >= n;
  const lbl = !kt.jalan ? "▶ Mulai Putar" : i < 0 ? "👆 Ketuk saat baris 1 MULAI" : i < n - 1 ? `👆 Ketuk saat baris ${i + 2} MULAI` : "⏹ Ketuk saat baris terakhir SELESAI";
  box.innerHTML = `<div style="margin-top:8px;border-radius:18px;padding:14px;background:linear-gradient(135deg,rgba(234,88,12,.1),rgba(251,146,60,.06));border:1px solid rgba(234,88,12,.25);animation:fadeInUp .3s ease both">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between"><b style="color:#c2410c">👆 Mode Ketuk</b>
      <span style="display:flex;gap:4px;align-items:center;flex-wrap:wrap"><small style="font-weight:800;color:#475569">Kecepatan</small>${BS_LAJU.map((l) => `<button type="button" class="bs-chip${kt.laju === l ? " on" : ""}" style="padding:3px 9px" onclick="bsHLaju(${l})">${String(l).replace(".", ",")}×</button>`).join("")}</span></div>
    <p class="bs-catatan" style="margin:6px 0 10px">Tekan Mulai, lalu <b>ketuk tombol besar (atau tekan Spasi)</b> tepat saat penutur mulai mengucapkan baris yang tertulis. Bagian pembukaan dibiarkan saja sampai baris 1 terdengar.${+qs("bs-h-dari").value ? ` Rekaman diputar mulai detik ${qs("bs-h-dari").value}.` : ""}</p>
    <div style="display:grid;gap:6px;text-align:center">
      <small style="font-weight:800;color:#64748b">${selesai ? "Selesai" : i < 0 ? "Tunggu baris pertama:" : `Sedang diucapkan: baris ${i + 1} dari ${n}`}</small>
      ${!selesai ? `<div class="bs-ar" style="font-size:24px;margin:0">${_bsE(i < 0 ? u.baris[0].t : kini.t)}</div>` : ""}
      ${!selesai && i >= 0 && brk ? `<small style="color:#64748b">Berikutnya: <span class="bs-ar" style="display:inline;background:none;padding:0;font-size:17px">${_bsE(brk.t)}</span></small>` : ""}
      <div style="height:6px;border-radius:4px;background:rgba(234,88,12,.15);overflow:hidden"><div style="height:100%;width:${Math.round((Math.max(0, i + (selesai ? 0 : 0)) / n) * 100)}%;background:linear-gradient(90deg,#fb923c,#ea580c);transition:width .25s"></div></div>
      ${selesai ? `<p style="margin:4px 0;font-weight:800;color:#047857">✅ ${n} baris tertandai. Cek dengan ▶️ Putar Semua Berurutan.</p>` : `<button type="button" id="bs-h-tap" onclick="bsHKetukTap()" class="pegas" style="border:0;border-radius:18px;padding:18px;font-size:17px;font-weight:900;color:#fff;cursor:pointer;background:${kt.jalan ? "linear-gradient(135deg,#ea580c,#c2410c)" : "linear-gradient(135deg,#0d9488,#0f766e)"};box-shadow:0 8px 20px rgba(234,88,12,.3)">${lbl}</button>`}
      <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" class="bs-b kecil" style="${_bsW("100,116,139", "#475569")}" onclick="bsHKetuk()">↺ Ulangi dari awal</button>${kt.jalan && i >= 0 && !selesai ? `<button type="button" class="bs-b kecil" style="${_bsW("100,116,139", "#475569")}" onclick="bsHKetukMundur()">↶ Batalkan ketukan terakhir</button>` : ""}${selesai || !kt.jalan ? `<button type="button" class="bs-b kecil" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsHKetukTutup()">✕ Tutup</button>` : ""}</div></div></div>`;
}
function bsHLaju(l) { const hf = BS.hf; hf.kt.laju = l; qs("bs-h-dengar").playbackRate = l; bsHKetukGambar(); }
function bsHKetukTap() {
  const hf = BS.hf, kt = hf.kt, el = qs("bs-h-dengar"), n = hf.urai.baris.length; if (!kt) return;
  if (!kt.jalan) { kt.jalan = true; hf.sampai = null; el.currentTime = Math.max(0, +qs("bs-h-dari").value || 0); el.playbackRate = kt.laju; el.play().catch(() => {}); return bsHKetukGambar(); }
  const t = Math.max(0, el.currentTime - 0.25 * kt.laju); // kurangi waktu reaksi jari (±¼ detik)
  kt.t.push(Math.round(t * 100) / 100); kt.i++;
  if (kt.i >= n) { // ketukan terakhir = akhir baris terakhir
    el.pause(); kt.jalan = false;
    hf.waktu = hf.urai.baris.map((_, k) => [Math.max(0, kt.t[k] - 0.1), k < n - 1 ? Math.max(kt.t[k] + 0.3, kt.t[k + 1] - 0.05) : kt.t[n] + 0.35].map((x) => Math.round(x * 100) / 100));
    bsHPratinjau(); toast("Semua baris tertandai", "success");
  }
  bsHKetukGambar();
}
function bsHKetukMundur() { const kt = BS.hf.kt; if (!kt || kt.i < 0) return; kt.t.pop(); kt.i--; const el = qs("bs-h-dengar"); el.currentTime = Math.max(0, (kt.t[kt.t.length - 1] || +qs("bs-h-dari").value || 0)); bsHKetukGambar(); }
function bsHKetukTutup() { const hf = BS.hf; if (hf.kt) hf.kt.jalan = false; try { qs("bs-h-dengar").pause(); } catch (e) {} hf.kt = null; qs("bs-h-ketuk").innerHTML = ""; }
// salin hiwar menjadi versi putra/putri: teks, rekaman & pengaturan ikut; waktu potongan dikosongkan (bagian suara lawan jenis berbeda)
function bsHiwarDuplikat(jj, id) {
  const l = BS.hiwar[jj] && BS.hiwar[jj][id]; if (!l) return;
  const akhir = Math.max(0, ...l.baris.map((b) => (b.a ? b.a[1] : 0)));
  bsHiwarForm(null, null, { jj, kelas: l.kelas || [], sumber: l.sumber, jilid: l.jilid, wahdah: l.wahdah, no: l.no, tema: l.tema, untuk: l.untuk === "Pi" ? "Pa" : "Pi", audio: l.audio || "", judul: l.judul, peran: { ...l.peran }, baris: l.baris.map((b) => ({ p: b.p, t: b.t })), dari: akhir ? Math.floor(akhir * 10) / 10 : "" });
  toast("Ganti nama tokoh & harakatnya (mis. اسمكَ → اسمكِ), lalu ketuk bagian suaranya", "info");
}

// ════════════ TEMA SUASANA & TEMPEL CEPAT HIWAR ════════════
// Tema menentukan suasana latar di layar santri (ruang keluarga, pasar, masjid, …). Kunci sama dengan HW_SUASANA di portal-oba.js.
const BS_TEMA = [["kenal", "🤝", "Perkenalan"], ["keluarga", "🛋️", "Ruang Keluarga"], ["rumah", "🏠", "Rumah"], ["sekolah", "🏫", "Ruang Kelas"], ["masjid", "🕌", "Masjid"], ["makan", "🍽️", "Ruang Makan"], ["pasar", "🛒", "Pasar"],
  ["harian", "⏰", "Kegiatan Harian"], ["kerja", "💼", "Tempat Kerja"], ["sehat", "🏥", "Klinik"], ["jalan", "✈️", "Perjalanan"], ["cuaca", "🌤️", "Alam & Cuaca"], ["olahraga", "⚽", "Lapangan"], ["perpus", "📚", "Perpustakaan"], ["libur", "🏖️", "Liburan"], ["haji", "🕋", "Haji & Umrah"], ["kota", "🏙️", "Kota"], ["", "💬", "Umum"]];
const _bsTema = (k) => BS_TEMA.find((t) => t[0] === (k || "")) || BS_TEMA[BS_TEMA.length - 1];
// tebak tema dari kata-kata Arab di percakapan (guru tetap bisa mengganti)
const BS_TEMA_KATA = { keluarga: "اسرة|عائلة|ابي|امي|اخي|اختي|جدي|جدتي|والد|والدة|ابن|بنت|زوج", pasar: "سوق|بكم|ريال|اشتري|الثمن|دكان|بقالة|بائع|غال|رخيص", masjid: "مسجد|صلاة|اذان|وضوء|امام|قران|ركعة",
  sekolah: "مدرسة|فصل|مدرس|معلم|طالب|درس|جامعة|سبورة|واجب|امتحان", makan: "طعام|اكل|غداء|عشاء|فطور|شراب|مطعم|جائع|عطشان|شاي|قهوة|ماء", sehat: "طبيب|مستشفى|مريض|دواء|صيدلية|الم|صداع",
  rumah: "بيت|سكن|غرفة|شقة|منزل|مطبخ|حمام", jalan: "سفر|مطار|طائرة|سيارة|حافلة|قطار|رحلة|تذكرة", kenal: "اسمك|اسمي|من اين|جنسية|جنسيتك|تشرفنا|اهلا وسهلا", harian: "ساعة|استيقظ|انام|صباحا|مساء|كل يوم",
  cuaca: "الجو|حار|بارد|مطر|طقس|ربيع|شتاء|صيف", olahraga: "رياضة|كرة|ملعب|سباحة|فريق", kerja: "اعمل|مهندس|موظف|مهنة|وظيفة|شركة|مكتب", perpus: "مكتبة|كتب|قصة|مجلة", haji: "حج|عمرة|مكة|طواف|الكعبة|احرام" };
function _bsTebakTema(teks) {
  const t = String(teks || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا");
  let best = "", n = 0;
  Object.entries(BS_TEMA_KATA).forEach(([k, pola]) => { const m = (t.match(new RegExp(pola, "g")) || []).length * (k === "kenal" ? 0.8 : 1); if (m > n) { n = m; best = k; } });
  return best;
}
const BS_URUTAN = { "الاول": 1, "الاولى": 1, "الثاني": 2, "الثانية": 2, "الثالث": 3, "الثالثة": 3, "الرابع": 4, "الرابعة": 4, "الخامس": 5, "الخامسة": 5, "السادس": 6, "السادسة": 6, "السابع": 7, "السابعة": 7, "الثامن": 8, "الثامنة": 8, "التاسع": 9, "التاسعة": 9, "العاشر": 10, "العاشرة": 10 };
function _bsNomorJudul(s) { // "الحِوَارُ الثَّانِي أ" → 2 ; "Hiwar 3" → 3
  const t = String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا");
  const d = t.match(/(\d{1,2})/); if (d) return +d[1];
  for (const [k, v] of Object.entries(BS_URUTAN)) if (new RegExp("(^|\\s)" + k + "(\\s|$|[)،,])").test(t)) return v;
  return 0;
}
// pemilih tema berupa chip (dipakai di Tempel Cepat & form Ubah)
function _bsTemaChip(pilih, aksi) {
  return `<div class="bs-seg bs-tema">${BS_TEMA.map(([k, e, n]) => `<button type="button" class="${(pilih || "") === k ? "on" : ""}" style="${_bsW(..._bsWarna(k || "umum"))}" onclick="${aksi}('${k}')">${e} ${n}</button>`).join("")}</div>`;
}

// Tempel Cepat: satu tempelan dua kolom (Putra,Putri) → dua hiwar sekaligus, tanpa rekaman dulu
function bsHiwarTempel(awal) {
  const a = awal || {};
  BS.ht = { jj: a.jj || (BS.fh && BS.fh.jj) || "B", kelas: [...(a.kelas || [])], tema: "", temaPilih: false, hasil: [] };
  openModal(`<h3 style="margin:0 0 4px">📋 Tempel Cepat Hiwar</h3>
    <p class="bs-catatan" style="margin:0 0 10px">Tempel dua kolom sekaligus: <b>kiri = putra</b>, <b>kanan = putri</b>, dipisah koma atau Tab. Baris pertama boleh judul kolom. Rekaman bisa ditambahkan belakangan lewat ✏️ Ubah.</p>
    <div class="bs-catat-oba" style="margin:0 0 12px;direction:ltr;text-align:left;font-size:12px;line-height:1.7"><b>Contoh format</b> (baris pertama = judul kolom, boleh tidak ada):
      <div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.6);font-family:'Amiri',serif;font-size:15px;line-height:1.9"><div dir="ltr">Laki-laki (…) , Perempuan (…)</div><div dir="rtl">مُحَمَّد: السَّلَامُ عَلَيْكُمْ , مَرْيَمُ: السَّلَامُ عَلَيْكُمْ</div><div dir="rtl">شَرِيف: وَعَلَيْكُمُ السَّلَامُ , زَيْنَبُ: وَعَلَيْكُمُ السَّلَامُ</div></div>
      Satu baris = satu ucapan, <b>Nama: teks</b>. Bisa juga satu kolom saja untuk satu hiwar.</div>
    <div class="bs-f">
      <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px">
        <label>Kitab<input class="input" id="bs-t-kitab" list="bs-dl-kitab" value="${_bsE(a.kitab || "ABY")}" oninput="bsTPratinjau()"><datalist id="bs-dl-kitab"><option value="ABY"><option value="Al-'Arabiyyah baina Yadaik">${BS_SUMBER.map((x) => `<option value="${_bsE(x)}">`).join("")}</datalist></label>
        <label>Jilid<input class="input" id="bs-t-jilid" type="number" min="1" max="20" value="${a.jilid || 1}" oninput="bsTPratinjau()"></label>
        <label>Wahdah<input class="input" id="bs-t-wahdah" type="number" min="1" max="60" value="${a.wahdah || ""}" placeholder="ke-" oninput="bsTPratinjau()"></label>
        <label>Hiwar ke<input class="input" id="bs-t-no" type="number" min="1" max="40" value="${a.no || ""}" placeholder="oto" oninput="this.dataset.manual=1;bsTPratinjau()"></label>
      </div>
      <label>Jenjang<div class="bs-seg" id="bs-t-jj">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${BS.ht.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.ht.jj='${k}';BS.ht.kelas=[];document.querySelectorAll('#bs-t-jj button').forEach((b,i)=>b.classList.toggle('on','ABC'[i]==='${k}'));bsTKelas()">${j[0]}</button>`).join("")}</div></label>
      <label>Untuk kelas <small style="font-weight:600">(kosongkan = semua kelas)</small><div class="bs-seg" id="bs-t-kelas"></div></label>
      <label>Teks percakapan<textarea class="input" id="bs-t-teks" rows="9" dir="auto" style="font-size:16px;line-height:1.8" oninput="bsTPratinjau()" placeholder="Laki-laki (…),Perempuan (…)&#10;الاسم١: …,الاسم٢: …"></textarea></label>
      <label>Suasana latar <small style="font-weight:600" id="bs-t-tema-ket">(ditebak otomatis dari isi percakapan)</small><div id="bs-t-tema"></div></label>
      <label>Judul <small style="font-weight:600">(terisi otomatis, boleh diganti)</small><input class="input" id="bs-t-judul" maxlength="80" oninput="this.dataset.manual=1"></label>
      <div id="bs-t-pratinjau"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="bs-b" style="${_bsW("13,148,136", "#0f766e")}" onclick="bsTSimpan(1)">⏭️ Simpan & Tempel Hiwar Berikutnya</button><button class="btn btn-accent" id="bs-t-simpan" onclick="bsTSimpan()">💾 Simpan</button></div>
    </div>`);
  bsTKelas(); bsTPratinjau(); setTimeout(() => qs("bs-t-teks") && qs("bs-t-teks").focus(), 250);
}
function bsTKelas() { const t = BS.ht, el = qs("bs-t-kelas"); if (el) el.innerHTML = BS_KELAS[t.jj].map((k) => `<button type="button" class="${t.kelas.includes(k) ? "on" : ""}" onclick="BS.ht.kelas=BS.ht.kelas.includes(${k})?BS.ht.kelas.filter(x=>x!==${k}):[...BS.ht.kelas,${k}];bsTKelas()">Kelas ${k}</button>`).join(""); }
function bsTTema(k) { BS.ht.tema = k; BS.ht.temaPilih = true; bsTPratinjau(); }
// pecah satu baris tempelan menjadi [kolom kiri, kolom kanan]
function _bsBelah(x) {
  const bersih = (s) => String(s || "").trim().replace(/^"(.*)"$/, "$1").trim();
  if (x.includes("\t")) { const i = x.indexOf("\t"); return [bersih(x.slice(0, i)), bersih(x.slice(i + 1))]; }
  const m = x.match(/^(.*?)[,;]\s*(?=[^,;:：]{1,30}\s*[:：])(.*)$/); if (m) return [bersih(m[1]), bersih(m[2])];
  const i = x.indexOf(","); return i > 0 ? [bersih(x.slice(0, i)), bersih(x.slice(i + 1))] : [bersih(x), ""];
}
function _bsUraiTempel(isi) {
  const baris = String(isi || "").replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean);
  const kol = [{ kepala: "", isi: [] }, { kepala: "", isi: [] }], adaNama = (s) => /^[^:：]{1,30}[:：]/.test(s);
  baris.forEach((x, i) => {
    const [k, n] = _bsBelah(x);
    if (i === 0 && !adaNama(k) && !adaNama(n)) { kol[0].kepala = k; kol[1].kepala = n; return; } // judul kolom
    if (k) kol[0].isi.push(k); if (n) kol[1].isi.push(n);
  });
  const untukDari = (s, cad) => (/laki|putra|ikhwan|banin|pria/i.test(s) ? "Pa" : /perempuan|putri|akhwat|banat|wanita/i.test(s) ? "Pi" : cad);
  const ada = kol.filter((c) => c.isi.length), dua = ada.length === 2;
  return ada.map((c, i) => ({ kepala: c.kepala, sub: (c.kepala.match(/[\u0600-\u06FF][\u0600-\u06FF\u064B-\u0670\s]*/) || [""])[0].trim(), untuk: untukDari(c.kepala, dua ? (i ? "Pi" : "Pa") : ""), ...(_bsUraiHiwar(c.isi.join("\n"))) }));
}
function bsTPratinjau() {
  const t = BS.ht, el = qs("bs-t-pratinjau"); if (!el) return;
  const hasil = _bsUraiTempel(qs("bs-t-teks").value); t.hasil = hasil;
  const semuaTeks = hasil.map((h) => h.baris.map((b) => b.t).join(" ")).join(" ");
  if (!t.temaPilih) t.tema = _bsTebakTema(semuaTeks);
  qs("bs-t-tema").innerHTML = _bsTemaChip(t.tema, "bsTTema");
  qs("bs-t-tema-ket").textContent = t.temaPilih ? "(dipilih manual)" : t.tema ? "(✨ ditebak otomatis, ketuk untuk mengganti)" : "(ditebak otomatis dari isi percakapan)";
  const noEl = qs("bs-t-no"); if (!noEl.dataset.manual) { const n = hasil.map((h) => _bsNomorJudul(h.kepala)).find(Boolean); if (n) noEl.value = n; }
  const jdl = qs("bs-t-judul"), w = +qs("bs-t-wahdah").value || 0, no = +noEl.value || 0;
  if (!jdl.dataset.manual) jdl.value = [w ? "Wahdah " + w : "", no ? "Hiwar " + no : "", t.tema ? _bsTema(t.tema)[2] : ""].filter(Boolean).join(" · ");
  if (!hasil.length) { el.innerHTML = `<p class="bs-catatan">Belum ada percakapan terbaca. Tempel teksnya di atas.</p>`; return; }
  el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">${hasil.map((h, i) => {
    if (hasil.length === 1 && t.untukSatu != null) h.untuk = t.untukSatu;
    const ok = h.baris.length >= 2 && h.baris.some((b) => b.p === "A") && h.baris.some((b) => b.p === "B"), W = _bsHWarna(h.untuk);
    const pilihUntuk = hasil.length === 1 ? `<div class="bs-seg" style="margin-top:6px">${[["", "👥 Semua"], ["Pa", "👳 Putra"], ["Pi", "🧕 Putri"]].map(([k, n]) => `<button type="button" class="${h.untuk === k ? "on" : ""}" onclick="BS.ht.untukSatu='${k}';BS.ht.hasil[0].untuk='${k}';bsTPratinjau()">${n}</button>`).join("")}</div>` : "";
    return `<div style="border-radius:16px;padding:10px;background:linear-gradient(160deg,rgba(${W.A[0]},.1),var(--surface));border:1px solid rgba(${W.A[0]},.25);animation:fadeInUp .3s ease both;animation-delay:${i * 80}ms">
      <b style="display:flex;gap:6px;align-items:center;color:${W.A[1]}">${h.untuk === "Pa" ? "👳 Putra" : h.untuk === "Pi" ? "🧕 Putri" : "👥 Semua santri"}${h.sub ? ` · <span dir="rtl" style="font-family:'Amiri',serif;font-size:16px">${_bsE(h.sub)}</span>` : ""}</b>
      <small class="bs-catatan">${ok ? `✅ ${h.baris.length} baris · <span dir="auto">${_bsE(h.peran.A)}</span> & <span dir="auto">${_bsE(h.peran.B)}</span>` : `<b class="bs-kurang">⚠️ Perlu minimal 2 baris dari dua tokoh (format "Nama: teks")</b>`}${h.lebih ? ` · <b class="bs-kurang">tokoh ke-3 dilewati</b>` : ""}</small>${pilihUntuk}
      <div style="max-height:260px;overflow:auto">${_bsGelembung({ ...h })}</div></div>`;
  }).join("")}</div>`;
  qs("bs-t-simpan").innerHTML = `💾 Simpan ${hasil.length === 2 ? "Putra & Putri (2 hiwar)" : "Hiwar"}`;
}
async function bsTSimpan(lanjut) {
  const t = BS.ht, hasil = (t.hasil || []).filter((h) => h.baris.length >= 2 && h.baris.some((b) => b.p === "A") && h.baris.some((b) => b.p === "B"));
  if (!hasil.length) return toast("Belum ada percakapan yang lengkap (minimal 2 baris, dua tokoh)", "error");
  if (hasil.some((h) => h.baris.some((b) => !/[\u0600-\u06FF]/.test(b.t)))) return toast("Setiap baris harus berhuruf Arab", "error");
  const judul = qs("bs-t-judul").value.trim(); if (!judul) return toast("Isi judul hiwar", "error");
  const kitab = qs("bs-t-kitab").value.trim(), jilid = +qs("bs-t-jilid").value || 0, wahdah = +qs("bs-t-wahdah").value || 0, no = +qs("bs-t-no").value || 0;
  const sumber = [kitab, jilid ? "Jilid " + jilid : "", wahdah ? "Wahdah " + wahdah : ""].filter(Boolean).join(" · ");
  try {
    for (const h of hasil) {
      const isi = { id: "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), jj: t.jj, kelas: t.kelas, judul: judul + (hasil.length === 2 ? (h.untuk === "Pi" ? " (Putri)" : " (Putra)") : ""), sumber, peran: h.peran, baris: h.baris.map((b) => ({ p: b.p, t: b.t })), untuk: h.untuk, tema: t.tema, jilid, wahdah, no, audio: "" };
      await bsApi("POST", { aksi: "hiwar", h: isi, jjLama: null });
    }
    toast(`${hasil.length} hiwar tersimpan. Rekaman bisa ditambahkan lewat ✏️ Ubah`, "success"); closeModal(); await renderBankSoalInit();
    if (lanjut) bsHiwarTempel({ jj: t.jj, kelas: t.kelas, kitab, jilid, wahdah, no: no ? no + 1 : "" });
  } catch (e) { toast("Gagal: " + e.message, "error"); }
}

// ════════════ AKADEMIK PORTAL SANTRI (TKA · B. Arab · B. Inggris · Matematika & Olimpiade) ════════════
// Server: functions/_akademik.js. Pengaturan "portal:akd:atur", paket "portal:akd:paket", hasil "portal:akd:hasil:<pid>".
const BS_KARTU = { tka: ["🎓", "TKA", "Numerasi & literasi", "79,70,229", "#4338ca"], arab: ["🕌", "Bahasa Arab", "OBA & gaya TOAFL", "5,150,105", "#047857"], inggris: ["🗽", "Bahasa Inggris", "Gaya TOEFL & SAT", "219,39,119", "#be185d"], mtk: ["📐", "Matematika", "Gaya SAT & Olimpiade", "217,119,6", "#b45309"] };
const _bsMapelK = (s) => { const M = (BS.akd && BS.akd.mapel) || {}, m = s.mapel || "Bahasa Arab"; for (const [k, v] of Object.entries(M)) if (new RegExp(v.re, "i").test(m)) return k; return ""; };
// soal yang tampil di sebuah kartu (aturan sama dengan server soalKartu)
function _bsAkdSoal(kartu, jj, guna) {
  const K = BS.akd && BS.akd.kartu[kartu]; if (!K) return [];
  const boleh = K.mapel[jj] || [];
  return _bsSemua().filter((s) => s.jj === jj && s.guna && s.guna[guna || "latihan"] && boleh.includes(_bsMapelK(s)) && (!K.gaya || s.gaya === K.gaya) && (kartu === "mtk" || s.gaya !== "olim"));
}
function bsGambarAkd() {
  const el = qs("bs-isi"); if (!el) return;
  if (!BS.akd) { el.innerHTML = `<div class="bs-kosong"><span class="ik">🎓</span>Pengaturan Akademik belum termuat. Muat ulang halaman.</div>`; return; }
  const A = BS.akd, at = BS.akdEdit || (BS.akdEdit = JSON.parse(JSON.stringify(A.atur)));
  const kini = Date.now(), st = (p) => (p.status === "draf" ? "draf" : p.status === "tutup" || (p.tutup && kini > Date.parse(p.tutup)) ? "tutup" : p.buka && kini < Date.parse(p.buka) ? "nanti" : "buka");
  const ST = { draf: "Draf", buka: "Dibuka", nanti: "Terjadwal", tutup: "Ditutup" };
  const paket = Object.entries(A.paket || {}).filter(([, p]) => p).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  const nOl = (jj) => _bsAkdSoal("mtk", jj).filter((s) => s.gaya === "olim").length;
  el.innerHTML = `<div style="display:grid;gap:12px">
    <div class="bs-oba-kepala"><h3>🎓 Menu Akademik di Portal Santri</h3><p>Santri membuka <b>Portal Santri → Akademik → Ruang Belajar</b>. Ada 4 kartu: TKA, Bahasa Arab, Bahasa Inggris, Matematika (termasuk Olimpiade Matematika 4 level). Isinya diambil dari soal di Bank Soal sesuai <b>mapel</b> dan <b>gaya ujian</b>.</p>
      <div class="bs-catat-oba">📌 Soal tampil di kartu <b>TKA</b> bila gaya ujiannya 🎓 TKA (mapel Matematika / Bahasa Indonesia, + Bahasa Inggris untuk Paket C). Kartu lain memakai semua soal mapelnya. Soal 🧠 Olimpiade Matematika masuk peta level Olimpiade di kartu Matematika. Soal tanpa kunci jawaban tidak bisa disimpan, jadi semua soal yang tampil ke santri pasti punya kunci.</div></div>
    <div class="bs-alat" style="position:static"><b style="font-size:14.5px">🔓 Buka / tutup kartu per jenjang</b><div class="bs-catatan">Ketuk untuk membuka atau menutup. Angka = jumlah soal latihan yang siap.</div>
      <div style="overflow:auto;margin-top:8px"><table class="bs-tabel"><thead><tr><th>Kartu</th>${Object.entries(BS_JJ).map(([, j]) => `<th>${j[0]}</th>`).join("")}</tr></thead><tbody>${Object.entries(BS_KARTU).map(([k, w]) => `<tr><td><b>${w[0]} ${w[1]}</b><br><small class="bs-catatan">${w[2]}</small></td>${Object.keys(BS_JJ).map((jj) => { const n = _bsAkdSoal(k, jj).filter((s) => s.gaya !== "olim").length, on = at.buka[k][jj]; return `<td><button class="bs-b kecil" style="${on ? _bsW("5,150,105", "#047857") : _bsW("100,116,139", "#475569")}" onclick="BS.akdEdit.buka['${k}']['${jj}']=!BS.akdEdit.buka['${k}']['${jj}'];bsGambarAkd()">${on ? "✅ Buka" : "⏸ Tutup"}</button><br><small class="bs-catatan">${_bsRibu(n)} soal${k === "mtk" ? ` · 🧠 ${_bsRibu(nOl(jj))}` : ""}</small></td>`; }).join("")}</tr>`).join("")}</tbody></table></div></div>
    <div class="bs-alat" style="position:static"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b style="font-size:14.5px">🧠 Soal otomatis Olimpiade · SD, SMP, SMA Level 1</b><div class="bs-catatan">44 materi tiap jenjang, 10 soal baru tiap latihan, tidak memakai ruang Bank Soal. Soalnya masih <b>draf</b>: coba dulu lewat Akun Uji Coba tiap jenjang, lalu buka untuk santri bila sudah diperiksa.</div></div>
      <button class="bs-b" style="${at.olimPola ? _bsW("5,150,105", "#047857") : _bsW("100,116,139", "#475569")}" onclick="BS.akdEdit.olimPola=!BS.akdEdit.olimPola;bsGambarAkd()">${at.olimPola ? "✅ Dibuka untuk santri" : "⏸ Belum dibuka"}</button></div><div class="bs-catatan" style="margin-top:6px">Setelah mengubah, tekan <b>💾 Simpan Pengaturan</b> di bawah.</div></div>
    <div class="bs-alat" style="position:static"><b style="font-size:14.5px">⏳ Hitung mundur TKA</b><div class="bs-catatan">Tanggal TKA tiap jenjang (tampil sebagai hitung mundur di kartu TKA). Kosongkan bila belum ada jadwal resmi.</div>
      <div class="dua" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px">${Object.entries(BS_JJ).map(([jj, j]) => `<label style="font-weight:700;font-size:12.5px">${j[0]}<input class="input" type="date" value="${at.tgl[jj] || ""}" onchange="BS.akdEdit.tgl['${jj}']=this.value"></label>`).join("")}</div>
      <label style="display:block;margin-top:8px;font-weight:700;font-size:12.5px">Pesan untuk santri <small style="font-weight:600">(boleh kosong)</small><input class="input" maxlength="200" value="${_bsE(at.pesan || "")}" onchange="BS.akdEdit.pesan=this.value" placeholder="Mis. Semangat latihan setiap hari, TKA tinggal sebentar lagi!"></label></div>
    <div class="bs-alat" style="position:static"><b style="font-size:14.5px">📚 Bahan belajar</b><div class="bs-catatan">Tautan materi (Google Drive, video, modul) yang tampil di kartu terkait. Hanya tautan https.</div>
      <div id="bs-akd-bahan" style="display:grid;gap:6px;margin-top:8px">${(at.bahan || []).map((b, i) => `<div style="display:grid;grid-template-columns:120px 90px 1fr 1.4fr auto;gap:6px;align-items:center"><select class="input" onchange="BS.akdEdit.bahan[${i}].k=this.value">${Object.entries(BS_KARTU).map(([k, w]) => `<option value="${k}" ${b.k === k ? "selected" : ""}>${w[0]} ${w[1]}</option>`).join("")}</select><select class="input" onchange="BS.akdEdit.bahan[${i}].jj=this.value"><option value="">Semua</option>${Object.entries(BS_JJ).map(([jj, j]) => `<option value="${jj}" ${b.jj === jj ? "selected" : ""}>${j[0]}</option>`).join("")}</select><input class="input" maxlength="80" placeholder="Judul" value="${_bsE(b.j)}" onchange="BS.akdEdit.bahan[${i}].j=this.value"><input class="input" maxlength="500" placeholder="https://…" value="${_bsE(b.u)}" onchange="BS.akdEdit.bahan[${i}].u=this.value.trim()"><button class="btn btn-sm btn-outline" onclick="BS.akdEdit.bahan.splice(${i},1);bsGambarAkd()">✕</button></div>`).join("") || '<small class="bs-catatan">Belum ada bahan belajar.</small>'}</div>
      <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:8px"><button class="bs-b kecil" style="${_bsW("var(--accent-rgb)", "var(--accent)")}" onclick="BS.akdEdit.bahan.push({k:'tka',jj:'',j:'',u:''});bsGambarAkd()">➕ Tambah bahan</button><button class="btn btn-accent" onclick="bsAkdSimpanAtur()">💾 Simpan Pengaturan</button></div></div>
    <div class="bs-alat" style="position:static"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b style="font-size:14.5px">📦 Paket Tryout Akademik</b><div class="bs-catatan">Tampilan di HP santri mirip aplikasi ujian TKA: hitung mundur, tombol Ragu-ragu, peta nomor soal, ukuran huruf. Soal diacak per santri, dinilai di server, sekali kerja.</div></div>
      <button class="bs-b" style="${_bsW("79,70,229", "#4338ca")}" onclick="bsAkdPaketForm(null)"><span class="ik">📝</span>Tryout Baru</button></div></div>
    <div class="bs-paket">${paket.length ? paket.map(([pid, p], i) => {
      const s = st(p), w = BS_KARTU[p.kartu] || BS_KARTU.tka, tersedia = _bsAkdPaketSoal(p).length;
      return `<div class="bs-pk" style="${_bsW(w[3], w[4])};animation-delay:${i * 40}ms"><span class="ik">${w[0]}</span>
        <div class="tengah"><b>${_bsE(p.judul)}</b><span class="bs-st ${s}">${ST[s]}</span>
          <small>${p.jenis === "ujian" ? "Ujian" : "Tryout"} ${w[1]}${(p.mapel || []).length ? " · " + p.mapel.map((m) => (A.mapel[m] || {}).n || m).join(", ") : ""}${p.olv ? " · 🧠 Olimpiade Level " + p.olv : ""} · ${BS_JJ[p.jj][0]}${p.kelas && p.kelas.length ? " kelas " + p.kelas.join(", ") : ""} · ${p.n} soal · ${p.menit} menit</small>
          <small>${p.buka ? "🗓️ " + _bsTgl(p.buka) : "🗓️ Bisa dikerjakan kapan saja"}${p.tutup ? " sampai " + _bsTgl(p.tutup) : ""} · 👥 ${_bsRibu((A.peserta || {})[pid] || 0)} santri selesai · ${tersedia < p.n ? `<span class="bs-kurang">⚠️ soal tersedia ${tersedia} dari ${p.n}</span>` : `✅ ${_bsRibu(tersedia)} soal tersedia`}</small></div>
        <div class="bs-aksi">${s === "buka" || s === "nanti" ? `<button class="bs-b kecil" style="${_bsW("100,116,139", "#475569")}" onclick="bsAkdStatus('${pid}','tutup')">⏸ Tutup</button>` : `<button class="bs-b kecil" style="${_bsW("5,150,105", "#047857")}" onclick="bsAkdStatus('${pid}','buka')">▶ Buka</button>`}
          <button class="bs-b kecil" style="${_bsW("59,130,246", "#1d4ed8")}" onclick="bsHasil('${pid}',1)">📊 Hasil</button><button class="bs-b kecil" style="${_bsW("124,58,237", "#6d28d9")}" onclick="bsAkdPaketForm('${pid}')">✏️ Ubah</button><button class="bs-b kecil" style="${_bsW("220,38,38", "#b91c1c")}" onclick="bsAkdHapus('${pid}')">🗑️</button></div></div>`;
    }).join("") : `<div class="bs-kosong"><span class="ik">📦</span><b>Belum ada paket tryout Akademik</b><br>Buat <b>📝 Tryout Baru</b>, pilih kartu (mis. TKA), mapel, jumlah soal, dan waktunya.</div>`}</div></div>`;
}
function _bsAkdPaketSoal(p) {
  let c = _bsAkdSoal(p.kartu, p.jj, p.jenis === "ujian" ? "ujian" : "tryout").filter((s) => !(s.kelas && s.kelas.length && p.kelas && p.kelas.length) || s.kelas.some((k) => p.kelas.includes(k)));
  if ((p.mapel || []).length) c = c.filter((s) => p.mapel.includes(_bsMapelK(s)));
  if ((p.topik || []).length) c = c.filter((s) => p.topik.includes(s.topik));
  if (p.olv) c = c.filter((s) => s.gaya === "olim" && s.olv === p.olv);
  return c;
}
async function bsAkdSimpanAtur() {
  try { const r = await bsApi("POST", { aksi: "akdAtur", atur: BS.akdEdit }); BS.akd.atur = r.atur; BS.akdEdit = JSON.parse(JSON.stringify(r.atur)); toast("Pengaturan Akademik tersimpan", "success"); bsGambarAkd(); }
  catch (e) { toast("Gagal: " + e.message, "error"); }
}
function bsAkdPaketForm(pid) {
  const p = pid ? { ...BS.akd.paket[pid], pid } : { judul: "", kartu: "tka", jenis: "tryout", jj: "B", kelas: [], mapel: [], olv: 0, n: 30, menit: 75, buka: "", tutup: "", topik: [], kunciTampil: true, status: "draf" };
  BS.pf = { ...p, mapel: [...(p.mapel || [])], kelas: [...(p.kelas || [])], topik: [...(p.topik || [])] };
  openModal(`<h3 style="margin:0 0 4px">${pid ? "✏️ Ubah Paket Akademik" : "📝 Tryout Akademik Baru"}</h3><p class="bs-catatan" style="margin:0 0 12px">Santri mengerjakan sekali. Soal diacak per santri, keluar aplikasi 5 kali = dihentikan.</p>
    <div class="bs-f" id="bs-ap"></div>`);
  bsAkdPaketIsi();
}
function bsAkdPaketIsi() {
  const p = BS.pf, A = BS.akd, el = qs("bs-ap"); if (!el) return;
  const mapelK = (A.kartu[p.kartu] || {}).mapel ? A.kartu[p.kartu].mapel[p.jj] : [];
  const topik = [...new Set(_bsAkdSoal(p.kartu, p.jj, p.jenis === "ujian" ? "ujian" : "tryout").filter((s) => !p.mapel.length || p.mapel.includes(_bsMapelK(s))).map((s) => s.topik))].sort();
  const tersedia = _bsAkdPaketSoal(p).length;
  el.innerHTML = `<label>Judul<input class="input" id="bs-ap-judul" maxlength="80" value="${_bsE(p.judul)}" placeholder="Mis. Tryout TKA Matematika #1" oninput="BS.pf.judul=this.value"></label>
    <label>Kartu<div class="bs-seg">${Object.entries(BS_KARTU).map(([k, w]) => `<button type="button" class="${p.kartu === k ? "on" : ""}" style="${_bsW(w[3], w[4])}" onclick="BS.pf.kartu='${k}';BS.pf.mapel=[];BS.pf.topik=[];BS.pf.olv=0;bsAkdPaketIsi()">${w[0]} ${w[1]}</button>`).join("")}</div></label>
    <label>Jenjang<div class="bs-seg">${Object.entries(BS_JJ).map(([k, j]) => `<button type="button" class="${p.jj === k ? "on" : ""}" style="${_bsW(j[2], j[3])}" onclick="BS.pf.jj='${k}';BS.pf.kelas=[];BS.pf.mapel=[];BS.pf.topik=[];bsAkdPaketIsi()">${j[0]}</button>`).join("")}</div></label>
    <label>Kelas peserta <small style="font-weight:600">(kosongkan = semua kelas)</small><div class="bs-seg">${BS_KELAS[p.jj].map((k) => `<button type="button" class="${p.kelas.includes(k) ? "on" : ""}" onclick="BS.pf.kelas=BS.pf.kelas.includes(${k})?BS.pf.kelas.filter(x=>x!==${k}):[...BS.pf.kelas,${k}];bsAkdPaketIsi()">Kelas ${k}</button>`).join("")}</div></label>
    ${mapelK.length > 1 ? `<label>Mapel <small style="font-weight:600">(kosongkan = semua mapel kartu ini)</small><div class="bs-seg">${mapelK.map((m) => `<button type="button" class="${p.mapel.includes(m) ? "on" : ""}" onclick="BS.pf.mapel=BS.pf.mapel.includes('${m}')?BS.pf.mapel.filter(x=>x!=='${m}'):[...BS.pf.mapel,'${m}'];BS.pf.topik=[];bsAkdPaketIsi()">${_bsE((A.mapel[m] || {}).n || m)}</button>`).join("")}</div></label>` : ""}
    ${p.kartu === "mtk" ? `<label>Olimpiade Matematika<div class="bs-seg"><button type="button" class="${!p.olv ? "on" : ""}" onclick="BS.pf.olv=0;bsAkdPaketIsi()">Bukan olimpiade</button>${[1, 2, 3, 4].map((v) => `<button type="button" class="${p.olv === v ? "on" : ""}" style="${_bsW("219,39,119", "#be185d")}" onclick="BS.pf.olv=${v};bsAkdPaketIsi()">Level ${v}<br><small style="font-weight:600">${BS_OLV[v]}</small></button>`).join("")}</div></label>` : ""}
    <label>Topik <small style="font-weight:600">(kosongkan = semua topik)</small><div class="bs-seg">${topik.map((t) => `<button type="button" class="${p.topik.includes(t) ? "on" : ""}" onclick="BS.pf.topik=BS.pf.topik.includes(this.dataset.t)?BS.pf.topik.filter(x=>x!==this.dataset.t):[...BS.pf.topik,this.dataset.t];bsAkdPaketIsi()" data-t="${_bsE(t)}">${_bsE(t)}</button>`).join("") || '<small class="bs-catatan">Belum ada soal tryout untuk pilihan ini.</small>'}</div></label>
    <label>Jenis<div class="bs-seg">${[["tryout", "📝 Tryout", "217,119,6", "#b45309"], ["ujian", "🧪 Ujian", "220,38,38", "#b91c1c"]].map(([k, t, rgb, hex]) => `<button type="button" class="${p.jenis === k ? "on" : ""}" style="${_bsW(rgb, hex)}" onclick="setTimeout(bsPAsalIsi);BS.pf.jenis='${k}';bsAkdPaketIsi()">${t}</button>`).join("")}</div></label>
    <label>Format cepat<div class="bs-seg">${[[20, 30], [30, 75], [40, 90], [60, 150]].map(([n, m]) => `<button type="button" class="${p.n === n && p.menit === m ? "on" : ""}" onclick="BS.pf.n=${n};BS.pf.menit=${m};bsAkdPaketIsi()">${n} soal · ${m} mnt</button>`).join("")}</div><small class="bs-catatan">Jumlah soal & waktu TKA resmi mengikuti juknis Pusmendik tahun berjalan.</small></label>
    <div class="dua"><label>Jumlah soal<input class="input" type="number" min="5" max="100" value="${p.n}" onchange="BS.pf.n=+this.value;bsAkdPaketIsi()"></label><label>Waktu (menit)<input class="input" type="number" min="5" max="180" value="${p.menit}" onchange="BS.pf.menit=+this.value"></label></div>
    <div class="bs-catatan">${tersedia < p.n ? `<span class="bs-kurang">⚠️ Soal yang cocok baru ${tersedia} dari ${p.n}. Tambah soal (arahkan ke 📝 Tryout) atau kurangi jumlah soal.</span>` : `✅ ${_bsRibu(tersedia)} soal cocok tersedia.`}</div>
    <div class="dua"><label>Dibuka mulai <small style="font-weight:600">(boleh kosong)</small><input class="input" id="bs-ap-buka" type="datetime-local" value="${_bsLokal(p.buka)}" onchange="BS.pf.buka=this.value?new Date(this.value).toISOString():''"></label><label>Ditutup <small style="font-weight:600">(boleh kosong)</small><input class="input" id="bs-ap-tutup" type="datetime-local" value="${_bsLokal(p.tutup)}" onchange="BS.pf.tutup=this.value?new Date(this.value).toISOString():''"></label></div>
    <label style="display:flex;gap:8px;align-items:center;font-weight:700;color:var(--text-primary)"><input type="checkbox" ${p.kunciTampil ? "checked" : ""} onchange="BS.pf.kunciTampil=this.checked"> Tampilkan kunci & pembahasan setelah santri selesai</label>
    <label>Status<select class="input" onchange="BS.pf.status=this.value"><option value="draf" ${p.status === "draf" ? "selected" : ""}>📝 Draf (belum terlihat santri)</option><option value="buka" ${p.status === "buka" ? "selected" : ""}>▶ Dibuka</option><option value="tutup" ${p.status === "tutup" ? "selected" : ""}>⏸ Ditutup</option></select></label>
    <div style="display:flex;justify-content:flex-end"><button class="btn btn-accent" onclick="bsAkdPaketSimpan()">💾 Simpan Paket</button></div>`;
}
async function bsAkdPaketSimpan() {
  const p = BS.pf;
  if (!String(p.judul || "").trim()) return toast("Isi judul paket", "error");
  if (p.buka && p.tutup && p.tutup <= p.buka) return toast("Waktu tutup harus setelah waktu buka", "error");
  try { const r = await bsApi("POST", { aksi: "paket", akd: 1, p }); BS.akd.paket[r.pid] = r.paket; toast("Paket tersimpan", "success"); closeModal(); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsAkdStatus(pid, status) {
  const p = BS.akd.paket[pid]; if (!p) return;
  const tutupLewat = status === "buka" && p.tutup && Date.now() > Date.parse(p.tutup);
  try { const r = await bsApi("POST", { aksi: "paket", akd: 1, p: { ...p, pid, status, tutup: tutupLewat ? "" : p.tutup } }); BS.akd.paket[pid] = r.paket; toast(status === "buka" ? "Paket dibuka untuk santri" : "Paket ditutup", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function bsAkdHapus(pid) {
  const p = BS.akd.paket[pid]; if (!p) return; const n = (BS.akd.peserta || {})[pid] || 0;
  if (!(await konfirmasiTema(`Hapus paket "${_bsE(p.judul)}"?\n\n${n ? `🗑️ <b>Hasil ${n} santri ikut terhapus</b> dan tidak bisa dikembalikan.` : "Belum ada santri yang mengerjakan."}\n\nSoal di Bank Soal tidak ikut terhapus.`, { judul: "Hapus Paket", ikon: "🗑️", teksYa: "Hapus" }))) return;
  try { await bsApi("POST", { aksi: "hapusPaket", akd: 1, pid }); delete BS.akd.paket[pid]; toast("Paket dihapus", "success"); bsGambar(); } catch (e) { toast("Gagal: " + e.message, "error"); }
}
