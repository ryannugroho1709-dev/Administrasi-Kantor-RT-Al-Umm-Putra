// ============================================================
//  RAPOR PENDIDIKAN — hasil Rapor Pendidikan Kemendikdasmen untuk PKBM, bisa dilihat SEMUA guru
//  • Tampilan meniru lembar resmi "Rapor Pendidikan Milik …" (kartu indikator: Baik/Sedang/Kurang,
//    naik/turun dari tahun lalu, sorotan "Capaian & Peningkatan Tertinggi" / "Paling Perlu Ditingkatkan").
//  • Data bawaan: Paket B 2026 (dari lembar resmi). Admin/Kepala PKBM bisa mengubah & menambah jenjang/tahun
//    → kv "rapor-pendidikan" (ruang "*"), digabung (_bspGabungUmum), tidak ditimpa.
//  • Rencana Peningkatan (Identifikasi → Refleksi → Benahi): prioritas indikator, langkah untuk guru/wali/kepala,
//    mapel terkait + ELEMEN CP 2025 sesuai fase (dibaca dari src/cp-data/2025), dan nilai rapor semester berjalan
//    per mapel (rata-rata & % di bawah KKM) dari data aplikasi sendiri.
// ============================================================
const RP = { th: 2026, jenjang: null, data: null, nilai: null, cpIndeks: null, cp: {} };
const RP_JENJANG = { A: { nama: "Paket A", kelas: [1, 6], fase: "C", ket: "setara SD" }, B: { nama: "Paket B", kelas: [7, 9], fase: "D", ket: "setara SMP" }, C: { nama: "Paket C", kelas: [10, 12], fase: "F", ket: "setara SMA" } };
const RP_NILAI = { Baik: "baik", Sedang: "sedang", Kurang: "kurang" };
const RP_TREN = { naik: ["↑", "Nilai naik dari tahun"], turun: ["↓", "Nilai turun dari tahun"], tetap: ["=", "Nilai sama dengan tahun"], beda: ["—", "Alat ukur penilaian tahun ini berbeda"], baru: ["—", "Belum ada pembanding tahun lalu"] };
// Indikator (urutan & contoh sama dengan lembar resmi). Panduan peningkatan disusun untuk pendidik PKBM.
const RP_INDIKATOR = [
  { id: "literasi", judul: "Kemampuan Literasi Murid", contohJ: "Contoh kemampuan literasi:", contoh: "membaca dan memahami teks nonfiksi (surat, artikel) dan teks fiksi (dongeng, novel).",
    arti: "Kemampuan murid memahami, menggunakan, dan merefleksikan berbagai teks.",
    langkah: ["Biasakan 15 menit membaca sebelum pelajaran (teks pendek, artikel, kisah teladan) lalu tanya jawab isi bacaan.", "Semua guru memberi tugas membaca & menyimpulkan teks dari mapelnya sendiri (literasi lintas mapel).", "Pakai soal bacaan bertingkat (menemukan informasi → menafsirkan → menilai isi teks) pada ulangan."],
    cp: [{ id: "bahasa-indonesia", elemen: ["Membaca"] }] },
  { id: "numerasi", judul: "Kemampuan Numerasi Murid", contohJ: "Contoh kemampuan numerasi:", contoh: "memahami dan menggunakan konsep bilangan, aljabar, geometri, dan data.",
    arti: "Kemampuan murid berpikir memakai konsep, prosedur, fakta, dan alat matematika untuk menyelesaikan masalah sehari-hari.",
    langkah: ["Hubungkan soal matematika dengan konteks nyata (belanja, zakat, waris sederhana, membaca grafik).", "Guru mapel lain memakai data & grafik dalam materinya (IPA, IPS, Prakarya).", "Latih soal cerita berbasis data seperti bentuk soal AN/TKA."],
    cp: [{ id: "matematika", elemen: ["Bilangan", "Aljabar", "Geometri", "Analisis Data"] }] },
  { id: "kualitas", judul: "Kualitas Pembelajaran", contohJ: "Contoh dari kualitas pembelajaran:", contoh: "suasana kelas teratur, perhatian dan dukungan dari pendidik sesuai kebutuhan murid.",
    arti: "Pengelolaan kelas, dukungan afektif, dan aktivasi kognitif yang dirasakan murid di kelas.",
    langkah: ["Terapkan pembelajaran mendalam: berkesadaran, bermakna, menggembirakan (CP 2025).", "Perhatikan murid yang tertinggal: beri tugas berjenjang dan umpan balik singkat tiap pertemuan.", "Jurnal mengajar diisi rutin supaya refleksi pembelajaran bisa dibaca kepala & wali kelas."],
    cp: [] },
  { id: "keamanan", judul: "Kondisi Keamanan Sekolah", contohJ: "Contoh keamanan di satuan pendidikan:", contoh: "tidak ada perundungan, hukuman fisik, kekerasan seksual, dan zat berbahaya.",
    arti: "Rasa aman murid dari perundungan, hukuman fisik, kekerasan seksual, dan penyalahgunaan zat berbahaya.",
    langkah: ["Aktifkan Tim Pencegahan dan Penanganan Kekerasan (TPPK) dan umumkan cara melapor yang aman & rahasia.", "Wali kelas membuat kesepakatan kelas anti perundungan dan memantau murid yang sering menyendiri.", "Hindari hukuman fisik & kata-kata merendahkan; ganti dengan disiplin positif dan nasihat.", "Jaga adab pergaulan ikhwan–akhwat sesuai tata tertib PKBM."],
    cp: [{ id: "pendidikan-pancasila", elemen: ["Undang-Undang"] }, { id: "pendidikan-agama-islam-dan-budi-pekerti", elemen: ["Akhlak"] }, { id: "pendidikan-jasmani-olahraga-dan-kesehatan", elemen: null }] },
  { id: "karakter", judul: "Karakter Murid", contohJ: "Contoh karakter:", contoh: "Keimanan dan Ketakwaan, Kolaborasi, Kreatif, Bernalar Kritis, Kewargaan, Mandiri, Kesehatan, Komunikasi.",
    arti: "Delapan dimensi profil lulusan: keimanan & ketakwaan, kewargaan, penalaran kritis, kreativitas, kolaborasi, kemandirian, kesehatan, dan komunikasi.",
    inspirasi: "Sebagai pendidik, kita dapat membiasakan murid berperilaku sesuai nilai-nilai karakter positif di kelas, di lingkungan PKBM, dan bersama keluarga.",
    langkah: ["Kaitkan pembiasaan harian (shalat berjamaah, tilawah, adab kepada guru & teman) dengan dimensi Keimanan dan Ketakwaan, lalu catat perkembangannya.", "Buat kegiatan kokurikuler/projek kelompok tiap semester untuk melatih kolaborasi, kreativitas, dan komunikasi.", "Setiap guru mapel menuliskan satu dimensi karakter yang dilatih di modul ajarnya.", "Libatkan orang tua/wali: kirim catatan perkembangan karakter lewat wali kelas."],
    cp: [{ id: "pendidikan-agama-islam-dan-budi-pekerti", elemen: ["Akhlak", "Akidah"] }, { id: "pendidikan-pancasila", elemen: null }] },
  { id: "kebinekaan", judul: "Kondisi Kebinekaan Sekolah", contohJ: "Contoh kebinekaan di sekolah:", contoh: "toleransi terhadap perbedaan agama dan budaya, serta adanya kesetaraan antarmurid.",
    arti: "Sikap toleran, menghargai perbedaan, dan kesetaraan perlakuan antarmurid.",
    langkah: ["Perlakukan murid setara tanpa membedakan asal, suku, atau latar keluarga.", "Ajarkan toleransi sesuai tuntunan Islam (lakum diinukum waliyadiin) dalam pelajaran agama & Pancasila."],
    cp: [{ id: "pendidikan-pancasila", elemen: ["Bhinneka"] }] },
];
// Data bawaan dari lembar resmi Rapor Pendidikan 2026 Paket B PKBM Al Umm Barabai
const RP_BAWAAN = {
  2026: { B: { nama: "Paket B PKBM AL UMM BARABAI", nilai: {
    literasi: { n: "Baik", tren: "naik", sorot: "tertinggi" }, numerasi: { n: "Baik", tren: "naik" }, kualitas: { n: "Baik", tren: "beda" },
    keamanan: { n: "Baik", tren: "turun" }, karakter: { n: "Sedang", tren: "beda", sorot: "perlu" }, kebinekaan: { n: "Baik", tren: "naik" } } } },
};
// Saran kegiatan ARKAS (kode referensi BOP Kesetaraan yang ada di aplikasi) untuk tiap indikator + contoh rincian
const RP_ARKAS = {
  literasi: ["04.06.14", "02.02.01"], numerasi: ["04.06.22", "03.03.05"], kualitas: ["04.06.23", "04.06.27", "03.04.01"],
  keamanan: ["03.03.10", "03.03.11", "03.01.03", "05.05.02"], karakter: ["03.03.04", "03.03.14", "03.03.08", "04.06.11"], kebinekaan: ["03.03.04"],
};
const RP_ARKAS_ISI = {
  "04.06.14": "pelatihan/IHT literasi untuk tutor: narasumber, konsumsi, bahan cetak",
  "02.02.01": "buku bacaan nonteks & pojok baca kelas",
  "04.06.22": "IHT pembelajaran matematika kontekstual: narasumber, konsumsi",
  "03.03.05": "remedial & pengayaan: bahan cetak soal, konsumsi bila di luar jam",
  "04.06.23": "workshop Kurikulum / pembelajaran mendalam untuk tutor",
  "04.06.27": "pelatihan asesmen & umpan balik",
  "03.04.01": "supervisi pembelajaran: instrumen, bahan cetak",
  "03.03.10": "pembentukan & sosialisasi TPPK: spanduk/poster, bahan cetak, konsumsi, narasumber",
  "03.03.11": "program anti perundungan: sosialisasi murid & wali, kotak aduan, materi cetak",
  "03.01.03": "MPLS / orientasi tanpa kekerasan: bahan cetak, konsumsi",
  "05.05.02": "satuan pendidikan aman & ramah anak: rambu/poster, kotak aduan",
  "03.03.04": "kokurikuler / projek profil lulusan: bahan praktik, konsumsi panen projek",
  "03.03.14": "pesantren kilat, mabit, kajian adab: konsumsi, narasumber, bahan cetak",
  "03.03.08": "pembinaan kesiswaan & kepemimpinan (LDK): konsumsi, narasumber",
  "04.06.11": "parenting / pertemuan wali tentang karakter: narasumber, konsumsi",
};
const _rpE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const rpBolehUbah = () => !!((typeof isAdmin === "function" && isAdmin()) || (typeof rkKepalaPkbm === "function" && rkKepalaPkbm()) || (typeof isKepsek === "function" && isKepsek()));
const _rpJenjangRuang = () => (STATE.ruang === "A" ? "A" : "B");

async function rpMuat() {
  let simpan = {};
  try { const r = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", "rapor-pendidikan").eq("ruang_id", "*").maybeSingle(); simpan = (r.data && r.data.nilai) || {}; } catch (e) { console.warn(e); }
  const gab = JSON.parse(JSON.stringify(RP_BAWAAN));
  Object.entries(simpan).forEach(([th, j]) => { gab[th] = { ...(gab[th] || {}), ...(j || {}) }; });
  RP.data = gab;
}
async function rpBuka(th, jenjang) {
  const sec = _rgBukaHal("rapor-pend", "Rapor Pendidikan", `<div class="card"><div class="rg-memuat">Memuat Rapor Pendidikan…</div></div>`);
  if (!RP.data) await rpMuat();
  const tahunAda = Object.keys(RP.data).map(Number).sort((a, b) => b - a);
  RP.th = th || (RP.data[RP.th] ? RP.th : tahunAda[0] || 2026);
  const adaJ = Object.keys(RP.data[RP.th] || {});
  RP.jenjang = jenjang || (adaJ.includes(RP.jenjang) ? RP.jenjang : adaJ.includes(_rpJenjangRuang()) ? _rpJenjangRuang() : adaJ[0] || "B");
  RP.nilai = null;
  rpGambar();
  rpMuatNilai().then(() => { if (STATE.currentPage === "rapor-pend") rpGambarAnalisis(); });
  rpMuatCp().then(() => { if (STATE.currentPage === "rapor-pend") rpGambarAnalisis(); });
  rpMuatKK().then(() => { if (STATE.currentPage === "rapor-pend") rpGambarAnalisis(); });
}

// ── Lembar Rapor Pendidikan (meniru tampilan resmi) ──
function _rpKartu(ind, v, th) {
  if (!v) return "";
  const t = RP_TREN[v.tren] || RP_TREN.baru, kelas = RP_NILAI[v.n] || "baik";
  const teksTren = v.tren === "naik" || v.tren === "turun" || v.tren === "tetap" ? `${t[1]} ${th - 1}` : t[1];
  const lebar = v.sorot === "perlu" && ind.inspirasi;
  return `<article class="rpd-kartu ${lebar ? "lebar" : ""} ${v.sorot || ""}">
    <div class="rpd-kartu-isi"><h4>${_rpE(ind.judul)}</h4><span class="rpd-pil ${kelas}">${_rpE(v.n)}</span>
      <p class="rpd-tren ${v.tren}"><b>${t[0]}</b>${_rpE(teksTren)}</p>
      <p class="rpd-contoh"><b>${_rpE(ind.contohJ)}</b> ${_rpE(ind.contoh)}</p>
      ${v.sorot === "tertinggi" ? `<div class="rpd-sorot naik">CAPAIAN &amp; PENINGKATAN TERTINGGI <span>👍</span></div>` : v.sorot === "perlu" ? `<div class="rpd-sorot perlu">PALING PERLU DITINGKATKAN <span class="rpd-panah">↘</span></div>` : ""}</div>
    ${lebar ? `<aside class="rpd-inspirasi"><div class="rpd-insp-h"><span>💡</span>Inspirasi cara meningkatkan hasil</div><p>${_rpE(ind.inspirasi)}</p></aside>` : ""}
  </article>`;
}
function rpGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "rapor-pend") return;
  const th = RP.th, d = (RP.data[th] || {})[RP.jenjang], J = RP_JENJANG[RP.jenjang] || RP_JENJANG.B;
  const tahun = Object.keys(RP.data).map(Number).sort((a, b) => b - a), jenjangAda = Object.keys(RP.data[th] || {});
  const pilih = `<div class="rpd-pilih"><label>Tahun<select onchange="rpBuka(+this.value)">${tahun.map((y) => `<option ${y === th ? "selected" : ""}>${y}</option>`).join("")}</select></label>
    <label>Jenjang<select onchange="rpBuka(RP.th,this.value)">${Object.entries(RP_JENJANG).map(([k, x]) => `<option value="${k}" ${k === RP.jenjang ? "selected" : ""} ${jenjangAda.includes(k) ? "" : "disabled"}>${x.nama}${jenjangAda.includes(k) ? "" : " (belum ada)"}</option>`).join("")}</select></label>
    ${rpBolehUbah() ? `<button class="btn btn-sm btn-outline" onclick="rpUbah()">✏️ Isi / Ubah Data</button>` : ""}</div>`;
  if (!d) { sec.innerHTML = `<div class="rpd-wadah">${pilih}<div class="card rpd-kosong"><b>Belum ada Rapor Pendidikan ${_rpE(J.nama)} ${th}.</b><p>${rpBolehUbah() ? "Ketuk ✏️ Isi / Ubah Data untuk memasukkan hasil dari raporpendidikan.kemendikdasmen.go.id." : "Admin atau Kepala PKBM dapat mengisinya."}</p></div></div>`; return; }
  const kartu = RP_INDIKATOR.map((ind) => _rpKartu(ind, d.nilai[ind.id], th)).join("");
  sec.innerHTML = `<div class="rpd-wadah">${pilih}
  <div class="rpd-lembar">
    <header class="rpd-atas">
      <div class="rpd-logo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="7" fill="#f6c23e"/>${[["#2f9e44", 0], ["#1c7ed6", 45], ["#f6c23e", 90], ["#e8590c", 135], ["#2f9e44", 180], ["#1c7ed6", 225], ["#f6c23e", 270], ["#e8590c", 315]].map(([c, a]) => `<rect x="18.4" y="2" width="3.2" height="8" rx="1.6" fill="${c}" transform="rotate(${a} 20 20)"/>`).join("")}</svg>
        <b>Rapor<br>Pendidikan</b><span class="rpd-th">${th}</span></div>
      <div class="rpd-pita"><span>Kementerian<br>Pendidikan Dasar dan<br>Menengah</span><em>Identifikasi<br>Refleksi<br>Benahi</em></div>
    </header>
    <div class="rpd-milik"><span>Rapor Pendidikan Milik</span><h2>${_rpE(d.nama || J.nama + " PKBM AL UMM BARABAI")}</h2></div>
    <p class="rpd-pengantar">Seperti murid yang memiliki rapor hasil belajar dari sekolah, kini setiap sekolah juga mempunyai rapor kualitas layanan dari Kemendikdasmen yang bernama Rapor Pendidikan. Penilaiannya berasal dari hasil Asesmen Nasional (AN) dan berbagai sumber data nasional lain yang diikuti perwakilan murid, guru, serta kepala sekolah.</p>
    <h3 class="rpd-ajak">Yuk, lihat hasil Rapor Pendidikan PKBM kita!</h3>
    <div class="rpd-grid">${kartu}</div>
    <div class="rpd-latar" aria-hidden="true"><svg viewBox="0 0 1000 220" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="rpdLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity="0"/><stop offset="1" stop-color="#8fd0ff"/></linearGradient></defs>
      <rect width="1000" height="220" fill="url(#rpdLangit)"/><g fill="#2f9e44" opacity=".85"><circle cx="70" cy="150" r="60"/><circle cx="150" cy="170" r="55"/><circle cx="880" cy="140" r="70"/><circle cx="960" cy="165" r="55"/></g>
      <path d="M380 120 L1000 30 L1000 110 L470 190 Z" fill="#c92a2a"/><rect x="420" y="150" width="520" height="70" fill="#4dabf7"/><g fill="#e7f5ff">${[0, 1, 2, 3, 4].map((i) => `<rect x="${450 + i * 95}" y="165" width="60" height="40" rx="3"/>`).join("")}</g></svg></div>
    <div class="rpd-ajakan">Bagaimana pendapat Bapak/Ibu tentang hasil ini? <span>Ayo, diskusikan bersama wali kelas dan sesama pendidik untuk bertukar solusi!</span></div>
    <footer class="rpd-kaki">raporpendidikan.kemendikdasmen.go.id · @kemendikdasmen</footer>
  </div>
  <section id="rpd-analisis" class="rpd-analisis"></section></div>`;
  rpGambarAnalisis();
}

// ── Rencana Peningkatan ──
function rpGambarAnalisis() {
  const el = qs("rpd-analisis"); if (!el) return;
  const th = RP.th, d = (RP.data[th] || {})[RP.jenjang], J = RP_JENJANG[RP.jenjang] || RP_JENJANG.B; if (!d) { el.innerHTML = ""; return; }
  const skor = (v) => (v.n === "Kurang" ? 0 : v.n === "Sedang" ? 10 : 20) + (v.tren === "turun" ? -5 : 0) + (v.sorot === "perlu" ? -8 : 0);
  const urut = RP_INDIKATOR.map((ind) => ({ ind, v: d.nilai[ind.id] })).filter((x) => x.v).sort((a, b) => skor(a.v) - skor(b.v));
  const prioritas = urut.filter((x) => x.v.n !== "Baik" || x.v.tren === "turun" || x.v.sorot === "perlu");
  const pertahankan = urut.filter((x) => !prioritas.includes(x));
  const kartuP = ({ ind, v }, i) => `<article class="rpd-p ${RP_NILAI[v.n]}"><div class="rpd-p-no">${i + 1}</div><div class="rpd-p-isi">
      <h4>${_rpE(ind.judul)} <span class="rpd-pil kecil ${RP_NILAI[v.n]}">${_rpE(v.n)}</span>${v.tren === "turun" ? `<span class="rpd-tanda turun">↓ turun</span>` : ""}</h4>
      <p class="rpd-arti">${_rpE(ind.arti)}</p>
      <div class="rpd-langkah"><b>Langkah perbaikan</b><ol>${ind.langkah.map((l) => `<li>${_rpE(l)}</li>`).join("")}</ol></div>
      ${_rpHtmlArkas(ind.id)}
      ${ind.cp.length ? `<div class="rpd-cp"><b>Mapel & CP ${_rpE(J.nama)} (Fase ${J.fase}) yang perlu dipelajari guru</b>${ind.cp.map((c) => _rpHtmlCp(c, J.fase)).join("")}</div>` : ""}
    </div></article>`;
  el.innerHTML = `<div class="rpd-a-kepala"><span class="rpd-label">Identifikasi · Refleksi · Benahi</span><h3>Rencana Peningkatan ${_rpE(J.nama)}</h3><p>Disusun dari hasil Rapor Pendidikan ${th} dan nilai rapor semester berjalan. Bahan rapat guru dan perencanaan pembelajaran (RKT/KOSP).</p></div>
    ${prioritas.length ? `<h4 class="rpd-sub">🎯 Prioritas yang perlu ditingkatkan</h4>${prioritas.map(kartuP).join("")}` : ""}
    ${_rpHtmlNilai()}
    ${pertahankan.length ? `<h4 class="rpd-sub">✅ Sudah baik — pertahankan</h4><div class="rpd-tahan">${pertahankan.map(({ ind, v }) => `<details class="rpd-t"><summary><span class="rpd-pil kecil ${RP_NILAI[v.n]}">${_rpE(v.n)}</span><b>${_rpE(ind.judul)}</b><em>${v.tren === "naik" ? "↑ naik" : v.tren === "beda" ? "alat ukur berbeda" : ""}</em></summary><ol>${ind.langkah.map((l) => `<li>${_rpE(l)}</li>`).join("")}</ol>${ind.cp.length ? ind.cp.map((c) => _rpHtmlCp(c, J.fase)).join("") : ""}</details>`).join("")}</div>` : ""}`;
}
// Saran kegiatan ARKAS + status: sudah/belum ada di Kertas Kerja BOSP tahun anggaran berikutnya (semua jenjang)
function _rpHtmlArkas(id) {
  const kode = RP_ARKAS[id] || []; if (!kode.length || typeof BSP_KEG === "undefined") return "";
  const K = RP.kk, thA = RP.th + 1;
  return `<div class="rpd-arkas"><b>Saran kegiatan yang dianggarkan di ARKAS ${thA}</b><ul>${kode.map((k) => {
    const keg = BSP_KEG.find((x) => x.kode === k); if (!keg) return "";
    const ada = K && K.kode[k];
    return `<li><span class="rpd-kode">${_rpE(k)}</span><div><b>${_rpE(keg.uraian)}</b><small>${_rpE(RP_ARKAS_ISI[k] || "")}</small></div>${!K ? `<em class="rpd-st">memeriksa…</em>` : ada ? `<em class="rpd-st ada" title="${_rpE(ada.ruang.join(", "))}">✓ sudah ada Rp ${Math.round(ada.rp).toLocaleString("id-ID")}</em>` : `<em class="rpd-st belum">belum dianggarkan</em>`}</li>`;
  }).join("")}</ul></div>`;
}
async function rpMuatKK() {
  const th = RP.th + 1; RP.kk = null;
  try {
    const r = await supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", "bosp:kk:" + th);
    const kode = {};
    (r.data || []).forEach((x) => (typeof _bspBaris === "function" ? _bspBaris(x.nilai) : []).forEach((b) => {
      const rp = typeof bspTotalBaris === "function" ? bspTotalBaris(b) : 0; if (!rp) return;
      const o = kode[b.kode] || (kode[b.kode] = { rp: 0, ruang: [] }); o.rp += rp;
      const nm = typeof _bspNamaRuang === "function" ? _bspNamaRuang(x.ruang_id) : x.ruang_id; if (!o.ruang.includes(nm)) o.ruang.push(nm);
    }));
    RP.kk = { th, kode };
  } catch (e) { console.warn(e); RP.kk = { th, kode: {} }; }
}
// elemen CP 2025 sesuai fase (dari berkas JSON CP di aplikasi)
function _rpHtmlCp(c, fase) {
  const m = RP.cp[c.id];
  if (m === undefined) return `<div class="rpd-cp-mapel"><span class="rpd-memuat">Memuat CP…</span></div>`;
  if (!m) return "";
  const f = (m.fase || {})[fase]; if (!f) return "";
  const el = (f.elemen || []).filter((e) => !c.elemen || c.elemen.some((k) => _gbNormRp(e.nama).includes(_gbNormRp(k))));
  return `<details class="rpd-cp-mapel"><summary><b>${_rpE(_rpJudul(m.nama))}</b><span>${el.map((e) => _rpE(e.nama)).join(" · ")}</span></summary>
    ${el.map((e) => `<div class="rpd-elemen"><b>${_rpE(e.nama)}</b>${(e.cp || []).map((p) => `<p>${_rpE(p)}</p>`).join("")}</div>`).join("")}</details>`;
}
const _gbNormRp = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const _rpJudul = (s) => String(s || "").toLowerCase().replace(/\b(\p{L})/gu, (x) => x.toUpperCase()).replace(/\b(Dan|Dalam|Dengan)\b/g, (x) => x.toLowerCase());
async function rpMuatCp() {
  const id = new Set(RP_INDIKATOR.flatMap((i) => i.cp.map((c) => c.id)));
  if (RP.nilai && RP.nilai.lemah) RP.nilai.lemah.forEach((x) => x.cp && id.add(x.cp));
  await Promise.all([...id].filter((x) => RP.cp[x] === undefined).map(async (x) => {
    try { const r = await fetch(`src/cp-data/2025/${x}.json`); RP.cp[x] = r.ok ? await r.json() : null; } catch (e) { RP.cp[x] = null; }
  }));
}
async function _rpIndeksCp() {
  if (RP.cpIndeks) return RP.cpIndeks;
  try { const r = await fetch("src/cp-data/2025/_indeks.json"); RP.cpIndeks = r.ok ? await r.json() : []; } catch (e) { RP.cpIndeks = []; }
  return RP.cpIndeks;
}
// nama mapel aplikasi → id CP 2025
const RP_ALIAS = { pai: "pendidikan-agama-islam-dan-budi-pekerti", "pendidikan agama islam": "pendidikan-agama-islam-dan-budi-pekerti", "agama islam": "pendidikan-agama-islam-dan-budi-pekerti", ppkn: "pendidikan-pancasila", pkn: "pendidikan-pancasila", pancasila: "pendidikan-pancasila",
  pjok: "pendidikan-jasmani-olahraga-dan-kesehatan", penjas: "pendidikan-jasmani-olahraga-dan-kesehatan", ipa: "ilmu-pengetahuan-alam", ips: "ilmu-pengetahuan-sosial", "b indonesia": "bahasa-indonesia", "bahasa indonesia": "bahasa-indonesia", "b inggris": "bahasa-inggris", "bahasa inggris": "bahasa-inggris",
  tik: "informatika", informatika: "informatika", "seni budaya": "seni-rupa", "seni rupa": "seni-rupa", matematika: "matematika", mtk: "matematika", sejarah: "sejarah", geografi: "geografi", ekonomi: "ekonomi", sosiologi: "sosiologi", biologi: "biologi", fisika: "fisika", kimia: "kimia" };
async function _rpCariCp(nama) {
  const n = _gbNormRp(nama).replace(/\b(dan budi pekerti|kelas \d+)\b/g, "").trim();
  if (RP_ALIAS[n]) return RP_ALIAS[n];
  const k = Object.keys(RP_ALIAS).find((a) => n.startsWith(a + " ") || n === a); if (k) return RP_ALIAS[k];
  const idx = await _rpIndeksCp();
  const m = idx.find((x) => _gbNormRp(x.nama) === n) || idx.find((x) => _gbNormRp(x.nama).startsWith(n)) || idx.find((x) => n.length > 4 && _gbNormRp(x.nama).includes(n));
  return m ? m.id : null;
}

// ── Nilai rapor semester berjalan per mapel (rata-rata nilai akhir & % di bawah KKM) ──
async function rpMuatNilai() {
  const J = RP_JENJANG[RP.jenjang] || RP_JENJANG.B, s = typeof semesterAktifSekarang === "function" ? semesterAktifSekarang() : null;
  RP.nilai = { memuat: true, s };
  try {
    const db = STATE.ruang === "Pg" && typeof supaSemua !== "undefined" ? supaSemua : supa;
    const kel = unwrap(await db.from("kelas").select("id,nama_kelas"));
    const kelas = kel.filter((k) => { const n = parseInt(String(k.nama_kelas).match(/\d+/)?.[0] || "0", 10); return n >= J.kelas[0] && n <= J.kelas[1]; });
    if (!kelas.length || !s) { RP.nilai = { kosong: true, s }; return; }
    const rows = [];
    for (let i = 0; ; i += 1000) {
      const r = unwrap(await db.from("nilai_rapor").select("siswa_id,mapel_id,kelas_id,ulangan_harian,tugas,uts,uas,ada_uts,nilai_kehadiran").eq("semester", s.semester).eq("tahun_ajaran", s.ta).in("kelas_id", kelas.map((k) => k.id)).range(i, i + 999));
      rows.push(...r); if (r.length < 1000) break;
    }
    const mapelList = (LOOKUP.mapel && LOOKUP.mapel.length ? LOOKUP.mapel : unwrap(await db.from("mapel").select("id,nama_mapel,kkm")));
    const per = new Map();
    rows.forEach((row) => {
      let na = 0; try { na = Number(hitungNilaiAkhir(row).nilaiAkhir) || 0; } catch (e) {}
      if (!na) return;
      const kkm = typeof kkmMapel === "function" ? Number(kkmMapel(row.mapel_id, row.kelas_id)) || 0 : 0;
      const p = per.get(row.mapel_id) || { n: 0, sum: 0, bawah: 0, kkm: 0 }; p.n++; p.sum += na; if (kkm && na < kkm) p.bawah++; p.kkm = p.kkm || kkm; per.set(row.mapel_id, p);
    });
    const daftar = [...per.entries()].map(([id, p]) => ({ id, nama: (mapelList.find((m) => m.id === id) || {}).nama_mapel || "?", n: p.n, rata: p.sum / p.n, bawah: p.bawah, kkm: p.kkm })).filter((x) => x.n >= 3).sort((a, b) => a.rata - b.rata);
    const lemah = daftar.slice(0, 5);
    for (const x of lemah) x.cp = await _rpCariCp(x.nama);
    RP.nilai = { s, daftar, lemah, jmlKelas: kelas.length };
    await rpMuatCp();
  } catch (e) { console.warn("Rapor Pendidikan — nilai:", e); RP.nilai = { galat: e.message || String(e), s }; }
}
function _rpHtmlNilai() {
  const N = RP.nilai, J = RP_JENJANG[RP.jenjang] || RP_JENJANG.B;
  const kepala = `<h4 class="rpd-sub">📊 Mapel yang perlu ditingkatkan (nilai rapor ${N && N.s ? `${_rpE(N.s.semester)} ${_rpE(N.s.ta)}` : "semester berjalan"})</h4>`;
  if (!N || N.memuat) return kepala + `<div class="card rpd-memuat">Menghitung nilai rapor ${_rpE(J.nama)}…</div>`;
  if (N.galat) return kepala + `<div class="card rpd-memuat">Nilai rapor belum bisa dibaca dari ruang ini.</div>`;
  if (N.kosong || !N.daftar.length) return kepala + `<div class="card rpd-memuat">Belum ada nilai rapor kelas ${J.kelas[0]}–${J.kelas[1]} di semester ini yang bisa dibaca dari ruang ini.</div>`;
  const maks = 100;
  return kepala + `<div class="card rpd-nilai"><p class="rpd-ket">Rata-rata nilai akhir per mapel kelas ${J.kelas[0]}–${J.kelas[1]} (${N.jmlKelas} kelas) — dihitung dengan rumus yang sama dengan rapor. Lima terbawah ditandai dan dilengkapi elemen CP Fase ${J.fase}.</p>
    <div class="rpd-batang">${N.daftar.map((x, i) => `<div class="rpd-b ${i < 5 ? "lemah" : ""}"><span>${_rpE(x.nama)}</span><div><i style="width:${(x.rata / maks) * 100}%"></i>${x.kkm ? `<u style="left:${x.kkm}%" title="KKM ${x.kkm}"></u>` : ""}</div><b>${x.rata.toFixed(1)}</b><em>${x.bawah ? `${Math.round((x.bawah / x.n) * 100)}% < KKM` : "semua ≥ KKM"}</em></div>`).join("")}</div>
    ${N.lemah.filter((x) => x.cp).length ? `<div class="rpd-cp"><b>CP Fase ${J.fase} untuk mapel dengan rata-rata terendah</b>${N.lemah.filter((x) => x.cp).map((x) => _rpHtmlCp({ id: x.cp, elemen: null }, J.fase)).join("")}</div>` : ""}</div>`;
}

// ── Isi / ubah data (Admin & Kepala PKBM) ──
function rpUbah() {
  if (!rpBolehUbah()) return;
  const th = RP.th, j = RP.jenjang, d = (RP.data[th] || {})[j] || { nama: `${(RP_JENJANG[j] || {}).nama || "Paket"} PKBM AL UMM BARABAI`, nilai: {} };
  const opsi = (arr, v) => arr.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("");
  openModal(`<div class="rpd-modal"><h3>✏️ Data Rapor Pendidikan</h3>
    <div class="rpd-m-grid"><label>Tahun<input id="rpm-th" class="input" type="number" value="${th}"></label><label>Jenjang<select id="rpm-j" class="input">${opsi(Object.entries(RP_JENJANG).map(([k, x]) => [k, x.nama]), j)}</select></label>
      <label class="lebar">Nama di Lembar<input id="rpm-nama" class="input" value="${_rpE(d.nama)}"></label></div>
    ${RP_INDIKATOR.map((ind) => { const v = d.nilai[ind.id] || {}; return `<div class="rpd-m-ind"><b>${_rpE(ind.judul)}</b><div class="rpd-m-grid">
      <label>Hasil<select id="rpm-${ind.id}-n" class="input">${opsi([["", "— tidak ada —"], ["Baik", "Baik"], ["Sedang", "Sedang"], ["Kurang", "Kurang"]], v.n || "")}</select></label>
      <label>Dibanding Tahun Lalu<select id="rpm-${ind.id}-t" class="input">${opsi([["naik", "Naik"], ["turun", "Turun"], ["tetap", "Sama"], ["beda", "Alat ukur berbeda"], ["baru", "Belum ada pembanding"]], v.tren || "baru")}</select></label>
      <label>Sorotan<select id="rpm-${ind.id}-s" class="input">${opsi([["", "—"], ["tertinggi", "Capaian & Peningkatan Tertinggi"], ["perlu", "Paling Perlu Ditingkatkan"]], v.sorot || "")}</select></label></div></div>`; }).join("")}
    <div class="bsp-aksi-bawah"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" onclick="rpSimpan()">Simpan</button></div></div>`, { lebar: true });
}
async function rpSimpan() {
  const v = (id) => (qs(id)?.value || "").trim(), th = +v("rpm-th"), j = v("rpm-j");
  if (!th || !RP_JENJANG[j]) { toast("Tahun / jenjang belum benar", "err"); return; }
  const nilai = {};
  RP_INDIKATOR.forEach((ind) => { const n = v(`rpm-${ind.id}-n`); if (n) nilai[ind.id] = { n, tren: v(`rpm-${ind.id}-t`), ...(v(`rpm-${ind.id}-s`) ? { sorot: v(`rpm-${ind.id}-s`) } : {}) }; });
  try {
    await _bspGabungUmum("rapor-pendidikan", { [th]: { [j]: { nama: v("rpm-nama"), nilai, oleh: STATE.guruNama || "", t: Date.now() } } });
    closeModal(); toast("Rapor Pendidikan tersimpan", "ok"); RP.data = null; await rpMuat(); rpBuka(th, j);
  } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
}

// ── Menu: semua guru di ruang jenjang + ruang Pengelola ──
(function pasangMenuRaporPendidikan() {
  const ikon = '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><circle cx="18" cy="6" r="2.5"/>';
  if (typeof RG_IKON !== "undefined") { RG_IKON["rapor-pend"] = ikon; RG_IKON["pg-rapor-pend"] = ikon; }
  if (typeof RG_MENU_PENGELOLA !== "undefined") {
    const g = RG_MENU_PENGELOLA.find((x) => x.group === "Pengelolaan") || RG_MENU_PENGELOLA[0];
    if (!g.items.some((x) => x[0] === "pg-rapor-pend")) g.items.unshift(["pg-rapor-pend", "", "Rapor Pendidikan"]);
  }
  if (typeof PG_MODUL_SIAP !== "undefined" && !PG_MODUL_SIAP.includes("pg-rapor-pend")) PG_MODUL_SIAP.push("pg-rapor-pend");
  if (typeof rgBukaPengelola === "function") { const asli = rgBukaPengelola; rgBukaPengelola = async function (key) { if (key === "pg-rapor-pend") return rpBuka(); return asli.apply(this, arguments); }; }
  if (typeof renderSidebar === "function") {
    const asli = renderSidebar;
    renderSidebar = function () {
      const h = asli.apply(this, arguments);
      try {
        if (typeof RG === "undefined" || !RG.siap || STATE.ruang === "Pg") return h;
        const nav = qs("nav-list"); if (!nav || nav.querySelector("[data-rapor-pend]")) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === "rapor-pend" ? " active" : ""); el.dataset.raporPend = "1";
        el.innerHTML = `${typeof rgSvg === "function" ? rgSvg("rapor-pend") : ""}<span>Rapor Pendidikan</span>`; el.onclick = () => rpBuka();
        const ref = [...nav.querySelectorAll(".nav-item")].find((x) => /rapor/i.test(x.textContent)); if (ref) ref.after(el); else nav.appendChild(el);
      } catch (e) { console.warn("Menu Rapor Pendidikan:", e); }
      return h;
    };
  }
})();
