// ============================================================
//  KERTAS KERJA & DRAFT RKAS GABUNGAN (Ruang Pengelola)
//  • Kertas Kerja gabungan: tab bulan seperti ARKAS (Setahun + Januari–Desember; bulan kosong tetap bisa dibuka),
//    dua tampilan: "Gabungan untuk ARKAS" (uraian yang sama dari beberapa jenjang dijumlahkan menjadi satu baris)
//    dan "Rincian per Ruang". Baris Total di bawah tabel berwarna hijau.
//  • Pemeriksaan beda harga: rekening & uraian sama, tetapi harga satuannya berbeda antarjenjang → pesan.
//  • Draft RKAS gabungan: pilihan "Gabungan 3 Jenjang" di Draft RKAS ruang Pengelola (baca saja).
// ============================================================
const _gbNorm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const _gbRuangUrut = ["A", "Pa", "Pi", "Pg"];

// Baris total (tfoot): kolomTotal = nomor kolom tempat angka total, sisa = kolom kosong sesudahnya
function _bspKakiTotal(kolomTotal, nilai, label, sisa) {
  return `<tfoot><tr class="bsp-baris-total"><td colspan="${kolomTotal - 1}">${_bspE(label || "Total")}</td><td class="bsp-total-hijau">${bspRp(nilai)}</td>${sisa ? `<td colspan="${sisa}"></td>` : ""}</tr></tfoot>`;
}

// Pecah baris Kertas Kerja menjadi satuan (baris × bulan) dengan harga efektif bulan itu
function _gbSatuan(rows, bulan) {
  const out = [];
  rows.forEach((b) => Object.entries(b.bulan || {}).forEach(([m, x]) => {
    m = Number(m); if (bulan && m !== bulan) return;
    const harga = Number(x.harga ?? b.harga) || 0, jml = Number(x.jml) || 0, total = bspTotalBulan(b, m);
    out.push({ b, m, harga, jml, sat: x.sat || "", total });
  }));
  return out;
}
const _gbKunciRek = (b) => (b.kodeRek || "").trim() || "nama:" + _gbNorm(b.rek);

// Gabungkan: kegiatan + rekening + uraian + satuan + harga sama → satu baris, volume dijumlahkan
function bspGabungBaris(rows, bulan) {
  const peta = new Map();
  _gbSatuan(rows, bulan).forEach((u) => {
    const b = u.b, k = [b.kode, _gbKunciRek(b), _gbNorm(b.uraian), _gbNorm(u.sat), u.harga].join("|");
    let g = peta.get(k);
    if (!g) { g = { kode: b.kode, kegiatan: b.kegiatan, rek: b.rek, kodeRek: b.kodeRek || "", jenis: b.jenis, uraian: b.uraian, sat: u.sat, harga: u.harga, jml: 0, total: 0, ruang: {}, bulan: new Set(), otomatis: !!b.otomatis }; peta.set(k, g); }
    g.jml += u.jml; g.total += u.total; g.bulan.add(u.m);
    g.ruang[b.ruang] = (g.ruang[b.ruang] || 0) + (b.otomatis ? 1 : u.jml);
    if (!g.kodeRek && b.kodeRek) g.kodeRek = b.kodeRek;
  });
  return [...peta.values()].sort((a, b) => a.kode.localeCompare(b.kode) || a.rek.localeCompare(b.rek) || a.uraian.localeCompare(b.uraian));
}

// Rekening & uraian sama, harga satuan berbeda antarjenjang
function bspCekBedaHarga(rows, bulan) {
  const peta = new Map();
  _gbSatuan(rows, bulan).forEach((u) => {
    const b = u.b; if (b.otomatis || !_gbNorm(b.uraian)) return;
    const k = _gbKunciRek(b) + "|" + _gbNorm(b.uraian);
    let g = peta.get(k);
    if (!g) { g = { kodeRek: b.kodeRek || "", rek: b.rek, uraian: b.uraian, harga: new Map() }; peta.set(k, g); }
    if (!g.kodeRek && b.kodeRek) g.kodeRek = b.kodeRek;
    if (!g.harga.has(b.ruang)) g.harga.set(b.ruang, new Set());
    g.harga.get(b.ruang).add(u.harga);
  });
  return [...peta.values()].filter((g) => g.harga.size > 1 && new Set([...g.harga.values()].flatMap((x) => [...x])).size > 1)
    .map((g) => ({ ...g, rincian: _gbRuangUrut.filter((r) => g.harga.has(r)).map((r) => ({ ruang: r, harga: [...g.harga.get(r)].sort((a, b) => a - b) })) }));
}
function _bspHtmlBedaHarga(beda) {
  if (!beda.length) return `<div class="bsp-beda ok">✓ Tidak ada beda harga: rekening dan uraian yang sama memakai harga satuan yang sama di semua jenjang.</div>`;
  return `<details class="bsp-beda" open><summary>⚠️ ${beda.length} uraian memakai harga satuan berbeda antarjenjang — samakan dulu sebelum dimasukkan ke ARKAS</summary><ul>
    ${beda.map((g) => `<li><b>${g.kodeRek ? `Rekening ${_bspE(g.kodeRek)}` : _bspE(g.rek)}</b> · "${_bspE(g.uraian)}": nomor rekeningnya sama, tetapi harganya beda — ${g.rincian.map((x) => `<span class="bsp-beda-chip">${_bspE(_bspNamaRuang(x.ruang))} ${x.harga.map((h) => bspRp(h)).join(" / ")}</span>`).join(" ")}</li>`).join("")}</ul></details>`;
}

function _bspHtmlTabelGab(semua, tampil, bend) {
  const f = BSP.f; f.lihat = f.lihat || "gabung";
  const ruangOpsi = [...BSP_RUANG, "Pg"];
  const tabBulan = `<div class="bsp-bulan">${[["0", "Setahun"], ...BSP_BULAN.map((n, i) => [String(i + 1), n])].map(([m, n]) => {
    const ada = m === "0" ? semua.length : semua.some((b) => (b.bulan || {})[m]);
    return `<button class="${Number(m) === (f.bulan || 0) ? "aktif" : ""} ${ada && m !== "0" ? "ada" : ""}" onclick="BSP.f.bulan=${m};_bspGambarGab()">${n}</button>`; }).join("")}</div>`;
  const saring = `<div class="bsp-saring">
    <div class="bsp-lihat">${[["gabung", "Gabungan untuk ARKAS"], ["ruang", "Rincian per Ruang"]].map(([k, n]) => `<button class="${f.lihat === k ? "aktif" : ""}" onclick="BSP.f.lihat='${k}';_bspGambarGab()">${n}</button>`).join("")}</div>
    ${f.lihat === "ruang" ? `<select onchange="BSP.f.ruang=this.value;_bspGambarGab()"><option value="">Semua Ruang</option>${ruangOpsi.map((r) => `<option value="${r}" ${f.ruang === r ? "selected" : ""}>${_bspE(_bspNamaRuang(r))}</option>`).join("")}</select>` : ""}</div>`;
  const namaBln = f.bulan ? BSP_BULAN[f.bulan - 1] : `Setahun ${BSP.th}`;
  let tabel;
  if (f.lihat === "gabung") {
    const g = bspGabungBaris(semua, f.bulan), tot = g.reduce((a, x) => a + x.total, 0);
    tabel = `${_bspHtmlBedaHarga(bspCekBedaHarga(semua, f.bulan))}
    <div class="bsp-ket">Uraian yang sama (kegiatan, rekening, uraian, satuan, dan harga sama) dari beberapa jenjang dijumlahkan menjadi satu baris — siap diketik ke ARKAS. ${g.length} baris · ${namaBln}.</div>
    <div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>No</th><th>Program Kegiatan</th><th>Kegiatan</th><th>Rekening Belanja</th><th>Kode Rekening</th><th>Uraian</th><th>Jumlah</th><th>Satuan</th><th>Harga Satuan</th><th>Total</th><th>Asal Jenjang</th></tr></thead><tbody>
      ${g.map((x, i) => { const p = bspProgram(x.kode); return `<tr class="${x.otomatis ? "otomatis" : ""}"><td>${i + 1}</td><td class="bsp-prog" style="--pw:${p[1]}">${_bspE(p[0])}</td><td><small>${_bspE(x.kode)}</small> ${_bspE(x.kegiatan)}</td>
        <td><i class="bsp-jenis" style="--jw:${(BSP_JENIS[x.jenis] || BSP_JENIS.barang)[1]}"></i>${_bspE(x.rek)}</td><td>${x.kodeRek ? `<code class="bsp-rek-kode">${_bspE(x.kodeRek)}</code>` : `<code class="bsp-rek-kode kosong">Belum Ada</code>`}</td>
        <td class="bsp-uraian" title="${_bspE(x.uraian)}">${_bspE(x.uraian)}${!f.bulan ? `<small>${[...x.bulan].sort((a, b) => a - b).map((m) => BSP_BULAN[m - 1].slice(0, 3)).join(", ")}</small>` : ""}</td>
        <td>${x.otomatis ? "—" : x.jml}</td><td>${x.otomatis ? "—" : _bspE(x.sat)}</td><td>${x.otomatis ? "—" : bspRp(x.harga)}</td><td><b>${bspRp(x.total)}</b></td>
        <td>${_gbRuangUrut.filter((r) => x.ruang[r]).map((r) => `<span class="bsp-asal" title="${_bspE(_bspNamaRuang(r))}">${_bspE(_bspNamaRuang(r))}${x.otomatis ? "" : " " + x.ruang[r]}</span>`).join("")}</td></tr>`; }).join("") || `<tr><td colspan="11" class="bsp-kosong">${f.bulan ? `Tidak ada kegiatan di bulan ${namaBln}.` : "Belum ada usulan dari ruang."}</td></tr>`}
    </tbody>${_bspKakiTotal(10, tot, `Total ${namaBln}`, 1)}</table></div>`;
  } else {
    const tot = tampil.reduce((a, b) => a + (f.bulan ? bspTotalBulan(b, f.bulan) : bspTotalBaris(b)), 0);
    tabel = `<div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>No</th><th>Ruang</th><th>Program Kegiatan</th><th>Kegiatan</th><th>Rekening Belanja</th><th>Kode Rekening</th><th>Uraian</th><th>Volume</th><th>Harga Satuan</th><th>Total</th></tr></thead><tbody>
      ${tampil.map((b, i) => { const p = bspProgram(b.kode), bl = f.bulan ? [f.bulan] : Object.keys(b.bulan || {}).map(Number), vol = bl.reduce((s, m) => s + ((b.bulan || {})[m] ? Number(b.bulan[m].jml) || 0 : 0), 0), t = bl.reduce((s, m) => s + bspTotalBulan(b, m), 0);
        return `<tr><td>${i + 1}</td><td>${_bspE(_bspNamaRuang(b.ruang))}</td><td class="bsp-prog" style="--pw:${p[1]}">${_bspE(p[0])}</td><td><small>${_bspE(b.kode)}</small> ${_bspE(b.kegiatan)}</td><td><i class="bsp-jenis" style="--jw:${(BSP_JENIS[b.jenis] || BSP_JENIS.barang)[1]}"></i>${_bspE(b.rek)}</td>
          <td>${bend ? `<input class="bsp-kode-rek" value="${_bspE(b.kodeRek)}" placeholder="5.1.02.…" onchange="bspSimpanKodeRek('${b.ruang}','${b.id}',this.value)">` : _bspE(b.kodeRek || "—")}</td>
          <td class="bsp-uraian" title="${_bspE(b.uraian)}">${_bspE(b.uraian)}<small>${bl.map((m) => BSP_BULAN[m - 1].slice(0, 3)).join(", ")}</small></td><td>${vol} ${_bspE(Object.values(b.bulan || {})[0]?.sat || "")}</td><td>${bspRp(b.harga)}</td><td><b>${bspRp(t)}</b></td></tr>`; }).join("") || `<tr><td colspan="10" class="bsp-kosong">${f.bulan ? `Tidak ada kegiatan di bulan ${namaBln}.` : "Belum ada usulan dari ruang."}</td></tr>`}
    </tbody>${_bspKakiTotal(10, tot, `Total ${namaBln}`, 0)}</table></div>`;
  }
  return tabBulan + saring + tabel;
}

// Unduh Excel gabungan: lembar 1 = gabungan per bulan (urutan ARKAS), lembar 2 = rincian per ruang, lembar 3 = beda harga
function bspUnduhGab() {
  const semua = _bspBarisGab();
  if (!semua.length) { toast("Belum ada usulan", "info"); return; }
  const gab = [];
  for (let m = 1; m <= 12; m++) bspGabungBaris(semua, m).forEach((x) => gab.push({
    Bulan: BSP_BULAN[m - 1], "Program Kegiatan": bspProgram(x.kode)[0], "Kode Kegiatan": x.kode, Kegiatan: x.kegiatan, "Jenis Belanja": (BSP_JENIS[x.jenis] || BSP_JENIS.barang)[0],
    "Kode Rekening": x.kodeRek || "", "Rekening Belanja": x.rek, Uraian: x.uraian, Jumlah: x.otomatis ? 1 : x.jml, Satuan: x.sat, "Harga Satuan": x.otomatis ? x.total : x.harga, Total: x.total,
    "Asal Jenjang": _gbRuangUrut.filter((r) => x.ruang[r]).map((r) => _bspNamaRuang(r) + (x.otomatis ? "" : " " + x.ruang[r])).join(", "),
  }));
  const rinci = [];
  semua.slice().sort((a, b) => a.kode.localeCompare(b.kode)).forEach((b) => Object.entries(b.bulan || {}).forEach(([m, x]) => rinci.push({
    Bulan: BSP_BULAN[m - 1], Ruang: _bspNamaRuang(b.ruang), "Kode Kegiatan": b.kode, Kegiatan: b.kegiatan, "Kode Rekening": b.kodeRek || "", "Rekening Belanja": b.rek, Uraian: b.uraian,
    Jumlah: x.jml, Satuan: x.sat, "Harga Satuan": x.harga ?? b.harga, Total: bspTotalBulan(b, Number(m)), Penyusun: b.oleh || "",
  })));
  rinci.sort((a, b) => BSP_BULAN.indexOf(a.Bulan) - BSP_BULAN.indexOf(b.Bulan));
  const beda = bspCekBedaHarga(semua, 0).map((g) => ({ "Kode Rekening": g.kodeRek, "Rekening Belanja": g.rek, Uraian: g.uraian, ...Object.fromEntries(g.rincian.map((x) => [_bspNamaRuang(x.ruang), x.harga.join(" / ")])) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(gab), "Gabungan ARKAS " + BSP.th);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rinci), "Rincian per Ruang");
  if (beda.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(beda), "Beda Harga");
  XLSX.writeFile(wb, `Kertas Kerja Gabungan BOP Kesetaraan ${BSP.th} - PKBM Al-Umm.xlsx`);
  if (beda.length) toast(`Diunduh. Perhatian: ${beda.length} uraian harganya beda antarjenjang (lihat lembar "Beda Harga").`, "warn");
}

// ============================================================
//  DRAFT RKAS GABUNGAN (baca saja, di ruang Pengelola)
// ============================================================
async function rkBukaGabungan(th) {
  RK.th = th || RK.th || (typeof _bspTahunAwal === "function" ? _bspTahunAwal() : new Date().getFullYear());
  RK.ruang = "gab"; RK.baca = true;
  const sec = _rgBukaHal("bsp-rkas", "Draft RKAS", `<div class="card"><div class="rg-memuat">Memuat Draft RKAS ketiga jenjang…</div></div>`);
  try {
    const r = await supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", _rkKunci(RK.th)).in("ruang_id", ["A", "Pa", "Pi"]);
    if (r.error) throw r.error;
    RK.gab = Object.fromEntries(["A", "Pa", "Pi"].map((x) => [x, (r.data || []).find((d) => d.ruang_id === x)?.nilai || {}]));
    if (typeof _bspMuatUmum === "function") await _bspMuatUmum(RK.th).catch(() => {});
  } catch (e) { sec.innerHTML = `<div class="card">Gagal memuat: ${_rkE(e.message)}</div>`; return; }
  RK.gabBulan = RK.gabBulan || 0;
  _rkGambarGabungan();
}
// item Draft satu jenjang (memakai fungsi Draft biasa dengan data jenjang itu)
function _rkItemJenjang(r) {
  const simpan = { data: RK.data, ruang: RK.ruang };
  RK.data = { kel: {}, item: {}, ...(RK.gab[r] || {}) }; RK.ruang = r;
  try {
    const kel = Object.fromEntries(_rkKel().map((k) => [k.id, k.nama]));
    return _rkItem().filter((x) => !x.coret).map((x) => ({ ...x, ruang: r, kelNama: kel[x.kel] || (x.otomatis ? "Honor Pengelola PKBM" : ""), jumlah: rkJumlah(x), perBulan: rkBulan(x) }));
  } finally { RK.data = simpan.data; RK.ruang = simpan.ruang; }
}
function _rkGambarGabungan() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "bsp-rkas" || RK.ruang !== "gab") return;
  const th = RK.th, m = RK.gabBulan || 0, semua = ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r));
  const nilai = (x) => (m ? Number(x.perBulan[m]) || 0 : x.jumlah);
  // gabung: kelompok + uraian + satuan + harga sama
  const peta = new Map();
  semua.forEach((x) => {
    const v = nilai(x); if (!v) return;
    const k = [_gbNorm(x.kelNama), _gbNorm(x.uraian), _gbNorm(x.sat), Number(x.harga) || 0].join("|");
    let g = peta.get(k);
    if (!g) { g = { kel: x.kelNama, uraian: x.uraian, sat: x.sat || "", harga: Number(x.harga) || 0, vol: 0, jumlah: 0, ruang: {}, otomatis: !!x.otomatis }; peta.set(k, g); }
    g.vol += (Number(x.vol) || 0) * (x.otomatis ? 1 : rkKali(x)); g.jumlah += v; g.ruang[x.ruang] = (g.ruang[x.ruang] || 0) + v;
  });
  const baris = [...peta.values()].sort((a, b) => a.kel.localeCompare(b.kel) || a.uraian.localeCompare(b.uraian));
  // beda harga: uraian sama (di kelompok mana pun) dengan harga berbeda antarjenjang
  const bh = new Map();
  semua.forEach((x) => { if (x.otomatis || !_gbNorm(x.uraian)) return; const k = _gbNorm(x.uraian); if (!bh.has(k)) bh.set(k, { uraian: x.uraian, h: new Map() }); const g = bh.get(k); if (!g.h.has(x.ruang)) g.h.set(x.ruang, new Set()); g.h.get(x.ruang).add(Number(x.harga) || 0); });
  const beda = [...bh.values()].filter((g) => g.h.size > 1 && new Set([...g.h.values()].flatMap((s) => [...s])).size > 1);
  const perRuang = Object.fromEntries(["A", "Pa", "Pi"].map((r) => [r, semua.filter((x) => x.ruang === r).reduce((a, x) => a + nilai(x), 0)]));
  const total = baris.reduce((a, x) => a + x.jumlah, 0), nm = (r) => _rkE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const pagu = (BSP.umum && BSP.umum.pagu) || {}, paguTot = Number(pagu.total) || ["A", "Pa", "Pi"].reduce((a, r) => a + (Number(pagu[r]) || 0), 0);
  sec.innerHTML = `<div class="rkx">
    <div class="rkx-hero"><div class="rkx-hero-teks"><span class="rkx-hero-label">BOSP Kesetaraan · Ruang Pengelola</span><h3>Draft RKAS ${th} — Gabungan 3 Jenjang</h3>
      <p>Rincian kebutuhan Paket A, Putra, dan Putri dijumlahkan. Uraian yang sama dengan harga yang sama menjadi satu baris.</p>
      <div class="rkx-hero-chip"><span>Tahun <select onchange="rkBukaGabungan(+this.value)">${[th - 1, th, th + 1].map((y) => `<option ${y === th ? "selected" : ""}>${y}</option>`).join("")}</select></span>
        <span>Jenjang <select onchange="this.value==='gab'?rkBukaGabungan(RK.th):rkBuka(RK.th,this.value)"><option value="gab" selected>Gabungan 3 Jenjang</option>${["A", "Pa", "Pi"].map((r) => `<option value="${r}">${nm(r)}</option>`).join("")}</select></span></div></div></div>
    <div class="rkx-ringkas">${["A", "Pa", "Pi"].map((r) => `<div class="rkx-kartu"><span>${nm(r)}</span><b>Rp ${_rkRp(perRuang[r])}</b><small>${pagu[r] ? "pagu Rp " + _rkRp(pagu[r]) : ""}</small></div>`).join("")}
      <div class="rkx-kartu plus"><span>Total Gabungan</span><b>Rp ${_rkRp(total)}</b><small>${paguTot && !m ? "pagu PKBM Rp " + _rkRp(paguTot) : ""}</small></div></div>
    <div class="bsp-bulan">${["Setahun", ...RK_BLN_PANJANG].map((n, i) => `<button class="${i === m ? "aktif" : ""}" onclick="RK.gabBulan=${i};_rkGambarGabungan()">${n}</button>`).join("")}</div>
    ${beda.length ? `<details class="bsp-beda" open><summary>⚠️ ${beda.length} uraian sama tetapi harga satuannya beda antarjenjang — samakan dulu sebelum disusun di ARKAS</summary><ul>${beda.map((g) => `<li>"${_rkE(g.uraian)}": ${["A", "Pa", "Pi"].filter((r) => g.h.has(r)).map((r) => `<span class="bsp-beda-chip">${nm(r)} ${[...g.h.get(r)].map((h) => "Rp " + _rkRp(h)).join(" / ")}</span>`).join(" ")}</li>`).join("")}</ul></details>` : `<div class="bsp-beda ok">✓ Uraian yang sama memakai harga yang sama di semua jenjang.</div>`}
    <div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>No</th><th>Kelompok</th><th>Uraian</th><th>Volume</th><th>Satuan</th><th>Harga Satuan</th>${["A", "Pa", "Pi"].map((r) => `<th>${nm(r)}</th>`).join("")}<th>Jumlah</th></tr></thead><tbody>
      ${baris.map((x, i) => `<tr class="${x.otomatis ? "otomatis" : ""}"><td>${i + 1}</td><td>${_rkE(x.kel)}</td><td class="bsp-uraian">${_rkE(x.uraian)}</td><td>${x.otomatis ? "—" : _rkTampil(Math.round(x.vol * 100) / 100)}</td><td>${x.otomatis ? "—" : _rkE(x.sat)}</td><td>${x.otomatis ? "—" : "Rp " + _rkRp(x.harga)}</td>
        ${["A", "Pa", "Pi"].map((r) => `<td>${x.ruang[r] ? "Rp " + _rkRp(x.ruang[r]) : "—"}</td>`).join("")}<td><b>Rp ${_rkRp(x.jumlah)}</b></td></tr>`).join("") || `<tr><td colspan="10" class="bsp-kosong">${m ? `Tidak ada belanja di bulan ${RK_BLN_PANJANG[m - 1]}.` : "Belum ada Draft RKAS dari jenjang."}</td></tr>`}
    </tbody><tfoot><tr class="bsp-baris-total"><td colspan="6">Total ${m ? RK_BLN_PANJANG[m - 1] : "Setahun"}</td>${["A", "Pa", "Pi"].map((r) => `<td>Rp ${_rkRp(perRuang[r])}</td>`).join("")}<td class="bsp-total-hijau">Rp ${_rkRp(total)}</td></tr></tfoot></table></div>
  </div>`;
}
