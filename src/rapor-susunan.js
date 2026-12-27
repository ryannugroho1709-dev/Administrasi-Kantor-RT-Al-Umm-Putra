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
  if (typeof _rwkBolehAtur === "function" && !_rwkBolehAtur()) { toast("Hanya Admin atau Kepala Sekolah", "err"); return; }
  await ensureLookups(); await _rsMuat(true);
  const paketAda = [...new Set((LOOKUP.kelas || []).map((k) => _rsPaket(k.nama_kelas)))].sort();
  RSE.paket = paketAwal && paketAda.includes(paketAwal) ? paketAwal : paketAda[0] || "A";
  await _rseMuatPaket();
}
async function _rseMuatPaket() {
  const kelasPaket = (LOOKUP.kelas || []).filter((k) => _rsPaket(k.nama_kelas) === RSE.paket);
  const dipakai = new Set();
  for (const k of kelasPaket) (await _rsDipakai(k.id)).forEach((id) => dipakai.add(id));
  RSE.dipakai = dipakai;
  if (RSE.target && !kelasPaket.some((k) => k.id === RSE.target)) RSE.target = "";
  const milik = RS.data?.[RSE.target ? "k:" + RSE.target : RSE.paket], paketAtur = RS.data?.[RSE.paket];
  const atur = Array.isArray(milik) && milik.length ? milik : Array.isArray(paketAtur) && paketAtur.length ? paketAtur : null;
  RSE.diatur = Array.isArray(milik) && milik.length > 0;
  RSE.baris = _rsTambahSisa(JSON.parse(JSON.stringify(atur || _rsBawaan(RSE.paket, dipakai))), RSE.paket, dipakai, new Set());
  _rseGambar();
}
function _rseGambar() {
  const e = escapeHtml, paketAda = [...new Set((LOOKUP.kelas || []).map((k) => _rsPaket(k.nama_kelas)))].sort();
  const kelasPaket = (LOOKUP.kelas || []).filter((k) => _rsPaket(k.nama_kelas) === RSE.paket).map((k) => k.nama_kelas).join(", ");
  const kand = _rsKandidatSemua(RSE.paket, RSE.dipakai);
  const belum = RSE.baris.filter((b) => !(b.src || []).length).length;
  const grup = (g, judul, ikon) => {
    const idx = RSE.baris.map((b, i) => [b, i]).filter(([b]) => (b.g === "p") === (g === "p"));
    return `<div class="rse-grup ${g === "p" ? "p" : "u"}"><div class="rse-grup-h"><span>${ikon}</span><b>${judul}</b><em>${idx.length} baris</em></div>${idx.map(([b, i], n) => `
      <div class="rse-baris ${(b.src || []).length ? "" : "kuning"}">
        <span class="rse-no">${n + 1}</span>
        <div class="rse-isi"><input class="input rse-nama" value="${e(b.nama)}" onchange="RSE.baris[${i}].nama=this.value.trim()" placeholder="Nama di rapor">
          <div class="rse-src">${(b.src || []).map((s) => `<span class="rse-chip ${s === "manual" ? "manual" : String(s).includes("::") ? "bagian" : ""}">${s === "manual" ? "✍️ Diisi Wali Kelas" : e(_rsLabelSrc(s))}<button onclick="_rseHapusSrc(${i},'${e(s)}')" title="Lepas">×</button></span>`).join("") || `<span class="rse-kosong">⚠️ Sumber nilai belum ditentukan — tercetak "-"</span>`}
            <select class="input rse-tambah" onchange="if(this.value){_rseTambahSrc(${i},this.value)}"><option value="">＋ Ambil Nilai Dari</option><option value="manual">✍️ Diisi Wali Kelas (tanpa mapel)</option>${kand.map((k) => `<option value="${e(k.src)}">${e(k.sub ? `   ↳ ${k.nama} (bagian ${k.m.nama_mapel})` : k.nama)}${k.dp ? "" : " — tidak ada di jadwal"}</option>`).join("")}</select></div>
          ${b.tambahan ? `<small class="rse-ket">Ditambahkan otomatis: mapel ini dipakai kelas tetapi belum masuk baris mana pun.</small>` : ""}</div>
        <div class="rse-aksi"><button onclick="_rseGeser(${i},-1)" title="Naik">▲</button><button onclick="_rseGeser(${i},1)" title="Turun">▼</button><button onclick="_rsePindahGrup(${i})" title="Pindah kelompok">⇄</button><button onclick="_rseHapus(${i})" title="Hapus baris">🗑</button></div>
      </div>`).join("")}
      <button class="btn btn-sm btn-ghost" onclick="_rseTambahBaris('${g}')">＋ Tambah Baris</button></div>`;
  };
  const nManual = RSE.baris.filter((b) => (b.src || []).includes("manual")).length;
  openModal(`<div class="rse">
    <div class="rse-hero"><i class="rse-orb a"></i><i class="rse-orb b"></i>
      <div class="rse-h-teks"><span class="rse-pil">🧾 Pengaturan Rapor</span><h2>Susunan Rapor</h2><p>Atur baris mapel yang tercetak di rapor umum (Word &amp; Rapor Umum). Satu baris bisa mengambil nilai dari satu mapel, satu bagian mapel gabungan, beberapa mapel (dirata-rata), atau <b>diisi wali kelas</b>.</p></div>
      <div class="rse-angka"><div><b>${RSE.baris.length}</b><small>Baris</small></div><div class="${belum ? "kuning" : ""}"><b>${belum}</b><small>Belum Ada Sumber</small></div><div><b>${nManual}</b><small>Diisi Wali Kelas</small></div></div></div>
    <div class="rse-badan">
    <div class="rse-tab">${paketAda.map((p) => `<button class="${p === RSE.paket ? "on" : ""}" onclick="RSE.paket='${p}';RSE.target='';_rseMuatPaket()">Paket ${p}</button>`).join("")}</div>
    <div class="rse-info"><b>Berlaku Untuk:</b> <select class="input" style="width:auto;display:inline-block;padding:4px 8px" onchange="RSE.target=this.value;_rseMuatPaket()"><option value="">Semua Kelas Paket ${RSE.paket}</option>${(LOOKUP.kelas || []).filter((k) => _rsPaket(k.nama_kelas) === RSE.paket).map((k) => `<option value="${k.id}" ${RSE.target === k.id ? "selected" : ""}>${e(k.nama_kelas)} saja${RS.data?.["k:" + k.id] ? " (susunan khusus)" : ""}</option>`).join("")}</select>
      ${RSE.target ? (RS.data?.["k:" + RSE.target] ? ` <button class="btn btn-sm btn-ghost" onclick="_rseHapusKhusus()">🗑️ Kembali Ikut Susunan Paket</button>` : ` <small>Belum ada susunan khusus, yang tampil susunan paket. Ubah lalu simpan untuk membuat susunan khusus kelas ini.</small>`) : ""}</div>
    <div class="rse-info">Kelas: <b>${e(kelasPaket || "-")}</b> · ${RSE.diatur ? "✓ Susunan tersimpan" : "Belum disimpan — yang tampil adalah usulan otomatis"}${belum ? ` · <b class="rse-kuning-teks">${belum} baris belum ada sumber nilainya</b>` : ""}</div>
    <div class="rse-legenda"><span class="rse-chip">📘 Dari Mapel</span><span class="rse-chip bagian">🔗 Bagian Mapel Gabungan</span><span class="rse-chip manual">✍️ Diisi Wali Kelas — nilai &amp; capaiannya diisi di <b>Rapor Wali Kelas › ✍️ Nilai Tambahan Rapor</b></span></div>
    <div class="rse-alat"><button class="btn btn-sm btn-outline" onclick="RSE.baris=_rsTambahSisa(RSE.paket==='A'?_rsFormatA(RSE.dipakai):_rsFormatSekolah(RSE.paket,RSE.dipakai)
,RSE.paket,RSE.dipakai,new Set());_rseGambar()">📄 Pakai Format Rapor Sekolah</button>
      <button class="btn btn-sm btn-outline" onclick="RSE.baris=_rsOtomatis(RSE.paket,RSE.dipakai);_rseGambar()">🤖 Otomatis dari Daftar Mapel</button></div>
    ${grup("u", "Kelompok Mata Pelajaran Umum", "📚")}
    ${grup("p", "Muatan Pemberdayaan dan Keterampilan", "🛠️")}
    <div class="rse-kaki"><button class="btn btn-outline" onclick="closeModal()">Tutup</button><button class="btn btn-accent" onclick="_rseSimpan()">💾 Simpan Susunan ${RSE.target ? e(LOOKUP.kelas.find((k) => k.id === RSE.target)?.nama_kelas || "Kelas") : "Paket " + RSE.paket}</button></div>
  </div></div>`, { lebar: true });
}
function _rseTambahSrc(i, src) { const b = RSE.baris[i]; b.src = [...new Set([...(b.src || []), src])]; delete b.tambahan; if (!b.nama) b.nama = _rsLabelSrc(src).replace(/ \(bagian.*$/, ""); _rseGambar(); }
function _rseHapusSrc(i, src) { RSE.baris[i].src = (RSE.baris[i].src || []).filter((s) => s !== src); _rseGambar(); }
function _rseGeser(i, d) {
  const g = RSE.baris[i].g === "p", idx = RSE.baris.map((b, k) => [b, k]).filter(([b]) => (b.g === "p") === g).map(([, k]) => k), pos = idx.indexOf(i), j = idx[pos + d];
  if (j == null) return; [RSE.baris[i], RSE.baris[j]] = [RSE.baris[j], RSE.baris[i]]; _rseGambar();
}
function _rsePindahGrup(i) { RSE.baris[i].g = RSE.baris[i].g === "p" ? "u" : "p"; _rseGambar(); }
function _rseHapus(i) { RSE.baris.splice(i, 1); _rseGambar(); }
function _rseTambahBaris(g) { RSE.baris.push({ g, nama: "", src: [] }); _rseGambar(); }
async function _rseSimpan() {
  const baris = RSE.baris.filter((b) => (b.nama || "").trim()).map((b) => ({ g: b.g === "p" ? "p" : "u", nama: b.nama.trim(), src: b.src || [] }));
  if (!baris.length) { toast("Susunan masih kosong", "err"); return; }
  try {
    setGlobalLoading(true, "Menyimpan susunan rapor…");
    RS.data = await _kvGabung(_RS_KV, { [RSE.target ? "k:" + RSE.target : RSE.paket]: baris });
    RSE.diatur = true; toast(`🧾 Susunan rapor ${RSE.target ? (LOOKUP.kelas.find((k) => k.id === RSE.target)?.nama_kelas || "kelas") : "Paket " + RSE.paket} tersimpan`, "ok"); _rseMuatPaket();
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}

(function () {
  const css = `#modal-panel:has(.rse){max-width:900px;padding:0;overflow-x:hidden;background:#F4F6FB}
  #modal-panel:has(.rse) #modal-close-btn{z-index:5;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.35)}
  .rse{font-size:13px;color:#0F172A}
  .rse-hero{position:relative;overflow:hidden;display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:24px 64px 34px 22px;color:#fff;border-radius:1.4rem 1.4rem 0 0;background:radial-gradient(circle at 90% 0,rgba(253,230,138,.35),transparent 40%),linear-gradient(135deg,#064E3B 0%,#0F766E 50%,#1E3A8A 120%)}
  .rse-hero::after{content:"";position:absolute;inset:0;opacity:.09;pointer-events:none;background-image:repeating-linear-gradient(45deg,#fff 0 1px,transparent 1px 14px),repeating-linear-gradient(-45deg,#fff 0 1px,transparent 1px 14px)}
  .rse-orb{position:absolute;border-radius:50%;pointer-events:none;opacity:.35}.rse-orb.a{width:200px;height:200px;right:-60px;top:-90px;background:radial-gradient(circle,#A7F3D0,transparent 70%)}.rse-orb.b{width:150px;height:150px;left:40%;bottom:-90px;background:radial-gradient(circle,#93C5FD,transparent 70%)}
  .rse-h-teks{flex:1;min-width:240px;position:relative;z-index:1}.rse-h-teks h2{margin:6px 0 4px;font-family:'Playfair Display',serif;font-size:24px;font-weight:800}.rse-h-teks p{margin:0;font-size:12px;opacity:.9;line-height:1.55;max-width:520px}
  .rse-pil{display:inline-block;font-size:11px;font-weight:800;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);border-radius:99px;padding:3px 10px}
  .rse-angka{display:flex;gap:8px;position:relative;z-index:1}.rse-angka div{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:8px 12px;text-align:center;min-width:78px;backdrop-filter:blur(6px)}.rse-angka div.kuning{background:rgba(250,204,21,.28);border-color:rgba(250,204,21,.6)}.rse-angka b{display:block;font-size:19px}.rse-angka small{font-size:9.5px;opacity:.9;text-transform:uppercase;letter-spacing:.3px}
  .rse-badan{padding:0 16px 0;margin-top:-18px;position:relative}
  .rse-tab{display:flex;gap:4px;background:#fff;border-radius:14px;padding:4px;margin-bottom:10px;box-shadow:0 10px 24px -14px rgba(15,23,42,.45);flex-wrap:wrap}.rse-tab button{flex:1;min-width:90px;border:0;background:none;border-radius:11px;padding:9px 14px;font-weight:800;font-size:12.5px;color:#475569;cursor:pointer}.rse-tab button.on{background:linear-gradient(135deg,#0F766E,#064E3B);color:#fff}
  .rse-info{font-size:12px;margin-bottom:8px;background:#fff;border-radius:12px;padding:8px 12px;border:1px solid rgba(15,23,42,.06)}.rse-kuning-teks{color:#a16207}
  .rse-legenda{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 10px;font-size:11px}
  .rse-alat{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.rse-alat .btn{border-radius:99px}
  .rse-grup{background:#fff;border-radius:18px;padding:10px;margin-bottom:12px;border:1px solid rgba(15,23,42,.06);box-shadow:0 10px 26px -20px rgba(15,23,42,.5)}
  .rse-grup-h{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;margin-bottom:8px;color:#fff;background:linear-gradient(135deg,#0F766E,#065F46)}.rse-grup.p .rse-grup-h{background:linear-gradient(135deg,#C2410C,#92400E)}
  .rse-grup-h span{font-size:18px}.rse-grup-h b{flex:1;font-size:13px}.rse-grup-h em{font-style:normal;font-size:11px;background:rgba(255,255,255,.2);border-radius:99px;padding:2px 9px;font-weight:700}
  .rse-baris{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:14px;border:1.5px solid #EEF2F7;margin-bottom:6px;background:#FBFCFE;transition:.15s}.rse-baris:hover{border-color:#CBD5E1;background:#fff}
  .rse-baris.kuning{background:#FEF9C3;border-color:#FACC15;color:#1f2937}
  .rse-no{width:28px;height:28px;flex-shrink:0;border-radius:9px;display:grid;place-content:center;font-weight:800;font-size:12px;background:#E0F2F1;color:#0F766E}.rse-grup.p .rse-no{background:#FFEDD5;color:#C2410C}
  .rse-isi{flex:1;min-width:0}.rse-nama{font-weight:700;margin-bottom:6px;border-radius:10px !important}
  .rse-src{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
  .rse-chip{background:#E0F2FE;color:#075985;border-radius:999px;padding:3px 5px 3px 10px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:3px;border:1px solid #BAE6FD}.rse-legenda .rse-chip{padding:3px 10px}
  .rse-chip.bagian{background:#EDE9FE;color:#5B21B6;border-color:#DDD6FE}.rse-chip.manual{background:#FEF3C7;color:#92400E;border-color:#FDE68A}
  .rse-chip button{border:0;background:rgba(15,23,42,.08);cursor:pointer;color:inherit;font-size:12px;line-height:1;width:17px;height:17px;border-radius:50%;display:grid;place-content:center}
  .rse-kosong{font-size:11.5px;color:#a16207;font-weight:700}.rse-tambah{width:auto;max-width:100%;padding:4px 8px !important;font-size:11.5px !important;border-radius:99px !important;border-style:dashed !important}.rse-ket{display:block;color:var(--text-secondary);font-size:11px;margin-top:4px}
  .rse-aksi{display:grid;grid-template-columns:1fr 1fr;gap:3px}.rse-aksi button{width:30px;height:28px;border:1px solid #E2E8F0;background:#fff;color:#475569;border-radius:8px;cursor:pointer;font-size:11px}.rse-aksi button:hover{background:#F1F5F9}
  .rse-kaki{display:flex;gap:8px;justify-content:flex-end;position:sticky;bottom:0;background:linear-gradient(180deg,rgba(244,246,251,0),#F4F6FB 30%);padding:16px 0 14px;z-index:2}.rse-kaki .btn-accent{box-shadow:0 8px 20px -10px rgba(15,118,110,.9)}
  @media (max-width:640px){
    #modal-overlay:has(.rse){padding:0;align-items:flex-end}
    #modal-panel:has(.rse){max-width:100%;width:100%;max-height:94dvh;border-radius:1.4rem 1.4rem 0 0}
    .rse-hero{padding:22px 56px 32px 16px}.rse-h-teks h2{font-size:20px}.rse-angka{width:100%}.rse-angka div{flex:1;min-width:0}
    .rse-badan{padding:0 10px}.rse-baris{flex-wrap:wrap}.rse-aksi{display:flex;width:100%;justify-content:flex-end}.rse-kaki .btn{flex:1}
  }
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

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
  try { RS.data = await _kvGabung(_RS_KV, { ["k:" + RSE.target]: null }); toast("Kelas ini kembali ikut susunan paket", "ok"); _rseMuatPaket(); } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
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
