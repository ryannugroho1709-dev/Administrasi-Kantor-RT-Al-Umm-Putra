// ── Juara Kelas Semua Kelas + Juara Umum per Paket (B = Kelas 7–9, C = Kelas 10–12) ──
// Memakai hitungan yang sama dengan Peringkat Kelas (peringkat-kelas.js): juara kelas dari JUMLAH nilai,
// juara umum dari RATA-RATA (jumlah mapel tiap kelas bisa berbeda, jadi jumlah tidak adil dibandingkan antarkelas).
// Bisa dilihat, disalin sebagai teks (tanpa emoji, aman untuk WhatsApp komputer), dan dicetak A4.
let _JU = null;
const _juPaket = (k) => { const a = _rcAngkaKelas(k?.nama_kelas); return a == null ? "Lainnya" : a <= 6 ? "Paket A" : a <= 9 ? "Paket B" : "Paket C"; };
const _juSetara = { "Paket A": "Setara SD", "Paket B": "Setara SMP", "Paket C": "Setara SMA" };

async function bukaJuaraSemuaKelas(prefix) {
  const semester = qs(prefix + "-semester")?.value, tahun = qs(prefix + "-tahun")?.value;
  if (!semester || !tahun) { toast(t("njSm0"), "err"); return; }
  await ensureLookups();
  const idBoleh = [...(qs(prefix + "-kelas")?.options || [])].map((o) => o.value).filter(Boolean);
  const kelas = (LOOKUP.kelas || []).filter((k) => idBoleh.includes(k.id))
    .sort((a, b) => (_rcAngkaKelas(a.nama_kelas) || 99) - (_rcAngkaKelas(b.nama_kelas) || 99) || String(a.nama_kelas).localeCompare(String(b.nama_kelas)));
  if (!kelas.length) { toast(t("njKls0"), "err"); return; }
  njLukis("juara", njKp("piagam", t("njJuJ"), `<span id="ju-proses">${brT("njHitungN", 0, kelas.length)}</span>`) + `<div class="bd-tr nj-maju"><i id="ju-bar" style="width:0"></i></div>`);
  try {
    const hasil = [];
    for (const kl of kelas) {
      const k = prkKonteks(await _rcKonteks(kl.id, semester, tahun));
      const pkbm = k.siswa.map((s) => { const d = _rcDataPkbm(k, s), semua = [...d.u, ...d.p], isi = semua.filter((x) => typeof x.nilai === "number");
        return { s, k: kl, j: isi.reduce((a, x) => a + x.nilai, 0), n: isi.length, t: semua.length, v: semua.map((x) => [x.mapel, typeof x.nilai === "number"]) }; });
      const pr = _rcPeringkat(k);
      const din = k.siswa.map((s) => { const d = _rcDataDiniyyah(k, s, pr).d, isi = d.filter((x) => x.v != null);
        return { s, k: kl, j: isi.reduce((a, x) => a + x.v, 0), n: isi.length, t: d.length, r: pr[s.id], v: d.map((x) => [x.latin || x.mapel, x.v != null]) }; });
      hasil.push({ kelas: kl, pkbm: _prkUrut(pkbm, false, k.arsip), din: _prkUrut(din, true, k.arsip) });
      const p = qs("ju-proses"); if (p) { p.textContent = brT("njHitungN", hasil.length, kelas.length); qs("ju-bar").style.width = (hasil.length / kelas.length) * 100 + "%"; }
    }
    _JU = { hasil, semester, tahun, jenis: prefix === "rd" ? "din" : "pkbm", ruang: STATE.ruang };
    _juTampil();
  } catch (e) { console.error(e); toast(brT("njRkG", e.message), "err"); closeModal(); }
}

// Juara umum: siswa satu paket yang nilainya lengkap, diurutkan dari rata-rata (nilai sama = peringkat sama)
function _juUmum(jenis) {
  const per = {};
  _JU.hasil.forEach((h) => { const p = _juPaket(h.kelas); (per[p] ||= []).push(...h[jenis].filter((x) => x.n > 0 && !x.krg).map((x) => ({ ...x, rataU: Math.round((x.j / x.n) * 100) / 100 }))); });
  Object.values(per).forEach((arr) => {
    arr.sort((a, b) => b.rataU - a.rataU || a.s.nama.localeCompare(b.s.nama, "id"));
    arr.forEach((x, i) => { x.rankU = i > 0 && arr[i - 1].rataU === x.rataU ? arr[i - 1].rankU : i + 1; });
  });
  return per;
}

function _juTampil() {
  const J = _JU;
  njLukis("juara", `${njKp("piagam", t("njJuJ"), _njE(_nhPrd(J.semester, J.tahun)), `<div class="nj-ak"><span><b class="bd-a">${J.hasil.length}</b><small>${t("nhKelas")}</small></span></div>`)}
    ${_prkJenis(J.jenis, "_juGanti")}<div id="prk-isi">${_juIsi()}</div>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="_juSalin()">${t("njSalin")}</button><button type="button" class="btn btn-accent" onclick="_juCetak()">${t("njCetak")}</button></div>`);
}
function _juGanti(jenis, b) { _JU.jenis = jenis; b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); qs("prk-isi").innerHTML = _juIsi(); }
function _juIsi() {
  const J = _JU, jenis = J.jenis, umum = _juUmum(jenis), jml = (f) => J.hasil.reduce((a, h) => a + h[jenis].filter(f).length, 0);
  const brs = (r, x, kecil, nilai) => `<div class="nj-jr1 r${r}"><i data-angka-diam>${r}</i><span><b>${_njAksen(x.s.nama)}</b><small>${kecil}</small> ${_prkKrg(x)}</span><b class="nj-rk-n">${_prkF(nilai)}</b></div>`, kosong = (L) => `<p class="hr-ket">${t(L.some((x) => x.n) ? "njRkBl" : "njRk0")}</p>`, sePaket = (p) => J.hasil.filter((h) => _juPaket(h.kelas) === p).flatMap((h) => h[jenis]);
  return `${prkArsip(J.semester, J.tahun) ? _prkArsipK() : _prkAwas(jml((x) => x.krg), jml((x) => x.n === 0))}
    <div class="nj-ju">${Object.keys(umum).sort().map((p) => `<section class="bd-kt3 nj-emas"><h4>${brT("njJuU", _njAksen(p))} <span class="bd-cp">${brT("njNSiswa", umum[p].length)}</span></h4>${umum[p].filter((x) => x.rankU <= 3).map((x) => brs(x.rankU, x, _njKls(x.k), x.rataU)).join("") || kosong(sePaket(p))}</section>`).join("")}</div>
    <p class="hr-ket">${t("njJuUK")}</p><h4 class="hr-h4">${t("njJuK")}</h4>
    <div class="nj-ju">${J.hasil.map((h) => `<section class="bd-kt3"><h4>${_njKls(h.kelas)} <span class="bd-cp">${_njE(_juPaket(h.kelas))}</span></h4>${h[jenis].filter((x) => x.rank && x.rank <= 3).map((x) => brs(x.rank, x, brT("njJml", _prkJ(x.j)), x.rata)).join("") || kosong(h[jenis])}</section>`).join("")}</div><p class="hr-ket">${t("njRkUr")}</p>`;
}

const _juKosong = (L) => (L.some((x) => x.n) ? "Nilai belum lengkap" : "Belum ada nilai"); // teks salinan dan cetakan
// Teks polos tanpa emoji (WhatsApp komputer menampilkan emoji sebagai kotak)
function _juSalin() {
  const J = _JU, jenis = J.jenis, umum = _juUmum(jenis), f = _prkF;
  const baris = [`*JUARA KELAS & JUARA UMUM*`, `Rapor ${jenis === "pkbm" ? "PKBM" : "Diniyyah"} - Semester ${J.semester} ${J.tahun}`, ""];
  Object.keys(umum).sort().forEach((p) => {
    baris.push(`*Juara Umum ${p}${_juSetara[p] ? ` (${_juSetara[p]})` : ""}*`);
    umum[p].filter((x) => x.rankU <= 3).forEach((x) => baris.push(`${x.rankU}. ${x.s.nama} - ${_prkKelas(x.k)} - rata-rata ${f(x.rataU)}`));
    baris.push("");
  });
  baris.push("*Juara Kelas*");
  J.hasil.forEach((h) => {
    baris.push("", `_${_prkKelas(h.kelas)}_`);
    const top = h[jenis].filter((x) => x.rank && x.rank <= 3);
    if (!top.length) baris.push(_juKosong(h[jenis]));
    top.forEach((x) => baris.push(`${x.rank}. ${x.s.nama} - rata-rata ${f(x.rata)} (jumlah ${String(Math.round(x.j * 10) / 10).replace(".", ",")})`));
  });
  const teks = typeof waAmanKomputer === "function" ? waAmanKomputer(baris.join("\n")) : baris.join("\n");
  njSalin(teks);
}

// Cetak A4: kop lembaga, juara umum per paket, lalu tabel juara kelas
function _juCetak() {
  const J = _JU, jenis = J.jenis, umum = _juUmum(jenis), f = _prkF, E = escapeHtml;
  const logo = new URL("assets/logo-pkbm-default.png", location.href).href;
  const lembaga = J.ruang === "Pa" ? "RUMAH TAHFIZH AL UMM PUTRA BARABAI" : "PKBM AL UMM BARABAI";
  const tabel = (kepala, isi) => `<table><thead><tr>${kepala.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${isi}</tbody></table>`;
  const umumHtml = Object.keys(umum).sort().map((p) => `<section><h3>Juara Umum ${E(p)}${_juSetara[p] ? ` <span>(${E(_juSetara[p])})</span>` : ""}</h3>
    ${tabel(["Juara", "Nama Siswa", "Kelas", "Rata-rata"], umum[p].filter((x) => x.rankU <= 3).map((x) => `<tr class="r${x.rankU}"><td class="c"><b>${x.rankU}</b></td><td>${E(x.s.nama)}${x.n < x.t ? ` <i>(${x.n}/${x.t} mapel)</i>` : ""}</td><td class="c">${E(_prkKelas(x.k))}</td><td class="c">${f(x.rataU)}</td></tr>`).join("") || `<tr><td colspan="4" class="c">${_juKosong(J.hasil.filter((h) => _juPaket(h.kelas) === p).flatMap((h) => h[jenis]))}</td></tr>`)}</section>`).join("");
  const kelasHtml = tabel(["Kelas", "Juara", "Nama Siswa", "Jumlah", "Rata-rata"], J.hasil.map((h) => {
    const top = h[jenis].filter((x) => x.rank && x.rank <= 3);
    if (!top.length) return `<tr><td class="c"><b>${E(_prkKelas(h.kelas))}</b></td><td colspan="4" class="c">${_juKosong(h[jenis])}</td></tr>`;
    return top.map((x, i) => `<tr class="r${x.rank}">${i === 0 ? `<td class="c k" rowspan="${top.length}"><b>${E(_prkKelas(h.kelas))}</b></td>` : ""}<td class="c"><b>${x.rank}</b></td><td>${E(x.s.nama)}${x.n < x.t ? ` <i>(${x.n}/${x.t} mapel)</i>` : ""}</td><td class="c">${String(Math.round(x.j * 10) / 10).replace(".", ",")}</td><td class="c">${f(x.rata)}</td></tr>`).join(""); }).join(""));
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Juara Kelas & Juara Umum ${E(J.semester)} ${E(J.tahun)}</title><style>
@page{size:A4;margin:14mm 14mm 16mm}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Arial,sans-serif;color:#1F2328;font-size:10.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.kop{display:flex;align-items:center;gap:12px;padding-bottom:8px;border-bottom:3px double #1F5A3D}.kop img{width:17mm;height:auto}
.kop .l{font-size:12pt;font-weight:800;letter-spacing:2.5px;color:#1F5A3D}.kop h1{margin:2px 0 0;font-size:15pt;color:#1B2A41}.kop p{margin:2px 0 0;font-size:9.5pt;color:#5B6470}
h3{margin:16px 0 6px;font-size:11.5pt;color:#1B2A41;border-left:4px solid #1F5A3D;padding-left:8px}h3 span{font-weight:600;color:#5B6470;font-size:10pt}
section,tr{break-inside:avoid}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{border:.6pt solid #8C9792;padding:6px 8px;vertical-align:middle}
th{background:#E3EAE6;color:#1B2A41;font-size:10pt}td.c{text-align:center;white-space:nowrap}td i{color:#5B6470;font-size:9pt}tbody tr:nth-child(even) td:not(.k){background:#F4F6F5}
td.k{background:#fff}tr.r1 td:not(.k){font-weight:700}.ket{margin-top:12px;font-size:8.5pt;color:#5B6470;line-height:1.5}
.alat{position:sticky;top:0;background:#1F5A3D;color:#fff;padding:10px 14px;margin:-1px -1px 12px;display:flex;gap:10px;align-items:center}.alat button{font:700 13px "Segoe UI";border:0;border-radius:8px;padding:7px 14px;cursor:pointer}
.isi{max-width:182mm;margin:0 auto;padding:10px 0}@media print{.alat{display:none}.isi{padding:0}}
</style></head><body><div class="alat"><button onclick="print()">🖨️ Cetak / Simpan PDF</button><span>Kertas A4, skala 100%</span></div><div class="isi">
<header class="kop"><img src="${logo}" alt=""><div><div class="l">${E(lembaga)}</div><h1>Juara Kelas & Juara Umum</h1><p>Rapor ${jenis === "pkbm" ? "PKBM" : "Diniyyah"} · Semester ${E(J.semester)} ${E(J.tahun)}</p></div></header>
${umumHtml}<section><h3>Juara Kelas</h3>${kelasHtml}</section>
<p class="ket">Juara kelas diurutkan dari jumlah nilai di kelasnya. Juara umum diurutkan dari rata-rata nilai siswa satu paket. Nilai sama mendapat peringkat sama. ${prkArsip(J.semester, J.tahun) ? "Tulisan miring = nilai mapel belum lengkap." : "Siswa yang nilainya belum lengkap tidak diikutkan. Tulisan miring = ada mapel yang belum dinilai untuk seluruh kelas."}</p></div></body></html>`;
  const w = window.open("", "_blank"); if (!w) { toast(t("njPop"), "err"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

