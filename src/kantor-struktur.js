// ============================================================
//  STRUKTUR ORGANISASI yang bisa diubah sendiri (Direktori → Struktur)
//  • Bagan pohon: tiap kotak = jabatan + nama petugasnya.
//  • Ubah atasan: TEKAN LAMA sebuah kotak (±0,5 detik) → kotak terangkat → lepaskan di atas kotak atasannya
//    (atau di "Jadikan Paling Atas"). Cara lain: ketuk ✎ lalu pilih atasan dari daftar.
//  • Tersimpan di pengaturan Kantor (bosp:kantor:atur → struktur.induk), berlaku untuk semua yang melihat.
// ============================================================
const KS_BAWAAN = { yayasan: null, kepala: "yayasan", sekretaris: "kepala", bendahara: "kepala", dapodik: "kepala", "peny-A": "kepala", "peny-Pa": "kepala", "peny-Pi": "kepala", "admin-A": "peny-A", "admin-Pa": "peny-Pa", "admin-Pi": "peny-Pi", it: "kepala", desain: "kepala" };
const KS = { seret: null, timer: null };
function ksInduk() {
  const simpan = ((KT.atur || {}).struktur || {}).induk || {};
  const kode = (typeof KT_PERAN !== "undefined" ? KT_PERAN.map((p) => p.kode) : Object.keys(KS_BAWAAN));
  const hasil = {}; kode.forEach((k) => { hasil[k] = k in simpan ? simpan[k] : (k in KS_BAWAAN ? KS_BAWAAN[k] : "kepala"); });
  Object.keys(hasil).forEach((k) => { if (hasil[k] && !(hasil[k] in hasil)) hasil[k] = null; }); // atasan tidak dikenal → paling atas
  return hasil;
}
const _ksTurunan = (induk, k) => { const t = new Set(); const cari = (x) => Object.keys(induk).forEach((y) => { if (induk[y] === x && !t.has(y)) { t.add(y); cari(y); } }); cari(k); return t; };
function _ksKartu(k, induk) {
  const p = _ktPeran(k), o = (KT.peran[k] || []).map((id) => KT.staf.find((s) => s.id === id)).filter(Boolean), ubah = KT.pemilik;
  return `<div class="ks-k" data-ks="${k}" style="--w:${p.warna}"><div class="ks-k-isi"><small>${p.ikon} ${_ktE(p.nama)}</small>${o.length ? o.map((s) => `<b onclick="event.stopPropagation();ktKartu('${s.id}')">${_ktE(s.nama.replace(/,.*$/, ""))}</b>`).join("") : "<i>belum ditetapkan</i>"}</div>${ubah ? `<button class="ks-ubah" onclick="event.stopPropagation();ksPilihAtasan('${k}')" title="Ubah atasan">✎</button>` : ""}</div>`;
}
function _ksPohon(induk, akar) {
  const anak = (x) => Object.keys(induk).filter((k) => induk[k] === x);
  const cabang = (k) => { const a = anak(k); return `<li>${_ksKartu(k, induk)}${a.length ? `<ul>${a.map(cabang).join("")}</ul>` : ""}</li>`; };
  return `<ul class="ks-pohon">${akar.map(cabang).join("")}</ul>`;
}
function ksHtml() {
  const induk = ksInduk(), akar = Object.keys(induk).filter((k) => !induk[k]);
  return `${KT.pemilik ? `<p class="kt-ket ks-ket">✋ <b>Tekan lama</b> sebuah kotak lalu lepaskan di atas <b>kotak atasannya</b>. Atau ketuk ✎.</p><div class="ks-puncak" data-ks="__puncak">⬆ Jadikan Paling Atas</div>` : ""}
    <div class="ks-wadah" id="ks-wadah">${_ksPohon(induk, akar)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="kt-salin" onclick="ksCetak()">🖨️ Cetak Struktur</button><button class="kt-salin" onclick="ksAturTtd()">✍️ Tanda Tangan &amp; Stempel</button></div>
    ${KT.pemilik ? `<button class="kt-salin" onclick="ksBawaan()">↺ Kembalikan Susunan Bawaan</button>` : ""}`;
}
async function ksSimpan(induk) {
  KT.atur = KT.atur || {}; KT.atur.struktur = { induk, t: Date.now() };
  try { await _ktSimpan(KT_ATUR, { struktur: KT.atur.struktur }); toast("Struktur organisasi tersimpan", "ok"); }
  catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  kmDirektori("struktur");
}
async function ksSetAtasan(k, atasan) {
  if (!KT.pemilik) return; const induk = ksInduk();
  if (atasan === k) return; if (atasan && _ksTurunan(induk, k).has(atasan)) { toast("Tidak bisa: atasan baru adalah bawahan jabatan ini", "warn"); return; }
  induk[k] = atasan || null; await ksSimpan(induk);
}
function ksPilihAtasan(k) {
  const induk = ksInduk(), tak = _ksTurunan(induk, k); tak.add(k);
  const opsi = Object.keys(induk).filter((x) => !tak.has(x));
  _ktPanel(`<div class="km-info"><small>UBAH ATASAN</small><h3>${_ktE(_ktPeran(k).nama)}</h3><p>Pilih atasan langsung jabatan ini:</p>
    <div class="km-orang"><button onclick="ksSetAtasan('${k}',null)"><span><b>⬆ Paling Atas</b><small>tidak punya atasan</small></span></button>
    ${opsi.map((x) => `<button class="${induk[k] === x ? "ks-dipilih" : ""}" onclick="ksSetAtasan('${k}','${x}')"><span><b>${_ktPeran(x).ikon} ${_ktE(_ktPeran(x).nama)}</b><small>${_ktE((KT.peran[x] || []).map((id) => (KT.staf.find((s) => s.id === id) || {}).nama || "").filter(Boolean).join(", ") || "belum ditetapkan")}</small></span></button>`).join("")}</div>
    <button class="kt-salin" onclick="kmDirektori('struktur')">‹ Kembali</button></div>`);
}
async function ksBawaan() { if (!KT.pemilik || !(await konfirmasiTema("Kembalikan susunan struktur ke bawaan?"))) return; await ksSimpan({ ...KS_BAWAAN }); }

// ── tekan lama & seret ──
function _ksMulai(e) {
  if (!KT.pemilik) return; const kotak = e.target.closest && e.target.closest(".ks-k"); if (!kotak || e.target.closest(".ks-ubah")) return;
  if (e.type === "mousedown" && e.button !== 0) return;
  const t = e.touches ? e.touches[0] : e; KS.x0 = t.clientX; KS.y0 = t.clientY; KS.calon = kotak;
  clearTimeout(KS.timer); KS.timer = setTimeout(() => _ksAngkat(t.clientX, t.clientY), 480);
}
function _ksAngkat(x, y) {
  const k = KS.calon; if (!k) return; KS.seret = k.dataset.ks;
  try { navigator.vibrate && navigator.vibrate(25); } catch (e) {}
  const h = document.createElement("div"); h.className = "ks-hantu"; h.innerHTML = k.querySelector(".ks-k-isi").innerHTML; h.style.setProperty("--w", k.style.getPropertyValue("--w")); document.body.appendChild(h); KS.hantu = h;
  k.classList.add("ks-asal"); document.body.classList.add("ks-menyeret"); _ksGeserHantu(x, y);
  const tak = _ksTurunan(ksInduk(), KS.seret); document.querySelectorAll(".ks-k").forEach((c) => { if (!tak.has(c.dataset.ks) && c.dataset.ks !== KS.seret) c.classList.add("ks-boleh"); });
}
function _ksGeserHantu(x, y) { if (KS.hantu) { KS.hantu.style.left = x + "px"; KS.hantu.style.top = y + "px"; } }
function _ksGerak(e) {
  if (!KS.calon) return; const t = e.touches ? e.touches[0] : e;
  if (!KS.seret) { if (Math.hypot(t.clientX - KS.x0, t.clientY - KS.y0) > 10) _ksBatal(); return; }
  if (e.cancelable) e.preventDefault(); _ksGeserHantu(t.clientX, t.clientY);
  const di = document.elementFromPoint(t.clientX, t.clientY), tg = di && di.closest("[data-ks]");
  document.querySelectorAll(".ks-atas").forEach((c) => c !== tg && c.classList.remove("ks-atas")); if (tg && (tg.classList.contains("ks-boleh") || tg.dataset.ks === "__puncak")) { tg.classList.add("ks-atas"); KS.target = tg.dataset.ks; } else KS.target = null;
  const w = document.getElementById("kt-panel"); if (w) { const r = w.getBoundingClientRect(); if (t.clientY < r.top + 50) w.scrollTop -= 10; else if (t.clientY > r.bottom - 50) w.scrollTop += 10; }
}
function _ksBatal() { clearTimeout(KS.timer); if (KS.hantu) KS.hantu.remove(); document.querySelectorAll(".ks-asal,.ks-boleh,.ks-atas").forEach((c) => c.classList.remove("ks-asal", "ks-boleh", "ks-atas")); document.body.classList.remove("ks-menyeret"); KS.calon = KS.seret = KS.hantu = KS.target = null; }
function _ksLepas(e) {
  if (!KS.calon) return; const k = KS.seret, tg = KS.target; if (KS.seret && e.cancelable) e.preventDefault(); _ksBatal();
  if (k && tg) ksSetAtasan(k, tg === "__puncak" ? null : tg);
}
document.addEventListener("mousedown", _ksMulai); document.addEventListener("touchstart", _ksMulai, { passive: true });
document.addEventListener("mousemove", _ksGerak); document.addEventListener("touchmove", _ksGerak, { passive: false });
document.addEventListener("mouseup", _ksLepas); document.addEventListener("touchend", _ksLepas, { passive: false }); document.addEventListener("touchcancel", _ksBatal);

// pasang ke Direktori
(function () {
  if (typeof kmDirektori !== "function") return;
  const a = kmDirektori;
  kmDirektori = function (tab = "struktur") {
    a.call(this, tab);
    if (tab !== "struktur") return;
    const p = document.getElementById("kt-panel"), org = p && p.querySelector(".km-org");
    if (org) org.outerHTML = ksHtml();
  };
})();

// ============================================================
//  CETAK STRUKTUR ORGANISASI (kop PKBM + bagan + tanda tangan & stempel Kepala PKBM)
//  • Hanya jabatan resmi (Tim IT & Desain tidak ikut). Susunan atasan mengikuti bagan di atas.
//  • Tanda tangan & stempel: kv "bosp:kantor:ttd" (ruang "*") { kepala:{img,nama,t,oleh}, cap:{img,t,oleh} }.
//    Tanda tangan hanya bisa digambar oleh Kepala PKBM sendiri. Bila belum ada, memakai tanda tangan
//    "ttd:kepala_sekolah" (Jadwal Ujian) asalkan namanya sama dengan Kepala PKBM, dan cap "ttd:stempel".
// ============================================================
const KS_TTD = "bosp:kantor:ttd";
const KS_RESMI = ["yayasan", "kepala", "sekretaris", "bendahara", "dapodik", "peny-A", "peny-Pa", "peny-Pi", "admin-A", "admin-Pa", "admin-Pi"];
const KS_LABEL_CETAK = { dapodik: "Operator Dapodik", bendahara: "Bendahara & Admin ARKAS" };
const _ksOrang = (k) => (KT.peran[k] || []).map((id) => KT.staf.find((s) => s.id === id)).filter(Boolean);
const _ksSayaKepala = () => !!STATE.guruId && (KT.peran.kepala || []).includes(STATE.guruId);
async function _ksAmbilTtd() {
  let d = {}; try { d = (await _ktAmbil(KS_TTD)) || {}; } catch (e) {}
  const kepala = _ksOrang("kepala")[0], namaKep = kepala ? kepala.nama : "";
  let ttd = d.kepala && d.kepala.img ? d.kepala : null, cap = d.cap && d.cap.img ? d.cap : null;
  if ((!ttd || !cap) && typeof _kvAmbil === "function") {
    const [t2, c2] = await Promise.all([ttd ? null : _kvAmbil("ttd:kepala_sekolah", null).catch(() => null), cap ? null : _kvAmbil("ttd:stempel", null).catch(() => null)]);
    const depan = (s) => String(s || "").split(",")[0].trim().toLowerCase();
    if (!ttd && t2 && t2.img && namaKep && depan(t2.nama) === depan(namaKep)) ttd = t2; // hanya bila memang tanda tangan Kepala PKBM
    if (!cap && c2 && c2.img) cap = c2;
  }
  return { ttd, cap, namaKep };
}
async function ksCetak() {
  const induk = ksInduk(), resmi = new Set(KS_RESMI.filter((k) => k in induk));
  // atasan yang bukan jabatan resmi dilompati ke atasan resmi terdekat
  const atasan = (k) => { let a = induk[k], n = 0; while (a && !resmi.has(a) && n++ < 20) a = induk[a]; return a && resmi.has(a) ? a : null; };
  const anak = (x) => [...resmi].filter((k) => atasan(k) === x).sort((a, b) => KS_RESMI.indexOf(a) - KS_RESMI.indexOf(b));
  const e = _ktE;
  const kotak = (k, utama) => { const p = _ktPeran(k), o = _ksOrang(k);
    return `<div class="k ${utama ? "u" : ""}"><div class="j">${e(KS_LABEL_CETAK[k] || p.nama)}</div><div class="n">${o.length ? o.map((s) => e(s.nama)).join("<br>") : "&nbsp;"}</div></div>`; };
  const cabang = (k, lv) => { const a = anak(k); return `<li>${kotak(k, lv < 2)}${a.length ? `<ul>${a.map((x) => cabang(x, lv + 1)).join("")}</ul>` : ""}</li>`; };
  const akar = [...resmi].filter((k) => !atasan(k));
  const { ttd, cap, namaKep } = await _ksAmbilTtd();
  const p = STATE.pengaturan || {}, logo = p.logo_kiri_url || p.logo_kanan_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  const K = typeof KOPAM_BAWAAN !== "undefined" ? KOPAM_BAWAAN : { lembaga: "PKBM AL UMM BARABAI", izin: "", npsn: "", alamat: "", alamat2: "" };
  const kini = new Date(), th = kini.getMonth() >= 6 ? kini.getFullYear() : kini.getFullYear() - 1;
  const tgl = kini.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Struktur Organisasi ${e(K.lembaga)}</title><style>
    @page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Times New Roman",serif;color:#1F2328;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .hal{width:297mm;height:209mm;padding:9mm 12mm 8mm;display:flex;flex-direction:column;overflow:hidden}
    .kop{display:flex;align-items:center;gap:6mm;border-bottom:3px double #111;padding-bottom:2.5mm}.kop img{width:24mm;height:24mm;object-fit:contain}.kop .t{flex:1;text-align:center}
    .kop .l{font-size:20pt;font-weight:700;letter-spacing:.02em}.kop .s{font-size:10.5pt;line-height:1.35}
    h1{text-align:center;font-size:16pt;letter-spacing:.12em;margin:5mm 0 0}.th{text-align:center;font-size:11.5pt;margin:1mm 0 3mm}
    .bagan{flex:1;display:flex;justify-content:center;align-items:flex-start}
    ul{list-style:none;margin:0;padding:5mm 0 0;display:flex;justify-content:center;position:relative}
    li{position:relative;padding:5mm 1.6mm 0;display:flex;flex-direction:column;align-items:center}
    .bagan>ul{padding-top:0}.bagan>ul>li{padding-top:0}
    li::before,li::after{content:"";position:absolute;top:0;width:50%;height:5mm;border-top:1.2px solid #8B4A0B}
    li::before{right:50%}li::after{left:50%;border-left:1.2px solid #8B4A0B}
    li:first-child::before,li:last-child::after{border-top:0}li:only-child::before,li:only-child::after{display:none}li:only-child{padding-top:5mm}
    li:last-child::before{border-right:1.2px solid #8B4A0B}li:first-child::after{border-radius:0}
    .bagan>ul>li::before,.bagan>ul>li::after{display:none}
    ul ul::before{content:"";position:absolute;top:0;left:50%;height:5mm;border-left:1.2px solid #8B4A0B}
    .k{border:1.3px solid #8B4A0B;border-radius:6px;background:#fff;min-width:38mm;max-width:52mm;text-align:center;overflow:hidden}
    .k .j{background:#FDF0C4;color:#8B4A0B;font-weight:700;font-size:10pt;padding:1.4mm 2mm;border-bottom:1px solid #8B4A0B;line-height:1.2}
    .k .n{font-size:10pt;padding:1.6mm 2mm;line-height:1.25}
    .k.u{min-width:62mm;max-width:80mm}.k.u .j{background:#8B4A0B;color:#fff;font-size:11.5pt}.k.u .n{font-weight:700;font-size:11.5pt}
    .ttd{align-self:flex-end;width:78mm;text-align:center;font-size:11pt;margin-top:2mm}
    .ttd .ruang{position:relative;height:24mm}.ttd .ruang img{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
    .ttd .gbr{max-height:20mm;max-width:52mm;z-index:2}.ttd .cap{height:27mm;opacity:.85;left:30%!important;z-index:1}
    .ttd .nm{font-weight:700;text-decoration:underline}
    @media screen{body{background:#e9ece9}.hal{background:#fff;margin:10px auto;box-shadow:0 2px 12px rgba(0,0,0,.15)}}
  </style></head><body><div class="hal">
    <div class="kop">${logo ? `<img src="${e(logo)}" alt="">` : "<div style=\"width:24mm\"></div>"}<div class="t"><div class="l">${e(K.lembaga)}</div>
      <div class="s">${e(K.izin)}${K.npsn ? ` &nbsp;·&nbsp; NPSN : ${e(K.npsn)}` : ""}</div><div class="s">${e(K.alamat)}</div><div class="s">${e(K.alamat2)}</div></div><div style="width:24mm"></div></div>
    <h1>STRUKTUR ORGANISASI ${e(K.lembaga)}</h1><div class="th">Tahun Pelajaran ${th}/${th + 1}</div>
    <div class="bagan"><ul>${akar.map((k) => cabang(k, 0)).join("")}</ul></div>
    <div class="ttd">Barabai, ${e(tgl)}<br>Kepala ${e(K.lembaga)},<div class="ruang">${cap ? `<img class="cap" src="${cap.img}" alt="">` : ""}${ttd ? `<img class="gbr" src="${ttd.img}" alt="">` : ""}</div><div class="nm">${e(namaKep || " ")}</div></div>
  </div><script>window.onload=()=>setTimeout(()=>print(),400)<\/script></body></html>`;
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela baru (pop-up) untuk mencetak", "warn"); return; }
  w.document.open(); w.document.write(html); w.document.close();
  if (!ttd || !cap) toast(!ttd ? "Tanda tangan Kepala PKBM belum ada — atur lewat tombol Tanda Tangan & Stempel" : "Cap stempel belum ada — atur lewat tombol Tanda Tangan & Stempel", "info");
}
// ── atur tanda tangan (Kepala PKBM sendiri) & cap stempel (pengelola Kantor) ──
async function ksAturTtd() {
  const { ttd, cap, namaKep } = await _ksAmbilTtd(), boleh = _ksSayaKepala();
  _ktPanel(`<div class="km-info"><small>STRUKTUR ORGANISASI</small><h3>Tanda Tangan &amp; Stempel</h3>
    <p><b>Tanda Tangan ${_ktE(namaKep || "Kepala PKBM")}</b></p>
    ${ttd ? `<div style="background:#fff;border-radius:10px;padding:8px;text-align:center"><img src="${ttd.img}" style="max-height:70px;max-width:100%"></div>` : `<p class="kt-ket">Belum ada tanda tangan.</p>`}
    ${boleh ? `<p class="kt-ket">Tanda tangan di kotak ini dengan jari atau mouse:</p><canvas id="ks-ttd" width="600" height="220" style="width:100%;background:#fff;border:1.5px dashed #94a3b8;border-radius:10px;touch-action:none"></canvas>
      <div style="display:flex;gap:8px;margin-top:6px"><button class="kt-salin" onclick="_ksTtdBersih()">Ulangi</button><button class="kt-salin" onclick="_ksTtdSimpan()">Simpan Tanda Tangan</button></div>`
      : `<p class="kt-ket">Hanya ${_ktE(namaKep || "Kepala PKBM")} sendiri yang bisa menggambar tanda tangan ini (masuk dengan akunnya).</p>`}
    <p style="margin-top:14px"><b>Cap Stempel</b></p>
    ${cap ? `<div style="background:#fff;border-radius:10px;padding:8px;text-align:center"><img src="${cap.img}" style="max-height:90px"></div>` : `<p class="kt-ket">Belum ada cap stempel.</p>`}
    ${KT.pemilik || boleh ? `<label class="kt-salin" style="display:inline-block;margin-top:6px;cursor:pointer">Unggah Foto Cap Stempel<input type="file" accept="image/*" hidden onchange="_ksCapUnggah(this)"></label><p class="kt-ket">Latar putih dibuang otomatis.</p>` : ""}
    <button class="kt-salin" onclick="kmDirektori('struktur')">‹ Kembali</button></div>`);
  const c = document.getElementById("ks-ttd"); if (!c) return;
  const x = c.getContext("2d"); x.lineWidth = 3.2; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#1B2A41"; KS.tergores = false;
  let aktif = false, akhir = null; const titik = (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) * c.width / r.width, (ev.clientY - r.top) * c.height / r.height]; };
  c.addEventListener("pointerdown", (ev) => { ev.preventDefault(); ev.stopPropagation(); aktif = true; akhir = titik(ev); c.setPointerCapture && c.setPointerCapture(ev.pointerId); });
  c.addEventListener("pointermove", (ev) => { if (!aktif) return; ev.preventDefault(); const q = titik(ev); x.beginPath(); x.moveTo(akhir[0], akhir[1]); x.lineTo(q[0], q[1]); x.stroke(); akhir = q; KS.tergores = true; });
  ["pointerup", "pointercancel", "pointerleave"].forEach((n) => c.addEventListener(n, () => { aktif = false; }));
}
function _ksTtdBersih() { const c = document.getElementById("ks-ttd"); if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height); KS.tergores = false; }
async function _ksTtdSimpan() {
  if (!_ksSayaKepala()) { toast("Hanya Kepala PKBM sendiri", "err"); return; }
  if (!KS.tergores) { toast("Tanda tangan dulu di kotak", "info"); return; }
  const c = document.getElementById("ks-ttd"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3] > 10) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = 8, sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad), w = Math.min(c.width - sx, x1 - x0 + pad * 2), h = Math.min(c.height - sy, y1 - y0 + pad * 2);
  const o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(c, sx, sy, w, h, 0, 0, w, h);
  try { await _ktSimpan(KS_TTD, { kepala: { img: o.toDataURL("image/png"), nama: STATE.guruNama || "", t: new Date().toISOString(), oleh: STATE.guruId } }); toast("Tanda tangan tersimpan", "ok"); ksAturTtd(); }
  catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
}
async function _ksCapUnggah(el) {
  const f = el.files && el.files[0]; el.value = ""; if (!f) return;
  try {
    const url = URL.createObjectURL(f), img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = url; });
    const s = Math.min(1, 700 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
    const data = x.getImageData(0, 0, w, h), d = data.data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < d.length; i += 4) { const t = (d[i] + d[i + 1] + d[i + 2]) / 3, j = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
      d[i + 3] = Math.min(d[i + 3], t > 235 && j < 30 ? 0 : t > 200 && j < 45 ? Math.round((235 - t) / 35 * 255) : 255);
      if (d[i + 3] > 40) { const q = i / 4, px = q % w, py = (q / w) | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
    x.putImageData(data, 0, 0); if (x1 <= x0 || y1 <= y0) throw new Error("Cap tidak terbaca");
    const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext("2d").drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    await _ktSimpan(KS_TTD, { cap: { img: o.toDataURL("image/png"), t: new Date().toISOString(), oleh: STATE.guruId || null } });
    toast("Cap stempel tersimpan", "ok"); ksAturTtd();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
