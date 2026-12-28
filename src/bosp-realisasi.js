// ============================================================
//  REALISASI BOSP (ruang Pengelola · menu "Realisasi BOSP") — versi ikut ARKAS
//  Rencana  = Draft RKAS ketiga jenjang (sudah disamakan dengan Kertas Kerja ARKAS)
//             + honor pengelola & Kegiatan Bersama (data umum Bendahara).
//  Realisasi:
//    - rincian jenjang  → laporan jenjang sendiri (Draft RKAS → tab ✅ Realisasi):
//                         "bosp:rkas-real:<th>" per ruang { "<itemId>:<bulan>": {status, rp, tgl, ket, bukti} }
//    - honor pengelola / Kegiatan Bersama → diisi Bendahara di halaman ini:
//                         "bosp:real:<th>" (ruang "*") .d { "<Pg|Bs>:<id>:<bulan>": {n, tgl, ket, bukti, kas_id} }
//    - pemeriksaan      → "bosp:rkas-cek:<th>" (ruang "*") { "<ruang>:<itemId>:<bulan>": {status:"ok"|"perbaiki", catatan} }
//  Menggantikan versi lama yang membaca Kertas Kerja (bosp:kk).
// ============================================================
const BRL = { saring: "", status: "", cari: "", items: [], real: {}, cek: {}, lihat: [] };
const BRL_R = ["A", "Pa", "Pi"];
const _brlNama = (r) => (r === "Pg" ? "Honor Pengelola" : r === "Bs" ? "Kegiatan Bersama" : typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
const _brlWarna = (r) => ({ A: "#0f766e", Pa: "#1d4ed8", Pi: "#be185d", Pg: "#7c3aed", Bs: "#b45309" }[r] || "#475569");

async function bspBukaRealisasi(th) {
  BSP_REAL.th = BSP.th = th || BSP_REAL.th || BSP.th || _bspTahunAwal();
  if (BRL.th !== BSP.th) { BRL.th = BSP.th; const b = _rkrBulanIni(BSP.th); BSP_REAL.bulan = b < 1 ? 1 : b > 12 ? 12 : b; } // tahun berganti → bulan berjalan (atau Januari untuk tahun depan)
  const sec = _rgBukaHal("pg-real", "Realisasi BOSP", `<div class="card"><div class="rg-memuat">Memuat rencana (Draft = ARKAS) dan laporan realisasi tiap jenjang…</div></div>`);
  _brlGaya();
  try { await _brlMuat(BSP.th); }
  catch (e) { sec.innerHTML = `<div class="card">Gagal memuat: ${_bspE(e.message || e)}</div>`; return; }
  _bspGambarReal();
}
// muat rencana (Draft = ARKAS) + laporan realisasi semua jenjang untuk tahun th (dipakai Realisasi BOSP & Pemeriksaan Juknis)
async function _brlMuat(th) {
  await _bspMuatUmum(th);
  const ambil = (kunci, ruang) => supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", kunci).in("ruang_id", ruang);
  const [dr, rr, ck, rl] = await Promise.all([ambil("bosp:rkas:" + th, BRL_R), ambil(_rkrKunci(th), BRL_R), ambil(_rkrKunciCek(th), ["*"]), ambil(_bspKunciReal(th), ["*"])]);
  for (const x of [dr, rr, ck, rl]) if (x.error) throw x.error;
  const draft = Object.fromEntries(BRL_R.map((r) => [r, ((dr.data || []).find((d) => d.ruang_id === r) || {}).nilai || {}]));
  BRL.real = Object.fromEntries(BRL_R.map((r) => [r, ((rr.data || []).find((d) => d.ruang_id === r) || {}).nilai || {}]));
  BRL.cek = ((ck.data || [])[0] || {}).nilai || {};
  BSP_REAL.d = (((rl.data || [])[0] || {}).nilai || {}).d || {};
  // rincian Draft per jenjang (memakai hitungan Draft RKAS yang sama) + honor pengelola & Kegiatan Bersama
  const simpan = { gab: RK.gab, th: RK.th };
  RK.gab = draft; RK.th = th;
  try { BRL.items = BRL_R.flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis && Math.round(x.jumlah) > 0).concat(typeof _csItemUmum === "function" ? _csItemUmum() : []); }
  finally { RK.gab = simpan.gab; RK.th = simpan.th; }
  BRL.kunci = Object.fromEntries(BRL_R.map((r) => [r, typeof rkKunciInfo === "function" ? rkKunciInfo(r) : null]));
  BRL.sama = Object.fromEntries(BRL_R.map((r) => [r, !!draft[r].disamakanArkas]));
  BRL.dimuat = th; BRL.dimuatT = Date.now();
}
// ── Juknis: berapa persen pagu yang SUDAH DIBELANJAKAN untuk Buku / Honor / Pemeliharaan Sarpras ──
// Kategori memakai aturan yang sama dengan anggaran (kode kegiatan ARKAS; Honor wajib rekening 5.1.02.02.01.0013).
function _brlKat(x) {
  const u = (BSP.umum || {});
  if (x.ruang === "Pg") { const p = (u.pengelola || {})[String(x.id).replace(/^pg-/, "")] || {}; return kbKatKK({ kode: p.kode, rek: p.rek, uraian: "" }); }
  if (x.ruang === "Bs") { const m = String(x.id).match(/^kb-(.+)-(\d+)$/), k = m ? (u.bersama || {})[m[1]] || {} : {}; return kbKatKK({ kode: k.kode, rek: ((k.rincian || [])[m ? +m[2] : 0] || {}).rek || "", uraian: "" }); }
  return typeof kbKatDraft === "function" ? kbKatDraft(x) : "";
}
function brlIsiJuknis(items) {
  return (items || []).map((x) => {
    let real = 0; for (let m = 1; m <= 12; m++) real += _brlBaris(x, m).real;
    return { ruang: x.ruang, kat: _brlKat(x), nilai: Number(x.jumlah) || 0, real, uraian: x.uraian };
  }).filter((x) => x.kat);
}
// ringkasan realisasi per kategori & ruang untuk panel Juknis di Rancangan BOSP; dimuat sekali di latar belakang
function brlJuknisReal(th) {
  if (BRL.dimuat === th && BRL.items) {
    const isi = brlIsiJuknis(BRL.items), o = { kat: {}, ruang: {}, total: 0 };
    BRL.items.forEach((x) => { for (let m = 1; m <= 12; m++) o.total += _brlBaris(x, m).real; });
    isi.forEach((x) => { const r = x.ruang === "Bs" ? "Pg" : x.ruang; o.kat[x.kat] = (o.kat[x.kat] || 0) + x.real; (o.ruang[x.kat] = o.ruang[x.kat] || {})[r] = (o.ruang[x.kat][r] || 0) + x.real; });
    return o;
  }
  if (BRL.memuatJk !== th) {
    BRL.memuatJk = th;
    _brlMuat(th).then(() => { if (STATE.currentPage === "pg-bosp" && typeof _bspGambarGab === "function") _bspGambarGab(); }).catch(() => {});
  }
  return null;
}
// satu rincian pada bulan m → { rencana, real, st, bukti, tgl, ket, oleh, cek, kunci }
function _brlBaris(x, m) {
  const th = BSP.th, rencana = Number((x.perBulan || {})[m]) || 0, umum = x.ruang === "Pg" || x.ruang === "Bs";
  const kunci = umum ? `${x.ruang}:${x.id}:${m}` : `${x.id}:${m}`, cekK = umum ? kunci : `${x.ruang}:${kunci}`;
  if (umum) {
    const d = BSP_REAL.d[kunci] || {};
    const st = Number(d.n) ? "sudah" : d.status === "batal" ? "batal" : rkrStatus(null, m, th);
    return { rencana, real: Number(d.n) || 0, st, bukti: d.bukti || {}, tgl: d.tgl, ket: d.ket, oleh: d.oleh, t: d.t, cek: BRL.cek[cekK], kunci, cekK, umum };
  }
  const r = (BRL.real[x.ruang] || {})[kunci] || {}, st = rkrStatus(r, m, th);
  return { rencana, real: st === "sudah" ? Number(r.rp) || 0 : 0, st, bukti: r.bukti || {}, tgl: r.tgl, ket: r.ket, oleh: r.oleh, t: r.t, cek: BRL.cek[cekK], kunci, cekK, umum };
}
const _brlAdaNota = (b) => !!((b.bukti || {}).nota || []).length;
function _brlRingkas(items, m) {
  const o = { n: 0, rencana: 0, real: 0, sudah: 0, batal: 0, tunda: 0, telat: 0, belum: 0, tanpaNota: 0, diperiksa: 0 };
  items.forEach((x) => { const b = _brlBaris(x, m); if (!b.rencana) return; o.n++; o.rencana += b.rencana; o.real += b.real; o[b.st]++; if (b.st === "sudah" && !_brlAdaNota(b)) o.tanpaNota++; if (b.cek && b.cek.status === "ok") o.diperiksa++; });
  o.selesai = o.sudah + o.batal; return o;
}
const _brlSetahun = (items) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => _brlRingkas(items, m));

function _bspGambarReal() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pg-real") return;
  const th = BSP.th, bln = BSP_REAL.bulan, bend = bspBendahara(), pantau = typeof _rkBolehLihatSemua === "function" && _rkBolehLihatSemua();
  const semua = BRL.items, perR = [...BRL_R, "Pg", "Bs"].filter((r) => semua.some((x) => x.ruang === r));
  const tahun = _brlSetahun(semua), jml = (arr, f) => arr.reduce((a, o) => a + o[f], 0);
  const renTot = jml(tahun, "rencana"), reaTot = jml(tahun, "real");
  const T1 = tahun.slice(0, 6), reaT1 = jml(T1, "real"), pagu = Number(((BSP.umum || {}).pagu || {}).total) || 0;
  const dana1 = pagu ? pagu / 2 : jml(T1, "rencana"), p1 = dana1 ? (reaT1 / dana1) * 100 : 0;
  const sisaHari = Math.ceil((new Date(th, 6, 31) - new Date()) / 864e5), sekarang = _rkrBulanIni(th);
  const telatTot = jml(tahun, "telat"), notaTot = jml(tahun, "tanpaNota");
  const maks = Math.max(1, ...tahun.map((o) => Math.max(o.rencana, o.real)));
  const sipT = { ren: 0, rea: 0 }, nonT = { ren: 0, rea: 0 };
  semua.forEach((x) => { const t = brlSiplah(x) ? sipT : nonT; for (let m = 1; m <= 12; m++) { const b = _brlBaris(x, m); if (b.rencana) { t.ren += b.rencana; t.rea += b.real; } } });
  const pct = (a, b) => (b ? (a / b) * 100 : 0), rp = (n) => "Rp " + _rkRp(n);
  // daftar rincian bulan terpilih
  const cari = (BRL.cari || "").toLowerCase();
  const daftar = semua.filter((x) => (!BRL.saring || x.ruang === BRL.saring) && Number((x.perBulan || {})[bln]))
    .map((x) => ({ x, b: _brlBaris(x, bln) }))
    .filter(({ x, b }) => !BRL.status || (BRL.status === "telat" ? b.st === "telat" : BRL.status === "nota" ? b.st === "sudah" && !_brlAdaNota(b) : BRL.status === "periksa" ? (b.st === "sudah" || b.st === "batal") && !(b.cek && b.cek.status === "ok") : BRL.status === "selesai" ? b.st === "sudah" || b.st === "batal" : true))
    .filter(({ x }) => !BRL.cara || (BRL.cara === "s") === brlSiplah(x))
    .filter(({ x }) => !cari || `${x.uraian} ${x.kelNama} ${(x.ark || {}).k || ""} ${(x.ark || {}).u || ""}`.toLowerCase().includes(cari))
    .sort((a, b) => perR.indexOf(a.x.ruang) - perR.indexOf(b.x.ruang) || String((a.x.ark || {}).k || "~").localeCompare(String((b.x.ark || {}).k || "~")));
  const oB = _brlRingkas(semua.filter((x) => !BRL.saring || x.ruang === BRL.saring), bln);
  sec.innerHTML = `<div class="brl">
    <div class="brl-hero">
      <div class="brl-hero-ikon">📊</div>
      <div class="brl-hero-teks"><span>BOP Kesetaraan Reguler · Ruang Pengelola</span><h2>Realisasi BOSP ${th}</h2>
        <p>Rencana diambil dari <b>Draft RKAS yang sudah sama dengan ARKAS</b>. Realisasi &amp; nota dilaporkan tiap jenjang lewat Draft RKAS → tab <b>✅ Realisasi</b>; honor pengelola &amp; kegiatan bersama diisi Bendahara di sini.</p>
        <div class="brl-chip"><label>📅 Tahun <select onchange="bspBukaRealisasi(+this.value)">${[th - 1, th, th + 1].map((y) => `<option ${y === th ? "selected" : ""}>${y}</option>`).join("")}</select></label>
          ${BRL_R.map((r) => `<span style="--rw:${_brlWarna(r)}">${BRL.kunci[r] ? "🔒" : "🔓"} ${_bspE(_brlNama(r))}${BRL.sama[r] ? " · ✅ = ARKAS" : ""}</span>`).join("")}</div></div>
      <div class="brl-hero-aksi"><button class="btn btn-sm brl-b-putih" onclick="bspBukaRealisasi(BSP.th)">↻ Perbarui</button><button class="btn btn-sm brl-b-hijau" onclick="brlCetak()">🖨️ Cetak PDF per Jenjang</button><button class="btn btn-sm brl-b-putih" onclick="bspUnduhReal()">📥 Unduh Excel</button>
        ${typeof rkrBukaPantau === "function" ? `<button class="btn btn-sm brl-b-putih" onclick="rkrBukaPantau(BSP.th)">📣 Pengingat WA &amp; Bahan Kunjungan</button>` : ""}</div>
    </div>
    <div class="brl-angka">
      <div class="brl-k" style="--kw:#0f766e"><span>💰 Pagu PKBM</span><b>${rp(pagu)}</b><small>rencana ${rp(renTot)}${pagu && Math.round(pagu) !== Math.round(renTot) ? ` · selisih ${rp(pagu - renTot)}` : " · pas dengan pagu"}</small></div>
      <div class="brl-k" style="--kw:#16a34a"><span>✅ Realisasi Setahun</span><b>${rp(reaTot)}</b><small>${pct(reaTot, renTot).toFixed(1)}% dari rencana · sisa ${rp(renTot - reaTot)}</small><i class="brl-bar"><u style="width:${Math.min(100, pct(reaTot, renTot))}%"></u></i></div>
      <div class="brl-k ${p1 >= 50 ? "ok" : "awas"}" style="--kw:${p1 >= 50 ? "#16a34a" : "#d97706"}"><span>🎯 Tahap I (Jan–Jun)</span><b>${p1.toFixed(1)}%</b><small>${p1 >= 50 ? "✓ sudah ≥ 50% — syarat Tahap II" : `perlu ${rp(Math.max(0, dana1 / 2 - reaT1))} lagi untuk 50%`}${sisaHari > 0 && sisaHari < 200 ? ` · lapor ≤ 31 Juli (${sisaHari} hari)` : ""}</small><i class="brl-bar"><u style="width:${Math.min(100, p1)}%"></u><em style="left:50%"></em></i></div>
      <div class="brl-k" style="--kw:#2563eb"><span>🛒 SIPLah · 🧾 Non-SIPLah</span><b>${rp(sipT.rea)} <small>· ${rp(nonT.rea)}</small></b><small>rencana SIPLah ${rp(sipT.ren)} · non ${rp(nonT.ren)}</small><i class="brl-bar"><u style="width:${pct(sipT.ren, renTot)}%;background:#2563eb"></u></i></div>
      <div class="brl-k ${telatTot || notaTot ? "awas" : "ok"}" style="--kw:${telatTot ? "#dc2626" : notaTot ? "#d97706" : "#16a34a"}"><span>⏰ Perlu Ditindaklanjuti</span><b>${telatTot} <small>belum lapor</small></b><small>${notaTot} kegiatan belum ada nota</small></div>
    </div>
    ${typeof kbHtmlJuknis === "function" ? kbHtmlJuknis(brlIsiJuknis(semua), pagu, { judul: "— Anggaran &amp; Sudah Dibelanjakan", tot: renTot, real: true, totReal: reaTot, catatan: `Persen dihitung dari Total Pagu PKBM. Hanya kode kegiatan &amp; rekening sesuai juknis yang dihitung (Honor: 07.12.01–07.12.04 rekening ${BSP_ATURAN.honor.rek}). 🧾 Sudah dibelanjakan = rincian yang dilaporkan “sudah” di Realisasi.` }) : ""}
    <div class="brl-jenjang">${perR.map((r) => { const it = semua.filter((x) => x.ruang === r), t = _brlSetahun(it), ren = jml(t, "rencana"), rea = jml(t, "real"), tl = jml(t, "telat"), nt = jml(t, "tanpaNota"); return `<button class="brl-j ${BRL.saring === r ? "aktif" : ""}" style="--rw:${_brlWarna(r)}" onclick="BRL.saring=BRL.saring==='${r}'?'':'${r}';_bspGambarReal()">
        <div class="brl-j-atas"><b>${_bspE(_brlNama(r))}</b>${BRL.kunci[r] ? `<em title="Draft dikunci">🔒</em>` : ""}</div>
        <div class="brl-j-angka"><span>${rp(rea)}</span><small>dari ${rp(ren)}</small></div>
        <i class="brl-bar"><u style="width:${Math.min(100, pct(rea, ren))}%"></u></i>
        <div class="brl-j-kaki"><span>${pct(rea, ren).toFixed(0)}%</span>${tl ? `<span class="merah">⏰ ${tl}</span>` : ""}${nt ? `<span class="oranye">🧾 ${nt}</span>` : ""}${!tl && !nt ? `<span class="hijau">✓ tertib</span>` : ""}</div></button>`; }).join("")}</div>
    <div class="card brl-grafik-kartu"><div class="brl-grafik-judul"><b>📈 Rencana vs Realisasi per Bulan</b><span><i class="ren"></i>Rencana <i class="rea"></i>Realisasi</span></div>
      <div class="brl-grafik">${tahun.map((o, i) => { const m = i + 1, w = !o.n ? "kosong" : o.selesai === o.n ? (o.tanpaNota ? "kurang" : "ok") : o.telat ? "telat" : m > sekarang ? "nanti" : "sebagian"; return `<button class="${m === bln ? "aktif" : ""} st-${w}" onclick="BSP_REAL.bulan=${m};_bspGambarReal()" title="${BSP_BULAN[i]}: rencana ${rp(o.rencana)}, realisasi ${rp(o.real)}">
        <span class="brl-batang"><i class="ren" style="height:${(o.rencana / maks) * 100}%"></i><i class="rea" style="height:${(o.real / maks) * 100}%"></i></span>
        <small>${BSP_BULAN[i].slice(0, 3)}</small><em>${o.n ? `${o.selesai}/${o.n}` : "—"}</em></button>`; }).join("")}</div>
      <div class="brl-legenda"><span><i class="ok"></i>Lengkap</span><span><i class="sebagian"></i>Sebagian</span><span><i class="telat"></i>Ada yang belum lapor</span><span><i class="kurang"></i>Nota belum lengkap</span><span><i class="nanti"></i>Belum waktunya</span></div></div>
    <div class="brl-saring">
      <div class="brl-saring-judul"><b>${BSP_BULAN[bln - 1]} ${th}</b><span>${oB.selesai}/${oB.n} selesai · rencana ${rp(oB.rencana)} · realisasi ${rp(oB.real)}</span></div>
      <div class="brl-saring-alat">
        <select onchange="BRL.saring=this.value;_bspGambarReal()"><option value="">Semua jenjang</option>${perR.map((r) => `<option value="${r}" ${BRL.saring === r ? "selected" : ""}>${_bspE(_brlNama(r))}</option>`).join("")}</select>
        <select onchange="BRL.status=this.value;_bspGambarReal()">${[["", "Semua status"], ["telat", "⏰ Belum dilaporkan"], ["nota", "🧾 Nota belum ada"], ["periksa", "🔎 Belum diperiksa"], ["selesai", "✅ Sudah selesai"]].map(([v, n]) => `<option value="${v}" ${BRL.status === v ? "selected" : ""}>${n}</option>`).join("")}</select>
        <select onchange="BRL.cara=this.value;_bspGambarReal()">${[["", "Semua cara belanja"], ["s", "🛒 SIPLah"], ["n", "🧾 Non-SIPLah"]].map(([v, n]) => `<option value="${v}" ${(BRL.cara || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
        <input id="brl-cari" placeholder="🔍 Cari barang / kode ARKAS…" value="${_bspE(BRL.cari || "")}" oninput="BRL.cari=this.value;clearTimeout(BRL.tCari);BRL.tCari=setTimeout(()=>{_bspGambarReal();const i=qs('brl-cari');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},350)">
      </div></div>
    <div class="brl-daftar">${daftar.map(({ x, b }) => _brlKartu(x, b, bln, bend, pantau)).join("") || `<div class="brl-kosong">📭 Tidak ada rincian${BRL.status || cari ? " yang cocok dengan saringan" : ""} di bulan ${BSP_BULAN[bln - 1]}.</div>`}</div>
  </div>`;
}
function _brlKartu(x, b, m, bend, pantau) {
  const [ik, lbl, w] = RKR_STATUS[b.st] || RKR_STATUS.belum, ark = x.ark || {}, lebih = b.st === "sudah" && b.real > b.rencana;
  const bukti = Object.entries(RKR_BUKTI).map(([j, d]) => { const n = (b.bukti[j] || []).length; return n ? `<button class="ada" onclick="brlLihat('${x.ruang}','${b.kunci}','${j}')">${d.ikon} ${d.label}${n > 1 ? " ×" + n : ""}</button>` : j === "nota" && b.st === "sudah" ? `<span class="kurang">🧾 Nota belum ada</span>` : ""; }).join("");
  const tgl = b.tgl ? new Date(b.tgl + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
  return `<div class="brl-kartu st-${b.st}" style="--st:${w};--rw:${_brlWarna(x.ruang)}">
    <div class="brl-kartu-atas">
      <span class="brl-ruang">${_bspE(_brlNama(x.ruang))}</span>
      ${ark.k ? `<span class="brl-ark" title="${_bspE(ark.u || "")}"><b>${_bspE(ark.k)}</b>${_bspE(ark.u || "")}</span>` : ""}
      <span class="brl-st">${ik} ${lbl}</span>
    </div>
    <div>${brlSiplahLencana(x, bend && !b.umum)}</div>
    <div class="brl-kartu-isi">
      <div class="brl-nama"><b>${_bspE(String(x.uraian || x.kelNama || "—").trim())}</b><small>${_bspE(x.kelNama || "")}${x.vol ? ` · ${_rkTampil ? _rkTampil(Number(x.vol)) : x.vol} ${_bspE(x.sat || "")} × ${_rkRp(x.harga)}` : ""}</small></div>
      <div class="brl-nilai"><span>Rencana<b>Rp ${_rkRp(b.rencana)}</b></span><span>Realisasi<b class="${lebih ? "merah" : b.real ? "hijau" : ""}">${b.st === "sudah" ? "Rp " + _rkRp(b.real) : "—"}</b></span>${b.st === "sudah" ? `<span>Selisih<b class="${lebih ? "merah" : ""}">Rp ${_rkRp(b.rencana - b.real)}</b></span>` : ""}</div>
    </div>
    ${b.ket || tgl ? `<div class="brl-ket">${tgl ? `📅 ${_bspE(tgl)} ` : ""}${b.ket ? `📝 ${_bspE(b.ket)}` : ""}</div>` : ""}
    ${bukti ? `<div class="brl-bukti">${bukti}</div>` : ""}
    ${b.cek ? `<div class="brl-cek ${b.cek.status}">${b.cek.status === "ok" ? "✔️ Sudah diperiksa" : "⚠️ Perlu perbaikan"} · ${_bspE(b.cek.oleh || "Pengelola")}${b.cek.catatan ? `: <i>${_bspE(b.cek.catatan)}</i>` : ""}</div>` : ""}
    <div class="brl-aksi">
      ${b.oleh ? `<small class="brl-oleh">Dilaporkan ${_bspE(b.oleh)}${b.t ? " · " + new Date(b.t).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : ""}</small>` : ""}
      ${b.umum && bend ? `<button class="btn btn-sm brl-b-ungu" onclick="brlIsiUmum('${b.kunci}')">${b.st === "sudah" ? "✏️ Ubah" : "📝 Isi Realisasi"}</button>` : ""}
      ${!b.umum ? `<button class="btn btn-sm btn-outline" onclick="brlBukaJenjang('${x.ruang}',${m})">📂 Laporan ${_bspE(_brlNama(x.ruang))}</button>` : ""}
      ${pantau && (b.st === "sudah" || b.st === "batal") ? `<button class="btn btn-sm brl-b-hijau-l" onclick="brlCek('${b.cekK}','ok')">✔️ Diperiksa</button><button class="btn btn-sm brl-b-merah-l" onclick="brlCek('${b.cekK}','perbaiki')">⚠️ Perbaiki</button>` : ""}
    </div>
  </div>`;
}
// ── lihat bukti ──
function brlLihat(ruang, kunci, jenis) {
  const umum = ruang === "Pg" || ruang === "Bs", d = umum ? BSP_REAL.d[kunci] || {} : (BRL.real[ruang] || {})[kunci] || {};
  const daftar = (d.bukti || {})[jenis] || []; if (!daftar.length) return;
  if (daftar.length === 1) return rkrLihat(daftar[0]);
  BRL.lihat = daftar;
  openModal(`<h3>${RKR_BUKTI[jenis].ikon} ${RKR_BUKTI[jenis].label}</h3>${daftar.map((x, i) => `<div style="padding:8px 0;border-bottom:1px dashed var(--border-soft)"><a href="#" onclick="event.preventDefault();rkrLihat(BRL.lihat[${i}])">${_bspE(x.nama)}</a></div>`).join("")}`);
}
// ── buka laporan jenjang (Draft RKAS jenjang → tab Realisasi, bulan ini) ──
async function brlBukaJenjang(r, m) {
  if (typeof rkBuka !== "function") return;
  await rkBuka(BSP.th, r);
  RK.tab = "real"; RKR.bln = m; RKR.thBln = BSP.th; RKR.pantau = null; _rkGambar();
}
// ── tandai diperiksa / perlu perbaikan ──
async function brlCek(cekK, status) {
  if (!(typeof _rkBolehLihatSemua === "function" && _rkBolehLihatSemua())) return;
  let catatan = "";
  if (status === "perbaiki") { catatan = (await promptTema("Apa yang perlu diperbaiki? (mis. nota buram, nominal tidak sesuai)", "", { judul: "Perlu Perbaikan", ikon: "⚠️", teksOk: "Kirim Catatan" })) || ""; if (!catatan.trim()) return; }
  const isi = { status, catatan: catatan.trim(), oleh: STATE.guruNama || "", t: Date.now() };
  try { await _bspGabungUmum(_rkrKunciCek(BSP.th), { [cekK]: isi }); BRL.cek[cekK] = isi; _bspGambarReal(); toast(status === "ok" ? "Ditandai sudah diperiksa ✔️" : "Catatan perbaikan dikirim ⚠️", "ok"); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
// ── Bendahara: isi realisasi honor pengelola / Kegiatan Bersama (+ nota) ──
function brlIsiUmum(kunci) {
  if (!bspBendahara()) return;
  const [ruang, id, mS] = kunci.split(":"), m = Number(mS), x = BRL.items.find((y) => y.ruang === ruang && y.id === id); if (!x) return;
  const d = BSP_REAL.d[kunci] || {}, rencana = Number((x.perBulan || {})[m]) || 0;
  BRL.edit = { kunci, x, m, bukti: JSON.parse(JSON.stringify(d.bukti || {})), kas_id: d.kas_id || null };
  const tgl = d.tgl || `${BSP.th}-${String(m).padStart(2, "0")}-${new Date().getMonth() + 1 === m ? String(new Date().getDate()).padStart(2, "0") : "01"}`;
  openModal(`<div class="rkr-modal"><h3>📝 Realisasi ${_bspE(_brlNama(ruang))}</h3>
    <div class="rkx-jd-info"><b>${_bspE(x.uraian)}</b><span>${BSP_BULAN[m - 1]} ${BSP.th} · rencana <b>Rp ${_rkRp(rencana)}</b>${x.ark && x.ark.k ? ` · ARKAS ${_bspE(x.ark.k)}` : ""}</span></div>
    <div class="rkr-dua"><div class="field"><label>Nominal Realisasi (Rp)</label><input id="brl-n" class="input" inputmode="numeric" oninput="_rkFormatKetik(this)" value="${_rkTampil(Math.round(Number(d.n) || rencana))}"></div>
      <div class="field"><label>Tanggal</label><input id="brl-tgl" class="input" type="date" value="${_bspE(tgl)}"></div></div>
    <div class="field"><label>Keterangan <small>(no. bukti, penerima, dll.)</small></label><input id="brl-ket" class="input" value="${_bspE(d.ket || "")}" placeholder="mis. Kwitansi no. 12 / transfer BSI"></div>
    <button class="btn btn-sm btn-ghost" style="margin:-4px 0 8px" onclick="brlDariKas()">💳 Ambil dari Kas Bendahara</button>
    <div class="rkr-unggah" id="brl-unggah">${_brlHtmlUnggah()}</div>
    <div style="display:flex;gap:10px;margin-top:14px">${d.n ? `<button class="btn btn-ghost" onclick="brlHapusUmum()">🗑 Kosongkan</button>` : ""}<button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="brlSimpanUmum()">💾 Simpan</button></div></div>`);
}
function _brlHtmlUnggah() {
  const b = BRL.edit.bukti;
  return Object.entries(RKR_BUKTI).map(([j, d]) => `<div class="rkr-u"><div><b>${d.ikon} ${d.label}</b><small>${j === "nota" ? "disarankan" : "opsional"}</small></div>
    <div class="rkr-u-daftar">${(b[j] || []).map((f, i) => `<span><a href="#" onclick="event.preventDefault();rkrLihat(BRL.edit.bukti['${j}'][${i}])">${_bspE(f.nama.length > 28 ? f.nama.slice(0, 26) + "…" : f.nama)}</a><button title="Lepas" onclick="BRL.edit.bukti['${j}'].splice(${i},1);qs('brl-unggah').innerHTML=_brlHtmlUnggah()">✕</button></span>`).join("")}
      <button class="rkr-tambah" onclick="brlUnggah('${j}')">＋ ${j === "foto" ? "Foto" : "Berkas"}</button></div></div>`).join("");
}
async function brlUnggah(jenis) {
  const d = RKR_BUKTI[jenis], E = BRL.edit; if (!E) return;
  const f = await arsipPilihBerkas(jenis === "foto" ? "image/*" : "image/*,application/pdf"); if (!f) return;
  try {
    if (typeof setGlobalLoading === "function") setGlobalLoading(true, `Mengunggah ${d.label.toLowerCase()} ke Arsip Drive…`);
    const h = await arsipUnggah(f, { jalur: ["03 BOSP", String(BSP.th), d.folder, String(E.m).padStart(2, "0") + " " + BSP_BULAN[E.m - 1], "Pengelola PKBM"], nama: arsipNamaBerkas([d.label.split(" ")[0], "Pengelola", E.x.uraian]), ket: `Realisasi BOSP ${BSP.th} · ${_brlNama(E.x.ruang)} · ${E.x.uraian}` });
    (E.bukti[jenis] = E.bukti[jenis] || []).push({ id: h.id, url: h.url, nama: h.nama, t: Date.now() });
    const el = qs("brl-unggah"); if (el) el.innerHTML = _brlHtmlUnggah();
    toast(`${d.label} terunggah ✓ — tekan Simpan`, "ok");
  } catch (e) { toast("Gagal mengunggah: " + (e.message || e), "err"); }
  finally { if (typeof setGlobalLoading === "function") setGlobalLoading(false); }
}
async function brlSimpanUmum() {
  const E = BRL.edit; if (!E) return;
  const n = _rkAngka(qs("brl-n").value); if (!n) { toast("Isi nominal realisasi", "warn"); return; }
  await bspSimpanReal(E.kunci, { n, tgl: qs("brl-tgl").value || null, ket: (qs("brl-ket").value || "").trim(), bukti: E.bukti, kas_id: E.kas_id || null });
  closeModal(); toast("✅ Realisasi tersimpan", "ok");
}
async function brlHapusUmum() {
  const E = BRL.edit; if (!E) return;
  if (!(await konfirmasiTema("Kosongkan realisasi rincian ini?", { ikon: "🗑️", judul: "Kosongkan Realisasi", teksYa: "Ya, Kosongkan" }))) return;
  await bspSimpanReal(E.kunci, { n: 0, tgl: null, ket: "", bukti: {}, kas_id: null }); closeModal();
}
async function brlDariKas() {
  const E = BRL.edit; if (!E) return;
  const ym = `${BSP.th}-${String(E.m).padStart(2, "0")}`, el = qs("brl-unggah");
  try {
    const r = await supaSemua.from("kas_transaksi").select("id,tanggal,nominal,keterangan,pihak,nomor_bukti,ruang_id").eq("dihapus", false).eq("jenis", "keluar").gte("tanggal", ym + "-01").lte("tanggal", ym + "-31").order("tanggal");
    if (r.error) throw r.error;
    BRL.kas = r.data || [];
    if (!BRL.kas.length) { toast("Tidak ada pengeluaran Kas di bulan ini", "warn"); return; }
    el.insertAdjacentHTML("beforebegin", `<div class="bsp-pilihan" id="brl-kas" style="max-height:220px;overflow:auto;margin-bottom:8px">${BRL.kas.map((t, i) => `<button class="bsp-opsi" onclick="brlPakaiKas(${i})"><span class="bsp-jenis-chip" style="--jw:#16a34a">${_bspE(t.tanggal)}</span><span><b>${bspRp(t.nominal)}</b><small>${_bspE([t.keterangan, t.pihak, t.nomor_bukti].filter(Boolean).join(" · "))}</small></span></button>`).join("")}</div>`);
  } catch (e) { toast("Gagal memuat Kas: " + (e.message || e), "err"); }
}
function brlPakaiKas(i) {
  const t = (BRL.kas || [])[i]; if (!t || !BRL.edit) return;
  qs("brl-n").value = _rkTampil(Number(t.nominal) || 0); qs("brl-tgl").value = t.tanggal; qs("brl-ket").value = [t.nomor_bukti, t.keterangan || t.pihak].filter(Boolean).join(" · ");
  BRL.edit.kas_id = t.id; const k = qs("brl-kas"); if (k) k.remove();
}
// ── Excel: semua rincian × bulan ──
function bspUnduhReal() {
  const baris = [];
  for (let m = 1; m <= 12; m++) BRL.items.forEach((x) => {
    const b = _brlBaris(x, m); if (!b.rencana) return;
    baris.push({ Bulan: BSP_BULAN[m - 1], Jenjang: _brlNama(x.ruang), "Kode Kegiatan ARKAS": (x.ark || {}).k || "", "Barang ARKAS (SSH/SBU)": (x.ark || {}).u || "", "Uraian Draft": String(x.uraian || "").trim(), Kelompok: x.kelNama || "", "Cara Belanja": brlSiplah(x) ? "SIPLah" : "Non-SIPLah",
      Rencana: Math.round(b.rencana), Realisasi: Math.round(b.real), Selisih: Math.round(b.rencana - b.real), Status: (RKR_STATUS[b.st] || [])[1] || b.st, Tanggal: b.tgl || "", Keterangan: b.ket || "",
      "Nota": ((b.bukti.nota || []).map((f) => f.url || f.nama)).join("\n"), "Foto": ((b.bukti.foto || []).map((f) => f.url || f.nama)).join("\n"), Diperiksa: b.cek ? (b.cek.status === "ok" ? "Sudah" : "Perlu perbaikan: " + (b.cek.catatan || "")) : "" });
  });
  const wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(baris.length ? baris : [{ Keterangan: "(kosong)" }]);
  ws["!cols"] = [10, 16, 12, 40, 34, 22, 12, 13, 13, 13, 18, 11, 30, 40, 40, 22].map((w) => ({ wch: w }));
  XLSX.utils.book_append_sheet(wb, ws, "Realisasi " + BSP.th);
  const rek = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => { const o = _brlRingkas(BRL.items, m); return { Bulan: BSP_BULAN[m - 1], Kegiatan: o.n, Selesai: o.selesai, "Belum Dilaporkan": o.telat, "Tanpa Nota": o.tanpaNota, Rencana: Math.round(o.rencana), Realisasi: Math.round(o.real), "% Realisasi": o.rencana ? Math.round((o.real / o.rencana) * 1000) / 10 : 0 }; });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rek), "Rekap Bulanan");
  XLSX.writeFile(wb, `Realisasi BOP Kesetaraan ${BSP.th} - PKBM Al-Umm.xlsx`);
}

function _brlGaya() {
  if (document.getElementById("brl-gaya")) return;
  const s = document.createElement("style"); s.id = "brl-gaya";
  s.textContent = `
.brl{display:flex;flex-direction:column;gap:12px;animation:fadeInUp .35s ease both}
.brl-hero{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;padding:18px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#064e3b,#0f766e 55%,#0d9488);box-shadow:0 8px 22px rgba(15,118,110,.28)}
.brl-hero-ikon{width:48px;height:48px;flex:none;display:grid;place-items:center;border-radius:14px;background:rgba(255,255,255,.16);font-size:24px}
.brl-hero-teks{flex:1;min-width:240px}.brl-hero-teks>span{font-size:10.5px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#fde68a}
.brl-hero h2{margin:2px 0 4px;font-size:23px;color:#fff}.brl-hero p{margin:0 0 10px;font-size:12.5px;line-height:1.5;color:rgba(255,255,255,.88);max-width:640px}.brl-hero p b{color:#fff}
.brl-chip{display:flex;flex-wrap:wrap;gap:6px}.brl-chip>*{display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.2);color:#fff}
.brl-chip select{background:transparent;border:0;color:#fff;font:inherit;font-weight:700}.brl-chip select option{color:#111}
.brl-hero-aksi{display:flex;flex-direction:column;gap:6px}
.brl-b-putih{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.3)}.brl-b-hijau{background:#fde68a;color:#064e3b;border:0;font-weight:700}
.brl-b-ungu{background:rgba(124,58,237,.1);color:#7c3aed;border:1px solid rgba(124,58,237,.22)}
.brl-b-hijau-l{background:rgba(5,150,105,.1);color:#047857;border:1px solid rgba(5,150,105,.22)}.brl-b-merah-l{background:rgba(220,38,38,.08);color:#b91c1c;border:1px solid rgba(220,38,38,.2)}
.brl-angka{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.brl-k{position:relative;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,color-mix(in srgb,var(--kw) 12%,transparent),var(--surface,#fff));border:1px solid color-mix(in srgb,var(--kw) 25%,transparent)}
.brl-k>span{display:block;font-size:12px;font-weight:700;color:var(--kw)}.brl-k>b{display:block;font-size:20px;margin:2px 0;color:var(--text-primary,#0f172a)}.brl-k>b small{font-size:12px;font-weight:600;color:var(--text-secondary)}
.brl-k>small{display:block;font-size:11.5px;color:var(--text-secondary,#64748b);line-height:1.4}
.brl-bar{position:relative;display:block;height:7px;border-radius:9px;background:rgba(100,116,139,.15);margin-top:7px;overflow:visible}.brl-bar u{display:block;height:100%;border-radius:9px;background:var(--kw,var(--rw,#16a34a))}
.brl-bar em{position:absolute;top:-3px;width:2px;height:13px;background:#334155}
.brl-jenjang{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
.brl-j{text-align:left;padding:11px 12px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--border-soft,#e2e8f0);border-top:4px solid var(--rw);cursor:pointer;transition:transform .15s,box-shadow .15s}
.brl-j:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,.07)}.brl-j.aktif{box-shadow:0 0 0 2px var(--rw)}
.brl-j-atas{display:flex;justify-content:space-between;font-size:13px}.brl-j-angka span{display:block;font-size:16px;font-weight:800;color:var(--rw)}.brl-j-angka small{font-size:11px;color:var(--text-secondary)}
.brl-j .brl-bar u{background:var(--rw)}.brl-j-kaki{display:flex;gap:8px;font-size:11.5px;margin-top:6px;font-weight:700}.brl-j-kaki .merah{color:#dc2626}.brl-j-kaki .oranye{color:#d97706}.brl-j-kaki .hijau{color:#16a34a}
.brl-grafik-kartu{padding:14px}.brl-grafik-judul{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:13px;margin-bottom:8px}
.brl-grafik-judul i{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 4px 0 10px;vertical-align:-1px}.brl-grafik-judul i.ren,.brl-batang i.ren{background:#cbd5e1}.brl-grafik-judul i.rea,.brl-batang i.rea{background:#16a34a}
.brl-grafik{display:grid;grid-template-columns:repeat(12,1fr);gap:4px}
.brl-grafik button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border-radius:10px;border:1px solid transparent;background:transparent;cursor:pointer}
.brl-grafik button.aktif{background:rgba(15,118,110,.08);border-color:rgba(15,118,110,.35)}
.brl-batang{display:flex;align-items:flex-end;gap:2px;height:110px;width:100%;justify-content:center}.brl-batang i{width:38%;max-width:16px;border-radius:4px 4px 0 0;min-height:2px;transition:height .4s}
.brl-grafik small{font-size:11px;font-weight:700}.brl-grafik em{font-style:normal;font-size:10.5px;padding:1px 6px;border-radius:999px;color:#fff;background:#94a3b8}
.brl-grafik .st-ok em,.brl-legenda .ok{background:#16a34a}.brl-grafik .st-sebagian em,.brl-legenda .sebagian{background:#0ea5e9}.brl-grafik .st-telat em,.brl-legenda .telat{background:#dc2626}.brl-grafik .st-kurang em,.brl-legenda .kurang{background:#d97706}.brl-grafik .st-nanti em,.brl-legenda .nanti{background:#94a3b8}.brl-grafik .st-kosong em{background:transparent;color:var(--text-secondary)}
.brl-legenda{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:var(--text-secondary);margin-top:8px}.brl-legenda i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
.brl-saring{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;position:sticky;top:0;z-index:2;padding:10px 12px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--border-soft,#e2e8f0)}
.brl-saring-judul b{font-size:16px;margin-right:8px}.brl-saring-judul span{font-size:12px;color:var(--text-secondary)}
.brl-saring-alat{display:flex;flex-wrap:wrap;gap:6px}.brl-saring-alat select,.brl-saring-alat input{padding:6px 10px;border-radius:10px;border:1px solid var(--border-soft,#e2e8f0);background:var(--bg,#fff);color:var(--text-primary);font-size:12.5px}.brl-saring-alat input{min-width:200px}
.brl-daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
.brl-kartu{display:flex;flex-direction:column;gap:7px;padding:12px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--border-soft,#e2e8f0);border-left:4px solid var(--st)}
.brl-kartu-atas{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.brl-ruang{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;color:var(--rw);background:color-mix(in srgb,var(--rw) 12%,transparent)}
.brl-ark{flex:1;min-width:0;font-size:11px;color:#6d28d9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.brl-ark b{font-family:ui-monospace,Consolas,monospace;background:rgba(124,58,237,.1);padding:1px 5px;border-radius:5px;margin-right:4px}
.brl-st{margin-left:auto;font-size:11px;font-weight:700;color:var(--st);white-space:nowrap}
.brl-nama b{display:block;font-size:14px}.brl-nama small{font-size:11.5px;color:var(--text-secondary)}
.brl-nilai{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--text-secondary);margin-top:4px}.brl-nilai b{display:block;font-size:13.5px;color:var(--text-primary)}.brl-nilai b.hijau{color:#16a34a}.brl-nilai b.merah{color:#dc2626}
.brl-ket{font-size:12px;color:var(--text-secondary)}
.brl-bukti{display:flex;flex-wrap:wrap;gap:5px}.brl-bukti button{font-size:11.5px;padding:3px 9px;border-radius:999px;border:1px solid rgba(5,150,105,.25);background:rgba(5,150,105,.08);color:#047857;cursor:pointer}.brl-bukti .kurang{font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(217,119,6,.1);color:#b45309}
.brl-cek{font-size:11.5px;padding:4px 8px;border-radius:8px}.brl-cek.ok{background:rgba(5,150,105,.08);color:#047857}.brl-cek.perbaiki{background:rgba(220,38,38,.07);color:#b91c1c}
.brl-aksi{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.brl-oleh{flex:1 0 100%;font-size:11px;color:var(--text-secondary)}
.brl-kosong{grid-column:1/-1;text-align:center;padding:26px;color:var(--text-secondary);border:1px dashed var(--border-soft);border-radius:14px}
.brl-sip{display:inline-flex;align-items:center;font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap}.brl-sip[role=button]{cursor:pointer}.brl-sip.ya{background:rgba(37,99,235,.1);color:#1d4ed8;border:1px solid rgba(37,99,235,.25)}.brl-sip.tidak{background:rgba(217,119,6,.1);color:#b45309;border:1px solid rgba(217,119,6,.25)}
.brl-banner{display:flex;gap:12px;align-items:center;margin:10px 0;padding:12px 14px;border-radius:16px;cursor:pointer;background:linear-gradient(135deg,rgba(15,118,110,.12),var(--surface,#fff));border:1px solid rgba(15,118,110,.25);animation:fadeInUp .35s ease both}.brl-banner>span{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:50%;background:rgba(15,118,110,.15);font-size:19px}.brl-banner>div{flex:1;min-width:0}.brl-banner small{display:block;font-size:12px;color:var(--text-secondary)}.brl-banner .btn{background:#0f766e;color:#fff;border:0}.brl-banner.merah{background:linear-gradient(135deg,rgba(220,38,38,.1),var(--surface,#fff));border-color:rgba(220,38,38,.25)}.brl-banner.merah>span{background:rgba(220,38,38,.12)}.brl-banner.merah .btn{background:#dc2626}.brl-banner.oranye{background:linear-gradient(135deg,rgba(217,119,6,.1),var(--surface,#fff));border-color:rgba(217,119,6,.25)}.brl-banner.oranye .btn{background:#d97706}
@media(max-width:640px){.brl-grafik{grid-template-columns:repeat(6,1fr)}.brl-batang{height:70px}.brl-daftar{grid-template-columns:1fr}.brl-saring-alat input{min-width:0;flex:1}}`;
  document.head.appendChild(s);
}

// ============================================================
//  SIPLah — tanda belanja lewat SIPLah atau tidak
//  Otomatis dari nama barang ARKAS: barang (ATK, buku, alat, mebel, elektronik, obat, kebersihan) = SIPLah;
//  honor/upah/konsumsi/listrik/internet/sewa/transport/kontribusi/materai/fotokopi = bukan SIPLah.
//  Bendahara bisa mengubah per rincian (ketuk lencananya) → (bosp:th:<th>).siplah { "<ruang>:<id>": "s"|"n" }
// ============================================================
const BRL_NON_SIPLAH = /konsumsi|kudapan|snack|nasi|makan|honor|upah|tutor|instruktur|sewa|tagihan|listrik|internet|langganan|materai|meterai|uang harian|penginapan|kontribusi|transport|perjalanan|fotocopy|fotokopi|foto copy/i;
function brlSiplah(x) {
  const o = (((typeof BSP !== "undefined" && BSP.umum) || {}).siplah || {})[`${x.ruang}:${x.id}`];
  if (o === "s") return true; if (o === "n") return false;
  if (x.ruang === "Pg" || x.ruang === "Bs") return false;
  return !BRL_NON_SIPLAH.test(`${(x.ark || {}).u || ""} ${x.uraian || ""}`);
}
const brlSiplahLencana = (x, bisaUbah) => { const s = brlSiplah(x); return `<span class="brl-sip ${s ? "ya" : "tidak"}" ${bisaUbah ? `role="button" title="Ketuk untuk mengubah" onclick="event.stopPropagation();brlUbahSiplah('${x.ruang}','${x.id}')"` : `title="${s ? "Dibeli lewat SIPLah — bukti: invoice/BAST SIPLah" : "Dibeli di luar SIPLah — bukti: nota/kwitansi"}"`}>${s ? "🛒 SIPLah" : "🧾 Non-SIPLah"}</span>`; };
async function brlUbahSiplah(ruang, id) {
  if (!bspBendahara()) return;
  const x = BRL.items.find((y) => y.ruang === ruang && y.id === id); if (!x) return;
  const jadi = brlSiplah(x) ? "n" : "s";
  try {
    await _bspMuatUmum(BSP.th);
    const semua = { ...((BSP.umum || {}).siplah || {}), [`${ruang}:${id}`]: jadi };
    const n = await _bspGabungUmum(_bspKunciUmum(BSP.th), { siplah: semua });
    BSP.umum = n && Object.keys(n).length ? n : { ...(BSP.umum || {}), siplah: semua };
    toast(jadi === "s" ? "🛒 Ditandai belanja lewat SIPLah" : "🧾 Ditandai belanja di luar SIPLah", "ok"); _bspGambarReal();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}

// ============================================================
//  CETAK PDF REALISASI per jenjang (bulan / Tahap I / Tahap II / setahun)
//  Isi: total rencana-realisasi-sisa, total SIPLah vs non-SIPLah, daftar barang yang dibeli per bulan
//  (kode & nama ARKAS, vol × harga, tanggal, cara belanja, nota), subtotal, tanda tangan.
// ============================================================
async function brlCetak(ruangTetap) {
  BRL.idSekolah = typeof _bspIdentitas === "function" ? await _bspIdentitas() : {};
  const ada = [...BRL_R, "Pg", "Bs"].filter((r) => BRL.items.some((x) => x.ruang === r));
  const bln = BSP_REAL.bulan || 1;
  openModal(`<div class="rkr-modal"><h3>🖨️ Cetak Laporan Realisasi (PDF)</h3>
    <div class="field"><label>Jenjang</label><select id="brl-c-r" class="input" ${ruangTetap ? "disabled" : ""}>${ruangTetap ? `<option value="${ruangTetap}">${_bspE(_brlNama(ruangTetap))}</option>` : `<option value="*">Semua jenjang (satu bagian per jenjang)</option>${ada.map((r) => `<option value="${r}">${_bspE(_brlNama(r))}</option>`).join("")}`}</select></div>
    <div class="field"><label>Periode</label><select id="brl-c-p" class="input">${BSP_BULAN.map((n, i) => `<option value="${i + 1}" ${i + 1 === bln ? "selected" : ""}>${n} ${BSP.th}</option>`).join("")}<option value="t1">Tahap I (Januari–Juni)</option><option value="t2">Tahap II (Juli–Desember)</option><option value="th">Setahun ${BSP.th}</option></select></div>
    <div class="field"><label>Isi</label><select id="brl-c-i" class="input"><option value="semua">Semua rencana (yang sudah &amp; belum dibelanjakan)</option><option value="beli">Hanya yang sudah dibelanjakan</option></select></div>
    <p class="rkr-ket">Kertas A4 lanskap. Setiap rincian diberi tanda <b>🛒 SIPLah</b> atau <b>🧾 Non-SIPLah</b>, dengan total masing-masing.</p>
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="brlCetakBuka()">🖨️ Buka Cetakan</button></div></div>`);
}
function brlCetakBuka() {
  const r = qs("brl-c-r").value, p = qs("brl-c-p").value, isi = qs("brl-c-i").value;
  const w = window.open("", "_blank"); if (!w) { toast("Jendela baru diblokir browser — izinkan pop-up lalu coba lagi", "err"); return; }
  const bulan = p === "t1" ? [1, 2, 3, 4, 5, 6] : p === "t2" ? [7, 8, 9, 10, 11, 12] : p === "th" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [Number(p)];
  const periode = p === "t1" ? `Tahap I (Januari – Juni ${BSP.th})` : p === "t2" ? `Tahap II (Juli – Desember ${BSP.th})` : p === "th" ? `Tahun ${BSP.th}` : `${BSP_BULAN[Number(p) - 1]} ${BSP.th}`;
  const ruang = r === "*" ? [...BRL_R, "Pg", "Bs"].filter((x) => BRL.items.some((y) => y.ruang === x)) : [r];
  w.document.open(); w.document.write(_brlCetakHtml({ ruang, bulan, periode, hanyaBeli: isi === "beli" })); w.document.close(); closeModal();
}
function _brlCetakHtml({ ruang, bulan, periode, hanyaBeli }) {
  const id = BRL.idSekolah || {}, E = _bspE, rp = (n) => Math.round(Number(n) || 0).toLocaleString("id-ID");
  const kepsek = (typeof _bspKepalaPkbm === "function" && (_bspKepalaPkbm() || {}).nama) || id.kepsek || "";
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const kumpul = (r) => { const out = []; bulan.forEach((m) => BRL.items.filter((x) => x.ruang === r).forEach((x) => { const b = _brlBaris(x, m); if (!b.rencana) return; if (hanyaBeli && b.st !== "sudah") return; out.push({ m, x, b, sip: brlSiplah(x) }); })); return out; };
  const hitung = (rows) => { const o = { ren: 0, rea: 0, sipRen: 0, sipRea: 0, nonRen: 0, nonRea: 0, n: rows.length, beli: 0, nota: 0, belum: 0 };
    rows.forEach(({ b, sip }) => { o.ren += b.rencana; o.rea += b.real; if (sip) { o.sipRen += b.rencana; o.sipRea += b.real; } else { o.nonRen += b.rencana; o.nonRea += b.real; } if (b.st === "sudah") { o.beli++; if (_brlAdaNota(b)) o.nota++; } else if (b.st === "telat") o.belum++; }); return o; };
  const data = ruang.map((r) => { const rows = kumpul(r); return { r, rows, o: hitung(rows) }; });
  const tot = hitung(data.flatMap((d) => d.rows));
  const kotak = (o) => `<table class="rk"><tr><th>Rencana</th><th>Realisasi</th><th>Sisa</th><th>% Realisasi</th><th>🛒 SIPLah (realisasi / rencana)</th><th>🧾 Non-SIPLah (realisasi / rencana)</th><th>Kegiatan</th></tr>
    <tr><td>Rp ${rp(o.ren)}</td><td><b>Rp ${rp(o.rea)}</b></td><td>Rp ${rp(o.ren - o.rea)}</td><td>${o.ren ? ((o.rea / o.ren) * 100).toFixed(1) : "0"}%</td><td>Rp ${rp(o.sipRea)} / ${rp(o.sipRen)}</td><td>Rp ${rp(o.nonRea)} / ${rp(o.nonRen)}</td><td>${o.beli} dibelanjakan · ${o.nota} ber-nota${o.belum ? ` · <span class="merah">${o.belum} belum dilaporkan</span>` : ""}</td></tr></table>`;
  const stTeks = (b) => ({ sudah: "Sudah", tunda: "Ditunda", batal: "Tidak jadi", telat: "Belum lapor", belum: "Belum waktunya" }[b.st] || b.st);
  const bagian = (d) => {
    let no = 0; const perB = bulan.map((m) => ({ m, rows: d.rows.filter((y) => y.m === m) })).filter((g) => g.rows.length);
    const baris = perB.map((g) => { const o = hitung(g.rows); return `<tr class="bln"><td colspan="11">${BSP_BULAN[g.m - 1]} ${BSP.th}</td></tr>` + g.rows.map(({ x, b, sip }) => { const tg = b.tgl ? new Date(b.tgl + "T00:00").toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }) : ""; return `<tr class="${b.st === "sudah" ? "" : "abu"}">
        <td class="c">${++no}</td><td class="c mono">${E((x.ark || {}).k || "")}</td><td>${E(String(x.uraian || "").trim())}<small>${E((x.ark || {}).u || x.kelNama || "")}</small></td>
        <td class="c">${x.vol ? `${E(String(Math.round(Number(x.vol) * 100) / 100))} ${E(x.sat || "")}` : ""}</td><td class="r">${x.harga ? rp(x.harga) : ""}</td>
        <td class="r">${rp(b.rencana)}</td><td class="r"><b>${b.st === "sudah" ? rp(b.real) : "–"}</b></td><td class="c">${tg}</td>
        <td class="c"><span class="sip ${sip ? "ya" : "tidak"}">${sip ? "SIPLah" : "Non-SIPLah"}</span></td><td class="c">${b.st === "sudah" ? (_brlAdaNota(b) ? "✓" : '<span class="merah">✗</span>') : ""}</td><td class="c">${stTeks(b)}</td></tr>`; }).join("") +
        `<tr class="sub"><td colspan="5" class="r">Jumlah ${BSP_BULAN[g.m - 1]}</td><td class="r">${rp(o.ren)}</td><td class="r">${rp(o.rea)}</td><td colspan="4">SIPLah Rp ${rp(o.sipRea)} · Non-SIPLah Rp ${rp(o.nonRea)}</td></tr>`; }).join("");
    return `<section class="bag"><h2>${E(_brlNama(d.r))}</h2>${kotak(d.o)}
      <table class="t"><thead><tr><th style="width:26px">No</th><th style="width:62px">Kode Kegiatan</th><th>Uraian / Barang ARKAS</th><th style="width:70px">Volume</th><th style="width:72px">Harga Satuan</th><th style="width:82px">Rencana</th><th style="width:82px">Realisasi</th><th style="width:66px">Tanggal</th><th style="width:70px">Cara Belanja</th><th style="width:34px">Nota</th><th style="width:66px">Status</th></tr></thead>
      <tbody>${baris || `<tr><td colspan="11" class="c">Tidak ada rincian pada periode ini.</td></tr>`}</tbody>
      <tfoot><tr><td colspan="5" class="r">JUMLAH ${E(_brlNama(d.r).toUpperCase())}</td><td class="r">${rp(d.o.ren)}</td><td class="r">${rp(d.o.rea)}</td><td colspan="4">SIPLah Rp ${rp(d.o.sipRea)} · Non-SIPLah Rp ${rp(d.o.nonRea)}</td></tr></tfoot></table>
      <div class="ttd"><div>Mengetahui,<br>Kepala PKBM<b>${E(kepsek)}</b></div><div>&nbsp;<br>Bendahara BOSP<b>${E(id.bend || "")}</b></div><div>${E(id.tempat || "")}${id.tempat ? ", " : ""}${E(tgl)}<br>Penanggung Jawab ${E(_brlNama(d.r))}<b>&nbsp;</b></div></div></section>`;
  };
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Laporan Realisasi BOSP ${E(periode)}</title><style>
@page{size:A4 landscape;margin:12mm 10mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:10.5px;color:#111;margin:0;background:#eef2f1}
.alat{position:sticky;top:0;background:#064e3b;color:#fff;padding:8px 14px;display:flex;gap:12px;align-items:center;font-size:12px;z-index:5}.alat button{background:#fde68a;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer}
.kertas{background:#fff;max-width:1120px;margin:14px auto;padding:18px 20px;box-shadow:0 2px 10px rgba(0,0,0,.08)}
h1{font-size:15px;text-align:center;margin:0}.sub1{text-align:center;font-size:11.5px;margin:3px 0 10px}h2{font-size:13px;margin:16px 0 6px;padding:4px 8px;background:#e6f4f1;border-left:4px solid #0f766e}
table{border-collapse:collapse;width:100%}.t th,.t td,.rk th,.rk td{border:1px solid #888;padding:3px 5px;vertical-align:top}.t th,.rk th{background:#f1f5f9;font-size:10px}.rk{margin-bottom:6px}.rk td{text-align:center;font-size:11px}
.t td small{display:block;color:#555;font-size:9px}.c{text-align:center}.r{text-align:right}.mono{font-family:Consolas,monospace;font-size:9.5px}
tr.bln td{background:#fef9c3;font-weight:700}tr.sub td{background:#f8fafc;font-weight:700}tfoot td{background:#e2e8f0;font-weight:700}tr.abu td{color:#666}
.sip{display:inline-block;padding:1px 6px;border-radius:9px;font-size:9px;font-weight:700}.sip.ya{background:#dbeafe;color:#1d4ed8;border:1px solid #93c5fd}.sip.tidak{background:#fef3c7;color:#92400e;border:1px solid #fcd34d}
.merah{color:#b91c1c;font-weight:700}.ttd{display:flex;justify-content:space-between;gap:20px;margin-top:16px;text-align:center;page-break-inside:avoid}.ttd div{flex:1}.ttd b{display:block;margin-top:52px;text-decoration:underline}
.bag+.bag{page-break-before:always}.ket{font-size:9.5px;color:#444;margin-top:6px}
@media print{body{background:#fff}.alat{display:none}.kertas{box-shadow:none;margin:0;max-width:none;padding:0}}
</style></head><body><div class="alat"><button onclick="print()">🖨️ Cetak / Simpan PDF</button><span>A4 lanskap · pilih "Simpan sebagai PDF" di jendela cetak</span></div><div class="kertas">
<h1>LAPORAN REALISASI BELANJA BOSP KESETARAAN</h1><div class="sub1">${E(id.nama || "PKBM Al-Umm Barabai")}${id.npsn ? " · NPSN " + E(id.npsn) : ""} · Periode: <b>${E(periode)}</b>${hanyaBeli ? " · hanya yang sudah dibelanjakan" : ""}</div>
${ruang.length > 1 ? `<h2>Rekap Semua Jenjang</h2>${kotak(tot)}<table class="t"><thead><tr><th>Jenjang</th><th>Rencana</th><th>Realisasi</th><th>Sisa</th><th>%</th><th>SIPLah</th><th>Non-SIPLah</th><th>Belum dilaporkan</th></tr></thead><tbody>${data.map((d) => `<tr><td>${E(_brlNama(d.r))}</td><td class="r">${rp(d.o.ren)}</td><td class="r">${rp(d.o.rea)}</td><td class="r">${rp(d.o.ren - d.o.rea)}</td><td class="c">${d.o.ren ? ((d.o.rea / d.o.ren) * 100).toFixed(1) : 0}%</td><td class="r">${rp(d.o.sipRea)}</td><td class="r">${rp(d.o.nonRea)}</td><td class="c">${d.o.belum}</td></tr>`).join("")}</tbody></table>` : ""}
${data.map(bagian).join("")}
<p class="ket">Rencana = Draft RKAS yang sudah sama dengan Kertas Kerja ARKAS. Realisasi = laporan jenjang (honor pengelola &amp; kegiatan bersama diisi Bendahara). 🛒 SIPLah: bukti invoice/BAST SIPLah · 🧾 Non-SIPLah: bukti nota/kwitansi. Dicetak ${E(tgl)}.</p>
</div></body></html>`;
}
// dari halaman Draft RKAS jenjang (tab ✅ Realisasi): cetak jenjang itu saja
async function brlCetakDariDraft() {
  if (typeof RK === "undefined" || !RK.data) return;
  const kel = Object.fromEntries(_rkKel().map((k) => [k.id, k.nama]));
  BRL.items = _rkItem().filter((x) => !x.coret && !x.otomatis).map((x) => ({ ...x, ruang: RK.ruang, kelNama: kel[x.kel] || "", jumlah: rkJumlah(x), perBulan: rkBulan(x) })).filter((x) => Math.round(x.jumlah) > 0);
  BRL.real = { [RK.ruang]: RK.real || {} }; BRL.cek = RK.cek || {}; BSP.th = RK.th; BRL.th = null;
  BSP_REAL.bulan = RKR.bln || BSP_REAL.bulan;
  await brlCetak(RK.ruang);
}

// ============================================================
//  PENGINGAT di Beranda jenjang: kegiatan BOSP yang belum dilaporkan / belum ada nota
// ============================================================
async function brlBannerBeranda() {
  const hero = document.querySelector("#page-dashboard .dash-hero"); if (!hero) return;
  document.querySelector("#page-dashboard .brl-banner")?.remove();
  if (!["A", "Pa", "Pi"].includes(STATE.ruang) || STATE.modeLihat || !(typeof _rkBoleh === "function" && _rkBoleh())) return;
  const sekarang = new Date(), th = sekarang.getFullYear(), m = sekarang.getMonth() + 1;
  try {
    const [d, r] = await Promise.all([supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "bosp:rkas:" + th).maybeSingle(), supa.from("kuliah_pengaturan").select("nilai").eq("kunci", _rkrKunci(th)).maybeSingle()]);
    const data = (d.data && d.data.nilai) || null, real = (r.data && r.data.nilai) || {}; if (!data || !data.item) return;
    let telat = 0, nota = 0, ini = 0, iniSelesai = 0;
    for (let b = 1; b <= m; b++) { const o = rkrRingkasBulan(data, real, b, th); telat += o.telat; nota += o.tanpaNota; if (b === m) { ini = o.n; iniSelesai = o.selesai; } }
    if (!telat && !nota && !(ini - iniSelesai)) return;
    const pesan = [telat ? `<b>${telat}</b> kegiatan belum dilaporkan` : "", nota ? `<b>${nota}</b> belum ada nota` : "", ini - iniSelesai ? `bulan ${BSP_BULAN[m - 1]}: <b>${iniSelesai}/${ini}</b> selesai` : ""].filter(Boolean).join(" · ");
    hero.insertAdjacentHTML("afterend", `<div class="brl-banner ${telat ? "merah" : nota ? "oranye" : ""}" data-angka="${telat}|${nota}|${iniSelesai}|${ini}|${m}" onclick="brlBukaLaporSaya(${th},${m})"><span>${telat ? "⏰" : nota ? "🧾" : "📋"}</span><div><b>Laporan Realisasi BOSP ${th}</b><small>${pesan}</small></div><button class="btn btn-sm">Laporkan ›</button></div>`);
    _brlGaya();
  } catch (e) { console.warn("Pengingat BOSP:", e); }
}
async function brlBukaLaporSaya(th, m) { if (typeof rkBuka !== "function") return; await rkBuka(th); RK.tab = "real"; RKR.bln = m; RKR.thBln = th; _rkGambar(); }
(function () {
  if (typeof renderDashboard !== "function") return;
  const asli = window.renderDashboard;
  window.renderDashboard = async function () { const r = await asli.apply(this, arguments); try { await brlBannerBeranda(); } catch (e) {} return r; };
})();
