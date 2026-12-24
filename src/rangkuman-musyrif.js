// ============================================================
//  PANTAUAN MUSYRIF — tab pertama di menu Rangkuman Santri
//  Tiap musyrif melihat santri asuhan halaqahnya per hari:
//    • terdaftar di aplikasi atau belum (nama di daftar halaqah ditemukan di data santri aplikasi)
//    • pernah masuk Portal Santri atau belum (sudah membuat PIN)
//    • murojaah harian & aktivitas lain (ziyadah, latihan murojaah, musabaqah, mutaba'ah). SETOR SUARA TIDAK DIHITUNG.
//  Sumber pembagian halaqah:
//    Putra    → /api/portal?b=halaqah (langsung dari aplikasi Kesantrian); cadangan kv "musyrif:halaqah"
//    jenjang lain → kv "musyrif:halaqah" per ruang { h:[{ n:halaqah, m:musyrif, kl:kelas, k:keterangan, s:[nama | {n,id}] }], sumber, t }
//                   Paket A: dari Google Sheet "Laporan Halaqah Qira'atul Qur'an 2026/2027" (sheet "Halaqah").
//  Hanya membaca data — tidak ada yang disimpan dari halaman ini.
// ============================================================
const RM = { musyrif: null, hari: 0, saring: "semua", cari: "", buka: "", halaqah: null, peta: null, muat: false, galat: "" };
const RM_WARNA = { semua: "#4f46e5", belumDaftar: "#64748b", belumLogin: "#d97706", sudahLogin: "#2563eb", harian: "#059669", lain: "#7c3aed", kosong: "#dc2626" };
const _rmNorm = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
const _rmKata = (s) => String(s || "").toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);
const _rmRomawi = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
const _rmKelasNo = (k) => { const t = String(k || "").trim().toLowerCase().replace(/^kelas\s*/, ""); if (_rmRomawi[t]) return _rmRomawi[t]; const m = t.match(/\d+/); return m ? +m[0] : 0; };
const _rmTgl = (ms) => new Date(+ms + 8 * 3600e3).toISOString().slice(0, 10);
const _rmAngka = (n) => Math.round(+n || 0).toLocaleString("id-ID");
const _rmGelar = /^(ust|usth|ustd|ustdz|ustadz|ustadzah|ustaz|ustazah|musyrif|musyrifah|al|hj|muhammad|muhamad|muh|moh|mohammad)$/; // sama dengan functions/_wali.js intiMusyrif
const _rmInti = (n) => _rmKata(String(n || "").split(",")[0].replace(/\b[sm]\.\s?(ag|pd|h|e|kom|sos|hi|pdi|ip|ak|t|si|th)\b\.?/gi, " ")).filter((w) => w.length > 1 && !_rmGelar.test(w));
function _rmSaya(m) {
  const a = _rmInti(m), b = _rmInti(STATE.guruNama);
  if (!a.length || !b.length || a[0] !== b[0]) return false;
  return !a[1] || !b[1] || a[1].slice(0, 3) === b[1].slice(0, 3) || b.includes(a[1]);
}

// Memuat pembagian halaqah: selalu dari kv "musyrif:halaqah" ruang ini; Putra lalu diperbarui langsung dari Kesantrian (server ikut memperbarui kv).
async function _rmMuat(diam) {
  if (!RM._janji) RM._janji = (async () => {
    RM.galat = ""; const r = _rsRuang();
    try {
      const [kvH, peta] = await Promise.all([_rsKv("musyrif:halaqah"), RM.peta && RM._petaR === r ? RM.peta : _rsKv("muroj:peta")]);
      let hq = kvH && Array.isArray(kvH.h) ? kvH : { h: [] };
      if (r === "Pa") {
        try { const d = await (await fetch("/api/portal?b=halaqah&r=Pa", { headers: { Authorization: "Bearer " + (await _rsToken()) } })).json(); if (d.ok && Array.isArray(d.h) && d.h.length) hq = { sumber: d.sumber, h: d.h, t: d.t, langsung: true }; } catch (e) { /* lokal / Kesantrian tidak terjangkau → salinan kv */ }
      }
      RM.halaqah = { ...hq, r }; RM.peta = peta || {}; RM._petaR = r;
      _rmSimpanMusyrif(r, hq.h);
    } catch (e) { RM.galat = e.message; RM.halaqah = { h: [], r }; }
  })().finally(() => { RM._janji = null; });
  await RM._janji;
  if (!diam && (RKS.tab === "musyrif" || RKS.tab === "halaqah")) _rsGambar();
}
// daftar nama musyrif disimpan di HP supaya menu Rangkuman Santri langsung muncul untuk musyrif (lihat bolehRangkuman)
function _rmSimpanMusyrif(r, h) { try { localStorage.setItem("rangkuman:musyrif:" + r, JSON.stringify([...new Set((h || []).map((x) => x.m).filter(Boolean))])); } catch (e) {} }
const _rmMusyrifSaya = (r = _rsRuang()) => { try { return (JSON.parse(localStorage.getItem("rangkuman:musyrif:" + r) || "[]") || []).some(_rmSaya); } catch (e) { return false; } };
// Mode Musyrif (bukan admin, tidak ada di daftar akses): hanya santri halaqah sendiri
async function _rmBatasiMusyrif() {
  await _rmMuat(true);
  const { h } = _rmSusun(), milik = h.filter((x) => _rmSaya(x.m));
  const ids = new Set(milik.flatMap((x) => x.anggota.filter((a) => a.s).map((a) => a.s.id)));
  RKS.data.santri = RKS.data.santri.filter((s) => ids.has(s.id));
  RM.halaqah = { ...RM.halaqah, h: milik.map((x) => ({ n: x.n, m: x.m, kl: x.kl, k: x.k, s: x.anggota.map((a) => (a.s ? { n: a.s.nama, id: a.s.id } : a.e)) })) };
  RKS.musyrifSaja = milik.length ? milik[0].m : "-"; RM.musyrif = milik.length ? milik[0].m : "";
}
function _rmSetelahGambar() {
  if (!RM.halaqah || RM.halaqah.r !== _rsRuang()) _rmMuat();
  const l = document.querySelector(".rm-mus-l"), on = l && l.querySelector(".rm-mus.on"); if (on) l.scrollLeft = Math.max(0, on.offsetLeft - l.offsetLeft - 8);
  if (RM._fokus) { const c = document.getElementById("rm-cari"); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } RM._fokus = false; }
}
function _rmMuatUlang() { if (RKS.musyrifSaja) return renderRangkumanSantriInit(); RM.halaqah = null; _rsGambar(); }

// ── pasangkan nama di daftar halaqah dengan santri di aplikasi ──
function _rmSusun() {
  const santri = RKS.data.santri, byId = Object.fromEntries(santri.map((s) => [s.id, s])), dipakai = new Set();
  const h = (RM.halaqah.h || []).map((x) => ({ n: x.n || "", m: x.m || "", kl: x.kl || "", k: x.k || "", anggota: (x.s || []).map((e) => ({ e: typeof e === "string" ? { n: e } : e || {}, s: null })) }));
  // kunci ejaan longgar: "M." = Muhammad, tanpa "Al", tanpa huruf h, y = i, q = k, huruf dobel jadi satu (Queensa = Queensha, Safeeya = Safeyya)
  const ejaan = (n) => _rmKata(n).filter((w) => w !== "al").map((w) => (/^(m|muh|moh|mhd|muhd)$/.test(w) ? "muhammad" : w)).join("").replace(/h/g, "").replace(/y/g, "i").replace(/q/g, "k").replace(/(.)\1+/g, "$1");
  const cari = (e, kl, tahap) => {
    if (e.id && byId[e.id] && !dipakai.has(e.id)) return byId[e.id];
    const nn = _rmNorm(e.n); if (!nn) return null;
    const bebas = santri.filter((s) => !dipakai.has(s.id)), kn = _rmKelasNo(kl), dlm = kn ? bebas.filter((s) => _rmKelasNo(s.kelas) === kn) : bebas, satu = (c) => (c.length === 1 ? c[0] : null);
    if (tahap === 0) return satu(dlm.filter((s) => _rmNorm(s.nama) === nn)); // nama persis (di kelas yang sama bila ada kelas)
    if (tahap === 1) { const awal = _rmKata(e.n).join(" ") + " ", ej = ejaan(e.n); return satu(dlm.filter((s) => (_rmKata(s.nama).join(" ") + " ").startsWith(awal))) || satu(dlm.filter((s) => ejaan(s.nama) === ej)); } // nama panggilan / beda ejaan
    return kn ? satu(bebas.filter((s) => _rmNorm(s.nama) === nn)) : null; // nama persis di kelas lain
  };
  [0, 1, 2].forEach((tahap) => h.forEach((x) => x.anggota.forEach((a) => { if (a.s) return; const s = cari(a.e, x.kl, tahap); if (s) { a.s = s; dipakai.add(s.id); } })));
  const tanpa = santri.filter((s) => !dipakai.has(s.id));
  return { h, tanpa };
}

// ── aktivitas satu santri pada hari ke-i (indeks t14) — setor suara tidak dihitung ──
function _rmAkt(s, i) {
  const t = RKS.data.t14[i], d = s.per[i];
  const zy = +((((RM.peta || {})[s.id] || {}).zy || {})[t] || 0);
  const latihan = !!s.tLatih && _rmTgl(s.tLatih) === t && !d.ts.some((x) => Math.abs(x - s.tLatih) < 20000);
  const mus = s.rekamTgl.includes(t), mtb = s.mtbHari[i];
  return { harian: d.hn, hp: d.hp, zy, latihan, mus, mtb, lain: zy > 0 || latihan || mus || mtb != null };
}
function _rmGolong(a, akt) {
  if (!a.s) return "belumDaftar";
  if (!a.s.masuk) return "belumLogin";
  return akt.harian ? "harian" : akt.lain ? "lain" : "kosong";
}

function _rmIsi() {
  if (!RM.halaqah || RM.halaqah.r !== _rsRuang()) return `<div class="card rs-kartu rm-kosong-besar"><div class="rm-putar"></div><p>Memuat pembagian halaqah…</p></div>`;
  if (!(RM.halaqah.h || []).length) return `<div class="card rs-kartu rm-kosong-besar"><span class="rs-ik besar">🧑‍🏫</span><h4>Pembagian halaqah belum ada untuk jenjang ini</h4>
    <p>${RM.galat ? "Gagal memuat: " + _rsE(RM.galat) : _rsRuang() === "Pa" ? "Data halaqah dari aplikasi Kesantrian belum bisa dibaca. Coba muat ulang beberapa saat lagi." : "Admin perlu memasukkan daftar musyrif dan santri asuhannya terlebih dahulu."}</p>
    <button class="btn btn-outline btn-sm" onclick="_rmMuatUlang()">🔄 Muat Ulang</button></div>`;
  const { t14 } = RKS.data, iH = t14.length - 1 - RM.hari, { h, tanpa } = _rmSusun();
  const musyrif = [...new Set(h.map((x) => x.m))].map((m) => ({ m, saya: _rmSaya(m), hq: h.filter((x) => x.m === m) }));
  musyrif.sort((a, b) => b.saya - a.saya || a.m.localeCompare(b.m));
  if (RM.musyrif == null) { const s = musyrif.find((x) => x.saya); RM.musyrif = s ? s.m : ""; }
  if (RM.musyrif && !musyrif.some((x) => x.m === RM.musyrif)) RM.musyrif = "";
  const hqPilih = RM.musyrif ? h.filter((x) => x.m === RM.musyrif) : h;
  const semua = hqPilih.flatMap((x) => x.anggota.map((a) => { const akt = a.s ? _rmAkt(a.s, iH) : null; return { ...a, hq: x, akt, g: akt ? _rmGolong(a, akt) : "belumDaftar" }; }));
  const hit = { semua: semua.length, belumDaftar: 0, belumLogin: 0, sudahLogin: 0, harian: 0, lain: 0, kosong: 0 };
  semua.forEach((a) => { hit[a.g]++; if (a.s && a.s.masuk) hit.sudahLogin++; if (a.g === "harian" && a.akt.lain) hit.lain++; });
  const cocok = (a) => RM.saring === "semua" || (RM.saring === "sudahLogin" ? a.s && a.s.masuk : RM.saring === "lain" ? a.akt && a.s && a.s.masuk && a.akt.lain : a.g === RM.saring);
  const q = RM.cari.trim().toLowerCase(), tampil = semua.filter((a) => cocok(a) && (!q || (a.s ? a.s.nama : a.e.n).toLowerCase().includes(q)));
  const persen = (n, d) => (d ? Math.round((100 * n) / d) : 0);
  const namaHari = (k) => (k === 0 ? "Hari Ini" : k === 1 ? "Kemarin" : _rsTglPanjang(t14[t14.length - 1 - k]));

  const kartuMusyrif = (x, idx) => {
    const ang = x ? x.hq.flatMap((y) => y.anggota) : h.flatMap((y) => y.anggota), daftar = ang.filter((a) => a.s && a.s.masuk);
    const mur = ang.filter((a) => a.s && a.s.per[iH].hn).length, p = persen(mur, ang.length), on = x ? RM.musyrif === x.m : !RM.musyrif;
    const sub = x ? x.hq.map((y) => y.n).join(" · ") : `${h.length} halaqah`;
    return `<button class="rm-mus${on ? " on" : ""}" onclick="RM.musyrif=${x ? `RM._daftarM[${idx}]` : "''"};RM.buka='';_rsGambar()">
      <span class="rm-cincin" style="--p:${p}"><b>${p}%</b></span>
      <span class="rm-mus-t"><b>${x ? _rsE(x.m) : "🏫 Semua Halaqah"}${x && x.saya ? ' <em class="rm-saya">⭐ Saya</em>' : ""}</b><small>${_rsE(sub)}</small><small>${_rmAngka(ang.length)} santri · ${_rmAngka(daftar.length)} masuk Portal · ${_rmAngka(mur)} murojaah</small></span></button>`;
  };
  RM._daftarM = musyrif.map((x) => x.m);

  const kartuStat = [["semua", "👥", "Santri Asuhan", "semua santri di halaqah"], ["harian", "📖", "Sudah Murojaah Harian", "tantangan harian (tanpa setor suara)"], ["lain", "✨", "Aktivitas Lainnya", "ziyadah, latihan, musabaqah, mutaba'ah"], ["kosong", "💤", "Belum Ada Aktivitas", "sudah masuk Portal tapi belum murojaah"], ["sudahLogin", "🔓", "Sudah Masuk Portal", "pernah login (punya PIN)"], ["belumLogin", "🔒", "Belum Pernah Login", "terdaftar, belum membuat PIN"], ["belumDaftar", "❔", "Belum Terdaftar", "nama belum ada di data santri aplikasi"]];
  const lencana = (a) => !a.s ? `<span class="rm-lc" style="--w:${RM_WARNA.belumDaftar}">❔ Belum terdaftar</span>` : !a.s.masuk ? `<span class="rm-lc" style="--w:${RM_WARNA.belumLogin}">🔒 Belum pernah login</span>` : `<span class="rm-lc" style="--w:${RM_WARNA.sudahLogin}">🔓 Sudah login</span>`;
  const chipAkt = (akt) => {
    const c = [];
    if (akt.harian) c.push(`<span class="rm-ch" style="--w:${RM_WARNA.harian}">📖 Murojaah Harian · ${_rmAngka(akt.hp)} poin</span>`);
    if (akt.zy) c.push(`<span class="rm-ch" style="--w:${RM_WARNA.lain}">🌱 Ziyadah ${_rmAngka(akt.zy)} ayat</span>`);
    if (akt.latihan) c.push(`<span class="rm-ch" style="--w:#0891b2">🔁 Latihan Murojaah</span>`);
    if (akt.mus) c.push(`<span class="rm-ch" style="--w:#c026d3">🎙️ Musabaqah</span>`);
    if (akt.mtb != null) c.push(`<span class="rm-ch" style="--w:#0d9488">📝 Mutaba'ah ${akt.mtb} amalan</span>`);
    return c.join("") || `<span class="rm-ch" style="--w:${RM_WARNA.kosong}">⏳ Belum ada aktivitas</span>`;
  };
  const titik = (s) => [6, 5, 4, 3, 2, 1, 0].map((k) => { const i = t14.length - 1 - k, a = _rmAkt(s, i); return `<i class="${a.harian ? "h" : a.lain ? "l" : ""}${k === RM.hari ? " kini" : ""}" title="${_rsTglPanjang(t14[i])}: ${a.harian ? "murojaah harian" : a.lain ? "aktivitas lain" : "tidak ada"}"></i>`; }).join("");
  const terakhir = (s) => { for (let k = 0; k < t14.length; k++) { const a = _rmAkt(s, t14.length - 1 - k); if (a.harian || a.lain) return k === 0 ? "aktif hari ini" : k === 1 ? "terakhir aktif kemarin" : `terakhir aktif ${k} hari lalu`; } return "tidak ada aktivitas 14 hari"; }; // setor suara tidak dihitung
  const rinci = (a) => {
    if (!a.s) return `<div class="rm-rinci"><p class="rm-info">❔ Nama <b>${_rsE(a.e.n)}</b> ada di daftar halaqah, tetapi belum ditemukan di data santri aplikasi (Buku Induk). Kemungkinan ejaan nama berbeda atau santri belum didaftarkan. Mohon sampaikan ke admin.</p></div>`;
    const s = a.s;
    return `<div class="rm-rinci">
      ${!s.masuk ? `<p class="rm-info kuning">🔒 Santri ini belum pernah masuk Portal Santri. Ingatkan santri / wali untuk masuk dengan nama, tanggal lahir, lalu membuat PIN.</p>` : ""}
      <div class="rsd-angka"><span><b>${_rmAngka(s.p)}</b>Total Poin</span><span><b>${s.aktif7}</b>Hari Aktif (7 hari)</span><span><b>${s.streak}</b>Hari Beruntun</span><span><b>${s.tepat != null ? s.tepat + "%" : "-"}</b>Ketepatan</span><span><b>${s.juz}</b>Juz Tuntas</span><span><b>${s.mtbPersen}%</b>Mutaba'ah Bulan Ini</span></div>
      <table class="rsd-tabel"><thead><tr><th>Tanggal</th><th>Aktivitas</th></tr></thead><tbody>${[0, 1, 2, 3, 4, 5, 6].map((k) => { const i = t14.length - 1 - k; return `<tr${k === RM.hari ? ' class="rm-kini"' : ""}><td>${_rsTglPanjang(t14[i])}</td><td><div class="rm-chs">${chipAkt(_rmAkt(s, i))}</div></td></tr>`; }).join("")}</tbody></table>
      ${s.wa ? `<div class="rm-aksi"><button class="btn btn-outline btn-sm" onclick="_rmWa('${s.id}')">💬 Ingatkan lewat WA Wali</button></div>` : ""}</div>`;
  };
  const baris = (a, j) => {
    const kunci = a.s ? a.s.id : "x" + j + _rmNorm(a.e.n), buka = RM.buka === kunci, nama = a.s ? a.s.nama : a.e.n;
    const ini = _rmKata(nama).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    return `<div class="rm-santri${buka ? " buka" : ""}" style="--w:${RM_WARNA[a.g]}">
      <button class="rm-baris" onclick="RM.buka=RM.buka===${JSON.stringify(kunci).replace(/"/g, "&quot;")}?'':${JSON.stringify(kunci).replace(/"/g, "&quot;")};_rsGambar()">
        <span class="rm-av">${_rsE(ini)}</span>
        <span class="rm-nm"><b>${_rsE(nama)}</b><small>${a.s ? _rsE(a.s.kelas) + " · " : ""}${lencana(a)}${a.s && a.s.masuk && terakhir(a.s) ? ` <span class="rm-akhir">· ${terakhir(a.s)}</span>` : ""}</small>
          ${a.s && a.s.masuk ? `<span class="rm-chs">${chipAkt(a.akt)}</span>` : ""}</span>
        ${a.s ? `<span class="rm-titik">${titik(a.s)}</span>` : ""}<span class="rsd-panah">${buka ? "▲" : "▼"}</span></button>
      ${a.s && a.s.wa && (a.g === "belumLogin" || a.g === "kosong") ? `<div class="rm-wa"><button class="rm-tb" style="--w:#16a34a" onclick="_rmWa('${a.s.id}', '${a.g === "belumLogin" ? "login" : "murojaah"}')">💬 ${a.g === "belumLogin" ? "Kirim cara masuk Portal ke wali" : "Ingatkan wali: belum murojaah"}</button></div>` : ""}
      ${buka ? rinci(a) : ""}</div>`;
  };
  const urutG = { kosong: 0, belumLogin: 1, belumDaftar: 2, lain: 3, harian: 4 };
  const urut = (l) => l.slice().sort((x, y) => urutG[x.g] - urutG[y.g] || (x.s ? x.s.nama : x.e.n).localeCompare(y.s ? y.s.nama : y.e.n));
  const grupHtml = hqPilih.map((x) => {
    const l = urut(tampil.filter((a) => a.hq === x)); if (!l.length) return "";
    const ang = x.anggota.length, mur = x.anggota.filter((a) => a.s && a.s.per[iH].hn).length, msk = x.anggota.filter((a) => a.s && a.s.masuk).length;
    return `<div class="card rs-kartu rm-grup"><div class="rm-grup-k"><span class="rs-ik">📗</span><div><h4>${_rsE(x.n)}</h4><small>👤 Musyrif: ${_rsE(x.m)}${x.kl ? " · Kelas " + _rsE(x.kl) : ""}${x.k ? " · " + _rsE(x.k) : ""}</small></div>
        <div class="rm-grup-n"><b>${mur}/${ang}</b><small>murojaah</small></div></div>
      <div class="rm-pita"><i style="width:${persen(mur, ang)}%;background:${RM_WARNA.harian}"></i><i style="width:${persen(msk - mur, ang)}%;background:${RM_WARNA.sudahLogin}"></i></div>
      <div class="rm-pita-k"><span><i style="background:${RM_WARNA.harian}"></i>Murojaah harian ${mur}</span><span><i style="background:${RM_WARNA.sudahLogin}"></i>Masuk Portal ${msk}</span><span><i></i>Belum masuk ${ang - msk}</span></div>
      ${l.map(baris).join("")}</div>`;
  }).join("");

  return `<div class="rm-wrap">
    <div class="card rs-kartu rm-atas"><div class="rm-atas-k"><div><h4>🧑‍🏫 Pantauan Musyrif</h4><small>${RKS.musyrifSaja ? "<b>Mode Musyrif:</b> hanya santri halaqah Anda. " : ""}Siapa saja santri asuhan yang sudah masuk Portal dan sudah murojaah. Setor suara tidak dihitung. Sumber halaqah: ${_rsE(RM.halaqah.sumber || "pembagian halaqah")}.</small></div>
      <div class="rm-tombol"><button class="rm-tb" style="--w:#059669" onclick="_rmSalin()">📋 Salin Laporan</button><button class="rm-tb" style="--w:#2563eb" onclick="_rmMuatUlang()">🔄 Muat Ulang</button></div></div>
      <div class="rm-mus-l">${musyrif.map((x, i) => (x.saya ? kartuMusyrif(x, i) : "")).join("")}${RKS.musyrifSaja ? "" : kartuMusyrif(null, -1)}${musyrif.map((x, i) => (x.saya ? "" : kartuMusyrif(x, i))).join("")}</div>
      <div class="rm-hari">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<button class="${RM.hari === k ? "on" : ""}" onclick="RM.hari=${k};_rsGambar()">📅 ${namaHari(k)}</button>`).join("")}</div></div>
    <div class="rm-stat">${kartuStat.map(([k, ik, n, ket], j) => `<button class="rm-st rs-muncul${RM.saring === k ? " on" : ""}" style="--w:${RM_WARNA[k]};animation-delay:${j * 45}ms" onclick="RM.saring=RM.saring==='${k}'&&'${k}'!=='semua'?'semua':'${k}';RM.buka='';_rsGambar()">
        <span class="rm-st-ik">${ik}</span><span class="rm-st-t"><small>${n}</small><b data-angka="${hit[k]}">${_rmAngka(hit[k])}</b><em>${k === "semua" ? `${namaHari(RM.hari).toLowerCase()}` : `${persen(hit[k], hit.semua)}% · ${ket}`}</em></span></button>`).join("")}</div>
    <div class="rm-alat"><input id="rm-cari" class="rsd-cari" placeholder="🔎 Cari nama santri asuhan" value="${_rsE(RM.cari)}" oninput="clearTimeout(window._rmCariT);const v=this.value;window._rmCariT=setTimeout(()=>{RM.cari=v;RM._fokus=true;_rsGambar()},300)">
      ${RM.saring !== "semua" ? `<button class="rm-tb" style="--w:${RM_WARNA[RM.saring]}" onclick="RM.saring='semua';_rsGambar()">✖ Hapus saringan: ${_rsE(kartuStat.find((x) => x[0] === RM.saring)[2])}</button>` : ""}</div>
    <div class="rm-leg"><span><i class="h"></i>Murojaah harian</span><span><i class="l"></i>Aktivitas lain saja</span><span><i></i>Tidak ada</span><span class="rm-leg-k">titik = 7 hari terakhir, kanan = hari ini</span></div>
    ${grupHtml || `<div class="card rs-kartu"><p class="rs-kosong">Tidak ada santri yang cocok dengan saringan ini.</p></div>`}
    ${typeof isAdmin === "function" && isAdmin() && !RM.musyrif && tanpa.length ? `<details class="card rs-kartu rm-tanpa"><summary>🧭 ${_rmAngka(tanpa.length)} santri di aplikasi belum masuk halaqah mana pun (khusus admin)</summary><div class="rm-tanpa-l">${tanpa.map((s) => `<span>${_rsE(s.nama)} <small>${_rsE(s.kelas)}</small></span>`).join("")}</div></details>` : ""}
  </div>`;
}

function _rmSalin() {
  const { t14 } = RKS.data, iH = t14.length - 1 - RM.hari, { h } = _rmSusun(), hq = RM.musyrif ? h.filter((x) => x.m === RM.musyrif) : h;
  const teks = hq.map((x) => {
    const g = { harian: [], lain: [], kosong: [], belumLogin: [], belumDaftar: [] };
    x.anggota.forEach((a) => { const akt = a.s ? _rmAkt(a.s, iH) : null; g[akt ? _rmGolong(a, akt) : "belumDaftar"].push(a.s ? a.s.nama : a.e.n); });
    const bag = [["✅ Sudah murojaah harian", g.harian], ["✨ Aktivitas lain saja", g.lain], ["⏳ Belum ada aktivitas", g.kosong], ["🔒 Belum pernah masuk Portal", g.belumLogin], ["❔ Belum terdaftar di aplikasi", g.belumDaftar]].filter((b) => b[1].length);
    return `*Halaqah ${x.n}* — ${x.m}\n` + bag.map(([j, l]) => `${j} (${l.length}):\n${l.map((n, i) => `${i + 1}. ${n}`).join("\n")}`).join("\n\n");
  }).join("\n\n────────\n\n");
  const isi = `📊 Pantauan Murojaah Portal Santri\n📅 ${_rsTglPanjang(t14[iH])}\n\n${teks}`;
  (navigator.clipboard ? navigator.clipboard.writeText(isi) : Promise.reject()).then(() => toast("Laporan disalin, siap ditempel di WhatsApp", "success")).catch(() => toast("Gagal menyalin", "error"));
}

// ── WA ke wali: "login" = belum pernah masuk Portal (kirim cara masuk), "murojaah" = sudah masuk tapi belum murojaah ──
function _rmWa(id, jenis) {
  const s = _rsCari(id); if (!s || !s.wa) return; let n = String(s.wa).replace(/\D/g, ""); if (n.startsWith("0")) n = "62" + n.slice(1);
  jenis = jenis || (s.masuk ? "murojaah" : "login");
  const tautan = `${typeof PSA_DOMAIN !== "undefined" ? PSA_DOMAIN : location.origin}/portal?r=${_rsRuang()}`, hq = ((RM.halaqah || {}).h || []).find((x) => (x.s || []).some((e) => e && (e.id === id || _rmNorm(e.n || e) === _rmNorm(s.nama)))), dari = hq ? `musyrif halaqah ${hq.n}` : "musyrif halaqah";
  let t = jenis === "login"
    ? `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. Bapak/Ibu wali dari ananda *${s.nama}* (${s.kelas}).\nKami ${dari} PKBM Al Umm Barabai. Ananda *belum pernah masuk Portal Santri* untuk murojaah hafalan harian.\n\nCara masuk:\n1. Buka ${tautan}\n2. Pilih kelas dan nama ananda\n3. Isi tanggal lahir ananda\n4. Buat PIN 4 sampai 8 angka (dirahasiakan)\n\nSetelah masuk, cukup kerjakan *Tantangan Harian* 10 soal setiap hari. Mohon bantuan Bapak/Ibu mendampingi ananda. Jazakumullahu khairan.`
    : `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. Bapak/Ibu wali dari ananda *${s.nama}* (${s.kelas}).\nKami ${dari} PKBM Al Umm Barabai ingin mengingatkan, hari ini ananda *belum murojaah* di Portal Santri.\n\nMohon ananda diingatkan untuk mengerjakan *Tantangan Harian* (10 soal, sekitar 10 menit) di ${tautan}. Amalan yang paling dicintai Allah adalah yang rutin walau sedikit. Jazakumullahu khairan.`;
  if (typeof waAmanKomputer === "function") t = waAmanKomputer(t);
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(t)}`, "_blank");
}

// ════════════════════ DATA HALAQAH (khusus admin) ════════════════════
// Paket A & Putri: diatur admin di sini (kv "musyrif:halaqah"). Putra: otomatis dari aplikasi Kesantrian (hanya dilihat).
const DH = { edit: -1, draf: null, cari: "" };
function _dhIsi() {
  if (!RM.halaqah || RM.halaqah.r !== _rsRuang()) return `<div class="card rs-kartu rm-kosong-besar"><div class="rm-putar"></div><p>Memuat data halaqah…</p></div>`;
  const r = _rsRuang(), otomatis = r === "Pa", { h, tanpa } = _rmSusun(), jml = h.reduce((t, x) => t + x.anggota.length, 0), blm = h.reduce((t, x) => t + x.anggota.filter((a) => !a.s).length, 0);
  const waktu = RM.halaqah.t ? new Date(RM.halaqah.t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";
  if (DH.edit >= -2 && DH.draf && !otomatis) return _dhForm();
  return `<div class="rm-wrap">
    <div class="card rs-kartu"><div class="rm-atas-k"><div><h4>📗 Data Halaqah · ${_rsE(RS_NAMA_R[r] || r)}</h4><small>${otomatis ? `🔄 Otomatis dari <b>aplikasi Kesantrian</b>: setiap perubahan halaqah di sana ikut berubah di sini saat halaman ini dibuka. Terakhir berubah: ${_rsE(waktu)}.` : `Diatur admin. Sumber: ${_rsE(RM.halaqah.sumber || "-")}. Terakhir disimpan: ${_rsE(waktu)}.`}</small></div>
      <div class="rm-tombol">${otomatis ? `<button class="rm-tb" style="--w:#2563eb" onclick="_rmMuatUlang()">🔄 Sinkron Sekarang</button>` : `<button class="rm-tb" style="--w:#059669" onclick="_dhBaru()">➕ Tambah Halaqah</button>`}</div></div>
      <div class="rm-stat" style="margin-top:10px">${[["📗", "Halaqah", h.length, "#4f46e5"], ["🧑‍🏫", "Musyrif", new Set(h.map((x) => x.m)).size, "#0891b2"], ["👥", "Santri di Halaqah", jml, "#059669"], ["❔", "Nama Belum Terdaftar", blm, "#64748b"], ["🧭", "Santri Belum Punya Halaqah", tanpa.length, "#d97706"]].map(([ik, n, v, w]) => `<div class="rm-st" style="--w:${w};cursor:default"><span class="rm-st-ik">${ik}</span><span class="rm-st-t"><small>${n}</small><b>${_rmAngka(v)}</b></span></div>`).join("")}</div></div>
    ${h.map((x, i) => `<div class="card rs-kartu rm-grup"><div class="rm-grup-k"><span class="rs-ik">📗</span><div><h4>${_rsE(x.n)}</h4><small>👤 Musyrif: ${_rsE(x.m)}${x.kl ? " · Kelas " + _rsE(x.kl) : ""}${x.k ? " · " + _rsE(x.k) : ""}</small></div>
        ${otomatis ? "" : `<div class="rm-tombol"><button class="rm-tb" style="--w:#2563eb" onclick="_dhUbah(${i})">✏️ Ubah</button><button class="rm-tb" style="--w:#dc2626" onclick="_dhHapus(${i})">🗑️ Hapus</button></div>`}</div>
      <div class="rm-tanpa-l">${x.anggota.map((a) => `<span style="${a.s ? "" : "background:color-mix(in srgb,#d97706 16%,transparent)"}">${a.s ? "✓" : "❔"} ${_rsE(a.s ? a.s.nama : a.e.n)} ${a.s ? `<small>${_rsE(a.s.kelas)}</small>` : "<small>belum terdaftar</small>"}</span>`).join("")}</div></div>`).join("") || `<div class="card rs-kartu"><p class="rs-kosong">Belum ada halaqah. ${otomatis ? "" : "Tekan ➕ Tambah Halaqah."}</p></div>`}
    ${tanpa.length ? `<details class="card rs-kartu rm-tanpa" open><summary>🧭 ${_rmAngka(tanpa.length)} santri belum masuk halaqah mana pun</summary><div class="rm-tanpa-l">${tanpa.map((s) => `<span>${_rsE(s.nama)} <small>${_rsE(s.kelas)}</small></span>`).join("")}</div></details>` : ""}
  </div>`;
}
function _dhSimpanan() { return (RM.halaqah.h || []).map((x) => ({ ...x, s: (x.s || []).slice() })); }
function _dhBaru() { DH.edit = -2; DH.draf = { n: "", m: "", kl: "", k: "", s: [] }; DH.cari = ""; _rsGambar(); }
function _dhUbah(i) {
  const { h } = _rmSusun(), x = h[i]; DH.edit = i; DH.cari = "";
  DH.draf = { n: x.n, m: x.m, kl: x.kl, k: x.k, s: x.anggota.map((a) => (a.s ? { n: a.s.nama, id: a.s.id } : a.e)) }; _rsGambar();
}
function _dhForm() {
  const d = DH.draf, r = _rsRuang(), { h } = _rmSusun(), milikLain = {};
  h.forEach((x, i) => { if (i !== DH.edit) x.anggota.forEach((a) => { if (a.s) milikLain[a.s.id] = x.n; }); });
  const dipilih = new Set(d.s.filter((e) => e.id).map((e) => e.id)), q = DH.cari.toLowerCase();
  const guru = [...new Set((LOOKUP.guruAll || []).filter((g) => g.status_aktif !== false && (!Array.isArray(g.ruang) || g.ruang.includes(r))).map((g) => g.nama))].sort();
  const santri = RKS.data.santri.slice().sort((a, b) => (_rmKelasNo(a.kelas) - _rmKelasNo(b.kelas)) || a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama)).filter((s) => !q || s.nama.toLowerCase().includes(q) || s.kelas.toLowerCase().includes(q));
  return `<div class="card rs-kartu dh-form"><h4>${DH.edit === -2 ? "➕ Tambah Halaqah" : "✏️ Ubah Halaqah"}</h4><small>Centang santri asuhan. Santri yang sudah ada di halaqah lain akan dipindahkan ke halaqah ini.</small>
    <div class="dh-grid"><label>📗 Nama Halaqah<input id="dh-n" class="rsd-cari" value="${_rsE(d.n)}" placeholder="mis. Abu Bakar"></label>
      <label>🧑‍🏫 Musyrif / Musyrifah<input id="dh-m" class="rsd-cari" list="dh-guru" value="${_rsE(d.m)}" placeholder="pilih atau ketik nama"><datalist id="dh-guru">${guru.map((g) => `<option value="${_rsE(g)}">`).join("")}</datalist></label>
      <label>🏫 Kelas (boleh kosong)<input id="dh-kl" class="rsd-cari" value="${_rsE(d.kl)}" placeholder="mis. 3"></label>
      <label>🏷️ Keterangan (boleh kosong)<input id="dh-k" class="rsd-cari" value="${_rsE(d.k)}" placeholder="mis. Juz 30"></label></div>
    <div class="rm-alat" style="margin:10px 0"><input id="dh-cari" class="rsd-cari" placeholder="🔎 Cari santri atau kelas" value="${_rsE(DH.cari)}" oninput="_dhCatat();clearTimeout(window._dhT);const v=this.value;window._dhT=setTimeout(()=>{DH.cari=v;_rsGambar();const c=document.getElementById('dh-cari');if(c){c.focus();c.setSelectionRange(v.length,v.length)}},300)"><span class="rm-lc" style="--w:#059669">✓ ${dipilih.size} dipilih</span></div>
    ${d.s.filter((e) => !e.id).length ? `<p class="rm-info kuning">❔ Nama belum terdaftar di aplikasi (tetap disimpan): ${d.s.filter((e) => !e.id).map((e) => `<b>${_rsE(e.n)}</b> <button class="rm-x" onclick="_dhCatat();DH.draf.s=DH.draf.s.filter(x=>x.id||x.n!==${JSON.stringify(e.n).replace(/"/g, "&quot;")});_rsGambar()">✕</button>`).join(" · ")}</p>` : ""}
    <div class="dh-santri">${santri.map((s) => `<label class="${dipilih.has(s.id) ? "on" : ""}"><input type="checkbox" ${dipilih.has(s.id) ? "checked" : ""} onchange="_dhCatat();_dhCentang('${s.id}',this.checked)"><span><b>${_rsE(s.nama)}</b><small>${_rsE(s.kelas)}${milikLain[s.id] ? " · di " + _rsE(milikLain[s.id]) : ""}</small></span></label>`).join("")}</div>
    <div class="rm-tombol" style="margin-top:12px"><button class="rm-tb" style="--w:#059669" onclick="_dhSimpan()">💾 Simpan Halaqah</button><button class="rm-tb" style="--w:#64748b" onclick="DH.edit=-1;DH.draf=null;_rsGambar()">✖ Batal</button></div></div>`;
}
function _dhCatat() { const d = DH.draf; if (!d) return; ["n", "m", "kl", "k"].forEach((k) => { const el = document.getElementById("dh-" + k); if (el) d[k] = el.value.trim(); }); }
function _dhCentang(id, on) { const d = DH.draf, s = _rsCari(id); d.s = d.s.filter((e) => e.id !== id); if (on && s) d.s.push({ n: s.nama, id }); _rsGambar(); }
async function _dhTulis(h, pesan) {
  const isi = { h, sumber: "Diatur admin di Data Halaqah", t: Date.now() };
  try { await _kvGabung("musyrif:halaqah", isi); RM.halaqah = { ...RM.halaqah, ...isi }; _rmSimpanMusyrif(_rsRuang(), h); DH.edit = -1; DH.draf = null; toast(pesan, "success"); _rsGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
function _dhSimpan() {
  _dhCatat(); const d = DH.draf; if (!d.n || !d.m) return toast("Nama halaqah dan musyrif wajib diisi", "warn");
  const ids = new Set(d.s.filter((e) => e.id).map((e) => e.id)), baru = { n: d.n, m: d.m, kl: d.kl, k: d.k, s: d.s };
  // susun ulang dari hasil pencocokan supaya semua anggota tersimpan dengan id; santri yang dipindah dikeluarkan dari halaqah lamanya
  const { h } = _rmSusun(), semua = h.map((x) => ({ n: x.n, m: x.m, kl: x.kl, k: x.k, s: x.anggota.filter((a) => !(a.s && ids.has(a.s.id))).map((a) => (a.s ? { n: a.s.nama, id: a.s.id } : a.e)) }));
  if (DH.edit >= 0) semua[DH.edit] = baru; else semua.push(baru);
  _dhTulis(semua, "Halaqah disimpan");
}
async function _dhHapus(i) {
  const x = (RM.halaqah.h || [])[i]; if (!x) return;
  const ok = typeof konfirmasiTema === "function" ? await konfirmasiTema(`Halaqah ${x.n} (${x.m}) akan dihapus dari daftar. Santrinya menjadi "belum punya halaqah".`, { judul: "Hapus Halaqah", ikon: "🗑️", teksYa: "Ya, Hapus" }) : confirm(`Hapus halaqah ${x.n}?`);
  if (!ok) return;
  const { h } = _rmSusun(); _dhTulis(h.filter((_, k) => k !== i).map((y) => ({ n: y.n, m: y.m, kl: y.kl, k: y.k, s: y.anggota.map((a) => (a.s ? { n: a.s.nama, id: a.s.id } : a.e)) })), "Halaqah dihapus");
}
(function _rmGaya() {
  if (document.getElementById("rm-gaya")) return;
  const st = document.createElement("style"); st.id = "rm-gaya";
  st.textContent = `.rm-wrap{display:grid;gap:12px}
.rm-atas-k{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.rm-tombol{display:flex;gap:6px;flex-wrap:wrap}
.rm-tb{border:1px solid color-mix(in srgb,var(--w) 30%,transparent);background:color-mix(in srgb,var(--w) 11%,transparent);color:var(--w);border-radius:12px;padding:8px 12px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;transition:.2s}.rm-tb:hover{background:color-mix(in srgb,var(--w) 20%,transparent)}.rm-tb:active{transform:scale(.97)}
.rm-mus-l{display:flex;gap:8px;overflow-x:auto;padding:10px 2px 6px;scroll-snap-type:x mandatory}
.rm-mus{flex:0 0 auto;scroll-snap-align:start;display:flex;gap:10px;align-items:center;text-align:left;min-width:230px;max-width:300px;border:1px solid var(--border,rgba(0,0,0,.08));background:var(--card-bg,var(--surface,#fff));color:var(--text-primary);border-radius:16px;padding:10px 12px;font:inherit;cursor:pointer;transition:.25s}
.rm-mus:hover{border-color:var(--rs1)}.rm-mus.on{border-color:transparent;background:linear-gradient(135deg,var(--rs3),var(--rs1) 60%,var(--rs2));color:#fff;box-shadow:0 10px 22px -12px var(--rs1)}
.rm-mus-t{display:flex;flex-direction:column;min-width:0}.rm-mus-t b{font-size:13.5px;line-height:1.25}.rm-mus-t small{font-size:11px;opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rm-saya{font-style:normal;font-size:10px;padding:1px 6px;border-radius:99px;background:#fbbf24;color:#422006;vertical-align:middle}
.rm-cincin{--p:0;flex:0 0 46px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#10b981 calc(var(--p)*1%),color-mix(in srgb,currentColor 14%,transparent) 0)}
.rm-cincin b{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:10.5px;background:var(--card-bg,var(--surface,#fff));color:var(--text-primary)}.rm-mus.on .rm-cincin b{background:rgba(255,255,255,.16);color:#fff}
.rm-hari{display:flex;gap:6px;overflow-x:auto;padding-top:4px}.rm-hari button{flex:0 0 auto;border:1px solid var(--border,rgba(0,0,0,.08));background:none;color:var(--text-secondary);border-radius:99px;padding:6px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.rm-hari button.on{background:var(--rs1);border-color:var(--rs1);color:#fff}
.rm-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
.rm-st{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid color-mix(in srgb,var(--w) 22%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--w) 13%,transparent),color-mix(in srgb,var(--w) 3%,transparent));color:var(--text-primary);border-radius:16px;padding:12px;font:inherit;cursor:pointer;transition:.25s}
.rm-st:hover{transform:translateY(-2px);box-shadow:0 10px 20px -14px var(--w)}.rm-st.on{background:linear-gradient(135deg,var(--w),color-mix(in srgb,var(--w) 70%,#000));color:#fff;border-color:transparent;box-shadow:0 12px 24px -14px var(--w)}
.rm-st-ik{flex:0 0 40px;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font-size:19px;background:color-mix(in srgb,var(--w) 18%,transparent)}.rm-st.on .rm-st-ik{background:rgba(255,255,255,.2)}
.rm-st-t{display:flex;flex-direction:column;min-width:0}.rm-st-t small{font-size:11.5px;font-weight:700;opacity:.85}.rm-st-t b{font-size:24px;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--w)}.rm-st.on .rm-st-t b{color:#fff}.rm-st-t em{font-style:normal;font-size:10.5px;opacity:.75;line-height:1.3}
.rm-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.rm-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:var(--text-secondary);padding:0 4px}.rm-leg span{display:flex;gap:5px;align-items:center}.rm-leg-k{margin-left:auto}
.rm-leg i,.rm-titik i{width:10px;height:10px;border-radius:50%;display:inline-block;background:color-mix(in srgb,var(--text-secondary) 25%,transparent)}.rm-leg i.h,.rm-titik i.h{background:#10b981}.rm-leg i.l,.rm-titik i.l{background:#8b5cf6}
.rm-grup-k{display:flex;gap:10px;align-items:center}.rm-grup-k>div:nth-child(2){flex:1;min-width:0}.rm-grup-k h4{margin:0;font-size:15px}.rm-grup-k small{color:var(--text-secondary);font-size:12px}
.rm-grup-n{text-align:right}.rm-grup-n b{display:block;font-size:20px;color:#059669;font-variant-numeric:tabular-nums}.rm-grup-n small{font-size:10.5px;color:var(--text-secondary)}
.rm-pita{display:flex;height:9px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--text-secondary) 16%,transparent);margin:10px 0 6px}.rm-pita i{display:block;height:100%;transition:width .8s cubic-bezier(.2,.8,.2,1)}
.rm-pita-k{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--text-secondary);margin-bottom:8px}.rm-pita-k span{display:flex;gap:4px;align-items:center}.rm-pita-k i{width:9px;height:9px;border-radius:3px;background:color-mix(in srgb,var(--text-secondary) 25%,transparent)}
.rm-santri{border-radius:14px;margin-top:6px;border:1px solid var(--border,rgba(0,0,0,.07));border-left:4px solid var(--w);overflow:hidden;transition:.2s}.rm-santri.buka{box-shadow:0 10px 24px -18px var(--w)}
.rm-baris{width:100%;display:flex;gap:10px;align-items:center;padding:10px 12px;border:0;background:none;font:inherit;text-align:left;cursor:pointer;color:inherit}.rm-baris:hover{background:color-mix(in srgb,var(--w) 6%,transparent)}
.rm-av{flex:0 0 38px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(135deg,var(--w),color-mix(in srgb,var(--w) 65%,#000))}
.rm-nm{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.rm-nm b{font-size:14.5px;color:var(--text-primary)}.rm-nm small{font-size:11.5px;color:var(--text-secondary)}.rm-akhir{white-space:nowrap}
.rm-lc{display:inline-block;padding:1px 8px;border-radius:99px;font-size:10.5px;font-weight:800;color:var(--w);background:color-mix(in srgb,var(--w) 14%,transparent)}
.rm-chs{display:flex;flex-wrap:wrap;gap:4px}.rm-ch{display:inline-flex;align-items:center;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;color:var(--w);background:color-mix(in srgb,var(--w) 12%,transparent);border:1px solid color-mix(in srgb,var(--w) 22%,transparent)}
.rm-titik{display:flex;gap:3px}.rm-titik i.kini{outline:2px solid color-mix(in srgb,var(--rs1) 55%,transparent);outline-offset:1px}
.rm-rinci{padding:2px 12px 12px}.rm-rinci .rsd-tabel td{vertical-align:middle}.rm-kini td{background:color-mix(in srgb,var(--rs1) 8%,transparent)!important;font-weight:700}
.rm-info{margin:4px 0 10px;padding:10px 12px;border-radius:12px;font-size:12.5px;background:color-mix(in srgb,#64748b 12%,transparent);color:var(--text-primary)}.rm-info.kuning{background:color-mix(in srgb,#d97706 13%,transparent)}
.rm-aksi{margin-top:10px;display:flex;gap:6px}
.rm-tanpa summary{cursor:pointer;font-weight:700;font-size:13.5px}.rm-tanpa-l{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.rm-tanpa-l span{font-size:12px;padding:3px 9px;border-radius:99px;background:color-mix(in srgb,var(--text-secondary) 12%,transparent)}.rm-tanpa-l small{color:var(--text-secondary)}
.rm-kosong-besar{text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 16px!important}.rm-kosong-besar p{color:var(--text-secondary);font-size:13px;margin:0;max-width:460px}
.rm-putar{width:34px;height:34px;border-radius:50%;border:3px solid color-mix(in srgb,var(--rs1) 20%,transparent);border-top-color:var(--rs1);animation:rmPutar .8s linear infinite}@keyframes rmPutar{to{transform:rotate(360deg)}}
.rm-wa{padding:0 12px 10px 60px;margin-top:-4px}.rm-x{border:0;background:none;color:#dc2626;cursor:pointer;font-weight:800}
.dh-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px}.dh-grid label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:var(--text-secondary)}
.dh-santri{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;max-height:420px;overflow:auto;padding:2px}.dh-santri label{display:flex;gap:8px;align-items:center;border:1px solid var(--border,rgba(0,0,0,.08));border-radius:12px;padding:8px 10px;cursor:pointer}.dh-santri label.on{border-color:#059669;background:color-mix(in srgb,#059669 10%,transparent)}.dh-santri span{display:flex;flex-direction:column;min-width:0}.dh-santri b{font-size:13px;color:var(--text-primary)}.dh-santri small{font-size:11px;color:var(--text-secondary)}
@media(max-width:600px){.rm-stat{grid-template-columns:1fr 1fr}.rm-st{padding:10px}.rm-st-t b{font-size:20px}.rm-st-t em{display:none}.rm-titik{display:none}.rm-mus{min-width:210px}.rm-leg-k{display:none}}`;
  document.head.appendChild(st);
})();
