// ============================================================
//  📓 PETA ↔ JURNAL — jurnal mengikuti Peta Mengajar (peta-ajar.js) + cek paham sebelum pindah materi
//  • Bila mapel & kelas ini punya peta, TP hari itu langsung terpilih dan menggantikan pilihan Bab dari Silabus.
//    Materi Pokok baku: "TP 3 Pecahan senilai; TP 4 …" (Mengulang / Penugasan / Ulangan Harian di depannya).
//  • Cek paham: guru menandai santri yang BELUM paham (yang tidak hadir tidak dihitung). Di bawah PA_BATAS % →
//    disarankan mengulang (peta digeser satu pertemuan) atau lanjut dengan alasan. Tidak mengunci jurnal.
//  • Mapel tanpa peta: tetap memakai pilihan Bab yang lama (jurnal-silabus.js).
// ============================================================
const PJ = { aktif: false };
const PJ_JENIS = [["", "📖 Materi"], ["Mengulang ", "🔁 Mengulang"], ["Penugasan ", "📝 Penugasan"], ["Ulangan Harian ", "✅ Ulangan"], ["lain", "✏️ Lainnya"]];
const _pjSem = (t) => { const [y, m] = t.split("-").map(Number); return { th: m >= 7 ? `${y}/${y + 1}` : `${y - 1}/${y}`, sem: m >= 7 ? "ganjil" : "genap" }; };
const _pjDipilih = () => PJ.p.tp.filter((x) => PJ.pilih.includes(x.id));
const _pjHadir = () => (JURNAL_CTX.siswa || []).filter((s) => { const r = document.querySelector(`input[name="st-${s.id}"]:checked`); return !r || r.value === "hadir"; });
const _pjPct = () => { const h = _pjHadir(), b = h.filter((s) => PJ.belum.has(s.id)).length; return h.length ? Math.round(((h.length - b) / h.length) * 100) : null; };

async function _pjPasang(opts) {
  PJ.aktif = false; const ta = qs("jurnal-materi"); if (!ta || !opts.sesiId || !opts.kelasId || !opts.mapelId) return; // tanpa sesi = jurnal mengawas ujian
  const tgl = String(opts.tanggal || tanggalISO()).slice(0, 10), { th, sem } = _pjSem(tgl), kv = await _kvAmbil(`peta:${th}:${sem}:${opts.kelasId}`, {}), p = kv && kv[opts.mapelId];
  if (!p || !(p.tp || []).some((x) => x.pr !== "lewati") || !ta.isConnected) return;
  const paham = (await _kvAmbil(`paham:${th}:${sem}:${opts.kelasId}`, {})) || {}; if (!ta.isConnected) return;
  const hariIni = Object.keys(p.tgl || {}).filter((k) => k.startsWith(tgl)).flatMap((k) => p.tgl[k] || []), lama = ta.value.trim();
  const no = [...lama.matchAll(/\bTP\s+([A-Za-z]*\d+)\b/g)].map((m) => m[1]);
  Object.assign(PJ, { aktif: true, th, sem, tgl, p, paham, k: opts.kelasId, m: opts.mapelId, jenis: "", pilih: hariIni.filter((x) => p.tp.some((t) => t.id === x)), rencana: hariIni, cek: false, belum: new Set(), aksi: "ulang", alasan: "" });
  if (no.length) { PJ.pilih = p.tp.filter((x) => no.includes(String(x.no))).map((x) => x.id); PJ.jenis = (PJ_JENIS.find(([k]) => k && k !== "lain" && lama.startsWith(k)) || [""])[0]; }
  else if (lama) PJ.jenis = "lain"; else if (hariIni[0] === "uh") PJ.jenis = "Ulangan Harian ";
  const kotakLama = document.querySelector(".js-kotak"); if (kotakLama) kotakLama.remove(); // pilihan Bab diganti pilihan TP
  ta.closest(".field").insertAdjacentHTML("beforebegin", `<div class="field pj-kotak"><label class="form-label">🗺️ Materi dari Peta Mengajar</label><div id="pj-panel"></div></div>`);
  ta.closest(".field").insertAdjacentHTML("afterend", `<div class="field" id="pj-cek"></div>`);
  _pjGambar(!lama);
}
function _pjGambar(tulis = true) {
  const w = qs("pj-panel"); if (!w) return; const d = _pjDipilih(), sisa = PJ.p.tp.filter((x) => x.pr !== "lewati" && !PJ.pilih.includes(x.id));
  w.innerHTML = `<div class="js-jenis">${PJ_JENIS.map(([k, l]) => `<button type="button" class="${k === PJ.jenis ? "on" : ""}" onclick="pjJenis('${k}')">${l}</button>`).join("")}</div>
    ${PJ.jenis === "lain" ? `<small class="js-catat">Tulis materinya di bawah. Peta tidak berubah; rapikan nanti di Peta Mengajar.</small>` : `${!PJ.pilih.length ? `<small class="js-catat">${PJ.rencana[0] === "cad" ? "Hari ini pertemuan cadangan: pilih materi yang perlu diulang." : "Belum ada materi terpilih untuk tanggal ini."}</small>` : ""}
      ${d.map((x) => `<div class="pj-tp"><div><b>TP ${_paE(x.no)} · ${_paE(x.j)}</b><small>${_paE(x.t)}</small></div><button type="button" onclick="pjTogel('${_paE(x.id)}')" aria-label="Hapus">✕</button></div>`).join("")}
      <select class="input" onchange="if(this.value)pjTogel(this.value)"><option value="">+ Pilih materi${d.length ? " lain" : ""}</option>${sisa.map((x) => `<option value="${_paE(x.id)}">TP ${_paE(x.no)} · ${_paE(x.j)}</option>`).join("")}</select>`}`;
  const ta = qs("jurnal-materi"); if (tulis && ta && PJ.jenis !== "lain") ta.value = d.length ? PJ.jenis + d.map((x) => `TP ${x.no} ${x.j}`).join("; ") : "";
  // mapel gabungan: bagian yang diajar ikut terpilih dari TP-nya (mapel-gabungan.js)
  const bg = [...new Set(d.map((x) => x.bg).filter(Boolean))], b = bg.length === 1 && PA_BAGIAN.find((x) => x[1] === bg[0]), subs = typeof subMapel === "function" ? subMapel(PJ.m) : [], s = b && subs.find((x) => b[3].test(x));
  if (s && JURNAL_CTX && typeof mgPilihSub === "function") mgPilihSub(s);
  _pjGambarCek();
}
function pjJenis(k) { const dari = PJ.jenis; PJ.jenis = k; if (k === "lain" && dari !== "lain") qs("jurnal-materi").value = ""; _pjGambar(k !== "lain"); if (k === "lain") qs("jurnal-materi").focus(); }
function pjTogel(id) { PJ.pilih = PJ.pilih.includes(id) ? PJ.pilih.filter((x) => x !== id) : [...PJ.pilih, id]; _pjGambar(); }
function _pjGambarCek() {
  const w = qs("pj-cek"); if (!w) return; const d = _pjDipilih(); if (!d.length || PJ.jenis === "lain") { w.innerHTML = ""; PJ.cek = false; return; }
  const R = PA_RUANG[STATE.ruang] || PA_RUANG.Pa, hadir = _pjHadir(), pct = _pjPct();
  w.innerHTML = `<div class="pj-cek"><div class="pj-tanya"><b>Apakah materi ini selesai hari ini?</b><span><button type="button" class="${PJ.cek ? "" : "on"}" onclick="pjCek(false)">Belum</button><button type="button" class="${PJ.cek ? "on" : ""}" onclick="pjCek(true)">Selesai, cek paham</button></span></div>
    ${!PJ.cek ? "" : `${d.map((x) => `<div class="pj-soal"><p>📖 <b>Literasi:</b> minta santri menjelaskan “${_paE(x.j)}” dengan kata sendiri.</p>${x.n ? `<p>🔢 <b>Numerasi:</b> ${_paE(x.n)}</p>` : ""}</div>`).join("")}
      <small>Ketuk nama yang <b>${_paE(R.belum.toLowerCase())}</b>. Yang tidak hadir tidak dihitung.</small>
      <div class="pj-santri">${hadir.map((s) => `<button type="button" class="${PJ.belum.has(s.id) ? "belum" : ""}" onclick="pjBelum('${_paE(s.id)}')">${_paE(s.nama)}</button>`).join("") || "Tidak ada santri hadir."}</div>
      ${pct == null ? "" : `<div class="pj-hasil ${pct < PA_BATAS ? "kurang" : "baik"}"><b>${pct}% paham</b> ${pct < PA_BATAS ? `Di bawah ${PA_BATAS}%. Sebaiknya diulang sebelum pindah materi.` : "Siap pindah ke materi berikutnya."}</div>`}
      ${pct != null && pct < PA_BATAS ? `<label class="pj-aksi"><input type="radio" name="pj-aksi" ${PJ.aksi === "ulang" ? "checked" : ""} onchange="PJ.aksi='ulang';_pjGambarCek()"> Ulangi di pertemuan berikutnya (peta digeser otomatis)</label>
        <label class="pj-aksi"><input type="radio" name="pj-aksi" ${PJ.aksi === "lanjut" ? "checked" : ""} onchange="PJ.aksi='lanjut';_pjGambarCek()"> Tetap lanjut, dengan alasan</label>${PJ.aksi === "lanjut" ? `<input class="input" placeholder="Alasan singkat" value="${_paE(PJ.alasan)}" oninput="PJ.alasan=this.value">` : ""}` : ""}`}</div>`;
}
function pjCek(v) { PJ.cek = v; _pjGambarCek(); }
function pjBelum(id) { if (PJ.belum.has(id)) PJ.belum.delete(id); else PJ.belum.add(id); _pjGambarCek(); }

// geser peta: TP diulang di pertemuan berikutnya, sisanya mundur; cadangan pertama dipakai lebih dulu
function _pjGeser(tgl, tanggal, ids) {
  const k = Object.keys(tgl).filter((x) => x.slice(0, 10) > tanggal).sort(); if (!k.length) return { tgl, jatuh: ids };
  const isi = k.map((x) => tgl[x]), c = isi.findIndex((v) => v[0] === "cad"); if (c >= 0) isi.splice(c, 1);
  isi.unshift([...ids].slice(0, 2)); const baru = { ...tgl }; k.forEach((x, i) => (baru[x] = isi[i]));
  const ada = new Set(Object.values(baru).flat()); return { tgl: baru, jatuh: isi.slice(k.length).flat().filter((x) => !["cad", "uh"].includes(x) && !ada.has(x)) };
}
async function _pjSimpan(s) {
  try {
    const isi = {}; s.d.forEach((x) => (isi[`${s.m}|${x.id}`] = { belum: s.belum, jml: s.jml, pct: s.pct, tgl: s.tgl, oleh: STATE.guruNama || "", lanjut: s.lanjut, t: Date.now() }));
    await _kvGabung(`paham:${s.th}:${s.sem}:${s.k}`, isi);
    if (!s.ulang) return;
    const kunci = `peta:${s.th}:${s.sem}:${s.k}`, p = ((await _kvAmbil(kunci, {})) || {})[s.m]; if (!p || !p.tgl) return;
    const g = _pjGeser(p.tgl, s.tgl, s.d.map((x) => x.id)); await _kvGabung(kunci, { [s.m]: { tgl: g.tgl } });
    const nama = g.jatuh.map((id) => (p.tp.find((x) => x.id === id) || {}).j).filter(Boolean);
    toast(nama.length ? `Peta digeser. Belum kebagian pertemuan: ${nama.join(", ")}` : "Peta digeser: materi diulang di pertemuan berikutnya", nama.length ? "warn" : "ok");
  } catch (e) { console.error(e); toast("Jurnal tersimpan, tetapi cek paham gagal disimpan: " + (e.message || e), "err"); }
}

// ── Pemasangan ──
(function () {
  if (typeof bukaFormJurnalUnified === "function") { const a = bukaFormJurnalUnified; bukaFormJurnalUnified = async function (opts) { PJ.aktif = false; const r = await a.apply(this, arguments); try { await _pjPasang(opts || {}); } catch (e) { console.warn("Peta-jurnal:", e); } return r; }; }
  if (typeof submitJurnal === "function") {
    const a = submitJurnal;
    submitJurnal = async function () {
      PJ.kirim = null;
      if (PJ.aktif && qs("pj-panel") && PJ.jenis !== "lain") {
        const d = _pjDipilih(); if (!d.length) { toast("Pilih materi dari peta (atau pilih ✏️ Lainnya)", "err"); return; }
        if (PJ.cek) {
          const pct = _pjPct(), kurang = pct != null && pct < PA_BATAS; if (pct == null) { toast("Tidak ada santri hadir untuk dicek", "err"); return; }
          if (kurang && PJ.aksi === "lanjut" && PJ.alasan.trim().length < 4) { toast("Tulis alasan melanjutkan materi", "err"); return; }
          const hadir = _pjHadir(); PJ.kirim = { d, th: PJ.th, sem: PJ.sem, tgl: PJ.tgl, k: PJ.k, m: PJ.m, jml: hadir.length, pct, belum: hadir.filter((s) => PJ.belum.has(s.id)).map((s) => s.id), lanjut: kurang && PJ.aksi === "lanjut" ? PJ.alasan.trim() : "", ulang: kurang && PJ.aksi === "ulang" };
        }
      }
      try { return await a.apply(this, arguments); } finally { PJ.kirim = null; } // gagal validasi → jangan terbawa ke jurnal lain
    };
  }
  // disimpan hanya setelah jurnalnya benar-benar tersimpan
  const susul = (asli) => async function () { const s = PJ.kirim; PJ.kirim = null; const r = await asli.apply(this, arguments); if (s) await _pjSimpan(s); return r; };
  if (typeof apiSimpanJurnal === "function") apiSimpanJurnal = susul(apiSimpanJurnal);
  if (typeof apiKirimPengajuanJurnalTerlambat === "function") apiKirimPengajuanJurnalTerlambat = susul(apiKirimPengajuanJurnalTerlambat);
  if (typeof buatDeskripsiOtomatis === "function") {
    const a = buatDeskripsiOtomatis;
    buatDeskripsiOtomatis = function (materi, metode) {
      materi = String(materi || "").replace(/^[^:;]{2,30}:\s*(?=(Mengulang |Penugasan |Ulangan Harian )?TP\s)/, ""); const m = materi.match(/^(Mengulang |Penugasan |Ulangan Harian )?TP\s+[A-Za-z]*\d+\s/); if (!m) return a.apply(this, arguments);
      const isi = _jsDaftar(String(materi).slice((m[1] || "").length).split(/\s*;\s*/).map((s) => s.replace(/^TP\s+[A-Za-z]*\d+\s+/, "")).filter(Boolean));
      const keg = [...new Set((metode || []).map((x) => (typeof _KEGIATAN_METODE !== "undefined" && _KEGIATAN_METODE[String(x).toLowerCase().trim()]) || String(x).toLowerCase().trim()))], lewat = keg.length ? ` melalui ${_jsDaftar(keg)}` : "";
      return m[1] === "Ulangan Harian " ? `Santri mengerjakan ulangan harian tentang ${isi}.` : m[1] === "Penugasan " ? `Santri mengerjakan tugas tentang ${isi}.` : m[1] ? `Mengulang ${isi} agar santri lebih paham${lewat}.` : `Membahas ${isi}${lewat}.`;
    };
  }
})();
