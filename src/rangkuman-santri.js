// ============================================================
//  RANGKUMAN SANTRI — ringkasan Portal Santri per ruang (menu Kepegawaian → Rangkuman Santri)
//  Yang boleh melihat: admin utama + nama di kv "rangkuman:akses" {nama:[…]} (diatur admin di halaman ini).
//  Bawaan: Putra = Ryan Nugroho, Ust Adli, Ust Yusuf, Ust Fauzan, Ust Amin · Putri = Ust. Melda, Ust. Nurul Mizaniah, Ust. Dewi Susilawati.
//  Data dibaca dari kv Portal Santri (muroj:rekap, muroj:h:<tgl>, mutabaah:<bln>, portal:akun, muroj:rekam) — hanya baca.
//  Uji coba: Portal Santri (ujiToken), Portal Wali (ujiWali, santri contoh 3 jam), layar AOC uji coba.
// ============================================================
const RKS = { tab: "musyrif", saring: "semua", cari: "", buka: "", kelas: "", data: null, lingkup: "pekan" };
const RS_BAWAAN = { Pa: ["Ryan Nugroho", "Nur Adli Zal Farizi", "Yusuf Duwi Ramadhan", "Fauzan", "Muhammad Amin Aziz"], Pi: ["Melda Nurhamna", "Nurul Mizaniah", "Dewi Susilawati"], A: [] };
const RS_WARNA = { Pa: ["#1d4ed8", "#0ea5e9", "#1e3a8a"], Pi: ["#db2777", "#a855f7", "#831843"], A: ["#16a34a", "#0d9488", "#14532d"] };
const _rsNama = (n) => String(n || "").split(",")[0].toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const _rsRuang = () => STATE.ruang || "Pa";
const _rsE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _rsHari = (n = 0) => new Date(Date.now() + 8 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
function _rsDaftarAkses(r = _rsRuang()) { try { const c = JSON.parse(localStorage.getItem("rangkuman:akses:" + r) || "null"); if (Array.isArray(c)) return c; } catch (e) {} return RS_BAWAAN[r] || []; }
function _rsAksesPenuh() { if (typeof isAdmin === "function" && isAdmin()) return true; const n = _rsNama(STATE.guruNama); return !!n && _rsDaftarAkses().map(_rsNama).includes(n); }
// musyrif halaqah (Data Halaqah) juga boleh membuka, tetapi hanya melihat santri halaqahnya (Mode Musyrif, src/rangkuman-musyrif.js)
function bolehRangkuman() { return _rsAksesPenuh() || (typeof _rmMusyrifSaya === "function" && _rmMusyrifSaya()); }
async function _rsKv(k) { if (k === "portal:akun") return (await _kvServer("baca", { kunci: k })).isi || {}; /* tidak bisa dibaca anon sejak 24 Des 2026 */ const { data } = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", k).maybeSingle(); return (data && data.nilai) || {}; }

async function renderRangkumanSantriInit() {
  const root = qs("rangkuman-santri-root"); if (!root) return;
  _rsGaya(); root.innerHTML = loadingHTML();
  try {
    RKS.musyrifSaja = "";
    const [akses, hqKv] = await Promise.all([_rsKv("rangkuman:akses"), _rsKv("musyrif:halaqah")]);
    if (typeof _rmSimpanMusyrif === "function" && Array.isArray(hqKv.h)) _rmSimpanMusyrif(_rsRuang(), hqKv.h);
    if (Array.isArray(akses.nama)) localStorage.setItem("rangkuman:akses:" + _rsRuang(), JSON.stringify(akses.nama));
    if (!bolehRangkuman()) { root.innerHTML = `<div class="card empty-state">🔒 Rangkuman Santri hanya untuk ustadz/ustadzah yang diberi akses oleh admin.</div>`; if (typeof renderSidebar === "function") renderSidebar(); return; }
    const t14 = [...Array(14)].map((_, i) => _rsHari(13 - i)), bln = _rsHari().slice(0, 7);
    const blnLalu = t14[0].slice(0, 7);
    const [setorP, akun, rekap, atur, mtb, rekam, kelas, siswa, mtbLalu, ...harian] = await Promise.all([_rsSetorPoin(supa), _rsKv("portal:akun"), _rsKv("muroj:rekap"), _rsKv("portal:atur"), _rsKv("mutabaah:" + bln), _rsKv("muroj:rekam"),
      supa.from("kelas").select("id,nama_kelas"), supa.from("siswa").select("id,nama,kelas_id,status_aktif,no_wa_ayah,no_wa_ibu").order("nama"), blnLalu !== bln ? _rsKv("mutabaah:" + blnLalu) : Promise.resolve({}), ...t14.map((t) => _rsKv("muroj:h:" + t))]);
    const nk = Object.fromEntries((kelas.data || []).map((k) => [k.id, k.nama_kelas]));
    const amal = (Array.isArray(atur.amal) && atur.amal.length ? atur.amal : [...Array(12)].map((_, b) => ({ b, n: ["Sholat Subuh", "Sholat Dzuhur", "Sholat Ashar", "Sholat Maghrib", "Sholat Isya", "Tilawah Al-Qur'an", "Murojaah Hafalan", "Dzikir Pagi", "Dzikir Petang", "Sholat Dhuha", "Qiyamul Lail", "Berbakti & Membantu"][b] }))).filter((a) => !a.mati && a.b < 12);
    const hariBerjalan = +_rsHari().slice(8, 10), kemarin = _rsHari(1), hariIni = _rsHari();
    const santri = (siswa.data || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => {
      const rk = rekap[s.id] || {}, a = akun[s.id] || {}, spS = setorP[s.id] || {};
      // hn/hp = murojaah harian TANPA setor suara (kunci "id|juz"; setor suara = "id|juz|s…"), ts = waktu semua catatan hari itu
      const per = t14.map((t, i) => { let p = 0, n = 0, hn = 0, hp = 0; const ts = []; Object.entries(harian[i]).forEach(([k, v]) => { const x = k.split("|"); if (x[0] === s.id) { p += +v.p || 0; n++; ts.push(+v.t || 0); if (!x[2]) { hn++; hp += +v.p || 0; } } }); return { t, p: hp, n: hn, hn, hp, ts }; }); // p/n = murojaah saja (setor suara tidak dihitung)
      const aktif14 = per.filter((x) => x.n).length, aktif7 = per.slice(7).filter((x) => x.n).length, poin7 = per.slice(7).reduce((t, x) => t + x.p, 0), poin14 = per.reduce((t, x) => t + x.p, 0);
      let isiMtb = 0; Object.values(mtb[s.id] || {}).forEach((m) => { amal.forEach((am) => { if (+m & (1 << am.b)) isiMtb++; }); });
      const mtbPersen = amal.length && hariBerjalan ? Math.min(100, Math.round((100 * isiMtb) / (amal.length * hariBerjalan))) : 0;
      const rkm = Object.values(rekam).filter((x) => x && x.sid === s.id && x.n), musabaqah = rkm.length ? Math.round(rkm.reduce((t, x) => t + (+x.n.tot || 0), 0) / rkm.length) : null;
      return { id: s.id, nama: s.nama, kelas: nk[s.kelas_id], wa: [s.no_wa_ayah, s.no_wa_ibu].find((x) => x && String(x).replace(/\D/g, "").length >= 9) || "", masuk: !!a.h,
        p: Math.max(0, (+rk.p || 0) - (+spS.p || 0)), pg: a.pg || "", streak: rk.th === hariIni || rk.th === kemarin ? +rk.s || 0 : 0, tepat: rk.n ? Math.round((100 * (rk.b || 0)) / rk.n) : null, nSoal: +rk.n || 0, juz: (rk.lj || []).length, keluar: +rk.kk || 0,
        aktif14, aktif7, poin7, poin14, per, mtbPersen, musabaqah, tLatih: +rk.t || 0, akunT: +a.t || 0, rekamTgl: [...new Set(Object.values(rekam).filter((x) => x && x.sid === s.id).map((x) => x.tgl))],
        // mutaba'ah per hari (jumlah amalan dicentang) untuk 14 hari, null = belum diisi
        mtbHari: t14.map((t) => { const sumber = t.slice(0, 7) === bln ? mtb : mtbLalu, m = ((sumber || {})[s.id] || {})[t.slice(8, 10)]; return m == null ? null : amal.filter((am) => +m & (1 << am.b)).length; }) };
    });
    const mtbAmal = amal.map((am) => { let n = 0; santri.forEach((s) => Object.values(mtb[s.id] || {}).forEach((m) => { if (+m & (1 << am.b)) n++; })); return { n: am.n, persen: santri.length && hariBerjalan ? Math.round((100 * n) / (santri.length * hariBerjalan)) : 0 }; });
    RKS.data = { santri, t14, mtbAmal, amal };
    if (!_rsAksesPenuh() && typeof _rmBatasiMusyrif === "function") { await _rmBatasiMusyrif(); if (!["musyrif", "santri", "ringkas", "peringkat", "teladan", "perhatian"].includes(RKS.tab)) RKS.tab = "musyrif"; }
    _rsGambar();
  } catch (e) { root.innerHTML = `<div class="card empty-state">Gagal memuat rangkuman: ${_rsE(e.message)}</div>`; }
}

// ── penilaian: teladan & perlu nasihat ──
function _rsAlasan(s) {
  const a = [];
  if (!s.masuk) a.push(["Belum pernah masuk Portal Santri", 3]);
  else if (!s.aktif14) a.push(["Tidak murojaah 14 hari terakhir", 3]);
  else if (s.aktif14 <= 2) a.push([`Jarang murojaah (${s.aktif14} dari 14 hari)`, 2]);
  if (s.nSoal >= 20 && s.tepat != null && s.tepat < 60) a.push([`Ketepatan hafalan rendah (${s.tepat}%)`, 2]);
  if (s.keluar >= 3) a.push([`Sering keluar aplikasi saat murojaah (${s.keluar} kali)`, 2]);
  if (s.masuk && s.mtbPersen < 30) a.push([`Mutaba'ah jarang diisi (${s.mtbPersen}%)`, 1]);
  if (s.musabaqah != null && s.musabaqah < 60) a.push([`Nilai Musabaqah perlu ditingkatkan (${s.musabaqah})`, 1]);
  return a;
}
const _rsTeladan = (s) => s.aktif14 >= 6 && (s.tepat == null || s.tepat >= 80) && s.keluar < 3;
function _rsPesan(s, alasan) {
  const pgl = _rsRuang() === "Pi" ? "Ananda" : "Ananda";
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\n${pgl} ${s.nama}, semoga Allah selalu menjaga hafalanmu. Ustadz/ustadzah memperhatikan beberapa hal di Portal Santri:\n${alasan.map((x) => "- " + x[0]).join("\n")}\n\nYuk luangkan waktu sedikit setiap hari untuk murojaah, walau hanya 10 soal. Rasulullah shallallahu 'alaihi wasallam bersabda: amalan yang paling dicintai Allah adalah yang rutin walaupun sedikit (HR. Bukhari dan Muslim).\n\nKami yakin ${pgl} bisa. Semangat!`;
}

function _rsGambar() {
  const root = qs("rangkuman-santri-root"); if (!root || !RKS.data) return;
  const r = _rsRuang(), [w1, w2, w3] = RS_WARNA[r] || RS_WARNA.Pa, { santri } = RKS.data;
  const pilih = RKS.kelas ? santri.filter((s) => s.kelas === RKS.kelas) : santri;
  const kelasList = [...new Set(santri.map((s) => s.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  const masuk = pilih.filter((s) => s.masuk).length, aktifPekan = pilih.filter((s) => s.aktif7).length, tepatL = pilih.filter((s) => s.tepat != null), rataTepat = tepatL.length ? Math.round(tepatL.reduce((t, s) => t + s.tepat, 0) / tepatL.length) : 0;
  const perlu = pilih.map((s) => ({ s, a: _rsAlasan(s) })).filter((x) => x.a.length).sort((x, y) => y.a.reduce((t, z) => t + z[1], 0) - x.a.reduce((t, z) => t + z[1], 0));
  const teladan = pilih.filter(_rsTeladan).sort((a, b) => b.poin14 - a.poin14);
  root.style.setProperty("--rs1", w1); root.style.setProperty("--rs2", w2); root.style.setProperty("--rs3", w3);
  root.innerHTML = `<div class="rs-kepala rs-muncul"><div class="rs-kepala-isi"><div class="rs-sub">PORTAL SANTRI · ${_rsE({ A: "PAKET A", Pa: "PAKET B & C PUTRA", Pi: "PAKET B & C PUTRI" }[r] || "")}</div><h2>📊 Rangkuman Santri</h2><p>Murojaah, mutaba'ah, peringkat, dan santri yang perlu perhatian. Data 14 hari terakhir, diperbarui setiap halaman dibuka.</p></div>
      <div class="rs-bulat"><i></i><i></i><i></i></div></div>
    <div class="rs-kls"${RKS.tab === "musyrif" ? ' style="display:none"' : ""}>${["", ...kelasList].map((k) => `<button class="${RKS.kelas === k ? "on" : ""}" onclick="RKS.kelas='${_rsE(k)}';_rsGambar()">${k ? _rsE(k) : "Semua Kelas"}</button>`).join("")}</div>
    <div class="rs-stat">${[["👥", "Santri", pilih.length, ""], ["🔓", "Sudah Masuk Portal", masuk, pilih.length ? Math.round((100 * masuk) / pilih.length) + "%" : ""], ["📖", "Aktif Pekan Ini", aktifPekan, pilih.length ? Math.round((100 * aktifPekan) / pilih.length) + "%" : ""], ["🎯", "Rata-rata Ketepatan", rataTepat + "%", ""]].map(([i, n, v, k], j) => `<div class="card rs-st rs-muncul" style="animation-delay:${j * 70}ms"><span class="rs-ik">${i}</span><div><small>${n}</small><b data-angka="${String(v).replace(/\D/g, "")}">${v}</b>${k ? `<em>${k}</em>` : ""}</div></div>`).join("")}</div>
    <div class="rs-tab">${[["musyrif", "🧑‍🏫 Pantauan Musyrif"], ...(typeof isAdmin === "function" && isAdmin() ? [["halaqah", "📗 Data Halaqah"]] : []), ["santri", "👥 Daftar Santri"], ["ringkas", "📈 Grafik"], ["peringkat", "🏆 Peringkat"], ["teladan", `🌟 Santri Teladan (${teladan.length})`], ["perhatian", `🤲 Perlu Nasihat (${perlu.length})`], ["uji", "🧪 Uji Coba"], ...(typeof isAdmin === "function" && isAdmin() ? [["akses", "🔒 Akses"]] : [])].filter(([k]) => !RKS.musyrifSaja || ["musyrif", "santri", "ringkas", "peringkat", "teladan", "perhatian"].includes(k)).map(([k, l]) => `<button class="${RKS.tab === k ? "on" : ""}" onclick="RKS.tab='${k}';_rsGambar()">${l}</button>`).join("")}</div>
    <div id="rs-isi" class="rs-muncul">${RKS.tab === "halaqah" ? (typeof _dhIsi === "function" ? _dhIsi() : "") : RKS.tab === "musyrif" ? (typeof _rmIsi === "function" ? _rmIsi() : "") : RKS.tab === "santri" ? _rsDaftar(pilih) : RKS.tab === "ringkas" ? _rsRingkas(pilih) : RKS.tab === "peringkat" ? _rsPeringkat(pilih) : RKS.tab === "teladan" ? _rsDaftarTeladan(teladan) : RKS.tab === "perhatian" ? _rsPerhatian(perlu) : RKS.tab === "uji" ? _rsUji() : _rsAkses()}</div>`;
  root.querySelectorAll("[data-angka]").forEach((el) => _rsHitungNaik(el));
  if (RKS.tab === "uji") _rsMuatAoc();
  if ((RKS.tab === "musyrif" || RKS.tab === "halaqah") && typeof _rmSetelahGambar === "function") _rmSetelahGambar();
  if (RKS.tab === "santri" && RKS._fokus) { const c = document.getElementById("rs-cari"); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } RKS._fokus = false; }
}
// ── Daftar Santri: siapa yang sudah terdaftar, progres harian per santri & gabungan ──
const _rsTglPanjang = (t) => { const d = new Date(t + "T00:00:00Z"); return ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"][d.getUTCDay()] + ", " + d.getUTCDate() + " " + ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][d.getUTCMonth()]; };
function _rsDaftar(pilih) {
  const { t14, amal } = RKS.data, iH = t14.length - 1, daftar = pilih.filter((s) => s.masuk);
  const murHari = pilih.filter((s) => s.per[iH].n).length, mtbHari = pilih.filter((s) => s.mtbHari[iH] != null).length;
  const gabung = t14.map((t, i) => ({ t, mur: pilih.filter((s) => s.per[i].n).length, poin: pilih.reduce((x, s) => x + s.per[i].p, 0), mtb: pilih.filter((s) => s.mtbHari[i] != null).length })).reverse();
  const dasar = Math.max(1, daftar.length);
  const saring = pilih.filter((s) => (RKS.saring === "daftar" ? s.masuk : RKS.saring === "belum" ? !s.masuk : true) && (!RKS.cari || s.nama.toLowerCase().includes(RKS.cari.toLowerCase())))
    .sort((a, b) => (b.masuk - a.masuk) || (b.per[iH].n ? 1 : 0) - (a.per[iH].n ? 1 : 0) || b.poin7 - a.poin7 || a.nama.localeCompare(b.nama));
  const kotak = (s) => t14.map((t, i) => { const m = s.per[i].n, u = s.mtbHari[i] != null; return `<i class="${m ? "m" : u ? "u" : ""}" title="${_rsTglPanjang(t)}: ${m ? "murojaah " + s.per[i].p + " poin" : "tidak murojaah"}${u ? ", mutaba'ah diisi" : ""}"></i>`; }).join("");
  const rinci = (s) => `<div class="rsd-rinci">
      <div class="rsd-angka"><span><b>${s.p}</b>Total Poin</span><span><b>${s.aktif14}</b>Hari Aktif (14 hari)</span><span><b>${s.streak}</b>Hari Beruntun</span><span><b>${s.tepat != null ? s.tepat + "%" : "-"}</b>Ketepatan</span><span><b>${s.juz}</b>Juz Tuntas</span><span><b>${s.mtbPersen}%</b>Mutaba'ah Bulan Ini</span></div>
      <table class="rsd-tabel"><thead><tr><th>Tanggal</th><th>Murojaah</th><th>Mutaba'ah</th></tr></thead><tbody>${t14.map((t, i) => [t, i]).reverse().map(([t, i]) => `<tr><td>${_rsTglPanjang(t)}${i === iH ? " <em>hari ini</em>" : ""}</td><td>${s.per[i].n ? `<span class="rsd-ya">✓ ${s.per[i].p} poin</span>` : '<span class="rsd-tidak">Belum</span>'}</td><td>${s.mtbHari[i] != null ? `<span class="rsd-ya">✓ ${s.mtbHari[i]} dari ${amal.length} amalan</span>` : '<span class="rsd-tidak">Belum diisi</span>'}</td></tr>`).join("")}</tbody></table></div>`;
  return `<div class="rsd-hariini card rs-kartu"><h4>📅 Hari Ini · ${_rsTglPanjang(t14[iH])}</h4>
      <div class="rsd-tiga">
        <div><b data-angka="${daftar.length}">${daftar.length}</b><span>dari ${pilih.length} santri<br><strong>sudah daftar Portal</strong></span></div>
        <div><b data-angka="${murHari}">${murHari}</b><span>santri<br><strong>sudah murojaah</strong></span></div>
        <div><b data-angka="${mtbHari}">${mtbHari}</b><span>santri<br><strong>sudah isi mutaba'ah</strong></span></div>
      </div></div>
    <div class="card rs-kartu"><h4>👥 Gabungan Semua Santri · 14 Hari Terakhir</h4><small>Panjang garis = berapa persen santri yang sudah daftar ikut murojaah hari itu</small>
      ${gabung.map((g, i) => `<div class="rsd-hari${i === 0 ? " kini" : ""}"><span class="rsd-tgl">${_rsTglPanjang(g.t)}</span><div class="rsd-garis"><i style="width:${Math.min(100, (100 * g.mur) / dasar)}%"></i></div><span class="rsd-ket"><b>${g.mur}</b> murojaah · <b>${g.mtb}</b> mutaba'ah · ${g.poin} poin</span></div>`).join("")}</div>
    <div class="card rs-kartu"><h4>📋 Daftar Santri</h4><small>Ketuk nama santri untuk melihat progres hariannya.</small>
      <div class="rsd-alat"><input id="rs-cari" class="rsd-cari" placeholder="🔎 Cari nama santri" value="${_rsE(RKS.cari)}" oninput="clearTimeout(window._rsCariT);const v=this.value;window._rsCariT=setTimeout(()=>{RKS.cari=v;RKS._fokus=true;_rsGambar()},300)">
        <div class="rs-kls kecil">${[["semua", "Semua (" + pilih.length + ")"], ["daftar", "✓ Sudah Daftar (" + daftar.length + ")"], ["belum", "Belum Daftar (" + (pilih.length - daftar.length) + ")"]].map(([k, l]) => `<button class="${RKS.saring === k ? "on" : ""}" onclick="RKS.saring='${k}';_rsGambar()">${l}</button>`).join("")}</div></div>
      <div class="rsd-leg"><span><i class="m"></i>Murojaah</span><span><i class="u"></i>Hanya Mutaba'ah</span><span><i></i>Tidak Ada</span><span style="margin-left:auto">← 14 hari lalu · hari ini →</span></div>
      ${saring.length ? saring.map((s) => `<div class="rsd-santri${RKS.buka === s.id ? " buka" : ""}"><button class="rsd-baris" onclick="RKS.buka=RKS.buka==='${s.id}'?'':'${s.id}';_rsGambar()">
          <div class="rsd-nm"><b>${_rsE(s.nama)}</b><small>${_rsE(s.kelas)} · ${s.masuk ? `<span class="rsd-lencana ya">✓ Sudah Daftar</span>` : `<span class="rsd-lencana">Belum Daftar</span>`}${s.masuk ? ` · hari ini ${s.per[iH].n ? "✓ murojaah" : "belum murojaah"}` : ""}</small></div>
          <div class="rsd-kotak">${kotak(s)}</div><span class="rsd-panah">${RKS.buka === s.id ? "▲" : "▼"}</span></button>
          ${RKS.buka === s.id ? rinci(s) : ""}</div>`).join("") : `<p class="rs-kosong">Tidak ada santri yang cocok.</p>`}</div>`;
}
function _rsHitungNaik(el) { const akhir = +el.dataset.angka || 0, suf = el.textContent.replace(/[\d.]/g, ""), t0 = performance.now(); if (!akhir) return; const f = (t) => { const k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(akhir * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

// ── Ringkasan: grafik ──
function _rsRingkas(pilih) {
  const { t14, mtbAmal } = RKS.data, hari = t14.map((t, i) => ({ t, n: pilih.filter((s) => s.per[i].n).length, p: pilih.reduce((x, s) => x + s.per[i].p, 0) })), maks = Math.max(4, ...hari.map((h) => h.n));
  const HR = ["Ahd", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const kolom = `<svg viewBox="0 0 420 170" class="rs-svg">${[0, 0.5, 1].map((g) => `<line x1="24" x2="416" y1="${140 - g * 120}" y2="${140 - g * 120}" class="rs-grid"/><text x="18" y="${144 - g * 120}" class="rs-sumbu" text-anchor="end">${Math.round(maks * g)}</text>`).join("")}
    ${hari.map((h, i) => { const x = 30 + i * 28, tg = (120 * h.n) / maks; return `<rect x="${x}" y="${140 - tg}" width="18" height="${Math.max(tg, 1.5)}" rx="5" class="rs-batang" style="animation-delay:${i * 45}ms"><title>${h.t}: ${h.n} santri, ${h.p} poin</title></rect>${h.n ? `<text x="${x + 9}" y="${135 - tg}" class="rs-nilai" text-anchor="middle">${h.n}</text>` : ""}<text x="${x + 9}" y="156" class="rs-sumbu" text-anchor="middle">${+h.t.slice(8)}</text><text x="${x + 9}" y="167" class="rs-sumbu kecil" text-anchor="middle">${HR[new Date(h.t + "T00:00").getDay()]}</text>`; }).join("")}</svg>`;
  // donut keaktifan
  const grup = [["Rutin (6+ hari)", pilih.filter((s) => s.aktif14 >= 6).length, "var(--rs1)"], ["Kadang (1–5 hari)", pilih.filter((s) => s.aktif14 >= 1 && s.aktif14 < 6).length, "var(--rs2)"], ["Tidak Aktif", pilih.filter((s) => s.masuk && !s.aktif14).length, "#f59e0b"], ["Belum Masuk", pilih.filter((s) => !s.masuk).length, "#cbd5e1"]];
  const tot = Math.max(1, pilih.length); let sudut = 0;
  const donut = `<svg viewBox="0 0 120 120" class="rs-donut">${grup.map(([n, v, c], i) => { const pj = (v / tot) * 289; const el = `<circle r="46" cx="60" cy="60" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="${pj} 289" stroke-dashoffset="${-sudut}" class="rs-cincin" style="animation-delay:${i * 120}ms"><title>${n}: ${v}</title></circle>`; sudut += pj; return el; }).join("")}<text x="60" y="58" text-anchor="middle" class="rs-donut-b">${pilih.length ? Math.round((100 * (grup[0][1] + grup[1][1])) / tot) : 0}%</text><text x="60" y="72" text-anchor="middle" class="rs-sumbu">aktif</text></svg>`;
  // per kelas
  const kls = [...new Set(pilih.map((s) => s.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0)).map((k) => { const d = pilih.filter((s) => s.kelas === k); return { k, n: d.length, aktif: Math.round((100 * d.filter((s) => s.aktif7).length) / d.length), poin: Math.round(d.reduce((t, s) => t + s.poin14, 0) / d.length) }; });
  const maksP = Math.max(1, ...kls.map((x) => x.poin));
  return `<div class="rs-grid2">
    <div class="card rs-kartu"><h4>Santri Murojaah per Hari</h4><small>14 hari terakhir · jumlah santri yang mengerjakan murojaah</small>${kolom}</div>
    <div class="card rs-kartu"><h4>Keaktifan Santri</h4><small>berdasarkan 14 hari terakhir</small><div class="rs-donut-w">${donut}<div class="rs-leg">${grup.map(([n, v, c]) => `<span><i style="background:${c}"></i>${n}<b>${v}</b></span>`).join("")}</div></div></div>
    <div class="card rs-kartu"><h4>Per Kelas</h4><small>rata-rata poin 14 hari · persen santri aktif pekan ini</small>${kls.map((x, i) => `<div class="rs-bar"><span>${_rsE(x.k)}</span><div><i style="width:${(100 * x.poin) / maksP}%;animation-delay:${i * 60}ms"></i></div><b>${x.poin}</b><em>${x.aktif}% aktif</em></div>`).join("") || "<p>Tidak ada data</p>"}</div>
    <div class="card rs-kartu"><h4>Mutaba'ah Bulan Ini</h4><small>persen pengisian per amalan (seluruh santri)</small>${mtbAmal.map((x, i) => `<div class="rs-bar"><span>${_rsE(x.n)}</span><div><i class="dua" style="width:${x.persen}%;animation-delay:${i * 50}ms"></i></div><b>${x.persen}%</b></div>`).join("")}</div>
  </div>`;
}
function _rsBaris(s, i, nilai, ket) {
  const med = ["🥇", "🥈", "🥉"][i];
  return `<div class="rs-baris rs-muncul" style="animation-delay:${Math.min(i, 12) * 40}ms"><b class="rs-no">${med || i + 1}</b><div class="rs-nm"><b>${_rsE(s.nama)}</b><small>${_rsE(s.kelas)}${ket ? " · " + ket : ""}</small></div><em>${nilai}</em></div>`;
}
// ── Peringkat: poin MUROJAAH saja (setor suara tidak dihitung). Admin bisa melihat jenjang lain atau gabungan semua jenjang dari ruang mana pun.
const RS_NAMA_R = { A: "Paket A", Pa: "Putra", Pi: "Putri" };
async function _rsSetorPoin(db) { // kv "muroj:setorpoin" (dibuat server); bila belum ada dihitung dari catatan harian muroj:h:* — hanya baca
  const { data } = await db.from("kuliah_pengaturan").select("nilai").eq("kunci", "muroj:setorpoin").maybeSingle();
  if (data && data.nilai && data.nilai._awal) return data.nilai;
  const { data: baris } = await db.from("kuliah_pengaturan").select("nilai").like("kunci", "muroj:h:%"), isi = {};
  (baris || []).forEach((b) => Object.entries(b.nilai || {}).forEach(([k, v]) => { const x = k.split("|"); if ((x[2] || "")[0] !== "s") return; const o = (isi[x[0]] = isi[x[0]] || { p: 0, jz: {} }); o.p += +v.p || 0; o.jz[x[1]] = (+o.jz[x[1]] || 0) + (+v.p || 0); }));
  return isi;
}
function _rsDb(r) { if (r === _rsRuang()) return supa; RKS._db = RKS._db || {}; return (RKS._db[r] ||= window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, { global: { headers: { "x-ruang": r } }, auth: { persistSession: false, autoRefreshToken: false, storageKey: "sb-rs-" + r } })); }
async function _rsMuatRuang(r) {
  RKS._gab = RKS._gab || {};
  if (r === _rsRuang()) return RKS.data.santri.map((s) => ({ ...s, r }));
  if (RKS._gab[r]) return RKS._gab[r];
  const db = _rsDb(r), kvR = async (k) => { if (k === "portal:akun") return (await _kvServer("baca", { r, kunci: k })).isi || {}; const { data } = await db.from("kuliah_pengaturan").select("nilai").eq("kunci", k).maybeSingle(); return (data && data.nilai) || {}; };
  const t14 = RKS.data.t14, kini = _rsHari(), kmrn = _rsHari(1);
  const [sp, rekap, akun, kelas, siswa, ...h] = await Promise.all([_rsSetorPoin(db), kvR("muroj:rekap"), kvR("portal:akun"), db.from("kelas").select("id,nama_kelas"), db.from("siswa").select("id,nama,kelas_id,status_aktif").order("nama"), ...t14.map((t) => kvR("muroj:h:" + t))]);
  const nk = Object.fromEntries((kelas.data || []).map((k) => [k.id, k.nama_kelas]));
  return (RKS._gab[r] = (siswa.data || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => {
    const rk = rekap[s.id] || {}, per = t14.map((_, i) => { let p = 0, n = 0; Object.entries(h[i]).forEach(([k, v]) => { const x = k.split("|"); if (x[0] === s.id && !x[2]) { p += +v.p || 0; n++; } }); return { p, n }; });
    return { id: s.id, nama: s.nama, kelas: nk[s.kelas_id], r, masuk: !!(akun[s.id] || {}).h, pg: (akun[s.id] || {}).pg || "", p: Math.max(0, (+rk.p || 0) - (+(sp[s.id] || {}).p || 0)), poin7: per.slice(7).reduce((t, x) => t + x.p, 0), poin14: per.reduce((t, x) => t + x.p, 0), aktif14: per.filter((x) => x.n).length, streak: rk.th === kini || rk.th === kmrn ? +rk.s || 0 : 0, tepat: rk.n ? Math.round((100 * (rk.b || 0)) / rk.n) : null };
  }));
}
function _rsPeringkat(pilih) {
  const admin = typeof isAdmin === "function" && isAdmin(), jj = admin ? RKS.jenjang || "ini" : "ini";
  const kunci = RKS.lingkup === "pekan" ? "poin7" : RKS.lingkup === "dua" ? "poin14" : "p";
  let daftar = pilih;
  if (jj !== "ini") {
    const rr = jj === "semua" ? ["A", "Pa", "Pi"] : [jj], ada = rr.every((r) => r === _rsRuang() || (RKS._gab || {})[r]);
    if (!ada) { if (!RKS._muatGab) { RKS._muatGab = true; Promise.all(rr.map(_rsMuatRuang)).catch((e) => toast("Gagal memuat peringkat: " + e.message, "error")).finally(() => { RKS._muatGab = false; if (RKS.tab === "peringkat") _rsGambar(); }); } }
    daftar = ada ? rr.flatMap((r) => (r === _rsRuang() ? RKS.data.santri.map((s) => ({ ...s, r })) : RKS._gab[r])) : null;
  }
  // semua santri yang PERNAH MASUK Portal tampil (termasuk yang 0 poin), tanpa batas jumlah
  const urut = (daftar || []).filter((s) => s.masuk || s[kunci] > 0).sort((a, b) => b[kunci] - a[kunci] || b.aktif14 - a.aktif14 || (b.tepat ?? -1) - (a.tepat ?? -1) || a.nama.localeCompare(b.nama));
  const chip = (arr, kini, aksi) => arr.map(([k, l]) => `<button class="${kini === k ? "on" : ""}" onclick="${aksi}='${k}';_rsGambar()">${l}</button>`).join("");
  const berpoin = urut.filter((s) => s[kunci] > 0).length, podium = urut.slice(0, Math.min(3, berpoin));
  const ket = (s) => `${jj !== "ini" ? `<b style="color:var(--rs1)">${RS_NAMA_R[s.r]}</b> · ` : ""}${_rsE(s.kelas)}${s.pg ? " · “" + _rsE(s.pg) + "”" : ""}`;
  const saring = `const q=this.value.toLowerCase().trim(),w=this.closest('.rs-pr');w.classList.toggle('mencari',!!q);let n=0;w.querySelectorAll('.rs-pb[data-n]').forEach(e=>{const ok=!q||e.dataset.n.includes(q);e.style.display=ok?'':'none';if(ok)n++});w.querySelector('.rs-pr-hasil').textContent=q?n+' santri cocok':''`;
  return `<div class="card rs-kartu rs-pr">
    ${admin ? `<div class="rs-kls kecil">${chip([["ini", "📍 Jenjang Ini"], ["A", "🎒 Paket A"], ["Pa", "🧑 Putra"], ["Pi", "🧕 Putri"], ["semua", "🌐 Gabungan Semua Jenjang"]], jj, "RKS.jenjang")}</div>` : ""}
    <div class="rs-kls kecil">${chip([["pekan", "7 Hari"], ["dua", "14 Hari"], ["semua", "Sepanjang Waktu"]], RKS.lingkup, "RKS.lingkup")}</div>
    <small style="display:block;color:var(--text-secondary);font-size:12px;margin:-2px 0 10px">📖 Peringkat hanya menghitung poin <b>murojaah</b> (tantangan harian, latihan, ujian). Poin Sima'an Mandiri tidak dihitung. Semua santri yang pernah masuk Portal ditampilkan, termasuk yang belum punya poin. Saring kelas lewat tombol kelas di atas.${admin ? " Admin dapat melihat jenjang lain dan gabungan semua jenjang." : ""}</small>
    ${!daftar ? `<p class="rs-kosong">⏳ Memuat peringkat ${jj === "semua" ? "semua jenjang" : RS_NAMA_R[jj]}…</p>` : !urut.length ? `<p class="rs-kosong">Belum ada santri yang masuk Portal.</p>` : `
    <div class="rs-pr-ring"><span><b>${urut.length}</b> santri pernah masuk</span><span class="ya"><b>${berpoin}</b> punya poin</span><span class="tdk"><b>${urut.length - berpoin}</b> belum ada poin</span></div>
    ${podium.length ? `<div class="rs-podium">${[1, 0, 2].filter((i) => podium[i]).map((i) => { const s = podium[i]; return `<div class="rs-pod t${i + 1}" style="animation-delay:${[120, 0, 220][i]}ms"><div class="rs-pod-av">${_rsInisial(s.nama)}<i>${["🥇", "🥈", "🥉"][i]}</i></div><b>${_rsE(s.nama)}</b><small>${ket(s)}</small><em>${s[kunci].toLocaleString("id-ID")} poin</em><div class="rs-pod-alas"><span>${i + 1}</span></div></div>`; }).join("")}</div>` : ""}
    <div class="rs-pr-alat"><input class="rsd-cari" placeholder="🔎 Cari nama santri di peringkat" oninput="${saring}"><span class="rs-pr-hasil"></span></div>
    <div class="rs-pr-daftar">${urut.map((s, i) => _rsBarisPr(s, i, s[kunci], ket(s), i < podium.length)).join("")}</div>`}</div>`;
}
const _rsInisial = (n) => _rsE(String(n || "?").trim().split(/\s+/).filter((w) => /[a-z]/i.test(w[0] || "")).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?");
function _rsBarisPr(s, i, poin, ket, diPodium) {
  const nol = !(poin > 0), tp = s.tepat;
  return `<div class="rs-pb${nol ? " nol" : ""}${diPodium ? " rs-p-atas" : ""}" data-n="${_rsE(String(s.nama).toLowerCase())}" style="animation-delay:${Math.min(i, 14) * 35}ms">
    <b class="rs-pb-no${i < 3 && !nol ? " m" + (i + 1) : ""}">${i + 1}</b>
    <span class="rs-pb-av" style="--av:var(--rs${(i % 3) + 1})">${_rsInisial(s.nama)}</span>
    <div class="rs-pb-isi"><b>${_rsE(s.nama)}</b><small>${ket}</small>
      <div class="rs-pb-tag"><span>📅 ${s.aktif14} hari aktif</span>${s.streak ? `<span class="api">🔥 ${s.streak} hari beruntun</span>` : ""}${nol ? `<span class="tdk">Belum ada poin di rentang ini</span>` : ""}</div>
      ${tp != null ? `<div class="rs-pb-tepat"><div><i style="width:${tp}%" class="${tp >= 80 ? "baik" : tp >= 60 ? "cukup" : "kurang"}"></i></div><span>${tp}% tepat</span></div>` : `<div class="rs-pb-tepat kosong"><span>Ketepatan belum ada</span></div>`}</div>
    <em class="rs-pb-poin">${(poin || 0).toLocaleString("id-ID")}<small>poin</small></em></div>`;
}
function _rsDaftarTeladan(t) {
  return `<div class="card rs-kartu"><h4>🌟 Santri Teladan</h4><small>murojaah minimal 6 dari 14 hari, ketepatan 80% ke atas, tidak sering keluar aplikasi. Layak diberi apresiasi.</small>
    ${t.length ? t.slice(0, 40).map((s, i) => _rsBaris(s, i, s.poin14 + " poin", `${s.aktif14} hari aktif · ${s.tepat != null ? s.tepat + "% tepat" : "-"} · mutaba'ah ${s.mtbPersen}%${s.juz ? " · " + s.juz + " juz tuntas" : ""}`)).join("") : `<p class="rs-kosong">Belum ada santri yang memenuhi kriteria.</p>`}</div>`;
}
function _rsPerhatian(perlu) {
  return `<div class="card rs-kartu"><h4>🤲 Perlu Nasihat & Motivasi</h4><small>diurutkan dari yang paling perlu perhatian. Pesan motivasi bisa disalin atau dikirim ke wali lewat WhatsApp.</small>
    ${perlu.length ? perlu.slice(0, 60).map(({ s, a }, i) => `<div class="rs-perlu rs-muncul" style="animation-delay:${Math.min(i, 12) * 40}ms"><div class="rs-nm"><b>${_rsE(s.nama)}</b><small>${_rsE(s.kelas)}</small><div class="rs-alasan">${a.map(([t, b]) => `<span class="b${b}">${_rsE(t)}</span>`).join("")}</div></div>
      <div class="rs-aksi"><button class="btn btn-outline btn-sm" onclick="_rsSalin('${s.id}')">📋 Salin Pesan</button>${s.wa ? `<button class="btn btn-outline btn-sm" onclick="_rsWa('${s.id}')">💬 WA Wali</button>` : ""}</div></div>`).join("") : `<p class="rs-kosong">Alhamdulillah, tidak ada santri yang perlu perhatian khusus.</p>`}</div>`;
}
function _rsCari(id) { return RKS.data.santri.find((s) => s.id === id); }
function _rsSalin(id) { const s = _rsCari(id); if (!s) return; const t = _rsPesan(s, _rsAlasan(s)); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Pesan motivasi disalin", "success")).catch(() => toast("Gagal menyalin", "error")); }
function _rsWa(id) {
  const s = _rsCari(id); if (!s || !s.wa) return; let n = String(s.wa).replace(/\D/g, ""); if (n.startsWith("0")) n = "62" + n.slice(1);
  let t = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. wali dari ananda ${s.nama} (${s.kelas}). Kami ingin berbagi perkembangan ananda di Portal Santri:\n${_rsAlasan(s).map((x) => "- " + x[0]).join("\n")}\n\nMohon bantuan Bapak/Ibu untuk menyemangati ananda agar rutin murojaah walau sedikit setiap hari. Jazakumullahu khairan.`;
  if (typeof waAmanKomputer === "function") t = waAmanKomputer(t);
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(t)}`, "_blank");
}

// ── Uji Coba: Portal Santri, Portal Wali, AOC ──
function _rsUji() {
  return `<div class="rs-grid3">
    <div class="card rs-uji rs-muncul"><span class="rs-ik besar">🎓</span><h4>Portal Santri</h4><p>Masuk sebagai "Santri Uji Coba". Semua fitur bisa dicoba (murojaah, Sima'an Mandiri, duel, AOC uji coba), tidak ada yang tersimpan.</p><button class="btn btn-accent" onclick="_rsBukaSantri()">Buka Portal Santri Uji Coba</button></div>
    <div class="card rs-uji rs-muncul" style="animation-delay:80ms"><span class="rs-ik besar">👨‍👩‍👦</span><h4>Portal Wali</h4><p>Tampilan yang dilihat orang tua dengan santri contoh. Berlaku 3 jam, tidak bisa mengirim apa pun.</p><button class="btn btn-accent" onclick="_rsBukaWali()">Buka Portal Wali Uji Coba</button></div>
    <div class="card rs-uji rs-muncul" style="animation-delay:160ms"><span class="rs-ik besar">🏆</span><h4>AOC Uji Coba</h4><p>Lomba uji coba dengan peserta bot yang dibuat panitia di menu AOC. Tonton layar proyektornya di sini.</p><div id="rs-aoc"><small>Memuat…</small></div></div>
  </div>`;
}
async function _rsToken() { const tok = typeof _arsipToken === "function" ? await _arsipToken() : null; if (!tok) throw new Error("sesi akun tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)."); return tok; }
async function _rsBukaSantri() {
  const w = window.open("about:blank", "_blank");
  try { const r = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await _rsToken()) }, body: JSON.stringify({ aksi: "ujiToken", r: _rsRuang() }) }); const d = await r.json(); if (!d.ok) throw new Error(d.galat || "Gagal"); const url = `/portal?r=${_rsRuang()}#uji=${encodeURIComponent(d.token)}`; if (w) w.location = url; else location.href = url; }
  catch (e) { if (w) w.close(); toast("Gagal membuka: " + e.message, "error"); }
}
async function _rsBukaWali() {
  const w = window.open("about:blank", "_blank");
  try { const r = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await _rsToken()) }, body: JSON.stringify({ aksi: "ujiWali", r: _rsRuang() }) }); const d = await r.json(); if (!d.ok) throw new Error(d.galat || "Gagal"); const url = `/wali?r=${_rsRuang()}&w=${encodeURIComponent(d.w)}`; if (w) w.location = url; else location.href = url; }
  catch (e) { if (w) w.close(); toast("Gagal membuka: " + e.message, "error"); }
}
async function _rsMuatAoc() {
  const el = qs("rs-aoc"); if (!el) return;
  try {
    const r = await fetch("/api/champions?b=admin", { headers: { Authorization: "Bearer " + (await _rsToken()) } }), d = await r.json(); if (!d.ok) throw new Error(d.galat || "Gagal");
    const uji = Object.entries(d.lomba || {}).filter(([, l]) => l && l.uji).reverse().slice(0, 5);
    el.innerHTML = uji.length ? uji.map(([lid, l]) => `<a class="rs-aoc" href="/champions?l=${lid}&layar=1" target="_blank" rel="noopener"><b>${_rsE((l.angkatan ? "AOC Angkatan " + l.angkatan + " · " : "") + String(l.judul || "").replace(/^Uji Coba · /, ""))}</b><small>${l.status === "selesai" ? "Selesai" : l.status === "berlangsung" ? "Sedang berjalan" : "Siap dimulai"} · buka layar</small></a>`).join("") : `<small>Belum ada lomba uji coba. Panitia membuatnya dari menu AOC → buka lomba → 🧪 Uji Coba.</small>`;
  } catch (e) { el.innerHTML = `<small>${_rsE(e.message)}</small>`; }
}

// ── Akses (khusus admin utama) ──
function _rsAkses() {
  const r = _rsRuang(), daftar = _rsDaftarAkses(r).map(_rsNama);
  const guru = [...new Map((LOOKUP.guruAll || []).filter((g) => g.status_aktif !== false && (!Array.isArray(g.ruang) || g.ruang.includes(r))).map((g) => [_rsNama(g.nama), g.nama])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  return `<div class="card rs-kartu"><h4>🔒 Siapa yang Boleh Melihat Rangkuman Santri (${_rsE({ A: "Paket A", Pa: "Putra", Pi: "Putri" }[r] || r)})</h4><small>Admin utama selalu bisa melihat. Centang ustadz/ustadzah lain yang boleh melihat rangkuman, peringkat, dan uji coba di jenjang ini.</small>
    <div class="rs-akses">${guru.map(([k, n]) => `<label><input type="checkbox" class="rs-akses-cek" value="${_rsE(n)}" ${daftar.includes(k) ? "checked" : ""}> ${_rsE(n)}</label>`).join("")}</div>
    <button class="btn btn-accent" onclick="_rsAksesSimpan()">💾 Simpan Akses</button></div>`;
}
async function _rsAksesSimpan() {
  const nama = [...document.querySelectorAll(".rs-akses-cek:checked")].map((x) => x.value.split(",")[0].trim());
  try { await _kvGabung("rangkuman:akses", { nama, t: Date.now() }); localStorage.setItem("rangkuman:akses:" + _rsRuang(), JSON.stringify(nama)); toast("Akses Rangkuman Santri disimpan", "success"); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}

function _rsGaya() {
  if (document.getElementById("rs-gaya")) return;
  const st = document.createElement("style"); st.id = "rs-gaya";
  st.textContent = `#rangkuman-santri-root{--rs1:#1d4ed8;--rs2:#0ea5e9;--rs3:#1e3a8a}
.rsd-tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}.rsd-tiga>div{border-radius:16px;padding:14px 10px;text-align:center;background:color-mix(in srgb,var(--rs1) 8%,transparent)}
.rsd-tiga b{display:block;font-size:34px;line-height:1.1;color:var(--rs1)}.rsd-tiga span{font-size:12.5px;color:var(--text-secondary)}.rsd-tiga strong{color:var(--text-primary)}
.rsd-hari{display:grid;grid-template-columns:118px 1fr auto;gap:10px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--border-color,rgba(0,0,0,.06));font-size:13px}.rsd-hari.kini{font-weight:700}
.rsd-tgl{color:var(--text-primary)}.rsd-garis{height:12px;border-radius:99px;background:rgba(0,0,0,.06);overflow:hidden}.rsd-garis i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--rs2),var(--rs1))}
.rsd-ket{font-size:12px;color:var(--text-secondary);white-space:nowrap}.rsd-ket b{color:var(--text-primary)}
.rsd-alat{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.rsd-cari{flex:1;min-width:180px;padding:10px 14px;border-radius:12px;border:1px solid var(--border-color,#d4d4d8);font:inherit;background:var(--surface,#fff);color:var(--text-primary)}
.rsd-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--text-secondary);margin-bottom:6px}.rsd-leg span{display:flex;align-items:center;gap:5px}
.rsd-leg i,.rsd-kotak i{width:12px;height:12px;border-radius:3px;background:rgba(0,0,0,.08);display:inline-block}.rsd-leg i.m,.rsd-kotak i.m{background:#16a34a}.rsd-leg i.u,.rsd-kotak i.u{background:#86efac}
.rsd-santri{border-radius:14px;margin-bottom:6px;border:1px solid var(--border-color,rgba(0,0,0,.07));overflow:hidden}.rsd-santri.buka{border-color:var(--rs1)}
.rsd-baris{width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;background:none;font:inherit;text-align:left;cursor:pointer;color:inherit}.rsd-baris:hover{background:color-mix(in srgb,var(--rs1) 5%,transparent)}
.rsd-nm{flex:1;min-width:0}.rsd-nm b{display:block;font-size:14.5px;color:var(--text-primary)}.rsd-nm small{font-size:12px;color:var(--text-secondary)}
.rsd-lencana{display:inline-block;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:700;background:rgba(0,0,0,.07)}.rsd-lencana.ya{background:#dcfce7;color:#15803d}
.rsd-kotak{display:flex;gap:3px;flex-wrap:nowrap}.rsd-panah{font-size:11px;color:var(--text-secondary)}
.rsd-rinci{padding:4px 12px 12px}.rsd-angka{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}.rsd-angka span{border-radius:12px;padding:8px;text-align:center;font-size:11px;color:var(--text-secondary);background:color-mix(in srgb,var(--rs1) 6%,transparent)}.rsd-angka b{display:block;font-size:18px;color:var(--text-primary)}
.rsd-tabel{width:100%;border-collapse:collapse;font-size:12.5px}.rsd-tabel th{text-align:left;font-size:11.5px;color:var(--text-secondary);padding:6px;border-bottom:2px solid var(--border-color,rgba(0,0,0,.1))}.rsd-tabel td{padding:6px;border-bottom:1px solid var(--border-color,rgba(0,0,0,.06))}.rsd-tabel tr:nth-child(even) td{background:rgba(0,0,0,.02)}.rsd-tabel em{font-style:normal;font-size:10.5px;padding:1px 6px;border-radius:99px;background:var(--rs1);color:#fff}
.rsd-ya{color:#15803d;font-weight:700}.rsd-tidak{color:var(--text-secondary)}
@media(max-width:600px){.rsd-hari{grid-template-columns:1fr;gap:3px}.rsd-kotak i{width:8px;height:14px}.rsd-tiga b{font-size:26px}.rsd-angka{grid-template-columns:repeat(2,1fr)}}
.rs-muncul{animation:rsMasuk .5s cubic-bezier(.2,.8,.2,1) both}@keyframes rsMasuk{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.rs-kepala{position:relative;overflow:hidden;border-radius:22px;padding:22px 22px 26px;color:#fff;background:linear-gradient(135deg,var(--rs3),var(--rs1) 55%,var(--rs2));box-shadow:0 18px 40px -18px var(--rs1);margin-bottom:14px}
.rs-kepala h2{margin:4px 0 6px;font-size:24px}.rs-kepala p{margin:0;opacity:.9;font-size:13.5px;max-width:560px}.rs-sub{font-size:11px;font-weight:800;letter-spacing:.14em;opacity:.85}.rs-kepala-isi{position:relative;z-index:1}
.rs-bulat i{position:absolute;border-radius:50%;background:rgba(255,255,255,.12);animation:rsApung 7s ease-in-out infinite}.rs-bulat i:nth-child(1){width:160px;height:160px;right:-40px;top:-50px}.rs-bulat i:nth-child(2){width:90px;height:90px;right:90px;bottom:-40px;animation-delay:-2s}.rs-bulat i:nth-child(3){width:40px;height:40px;right:40px;bottom:20px;animation-delay:-4s}@keyframes rsApung{50%{transform:translateY(-10px) scale(1.05)}}
.rs-kls{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.rs-kls button{border:1px solid var(--border);background:var(--card-bg,#fff);color:var(--text-primary);border-radius:99px;padding:6px 13px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;transition:.2s}.rs-kls button.on{background:linear-gradient(135deg,var(--rs1),var(--rs2));color:#fff;border-color:transparent;box-shadow:0 6px 14px -6px var(--rs1)}.rs-kls.kecil{margin-bottom:8px}
.rs-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px}.rs-st{display:flex;gap:12px;align-items:center;padding:14px!important;margin:0!important}.rs-st small{display:block;font-size:11.5px;color:var(--text-secondary);font-weight:600}.rs-st b{font-size:24px;font-variant-numeric:tabular-nums}.rs-st em{font-style:normal;font-size:11.5px;color:var(--rs1);font-weight:800;margin-left:6px}
.rs-ik{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:21px;background:linear-gradient(145deg,color-mix(in srgb,var(--rs2) 25%,#fff),color-mix(in srgb,var(--rs1) 18%,#fff));box-shadow:inset 0 -3px 0 rgba(0,0,0,.08),0 6px 12px -6px var(--rs1);flex:0 0 44px}.rs-ik.besar{width:56px;height:56px;font-size:28px;border-radius:18px}
.rs-tab{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:12px}.rs-tab button{flex:0 0 auto;border:0;border-radius:12px;padding:9px 14px;font:inherit;font-size:13px;font-weight:700;background:var(--bg-secondary,#f1f5f9);color:var(--text-secondary);cursor:pointer}.rs-tab button.on{background:var(--rs1);color:#fff}
.rs-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.rs-grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.rs-kartu{margin:0!important}.rs-kartu h4{margin:0 0 2px;font-size:15px}.rs-kartu>small{display:block;color:var(--text-secondary);font-size:12px;margin-bottom:10px}
.rs-svg{width:100%;height:auto}.rs-grid{stroke:var(--border);stroke-dasharray:3 4}.rs-sumbu{font-size:8.5px;fill:var(--text-secondary)}.rs-sumbu.kecil{font-size:7px}.rs-nilai{font-size:8px;font-weight:800;fill:var(--rs1)}
.rs-batang{fill:url(#rsGrad);fill:var(--rs1);transform-origin:bottom;transform-box:fill-box;animation:rsTumbuh .7s cubic-bezier(.2,.8,.2,1) both}@keyframes rsTumbuh{from{transform:scaleY(0)}}
.rs-donut-w{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.rs-donut{width:150px;height:150px;transform:rotate(-90deg)}.rs-donut text{transform:rotate(90deg);transform-origin:60px 60px}.rs-donut-b{font-size:20px;font-weight:800;fill:var(--text-primary)}
.rs-cincin{animation:rsCincin .9s ease both}@keyframes rsCincin{from{stroke-dasharray:0 289}}
.rs-leg{display:grid;gap:7px;flex:1;min-width:150px}.rs-leg span{display:flex;align-items:center;gap:8px;font-size:12.5px}.rs-leg i{width:12px;height:12px;border-radius:4px}.rs-leg b{margin-left:auto}
.rs-bar{display:grid;grid-template-columns:minmax(90px,1.1fr) 2fr auto auto;gap:8px;align-items:center;margin:7px 0;font-size:12.5px}.rs-bar>span{line-height:1.25}.rs-bar>div{height:10px;border-radius:99px;background:var(--bg-secondary,#f1f5f9);overflow:hidden}.rs-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--rs2),var(--rs1));transform-origin:left;animation:rsLebar .8s cubic-bezier(.2,.8,.2,1) both}.rs-bar i.dua{background:linear-gradient(90deg,#34d399,#059669)}@keyframes rsLebar{from{transform:scaleX(0)}}.rs-bar b{font-variant-numeric:tabular-nums}.rs-bar em{font-style:normal;color:var(--text-secondary);font-size:11px;white-space:nowrap}
.rs-baris{display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:center;padding:9px 6px;border-bottom:1px solid var(--border)}.rs-no{font-size:18px;text-align:center}.rs-nm{min-width:0}.rs-nm b{display:block;font-size:14px}.rs-nm small{color:var(--text-secondary);font-size:11.5px}.rs-baris em{font-style:normal;font-weight:800;color:var(--rs1);white-space:nowrap}
.rs-perlu{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:11px 6px;border-bottom:1px solid var(--border)}.rs-perlu .rs-nm{flex:1;min-width:200px}.rs-alasan{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}.rs-alasan span{font-size:11px;font-weight:700;border-radius:99px;padding:2px 9px;background:#fef3c7;color:#92400e}.rs-alasan .b3{background:#fee2e2;color:#b91c1c}.rs-alasan .b1{background:#e0f2fe;color:#075985}.rs-aksi{display:flex;gap:6px}
.rs-uji{margin:0!important;display:flex;flex-direction:column;gap:8px;align-items:flex-start}.rs-uji h4{margin:4px 0 0}.rs-uji p{margin:0;font-size:12.5px;color:var(--text-secondary)}.rs-uji .btn{margin-top:auto}
.rs-aoc{display:block;width:100%;text-decoration:none;color:inherit;border:1px solid var(--border);border-radius:12px;padding:8px 10px;margin-top:6px}.rs-aoc:hover{border-color:var(--rs1)}.rs-aoc b{display:block;font-size:13px}.rs-aoc small{color:var(--text-secondary)}
.rs-akses{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin:10px 0 14px}.rs-akses label{display:flex;gap:8px;align-items:center;font-size:13px;border:1px solid var(--border);border-radius:10px;padding:7px 10px}
.rs-kosong{color:var(--text-secondary);text-align:center;padding:20px 0}
.rs-pr-ring{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}.rs-pr-ring span{font-size:12px;font-weight:700;padding:6px 12px;border-radius:99px;color:var(--rs1);background:color-mix(in srgb,var(--rs1) 10%,transparent)}.rs-pr-ring span.ya{color:#15803d;background:rgba(22,163,74,.12)}.rs-pr-ring span.tdk{color:var(--text-secondary);background:rgba(100,116,139,.12)}.rs-pr-ring b{font-size:14px}
.rs-podium{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-items:end;margin:6px 0 16px;padding:18px 10px 0;border-radius:22px;background:radial-gradient(80% 90% at 50% 0%,color-mix(in srgb,var(--rs2) 22%,transparent),transparent 70%),linear-gradient(180deg,color-mix(in srgb,var(--rs1) 8%,transparent),transparent)}
.rs-pod{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;animation:rsPodium .7s cubic-bezier(.3,1.4,.5,1) both}.rs-pod>b{font-size:13.5px;line-height:1.25;margin-top:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.rs-pod>small{font-size:11px;color:var(--text-secondary)}.rs-pod>em{font-style:normal;font-weight:800;font-size:13px;color:var(--rs1);margin:2px 0 8px}
.rs-pod-av{position:relative;width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:20px;color:#fff;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.45),transparent 45%),linear-gradient(145deg,var(--rs2),var(--rs1) 60%,var(--rs3));box-shadow:inset 0 -4px 0 rgba(0,0,0,.2),0 0 0 4px var(--surface,#fff),0 0 0 7px var(--pc,#cbd5e1),0 14px 22px -10px var(--rs1)}
.rs-pod-av i{position:absolute;right:-8px;bottom:-6px;font-style:normal;font-size:24px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}
.rs-pod.t1{--pc:#f5c542}.rs-pod.t2{--pc:#cbd5e1}.rs-pod.t3{--pc:#e0a16b}.rs-pod.t1 .rs-pod-av{width:78px;height:78px;font-size:24px;animation:rsMahkota 3s ease-in-out infinite}
.rs-pod-alas{width:100%;border-radius:16px 16px 0 0;display:grid;place-items:center;color:#fff;font-weight:800;font-size:26px;text-shadow:0 2px 0 rgba(0,0,0,.2);background:linear-gradient(180deg,var(--rs2),var(--rs1));box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -6px 0 rgba(0,0,0,.15)}
.rs-pod.t1 .rs-pod-alas{height:92px;background:linear-gradient(180deg,#fde68a,#f5c542 40%,#c8901a)}.rs-pod.t2 .rs-pod-alas{height:66px;background:linear-gradient(180deg,#f1f5f9,#cbd5e1 40%,#94a3b8)}.rs-pod.t3 .rs-pod-alas{height:48px;background:linear-gradient(180deg,#fcd9b6,#e0a16b 40%,#b87333)}
@keyframes rsPodium{from{opacity:0;transform:translateY(30px) scale(.9)}}@keyframes rsMahkota{50%{transform:translateY(-4px)}}
.rs-pr-alat{display:flex;gap:10px;align-items:center;margin-bottom:8px}.rs-pr-alat .rsd-cari{flex:1}.rs-pr-hasil{font-size:12px;color:var(--text-secondary);white-space:nowrap}
.rs-pr:not(.mencari) .rs-p-atas{display:none}.rs-pr.mencari .rs-podium{display:none}
.rs-pb{display:grid;grid-template-columns:34px 44px 1fr auto;gap:10px;align-items:center;padding:11px 10px;margin-bottom:8px;border-radius:16px;background:var(--surface,#fff);border:1px solid color-mix(in srgb,var(--rs1) 12%,transparent);box-shadow:0 3px 0 color-mix(in srgb,var(--rs1) 12%,transparent),0 10px 18px -14px var(--rs1);transition:transform .2s ease,box-shadow .2s ease;animation:rsMasuk .45s cubic-bezier(.2,.8,.2,1) both}
.rs-pb:hover{transform:translateY(-2px);box-shadow:0 5px 0 color-mix(in srgb,var(--rs1) 16%,transparent),0 16px 24px -14px var(--rs1)}
.rs-pb.nol{opacity:.72;box-shadow:none;background:color-mix(in srgb,var(--rs1) 3%,transparent)}
.rs-pb-no{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;font-size:14px;font-weight:800;color:var(--rs1);background:color-mix(in srgb,var(--rs1) 10%,transparent);box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--rs1) 18%,transparent)}
.rs-pb-no.m1{color:#7a4d00;background:linear-gradient(180deg,#fde68a,#f5c542)}.rs-pb-no.m2{color:#334155;background:linear-gradient(180deg,#f1f5f9,#cbd5e1)}.rs-pb-no.m3{color:#6b3410;background:linear-gradient(180deg,#fcd9b6,#e0a16b)}
.rs-pb-av{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-weight:800;font-size:14.5px;color:#fff;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.4),transparent 45%),linear-gradient(145deg,color-mix(in srgb,var(--av) 70%,#fff),var(--av));box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 6px 12px -6px var(--av)}
.rs-pb-isi{min-width:0}.rs-pb-isi>b{display:block;font-size:14.5px;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rs-pb-isi>small{font-size:11.5px;color:var(--text-secondary)}
.rs-pb-tag{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}.rs-pb-tag span{font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:color-mix(in srgb,var(--rs1) 9%,transparent);color:var(--rs1)}.rs-pb-tag .api{background:linear-gradient(90deg,#fff1e6,#ffe4cc);color:#c2410c}.rs-pb-tag .tdk{background:rgba(100,116,139,.12);color:var(--text-secondary)}
.rs-pb-tepat{display:flex;gap:8px;align-items:center;margin-top:6px;max-width:320px}.rs-pb-tepat>div{flex:1;height:7px;border-radius:99px;background:rgba(100,116,139,.15);overflow:hidden}.rs-pb-tepat i{display:block;height:100%;border-radius:99px;transform-origin:left;animation:rsLebar .9s cubic-bezier(.2,.8,.2,1) both}.rs-pb-tepat i.baik{background:linear-gradient(90deg,#4ade80,#16a34a)}.rs-pb-tepat i.cukup{background:linear-gradient(90deg,#fcd34d,#d97706)}.rs-pb-tepat i.kurang{background:linear-gradient(90deg,#fca5a5,#dc2626)}.rs-pb-tepat span{font-size:11px;font-weight:700;color:var(--text-secondary);white-space:nowrap}.rs-pb-tepat.kosong span{font-weight:500}
.rs-pb-poin{font-style:normal;font-weight:800;font-size:18px;text-align:right;line-height:1.1;font-variant-numeric:tabular-nums;background:linear-gradient(135deg,var(--rs1),var(--rs2));-webkit-background-clip:text;background-clip:text;color:transparent}.rs-pb-poin small{display:block;font-size:10px;font-weight:700;color:var(--text-secondary);-webkit-text-fill-color:var(--text-secondary)}.rs-pb.nol .rs-pb-poin{background:none;color:var(--text-secondary)}
.dark .rs-pb{border-color:color-mix(in srgb,var(--rs2) 22%,transparent);box-shadow:0 3px 0 rgba(0,0,0,.35)}.dark .rs-pb-no{color:color-mix(in srgb,var(--rs2) 60%,#fff)}.dark .rs-pb-tag span{color:color-mix(in srgb,var(--rs2) 55%,#fff);background:color-mix(in srgb,var(--rs2) 18%,transparent)}.dark .rs-pb-tag .api{background:rgba(234,88,12,.2);color:#fdba74}.dark .rs-pb-poin{background:linear-gradient(135deg,color-mix(in srgb,var(--rs2) 60%,#fff),var(--rs2));-webkit-background-clip:text;background-clip:text}.dark .rs-pod>em,.dark .rs-pr-ring span{color:color-mix(in srgb,var(--rs2) 60%,#fff)}.dark .rs-pr-ring span.ya{color:#86efac}
@media(max-width:600px){.rs-pb{grid-template-columns:30px 38px 1fr auto;gap:8px;padding:10px 8px}.rs-pb-av{width:38px;height:38px;border-radius:12px;font-size:13px}.rs-pb-no{width:28px;height:28px;font-size:12.5px}.rs-pb-poin{font-size:15px}.rs-pod-av{width:50px;height:50px;font-size:16px}.rs-pod.t1 .rs-pod-av{width:62px;height:62px;font-size:19px}.rs-pod>b{font-size:12px}.rs-podium{gap:6px;padding:14px 4px 0}}
@media(max-width:640px){.rs-stat{grid-template-columns:1fr 1fr}.rs-st b{font-size:20px}.rs-bar{grid-template-columns:104px 1fr auto}.rs-bar em{display:none}.rs-kepala h2{font-size:20px}}`;
  document.head.appendChild(st);
}
// Muat daftar akses sekali setelah aplikasi siap, supaya menu muncul/hilang sesuai pengaturan admin terbaru.
(function rsMuatAksesAwal(n) {
  if (typeof supa === "undefined" || !STATE || !STATE.guruNama) { if (n < 30) setTimeout(() => rsMuatAksesAwal(n + 1), 2000); return; }
  _rsKv("rangkuman:akses").then((a) => { const lama = localStorage.getItem("rangkuman:akses:" + _rsRuang()), baru = Array.isArray(a.nama) ? JSON.stringify(a.nama) : null; if (baru && baru !== lama) { localStorage.setItem("rangkuman:akses:" + _rsRuang(), baru); if (typeof renderSidebar === "function") renderSidebar(); } }).catch(() => {});
  // daftar musyrif halaqah: supaya menu Rangkuman Santri muncul untuk musyrif (Mode Musyrif)
  _rsKv("musyrif:halaqah").then((hq) => { if (!Array.isArray(hq.h) || typeof _rmSimpanMusyrif !== "function") return; const lama = localStorage.getItem("rangkuman:musyrif:" + _rsRuang()); _rmSimpanMusyrif(_rsRuang(), hq.h); if (lama !== localStorage.getItem("rangkuman:musyrif:" + _rsRuang()) && typeof renderSidebar === "function") renderSidebar(); }).catch(() => {});
})(0);
