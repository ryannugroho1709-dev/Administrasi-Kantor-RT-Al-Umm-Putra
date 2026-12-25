// ============================================================
//  PORTAL SANTRI — Hafalan Saya · Nilai · Materi · Doa Al-Qur'an · Sima'an Mandiri (dulu Setor Suara) · Duel · Olimpiade
//  Server: functions/_portal-fitur.js (lewat /api/portal). Doa: assets/quran/doa.json (teks Utsmani + terjemah Kemenag).
// ============================================================
const kosongP = (ik, judul, ket) => `<div style="text-align:center;padding:18px 0">${icP(ik, 1, 56, 19, 25)}<p style="color:var(--tx);font-weight:800;margin:12px 0 4px">${judul}</p><p style="color:#5a5474;font-size:13px;margin:0">${ket}</p></div>`;
const muatLembar = (judul) => lembar(judul, `<p style="text-align:center;color:#5a5474">Memuat…</p>`);

// ════════════ HAFALAN SAYA (dari aplikasi tahfizh) ════════════
async function bukaHafalan() {
  muatLembar("Hafalan Saya");
  try {
    const d = await api("hafalan");
    if (!d.siap || !d.ada) return isiLembar(kosongP(D.quran, d.siap ? "Belum Ditemukan" : "Segera Tersambung", escP(d.ket || "")));
    const h = d.data, total = +h.totalJuz || 0, target = +h.targetJuz || (d.manual && !h.prog ? 30 : 0), persen = target ? Math.min(100, Math.round((total / target) * 100)) : 0;
    const maks = Math.max(1, ...d.bulanan.map((x) => +x.jumlah_halaman || 0));
    isiLembar(`<div class="kaca" style="border-radius:20px;padding:14px;display:flex;gap:14px;align-items:center"><div style="width:84px;height:84px;border-radius:50%;background:conic-gradient(var(--c4b) 0 ${persen}%,rgba(0,0,0,.08) ${persen}% 100%);display:flex;align-items:center;justify-content:center;flex:0 0 84px"><div style="width:66px;height:66px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:20px;color:var(--tx);line-height:1">${h.juz != null ? h.juz : total}</b><small style="font-size:10px;color:#5a5474">juz</small></div></div>
      <div><b style="color:var(--tx);font-size:15px">${h.prog ? escP(h.prog) : h.juz != null ? `Hafalan ${h.juz} Juz${h.hal ? ` ${h.hal} Halaman` : ""}` : `Hafalan ${total} Juz`}</b>${target ? `<small style="display:block;color:#5a5474">Target ${target} juz · ${persen}%</small>` : ""}${h.halaqah ? `<small style="display:block;color:#5a5474">Halaqah ${escP(h.halaqah)}</small>` : ""}${h.halBulanIni ? `<small style="display:block;color:var(--c2b);font-weight:800">${h.halBulanIni} halaman bulan ini</small>` : ""}</div></div>
      ${h.terakhir ? `<div class="kaca" style="border-radius:18px;padding:12px;margin-top:10px"><small style="color:#5a5474;font-weight:800">HAFALAN TERAKHIR</small><b style="display:block;color:var(--tx)">${escP(h.terakhir)}${h.ayat ? ` ayat ${escP(h.ayat)}` : ""}</b>${h.tglSetor ? `<small style="color:#5a5474">Setoran ${tglIndo(String(h.tglSetor).slice(0, 10))}</small>` : ""}</div>` : ""}
      ${d.bulanan.length ? `<p class="judul-bag" style="margin:14px 0 6px">Halaman per Bulan</p><div class="kaca" style="border-radius:18px;padding:12px;display:flex;align-items:flex-end;gap:8px;height:130px">${d.bulanan.slice().reverse().map((x) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><small style="font-size:10px;font-weight:800;color:var(--tx)">${+x.jumlah_halaman || 0}</small><i style="width:100%;border-radius:8px 8px 4px 4px;height:${Math.max(4, ((+x.jumlah_halaman || 0) / maks) * 80)}px;background:linear-gradient(180deg,var(--c1a),var(--c1b))"></i><small style="font-size:9.5px;color:#5a5474">${BULAN_P[+String(x.bulan_tahun).slice(5, 7) - 1]?.slice(0, 3) || ""}</small></div>`).join("")}</div>` : ""}
      ${d.setoran.length ? `<p class="judul-bag" style="margin:14px 0 6px">Setoran Terakhir</p>${d.setoran.map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center"><span class="chip" style="background:linear-gradient(150deg,${/ziyadah/i.test(x.jenis_setoran) ? "var(--c4a),var(--c4b)" : "var(--c1a),var(--c1b)"});flex:0 0 auto">${escP(x.jenis_setoran || "Setoran")}</span><div style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:12.5px">${x.surah_dari ? `${escP(G.surah ? namaSurah(x.surah_dari) : "Surah " + x.surah_dari)} ${x.ayat_dari || ""}${x.surah_sampai ? ` – ${x.surah_sampai !== x.surah_dari ? escP(G.surah ? namaSurah(x.surah_sampai) : "Surah " + x.surah_sampai) + " " : ""}${x.ayat_sampai || ""}` : ""}` : x.halaman ? "Halaman " + escP(x.halaman) : ""}</b><small style="color:#5a5474">${tglIndo(String(x.tanggal).slice(0, 10))}${x.juz ? " · Juz " + x.juz : ""}</small></div></div>`).join("")}` : ""}
      <p style="font-size:11px;color:#5a5474;text-align:center;margin:10px 0 0">${d.manual ? `Data dari ustadzah pembimbing${h.tglData ? ", diperbarui " + new Date(h.tglData).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : ""}.` : "Data dari aplikasi tahfizh, diperbarui berkala."}</p>`);
    if (!G.surah) try { G.surah = await (await fetch("assets/quran/surah.json")).json(); } catch (e) {}
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}

// ════════════ NILAI (hanya yang diterbitkan admin) ════════════
async function bukaNilai() {
  muatLembar("Nilai Saya");
  try {
    const d = await api("nilai");
    if (!d.terbit) return isiLembar(kosongP(D.grafik, "Nilai Belum Diterbitkan", "Nilai akan tampil di sini setelah dibagikan oleh sekolah."));
    if (!d.nilai.length) return isiLembar(kosongP(D.grafik, "Nilai Belum Ada", `Nilaimu untuk ${escP(d.sem.replace("|", " · "))} belum tersedia. Tanyakan ke wali kelas.`));
    const rata = Math.round((d.nilai.reduce((a, x) => a + (+x[1] || 0), 0) / d.nilai.length) * 10) / 10;
    isiLembar(`<div class="kaca" style="border-radius:18px;padding:12px;text-align:center;margin-bottom:10px"><small style="color:#5a5474;font-weight:800">${escP(d.sem.replace("|", " · SEMESTER ").toUpperCase())}</small><b style="display:block;font-size:30px;color:var(--c2b)">${String(rata).replace(".", ",")}</b><small style="color:#5a5474">Rata-rata ${d.nilai.length} mapel</small></div>
      ${d.nilai.map(([m, v], i) => `<div class="kaca masuk" style="border-radius:14px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center;animation-delay:${i * 0.03}s"><div style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px">${escP(m)}</b><span class="bar" style="display:block;background:rgba(0,0,0,.07);height:6px;margin-top:5px"><i style="width:${Math.min(100, +v)}%;background:linear-gradient(90deg,var(--c1a),var(--c1b))"></i></span></div><b style="font-size:17px;color:var(--tx);min-width:44px;text-align:right">${String(v).replace(".", ",")}</b></div>`).join("")}
      <p style="font-size:11px;color:#5a5474;text-align:center;margin:8px 0 0">Sama dengan nilai rapor resmi. Diterbitkan ${new Date(d.t).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}.</p>`);
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}

// ════════════ MATERI (dari jurnal guru) ════════════
async function bukaMateri() {
  muatLembar("Materi Pelajaran");
  try {
    const d = await api("materi");
    if (!d.materi.length) return isiLembar(kosongP(D.topi, "Belum Ada Materi", "Materi dari jurnal guru 3 pekan terakhir akan tampil di sini."));
    const per = {}; d.materi.forEach((x) => (per[x.tgl] = per[x.tgl] || []).push(x));
    isiLembar(`<p style="margin:0 0 10px;color:#5a5474;font-size:13px">${escP(d.kelas)} · dari jurnal guru 3 pekan terakhir. Pakai untuk mengulang pelajaran.</p>
      ${Object.entries(per).map(([t, xs]) => `<p class="judul-bag" style="margin:10px 0 6px">${tglIndo(t, true)}</p>${xs.map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:6px;border-left:4px solid var(--c1a)"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.mapel)}</b><small style="color:#3f3a55">${escP(x.materi)}</small></div>`).join("")}`).join("")}`);
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}

// ════════════ DOA DARI AL-QUR'AN ════════════
let _doa;
async function bukaDoa() {
  muatLembar("Doa dari Al-Qur'an");
  try {
    _doa = _doa || (await (await fetch("assets/quran/doa.json")).json());
    isiLembar(`<p style="margin:0 0 10px;color:#5a5474;font-size:13px">Doa-doa yang Allah ajarkan dalam Al-Qur'an. Ketuk tombol putar untuk mendengar bacaannya, lalu hafalkan.</p>
      ${_doa.map((x, i) => `<div class="kaca masuk" style="border-radius:18px;padding:12px;margin-bottom:10px;animation-delay:${Math.min(i, 6) * 0.04}s"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="color:var(--tx);font-size:13.5px">${i + 1}. ${escP(x.judul)}</b><button class="ic ic1 pegas" style="width:36px;height:36px;border-radius:12px;border:0;flex:0 0 36px" aria-label="Putar" onclick="putarDoa(${i}, this)">${svgP(D.putar, 15)}</button></div>
        ${x.ayat.map((a) => `<p class="quran" style="margin:8px 0 4px;font-size:22px;text-align:right;line-height:2.1">${escP(a.ar)}</p><p style="margin:0 0 4px;font-size:12px;color:#3f3a55">${escP(a.id)}</p>`).join("")}<small style="color:var(--c2b);font-weight:800">QS. ${escP(G.surah ? namaSurah(x.ayat[0].s) : "Surah " + x.ayat[0].s)} : ${x.ayat.map((a) => a.a).join(", ")}</small></div>`).join("")}
      <p style="font-size:11px;color:#5a5474;text-align:center">Terjemah: Kementerian Agama RI. Adab harian menyusul dari ustadz.</p>`);
    if (!G.surah) { G.surah = await (await fetch("assets/quran/surah.json")).json(); bukaDoa(); }
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}
function putarDoa(i, el) { const ay = _doa[i].ayat; let k = 0; const main = () => { if (k >= ay.length) return; putar(ay[k].no, el); G.audio.onended = () => { k++; main(); }; }; main(); }

// ════════════ SETOR SUARA (disimak pengenal suara browser) ════════════
//  Mode "setor" (teks tersembunyi, kemajuan per ayat) dan "tarteel" (halaman Mushaf Madinah gelap, kata muncul saat dibaca benar).
//  Penyimak dua tahap: kata tidak cocok pertama kali → "kurang jelas, ulangi" (tanpa hukuman); tidak cocok lagi di kata yang sama → salah + alarm.
//  Batuk/suara lain yang tidak mirip kata ayat diabaikan. Kata yang terlewat/salah TIDAK dibuka selama membaca (tidak membocorkan ayat).
const ST = { juz: 30, s: 78, a1: 1, a2: 5, mode: "setor", rek: null, finalLama: "", fin: "", sem: "", E: [], st: [], salah: [], bantu: [], pos: 0, alarmN: 0, raguN: 0, t0: 0, rekam: null, selesai: true, pg: 0 };
const normAr = (t) => String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\u0621-\u064A\s]/g, " ").split(/\s+/).filter(Boolean);
function _lev(a, b) { if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return m || n; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const _mirip = (a, b) => (a && b ? 1 - _lev(a, b) / Math.max(a.length, b.length) : 0);
const _rangka = (x) => x.replace(/[اويء]/g, "");
// cocok: persis / kerangka huruf sama (beda ejaan mushaf: الصلوة–الصلاة, alif kecil) / kata ≥5 huruf beda 1, ≥8 huruf beda 2
const _cocok = (h, e, ketat) => { if (!h || !e) return false; if (h === e || (_rangka(h) === _rangka(e) && _rangka(e).length >= 2)) return true; if (ketat) return false; const d = _lev(h, e), L = Math.max(h.length, e.length); return L >= 5 && d <= (L >= 8 ? 2 : 1); };
const _namaS = (no) => (G.surah && G.surah[no] ? G.surah[no][1] : "Surah " + no);
const _rentangSetor = () => `${_namaS(ST.s)} ayat ${ST.a1} sampai ${ST.a2}`;
async function _ayatSurah(s) {
  if (!G.surah) G.surah = await (await fetch("assets/quran/surah.json")).json();
  const [j1, j2] = (G.surah[s] && G.surah[s][3]) || [ST.juz, ST.juz], out = [];
  for (let j = j1; j <= j2; j++) (await muatJuz(j)).forEach((r) => r[1] === s && out.push(r));
  return out.sort((a, b) => a[2] - b[2]);
}
async function bukaSetor() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR && !(navigator.mediaDevices && window.AudioContext || window.webkitAudioContext)) return lembar("Sima'an Mandiri", kosongP(D.mik, "Belum Didukung di HP Ini", "Pakai Google Chrome agar suaramu bisa disimak sistem."));
  hentikanSetor(true); muatLembar("Sima'an Mandiri");
  let surahJuz, ayatS;
  try {
    const a = await muatJuz(ST.juz); surahJuz = [...new Set(a.map((r) => r[1]))];
    if (!surahJuz.includes(ST.s)) { ST.s = surahJuz[0]; const pertama = a.find((r) => r[1] === ST.s); ST.a1 = pertama[2]; ST.a2 = ST.a1 + 4; }
    ayatS = await _ayatSurah(ST.s);
  } catch (e) { return isiLembar(`<p>Gagal memuat teks Al-Qur'an.</p>`); }
  const n = ayatS.length; ST.a1 = Math.min(Math.max(1, ST.a1), n); ST.a2 = Math.min(Math.max(ST.a1, ST.a2), n);
  const pilih = ayatS.filter((r) => r[2] >= ST.a1 && r[2] <= ST.a2), hal = [...new Set(pilih.map((r) => r[4]))], penuh = ST.a1 === 1 && ST.a2 === n;
  const opsiAyat = (dari, sel) => ayatS.filter((r) => r[2] >= dari).map((r) => `<option value="${r[2]}" ${sel === r[2] ? "selected" : ""}>Ayat ${r[2]}</option>`).join("");
  isiLembar(`<div class="setor-mode">${[["setor", "Hafalan", "Teks tersembunyi, dinilai di akhir"], ["tarteel", "Tarteel", "Halaman mushaf, kata muncul saat dibaca benar"]].map(([k, j, s]) => `<button class="${ST.mode === k ? "on" : ""}" onclick="ST.mode='${k}';bukaSetor()"><b>${j}</b><small>${s}</small></button>`).join("")}</div>
    <div class="grid2"><label class="lbl" style="margin:0">Pilih Juz<select class="isian" onchange="ST.juz=+this.value;ST.s=0;bukaSetor()">${[...Array(30)].map((_, i) => `<option value="${30 - i}" ${ST.juz === 30 - i ? "selected" : ""}>Juz ${30 - i}</option>`).join("")}</select></label>
    <label class="lbl" style="margin:0">Pilih Surah<select class="isian" onchange="ST.s=+this.value;ST.a1=1;ST.a2=5;bukaSetor()">${surahJuz.map((s) => `<option value="${s}" ${ST.s === s ? "selected" : ""}>${s}. ${escP(_namaS(s))}</option>`).join("")}</select></label></div>
    <div class="grid2" style="margin-top:10px"><label class="lbl" style="margin:0">Dari Ayat<select class="isian" onchange="ST.a1=+this.value;if(ST.a2<ST.a1)ST.a2=ST.a1;bukaSetor()">${opsiAyat(1, ST.a1)}</select></label>
    <label class="lbl" style="margin:0">Sampai Ayat<select class="isian" onchange="ST.a2=+this.value;bukaSetor()">${opsiAyat(ST.a1, ST.a2)}</select></label></div>
    <button class="setor-penuh ${penuh ? "on" : ""}" onclick="ST.a1=1;ST.a2=${n};bukaSetor()">${penuh ? "✓ " : ""}1 Surah Penuh (${n} ayat)</button>
    <div class="setor-rentang"><small>YANG AKAN DIBACA</small><b>${escP(_rentangSetor())}</b><span>${pilih.length} ayat · ${hal.length > 1 ? `halaman ${hal[0]} sampai ${hal[hal.length - 1]}` : `halaman ${hal[0]}`}</span></div>
    <div class="kaca" style="border-radius:16px;padding:10px 12px;margin:10px 0"><small style="color:#5a5474;font-weight:800">AWAL BACAAN</small><p class="quran" style="margin:4px 0 0;font-size:20px;text-align:right">${escP(potong(pilih[0][3], 4))}</p></div>
    <p style="margin:0 0 10px;color:#5a5474;font-size:12.5px;line-height:1.6">${ST.mode === "tarteel" ? "Halaman mushaf menjadi gelap dan ayat tersembunyi. Kata yang dibaca benar akan muncul, halaman pindah sendiri. Bila kurang jelas kamu diminta mengulang; bila salah terdengar bunyi peringatan dan kata itu ditandai merah setelah dibetulkan. Ketuk kotak kata bila lupa (tampil sebentar, dicatat sebagai bantuan)." : "Teks ayat disembunyikan. Di layar terlihat sudah sampai ayat ke berapa. Penilaian muncul setelah selesai."} Bacalah jelas dan tartil. Penilaian sistem bisa keliru, tidak menggantikan setoran ke ustadz.</p>
    <div id="setor-isi"><button class="tombol lebar" onclick="mulaiSetor()">${svgP(D.simak, 18)} Mulai Membaca</button></div>`);
  ST._ayatS = ayatS;
}
function _siapkanKata() {
  ST.ayat = ST._ayatS.filter((r) => r[2] >= ST.a1 && r[2] <= ST.a2); ST.E = []; ST.tampil = [];
  ST.ayat.forEach((ay, ai) => ay[3].split(/\s+/).forEach((w) => { const n = normAr(w).join(""); if (!n) { if (ST.tampil.length) ST.tampil[ST.tampil.length - 1].w += " " + w; return; } ST.tampil.push({ w, ai, k: ST.E.length, pg: ay[4] }); ST.E.push(n); }));
  ST.st = ST.E.map(() => 0); ST.salah = ST.E.map(() => false); ST.bantu = ST.E.map(() => false); ST.pos = 0; ST.alarmN = 0; ST.raguN = 0; ST.pg = 0;
}
// penjajaran bacaan → status kata: 0 belum, 1 benar, 2 benar setelah salah, 3 terlewat. nFinal = jumlah kata yang sudah pasti (bukan sementara).
function _jajarkan(H, nFinal) {
  const E = ST.E, st = E.map(() => 0), salah = E.map(() => false), gagal = {}; let pos = 0, nSalah = 0, nRagu = 0;
  for (let j = 0; j < H.length && pos < E.length; j++) {
    const h = H[j], gab = H[j + 1] ? h + H[j + 1] : null, pasti = j < nFinal; let k = -1, pakaiGab = false;
    for (let d = 0; d <= 3 && pos + d < E.length; d++) {
      const e = E[pos + d], ketat = d > 0; // melompati kata hanya bila kata berikutnya terdengar persis
      if (_cocok(h, e, ketat)) { k = d; break; }
      if (gab && _cocok(gab, e, ketat)) { k = d; pakaiGab = true; break; }
    }
    // satu kata terdengar = dua kata ayat yang disambung (mis. لايذوقون)
    if (k < 0 && E[pos + 1] && _cocok(h, E[pos] + E[pos + 1])) { st[pos] = salah[pos] ? 2 : 1; st[pos + 1] = 1; pos += 2; continue; }
    // melompati ayat: dua kata berturut-turut persis sama dengan kata di depan (maks 40 kata)
    if (k < 0 && H[j + 1]) for (let d = 4; d <= 40 && pos + d + 1 < E.length; d++) if (_cocok(h, E[pos + d], true) && _cocok(H[j + 1], E[pos + d + 1], true)) { k = d; break; }
    if (k >= 0) { for (let i = pos; i < pos + k; i++) st[i] = 3; st[pos + k] = salah[pos + k] ? 2 : 1; pos += k + 1; if (pakaiGab) j++; continue; }
    if (!pasti || h.length < 2) continue; // kata sementara tidak pernah dianggap salah
    if (Math.max(_mirip(h, E[pos]), E[pos + 1] ? _mirip(h, E[pos + 1]) : 0) < 0.34) continue; // batuk / suara lain
    gagal[pos] = (gagal[pos] || 0) + 1;
    if (gagal[pos] === 1) nRagu++; else if (!salah[pos]) { salah[pos] = true; nSalah++; }
  }
  return { st, salah, pos, nSalah, nRagu };
}
async function _mulaiRekamDiam(aliran) {
  if ((!aliran && lsP.get("setor:tr", 0)) || !navigator.mediaDevices || !window.MediaRecorder) return;
  try {
    const stream = aliran || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const tipe = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
    const mr = new MediaRecorder(stream, tipe ? { mimeType: tipe, audioBitsPerSecond: 24000 } : undefined), ch = [];
    mr.ondataavailable = (e) => e.data && e.data.size && ch.push(e.data); mr.start(1000);
    ST.rekam = { mr, ch, stream, tipe: mr.mimeType || tipe || "audio/webm" };
    // pengukur kekerasan suara (hanya saat memakai penyimak Chrome): untuk mengetahui santri sedang membaca tetapi penyimak tidak menangkap apa pun
    if (!aliran) try { const ac = ST._ukurAC || new (window.AudioContext || window.webkitAudioContext)(); ST._ukurAC = null; try { ac.resume(); } catch (e) {} const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); ST.rekam.ukur = { ac, an, buf: new Float32Array(an.fftSize), dasar: 0.01 }; } catch (e) {}
  } catch (e) { ST.rekam = null; }
}
function _hentikanRekamDiam(buang) {
  const r = ST.rekam; if (!r) return Promise.resolve(null); ST.rekam = null;
  if (r.ukur) try { r.ukur.ac.close(); } catch (e) {}
  return new Promise((ok) => { const akhir = () => { r.stream.getTracks().forEach((t) => t.stop()); ok(buang || !r.ch.length ? null : new Blob(r.ch, { type: r.tipe })); }; if (r.mr.state === "inactive") return akhir(); r.mr.onstop = akhir; try { r.mr.stop(); } catch (e) { akhir(); } });
}
async function mulaiSetor() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  _siapkanKata(); ST.finalLama = ""; ST.fin = ""; ST.sem = ""; ST.selesai = false; ST.t0 = Date.now(); ST.dengar = 0; ST.galat = ""; ST.kode = ""; ST.mikOn = false; ST.ulang = 0; ST.tRekam = 0; ST.gagalBeruntun = 0; ST.tAwalRek = 0; ST._menutup = false; ST.mesin = "chrome";
  // musik/murojaah portal dijeda dulu agar penyimak hanya mendengar suara santri
  try { if (typeof NS !== "undefined" && NS.a && !NS.a.paused) { NS.a.pause(); if (typeof nsSegarkan === "function") nsSegarkan(); } } catch (e) {}
  try { document.querySelectorAll("audio,video").forEach((a) => { if (!a.paused) a.pause(); }); } catch (e) {}
  ST.suaraTanpaHasil = 0;
  if (SR && !(+lsP.get("setor:alumm", 0) > Date.now())) {
    try { if (!lsP.get("setor:tr", 0)) { ST._ukurAC = new (window.AudioContext || window.webkitAudioContext)(); ST._ukurAC.resume(); } } catch (e) { ST._ukurAC = null; }
    await _mulaiRekamDiam(); if (ST.rekam) ST.tRekam = Date.now();
  }
  const jalankan = () => {
    if (ST.selesai) return;
    const r = new SR(); ST.rek = r; ST.tAwalRek = Date.now(); ST.adaHasil = false; r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onaudiostart = () => { ST.mikOn = true; _statusSetor(); };
    r.onresult = (e) => {
      if (ST.rek !== r) return;
      const pertama = !ST.dengar; ST.dengar = Date.now(); ST.suaraTanpaHasil = 0; ST.galat = ""; ST.kode = ""; ST.adaHasil = true; ST.gagalBeruntun = 0; let f = "", s = "";
      const pasti = [];
      for (let i = 0; i < e.results.length; i++) { const tx = String(e.results[i][0].transcript || "").trim(); if (!tx) continue;
        if (!e.results[i].isFinal) { s += tx + " "; continue; }
        const akhir = pasti[pasti.length - 1]; if (akhir && tx.startsWith(akhir)) pasti[pasti.length - 1] = tx; else if (!akhir || !akhir.endsWith(tx)) pasti.push(tx); }
      f = pasti.join(" ") + " "; if (f.trim() && s.trim().startsWith(f.trim())) s = s.trim().slice(f.trim().length);
      ST.fin = f; ST.sem = s; _perbaruiSetor();
    };
    r.onerror = (e) => {
      if (ST.rek !== r) return; ST.kode = e.error || "";
      if (e.error === "audio-capture" && ST.rekam) { lsP.set("setor:tr", 1); ST.tRekam = 0; _hentikanRekamDiam(true); return; } // HP tidak bisa dua pemakai mikrofon → perekam mengalah
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { hentikanSetor(true); return _setorTakBisa(e.error); }
      if (e.error === "network") ST.galat = "Penyimak butuh internet. Periksa sinyal atau kuota, sistem mencoba lagi…";
      else if (e.error === "language-not-supported") ST.galat = "Bahasa Arab belum didukung penyimak di peramban ini. Pakai Google Chrome versi terbaru.";
      else if (e.error === "audio-capture") ST.galat = "Mikrofon tidak memberi suara. Tutup aplikasi lain yang memakai mikrofon, atau pilih mikrofon yang benar.";
      _statusSetor();
    };
    // setiap kali penyimak berhenti sendiri, dibuat penyimak BARU (memakai ulang yang lama sering membuatnya diam)
    r.onend = () => { if (ST.rek !== r) return; _simpanSesi(); ST.mikOn = false; if (ST.selesai) return;
      const gagal = ST.kode === "network"; // sesi pendek tanpa hasil (santri sedang jeda) bukan kegagalan
      ST.gagalBeruntun = gagal ? ST.gagalBeruntun + 1 : 0;
      if (ST.gagalBeruntun >= 2) return _gantiKeAlumm();
      const jeda = gagal ? Math.min(20000, 1500 * 2 ** (ST.gagalBeruntun - 1)) : 300;
      if (gagal && ST.kode === "network") { ST.galat = `Penyimak suara Google belum tersambung. Mencoba lagi dalam ${Math.round(jeda / 1000)} detik…`; _statusSetor(); }
      clearTimeout(ST._ulangT); ST._ulangT = setTimeout(jalankan, jeda); };
    try { r.start(); } catch (e) { ST.galat = "Mikrofon tidak bisa dibuka. Tutup aplikasi lain yang memakai mikrofon lalu coba lagi."; _statusSetor(); }
  };
  ST._jalankan = jalankan; ST.tMulai = Date.now();
  clearInterval(ST._jaga); ST._jaga = setInterval(_jagaPenyimak, 1000);
  _gambarSetorLangsung();
  // penyimak bawaan Chrome tidak ada, atau baru saja gagal tersambung di HP ini → langsung Penyimak Al Umm
  if (!SR || +lsP.get("setor:alumm", 0) > Date.now()) return _alummMulai();
  jalankan();
}
// penjaga penyimak:
// • perekam diam sudah menyala tetapi sejak itu penyimak tidak menangkap kata lagi → HP ini tidak bisa memakai mikrofon berdua: perekam dilepas & diingat
// • mikrofon belum tersambung lama → penyimak dibuat ulang
function _jagaPenyimak() {
  if (ST.selesai) return clearInterval(ST._jaga);
  if (ST.mesin === "alumm") return _statusSetor();
  const kini = Date.now(), sepi = (kini - (ST.dengar || ST.tMulai)) / 1000;
  const u = ST.rekam && ST.rekam.ukur;
  if (u && ST.rek) {
    u.an.getFloatTimeDomainData(u.buf); let j = 0; for (let i = 0; i < u.buf.length; i++) j += u.buf[i] * u.buf[i];
    const rms = Math.sqrt(j / u.buf.length), keras = rms > Math.max(0.015, u.dasar * 3);
    if (!keras) u.dasar = u.dasar * 0.9 + rms * 0.1;
    // hitung hanya bila sejak hasil terakhir sudah >2 detik (hasil Chrome memang datang sedikit terlambat)
    if (keras && kini - (ST.dengar || 0) > 2000) ST.suaraTanpaHasil++;
    if (ST.suaraTanpaHasil >= 4) { // penyimak tuli karena mikrofon dipakai perekam → perekam dilepas & diingat untuk HP ini, penyimak disambung ulang
      ST.suaraTanpaHasil = 0; lsP.set("setor:tr", 1); ST.tRekam = 0;
      _simpanSesi(); const r = ST.rek; ST.rek = null; try { r.abort(); } catch (e) {}
      _hentikanRekamDiam(true).then(() => { if (!ST.selesai && ST.mesin !== "alumm") { clearTimeout(ST._ulangT); ST._ulangT = setTimeout(ST._jalankan, 400); } });
    }
  }
  _statusSetor(sepi);
}
// kata yang sudah tertangkap di sesi penyimak yang sedang berjalan dipindahkan ke catatan tetap sebelum sesi itu dihentikan paksa
function _simpanSesi() { const t = (ST.fin + " " + ST.sem).trim(); if (t) ST.finalLama += t + " "; ST.fin = ""; ST.sem = ""; }
function _statusSetor(sepi) {
  const el = $p("setor-status"); if (!el) return;
  if (sepi == null) sepi = (Date.now() - (ST.dengar || ST.tMulai || Date.now())) / 1000;
  const teks = normAr(ST.finalLama + " " + ST.fin + " " + ST.sem).length ? (ST.finalLama + " " + ST.fin + " " + ST.sem).trim().split(/\s+/).slice(-5).join(" ") : "";
  const [kelas, pesan] = ST.galat ? ["galat", ST.galat] : !ST.dengar && sepi > 4 ? ["sepi", ST.mikOn ? "Mikrofon aktif, tapi belum ada bacaan yang tertangkap. Baca lebih keras dan dekatkan HP ke mulut." : "Menyambungkan mikrofon… Pastikan mikrofon diizinkan dan tidak dipakai aplikasi lain."] : ST.dengar && sepi > 12 ? ["sepi", "Lanjutkan bacaanmu, sistem masih mendengarkan."] : ["hidup", ST.dengar ? "Terdengar" : "Mendengarkan…"];
  if (ST.mesin === "alumm" && !ST.galat) {
    const k = ST.alLevel > 0 ? "hidup" : ST.alTunggu ? "hidup" : "diam";
    el.className = "setor-status " + (ST.mode === "tarteel" ? "" : "terang ") + k;
    el.innerHTML = `<span class="ss-gel"><i></i><i></i><i></i></span><span class="ss-teks"><span class="ss-mesin">Penyimak Al Umm</span> ${ST.alLevel > 0 ? "Mendengarkan bacaanmu…" : ST.alTunggu ? "Menyimak…" : ST.dengar ? "Lanjutkan bacaanmu" : "Silakan mulai membaca"}${teks ? ` <b class="quran">${escP(teks)}</b>` : ""}</span>`;
    return;
  }
  el.className = "setor-status " + (ST.mode === "tarteel" ? "" : "terang ") + kelas;
  el.innerHTML = `<span class="ss-gel"><i></i><i></i><i></i></span><span class="ss-teks">${escP(pesan)}${ST.kode && ST.kode !== "no-speech" && ST.kode !== "aborted" ? ` <small style="opacity:.6;font-weight:600">(kode: ${escP(ST.kode)})</small>` : ""}${kelas === "hidup" && teks ? ` <b class="quran">${escP(teks)}</b>` : ""}</span>`;
}
// ════════ PENYIMAK AL UMM ════════
// Mikrofon dibaca sendiri (Web Audio), dipotong di jeda napas, tiap potongan (WAV 16 kHz) disimak server
// (Workers AI Whisper / Gemini) → teks Arab masuk ke penilaian kata yang sama. Tidak bergantung layanan suara Chrome.
function _gantiKeAlumm() {
  _simpanSesi(); const r = ST.rek; ST.rek = null; try { r && r.abort(); } catch (e) {}
  lsP.set("setor:alumm", Date.now() + 3 * 3600e3); ST.galat = ""; ST.kode = ""; ST.gagalBeruntun = 0;
  _hentikanRekamDiam(true).then(() => { if (!ST.selesai) _alummMulai(); });
  toastP("Beralih ke Penyimak Al Umm");
}
async function _alummMulai() {
  ST.mesin = "alumm"; ST.alSeq = 0; ST.alLanjut = 0; ST.alHasil = {}; ST.alTunggu = 0; ST.alGagal = 0; ST.alLevel = 0;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { hentikanSetor(true); return _setorTakBisa(e && e.name === "NotAllowedError" ? "not-allowed" : "audio-capture"); }
  if (ST.selesai) { stream.getTracks().forEach((t) => t.stop()); return; }
  const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
  try { await ctx.resume(); } catch (e) {}
  const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), nol = ctx.createGain(); nol.gain.value = 0;
  const rasio = ctx.sampleRate / 16000, V = { seg: [], n: 0, ucap: false, sunyi: 0, dasar: 0.01 };
  proc.onaudioprocess = (e) => {
    if (ST.selesai || ST.mesin !== "alumm") return;
    const x = e.inputBuffer.getChannelData(0); let jum = 0; for (let i = 0; i < x.length; i++) jum += x[i] * x[i];
    const rms = Math.sqrt(jum / x.length), dtk = x.length / ctx.sampleRate;
    const ambang = Math.max(0.012, V.dasar * 2.6), bicara = rms > ambang;
    if (!bicara) V.dasar = V.dasar * 0.97 + rms * 0.03;
    ST.alLevel = bicara ? rms : 0;
    const m = Math.floor(x.length / rasio), y = new Float32Array(m); // turunkan ke 16 kHz
    for (let i = 0; i < m; i++) { const a = Math.floor(i * rasio), b = Math.min(x.length, Math.floor((i + 1) * rasio)); let s = 0; for (let k = a; k < b; k++) s += x[k]; y[i] = s / Math.max(1, b - a); }
    V.seg.push(y); V.n += m;
    if (bicara) { V.ucap = true; V.sunyi = 0; } else V.sunyi += dtk;
    const pjg = V.n / 16000;
    if (V.ucap && ((V.sunyi >= 0.45 && pjg >= 1.2) || pjg >= 6.5)) { _alummKirim(V.seg); V.seg = []; V.n = 0; V.ucap = false; V.sunyi = 0; }
    else if (!V.ucap && pjg > 1.5) { const sisa = V.seg.slice(-2); V.seg = sisa; V.n = sisa.reduce((t, z) => t + z.length, 0); } // sunyi: simpan sedikit awalan saja
  };
  src.connect(proc); proc.connect(nol); nol.connect(ctx.destination);
  ST.al = { stream, ctx, proc, src, V }; ST.mikOn = true; ST.tMulai = Date.now();
  if (!lsP.get("setor:trA", 0)) _mulaiRekamDiam(stream);
  _statusSetor();
}
function _alummWav(potong) {
  const n = potong.reduce((t, z) => t + z.length, 0), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const tulis = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  tulis(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); tulis(8, "WAVE"); tulis(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tulis(36, "data"); v.setUint32(40, n * 2, true);
  let o = 44; potong.forEach((z) => { for (let i = 0; i < z.length; i++, o += 2) { const s = Math.max(-1, Math.min(1, z[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); } });
  const u = new Uint8Array(buf); let bin = ""; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}
function _alummKirim(potong) {
  const seq = ST.alSeq++, a = _alummWav(potong); ST.alTunggu++; _statusSetor();
  const coba = (ke) => kirim("dengar", { a }).then((h) => { ST.alGagal = 0; if (ST.galat) { ST.galat = ""; } return h.teks || ""; })
    .catch((e) => { if (ke < 2) return new Promise((ok) => setTimeout(ok, 1200)).then(() => coba(ke + 1)); ST.alGagal++; ST.galat = ST.alGagal >= 3 ? "Penyimak Al Umm tidak bisa dihubungi: " + (e.message || "sambungan terputus") : ""; return ""; });
  coba(1).then((teks) => {
    ST.alTunggu--; ST.alHasil[seq] = teks;
    while (ST.alLanjut in ST.alHasil) { const t = ST.alHasil[ST.alLanjut]; delete ST.alHasil[ST.alLanjut]; ST.alLanjut++; if (t) { ST.finalLama += t + " "; ST.dengar = Date.now(); } }
    if (!ST.selesai) { _perbaruiSetor(); _statusSetor(); }
  });
}
async function _alummTuntas() {
  const al = ST.al; if (!al) return;
  if (al.V.ucap && al.V.n > 16000 * 0.4) { _alummKirim(al.V.seg); al.V.seg = []; al.V.n = 0; al.V.ucap = false; }
  const batas = Date.now() + 9000; while (ST.alTunggu > 0 && Date.now() < batas) await new Promise((ok) => setTimeout(ok, 200));
}
function _alummBerhenti() {
  const al = ST.al; if (!al) return; ST.al = null;
  try { al.proc.onaudioprocess = null; al.src.disconnect(); al.proc.disconnect(); } catch (e) {}
  try { al.ctx.close(); } catch (e) {}
  setTimeout(() => { try { al.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} }, 300); // beri waktu perekam diam menutup berkasnya
}
// penyimak gagal tersambung berkali-kali → berhenti mencoba (tidak membebani jaringan), beri pilihan coba lagi
function _setorPutus() {
  const sudah = ST.dengar; if (sudah) { selesaiSetor(); return toastP("Sambungan penyimak terputus, hasil dinilai sampai bacaan terakhir"); }
  hentikanSetor(true);
  const el = $p("setor-isi"); if (!el) return;
  el.innerHTML = `<div class="kaca setor-tolong"><b>Penyimak Suara Sedang Tidak Tersambung</b>
    <p>Layanan pengenal suara Google tidak bisa dihubungi dari jaringan ini. Biasanya pulih sendiri dalam beberapa menit. Coba juga pindah ke data seluler atau Wi-Fi lain, dan matikan VPN bila ada.</p>
    <button class="tombol lebar" onclick="bukaSetor()">Coba Lagi</button></div>`;
}
function _setorTakBisa(jenis) {
  const dalamApl = /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)|TikTok/i.test(navigator.userAgent);
  const el = $p("setor-isi"); if (!el) return toastP("Izinkan mikrofon dulu");
  el.innerHTML = `<div class="kaca setor-tolong"><b>${dalamApl ? "Buka Portal di Google Chrome" : "Mikrofon Belum Diizinkan"}</b>
    <p>${dalamApl ? "Portal sedang dibuka dari dalam aplikasi lain (WhatsApp/Instagram), yang tidak bisa memakai penyimak suara. Ketuk titik tiga di pojok kanan atas lalu pilih <b>Buka di Chrome</b>." : jenis === "service-not-allowed" ? "Penyimak suara Google di HP ini dimatikan. Pastikan aplikasi <b>Google</b> terpasang dan aktif, lalu coba lagi." : "Ketuk ikon gembok di sebelah alamat situs, pilih <b>Izin</b> lalu <b>Mikrofon</b>, ubah menjadi <b>Izinkan</b>, lalu muat ulang halaman."}</p>
    <button class="tombol lebar" onclick="bukaSetor()">Coba Lagi</button></div>`;
}
function _gambarSetorLangsung() {
  const el = $p("setor-isi"); if (!el) return;
  if (ST.mode === "tarteel") {
    $p("lembar").classList.add("setor-gelap");
    el.innerHTML = `<div class="mushaf" id="mushaf"></div>
      <div class="setor-status" id="setor-status"></div><div class="setor-bawah"><span class="tt-dot denyut"></span><small id="setor-info">Mendengarkan</small><button class="tombol" onclick="selesaiSetor()">Selesai</button></div><div class="setor-ragu" id="setor-ragu" hidden></div>`;
  } else {
    el.innerHTML = `<div class="setor-maju"><div class="setor-bar"><i id="setor-bar"></i></div><b id="setor-info">Mulai bacaan dari ${escP(_namaS(ST.s))} ayat ${ST.a1}</b></div>
      <div class="setor-status terang" id="setor-status"></div><div class="setor-ragu terang" id="setor-ragu" hidden></div>
      <div class="setor-ayat" id="setor-ayat"></div>
      <div style="text-align:center;margin:12px 0 4px"><span class="ic ic2 denyut" style="width:64px;height:64px;border-radius:50%">${svgP(D.mik, 28)}</span></div>
      <button class="tombol lebar" onclick="selesaiSetor()">Selesai Membaca</button>`;
    setTimeout(() => el.scrollIntoView({ block: "start", behavior: "smooth" }), 50);
  }
  _perbaruiSetor(); _statusSetor();
}
// 15 baris persis Mushaf Madinah 1421 H (data assets/quran/mushaf, lihat portal-murojaah3.js). Kata pelacak (tt-k) ditaruh di baris aslinya.
// Bila jumlah kata satu ayat tidak cocok dengan data baris → null (pakai tampilan paragraf lama).
function _htmlBaris15Setor(pg) {
  if (typeof MSH === "undefined") return null;
  const j = pg <= 21 ? 1 : pg >= 582 ? 30 : Math.floor((pg - 2) / 20) + 1;
  if (!MSH[j]) { muatHal(j).then(() => { if (ST.pg === pg) _gambarHalaman(pg); }).catch(() => {}); return null; }
  const L = MSH[j][pg]; if (!L) return null;
  const perNo = {}; ST.tampil.forEach((x) => { const no = ST.ayat[x.ai][0]; (perNo[no] = perNo[no] || []).push(x); });
  const huruf = (w) => !!normAr(w).join(""), jml = {};
  L.forEach((b) => Array.isArray(b) && b.forEach((sg) => sg[2] && sg[2].split(" ").forEach((w) => { if (huruf(w)) jml[sg[0]] = (jml[sg[0]] || 0) + 1; })));
  for (const no in perNo) if (jml[no] !== perNo[no].length) return null;
  const idx = {};
  return L.map((b) => {
    if (b && b.h) return `<div class="mh-baris mushaf-surah">سُورَةُ ${escP(G.surah && G.surah[b.h] ? G.surah[b.h][0] : "")}</div>`;
    if (b && b.b) return `<div class="mh-baris mushaf-basmalah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
    if (!Array.isArray(b)) return `<div class="mh-baris kosong"></div>`;
    return `<div class="mh-baris">${b.map(([no, ay, tx, akhir]) => {
      const kt = perNo[no], kata = tx ? tx.split(" ").map((w) => { if (!kt) return `<span class="tt-luar">${escP(w)}</span>`; if (!huruf(w)) return ""; const x = kt[(idx[no] = (idx[no] || 0) + 1) - 1]; return `<span class="tt-k" id="tk-${x.k}" onclick="intipKata(${x.k})">${escP(x.w)}</span>`; }).join("") : "";
      return kata + (akhir ? `<span class="tt-no${kt ? "" : " tt-luar"}">&#x06DD;${ANGKA_AR(ay)}</span>` : "");
    }).join("")}</div>`;
  }).join("");
}
// satu halaman Mushaf Madinah (hanya ayat dalam rentang yang dipilih)
function _gambarHalaman(pg) {
  const m = $p("mushaf"); if (!m) return; ST.pg = pg;
  const ays = ST.ayat.map((ay, ai) => [ay, ai]).filter(([ay]) => ay[4] === pg), juz = ays.length ? (ays[0][0][5] || ST.juz) : ST.juz;
  const b15 = _htmlBaris15Setor(pg);
  m.innerHTML = `<div class="mushaf-kepala"><span>${escP(_namaS(ST.s))}</span><span>Halaman ${pg}</span></div>${b15 ? `<div class="mushaf-isi baris15">${b15}</div>` : ""}${b15 ? "" : `<div class="mushaf-isi">`}${b15 ? "" : ays.map(([ay, ai]) => (ay[2] === 1 && ay[1] !== 9 && ay[1] !== 1 ? `<div class="mushaf-surah">سُورَةُ ${escP(G.surah[ay[1]] ? G.surah[ay[1]][0] : "")}</div><div class="mushaf-basmalah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>` : "") + ST.tampil.filter((x) => x.ai === ai).map((x) => `<span class="tt-k" id="tk-${x.k}" onclick="intipKata(${x.k})">${escP(x.w)}</span>`).join(" ") + ` <span class="tt-no">${String(ay[2]).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d])}</span> `).join("")}${b15 ? "" : "</div>"}
    <div class="mushaf-kaki">${ST.ayat[ST.ayat.length - 1][4] > ST.ayat[0][4] ? `Halaman ${pg - ST.ayat[0][4] + 1} dari ${ST.ayat[ST.ayat.length - 1][4] - ST.ayat[0][4] + 1}` : ""}</div>`;
  m.classList.remove("balik"); void m.offsetWidth; m.classList.add("balik");
  if (b15) { _pasSetor15(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(_pasSetor15); }
}
function intipKata(k) { if (ST.mode !== "tarteel" || ST.st[k] === 1 || ST.st[k] === 2) return; ST.bantu[k] = true; const el = $p("tk-" + k); if (!el) return; el.classList.add("intip"); setTimeout(() => el && el.classList.remove("intip"), 1500); }
function _nada(jenis) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)(), t = ac.currentTime;
    const pola = jenis === "salah" ? [[0, 220, "square", 0.18], [0.18, 220, "square", 0.18]] : [[0, 660, "sine", 0.12], [0.12, 520, "sine", 0.12]];
    pola.forEach(([d, f, tp, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tp; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(v, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 0.16); });
    setTimeout(() => ac.close(), 600);
  } catch (e) {}
}
function _tampilRagu(teks, kelas) { const r = $p("setor-ragu"); if (!r) return; r.hidden = false; r.className = "setor-ragu " + (ST.mode === "tarteel" ? "" : "terang ") + kelas; r.textContent = teks; clearTimeout(ST._ragu); ST._ragu = setTimeout(() => { r.hidden = true; }, 2600); }
function _perbaruiSetor() {
  if (!ST.E.length || ST.selesai) return;
  const pasti = normAr(ST.finalLama + " " + ST.fin), semua = pasti.concat(normAr(ST.sem));
  const j = _jajarkan(semua, pasti.length);
  ST.st = j.st; ST.pos = j.pos; ST.salah = j.salah; _statusSetor();
  if (j.nSalah > ST.alarmN) { ST.alarmN = j.nSalah; getar(180); _nada("salah"); _tampilRagu("Bacaan kurang tepat, coba betulkan", "salah"); const el = $p("tk-" + j.pos); if (el) { el.classList.remove("goyang"); void el.offsetWidth; el.classList.add("goyang"); } }
  else if (j.nRagu > ST.raguN) { ST.raguN = j.nRagu; _nada("ragu"); _tampilRagu("Kurang jelas, ulangi kata terakhir", "ragu"); }
  const kini = ST.tampil[Math.min(ST.pos, ST.E.length - 1)], ayatKini = kini.ai, ay = ST.ayat[ayatKini];
  if (ST.mode === "tarteel") {
    if (kini.pg !== ST.pg) _gambarHalaman(kini.pg);
    ST.tampil.forEach((x) => { if (x.pg !== ST.pg) return; const el = $p("tk-" + x.k); if (!el) return; const s = ST.st[x.k]; el.className = "tt-k" + (s === 1 ? (ST.bantu[x.k] ? " bantu" : " benar") : s === 2 ? " merah" : s === 3 ? " lewat" : x.k === ST.pos ? " kini" : ""); });
    const info = $p("setor-info"); if (info) info.textContent = `Ayat ${ay[2]} · ${ayatKini + 1} dari ${ST.ayat.length} ayat`;
    const kel = $p("tk-" + ST.pos); if (kel) kel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  } else {
    const bar = $p("setor-bar"); if (bar) bar.style.width = (100 * ST.pos) / ST.E.length + "%";
    const info = $p("setor-info"); if (info) info.textContent = ST.pos >= ST.E.length ? "Semua ayat sudah dibaca" : `Sedang membaca ayat ${ay[2]} (${ayatKini + 1} dari ${ST.ayat.length}) · halaman ${ay[4]}`;
    const w = $p("setor-ayat"); if (w) { const a = Math.max(0, ayatKini - 2), b = Math.min(ST.ayat.length, a + 6); w.innerHTML = ST.ayat.slice(a, b).map((r, i) => { const ai = a + i, kt = ST.tampil.filter((x) => x.ai === ai), sudah = kt.filter((x) => ST.st[x.k]).length, beres = sudah === kt.length; return `<div class="sa${beres ? " beres" : ai === ayatKini ? " kini" : ""}"><span class="sa-no">${r[2]}</span><span class="sa-isi"><i style="width:${(100 * sudah) / kt.length}%"></i></span><span class="sa-st">${beres ? "✓" : ai === ayatKini ? "Dibaca" : ""}</span></div>`; }).join("") + (b < ST.ayat.length ? `<small class="sa-sisa">${ST.ayat.length - b} ayat lagi</small>` : ""); }
  }
  if (ST.pos >= ST.E.length) { clearTimeout(ST._akhir); ST._akhir = setTimeout(selesaiSetor, 1400); }
}
function hentikanSetor(buang) { const r = ST.rek; ST.rek = null; ST.selesai = true; clearInterval(ST._jaga); clearTimeout(ST._ulangT); _alummBerhenti(); try { r && r.stop(); } catch (e) {} clearTimeout(ST._akhir); const l = $p("lembar"); if (l) l.classList.remove("setor-gelap"); if (buang) _hentikanRekamDiam(true); }
async function selesaiSetor() {
  if (ST.selesai || ST._menutup) return;
  if (ST.mesin === "alumm") { // tunggu potongan suara terakhir selesai disimak
    ST._menutup = true; const info = $p("setor-info"); if (info) info.textContent = "Menyelesaikan penilaian…";
    await _alummTuntas(); ST._menutup = false; if (ST.selesai) return;
  } ST.finalLama += ST.fin + " " + ST.sem; ST.fin = ST.sem = ""; _perbaruiSetor(); hentikanSetor(false);
  const d = Math.round((Date.now() - ST.t0) / 1000), total = ST.E.length, benar = ST.st.filter((s, i) => s === 1 && !ST.bantu[i]).length, persen = total ? Math.round((benar / total) * 100) : 0;
  const warna = (x) => { const s = ST.st[x.k]; return s === 1 ? (ST.bantu[x.k] ? "#ea580c" : "#15803d") : s === 2 || s === 3 ? "#dc2626" : "#94a3b8"; };
  const html = ST.ayat.map((ay, ai) => `${ai && ay[4] !== ST.ayat[ai - 1][4] ? `<div class="hasil-hal">Halaman ${ay[4]}</div>` : ""}<p class="quran" style="margin:6px 0;font-size:21px;text-align:right;line-height:2.1">${ST.tampil.filter((x) => x.ai === ai).map((x) => `<span style="color:${warna(x)}">${escP(x.w)}</span>`).join(" ")} <span style="color:#94a3b8;font-size:15px">﴿${ay[2]}﴾</span></p>`).join("");
  const nSalah = ST.st.filter((s) => s === 2).length, nLewat = ST.st.filter((s) => s === 3).length, nBelum = ST.st.filter((s) => s === 0).length;
  $p("setor-isi").innerHTML = `<div class="kaca" style="border-radius:18px;padding:12px;text-align:center"><b style="font-size:30px;color:${persen >= 80 ? "#16a34a" : persen >= 50 ? "#d97706" : "#dc2626"}">${persen}%</b><small style="display:block;color:#5a5474">${benar} dari ${total} kata benar · ${escP(_rentangSetor())}</small>
      <div class="setor-ringkas"><span><b>${nSalah}</b>Salah Lalu Dibetulkan</span><span><b>${nLewat}</b>Terlewat</span><span><b>${nBelum}</b>Belum Dibaca</span><span><b>${ST.bantu.filter(Boolean).length}</b>Bantuan</span></div>
      <p id="setor-poin" style="margin:6px 0 0;font-size:12.5px;color:var(--tx)">${persen >= 80 ? "MasyaAllah, lancar!" : persen >= 50 ? "Lumayan, ulangi bagian yang merah" : "Murojaah lagi ya, lalu coba ulang"}</p></div>
    <div class="kaca" style="border-radius:18px;padding:10px 12px;margin-top:10px">${html}</div><p style="font-size:11px;color:#5a5474;margin:6px 0">Hijau = benar, merah = salah atau terlewat, jingga = dibantu, abu = belum terbaca.</p>
    ${_rentangMerah() ? `<button class="tombol lebar" style="margin-bottom:8px" onclick="ulangiMerah()">Ulangi Bagian Merah (${escP(_rentangMerah().teks)})</button>` : ""}
    <button class="tombol lebar ${_rentangMerah() ? "kedua" : ""}" onclick="bukaSetor()">Coba Lagi</button>`;
  if (persen >= 90 && typeof konfeti === "function") { konfeti(120); if (typeof bunyi === "function") bunyi(true); }
  const blob = await _hentikanRekamDiam(false);
  let data = null, mime = null; if (blob && blob.size > 3000 && blob.size < 5.5e6) { data = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.onerror = () => ok(null); fr.readAsDataURL(blob); }); mime = blob.type; }
  const poinEl = () => $p("setor-poin");
  if (!benar && !data) return; // tidak ada kata terdengar & tidak ada rekaman: tidak ada yang perlu disimpan
  if (d < ST.ayat.length) { const el = poinEl(); if (el) el.innerHTML += ` <small style="color:#5a5474">(bacaan terlalu cepat, tidak dihitung poin)</small>`; return; }
  const kirimSetor = (ke) => kirim("setorSuara", { juz: ST.juz, n: ST.ayat.length, b: Math.max(0, benar), t: total, d, s: ST.s, a1: ST.a1, a2: ST.a2, w: ST.mode, data, mime })
    .then((h) => { const el = $p("setor-poin"); if (el && h.poin) el.innerHTML += ` <b style="color:var(--c1b)">+${h.poin} poin klasemen</b>`; else if (el && h.batas) el.innerHTML += ` <small style="color:#5a5474">(poin setoran hari ini sudah penuh)</small>`; if (P.data && h.poin) P.data.rekap.p += h.poin; })
    .catch((e) => { if (ke < 2 && !/tutup|tidak sah/i.test(e.message || "")) return setTimeout(() => kirimSetor(ke + 1), 2500 * ke); const el = poinEl(); if (el) el.innerHTML += ` <small style="color:#dc2626;font-weight:700;display:block;margin-top:4px">Hasil belum tersimpan: ${escP(e.message || "sambungan terputus")}</small>`; });
  kirimSetor(1);
}
// ayat yang masih merah (salah/terlewat/belum) → rentang untuk diulang
function _rentangMerah() {
  if (!ST.ayat || !ST.tampil) return null; const ai = [...new Set(ST.tampil.filter((x) => ST.st[x.k] !== 1).map((x) => x.ai))];
  if (!ai.length || ai.length === ST.ayat.length) return null;
  const a1 = ST.ayat[Math.min(...ai)][2], a2 = ST.ayat[Math.max(...ai)][2];
  return { a1, a2, teks: a1 === a2 ? "ayat " + a1 : "ayat " + a1 + " sampai " + a2 };
}
function ulangiMerah() { const r = _rentangMerah(); if (!r) return bukaSetor(); ST.a1 = r.a1; ST.a2 = r.a2; bukaSetor(); }

// ════════════ DUEL (tantang teman, soal sama) ════════════
async function bukaDuel() {
  muatLembar("Duel Murojaah");
  try {
    const d = await api("duel"); P.duel = d;
    const hasilTeks = (x) => { const s = x[x.saya], l = x[x.saya === "a" ? "b" : "a"]; if (!s.h) return ["Giliranmu", "var(--c1b)"]; if (!l.h) return ["Menunggu lawan", "#5a5474"]; return s.h.b > l.h.b || (s.h.b === l.h.b && s.h.d < l.h.d) ? ["Menang", "#16a34a"] : s.h.b === l.h.b && s.h.d === l.h.d ? ["Seri", "#d97706"] : ["Kalah", "#dc2626"]; };
    isiLembar(`<p style="margin:0 0 10px;color:#5a5474;font-size:13px">Tantang temanmu dengan 10 soal yang sama. Yang lebih banyak benar menang; kalau sama, yang lebih cepat menang. Aturan jujur tetap berlaku.</p>
      <button class="tombol lebar" onclick="pilihLawan()">${svgP(D.piala, 18)} Tantang Teman</button>
      <p class="judul-bag" style="margin:14px 0 6px">Duel Saya</p>
      ${d.duel.map((x) => { const l = x[x.saya === "a" ? "b" : "a"], s = x[x.saya], [t, w] = hasilTeks(x); return `<div class="kaca" style="border-radius:16px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center"><span style="width:40px;height:40px;border-radius:14px;overflow:hidden;flex:0 0 40px">${avatarSVG(l.av, l.id, 40)}</span><div style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.saya === "a" ? "Kamu vs " : ""}${escP(l.nama)}${x.saya === "b" ? " menantangmu" : ""}</b><small style="color:#5a5474">Juz ${x.juz}${s.h ? ` · Kamu ${s.h.b}/${s.h.n}` : ""}${s.h && l.h ? ` · Lawan ${l.h.b}/${l.h.n}` : ""}</small></div>${!s.h ? `<button class="tombol" style="padding:8px 12px;min-height:38px" onclick="mainDuel('${x.id}',${x.juz})">Main</button>` : `<b style="color:${w};font-size:12px">${t}</b>`}</div>`; }).join("") || `<p style="color:#5a5474;font-size:13px">Belum ada duel. Ayo tantang temanmu!</p>`}`);
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}
function pilihLawan(cari = "") {
  const t = P.duel.teman.filter((x) => !cari || x.nama.toLowerCase().includes(cari.toLowerCase())).sort((a, b) => b.sekelas - a.sekelas || a.nama.localeCompare(b.nama));
  lembar("Pilih Lawan", `<input class="isian" placeholder="Cari nama teman" value="${escP(cari)}" oninput="clearTimeout(window._cariL);window._cariL=setTimeout(()=>pilihLawan(this.value),300)" style="margin-bottom:8px">
    <label class="lbl" style="margin:0 0 8px">Juz<select class="isian" id="duel-juz">${[...Array(30)].map((_, i) => `<option value="${30 - i}">Juz ${30 - i}</option>`).join("")}</select></label>
    ${t.slice(0, 40).map((x) => `<button class="kaca pegas" style="border:0;width:100%;border-radius:14px;padding:8px 10px;margin-bottom:6px;display:flex;gap:10px;align-items:center;text-align:left;font-family:inherit" onclick="buatDuel('${x.id}')"><span style="width:36px;height:36px;border-radius:12px;overflow:hidden;flex:0 0 36px">${avatarSVG(x.av, x.id, 36)}</span><span style="flex:1"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.nama)}</b><small style="color:#5a5474">${escP(x.kelas)}</small></span></button>`).join("") || `<p style="color:#5a5474;font-size:13px">Belum ada teman yang sudah masuk portal.</p>`}`);
  const el = document.querySelector("#lembar .isian"); if (el && cari) { el.focus(); el.setSelectionRange(cari.length, cari.length); }
}
async function buatDuel(lawan) {
  const juz = +($p("duel-juz") || {}).value || 30;
  try { const r = await kirim("duelBuat", { lawan, juz }); tutupLembar(); toastP("Tantangan terkirim. Sekarang giliranmu!"); mainDuel(r.id, r.juz); } catch (e) { toastP(e.message); }
}
function mainDuel(id, juz) { if (P.data && P.data.duelMasuk && P.data.duelMasuk.some((x) => x.id === id)) { P.data.duelMasuk = P.data.duelMasuk.filter((x) => x.id !== id); P.data.duelMasukN = Math.max(0, (P.data.duelMasukN || 1) - 1); } tutupLembar(); G.duelId = id; G.mode = "duel"; aturanMulai(juz); }
async function duelSelesai(gugur) {
  const n = G.soal.length, b = G.jawab.filter(Boolean).length, d = Math.max(n * 2, Math.round((Date.now() - G.mulai) / 1000));
  kerangkaGame("Hasil Duel", `JUZ ${G.juz} · DUEL`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px"><p style="margin:0;color:#5a5474;font-weight:700">Menyimpan hasil…</p></div>`);
  let r = null, galat = ""; try { r = await kirim("duelMain", { id: G.duelId, n, b, d, gugur }); } catch (e) { galat = e.message; }
  const l = r && r.lawan, menang = l && (b > l.b || (b === l.b && d < l.d)), seri = l && b === l.b && d === l.d;
  kerangkaGame("Hasil Duel", `JUZ ${G.juz} · DUEL`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px">${icP(D.piala, gugur ? 2 : 3, 70, 24, 30)}
    <h3 style="margin:14px 0 4px;color:var(--tx)">${gugur ? "Duel Gugur" : !l ? "Menunggu Lawan" : seri ? "Seri!" : menang ? "Kamu Menang!" : "Lawan Menang"}</h3>
    <p style="margin:0;color:#5a5474;font-size:13px">Kamu ${gugur ? 0 : b}/${n} benar dalam ${d} detik${l ? ` · Lawan ${l.b}/${l.n} dalam ${l.d} detik` : ". Hasil akan terlihat setelah lawan bermain."}</p>${galat ? `<p style="color:#e11d48;font-size:12px">${escP(galat)}</p>` : ""}</div>
    ${!gugur && !l && !galat && !(P.data && P.data.uji) ? `<button class="tombol lebar" style="margin-bottom:8px;background:linear-gradient(135deg,#16a34a,#15803d)" onclick="duelKabariWa(${G.juz})">Kabari Lawan Lewat WhatsApp</button>` : ""}
    <button class="tombol lebar" onclick="keluarGame();bukaDuel()">Kembali ke Duel</button>`);
  if (menang) { konfeti(160); bunyi(true); }
  G.mode = "harian";
}

// pengingat lewat WhatsApp (tanpa nomor: santri memilih kontak temannya sendiri). Teks tanpa emoji.
function duelKabariWa(juz) {
  const nama = (P.data && P.data.santri && P.data.santri.nama) || "Temanmu", url = location.origin + "/portal?r=" + encodeURIComponent((P.data && P.data.ruang) || "Pa");
  const t = `Assalamu'alaikum. Aku ${nama} menantangmu Duel Murojaah Juz ${juz} di Portal Santri. Hasilku sudah masuk, sekarang giliranmu. Buka portal lalu ketuk Terima di Beranda:\n${url}`;
  window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
}
// ── Kabar duel di Beranda: tantangan masuk & hasil duel — ikut data Beranda, tanpa realtime ──
function _duelLihat() { try { return JSON.parse(localStorage.getItem("ps:duelLihat") || "[]"); } catch (e) { return []; } }
function duelTandaiLihat(id) { const l = _duelLihat().filter((x) => x !== id).concat(id).slice(-40); localStorage.setItem("ps:duelLihat", JSON.stringify(l)); const el = document.getElementById("dk-" + id); if (el) el.remove(); }
function htmlDuelKabar() {
  const d = P.data || {}, masuk = d.duelMasuk || [], lihat = _duelLihat(), hasil = (d.duelHasil || []).filter((x) => !lihat.includes(x.id));
  if (!masuk.length && !hasil.length) return "";
  const kartuMasuk = masuk.length ? `<div class="duel-kabar masuk"><span class="dk-pedang">⚔️</span><div class="dk-teks"><small>KAMU DITANTANG DUEL!</small><b>${escP(masuk[0].nama)}</b><em>Juz ${masuk[0].juz} · 10 soal · ${d.duelMasukN > 1 ? `+${d.duelMasukN - 1} tantangan lain` : "lawan sudah menunggu"}</em></div>
    <button class="dk-tombol pegas" onclick="mainDuel('${escP(masuk[0].id)}', ${+masuk[0].juz})">Terima</button>${d.duelMasukN > 1 ? `<button class="dk-semua" onclick="bukaDuel()">Lihat Semua</button>` : ""}</div>` : "";
  const kartuHasil = hasil.map((x) => `<div class="duel-kabar ${x.hasil}" id="dk-${escP(x.id)}"><span class="dk-pedang">${x.hasil === "menang" ? "🏆" : x.hasil === "seri" ? "🤝" : "💪"}</span><div class="dk-teks"><small>HASIL DUEL · JUZ ${x.juz}</small><b>${x.hasil === "menang" ? "Kamu Menang" : x.hasil === "seri" ? "Seri" : "Belum Menang"} vs ${escP(x.nama)}</b><em>Kamu ${x.s} benar · Lawan ${x.l} benar${x.hasil === "kalah" ? " · Ayo murojaah lagi!" : ""}</em></div>
    <button class="dk-x" aria-label="Tutup" onclick="duelTandaiLihat('${escP(x.id)}')">✕</button></div>`).join("");
  return kartuMasuk + kartuHasil;
}

// ════════════ OLIMPIADE (bank soal dari ustadz) ════════════
const OL = { kat: "umum", soal: [], i: 0, jawab: {}, mulai: 0 };
async function bukaOlimpiade(kat) {
  if (kat) OL.kat = kat;
  muatLembar("Olimpiade");
  try {
    const d = await api("olimpiade", { kat: OL.kat }), JJ = { A: "Paket A", B: "Paket B (SMP)", C: "Paket C (SMA)" };
    isiLembar(`<div class="grid2" style="margin-bottom:10px">${[["umum", "Mapel Umum"], ["diniyyah", "Diniyyah"]].map(([k, n]) => `<button class="pegas" onclick="bukaOlimpiade('${k}')" style="border:0;border-radius:14px;padding:10px;font-weight:800;${OL.kat === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))" : "background:#fff;color:var(--tx)"}">${n}</button>`).join("")}</div>
      <div class="kaca" style="border-radius:18px;padding:12px;margin-bottom:10px;display:flex;gap:12px;align-items:center">${icP(D.medali, 3, 46, 16, 22)}<div><b style="color:var(--tx)">${JJ[d.jenjang]}</b><small style="display:block;color:#5a5474">${d.jumlahSoal} soal tersedia${d.saya ? ` · Poinmu ${angkaP(d.saya.p)}` : ""}</small></div></div>
      ${d.jumlahSoal >= 3 ? (d.sisaHariIni === 0 ? `<div class="kartu kaca" style="text-align:center;font-size:13px;color:var(--tx)">Kesempatan hari ini sudah habis (${d.batas} kali). Lanjut besok ya, insyaAllah.</div>` : `<button class="tombol lebar" onclick="mulaiOlimpiade()">Mulai 10 Soal</button>${d.batas ? `<p style="margin:6px 0 0;text-align:center;font-size:12px;color:#5a5474">Sisa kesempatan hari ini: ${d.sisaHariIni} dari ${d.batas}</p>` : ""}`) : kosongP(D.medali, "Soal Sedang Disiapkan", "Ustadz sedang menyiapkan soal olimpiade untuk jenjangmu.")}
      ${d.peringkat.length ? `<p class="judul-bag" style="margin:14px 0 6px">Peringkat ${OL.kat === "umum" ? "Mapel Umum" : "Diniyyah"}</p>${d.peringkat.map((x, i) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 4px;border-bottom:1px solid rgba(0,0,0,.05)"><b style="width:22px;color:var(--dk)">${i + 1}</b><span style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.nama)}</b><small style="color:#5a5474">${escP(x.kelas)}</small></span><b style="color:var(--c2b)">${angkaP(x.p)}</b></div>`).join("")}` : ""}`);
  } catch (e) { isiLembar(`<p>${escP(e.message)}</p>`); }
}
async function mulaiOlimpiade() {
  try { const d = await api("olimpiade", { kat: OL.kat, main: 1 }); OL.soal = d.soal; OL.i = 0; OL.jawab = {}; OL.mulai = Date.now(); } catch (e) { return toastP(e.message); }
  tutupLembar(); G.mode = "olimpiade"; pasangPenjaga(); tampilOlimpiade();
}
function tampilOlimpiade() {
  const s = OL.soal[OL.i]; if (!s) return selesaiOlimpiade(false);
  kerangkaGame(`Soal ${OL.i + 1} dari ${OL.soal.length}`, `OLIMPIADE · ${OL.kat === "umum" ? "MAPEL UMUM" : "DINIYYAH"}`, `<div class="kartu kaca masuk">${s.mapel ? `<small style="color:var(--c2b);font-weight:800">${escP(s.mapel)}</small>` : ""}<p style="margin:6px 0 0;font-size:15px;color:var(--tx);line-height:1.6;white-space:pre-line" dir="auto">${escP(s.tanya)}</p></div>
    <div style="display:flex;flex-direction:column;gap:9px" class="urut">${s.opsi.map((o, n) => `<button class="pilihan kaca" onclick="jawabOlimpiade(${n})"><span class="ic ic${(n % 4) + 1} huruf">${"ABCD"[n]}</span><span style="flex:1;text-align:left;font-weight:700;font-size:14px" dir="auto">${escP(o)}</span></button>`).join("")}</div>`, "tanyaKeluar()");
}
function jawabOlimpiade(n) { OL.jawab[OL.soal[OL.i].id] = n; getar(12); OL.i++; tampilOlimpiade(); }
async function selesaiOlimpiade(gugur) {
  lepasPenjaga(); const jawab = { ...OL.jawab }; OL.soal.forEach((s) => { if (!(s.id in jawab)) jawab[s.id] = -1; });
  kerangkaGame("Hasil Olimpiade", "OLIMPIADE", `<div class="kartu kaca" style="text-align:center;padding:24px">Menilai jawaban…</div>`);
  try {
    const r = await kirim("olimpiade", { kat: OL.kat, jawab, gugur }), peta = Object.fromEntries(r.hasil.map((h) => [h.id, h]));
    kerangkaGame("Hasil Olimpiade", "OLIMPIADE", `<div class="kartu kaca masuk" style="text-align:center;padding:22px 14px">${icP(D.medali, 3, 64, 22, 28)}<h3 style="margin:12px 0 4px;color:var(--tx)">${gugur ? "Dihentikan" : `${r.b} dari ${r.n} Benar`}</h3><p style="margin:0;color:#5a5474">+${r.poin} poin olimpiade</p></div>
      ${OL.soal.map((s, k) => { const h = peta[s.id] || {}; return `<div class="kartu kaca"><small style="font-weight:800;color:${h.benar ? "#16a34a" : "#dc2626"}">${k + 1}. ${h.benar ? "Benar" : "Belum tepat"}</small><p style="margin:4px 0;font-size:13px;color:var(--tx);white-space:pre-line" dir="auto">${escP(s.tanya)}</p><small style="color:#3f3a55">Jawaban benar: <b>${"ABCD"[h.kunci]}. ${escP(s.opsi[h.kunci] || "")}</b></small>${h.bahas ? `<p style="margin:4px 0 0;font-size:12px;color:#5a5474" dir="auto">${escP(h.bahas)}</p>` : ""}</div>`; }).join("")}
      <button class="tombol lebar" onclick="keluarGame();bukaOlimpiade()">Kembali</button>`);
    if (!gugur && r.b >= 7) konfeti(140);
  } catch (e) { kerangkaGame("Hasil Olimpiade", "OLIMPIADE", `<div class="kartu kaca">${escP(e.message)}</div><button class="tombol lebar" onclick="keluarGame()">Kembali</button>`); }
  G.mode = "harian";
}
// 15 baris setor suara: satu halaman penuh muat di layar tanpa digulir (tinggi = sisa layar di bawah kotak mushaf)
function _pasSetor15() {
  const m = $p("mushaf"); if (!m || typeof pasKanBarisMh !== "function") return;
  const atas = Math.max(0, m.getBoundingClientRect().top), sisa = window.innerHeight - Math.min(atas, window.innerHeight * 0.35) - 70;
  pasKanBarisMh(".mushaf-isi.baris15", Math.max(260, sisa));
}
