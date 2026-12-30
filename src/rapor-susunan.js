// ============================================================
//  SUSUNAN RAPOR UMUM — baris "Kelompok Mata Pelajaran Umum" & "Muatan Pemberdayaan dan Keterampilan"
//  mengikuti FORMAT RAPOR SEKOLAH, bukan sekadar daftar mapel di Kurikulum.
//  • Satu baris rapor bisa bersumber dari: satu mapel, satu BAGIAN mapel gabungan (PPKN dari "PPKN/Seni Budaya"),
//    atau beberapa mapel sekaligus (Biologi + Fisika + Kimia → "Ilmu Pengetahuan Alam") — nilainya dirata-rata.
//  • Baris yang sumbernya belum ditentukan → tanda kuning di pengaturan, tercetak "-" (tidak dikarang).
//  • Mapel yang dipakai kelas (jadwal / ada nilai) tapi belum masuk baris mana pun ikut ditambahkan di akhir,
//    supaya tidak ada nilai yang hilang dari rapor.
//  • Capaian per bagian mapel gabungan disimpan di capaian_pembelajaran dengan penanda [[Nama Bagian]].
//  Data: kuliah_pengaturan "rapor:susunan" (per ruang) → { A|B|C: [{ g:"u"|"p", nama, src:["<mapelId>"|"<mapelId>::<Bagian>"] }] }
// ============================================================
const RS = { data: null, dipakai: {} };
const _RS_KV = "rapor:susunan";
const _rsPaket = (namaKelas) => (typeof paketDariNamaKelas === "function" && paketDariNamaKelas(namaKelas)) || "A";
const _rsNorm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// ── Capaian per bagian mapel gabungan ──
// "[[PPKN]] teks…\n[[Seni Budaya]] teks…"  (teks tanpa penanda = capaian lama bersama)
function _cpPecah(teks) {
  const s = String(teks || ""), out = { _: "" };
  const re = /\[\[([^\]]+)\]\]/g; let m, akhir = 0, kunci = "_";
  while ((m = re.exec(s))) { out[kunci] = ((out[kunci] || "") + s.slice(akhir, m.index)).trim(); kunci = m[1].trim(); akhir = re.lastIndex; }
  out[kunci] = ((out[kunci] || "") + s.slice(akhir)).trim();
  return out;
}
function cpSub(teks, sub) { const p = _cpPecah(teks); return sub ? (p[sub] != null && p[sub] !== "" ? p[sub] : p._) : teks || ""; }
function cpPasangSub(teks, sub, isi) {
  const p = _cpPecah(teks); p[sub] = String(isi || "").trim();
  return [p._, ...Object.keys(p).filter((k) => k !== "_" && p[k]).map((k) => `[[${k}]] ${p[k]}`)].filter(Boolean).join("\n");
}
function cpTampil(teks) {
  const p = _cpPecah(teks), bagian = Object.keys(p).filter((k) => k !== "_" && p[k]);
  if (!bagian.length) return p._ || "";
  return [p._, ...bagian.map((k) => `${k}: ${p[k]}`)].filter(Boolean).join("\n");
}

// ── Data ──
async function _rsMuat(paksa) {
  if (!RS.data || paksa) RS.data = (await _kvAmbil(_RS_KV, {}).catch(() => ({}))) || {};
  return RS.data;
}
// mapel yang dipakai kelas: dari jadwal pelajaran kelas itu + mapel yang sudah punya nilai
async function _rsDipakai(kelasId) {
  if (RS.dipakai[kelasId]) return RS.dipakai[kelasId];
  const set = new Set();
  try { const r = await supa.from("jadwal_pelajaran").select("mapel_id").eq("kelas_id", kelasId); (r.data || []).forEach((x) => x.mapel_id && set.add(x.mapel_id)); } catch (e) {}
  return (RS.dipakai[kelasId] = set);
}
const _rsMapel = (id) => (LOOKUP.mapel || []).find((m) => m.id === id);
const _rsCocokPaket = (m, paket) => paket === "A" || (paket === "B" ? m.paket_b : paket === "C" ? m.paket_c : true);
function _rsLabelSrc(src) {
  if (src === "manual") return "✍️ Diisi Wali Kelas";
  const [id, sub] = String(src).split("::"), m = _rsMapel(id);
  if (!m) return "(mapel terhapus)";
  return sub ? `${sub} (bagian ${m.nama_mapel})` : m.nama_mapel;
}

// Susunan otomatis lama: alias diniyyah (Aqidah → PAI) + mapel umum + pemberdayaan — kini hanya mapel yang dipakai kelas
function _rsOtomatis(paket, dipakai) {
  const pakai = (m) => _rsCocokPaket(m, paket) && (!dipakai.size || dipakai.has(m.id));
  const alias = (LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah && m.alias_rapor_umum && pakai(m));
  const idAlias = new Set(alias.map((m) => m.id)), urut = (a, b) => a.nama_mapel.localeCompare(b.nama_mapel, "id");
  const umum = (LOOKUP.mapel || []).filter((m) => m.masuk_umum && m.kategori !== "pemberdayaan" && pakai(m) && !idAlias.has(m.id)).sort(urut);
  const daya = (LOOKUP.mapel || []).filter((m) => m.masuk_umum && m.kategori === "pemberdayaan" && pakai(m) && !idAlias.has(m.id)).sort(urut);
  return [...alias.map((m) => ({ g: "u", nama: m.alias_rapor_umum, src: [m.id] })), ...umum.map((m) => ({ g: "u", nama: m.nama_mapel, src: [m.id] })), ...daya.map((m) => ({ g: "p", nama: m.nama_mapel, src: [m.id] }))];
}

// Susunan FORMAT RAPOR SEKOLAH (Lembar Isi Mata Pelajaran) — sumber ditebak dari nama mapel; yang tidak ketemu dibiarkan kosong (kuning)
const RS_FORMAT = [
  ["u", "Pendidikan Agama Islam dan Budi Pekerti", /^(pai|pendidikanagama|agamaislam)/, "alias"],
  ["u", "Pendidikan Pancasila", /^(ppkn|pkn|pancasila|pendidikanpancasila)/],
  ["u", "Bahasa Indonesia", /^bahasaindonesia$/],
  ["u", "Matematika", /^matematika$/],
  ["u", "Ilmu Pengetahuan Alam", /^(ipa|ipas|biologi|fisika|kimia|ilmupengetahuanalam)/, "ipa"],
  ["u", "Ilmu Pengetahuan Sosial", /^(ips|ekonomi|geografi|sosiologi|ilmupengetahuansosial)/, "ips"],
  ["u", "Pendidikan Jasmani Olahraga dan Kesehatan", /^(pjok|penjas|pendidikanjasmani|olahraga)/],
  ["u", "Seni Budaya", /^(senibudaya|sbdp|seni)/],
  ["u", "Bahasa Inggris", /^bahasainggris$/],
  ["u", "Muatan Lokal", /^(muatanlokal|mulok)/],
  ["p", "Pemberdayaan", /^pemberdayaan/],
  ["p", "Keterampilan", /^(keterampilan|tik|informatika|prakarya|mediakreatif)/, "daya"],
];
function _rsKandidat(paket, dipakai) {
  // semua sumber yang mungkin: mapel utuh + tiap bagian mapel gabungan
  const out = [];
  (LOOKUP.mapel || []).filter((m) => _rsCocokPaket(m, paket) && (m.masuk_umum || m.alias_rapor_umum)).forEach((m) => {
    const dp = !dipakai.size || dipakai.has(m.id);
    out.push({ src: m.id, nama: m.nama_mapel, m, dp });
    (typeof subMapel === "function" ? subMapel(m.id) : []).forEach((s) => out.push({ src: `${m.id}::${s}`, nama: s, m, dp, sub: s }));
  });
  return out;
}
function _rsFormatSekolah(paket, dipakai) {
  const kand = _rsKandidat(paket, dipakai), dp = kand.filter((k) => k.dp);
  const nama = (k) => _rsNorm(k.nama);
  const panjang = (x) => (typeof _SINGKATAN_SUB !== "undefined" && _SINGKATAN_SUB[x.trim().toLowerCase()]) || x.trim(); // "Ek" → "Ekonomi"
  const bagianSains = (re) => dp.filter((k) => !k.sub && k.m.nama_mapel.includes("/") && k.m.nama_mapel.split("/").every((x) => re.test(_rsNorm(panjang(x)))));
  return RS_FORMAT.map(([g, label, re, jenis]) => {
    let src = [];
    if (jenis === "alias") {
      const a = dp.filter((k) => !k.sub && k.m.masuk_diniyyah && k.m.alias_rapor_umum && re.test(_rsNorm(k.m.alias_rapor_umum)));
      src = (a.length ? a : dp.filter((k) => !k.sub && re.test(nama(k)))).slice(0, 1).map((k) => k.src);
    } else if (jenis === "ipa" || jenis === "ips") {
      // mapel gabungan sains/sosial utuh ("Biologi/Kimia/Fisika") → satu baris; kalau tidak ada, mapel-mapel tunggalnya dirata-rata
      const gab = bagianSains(re);
      src = gab.length ? [gab[0].src] : dp.filter((k) => !k.sub && !k.m.nama_mapel.includes("/") && re.test(nama(k))).map((k) => k.src);
    } else if (jenis === "daya") {
      const d = dp.filter((k) => !k.sub && k.m.kategori === "pemberdayaan");
      src = (d.length ? d : dp.filter((k) => !k.sub && re.test(nama(k)))).slice(0, 1).map((k) => k.src);
    } else {
      const tunggal = dp.filter((k) => !k.sub && !k.m.nama_mapel.includes("/") && re.test(nama(k)));
      const bagian = dp.filter((k) => k.sub && re.test(nama(k)));
      src = (tunggal.length ? tunggal : bagian).slice(0, 1).map((k) => k.src);
    }
    if (jenis === "ipa" || jenis === "ips") label += src.length === 1 && _rsMapel(src[0])?.nama_mapel.includes("/") ? ` (${_rsMapel(src[0]).nama_mapel.split("/").map(panjang).sort().join(", ")})` : "";
    return { g, nama: label, src };
  });
}
// Susunan FORMAT RAPOR PAKET A (berkas "FORMAT RAPOR Terbaru"): urutan & nama baris sama; IPAS hanya untuk kelas yang memakainya.
// Sumber = mapel tunggal di jadwal + bagian mapel gabungannya; Mulok, Pemberdayaan, Keterampilan diisi wali kelas.
const RS_FORMAT_A = [
  ["u", "Pendidikan Agama Islam dan Budi Pekerti", /^(pai|pendidikanagama|agamaislam)/],
  ["u", "Pendidikan Pancasila", /^(ppkn|pkn|pancasila|pendidikanpancasila)/],
  ["u", "Bahasa Indonesia", /^bahasaindonesia$/],
  ["u", "Matematika", /^matematika$/],
  ["u", "Ilmu Pengetahuan Alam dan Sosial", /^(ipas|ipa|ips)$/, "ipas"],
  ["u", "Pendidikan Jasmani Olahraga dan Kesehatan", /^(pjok|penjas|pendidikanjasmani)/],
  ["u", "Seni Budaya", /^(senibudaya|sbdp)/],
  ["u", "Bahasa Inggris", /^bahasainggris$/],
  ["u", "Muatan Lokal", /^(muatanlokal|mulok)/, "wali"],
  ["p", "Pemberdayaan", /^pemberdayaan/, "wali"],
  ["p", "Keterampilan", /^(keterampilan|prakarya)/, "wali"],
];
function _rsFormatA(dipakai) {
  const kand = _rsKandidat("A", dipakai).filter((k) => k.sub || !k.m.nama_mapel.includes("/"));
  return RS_FORMAT_A.map(([g, nama, re, jenis]) => {
    const c = kand.filter((k) => re.test(_rsNorm(k.nama))), dp = c.filter((k) => k.dp);
    let src = (dp.length ? dp : jenis === "ipas" ? [] : c.filter((k) => !k.sub)).map((k) => k.src);
    if (jenis === "ipas" && !src.length) return null;
    if (jenis === "wali" && !src.length) src = ["manual"];
    else if (dipakai.size && !dp.length) src = [...src, "manual"]; // belum ada di jadwal kelas ini (mis. PJOK kelas 1) → wali kelas bisa mengisi
    return { g, nama, src };
  }).filter(Boolean);
}
function _rsBawaan(paket, dipakai) {
  if (STATE.ruang === "A" && paket === "A") return _rsFormatA(dipakai);
  return STATE.ruang === "Pa" && (paket === "B" || paket === "C") ? _rsFormatSekolah(paket, dipakai) : _rsOtomatis(paket, dipakai);
}

// Mapel/bagian yang dipakai kelas tapi tidak tercakup baris mana pun → ditambahkan (supaya nilai tidak hilang)
function _rsTambahSisa(baris, paket, dipakai, nilaiMapelIds) {
  const tercakup = new Set(baris.flatMap((b) => b.src || []));
  const tercakupUtuh = new Set([...tercakup].filter((s) => !s.includes("::")));
  const sisa = [];
  (LOOKUP.mapel || []).filter((m) => m.masuk_umum && _rsCocokPaket(m, paket) && (dipakai.has(m.id) || nilaiMapelIds.has(m.id))).forEach((m) => {
    if (tercakupUtuh.has(m.id)) return;
    if (paket === "A" && m.kategori === "diniyyah") return; // Bahasa Arab tercetak di Rapor Qur'an, Abaca tidak ada di format rapor
    const subs = typeof subMapel === "function" ? subMapel(m.id) : [];
    const subTercakup = subs.filter((s) => tercakup.has(`${m.id}::${s}`));
    if (!subTercakup.length) { sisa.push({ g: m.kategori === "pemberdayaan" ? "p" : "u", nama: m.nama_mapel, src: [m.id], tambahan: true }); return; }
    subs.filter((s) => !subTercakup.includes(s) && !(paket === "A" && /^abaca$/i.test(s))).forEach((s) => sisa.push({ g: m.kategori === "pemberdayaan" ? "p" : "u", nama: s, src: [`${m.id}::${s}`], tambahan: true }));
  });
  return [...baris, ...sisa];
}

// Siapkan susunan untuk satu kelas (dipanggil sekali per kelas sebelum menggambar/cetak)
const _rsKvManual = (kelasId, semester, tahun) => `rapor:manual:${kelasId}:${semester}:${tahun}`;
async function rsSiapkan(kelas, nilaiKelas, opsi = {}) {
  await _rsMuat();
  const paket = _rsPaket(kelas?.nama_kelas), dipakai = kelas?.id ? await _rsDipakai(kelas.id) : new Set();
  const atur = (kelas?.id && RS.data?.["k:" + kelas.id]) || RS.data?.[paket]; // susunan khusus kelas didahulukan
  const baris = Array.isArray(atur) && atur.length ? atur : _rsBawaan(paket, dipakai);
  const nilaiIds = new Set((nilaiKelas || []).map((n) => n.mapel_id));
  let semua = _rsTambahSisa(baris, paket, dipakai, nilaiIds);
  // susunan tersimpan berlaku untuk semua kelas Paket A; baris IPAS dilewati di kelas yang tidak memakainya (kelas 1–2)
  if (paket === "A" && STATE.ruang === "A" && (dipakai.size || _rcAngkaKelas(kelas?.nama_kelas) <= 2)) semua =
 semua.filter((b) => !/pengetahuan alam|ipas/i.test(b.nama) || !(b.src || []).length || b.src.some((s) => s === "manual" || dipakai.has(s.split("::")[0]) || nilaiIds.has(s.split("::")[0])));
  let manual = {};
  if (kelas?.id && opsi.semester && opsi.tahun && semua.some((b) => (b.src || []).includes("manual"))) manual = (await _kvAmbil(_rsKvManual(kelas.id, opsi.semester, opsi.tahun), {}).catch(() => ({}))) || {};
  // templat CP Otomatis (per kelas × mapel × bagian) — pengganti bila CP santri kosong / belum diisi sungguhan (mis. "Isi")
  let cpTpl = {};
  if (kelas?.id && opsi.semester && opsi.tahun) cpTpl = (await _kvAmbil(`cp:nilai:${opsi.tahun}:${opsi.semester}`, {}).catch(() => ({}))) || {};
  return { paket, dipakai, diatur: Array.isArray(atur) && atur.length > 0, baris: semua, manual, cpTpl, kelasId: kelas?.id, semester: opsi.semester, tahun: opsi.tahun };
}
// Baris rapor satu santri → { u:[{nama, na, cp, belum}], p:[…] }   na = nilai akhir (angka) atau null
// CP yang dianggap belum diisi sungguhan: kosong atau terlalu pendek (mis. "Isi", "-", "cp")
const _rsCpKosong = (t) => String(t || "").replace(/\s+/g, " ").trim().length < 15;
// CP satu bagian (atau mapel biasa bila sub = ""): CP santri bila sudah diisi, bila belum → templat CP Otomatis sesuai nilai
function _rsCpBagian(ctx, row, sub) {
  const sendiri = sub ? _cpPecah(row.capaian_pembelajaran)[sub] : _cpPecah(row.capaian_pembelajaran)._;
  if (!_rsCpKosong(sendiri)) return String(sendiri).trim();
  const tpl = ctx.cpTpl?.[`${row.kelas_id || ctx.kelasId}|${row.mapel_id}|${sub || ""}`];
  const n = hitungNilaiAkhir(sub ? lensaSub(row, sub) : row)?.nilaiAkhir;
  if (!tpl || !(n > 0)) return "";
  const b = tpl.batas || [90, 80], k = n >= b[0] ? "sb" : n >= b[1] ? "b" : "c";
  return String(tpl[k] || "").trim();
}
// Bagian mapel gabungan yang benar-benar punya nilai di baris ini, urut sesuai nama mapel (Geografi/Sosiologi/Ekonomi)
function _rsBagianRow(row) {
  const ada = []; (_KOMP_NILAI || []).forEach((k) => (row[k] || []).forEach((x) => { if (x && x.sub && !ada.includes(x.sub)) ada.push(x.sub); }));
  Object.keys(_cpPecah(row.capaian_pembelajaran)).forEach((k) => { if (k !== "_" && !ada.includes(k)) ada.push(k); });
  const nama = String((LOOKUP.mapel || []).find((m) => m.id === row.mapel_id)?.nama_mapel || "").toLowerCase();
  const pos = (b) => { const i = nama.indexOf(b.toLowerCase().slice(0, 2)); return i < 0 ? 999 : i; };
  return ada.sort((a, b) => pos(a) - pos(b));
}
// CP utuh satu mapel untuk rapor: mapel gabungan → "Geografi: …\nSosiologi: …\nEkonomi: …" (tiap bagian dari CP-nya sendiri)
function _rsCpMapel(ctx, row) {
  const bagian = _rsBagianRow(row);
  if (!bagian.length) { const c = _rsCpBagian(ctx, row, ""); return c || (_rsCpKosong(row.capaian_pembelajaran) ? "" : cpTampil(row.capaian_pembelajaran)); }
  const isi = bagian.map((b) => [b, _rsCpBagian(ctx, row, b)]).filter(([, t]) => t);
  const umum = _cpPecah(row.capaian_pembelajaran)._;
  return [_rsCpKosong(umum) ? "" : umum, ...isi.map(([b, t]) => `${b}: ${t}`)].filter(Boolean).join("\n");
}
function rsBaris(ctx, nilaiSiswa, siswaId) {
  const sid = siswaId || (nilaiSiswa || [])[0]?.siswa_id;
  const cari = (id) => (nilaiSiswa || []).find((n) => n.mapel_id === id);
  const isi = (b) => {
    const nilai = [], cp = [], dari = [];
    (b.src || []).forEach((src) => {
      if (src === "manual") {
        const m = ctx.manual?.[sid]?.[b.nama]; if (!m) return;
        // "dari": wali kelas mengambil nilai santri ini dari mapel lain → nilai selalu ikut nilai terbaru mapel itu, capaian boleh diubah
        let n = Number(m.n) || 0, cpDari = "";
        if (m.dari) { const [id, sub] = String(m.dari).split("::"), row = cari(id); if (row) { const na = hitungNilaiAkhir(sub ? lensaSub(row, sub) : row)?.nilaiAkhir; if (na > 0) n = na; cpDari = sub ? cpSub(row.capaian_pembelajaran, sub) : cpTampil(row.capaian_pembelajaran); } }
        if (n > 0) nilai.push(n);
        const c = m.cp || cpDari; if (c && !cp.includes(c)) cp.push(c);
        if (m.dari) dari.push(m.dariNama || _rsLabelSrc(m.dari));
        return;
      }
      const [id, sub] = String(src).split("::"), row = cari(id); if (!row) return;
      const na = hitungNilaiAkhir(sub ? lensaSub(row, sub) : row)?.nilaiAkhir;
      if (na > 0) nilai.push(na);
      const c = sub ? _rsCpBagian(ctx, row, sub) || (_rsCpKosong(cpSub(row.capaian_pembelajaran, sub)) ? "" : cpSub(row.capaian_pembelajaran, sub)) : _rsCpMapel(ctx, row);
      if (c && !cp.includes(c)) cp.push(c);
    });
    const na = nilai.length ? Math.round((nilai.reduce((a, v) => a + v, 0) / nilai.length) * 10) / 10 : null;
    return { nama: b.nama, na, cp: _rsRingkasCp(cp), belum: !(b.src || []).length, tambahan: !!b.tambahan, manual: (b.src || []).includes("manual"), dari };
  };
  const semua = ctx.baris.map(isi);
  return { u: semua.filter((_, i) => ctx.baris[i].g !== "p"), p: semua.filter((_, i) => ctx.baris[i].g === "p") };
}

// ── Pengaturan: ⚙️ Susunan Rapor (Admin & Kepala Sekolah) ──
const RSE = { paket: null, baris: [], kelas: null };
async function bukaSusunanRapor(paketAwal) {
  if (typeof _rwkBolehAtur === "function" && !_rwkBolehAtur()) { toast(t("njBbHak"), "err"); return; }
  RSE.muat = true; RSE.ubah = false; RSE.target = ""; _rseGambar();
  try {
    await ensureLookups(); await _rsMuat(true);
    const paketAda = [...new Set((LOOKUP.kelas || []).map((k) => _rsPaket(k.nama_kelas)))].sort();
    RSE.paket = paketAwal && paketAda.includes(paketAwal) ? paketAwal : paketAda[0] || "A";
    await _rseMuatPaket();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); if (njAda("susunan")) closeModal(); }
}
async function _rseMuatPaket(arah) {
  const kelasPaket = (LOOKUP.kelas || []).filter((k) => _rsPaket(k.nama_kelas) === RSE.paket);
  const dipakai = new Set();
  for (const k of kelasPaket) (await _rsDipakai(k.id)).forEach((id) => dipakai.add(id));
  RSE.dipakai = dipakai;
  if (RSE.target && !kelasPaket.some((k) => k.id === RSE.target)) RSE.target = "";
  const milik = RS.data?.[RSE.target ? "k:" + RSE.target : RSE.paket], paketAtur = RS.data?.[RSE.paket];
  const atur = Array.isArray(milik) && milik.length ? milik : Array.isArray(paketAtur) && paketAtur.length ? paketAtur : null;
  RSE.diatur = Array.isArray(milik) && milik.length > 0;
  RSE.baris = _rsTambahSisa(JSON.parse(JSON.stringify(atur || _rsBawaan(RSE.paket, dipakai))), RSE.paket, dipakai, new Set()); RSE.muat = RSE.ubah = false; if (!njAda("susunan")) return; if (arah) return gkGeser(() => [qs("rj-su")], _rseGambar, arah);
  _rseGambar();
}
const _rseLbl = (s) => { if (s === "manual") return t("njDiWk"); const [id, sub] = String(s).split("::"), m = _rsMapel(id); return !m ? t("rjSuHl") : sub ? `<bdi>${escapeHtml(sub)}</bdi> · ${brT("nhBagian", `<bdi>${escapeHtml(m.nama_mapel)}</bdi>`)}` : `<bdi>${escapeHtml(m.nama_mapel)}</bdi>`; };
const _rseNama = () => (RSE.target ? brKelasNama((LOOKUP.kelas || []).find((k) => k.id === RSE.target)?.nama_kelas || "") : brT("rjPaket", RSE.paket));
function _rseGambar() {
  if (RSE.muat) return njLukis("susunan", njKp("papan", t("nhSus"), t("rjSuK")) + loadingHTML());
  const e = escapeHtml, K = (LOOKUP.kelas || []).filter((k) => _rsPaket(k.nama_kelas) === RSE.paket), paketAda = [...new Set((LOOKUP.kelas || []).map((k) => _rsPaket(k.nama_kelas)))].sort(), kand = _rsKandidatSemua(RSE.paket, RSE.dipakai), belum = RSE.baris.filter((b) => !(b.src || []).length).length, khusus = (id) => !!RS.data?.["k:" + id];
  const pilihan = `<option value="">${t("rjSuA")}</option><option value="manual">${t("njDiWk")}</option>` + kand.map((k) => `<option value="${e(k.src)}">${e(k.sub ? `${k.nama} (${k.m.nama_mapel})` : k.nama)}${k.dp ? "" : ` · ${t("nhLuar")}`}</option>`).join("");
  const ik = { up: "M6 15l6-6 6 6", dn: "M6 9l6 6 6-6", tk: "M7 7h11l-3-3M17 17H6l3 3", hp: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" }, tb = (k, i, l, f, off) => `<button type="button" class="rj-ik" data-f="${k}${i}" aria-label="${t(l)}" title="${t(l)}" ${off ? "disabled" : ""} onclick="${f}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${ik[k]}"/></svg></button>`;
  const grup = (g, judul) => { const idx = RSE.baris.map((b, i) => [b, i]).filter(([b]) => (b.g === "p") === (g === "p"));
    return `<section class="bd-kt3"><h4>${t(judul)}<span class="bd-cp">${brT("rjSuB", idx.length)}</span></h4>${idx.map(([b, i], n) => `<div class="rj-su ${(b.src || []).length ? "" : "krg"}"><i>${n + 1}</i><div class="rj-su-i"><input class="input" dir="auto" data-f="nm${i}" value="${e(b.nama)}" aria-label="${t("rjSuN")}" placeholder="${t("rjSuN")}" oninput="RSE.baris[${i}].nama=this.value.trim();RSE.ubah=true">
      <div class="nj-chips">${(b.src || []).map((s, j) => `<button type="button" class="nj-chip" aria-pressed="true" aria-label="${brT("njLepas", _rseLbl(s).replace(/<[^>]+>/g, ""))}" onclick="_rseHapusSrc(${i},RSE.baris[${i}].src[${j}])"><span>${_rseLbl(s)}</span> ×</button>`).join("")}<select class="input" data-f="sr${i}" aria-label="${t("rjSuA")}" onchange="if(this.value)_rseTambahSrc(${i},this.value)">${pilihan}</select></div>
      ${(b.src || []).length ? (b.tambahan ? `<small>${t("rjSuT")}</small>` : "") : `<small class="nj-merah">${t("rjSu0")}</small>`}</div>
      <div class="rj-su-t">${tb("up", i, "rjNaik", `_rseGeser(${i},-1)`, !n)}${tb("dn", i, "rjTurun", `_rseGeser(${i},1)`, n === idx.length - 1)}${tb("tk", i, "rjPindahG", `_rsePindahGrup(${i})`)}${tb("hp", i, "njHapus", `_rseHapus(${i})`)}</div></div>`).join("")}
      <button type="button" class="btn btn-outline" data-f="tb${g}" onclick="_rseTambahBaris('${g}')">${t("rjSuTb")}</button></section>`; };
  njLukis("susunan", `${njKp("papan", t("nhSus"), t("rjSuK"), `<div class="nj-ak"><span><b class="bd-a" data-angka>${RSE.baris.length}</b><small>${t("rjBaris")}</small></span><span><b class="bd-a" data-angka>${belum}</b><small>${t("rjSuBl")}</small></span></div>`)}
    <div class="nj-alat2"><div class="bd-pl nj-pl" role="group">${paketAda.map((p) => `<button type="button" data-f="pk${p}" aria-pressed="${p === RSE.paket}" onclick="_rsePaket('${p}')">${brT("rjPaket", p)}</button>`).join("")}</div><select class="input" data-f="tgt" aria-label="${t("rjSuU")}" onchange="_rseTarget(this)"><option value="">${brT("rjSuSm", RSE.paket)}</option>${K.map((k) => `<option value="${k.id}" ${RSE.target === k.id ? "selected" : ""}>${brT("rjSuKl", _njKls(k))}${khusus(k.id) ? ` ✓` : ""}</option>`).join("")}</select></div>
    ${RSE.ubah ? _nhPita("warn", t("njBelumS")) : RSE.target && khusus(RSE.target) ? _nhPita("", t("rjSuKh"), `<button type="button" class="btn btn-outline btn-sm" onclick="_rseHapusKhusus()">${t("rjSuIk")}</button>`) : RSE.target ? _nhPita("", t("rjSuKb")) : RSE.diatur ? "" : _nhPita("warn", t("rjSuUs"))}
    <div id="rj-su">${grup("u", "rjSuGu")}${grup("p", "rjSuGp")}</div>
    <details class="nj-lipat bd-kt3"><summary>${t("rjSuUl")}</summary><p class="hr-ket">${t("rjSuUlK")}</p><div class="rj-tb"><button type="button" class="btn btn-outline" onclick="_rseUlang(0)">${t("rjSuF")}</button><button type="button" class="btn btn-outline" onclick="_rseUlang(1)">${t("rjSuO")}</button></div></details>
    <div class="nj-kk"><button type="button" class="btn btn-accent" onclick="_rseSimpan()">${brT("rjSuS", e(_rseNama()))}</button></div>`);
}
const _rseUb = () => { RSE.ubah = true; _rseGambar(); };
const _rseYakin = async () => !RSE.ubah || (await konfirmasiTema(t("rjSuY"), { judul: t("njBelumS"), teksYa: t("rjSuYa") }));
async function _rsePaket(p) { if (p === RSE.paket || !(await _rseYakin())) return; const d = p > RSE.paket ? 1 : -1; RSE.paket = p; RSE.target = ""; _rseMuatPaket(d); }
async function _rseTarget(s) { const v = s.value; if (!(await _rseYakin())) { s.value = RSE.target || ""; return; } RSE.target = v; _rseMuatPaket(1); }
function _rseUlang(oto) { RSE.baris = oto ? _rsOtomatis(RSE.paket, RSE.dipakai) : _rsTambahSisa(RSE.paket === "A" ? _rsFormatA(RSE.dipakai) : _rsFormatSekolah(RSE.paket, RSE.dipakai), RSE.paket, RSE.dipakai, new Set()); _rseUb(); }
function _rseTambahSrc(i, src) { const b = RSE.baris[i]; b.src = [...new Set([...(b.src || []), src])]; delete b.tambahan; if (!b.nama && src !== "manual") b.nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, ""); _rseUb(); }
function _rseHapusSrc(i, src) { RSE.baris[i].src = (RSE.baris[i].src || []).filter((s) => s !== src); _rseUb(); }
function _rseGeser(i, d) {
  const g = RSE.baris[i].g === "p", idx = RSE.baris.map((b, k) => [b, k]).filter(([b]) => (b.g === "p") === g).map(([, k]) => k), j = idx[idx.indexOf(i) + d];
  if (j == null) return; [RSE.baris[i], RSE.baris[j]] = [RSE.baris[j], RSE.baris[i]]; _rseUb();
  const f = document.querySelector(`#rj-su [data-f="${d < 0 ? "up" : "dn"}${j}"]`); if (f && !f.disabled) f.focus({ preventScroll: true });
}
function _rsePindahGrup(i) { RSE.baris[i].g = RSE.baris[i].g === "p" ? "u" : "p"; _rseUb(); }
function _rseHapus(i) { const b = RSE.baris[i]; RSE.baris.splice(i, 1); _rseUb(); if (b.nama) toast(brT("rjSuHp", b.nama), "ok"); }
function _rseTambahBaris(g) { RSE.baris.push({ g, nama: "", src: [] }); _rseUb(); document.querySelector(`#rj-su [data-f="nm${RSE.baris.length - 1}"]`)?.focus(); }
async function _rseSimpan() {
  const baris = RSE.baris.filter((b) => (b.nama || "").trim()).map((b) => ({ g: b.g === "p" ? "p" : "u", nama: b.nama.trim(), src: b.src || [] }));
  if (!baris.length) { toast(t("rjSuKs"), "err"); return; }
  try {
    setGlobalLoading(true, t("njMenyimpan"));
    RS.data = await _kvGabung(_RS_KV, { [RSE.target ? "k:" + RSE.target : RSE.paket]: baris });
    RSE.diatur = true; toast(brT("rjSuOk", _rseNama()), "ok"); _rseMuatPaket();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}


// Semua mapel paket ini (termasuk mapel Diniyyah, mis. Aqidah + Fiqih → PAI) untuk pilihan "Ambil Nilai Dari"
function _rsKandidatSemua(paket, dipakai) {
  const out = [];
  (LOOKUP.mapel || []).filter((m) => _rsCocokPaket(m, paket) || (!m.paket_b && !m.paket_c)).sort((a, b) => (a.masuk_umum ? 0 : 1) - (b.masuk_umum ? 0 : 1) || a.nama_mapel.localeCompare(b.nama_mapel, "id")).forEach((m) => {
    const dp = !dipakai.size || dipakai.has(m.id), nm = m.nama_mapel + (m.masuk_umum ? "" : " (Diniyyah)");
    out.push({ src: m.id, nama: nm, m, dp });
    (typeof subMapel === "function" ? subMapel(m.id) : []).forEach((sb) => out.push({ src: `${m.id}::${sb}`, nama: sb, m, dp, sub: sb }));
  });
  return out;
}
async function _rseHapusKhusus() {
  if (!RSE.target) return;
  try { RS.data = await _kvGabung(_RS_KV, { ["k:" + RSE.target]: null }); toast(t("rjSuIkOk"), "ok"); _rseMuatPaket(); } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
// Capaian dari beberapa mapel digabung & diringkas: ambil kalimat pertama tiap capaian, awalan yang sama ditulis sekali
function _rsRingkasCp(arr) {
  const L = (arr || []).map((x) => String(x || "").trim()).filter(Boolean);
  if (L.length < 2) return L[0] || "";
  const kal = L.map((t) => t.split(/(?<=[.!?])\s+/)[0].replace(/[.!?]+$/, "").trim());
  const kecil = (t) => (t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t);
  const kata = kal.map((k) => k.split(/\s+/)); let p = 0;
  while (kata.every((w) => w[p] && w[p].toLowerCase() === kata[0][p].toLowerCase())) p++;
  const sambung = (xs) => (xs.length > 1 ? xs.slice(0, -1).join(", ") + ", serta " + xs[xs.length - 1] : xs[0] || "");
  if (p >= 2) { const sisa = kata.map((w) => w.slice(p).join(" ")).filter(Boolean); return kata[0].slice(0, p).join(" ") + " " + sambung(sisa) + "."; }
  return sambung(kal.map((k, i) => (i ? kecil(k) : k))) + ".";
}
