// ============================================================
//  PANTAU KELENGKAPAN NILAI RAPOR — admin & kepala sekolah (Per Guru & Per Kelas), wali kelas (Per Kelas kelasnya)
//  Per guru: tiap kelas·mapel yang diajarnya (dari jadwal aktif) → berapa santri sudah punya nilai akhir
//  & nilai UAS. Wali kelas: catatan rapor (Indonesia & Arab). Tombol WA berisi daftar yang belum lengkap.
// ============================================================
const PK = { data: null, hanyaBelum: true, tab: "guru", kelas: "", buka: {} };
const _pkBolehSemua = () => isAdmin() || (typeof isKepsek === "function" && isKepsek());
const _pkKelasWali = () => (LOOKUP.kelas || []).filter((k) => guruWaliKelasDari(k.id)?.id === STATE.guruId);

async function bukaKelengkapanNilai(prefix, tab) {
  await ensureLookups();
  const semua = _pkBolehSemua(), wali = _pkKelasWali();
  if (!semua && !wali.length) { toast("Fitur ini untuk admin, kepala sekolah & wali kelas", "err"); return; }
  const a = semesterAktifSekarang();
  PK.semester = (prefix && qs(prefix + "-semester")?.value) || PK.semester || a.semester;
  PK.tahun = (prefix && qs(prefix + "-tahun")?.value) || PK.tahun || a.ta;
  PK.tab = semua ? tab || PK.tab || "guru" : "kelas";
  const pilih = prefix && qs(prefix + "-kelas")?.value;
  if (!semua) PK.kelas = wali.some((k) => k.id === pilih) ? pilih : wali[0].id;
  else if (pilih) PK.kelas = pilih;
  PK.data = null; PK.kelasData = null;
  _pkKerangka(); _pkMuat();
}
function _pkKerangka() {
  const semua = _pkBolehSemua(), e = escapeHtml;
  const kelasOpsi = (semua ? LOOKUP.kelas || [] : _pkKelasWali()).map((k) => `<option value="${k.id}" ${PK.kelas === k.id ? "selected" : ""}>${e(_pkKelas(k))}</option>`).join("");
  openModal(`<div class="pkx">
    <div class="pkx-hero"><i class="pkx-orb a"></i><i class="pkx-orb b"></i>
      <div class="pkx-hero-teks"><div class="pkx-judul">📋 Pantau Kelengkapan Nilai</div><div class="pkx-sub">Rapor Semester ${e(PK.semester)} ${e(PK.tahun)}</div></div>
      <div id="pkx-cincin" class="pkx-cincin" style="--p:0"><b>…</b><small>lengkap</small></div></div>
    <div class="pkx-alat">
      <div class="pkx-seg">${["Ganjil", "Genap"].map((x) => `<button class="${PK.semester === x ? "on" : ""}" onclick="PK.semester='${x}';bukaKelengkapanNilai(null,PK.tab)">${x}</button>`).join("")}</div>
      <input class="pkx-ta" value="${e(PK.tahun)}" onchange="PK.tahun=this.value.trim();bukaKelengkapanNilai(null,PK.tab)" aria-label="Tahun Ajaran">
      <label class="pkx-saklar"><input type="checkbox" ${PK.hanyaBelum ? "checked" : ""} onchange="PK.hanyaBelum=this.checked;_pkGambar()"><i></i><span>Hanya Yang Belum</span></label>
      ${semua ? `<button class="pkx-wa-grup" onclick="bukaPengumumanWa().then(()=>_pgBuka('nilai-sekarang'))">📢 Umumkan Ke Grup</button>` : ""}
    </div>
    ${semua ? `<div class="pkx-tab"><button class="${PK.tab === "guru" ? "on" : ""}" onclick="PK.tab='guru';_pkMuat()">👤 Per Guru</button><button class="${PK.tab === "kelas" ? "on" : ""}" onclick="PK.tab='kelas';_pkMuat()">🏫 Per Kelas</button></div>` : ""}
    ${`<div class="pkx-pilih-kelas" style="${PK.tab === "kelas" ? "" : "display:none"}"><select class="input" onchange="PK.kelas=this.value;PK.kelasData=null;_pkMuat()">${kelasOpsi}</select></div>`}
    <div id="pk-isi"></div></div>`, { lebar: true });
}
function _pkMemuat() { return `<div class="pkx-muat">${Array.from({ length: 3 }, () => '<div class="pkx-kartu pkx-kerangka"><i></i><i></i><i></i></div>').join("")}</div>`; }
async function _pkMuat() {
  const el = qs("pk-isi"); if (!el) return;
  qsa(".pkx-tab button").forEach((b, i) => b.classList.toggle("on", (i === 0) === (PK.tab === "guru")));
  const pk = document.querySelector(".pkx-pilih-kelas"); if (pk) pk.style.display = PK.tab === "kelas" ? "" : "none";
  el.innerHTML = _pkMemuat();
  try {
    if (PK.tab === "guru") { if (!PK.data) PK.data = { semester: PK.semester, tahun: PK.tahun, perGuru: await _pkHitung(PK.semester, PK.tahun) }; }
    else { if (!PK.kelas) PK.kelas = (LOOKUP.kelas || [])[0]?.id; if (!PK.kelasData || PK.kelasData.kelas.id !== PK.kelas) PK.kelasData = await _pnlMuatKelas(PK.kelas, PK.semester, PK.tahun); }
    _pkGambar();
  } catch (e) { console.error(e); el.innerHTML = `<div class="pkx-kosong">Gagal memuat: ${escapeHtml(e.message)}</div>`; }
}

// Hitung kelengkapan per guru (dipakai juga oleh Pengumuman WA → daftar guru yang belum lengkap)
async function _pkHitung(semester, tahun) {
  await ensureLookups();
  {
    const [jadwal, nilai] = await Promise.all([
      supa.from("jadwal_pelajaran").select("guru_id,kelas_id,mapel_id").eq("aktif", true).then(unwrap),
      _pkAmbilSemua(() => supa.from("nilai_rapor").select("*").eq("semester", semester).eq("tahun_ajaran", tahun)),
    ]);
    const kelasIds = [...new Set([...jadwal.map((j) => j.kelas_id), ...(LOOKUP.guruAll || []).map((g) => g.wali_kelas_id)].filter(Boolean))];
    const siswaPer = {};
    await Promise.all(kelasIds.map(async (id) => { siswaPer[id] = await apiGetSiswaByKelas(id).catch(() => []); }));
    const semuaSiswa = Object.values(siswaPer).flat().map((s) => s.id);
    const catatan = semuaSiswa.length ? await apiGetCatatanKelas(semuaSiswa, semester, tahun).catch(() => []) : [];
    const peta = {}; nilai.forEach((n) => { peta[n.siswa_id + "|" + n.mapel_id] = n; });
    const terisi = (n) => { if (!n) return false; const x = hitungNilaiAkhir(n); return !!(x && x.nilaiAkhir > 0); };
    const adaUas = (n) => !!n && (n.uas || []).some((u) => Number(u.nilai) > 0);
    // tugas mengajar unik per guru
    const perGuru = {};
    const unik = new Set();
    jadwal.forEach((j) => {
      const m = LOOKUP.mapel.find((x) => x.id === j.mapel_id), k = LOOKUP.kelas.find((x) => x.id === j.kelas_id);
      if (!m || !k || !j.guru_id || !(m.masuk_umum || m.masuk_diniyyah)) return;
      const kunci = `${j.guru_id}|${j.kelas_id}|${j.mapel_id}`; if (unik.has(kunci)) return; unik.add(kunci);
      const siswa = siswaPer[j.kelas_id] || [];
      const rows = siswa.map((s) => peta[s.id + "|" + j.mapel_id]);
      const item = { jenis: "nilai", kelas: k, mapel: m, total: siswa.length, isi: rows.filter(terisi).length, uas: rows.filter(adaUas).length, belumNama: siswa.filter((s, i) => !terisi(rows[i]) || !adaUas(rows[i])).map((s) => s.nama) };
      (perGuru[j.guru_id] = perGuru[j.guru_id] || []).push(item);
    });
    // wali kelas: catatan rapor
    (LOOKUP.guruAll || []).filter((g) => g.wali_kelas_id).forEach((g) => {
      const k = LOOKUP.kelas.find((x) => x.id === g.wali_kelas_id); if (!k) return;
      const siswa = siswaPer[k.id] || [];
      const c = (s) => catatan.find((x) => x.siswa_id === s.id) || {};
      (perGuru[g.id] = perGuru[g.id] || []).push({ jenis: "wali", kelas: k, total: siswa.length,
        isi: siswa.filter((s) => (c(s).catatan_wali_kelas || "").trim()).length, ar: siswa.filter((s) => (c(s).catatan_wali_kelas_ar || "").trim()).length });
    });
    return perGuru;
  }
}
async function _pkAmbilSemua(buatKueri) {
  const out = [];
  for (let a = 0; ; a += 1000) { const r = unwrap(await buatKueri().range(a, a + 999)); out.push(...r); if (r.length < 1000) break; }
  return out;
}
const _pkLengkap = (it) => (it.jenis === "nilai" ? it.total > 0 && it.isi >= it.total && it.uas >= it.total : it.total > 0 && it.isi >= it.total && it.ar >= it.total);
// Nama kelas dengan angka biasa (bukan romawi): "Kelas 8"
const _pkKelas = (k) => { const nama = String(k?.nama_kelas || ""); if (/\d/.test(nama)) return /kelas/i.test(nama) ? formatKelasLabel(nama) : "Kelas " + formatKelasLabel(nama); const n = typeof _rcAngkaKelas === "function" ? _rcAngkaKelas(nama) : null; return n ? "Kelas " + n : formatKelasLabel(nama); };

const _pkWarna = (p) => (p >= 100 ? "#16A34A" : p >= 60 ? "#D97706" : "#DC2626");
const _pkAvatar = (nama) => { const h = [...String(nama)].reduce((a, c) => a + c.charCodeAt(0), 0) % 360; const i = String(nama).replace(/^(ustadz|ustadzah|ust\.?)\s+/i, "").trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(); return `<span class="pkx-avatar" style="--h:${h}">${escapeHtml(i || "?")}</span>`; };
const _pkBatang = (label, isi, total) => { const p = total ? Math.round((isi * 100) / total) : 0; return `<div class="pkx-batang"><span>${label}</span><div class="pkx-rel"><i style="width:${p}%;--w:${_pkWarna(p)}"></i></div><b style="color:${_pkWarna(p)}">${isi}/${total}</b></div>`; };
function _pkSetCincin(p, ket) { const c = qs("pkx-cincin"); if (c) { c.style.setProperty("--p", p); c.style.setProperty("--w", _pkWarna(p)); c.innerHTML = `<b>${p}%</b><small>${ket}</small>`; } }
function _pkGambar() {
  const el = qs("pk-isi"); if (!el) return;
  if (PK.tab === "kelas") return _pkGambarKelas(el);
  if (!PK.data) return;
  const e = escapeHtml, { perGuru } = PK.data;
  const guru = Object.keys(perGuru).map((id) => ({ g: (LOOKUP.guruAll || []).find((x) => x.id === id) || { id, nama: "(guru tidak dikenal)" }, items: perGuru[id] }))
    .map((x) => ({ ...x, belum: x.items.filter((i) => !_pkLengkap(i)) }))
    .sort((a, b) => b.belum.length - a.belum.length || a.g.nama.localeCompare(b.g.nama, "id"));
  const semuaItem = guru.flatMap((x) => x.items), lengkap = semuaItem.filter(_pkLengkap).length, gBelum = guru.filter((x) => x.belum.length).length;
  _pkSetCincin(semuaItem.length ? Math.round((lengkap * 100) / semuaItem.length) : 0, "lengkap");
  const tampil = PK.hanyaBelum ? guru.filter((x) => x.belum.length) : guru;
  el.innerHTML = `<div class="pkx-statistik">
      <div class="pkx-stat" style="--w:#2563EB"><b>${lengkap}<small>/${semuaItem.length}</small></b><span>Tugas Lengkap</span></div>
      <div class="pkx-stat" style="--w:#DC2626"><b>${gBelum}</b><span>Guru Belum Lengkap</span></div>
      <div class="pkx-stat" style="--w:#16A34A"><b>${guru.length - gBelum}</b><span>Guru Tuntas</span></div></div>
    <div class="pkx-daftar">${tampil.map(({ g, items, belum }) => { const p = items.length ? Math.round(((items.length - belum.length) * 100) / items.length) : 0, terbuka = PK.buka[g.id] ?? true;
      return `<div class="pkx-kartu"><div class="pkx-kepala" onclick="PK.buka['${g.id}']=!(PK.buka['${g.id}']??true);_pkGambar()">${_pkAvatar(g.nama)}
        <div class="pkx-nama"><b>${e(g.nama)}</b><span>${belum.length ? `<i class="pkx-titik"></i>${belum.length} belum lengkap dari ${items.length}` : "✅ Semua lengkap"}</span></div>
        <div class="pkx-mini" style="--p:${p};--w:${_pkWarna(p)}"><b>${p}%</b></div>
        ${belum.length ? `<button class="pkx-wa" onclick="event.stopPropagation();_pkWa('${g.id}')" title="Ingatkan lewat WhatsApp">${typeof ikonWa === "function" ? ikonWa(18) : "WA"}</button>` : ""}<span class="pkx-panah ${terbuka ? "on" : ""}">⌄</span></div>
        ${terbuka ? `<div class="pkx-isi">${(PK.hanyaBelum ? belum : items).map((it) => it.jenis === "nilai"
          ? `<div class="pkx-item ${_pkLengkap(it) ? "ok" : ""}"><div class="pkx-item-h"><span class="pkx-chip">${e(it.mapel.nama_mapel)}</span><small>${e(_pkKelas(it.kelas))}</small></div>${_pkBatang("Nilai", it.isi, it.total)}${_pkBatang("UAS", it.uas, it.total)}</div>`
          : `<div class="pkx-item ${_pkLengkap(it) ? "ok" : ""}"><div class="pkx-item-h"><span class="pkx-chip wali">🏠 Wali Kelas</span><small>${e(_pkKelas(it.kelas))}</small></div>${_pkBatang("Catatan", it.isi, it.total)}${_pkBatang("Arab", it.ar, it.total)}</div>`).join("")}</div>` : ""}</div>`; }).join("") || `<div class="pkx-kosong">🎉 Semua nilai sudah lengkap.</div>`}</div>
    <div class="pkx-ket">Dihitung dari jadwal aktif. Nilai = santri yang sudah punya nilai akhir · UAS = nilai UAS sudah terisi. Ketuk nama guru untuk membuka/menutup.</div>`;
}
function _pkGambarKelas(el) {
  const d = PK.kelasData, e = escapeHtml; if (!d) return;
  const tot = d.mapel.length * d.siswa.length, ok = d.mapel.reduce((t, m) => t + m.lengkap, 0);
  _pkSetCincin(tot ? Math.round((ok * 100) / tot) : 0, "lengkap");
  const nBawah = d.mapel.reduce((t, m) => t + m.bawah.length, 0);
  const L = PK.hanyaBelum ? d.mapel.filter((m) => m.lengkap < d.siswa.length || m.bawah.length) : d.mapel;
  const fmt = (v) => (v > 0 ? (Math.round(v * 10) / 10).toString().replace(".", ",") : "");
  el.innerHTML = `<div class="pkx-statistik pkx-stat4">
      <div class="pkx-stat" style="--w:#2563EB"><b>${d.siswa.length}</b><span>Santri</span></div>
      <div class="pkx-stat" style="--w:#DC2626"><b>${d.mapel.filter((m) => m.lengkap < d.siswa.length).length}</b><span>Mapel Belum Lengkap</span></div>
      <div class="pkx-stat" style="--w:#D97706"><b>${nBawah}</b><span>Nilai Di Bawah KKM</span></div>
      <div class="pkx-stat" style="--w:#16A34A"><b>${d.mapel.filter((m) => m.lengkap >= d.siswa.length).length}</b><span>Mapel Tuntas</span></div></div>
    <div class="pkx-daftar">${L.map((m) => { const p = d.siswa.length ? Math.round((m.lengkap * 100) / d.siswa.length) : 0, k = "m" + m.id, terbuka = PK.buka[k];
      const pola = typeof polaNilai === "function" ? polaNilai(m.id) : null, lbl = pola ? (POLA_NILAI[pola.pola]?.label || "") : "";
      const kol = ["uh", "tugas", "uts", "uas"].filter((x) => m.wajib.includes(x) || m.per.some((y) => y.r && hitungTotalKomponen(y.r[_PNL_K[x][0]]) > 0));
      const adaGuru = m.guru.length && !m.tanpaGuru;
      const tabel = `<div class="pkx-tabel"><table><thead><tr><th>Santri</th>${kol.map((x) => `<th>${_pnlLabelK(x)}</th>`).join("")}<th>Akhir</th></tr></thead><tbody>${m.per.map((x) => {
          const bwh = x.na > 0 && x.na < m.kkm;
          return `<tr class="${bwh ? "bawah" : ""}"><td>${e(x.s.nama)}</td>${kol.map((c) => { const v = x.r ? hitungTotalKomponen(x.r[_PNL_K[c][0]]) : 0; return `<td class="${!v && m.wajib.includes(c) ? "kosong" : ""}">${v ? fmt(v) : m.wajib.includes(c) ? "belum" : "–"}</td>`; }).join("")}<td class="akhir">${x.na ? fmt(x.na) : "–"}${bwh ? " ⚠" : ""}</td></tr>`; }).join("")}</tbody></table></div>`;
      return `<div class="pkx-kartu ${m.bawah.length ? "ada-bawah" : ""}"><div class="pkx-kepala" onclick="PK.buka['${k}']=!PK.buka['${k}'];_pkGambar()"><span class="pkx-avatar mapel" style="--h:${[...m.nama].reduce((a, c) => a + c.charCodeAt(0), 0) % 360}">📘</span>
        <div class="pkx-nama"><b>${e(m.nama)}${m.din ? ' <span class="pkx-chip wali" style="font-size:10px;padding:1px 7px">Diniyyah</span>' : ""}</b><span>${m.tanpaGuru ? "✍️ diisi wali kelas" : e(_pnlNamaGuru(m.guru))}</span></div>
        <div class="pkx-mini" style="--p:${p};--w:${_pkWarna(p)}"><b>${m.lengkap}/${d.siswa.length}</b></div>
        ${adaGuru ? `<button class="pkx-wa" onclick="event.stopPropagation();_pkWaMapel('${m.id}')" title="Hubungi guru lewat WhatsApp">${ikonWa(18)}</button>` : ""}<span class="pkx-panah ${terbuka ? "on" : ""}">⌄</span></div>
        <div class="pkx-komp">${lbl ? `<span class="pkx-chip pola" title="Pola penilaian mapel ini">${e(lbl)}</span>` : ""}${m.wajib.map((x) => `<span class="pkx-chip ${m.belum[x] ? "merah" : "hijau"}">${_pnlLabelK(x)} ${m.belum[x] ? `belum ${m.belum[x]}` : "✓"}</span>`).join("")}<span class="pkx-chip ${m.bawah.length ? "oranye" : "abu"}">KKM ${m.kkm}${m.bawah.length ? ` · ${m.bawah.length} di bawah` : " · semua tuntas"}</span></div>
        ${terbuka ? `<div class="pkx-isi">${tabel}
          ${adaGuru ? `<div class="pkx-tombol-wa">${m.lengkap < d.siswa.length ? `<button onclick="_pkWaMapel('${m.id}','lengkapi')">${ikonWa(15)} Ingatkan Melengkapi Nilai</button>` : ""}${m.bawah.length ? `<button class="oranye" onclick="_pkWaMapel('${m.id}','remedial')">${ikonWa(15)} Tanyakan Remedial (${m.bawah.length} Santri)</button>` : ""}</div>` : ""}</div>` : ""}</div>`; }).join("") || `<div class="pkx-kosong">🎉 Semua nilai kelas ini sudah lengkap dan tuntas KKM.</div>`}</div>
    <div class="pkx-aksi-bawah"><button class="pkx-wa-grup" onclick="pnlSalinWaPk()">${ikonWa(16)} Salin Pengingat Untuk Grup</button></div>
    <div class="pkx-ket">Bagian nilai yang wajib mengikuti Pola Penilaian tiap mapel di ⚖️ Bobot &amp; KKM (Standar = UH + Tugas + UAS · Tugas + UTS/UAS = Tugas + UAS · UTS/UAS + Kehadiran = UAS · Otomatis menyesuaikan yang dipakai guru). Ketuk mapel untuk melihat nilai tiap santri dari guru tersebut; tombol hijau untuk menghubungi guru lewat WhatsApp.</div>`;
}
// WA wali kelas → guru mapel: jenis "lengkapi" (nilai belum lengkap) / "remedial" (di bawah KKM) / kosong = keduanya
function _pkWaMapel(mapelId, jenis) {
  const d = PK.kelasData, m = d?.mapel.find((x) => x.id === mapelId); if (!m) return;
  const guru = m.guru.map((id) => (LOOKUP.guruAll || []).find((g) => g.id === id)).filter(Boolean);
  if (!guru.length) { toast("Guru mapel ini belum diatur di jadwal", "err"); return; }
  PK.waMapel = { mapelId, jenis, gi: 0 };
  _pkWaMapelGambar();
}
function _pkWaMapelPesan(m, g, jenis) {
  const d = PK.kelasData, kelas = _pkKelas(d.kelas), sapa = typeof _namaSingkatTopbar === "function" ? _namaSingkatTopbar(g.nama) : g.nama;
  const wali = guruWaliKelasDari(d.kelas.id), saya = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId);
  const pengirim = saya?.nama || STATE.guruNama || "", peran = wali?.id === STATE.guruId ? `wali kelas ${kelas}` : "";
  const bag = [];
  const kurang = m.per.filter((x) => x.kurang.length);
  if (jenis !== "remedial" && kurang.length) {
    bag.push(`Nilai *${m.nama}* ${kelas} semester ${PK.semester} ${PK.tahun} yang belum terisi:`);
    m.wajib.filter((k) => m.belum[k]).forEach((k) => {
      const nm = m.per.filter((x) => x.kurang.includes(k)).map((x) => x.s.nama.split(" ").slice(0, 2).join(" "));
      bag.push(`- ${_pnlLabelK(k)}: ${m.belum[k]} santri${nm.length <= 8 ? ` (${nm.join(", ")})` : ""}`);
    });
  }
  if (jenis !== "lengkapi" && m.bawah.length) {
    if (bag.length) bag.push("");
    bag.push(`Ada ${m.bawah.length} santri dengan nilai akhir *${m.nama}* di bawah KKM (${m.kkm}):`);
    m.bawah.forEach((x) => bag.push(`- ${x.s.nama}: ${String(Math.round(x.na * 10) / 10).replace(".", ",")}`));
    bag.push("", "Apakah ada rencana remedial atau tugas perbaikan untuk santri tersebut, supaya nilainya bisa mencapai KKM sebelum rapor dicetak?");
  }
  if (!bag.length) bag.push(`Nilai *${m.nama}* ${kelas} sudah lengkap dan semua santri tuntas KKM. Jazakallahu khairan atas kerja kerasnya.`);
  return `Assalamu'alaikum warahmatullahi wabarakatuh, ${sapa}.\n\n${pengirim ? `Saya ${pengirim}${peran ? ", " + peran : ""}. ` : ""}Izin menyampaikan perkembangan nilai rapor:\n\n${bag.join("\n")}\n\n${kurang.length && jenis !== "remedial" ? "Mohon dilengkapi di aplikasi menu Input Nilai. " : ""}Jazakallahu khairan.`;
}
function _pkWaMapelGambar() {
  const d = PK.kelasData, w = PK.waMapel, m = d.mapel.find((x) => x.id === w.mapelId), e = escapeHtml;
  const guru = m.guru.map((id) => (LOOKUP.guruAll || []).find((g) => g.id === id)).filter(Boolean), g = guru[w.gi] || guru[0];
  const { nomor, valid } = normalisasiNomorWa(g.no_wa || "");
  const jenisBtn = (j, l) => `<button class="${(w.jenis || "") === j ? "on" : ""}" onclick="PK.waMapel.jenis='${j}';_pkWaMapelGambar()">${l}</button>`;
  openModal(`<div class="pkw"><div class="pkw-kepala">${ikonWa(30, "#fff")}<div><b>Hubungi Guru Mapel</b><small>${e(m.nama)} · ${e(_pkKelas(d.kelas))}</small></div></div>
    ${guru.length > 1 ? `<div class="pkw-seg">${guru.map((x, i) => `<button class="${i === w.gi ? "on" : ""}" onclick="PK.waMapel.gi=${i};_pkWaMapelGambar()">${e(x.nama)}</button>`).join("")}</div>` : ""}
    <div class="pkw-guru">${_pkAvatar(g.nama)}<div><b>${e(g.nama)}</b><small>${valid ? "+" + nomor : "Nomor WA belum diisi di Data Guru"}</small></div></div>
    <div class="pkw-seg">${jenisBtn("", "Semua")}${jenisBtn("lengkapi", "Nilai Belum Lengkap")}${jenisBtn("remedial", "Di Bawah KKM")}</div>
    <textarea id="pk-pesan" class="input" rows="11">${e(_pkWaMapelPesan(m, g, w.jenis))}</textarea>
    ${valid ? `<a class="btn btn-wa pkw-kirim" target="_blank" rel="noopener" href="#" onclick="this.href='https://wa.me/${nomor}?text='+encodeURIComponent(typeof waAmanKomputer==='function'?waAmanKomputer(qs('pk-pesan').value):qs('pk-pesan').value)">${ikonWa(19)} Kirim Ke WhatsApp ${e(g.nama.split(" ").slice(0, 2).join(" "))}</a>`
      : `<div class="rc-catatan" style="margin-top:10px">Nomor WA guru ini belum valid. Salin pesan lalu kirim manual, atau minta Admin mengisi nomor di Data Guru.</div>`}
    <div class="pkw-bawah"><button class="btn btn-outline" onclick="navigator.clipboard.writeText(qs('pk-pesan').value).then(()=>toast('Pesan disalin','ok'))">📋 Salin Pesan</button><button class="btn btn-outline" onclick="_pkKerangka();_pkGambar()">‹ Kembali</button></div></div>`);
}

function pnlSalinWaPk() { if (!PK.kelasData) return; PNL.data = { [PK.kelasData.kelas.id]: PK.kelasData }; PNL.semester = PK.semester; PNL.tahun = PK.tahun; pnlSalinWa(PK.kelasData.kelas.id); }

(function () {
  const css = `
#modal-panel:has(.pkx){max-width:880px;padding:0;overflow-x:hidden;background:#F4F6FB}
#modal-panel:has(.pkx) #modal-close-btn{z-index:5;background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(6px)}
.pkx{font-size:13px;color:#0F172A}
.pkx-hero{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;padding:22px 64px 26px 22px;background:linear-gradient(135deg,#0B3B2E 0%,#0F766E 55%,#B7791F 130%);color:#fff;border-radius:1.4rem 1.4rem 0 0}
.pkx-orb{position:absolute;border-radius:50%;filter:blur(2px);opacity:.35;pointer-events:none}.pkx-orb.a{width:180px;height:180px;right:-50px;top:-70px;background:radial-gradient(circle,#FDE68A,transparent 70%)}.pkx-orb.b{width:140px;height:140px;left:30%;bottom:-80px;background:radial-gradient(circle,#5EEAD4,transparent 70%)}
.pkx-hero-teks{flex:1;min-width:0;position:relative}.pkx-judul{font-family:'Playfair Display',serif;font-size:21px;font-weight:800;letter-spacing:.2px}.pkx-sub{font-size:12px;opacity:.85;margin-top:2px}
.pkx-cincin{position:relative;width:84px;height:84px;border-radius:50%;flex-shrink:0;display:grid;place-content:center;text-align:center;background:conic-gradient(var(--w,#FDE68A) calc(var(--p)*1%),rgba(255,255,255,.18) 0);box-shadow:0 10px 30px -8px rgba(0,0,0,.45)}
.pkx-cincin::before{content:"";position:absolute;inset:8px;border-radius:50%;background:#0E4F43}.pkx-cincin b,.pkx-cincin small{position:relative}.pkx-cincin b{font-size:19px;line-height:1}.pkx-cincin small{font-size:9.5px;opacity:.8;text-transform:uppercase;letter-spacing:.6px}
.pkx-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:12px 16px;margin:-14px 14px 0;position:relative;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-radius:16px;box-shadow:0 8px 24px -10px rgba(15,23,42,.25);border:1px solid rgba(15,23,42,.06)}
.pkx-seg{display:inline-flex;background:#EEF2F7;border-radius:999px;padding:3px}.pkx-seg button{border:0;background:none;padding:6px 14px;border-radius:999px;font-weight:700;font-size:12.5px;color:#475569;cursor:pointer}.pkx-seg button.on{background:#fff;color:#0F766E;box-shadow:0 2px 6px rgba(15,23,42,.12)}
.pkx-ta{width:96px;border:1px solid #E2E8F0;border-radius:999px;padding:7px 12px;font-weight:700;font-size:12.5px;background:#fff;color:inherit;text-align:center}
.pkx-saklar{display:inline-flex;align-items:center;gap:7px;font-weight:600;font-size:12.5px;cursor:pointer;user-select:none}.pkx-saklar input{display:none}.pkx-saklar i{width:38px;height:22px;border-radius:999px;background:#CBD5E1;position:relative;transition:.2s;box-shadow:inset 0 1px 3px rgba(0,0,0,.2)}.pkx-saklar i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.25);transition:.2s}.pkx-saklar input:checked+i{background:#0F766E}.pkx-saklar input:checked+i::after{left:19px}
.pkx-wa-grup{margin-left:auto;border:0;border-radius:999px;padding:8px 14px;font-weight:700;font-size:12.5px;color:#fff;background:linear-gradient(135deg,#22C55E,#15803D);box-shadow:0 6px 14px -6px rgba(21,128,61,.7);cursor:pointer}
.pkx-tab{display:flex;gap:6px;padding:12px 16px 0}.pkx-tab button{flex:1;border:1px solid #E2E8F0;background:#fff;border-radius:12px;padding:9px;font-weight:700;color:#475569;cursor:pointer}.pkx-tab button.on{background:linear-gradient(135deg,#0F766E,#0B3B2E);color:#fff;border-color:transparent;box-shadow:0 6px 16px -8px rgba(15,118,110,.8)}
.pkx-pilih-kelas{padding:10px 16px 0}.pkx-pilih-kelas select{border-radius:12px;font-weight:700}
#pk-isi{padding:12px 16px 18px}
.pkx-statistik{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.pkx-stat{background:#fff;border-radius:14px;padding:10px 12px;border:1px solid rgba(15,23,42,.06);box-shadow:0 4px 14px -10px rgba(15,23,42,.35);position:relative;overflow:hidden}.pkx-stat::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--w)}.pkx-stat b{display:block;font-size:20px;color:var(--w);line-height:1.1}.pkx-stat b small{font-size:12px;color:#94A3B8}.pkx-stat span{font-size:11px;color:#64748B;font-weight:600}
.pkx-daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:10px}
.pkx-kartu{background:#fff;border-radius:16px;border:1px solid rgba(15,23,42,.06);box-shadow:0 1px 0 rgba(15,23,42,.03),0 10px 24px -16px rgba(15,23,42,.35);overflow:hidden;transition:transform .15s,box-shadow .15s}.pkx-kartu:hover{transform:translateY(-2px);box-shadow:0 16px 30px -18px rgba(15,23,42,.45)}
.pkx-kepala{display:flex;align-items:center;gap:10px;padding:12px;cursor:pointer}
.pkx-avatar{width:40px;height:40px;border-radius:12px;flex-shrink:0;display:grid;place-content:center;font-weight:800;font-size:14px;color:#fff;background:linear-gradient(135deg,hsl(var(--h),65%,48%),hsl(calc(var(--h) + 40),70%,38%));box-shadow:0 6px 12px -6px hsl(var(--h),60%,35%)}.pkx-avatar.mapel{font-size:18px}
.pkx-nama{flex:1;min-width:0}.pkx-nama b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pkx-nama span{font-size:11.5px;color:#64748B;display:flex;align-items:center;gap:5px}.pkx-titik{width:7px;height:7px;border-radius:50%;background:#DC2626;box-shadow:0 0 0 3px rgba(220,38,38,.15);display:inline-block}
.pkx-mini{width:44px;height:44px;border-radius:50%;flex-shrink:0;display:grid;place-content:center;background:conic-gradient(var(--w) calc(var(--p)*1%),#E2E8F0 0);position:relative}.pkx-mini::before{content:"";position:absolute;inset:5px;border-radius:50%;background:#fff}.pkx-mini b{position:relative;font-size:10.5px;color:#0F172A}
.pkx-wa{width:36px;height:36px;border-radius:50%;border:0;flex-shrink:0;background:linear-gradient(135deg,#22C55E,#15803D);color:#fff;font-size:15px;cursor:pointer;box-shadow:0 6px 12px -6px rgba(21,128,61,.8)}
.pkx-panah{font-size:16px;color:#94A3B8;transition:transform .2s;line-height:1}.pkx-panah.on{transform:rotate(180deg)}
.pkx-isi{padding:0 12px 12px;display:grid;gap:6px}
.pkx-item{background:#F8FAFC;border-radius:12px;padding:8px 10px;border:1px solid #EEF2F7}.pkx-item.ok{opacity:.65}
.pkx-item-h{display:flex;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap}.pkx-item-h small{color:#64748B;font-size:11px}
.pkx-chip{display:inline-flex;align-items:center;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;background:#E0F2FE;color:#075985}.pkx-chip.wali{background:#FEF3C7;color:#92400E}.pkx-chip.merah{background:#FEE2E2;color:#B91C1C}.pkx-chip.hijau{background:#DCFCE7;color:#15803D}
.pkx-batang{display:grid;grid-template-columns:56px 1fr 46px;align-items:center;gap:8px;font-size:11.5px;margin-top:3px}.pkx-batang span{color:#64748B;font-weight:600}.pkx-batang b{text-align:right;font-size:11.5px}
.pkx-rel{height:8px;border-radius:999px;background:#E2E8F0;overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.08)}.pkx-rel i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--w),color-mix(in srgb,var(--w) 60%,#fff));transition:width .6s}
.pkx-komp{display:flex;gap:5px;flex-wrap:wrap;padding:0 12px 10px}
.pkx-santri{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;background:#F8FAFC;border-radius:10px;font-size:12px}.pkx-santri small{color:#B91C1C;font-weight:600;text-align:right}
.pkx-kosong{background:#fff;border-radius:16px;padding:28px;text-align:center;font-weight:600;color:#475569;grid-column:1/-1}
.pkx-ket{font-size:11px;color:#64748B;margin-top:12px;line-height:1.5}.pkx-aksi-bawah{display:flex;justify-content:flex-end;margin-top:10px}
.pkx-kerangka{height:110px;padding:14px;display:grid;gap:10px}.pkx-kerangka i{display:block;border-radius:8px;background:linear-gradient(90deg,#EEF2F7,#F8FAFC,#EEF2F7);background-size:200% 100%;animation:pkxKilau 1.2s infinite}.pkx-muat{display:grid;gap:10px}
@keyframes pkxKilau{to{background-position:-200% 0}}
@media(max-width:640px){
  #modal-overlay:has(.pkx){padding:0;align-items:flex-end}
  #modal-panel:has(.pkx){max-width:100%;width:100%;max-height:94dvh;border-radius:1.4rem 1.4rem 0 0;animation:pkxNaik .25s ease}
  .pkx-hero{padding:22px 56px 24px 16px;border-radius:1.4rem 1.4rem 0 0}.pkx-hero::before{content:"";position:absolute;top:7px;left:50%;transform:translateX(-50%);width:42px;height:4px;border-radius:9px;background:rgba(255,255,255,.45)}
  .pkx-judul{font-size:18px}.pkx-cincin{width:70px;height:70px}.pkx-cincin b{font-size:16px}
  .pkx-alat{margin:-14px 10px 0;padding:10px;position:sticky;top:0;z-index:3}.pkx-wa-grup{margin-left:0;flex:1}.pkx-ta{flex:1}
  .pkx-tab{padding:10px 10px 0}#pk-isi{padding:10px}.pkx-pilih-kelas{padding:8px 10px 0}
  .pkx-daftar{grid-template-columns:1fr}.pkx-stat b{font-size:17px}.pkx-stat span{font-size:10px}
  .pkx-kartu:hover{transform:none}
}
@keyframes pkxNaik{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
.pkx-wa{display:grid;place-content:center}.pkx-wa-grup{display:inline-flex;align-items:center;gap:6px}
.pkx-stat4{grid-template-columns:repeat(4,1fr)}
.pkx-kartu.ada-bawah{border-left:4px solid #F59E0B}
.pkx-chip.pola{background:#EDE9FE;color:#5B21B6}.pkx-chip.oranye{background:#FFEDD5;color:#C2410C}.pkx-chip.abu{background:#F1F5F9;color:#475569}
.pkx-tabel{overflow:auto;border-radius:12px;border:1px solid #EEF2F7}.pkx-tabel table{width:100%;border-collapse:collapse;font-size:12px}
.pkx-tabel th{background:#F1F5F9;color:#475569;font-size:10.5px;text-transform:uppercase;letter-spacing:.3px;padding:6px 8px;text-align:center;position:sticky;top:0}.pkx-tabel th:first-child,.pkx-tabel td:first-child{text-align:left}
.pkx-tabel td{padding:6px 8px;border-top:1px solid #EEF2F7;text-align:center;white-space:nowrap}.pkx-tabel td:first-child{white-space:normal;min-width:120px}
.pkx-tabel td.kosong{background:#FEF9C3;color:#A16207;font-weight:700;font-size:11px}.pkx-tabel td.akhir{font-weight:800}.pkx-tabel tr.bawah td.akhir{color:#C2410C;background:#FFF7ED}
.pkx-tombol-wa{display:flex;gap:6px;flex-wrap:wrap}.pkx-tombol-wa button{flex:1;min-width:180px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:12px;padding:9px 12px;font-weight:700;font-size:12.5px;color:#fff;background:linear-gradient(135deg,#22C55E,#15803D);cursor:pointer;box-shadow:0 6px 14px -8px rgba(21,128,61,.8)}.pkx-tombol-wa button.oranye{background:linear-gradient(135deg,#F59E0B,#C2410C);box-shadow:0 6px 14px -8px rgba(194,65,12,.8)}
.pkw-kepala{display:flex;align-items:center;gap:12px;margin:-4px -4px 12px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff}.pkw-kepala b{display:block;font-size:16px}.pkw-kepala small{opacity:.9}
.pkw-guru{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:#F0FDF4;border:1px solid #BBF7D0;margin-bottom:10px}.pkw-guru b{display:block}.pkw-guru small{color:#64748B}
.pkw-seg{display:flex;gap:4px;background:#F1F5F9;border-radius:12px;padding:3px;margin-bottom:10px;overflow-x:auto}.pkw-seg button{flex:1;border:0;background:none;border-radius:9px;padding:7px 10px;font-weight:700;font-size:12px;color:#475569;cursor:pointer;white-space:nowrap}.pkw-seg button.on{background:#fff;color:#15803D;box-shadow:0 2px 6px rgba(15,23,42,.12)}
.pkw-kirim{width:100%;margin-top:10px;text-decoration:none;display:flex !important;align-items:center;justify-content:center;gap:8px;padding:12px !important;font-size:14px}
.pkw-bawah{display:flex;gap:8px;margin-top:8px}.pkw-bawah .btn{flex:1}
@media(max-width:640px){.pkx-stat4{grid-template-columns:repeat(2,1fr)}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

function _pkWa(guruId) {
  const g = (LOOKUP.guruAll || []).find((x) => x.id === guruId); if (!g) return;
  const belum = (PK.data.perGuru[guruId] || []).filter((i) => !_pkLengkap(i));
  const baris = belum.map((it) => it.jenis === "nilai"
    ? `• ${it.mapel.nama_mapel} ${_pkKelas(it.kelas)}: nilai ${it.isi}/${it.total}, UAS ${it.uas}/${it.total}${it.belumNama.length && it.belumNama.length <= 5 ? ` (belum: ${it.belumNama.map((n) => n.split(" ")[0]).join(", ")})` : ""}`
    : `• Catatan wali kelas ${_pkKelas(it.kelas)}: ${it.isi}/${it.total}, catatan Arab ${it.ar}/${it.total}`);
  const pesan = `Assalamu'alaikum warahmatullahi wabarakatuh, ${typeof _namaSingkatTopbar === "function" ? _namaSingkatTopbar(g.nama) : g.nama}.\n\nMengingatkan, data rapor *Semester ${PK.data.semester} ${PK.data.tahun}* yang belum lengkap:\n${baris.join("\n")}\n\nMohon dilengkapi di aplikasi (menu Input Nilai / Rapor Wali Kelas). Jazakallahu khairan.`;
  const { nomor, valid } = normalisasiNomorWa(g.no_wa);
  openModal(`<h3 style="display:flex;align-items:center;gap:8px">${ikonWa(22, "#16A34A")} Ingatkan ${escapeHtml(g.nama)}</h3>
    <textarea id="pk-pesan" class="input" rows="10">${escapeHtml(pesan)}</textarea>
    ${valid ? `<a class="btn btn-wa" id="pk-kirim" style="width:100%;margin-top:10px;text-decoration:none" target="_blank" rel="noopener" href="#" onclick="this.href='https://wa.me/${nomor}?text='+encodeURIComponent(qs('pk-pesan').value)">${ikonWa(18)} Kirim Lewat WhatsApp</a>`
      : `<div class="rc-catatan" style="margin-top:10px">No. WA guru ini belum valid. Salin pesan di atas lalu kirim manual.</div>`}
    <button class="btn btn-outline" style="width:100%;margin-top:8px" onclick="_pkKerangka();_pkGambar()">‹ Kembali ke daftar</button>`);
}

// Tombol hanya tampil untuk admin & kepala sekolah
function _pkAturTombol() { qsa(".pk-tombol").forEach((b) => (b.style.display = isAdmin() || isKepsek() || _pkKelasWali().length ? "" : "none")); }
["renderRaporUmumInit", "renderRaporDiniyyahInit", "renderRaporWaliKelasInit"].forEach((nama) => {
  const asli = window[nama]; if (typeof asli !== "function") return;
  window[nama] = async function (...a) { _pkAturTombol(); return asli.apply(this, a); };
});
