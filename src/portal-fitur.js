// ============================================================
//  PORTAL SANTRI — Jadwal Pelajaran · Kalender (Hijriah, Kaldik, Ujian) · Mutaba'ah Ibadah Harian
//  Data: /api/portal?b=jadwal | kalender | mutabaah (jadwal_pelajaran, kaldik_item, kv ujian:jadwal — sama dengan aplikasi guru & Portal Wali)
//  Mutaba'ah disimpan di kv "mutabaah:<YYYY-MM>" per santri (bitmask), hanya hari ini s.d. 2 hari lalu yang bisa diisi.
// ============================================================
const HARI_P = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN_H = ["Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir", "Rajab", "Sya'ban", "Ramadhan", "Syawal", "Dzulqa'dah", "Dzulhijjah"];
const tglWita = (n = 0) => new Date(Date.now() + 8 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const tglIndo = (t, hari) => { const d = new Date(t + "T00:00:00"); return `${hari ? HARI_P[d.getDay()] + ", " : ""}${d.getDate()} ${BULAN_P[d.getMonth()]} ${d.getFullYear()}`; };
// Hijriah Umm al-Qura (bisa selisih ±1 hari dari penetapan Kemenag — penanda, bukan acuan ibadah)
function hijriP(t) {
  try { const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { timeZone: "Asia/Makassar", day: "numeric", month: "numeric", year: "numeric" }).formatToParts(new Date(t + "T12:00:00+08:00"));
    const a = (k) => +p.find((x) => x.type === k).value; return `${a("day")} ${BULAN_H[a("month") - 1]} ${a("year")} H`; } catch (e) { return ""; }
}
const isiLembar = (html, diam) => { const el = $p("lembar") && $p("lembar").querySelector(".urut"); if (el) { el.classList.toggle("diam", !!diam); el.innerHTML = html; } }; // diam: tanpa animasi masuk (untuk pembaruan kecil)

// ════════════════════ JADWAL PELAJARAN ════════════════════
const JDW = { data: null, hari: "" };
async function bukaJadwal(hari) {
  if (!JDW.data) { lembar("Jadwal Pelajaran", `<p style="text-align:center;color:#5a5474">Memuat…</p>`); try { JDW.data = await api("jadwal"); } catch (e) { return isiLembar(`<p>${escP(e.message)}</p>`); } }
  else if (!hari) lembar("Jadwal Pelajaran", "");
  const d = JDW.data, ada = HARI_P.filter((h) => d.jadwal.some((x) => x.hari === h)), hariIni = HARI_P[new Date(tglWita() + "T00:00:00").getDay()];
  JDW.hari = hari || (ada.includes(hariIni) ? hariIni : ada[0] || hariIni);
  if (!d.jadwal.length) return isiLembar(`<div style="text-align:center;padding:20px 0">${icP(D.jam, 1, 56, 19, 25)}<p style="color:var(--tx);font-weight:800;margin:12px 0 4px">Jadwal belum tersedia</p><p style="color:#5a5474;font-size:13px;margin:0">Jadwal ${escP(d.kelas)} belum disusun di aplikasi guru.</p></div>`);
  const minggu = (x) => x.minggu === "ganjil" ? "Pekan Ganjil" : x.minggu === "genap" ? "Pekan Genap" : x.pekan ? `Pekan ke-${x.pekan}` : "";
  const isi = d.jadwal.filter((x) => x.hari === JDW.hari);
  isiLembar(`<p style="margin:0 0 10px;color:#5a5474;font-size:13px">${escP(d.kelas)}${JDW.hari === hariIni ? " · Hari ini" : ""}</p>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px">${ada.map((h) => `<button class="pegas" onclick="bukaJadwal('${h}')" style="flex:0 0 auto;border:0;border-radius:14px;padding:8px 14px;font-size:12.5px;font-weight:800;${JDW.hari === h ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 8px 14px -8px var(--c1b)" : "background:#fff;color:var(--tx)"}">${h}${h === hariIni ? " •" : ""}</button>`).join("")}</div>
    ${isi.map((x, i) => `<div class="kaca masuk" style="border-radius:18px;padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:center;animation-delay:${i * 0.04}s"><div style="text-align:center;min-width:54px"><b style="display:block;color:var(--c1b);font-size:14px">${x.mulai}</b><small style="color:#5a5474;font-size:11px">${x.selesai}</small></div><div style="flex:1;min-width:0;border-left:3px solid var(--c1a);padding-left:10px"><b style="display:block;color:var(--tx);font-size:14px">${escP(x.mapel)}</b><small style="color:#5a5474">${escP(x.guru)}${minggu(x) ? ` · ${minggu(x)}` : ""}</small></div></div>`).join("") || `<p style="text-align:center;color:#5a5474">Tidak ada pelajaran di hari ${JDW.hari}.</p>`}`);
}

// ════════════════════ KALENDER ════════════════════
const KAL = { data: null, bulan: "" };
async function bukaKalender(bln) {
  if (!KAL.data) { lembar("Kalender", `<p style="text-align:center;color:#5a5474">Memuat…</p>`); try { KAL.data = await api("kalender"); } catch (e) { return isiLembar(`<p>${escP(e.message)}</p>`); } }
  else if (!bln) lembar("Kalender", "");
  const d = KAL.data; KAL.bulan = bln || d.hariIni.slice(0, 7);
  const [y, m] = KAL.bulan.split("-").map(Number), akhir = new Date(y, m, 0).getDate(), awal = new Date(y, m - 1, 1).getDay();
  const geser = (n) => { const t = new Date(y, m - 1 + n, 1); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}`; };
  const acaraTgl = (t) => d.kaldik.filter((x) => x.dari <= t && x.sampai >= t), ujianTgl = (t) => d.ujian.filter((x) => x.tgl === t);
  let sel = ""; for (let i = 0; i < awal; i++) sel += "<span></span>";
  for (let t = 1; t <= akhir; t++) {
    const tg = `${KAL.bulan}-${String(t).padStart(2, "0")}`, ac = acaraTgl(tg), libur = ac.some((x) => /libur/i.test(x.jenis)), uj = ujianTgl(tg).length, hi = tg === d.hariIni, hj = hijriP(tg).split(" ")[0];
    sel += `<span style="height:44px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:13px;font-weight:800;position:relative;${hi ? "background:linear-gradient(150deg,var(--c1a),var(--c1b));color:#fff" : libur ? "background:#fee2e2;color:#b91c1c" : ac.length ? "background:var(--g3);color:var(--tx)" : "background:#fff;color:var(--tx)"}">${t}<small style="font-size:8.5px;font-weight:700;opacity:.7">${hj}</small>${uj ? `<i style="position:absolute;top:4px;right:4px;width:6px;height:6px;border-radius:50%;background:#f59e0b"></i>` : ""}</span>`;
  }
  const awalB = `${KAL.bulan}-01`, akhirB = `${KAL.bulan}-${String(akhir).padStart(2, "0")}`;
  const daftar = d.kaldik.filter((x) => x.dari <= akhirB && x.sampai >= awalB), ujB = d.ujian.filter((x) => x.tgl >= awalB && x.tgl <= akhirB);
  isiLembar(`<div class="kaca" style="border-radius:18px;padding:12px;text-align:center;margin-bottom:12px"><small style="color:#5a5474;font-weight:800">HARI INI</small><b style="display:block;color:var(--tx);font-size:15px">${tglIndo(d.hariIni, true)}</b><span style="color:var(--c2b);font-weight:800;font-size:13px">${hijriP(d.hariIni)}</span></div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="tutup-x" aria-label="Bulan sebelumnya" onclick="bukaKalender('${geser(-1)}')">‹</button><b style="color:var(--tx)">${BULAN_P[m - 1]} ${y}</b><button class="tutup-x" aria-label="Bulan berikutnya" onclick="bukaKalender('${geser(1)}')">›</button></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;font-size:10.5px;font-weight:800;color:#5a5474;text-align:center;margin-bottom:5px">${HARI_P.map((h) => `<span>${h === "Ahad" ? "Ahd" : h.slice(0, 3)}</span>`).join("")}</div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">${sel}</div>
    <p style="font-size:10.5px;color:#5a5474;margin:8px 0 12px">Merah = libur · Warna lembut = agenda · Titik oranye = ujian · Angka kecil = tanggal Hijriah (bisa selisih 1 hari dari penetapan Kemenag)</p>
    ${ujB.length ? `<p class="judul-bag" style="margin:0 0 6px">Ujian Bulan Ini</p>${ujB.map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:6px;display:flex;gap:10px;align-items:center"><span class="ic ic3" style="width:34px;height:34px;border-radius:12px;font-size:12px;font-weight:800">${+x.tgl.slice(8)}</span><div style="flex:1;min-width:0"><b style="display:block;color:var(--tx);font-size:13px">${escP(x.mapel)}</b><small style="color:#5a5474">${escP(x.judul)} · ${x.jam}</small></div></div>`).join("")}` : ""}
    <p class="judul-bag" style="margin:8px 0 6px">Agenda Bulan Ini</p>${daftar.map((x) => `<div class="kaca" style="border-radius:14px;padding:10px 12px;margin-bottom:6px"><b style="display:block;color:${/libur/i.test(x.jenis) ? "#b91c1c" : "var(--tx)"};font-size:13px">${escP(x.judul)}</b><small style="color:#5a5474">${tglIndo(x.dari)}${x.sampai !== x.dari ? " – " + tglIndo(x.sampai) : ""}</small></div>`).join("") || `<p style="color:#5a5474;font-size:13px">Tidak ada agenda.</p>`}`);
}

// ════════════════════ MUTABA'AH IBADAH HARIAN ════════════════════
// bawaan 12 amal (bit 0-11); admin bisa menambah indikator baru (bit 14-29) lewat menu Portal Santri → Indikator Mutaba'ah
const AMAL_BAWAAN = ["Sholat Subuh", "Sholat Dzuhur", "Sholat Ashar", "Sholat Maghrib", "Sholat Isya", "Tilawah Al-Qur'an", "Murojaah Hafalan", "Dzikir Pagi", "Dzikir Petang", "Sholat Dhuha", "Qiyamul Lail", "Berbakti & Membantu"].map((n, b) => ({ b, n }));
let AMAL = AMAL_BAWAAN;
const HP_BIT = 4096 | 8192;
const MTB = { tgl: "", isi: {}, bulan: "" };
const hitungBit = (m) => AMAL.filter((a) => m & (1 << a.b)).length;
async function bukaMutabaah(tgl) {
  MTB.tgl = tgl || tglWita(); const bln = MTB.tgl.slice(0, 7);
  if (!tgl) lembar("Mutaba'ah Harian", `<p style="text-align:center;color:#5a5474">Memuat…</p>`);
  if (MTB.bulan !== bln || !tgl) { try { const d = await api("mutabaah", { bulan: bln }); MTB.isi = d.isi || {}; MTB.bulan = bln; AMAL = d.amal && d.amal.length ? d.amal : AMAL_BAWAAN; } catch (e) { return isiLembar(`<p>${escP(e.message)}</p>`); } }
  gambarMutabaah(!!tgl);
}
function gambarMutabaah(diam) {
  const boleh = [tglWita(), tglWita(-1), tglWita(-2)], m = +MTB.isi[MTB.tgl.slice(8, 10)] || 0, n = hitungBit(m), persen = Math.round((n / AMAL.length) * 100);
  const [y, bl] = MTB.bulan.split("-").map(Number), akhir = new Date(y, bl, 0).getDate();
  let total = 0, hariIsi = 0; for (let t = 1; t <= akhir; t++) { const v = +MTB.isi[String(t).padStart(2, "0")] || 0; if (v) { hariIsi++; total += hitungBit(v); } }
  isiLembar(`<p style="margin:0 0 10px;color:#5a5474;font-size:13px">Catat amal harianmu dengan jujur. Hanya kamu dan ustadz yang melihat. Bisa diisi untuk hari ini dan 2 hari sebelumnya.</p>
    <div style="display:flex;gap:6px;margin-bottom:12px">${boleh.slice().reverse().map((t) => `<button class="pegas" onclick="bukaMutabaah('${t}')" style="flex:1;border:0;border-radius:14px;padding:8px 4px;font-size:12px;font-weight:800;${MTB.tgl === t ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b));box-shadow:0 8px 14px -8px var(--c1b)" : "background:#fff;color:var(--tx)"}">${t === boleh[0] ? "Hari Ini" : t === boleh[1] ? "Kemarin" : HARI_P[new Date(t + "T00:00:00").getDay()]}<small style="display:block;font-size:10px;opacity:.85">${+t.slice(8)} ${BULAN_P[+t.slice(5, 7) - 1].slice(0, 3)}</small></button>`).join("")}</div>
    <div class="kaca" style="border-radius:18px;padding:12px;margin-bottom:10px;display:flex;gap:12px;align-items:center"><div style="width:58px;height:58px;border-radius:50%;background:conic-gradient(var(--c4b) 0 ${persen}%,rgba(0,0,0,.08) ${persen}% 100%);display:flex;align-items:center;justify-content:center"><b style="width:46px;height:46px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--tx)">${n}/${AMAL.length}</b></div><div><b style="color:var(--tx);font-size:14px">${n === AMAL.length ? "MasyaAllah, lengkap!" : n >= AMAL.length * 0.66 ? "Bagus, sedikit lagi" : "Ayo lengkapi amalanmu"}</b><small style="display:block;color:#5a5474">${tglIndo(MTB.tgl, true)}</small></div></div>
    <div class="grid2">${AMAL.map(({ n: nama, b: i }) => { const ok = m & (1 << i); return `<button class="pegas" onclick="ubahAmal(${i})" style="border:0;border-radius:16px;padding:11px 10px;display:flex;gap:8px;align-items:center;text-align:left;font-size:12.5px;font-weight:800;${ok ? "color:#fff;background:linear-gradient(150deg,var(--c4a),var(--c4b));box-shadow:0 8px 14px -8px var(--c4b)" : "background:#fff;color:var(--tx)"}"><span style="width:22px;height:22px;border-radius:8px;flex:0 0 22px;display:flex;align-items:center;justify-content:center;${ok ? "background:rgba(255,255,255,.3)" : "border:2px solid rgba(0,0,0,.15)"}">${ok ? "✓" : ""}</span>${nama}</button>`; }).join("")}</div>
    <p class="judul-bag" style="margin:14px 0 6px">Penggunaan HP</p>
    <div class="kaca" style="border-radius:18px;padding:12px"><p style="margin:0 0 8px;font-size:13px;color:var(--tx);font-weight:700">Berapa lama kamu memakai HP ${MTB.tgl === boleh[0] ? "hari ini" : "hari itu"} (selain untuk belajar)? Jawab dengan jujur.</p>
      <div class="grid2">${[[false, "2 Jam atau Kurang"], [true, "Lebih dari 2 Jam"]].map(([lebih, n]) => { const pilih = (m & 4096) && !!(m & 8192) === lebih; return `<button class="pegas" onclick="pilihHp(${lebih})" style="border:0;border-radius:14px;padding:11px 8px;font-size:12.5px;font-weight:800;${pilih ? `color:#fff;background:linear-gradient(150deg,${lebih ? "#fb923c,#ea580c" : "var(--c4a),var(--c4b)"})` : "background:#fff;color:var(--tx)"}">${pilih ? "✓ " : ""}${n}</button>`; }).join("")}</div>
      ${m & 4096 && m & 8192 ? `<p style="margin:8px 0 0;font-size:12px;color:#9a3412">Terima kasih sudah jujur. Besok coba kurangi ya, ganti dengan murojaah atau membaca.</p>` : ""}
      <div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.04)"><p class="quran" style="margin:0;font-size:19px;text-align:right;line-height:2">وَإِيَّاكُمْ وَالْكَذِبَ، فَإِنَّ الْكَذِبَ يَهْدِي إِلَى الْفُجُورِ، وَإِنَّ الْفُجُورَ يَهْدِي إِلَى النَّارِ</p><p style="margin:4px 0 0;font-size:12px;color:var(--tx)">"Jauhilah dusta, karena dusta membawa kepada kejahatan, dan kejahatan membawa ke neraka. Seseorang terus berdusta dan memilih dusta hingga dicatat di sisi Allah sebagai pendusta."</p><small style="color:#5a5474">HR. Bukhari no. 6094 dan Muslim no. 2607, dari Ibnu Mas'ud radhiyallahu 'anhu</small></div></div>
    <div class="kaca" style="border-radius:18px;padding:12px;margin-top:12px;display:flex;justify-content:space-around;text-align:center"><div><b style="font-size:18px;color:var(--c1b)">${hariIsi}</b><small style="display:block;color:#5a5474;font-size:11px">Hari Terisi</small></div><div><b style="font-size:18px;color:var(--c4b)">${total}</b><small style="display:block;color:#5a5474;font-size:11px">Amal Bulan Ini</small></div><div><b style="font-size:18px;color:var(--c3b)">${hariIsi ? Math.round((total / (hariIsi * AMAL.length)) * 100) : 0}%</b><small style="display:block;color:#5a5474;font-size:11px">Rata-rata</small></div></div>`, diam);
}
const _mtbT = {};
function simpanMtb(m) { const k = MTB.tgl.slice(8, 10); MTB.isi[k] = m; gambarMutabaah(true); const tgl = MTB.tgl; clearTimeout(_mtbT[tgl]); _mtbT[tgl] = setTimeout(() => kirim("mutabaah", { tgl, m }).catch((e) => toastP("Belum tersimpan: " + e.message)), 700); }
function pilihHp(lebih) { const m = ((+MTB.isi[MTB.tgl.slice(8, 10)] || 0) & ~HP_BIT) | 4096 | (lebih ? 8192 : 0); getar(12); simpanMtb(m); }
function ubahAmal(i) {
  const k = MTB.tgl.slice(8, 10), m = (+MTB.isi[k] || 0) ^ (1 << i); MTB.isi[k] = m; getar(12);
  if (hitungBit(m) === AMAL.length) toastP("MasyaAllah, amal hari ini lengkap");
  gambarMutabaah(true);
  const tgl = MTB.tgl; clearTimeout(_mtbT[tgl]); _mtbT[tgl] = setTimeout(() => kirim("mutabaah", { tgl, m }).catch((e) => toastP("Belum tersimpan: " + e.message)), 700);
}
