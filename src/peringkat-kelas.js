// ── Peringkat Kelas (khusus aplikasi): juara & nilai rata-rata untuk piala/hadiah saat bagi rapor ──
// PKBM: tidak dicetak di rapor. Diniyyah: sama persis dengan peringkat di rapor Diniyyah.
// Tampilan: podium juara 1-3, lalu daftar peringkat dengan batang rata-rata dan pencarian nama (nilai-jendela.css).
let _PK_DATA = null;
// ARSIP: hadiah dan peringkat sampai Ganjil 2026/2027 sudah dibagikan, jadi semester itu tetap memakai aturan lama persis
// (jumlah nilai apa adanya, termasuk nilai dari kehadiran saja: _lama di hitungNilaiAkhir). Aturan "nilai harus lengkap" mulai Genap 2026/2027.
const prkArsip = (semester, tahun) => `${tahun} ${semester === "Genap" ? 2 : 1}` < "2026/2027 2";
const prkKonteks = (k) => (prkArsip(k.semester, k.tahun) ? { ...k, arsip: true, nilai: k.nilai.map((n) => ({ ...n, _lama: true })) } : k);
const _prkKelas = (k) => (typeof _pkKelas === "function" ? _pkKelas(k) : formatKelasLabel(k?.nama_kelas || ""));
const _prkF = (v) => v.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
async function bukaPeringkatKelas(prefix) {
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  njLukis("rangking", njKp("medali", t("njRkJ"), t("njHitung")) + loadingHTML());
  try {
    const k = prkKonteks(await _rcKonteks(kelasId, semester, tahun));
    const pkbm = k.siswa.map((s) => { const d = _rcDataPkbm(k, s), semua = [...d.u, ...d.p], isi = semua.filter((x) => typeof x.nilai === "number");
      return { s, j: isi.reduce((a, x) => a + x.nilai, 0), n: isi.length, t: semua.length, v: semua.map((x) => [x.mapel, typeof x.nilai === "number"]) }; });
    const pr = _rcPeringkat(k);
    const din = k.siswa.map((s) => { const d = _rcDataDiniyyah(k, s, pr).d, isi = d.filter((x) => x.v != null);
      return { s, j: isi.reduce((a, x) => a + x.v, 0), n: isi.length, t: d.length, r: pr[s.id], v: d.map((x) => [x.latin || x.mapel, x.v != null]) }; });
    _PK_DATA = { k, pkbm: _prkUrut(pkbm, false, k.arsip), din: _prkUrut(din, true, k.arsip), jenis: prefix === "rd" ? "din" : "pkbm", cari: "", prefix };
    _prkTampil();
  } catch (e) { console.error(e); toast(brT("njRkG", e.message), "err"); closeModal(); }
}
// Urut berdasarkan jumlah nilai (sama dengan rapor Diniyyah); nilai sama → peringkat sama.
// Siswa yang nilainya belum lengkap (krg) belum diberi peringkat. Mapel yang belum dinilai untuk seluruh kelas tidak dihitung kurang.
function _prkUrut(arr, pakaiR, arsip) {
  const pakai = ((arr[0] || {}).v || []).map((_, i) => arr.some((x) => x.v[i][1])), kurang = {};
  arr.forEach((x) => { x.rata = x.n ? x.j / x.n : null; const q = x.n && !arsip ? x.v.filter((m, i) => pakai[i] && !m[1]) : []; x.krg = q.length > 0; q.forEach(([m]) => (kurang[m] = (kurang[m] || 0) + 1)); });
  const ada = arr.filter((x) => x.n > 0 && !x.krg).sort((a, b) => b.j - a.j || a.s.nama.localeCompare(b.s.nama, "id"));
  ada.forEach((x, i) => { x.rank = pakaiR && x.r ? x.r : i > 0 && ada[i - 1].j === x.j ? ada[i - 1].rank : i + 1; });
  const L = [...ada, ...arr.filter((x) => x.krg).sort((a, b) => a.s.nama.localeCompare(b.s.nama, "id")), ...arr.filter((x) => x.n === 0)];
  L.kurang = Object.entries(kurang).sort((a, b) => b[1] - a[1]); L.kosongMp = arsip ? 0 : pakai.filter((p) => !p).length; if (arsip) arr.forEach((x) => (x.arsip = x.n > 0 && x.n < x.t)); return L;
}
// Kepala jendela, pilihan rapor, dan peringatan dipakai juga oleh Juara Semua Kelas (juara-umum.js)
const _prkJenis = (jenis, klik) => `<div class="bd-pl nj-pl nj-tab" data-gk-isi="#prk-isi">${[["pkbm", "njPkbm"], ["din", "nhRD"]].map(([k, l]) => `<button type="button" data-f="jenis${k}" aria-pressed="${jenis === k}" onclick="${klik}('${k}',this)">${t(l)}</button>`).join("")}</div>`;
const _prkAwas = (kurang, kosong, mapel = "") => (kurang || kosong ? `<div class="nh-pt warn"><span>${kurang ? brT("njRkKr", kurang) + " " : ""}${mapel}${kosong ? brT("njRkKs", kosong) + " " : ""}${t("njRkDulu")}</span></div>` : "");
const _prkArsipK = () => `<div class="nh-pt info"><span>${t("njRkArs")}</span></div>`;
const _prkJ = (j) => String(Math.round(j * 10) / 10).replace(".", ",");
const _prkKrg = (x) => (x.krg || x.arsip ? `<em class="bd-cp bd-jr">${brT("njMpl", x.n, x.t)}</em>` : "");
const _prkAngka = (D) => { const L = D[D.jenis].filter((x) => x.n > 0); return `<div class="nj-ak"><span><b class="bd-a">${L.length}</b><small>${t("njDinilai")}</small></span><span><b class="bd-a">${L.length ? _prkF(L.reduce((a, x) => a + x.rata, 0) / L.length) : "–"}</b><small>${t("njRataK")}</small></span></div>`; };
function _prkTampil() {
  const D = _PK_DATA, p = D.prefix, n = [...(qs(p + "-kelas")?.options || [])].filter((o) => o.value).length;
  njLukis("rangking", `${njKp("medali", `${t("njRkJ")} · ${_njKls(D.k.kelas)}`, _njE(_nhPrd(D.k.semester, D.k.tahun)), `<div id="prk-ak">${_prkAngka(D)}</div>`)}
    ${_prkJenis(D.jenis, "_prkGanti")}<div id="prk-isi">${_prkIsi()}</div>
    <div class="nj-kk">${n > 1 && typeof bukaJuaraSemuaKelas === "function" ? `<button type="button" class="btn btn-outline" onclick="bukaJuaraSemuaKelas('${p}')">${t("njSmKls")}</button>` : ""}<button type="button" class="btn btn-accent" onclick="_prkSalinWa()">${t("njSalinWa")}</button></div>`);
}
function _prkGanti(jenis, b) { _PK_DATA.jenis = jenis; b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); qs("prk-ak").innerHTML = _prkAngka(_PK_DATA); qs("prk-isi").innerHTML = _prkIsi(); }
function _prkIsi() {
  const D = _PK_DATA, L = D[D.jenis], tiang = (r) => { const xs = L.filter((x) => x.rank === r); return `<div class="nj-tg nj-tg${r}">${xs.map((x) => `<div class="nj-tg-o">${_njAv(x.s.nama)}<b>${_njAksen(x.s.nama)}</b><small>${t("njRata")} <span data-angka-diam>${_prkF(x.rata)}</span></small>${_prkKrg(x)}</div>`).join("")}<div class="nj-blk">${xs.length ? `<b data-angka-diam>${r}</b><span>${brT("njJuara", r)}</span>` : ""}</div></div>`; };
  const ada = L.some((x) => x.rank);
  return `${D.k.arsip ? _prkArsipK() : _prkAwas(L.filter((x) => x.krg).length, L.filter((x) => x.n === 0).length, L.kurang.length ? brT("njRkMp", L.kurang.map(([m, n]) => `<bdi>${_njE(m)}</bdi> (${n})`).join(", ")) + " " : "")}${L.kosongMp && L.some((x) => x.n) ? `<p class="hr-ket">${brT("njRkMp0", L.kosongMp)}</p>` : ""}
    ${ada ? `<div class="nj-podium">${tiang(2)}${tiang(1)}${tiang(3)}</div>` : `<div class="empty-state"><b>${t(L.some((x) => x.n) ? "njRkBl" : "njRk0")}</b></div>`}
    <div class="nj-tb"><input class="input" id="prk-cari" type="search" aria-label="${t("njCari")}" placeholder="${t("njCari")}" value="${_njE(D.cari || "")}" oninput="_PK_DATA.cari=this.value;qs('prk-dl').innerHTML=_prkDaftar()"></div>
    <div class="nj-rkl" id="prk-dl">${_prkDaftar()}</div><p class="hr-ket">${t("njRkUr")} ${t(D.jenis === "pkbm" ? "njRkPk" : "njRkDn")}</p>`;
}
function _prkDaftar() {
  const D = _PK_DATA, q = (D.cari || "").trim().toLowerCase(), L = D[D.jenis].filter((x) => (q ? x.s.nama.toLowerCase().includes(q) : !(x.rank <= 3)));
  return L.map((x) => `<div class="nj-rk ${x.rank <= 3 ? "atas" : ""} ${x.n ? "" : "nol"}"><i>${x.rank || "–"}</i><span><b>${_njAksen(x.s.nama)}</b><span class="bd-tr"><i style="width:${x.n ? Math.min(100, x.rata) : 0}%"></i></span><small>${x.n ? brT("njJml", _prkJ(x.j)) : t("njRk0")}</small> ${_prkKrg(x)}</span><b class="nj-rk-n">${x.n ? _prkF(x.rata) : "–"}</b></div>`).join("") || (q ? `<p class="hr-ket">${t("njCari0")}</p>` : "");
}
function _prkSalinWa() {
  const D = _PK_DATA, L = D[D.jenis].filter((x) => x.rank);
  const teks = [`*Peringkat ${_prkKelas(D.k.kelas)}*`, `Rapor ${D.jenis === "pkbm" ? "PKBM" : "Diniyyah"} - Semester ${D.k.semester} ${D.k.tahun}`, "",
    ...L.map((x) => `${x.rank}. ${x.s.nama} - rata-rata ${_prkF(x.rata)} (jumlah ${x.j})`)].join("\n");
  njSalin(teks);
}
