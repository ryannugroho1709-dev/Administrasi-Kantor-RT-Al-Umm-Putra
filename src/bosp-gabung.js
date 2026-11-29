// ============================================================
//  KERTAS KERJA & DRAFT RKAS GABUNGAN (Ruang Pengelola)
//  • Kertas Kerja gabungan: tab bulan seperti ARKAS (Setahun + Januari–Desember; bulan kosong tetap bisa dibuka),
//    dua tampilan: "Gabungan untuk ARKAS" dan "Rincian per Ruang". Baris Total di bawah tabel berwarna hijau.
//  • Aturan beda harga antarjenjang — mengikuti cara Arsip ARKAS 2026:
//     - TAGIHAN (listrik, internet/WiFi, air, telepon): beda wajar (tagihan tiap gedung) → DIJUMLAH jadi satu baris
//       "1 bulan × total tagihan", tanpa peringatan.
//     - BUKU: boleh beda harga → tetap baris terpisah per harga, tanpa peringatan.
//     - KONSUMSI (snack / makan): HARUS sama → peringatan + patokan harga dari Arsip ARKAS tahun lalu
//       (2026: snack Rp 15.000, makan Rp 40.000 per kotak di semua kegiatan).
//     - BARANG lain bernama sama, harga beda → catatan ringan (cek spesifikasi; bila beda, tulis di uraian).
//  • Draft RKAS gabungan: pilihan "Gabungan 3 Jenjang" di Draft RKAS ruang Pengelola (baca saja).
// ============================================================
const _gbNorm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const _gbRuangUrut = ["A", "Pa", "Pi", "Pg"];
const _GB_TAGIHAN = [["listrik", /\b(listrik|pln|token listrik)\b/], ["internet", /\b(wifi|wi fi|internet|indihome|broadband)\b/], ["air", /^air$|\b(pdam|tagihan air|langganan air|rekening air|air bersih|air pdam|bayar air)\b/], ["telepon", /^(telepon|telpon)$|\b(tagihan|langganan|abonemen|pulsa) (telepon|telpon)\b/]];
const _GB_LABEL = { listrik: "Tagihan Listrik", internet: "Tagihan Internet / WiFi", air: "Tagihan Air", telepon: "Tagihan Telepon", snack: "Snack / Kudapan", makan: "Makan / Nasi Kotak" };
const _GB_BUKAN_TAGIHAN = /\b(router|kabel|stop kontak|lampu|instalasi|pasang|alat|modem|antena|perbaikan|servis|service|tambah daya)\b/;
// Jenis uraian → aturan beda harga
function gbJenis(uraian) {
  const u = _gbNorm(uraian);
  if (!_GB_BUKAN_TAGIHAN.test(u)) for (const [k, re] of _GB_TAGIHAN) if (re.test(u)) return { jenis: "tagihan", sub: k };
  if (/\bbuku\b/.test(u) && !/\b(tulis|agenda|induk|kas|besar|tamu)\b/.test(u)) return { jenis: "buku" };
  if (/\b(snack|kudapan|kue|roti|camilan)\b/.test(u)) return { jenis: "konsumsi", sub: "snack" };
  if (/\b(nasi|makan|catering|katering|konsumsi)\b/.test(u)) return { jenis: "konsumsi", sub: "makan" };
  return { jenis: "barang" };
}

// Patokan harga konsumsi dari Arsip ARKAS (tahun sebelum tahun anggaran; bila tidak ada, arsip terbaru)
const GB = { arsip: null, arsipTh: null, untuk: null };
async function gbMuatArsip(th) {
  if (GB.untuk === th) return;
  GB.untuk = th; GB.arsip = null; GB.arsipTh = null;
  try {
    const r = await supaSemua.from("kuliah_pengaturan").select("kunci,nilai").eq("ruang_id", "*").like("kunci", "bosp:arkas:%");
    if (r.error) return;
    const ada = (r.data || []).map((x) => ({ th: Number(x.kunci.split(":")[2]), d: x.nilai || {} })).filter((x) => x.th).sort((a, b) => b.th - a.th);
    const pilih = ada.find((x) => x.th < th) || ada[0]; if (!pilih) return;
    const rows = [];
    ["Murni", "Pergeseran", "Perubahan"].forEach((v) => Object.values(pilih.d[v] || {}).forEach((b) => (b.rows || []).forEach((row) => rows.push(row))));
    GB.arsip = rows; GB.arsipTh = pilih.th;
  } catch (e) { console.warn("Arsip ARKAS:", e); }
}
// harga konsumsi yang paling sering dipakai di arsip untuk sub (snack/makan)
function gbHargaArsip(sub) {
  if (!GB.arsip) return null;
  const n = new Map();
  GB.arsip.forEach((row) => { const j = gbJenis(row[2]); if (j.jenis === "konsumsi" && j.sub === sub && Number(row[5])) n.set(Number(row[5]), (n.get(Number(row[5])) || 0) + 1); });
  const urut = [...n.entries()].sort((a, b) => b[1] - a[1]);
  return urut.length ? { harga: urut[0][0], th: GB.arsipTh, sat: "kotak" } : null;
}

// Baris total (tfoot): kolomTotal = nomor kolom tempat angka total, sisa = kolom kosong sesudahnya
function _bspKakiTotal(kolomTotal, nilai, label, sisa) {
  return `<tfoot><tr class="bsp-baris-total"><td colspan="${kolomTotal - 1}">${_bspE(label || "Total")}</td><td class="bsp-total-hijau">${bspRp(nilai)}</td>${sisa ? `<td colspan="${sisa}"></td>` : ""}</tr></tfoot>`;
}

// Pecah baris Kertas Kerja menjadi satuan (baris × bulan) dengan harga efektif bulan itu
function _gbSatuan(rows, bulan) {
  const out = [];
  rows.forEach((b) => Object.entries(b.bulan || {}).forEach(([m, x]) => {
    m = Number(m); if (bulan && m !== bulan) return;
    out.push({ b, m, harga: Number(x.harga ?? b.harga) || 0, jml: Number(x.jml) || 0, sat: x.sat || "", total: bspTotalBulan(b, m) });
  }));
  return out;
}
const _gbKunciRek = (b) => (b.kodeRek || "").trim() || "nama:" + _gbNorm(b.rek);

// Gabungkan untuk ARKAS:
//  • tagihan: kegiatan + rekening + jenis tagihan sama → satu baris per bulan "1 Bulan × total tagihan semua jenjang"
//  • lainnya: kegiatan + rekening + uraian + satuan + harga sama → satu baris, volume dijumlahkan
function bspGabungBaris(rows, bulan) {
  const peta = new Map();
  _gbSatuan(rows, bulan).forEach((u) => {
    const b = u.b, j = b.otomatis ? { jenis: "otomatis" } : gbJenis(b.uraian), tagihan = j.jenis === "tagihan";
    const k = tagihan ? [b.kode, _gbKunciRek(b), "tagihan:" + j.sub].join("|") : [b.kode, _gbKunciRek(b), _gbNorm(b.uraian), _gbNorm(u.sat), u.harga].join("|");
    let g = peta.get(k);
    if (!g) { g = { kode: b.kode, kegiatan: b.kegiatan, rek: b.rek, kodeRek: b.kodeRek || "", jenis: b.jenis, uraian: tagihan ? _GB_LABEL[j.sub] : b.uraian, sat: tagihan ? "Bulan" : u.sat, harga: u.harga, jml: 0, total: 0, ruang: {}, ruangRp: {}, bulan: new Set(), perBulan: {}, otomatis: !!b.otomatis, tagihan, uraianAsal: new Set() }; peta.set(k, g); }
    g.jml += u.jml; g.total += u.total; g.bulan.add(u.m); g.perBulan[u.m] = (g.perBulan[u.m] || 0) + u.total;
    g.ruang[b.ruang] = (g.ruang[b.ruang] || 0) + (b.otomatis ? 1 : u.jml); g.ruangRp[b.ruang] = (g.ruangRp[b.ruang] || 0) + u.total;
    g.uraianAsal.add(b.uraian);
    if (!g.kodeRek && b.kodeRek) g.kodeRek = b.kodeRek;
  });
  const hasil = [...peta.values()];
  hasil.forEach((g) => {
    if (!g.tagihan) return;
    const nilai = Object.values(g.perBulan), n = nilai.length || 1;
    g.jml = n; g.harga = Math.round(g.total / n); g.hargaRata = nilai.some((v) => Math.round(v) !== Math.round(nilai[0]));
  });
  return hasil.sort((a, b) => a.kode.localeCompare(b.kode) || a.rek.localeCompare(b.rek) || a.uraian.localeCompare(b.uraian));
}

// Pemeriksaan beda harga. item: [{ruang, uraian, harga, ket}] → { konsumsi:[...], barang:[...] }
function gbCekBeda(item) {
  const kons = new Map(), brg = new Map();
  item.forEach((x) => {
    if (x.otomatis || !_gbNorm(x.uraian) || !x.harga) return;
    const j = gbJenis(x.uraian);
    if (j.jenis === "konsumsi") { if (!kons.has(j.sub)) kons.set(j.sub, []); kons.get(j.sub).push(x); }
    else if (j.jenis === "barang") { const k = (x.kunci || "") + "|" + _gbNorm(x.uraian); if (!brg.has(k)) brg.set(k, { uraian: x.uraian, h: new Map() }); const g = brg.get(k); if (!g.h.has(x.ruang)) g.h.set(x.ruang, new Set()); g.h.get(x.ruang).add(x.harga); }
  });
  const konsumsi = [...kons.entries()].map(([sub, xs]) => {
    const acuan = gbHargaArsip(sub), harga = new Set(xs.map((x) => x.harga));
    const lain = xs.filter((x) => (acuan ? x.harga !== acuan.harga : harga.size > 1));
    if (!lain.length) return null;
    const perRuang = new Map(); xs.forEach((x) => { const k = x.ruang + "|" + x.harga; if (!perRuang.has(k)) perRuang.set(k, { ruang: x.ruang, harga: x.harga, ket: new Set() }); if (x.ket) perRuang.get(k).ket.add(x.ket); });
    return { sub, acuan, rincian: [...perRuang.values()].sort((a, b) => _gbRuangUrut.indexOf(a.ruang) - _gbRuangUrut.indexOf(b.ruang) || a.harga - b.harga) };
  }).filter(Boolean);
  const barang = [...brg.values()].filter((g) => g.h.size > 1 && new Set([...g.h.values()].flatMap((s) => [...s])).size > 1)
    .map((g) => ({ uraian: g.uraian, rincian: _gbRuangUrut.filter((r) => g.h.has(r)).map((r) => ({ ruang: r, harga: [...g.h.get(r)].sort((a, b) => a - b) })) }));
  return { konsumsi, barang };
}
const _gbItemKK = (rows, bulan) => _gbSatuan(rows, bulan).map((u) => ({ ruang: u.b.ruang, uraian: u.b.uraian, harga: u.harga, otomatis: u.b.otomatis, kunci: _gbKunciRek(u.b), ket: (u.b.kode || "") + " " + (u.b.kegiatan || "") }));
const bspCekBedaHarga = (rows, bulan) => gbCekBeda(_gbItemKK(rows, bulan));

function gbHtmlPeringatan(cek, rp) {
  rp = rp || bspRp;
  const nm = (r) => _bspE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const kons = cek.konsumsi.length ? `<details class="bsp-beda" open><summary>⚠️ Harga konsumsi belum seragam — samakan dulu sebelum disusun di ARKAS</summary>
    <p class="bsp-beda-ket">Di Arsip ARKAS${GB.arsipTh ? " " + GB.arsipTh : ""}, konsumsi di semua kegiatan (kombel, kombel antarsatuan, asesmen) memakai satu harga yang sama.</p><ul>
    ${cek.konsumsi.map((g) => `<li><b>${_GB_LABEL[g.sub]}</b>${g.acuan ? ` — patokan Arsip ${g.acuan.th}: <span class="bsp-beda-acuan">${rp(g.acuan.harga)} per ${g.acuan.sat}</span>` : ""}<br>${g.rincian.map((x) => `<span class="bsp-beda-chip ${g.acuan && x.harga === g.acuan.harga ? "sama" : ""}" title="${_bspE([...x.ket].join(" · "))}">${nm(x.ruang)} ${rp(x.harga)}</span>`).join(" ")}</li>`).join("")}</ul></details>`
    : `<div class="bsp-beda ok">✓ Harga konsumsi (snack & makan) sudah seragam${GB.arsipTh ? ` dan sama dengan Arsip ARKAS ${GB.arsipTh}` : ""}.</div>`;
  const brg = cek.barang.length ? `<details class="bsp-beda info"><summary>ℹ️ ${cek.barang.length} barang bernama sama dengan harga berbeda — cek spesifikasinya</summary>
    <p class="bsp-beda-ket">Bila barangnya sama persis, pakai satu harga. Bila spesifikasi/model berbeda, tulis spesifikasinya di uraian supaya menjadi baris tersendiri (di Arsip 2026: "Mesin Jahit Singer" dan "Mesin Jahit Brother").</p><ul>
    ${cek.barang.map((g) => `<li>"${_bspE(g.uraian)}": ${g.rincian.map((x) => `<span class="bsp-beda-chip info">${nm(x.ruang)} ${x.harga.map((h) => rp(h)).join(" / ")}</span>`).join(" ")}</li>`).join("")}</ul></details>` : "";
  return kons + brg;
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
  if (GB.untuk !== BSP.th) gbMuatArsip(BSP.th).then(() => { if (STATE.currentPage === "pg-bosp") _bspGambarGab(); });
  let tabel;
  if (f.lihat === "gabung") {
    const g = bspGabungBaris(semua, f.bulan), tot = g.reduce((a, x) => a + x.total, 0);
    tabel = `${gbHtmlPeringatan(bspCekBedaHarga(semua, f.bulan))}
    <div class="bsp-ket">Uraian yang sama (kegiatan, rekening, uraian, satuan, harga) dari beberapa jenjang dijumlahkan menjadi satu baris. <b>Tagihan</b> (listrik, internet/WiFi, air, telepon) semua jenjang dijumlah menjadi satu baris per bulan, seperti di Arsip ARKAS 2026. ${g.length} baris · ${namaBln}.</div>
    <div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>No</th><th>Program Kegiatan</th><th>Kegiatan</th><th>Rekening Belanja</th><th>Kode Rekening</th><th>Uraian</th><th>Jumlah</th><th>Satuan</th><th>Harga Satuan</th><th>Total</th><th>Asal Jenjang</th></tr></thead><tbody>
      ${g.map((x, i) => { const p = bspProgram(x.kode); return `<tr class="${x.otomatis ? "otomatis" : ""}"><td>${i + 1}</td><td class="bsp-prog" style="--pw:${p[1]}">${_bspE(p[0])}</td><td><small>${_bspE(x.kode)}</small> ${_bspE(x.kegiatan)}</td>
        <td><i class="bsp-jenis" style="--jw:${(BSP_JENIS[x.jenis] || BSP_JENIS.barang)[1]}"></i>${_bspE(x.rek)}</td><td>${x.kodeRek ? `<code class="bsp-rek-kode">${_bspE(x.kodeRek)}</code>` : `<code class="bsp-rek-kode kosong">Belum Ada</code>`}</td>
        <td class="bsp-uraian" title="${_bspE([...x.uraianAsal].join(" · "))}">${_bspE(x.uraian)}${x.tagihan ? `<small>gabungan: ${_bspE([...x.uraianAsal].join(", "))}</small>` : ""}${!f.bulan ? `<small>${[...x.bulan].sort((a, b) => a - b).map((m) => BSP_BULAN[m - 1].slice(0, 3)).join(", ")}</small>` : ""}</td>
        <td>${x.otomatis ? "—" : x.jml}</td><td>${x.otomatis ? "—" : _bspE(x.sat)}</td><td>${x.otomatis ? "—" : bspRp(x.harga)}${x.hargaRata ? "<small>rata-rata per bulan</small>" : ""}</td><td><b>${bspRp(x.total)}</b></td>
        <td>${_gbRuangUrut.filter((r) => x.ruang[r]).map((r) => `<span class="bsp-asal">${_bspE(_bspNamaRuang(r))}${x.otomatis ? "" : x.tagihan ? " " + bspRp(x.ruangRp[r]) : " " + x.ruang[r]}</span>`).join("")}</td></tr>`; }).join("") || `<tr><td colspan="11" class="bsp-kosong">${f.bulan ? `Tidak ada kegiatan di bulan ${namaBln}.` : "Belum ada usulan dari ruang."}</td></tr>`}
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

// Unduh Excel gabungan: lembar 1 = gabungan per bulan (urutan ARKAS), lembar 2 = rincian per ruang, lembar 3 = cek harga
async function bspUnduhGab() {
  const semua = _bspBarisGab();
  if (!semua.length) { toast("Belum ada usulan", "info"); return; }
  await gbMuatArsip(BSP.th);
  const gab = [];
  for (let m = 1; m <= 12; m++) bspGabungBaris(semua, m).forEach((x) => gab.push({
    Bulan: BSP_BULAN[m - 1], "Program Kegiatan": bspProgram(x.kode)[0], "Kode Kegiatan": x.kode, Kegiatan: x.kegiatan, "Jenis Belanja": (BSP_JENIS[x.jenis] || BSP_JENIS.barang)[0],
    "Kode Rekening": x.kodeRek || "", "Rekening Belanja": x.rek, Uraian: x.uraian, Jumlah: x.otomatis ? 1 : x.jml, Satuan: x.sat, "Harga Satuan": x.otomatis ? x.total : x.harga, Total: x.total,
    "Asal Jenjang": _gbRuangUrut.filter((r) => x.ruang[r]).map((r) => _bspNamaRuang(r) + (x.otomatis ? "" : x.tagihan ? " Rp " + x.ruangRp[r].toLocaleString("id-ID") : " " + x.ruang[r])).join(", "),
  }));
  const rinci = [];
  semua.slice().sort((a, b) => a.kode.localeCompare(b.kode)).forEach((b) => Object.entries(b.bulan || {}).forEach(([m, x]) => rinci.push({
    Bulan: BSP_BULAN[m - 1], Ruang: _bspNamaRuang(b.ruang), "Kode Kegiatan": b.kode, Kegiatan: b.kegiatan, "Kode Rekening": b.kodeRek || "", "Rekening Belanja": b.rek, Uraian: b.uraian,
    Jumlah: x.jml, Satuan: x.sat, "Harga Satuan": x.harga ?? b.harga, Total: bspTotalBulan(b, Number(m)), Penyusun: b.oleh || "",
  })));
  rinci.sort((a, b) => BSP_BULAN.indexOf(a.Bulan) - BSP_BULAN.indexOf(b.Bulan));
  const cek = bspCekBedaHarga(semua, 0), lembarCek = [
    ...cek.konsumsi.flatMap((g) => g.rincian.map((x) => ({ Jenis: "Konsumsi (harus sama)", Uraian: _GB_LABEL[g.sub], Ruang: _bspNamaRuang(x.ruang), "Harga Satuan": x.harga, [`Patokan Arsip ${g.acuan?.th || ""}`.trim()]: g.acuan ? g.acuan.harga : "", Kegiatan: [...x.ket].join("; ") }))),
    ...cek.barang.flatMap((g) => g.rincian.map((x) => ({ Jenis: "Barang (cek spesifikasi)", Uraian: g.uraian, Ruang: _bspNamaRuang(x.ruang), "Harga Satuan": x.harga.join(" / ") }))),
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(gab), "Gabungan ARKAS " + BSP.th);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rinci), "Rincian per Ruang");
  if (lembarCek.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(lembarCek), "Cek Harga");
  XLSX.writeFile(wb, `Kertas Kerja Gabungan BOP Kesetaraan ${BSP.th} - PKBM Al-Umm.xlsx`);
  if (cek.konsumsi.length) toast(`Diunduh. Perhatian: harga konsumsi belum seragam (lihat lembar "Cek Harga").`, "warn");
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
    await Promise.all([typeof _bspMuatUmum === "function" ? _bspMuatUmum(RK.th).catch(() => {}) : null, gbMuatArsip(RK.th)]);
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
  // gabung: tagihan per jenis; lainnya kelompok + uraian + satuan + harga sama
  const peta = new Map();
  semua.forEach((x) => {
    const v = nilai(x); if (!v) return;
    const j = x.otomatis ? { jenis: "otomatis" } : gbJenis(x.uraian), tagihan = j.jenis === "tagihan";
    const k = tagihan ? "tagihan|" + j.sub : [_gbNorm(x.kelNama), _gbNorm(x.uraian), _gbNorm(x.sat), Number(x.harga) || 0].join("|");
    let g = peta.get(k);
    if (!g) { g = { kel: tagihan ? "Tagihan Bulanan (gabungan)" : x.kelNama, uraian: tagihan ? _GB_LABEL[j.sub] : x.uraian, sat: tagihan ? "bulan" : x.sat || "", harga: Number(x.harga) || 0, vol: 0, jumlah: 0, ruang: {}, otomatis: !!x.otomatis, tagihan, bulan: {}, asal: new Set() }; peta.set(k, g); }
    if (!tagihan) g.vol += (Number(x.vol) || 0) * (x.otomatis ? 1 : rkKali(x));
    Object.entries(x.perBulan).forEach(([bm, rp]) => { if (!m || Number(bm) === m) g.bulan[bm] = (g.bulan[bm] || 0) + Number(rp); });
    g.jumlah += v; g.ruang[x.ruang] = (g.ruang[x.ruang] || 0) + v; g.asal.add(x.uraian);
  });
  const baris = [...peta.values()];
  baris.forEach((g) => { if (!g.tagihan) return; const n = Object.keys(g.bulan).length || 1; g.vol = n; g.harga = Math.round(g.jumlah / n); });
  baris.sort((a, b) => (b.tagihan - a.tagihan) || a.kel.localeCompare(b.kel) || a.uraian.localeCompare(b.uraian));
  const cek = gbCekBeda(semua.filter((x) => !m || Number(x.perBulan[m])).map((x) => ({ ruang: x.ruang, uraian: x.uraian, harga: Number(x.harga) || 0, otomatis: x.otomatis, ket: x.kelNama })));
  const perRuang = Object.fromEntries(["A", "Pa", "Pi"].map((r) => [r, semua.filter((x) => x.ruang === r).reduce((a, x) => a + nilai(x), 0)]));
  const total = baris.reduce((a, x) => a + x.jumlah, 0), nm = (r) => _rkE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const pagu = (BSP.umum && BSP.umum.pagu) || {}, paguTot = Number(pagu.total) || ["A", "Pa", "Pi"].reduce((a, r) => a + (Number(pagu[r]) || 0), 0);
  sec.innerHTML = `<div class="rkx">
    <div class="rkx-hero"><div class="rkx-hero-teks"><span class="rkx-hero-label">BOSP Kesetaraan · Ruang Pengelola</span><h3>Draft RKAS ${th} — Gabungan 3 Jenjang</h3>
      <p>Rincian kebutuhan Paket A, Putra, dan Putri dijumlahkan. Uraian yang sama dengan harga yang sama menjadi satu baris; tagihan listrik, internet/WiFi, air, dan telepon dijumlah menjadi satu baris.</p>
      <div class="rkx-hero-chip"><span>Tahun <select onchange="rkBukaGabungan(+this.value)">${[th - 1, th, th + 1].map((y) => `<option ${y === th ? "selected" : ""}>${y}</option>`).join("")}</select></span>
        <span>Jenjang <select onchange="this.value==='gab'?rkBukaGabungan(RK.th):rkBuka(RK.th,this.value)"><option value="gab" selected>Gabungan 3 Jenjang</option>${["A", "Pa", "Pi"].map((r) => `<option value="${r}">${nm(r)}</option>`).join("")}</select></span></div></div></div>
    <div class="rkx-ringkas">${["A", "Pa", "Pi"].map((r) => `<div class="rkx-kartu"><span>${nm(r)}</span><b>Rp ${_rkRp(perRuang[r])}</b><small>${pagu[r] && !m ? "pagu Rp " + _rkRp(pagu[r]) : ""}</small></div>`).join("")}
      <div class="rkx-kartu plus"><span>Total Gabungan</span><b>Rp ${_rkRp(total)}</b><small>${paguTot && !m ? "pagu PKBM Rp " + _rkRp(paguTot) : ""}</small></div></div>
    <div class="bsp-bulan">${["Setahun", ...RK_BLN_PANJANG].map((n, i) => `<button class="${i === m ? "aktif" : ""}" onclick="RK.gabBulan=${i};_rkGambarGabungan()">${n}</button>`).join("")}</div>
    ${gbHtmlPeringatan(cek, (h) => "Rp " + _rkRp(h))}
    <div class="table-wrap bsp-tabel-wrap"><table class="bsp-tabel"><thead><tr><th>No</th><th>Kelompok</th><th>Uraian</th><th>Volume</th><th>Satuan</th><th>Harga Satuan</th>${["A", "Pa", "Pi"].map((r) => `<th>${nm(r)}</th>`).join("")}<th>Jumlah</th></tr></thead><tbody>
      ${baris.map((x, i) => `<tr class="${x.otomatis ? "otomatis" : ""}"><td>${i + 1}</td><td>${_rkE(x.kel)}</td><td class="bsp-uraian">${_rkE(x.uraian)}${x.tagihan ? `<small>gabungan: ${_rkE([...x.asal].join(", "))}</small>` : ""}</td><td>${x.otomatis ? "—" : _rkTampil(Math.round(x.vol * 100) / 100)}</td><td>${x.otomatis ? "—" : _rkE(x.sat)}</td><td>${x.otomatis ? "—" : "Rp " + _rkRp(x.harga)}${x.tagihan ? "<small>total semua jenjang per bulan</small>" : ""}</td>
        ${["A", "Pa", "Pi"].map((r) => `<td>${x.ruang[r] ? "Rp " + _rkRp(x.ruang[r]) : "—"}</td>`).join("")}<td><b>Rp ${_rkRp(x.jumlah)}</b></td></tr>`).join("") || `<tr><td colspan="10" class="bsp-kosong">${m ? `Tidak ada belanja di bulan ${RK_BLN_PANJANG[m - 1]}.` : "Belum ada Draft RKAS dari jenjang."}</td></tr>`}
    </tbody><tfoot><tr class="bsp-baris-total"><td colspan="6">Total ${m ? RK_BLN_PANJANG[m - 1] : "Setahun"}</td>${["A", "Pa", "Pi"].map((r) => `<td>Rp ${_rkRp(perRuang[r])}</td>`).join("")}<td class="bsp-total-hijau">Rp ${_rkRp(total)}</td></tr></tfoot></table></div>
  </div>`;
}
