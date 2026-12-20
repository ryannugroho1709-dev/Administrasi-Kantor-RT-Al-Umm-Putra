// ============================================================
//  PORTAL SANTRI — Hafalan Saya · Nilai · Materi · Doa Al-Qur'an · Setor Suara · Duel · Olimpiade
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
    const h = d.data, total = +h.totalJuz || 0, target = +h.targetJuz || 0, persen = target ? Math.min(100, Math.round((total / target) * 100)) : 0;
    const maks = Math.max(1, ...d.bulanan.map((x) => +x.jumlah_halaman || 0));
    isiLembar(`<div class="kaca" style="border-radius:20px;padding:14px;display:flex;gap:14px;align-items:center"><div style="width:84px;height:84px;border-radius:50%;background:conic-gradient(var(--c4b) 0 ${persen}%,rgba(0,0,0,.08) ${persen}% 100%);display:flex;align-items:center;justify-content:center;flex:0 0 84px"><div style="width:66px;height:66px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:20px;color:var(--tx);line-height:1">${total}</b><small style="font-size:10px;color:#5a5474">juz</small></div></div>
      <div><b style="color:var(--tx);font-size:15px">Hafalan ${total} Juz</b>${target ? `<small style="display:block;color:#5a5474">Target ${target} juz · ${persen}%</small>` : ""}${h.halaqah ? `<small style="display:block;color:#5a5474">Halaqah ${escP(h.halaqah)}</small>` : ""}${h.halBulanIni ? `<small style="display:block;color:var(--c2b);font-weight:800">${h.halBulanIni} halaman bulan ini</small>` : ""}</div></div>
      ${h.terakhir ? `<div class="kaca" style="border-radius:18px;padding:12px;margin-top:10px"><small style="color:#5a5474;font-weight:800">HAFALAN TERAKHIR</small><b style="display:block;color:var(--tx)">${escP(h.terakhir)}${h.ayat ? ` ayat ${escP(h.ayat)}` : ""}</b>${h.tglSetor ? `<small style="color:#5a5474">Setoran ${tglIndo(String(h.tglSetor).slice(0, 10))}</small>` : ""}</div>` : ""}
      ${d.bulanan.length ? `<p class="judul-bag" style="margin:14px 0 6px">Halaman per Bulan</p><div class="kaca" style="border-radius:18px;padding:12px;display:flex;align-items:flex-end;gap:8px;height:130px">${d.bulanan.slice().reverse().map((x) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><small style="font-size:10px;font-weight:800;color:var(--tx)">${+x.jumlah_halaman || 0}</small><i style="width:100%;border-radius:8px 8px 4px 4px;height:${Math.max(4, ((+x.jumlah_halaman || 0) / maks) * 80)}px;background:linear-gradient(180deg,var(--c1a),var(--c1b))"></i><small style="font-size:9.5px;color:#5a5474">${BULAN_P[+String(x.bulan_tahun).slice(5, 7) - 1]?.slice(0, 3) || ""}</small></div>`).join("")}</div>` : ""}
      ${d.setoran.length ? `<p class="judul-bag" style="margin:14px 0 6px">Setoran Terakhir</p>${d.setoran.map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center"><span class="chip" style="background:linear-gradient(150deg,${/ziyadah/i.test(x.jenis_setoran) ? "var(--c4a),var(--c4b)" : "var(--c1a),var(--c1b)"});flex:0 0 auto">${escP(x.jenis_setoran || "Setoran")}</span><div style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:12.5px">${x.surah_dari ? `${escP(G.surah ? namaSurah(x.surah_dari) : "Surah " + x.surah_dari)} ${x.ayat_dari || ""}${x.surah_sampai ? ` – ${x.surah_sampai !== x.surah_dari ? escP(G.surah ? namaSurah(x.surah_sampai) : "Surah " + x.surah_sampai) + " " : ""}${x.ayat_sampai || ""}` : ""}` : x.halaman ? "Halaman " + escP(x.halaman) : ""}</b><small style="color:#5a5474">${tglIndo(String(x.tanggal).slice(0, 10))}${x.juz ? " · Juz " + x.juz : ""}</small></div></div>`).join("")}` : ""}
      <p style="font-size:11px;color:#5a5474;text-align:center;margin:10px 0 0">Data dari aplikasi tahfizh, diperbarui berkala.</p>`);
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
//  Dua mode: "setor" (teks tersembunyi, kemajuan per ayat, dinilai di akhir) dan "tarteel" (layar gelap, kata muncul
//  berwarna tema saat dibaca benar, alarm bila salah, kata yang pernah salah tampil merah setelah dibetulkan).
//  Penyimak: penjajaran kata (bukan menghitung semua suara) → batuk/suara lain yang tidak mirip ayat diabaikan.
const ST = { juz: 30, mulai: 0, n: 3, mode: "setor", rek: null, finalLama: "", fin: "", sem: "", E: [], st: [], salah: [], bantu: [], pos: 0, alarmN: 0, t0: 0, rekam: null, selesai: false };
const normAr = (t) => String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\u0621-\u064A\s]/g, " ").split(/\s+/).filter(Boolean);
function _lev(a, b) { if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return m || n; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const _mirip = (a, b) => (a && b ? 1 - _lev(a, b) / Math.max(a.length, b.length) : 0);
// cocok: kata pendek (≤5 huruf) harus persis; kata panjang boleh beda 1 huruf (≥7: 2) — beda ejaan mushaf (الصلوة/الصلاة, alif kecil) diabaikan
const _tanpaAlif = (x) => x.replace(/[اويء]/g, "");
const _cocok = (h, e, ketat) => { if (!h || !e) return false; if (h === e || _tanpaAlif(h) === _tanpaAlif(e) && _tanpaAlif(e).length >= 2) return true; if (ketat) return false; const d = _lev(h, e), L = Math.max(h.length, e.length); return L >= 6 && d <= (L >= 8 ? 2 : 1); };
const _rentangSetor = (a, i, n) => { const x = a[i], y = a[Math.min(a.length - 1, i + n - 1)]; return x[1] === y[1] ? `${namaSurah(x[1])} ayat ${x[2]} sampai ${y[2]}` : `${namaSurah(x[1])} ${x[2]} sampai ${namaSurah(y[1])} ${y[2]}`; };
async function bukaSetor() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return lembar("Setor Suara", kosongP(D.mik, "Belum Didukung di HP Ini", "Pakai Google Chrome di Android agar suaramu bisa disimak sistem."));
  hentikanSetor(true); muatLembar("Setor Suara");
  try { await muatJuz(ST.juz); } catch (e) { return isiLembar(`<p>Gagal memuat teks Al-Qur'an.</p>`); }
  const a = G.juzData[ST.juz]; if (ST.mulai >= a.length) ST.mulai = 0; const n = Math.min(ST.n, a.length - ST.mulai), awal = a[ST.mulai];
  isiLembar(`<div class="setor-mode">${[["setor", "Setor", "Teks tersembunyi, dinilai di akhir"], ["tarteel", "Tarteel", "Kata muncul saat dibaca benar"]].map(([k, j, s]) => `<button class="${ST.mode === k ? "on" : ""}" onclick="ST.mode='${k}';bukaSetor()"><b>${j}</b><small>${s}</small></button>`).join("")}</div>
    <div class="grid2"><label class="lbl" style="margin:0">Juz<select class="isian" onchange="ST.juz=+this.value;ST.mulai=0;bukaSetor()">${[...Array(30)].map((_, i) => `<option value="${30 - i}" ${ST.juz === 30 - i ? "selected" : ""}>Juz ${30 - i}</option>`).join("")}</select></label>
    <label class="lbl" style="margin:0">Jumlah Ayat<select class="isian" onchange="ST.n=+this.value;bukaSetor()">${[1, 2, 3, 5, 7, 10].map((k) => `<option value="${k}" ${ST.n === k ? "selected" : ""}>${k} Ayat</option>`).join("")}</select></label></div>
    <label class="lbl" style="margin:10px 0 0">Mulai Dari Ayat<select class="isian" onchange="ST.mulai=+this.value;bukaSetor()">${a.map((r, i) => `<option value="${i}" ${ST.mulai === i ? "selected" : ""}>${escP(namaSurah(r[1]))} : ${r[2]}</option>`).join("")}</select></label>
    <div class="setor-rentang"><small>YANG AKAN DIBACA</small><b>${escP(_rentangSetor(a, ST.mulai, n))}</b><span>${n} ayat</span></div>
    <div class="kaca" style="border-radius:16px;padding:10px 12px;margin:10px 0"><small style="color:#5a5474;font-weight:800">AWAL BACAAN</small><p class="quran" style="margin:4px 0 0;font-size:20px;text-align:right">${escP(potong(awal[3], 4))}</p></div>
    <p style="margin:0 0 10px;color:#5a5474;font-size:12.5px;line-height:1.6">${ST.mode === "tarteel" ? "Layar menjadi gelap dan ayat tersembunyi. Setiap kata yang kamu baca benar akan muncul. Bila salah, terdengar bunyi peringatan; setelah dibetulkan, kata itu tampil merah. Ketuk kotak kata bila lupa (bantuan, tampil jingga)." : "Teks ayat disembunyikan. Di layar terlihat sudah sampai ayat ke berapa. Penilaian muncul setelah selesai."} Bacalah jelas dan tartil. Penilaian sistem bisa keliru, tidak menggantikan setoran ke ustadz.</p>
    <div id="setor-isi"><button class="tombol lebar" onclick="mulaiSetor()">${svgP(D.mik, 18)} Mulai Membaca</button></div>`);
}
function _siapkanKata() {
  const a = G.juzData[ST.juz]; ST.ayat = a.slice(ST.mulai, ST.mulai + ST.n); ST.E = []; ST.tampil = [];
  ST.ayat.forEach((ay, ai) => ay[3].split(/\s+/).forEach((w) => { const n = normAr(w).join(""); if (!n) { if (ST.tampil.length) ST.tampil[ST.tampil.length - 1].w += " " + w; return; } ST.tampil.push({ w, ai, k: ST.E.length }); ST.E.push(n); }));
  ST.st = ST.E.map(() => 0); ST.salah = ST.E.map(() => false); ST.bantu = ST.E.map(() => false); ST.pos = 0; ST.alarmN = 0;
}
// penjajaran bacaan → status kata: 0 belum, 1 benar, 2 benar setelah salah, 3 terlewat. Kata yang tidak mirip ayat (batuk, suara lain) diabaikan.
function _jajarkan(H) {
  const E = ST.E, st = E.map(() => 0), salah = E.map(() => false); let pos = 0, nSalah = 0;
  for (let j = 0; j < H.length && pos < E.length; j++) {
    const h = H[j], gab = H[j + 1] ? h + H[j + 1] : null; let k = -1, pakaiGab = false;
    for (let d = 0; d <= 3 && pos + d < E.length; d++) {
      const e = E[pos + d], ketat = d > 0; // melompat kata hanya bila kata berikutnya terdengar persis
      if (_cocok(h, e, ketat)) { k = d; break; }
      if (gab && _cocok(gab, e, ketat)) { k = d; pakaiGab = true; break; }
    }
    if (k >= 0) { for (let i = pos; i < pos + k; i++) st[i] = 3; st[pos + k] = salah[pos + k] ? 2 : 1; pos += k + 1; if (pakaiGab) j++; continue; }
    // tidak cocok: dianggap salah baca hanya bila cukup mirip dengan kata yang ditunggu (bukan batuk/derau)
    if (h.length >= 2 && (_mirip(h, E[pos]) >= 0.4 || (E[pos + 1] && _mirip(h, E[pos + 1]) >= 0.5))) { salah[pos] = true; nSalah++; }
  }
  return { st, salah, pos, nSalah };
}
async function _mulaiRekamDiam() {
  if (lsP.get("setor:tr", 0) || !navigator.mediaDevices || !window.MediaRecorder) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const tipe = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
    const mr = new MediaRecorder(stream, tipe ? { mimeType: tipe, audioBitsPerSecond: 24000 } : undefined), ch = [];
    mr.ondataavailable = (e) => e.data && e.data.size && ch.push(e.data); mr.start(1000);
    ST.rekam = { mr, ch, stream, tipe: mr.mimeType || tipe || "audio/webm" };
  } catch (e) { ST.rekam = null; }
}
function _hentikanRekamDiam(buang) {
  const r = ST.rekam; if (!r) return Promise.resolve(null); ST.rekam = null;
  return new Promise((ok) => { const akhir = () => { r.stream.getTracks().forEach((t) => t.stop()); ok(buang || !r.ch.length ? null : new Blob(r.ch, { type: r.tipe })); }; if (r.mr.state === "inactive") return akhir(); r.mr.onstop = akhir; try { r.mr.stop(); } catch (e) { akhir(); } });
}
async function mulaiSetor() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  _siapkanKata(); ST.finalLama = ""; ST.fin = ""; ST.sem = ""; ST.selesai = false; ST.t0 = Date.now();
  await _mulaiRekamDiam();
  const jalankan = () => {
    const r = new SR(); ST.rek = r; r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = (e) => { let f = "", s = ""; for (let i = 0; i < e.results.length; i++) (e.results[i].isFinal ? (f += e.results[i][0].transcript + " ") : (s += e.results[i][0].transcript + " ")); ST.fin = f; ST.sem = s; _perbaruiSetor(); };
    r.onerror = (e) => {
      if (e.error === "audio-capture" && ST.rekam) { lsP.set("setor:tr", 1); _hentikanRekamDiam(true).then(() => { if (ST.rek === r) { ST.rek = null; jalankan(); } }); return; } // HP tidak bisa dua pemakai mikrofon
      if (e.error === "not-allowed") { toastP("Izinkan mikrofon dulu"); hentikanSetor(true); bukaSetor(); }
    };
    r.onend = () => { ST.finalLama += ST.fin; ST.fin = ""; ST.sem = ""; if (ST.rek === r && !ST.selesai) try { r.start(); } catch (e) {} };
    try { r.start(); } catch (e) { toastP("Mikrofon tidak bisa dibuka"); }
  };
  jalankan();
  _gambarSetorLangsung();
}
function _gambarSetorLangsung() {
  const el = $p("setor-isi"); if (!el) return;
  if (ST.mode === "tarteel") {
    $p("lembar").classList.add("setor-gelap");
    el.innerHTML = `<div class="tarteel" id="tarteel">${ST.ayat.map((ay, ai) => `<p class="tt-ayat">${ST.tampil.filter((x) => x.ai === ai).map((x) => `<span class="tt-k" id="tk-${x.k}" onclick="intipKata(${x.k})" style="--p:${Math.max(2, Math.min(9, x.w.length / 1.6))}em">${escP(x.w)}</span>`).join(" ")} <span class="tt-no">﴿${ay[2]}﴾</span></p>`).join("")}</div>
      <div class="setor-bawah"><span class="tt-dot denyut"></span><small id="setor-info">Mendengarkan</small><button class="tombol" onclick="selesaiSetor()">Selesai</button></div>`;
  } else {
    el.innerHTML = `<div class="setor-maju"><div class="setor-bar"><i id="setor-bar"></i></div><b id="setor-info">Mulai bacaan dari ${escP(namaSurah(ST.ayat[0][1]))} ayat ${ST.ayat[0][2]}</b></div>
      <div class="setor-ayat">${ST.ayat.map((ay, ai) => `<div class="sa" id="sa-${ai}"><span class="sa-no">${ay[2]}</span><span class="sa-isi"><i></i></span><span class="sa-st"></span></div>`).join("")}</div>
      <div style="text-align:center;margin:12px 0 4px"><span class="ic ic2 denyut" style="width:64px;height:64px;border-radius:50%">${svgP(D.mik, 28)}</span></div>
      <button class="tombol lebar" onclick="selesaiSetor()">Selesai Membaca</button>`;
  }
  _perbaruiSetor();
  if (ST.mode !== "tarteel") setTimeout(() => el.scrollIntoView({ block: "start", behavior: "smooth" }), 50);
}
function intipKata(k) { if (ST.mode !== "tarteel" || ST.st[k]) return; ST.bantu[k] = true; const el = $p("tk-" + k); if (!el) return; el.classList.add("intip"); setTimeout(() => el && el.classList.remove("intip"), 1500); }
function _alarmSalah() {
  getar(180);
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime; [0, 0.18].forEach((d) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = 220; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.18, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 0.16); }); setTimeout(() => ac.close(), 600); } catch (e) {}
}
function _perbaruiSetor() {
  if (!ST.E.length || ST.selesai) return;
  const pasti = normAr(ST.finalLama + " " + ST.fin), semua = pasti.concat(normAr(ST.sem));
  const j = _jajarkan(semua), jp = _jajarkan(pasti);
  ST.st = j.st; ST.pos = j.pos; ST.salah = j.salah.map((x, i) => x || jp.salah[i] || (ST.salah[i] && j.st[i] !== 0));
  if (jp.nSalah > ST.alarmN) { ST.alarmN = jp.nSalah; if (ST.mode === "tarteel") { _alarmSalah(); const el = $p("tk-" + jp.pos); if (el) { el.classList.remove("goyang"); void el.offsetWidth; el.classList.add("goyang"); } } }
  const ayatKini = ST.pos >= ST.E.length ? ST.ayat.length - 1 : ST.tampil[ST.pos].ai;
  if (ST.mode === "tarteel") {
    ST.tampil.forEach((x) => { const el = $p("tk-" + x.k); if (!el) return; const s = ST.st[x.k]; el.className = "tt-k" + (s === 1 ? (ST.bantu[x.k] ? " bantu" : " benar") : s === 2 ? " merah" : s === 3 ? " lewat" : x.k === ST.pos ? " kini" : ""); });
    const info = $p("setor-info"); if (info) info.textContent = `Ayat ${ayatKini + 1} dari ${ST.ayat.length} · ${namaSurah(ST.ayat[ayatKini][1])} ${ST.ayat[ayatKini][2]}`;
    const kini = $p("tk-" + ST.pos); if (kini) kini.scrollIntoView({ block: "center", behavior: "smooth" });
  } else {
    const bar = $p("setor-bar"); if (bar) bar.style.width = (100 * ST.pos) / ST.E.length + "%";
    const info = $p("setor-info"); if (info) info.textContent = ST.pos >= ST.E.length ? "Semua ayat sudah dibaca" : `Sedang membaca ayat ${ST.ayat[ayatKini][2]} (${ayatKini + 1} dari ${ST.ayat.length})`;
    ST.ayat.forEach((_, ai) => { const el = $p("sa-" + ai); if (!el) return; const kt = ST.tampil.filter((x) => x.ai === ai), sudah = kt.filter((x) => ST.st[x.k]).length; el.className = "sa" + (sudah === kt.length ? " beres" : ai === ayatKini ? " kini" : ""); el.querySelector("i").style.width = (100 * sudah) / kt.length + "%"; el.querySelector(".sa-st").textContent = sudah === kt.length ? "✓" : ai === ayatKini ? "Dibaca" : ""; });
  }
  if (ST.pos >= ST.E.length) { clearTimeout(ST._akhir); ST._akhir = setTimeout(selesaiSetor, 1400); }
}
function hentikanSetor(buang) { const r = ST.rek; ST.rek = null; ST.selesai = true; try { r && r.stop(); } catch (e) {} clearTimeout(ST._akhir); const l = $p("lembar"); if (l) l.classList.remove("setor-gelap"); if (buang) _hentikanRekamDiam(true); }
async function selesaiSetor() {
  if (ST.selesai) return; ST.finalLama += ST.fin + " " + ST.sem; ST.fin = ST.sem = ""; _perbaruiSetor(); hentikanSetor(false);
  const d = Math.round((Date.now() - ST.t0) / 1000), total = ST.E.length, benar = ST.st.filter((s) => s === 1 && true).length - ST.st.filter((s, i) => s === 1 && ST.bantu[i]).length, persen = total ? Math.round((benar / total) * 100) : 0;
  const warna = (x) => { const s = ST.st[x.k]; return s === 1 ? (ST.bantu[x.k] ? "#ea580c" : "#15803d") : s === 2 ? "#dc2626" : s === 3 ? "#dc2626;text-decoration:underline wavy" : "#94a3b8"; };
  const html = ST.ayat.map((ay, ai) => `<p class="quran" style="margin:6px 0;font-size:21px;text-align:right;line-height:2.1">${ST.tampil.filter((x) => x.ai === ai).map((x) => `<span style="color:${warna(x)}">${escP(x.w)}</span>`).join(" ")} <span style="color:#94a3b8;font-size:15px">﴿${ay[2]}﴾</span></p>`).join("");
  const nSalah = ST.st.filter((s) => s === 2).length, nLewat = ST.st.filter((s) => s === 3).length, nBelum = ST.st.filter((s) => s === 0).length;
  $p("setor-isi").innerHTML = `<div class="kaca" style="border-radius:18px;padding:12px;text-align:center"><b style="font-size:30px;color:${persen >= 80 ? "#16a34a" : persen >= 50 ? "#d97706" : "#dc2626"}">${persen}%</b><small style="display:block;color:#5a5474">${benar} dari ${total} kata benar · ${escP(_rentangSetor(G.juzData[ST.juz], ST.mulai, ST.ayat.length))}</small>
      <div class="setor-ringkas"><span><b>${nSalah}</b>Salah Lalu Dibetulkan</span><span><b>${nLewat}</b>Terlewat</span><span><b>${nBelum}</b>Belum Dibaca</span><span><b>${ST.bantu.filter(Boolean).length}</b>Bantuan</span></div>
      <p id="setor-poin" style="margin:6px 0 0;font-size:12.5px;color:var(--tx)">${persen >= 80 ? "MasyaAllah, lancar!" : persen >= 50 ? "Lumayan, ulangi bagian yang merah" : "Murojaah lagi ya, lalu coba ulang"}</p></div>
    <div class="kaca" style="border-radius:18px;padding:10px 12px;margin-top:10px">${html}</div><p style="font-size:11px;color:#5a5474;margin:6px 0">Hijau = benar, merah = salah lalu dibetulkan atau terlewat (bergaris), jingga = dibantu, abu = belum terbaca.</p>
    <button class="tombol lebar" onclick="bukaSetor()">Coba Lagi</button>`;
  const blob = await _hentikanRekamDiam(false);
  let data = null, mime = null; if (blob && blob.size > 3000 && blob.size < 5.5e6) { data = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.onerror = () => ok(null); fr.readAsDataURL(blob); }); mime = blob.type; }
  if (d < ST.ayat.length * 3) return;
  const awal = ST.ayat[0], akhir = ST.ayat[ST.ayat.length - 1];
  kirim("setorSuara", { juz: ST.juz, n: ST.ayat.length, b: Math.max(0, benar), t: total, d, s: awal[1], a1: awal[2], a2: akhir[1] === awal[1] ? akhir[2] : awal[2], w: ST.mode, data, mime })
    .then((h) => { const el = $p("setor-poin"); if (el && h.poin) el.innerHTML += ` <b style="color:var(--c1b)">+${h.poin} poin klasemen</b>`; else if (el && h.batas) el.innerHTML += ` <small style="color:#5a5474">(poin setoran hari ini sudah penuh)</small>`; if (P.data && h.poin) P.data.rekap.p += h.poin; })
    .catch(() => {});
}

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
function mainDuel(id, juz) { tutupLembar(); G.duelId = id; G.mode = "duel"; aturanMulai(juz); }
async function duelSelesai(gugur) {
  const n = G.soal.length, b = G.jawab.filter(Boolean).length, d = Math.max(n * 2, Math.round((Date.now() - G.mulai) / 1000));
  kerangkaGame("Hasil Duel", `JUZ ${G.juz} · DUEL`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px"><p style="margin:0;color:#5a5474;font-weight:700">Menyimpan hasil…</p></div>`);
  let r = null, galat = ""; try { r = await kirim("duelMain", { id: G.duelId, n, b, d, gugur }); } catch (e) { galat = e.message; }
  const l = r && r.lawan, menang = l && (b > l.b || (b === l.b && d < l.d)), seri = l && b === l.b && d === l.d;
  kerangkaGame("Hasil Duel", `JUZ ${G.juz} · DUEL`, `<div class="kartu kaca masuk" style="text-align:center;padding:24px 14px">${icP(D.piala, gugur ? 2 : 3, 70, 24, 30)}
    <h3 style="margin:14px 0 4px;color:var(--tx)">${gugur ? "Duel Gugur" : !l ? "Menunggu Lawan" : seri ? "Seri!" : menang ? "Kamu Menang!" : "Lawan Menang"}</h3>
    <p style="margin:0;color:#5a5474;font-size:13px">Kamu ${gugur ? 0 : b}/${n} benar dalam ${d} detik${l ? ` · Lawan ${l.b}/${l.n} dalam ${l.d} detik` : ". Hasil akan terlihat setelah lawan bermain."}</p>${galat ? `<p style="color:#e11d48;font-size:12px">${escP(galat)}</p>` : ""}</div>
    <button class="tombol lebar" onclick="keluarGame();bukaDuel()">Kembali ke Duel</button>`);
  if (menang) { konfeti(160); bunyi(true); }
  G.mode = "harian";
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
