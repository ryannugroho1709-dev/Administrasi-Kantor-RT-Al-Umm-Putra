// ════════════════════════════════════════════════════════════════════════════
//  CEK ARAH KEGIATAN ("jangan salah rumah")
//  Membaca NAMA BARANG / uraian tiap rincian lalu mencocokkan dengan KODE KEGIATAN ARKAS-nya.
//  Contoh: beli pintu tetapi kode 03.03.07 (ekstrakurikuler) → seharusnya Pemeliharaan Sarpras 05.08.01.
//  Bila ragu, aplikasi BERTANYA ke Bendahara; jawabannya disimpan (bosp:th:<th>.cek_arah) sehingga
//  pertanyaan yang sama tidak diulang dan jadi catatan untuk Claude ketika membantu menyusun RKAS.
// ════════════════════════════════════════════════════════════════════════════
const _caN = (s) => String(s || "").toLowerCase().replace(/[’'`]/g, "").replace(/[^a-z0-9.]+/g, " ").replace(/\s+/g, " ").trim();
const _caKeg = (k) => (typeof _bspNamaKeg === "function" && _bspNamaKeg(k)) || "";

// Aturan: pola nama barang → kode kegiatan yang semestinya. ok(kode, b) = kode sekarang sudah benar.
const CA_ATURAN = [
  { id: "honor", nama: "Honor tutor/guru", ik: "👩‍🏫",
    pola: /\bhonor(arium)? (tutor|guru|pendidik)\b|\bhonor tutor\b/,
    ok: (k, b) => /^07\.12\.0[1-4]$/.test(k) && (typeof bspKodeRekDari !== "function" || bspKodeRekDari(b) === BSP_ATURAN.honor.rek),
    saran: ["07.12.01"], alasan: "Honor tutor/guru masuk Pembayaran Honor 07.12.01 dengan rekening 5.1.02.02.01.0013 supaya terhitung batas Honor 40%." },
  { id: "konsumsi", nama: "Konsumsi", ik: "🍱",
    pola: /\b(snack|kudapan|nasi kotak|nasi bungkus|makan (siang|pagi|malam)|makanan|minuman|konsumsi|air mineral|aqua)\b/,
    ok: (k) => !/^(05\.02|05\.08|05\.09|07\.12)\./.test(k),
    saran: [], alasan: "Konsumsi ikut kegiatannya (rapat, ujian, ekskul, dll.), bukan kode buku, sarpras, alat multimedia, atau honor." },
  { id: "multimedia", nama: "Alat multimedia", ik: "💻",
    pola: /\b(laptop|notebook|komputer|pc|proyektor|projector|printer|scanner|tablet|smart tv|televisi|tv led|speaker aktif)\b/,
    kecuali: /\b(tinta|toner|cartridge|catridge|kertas|servis|service|perbaikan|sewa|kabel|meja|kursi|lab|tenaga|honor|operator|upah|pelatihan|kursus)\b/,
    ok: (k) => /^05\.09\./.test(k),
    saran: ["05.09.01", "05.09.02"], alasan: "Pembelian laptop, komputer, proyektor, printer dan sejenisnya masuk Penyediaan Alat Multimedia Pembelajaran (05.09)." },
  { id: "bangunan", nama: "Bangunan / ruang", ik: "🚪",
    pola: /\b(pintu|jendela|kusen|engsel|gembok|grendel|handle|cat tembok|cat dinding|cat kayu|cat besi|cat minyak|tiner|thinner|kuas cat|roll cat|semen|pasir|batu bata|bata ringan|keramik|genteng|seng|atap|plafon|plafond|gypsum|triplek|tripleks|paku|papan kayu|balok kayu|kayu (balok|reng|usuk|ulin|meranti|lapis)|besi beton|baja ringan|wastafel|kloset|closet|kran|keran|pipa|talang|pompa air|tandon|toren|lantai|dinding|tukang)\b/,
    kecuali: /\b(rak buku|buku)\b/,
    ok: (k) => /^05\.08\./.test(k),
    saran: ["05.08.01"], alasan: "Perbaikan pintu, jendela, cat, atap, keramik, pipa dan sejenisnya masuk Pemeliharaan Prasarana Lahan, Bangunan dan Ruang (05.08.01), yang terhitung batas Sarpras 20%." },
  { id: "listrik", nama: "Instalasi listrik / internet", ik: "💡",
    pola: /\b(kabel listrik|stop kontak|stopkontak|saklar|mcb|lampu|bohlam|instalasi listrik|genset|panel surya|router|wifi|access point|modem)\b/,
    kecuali: /\b(tagihan|langganan|token|pulsa|kuota|bayar|rekening listrik|abonemen)\b/,
    lewat: /^06\.07\./, // pembayaran langganan daya & jasa (listrik, internet) memang di sini
    ok: (k) => /^05\.08\./.test(k),
    saran: ["05.08.10", "05.08.09"], alasan: "Lampu, saklar, kabel, router dan sejenisnya masuk Pemeliharaan (05.08.10) atau Pengadaan (05.08.09) Perlengkapan Daya dan Jasa. Tagihan listrik atau internet bulanan tidak masuk sini." },
  { id: "mebel", nama: "Mebel / perlengkapan ruang", ik: "🪑",
    pola: /\b(meja|kursi|lemari|rak|papan tulis|whiteboard|loker|filing cabinet|bangku)\b/,
    ok: (k) => /^05\.08\./.test(k),
    saran: ["05.08.04", "05.08.05"], alasan: "Meja, kursi, lemari, papan tulis masuk Pengadaan (05.08.04) atau Pemeliharaan (05.08.05) Perlengkapan Satuan Pendidikan. Catatan: pengadaan 05.08.04 tidak termasuk batas Sarpras 20% di juknis." },
  { id: "buku", nama: "Buku bacaan / pelajaran", ik: "📚",
    pola: /\b(buku|kitab|mushaf|al ?quran|iqro|iqra|modul|lks|kamus|ensiklopedia|novel|majalah)\b/,
    kecuali: /\bbuku (tulis|gambar|rapor|raport|induk|tamu|kas|agenda|besar|catatan|folio|kwitansi|kuitansi|nota|ekspedisi|batik|pr|absen|absensi|daftar|piket|harian|tabungan|setoran)\b|\b(rak buku|sampul buku)\b/,
    ok: (k) => BSP_ATURAN.buku.kode.includes(k),
    saran: ["05.02.03", "05.02.05"], alasan: "Buku teks dan buku bacaan masuk Pengembangan Perpustakaan (05.02.03 untuk buku siswa, 05.02.05 untuk pengayaan/referensi), yang terhitung batas Buku 10%. Buku tulis, rapor, dan buku administrasi tidak masuk sini." },
];
// arah sebaliknya: kode "rumah khusus" tetapi barangnya tidak cocok
const CA_RUMAH = [
  { awal: { test: (k) => BSP_ATURAN.buku.kode.includes(k) }, nama: "kode Buku", ik: "📚", cocok: CA_ATURAN.find((a) => a.id === "buku"), alasan: "Kode 05.02 khusus pengadaan buku. Kalau barangnya bukan buku, pindahkan ke kegiatan yang sesuai supaya angka batas Buku 10% tidak keliru." },
  { awal: /^07\.12\./, nama: "kode Honor", ik: "👩‍🏫", cocok: { pola: /\b(honor|honorarium|upah|insentif|gaji|jasa)\b/ }, alasan: "Kode 07.12 khusus pembayaran honor. Barang atau belanja lain tidak boleh masuk sini." },
];

const caKunci = (b) => _caN(b.uraian) + "|" + (b.kode || "");
const caJawaban = () => ((typeof BSP !== "undefined" && BSP.umum) || {}).cek_arah || {};

// periksa satu baris → { aturan, saran[], alasan } atau null
function caPeriksa(b) {
  // barang ARKAS (SSH/SBU) lebih dipercaya daripada uraian bebas di Draft; uraian hanya dipakai bila belum ada barang ARKAS
  const ssh = ((b.ssh && b.ssh.nama) || "").replace(/\b(SSH|SBU|HSPK|ASB)\d*\.?/gi, " ");
  const k = b.kode || "", teks = _caN(ssh.trim() ? ssh : b.uraian);
  if (!k || !teks) return null;
  for (const a of CA_ATURAN) {
    if (!a.pola.test(teks) || (a.kecuali && a.kecuali.test(teks)) || (a.lewat && a.lewat.test(k))) continue;
    if (a.ok(k, b)) return null;            // barang dikenali & kodenya sudah benar
    return { id: a.id, nama: a.nama, ik: a.ik, saran: a.saran, alasan: a.alasan };
  }
  for (const r of CA_RUMAH) {
    if (!r.awal.test(k)) continue;
    const c = r.cocok; if (c.pola.test(teks) && !(c.kecuali && c.kecuali.test(teks))) return null;
    return { id: "rumah-" + k.slice(0, 5), nama: "Bukan isi " + r.nama, ik: r.ik, saran: [], alasan: r.alasan };
  }
  return null;
}
// semua rincian Rancangan BOSP yang perlu dipastikan
function caDaftar() {
  const d = (BSP.umum || {}).draft_gab, J = caJawaban();
  const rows = [...(d && d.baris ? Object.values(d.baris) : []), ...(typeof kbBarisGab === "function" ? kbBarisGab() : [])];
  return rows.map((b) => ({ b, c: caPeriksa(b), j: J[caKunci(b)] })).filter((x) => x.c && !(x.j && x.j.jawab === "benar"));
}

async function caJawab(kunci, jawab, ke) {
  if (!bspBendahara()) return toast("Hanya Bendahara yang bisa menjawab", "err");
  try {
    BSP.umum = await _bspGabungUmum(_bspKunciUmum(BSP.th), { cek_arah: { [kunci]: { jawab, ke: ke || "", t: Date.now(), oleh: STATE.guruNama || "" } } });
    toast(jawab === "benar" ? "Dicatat: kode sudah benar" : `Dicatat: ubah ke ${ke} di ARKAS & Draft RKAS`, "ok");
  } catch (e) { return toast("Gagal: " + e.message, "err"); }
  _bspGambarGab();
}
async function caBatal(kunci) {
  if (!bspBendahara()) return;
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(BSP.th), { cek_arah: { [kunci]: { jawab: "", t: Date.now(), oleh: STATE.guruNama || "" } } }); } catch (e) { return toast("Gagal: " + e.message, "err"); }
  _bspGambarGab();
}

function caHtml() {
  const L = caDaftar(), bend = bspBendahara(), E = _bspE;
  const tanya = L.filter((x) => !(x.j && x.j.jawab === "pindah")), ubah = L.filter((x) => x.j && x.j.jawab === "pindah");
  const benar = Object.values(caJawaban()).filter((j) => j && j.jawab === "benar").length;
  const nmR = (r) => (r === "Bs" ? "Bersama" : typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const kartu = ({ b, c, j }) => {
    const kn = caKunci(b).replace(/'/g, "\\'");
    return `<div class="ca-item ${j ? "dijawab" : ""}">
      <div class="ca-ik">${c.ik}</div>
      <div class="ca-isi">
        <div class="ca-judul"><span class="ca-ruang">${E(nmR(b.ruang))}</span><b>${E(b.uraian)}</b><em>${_saRp(bspTotalBaris(b))}</em></div>
        <div class="ca-kode">Sekarang: <b>${E(b.kode)}</b> ${E(_caKeg(b.kode) || "(nama kegiatan tidak ada di daftar ARKAS)")}${b.rek ? ` · <small>${E(b.rek)}</small>` : ""}</div>
        <div class="ca-alasan">🤔 <b>${E(c.nama)}?</b> ${E(c.alasan)}</div>
        ${j && j.jawab === "pindah" ? `<div class="ca-status">↪ Bendahara memutuskan pindah ke <b>${E(j.ke)}</b> ${E(_caKeg(j.ke))}. Ubah di <b>ARKAS</b> dan <b>Draft RKAS</b> jenjangnya, lalu tekan Sinkronkan. ${bend ? `<button class="ca-link" onclick="caBatal('${kn}')">batal</button>` : ""}</div>`
        : bend ? `<div class="ca-tombol">${c.saran.map((s) => `<button class="ca-b ca-pindah" onclick="caJawab('${kn}','pindah','${s}')">↪ Seharusnya ${s}<small>${E(_caKeg(s).slice(0, 48))}</small></button>`).join("")}<button class="ca-b ca-benar" onclick="caJawab('${kn}','benar')">✅ Sudah benar</button></div>`
        : `<div class="ca-status">Menunggu jawaban Bendahara.</div>`}
      </div></div>`;
  };
  if (!L.length) return `<div class="ca-kartu aman"><div class="ca-kepala"><span class="ca-badge">🧭</span><div><b>Cek Arah Kegiatan: semua rincian sudah di kode yang sesuai</b><small>Nama barang sudah cocok dengan kode kegiatan ARKAS-nya${benar ? ` · ${benar} sudah dipastikan benar oleh Bendahara` : ""}.</small></div></div></div>`;
  return `<div class="ca-kartu"><div class="ca-kepala"><span class="ca-badge">🧭</span><div><b>Cek Arah Kegiatan: ${tanya.length ? `${tanya.length} rincian perlu dipastikan` : ""}${tanya.length && ubah.length ? " · " : ""}${ubah.length ? `${ubah.length} menunggu diubah di ARKAS` : ""}</b>
      <small>Aplikasi membaca nama barang lalu mencocokkannya dengan kode kegiatan, supaya tidak "salah rumah" (misalnya beli pintu tetapi masuk kode ekstrakurikuler). Jawaban Bendahara disimpan, jadi pertanyaan yang sama tidak diulang.${benar ? ` ${benar} sudah dipastikan benar.` : ""}</small></div></div>
    <div class="ca-daftar">${[...tanya, ...ubah].map(kartu).join("")}</div></div>`;
}

if (typeof _bspGambarGab === "function") {
  const _caGambarLama = _bspGambarGab;
  _bspGambarGab = function () {
    _caGambarLama();
    if (STATE.currentPage !== "pg-bosp" || BSP.mode === "review" || !(BSP.umum || {}).draft_gab) return;
    const tempat = document.querySelector("#page-rg .kbj") || document.querySelector("#page-rg .sa-sinkron"); if (!tempat) return;
    try { tempat.insertAdjacentHTML(tempat.classList.contains("kbj") ? "beforebegin" : "afterend", caHtml()); } catch (e) { console.warn("cek arah", e); }
  };
}
(function () {
  if (document.getElementById("ca-gaya")) return;
  const s = document.createElement("style"); s.id = "ca-gaya";
  s.textContent = `.ca-kartu{margin:12px 0;padding:14px;border-radius:18px;background:linear-gradient(135deg,rgba(217,119,6,.10),var(--surface,#fff));border:1px solid rgba(217,119,6,.25);animation:fadeInUp .35s ease}
.ca-kartu.aman{background:linear-gradient(135deg,rgba(5,150,105,.10),var(--surface,#fff));border-color:rgba(5,150,105,.25)}
.ca-kepala{display:flex;gap:10px;align-items:flex-start}.ca-kepala small{display:block;color:var(--text-secondary,#64748b);font-size:12px;margin-top:3px;line-height:1.45}
.ca-badge{width:34px;height:34px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(217,119,6,.18)}.ca-kartu.aman .ca-badge{background:rgba(5,150,105,.18)}
.ca-daftar{display:grid;gap:10px;margin-top:12px}
.ca-item{display:flex;gap:10px;padding:12px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--border-soft,#e2e8f0);box-shadow:0 2px 8px rgba(15,23,42,.05)}.ca-item.dijawab{opacity:.85;border-style:dashed}
.ca-ik{font-size:22px;line-height:1}.ca-isi{flex:1;min-width:0}
.ca-judul{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ca-judul b{flex:1;min-width:140px}.ca-judul em{font-style:normal;font-weight:700;color:#b45309}
.ca-ruang{font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(124,58,237,.12);color:#7c3aed;font-weight:600}
.ca-kode{font-size:12px;margin:5px 0;color:var(--text-secondary,#475569)}.ca-kode b{color:#dc2626}
.ca-alasan{font-size:12.5px;line-height:1.5;padding:7px 9px;border-radius:10px;background:rgba(217,119,6,.08)}
.ca-tombol{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.ca-b{border:1px solid;border-radius:10px;padding:6px 10px;font-size:12.5px;font-weight:600;cursor:pointer;text-align:left;line-height:1.3}.ca-b small{display:block;font-weight:400;font-size:10.5px;opacity:.85}
.ca-pindah{background:rgba(124,58,237,.1);color:#6d28d9;border-color:rgba(124,58,237,.25)}.ca-benar{background:rgba(5,150,105,.1);color:#047857;border-color:rgba(5,150,105,.25)}
.ca-b:active{transform:scale(.97)}
.ca-status{margin-top:8px;font-size:12.5px;padding:7px 9px;border-radius:10px;background:rgba(124,58,237,.08);color:#5b21b6}
.ca-link{background:none;border:0;color:#dc2626;text-decoration:underline;cursor:pointer;font-size:12px}`;
  document.head.appendChild(s);
})();
