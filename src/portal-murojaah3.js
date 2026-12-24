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
const MH = { juz: 0, hal: 0, uji: lsP.get("ps:mhUji", false), buka: new Set(), putar: false };
async function bukaMushaf(juz, hal) {
  try { await muatJuz(juz); } catch (e) { return toastP("Gagal memuat teks Al-Qur'an. Periksa internet."); }
  const hals = [...new Set(G.juzData[juz].map((x) => x[4]))];
  if (juz !== MH.juz) MH.buka = new Set();
  MH.juz = juz; MH.hal = hals.includes(hal) ? hal : hals.includes(MH.hal) ? MH.hal : hals[0];
  gambarMushaf(true);
}
function gantiHal(h) { hentikanAudio(); MH.putar = false; MH.buka = new Set(); MH.hal = h; getar(10); gambarMushaf(true); }
function aturUjiMh(v) { MH.uji = v; lsP.set("ps:mhUji", v); MH.buka = new Set(); getar(10); gambarMushaf(); }
function bukaAyatMh(no) { if (!MH.uji) return; MH.buka.has(no) ? MH.buka.delete(no) : MH.buka.add(no); getar(8); gambarMushaf(); }
function semuaMh(buka) { const ay = G.juzData[MH.juz].filter((x) => x[4] === MH.hal); MH.buka = buka ? new Set(ay.map((x) => x[0])) : new Set(); gambarMushaf(); }
function gambarMushaf(keAtas) {
  const a = G.juzData[MH.juz], hals = [...new Set(a.map((x) => x[4]))], k = hals.indexOf(MH.hal), ay = a.filter((x) => x[4] === MH.hal);
  const surahHal = [...new Set(ay.map((x) => x[1]))], dibuka = ay.filter((x) => MH.buka.has(x[0])).length;
  const teksAyat = ay.map((x, n) => {
    const kepala = x[2] === 1 ? `<div class="mh-surah"><span>سُورَةُ ${escP(namaSurahAr(x[1]))}</span><small>${escP(namaSurah(x[1]))}</small></div>${x[1] !== 1 && x[1] !== 9 ? `<div class="mh-basmalah quran">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>` : ""}` : "";
    const tutup = MH.uji && !MH.buka.has(x[0]), w = kata(x[3]);
    const isi = tutup ? `${escP(w[0])} <span class="mh-titik">${"•".repeat(Math.min(6, Math.max(2, w.length - 1)))}</span>` : escP(x[3]);
    return `${kepala}<span class="mh-ayat${n === 0 ? " mh-awal" : ""}${tutup ? " mh-tutup" : ""}" id="mh-${x[0]}" onclick="bukaAyatMh(${x[0]})">${isi}</span> <button class="mh-no" onclick="event.stopPropagation();putarAyatMh(${x[0]})" aria-label="Putar ayat ${x[2]}">${ANGKA_AR(x[2])}</button> `;
  }).join("");
  kerangkaGame(`Halaman ${MH.hal}`, `MUSHAF MADINAH · JUZ ${MH.juz}`, `
    <div class="kartu kaca masuk" style="padding:10px">
      <div style="display:flex;align-items:center;gap:8px"><button class="ic ic1 pegas mh-nav" ${k <= 0 ? "disabled" : ""} onclick="gantiHal(${hals[k - 1]})" aria-label="Halaman sebelumnya">${svgP(D.kiri, 18)}</button>
        <div style="flex:1;text-align:center"><b style="font-size:16px;color:var(--tx)">Halaman ${MH.hal}</b><small style="display:block;color:#5a5474;font-weight:700">${surahHal.map(namaSurah).map(escP).join(" · ")} · ${k + 1} dari ${hals.length}</small></div>
        <button class="ic ic1 pegas mh-nav" ${k >= hals.length - 1 ? "disabled" : ""} onclick="gantiHal(${hals[k + 1]})" aria-label="Halaman berikutnya" style="transform:scaleX(-1)">${svgP(D.kiri, 18)}</button></div>
      <div class="mh-hal">${hals.map((h) => `<button class="${h === MH.hal ? "on" : ""}" onclick="gantiHal(${h})">${h}</button>`).join("")}</div></div>
    <div class="kartu kaca masuk" style="padding:6px;display:flex;gap:4px">
      <button class="pegas mh-tab${!MH.uji ? " on" : ""}" onclick="aturUjiMh(false)">📖 Baca &amp; Hafalkan</button>
      <button class="pegas mh-tab${MH.uji ? " on" : ""}" onclick="aturUjiMh(true)">🙈 Uji Hafalan</button></div>
    <div class="kartu mh-kertas masuk"><div class="mh-kop"><span>الجزء ${ANGKA_AR(MH.juz)}</span><span>${escP(surahHal.map(namaSurahAr).join(" · "))}</span></div>
      <p class="quran mh-teks">${teksAyat}</p><div class="mh-kaki">${ANGKA_AR(MH.hal)}</div></div>
    <p style="margin:-4px 4px 10px;font-size:11.5px;color:#5a5474;font-weight:700">🔑 Ayat bergaris emas = <b>pembuka halaman</b>. Ketuk nomor ayat untuk mendengar. ${MH.uji ? `Ketuk ayat yang tertutup untuk membukanya (${dibuka}/${ay.length} dibuka).` : "Hafalkan, lalu pindah ke <b>Uji Hafalan</b>."}</p>
    <div class="grid2">${MH.uji ? `<button class="tombol garis" onclick="semuaMh(${dibuka < ay.length})">${dibuka < ay.length ? "👁️ Buka Semua" : "🙈 Tutup Semua"}</button>` : `<button class="tombol garis" onclick="aturUjiMh(true)">🙈 Uji Halaman Ini</button>`}<button class="tombol" onclick="putarHalamanMh()">${svgP(MH.putar ? D.jam : D.putar, 17)} ${MH.putar ? "Hentikan" : "Putar Halaman"}</button></div>
    <div class="kartu kaca masuk" style="display:flex;gap:12px;align-items:center;margin-top:12px">${icP(D.medali, 4, 44, 15, 21)}<div style="flex:1"><b style="font-size:13.5px;color:var(--tx)">Sudah hafal letak halamannya?</b><small style="display:block;color:#5a5474">Uji di <b>Peta Mushaf</b>: tebak ayat pembuka & nomor halaman Juz ${MH.juz}.</small></div><button class="tombol" style="padding:10px 14px" onclick="hentikanAudio();MH.putar=false;G.mode='halaman';lsP.set('ps:modePil','halaman');aturanMulai(${MH.juz})">Uji</button></div>`, "hentikanAudio();MH.putar=false;bukaMurojaah()");
  if (keAtas) window.scrollTo({ top: 0 });
}
function tandaiMh(no) { document.querySelectorAll(".mh-ayat.mh-aktif").forEach((e) => e.classList.remove("mh-aktif")); const el = $p("mh-" + no); if (el) { el.classList.add("mh-aktif"); el.scrollIntoView({ block: "center", behavior: "smooth" }); } }
function putarAyatMh(no) { MH.putar = false; putar(no); tandaiMh(no); }
function putarHalamanMh() {
  if (MH.putar) { MH.putar = false; hentikanAudio(); return gambarMushaf(); }
  const daftar = G.juzData[MH.juz].filter((x) => x[4] === MH.hal).map((x) => x[0]), hal = MH.hal;
  MH.putar = true; gambarMushaf();
  const main = (i) => {
    if (!MH.putar || MH.hal !== hal || i >= daftar.length) { MH.putar = false; if (MH.hal === hal && $p("mh-" + daftar[0])) gambarMushaf(); return; }
    putar(daftar[i]); tandaiMh(daftar[i]); const au = G.audio; if (au) { au.addEventListener("ended", () => { if (G.audio === au) main(i + 1); }, { once: true }); au.addEventListener("error", () => { MH.putar = false; }, { once: true }); }
  };
  main(0);
}

// ════════════════════ GABUNGAN BEBERAPA JUZ (Alamat Ayat, Kode Ayat, Peta Mushaf) ════════════════════
// Selain pilih satu juz di kisi "Pilih Juz", santri boleh memilih beberapa juz sekaligus (mis. Juz 30–26) → soal diambil acak dari semuanya.
G.pilihGabung = lsP.get("ps:gabung", []);
const gabungAktif = () => !!(G.gabung && G.gabung.length > 1 && MODE[G.mode] && MODE[G.mode].gabung && G.bagian === "pilihan");
function kartuGabung() {
  const m = MODE[G.mode]; if (!m || !m.gabung) return "";
  const pilih = G.pilihGabung || [], urut = G.urutJuz === "mundur" ? URUT_HAFALAN : [...Array(30)].map((_, i) => i + 1);
  return `<div class="kartu kaca masuk" style="animation-delay:.11s"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><p class="judul-bag" style="margin:0">🧭 Gabungan Beberapa Juz</p><b style="color:var(--c2b);font-size:12.5px">${pilih.length} dipilih</b></div>
    <p style="margin:2px 0 8px;font-size:11.5px;color:#5a5474;font-weight:700">${escP(m.n)} dari beberapa juz sekaligus, lebih menantang. Atau pilih satu juz di bawah.</p>
    <div class="gab-cepat">${[["Juz 30–26", rentangUjian(5)], ["Juz 30–26 + 1–5", rentangUjian(10)], ["Juz 1–5", [1, 2, 3, 4, 5]]].map(([n, r]) => `<button class="pegas" onclick="aturGabung(${JSON.stringify(r)})">${n}</button>`).join("")}<button class="pegas hapus" onclick="aturGabung([])">✕ Kosongkan</button></div>
    <div class="gab-juz">${urut.map((j) => `<button class="pegas${pilih.includes(j) ? " on" : ""}" onclick="tukarGabung(${j})">${j}</button>`).join("")}</div>
    <button class="tombol lebar" style="margin-top:10px" ${pilih.length < 2 ? "disabled" : ""} onclick="mulaiGabung()">${svgP(D.piala, 18)} ${pilih.length < 2 ? "Pilih minimal 2 juz" : `Mulai ${escP(m.n)} · Juz ${teksRentang(pilih)}`}</button></div>`;
}
function aturGabung(daftar) { G.pilihGabung = daftar.slice(); lsP.set("ps:gabung", G.pilihGabung); getar(10); bukaMurojaah(); }
function tukarGabung(j) { const p = G.pilihGabung || []; aturGabung(p.includes(j) ? p.filter((x) => x !== j) : [...p, j]); }
function mulaiGabung() { if ((G.pilihGabung || []).length < 2) return; G.gabung = G.pilihGabung.slice(); aturanMulai(G.gabung[0]); }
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
