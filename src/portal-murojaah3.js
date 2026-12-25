// ============================================================
//  PORTAL SANTRI — Murojaah Tantangan (portal.html, sesudah portal-murojaah.js & portal-murojaah2.js)
//  Mode baru (24 Des 2026), semuanya memakai mesin soal yang sama (tingkat kesulitan, penjaga keluar aplikasi, ulasan di akhir):
//   • Jejak Mundur   — sebut ayat SEBELUMNYA (pengecoh: ayat-ayat tetangga)
//   • Pemburu Kembar — ayat mutasyabihat: tebak letaknya (surah : ayat)
//   • Untai Mutiara  — susun ayat kata demi kata, ada 2 kata jebakan
//   • Alamat Ayat    — ketik nomor ayat (tanpa pilihan ganda)
//   • Lompat Tiga    — pilih ayat ke-3 sesudahnya (pengecoh: ayat ke-1, 2, 4)
//   • Kode Ayat      — diberi "surah : nomor ayat", pilih bunyi ayatnya
//   • Peta Mushaf    — halaman Mushaf Madinah: ayat pembuka halaman & nomor halamannya
//   • Mushaf Madinah — belajar/menghafal per halaman (tanpa poin): baca, tutup ayat, putar suara
//  Nomor halaman = kolom ke-5 assets/quran/juz-N.json (pembagian halaman Mushaf Madinah 604 halaman, data Tanzil).
//  Label NEW keemasan berkedip tampil 14 hari sejak tanggal "baru".
// ============================================================
const TGL_BARU_TANTANGAN = "2026-12-24";
(function susunModeBaru() {
  const baru = {
    mundur: { n: "Jejak Mundur", s: "Sebut ayat sebelumnya", ik: "ulang", k: 2, baru: TGL_BARU_TANTANGAN },
    pembeda: { n: "Pemburu Kembar", s: "Letak ayat mutasyabihat", ik: "ganti", k: 3, baru: TGL_BARU_TANTANGAN },
    untai: { n: "Untai Mutiara", s: "Susun kata, awas jebakan", ik: "grafik", k: 4, baru: TGL_BARU_TANTANGAN },
    alamat: { n: "Alamat Ayat", s: "Ketik nomor ayatnya", ik: "kunci", k: 1, baru: TGL_BARU_TANTANGAN, gabung: true },
    lompat: { n: "Lompat Tiga", s: "Ayat ke-3 sesudahnya", ik: "api", k: 3, baru: TGL_BARU_TANTANGAN },
    kode: { n: "Kode Ayat", s: "Nomor ayat → bunyi ayat", ik: "lampu", k: 2, baru: TGL_BARU_TANTANGAN, gabung: true },
    halaman: { n: "Peta Mushaf", s: "Halaman Mushaf Madinah", ik: "medali", k: 4, baru: TGL_BARU_TANTANGAN, gabung: true },
    mushaf: { n: "Mushaf Madinah", s: "Hafalan per halaman", ik: "quran", k: 1, baru: TGL_BARU_TANTANGAN, belajar: true },
  };
  // mode baru tampil paling depan di daftar "Pilih Permainan"
  const lama = Object.entries(MODE).filter(([k]) => k !== "harian");
  lama.forEach(([k]) => delete MODE[k]);
  Object.assign(MODE, baru, Object.fromEntries(lama));
})();
const hariIniP = () => (P.data && P.data.hariIni) || new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const baruAktif = (tgl) => (Date.parse(hariIniP()) - Date.parse(tgl)) / 864e5 < 14;
const adaModeBaru = () => Object.values(MODE).some((m) => m.baru && baruAktif(m.baru));

// ── pembuat soal mode baru ──
// ayat tetangga dalam surah yang sama (pengecoh yang paling menipu)
const hurufAr = (t) => /[\u0621-\u064A]/.test(t); // bukan tanda waqaf/sajdah (۩) saja
const tetangga = (a, i, geser) => geser.map((g) => a[i + g]).filter((y) => y && y[1] === a[i][1]);
function opsiAyat(rnd, a, benar, calon, n = 9) {
  const pakai = [benar], lihat = new Set([polos(benar[3]).join(" ")]);
  for (const y of [...calon, ...kocok(rnd, a)]) { if (pakai.length >= 4) break; const k = polos(y[3]).join(" "); if (!lihat.has(k)) { lihat.add(k); pakai.push(y); } }
  return kocok(rnd, pakai).map((o) => ({ t: potong(o[3], n), benar: o[0] === benar[0], no: o[0] }));
}
Object.assign(PEMBUAT, {
  mundur(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => a[i - 1] && a[i - 1][1] === a[i][1]); if (!idx.length) return PEMBUAT.sambung(rnd, a);
    const i = acakDari(rnd, idx), x = a[i], y = a[i - 1];
    return { jenis: "mundur", tanya: "Jejak mundur! Ayat apa yang <b>sebelum</b> ayat ini?", teks: potong(x[3], 14), audio: null, opsi: opsiAyat(rnd, a, y, kocok(rnd, tetangga(a, i, [1, -2, 2, -3]))), ref: y, info: `${namaSurah(x[1])} : ${x[2]} → sebelumnya ayat ${y[2]}` };
  },
  lompat(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => a[i + 3] && a[i + 3][1] === a[i][1]); if (!idx.length) return PEMBUAT.mundur(rnd, a);
    const i = acakDari(rnd, idx), x = a[i], y = a[i + 3];
    return { jenis: "lompat", tanya: "Lompat tiga! Pilih ayat <b>ke-3 sesudah</b> ayat ini", teks: potong(x[3], 14), audio: null, waktu: 50, opsi: opsiAyat(rnd, a, y, kocok(rnd, tetangga(a, i, [1, 2, 4, 5]))), ref: y, info: `${namaSurah(x[1])} : ${x[2]} → ayat ${y[2]}` };
  },
  pembeda(rnd, a) {
    const g = grupMirip(a); if (!g.length || (g.length < 8 && rnd() < 0.45)) return PEMBUAT.lompat(rnd, a); // juz yang sedikit ayat kembarnya: diselingi Lompat Tiga supaya tetap 10 soal
    const grup = acakDari(rnd, g), ti = acakDari(rnd, grup), x = a[ti], lok = (y) => `${namaSurah(y[1])} : ${y[2]}`;
    const pakai = [], lihat = new Set();
    [ti, ...kocok(rnd, grup.filter((i) => i !== ti))].forEach((i) => { const t = lok(a[i]); if (!lihat.has(t) && pakai.length < 4) { lihat.add(t); pakai.push({ t, benar: i === ti }); } });
    for (const y of kocok(rnd, tetangga(a, ti, [-2, -1, 1, 2, 3, -3]))) { if (pakai.length >= 4) break; const t = lok(y); if (!lihat.has(t)) { lihat.add(t); pakai.push({ t, benar: false }); } }
    for (const y of kocok(rnd, a)) { if (pakai.length >= 4) break; const t = lok(y); if (!lihat.has(t)) { lihat.add(t); pakai.push({ t, benar: false }); } }
    return { jenis: "pembeda", tanya: "Ayat ini punya <b>kembaran</b>. Di mana <b>letak</b> ayat yang persis ini?", teks: potong(x[3], 11), audio: null, opsi: kocok(rnd, pakai), opsiLatin: true, ref: x, info: `${lok(x)} (mutasyabihat)` };
  },
  untai(rnd, a) {
    const calon = a.filter((x) => kata(x[3]).length >= 5); if (!calon.length) return PEMBUAT.susun(rnd, a);
    const x = acakDari(rnd, calon), w = kata(x[3]).filter(hurufAr), awal = w.length > 9 ? Math.floor(rnd() * (w.length - 8)) : 0, jendela = w.slice(awal, awal + 9);
    const jebak = kocok(rnd, kosakata(a).filter((t) => hurufAr(t) && !jendela.includes(t) && Math.abs(t.length - jendela[0].length) <= 4)).slice(0, 2);
    const bagian = kocok(rnd, [...jendela.map((t, i) => ({ t, i })), ...jebak.map((t) => ({ t, i: -1 }))]);
    return { jenis: "untai", ui: "susun", tanya: "Untai kata demi kata sesuai <b>urutan ayat</b>", catatan: `Ketuk ${jendela.length} kata dari kanan ke kiri. Ada <b>2 kata jebakan</b> yang bukan bagian ayat ini!`, bagian, n: jendela.length, audio: null, waktu: 75, ref: x, info: `${namaSurah(x[1])} : ${x[2]}`, potongan: (awal ? "… " : "") + jendela.join(" ") + (awal + 9 < w.length ? " …" : "") };
  },
  alamat(rnd, a) {
    const x = acakDari(rnd, a.filter((y) => kata(y[3]).length >= 3).length ? a.filter((y) => kata(y[3]).length >= 3) : a), dlm = [...new Set(a.map((o) => o[1]))];
    const surahOpsi = dlm.length > 1 ? kocok(rnd, [x[1], ...dlm.filter((s) => s !== x[1]).sort((p, q) => Math.abs(p - x[1]) - Math.abs(q - x[1])).slice(0, 3)]) : null;
    return { jenis: "alamat", ui: "angka", tanya: surahOpsi ? "Ayat ini dari surah apa dan <b>ayat ke berapa</b>?" : `Ayat ini di surah ${escP(namaSurah(x[1]))}. <b>Ayat ke berapa?</b>`, teks: potong(x[3], 14), audio: null, surahOpsi, jwbSurah: x[1], jwbAngka: x[2], label: "Nomor Ayat", ref: x, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  kode(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => tetangga(a, i, [-2, -1, 1, 2]).length >= 2); if (!idx.length) return PEMBUAT.lengkapi(rnd, a);
    const i = acakDari(rnd, idx), x = a[i];
    return { jenis: "kode", tanya: `Kode ayat: <b>${escP(namaSurah(x[1]))} ayat ${x[2]}</b>. Mana bunyi ayatnya?`, teks: `${namaSurahAr(x[1])} ﴿${ANGKA_AR(x[2])}﴾`, audio: null, opsi: opsiAyat(rnd, a, x, kocok(rnd, tetangga(a, i, [-1, 1, -2, 2, 3]))), ref: x, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  halaman(rnd, a) {
    const awalHal = {}; a.forEach((x) => { if (!awalHal[x[4]]) awalHal[x[4]] = x; });
    const hals = Object.keys(awalHal).map(Number).sort((p, q) => p - q); if (hals.length < 3) return PEMBUAT.kode(rnd, a);
    const p = acakDari(rnd, hals), x = awalHal[p], rentang = `${hals[0]}–${hals[hals.length - 1]}`;
    if (rnd() < 0.5) {
      const calon = [p - 1, p + 1, p + 2, p - 2].map((h) => awalHal[h]).filter(Boolean);
      return { jenis: "halaman", tanya: `Ayat apa yang <b>membuka halaman ${p}</b> Mushaf Madinah?`, teks: `صَفْحَة ${ANGKA_AR(p)}`, audio: null, opsi: opsiAyat(rnd, a, x, calon, 6), ref: x, info: `Halaman ${p} dibuka ${namaSurah(x[1])} : ${x[2]}` };
    }
    return { jenis: "halaman", ui: "angka", tanya: "Ayat ini <b>membuka halaman berapa</b> di Mushaf Madinah?", teks: potong(x[3], 12), audio: null, surahOpsi: null, jwbAngka: p, label: "Halaman", petunjuk: `Juz ini: halaman ${rentang}`, ref: x, info: `${namaSurah(x[1])} : ${x[2]} · halaman ${p}` };
  },
});

// ── tampilan jawab angka (Alamat Ayat & Peta Mushaf): papan angka, tanpa pilihan ganda ──
function htmlAngka(s) {
  G.angka = ""; G.surahPil = null;
  return `${s.surahOpsi ? `<div class="kartu kaca" style="padding:12px"><p class="judul-bag" style="margin:0 0 8px">1. Pilih Surah</p><div class="ang-surah">${s.surahOpsi.map((o, n) => `<button class="pegas" id="as-${n}" onclick="pilihSurahAngka(${n})"><b>${escP(namaSurah(o))}</b><small class="quran">${escP(namaSurahAr(o))}</small></button>`).join("")}</div></div>` : ""}
    <div class="kartu kaca" style="padding:12px;text-align:center"><p class="judul-bag" style="margin:0">${s.surahOpsi ? "2. " : ""}Ketik ${escP(s.label)}</p>${s.petunjuk ? `<small style="display:block;color:#5a5474;font-weight:700;margin-top:2px">${escP(s.petunjuk)}</small>` : ""}
      <div id="ang-layar" class="ang-layar">–</div>
      <div class="ang-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map((k) => `<button class="pegas${k === "✓" ? " ok" : k === "⌫" ? " hapus" : ""}" onclick="tekanAngka('${k}')">${k}</button>`).join("")}</div></div>`;
}
function pilihSurahAngka(n) { if (G.kunci) return; getar(8); G.surahPil = n; document.querySelectorAll(".ang-surah button").forEach((b, k) => b.classList.toggle("on", k === n)); }
function tekanAngka(k) {
  if (G.kunci) return; getar(8); const s = G.soal[G.i];
  if (k === "⌫") G.angka = G.angka.slice(0, -1);
  else if (k === "✓") { if (s.surahOpsi && G.surahPil == null) return toastP("Pilih surahnya dulu"); if (!G.angka) return toastP("Ketik angkanya dulu"); return nilaiAngka(false); }
  else if (G.angka.length < 3) G.angka = (G.angka + k).replace(/^0+/, "");
  const l = $p("ang-layar"); if (l) { l.textContent = G.angka || "–"; l.classList.remove("letup"); void l.offsetWidth; l.classList.add("letup"); }
}
function nilaiAngka(habis) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], surah = s.surahOpsi && G.surahPil != null ? s.surahOpsi[G.surahPil] : null;
  const ok = !habis && +G.angka === s.jwbAngka && (!s.surahOpsi || surah === s.jwbSurah);
  (G.pilih = G.pilih || [])[G.i] = G.angka ? { s: surah, a: +G.angka } : -1;
  document.querySelectorAll(".ang-pad button, .ang-surah button").forEach((b) => (b.disabled = true));
  catatJawab(ok);
}
function ulasanAngka(s, ok, p) {
  const teks = (srh, a) => (s.label === "Halaman" ? `Halaman ${a}` : `${srh ? namaSurah(srh) + " · " : ""}ayat ${a}`);
  return `<p class="quran ul-ar">${escP(potong(s.ref[3], 12))}</p>${!ok ? `<small class="ul-lbl salah">Jawabanmu</small><p class="ul-lat">${p && p !== -1 ? escP(teks(p.s, p.a)) : "<i>Tidak dijawab / waktu habis</i>"}</p>` : ""}<small class="ul-lbl benar">${ok ? "Jawabanmu benar" : "Jawaban yang benar"}</small><p class="ul-lat">${escP(teks(s.surahOpsi ? s.jwbSurah : null, s.jwbAngka))}</p>`;
}

// ════════════════════ MUSHAF MADINAH: menghafal per halaman (tanpa poin) ════════════════════
// ── hiasan islami: bintang delapan (rub el hizb) untuk sudut bingkai & kepala surah ──
const HIAS8 = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#9a6a00" stroke-width="1.6"><rect x="8" y="8" width="24" height="24" fill="#f3d98a"/><rect x="8" y="8" width="24" height="24" transform="rotate(45 20 20)" fill="#e9c46a"/><circle cx="20" cy="20" r="6.5" fill="#0f766e"/></g><circle cx="20" cy="20" r="2.4" fill="#fde68a"/></svg>`;
SOROT_GAYA["tab-mh"] = "border-radius:14px;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 10px 16px -8px var(--c1b)";
SOROT_GAYA["jenis-mh"] = "border-radius:16px;background:linear-gradient(150deg,#0f766e,#115e59);box-shadow:0 0 0 2px #e9c46a,0 12px 20px -10px #0f766e";

// ── Tutorial: teknik menghafal nomor ayat & halaman Mushaf Madinah ──
function bukaTeknikHafal() {
  const b = (ik, judul, isi) => `<div class="tk-butir"><span>${ik}</span><div><b>${judul}</b><p>${isi}</p></div></div>`;
  lembar("💡 Teknik Menghafal Nomor Ayat & Halaman", `<div class="tk-kop"><span class="mh-hias">${HIAS8}</span><p>Hafal ayatnya saja belum cukup. Kalau tahu <b>surah, nomor ayat, halaman, dan letaknya</b>, hafalan jadi lebih kuat dan mudah dicari kembali.</p></div>
    ${b("📐", "1. Kenali bentuk Mushaf Madinah", "604 halaman, 15 baris per halaman. Setiap halaman <b>selalu dimulai dengan awal ayat</b> dan diakhiri akhir ayat, jadi tidak ada ayat yang terpotong ke halaman berikutnya.")}
    ${b("🧮", "2. Rumus juz ↔ halaman", "Tiap juz = <b>20 halaman</b>. Halaman awal juz = <b>(juz − 1) × 20 + 2</b>.<br>Contoh: Juz 30 → 29 × 20 + 2 = <b>582</b>. Juz 15 → 14 × 20 + 2 = <b>282</b>.<br>Kebalikannya: juz = (halaman − 2) ÷ 20, bulatkan ke bawah, lalu + 1. Halaman 300 → 298 ÷ 20 = 14,9 → 14 + 1 = <b>Juz 15</b>.<br><small>Pengecualian: Juz 1 mulai halaman 1 (21 halaman), Juz 30 sampai halaman 604 (23 halaman).</small>")}
    ${b("📖", "3. Kanan atau kiri?", "Halaman <b>ganjil di kanan</b>, halaman <b>genap di kiri</b>. Dua halaman yang berhadapan (mis. 583 | 584) dihafal sebagai satu bentangan, seperti foto.")}
    ${b("🔑", "4. Hafalkan ayat pembuka tiap halaman", "Ayat pertama di setiap halaman (bergaris emas di aplikasi) adalah <b>kunci halaman</b>. Kalau ayat pembukanya hafal, nomor halamannya mudah ditebak.")}
    ${b("🔟", "5. Kelompokkan nomor ayat per 10", "Bagi ayat menjadi kelompok 1–10, 11–20, dan seterusnya. Ingat ayat ke-10, 20, 30 sebagai tonggak, lalu hitung maju atau mundur dari tonggak terdekat.")}
    ${b("🧠", "6. Kaitkan nomor dengan makna", "Ingat ayat-ayat yang sering dibahas beserta nomornya, mis. <b>Al-Baqarah 255</b> (Ayat Kursi), <b>Al-Baqarah 183</b> (perintah puasa), <b>Al-Baqarah 286</b> (ayat terakhir). Nomor yang punya cerita lebih lama diingat.")}
    ${b("🗺️", "7. Ingat posisi di halaman", "15 baris dibagi tiga: baris 1–5 <b>atas</b>, 6–10 <b>tengah</b>, 11–15 <b>bawah</b>. Saat menghafal, sebutkan: “Al-Buruj ayat 1, halaman 590, kanan, bawah”.")}
    ${b("🔁", "8. Ucapkan alamatnya setiap murojaah", "Biasakan menyebut <b>surah – ayat – halaman</b> sebelum membaca. Lama-lama nomor ayat dan halaman ikut melekat bersama hafalannya.")}
    <div class="tk-latih"><b>🎯 Latihan di aplikasi</b><p><b>Uji Hafalan</b> (Nomor Ayat & Satu Halaman), <b>Alamat Ayat</b> (ketik nomor ayat), <b>Kode Ayat</b> (nomor → bunyi ayat), dan <b>Peta Mushaf</b> (tebak halaman).</p></div>
    <button class="tombol lebar" onclick="tutupLembar()">${svgP(D.ceklis, 18)} Paham, Mulai Latihan</button>`);
}
// Tata letak PERSIS Mushaf Madinah cetakan 1421 H (yang dipakai aplikasi mushaf sekarang): 15 baris per halaman, nama surah & basmalah ikut dihitung baris.
// assets/quran/mushaf/juz-N.json = { "590": [baris1 … baris15] }; baris = {"h":surah} | {"b":1} | [[noGlobal, ayat, "kata kata", akhirAyat0/1], …] | 0 (kosong, hlm 1–2)
// Sumber: api.quran.com (v2_page, line_v2), diambil 25 Des 2026.
const MSH = {};
async function muatHal(juz) { if (!MSH[juz]) MSH[juz] = await (await fetch(`assets/quran/mushaf/juz-${juz}.json?v=1`)).json(); return MSH[juz]; }
const JENIS_UJI_MH = { awal: ["▶️", "Awal Ayat", "Kata pertama tampak, lanjutkan ayatnya"], akhir: ["◀️", "Akhir Ayat", "Kata terakhir tampak, sebutkan awalnya"], nomor: ["🔢", "Nomor Ayat", "Ayat tampak, tebak nomornya"], penuh: ["📄", "Satu Halaman", "Semua ditutup: ayat, nomor, halaman & letaknya"] };
const MH = { juz: 0, hal: 0, uji: (() => { const v = lsP.get("ps:mhUji", false); return v === true ? "awal" : JENIS_UJI_MH[v] ? v : false; })(), buka: new Set(), putar: false, letak: null };
const letakHal = (h) => (h % 2 ? "kanan" : "kiri"); // Mushaf Madinah: halaman ganjil di kanan, genap di kiri
const barisHal = (h) => (MSH[MH.juz] && MSH[MH.juz][h]) || [];
// daftar ayat di halaman: [[noGlobal, ayat], …] urut
function ayatHal(h) { const d = [], ada = new Set(); barisHal(h).forEach((b) => Array.isArray(b) && b.forEach((sg) => { if (!ada.has(sg[0])) { ada.add(sg[0]); d.push([sg[0], sg[1]]); } })); return d; }
async function bukaMushaf(juz, hal) {
  try { await Promise.all([muatJuz(juz), muatHal(juz)]); } catch (e) { return toastP("Gagal memuat mushaf. Periksa internet."); }
  const hals = Object.keys(MSH[juz]).map(Number).sort((a, b) => a - b);
  if (juz !== MH.juz) MH.buka = new Set();
  MH.juz = juz; MH.hal = hals.includes(hal) ? hal : hals.includes(MH.hal) ? MH.hal : hals[0];
  gambarMushaf(true);
}
function gantiHal(h) { hentikanAudio(); MH.putar = false; MH.buka = new Set(); MH.letak = null; MH.hal = h; getar(10); gambarMushaf(true); }
function aturUjiMh(v) { if (v === true) v = MH.uji || lsP.get("ps:mhJenis", "awal"); MH.uji = v; lsP.set("ps:mhUji", v); if (v) lsP.set("ps:mhJenis", v); MH.buka = new Set(); MH.letak = null; getar(10); gambarMushaf(); }
function bukaAyatMh(k) { if (!MH.uji) return putarAyatMh(k); MH.buka.has(k) ? MH.buka.delete(k) : MH.buka.add(k); getar(8); gambarMushaf(); }
function tekanNoMh(no) { if ((MH.uji === "nomor" || MH.uji === "penuh") && !MH.buka.has("n" + no)) return bukaAyatMh("n" + no); putarAyatMh(no); }
function jawabLetakMh(p) { MH.letak = p; const ok = p === letakHal(MH.hal); getar(ok ? 15 : 60); bunyi(ok); toastP(ok ? "Benar! Halaman " + MH.hal + " ada di " + letakHal(MH.hal) : "Belum tepat, halaman " + MH.hal + " ada di " + letakHal(MH.hal)); gambarMushaf(); }
function semuaMh(buka) { const ay = ayatHal(MH.hal); MH.buka = buka ? new Set([...ay.map((x) => x[0]), ...ay.map((x) => "n" + x[0]), "hal"]) : new Set(); gambarMushaf(); }
function htmlBarisMh(h, halTutup) {
  const u = MH.uji, bar = barisHal(h), pertama = {}, terakhir = {};
  // posisi kata pertama/terakhir tiap ayat di halaman (untuk uji Awal/Akhir Ayat)
  bar.forEach((b, l) => Array.isArray(b) && b.forEach((sg, i) => { const nk = sg[2] ? sg[2].split(" ").length : 0; if (!nk) return; if (!pertama[sg[0]]) pertama[sg[0]] = l + ":" + i + ":0"; terakhir[sg[0]] = l + ":" + i + ":" + (nk - 1); }));
  const awalHal = bar.find((b) => Array.isArray(b) && b.length); const noAwal = awalHal ? awalHal[0][0] : 0;
  return bar.map((b, l) => {
    if (b && b.h) return `<div class="mh-baris mh-kepala"><span class="mh-surah"><i class="mh-hias">${HIAS8}</i><span><b>سُورَةُ ${halTutup ? "؟" : escP(namaSurahAr(b.h))}</b><small>${halTutup ? "Tebak surahnya" : escP(namaSurah(b.h))}</small></span><i class="mh-hias">${HIAS8}</i></span></div>`;
    if (b && b.b) return `<div class="mh-baris mh-basmalah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
    if (!Array.isArray(b)) return `<div class="mh-baris kosong"></div>`;
    return `<div class="mh-baris">${b.map((sg, i) => {
      const [no, ay, tx, akhir] = sg, ditutupAyat = (u === "awal" || u === "akhir" || u === "penuh") && !MH.buka.has(no);
      const kata = tx ? tx.split(" ").map((w, k) => { const pos = l + ":" + i + ":" + k, tampak = !ditutupAyat || (u === "awal" && pos === pertama[no]) || (u === "akhir" && pos === terakhir[no]);
        return `<span class="mh-w${tampak ? "" : " tt"}${no === noAwal ? " mh-awal" : ""}" data-n="${no}" onclick="bukaAyatMh(${no})">${escP(w)}</span>`; }).join("") : "";
      const noTutup = (u === "nomor" || u === "penuh") && !MH.buka.has("n" + no);
      const nomor = akhir ? (noTutup ? `<button class="mh-no tanya" data-n="${no}" onclick="tekanNoMh(${no})" aria-label="Buka nomor ayat">؟</button>` : `<button class="mh-no" data-n="${no}" onclick="tekanNoMh(${no})" aria-label="Putar ayat ${ay}">&#x06DD;${ANGKA_AR(ay)}</button>`) : "";
      return kata + nomor;
    }).join("")}</div>`;
  }).join("");
}
// ukuran huruf menyesuaikan layar supaya satu halaman (15 baris) rapi: baris terpanjang pas selebar wadah, tinggi tidak melebihi tinggiMaks,
// lalu lebar teks dikunci ke baris terpanjang (jarak antarkata merata, kiri-kanan simetris). Dihitung ulang saat layar berubah ukuran.
function pasKanBarisMh(sel = ".mh-teks", tinggiMaks) {
  const wadah = document.querySelector(sel); if (!wadah) return;
  const baris = [...wadah.querySelectorAll(".mh-baris")].filter((b) => !b.classList.contains("kosong")), isiBaris = baris.filter((b) => !b.classList.contains("mh-kepala") && !b.classList.contains("mushaf-surah") && !b.classList.contains("mh-basmalah") && !b.classList.contains("mushaf-basmalah"));
  if (!isiBaris.length) return;
  wadah.style.maxWidth = ""; wadah.style.fontSize = "20px";
  const lebar = wadah.clientWidth, alami = (b) => { let w = 0; [...b.children].forEach((e) => (w += e.offsetWidth)); return w + Math.max(0, b.children.length - 1) * (parseFloat(getComputedStyle(b).columnGap) || 0); };
  let fs = 20;
  for (let c = 0; c < 3; c++) { const maks = Math.max(...isiBaris.map(alami)) / lebar; fs = Math.max(10, Math.min(32, (fs / maks) * 0.97)); wadah.style.fontSize = fs + "px"; }
  if (tinggiMaks && wadah.scrollHeight > tinggiMaks) { fs = Math.max(10, fs * (tinggiMaks / wadah.scrollHeight)); wadah.style.fontSize = fs + "px"; }
  const terpanjang = Math.max(...isiBaris.map(alami));
  wadah.style.maxWidth = Math.min(lebar, Math.ceil(terpanjang * 1.03)) + "px"; wadah.style.marginInline = "auto";
  isiBaris.forEach((b) => b.classList.toggle("tengah", alami(b) < terpanjang * 0.6));
}
let _tPas;
window.addEventListener("resize", () => { clearTimeout(_tPas); _tPas = setTimeout(() => { if (document.querySelector(".mh-teks")) pasKanBarisMh(".mh-teks"); if (document.querySelector(".mushaf-isi.baris15") && typeof _pasSetor15 === "function") _pasSetor15(); }, 150); });
function gambarMushaf(keAtas) {
  const hals = Object.keys(MSH[MH.juz]).map(Number).sort((a, b) => a - b), k = hals.indexOf(MH.hal), ay = ayatHal(MH.hal), u = MH.uji;
  const peta = {}; (G.juzData[MH.juz] || []).forEach((x) => (peta[x[0]] = x[1]));
  const surahHal = [...new Set(ay.map((x) => peta[x[0]]).filter(Boolean))];
  const target = u === "nomor" ? ay.map((x) => "n" + x[0]) : u === "penuh" ? [...ay.map((x) => x[0]), ...ay.map((x) => "n" + x[0])] : u ? ay.map((x) => x[0]) : [];
  const dibuka = target.filter((t) => MH.buka.has(t)).length, halTutup = u === "penuh" && !MH.buka.has("hal");
  const letakTampil = u !== "penuh" || MH.letak, letak = letakHal(MH.hal);
  const y = window.scrollY; _diam = !keAtas;
  try {
    kerangkaGame(`Halaman ${halTutup ? "?" : MH.hal}`, `MUSHAF MADINAH · JUZ ${MH.juz}`, `
    <div class="kartu kaca masuk" style="padding:10px">
      <div style="display:flex;align-items:center;gap:8px"><button class="ic ic1 pegas mh-nav" ${k <= 0 ? "disabled" : ""} onclick="gantiHal(${hals[k - 1]})" aria-label="Halaman sebelumnya">${svgP(D.kiri, 18)}</button>
        <div style="flex:1;text-align:center"><b style="font-size:16px;color:var(--tx)">Halaman ${halTutup ? "?" : MH.hal}</b><small style="display:block;color:#5a5474;font-weight:700">${halTutup ? "Tebak halaman &amp; letaknya" : `${surahHal.map(namaSurah).map(escP).join(" · ")} · ${k + 1} dari ${hals.length}`}</small></div>
        <button class="ic ic1 pegas mh-nav" ${k >= hals.length - 1 ? "disabled" : ""} onclick="gantiHal(${hals[k + 1]})" aria-label="Halaman berikutnya" style="transform:scaleX(-1)">${svgP(D.kiri, 18)}</button></div>
      ${halTutup ? "" : `<div class="mh-hal">${hals.map((h) => `<button class="${h === MH.hal ? "on" : ""}" onclick="gantiHal(${h})">${h}</button>`).join("")}</div>`}</div>
    <div class="kartu kaca masuk ada-sorot" id="tab-mh" style="padding:6px;display:flex;gap:4px">
      <button class="pegas mh-tab${!u ? " terpilih" : ""}" onclick="aturUjiMh(false)">📖 Baca &amp; Hafalkan</button>
      <button class="pegas mh-tab${u ? " terpilih" : ""}" onclick="aturUjiMh(true)">🙈 Uji Hafalan</button></div>
    ${u ? `<div class="mh-jenis ada-sorot" id="jenis-mh">${Object.entries(JENIS_UJI_MH).map(([kj, [ik, n, s]]) => `<button class="pegas${u === kj ? " terpilih" : ""}" onclick="aturUjiMh('${kj}')"><span>${ik}</span><b>${n}</b><small>${s}</small></button>`).join("")}</div>` : ""}
    <div class="mh-bingkai masuk"><i class="mh-sudut a">${HIAS8}</i><i class="mh-sudut b">${HIAS8}</i><i class="mh-sudut c">${HIAS8}</i><i class="mh-sudut d">${HIAS8}</i>
      <div class="mh-kertas"><div class="mh-kop"><span>الجزء ${ANGKA_AR(MH.juz)}</span><span>${halTutup ? "" : escP(surahHal.map(namaSurahAr).join(" · "))}</span></div>
      <div class="mh-teks${MH.hal <= 2 ? " pembuka" : ""}">${htmlBarisMh(MH.hal, halTutup)}</div>
      <div class="mh-kaki-baris"><span class="mh-letak">${letakTampil ? (letak === "kanan" ? "📖 Halaman kanan ▸" : "◂ Halaman kiri 📖") : "Kanan / kiri?"}</span>${halTutup ? `<button class="mh-kaki tanya" onclick="bukaAyatMh('hal')">؟</button>` : `<span class="mh-kaki">${ANGKA_AR(MH.hal)}</span>`}</div></div></div>
    ${u === "penuh" && !MH.letak ? `<div class="kartu kaca masuk mh-tanya-letak"><b>Halaman ini letaknya di mana pada mushaf?</b><div class="grid2"><button class="tombol garis" onclick="jawabLetakMh('kanan')">📖 Kanan</button><button class="tombol garis" onclick="jawabLetakMh('kiri')">Kiri 📖</button></div></div>` : ""}
    <p style="margin:2px 4px 10px;font-size:11.5px;color:#5a5474;font-weight:700">🔑 Ayat bergaris emas = <b>pembuka halaman</b>. 15 baris persis Mushaf Madinah. ${!u ? "Ketuk ayat atau nomornya untuk mendengar. Hafalkan, lalu pindah ke <b>Uji Hafalan</b>." : u === "nomor" ? `Ketuk <b>؟</b> untuk membuka nomor ayat (${dibuka}/${target.length} dibuka).` : u === "penuh" ? `Sebutkan ayatnya, lalu ketuk untuk mencocokkan. Ketuk <b>؟</b> untuk nomor ayat &amp; halaman (${dibuka}/${target.length} dibuka).` : `Ketuk ayat yang tertutup untuk membukanya (${dibuka}/${target.length} dibuka).`}</p>
    <div class="grid2">${u ? `<button class="tombol garis" onclick="semuaMh(${dibuka < target.length})">${dibuka < target.length ? "👁️ Buka Semua" : "🙈 Tutup Semua"}</button>` : `<button class="tombol garis" onclick="aturUjiMh(true)">🙈 Uji Halaman Ini</button>`}<button class="tombol" onclick="putarHalamanMh()">${svgP(MH.putar ? D.jam : D.putar, 17)} ${MH.putar ? "Hentikan" : "Putar Halaman"}</button></div>
    <button class="kartu kaca masuk mh-tutorial pegas" onclick="bukaTeknikHafal()"><span>💡</span><span><b>Teknik Menghafal Nomor Ayat &amp; Halaman</b><small>Cara cepat mengingat letak ayat di Mushaf Madinah</small></span>${svgP(D.kiri, 16)}</button>
    <div class="kartu kaca masuk" style="display:flex;gap:12px;align-items:center;margin-top:12px">${icP(D.medali, 4, 44, 15, 21)}<div style="flex:1"><b style="font-size:13.5px;color:var(--tx)">Sudah hafal letak halamannya?</b><small style="display:block;color:#5a5474">Uji di <b>Peta Mushaf</b>: tebak ayat pembuka &amp; nomor halaman Juz ${MH.juz}.</small></div><button class="tombol" style="padding:10px 14px" onclick="hentikanAudio();MH.putar=false;G.mode='halaman';lsP.set('ps:modePil','halaman');aturanMulai(${MH.juz})">Uji</button></div>`, "hentikanAudio();MH.putar=false;bukaMurojaah()");
  } finally { _diam = false; }
  pasKanBarisMh(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(pasKanBarisMh);
  window.scrollTo({ top: keAtas ? 0 : y });
}
function tandaiMh(no) { document.querySelectorAll(".mh-aktif").forEach((e) => e.classList.remove("mh-aktif")); const el = document.querySelectorAll(`.mh-teks [data-n="${no}"]`); el.forEach((e) => e.classList.add("mh-aktif")); if (el[0]) el[0].scrollIntoView({ block: "center", behavior: "smooth" }); }
function putarAyatMh(no) { MH.putar = false; putar(no); tandaiMh(no); }
function putarHalamanMh() {
  if (MH.putar) { MH.putar = false; hentikanAudio(); return gambarMushaf(); }
  const daftar = ayatHal(MH.hal).map((x) => x[0]), hal = MH.hal;
  MH.putar = true; gambarMushaf();
  const main = (i) => {
    if (!MH.putar || MH.hal !== hal || i >= daftar.length) { MH.putar = false; if (MH.hal === hal) gambarMushaf(); return; }
    putar(daftar[i]); tandaiMh(daftar[i]); const au = G.audio; if (au) { au.addEventListener("ended", () => { if (G.audio === au) main(i + 1); }, { once: true }); au.addEventListener("error", () => { MH.putar = false; }, { once: true }); }
  };
  main(0);
}

// ════════════════════ GABUNGAN BEBERAPA JUZ (Alamat Ayat, Kode Ayat, Peta Mushaf) ════════════════════
// Selain pilih satu juz di kisi "Pilih Juz", santri boleh memilih beberapa juz sekaligus (mis. Juz 30–26) → soal diambil acak dari semuanya.
G.pilihGabung = lsP.get("ps:gabung", []);
const gabungAktif = () => !!(G.gabung && G.gabung.length > 1 && MODE[G.mode] && MODE[G.mode].gabung && G.bagian === "pilihan");
// Mode gabungan memakai SATU pemilih juz saja (kisi "Pilih Juz" di bawah disembunyikan supaya tidak dobel): pilih 1 juz = biasa, 2+ juz = gabungan.
function kartuGabung() {
  const m = MODE[G.mode]; if (!m || !m.gabung) return "";
  const pilih = G.pilihGabung || [], urut = G.urutJuz === "mundur" ? URUT_HAFALAN : [...Array(30)].map((_, i) => i + 1), lj = (P.data && P.data.rekap && P.data.rekap.lj) || [];
  return `<div class="kartu kaca${_diam ? "" : " masuk"}" id="kartu-gabung" style="animation-delay:.11s"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><p class="judul-bag" style="margin:0">🧭 Pilih Juz</p><b style="color:var(--c2b);font-size:12.5px">${pilih.length ? pilih.length + " dipilih" : "boleh lebih dari 1"}</b></div>
    <p style="margin:2px 0 8px;font-size:11.5px;color:#5a5474;font-weight:700">Ketuk satu juz, atau beberapa juz sekaligus supaya ${escP(m.n)} lebih menantang. ★ = juz sudah tuntas. <button class="tk-tautan" onclick="bukaTeknikHafal()">💡 Teknik hafal nomor ayat &amp; halaman</button></p>
    <div class="urut-juz" style="margin-bottom:8px"><button class="${G.urutJuz !== "mundur" ? "on" : ""}" onclick="G.urutJuz='maju';lsP.set('ps:urutJuz','maju');segarkanGabung()">Juz 1 → 30</button><button class="${G.urutJuz === "mundur" ? "on" : ""}" onclick="G.urutJuz='mundur';lsP.set('ps:urutJuz','mundur');segarkanGabung()">Urutan Hafalan</button></div>
    <div class="gab-cepat">${[["Juz 30–26", rentangUjian(5)], ["Juz 30–26 + 1–5", rentangUjian(10)], ["Juz 1–5", [1, 2, 3, 4, 5]]].map(([n, r]) => `<button class="pegas" onclick="aturGabung(${JSON.stringify(r)})">${n}</button>`).join("")}${pilih.length ? `<button class="pegas hapus" onclick="aturGabung([])">✕ Kosongkan</button>` : ""}</div>
    <div class="gab-juz">${urut.map((j) => `<button class="pegas${pilih.includes(j) ? " on" : ""}${lj.includes(j) ? " tuntas" : ""}" onclick="tukarGabung(${j})" aria-pressed="${pilih.includes(j)}">${j}</button>`).join("")}</div>
    <button class="tombol lebar" style="margin-top:10px" ${pilih.length < 1 ? "disabled" : ""} onclick="mulaiGabung()">${svgP(D.piala, 18)} ${!pilih.length ? "Pilih juz dulu" : `Mulai ${escP(m.n)} · Juz ${teksRentang(pilih)}`}</button></div>`;
}
// perbarui kartu di tempat (tanpa menggambar ulang halaman → tidak berkedip, tidak lompat ke atas)
function segarkanGabung() { const el = $p("kartu-gabung"); if (!el) return gambarDiam(bukaMurojaah); _diam = true; try { el.outerHTML = kartuGabung(); } finally { _diam = false; } }
function aturGabung(daftar) { G.pilihGabung = daftar.slice(); lsP.set("ps:gabung", G.pilihGabung); getar(10); segarkanGabung(); }
function tukarGabung(j) { const p = G.pilihGabung || []; aturGabung(p.includes(j) ? p.filter((x) => x !== j) : [...p, j]); }
function mulaiGabung() { const p = G.pilihGabung || []; if (!p.length) return; if (p.length === 1) { G.gabung = null; return aturanMulai(p[0]); } G.gabung = p.slice(); aturanMulai(G.gabung[0]); }
async function soalGabung() {
  const daftar = G.gabung.slice().sort((a, b) => a - b);
  try {
    await Promise.all(daftar.map((j) => muatJuz(j)));
    const asal = {}, semua = [];
    daftar.forEach((j) => G.juzData[j].forEach((x) => { if (asal[x[0]] == null) { asal[x[0]] = j; semua.push(x); } }));
    semua.sort((a, b) => a[0] - b[0]); G.juzData.gab = semua;
    const soal = buatSoal("gab", G.mode, false);
    soal.forEach((s) => { s.juz = asal[s.ref[0]] || daftar[0]; s.info += ` · Juz ${s.juz}`; });
    return soal;
  } catch (e) { toastP("Sebagian juz gagal dimuat, soal diambil dari Juz " + G.juz); G.gabung = null; return buatSoal(G.juz, G.mode, false); }
}

// ════════════════════ CAKUPAN SOAL: tidak berulang sampai semua ayat juz teruji ════════════════════
// Disimpan di HP (lsP "ps:cak:<ruang>:<id>"): s = noGlobal ayat yang sudah diuji pada putaran ini, w = {noGlobal: hitungan saat salah}, n = jumlah soal dijawab.
// • Soal diarahkan ke ayat yang BELUM pernah diuji. Bila hampir semua ayat juz itu sudah teruji → putaran baru (diacak dari awal lagi).
// • Ayat yang dijawab SALAH diulang lagi, tapi baru setelah ≥ JARAK_ULANG soal berikutnya (± 3 sesi), supaya benar-benar diingat, bukan dihafal sesaat.
// Tantangan Harian & Duel tidak memakai ini (soalnya sama untuk semua santri).
const JARAK_ULANG = 30;
const kunciCak = () => "ps:cak:" + P.r + ":" + ((P.akun && P.akun.id) || "tamu");
const bacaCak = () => { const c = lsP.get(kunciCak(), null) || {}; return { s: new Set(c.s || []), w: c.w || {}, n: c.n || 0 }; };
const simpanCak = (c) => lsP.set(kunciCak(), { s: [...c.s].slice(-7000), w: c.w, n: c.n });
function rencanaCakupan(a) {
  const c = bacaCak(), semua = a.map((x) => x[0]), dipakai = new Set();
  let belum = semua.filter((no) => !c.s.has(no));
  if (belum.length <= Math.max(3, Math.round(semua.length * 0.04))) { semua.forEach((no) => c.s.delete(no)); simpanCak(c); belum = semua.slice(); } // putaran baru
  const ada = new Set(semua), jatuhTempo = Object.keys(c.w).map(Number).filter((no) => ada.has(no) && c.n - c.w[no] >= JARAK_ULANG);
  return {
    ingin() { const t = jatuhTempo.filter((no) => !dipakai.has(no)); if (t.length) return new Set(t); const b = belum.filter((no) => !dipakai.has(no)); return b.length ? new Set(b) : null; },
    pakai(no) { dipakai.add(no); },
  };
}
function catatCakupan(s, ok) {
  if (!s || !s.ref || G.harian || G.mode === "duel" || G.mode === "olimpiade") return;
  const c = bacaCak(), no = s.ref[0]; c.n++; c.s.add(no);
  if (ok) delete c.w[no]; else c.w[no] = c.n;
  simpanCak(c);
}
