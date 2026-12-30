// ============================================================
//  PENYESUAIAN NILAI (KATROL) — kolom khusus di LUAR bobot persentase.
//  • Nilai akhir dihitung seperti biasa (UH/Tugas/UTS/UAS/Kehadiran × bobot) = NILAI ASLI.
//  • Wali kelas / admin menambahkan "Penyesuaian" per mapel per santri SESUDAH perhitungan bobot,
//    jadi bobot yang sudah ditetapkan tidak berubah. Nilai rapor = nilai asli + penyesuaian (maks 100).
//  • Cara: Katrol Adil (urutan santri tetap, nilai tertinggi tetap, yang tuntas sejak awal tetap di atas),
//    Naik ke KKM, atau Isi Sendiri.
//  • Disimpan di kv "katrol:<tahun>:<semester>:<kelasId>" = { <mapelId>: { cara, g, oleh, t, s: { <siswaId>: { a: asli, d: tambahan } } } }
//    (digabung lewat _kvGabung, tidak menimpa mapel lain). Nilai asli guru mapel TIDAK diubah.
// ============================================================
const KTR = { c: {}, janji: null, pilih: null };

async function ktrMuat() {
  try {
    const r = await supa.from("kuliah_pengaturan").select("kunci,nilai").like("kunci", "katrol:%");
    if (!r.error) { const c = {}; (r.data || []).forEach((x) => { c[x.kunci] = x.nilai || {}; }); KTR.c = c; }
  } catch (e) { console.warn("Penyesuaian nilai tidak termuat", e); }
  return KTR.c;
}
const _knlKunci = (tahun, semester, kelasId) => `katrol:${tahun}:${semester}:${kelasId}`;
function ktrEntri(row) {
  if (!row || !row.siswa_id || !row.mapel_id || !row.kelas_id) return null;
  const m = KTR.c[_knlKunci(row.tahun_ajaran, row.semester, row.kelas_id)]?.[row.mapel_id];
  const x = m?.s?.[row.siswa_id];
  return x && Number(x.d) ? x : null;
}

// Nilai akhir rapor = nilai asli (bobot) + penyesuaian. Input Nilai guru memakai {_asli:true} → tetap nilai asli.
(function () {
  if (typeof hitungNilaiAkhir !== "function" || hitungNilaiAkhir._ktr) return;
  const asli = hitungNilaiAkhir;
  let dalam = 0;
  const baru = function (row) {
    dalam++;
    let h;
    try { h = asli(row); } finally { dalam--; }
    if (dalam > 0 || !h || !row || row._asli) return h; // panggilan dalam (mapel gabungan) tidak ditambah dua kali
    const k = ktrEntri(row);
    if (!k || !(h.nilaiAkhir > 0)) return h;
    const n = Math.min(100, Math.round((h.nilaiAkhir + Number(k.d)) * 10) / 10);
    return { ...h, nilaiAsli: h.nilaiAkhir, tambahan: Math.round((n - h.nilaiAkhir) * 10) / 10, nilaiAkhir: n };
  };
  baru._ktr = true;
  hitungNilaiAkhir = baru;
})();
function hitungNilaiAsli(row) { return row ? hitungNilaiAkhir({ ...row, _asli: true }) : null; }

// Halaman rapor menunggu data penyesuaian terbaru dulu
["renderRaporWaliKelas", "renderRaporUmum", "renderRaporDiniyyah", "eksporRaporKelas", "bukaCetakRapor", "bukaPeringkatKelas", "bukaNilaiTambahan"].forEach((nama) => {
  const f = window[nama];
  if (typeof f !== "function" || f._ktr) return;
  const w = async function () { await ktrMuat(); return f.apply(this, arguments); };
  w._ktr = true;
  window[nama] = w;
});
if (typeof supa !== "undefined") setTimeout(ktrMuat, 1500);

// ── Rumus ──────────────────────────────────────────────────
// Katrol Adil: di bawah KKM → KKM sampai KKM+g (urutan tetap); di atas KKM → KKM+g sampai nilai tertinggi
function ktrOlah(n, info, cara, g) {
  n = Number(n); const { min, max, kkm } = info;
  if (cara === "kkm") return Math.max(n, kkm);
  if (cara !== "adil" || min >= kkm) return n;
  g = Math.max(1, Number(g) || 3);
  if (n < kkm) return kkm + ((n - min) * g) / Math.max(1e-9, kkm - min);
  if (max <= kkm) return kkm + g;
  const atas = Math.max(max, kkm + g);
  return kkm + g + ((n - kkm) * (atas - (kkm + g))) / (max - kkm);
}

// ── Tampilan ───────────────────────────────────────────────
async function bukaKatrol(kelasId, semester, tahun) {
  const kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId), P = { kelasId, semester, tahun, kelas, siswa: [], rows: null, mapelId: null, cara: "adil", g: 3, manual: {} }; KTR.pilih = P; _knlGambar();
  try {
    const [siswa, rowsR] = await Promise.all([
      apiGetSiswaByKelas(kelasId),
      supa.from("nilai_rapor").select("*").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun),
      ktrMuat(),
    ]);
    if (rowsR.error) throw rowsR.error;
    P.siswa = siswa || []; P.rows = rowsR.data || []; if (njAda("katrol") && KTR.pilih === P) _knlGambar();
  } catch (e) { console.error(e); if (KTR.pilih === P) { toast(brT("njGagal", e.message || e), "err"); if (njAda("katrol")) closeModal(); } }
}
function _knlDataMapel(mapelId) {
  const P = KTR.pilih, kkm = kkmMapel(mapelId, P.kelasId);
  const daftar = P.siswa.map((s) => {
    const row = P.rows.find((r) => r.siswa_id === s.id && r.mapel_id === mapelId);
    const a = row ? hitungNilaiAsli(row)?.nilaiAkhir : null;
    return { s, row, a: a > 0 ? a : null };
  });
  const ada = daftar.filter((x) => x.a != null).map((x) => x.a);
  return { kkm, daftar, info: { min: ada.length ? Math.min(...ada) : 0, max: ada.length ? Math.max(...ada) : 0, kkm } };
}
function _knlSimpanan(mapelId) {
  const P = KTR.pilih;
  return KTR.c[_knlKunci(P.tahun, P.semester, P.kelasId)]?.[mapelId] || null;
}
function _knlGambar() {
  const P = KTR.pilih, kpl = njKp("tukar", t("nhKat"), `${_njKls(P.kelas)} · ${escapeHtml(_nhPrd(P.semester, P.tahun))}`);
  if (!P.rows) return njLukis("katrol", `<div class="ktr">${kpl}${loadingHTML()}</div>`);
  const mapelIds = [...new Set(P.rows.map((r) => r.mapel_id))];
  const mapel = mapelIds.map((id) => {
    const m = (LOOKUP.mapel || []).find((x) => x.id === id), d = _knlDataMapel(id), bawah = d.daftar.filter((x) => x.a != null && x.a < d.kkm).length;
    return { id, nama: m?.nama_mapel || "-", bawah, kkm: d.kkm, sudah: !!_knlSimpanan(id) };
  }).filter((m) => m.nama !== "-").sort((a, b) => b.bawah - a.bawah || a.nama.localeCompare(b.nama, "id"));
  if (!P.mapelId && mapel.length) _knlAmbil((mapel.find((m) => m.bawah) || mapel[0]).id);
  const pil = (m) => `<button type="button" class="nj-pil" data-f="mp${m.id}" data-id="${m.id}" aria-pressed="${m.id === P.mapelId}" onclick="_knlPilihMapel('${m.id}')"><span><b>${_njMapel(m.nama)}</b><small>${m.bawah ? `${t("njPtBw")}: ${m.bawah}` : t("rjTuntas")}</small></span>${m.sudah ? `<span class="bd-cp bd-ok">✓</span>` : ""}</button>`;
  njLukis("katrol", `<div class="ktr">${kpl}${mapel.length ? `<div class="rj-geser" data-gulir="mp" role="group" aria-label="${t("nhMapel")}">${mapel.map(pil).join("")}</div><div id="ktr-isi"></div>` : `<div class="empty-state"><b>${t("rjKt0")}</b></div>`}</div>`);
  if (mapel.length) _knlIsi();
}
function _knlAmbil(id) {
  const P = KTR.pilih, ada = ((P.mapelId = id), _knlSimpanan(id)); P.manual = {}; P.cara = ada?.cara || "adil"; P.g = ada?.g || 3;
  if (ada?.cara === "manual") Object.entries(ada.s || {}).forEach(([sid, x]) => { P.manual[sid] = x.d; });
}
function _knlPilihMapel(id) {
  const B = [...document.querySelectorAll(".ktr .nj-pil[data-id]")], i = (x) => B.findIndex((b) => b.dataset.id === x), arah = i(id) - i(KTR.pilih.mapelId); if (!arah) return;
  B.forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id)); gkGeser(() => [qs("ktr-isi")], () => { _knlAmbil(id); _knlIsi(); }, arah > 0 ? 1 : -1);
}
function _knlHitung() {
  const P = KTR.pilih, d = _knlDataMapel(P.mapelId);
  const hasil = d.daftar.map((x) => {
    if (x.a == null) return { ...x, n: null, t: 0 };
    let n;
    if (P.cara === "manual") n = Math.min(100, x.a + (Number(P.manual[x.s.id]) || 0));
    else n = Math.min(100, Math.round(ktrOlah(x.a, d.info, P.cara, P.g)));
    n = Math.max(x.a, n); // penyesuaian tidak pernah menurunkan nilai
    return { ...x, n, t: Math.round((n - x.a) * 10) / 10 };
  });
  return { ...d, hasil };
}
function _knlIsi() {
  const P = KTR.pilih, e = escapeHtml, el = qs("ktr-isi"); if (!el || !P.mapelId) return;
  const { hasil } = _knlHitung(), ada = hasil.filter((x) => x.a != null), lama = _knlSimpanan(P.mapelId), boleh = _knlBoleh(P.kelasId);
  const berubah = lama ? ada.filter((x) => lama.s?.[x.s.id] && Math.abs(Number(lama.s[x.s.id].a) - x.a) >= 0.1).length : 0;
  const cara = (k) => `<button type="button" class="nj-pil" data-f="cr${k}" aria-pressed="${P.cara === k}" onclick="_knlCara('${k}')"><span><b>${t("rjKc_" + k)}</b><small>${t("rjKk_" + k)}</small></span></button>`;
  njTetap(el, `<div class="rj-3">${["adil", "kkm", "manual"].map(cara).join("")}</div>
    ${P.cara === "adil" ? `<div class="rj-sl"><label for="ktr-g">${t("rjKg")}</label><input id="ktr-g" class="input" inputmode="numeric" value="${P.g}" oninput="KTR.pilih.g=Math.max(1,Math.min(10,parseInt(this.value)||3));_knlTabel()"><small id="ktr-gk"></small></div>` : ""}
    <div id="ktr-pesan"></div>${berubah ? _nhPita("warn", brT("rjKtU", berubah)) : ""}
    <dl class="nj-ang"><div><dt>${t("nhTuntas")}</dt><dd><b class="bd-a" id="kt-tt" data-angka></b> <small id="kt-ta"></small></dd></div><div><dt>${t("rjKtN")}</dt><dd><b class="bd-a" id="kt-nk" data-angka></b></dd></div><div><dt>${t("njRataK")}</dt><dd><b class="bd-a" id="kt-rt" data-angka></b> <small id="kt-ra"></small></dd></div></dl>
    <div id="ktr-tabel" class="nh-gulir rj-kt"></div><p class="hr-ket">${t("rjKtK")}${lama ? ` ${brT("rjKtT", _njAksen(lama.oleh || "–"), lama.t ? new Date(lama.t).toLocaleString(brLokal(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "–")}` : ""}</p>
    ${boleh ? `<div class="nj-kk">${lama ? `<button type="button" class="btn btn-outline" onclick="_knlHapus(this)">${t("rjKtH")}</button>` : ""}<button type="button" class="btn btn-accent" id="ktr-simpan" onclick="_knlSimpan()">${t("rjKtS")}</button></div>` : `<p class="hr-ket">${t("rjHakWali")}</p>`}`);
  _knlTabel();
}
function _knlCara(k) { const U = ["adil", "kkm", "manual"], d = U.indexOf(k) - U.indexOf(KTR.pilih.cara); if (!d) return; KTR.pilih.cara = k; _knlIsi(); }
const KTR_BESAR = 15; // tambahan di atas ini ditandai untuk diperiksa
const _knlAngka = (v) => (v == null ? "" : Number.isInteger(v) ? String(v) : Number(v).toFixed(1));
function _knlRingkas(hasil, kkm) {
  const ada = hasil.filter((x) => x.a != null), rata = (k) => (ada.length ? (ada.reduce((s, x) => s + x[k], 0) / ada.length).toFixed(1) : "–"), isi = (id, v) => { const x = qs(id); if (x) x.textContent = v; }, G = Number(KTR.pilih.g), min = ada.length ? Math.min(...ada.map((x) => x.a)) : 0;
  isi("kt-tt", ada.filter((x) => x.n >= kkm).length); isi("kt-ta", brT("rjKtD", ada.length, ada.filter((x) => x.a >= kkm).length)); isi("kt-nk", ada.filter((x) => x.t > 0).length); isi("kt-rt", rata("n")); isi("kt-ra", brT("rjKtR", rata("a"))); isi("ktr-gk", brT("rjKgk", kkm, kkm + G - 1, kkm + G));
  const p = qs("ktr-pesan"); if (p) p.innerHTML = (KTR.pilih.cara === "adil" && ada.length && min >= kkm ? _nhPita("", t("rjKtB")) : "") + (hasil.some((x) => x.t > KTR_BESAR) ? _nhPita("warn", brT("rjKtJ", KTR_BESAR)) : "");
}
const _knlSt = (x, kkm) => (x.a == null ? "" : x.a >= kkm ? `<span class="bd-cp bd-ok">${t("nhTuntas")}</span>` : x.n >= kkm ? `<span class="bd-cp bd-jr">${t("rjKtNt")}</span>` : `<span class="bd-cp bd-no">${t("nhKurang")}</span>`);
function _knlTabel() {
  const P = KTR.pilih, e = escapeHtml, el = qs("ktr-tabel"); if (!el) return; const { kkm, hasil } = _knlHitung(); _knlRingkas(hasil, kkm);
  el.innerHTML = `<table class="nh-tb ktr-tb"><thead><tr><th class="nh-nm">${t("nhNama")}</th><th>${t("rjAsli")}</th><th>${t("rjTambah")}</th><th>${t("nhNRapor")}</th><th></th></tr></thead><tbody>
    ${hasil.map((x, i) => `<tr><td class="nh-nm"><i>${i + 1}</i><b><bdi>${e(x.s.nama)}</bdi></b></td><td data-label="${t("rjAsli")}" class="${x.a != null && x.a < kkm ? "nj-merah" : ""}">${x.a == null ? "–" : _knlAngka(x.a)}</td>
      <td data-label="${t("rjTambah")}">${x.a == null ? "–" : P.cara === "manual" ? `<input class="input" inputmode="decimal" value="${P.manual[x.s.id] ?? ""}" placeholder="0" aria-label="${t("rjTambah")}: ${e(x.s.nama)}" oninput="KTR.pilih.manual['${x.s.id}']=parseFloat(String(this.value).replace(',','.'))||0;_knlTabelAngka()">` : x.t > 0 ? `<b class="${x.t > KTR_BESAR ? "rj-bsr" : ""}">+${_knlAngka(x.t)}</b>` : "0"}</td>
      <td data-label="${t("nhNRapor")}" data-n="${x.s.id}">${x.n == null ? "–" : `<b>${_knlAngka(x.n)}</b>`}</td><td class="rj-ktst" data-s="${x.s.id}">${_knlSt(x, kkm)}</td></tr>`).join("")}</tbody></table>`;
}
function _knlTabelAngka() { // isi sendiri: perbarui angka tanpa menggambar ulang kotaknya
  const { hasil, kkm } = _knlHitung(); _knlRingkas(hasil, kkm);
  hasil.forEach((x) => { const td = document.querySelector(`.ktr-tb td[data-n="${x.s.id}"]`); if (td && x.n != null) { td.innerHTML = `<b>${_knlAngka(x.n)}</b>`; td.nextElementSibling.innerHTML = _knlSt(x, kkm); } });
}
function _knlBoleh(kelasId) { return (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek()) || (typeof guruWaliKelasDari === "function" && guruWaliKelasDari(kelasId)?.id === STATE.guruId); }
async function _knlSimpan() {
  if (!_knlBoleh(KTR.pilih.kelasId)) { toast(t("rjHakWali"), "err"); return; }
  const P = KTR.pilih, tb = qs("ktr-simpan"), { hasil } = _knlHitung();
  const s = {}; hasil.forEach((x) => { if (x.a != null && x.t > 0) s[x.s.id] = { a: x.a, d: x.t }; });
  tb.disabled = true; tb.textContent = t("njMenyimpan");
  try {
    const kunci = _knlKunci(P.tahun, P.semester, P.kelasId);
    const isi = { cara: P.cara, g: P.g, oleh: STATE.guruNama || "", t: new Date().toISOString(), s };
    // ganti seluruh data mapel ini: hapus dulu (null) lalu isi, agar santri yang tidak lagi disesuaikan ikut terhapus
    await _kvGabung(kunci, { [P.mapelId]: null });
    KTR.c[kunci] = await _kvGabung(kunci, { [P.mapelId]: isi });
    toast(brT("rjKtO", Object.keys(s).length), "ok");
    _knlGambar();
  } catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); tb.disabled = false; tb.textContent = t("rjKtS"); }
}
async function _knlHapus(btn) {
  if (!_knlBoleh(KTR.pilih.kelasId)) { toast(t("rjHakWali"), "err"); return; }
  const P = KTR.pilih, kunci = _knlKunci(P.tahun, P.semester, P.kelasId);
  if (!(await konfirmasiTema(t("rjKtHT"), { judul: t("rjKtH"), teksYa: t("njHapus") }))) return;
  btn.disabled = true;
  try { KTR.c[kunci] = await _kvGabung(kunci, { [P.mapelId]: null }); toast(t("rjKtHO"), "ok"); P.cara = "adil"; P.manual = {}; if (njAda("katrol")) _knlGambar(); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); btn.disabled = false; }
}

// Tombol di halaman Rapor Wali Kelas (grup "Isi Data")
(function () {
  const amati = new MutationObserver(() => {
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Isi Data/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".ktr-btn")) return;
    const kelasId = qs("rw-kelas")?.value, semester = qs("rw-semester")?.value, tahun = qs("rw-tahun")?.value;
    if (!kelasId) return;
    const b = document.createElement("button");
    b.className = "ktr-btn"; b.textContent = "⚖️ Penyesuaian Nilai";
    b.onclick = () => bukaKatrol(qs("rw-kelas").value, qs("rw-semester").value, qs("rw-tahun").value);
    grup.appendChild(b);
  });
  document.addEventListener("DOMContentLoaded", () => amati.observe(document.body, { childList: true, subtree: true }));
  if (document.readyState !== "loading") amati.observe(document.body, { childList: true, subtree: true });
})();


// ============================================================
//  NILAI MURNI — kumpulan nilai asli SEMUA mapel per kelas (sebelum penyesuaian),
//  berdampingan dengan nilai rapor. Ketuk nama santri → kartu per santri + cetak untuk orang tua.
// ============================================================
const NM = { d: null, lihat: "dua" };
async function bukaNilaiMurni(kelasId, semester, tahun) {
  njLukis("murni", njKp("soal", t("nhMurni"), `${_njKls((LOOKUP.kelas || []).find((k) => k.id === kelasId))} · ${escapeHtml(_nhPrd(semester, tahun))}`) + loadingHTML());
  try {
    const [siswa, rowsR] = await Promise.all([
      apiGetSiswaByKelas(kelasId),
      supa.from("nilai_rapor").select("*").eq("kelas_id", kelasId).eq("semester", semester).eq("tahun_ajaran", tahun),
      ktrMuat(),
    ]);
    if (rowsR.error) throw rowsR.error;
    const rows = rowsR.data || [], kelas = (LOOKUP.kelas || []).find((k) => k.id === kelasId);
    const mapel = [...new Set(rows.map((r) => r.mapel_id))].map((id) => (LOOKUP.mapel || []).find((m) => m.id === id)).filter(Boolean)
      .map((m) => ({ id: m.id, nama: m.nama_mapel, kkm: kkmMapel(m.id, kelasId) }))
      .filter((m) => rows.some((r) => r.mapel_id === m.id && hitungNilaiAsli(r)?.nilaiAkhir > 0))
      .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    const sel = {};
    (siswa || []).forEach((s) => mapel.forEach((m) => {
      const r = rows.find((x) => x.siswa_id === s.id && x.mapel_id === m.id); if (!r) return;
      const a = hitungNilaiAsli(r)?.nilaiAkhir, n = hitungNilaiAkhir(r)?.nilaiAkhir;
      if (a > 0) sel[s.id + "|" + m.id] = { a: Math.round(a), n: Math.round(n) };
    }));
    NM.d = { kelasId, semester, tahun, kelas, siswa: siswa || [], mapel, sel };
    if (njAda("murni")) _nmGambar();
  } catch (e) { console.error(e); toast(brT("njGagal", e.message || e), "err"); if (njAda("murni")) closeModal(); }
}
const _nmSingkat = (n) => { let k = String(n).replace(/\(.*?\)/g, "").replace(/^Bahasa\s+/i, "B. ").replace(/^Pendidikan\s+/i, "Pend. ").replace(/Ilmu Pengetahuan Alam/i, "IPA").replace(/Ilmu Pengetahuan Sosial/i, "IPS").trim(); return k.length <= 14 ? k : k.slice(0, 13) + "."; };
const _nmKpl = (kanan) => { const D = NM.d; return njKp("soal", t("nhMurni"), `${_njKls(D.kelas)} · ${escapeHtml(_nhPrd(D.semester, D.tahun))}`, kanan); };
function _nmGambar(arah) {
  const D = NM.d, e = escapeHtml, dua = NM.lihat === "dua", adaKatrol = Object.values(D.sel).some((x) => x.n !== x.a);
  const rata = (arr) => (arr.length ? (arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(1) : "–"), S = (s, m) => D.sel[s.id + "|" + m.id], n2 = (x) => (dua && x.n !== x.a ? `<small>${x.n}</small>` : "");
  const baris = D.siswa.map((s, i) => { const nil = D.mapel.map((m) => S(s, m)).filter(Boolean), bw = D.mapel.filter((m) => (S(s, m)?.a ?? 999) < m.kkm).length;
    return `<tr><td class="nh-nm"><i>${i + 1}</i><button type="button" class="rj-nm" onclick="_nmSantri('${s.id}')"><bdi>${e(s.nama)}</bdi></button></td>${D.mapel.map((m) => { const x = S(s, m); return x ? `<td class="${x.a < m.kkm ? "nj-merah" : ""}"><b>${x.a}</b>${n2(x)}</td>` : `<td>–</td>`; }).join("")}<td><b>${rata(nil.map((x) => x.a))}</b>${dua && adaKatrol ? `<small>${rata(nil.map((x) => x.n))}</small>` : ""}</td><td>${bw || "–"}</td></tr>`; }).join("");
  const kaki = (l, f) => `<tr class="rj-kaki"><td class="nh-nm"><b>${l}</b></td>${D.mapel.map((m) => `<td>${f(m)}</td>`).join("")}<td></td><td></td></tr>`;
  const gb = () => njLukis("murni", `${_nmKpl(D.siswa.length && D.mapel.length ? `<button type="button" class="nh-kaca" onclick="_nmCetak()">${t("rjNmC")}</button>` : "")}${!D.mapel.length || !D.siswa.length ? `<div class="empty-state"><b>${t("rjKt0")}</b></div>` : `<p class="hr-ket">${t("rjNmK")}${adaKatrol && dua ? ` ${t("rjNmK2")}` : ""}</p>
    ${adaKatrol ? `<div class="bd-pl nj-pl nj-tab" role="group"><button type="button" data-f="dua" aria-pressed="${dua}" onclick="NM.lihat='dua';_nmGambar()">${t("rjNmD")}</button><button type="button" data-f="murni" aria-pressed="${!dua}" onclick="NM.lihat='murni';_nmGambar()">${t("rjNmM")}</button></div>` : ""}
    <div class="nh-gulir nj-tbl rj-nmt" data-gulir="nm" tabindex="0" role="region" aria-label="${t("nhMurni")}"><table class="nh-tb"><thead><tr><th class="nh-nm">${t("nhNama")}</th>${D.mapel.map((m) => `<th title="${e(m.nama)}">${e(_nmSingkat(m.nama))}<small>${brT("nhKkm", m.kkm)}</small></th>`).join("")}<th>${t("njRata")}</th><th>${t("nhKurang")}</th></tr></thead><tbody>${baris}${kaki(t("njRataK"), (m) => `<b>${rata(D.siswa.map((s) => S(s, m)).filter(Boolean).map((x) => x.a))}</b>`)}${kaki(t("nhKurang"), (m) => D.siswa.filter((s) => (S(s, m)?.a ?? 999) < m.kkm).length || "✓")}</tbody></table></div>`}`);
  arah ? gkGeser(() => [document.querySelector('.nj[data-nj="murni"]')], gb, arah) : gb();
}
function _nmBarisSantri(sid) {
  const D = NM.d;
  return D.mapel.map((m) => ({ m, x: D.sel[sid + "|" + m.id] })).filter((o) => o.x);
}
function _nmSantri(sid) {
  const D = NM.d, s = D.siswa.find((x) => x.id === sid); if (!s) return;
  const L = _nmBarisSantri(sid), rata = (k) => (L.length ? (L.reduce((a, o) => a + o.x[k], 0) / L.length).toFixed(1) : "–");
  gkGeser(() => [document.querySelector('.nj[data-nj="murni"]')], () => { njLukis("murni", `${njKp("soal", _njAksen(s.nama), `${_njKls(D.kelas)} · ${escapeHtml(_nhPrd(D.semester, D.tahun))}`, `<button type="button" class="nh-kaca" onclick="_nmGambar(-1)">${t("njKembali")}</button>`)}
    <dl class="nj-ang"><div><dt>${t("rjNmR")}</dt><dd><b class="bd-a">${rata("a")}</b></dd></div><div><dt>${t("nhNRapor")}</dt><dd><b class="bd-a">${rata("n")}</b></dd></div><div><dt>${t("nhKurang")}</dt><dd><b class="bd-a">${L.filter((o) => o.x.a < o.m.kkm).length}</b></dd></div></dl>
    <div class="nh-gulir rj-kt"><table class="nh-tb"><thead><tr><th class="nh-nm">${t("nhMapel")}</th><th>KKM</th><th>${t("rjAsli")}</th><th>${t("rjTambah")}</th><th>${t("nhNRapor")}</th></tr></thead><tbody>${L.map((o) => `<tr><td class="nh-nm"><b>${_njMapel(o.m.nama)}</b></td><td data-label="KKM">${o.m.kkm}</td><td data-label="${t("rjAsli")}" class="${o.x.a < o.m.kkm ? "nj-merah" : ""}"><b>${o.x.a}</b></td><td data-label="${t("rjTambah")}">${o.x.n > o.x.a ? `+${o.x.n - o.x.a}` : "0"}</td><td data-label="${t("nhNRapor")}"><b>${o.x.n}</b></td></tr>`).join("")}</tbody></table></div>
    <div class="nj-kk"><button type="button" class="btn btn-accent" onclick="_nmCetak('${sid}')">${t("rjNmO")}</button></div>`); qs("modal-panel").scrollTop = 0; }, 1);
}
// Cetak: semua santri (tabel kelas) atau satu santri (kartu untuk orang tua)
function _nmCetak(sid) {
  const D = NM.d, e = escapeHtml, lembaga = STATE.pengaturan?.nama_pkbm || "PKBM Al Umm Barabai";
  const kop = `<div class="kop"><b>${e(lembaga.toUpperCase())}</b><span>LAPORAN NILAI MURNI${sid ? " SISWA" : ""}</span><small>${e(D.kelas?.nama_kelas || "")} · Semester ${e(D.semester)} · Tahun Ajaran ${e(D.tahun)}</small></div>`;
  let isi;
  if (sid) {
    const s = D.siswa.find((x) => x.id === sid), L = _nmBarisSantri(sid);
    isi = `<p>Nama Siswa: <b>${e(s?.nama || "")}</b></p>
      <table><thead><tr><th>No</th><th>Mata Pelajaran</th><th>KKM</th><th>Nilai Murni</th><th>Penyesuaian</th><th>Nilai Rapor</th></tr></thead><tbody>
      ${L.map((o, i) => `<tr><td class="c">${i + 1}</td><td>${e(o.m.nama)}</td><td class="c">${o.m.kkm}</td><td class="c">${o.x.a}${o.x.a < o.m.kkm ? "*" : ""}</td><td class="c">${o.x.n > o.x.a ? "+" + (o.x.n - o.x.a) : "-"}</td><td class="c"><b>${o.x.n}</b></td></tr>`).join("")}
      </tbody></table>
      <p class="ket">Nilai murni adalah nilai asli hasil belajar ananda sebelum penyesuaian. Tanda * = di bawah KKM. Nilai rapor adalah nilai yang tercantum di rapor sesudah penyesuaian oleh sekolah.</p>`;
  } else {
    isi = `<table><thead><tr><th>No</th><th>Nama Siswa</th>${D.mapel.map((m) => `<th>${e(_nmSingkat(m.nama))}</th>`).join("")}</tr></thead><tbody>
      ${D.siswa.map((s, i) => `<tr><td class="c">${i + 1}</td><td>${e(s.nama)}</td>${D.mapel.map((m) => { const x = D.sel[s.id + "|" + m.id]; return `<td class="c">${x ? x.a + (x.a < m.kkm ? "*" : "") : "-"}</td>`; }).join("")}</tr>`).join("")}
      </tbody></table><p class="ket">Nilai murni (sebelum penyesuaian). Tanda * = di bawah KKM.</p>`;
  }
  const w = window.open("", "_blank"); if (!w) { toast(t("njPop"), "err"); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Nilai Murni</title><style>
    @page{size:A4 ${sid ? "portrait" : "landscape"};margin:14mm}body{font-family:"Segoe UI",Arial,sans-serif;color:#1F2328;font-size:10.5pt}
    .kop{text-align:center;border-bottom:3px double #1F5A3D;padding-bottom:8px;margin-bottom:12px}.kop b{display:block;color:#1F5A3D;letter-spacing:2px;font-size:13pt}.kop span{display:block;font-weight:700;color:#1B2A41;font-size:12pt;margin-top:2px}.kop small{color:#5B6470}
    table{width:100%;border-collapse:collapse}th,td{border:.6pt solid #8C9792;padding:4px 6px}th{background:#E3EAE6;font-size:9.5pt}tr:nth-child(even) td{background:#EEF1EF}.c{text-align:center}.ket{font-size:9pt;color:#5B6470;margin-top:8px}
  </style></head><body>${kop}${isi}<script>onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}
(function () {
  const amati = new MutationObserver(() => {
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Hasil/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".nm-btn")) return;
    const b = document.createElement("button");
    b.className = "nm-btn"; b.textContent = "📊 Nilai Murni";
    b.onclick = () => bukaNilaiMurni(qs("rw-kelas").value, qs("rw-semester").value, qs("rw-tahun").value);
    grup.querySelector("em").after(b);
  });
  const mulai = () => amati.observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== "loading") mulai(); else document.addEventListener("DOMContentLoaded", mulai);
})();
