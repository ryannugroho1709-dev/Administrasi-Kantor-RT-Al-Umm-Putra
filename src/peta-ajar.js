// ============================================================
//  🗺️ PETA MENGAJAR — kurikulum baku per kelas, mapel, dan semester
//  Alur: lembaga menyusun draf TP (tp-bank-a/b/c.js) → GURU memilih (Inti / Ringkas / Lewati) dan menaruhnya di
//        kalender pertemuan → PENYELENGGARA memeriksa → KEPALA PKBM mengesahkan → jurnal mengikuti peta (peta-jurnal.js).
//  • Tanggal pertemuan = Jadwal Pelajaran × hari aktif Kalender Akademik (_spPertemuan di silabus-prosem.js).
//  • Paket A & Putri memakai kalender Putra selama kalendernya sendiri masih kosong (arahan pengguna 27 Des 2026).
//  • Mapel diniyah: TP ditulis guru / diisi setelah kitabnya ada — aplikasi tidak mengarang isinya.
//  Data (kuliah_pengaturan, per ruang):
//    "peta:<TP>:<sem>:<kelasId>"  → { [mapelId]: { buku, tp:[{id,no,j,t,n,el,cp,bg,pr,als,bk}], tgl:{kunciTanggal:[tpId]|["uh"]|["cad"]}, status, oleh, t, catatan, log } }
//    "paham:<TP>:<sem>:<kelasId>" → { "<mapelId>|<tpId>": { belum:[siswaId], jml, pct, tgl, oleh, lanjut, t } }
// ============================================================
const PA = { ruang: "", pengelola: false, th: "", sem: "", mode: "", kls: "", saring: "saya", kelas: [], mapel: [], guru: [], jadwal: [], kaldik: [], atur: {}, pinjam: false, peta: {}, paham: {}, jurnal: [], ed: null, langkah: 1, kotor: false, wadah: null, memuat: false, urut: 0 };
const PA_RUANG = {
  A: { nama: "Paket A", warna: "#0f6b55", tua: "#06382c", ket: "Setara SD · kelas 1–6. Tekanan pada membaca, menulis, dan berhitung.", paham: "😊 Paham", belum: "🌱 Perlu dibimbing" },
  Pa: { nama: "Paket B & C Putra", warna: "#1d4ed8", tua: "#0b1f4d", ket: "Setara SMP & SMA · kelas 7–12.", paham: "Paham", belum: "Belum paham" },
  Pi: { nama: "Paket B & C Putri", warna: "#c0306f", tua: "#4a0b2c", ket: "Setara SMP & SMA · kelas 7–12.", paham: "Paham", belum: "Belum paham" },
};
const PA_PR = { inti: ["Inti", "#dc2626", "Wajib, dibahas penuh"], ringkas: ["Ringkas", "#d97706", "Dibahas singkat"], lewati: ["Lewati", "#94a3b8", "Tidak dipakai semester ini"] };
const PA_STATUS = { kosong: ["Belum Disusun", "#94a3b8"], draf: ["Draf Guru", "#64748b"], usulan: ["Menunggu Diperiksa", "#2563eb"], kembali: ["Perlu Diperbaiki", "#dc2626"], diperiksa: ["Menunggu Pengesahan", "#d97706"], disahkan: ["Disahkan", "#16a34a"] };
const PA_BATAS = 75; // persen paham minimal sebelum pindah materi
const PA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const _paE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _paTingkat = (nama) => { const m = String(nama || "").match(/\d{1,2}/); return m ? +m[0] : 0; };
const _paFase = (t) => (t <= 2 ? "A" : t <= 4 ? "B" : t <= 6 ? "C" : t <= 9 ? "D" : t === 10 ? "E" : "F");
const _paPaket = (t) => (t <= 6 ? "Paket A" : t <= 9 ? "Paket B" : "Paket C");
const _paKelas = (id) => PA.kelas.find((k) => k.id === id) || {};
const _paMapel = (id) => PA.mapel.find((m) => m.id === id) || {};
const _paGuru = (id) => String((PA.guru.find((g) => g.id === id) || {}).nama || "").split(",")[0];
const _paId = () => "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _paKunciPeta = (kelasId, th = PA.th) => `peta:${th}:${PA.sem}:${kelasId}`;
const _paSemNm = (s = PA.sem) => (s === "ganjil" ? "Ganjil" : "Genap");

// ── Mapel → bagian (mapel gabungan dipecah) & CP resminya ──
// [kunci bank, nama bagian, awalan nomor TP, pengenal nama mapel, id CP per tingkat]
const PA_BAGIAN = [
  ["pai", "PAI", "PAI", /\bpai\b|agama islam/i, () => "pendidikan-agama-islam-dan-budi-pekerti"],
  ["pancasila", "Pendidikan Pancasila", "PP", /pancasila|\bppkn\b/i, () => "pendidikan-pancasila"],
  ["bindo", "Bahasa Indonesia", "BI", /bahasa indonesia/i, () => "bahasa-indonesia"],
  ["matematika", "Matematika", "MTK", /matematika/i, () => "matematika"],
  ["bing", "Bahasa Inggris", "ING", /bahasa inggris/i, (t) => (t <= 2 ? "" : "bahasa-inggris")],
  ["ipa", "IPA", "IPA", /\bipas?\b/i, (t) => (t <= 6 ? "ilmu-pengetahuan-alam-dan-sosial" : "ilmu-pengetahuan-alam")],
  ["ips", "IPS", "IPS", /\bipa?s\b/i, (t) => (t <= 6 ? "ilmu-pengetahuan-alam-dan-sosial" : "ilmu-pengetahuan-sosial")],
  ["biologi", "Biologi", "Bio", /biologi/i, (t) => (t === 10 ? "ilmu-pengetahuan-alam" : "biologi")],
  ["kimia", "Kimia", "Kim", /kimia/i, (t) => (t === 10 ? "ilmu-pengetahuan-alam" : "kimia")],
  ["fisika", "Fisika", "Fis", /fisika/i, (t) => (t === 10 ? "ilmu-pengetahuan-alam" : "fisika")],
  ["geografi", "Geografi", "Geo", /geografi/i, (t) => (t === 10 ? "ilmu-pengetahuan-sosial" : "geografi")],
  ["sosiologi", "Sosiologi", "Sos", /sosiologi/i, (t) => (t === 10 ? "ilmu-pengetahuan-sosial" : "sosiologi")],
  ["ekonomi", "Ekonomi", "Eko", /ekonomi|\/\s*ek\b/i, (t) => (t === 10 ? "ilmu-pengetahuan-sosial" : "ekonomi")],
  ["sejarah", "Sejarah", "Sej", /sejarah/i, (t) => (t === 10 ? "ilmu-pengetahuan-sosial" : "sejarah")],
  ["inform", "Informatika", "TIK", /\btik\b|informatika/i, () => "informatika"],
  ["pjok", "PJOK", "PJ", /pjok|jasmani/i, () => "pendidikan-jasmani-olahraga-dan-kesehatan"],
  ["seni", "Seni Rupa", "SR", /seni|sbdp/i, () => "seni-rupa"],
  ["prakarya", "Prakarya", "PK", /prakarya/i, (t) => (t >= 11 ? "prakarya-dan-kewirausahaan-kerajinan" : "prakarya-kerajinan")],
  ["media", "Media Kreatif", "MK", /media kreatif/i, () => "iv-kreator-konten"],
];
// Panduan Mata Pelajaran resmi (Kemendikdasmen 2025): contoh alur TP per kelas. id CP → [berkas PDF, halaman PDF per fase]
const PA_PANDUAN_URL = "https://kurikulum.kemendikdasmen.go.id/file/panduan/dokumen/";
const PA_PANDUAN = {
  "pendidikan-agama-islam-dan-budi-pekerti": ["Panduan%20Mata%20Pelajaran%20Pendidikan%20Agama%20Islam%20dan%20Budi%20Pekerti.pdf", { A: 131, B: 133, C: 136, D: 144, E: 161, F: 175 }],
  "pendidikan-pancasila": ["2.%20Final%20Panduan%20Mata%20Pelajaran%20Pendidikan%20Pancasila_12_09_2025_Revisi%203.pdf", { A: 105, B: 107, C: 110, D: 112, E: 115, F: 174 }],
  "bahasa-indonesia": ["4.%20Panduan%20Mata%20Pelajaran%20Bahasa%20Indonesia_16_09_2025_Revisi%203.pdf", { A: 88, B: 90, C: 93, D: 96, E: 100, F: 102 }],
  "matematika": ["5.%20Final%20Panduan%20Mata%20Pelajaran%20Matematika_12_09_2025_Revisi%203.pdf", { A: 260, B: 262, C: 264, D: 266, E: 269, F: 270 }],
  "bahasa-inggris": ["3.%20Final%20Panduan%20Mata%20Pelajaran%20Bahasa%20Inggris_12_09_2025_Revisi%203.pdf", { B: 94, D: 117, F: 131 }],
  "ilmu-pengetahuan-alam-dan-sosial": ["7.%20Final%20Panduan%20Mata%20Pelajaran%20IPAS_03_10_2025_Revisi%204.pdf", { B: 69, C: 71 }],
  "ilmu-pengetahuan-alam": ["Panduan%20Mata%20Pelajaran%20IPA.pdf", { D: 77, E: 80 }],
  "ilmu-pengetahuan-sosial": ["12.%20Final%20Panduan%20Mata%20Pelajaran%20IPS_12_09_2025_Revisi%203.pdf", { D: 85, E: 89 }],
  "biologi": ["9.%20Final%20Panduan%20Mata%20Pelajaran%20Bilogi_18_Sep_2025_revisi%203.pdf", { F: 53 }],
  "kimia": ["11.%20Final%20Panduan%20Mata%20Pelajaran%20Kimia_17_09_2025_Revisi%204.pdf", { F: 70 }],
  "fisika": ["10.%20Final%20Panduan%20Mata%20Pelajaran%20Fisika_18_09_2025_Revisi%204.pdf", { F: 49 }],
  "geografi": ["14.%20Final%20Panduan%20Mata%20Pelajaran%20Geografi_12_09_2025_Revisi%203.pdf", { F: 51 }],
  "ekonomi": ["15.%20Final%20Panduan%20Mata%20Pelajaran%20Ekonomi_12_09_2025_Revisi%203.pdf", { F: 62 }],
  "sosiologi": ["16.%20Final%20Panduan%20Mata%20Pelajaran%20Sosiologi_12_09_2025_Revisi%203.pdf", { F: 48 }],
  "sejarah": ["Panduan%20Mata%20Pelajaran%20Sejarah.pdf", { F: 74 }],
  "informatika": ["32.%20Panduan%20Mata%20Pelajaran%20Informatika.pdf", { D: 91, E: 94, F: 96 }],
  "pendidikan-jasmani-olahraga-dan-kesehatan": ["Panduan%20Mata%20Pelajaran%20PJOK.pdf", { B: 86, D: 88, E: 90, F: 92 }],
  "seni-rupa": ["18.%20Panduan%20Mata%20Pelajaran%20Seni%20Rupa.pdf", { A: 74, D: 75, F: 77 }],
  "prakarya-kerajinan": ["23.%20Final%20Panduan%20Mata%20Pelajaran%20Prakarya%20Keraijnan%20&%20Prakarya%20dan%20Kewirausahaan%20Kerajinan_12_09_2025_Revisi%203.pdf", { D: 46, E: 49 }],
  "prakarya-dan-kewirausahaan-kerajinan": ["23.%20Final%20Panduan%20Mata%20Pelajaran%20Prakarya%20Keraijnan%20&%20Prakarya%20dan%20Kewirausahaan%20Kerajinan_12_09_2025_Revisi%203.pdf", { F: 52 }],
  "iv-kreator-konten": ["Panduan%20Muatan%20Keterampilan%20Kreator%20Konten.pdf", { B: 79, D: 88, F: 99 }],
};
function _paBagian(mapel, tingkat) {
  if (mapel.masuk_diniyyah && !mapel.masuk_umum && !/\bpai\b/i.test(mapel.nama_mapel || "")) return [];
  return PA_BAGIAN.filter((b) => b[3].test(mapel.nama_mapel || "")).map(([k, nama, aw, , cp]) => ({ k, nama, aw, cp: cp(tingkat) }));
}
const _paSkrip = {};
function _paMuatBank(tingkat, sem = PA.sem) {
  const b = (tingkat <= 6 ? "a" : tingkat <= 9 ? "b" : "c") + (sem === "ganjil" ? "-ganjil" : "");
  return (_paSkrip[b] = _paSkrip[b] || new Promise((ok, gagal) => { const s = document.createElement("script"); s.src = `src/tp-bank-${b}.js?v=3`; s.onload = ok; s.onerror = () => { delete _paSkrip[b]; gagal(new Error("bank TP gagal dimuat")); }; document.head.appendChild(s); }));
}
// draf TP lembaga untuk kelas & mapel ini
async function _paDraf(kelasId, mapelId) {
  const t = _paTingkat(_paKelas(kelasId).nama_kelas), bg = _paBagian(_paMapel(mapelId), t); if (!bg.length) return [];
  const ganjil = PA.sem === "ganjil"; await _paMuatBank(t);
  const bank = (ganjil ? window.TPBG : window.TPB) || {};
  const per = bg.map((b) => String((bank[b.k] || {})[t] || "").split("\n").map((x) => x.trim()).filter(Boolean).map((baris, i) => {
    const m = baris.match(/^(\*?)(\d)\s+(.+)$/); if (!m) return null;
    const [j, teks, num] = m[3].split(" | ");
    return { id: `${b.k}${t}${ganjil ? "s" : "g"}${i + 1}`, no: (bg.length > 1 ? b.aw : "") + (i + 1), j: j.trim(), t: (teks || "").trim(), n: (num || "").trim(), el: +m[2], cp: b.cp, bg: bg.length > 1 ? b.nama : "", pr: m[1] ? "inti" : "ringkas", als: "" };
  }).filter(Boolean));
  // mapel gabungan: diselang-seling agar tiap bagian kebagian sejak awal
  const hasil = []; for (let i = 0; i < Math.max(...per.map((x) => x.length)); i++) per.forEach((x) => x[i] && hasil.push(x[i]));
  return hasil;
}

// ── Muat data ──
const _paDb = (tabel, kolom) => supaSemua.from(tabel).select(kolom).eq("ruang_id", PA.ruang);
const _paData = (r) => { if (r.error) throw r.error; return r.data || []; };
async function _paSemua(buat) { const hasil = []; for (let i = 0; ; i += 1000) { const d = _paData(await buat().range(i, i + 999)); hasil.push(...d); if (d.length < 1000) return hasil; } }
async function _paMuat() {
  const urut = ++PA.urut; PA.memuat = true; _paGambar();
  try {
    const [y1] = PA.th.split("/").map(Number), dari = `${y1}-06-01`, sampai = `${y1 + 1}-07-31`;
    const kd = (r) => supaSemua.from("kaldik_item").select("judul,jenis,keterangan,tanggal_mulai,tanggal_selesai").eq("ruang_id", r).gte("tanggal_mulai", dari).lte("tanggal_mulai", sampai).order("tanggal_mulai");
    const at = (r) => supaSemua.from("kuliah_pengaturan").select("nilai").eq("ruang_id", r).eq("kunci", `silabus:${PA.th}:atur`);
    const [kls, mp, gr, jd, kal, atur, pt] = await Promise.all([
      _paDb("kelas", "id,nama_kelas"), _paDb("mapel", "id,nama_mapel,masuk_umum,masuk_diniyyah"), supaSemua.from("guru").select("id,nama"),
      _paDb("jadwal_pelajaran", "hari,jam_mulai,mapel_id,kelas_id,guru_id,aktif"), kd(PA.ruang), at(PA.ruang),
      _paDb("kuliah_pengaturan", "kunci,nilai").like("kunci", `peta:${PA.th}:${PA.sem}:%`),
    ]);
    let k = _paData(kal), a = ((_paData(atur)[0] || {}).nilai) || {}, pinjam = false;
    if (!k.length && PA.ruang !== "Pa") { k = _paData(await kd("Pa")); a = ((_paData(await at("Pa"))[0] || {}).nilai) || {}; pinjam = true; }
    if (urut !== PA.urut) return;
    Object.assign(PA, { kelas: _paData(kls).sort((x, y) => _paTingkat(x.nama_kelas) - _paTingkat(y.nama_kelas) || x.nama_kelas.localeCompare(y.nama_kelas)), mapel: _paData(mp), guru: _paData(gr), jadwal: _paData(jd).filter((x) => x.aktif !== false), kaldik: k, atur: a, pinjam });
    PA.peta = Object.fromEntries(_paData(pt).map((x) => [x.kunci.split(":")[3], x.nilai || {}]));
    if (PA.mode === "pantau") await _paMuatPantau();
  } catch (e) { console.error(e); if (urut === PA.urut) toast("Gagal memuat Peta Mengajar: " + (e.message || e), "err"); }
  if (urut === PA.urut) { PA.memuat = false; _paGambar(); }
}
async function _paMuatPantau() {
  const r = _paKonteks("", () => _spRentang(PA.sem));
  const [ph, jr] = await Promise.all([
    _paDb("kuliah_pengaturan", "kunci,nilai").like("kunci", `paham:${PA.th}:${PA.sem}:%`),
    r.awal ? _paSemua(() => _paDb("jurnal_kelas", "id,tanggal,kelas_id,mapel_id,materi_pokok").gte("tanggal", r.awal).lte("tanggal", r.akhir || "2999-12-31").order("id")) : [],
  ]);
  PA.paham = Object.fromEntries(_paData(ph).map((x) => [x.kunci.split(":")[3], x.nilai || {}])); PA.jurnal = jr;
}
// pinjam perhitungan Silabus & Prosem (rentang, libur, pertemuan) untuk data Peta, lalu kembalikan keadaannya
function _paKonteks(kelasId, fn) {
  const simpan = { th: SP.th, kelasId: SP.kelasId, jadwal: SP.jadwal, kaldik: SP.kaldik, atur: SP.atur };
  try { Object.assign(SP, { th: PA.th, kelasId, jadwal: PA.jadwal.filter((j) => j.kelas_id === kelasId), kaldik: PA.kaldik, atur: PA.atur }); SP.kelasLuar = _paKelas(kelasId); return fn(); }
  finally { Object.assign(SP, simpan); SP.kelasLuar = null; }
}
// tanggal pertemuan → [{k: kunci unik, d: tanggal}] (dua sesi sehari = "tanggal#2")
function _paPertemuan(kelasId, mapelId) {
  return _paKonteks(kelasId, () => {
    const p = _paPertemuanSp(mapelId), n = {};
    return { ...p, slot: p.tgl.map((d) => { n[d] = (n[d] || 0) + 1; return { k: n[d] > 1 ? `${d}#${n[d]}` : d, d }; }), libur: _spTanpaKbm(_paMapel(mapelId)) };
  });
}
// _spPertemuan memakai _spMapel (LOOKUP); di ruang Pengelola LOOKUP bisa kosong → hitung dengan mapel milik Peta
function _paPertemuanSp(mapelId) {
  const r = _spRentang(PA.sem); if (!r.awal || !r.akhir) return { tgl: [], rentang: r, perPekan: 0, hari: [] };
  const hari = SP.jadwal.filter((j) => j.mapel_id === mapelId).map((j) => SP_HARI[j.hari]).filter((x) => x != null), libur = _spTanpaKbm(_paMapel(mapelId)), tgl = [];
  const d = new Date(r.awal + "T00:00:00"), e = new Date(r.akhir + "T00:00:00");
  for (; d <= e; d.setDate(d.getDate() + 1)) { const s = _spISO(d); if (!libur.has(s)) hari.filter((h) => h === d.getDay()).forEach(() => tgl.push(s)); }
  return { tgl, rentang: r, perPekan: hari.length, hari: [...new Set(hari)].sort().map((h) => SP_NM_HARI[h]) };
}

// ── Susun otomatis: TP → pertemuan ──
// Inti 2 pertemuan, Ringkas 1. Bila kurang: Inti dipadatkan jadi 1, lalu dua TP Ringkas digabung. Bila lebih: cadangan & Inti diperlebar.
function _paBagi(tp, kap) {
  const pakai = tp.filter((x) => x.pr !== "lewati"); if (!pakai.length || !kap) return { slot: Array.from({ length: kap }, () => ["cad"]), sisa: [] };
  const w = new Map(pakai.map((x) => [x.id, x.pr === "inti" ? 2 : 1])), jumlah = () => [...w.values()].reduce((a, b) => a + b, 0);
  for (const x of [...pakai].reverse()) { if (jumlah() <= kap) break; if (w.get(x.id) === 2) w.set(x.id, 1); }
  let cad = 0;
  if (jumlah() < kap) {
    cad = Math.min(kap - jumlah(), kap >= 10 ? 2 : 1);
    const inti = pakai.filter((x) => x.pr === "inti"), lebar = inti.length ? inti : pakai;
    for (let i = 0; jumlah() + cad < kap; i++) { const x = lebar[i % lebar.length]; w.set(x.id, w.get(x.id) + 1); }
  }
  let slot = pakai.flatMap((x) => Array.from({ length: w.get(x.id) }, () => [x.id]));
  const pr = Object.fromEntries(pakai.map((x) => [x.id, x.pr])), bg = Object.fromEntries(pakai.map((x) => [x.id, x.bg || ""]));
  // digabung dengan materi terdekat sebelumnya; mapel gabungan diusahakan sebagian yang sama (jurnal & nilai dipisah per bagian)
  const gabung = (boleh) => { for (let i = slot.length - 1; i > 0 && slot.length > kap; i--) { if (slot[i].length > 1 || !boleh(slot[i][0], slot[i][0])) continue; let j = i - 1; while (j >= 0 && (slot[j].length > 1 || slot[j][0] === slot[i][0] || !boleh(slot[i][0], slot[j][0]))) j--; if (j >= 0) { slot[j] = [slot[j][0], slot[i][0]]; slot.splice(i, 1); } } };
  gabung((a, b) => pr[a] === "ringkas" && pr[b] === "ringkas" && bg[a] === bg[b]); gabung((a, b) => bg[a] === bg[b]); gabung(() => true);
  const sisa = slot.slice(kap).flat(); slot = slot.slice(0, kap);
  while (slot.length < kap) slot.push(["cad"]);
  return { slot, sisa };
}
const _paSelesai = (kelasId, mapelId) => new Set(Object.entries(PA.paham[kelasId] || {}).filter(([k, v]) => k.startsWith(mapelId + "|") && v && (v.pct >= PA_BATAS || v.lanjut)).map(([k]) => k.split("|")[1]));
const _paNoJurnal = (materi) => [...String(materi || "").matchAll(/\bTP\s+([A-Za-z]*\d+)\b/g)].map((m) => m[1]);
// ringkasan satu peta
function _paRingkas(kelasId, mapelId, p) {
  const s = _paPertemuan(kelasId, mapelId), tp = (p && p.tp) || [], pakai = tp.filter((x) => x.pr !== "lewati"), isi = (p && p.tgl) || {};
  const kunci = new Set(s.slot.map((x) => x.k)), taruh = new Set(Object.entries(isi).filter(([k]) => kunci.has(k)).flatMap(([, v]) => v || []));
  const el = (d) => new Set(d.filter((x) => x.cp).map((x) => x.cp + "|" + x.el));
  return { s, tp, pakai, lewati: tp.filter((x) => x.pr === "lewati"), belumTaruh: pakai.filter((x) => !taruh.has(x.id)), kosong: s.slot.filter((x) => !(isi[x.k] || []).length).length, elPakai: el(pakai).size, elSemua: el(tp).size, hilang: Object.keys(isi).filter((k) => !kunci.has(k) && (isi[k] || []).some((v) => v !== "cad")).length };
}

// ── Hak ──
const _paAdmin = () => typeof isAdmin === "function" && isAdmin();
const _paPeny = () => _paAdmin() || _atpPeny();
const _paKepala = () => _atpKepala();
const _paPimpinan = () => PA.pengelola || _paPeny() || _paKepala() || _spBoleh();
const _paGuruMapel = (k, m) => PA.jadwal.some((j) => j.kelas_id === k && j.mapel_id === m && j.guru_id === STATE.guruId);
const _paBolehSusun = (k, m) => !PA.pengelola && !STATE.modeLihat && (_spBoleh() || _paGuruMapel(k, m));

// ── Buka ──
function paBuka(wadah, opsi = {}) {
  PA.wadah = wadah; PA.pengelola = !!opsi.pengelola;
  const ruang = PA.pengelola ? (["A", "Pa", "Pi"].includes(PA.ruang) ? PA.ruang : "Pa") : STATE.ruang;
  if (PA.ruang !== ruang) { PA.ed = null; PA.kotor = false; PA.kls = ""; PA.peta = {}; PA.paham = {}; }
  PA.ruang = ruang;
  if (!PA.th) { // Desember sudah saatnya menyiapkan semester genap
    const d = new Date(), y = d.getFullYear(), b = d.getMonth();
    PA.th = b === 5 ? `${y}/${y + 1}` : b >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`; PA.sem = b === 11 || b <= 4 ? "genap" : "ganjil";
  }
  if (PA.pengelola) PA.mode = "pantau"; else if (!PA.mode) PA.mode = "daftar";
  if (PA.ed && PA.kotor) return _paGambar();
  PA.ed = null; _paMuat();
}
async function _paAman() { if (!PA.kotor) return true; const ya = await konfirmasiTema("Perubahan peta ini belum disimpan. Tinggalkan?", { judul: "Belum Disimpan", teksOk: "Tinggalkan" }); if (ya) { PA.kotor = false; PA.ed = null; } return ya; }
async function paPilih(apa, nilai) {
  if (!(await _paAman())) return _paGambar();
  PA.ed = null;
  if (apa === "kls" || apa === "saring") { PA[apa] = nilai; return _paGambar(); }
  PA[apa] = nilai; if (apa === "ruang") PA.kls = "";
  _paMuat();
}

// ── Gambar ──
function _paGambar() {
  const w = PA.wadah; if (!w || !w.isConnected) return; const R = PA_RUANG[PA.ruang] || PA_RUANG.Pa, [y1] = PA.th.split("/").map(Number);
  const isi = PA.memuat ? `<div class="pa-muat">⏳ Memuat jadwal, kalender, dan peta…</div>` : PA.ed ? _paHtmlSunting() : PA.mode === "pantau" ? _paHtmlPantau() : _paHtmlDaftar();
  w.innerHTML = `<div class="pa pa-${PA.ruang}" style="--pw:${R.warna};--pt:${R.tua}">
    <div class="pa-hero"><div><small>${_paE(R.nama)} · Kurikulum Baku</small><h2>Peta Mengajar</h2><p>${_paE(R.ket)} Guru memilih materi, penyelenggara memeriksa, Kepala PKBM mengesahkan.</p></div>
      <div class="pa-atur">${PA.pengelola ? `<label>Jenjang<select onchange="paPilih('ruang',this.value)">${Object.entries(PA_RUANG).map(([k, r]) => `<option value="${k}" ${k === PA.ruang ? "selected" : ""}>${r.nama}</option>`).join("")}</select></label>` : ""}
        <label>Tahun Pelajaran<select onchange="paPilih('th',this.value)">${[y1 - 1, y1, y1 + 1].map((y) => `<option ${y === y1 ? "selected" : ""}>${y}/${y + 1}</option>`).join("")}</select></label>
        <div class="pa-seg">${["ganjil", "genap"].map((s) => `<button class="${s === PA.sem ? "on" : ""}" onclick="paPilih('sem','${s}')">${_paSemNm(s)}</button>`).join("")}</div></div></div>
    ${PA.pengelola || PA.ed || !_paPimpinan() ? "" : `<div class="pa-mode"><button class="${PA.mode === "daftar" ? "on" : ""}" onclick="paPilih('mode','daftar')">🗺️ Susun Peta</button><button class="${PA.mode === "pantau" ? "on" : ""}" onclick="paPilih('mode','pantau')">📊 Pantauan Kepala PKBM</button></div>`}
    ${isi}</div>`;
}
function _paInfoSem() {
  const r = _paKonteks("", () => _spRentang(PA.sem));
  if (!r.awal || !r.akhir) return `<div class="pa-info kurang">⚠️ Tanggal awal/akhir KBM semester ${_paSemNm()} ${PA.th} belum ada di Kalender Akademik, jadi pertemuan belum bisa dihitung.</div>`;
  const o = { day: "numeric", month: "long", year: "numeric" };
  return `<div class="pa-info">🗓️ Semester ${_paSemNm()} ${PA.th}: <b>${_spTgl(r.awal, o)}</b> s.d. <b>${_spTgl(r.akhir, o)}</b>. Libur dan hari ujian tidak dihitung.${PA.pinjam ? " <em>Memakai kalender Putra.</em>" : ""}</div>`;
}
const _paPasangan = () => { const s = new Map(); PA.jadwal.forEach((j) => { if (!j.kelas_id || !j.mapel_id || !_paKelas(j.kelas_id).id) return; const k = j.kelas_id + "|" + j.mapel_id; if (!s.has(k)) s.set(k, { k: j.kelas_id, m: j.mapel_id, g: new Set() }); s.get(k).g.add(j.guru_id); }); return [...s.values()].sort((a, b) => PA.kelas.findIndex((x) => x.id === a.k) - PA.kelas.findIndex((x) => x.id === b.k) || String(_paMapel(a.m).nama_mapel).localeCompare(String(_paMapel(b.m).nama_mapel))); };
const _paStatus = (p) => (p && (p.tp || []).length ? (PA_STATUS[p.status] ? p.status : "draf") : "kosong");
const _paTka = (kelasId, m) => { const t = _paTingkat(_paKelas(kelasId).nama_kelas); return [6, 9, 12].includes(t) && /matematika|bahasa indonesia/i.test(_paMapel(m).nama_mapel || ""); };

function _paHtmlDaftar() {
  let d = _paPasangan(); const punya = d.filter((x) => x.g.has(STATE.guruId)), saya = PA.saring === "saya" && punya.length > 0; if (saya || !_paPimpinan()) d = punya;
  const kelasAda = [...new Set(d.map((x) => x.k))]; if (PA.kls && !kelasAda.includes(PA.kls)) PA.kls = "";
  if (!saya && !PA.kls && kelasAda.length && _paPimpinan()) PA.kls = kelasAda[0];
  const tampil = PA.kls ? d.filter((x) => x.k === PA.kls) : d;
  const kartu = tampil.map((x) => {
    const p = (PA.peta[x.k] || {})[x.m], st = PA_STATUS[_paStatus(p)], r = _paRingkas(x.k, x.m, p), bln = {};
    r.s.slot.forEach((z) => { const b = +z.d.slice(5, 7); bln[b] = (bln[b] || 0) + 1; });
    const t = _paTingkat(_paKelas(x.k).nama_kelas), ada = _paBagian(_paMapel(x.m), t).length;
    return `<button class="pa-kartu" style="--sw:${st[1]}" onclick="paSunting('${x.k}','${x.m}')">
      <span class="pa-k-atas"><small>${_paE(_paKelas(x.k).nama_kelas)} · Fase ${_paFase(t)}</small><em>${st[0]}</em></span><b>${_paE(_paMapel(x.m).nama_mapel || "?")}</b>
      <small>${_paE([...x.g].map(_paGuru).filter(Boolean).join(", ") || "—")} · ${r.s.perPekan}× sepekan</small>
      <span class="pa-k-bln">${Object.entries(bln).sort(([a], [b]) => a - b).map(([b, n]) => `<i>${PA_BULAN[b - 1].slice(0, 3)}<b>${n}</b></i>`).join("")}<i class="jml">Total<b>${r.s.slot.length}</b></i></span>
      <small class="pa-k-ket">${r.tp.length ? `${r.pakai.length} TP dipakai · ${r.lewati.length} dilewati${r.kosong ? ` · ${r.kosong} pertemuan belum diisi` : ""} · 📘 ${_paHitungBuku(r.tp).cek}/${r.tp.length} dicek` : ada ? "Draf TP sudah disiapkan, tinggal dipilih" : "Mapel diniyah: tulis target atau tunggu kitabnya"}${_paTka(x.k, x.m) ? " · 🎓 Mapel TKA" : ""}</small></button>`;
  }).join("");
  return `${_paInfoSem()}<div class="pa-saring">${punya.length && _paPimpinan() ? `<button class="${saya ? "on" : ""}" onclick="paPilih('saring','saya')">Mapel Saya</button><button class="${saya ? "" : "on"}" onclick="paPilih('saring','semua')">Semua Guru</button><s></s>` : ""}
      ${kelasAda.length > 1 ? `${saya || !_paPimpinan() ? `<button class="${PA.kls ? "" : "on"}" onclick="paPilih('kls','')">Semua Kelas</button>` : ""}${kelasAda.map((k) => `<button class="${k === PA.kls ? "on" : ""}" onclick="paPilih('kls','${k}')">${_paE(_paKelas(k).nama_kelas)}</button>`).join("")}` : ""}
      ${PA.kls && _paPimpinan() ? `<button class="pa-kanan" onclick="paCetak('${PA.kls}')">🖨️ Buku Kurikulum ${_paE(_paKelas(PA.kls).nama_kelas)}</button>` : ""}</div>
    <div class="pa-grid">${kartu || `<div class="pa-kosong">Antum belum punya jadwal mengajar di jenjang ini. Peta muncul otomatis setelah jadwal pelajaran diisi.</div>`}</div>`;
}

// ── Menyusun ──
async function paSunting(kelasId, mapelId) {
  if (!(await _paAman())) return;
  const p = (PA.peta[kelasId] || {})[mapelId], ada = p && (p.tp || []).length;
  PA.ed = { k: kelasId, m: mapelId, tp: ada ? p.tp.map((x) => ({ ...x })) : [], tgl: ada ? JSON.parse(JSON.stringify(p.tgl || {})) : {}, buku: (ada && p.buku) || "", baru: !ada }; PA.langkah = ada ? 2 : 1; PA.kotor = false;
  try {
    if (!ada) { PA.ed.tp = await _paDraf(kelasId, mapelId); if (PA.ed && PA.ed.tp.length) { _paOtomatis(); PA.kotor = false; } }
    const r = await _paDb("kuliah_pengaturan", "nilai").eq("kunci", `paham:${PA.th}:${PA.sem}:${kelasId}`); PA.paham[kelasId] = ((_paData(r)[0] || {}).nilai) || {};
  } catch (e) { toast("Gagal menyiapkan: " + (e.message || e), "err"); }
  _paGambar(); if (PA.wadah) PA.wadah.scrollIntoView({ block: "start" });
}
async function paTutup() { if (await _paAman()) { PA.ed = null; _paGambar(); } }
function paLangkah(n) { PA.langkah = n; _paGambar(); }
function _paOtomatis(hanyaDepan) {
  const E = PA.ed, s = _paPertemuan(E.k, E.m).slot, ini = _spHariIni();
  const slot = hanyaDepan ? s.filter((x) => x.d >= ini) : s, selesai = hanyaDepan ? _paSelesai(E.k, E.m) : new Set();
  const h = _paBagi(E.tp.filter((x) => !selesai.has(x.id)), slot.length);
  if (!hanyaDepan) E.tgl = {};
  slot.forEach((x, i) => (E.tgl[x.k] = h.slot[i])); E.sisa = h.sisa; PA.kotor = true;
}
function paOtomatis(depan) { _paOtomatis(depan); PA.langkah = 2; _paGambar(); toast(depan ? "Sisa pertemuan dirapikan" : "Peta disusun otomatis, silakan sesuaikan", "ok"); }
function _paHtmlSunting() {
  const E = PA.ed, mp = _paMapel(E.m), kl = _paKelas(E.k), t = _paTingkat(kl.nama_kelas), p = (PA.peta[E.k] || {})[E.m], stK = _paStatus(p), st = PA_STATUS[stK], boleh = _paBolehSusun(E.k, E.m), r = _paRingkas(E.k, E.m, E);
  const inti = r.pakai.filter((x) => x.pr === "inti").length, butuh = inti * 2 + (r.pakai.length - inti);
  return `<div class="pa-kepala"><button class="pa-balik" onclick="paTutup()">← Kembali</button><div><small>${_paE(kl.nama_kelas)} · ${_paPaket(t)} · Fase ${_paFase(t)} · Semester ${_paSemNm()} ${PA.th}</small><h3>${_paE(mp.nama_mapel)}${_paTka(E.k, E.m) ? ` <i class="pa-tka">🎓 Mapel TKA</i>` : ""}</h3></div><em style="--sw:${st[1]}">${st[0]}</em></div>
    ${p && p.status === "kembali" && p.catatan ? `<div class="pa-info kurang">↩️ <b>Catatan pemeriksa:</b> ${_paE(p.catatan)}</div>` : ""}
    <div class="pa-langkah">${[[1, "Pilih Materi"], [2, "Kalender Pertemuan"], [3, "Periksa & Ajukan"]].map(([n, l]) => `<button class="${n === PA.langkah ? "on" : ""}" onclick="paLangkah(${n})"><b>${n}</b>${l}</button>`).join("")}</div>
    <div class="pa-meter"><span><b>${r.s.slot.length}</b> pertemuan</span><span><b>${r.pakai.length}</b> TP dipakai (${inti} inti)</span><span><b>${r.lewati.length}</b> dilewati</span><span class="${butuh > r.s.slot.length ? "kurang" : "cukup"}">${butuh > r.s.slot.length ? `Ideal ${butuh} pertemuan: padatkan atau lewati sebagian` : "Waktu cukup"}</span></div>
    ${PA.langkah === 1 ? _paHtmlMateri(boleh) : PA.langkah === 2 ? _paHtmlKalender(r, boleh) : _paHtmlAjukan(r, boleh, p, stK)}
    ${boleh ? `<div class="pa-bawah">${PA.kotor || E.baru ? `<span>${E.baru ? "Belum disimpan" : "Ada perubahan yang belum disimpan"}</span>` : `<span class="ok">✓ Tersimpan</span>`}<button class="btn btn-outline" onclick="paSimpan('draf')">Simpan Draf</button>${PA.langkah < 3 ? `<button class="btn btn-accent" onclick="paLangkah(${PA.langkah + 1})">Lanjut →</button>` : ""}</div>` : ""}`;
}
function _paHtmlMateri(boleh) {
  const E = PA.ed, t = _paTingkat(_paKelas(E.k).nama_kelas), bg = _paBagian(_paMapel(E.m), t);
  const baris = E.tp.map((x, i) => `<div class="pa-tp ${x.pr}"><div class="pa-tp-no">${_paE(x.no)}${_paHtmlFlip(x, i, boleh)}</div><div class="pa-tp-isi">${x.bg ? `<small>${_paE(x.bg)}</small>` : ""}<b>${_paE(x.j)}</b><p>${_paE(x.t)}</p>
      ${x.n ? `<p class="pa-num">🔢 ${_paE(x.n)}</p>` : ""}${x.pr === "lewati" ? `<input class="input" ${boleh ? "" : "disabled"} placeholder="Alasan dilewati, mis. sudah dibahas di semester lalu" value="${_paE(x.als)}" oninput="PA.ed.tp[${i}].als=this.value;PA.kotor=true">` : ""}<div id="pa-bk-${i}">${_paHtmlTanpaBuku(x, i, boleh)}</div></div>
      <div class="pa-pr">${Object.entries(PA_PR).map(([k, v]) => `<button ${boleh ? "" : "disabled"} title="${v[2]}" class="${x.pr === k ? "on" : ""}" style="--sw:${v[1]}" onclick="paPr(${i},'${k}')">${v[0]}</button>`).join("")}${boleh ? `<button class="pa-kecil" onclick="paUbahTp(${i})" title="Ubah">✏️</button>` : ""}</div></div>`).join("");
  return `<div class="pa-ket">Tentukan mana yang <b>Inti</b>, mana yang <b>Ringkas</b>, dan mana yang <b>Lewati</b>.${bg.length && E.baru && E.tp.length ? " Daftar ini draf lembaga yang disusun dari CP 2025; bebas diubah." : ""}</div>
    <div class="pa-alat">${boleh ? `<button class="btn btn-sm btn-ghost" onclick="paUbahTp(-1)">+ Tambah TP</button><button class="btn btn-sm btn-ghost" onclick="paTempel()">📋 Tempel Daftar</button><button class="btn btn-sm btn-ghost" onclick="paSalin()">📑 Salin dari Peta Lain</button>` : ""}${[...new Map(bg.filter((b) => b.cp).map((b) => [b.cp, b])).values()].map((b) => `<button class="btn btn-sm btn-ghost" onclick="paLihatCp('${b.cp}','${_paFase(t)}')">🎯 CP Resmi${bg.length > 1 ? " " + b.nama : ""}</button>`).join("")}</div>
    ${E.tp.length ? `<div class="pa-buku"><label><span>📘 Buku yang dipakai</span><input class="input" ${boleh ? "" : "disabled"} maxlength="120" placeholder="Judul buku dan penerbitnya" value="${_paE(E.buku)}" oninput="PA.ed.buku=this.value;PA.kotor=true"></label><p>Klik ikon di kiri tiap materi: <b class="hijau">✓</b> ada di buku, klik lagi <b class="merah">✕</b> tidak ada. <span id="pa-bk-jml" aria-live="polite">${_paTeksBuku(E.tp)}</span></p></div>` : ""}
    <div class="pa-tplist">${baris || `<div class="pa-kosong">${bg.length ? "Belum ada TP untuk semester ini." : "Mapel diniyah belum punya draf karena kitabnya belum diunggah."} ${boleh ? "Tulis sendiri lewat <b>Tempel Daftar</b> (satu baris satu target), atau salin dari peta lain." : ""}</div>`}</div>`;
}
// ── Cocokkan dengan buku guru: x.bk = "" belum diperiksa | "ada" | "tidak"; ikon berbalik (flip) saat diklik ──
const PA_BK = { "": ["?", "Belum diperiksa"], ada: ["✓", "Ada di buku"], tidak: ["✕", "Tidak ada di buku"] };
const _paBk = (x) => (PA_BK[x.bk] ? x.bk : "");
const _paHitungBuku = (tp) => { const n = (k) => (tp || []).filter((x) => _paBk(x) === k).length; return { jml: (tp || []).length, ada: n("ada"), tidak: n("tidak"), cek: n("ada") + n("tidak") }; };
const _paTeksBuku = (tp) => { const b = _paHitungBuku(tp); return `<b>${b.cek} dari ${b.jml}</b> sudah diperiksa${b.tidak ? `, ${b.tidak} tidak ada di buku` : ""}.`; };
const _paLabelFlip = (x) => `${x.j}: ${PA_BK[_paBk(x)][1]}`;
function _paHtmlFlip(x, i, boleh) { const k = _paBk(x); return `<button class="pa-flip ${k}" ${boleh ? "" : "disabled"} title="${PA_BK[k][1]}" aria-label="${_paE(_paLabelFlip(x))}" onclick="paFlip(${i},this)">${PA_BK[k][0]}</button>`; }
function _paHtmlTanpaBuku(x, i, boleh) {
  if (_paBk(x) !== "tidak" || x.pr === "lewati") return "";
  return `<div class="pa-tanpa"><span>Tidak ada di buku. Materi ini tetap diajarkan dari sumber lain.</span>${boleh ? `<button onclick="paLewatiBuku(${i})">Lewati saja</button>` : ""}</div>`;
}
function paFlip(i, el) {
  const x = PA.ed.tp[i]; x.bk = _paBk(x) === "ada" ? "tidak" : "ada"; PA.kotor = true;
  el.classList.remove("putar"); void el.offsetWidth; el.classList.add("putar"); clearTimeout(el._t);
  // isi diganti saat ikon tegak lurus (tengah putaran)
  el._t = setTimeout(() => { const k = _paBk(x); el.className = `pa-flip ${k} putar`; el.textContent = PA_BK[k][0]; el.title = PA_BK[k][1]; el.setAttribute("aria-label", _paLabelFlip(x)); }, 200);
  const p = qs("pa-bk-" + i), n = qs("pa-bk-jml"), s = document.querySelector(".pa-bawah span"); if (p) p.innerHTML = _paHtmlTanpaBuku(x, i, true); if (n) n.innerHTML = _paTeksBuku(PA.ed.tp);
  if (s && !PA.ed.baru) { s.className = ""; s.textContent = "Ada perubahan yang belum disimpan"; }
}
function paLewatiBuku(i) { const x = PA.ed.tp[i]; if (!String(x.als || "").trim()) x.als = "Tidak ada di buku"; paPr(i, "lewati"); }
function paPr(i, k) { const x = PA.ed.tp[i]; x.pr = k; PA.kotor = true; if (k === "lewati") Object.keys(PA.ed.tgl).forEach((d) => { PA.ed.tgl[d] = PA.ed.tgl[d].filter((v) => v !== x.id); }); const y = window.scrollY; _paGambar(); window.scrollTo(0, y); }
function paUbahTp(i) {
  const x = i < 0 ? { j: "", t: "", n: "" } : PA.ed.tp[i];
  openModal(`<div class="sp-modal"><h3>${i < 0 ? "Tambah" : "Ubah"} Tujuan Pembelajaran</h3>
    <label class="bsp-f"><span>Judul materi</span><input class="input" id="pa-j" maxlength="90" value="${_paE(x.j)}"></label>
    <label class="bsp-f"><span>Tujuan: santri mampu…</span><textarea class="input" id="pa-t" rows="3">${_paE(x.t)}</textarea></label>
    <label class="bsp-f"><span>Pertanyaan numerasi (boleh kosong)</span><input class="input" id="pa-n" value="${_paE(x.n)}"></label>
    <div class="bsp-aksi-bawah">${i >= 0 ? `<button class="btn btn-ghost" onclick="paHapusTp(${i})">🗑️ Hapus</button>` : ""}<button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" onclick="paSimpanTp(${i})">Pakai</button></div></div>`);
}
const _paBersih = (s) => String(s || "").replace(/[;|]+/g, ",").replace(/\s+/g, " ").trim();
function _paNoBaru() { return "T" + (Math.max(0, ...PA.ed.tp.map((x) => +(String(x.no).match(/^T(\d+)$/) || [])[1] || 0)) + 1); }
function paSimpanTp(i) {
  const j = _paBersih(qs("pa-j").value), t = qs("pa-t").value.trim(), n = qs("pa-n").value.trim(); if (!j) { toast("Judul materi wajib diisi", "err"); return; }
  if (i < 0) PA.ed.tp.push({ id: _paId(), no: _paNoBaru(), j, t, n, el: 0, cp: "", bg: "", pr: "inti", als: "" }); else Object.assign(PA.ed.tp[i], { j, t, n });
  PA.kotor = true; closeModal(); _paGambar();
}
function paHapusTp(i) { const [x] = PA.ed.tp.splice(i, 1); Object.keys(PA.ed.tgl).forEach((d) => { PA.ed.tgl[d] = PA.ed.tgl[d].filter((v) => v !== x.id); }); PA.kotor = true; closeModal(); _paGambar(); }
function paTempel() {
  openModal(`<div class="sp-modal"><h3>Tempel Daftar Target</h3><p class="bsp-ket">Satu baris satu materi. Tambahkan tujuan setelah tanda titik dua, misalnya <b>Hukum mad: membedakan mad asli dan mad far'i</b>.</p>
    <textarea class="input" id="pa-tempel" rows="9"></textarea><div class="bsp-aksi-bawah"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" onclick="paPakaiTempel()">Tambahkan</button></div></div>`);
}
function paPakaiTempel() {
  const b = qs("pa-tempel").value.split("\n").map((x) => x.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim()).filter(Boolean); if (!b.length) { toast("Daftar masih kosong", "err"); return; }
  b.forEach((x) => { const [j, ...t] = x.split(":"); PA.ed.tp.push({ id: _paId(), no: _paNoBaru(), j: _paBersih(j).slice(0, 90), t: t.join(":").trim(), n: "", el: 0, cp: "", bg: "", pr: "inti", als: "" }); });
  PA.kotor = true; closeModal(); _paGambar(); toast(`${b.length} target ditambahkan`, "ok");
}
function _paTautPanduan(id, fase) {
  const p = PA_PANDUAN[id]; if (!p) return ""; const h = p[1][fase];
  return `<p class="pa-panduan"><a href="${PA_PANDUAN_URL}${p[0]}${h ? "#page=" + h : ""}" target="_blank" rel="noopener">📘 Panduan resmi Kemendikdasmen (PDF)</a> ${h ? `— contoh alur TP mulai halaman PDF ${h}` : "— contoh alur TP untuk fase ini belum tersedia"}</p>`;
}
async function paLihatCp(id, fase) {
  try {
    const d = await _cpMuatMapel(id), f = d && d.fase[fase]; if (!f) { toast("CP fase ini tidak tersedia", "warn"); return; }
    openModal(`<div class="sp-modal"><h3>🎯 CP Resmi — Fase ${fase}</h3><p class="bsp-ket">${_paE(_cpJudulRapi(d.nama))} · ${_paE(f.judul)} · ${_paE(CP_VERSI[CP_VERSI.length - 1].dasar)}</p>${_paTautPanduan(id, fase)}${f.elemen.map((e, i) => { const n = PA.ed ? PA.ed.tp.filter((x) => x.cp === id && x.el === i + 1 && x.pr !== "lewati").length : 0; return `<div class="pa-cp"><b>${_paE(e.nama)}</b> <i class="${n ? "" : "nol"}">${n} TP dipakai</i>${e.cp.map((c) => `<p>${_paE(c)}</p>`).join("")}</div>`; }).join("")}</div>`, { lebar: true });
  } catch (e) { toast("Gagal memuat CP: " + (e.message || e), "err"); }
}

// ── Kalender ──
function _paHtmlKalender(r, boleh) {
  const E = PA.ed, ini = _spHariIni(), byId = Object.fromEntries(E.tp.map((x) => [x.id, x])), selesai = _paSelesai(E.k, E.m), bln = {};
  r.s.slot.forEach((x, i) => (bln[x.d.slice(0, 7)] = bln[x.d.slice(0, 7)] || []).push({ ...x, i }));
  if (!r.s.slot.length) return `<div class="pa-kosong">Belum ada pertemuan. Periksa jadwal pelajaran dan Kalender Akademik.</div>`;
  const opsi = (v) => `<option value="">— Pilih materi —</option>${E.tp.filter((x) => x.pr !== "lewati").map((x) => `<option value="${_paE(x.id)}" ${x.id === v ? "selected" : ""}>${_paE(x.no)} · ${_paE(x.j)}</option>`).join("")}<option value="uh" ${v === "uh" ? "selected" : ""}>📝 Ulangan harian</option><option value="cad" ${v === "cad" ? "selected" : ""}>🕊️ Cadangan / pengulangan</option>`;
  const semuaBulan = []; { const a = new Date(r.s.rentang.awal.slice(0, 7) + "-01T00:00:00"), b = new Date(r.s.rentang.akhir + "T00:00:00"); for (; a <= b; a.setMonth(a.getMonth() + 1)) semuaBulan.push(_spISO(a).slice(0, 7)); }
  const ajar = new Set(r.s.slot.map((x) => x.d)), namaLibur = {}; PA.kaldik.forEach((k) => { if (!r.s.libur.has(k.tanggal_mulai)) return; const b = k.tanggal_mulai.slice(0, 7); (namaLibur[b] = namaLibur[b] || []).push(`${_spTgl(k.tanggal_mulai)}${k.tanggal_selesai && k.tanggal_selesai !== k.tanggal_mulai ? "–" + _spTgl(k.tanggal_selesai) : ""}: ${k.judul}`); });
  return `<div class="pa-ket">Hanya tanggal mengajar Antum yang tampil. Pilih materi di tiap pertemuan; warna merah berarti inti, kuning ringkas.</div>
    ${boleh ? `<div class="pa-alat"><button class="btn btn-sm btn-accent" onclick="paOtomatis()">⚡ Susun Otomatis</button><button class="btn btn-sm btn-ghost" onclick="paOtomatis(true)" title="Pertemuan yang sudah lewat tidak diubah">🧹 Rapikan Sisa Pertemuan</button></div>` : ""}
    ${r.belumTaruh.length ? `<div class="pa-info kurang">⚠️ Belum kebagian pertemuan: ${r.belumTaruh.map((x) => `<b>${_paE(x.no)} ${_paE(x.j)}</b>`).join(", ")}. Gabungkan dalam satu pertemuan atau tandai Lewati.</div>` : ""}
    ${r.hilang ? `<div class="pa-info kurang">📅 Kalender atau jadwal berubah: ${r.hilang} pertemuan lama tidak ada lagi. Tekan <b>Rapikan Sisa Pertemuan</b>.</div>` : ""}
    ${semuaBulan.map((b) => { const [y, m] = b.split("-").map(Number), d = bln[b] || [], awal = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate();
      const mini = Array.from({ length: awal }, () => "<i></i>").join("") + Array.from({ length: n }, (_, i) => { const s = `${b}-${String(i + 1).padStart(2, "0")}`; return `<i class="${ajar.has(s) ? "ajar" : r.s.libur.has(s) ? "libur" : ""} ${s === ini ? "kini" : ""}">${i + 1}</i>`; }).join("");
      return `<section class="pa-bulan"><aside><h4>${PA_BULAN[m - 1]}<small>${y}</small></h4><div class="pa-mini"><u>A</u><u>S</u><u>S</u><u>R</u><u>K</u><u>J</u><u>S</u>${mini}</div><p><b>${d.length}</b> pertemuan</p>${(namaLibur[b] || []).slice(0, 4).map((x) => `<small>${_paE(x)}</small>`).join("")}</aside>
        <div class="pa-hari">${d.map((x) => { const v = E.tgl[x.k] || [], a = byId[v[0]], z = byId[v[1]], w = a ? PA_PR[a.pr][1] : v[0] === "uh" ? "#7c3aed" : v[0] === "cad" ? "#94a3b8" : "#cbd5e1";
          return `<div class="pa-tgl ${x.d < ini ? "lewat" : ""} ${x.d === ini ? "kini" : ""}" style="--sw:${w}"><div class="pa-tgl-a"><b>${+x.d.slice(8)}</b><span>${SP_NM_HARI[new Date(x.d + "T00:00:00").getDay()]}<small>Pertemuan ${x.i + 1}</small></span>${a && selesai.has(a.id) ? `<em title="Sudah lulus cek paham">✅</em>` : ""}</div>
            <select ${boleh ? "" : "disabled"} aria-label="Materi ${_spTgl(x.d)}" onchange="paTaruh('${x.k}',0,this.value)">${opsi(v[0])}</select>
            ${a && (z || boleh) ? (z || E.dua === x.k ? `<select ${boleh ? "" : "disabled"} aria-label="Materi kedua ${_spTgl(x.d)}" onchange="paTaruh('${x.k}',1,this.value)">${opsi(v[1]).replace("— Pilih materi —", "— Tidak digabung —")}</select>` : `<button class="pa-gab" onclick="PA.ed.dua='${x.k}';paSegar()">+ gabung materi</button>`) : ""}
            ${a && a.t ? `<p>${_paE(a.t)}</p>` : ""}</div>`; }).join("") || `<div class="pa-kosong">Tidak ada pertemuan bulan ini (libur atau ujian).</div>`}</div></section>`; }).join("")}`;
}
function paSegar() { const y = window.scrollY, c = document.querySelector("#page-container"), yc = c ? c.scrollTop : 0; _paGambar(); window.scrollTo(0, y); if (c) c.scrollTop = yc; }
function paTaruh(k, i, v) { const a = (PA.ed.tgl[k] || []).slice(); if (v) a[i] = v; else a.splice(i, 1); PA.ed.tgl[k] = [...new Set(a.filter(Boolean))]; if (["uh", "cad"].includes(a[0])) PA.ed.tgl[k] = [a[0]]; PA.ed.dua = ""; PA.kotor = true; paSegar(); }

// ── Periksa, ajukan, sahkan ──
function _paHtmlAjukan(r, boleh, p, stK) {
  const E = PA.ed, tanpaAlasan = r.lewati.filter((x) => !String(x.als || "").trim()), masalah = [];
  if (!r.pakai.length) masalah.push("Belum ada TP yang dipakai."); if (r.belumTaruh.length) masalah.push(`${r.belumTaruh.length} TP belum punya pertemuan.`);
  if (r.kosong) masalah.push(`${r.kosong} pertemuan belum diisi.`); if (tanpaAlasan.length) masalah.push(`Alasan belum diisi untuk ${tanpaAlasan.map((x) => x.no).join(", ")}.`);
  const kunci = PA.kotor || E.baru, pimpin = !PA.pengelola && !STATE.modeLihat, bolehPeriksa = pimpin && !kunci && stK === "usulan" && _paPeny();
  const bolehSah = pimpin && !kunci && _paKepala() && (stK === "diperiksa" || (stK === "usulan" && !(RG.penyelenggara || []).length));
  return `<div class="pa-ajukan"><div class="pa-kotak"><h4>Ringkasan</h4><ul><li><b>${r.pakai.length}</b> TP dipakai dalam <b>${r.s.slot.length}</b> pertemuan</li>${r.elSemua ? `<li><b>${r.elPakai} dari ${r.elSemua}</b> elemen CP dalam draf tersentuh</li>` : ""}<li><b>${r.lewati.length}</b> TP dilewati${r.lewati.length ? `: ${r.lewati.map((x) => _paE(x.j)).join(", ")}` : ""}</li></ul>
      ${masalah.length ? `<div class="pa-info kurang">${masalah.map(_paE).join("<br>")}</div>` : `<div class="pa-info baik">✓ Peta lengkap dan siap diajukan.</div>`}
      <div class="pa-alat">${boleh && ["kosong", "draf", "kembali"].includes(stK) || (boleh && kunci) ? `<button class="btn btn-accent" ${masalah.length ? "disabled" : ""} onclick="paSimpan('usulan')">📤 Ajukan ke Penyelenggara</button>` : ""}
        ${bolehPeriksa ? `<button class="btn btn-accent" onclick="paStatus('diperiksa')">✓ Sudah Diperiksa</button>` : ""}${bolehSah ? `<button class="btn btn-accent" onclick="paStatus('disahkan')">🖋️ Sahkan</button>` : ""}
        ${bolehPeriksa || bolehSah ? `<button class="btn btn-outline" onclick="paKembalikan()">↩️ Kembalikan</button>` : ""}
        ${p && !kunci ? `<button class="btn btn-ghost" onclick="paCetak('${E.k}','${E.m}')">🖨️ Cetak</button>` : ""}</div></div>
    <div class="pa-kotak"><h4>Perjalanan Peta</h4><ol class="pa-jalan">${[["Lembaga menyiapkan draf", true], ["Guru memilih dan mengajukan", ["usulan", "diperiksa", "disahkan"].includes(stK)], ["Penyelenggara memeriksa", ["diperiksa", "disahkan"].includes(stK)], ["Kepala PKBM mengesahkan", stK === "disahkan"]].map(([l, ok]) => `<li class="${ok ? "ok" : ""}">${l}</li>`).join("")}</ol>
      ${((p && p.log) || []).slice(-6).reverse().map((x) => `<small class="pa-log">${new Date(x.t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} · ${_paE((PA_STATUS[x.s] || [x.s])[0])} · ${_paE(String(x.o || "").split(",")[0])}</small>`).join("")}</div></div>`;
}
const _paInti = (tp) => JSON.stringify((tp || []).map((x) => [x.id, x.j, x.t, x.pr]));
async function _paTulis(k, m, isi) {
  if (PA.pengelola || STATE.modeLihat || STATE.ruang !== PA.ruang) throw new Error("buka ruang jenjangnya dulu untuk mengubah");
  const baru = await _kvGabung(_paKunciPeta(k), { [m]: isi }); PA.peta[k] = baru && baru[m] ? baru : { ...(PA.peta[k] || {}), [m]: { ...((PA.peta[k] || {})[m] || {}), ...isi } };
}
async function paSimpan(status) {
  const E = PA.ed; if (!E || !_paBolehSusun(E.k, E.m)) return; if (!E.tp.length) { toast("Belum ada TP", "err"); return; }
  const lama = (PA.peta[E.k] || {})[E.m] || {}, kunci = new Set(_paPertemuan(E.k, E.m).slot.map((x) => x.k)), ini = _spHariIni();
  // materi disahkan & isinya tidak berubah (hanya geser tanggal) → tetap disahkan; bila materi berubah → harus diajukan lagi
  if (status === "draf" && ["disahkan", "diperiksa", "usulan"].includes(lama.status)) {
    if (_paInti(lama.tp) === _paInti(E.tp)) status = lama.status;
    else if (!(await konfirmasiTema("Pilihan materi berubah, jadi peta ini perlu diajukan dan disahkan lagi. Simpan?", { judul: "Materi Berubah", teksOk: "Simpan" }))) return;
  }
  const tgl = Object.fromEntries(Object.entries(E.tgl).filter(([k, v]) => (v || []).length && (kunci.has(k) || k.slice(0, 10) < ini)));
  const log = lama.status === status ? lama.log || [] : [...(lama.log || []), { s: status, o: STATE.guruNama || "", t: Date.now() }].slice(-20);
  try {
    await _paTulis(E.k, E.m, { tp: E.tp, tgl, buku: String(E.buku || "").trim(), status, oleh: lama.status === status && status === "disahkan" ? lama.oleh || "" : STATE.guruNama || "", t: Date.now(), catatan: status === "usulan" ? "" : lama.catatan || "", log });
    if (typeof _rgLog === "function") _rgLog("peta-" + status, { kelas: _paKelas(E.k).nama_kelas, mapel: _paMapel(E.m).nama_mapel });
    E.baru = false; E.tgl = tgl; PA.kotor = false; toast(status === "usulan" ? "Peta diajukan ke penyelenggara" : "Peta tersimpan", "ok"); paSegar();
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
}
async function paStatus(status, catatan = "") {
  const E = PA.ed, lama = (PA.peta[E.k] || {})[E.m]; if (!lama) return; if (status === "diperiksa" ? !_paPeny() : status === "disahkan" ? !_paKepala() : !(_paPeny() || _paKepala())) return;
  if (status === "disahkan" && !(await konfirmasiTema(`Sahkan peta ${_paE(_paMapel(E.m).nama_mapel)} ${_paE(_paKelas(E.k).nama_kelas)} semester ${_paSemNm()} ${PA.th}?`, { judul: "Sahkan Kurikulum", teksOk: "Sahkan" }))) return;
  try {
    await _paTulis(E.k, E.m, { status, catatan, sah: status === "disahkan" ? { o: STATE.guruNama || "", t: Date.now() } : null, log: [...(lama.log || []), { s: status, o: STATE.guruNama || "", t: Date.now() }].slice(-20) });
    if (typeof _rgLog === "function") _rgLog("peta-" + status, { kelas: _paKelas(E.k).nama_kelas, mapel: _paMapel(E.m).nama_mapel });
    toast(PA_STATUS[status][0], "ok"); paSegar();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function paKembalikan() { const c = await promptTema("Apa yang perlu diperbaiki guru?", "", {}); if (c && c.trim()) paStatus("kembali", c.trim()); }

// ── Salin dari tahun lalu / kelas lain ──
async function paSalin() {
  const E = PA.ed, [y] = PA.th.split("/").map(Number), t = _paTingkat(_paKelas(E.k).nama_kelas), nm = _paMapel(E.m).nama_mapel;
  try {
    const d = _paData(await _paDb("kuliah_pengaturan", "kunci,nilai").or([y - 1, y].map((x) => `kunci.like.peta:${x}/${x + 1}:%`).join(",")));
    PA.sumber = d.flatMap((x) => { const [, th, sem, k] = x.kunci.split(":"); return Object.entries(x.nilai || {}).filter(([m, p]) => p && (p.tp || []).length && !(th === PA.th && sem === PA.sem && k === E.k && m === E.m) && (_paMapel(m).nama_mapel === nm)).map(([m, p]) => ({ th, sem, k, m, p })); })
      .sort((a, b) => (_paTingkat(_paKelas(b.k).nama_kelas) === t) - (_paTingkat(_paKelas(a.k).nama_kelas) === t) || (b.sem === PA.sem) - (a.sem === PA.sem) || b.th.localeCompare(a.th));
    openModal(`<div class="sp-modal"><h3>Salin Peta ${_paE(nm)}</h3><p class="bsp-ket">Materi dan urutannya disalin, lalu tanggalnya disesuaikan dengan kalender semester ini.</p>${PA.sumber.map((s, i) => `<button class="pa-sumber" onclick="paPakaiSalin(${i})"><b>${_paE(_paKelas(s.k).nama_kelas || "Kelas lama")} · ${_paSemNm(s.sem)} ${_paE(s.th)}</b><small>${s.p.tp.filter((x) => x.pr !== "lewati").length} TP dipakai · ${PA_STATUS[_paStatus(s.p)][0]}</small></button>`).join("") || `<div class="pa-kosong">Belum ada peta ${_paE(nm)} lain yang tersimpan untuk disalin.</div>`}</div>`);
  } catch (e) { toast("Gagal memuat: " + (e.message || e), "err"); }
}
function paPakaiSalin(i) {
  const s = PA.sumber[i], E = PA.ed; if (!s || !E) return;
  E.tp = s.p.tp.map((x) => ({ ...x, bk: "" })); const urut = Object.keys(s.p.tgl || {}).sort().map((k) => s.p.tgl[k]).filter((v) => (v || []).length), slot = _paPertemuan(E.k, E.m).slot;
  // pertemuan lebih sedikit → cadangan dibuang dulu; masih kurang → disusun ulang otomatis
  while (urut.length > slot.length) { const c = urut.map((v) => v[0]).lastIndexOf("cad"); if (c < 0) break; urut.splice(c, 1); }
  if (!urut.length || urut.length > slot.length) _paOtomatis(); else { E.tgl = {}; slot.forEach((x, n) => (E.tgl[x.k] = [...(urut[n] || ["cad"])])); }
  PA.kotor = true; PA.langkah = 2; closeModal(); _paGambar(); toast("Peta disalin dan tanggalnya disesuaikan", "ok");
}

// ── Pantauan Kepala PKBM ──
function _paBarisPantau() {
  const ini = _spHariIni();
  return _paPasangan().map((x) => {
    const p = (PA.peta[x.k] || {})[x.m], r = _paRingkas(x.k, x.m, p), jr = PA.jurnal.filter((j) => j.kelas_id === x.k && j.mapel_id === x.m), rencana = r.s.slot.filter((z) => z.d <= ini);
    const no = new Set(jr.flatMap((j) => _paNoJurnal(j.materi_pokok))), diajar = r.pakai.filter((t) => no.has(String(t.no)));
    const target = new Set(rencana.filter((z) => z.d < ini).flatMap((z) => ((p && p.tgl) || {})[z.k] || []));
    const cek = r.pakai.map((t) => (PA.paham[x.k] || {})[`${x.m}|${t.id}`]).filter((c) => c && c.pct != null);
    return { ...x, p, r, st: _paStatus(p), bk: _paHitungBuku(p && p.tp), jr, rencana, diajar, telat: r.pakai.filter((t) => target.has(t.id) && !no.has(String(t.no))), paham: cek.length ? Math.round(cek.reduce((a, c) => a + c.pct, 0) / cek.length) : null, rendah: cek.filter((c) => c.pct < PA_BATAS).length };
  });
}
function _paHtmlPantau() {
  const semua = _paBarisPantau(), d = PA.kls ? semua.filter((x) => x.k === PA.kls) : semua, n = (...s) => d.filter((x) => s.includes(x.st)).length;
  const tanpa = {}; d.forEach((x) => ((x.p && x.p.tp) || []).filter((t) => _paBk(t) === "tidak").forEach((t) => { const k = `${_paMapel(x.m).nama_mapel} · ${t.j}`; (tanpa[k] = tanpa[k] || []).push(`${_paKelas(x.k).nama_kelas}${t.pr === "lewati" ? " (dilewati)" : " (sumber lain)"}`); }));
  const lewat = {}, dipakai = {}; d.forEach((x) => (x.p ? x.p.tp || [] : []).forEach((t) => { const o = t.pr === "lewati" ? lewat : dipakai, k = `${_paMapel(x.m).nama_mapel} · ${t.j}`; (o[k] = o[k] || []).push(_paKelas(x.k).nama_kelas + (t.als ? ` (${t.als})` : "")); }));
  const top = (o) => Object.entries(o).sort((a, b) => b[1].length - a[1].length).slice(0, 12);
  return `${_paInfoSem()}<div class="pa-ubin">${[["Mapel × Kelas", d.length, "#334155"], ["Belum Disusun", n("kosong", "draf", "kembali"), "#dc2626"], ["Menunggu Diperiksa", n("usulan"), "#2563eb"], ["Menunggu Pengesahan", n("diperiksa"), "#d97706"], ["Disahkan", n("disahkan"), "#16a34a"], ["Selesai Dicek dengan Buku", d.filter((x) => x.bk.jml && x.bk.cek === x.bk.jml).length, "#0f766e"]].map(([l, v, w]) => `<div style="--sw:${w}"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
    <div class="pa-saring"><button class="${PA.kls ? "" : "on"}" onclick="paPilih('kls','')">Semua Kelas</button>${PA.kelas.map((k) => `<button class="${k.id === PA.kls ? "on" : ""}" onclick="paPilih('kls','${k.id}')">${_paE(k.nama_kelas)}</button>`).join("")}<button class="pa-kanan" onclick="paCetak('${PA.kls}')">🖨️ Buku Kurikulum</button></div>
    <div class="pa-tabel"><table><thead><tr><th>Kelas</th><th>Mapel & Guru</th><th>Status</th><th>Cek Buku</th><th>Elemen CP</th><th>TP Diajarkan</th><th>Pertemuan</th><th>Rata-rata Paham</th><th></th></tr></thead><tbody>${d.map((x) => { const st = PA_STATUS[x.st], jp = x.r.pakai.length; return `<tr><td>${_paE(_paKelas(x.k).nama_kelas)}</td><td><b>${_paE(_paMapel(x.m).nama_mapel)}</b><small>${_paE([...x.g].map(_paGuru).filter(Boolean).join(", ") || "—")}</small></td><td><em style="--sw:${st[1]}">${st[0]}</em></td>
      <td>${x.bk.jml ? `<b class="${x.bk.cek === x.bk.jml ? "hijau" : ""}">${x.bk.cek}/${x.bk.jml}</b>${x.bk.tidak ? `<small class="merah">${x.bk.tidak} tidak ada di buku</small>` : ""}${x.p.buku ? `<small>${_paE(x.p.buku)}</small>` : ""}` : "Belum mulai"}</td><td>${x.r.elSemua ? `${x.r.elPakai}/${x.r.elSemua}` : "—"}</td><td>${jp ? `<div class="pa-bar"><i style="width:${Math.round((x.diajar.length / jp) * 100)}%"></i></div>${x.diajar.length}/${jp}${x.telat.length ? `<small class="merah">${x.telat.length} terlewat jadwal</small>` : ""}` : "—"}</td><td>${x.jr.length}/${x.rencana.length}<small>dari ${x.r.s.slot.length}</small></td>
      <td>${x.paham == null ? "—" : `<b class="${x.paham < PA_BATAS ? "merah" : "hijau"}">${x.paham}%</b>${x.rendah ? `<small>${x.rendah} TP di bawah ${PA_BATAS}%</small>` : ""}`}</td><td>${x.p ? `<button class="btn btn-sm btn-ghost" onclick="paTinjau('${x.k}','${x.m}')">Buka</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="9">Belum ada jadwal pelajaran.</td></tr>`}</tbody></table></div>
    <div class="pa-ajukan"><div class="pa-kotak"><h4>✅ Paling Banyak Dipakai</h4>${top(dipakai).map(([k, v]) => `<p>${_paE(k)} <small>${v.length} kelas</small></p>`).join("") || "<p>Belum ada peta tersimpan.</p>"}</div><div class="pa-kotak"><h4>⏭️ Sering Dilewati</h4>${top(lewat).map(([k, v]) => `<p>${_paE(k)} <small>${_paE(v.join(", "))}</small></p>`).join("") || "<p>Belum ada TP yang dilewati.</p>"}</div><div class="pa-kotak"><h4>📕 Tidak Ada di Buku</h4>${top(tanpa).map(([k, v]) => `<p>${_paE(k)} <small>${_paE(v.join(", "))}</small></p>`).join("") || "<p>Belum ada materi yang ditandai.</p>"}</div></div>`;
}
async function paTinjau(k, m) { await paSunting(k, m); PA.langkah = 3; _paGambar(); }

// ── Cetak: satu mapel, satu kelas, atau satu jenjang ──
function paCetak(kelasId, mapelId) {
  const d = _paPasangan().filter((x) => (!kelasId || x.k === kelasId) && (!mapelId || x.m === mapelId) && _paStatus((PA.peta[x.k] || {})[x.m]) !== "kosong"); if (!d.length) { toast("Belum ada peta tersimpan untuk dicetak", "warn"); return; }
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela baru untuk mencetak", "err"); return; }
  const isi = d.map((x) => {
    const p = PA.peta[x.k][x.m], r = _paRingkas(x.k, x.m, p), t = _paTingkat(_paKelas(x.k).nama_kelas), tgl = (id) => r.s.slot.filter((s) => (p.tgl[s.k] || []).includes(id)).map((s) => _spTgl(s.d)).join(", ");
    return `<section><h2>${_paE(_paMapel(x.m).nama_mapel)} — ${_paE(_paKelas(x.k).nama_kelas)}</h2><p>${_paPaket(t)} · Fase ${_paFase(t)} · Tutor: ${_paE([...x.g].map(_paGuru).filter(Boolean).join(", ") || "—")} · ${r.s.slot.length} pertemuan${p.buku ? ` · Buku: ${_paE(p.buku)}` : ""} · Status: ${PA_STATUS[_paStatus(p)][0]}${p.sah && p.status === "disahkan" ? ` oleh ${_paE(String(p.sah.o))}, ${new Date(p.sah.t).toLocaleDateString("id-ID", { dateStyle: "long" })}` : ""}</p>
      <table><thead><tr><th>No</th><th>Materi</th><th>Tujuan Pembelajaran</th><th>Kedalaman</th><th>Tanggal</th></tr></thead><tbody>${r.pakai.map((z) => `<tr><td>${_paE(z.no)}</td><td><b>${_paE(z.j)}</b>${z.bg ? `<br><small>${_paE(z.bg)}</small>` : ""}</td><td>${_paE(z.t)}</td><td>${PA_PR[z.pr][0]}</td><td>${tgl(z.id) || "—"}</td></tr>`).join("")}</tbody></table>
      ${r.lewati.length ? `<p><b>Tidak dipakai semester ini:</b> ${r.lewati.map((z) => `${_paE(z.j)}${z.als ? ` (${_paE(z.als)})` : ""}`).join("; ")}</p>` : ""}</section>`; }).join("");
  const judul = mapelId ? "PETA MENGAJAR" : "BUKU KURIKULUM", nm = PA_RUANG[PA.ruang].nama;
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${judul} ${_paE(nm)}</title><style>body{font-family:Arial,sans-serif;font-size:11px;color:#111;margin:14mm}header{text-align:center;border-bottom:3px double #111;padding-bottom:8px}h1{font-size:17px;margin:0}h2{font-size:13px;margin:16px 0 2px}table{width:100%;border-collapse:collapse;margin:4px 0}th,td{border:1px solid #666;padding:4px;vertical-align:top;text-align:left}th{background:#eee}tr{break-inside:avoid}h2,h2+p{break-after:avoid}footer{display:flex;justify-content:space-between;margin-top:34px;text-align:center;break-inside:avoid}footer div{width:40%}footer u{display:block;margin-top:56px;text-decoration:none;border-top:1px solid #111}</style></head><body>
    <header><h1>${judul}</h1><p>PKBM Al-Umm Barabai · ${_paE(nm)}${kelasId ? " · " + _paE(_paKelas(kelasId).nama_kelas) : ""}<br>Semester ${_paSemNm()} Tahun Pelajaran ${PA.th} · Acuan mapel umum: CP 2025 (Kepka BSKAP 046/H/KR/2025)</p></header>${isi}
    <footer><div>Penyelenggara<u>&nbsp;</u></div><div>Kepala PKBM<u>&nbsp;</u></div></footer><script>setTimeout(()=>print(),400)<\/script></body></html>`); w.document.close();
}

// ── Pemasangan: tab pertama di halaman Silabus & menu Pengelola ──
(function () {
  const pasang = () => {
    const pg = document.getElementById("page-silabus"); if (!pg || document.getElementById("sl-tab-peta")) return; const bar = pg.querySelector("div"); if (!bar) return;
    bar.insertAdjacentHTML("afterbegin", `<button id="sl-tabbtn-peta" class="btn btn-outline" onclick="gantiTabSilabus('peta')">🗺️ Peta Mengajar</button>`); bar.insertAdjacentHTML("afterend", `<div id="sl-tab-peta" style="display:none"></div>`);
  };
  if (typeof gantiTabSilabus === "function") {
    const a = gantiTabSilabus;
    gantiTabSilabus = function (tab) {
      if (tab !== "peta") { const r = a.apply(this, arguments); pasang(); const t = qs("sl-tab-peta"), b = qs("sl-tabbtn-peta"); if (t) t.style.display = "none"; if (b) b.className = "btn btn-outline"; return r; }
      _spPasang(); pasang(); SILABUS_TAB_AKTIF = "peta";
      ["materi", "cpatp", "prosem", "cp"].forEach((x) => { const el = qs("sl-tab-" + x), bt = qs("sl-tabbtn-" + x); if (el) el.style.display = "none"; if (bt) bt.className = "btn btn-outline"; });
      const t = qs("sl-tab-peta"); if (!t) return; t.style.display = ""; qs("sl-tabbtn-peta").className = "btn btn-accent"; paBuka(t);
    };
    SILABUS_TAB_AKTIF = "peta";
  }
  if (typeof RG_IKON !== "undefined") RG_IKON["pg-peta"] = '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>';
  if (typeof RG_MENU_PENGELOLA !== "undefined") { const g = RG_MENU_PENGELOLA.find((x) => x.group === "Kurikulum"); if (g && !g.items.some((x) => x[0] === "pg-peta")) g.items.push(["pg-peta", "", "Pantauan Kurikulum"]); }
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-peta")) PG_MODUL_SIAP.push("pg-peta");
  if (typeof rgBukaPengelola === "function") {
    const a = rgBukaPengelola;
    rgBukaPengelola = async function (key) { if (key !== "pg-peta") return a.apply(this, arguments); return paBuka(_rgBukaHal("pg-peta", "Pantauan Kurikulum", ""), { pengelola: true }); };
  }
})();
