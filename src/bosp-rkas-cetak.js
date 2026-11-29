// ============================================================
//  CETAK "KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS)" — TAHUNAN
//  Meniru cetakan resmi ARKAS (contoh: RKAS TAUD SaQu Al Umm 2026, rapbs-all-output):
//   • Kepala: judul, tahun anggaran, NPSN, nama sekolah, alamat, kabupaten, provinsi
//   • A. Penerimaan (kode 4.3.1.01. BOSP Kesetaraan Reguler)
//   • B. Belanja bertingkat: Standar (merah muda) → Program (hijau) → Kegiatan (kuning) → Rekening (miring)
//     → rincian bernomor 001., 002., … ; kolom Jumlah + Sumber Dana (BOSP Reguler, Daerah, Afirmasi, Kinerja,
//     SiLPA, Lainnya) masing-masing Belanja Operasi & Belanja Modal
//   • Baris Jumlah, tanda tangan Komite Sekolah · Kepala Sekolah · Bendahara Sekolah
//  Rincian dari beberapa jenjang yang sama digabung (bspGabungBaris); tagihan listrik/internet dijumlah.
//  Panel pemeriksaan (tidak ikut tercetak): juknis honor/buku/sarpras, pagu, kode rekening, harga konsumsi.
// ============================================================
function _bspRkasTahunanHtml({ th, id, baris, penerimaan, cakup, tgl }) {
  const rp = (n) => Math.round(Number(n) || 0).toLocaleString("id-ID");
  const E = (s) => _bspE(s);
  const namaKeg = (k) => (BSP_KEG.find((x) => x.kode === k) || {}).uraian || "";
  const namaSub = (s) => (BSP_KEG.find((x) => x.kode.startsWith(s + ".")) || {}).komponen || "";
  const titik = (k) => String(k || "").split(".").filter(Boolean).map((x) => x + ".").join("");
  const namaRek = (g) => (g.kodeRek && (BSP_REK.find((r) => r.kode === g.kodeRek) || {}).nama) || g.rek || "";
  const gab = bspGabungBaris(baris, 0).map((g) => ({ ...g, modal: g.jenis === "modal" }));
  // pohon Standar → Program → Kegiatan → Rekening → rincian
  gab.sort((a, b) => a.kode.localeCompare(b.kode) || (a.kodeRek || a.rek).localeCompare(b.kodeRek || b.rek) || a.uraian.localeCompare(b.uraian));
  const pohon = new Map();
  gab.forEach((x) => {
    const [p, s] = x.kode.split("."), ps = p + "." + s, kr = x.kodeRek || "nama:" + x.rek;
    if (!pohon.has(p)) pohon.set(p, new Map());
    const a = pohon.get(p); if (!a.has(ps)) a.set(ps, new Map());
    const b = a.get(ps); if (!b.has(x.kode)) b.set(x.kode, new Map());
    const c = b.get(x.kode); if (!c.has(kr)) c.set(kr, []);
    c.get(kr).push(x);
  });
  const jml = (arr) => arr.reduce((a, x) => ({ t: a.t + x.total, o: a.o + (x.modal ? 0 : x.total), m: a.m + (x.modal ? x.total : 0) }), { t: 0, o: 0, m: 0 });
  const nol = `<td class="r">0</td>`.repeat(10);
  const angka = (j) => `<td class="r">${rp(j.t)}</td><td class="r">${rp(j.o)}</td><td class="r">${rp(j.m)}</td>${nol}`;
  let no = 0; const rows = [];
  for (const [p, a] of pohon) {
    const semuaP = [...a.values()].flatMap((b) => [...b.values()].flatMap((c) => [...c.values()].flat()));
    rows.push(`<tr class="l1"><td class="c">${++no}</td><td></td><td>${titik(p)}</td><td>${E(BSP_PROGRAM_ARKAS[p] || bspProgram(p)[0])}</td>${angka(jml(semuaP))}</tr>`);
    for (const [ps, b] of a) {
      const semuaS = [...b.values()].flatMap((c) => [...c.values()].flat());
      rows.push(`<tr class="l2"><td class="c">${++no}</td><td></td><td>${titik(ps)}</td><td>${E(namaSub(ps))}</td>${angka(jml(semuaS))}</tr>`);
      for (const [k, c] of b) {
        const semuaK = [...c.values()].flat();
        rows.push(`<tr class="l3"><td class="c">${++no}</td><td></td><td>${titik(k)}</td><td>${E(namaKeg(k) || semuaK[0].kegiatan || "")}</td>${angka(jml(semuaK))}</tr>`);
        for (const [, rinci] of c) {
          const g0 = rinci[0], kode = g0.kodeRek;
          rows.push(`<tr class="l4"><td class="c">${++no}</td><td class="${kode ? "" : "kosong"}">${E(kode || "belum diisi")}</td><td>${titik(k)}</td><td><i>${E(namaRek(g0))}</i></td>${angka(jml(rinci))}</tr>`);
          rinci.forEach((x, i) => rows.push(`<tr><td class="c">${++no}</td><td class="${kode ? "" : "kosong"}">${E(kode || "")}</td><td>${titik(k)}</td><td class="ur">${String(i + 1).padStart(3, "0")}. ${E(x.uraian)}${x.otomatis || x.tagihan ? "" : `<small>${rp(x.jml)} ${E(x.sat)} × ${rp(x.harga)}</small>`}</td>${angka(jml([x]))}</tr>`));
        }
      }
    }
  }
  const tot = jml(gab);
  // pemeriksaan (layar saja)
  const h = typeof bspHitung === "function" ? bspHitung(baris, penerimaan) : null;
  const cek = [];
  if (h && penerimaan) {
    const pct = (v) => (v / penerimaan) * 100;
    cek.push([pct(h.honor) <= 40, `Honor ${pct(h.honor).toFixed(1)}% (maks. 40%)`]);
    if (cakup !== "ruang") { cek.push([pct(h.buku) >= 10, `Buku ${pct(h.buku).toFixed(1)}% (min. 10%)`]); cek.push([pct(h.sarpras) <= 20, `Sarpras ${pct(h.sarpras).toFixed(1)}% (maks. 20%)`]); }
  }
  cek.push([tot.t === penerimaan, tot.t === penerimaan ? "Belanja = Penerimaan" : `Belanja ${rp(tot.t)} ${tot.t > penerimaan ? "melebihi" : "kurang dari"} penerimaan ${rp(penerimaan)} (selisih ${rp(Math.abs(penerimaan - tot.t))})`]);
  const tanpaKode = gab.filter((x) => !x.kodeRek).length; cek.push([!tanpaKode, tanpaKode ? `${tanpaKode} rincian belum punya kode rekening (kuning)` : "Semua rincian sudah berkode rekening"]);
  const arsip = gab.filter((x) => x.kodeRek && (BSP_REK.find((r) => r.kode === x.kodeRek) || {}).asal === "arsip").length;
  if (arsip) cek.push([null, `${arsip} rincian memakai kode dari Arsip ARKAS 2026 (belum dari daftar resmi) — cocokkan di ARKAS`]);
  const kons = typeof bspCekBedaHarga === "function" ? bspCekBedaHarga(baris, 0).konsumsi.length : 0;
  cek.push([!kons, kons ? "Harga konsumsi belum seragam antarjenjang" : "Harga konsumsi seragam"]);
  const tglTeks = tgl ? new Date(tgl + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
  const kaki = `Kertas Kerja - NPSN : ${id.npsn || "-"}, Nama Sekolah : ${id.nama || "-"}`;
  const sd = ["BOSP REGULER", "BOSP DAERAH", "AFIRMASI", "KINERJA", "SiLPA", "BOSP LAINNYA"];
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Kertas Kerja RKAS ${th}</title>
<style>
@page{size:A4 landscape;margin:10mm 8mm 13mm;
  @bottom-left{content:"${kaki.replace(/"/g, "'")}";font:italic 7.5pt Arial,sans-serif}
  @bottom-right{content:"Halaman " counter(page) " dari " counter(pages);font:7.5pt Arial,sans-serif}}
*{box-sizing:border-box}body{font:7.6pt Arial,Helvetica,sans-serif;color:#000;margin:0;background:#fff}
.alat{position:sticky;top:0;z-index:2;background:#f8fafc;border-bottom:1px solid #cbd5e1;padding:10px 14px;font:12px Arial}
.alat .baris1{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.alat button{font:600 12px Arial;padding:7px 16px;border-radius:7px;border:1px solid #0f3d2e;background:#0f3d2e;color:#fff;cursor:pointer}
.alat .cek{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.alat .cek span{border-radius:99px;padding:3px 10px;font-weight:600;font-size:11.5px}
.alat .ok{background:#dcfce7;color:#166534}.alat .gagal{background:#fee2e2;color:#991b1b}.alat .info{background:#fef3c7;color:#92400e}
.kertas{padding:8mm 5mm;min-width:1180px}
h1{font-size:10.5pt;text-align:center;margin:0}h2{font-size:8.5pt;text-align:center;margin:3px 0 14px}
.id td{padding:1.5px 6px 1.5px 0;font-size:8.5pt}.id td:first-child{padding-left:20px;width:105px}
h3{font-size:8.5pt;margin:14px 0 5px}
table.t{border-collapse:collapse;width:100%}table.t th,table.t td{border:1px solid #000;padding:2px 3px;vertical-align:top}
table.t th{font-weight:700;text-align:center}table.t th small{display:block;font-weight:700;font-size:6.6pt}
.r{text-align:right;white-space:nowrap}.c{text-align:center}
tr.l1 td{background:#fcd5d5;font-weight:700}tr.l2 td{background:#d9f7d9;font-weight:700}tr.l3 td{background:#fffcd2;font-weight:700}
tr.l4 td{font-style:normal}tr.l4 td i{font-style:italic}
td.ur{padding-left:10px}td.ur small{display:block;color:#475569;font-size:6.6pt}
td.kosong{background:#fde68a;color:#92400e;font-style:italic}
tfoot td{font-weight:700}thead{display:table-header-group}tr{page-break-inside:avoid}
.ttd{display:grid;grid-template-columns:1fr 1fr 1fr;margin-top:22px;page-break-inside:avoid;text-align:center;font-size:8.5pt}
.ttd b{display:block;margin-top:62px}.ttd i{display:block;border-top:1px solid #000;font-style:normal;margin:2px 14% 0}
@media print{.alat{display:none}.kertas{padding:0;min-width:0}tr.l1 td,tr.l2 td,tr.l3 td,td.kosong{-webkit-print-color-adjust:exact;print-color-adjust:exact}td.ur small{display:none}}
</style></head><body>
<div class="alat"><div class="baris1"><button onclick="print()">🖨️ Cetak / Simpan PDF</button><span>Kertas <b>A4 · Lanskap</b> · ${cakup === "ruang" ? "Cakupan: satu jenjang" : "Cakupan: seluruh PKBM (satu NPSN)"} · rincian kecil abu-abu (volume × harga) hanya tampil di layar</span></div>
<div class="cek">${cek.map(([ok, t]) => `<span class="${ok === null ? "info" : ok ? "ok" : "gagal"}">${ok === null ? "ℹ️" : ok ? "✓" : "✗"} ${E(t)}</span>`).join("")}</div></div>
<div class="kertas">
<h1>KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS)</h1><h2>TAHUN ANGGARAN : ${th}</h2>
<table class="id"><tr><td>NPSN</td><td>: ${E(id.npsn)}</td></tr><tr><td>Nama Sekolah</td><td>: ${E(id.nama)}</td></tr><tr><td>Alamat</td><td>: ${E(id.alamat)}</td></tr>
<tr><td>Kabupaten</td><td>: ${E(id.kab)}</td></tr><tr><td>Provinsi</td><td>: ${E(id.prov)}</td></tr></table>
<h3>A. PENERIMAAN</h3><h3 style="margin-top:3px">Sumber Dana :</h3>
<table class="t" style="width:56%"><thead><tr><th style="width:90px">No. Kode</th><th>Penerimaan</th><th style="width:140px">Jumlah</th></tr></thead>
<tbody><tr><td class="c">4.3.1.01.</td><td>BOSP Kesetaraan Reguler</td><td class="r">${rp(penerimaan)}</td></tr></tbody>
<tfoot><tr><td colspan="2">Total Penerimaan</td><td class="r">${rp(penerimaan)}</td></tr></tfoot></table>
<h3>B. BELANJA</h3>
<table class="t"><thead>
<tr><th rowspan="3" style="width:28px">No. Urut</th><th rowspan="3" style="width:96px">Kode Rekening</th><th rowspan="3" style="width:58px">Kode Kegiatan</th><th rowspan="3">Uraian Kegiatan</th><th rowspan="3" style="width:70px">Jumlah</th><th colspan="12">Sumber Dana dan Alokasi Anggaran</th></tr>
<tr>${sd.map((x) => `<th colspan="2">${x}</th>`).join("")}</tr>
<tr>${sd.map(() => `<th style="width:52px"><small>Belanja Operasi</small></th><th style="width:52px"><small>Belanja Modal</small></th>`).join("")}</tr></thead>
<tbody>${rows.join("") || `<tr><td colspan="17" class="c">Belum ada rincian kegiatan.</td></tr>`}</tbody>
<tfoot><tr><td colspan="4" class="c">Jumlah</td>${angka(tot)}</tr></tfoot></table>
<div class="ttd"><div><br>Komite Sekolah<b>${E(id.komite || "")}&nbsp;</b><i>&nbsp;</i></div>
<div><br>Kepala Sekolah<b>${E(id.kepsek)}</b><i>NIP: ${E(id.nipKepsek)}</i></div>
<div>${E(id.tempat)}${id.tempat ? ", " : ""}${E(tglTeks)}<br>Bendahara Sekolah<b>${E(id.bend)}</b><i>NIP: ${E(id.nipBend)}</i></div></div>
</div></body></html>`;
}
