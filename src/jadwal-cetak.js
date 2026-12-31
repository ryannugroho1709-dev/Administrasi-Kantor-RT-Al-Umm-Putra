// ============================================================
//  CETAK JADWAL — lembar rapi per kelas, per guru, atau satu sekolah (A4 / F4 mendatar). Isi dokumen selalu bahasa Indonesia.
//  Awalan: cj. Dimuat sesudah jadwal-baru.js. Memakai jadwal yang sedang dipakai (JADWAL_CACHE), tidak menulis apa pun.
// ============================================================
[
  ["cjJ", "Cetak Jadwal", "Print Schedule", "طباعة الجدول"], ["cjK", "Untuk ditempel di kelas atau dibagikan sebagai PDF.", "To post in class or share as a PDF.", "لتعليقه في الصف أو مشاركته بصيغة PDF."], ["cjMenuK", "Lembar per kelas, per guru, atau satu sekolah", "Sheets by class, by teacher, or whole school", "أوراق حسب الصف أو المعلم أو المدرسة كلها"], ["cjTb", "Cetak", "Print", "طباعة"],
  ["cjBtk", "Bentuk lembar", "Sheet type", "نوع الورقة"], ["cjKelas", "Per kelas", "By class", "حسب الصف"], ["cjGuru", "Per guru", "By teacher", "حسب المعلم"], ["cjSmw", "Satu sekolah", "Whole school", "المدرسة كلها"], ["cjPKelas", "Kelas", "Class", "الصف"], ["cjPGuru", "Guru", "Teacher", "المعلم"], ["cjSemuaK", "Semua kelas", "All classes", "جميع الصفوف"], ["cjSemuaG", "Semua guru", "All teachers", "جميع المعلمين"],
  ["cjKertas", "Kertas", "Paper", "الورق"], ["cjWarna", "Beri warna tiap mapel", "Color each subject", "تلوين كل مادة"], ["cjTtd", "Tempat tanda tangan Kepala PKBM", "Signature space for the head", "مكان توقيع مدير المركز"], ["cjLbr", "{0} lembar", "{0} sheets", "{0} أوراق"], ["cjBuka", "Buka lembar cetak", "Open print sheets", "فتح أوراق الطباعة"],
  ["cjPop", "Izinkan jendela baru untuk mencetak", "Allow pop-ups to print", "اسمح بالنوافذ المنبثقة للطباعة"], ["cjGagal", "Lembar cetak gagal dibuat: {0}", "Couldn't make the sheets: {0}", "تعذّر إنشاء الأوراق: {0}"],
].forEach(([k, id, en, ar]) => { I18N.id[k] = id; I18N.en[k] = en; I18N.ar[k] = ar; });

const CJ = { v: "kelas", kelas: "", guru: "", kertas: "A4", warna: true, ttd: true };
const CJ_KERTAS = { A4: [297, 210], F4: [330, 215] };
const _cjGuru = () => [...new Map(JADWAL_CACHE.filter((j) => j.guru_id && j.guru?.nama).map((j) => [j.guru_id, j.guru.nama]))].sort((a, b) => a[1].localeCompare(b[1]));
const _cjKelasNm = (n) => { const x = formatKelasLabel(String(n || "-")).replace(/\s*\bPKBM\b/i, "").trim(); return /^kelas/i.test(x) ? x : "Kelas " + x; };
const _cjHari = (rows) => HARI_URUT.filter((h) => rows.some((j) => j.hari === h));
const _cjMenit = (w) => { const [a, b] = w.split(":").map(Number); return a * 60 + b; };
const _cjTanda = (j) => [j.tipe_minggu === "ganjil" ? "Pekan ganjil" : j.tipe_minggu === "genap" ? "Pekan genap" : "", j.pekan_bulan?.length ? "Pekan ke-" + j.pekan_bulan.slice().sort().join(", ") : ""].filter(Boolean).join(" · ");

async function cjBuka(o = {}) {
  if (!JADWAL_CACHE.length) { try { JADWAL_CACHE = await apiGetSemuaJadwal(); } catch (e) { return void toast(t("jpGagal"), "err"); } }
  if (!JADWAL_CACHE.length) return void toast(t("jpKosong"), "warn");
  const saya = _jpSaya().length ? STATE.guruId : ""; if (JPJ.v === "kelas" && JPJ.kelas) { CJ.v = "kelas"; CJ.kelas = JPJ.kelas; } else if (!isAdmin() && saya) { CJ.v = "guru"; CJ.guru = saya; } Object.assign(CJ, o); _cjLukis();
}
function _cjLukis() {
  const K = _jpKelas(), G = _cjGuru(); if (CJ.kelas && !K.includes(CJ.kelas)) CJ.kelas = ""; if (CJ.guru && !G.some(([i]) => i === CJ.guru)) CJ.guru = "";
  const op = (v, n, on) => `<option value="${_abE(v)}" ${on ? "selected" : ""}>${_abE(n)}</option>`, pil = CJ.v === "kelas" ? `<select id="cj-p" class="input" onchange="CJ.kelas=this.value;_cjLukis()">${op("", t("cjSemuaK"), !CJ.kelas)}${K.map((k) => op(k, brKelasNama(k), k === CJ.kelas)).join("")}</select>` : `<select id="cj-p" class="input" onchange="CJ.guru=this.value;_cjLukis()">${op("", t("cjSemuaG"), !CJ.guru)}${G.map(([i, n]) => op(i, n, i === CJ.guru)).join("")}</select>`;
  njLukis("cjJ", `${njKp("nota", t("cjJ"), t("cjK"))}<section class="bd-kt3"><div class="bd-pl cj-v" role="group" data-gk-isi="#cj-isi" aria-label="${t("cjBtk")}">${[["kelas", "cjKelas"], ["guru", "cjGuru"], ["semua", "cjSmw"]].map(([v, n]) => `<button type="button" aria-pressed="${v === CJ.v}" onclick="CJ.v='${v}';_cjLukis()">${t(n)}</button>`).join("")}</div>
    <div id="cj-isi"><div class="cj-2">${CJ.v === "semua" ? "" : `<div class="field"><label class="form-label" for="cj-p">${t(CJ.v === "kelas" ? "cjPKelas" : "cjPGuru")}</label>${pil}</div>`}<div class="field"><label class="form-label" for="cj-k">${t("cjKertas")}</label><select id="cj-k" class="input" onchange="CJ.kertas=this.value;_cjLukis()">${op("A4", "A4 (21 × 29,7 cm)", CJ.kertas === "A4")}${op("F4", "F4 (21,5 × 33 cm)", CJ.kertas === "F4")}</select></div></div>
    <div class="cj-o">${njCek("cj-w", t("cjWarna"), "", CJ.warna, "CJ.warna=this.checked")}${njCek("cj-t", t("cjTtd"), "", CJ.ttd, "CJ.ttd=this.checked")}</div><p class="cj-j">${brT("cjLbr", _cjLembar().length)}</p></div></section><footer class="nj-kk"><button type="button" class="btn btn-accent" onclick="cjCetak()">${t("cjBuka")}</button></footer>`, false);
}
// Daftar lembar: { judul, sub, rows, isi } atau satu sekolah { hari, kelas }
function _cjLembar() {
  if (CJ.v === "kelas") return (CJ.kelas ? [CJ.kelas] : _jpKelas()).map((k) => ({ judul: _cjKelasNm(k), rows: JADWAL_CACHE.filter((j) => j.kelas?.nama_kelas === k), isi: "guru" }));
  if (CJ.v === "guru") return _cjGuru().filter(([i]) => !CJ.guru || i === CJ.guru).map(([i, n]) => ({ judul: n, rows: JADWAL_CACHE.filter((j) => j.guru_id === i), isi: "kelas" }));
  const K = _jpKelas(), H = _cjHari(JADWAL_CACHE), bag = Math.ceil(K.length / Math.ceil(K.length / 9)), L = [];
  for (let i = 0; i < K.length; i += bag) { const kls = K.slice(i, i + bag), P = [[]]; let n = 0; H.forEach((h) => { const b = new Set(JADWAL_CACHE.filter((j) => j.hari === h && kls.includes(j.kelas?.nama_kelas)).map((j) => _jpJam(j.jam_mulai))).size; if (!b) return; if (n && n + b + 1 > 19) { P.push([]); n = 0; } P[P.length - 1].push({ h, b }); n += b + 1; }); P.forEach((x) => x.length && L.push({ hari: x, kls })); }
  return L;
}
const _cjGaya = (j) => (CJ.warna ? ` style="--h:${_jpRona(j.mapel?.nama_mapel)}"` : "");
const _cjNamaGuru = (j) => _abE(j.guru?.nama ? _namaSingkatTopbar(j.guru.nama) : j.guru_asal || "");
// Tabel sepekan: baris = jam, kolom = hari. Jam berurutan dengan mapel dan guru yang sama disatukan.
function _cjPekan(l) {
  const H = _cjHari(l.rows), W = [...new Set(l.rows.map((j) => _jpJam(j.jam_mulai)))].sort(), akhir = W.map((w, i) => { const s = l.rows.filter((j) => _jpJam(j.jam_mulai) === w).map((j) => _jpJam(j.jam_selesai)).sort()[0]; return W[i + 1] && s > W[i + 1] ? W[i + 1] : s; }), sel = [];
  H.forEach((h, c) => { const Z = []; l.rows.filter((j) => j.hari === h).sort(_jpUrut).forEach((j) => { const a = W.indexOf(_jpJam(j.jam_mulai)), b = Math.max(a + 1, W.filter((w) => w < _jpJam(j.jam_selesai)).length), sama = Z.find((z) => z.b === a && z.L.length === 1 && akhir[a - 1] === W[a] && z.L[0].mapel_id === j.mapel_id && z.L[0].guru_id === j.guru_id && z.L[0].kelas_id === j.kelas_id && _cjTanda(z.L[0]) === _cjTanda(j)), iris = Z.find((z) => a < z.b && b > z.a); if (sama && !iris) sama.b = b; else if (iris) { iris.L.push(j); iris.a = Math.min(iris.a, a); iris.b = Math.max(iris.b, b); } else Z.push({ a, b, L: [j] }); }); Z.forEach((z) => sel.push({ ...z, c })); });
  // baris istirahat: jeda 10–60 menit yang di seluruh sekolah memang tidak ada pelajaran (bukan sekadar jam kosong kelas atau guru ini)
  const baris = [], letak = []; W.forEach((w, i) => { letak[i] = baris.length + 2; baris.push("minmax(0,1fr)"); const jd = W[i + 1] ? _cjMenit(W[i + 1]) - _cjMenit(akhir[i]) : 0; if (jd >= 10 && jd <= 60 && !JADWAL_CACHE.some((j) => _jpJam(j.jam_mulai) < W[i + 1] && _jpJam(j.jam_selesai) > akhir[i])) { baris.push("5.4mm"); letak["r" + i] = baris.length + 1; } });
  const gab = (L) => { const M = {}; L.forEach((j) => { const k = [j.mapel_id, j.guru_id, _cjTanda(j)].join("|"); (M[k] = M[k] || { j, K: [] }).K.push(j.kelas?.nama_kelas); }); return Object.values(M); };
  return `<div class="tb" style="grid-template-columns:23mm repeat(${H.length},minmax(0,1fr));grid-template-rows:8.5mm ${baris.join(" ")}"><b class="th">Jam</b>${H.map((h) => `<b class="th">${h}</b>`).join("")}${W.map((w, i) => `<span class="jm" style="grid-area:${letak[i]}/1"><b>${_abPukul(w)}</b>${_abPukul(akhir[i])}</span>${letak["r" + i] ? `<span class="ist" style="grid-area:${letak["r" + i]}/1/auto/-1">Istirahat ${_abPukul(akhir[i])}–${_abPukul(W[i + 1])}</span>` : ""}${H.map((h, c) => (sel.some((z) => z.c === c && z.a <= i && z.b > i) ? "" : `<i class="ks" style="grid-area:${letak[i]}/${c + 2}"></i>`)).join("")}`).join("")}
    ${sel.map((z) => `<div class="sl" style="grid-area:${letak[z.a]}/${z.c + 2}/${letak[z.b - 1] + 1}/${z.c + 3}">${gab(z.L).map(({ j, K }) => `<div class="pl"${_cjGaya(j)}><b>${_abE(j.mapel?.nama_mapel || "-")}</b><span>${l.isi === "guru" ? _cjNamaGuru(j) : [...new Set(K)].sort((a, b) => _jpAngka(a) - _jpAngka(b)).map((k) => _abE(_cjKelasNm(k))).join(", ")}</span>${_cjTanda(j) ? `<em>${_cjTanda(j)}</em>` : ""}</div>`).join("")}</div>`).join("")}</div>`;
}
// Satu sekolah: baris = hari dan jam, kolom = kelas
function _cjSekolah(l) {
  const n = l.kls.length; let r = 1, isi = "", baris = [];
  l.hari.forEach(({ h }) => {
    const R = JADWAL_CACHE.filter((j) => j.hari === h && l.kls.includes(j.kelas?.nama_kelas)), W = [...new Set(R.map((j) => _jpJam(j.jam_mulai)))].sort(); baris.push("6.6mm"); isi += `<b class="th" style="grid-area:${r}/1">${h}</b>${l.kls.map((k, c) => `<b class="th" style="grid-area:${r}/${c + 2}">${_abE(_cjKelasNm(k))}</b>`).join("")}`; r++;
    const isiW = W.map((w, i) => ({ w, s: [...R.filter((j) => _jpJam(j.jam_mulai) === w).map((j) => _jpJam(j.jam_selesai)), ...(W[i + 1] ? [W[i + 1]] : [])].sort()[0] }));
    isiW.forEach(({ w, s }) => { baris.push("minmax(0,1fr)"); isi += `<span class="jm" style="grid-area:${r}/1"><b>${_abPukul(w)}</b>–${_abPukul(s)}</span>` + l.kls.map((k, c) => { const L = R.filter((j) => j.kelas.nama_kelas === k && _jpJam(j.jam_mulai) <= w && _jpJam(j.jam_selesai) > w); return L.length ? `<div class="sl" style="grid-area:${r}/${c + 2}">${L.map((j) => `<div class="pl"${_cjGaya(j)}><b>${_abE(j.mapel?.nama_mapel || "-")}</b><span>${_cjNamaGuru(j)}</span>${_cjTanda(j) ? `<em>${_cjTanda(j)}</em>` : ""}</div>`).join("")}</div>` : `<i class="ks" style="grid-area:${r}/${c + 2}"></i>`; }).join(""); r++; });
  });
  return `<div class="tb sk" style="grid-template-columns:20mm repeat(${n},minmax(0,1fr));grid-template-rows:${baris.join(" ")}">${isi}</div>`;
}
async function _cjKepala() { // Kepala PKBM dari jabatan
  try { const a = (await supaSemua.from("jabatan_master").select("id").eq("kode", "kepala_pkbm")).data || [], g = a.length ? (await supaSemua.from("guru_jabatan").select("guru_id,is_utama").in("jabatan_id", a.map((x) => x.id))).data || [] : []; g.sort((x, y) => !!y.is_utama - !!x.is_utama); if (!g.length) return ""; const n = (await supaSemua.from("guru").select("id,nama").in("id", g.map((x) => x.guru_id))).data || []; return (g.map((x) => n.find((y) => y.id === x.guru_id)).find(Boolean) || {}).nama || ""; } catch (e) { console.warn("Kepala PKBM:", e); return ""; }
}
function _cjHtml(kepala) {
  const [w, h] = CJ_KERTAS[CJ.kertas], D = _warnaDok(), K = _dkpKop(), s = semesterAktifSekarang(), jenjang = (RG.daftar.find((x) => x.id === STATE.ruang) || {}).nama || "", L = _cjLembar(), tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date());
  const lbr = L.map((l, i) => { const jp = l.rows ? new Set(l.rows.map((j) => j.hari + j.jam_mulai)).size : 0; return `<section class="lb"><div class="kop"><img src="assets/logo-pkbm-256.png" alt=""><div><small>Pusat Kegiatan Belajar Masyarakat</small><strong>${_abE(K.lembaga)}</strong><small>${_abE(K.izin)} · NPSN: ${_abE(K.npsn)}<br>${_abE(K.alamat)}</small></div></div>
    <div class="jd"><h1>${l.hari ? "Jadwal Pelajaran" : l.isi === "guru" ? "Jadwal Pelajaran " + _abE(l.judul) : "Jadwal Mengajar"}</h1>${l.isi === "kelas" ? `<h2>${_abE(l.judul)}</h2>` : ""}<p>${_abE(jenjang)} · Semester ${_abE(s.semester)} · Tahun Ajaran ${_abE(s.ta)}${l.isi === "kelas" ? ` · ${jp} kali mengajar sepekan` : ""}</p></div>${l.hari ? _cjSekolah(l) : _cjPekan(l)}
    ${CJ.ttd && (!l.hari || i === L.length - 1) ? `<div class="ttd"><div>Barabai, ${tgl}<br>Kepala PKBM<i></i><b>${_abE(kepala) || "&nbsp;"}</b></div></div>` : ""}</section>`; }).join("");
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><base href="${_abE(document.baseURI.replace(/[^/]*$/, ""))}"><title>${_abE(`Jadwal ${CJ.v === "kelas" ? (CJ.kelas ? _cjKelasNm(CJ.kelas) : "Semua Kelas") : CJ.v === "guru" ? (CJ.guru ? L[0]?.judul : "Semua Guru") : "Satu Sekolah"} ${s.semester} ${s.ta}`.replace(/\//g, "-"))}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"><style>
@page{size:${w}mm ${h}mm;margin:0}*{box-sizing:border-box}html{background:#e4e8ee}body{margin:0;font:9pt/1.4 "Plus Jakarta Sans",Calibri,"Segoe UI",Arial,sans-serif;color:#1c2433;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.lb{display:flex;flex-direction:column;width:${w}mm;height:${h - 0.1}mm;margin:16px auto;padding:9mm 12mm 8mm;background:#fff;box-shadow:0 2px 14px rgba(20,30,50,.16);overflow:hidden}
.kop{display:flex;align-items:center;gap:5mm;padding-bottom:2.6mm;border-bottom:3pt double ${D.tua}}.kop img{width:17mm;height:17mm;object-fit:contain}.kop>div{flex:1;text-align:center;padding-inline-end:22mm}.kop small{display:block;font-size:7.8pt;line-height:1.45;color:#4b5568}.kop strong{display:block;font-size:16pt;line-height:1.2;letter-spacing:.8pt;color:${D.tua}}
.jd{text-align:center;padding:3mm 0 2.8mm}.jd h1{margin:0;font-size:15pt;line-height:1.2;font-weight:800;color:#1c2433}.jd h2{margin:.6mm 0 0;font-size:12pt;font-weight:700;color:${D.utama}}.jd p{margin:.6mm 0 0;font-size:8.8pt;color:#4b5568}
.tb{flex:1;min-height:0;display:grid;border:.8pt solid ${D.tua}}.th{display:grid;place-items:center;font-size:9.5pt;font-weight:700;color:#fff;background:${D.tua};border-inline-start:.5pt solid rgba(255,255,255,.35)}.jm{display:grid;align-content:center;justify-items:center;font-size:8.4pt;line-height:1.35;font-variant-numeric:tabular-nums;color:#4b5568;background:${D.lembut};border-top:.5pt solid #c6cedb}.jm b{font-size:9.6pt;color:#1c2433}
.ks,.sl{border-top:.5pt solid #c6cedb;border-inline-start:.5pt solid #c6cedb}.sl{display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden}.pl{--f:1;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding:.5mm 2.2mm;overflow:hidden;overflow-wrap:anywhere;line-height:1.25;background:hsl(var(--h) 65% 95%);border-inline-start:1.1mm solid hsl(var(--h) 52% 52%)}.pl:not([style*="--h"]){background:none;border:0}.pl+.pl{border-top:.5pt dashed #aeb8c8}
.pl b{font-size:calc(9.8pt*var(--f));font-weight:700}.pl span{font-size:calc(8.2pt*var(--f));color:#3c4659}.pl em{font-style:normal;font-size:calc(7.4pt*var(--f));font-weight:600;color:${D.utama}}.ist{display:grid;place-items:center;font-size:8pt;font-weight:600;letter-spacing:.6pt;color:#6a5a2c;background:#fbf5e4;border-top:.5pt solid #c6cedb}
.sk .th{font-size:8.6pt}.sk .jm{display:flex;align-items:center;justify-content:center;font-size:7.4pt}.sk .jm b{font-size:7.4pt}.sk .pl{padding:.2mm 1.4mm;line-height:1.18;border-inline-start-width:.8mm}.sk .pl b{font-size:calc(7.6pt*var(--f))}.sk .pl span{font-size:calc(6.8pt*var(--f))}.sk .pl em{font-size:calc(6.2pt*var(--f))}
.ttd{display:flex;justify-content:flex-end;padding-top:3.2mm;font-size:9pt}.ttd>div{min-width:62mm;text-align:center;white-space:nowrap}.ttd i{display:block;height:14mm}.ttd b{font-weight:700}
@media print{html{background:none}.lb{margin:0;box-shadow:none;break-after:page}.lb:last-of-type{break-after:auto}}</style></head><body>${lbr}</body></html>`;
}
// Tulisan yang tidak muat di kotaknya dikecilkan sedikit demi sedikit
function _cjPas(doc) { doc.querySelectorAll(".pl").forEach((p) => { for (let f = 1; f > 0.6 && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1); ) p.style.setProperty("--f", (f -= 0.05)); }); }
async function cjCetak() {
  const w = window.open("", "_blank"); if (!w) return void toast(t("cjPop"), "err");
  try { await _cjIsi(w); } catch (e) { console.error(e); if (!w.closed) w.close(); toast(brT("cjGagal", e.message || e), "err"); }
}
async function _cjIsi(w) {
  const kepala = CJ.ttd ? await _cjKepala() : ""; if (w.closed) return; w.document.open(); w.document.write(_cjHtml(kepala)); w.document.close();
  await Promise.race([Promise.all([400, 600, 700, 800].map((b) => w.document.fonts.load(`${b} 12px "Plus Jakarta Sans"`))), new Promise((r) => setTimeout(r, 3000))]).catch(() => {}); if (!w.closed) _cjPas(w.document);
}
