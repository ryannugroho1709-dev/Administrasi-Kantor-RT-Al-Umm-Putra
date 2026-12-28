// ============================================================
//  SOAL WORD BERKOP — guru cukup menempel (copas) teks soal, aplikasi membuat file Word
//  memakai KOP SOAL semester ini (menu Kop Soal) sesuai kategori mapel (Diniyyah / Umum),
//  paket kelas (B: kelas 7–9, C: kelas 10–12) dan jenis ujian (UTS / PAS).
//  • Penulisan rapi seperti karya ilmiah: Times New Roman 12 pt spasi 1,5 rata kiri-kanan,
//    teks Arab Traditional Arabic 16 pt kanan-ke-kiri, nomor soal menggantung, judul di tengah.
//  • Nama mapel, kelas, hari/tanggal & waktu (dari Jadwal Ujian) terisi otomatis di kop.
//  • "Buat & kumpulkan": file Word langsung masuk Pengumpulan Soal (arsip) → admin bisa
//    mengunduh & mencetak; teks aslinya ikut disimpan sehingga bisa diedit lagi.
// ============================================================
const SW = { kop: {}, teks: "", jadwalId: null };
const _SW_AR = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const _SW_AR_HURUF = /[ء-يٱ-ۓ]/;
const _swEsc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const _swAngkaArab = (s) => String(s).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const _swAngkaKelas = (kelasId) => parseInt(String(_juAngkaKelas(kelasId)).replace(/\D/g, ""), 10) || 0;
const _swPaket = (kelasId) => (_swAngkaKelas(kelasId) >= 10 ? "c" : "b");
function _swKategori(mapelId) {
  const m = (LOOKUP.mapel || []).find((x) => x.id === _uaBase(mapelId));
  if (!m) return "umum";
  if (m.kategori === "diniyyah" || m.kategori === "umum") return m.kategori;
  return m.masuk_diniyyah && !m.masuk_umum ? "diniyyah" : "umum";
}
// Kategori kop (Diniyyah / Umum) TERKUNCI mengikuti Data Mapel — guru tidak bisa mengganti.
const _swKatAktif = (mapelId) => _swKategori(mapelId);
const _swSemester = (j) => (_juTgl(j.mulai).getMonth() >= 6 ? "ganjil" : "genap"); // Juli–Desember = ganjil
const _swJenisUts = (j) => j.jenis === "uts";

function _swMuatJSZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((ok, gagal) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
    s.onload = () => (window.JSZip ? ok() : gagal(new Error("Pustaka Word tidak termuat")));
    s.onerror = () => gagal(new Error("Pustaka Word gagal dimuat — periksa internet lalu coba lagi"));
    document.head.appendChild(s);
  });
}

// ── Kop: unggahan admin (menu Kop Soal) → kop bawaan situs; UTS belum ada → pakai kop PAS ──
async function _swCariKop(kat, uts, sem, paket) {
  let rows = [];
  try { rows = (typeof KOP_SOAL_CACHE !== "undefined" && KOP_SOAL_CACHE.length) ? KOP_SOAL_CACHE : await apiGetKopSoalSemua(); } catch (e) { rows = []; }
  try { if (rows.length) KOP_SOAL_CACHE = rows; } catch (e) {}
  const url = (k) => {
    const r = rows.find((x) => x.kategori === k);
    const lama = r?.file_url && /supabase\.co/.test(r.file_url) && !String(r.file_url).startsWith(window.SUPABASE_URL || "https://izvsypocfpaerahfpgrk.supabase.co");
    if (r?.file_url && !lama && /\.docx(\?|$)/i.test(r.file_url)) return r.file_url;
    // berkas kop bawaan adalah milik Putra — ruang lain wajib mengunggah kopnya sendiri di menu Kop Soal
    return typeof KOP_SOAL_BAWAAN !== "undefined" && KOP_SOAL_BAWAAN[k] && (STATE.ruang || "Pa") === "Pa" ? `kop-soal/${k}.docx` : null;
  };
  const kode = `${kat}_${uts ? "uts_" : ""}${sem}_${paket}`, kodePas = `${kat}_${sem}_${paket}`;
  const u = url(kode); if (u) return { url: u, kode, cadangan: false };
  const p = uts ? url(kodePas) : null; if (p) return { url: p, kode: kodePas, cadangan: true };
  return null;
}
function _swLabelKop(kode) {
  const [kat, ...r] = kode.split("_"), uts = r[0] === "uts", sem = uts ? r[1] : r[0], pk = r[r.length - 1];
  return `${uts ? "UTS" : "PAS"} · ${sem === "ganjil" ? "Ganjil" : "Genap"} · ${kat === "diniyyah" ? "Diniyyah" : "Umum"} · Paket ${pk.toUpperCase()}`;
}

// ── Urai teks tempelan → judul / soal bernomor / pilihan & butir / paragraf ──
// pilihan berhuruf di awal baris: "a. …", "A.…" (tanpa spasi), "(a) …", "أ. …", "ب- …", "(ج) …", "هـ) …"
// salah ketik label huruf ganda ("AA. Ikan", "CC. Kucing") ikut dikenali → dirapikan jadi "A.", "C."
const _SW_OPSI = /^\(?([a-eA-E]|هـ|[أابجده])\1?\s*[.)\-–]\s*(\S.*)$/;
const _SW_URUT_HURUF = "abcde", _SW_URUT_AR = ["أ", "ب", "ج", "د", "هـ"];
const _swUrutOpsi = (label) => { const h = String(label).replace(/[.)\s]/g, "").toLowerCase(); const i = _SW_URUT_HURUF.indexOf(h); if (i >= 0) return i; const j = _SW_URUT_AR.indexOf(h === "ا" ? "أ" : h); return j >= 0 ? j : 99; };
// "A.Imam ibnu Al Jazari<TAB><TAB>C. Imam Asy Syafi'i" → dua baris pilihan (dipisah tab atau ≥2 spasi)
// "AA. Ikan B. Ayam CC. Kucing" (satu baris, spasi biasa) → dipisah HANYA bila hurufnya berurutan A, B, C, …
function _swPecahOpsi(s) {
  if (!/^\(?([a-eA-E]|هـ|[أابجده])\1?\s*[.)\-–]/.test(s)) return [s];
  const bagian = s.split(/\t+|\s{2,}(?=\(?(?:[a-eA-E]{1,2}|هـ|[أابجده])\s*[.)\-–])/).map((x) => x.trim()).filter(Boolean);
  if (bagian.length > 1 && bagian.every((x) => _SW_OPSI.test(x))) return bagian;
  const satu = s.replace(/\t+/g, " ");
  const huruf = (t) => _swUrutOpsi((t.match(_SW_OPSI) || [])[1] || "");
  let harap = huruf(satu) + 1, awal = 0;
  const pisah = [], re = /\s+(?=\(?(?:([a-eA-E])\1?|هـ|[أابجده])\s*[.)]\s*\S)/g;
  let m;
  while ((m = re.exec(satu))) {
    const sisa = satu.slice(m.index + m[0].length);
    if (huruf(sisa) !== harap) continue;
    pisah.push(satu.slice(awal, m.index).trim()); awal = m.index + m[0].length; harap++;
  }
  if (!pisah.length || harap - 1 > 99) return [satu];
  pisah.push(satu.slice(awal).trim());
  return pisah.every((x) => _SW_OPSI.test(x)) ? pisah : [satu];
}
function _swUrai(teks) {
  const hasil = [];
  let noTerakhir = 0;
  const dalamSoal = () => { const a = hasil[hasil.length - 1]; return a && ["soal", "lanjut", "butir", "lanjutButir"].includes(a.jenis); };
  const baris = [];
  String(teks || "").replace(/\r/g, "").split("\n").forEach((b) => _swPecahOpsi(b.replace(/[‎‏]/g, "").trim()).forEach((x) => baris.push(x)));
  baris.forEach((s) => {
    if (!s) return;
    let m;
    const bg = _swBagian(s);
    if (bg) { noTerakhir = 0; return hasil.push(bg); }
    const akhir0 = hasil[hasil.length - 1];
    if (akhir0 && akhir0.jenis === "bagian" && !/^([0-9٠-٩]{1,3})\s*[.)\-–:]/.test(s) && s.length <= 160) return hasil.push({ jenis: "petunjuk", teks: s });
    // "(1) …" sengaja TIDAK dianggap nomor soal: biasanya daftar di dalam satu soal
    if ((m = s.match(/^([0-9٠-٩]{1,3})\s*[.)\-–:]\s*(.*)$/))) { noTerakhir = _rapiAngkaSw(m[1]); return hasil.push({ jenis: "soal", label: m[1] + ".", teks: m[2] }); }
    // soal Arab dari Word: nomornya tersalin DI TENGAH baris ("مَنْ هَذَا؟ هَذَا 1. (Ini …)") → pindahkan ke depan
    if (/^[؀-ۿ]/.test(s) && (m = s.match(/^(.*?[؀-ۿ].*?)\s+([0-9٠-٩]{1,3})\s*[.)]\s*(.*)$/)) && _rapiAngkaSw(m[2]) === noTerakhir + 1) {
      noTerakhir++; return hasil.push({ jenis: "soal", label: m[2] + ".", teks: (m[1] + " " + m[3]).replace(/\s+/g, " ").trim() });
    }
    // titik nomor lupa diketik: "16 الرَّقْمُ ١٠٠ …" → soal ke-16 bila memang nomor berikutnya
    if ((m = s.match(/^([0-9٠-٩]{1,3})\s+([؀-ۿ(].*)$/)) && _rapiAngkaSw(m[1]) === noTerakhir + 1) { noTerakhir++; return hasil.push({ jenis: "soal", label: m[1] + ".", teks: m[2] }); }
    if ((m = s.match(/^([-–•*·▪●])\s*(.+)$/))) return hasil.push({ jenis: "butir", label: m[1] === "*" || m[1] === "▪" || m[1] === "●" ? "•" : m[1] === "–" ? "-" : m[1], teks: m[2] });
    if ((m = s.match(_SW_OPSI)) && (dalamSoal() || /\s/.test(s.slice(0, s.indexOf(m[2]))))) return hasil.push({ jenis: "butir", label: m[1] + ".", teks: m[2].replace(/\t+/g, " ") });
    if (!hasil.length) return hasil.push({ jenis: s.length <= 90 && !/^(petunjuk|perhatian|keterangan)\b/i.test(s) ? "judul" : "paragraf", teks: s });
    const akhir = hasil[hasil.length - 1];
    hasil.push({ jenis: akhir.jenis === "judul" && !hasil.some((x) => x.jenis !== "judul") ? "judul" : akhir.jenis === "soal" || akhir.jenis === "lanjut" ? "lanjut" : akhir.jenis === "butir" || akhir.jenis === "lanjutButir" ? "lanjutButir" : "paragraf", teks: s });
  });
  for (let i = 0; i < hasil.length; i++) {
    if (hasil[i].jenis !== "butir" || _swUrutOpsi(hasil[i].label) === 99) continue;
    let k = i; while (k < hasil.length && hasil[k].jenis === "butir" && _swUrutOpsi(hasil[k].label) !== 99) k++;
    const grup = hasil.slice(i, k), label = grup.map((x) => _swUrutOpsi(x.label));
    if (new Set(label).size === label.length) hasil.splice(i, grup.length, ...grup.slice().sort((a, b) => _swUrutOpsi(a.label) - _swUrutOpsi(b.label)));
    i = k - 1;
  }
  // nomor otomatis Word sering hilang saat disalin: bagian esai mulai dari "3." padahal di atasnya ada 2 kalimat
  // perintah ("Terjemahkan …", "Lengkapi …") → keduanya dijadikan soal 1 & 2 (hanya bila jumlahnya pas)
  const PERINTAH = /^(terjemahkan(lah)?|lengkapi(lah)?|sebutkan(lah)?|tuliskan(lah)?|jelaskan(lah)?|buatlah|isilah|uraikan(lah)?|tentukan(lah)?|ubahlah|susunlah|carilah|bacalah|apa(kah)?|bagaimana(kah)?|mengapa|kenapa|siapa(kah)?|kapan(kah)?|di ?mana(kah)?|berapa(kah)?)\b/i;
  for (let a = 0; a < hasil.length; ) {
    let b = a + 1; while (b < hasil.length && hasil[b].jenis !== "bagian") b++;
    const iSoal = hasil.findIndex((x, i) => i >= a && i < b && x.jenis === "soal");
    const n = iSoal >= 0 ? _rapiAngkaSw(hasil[iSoal].label.replace(".", "")) : 0;
    if (n > 1) {
      const calon = []; for (let i = a; i < iSoal; i++) if (hasil[i].jenis === "paragraf" && PERINTAH.test(hasil[i].teks)) calon.push(i);
      if (calon.length === n - 1) {
        calon.forEach((i, k) => { hasil[i] = { ...hasil[i], jenis: "soal", label: k + 1 + "." }; });
        for (let i = calon[0] + 1; i < iSoal; i++) if (hasil[i].jenis === "paragraf") hasil[i] = { ...hasil[i], jenis: "lanjut" };
      }
    }
    a = b;
  }
  // arah soal ditentukan oleh AWAL soalnya; terjemahan Latin dalam kurung di depan soal Arab dipindah ke akhir
  hasil.forEach((x, i) => { if (x.jenis === "soal" || x.jenis === "lanjut") hasil[i] = { ...x, ..._swArahSoal(x.teks) }; });
  // baris ke-2 "judul" hanya bila pendek (mis. nama kitab + sub judul); selain itu paragraf petunjuk
  return hasil.map((x, i) => (x.jenis === "judul" && i > 1 ? { ...x, jenis: "paragraf" } : x));
}
// "(Di tangan petani ada selang air) بِيَدِ الفَلَّاحِ ..." → soal Arab: "بِيَدِ الفَلَّاحِ ... (Di tangan petani ada selang air)"
// "Arti dari كَلِمَةٌ طَيِّبَةٌ adalah ..." → tetap soal Latin (kiri ke kanan) karena diawali tulisan Latin
function _swArahSoal(teks) {
  let t = String(teks || "");
  const m = t.match(/^\(([^()]*[A-Za-z][^()]*)\)\s*(?:[,:;]|\.(?![.…]))?\s*(?=[^A-Za-z]*[ء-يٱ-ۓ])(\S.*)$/);
  if (m && !_SW_AR_HURUF.test(m[1])) t = m[2].trim() + " (" + m[1].trim() + ")";
  const inti = t.replace(/\([^()]*\)/g, (p) => (_SW_AR_HURUF.test(p) ? p : " "));
  const pertama = (inti.match(/[A-Za-zÀ-ɏ]|[ء-يٱ-ۓ]/) || [""])[0];
  const ar = _SW_AR_HURUF.test(pertama) && _swArab(inti);
  if (ar) {
    // titik isian di AWAL soal Arab (guru mengetik di paragraf kiri-ke-kanan, jadi titiknya tampak di ujung kiri)
    // → pindah ke akhir kalimat Arab, sebelum terjemahan dalam kurung: "مَا ذَلِكَ؟ ذَلِكَ ... (Perahu)"
    const d = t.match(/^([.…·]{2,}|…)\s*(?=\S)/);
    const kurungAkhir = (s) => { const p = s.match(/\s*(\([^()]*\))\s*$/); return p && !_SW_AR_HURUF.test(p[1]) ? p : null; };
    if (d) {
      let isi = t.slice(d[0].length).trim(), ekor = "";
      const p = kurungAkhir(isi); if (p) { ekor = " " + p[1]; isi = isi.slice(0, isi.length - p[0].length).trim(); }
      t = isi + " " + (d[1].length >= 6 ? d[1] : "...") + ekor;
    }
    // titik isian SESUDAH terjemahan: "هَذَا (Ini guru)........" → "هَذَا ........ (Ini guru)"
    const e = t.match(/^(.*\S)\s*(\([^()]*\))\s*([.…]{2,})\s*$/);
    if (e && !_SW_AR_HURUF.test(e[2])) t = e[1] + " " + e[3] + " " + e[2];
  }
  return { teks: t, ar };
}
// Dugaan salah ketik yang TIDAK diperbaiki otomatis (perlu dipastikan guru), mis. kata Arab diawali harakat
// tanpa huruf ("ِي الحَدِيْقَةِ" → kemungkinan "فِي"; "َيْنَ" → kemungkinan "أَيْنَ")
function _swCekKetik(urai) {
  const hasil = []; let no = 0, bagian = "";
  (urai || []).forEach((x) => {
    if (x.jenis === "bagian") { no = 0; bagian = x.huruf ? `Bagian ${x.huruf}, ` : ""; return; }
    if (x.jenis === "soal") no++;
    const tempat = no ? `${bagian}soal ${no}` : "teks pembuka";
    const re = /(?:^|[\s(«"“])([ً-ْٰ]+[^\s.…،؟!:)»"”]*)/g; let m;
    while ((m = re.exec(String(x.teks || "")))) hasil.push(`${tempat}${x.jenis === "butir" ? ` (pilihan ${x.label.replace(".", "")})` : ""}: kata «${m[1]}» diawali harakat tanpa huruf, mungkin huruf depannya terhapus`);
  });
  return hasil;
}
// Judul bagian soal: "A. Pilihan Ganda", "II. Essay", "Isian Singkat", "أَوَّلًا: ..." dsb.
const _SW_TANPA_HARAKAT = (t) => String(t).replace(/[\u064B-\u065F\u0670\u0640]/g, "");
function _swBagian(s) {
  const m = s.match(/^(?:([A-E]|I{1,3}|IV|V)\s*[.)]\s*)?(soal pilihan ganda|pilihan ganda|soal essa?y|essa?y|soal esai|esai|soal uraian|uraian|soal isian|isian( singkat)?|menjodohkan|benar[ -]salah)\b(.*)$/i);
  if (m) {
    const nama = m[2].toLowerCase(), tipe = /pilihan|benar/.test(nama) ? "pg" : "esai";
    return { jenis: "bagian", tipe, huruf: m[1] || "", teks: (m[2] + (m[4] || "")).trim().replace(/[:：]\s*$/, ""), ar: false };
  }
  // "I. Pilihlah jawaban yang benar !", "II. Jawablah pertanyaan berikut", "B. Isilah titik-titik …"
  const p = s.match(/^(I{1,3}|IV|VI{0,3}|[A-E])\s*[.)]\s*((pilihlah|berilah tanda|beri tanda|silanglah|jawablah|isilah|jodohkanlah|jodohkan|lengkapilah|tulislah|uraikanlah|jelaskanlah)\b.*)$/i);
  if (p) return { jenis: "bagian", tipe: /pilih|tanda|silang/i.test(p[3]) ? "pg" : "esai", huruf: p[1], teks: p[2].trim(), ar: false, petunjukSendiri: true };
  const a = _SW_TANPA_HARAKAT(s);
  if (/^(اولا|أولا|ثانيا|ثالثا|رابعا|خامسا)\s*[:：.]/.test(a)) return { jenis: "bagian", tipe: /اختر|الاختيار|متعدد/.test(a) ? "pg" : "", huruf: "", teks: s, ar: true };
  return null;
}
const _rapiAngkaSw = (s) => Number(String(s).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660));
const _swArab = (t) => { const a = (String(t).match(new RegExp(_SW_AR_HURUF.source, "g")) || []).length, l = (String(t).match(/[A-Za-z]/g) || []).length; return a > 0 && a >= l; };

// ── Penulis XML Word ──
function _swRuns(teks, o) {
  if (window.RUMUS) teks = RUMUS.teksSemua(teks); // rumus \( … \) → tulisan biasa (3/4, x²)
  const huruf = [...String(teks)], dasar = o.ar ? "a" : "l";
  const jenis = huruf.map((ch) => (_SW_AR.test(ch) ? "a" : /[A-Za-zÀ-ɏ]/.test(ch) ? "l" : null));
  // netral (spasi, tanda baca, angka): ikut tulisan di kiri-kanannya bila sama; di perbatasan Arab–Latin ikut arah paragraf
  for (let i = 0; i < jenis.length; i++) {
    if (jenis[i]) continue;
    let k = i; while (k < jenis.length && !jenis[k]) k++;
    // aturan arah teks Unicode (N1/N2): awal & akhir paragraf dianggap searah paragraf
    const kiri = i > 0 ? jenis[i - 1] : dasar, kanan = k < jenis.length ? jenis[k] : dasar;
    const t = kiri === kanan ? kiri : dasar;
    for (let j = i; j < k; j++) jenis[j] = t;
    i = k - 1;
  }
  const seg = [];
  huruf.forEach((ch, i) => { const t = jenis[i]; if (!seg.length || seg[seg.length - 1].t !== t) seg.push({ t, s: "" }); seg[seg.length - 1].s += ch; });
  const sz = o.sz || 24, szAr = o.szAr || 32;
  return seg.map((x) => {
    const rPr = `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Traditional Arabic"/>${o.tebal ? "<w:b/><w:bCs/>" : ""}${o.miring ? "<w:i/>" : ""}<w:sz w:val="${sz}"/><w:szCs w:val="${szAr}"/>${x.t === "a" ? "<w:rtl/>" : ""}</w:rPr>`;
    return x.s.split("\t").map((p, i) => (i ? `<w:r>${rPr}<w:tab/></w:r>` : "") + (p ? `<w:r>${rPr}<w:t xml:space="preserve">${_swEsc(p)}</w:t></w:r>` : "")).join("");
  }).join("");
}
function _swPara(teks, o = {}) {
  const ar = !!o.ar;
  // indentasi SELALU ditulis lengkap: kop tertentu punya bawaan "menggantung 1,3 cm" (docDefaults) yang membuat
  // baris pertama paragraf terdorong keluar halaman bila hanging tidak disetel ulang
  const ind = `<w:ind w:left="${o.kiri || 0}" w:right="0" w:hanging="${o.gantung || 0}"/>`;
  // di paragraf kanan-ke-kiri Word membaca jc "left/right" sebagai awal/akhir baris → dibalik agar "right" = benar-benar kanan
  const rata = o.rata || "both", jc = ar && rata === "right" ? "left" : ar && rata === "left" ? "right" : rata;
  const pPr = `<w:pPr>${o.simpan ? "<w:keepNext/>" : ""}${ar ? "<w:bidi/>" : `<w:bidi w:val="0"/>`}<w:spacing w:before="${o.sebelum || 0}" w:after="${o.sesudah ?? 100}" w:line="${o.spasi || (ar ? 300 : 360)}" w:lineRule="auto"/>${ind}<w:jc w:val="${jc}"/></w:pPr>`;
  // label huruf Latin ("A.", "b.") tetap ditulis kiri-ke-kanan walau paragrafnya Arab → tampil "A." bukan ".A"
  const labelAr = o.label && /^[A-Za-z]/.test(o.label) ? false : ar;
  return `<w:p>${pPr}${o.label ? _swRuns(o.label + "\t", { ...o, ar: labelAr, tebal: o.tebalLabel ?? o.tebal }) : ""}${_swRuns(teks, o)}</w:p>`;
}
// Hemat kertas: spasi rapat, pilihan jawaban berjajar dalam tabel tanpa garis (contoh rapi dari admin).
const _SW_PETUNJUK = { pg: "Pilihlah salah satu jawaban yang paling tepat!", esai: "Jawablah pertanyaan di bawah ini dengan tepat!" };
// label pilihan: soal Arab memakai huruf hijaiyah أ ب ج د هـ, selain itu A B C D E (salah ketik "AA." → "A.")
const _swLabelOpsi = (label, ar) => { const i = _swUrutOpsi(label); return i === 99 ? label : (ar ? _SW_URUT_AR[i] : "ABCDE"[i]) + "."; };
// panjang tampilan: harakat tidak memakan tempat
const _swPanjang = (t) => _SW_TANPA_HARAKAT(t).length;
function _swTabelPilihan(xs, lebar, ar) {
  const n = xs.length, panjang = Math.max(...xs.map((x) => _swPanjang(x.teks)));
  // pendek → semua berjajar satu baris; bila tidak muat 3 kolom, lalu 2 kolom; panjang → satu per baris (bukan tabel)
  // perkiraan lebar huruf (twip): Latin 12 pt ±100, Arab 16 pt ±150 (huruf Arab lebih lebar)
  const NOMOR = 567, lebarHuruf = ar || xs.some((x) => _swArab(x.teks)) ? 150 : 100;
  const muat = (k) => Math.floor((lebar - NOMOR) / k) - 397 - 120 >= panjang * lebarHuruf;
  const kol = n <= 5 && muat(n) ? n : n >= 5 && muat(3) ? 3 : muat(2) ? 2 : 1;
  if (kol === 1) return null;
  // huruf A/أ tepat di bawah awal teks soal (1 cm dari tepi; dikurangi margin sel)
  const w = Math.floor((lebar - NOMOR) / kol);
  const sel = (x) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${x ? _swPara(x.teks, { ar, label: x.label, kiri: 397, gantung: 397, sesudah: 20, spasi: 264, rata: ar ? "right" : "left" }) : "<w:p/>"}</w:tc>`;
  let baris = "";
  for (let i = 0; i < n; i += kol) baris += `<w:tr><w:trPr><w:cantSplit/></w:trPr>${Array.from({ length: kol }, (_, k) => sel(xs[i + k])).join("")}</w:tr>`;
  const tanpaGaris = ["top", "left", "bottom", "right", "insideH", "insideV"].map((s) => `<w:${s} w:val="nil"/>`).join("");
  return `<w:tbl><w:tblPr>${ar ? "<w:bidiVisual/>" : ""}<w:tblW w:w="${w * kol}" w:type="dxa"/><w:tblInd w:w="${NOMOR - 40}" w:type="dxa"/><w:tblBorders>${tanpaGaris}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="40" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${Array.from({ length: kol }, () => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${baris}</w:tbl>`;
}
function _swParagrafSoal(urai, lebar = 10000) {
  const NOMOR = 567; // 1 cm
  // jumlah soal per bagian & huruf A, B, ... bila guru tidak menulisnya
  let hurufKe = 0;
  urai.forEach((x, i) => {
    if (x.jenis !== "bagian") return;
    let n = 0; for (let k = i + 1; k < urai.length && urai[k].jenis !== "bagian"; k++) if (urai[k].jenis === "soal") n++;
    x.jumlah = n;
    if (!x.ar) x.huruf = x.huruf || "ABCDE"[hurufKe] || "";
    hurufKe++;
  });
  let tipe = "", noKe = 0, arSoal = false;
  const keluar = [];
  // nomor soal selalu urut 1, 2, 3, … per bagian; soal kanan-ke-kiri WAJIB angka Arab ١، ٢، ٣
  const nomor = (ar, n) => (ar ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n)) + ".";
  for (let i = 0; i < urai.length; i++) {
    const x = urai[i], ar = typeof x.ar === "boolean" && (x.jenis === "soal" || x.jenis === "lanjut") ? x.ar : _swArab(x.teks);
    if (x.jenis === "bagian") {
      tipe = x.tipe; noKe = 0;
      const jml = !x.ar && x.jumlah && !/\(\s*\d+\s*soal\s*\)/i.test(x.teks) ? ` (${x.jumlah} Soal)` : "";
      const judul = x.ar || x.petunjukSendiri ? x.teks : x.teks.replace(/\b\w/g, (c) => c.toUpperCase()) + jml;
      keluar.push(_swPara(judul, { ar: x.ar, label: x.huruf ? x.huruf + "." : "", kiri: x.huruf ? NOMOR : 0, gantung: x.huruf ? NOMOR : 0, tebal: true, sebelum: keluar.length ? 160 : 0, sesudah: 20, spasi: 276, rata: x.ar ? "right" : "left", simpan: true }));
      if (!x.ar && x.tipe && !x.petunjukSendiri && urai[i + 1]?.jenis !== "petunjuk") keluar.push(_swPara(_SW_PETUNJUK[x.tipe], { kiri: NOMOR, sesudah: 60, spasi: 276, rata: "left", miring: true, simpan: true }));
      continue;
    }
    if (x.jenis === "petunjuk") { keluar.push(_swPara(x.teks, { ar, kiri: ar ? 0 : NOMOR, sesudah: 60, spasi: 276, rata: ar ? "right" : "left", miring: !ar, simpan: true })); continue; }
    if (x.jenis === "judul") { keluar.push(_swPara(x.teks, { ar, rata: "center", tebal: true, sz: 28, szAr: 40, sesudah: i === urai.length - 1 || urai[i + 1]?.jenis !== "judul" ? 160 : 20, spasi: ar ? 264 : 276 })); continue; }
    if (x.jenis === "soal") { noKe++; arSoal = ar; keluar.push(_swPara(x.teks, { ar, label: nomor(ar, noKe), kiri: NOMOR, gantung: NOMOR, sebelum: 40, sesudah: 20, spasi: 276, simpan: urai[i + 1]?.jenis === "butir" })); continue; }
    if (x.jenis === "lanjut") { keluar.push(_swPara(x.teks, { ar, kiri: NOMOR, sesudah: 20, spasi: 276, simpan: urai[i + 1]?.jenis === "butir" })); continue; }
    if (x.jenis === "butir") {
      // pilihan berhuruf (a–e / أ–هـ) sesudah soal → berjajar dalam tabel (tidak di bagian esai/isian)
      const grup = []; let k = i;
      while (k < urai.length && urai[k].jenis === "butir" && /^([a-eA-E]|هـ|[أابجده])\.$/.test(urai[k].label || "")) grup.push(urai[k++]);
      if (tipe !== "esai" && grup.length >= 2 && urai[k]?.jenis !== "lanjutButir") {
        // soal Arab + pilihan berbahasa Arab → kanan-ke-kiri, huruf hijaiyah أ ب ج د هـ, أ di paling kanan (di bawah awal soal)
        const labelAr = grup.every((z) => !/^[A-Za-z]/.test(z.label));
        const grupAr = (arSoal || labelAr) && grup.filter((z) => _swArab(z.teks)).length * 2 > grup.length;
        const rapi = grup.map((z) => ({ ...z, label: _swLabelOpsi(z.label, grupAr) }));
        const tbl = _swTabelPilihan(rapi, lebar, grupAr);
        if (tbl) { keluar.push(tbl); i = k - 1; continue; }
        // terlalu panjang untuk berjajar → satu per baris, huruf tetap lurus di bawah awal soal
        rapi.forEach((z) => keluar.push(_swPara(z.teks, { ar: grupAr, label: z.label, kiri: NOMOR + 397, gantung: 397, sesudah: 0, spasi: 264, rata: grupAr ? "right" : "both" })));
        i = k - 1; continue;
      }
      keluar.push(_swPara(x.teks, { ar, label: x.label, kiri: NOMOR + 397, gantung: 397, sesudah: 0, spasi: 264 }));
      continue;
    }
    if (x.jenis === "lanjutButir") { keluar.push(_swPara(x.teks, { ar, kiri: NOMOR + 397, sesudah: 0, spasi: 264 })); continue; }
    keluar.push(_swPara(x.teks, { ar, sesudah: 60, spasi: 276 }));
  }
  return keluar.join("");
}

// ── Rakit dokumen dari kop ──
function _swBuangKosongAkhir(isi) {
  for (let n = 0; n < 200; n++) {
    const i = Math.max(isi.lastIndexOf("<w:p "), isi.lastIndexOf("<w:p>"));
    if (i < 0) break;
    const p = isi.slice(i);
    if (!/<\/w:p>\s*$/.test(p) || (p.match(/<\/w:p>/g) || []).length !== 1) break;
    const adaTeks = /<w:t[^>]*>[^<]*\S[^<]*<\/w:t>/.test(p);
    if (adaTeks || /<w:drawing|<mc:AlternateContent|<w:pict|<w:object|<w:sectPr/.test(p)) break;
    isi = isi.slice(0, i);
  }
  return isi;
}
function _swSisipSetelah(xml, label, nilai, rPrAr) {
  const i = xml.indexOf(">" + label);
  if (i < 0 || !nilai) return xml;
  const re = /:\s*<\/w:t><\/w:r>/g; re.lastIndex = i;
  const m = re.exec(xml);
  if (!m || m.index - i > 2500) return xml;
  const pos = m.index + m[0].length;
  let sisa = xml.slice(pos);
  // kurangi tab sesudahnya supaya baris tidak meluber
  sisa = sisa.replace(/^(<w:r(?:\s[^>]*)?>(?:<w:rPr>[\s\S]*?<\/w:rPr>)?)((?:<w:tab\/>){4,})/, (a, b, tabs) => b + tabs.slice(0, tabs.length - "<w:tab/>".length * 2));
  return xml.slice(0, pos) + `<w:r>${rPrAr}<w:t xml:space="preserve"> ${_swEsc(nilai)}</w:t></w:r>` + sisa;
}
// Ganti isi satu paragraf identitas: [label1 isi1] TAB [label2 isi2]; gambar (garis) di paragraf itu tetap
function _swBarisIdentitas(xml, penanda, kanan, kiri) {
  const i = xml.indexOf(">" + penanda); if (i < 0) return xml;
  const a = Math.max(xml.lastIndexOf("<w:p ", i), xml.lastIndexOf("<w:p>", i)), b = xml.indexOf("</w:p>", i);
  if (a < 0 || b < 0) return xml;
  const p = xml.slice(a, b + 6);
  if (/<w:txbxContent/.test(p)) return xml;
  const buka = p.match(/^<w:p(?:\s[^>]*)?>/)[0];
  let pPr = (p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || ["<w:pPr><w:bidi/></w:pPr>"])[0].replace(/<w:tabs>[\s\S]*?<\/w:tabs>/, "");
  const tabs = `<w:tabs><w:tab w:val="left" w:pos="${_SW_TAB_IDENTITAS}"/></w:tabs>`;
  pPr = /<w:bidi[\s/>]/.test(pPr) ? pPr.replace(/<w:bidi(?=[\s/>])/, tabs + "<w:bidi") : pPr.replace("<w:pPr>", "<w:pPr>" + tabs + "<w:bidi/>");
  const gambar = (p.match(/<w:r(?:\s[^>]*)?>(?:(?!<\/w:r>)[\s\S])*?<mc:AlternateContent[\s\S]*?<\/mc:AlternateContent>\s*<\/w:r>/g) || []).join("");
  const rPr = (tebal, sz) => `<w:rPr><w:rFonts w:ascii="Traditional Arabic" w:hAnsi="Traditional Arabic" w:eastAsia="Traditional Arabic" w:cs="Traditional Arabic"/>${tebal ? "<w:b/><w:bCs/>" : ""}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:rtl/></w:rPr>`;
  const r = (t, tebal) => `<w:r>${rPr(tebal, tebal ? 34 : 30)}<w:t xml:space="preserve">${_swEsc(t)}</w:t></w:r>`;
  const isi = (x) => r(x[0] + " ", true) + (x[1] ? r(x[1], false) : "");
  const baru = buka + pPr + isi(kanan) + `<w:r>${rPr(false, 30)}<w:tab/></w:r>` + isi(kiri) + gambar + "</w:p>";
  return xml.slice(0, a) + baru + xml.slice(b + 6);
}
const _SW_TAB_IDENTITAS = 6071; // ± setengah lebar kertas: kolom kedua (المادة / التاريخ) selalu sejajar
function _swIsiKop(xml, info) {
  if (info.kat === "diniyyah") {
    xml = _swBarisIdentitas(xml, "المادة", ["الإسم :", ""], ["المادة :", info.mapel]);
    xml = _swBarisIdentitas(xml, "التاريخ", ["الفصل :", _swAngkaArab(info.kelas)], ["التاريخ :", info.tanggalAr]);
    return xml;
  }
  // Umum: tabel identitas → ": " ke-2 Mapel, ke-3 Kelas, ke-4 Hari/Tanggal, ke-5 Waktu
  const t0 = xml.indexOf("<w:tbl>"), t1 = xml.indexOf("</w:tbl>", t0);
  if (t0 < 0 || t1 < 0) return xml;
  let k = -1;
  const isi = [null, info.mapel, info.kelasTeks, info.hariTanggal, info.waktu];
  const tabel = xml.slice(t0, t1).replace(/(<w:t(?:\s[^>]*)?>):\s*(<\/w:t>)/g, (a, b, c) => { k++; return isi[k] ? `${b.includes("xml:space") ? b : b.replace("<w:t", '<w:t xml:space="preserve"')}: ${_swEsc(isi[k])}${c}` : a; });
  return xml.slice(0, t0) + tabel + xml.slice(t1);
}
function _swTeksKop(xml) {
  const batas = Math.min(...[xml.indexOf("<w:tbl>"), xml.indexOf(">الإسم")].filter((x) => x > 0).concat([xml.length]));
  return [...xml.slice(0, batas).matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) => [...m[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((x) => x[1]).join("").trim()).filter(Boolean)
    .map((s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
}
async function _swBuatDocx(o) {
  await _swMuatJSZip();
  const kop = await _swCariKop(o.kat, o.uts, o.sem, o.paket);
  let zip, xml;
  if (kop) {
    const r = await fetch(kop.url, { cache: "force-cache" });
    if (!r.ok) throw new Error("Kop soal tidak bisa diunduh (" + r.status + ")");
    zip = await JSZip.loadAsync(await r.arrayBuffer());
    xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("Berkas kop bukan Word (.docx) yang valid");
  } else throw new Error("Kop soal untuk kategori ini belum ada. Admin bisa mengunggahnya di menu Kop Soal.");
  const iSect = xml.lastIndexOf("<w:sectPr"), iBody = xml.lastIndexOf("</w:body>");
  if (iSect < 0 || iBody < 0) throw new Error("Susunan berkas kop tidak dikenali");
  const kepala = _swBuangKosongAkhir(xml.slice(0, iSect));
  const urai = _swUrai(o.teks);
  // margin hemat kertas (atas 1,25 cm · kiri-kanan 1,27 cm · bawah 1 cm), sama dengan contoh yang dirapikan admin
  const sect = xml.slice(iSect).replace(/<w:pgMar [^>]*\/>/, (m) => m.replace(/w:top="\d+"/, 'w:top="709"').replace(/w:right="\d+"/, 'w:right="720"').replace(/w:bottom="\d+"/, 'w:bottom="567"').replace(/w:left="\d+"/, 'w:left="720"'));
  const lebarKertas = +((sect.match(/<w:pgSz [^>]*w:w="(\d+)"/) || [])[1] || 12189);
  const badan = `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>` + _swParagrafSoal(urai, lebarKertas - 1440 - 60);
  let baru = _swIsiKop(kepala, o.info) + badan + sect;
  zip.file("word/document.xml", baru);
  const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", compression: "DEFLATE" });
  return { blob, kop, urai, teksKop: _swTeksKop(xml) };
}

// ── Info ujian dari Jadwal Ujian ──
function _swInfoUjian(j, mapelId, kelasId, urai) {
  const slot = Object.entries(j.slot || {}).filter(([k, s]) => (_juKode(s) === mapelId || (!_uaSub(mapelId) && s?.m === mapelId)) && k.split("|")[2] === kelasId && j.hari.includes(k.split("|")[0])).sort((a, b) => a[0].localeCompare(b[0]))[0];
  let hariTanggal = "", waktu = "", tanggalAr = "";
  if (slot) {
    const [t, sid] = slot[0].split("|"), s = _juSesiPada(j, t, j.sesi.find((x) => x.id === sid));
    const HR = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"], dd = _juTgl(t); hariTanggal = `${HR[dd.getDay()]}, ${String(dd.getDate()).padStart(2, "0")}/${String(dd.getMonth() + 1).padStart(2, "0")}/${dd.getFullYear()}`;
    const d = _juTgl(t); tanggalAr = _swAngkaArab(`${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`);
    if (s) { const mnt = (x) => { const [h, m] = String(x).split(/[.:]/).map(Number); return h * 60 + (m || 0); }; const dur = mnt(s.selesai) - mnt(s.mulai); waktu = dur > 0 ? `${dur} menit` : `${s.mulai}–${s.selesai}`; }
  }
  const judulAr = (urai || []).find((x) => x.jenis === "judul" && _swArab(x.teks));
  const kelas = _swAngkaKelas(kelasId) || _juAngkaKelas(kelasId);
  return { kat: _swKategori(mapelId), mapel: _juNamaMapel(mapelId), mapelAr: judulAr ? judulAr.teks : "", kelas, kelasTeks: `${kelas} (Paket ${_swPaket(kelasId).toUpperCase()})`, hariTanggal, waktu, tanggalAr };
}

// ── Jendela "Tempel teks soal → Word" ──
function _swBoleh(j, mapelId, kelasId) {
  return _uaBolehAtur() || (JU.ajar || []).some((a) => a.mapel_id === _uaBase(mapelId) && a.kelas_id === kelasId && a.guru_id === STATE.guruId);
}
function _swDaftarMapel(j, kelasId) {
  return _uaDaftarWajib(j).filter((x) => x.kelasId === kelasId && _swBoleh(j, x.mapelId, kelasId)).sort((a, b) => _juNamaMapel(a.mapelId).localeCompare(_juNamaMapel(b.mapelId), "id"));
}
async function uaBuatWord(jadwalId, mapelId, kelasId) {
  const j = JU.daftar.find((x) => x.id === jadwalId); if (!j) return;
  if (!UA.jadwal || UA.jadwal.id !== j.id) {
    setGlobalLoading(true, "Memuat…");
    try { await Promise.all([_uaMuatBank(), _kvAmbil("ujian:soal:" + j.id, {}).then((d) => { UA.data = d || {}; })]); UA.jadwal = j; }
    catch (e) { toast("Gagal memuat: " + (e.message || e), "err"); return; }
    finally { setGlobalLoading(false); }
  }
  const kelasBoleh = j.kelas.filter((k) => _swDaftarMapel(j, k).length).sort((a, b) => _swAngkaKelas(a) - _swAngkaKelas(b));
  if (!kelasBoleh.length) { toast("Antum tidak punya mapel yang wajib mengumpulkan soal di ujian ini", "info"); return; }
  SW.jadwalId = j.id;
  kelasId = kelasBoleh.includes(kelasId) ? kelasId : kelasBoleh[0];
  const e = _uaEsc;
  openModal(`<div class="sw-modal"><h3>📝 Tempel Teks Soal → Word Berkop</h3>
    <div class="sw-ket">Pilih kelas & mapel, lalu tempel (copas) teks soalnya. Kop soal ${e(j.jenis === "uts" ? "UTS" : "PAS")} semester ini, paket, dan kategori mapel terpilih otomatis.</div>
    <div class="sw-pilih">
      <label class="field"><span class="form-label">Kelas</span><select id="sw-kelas" class="input" onchange="_swGantiKelas()">${kelasBoleh.map((k) => `<option value="${k}" ${k === kelasId ? "selected" : ""}>Kelas ${e(_juAngkaKelas(k))}</option>`).join("")}</select></label>
      <label class="field"><span class="form-label">Mapel</span><select id="sw-mapel" class="input" onchange="_swSegarkanInfo()"></select></label>
    </div>
    <div class="sw-chip" id="sw-info"></div>
    <div id="sw-kunci-bar"></div>
    <textarea id="sw-teks" class="input sw-teks" dir="auto" rows="9" spellcheck="true" lang="id" placeholder="Tempel teks soal di sini, contoh:&#10;Judul / nama kitab&#10;1. Soal pertama …&#10;2. Soal kedua …&#10;   a. pilihan …&#10;- butir …" oninput="_swPratinjau()"></textarea>
    <div class="sw-prat-h"><b>Pratinjau Susunan</b><small id="sw-hitung"></small></div>
    <div class="sw-prat" id="sw-prat"><div class="sw-kosong">Belum ada teks.</div></div>
    <div class="sw-aksi">
      <button class="btn btn-outline" onclick="swProses('unduh')" title="Hanya mengunduh file Word">⬇️ Unduh Word</button>
      <button class="btn btn-outline" onclick="swProses('cetak')" title="Buka tampilan cetak">🖨️ Cetak</button>
      <button class="btn btn-accent" id="sw-kumpul" onclick="swProses('kumpul')">📤 Buat Word & Kumpulkan</button>
    </div>
    <div class="sw-kaki">Tulisan: Times New Roman 12 pt, spasi 1,5, rata kiri-kanan · Arab: Traditional Arabic 16 pt, kanan ke kiri · nomor soal menggantung.</div></div>`);
  if (typeof rapiPasang === "function") rapiPasang(qs("sw-teks"));
  _swGantiKelas(mapelId);
}
function _swGantiKelas(mapelPilih) {
  const j = JU.daftar.find((x) => x.id === SW.jadwalId), kelasId = qs("sw-kelas").value;
  const daftar = _swDaftarMapel(j, kelasId);
  const pilih = daftar.some((x) => x.mapelId === mapelPilih) ? mapelPilih : qs("sw-mapel").value && daftar.some((x) => x.mapelId === qs("sw-mapel").value) ? qs("sw-mapel").value : daftar[0]?.mapelId;
  qs("sw-mapel").innerHTML = daftar.map((x) => `<option value="${_uaEsc(x.mapelId)}" ${x.mapelId === pilih ? "selected" : ""}>${_uaEsc(_juNamaMapel(x.mapelId))}</option>`).join("");
  _swSegarkanInfo();
}
const _swKunciDraf = () => `sw:draf:${SW.jadwalId}:${qs("sw-mapel")?.value}|${qs("sw-kelas")?.value}`;
async function _swSegarkanInfo() {
  const j = JU.daftar.find((x) => x.id === SW.jadwalId), kelasId = qs("sw-kelas").value, mapelId = qs("sw-mapel").value;
  if (!mapelId) return;
  const kat = _swKatAktif(mapelId), paket = _swPaket(kelasId), uts = _swJenisUts(j), sem = _swSemester(j);
  const d = UA.data[_uaKunci(mapelId, kelasId)] || {};
  // isi teks: draf yang belum dikirim → teks yang pernah dikumpulkan
  let draf = ""; try { draf = localStorage.getItem(_swKunciDraf()) || ""; } catch (e) {}
  const ta = qs("sw-teks");
  const gantiPilihan = ta && ta.dataset.dari !== mapelId + kelasId;
  // sudah terkumpul → tampil MODE BACA (teks terkunci); hanya pengumpul & admin yang bisa membuka kunci
  if (gantiPilihan) SW.bukaKunci = false;
  const terkunci = !!d.file_url && !SW.bukaKunci;
  if (ta && (gantiPilihan || !ta.value.trim())) { ta.value = terkunci ? d.teks || "" : draf || d.teks || ""; ta.dataset.dari = mapelId + kelasId; }
  _swAturKunci(d, terkunci);
  qs("sw-info").innerHTML = `<span>🏫 Paket ${paket.toUpperCase()} <small>(${paket === "b" ? "setara SMP" : "setara SMA"})</small></span><span class="sw-kunci" title="Mengikuti kategori di Data Mapel (tidak bisa diganti di sini)">🔒 ${kat === "diniyyah" ? "🕌 Diniyyah" : "📘 Umum"}</span><span>📋 ${uts ? "UTS" : "PAS"} · Semester ${sem === "ganjil" ? "Ganjil" : "Genap"}</span><span id="sw-kop-ket">⏳ Memeriksa Kop…</span>${d.file_url ? `<span class="ok">✅ Sudah Terkumpul${d.sumber === "tempel" ? " (Bisa Diperbarui)" : ""}</span>` : ""}`;
  _swPratinjau();
  const kop = await _swCariKop(kat, uts, sem, paket);
  const el = qs("sw-kop-ket"); if (!el) return;
  el.className = kop ? (kop.cadangan ? "awas" : "ok") : "bahaya";
  el.textContent = kop ? (kop.cadangan ? `⚠️ Kop UTS belum diunggah — dipakai kop ${_swLabelKop(kop.kode)}` : `🧾 Kop ${_swLabelKop(kop.kode)}`) : "❌ Kop belum ada — minta admin mengunggah di menu Kop Soal";
}
// Pengumpul soal (dicatat namanya) atau admin boleh mengubah soal yang sudah terkumpul
const _swBolehUbah = (d) => _uaBolehAtur() || !d.oleh || d.oleh === STATE.guruNama;
function _swAturKunci(d, terkunci) {
  const ta = qs("sw-teks"), bar = qs("sw-kunci-bar"), kumpul = qs("sw-kumpul"); if (!ta || !bar) return;
  ta.readOnly = terkunci; ta.classList.toggle("sw-terkunci", terkunci);
  if (kumpul) kumpul.style.display = terkunci ? "none" : "";
  const waktu = d.t ? new Date(d.t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
  bar.innerHTML = !d.file_url ? "" : terkunci
    ? `<div class="sw-baca"><div><b>🔒 Mode Baca</b><small>Soal ini sudah dikumpulkan${d.oleh ? " oleh " + _uaEsc(d.oleh) : ""}${waktu ? ", " + waktu : ""}. Teks tidak bisa diubah${d.teks ? "" : " (dikumpulkan sebagai berkas, bukan teks tempel)"}.</small></div>
      ${_swBolehUbah(d) ? `<button class="btn btn-sm btn-outline" onclick="swBukaKunci()">✏️ Buka Kunci Untuk Edit</button>` : `<small class="sw-baca-ket">Hanya pengumpul & admin yang bisa mengubah.</small>`}</div>`
    : `<div class="sw-baca edit"><div><b>✏️ Mode Edit</b><small>Perubahan baru tersimpan setelah menekan <b>Buat Word & Kumpulkan</b> — berkas lama diganti.</small></div><button class="btn btn-sm btn-ghost" onclick="swKunciLagi()">Batal</button></div>`;
}
function swBukaKunci() {
  const d = UA.data[_uaKunci(qs("sw-mapel").value, qs("sw-kelas").value)] || {};
  if (!_swBolehUbah(d)) { toast("Hanya pengumpul soal & admin yang bisa mengubah", "err"); return; }
  SW.bukaKunci = true; _swAturKunci(d, false); qs("sw-teks").focus();
}
function swKunciLagi() {
  const d = UA.data[_uaKunci(qs("sw-mapel").value, qs("sw-kelas").value)] || {};
  SW.bukaKunci = false; const ta = qs("sw-teks"); ta.value = d.teks || "";
  try { localStorage.removeItem(_swKunciDraf()); } catch (e) {}
  _swAturKunci(d, true); _swPratinjau();
}
function _swPratinjau() {
  const ta = qs("sw-teks"); if (!ta) return;
  if (!ta.readOnly) try { localStorage.setItem(_swKunciDraf(), ta.value); } catch (e) {}
  if (typeof rapiSegar === "function") rapiSegar(ta);
  const urai = _swUrai(ta.value), e = _uaEsc;
  const nSoal = urai.filter((x) => x.jenis === "soal").length;
  qs("sw-hitung").textContent = urai.length ? `${nSoal} soal bernomor · ${urai.filter((x) => x.jenis === "butir").length} pilihan/butir` : "";
  qs("sw-prat").innerHTML = urai.length ? urai.map((x) => {
    const ar = (typeof x.ar === "boolean" && (x.jenis === "soal" || x.jenis === "lanjut") ? x.ar : _swArab(x.teks)) ? ' dir="rtl" class="ar"' : "";
    return `<div class="sw-b ${x.jenis}"${ar}>${x.label ? `<i>${e(x.label)}</i>` : ""}<span>${e(x.teks)}</span></div>`;
  }).join("") + ((k) => (k.length ? `<div class="sw-awas">✍️ <b>Mohon dipastikan, mungkin salah ketik:</b><br>${k.map((t) => "• " + e(t)).join("<br>")}<br><small>Perbaiki di kotak teks bila memang salah. Bila sudah benar, abaikan pesan ini.</small></div>` : ""))(_swCekKetik(urai)) + (_swKatAktif(qs("sw-mapel")?.value) === "umum" && _swArab(ta.value) ? `<div class="sw-awas">💡 Teks soal berbahasa Arab, tetapi mapel ini tercatat <b>Umum</b> di Data Mapel sehingga memakai kop Umum. Bila seharusnya Diniyyah, minta admin mengubah kategorinya di menu <b>Data Mapel</b>.</div>` : "") + (nSoal ? "" : `<div class="sw-awas">⚠️ Belum ada soal bernomor. Awali tiap soal dengan nomor, mis. "1." atau "١."</div>`) : `<div class="sw-kosong">Belum ada teks.</div>`;
}
async function swProses(aksi) {
  const j = JU.daftar.find((x) => x.id === SW.jadwalId), kelasId = qs("sw-kelas").value, mapelId = qs("sw-mapel").value, teks = qs("sw-teks").value;
  if (!mapelId) { toast("Pilih mapel dulu", "err"); return; }
  if (!teks.trim()) { toast("Tempel teks soalnya dulu", "err"); qs("sw-teks").focus(); return; }
  if (aksi === "kumpul") {
    const d = UA.data[_uaKunci(mapelId, kelasId)] || {};
    if (d.file_url && (!SW.bukaKunci || !_swBolehUbah(d))) { toast("Soal ini sudah terkumpul. Buka kunci dulu untuk mengubah.", "err"); return; }
  }
  if (aksi !== "cetak" && typeof rapiPengingat === "function" && !rapiPengingat(qs("sw-teks"))) return;
  const urai = _swUrai(teks);
  if (!urai.some((x) => x.jenis === "soal") && !(await konfirmasiTema("Tidak ada soal bernomor (1., 2., …). Tetap buat?", { ikon: "⚠️", judul: "Periksa teks", teksYa: "Tetap buat" }))) return;
  const ketik = _swCekKetik(urai);
  if (ketik.length && aksi !== "cetak" && !(await konfirmasiTema("Ada yang mungkin salah ketik. Mohon dipastikan dulu sebelum dikirim:\n\n" + ketik.map((t) => "• " + _uaEsc(t)).join("\n") + "\n\nBila sudah benar, tekan Sudah Benar, Lanjutkan.", { ikon: "✍️", judul: "Periksa Ketikan", teksYa: "Sudah Benar, Lanjutkan", teksTidak: "Perbaiki Dulu" }))) { qs("sw-teks")?.focus(); return; }
  const info = _swInfoUjian(j, mapelId, kelasId, urai); info.kat = _swKatAktif(mapelId);
  const namaFile = `Soal ${j.jenis === "uts" ? "UTS" : "PAS"} ${_juNamaMapel(mapelId)} Kelas ${_juAngkaKelas(kelasId)}`.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + ".docx";
  if (aksi === "cetak") return _swCetak(j, mapelId, kelasId, urai, info);
  setGlobalLoading(true, "Membuat file Word…");
  try {
    const o = { kat: info.kat, uts: _swJenisUts(j), sem: _swSemester(j), paket: _swPaket(kelasId), teks, info };
    const hasil = await _swBuatDocx(o);
    SW.terakhir = { ...hasil, j, mapelId, kelasId, info };
    // salinan untuk perangkat ini
    const a = document.createElement("a"); a.href = URL.createObjectURL(hasil.blob); a.download = namaFile;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    if (aksi === "kumpul") {
      // Mengumpulkan berjalan di LATAR BELAKANG: jendela langsung tertutup, guru bisa lanjut bekerja.
      // (Unggah Word + simpan ke arsip bisa lama di internet HP yang lambat.)
      setGlobalLoading(false); closeModal();
      _swKumpulLatar({ jadwalId: j.id, kunci: _uaKunci(mapelId, kelasId), blob: hasil.blob, namaFile, teks, label: `${_juNamaMapel(mapelId)} Kelas ${_juAngkaKelas(kelasId)}`, draf: _swKunciDraf() });
    } else toast("⬇️ File Word terunduh" + (hasil.kop.cadangan ? " (memakai kop PAS karena kop UTS belum diunggah)" : ""), "ok");
  } catch (err) { console.error(err); toast("Gagal: " + (typeof _diagnosaErrorUploadFoto === "function" && /storage|bucket|upload/i.test(err.message) ? _diagnosaErrorUploadFoto(err.message) : err.message || err), "err"); }
  finally { setGlobalLoading(false); }
}
// ── Admin: buat ulang SEMUA Word hasil tempel teks dengan susunan terbaru (teks soal tidak diubah) ──
// Dipakai setelah pembaca teks diperbaiki (pilihan 2 per baris, "A.tanpa spasi", nomor soal Arab di tengah kalimat,
// campuran Arab–Latin). File lama tetap ada di arsip Drive; tautan di daftar diganti ke file baru.
async function swBuatUlangSemua() {
  const j = UA.jadwal; if (!j || !_uaBolehAtur()) return;
  const daftar = Object.entries(UA.data || {}).filter(([, d]) => d && d.sumber === "tempel" && d.teks && d.file_url);
  if (!daftar.length) { toast("Tidak ada soal hasil tempel teks di ujian ini", "info"); return; }
  if (!(await konfirmasiTema(`${daftar.length} file Word hasil tempel teks akan dibuat ulang dengan susunan terbaru: pilihan jawaban berjajar rapi dan urut A–D, teks Arab–Latin tidak terpisah, nomor soal Arab di tempatnya. Isi teks soal tidak berubah.`, { ikon: "🔁", judul: "Rapikan Ulang Word?", teksYa: "Ya, Rapikan" }))) return;
  let ok = 0; const gagal = [];
  setGlobalLoading(true, `Merapikan Word… 0/${daftar.length}`);
  try {
    for (const [kunci, d] of daftar) {
      const [mapelId, kelasId] = kunci.split("|");
      try {
        const urai = _swUrai(d.teks), info = _swInfoUjian(j, mapelId, kelasId, urai); info.kat = _swKatAktif(mapelId);
        const hasil = await _swBuatDocx({ kat: info.kat, uts: _swJenisUts(j), sem: _swSemester(j), paket: _swPaket(kelasId), teks: d.teks, info });
        const namaFile = d.nama_file || `Soal ${_juNamaMapel(mapelId)} Kelas ${_juAngkaKelas(kelasId)}.docx`;
        const bk = await uaSimpanBerkasSoal(new File([hasil.blob], namaFile, { type: hasil.blob.type }), j, `Soal ${_juNamaMapel(mapelId)} Kelas ${_juAngkaKelas(kelasId)} · dirapikan`);
        UA.data = await _kvGabung("ujian:soal:" + j.id, { [kunci]: { file_url: bk.url, drive_id: bk.drive_id || null, file_url_lama: d.file_url_lama || d.file_url, drive_id_lama: d.drive_id_lama || d.drive_id || null, dirapikan: new Date().toISOString(), dirapikanOleh: STATE.guruNama || "" } });
        ok++;
      } catch (e) { console.error(e); gagal.push(`${_juNamaMapel(mapelId)} Kelas ${_juAngkaKelas(kelasId)}`); }
      const lbl = document.getElementById("gl-label-text"); if (lbl) lbl.textContent = `Merapikan Word… ${ok + gagal.length}/${daftar.length}`;
    }
  } finally { setGlobalLoading(false); }
  _uaGambar();
  toast(gagal.length ? `${ok} Word dirapikan · ${gagal.length} gagal: ${gagal.join(", ")}` : `✅ ${ok} file Word sudah dirapikan ulang`, gagal.length ? "warn" : "ok");
}
// ── Kumpul di latar belakang: pita kecil di bawah layar (⏳ → ✓ / ⚠️ Coba Lagi) ──
const SW_ANTRI = new Map();
function _swPita() {
  let el = document.getElementById("sw-pita");
  if (!el) { el = document.createElement("div"); el.id = "sw-pita"; document.body.appendChild(el); }
  const isi = [...SW_ANTRI.values()];
  el.innerHTML = isi.map((x) => `<div class="sw-pita-i ${x.st}"><span class="sw-pita-ik">${x.st === "jalan" ? '<i class="sw-putar"></i>' : x.st === "ok" ? "✅" : "⚠️"}</span><span class="sw-pita-t"><b>${_uaEsc(x.label)}</b><small>${x.st === "jalan" ? (x.lama ? "Internet lambat — masih mengunggah, jangan tutup aplikasi…" : "Mengumpulkan ke arsip… boleh lanjut bekerja") : x.st === "ok" ? "Terkumpul di arsip ✓" : _uaEsc(x.galat || "Gagal mengumpulkan")}</small></span>${x.st === "gagal" ? `<button onclick="_swKumpulLatar(SW_ANTRI.get('${x.id}'))">Coba Lagi</button><button class="x" onclick="SW_ANTRI.delete('${x.id}');_swPita()">✕</button>` : ""}</div>`).join("");
  el.style.display = isi.length ? "" : "none";
}
async function _swKumpulLatar(t) {
  t.id = t.id || t.jadwalId + "|" + t.kunci; t.st = "jalan"; t.lama = false; t.galat = ""; SW_ANTRI.set(t.id, t); _swPita();
  const tLama = setTimeout(() => { t.lama = true; _swPita(); }, 12000);
  const batas = (p, ms, pesan) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(pesan)), ms))]);
  try {
    const t0 = performance.now();
    // unggah sekali saja — bila "Coba Lagi" setelah unggah berhasil, alamat lama dipakai
    if (!t.url) { const bk = await batas(uaSimpanBerkasSoal(new File([t.blob], t.namaFile, { type: t.blob.type }), JU.daftar.find((x) => x.id === t.jadwalId), "Soal " + t.label + " · " + (STATE.guruNama || "")), 120000, "Unggah terlalu lama (lebih dari 2 menit) — periksa internet lalu Coba Lagi"); t.url = bk.url; t.driveId = bk.drive_id || null; }
    const t1 = performance.now();
    UA.data = await batas(_kvGabung("ujian:soal:" + t.jadwalId, { [t.kunci]: { file_url: t.url, drive_id: t.driveId || null, nama_file: t.namaFile, oleh: STATE.guruNama || "", t: new Date().toISOString(), teks: t.teks, sumber: "tempel" } }), 90000, "Menyimpan ke arsip terlalu lama — Coba Lagi");
    console.info(`[Kumpul soal] unggah ${Math.round(t1 - t0)} ms · simpan arsip ${Math.round(performance.now() - t1)} ms`);
    if (typeof _SW_DASBOR !== "undefined") _SW_DASBOR.t = 0;
    try { localStorage.removeItem(t.draf); } catch (e) {}
    t.st = "ok"; t.blob = null; _swPita();
    toast(`📤 Soal ${t.label} terkumpul di arsip ✓`, "ok");
    if (UA.segarkan) UA.segarkan(); else if (qs("ju-wadah")?.querySelector(".ua-ringkas")) _uaGambar();
    setTimeout(() => { if (SW_ANTRI.get(t.id) === t && t.st === "ok") { SW_ANTRI.delete(t.id); _swPita(); } }, 4000);
  } catch (err) {
    console.error(err);
    t.st = "gagal"; t.galat = typeof _diagnosaErrorUploadFoto === "function" && /storage|bucket|upload/i.test(err.message || "") ? _diagnosaErrorUploadFoto(err.message) : err.message || String(err); _swPita();
    toast(`Soal ${t.label} belum terkumpul — tekan Coba Lagi di bawah layar`, "err");
  } finally { clearTimeout(tLama); }
}
// (peringatan bawaan browser "Leave site?" dihapus — pita di bawah layar sudah memberi tahu proses yang berjalan)
(function () {
  const st = document.createElement("style");
  st.textContent = `#sw-pita{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;display:flex;flex-direction:column;gap:6px;width:min(440px,calc(100vw - 24px));pointer-events:none}
  .sw-pita-i{pointer-events:auto;display:flex;align-items:center;gap:10px;background:#0f172a;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:swPitaMasuk .3s cubic-bezier(.3,1.3,.5,1)}
  .sw-pita-i.ok{background:#166534}.sw-pita-i.gagal{background:#991b1b}
  .sw-pita-ik{flex:none;width:22px;display:grid;place-items:center}.sw-pita-t{flex:1;min-width:0;display:flex;flex-direction:column}.sw-pita-t b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sw-pita-t small{font-size:11.5px;opacity:.85}
  .sw-pita-i button{flex:none;border:0;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:800;background:#fff;color:#991b1b;cursor:pointer}.sw-pita-i button.x{background:rgba(255,255,255,.15);color:#fff}
  .sw-putar{width:16px;height:16px;border-radius:50%;border:2.5px solid rgba(255,255,255,.25);border-top-color:#fff;animation:swPutar .7s linear infinite}
  @keyframes swPutar{to{transform:rotate(360deg)}}@keyframes swPitaMasuk{from{opacity:0;transform:translateY(16px)}}`;
  document.head.appendChild(st);
})();
// Cetak langsung dari peramban (tata letak sama: kop, identitas, soal)
async function _swCetak(j, mapelId, kelasId, urai, info) {
  const w = window.open("", "_blank");
  if (!w) { toast("Izinkan pop-up untuk mencetak", "err"); return; }
  let kopTeks = [];
  try {
    await _swMuatJSZip();
    const kop = await _swCariKop(info.kat, _swJenisUts(j), _swSemester(j), _swPaket(kelasId));
    if (kop) { const z = await JSZip.loadAsync(await (await fetch(kop.url, { cache: "force-cache" })).arrayBuffer()); kopTeks = _swTeksKop(await z.file("word/document.xml").async("string")); }
  } catch (e) { console.warn(e); }
  const p = STATE.pengaturan || {}, e = _uaEsc, logo = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "");
  if (!kopTeks.length) kopTeks = [j.jenis === "uts" ? "UJIAN TENGAH SEMESTER" : "ASESMEN SUMATIF", p.nama_lembaga_kop || "PKBM AL UMM BARABAI"];
  const isi = urai.map((x) => { const ar = typeof x.ar === "boolean" && (x.jenis === "soal" || x.jenis === "lanjut") ? x.ar : _swArab(x.teks); return `<div class="b ${x.jenis}" dir="${ar ? "rtl" : "ltr"}">${x.label ? `<i>${e(x.label)}</i>` : ""}<span>${e(x.teks)}</span></div>`; }).join("");
  const identitas = info.kat === "diniyyah"
    ? `<div class="idn ar" dir="rtl"><span>الإسم :</span><span>المادة : ${e(info.mapel)}</span><span>الفصل : ${e(_swAngkaArab(info.kelas))}</span><span>التاريخ : ${e(info.tanggalAr)}</span></div>`
    : `<table class="idn"><tr><td>Nama</td><td>:</td><td></td><td>Hari/Tanggal</td><td>: ${e(info.hariTanggal)}</td></tr><tr><td>Mata Pelajaran</td><td>:</td><td>${e(info.mapel)}</td><td>Waktu</td><td>: ${e(info.waktu)}</td></tr><tr><td>Kelas</td><td>:</td><td>${e(info.kelasTeks)}</td><td></td><td></td></tr></table>`;
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${e(_juNamaMapel(mapelId))} Kelas ${e(_juAngkaKelas(kelasId))}</title><style>
    @page{size:215mm 330mm;margin:12.5mm 12.7mm 10mm 12.7mm}body{font-family:"Times New Roman",serif;font-size:12pt;color:#000;margin:0}
    .kop{display:flex;align-items:center;gap:12px;border-bottom:3px double #000;padding-bottom:6px;margin-bottom:8px}.kop img{width:22mm;height:22mm;object-fit:contain}.kop div{flex:1;text-align:center;line-height:1.25}
    .kop p{margin:0}.kop p:nth-child(-n+2){font-weight:700;font-size:13pt}.kop p:nth-child(n+5){font-size:9pt}
    .idn{width:100%;border-collapse:collapse;margin:4px 0 12px}.idn td{padding:1px 4px}div.idn{display:grid;grid-template-columns:1fr 1fr;gap:2px 20px;font-size:16pt}
    .ar,[dir=rtl]{font-family:"Traditional Arabic","Amiri",serif;font-size:16pt}
    .b{display:flex;gap:8px;text-align:justify;line-height:1.5;margin:0 0 4px}.b i{font-style:normal;min-width:1cm}.b span{flex:1}
    .b.judul{justify-content:center;font-weight:700;font-size:14pt;margin-bottom:10px}.b.judul[dir=rtl]{font-size:20pt}
    .b.soal{margin-top:6px}.b.bagian{font-weight:700;margin-top:12px}.b.petunjuk{font-style:italic}.b.lanjut{padding-inline-start:1cm}.b.butir{padding-inline-start:1.5cm}.b.butir i{min-width:.5cm}.b.lanjutButir{padding-inline-start:2cm}
  </style></head><body><div class="kop">${logo ? `<img src="${e(logo)}">` : ""}<div>${kopTeks.map((t) => `<p>${e(t)}</p>`).join("")}</div></div>${identitas}${isi}
  <script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`);
  w.document.close();
}

// ── KARTU DASBOR: "Kumpulkan soal ujian" untuk semua guru, tampil sampai batas pengumpulan berakhir ──
// Guru melihat mapel-kelas miliknya yang belum/sudah terkumpul + tombol cepat Buat soal Word.
// Data dibaca sekali per 10 menit (hemat kuota).
const _SW_DASBOR = { t: 0, isi: null };
async function _swDataDasbor() {
  if (_SW_DASBOR.isi && Date.now() - _SW_DASBOR.t < 600000) return _SW_DASBOR.isi;
  if (!JU.ajar || !JU.ajar.length || !JU.daftar.length) await _juMuat();
  const hariIni = tanggalISO();
  const aktif = (JU.daftar || []).filter((j) => j.selesai >= hariIni && Object.keys(j.slot || {}).length);
  const hasil = [];
  if (aktif.length && !UA.bank) await _uaMuatBank();
  for (const j of aktif) {
    const data = (await _kvAmbil("ujian:soal:" + j.id, {}).catch(() => ({}))) || {};
    const batas = data._batas || (() => { const d = _juTgl(j.mulai); d.setDate(d.getDate() - 7); return _juIso(d); })();
    if (batas < hariIni) continue; // batas lewat → kartu hilang
    const simpan = UA.data, simpanJ = UA.jadwal; UA.data = data; UA.jadwal = j;
    const semua = _uaDaftarWajib(j).map((it) => ({ ...it, sudah: _uaStatus(j, it).length > 0 }));
    UA.data = simpan; UA.jadwal = simpanJ;
    hasil.push({ j, batas, semua });
  }
  _SW_DASBOR.isi = hasil; _SW_DASBOR.t = Date.now();
  return hasil;
}
async function _swKartuDasbor() {
  try {
    const page = qs("page-dashboard"); if (!page || !STATE.guruId || STATE.currentPage !== "dashboard") return;
    const daftar = await _swDataDasbor();
    page.querySelector("#sw-dasbor")?.remove();
    const saya = STATE.guruId, atur = _uaBolehAtur(), e = _uaEsc;
    const kartu = daftar.map(({ j, batas, semua }) => {
      const milik = semua.filter((x) => x.guru.has(saya));
      if (!milik.length && !atur) return "";
      const belum = milik.filter((x) => !x.sudah), sisa = _uaSisaHari(batas);
      const totSudah = semua.filter((x) => x.sudah).length;
      const persen = milik.length ? Math.round(((milik.length - belum.length) / milik.length) * 100) : 0;
      const chip = (x) => `<button class="sw-d-chip ${x.sudah ? "ok" : ""}" style="--kw:${_juWarnaKelas(x.kelasId)}" onclick="${x.sudah ? `uaKumpulkan('${j.id}','${x.mapelId}','${x.kelasId}')` : `uaBuatWord('${j.id}','${x.mapelId}','${x.kelasId}')`}">${x.sudah ? "✅" : "⏳"} ${e(_juNamaMapel(x.mapelId))} <small>${e(_juAngkaKelas(x.kelasId))}</small></button>`;
      return `<div class="sw-d-blok">
        <div class="sw-d-h"><span class="sw-d-ikon">📝</span><div><b>${brT("brSoalJudul", e(j.judul))}</b>
          <small>${brT("brSoalBatas", _juTgl(batas).toLocaleDateString(brLokal(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }))} · <em class="${sisa <= 2 ? "mepet" : ""}">${sisa === 0 ? t("brHariIni") : sisa < 0 ? brT("brSoalLewat", -sisa) : brLokal() === "id-ID" ? "H-" + sisa : brHariLagi(sisa)}</em>${atur ? ` · ${brT("brSoalTotal", totSudah, semua.length)}` : ""}</small></div></div>
        ${milik.length ? `<div class="sw-d-bar"><i style="width:${persen}%"></i></div>
        <div class="sw-d-ket">${belum.length ? brT("brSoalSaya", milik.length - belum.length, milik.length) : `<b>${t("brSoalBeres")}</b>`}</div>
        <div class="sw-d-chips">${belum.concat(milik.filter((x) => x.sudah)).map(chip).join("")}</div>` : `<div class="sw-d-ket">${t("brSoalTiada")}</div>`}
        <div class="sw-d-aksi">${milik.length ? `<button class="btn btn-accent btn-sm" data-tur="sw-buat" onclick="uaBuatWord('${j.id}')">📝 ${t("brSoalBuat")}</button>` : ""}
          <button class="btn btn-outline btn-sm" onclick="swBukaPengumpulan('${j.id}')">📥 ${t("brSoalLihat")}</button>
          <button class="tur-tanya" onclick="swTurDasbor(true)">❓ ${t("brSoalCara")}</button></div>
      </div>`;
    }).filter(Boolean);
    if (!kartu.length) return;
    const div = document.createElement("div");
    div.id = "sw-dasbor"; div.className = "card sw-dasbor";
    div.innerHTML = kartu.join("");
    const sesudah = page.querySelector(".dash-hero");
    if (sesudah) sesudah.after(div); else page.prepend(div);
    swTurDasbor(false);
  } catch (err) { console.warn("Kartu kumpulkan soal gagal:", err); }
}
async function swBukaPengumpulan(id) {
  showPage("jadwal-ujian", "page-jadwal-ujian", "menuJadwalUjian");
  for (let i = 0; i < 40 && !(JU.daftar.length && qs("ju-wadah")); i++) await new Promise((r) => setTimeout(r, 150));
  juPengumpulanSoal(id);
}
(function pasangKartuSoal() {
  const coba = () => {
    if (typeof window.renderDashboard !== "function" || window.renderDashboard._sw) return;
    const asli = window.renderDashboard;
    window.renderDashboard = async function (...a) { const r = await asli.apply(this, a); setTimeout(_swKartuDasbor, 600); return r; };
    window.renderDashboard._sw = true; window.renderDashboard._ju = asli._ju;
  };
  setTimeout(coba, 1600); setTimeout(coba, 3000);
  window.addEventListener("load", () => setTimeout(() => { if (typeof STATE !== "undefined" && STATE.currentPage === "dashboard") _swKartuDasbor(); }, 2500));
})();

// ── Panduan bersorot ──
TUR_DAFTAR["sw-dasbor"] = { id: "swd", versi: 1, langkah: [
  { sel: "#sw-dasbor", judul: "📝 Kumpulkan soal ujian", teks: "Kartu ini muncul untuk semua guru <b>sampai batas pengumpulan soal</b>. Terlihat sisa hari (H-) dan berapa soal antum yang sudah terkumpul." },
  { sel: "#sw-dasbor .sw-d-chip:not(.ok)", judul: "⏳ Mapel yang belum", teks: "Ketuk mapel yang bertanda ⏳ — jendela pembuat soal langsung terbuka dengan kelas & mapel itu." },
  { sel: "[data-tur=sw-buat]", judul: "📝 Buat soal Word", teks: "Cukup <b>tempel (copas) teks soal</b>. Aplikasi membuat file Word dengan kop ujian semester ini, rapi seperti karya ilmiah, lalu <b>langsung terkumpul</b> di arsip admin." },
] };
TUR_DAFTAR["sw-modal"] = { id: "swm", versi: 1, langkah: [
  { sel: ".sw-pilih", judul: "1️⃣ Pilih kelas & mapel", teks: "Hanya mapel yang antum ajar. <b>Paket B/C</b> mengikuti kelas (7–9 = B, 10–12 = C)." },
  { sel: "#sw-info", judul: "2️⃣ Kop terpilih otomatis", teks: "Jenis ujian, semester, dan kategori <b>🔒 Diniyyah/Umum terkunci</b> sesuai Data Mapel — tidak perlu diatur." },
  { sel: "#sw-teks", judul: "3️⃣ Tempel teks soal", teks: "Copas dari WA / catatan / Word. Baris pertama = judul (mis. nama kitab). Awali soal dengan nomor <b>1.</b> atau <b>١.</b>; pilihan dengan <b>a.</b> atau <b>-</b>. Teks Arab otomatis kanan-ke-kiri." },
  { sel: "#sw-prat", judul: "4️⃣ Periksa susunan", teks: "Pratinjau menunjukkan judul, nomor soal, dan pilihan yang terbaca. Bila ada yang salah, perbaiki teksnya di atas." },
  { sel: ".sw-aksi .btn-accent", judul: "5️⃣ Buat & kumpulkan", teks: "File Word terunduh ke perangkat antum <b>dan</b> otomatis tercatat terkumpul. Admin bisa mengunduh & mencetaknya. Bisa diubah lagi kapan saja lewat ✏️." },
] };
function swTurDasbor(paksa) {
  if (paksa) { turMulai("sw-dasbor", true); return; }
  const t = TUR_DAFTAR["sw-dasbor"]; if (_turSudah(t) || TUR.aktif) return;
  let n = 0; // tunggu sampai tidak ada jendela lain (mis. PIN admin) yang terbuka
  const cek = () => { if (STATE.currentPage !== "dashboard" || !qs("sw-dasbor") || TUR.aktif) return; if (document.querySelector("#modal-overlay.open, .modal-overlay.show, .modal.show")) { if (n++ < 120) setTimeout(cek, 1000); return; } turMulai("sw-dasbor"); };
  setTimeout(cek, 1200);
}
// tur jendela pembuat soal: sekali saat pertama kali dibuka
(function () {
  const asli = uaBuatWord;
  uaBuatWord = async function (...a) {
    const r = await asli.apply(this, a);
    const t = TUR_DAFTAR["sw-modal"];
    if (qs("sw-teks") && !_turSudah(t) && !TUR.aktif) setTimeout(() => turMulai("sw-modal"), 500);
    return r;
  };
})();
