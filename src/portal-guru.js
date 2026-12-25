// ============================================================
//  PORTAL — MUROJAAH GURU (25 Des 2026)
//  Guru masuk dari aplikasi guru (menu Murojaah Guru) dengan akun "guru-<id>":
//  • murojaah harian, tantangan, ujian, Mushaf Madinah, Sima'an Mandiri & Metode Hafalan — progres TERSIMPAN;
//  • peringkat hanya di antara guru (Papan Istiqomah), tidak masuk klasemen santri;
//  • apresiasi: medali istiqomah (streak), ucapan nilai mumtaz, syahadah juz tuntas.
// ============================================================
const isGuru = () => !!(P.akun && P.akun.guru);
const _gSapa = () => { const n = String((P.data && P.data.santri && P.data.santri.nama) || (P.akun && P.akun.nama) || "").split(",")[0].trim(); return n || "Ustadz"; };

// medali istiqomah (hari berturut-turut murojaah harian)
const MEDALI_GURU = [
  { h: 3, n: "Langkah Istiqomah", w: ["#86efac", "#16a34a"], d: "3 hari berturut-turut" },
  { h: 7, n: "Sepekan Istiqomah", w: ["#fdba74", "#c2410c"], d: "7 hari berturut-turut" },
  { h: 14, n: "Dua Pekan Istiqomah", w: ["#e2e8f0", "#64748b"], d: "14 hari berturut-turut" },
  { h: 30, n: "Sebulan Istiqomah", w: ["#fde68a", "#b45309"], d: "30 hari berturut-turut" },
  { h: 60, n: "Penjaga Al-Qur'an", w: ["#5eead4", "#0f766e"], d: "60 hari berturut-turut" },
  { h: 100, n: "Mahkota Istiqomah", w: ["#fcd34d", "#a16207"], d: "100 hari berturut-turut" },
];
function _gMedaliSVG(m, n = 64, kunci) {
  return `<span style="position:relative;display:inline-flex;width:${n}px;height:${n}px;align-items:center;justify-content:center;border-radius:50%;background:${kunci ? "linear-gradient(150deg,#e5e7eb,#9ca3af)" : `linear-gradient(150deg,${m.w[0]},${m.w[1]})`};box-shadow:0 0 0 3px rgba(233,196,106,${kunci ? 0.25 : 0.9}),0 10px 18px -8px ${kunci ? "rgba(0,0,0,.25)" : m.w[1]};color:#fff;${kunci ? "opacity:.55;filter:grayscale(1)" : ""}">
    <svg width="${n * 0.84}" height="${n * 0.84}" viewBox="0 0 22 22" style="position:absolute;opacity:.35" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width=".8"><rect x="5" y="5" width="12" height="12"/><rect x="5" y="5" width="12" height="12" transform="rotate(45 11 11)"/></g></svg>
    <b style="position:relative;font-size:${n * 0.3}px;line-height:1;text-shadow:0 1px 2px rgba(0,0,0,.3)">${m.h}</b></span>`;
}

// ── kartu apresiasi di Beranda guru ──
function htmlApresiasiGuru() {
  if (!isGuru()) return "";
  const rk = P.data.rekap || {}, s = rk.s || 0, sm = Math.max(rk.sm || 0, s), dapat = MEDALI_GURU.filter((m) => sm >= m.h), next = MEDALI_GURU.find((m) => sm < m.h);
  const sisa = next ? next.h - s : 0, persen = next ? Math.min(100, Math.round((s / next.h) * 100)) : 100;
  return `<div class="kartu masuk" style="position:relative;overflow:hidden;color:#fff;background:linear-gradient(150deg,#134e4a,#0f766e 60%,#115e59);box-shadow:0 14px 28px -14px #0f766e">
    <svg width="100%" height="100%" style="position:absolute;inset:0;opacity:.12" aria-hidden="true"><defs><pattern id="gpt" width="26" height="26" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fde68a" stroke-width="1"><rect x="7" y="7" width="12" height="12"/><rect x="7" y="7" width="12" height="12" transform="rotate(45 13 13)"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#gpt)"/></svg>
    <div style="position:relative;display:flex;gap:12px;align-items:center">
      ${dapat.length ? _gMedaliSVG(dapat[dapat.length - 1], 58) : _gMedaliSVG(next, 58, true)}
      <div style="flex:1;min-width:0"><p style="margin:0;font-family:'Amiri Quran','Amiri',serif;font-size:17px;color:#fde68a;line-height:1.5">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</p>
        <b style="display:block;font-size:15px">${s ? `${s} hari istiqomah, ${escP(_gSapa())}` : `Mari mulai istiqomah, ${escP(_gSapa())}`}</b>
        <small style="display:block;font-size:12px;opacity:.92">${next ? `${sisa} hari lagi menuju medali <b>${next.n}</b>` : "Semua medali istiqomah sudah diraih. MasyaAllah!"}</small></div></div>
    <div style="position:relative;height:8px;border-radius:9px;background:rgba(255,255,255,.2);margin-top:10px;overflow:hidden"><i style="display:block;height:100%;width:${persen}%;border-radius:9px;background:linear-gradient(90deg,#fde68a,#e9c46a)"></i></div>
    <div style="position:relative;display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">${MEDALI_GURU.map((m) => `<span title="${m.n}">${_gMedaliSVG(m, 30, sm < m.h)}</span>`).join("")}
      <button class="pegas" onclick="bukaKlasemenGuru()" style="margin-left:auto;border:0;border-radius:99px;padding:6px 12px;font-size:12px;font-weight:800;color:#134e4a;background:#fde68a">${svgP(D.piala, 13)} Papan Istiqomah</button></div>
  </div>`;
}

// ── Papan Istiqomah: peringkat antar guru + koleksi medali ──
async function bukaKlasemenGuru() {
  kerangkaGame("Papan Istiqomah", "ANTAR USTADZ & USTADZAH", `<div class="kartu kaca masuk" style="text-align:center;padding:24px"><p style="margin:0;color:#5a5474">Memuat…</p></div>`);
  let d; try { d = await api("klasemenGuru"); } catch (e) { return kerangkaGame("Papan Istiqomah", "ANTAR USTADZ & USTADZAH", `<div class="kartu kaca masuk">${escP(e.message)}</div>`); }
  const rk = P.data.rekap || {}, sm = Math.max(rk.sm || 0, rk.s || 0);
  const warnaNo = (no) => (no === 1 ? "linear-gradient(150deg,#fde68a,#b45309)" : no === 2 ? "linear-gradient(150deg,#e2e8f0,#64748b)" : no === 3 ? "linear-gradient(150deg,#fdba74,#c2410c)" : "linear-gradient(150deg,var(--c1a),var(--c1b))");
  kerangkaGame("Papan Istiqomah", "ANTAR USTADZ & USTADZAH", `
    <div class="kartu kaca masuk"><p class="judul-bag" style="margin:0 0 8px">Medali Saya</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${MEDALI_GURU.map((m) => `<div style="text-align:center">${_gMedaliSVG(m, 52, sm < m.h)}<b style="display:block;font-size:11.5px;margin-top:6px;color:var(--tx)">${m.n}</b><small style="font-size:10.5px;color:#5a5474">${sm >= m.h ? "Diraih" : m.d}</small></div>`).join("")}</div>
      <p style="margin:10px 0 0;font-size:12px;color:#5a5474;text-align:center">Streak terpanjang: <b>${angkaP(sm)} hari</b> · Juz tuntas: <b>${(rk.lj || []).length}</b></p></div>
    <div class="kartu kaca masuk" style="animation-delay:.06s"><p class="judul-bag" style="margin:0 0 4px">Peringkat Murojaah Guru</p><small style="display:block;color:#5a5474;font-size:12px;margin-bottom:8px">Saling menyemangati dalam kebaikan: فَاسْتَبِقُوا الْخَيْرَاتِ</small>
      ${d.atas.length ? d.atas.map((x) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 6px;border-radius:14px;${x.id === (d.saya || {}).id ? "background:rgba(233,196,106,.18)" : ""}">
        <span style="width:24px;flex:0 0 24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:12px;background:${warnaNo(x.no)}">${x.no}</span><span style="width:40px;height:40px;flex:0 0 40px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px ${x.no <= 3 ? "#e9c46a" : "rgba(0,0,0,.08)"}">${fotoGuruHTML(x.foto, x.nama, 40)}</span>
        <span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escP(x.nama)}</b><small style="font-size:11.5px;color:#5a5474">${x.s ? `🔥 ${x.s} hari` : "belum ada streak"} · ${x.juz} juz tuntas</small></span>
        <b style="color:var(--c2b);font-size:14px">${angkaP(x.p)}</b></div>`).join("") : `<p style="margin:0;color:#5a5474;font-size:13px">Belum ada guru yang murojaah. Jadilah yang pertama, insya Allah.</p>`}
    </div>`);
}

// ── apresiasi setelah murojaah: medali baru, juz tuntas, nilai mumtaz ──
function apresiasiGuru(hasil, persen, juz) {
  if (!isGuru() || !hasil) return;
  const kunci = "ps:gapr:" + P.akun.r + ":" + (P.akun.id || ""), sudah = lsP.get(kunci, {}) || {}, hari = P.data.hariIni || "";
  let isi = null;
  const m = [...MEDALI_GURU].reverse().find((x) => (hasil.streak || 0) >= x.h && !sudah["m" + x.h]);
  if (m) { sudah["m" + m.h] = 1; isi = { ik: _gMedaliSVG(m, 96), judul: `Medali ${m.n}`, teks: `MasyaAllah, ${escP(_gSapa())}! ${m.h} hari berturut-turut menjaga murojaah. Semoga Allah menjadikan Al-Qur'an penolong di hari kiamat.`, hadits: "Amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit. (HR. Bukhari & Muslim)" }; }
  else if (hasil.tuntasBaru) { isi = { ik: `<span style="width:96px;height:96px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#5eead4,#0f766e);box-shadow:0 0 0 4px #e9c46a;color:#fff">${svgP(D.quran, 44)}</span>`, judul: `Syahadah Juz ${juz}`, teks: `Barakallahu fiik, ${escP(_gSapa())}. Juz ${juz} tuntas dimurojaah. Semoga menjadi cahaya bagi Ustadz/Ustadzah dan para santri.`, hadits: "Sebaik-baik kalian adalah yang belajar Al-Qur'an dan mengajarkannya. (HR. Bukhari)" }; }
  else if (persen >= 90 && sudah.mz !== hari) { sudah.mz = hari; isi = { ik: `<span style="width:96px;height:96px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#fde68a,#b45309);box-shadow:0 0 0 4px #fff3;color:#fff;font-family:'Amiri Quran','Amiri',serif;font-size:30px">مُمْتَاز</span>`, judul: persen === 100 ? "Nilai Sempurna!" : "Mumtaz!", teks: `Jazakallahu khairan, ${escP(_gSapa())}. Nilai ${persen}% hari ini. Teladan yang indah bagi para santri.`, hadits: "Orang yang mahir membaca Al-Qur'an bersama para malaikat yang mulia. (HR. Muslim)" }; }
  if (!isi) return;
  lsP.set(kunci, sudah);
  setTimeout(() => {
    const o = document.createElement("div"); o.id = "g-apr";
    o.style.cssText = "position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,47,46,.62);backdrop-filter:blur(4px)";
    o.innerHTML = `<div class="letup" style="position:relative;max-width:340px;width:100%;border-radius:28px;padding:26px 20px 18px;text-align:center;color:#fff;background:linear-gradient(160deg,#134e4a,#0f766e);box-shadow:0 0 0 2px #e9c46a,0 30px 60px -20px #000">
      <p style="margin:0 0 10px;font-family:'Amiri Quran','Amiri',serif;font-size:22px;color:#fde68a">بَارَكَ اللّٰهُ فِيكُمْ</p>${isi.ik}
      <h3 style="margin:14px 0 6px;font-size:20px;color:#fff">${isi.judul}</h3><p style="margin:0;font-size:13.5px;line-height:1.6;opacity:.95">${isi.teks}</p>
      <p style="margin:12px 0 0;padding:10px;border-radius:14px;background:rgba(255,255,255,.1);font-size:12px;line-height:1.5;color:#fde68a">${isi.hadits}</p>
      <button class="pegas" onclick="document.getElementById('g-apr').remove()" style="margin-top:14px;width:100%;border:0;border-radius:16px;padding:12px;font-weight:800;font-size:14px;color:#134e4a;background:linear-gradient(90deg,#fde68a,#e9c46a)">Aamiin, lanjut murojaah</button></div>`;
    document.body.appendChild(o);
    if (typeof konfeti === "function") konfeti(180); if (typeof bunyi === "function") bunyi(true);
  }, 1400);
}

// ── profil guru (tanpa PIN, sidik jari, ganti akun) ──
function bukaProfilGuru() {
  const baris = (ik, k, judul, sub, f) => `<button class="baris-nama kaca pegas" onclick="${f}">${icP(ik, k, 44, 15, 21)}<span style="flex:1"><b>${judul}</b><small>${sub}</small></span></button>`;
  lembar("Profil Guru", `<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><span style="width:64px;height:64px;border-radius:22px;overflow:hidden;flex:0 0 64px;box-shadow:0 0 0 2px #e9c46a">${fotoGuruHTML(P.data.santri.foto, P.data.santri.nama, 64)}</span>
      <div><b style="display:block;font-size:16px;color:var(--tx)">${escP(P.data.santri.nama)}</b><small style="color:#5a5474">Murojaah Guru · ${escP(RUANG_P[P.akun.r] ? RUANG_P[P.akun.r].nama : "")}</small></div></div>
    <div class="daftar-nama" style="max-height:none">${baris(D.piala, 3, "Papan Istiqomah", "Medali & peringkat antar guru", "tutupLembar();bukaKlasemenGuru()")}
    ${baris(D.lampu, 4, "Metode Hafalan", "Cara menghafal & murojaah", "tutupLembar();bukaMetode()")}
    ${baris(D.keluar, 2, "Selesai", "Tutup Murojaah Guru", "keluarGuru()")}</div>`);
}
function keluarGuru() { try { sessionStorage.removeItem("ps:guru"); } catch (e) {} tutupLembar(); const r = P.akun && P.akun.r; P.akun = null; P.data = null; layarMasukGuru(r || "Pa"); }

// ── buka fitur yang dipilih di menu Murojaah Guru (aplikasi guru) ──
function bukaFiturGuru(b) {
  const lain = { setor: () => bukaSetor(), teknik: () => bukaTeknikHafal(), metode: () => bukaMetode(), papan: () => bukaKlasemenGuru(), mutabaah: () => bukaMutabaah(), doa: () => bukaDoa(), dzikir: () => bukaDzikir() };
  if (lain[b]) return lain[b]();
  if (["harian", "pilihan", "ujian", "ziyadah"].includes(b)) { G.bagian = b; lsP.set("ps:bagian", b); return bukaMurojaah(); }
  if (b && MODE[b] && !["harian", "duel", "ujian", "ulang", "ziyadah"].includes(b)) { G.bagian = "pilihan"; lsP.set("ps:bagian", "pilihan"); G.mode = b; lsP.set("ps:modePil", b); return bukaMurojaah(); }
  if (b === "ulang") { G.bagian = "pilihan"; G.mode = "ulang"; return bukaMurojaah(); }
}
function layarGuruGagal(pesan) {
  $p("nav").hidden = true;
  $p("app").innerHTML = `<div class="tutup-portal"><div class="masuk"><span class="ic ic1" style="width:96px;height:96px;border-radius:32px">${svgP(D.quran, 44)}</span><h2 style="margin:18px 0 6px;font-size:22px">Murojaah Guru belum terbuka</h2><p style="margin:0 0 18px;opacity:.95">${escP(pesan || "Sesi habis.")} Buka lagi dari aplikasi guru: menu Murojaah Guru.</p><button class="tombol" onclick="masukBeranda()" style="margin-bottom:8px">${svgP(D.ulang, 18)} Coba Lagi</button><button class="tombol garis" onclick="location.href='/'">Ke Aplikasi Guru</button></div></div>`;
}

// ── foto guru (Data Guru di aplikasi kantor) menggantikan avatar hewan untuk akun guru ──
const _fotoAman = (u) => (/^https:\/\/[a-z0-9.-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(String(u || "")) ? String(u) : "");
function fotoGuruHTML(url, nama, n) {
  const u = _fotoAman(url), inisial = escP(String(nama || "?").replace(/^(ust(adz|adzah)?\.?\s+)/i, "").trim().charAt(0).toUpperCase() || "?");
  return u ? `<img src="${escP(u)}" alt="" loading="lazy" style="width:${n}px;height:${n}px;object-fit:cover;display:block;border-radius:inherit" onerror="this.outerHTML='<span style=&quot;width:${n}px;height:${n}px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(n * 0.42)}px;color:#fff;background:linear-gradient(150deg,#14b8a6,#0f766e)&quot;>${inisial}</span>'">`
    : `<span style="width:${n}px;height:${n}px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(n * 0.42)}px;color:#fff;background:linear-gradient(150deg,#14b8a6,#0f766e)">${inisial}</span>`;
}
(function () {
  if (typeof avatarSVG !== "function") return;
  const asli = avatarSVG;
  avatarSVG = function (av, id, n = 64) { // eslint-disable-line no-global-assign
    if (isGuru() && P.data && P.data.santri && id === P.data.santri.id) return fotoGuruHTML(P.data.santri.foto, P.data.santri.nama, n);
    return asli(av, id, n);
  };
})();

// ── masuk sebagai guru langsung dari Portal: HP/laptop yang sudah login di aplikasi guru (akun email, kunci "sb-akun") ──
function sesiAplikasiGuru() { try { const s = JSON.parse(localStorage.getItem("sb-akun") || "null"); return s && s.user && s.refresh_token ? s : null; } catch (e) { return null; } }
async function masukSebagaiGuru() {
  const s = sesiAplikasiGuru(), r = P.r || new URLSearchParams(location.search).get("r") || "Pa";
  // token aplikasi masih berlaku → langsung; kalau sudah kedaluwarsa, aplikasi guru yang memperbaruinya lalu kembali ke sini
  if (!s || !s.access_token || (s.expires_at || 0) * 1000 < Date.now() + 60e3) { location.href = "/?mg=" + encodeURIComponent(r); return; } // aplikasi guru memperbarui/meminta login, lalu kembali ke sini
  try {
    const res = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.access_token }, body: JSON.stringify({ aksi: "guruToken", r }) });
    const d = await res.json(); if (!d.ok) throw new Error(d.galat || "Gagal masuk");
    P.akun = { r, id: "", nama: d.nama, kelas: "Guru", tok: d.token, guru: true };
    try { sessionStorage.setItem("ps:guru", JSON.stringify(P.akun)); } catch (e) {}
    masukBeranda();
  } catch (e) { toastP(e.message); }
}

// ── ruang khusus guru: judul sendiri, layar masuk sendiri, klasemen santri tidak pernah terbuka ──
if (document.body.classList.contains("hal-guru")) document.title = "Murojaah Guru · PKBM Al Umm Barabai";
(function () {
  if (typeof bukaKlasemen !== "function") return;
  const asli = bukaKlasemen;
  bukaKlasemen = function () { return isGuru() ? bukaKlasemenGuru() : asli.apply(this, arguments); }; // eslint-disable-line no-global-assign
})();
function layarMasukGuru(r) {
  $p("nav").hidden = true;
  const ada = !!sesiAplikasiGuru(), nmR = RUANG_P[r] ? RUANG_P[r].nama : "";
  $p("app").innerHTML = `<div class="masuk-gelap">${RUANG_P[r] ? `<img class="latar-foto" src="${RUANG_P[r].foto}" alt="">` : ""}<div class="cahaya"></div><div class="panel-masuk">
    <div class="kepala-masuk"><div class="logo-masuk"><img src="assets/logo-pkbm-256.png" alt="Logo PKBM Al Umm"></div><small>PKBM AL-UMM BARABAI${nmR ? " · " + escP(nmR.toUpperCase()) : ""}</small><b>Murojaah Guru</b><span>Ruang murojaah khusus ustadz &amp; ustadzah</span></div>
    <div class="halaman"><p class="sub-masuk">MASUK</p><h2>Assalamu'alaikum, Ustadz &amp; Ustadzah</h2>
      <p style="margin:0 0 6px;font-family:'Amiri Quran','Amiri',serif;font-size:20px;color:#fde68a;text-align:center">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</p>
      <p style="margin:0 0 14px;font-size:13px;opacity:.9;text-align:center">Masuk dengan akun yang sama seperti di aplikasi guru. Tidak perlu PIN.</p>
      <button class="tombol lebar pegas" style="background:linear-gradient(150deg,#14b8a6,#0f766e);box-shadow:0 10px 20px -10px #0f766e" onclick="masukSebagaiGuru()">${svgP(D.quran, 18)} ${ada ? "Masuk dengan Akun Guru" : "Masuk lewat Aplikasi Guru"}</button>
      ${ada ? "" : `<p style="margin:10px 0 0;font-size:12px;opacity:.8;text-align:center">Belum masuk di HP ini. Anda akan diarahkan ke aplikasi guru untuk masuk, lalu kembali ke sini.</p>`}</div></div></div>`;
}
// salam suara khusus guru (suara pembawa acara ElevenLabs bila disiapkan admin; cadangan: suara HP)
function putarSalamGuru(waktu) {
  if (typeof SALAM_SUARA === "undefined" || SALAM_SUARA.senyap()) return;
  const teks = `Assalamualaikum, ${typeof namaUcap === "function" ? namaUcap(P.akun.nama) : "Ustadz"}. ${waktu}, selamat datang di Murojaah Guru Al Umm.`;
  const k = waktu.split(" ")[1].toLowerCase(), ucap = () => (typeof _salamUcap === "function" ? _salamUcap(teks) : null);
  const main = () => { let cad = false; const ganti = () => { if (!cad) { cad = true; ucap(); } }; try { const a = new Audio("/api/suara-ai?salam=guru-" + k); a.onerror = ganti; const p = a.play(); if (p && p.catch) p.catch(ganti); } catch (e) { ganti(); } };
  if (typeof _salamDenting === "function") _salamDenting().then((bisa) => { if (bisa) setTimeout(main, 450); else { const sekali = () => { document.removeEventListener("pointerdown", sekali, true); _salamDenting(); setTimeout(main, 450); }; document.addEventListener("pointerdown", sekali, true); } });
  else main();
}
