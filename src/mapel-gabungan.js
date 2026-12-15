// ============================================================
//  MAPEL GABUNGAN (mis. "Geografi/Sosiologi/Ekonomi", "PPKN/Sejarah")
//  • Jurnal: guru WAJIB memilih mapel yang diajar hari itu → materi disimpan berawalan "Sosiologi: …"
//  • CP Otomatis tiap bagian hanya memakai jurnal bagian itu (tidak lagi tercampur Geografi/Ekonomi)
//  • Jurnal lama tanpa awalan ditebak dari kata kunci; yang tidak jelas TIDAK dipakai (bisa diperbaiki di
//    "Lihat & Perbaiki Jurnal" dengan menambah awalan nama mapel).
// ============================================================
const MG_KATA = {
  Geografi: /geografi|geografis|letak|peta|pemetaan|flora|fauna|sumber\s*daya\s*alam|\bsda\b|litosfer|atmosfer|hidrosfer|biosfer|iklim|cuaca|bumi|penduduk|kependudukan|mitigasi|bencana|tata\s*ruang|wilayah|astronomis|geologis|hutan|tanah|lahan/i,
  Sosiologi: /sosiologi|sosial|masyarakat|interaksi|kelompok|lembaga\s*sosial|norma|nilai\s*sosial|sosialisasi|konflik|integrasi|mobilitas|stratifikasi|perubahan\s*sosial|penyimpangan|kearifan\s*lokal|budaya/i,
  Ekonomi: /ekonomi|pendapatan|pertumbuhan|kesenjangan|pasar|permintaan|penawaran|uang|bank|inflasi|produksi|konsumsi|distribusi|apbn|pajak|koperasi|akuntansi|kebutuhan|kelangkaan|harga|investasi/i,
  Sejarah: /sejarah|kerajaan|kolonial|penjajah|kemerdekaan|proklamasi|pergerakan|praaksara|zaman|peradaban|hindu|buddha|islam\s*di\s*indonesia|voc|pahlawan/i,
  PPKN: /ppkn|pkn|pancasila|kewarganegaraan|uud|konstitusi|norma\s*hukum|demokrasi|hak\s*asasi|ham\b|bhinneka|nkri|wawasan\s*nusantara|lembaga\s*negara/i,
  Biologi: /biologi|sel\b|jaringan|organ|ekosistem|makhluk\s*hidup|genetika|evolusi|tumbuhan|hewan|virus|bakteri/i,
  Fisika: /fisika|gerak|gaya|energi|listrik|magnet|gelombang|optik|suhu|kalor|tekanan|newton|vektor|besaran|satuan/i,
  Kimia: /kimia|atom|molekul|unsur|senyawa|reaksi|larutan|asam|basa|ikatan\s*kimia|stoikiometri|mol\b/i,
};
const _mgBersih = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
// Awalan eksplisit: "Sosiologi: …" · "[Sosiologi] …" · "Sosiologi - …"
function mgAwalan(teks, subs) {
  const t = String(teks || "").trim();
  for (const s of subs) {
    const re = new RegExp("^\\s*\\[?\\s*" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\]?\\s*[:\\-–]\\s*|^\\s*\\[\\s*" + s + "\\s*\\]\\s*", "i");
    if (re.test(t)) return { sub: s, sisa: t.replace(re, "").trim() };
  }
  return null;
}
// Bagian mana sebuah materi jurnal: awalan → nama mapel disebut → kata kunci. null = tidak jelas.
function mgTebakSub(teks, subs) {
  if (!subs || !subs.length) return null;
  const a = mgAwalan(teks, subs); if (a) return a.sub;
  const t = String(teks || "");
  const sebut = subs.filter((s) => new RegExp("\\b" + s + "\\b", "i").test(t));
  if (sebut.length === 1) return sebut[0];
  const skor = subs.map((s) => { const k = Object.keys(MG_KATA).find((x) => _mgBersih(x) === _mgBersih(s)); const m = k ? t.match(new RegExp(MG_KATA[k].source, "gi")) : null; return [s, m ? m.length : 0]; }).sort((x, y) => y[1] - x[1]);
  return skor[0][1] > 0 && skor[0][1] > (skor[1]?.[1] || 0) ? skor[0][0] : null;
}

// ── CP Otomatis: hanya jurnal milik bagian yang dibuka ──
(function () {
  if (typeof _ncTemaDari !== "function") return;
  const asli = _ncTemaDari;
  _ncTemaDari = function (rows, sub) {
    if (!sub) return asli(rows, sub);
    const subs = typeof subMapel === "function" ? subMapel(qs("nl-mapel")?.value) : [];
    if (!subs.length) return asli(rows, sub);
    const milik = (rows || []).filter((r) => mgTebakSub(r.materi_pokok, subs) === sub)
      .map((r) => ({ ...r, materi_pokok: mgAwalan(r.materi_pokok, subs)?.sisa ?? r.materi_pokok }));
    NC.mgTakJelas = (rows || []).filter((r) => r.materi_pokok && !mgTebakSub(r.materi_pokok, subs)).length;
    return asli(milik, "");
  };
  // keterangan di jendela CP Otomatis
  const gambar = _ncGambarModal;
  _ncGambarModal = function () {
    const h = gambar.apply(this, arguments);
    const sub = typeof _ncSub === "function" ? _ncSub() : "";
    const box = document.querySelector(".nc-chip-baris, .nc-kosong");
    if (sub && box && !document.querySelector(".mg-ket")) {
      const d = document.createElement("div"); d.className = "mg-ket";
      d.innerHTML = `📚 Hanya materi jurnal <b>${escapeHtml(sub)}</b> yang dipakai.${NC.mgTakJelas ? ` <b>${NC.mgTakJelas} jurnal</b> belum jelas mapelnya — buka <b>Lihat &amp; Perbaiki Jurnal</b> lalu awali materinya dengan nama mapel, mis. <i>${escapeHtml(sub)}: Interaksi Sosial</i>.` : ""}`;
      box.before(d);
    }
    return h;
  };
})();

// ── Form Jurnal: pilih mapel yang diajar hari ini (wajib untuk mapel gabungan) ──
function _mgSubsJurnal() {
  if (typeof JURNAL_CTX === "undefined" || !JURNAL_CTX || JURNAL_CTX.mengawas) return [];
  const id = (typeof JURNAL_CTX !== "undefined" && JURNAL_CTX) ? (JURNAL_CTX.mapelId || JURNAL_CTX.perbaikanSesi?.mapel_id) : null;
  return id && typeof subMapel === "function" ? subMapel(id) : [];
}
function mgPilihSub(s) {
  JURNAL_CTX.mgSub = s;
  document.querySelectorAll(".mg-pilih button").forEach((b) => b.classList.toggle("on", b.dataset.s === s));
  document.querySelector(".mg-pilih")?.classList.remove("galat");
}
function _mgPasang() {
  const ta = qs("jurnal-materi"); if (!ta || document.querySelector(".mg-pilih")) return;
  const subs = _mgSubsJurnal(); if (!subs.length) return;
  const awal = mgAwalan(ta.value, subs);
  if (awal) { JURNAL_CTX.mgSub = awal.sub; ta.value = awal.sisa; } else JURNAL_CTX.mgSub = mgTebakSub(ta.value, subs) || "";
  const d = document.createElement("div"); d.className = "mg-pilih";
  d.innerHTML = `<b>📚 Hari ini mengajar mapel apa? <em>wajib</em></b><div>${subs.map((s) => `<button type="button" data-s="${escapeHtml(s)}" class="${s === JURNAL_CTX.mgSub ? "on" : ""}" onclick="mgPilihSub(this.dataset.s)">${escapeHtml(s)}</button>`).join("")}</div><small>Mapel ini gabungan. Pilihan ini memisahkan materi, nilai, dan CP tiap mapel di rapor.</small>`;
  ta.closest(".field")?.before(d);
}
new MutationObserver(() => { if (qs("jurnal-materi") && !document.querySelector(".mg-pilih")) _mgPasang(); }).observe(document.documentElement, { childList: true, subtree: true });
["submitJurnal", "submitPerbaikanAbsen"].forEach((nama) => {
  const asli = window[nama]; if (typeof asli !== "function") return;
  window[nama] = async function () {
    const subs = _mgSubsJurnal(), ta = qs("jurnal-materi");
    if (subs.length && ta && document.querySelector(".mg-pilih")) {
      if (!JURNAL_CTX.mgSub) { document.querySelector(".mg-pilih")?.classList.add("galat"); document.querySelector(".mg-pilih")?.scrollIntoView({ block: "center", behavior: "smooth" }); toast("Pilih dulu mapel yang diajar hari ini (" + subs.join(" / ") + ")", "err"); return; }
      const v = ta.value.trim(), lama = mgAwalan(v, subs);
      if (v) ta.value = `${JURNAL_CTX.mgSub}: ${lama ? lama.sisa : v}`;
      try { return await asli.apply(this, arguments); }
      finally { const t2 = qs("jurnal-materi"); if (t2) { const a = mgAwalan(t2.value, subs); if (a) t2.value = a.sisa; } }
    }
    return asli.apply(this, arguments);
  };
});

(function () {
  const st = document.createElement("style");
  st.textContent = `.mg-pilih{border:1.5px solid #c7d2fe;background:#eef2ff;border-radius:14px;padding:10px 12px;margin-bottom:12px}
.mg-pilih.galat{border-color:#dc2626;background:#fef2f2;animation:mgGoyang .3s 2}
.mg-pilih b{font-size:13px}.mg-pilih em{font-style:normal;font-size:10.5px;background:#dc2626;color:#fff;border-radius:99px;padding:1px 7px;margin-left:4px}
.mg-pilih div{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 6px}.mg-pilih button{border:1.5px solid #a5b4fc;background:#fff;color:#3730a3;border-radius:99px;padding:6px 14px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}
.mg-pilih button.on{background:#4f46e5;border-color:#4f46e5;color:#fff}.mg-pilih small{color:#64748b;font-size:11px}
.mg-ket{font-size:12px;color:#334155;background:#f1f5f9;border-radius:10px;padding:7px 10px;margin:6px 0}
@keyframes mgGoyang{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}`;
  document.head.appendChild(st);
})();
