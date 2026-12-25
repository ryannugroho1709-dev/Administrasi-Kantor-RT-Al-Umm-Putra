// ============================================================
//  PORTAL SANTRI — Murojaah & Klasemen (portal.html)
//  Teks: assets/quran/juz-N.json [[noGlobal, surah, ayat, teks, halaman], …] (rasm Utsmani, Tanzil) + surah.json
//  Suara per ayat: cdn.islamic.network (Al-Husary / Mishary Alafasy) — tidak memakai kuota Supabase.
//  Tantangan Harian: 10 soal campuran, acak dengan benih tanggal+juz → soal sama untuk semua santri hari itu.
//  Mode: sambung (ayat berikutnya), lengkapi (kata hilang), tebak (nama surah), susun (urutkan potongan), awal (sambung dari akhir ayat)
// ============================================================
const QARI = { "ar.husary": "Syaikh Al-Husary", "ar.alafasy": "Syaikh Mishary Alafasy" };
const MODE = {
  harian: { n: "Tantangan Harian", s: "10 soal campuran, sekali sehari", ik: "bintang", k: 3 },
  sambung: { n: "Sambung Ayat", s: "Dengar, pilih ayat berikutnya", ik: "quran", k: 1 },
  lengkapi: { n: "Lengkapi Ayat", s: "Pilih kata yang hilang", ik: "ceklis", k: 2 },
  awal: { n: "Awal–Akhir", s: "Sambung dari akhir ayat", ik: "ganti", k: 4 },
  tebak: { n: "Tebak Surah", s: "Dengar, tebak surahnya", ik: "mik", k: 1 },
  susun: { n: "Susun Ayat", s: "Urutkan potongan ayat", ik: "grafik", k: 2 },
  mirip: { n: "Ayat Mirip", s: "Bedakan ayat yang serupa", ik: "ganti", k: 3 },
  kata: { n: "Kata demi Kata", s: "Sambung ayat kata per kata", ik: "ceklis", k: 4 },
  ulang: { n: "Ulang Ayat", s: "Ayat yang pernah salah", ik: "ulang", k: 1 },
  duel: { n: "Duel", s: "Soal sama dengan lawan", ik: "piala", k: 3 },
  ujian: { n: "Ujian Hafalan", s: "Gabungan beberapa juz", ik: "piala", k: 4 },
};
const G = { urutJuz: lsP.get("ps:urutJuz", "maju"), ujN: lsP.get("ps:ujN", 5), ujArah: lsP.get("ps:ujArah", "mundur"), juzData: {}, surah: null, mode: lsP.get("ps:mode", "harian"), qari: lsP.get("ps:qari", "ar.husary"), soal: [], i: 0, benar: 0, mulai: 0, t: null, sisa: 0, audio: null, kunci: false, jawab: [], bagian: lsP.get("ps:bagian", "harian"), aktif: false, keluar: 0, tKeluar: 0 };
// Tingkat kesulitan (dipilih sebelum mulai, disimpan di HP). Duel selalu Sedang supaya adil. Poin dikali faktor di server (functions/api/portal.js TINGKAT).
const TINGKAT = {
  mudah: { n: "Mudah", ik: "🌱", w: 1.5, dengar: 3, opsi: 3, f: 0.8, ket: "Waktu lebih lama, 3 pilihan, dengar ulang 3x" },
  sedang: { n: "Sedang", ik: "📗", w: 1, dengar: 2, opsi: 4, f: 1, ket: "Seperti biasa" },
  sulit: { n: "Sulit", ik: "🔥", w: 0.65, dengar: 1, opsi: 4, f: 1.3, ket: "Waktu singkat, Sambung Ayat hanya suara (teks disembunyikan), dengar ulang 1x" },
  hafizh: { n: "Hafizh", ik: "👑", w: 0.45, dengar: 0, opsi: 4, f: 1.6, pendek: true, ket: "Waktu sangat singkat, tanpa dengar ulang, teks disembunyikan, pilihan jawaban hanya 3 kata awal" },
};
const tingkatKini = () => (G.mode === "duel" || G.mode === "olimpiade" ? "sedang" : TINGKAT[lsP.get("ps:tk", "sedang")] ? lsP.get("ps:tk", "sedang") : "sedang");
const TK = () => TINGKAT[tingkatKini()];
const uiS = (s) => (s && (s.ui || s.jenis)) || ""; // tampilan soal: mode baru boleh meminjam tampilan susun / angka (src/portal-murojaah3.js)
function pilihTingkat(k, juz) { lsP.set("ps:tk", k); getar(10); aturanMulai(juz); }
// awal tiap juz (2 kata pertama, dari teks Tanzil di aplikasi ini)
const AWAL_JUZ = ["ٱلْحَمْدُ لِلَّهِ","سَيَقُولُ ٱلسُّفَهَآءُ","تِلْكَ ٱلرُّسُلُ","كُلُّ ٱلطَّعَامِ","وَٱلْمُحْصَنَٰتُ مِنَ","لَّا يُحِبُّ","لَتَجِدَنَّ أَشَدَّ","وَلَوْ أَنَّنَا","قَالَ ٱلْمَلَأُ","وَٱعْلَمُوٓا۟ أَنَّمَا","إِنَّمَا ٱلسَّبِيلُ","وَمَا مِن","وَمَآ أُبَرِّئُ","الٓر تِلْكَ","سُبْحَٰنَ ٱلَّذِىٓ","قَالَ أَلَمْ","ٱقْتَرَبَ لِلنَّاسِ","قَدْ أَفْلَحَ","وَقَالَ ٱلَّذِينَ","فَمَا كَانَ","وَلَا تُجَٰدِلُوٓا۟","وَمَن يَقْنُتْ","وَمَآ أَنزَلْنَا","فَمَنْ أَظْلَمُ","إِلَيْهِ يُرَدُّ","حمٓ","قَالَ فَمَا","قَدْ سَمِعَ","تَبَٰرَكَ ٱلَّذِى","عَمَّ يَتَسَآءَلُونَ"];
const ANGKA_AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const UJIAN_PIL = [1, 5, 10, 15, 20, 25, 30];
// Urutan hafalan kurikulum Al Umm: Juz 30, 29, 28, 27, 26 lalu Juz 1 sampai 25.
// "Hafal 10 juz" = Juz 30–26 + Juz 1–5; "8 juz" = Juz 30–26 + Juz 1–3.
const URUT_HAFALAN = [30, 29, 28, 27, 26, ...Array.from({ length: 25 }, (_, i) => i + 1)];
const rentangUjian = (n) => URUT_HAFALAN.slice(0, n);
const teksRentang = (rg) => { const a = rg.filter((j) => j >= 26).sort((x, y) => y - x), b = rg.filter((j) => j < 26).sort((x, y) => x - y), t = (r) => (r.length > 1 ? r[0] + "–" + r[r.length - 1] : String(r[0])); return [a, b].filter((r) => r.length).map(t).join(" + "); };
const jl = () => (typeof gabungAktif === "function" && gabungAktif() ? `Gabungan ${G.gabung.length} Juz` : G.mode === "ujian" && G.rentang ? `Ujian ${G.rentang.length} Juz` : G.mode === "fokus" && G.fokus ? namaSurah(G.fokus) : G.mode === "ulang" ? "Ulang Ayat" : `Juz ${G.juz}`);
const jlU = () => (typeof gabungAktif === "function" && gabungAktif() ? `JUZ ${teksRentang(G.gabung)}` : G.mode === "ujian" && G.rentang ? `JUZ ${Math.min(...G.rentang)}–${Math.max(...G.rentang)}` : G.mode === "fokus" && G.fokus ? namaSurah(G.fokus).toUpperCase() : G.mode === "ulang" ? "AYAT PILIHAN" : `JUZ ${G.juz}`);
// tab bagian murojaah: Harian · Pilihan · Ujian · Ziyadah
const tabBagian = (tabB) => tabB("harian", "Harian", "10 Soal") + tabB("pilihan", "Pilihan" + (typeof adaModeBaru === "function" && adaModeBaru() ? ' <i class="baru-kedip sebaris">NEW</i>' : ""), "Bebas") + tabB("ujian", "Ujian", "Gabungan") + tabB("ziyadah", "Ziyadah", "Hafalan Baru");
// bintang delapan (rub al-hizb) untuk lencana juz
const BINTANG8 = (warna, isi) => `<svg viewBox="0 0 100 100" class="b8"><defs><linearGradient id="g${warna}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--${warna}a)"/><stop offset="1" stop-color="var(--${warna}b)"/></linearGradient></defs><g fill="url(#g${warna})"><rect x="18" y="18" width="64" height="64" rx="6"/><rect x="18" y="18" width="64" height="64" rx="6" transform="rotate(45 50 50)"/></g><circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6"/><text x="50" y="50" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="Amiri,serif" font-weight="700" font-size="${isi.length > 1 ? 30 : 36}">${isi}</text></svg>`;
const audioUrl = (no) => `https://cdn.islamic.network/quran/audio/64/${G.qari}/${no}.mp3`;
async function muatJuz(j) {
  if (!G.surah) G.surah = await (await fetch("assets/quran/surah.json")).json();
  if (!G.juzData[j]) G.juzData[j] = await (await fetch(`assets/quran/juz-${j}.json`)).json();
  return G.juzData[j];
}
function benih(s) { let h = hashP(s); return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// acakDari: bila G._ingin (Set noGlobal ayat yang ingin diuji) aktif, pilihan PERTAMA tiap pembuat soal (= ayat sasaran) diarahkan ke ayat itu (lihat cakupan di portal-murojaah3.js)
const acakDari = (rnd, arr) => {
  if (G._ingin && G._aKini && arr.length) { const ingin = G._ingin; G._ingin = null; const cocok = arr.filter((e) => { const x = typeof e === "number" ? G._aKini[e] : e, y = typeof e === "number" ? G._aKini[e + 1] : null; return (x && ingin.has(x[0])) || (y && ingin.has(y[0])); }); if (cocok.length) return cocok[Math.floor(rnd() * cocok.length)]; }
  return arr[Math.floor(rnd() * arr.length)];
};
function kocok(rnd, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const kata = (t) => t.split(/\s+/).filter(Boolean);
const potong = (t, n, dariAkhir) => { const w = kata(t); if (w.length <= n) return t; return dariAkhir ? "… " + w.slice(-n).join(" ") : w.slice(0, n).join(" ") + " …"; };
const namaSurah = (no) => (G.surah[no] || [])[1] || "Surah " + no;
const namaSurahAr = (no) => (G.surah[no] || [])[0] || "";

// ── pembuat soal ──
// huruf Arab tanpa harakat (untuk mencari ayat mirip / mutasyabihat)
const polos = (t) => String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\u0621-\u064A\s]/g, " ").split(/\s+/).filter(Boolean);
const _grupMirip = new WeakMap();
function grupMirip(a) { // ayat yang 3 kata awalnya sama tetapi lanjutannya berbeda
  if (_grupMirip.has(a)) return _grupMirip.get(a);
  const m = {}; a.forEach((x, i) => { const w = polos(x[3]); if (w.length >= 5) (m[w.slice(0, 3).join(" ")] = m[w.slice(0, 3).join(" ")] || []).push(i); });
  const g = Object.values(m).filter((l) => l.length >= 2 && new Set(l.map((i) => polos(a[i][3]).slice(3, 7).join(" "))).size >= 2);
  _grupMirip.set(a, g); return g;
}
const _kosakata = new WeakMap();
const kosakata = (a) => { if (!_kosakata.has(a)) _kosakata.set(a, [...new Set(a.flatMap((o) => kata(o[3])).filter((t) => t.length > 2))]); return _kosakata.get(a); };
function pengecoh(rnd, a, kecuali, n = 3) {
  const calon = kocok(rnd, a.filter((x) => !kecuali.includes(x[0])));
  return calon.slice(0, n);
}
const PEMBUAT = {
  sambung(rnd, a, paksa) {
    const idx = a.map((x, i) => i).filter((i) => a[i + 1] && a[i + 1][1] === a[i][1]); if (!idx.length) return null;
    const i = paksa != null ? paksa : acakDari(rnd, idx), x = a[i], y = a[i + 1];
    const opsi = kocok(rnd, [y, ...pengecoh(rnd, a, [x[0], y[0]])]).map((o) => ({ t: potong(o[3], 9), benar: o[0] === y[0], no: o[0] }));
    const tampil = potong(x[3], 16, true), mulai = tampil.startsWith("… ") ? Math.max(0, 1 - (tampil.length - 2) / x[3].length) : 0; // bagian ayat yang tampil (perkiraan dari panjang huruf)
    return { jenis: "sambung", tanya: "Dengarkan ayat ini, lalu pilih ayat <b>sesudahnya</b>", teks: tampil, audio: x[0], mulai, opsi, ref: y, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  awal(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => a[i + 1] && a[i + 1][1] === a[i][1] && kata(a[i][3]).length >= 3 && kata(a[i + 1][3]).length >= 3); if (!idx.length) return PEMBUAT.sambung(rnd, a);
    const i = acakDari(rnd, idx), x = a[i], y = a[i + 1];
    const opsi = kocok(rnd, [y, ...pengecoh(rnd, a.filter((o) => kata(o[3]).length >= 3), [x[0], y[0]])]).map((o) => ({ t: potong(o[3], 4), benar: o[0] === y[0], no: o[0] }));
    return { jenis: "awal", tanya: "Ini <b>akhir</b> sebuah ayat. Bagaimana <b>awal ayat berikutnya</b>?", teks: potong(x[3], 4, true), audio: null, opsi, ref: y, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  lengkapi(rnd, a, paksa) {
    const calon = a.filter((x) => kata(x[3]).length >= 4); if (!calon.length) return PEMBUAT.sambung(rnd, a);
    const x = paksa != null && kata(a[paksa][3]).length >= 3 ? a[paksa] : acakDari(rnd, calon), w = kata(x[3]), awal = w.length > 14 ? Math.floor(rnd() * (w.length - 12)) : 0, jendela = w.slice(awal, awal + 14);
    const k = 1 + Math.floor(rnd() * (jendela.length - 1)), jawab = jendela[k];
    const semua = [...new Set(a.flatMap((o) => kata(o[3])).filter((t) => t !== jawab && t.length > 2))];
    const mirip = kocok(rnd, semua.filter((t) => Math.abs(t.length - jawab.length) <= 3)).slice(0, 3);
    const opsi = kocok(rnd, [jawab, ...(mirip.length === 3 ? mirip : kocok(rnd, semua).slice(0, 3))]).map((t) => ({ t, benar: t === jawab }));
    const teks = (awal ? "… " : "") + jendela.map((t, n) => (n === k ? '<span style="display:inline-block;min-width:70px;border-bottom:3px dashed var(--c2b);color:transparent">ـــــ</span>' : escP(t))).join(" ") + (awal + 14 < w.length ? " …" : "");
    return { jenis: "lengkapi", tanya: "Pilih kata yang <b>hilang</b>", teksHtml: teks, audio: null, opsi, ref: x, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  tebak(rnd, a) {
    const x = acakDari(rnd, a), dlm = [...new Set(a.map((o) => o[1]))], s = x[1];
    let lain = dlm.filter((n) => n !== s); for (let d = 1; lain.length < 3 && d < 12; d++) [s - d, s + d].forEach((n) => { if (n >= 1 && n <= 114 && n !== s && !lain.includes(n)) lain.push(n); });
    const opsi = kocok(rnd, [s, ...kocok(rnd, lain).slice(0, 3)]).map((n) => ({ t: `${namaSurah(n)}<small style="display:block;font-family:'Amiri Quran',serif;font-size:15px;opacity:.75">${escP(namaSurahAr(n))}</small>`, html: true, benar: n === s }));
    return { jenis: "tebak", tanya: "Ayat ini dari surah <b>apa</b>?", teks: potong(x[3], 12), audio: null, opsi, ref: x, info: `${namaSurah(s)} : ${x[2]}`, opsiLatin: true };
  },
  mirip(rnd, a) {
    const g = grupMirip(a); if (!g.length) return PEMBUAT.lengkapi(rnd, a);
    const grup = acakDari(rnd, g), ti = acakDari(rnd, grup), x = a[ti], lanjut = (o) => kata(o[3]).slice(3, 10).join(" ") + (kata(o[3]).length > 10 ? " …" : "");
    const dilihat = new Set(), opsi = [];
    [ti, ...kocok(rnd, grup.filter((i) => i !== ti))].forEach((i) => { const t = lanjut(a[i]), k = polos(t).join(" "); if (!dilihat.has(k) && opsi.length < 4) { dilihat.add(k); opsi.push({ t, benar: i === ti }); } });
    for (const o of kocok(rnd, a.filter((o) => kata(o[3]).length >= 6))) { if (opsi.length >= 4) break; const t = lanjut(o), k = polos(t).join(" "); if (!dilihat.has(k)) { dilihat.add(k); opsi.push({ t, benar: false }); } }
    const sebelum = a[ti - 1] && a[ti - 1][1] === x[1] ? `<small style="display:block;font-family:inherit;font-size:12px;color:#5a5474;margin-top:4px">Sesudah ayat yang berakhir: <span class="quran" style="font-size:16px">${escP(potong(a[ti - 1][3], 3, true))}</span></small>` : "";
    return { jenis: "mirip", tanya: `Ayat mirip! Lanjutkan sesuai <b>${escP(namaSurah(x[1]))} : ${x[2]}</b>${sebelum}`, teks: kata(x[3]).slice(0, 3).join(" ") + " …", audio: null, opsi: kocok(rnd, opsi), ref: x, info: `${namaSurah(x[1])} : ${x[2]} (mutasyabihat)` };
  },
  kata(rnd, a, paksa) {
    const calon = a.filter((x) => kata(x[3]).length >= 5); if (!calon.length) return PEMBUAT.lengkapi(rnd, a);
    const x = paksa != null && kata(a[paksa][3]).length >= 4 ? a[paksa] : acakDari(rnd, calon), w = kata(x[3]), mulai = w.length > 12 ? Math.floor(rnd() * (w.length - 10)) : 0, jendela = w.slice(mulai, mulai + 10);
    const kosa = kosakata(a), langkah = jendela.slice(2).map((benar) => { const mirip = kocok(rnd, kosa.filter((t) => t !== benar && Math.abs(t.length - benar.length) <= 3)).slice(0, 2); return kocok(rnd, [benar, ...(mirip.length === 2 ? mirip : kocok(rnd, kosa.filter((t) => t !== benar)).slice(0, 2))]).map((t) => ({ t, benar: t === benar })); });
    return { jenis: "kata", tanya: "Pilih <b>kata berikutnya</b> satu per satu", awal: (mulai ? "… " : "") + jendela.slice(0, 2).join(" "), langkah, audio: null, ref: x, info: `${namaSurah(x[1])} : ${x[2]}`, potongan: (mulai ? "… " : "") + jendela.join(" ") + (mulai + 10 < w.length ? " …" : "") };
  },
  susun(rnd, a) {
    const calon = a.filter((x) => kata(x[3]).length >= 4); if (!calon.length) return PEMBUAT.sambung(rnd, a);
    const x = acakDari(rnd, calon), w = kata(x[3]), awal = w.length > 12 ? Math.floor(rnd() * (w.length - 10)) : 0, jendela = w.slice(awal, awal + 12);
    const n = jendela.length >= 9 ? 4 : 3, uk = Math.ceil(jendela.length / n), bagian = [];
    for (let i = 0; i < jendela.length; i += uk) bagian.push(jendela.slice(i, i + uk).join(" "));
    let acak = kocok(rnd, bagian.map((t, i) => ({ t, i }))); if (acak.every((b, i) => b.i === i)) acak = acak.reverse();
    return { jenis: "susun", tanya: "Ketuk potongan sesuai <b>urutan ayat</b>", bagian: acak, n: bagian.length, audio: null, ref: x, info: `${namaSurah(x[1])} : ${x[2]}`, potongan: (awal ? "… " : "") + jendela.join(" ") + (awal + 12 < w.length ? " …" : "") };
  },
};
function buatSoal(juz, mode, harian, hari) {
  const a = mode === "fokus" && G.fokus ? G.juzData[juz].filter((x) => x[1] === G.fokus) : G.juzData[juz], rnd = harian ? benih(`${hari}|${juz}|harian`) : Math.random;
  const urutan = mode === "harian" || mode === "duel" ? kocok(rnd, ["sambung", "sambung", "sambung", "lengkapi", "lengkapi", "mirip", "awal", "awal", "tebak", "susun"]) : mode === "fokus" ? kocok(rnd, ["sambung", "sambung", "sambung", "lengkapi", "lengkapi", "lengkapi", "awal", "kata", "susun", "mirip"]) : Array(mode === "kata" ? 5 : 10).fill(mode);
  const soal = [], dipakai = new Set();
  const ck = !harian && mode !== "duel" && typeof rencanaCakupan === "function" ? rencanaCakupan(a) : null; // soal tidak berulang sampai semua ayat juz teruji
  for (const j of urutan) { let s = null; for (let c = 0; c < 6 && !s; c++) { if (ck && c < 4) { G._aKini = a; G._ingin = ck.ingin(); } const x = PEMBUAT[j](rnd, a); G._ingin = null; if (x && !dipakai.has(x.ref[0] + j)) s = x; } if (s) { dipakai.add(s.ref[0] + s.jenis); if (ck) ck.pakai(s.ref[0]); s.juz = juz; soal.push(s); } }
  return soal;
}

// ── bunyi kecil (tanpa berkas) ──
let _ac;
function bunyi(benar) {
  try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const t = _ac.currentTime;
    (benar ? [660, 880, 1320] : [220, 160]).forEach((f, i) => { const o = _ac.createOscillator(), g = _ac.createGain(); o.type = benar ? "triangle" : "sawtooth"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.09); g.gain.exponentialRampToValueAtTime(benar ? 0.18 : 0.08, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.25); o.connect(g).connect(_ac.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.3); });
  } catch (e) {}
}
// mulai = 0..1: bagian ayat tempat suara dimulai (sambung ayat hanya memperdengarkan potongan yang tampil, mundur sedikit agar tidak terpotong)
function putar(no, tombol, mulai) {
  if (tombol && G.aktif && !G.kunci) { G.dengarUlang = (G.dengarUlang || 0) + 1; if (G.dengarUlang > TK().dengar) { toastP(TK().dengar ? "Kesempatan dengar ulang sudah habis" : "Tingkat Hafizh: tanpa dengar ulang"); return; } const sisa = TK().dengar - G.dengarUlang; tombol.title = sisa ? "Dengar ulang: " + sisa + " kali lagi" : "Kesempatan dengar ulang habis"; if (!sisa) tombol.style.opacity = ".45"; }
  try { if (G.audio) { G.audio.pause(); } G.audio = new Audio(audioUrl(no));
    if (mulai > 0) G.audio.addEventListener("loadedmetadata", () => { try { const d = G.audio.duration; if (d && isFinite(d)) G.audio.currentTime = Math.max(0, d * mulai - 0.8); } catch (e) {} }, { once: true });
    G.audio.play().catch(() => toastP("Suara belum bisa diputar, ketuk tombol putar")); if (tombol) { tombol.classList.add("letup"); setTimeout(() => tombol.classList.remove("letup"), 500); } } catch (e) {}
}
const hentikanAudio = () => { try { G.audio && G.audio.pause(); } catch (e) {} };

// ════════════════════ HALAMAN MUROJAAH ════════════════════
// ── gambar ulang tanpa kedip: posisi gulir tetap, animasi masuk dimatikan, sorot pilihan meluncur (morph) dari pilihan lama ke yang baru ──
let _diam = false, _sorotLama = null;
const SOROT_GAYA = { "tab-bagian": "border-radius:16px;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 10px 16px -8px var(--c1b)", "grid-qari": "border-radius:16px;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 10px 18px -8px var(--c1b)", "grid-mode": "border-radius:24px;background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 0 0 3px var(--c1b),0 14px 24px -10px var(--c1b)" };
function rectSorot(id) { const w = $p(id), t = w && w.querySelector(":scope>.terpilih"); return t ? { x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight } : null; }
function pasangSorot(lama) {
  Object.keys(SOROT_GAYA).forEach((id) => {
    const w = $p(id), r = rectSorot(id); if (!r) return;
    const s = document.createElement("i"); s.className = "sorot"; s.style.cssText = SOROT_GAYA[id]; w.prepend(s);
    const taruh = (q) => { s.style.width = q.w + "px"; s.style.height = q.h + "px"; s.style.transform = `translate(${q.x}px,${q.y}px)`; };
    const l = lama && lama[id];
    if (l && (l.x !== r.x || l.y !== r.y)) { s.style.transition = "none"; taruh(l); void s.offsetWidth; s.style.transition = ""; requestAnimationFrame(() => taruh(r)); } else taruh(r);
  });
}
// posisi sorot dihitung ulang bila tata letak berubah (layar diputar/diubah ukuran, huruf selesai dimuat)
function segarkanSorot() { Object.keys(SOROT_GAYA).forEach((id) => { const w = $p(id), s = w && w.querySelector(":scope>.sorot"), r = rectSorot(id); if (!s || !r) return; s.style.transition = "none"; s.style.width = r.w + "px"; s.style.height = r.h + "px"; s.style.transform = `translate(${r.x}px,${r.y}px)`; void s.offsetWidth; s.style.transition = ""; }); }
let _tSorot; window.addEventListener("resize", () => { clearTimeout(_tSorot); _tSorot = setTimeout(segarkanSorot, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => typeof segarkanSorot === "function" && segarkanSorot());
async function gambarDiam(fn) {
  const y = window.scrollY; _sorotLama = {}; Object.keys(SOROT_GAYA).forEach((id) => (_sorotLama[id] = rectSorot(id)));
  _diam = true; try { await fn(); } finally { _diam = false; _sorotLama = null; }
  window.scrollTo({ top: y });
}
function kerangkaGame(judul, sub, isi, kembali = "keluarGame()") {
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="kepala-game" style="background:linear-gradient(140deg,var(--g1),var(--g2));padding:16px 16px 54px;color:#fff;position:relative;overflow:hidden;border-radius:0 0 34px 34px">
    <div style="position:relative;display:flex;gap:10px;align-items:center"><button class="ikon-kaca pegas" aria-label="Kembali" onclick="${kembali}">${svgP(D.kiri, 20)}</button><div><p style="margin:0;font-size:11px;font-weight:800;letter-spacing:1px;opacity:.9">${sub}</p><h2 style="margin:2px 0 0;font-size:22px">${judul}</h2></div></div></div>
    <div class="isi halaman${_diam ? " diam-semua" : ""}" style="margin-top:-40px;padding-bottom:40px">${isi}</div>`;
  if (!_diam) window.scrollTo({ top: 0 });
  pasangSorot(_sorotLama); setTimeout(segarkanSorot, 700); // setelah animasi masuk & huruf siap
}
function keluarGame() { hentikanAudio(); clearInterval(G.t); gambarUtama(P.tab || "beranda", true); }
async function bukaMurojaah(juz, harian) {
  if (P.data && P.data.tutup) return layarTutup();
  if (juz && harian) { G.mode = "harian"; return aturanMulai(juz); }
  const d = P.data, jz = d.rekap.jz || {}, selesai = d.harianSelesai || [], lj = d.rekap.lj || [], pil = G.bagian === "pilihan";
  G.fokus = 0;
  if (!pil) G.mode = "harian"; else if (["harian", "duel", "ujian", "ulang", "fokus", "ziyadah"].includes(G.mode)) G.mode = lsP.get("ps:modePil", "sambung");
  const tabB = (k, n, ket) => `<button class="pegas${G.bagian === k ? " terpilih" : ""}" onclick="pilihBagian('${k}')" style="flex:1;border:0;border-radius:16px;padding:10px 8px;text-align:center;background:transparent;${G.bagian === k ? "color:#fff" : "color:var(--tx)"}"><b style="display:block;font-size:13.5px">${n}</b><small style="font-size:10px;opacity:.9;white-space:nowrap">${ket}</small></button>`;
  if (G.bagian === "ujian") return halamanUjian(tabB);
  if (G.bagian === "ziyadah") return halamanZiyadah(tabB);
  const urutJuz = G.urutJuz === "mundur" ? URUT_HAFALAN : [...Array(30)].map((_, i) => i + 1);
  const gridJuz = urutJuz.map((j) => { const ok = pil ? lj.includes(j) : selesai.includes(j), w = ok ? "c4" : ["c1", "c2", "c3"][j % 3];
    return `<button class="ubin-juz pegas${ok ? " tuntas" : ""}" onclick="G.gabung=null;aturanMulai(${j})" aria-label="Juz ${j}">${BINTANG8(w, ANGKA_AR(j))}<b>Juz ${j}</b><span class="quran awal-juz">${AWAL_JUZ[j - 1]}</span><small>${ok ? (pil ? "★ Tuntas" : "✓ Selesai") : jz[j] ? angkaP(jz[j]) + " poin" : "Belum dimulai"}</small></button>`; }).join("");
  const persenLj = Math.round((lj.length / 30) * 100);
  const bagAtas = pil ? `<div class="kartu kaca masuk" style="animation-delay:.08s"><div style="display:flex;justify-content:space-between;align-items:baseline"><p class="judul-bag" style="margin:0">Perjalanan 30 Juz</p><b style="color:var(--c2b)">${lj.length}/30</b></div>
      <div class="bar" style="background:rgba(0,0,0,.07);height:10px;margin:8px 0 6px"><i style="width:${persenLj}%;background:linear-gradient(90deg,var(--c4a),var(--c4b))"></i></div>
      <p style="margin:0;font-size:11.5px;color:#5a5474;font-weight:700">Juz tuntas jika benar minimal 7 dari 10 soal. Tuntaskan 30 juz untuk meraih Lencana Khatam Murojaah.</p></div>
    <div class="kartu kaca masuk" style="animation-delay:.1s"><p class="judul-bag" style="margin:0 0 8px">Pilih Permainan</p><div class="grid2 urut ada-sorot" id="grid-mode">${Object.entries(MODE).filter(([k]) => !["harian", "duel", "ujian", "ulang", "fokus"].includes(k)).map(([k, m]) => `<button class="bento pegas${G.mode === k ? " terpilih" : ""}" onclick="pilihMode('${k}')" style="position:relative;border:0;background:${G.mode === k ? "transparent" : "rgba(255,255,255,.85)"}">${m.baru && typeof baruAktif === "function" && baruAktif(m.baru) ? '<i class="baru-kedip">NEW</i>' : ""}${icP(D[m.ik], m.k, 40, 14, 20)}<span><b style="display:block;font-size:13px">${m.n}</b><small>${m.s}</small></span></button>`).join("")}</div></div>`
    : kartuTarget() + `<div class="kartu kaca masuk" style="animation-delay:.08s;display:flex;gap:12px;align-items:center">${icP(D.bintang, 3, 46, 16, 22)}<div><b style="font-size:14px;color:var(--tx)">Tantangan Harian</b><p style="margin:2px 0 0;font-size:12px;color:#5a5474">10 soal campuran, soalnya sama untuk semua santri hari ini. Poin penuh dan menjaga streak. Boleh di juz mana saja.</p></div></div>`;
  kerangkaGame("Murojaah", "30 JUZ · 2 QARI", `<div class="kartu kaca masuk ada-sorot" id="tab-bagian" style="padding:6px;display:flex;gap:4px">${tabBagian(tabB)}</div>
    <div class="kartu kaca masuk" style="animation-delay:.04s"><p class="judul-bag" style="margin:0 0 8px">Suara Qari</p><div class="grid2 ada-sorot" id="grid-qari">${Object.entries(QARI).map(([k, n]) => `<button class="pegas${G.qari === k ? " terpilih" : ""}" onclick="pilihQari('${k}')" style="border:0;border-radius:16px;padding:12px;font-size:12.5px;font-weight:800;text-align:left;${G.qari === k ? "color:#fff;background:transparent" : "background:#fff;color:var(--tx)"}">${svgP(D.mik, 16)} ${n}</button>`).join("")}</div></div>
    ${bagAtas}${pil && typeof kartuGabung === "function" ? kartuGabung() : ""}
    ${pil && MODE[G.mode] && MODE[G.mode].gabung ? "" /* mode gabungan: pemilih juz cukup satu (kartu di atas), tidak dobel */ : `<div class="kartu kaca masuk" style="animation-delay:.12s"><p class="judul-bag" style="margin:0">Pilih Juz</p><p style="margin:2px 0 10px;font-size:11.5px;color:#5a5474;font-weight:700">${pil ? "Bintang berarti juz sudah tuntas" : "Tanda centang berarti tantangan hari ini sudah selesai"}</p>
    <div class="urut-juz"><button class="${G.urutJuz !== "mundur" ? "on" : ""}" onclick="G.urutJuz='maju';lsP.set('ps:urutJuz','maju');gambarDiam(bukaMurojaah)">Juz 1 → 30</button><button class="${G.urutJuz === "mundur" ? "on" : ""}" onclick="G.urutJuz='mundur';lsP.set('ps:urutJuz','mundur');gambarDiam(bukaMurojaah)">Urutan Hafalan</button></div>
    <div class="grid-juz urut">${gridJuz}</div></div>`}
    <button class="tombol garis lebar masuk" onclick="bukaKlasemen()">${svgP(D.piala, 18)} Lihat Klasemen</button>`);
}
// ── Ujian Hafalan: gabungan 1/5/10/15/20/25/30 juz ──
const jumlahSoalUjian = (n) => (n === 1 ? 10 : n === 5 ? 15 : 20);
function halamanUjian(tabB) {
  G.mode = "ujian"; const n = +G.ujN, arah = G.ujArah, rg = rentangUjian(n), terbaik = (P.data.rekap.uj || {})[n + "m"];
  kerangkaGame("Murojaah", "30 JUZ · UJIAN HAFALAN", `<div class="kartu kaca masuk ada-sorot" id="tab-bagian" style="padding:6px;display:flex;gap:4px">${tabBagian(tabB)}</div>
    <div class="kartu kaca masuk ujian-kepala" style="animation-delay:.04s"><div class="kaligrafi-ujian quran">وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا</div><p style="margin:0;font-size:11.5px;color:#5a5474;font-weight:700;text-align:center">"Dan bacalah Al-Qur'an itu dengan perlahan-lahan." (QS. Al-Muzzammil: 4)</p></div>
    <div class="kartu kaca masuk" style="animation-delay:.08s"><p class="judul-bag" style="margin:0 0 8px">Berapa Juz yang Diujikan?</p>
      <div class="pil-ujian">${UJIAN_PIL.map((x) => `<button class="pegas ${x === n ? "on" : ""}" onclick="G.ujN=${x};lsP.set('ps:ujN',${x});gambarDiam(bukaMurojaah)"><b>${x}</b><small>Juz</small></button>`).join("")}</div>
      <p style="margin:10px 0 0;font-size:11.5px;color:#5a5474;font-weight:700">Sesuai urutan hafalan: Juz 30–26 dulu, lalu Juz 1, 2, 3 dan seterusnya.</p></div></div>
    <div class="kartu kaca masuk" style="animation-delay:.12s;text-align:center">
      <div class="ringkas-ujian"><div><b>Juz ${teksRentang(rg)}</b><small>Cakupan</small></div><div><b>${jumlahSoalUjian(n)}</b><small>Soal</small></div><div><b>${terbaik != null ? terbaik + "%" : "–"}</b><small>Nilai Terbaik</small></div></div>
      <p style="margin:10px 0 12px;font-size:12px;color:#5a5474">Soal campuran dari juz-juz tersebut. Benar atau salah baru terlihat di akhir, bersama nilai dan ulasan.</p>
      <button class="tombol lebar" onclick="aturanMulai(${rg[0]})">${svgP(D.piala, 18)} Mulai Ujian ${n} Juz</button></div>
    <button class="tombol garis lebar masuk" onclick="bukaKlasemen()">${svgP(D.piala, 18)} Lihat Klasemen</button>`);
}
async function siapkanUjian() {
  const n = +G.ujN, rg = rentangUjian(n), jml = jumlahSoalUjian(n), rnd = Math.random;
  const juzSoal = []; let kantong = []; for (let i = 0; i < jml; i++) { if (!kantong.length) kantong = kocok(rnd, rg); juzSoal.push(kantong.pop()); }
  await Promise.all([...new Set(juzSoal)].map((j) => muatJuz(j)));
  const jenis = kocok(rnd, [...Array(jml)].map((_, i) => ["sambung", "lengkapi", "awal", "sambung", "tebak", "susun", "mirip"][i % 7]));
  const soal = [], dipakai = new Set();
  juzSoal.forEach((j, i) => { let x = null; for (let c = 0; c < 6 && !x; c++) { const y = PEMBUAT[jenis[i]](rnd, G.juzData[j]); if (y && !dipakai.has(y.ref[0])) x = y; } if (x) { dipakai.add(x.ref[0]); x.info += ` · Juz ${j}`; x.juz = j; soal.push(x); } });
  G.rentang = rg; return soal;
}
function pilihBagian(k) { G.bagian = k; lsP.set("ps:bagian", k); getar(10); gambarDiam(bukaMurojaah); }
function pilihQari(k) { G.qari = k; lsP.set("ps:qari", k); getar(10); gambarDiam(bukaMurojaah); }
function pilihMode(k) { if (G.mode === k) return; G.mode = k; lsP.set("ps:modePil", k); getar(10); gambarDiam(bukaMurojaah); }
// ── aturan sebelum mulai: tanpa mushaf, tidak keluar aplikasi ──
function aturanMulai(juz) {
  if (G.bagian === "pilihan" && MODE[G.mode] && MODE[G.mode].belajar) return bukaMushaf(juz); // Mushaf Madinah: belajar per halaman, bukan permainan
  const butir = [[D.quran, "Tutup Al-Qur'an dan mushaf", "Murojaah ini menguji hafalanmu, bukan bacaan."], [D.kunci, "Jangan keluar dari aplikasi", "Jangan pindah ke aplikasi lain, membuka tab lain, atau mematikan layar."], [D.bug, "Keluar 1 kali = peringatan", "Soal yang sedang dikerjakan dianggap salah."], [D.piala, "Keluar 2 kali = dihentikan", "Murojaah berhenti dan tidak mendapat poin." + (G.mode === "harian" ? " Tantangan harian juz ini dianggap sudah dipakai." : G.mode === "duel" ? " Duel dianggap kalah." : "")]];
  if (G.bagian === "ujian") G.mode = "ujian";
  lembar(`${G.mode === "harian" ? "Tantangan Harian" : MODE[G.mode].n} · ${G.mode === "ujian" ? G.ujN + " Juz" : typeof gabungAktif === "function" && gabungAktif() ? "Juz " + teksRentang(G.gabung) : "Juz " + juz}`, `<p style="margin:0 0 12px;color:var(--tx);font-size:13.5px">Sebelum mulai, niatkan karena Allah dan jaga kejujuran.</p>
    ${butir.map(([ik, j, k], i) => `<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">${icP(ik, (i % 4) + 1, 40, 14, 19)}<div><b style="font-size:13.5px;color:var(--tx)">${j}</b><small style="display:block;color:#5a5474">${k}</small></div></div>`).join("")}
    ${G.mode === "duel" || G.mode === "olimpiade" ? "" : `<p class="judul-bag" style="margin:6px 0 8px">Tingkat Kesulitan</p><div class="pil-tingkat">${Object.entries(TINGKAT).map(([k, t]) => `<button class="pegas${tingkatKini() === k ? " on" : ""}" onclick="pilihTingkat('${k}', ${juz})"><span>${t.ik}</span><b>${t.n}</b><small>${t.f === 1 ? "poin ×1" : "poin ×" + String(t.f).replace(".", ",")}</small></button>`).join("")}</div><p style="margin:6px 0 10px;font-size:11.5px;color:#5a5474;font-weight:700">${TK().ik} ${escP(TK().ket)}</p>`}
    <p style="margin:4px 0 14px;font-size:12px;color:#5a5474;text-align:center">Sesungguhnya Allah Maha Melihat apa yang kamu kerjakan.</p>
    <button class="tombol lebar" onclick="tutupLembar();mulaiGame(${juz})">Saya Siap, Bismillah</button>`);
}
// ── penjaga: deteksi keluar aplikasi / pindah tab selama murojaah ──
function pasangPenjaga() {
  G.aktif = true; G.keluar = 0; G.tKeluar = Date.now();
  try { history.pushState({ game: 1 }, ""); } catch (e) {}
  // layar penuh sengaja TIDAK diminta lagi: Chrome Android selalu memunculkan pesan hitam "Untuk keluar dari layar penuh…" yang menutupi soal (permintaan user 24 Des 2026)
}
function lepasPenjaga() { G.aktif = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} }
function terdeteksiKeluar() {
  if (!G.aktif || Date.now() - G.tKeluar < 1500) return;
  G.tKeluar = Date.now(); G.keluar++; hentikanAudio();
  if (G.keluar >= 2) return gugurGame();
  if (!G.kunci && G.soal[G.i] && $p("sisa")) { if (uiS(G.soal[G.i]) === "susun") nilaiSusun(true); else if (uiS(G.soal[G.i]) === "angka") nilaiAngka(true); else if (uiS(G.soal[G.i]) === "kata") nilaiKata(true); else jawab(-1); }
  getar([80, 60, 80]);
  lembar("Peringatan", `<div style="text-align:center">${icP(D.bug, 2, 64, 22, 28)}<p style="margin:12px 0 6px;font-weight:800;color:var(--tx)">Kamu keluar dari aplikasi</p><p style="margin:0 0 14px;font-size:13px;color:#5a5474">Soal ini dianggap salah. Jika keluar sekali lagi, murojaah dihentikan dan tidak mendapat poin.</p><button class="tombol lebar" onclick="tutupLembar()">Saya Mengerti</button></div>`);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) terdeteksiKeluar(); });
window.addEventListener("blur", () => setTimeout(() => { if (!document.hasFocus()) terdeteksiKeluar(); }, 400));
window.addEventListener("popstate", () => { if (G.aktif) { try { history.pushState({ game: 1 }, ""); } catch (e) {} tanyaKeluar(); } });
document.addEventListener("contextmenu", (e) => { if (G.aktif) e.preventDefault(); });
document.addEventListener("copy", (e) => { if (G.aktif) e.preventDefault(); });
async function gugurGame() {
  clearInterval(G.t); hentikanAudio(); lepasPenjaga(); tutupLembar();
  if (G.mode === "duel") return duelSelesai(true);
  if (G.mode === "olimpiade") return selesaiOlimpiade(true);
  const n = G.soal.length, b = G.jawab.filter(Boolean).length, d = Math.round((Date.now() - G.mulai) / 1000);
  let galat = "";
  try { await kirim("murojaah", { juz: G.juz, n, b, d, mode: G.mode, harian: G.harian, gugur: true, k: G.keluar, tk: tingkatKini() }); if (G.harian) P.data.harianSelesai = [...(P.data.harianSelesai || []), G.juz]; } catch (e) { galat = e.message; }
  kerangkaGame("Murojaah Dihentikan", `${jlU()} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:26px 16px">${icP(D.bug, 2, 70, 24, 30)}<h3 style="margin:14px 0 6px;color:var(--tx)">Kamu keluar aplikasi 2 kali</h3><p style="margin:0 0 6px;font-size:13px;color:#5a5474">Murojaah ini dihentikan dan tidak mendapat poin${G.harian ? ". Tantangan harian Juz " + G.juz + " sudah terpakai hari ini" : ""}.</p><p style="margin:0;font-size:13px;color:#5a5474">Lain kali tutup aplikasi lain dan mushaf sebelum mulai ya. Kejujuran lebih berharga dari poin.</p>${galat ? `<p style="color:#e11d48;font-size:12px">${escP(galat)}</p>` : ""}</div>
    <button class="tombol lebar" onclick="bukaMurojaah()">Kembali ke Murojaah</button>`);
}
async function mulaiGame(juz) {
  lsP.set("ps:juz", juz); G.juz = juz; pasangPenjaga();
  kerangkaGame(`Juz ${juz}`, MODE[G.mode].n.toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:40px 14px"><span class="ic ic1 denyut" style="width:64px;height:64px;border-radius:22px">${svgP(D.quran, 28)}</span><p style="color:#5a5474;font-weight:700">Menyiapkan soal…</p></div>`, "bukaMurojaah()");
  if (G.mode === "ujian") { try { G.harian = false; G.soal = await siapkanUjian(); G.i = 0; G.benar = 0; G.jawab = []; G.pilih = []; G.mulai = Date.now(); return hitungMundur(3); } catch (e) { lepasPenjaga(); toastP("Gagal memuat teks Al-Qur'an. Periksa internet."); return bukaMurojaah(); } }
  G.rentang = null;
  if (G.mode === "ulang") { try { G.harian = false; G.soal = await siapkanUlang(); if (!G.soal.length) throw new Error("kosong"); G.i = 0; G.benar = 0; G.jawab = []; G.pilih = []; G.mulai = Date.now(); return hitungMundur(3); } catch (e) { lepasPenjaga(); toastP(e.message === "kosong" ? "Tidak ada ayat yang perlu diulang hari ini" : "Gagal memuat teks Al-Qur'an. Periksa internet."); return bukaMurojaah(); } }
  try { await muatJuz(juz); } catch (e) { lepasPenjaga(); toastP("Gagal memuat teks Al-Qur'an. Periksa internet."); return bukaMurojaah(); }
  const harian = G.mode === "harian";
  G.harian = harian; G.soal = typeof gabungAktif === "function" && gabungAktif() ? await soalGabung() : buatSoal(juz, G.mode, harian || G.mode === "duel", G.mode === "duel" ? "duel-" + G.duelId : P.data.hariIni); G.i = 0; G.benar = 0; G.jawab = []; G.pilih = []; G.mulai = Date.now();
  hitungMundur(3);
}
function hitungMundur(n) {
  if (!G.aktif) return;
  if (n === 0) return tampilSoal();
  kerangkaGame(`${jl()}`, MODE[G.mode].n.toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:50px 14px"><p style="margin:0;color:#5a5474;font-weight:800">Bismillah, bersiap…</p><div class="ic ic2 letup" style="width:110px;height:110px;border-radius:36px;font-size:54px;font-weight:800;margin-top:18px">${n}</div></div>`, "tanyaKeluar()");
  getar(15); setTimeout(() => hitungMundur(n - 1), 750);
}
function tampilSoal() {
  const s = G.soal[G.i]; if (!s) return selesaiGame();
  if (!G.aktif) return;
  G.kunci = false; G.urutSusun = []; G.dengarUlang = 0;
  const tk = TK(), waktu = Math.max(12, Math.round((s.waktu || (uiS(s) === "susun" || uiS(s) === "kata" || uiS(s) === "angka" ? 60 : 40)) * tk.w)); G.sisa = waktu; G.kataPilih = [];
  // tingkat: Mudah membuang 1 pilihan salah, Hafizh memendekkan pilihan ayat jadi 3 kata awal, Sulit/Hafizh menyembunyikan teks Sambung Ayat (cukup suara)
  if (!s._tk) { s._tk = tingkatKini(); if (s.opsi && tk.opsi < s.opsi.length) { const salah = s.opsi.findIndex((o) => !o.benar); if (salah >= 0) s.opsi.splice(salah, 1); } if (s.opsi && tk.pendek && !s.opsiLatin) s.opsi.forEach((o) => { if (!o.html) o.t = kata(String(o.t).replace(/ …$/, "")).slice(0, 3).join(" ") + " …"; }); if (s.jenis === "sambung" && tk.dengar < 2) s.sembunyi = true; }
  const tombolSuara = s.audio ? `<button class="ic ic1 pegas" id="tb-suara" style="width:52px;height:52px;border-radius:18px;border:0" aria-label="Putar suara ayat" onclick="putar(${s.audio}, this, ${s.mulai || 0})">${svgP(D.putar, 22)}</button>` : "";
  let isi;
  if (uiS(s) === "angka") isi = htmlAngka(s);
  else if (s.jenis === "kata") isi = `<div class="kartu kaca" style="padding:12px"><p id="kata-teks" class="quran" style="margin:0;font-size:24px;text-align:right;line-height:2.1;min-height:60px">${escP(s.awal)} <span class="kedip-kata">ـــ</span></p></div><div id="kata-opsi" style="display:flex;flex-direction:column;gap:9px"></div><p id="kata-lgk" style="text-align:center;font-size:12px;color:#5a5474;margin:8px 0 0"></p>`;
  else if (uiS(s) === "susun") isi = `<div id="susun-jawab" class="quran" style="min-height:70px;border-radius:18px;padding:10px;background:rgba(255,255,255,.7);border:2px dashed var(--c1a);display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start;font-size:22px;margin-bottom:12px"></div><div id="susun-pilih" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:rtl">${s.bagian.map((b, n) => `<button class="potongan kaca pegas quran" data-n="${n}" onclick="ketukPotongan(${n})">${escP(b.t)}</button>`).join("")}</div>`;
  else isi = `<div style="display:flex;flex-direction:column;gap:9px" class="urut">${s.opsi.map((o, n) => `<button class="pilihan kaca" id="op-${n}" onclick="jawab(${n})"><span class="ic ic${(n % 4) + 1} huruf">${"ABCD"[n]}</span><span class="${s.opsiLatin ? "" : "quran"}" style="flex:1;${s.opsiLatin ? "text-align:left;font-weight:800;font-size:15px" : "font-size:21px;line-height:1.9"}">${o.html ? o.t : escP(o.t)}</span></button>`).join("")}</div>`;
  kerangkaGame(`Soal ${G.i + 1} dari ${G.soal.length}`, `${jlU()} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk">
      <div style="display:flex;gap:4px;margin-bottom:12px">${G.soal.map((_, n) => `<i style="flex:1;height:6px;border-radius:6px;background:${n < G.i ? "var(--c2b)" : n === G.i ? "var(--c1b)" : "rgba(0,0,0,.08)"};opacity:${n < G.i ? ".55" : "1"}"></i>`).join("")}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><p style="margin:0;font-size:13.5px;color:var(--tx)">${s.tanya}</p><span class="chip" style="background:linear-gradient(150deg,var(--c3a),var(--c3b));flex:0 0 auto">${svgP(D.jam, 13)} <span id="sisa">${waktu}</span></span></div>
      <div class="bar" style="background:rgba(0,0,0,.06);height:6px;margin:10px 0"><i id="bar-waktu" style="width:100%;background:linear-gradient(90deg,var(--c3a),var(--c3b));transition:width 1s linear"></i></div>
      ${s.jenis === "kata" ? `<p style="margin:0;font-size:12.5px;color:#5a5474">Benar atau salah baru terlihat di akhir.</p>` : s.tanpaTeks ? "" : uiS(s) !== "susun" ? `<div style="display:flex;gap:12px;align-items:center">${tombolSuara}${s.sembunyi ? `<p style="margin:0;flex:1;font-size:13px;font-weight:800;color:#5a5474">🎧 Dengarkan baik-baik. Teks ayat disembunyikan di tingkat ${TK().n}.</p>` : `<p class="quran" style="margin:0;flex:1;font-size:24px;text-align:right">${s.teksHtml || escP(s.teks)}</p>`}</div>` : `<p style="margin:0;font-size:12.5px;color:#5a5474">${s.catatan || "Susun dari kanan ke kiri."}</p>`}
    </div>${isi}`, "tanyaKeluar()");
  if (s.audio) setTimeout(() => putar(s.audio, null, s.mulai || 0), 350);
  if (s.jenis === "kata") gambarLangkahKata();
  clearInterval(G.t);
  G.t = setInterval(() => { if (s.audio && G.audio && !G.audio.paused && !G.audio.ended) return; G.sisa--; const el = $p("sisa"); if (el) el.textContent = G.sisa; const b = $p("bar-waktu"); if (b) b.style.width = (G.sisa / waktu) * 100 + "%"; if (G.sisa <= 0) { clearInterval(G.t); habisWaktu(); } }, 1000);
}
function tanyaKeluar() { lembar("Keluar dari Permainan?", `<p style="margin-top:0;color:var(--tx)">Jawabanmu di sesi ini tidak akan disimpan.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1" onclick="tutupLembar()">Lanjut Main</button><button class="tombol" style="flex:1" onclick="tutupLembar();clearInterval(G.t);hentikanAudio();lepasPenjaga();bukaMurojaah()">Keluar</button></div>`); }
function habisWaktu() { if (G.kunci) return; toastP("Waktu habis"); const s = G.soal[G.i]; if (uiS(s) === "susun") return nilaiSusun(true); if (uiS(s) === "angka") return nilaiAngka(true); if (s.jenis === "kata") return nilaiKata(true); jawab(-1); }
function jawab(n) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], ok = n >= 0 && s.opsi[n].benar;
  (G.pilih = G.pilih || [])[G.i] = n;
  s.opsi.forEach((o, k) => { const el = $p("op-" + k); if (!el) return; if (k === n) el.classList.add("dipilih", "letup"); el.disabled = true; });
  catatJawab(ok);
}
// Kata demi Kata: kata yang dipilih langsung disambung (benar/salah tidak diberitahukan), opsi berikutnya untuk kata sesudahnya
function gambarLangkahKata() {
  const s = G.soal[G.i], k = G.kataPilih.length, el = $p("kata-opsi"); if (!el) return;
  if (k >= s.langkah.length) return nilaiKata(false);
  el.innerHTML = s.langkah[k].map((o, n) => `<button class="pilihan kaca letup" onclick="pilihKata(${n})"><span class="ic ic${(n % 4) + 1} huruf">${"ABC"[n]}</span><span class="quran" style="flex:1;font-size:23px;line-height:1.8">${escP(o.t)}</span></button>`).join("");
  $p("kata-lgk").textContent = `Kata ${k + 1} dari ${s.langkah.length}`;
}
function pilihKata(n) {
  if (G.kunci) return; const s = G.soal[G.i], k = G.kataPilih.length; getar(10);
  G.kataPilih.push(n); const el = $p("kata-teks"); if (el) el.innerHTML = `${escP(s.awal)} ${G.kataPilih.map((m, i) => escP(s.langkah[i][m].t)).join(" ")} <span class="kedip-kata">ـــ</span>`;
  gambarLangkahKata();
}
function nilaiKata(habis) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], ok = !habis && G.kataPilih.length === s.langkah.length && G.kataPilih.every((m, i) => s.langkah[i][m].benar);
  (G.pilih = G.pilih || [])[G.i] = G.kataPilih.length ? s.awal + " " + G.kataPilih.map((m, i) => s.langkah[i][m].t).join(" ") + (habis ? " … (waktu habis)" : "") : -1;
  const o = $p("kata-opsi"); if (o) o.innerHTML = "";
  catatJawab(ok);
}
function ketukPotongan(n) {
  if (G.kunci) return; const s = G.soal[G.i], b = document.querySelector(`#susun-pilih [data-n="${n}"]`); if (!b || b.disabled) return;
  getar(10); b.disabled = true; b.style.opacity = ".3"; G.urutSusun.push(n);
  $p("susun-jawab").insertAdjacentHTML("beforeend", `<span class="potongan letup" style="background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 6px 12px -6px var(--c1b)">${escP(s.bagian[n].t)}</span>`);
  if (G.urutSusun.length === (s.n || s.bagian.length)) nilaiSusun(false);
}
function nilaiSusun(habis) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], ok = !habis && G.urutSusun.every((n, k) => s.bagian[n].i === k);
  (G.pilih = G.pilih || [])[G.i] = habis ? -1 : G.urutSusun.map((n) => s.bagian[n].t).join(" ");
  const kotak = $p("susun-jawab"); kotak.style.borderStyle = "solid"; kotak.classList.add("letup");
  catatJawab(ok);
}
// Benar/salah TIDAK diberitahukan per soal — baru terlihat di akhir (nilai + ulasan), supaya murni menguji hafalan.
function catatJawab(ok) {
  G.jawab[G.i] = ok; if (ok) G.benar++;
  if (typeof catatCakupan === "function") catatCakupan(G.soal[G.i], ok);
  getar(15);
  const isi = document.querySelector(".isi");
  isi.insertAdjacentHTML("beforeend", `<div class="kartu kaca masuk" style="display:flex;gap:10px;align-items:center;justify-content:center;padding:12px"><span class="ic ic1" style="width:30px;height:30px;border-radius:11px">${svgP(D.ceklis || D.quran, 15)}</span><b style="color:var(--tx);font-size:13.5px">Jawaban tersimpan${G.i + 1 < G.soal.length ? ", soal berikutnya…" : ". Melihat hasil…"}</b></div>`);
  const ke = G.i; setTimeout(() => { if (G.aktif && G.i === ke) soalBerikut(); }, 750);
}
function soalBerikut() { hentikanAudio(); G.i++; tampilSoal(); }

async function selesaiGame() {
  clearInterval(G.t); hentikanAudio(); lepasPenjaga();
  if (G.mode === "duel") return duelSelesai(false);
  const n = G.soal.length, b = G.benar, d = Math.max(n * 2, Math.round((Date.now() - G.mulai) / 1000)), persen = Math.round((b / n) * 100);
  kerangkaGame("Hasil Murojaah", `${jlU()} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px"><p style="margin:0;color:#5a5474;font-weight:700">Menyimpan hasil…</p></div>`);
  let hasil = null, galat = "";
  try { hasil = await kirim("murojaah", { juz: G.juz, n, b, d, mode: G.mode, harian: G.harian, k: G.keluar, tk: tingkatKini(), ay: G.soal.map((s, k) => [s.ref[0], s.ref[1], s.juz || G.juz, G.jawab[k] ? 1 : 0]), rentang: G.mode === "ujian" ? G.ujN + (G.ujArah === "kurikulum" ? "m" : "m") : undefined }); } catch (e) { galat = e.message; }
  if (hasil && hasil.uj) P.data.rekap.uj = hasil.uj;
  if (hasil && hasil.peta) P.data.peta = hasil.peta;
  if (hasil) { P.data.rekap.p = hasil.total; P.data.rekap.s = hasil.streak; if (hasil.harianBaru) P.data.harianSelesai = [...(P.data.harianSelesai || []), G.juz]; P.data.rekap.jz[G.juz] = (+P.data.rekap.jz[G.juz] || 0) + hasil.poin; Object.assign(P.data.rekap, { lj: hasil.lj || P.data.rekap.lj, b: (P.data.rekap.b || 0) + b, n: (P.data.rekap.n || 0) + n, m: (P.data.rekap.m || 0) + 1, sp: (P.data.rekap.sp || 0) + (b === n ? 1 : 0), sm: Math.max(P.data.rekap.sm || 0, hasil.streak) }); }
  const pesan = persen === 100 ? "Sempurna! MasyaAllah" : persen >= 70 ? "Bagus sekali, pertahankan" : persen >= 40 ? "Lumayan, ayo murojaah lagi" : "Jangan menyerah, ulangi lagi ya";
  const putaran = `conic-gradient(var(--c2b) 0 ${persen}%,rgba(0,0,0,.07) ${persen}% 100%)`;
  kerangkaGame("Hasil Murojaah", `${jlU()} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">
      <div class="letup" style="width:140px;height:140px;border-radius:50%;margin:0 auto;background:${putaran};display:flex;align-items:center;justify-content:center;box-shadow:0 18px 30px -14px var(--c2b)"><div style="width:112px;height:112px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:36px;color:var(--tx);line-height:1">${b}</b><small style="color:#5a5474;font-weight:700">dari ${n}</small></div></div>
      <h3 style="margin:14px 0 4px;color:var(--tx)">${pesan}</h3><p style="margin:0;color:#5a5474;font-size:13px">Waktu ${Math.floor(d / 60)} menit ${d % 60} detik</p>
      ${hasil ? `<div class="grid2" style="margin-top:14px;grid-template-columns:repeat(3,1fr)"><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c2b)">+<span id="h-poin">0</span></b><small style="display:block;color:#5a5474;font-size:11px">Poin</small></div><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c3b)">${hasil.streak}</b><small style="display:block;color:#5a5474;font-size:11px">Hari Streak</small></div><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c1b)">${angkaP(hasil.total)}</b><small style="display:block;color:#5a5474;font-size:11px">Total Poin</small></div></div>
        <p style="margin:10px 0 0;font-size:12px;color:#5a5474">${G.harian ? (hasil.harianBaru ? "Tantangan harian Juz " + G.juz + " tercatat di klasemen." : "Tantangan hari ini sudah tercatat sebelumnya, ini dihitung latihan.") : G.mode === "ulang" ? `Ayat yang benar naik tingkat (muncul lagi 3 lalu 7 hari). Ayat yang salah muncul lagi besok.` : G.mode === "ujian" ? `Ujian Hafalan ${G.ujN} Juz: nilai ${persen}%${hasil.uj ? " · terbaik " + hasil.uj[G.ujN + (G.ujArah === "kurikulum" ? "m" : "m")] + "%" : ""}. Poin setengah, maksimal 50.` : "Murojaah Pilihan: poin setengah, maksimal 50."}${hasil.tuntasBaru ? `<br><b style="color:var(--c4b)">★ ${jl()} tuntas! Perjalanan 30 Juz: ${(hasil.lj || []).length}/30</b>` : ""}${G.keluar ? `<br><span style="color:#e11d48">Tercatat keluar aplikasi ${G.keluar} kali.</span>` : ""}</p>` : `<p style="color:#e11d48;font-size:13px">Hasil tidak tersimpan: ${escP(galat)}</p>`}
    </div>
    <div class="grid2"><button class="tombol" onclick="${G.mode === "ujian" ? "G.bagian='ujian';bukaMurojaah()" : G.mode === "ulang" ? "bukaMurojaah()" : `aturanMulai(${G.juz})`}">${svgP(D.ulang, 18)} Main Lagi</button><button class="tombol garis" onclick="bukaKlasemen()">${svgP(D.piala, 18)} Klasemen</button></div>
    <p class="judul-bag">Ulasan Jawaban</p>
    ${G.soal.map((s, k) => ulasanSoal(s, k)).join("")}
    <button class="tombol garis lebar" onclick="keluarGame()">Kembali ke Beranda</button>`);
  if (hasil) { hitungNaik($p("h-poin"), hasil.poin); if (persen >= 70) { konfeti(160); bunyi(true); } }
  if (hasil && typeof apresiasiGuru === "function") apresiasiGuru(hasil, persen, G.juz); // Murojaah Guru: medali, syahadah juz, ucapan mumtaz
}

// ulasan per soal di akhir: jawabanmu vs jawaban benar
function ulasanSoal(s, k) {
  const ok = G.jawab[k], p = (G.pilih || [])[k];
  const warna = ok ? "background:linear-gradient(150deg,#4ade80,#16a34a);--sh:#16a34a" : "background:linear-gradient(150deg,#fb7185,#e11d48);--sh:#e11d48";
  const teksOp = (o) => (o.html ? o.t.replace(/<[^>]+>/g, "") : o.t);
  let isi;
  if (s.jenis === "kata") isi = `${!ok ? `<small class="ul-lbl salah">Pilihanmu</small><p class="quran ul-ar">${p === -1 || p == null ? "<i style='font-family:inherit;font-size:13px'>Waktu habis</i>" : escP(p)}</p>` : ""}<small class="ul-lbl benar">${ok ? "Semua kata benar" : "Yang benar"}</small><p class="quran ul-ar">${escP(s.potongan)}</p>`;
  else if (uiS(s) === "angka") isi = ulasanAngka(s, ok, p);
  else if (uiS(s) === "susun") isi = `${!ok ? `<small class="ul-lbl salah">Susunanmu</small><p class="quran ul-ar">${p === -1 || p == null ? "<i style='font-family:inherit;font-size:13px'>Waktu habis</i>" : escP(p)}</p>` : ""}<small class="ul-lbl benar">Urutan yang benar</small><p class="quran ul-ar">${escP(s.potongan)}</p>`;
  else { const benar = s.opsi.find((o) => o.benar), dip = p >= 0 ? s.opsi[p] : null, f = s.opsiLatin ? "ul-lat" : "quran ul-ar";
    isi = `${!ok ? `<small class="ul-lbl salah">Jawabanmu</small><p class="${f}">${dip ? escP(teksOp(dip)) : "<i style='font-family:inherit;font-size:13px'>Tidak dijawab / waktu habis</i>"}</p>` : ""}<small class="ul-lbl benar">${ok ? "Jawabanmu benar" : "Jawaban yang benar"}</small><p class="${f}">${escP(teksOp(benar || { t: "" }))}</p>`; }
  return `<div class="kartu kaca ulasan masuk" style="animation-delay:${k * 0.04}s"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><span class="ic" style="width:32px;height:32px;border-radius:11px;flex:0 0 32px;${warna}">${ok ? "✓" : "✕"}</span><div style="flex:1;min-width:0"><b style="font-size:12.5px;color:var(--tx)">Soal ${k + 1} · ${MODE[s.jenis].n}</b><small style="display:block;color:#5a5474">${escP(s.info)}</small></div><button class="ic ic1 pegas" style="width:38px;height:38px;border-radius:13px;border:0" aria-label="Putar ayat" onclick="putar(${s.ref[0]}, this)">${svgP(D.putar, 15)}</button></div>${isi}</div>`;
}
// ════════════════════ KLASEMEN ════════════════════
const K = { l: "pekan", juz: 0 };
async function bukaKlasemen(l, juz) {
  if (l) K.l = l; if (juz !== undefined) K.juz = +juz;
  const tab = (k, n) => `<button class="pegas" onclick="bukaKlasemen('${k}')" style="flex:1;border:0;border-radius:14px;padding:10px;font-size:13px;font-weight:800;${K.l === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 8px 14px -8px var(--c1b)" : "background:transparent;color:var(--tx)"}">${n}</button>`;
  const lingkup = P.r === "A" ? "Paket A (putra & putri)" : P.r === "Pi" ? "Khusus Putri" : "Khusus Putra";
  const atas = `<div class="kartu kaca masuk" style="padding:6px;display:flex;gap:4px">${tab("pekan", "Pekan Ini")}${tab("semua", "Sepanjang Waktu")}</div>
    <div class="kartu kaca masuk" style="padding:10px 12px;display:flex;gap:10px;align-items:center;animation-delay:.05s"><label class="lbl" for="k-juz" style="margin:0;white-space:nowrap">Juz</label><select class="isian" id="k-juz" style="padding:9px 12px" onchange="bukaKlasemen(null, this.value)"><option value="0">Semua Juz</option>${[...Array(30)].map((_, i) => `<option value="${30 - i}" ${K.juz === 30 - i ? "selected" : ""}>Juz ${30 - i}</option>`).join("")}</select></div>`;
  kerangkaGame("Klasemen Murojaah", lingkup.toUpperCase(), atas + `<div class="kartu kaca" style="text-align:center;padding:30px;color:#5a5474">Memuat klasemen…</div>`, "keluarGame()");
  try {
    const d = await api("klasemen", { l: K.l, juz: K.juz }), x = d.atas;
    const podium = (o, tinggi, warna, ukuran) => o ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0"><span class="${tinggi > 100 ? "apung" : ""}" style="width:${ukuran}px;height:${ukuran}px;border-radius:${ukuran / 3}px;overflow:hidden;box-shadow:0 0 0 3px #fff,0 10px 18px -8px rgba(0,0,0,.4)">${avatarSVG(o.av, o.id, ukuran)}</span><b style="font-size:11.5px;color:var(--tx);text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escP(o.pg || panggilan(o.nama))}</b><small style="font-size:10.5px;font-weight:800;color:var(--c2b);margin-top:-5px">${angkaP(o.p)}</small><div style="width:100%;height:${tinggi}px;border-radius:16px 16px 6px 6px;background:${warna};box-shadow:inset 0 2px 1px rgba(255,255,255,.6),0 10px 18px -8px rgba(0,0,0,.35);display:flex;align-items:flex-start;justify-content:center;padding-top:8px;font-size:26px;font-weight:800;color:#fff">${o.no}</div></div>` : `<div style="flex:1"></div>`;
    const baris = (o, saya) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 6px;${saya ? "border-radius:16px;background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 0 0 2px var(--c1b)" : "border-bottom:1px solid rgba(0,0,0,.05)"}"><b style="width:26px;text-align:center;color:var(--dk)">${o.no}</b><span style="width:38px;height:38px;border-radius:13px;overflow:hidden;flex:0 0 38px">${avatarSVG(o.av, o.id, 38)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${saya ? "Kamu" : escP(o.nama)}</b><small style="color:#5a5474">${escP(o.kelas)}${o.s ? ` · Streak ${o.s}` : ""}</small></span><b style="color:var(--c2b);font-size:13px">${angkaP(o.p)}</b></div>`;
    const isiK = !x.length ? `<div class="kartu kaca masuk" style="text-align:center;padding:30px 16px"><span class="ic ic3" style="width:60px;height:60px;border-radius:20px">${svgP(D.piala, 26)}</span><p style="color:var(--tx);font-weight:800">Belum ada yang masuk klasemen</p><p style="color:#5a5474;font-size:13px;margin:0 0 12px">Jadilah yang pertama! Selesaikan tantangan harian.</p><button class="tombol" onclick="bukaMurojaah()">Mulai Murojaah</button></div>`
      : `<div class="kartu kaca masuk" style="padding:16px 12px 0;overflow:hidden"><div style="display:flex;align-items:flex-end;gap:8px">${podium(x[1], 82, "linear-gradient(160deg,#e5e7eb,#9ca3af)", 50)}${podium(x[0], 118, "linear-gradient(160deg,#fde68a,#d97706)", 62)}${podium(x[2], 64, "linear-gradient(160deg,#fdba74,#c2410c)", 46)}</div></div>
        ${x.length > 3 ? `<div class="kartu kaca masuk" style="padding:6px 10px;animation-delay:.08s">${x.slice(3).map((o) => baris(o, o.id === P.akun.id)).join("")}</div>` : ""}
        ${d.saya ? (d.saya.no > 3 && d.saya.no > x.length ? `<div class="kartu kaca masuk">${baris(d.saya, true)}</div>` : "") : `<div class="kartu kaca masuk" style="font-size:13px;color:var(--tx)">Kamu belum masuk klasemen ini. Selesaikan tantangan harian untuk ikut bersaing.</div>`}
        <p style="text-align:center;font-size:11.5px;color:#5a5474;margin:0">${d.total} santri · diperbarui tiap 5 menit · ${K.l === "pekan" ? "Pekan ini = poin tantangan harian 7 hari terakhir" : "Semua poin murojaah"}<br>📖 Klasemen hanya menghitung <b>murojaah</b> (tantangan harian, latihan, ujian). Poin Sima'an Mandiri tidak dihitung. Tingkat Sulit &amp; Hafizh memberi poin lebih besar.</p>`;
    document.querySelector(".isi").innerHTML = atas + isiK;
  } catch (e) { document.querySelector(".isi").innerHTML = atas + `<div class="kartu kaca">${escP(e.message)}</div>`; }
}
