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
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="kt-salin" onclick="ksCetakStruktur()">🖨️ Cetak Struktur</button><button class="kt-salin" onclick="ksAturTtd()">✍️ Tanda Tangan &amp; Stempel</button></div>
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
    ${_ksDiKantor() ? `<button class="kt-salin" onclick="kmDirektori('struktur')">‹ Kembali</button>` : ""}</div>`);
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
// Cetak memakai lembar resmi Pengelola › Struktur Organisasi (struktur-pkbm.js), satu bentuk cetakan untuk semua.
function ksCetakStruktur() { if (typeof spbCetak === "function") return spbCetak(); toast("Buka Pengelola › Struktur Organisasi untuk mencetak", "info"); }
const _ksDiKantor = () => !!document.getElementById("kt-panel") && STATE.currentPage !== "pg-struktur";
function _ksTampil(h) { if (_ksDiKantor()) _ktPanel(h); else openModal(`<div class="ks-modal">${h}</div>`); }
function _ksSegarkanCetak() { if (typeof SPB !== "undefined") SPB.ttd = undefined; }
// ── atur tanda tangan (Kepala PKBM sendiri) & cap stempel (pengelola Kantor) ──
async function ksAturTtd() {
  const { ttd, cap, namaKep } = await _ksAmbilTtd(), boleh = _ksSayaKepala();
  _ksTampil(`<div class="km-info"><small>STRUKTUR ORGANISASI</small><h3>Tanda Tangan &amp; Stempel</h3>
    <p><b>Tanda Tangan ${_ktE(namaKep || "Kepala PKBM")}</b></p>
    ${ttd ? `<div style="background:#fff;border-radius:10px;padding:8px;text-align:center"><img src="${ttd.img}" style="max-height:70px;max-width:100%"></div>` : `<p class="kt-ket">Belum ada tanda tangan.</p>`}
    ${boleh ? `<p class="kt-ket">Tanda tangan di kotak ini dengan jari atau mouse:</p><canvas id="ks-ttd" width="600" height="220" style="width:100%;background:#fff;border:1.5px dashed #94a3b8;border-radius:10px;touch-action:none"></canvas>
      <div style="display:flex;gap:8px;margin-top:6px"><button class="kt-salin" onclick="_ksTtdBersih()">Ulangi</button><button class="kt-salin" onclick="_ksTtdSimpan()">Simpan Tanda Tangan</button></div>`
      : `<p class="kt-ket">Hanya ${_ktE(namaKep || "Kepala PKBM")} sendiri yang bisa menggambar tanda tangan ini (masuk dengan akunnya).</p>`}
    <p style="margin-top:14px"><b>Cap Stempel</b></p>
    ${cap ? `<div style="background:#fff;border-radius:10px;padding:8px;text-align:center"><img src="${cap.img}" style="max-height:90px"></div>` : `<p class="kt-ket">Belum ada cap stempel.</p>`}
    ${KT.pemilik || boleh || (typeof isAdmin === "function" && isAdmin()) ? `<label class="kt-salin" style="display:inline-block;margin-top:6px;cursor:pointer">Unggah Foto Cap Stempel<input type="file" accept="image/*" hidden onchange="_ksCapUnggah(this)"></label><p class="kt-ket">Latar putih dibuang otomatis.</p>` : ""}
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
  try { await _ktSimpan(KS_TTD, { kepala: { img: o.toDataURL("image/png"), nama: STATE.guruNama || "", t: new Date().toISOString(), oleh: STATE.guruId } }); toast("Tanda tangan tersimpan", "ok"); _ksSegarkanCetak(); ksAturTtd(); }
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
    toast("Cap stempel tersimpan", "ok"); _ksSegarkanCetak(); ksAturTtd();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
