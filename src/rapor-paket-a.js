// ============================================================
//  RAPOR PKBM PAKET A (ruang A). Gaya & alat bersama: src/ujian-tahfizh.js + .css. Uji: .claude/bahan-rapor/uji-rp.html
//  • Tidak menyimpan data sendiri: nilai dari Input Nilai (TP + SUM), Mulok/Pemberdayaan/Keterampilan dari Nilai Tambahan,
//    ekskul & catatan dari Rapor Wali Kelas, absen dari rekap kehadiran. Isi baris = _rcDataPkbm (sama dengan versi Word).
//  • Cetakan mengikuti berkas "FORMAT RAPOR Terbaru": F4, hitam, abu-abu hanya di kepala tabel, logo latar tipis (hemat tinta).
//  • Peringkat memakai nilai murni (sebelum Penyesuaian Nilai), seperti lembar "NILAI MURNI" di berkas; tidak tercetak di rapor.
// ============================================================
const RPA = (() => {
  const A = UT.alat, { e, $, f, rt, kls, pendek, tg, tingkat, semKini, semGeser, semNm, g, av, cin, hd, ang, opsi, kosong } = A, HAL = "rapor-paket-a";
  const N = { th: "", sem: "", tab: "siap", kel: "", id: "", K: {}, galat: {}, urut: 0, muat: false };
  const Sem = () => (N.sem === "genap" ? "Genap" : "Ganjil"), boleh = () => !(typeof rgKhususPengisi === "function" && rgKhususPengisi(HAL));
  const semuaKelas = () => isAdmin() || rgPendamping() || isKepsek(); // selain itu: wali kelas, hanya kelasnya sendiri
  const kelas = () => (LOOKUP.kelas || []).filter((k) => semuaKelas() || (guruWaliKelasDari(k.id) || {}).id === STATE.guruId).sort((a, b) => tingkat(a.nama_kelas) - tingkat(b.nama_kelas) || a.nama_kelas.localeCompare(b.nama_kelas));

  // ── data ──
  async function muatKelas(id) {
    const k = await _rcKonteks(id, Sem(), N.th); k.S = k.siswa.map((s) => olah(k, s));
    const u = k.S.filter((x) => x.jm > 0).sort((a, b) => b.jm - a.jm); u.forEach((x, i) => (x.rank = i && u[i - 1].jm === x.jm ? u[i - 1].rank : i + 1)); return k;
  }
  function olah(k, s) {
    const d = _rcDataPkbm(k, s), L = [...d.u, ...d.p], nl = k.nilai.filter((n) => n.siswa_id === s.id), ada = L.filter((x) => typeof x.nilai === "number");
    const m = rsBaris(k.susunan, nl.map((n) => ({ ...n, _asli: true })), s.id), murni = [...m.u, ...m.p].map((x) => (x.na > 0 ? x.na : null)), kur = [];
    const tN = L.filter((x) => typeof x.nilai !== "number").map((x) => x.mapel), tC = L.filter((x) => typeof x.nilai === "number" && x.cp === "-").map((x) => x.mapel);
    if (tN.length) kur.push(["Nilai", tN]); if (tC.length) kur.push(["Capaian", tC]); if (!d.peta.catatan.trim()) kur.push(["Catatan wali kelas", []]);
    const ket = []; if (!d.e.length) ket.push("Ekskul"); if (!String(s.nisn || "").trim()) ket.push("NISN");
    return { s, d, L, murni, jm: murni.reduce((a, v) => a + (v || 0), 0), rata: rt(ada.map((x) => x.nilai)), nN: ada.length, nC: ada.length - tC.length, kur, ket, siap: !kur.length };
  }
  async function muat(segar) {
    const ini = ++N.urut; if (!N.th) [N.th, N.sem] = semKini(); if (segar && typeof hematBacaBersihkan === "function") hematBacaBersihkan();
    N.K = {}; N.galat = {}; N.muat = true; gambar();
    try { await ensureLookups(); await Promise.all([_rsMuat(true), typeof ktrMuat === "function" ? ktrMuat() : null]); } catch (x) { console.warn(x); }
    if (!kelas().some((k) => k.id === N.kel)) N.kel = (kelas().find((k) => (guruWaliKelasDari(k.id) || {}).id === STATE.guruId) || kelas()[0] || {}).id || "";
    await Promise.all(kelas().map((k) => muatKelas(k.id).then((v) => { if (ini === N.urut) N.K[k.id] = v; }, (x) => { console.error(x); if (ini === N.urut) N.galat[k.id] = x.message || String(x); })));
    if (ini === N.urut) { N.muat = false; gambar(); }
  }

  // ── layar ──
  function buka() {
    if (!boleh()) return toast(rgPesanPengisi(HAL), "warn")
;
    if (typeof _jurnalTertundaMengunci === "function" && _jurnalTertundaMengunci()) { tampilkanJurnalTertunda(); return; }
    _rgBukaHal(HAL, "Rapor PKBM", `<div class="ut" id="rp-hal"></div>`); muat(true);
  }
  function gambar() {
    const w = $("rp-hal"); if (!w) return; const kini = semKini(), P = [semGeser(kini, -1), kini, semGeser(kini, 1)]; if (!P.some((x) => x[0] === N.th && x[1] === N.sem)) P.push([N.th, N.sem]);
    w.innerHTML = `<header class="sb"><p class="sb-s">Paket A · Kelas 1–6</p><h1>Rapor PKBM</h1><div class="bs" style="margin-top:10px"><select aria-label="Semester" onchange="RPA.gantiSem(this.value)">${opsi(P.map((x) => [x.join("|"), semNm(...x)]), N.th + "|" + N.sem)}</select></div></header>
      <div class="pl">${[["siap", "Kelengkapan"], ["leger", "Leger"], ["rapor", "Rapor"]].map(([k, j]) => `<button class="${N.tab === k ? "on" : ""}" aria-pressed="${N.tab === k}" onclick="RPA.tab('${k}')">${j}</button>`).join("")}</div>${N.muat ? `<div class="k">${kosong("nota", "Memeriksa rapor semua kelas", "Tunggu sebentar.")}</div>` : { siap: gSiap, leger: gLeger, rapor: gRapor }[N.tab]()}`;
    if (N.tab === "rapor" && !N.muat) pasang();
  }
  const pilKel = () => `<select class="pk" aria-label="Kelas" onchange="RPA.kel(this.value)">${opsi(kelas().map((k) => [k.id, kls(k.nama_kelas)]), N.kel)}</select>`;
  const gagal = () => (N.K[N.kel] ? "" : `<section class="k"><div class="bs">${pilKel()}</div>${kosong("lonceng", "Kelas ini belum bisa dimuat", `${e(N.galat[N.kel] || "Belum ada kelas")}<div class="bs" style="justify-content:center;margin-top:12px"><button class="t em" onclick="RPA.muat(1)">Coba lagi</button></div>`)}</section>`);

  function gSiap() {
    const Z = kelas().map((k) => [k, N.K[k.id]]), S = Z.flatMap(([, k]) => (k ? k.S : [])), jl = S.reduce((a, x) => a + x.L.length, 0), p = (a, b) => (b ? Math.floor((a / b) * 100) : 0), jn = S.reduce((a, x) => a + x.nN, 0), jc = S.reduce((a, x) => a + x.nC, 0), ct = S.filter((x) => x.d.peta.catatan.trim()).length;
    const bar = (l, a, b) => `<div class="rpb"><span>${l}</span><span class="br ${a >= b ? "" : "e"}"><i style="width:${p(a, b)}%"></i></span><b class="num">${a}/${b}</b></div>`;
    return `<div class="g4">${ang("nota", "Nilai terisi", p(jn, jl) + "%", `${jn} dari ${jl}`)}${ang("mushaf", "Capaian terisi", p(jc, jl) + "%", "Kalimat di rapor")}${ang("topi", "Catatan wali kelas", `${ct}/${S.length}`, "Siswa")}${ang("medali", "Siap cetak", `${S.filter((x) => x.siap).length}/${S.length}`, "Rapor")}</div>
      <section class="k">${hd("nota", "Isi rapor", "Semua isian otomatis masuk ke rapor")}<div class="bs"><button class="t k" onclick="RPA.ke('input-nilai')">Input nilai</button><button class="t k" onclick="RPA.ke('rapor')">Ekskul dan catatan</button>${_rwkBolehAtur() ? `<button class="t k" onclick="bukaSusunanRapor('A')">Susunan mapel</button><button class="t k" onclick="bukaPengaturanPenilaian('pola')">Cara menilai</button>` : ""}
<button class="t k" onclick="RPA.muat(1)">Periksa ulang</button></div></section>
      <div class="rpg">${Z.map(([k, z]) => { if (!z) return `<section class="k"><h2>${e(kls(k.nama_kelas))}</h2><p class="r">Gagal dimuat: ${e(N.galat[k.id])}</p></section>`; const n = z.S.length, t = z.S.reduce((a, x) => a + x.L.length, 0), a = z.S.reduce((q, x) => q + x.nN, 0), c = z.S.reduce((q, x) => q + x.nC, 0), w = guruWaliKelasDari(k.id), sp = z.S.filter((x) => x.siap).length, tN = {}; z.S.forEach((x) => (x.kur.find((q) => q[0] === "Nilai") || [0, []])[1].forEach((m) => (tN[m] = (tN[m] || 0) + 1)));
        return `<section class="k"><div class="hd"><div><h2>${e(kls(k.nama_kelas))}</h2><p class="r">${w ? e(pendek(w.nama)) : "Wali kelas belum diatur"} · ${n} siswa</p></div><span class="st ${n && sp === n ? "" : sp ? "w" : "m"}">${n && sp === n ? "Siap cetak" : `${sp} siap`}</span></div>${bar("Nilai", a, t)}${bar("Capaian", c, t)}${bar("Catatan", z.S.filter((x) => x.d.peta.catatan.trim()).length, n)}${bar("Ekskul", z.S.filter((x) => x.d.e.length).length, n)}
          ${Object.keys(tN).length ? `<div class="ct"><details><summary>Nilai yang belum ada</summary><p class="r">${Object.entries(tN).map(([m, j]) => `${e(m)} (${j === n ? "semua" : j + " siswa"})`).join(", ")}</p></details></div>` : ""}<div class="bs" style="margin-top:10px"><button class="t k" onclick="RPA.wali('${e(k.id)}')">Mulok dan keterampilan</button><button class="t k" onclick="RPA.lihat('${e(k.id)}')">Lihat rapor</button></div></section>`; }).join("")}</div>`;
  }

  const PD = [[/agama/i, "PAI"], [/pancasila/i, "PPKn"], [/bahasa indonesia/i, "B. Indo"], [/matematika/i, "MTK"], [/pengetahuan alam/i, "IPAS"], [/jasmani/i, "PJOK"], [/seni/i, "SBdP"], [/inggris/i, "B. Ing"], [/lokal/i, "Mulok"], [/pemberdayaan/i, "Daya"], [/keterampilan/i, "Terampil"]], sk = (n) => (PD.find(([r]) => r.test(n)) || [0, n])[1];
  function gLeger() {
    const x = gagal(); if (x) return x; const k = N.K[N.kel], M = (k.S[0] || { L: [] }).L;
    return `<section class="k">${hd("nota", `Leger ${e(kls(k.kelas.nama_kelas).replace(/^Kelas/, "kelas"))}`, "Peringkat memakai nilai murni dan tidak tercetak di rapor")}<div class="bs">${pilKel()}<button class="t k" onclick="RPA.excel()">Excel</button>${_knlBoleh(N.kel) ? `<button class="t k" onclick="RPA.katrol()">Penyesuaian nilai</button>` : ""}</div>
      ${k.S.length ? `<div class="gl"><table class="lg2"><tr><th>Siswa</th>${M.map((m) => `<th class="c" title="${e(m.mapel)}">${e(sk(m.mapel))}</th>`).join("")}<th class="c">Rata-rata</th><th class="c">Peringkat</th></tr>${k.S.map((s) => `<tr><td><b>${e(s.s.nama)}</b></td>${s.L.map((v) => `<td class="c num">${typeof v.nilai === "number" ? v.nilai : "-"}</td>`).join("")}<td class="c"><span class="nb">${f(s.rata)}</span></td><td class="c num">${s.rank || "-"}</td></tr>`).join("")}</table></div>` : kosong("nota", "Belum ada siswa", "Pilih kelas lain.")}</section>`;
  }
  async function excel(kembalikan) {
    const k = N.K[N.kel]; if (!k) return; if (typeof ExcelJS === "undefined") return toast("Pembuat Excel belum termuat, coba muat ulang halaman", "err");
    try {
      const wb = new ExcelJS.Workbook(), M = (k.S[0] || { L: [] }).L;
      [["Nilai rapor", (s) => s.L.map((v) => (typeof v.nilai === "number" ? v.nilai : ""))], ["Nilai murni", (s) => s.murni.map((v) => v ?? "")]].forEach(([nm, isi], i) => {
        const ws = wb.addWorksheet(nm, { views: [{ state: "frozen", ySplit: 3, xSplit: 2 }], pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } }), n = M.length + 6;
        ws.columns = [5, 32, 11, 14, ...M.map(() => 11), 11, 11].map((width) => ({ width })); [`${nm} ${kls(k.kelas.nama_kelas)}`, semNm(N.th, N.sem)].forEach((t, r) => { ws.mergeCells(r + 1, 1, r + 1, n); Object.assign(ws.getCell(r + 1, 1), { value: t, font: { bold: !r, size: r ? 11 : 14 } }); });
        ws.addRow(["No", "Nama siswa", "NIS", "NISN", ...M.map((m) => sk(m.mapel)), "Rata-rata", "Peringkat"]).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F6B55" } }; c.alignment = { wrapText: true, vertical: "middle" }; });
        k.S.forEach((s, j) => { const v = isi(s), r = rt(v.filter((q) => q !== "")); ws.addRow([j + 1, s.s.nama, s.s.nis || "", s.s.nisn || "", ...v, r == null ? "" : Math.round(r * 10) / 10, s.rank || ""]).eachCell((c) => (c.border = { bottom: { style: "thin", color: { argb: "FFCFE0D8" } } })); });
      });
      const b = await wb.xlsx.writeBuffer(); if (kembalikan === true) return b; _rcUnduh(new Blob([b], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Leger_${kls(k.kelas.nama_kelas).replace(/\s+/g, "_")}_${Sem()}_${N.th.replace("/", "-")}.xlsx`); toast("Berkas Excel dibuat", "ok");
    } catch (x) { console.error(x); toast("Gagal membuat Excel: " + x.message, "err"); }
  }

  // ── cetakan ──
  const CSS = `@page{size:210mm 330mm;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff;color:#000;font:12pt/1.2 "Times New Roman",Times,serif}.hl{width:210mm;height:329.5mm;padding:20mm 19mm 0;position:relative;break-after:page;overflow:hidden}.hl:last-child{break-after:auto}.is{height:290mm;position:relative}.wm{position:absolute;left:50%;top:164mm;width:132mm;transform:translate(-50%,-50%);opacity:.13}.nk{position:absolute;right:21mm;bottom:12mm;font:italic 9pt Calibri,Arial,sans-serif}
    .jd{text-align:center;font-weight:700;line-height:1.4;padding-bottom:6mm}table{border-collapse:collapse;width:100%;table-layout:fixed}.d td{padding:0 1mm;vertical-align:top}.i{margin-bottom:6mm}.i th,.i td{border:.6pt solid #000;padding:1mm 1.6mm;overflow-wrap:break-word}.i th{background:#ececec;text-align:center}.i tr{break-inside:avoid}.c{text-align:center}.gr td{font-weight:700;padding:1.8mm}.cp{font-size:11pt;white-space:pre-line}.kl{padding:0 0 2mm 2mm;font-weight:700}.kt td{height:27mm;vertical-align:top;white-space:pre-line}.hd th{width:50%}.ab{width:87mm}.ab th{text-align:left}.ab td{border:0;padding:1.3mm 1.6mm}.ab tr{border:.6pt solid #000}
    .tt{display:grid;grid-template-columns:1fr 1fr 1.5fr;text-align:center;padding-top:2mm;white-space:nowrap}.tt>div{height:46mm;display:flex;flex-direction:column;justify-content:space-between}`;
  const TT = "................................";
  function bagian(x, k) {

    const { d, s } = x, p = d.peta, eks = [...d.e, ...Array.from({ length: Math.max(0, 2 - d.e.length) }, (_, i) => ({ no: d.e.length + i + 1, nama: "", ket: "" }))];
    const br = (v) => `<tr><td class="c">${v.no}</td><td>${e(v.mapel)}</td><td class="c">${typeof v.nilai === "number" ? v.nilai : ""}</td><td class="cp">${v.cp === "-" ? "" : e(v.cp)}</td></tr>`, ab = (l, v) => `<tr><td>${l}</td><td>:</td><td class="c">${v} Hari</td></tr>`;
    return `<div class="sumber" data-n="${e(s.nama)}"><div class="jd">LAPORAN HASIL BELAJAR<br>(RAPOR)</div>
      <div style="padding-bottom:5mm"><table class="d"><colgroup><col style="width:46mm"><col style="width:4mm"><col><col style="width:27mm"><col style="width:4mm"><col style="width:29mm"></colgroup><tr><td>Nama Peserta Didik</td><td>:</td><td>${e(p.nama)}</td><td>Kelas</td><td>:</td><td>${e(p.kelas)}</td></tr><tr><td>NIS/NISN</td><td>:</td><td>${e(p.nis)}</td><td>Fase</td><td>:</td><td>${p.fase}</td></tr><tr><td>Sekolah</td><td>:</td><td><b>${e(p.sekolah)}</b></td><td>Semester</td><td>:</td><td>${p.semester}</td></tr><tr><td>Alamat</td><td>:</td><td>${e(`${p.alamat1} ${p.alamat2}`.trim())}</td><td>Tahun Ajaran</td><td>:</td><td>${p.tahun}</td></tr></table></div>
      <div class="kl">Lembar Isi Mata Pelajaran</div>
      <table class="i pecah"><colgroup><col style="width:9mm"><col style="width:40mm"><col style="width:15mm"><col></colgroup><thead><tr><th>No</th><th>Mata Pelajaran/ Muatan Pemberdayaan dan Keterampilan</th><th>Nilai Akhir</th><th>Capaian Kompetensi</th></tr></thead><tbody><tr class="gr"><td colspan="4">Kelompok Mata Pelajaran Umum</td></tr>${d.u.map(br).join("")}<tr class="gr"><td colspan="4">Muatan Pemberdayaan dan Keterampilan</td></tr>${d.p.map(br).join("")}</tbody></table>
      <table class="i pecah"><colgroup><col style="width:9mm"><col style="width:55mm"><col></colgroup><thead><tr><th>No</th><th>Ekstrakurikuler</th><th>Keterangan</th></tr></thead><tbody>${eks.map((v) => `<tr><td class="c">${v.no}</td><td>${e(v.nama) || "&nbsp;"}</td><td>${v.ket === "-" ? "" : e(v.ket)}</td></tr>`).join("")}</tbody></table>
      <table class="i ab"><colgroup><col style="width:56mm"><col style="width:5mm"><col></colgroup><tr><th colspan="3">Ketidakhadiran</th></tr>${ab("Sakit", p.sakit)}${ab("Izin", p.izin)}${ab("Tanpa Keterangan", p.alpha)}</table>
      <table class="i kt"><tr><th>Catatan Wali Kelas</th></tr><tr><td>${e(p.catatan)}</td></tr></table><table class="i kt"><tr><th>Tanggapan Orang Tua/Wali Murid</th></tr><tr><td></td></tr></table>
      ${Sem() === "Genap" ? `<table class="i"><tr><th>Keputusan</th></tr><tr><td>Berdasarkan pencapaian seluruh kompetensi, peserta didik dinyatakan: <b>${tingkat(k.kelas.nama_kelas) === 6 ? (d.tinggal ? "Belum lulus" : "Lulus") : d.tinggal ? `Tinggal di kelas ${e(p.kelas)}` : `Naik ke kelas ${e(p.tujuan)}`}</b></td></tr></table>` : ""}
      <div class="tt"><div><p style="margin:0"><br><br>Orang Tua/ Wali</p><span>(&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;)</span></div><div><p style="margin:0"><br>Mengetahui<br>Kepala PKBM</p><span>${e(p.kepala) || TT}</span></div><div><p style="margin:0">${e(p.tempat)}, ${p.tanggal}<br><br>Wali Kelas ${e(p.kelas_romawi)}</p><span>${e(p.wali) || TT}</span></div></div></div>`;
  }
  const judul = (L) => `Rapor_PKBM_${L.length === 1 ? L[0].s.nama : kls(N.K[N.kel].kelas.nama_kelas).replace(/\s+/g, "_")}_${Sem()}_${N.th.replace("/", "-")}`;
  const dok = (L) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${e(judul(L))}</title><style>${CSS}</style></head><body>${L.map((x) => bagian(x, N.K[N.kel])).join("")}</body></html>`;
  // potong isi menjadi halaman F4: baris tabel tidak terbelah, kepala tabel diulang, judul kelompok ikut baris pertamanya
  function halaman(doc) {
    const p = STATE.pengaturan || {}, lg = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), L = lg ? new URL(lg, document.baseURI).href : "";
    [...doc.querySelectorAll(".sumber")].forEach((src) => {
      let no = 0, is; const baru = () => { const h = doc.createElement("section"); h.className = "hl"; h.innerHTML = `${L ? `<img class="wm" src="${e(L)}" alt="">` : ""}<div class="is"></div><div class="nk">${e(src.dataset.n)} ${++no}</div>`; src.before(h); is = h.querySelector(".is"); }, lebih = () => is.scrollHeight > is.clientHeight + 1; baru();
      [...src.children].forEach((el) => {
        is.appendChild(el); if (!lebih()) return;
        if (!el.classList.contains("pecah")) { if (is.children.length > 1) { const kl = el.previousElementSibling; baru(); if (kl && kl.classList.contains("kl")) is.appendChild(kl); is.appendChild(el); } return; }
        const R = [...el.tBodies[0].rows]; R.forEach((r) => r.remove()); let t = el, b = el.tBodies[0];
        const pindah = () => { const n = el.cloneNode(true); n.tBodies[0].textContent = ""; if (!b.rows.length) t.remove(); baru(); is.appendChild(n); t = n; b = n.tBodies[0]; };
        R.forEach((r) => { b.appendChild(r); if (!lebih() || (b.rows.length === 1 && is.children.length === 1)) return; const g = r.previousElementSibling; r.remove(); const bawa = g && g.classList.contains("gr") ? g : null; if (bawa) bawa.remove(); pindah(); if (bawa) b.appendChild(bawa); b.appendChild(r); });
      }); src.remove();
    });
  }
  const kini = () => { const k = N.K[N.kel]; if (!k) return null; return k.S.find((x) => x.s.id === N.id) || k.S[0] || null; };
  function gRapor() {
    const q = gagal(); if (q) return q; const k = N.K[N.kel], x = kini(); if (!x) return `<section class="k"><div class="bs">${pilKel()}</div>${kosong("medali", "Belum ada siswa", "Pilih kelas lain.")}</section>`; N.id = x.s.id; const n = k.S.filter((y) => y.siap).length;
    const gs = (d, t, l) => `<button class="t k" aria-label="${l}" onclick="RPA.geser(${d})">${t}</button>`;
    return `<section class="k"><div class="bs" style="margin-bottom:12px">${pilKel()}<select class="pk" aria-label="Siswa" onchange="RPA.siswa(this.value)">${opsi(k.S.map((y) => [y.s.id, y.s.nama]), x.s.id)}</select></div><div class="hd">${gs(-1, "‹", "Siswa sebelumnya")}${av(x.s.nama)}<div><h2>${e(x.s.nama)}</h2><p style="margin-top:3px"><span class="st ${x.siap ? "" : "m"}">${x.siap ? "Siap cetak" : "Belum lengkap"}</span></p></div>${gs(1, "›", "Siswa berikutnya")}</div>
      ${x.kur.length || x.ket.length ? `<p class="r" style="margin-bottom:12px">${x.kur.length ? `Belum ada: ${x.kur.map(([a, b]) => `${a.toLowerCase()}${b.length ? ` (${b.length > 3 ? b.length + " mapel" : e(b.join(", "))})` : ""}`).join(", ")}. ` : ""}${x.ket.length ? `Masih kosong: ${x.ket.join(", ")}.` : ""}</p>` : ""}
      <div class="bs"><button class="t em" onclick="RPA.cetak()">Cetak rapor ini</button><button class="t" ${n ? "" : "disabled"} onclick="RPA.cetak(1)">Cetak ${n} yang siap</button><button class="t" onclick="RPA.word()">Word</button></div></section><div class="nq-kt" id="rp-kt" style="max-width:794px"></div>`;
  }
  function pasang() {
    const w = $("rp-kt"), x = kini(); if (!w || !x) return; w.innerHTML = `<iframe title="Pratinjau rapor ${e(x.s.nama)}" sandbox="allow-same-origin" tabindex="-1" style="width:794px"></iframe>`;
    const i = w.firstChild; i.onload = () => { const d = i.contentDocument; if (d && d.querySelector(".sumber")) halaman(d); ukur(); }; i.srcdoc = dok([x]);
  }
  function ukur() { const w = $("rp-kt"), i = w && w.querySelector("iframe"); if (!i || !i.contentDocument || !i.contentDocument.body) return; const k = Math.min(1, w.clientWidth / 794), t = [...i.contentDocument.querySelectorAll(".hl")].reduce((a, h) => a + h.offsetHeight, 0) || 1245; i.style.height = t + "px"; i.style.transform = `scale(${k})`; w.style.height = Math.ceil(t * k) + "px"; } addEventListener("resize", ukur);
  function cetak(banyak) {
    const L = banyak ? N.K[N.kel].S.filter((x) => x.siap) : [kini()]; if (!L.length || !L[0]) return toast("Belum ada rapor yang siap", "warn");
    const w = window.open("", "_blank"); if (!w) return toast("Izinkan pop-up untuk mencetak atau menyimpan PDF", "err");
    try { w.document.open(); w.document.write(dok(L)); w.document.close(); halaman(w.document); const im = [...w.document.images]; Promise.race([Promise.all(im.map((m) => (m.decode ? m.decode().catch(() => {}) : 0))), new Promise((r) => setTimeout(r, 5000))]).then(() => setTimeout(() => w.print(), 200)); toast('Kertas F4. Pilih "Simpan sebagai PDF" bila ingin berkasnya', "ok"); } catch (x) { console.error(x); w.close(); toast("Rapor belum bisa dibuat: " + x.message, "err"); }
  }
  async function word() { const x = kini(); if (!x) return; try { await _rcEkspor("pkbm", N.kel, Sem(), N.th, x.s.id); toast("Berkas Word dibuat", "ok"); } catch (q) { toast("Word belum bisa dibuat: " + q.message, "err"); } }

  // ── ke halaman pengisian ──
  function ke(key) { const m = MENU.flatMap((x) => x.items).find((x) => x.key === key); if (m) showPage(m.key, m.page, m.i18n); }
  function wali(id) { populateSelect("ru-kelas", LOOKUP.kelas, "id", "nama_kelas"); qs("ru-kelas").value = id; qs("ru-semester").value = Sem(); qs("ru-tahun").value = N.th; bukaNilaiTambahan("ru"); }

  function menu() {
    if (typeof RG_IKON !== "undefined") RG_IKON[HAL] = '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 12h7M9 15.500h7M9 19h4"/>';
    const asli = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asli.apply(this, arguments);
      try {
        const nav = qs("nav-list"); if (!nav || !RG.siap || STATE.ruang !== A.RUANG || !boleh() || nav.querySelector(`[data-key="${HAL}"]`)) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === HAL ? " active" : ""); el.dataset.key = HAL; el.innerHTML = `${rgSvg(HAL)}<span>Rapor PKBM</span>`; el.onclick = buka;
        const s = nav.querySelector('[data-key="nilai-quran"]'); if (s) s.before(el); else nav.appendChild(el);
      } catch (x) { console.warn("Menu Rapor PKBM:", x); }
      return h;
    };
    if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Rapor PKBM Paket A", i: "📘", l: "Menu kiri › Penilaian & Rapor › Rapor PKBM", k: "rapor pkbm paket a leger peringkat cetak kelengkapan nilai capaian", s: () => STATE.ruang === A.RUANG && boleh(), a: buka });
  }
  if (typeof renderSidebar === "function" && typeof RG !== "undefined") menu();
  return { buka, muat, tab: (k) => { N.tab = k; gambar(); }, gantiSem: (v) => { [N.th, N.sem] = v.split("|"); muat(); }, kel: (v) => { N.kel = v; N.id = ""; gambar(); }, siswa: (v) => { N.id = v; gambar(); }, geser: (d) => { const S = N.K[N.kel].S, i = S.findIndex((x) => x.s.id === N.id); N.id = S[(i + d + S.length) % S.length].s.id; gambar(); }, lihat: (id) => { N.kel = id; N.id = ""; N.tab = "rapor"; gambar(); }, ke, wali, katrol: () => bukaKatrol(N.kel, Sem(), N.th), excel, cetak, word, _d: N, _dok: dok, _halaman: halaman };
})();
