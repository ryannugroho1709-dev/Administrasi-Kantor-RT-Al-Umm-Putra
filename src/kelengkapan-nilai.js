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
  if (!semua && !wali.length) { toast(t("njPtHak"), "err"); return; }
  const a = semesterAktifSekarang();
  PK.semester = (prefix && qs(prefix + "-semester")?.value) || PK.semester || a.semester;
  PK.tahun = (prefix && qs(prefix + "-tahun")?.value) || PK.tahun || a.ta;
  PK.tab = semua ? tab || PK.tab || "guru" : "kelas";
  const pilih = prefix && qs(prefix + "-kelas")?.value;
  if (!semua) PK.kelas = wali.some((k) => k.id === pilih) ? pilih : wali[0].id;
  else if (pilih) PK.kelas = pilih;
  PK.data = null; PK.kelasData = null;
  PK.siap = false; _pkKerangka(); _pkMuat(0);
}
function _pkKerangka() {
  const semua = _pkBolehSemua(), a = semesterAktifSekarang(), th0 = parseInt(a.ta, 10), TA = [...new Set([...[-2, -1, 0, 1].map((i) => `${th0 + i}/${th0 + i + 1}`), PK.tahun])].sort();
  const pl = (nama, kini, L, klik) => `<div class="bd-pl nj-pl" ${nama ? `aria-label="${nama}"` : ""}>${L.map(([k, l]) => `<button type="button" data-f="pk${k}" aria-pressed="${kini === k}" onclick="${klik}('${k}',this)">${t(l)}</button>`).join("")}</div>`;
  njLukis("pantau", `${njKp("megafon", t("njPtJ"), `<span id="pk-prd">${_njE(_nhPrd(PK.semester, PK.tahun))}</span>`, `<div id="pk-cc">${njCincin(0, t("njLengkap"))}</div>`)}
    <div class="nj-alat2">${semua ? pl("", PK.tab, [["guru", "njPtG"], ["kelas", "njPtK"]], "_pkTab") : ""}<select class="input" id="pk-kelas" aria-label="${t("nhKelas")}" ${PK.tab === "kelas" ? "" : "hidden"} onchange="PK.kelas=this.value;PK.kelasData=null;_pkMuat(0)">${(semua ? LOOKUP.kelas || [] : _pkKelasWali()).map((k) => `<option value="${k.id}" ${PK.kelas === k.id ? "selected" : ""}>${_njKls(k)}</option>`).join("")}</select>
      ${pl(t("njPtB"), PK.hanyaBelum ? "belum" : "semua", [["belum", "njPtB"], ["semua", "njSemua"]], "_pkSaring")}
      <span class="nj-prd"><select class="input" aria-label="${t("nhPeriode")}" onchange="_pkPeriode('semester',this.value)">${["Ganjil", "Genap"].map((x) => `<option value="${x}" ${PK.semester === x ? "selected" : ""}>${_nhSem(x)}</option>`).join("")}</select><select class="input" aria-label="${t("nhTahun")}" onchange="_pkPeriode('tahun',this.value)">${TA.map((x) => `<option ${PK.tahun === x ? "selected" : ""}>${_njE(x)}</option>`).join("")}</select></span></div>
    <div id="pk-isi">${loadingHTML()}</div>
    <div class="nj-kk" id="pk-kk"></div>`);
}
const _pkTekan = (b) => b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
function _pkTab(k, b) { if (PK.tab === k) return; _pkTekan(b); PK.tab = k; qs("pk-kelas").hidden = k !== "kelas"; _pkMuat(k === "kelas" ? 1 : -1); }
function _pkSaring(k, b) { const v = k === "belum"; if (PK.hanyaBelum === v) return; _pkTekan(b); PK.hanyaBelum = v; if (PK.siap) gkGeser(() => [qs("pk-isi")], _pkGambar, v ? -1 : 1); }
function _pkPeriode(k, v) { PK[k] = v; PK.data = null; PK.kelasData = null; qs("pk-prd").textContent = _nhPrd(PK.semester, PK.tahun); _pkMuat(0); }
// Isi lama tetap terlihat sampai yang baru siap, lalu bergeser
async function _pkMuat(arah) {
  const el = qs("pk-isi"); if (!el) return; const no = (PK.no = (PK.no || 0) + 1), pertama = !PK.siap || !el.querySelector(".nj-pt"); PK.siap = false; el.setAttribute("aria-busy", "true");
  const basi = () => no !== PK.no || !el.isConnected, sm = PK.semester, th = PK.tahun;
  try {
    if (PK.tab === "guru") { if (!PK.data) { const d = await _pkHitung(sm, th); if (basi()) return; PK.data = { semester: sm, tahun: th, perGuru: d }; } }
    else { if (!PK.kelas) PK.kelas = (LOOKUP.kelas || [])[0]?.id; if (!PK.kelasData || PK.kelasData.kelas.id !== PK.kelas) { const d = await _pnlMuatKelas(PK.kelas, sm, th); if (basi()) return; PK.kelasData = d; } }
    PK.siap = true; el.removeAttribute("aria-busy"); if (pertama) _pkGambar(); else gkGeser(() => [el], _pkGambar, arah || 0);
  } catch (e) { console.error(e); if (basi()) return; el.removeAttribute("aria-busy"); el.innerHTML = `<div class="empty-state"><b>${t("nhGagal")}</b><p>${t("nhGagalK")}</p><button type="button" class="btn btn-accent" onclick="_pkMuat(0)">${t("nhUlang")}</button></div>`; qs("pk-kk").innerHTML = ""; }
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

const _pkNada = (p) => (p >= 100 ? "bd-ok" : p >= 60 ? "bd-jr" : "bd-no");
const _pkBatang = (label, isi, total) => { const p = total ? Math.round((isi * 100) / total) : 0; return `<div class="nj-bt ${_pkNada(p)}"><span>${label}</span><span class="bd-tr"><i style="width:${p}%"></i></span><b>${isi}/${total}</b></div>`; };
const _pkCincin = (p) => { const c = qs("nj-cc"); if (c) { c.style.setProperty("--p", p); c.querySelector("b").textContent = p; } };
const _pkRingkas = (L) => `<dl class="nj-ang">${L.map(([k, v, dari]) => `<div><dt>${t(k)}</dt><dd><b class="bd-a">${v}</b>${dari != null ? `<small>/${dari}</small>` : ""}</dd></div>`).join("")}</dl>`;
const _pkKomp = (k) => (k === "satu" ? t("nhNilai") : t({ uh: "nhUh", tugas: "nhTugas", uts: "nhUts", uas: "nhUas" }[k]));
const _pkKosong = () => `<div class="empty-state"><b>${t("njPt0")}</b><p>${t("njPt0K")}</p></div>`;
const _pkTblWa = (nama, klik) => `<button type="button" class="nj-wa pkx-wa" aria-label="${_njE(brT("njWa", nama))}" onclick="event.preventDefault();${klik}">${ikonWa(19)}</button>`;
function _pkGambar() {
  const el = qs("pk-isi"); if (!el) return;
  if (PK.tab === "kelas") return _pkGambarKelas(el);
  if (!PK.data) return;
  const { perGuru } = PK.data;
  const guru = Object.keys(perGuru).map((id) => ({ g: (LOOKUP.guruAll || []).find((x) => x.id === id) || { id, nama: t("njGr1") }, items: perGuru[id] }))
    .map((x) => ({ ...x, belum: x.items.filter((i) => !_pkLengkap(i)) }))
    .sort((a, b) => b.belum.length - a.belum.length || a.g.nama.localeCompare(b.g.nama, "id"));
  const semuaItem = guru.flatMap((x) => x.items), lengkap = semuaItem.filter(_pkLengkap).length, gBelum = guru.filter((x) => x.belum.length).length;
  _pkCincin(semuaItem.length ? Math.round((lengkap * 100) / semuaItem.length) : 0);
  const tampil = PK.hanyaBelum ? guru.filter((x) => x.belum.length) : guru;
  el.innerHTML = `${_pkRingkas([["njPtTg", lengkap, semuaItem.length], ["njPtGb", gBelum], ["njPtGt", guru.length - gBelum]])}
    <div class="nj-pt">${tampil.map(({ g, items, belum }) => `<details class="nj-lp" ${PK.buka[g.id] ? "open" : ""} ontoggle="PK.buka['${g.id}']=this.open"><summary>${_njAv(g.nama)}<span class="nj-lp-n"><b>${_njAksen(g.nama)}</b><small>${belum.length ? brT("njPtDr", belum.length, items.length) : t("njPtOk")}</small><span class="bd-tr"><i style="width:${items.length ? ((items.length - belum.length) * 100) / items.length : 0}%"></i></span></span>${belum.length ? _pkTblWa(g.nama, `_pkWa('${g.id}')`) : `<em class="bd-cp bd-ok">✓</em>`}</summary>
      <div class="nj-lp-i">${(PK.hanyaBelum ? belum : items).map((it) => `<div class="nj-it"><p><b>${it.jenis === "nilai" ? _njMapel(it.mapel.nama_mapel) : t("njPtWl")}</b><small>${_njKls(it.kelas)}</small></p>${it.jenis === "nilai" ? _pkBatang(t("nhNilai"), it.isi, it.total) + _pkBatang(t("nhUas"), it.uas, it.total) : _pkBatang(t("njCat"), it.isi, it.total) + _pkBatang(t("njCatA"), it.ar, it.total)}</div>`).join("")}</div></details>`).join("") || _pkKosong()}</div>
    <p class="hr-ket">${t("njPtKet")}</p>`;
  qs("pk-kk").innerHTML = typeof bukaPengumumanWa === "function" ? `<button type="button" class="btn btn-accent" onclick="bukaPengumumanWa().then(()=>_pgBuka('nilai-sekarang'))">${t("njUmumkan")}</button>` : "";
}
function _pkGambarKelas(el) {
  const d = PK.kelasData; if (!d) return; const nS = d.siswa.length;
  const tot = d.mapel.length * nS, ok = d.mapel.reduce((a, m) => a + m.lengkap, 0);
  _pkCincin(tot ? Math.round((ok * 100) / tot) : 0);
  const nBawah = d.mapel.reduce((a, m) => a + m.bawah.length, 0), nBelum = d.mapel.filter((m) => m.lengkap < nS).length;
  const L = PK.hanyaBelum ? d.mapel.filter((m) => m.lengkap < nS || m.bawah.length) : d.mapel;
  const fmt = (v) => (v > 0 ? (Math.round(v * 10) / 10).toString().replace(".", ",") : "");
  const tabel = (m) => { const kol = ["uh", "tugas", "uts", "uas"].filter((x) => m.wajib.includes(x) || m.per.some((y) => y.r && hitungTotalKomponen(y.r[_PNL_K[x][0]]) > 0));
    return `<div class="nh-gulir nj-tbl" tabindex="0"><table class="nh-tb"><thead><tr><th class="nh-nm">${t("nhSiswa")}</th>${kol.map((x) => `<th>${x === "uh" ? "UH" : _pkKomp(x)}</th>`).join("")}<th>${t("nhAkhir")}</th></tr></thead><tbody>${m.per.map((x) => { const bwh = x.na > 0 && x.na < m.kkm;
      return `<tr><td class="nh-nm">${_njAksen(x.s.nama)}</td>${kol.map((c) => { const v = x.r ? hitungTotalKomponen(x.r[_PNL_K[c][0]]) : 0; return `<td>${v ? fmt(v) : m.wajib.includes(c) ? `<em class="bd-cp bd-no">${t("njBlm")}</em>` : "–"}</td>`; }).join("")}<td><b class="bd-cp ${bwh ? "bd-no" : x.na ? "bd-ok" : ""}">${x.na ? fmt(x.na) : "–"}</b></td></tr>`; }).join("")}</tbody></table></div>`; };
  el.innerHTML = `${_pkRingkas([["nhSiswa", nS], ["njPtMb", nBelum], ["njPtMt", d.mapel.length - nBelum], ["njPtBw", nBawah]])}
    <div class="nj-pt">${L.map((m) => { const k = "m" + m.id, adaGuru = m.guru.length && !m.tanpaGuru, guru = m.guru.map((g) => (LOOKUP.guruAll || []).find((x) => x.id === g)?.nama).filter(Boolean).join(", ");
      return `<details class="nj-lp" ${PK.buka[k] ? "open" : ""} ontoggle="PK.buka['${k}']=this.open"><summary><span class="nj-lp-n"><b>${_njMapel(m.nama)}</b><small>${m.tanpaGuru ? t("njDiWk") : _njAksen(guru || t("njGr0"))}</small><span class="bd-tr"><i style="width:${nS ? (m.lengkap * 100) / nS : 0}%"></i></span>
        <span class="nj-kmp">${m.wajib.map((x) => `<em class="bd-cp ${m.belum[x] ? "bd-no" : "bd-ok"}">${_pkKomp(x)} ${m.belum[x] ? brT("njKr", m.belum[x]) : "✓"}</em>`).join("")}${m.bawah.length ? `<em class="bd-cp bd-jr">${t("njPtBw")}: ${m.bawah.length}</em>` : ""}</span></span><b class="nj-rk-n">${m.lengkap}/${nS}</b>${adaGuru ? _pkTblWa(guru, `_pkWaMapel('${m.id}')`) : ""}</summary>
        <div class="nj-lp-i nj-1">${tabel(m)}${adaGuru && (m.lengkap < nS || m.bawah.length) ? `<div class="nj-tb">${m.lengkap < nS ? `<button type="button" class="btn btn-outline" onclick="_pkWaMapel('${m.id}','lengkapi')">${t("njIngat")}</button>` : ""}${m.bawah.length ? `<button type="button" class="btn btn-outline" onclick="_pkWaMapel('${m.id}','remedial')">${brT("njRemed", m.bawah.length)}</button>` : ""}</div>` : ""}</div></details>`; }).join("") || _pkKosong()}</div>
    <p class="hr-ket">${t("njPtKetK")}</p>`;
  qs("pk-kk").innerHTML = `<button type="button" class="btn btn-accent" onclick="pnlSalinWaPk()">${t("njSalinG2")}</button>`;
}
// WA wali kelas → guru mapel: jenis "lengkapi" (nilai belum lengkap) / "remedial" (di bawah KKM) / kosong = keduanya
function _pkWaMapel(mapelId, jenis) {
  const d = PK.kelasData, m = d?.mapel.find((x) => x.id === mapelId); if (!m) return;
  const guru = m.guru.map((id) => (LOOKUP.guruAll || []).find((g) => g.id === id)).filter(Boolean);
  if (!guru.length) { toast(t("njGr0"), "err"); return; }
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
      bag.push(`- ${_pnlLabelK(k)}: ${m.belum[k]} siswa${nm.length <= 8 ? ` (${nm.join(", ")})` : ""}`);
    });
  }
  if (jenis !== "lengkapi" && m.bawah.length) {
    if (bag.length) bag.push("");
    bag.push(`Ada ${m.bawah.length} siswa dengan nilai akhir *${m.nama}* di bawah KKM (${m.kkm}):`);
    m.bawah.forEach((x) => bag.push(`- ${x.s.nama}: ${String(Math.round(x.na * 10) / 10).replace(".", ",")}`));
    bag.push("", "Apakah ada rencana remedial atau tugas perbaikan untuk siswa tersebut, supaya nilainya bisa mencapai KKM sebelum rapor dicetak?");
  }
  if (!bag.length) bag.push(`Nilai *${m.nama}* ${kelas} sudah lengkap dan semua siswa tuntas KKM. Jazakallahu khairan atas kerja kerasnya.`);
  return `Assalamu'alaikum warahmatullahi wabarakatuh, ${sapa}.\n\n${pengirim ? `Saya ${pengirim}${peran ? ", " + peran : ""}. ` : ""}Izin menyampaikan perkembangan nilai rapor:\n\n${bag.join("\n")}\n\n${kurang.length && jenis !== "remedial" ? "Mohon dilengkapi di aplikasi menu Input Nilai. " : ""}Jazakallahu khairan.`;
}
// Jendela pesan WhatsApp: untuk satu guru (semua tugasnya) atau satu mapel
function _pkJendelaWa(g, ket, pesan, atas = "") {
  const { nomor, valid } = normalisasiNomorWa(g.no_wa || "");
  njLukis("pantau", `${njKp("amplop", brT("njHub", _njAksen(g.nama)), ket, `<button type="button" class="nh-kaca" onclick="_pkKembali()">${t("njKembali")}</button>`)}${atas}
    <div class="field"><label class="form-label" for="pk-pesan">${t("njWaPj")}</label><textarea id="pk-pesan" class="input" rows="11" dir="auto">${_njE(pesan)}</textarea></div>${valid ? "" : `<div class="nh-pt warn"><span>${t("njWa0")}</span></div>`}
    <div class="nj-kk"><button type="button" class="btn ${valid ? "btn-outline" : "btn-accent"}" onclick="njSalin(qs('pk-pesan').value)">${t("njWaSalin")}</button>${valid ? `<a class="btn btn-wa" id="pk-kirim" target="_blank" rel="noopener" href="#" onclick="this.href='https://wa.me/${nomor}?text='+encodeURIComponent(typeof waAmanKomputer==='function'?waAmanKomputer(qs('pk-pesan').value):qs('pk-pesan').value)">${ikonWa(19)} ${t("njWaKirim")}</a>` : ""}</div>`);
}
function _pkKembali() { _pkKerangka(); PK.siap = true; _pkGambar(); }
function _pkWaMapelGambar() {
  const d = PK.kelasData, w = PK.waMapel, m = d.mapel.find((x) => x.id === w.mapelId);
  const guru = m.guru.map((id) => (LOOKUP.guruAll || []).find((g) => g.id === id)).filter(Boolean), g = guru[w.gi] || guru[0];
  const jenis = `<div class="bd-pl nj-pl nj-tab">${[["", "njSemua"], ["lengkapi", "njWaB"], ["remedial", "njPtBw"]].map(([j, l]) => `<button type="button" data-f="wj${j}" aria-pressed="${(w.jenis || "") === j}" onclick="PK.waMapel.jenis='${j}';_pkWaMapelGambar()">${t(l)}</button>`).join("")}</div>`;
  _pkJendelaWa(g, `<bdi>${_njMapel(m.nama)}</bdi> · ${_njKls(d.kelas)}`, _pkWaMapelPesan(m, g, w.jenis), `${guru.length > 1 ? `<div class="bd-pl nj-pl nj-tab">${guru.map((x, i) => `<button type="button" data-f="wg${i}" aria-pressed="${i === w.gi}" onclick="PK.waMapel.gi=${i};_pkWaMapelGambar()">${_njAksen(x.nama)}</button>`).join("")}</div>` : ""}${jenis}`);
}

function pnlSalinWaPk() { if (!PK.kelasData) return; PNL.data = { [PK.kelasData.kelas.id]: PK.kelasData }; PNL.semester = PK.semester; PNL.tahun = PK.tahun; pnlSalinWa(PK.kelasData.kelas.id); }

function _pkWa(guruId) {
  const g = (LOOKUP.guruAll || []).find((x) => x.id === guruId); if (!g) return;
  const belum = (PK.data.perGuru[guruId] || []).filter((i) => !_pkLengkap(i));
  const baris = belum.map((it) => it.jenis === "nilai"
    ? `• ${it.mapel.nama_mapel} ${_pkKelas(it.kelas)}: nilai ${it.isi}/${it.total}, UAS ${it.uas}/${it.total}${it.belumNama.length && it.belumNama.length <= 5 ? ` (belum: ${it.belumNama.map((n) => n.split(" ")[0]).join(", ")})` : ""}`
    : `• Catatan wali kelas ${_pkKelas(it.kelas)}: ${it.isi}/${it.total}, catatan Arab ${it.ar}/${it.total}`);
  const pesan = `Assalamu'alaikum warahmatullahi wabarakatuh, ${typeof _namaSingkatTopbar === "function" ? _namaSingkatTopbar(g.nama) : g.nama}.\n\nMengingatkan, data rapor *Semester ${PK.data.semester} ${PK.data.tahun}* yang belum lengkap:\n${baris.join("\n")}\n\nMohon dilengkapi di aplikasi (menu Input Nilai / Rapor Wali Kelas). Jazakallahu khairan.`;
  _pkJendelaWa(g, _njE(_nhPrd(PK.data.semester, PK.data.tahun)), pesan);
}
