// ============================================================
//  PORTAL SANTRI — Murojaah lanjutan (portal.html, sesudah portal-murojaah.js)
//  • Target Hari Ini: Tantangan Harian + Ulang Ayat jatuh tempo + Ziyadah (ayat baru) → terlihat juga oleh orang tua (Portal Wali)
//  • Ulang Ayat (ulang berjarak): ayat yang pernah salah muncul lagi 1, 3, 7 hari kemudian (server: functions/_muroj-peta.js)
//  • Peta Hafalan: persentase benar per surah, surah terlemah bisa langsung dilatih (Latihan Surah)
//  • Ziyadah (hafalan baru): dengar berulang → tutup sebagian → huruf awal → tanpa teks → rangkai semua ayat
//    Ziyadah boleh sambil melihat mushaf (belajar, bukan ujian), tidak memberi poin klasemen.
// ============================================================
// juz tempat surah berada (dari berkas assets/quran/juz-N.json): angka = satu juz, [a,b] = juz a sampai b
const SURAH_JUZ = [1,[1,3],[3,4],[4,6],[6,7],[7,8],[8,9],[9,10],[10,11],11,[11,12],[12,13],13,13,14,14,15,[15,16],16,16,17,17,18,18,[18,19],19,[19,20],20,[20,21],21,21,21,[21,22],22,22,[22,23],23,23,[23,24],24,[24,25],25,25,25,25,26,26,26,26,26,[26,27],27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
const juzSurah = (s) => { const x = SURAH_JUZ[s - 1]; return Array.isArray(x) ? [...Array(x[1] - x[0] + 1)].map((_, i) => x[0] + i) : [x]; };
MODE.fokus = { n: "Latihan Surah", s: "Soal dari satu surah", ik: "quran", k: 2 };
const petaP = () => (P.data && P.data.peta) || { ps: {}, ul: [], ulTotal: 0, zy: {}, zt: 0, zl: null, tz: 3 };
const ziyadahHariIni = () => +(petaP().zy || {})[P.data.hariIni] || 0;

// ── Target Hari Ini (di tab Harian) ──
function kartuTarget() {
  const pt = petaP(), harian = (P.data.harianSelesai || []).length > 0, ul = pt.ul.length, zy = ziyadahHariIni(), tz = pt.tz || 3;
  const butir = [
    [harian, "Tantangan Harian", harian ? "Selesai" : "Belum", D.bintang, 3, "aturanMulai(+lsP.get('ps:juz', 30))"],
    [!ul, "Ulang Ayat", ul ? `${ul} ayat menunggu` : pt.ulTotal ? "Tuntas hari ini" : "Tidak ada", D.ulang, 1, ul ? "mulaiUlang()" : ""],
    [zy >= tz, "Ziyadah", `${zy}/${tz} ayat baru`, D.quran, 4, "pilihBagian('ziyadah')"],
  ];
  const n = butir.filter((b) => b[0]).length, persen = Math.round((n / 3) * 100);
  return `<div class="kartu kaca masuk target-hari" style="animation-delay:.06s"><div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
      <div style="width:58px;height:58px;border-radius:50%;flex:0 0 58px;background:conic-gradient(var(--c4b) 0 ${persen}%,rgba(0,0,0,.08) ${persen}% 100%);display:flex;align-items:center;justify-content:center"><div style="width:44px;height:44px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--tx)">${n}/3</div></div>
      <div style="flex:1"><b style="font-size:14.5px;color:var(--tx)">Target Hari Ini</b><p style="margin:2px 0 0;font-size:11.5px;color:#5a5474">${n === 3 ? "MasyaAllah, semua target hari ini tercapai." : "Orang tua bisa melihat capaian ini di Portal Wali."}</p></div>
      <button class="pegas" onclick="bukaPeta()" style="border:0;border-radius:14px;padding:8px 10px;background:linear-gradient(150deg,var(--c2a),var(--c2b));color:#fff;font-size:11.5px;font-weight:800">${svgP(D.grafik, 14)} Peta</button></div>
    ${butir.map(([ok, j, k, ik, w, aksi]) => `<button class="pegas" ${aksi ? `onclick="${aksi}"` : "disabled"} style="width:100%;display:flex;gap:10px;align-items:center;border:0;background:${ok ? "linear-gradient(100deg,rgba(34,197,94,.12),rgba(255,255,255,.6))" : "rgba(255,255,255,.75)"};border-radius:16px;padding:9px 10px;margin-top:7px;text-align:left">${icP(ik, w, 34, 12, 16)}<span style="flex:1"><b style="display:block;font-size:13px;color:var(--tx)">${j}</b><small style="color:#5a5474">${k}</small></span><span style="width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;${ok ? "background:#22c55e;color:#fff" : "background:rgba(0,0,0,.06);color:#94a3b8"}">${ok ? "✓" : "›"}</span></button>`).join("")}</div>`;
}

// ── Ulang Ayat ──
function mulaiUlang() {
  const ul = petaP().ul; if (!ul.length) return toastP("Tidak ada ayat yang perlu diulang hari ini");
  G.mode = "ulang"; G.fokus = 0; aturanMulai(ul[0][1]);
}
async function siapkanUlang() {
  const ul = petaP().ul.slice(0, 10), rnd = Math.random;
  await Promise.all([...new Set(ul.map((u) => u[1]))].map((j) => muatJuz(j)));
  const soal = [];
  ul.forEach(([no, j]) => {
    const a = G.juzData[j], i = a.findIndex((x) => x[0] === no); if (i < 0) return;
    const bisaSambung = i > 0 && a[i - 1][1] === a[i][1];
    const x = (bisaSambung && rnd() < 0.5 ? PEMBUAT.sambung(rnd, a, i - 1) : null) || PEMBUAT.lengkapi(rnd, a, i) || (bisaSambung ? PEMBUAT.sambung(rnd, a, i - 1) : null);
    if (x && x.ref[0] === no) { x.juz = j; x.info += ` · Juz ${j}`; soal.push(x); }
  });
  G.juz = ul[0] ? ul[0][1] : G.juz;
  return soal;
}

// ── Latihan Surah (dari Peta Hafalan) ──
async function latihSurah(s) {
  const jz = juzSurah(s); G.fokus = s; G.mode = "fokus"; tutupLembar();
  aturanMulai(jz[0]);
}

// ── Peta Hafalan ──
async function bukaPeta() {
  if (!G.surah) try { G.surah = await (await fetch("assets/quran/surah.json")).json(); } catch (e) {}
  const pt = petaP(), daftar = Object.entries(pt.ps || {}).map(([s, v]) => ({ s: +s, b: v[0], n: v[1], p: Math.round((v[0] / v[1]) * 100) })).sort((a, b) => a.s - b.s);
  const lemah = daftar.filter((x) => x.n >= 3).sort((a, b) => a.p - b.p || b.n - a.n).slice(0, 5);
  const warna = (p) => (p >= 85 ? ["#22c55e", "#15803d"] : p >= 60 ? ["#fbbf24", "#d97706"] : ["#fb7185", "#e11d48"]);
  const juzList = [...Array(30)].map((_, i) => 30 - i).map((j) => { const di = daftar.filter((x) => juzSurah(x.s).includes(j)), n = di.reduce((t, x) => t + x.n, 0), b = di.reduce((t, x) => t + x.b, 0); return { j, n, p: n ? Math.round((b / n) * 100) : null }; });
  kerangkaGame("Peta Hafalan", "KEKUATAN HAFALAN PER JUZ & SURAH", `
    <div class="kartu kaca masuk" style="text-align:center"><div class="ringkas-ujian"><div><b>${daftar.length}</b><small>Surah Terlatih</small></div><div><b>${pt.ulTotal || 0}</b><small>Ayat Diulang</small></div><div><b>${pt.zt || 0}</b><small>Ayat Ziyadah</small></div></div>
      <p style="margin:10px 0 0;font-size:11.5px;color:#5a5474;text-align:center">Hijau ≥ 85% benar, kuning 60–84%, merah di bawah 60%. Dihitung dari semua soal murojaah sejak fitur ini aktif.</p></div>
    ${lemah.length ? `<div class="kartu kaca masuk" style="animation-delay:.05s"><p class="judul-bag" style="margin:0 0 8px">Perlu Diperkuat</p>${lemah.map((x) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.05)"><span class="ic" style="width:40px;height:40px;border-radius:14px;flex:0 0 40px;background:linear-gradient(150deg,${warna(x.p).join(",")});font-size:12px;font-weight:800">${x.p}%</span><span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;color:var(--tx)">${escP(namaSurah(x.s))} <span class="quran" style="font-size:15px;opacity:.7">${escP(namaSurahAr(x.s))}</span></b><small style="color:#5a5474">${x.b} benar dari ${x.n} soal · Juz ${juzSurah(x.s).join("–")}</small></span><button class="pegas" onclick="latihSurah(${x.s})" style="border:0;border-radius:12px;padding:8px 10px;font-size:12px;font-weight:800;color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))">Latih</button></div>`).join("")}</div>` : ""}
    <div class="kartu kaca masuk" style="animation-delay:.1s"><p class="judul-bag" style="margin:0 0 8px">Per Juz</p><div class="peta-juz">${juzList.map((x) => `<span title="Juz ${x.j}" style="${x.p == null ? "background:rgba(0,0,0,.05);color:#94a3b8" : `background:linear-gradient(150deg,${warna(x.p).join(",")});color:#fff`}"><b>${x.j}</b><small>${x.p == null ? "–" : x.p + "%"}</small></span>`).join("")}</div></div>
    <div class="kartu kaca masuk" style="animation-delay:.15s"><p class="judul-bag" style="margin:0 0 8px">Per Surah</p>${daftar.length ? `<div class="peta-surah">${daftar.map((x) => `<button class="pegas" onclick="latihSurah(${x.s})" style="background:linear-gradient(150deg,${warna(x.p).join(",")})"><b>${escP(namaSurah(x.s))}</b><small>${x.p}% · ${x.n} soal</small></button>`).join("")}</div>` : `<p style="margin:0;color:#5a5474;font-size:13px">Belum ada data. Mainkan murojaah dulu, peta akan terisi otomatis.</p>`}</div>
    <button class="tombol garis lebar masuk" onclick="bukaMurojaah()">Kembali ke Murojaah</button>`, "bukaMurojaah()");
}

// ════════════ ZIYADAH (hafalan baru) ════════════
const ZY = { s: lsP.get("ps:zyS", 78), a1: lsP.get("ps:zyA1", 1), a2: lsP.get("ps:zyA2", 3), ulang: lsP.get("ps:zyUlang", 3), ks: undefined };
const TAHAP = [["Dengarkan & Baca", "Dengarkan berulang sambil membaca teksnya."], ["Tutup Sebagian", "Separuh kata ditutup. Ketuk kata yang lupa untuk membukanya."], ["Huruf Awal", "Hanya huruf awal tiap kata. Coba baca lengkap dari hafalan."], ["Tanpa Teks", "Baca dari hafalan. Ketuk kotak bila perlu mengintip."]];
function halamanZiyadah(tabB) {
  G.mode = "ziyadah";
  if (!G.surah) { fetch("assets/quran/surah.json").then((r) => r.json()).then((x) => { G.surah = x; if (G.bagian === "ziyadah") bukaMurojaah(); }); }
  if (ZY.ks === undefined) { ZY.ks = null; api("hafalan").then((d) => { ZY.ks = d && d.siap && d.ada ? d.data : false; if (G.bagian === "ziyadah" && $p("zy-ks")) $p("zy-ks").outerHTML = htmlKs(); }).catch(() => { ZY.ks = false; }); }
  const pt = petaP(), zy = ziyadahHariIni(), tz = pt.tz || 3, jmlAyat = G.surah && G.surah[ZY.s] ? G.surah[ZY.s][2] : 286;
  ZY.a1 = Math.min(ZY.a1, jmlAyat); ZY.a2 = Math.min(Math.max(ZY.a2, ZY.a1), jmlAyat, ZY.a1 + 19);
  const opsiAyat = (dari, sampai, pilih) => [...Array(Math.max(0, sampai - dari + 1))].map((_, i) => `<option value="${dari + i}" ${dari + i === pilih ? "selected" : ""}>${dari + i}</option>`).join("");
  const lanjut = pt.zl ? `<button class="tombol2-p pegas" onclick="ZY.s=${pt.zl.s};ZY.a1=${pt.zl.a2 + 1};ZY.a2=${pt.zl.a2 + Math.max(1, tz)};simpanZy();bukaMurojaah()">${svgP(D.kanan || D.putar, 14)} Lanjut dari terakhir: ${escP(namaSurahP(pt.zl.s))} ayat ${pt.zl.a2 + 1}</button>` : "";
  kerangkaGame("Murojaah", "30 JUZ · ZIYADAH (HAFALAN BARU)", `<div class="kartu kaca masuk" style="padding:6px;display:flex;gap:4px">${tabBagian(tabB)}</div>
    <div class="kartu kaca masuk" style="animation-delay:.04s"><div style="display:flex;gap:12px;align-items:center">${icP(D.quran, 4, 46, 16, 22)}<div style="flex:1"><b style="font-size:14px;color:var(--tx)">Hafalan Baru Hari Ini</b><p style="margin:2px 0 0;font-size:12px;color:#5a5474">${zy} dari ${tz} ayat · total ${pt.zt || 0} ayat</p></div></div>
      <div class="bar" style="background:rgba(0,0,0,.07);height:10px;margin:10px 0 8px"><i style="width:${Math.min(100, Math.round((zy / tz) * 100))}%;background:linear-gradient(90deg,var(--c4a),var(--c4b))"></i></div>
      <p class="judul-bag" style="margin:6px 0 6px">Target Ayat per Hari</p><div class="pil-ujian">${[1, 2, 3, 5, 7, 10].map((x) => `<button class="pegas ${x === tz ? "on" : ""}" onclick="aturTargetZy(${x})"><b>${x}</b><small>Ayat</small></button>`).join("")}</div></div>
    ${htmlKs()}
    <div class="kartu kaca masuk" style="animation-delay:.08s"><p class="judul-bag" style="margin:0 0 8px">Ayat yang Akan Dihafal</p>
      <label class="lbl" style="margin:0">Surah<select class="isian" onchange="ZY.s=+this.value;ZY.a1=1;ZY.a2=3;simpanZy();bukaMurojaah()">${[...Array(114)].map((_, i) => `<option value="${114 - i}" ${ZY.s === 114 - i ? "selected" : ""}>${114 - i}. ${escP(namaSurahP(114 - i))}</option>`).join("")}</select></label>
      <div class="grid2" style="margin-top:8px"><label class="lbl" style="margin:0">Dari Ayat<select class="isian" onchange="ZY.a1=+this.value;ZY.a2=Math.max(ZY.a2,ZY.a1);simpanZy();bukaMurojaah()">${opsiAyat(1, jmlAyat, ZY.a1)}</select></label>
      <label class="lbl" style="margin:0">Sampai Ayat<select class="isian" onchange="ZY.a2=+this.value;simpanZy();bukaMurojaah()">${opsiAyat(ZY.a1, Math.min(jmlAyat, ZY.a1 + 19), ZY.a2)}</select></label></div>
      <label class="lbl" style="margin:8px 0 0">Dengar Tiap Ayat<select class="isian" onchange="ZY.ulang=+this.value;simpanZy()">${[1, 3, 5, 7].map((n) => `<option value="${n}" ${ZY.ulang === n ? "selected" : ""}>${n} kali</option>`).join("")}</select></label>
      ${lanjut}</div>
    <div class="kartu kaca masuk" style="animation-delay:.12s"><p class="judul-bag" style="margin:0 0 8px">Cara Menghafal</p>${TAHAP.map(([j, k], i) => `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${icP(D.quran, (i % 4) + 1, 32, 11, 15)}<div><b style="font-size:13px;color:var(--tx)">${i + 1}. ${j}</b><small style="display:block;color:#5a5474">${k}</small></div></div>`).join("")}<div style="display:flex;gap:10px;align-items:center">${icP(D.piala, 3, 32, 11, 15)}<div><b style="font-size:13px;color:var(--tx)">5. Rangkai</b><small style="display:block;color:#5a5474">Sambung semua ayat tanpa teks dari awal sampai akhir.</small></div></div></div>
    <button class="tombol lebar masuk" onclick="mulaiZiyadah()">${svgP(D.quran, 18)} Mulai Menghafal ${escP(namaSurahP(ZY.s))} ${ZY.a1}${ZY.a2 > ZY.a1 ? "–" + ZY.a2 : ""}</button>
    <p style="text-align:center;font-size:11.5px;color:#5a5474;margin:8px 0 0">Ziyadah adalah latihan, boleh sambil melihat mushaf. Setorkan hafalan ke ustadz seperti biasa.</p>`);
}
const namaSurahP = (no) => (G.surah && G.surah[no] ? G.surah[no][1] : "Surah " + no);
function simpanZy() { lsP.set("ps:zyS", ZY.s); lsP.set("ps:zyA1", ZY.a1); lsP.set("ps:zyA2", ZY.a2); lsP.set("ps:zyUlang", ZY.ulang); }
function htmlKs() {
  const k = ZY.ks; if (!k || !k.terakhir) return `<div id="zy-ks"></div>`;
  return `<div id="zy-ks" class="kartu kaca masuk" style="display:flex;gap:10px;align-items:center;animation-delay:.06s">${icP(D.ceklis, 2, 38, 13, 17)}<div style="flex:1"><small style="color:#5a5474;font-weight:800">SETORAN TERAKHIR KE USTADZ</small><b style="display:block;font-size:13.5px;color:var(--tx)">${escP(k.terakhir)}${k.ayat ? " ayat " + escP(k.ayat) : ""}</b>${k.tglSetor ? `<small style="color:#5a5474">${tglIndo(String(k.tglSetor).slice(0, 10))}</small>` : ""}</div></div>`;
}
async function aturTargetZy(n) {
  getar(10);
  try { const d = await kirim("targetZiyadah", { tz: n }); if (d.peta) P.data.peta = d.peta; } catch (e) { return toastP(e.message); }
  bukaMurojaah();
}
async function mulaiZiyadah() {
  kerangkaGame("Ziyadah", "MENYIAPKAN AYAT", `<div class="kartu kaca" style="text-align:center;padding:40px 14px"><span class="ic ic4 denyut" style="width:64px;height:64px;border-radius:22px">${svgP(D.quran, 28)}</span><p style="color:#5a5474;font-weight:700">Menyiapkan ayat…</p></div>`, "bukaMurojaah()");
  try { await Promise.all(juzSurah(ZY.s).map((j) => muatJuz(j))); } catch (e) { toastP("Gagal memuat teks Al-Qur'an. Periksa internet."); return bukaMurojaah(); }
  const sudah = new Set(), ayat = [];
  juzSurah(ZY.s).forEach((j) => G.juzData[j].forEach((x) => { if (x[1] === ZY.s && x[2] >= ZY.a1 && x[2] <= ZY.a2 && !sudah.has(x[0])) { sudah.add(x[0]); ayat.push(x); } }));
  if (!ayat.length) { toastP("Ayat tidak ditemukan"); return bukaMurojaah(); }
  Object.assign(ZY, { ayat: ayat.sort((a, b) => a[0] - b[0]), i: 0, tahap: 0, rangkai: false, buka: {} });
  gambarZiyadah(true);
}
function teksTahap(t, tahap, kunci) {
  return kata(t).map((w, n) => {
    const id = kunci + "-" + n, tutup = !ZY.buka[id] && (tahap === 3 || (tahap === 1 && n % 2 === 1) || tahap === 2);
    if (!tutup) return `<span class="zw">${escP(w)}</span>`;
    if (tahap === 2) { const h = polos(w)[0] || ""; return `<span class="zw zw-awal" onclick="ZY.buka['${id}']=1;this.textContent=this.dataset.w;this.className='zw zw-buka'" data-w="${escP(w)}">${escP(h.slice(0, 1))}ـ</span>`; }
    return `<span class="zw zw-tutup" onclick="ZY.buka['${id}']=1;this.className='zw zw-buka'">${escP(w)}</span>`;
  }).join(" ");
}
function gambarZiyadah(putarOtomatis) {
  hentikanAudio();
  if (ZY.rangkai) return gambarRangkai();
  const x = ZY.ayat[ZY.i], [jt, kt] = TAHAP[ZY.tahap], n = ZY.ayat.length;
  kerangkaGame(`${namaSurahP(x[1])} : ${x[2]}`, `ZIYADAH · AYAT ${ZY.i + 1} DARI ${n}`, `<div class="kartu kaca masuk">
      <div style="display:flex;gap:4px;margin-bottom:12px">${TAHAP.map((_, t) => `<i style="flex:1;height:6px;border-radius:6px;background:${t < ZY.tahap ? "var(--c4b)" : t === ZY.tahap ? "var(--c1b)" : "rgba(0,0,0,.08)"}"></i>`).join("")}</div>
      <div style="display:flex;gap:10px;align-items:center"><span class="chip" style="background:linear-gradient(150deg,var(--c1a),var(--c1b))">Tahap ${ZY.tahap + 1}/4</span><b style="color:var(--tx);font-size:14px">${jt}</b></div>
      <p style="margin:6px 0 0;font-size:12px;color:#5a5474">${kt}</p></div>
    <div class="kartu kaca masuk zy-teks"><p class="quran" style="margin:0;font-size:27px;line-height:2.25;text-align:right">${teksTahap(x[3], ZY.tahap, x[0])} <span class="no-ayat">﴿${ANGKA_AR(x[2])}﴾</span></p></div>
    <div class="kartu kaca masuk" style="display:flex;gap:10px;align-items:center"><button class="ic ic1 pegas" id="zy-putar" style="width:54px;height:54px;border-radius:18px;border:0" aria-label="Putar ayat" onclick="putarZy(${x[0]}, ${ZY.tahap === 0 ? ZY.ulang : 1})">${svgP(D.putar, 22)}</button><div style="flex:1"><b style="font-size:13px;color:var(--tx)">${ZY.tahap === 0 ? `Dengar ${ZY.ulang} kali` : "Cocokkan dengan bacaan qari"}</b><small id="zy-status" style="display:block;color:#5a5474">${QARI[G.qari] || ""}</small></div></div>
    <div class="grid2">${ZY.tahap > 0 ? `<button class="tombol garis" onclick="ZY.tahap--;ZY.buka={};gambarZiyadah()">Tahap Sebelumnya</button>` : `<button class="tombol garis" onclick="${ZY.i > 0 ? "ZY.i--;ZY.tahap=0;ZY.buka={};gambarZiyadah(true)" : "bukaMurojaah()"}">${ZY.i > 0 ? "Ayat Sebelumnya" : "Kembali"}</button>`}
      ${ZY.tahap < 3 ? `<button class="tombol" onclick="ZY.tahap++;ZY.buka={};gambarZiyadah()">Tahap Berikutnya</button>` : `<button class="tombol" onclick="ayatZyBerikut()">${ZY.i + 1 < n ? "Sudah Hafal, Lanjut" : "Sudah Hafal, Rangkai"}</button>`}</div>`, "hentikanAudio();bukaMurojaah()");
  if (putarOtomatis) setTimeout(() => putarZy(x[0], ZY.ulang), 400);
}
function ayatZyBerikut() { getar(15); if (ZY.i + 1 < ZY.ayat.length) { ZY.i++; ZY.tahap = 0; ZY.buka = {}; gambarZiyadah(true); } else { ZY.rangkai = true; ZY.buka = {}; gambarZiyadah(); } }
// putar ayat berulang (atau beberapa ayat berurutan untuk Rangkai)
function putarZy(no, kali, daftar) {
  hentikanAudio(); const antre = daftar ? daftar.slice() : Array(kali).fill(no); let ke = 0;
  const st = () => $p("zy-status"), jalan = () => {
    if (!antre.length) { if (st()) st().textContent = "Selesai diputar"; return; }
    const n = antre.shift(); ke++; if (st()) st().textContent = daftar ? `Ayat ${ke} dari ${daftar.length}` : `Putaran ${ke} dari ${kali}`;
    G.audio = new Audio(audioUrl(n)); G.audio.onended = () => setTimeout(jalan, daftar ? 250 : 700);
    G.audio.play().catch(() => { if (st()) st().textContent = "Ketuk tombol putar untuk mendengar"; });
  };
  jalan();
}
function gambarRangkai() {
  const n = ZY.ayat.length, x0 = ZY.ayat[0];
  kerangkaGame(`Rangkai ${namaSurahP(x0[1])}`, `ZIYADAH · AYAT ${ZY.a1}${n > 1 ? "–" + ZY.ayat[n - 1][2] : ""}`, `<div class="kartu kaca masuk"><b style="color:var(--tx);font-size:14px">Baca semua ayat dari hafalan</b><p style="margin:4px 0 0;font-size:12px;color:#5a5474">Ketuk kotak untuk mengintip kata yang lupa. Putar qari untuk mencocokkan.</p></div>
    <div class="kartu kaca masuk zy-teks"><p class="quran" style="margin:0;font-size:25px;line-height:2.3;text-align:right">${ZY.ayat.map((x) => `${teksTahap(x[3], 3, x[0])} <span class="no-ayat">﴿${ANGKA_AR(x[2])}﴾</span>`).join(" ")}</p></div>
    <div class="kartu kaca masuk" style="display:flex;gap:10px;align-items:center"><button class="ic ic1 pegas" style="width:54px;height:54px;border-radius:18px;border:0" aria-label="Putar semua ayat" onclick="putarZy(0, 1, ZY.ayat.map((x) => x[0]))">${svgP(D.putar, 22)}</button><div style="flex:1"><b style="font-size:13px;color:var(--tx)">Putar semua ayat</b><small id="zy-status" style="display:block;color:#5a5474">${QARI[G.qari] || ""}</small></div></div>
    <div class="grid2"><button class="tombol garis" onclick="ZY.rangkai=false;ZY.i=0;ZY.tahap=0;ZY.buka={};gambarZiyadah(true)">Ulangi dari Awal</button><button class="tombol" onclick="selesaiZiyadah()">Alhamdulillah, Selesai</button></div>`, "hentikanAudio();bukaMurojaah()");
}
async function selesaiZiyadah() {
  hentikanAudio(); const n = ZY.ayat.length, s = ZY.ayat[0][1], a1 = ZY.ayat[0][2], a2 = ZY.ayat[n - 1][2];
  let galat = "";
  try { const d = await kirim("ziyadah", { s, a1, a2 }); if (d.peta) P.data.peta = d.peta; } catch (e) { galat = e.message; }
  const zy = ziyadahHariIni(), tz = petaP().tz || 3;
  ZY.a1 = a2 + 1; ZY.a2 = a2 + Math.max(1, Math.min(tz, 10)); simpanZy();
  kerangkaGame("Ziyadah Selesai", `${namaSurahP(s).toUpperCase()} ${a1}${a2 > a1 ? "–" + a2 : ""}`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px">${icP(D.piala, 3, 72, 24, 32)}
      <h3 style="margin:14px 0 4px;color:var(--tx)">Barakallahu fiik</h3><p style="margin:0;color:#5a5474;font-size:13px">${n} ayat baru dari ${escP(namaSurahP(s))} sudah kamu hafalkan hari ini.</p>
      ${galat ? `<p style="color:#e11d48;font-size:12px">Belum tercatat: ${escP(galat)}</p>` : `<p style="margin:10px 0 0;font-weight:800;color:${zy >= tz ? "#16a34a" : "var(--c1b)"}">${zy >= tz ? "Target ziyadah hari ini tercapai" : `Hari ini ${zy} dari ${tz} ayat`}</p>`}
      <p style="margin:10px 0 0;font-size:12px;color:#5a5474">Jangan lupa setorkan ke ustadz dan ulangi besok sebelum menambah ayat baru.</p></div>
    <div class="grid2"><button class="tombol garis" onclick="MS.s=${s};MS.a1=${a1};MS.a2=${a2};simpanMs();bukaMusabaqah()">${svgP(D.mik, 16)} Rekam untuk Ustadz</button><button class="tombol" onclick="bukaMurojaah()">Kembali ke Murojaah</button></div>`);
  if (!galat) { konfeti(110); bunyi(true); }
}

// ════════════ MODE MUSABAQAH: rekam bacaan hafalan → dinilai ustadz (Arsip PKBM, server functions/_musabaqah.js) ════════════
const MS = { s: lsP.get("ps:msS", 78), a1: lsP.get("ps:msA1", 1), a2: lsP.get("ps:msA2", 5), rek: null, potong: [], blob: null, mime: "", mulai: 0, t: null, d: 0, data: null };
const RUBRIK = [["h", "Kelancaran Hafalan", 50], ["tj", "Tajwid", 25], ["fs", "Fashahah (Makhraj)", 15], ["ad", "Adab & Suara", 10]];
async function bukaMusabaqah() {
  hentikanRekam(true);
  if (!G.surah) try { G.surah = await (await fetch("assets/quran/surah.json")).json(); } catch (e) {}
  kerangkaGame("Musabaqah", "REKAM HAFALAN · DINILAI USTADZ", `<div class="kartu kaca" style="text-align:center;padding:30px;color:#5a5474">Memuat…</div>`, "hentikanRekam(true);keluarGame()");
  try { MS.data = await api("rekaman"); } catch (e) { MS.data = { daftar: [], sisa: 0, galat: e.message }; }
  gambarMusabaqah();
}
function gambarMusabaqah() {
  const jml = G.surah && G.surah[MS.s] ? G.surah[MS.s][2] : 286, d = MS.data || { daftar: [], sisa: 0 };
  MS.a1 = Math.min(MS.a1, jml); MS.a2 = Math.min(Math.max(MS.a2, MS.a1), jml, MS.a1 + 29);
  const opsi = (dari, sampai, pilih) => [...Array(Math.max(0, sampai - dari + 1))].map((_, i) => `<option value="${dari + i}" ${dari + i === pilih ? "selected" : ""}>${dari + i}</option>`).join("");
  const riwayat = d.daftar.length ? d.daftar.map((x) => `<div class="kaca" style="border-radius:16px;padding:10px 12px;margin-bottom:8px"><div style="display:flex;gap:10px;align-items:center"><span class="ic" style="width:42px;height:42px;border-radius:14px;flex:0 0 42px;font-weight:800;font-size:13px;background:${x.n ? "linear-gradient(150deg,#4ade80,#16a34a)" : "linear-gradient(150deg,#cbd5e1,#64748b)"}">${x.n ? x.n.tot : "…"}</span><div style="flex:1;min-width:0"><b style="display:block;font-size:13px;color:var(--tx)">${escP(namaSurahP(x.s))} ${x.a1}${x.a2 > x.a1 ? "–" + x.a2 : ""}</b><small style="color:#5a5474">${tglIndo(x.tgl)}${x.d ? " · " + Math.floor(x.d / 60) + ":" + String(x.d % 60).padStart(2, "0") : ""} · ${x.n ? "Dinilai " + escP(x.n.oleh || "ustadz") : "Menunggu penilaian ustadz"}</small></div></div>
      ${x.n ? `<div class="rubrik-mini">${RUBRIK.map(([k, n, m]) => `<span><b>${x.n[k] ?? "-"}/${m}</b><small>${n}</small></span>`).join("")}</div>${x.n.c ? `<p style="margin:6px 0 0;font-size:12.5px;color:var(--tx)"><b>Catatan ustadz:</b> ${escP(x.n.c)}</p>` : ""}` : ""}</div>`).join("") : `<p style="margin:0;color:#5a5474;font-size:13px">Belum ada rekaman.</p>`;
  kerangkaGame("Musabaqah", "REKAM HAFALAN · DINILAI USTADZ", `<div class="kartu kaca masuk"><div style="display:flex;gap:12px;align-items:center">${icP(D.mik, 2, 46, 16, 22)}<div style="flex:1"><b style="font-size:14px;color:var(--tx)">Setor Lewat Rekaman</b><p style="margin:2px 0 0;font-size:12px;color:#5a5474">Baca dari hafalan tanpa melihat mushaf. Ustadz menilai Kelancaran Hafalan (50), Tajwid (25), Fashahah (15), Adab & Suara (10).</p></div></div>
      <p style="margin:8px 0 0;font-size:12px;font-weight:800;color:${d.sisa ? "var(--c2b)" : "#e11d48"}">Sisa kesempatan hari ini: ${d.sisa} dari 3</p>${d.galat ? `<p style="color:#e11d48;font-size:12px">${escP(d.galat)}</p>` : ""}</div>
    <div class="kartu kaca masuk" style="animation-delay:.05s"><p class="judul-bag" style="margin:0 0 8px">Ayat yang Dibaca</p>
      <label class="lbl" style="margin:0">Surah<select class="isian" onchange="MS.s=+this.value;MS.a1=1;MS.a2=5;simpanMs();gambarMusabaqah()">${[...Array(114)].map((_, i) => `<option value="${114 - i}" ${MS.s === 114 - i ? "selected" : ""}>${114 - i}. ${escP(namaSurahP(114 - i))}</option>`).join("")}</select></label>
      <div class="grid2" style="margin-top:8px"><label class="lbl" style="margin:0">Dari Ayat<select class="isian" onchange="MS.a1=+this.value;MS.a2=Math.max(MS.a2,MS.a1);simpanMs();gambarMusabaqah()">${opsi(1, jml, MS.a1)}</select></label><label class="lbl" style="margin:0">Sampai Ayat<select class="isian" onchange="MS.a2=+this.value;simpanMs();gambarMusabaqah()">${opsi(MS.a1, Math.min(jml, MS.a1 + 29), MS.a2)}</select></label></div></div>
    <div class="kartu kaca masuk" id="ms-rekam" style="animation-delay:.1s;text-align:center">${htmlRekam()}</div>
    <p class="judul-bag">Riwayat & Nilai</p>${riwayat}
    <button class="tombol garis lebar" onclick="hentikanRekam(true);keluarGame()">Kembali</button>`, "hentikanRekam(true);keluarGame()");
  isiAwalMs();
}
async function isiAwalMs() { try { for (const j of juzSurah(MS.s)) { await muatJuz(j); const x = G.juzData[j].find((r) => r[1] === MS.s && r[2] === MS.a1); if (x) { const el = $p("ms-awal"); if (el) el.textContent = potong(x[3], 3); return; } } } catch (e) {} }
function simpanMs() { lsP.set("ps:msS", MS.s); lsP.set("ps:msA1", MS.a1); lsP.set("ps:msA2", MS.a2); }
const _jam = (d) => Math.floor(d / 60) + ":" + String(d % 60).padStart(2, "0");
function htmlRekam() {
  if (MS.rek) return `<span class="ic ic2 denyut" style="width:84px;height:84px;border-radius:50%">${svgP(D.mik, 36)}</span><p style="color:var(--tx);font-weight:800;margin:12px 0 2px">Sedang merekam… <span id="ms-waktu">${_jam(MS.d)}</span></p><small style="color:#5a5474">Maksimal 5 menit. Bacalah dengan tartil.</small><button class="tombol lebar" style="margin-top:12px" onclick="hentikanRekam()">Selesai Membaca</button>`;
  if (MS.blob) return `<p style="margin:0 0 8px;font-weight:800;color:var(--tx)">Dengarkan dulu rekamanmu (${_jam(MS.d)})</p><audio controls src="${URL.createObjectURL(MS.blob)}" style="width:100%"></audio><div class="grid2" style="margin-top:10px"><button class="tombol garis" onclick="MS.blob=null;$p('ms-rekam').innerHTML=htmlRekam()">Rekam Ulang</button><button class="tombol" id="ms-kirim" onclick="kirimRekamanMs()">Kirim ke Ustadz</button></div>`;
  return `<button class="ic ic2 pegas" style="width:84px;height:84px;border-radius:50%;border:0" aria-label="Mulai merekam" onclick="mulaiRekam()">${svgP(D.mik, 36)}</button><p style="color:var(--tx);font-weight:800;margin:12px 0 2px">Tekan untuk mulai merekam</p><small style="color:#5a5474">Awal bacaan: <span class="quran" style="font-size:17px" id="ms-awal">…</span></small>`;
}
async function mulaiRekam() {
  if (!(MS.data && MS.data.sisa)) return toastP("Kesempatan rekaman hari ini sudah habis");
  if (!navigator.mediaDevices || !window.MediaRecorder) return toastP("HP ini belum bisa merekam. Pakai Google Chrome terbaru.");
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { return toastP("Izinkan mikrofon dulu"); }
  const tipe = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const r = new MediaRecorder(st, tipe ? { mimeType: tipe, audioBitsPerSecond: 32000 } : {});
  Object.assign(MS, { rek: r, potong: [], blob: null, mime: r.mimeType || tipe || "audio/webm", mulai: Date.now(), d: 0 });
  r.ondataavailable = (e) => { if (e.data && e.data.size) MS.potong.push(e.data); };
  r.onstop = () => { st.getTracks().forEach((t) => t.stop()); if (MS.batal) { MS.batal = false; return; } MS.blob = new Blob(MS.potong, { type: MS.mime }); const el = $p("ms-rekam"); if (el) el.innerHTML = htmlRekam(); };
  r.start(1000); getar(20);
  MS.t = setInterval(() => { MS.d = Math.round((Date.now() - MS.mulai) / 1000); const w = $p("ms-waktu"); if (w) w.textContent = _jam(MS.d); if (MS.d >= 300) hentikanRekam(); }, 500);
  $p("ms-rekam").innerHTML = htmlRekam();
}
function hentikanRekam(batal) {
  clearInterval(MS.t); const r = MS.rek; MS.rek = null;
  if (r && r.state !== "inactive") { MS.batal = !!batal; try { r.stop(); } catch (e) {} }
  if (batal) MS.blob = null;
}
async function kirimRekamanMs() {
  if (!MS.blob) return; if (MS.d < 3) return toastP("Rekaman terlalu pendek");
  const b = $p("ms-kirim"); if (b) { b.disabled = true; b.textContent = "Mengirim…"; }
  try {
    const data = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1]); f.onerror = rej; f.readAsDataURL(MS.blob); });
    const h = await kirim("rekaman", { s: MS.s, a1: MS.a1, a2: MS.a2, d: MS.d, mime: MS.mime, data });
    toastP(h.uji ? h.pesan : "Rekaman terkirim. Tunggu penilaian ustadz ya."); MS.blob = null; konfeti(70);
    bukaMusabaqah();
  } catch (e) { toastP(e.message); if (b) { b.disabled = false; b.textContent = "Kirim ke Ustadz"; } }
}

// ════════════ METODE MENGHAFAL & MUROJAAH (panduan singkat, tiap metode tersambung ke fitur yang bisa langsung dicoba) ════════════
const METODE = {
  hafal: [
    ["Talaqqi", "Belajar langsung dari guru: guru membaca, santri menirukan, lalu guru membetulkan bacaan. Cara paling utama untuk menjaga tajwid dan makhraj.", "Setorkan hafalan ke ustadz halaqah setiap hari.", ""],
    ["Sima'i (Mendengar)", "Mendengarkan bacaan qari berulang-ulang sampai melekat, lalu menirukan. Cocok bagi yang mudah mengingat lewat suara.", "Ziyadah tahap 1: dengar 3 sampai 7 kali per ayat.", "pilihBagian('ziyadah')"],
    ["Wahdah (Satu per Satu)", "Menghafal satu ayat sampai benar-benar lancar sebelum pindah ke ayat berikutnya, misalnya diulang 10 sampai 20 kali.", "Ziyadah: tahap Tutup Sebagian, Huruf Awal, lalu Tanpa Teks.", "pilihBagian('ziyadah')"],
    ["Kitabah (Menulis)", "Menulis ayat yang akan dihafal di buku, membacanya berulang, lalu menulis lagi dari hafalan untuk menguji.", "Siapkan buku khusus hafalan, cocokkan tulisanmu dengan mushaf.", ""],
    ["Jama' (Merangkai)", "Setelah beberapa ayat hafal satu per satu, semuanya disambung dibaca utuh dari awal sampai akhir.", "Ziyadah tahap Rangkai.", "pilihBagian('ziyadah')"],
    ["Satu Mushaf yang Sama", "Menghafal memakai satu cetakan mushaf (misalnya mushaf pojok 15 baris) supaya letak ayat di halaman ikut terekam di ingatan.", "Pakai mushaf yang sama setiap hari.", ""],
  ],
  murojaah: [
    ["Sabaq, Sabqi, Manzil", "Tiap hari ada tiga bagian: Sabaq = hafalan baru hari ini, Sabqi = hafalan beberapa hari terakhir, Manzil = hafalan lama yang diulang bergiliran.", "Ziyadah untuk Sabaq, Ulang Ayat untuk Sabqi, Tantangan Harian untuk Manzil.", "pilihBagian('harian')"],
    ["Ulang Berjarak (1, 3, 7 hari)", "Hafalan yang mulai lupa diulang lagi besok, 3 hari kemudian, lalu 7 hari kemudian, sehingga pindah ke ingatan jangka panjang.", "Ulang Ayat otomatis menjadwalkan ayat yang pernah salah.", "mulaiUlang()"],
    ["Tasmi' Berpasangan", "Dua santri saling menyimak: satu membaca dari hafalan, yang lain memegang mushaf dan membetulkan kesalahan.", "Duel Murojaah dengan teman, lalu saling simak.", "bukaDuel()"],
    ["Murojaah dalam Sholat", "Membaca hafalan saat sholat sunnah dan qiyamul lail, sehingga hafalan dipakai dan teruji tanpa melihat mushaf.", "Catat di Mutaba'ah: Qiyamul Lail dan Murojaah Hafalan.", "bukaMutabaah()"],
    ["Putaran Pekanan", "Bagi seluruh hafalan menjadi 7 bagian; setiap hari mengulang satu bagian sehingga semua hafalan terulang dalam sepekan.", "Ujian Hafalan gabungan juz untuk mengukur putaranmu.", "pilihBagian('ujian')"],
    ["Rekam dan Dengarkan", "Merekam bacaan sendiri lalu mendengarkannya untuk menemukan kesalahan, kemudian disetorkan agar dinilai.", "Musabaqah: rekam hafalan, dinilai ustadz.", "bukaMusabaqah()"],
  ],
};
function bukaMetode(k) {
  k = k || "hafal";
  const tab = (x, n) => `<button class="pegas" onclick="bukaMetode('${x}')" style="flex:1;border:0;border-radius:14px;padding:10px;font-size:13px;font-weight:800;${k === x ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 8px 14px -8px var(--c1b)" : "background:transparent;color:var(--tx)"}">${n}</button>`;
  kerangkaGame("Metode Hafalan", "CARA MENGHAFAL & MUROJAAH", `<div class="kartu kaca masuk" style="padding:6px;display:flex;gap:4px">${tab("hafal", "Menghafal")}${tab("murojaah", "Murojaah")}</div>
    ${METODE[k].map(([j, isi, coba, aksi], i) => `<div class="kartu kaca masuk" style="animation-delay:${i * 0.04}s"><div style="display:flex;gap:12px;align-items:flex-start">${icP(k === "hafal" ? D.quran : D.ulang, (i % 4) + 1, 40, 14, 18)}<div style="flex:1;min-width:0"><b style="font-size:14px;color:var(--tx)">${i + 1}. ${j}</b><p style="margin:4px 0 0;font-size:12.5px;color:#475569;line-height:1.55">${isi}</p>
      <div style="margin-top:8px;border-radius:12px;padding:8px 10px;background:linear-gradient(150deg,#fff,var(--g3));font-size:12px;color:var(--tx)"><b>Terapkan:</b> ${coba}</div>${aksi && !(typeof isGuru === "function" && isGuru() && /bukaDuel|bukaMusabaqah/.test(aksi)) ? `<button class="tombol2-p pegas" style="margin-top:8px" onclick="${aksi}">Coba Sekarang ›</button>` : ""}</div></div></div>`).join("")}
    <div class="kartu kaca masuk"><p style="margin:0;font-size:12.5px;color:#475569;line-height:1.6"><b>Kunci semua metode:</b> niat ikhlas karena Allah, sedikit tetapi rutin setiap hari, mengulang lebih banyak daripada menambah, dan selalu disetorkan kepada ustadz.</p></div>
    <button class="tombol garis lebar" onclick="keluarGame()">Kembali</button>`);
}
