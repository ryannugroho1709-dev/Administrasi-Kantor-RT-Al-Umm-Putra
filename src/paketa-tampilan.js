// ============================================================
//  ✨ TAMPILAN KEUANGAN PAKET A — kepala bergradasi, kartu angka modern, dan halaman Beban Yayasan yang RINCI:
//   • Donat "Siapa menanggung insentif": SPP · Sisa Kombel · Honor BOSP · Sumber lain · Yayasan (Rp & %)
//   • Ke mana SPP dipakai: operasional (uang makan, snack, galon, dll.) vs untuk insentif
//   • Komposisi insentif: pokok, kinerja, honor jam, tunjangan jabatan, tambahan, sanksi + per status pegawai
//   • Rincian uang makan & operasional, dan tren beban yayasan per bulan
//  Presentasi untuk yayasan memakai komponen yang sama dalam layar penuh bertema neon.
//  Data: PKA.bln / PKA.keu bulan terpilih + pkaHitungBulan (src/paketa-keuangan.js). Tidak mengubah data.
// ============================================================
const PKT_WARNA = { spp: "#14b8a6", kombel: "#f59e0b", bosp: "#8b5cf6", lain: "#38bdf8", yayasan: "#f43f5e" };
const _pktPersen = (v, t) => (t ? (v / t) * 100 : 0);
const _pktP = (x) => `${(Number(x) || 0).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
const _pktJt = (n) => { n = Number(n) || 0; return Math.abs(n) >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${Math.round(n / 1000).toLocaleString("id-ID")} rb`; };

// rincian lengkap satu bulan dari data bulan & keuangan
async function pktRincian(ym, bln, keu) {
  const H = await pkaHitungBulan(ym, { bln, keu });
  const rows = Object.values(bln || {}).filter((r) => r && r.aktif !== false);
  const k = { pokok: 0, kinerja: 0, jam: 0, tunjJab: 0, tambahan: 0, sanksi: 0 }, st = {};
  rows.forEach((r) => {
    k.pokok += r.pokok || 0; k.kinerja += r.kinerja || 0; k.tunjJab += r.tunjJab || 0;
    k.tambahan += (r.transport || 0) + (r.bersih || 0) + (r.ekskul || 0) + (r.lain || 0);
    k.jam += (r.jam || 0) * (r.tarifJam || 0) + (r.jamAgama || 0) * (r.tarifAgama || 0) + (r.jamGanti || 0) * (r.tarifGanti || 0);
    k.sanksi += pkaSanksi(r);
    const s = _pkaStatus(r.status), t = pkaTotal(r); if (!t) return; (st[s] = st[s] || { n: 0, total: 0 }); st[s].n++; st[s].total += t;
  });
  const keluar = Object.values(keu.keluar || {}).filter(Boolean).map((x) => ({ ket: x.ket || "-", n: _pkaJml(x), kombel: !!x.kombel })).filter((x) => x.n);
  // porsi penanggung insentif (berurutan: SPP → Kombel → BOSP → sumber lain → sisa = yayasan)
  const I = H.insentif; let sisa = I;
  const ambil = (v) => { const a = Math.max(0, Math.min(sisa, v)); sisa -= a; return a; };
  const sppBersih = Math.max(0, H.spp + H.masukLain - H.keluar);
  const porsi = { spp: ambil(sppBersih), kombel: ambil(H.kombel), bosp: ambil(H.honorBosp), lain: ambil(H.sumberLain), yayasan: H.yayasan };
  return { ...H, rows, komp: k, status: st, keluarItem: keluar, sppBersih, porsi, sppMasuk: H.spp + H.masukLain };
}

// ── komponen visual (dipakai di halaman & presentasi) ──
function pktDonat(R, besar) {
  const I = R.insentif || 1, ukuran = besar ? 260 : 210, r = 80, kel = 2 * Math.PI * r;
  const seg = [["spp", "SPP (setelah operasional)"], ["kombel", "Sisa anggaran Kombel"], ["bosp", "Honor tutor BOSP"], ["lain", "Sumber lain"], ["yayasan", "Ditanggung yayasan"]].filter(([k]) => R.porsi[k] > 0);
  let mulai = 0;
  const busur = seg.map(([k], i) => { const p = R.porsi[k] / I, d = `${(p * kel).toFixed(2)} ${kel.toFixed(2)}`, o = -mulai * kel; mulai += p;
    return `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${PKT_WARNA[k]}" stroke-width="26" stroke-dasharray="${d}" stroke-dashoffset="${o.toFixed(2)}" transform="rotate(-90 100 100)" class="pkt-busur" style="--i:${i}"/>`; }).join("");
  return `<div class="pkt-donat ${besar ? "besar" : ""}">
    <div class="pkt-donat-g" style="width:${ukuran}px;height:${ukuran}px"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${r}" fill="none" class="pkt-jalur" stroke-width="26"/>${busur}</svg>
      <div class="pkt-donat-t"><small>Yayasan menanggung</small><b>${_pktP(_pktPersen(R.porsi.yayasan, I))}</b><span>${_pkaRp(R.porsi.yayasan)}</span></div></div>
    <div class="pkt-legenda">${seg.map(([k, l]) => `<div><i style="background:${PKT_WARNA[k]}"></i><span>${l}</span><b>${_pkaRp(R.porsi[k])}</b><em>${_pktP(_pktPersen(R.porsi[k], I))}</em></div>`).join("")}
      <div class="tot"><i></i><span>Total insentif tutor</span><b>${_pkaRp(R.insentif)}</b><em>100%</em></div></div></div>`;
}
// batang bertumpuk berlabel (Rp & % dari total)
function pktTumpuk(judul, total, seg, ket) {
  const t = total || seg.reduce((s, x) => s + Math.max(0, x.v), 0) || 1;
  return `<div class="pkt-tumpuk"><div class="pkt-tumpuk-h"><b>${judul}</b><span>${_pkaRp(total)}</span></div>
    <div class="pkt-bar">${seg.filter((x) => x.v > 0).map((x, i) => `<i style="--w:${_pktPersen(x.v, t)}%;--c:${x.c};--i:${i}" title="${escapeHtml(x.l)}: ${_pkaRp(x.v)}">${_pktPersen(x.v, t) >= 9 ? _pktP(_pktPersen(x.v, t)) : ""}</i>`).join("")}</div>
    <div class="pkt-rinci">${seg.map((x) => `<div><i style="background:${x.c}"></i><span>${escapeHtml(x.l)}</span><b class="${x.v < 0 ? "merah" : ""}">${x.v < 0 ? "−" + _pkaRp(-x.v) : _pkaRp(x.v)}</b><em>${_pktP(_pktPersen(Math.abs(x.v), t))}</em></div>`).join("")}</div>
    ${ket ? `<div class="pkt-ket">${ket}</div>` : ""}</div>`;
}
const PKT_PALET = ["#14b8a6", "#0ea5e9", "#8b5cf6", "#f59e0b", "#ec4899", "#22c55e", "#64748b", "#f97316"];
function pktBagianSpp(R) {
  const makan = R.keluarItem.filter((x) => x.kombel).reduce((s, x) => s + x.n, 0), lain = R.keluar - makan;
  return pktTumpuk(`🎓 Ke mana SPP ${_pkaNamaBln(R.ym)} dipakai`, R.sppMasuk, [
    { l: "Uang makan & snack asatidzah", v: makan, c: "#f59e0b" }, { l: "Operasional lain (galon, penitipan, PDAM, dll.)", v: lain, c: "#64748b" },
    { l: "Untuk menutup insentif tutor", v: R.sppBersih, c: PKT_WARNA.spp }],
    `${R.bayar} siswa membayar × ${_pkaRp(PKA.atur.spp)}${R.belum > 0 ? ` · ${R.belum} belum bayar` : R.belum < 0 ? ` · ${-R.belum} bayar tunggakan` : ""}. SPP menutup <b>${_pktP(_pktPersen(R.porsi.spp, R.insentif))}</b> dari total insentif.`);
}
function pktBagianInsentif(R) {
  const k = R.komp;
  return pktTumpuk(`💵 Komposisi insentif tutor (${R.rows.filter((r) => pkaTotal(r)).length} orang)`, R.insentif, [
    { l: "Gaji pokok (TMT)", v: k.pokok, c: "#0ea5e9" }, { l: "Tunjangan kinerja", v: k.kinerja, c: "#14b8a6" }, { l: "Honor per jam (mengajar, agama, menggantikan)", v: k.jam, c: "#8b5cf6" },
    { l: "Tunjangan jabatan", v: k.tunjJab, c: "#f59e0b" }, { l: "Transport, kebersihan, ekskul, lain", v: k.tambahan, c: "#ec4899" }, { l: "Sanksi administrasi", v: -k.sanksi, c: "#ef4444" }]);
}
function pktBagianStatus(R) {
  const urut = PKA_STATUS.filter((s) => R.status[s[0]]);
  return `<div class="pkt-status">${urut.map(([k, l, w, b]) => { const s = R.status[k]; return `<div style="--w:${w};--b:${b}"><span>${k}</span><small>${l}</small><b>${_pkaRp(s.total)}</b><em>${s.n} orang · ${_pktP(_pktPersen(s.total, R.insentif))}</em></div>`; }).join("")}</div>`;
}
function pktBagianOperasional(R) {
  if (!R.keluarItem.length) return `<div class="pkt-tumpuk"><div class="pkt-tumpuk-h"><b>🍱 Uang makan & operasional</b></div><div class="pkt-ket">Belum diisi di Laporan Bulanan.</div></div>`;
  return pktTumpuk(`🍱 Uang makan & pengeluaran operasional`, R.keluar, R.keluarItem.map((x, i) => ({ l: x.ket + (x.kombel ? " 🍱" : ""), v: x.n, c: PKT_PALET[i % PKT_PALET.length] })),
    `🍱 = uang makan/snack yang direncanakan ditutup sisa anggaran Kombel${R.kombel ? ` (bulan ini ${_pkaRp(R.kombel)})` : ""}.`);
}

// ── tab 🏛️ Beban Yayasan (menggantikan versi lama) ──
async function pkaHtmlYayasan() {
  try { await pkaSiswa(); } catch (e) {}
  const R = await pktRincian(PKA.ym, PKA.bln, PKA.keu); PKA._rinci = R;
  const D = await pkaDataTahun(PKA.ym); PKA._tahun = D;
  if (!R.insentif) return `<div class="card empty-state">Belum ada data insentif ${_pkaNamaBln(PKA.ym)}. Isi tab Insentif Tutor & Laporan Bulanan dulu.</div>`;
  const sbl = D.filter((x) => x.ym < PKA.ym).slice(-1)[0];
  const dP = sbl ? R.persen - sbl.persen : null;
  return `<div class="pkt-atas">
      <div class="pkt-judul"><small>Beban Yayasan · ${_pkaNamaBln(PKA.ym)}</small><h2>Yayasan menanggung <b>${_pkaRp(R.yayasan)}</b></h2>
        <p>${_pktP(R.persen)} dari total insentif ${_pkaRp(R.insentif)}${dP != null ? ` · <span class="${dP <= 0 ? "hijau" : "merah"}">${dP <= 0 ? "▼" : "▲"} ${_pktP(Math.abs(dP))} dibanding ${_pkaNamaBln(sbl.ym)}</span>` : ""}</p></div>
      <button class="btn btn-accent pkt-pres" onclick="pkaPresentasi()">🖥️ Presentasi untuk Yayasan</button></div>
    <div class="pkt-grid2"><div class="card pkt-kartu">${pktDonat(R)}</div>
      <div class="card pkt-kartu pkt-angka">
        <div><small>SPP masuk</small><b>${_pkaRp(R.sppMasuk)}</b><em>${R.bayar} siswa</em></div>
        <div><small>Operasional</small><b>${_pkaRp(R.keluar)}</b><em>${_pktP(_pktPersen(R.keluar, R.sppMasuk))} dari SPP</em></div>
        <div><small>SPP untuk insentif</small><b class="hijau">${_pkaRp(R.porsi.spp)}</b><em>${_pktP(_pktPersen(R.porsi.spp, R.insentif))} insentif</em></div>
        <div><small>Kekurangan → Yayasan</small><b class="merah">${_pkaRp(R.yayasan)}</b><em>${_pktP(R.persen)} insentif</em></div></div></div>
    <div class="card pkt-kartu">${pktSimulasi(R)}</div>
    <div class="card pkt-kartu">${pktBagianSpp(R)}</div>
    <div class="card pkt-kartu">${pktBagianInsentif(R)}${pktBagianStatus(R)}</div>
    <div class="card pkt-kartu">${pktBagianOperasional(R)}</div>
    ${D.length ? `<div class="card pkt-kartu"><div class="pkt-tumpuk-h"><b>📈 Tren beban yayasan per bulan</b><span>target: terus turun</span></div>
      ${ims2Kurva(D.map((x) => ({ k: x.ym, v: x.yayasan, n: 0, ket: _pktP(x.persen) + " dari insentif" })))}
      <div class="pkt-tren">${D.map((x, i) => { const p = D[i - 1], d = p ? x.persen - p.persen : null; return `<div><small>${_ims2BlnPendek(x.ym)}</small><b>${_pktP(x.persen)}</b><em class="${d == null ? "" : d <= 0 ? "hijau" : "merah"}">${d == null ? "–" : (d <= 0 ? "▼ " : "▲ ") + _pktP(Math.abs(d))}</em></div>`; }).join("")}</div></div>` : ""}`;
}

// ── 🖥️ Presentasi untuk yayasan: 5–6 halaman berisi rincian ──
async function pkaPresentasi() {
  if (typeof prsBuka !== "function") return;
  const R = PKA._rinci || (await pktRincian(PKA.ym, PKA.bln, PKA.keu)), D = PKA._tahun || [], B = _pkaNamaBln(PKA.ym);
  const kepala = (sub, judul) => `<div class="prs-kepala"><small>Keuangan Paket A · ${sub}</small><h1>${judul}</h1></div>`;
  const kotak = (l, v, ket, kls = "") => `<div class="prs-kotak ${kls}"><small>${l}</small><b>${_prsN(v)}</b>${ket ? `<small>${ket}</small>` : ""}</div>`;
  const s = [
    { nama: "Ringkasan", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "Siapa Menanggung Insentif Tutor?")}
      <div class="prs-orang-isi"><div class="prs-kolom"><div class="prs-kotak">${pktDonat(R, true)}</div></div>
      <div class="prs-kolom">${kotak("Total insentif tutor", R.insentif, `${R.rows.filter((r) => pkaTotal(r)).length} orang`, "besar")}
        <div class="prs-tiga">${kotak("Dari SPP", R.porsi.spp, _pktP(_pktPersen(R.porsi.spp, R.insentif)))}${kotak("BOSP + Kombel", R.porsi.bosp + R.porsi.kombel, _pktP(_pktPersen(R.porsi.bosp + R.porsi.kombel, R.insentif)))}${kotak("Yayasan", R.yayasan, _pktP(R.persen))}</div></div></div></div>` },
    { nama: "SPP", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "SPP: Masuk & Dipakai Untuk Apa")}
      <div class="prs-orang-isi"><div class="prs-kolom"><div class="prs-kotak">${pktBagianSpp(R)}</div></div>
      <div class="prs-kolom">${kotak("SPP masuk", R.sppMasuk, `${R.bayar} siswa × ${_pkaRp(PKA.atur.spp)}`, "besar")}<div class="prs-tiga">${kotak("Operasional", R.keluar, _pktP(_pktPersen(R.keluar, R.sppMasuk)) + " dari SPP")}${kotak("Untuk insentif", R.porsi.spp, _pktP(_pktPersen(R.porsi.spp, R.insentif)) + " insentif")}${kotak("Belum bayar", Math.max(0, R.belum), "siswa")}</div></div></div></div>` },
    { nama: "Honor Tutor", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "Rincian Honor / Insentif Tutor")}
      <div class="prs-orang-isi"><div class="prs-kolom"><div class="prs-kotak">${pktBagianInsentif(R)}</div></div><div class="prs-kolom"><div class="prs-kotak">${pktBagianStatus(R)}</div></div></div></div>` },
    { nama: "Uang Makan & Operasional", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "Uang Makan & Tanggungan Operasional")}
      <div class="prs-orang-isi"><div class="prs-kolom"><div class="prs-kotak">${pktBagianOperasional(R)}</div></div>
      <div class="prs-kolom">${kotak("Total operasional", R.keluar, "dibayar dari SPP", "besar")}${R.kombel ? kotak("Ditutup sisa Kombel", R.kombel, "uang makan & snack") : ""}</div></div></div>` },
    { nama: "Kekurangan", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "Kekurangan yang Ditanggung Yayasan")}
      <div class="prs-orang-isi"><div class="prs-kolom"><div class="prs-kotak">${pktTumpuk("Insentif tutor ditutup oleh", R.insentif, [{ l: "SPP (setelah operasional)", v: R.porsi.spp, c: PKT_WARNA.spp }, { l: "Sisa anggaran Kombel", v: R.porsi.kombel, c: PKT_WARNA.kombel }, { l: "Honor tutor BOSP", v: R.porsi.bosp, c: PKT_WARNA.bosp }, { l: "Sumber lain", v: R.porsi.lain, c: PKT_WARNA.lain }, { l: "Yayasan", v: R.porsi.yayasan, c: PKT_WARNA.yayasan }])}</div></div>
      <div class="prs-kolom">${kotak("Ditanggung yayasan", R.yayasan, _pktP(R.persen) + " dari insentif", "besar")}</div></div></div>` },
    { nama: "Uji Coba", html: () => `<div class="prs-orang pkt-gelap">${kepala(B, "Uji Coba: Bila Ada Sumber Dana Tambahan")}<div class="prs-kotak">${pktSimulasi(R)}</div></div>` },
  ];
  if (D.length > 1) s.push({ nama: "Tren", html: () => `<div class="prs-ringkas">${kepala("Tren", "Beban Yayasan dari Bulan ke Bulan")}
    <div class="prs-ringkas-isi"><div class="prs-kurva">${ims2Kurva(D.map((x) => ({ k: x.ym, v: x.yayasan, n: 0, ket: _pktP(x.persen) + " dari insentif" })), { lebar: Math.min(1100, Math.max(300, window.innerWidth - (window.innerWidth > 900 ? 420 : 60))), tinggi: window.innerWidth > 900 ? 300 : 230 })}</div>
    <div class="prs-angka">${D.slice(-4).map((x) => `<div class="prs-kotak"><small>${_pkaNamaBln(x.ym)}</small><b>${_pktP(x.persen)}</b><small>${_pkaRp(x.yayasan)}</small></div>`).join("")}</div></div></div>` });
  prsBuka("Beban Yayasan Paket A", s);
}

// ── 🧪 Uji coba: isi perkiraan sumber dana tambahan → langsung terlihat sisa yang ditanggung yayasan (tidak disimpan) ──
const PKT_SIM = { kombel: null, bosp: null, lain: null };
function pktSimulasi(R) {
  PKT_SIM.R = R;
  ["kombel", "bosp", "lain"].forEach((k) => { if (PKT_SIM[k] == null) PKT_SIM[k] = R.porsi[k] || 0; });
  const isi = (k, l, ket, contoh) => `<div class="pkt-sim-baris"><div><b style="--c:${PKT_WARNA[k]}">${l}</b><small>${ket}</small></div>
    <input class="input" inputmode="numeric" data-sim="${k}" value="${PKT_SIM[k] ? Number(PKT_SIM[k]).toLocaleString("id-ID") : ""}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.');PKT_SIM.${k}=_pkaN(this.value);pktSimAtur(null,null,null,this)">
    <input type="range" min="0" max="${Math.max(R.insentif - R.porsi.spp, 1000000)}" step="50000" value="${PKT_SIM[k] || 0}" data-sim-r="${k}" oninput="PKT_SIM.${k}=+this.value;pktSimAtur(null,null,null,this)" style="--c:${PKT_WARNA[k]}">
    ${contoh ? `<button class="pkt-sim-cepat" onclick="${contoh.aksi}">${contoh.l}</button>` : ""}</div>`;
  const vol = PKA.rkas?.volTutor || 10, harga = (PKA.rkas?.hargaTutor || []).find(Boolean) || 500000;
  return `<div class="pkt-sim"><div class="pkt-tumpuk-h"><b>🧪 Uji Coba: bila ada sumber dana tambahan</b><button class="pkt-sim-cepat" onclick="pktSimAtur(0,0,0)">↺ Kosongkan</button></div>
    <div class="pkt-ket" style="margin:-4px 0 10px">Isi perkiraan dana tambahan untuk melihat sisa yang harus ditanggung yayasan. Hanya hitungan, <b>tidak disimpan</b>.</div>
    <div class="pkt-sim-grid"><div>
      ${isi("kombel", "Sisa anggaran Kombel", "dipakai untuk uang makan & snack", null)}
      ${isi("bosp", "Honor tutor BOSP", "dari Draft RKAS", { l: `${vol} × ${_pkaRp(harga)}`, aksi: `PKT_SIM.bosp=${vol * harga};pktSimAtur()` })}
      ${isi("lain", "Sumber lain", "donatur, hibah, dll.", null)}
    </div><div class="pkt-sim-hasil"></div></div></div>`;
}
// semua salinan (halaman & presentasi) ikut diperbarui; kotak yang sedang diketik tidak diganggu
function pktSimAtur(a, b, c, sumber) {
  if (a != null) { PKT_SIM.kombel = a; PKT_SIM.bosp = b; PKT_SIM.lain = c; }
  ["kombel", "bosp", "lain"].forEach((k) => {
    document.querySelectorAll(`[data-sim="${k}"]`).forEach((i) => { if (i !== sumber) i.value = PKT_SIM[k] ? Number(PKT_SIM[k]).toLocaleString("id-ID") : ""; });
    document.querySelectorAll(`[data-sim-r="${k}"]`).forEach((x) => { if (x !== sumber) x.value = PKT_SIM[k] || 0; });
  });
  pktSimHitung();
}
function pktSimHitung() {
  const R = PKT_SIM.R, semua = document.querySelectorAll(".pkt-sim-hasil"); if (!R || !semua.length) return;
  const I = R.insentif; let sisa = I; const ambil = (v) => { const a = Math.max(0, Math.min(sisa, v || 0)); sisa -= a; return a; };
  const p = { spp: ambil(R.sppBersih), kombel: ambil(PKT_SIM.kombel), bosp: ambil(PKT_SIM.bosp), lain: ambil(PKT_SIM.lain) }; p.yayasan = sisa;
  const turun = R.yayasan - p.yayasan, persen = _pktPersen(p.yayasan, I);
  const html = `<div class="pkt-sim-angka"><small>Yayasan menanggung</small><b>${_pkaRp(p.yayasan)}</b><span>${_pktP(persen)} dari insentif</span>
      ${turun ? `<em class="${turun > 0 ? "hijau" : "merah"}">${turun > 0 ? "▼ berkurang" : "▲ bertambah"} ${_pkaRp(Math.abs(turun))} (${_pktP(Math.abs(_pktPersen(turun, I)))})</em>` : `<em>sama dengan sekarang (${_pktP(R.persen)})</em>`}</div>
    ${pktTumpuk("Insentif tutor ditutup oleh", I, [{ l: "SPP (setelah operasional)", v: p.spp, c: PKT_WARNA.spp }, { l: "Sisa anggaran Kombel", v: p.kombel, c: PKT_WARNA.kombel }, { l: "Honor tutor BOSP", v: p.bosp, c: PKT_WARNA.bosp }, { l: "Sumber lain", v: p.lain, c: PKT_WARNA.lain }, { l: "Yayasan", v: p.yayasan, c: PKT_WARNA.yayasan }])}`;
  semua.forEach((el) => (el.innerHTML = html));
}
setInterval(() => { if ([...document.querySelectorAll(".pkt-sim-hasil")].some((el) => !el.innerHTML)) pktSimHitung(); }, 400);

// ── SPP: cincin persentase pembayaran di atas ──
(function () {
  const pasang = () => {
    const asli = window.pkaHtmlSpp; if (typeof asli !== "function" || asli._pkt) return;
    window.pkaHtmlSpp = async function () {
      const html = await asli.apply(this, arguments);
      const n = (PKA.siswa || []).length, bayar = PKA.keu.bayarJumlah != null && PKA.keu.bayarJumlah !== "" ? Number(PKA.keu.bayarJumlah) : n - (PKA.keu.belumBayar || []).length, p = n ? Math.min(100, (bayar / n) * 100) : 0;
      return `<div class="pkt-spp-hero"><div class="pkt-cincin" style="--p:${p}"><b>${_pktP(p)}</b><small>sudah bayar</small></div>
        <div><small>SPP ${_pkaNamaBln(PKA.ym)}</small><h2>${_pkaRp(bayar * PKA.atur.spp)}</h2><p>${bayar} dari ${n} siswa aktif × ${_pkaRp(PKA.atur.spp)}</p></div></div>` + html;
    };
    window.pkaHtmlSpp._pkt = true;
  };
  pasang(); setTimeout(pasang, 800);
})();

// ── Laporan: pita ringkasan alur dana di atas ──
(function () {
  const pasang = () => {
    const asli = window.pkaHtmlLaporan; if (typeof asli !== "function" || asli._pkt) return;
    window.pkaHtmlLaporan = async function () {
      const html = await asli.apply(this, arguments), H = await pkaHitungBulan(PKA.ym);
      const langkah = [["🎓", "SPP masuk", H.spp + H.masukLain, ""], ["🧾", "Operasional", -H.keluar, "merah"], ["💵", "Untuk insentif", H.spp + H.masukLain - H.keluar + H.kombel, "hijau"], ["🏛️", "Yayasan", H.yayasan, "merah"]];
      return `<div class="pkt-alur">${langkah.map(([ik, l, v, k], i) => `${i ? `<span class="pkt-panah">→</span>` : ""}<div><i>${ik}</i><small>${l}</small><b class="${k}">${v < 0 ? "−" + _pkaRp(-v) : _pkaRp(v)}</b></div>`).join("")}</div>` + html;
    };
    window.pkaHtmlLaporan._pkt = true;
  };
  pasang(); setTimeout(pasang, 800);
})();

(function () {
  const s = document.createElement("style");
  s.textContent = `
  /* ── kepala & tab bergradasi ── */
  #pka-sematan .pka-kepala.semat,#pka-layar .pka-kepala{position:relative;overflow:hidden;color:#fff;border:none!important;padding:18px 20px 14px;border-radius:20px 20px 0 0;
    background:radial-gradient(80% 140% at 100% 0%,rgba(56,189,248,.35),transparent 60%),linear-gradient(120deg,#052e2b,#0f6b55 45%,#0b3a8f)}
  #pka-layar .pka-kepala{border-radius:0}
  .pka-kepala b{font-size:17px!important;letter-spacing:.01em;text-shadow:0 2px 12px rgba(0,0,0,.25)}
  .pka-kepala::after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.18) 1px,transparent 1.2px);background-size:18px 18px;mask-image:linear-gradient(90deg,transparent,#000 70%);pointer-events:none}
  .pka-kepala input[type=month]{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:12px;color-scheme:dark;position:relative;z-index:1}
  .pka-kepala .pka-tutup{position:relative;z-index:1;background:rgba(255,255,255,.18);color:#fff}
  #pka-sematan .pka-tab,#pka-layar .pka-tab{border:none!important;padding:0 16px 14px;background:linear-gradient(120deg,#052e2b,#0f6b55 45%,#0b3a8f);border-radius:0 0 20px 20px}
  #pka-layar .pka-tab{border-radius:0}
  .pka-tab button{background:rgba(255,255,255,.1)!important;border:1px solid rgba(255,255,255,.22)!important;color:#e0f2fe!important;backdrop-filter:blur(6px);transition:all .2s}
  .pka-tab button:hover{background:rgba(255,255,255,.2)!important}
  .pka-tab button.on{background:#fff!important;color:#0f6b55!important;box-shadow:0 6px 18px rgba(0,0,0,.25)}
  #pka-sematan .pka-isi{padding-top:16px}
  /* ── kartu angka ── */
  .pka-ringkas>div{position:relative;overflow:hidden;border:none!important;border-radius:16px!important;padding:12px 14px!important;background:var(--surface);box-shadow:0 1px 2px rgba(15,23,42,.06),0 8px 24px rgba(15,23,42,.06);transition:transform .2s}
  .pka-ringkas>div::before{content:"";position:absolute;left:0;top:0;right:0;height:3px;background:linear-gradient(90deg,#14b8a6,#0ea5e9,#8b5cf6)}
  .pka-ringkas>div:hover{transform:translateY(-2px)}
  .pka-ringkas b{display:block;font-size:clamp(14px,1.6vw,18px)!important;letter-spacing:-.01em;white-space:nowrap}.pka-ringkas>div{min-width:150px}
  /* ── tabel ── */
  .pka-kartu{border:none!important;border-radius:18px!important;box-shadow:0 1px 2px rgba(15,23,42,.06),0 10px 30px rgba(15,23,42,.07)}
  .pka-tabel th{background:linear-gradient(180deg,#0f6b55,#0c5948)!important;font-size:11px;letter-spacing:.02em}
  .pka-tabel th:first-child{border-top-left-radius:18px}.pka-tabel th:last-child{border-top-right-radius:18px}
  .pka-tabel tfoot td{background:linear-gradient(90deg,#052e2b,#0f6b55,#0b3a8f)!important}
  .pka-tabel tbody tr:not(.pka-grup):nth-child(even) td{background:color-mix(in srgb,var(--surface) 94%,#0f6b55)}
  .pka-tabel td.tot{color:#0f6b55}
  .pka-alat .btn{border-radius:12px}
  /* ── laporan & pengaturan ── */
  .pka-lap .card{border:none;border-radius:18px;box-shadow:0 1px 2px rgba(15,23,42,.06),0 10px 30px rgba(15,23,42,.07)}
  .pka-bag{display:flex;align-items:center;gap:8px;font-size:13.5px!important;color:#0f6b55!important}
  .pka-lap .input{border-radius:10px}
  .pka-hasil{background:linear-gradient(160deg,var(--surface),color-mix(in srgb,var(--surface) 88%,#0f6b55))!important}
  .pka-lb.besar{margin-top:6px;padding:14px 16px!important;border-radius:14px;background:linear-gradient(120deg,#881337,#e11d48);color:#fff}
  .pka-lb.besar b,.pka-lb.besar b small{color:#fff!important}.pka-lb.besar b{font-size:22px}
  .pkt-alur{display:flex;align-items:stretch;gap:8px;flex-wrap:wrap;margin-bottom:12px;max-width:900px}
  .pkt-alur>div{flex:1;min-width:150px;background:var(--surface);border-radius:16px;padding:10px 14px;box-shadow:0 8px 24px rgba(15,23,42,.06);display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center}
  .pkt-alur i{grid-row:span 2;font-style:normal;font-size:22px;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:var(--accent-soft)}
  .pkt-alur small{font-size:10.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.05em}.pkt-alur b{font-size:16px;font-variant-numeric:tabular-nums}
  .pkt-panah{align-self:center;color:#14b8a6;font-size:20px;font-weight:800}
  /* ── SPP ── */
  .pkt-spp-hero{display:flex;align-items:center;gap:18px;padding:16px 20px;margin-bottom:12px;border-radius:18px;color:#fff;background:linear-gradient(120deg,#052e2b,#0f6b55 50%,#0b3a8f);box-shadow:0 10px 30px rgba(15,23,42,.15)}
  .pkt-spp-hero small{opacity:.8;font-size:11px;text-transform:uppercase;letter-spacing:.08em}.pkt-spp-hero h2{margin:2px 0;font-size:26px;color:#fff}.pkt-spp-hero p{margin:0;opacity:.85;font-size:12.5px}
  .pkt-cincin{--p:0;width:96px;height:96px;flex:none;border-radius:50%;display:grid;place-items:center;align-content:center;background:conic-gradient(#5eead4 calc(var(--p)*1%),rgba(255,255,255,.15) 0);position:relative}
  .pkt-cincin::before{content:"";position:absolute;inset:9px;border-radius:50%;background:#0b4a40}
  .pkt-cincin b,.pkt-cincin small{position:relative;line-height:1.1}.pkt-cincin b{font-size:18px}.pkt-cincin small{font-size:9px!important}
  /* ── beban yayasan ── */
  .pkt-atas{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px}
  .pkt-judul small{font-size:11px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.08em}.pkt-judul h2{margin:2px 0;font-size:24px}.pkt-judul h2 b{color:#e11d48}.pkt-judul p{margin:0;font-size:13px;color:var(--text-secondary)}
  .pkt-pres{border-radius:14px;padding:10px 16px;box-shadow:0 8px 20px rgba(15,107,85,.3)}
  .pkt-grid2{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px;margin-bottom:12px}
  .pkt-kartu{border:none!important;border-radius:18px!important;padding:16px 18px!important;margin-bottom:12px;box-shadow:0 1px 2px rgba(15,23,42,.06),0 10px 30px rgba(15,23,42,.07)}
  .pkt-grid2 .pkt-kartu{margin-bottom:0}
  .pkt-angka{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pkt-angka>div{padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--surface) 92%,#0f6b55)}
  .pkt-angka small{display:block;font-size:10.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.04em}.pkt-angka b{display:block;font-size:17px;font-variant-numeric:tabular-nums}.pkt-angka em{font-style:normal;font-size:11px;color:var(--text-secondary)}
  .pkt-donat{display:flex;align-items:center;gap:20px;flex-wrap:wrap;justify-content:center}
  .pkt-donat-g{position:relative;flex:none}.pkt-donat-g svg{width:100%;height:100%;filter:drop-shadow(0 6px 14px rgba(15,23,42,.15))}
  .pkt-jalur{stroke:color-mix(in srgb,var(--surface) 85%,#64748b)}
  .pkt-busur{stroke-linecap:butt;animation:pktBusur 1.1s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * .12s)}
  @keyframes pktBusur{from{stroke-dasharray:0 600}}
  .pkt-donat-t{position:absolute;inset:0;display:grid;place-items:center;align-content:center;text-align:center}
  .pkt-donat-t small{font-size:10px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.06em}.pkt-donat-t b{font-size:30px;color:#e11d48;line-height:1.1}.pkt-donat-t span{font-size:11.5px;font-weight:700}
  .pkt-donat.besar .pkt-donat-t b{font-size:38px}
  .pkt-legenda{flex:1;min-width:220px;display:flex;flex-direction:column;gap:4px}
  .pkt-legenda>div{display:grid;grid-template-columns:12px minmax(0,1fr) auto 52px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--border-soft);font-size:12.5px}
  .pkt-legenda i{width:12px;height:12px;border-radius:4px}.pkt-legenda b{font-variant-numeric:tabular-nums;white-space:nowrap}.pkt-legenda em{font-style:normal;text-align:right;font-weight:800;color:var(--text-secondary)}
  .pkt-legenda .tot{border-bottom:none;font-weight:800}
  .pkt-tumpuk-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}.pkt-tumpuk-h b{font-size:14px}.pkt-tumpuk-h span{font-weight:800;font-variant-numeric:tabular-nums;color:var(--text-secondary)}
  .pkt-bar{display:flex;height:30px;border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--surface) 85%,#64748b)}
  .pkt-bar i{width:0;background:var(--c);color:#fff;font-style:normal;font-size:11px;font-weight:800;display:grid;place-items:center;white-space:nowrap;overflow:hidden;animation:pktLebar 1s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--i) * .1s);box-shadow:inset -1px 0 0 rgba(255,255,255,.4)}
  @keyframes pktLebar{to{width:var(--w)}}
  .pkt-rinci{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:2px 16px;margin-top:10px}
  .pkt-rinci>div{display:grid;grid-template-columns:10px minmax(0,1fr) auto 48px;gap:8px;align-items:center;padding:5px 0;border-bottom:1px dashed var(--border-soft);font-size:12px}
  .pkt-rinci i{width:10px;height:10px;border-radius:3px}.pkt-rinci b{font-variant-numeric:tabular-nums;white-space:nowrap}.pkt-rinci em{font-style:normal;text-align:right;color:var(--text-secondary);font-weight:700}
  .pkt-ket{margin-top:8px;font-size:12px;color:var(--text-secondary)}
  .pkt-status{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:12px}
  .pkt-status>div{padding:10px 14px;border-radius:14px;background:var(--b);color:var(--w)}.pkt-status span{display:inline-block;background:var(--w);color:#fff;border-radius:6px;padding:0 7px;font-weight:800;font-size:11px}
  .pkt-status small{display:block;font-size:11px;margin-top:2px}.pkt-status b{display:block;font-size:18px;font-variant-numeric:tabular-nums}.pkt-status em{font-style:normal;font-size:11.5px;font-weight:700}
  .pkt-tren{display:flex;gap:8px;overflow-x:auto;margin-top:10px}.pkt-tren>div{min-width:84px;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--surface) 92%,#0f6b55);text-align:center}
  .pkt-tren small{display:block;font-size:10.5px;color:var(--text-secondary)}.pkt-tren b{display:block;font-size:15px}.pkt-tren em{font-style:normal;font-size:11px;font-weight:700}
  /* ── presentasi (tema gelap) ── */
  #prs-layar .pkt-gelap{--surface:#0b1a3a;--text-secondary:#93c5fd;--border-soft:rgba(125,211,252,.18)}
  #prs-layar .pkt-gelap .pkt-legenda>div,#prs-layar .pkt-gelap .pkt-rinci>div{font-size:clamp(12px,1.35vw,16px);color:#e0f2fe}
  #prs-layar .pkt-gelap .pkt-legenda b,#prs-layar .pkt-gelap .pkt-rinci b{font-size:inherit;color:#fff;text-shadow:none}
  #prs-layar .pkt-gelap .pkt-tumpuk-h b{font-size:clamp(14px,1.6vw,19px);color:#fff;text-shadow:none}#prs-layar .pkt-gelap .pkt-tumpuk-h span{color:#bae6fd}
  #prs-layar .pkt-gelap .pkt-bar{height:clamp(30px,4vw,44px);background:rgba(125,211,252,.12)}#prs-layar .pkt-gelap .pkt-bar i{font-size:clamp(11px,1.2vw,14px)}
  #prs-layar .pkt-gelap .pkt-donat-t small{color:#93c5fd}#prs-layar .pkt-gelap .pkt-donat-t b{font-size:clamp(30px,4vw,44px);color:#fda4af;text-shadow:0 0 18px rgba(244,63,94,.6)}#prs-layar .pkt-gelap .pkt-donat-t span{color:#fff}
  #prs-layar .pkt-gelap .pkt-jalur{stroke:rgba(125,211,252,.12)}
  #prs-layar .pkt-gelap .pkt-ket{color:#bae6fd;font-size:clamp(12px,1.2vw,15px)}#prs-layar .pkt-gelap .pkt-ket b{font-size:inherit;color:#fff;text-shadow:none}
  #prs-layar .pkt-gelap .pkt-status>div{background:rgba(125,211,252,.08)!important;color:#e0f2fe;border:1px solid rgba(125,211,252,.2)}#prs-layar .pkt-gelap .pkt-status b{font-size:clamp(18px,2vw,26px);color:#fff;text-shadow:none}
  #prs-layar .pkt-gelap .pkt-rinci{grid-template-columns:1fr}
  .pkt-sim-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:16px;align-items:start}
  .pkt-sim-baris{display:grid;grid-template-columns:minmax(0,1fr) 140px;gap:6px 10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--border-soft)}
  .pkt-sim-baris b{display:flex;align-items:center;gap:6px;font-size:13px}.pkt-sim-baris b::before{content:"";width:10px;height:10px;border-radius:3px;background:var(--c)}
  .pkt-sim-baris small{display:block;font-size:11px;color:var(--text-secondary)}
  .pkt-sim-baris .input{text-align:right;font-variant-numeric:tabular-nums}
  .pkt-sim-baris input[type=range]{grid-column:1/-1;width:100%;accent-color:var(--c)}
  .pkt-sim-cepat{border:1px solid var(--border-soft);background:var(--accent-soft);color:var(--accent);border-radius:99px;padding:3px 10px;font:inherit;font-size:11px;font-weight:700;cursor:pointer;justify-self:start}
  .pkt-sim-angka{padding:14px 16px;border-radius:16px;margin-bottom:12px;color:#fff;background:linear-gradient(120deg,#881337,#e11d48)}
  .pkt-sim-angka small{display:block;font-size:11px;opacity:.85;text-transform:uppercase;letter-spacing:.06em}.pkt-sim-angka b{display:block;font-size:clamp(22px,2.6vw,32px);font-variant-numeric:tabular-nums}
  .pkt-sim-angka span{font-weight:700}.pkt-sim-angka em{display:inline-block;margin-left:8px;font-style:normal;font-weight:800;padding:2px 10px;border-radius:99px;background:rgba(255,255,255,.18)}
  .pkt-sim-angka em.hijau{color:#bbf7d0!important}.pkt-sim-angka em.merah{color:#fecaca!important}
  .pkt-sim-hasil .pkt-bar i{animation:none;width:var(--w);transition:width .35s ease}
  #prs-layar .pkt-gelap .pkt-sim-baris b{color:#fff;font-size:clamp(13px,1.4vw,17px);text-shadow:none}#prs-layar .pkt-gelap .pkt-sim-baris small{color:#93c5fd}
  #prs-layar .pkt-gelap .pkt-sim-baris .input{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(125,211,252,.35);font-size:clamp(13px,1.4vw,17px)}
  #prs-layar .pkt-gelap .pkt-sim-angka b{color:#fff;text-shadow:none;font-size:clamp(26px,3.4vw,44px)}#prs-layar .pkt-gelap .pkt-sim-cepat{background:rgba(125,211,252,.12);color:#bae6fd;border-color:rgba(125,211,252,.35)}
  #prs-layar .pkt-gelap .pkt-ket b{color:#fff}
  @media (max-width:900px){.pkt-grid2,.pkt-sim-grid{grid-template-columns:1fr}}
  @media (max-width:640px){.pkt-alur .pkt-panah{display:none}.pkt-alur>div{min-width:calc(50% - 4px)}.pkt-angka{grid-template-columns:1fr 1fr}.pkt-judul h2{font-size:19px}.pkt-spp-hero{flex-wrap:wrap}}`;
  document.head.appendChild(s);
})();
