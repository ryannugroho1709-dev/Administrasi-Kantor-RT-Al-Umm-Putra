// ===================== CEK BATAS SSH (Draft RKAS → barang SSH ARKAS 2027) =====================
// Tiap rincian Draft dicocokkan ke satu barang SSH ARKAS (nama, satuan, batas atas, rekening).
// Hasilnya: Aman / Perlu Solusi / Melebihi / Tidak Ada di SSH, beserta saran yang SAH
// (ganti satuan, gabung seperti RKAS 2026, rinci per judul, turunkan harga, atau tanya Dinas).
// Peta bawaan di bawah ini dibuat dari pola Arsip RKAS 2026 + SSH 2027; Bendahara bisa mengganti
// barangnya per uraian (tersimpan di BSP.umum.peta_ssh) dan semua jenjang melihat hasil yang sama.

// [kodeBarang, nama di ARKAS, satuan, batas atas, kode rekening]
const CS_B = {
  spanduk: ["1.1.12.01.03.0003.00928", "SSH27. Spanduk-Spanduk (SSH27)", "Buah", 311500, "5.1.02.01.01.0026"],
  ekskul: ["8.1.02.02.01.0029.00088", "SBU27. Upah Tutor-(SBU27)", "Orang / Bulan", 300000, "5.1.02.02.01.0029"],
  ekskuljam: ["8.1.02.02.01.0029.00084", "SBU27. Instruktur LKP-Non ASN (SBU27)", "Orang / Jam", 150000, "5.1.02.02.01.0029"],
  bus: ["8.1.02.02.04.0036.00013", "SBU27. Sewa Mobil Bus/Angkutan Umum-(SBU27)", "Buah", 9000000, "5.1.02.02.04.0036"],
  bantal: ["1.3.02.05.02.0006.00278", "SSH27. Bantal Guling-Silikon (SSH27)", "Buah", 129000, "5.2.02.05.02.0006"],
  hansaplast: ["1.1.12.01.01.0012.03232", "SSH27. Hansaplast-Roll Kain; Ukuran 1,25 x 100 cm (SSH27)", "Roll", 7500, "5.1.02.01.01.0012"],
  kapas: ["1.1.12.01.01.0012.04514", "SSH27. Kapas-(SSH27)", "Per Bungkus", 50000, "5.1.02.01.01.0012"],
  nyamuk: ["1.1.12.01.01.0012.03633", "SSH27. Obat Nyamuk Spray-600 ML (SSH27)", "Botol", 46000, "5.1.02.01.01.0012"],
  kayuputih: ["1.1.12.01.01.0012.03549", "SSH27. Minyak Kayu Putih-kemasan 30 ml (SSH27)", "Botol", 15500, "5.1.02.01.01.0012"],
  paracetamol: ["1.1.12.01.04.0001.00156", "Paracetamol Drop 100 mg/ml-Bahan Medis", "Botol", 17760, "5.1.02.01.01.0037"],
  kasa: ["1.1.12.01.01.0012.03793", "SSH27. Perban-kassa roll, 10 cm x 4 yard (SSH27)", "Roll", 26500, "5.1.02.01.01.0012"],
  p3k: ["1.3.02.08.05.0002.00001", "P3K/First Aid Kit-Tas Emergency Selempang, Sudah termasuk Isi P3K Tipe C", "Buah", 1181250, "5.1.02.01.01.0012"],
  buku: ["1.3.05.01.01.0001.00064", "SSH27. PEMBINAAN SD-Buku Bacaan / Pembelajaran ; SD (SSH27)", "Buah", 125000, "5.2.05.01.01.0001"],
  mikroskop: ["1.3.02.04.01.0005.00001", "Mikroskop-Mikroskop Digital Camera, Sensivitas tinggi, Noise rendah, Koreksi Warna Sangat baik, Kompatibilitas dengan MS Windows", "Unit", 5564000, "5.2.02.08.01.0011"],
  neraca: ["1.1.12.01.01.0005.00331", "SSH27. Timbangan-Digital (SSH27)", "Buah", 509000, "5.1.02.01.01.0005"],
  tukang: ["8.1.02.02.01.0016.00088", "SBU27. Upah Tukang harian-(SBU27)", "Orang / Hari", 150000, "5.1.02.02.01.0016"],
  cctv: ["1.3.02.10.02.0004.00014", "SSH27. CCTV 8 Kamera-Alat Kantor Lainnya (SSH27)", "Paket", 8721000, "5.2.02.10.02.0004"],
  kursi: ["1.3.02.05.02.0001.00088", "SSH27. Kursi Pertemuan-(SSH27)", "Buah", 369000, "5.2.02.05.02.0001"],
  mejaset: ["1.3.02.05.02.0001.00114", "SSH27. Meja Komputer dan Kursi-Meja Komputer (90x60x73cm) dan Kursi Staff (SSH27)", "Set", 1557500, "5.2.02.05.02.0001"],
  papantulis: ["1.3.02.05.02.0001.00106", "SSH27. Pengadaan Mebel Sekolah-Papan Tulis (SSH27)", "Buah", 1557500, "5.2.02.05.02.0001"],
  router: ["1.3.02.10.02.0005.00186", "SSH27. Router-300Mbps Data Wireless (SSH27)", "Buah", 1022500, "5.2.02.10.02.0005"],
  pc: ["1.3.02.10.01.0002.00120", "SSH27. Personal Computer-(SSH27)", "Unit", 16352000, "5.2.02.10.01.0002"],
  aio: ["1.3.02.10.01.0002.00096", "SSH27. PC Unit-Touch Screen, All in One, Core i5 RAM 8 GB HDD 512 GB (SSH27)", "Buah", 19137000, "5.2.02.10.01.0002"],
  laptop: ["1.3.02.10.01.0002.00079", "SSH27. Laptop-Campuran (SSH27)", "Unit", 15194000, "5.2.02.10.01.0002"],
  tablet: ["1.3.02.10.01.0002.00109", "SSH27. Tablet PC-Wifi/LTE (SSH27)", "Unit", 8825000, "5.2.02.10.01.0002"],
  printer: ["1.3.02.10.02.0003.00025", "SSH27. Printer-Print, Scan, Copy (SSH27)", "Buah", 3397500, "5.2.02.10.02.0003"],
  lcd: ["1.3.02.05.01.0005.00120", "SSH27. Proyektor-3 LCD Technology (SSH27)", "Buah", 7060000, "5.2.02.05.01.0005"],
  kebersihanorg: ["8.1.02.02.01.0030.00050", "SBU27. Upah Petugas Kebersihan-(SBU27)", "Orang / Bulan", 1250000, "5.1.02.02.01.0030"],
  makan: ["8.1.02.01.01.0052.00021", "SBU27. Konsumsi-Makan Minum (SBU27)", "Orang / Kali", 50000, "5.1.02.01.01.0052"],
  snack: ["8.1.02.01.01.0052.00015", "SBU27. Kudapan (Snack)-Konsumsi Rapat SKPD (SBU27)", "Orang / Hari", 17000, "5.1.02.01.01.0052"],
  basket: ["1.1.12.01.03.0011.00035", "SSH27. Bola Basket-Bahan: Karet sintetis; Bentuk bulat Keliling : 72,4 - 73,7 cm; Berat : 510 - 567gr; Daya pantul max: 120 - 140 m (SSH27)", "Buah", 1134000, "5.1.02.01.01.0034"],
  futsal: ["1.1.12.01.03.0011.00036", "SSH27. Bola Futsal-Bahan leather atau FU leather, Ukuran standar (SSH27)", "Buah", 216000, "5.1.02.01.01.0034"],
  a4: ["1.1.12.01.03.0001.00775", "SSH27. Kertas A4-80 Gram (SSH27)", "Rim", 61000, "5.1.02.01.01.0024"],
  f4: ["1.1.12.01.03.0001.00774", "SSH27. Kertas-F4 80 Gram (SSH27)", "Rim", 68500, "5.1.02.01.01.0024"],
  amplopcoklat: ["1.1.12.01.03.0001.00606", "SSH27. Amplop Coklat-F4 isi 100 (SSH27)", "Pak", 63000, "5.1.02.01.01.0024"],
  amplopputih: ["1.1.12.01.03.0001.01143", "SSH27. Amplop Putih Plaster-(SSH27)", "Pak", 37000, "5.1.02.01.01.0024"],
  bukutulis: ["1.1.12.01.03.0001.00701", "SSH27. Buku Tulis-30 Lembar (SSH27)", "Pak", 24000, "5.1.02.01.01.0024"],
  penggaris: ["1.1.12.01.03.0001.00903", "SSH27. Penggaris-Besi (SSH27)", "Buah", 19000, "5.1.02.01.01.0024"],
  penghapus: ["1.1.12.01.03.0001.00916", "SSH27. Penghapus Karet-DG-50 (SSH27)", "Buah", 24000, "5.1.02.01.01.0024"],
  pensil: ["1.1.12.01.03.0001.01155", "SSH27. Pensil 2B Isi 12-(SSH27)", "Pak", 16000, "5.1.02.01.01.0024"],
  pulpen: ["1.1.12.01.03.0001.00949", "SSH27. Pulpen-Pena (SSH27)", "Buah", 4200, "5.1.02.01.01.0024"],
  tinta: ["1.1.12.01.03.0001.01158", "SSH27. Tinta Printer-(SSH27)", "Botol", 187000, "5.1.02.01.01.0024"],
  tipex: ["1.1.12.01.03.0001.01042", "SSH27. Tipp EX/Penghapus-Cair (SSH27)", "Kotak", 7500, "5.1.02.01.01.0024"],
  kebersihan: ["1.1.12.01.03.0007.00126", "SSH27. Peralatan Kebersihan dan bahan pembersih-Sapu, sikat, sabun cuci, dll (SSH27)", "Bulan", 1090500, "5.1.02.01.01.0030"],
  listrik: ["8.1.02.02.01.0061.00031", "SBU27. Tagihan Listrik S-2/TR-Sosial, 3.500 s/d 200.000 VA (SBU27)", "Kwh", 900, "5.1.02.02.01.0061"],
  listrik2: ["8.1.02.02.01.0061.00034", "SBU27. Biaya / Beban Listrik-6,600 VA s,d,200 kVA (SBU27)", "Kwh", 2000, "5.1.02.02.01.0061"],
  token: ["8.1.02.02.01.0061.00033", "SBU27. Token Listrik-Pulsa Listrik (SBU27)", "Tahun", 4500000, "5.1.02.02.01.0061"],
  internet: ["8.1.02.02.01.0063.00123", "SBU27. Belanja Internet-Internet Broadband 50 Mbps (SBU27)", "Bulan", 1750000, "5.1.02.02.01.0063"],
  fotocopy: ["1.1.12.01.03.0003.00668", "SSH27. Fotocopy-F4/HVS (SSH27)", "Lembar", 500, "5.1.02.01.01.0026"],
  tutor: ["8.1.02.02.01.0013.00079", "SBU27. Upah Tutor-Non ASN (SBU27)", "Orang / Bulan", 500000, "5.1.02.02.01.0013"],
  tu: ["8.1.02.02.01.0026.00101", "SBU27. Honor Tenaga Administrasi Umum-Non PNSD (SBU27)", "Orang / Bulan", 2000000, "5.1.02.02.01.0026"],
  ketua: ["8.1.02.02.01.0003.00191", "SBU27. Honorarium Panitia-Ketua/Wakil Ketua (SBU27)", "Orang / Kegiatan", 400000, "5.1.02.02.01.0003"],
  pj: ["8.1.02.02.01.0003.00202", "SBU27. Honorarium Panitia-Penanggung Jawab (SBU27)", "Orang / Kali", 450000, "5.1.02.02.01.0003"],
  anggota: ["8.1.02.02.01.0003.00205", "SBU27. Honorarium Panitia-Anggota (SBU27)", "Orang / Kali", 300000, "5.1.02.02.01.0003"],
  uangharian: ["8.1.02.04.01.0003.00001", "Uang Harian-Rapat dan Kegiatan", "Orang / Hari", 130000, "5.1.02.04.01.0003"],
  uhdinas: ["8.1.02.04.01.0001.00527", "Uang Harian Dalam Provinsi Kalimantan Selatan-Luar Kabupaten Hulu Sungai Tengah", "Orang / Hari", 380000, "5.1.02.04.01.0001"],
  hotel: ["8.1.02.04.01.0001.00757", "Biaya Penginapan Pejabat Eselon II.b, Pejabat Eselon III / Golongan IV, Pejabat Eselon IV / Golongan III, II, dan I Kalimantan Selatan-Kabupaten Hulu Sungai Tengah", "Orang / Hari", 438800, "5.1.02.04.01.0001"],
};
// aturan: urutan penting (yang khusus dulu). j = jenis solusi khusus, alt = barang cadangan, cat = catatan
const CS_ATURAN = [
  { re: /honor\s*tutor|upah\s*tutor/, k: "tutor" },
  { re: /honor\s*ketua|ketua panitia/, k: "ketua" },
  { re: /penanggung\s*jawab/, k: "pj" },
  { re: /honor\s*(pengawas|proktor|teknisi|panitia|anggota|sekretaris panitia)/, k: "anggota" },
  { re: /uang\s*harian\s*(perjalanan|dinas)/, k: "uhdinas", cat: "Cara 2026: 'Uang Harian Dalam Provinsi Kalimantan Selatan-Luar Kabupaten HST' (2026: @150.000; SSH 2027: batas @380.000)." },
  { re: /penginapan|hotel/, k: "hotel", cat: "Batas penginapan tergantung kota tujuan. Bila tujuannya bukan HST/Kalsel, Bendahara pilih barang 'Biaya Penginapan … <kota tujuan>' (🔍)." },
  { re: /kontribusi|bimtek|kursus/, k: null, j: "tanya", cat: "Rekening Kursus Singkat/Pelatihan tidak punya barang SSH di ARKAS 2027; 'Biaya Kontribusi Pelatihan' yang ada hanya untuk bidang kesehatan/olahraga." },
  { re: /kepala|sekretaris|bendahara|operator|pengelola|penyelenggara|tenaga lab|tenaga administrasi/, k: "tu", cat: "Semua honor pengelola & tenaga administrasi memakai barang ini (cara 2026: Kepala @1.800.000). Rekening ikut barang: Tenaga Administrasi (0026)." },
  { re: /bola\s*basket/, k: "basket" },
  { re: /bola\s*(futsal|sepak|kaki)/, k: "futsal" },
  { re: /spanduk|banner|baliho/, k: "spanduk" },
  { re: /sewa\s*(mobil|bus|kendaraan)|\bbus\b/, k: "bus" },
  { re: /hansaplast|plester/, k: "hansaplast", cat: "Di SSH dijual per Roll (batas Rp 7.500). Kalau belinya per kotak, hitung isinya per roll." },
  { re: /kapas/, k: "kapas" },
  { re: /nyamuk/, k: "nyamuk", cat: "Lotion anti nyamuk tidak ada di SSH 2027. Yang ada: Obat Nyamuk Spray 600 ml." },
  { re: /kayu\s*putih/, k: "kayuputih", cat: "SSH hanya ada kemasan 30 ml (batas Rp 15.500/botol)." },
  { re: /paracetamol|parasetamol|obat/, k: "paracetamol" },
  { re: /perban|kasa|kassa/, k: "kasa" },
  { re: /p3k|first\s*aid|emergency/, k: "p3k" },
  { re: /bantal/, k: "bantal", cat: "Di SSH bantal masuk Belanja Modal Alat Rumah Tangga — rekening berubah." },
  { re: /buku\s*tulis/, k: "bukutulis" },
  { re: /^buku$|buku\s*(bacaan|pelajaran|paket|teks|perpus|siswa|pegangan)/, k: "buku", j: "pecah" },
  { re: /mikroskop/, k: "mikroskop", cat: "Rekening ikut SSH: Modal Alat Laboratorium Umum." },
  { re: /anatomi|torso|kerangka/, k: null, j: "tanya", cat: "Model anatomi / torso tidak ada di SSH 2027." },
  { re: /neraca|timbangan/, k: "neraca" },
  { re: /poster/, k: null, j: "tanya", cat: "Poster pembelajaran berbingkai tidak ada persis di SSH 2027 (yang mirip: 'Piagam dan bingkai' Rp 105.000)." },
  { re: /sampul/, k: null, j: "tanya", cat: "Sampul rapor tidak ada di SSH 2027 (yang ada: 'Cetak Sampul-Full color' Rp 37.000/lembar)." },
  { re: /tukang|tenaga\s*kerja\s*pemeliharaan|upah\s*tenaga\s*kerja/, k: "tukang", j: "hari" },
  { re: /cctv/, k: "cctv", j: "tanya", cat: "SSH hanya punya CCTV paket 8 kamera (Rp 8.721.000). Untuk 1 kamera tidak ada barang satuan." },
  { re: /meja/, k: "mejaset", cat: "Meja + kursi lab bisa dimasukkan sebagai 1 set 'Meja Komputer dan Kursi' (batas Rp 1.557.500/set)." },
  { re: /kursi/, k: "kursi" },
  { re: /papan\s*tulis|white\s*board/, k: "papantulis" },
  { re: /router|access\s*point/, k: "router", cat: "Di SSH router masuk Belanja Modal Peralatan Komputer — rekening berubah dari Alat Listrik." },
  { re: /tinta/, k: "tinta", cat: "Semua tinta (hitam/warna/Epson 003) pakai 1 barang ini supaya seragam. Rekening: ATK (0024)." },
  { re: /all\s*in\s*one|\baio\b/, k: "aio" },
  { re: /laptop|notebook/, k: "laptop" },
  { re: /tablet|\bipad\b/, k: "tablet" },
  { re: /printer/, k: "printer" },
  { re: /^pc$|personal\s*computer|komputer\s*(unit|pc)/, k: "pc" },
  { re: /\blcd\b|proyektor|projector/, k: "lcd" },
  { re: /petugas\s*kebersihan|tenaga\s*kebersihan|cleaning/, k: "kebersihanorg" },
  { re: /snack|kudapan|\bkue\b/, k: "snack", alt: "makan" },
  { re: /nasi|makan|konsumsi/, k: "makan" },
  { re: /amplop\s*(coklat|cokelat)/, k: "amplopcoklat" },
  { re: /amplop/, k: "amplopputih" },
  { re: /kertas.*\bf4\b|ketas.*\bf4\b|\bf4\b|folio/, k: "f4" },
  { re: /kertas|\ba4\b|hvs/, k: "a4" },
  { re: /penggaris/, k: "penggaris" },
  { re: /tip+\s*-?ex|correction/, k: "tipex" },
  { re: /penghapus/, k: "penghapus" },
  { re: /pensil/, k: "pensil" },
  { re: /pulpen|\bpena\b|bolpoin|ballpoint/, k: "pulpen" },
  { re: /listrik|\bpln\b/, k: "listrik", j: "listrik" },
  { re: /internet|wi-?fi|indihome|indibiz/, k: "internet" },
  { re: /foto\s*cop|fotokopi|penggandaan/, k: "fotocopy" },
  { re: /uang\s*harian/, k: "uangharian" },
  { re: /futsal|karate|mewarna|tilawah|khot|muay|pramuka|\btari\b|silat|kaligrafi|tahfi|drum|marawis|hadrah|ekskul|ekstra|pelatih|honor/, k: "ekskul", j: "ekskul" },
  { re: /\bpel\b|alat\s*pel|sapu|pengki|serok|bak\s*sampah|tempat\s*sampah|pembersih|parfum|pewangi|sabun|\blap\b|kebersihan|karbol|wipol|sikat/, k: "kebersihan", j: "gabung" },
];
const CS = { tab: "rinci", st: "", ruang: "", dari: "gab", th: null, items: [] };
const _csRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _csE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _csNorm = (s) => String(s || "").toLowerCase().replace(/^\s*\d+[.)]\s*/, "").replace(/\s+/g, " ").trim();
const _csBarang = (k) => { const b = CS_B[k]; return b ? { kb: b[0], nama: b[1], sat: b[2], atas: b[3], kr: b[4] } : null; };
const _csPeta = () => ((typeof BSP !== "undefined" && BSP.umum && BSP.umum.peta_ssh) || {});
const _csNamaR = (r) => (r === "Pg" ? "Pengelola" : r === "Bs" ? "Kegiatan Bersama" : typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
const _csWarnaR = (r) => (typeof rgRuang === "function" && rgRuang(r) && rgRuang(r).warna) || { A: "#0f766e", Pa: "#1d4ed8", Pi: "#be185d", Pg: "#b45309", Bs: "#7c3aed" }[r] || "#7c3aed";
const _csBolehUbah = () => typeof bspBendahara === "function" && bspBendahara();

// cocokkan satu rincian → { item, aturan, ganti(override) }
function csCocok(x) {
  const n = _csNorm(x.uraian), o = _csPeta()[n];
  if (o && o.kb) return { item: { kb: o.kb, nama: o.nama, sat: o.sat, atas: Number(o.atas) || 0, kr: o.kr }, aturan: null, ganti: true };
  if (o && o.tanya) return { item: null, aturan: { j: "tanya", cat: o.cat || "Ditandai Bendahara: tanyakan ke Dinas." }, ganti: true };
  const a = CS_ATURAN.find((t) => t.re.test(n));
  return { item: a && a.k ? _csBarang(a.k) : null, aturan: a || null, ganti: false };
}
// nilai satu rincian → status + saran
function csNilai(x) {
  const c = csCocok(x), it = c.item, a = c.aturan || {}, h = Number(x.harga) || 0, vol = Number(x.vol) || 1;
  const hasil = { x, item: it, ganti: c.ganti, cat: a.cat || "", st: "aman", saran: "", alt: null };
  if (!c.aturan && !c.ganti) { hasil.st = "belum"; hasil.saran = "Belum ada barang SSH yang dipetakan. Bendahara: tekan 🔍 Pilih Barang."; return hasil; }
  if (a.j === "tanya" || !it) { hasil.st = "tanya"; hasil.saran = (a.cat || "Tidak ada di SSH 2027.") + " Jangan dikarang: tanyakan ke Dinas, atau ganti dengan barang lain yang ada di SSH."; hasil.cat = ""; return hasil; }
  if (a.j === "listrik") {
    const perBln = h * vol, kwh = Math.floor(perBln / it.atas), kwh2 = Math.floor(perBln / 2000);
    hasil.st = "solusi";
    hasil.saran = `Tagihan listrik di SSH 2027 dihitung <b>per kWh</b> (barang "Listrik / Bulan" cuma Rp 150.000). Isi per bulan: <b>${kwh.toLocaleString("id-ID")} kWh × ${_csRp(it.atas)} = ${_csRp(kwh * it.atas)}</b>`
      + (perBln - kwh * it.atas ? ` (selisih ${_csRp(perBln - kwh * it.atas)} — dibulatkan ke bawah)` : "")
      + `. Kalau golongan PLN-nya bukan Sosial S-2, pakai tarif lain di rekening 0061, mis. "Biaya / Beban Listrik 6.600 VA–200 kVA" Rp 2.000/kWh → ${kwh2.toLocaleString("id-ID")} kWh. Cek golongan tarif di rekening PLN. <i>(Tahun 2026 listrik masuk lewat Belanja Modal "Tambah Daya Listrik" @5.533.000 — barang itu sudah tidak ada di SSH 2027.)</i>`;
    return hasil;
  }
  if (a.j === "gabung") {
    hasil.st = "solusi";
    hasil.saran = `Cara RKAS 2026: semua barang kebersihan satu jenjang <b>digabung</b> jadi 1 baris per bulan "Peralatan Kebersihan dan bahan pembersih" (batas ${_csRp(it.atas)}/bulan), boleh beda nominal tiap bulan. Lihat kotak "Gabungan Kebersihan" di atas.`;
    return hasil;
  }
  if (a.j === "pecah") {
    const tot = h * vol, nb = Math.floor(tot / it.atas);
    hasil.st = "solusi";
    hasil.saran = `Buku harus <b>dirinci per judul</b> (cara 2026: tiap judul 1 baris, satuan Buah, harga per buku). ${_csRp(tot)} ≈ ${nb} buku @ maks ${_csRp(it.atas)} bila memakai barang ini; atau cari judul yang pas di SSH (mis. "BUKU PKN SD-Erlangga…", "BUKU IPS SD…").`;
    return hasil;
  }
  if (a.j === "hari") {
    const hr = Math.ceil(h / it.atas);
    hasil.st = h <= it.atas ? "aman" : "solusi";
    hasil.saran = h <= it.atas ? `Isi sebagai 1 Orang/Hari @${_csRp(h)}.` : `Rekening Pemeliharaan Gedung tidak punya barang SSH; pakai "Upah Tukang harian" per <b>hari</b>: ${hr} hari × ${_csRp(h / hr)} = ${_csRp(h)} per bulan` + (h / hr > it.atas ? " (masih di atas batas — tambah hari)" : "") + ".";
    hasil.cat = "Rekening berubah ke Jasa Tenaga Penanganan Prasarana / Upah Tukang (0016).";
    return hasil;
  }
  if (h <= it.atas) { hasil.st = "aman"; return hasil; }
  // melebihi batas → cari solusi
  const alt = a.alt ? _csBarang(a.alt) : null;
  if (alt && h <= alt.atas) { hasil.st = "solusi"; hasil.alt = alt; hasil.saran = `Harga ${_csRp(h)} lebih cocok dengan barang <b>${_csE(alt.nama)}</b> (batas ${_csRp(alt.atas)}) — ganti ke barang ini.`; return hasil; }
  if (a.j === "ekskul") {
    const jam = h / CS_B.ekskuljam[3];
    if (Number.isInteger(jam)) { hasil.st = "solusi"; hasil.alt = _csBarang("ekskuljam"); hasil.saran = `"Upah Tutor" ekskul maks ${_csRp(it.atas)}/orang/bulan. Ubah ke <b>Instruktur LKP-Non ASN per Jam</b>: ${jam} jam × ${_csRp(CS_B.ekskuljam[3])} = ${_csRp(h)} per bulan (hanya bila memang ${jam} jam/pertemuan sebulan). Cara 2026: Upah Tutor per kegiatan @50.000–100.000.`; return hasil; }
  }
  hasil.st = "lebih";
  hasil.saran = `Lebih ${_csRp(h - it.atas)} dari batas ${_csRp(it.atas)} per ${_csE(it.sat)}. Pilihan: (1) turunkan harga ke ${_csRp(it.atas)}; (2) kalau belinya memang per satuan kecil (${_csE(it.sat)}), tulis jumlahnya per ${_csE(it.sat)}; (3) Bendahara pilih barang SSH lain yang pas (🔍); (4) bila tetap perlu harga ini, tanyakan ke Dinas.`;
  return hasil;
}
// rincian Draft yang sedang dibuka (gabungan atau satu jenjang)
function _csAmbilItem() {
  let it = [];
  if (RK.ruang === "gab" && RK.gab) it = ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r));
  else try {
    const kel = Object.fromEntries(_rkKel().map((k) => [k.id, k.nama]));
    it = _rkItem().filter((x) => !x.coret).map((x) => ({ ...x, ruang: RK.ruang, kelNama: kel[x.kel] || "", jumlah: rkJumlah(x), perBulan: rkBulan(x) }));
  } catch (e) { it = []; }
  return it.filter((x) => !x.otomatis).concat(_csItemUmum());
}
// honor pengelola & rincian Kegiatan Bersama (diatur Bendahara, dipakai semua jenjang)
function _csItemUmum() {
  const u = (typeof BSP !== "undefined" && BSP.umum) || {}, out = [];
  Object.entries(u.pengelola || {}).forEach(([id, p]) => {
    if (!p || p.dihapus || !p.honor) return; const bl = (p.bulan || []).length || 1;
    out.push({ id: "pg-" + id, ruang: "Pg", uraian: `Honor ${p.jabatan || "Pengelola"} — ${p.nama || ""}`, vol: 1, sat: "orang", harga: Number(p.honor) || 0, frek: bl, jumlah: (Number(p.honor) || 0) * bl, perBulan: Object.fromEntries((p.bulan || []).map((m) => [m, Number(p.honor) || 0])) });
  });
  Object.entries(u.bersama || {}).forEach(([id, k]) => {
    if (!k || k.dihapus) return; const bl = (k.bulan || []).length || 1;
    (k.rincian || []).forEach((r, i) => { const tot = (Number(r.vol) || 1) * (Number(r.harga) || 0); out.push({ id: `kb-${id}-${i}`, ruang: "Bs", uraian: `${r.uraian} (${k.nama || "Kegiatan Bersama"})`, vol: Number(r.vol) || 1, sat: r.sat || "", harga: Number(r.harga) || 0, frek: bl, jumlah: tot * bl, perBulan: Object.fromEntries((k.bulan || []).map((m) => [m, tot])) }); });
  });
  return out;
}
const _csHitung = (items) => items.filter((x) => (Number(x.jumlah) || 0) > 0 && !String(x.id || "").startsWith("__kb")).map(csNilai);
function _csRingkas(hs) { const c = { aman: 0, solusi: 0, lebih: 0, tanya: 0, belum: 0 }; hs.forEach((h) => c[h.st]++); return c; }

// kartu kecil di halaman Draft RKAS
function _csKartuDraft() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "bsp-rkas" || sec.querySelector(".cs-pintu")) return;
  const hs = _csHitung(_csAmbilItem()); if (!hs.length) return;
  const c = _csRingkas(hs), perlu = c.lebih + c.tanya + c.belum;
  const html = `<div class="cs-pintu card" onclick="csBuka()">
    <span class="cs-ikon">🔎</span>
    <div style="flex:1;min-width:0"><b>Cek Batas SSH ARKAS 2027</b><div class="cs-kecil">Lihat barang yang melebihi batas atas SSH beserta solusinya, dan nama seragam untuk ARKAS.</div></div>
    <div class="cs-chips"><span class="cs-chip aman">✅ ${c.aman}</span><span class="cs-chip solusi">💡 ${c.solusi}</span><span class="cs-chip lebih">⚠️ ${perlu}</span></div>
    <button class="btn btn-sm" style="background:#7c3aed;color:#fff">Buka ›</button></div>`;
  const kepala = sec.querySelector(".gbx-kepala, header, h2");
  const tujuan = kepala ? (kepala.tagName === "H2" ? kepala.parentElement : kepala) : null;
  if (tujuan && sec.contains(tujuan) && tujuan !== sec) tujuan.insertAdjacentHTML("afterend", html); else sec.insertAdjacentHTML("afterbegin", html);
}
(function () {
  const bungkus = (nama) => { const asli = window[nama]; if (typeof asli !== "function" || asli._cs) return; window[nama] = function () { const r = asli.apply(this, arguments); try { _csKartuDraft(); } catch (e) { console.warn("cek ssh", e); } return r; }; window[nama]._cs = true; };
  bungkus("_rkGambarGabungan"); bungkus("_rkGambar");
})();

function csBuka(st) {
  CS.items = _csAmbilItem(); CS.dari = RK.ruang; CS.th = RK.th; if (st !== undefined) CS.st = st;
  _rgBukaHal("bsp-cekssh", "Cek Batas SSH", "");
  csGambar();
}
function csKembali() { if (CS.dari === "gab") rkBukaGabungan(CS.th); else rkBuka(CS.th, CS.dari); }
function csAtur(k, v) { CS[k] = v; csGambar(); }

function csGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "bsp-cekssh") return;
  const semua = _csHitung(CS.items), c = _csRingkas(semua);
  const R = [...new Set(semua.map((h) => h.x.ruang))];
  const pakai = semua.filter((h) => (!CS.ruang || h.x.ruang === CS.ruang) && (!CS.st || h.st === CS.st || (CS.st === "lebih" && (h.st === "tanya" || h.st === "belum"))));
  const lbl = { aman: ["✅", "Aman"], solusi: ["💡", "Ada Solusi"], lebih: ["⚠️", "Melebihi SSH"], tanya: ["❓", "Tidak Ada di SSH"], belum: ["🧩", "Belum Dipetakan"] };
  const kartu = (k, n, ket) => `<div class="cs-stat ${k}${CS.st === k ? " pilih" : ""}" onclick="csAtur('st','${CS.st === k ? "" : k}')"><span>${lbl[k][0]}</span><b>${n}</b><small>${lbl[k][1]}</small><i>${ket}</i></div>`;
  const totLebih = semua.filter((h) => h.st !== "aman").reduce((a, h) => a + (Number(h.x.jumlah) || 0), 0);
  let isi = `<div class="cs-wrap">
  <div class="cs-atas"><button class="btn btn-sm btn-ghost" onclick="csKembali()">‹ Kembali ke Draft</button>
    <select onchange="csAtur('ruang',this.value)"><option value="">Semua jenjang</option>${R.map((r) => `<option value="${r}"${CS.ruang === r ? " selected" : ""}>${_csE(_csNamaR(r))}</option>`).join("")}</select>
    <button class="btn btn-sm" style="background:rgba(5,150,105,.1);color:#059669;border:1px solid rgba(5,150,105,.2)" onclick="csUnduh()">📊 Unduh Excel</button></div>
  <div class="cs-hero"><span class="cs-ikon putih">🏛️</span><div><b>Cek Batas SSH ARKAS ${CS.th || ""}</b>
    <div>${semua.length} rincian dicocokkan ke barang SSH. Di ARKAS harga tidak boleh di atas <u>batas atas</u> barang yang dipilih, dan <u>rekening ikut barangnya</u>.
    ${totLebih ? `Rincian yang perlu diubah bernilai <b>${_csRp(totLebih)}</b>.` : ""}</div></div></div>
  <div class="cs-stats">${kartu("aman", c.aman, "langsung bisa diinput")}${kartu("solusi", c.solusi, "ubah satuan / gabung / ganti barang")}${kartu("lebih", c.lebih + c.tanya + c.belum, "perlu keputusan")}</div>
  <div class="cs-tabs"><button class="${CS.tab === "rinci" ? "on" : ""}" onclick="csAtur('tab','rinci')">📋 Per Rincian</button><button class="${CS.tab === "barang" ? "on" : ""}" onclick="csAtur('tab','barang')">🧩 Seragamkan Nama & Harga</button><button class="${CS.tab === "panduan" ? "on" : ""}" onclick="csAtur('tab','panduan')">📖 Cara Mengatasi</button>${typeof csArkHtml === "function" ? `<button class="${CS.tab === "arkas" ? "on" : ""}" onclick="csAtur('tab','arkas')">🏛️ Status ARKAS</button>` : ""}</div>`;
  if (CS.tab === "arkas" && typeof csArkHtml === "function") isi += csArkHtml(CS.items.filter((x) => !CS.ruang || x.ruang === CS.ruang));
  else if (CS.tab === "rinci") isi += _csGabunganKebersihan(semua.filter((h) => !CS.ruang || h.x.ruang === CS.ruang)) + _csTabelRinci(pakai);
  else if (CS.tab === "barang") isi += _csTabelBarang(semua.filter((h) => !CS.ruang || h.x.ruang === CS.ruang));
  else isi += _csPanduan();
  sec.innerHTML = isi + "</div>";
}
function _csBadgeR(r) { const w = _csWarnaR(r); return `<span class="cs-r" style="background:${w}1a;color:${w};border-color:${w}40">${_csE(_csNamaR(r))}</span>`; }
function _csTabelRinci(hs) {
  if (!hs.length) return `<div class="card cs-kosong">Tidak ada rincian untuk pilihan ini 🎉</div>`;
  const ikon = { aman: "✅", solusi: "💡", lebih: "⚠️", tanya: "❓", belum: "🧩" }, ubah = _csBolehUbah();
  const urut = { lebih: 0, tanya: 1, belum: 2, solusi: 3, aman: 4 };
  hs = hs.slice().sort((a, b) => urut[a.st] - urut[b.st] || String(a.x.ruang).localeCompare(b.x.ruang));
  return `<div class="cs-list">${hs.map((h) => {
    const x = h.x, it = h.alt || h.item, idx = CS.items.indexOf(x);
    return `<div class="cs-baris ${h.st}">
      <div class="cs-b1"><span class="cs-st">${ikon[h.st]}</span>${_csBadgeR(x.ruang)}<b>${_csE(x.uraian)}</b>
        <span class="cs-kecil">${(Number(x.vol) || 1).toLocaleString("id-ID")} ${_csE(x.sat || "")} × ${_csRp(x.harga)}${x.frek > 1 ? " × " + x.frek + " bln" : ""} = <b>${_csRp(x.jumlah)}</b></span>${typeof csArkBadge === "function" ? csArkBadge(x) : ""}</div>
      ${it ? `<div class="cs-b2">🏛️ Di ARKAS: <b title="${_csE(it.nama)}">${_csE(_csBersih(it.nama))}</b> · ${_csE(it.sat)} · batas <b>${_csRp(it.atas)}</b> · rek ${_csE(it.kr)}${h.ganti ? ' <span class="cs-tag">dipilih Bendahara</span>' : ""}</div>` : ""}
      ${h.saran ? `<div class="cs-b3">${h.saran}</div>` : ""}${h.cat ? `<div class="cs-b4">ℹ️ ${_csE(h.cat)}</div>` : ""}
      ${ubah ? `<div class="cs-b5"><button class="btn btn-sm btn-ghost" onclick="csPilihBarang(${idx})">🔍 Pilih Barang</button>${h.ganti ? `<button class="btn btn-sm btn-ghost" onclick="csHapusPilihan(${idx})">↩️ Kembali ke saran otomatis</button>` : ""}</div>` : ""}
    </div>`;
  }).join("")}</div>`;
}
// barang kebersihan per jenjang per bulan → 1 baris/bulan (cara 2026)
function _csGabunganKebersihan(hs) {
  const k = hs.filter((h) => !h.ganti && (csCocok(h.x).aturan || {}).j === "gabung");
  if (!k.length) return "";
  const batas = CS_B.kebersihan[3], per = {};
  k.forEach((h) => { const r = h.x.ruang; per[r] = per[r] || { bln: {}, n: 0, tot: 0 }; per[r].n++; per[r].tot += Number(h.x.jumlah) || 0; Object.entries(h.x.perBulan || {}).forEach(([m, v]) => { per[r].bln[m] = (per[r].bln[m] || 0) + (Number(v) || 0); }); });
  const NB = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `<div class="card cs-gabung"><b>🧹 Gabungan Kebersihan (cara RKAS 2026)</b>
    <div class="cs-kecil">Barang: <b>${_csE(CS_B.kebersihan[1])}</b> · satuan Bulan · batas ${_csRp(batas)} per bulan · rek ${CS_B.kebersihan[4]}</div>
    ${Object.entries(per).map(([r, d]) => {
      const lebih = Object.values(d.bln).some((v) => v > batas), butuh = Math.ceil(d.tot / batas);
      return `<div class="cs-g1">${_csBadgeR(r)} ${d.n} barang · total <b>${_csRp(d.tot)}</b><div class="cs-bln">${Object.entries(d.bln).filter(([, v]) => v).map(([m, v]) => `<span class="${v > batas ? "x" : "ok"}">${NB[m]} ${_csRp(v)}</span>`).join("")}</div>
      <div class="cs-kecil">${lebih ? `⚠️ Ada bulan di atas ${_csRp(batas)}. Sebarkan ke minimal <b>${butuh} bulan</b> (mis. ${_csRp(Math.ceil(d.tot / butuh / 500) * 500)}/bulan), seperti RKAS 2026 yang memakai beberapa bulan dengan nominal berbeda.` : "✅ Tiap bulan masih di bawah batas — isi 1 baris per bulan dengan nominal di atas."}</div></div>`;
    }).join("")}</div>`;
}
// nama barang tanpa awalan/akhiran kode SSH, supaya enak dibaca
const _csBersih = (n) => String(n || "").replace(/^(SSH|SBU)\d+\.\s*/, "").replace(/\s*\((SSH|SBU)\d+\)\s*$/, "").replace(/-+\s*$/, "").replace(/-/, " — ").trim();
// kelompok per barang ARKAS → beda nama & beda harga antarjenjang
function _csTabelBarang(hs) {
  const g = {};
  hs.forEach((h) => { const it = h.alt || h.item; const key = it ? it.kb : "—" + h.st; (g[key] = g[key] || { it, rows: [] }).rows.push(h); });
  const daftar = Object.values(g).sort((a, b) => (!a.it - !b.it) || (b.rows.length - a.rows.length));
  const urutR = { Pg: 0, A: 1, Pa: 2, Pi: 3, Bs: 4 };
  const intro = `<div class="cs-info"><span class="cs-ikon">💡</span><div><b>Cara membaca</b><div>Di ARKAS, <b>nama rincian ikut nama barang SSH</b>. Jadi nama yang berbeda di tiap jenjang (mis. "Nasi Kotak" dan "nasi kotak") nanti menjadi <b>satu nama yang sama</b>. Harga <b>boleh berbeda</b> antarjenjang asal tidak melebihi batas atas. Harga yang <span class="cs-merah">merah</span> berarti di atas batas.</div></div></div>`;
  return intro + `<div class="cs-grp-list">${daftar.map(({ it, rows }) => {
    rows = rows.slice().sort((a, b) => (urutR[a.x.ruang] ?? 9) - (urutR[b.x.ruang] ?? 9));
    const nama = [...new Set(rows.map((h) => _csNorm(h.x.uraian)))], harga = [...new Set(rows.map((h) => Number(h.x.harga) || 0))].sort((a, b) => a - b);
    const okH = harga.filter((v) => !it || v <= it.atas), saran = okH.length ? okH[okH.length - 1] : it ? it.atas : 0;
    const j = (csCocok(rows[0].x).aturan || {}).j, ubahSat = ["gabung", "listrik", "pecah", "hari"].includes(j);
    const orang = it && /orang/i.test(it.sat) && rows.every((h) => /honor|upah/i.test(h.x.uraian) && !/kebersihan|tukang/i.test(h.x.uraian));
    const catatan = [];
    if (!it) catatan.push(["tanya", "❓", "Belum ada barang SSH yang cocok — lihat tab Per Rincian untuk solusinya."]);
    else {
      if (nama.length > 1) catatan.push(orang ? ["info", "👤", `Honor per orang: pakai barang ini, lalu <b>nama orangnya ditulis di keterangan</b> (cara 2026).`] : ["info", "🔤", `${nama.length} nama berbeda → di ARKAS semua ditulis <b>"${_csE(_csBersih(it.nama))}"</b>.`]);
      if (harga.length > 1) catatan.push(ubahSat ? ["solusi", "🔁", "Barang ini dihitung ulang (digabung / ganti satuan). Lihat solusinya di tab Per Rincian."] : ["harga", "💰", `${harga.length} harga berbeda. Boleh tetap begitu; kalau mau seragam pakai <b>${_csRp(saran)}</b>.`]);
      if (!catatan.length) catatan.push(["ok", "✔️", "Nama dan harga sudah seragam."]);
    }
    return `<div class="cs-grp ${it ? "" : "kosong"}">
      <div class="cs-grp-h"><span class="cs-ikon">${it ? "🏛️" : "❓"}</span>
        <div class="cs-grp-j"><b>${_csE(it ? _csBersih(it.nama) : "Tanpa barang SSH")}</b>
          ${it ? `<div class="cs-grp-m"><span>📦 ${_csE(it.sat)}</span><span>🔝 Batas ${_csRp(it.atas)}</span><span>🧾 ${_csE(it.kr)}</span></div>` : ""}</div>
        <span class="cs-pill">${rows.length} rincian</span></div>
      <div class="cs-tb-wrap"><table class="cs-tb"><thead><tr><th>Jenjang</th><th>Uraian di Draft</th><th class="kanan">Harga</th></tr></thead><tbody>
        ${rows.map((h) => { const lebih = it && Number(h.x.harga) > it.atas; return `<tr><td>${_csBadgeR(h.x.ruang)}</td><td>${_csE(String(h.x.uraian).trim())}</td><td class="kanan${lebih ? " cs-merah" : ""}">${_csRp(h.x.harga)}${lebih ? " ⚠️" : ""}</td></tr>`; }).join("")}
      </tbody></table></div>
      <div class="cs-catatan">${catatan.map(([k, ik, t]) => `<div class="cs-cat ${k}"><span>${ik}</span><div>${t}</div></div>`).join("")}</div>
      ${it ? `<div class="cs-kode">Nama lengkap di ARKAS: ${_csE(it.nama)} · kode ${_csE(it.kb)}</div>` : ""}
    </div>`;
  }).join("")}</div>`;
}function _csPanduan() {
  const p = (ikon, judul, isi) => `<div class="cs-panduan"><span class="cs-ikon">${ikon}</span><div><b>${judul}</b><div>${isi}</div></div></div>`;
  return `<div class="card">${[
    p("🔌", "Listrik → per kWh", "Barang 'Listrik / Bulan' di SSH 2027 cuma Rp 150.000. Pakai barang tagihan listrik per <b>kWh</b> sesuai golongan PLN (rek 0061): jumlah kWh = tagihan per bulan ÷ tarif. Tahun 2026 bisa Rp 5.533.000/bulan karena masuk Belanja Modal 'Tambah Daya Listrik' — barang itu sudah tidak ada di 2027."),
    p("🧹", "Barang kebersihan → digabung per bulan", "Seperti 2026: sapu, pel, pengki, cairan pembersih dll. dijadikan 1 baris 'Peralatan Kebersihan dan bahan pembersih' satuan Bulan (maks Rp 1.090.500/bulan). Kalau totalnya besar, sebar ke beberapa bulan."),
    p("📚", "Buku → dirinci per judul", "Seperti 2026: tiap judul buku satu baris, satuan Buah, harga per buku (bukan borongan Rp 12–18 juta satu baris)."),
    p("🎨", "Honor ekskul di atas Rp 300.000", "'Upah Tutor' maks Rp 300.000/orang/bulan. Bila memang dihitung per jam, pakai 'Instruktur LKP-Non ASN' Rp 150.000/jam (rek sama, 0029). Tahun 2026 dipakai per kegiatan @50–100 ribu."),
    p("🛠️", "Upah tukang → per hari", "Rekening Pemeliharaan Gedung tidak punya barang SSH. Pakai 'Upah Tukang harian' Rp 150.000/orang/hari."),
    p("📦", "Harga per pak / kotak lebih mahal dari SSH", "SSH sering per buah/roll/botol. Bila belinya per pak, tulis jumlah per buah sesuai SSH. Kalau memang harga di pasaran lebih tinggi, turunkan ke batas SSH atau tanyakan ke Dinas."),
    p("🏛️", "Rekening ikut barang", "Di ARKAS rekening mengikuti barang SSH. Contoh: router → Belanja Modal Peralatan Komputer, bantal → Modal Alat Rumah Tangga."),
    p("❓", "Tidak ada di SSH", "Model anatomi, torso, sampul rapor, CCTV 1 kamera, kontribusi pelatihan: jangan dikarang. Ganti barang lain yang ada di SSH, atau tanyakan ke Dinas agar SSH-nya ditambahkan."),
  ].join("")}</div>`;
}
// Bendahara: pilih barang SSH sendiri untuk satu uraian (berlaku untuk semua jenjang dengan uraian yang sama)
async function csPilihBarang(idx) {
  const x = CS.items[idx]; if (!x || !_csBolehUbah()) return;
  openModal(`<h3 style="margin-bottom:6px">🔍 Pilih Barang SSH</h3><div class="cs-kecil" style="margin-bottom:8px">Untuk uraian <b>${_csE(x.uraian)}</b> @${_csRp(x.harga)} — berlaku untuk semua jenjang yang memakai uraian ini.</div>
    <input id="cs-q" class="input" placeholder="ketik nama barang, mis. tinta printer" value="${_csE(_csNorm(x.uraian))}" oninput="_csCari(${idx})"/>
    <div id="cs-hasil" class="cs-hasil">Memuat SSH…</div>
    <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm btn-ghost" onclick="_csTandaiTanya(${idx})">❓ Tandai: tidak ada di SSH</button><button class="btn btn-sm btn-ghost" onclick="closeModal()">Tutup</button></div>`);
  try { await bspMuatArkas(); } catch (e) {}
  _csCari(idx);
}
function _csCari(idx) {
  const box = qs("cs-hasil"), x = CS.items[idx]; if (!box || !x) return;
  const q = (qs("cs-q") || {}).value || "";
  const r = typeof bspCariSshArkas === "function" ? bspCariSshArkas(q, "", 40) : [];
  CS._hasil = r;
  box.innerHTML = r.length ? r.map((b, i) => `<div class="cs-opsi ${Number(x.harga) > b.atas ? "x" : ""}" onclick="_csSimpanPilihan(${idx},${i})"><b>${_csE(b.nama)}</b><span>${_csE(b.sat)} · batas ${_csRp(b.atas)} · rek ${_csE(b.kr)}${Number(x.harga) > b.atas ? " · ⚠️ di bawah harga" : " · ✅ cukup"}</span></div>`).join("") : `<div class="cs-kecil">Tidak ketemu. Coba kata lain.</div>`;
}
async function _csSimpanPeta(n, nilai) {
  const th = CS.th || RK.th;
  BSP.umum = await _bspGabungUmum(_bspKunciUmum(th), { peta_ssh: { [n]: nilai } });
}
async function _csSimpanPilihan(idx, i) {
  const x = CS.items[idx], b = (CS._hasil || [])[i]; if (!x || !b) return;
  try { await _csSimpanPeta(_csNorm(x.uraian), { kb: b.kb, nama: b.nama, sat: b.sat, atas: b.atas, kr: b.kr, oleh: STATE.guruNama || "", t: Date.now() }); toast("Barang SSH tersimpan untuk semua jenjang", "ok"); closeModal(); csGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function _csTandaiTanya(idx) {
  const x = CS.items[idx]; if (!x) return;
  try { await _csSimpanPeta(_csNorm(x.uraian), { tanya: true, cat: "Ditandai Bendahara: tidak ada di SSH, tanyakan ke Dinas.", oleh: STATE.guruNama || "", t: Date.now() }); closeModal(); csGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function csHapusPilihan(idx) {
  const x = CS.items[idx]; if (!x) return;
  try { await _csSimpanPeta(_csNorm(x.uraian), null); toast("Kembali ke saran otomatis", "ok"); csGambar(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}
function csUnduh() {
  if (typeof XLSX === "undefined") { toast("Pustaka Excel belum termuat", "warn"); return; }
  const lbl = { aman: "Aman", solusi: "Ada Solusi", lebih: "Melebihi SSH", tanya: "Tidak Ada di SSH", belum: "Belum Dipetakan" };
  const strip = (s) => String(s || "").replace(/<[^>]+>/g, "");
  const baris = _csHitung(CS.items).filter((h) => !CS.ruang || h.x.ruang === CS.ruang).map((h) => { const it = h.alt || h.item || {}; return {
    Jenjang: _csNamaR(h.x.ruang), "Uraian Draft": h.x.uraian, Volume: Number(h.x.vol) || 1, Satuan: h.x.sat || "", Harga: Number(h.x.harga) || 0, "Bulan (kali)": h.x.frek || 1, Jumlah: Number(h.x.jumlah) || 0,
    Status: lbl[h.st], "Kode Barang SSH": it.kb || "", "Nama di ARKAS": it.nama || "", "Satuan ARKAS": it.sat || "", "Batas Atas": it.atas || "", "Kode Rekening": it.kr || "", Solusi: strip(h.saran), Catatan: h.cat || "",
    ...(typeof csArkStatus === "function" ? (() => { const a = csArkStatus(h.x); return { "Status ARKAS": CS_ARK_LBL[a.s].nama + (a.berubah ? " (berubah di Draft)" : ""), "Catatan ARKAS": a.cat || "" }; })() : {}) }; });
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(baris), "Cek SSH");
  XLSX.writeFile(wb, `Cek Batas SSH ${CS.th || ""}${CS.ruang ? " " + _csNamaR(CS.ruang) : ""}.xlsx`);
}
