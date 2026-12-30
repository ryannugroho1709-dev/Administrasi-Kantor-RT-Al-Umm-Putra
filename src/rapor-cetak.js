// ============================================================
//  CETAK RAPOR FORMAT SEKOLAH (Word .docx) — PKBM & DINIYYAH
//  Cetakan = file Word asli sekolah (assets/rapor/cetakan-*.docx) yang data contohnya sudah diganti
//  penanda {{...}}. Aplikasi hanya mengisi penanda & menggandakan baris mapel/ekskul, jadi kertas F4,
//  margin, logo latar, huruf, dan kaki halaman (nama santri + nomor halaman) sama persis dengan aslinya.
//  Banyak santri → satu file; tiap santri satu "section" (halaman baru, nomor halaman mulai 1).
//  Diniyyah full Arab: nama Arab santri/guru/mudir & nama mapel Arab disimpan di kunci-nilai
//  "rapor:arab" (tabel kuliah_pengaturan, tanpa SQL baru).
// ============================================================
const RC_W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const RC_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const _rcArr = (l) => Array.prototype.slice.call(l || []);
const _rcAnak = (el, nama) => _rcArr(el.childNodes).filter((n) => n.nodeType === 1 && n.localName === nama);
const _rcT = (el) => _rcArr(el.getElementsByTagNameNS(RC_W, "t"));
const _rcTeks = (el) => _rcT(el).map((t) => t.textContent).join("");

let _rcZipJanji = null;
function _rcMuatJSZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  return (_rcZipJanji = _rcZipJanji || new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
    s.onload = () => ok(window.JSZip); s.onerror = () => { _rcZipJanji = null; no(new Error("Pustaka ZIP gagal dimuat — periksa internet")); };
    document.head.appendChild(s);
  }));
}

// ── Pengisi cetakan ──
// Ganti {{kunci}} di semua <w:t> dalam el. Nilai berisi baris baru → <w:br/> di run yang sama.
function _rcIsi(el, peta) {
  _rcT(el).forEach((t) => {
    const asli = t.textContent;
    if (!asli.includes("{{")) return;
    const baru = asli.replace(/\{\{([\w.]+)\}\}/g, (m, k) => (k in peta ? String(peta[k] ?? "") : m));
    const baris = baru.split("\n");
    t.textContent = baris[0]; t.setAttribute("xml:space", "preserve");
    let sesudah = t;
    baris.slice(1).forEach((b) => {
      const br = t.ownerDocument.createElementNS(RC_W, "w:br");
      const t2 = t.ownerDocument.createElementNS(RC_W, "w:t"); t2.setAttribute("xml:space", "preserve"); t2.textContent = b;
      sesudah.parentNode.insertBefore(br, sesudah.nextSibling); br.parentNode.insertBefore(t2, br.nextSibling); sesudah = t2;
    });
  });
}
// Baris tabel yang memuat penanda "{{awalan.…}}" digandakan untuk tiap item
function _rcBarisUlang(el, awalan, daftar) {
  const tr = _rcArr(el.getElementsByTagNameNS(RC_W, "tr")).find((x) => _rcTeks(x).includes(`{{${awalan}.`));
  if (!tr) return;
  const isi = daftar.length ? daftar : [{}];
  isi.forEach((item) => {
    const salin = tr.cloneNode(true);
    const peta = {}; Object.keys(item).forEach((k) => (peta[`${awalan}.${k}`] = item[k]));
    if (!daftar.length) _rcT(salin).forEach((t) => (t.textContent = t.textContent.replace(/\{\{[\w.]+\}\}/g, "-")));
    else _rcIsi(salin, peta);
    tr.parentNode.insertBefore(salin, tr);
  });
  tr.parentNode.removeChild(tr);
}
function _rcCoret(run, coret) {
  let rpr = _rcAnak(run, "rPr")[0];
  if (!rpr) { rpr = run.ownerDocument.createElementNS(RC_W, "w:rPr"); run.insertBefore(rpr, run.firstChild); }
  let s = _rcAnak(rpr, "strike")[0];
  if (!s) { s = run.ownerDocument.createElementNS(RC_W, "w:strike"); rpr.appendChild(s); }
  s.setAttribute("w:val", coret ? "1" : "0");
}

// Gabungkan banyak santri jadi satu dokumen. isiSantri(wadah, data) mengisi salinan isi cetakan.
async function _rcBuatDocx(urlCetakan, daftar, isiSantri, opsi = {}) {
  const JSZip = await _rcMuatJSZip();
  const zip = await JSZip.loadAsync(await (await fetch(urlCetakan, { cache: "no-store" })).arrayBuffer());
  const doc = new DOMParser().parseFromString(await zip.file("word/document.xml").async("string"), "application/xml");
  const body = doc.getElementsByTagNameNS(RC_W, "body")[0];
  const pola = _rcArr(body.childNodes).filter((n) => n.nodeType === 1);
  const sectAkhir = pola.find((n) => n.localName === "sectPr");
  const isiPola = pola.filter((n) => n !== sectAkhir);
  isiPola.forEach((n) => body.removeChild(n));
  const footerPola = opsi.footerNama && zip.file("word/footer1.xml") ? await zip.file("word/footer1.xml").async("string") : null;
  let rels = await zip.file("word/_rels/document.xml.rels").async("string");
  let tipe = await zip.file("[Content_Types].xml").async("string");
  const refFooterAsli = sectAkhir ? _rcAnak(sectAkhir, "footerReference").find((f) => f.getAttribute("w:type") === "default") : null;
  // penomoran otomatis (A. Lembar Isi …) dimulai lagi dari A untuk tiap santri
  let numXml = zip.file("word/numbering.xml") ? await zip.file("word/numbering.xml").async("string") : null;
  const numAbs = {}; let numBaru = 9000;
  if (numXml) numXml.replace(/<w:num w:numId="(\d+)"[^>]*>\s*<w:abstractNumId w:val="(\d+)"/g, (m, n, a) => (numAbs[n] = a));

  daftar.forEach((data, i) => {
    const wadah = doc.createElementNS(RC_W, "w:body");
    isiPola.forEach((n) => wadah.appendChild(n.cloneNode(true)));
    isiSantri(wadah, data);
    if (i > 0 && numXml) {
      const ganti = {};
      _rcArr(wadah.getElementsByTagNameNS(RC_W, "numId")).forEach((el) => {
        const lama = el.getAttribute("w:val");
        if (!(lama in numAbs)) return;
        if (!ganti[lama]) {
          ganti[lama] = String(++numBaru);
          const ulang = Array.from({ length: 9 }, (_, l) => `<w:lvlOverride w:ilvl="${l}"><w:startOverride w:val="1"/></w:lvlOverride>`).join("");
          numXml = numXml.replace("</w:numbering>", `<w:num w:numId="${ganti[lama]}"><w:abstractNumId w:val="${numAbs[lama]}"/>${ulang}</w:num></w:numbering>`);
        }
        el.setAttribute("w:val", ganti[lama]);
      });
    }
    // kaki halaman per santri (nama santri + nomor halaman yang mulai lagi dari 1)
    let sect = sectAkhir.cloneNode(true);
    if (footerPola && refFooterAsli) {
      const nama = `footer_rc${i + 1}.xml`, rid = `rIdRcF${i + 1}`;
      zip.file(`word/${nama}`, footerPola.replace(/\{\{nama\}\}/g, _rcEscXml(data.namaKaki || "")));
      rels = rels.replace("</Relationships>", `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="${nama}"/></Relationships>`);
      tipe = tipe.replace("</Types>", `<Override PartName="/word/${nama}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`);
      _rcAnak(sect, "footerReference").filter((f) => f.getAttribute("w:type") === "default").forEach((f) => f.setAttributeNS(RC_R, "r:id", rid));
    }
    _rcArr(wadah.childNodes).forEach((n) => body.insertBefore(n, sectAkhir));
    if (i < daftar.length - 1) {
      const p = doc.createElementNS(RC_W, "w:p"), ppr = doc.createElementNS(RC_W, "w:pPr");
      ppr.appendChild(sect); p.appendChild(ppr); body.insertBefore(p, sectAkhir);
    } else {
      body.replaceChild(sect, sectAkhir);
    }
  });
  let xml = new XMLSerializer().serializeToString(doc);
  xml = xml.replace(/ w14:(paraId|textId)="[^"]*"/g, ""); // id paragraf ganda dari penggandaan → dibuang
  zip.file("word/document.xml", xml);
  zip.file("word/_rels/document.xml.rels", rels);
  zip.file("[Content_Types].xml", tipe);
  if (numXml) zip.file("word/numbering.xml", numXml);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", compression: "DEFLATE" });
}
const _rcEscXml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function _rcUnduh(blob, nama) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nama;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ── Label kelas / angka ──
const RC_KELAS = { 1: ["I", "Satu", "الأول"], 2: ["II", "Dua", "الثاني"], 3: ["III", "Tiga", "الثالث"], 4: ["IV", "Empat", "الرابع"], 5: ["V", "Lima", "الخامس"], 6: ["VI", "Enam", "السادس"], 7: ["VII", "Tujuh", "السابع"], 8: ["VIII", "Delapan", "الثامن"], 9: ["IX", "Sembilan", "التاسع"], 10: ["X", "Sepuluh", "العاشر"], 11: ["XI", "Sebelas", "الحادي عشر"], 12: ["XII", "Dua Belas", "الثاني عشر"] };
const _rcAngkaKelas = (nama) => { const m = String(nama || "").match(/\d+/); return m ? parseInt(m[0], 10) : null; };
// Kelas 1–6 memakai nama rombelnya ("Kelas 2 A" → "II A"), seperti di berkas rapor Paket A
const _rcRombelA = (nama) => { const n = _rcAngkaKelas(nama); return n >= 1 && n <= 6 ? formatKelasLabel(String(nama).replace(/kelas/i, " ").replace(/\d+/, " ").replace(/\s+/g, " ").trim()) : ""; };
const _rcKelasPanjang = (nama) => { const k = RC_KELAS[_rcAngkaKelas(nama)]; if (_rcAngkaKelas(nama) <= 6 && k) return `${k[0]} ${_rcRombelA(nama)}`.trim(); return k ? `${k[0]} (${k[1]})` : formatKelasLabel(nama) || "-"; };
const _rcKelasRomawi = (nama) => `${(RC_KELAS[_rcAngkaKelas(nama)] || [formatKelasLabel(nama) || ""])[0]} ${_rcRombelA(nama)}`.trim();

const _rcAngkaArab = (s) => String(s).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const RC_BULAN_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const _rcTanggalAr = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : `${_rcAngkaArab(d.getDate())} ${RC_BULAN_AR[d.getMonth()]} ${_rcAngkaArab(d.getFullYear())}`; };
const _rcTanggalId = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); };
function _rcPecahAlamat(a) {
  // kolom alamat di cetakan muat ±28 huruf per baris; sisanya ke baris kedua (yang di cetakan memang kosong)
  a = String(a || "-").replace(/\s+/g, " ").trim(); if (a.length <= 28) return [a, ""];
  const i = a.lastIndexOf(" ", 28); return i > 8 ? [a.slice(0, i), a.slice(i + 1)] : [a, ""];
}

// ── Nama Arab (santri, guru, mapel) ──
const RC_MAPEL_AR = { aqidah: "العقيدة", akidah: "العقيدة", fiqih: "الفقه", fikih: "الفقه", hadis: "الحديث", hadits: "الحديث", "bahasa arab": "اللغة العربية", shorof: "الصرف", sharaf: "الصرف", tajwid: "التجويد", nahwu: "النحو", tahsin: "تحسين القرآن", tafsir: "التفسير", siroh: "السيرة النبوية", sirah: "السيرة النبوية", "ushul fiqih": "أصول الفقه", muhadhoroh: "المحاضرة", tauhid: "التوحيد", akhlak: "الأخلاق", "tahfizh": "تحفيظ القرآن", tahfidz: "تحفيظ القرآن", imla: "الإملاء", "khat": "الخط", mutholaah: "المطالعة", "balaghah": "البلاغة", "mantiq": "المنطق", faraidh: "الفرائض", "musthalah hadis": "مصطلح الحديث" };
let RC_ARAB = null;
async function _rcAmbilArab(segar) {
  if (!RC_ARAB || segar) RC_ARAB = { siswa: {}, guru: {}, mapel: {}, mudir: "", tempat: "بارابي", ...(await _kvAmbil("rapor:arab", {})) };
  return RC_ARAB;
}
const _rcMapelAr = (m) => (RC_ARAB && RC_ARAB.mapel[m.id]) || RC_MAPEL_AR[String(m.nama_mapel || "").toLowerCase().trim()] || m.nama_mapel;
// Usulan penulisan Arab nama Indonesia: kamus nama umum + ejaan bunyi untuk sisanya (wajib dicek guru).
const RC_KAMUS = { muhammad: "محمد", muhamad: "محمد", mohammad: "محمد", moh: "محمد", m: "محمد", ahmad: "أحمد", achmad: "أحمد", abdullah: "عبد الله", abdul: "عبد", abdurrahman: "عبد الرحمن", abdurrahim: "عبد الرحيم", abdillah: "عبد الله", ali: "علي", umar: "عمر", usman: "عثمان", utsman: "عثمان", abu: "أبو", bakar: "بكر", hasan: "حسن", hassan: "حسن", husain: "حسين", husein: "حسين", ibrahim: "إبراهيم", ismail: "إسماعيل", ishaq: "إسحاق", yusuf: "يوسف", yahya: "يحيى", zakaria: "زكريا", zakariya: "زكريا", musa: "موسى", isa: "عيسى", harun: "هارون", sulaiman: "سليمان", daud: "داود", dawud: "داود", nuh: "نوح", idris: "إدريس", yunus: "يونس", ilyas: "إلياس", luqman: "لقمان", lukman: "لقمان", hamzah: "حمزة", khalid: "خالد", kholid: "خالد", zaid: "زيد", zaidi: "زيدي", said: "سعيد", saad: "سعد", salman: "سلمان", bilal: "بلال", anas: "أنس", fahri: "فخري", fikri: "فكري", fajar: "فجر", fadhil: "فاضل", fadil: "فاضل", faiz: "فائز", faishal: "فيصل", faisal: "فيصل", farhan: "فرحان", firas: "فراس", fathir: "فاطر", fathan: "فتحان", ghaniy: "غني", ghani: "غني", ghazi: "غازي", habib: "حبيب", hafiz: "حافظ", hafizh: "حافظ", haikal: "هيكل", hakim: "حكيم", hamid: "حميد", hanif: "حنيف", haris: "حارث", harits: "حارث", hilmi: "حلمي", ikhsan: "إحسان", ihsan: "إحسان", ilham: "إلهام", irfan: "عرفان", iqbal: "إقبال", jabir: "جابر", jamal: "جمال", kamil: "كامل", karim: "كريم", luthfi: "لطفي", lutfi: "لطفي", mahmud: "محمود", mahmood: "محمود", malik: "مالك", mansur: "منصور", mubarak: "مبارك", mukhtar: "مختار", munir: "منير", mustafa: "مصطفى", musthofa: "مصطفى", nabil: "نبيل", nafi: "نافع", naufal: "نوفل", nur: "نور", nuri: "نوري", rafi: "رافع", rahman: "رحمن", rasyid: "رشيد", rashid: "رشيد", ridha: "رضا", rizki: "رزقي", rizqi: "رزقي", rizky: "رزقي", ruslan: "رسلان", sabri: "صبري", shalih: "صالح", saleh: "صالح", salim: "سالم", sami: "سامي", syafiq: "شفيق", syahid: "شهيد", syakir: "شاكر", taufiq: "توفيق", taufik: "توفيق", thariq: "طارق", tariq: "طارق", umair: "عمير", wafi: "وافي", yasir: "ياسر", yassar: "يسار", zahi: "زاهي", zahwan: "زهوان", zaki: "زكي", zidan: "زيدان", zuhair: "زهير", azzam: "عزام", akbar: "أكبر", alif: "أليف", amin: "أمين", amir: "أمير", arif: "عارف", asyraf: "أشرف", ashraf: "أشرف", aziz: "عزيز", badr: "بدر", dzaki: "ذكي", dzikri: "ذكري", rayhan: "ريحان", raihan: "ريحان", ryan: "ريان", rian: "ريان", nugroho: "نوغروهو", al: "ال", an: "ال", ar: "ال", as: "ال", az: "ال", ad: "ال", at: "ال", bana: "البنا", fairus: "فيروز", kenzo: "كنزو", zavier: "زافير", aiman: "أيمن", ayman: "أيمن", fardika: "فرديكا", restu: "رستو", ramadhana: "رمضانا", ramadhan: "رمضان", ramadan: "رمضان", arya: "آريا", putra: "فوترا", rifqi: "رفقي", nabhan: "نبهان", rizani: "رزاني", abdurrozzaq: "عبد الرزاق", muzakki: "مزكي", ustadz: "الأستاذ" };
function _rcUsulArab(nama) {
  const kata = String(nama || "").split(",")[0].replace(/[^A-Za-z\s'-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const hasil = [];
  for (let i = 0; i < kata.length; i++) {
    const w = kata[i].toLowerCase().replace(/'/g, "");
    if (/^(al|an|ar|as|az|ad|at)-?$/.test(w) && kata[i + 1]) { const b = _rcUsulArab(kata[i + 1]); hasil.push("ال" + b.replace(/^ال/, "")); i++; continue; }
    const pecah = w.split("-");
    if (pecah.length > 1) {
      const bag = []; let pakaiAl = false;
      pecah.filter(Boolean).forEach((x) => {
        if (/^(al|an|ar|as|az|ad|at)$/.test(x)) { pakaiAl = true; return; }
        const a = RC_KAMUS[x] || _rcBunyi(x); bag.push(pakaiAl ? "ال" + a.replace(/^ال/, "") : a); pakaiAl = false;
      });
      hasil.push(bag.join(" ")); continue;
    }
    hasil.push(RC_KAMUS[w] || _rcBunyi(w));
  }
  return hasil.join(" ").replace(/عبد (?!ال)(\S+)/g, "عبد ال$1"); // Abdul Aziz → عبد العزيز
}
// ejaan bunyi sederhana Latin → Arab (untuk nama yang tidak ada di kamus)
function _rcBunyi(w) {
  const ganda = [["kh", "خ"], ["sy", "ش"], ["sh", "ش"], ["ts", "ث"], ["th", "ث"], ["dz", "ذ"], ["dh", "ض"], ["gh", "غ"], ["ng", "نغ"], ["ny", "ني"], ["ch", "ش"], ["aa", "ا"], ["ii", "ي"], ["uu", "و"]];
  const tunggal = { b: "ب", c: "تش", d: "د", f: "ف", g: "غ", h: "ه", j: "ج", k: "ك", l: "ل", m: "م", n: "ن", p: "ف", q: "ق", r: "ر", s: "س", t: "ت", v: "ف", w: "و", x: "كس", y: "ي", z: "ز" };
  let o = "", i = 0;
  while (i < w.length) {
    const dua = w.slice(i, i + 2), g = ganda.find(([a]) => a === dua);
    if (g) { o += g[1]; i += 2; continue; }
    const c = w[i];
    if ("aiueo".includes(c)) {
      if (i === 0) o += c === "u" || c === "o" ? "أو" : c === "i" || c === "e" ? "إي" : "أ";
      else if (i === w.length - 1) o += c === "a" ? "ا" : c === "i" || c === "e" ? "ي" : "و";
      else if (c === "a" && !"aiueo".includes(w[i + 1] || "")) { /* fathah pendek: tidak ditulis */ }
      else if (c === "i" || c === "e") o += "ي";
      else if (c === "u" || c === "o") o += "و";
      i++; continue;
    }
    o += tunggal[c] || ""; i++;
  }
  return o;
}

// ── Data rapor ──
async function _rcKonteks(kelasId, semester, tahun) {
  await ensureLookups(); await _rcAmbilArab(true);
  const kelas = LOOKUP.kelas.find((k) => k.id === kelasId) || {};
  const siswa = await apiGetSiswaByKelas(kelasId), ids = siswa.map((s) => s.id);
  // NISN & alamat ikut diambil (apiGetSiswaByKelas hanya id, nama, nis)
  if (ids.length) { const r = await supaSemua.from("siswa").select("id,nisn,alamat_asal,tempat_lahir,tanggal_lahir").in("id", ids); (r.data || []).forEach((x) => Object.assign(siswa.find((y) => y.id === x.id) || {}, x)); }
  const { dari, sampai } = _rentangSemesterTahunAjaran(semester, tahun);
  const [pengaturan, nilai, ekskul, catatan, hadir] = await Promise.all([
    apiGetPengaturanRapor(),
    ids.length ? supa.from("nilai_rapor").select("*").in("siswa_id", ids).eq("semester", semester).eq("tahun_ajaran", tahun).then(unwrap) : [],
    apiGetEkstrakurikulerKelas(ids, semester, tahun),
    apiGetCatatanKelas(ids, semester, tahun),
    apiGetRekapKehadiranSiswa(kelasId, dari, sampai).catch(() => []),
  ]);
  const urut = {}; // urutan mapel = abjad, sama seperti rapor di aplikasi
  const susunan = typeof rsSiapkan === "function" ? await rsSiapkan(kelas, nilai, { semester, tahun }).catch(() => null) : null; // format rapor sekolah
  return { kelas, siswa, semester, tahun, pengaturan, nilai, ekskul, catatan, hadir, urut, susunan };
}
const _rcNA = (row) => { if (!row) return null; const n = hitungNilaiAkhir(row); return n && n.nilaiAkhir > 0 ? Math.round(n.nilaiAkhir) : null; };

function _rcDataPkbm(k, s) {
  const paket = paketDariNamaKelas(k.kelas.nama_kelas);
  const cocok = (m) => !paket || (paket === "B" ? m.paket_b : m.paket_c);
  const nilaiS = k.nilai.filter((n) => n.siswa_id === s.id), cari = (id) => nilaiS.find((n) => n.mapel_id === id);
  const alias = (LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah && m.alias_rapor_umum && cocok(m));
  const idAlias = new Set(alias.map((m) => m.id));
  const urutM = (a, b) => (k.urut[a.id] ?? 999) - (k.urut[b.id] ?? 999) || a.nama_mapel.localeCompare(b.nama_mapel, "id");
  const umum = (LOOKUP.mapel || []).filter((m) => m.masuk_umum && m.kategori !== "pemberdayaan" && cocok(m) && !idAlias.has(m.id)).sort(urutM);
  const daya = (LOOKUP.mapel || []).filter((m) => m.masuk_umum && m.kategori === "pemberdayaan" && cocok(m) && !idAlias.has(m.id)).sort(urutM);
  const baris = (arr, nama) => arr.map((m, i) => { const r = cari(m.id); return { no: i + 1, mapel: nama(m), nilai: _rcNA(r) ?? "-", cp: (typeof cpTampil === "function" ? cpTampil(r?.capaian_pembelajaran) : r?.capaian_pembelajaran) || "-" }; });
  let u = [...baris(alias, (m) => m.alias_rapor_umum), ...baris(umum, (m) => m.nama_mapel)].map((x, i) => ({ ...x, no: i + 1 })), p = baris(daya, (m) => m.nama_mapel);
  if (k.susunan) {
    const b = rsBaris(k.susunan, nilaiS, s.id), ubah = (arr) => arr.map((x, i) => ({ no: i + 1, mapel: x.nama, nilai: x.na != null && x.na > 0 ? Math.round(x.na) : "-", cp: x.cp || "-" }));
    u = ubah(b.u); p = ubah(b.p);
  }
  const cat = k.catatan.find((c) => c.siswa_id === s.id) || {};
  const h = k.hadir.find((r) => r.siswa?.id === s.id) || {};
  // Paket A: "Alamat" di berkas rapor adalah alamat sekolah, bukan alamat siswa
  const [al1, al2] = STATE.ruang === "A" ? ["Jl. Masjid Al Umm Komp. Bulau", "Indah Baru Desa Banua Binjai"] : _rcPecahAlamat(s.alamat_asal);

  const wali = guruWaliKelasDari(k.kelas.id);
  return {
    namaKaki: s.nama, tinggal: cat.keputusan === "Tinggal",
    u, p,
    e: k.ekskul.filter((e) => e.siswa_id === s.id).map((e, i) => ({ no: i + 1, nama: e.nama_ekstrakurikuler, ket: e.keterangan || "-" })),
    peta: {
      nama: s.nama, kelas: _rcKelasPanjang(k.kelas.nama_kelas), nis: `${s.nis || "-"}/ ${s.nisn || "-"}`, fase: faseDariKelas(k.kelas.nama_kelas),
      sekolah: STATE.pengaturan?.nama_pkbm || "PKBM Al Umm Barabai", semester: k.semester === "Genap" ? "II (Dua)" : "I (Satu)",
      alamat1: al1, alamat2: al2, tahun: k.tahun,
      sakit: h.sakit || "-", izin: h.izin || "-", alpha: h.alpha || "-",
      catatan: cat.catatan_wali_kelas || "", tujuan: _rcKelasPanjang(cat.kelas_tujuan || _tebakKelasBerikutnya(k.kelas.nama_kelas)),
      tempat: k.pengaturan.tempat_terbit || "Hulu Sungai Tengah", tanggal: _rcTanggalId(k.pengaturan.tanggal_terbit),
      kelas_romawi: _rcKelasRomawi(k.kelas.nama_kelas), kepala: _namaPejabat(k.pengaturan), wali: wali ? wali.nama : "",
    },
  };
}
function _rcIsiPkbm(semester) {
  return (wadah, d) => {
    _rcBarisUlang(wadah, "u", d.u); _rcBarisUlang(wadah, "p", d.p); _rcBarisUlang(wadah, "e", d.e);
    // keputusan naik/tinggal hanya di rapor semester Genap
    const tbl = _rcArr(wadah.getElementsByTagNameNS(RC_W, "tbl")).find((t) => _rcTeks(t).includes("{{K_NAIK}}"));
    if (tbl && semester !== "Genap") tbl.parentNode.removeChild(tbl);
    else if (tbl) _rcArr(tbl.getElementsByTagNameNS(RC_W, "r")).forEach((r) => {
      const t = _rcTeks(r);
      if (t === "{{K_NAIK}}") { _rcT(r)[0].textContent = "Naik"; _rcCoret(r, d.tinggal); }
      if (t === "{{K_TINGGAL}}") { _rcT(r)[0].textContent = "Tinggal"; _rcCoret(r, !d.tinggal); }
    });
    _rcIsi(wadah, d.peta);
    _rcRapikanTtd(wadah, d.peta);
  };
}
// ── Blok tanda tangan rapi (dipakai rapor PKBM & Diniyyah) ──
// Tabel tanpa garis, lebar kolom tetap; tiap isi SATU baris: ukuran huruf otomatis dikecilkan bila nama/tanggal
// terlalu panjang untuk kolomnya, sehingga jabatan & nama sejajar di tengah kolom masing-masing.
function _rcTabelTtd(doc, { lebar, rPr, bidi, baris }) {
  const el = (n, at) => { const x = doc.createElementNS(RC_W, "w:" + n); Object.entries(at || {}).forEach(([k, v]) => x.setAttributeNS(RC_W, "w:" + k, String(v))); return x; };
  const tambah = (p, ...c) => { c.forEach((x) => p.appendChild(x)); return p; };
  const szAsal = parseInt(rPr?.getElementsByTagNameNS(RC_W, "sz")[0]?.getAttributeNS(RC_W, "val") || "24", 10);
  const lebarHuruf = bidi ? 0.42 : 0.47; // perkiraan lebar rata-rata 1 huruf (× ukuran huruf)
  const tbl = el("tbl"), pr = el("tblPr");
  if (bidi) pr.appendChild(el("bidiVisual", { val: 1 }));
  tambah(pr, el("tblW", { w: lebar.reduce((x, y) => x + y, 0), type: "dxa" }), el("jc", { val: "center" }));
  const bd = el("tblBorders"); ["top", "left", "bottom", "right", "insideH", "insideV"].forEach((k) => bd.appendChild(el(k, { val: "nil" })));
  tambah(pr, bd, el("tblLayout", { type: "fixed" }));
  const mar = el("tblCellMar"); tambah(mar, el("left", { w: 40, type: "dxa" }), el("right", { w: 40, type: "dxa" })); pr.appendChild(mar);
  tbl.appendChild(pr);
  const gr = el("tblGrid"); lebar.forEach((w) => gr.appendChild(el("gridCol", { w }))); tbl.appendChild(gr);
  baris.forEach(({ sel, tinggi, tebal }) => {
    const tr = el("tr"), trPr = el("trPr"); trPr.appendChild(el("cantSplit")); if (tinggi) trPr.appendChild(el("trHeight", { val: tinggi, hRule: "exact" })); tr.appendChild(trPr);
    lebar.forEach((w, i) => {
      const teks = String((sel || [])[i] || ""), tc = el("tc"), tcPr = el("tcPr");
      tambah(tcPr, el("tcW", { w, type: "dxa" }), el("noWrap"), el("vAlign", { val: "top" })); tc.appendChild(tcPr);
      const p = el("p"), pPr = el("pPr"); if (bidi) pPr.appendChild(el("bidi", { val: 1 }));
      tambah(pPr, el("spacing", { before: 0, after: 0, line: 240, lineRule: "auto" }), el("jc", { val: "center" })); p.appendChild(pPr);
      if (teks) {
        const r = el("r"), rp = el("rPr"), ambil = (n) => rPr?.getElementsByTagNameNS(RC_W, n)[0]?.cloneNode(true);
        const pjg = [...teks].reduce((n, c) => n + (/[.\s()]/.test(c) ? 0.55 : 1), 0); // titik/spasi/kurung lebih sempit
        const muat = Math.floor(((w - 120) / 20) / (pjg * lebarHuruf) * 2); // ukuran (setengah poin) yang masih muat 1 baris
        const sz = Math.max(16, Math.min(szAsal, muat));
        // urutan unsur rPr harus sesuai aturan Word: rFonts, b, bCs, sz, szCs, rtl
        const f0 = ambil("rFonts"); if (f0) rp.appendChild(f0);
        if (tebal) tambah(rp, el("b"), el("bCs"));
        tambah(rp, el("sz", { val: sz }), el("szCs", { val: sz }));
        if (bidi) rp.appendChild(el("rtl", { val: 1 }));
        const t = el("t"); t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve"); t.textContent = teks;
        tambah(r, rp, t); p.appendChild(r);
      }
      tc.appendChild(p); tr.appendChild(tc);
    });
    tbl.appendChild(tr);
  });
  return tbl;
}
// PKBM: ganti tabel tanda tangan bawaan dengan susunan rapi —
//            |  Mengetahui   | Hulu Sungai Tengah, 19 Desember 2026
//  Orang Tua/Wali | Kepala PKBM | Wali Kelas XI
//  (ruang tanda tangan)
//  (..........)   | Nama Kepala | Nama Wali Kelas
function _rcRapikanTtd(wadah, peta) {
  const tbl = _rcArr(wadah.getElementsByTagNameNS(RC_W, "tbl")).find((t) => /Mengetahui/.test(_rcTeks(t)) && /Wali Kelas/.test(_rcTeks(t))); if (!tbl) return;
  const rPr = _rcArr(tbl.getElementsByTagNameNS(RC_W, "r")).map((r) => _rcAnak(r, "rPr")[0]).find(Boolean);
  const baru = _rcTabelTtd(tbl.ownerDocument, { lebar: [2700, 2734, 4200], rPr, baris: [
    { sel: ["", "Mengetahui", `${peta.tempat || ""}, ${peta.tanggal || ""}`], tinggi: 300 },
    { sel: ["Orang Tua/Wali", "Kepala PKBM", `Wali Kelas ${peta.kelas_romawi || ""}`], tinggi: 300 },
    { sel: [], tinggi: 1250 },
    { sel: ["(.................................)", peta.kepala || "", peta.wali || ""], tinggi: 300, tebal: true },
  ] });
  tbl.parentNode.replaceChild(baru, tbl);
}
// Diniyyah: label (ولي الفصل/مدير المدرسة/ولي الطالب) & nama dalam SATU tabel biasa (bukan tabel mengambang yang
// dulu terdorong ke halaman 2) — sehingga rapor muat 1 halaman dan nama tidak terpotong 2 baris.
function _rcRapikanTtdAr(wadah, peta) {
  const semua = _rcArr(wadah.getElementsByTagNameNS(RC_W, "tbl"));
  const lama = semua.find((t) => _rcAnak(_rcAnak(t, "tblPr")[0] || t, "tblpPr").length && (_rcTeks(t).includes(peta.mudir_ar || "\u0000") || _rcTeks(t).includes("(")));
  const trLabel = _rcArr(wadah.getElementsByTagNameNS(RC_W, "tr")).find((tr) => /المدرسة/.test(_rcTeks(tr)) && /الطالب/.test(_rcTeks(tr)));
  if (!lama || !trLabel) return;
  const rPr = _rcArr(trLabel.getElementsByTagNameNS(RC_W, "r")).map((r) => _rcAnak(r, "rPr")[0]).find(Boolean);
  trLabel.parentNode.removeChild(trLabel);
  const baru = _rcTabelTtd(lama.ownerDocument, { lebar: [3400, 3400, 2222], rPr, bidi: true, baris: [
    { sel: ["ولي الفصل", "مدير المدرسة", "ولي الطالب"], tinggi: 520 },
    { sel: [], tinggi: 900 },
    { sel: [peta.wali_ar || "", peta.mudir_ar || "", "(..................)"], tinggi: 520 },
  ] });
  // paragraf kosong sebelum tabel lama dibuat sangat kecil agar tidak menambah halaman
  const sblm = lama.previousSibling; if (sblm && sblm.localName === "p" && !_rcTeks(sblm).trim()) sblm.parentNode.removeChild(sblm);
  lama.parentNode.replaceChild(baru, lama);
  const akhir = baru.nextSibling; if (akhir && akhir.localName === "p") { const rp = lama.ownerDocument.createElementNS(RC_W, "w:rPr"), sz = lama.ownerDocument.createElementNS(RC_W, "w:sz"); sz.setAttributeNS(RC_W, "w:val", "2"); rp.appendChild(sz); const pPr = _rcAnak(akhir, "pPr")[0]; if (pPr) { _rcAnak(pPr, "rPr").forEach((x) => pPr.removeChild(x)); pPr.appendChild(rp); } }
}

function _rcDataDiniyyah(k, s, peringkat) {
  const mapel = (LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah).sort((a, b) => (k.urut[a.id] ?? 999) - (k.urut[b.id] ?? 999) || a.nama_mapel.localeCompare(b.nama_mapel, "id"));
  const nilaiS = k.nilai.filter((n) => n.siswa_id === s.id);
  const baris = mapel.map((m, i) => { const v = _rcNA(nilaiS.find((n) => n.mapel_id === m.id)); return { no: i + 1, mapel: _rcMapelAr(m), kkm: typeof kkmMapel === "function" ? kkmMapel(m, k.kelas?.id || k.kelasId) : (m.kkm ?? 70), nilai: v ?? "-", huruf: v != null ? angkaKeHurufArab(v) : "-", v }; });
  const terisi = baris.filter((b) => b.v != null), jumlah = terisi.reduce((a, b) => a + b.v, 0);
  const cat = k.catatan.find((c) => c.siswa_id === s.id) || {};
  const h = k.hadir.find((r) => r.siswa?.id === s.id) || {};
  const wali = guruWaliKelasDari(k.kelas.id);
  const angkaKelas = _rcAngkaKelas(k.kelas.nama_kelas);
  const [t1, t2] = String(k.tahun).split("/");
  return {
    d: baris,
    peta: {
      nama_ar: RC_ARAB.siswa[s.id] || s.nama, kelas_ar: (RC_KELAS[angkaKelas] || [])[2] || _rcAngkaArab(k.kelas.nama_kelas || ""),
      semester_ar: k.semester === "Genap" ? "الثاني" : "الأول", tahun_ar: _rcAngkaArab(`${t1} - ${t2 || ""}`),
      jumlah: terisi.length ? jumlah : "-", rata: terisi.length ? Math.round(jumlah / terisi.length) : "-",
      rank: peringkat[s.id] || "-", jml_siswa: k.siswa.length,
      sakit: h.sakit || "-", izin: h.izin || "-", alpha: h.alpha || "-",
      catatan_ar: cat.catatan_wali_kelas_ar || "-", tempat_ar: RC_ARAB.tempat || "بارابي", tanggal_ar: _rcTanggalAr(k.pengaturan.tanggal_terbit),
      wali_ar: (wali && RC_ARAB.guru[wali.id]) || (wali ? wali.nama : ""), mudir_ar: RC_ARAB.mudir || "",
    },
  };
}
// Peringkat kelas berdasarkan jumlah nilai diniyyah (nilai sama → peringkat sama)
function _rcPeringkat(k) {
  const ids = new Set((LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah).map((m) => m.id));
  const total = k.siswa.map((s) => ({ id: s.id, j: k.nilai.filter((n) => n.siswa_id === s.id && ids.has(n.mapel_id)).reduce((a, n) => a + (_rcNA(n) || 0), 0) }));
  const urut = total.filter((x) => x.j > 0).sort((a, b) => b.j - a.j), out = {};
  urut.forEach((x, i) => { out[x.id] = i > 0 && urut[i - 1].j === x.j ? out[urut[i - 1].id] : i + 1; });
  return out;
}

// ── Jendela cetak: pilih santri dari semua kelas yang boleh dibuka ──
const RCP = { pilih: new Set(), kelas: [], siswa: {}, saring: "" };
async function bukaCetakRapor(prefix) {
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  const siswaPilih = qs(prefix + "-siswa")?.value || (prefix === "rw" && RAPOR_WK_CACHE ? RAPOR_WK_CACHE.siswaList[RWK.idx]?.id : "");
  RCP.kelas = []; RCP.jenis = prefix === "rd" ? "diniyyah" : "pkbm"; RCP.semester = semester; RCP.tahun = tahun; RCP.saring = kelasId; RCP.sibuk = false; _rcpLukis();
  try {
    await ensureLookups(); await _rcAmbilArab(true);
    // Kelas yang boleh = pilihan kelas di halaman ini (wali kelas tetap hanya kelasnya)
    const idBoleh = [...(qs(prefix + "-kelas")?.options || [])].map((o) => o.value).filter(Boolean);
    const K = (LOOKUP.kelas || []).filter((k) => idBoleh.includes(k.id)).sort((a, b) => (_rcAngkaKelas(a.nama_kelas) || 99) - (_rcAngkaKelas(b.nama_kelas) || 99) || String(a.nama_kelas).localeCompare(String(b.nama_kelas)));
    if (!K.some((k) => k.id === kelasId)) K.unshift((LOOKUP.kelas || []).find((k) => k.id === kelasId) || { id: kelasId, nama_kelas: "" });
    const daftar = await Promise.all(K.map((k) => apiGetSiswaByKelas(k.id).catch(() => [])));
    RCP.siswa = {}; K.forEach((k, i) => { RCP.siswa[k.id] = daftar[i] || []; }); RCP.kelas = K;
    RCP.pilih = new Set(siswaPilih ? [siswaPilih] : (RCP.siswa[kelasId] || []).map((s) => s.id));
    if (njAda("cetak")) _rcpLukis();
  } catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); if (njAda("cetak")) closeModal(); }
}
function _rcpLukis() {
  const e = escapeHtml, K = RCP.kelas, pil = (k, a, b) => `<button type="button" class="nj-pil" data-f="jenis${k}" aria-pressed="${RCP.jenis === k}" onclick="RCP.jenis='${k}';_rcpLukis()"><span><b>${t(a)}</b><small>${t(b)}</small></span></button>`;
  njLukis("cetak", `${njKp("piagam", t("nhCetak"), `${e(_nhPrd(RCP.semester, RCP.tahun))}. ${t("rjCtK")}`)}${!K.length ? loadingHTML() : `
    <div class="rj-2">${pil("pkbm", "njPkbm", "rjCtP")}${pil("diniyyah", "rjCtDJ", "rjCtD")}</div>
    <section class="bd-kt3"><h4>${t("nhSiswa")}</h4><div class="nj-tb"><select id="rcp-kelas" class="input" aria-label="${t("nhKelas")}" onchange="RCP.saring=this.value;gkGeser(()=>[qs('rcp-daftar')],_rcpGambar,1)"><option value="">${t("rjSmKls")}</option>${K.map((k) => `<option value="${k.id}" ${k.id === RCP.saring ? "selected" : ""}>${_njKls(k)}</option>`).join("")}</select><button type="button" class="btn btn-outline" data-f="semua" onclick="_rcpSemua(true)">${t("njPilihS")}</button><button type="button" class="btn btn-outline" data-f="kosong" onclick="_rcpSemua(false)">${t("njKosongkan")}</button></div>
      <div id="rcp-daftar" class="rj-kls" data-gulir="daftar"></div></section>
    <div id="rcp-arab"></div>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="bukaDaftarNamaArab('santri')">${t("rjArab")}</button><button type="button" class="btn btn-accent" id="rc-ok" onclick="_rcpCetak()"></button></div>`}`);
  if (K.length) _rcpGambar();
}
async function _rcpCetak() {
  if (!RCP.pilih.size) { toast(t("njEkS0"), "err"); return; }
  RCP.sibuk = true; const tb = qs("rc-ok"); tb.disabled = true; tb.textContent = t("rjSusun");
  try { const n = await _rcEksporPilihan(RCP.jenis, RCP.semester, RCP.tahun); toast(brT("rjCtOk", n), "ok"); if (njAda("cetak")) closeModal(); }
  catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); if (qs("rc-ok")) qs("rc-ok").disabled = false; }
  RCP.sibuk = false; _rcpGambar();
}
function _rcpGambar() {
  const e = escapeHtml, kls = RCP.kelas.filter((k) => !RCP.saring || k.id === RCP.saring), el = qs("rcp-daftar"); if (!el) return;
  njTetap(el, kls.map((k) => { const sw = RCP.siswa[k.id] || [], n = sw.filter((s) => RCP.pilih.has(s.id)).length;
    return `<fieldset><legend><label class="rj-ck kpl"><input type="checkbox" data-f="k${k.id}" ${sw.length && n === sw.length ? "checked" : ""} ${sw.length ? "" : "disabled"} onchange="_rcpKelas('${k.id}',this.checked)"><b>${_njKls(k)}</b><small>${brT("njEkN", n, sw.length)}</small></label></legend>${sw.length ? `<div class="rj-cks">${sw.map((s) => `<label class="rj-ck"><input type="checkbox" data-f="s${s.id}" ${RCP.pilih.has(s.id) ? "checked" : ""} onchange="_rcpSatu('${s.id}',this.checked)"><bdi>${e(s.nama)}</bdi></label>`).join("")}</div>` : `<p class="hr-ket">${t("nhSiswa0")}</p>`}</fieldset>`; }).join(""));
  const semua = Object.values(RCP.siswa).flat().filter((s) => RCP.pilih.has(s.id)), tanpa = semua.filter((s) => !RC_ARAB.siswa[s.id]).length, tb = qs("rc-ok");
  if (tb && !RCP.sibuk) { tb.disabled = !semua.length; tb.textContent = semua.length ? brT("rjCtB", semua.length) : t("njEkS0"); }
  const a = qs("rcp-arab"); if (a) a.innerHTML = tanpa && RCP.jenis === "diniyyah" ? _nhPita("warn", brT("rjCtA", tanpa), `<button type="button" class="btn btn-outline btn-sm" onclick="bukaDaftarNamaArab('santri')">${t("rjLengkapi")}</button>`) : "";
}
function _rcpSatu(id, on) { on ? RCP.pilih.add(id) : RCP.pilih.delete(id); _rcpGambar(); }
function _rcpKelas(kid, on) { (RCP.siswa[kid] || []).forEach((s) => (on ? RCP.pilih.add(s.id) : RCP.pilih.delete(s.id))); _rcpGambar(); }
function _rcpSemua(on) { RCP.kelas.filter((k) => !RCP.saring || k.id === RCP.saring).flatMap((k) => RCP.siswa[k.id] || []).forEach((s) => (on ? RCP.pilih.add(s.id) : RCP.pilih.delete(s.id))); _rcpGambar(); }
// Satu file Word berisi santri terpilih dari beberapa kelas (urut kelas, lalu urutan di kelas). Peringkat tetap dihitung per kelas.
async function _rcEksporPilihan(jenis, semester, tahun) {
  const kls = RCP.kelas.filter((k) => (RCP.siswa[k.id] || []).some((s) => RCP.pilih.has(s.id)));
  if (kls.length === 1) { const ids = RCP.siswa[kls[0].id].filter((s) => RCP.pilih.has(s.id)).map((s) => s.id); if (ids.length === 1 || ids.length === RCP.siswa[kls[0].id].length) return _rcEkspor(jenis, kls[0].id, semester, tahun, ids.length === 1 ? ids[0] : ""); }
  const data = [];
  for (const kl of kls) {
    const k = await _rcKonteks(kl.id, semester, tahun), daftar = k.siswa.filter((s) => RCP.pilih.has(s.id));
    if (jenis === "pkbm") daftar.forEach((s) => data.push(_rcDataPkbm(k, s)));
    else { const pr = _rcPeringkat(k); daftar.forEach((s) => data.push(_rcDataDiniyyah(k, s, pr))); }
  }
  const blob = jenis === "pkbm"
    ? await _rcBuatDocx("assets/rapor/cetakan-pkbm.docx", data, _rcIsiPkbm(semester), { footerNama: true })
    : await _rcBuatDocx("assets/rapor/cetakan-diniyyah.docx", data, (w, d) => { _rcBarisUlang(w, "d", d.d.map(({ v, ...x }) => x)); _rcIsi(w, d.peta); _rcRapikanTtdAr(w, d.peta); });
  const label = kls.length === 1 ? _rcKelasRomawi(kls[0].nama_kelas) : kls.map((k) => _rcKelasRomawi(k.nama_kelas)).join("-");
  _rcUnduh(blob, `Rapor_${jenis === "pkbm" ? "PKBM" : "Diniyyah"}_${label}_${data.length}_santri_${semester}_${tahun.replace("/", "-")}.docx`);
  return data.length;
}

// ── Penyunting nama Arab (santri sekelas + wali kelas + mudir + mapel diniyyah) ──
async function bukaNamaArab(kelasId) {
  const kpl = njKp("mushaf", t("rjArJ"), t("rjArK")); njLukis("arab", kpl + loadingHTML());
  let siswa; try { await ensureLookups(); await _rcAmbilArab(true); siswa = await apiGetSiswaByKelas(kelasId); } catch (e) { toast(brT("njGagal", e.message || e), "err"); if (njAda("arab")) closeModal(); return; }
  if (!njAda("arab")) return;
  const wali = guruWaliKelasDari(kelasId), mapelD = (LOOKUP.mapel || []).filter((m) => m.masuk_diniyyah);
  const baris = (id, label, nilai, latin, jenis) => `<div class="rj-ar"><label for="ra-${jenis}-${id}">${label}</label><input id="ra-${jenis}-${id}" class="input rc-arab" dir="rtl" lang="ar" data-jenis="${jenis}" data-id="${id}" data-latin="${escapeHtml(latin)}" value="${escapeHtml(nilai || "")}"><button type="button" class="btn btn-outline" ${latin || jenis === "mudir" ? "" : "hidden"} onclick="const i=this.previousElementSibling;i.value=_rcUsulArab(i.dataset.latin)">${t("rjUsul")}</button></div>`;
  const nm = (n, k) => `<bdi>${escapeHtml(n)}</bdi>${k ? `<small>${k}</small>` : ""}`;
  njLukis("arab", `${kpl}<section class="bd-kt3"><h4>${t("nhSiswa")} · ${_njKls((LOOKUP.kelas || []).find((k) => k.id === kelasId))}<button type="button" class="btn btn-outline btn-sm" id="rc-arab-semua">${t("rjUsulS")}</button></h4><div class="rj-ars">${siswa.map((s) => baris(s.id, nm(s.nama), RC_ARAB.siswa[s.id], s.nama, "siswa")).join("") || `<p class="hr-ket">${t("nhSiswa0")}</p>`}</div></section>
    <section class="bd-kt3"><h4>${t("rjTtd")}</h4><div class="rj-ars">${wali ? baris(wali.id, nm(wali.nama, t("njPtWl")), RC_ARAB.guru[wali.id], wali.nama, "guru") : `<p class="hr-ket nj-merah">${t("rjWali0")}</p>`}${baris("mudir", nm("", t("rjMudir")), typeof _rcMudirAr === "function" && !_rcMudirAr({}).usul ? _rcMudirAr({}).teks : "", "", "mudir")}${baris("tempat", nm("Barabai", t("rjTempat")), RC_ARAB.tempat, "Barabai", "tempat")}</div></section>
    <details class="nj-lipat bd-kt3"><summary>${brT("rjArM", mapelD.length)}</summary><div class="rj-ars">${mapelD.map((m) => baris(m.id, nm(m.nama_mapel), RC_ARAB.mapel[m.id] || RC_MAPEL_AR[m.nama_mapel.toLowerCase()] || "", "", "mapel")).join("")}</div></details>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="closeModal()">${t("njBatal")}</button><button type="button" class="btn btn-accent" id="rc-arab-ok">${t("njSimpan")}</button></div>`);
  qs("rc-arab-semua").onclick = () => qsa(".rc-arab").forEach((i) => { if (!i.value.trim() && i.dataset.latin) i.value = _rcUsulArab(i.dataset.latin); });
  qs("rc-arab-ok").onclick = async () => {
    const tb = qs("rc-arab-ok"); tb.disabled = true;
    try {
      const data = await _rcAmbilArab(true);
      qsa(".rc-arab").forEach((i) => {
        const v = i.value.trim(), j = i.dataset.jenis;
        if (j === "mudir") { data.mudir = v; data.mudirLatin = typeof _namaPejabat === "function" ? _namaPejabat({}) : ""; } else if (j === "tempat") data.tempat = v || "بارابي";
        else if (v) data[j][i.dataset.id] = v; else delete data[j][i.dataset.id];
      });
      await _kvSimpan("rapor:arab", data); RC_ARAB = data; toast(t("rjArOk"), "ok"); closeModal();
    } catch (e) { toast(brT("njGagal", e.message || e), "err"); tb.disabled = false; }
  };
}

// ── SATU pembuat file rapor untuk semua tombol ekspor (wali kelas, Rapor Umum, Rapor Diniyyah, admin) ──
async function _rcEkspor(jenis, kelasId, semester, tahun, satu) {
  const k = await _rcKonteks(kelasId, semester, tahun);
  const daftar = satu ? k.siswa.filter((s) => s.id === satu) : k.siswa;
  let blob;
  if (jenis === "pkbm") blob = await _rcBuatDocx("assets/rapor/cetakan-pkbm.docx", daftar.map((s) => _rcDataPkbm(k, s)), _rcIsiPkbm(semester), { footerNama: true });
  else {
    const pr = _rcPeringkat(k);
    blob = await _rcBuatDocx("assets/rapor/cetakan-diniyyah.docx", daftar.map((s) => _rcDataDiniyyah(k, s, pr)), (w, d) => { _rcBarisUlang(w, "d", d.d.map(({ v, ...x }) => x)); _rcIsi(w, d.peta); _rcRapikanTtdAr(w, d.peta); });
  }
  const nama = `Rapor_${jenis === "pkbm" ? "PKBM" : "Diniyyah"}_${(satu ? daftar[0].nama : _rcKelasRomawi(k.kelas.nama_kelas) + "_semua").replace(/\s+/g, "_")}_${semester}_${tahun.replace("/", "-")}.docx`;
  _rcUnduh(blob, nama);
  return daftar.length;
}
// Tombol lama diarahkan ke format sekolah yang sama
eksporRaporKelas = async function () {
  const c = RAPOR_WK_CACHE; if (!c) { toast(t("njPilihKls"), "err"); return; }
  setGlobalLoading(true, t("rjSusun"));
  try { const n = await _rcEkspor("pkbm", c.kelasId, c.semester, c.tahun, ""); toast(brT("rjCtOk", n), "ok"); }
  catch (e) { console.error(e); toast(brT("njGagal", e.message), "err"); } finally { setGlobalLoading(false); }
};
async function _rcEksporSatu(prefix, jenis) {
  const kelasId = qs(prefix + "-kelas")?.value, sid = qs(prefix + "-siswa")?.value; if (!kelasId || !sid) { toast(t("nhPilihS"), "err"); return; }
  setGlobalLoading(true, t("rjSusun"));
  try { await _rcEkspor(jenis, kelasId, qs(prefix + "-semester").value, qs(prefix + "-tahun").value, sid); toast(brT("rjCtOk", 1), "ok"); }
  catch (e) { console.error(e); toast(brT("njGagal", e.message), "err"); } finally { setGlobalLoading(false); }
}
eksporRaporUmum = function () { return _rcEksporSatu("ru", "pkbm"); };
