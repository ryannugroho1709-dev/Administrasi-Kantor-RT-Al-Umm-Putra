// ============================================================
//  KOREKSI PLUS — Ujian Online (menggantikan layar Nilai Uraian lama di ujian.js)
//  • Koreksi uraian tampilan baru: satu santri per layar, urut sesuai daftar kelas (tidak acak),
//    lompat ke nomor soal, waktu pengerjaan rapi, sesudah simpan → santri berikutnya & kembali ke soal 1.
//  • 🧠 Penilaian MAKNA (Gemini, /api/nilai-ai): jawaban yang maknanya sama dengan kunci tetap dibenarkan.
//    Saran lama (pencocokan kata, nilai-uraian.js) tetap tampil sebagai pembanding. Guru tetap memutuskan.
//  • Analisis soal SEMUA jenis (PG, PG kompleks, isian, jodoh, urut, uraian): % nilai sempurna & rata-rata,
//    soal paling berhasil / paling banyak nilai rendah; ketuk soal → rincian soal + jawaban santri.
//  • 🔎 Cek Kunci (admin & pembuat soal): pilihan yang dipilih banyak santri pandai tapi bukan kunci → ditandai;
//    bisa langsung ganti kunci PG lalu hitung ulang nilai.
//  • Kirim ke rapor dengan pengolahan nilai: Asli · Naik ke KKM · Katrol Adil (urutan tetap) — nilai asli tetap dicatat.
// ============================================================
const UK = { ai: {}, aiJalan: {}, pakaiAi: localStorage.getItem("ukAi") !== "0", olah: { cara: "asli", g: 3 } };
const _ukE = (s) => escapeHtml(String(s ?? ""));
const _ukWaktu = (d) => { d = Math.round(Number(d) || 0); if (!d) return ""; const m = Math.floor(d / 60), s = d % 60; return m ? `${m} mnt ${String(s).padStart(2, "0")} dtk` : `${s} dtk`; };
const _ukAv = (n) => { const h = [...String(n)].reduce((q, c) => q + c.charCodeAt(0), 0) % 360, i = String(n).trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(); return `<span class="ukx-av" style="--h:${h}">${_ukE(i)}</span>`; };
const _ukBolehKunci = () => { const b = UJ.rekap?.b; return (typeof isAdmin === "function" && isAdmin()) || (b && typeof _ujBolehKelola === "function" && _ujBolehKelola(b)); };
const _ukFmt = (v) => String(Math.round(Number(v) * 10) / 10).replace(".", ",");

// ── Urutan santri (sesuai daftar kelas) yang sudah mengirim jawaban ──
function _ukAntrean() {
  const { siswa, rows } = UJ.rekap, by = Object.fromEntries(rows.map((r) => [r.siswa_id, r]));
  return siswa.map((s) => by[s.id]).filter((r) => r && r.status !== "mengerjakan");
}
function _ukSoalUraian() {
  const { kunci, b } = UJ.rekap;
  const bgK = ((kunci && kunci.bagian) || []).find((x) => x.jenis === "uraian") || { soal: [], poin: 0 };
  const bgS = (b.soal || []).find((x) => x.jenis === "uraian") || { soal: [] };
  return bgK.soal.map((ks) => ({ ks, poin: Number(ks.poin || bgK.poin || 1), so: bgS.soal.find((x) => x.no === ks.no) || {} }));
}

// ── Layar koreksi ──
ujNilaiUraian = function (jawabanId, keNo) {
  const { rows, siswa } = UJ.rekap;
  const r = rows.find((x) => x.id === jawabanId); if (!r) return;
  UK.id = jawabanId;
  const nama = (siswa.find((x) => x.id === r.siswa_id) || {}).nama || "";
  const antre = _ukAntrean(), pos = antre.findIndex((x) => x.id === r.id), belum = antre.filter((x) => x.status === "dikirim").length;
  const L = _ukSoalUraian();
  const ai = UK.ai[r.id] || {};
  const kartu = L.map(({ ks, poin, so }, i) => {
    const jaw = ((r.jawaban || {}).uraian || {})[ks.no] || "";
    const lama = r.skor_uraian && r.skor_uraian[ks.no] != null ? r.skor_uraian[ks.no] : "";
    const rek = _ujRekaman(jaw), kosong = !rek && !String(jaw).trim();
    const nu = !rek && !kosong && typeof NU !== "undefined" ? NU.nilai(jaw, ks, poin, so.t) : null;
    const waktu = _ukWaktu(((r.jawaban || {}).waktu || {})[ks.no]);
    const nilaiAwal = lama !== "" ? lama : kosong ? 0 : "";
    const cepat = [...new Set([0, poin / 4, poin / 2, (poin * 3) / 4, poin].map((v) => Math.round(v * 2) / 2))];
    return `<div class="ukx-soal" id="ukx-s-${_ukE(ks.no)}" data-no="${_ukE(ks.no)}">
      <div class="ukx-soal-h"><span class="ukx-no">${_ukE(ks.no)}</span><div class="ukx-tanya" dir="auto">${_ukE(so.t || "")}</div></div>
      <div class="ukx-meta"><span class="ukx-chip">Bobot ${_ukFmt(poin)} poin</span>${waktu ? `<span class="ukx-chip waktu" title="Lama santri mengerjakan soal ini">⏱️ <bdi dir="ltr">${waktu}</bdi></span>` : ""}</div>
      <div class="ukx-dua">
        <div class="ukx-kotak jawab"><small>✍️ Jawaban Santri</small>${rek ? `<audio controls preload="none" src="${_ukE(rek)}" style="width:100%;margin-top:4px"></audio>` : kosong ? `<div class="ukx-kosong">(tidak dijawab)</div>` : `<div class="ukx-teks" dir="auto">${_ukE(jaw)}</div>`}</div>
        <div class="ukx-kotak kunci"><small>🔑 Kunci Jawaban</small><div class="ukx-teks" dir="auto">${_ukE(ks.kunci || "-")}</div>${(ks.poin_kunci || []).length ? `<div class="ukx-poin">${ks.poin_kunci.map((p) => `<span dir="auto">${_ukE(p)}</span>`).join("")}</div>` : ""}</div>
      </div>
      <div class="ukx-saran" id="ukx-ai-${_ukE(ks.no)}">${_ukAiHtml(ai[ks.no], poin, kosong || rek)}</div>
      <div class="ukx-skor">
        <div class="ukx-skor-kiri"><b>Skor</b><input type="text" inputmode="decimal" class="ukx-in uj-skor" data-no="${_ukE(ks.no)}" data-max="${poin}" max="${poin}" value="${nilaiAwal}" placeholder="?" oninput="_ukSegarkan()"><span>/ ${_ukFmt(poin)}</span></div>
        <div class="ukx-cepat">${cepat.map((v) => `<button type="button" onclick="_ukIsi(this,${v})">${_ukFmt(v)}</button>`).join("")}</div>
      </div>
      ${nu ? `<details class="ukx-kata"><summary>🔤 Pencocokan kata: <b>${_ukFmt(nu.skor)}</b>/${_ukFmt(poin)} <small>(pembanding)</small><button type="button" class="ukx-pakai" onclick="event.preventDefault();_ukIsi(this,${nu.skor})">Pakai</button></summary>${NU.html(nu, escapeHtml)}</details>` : ""}
    </div>`;
  }).join("");
  openModal(`<div class="ukx">
    <div class="ukx-kepala">
      <div class="ukx-k-atas">${_ukAv(nama)}<div class="ukx-k-nama"><b>${_ukE(nama)}</b><small>Santri ${pos + 1} dari ${antre.length} · ${belum ? `${belum} belum dinilai` : "semua sudah dinilai ✓"} · Soal otomatis ${_ukFmt(r.skor_otomatis || 0)} poin</small></div>
        <div class="ukx-nav"><button ${pos > 0 ? "" : "disabled"} onclick="ujNilaiUraian('${antre[pos - 1]?.id || ""}')" title="Santri sebelumnya">‹</button><button ${pos < antre.length - 1 ? "" : "disabled"} onclick="ujNilaiUraian('${antre[pos + 1]?.id || ""}')" title="Santri berikutnya">›</button></div></div>
      <div class="ukx-nomor" id="ukx-nomor">${L.map(({ ks }) => `<button onclick="_ukKe('${_ukE(ks.no)}')" data-no="${_ukE(ks.no)}">${_ukE(ks.no)}</button>`).join("")}</div>
    </div>
    <div class="ukx-alat">
      <label class="ukx-saklar"><input type="checkbox" ${UK.pakaiAi ? "checked" : ""} onchange="UK.pakaiAi=this.checked;localStorage.setItem('ukAi',this.checked?'1':'0');if(this.checked)_ukAiJalankan(true)"><i></i><span>🧠 Periksa Makna Otomatis</span></label>
      <button class="ukx-b" onclick="_ukAiJalankan(true,true)">🧠 Periksa Ulang</button>
      <button class="ukx-b" onclick="_ukIsiSemuaSaran()">💡 Isi Saran ke Kotak Kosong</button>
    </div>
    <div class="ukx-daftar">${kartu || '<div class="ukx-kosong">Tidak ada soal uraian.</div>'}</div>
    <div class="ukx-kaki"><div class="ukx-total" id="ukx-total"></div>
      <button class="btn btn-outline" onclick="ujBukaRekap(UJ.rekapSesi)">‹ Rekap</button>
      <button class="btn btn-accent ukx-simpan" onclick="ujSimpanUraian('${r.id}')">💾 Simpan &amp; Lanjut ›</button></div>
  </div>`, { lebar: true });
  const p = qs("modal-panel"); if (p) p.scrollTop = 0;
  _ukSegarkan();
  if (keNo != null) setTimeout(() => _ukKe(keNo), 60);
  if (UK.pakaiAi) _ukAiJalankan(false);
};
function _ukKe(no) { const el = document.getElementById("ukx-s-" + no); if (!el) return; const p = qs("modal-panel"), kp = document.querySelector(".ukx-kepala"); p.scrollTo({ top: el.offsetTop - (kp ? kp.offsetHeight : 0) - 8, behavior: "smooth" }); el.classList.add("sorot"); setTimeout(() => el.classList.remove("sorot"), 1200); }
function _ukIsi(btn, v) { const i = btn.closest(".ukx-soal").querySelector(".ukx-in"); i.value = v; i.style.outline = ""; _ukSegarkan(); }
function _ukSegarkan() {
  let jml = 0, maks = 0, isi = 0, n = 0;
  qsa(".ukx-soal").forEach((k) => {
    const i = k.querySelector(".ukx-in"), mx = Number(i.dataset.max), v = i.value === "" ? null : Number(String(i.value).replace(",", "."));
    n++; maks += mx; if (v != null && !isNaN(v)) { jml += v; isi++; }
    const st = v == null || isNaN(v) ? "kosong" : v >= mx ? "penuh" : v <= 0 ? "nol" : "sebagian";
    k.dataset.st = st; const b = document.querySelector(`#ukx-nomor button[data-no="${k.dataset.no}"]`); if (b) b.dataset.st = st;
    k.querySelectorAll(".ukx-cepat button").forEach((x) => x.classList.toggle("on", v != null && Number(x.textContent.replace(",", ".")) === v));
  });
  const t = qs("ukx-total"); if (t) t.innerHTML = `<b>${_ukFmt(jml)}</b> / ${_ukFmt(maks)} poin uraian<small>${isi}/${n} soal sudah diberi skor</small>`;
}
function _ukAiHtml(h, poin, lewati) {
  if (lewati) return "";
  if (!h) return UK.pakaiAi ? `<div class="ukx-ai tunggu">🧠 Memeriksa makna jawaban…</div>` : "";
  if (h.galat) return `<div class="ukx-ai galat">🧠 ${_ukE(h.galat)}</div>`;
  const ik = { sama: "✅ Makna sama dengan kunci", sebagian: "🟡 Sebagian benar", beda: "❌ Makna berbeda" }[h.makna] || "";
  return `<div class="ukx-ai ${h.makna}"><div class="ukx-ai-atas"><span>🧠 ${ik}</span><button type="button" onclick="_ukIsi(this,${h.skor})">Pakai ${_ukFmt(h.skor)}</button></div>
    <p>${_ukE(h.alasan)}</p>${h.ejaan ? `<small>✍️ Ejaan: ${_ukE(h.ejaan)}</small>` : ""}</div>`;
}
async function _ukAiJalankan(paksa, ulang) {
  const id = UK.id, r = UJ.rekap.rows.find((x) => x.id === id); if (!r) return;
  if (UK.aiJalan[id] || (!ulang && UK.ai[id])) { if (UK.ai[id]) _ukAiTulis(id); return; }
  const L = _ukSoalUraian().map(({ ks, poin, so }) => ({ no: String(ks.no), soal: so.t || "", kunci: ks.kunci || "", poin_kunci: ks.poin_kunci || [], poin, jawab: ((r.jawaban || {}).uraian || {})[ks.no] || "" }))
    .filter((x) => String(x.jawab).trim() && !_ujRekaman(x.jawab));
  if (!L.length) return;
  UK.aiJalan[id] = true; delete UK.ai[id]; _ukAiTulis(id);
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const res = await fetch("/api/nilai-ai", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) },
      body: JSON.stringify({ mapel: typeof _ujNamaMapel === "function" ? _ujNamaMapel(UJ.rekap.b.mapel_id) : "", soal: L }) }).then((x) => x.json()).catch(() => ({ ok: false, galat: "Server tidak membalas" }));
    if (!res.ok) throw new Error(res.galat || "gagal");
    UK.ai[id] = Object.fromEntries((res.hasil || []).map((h) => [h.no, h]));
  } catch (e) { UK.ai[id] = Object.fromEntries(L.map((x) => [x.no, { galat: "Periksa makna gagal: " + (e.message || e) }])); }
  finally { UK.aiJalan[id] = false; }
  if (paksa && UK.id === id) toast("🧠 Pemeriksaan makna selesai", "ok");
  _ukAiTulis(id);
}
function _ukAiTulis(id) {
  if (UK.id !== id || !document.querySelector(".ukx")) return;
  const ai = UK.ai[id] || {};
  _ukSoalUraian().forEach(({ ks, poin }) => { const el = document.getElementById("ukx-ai-" + ks.no); if (!el) return; const r = UJ.rekap.rows.find((x) => x.id === id), jaw = ((r.jawaban || {}).uraian || {})[ks.no] || ""; el.innerHTML = _ukAiHtml(ai[String(ks.no)], poin, !String(jaw).trim() || _ujRekaman(jaw)); });
}
function _ukIsiSemuaSaran() {
  const ai = UK.ai[UK.id] || {}; let n = 0;
  qsa(".ukx-soal").forEach((k) => { const i = k.querySelector(".ukx-in"); if (i.value !== "") return; const h = ai[k.dataset.no]; let v = h && !h.galat ? h.skor : null;
    if (v == null) { const b = k.querySelector(".ukx-pakai"); const m = b && b.closest("summary")?.querySelector("b"); if (m) v = Number(m.textContent.replace(",", ".")); }
    if (v != null) { i.value = v; n++; } });
  _ukSegarkan(); toast(n ? `${n} kotak diisi dari saran — periksa lagi sebelum menyimpan` : "Tidak ada kotak kosong yang punya saran", n ? "ok" : "warn");
}
ujSimpanUraian = async function (id) {
  const skor = {}; let salah = false; const kosong = [];
  qsa(".ukx-in").forEach((i) => {
    if (i.value === "") { kosong.push(i); return; }
    const v = Number(String(i.value).replace(",", ".")), mx = Number(i.dataset.max);
    if (isNaN(v) || v < 0 || v > mx) { salah = true; i.style.outline = "2px solid #ef4444"; }
    skor[i.dataset.no] = v;
  });
  if (salah) { toast("Ada skor di luar rentang", "err"); return; }
  if (kosong.length) { kosong.forEach((i) => { i.style.outline = "2px solid #ef4444"; }); _ukKe(kosong[0].dataset.no); toast(`${kosong.length} soal belum diberi skor`, "err"); return; }
  try {
    const n = await _ujRpc("ujian_nilai_uraian", { p_pin: UJ.rekap.pin, p_jawaban_id: id, p_skor: skor });
    toast(`Tersimpan · nilai akhir ${Math.round(n)}`, "ok");
    const urut = _ukAntrean().map((x) => x.id), pos = urut.indexOf(id);
    await _ujMuatRekap(UJ.rekap.pin, true);
    // santri berikutnya (urut daftar kelas) yang belum dinilai; kalau habis → kembali ke rekap
    const antre = _ukAntrean(), belum = antre.filter((x) => x.status === "dikirim");
    const next = antre.slice(pos + 1).find((x) => x.status === "dikirim") || belum[0];
    if (next) ujNilaiUraian(next.id); else { toast("🎉 Semua uraian sudah dinilai", "ok"); ujBukaRekap(UJ.rekapSesi); }
  } catch (e) { toast(_ujPesan(e), "err"); }
};

// ── Analisis soal (semua jenis) ──
function _ukButir() {
  const { rows, kunci, b } = UJ.rekap;
  const kirim = rows.filter((r) => r.rincian || r.skor_uraian);
  const out = [];
  ((kunci && kunci.bagian) || []).forEach((bg) => (bg.soal || []).forEach((so) => {
    const p = Number(so.poin || bg.poin || 1), ur = bg.jenis === "uraian";
    const dapat = kirim.map((r) => { const v = ur ? (r.skor_uraian || {})[so.no] : (r.rincian || {})[`${bg.jenis}-${so.no}`]; return v == null ? null : Number(v); }).filter((v) => v != null);
    if (!dapat.length) { out.push({ jenis: bg.jenis, no: so.no, p, n: 0 }); return; }
    const penuh = dapat.filter((v) => v >= p).length, rendah = dapat.filter((v) => v < p / 2).length;
    out.push({ jenis: bg.jenis, no: so.no, p, n: dapat.length, penuh: Math.round((penuh * 100) / dapat.length), rata: Math.round((dapat.reduce((a, v) => a + v, 0) * 100) / (dapat.length * p)), rendah,
      label: `${ur ? "E" : (UJ_SINGKAT[bg.jenis] ?? "")}${so.no}`, curiga: bg.jenis === "pg" ? _ukCuriga(bg, so) : null });
  }));
  return out;
}
// kelompok atas (27% nilai tertinggi) & bawah untuk daya beda
function _ukKelompok() {
  const rows = UJ.rekap.rows.filter((r) => _ujNilaiResmi(r) != null || r.skor_otomatis != null).map((r) => ({ r, n: Number(_ujNilaiResmi(r) ?? r.skor_otomatis ?? 0) })).sort((a, b) => b.n - a.n);
  const k = Math.max(1, Math.round(rows.length * 0.27));
  return { atas: rows.slice(0, k).map((x) => x.r), bawah: rows.slice(-k).map((x) => x.r), semua: rows.map((x) => x.r) };
}
function _ukKunciPg(so) { return [].concat(so.k).map(Number); }
function _ukSebaranPg(so, daftar) { const c = {}; daftar.forEach((r) => { const j = ((r.jawaban || {}).pg || {})[so.no]; const key = j == null ? "-" : String(j); c[key] = (c[key] || 0) + 1; }); return c; }
function _ukCuriga(bg, so) {
  const G = _ukKelompok(); if (G.semua.length < 5) return null;
  const k = _ukKunciPg(so), semua = _ukSebaranPg(so, G.semua), atas = _ukSebaranPg(so, G.atas), bawah = _ukSebaranPg(so, G.bawah);
  const nKunci = k.reduce((a, x) => a + (semua[x] || 0), 0), nAtasK = k.reduce((a, x) => a + (atas[x] || 0), 0), nBawahK = k.reduce((a, x) => a + (bawah[x] || 0), 0);
  const lain = Object.entries(semua).filter(([o]) => o !== "-" && !k.includes(Number(o))).sort((a, b) => b[1] - a[1])[0];
  const daya = G.atas.length ? (nAtasK - nBawahK) / G.atas.length : 0;
  if (lain && lain[1] > nKunci && (atas[lain[0]] || 0) > nAtasK) return { opsi: Number(lain[0]), jml: lain[1], nKunci, daya, alasan: "Pilihan lain lebih banyak dipilih, termasuk oleh santri bernilai tinggi" };
  if (daya < 0) return { opsi: lain ? Number(lain[0]) : null, jml: lain ? lain[1] : 0, nKunci, daya, alasan: "Santri bernilai rendah justru lebih banyak benar daripada santri bernilai tinggi" };
  return null;
}
function _ukAnalisisHtml() {
  const B = _ukButir().filter((x) => x.n); if (!B.length) return "";
  const warna = (x) => (x.rata < 40 ? "sulit" : x.rata < 70 ? "sedang" : "mudah");
  const terbaik = [...B].sort((a, b) => b.penuh - a.penuh || b.rata - a.rata).slice(0, 3), terburuk = [...B].sort((a, b) => a.rata - b.rata || a.penuh - b.penuh).slice(0, 3);
  const curiga = B.filter((x) => x.curiga);
  const ubin = (x) => `<button class="ukb ${warna(x)} ${x.curiga ? "curiga" : ""}" onclick="_ukDetailSoal('${x.jenis}','${_ukE(x.no)}')" title="${_ukE(UJ_LABEL[x.jenis] || "")} no ${_ukE(x.no)} — ketuk untuk rincian"><b>${_ukE(x.label)}</b><span>${x.penuh}%</span><small>rata ${x.rata}%</small>${x.curiga ? "<i>!</i>" : ""}</button>`;
  const baris = (x) => `<button class="ukb-baris" onclick="_ukDetailSoal('${x.jenis}','${_ukE(x.no)}')"><b>${_ukE(x.label)}</b><span>${_ukE(UJ_LABEL[x.jenis] || "")}</span><em>${x.penuh}% sempurna · rata ${x.rata}%</em></button>`;
  return `<div class="ukb-wadah">
    <div class="uj-judul-bagian" style="margin-top:14px"><span>🔬 Analisis Soal — Semua Jenis</span><span class="uj-sub">angka besar = % santri bernilai sempurna · ketuk soal untuk rincian</span></div>
    ${curiga.length && _ukBolehKunci() ? `<div class="ukb-curiga" onclick="_ukDetailSoal('${curiga[0].jenis}','${_ukE(curiga[0].no)}')">🔎 <b>${curiga.length} soal perlu dicek kuncinya:</b> ${curiga.map((x) => _ukE(x.label)).join(", ")} — ketuk untuk memeriksa</div>` : ""}
    <div class="ukb-dua"><div class="ukb-kol baik"><h4>🏆 Paling Banyak Dijawab Sempurna</h4>${terbaik.map(baris).join("")}</div><div class="ukb-kol buruk"><h4>⚠️ Paling Banyak Nilai Rendah</h4>${terburuk.map(baris).join("")}</div></div>
    <div class="ukb-grid">${B.map(ubin).join("")}</div>
    <div class="uj-sub">Hijau = rata-rata ≥ 70% · kuning = 40–69% · merah = di bawah 40% (materi perlu diulang, atau kuncinya perlu dicek). E = uraian/esai · K = PG kompleks · I = isian · J = menjodohkan · U = mengurutkan. Tanda <b>!</b> = kunci perlu dicek.</div></div>`;
}
function _ukDetailSoal(jenis, no) {
  const { b, kunci, rows, siswa } = UJ.rekap, e = _ukE;
  const bgK = (kunci.bagian || []).find((x) => x.jenis === jenis) || { soal: [] }, ks = bgK.soal.find((x) => String(x.no) === String(no)) || {};
  const bgS = (b.soal || []).find((x) => x.jenis === jenis) || { soal: [] }, so = bgS.soal.find((x) => String(x.no) === String(no)) || {};
  const p = Number(ks.poin || bgK.poin || 1), ur = jenis === "uraian";
  const nama = (id) => (siswa.find((s) => s.id === id) || {}).nama || "";
  const skor = (r) => { const v = ur ? (r.skor_uraian || {})[no] : (r.rincian || {})[`${jenis}-${no}`]; return v == null ? null : Number(v); };
  const kirim = rows.filter((r) => skor(r) != null);
  const butir = _ukButir().find((x) => x.jenis === jenis && String(x.no) === String(no)) || {};
  let isi = "";
  if (jenis === "pg" || jenis === "pgk") {
    const kunciIdx = [].concat(ks.k).map(Number), c = {}, G = _ukKelompok(), atas = new Set(G.atas.map((r) => r.id));
    const cAtas = {};
    kirim.forEach((r) => { const j = ((r.jawaban || {})[jenis] || {})[no]; [].concat(j ?? "-").forEach((o) => { c[o] = (c[o] || 0) + 1; if (atas.has(r.id)) cAtas[o] = (cAtas[o] || 0) + 1; }); });
    const mx = Math.max(1, ...Object.values(c));
    isi = `<div class="ukd-opsi">${(so.o || []).map((o, i) => { const n = c[i] || 0, benar = kunciIdx.includes(i);
      return `<div class="ukd-o ${benar ? "benar" : ""}"><span class="ukd-huruf">${String.fromCharCode(65 + i)}</span><div class="ukd-o-isi"><div dir="auto">${e(o)}</div><div class="ukd-bar"><i style="width:${(n * 100) / mx}%"></i></div></div><b>${n}</b><small>${cAtas[i] ? `${cAtas[i]} dari santri bernilai tinggi` : ""}</small>${benar ? '<em>✓ Kunci</em>' : jenis === "pg" && _ukBolehKunci() ? `<button onclick="_ukGantiKunci('${e(no)}',${i})">Jadikan Kunci</button>` : ""}</div>`; }).join("")}
      ${c["-"] ? `<div class="ukd-o"><span class="ukd-huruf">–</span><div class="ukd-o-isi">Tidak dijawab</div><b>${c["-"]}</b></div>` : ""}</div>
      ${butir.curiga ? `<div class="ukd-curiga">🔎 <b>Kunci perlu dicek:</b> ${e(butir.curiga.alasan)}${butir.curiga.opsi != null ? ` (pilihan <b>${String.fromCharCode(65 + butir.curiga.opsi)}</b> dipilih ${butir.curiga.jml} santri, kunci dipilih ${butir.curiga.nKunci}).` : "."}${_ukBolehKunci() && jenis === "pg" && butir.curiga.opsi != null ? ` <button class="btn btn-sm btn-accent" onclick="_ukGantiKunci('${e(no)}',${butir.curiga.opsi})">Jadikan ${String.fromCharCode(65 + butir.curiga.opsi)} Kunci &amp; Hitung Ulang</button>` : ""}</div>` : ""}`;
  } else {
    const urut = [...kirim].sort((a, b2) => skor(a) - skor(b2) || nama(a.siswa_id).localeCompare(nama(b2.siswa_id), "id"));
    const tampilJ = (r) => { const j = ((r.jawaban || {})[jenis] || {})[no]; if (j == null || j === "") return "<i>(kosong)</i>"; if (ur && _ujRekaman(j)) return "🎤 rekaman suara"; return e(Array.isArray(j) ? j.join(" · ") : typeof j === "object" ? JSON.stringify(j) : String(j)).slice(0, 220); };
    isi = `${ks.kunci != null ? `<div class="ukd-kunci"><small>🔑 Kunci</small><div dir="auto">${e(Array.isArray(ks.kunci) ? ks.kunci.join(" · ") : ks.kunci)}</div></div>` : ""}
      <div class="ukd-santri">${urut.map((r) => { const v = skor(r), kls = v >= p ? "penuh" : v <= 0 ? "nol" : "sebagian";
        return `<div class="ukd-s ${kls}" ${ur ? `onclick="ujNilaiUraian('${r.id}','${e(no)}')" title="Buka koreksi santri ini di soal ${e(no)}"` : ""}><b>${e(nama(r.siswa_id))}</b><span class="ukd-sk">${_ukFmt(v)}/${_ukFmt(p)}</span><div dir="auto">${tampilJ(r)}</div></div>`; }).join("")}</div>
      ${_ukBolehKunci() ? `<div class="ukd-curiga biru">Bila banyak santri yang jawabannya sebenarnya benar tetapi dinilai salah, kemungkinan <b>kuncinya perlu diperbaiki</b>. <button class="btn btn-sm btn-outline" onclick="closeModal();ujEditorBuka('${b.id}')">✏️ Perbaiki di Bank Soal</button> lalu tekan <b>🔁 Hitung Ulang Nilai</b> di rekap.</div>` : ""}`;
  }
  openModal(`<div class="ukd">
    <div class="ukd-kepala"><span class="ukd-no">${e(butir.label || no)}</span><div><small>${e(UJ_LABEL[jenis] || jenis)} · bobot ${_ukFmt(p)}</small><div class="ukd-tanya" dir="auto">${e(so.t || "")}</div></div></div>
    <div class="ukd-angka"><div><b>${butir.penuh ?? "–"}%</b><small>Nilai Sempurna</small></div><div><b>${butir.rata ?? "–"}%</b><small>Rata-Rata Skor</small></div><div><b>${butir.rendah ?? 0}</b><small>Santri Nilai Rendah</small></div><div><b>${kirim.length}</b><small>Santri Dinilai</small></div></div>
    ${isi}
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-outline" style="flex:1" onclick="ujBukaRekap(UJ.rekapSesi)">‹ Kembali ke Rekap</button></div></div>`, { lebar: true });
}
async function _ukGantiKunci(no, opsi) {
  const { b, kunci, s, pin } = UJ.rekap;
  if (!_ukBolehKunci()) { toast("Khusus admin atau pembuat soal", "err"); return; }
  const huruf = String.fromCharCode(65 + opsi);
  if (!(await konfirmasiTema(`Ganti kunci PG nomor ${no} menjadi <b>${huruf}</b> di bank soal "${escapeHtml(b.judul || "")}", lalu hitung ulang nilai semua santri di sesi ini?\n\nJawaban santri tidak berubah. Bila nilai sudah dikirim ke rapor, kirim ulang sesudahnya.`, { ikon: "🔑", judul: "Ganti Kunci Jawaban", teksYa: "Ganti & Hitung Ulang" }))) { _ukDetailSoal("pg", no); return; }
  try {
    setGlobalLoading(true, "Mengganti kunci & menghitung ulang…");
    const kBaru = JSON.parse(JSON.stringify(kunci)), bg = kBaru.bagian.find((x) => x.jenis === "pg"), so = bg && bg.soal.find((x) => String(x.no) === String(no));
    if (!so) throw new Error("Soal tidak ditemukan");
    so.k = opsi;
    await _ujRpc("ujian_bank_simpan", { p_pin: pin, p_kode: b.kode, p_mapel_id: b.mapel_id, p_tingkat: b.tingkat, p_bab: b.bab, p_judul: b.judul, p_soal: b.soal, p_kunci: kBaru, p_skor_maksimal: b.skor_maksimal, p_guru: b.dibuat_oleh || STATE.guruId || null });
    UJ.kunciCache = null;
    const { error } = await supa.rpc("ujian_hitung_ulang", { p_pin: pin, p_sesi: s.id }); if (error) throw error;
    toast(`🔑 Kunci nomor ${no} diganti ke ${huruf} · nilai dihitung ulang`, "ok");
    await _ujMuatRekap(pin, true); _ukDetailSoal("pg", no);
  } catch (e) { toast("Gagal: " + _ujPesan(e), "err"); }
  finally { setGlobalLoading(false); }
}

// ── Pengolahan nilai sebelum masuk rapor ──
// asli  : nilai apa adanya
// kkm   : yang di bawah KKM dinaikkan tepat ke KKM (yang lain tetap) — sederhana, tapi 44 dan 74 jadi sama dengan 75
// adil  : "katrol adil, urutan tetap" — nilai di bawah KKM dipetakan ke KKM … KKM+g, nilai ≥ KKM dipetakan ke KKM+g … tertinggi.
//         Urutan santri tidak berubah, nilai tertinggi tetap, santri yang sejak awal tuntas tetap di atas santri yang dinaikkan.
function _ukOlah(n, info, cara, g) {
  n = Number(n); const { min, max, kkm } = info;
  if (cara === "kkm") return Math.max(n, kkm);
  if (cara !== "adil" || min >= kkm) return n;
  g = Math.max(1, Number(g) || 3);
  if (n < kkm) return kkm + ((n - min) * g) / Math.max(1e-9, kkm - min);
  const atas = Math.max(max, kkm + g);
  if (max <= kkm) return kkm + g;
  return kkm + g + ((n - kkm) * (atas - (kkm + g))) / (max - kkm);
}
function _ukInfoOlah() {
  const { s, b, rows } = UJ.rekap;
  const kkm = typeof kkmMapel === "function" ? kkmMapel(b.mapel_id, s.kelas_id) : 75;
  const v = rows.map((r) => _ujNilaiResmi(r)).filter((x) => x != null).map(Number);
  return { kkm, min: v.length ? Math.min(...v) : 0, max: v.length ? Math.max(...v) : 0, n: v.length };
}
function _ukPanelOlah() {
  const I = _ukInfoOlah(), o = UK.olah, adaBawah = I.min < I.kkm;
  const pil = (k, ik, judul, ket) => `<label class="uko-p ${o.cara === k ? "on" : ""}"><input type="radio" name="uko-cara" value="${k}" ${o.cara === k ? "checked" : ""} onchange="UK.olah.cara=this.value;_ukPratinjauOlah()"><b>${ik} ${judul}</b><span>${ket}</span></label>`;
  return `<div class="uko"><div class="form-label" style="margin-top:12px">⚖️ Nilai yang masuk rapor</div>
    <div class="uko-pilih">${pil("asli", "📄", "Nilai Asli", "apa adanya")}${pil("adil", "⚖️", "Katrol Adil", "urutan tetap · disarankan")}${pil("kkm", "🎯", "Naik ke KKM", "yang kurang jadi tepat KKM")}</div>
    <div class="uko-g" style="${o.cara === "adil" ? "" : "display:none"}">Selisih penghargaan untuk santri yang sejak awal tuntas: <input type="text" inputmode="numeric" value="${o.g}" oninput="UK.olah.g=Math.max(1,Math.min(10,Number(this.value)||3));_ukPratinjauOlah()"> poin</div>
    <div class="uj-sub" style="margin-top:4px">KKM ${I.kkm} · terendah ${_ukFmt(I.min)} · tertinggi ${_ukFmt(I.max)}${adaBawah ? "" : " · tidak ada nilai di bawah KKM, Katrol Adil tidak mengubah apa pun"}. <b>Nilai asli tetap tersimpan</b> di rekap ujian & dicatat di data rapor, dan Analisis Soal selalu memakai nilai asli.</div>
    <div id="uko-pratinjau"></div></div>`;
}
function _ukPratinjauOlah() {
  const el = qs("uko-pratinjau"); if (!el) return;
  document.querySelectorAll(".uko-p").forEach((l) => { const i = l.querySelector("input"); i.checked = i.value === UK.olah.cara; l.classList.toggle("on", i.checked); });
  const g = document.querySelector(".uko-g"); if (g) g.style.display = UK.olah.cara === "adil" ? "" : "none";
  if (UK.olah.cara === "asli") { el.innerHTML = ""; return; }
  const I = _ukInfoOlah(), { rows, siswa } = UJ.rekap;
  const L = rows.filter((r) => _ujNilaiResmi(r) != null).map((r) => ({ nama: (siswa.find((s) => s.id === r.siswa_id) || {}).nama || "", a: Number(_ujNilaiResmi(r)) })).sort((x, y) => x.a - y.a);
  el.innerHTML = `<details class="uko-pra" open><summary>👀 Pratinjau (${L.length} santri)</summary><div class="uko-tabel"><table><tr><th>Santri</th><th>Asli</th><th>Ke Rapor</th></tr>${L.map((x) => { const b = Math.round(_ukOlah(x.a, I, UK.olah.cara, UK.olah.g)); return `<tr class="${Math.round(x.a) < I.kkm ? "naik" : ""}"><td>${_ukE(x.nama)}</td><td>${Math.round(x.a)}</td><td><b>${b}</b>${b !== Math.round(x.a) ? ` <small>+${b - Math.round(x.a)}</small>` : ""}</td></tr>`; }).join("")}</table></div></details>`;
}
// sisipkan panel ke layar "Kirim ke rapor", dan pakai olahan saat mengirim
(function () {
  const asliPilih = ujPilihKirimRapor;
  ujPilihKirimRapor = function () {
    asliPilih.apply(this, arguments);
    const tombol = [...document.querySelectorAll("#modal-panel .btn-accent")].pop();
    const wadah = tombol && tombol.parentElement;
    if (wadah) { wadah.insertAdjacentHTML("beforebegin", _ukPanelOlah()); _ukPratinjauOlah(); }
  };
  const asliKirim = ujKirimRapor;
  ujKirimRapor = async function (jenis, ke, sub) {
    const cara = UK.olah.cara;
    if (cara === "asli") return asliKirim.call(this, jenis, ke, sub);
    const I = _ukInfoOlah(), simpan = apiSimpanNilaiRapor, resmi = _ujNilaiResmi, peta = {};
    UJ.rekap.rows.forEach((r) => { const a = resmi(r); if (a != null) peta[r.siswa_id] = { a: Math.round(a), b: Math.round(_ukOlah(a, I, cara, UK.olah.g)) }; });
    const kolom = jenis === "uas" ? "uas" : jenis === "uts" ? "uts" : jenis === "tugas" ? "tugas" : "ulangan_harian";
    const idx = kolom === "ulangan_harian" || kolom === "tugas" ? Math.max(0, (Number(ke) || Number(UJ.rekap.b.bab) || 1) - 1) : 0;
    // nilai yang dikirim = nilai olahan; nilai aslinya dicatat di butir yang sama (asli, olah)
    _ujNilaiResmi = function (r) { const a = resmi(r); return a == null || !r ? a : _ukOlah(a, I, cara, UK.olah.g); };
    apiSimpanNilaiRapor = async function (row) {
      const x = peta[row.siswa_id], arr = (row[kolom] || []).filter((it) => (sub ? it && it.sub === sub : !(it && it.sub))), it = arr[idx];
      if (x && it && x.b !== x.a && Number(it.nilai) === x.b) { it.asli = x.a; it.olah = cara; }
      return simpan(row);
    };
    try { return await asliKirim.call(this, jenis, ke, sub); } finally { apiSimpanNilaiRapor = simpan; _ujNilaiResmi = resmi; }
  };
  // analisis soal lama diganti analisis semua jenis
  const asliGambar = _ujGambarRekap;
  _ujGambarRekap = function () {
    asliGambar.apply(this, arguments);
    const el = qs("uj-rekap"); if (!el || !UJ.rekap) return;
    const lama = [...el.querySelectorAll(".uj-judul-bagian")].find((x) => /Analisis soal/i.test(x.textContent));
    if (lama) { const butir = lama.nextElementSibling, ket = butir && butir.nextElementSibling;
      if (ket && ket.classList.contains("uj-sub") && /Merah/.test(ket.textContent)) ket.remove();
      if (butir && butir.classList.contains("uj-butir")) butir.remove(); lama.remove(); }
    el.insertAdjacentHTML("beforeend", _ukAnalisisHtml());
  };
})();

(function () {
  const css = `
#modal-panel:has(.ukx){max-width:920px;padding:0;background:#F4F6FB}
.ukx{font-size:13.5px;color:#0F172A}
.ukx-kepala{position:sticky;top:0;z-index:4;background:linear-gradient(135deg,#0F3D3E,#0F766E);color:#fff;padding:14px 60px 10px 16px;border-radius:1.4rem 1.4rem 0 0;box-shadow:0 8px 20px -14px rgba(0,0,0,.6)}
.ukx-k-atas{display:flex;align-items:center;gap:10px}
.ukx-av{width:42px;height:42px;border-radius:13px;flex-shrink:0;display:grid;place-content:center;font-weight:800;color:#fff;background:linear-gradient(135deg,hsl(var(--h),65%,52%),hsl(calc(var(--h) + 40),70%,38%));box-shadow:0 0 0 2px rgba(255,255,255,.35)}
.ukx-k-nama{flex:1;min-width:0}.ukx-k-nama b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ukx-k-nama small{opacity:.85;font-size:11.5px}
.ukx-nav{display:flex;gap:4px}.ukx-nav button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font-size:20px;cursor:pointer}.ukx-nav button:disabled{opacity:.35;cursor:default}
.ukx-nomor{display:flex;gap:5px;overflow-x:auto;margin-top:10px;padding-bottom:2px;scrollbar-width:none}
.ukx-nomor button{flex-shrink:0;min-width:34px;height:30px;border-radius:9px;border:0;font-weight:800;cursor:pointer;background:rgba(255,255,255,.18);color:#fff}
.ukx-nomor button[data-st=penuh]{background:#22C55E}.ukx-nomor button[data-st=sebagian]{background:#F59E0B}.ukx-nomor button[data-st=nol]{background:#EF4444}
.ukx-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 16px 0}
.ukx-b{border:1px solid #E2E8F0;background:#fff;border-radius:99px;padding:7px 12px;font-weight:700;font-size:12px;cursor:pointer;color:#334155}
.ukx-saklar{display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:12.5px;cursor:pointer;margin-right:auto}.ukx-saklar input{display:none}.ukx-saklar i{width:38px;height:22px;border-radius:99px;background:#CBD5E1;position:relative;transition:.2s}.ukx-saklar i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.2s}.ukx-saklar input:checked+i{background:#7C3AED}.ukx-saklar input:checked+i::after{left:19px}
.ukx-daftar{padding:10px 16px 0;display:grid;gap:12px}
.ukx-soal{background:#fff;border-radius:18px;padding:14px;border:1.5px solid rgba(15,23,42,.06);box-shadow:0 10px 24px -20px rgba(15,23,42,.6);border-left:5px solid #CBD5E1;transition:border-color .2s,box-shadow .2s}
.ukx-soal[data-st=penuh]{border-left-color:#22C55E}.ukx-soal[data-st=sebagian]{border-left-color:#F59E0B}.ukx-soal[data-st=nol]{border-left-color:#EF4444}.ukx-soal.sorot{box-shadow:0 0 0 3px rgba(124,58,237,.35)}
.ukx-soal-h{display:flex;gap:10px;align-items:flex-start}
.ukx-no{width:32px;height:32px;border-radius:10px;flex-shrink:0;display:grid;place-content:center;font-weight:900;background:#0F766E;color:#fff}
.ukx-tanya{flex:1;font-weight:700;font-size:15px;line-height:1.7;unicode-bidi:plaintext}
.ukx-meta{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px 42px}
.ukx-chip{font-size:11px;font-weight:700;background:#F1F5F9;color:#475569;border-radius:99px;padding:3px 10px}.ukx-chip.waktu{background:#EEF2FF;color:#4338CA}
.ukx-dua{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ukx-kotak{border-radius:14px;padding:10px 12px}.ukx-kotak small{display:block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;margin-bottom:4px;opacity:.75}
.ukx-kotak.jawab{background:#EFF6FF;border:1px solid #BFDBFE}.ukx-kotak.kunci{background:#F0FDF4;border:1px solid #BBF7D0}
.ukx-teks{white-space:pre-wrap;line-height:1.85;font-size:15px;unicode-bidi:plaintext}
.ukx-poin{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.ukx-poin span{background:#fff;border:1px solid #BBF7D0;border-radius:99px;padding:1px 8px;font-size:11.5px}
.ukx-kosong{color:#94A3B8;font-style:italic}
.ukx-saran:empty{display:none}.ukx-saran{margin-top:10px}
.ukx-ai{border-radius:12px;padding:9px 12px;font-size:12.5px;border:1px solid #DDD6FE;background:#F5F3FF}.ukx-ai p{margin:4px 0 0;line-height:1.5;color:#334155}.ukx-ai small{display:block;margin-top:3px;color:#9A3412}
.ukx-ai.sama{background:#F0FDF4;border-color:#86EFAC}.ukx-ai.beda{background:#FEF2F2;border-color:#FCA5A5}.ukx-ai.sebagian{background:#FFFBEB;border-color:#FCD34D}.ukx-ai.tunggu{color:#6D28D9;animation:ukKedip 1.2s infinite}.ukx-ai.galat{background:#FEF2F2;border-color:#FCA5A5;color:#991B1B}
@keyframes ukKedip{50%{opacity:.55}}
.ukx-ai-atas{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800}.ukx-ai-atas button,.ukx-pakai{border:0;border-radius:99px;padding:5px 12px;font-weight:800;font-size:12px;cursor:pointer;background:#7C3AED;color:#fff}
.ukx-skor{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px dashed #E2E8F0}
.ukx-skor-kiri{display:flex;align-items:center;gap:8px}.ukx-skor-kiri b{font-size:13px}.ukx-skor-kiri span{color:#64748B;font-weight:700}
.ukx-in{width:72px;height:42px;text-align:center;font-size:20px;font-weight:900;border:2px solid #CBD5E1;border-radius:12px;background:#F8FAFC;color:#0F172A;outline:none}.ukx-in:focus{border-color:#0F766E;background:#fff}
.ukx-cepat{display:flex;gap:5px;flex-wrap:wrap}.ukx-cepat button{min-width:42px;height:36px;border-radius:10px;border:1.5px solid #E2E8F0;background:#fff;font-weight:800;cursor:pointer;color:#334155}.ukx-cepat button.on{background:#0F766E;border-color:#0F766E;color:#fff}
.ukx-kata{margin-top:8px;font-size:12px}.ukx-kata summary{cursor:pointer;color:#475569;display:flex;align-items:center;gap:6px}.ukx-kata summary small{color:#94A3B8}.ukx-kata .ukx-pakai{background:#E2E8F0;color:#334155;padding:3px 10px;margin-left:auto}
.ukx-kaki{position:sticky;bottom:0;z-index:4;display:flex;align-items:center;gap:8px;padding:12px 16px;margin-top:12px;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-top:1px solid #E2E8F0;border-radius:0 0 1.4rem 1.4rem}
.ukx-total{flex:1;min-width:0}.ukx-total b{font-size:18px;color:#0F766E}.ukx-total small{display:block;font-size:11px;color:#64748B}
.ukx-simpan{padding:11px 18px;font-size:14px}
.ukb-curiga{background:#FEF3C7;border:1px solid #FCD34D;color:#78350F;border-radius:12px;padding:9px 12px;font-size:12.5px;margin:8px 0;cursor:pointer}
.ukb-dua{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}
.ukb-kol{border-radius:14px;padding:10px;border:1px solid}.ukb-kol h4{margin:0 0 6px;font-size:12.5px}.ukb-kol.baik{background:#F0FDF4;border-color:#BBF7D0}.ukb-kol.buruk{background:#FEF2F2;border-color:#FECACA}
.ukb-baris{display:flex;align-items:center;gap:8px;width:100%;border:0;background:#fff;border-radius:10px;padding:7px 9px;margin-top:5px;cursor:pointer;text-align:left;color:inherit;font:inherit;font-size:12px}.ukb-baris b{min-width:30px;font-size:14px}.ukb-baris span{color:#64748B;flex:1}.ukb-baris em{font-style:normal;font-weight:700}
.ukb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px;margin:8px 0}
.ukb{position:relative;border:0;border-radius:12px;padding:8px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;font:inherit;transition:transform .12s}.ukb:hover{transform:translateY(-2px)}
.ukb b{font-size:14px}.ukb span{font-size:15px;font-weight:800}.ukb small{font-size:10px;opacity:.8}
.ukb.mudah{background:#DCFCE7;color:#14532D}.ukb.sedang{background:#FEF9C3;color:#713F12}.ukb.sulit{background:#FEE2E2;color:#7F1D1D}
.ukb.curiga{box-shadow:0 0 0 2px #F59E0B}.ukb i{position:absolute;top:-6px;right:-6px;width:18px;height:18px;border-radius:50%;background:#F59E0B;color:#fff;font-style:normal;font-weight:900;font-size:12px;display:grid;place-content:center}
#modal-panel:has(.ukd){max-width:760px}
.ukd-kepala{display:flex;gap:12px;align-items:flex-start;padding-right:40px}.ukd-no{min-width:44px;height:44px;border-radius:13px;display:grid;place-content:center;font-weight:900;font-size:16px;background:#0F766E;color:#fff}
.ukd-kepala small{color:#64748B;font-weight:700}.ukd-tanya{font-weight:700;font-size:15px;line-height:1.7;unicode-bidi:plaintext}
.ukd-angka{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0}.ukd-angka div{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:8px;text-align:center}.ukd-angka b{display:block;font-size:18px;color:#0F766E}.ukd-angka small{font-size:10px;color:#64748B;text-transform:uppercase}
.ukd-opsi{display:grid;gap:6px}.ukd-o{display:grid;grid-template-columns:30px 1fr auto auto;gap:4px 10px;align-items:center;padding:8px 10px;border-radius:12px;border:1.5px solid #E2E8F0;background:#fff}
.ukd-o.benar{border-color:#22C55E;background:#F0FDF4}.ukd-huruf{width:28px;height:28px;border-radius:8px;display:grid;place-content:center;font-weight:900;background:#F1F5F9}.ukd-o.benar .ukd-huruf{background:#22C55E;color:#fff}
.ukd-o-isi{min-width:0}.ukd-bar{height:6px;border-radius:9px;background:#EEF2F7;margin-top:4px;overflow:hidden}.ukd-bar i{display:block;height:100%;background:#6366F1;border-radius:9px}.ukd-o.benar .ukd-bar i{background:#22C55E}
.ukd-o b{font-size:16px}.ukd-o small{grid-column:2/4;font-size:10.5px;color:#64748B}.ukd-o em{font-style:normal;font-weight:800;color:#15803D;font-size:12px}.ukd-o button{border:1px solid #CBD5E1;background:#fff;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer}
.ukd-curiga{margin-top:10px;background:#FEF3C7;border:1px solid #FCD34D;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.6}.ukd-curiga.biru{background:#EFF6FF;border-color:#BFDBFE}
.ukd-kunci{background:#F0FDF4;border:1px solid #BBF7D0;border-radius:12px;padding:10px 12px;margin-bottom:8px;line-height:1.8}.ukd-kunci small{font-weight:800;font-size:10.5px;text-transform:uppercase;color:#15803D}
.ukd-santri{display:grid;gap:6px}.ukd-s{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 10px;border-radius:12px;background:#fff;border:1px solid #E2E8F0;border-left:4px solid #CBD5E1}
.ukd-s[onclick]{cursor:pointer}.ukd-s[onclick]:hover{background:#F8FAFC}.ukd-s.penuh{border-left-color:#22C55E}.ukd-s.sebagian{border-left-color:#F59E0B}.ukd-s.nol{border-left-color:#EF4444}
.ukd-s div{grid-column:1/-1;font-size:13px;color:#334155;line-height:1.7;unicode-bidi:plaintext}.ukd-sk{font-weight:800}
.uko-pilih{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.uko-p{border:1.5px solid #E2E8F0;border-radius:12px;padding:8px 10px;cursor:pointer;background:#fff}.uko-p input{display:none}.uko-p b{display:block;font-size:12.5px}.uko-p span{font-size:11px;color:#64748B}.uko-p.on{border-color:#0F766E;background:#F0FDFA}
.uko-g{margin-top:8px;font-size:12.5px}.uko-g input{width:50px;text-align:center;border:1.5px solid #CBD5E1;border-radius:8px;padding:4px;font-weight:800}
.uko-pra{margin-top:8px}.uko-pra summary{cursor:pointer;font-weight:700;font-size:12.5px}.uko-tabel{max-height:230px;overflow:auto;margin-top:6px;border:1px solid #E2E8F0;border-radius:10px}.uko-tabel table{width:100%;border-collapse:collapse;font-size:12px}.uko-tabel th,.uko-tabel td{padding:4px 8px;border-bottom:1px solid #F1F5F9;text-align:center}.uko-tabel td:first-child,.uko-tabel th:first-child{text-align:left}.uko-tabel tr.naik td{background:#FFFBEB}.uko-tabel small{color:#15803D;font-weight:700}
@media(max-width:640px){
  #modal-overlay:has(.ukx){padding:0;align-items:flex-end}
  #modal-panel:has(.ukx){max-width:100%;width:100%;max-height:96dvh;border-radius:1.4rem 1.4rem 0 0}
  .ukx-kepala{padding:12px 54px 8px 12px}.ukx-daftar,.ukx-alat{padding-left:10px;padding-right:10px}.ukx-dua{grid-template-columns:1fr}.ukx-meta{margin-left:0}
  .ukx-kaki{padding:10px}.ukx-kaki .btn-outline{display:none}.ukb-dua{grid-template-columns:1fr}.ukd-angka{grid-template-columns:repeat(2,1fr)}.uko-pilih{grid-template-columns:1fr}
}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
