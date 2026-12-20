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
  duel: { n: "Duel", s: "Soal sama dengan lawan", ik: "piala", k: 3 },
};
const G = { juzData: {}, surah: null, mode: lsP.get("ps:mode", "harian"), qari: lsP.get("ps:qari", "ar.husary"), soal: [], i: 0, benar: 0, mulai: 0, t: null, sisa: 0, audio: null, kunci: false, jawab: [], bagian: lsP.get("ps:bagian", "harian"), aktif: false, keluar: 0, tKeluar: 0 };
const audioUrl = (no) => `https://cdn.islamic.network/quran/audio/64/${G.qari}/${no}.mp3`;
async function muatJuz(j) {
  if (!G.surah) G.surah = await (await fetch("assets/quran/surah.json")).json();
  if (!G.juzData[j]) G.juzData[j] = await (await fetch(`assets/quran/juz-${j}.json`)).json();
  return G.juzData[j];
}
function benih(s) { let h = hashP(s); return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const acakDari = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
function kocok(rnd, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const kata = (t) => t.split(/\s+/).filter(Boolean);
const potong = (t, n, dariAkhir) => { const w = kata(t); if (w.length <= n) return t; return dariAkhir ? "… " + w.slice(-n).join(" ") : w.slice(0, n).join(" ") + " …"; };
const namaSurah = (no) => (G.surah[no] || [])[1] || "Surah " + no;
const namaSurahAr = (no) => (G.surah[no] || [])[0] || "";

// ── pembuat soal ──
function pengecoh(rnd, a, kecuali, n = 3) {
  const calon = kocok(rnd, a.filter((x) => !kecuali.includes(x[0])));
  return calon.slice(0, n);
}
const PEMBUAT = {
  sambung(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => a[i + 1] && a[i + 1][1] === a[i][1]); if (!idx.length) return null;
    const i = acakDari(rnd, idx), x = a[i], y = a[i + 1];
    const opsi = kocok(rnd, [y, ...pengecoh(rnd, a, [x[0], y[0]])]).map((o) => ({ t: potong(o[3], 9), benar: o[0] === y[0], no: o[0] }));
    return { jenis: "sambung", tanya: "Dengarkan ayat ini, lalu pilih ayat <b>sesudahnya</b>", teks: potong(x[3], 16, true), audio: x[0], opsi, ref: y, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  awal(rnd, a) {
    const idx = a.map((x, i) => i).filter((i) => a[i + 1] && a[i + 1][1] === a[i][1] && kata(a[i][3]).length >= 3 && kata(a[i + 1][3]).length >= 3); if (!idx.length) return PEMBUAT.sambung(rnd, a);
    const i = acakDari(rnd, idx), x = a[i], y = a[i + 1];
    const opsi = kocok(rnd, [y, ...pengecoh(rnd, a.filter((o) => kata(o[3]).length >= 3), [x[0], y[0]])]).map((o) => ({ t: potong(o[3], 4), benar: o[0] === y[0], no: o[0] }));
    return { jenis: "awal", tanya: "Ini <b>akhir</b> sebuah ayat. Bagaimana <b>awal ayat berikutnya</b>?", teks: potong(x[3], 4, true), audio: null, opsi, ref: y, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  lengkapi(rnd, a) {
    const calon = a.filter((x) => kata(x[3]).length >= 4); if (!calon.length) return PEMBUAT.sambung(rnd, a);
    const x = acakDari(rnd, calon), w = kata(x[3]), awal = w.length > 14 ? Math.floor(rnd() * (w.length - 12)) : 0, jendela = w.slice(awal, awal + 14);
    const k = 1 + Math.floor(rnd() * (jendela.length - 1)), jawab = jendela[k];
    const semua = [...new Set(a.flatMap((o) => kata(o[3])).filter((t) => t !== jawab && t.length > 2))];
    const mirip = kocok(rnd, semua.filter((t) => Math.abs(t.length - jawab.length) <= 3)).slice(0, 3);
    const opsi = kocok(rnd, [jawab, ...(mirip.length === 3 ? mirip : kocok(rnd, semua).slice(0, 3))]).map((t) => ({ t, benar: t === jawab }));
    const teks = (awal ? "… " : "") + jendela.map((t, n) => (n === k ? '<span style="display:inline-block;min-width:70px;border-bottom:3px dashed var(--c2b);color:transparent">ـــــ</span>' : escP(t))).join(" ") + (awal + 14 < w.length ? " …" : "");
    return { jenis: "lengkapi", tanya: "Pilih kata yang <b>hilang</b>", teksHtml: teks, audio: x[0], opsi, ref: x, info: `${namaSurah(x[1])} : ${x[2]}` };
  },
  tebak(rnd, a) {
    const x = acakDari(rnd, a), dlm = [...new Set(a.map((o) => o[1]))], s = x[1];
    let lain = dlm.filter((n) => n !== s); for (let d = 1; lain.length < 3 && d < 12; d++) [s - d, s + d].forEach((n) => { if (n >= 1 && n <= 114 && n !== s && !lain.includes(n)) lain.push(n); });
    const opsi = kocok(rnd, [s, ...kocok(rnd, lain).slice(0, 3)]).map((n) => ({ t: `${namaSurah(n)}<small style="display:block;font-family:'Amiri Quran',serif;font-size:15px;opacity:.75">${escP(namaSurahAr(n))}</small>`, html: true, benar: n === s }));
    return { jenis: "tebak", tanya: "Ayat ini dari surah <b>apa</b>?", teks: potong(x[3], 12), audio: x[0], opsi, ref: x, info: `${namaSurah(s)} : ${x[2]}`, opsiLatin: true };
  },
  susun(rnd, a) {
    const calon = a.filter((x) => kata(x[3]).length >= 4); if (!calon.length) return PEMBUAT.sambung(rnd, a);
    const x = acakDari(rnd, calon), w = kata(x[3]), awal = w.length > 12 ? Math.floor(rnd() * (w.length - 10)) : 0, jendela = w.slice(awal, awal + 12);
    const n = jendela.length >= 9 ? 4 : 3, uk = Math.ceil(jendela.length / n), bagian = [];
    for (let i = 0; i < jendela.length; i += uk) bagian.push(jendela.slice(i, i + uk).join(" "));
    let acak = kocok(rnd, bagian.map((t, i) => ({ t, i }))); if (acak.every((b, i) => b.i === i)) acak = acak.reverse();
    return { jenis: "susun", tanya: "Ketuk potongan sesuai <b>urutan ayat</b>", bagian: acak, n: bagian.length, audio: x[0], ref: x, info: `${namaSurah(x[1])} : ${x[2]}`, potongan: (awal ? "… " : "") + jendela.join(" ") + (awal + 12 < w.length ? " …" : "") };
  },
};
function buatSoal(juz, mode, harian, hari) {
  const a = G.juzData[juz], rnd = harian ? benih(`${hari}|${juz}|harian`) : Math.random;
  const urutan = mode === "harian" || mode === "duel" ? kocok(rnd, ["sambung", "sambung", "sambung", "lengkapi", "lengkapi", "lengkapi", "awal", "awal", "tebak", "susun"]) : Array(10).fill(mode);
  const soal = [], dipakai = new Set();
  for (const j of urutan) { let s = null; for (let c = 0; c < 6 && !s; c++) { const x = PEMBUAT[j](rnd, a); if (x && !dipakai.has(x.ref[0] + j)) s = x; } if (s) { dipakai.add(s.ref[0] + s.jenis); soal.push(s); } }
  return soal;
}

// ── bunyi kecil (tanpa berkas) ──
let _ac;
function bunyi(benar) {
  try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const t = _ac.currentTime;
    (benar ? [660, 880, 1320] : [220, 160]).forEach((f, i) => { const o = _ac.createOscillator(), g = _ac.createGain(); o.type = benar ? "triangle" : "sawtooth"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.09); g.gain.exponentialRampToValueAtTime(benar ? 0.18 : 0.08, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.25); o.connect(g).connect(_ac.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.3); });
  } catch (e) {}
}
function putar(no, tombol) {
  try { if (G.audio) { G.audio.pause(); } G.audio = new Audio(audioUrl(no)); G.audio.play().catch(() => toastP("Suara belum bisa diputar, ketuk tombol putar")); if (tombol) { tombol.classList.add("letup"); setTimeout(() => tombol.classList.remove("letup"), 500); } } catch (e) {}
}
const hentikanAudio = () => { try { G.audio && G.audio.pause(); } catch (e) {} };

// ════════════════════ HALAMAN MUROJAAH ════════════════════
function kerangkaGame(judul, sub, isi, kembali = "keluarGame()") {
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div style="background:linear-gradient(140deg,var(--g1),var(--g2));padding:16px 16px 54px;color:#fff;position:relative;overflow:hidden;border-radius:0 0 34px 34px">
    <div style="position:relative;display:flex;gap:10px;align-items:center"><button class="ikon-kaca pegas" aria-label="Kembali" onclick="${kembali}">${svgP(D.kiri, 20)}</button><div><p style="margin:0;font-size:11px;font-weight:800;letter-spacing:1px;opacity:.9">${sub}</p><h2 style="margin:2px 0 0;font-size:22px">${judul}</h2></div></div></div>
    <div class="isi halaman" style="margin-top:-40px;padding-bottom:40px">${isi}</div>`;
  window.scrollTo({ top: 0 });
}
function keluarGame() { hentikanAudio(); clearInterval(G.t); gambarUtama(P.tab || "beranda", true); }
async function bukaMurojaah(juz, harian) {
  if (P.data && P.data.tutup) return layarTutup();
  if (juz && harian) { G.mode = "harian"; return aturanMulai(juz); }
  const d = P.data, jz = d.rekap.jz || {}, selesai = d.harianSelesai || [], lj = d.rekap.lj || [], pil = G.bagian === "pilihan";
  if (!pil) G.mode = "harian"; else if (G.mode === "harian" || G.mode === "duel") G.mode = lsP.get("ps:modePil", "sambung");
  const tabB = (k, n, ket) => `<button class="pegas" onclick="pilihBagian('${k}')" style="flex:1;border:0;border-radius:16px;padding:10px 8px;text-align:center;${G.bagian === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 10px 16px -8px var(--c1b)" : "background:transparent;color:var(--tx)"}"><b style="display:block;font-size:14px">${n}</b><small style="font-size:10.5px;opacity:.9">${ket}</small></button>`;
  const gridJuz = [...Array(30)].map((_, i) => { const j = 30 - i, ok = pil ? lj.includes(j) : selesai.includes(j);
    return `<button class="ic ${ok ? "ic4" : j % 3 === 0 ? "ic1" : j % 3 === 1 ? "ic2" : "ic3"} pegas" style="height:56px;border-radius:17px;border:0;flex-direction:column;font-weight:800" onclick="aturanMulai(${j})" aria-label="Juz ${j}"><span style="font-size:17px;line-height:1">${j}</span><span style="font-size:9px;opacity:.95">${ok ? (pil ? "★ Tuntas" : "✓ Selesai") : jz[j] ? angkaP(jz[j]) + " poin" : "Juz"}</span></button>`; }).join("");
  const persenLj = Math.round((lj.length / 30) * 100);
  const bagAtas = pil ? `<div class="kartu kaca masuk" style="animation-delay:.08s"><div style="display:flex;justify-content:space-between;align-items:baseline"><p class="judul-bag" style="margin:0">Perjalanan 30 Juz</p><b style="color:var(--c2b)">${lj.length}/30</b></div>
      <div class="bar" style="background:rgba(0,0,0,.07);height:10px;margin:8px 0 6px"><i style="width:${persenLj}%;background:linear-gradient(90deg,var(--c4a),var(--c4b))"></i></div>
      <p style="margin:0;font-size:11.5px;color:#5a5474;font-weight:700">Juz tuntas jika benar minimal 7 dari 10 soal. Tuntaskan 30 juz untuk meraih Lencana Khatam Murojaah.</p></div>
    <div class="kartu kaca masuk" style="animation-delay:.1s"><p class="judul-bag" style="margin:0 0 8px">Pilih Permainan</p><div class="grid2 urut">${Object.entries(MODE).filter(([k]) => k !== "harian" && k !== "duel").map(([k, m]) => `<button class="bento pegas" onclick="pilihMode('${k}')" style="border:0;${G.mode === k ? "background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 0 0 3px var(--c1b),0 12px 20px -10px var(--c1b)" : "background:rgba(255,255,255,.85)"}">${icP(D[m.ik], m.k, 40, 14, 20)}<span><b style="display:block;font-size:13px">${m.n}</b><small>${m.s}</small></span></button>`).join("")}</div></div>`
    : `<div class="kartu kaca masuk" style="animation-delay:.08s;display:flex;gap:12px;align-items:center">${icP(D.bintang, 3, 46, 16, 22)}<div><b style="font-size:14px;color:var(--tx)">Tantangan Harian</b><p style="margin:2px 0 0;font-size:12px;color:#5a5474">10 soal campuran, soalnya sama untuk semua santri hari ini. Poin penuh dan menjaga streak. Boleh di juz mana saja.</p></div></div>`;
  kerangkaGame("Murojaah", "30 JUZ · 2 QARI", `<div class="kartu kaca masuk" style="padding:6px;display:flex;gap:4px">${tabB("harian", "Harian", "10 Soal · Sekali Sehari")}${tabB("pilihan", "Pilihan", "Bebas · Sampai 30 Juz")}</div>
    <div class="kartu kaca masuk" style="animation-delay:.04s"><p class="judul-bag" style="margin:0 0 8px">Suara Qari</p><div class="grid2">${Object.entries(QARI).map(([k, n]) => `<button class="pegas" onclick="pilihQari('${k}')" style="border:0;border-radius:16px;padding:12px;font-size:12.5px;font-weight:800;text-align:left;${G.qari === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 10px 18px -8px var(--c1b)" : "background:#fff;color:var(--tx)"}">${svgP(D.mik, 16)} ${n}</button>`).join("")}</div></div>
    ${bagAtas}
    <div class="kartu kaca masuk" style="animation-delay:.12s"><p class="judul-bag" style="margin:0">Pilih Juz</p><p style="margin:2px 0 10px;font-size:11.5px;color:#5a5474;font-weight:700">${pil ? "Bintang berarti juz sudah tuntas" : "Tanda centang berarti tantangan hari ini sudah selesai"}</p>
    <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px" class="urut">${gridJuz}</div></div>
    <button class="tombol garis lebar masuk" onclick="bukaKlasemen()">${svgP(D.piala, 18)} Lihat Klasemen</button>`);
}
function pilihBagian(k) { G.bagian = k; lsP.set("ps:bagian", k); getar(10); bukaMurojaah(); }
function pilihQari(k) { G.qari = k; lsP.set("ps:qari", k); getar(10); bukaMurojaah(); }
function pilihMode(k) { G.mode = k; lsP.set("ps:modePil", k); getar(10); bukaMurojaah(); }
// ── aturan sebelum mulai: tanpa mushaf, tidak keluar aplikasi ──
function aturanMulai(juz) {
  const butir = [[D.quran, "Tutup Al-Qur'an dan mushaf", "Murojaah ini menguji hafalanmu, bukan bacaan."], [D.kunci, "Jangan keluar dari aplikasi", "Jangan pindah ke aplikasi lain, membuka tab lain, atau mematikan layar."], [D.bug, "Keluar 1 kali = peringatan", "Soal yang sedang dikerjakan dianggap salah."], [D.piala, "Keluar 2 kali = dihentikan", "Murojaah berhenti dan tidak mendapat poin." + (G.mode === "harian" ? " Tantangan harian juz ini dianggap sudah dipakai." : G.mode === "duel" ? " Duel dianggap kalah." : "")]];
  lembar(`${G.mode === "harian" ? "Tantangan Harian" : MODE[G.mode].n} · Juz ${juz}`, `<p style="margin:0 0 12px;color:var(--tx);font-size:13.5px">Sebelum mulai, niatkan karena Allah dan jaga kejujuran.</p>
    ${butir.map(([ik, j, k], i) => `<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">${icP(ik, (i % 4) + 1, 40, 14, 19)}<div><b style="font-size:13.5px;color:var(--tx)">${j}</b><small style="display:block;color:#5a5474">${k}</small></div></div>`).join("")}
    <p style="margin:4px 0 14px;font-size:12px;color:#5a5474;text-align:center">Sesungguhnya Allah Maha Melihat apa yang kamu kerjakan.</p>
    <button class="tombol lebar" onclick="tutupLembar();mulaiGame(${juz})">Saya Siap, Bismillah</button>`);
}
// ── penjaga: deteksi keluar aplikasi / pindah tab selama murojaah ──
function pasangPenjaga() {
  G.aktif = true; G.keluar = 0; G.tKeluar = Date.now();
  try { history.pushState({ game: 1 }, ""); } catch (e) {}
  try { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen && matchMedia("(pointer:coarse)").matches) el.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); } catch (e) {}
}
function lepasPenjaga() { G.aktif = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {} }
function terdeteksiKeluar() {
  if (!G.aktif || Date.now() - G.tKeluar < 1500) return;
  G.tKeluar = Date.now(); G.keluar++; hentikanAudio();
  if (G.keluar >= 2) return gugurGame();
  if (!G.kunci && G.soal[G.i] && $p("sisa")) { if (G.soal[G.i].jenis === "susun") nilaiSusun(true); else jawab(-1); }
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
  try { await kirim("murojaah", { juz: G.juz, n, b, d, mode: G.mode, harian: G.harian, gugur: true, k: G.keluar }); if (G.harian) P.data.harianSelesai = [...(P.data.harianSelesai || []), G.juz]; } catch (e) { galat = e.message; }
  kerangkaGame("Murojaah Dihentikan", `JUZ ${G.juz} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:26px 16px">${icP(D.bug, 2, 70, 24, 30)}<h3 style="margin:14px 0 6px;color:var(--tx)">Kamu keluar aplikasi 2 kali</h3><p style="margin:0 0 6px;font-size:13px;color:#5a5474">Murojaah ini dihentikan dan tidak mendapat poin${G.harian ? ". Tantangan harian Juz " + G.juz + " sudah terpakai hari ini" : ""}.</p><p style="margin:0;font-size:13px;color:#5a5474">Lain kali tutup aplikasi lain dan mushaf sebelum mulai ya. Kejujuran lebih berharga dari poin.</p>${galat ? `<p style="color:#e11d48;font-size:12px">${escP(galat)}</p>` : ""}</div>
    <button class="tombol lebar" onclick="bukaMurojaah()">Kembali ke Murojaah</button>`);
}
async function mulaiGame(juz) {
  lsP.set("ps:juz", juz); G.juz = juz; pasangPenjaga();
  kerangkaGame(`Juz ${juz}`, MODE[G.mode].n.toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:40px 14px"><span class="ic ic1 denyut" style="width:64px;height:64px;border-radius:22px">${svgP(D.quran, 28)}</span><p style="color:#5a5474;font-weight:700">Menyiapkan soal…</p></div>`, "bukaMurojaah()");
  try { await muatJuz(juz); } catch (e) { lepasPenjaga(); toastP("Gagal memuat teks Al-Qur'an. Periksa internet."); return bukaMurojaah(); }
  const harian = G.mode === "harian";
  G.harian = harian; G.soal = buatSoal(juz, G.mode, harian || G.mode === "duel", G.mode === "duel" ? "duel-" + G.duelId : P.data.hariIni); G.i = 0; G.benar = 0; G.jawab = []; G.mulai = Date.now();
  hitungMundur(3);
}
function hitungMundur(n) {
  if (!G.aktif) return;
  if (n === 0) return tampilSoal();
  kerangkaGame(`Juz ${G.juz}`, MODE[G.mode].n.toUpperCase(), `<div class="kartu kaca" style="text-align:center;padding:50px 14px"><p style="margin:0;color:#5a5474;font-weight:800">Bismillah, bersiap…</p><div class="ic ic2 letup" style="width:110px;height:110px;border-radius:36px;font-size:54px;font-weight:800;margin-top:18px">${n}</div></div>`, "tanyaKeluar()");
  getar(15); setTimeout(() => hitungMundur(n - 1), 750);
}
function tampilSoal() {
  const s = G.soal[G.i]; if (!s) return selesaiGame();
  if (!G.aktif) return;
  G.kunci = false; G.urutSusun = [];
  const waktu = s.jenis === "susun" ? 60 : 40; G.sisa = waktu;
  const tombolSuara = s.audio ? `<button class="ic ic1 pegas" id="tb-suara" style="width:52px;height:52px;border-radius:18px;border:0" aria-label="Putar suara ayat" onclick="putar(${s.audio}, this)">${svgP(D.putar, 22)}</button>` : "";
  let isi;
  if (s.jenis === "susun") isi = `<div id="susun-jawab" class="quran" style="min-height:70px;border-radius:18px;padding:10px;background:rgba(255,255,255,.7);border:2px dashed var(--c1a);display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start;font-size:22px;margin-bottom:12px"></div><div id="susun-pilih" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:rtl">${s.bagian.map((b, n) => `<button class="potongan kaca pegas quran" data-n="${n}" onclick="ketukPotongan(${n})">${escP(b.t)}</button>`).join("")}</div>`;
  else isi = `<div style="display:flex;flex-direction:column;gap:9px" class="urut">${s.opsi.map((o, n) => `<button class="pilihan kaca" id="op-${n}" onclick="jawab(${n})"><span class="ic ic${(n % 4) + 1} huruf">${"ABCD"[n]}</span><span class="${s.opsiLatin ? "" : "quran"}" style="flex:1;${s.opsiLatin ? "text-align:left;font-weight:800;font-size:15px" : "font-size:21px;line-height:1.9"}">${o.html ? o.t : escP(o.t)}</span></button>`).join("")}</div>`;
  kerangkaGame(`Soal ${G.i + 1} dari ${G.soal.length}`, `JUZ ${G.juz} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk">
      <div style="display:flex;gap:4px;margin-bottom:12px">${G.soal.map((_, n) => `<i style="flex:1;height:6px;border-radius:6px;background:${n < G.i ? (G.jawab[n] ? "#22c55e" : "#f43f5e") : n === G.i ? "var(--c1b)" : "rgba(0,0,0,.08)"}"></i>`).join("")}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><p style="margin:0;font-size:13.5px;color:var(--tx)">${s.tanya}</p><span class="chip" style="background:linear-gradient(150deg,var(--c3a),var(--c3b));flex:0 0 auto">${svgP(D.jam, 13)} <span id="sisa">${waktu}</span></span></div>
      <div class="bar" style="background:rgba(0,0,0,.06);height:6px;margin:10px 0"><i id="bar-waktu" style="width:100%;background:linear-gradient(90deg,var(--c3a),var(--c3b));transition:width 1s linear"></i></div>
      ${s.jenis !== "susun" ? `<div style="display:flex;gap:12px;align-items:center">${tombolSuara}<p class="quran" style="margin:0;flex:1;font-size:24px;text-align:right">${s.teksHtml || escP(s.teks)}</p></div>` : `<div style="display:flex;gap:12px;align-items:center">${tombolSuara}<p style="margin:0;font-size:12.5px;color:#5a5474">Dengarkan bila perlu, lalu susun dari kanan ke kiri.</p></div>`}
    </div>${isi}`, "tanyaKeluar()");
  if (s.audio && s.jenis !== "lengkapi" && s.jenis !== "susun") setTimeout(() => putar(s.audio), 350);
  clearInterval(G.t);
  G.t = setInterval(() => { G.sisa--; const el = $p("sisa"); if (el) el.textContent = G.sisa; const b = $p("bar-waktu"); if (b) b.style.width = (G.sisa / waktu) * 100 + "%"; if (G.sisa <= 0) { clearInterval(G.t); habisWaktu(); } }, 1000);
}
function tanyaKeluar() { lembar("Keluar dari Permainan?", `<p style="margin-top:0;color:var(--tx)">Jawabanmu di sesi ini tidak akan disimpan.</p><div style="display:flex;gap:8px"><button class="tombol garis" style="flex:1" onclick="tutupLembar()">Lanjut Main</button><button class="tombol" style="flex:1" onclick="tutupLembar();clearInterval(G.t);hentikanAudio();lepasPenjaga();bukaMurojaah()">Keluar</button></div>`); }
function habisWaktu() { if (G.kunci) return; toastP("Waktu habis"); const s = G.soal[G.i]; if (s.jenis === "susun") return nilaiSusun(true); jawab(-1); }
function jawab(n) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], ok = n >= 0 && s.opsi[n].benar;
  s.opsi.forEach((o, k) => { const el = $p("op-" + k); if (!el) return; if (o.benar) el.classList.add("benar", "letup"); else if (k === n) el.classList.add("salah", "goyang"); el.disabled = true; });
  catatJawab(ok);
}
function ketukPotongan(n) {
  if (G.kunci) return; const s = G.soal[G.i], b = document.querySelector(`#susun-pilih [data-n="${n}"]`); if (!b || b.disabled) return;
  getar(10); b.disabled = true; b.style.opacity = ".3"; G.urutSusun.push(n);
  $p("susun-jawab").insertAdjacentHTML("beforeend", `<span class="potongan letup" style="background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 6px 12px -6px var(--c1b)">${escP(s.bagian[n].t)}</span>`);
  if (G.urutSusun.length === s.bagian.length) nilaiSusun(false);
}
function nilaiSusun(habis) {
  if (G.kunci) return; G.kunci = true; clearInterval(G.t);
  const s = G.soal[G.i], ok = !habis && G.urutSusun.every((n, k) => s.bagian[n].i === k);
  const kotak = $p("susun-jawab"); kotak.style.borderStyle = "solid"; kotak.style.borderColor = ok ? "#22c55e" : "#f43f5e"; kotak.classList.add(ok ? "letup" : "goyang");
  if (!ok) kotak.insertAdjacentHTML("afterend", `<div class="kartu kaca masuk" style="margin-bottom:10px"><small style="color:#5a5474;font-weight:800">Urutan yang benar</small><p class="quran" style="margin:4px 0 0;font-size:21px">${escP(s.potongan)}</p></div>`);
  catatJawab(ok);
}
function catatJawab(ok) {
  const s = G.soal[G.i]; G.jawab[G.i] = ok; if (ok) G.benar++;
  bunyi(ok); getar(ok ? 25 : [60, 40, 60]); if (ok) konfeti(26);
  if (s.ref && s.jenis !== "tebak" && !ok) setTimeout(() => putar(s.ref[0]), 500);
  const isi = document.querySelector(".isi");
  isi.insertAdjacentHTML("beforeend", `<div class="kartu masuk" style="display:flex;gap:10px;align-items:center;background:${ok ? "linear-gradient(150deg,#dcfce7,#bbf7d0)" : "linear-gradient(150deg,#ffe4e6,#fecdd3)"}"><span class="ic ${ok ? "ic4" : "ic2"}" style="width:40px;height:40px;border-radius:14px;${ok ? "background:linear-gradient(150deg,#4ade80,#16a34a);--sh:#16a34a" : "background:linear-gradient(150deg,#fb7185,#e11d48);--sh:#e11d48"}">${ok ? "✓" : "✕"}</span><div style="flex:1"><b style="color:#1f1b3a">${ok ? ["MasyaAllah, benar!", "Barakallahu fiik!", "Hebat, tepat!"][G.i % 3] : "Belum tepat, tetap semangat"}</b><small style="display:block;color:#3f3a55">${escP(s.info)}</small></div><button class="tombol" style="padding:10px 14px;min-height:42px" onclick="soalBerikut()">${G.i + 1 < G.soal.length ? "Lanjut" : "Selesai"}</button></div>`);
  setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 80);
}
function soalBerikut() { hentikanAudio(); G.i++; tampilSoal(); }

async function selesaiGame() {
  clearInterval(G.t); hentikanAudio(); lepasPenjaga();
  if (G.mode === "duel") return duelSelesai(false);
  const n = G.soal.length, b = G.benar, d = Math.max(n * 2, Math.round((Date.now() - G.mulai) / 1000)), persen = Math.round((b / n) * 100);
  kerangkaGame("Hasil Murojaah", `JUZ ${G.juz} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px"><p style="margin:0;color:#5a5474;font-weight:700">Menyimpan hasil…</p></div>`);
  let hasil = null, galat = "";
  try { hasil = await kirim("murojaah", { juz: G.juz, n, b, d, mode: G.mode, harian: G.harian, k: G.keluar }); } catch (e) { galat = e.message; }
  if (hasil) { P.data.rekap.p = hasil.total; P.data.rekap.s = hasil.streak; if (hasil.harianBaru) P.data.harianSelesai = [...(P.data.harianSelesai || []), G.juz]; P.data.rekap.jz[G.juz] = (+P.data.rekap.jz[G.juz] || 0) + hasil.poin; Object.assign(P.data.rekap, { lj: hasil.lj || P.data.rekap.lj, b: (P.data.rekap.b || 0) + b, n: (P.data.rekap.n || 0) + n, m: (P.data.rekap.m || 0) + 1, sp: (P.data.rekap.sp || 0) + (b === n ? 1 : 0), sm: Math.max(P.data.rekap.sm || 0, hasil.streak) }); }
  const pesan = persen === 100 ? "Sempurna! MasyaAllah" : persen >= 70 ? "Bagus sekali, pertahankan" : persen >= 40 ? "Lumayan, ayo murojaah lagi" : "Jangan menyerah, ulangi lagi ya";
  const putaran = `conic-gradient(var(--c2b) 0 ${persen}%,rgba(0,0,0,.07) ${persen}% 100%)`;
  kerangkaGame("Hasil Murojaah", `JUZ ${G.juz} · ${MODE[G.mode].n.toUpperCase()}`, `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">
      <div class="letup" style="width:140px;height:140px;border-radius:50%;margin:0 auto;background:${putaran};display:flex;align-items:center;justify-content:center;box-shadow:0 18px 30px -14px var(--c2b)"><div style="width:112px;height:112px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:36px;color:var(--tx);line-height:1">${b}</b><small style="color:#5a5474;font-weight:700">dari ${n}</small></div></div>
      <h3 style="margin:14px 0 4px;color:var(--tx)">${pesan}</h3><p style="margin:0;color:#5a5474;font-size:13px">Waktu ${Math.floor(d / 60)} menit ${d % 60} detik</p>
      ${hasil ? `<div class="grid2" style="margin-top:14px;grid-template-columns:repeat(3,1fr)"><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c2b)">+<span id="h-poin">0</span></b><small style="display:block;color:#5a5474;font-size:11px">Poin</small></div><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c3b)">${hasil.streak}</b><small style="display:block;color:#5a5474;font-size:11px">Hari Streak</small></div><div class="kaca" style="border-radius:18px;padding:10px"><b style="font-size:20px;color:var(--c1b)">${angkaP(hasil.total)}</b><small style="display:block;color:#5a5474;font-size:11px">Total Poin</small></div></div>
        <p style="margin:10px 0 0;font-size:12px;color:#5a5474">${G.harian ? (hasil.harianBaru ? "Tantangan harian Juz " + G.juz + " tercatat di klasemen." : "Tantangan hari ini sudah tercatat sebelumnya, ini dihitung latihan.") : "Murojaah Pilihan: poin setengah, maksimal 50."}${hasil.tuntasBaru ? `<br><b style="color:var(--c4b)">★ Juz ${G.juz} tuntas! Perjalanan 30 Juz: ${(hasil.lj || []).length}/30</b>` : ""}${G.keluar ? `<br><span style="color:#e11d48">Tercatat keluar aplikasi ${G.keluar} kali.</span>` : ""}</p>` : `<p style="color:#e11d48;font-size:13px">Hasil tidak tersimpan: ${escP(galat)}</p>`}
    </div>
    <div class="grid2"><button class="tombol" onclick="aturanMulai(${G.juz})">${svgP(D.ulang, 18)} Main Lagi</button><button class="tombol garis" onclick="bukaKlasemen()">${svgP(D.piala, 18)} Klasemen</button></div>
    <p class="judul-bag">Ulasan Jawaban</p>
    ${G.soal.map((s, k) => `<div class="kartu kaca" style="display:flex;gap:10px;align-items:center"><span class="ic" style="width:34px;height:34px;border-radius:12px;flex:0 0 34px;${G.jawab[k] ? "background:linear-gradient(150deg,#4ade80,#16a34a);--sh:#16a34a" : "background:linear-gradient(150deg,#fb7185,#e11d48);--sh:#e11d48"}">${k + 1}</span><div style="flex:1;min-width:0"><small style="color:#5a5474;font-weight:800">${MODE[s.jenis].n} · ${escP(s.info)}</small><p class="quran" style="margin:2px 0 0;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escP(potong(s.ref[3], 8))}</p></div><button class="ic ic1 pegas" style="width:40px;height:40px;border-radius:14px;border:0" aria-label="Putar ayat" onclick="putar(${s.ref[0]}, this)">${svgP(D.putar, 16)}</button></div>`).join("")}
    <button class="tombol garis lebar" onclick="keluarGame()">Kembali ke Beranda</button>`);
  if (hasil) { hitungNaik($p("h-poin"), hasil.poin); if (persen >= 70) { konfeti(160); bunyi(true); } }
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
    const podium = (o, tinggi, warna, ukuran) => o ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0"><span class="${tinggi > 100 ? "apung" : ""}" style="width:${ukuran}px;height:${ukuran}px;border-radius:${ukuran / 3}px;overflow:hidden;box-shadow:0 0 0 3px #fff,0 10px 18px -8px rgba(0,0,0,.4)">${avatarSVG(o.av, o.id, ukuran)}</span><b style="font-size:11.5px;color:var(--tx);text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escP(panggilan(o.nama))}</b><small style="font-size:10.5px;font-weight:800;color:var(--c2b);margin-top:-5px">${angkaP(o.p)}</small><div style="width:100%;height:${tinggi}px;border-radius:16px 16px 6px 6px;background:${warna};box-shadow:inset 0 2px 1px rgba(255,255,255,.6),0 10px 18px -8px rgba(0,0,0,.35);display:flex;align-items:flex-start;justify-content:center;padding-top:8px;font-size:26px;font-weight:800;color:#fff">${o.no}</div></div>` : `<div style="flex:1"></div>`;
    const baris = (o, saya) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 6px;${saya ? "border-radius:16px;background:linear-gradient(150deg,#fff,var(--g3));box-shadow:0 0 0 2px var(--c1b)" : "border-bottom:1px solid rgba(0,0,0,.05)"}"><b style="width:26px;text-align:center;color:var(--dk)">${o.no}</b><span style="width:38px;height:38px;border-radius:13px;overflow:hidden;flex:0 0 38px">${avatarSVG(o.av, o.id, 38)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${saya ? "Kamu" : escP(o.nama)}</b><small style="color:#5a5474">${escP(o.kelas)}${o.s ? ` · Streak ${o.s}` : ""}</small></span><b style="color:var(--c2b);font-size:13px">${angkaP(o.p)}</b></div>`;
    const isiK = !x.length ? `<div class="kartu kaca masuk" style="text-align:center;padding:30px 16px"><span class="ic ic3" style="width:60px;height:60px;border-radius:20px">${svgP(D.piala, 26)}</span><p style="color:var(--tx);font-weight:800">Belum ada yang masuk klasemen</p><p style="color:#5a5474;font-size:13px;margin:0 0 12px">Jadilah yang pertama! Selesaikan tantangan harian.</p><button class="tombol" onclick="bukaMurojaah()">Mulai Murojaah</button></div>`
      : `<div class="kartu kaca masuk" style="padding:16px 12px 0;overflow:hidden"><div style="display:flex;align-items:flex-end;gap:8px">${podium(x[1], 82, "linear-gradient(160deg,#e5e7eb,#9ca3af)", 50)}${podium(x[0], 118, "linear-gradient(160deg,#fde68a,#d97706)", 62)}${podium(x[2], 64, "linear-gradient(160deg,#fdba74,#c2410c)", 46)}</div></div>
        ${x.length > 3 ? `<div class="kartu kaca masuk" style="padding:6px 10px;animation-delay:.08s">${x.slice(3).map((o) => baris(o, o.id === P.akun.id)).join("")}</div>` : ""}
        ${d.saya ? (d.saya.no > 3 && d.saya.no > x.length ? `<div class="kartu kaca masuk">${baris(d.saya, true)}</div>` : "") : `<div class="kartu kaca masuk" style="font-size:13px;color:var(--tx)">Kamu belum masuk klasemen ini. Selesaikan tantangan harian untuk ikut bersaing.</div>`}
        <p style="text-align:center;font-size:11.5px;color:#5a5474;margin:0">${d.total} santri · diperbarui tiap 5 menit · ${K.l === "pekan" ? "Pekan ini = poin tantangan harian 7 hari terakhir" : "Semua poin murojaah"}</p>`;
    document.querySelector(".isi").innerHTML = atas + isiK;
  } catch (e) { document.querySelector(".isi").innerHTML = atas + `<div class="kartu kaca">${escP(e.message)}</div>`; }
}
