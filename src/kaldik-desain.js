// ============================================================
//  STUDIO DESAIN KALDIK (Tahap 1) — tema siap pakai, font, warna & gaya, PER SEMESTER.
//  Disimpan di kuliah_pengaturan (kunci "kaldik:desain:ganjil" / "kaldik:desain:genap").
//  Diterapkan lewat CSS variable pada #page-kaldik → kalender di halaman sekaligus jadi
//  pratinjau langsung (panel studio menempel di kanan, halaman tetap terlihat).
// ============================================================
const KD_FONT = {
  "Plus Jakarta Sans": "'Plus Jakarta Sans',sans-serif", Poppins: "'Poppins',sans-serif", Montserrat: "'Montserrat',sans-serif",
  Oswald: "'Oswald',sans-serif", "Bebas Neue": "'Bebas Neue',sans-serif", Anton: "'Anton',Impact,sans-serif",
  "Playfair Display": "'Playfair Display',serif", Georgia: "Georgia,'Times New Roman',serif", Amiri: "'Amiri',serif",
  "Great Vibes": "'Great Vibes',cursive", "Dancing Script": "'Dancing Script',cursive", Pacifico: "'Pacifico',cursive",
  Satisfy: "'Satisfy',cursive", Lobster: "'Lobster',cursive",
};
const KD_FONT_URL = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&family=Montserrat:wght@500;700;800&family=Oswald:wght@500;700&family=Bebas+Neue&family=Anton&family=Great+Vibes&family=Dancing+Script:wght@600;700&family=Pacifico&family=Satisfy&family=Lobster&display=swap";
// Bawaan per semester (Ganjil = tampilan asli aplikasi; Genap = krem klasik)
const KD_BAWAAN = {
  ganjil: { tema: "asli", judulBulan: "ikon", sel: "polos", legenda: "titik", judulSmt: false },
  genap: { tema: "krem", judulBulan: "kapital", sel: "gradasi", legenda: "kotak", judulSmt: true },
};
const KD_TEMA = {
  asli: { nama: "Bawaan Aplikasi", ikon: "🌙", d: { judulBulan: "ikon", sel: "polos", legenda: "titik", judulSmt: false } },
  krem: { nama: "Krem Klasik", ikon: "📜", d: { judulBulan: "kapital", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#F6F1E6", kartuBg: "#FBF7EE", kartuBorder: "#E6D9C3", radius: 6, bulanWarna: "#2b2118", hariBg: "#E6D9C3", hariWarna: "#3b2f22", fontBulan: "Plus Jakarta Sans", fontAngka: "Georgia", fontLegenda: "Georgia", fontBesar: "Anton", fontSkrip: "Great Vibes", warnaBesar: "#4A3B2A", warnaSkrip: "#D4A24C", pitaBg: "#8B6B3E" } },
  hitam: { nama: "Modern Hitam", ikon: "🖤", d: { judulBulan: "pita", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#F3F4F6", kartuBg: "#FFFFFF", kartuBorder: "#E5E7EB", radius: 16, bulanWarna: "#111111", hariBg: "#ECEEF2", hariWarna: "#1F2937", fontBulan: "Poppins", fontAngka: "Poppins", fontLegenda: "Oswald", fontBesar: "Anton", fontSkrip: "Great Vibes", warnaBesar: "#2B2B2B", warnaSkrip: "#A3E635", pitaBg: "#111111" } },
  hijau: { nama: "Hijau Segar", ikon: "🌿", d: { judulBulan: "pita", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#DCFCE7", kartuBg: "#F0FDF4", kartuBorder: "#86EFAC", radius: 14, bulanWarna: "#166534", hariBg: "#4ADE80", hariWarna: "#14532D", fontBulan: "Bebas Neue", fontAngka: "Poppins", fontLegenda: "Poppins", fontBesar: "Bebas Neue", fontSkrip: "Pacifico", warnaBesar: "#14532D", warnaSkrip: "#65A30D", pitaBg: "#15803D" } },
  biru: { nama: "Biru Elegan", ikon: "💙", d: { judulBulan: "kapital", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#EFF6FF", kartuBg: "#FFFFFF", kartuBorder: "#BFDBFE", radius: 12, bulanWarna: "#1E3A8A", hariBg: "#1E3A8A", hariWarna: "#FFFFFF", fontBulan: "Montserrat", fontAngka: "Montserrat", fontLegenda: "Montserrat", fontBesar: "Playfair Display", fontSkrip: "Dancing Script", warnaBesar: "#1E3A8A", warnaSkrip: "#60A5FA", pitaBg: "#1E40AF" } },
  emas: { nama: "Emas Islami", ikon: "🕌", d: { judulBulan: "kapital", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#0F3D2E", kartuBg: "#FFFBEB", kartuBorder: "#D4AF37", radius: 10, bulanWarna: "#7C5A10", hariBg: "#0F3D2E", hariWarna: "#FDE68A", fontBulan: "Playfair Display", fontAngka: "Georgia", fontLegenda: "Georgia", fontBesar: "Playfair Display", fontSkrip: "Great Vibes", warnaBesar: "#0F3D2E", warnaSkrip: "#D4AF37", pitaBg: "#B8860B" } },
  pastel: { nama: "Pastel Lembut", ikon: "🌸", d: { judulBulan: "kapital", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#FDF2F8", kartuBg: "#FFFFFF", kartuBorder: "#FBCFE8", radius: 18, bulanWarna: "#9D174D", hariBg: "#FCE7F3", hariWarna: "#831843", fontBulan: "Poppins", fontAngka: "Poppins", fontLegenda: "Poppins", fontBesar: "Lobster", fontSkrip: "Satisfy", warnaBesar: "#9D174D", warnaSkrip: "#A78BFA", pitaBg: "#DB2777" } },
  ramadhan: { nama: "Ramadhan", ikon: "🌙", d: { judulBulan: "pita", sel: "gradasi", legenda: "kotak", judulSmt: true, halBg: "#1E1B4B", kartuBg: "#FFFFFF", kartuBorder: "#C4B5FD", radius: 14, bulanWarna: "#312E81", hariBg: "#4C1D95", hariWarna: "#FDE68A", fontBulan: "Oswald", fontAngka: "Poppins", fontLegenda: "Poppins", fontBesar: "Anton", fontSkrip: "Great Vibes", warnaBesar: "#312E81", warnaSkrip: "#F59E0B", pitaBg: "#6D28D9" } },
};
KD_BAWAAN.genap = Object.assign({ tema: "krem" }, KD_TEMA.krem.d);
const KD_DESAIN = { ganjil: null, genap: null };
let _KD_DRAFT = null, _KD_SIMPANAN = null, _KD_RIWAYAT = [], _KD_MAJU = [], _KD_TEMPLATE = [], _KD_VERSI = [], _KD_BINGKAI = "", _KD_PIPET = [];
const KD_WARNA_JENIS = { libur: "#EF4444", ujian: "#7C3AED", semester: "#F59E0B", agenda: "#10B981" };

function _kdSemester() { return typeof KALDIK_SEMESTER !== "undefined" ? KALDIK_SEMESTER : "ganjil"; }
function _kdAktif() { return _KD_DRAFT || KD_DESAIN[_kdSemester()] || KD_BAWAAN[_kdSemester()]; }
function _kdOpsi(k) { const d = _kdAktif(); return d[k] != null ? d[k] : KD_BAWAAN[_kdSemester()][k]; }
async function _kdMuat(smt) {
  if (KD_DESAIN[smt]) return KD_DESAIN[smt];
  try { const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "kaldik:desain:" + smt).maybeSingle(); KD_DESAIN[smt] = Object.assign({}, KD_BAWAAN[smt], (r.data && r.data.nilai) || {}); }
  catch (e) { KD_DESAIN[smt] = Object.assign({}, KD_BAWAAN[smt]); }
  return KD_DESAIN[smt];
}
function _kdMuatFont() {
  if (document.getElementById("kd-font")) return;
  const l = document.createElement("link"); l.id = "kd-font"; l.rel = "stylesheet"; l.href = KD_FONT_URL; document.head.appendChild(l);
}
// Pasang variabel CSS desain ke halaman Kaldik (dipanggil setiap render & setiap perubahan di studio)
function _kdTerapkan() {
  const pg = document.getElementById("page-kaldik"); if (!pg) return;
  const d = _kdAktif(), set = (k, v) => v ? pg.style.setProperty(k, v) : pg.style.removeProperty(k);
  const custom = d.tema && d.tema !== "asli";
  pg.classList.toggle("kd-custom", !!custom);
  if (custom) _kdMuatFont();
  set("--kd-hal-bg", custom && d.halBg); set("--kd-kartu-bg", custom && d.kartuBg); set("--kd-kartu-border", custom && d.kartuBorder);
  set("--kd-radius", custom && d.radius != null ? d.radius + "px" : "");
  set("--kd-bulan-warna", custom && d.bulanWarna); set("--kd-hari-bg", custom && d.hariBg); set("--kd-hari-warna", custom && d.hariWarna);
  set("--kd-font-bulan", custom && KD_FONT[d.fontBulan]); set("--kd-font-angka", custom && KD_FONT[d.fontAngka]); set("--kd-font-legenda", custom && KD_FONT[d.fontLegenda]);
  set("--kd-font-besar", custom && KD_FONT[d.fontBesar]); set("--kd-font-skrip", custom && KD_FONT[d.fontSkrip]);
  set("--kd-warna-besar", custom && d.warnaBesar); set("--kd-warna-skrip", custom && d.warnaSkrip); set("--kd-pita-bg", custom && d.pitaBg);
  pg.dataset.kdBulan = _kdOpsi("judulBulan");
  // Tahap 2: ornamen sudut, bentuk sel, jumlah kolom, posisi keterangan, filter foto kop
  set("--kd-ornamen", custom && d.ornamen && d.ornamen !== "none" ? JSON.stringify(d.ornamen) : "");
  set("--kd-sel-radius", custom && d.bentukSel ? ({ kotak: "2px", bulat: "8px", lingkaran: "50%" }[d.bentukSel]) : "");
  set("--kd-kolom", d.kolom ? "repeat(" + d.kolom + ",1fr)" : "");
  set("--kd-angka-px", d.ukuranAngka ? d.ukuranAngka + "px" : ""); set("--kd-leg-px", d.ukuranLegenda ? d.ukuranLegenda + "px" : "");
  pg.dataset.kdLegenda = _kdOpsi("posLegenda") || "bulan";
  pg.dataset.kdKolom = String(d.kolom || 3);
  const hd = document.getElementById("kaldik-header");
  if (hd) {
    const f = custom ? (d.filterFoto || "tanpa") : "tanpa";
    const mode = { tanpa: "", gelap: "multiply", terang: "screen", sepia: "multiply", hitamputih: "luminosity", duotone: "multiply" }[f] || "";
    const warna = { gelap: "#6b6b6b", terang: "#9a9a9a", sepia: "#e2c48f", hitamputih: "#808080", duotone: d.pitaBg || "#8B6B3E" }[f] || "";
    hd.style.backgroundBlendMode = mode && hd.style.backgroundImage ? "normal, " + mode : "";
    hd.style.backgroundColor = mode && hd.style.backgroundImage ? warna : "";
  }
}

// ── Panel Studio ──
async function bukaStudioKaldik() {
  if (!isAdmin()) { toast(t("hanyaAdminHapus"), "err"); return; }
  const smt = _kdSemester();
  await _kdMuat(smt); _kdMuatFont();
  _KD_SIMPANAN = JSON.parse(JSON.stringify(KD_DESAIN[smt]));
  _KD_DRAFT = JSON.parse(JSON.stringify(KD_DESAIN[smt]));
  _KD_RIWAYAT = []; _KD_MAJU = [];
  try { const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "kaldik:template").maybeSingle(); _KD_TEMPLATE = (r.data && r.data.nilai) || []; } catch (e) { _KD_TEMPLATE = []; }
  let p = document.getElementById("kd-studio");
  if (!p) { p = document.createElement("aside"); p.id = "kd-studio"; document.body.appendChild(p); }
  document.body.classList.add("kd-studio-buka");
  try { const w = +localStorage.getItem("kdStudioW"); if (w >= 300) document.body.style.setProperty("--kd-studio-w", w + "px"); } catch (e) {}
  try { const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "kaldik:versi:" + smt).maybeSingle(); _KD_VERSI = (r.data && r.data.nilai) || []; } catch (e) { _KD_VERSI = []; } // halaman menyempit di samping panel (seperti DevTools), tidak tertimpa
  _kdGambarPanel();
}
function _kdGambarPanel() {
  const p = document.getElementById("kd-studio"); if (!p) return;
  const d = _KD_DRAFT, smt = _kdSemester();
  const pilihFont = (k, label, kelompok) => `<label class="kd-f"><span>${label}</span><select data-k="${k}">${Object.keys(KD_FONT).filter((f) => !kelompok || kelompok.includes(f)).map((f) => `<option value="${f}" style="font-family:${KD_FONT[f]}"${d[k] === f ? " selected" : ""}>${f}</option>`).join("")}</select></label>`;
  const warna = (k, label) => `<label class="kd-w"><input type="color" data-k="${k}" value="${d[k] || "#ffffff"}"/><span>${label}</span></label>`;
  const pilih = (k, label, opsi) => `<label class="kd-f"><span>${label}</span><select data-k="${k}">${opsi.map(([v, l]) => `<option value="${v}"${String(d[k]) === String(v) ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
  const skrip = ["Great Vibes", "Dancing Script", "Pacifico", "Satisfy", "Lobster"];
  const asli = !d.tema || d.tema === "asli";
  p.innerHTML = `<div class="kd-geser" title="Tarik untuk mengubah lebar panel"></div><div class="kd-h"><b>🖌️ Studio Desain · ${smt === "genap" ? "Genap" : "Ganjil"}</b><span class="kd-ur"><button type="button" onclick="_kdPratinjauPenuh(true)" title="Pratinjau penuh (sembunyikan panel)">🖥️</button><button type="button" onclick="_kdUrung()" title="Urungkan (Ctrl+Z)"${_KD_RIWAYAT.length ? "" : " disabled"}>↶</button><button type="button" onclick="_kdUlang()" title="Ulangi (Ctrl+Y)"${_KD_MAJU.length ? "" : " disabled"}>↷</button><button type="button" onclick="tutupStudioKaldik(false)" title="Tutup tanpa menyimpan">✕</button></span></div>
    <div class="kd-isi">
      <div class="kd-sec">🎨 Tema siap pakai</div>
      <div class="kd-tema">${Object.entries(KD_TEMA).map(([k, tm]) => `<button type="button" class="${d.tema === k ? "on" : ""}" onclick="_kdPilihTema('${k}')" style="--a:${tm.d.halBg || "#e5e7eb"};--b:${tm.d.hariBg || "#2563eb"}"><i></i><span>${tm.ikon} ${tm.nama}</span></button>`).join("")}</div>
      <div class="kd-sec">⭐ Template saya</div>
      <div class="kd-tpl">${_KD_TEMPLATE.length ? _KD_TEMPLATE.map((tp) => `<div class="kd-tpl-i"><button type="button" onclick="_kdPakaiTemplate('${tp.id}')" style="--a:${tp.d.halBg || "#e5e7eb"};--b:${tp.d.hariBg || "#2563eb"}"><i></i><span>${escapeHtml(tp.nama)}</span></button><button type="button" class="kd-tpl-x" title="Hapus template" onclick="_kdHapusTemplate('${tp.id}')">✕</button></div>`).join("") : `<p class="kd-ket">Belum ada. Simpan desain yang Anda suka supaya bisa dipakai lagi tahun depan.</p>`}</div>
      <div class="kd-baris"><button type="button" class="btn btn-ghost" onclick="_kdSimpanTemplate()">⭐ Simpan desain ini sebagai template</button><button type="button" class="btn btn-ghost" onclick="_kdSalinSemester()">📋 Salin dari Semester ${smt === "genap" ? "Ganjil" : "Genap"}</button></div>
      <div class="kd-sec">✨ Rapikan Otomatis</div>
      <button type="button" class="btn btn-accent kd-lebar" onclick="_kdRapikan()">✨ Rapikan Tampilan (Saran Terbaik)</button>
      <p class="kd-ket">Sekali klik: 4 bulan per baris, keterangan digabung, warna seragam per kategori, angka lebih besar & mudah dibaca.</p>
      ${d.tema === "dunia" ? `<div class="kd-sec">🌍 Tema Kelas Dunia</div>
      ${pilih("dnWarna", "Warna agenda", [["kategori", "Seragam per kategori (Libur merah, Ujian oranye, Rapat ungu, …) + Kunci Warna"], ["pilihan", "Ikuti warna yang dipilih saat menambah agenda"]])}
      ${d.dnWarna !== "pilihan" ? `<p class="kd-ket">Ganti warna tiap kategori (latar lembut & angka otomatis menyesuaikan):</p><div class="kd-wgrid">${Object.entries(KD_DN_K).map(([kk, v]) => `<label class="kd-w"><input type="color" data-kk="${kk}" value="${((d.dnKatWarna || {})[kk] || v.fg).toLowerCase()}"/><span>${v.n}</span></label>`).join("")}</div><button type="button" class="btn btn-accent kd-lebar" onclick="_kdDnPaduan()">🎨 Pakai Paduan Warna Siap Pakai</button><button type="button" class="btn btn-ghost kd-lebar" onclick="_kdDnWarnaBawaan()">↺ Kembalikan Warna Kategori Bawaan</button>` : ""}
      ${pilih("kopFoto", "Foto kop (diatur lewat tombol 🎨 di samping Studio Desain)", [["penuh", "Foto penuh di belakang kop + panel putih"], ["strip", "Foto sebagai pita di atas kop"], ["tanpa", "Tanpa foto (kop putih bersih)"]])}
      ${pilih("geserHijri", "Tanggal Hijriah (sesuaikan dengan ketetapan Kemenag)", [["0", "Sesuai hitungan (Ummul Qura)"], ["-1", "Mundur 1 hari"], ["1", "Maju 1 hari"]])}
      <label class="kd-f"><span>Tautan untuk kode QR (kosongkan bila tidak perlu)</span><input data-k="qrLink" value="${escapeHtml(d.qrLink || "")}" placeholder="https://..."/></label>
      <label class="kd-f"><span>Alamat lembaga (kaki halaman)</span><textarea data-k="alamatKop" rows="2">${escapeHtml(d.alamatKop || "")}</textarea></label>
      <p class="kd-ket">Tanda tangan & motto diatur di bagian Teks bebas di bawah. Pilihan huruf & warna tidak dipakai tema ini.</p>` : ""}
      <div class="kd-sec">📅 Isi & Ukuran Kalender</div>
      <label class="kd-cek"><input type="checkbox" data-k="warnaSeragam"${d.warnaSeragam ? " checked" : ""}/> Warna seragam per kategori (Libur merah, Sumatif oranye, Perpulangan hijau, Rapor biru, Rapat ungu, Hari Besar Islam cokelat) + Kunci Warna</label>
      ${pilih("selGanda", "Tanggal berisi 2 agenda atau lebih", [["belah", "Campur warna (dibelah miring)"], ["titik", "Warna agenda utama + titik kecil"]])}
      <label class="kd-f"><span>Ukuran angka tanggal: <b>${d.ukuranAngka ?? 10}px</b></span><input type="range" min="8" max="22" data-k="ukuranAngka" value="${d.ukuranAngka ?? 10}"/></label>
      <label class="kd-f"><span>Ukuran tulisan keterangan: <b>${d.ukuranLegenda ?? 10}px</b></span><input type="range" min="8" max="16" data-k="ukuranLegenda" value="${d.ukuranLegenda ?? 10}"/></label>
      ${smt === "genap" ? pilih("tujuhBulan", "Jumlah bulan tampil", [["ya", "7 bulan (Januari–Juli)"], ["tidak", "6 bulan (Januari–Juni)"]]) : ""}
      ${pilih("kolom", "Susunan bulan (layar lebar & ekspor)", [["3", "3 per baris (3 + 3 + 2)"], ["4", "4 per baris (4 + 4) — cocok untuk 7 bulan + rekap"], ["2", "2 per baris (2 × 4)"]])}
      ${pilih("hariSekolah", "Hari sekolah", [["6", "Senin–Sabtu"], ["5", "Senin–Jumat"]])}
      <label class="kd-cek"><input type="checkbox" data-k="tampilHE"${d.tampilHE !== false ? " checked" : ""}/> Tampilkan jumlah hari efektif (per bulan & rekap semester)</label>
      <p class="kd-ket">Hari efektif = hari sekolah dikurangi tanggal berjenis Libur. Minggu selalu libur.</p>
      ${asli ? `<p class="kd-ket">Tema "Bawaan Aplikasi" memakai tampilan asli. Pilih tema lain untuk mengatur font & warna.</p>` : `
      <div class="kd-sec">🔤 Huruf</div>
      ${pilihFont("fontBesar", "Judul besar \"Semester\"")}${pilihFont("fontSkrip", "Tulisan sambung (Ganjil/Genap)", skrip)}${pilihFont("fontBulan", "Nama bulan")}${pilihFont("fontAngka", "Angka tanggal")}${pilihFont("fontLegenda", "Keterangan kegiatan")}
      <div class="kd-sec">🌈 Warna</div>
      <div class="kd-wgrid">${warna("halBg", "Latar halaman")}${warna("kartuBg", "Kartu bulan")}${warna("kartuBorder", "Bingkai kartu")}${warna("bulanWarna", "Judul bulan")}${warna("hariBg", "Pita nama hari")}${warna("hariWarna", "Teks nama hari")}${warna("warnaBesar", "Tulisan \"Semester\"")}${warna("warnaSkrip", "Tulisan sambung")}${warna("pitaBg", "Pita periode")}</div>
      <div class="kd-sec">🧱 Gaya</div>
      ${pilih("judulBulan", "Judul bulan", [["ikon", "Ikon + nama (bawaan)"], ["pita", "Pita gelap, nama miring"], ["kapital", "KAPITAL di tengah"]])}
      ${pilih("sel", "Warna tanggal kegiatan", [["gradasi", "Gradasi lembut"], ["polos", "Polos"]])}
      ${pilih("legenda", "Keterangan", [["kotak", "Kotak berisi tanggal"], ["titik", "Titik warna"]])}
      <label class="kd-f"><span>Sudut kartu: <b>${d.radius ?? 12}px</b></span><input type="range" min="0" max="26" data-k="radius" value="${d.radius ?? 12}"/></label>
      <label class="kd-cek"><input type="checkbox" data-k="judulSmt"${d.judulSmt ? " checked" : ""}/> Tampilkan judul besar "Semester ${smt === "genap" ? "Genap" : "Ganjil"}" di kop</label>
      <div class="kd-sec">✨ Hiasan & tata letak</div>
      ${pilih("ornamen", "Ornamen sudut kartu", [["none", "Tanpa ornamen"], ["✦", "✦ Bintang"], ["❀", "❀ Bunga"], ["۞", "۞ Bintang Islami"], ["✿", "✿ Bunga kecil"], ["☾", "☾ Bulan sabit"], ["❖", "❖ Wajik"]])}
      ${pilih("bentukSel", "Bentuk tanggal kegiatan", [["bulat", "Membulat"], ["kotak", "Kotak tegas"], ["lingkaran", "Lingkaran"]])}
      ${pilih("posLegenda", "Letak keterangan kegiatan", [["bulan", "Di bawah tiap bulan"], ["gabung", "Digabung di bawah kalender"]])}
      ${pilih("filterFoto", "Filter foto kop", [["tanpa", "Asli"], ["gelap", "Lebih gelap"], ["terang", "Lebih terang"], ["sepia", "Hangat (sepia)"], ["hitamputih", "Hitam-putih"], ["duotone", "Duotone warna pita"]])}
      <div class="kd-sec">✍️ Teks bebas</div>
      <label class="kd-f"><span>Motto / ayat / hadits (tampil di atas kalender)</span><textarea data-k="teksMotto" rows="2" placeholder="mis. وَقُلْ رَبِّ زِدْنِي عِلْمًا — Ya Rabb, tambahkanlah ilmu kepadaku">${escapeHtml(d.teksMotto || "")}</textarea></label>
      <label class="kd-cek"><input type="checkbox" data-k="ttdTampil"${d.ttdTampil ? " checked" : ""}/> Tampilkan tanda tangan di bawah kalender</label>
      ${d.ttdTampil ? `<label class="kd-f"><span>Tempat & tanggal</span><input data-k="ttdKota" value="${escapeHtml(d.ttdKota || "")}" placeholder="Barabai, 1 Januari 2027"/></label>
      <label class="kd-f"><span>Jabatan</span><input data-k="ttdJabatan" value="${escapeHtml(d.ttdJabatan || "Kepala Sekolah")}"/></label>
      <label class="kd-f"><span>Nama</span><input data-k="ttdNama" value="${escapeHtml(d.ttdNama || "")}" placeholder="Nama penandatangan"/></label>` : ""}`}
      ${asli ? "" : `
      <div class="kd-sec">🪄 Palet otomatis</div>
      <div class="kd-baris2"><input type="color" id="kd-utama" value="${d.hariBg || "#2563eb"}" title="Warna utama"/><button type="button" class="btn btn-ghost" onclick="_kdPaletDari('mono')">Monokrom</button><button type="button" class="btn btn-ghost" onclick="_kdPaletDari('kompl')">Komplementer</button><button type="button" class="btn btn-ghost" onclick="_kdPaletDari('analog')">Analog</button></div>
      <p class="kd-ket">Pilih satu warna utama, lalu satu klik — semua warna kartu, pita hari, judul & tulisan diselaraskan.</p>
      <button type="button" class="btn btn-ghost kd-lebar" onclick="_kdPipetFoto()">🎯 Ambil warna dari foto kop</button>
      <div id="kd-pipet">${_KD_PIPET.length ? `<div class="kd-pipet-w">${_KD_PIPET.map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</div><button type="button" class="btn btn-accent kd-lebar" onclick="_kdTerapPipet()">Terapkan warna foto sebagai palet</button>` : ""}</div>
      <div class="kd-sec">🏷️ Warna per jenis kegiatan</div>
      <label class="kd-cek"><input type="checkbox" data-k="warnaJenisAktif"${d.warnaJenisAktif ? " checked" : ""}/> Warnai tanggal otomatis berdasarkan jenis kegiatan</label>
      ${d.warnaJenisAktif ? `<div class="kd-wgrid">${[["libur", "Libur"], ["ujian", "Ujian"], ["semester", "Semester"], ["agenda", "Agenda"]].map(([j, l]) => `<label class="kd-w"><input type="color" data-kj="${j}" value="${(d.warnaJenis || {})[j] || KD_WARNA_JENIS[j]}"/><span>${l}</span></label>`).join("")}</div>` : ""}
      <div class="kd-sec">📐 Bingkai pratinjau ekspor</div>
      <label class="kd-f"><span>Tampilkan batas kertas di halaman (tidak disimpan)</span><select id="kd-bingkai">${[["", "Tanpa bingkai"]].concat(Object.entries(KD_UKURAN).filter(([k]) => k !== "asli").map(([k, v]) => [k, v[0]])).map(([k, l]) => `<option value="${k}"${_KD_BINGKAI === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>`}
      <div class="kd-sec">🔗 Bagikan desain</div>
      <div class="kd-baris2"><button type="button" class="btn btn-ghost" onclick="_kdSalinKode()">📋 Salin kode desain</button><button type="button" class="btn btn-ghost" onclick="_kdTempelKode()">📥 Tempel kode</button></div>
      <div class="kd-sec">🕘 Riwayat versi</div>
      <div class="kd-versi">${_KD_VERSI.length ? _KD_VERSI.map((v, i) => `<div><span>${new Date(v.t).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} · ${escapeHtml((KD_TEMA[v.d.tema] || {}).nama || v.d.tema || "-")}</span><button type="button" class="btn btn-ghost" onclick="_kdPulihkanVersi(${i})">Pulihkan</button></div>`).join("") : `<p class="kd-ket">Setiap kali disimpan, versi sebelumnya tercatat di sini.</p>`}</div>
    </div>
    <div class="kd-aksi"><button type="button" class="btn btn-ghost" onclick="_kdReset()">↺ Bawaan</button><button type="button" class="btn btn-outline" onclick="tutupStudioKaldik(false)">Batal</button><button type="button" class="btn btn-accent" onclick="simpanStudioKaldik()">💾 Simpan</button></div>`;
  p.querySelectorAll("[data-kj]").forEach((el) => {
    el.addEventListener("focus", () => _kdCatatRiwayat());
    el.addEventListener("input", () => { _KD_DRAFT.warnaJenis = Object.assign({}, KD_WARNA_JENIS, _KD_DRAFT.warnaJenis || {}, { [el.dataset.kj]: el.value }); clearTimeout(_kdTRender); _kdTRender = setTimeout(() => renderKaldik(), 150); });
  });
  p.querySelectorAll("[data-kk]").forEach((el) => {
    el.addEventListener("focus", () => _kdCatatRiwayat());
    el.addEventListener("input", () => { _KD_DRAFT.dnKatWarna = Object.assign({}, _KD_DRAFT.dnKatWarna || {}, { [el.dataset.kk]: el.value }); clearTimeout(_kdTRender); _kdTRender = setTimeout(() => renderKaldik(), 150); });
  });
  const bk = p.querySelector("#kd-bingkai"); if (bk) bk.onchange = () => { _KD_BINGKAI = bk.value; _kdGambarBingkai(); };
  _kdPasangGeser(p.querySelector(".kd-geser"));
  p.querySelectorAll("[data-k]").forEach((el) => {
    const ev = el.type === "range" || el.type === "color" || el.tagName === "TEXTAREA" || el.type === "text" || (el.tagName === "INPUT" && !el.type) ? "input" : "change";
    el.addEventListener("focus", () => _kdCatatRiwayat(), { once: false });
    el.addEventListener(ev, () => {
      const k = el.dataset.k;
      _KD_DRAFT[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? +el.value : el.value;
      if (el.type === "range") { const b = el.previousElementSibling?.querySelector("b"); if (b) b.textContent = el.value + "px"; }
      _kdPratinjau(k);
    });
  });
}
// warna & font cukup ganti variabel; gaya struktur (judul bulan, sel, keterangan, judul semester) perlu render ulang
let _kdTRender = null;
function _kdPratinjau(k) {
  _kdTerapkan();
  if (k && _kdDuniaAktif()) { if (k === "ttdTampil" || k === "dnWarna") _kdGambarPanel(); clearTimeout(_kdTRender); _kdTRender = setTimeout(() => renderKaldik(), 150); return; }
  if (k === "ttdTampil" || k === "warnaJenisAktif") _kdGambarPanel();
  if (k === "warnaJenisAktif") { clearTimeout(_kdTRender); _kdTRender = setTimeout(() => renderKaldik(), 120); return; }
  if (["posLegenda", "teksMotto", "ttdTampil", "ttdKota", "ttdJabatan", "ttdNama"].includes(k)) { _kdTambahan(document.getElementById("kaldik-grid")); return; }
  if (!k || ["judulBulan", "sel", "legenda", "judulSmt", "tujuhBulan", "hariSekolah", "tampilHE", "warnaSeragam", "selGanda", "dnWarna"].includes(k)) { clearTimeout(_kdTRender); _kdTRender = setTimeout(() => renderKaldik(), 120); }
}
function _kdPilihTema(k) {
  _kdCatatRiwayat();
  _KD_DRAFT = Object.assign({}, KD_BAWAAN[_kdSemester()], KD_TEMA[k].d, { tema: k });
  if (k === "asli") _KD_DRAFT = Object.assign({}, KD_BAWAAN.ganjil, { tema: "asli" });
  _kdGambarPanel(); _kdPratinjau();
}
function _kdReset() { _kdCatatRiwayat(); _KD_DRAFT = JSON.parse(JSON.stringify(KD_BAWAAN[_kdSemester()])); _kdGambarPanel(); _kdPratinjau(); }
function tutupStudioKaldik(simpan) {
  if (!simpan && _KD_SIMPANAN) KD_DESAIN[_kdSemester()] = _KD_SIMPANAN;
  _KD_DRAFT = null; _KD_SIMPANAN = null;
  document.getElementById("kd-studio")?.remove();
  document.body.classList.remove("kd-studio-buka", "kd-studio-sembunyi");
  document.getElementById("kd-balik")?.remove(); _KD_BINGKAI = ""; _KD_PIPET = []; document.querySelectorAll(".kd-bingkai").forEach((x) => x.remove());
  _kdTerapkan(); renderKaldik();
}
async function simpanStudioKaldik() {
  const smt = _kdSemester(), nilai = JSON.parse(JSON.stringify(_KD_DRAFT));
  try {
    const { error } = await supa.from("kuliah_pengaturan").upsert({ kunci: "kaldik:desain:" + smt, nilai });
    if (error) throw error;
    const lama = _KD_SIMPANAN;
    if (lama && lama.tema && JSON.stringify(lama) !== JSON.stringify(nilai)) {
      try { _KD_VERSI.unshift({ t: Date.now(), d: lama }); _KD_VERSI = _KD_VERSI.slice(0, 15); await supa.from("kuliah_pengaturan").upsert({ kunci: "kaldik:versi:" + smt, nilai: _KD_VERSI }); } catch (e) { console.warn("Gagal mencatat versi:", e); }
    }
    KD_DESAIN[smt] = nilai; _KD_SIMPANAN = null;
    toast(`Desain Semester ${smt === "genap" ? "Genap" : "Ganjil"} tersimpan ✓`, "ok");
    tutupStudioKaldik(true);
  } catch (e) { toast("Gagal menyimpan desain: " + (e.message || e), "err"); }
}

// ── Tahap 2: motto di atas kalender, keterangan gabungan, tanda tangan di bawah (ikut ekspor gambar) ──
function _kdTambahan(gridEl) {
  if (!gridEl) return;
  setTimeout(_kdGambarBingkai, 60);
  const d = _kdAktif(), custom = d.tema && d.tema !== "asli";
  gridEl.querySelectorAll(".kd-motto,.kd-legenda-gabung,.kd-ttd").forEach((x) => x.remove());
  if (!custom) return;
  if ((d.teksMotto || "").trim()) gridEl.insertAdjacentHTML("afterbegin", `<div class="kd-motto" dir="auto">${escapeHtml(d.teksMotto.trim()).replace(/\n/g, "<br/>")}</div>`);
  if (d.posLegenda === "gabung") {
    const blok = [...gridEl.querySelectorAll(".kaldik-bulan-card")].map((c) => { const lg = c.querySelector(".kaldik-legend"); return lg ? `<div class="kd-lg-bln"><b>${escapeHtml(c.querySelector(".kaldik-bulan-judul")?.textContent.replace(/\s+/g, " ").trim() || "")}</b>${lg.innerHTML}</div>` : ""; }).join("");
    if (blok) gridEl.insertAdjacentHTML("beforeend", `<div class="kd-legenda-gabung"><div class="kd-lg-judul">Keterangan Kegiatan</div><div class="kd-lg-isi">${blok}</div></div>`);
  }
  if (d.ttdTampil && (d.ttdNama || "").trim()) gridEl.insertAdjacentHTML("beforeend", `<div class="kd-ttd"><div>${escapeHtml(d.ttdKota || "")}</div><div>${escapeHtml(d.ttdJabatan || "Kepala Sekolah")}</div><div class="kd-ttd-ruang"></div><b>${escapeHtml(d.ttdNama)}</b></div>`);
}

// ── Tahap 3: urungkan/ulangi, template sendiri, salin antar semester ──
function _kdCatatRiwayat() {
  if (!_KD_DRAFT) return;
  const snap = JSON.stringify(_KD_DRAFT);
  if (_KD_RIWAYAT[_KD_RIWAYAT.length - 1] === snap) return;
  _KD_RIWAYAT.push(snap); if (_KD_RIWAYAT.length > 40) _KD_RIWAYAT.shift();
  _KD_MAJU = [];
  document.querySelectorAll("#kd-studio .kd-ur button").forEach((b, i) => { if (i === 0) b.disabled = false; if (i === 1) b.disabled = true; });
}
function _kdUrung() {
  if (!_KD_RIWAYAT.length) return;
  _KD_MAJU.push(JSON.stringify(_KD_DRAFT)); _KD_DRAFT = JSON.parse(_KD_RIWAYAT.pop());
  _kdGambarPanel(); _kdPratinjau();
}
function _kdUlang() {
  if (!_KD_MAJU.length) return;
  _KD_RIWAYAT.push(JSON.stringify(_KD_DRAFT)); _KD_DRAFT = JSON.parse(_KD_MAJU.pop());
  _kdGambarPanel(); _kdPratinjau();
}
document.addEventListener("keydown", (e) => {
  if (!document.getElementById("kd-studio") || !(e.ctrlKey || e.metaKey) || e.target.matches?.("input[type=text],textarea,input:not([type])")) return;
  const k = e.key.toLowerCase();
  if (k === "z" && !e.shiftKey) { e.preventDefault(); _kdUrung(); }
  else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); _kdUlang(); }
});
async function _kdSimpanDaftarTemplate() {
  const { error } = await supa.from("kuliah_pengaturan").upsert({ kunci: "kaldik:template", nilai: _KD_TEMPLATE });
  if (error) throw error;
}
async function _kdSimpanTemplate() {
  if (!_KD_DRAFT || !_KD_DRAFT.tema || _KD_DRAFT.tema === "asli") { toast("Pilih tema dulu (selain Bawaan Aplikasi) sebelum menyimpan template", "err"); return; }
  const nama = ((await promptTema("Nama template:", "Desain " + (_kdSemester() === "genap" ? "Genap" : "Ganjil") + " " + new Date().getFullYear())) || "").trim();
  if (!nama) return;
  try {
    _KD_TEMPLATE.unshift({ id: Date.now().toString(36), nama, d: JSON.parse(JSON.stringify(_KD_DRAFT)), t: Date.now() });
    _KD_TEMPLATE = _KD_TEMPLATE.slice(0, 20);
    await _kdSimpanDaftarTemplate();
    toast("Template \"" + nama + "\" tersimpan ⭐", "ok"); _kdGambarPanel();
  } catch (e) { toast("Gagal menyimpan template: " + (e.message || e), "err"); }
}
function _kdPakaiTemplate(id) {
  const tp = _KD_TEMPLATE.find((x) => x.id === id); if (!tp) return;
  _kdCatatRiwayat(); _KD_DRAFT = JSON.parse(JSON.stringify(tp.d));
  _kdGambarPanel(); _kdPratinjau(); toast("Template \"" + tp.nama + "\" dipakai — tekan Simpan untuk menetapkan", "info");
}
async function _kdHapusTemplate(id) {
  if (!(await konfirmasiTema("Hapus template ini?", { ikon: "🗑️", judul: "Hapus template" }))) return;
  try { _KD_TEMPLATE = _KD_TEMPLATE.filter((x) => x.id !== id); await _kdSimpanDaftarTemplate(); _kdGambarPanel(); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function _kdSalinSemester() {
  const lain = _kdSemester() === "genap" ? "ganjil" : "genap";
  const d = await _kdMuat(lain);
  if (!d || !d.tema || d.tema === "asli") { toast("Semester " + (lain === "genap" ? "Genap" : "Ganjil") + " masih memakai tampilan bawaan", "info"); return; }
  _kdCatatRiwayat(); _KD_DRAFT = JSON.parse(JSON.stringify(d));
  _kdGambarPanel(); _kdPratinjau(); toast("Desain disalin — tekan Simpan untuk menetapkan", "info");
}
// ── Tahap 3: pilihan ukuran ekspor gambar ──
const KD_UKURAN = { asli: ["Asli (sesuai isi)", 0], a4: ["A4 tegak", 210 / 297], f4: ["F4 tegak", 215 / 330], a4l: ["A4 mendatar", 297 / 210], story: ["Story / status 9:16", 9 / 16], persegi: ["Persegi 1:1", 1] };
function pilihUkuranEksporKaldik() {
  openModal(`<h3>🖼️ Ekspor Gambar Kalender</h3>${true ? `<button class="btn btn-accent" style="width:100%;margin:0 0 6px;padding:12px;flex-direction:column;gap:2px" onclick="closeModal();_kdEksporWa1()"><b>📱 Untuk WhatsApp · Satu Gambar Utuh</b><small style="font-weight:400;opacity:.9">Semua bulan dalam 1 gambar hampir persegi, ukuran pas batas WA supaya tidak dikecilkan lagi</small></button><button class="btn btn-accent" style="width:100%;margin:0 0 6px;padding:10px;flex-direction:column;gap:2px;background:#0F5D4A" onclick="closeModal();_kdEksporWa1(true)"><b>✨ WhatsApp HD · Satu Gambar Utuh</b><small style="font-weight:400;opacity:.9">Resolusi 3200 piksel, saat mengirim di WA pilih HD (paling tajam)</small></button><button class="btn btn-outline" style="width:100%;margin:0 0 12px;padding:8px;font-size:12px" onclick="closeModal();_kdEksporWa()">📑 WhatsApp Dipisah per 2 Bulan (Paling Besar Tulisannya)</button>` : ""}<div style="font-size:11.5px;color:var(--text-secondary);margin:-6px 0 12px;">Pilih ukuran. Kalender diletakkan di tengah dengan latar sesuai desain.</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${Object.entries(KD_UKURAN).map(([k, [nama, r]]) => `<button class="btn btn-outline" style="flex-direction:column;gap:6px;padding:12px 8px;" onclick="closeModal();eksporKaldikJPG('${k}')"><span style="display:block;width:${r ? Math.round(34 * Math.min(1, r)) : 34}px;height:${r ? Math.round(34 * Math.min(1, 1 / r)) : 26}px;border:2px solid currentColor;border-radius:3px;margin:0 auto;"></span>${nama}</button>`).join("")}</div>`);
}
// Bingkai gambar akhir ke rasio terpilih (isi diletakkan di tengah, tidak terpotong)
function _kdBingkaiUkuran(kanvas, ukuran, latar) {
  const r = (KD_UKURAN[ukuran] || [])[1];
  if (!r) return kanvas;
  const pad = Math.round(kanvas.width * 0.04);
  let W = kanvas.width + pad * 2, H = Math.round(W / r);
  if (H < kanvas.height + pad * 2) { H = kanvas.height + pad * 2; W = Math.round(H * r); }
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"); x.fillStyle = latar || "#ffffff"; x.fillRect(0, 0, W, H);
  x.drawImage(kanvas, Math.round((W - kanvas.width) / 2), Math.round((H - kanvas.height) / 2));
  return c;
}

// ── Saran lanjutan: warna per jenis, geser lebar panel, pratinjau penuh, bingkai ekspor, palet, pipet, kode, versi ──
function _kdWarnaItem(it) {
  if (_kdOpsi("warnaSeragam")) { const kt = _kdKategori(it); if (kt) return kt.warna; }
  const d = _kdAktif();
  if (d && d.tema && d.tema !== "asli" && d.warnaJenisAktif && !_kdWarnaPilihan(it)) return (d.warnaJenis || {})[it.jenis] || KD_WARNA_JENIS[it.jenis] || it.warna || "#93C5FD";
  return it.warna || "#93C5FD";
}
function _kdPasangGeser(h) {
  if (!h) return;
  h.addEventListener("pointerdown", (e) => {
    e.preventDefault(); h.setPointerCapture(e.pointerId); document.body.classList.add("kd-menggeser");
    const gerak = (ev) => { const w = Math.max(300, Math.min(innerWidth * 0.7, innerWidth - ev.clientX)); document.body.style.setProperty("--kd-studio-w", Math.round(w) + "px"); };
    const lepas = () => { h.removeEventListener("pointermove", gerak); document.body.classList.remove("kd-menggeser"); try { localStorage.setItem("kdStudioW", parseInt(getComputedStyle(document.body).getPropertyValue("--kd-studio-w")) || 360); } catch (er) {} setTimeout(_kdGambarBingkai, 260); };
    h.addEventListener("pointermove", gerak); h.addEventListener("pointerup", lepas, { once: true });
  });
}
function _kdPratinjauPenuh(on) {
  document.body.classList.toggle("kd-studio-sembunyi", on);
  document.getElementById("kd-balik")?.remove();
  if (on) { const b = document.createElement("button"); b.id = "kd-balik"; b.className = "btn btn-accent"; b.textContent = "🖌️ Kembali ke Studio"; b.onclick = () => _kdPratinjauPenuh(false); document.body.appendChild(b); }
  setTimeout(_kdGambarBingkai, 300);
}
function _kdGambarBingkai() {
  document.querySelectorAll(".kd-bingkai").forEach((x) => x.remove());
  const pg = document.getElementById("page-kaldik"), hd = document.getElementById("kaldik-header"), gr = document.getElementById("kaldik-grid");
  if (!_KD_BINGKAI || !document.getElementById("kd-studio") || !pg || !hd || !gr) return;
  const r = (KD_UKURAN[_KD_BINGKAI] || [])[1]; if (!r) return;
  if (getComputedStyle(pg).position === "static") pg.style.position = "relative";
  const pr = pg.getBoundingClientRect(), a = hd.getBoundingClientRect(), b = gr.getBoundingClientRect();
  const kiri = Math.min(a.left, b.left) - pr.left, atas = a.top - pr.top, w = Math.max(a.right, b.right) - Math.min(a.left, b.left), h = b.bottom - a.top;
  const pad = w * 0.04; let W = w + pad * 2, H = W / r; if (H < h + pad * 2) { H = h + pad * 2; W = H * r; }
  const el = document.createElement("div"); el.className = "kd-bingkai";
  el.style.cssText = `left:${kiri + (w - W) / 2}px;top:${atas + (h - H) / 2}px;width:${W}px;height:${H}px;`;
  el.innerHTML = `<span>${KD_UKURAN[_KD_BINGKAI][0]} — area gambar ekspor</span>`;
  pg.appendChild(el);
}
// warna: hex ↔ hsl
function _kdHsl(hex) { let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; }
function _kdHex(h, s, l) { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join(""); }
function _kdKontras(hex) { const [, , l] = _kdHsl(hex); return l > 60 ? "#1F2937" : "#FFFFFF"; }
function _kdPaletDari(jenis) {
  const utama = document.getElementById("kd-utama")?.value || "#2563EB", [h, s] = _kdHsl(utama), sat = Math.max(40, s);
  const aksen = jenis === "kompl" ? h + 180 : jenis === "analog" ? h + 35 : h;
  _kdCatatRiwayat();
  Object.assign(_KD_DRAFT, {
    halBg: _kdHex(h, Math.min(sat, 45), 95), kartuBg: _kdHex(h, Math.min(sat, 40), 98.5), kartuBorder: _kdHex(h, Math.min(sat, 55), 82),
    bulanWarna: _kdHex(h, sat, 24), hariBg: utama, hariWarna: _kdKontras(utama), warnaBesar: _kdHex(h, sat, 22),
    warnaSkrip: _kdHex(aksen, jenis === "mono" ? sat : 75, jenis === "mono" ? 58 : 55), pitaBg: _kdHex(aksen, sat, 36),
  });
  _kdGambarPanel(); _kdPratinjau(); toast("Palet " + ({ mono: "monokrom", kompl: "komplementer", analog: "analog" }[jenis]) + " diterapkan", "ok");
}
async function _kdPipetFoto() {
  const url = (typeof _pKaldik === "function" ? _pKaldik() : STATE.pengaturan || {}).kaldik_latar_url;
  if (!url) { toast("Belum ada foto latar kop untuk semester ini", "err"); return; }
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement("canvas"); c.width = 80; c.height = 80; const x = c.getContext("2d"); x.drawImage(img, 0, 0, 80, 80);
    const px = x.getImageData(0, 0, 80, 80).data, ember = {};
    for (let i = 0; i < px.length; i += 4) { const k = (px[i] >> 4) + "," + (px[i + 1] >> 4) + "," + (px[i + 2] >> 4); const e = (ember[k] = ember[k] || { n: 0, r: 0, g: 0, b: 0 }); e.n++; e.r += px[i]; e.g += px[i + 1]; e.b += px[i + 2]; }
    const calon = Object.values(ember).sort((p, q) => q.n - p.n).map((e) => [e.r / e.n, e.g / e.n, e.b / e.n]), pilih = [];
    for (const c2 of calon) { if (pilih.every((p) => Math.hypot(p[0] - c2[0], p[1] - c2[1], p[2] - c2[2]) > 55)) pilih.push(c2); if (pilih.length === 5) break; }
    _KD_PIPET = pilih.map((p) => "#" + p.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""));
    _kdGambarPanel();
  } catch (e) { toast("Foto tidak bisa dibaca warnanya (izin akses gambar)", "err"); }
}
function _kdTerapPipet() {
  if (!_KD_PIPET.length) return;
  const urut = _KD_PIPET.slice().sort((a, b) => _kdHsl(a)[2] - _kdHsl(b)[2]), gelap = urut[0], terang = urut[urut.length - 1];
  const hidup = _KD_PIPET.slice().sort((a, b) => _kdHsl(b)[1] - _kdHsl(a)[1])[0], [ht, st] = _kdHsl(terang), [hh, sh] = _kdHsl(hidup);
  _kdCatatRiwayat();
  Object.assign(_KD_DRAFT, { bulanWarna: gelap, warnaBesar: gelap, hariBg: urut[Math.min(1, urut.length - 1)], hariWarna: _kdKontras(urut[Math.min(1, urut.length - 1)]), warnaSkrip: hidup, pitaBg: _kdHex(hh, sh, 36), halBg: _kdHex(ht, Math.min(st, 40), 95), kartuBg: _kdHex(ht, Math.min(st, 35), 98.5), kartuBorder: _kdHex(ht, Math.min(st, 45), 80) });
  _kdGambarPanel(); _kdPratinjau(); toast("Palet dari foto kop diterapkan", "ok");
}
function _kdSalinKode() {
  const kode = "KALDIK1:" + btoa(unescape(encodeURIComponent(JSON.stringify(_KD_DRAFT))));
  (navigator.clipboard ? navigator.clipboard.writeText(kode) : Promise.reject()).then(() => toast("Kode desain disalin — tempel di perangkat lain lewat 📥 Tempel kode", "ok")).catch(() => salinTema("Salin Teks", kode));
}
async function _kdTempelKode() {
  const kode = ((await promptTema("Tempel kode desain (diawali KALDIK1:)")) || "").trim(); if (!kode) return;
  try {
    if (!kode.startsWith("KALDIK1:")) throw new Error("format");
    const d = JSON.parse(decodeURIComponent(escape(atob(kode.slice(8)))));
    if (!d || typeof d !== "object" || !d.tema) throw new Error("isi");
    _kdCatatRiwayat(); _KD_DRAFT = d; _kdGambarPanel(); _kdPratinjau(); toast("Desain dari kode diterapkan — tekan Simpan untuk menetapkan", "ok");
  } catch (e) { toast("Kode desain tidak valid", "err"); }
}
function _kdPulihkanVersi(i) {
  const v = _KD_VERSI[i]; if (!v) return;
  _kdCatatRiwayat(); _KD_DRAFT = JSON.parse(JSON.stringify(v.d)); _kdGambarPanel(); _kdPratinjau();
  toast("Versi " + new Date(v.t).toLocaleDateString("id-ID") + " dipulihkan — tekan Simpan untuk menetapkan", "info");
}
addEventListener("resize", () => { if (_KD_BINGKAI) { clearTimeout(window._kdTB); window._kdTB = setTimeout(_kdGambarBingkai, 200); } });

// ============================================================
//  Tambahan Des 2026: hari efektif, 7 bulan (Juli ikut tampil), ukuran huruf,
//  warna identik (belajar dari kebiasaan), anti-agenda kembar.
// ============================================================
// Daftar bulan semester. Genap: Jan–Jun + Juli (awal TA baru) bila opsi tujuhBulan tidak dimatikan.
function _kdBulanList(thnAwal, thnAkhir) {
  if (_kdSemester() === "ganjil") return [7, 8, 9, 10, 11, 12].map((m) => [thnAwal, m]);
  const l = [1, 2, 3, 4, 5, 6].map((m) => [thnAkhir, m]);
  if (_kdOpsi("tujuhBulan") !== "tidak") l.push([thnAkhir, 7]);
  return l;
}
function _kdBulanTambahan(y, m) { return _kdSemester() === "genap" && m === 7; }
// Hari efektif = hari sekolah (Sen–Sab / Sen–Jum) yang tidak tertutup kegiatan berjenis Libur
function _kdHariEfektif(y, m) {
  const n = new Date(y, m, 0).getDate(), lima = String(_kdOpsi("hariSekolah")) === "5";
  let jml = 0;
  for (let d = 1; d <= n; d++) {
    const w = new Date(y, m - 1, d).getDay();
    if (w === 0 || (lima && w === 6)) continue;
    const tgl = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if ((KALDIK_CACHE || []).some((it) => it.jenis === "libur" && it.tanggal_mulai <= tgl && (it.tanggal_selesai || it.tanggal_mulai) >= tgl)) continue;
    jml++;
  }
  return jml;
}
function _kdEfektifTgl(dt) {
  const w = dt.getDay(); if (w === 0 || (String(_kdOpsi("hariSekolah")) === "5" && w === 6)) return false;
  const t = tanggalISO(dt); return !(KALDIK_CACHE || []).some((it) => it.jenis === "libur" && it.tanggal_mulai <= t && (it.tanggal_selesai || it.tanggal_mulai) >= t);
}
let _KD_DN_PEKAN = {};
// Pekan efektif bernomor urut sepanjang semester (pekan tanpa satu pun hari efektif tidak diberi nomor)
function _kdDnHitungPekan(bulanList) {
  _KD_DN_PEKAN = {};
  const inti = bulanList.filter(([y, m]) => !_kdBulanTambahan(y, m)); if (!inti.length) return;
  const [y1, m1] = inti[0], [y2, m2] = inti[inti.length - 1];
  const awal = new Date(y1, m1 - 1, 1), akhir = new Date(y2, m2, 0);
  const sen = new Date(awal); sen.setDate(sen.getDate() - ((sen.getDay() + 6) % 7));
  let n = 0;
  for (; sen <= akhir; sen.setDate(sen.getDate() + 7)) {
    let ada = false;
    for (let i = 0; i < 7; i++) { const d = new Date(sen); d.setDate(d.getDate() + i); if (d >= awal && d <= akhir && _kdEfektifTgl(d)) { ada = true; break; } }
    if (ada) _KD_DN_PEKAN[tanggalISO(sen)] = ++n;
  }
}
function _kdTampilHE() { return _kdOpsi("tampilHE") !== false; }
function _kdBarisHE(y, m) {
  if (!_kdTampilHE()) return "";
  return `<div class="kd-he" title="Hari efektif${_kdBulanTambahan(y, m) ? " (awal tahun ajaran baru, tidak ikut jumlah semester)" : ""}"><b>${_kdHariEfektif(y, m)}</b> HE${_kdBulanTambahan(y, m) ? "*" : ""}</div>`;
}
// Kartu rekap (mengisi sel kosong terakhir di grid → 7 bulan + rekap = 8 kotak, rapi 4×2 atau 2×4)
function _kdKartuRekap(bulanList) {
  return ""; // kartu rekap dihapus atas permintaan (cukup lencana HE per bulan); Juli menempati tengah
  if (!_kdTampilHE()) return "";
  const NB = typeof NAMA_BULAN_KALDIK !== "undefined" ? NAMA_BULAN_KALDIK : {};
  let total = 0;
  const baris = bulanList.map(([y, m]) => { const h = _kdHariEfektif(y, m), tb = _kdBulanTambahan(y, m); if (!tb) total += h; return `<tr${tb ? ' class="kd-rk-tb"' : ""}><td>${NB[m] || m} ${y}${tb ? " *" : ""}</td><td>${h}</td></tr>`; }).join("");
  const ket = String(_kdOpsi("hariSekolah")) === "5" ? "Senin–Jumat" : "Senin–Sabtu";
  return `<div class="kaldik-bulan-card kd-rekap"><div class="kaldik-bulan-judul"><span class="kb-bln">Hari Efektif</span></div>
    <table class="kd-rk"><tbody>${baris}</tbody><tfoot><tr><td>Jumlah Semester</td><td>${total}</td></tr></tfoot></table>
    <div class="kd-rk-ket">Dihitung ${ket}, dikurangi tanggal berjenis Libur.${bulanList.some(([y, m]) => _kdBulanTambahan(y, m)) ? " * Juli tidak ikut jumlah semester ini." : ""}</div></div>`;
}

// ── Warna identik: dipelajari dari warna yang paling sering Anda pakai untuk agenda yang sama ──
const KD_KATEGORI = [
  { nama: "Libur", warna: "#DC2626", re: /libur|cuti|hari raya|idul fitri|idul adha|lebaran/i },
  { nama: "Rapat & Evaluasi", warna: "#7C3AED", re: /rapat|evaluasi/i },
  { nama: "Rapor", warna: "#2563EB", re: /rapor|raport|rapot/i },
  { nama: "Sumatif / Ujian", warna: "#EA580C", re: /sumatif|ujian|\buts\b|\buas\b|\bpts\b|\bpas\b|asesmen|\btka\b|anbk|munaqosyah|tasmi/i },
  { nama: "Perpulangan", warna: "#16A34A", re: /pulang|perpulangan|kepulangan|penjemputan|kembali ke asrama|penjengukan|kunjungan wali/i },
  { nama: "Hari Besar Islam", warna: "#B45309", re: /maulid|isra|muharram|ramadhan|ramadan|nuzul|hijri|tahun baru islam|asyura|arafah/i },
];
const KD_IDENTIK_BAWAAN = KD_KATEGORI.map((x) => [x.re, x.warna]);
function _kdKategori(it) { const j = it.judul || ""; return KD_KATEGORI.find((x) => x.re.test(j)) || (it.jenis === "libur" ? KD_KATEGORI[0] : null); }
const _KD_KATA_UMUM = new Set(["hari", "kegiatan", "semester", "kelas", "bersama", "tahun", "pekan", "minggu", "untuk", "dan", "dengan", "seluruh", "putra", "putri", "santri", "siswa", "awal", "akhir"]);
function _kdKunci(j) { return String(j || "").toLowerCase().replace(/[0-9]+/g, " ").replace(/[^a-z؀-ۿ ]+/g, " ").replace(/\s+/g, " ").trim(); }
// Warna acak bawaan sistem tidak dihitung sebagai "pilihan" — yang dipelajari hanya warna yang memang Anda pilih.
function _kdWarnaPilihan(it) { const c = String(it.warna || "").toUpperCase(); return c && !(typeof _PALET_WARNA_KALDIK !== "undefined" && _PALET_WARNA_KALDIK.includes(c)) ? c : ""; }
function _kdTerbanyak(arr) {
  const n = {}; arr.forEach((it) => { const c = _kdWarnaPilihan(it); if (c) n[c] = (n[c] || 0) + 1; });
  const e = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return e ? { warna: e[0], kali: e[1] } : null;
}
function _kdWarnaIdentik(judul, jenis) {
  const k = _kdKunci(judul), semua = KALDIK_CACHE || [];
  if (k) {
    let r = _kdTerbanyak(semua.filter((it) => _kdKunci(it.judul) === k));
    if (r) return Object.assign(r, { dasar: "agenda yang sama" });
    for (const w of k.split(" ").filter((w) => w.length > 3 && !_KD_KATA_UMUM.has(w))) {
      r = _kdTerbanyak(semua.filter((it) => _kdKunci(it.judul).split(" ").includes(w)));
      if (r && r.kali >= 2) return Object.assign(r, { dasar: `agenda berisi kata "${w}"` });
    }
  }
  for (const [re, c] of KD_IDENTIK_BAWAAN) if (re.test(judul || "")) return { warna: c, kali: 0, dasar: "warna identik bawaan" };
  if (jenis === "libur") return { warna: "#EF4444", kali: 0, dasar: "jenis Libur" };
  return null;
}
// Daftar identitas warna yang paling sering dipakai (untuk tombol pilih cepat)
function _kdDaftarIdentik() {
  const g = {};
  (KALDIK_CACHE || []).forEach((it) => { const c = _kdWarnaPilihan(it), k = _kdKunci(it.judul); if (!c || !k) return; const x = (g[k + "|" + c] = g[k + "|" + c] || { judul: it.judul, warna: c, kali: 0 }); x.kali++; });
  const per = {}; Object.values(g).forEach((x) => { const k = _kdKunci(x.judul); if (!per[k] || per[k].kali < x.kali) per[k] = x; });
  return Object.values(per).sort((a, b) => b.kali - a.kali).slice(0, 8);
}
// Dipanggil setelah modal "Tambah Hari Libur / Agenda" terbuka
function _kdFormAgenda(tglStr) {
  const j = document.getElementById("kd-judul"), w = document.getElementById("kd-warna"), jn = document.getElementById("kd-jenis"), box = document.getElementById("kd-identik");
  if (!j || !w || !box) return;
  // daftar judul tanpa kembar (satu judul cukup sekali)
  const unik = {}; (KALDIK_CACHE || []).forEach((it) => { const k = _kdKunci(it.judul); if (k && !unik[k]) unik[k] = it.judul; });
  j.setAttribute("autocomplete", "off"); j.setAttribute("list", "kd-judul-daftar");
  j.insertAdjacentHTML("afterend", `<datalist id="kd-judul-daftar">${Object.values(unik).sort().map((s) => `<option value="${escapeHtml(s)}">`).join("")}</datalist>`);
  let manual = false;
  const tulis = () => {
    const r = _kdWarnaIdentik(j.value, jn.value), daftar = _kdDaftarIdentik();
    let info = "";
    if (typeof _kdDuniaAktif === "function" && _kdDuniaAktif() && _kdOpsi("dnWarna") !== "pilihan" && (j.value || "").trim()) {
      const kw = _kdDnKatWarna(_kdDnKat({ judul: j.value, jenis: jn.value }));
      info = `<div class="kd-id-saran" style="background:#FFF7E6;border-radius:8px;padding:6px 8px">ℹ️ Tema Kelas Dunia: tampil sebagai <i style="background:${kw.fg}"></i><b>${kw.n}</b>. Warna pilihan di atas tidak dipakai, kecuali Studio Desain → Warna Agenda diatur "Ikuti warna yang dipilih".</div>`;
    }
    box.innerHTML = info + (r ? `<div class="kd-id-saran">🎨 Warna identik: <i style="background:${r.warna}"></i> dari ${r.dasar}${r.kali ? ` (dipakai ${r.kali}×)` : ""}</div>` : "")
      + (daftar.length ? `<div class="kd-id-chip">${daftar.map((x) => `<button type="button" data-w="${x.warna}" title="Dipakai ${x.kali}×"><i style="background:${x.warna}"></i>${escapeHtml(x.judul)}</button>`).join("")}</div>` : "");
    box.querySelectorAll("[data-w]").forEach((b) => b.onclick = () => { w.value = b.dataset.w.toLowerCase(); manual = true; pratinjau(); });
    if (r && !manual && !KALDIK_EDIT_ID) { w.value = r.warna.toLowerCase(); pratinjau(); }
  };
  // pratinjau langsung: tanggal di kalender ikut berubah warna saat warna dipilih
  const pratinjau = () => {
    const a = document.getElementById("kd-mulai").value, b = document.getElementById("kd-selesai").value || a;
    document.querySelectorAll("#kaldik-grid .kaldik-hari[onclick]").forEach((el) => {
      const t = (el.getAttribute("onclick").match(/'(\d{4}-\d\d-\d\d)'/) || [])[1];
      if (!t) return;
      if (el.dataset.kdBgAsli == null) el.dataset.kdBgAsli = el.style.background || "";
      el.style.background = t >= a && t <= b ? w.value : el.dataset.kdBgAsli;
    });
  };
  j.addEventListener("input", tulis); jn.addEventListener("change", tulis);
  w.addEventListener("input", () => { manual = true; pratinjau(); });
  ["kd-mulai", "kd-selesai"].forEach((id) => document.getElementById(id).addEventListener("change", pratinjau));
  tulis();
}
// Anti kembar: agenda dengan judul & jenis sama yang tanggalnya sudah tercakup → tidak disimpan lagi;
// kalau bersambung/menumpuk → digabung jadi satu rentang. Hasil: null = sudah ada, objek = baris yang disimpan.
function _kdCekKembar(row) {
  if (row.id) return row;
  const k = _kdKunci(row.judul), geser = (s, n) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return tanggalISO(d); };
  const sama = (KALDIK_CACHE || []).find((it) => _kdKunci(it.judul) === k && (it.jenis || "") === row.jenis
    && it.tanggal_mulai <= geser(row.tanggal_selesai, 1) && (it.tanggal_selesai || it.tanggal_mulai) >= geser(row.tanggal_mulai, -1));
  if (!sama) return row;
  const s2 = sama.tanggal_selesai || sama.tanggal_mulai;
  if (sama.tanggal_mulai <= row.tanggal_mulai && s2 >= row.tanggal_selesai) return null;
  return Object.assign({}, row, { id: sama.id, tanggal_mulai: sama.tanggal_mulai < row.tanggal_mulai ? sama.tanggal_mulai : row.tanggal_mulai, tanggal_selesai: s2 > row.tanggal_selesai ? s2 : row.tanggal_selesai, keterangan: row.keterangan || sama.keterangan || null, _gabung: true });
}
// Keterangan per bulan: agenda kembar (judul & warna sama) cukup satu baris, tanggalnya dijejer: 3, 10, 17
function _kdKelompokLegenda(items) {
  const g = [];
  items.forEach((it) => { const key = _kdKunci(it.judul) + "|" + String(it.warna || "").toUpperCase() + "|" + (it.jenis || ""); const x = g.find((z) => z.key === key); if (x) x.semua.push(it); else g.push({ key, it, semua: [it] }); });
  return g;
}

// ── Tampilan rapi: urutan agenda dalam satu tanggal, warna angka otomatis, kunci warna, rapikan otomatis ──
const _KD_PRIORITAS = { libur: 0, ujian: 1, semester: 2, agenda: 3 };
function _kdUrutItem(items) { return items.slice().sort((a, b) => (_KD_PRIORITAS[a.jenis] ?? 9) - (_KD_PRIORITAS[b.jenis] ?? 9)); }
function _kdWarnaTeksSel(it) { const c = _kdWarnaItem(it); return /^#[0-9a-f]{6}$/i.test(c) ? _kdKontras(c) : "#fff"; }
function _kdKunciWarna(bulanList) {
  if (!_kdOpsi("warnaSeragam") || !bulanList.length) return "";
  const [y1, m1] = bulanList[0], [y2, m2] = bulanList[bulanList.length - 1];
  const a = `${y1}-${String(m1).padStart(2, "0")}-01`, b = `${y2}-${String(m2).padStart(2, "0")}-31`;
  const ada = new Set(); let lain = false;
  (KALDIK_CACHE || []).filter((it) => it.tanggal_mulai <= b && (it.tanggal_selesai || it.tanggal_mulai) >= a).forEach((it) => { const kt = _kdKategori(it); if (kt) ada.add(kt.nama); else lain = true; });
  if (!ada.size) return "";
  return `<div class="kd-kunci"><b>Kunci Warna</b>${KD_KATEGORI.filter((x) => ada.has(x.nama)).map((x) => `<span><i style="background:${x.warna}"></i>${x.nama}</span>`).join("")}${lain ? '<span><i class="kd-kunci-lain"></i>Agenda Lain</span>' : ""}</div>`;
}
function _kdRapikan() {
  _kdCatatRiwayat();
  Object.assign(_KD_DRAFT, { kolom: "4", posLegenda: "gabung", sel: "polos", legenda: "kotak", ukuranAngka: 14, ukuranLegenda: 11, fontAngka: "Poppins", fontLegenda: "Poppins", judulSmt: true, warnaSeragam: true, tampilHE: true, selGanda: "belah", bentukSel: "bulat" });
  _kdGambarPanel(); _kdTerapkan(); renderKaldik();
  toast("Tampilan dirapikan. Tekan Simpan bila sudah cocok, atau ↶ untuk membatalkan", "ok");
}

// ============================================================
//  TEMA "KELAS DUNIA" — kop bersih, pita rentang, warna lembut, tanggal Hijriah,
//  keterangan berikon, Momen Penting, kaki resmi. Semua tergambar di dalam #kaldik-grid
//  sehingga hasil unduhan = persis tampilan (tanpa kop gambar manual).
// ============================================================
KD_TEMA.dunia = { nama: "Kelas Dunia", ikon: "🌍", d: { judulBulan: "kapital", sel: "polos", legenda: "kotak", judulSmt: false, halBg: "#F4F1EA", kartuBg: "#FFFFFF", kartuBorder: "#E7E1D6", bulanWarna: "#1F2A24", hariBg: "#B08D57", hariWarna: "#FFFFFF", pitaBg: "#B08D57", kolom: "3", tampilHE: true, warnaSeragam: true } };
const KD_DN_K = {
  libur: { n: "Libur", bg: "#FDE2E2", fg: "#B91C1C", ik: "🏖️" }, ujian: { n: "Sumatif / Ujian", bg: "#FFE8D1", fg: "#C2410C", ik: "📝" },
  pulang: { n: "Perpulangan & Kunjungan", bg: "#DCFCE7", fg: "#15803D", ik: "🏠" }, rapor: { n: "Rapor", bg: "#DBEAFE", fg: "#1D4ED8", ik: "📘" },
  rapat: { n: "Rapat & Evaluasi", bg: "#EDE9FE", fg: "#6D28D9", ik: "🗂️" }, phbi: { n: "Hari Besar Islam", bg: "#FEF0C7", fg: "#92400E", ik: "🕌" },
  kbm: { n: "Kegiatan Lain", bg: "#D5F0EC", fg: "#0F766E", ik: "📚" },
};
const _KD_DN_P = { libur: 0, ujian: 1, phbi: 2, rapor: 3, pulang: 4, kbm: 5, rapat: 6 };
const _KD_DN_NAMA = { "Libur": "libur", "Sumatif / Ujian": "ujian", "Perpulangan": "pulang", "Rapor": "rapor", "Rapat & Evaluasi": "rapat", "Hari Besar Islam": "phbi" };
function _kdDuniaAktif() { return _kdAktif().tema === "dunia"; }
// Warna kategori bisa diganti sendiri di Studio (dnKatWarna); versi lembut (latar) & tua (angka) diturunkan otomatis
function _kdDnTurunan(c, dasar) { const [h, s] = _kdHsl(c); return { n: dasar.n, ik: dasar.ik, bg: _kdHex(h, Math.min(s, 85), 91), fg: _kdHex(h, Math.min(Math.max(s, 45), 80), 30) }; }
function _kdDnKatWarna(key) {
  const dasar = KD_DN_K[key] || KD_DN_K.kbm, c = (_kdOpsi("dnKatWarna") || {})[key];
  return c && /^#[0-9A-F]{6}$/i.test(c) && c.toUpperCase() !== dasar.fg.toUpperCase() ? _kdDnTurunan(c, dasar) : dasar;
}
// Paduan warna yang dijamin berbeda jelas (juga tetap terbedakan saat dicetak hitam-putih)
const KD_DN_PADUAN = { libur: "#DC2626", ujian: "#9333EA", pulang: "#EA580C", rapor: "#2563EB", rapat: "#16A34A", phbi: "#0D9488", kbm: "#64748B" };
function _kdDnPaduan() { _kdCatatRiwayat(); _KD_DRAFT.dnKatWarna = Object.assign({}, KD_DN_PADUAN); _kdGambarPanel(); renderKaldik(); toast("Paduan warna dipasang — jangan lupa Simpan", "ok"); }
function _kdDnWarnaBawaan() { _kdCatatRiwayat(); _KD_DRAFT.dnKatWarna = {}; _kdGambarPanel(); renderKaldik(); }
function _kdDnWarna(it) {
  const kt = _kdDnKatWarna(_kdDnKat(it)), c = _kdOpsi("dnWarna") === "pilihan" ? _kdWarnaPilihan(it) : "";
  if (!c || !/^#[0-9A-F]{6}$/i.test(c)) return kt;
  return _kdDnTurunan(c, kt);
}
function _kdDnKat(it) { const kt = _kdKategori(it); return (kt && _KD_DN_NAMA[kt.nama]) || (it.jenis === "ujian" ? "ujian" : it.jenis === "libur" ? "libur" : "kbm"); }
function _kdDnHijri(dt) {
  const g = Number(_kdOpsi("geserHijri")) || 0, d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + g);
  try {
    const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric" }).formatToParts(d);
    return { d: +p.find((x) => x.type === "day").value, m: +p.find((x) => x.type === "month").value, pendek: new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", { day: "numeric", month: "short" }).format(d), panjang: new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", { month: "long", year: "numeric" }).format(d) };
  } catch (e) { return null; }
}
function _kdDnCss() {
  if (document.getElementById("kd-dn-css")) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;1,600&display=swap"; document.head.appendChild(l);
  const s = document.createElement("style"); s.id = "kd-dn-css";
  s.textContent = `
#kaldik-header.kd-dn-mode{background:none!important;box-shadow:none!important;border:none!important;padding:0!important;margin-bottom:4px!important;min-height:0}
#kaldik-header.kd-dn-mode>div{padding-top:0!important}#kaldik-header.kd-dn-mode>div>:not(.kaldik-admin-controls){display:none!important}
#kaldik-header.kd-dn-mode .kaldik-admin-controls{position:static!important;justify-content:flex-end}
.kd-dn{--emas:#B08D57;--tinta:#1F2A24;--abu:#6B7280;--garis:#E7E1D6;--py:34px;--px:38px;background:#fff;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.08);padding:var(--py) var(--px) 28px;font-family:'Plus Jakarta Sans',sans-serif;color:var(--tinta)}
.kd-dn-kop{display:grid;grid-template-columns:70px 1fr 70px;align-items:center;gap:16px;padding-bottom:16px;border-bottom:2px solid var(--emas);position:relative}
.kd-dn-kop:after{content:"";position:absolute;left:0;right:0;bottom:-6px;border-bottom:1px solid var(--emas)}
.kd-dn-logo{width:64px;height:64px;display:grid;place-items:center}.kd-dn-logo img{width:64px;height:64px;object-fit:contain}
.kd-dn-kt{text-align:center}.kd-dn-kt small{display:block;letter-spacing:4px;font-size:11px;color:var(--emas);font-weight:700}
.kd-dn-kt h1{margin:4px 0 2px;font-family:'Playfair Display',serif;font-size:30px;letter-spacing:.5px;color:var(--tinta)}.kd-dn-kt h1 i{color:var(--emas);font-weight:600}
.kd-dn-kt div{font-size:12.5px;color:var(--abu);font-weight:500}.kd-dn-motto{margin-top:6px;font-style:italic;color:var(--emas)!important}
.kd-dn-kunci{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;margin:20px 0 18px;font-size:11.5px;font-weight:600}
.kd-dn-kunci span{display:inline-flex;align-items:center;gap:6px}.kd-dn-kunci i{width:22px;height:12px;border-radius:999px;display:inline-block}.kd-dn-kunci .hj{font-weight:500;color:var(--abu)}
.kd-dn-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}.kd-dn-grid .tengah{grid-column:2}
.kd-dn-bln{border:1px solid var(--garis);border-radius:14px;padding:14px 14px 12px;background:#fff}
.kd-dn-bh{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:8px}
.kd-dn-bh b{font-size:16px;font-weight:800;letter-spacing:.5px}.kd-dn-bh b em{font-style:normal;color:var(--abu);font-weight:500;margin-left:5px}
.kd-dn-bh .hj{font-size:10.5px;color:var(--emas);font-weight:600;display:block;margin-top:1px}
.kd-dn-he{font-size:10.5px;font-weight:700;color:#0F5D4A;background:#E6F4EF;border-radius:999px;padding:3px 9px;white-space:nowrap}
.kd-dn-hh,.kd-dn-mg{display:grid;grid-template-columns:20px repeat(7,1fr)}
.kd-dn-pk{align-self:center;font-size:8.5px;font-weight:800;color:var(--emas);text-align:left;letter-spacing:-.2px}.kd-dn-hh div:first-child{color:var(--emas)!important;font-size:8.5px;text-align:left}
.hj-ar{font-family:"Amiri","Traditional Arabic",serif;font-size:1.15em;margin-left:4px;color:var(--emas)}
.kd-dn-s.ini:after{content:"";position:absolute;inset:2px 4px;border:2px solid var(--emas);border-radius:10px;pointer-events:none}.kd-dn-s.ini .m{outline:none!important}
.kd-dn{position:relative;overflow:hidden}.kd-dn-wm{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;opacity:.045;z-index:3}.kd-dn-wm img,.kd-dn-wm svg{width:460px!important;height:460px!important;object-fit:contain}
.kd-dn-hh div{font-size:9.5px;font-weight:700;color:var(--abu);text-align:center;padding:4px 0;letter-spacing:.5px}.kd-dn-hh div:last-child{color:#B91C1C}.kd-dn-wa1 .kd-dn-hh,.kd-dn-wa1 .kd-dn-mg{grid-template-columns:17px repeat(7,1fr)}.kd-dn-wa .kd-dn-pk{font-size:10px}.kd-dn-wa .kd-dn-hh,.kd-dn-wa .kd-dn-mg{grid-template-columns:26px repeat(7,1fr)}
.kd-dn-mg{margin-bottom:3px}
.kd-dn-s{position:relative;height:var(--kd-dn-h,40px);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;cursor:pointer}
.kd-dn-s .m{font-size:var(--kd-angka-px,14px);font-weight:600}.kd-dn-s .h{font-size:8px;color:#9CA3AF;margin-top:3px;font-weight:500}
.kd-dn-s.mg .m{color:#B91C1C}.kd-dn-s.ini .m{outline:2px solid var(--emas);outline-offset:3px;border-radius:4px}
.kd-dn-s.pita{background:var(--bg)}.kd-dn-s.pita .m{color:var(--fg);font-weight:800}.kd-dn-s.pita .h{color:var(--fg);opacity:.65}
.kd-dn-s.awal{border-radius:999px 0 0 999px;margin-left:2px}.kd-dn-s.akhir{border-radius:0 999px 999px 0;margin-right:2px}.kd-dn-s.awal.akhir{border-radius:12px;margin:0 2px}
.kd-dn-s.ramadhan:not(.pita):before{content:"";position:absolute;inset:3px 0;background:repeating-linear-gradient(135deg,rgba(176,141,87,.12) 0 4px,transparent 4px 8px)}
.kd-dn-s.campur{box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}.kd-dn-s.campur .m{color:var(--tinta)!important}.kd-dn-s .titik{position:absolute;bottom:3px;right:6px;display:flex;gap:2px}.kd-dn-s .titik i{width:6px;height:6px;border-radius:50%;border:1px solid #fff}
.kd-dn-s .sabit{position:absolute;top:1px;left:3px;font-size:9px}.kd-dn-k{height:var(--kd-dn-h,40px)}
.kd-dn-ket{margin-top:10px;padding-top:9px;border-top:1px dashed var(--garis);display:grid;gap:4px}
.kd-dn-ket div{display:grid;grid-template-columns:20px 50px 1fr;align-items:start;font-size:var(--kd-leg-px,10.8px);line-height:1.35}
.kd-dn-ket .tg{font-weight:800;color:var(--fg)}.kd-dn-ket .nm{color:#374151}
.kd-dn-momen{margin-top:26px;border:1px solid var(--garis);border-radius:14px;padding:16px 22px 18px}
.kd-dn-momen h3{margin:0 0 16px;font-size:12px;letter-spacing:3px;color:var(--emas);text-align:center}
.kd-dn-gw{position:relative;display:flex;justify-content:space-around}
.kd-dn-gw:before{content:"";position:absolute;left:5%;right:5%;top:15px;height:3px;border-radius:3px;background:linear-gradient(90deg,#0F766E,#B45309,#DC2626,#EA580C,#2563EB)}
.kd-dn-gw div{position:relative;text-align:center;flex:1;font-size:10.5px;line-height:1.3;padding:0 4px}
.kd-dn-gw i{display:grid;place-items:center;width:32px;height:32px;margin:0 auto 6px;border-radius:50%;background:#fff;border:3px solid var(--fg);font-style:normal;font-size:14px}
.kd-dn-gw b{display:block;font-size:11px}.kd-dn-gw span{color:var(--abu)}
.kd-dn-kaki{display:grid;grid-template-columns:1fr auto 1fr;gap:20px;align-items:end;margin-top:24px;font-size:11px;color:var(--abu)}
.kd-dn-qr{display:flex;gap:10px;align-items:center}.kd-dn-qr .kotak{width:70px;height:70px}
.kd-dn-ttd{text-align:center;color:var(--tinta)}.kd-dn-ttd .ruang{height:46px}.kd-dn-alamat{text-align:right}
@media(max-width:820px){.kd-dn:not(.kd-dn-ekspor){--py:16px;--px:16px}.kd-dn:not(.kd-dn-ekspor) .kd-dn-grid{grid-template-columns:1fr 1fr}.kd-dn:not(.kd-dn-ekspor) .kd-dn-grid .tengah{grid-column:auto}
.kd-dn:not(.kd-dn-ekspor) .kd-dn-gw{flex-wrap:wrap;gap:12px}.kd-dn:not(.kd-dn-ekspor) .kd-dn-gw:before{display:none}.kd-dn:not(.kd-dn-ekspor) .kd-dn-gw div{flex:0 0 30%}
.kd-dn:not(.kd-dn-ekspor) .kd-dn-kaki{grid-template-columns:1fr}.kd-dn:not(.kd-dn-ekspor) .kd-dn-alamat{text-align:left}.kd-dn:not(.kd-dn-ekspor) .kd-dn-kop{grid-template-columns:48px 1fr 48px}.kd-dn:not(.kd-dn-ekspor) .kd-dn-logo img{width:46px;height:46px}.kd-dn:not(.kd-dn-ekspor) .kd-dn-kt h1{font-size:24px}}
@media(max-width:520px){.kd-dn:not(.kd-dn-ekspor) .kd-dn-grid{grid-template-columns:1fr}}
.kd-dn.kd-dn-ekspor{width:1240px;box-shadow:none;border-radius:0}
.kd-dn-ekspor:not(.kd-dn-wa) .kd-dn-ket div{font-size:12.5px}.kd-dn-ekspor:not(.kd-dn-wa) .kd-dn-s .h{font-size:9px}.kd-dn-ekspor:not(.kd-dn-wa) .kd-dn-s .m{font-size:15.5px}.kd-dn-ekspor:not(.kd-dn-wa) .kd-dn-kunci{font-size:12.5px}
.kd-dn.kd-dn-wa1{width:1240px;--py:20px;--px:22px}.kd-dn-wa1 .kd-dn-grid{grid-template-columns:repeat(var(--kol),1fr);gap:12px}.kd-dn-wa1 .kd-dn-bln{padding:10px 10px 8px}
.kd-dn-wa1 .kd-dn-kop{padding-bottom:10px}.kd-dn-wa1 .kd-dn-kt h1{font-size:26px}.kd-dn-wa1 .kd-dn-logo,.kd-dn-wa1 .kd-dn-logo img{width:52px;height:52px}.kd-dn-wa1 .kd-dn-kunci{margin:12px 0 10px;font-size:12px}
.kd-dn-wa1 .kd-dn-s{--kd-dn-h:33px}.kd-dn-wa1 .kd-dn-s .m{font-size:15px}.kd-dn-wa1 .kd-dn-s .h{font-size:8.5px;margin-top:2px}.kd-dn-wa1 .kd-dn-bh b{font-size:15px}.kd-dn-wa1 .kd-dn-he{font-size:10px;padding:2px 7px}
.kd-dn-wa1 .kd-dn-ket div{font-size:11.5px;grid-template-columns:17px 42px 1fr;line-height:1.3}.kd-dn-wa1 .kd-dn-foto{padding:16px var(--px)}.kd-dn-wa1 .kd-dn-strip{height:90px}.kd-dn-wa1 .kd-dn-kaki{margin-top:12px}
.kd-dn-momen-k h3{margin:2px 0 10px;font-size:12px;letter-spacing:2px;color:var(--emas);text-align:center}.kd-dn-momen-k>div{display:flex;align-items:center;gap:9px;margin-bottom:8px}
.kd-dn-momen-k i{display:grid;place-items:center;flex:0 0 30px;height:30px;border-radius:50%;border:2.5px solid var(--fg);font-style:normal;font-size:13px}.kd-dn-momen-k b{display:block;font-size:12.5px}.kd-dn-momen-k small{color:var(--abu);font-size:11.5px}
.kd-dn.kd-dn-wa{width:540px;--py:18px;--px:18px}.kd-dn-wa .kd-dn-kop{grid-template-columns:44px 1fr 44px;gap:8px}.kd-dn-wa .kd-dn-logo,.kd-dn-wa .kd-dn-logo img{width:44px;height:44px}
.kd-dn-wa .kd-dn-kt h1{font-size:24px}.kd-dn-wa .kd-dn-kt div{font-size:11px}.kd-dn-bagian{margin-top:4px;font-weight:700!important;color:var(--emas)!important}
.kd-dn-wa .kd-dn-kunci{font-size:11px;gap:5px 10px;margin:12px 0}.kd-dn-wa .kd-dn-kunci .hj{display:none}.kd-dn-wa .kd-dn-grid{grid-template-columns:1fr;gap:14px}
.kd-dn-wa .kd-dn-bh b{font-size:19px}.kd-dn-wa .kd-dn-bh .hj{font-size:12px}.kd-dn-wa .kd-dn-he{font-size:12px}.kd-dn-wa .kd-dn-hh div{font-size:12px}
.kd-dn-wa .kd-dn-s{--kd-dn-h:50px}.kd-dn-wa .kd-dn-s .m{font-size:18px}.kd-dn-wa .kd-dn-s .h{font-size:10px}.kd-dn-wa .kd-dn-ket div{font-size:13.5px;grid-template-columns:24px 62px 1fr}
.kd-dn-wa .kd-dn-momen{margin-top:14px;padding:14px}.kd-dn-wa .kd-dn-gw{flex-wrap:wrap;gap:12px 0}.kd-dn-wa .kd-dn-gw:before{display:none}.kd-dn-wa .kd-dn-gw div{flex:0 0 33%;font-size:12px}.kd-dn-wa .kd-dn-gw b{font-size:12.5px}
.kd-dn-wa .kd-dn-kaki{grid-template-columns:1fr;font-size:12px}.kd-dn-wa .kd-dn-alamat{text-align:left}.kd-dn-wa .kd-dn-foto{padding:18px var(--px)}.kd-dn-wa .kd-dn-strip{height:90px}
.kd-dn-foto{position:relative;margin:calc(var(--py) * -1) calc(var(--px) * -1) 6px;padding:30px var(--px) 30px;background-size:cover;background-repeat:no-repeat;border-radius:6px 6px 0 0}
.kd-dn-foto:before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,rgba(0,0,0,.04),rgba(0,0,0,.32))}
.kd-dn-foto .kd-dn-kop{position:relative;max-width:780px;margin:0 auto;padding:16px 22px;border:1px solid rgba(176,141,87,.55);border-radius:16px;background:rgba(255,255,255,.94);box-shadow:0 10px 30px rgba(0,0,0,.22)}
.kd-dn-foto .kd-dn-kop:after{left:22px;right:22px;bottom:9px;border-color:rgba(176,141,87,.6)}
.kd-dn-strip{height:150px;margin:calc(var(--py) * -1) calc(var(--px) * -1) 22px;background-size:cover;background-repeat:no-repeat;border-radius:6px 6px 0 0;border-bottom:3px solid var(--emas)}`;
  document.head.appendChild(s);
}
function _kdDnTgl(a, b) {
  const NB = ["", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const [, m1, d1] = a.split("-").map(Number), [, m2, d2] = (b || a).split("-").map(Number);
  if (a === (b || a)) return `${d1} ${NB[m1]}`;
  return m1 === m2 ? `${d1}–${d2} ${NB[m1]}` : `${d1} ${NB[m1]}–${d2} ${NB[m2]}`;
}
// Beberapa agenda satu tanggal dengan kategori sama (mis. 2 libur) → agenda berikutnya pakai warna pilihannya sendiri agar tetap terlihat campur
const _KD_DN_ALT = {};
const _KD_DN_CADANGAN = ["#7C3AED", "#0EA5E9", "#D97706", "#DB2777", "#059669", "#4F46E5"];
function _kdDnWarnaBeda(es) {
  const pakai = [];
  return es.map((e, i) => {
    let k = _KD_DN_ALT[e.id] || _kdDnWarna(e);
    if (i > 0 && pakai.includes(k.bg)) {
      const kt = _kdDnKatWarna(_kdDnKat(e)), c = String(e.warna || "").toUpperCase();
      const coba = [c, ..._KD_DN_CADANGAN].filter((x) => /^#[0-9A-F]{6}$/.test(x)).map((x) => _kdDnTurunan(x, kt)).find((x) => !pakai.includes(x.bg));
      if (coba) { k = coba; _KD_DN_ALT[e.id] = k; }
    }
    pakai.push(k.bg); return k;
  });
}
function _kdDnBulan(y, m, tengah, ekspor) {
  const n = new Date(y, m, 0).getDate(), awal = (new Date(y, m - 1, 1).getDay() + 6) % 7, hariIni = ekspor ? "" : tanggalISO(new Date());
  const iso = (d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const ev = (t) => (KALDIK_CACHE || []).filter((it) => it.tanggal_mulai <= t && (it.tanggal_selesai || it.tanggal_mulai) >= t).sort((a, b) => _KD_DN_P[_kdDnKat(a)] - _KD_DN_P[_kdDnKat(b)]);
  const sel = []; for (let i = 0; i < awal; i++) sel.push('<div class="kd-dn-k"></div>');
  for (let d = 1; d <= n; d++) {
    const dt = new Date(y, m - 1, d), t = iso(d), w = dt.getDay(), es = ev(t), u = es[0], h = _kdDnHijri(dt), col = (awal + d - 1) % 7;
    let c = "kd-dn-s" + (w === 0 ? " mg" : "") + (h && h.m === 9 ? " ramadhan" : "") + (t === hariIni ? " ini" : ""), st = "";
    if (u) {
      const k = _kdDnWarna(u), kemarin = d > 1 && col > 0 && ev(iso(d - 1))[0]?.id === u.id, besok = d < n && col < 6 && ev(iso(d + 1))[0]?.id === u.id;
      c += " pita" + (kemarin ? "" : " awal") + (besok ? "" : " akhir");
      const warna = [...new Set(_kdDnWarnaBeda(es).map((x) => x.bg))].slice(0, 3);
      const latar = warna.length > 1 ? `linear-gradient(135deg,${warna.map((w, i) => `${w} ${(i / warna.length * 100).toFixed(1)}% ${((i + 1) / warna.length * 100).toFixed(1)}%`).join(",")})` : k.bg;
      if (warna.length > 1) c += " campur";
      st = ` style="--bg:${latar};--fg:${k.fg}"`;
    }
    const hj = t === hariIni ? "<b style=\"color:#B08D57\">hari ini</b>" : !h ? "" : h.d === 1 ? `<b style="color:#B08D57">${h.pendek}</b>` : h.d;
    const titik = "";
    const klik = ekspor ? "" : ` onclick="klikTanggalKaldik('${t}')"`;
    sel.push(`<div class="${c}"${st}${klik} title="${escapeHtml(es.map((e) => e.judul).join(", "))}">${h && h.d === 1 && h.m === 9 ? '<span class="sabit">🌙</span>' : ""}<span class="m">${d}</span><span class="h">${hj}</span>${titik}</div>`);
  }
  while (sel.length < 42) sel.push('<div class="kd-dn-k"></div>');
  let baris = "";
  for (let i = 0; i < 42; i += 7) {
    const sen = new Date(y, m - 1, i - awal + 1), no = _kdBulanTambahan(y, m) ? 0 : _KD_DN_PEKAN[tanggalISO(sen)];
    const kosong = i - awal + 1 > n;
    baris += `<div class="kd-dn-mg"><div class="kd-dn-pk">${no && !kosong ? "P" + no : ""}</div>${sel.slice(i, i + 7).join("")}</div>`;
  }
  const a = iso(1), b = iso(n), daftar = (KALDIK_CACHE || []).filter((it) => it.tanggal_mulai <= b && (it.tanggal_selesai || it.tanggal_mulai) >= a).sort((p, q) => p.tanggal_mulai < q.tanggal_mulai ? -1 : 1);
  const ket = _kdKelompokLegenda(daftar).map(({ it, semua }) => {
    const k = _KD_DN_ALT[it.id] || _kdDnWarna(it);
    const tg = semua.map((x) => { const d1 = +(x.tanggal_mulai < a ? a : x.tanggal_mulai).slice(8), d2 = +((x.tanggal_selesai || x.tanggal_mulai) > b ? b : (x.tanggal_selesai || x.tanggal_mulai)).slice(8); return d1 === d2 ? d1 : d1 + "–" + d2; }).join(", ");
    return `<div style="--fg:${k.fg}"><span>${k.ik}</span><span class="tg">${tg}</span><span class="nm">${escapeHtml(it.judul)}</span></div>`;
  }).join("");
  const h1 = _kdDnHijri(new Date(y, m - 1, 1)), h2 = _kdDnHijri(new Date(y, m - 1, n));
  const hjJudul = !h1 ? "" : h1.panjang === h2.panjang ? h1.panjang : h1.panjang.replace(/\s*\d+(\s*H)?$/, "") + " – " + h2.panjang;
  let hjAr = "";
  try { const fA = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { month: "long" }), fY = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { year: "numeric" });
    const g = Number(_kdOpsi("geserHijri")) || 0, dA = new Date(y, m - 1, 1 + g), dB = new Date(y, m - 1, n + g), a1 = fA.format(dA), a2 = fA.format(dB);
    hjAr = (a1 === a2 ? a1 : a1 + " – " + a2) + " " + fY.format(dB); } catch (e) {}
  const NBL = typeof NAMA_BULAN_KALDIK !== "undefined" ? NAMA_BULAN_KALDIK : {};
  return `<div class="kd-dn-bln${tengah ? " tengah" : ""}"><div class="kd-dn-bh"><div><b>${String(NBL[m] || m).toUpperCase()}<em>${y}</em></b><span class="hj">${hjJudul}${hjAr ? ` <span class="hj-ar" dir="rtl">${hjAr}</span>` : ""}</span></div>${_kdTampilHE() ? `<span class="kd-dn-he">${_kdHariEfektif(y, m)} hari efektif${_kdBulanTambahan(y, m) ? "*" : ""}</span>` : ""}</div>
    <div class="kd-dn-hh"><div title="Pekan efektif ke-">Pkn</div>${["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((x) => `<div>${x}</div>`).join("")}</div>${baris}${ket ? `<div class="kd-dn-ket">${ket}</div>` : ""}</div>`;
}
const KD_DN_MOMEN = [["📚", "Awal KBM", /awal kbm/i], ["🌙", "Awal Ramadhan", /awal ramadhan/i], ["🕌", "Idul Fitri", /idul fitri/i], ["📝", "Sumatif Tengah", /sumatif tengah|\bsts\b|\buts\b|\bpts\b/i], ["🕌", "Maulid Nabi", /maulid/i], ["🐑", "Idul Adha", /idul adha/i], ["📝", "Sumatif Akhir", /sumatif akhir|\bsas\b|\buas\b|\bpas\b/i], ["📘", "Pembagian Rapor", /rapor|raport|rapot/i]];
function _kdDunia(bulanList, ekspor, opsi = {}) {
  for (const x in _KD_DN_ALT) delete _KD_DN_ALT[x];
  _kdDnCss();
  const p = typeof _pKaldik === "function" ? _pKaldik() : {}, d = _kdAktif(), genap = _kdSemester() === "genap";
  const { val: ta } = typeof _tahunAjaranKaldik === "function" ? _tahunAjaranKaldik() : { val: "" };
  const NBL = typeof NAMA_BULAN_KALDIK !== "undefined" ? NAMA_BULAN_KALDIK : {};
  const [y1, m1] = bulanList[0], [y2, m2] = bulanList[bulanList.length - 1];
  const a = `${y1}-${String(m1).padStart(2, "0")}-01`, b = `${y2}-${String(m2).padStart(2, "0")}-31`;
  const [ys, ms] = (opsi.semua || bulanList)[0], [ye, me] = (opsi.semua || bulanList)[(opsi.semua || bulanList).length - 1];
  const isiSmt = (KALDIK_CACHE || []).filter((it) => it.tanggal_mulai <= `${ye}-${String(me).padStart(2, "0")}-31` && (it.tanggal_selesai || it.tanggal_mulai) >= `${ys}-${String(ms).padStart(2, "0")}-01`).sort((x, z) => x.tanggal_mulai < z.tanggal_mulai ? -1 : 1);
  const isi = (KALDIK_CACHE || []).filter((it) => it.tanggal_mulai <= b && (it.tanggal_selesai || it.tanggal_mulai) >= a).sort((x, z) => x.tanggal_mulai < z.tanggal_mulai ? -1 : 1);
  const tanpaLogo = !p.logo_kiri_url && !p.logo_kanan_url;
  const logo = (u, kiri) => u ? `<div class="kd-dn-logo"><img src="${u}" crossorigin="anonymous"/></div>` : `<div class="kd-dn-logo">${kiri && tanpaLogo && typeof htmlLogoSekolah === "function" ? htmlLogoSekolah(60) : ""}</div>`;
  const ada = new Set(isi.map(_kdDnKat));
  const kunci = Object.entries(KD_DN_K).filter(([k]) => ada.has(k)).map(([kk]) => _kdDnKatWarna(kk)).map((k) => `<span><i style="background:${k.bg};box-shadow:inset 0 0 0 1.5px ${k.fg}"></i>${k.n}</span>`).join("")
    + '<span class="hj"><i style="background:repeating-linear-gradient(135deg,rgba(176,141,87,.3) 0 4px,transparent 4px 8px)"></i>Bulan Ramadhan · angka kecil = tanggal Hijriah</span>';
  _kdDnHitungPekan(opsi.semua || bulanList);
  const ganjil = !opsi.wa && !opsi.wa1 && bulanList.length % 3 === 1;
  const kolomWa1 = bulanList.length === 6 ? 3 : 4, slotMomen = opsi.wa1 && bulanList.length % kolomWa1 !== 0;
  const grid = bulanList.map(([y, m], i) => _kdDnBulan(y, m, ganjil && i === bulanList.length - 1, ekspor)).join("");
  const momen = KD_DN_MOMEN.map(([ik, nama, re]) => { const it = isiSmt.find((x) => re.test(x.judul || "")); return it ? { ik, nama, it } : null; }).filter(Boolean).slice(0, 7);
  const qr = (d.qrLink || "").trim();
  const ttd = d.ttdTampil && (d.ttdNama || "").trim();
  const foto = p.kaldik_latar_url && (d.kopFoto || "penuh") !== "tanpa" ? (d.kopFoto || "penuh") : "";
  const fotoGaya = foto ? `background-image:url('${p.kaldik_latar_url}');background-position:${p.kaldik_latar_pos_x ?? 50}% ${p.kaldik_latar_pos_y ?? 50}%;` : "";
  const akhir = opsi.akhir !== false, semua = opsi.semua || bulanList;
  const [, mA] = semua[0], [yZ, mZ] = semua[semua.length - 1];
  return `<div class="kd-dn${ekspor ? " kd-dn-ekspor" : ""}${opsi.wa ? " kd-dn-wa" : ""}${opsi.wa1 ? " kd-dn-wa1" : ""}" style="${opsi.wa1 ? `--kol:${kolomWa1}` : ""}">
    <div class="kd-dn-wm">${p.logo_kiri_url || p.logo_kanan_url ? `<img src="${p.logo_kiri_url || p.logo_kanan_url}" crossorigin="anonymous"/>` : (typeof htmlLogoSekolah === "function" ? htmlLogoSekolah(460) : "")}</div>
    ${foto === "strip" ? `<div class="kd-dn-strip" style="${fotoGaya}"></div>` : ""}${foto === "penuh" ? `<div class="kd-dn-foto" style="${fotoGaya}">` : ""}
    <div class="kd-dn-kop">${logo(p.logo_kiri_url, true)}<div class="kd-dn-kt"><small>KALENDER AKADEMIK</small><h1>Semester <i>${genap ? "Genap" : "Ganjil"}</i></h1>
      <div>${escapeHtml(p.nama_lembaga_kop || "PKBM Al-Umm Barabai")} · Tahun Ajaran ${escapeHtml(ta)} · ${NBL[mA]} – ${NBL[mZ]} ${yZ}</div>${opsi.wa ? `<div class="kd-dn-bagian">Bagian ${opsi.bagian} dari ${opsi.total} · ${NBL[m1]}${m1 !== m2 ? " – " + NBL[m2] : ""} ${y2}</div>` : ""}
      ${(d.teksMotto || "").trim() ? `<div class="kd-dn-motto" dir="auto">${escapeHtml(d.teksMotto.trim())}</div>` : ""}</div>${logo(p.logo_kanan_url)}</div>${foto === "penuh" ? "</div>" : ""}
    ${_kdOpsi("dnWarna") === "pilihan" ? "" : `<div class="kd-dn-kunci">${kunci}</div>`}
    <div class="kd-dn-grid">${grid}${slotMomen && momen.length ? `<div class="kd-dn-bln kd-dn-momen-k"><h3>MOMEN PENTING</h3>${momen.map(({ ik, nama, it }) => `<div style="--fg:${_kdDnWarna(it).fg}"><i>${ik}</i><span><b>${nama}</b><small>${_kdDnTgl(it.tanggal_mulai, it.tanggal_selesai)}</small></span></div>`).join("")}</div>` : ""}</div>
    ${akhir && !opsi.wa1 && momen.length ? `<div class="kd-dn-momen"><h3>MOMEN PENTING SEMESTER</h3><div class="kd-dn-gw">${momen.map(({ ik, nama, it }) => `<div style="--fg:${_kdDnWarna(it).fg}"><i>${ik}</i><b>${nama}</b><span>${_kdDnTgl(it.tanggal_mulai, it.tanggal_selesai)}</span></div>`).join("")}</div></div>` : ""}
    ${akhir && (qr || ttd || (d.alamatKop || "").trim() ? `<div class="kd-dn-kaki">
      <div class="kd-dn-qr">${qr ? `<div class="kotak" data-qr="${escapeHtml(qr)}"></div><div>Pindai untuk melihat<br>kalender terbaru di HP</div>` : ""}</div>
      <div class="kd-dn-ttd">${ttd ? `${escapeHtml(d.ttdKota || "")}<br>${escapeHtml(d.ttdJabatan || "Kepala Sekolah")}<div class="ruang"></div><b>${escapeHtml(d.ttdNama)}</b>` : ""}</div>
      <div class="kd-dn-alamat">${escapeHtml(d.alamatKop || "").replace(/\n/g, "<br>")}${_kdTampilHE() ? `<br>Hari efektif: ${String(_kdOpsi("hariSekolah")) === "5" ? "Senin–Jumat" : "Senin–Sabtu"}, dikurangi hari libur.` : ""}</div></div>` : "")}
  </div>`;
}
// QR dibuat setelah HTML terpasang (pustaka qrcode-generator, sama seperti di Profil)
async function _kdDnPasangQr(root) {
  const box = root && root.querySelector(".kd-dn-qr .kotak[data-qr]"); if (!box) return;
  try {
    if (!window.qrcode) await new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
    const q = qrcode(0, "M"); q.addData(unescape(encodeURIComponent(box.dataset.qr))); q.make();
    box.innerHTML = q.createSvgTag({ cellSize: 2, margin: 0 }).replace("<svg ", '<svg style="width:100%;height:100%;display:block" ');
  } catch (e) { box.remove(); }
}

// ── Ekspor khusus WhatsApp: 2 bulan per gambar, lebar 540px × skala 2 = 1080px (ukuran asli layar HP),
//    jadi WA tidak perlu mengecilkan banyak dan tulisan tetap jelas walau dikirim tanpa HD ──
let _KD_WA_FILE = [];
async function _kdEksporWa() {
  if (typeof html2canvas === "undefined") { toast("Modul ekspor gambar belum siap, coba lagi sebentar", "err"); return; }
  toast("Menyiapkan gambar untuk WhatsApp...");
  const { awal, akhir } = _tahunAjaranKaldik(), semua = _kdBulanList(awal, akhir), bagian = [];
  for (let i = 0; i < semua.length; i += 2) bagian.push(semua.slice(i, i + 2));
  const w = document.createElement("div"); w.style.cssText = "position:absolute;left:-99999px;top:0"; document.body.appendChild(w);
  _KD_WA_FILE = [];
  try {
    for (let i = 0; i < bagian.length; i++) {
      w.innerHTML = _kdDunia(bagian[i], true, { wa: true, bagian: i + 1, total: bagian.length, akhir: i === bagian.length - 1, semua });
      await _kdDnPasangQr(w); if (document.fonts) { try { await document.fonts.ready; } catch (e) {} }
      await new Promise((r) => setTimeout(r, 60));
      const c = await html2canvas(w.querySelector(".kd-dn"), { backgroundColor: "#ffffff", scale: 2, useCORS: true, imageTimeout: 15000, windowWidth: 1400, onclone: _bersihWarnaKanvas });
      const blob = await new Promise((r) => c.toBlob(r, "image/png"));
      _KD_WA_FILE.push(new File([blob], `Kaldik_${_kdSemester() === "genap" ? "Genap" : "Ganjil"}_${i + 1}dari${bagian.length}.png`, { type: "image/png" }));
    }
  } catch (e) { console.error(e); toast("Gagal membuat gambar: " + e.message, "err"); return; }
  finally { w.remove(); }
  const bisaBagikan = navigator.canShare && navigator.canShare({ files: _KD_WA_FILE });
  openModal(`<h3>📱 Gambar WhatsApp Siap</h3><div style="font-size:12px;color:var(--text-secondary);margin:-6px 0 12px;">${_KD_WA_FILE.length} gambar · 2 bulan per gambar · lebar 1080 piksel (pas layar HP).</div>
    ${bisaBagikan ? '<button class="btn btn-wa" style="width:100%;margin-bottom:8px" onclick="_kdBagikanWa()">📤 Bagikan Langsung (pilih WhatsApp)</button>' : ""}
    <button class="btn btn-outline" style="width:100%" onclick="_kdUnduhWa()">⬇️ Unduh Semua Gambar</button>
    <p style="font-size:11px;color:var(--text-secondary);margin:10px 0 0">Kirim keempatnya sekaligus supaya tampil sebagai satu album di grup.</p>`);
}
async function _kdBagikanWa() {
  try { await navigator.share({ files: _KD_WA_FILE, title: "Kalender Akademik" }); closeModal(); }
  catch (e) { if (e && e.name !== "AbortError") _kdUnduhWa(); }
}
function _kdUnduhWa() {
  _KD_WA_FILE.forEach((f, i) => setTimeout(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, i * 400));
  closeModal();
}

// ── WhatsApp satu gambar: susunan hampir persegi, sisi terpanjang = 1600px (batas WA kualitas biasa)
//    sehingga WA tidak mengecilkan lagi → tulisan tetap tajam ──
async function _kdEksporWa1(hd) {
  if (typeof html2canvas === "undefined") { toast("Modul ekspor gambar belum siap, coba lagi sebentar", "err"); return; }
  toast("Menyiapkan gambar untuk WhatsApp...");
  const { awal, akhir } = _tahunAjaranKaldik(), semua = _kdBulanList(awal, akhir);
  const w = document.createElement("div"); w.style.cssText = "position:absolute;left:-99999px;top:0"; document.body.appendChild(w);
  try {
    w.innerHTML = _kdDunia(semua, true, { wa1: true, semua });
    await _kdDnPasangQr(w); if (document.fonts) { try { await document.fonts.ready; } catch (e) {} }
    await new Promise((r) => setTimeout(r, 60));
    const el = w.querySelector(".kd-dn"), skala = (hd ? 3200 : 1599) / Math.max(el.offsetWidth, el.offsetHeight);
    const c = await html2canvas(el, { backgroundColor: "#ffffff", scale: skala, useCORS: true, imageTimeout: 15000, windowWidth: 1400, onclone: _bersihWarnaKanvas });
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    _KD_WA_FILE = [new File([blob], `Kaldik_${_kdSemester() === "genap" ? "Genap" : "Ganjil"}_WhatsApp${hd ? "_HD" : ""}.png`, { type: "image/png" })];
  } catch (e) { console.error(e); toast("Gagal membuat gambar: " + e.message, "err"); return; }
  finally { w.remove(); }
  const bisaBagikan = navigator.canShare && navigator.canShare({ files: _KD_WA_FILE });
  openModal(`<h3>📱 Gambar WhatsApp Siap</h3><div style="font-size:12px;color:var(--text-secondary);margin:-6px 0 12px;">${hd ? "1 gambar utuh resolusi HD. <b>Saat mengirim di WhatsApp, ketuk ikon HD</b> supaya tidak dikecilkan." : "1 gambar utuh berisi semua bulan, ukuran pas batas WhatsApp."}</div>
    ${bisaBagikan ? '<button class="btn btn-wa" style="width:100%;margin-bottom:8px" onclick="_kdBagikanWa()">📤 Bagikan Langsung (pilih WhatsApp)</button>' : ""}
    <button class="btn btn-outline" style="width:100%" onclick="_kdUnduhWa()">⬇️ Unduh Gambar</button>`);
}
