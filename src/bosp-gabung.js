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
    // versi terakhir per bulan (Perubahan > Pergeseran > Murni) → angka belanja yang benar-benar berlaku
    GB.arsipFinal = [];
    for (let m = 1; m <= 12; m++) { const v = ["Perubahan", "Pergeseran", "Murni"].find((x) => pilih.d[x] && pilih.d[x][m]); if (v) (pilih.d[v][m].rows || []).forEach((row) => GB.arsipFinal.push(row)); }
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
  const kons = cek.konsumsi.length ? `<details class="bsp-beda" ${innerWidth > 700 ? "open" : ""}><summary>⚠️ Harga konsumsi belum seragam — samakan dulu sebelum disusun di ARKAS</summary>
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
  const R = ["A", "Pa", "Pi"], th = RK.th, m = RK.gabBulan || 0, semua = R.flatMap((r) => _rkItemJenjang(r));
  const nilai = (x) => (m ? Number(x.perBulan[m]) || 0 : x.jumlah);
  const nm = (r) => _rkE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const warna = (r) => (typeof rgRuang === "function" && rgRuang(r) && rgRuang(r).warna) || { A: "#0f766e", Pa: "#1d4ed8", Pi: "#be185d" }[r];
  const rp = (n) => (Math.round(n) ? Math.round(n).toLocaleString("id-ID") : "–");
  // kelompok (nama disamakan antarjenjang) → baris gabungan
  const kel = new Map();
  semua.forEach((x) => {
    const v = nilai(x); if (!v) return;
    const j = x.otomatis ? { jenis: "otomatis" } : gbJenis(x.uraian), tagihan = j.jenis === "tagihan";
    const kk = tagihan ? "~tagihan" : _gbNorm(x.kelNama) || "~lain";
    if (!kel.has(kk)) kel.set(kk, { nama: tagihan ? "Tagihan Bulanan (Listrik, Internet, Air)" : x.kelNama || "Lain-lain", baris: new Map(), ruang: {} });
    const K = kel.get(kk);
    const k = tagihan ? j.sub : [_gbNorm(x.uraian), _gbNorm(x.sat), Number(x.harga) || 0].join("|");
    let g = K.baris.get(k);
    if (!g) { g = { uraian: tagihan ? _GB_LABEL[j.sub] : x.uraian, sat: tagihan ? "bulan" : x.sat || "", harga: Number(x.harga) || 0, vol: 0, jumlah: 0, ruang: {}, otomatis: !!x.otomatis, tagihan, bulan: {}, asal: new Set() }; K.baris.set(k, g); }
    if (!tagihan) g.vol += (Number(x.vol) || 0) * (x.otomatis ? 1 : rkKali(x));
    Object.entries(x.perBulan).forEach(([bm, v2]) => { if (!m || Number(bm) === m) g.bulan[bm] = (g.bulan[bm] || 0) + Number(v2); });
    g.jumlah += v; g.ruang[x.ruang] = (g.ruang[x.ruang] || 0) + v; g.asal.add(x.uraian);
    K.ruang[x.ruang] = (K.ruang[x.ruang] || 0) + v;
  });
  const kelompokSemua = [...kel.entries()].map(([kunci, K]) => ({ kunci, ...K })).map((K) => {
    const b = [...K.baris.values()];
    b.forEach((g) => { if (g.tagihan) { const n = Object.keys(g.bulan).length || 1; g.vol = n; g.harga = Math.round(g.jumlah / n); } });
    b.sort((x, y) => y.jumlah - x.jumlah);
    return { ...K, baris: b, jumlah: b.reduce((a, g) => a + g.jumlah, 0) };
  }).sort((a, b) => b.jumlah - a.jumlah);
  // pencarian uraian / kelompok; lipat kelompok
  const cari = _gbNorm(RK.gabCari || ""), tutup = RK.gabTutup || (RK.gabTutup = new Set()), ringkas = !!RK.gabRingkas;
  const kelompok = kelompokSemua.map((K) => (!cari || _gbNorm(K.nama).includes(cari) ? K : { ...K, baris: K.baris.filter((g) => _gbNorm(g.uraian + " " + [...g.asal].join(" ")).includes(cari)) })).filter((K) => K.baris.length);
  RK._gabExcel = { kelompok: kelompokSemua, m };
  const perRuang = Object.fromEntries(R.map((r) => [r, semua.filter((x) => x.ruang === r).reduce((a, x) => a + nilai(x), 0)]));
  const total = R.reduce((a, r) => a + perRuang[r], 0);
  const pagu = (BSP.umum && BSP.umum.pagu) || {}, paguTot = Number(pagu.total) || R.reduce((a, r) => a + (Number(pagu[r]) || 0), 0);
  const sisa = paguTot - total, nBaris = kelompok.reduce((a, K) => a + K.baris.length, 0);
  const cek = gbCekBeda(semua.filter((x) => !m || Number(x.perBulan[m])).map((x) => ({ ruang: x.ruang, uraian: x.uraian, harga: Number(x.harga) || 0, otomatis: x.otomatis, ket: x.kelNama })));
  const perBulan = Array.from({ length: 12 }, (_, i) => semua.reduce((a, x) => a + (Number(x.perBulan[i + 1]) || 0), 0)), maksB = Math.max(1, ...perBulan);
  const pct = (v, t) => (t ? (v / t) * 100 : 0);
  sec.innerHTML = `<div class="gbx">
    <header class="gbx-kepala">
      <div><div class="gbx-label">Ruang Pengelola · BOSP Kesetaraan Reguler</div>
        <h2>Draft RKAS Gabungan <span>${th}</span></h2>
        <p>Rencana kebutuhan Paket A, Putra, dan Putri dalam satu laporan. Uraian yang sama dengan harga yang sama dijumlahkan; tagihan bulanan semua jenjang digabung.</p></div>
      <div class="gbx-pilih">
        <label>Tahun<select onchange="rkBukaGabungan(+this.value)">${[th - 1, th, th + 1].map((y) => `<option ${y === th ? "selected" : ""}>${y}</option>`).join("")}</select></label>
        <label>Jenjang<select onchange="this.value==='gab'?rkBukaGabungan(RK.th):rkBuka(RK.th,this.value)"><option value="gab" selected>Gabungan 3 Jenjang</option>${R.map((r) => `<option value="${r}">${nm(r)}</option>`).join("")}</select></label>
      </div>
    </header>
    <section class="gbx-ikhtisar">
      <div class="gbx-angka utama"><span>Total Kebutuhan ${m ? RK_BLN_PANJANG[m - 1] : "Setahun"}</span><b>Rp ${rp(total)}</b><small>${nBaris} rincian · ${kelompok.length} kelompok</small></div>
      ${m ? `<div class="gbx-angka"><span>Bagian dari Setahun</span><b>${pct(total, perBulan.reduce((a, v) => a + v, 0)).toFixed(1)}%</b><small>dari kebutuhan terjadwal</small></div>`
        : `<div class="gbx-angka"><span>Pagu PKBM</span><b>Rp ${rp(paguTot)}</b><small>${paguTot ? pct(total, paguTot).toFixed(1) + "% sudah direncanakan" : "belum diisi Bendahara"}</small></div>
      <div class="gbx-angka ${sisa < 0 ? "minus" : ""}"><span>${sisa < 0 ? "Kelebihan" : "Sisa Pagu"}</span><b>Rp ${rp(Math.abs(sisa))}</b><small>${sisa < 0 ? "kebutuhan melebihi pagu" : "belum direncanakan"}</small></div>`}
      <div class="gbx-komposisi"><span>Komposisi per Jenjang</span>
        <div class="gbx-batang">${R.map((r) => `<i style="width:${pct(perRuang[r], total)}%;background:${warna(r)}" title="${nm(r)} ${pct(perRuang[r], total).toFixed(1)}%"></i>`).join("")}</div>
        <ul>${R.map((r) => `<li><i style="background:${warna(r)}"></i>${nm(r)}<b>Rp ${rp(perRuang[r])}</b><em>${pct(perRuang[r], total).toFixed(1)}%${!m && pagu[r] ? ` · pagu ${rp(pagu[r])}` : ""}</em></li>`).join("")}</ul></div>
    </section>
    ${typeof rkHtmlKunci === "function" ? `<section class="gbx-kunci">
      <div class="gbx-kunci-judul"><span>🔐</span><div><b>Kunci Draft RKAS per Jenjang</b><small>${typeof rkBolehKunci === "function" && rkBolehKunci() ? "Kunci bila Draft sudah sama dengan ARKAS — jenjang tidak bisa mengubahnya lagi, tetapi tetap bisa melaporkan realisasi &amp; upload nota." : "Diatur oleh Admin / Bendahara."}</small></div></div>
      <div class="gbx-kunci-baris">${R.map((r) => `<div class="gbx-kunci-item" style="--rw:${warna(r)}"><b>${nm(r)}</b><div>${rkHtmlKunci(r)}</div></div>`).join("")}</div>
    </section>` : ""}
    <section class="gbx-bulanan" aria-label="Kebutuhan per bulan">${perBulan.map((v, i) => `<button class="${m === i + 1 ? "aktif" : ""}" onclick="RK.gabBulan=${m === i + 1 ? 0 : i + 1};_rkGambarGabungan()" title="${RK_BLN_PANJANG[i]}: Rp ${rp(v)}"><i style="height:${Math.max(3, (v / maksB) * 100)}%"></i><span>${RK_BLN[i]}</span></button>`).join("")}</section>
    <div class="bsp-bulan gbx-tab">${["Setahun", ...RK_BLN_PANJANG].map((n, i) => `<button class="${i === m ? "aktif" : ""} ${i && perBulan[i - 1] ? "ada" : ""}" onclick="RK.gabBulan=${i};_rkGambarGabungan()">${n}</button>`).join("")}</div>
    ${gbHtmlPeringatan(typeof kbHtmlMirip === "function" ? { ...cek, barang: [] } : cek, (h) => "Rp " + _rkRp(h))}
    ${typeof kbKonsumsiTombol === "function" ? kbKonsumsiTombol(cek) : ""}
    ${typeof kbHtmlMirip === "function" ? kbHtmlMirip(semua) : ""}
    ${!m && typeof kbJuknisDraft === "function" ? kbJuknisDraft(semua, paguTot) : ""}
    ${!m && typeof kbHtmlTahap === "function" ? kbHtmlTahap(semua, pagu) : ""}
    ${m ? "" : gbHtmlBandingArsip(semua)}
    <div class="gbx-alat">
      <label class="gbx-cari"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="gbx-cari" placeholder="Cari uraian atau kelompok…" value="${_rkE(RK.gabCari || "")}" oninput="RK.gabCari=this.value;_rkGambarGabungan();const i=qs('gbx-cari');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}">${RK.gabCari ? `<button title="Hapus pencarian" onclick="RK.gabCari='';_rkGambarGabungan()">×</button>` : ""}</label>
      <div class="gbx-segmen"><button class="${ringkas ? "" : "aktif"}" onclick="RK.gabRingkas=false;RK.gabTutup=new Set();_rkGambarGabungan()">Rinci</button><button class="${ringkas ? "aktif" : ""}" onclick="RK.gabRingkas=true;_rkGambarGabungan()">Ringkas</button></div>
      <button class="gbx-tombol" onclick="rkCetakGabungan()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>Cetak PDF</button>
      <button class="gbx-tombol" onclick="rkUnduhGabungan()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"/></svg>Unduh Excel</button>
    </div>
    <div class="gbx-wadah"><table class="gbx-tabel">
      <colgroup><col class="c-ur"><col class="c-vol"><col class="c-sat"><col class="c-hrg">${R.map(() => `<col class="c-rg">`).join("")}<col class="c-jml"></colgroup>
      <thead><tr><th class="kiri">Uraian</th><th>Volume</th><th class="kiri">Satuan</th><th>Harga Satuan</th>${R.map((r) => `<th class="rg" style="--rw:${warna(r)}">${nm(r)}</th>`).join("")}<th class="jml">Jumlah</th></tr></thead>
      ${kelompok.map((K) => { const lipat = ringkas ? !tutup.has("+" + K.kunci) : tutup.has(K.kunci); return `<tbody class="gbx-kel ${lipat ? "lipat" : ""}">
        <tr class="gbx-kel-h" onclick="rkLipatKel('${_rkE(K.kunci).replace(/'/g, "\\'")}')"><th class="kiri"><i class="gbx-panah">▾</i>${_rkE(K.nama)} <small>${K.baris.length} rincian</small></th><td></td><td></td><td></td>${R.map((r) => `<td class="rg" style="--rw:${warna(r)}">${rp(K.ruang[r] || 0)}</td>`).join("")}<td class="jml">${rp(K.jumlah)}<small>${pct(K.jumlah, total).toFixed(1)}%</small></td></tr>
        ${lipat ? "" : K.baris.map((g) => `<tr class="${g.otomatis ? "oto" : ""}"><td class="kiri ur">${g.otomatis ? "Bagian " + R.filter((r) => g.ruang[r]).map(nm).join(", ") : _rkE(g.uraian)}${g.tagihan ? `<small title="${_rkE([...g.asal].join(", "))}">Σ tagihan semua jenjang per bulan</small>` : ""}${g.otomatis ? `<small>otomatis dari Bendahara</small>` : ""}</td>
          <td>${g.otomatis ? "–" : _rkTampil(Math.round(g.vol * 100) / 100)}</td><td class="kiri sat">${g.otomatis ? "–" : _rkE(g.sat)}</td><td>${g.otomatis ? "–" : rp(g.harga)}</td>
          ${R.map((r) => g.ruang[r] && !g.otomatis ? `<td class="rg buka" style="--rw:${warna(r)}" title="Buka Draft ${nm(r)} di rincian ini" onclick="rkBukaDariGab('${r}','${_rkE(_gbNorm([...g.asal][0] || g.uraian))}')">${rp(g.ruang[r])}</td>` : `<td class="rg" style="--rw:${warna(r)}">${rp(g.ruang[r] || 0)}</td>`).join("")}<td class="jml">${rp(g.jumlah)}</td></tr>`).join("")}
      </tbody>`; }).join("") || `<tbody><tr><td colspan="8" class="gbx-kosong">${cari ? `Tidak ada uraian yang cocok dengan "${_rkE(RK.gabCari)}".` : m ? `Tidak ada belanja di bulan ${RK_BLN_PANJANG[m - 1]}.` : "Belum ada Draft RKAS dari jenjang."}</td></tr></tbody>`}
      <tfoot><tr><th class="kiri">Total ${m ? RK_BLN_PANJANG[m - 1] : "Setahun"}${cari ? " <small>(semua uraian)</small>" : ""}</th><td></td><td></td><td></td>${R.map((r) => `<td class="rg" style="--rw:${warna(r)}">${rp(perRuang[r])}</td>`).join("")}<td class="jml total">${rp(total)}</td></tr></tfoot>
    </table></div>
    <p class="gbx-catatan">Semua angka dalam Rupiah · tanda – berarti nol · ketuk judul kelompok untuk melipat/membuka · halaman ini hanya untuk dibaca, Draft disusun oleh masing-masing jenjang.</p>
  </div>`;
}
// lipat/buka kelompok (mode Ringkas: semua terlipat, kecuali yang dibuka)
function rkLipatKel(kunci) {
  const t = RK.gabTutup || (RK.gabTutup = new Set()), k = RK.gabRingkas ? "+" + kunci : kunci;
  t.has(k) ? t.delete(k) : t.add(k);
  _rkGambarGabungan();
}
// Unduh Draft RKAS gabungan ke Excel (kelompok, subtotal, kolom per jenjang, total)
function rkUnduhGabungan() {
  const d = RK._gabExcel; if (!d || !window.XLSX) { toast("Pustaka Excel belum termuat", "err"); return; }
  const R = ["A", "Pa", "Pi"], nm = (r) => (typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
  const baris = [], tot = { A: 0, Pa: 0, Pi: 0, j: 0 };
  d.kelompok.forEach((K) => {
    baris.push({ Kelompok: K.nama, Uraian: "", Volume: "", Satuan: "", "Harga Satuan": "", ...Object.fromEntries(R.map((r) => [nm(r), Math.round(K.ruang[r] || 0)])), Jumlah: Math.round(K.jumlah) });
    K.baris.forEach((g) => baris.push({ Kelompok: "", Uraian: g.uraian, Volume: g.otomatis ? "" : Math.round(g.vol * 100) / 100, Satuan: g.otomatis ? "" : g.sat, "Harga Satuan": g.otomatis ? "" : Math.round(g.harga), ...Object.fromEntries(R.map((r) => [nm(r), Math.round(g.ruang[r] || 0)])), Jumlah: Math.round(g.jumlah) }));
    R.forEach((r) => { tot[r] += K.ruang[r] || 0; }); tot.j += K.jumlah;
  });
  baris.push({ Kelompok: "TOTAL", Uraian: "", Volume: "", Satuan: "", "Harga Satuan": "", ...Object.fromEntries(R.map((r) => [nm(r), Math.round(tot[r])])), Jumlah: Math.round(tot.j) });
  const ws = XLSX.utils.json_to_sheet(baris);
  ws["!cols"] = [{ wch: 34 }, { wch: 40 }, { wch: 9 }, { wch: 10 }, { wch: 14 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 16 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, (d.m ? RK_BLN_PANJANG[d.m - 1] : "Setahun") + " " + RK.th);
  XLSX.writeFile(wb, `Draft RKAS Gabungan ${RK.th}${d.m ? " - " + RK_BLN_PANJANG[d.m - 1] : ""} - PKBM Al-Umm.xlsx`);
}

// ============================================================
//  ANIMASI PINDAH BULAN — garis penanda meluncur ke bulan baru, tabel bergeser lembut searah perpindahan,
//  posisi gulir halaman & deret bulan tidak meloncat. Berlaku di Kertas Kerja jenjang, Kertas Kerja gabungan,
//  dan Draft RKAS gabungan. Menghormati pengaturan "kurangi gerakan" perangkat.
// ============================================================
(function pasangAnimasiBulan() {
  const tenang = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const wadah = () => { let e = document.querySelector("#page-rg"); while (e) { const o = getComputedStyle(e).overflowY; if (/(auto|scroll)/.test(o) && e.scrollHeight > e.clientHeight) return e; e = e.parentElement; } return document.scrollingElement; };
  const ambil = () => {
    const bar = document.querySelector("#page-rg .bsp-bulan"); if (!bar) return null;
    const tombol = [...bar.querySelectorAll("button")], i = tombol.findIndex((b) => b.classList.contains("aktif")), a = tombol[i];
    const w = wadah(); return { i, kiri: a ? a.offsetLeft : 0, lebar: a ? a.offsetWidth : 0, gulir: bar.scrollLeft, w, y: w ? w.scrollTop : 0 };
  };
  const setelah = (lama) => {
    const bar = document.querySelector("#page-rg .bsp-bulan"); if (!bar) return;
    const tombol = [...bar.querySelectorAll("button")], i = tombol.findIndex((b) => b.classList.contains("aktif")), a = tombol[i]; if (!a) return;
    bar.classList.add("gb-garis-ada");
    const garis = document.createElement("i"); garis.className = "gb-garis"; bar.appendChild(garis);
    const pasang = (kiri, lebar) => { garis.style.transform = `translateX(${kiri}px)`; garis.style.width = lebar + "px"; };
    const pindah = lama && lama.i >= 0 && lama.i !== i;
    if (lama) { bar.scrollLeft = lama.gulir; if (lama.w && Math.abs(lama.w.scrollTop - lama.y) > 2) lama.w.scrollTop = lama.y; }
    if (pindah && !tenang()) {
      garis.style.transition = "none"; pasang(lama.kiri, lama.lebar); garis.getBoundingClientRect();
      garis.style.transition = ""; requestAnimationFrame(() => pasang(a.offsetLeft, a.offsetWidth));
      const isi = document.querySelector("#page-rg .gbx-wadah, #page-rg .bsp-tabel-wrap");
      if (isi) { isi.classList.remove("gb-masuk-kanan", "gb-masuk-kiri"); isi.getBoundingClientRect(); isi.classList.add(i > lama.i ? "gb-masuk-kanan" : "gb-masuk-kiri"); }
      document.querySelectorAll("#page-rg .bsp-beda, #page-rg .rkx-ringkas, #page-rg .bsp-ringkas").forEach((el) => { el.classList.remove("gb-pudar"); el.getBoundingClientRect(); el.classList.add("gb-pudar"); });
    } else pasang(a.offsetLeft, a.offsetWidth);
    // bulan aktif selalu terlihat (HP: deret bulan bisa digeser)
    const tengah = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
    if (a.offsetLeft < bar.scrollLeft || a.offsetLeft + a.offsetWidth > bar.scrollLeft + bar.clientWidth || pindah) bar.scrollTo({ left: Math.max(0, tengah), behavior: tenang() ? "auto" : "smooth" });
  };
  for (const nama of ["_bspGambar", "_bspGambarGab", "_rkGambarGabungan"]) {
    const asli = window[nama]; if (typeof asli !== "function") continue;
    window[nama] = function () { const lama = ambil(); const h = asli.apply(this, arguments); try { setelah(lama); } catch (e) { console.warn(e); } return h; };
  }
})();
// bayangan kolom Uraian saat tabel digeser ke samping
document.addEventListener("scroll", (e) => { const t = e.target; if (t && t.classList && t.classList.contains("gbx-wadah")) t.classList.toggle("geser", t.scrollLeft > 2); }, true);

// ── Draft gabungan: klik angka jenjang → buka Draft jenjang itu, baris yang sama disorot ──
function rkBukaDariGab(r, kunciUraian) { RK.sorot = kunciUraian; RK.dariGab = true; rkBuka(RK.th, r); }
(function pasangSorotDraft() {
  const asli = window._rkGambar; if (typeof asli !== "function") return;
  window._rkGambar = function () {
    const h = asli.apply(this, arguments);
    try {
      if (RK.dariGab && RK.baca && STATE.ruang === "Pg") {
        const alat = document.querySelector("#page-rg .rkx-alat");
        if (alat && !alat.querySelector(".gbx-kembali")) alat.insertAdjacentHTML("afterbegin", `<button class="btn btn-sm btn-accent gbx-kembali" onclick="RK.dariGab=false;rkBukaGabungan(RK.th)">← Kembali ke Gabungan</button>`);
      }
      if (RK.sorot) {
        const k = RK.sorot; RK.sorot = null;
        const baris = [...document.querySelectorAll("#page-rg .rkx-baris")].find((b) => _gbNorm(b.querySelector(".rkx-uraian")?.value) === k);
        if (baris) { baris.classList.add("gbx-sorot"); setTimeout(() => baris.scrollIntoView({ block: "center", behavior: "smooth" }), 80); setTimeout(() => baris.classList.remove("gbx-sorot"), 4200); }
      }
    } catch (e) { console.warn(e); }
    return h;
  };
})();

// ── Banding dengan Arsip ARKAS tahun lalu (versi terakhir tiap bulan) per jenis belanja ──
const _GB_KAT = [["honor", "Honor & Upah"], ["listrik", "Listrik"], ["internet", "Internet / Telepon"], ["konsumsi", "Konsumsi"], ["buku", "Buku"], ["lain", "Belanja Lainnya"]];
function gbKategori(uraian, rek, kel) {
  rek = String(rek || "");
  if (/^5\.1\.02\.02\.01\.00(03|13|15|26|27|29|30)$/.test(rek) || /\b(honor|upah|insentif|gaji|tutor|operator|bendahara)\b/.test(_gbNorm(uraian + " " + (kel || "")))) return "honor";
  if (rek === "5.2.04.04.02.0003" || rek === "5.1.02.02.01.0061") return "listrik";
  if (rek === "5.1.02.02.01.0063") return "internet";
  if (rek === "5.1.02.01.01.0052") return "konsumsi";
  if (rek === "5.2.05.01.01.0001" || rek === "5.1.02.03.05.0001") return "buku";
  const j = gbJenis(uraian);
  if (j.jenis === "tagihan") return j.sub === "listrik" ? "listrik" : j.sub === "air" ? "lain" : "internet";
  if (j.jenis === "konsumsi") return "konsumsi";
  if (j.jenis === "buku") return "buku";
  return "lain";
}
function gbHtmlBandingArsip(semua) {
  if (!GB.arsipFinal || !GB.arsipFinal.length) return "";
  const a = Object.fromEntries(_GB_KAT.map(([k]) => [k, 0])), d = { ...a };
  GB.arsipFinal.forEach((row) => { a[gbKategori(row[2], row[0])] += Number(row[6]) || 0; });
  semua.forEach((x) => { d[x.otomatis ? "honor" : gbKategori(x.uraian, "", x.kelNama)] += x.jumlah || 0; });
  const ta = Object.values(a).reduce((s, v) => s + v, 0), td = Object.values(d).reduce((s, v) => s + v, 0);
  const rp = (n) => Math.round(n).toLocaleString("id-ID");
  const sel = (x, y) => { const s = y - x; if (!x) return `<em class="baru">baru</em>`; const p = (s / x) * 100; return `<em class="${s > 0 ? "naik" : s < 0 ? "turun" : ""}">${s > 0 ? "▲" : s < 0 ? "▼" : "="} ${Math.abs(p).toFixed(0)}%</em>`; };
  const maks = Math.max(1, ...Object.values(a), ...Object.values(d));
  return `<details class="gbx-banding" ${innerWidth > 700 ? "open" : ""}><summary><b>Dibanding Arsip ARKAS ${GB.arsipTh}</b><span>Rp ${rp(ta)} → Rp ${rp(td)} ${sel(ta, td)}</span></summary>
    <div class="gbx-banding-isi">${_GB_KAT.map(([k, n]) => `<div class="gbx-bd"><span>${n}</span><div class="gbx-bd-batang"><i class="lama" style="width:${(a[k] / maks) * 100}%"></i><i class="baru" style="width:${(d[k] / maks) * 100}%"></i></div><b>${rp(a[k])} → ${rp(d[k])}</b>${sel(a[k], d[k])}</div>`).join("")}</div>
    <p class="gbx-catatan">Batang abu-abu = rencana ARKAS ${GB.arsipTh} (versi terakhir tiap bulan); batang hijau = Draft ${RK.th}. Pengelompokan otomatis dari kode rekening (arsip) dan nama uraian (draft), jadi anggap sebagai gambaran kasar.</p></details>`;
}

// ── Cetak PDF Draft gabungan (semua rincian terbuka, kertas A4 lanskap) ──
function rkCetakGabungan() {
  const d = RK._gabExcel; if (!d) return;
  const R = ["A", "Pa", "Pi"], nm = (r) => (typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r), E = (s) => _rkE(s);
  const warna = (r) => (typeof rgRuang === "function" && rgRuang(r) && rgRuang(r).warna) || { A: "#0f766e", Pa: "#1d4ed8", Pi: "#be185d" }[r];
  const rp = (n) => (Math.round(n) ? Math.round(n).toLocaleString("id-ID") : "–");
  const tot = { A: 0, Pa: 0, Pi: 0, j: 0 }; d.kelompok.forEach((K) => { R.forEach((r) => { tot[r] += K.ruang[r] || 0; }); tot.j += K.jumlah; });
  const pagu = (BSP.umum && BSP.umum.pagu) || {}, paguTot = Number(pagu.total) || 0, judulBln = d.m ? RK_BLN_PANJANG[d.m - 1] + " " + RK.th : "Tahun " + RK.th;
  const isi = d.kelompok.map((K) => `<tbody><tr class="kel"><th>${E(K.nama)}</th><td></td><td></td><td></td>${R.map((r) => `<td class="rg" style="--rw:${warna(r)}">${rp(K.ruang[r] || 0)}</td>`).join("")}<td class="j">${rp(K.jumlah)}</td></tr>
    ${K.baris.map((g) => `<tr><td class="ur">${g.otomatis ? "Bagian " + R.filter((r) => g.ruang[r]).map(nm).join(", ") : E(g.uraian)}</td><td>${g.otomatis ? "–" : _rkTampil(Math.round(g.vol * 100) / 100)}</td><td class="kiri">${g.otomatis ? "–" : E(g.sat)}</td><td>${g.otomatis ? "–" : rp(g.harga)}</td>${R.map((r) => `<td class="rg" style="--rw:${warna(r)}">${rp(g.ruang[r] || 0)}</td>`).join("")}<td class="j">${rp(g.jumlah)}</td></tr>`).join("")}</tbody>`).join("");
  const w = window.open("", "_blank"); if (!w) { toast("Jendela baru diblokir browser — izinkan pop-up lalu coba lagi", "err"); return; }
  w.document.open(); w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Draft RKAS Gabungan ${E(judulBln)}</title><style>
@page{size:A4 landscape;margin:12mm 10mm 14mm;@bottom-right{content:"Halaman " counter(page) " dari " counter(pages);font:8pt Arial}}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:9pt Arial,Helvetica,sans-serif;color:#0f172a;margin:0;font-variant-numeric:tabular-nums}
.alat{position:sticky;top:0;background:#f8fafc;border-bottom:1px solid #cbd5e1;padding:10px 14px}.alat button{font:600 12px Arial;padding:7px 16px;border-radius:7px;border:0;background:#0f3d2e;color:#fff;cursor:pointer}
.kertas{padding:8mm}.lbl{font-size:8pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64748b}h1{margin:3px 0 2px;font-size:16pt}h1 span{color:#64748b;font-weight:600}
.ringkas{display:flex;border:1px solid #e2e8f0;border-radius:8px;margin:10px 0 12px}.ringkas div{flex:1;padding:8px 12px;border-right:1px solid #e2e8f0}.ringkas div:last-child{border:0}.ringkas span{display:block;font-size:7.5pt;color:#64748b;text-transform:uppercase;letter-spacing:.05em;font-weight:700}.ringkas b{font-size:12pt}
table{width:100%;border-collapse:collapse}th,td{padding:4px 7px;text-align:right;white-space:nowrap}th:first-child,td.ur{text-align:left;white-space:normal}.kiri{text-align:left}
thead th{font-size:7.5pt;text-transform:uppercase;letter-spacing:.06em;color:#64748b;border-bottom:1.5px solid #0f172a}thead th.rg{color:var(--rw);box-shadow:inset 0 3px 0 var(--rw)}
tr.kel th,tr.kel td{background:#f1f5f9;font-weight:800;border-top:1px solid #e2e8f0}td.ur{padding-left:16px}tbody tr:not(.kel) td{border-bottom:1px solid #eef2f7}
td.rg{background:color-mix(in srgb,var(--rw) 6%,#fff)}td.j{font-weight:700}tr{page-break-inside:avoid}thead{display:table-header-group}
tfoot th,tfoot td{font-weight:800;border-top:1.5px solid #0f172a;padding-top:6px}tfoot td.j{color:#15803d;border-bottom:3px double #15803d;font-size:10.5pt}
.kaki{margin-top:10px;font-size:7.5pt;color:#64748b}@media print{.alat{display:none}.kertas{padding:0}}
</style></head><body><div class="alat"><button onclick="print()">🖨️ Cetak / Simpan PDF</button></div><div class="kertas">
<div class="lbl">PKBM Al-Umm Barabai · BOSP Kesetaraan Reguler</div><h1>Draft RKAS Gabungan <span>${E(judulBln)}</span></h1>
<div class="ringkas"><div><span>Total Kebutuhan</span><b>Rp ${rp(tot.j)}</b></div>${R.map((r) => `<div><span>${E(nm(r))}</span><b>Rp ${rp(tot[r])}</b></div>`).join("")}${!d.m && paguTot ? `<div><span>Pagu PKBM</span><b>Rp ${rp(paguTot)}</b></div><div><span>Sisa Pagu</span><b>Rp ${rp(paguTot - tot.j)}</b></div>` : ""}</div>
<table><thead><tr><th>Uraian</th><th>Volume</th><th class="kiri">Satuan</th><th>Harga Satuan</th>${R.map((r) => `<th class="rg" style="--rw:${warna(r)}">${E(nm(r))}</th>`).join("")}<th>Jumlah</th></tr></thead>${isi}
<tfoot><tr><th>Total</th><td></td><td></td><td></td>${R.map((r) => `<td>${rp(tot[r])}</td>`).join("")}<td class="j">${rp(tot.j)}</td></tr></tfoot></table>
<div class="kaki">Semua angka dalam Rupiah · tanda – berarti nol · dicetak ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} dari Aplikasi PKBM Al-Umm.</div></div></body></html>`);
  w.document.close();
}
