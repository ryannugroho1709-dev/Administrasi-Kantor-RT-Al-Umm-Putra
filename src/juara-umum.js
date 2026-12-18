// ── Juara Kelas Semua Kelas + Juara Umum per Paket (B = Kelas 7–9, C = Kelas 10–12) ──
// Memakai hitungan yang sama dengan Peringkat Kelas (peringkat-kelas.js): juara kelas dari JUMLAH nilai,
// juara umum dari RATA-RATA (jumlah mapel tiap kelas bisa berbeda, jadi jumlah tidak adil dibandingkan antarkelas).
// Bisa dilihat, disalin sebagai teks (tanpa emoji, aman untuk WhatsApp komputer), dan dicetak A4.
let _JU = null;
const _juPaket = (k) => { const a = _rcAngkaKelas(k?.nama_kelas); return a == null ? "Lainnya" : a <= 6 ? "Paket A" : a <= 9 ? "Paket B" : "Paket C"; };
const _juSetara = { "Paket A": "Setara SD", "Paket B": "Setara SMP", "Paket C": "Setara SMA" };

async function bukaJuaraSemuaKelas(prefix) {
  const semester = qs(prefix + "-semester")?.value, tahun = qs(prefix + "-tahun")?.value;
  if (!semester || !tahun) { toast("Pilih semester & tahun dulu", "err"); return; }
  await ensureLookups();
  const idBoleh = [...(qs(prefix + "-kelas")?.options || [])].map((o) => o.value).filter(Boolean);
  const kelas = (LOOKUP.kelas || []).filter((k) => idBoleh.includes(k.id))
    .sort((a, b) => (_rcAngkaKelas(a.nama_kelas) || 99) - (_rcAngkaKelas(b.nama_kelas) || 99) || String(a.nama_kelas).localeCompare(String(b.nama_kelas)));
  if (!kelas.length) { toast("Belum ada kelas", "err"); return; }
  openModal(`<div class="prk ju"><div class="prk-hero"><div class="prk-h-teks"><span class="prk-pil">🏅 Juara Semua Kelas</span><h2>Menghitung nilai…</h2><p id="ju-proses">0 dari ${kelas.length} kelas</p></div></div><div class="prk-badan"><div class="prk-muat"><i></i><i></i><i></i></div></div></div>`, { lebar: true });
  try {
    const hasil = [];
    for (const kl of kelas) {
      const k = await _rcKonteks(kl.id, semester, tahun);
      const pkbm = k.siswa.map((s) => { const d = _rcDataPkbm(k, s), semua = [...d.u, ...d.p], isi = semua.filter((x) => typeof x.nilai === "number");
        return { s, k: kl, j: isi.reduce((a, x) => a + x.nilai, 0), n: isi.length, t: semua.length }; });
      const pr = _rcPeringkat(k);
      const din = k.siswa.map((s) => { const d = _rcDataDiniyyah(k, s, pr).d, isi = d.filter((x) => x.v != null);
        return { s, k: kl, j: isi.reduce((a, x) => a + x.v, 0), n: isi.length, t: d.length, r: pr[s.id] }; });
      hasil.push({ kelas: kl, pkbm: _prkUrut(pkbm), din: _prkUrut(din, true) });
      const p = qs("ju-proses"); if (p) p.textContent = `${hasil.length} dari ${kelas.length} kelas`;
    }
    _JU = { hasil, semester, tahun, jenis: prefix === "rd" ? "din" : "pkbm", ruang: STATE.ruang };
    _juTampil();
  } catch (e) { console.error(e); toast("Gagal menghitung juara: " + e.message, "err"); closeModal(); }
}

// Juara umum: semua santri satu paket diurutkan dari rata-rata (nilai sama = peringkat sama)
function _juUmum(jenis) {
  const per = {};
  _JU.hasil.forEach((h) => { const p = _juPaket(h.kelas); (per[p] ||= []).push(...h[jenis].filter((x) => x.n > 0).map((x) => ({ ...x, rataU: Math.round((x.j / x.n) * 100) / 100 }))); });
  Object.values(per).forEach((arr) => {
    arr.sort((a, b) => b.rataU - a.rataU || a.s.nama.localeCompare(b.s.nama, "id"));
    arr.forEach((x, i) => { x.rankU = i > 0 && arr[i - 1].rataU === x.rataU ? arr[i - 1].rankU : i + 1; });
  });
  return per;
}
const _juMedali = (r) => ["🥇", "🥈", "🥉"][r - 1] || r;

function _juTampil() {
  const J = _JU, e = escapeHtml, f = _prkF, jenis = J.jenis, umum = _juUmum(jenis);
  const kurangTotal = J.hasil.reduce((a, h) => a + h[jenis].filter((x) => x.n > 0 && x.n < x.t).length, 0);
  const kosongTotal = J.hasil.reduce((a, h) => a + h[jenis].filter((x) => x.n === 0).length, 0);
  const kartuUmum = Object.keys(umum).sort().map((p) => {
    const top = umum[p].filter((x) => x.rankU <= 3);
    return `<div class="ju-umum"><div class="ju-umum-kepala"><b>🏆 Juara Umum ${e(p)}</b><small>${e(_juSetara[p] || "")} · ${umum[p].length} santri</small></div>
      ${top.map((x) => `<div class="ju-u-baris r${x.rankU}"><span class="ju-m">${_juMedali(x.rankU)}</span><div><b>${e(x.s.nama)}</b><small>${e(_prkKelas(x.k))}${x.n < x.t ? ` · <span class="kuning">${x.n}/${x.t} mapel</span>` : ""}</small></div><em>${f(x.rataU)}<small>rata-rata</small></em></div>`).join("") || `<div class="prk-kosong">Belum ada nilai.</div>`}</div>`; }).join("");
  const kartuKelas = J.hasil.map((h) => {
    const top = h[jenis].filter((x) => x.rank && x.rank <= 3);
    return `<div class="ju-kelas"><div class="ju-k-kepala"><b>${e(_prkKelas(h.kelas))}</b><small>${e(_juPaket(h.kelas))}</small></div>
      ${top.map((x) => `<div class="ju-k-baris r${x.rank}"><span class="ju-m">${_juMedali(x.rank)}</span><div><b>${e(x.s.nama)}</b><small>Jumlah ${String(Math.round(x.j * 10) / 10).replace(".", ",")}${x.n < x.t ? ` · <span class="kuning">${x.n}/${x.t} mapel</span>` : ""}</small></div><em>${f(x.rata)}</em></div>`).join("") || `<div class="ju-k-kosong">Belum ada nilai</div>`}</div>`; }).join("");
  openModal(`<div class="prk ju">
    <div class="prk-hero"><i class="prk-kilau a"></i><i class="prk-kilau b"></i>
      <div class="prk-h-teks"><span class="prk-pil">🏅 Juara Semua Kelas</span><h2>Juara Kelas & Juara Umum</h2><p>Semester ${e(J.semester)} ${e(J.tahun)}</p></div>
      <div class="prk-ringkas"><div><b>${J.hasil.length}</b><small>Kelas</small></div><div><b>${Object.keys(umum).length}</b><small>Paket</small></div></div></div>
    <div class="prk-badan">
      <div class="prk-seg"><button class="${jenis === "pkbm" ? "on" : ""}" onclick="_JU.jenis='pkbm';_juTampil()">📘 Rapor PKBM</button><button class="${jenis === "din" ? "on" : ""}" onclick="_JU.jenis='din';_juTampil()">📗 Rapor Diniyyah</button></div>
      <div class="prk-info-pita">Juara kelas: urutan jumlah nilai di kelasnya (sama dengan Peringkat Kelas). Juara umum: urutan <b>rata-rata</b> semua santri satu paket, karena jumlah mapel tiap kelas bisa berbeda. Nilai sama = peringkat sama.</div>
      ${kurangTotal || kosongTotal ? `<div class="prk-peringatan">⚠️ ${kurangTotal ? `${kurangTotal} santri nilainya belum lengkap (tanda kuning)` : ""}${kurangTotal && kosongTotal ? " · " : ""}${kosongTotal ? `${kosongTotal} santri belum ada nilai` : ""} — lengkapi dulu sebelum mengumumkan juara.</div>` : ""}
      <div class="ju-judul">Juara Umum</div><div class="ju-umum-grid">${kartuUmum}</div>
      <div class="ju-judul">Juara Kelas</div><div class="ju-kelas-grid">${kartuKelas}</div>
      <div class="prk-bawah"><button class="btn btn-outline" onclick="_juSalin()">📋 Salin Teks</button><button class="btn btn-outline" onclick="_juCetak()">🖨️ Cetak</button><button class="btn btn-accent" onclick="closeModal()">Selesai</button></div>
    </div></div>`, { lebar: true });
}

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
    if (!top.length) baris.push("Belum ada nilai");
    top.forEach((x) => baris.push(`${x.rank}. ${x.s.nama} - rata-rata ${f(x.rata)} (jumlah ${String(Math.round(x.j * 10) / 10).replace(".", ",")})`));
  });
  const teks = typeof waAmanKomputer === "function" ? waAmanKomputer(baris.join("\n")) : baris.join("\n");
  navigator.clipboard.writeText(teks).then(() => toast("Tersalin, tinggal tempel", "ok"), () => toast("Gagal menyalin", "err"));
}

// Cetak A4: kop lembaga, juara umum per paket, lalu tabel juara kelas
function _juCetak() {
  const J = _JU, jenis = J.jenis, umum = _juUmum(jenis), f = _prkF, E = escapeHtml;
  const logo = new URL("assets/logo-pkbm-default.png", location.href).href;
  const lembaga = J.ruang === "Pa" ? "RUMAH TAHFIZH AL UMM PUTRA BARABAI" : "PKBM AL UMM BARABAI";
  const tabel = (kepala, isi) => `<table><thead><tr>${kepala.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${isi}</tbody></table>`;
  const umumHtml = Object.keys(umum).sort().map((p) => `<section><h3>Juara Umum ${E(p)}${_juSetara[p] ? ` <span>(${E(_juSetara[p])})</span>` : ""}</h3>
    ${tabel(["Juara", "Nama Santri", "Kelas", "Rata-rata"], umum[p].filter((x) => x.rankU <= 3).map((x) => `<tr class="r${x.rankU}"><td class="c"><b>${x.rankU}</b></td><td>${E(x.s.nama)}${x.n < x.t ? ` <i>(${x.n}/${x.t} mapel)</i>` : ""}</td><td class="c">${E(_prkKelas(x.k))}</td><td class="c">${f(x.rataU)}</td></tr>`).join("") || `<tr><td colspan="4" class="c">Belum ada nilai</td></tr>`)}</section>`).join("");
  const kelasHtml = tabel(["Kelas", "Juara", "Nama Santri", "Jumlah", "Rata-rata"], J.hasil.map((h) => {
    const top = h[jenis].filter((x) => x.rank && x.rank <= 3);
    if (!top.length) return `<tr><td class="c"><b>${E(_prkKelas(h.kelas))}</b></td><td colspan="4" class="c">Belum ada nilai</td></tr>`;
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
<p class="ket">Juara kelas diurutkan dari jumlah nilai di kelasnya. Juara umum diurutkan dari rata-rata nilai seluruh santri satu paket. Nilai sama mendapat peringkat sama. Tulisan miring = nilai mapel belum lengkap.</p></div></body></html>`;
  const w = window.open("", "_blank"); if (!w) { toast("Jendela baru diblokir browser — izinkan pop-up", "err"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

// Tombol "Semua Kelas" di jendela Peringkat Kelas (hanya bila pengguna boleh melihat lebih dari satu kelas)
(function () {
  const asli = bukaPeringkatKelas;
  bukaPeringkatKelas = async function (prefix) { window._juPrefix = prefix; return asli.apply(this, arguments); };
  const tampil = _prkTampil;
  _prkTampil = function () {
    const r = tampil.apply(this, arguments);
    const p = window._juPrefix || "rw", n = [...(qs(p + "-kelas")?.options || [])].filter((o) => o.value).length, bawah = document.querySelector(".prk:not(.ju) .prk-bawah");
    if (bawah && n > 1 && !bawah.querySelector(".ju-btn")) { const b = document.createElement("button"); b.className = "btn btn-outline ju-btn"; b.textContent = "🏅 Juara Semua Kelas"; b.onclick = () => bukaJuaraSemuaKelas(p); bawah.prepend(b); }
    return r;
  };
  const css = `
#modal-panel:has(.ju) .prk-bawah{flex-wrap:wrap}
.ju-judul{font-weight:900;font-size:13px;color:#1E1B4B;margin:16px 2px 8px;text-transform:uppercase;letter-spacing:.6px}
.ju-umum-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.ju-umum{background:#fff;border-radius:16px;padding:12px;box-shadow:0 10px 24px -18px rgba(15,23,42,.6);border:1px solid #FDE68A}
.ju-umum-kepala{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:8px}.ju-umum-kepala b{font-size:14px;color:#B45309}.ju-umum-kepala small{font-size:11px;color:#64748B}
.ju-u-baris,.ju-k-baris{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:12px}.ju-u-baris+.ju-u-baris,.ju-k-baris+.ju-k-baris{margin-top:4px}
.ju-u-baris.r1,.ju-k-baris.r1{background:linear-gradient(90deg,#FEF3C7,#fff)}.ju-u-baris.r2,.ju-k-baris.r2{background:linear-gradient(90deg,#F1F5F9,#fff)}.ju-u-baris.r3,.ju-k-baris.r3{background:linear-gradient(90deg,#FFEDD5,#fff)}
.ju-m{font-size:20px;width:26px;text-align:center;flex-shrink:0}.ju-u-baris div,.ju-k-baris div{flex:1;min-width:0}.ju-u-baris b,.ju-k-baris b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ju-u-baris small,.ju-k-baris small{font-size:11px;color:#64748B}.ju .kuning{background:#FEF9C3;color:#854D0E;border-radius:6px;padding:0 5px}
.ju-u-baris em,.ju-k-baris em{font-style:normal;font-weight:900;font-size:16px;color:#1E1B4B;text-align:right;flex-shrink:0}.ju-u-baris em small{display:block;font-size:9px;font-weight:600;color:#94A3B8;text-transform:uppercase}
.ju-kelas-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.ju-kelas{background:#fff;border-radius:16px;padding:10px 12px;border:1px solid rgba(15,23,42,.07);box-shadow:0 8px 20px -18px rgba(15,23,42,.6)}
.ju-k-kepala{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}.ju-k-kepala b{font-size:14px;color:#4338CA}.ju-k-kepala small{font-size:11px;color:#64748B}
.ju-k-kosong{font-size:12px;color:#94A3B8;padding:8px}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
