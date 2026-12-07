// ============================================================
//  MODUL: PPDB — Anggaran Daftar Ulang Santri Baru & Belanja Barang (khusus ruang B&C Putra)
//  Data di kuliah_pengaturan (per ruang), disimpan per entri lewat _kvGabung (tidak menimpa data orang lain):
//    ppdb:akses            { guru: { <guruId>: true } }              → diatur admin utama
//    ppdb:set:<TA>         { santri, basis, biayaTetap, catatan }
//    ppdb:ang:<TA>         { <id>: { kel, nama, harga, pcs, aktif, urut } }   (A per santri, B daftar ulang tahunan, C bersama, D SPP)
//    ppdb:kamar            { <id>: { nama, ranjang, perRanjang, penghuni, ket, urut } }  → kamar asrama putra (tidak per tahun)
//    ppdb:du:<TA>          { <id>: { nama, harga, aktif, urut } }  → daftar ulang santri lama (per santri)
//    ppdb:bayar:<TA>       { <id>: { nama, jenis: "baru"|"lama", cicil[] } }
//    ppdb:bel:<TA>         { <id>: { nama, angId, jumlah, harga, bayar, tglPesan, tglDatang, penjual, catatan, log[] } }
// ============================================================
const PPDB = { ta: "", tab: "ringkasan", set: {}, ang: {}, bel: {}, du: {}, kamar: {}, akses: (() => { try { return JSON.parse(localStorage.getItem("ppdbAkses") || "null") || {}; } catch (e) { return {}; } })(), cari: "", filter: "" };
const PPDB_KEL = {
  A: { n: "Keperluan Santri", ket: "dibeli untuk tiap santri", ik: "🛏️" },
  B: { n: "Daftar Ulang Tahunan", ket: "per santri, sekali setahun", ik: "💡" },
  C: { n: "Iuran Bersama Santri Baru", ket: "dibagi rata ke santri", ik: "🏫" },
  D: { n: "SPP", ket: "per santri", ik: "📗" },
};
const _ppRp = (n) => "Rp" + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _ppId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _ppHariIni = () => tanggalISO(new Date());

// ── Akses: admin utama + guru yang dicentang admin; hanya di ruang B&C Putra ──
function ppdbBolehAkses() {
  if ((STATE.ruang || "Pa") !== "Pa") return false;
  if (typeof isAdmin === "function" && isAdmin()) return true;
  return !!(STATE.guruId && (PPDB.akses.guru || {})[STATE.guruId]);
}
async function ppdbMuatAkses() {
  try {
    const baru = await _kvAmbil("ppdb:akses", {});
    const berubah = JSON.stringify(baru) !== JSON.stringify(PPDB.akses);
    PPDB.akses = baru || {}; try { localStorage.setItem("ppdbAkses", JSON.stringify(PPDB.akses)); } catch (e) {}
    if (berubah && typeof renderSidebar === "function") renderSidebar();
  } catch (e) {}
}
setTimeout(ppdbMuatAkses, 1800);

// ── Tahun ajaran: Juli–Juni; santri baru PPDB biasanya untuk tahun ajaran berikutnya ──
function _ppDaftarTa() {
  const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1, out = [];
  for (let i = -1; i <= 2; i++) out.push(`${y + i}/${y + i + 1}`);
  return out;
}
function _ppTaBawaan() { const d = new Date(), y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return `${y + 1}/${y + 2}`; }

async function renderPpdbInit() {
  const root = qs("ppdb-root"); if (!root) return;
  if (!ppdbBolehAkses()) { root.innerHTML = `<div class="card">🔒 Halaman PPDB hanya untuk orang yang diberi akses oleh admin (ruang B&C Putra).</div>`; return; }
  PPDB.ta = PPDB.ta || localStorage.getItem("ppdbTa") || _ppTaBawaan();
  root.innerHTML = `<div class="card" style="text-align:center;color:var(--text-secondary)">⏳ Memuat data PPDB…</div>`;
  await _ppMuat(); _ppGambar();
}
async function _ppMuat() {
  const ta = PPDB.ta;
  const [s, a, b, p, du] = await Promise.all([_kvAmbil("ppdb:set:" + ta, {}), _kvAmbil("ppdb:ang:" + ta, {}), _kvAmbil("ppdb:bel:" + ta, {}), _kvAmbil("ppdb:bayar:" + ta, {}), _kvAmbil("ppdb:du:" + ta, {})]);
  PPDB.set = s || {}; PPDB.ang = a || {}; PPDB.bel = b || {}; PPDB.bayar = p || {}; PPDB.du = du || {}; PPDB.kamar = (await _kvAmbil("ppdb:kamar", {}).catch(() => ({}))) || {};
}
async function ppGantiTa(ta) { PPDB.ta = ta; try { localStorage.setItem("ppdbTa", ta); } catch (e) {} await renderPpdbInit(); }

// ── Hitungan ──
function _ppHitung() {
  const ang = Object.entries(PPDB.ang).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.kel || "").localeCompare(b.kel || "") || (a.urut || 0) - (b.urut || 0));
  const aktif = ang.filter((x) => x.aktif !== false);
  const semuaBayar = Object.entries(PPDB.bayar || {}).map(([id, x]) => ({ id, ...x, masuk: (x.cicil || []).reduce((t, c) => t + (Number(c.jml) || 0), 0) }));
  const daftar = semuaBayar.filter((x) => x.jenis !== "lama"), daftarLama = semuaBayar.filter((x) => x.jenis === "lama");
  const basis = Math.max(1, Number(PPDB.set.basis) || 15), n = Math.max(daftar.length, Number(PPDB.set.santri) || 0);
  const jml = (k) => aktif.filter((x) => x.kel === k).reduce((t, x) => t + (Number(x.harga) || 0) * (k === "C" ? Number(x.pcs) || 1 : 1), 0);
  const per = { A: jml("A"), B: jml("B"), C: jml("C") / basis, D: jml("D") };
  const hitungan = per.A + per.B + per.C + per.D;
  const biaya = Number(PPDB.set.biayaTetap) || Math.ceil(hitungan / 1000) * 1000;
  const masuk = biaya * n;
  const rencana = (per.A + per.B + per.D) * n + jml("C");
  const bel = Object.entries(PPDB.bel).map(([id, x]) => ({ id, ...x, total: (Number(x.jumlah) || 0) * (Number(x.harga) || 0) }));
  bel.forEach((x) => { x.dibayar = x.bayar === "Lunas" ? x.total : x.bayar === "DP" || x.bayar === "Cicil" ? Math.min(x.total, Number(x.dibayar) || 0) : 0; });
  const lunas = bel.reduce((t, x) => t + x.dibayar, 0);
  const semua = bel.reduce((t, x) => t + x.total, 0);
  const impas = biaya > per.A + per.B + per.D ? Math.ceil(jml("C") / (biaya - per.A - per.B - per.D)) : null;
  const nyata = daftar.reduce((t, x) => t + x.masuk, 0), kas = daftar.length ? nyata : biaya * n;
  const du = Object.entries(PPDB.du || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.urut || 0) - (b.urut || 0)), duAktif = du.filter((x) => x.aktif !== false);
  const biayaLama = duAktif.reduce((t, x) => t + (Number(x.harga) || 0), 0), nLama = Math.max(daftarLama.length, Number(PPDB.set.santriLama) || 0);
  const nyataLama = daftarLama.reduce((t, x) => t + x.masuk, 0), masukLama = biayaLama * nLama;
  return { semuaBayar, daftarLama, du, duAktif, biayaLama, nLama, nyataLama, masukLama, daftar, nyata, kas, ang, aktif, basis, n, per, jmlC: jml("C"), hitungan, biaya, masuk, rencana, surplus: masuk - rencana, bel, lunas, belum: semua - lunas, semua, sisa: masuk - semua, impas };
}
function _ppTahap(x) {
  const hi = _ppHariIni();
  if (x.tglDatang && x.tglDatang <= hi) return { k: 3, n: "Sudah Datang", w: "#15803D" };
  if (x.tglPesan) return { k: 2, n: "Menunggu Datang", w: "#C2410C" };
  return { k: 1, n: "Rencana", w: "#64748B" };
}
const _ppSelisihHari = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 864e5) : null);
const _ppTgl = (s) => (s ? new Date(s + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

// ── Tampilan utama ──
function _ppGambar() {
  const root = qs("ppdb-root"), h = _ppHitung(), admin = isAdmin();
  const tab = (k, t) => `<button class="pp-tab ${PPDB.tab === k ? "on" : ""}" onclick="PPDB.tab='${k}';_ppGambar()">${t}</button>`;
  const kosong = !h.ang.length;
  root.innerHTML = `<div class="pp">
    <div class="pp-kepala"><i class="pp-orb a"></i><i class="pp-orb b"></i>
      <div><div class="pp-judul">🎒 PPDB · Daftar Ulang Santri Baru</div><div class="pp-sub">Rumah Tahfizh Al-Umm Putra Barabai · Paket B &amp; C Putra</div></div>
      <label class="pp-ta">Tahun Ajaran <select class="input" onchange="ppGantiTa(this.value)">${[...new Set([..._ppDaftarTa(), PPDB.ta])].sort().map((t) => `<option ${t === PPDB.ta ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    </div>
    <div class="pp-tabs">${tab("ringkasan", "📊 Ringkasan")}${tab("anggaran", "🧾 Anggaran")}${tab("bayar", "💳 Pembayaran")}${tab("belanja", "🛒 Belanja")}${tab("evaluasi", "🔍 Evaluasi")}${tab("semua", "🔄 Semua Santri")}${tab("kamar", "🛏️ Kamar")}${admin ? tab("akses", "🔐 Akses") : ""}${kosong ? "" : `<button class="pp-tab lapor" onclick="ppLaporan()">📤 Laporan</button>`}</div>
    ${PPDB.tab === "kamar" ? _ppKamar(h) : kosong && PPDB.tab !== "akses" ? _ppKosong() : PPDB.tab === "anggaran" ? _ppAnggaran(h) : PPDB.tab === "belanja" ? _ppBelanja(h) : PPDB.tab === "bayar" ? _ppBayar(h) : PPDB.tab === "evaluasi" ? _ppEvaluasi(h) : PPDB.tab === "semua" ? _ppSemua(h) : PPDB.tab === "akses" ? _ppAksesUI() : _ppRingkasan(h)}
  </div>`;
}
function _ppKosong() {
  const ada = PPDB_CONTOH[PPDB.ta];
  return `<div class="pp-kartu" style="text-align:center;padding:28px">
    <div style="font-size:40px">🗂️</div><div style="font-weight:800;margin:6px 0">Anggaran ${escapeHtml(PPDB.ta)} belum dibuat</div>
    <div class="pp-sub" style="margin-bottom:14px">Mulai dari rancangan Excel, salin dari tahun lalu, atau isi sendiri.</div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      ${ada ? `<button class="btn btn-accent" onclick="ppIsiContoh()">📥 Isi dari Rancangan Excel ${escapeHtml(PPDB.ta)}</button>` : ""}
      <button class="btn btn-outline" onclick="ppSalinTahunLalu()">📋 Salin dari Tahun Sebelumnya</button>
      <button class="btn btn-ghost" onclick="ppFormAng()">➕ Isi Sendiri</button></div></div>`;
}
function _ppRingkasan(h) {
  const pakai = h.kas ? Math.min(100, (h.semua / h.kas) * 100) : 0;
  const kpi = (ik, lbl, val, ket, warna, kuning) => `<div class="pp-kpi" style="--w:${warna}${kuning ? ";background:#FFF3B0" : ""}"><div class="pp-kpi-ik">${ik}</div><div><div class="pp-kpi-l">${lbl}</div><div class="pp-kpi-v">${val}</div><div class="pp-kpi-k">${ket}</div></div></div>`;
  const tahap = [1, 2, 3].map((k) => h.bel.filter((x) => _ppTahap(x).k === k).length);
  const terbaru = h.bel.slice().sort((a, b) => (b.tglPesan || "").localeCompare(a.tglPesan || "")).slice(0, 5);
  return `<div class="pp-kartu pp-santri">
      <div><div class="pp-kpi-l">Jumlah Santri Baru ${escapeHtml(PPDB.ta)}</div>
        ${h.daftar.length && h.daftar.length >= (Number(PPDB.set.santri) || 0) ? `<div class="pp-besar">${h.n} santri</div><div class="pp-sub">dihitung otomatis dari daftar Pembayaran</div>` : `<div style="display:flex;align-items:center;gap:8px;margin-top:4px"><button class="btn btn-ghost" onclick="ppUbahSantri(-1)">−</button>
        <input class="input" type="number" min="0" value="${h.n || ""}" placeholder="0" style="width:90px;text-align:center;font-size:20px;font-weight:800${h.n ? "" : ";background:#FFF3B0"}" onchange="ppSimpanSet({santri:+this.value||0})">
        <button class="btn btn-ghost" onclick="ppUbahSantri(1)">+</button><span class="pp-sub">santri</span></div>`}
        ${h.n ? "" : `<div class="pp-kuning">⚠️ Jumlah santri baru belum diisi</div>`}${h.daftar.length ? `<div class="pp-sub">${h.daftar.length} santri sudah tercatat di Pembayaran</div>` : ""}</div>
      <div><div class="pp-kpi-l">Biaya Daftar Ulang / Santri</div><div class="pp-besar">${_ppRp(h.biaya)}</div>
        <div class="pp-sub">${PPDB.set.biayaTetap ? "ditetapkan lembaga · hasil hitungan " + _ppRp(h.hitungan) : "hasil hitungan anggaran (dibulatkan ke ribuan)"}</div></div>
      <div><div class="pp-kpi-l">Titik Impas</div><div class="pp-besar">${h.impas ? h.impas + " santri" : "-"}</div><div class="pp-sub">jumlah santri minimal agar iuran bersama tertutup</div></div>
    </div>
    <div class="pp-kpi-grid">
      ${kpi("📥", "Total Uang Masuk", _ppRp(h.masuk), `${h.n} santri × ${_ppRp(h.biaya)}`, "#1D4ED8", !h.n)}
      ${h.daftar.length ? kpi("💳", "Sudah Diterima", _ppRp(h.nyata), `kurang ${_ppRp(Math.max(0, h.masuk - h.nyata))} dari target`, "#0891B2") : ""}
      ${kpi("🧾", "Rencana Pengeluaran", _ppRp(h.rencana), "sesuai anggaran yang aktif", "#7C3AED")}
      ${kpi(h.surplus >= 0 ? "📈" : "📉", h.surplus >= 0 ? "Selisih Lebih (Surplus)" : "Selisih Kurang (Defisit)", _ppRp(Math.abs(h.surplus)), "uang masuk − rencana pengeluaran", h.surplus >= 0 ? "#15803D" : "#B91C1C")}
      ${kpi("🛒", "Sudah Dibelanjakan", _ppRp(h.semua), `Dibayar ${_ppRp(h.lunas)} · Utang ${_ppRp(h.belum)}`, "#C2410C")}
      ${kpi("💰", "Sisa Uang", _ppRp(h.kas - h.semua), `${h.daftar.length ? "uang diterima" : "uang masuk"} − semua belanja`, h.kas - h.semua >= 0 ? "#0F766E" : "#B91C1C")}
    </div>
    <div class="pp-dua">
      <div class="pp-kartu"><div class="pp-h">Pemakaian Uang Daftar Ulang</div>
        <div class="pp-donat-w"><div class="pp-donat" style="--p:${pakai.toFixed(1)}"><div><b>${pakai.toFixed(0)}%</b><span>terpakai</span></div></div>
          <div class="pp-leg"><div><i style="background:#C2410C"></i>Dibelanjakan <b>${_ppRp(h.semua)}</b></div><div><i style="background:#1E6B4F"></i>Sisa <b>${_ppRp(h.kas - h.semua)}</b></div><div><i style="background:#94A3B8"></i>${h.daftar.length ? "Diterima" : "Uang Masuk"} <b>${_ppRp(h.kas)}</b></div></div></div>
        <div class="pp-h" style="margin-top:14px">Rincian Biaya per Santri</div>
        ${Object.entries(PPDB_KEL).map(([k, v]) => `<div class="pp-baris"><span>${v.ik} ${v.n}${k === "C" ? ` <small class="pp-sub">(${_ppRp(h.jmlC)} ÷ ${h.basis})</small>` : ""}</span><b>${_ppRp(h.per[k])}</b></div>`).join("")}
        <div class="pp-baris pp-total"><span>Jumlah</span><b>${_ppRp(h.hitungan)}</b></div></div>
      <div class="pp-kartu"><div class="pp-h">Progres Belanja</div>
        <div class="pp-tahap">${["Rencana", "Menunggu Datang", "Sudah Datang"].map((t, i) => `<div><b>${tahap[i]}</b><span>${t}</span></div>`).join("")}</div>
        ${terbaru.length ? terbaru.map(_ppItemRingkas).join("") : `<div class="pp-sub">Belum ada belanja.</div>`}
        <button class="btn btn-accent" style="width:100%;margin-top:10px" onclick="ppFormBel()">➕ Catat Belanja</button></div>
    </div>`;
}
function _ppItemRingkas(x) {
  const t = _ppTahap(x);
  return `<div class="pp-baris" style="cursor:pointer" onclick="ppFormBel('${x.id}')"><span><i class="pp-titik" style="background:${t.w}"></i>${escapeHtml(x.nama)} <small class="pp-sub">· ${t.n}</small></span><b>${_ppRp(x.total)}</b></div>`;
}

// ── Anggaran ──
function _ppAnggaran(h) {
  const blok = Object.entries(PPDB_KEL).map(([k, v]) => {
    const isi = h.ang.filter((x) => x.kel === k);
    return `<div class="pp-kartu"><div class="pp-h">${v.ik} ${k}. ${v.n} <small class="pp-sub">· ${v.ket}</small></div>
      ${isi.map((x) => `<div class="pp-ang ${x.aktif === false ? "mati" : ""}">
        <label class="pp-saklar" title="${x.aktif === false ? "Tidak dibeli tahun ini" : "Aktif"}"><input type="checkbox" ${x.aktif === false ? "" : "checked"} onchange="ppAktif('${x.id}',this.checked)"><i></i></label>
        <span class="nm">${escapeHtml(x.nama)}${x.aktif === false ? ' <small class="pp-sub">(tidak dibeli tahun ini)</small>' : ""}</span>
        <span class="hg">${_ppRp(x.harga)}${k === "C" ? ` × ${x.pcs || 1} = <b>${_ppRp((x.harga || 0) * (x.pcs || 1))}</b>` : ""}</span>
        <button class="btn btn-ghost pp-kecil" onclick="ppFormAng('${x.id}')">✏️</button></div>`).join("") || `<div class="pp-sub">Belum ada.</div>`}
      ${_ppTotalKel(k, h)}
      <button class="btn btn-ghost pp-kecil" style="margin-top:6px" onclick="ppFormAng('','${k}')">➕ Tambah</button></div>`;
  }).join("");
  return `<div class="pp-kartu pp-santri">
      <div><div class="pp-kpi-l">Pembagi Iuran Bersama</div><input class="input" type="number" min="1" value="${h.basis}" style="width:90px" onchange="ppSimpanSet({basis:+this.value||15})"> <span class="pp-sub">santri</span></div>
      <div><div class="pp-kpi-l">Biaya Ditetapkan Lembaga (boleh kosong)</div><input class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" value="${formatRibuan(PPDB.set.biayaTetap || "")}" placeholder="${formatRibuan(Math.ceil(h.hitungan / 1000) * 1000)}" style="width:160px" onchange="ppSimpanSet({biayaTetap:parseRibuan(this.value)})">
        <div class="pp-sub">Kosong = ikut hasil hitungan ${_ppRp(h.hitungan)}</div></div>
      <div><div class="pp-kpi-l">Biaya per Santri</div><div class="pp-besar">${_ppRp(h.biaya)}</div></div></div>
    <div class="pp-grid">${blok}</div>
    ${_ppRumusBiaya(h)}
    <div class="pp-sub" style="margin-top:8px">💡 Matikan saklar barang yang tahun ini tidak dibeli (mis. ranjang masih ada) — rencana pengeluaran dan biaya per santri langsung berkurang.</div>`;
}
async function ppAktif(id, on) { try { await _kvGabung("ppdb:ang:" + PPDB.ta, { [id]: { aktif: on } }); PPDB.ang[id].aktif = on; _ppGambar(); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); } }
async function ppSimpanSet(p) { try { PPDB.set = await _kvGabung("ppdb:set:" + PPDB.ta, p); _ppGambar(); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); } }
function ppUbahSantri(d) { ppSimpanSet({ santri: Math.max(0, (Number(PPDB.set.santri) || 0) + d) }); }
function ppFormAng(id, kel) {
  const x = (id && PPDB.ang[id]) || { kel: kel || "A", pcs: 1 };
  openModal(`<h3>${id ? "✏️ Ubah" : "➕ Tambah"} Barang Anggaran</h3>
    <div class="field"><label class="form-label">Kelompok</label><select id="pa-kel" class="input">${Object.entries(PPDB_KEL).map(([k, v]) => `<option value="${k}" ${x.kel === k ? "selected" : ""}>${k}. ${v.n}</option>`).join("")}</select></div>
    <div class="field"><label class="form-label">Nama Barang</label><input id="pa-nama" class="input" autocomplete="off" value="${escapeHtml(x.nama || "")}"></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:2"><label class="form-label">Harga (Rp)</label><input id="pa-harga" class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" value="${formatRibuan(x.harga || "")}"></div>
    <div class="field" style="flex:1"><label class="form-label">Jumlah (khusus Iuran Bersama)</label><input id="pa-pcs" class="input" type="number" min="1" value="${x.pcs || 1}"></div></div>
    <div style="display:flex;gap:8px;margin-top:12px">${id ? `<button class="btn btn-ghost" onclick="ppHapusAng('${id}')">🗑️ Hapus</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="ppSimpanAng('${id || ""}')">💾 Simpan</button></div>`);
}
async function ppSimpanAng(id) {
  const nama = qs("pa-nama").value.trim(); if (!nama) { toast("Nama barang wajib diisi", "err"); return; }
  const kel = qs("pa-kel").value, baru = !id; id = id || _ppId();
  const row = { kel, nama, harga: parseRibuan(qs("pa-harga").value), pcs: +qs("pa-pcs").value || 1 };
  if (baru) { row.aktif = true; row.urut = Date.now(); }
  try { await _kvGabung("ppdb:ang:" + PPDB.ta, { [id]: row }); PPDB.ang[id] = { ...(PPDB.ang[id] || {}), ...row }; closeModal(); _ppGambar(); toast("Anggaran disimpan", "ok"); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function ppHapusAng(id) {
  if (!(await konfirmasiTema(`Hapus "${PPDB.ang[id]?.nama}" dari anggaran?`, { ikon: "🗑️", judul: "Hapus Barang" }))) return;
  try { await _kvGabung("ppdb:ang:" + PPDB.ta, { [id]: null }); delete PPDB.ang[id]; closeModal(); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Belanja (riwayat + progres) ──
function _ppBelanja(h) {
  const cari = PPDB.cari.toLowerCase();
  const L = h.bel.filter((x) => (!cari || (x.nama + " " + (x.penjual || "")).toLowerCase().includes(cari)) && (!PPDB.filter || (PPDB.filter === "luar" ? !x.angId : PPDB.filter === "belum" ? x.dibayar < x.total : String(_ppTahap(x).k) === PPDB.filter)))
    .sort((a, b) => (b.tglPesan || "9").localeCompare(a.tglPesan || "9"));
  const kartu = L.map((x) => {
    const t = _ppTahap(x), hari = _ppSelisihHari(x.tglPesan, x.tglDatang || (t.k === 2 ? _ppHariIni() : "")), ang = x.angId && (PPDB.ang[x.angId] || (PPDB.du || {})[x.angId.replace(/^du:/, "")]);
    return `<div class="pp-bel" onclick="ppFormBel('${x.id}')">
      <div class="pp-bel-a"><div class="nm">${escapeHtml(x.nama)}</div>
        <div class="pp-sub">${x.jumlah} × ${_ppRp(x.harga)} · ${escapeHtml(x.penjual || "penjual belum diisi")}</div>
        <div class="pp-chip-w">${ang ? `<span class="pp-chip">🧾 ${escapeHtml(ang.nama)}</span>` : `<span class="pp-chip luar">⚠️ Di Luar Anggaran</span>`}
          ${_ppChipBayar(x)}${(x.nota || []).length ? `<span class="pp-chip">📎 ${x.nota.length} nota</span>` : ""}</div></div>
      <div class="pp-bel-b"><div class="pp-besar">${_ppRp(x.total)}</div>
        <div class="pp-langkah">${["Rencana", "Dipesan", "Datang"].map((s, i) => `<span class="${t.k > i ? "on" : ""}" style="--w:${t.w}">${s}</span>`).join("")}</div>
        <div class="pp-sub">Pesan ${_ppTgl(x.tglPesan)} · Datang ${_ppTgl(x.tglDatang)}${hari != null ? ` · <b>${hari} hari</b>${t.k === 2 ? " menunggu" : ""}` : ""}</div></div></div>`;
  }).join("");
  const f = (k, t) => `<button class="pp-tab kecil ${PPDB.filter === k ? "on" : ""}" onclick="PPDB.filter='${k}';_ppGambar()">${t}</button>`;
  return `<div class="pp-kartu" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <input class="input" style="flex:1;min-width:180px" placeholder="Cari barang / penjual" value="${escapeHtml(PPDB.cari)}" oninput="PPDB.cari=this.value;clearTimeout(window._ppT);window._ppT=setTimeout(()=>{_ppGambar();const i=document.querySelector('.pp input[placeholder^=Cari]');i&&(i.focus(),i.setSelectionRange(99,99))},350)">
      <button class="btn btn-accent" onclick="ppFormBel()">➕ Catat Belanja</button>
      <div style="display:flex;gap:4px;flex-wrap:wrap;width:100%">${f("", "Semua")}${f("2", "Menunggu Datang")}${f("3", "Sudah Datang")}${f("belum", "Belum Lunas")}${f("luar", "Di Luar Anggaran")}</div></div>
    <div class="pp-grid-bel">${kartu || `<div class="pp-kartu pp-sub">Belum ada belanja yang cocok.</div>`}</div>
    <div class="pp-kartu pp-baris pp-total"><span>Total ${L.length} belanja</span><b>${_ppRp(L.reduce((t, x) => t + x.total, 0))}</b></div>`;
}
function ppFormBel(id) {
  const x = (id && PPDB.bel[id]) || { jumlah: 1, bayar: "Belum Lunas", tglPesan: _ppHariIni() };
  const ang = Object.entries(PPDB.ang).sort((a, b) => (a[1].kel || "").localeCompare(b[1].kel || ""));
  const log = (x.log || []).slice(-6).reverse();
  _PP_NOTA = (x.nota || []).slice();
  openModal(`<h3>${id ? "✏️ Ubah" : "🛒 Catat"} Belanja</h3>
    <div class="field"><label class="form-label">Nama Barang</label><input id="pb-nama" class="input" autocomplete="off" value="${escapeHtml(x.nama || "")}"></div>
    <div class="field"><label class="form-label">Masuk Anggaran</label><select id="pb-ang" class="input"><option value="">⚠️ Di Luar Anggaran (dicatat untuk evaluasi)</option>${ang.map(([k, v]) => `<option value="${k}" ${x.angId === k ? "selected" : ""}>${v.kel}. ${escapeHtml(v.nama)}</option>`).join("")}${Object.keys(PPDB.du || {}).length ? `<optgroup label="Daftar Ulang Santri Lama">${Object.entries(PPDB.du).map(([k, v]) => `<option value="du:${k}" ${x.angId === "du:" + k ? "selected" : ""}>${escapeHtml(v.nama)}</option>`).join("")}</optgroup>` : ""}</select></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label class="form-label">Jumlah</label><input id="pb-jml" class="input" type="number" min="1" value="${x.jumlah || 1}"></div>
      <div class="field" style="flex:2"><label class="form-label">Harga Satuan (Rp)</label><input id="pb-harga" class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" value="${formatRibuan(x.harga || "")}"></div></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label class="form-label">Tanggal Pesan</label><input id="pb-pesan" class="input" type="date" value="${x.tglPesan || ""}"></div>
      <div class="field" style="flex:1"><label class="form-label">Tanggal Datang</label><input id="pb-datang" class="input" type="date" value="${x.tglDatang || ""}"></div></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label class="form-label">Pembayaran</label><select id="pb-bayar" class="input">${["Belum Lunas", "DP", "Cicil", "Lunas"].map((s) => `<option ${x.bayar === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      <div class="field" style="flex:1"><label class="form-label">Sudah Dibayar (Rp)</label><input id="pb-dibayar" class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" value="${formatRibuan(x.dibayar || "")}" placeholder="untuk DP / Cicil"></div></div>
    <div style="display:flex;gap:8px">
      <div class="field" style="flex:2"><label class="form-label">Penjual</label><input id="pb-jual" class="input" list="pb-jual-l" autocomplete="off" value="${escapeHtml(x.penjual || "")}"><datalist id="pb-jual-l">${[...new Set(Object.values(PPDB.bel).map((b) => b.penjual).filter(Boolean))].map((p) => `<option value="${escapeHtml(p)}">`).join("")}</datalist></div></div>
    <div class="field"><label class="form-label">Foto Nota / Bukti</label><div id="pb-nota">${_ppHtmlNota()}</div></div>
    <div class="field"><label class="form-label">Catatan</label><input id="pb-cat" class="input" autocomplete="off" value="${escapeHtml(x.catatan || "")}"></div>
    ${log.length ? `<div class="pp-sub" style="margin-top:6px"><b>Riwayat:</b><br>${log.map((l) => `${new Date(l.t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} · ${escapeHtml(l.oleh || "")} · ${escapeHtml(l.aksi)}`).join("<br>")}</div>` : ""}
    <div style="display:flex;gap:8px;margin-top:12px">${id ? `<button class="btn btn-ghost" onclick="ppHapusBel('${id}')">🗑️ Hapus</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="ppSimpanBel('${id || ""}')">💾 Simpan</button></div>`);
}
async function ppSimpanBel(id) {
  const nama = qs("pb-nama").value.trim(); if (!nama) { toast("Nama barang wajib diisi", "err"); return; }
  const lama = (id && PPDB.bel[id]) || null; id = id || _ppId();
  const row = { nama, angId: qs("pb-ang").value, jumlah: +qs("pb-jml").value || 1, harga: parseRibuan(qs("pb-harga").value), tglPesan: qs("pb-pesan").value, tglDatang: qs("pb-datang").value, bayar: qs("pb-bayar").value, dibayar: parseRibuan(qs("pb-dibayar").value), nota: _PP_NOTA.slice(), penjual: qs("pb-jual").value.trim(), catatan: qs("pb-cat").value.trim() };
  const ubah = !lama ? "dicatat" : [(lama.bayar !== row.bayar || (lama.dibayar || 0) !== row.dibayar) && "pembayaran → " + row.bayar + (row.bayar === "DP" || row.bayar === "Cicil" ? " " + _ppRp(row.dibayar) : ""), (lama.nota || []).length !== row.nota.length && "nota diperbarui", lama.tglDatang !== row.tglDatang && row.tglDatang && "barang datang " + _ppTgl(row.tglDatang), (lama.harga !== row.harga || lama.jumlah !== row.jumlah) && "harga/jumlah diubah"].filter(Boolean).join(", ") || "diubah";
  row.log = [...((lama && lama.log) || []), { t: Date.now(), oleh: STATE.guruNama || "", aksi: ubah }].slice(-30);
  try { await _kvGabung("ppdb:bel:" + PPDB.ta, { [id]: row }); PPDB.bel[id] = row; closeModal(); _ppGambar(); toast("Belanja disimpan", "ok"); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function ppHapusBel(id) {
  if (!(await konfirmasiTema(`Hapus belanja "${PPDB.bel[id]?.nama}"?`, { ikon: "🗑️", judul: "Hapus Belanja" }))) return;
  try { await _kvGabung("ppdb:bel:" + PPDB.ta, { [id]: null }); delete PPDB.bel[id]; closeModal(); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Evaluasi: anggaran vs realisasi + belanja di luar anggaran ──
function _ppEvaluasi(h) {
  const baris = h.ang.map((a) => {
    const rencana = (Number(a.harga) || 0) * (a.kel === "C" ? Number(a.pcs) || 1 : h.n), real = h.bel.filter((b) => b.angId === a.id), nyata = real.reduce((t, b) => t + b.total, 0);
    const satuan = _ppSatuan(a, real, h.n);
    const sel = rencana - nyata;
    return `<tr class="${a.aktif === false ? "mati" : ""}"><td>${a.kel}. ${escapeHtml(a.nama)}${a.aktif === false ? ' <small class="pp-sub">(nonaktif)</small>' : ""}</td><td>${_ppRp(a.harga)}</td><td>${satuan != null ? _ppRp(satuan) : "-"}</td>
      <td>${a.kel === "C" || h.n ? _ppRp(rencana) : '<span class="pp-kuning">isi jumlah santri</span>'}</td><td>${real.length ? _ppRp(nyata) : "-"}</td>
      <td style="color:${sel >= 0 ? "#15803D" : "#B91C1C"};font-weight:700">${real.length ? (sel >= 0 ? "+" : "−") + _ppRp(Math.abs(sel)) : "-"}</td></tr>`;
  }).join("");
  const luar = h.bel.filter((b) => !b.angId);
  return `<div class="pp-kartu"><div class="pp-h">Anggaran vs Realisasi</div><div style="overflow:auto"><table class="pp-tabel">
      <thead><tr><th>Barang</th><th>Harga Anggaran</th><th>Biaya Nyata per Santri / Unit</th><th>Rencana</th><th>Realisasi</th><th>Selisih</th></tr></thead><tbody>${baris}</tbody></table></div>
      <div class="pp-sub" style="margin-top:6px">Hijau = lebih hemat dari anggaran · Merah = melebihi anggaran. Harga Nyata bisa dipakai untuk anggaran tahun depan.</div></div>
    <div class="pp-kartu"><div class="pp-h">⚠️ Belanja di Luar Anggaran (${luar.length})</div>
      ${luar.map((b) => `<div class="pp-baris"><span>${escapeHtml(b.nama)} <small class="pp-sub">${b.jumlah} × ${_ppRp(b.harga)}</small></span><b>${_ppRp(b.total)}</b></div>`).join("") || `<div class="pp-sub">Tidak ada — semua belanja sesuai anggaran.</div>`}
      ${luar.length ? `<div class="pp-sub" style="margin-top:6px">Pertimbangkan memasukkan barang ini ke anggaran tahun depan.</div>` : ""}</div>
    <div class="pp-kartu"><div class="pp-h">Catatan Evaluasi Tahun Depan</div>
      <textarea class="input" rows="4" placeholder="Mis. Lemari: harga naik jadi Rp1.000.000; ada permintaan kursi guru besar" onchange="ppSimpanSet({catatan:this.value})">${escapeHtml(PPDB.set.catatan || "")}</textarea>
      <button class="btn btn-outline" style="margin-top:8px" onclick="ppSalinKeDepan()">📋 Buat Anggaran Tahun Depan dari Harga Nyata</button></div>`;
}
// Biaya nyata per santri (A/B/D) atau per unit (C); bila jumlah santri belum diisi, pakai jumlah terbanyak di nota
function _ppSatuan(a, real, n) {
  if (!real.length) return null;
  const nyata = real.reduce((t, b) => t + (Number(b.jumlah) || 0) * (Number(b.harga) || 0), 0);
  const bagi = a.kel === "C" ? real.reduce((t, b) => t + (Number(b.jumlah) || 0), 0) : n || Math.max(...real.map((b) => Number(b.jumlah) || 1));
  return Math.round(nyata / Math.max(1, bagi));
}
function _ppTaGeser(ta, d) { const [a] = ta.split("/").map(Number); return `${a + d}/${a + d + 1}`; }
async function _ppTulisAnggaran(ta, ang) {
  const isi = {}; Object.values(ang).forEach((x, i) => { isi[_ppId() + i] = { ...x, urut: x.urut || i }; });
  await _kvGabung("ppdb:ang:" + ta, isi);
}
async function ppSalinTahunLalu() {
  const lalu = _ppTaGeser(PPDB.ta, -1), ang = await _kvAmbil("ppdb:ang:" + lalu, {}), set = await _kvAmbil("ppdb:set:" + lalu, {});
  if (!Object.keys(ang || {}).length) { toast(`Anggaran ${lalu} juga belum ada`, "warn"); return; }
  try { await _ppTulisAnggaran(PPDB.ta, ang); await _kvGabung("ppdb:set:" + PPDB.ta, { basis: set.basis || 15 }); await renderPpdbInit(); toast(`Anggaran disalin dari ${lalu}`, "ok"); } catch (e) { toast("Gagal: " + e.message, "err"); }
}
async function ppSalinKeDepan() {
  const depan = _ppTaGeser(PPDB.ta, 1), ada = await _kvAmbil("ppdb:ang:" + depan, {});
  if (Object.keys(ada || {}).length) { toast(`Anggaran ${depan} sudah ada — tidak ditimpa`, "warn"); return; }
  if (!(await konfirmasiTema(`Buat anggaran ${depan} dari anggaran ${PPDB.ta}, memakai harga nyata belanja bila ada?`, { ikon: "📋", judul: "Anggaran Tahun Depan" }))) return;
  const ang = {}; Object.entries(PPDB.ang).forEach(([id, a]) => {
    const s = _ppSatuan(a, Object.values(PPDB.bel).filter((b) => b.angId === id), Number(PPDB.set.santri) || 0);
    ang[id] = { ...a, aktif: true, harga: s ? Math.round(s / 1000) * 1000 : a.harga };
  });
  try { await _ppTulisAnggaran(depan, ang); await _kvGabung("ppdb:set:" + depan, { basis: PPDB.set.basis || 15 }); toast(`Anggaran ${depan} dibuat — periksa lagi harganya`, "ok"); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Akses (admin utama) ──
function _ppAksesUI() {
  const peta = PPDB.akses.guru || {};
  const guru = (LOOKUP.guruAll || []).filter((g) => g.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
  return `<div class="pp-kartu"><div class="pp-h">🔐 Siapa Saja yang Boleh Membuka PPDB</div><div class="pp-sub" style="margin-bottom:8px">Admin utama selalu bisa. Centang guru lain yang boleh melihat & mencatat belanja.</div>
    <input class="input" placeholder="Cari nama guru" style="margin-bottom:8px" oninput="qsa('.pp-ak').forEach(b=>b.hidden=!b.dataset.n.includes(this.value.toLowerCase()))">
    <div style="max-height:50vh;overflow:auto;border:1px solid var(--border-soft);border-radius:10px">${guru.map((g) => `<label class="pp-ak pp-baris" data-n="${escapeHtml(g.nama.toLowerCase())}" style="padding:7px 10px;cursor:pointer"><span>${escapeHtml(g.nama)}</span><input type="checkbox" class="pp-ak-c" data-g="${g.id}" ${peta[g.id] ? "checked" : ""}></label>`).join("")}</div>
    <button class="btn btn-accent" style="margin-top:10px" onclick="ppSimpanAkses()">💾 Simpan Akses</button></div>`;
}
async function ppSimpanAkses() {
  const guru = {}; qsa(".pp-ak-c").forEach((c) => { if (c.checked) guru[c.dataset.g] = true; });
  const nilai = { guru, diubah: new Date().toISOString() };
  try { await _kvSimpan("ppdb:akses", nilai); PPDB.akses = nilai; localStorage.setItem("ppdbAkses", JSON.stringify(nilai)); toast(`Akses PPDB disimpan (${Object.keys(guru).length} guru + admin utama)`, "ok"); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Data awal dari "Rancangan Biaya Santri Baru 2027-2028.xlsx" & sheet "PPDB - Belanja Barang" ──
const _ppA = (kel, nama, harga, pcs) => ({ kel, nama, harga: harga * 1000, pcs: pcs || 1, aktif: true });
const _PP_B = [_ppA("B", "Listrik", 300), _ppA("B", "PDAM", 150), _ppA("B", "Pemeliharaan (RO, Mesin Air, dll)", 550), _ppA("B", "Kebersihan", 300), _ppA("B", "Kesehatan", 200)];
const PPDB_CONTOH = {
  "2026/2027": {
    ang: { ks: _ppA("A", "Kasur + Bantal", 700), lm: _ppA("A", "Lemari", 800), rj: _ppA("A", "Ranjang", 1450), mk: _ppA("A", "Meja + Kursi Siswa", 300), sr: _ppA("A", "Seragam (B. Olahraga & Batik + Jahit)", 400), bk: _ppA("A", "Buku Pelajaran, Kamus dan Buku Dzikir", 550), tp: _ppA("A", "Triplek", 50),
      ..._PP_B.reduce((o, x, i) => ((o["b" + i] = x), o), {}),
      gh: _ppA("C", "Gantungan Handuk / Baju", 600, 4), rs: _ppA("C", "Rak Sepatu", 400, 4), mg: _ppA("C", "Meja Guru", 600, 2), kg: _ppA("C", "Kursi Guru", 500, 1), kp: _ppA("C", "Kipas Angin Tornado + Pasang", 750, 6), gl: _ppA("C", "Galon + Penyangga", 100, 2), pt: _ppA("C", "Papan Tulis Berjalan", 1600, 1),
      spp: _ppA("D", "SPP Bulan Juli", 850) },
    bel: [["Ranjang Tingkat", "rj", 7, 2900000, "2026-04-25", "2026-06-22", "Abu Subki"], ["Gantungan Handuk dan Baju", "gh", 2, 400000, "2026-04-25", "2026-06-23", "Abu Subki"], ["Rak Sepatu", "rs", 3, 600000, "2026-04-25", "2026-06-24", "Abu Subki"],
      ["Papan Tulis Roda", "pt", 1, 1600000, "2026-04-25", "2026-06-25", "Abu Subki"], ["Meja & Kursi Belajar", "mk", 20, 300000, "2026-04-25", "2026-05-19", "Tukang Kayu - Rasau"], ["Lemari", "lm", 21, 900000, "2026-04-25", "2026-05-19", "Tukang Kayu - Rasau"],
      ["Kasur", "ks", 20, 463000, "2026-04-04", "2026-04-14", "Shopee (INOAC)"], ["Bantal", "ks", 20, 50000, "2026-04-30", "2026-04-30", "Meubel RAIS - Pasar Barabai"], ["Kipas + Pasang", "kp", 2, 735000, "2026-04-24", "2026-04-24", "Relasi - Pasar Barabai"],
      ["Meja Guru Sedang (Lab)", "mg", 1, 350000, "2026-04-30", "2026-04-30", "Meubel RAIS - Pasar Barabai"], ["Meja Guru Besar (Kelas)", "mg", 1, 500000, "2026-04-30", "2026-04-30", "Meubel RAIS - Pasar Barabai"]],
  },
  "2027/2028": {
    ang: { ks: _ppA("A", "Kasur + Bantal", 700), lm: _ppA("A", "Lemari", 950), rj: _ppA("A", "Ranjang", 1450), mk: _ppA("A", "Meja + Kursi Siswa", 350), sr: _ppA("A", "Seragam (B. Olahraga & Batik + Jahit)", 700), bk: _ppA("A", "Buku Pelajaran, Kamus dan Buku Dzikir", 550), tp: _ppA("A", "Triplek", 70),
      ..._PP_B.reduce((o, x, i) => ((o["b" + i] = x), o), {}),
      gh: _ppA("C", "Gantungan Handuk / Baju", 600, 4), rs: _ppA("C", "Rak Sepatu", 400, 4), mg: _ppA("C", "Meja Guru", 600, 2), kg: _ppA("C", "Kursi Guru", 500, 1), kp: _ppA("C", "Kipas Angin Tornado + Pasang", 750, 6), md: _ppA("C", "Mading", 1600, 1), gl: _ppA("C", "Galon + Penyangga", 100, 2), pt: _ppA("C", "Papan Tulis Berjalan", 1600, 2),
      spp: _ppA("D", "SPP Bulan Juli", 850) },
    bel: [], catatan: "Lemari: harga sebelumnya Rp800.000, terbaru Rp1.000.000 (sudah pas).\nMeja Kursi: ada permintaan kursi guru yang besar.\nPerlu dievaluasi: Seragam Putih, Baju Olahraga, Kasur, Bantal.",
  },
};
async function ppIsiContoh() {
  const c = PPDB_CONTOH[PPDB.ta]; if (!c) return;
  const sudah = await _kvAmbil("ppdb:ang:" + PPDB.ta, {});
  if (Object.keys(sudah || {}).length) { toast("Anggaran tahun ini sudah ada — tidak ditimpa", "warn"); await renderPpdbInit(); return; }
  const awal = Date.now().toString(36), peta = {}, ang = {};
  Object.entries(c.ang).forEach(([k, x], i) => { peta[k] = awal + k; ang[awal + k] = { ...x, urut: i }; });
  const bel = {}; c.bel.forEach(([nama, a, jumlah, harga, tglPesan, tglDatang, penjual], i) => { bel[awal + "b" + i] = { nama, angId: peta[a], jumlah, harga, tglPesan, tglDatang, penjual, bayar: "Lunas", catatan: "", log: [{ t: Date.now(), oleh: STATE.guruNama || "", aksi: "dimasukkan dari sheet PPDB - Belanja Barang" }] }; });
  try {
    await _kvGabung("ppdb:ang:" + PPDB.ta, ang);
    if (c.bel.length) await _kvGabung("ppdb:bel:" + PPDB.ta, bel);
    await _kvGabung("ppdb:set:" + PPDB.ta, { basis: 15, ...(c.catatan ? { catatan: c.catatan } : {}) });
    await renderPpdbInit(); toast("Data rancangan dimasukkan", "ok");
  } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Status bayar belanja (Belum Lunas / DP / Cicil / Lunas) ──
function _ppChipBayar(x) {
  if (x.bayar === "Lunas") return '<span class="pp-chip lunas">✅ Lunas</span>';
  if (x.bayar === "DP" || x.bayar === "Cicil") return `<span class="pp-chip dp">💸 ${x.bayar} ${_ppRp(x.dibayar)} · sisa ${_ppRp(x.total - x.dibayar)}</span>`;
  return '<span class="pp-chip belum">⏳ Belum Lunas</span>';
}
// ── Foto nota → Arsip Drive (folder PPDB/<TA>/Nota Belanja) ──
let _PP_NOTA = [];
function _ppHtmlNota() {
  return `<div class="pp-nota">${_PP_NOTA.map((n, i) => `<span class="pp-chip"><a href="#" onclick="arsipLihat(_PP_NOTA[${i}]);return false">📎 ${escapeHtml(n.nama || "nota")}</a> <a href="#" title="Lepas" onclick="_PP_NOTA.splice(${i},1);qs('pb-nota').innerHTML=_ppHtmlNota();return false">✕</a></span>`).join("")}
    <button type="button" class="btn btn-ghost pp-kecil" onclick="ppUnggahNota()">📷 Tambah Foto Nota</button></div>`;
}
async function ppUnggahNota() {
  if (typeof arsipUnggah !== "function") { toast("Arsip Drive belum siap", "err"); return; }
  const fl = await arsipPilihBerkas("image/*,application/pdf"); if (!fl) return;
  const nama = (qs("pb-nama")?.value || "belanja").trim();
  try {
    if (typeof setGlobalLoading === "function") setGlobalLoading(true, "Mengunggah nota ke Arsip Drive…");
    const h = await arsipUnggah(fl, { jalur: ["PPDB", PPDB.ta.replace("/", "-"), "Nota Belanja"], nama: arsipNamaBerkas(["Nota", nama]), ket: `Nota belanja PPDB ${PPDB.ta} · ${nama}` });
    _PP_NOTA.push({ id: h.id, url: h.url, nama: h.nama, t: Date.now() }); qs("pb-nota").innerHTML = _ppHtmlNota();
    toast("Nota terunggah — tekan Simpan", "ok");
  } catch (e) { toast("Gagal mengunggah: " + (e.message || e), "err"); }
  finally { if (typeof setGlobalLoading === "function") setGlobalLoading(false); }
}

// ── Pembayaran daftar ulang per santri (bisa dicicil) ──
function _ppBayar(h) {
  const cari = (PPDB.cariB || "").toLowerCase();
  const L = h.semuaBayar.filter((x) => !cari || (x.nama || "").toLowerCase().includes(cari)).sort((a, b) => (a.nama || "").localeCompare(b.nama || "", "id"));
  const lunasN = h.semuaBayar.filter((x) => x.masuk >= _ppTarget(h, x)).length, nyataSemua = h.nyata + h.nyataLama, targetSemua = h.masuk + h.masukLama;
  const kartu = L.map((x) => { const tg = _ppTarget(h, x), p = tg ? Math.min(100, (x.masuk / tg) * 100) : 0, ok = tg > 0 && x.masuk >= tg;
    return `<div class="pp-bel" onclick="ppFormBayar('${x.id}')"><div class="pp-bel-a"><div class="nm">${escapeHtml(x.nama)} <span class="pp-chip ${x.jenis === "lama" ? "" : "lunas"}">${x.jenis === "lama" ? "Santri Lama" : "Santri Baru"}</span></div>
      <div class="pp-sub">${(x.cicil || []).length}× bayar · terakhir ${_ppTgl((x.cicil || []).slice(-1)[0]?.tgl)}</div>
      <div class="pp-mini"><i style="width:${p.toFixed(1)}%;background:${ok ? "#15803D" : "#C2410C"}"></i></div></div>
      <div class="pp-bel-b"><div class="pp-besar">${_ppRp(x.masuk)}</div>${ok ? '<span class="pp-chip lunas">✅ Lunas</span>' : `<span class="pp-chip belum">kurang ${_ppRp(tg - x.masuk)}</span>`}</div></div>`; }).join("");
  return `<div class="pp-kpi-grid tiga">
      <div class="pp-kpi" style="--w:#1D4ED8"><div class="pp-kpi-ik">👥</div><div><div class="pp-kpi-l">Santri Terdaftar</div><div class="pp-kpi-v">${h.semuaBayar.length}</div><div class="pp-kpi-k">${h.daftar.length} baru · ${h.daftarLama.length} lama · ${lunasN} lunas</div></div></div>
      <div class="pp-kpi" style="--w:#0891B2"><div class="pp-kpi-ik">💳</div><div><div class="pp-kpi-l">Sudah Diterima</div><div class="pp-kpi-v">${_ppRp(nyataSemua)}</div><div class="pp-kpi-k">target ${_ppRp(targetSemua)}</div></div></div>
      <div class="pp-kpi" style="--w:#B91C1C"><div class="pp-kpi-ik">⏳</div><div><div class="pp-kpi-l">Belum Dibayar</div><div class="pp-kpi-v">${_ppRp(Math.max(0, targetSemua - nyataSemua))}</div><div class="pp-kpi-k">baru ${_ppRp(h.biaya)} · lama ${_ppRp(h.biayaLama)}</div></div></div></div>
    <div class="pp-kartu" style="display:flex;gap:8px;flex-wrap:wrap"><input class="input" style="flex:1;min-width:180px" placeholder="Cari nama santri" value="${escapeHtml(PPDB.cariB || "")}" oninput="PPDB.cariB=this.value;clearTimeout(window._ppT);window._ppT=setTimeout(()=>{_ppGambar();const i=document.querySelector('.pp input[placeholder^=Cari]');i&&(i.focus(),i.setSelectionRange(99,99))},350)">
      <button class="btn btn-accent" onclick="ppFormBayar()">➕ Tambah Santri / Pembayaran</button></div>
    <div class="pp-grid-bel">${kartu || '<div class="pp-kartu pp-sub">Belum ada santri baru yang tercatat membayar. Selama kosong, uang masuk memakai perkiraan (jumlah santri × biaya).</div>'}</div>`;
}
function ppFormBayar(id) {
  const x = (id && PPDB.bayar[id]) || { cicil: [] }, h = _ppHitung(), masuk = (x.cicil || []).reduce((t, c) => t + (Number(c.jml) || 0), 0);
  const nama = [...new Set((LOOKUP.siswa || LOOKUP.siswaAll || []).map((s) => s.nama).filter(Boolean))];
  openModal(`<h3>💳 ${id ? "Pembayaran Santri" : "Tambah Santri Baru"}</h3>
    <div class="field"><label class="form-label">Nama Santri</label><input id="py-nama" class="input" list="py-nama-l" autocomplete="off" value="${escapeHtml(x.nama || "")}"><datalist id="py-nama-l">${nama.map((n) => `<option value="${escapeHtml(n)}">`).join("")}</datalist></div>
    <div class="field"><label class="form-label">Jenis Santri</label><select id="py-jenis" class="input"><option value="baru">Santri Baru (biaya ${_ppRp(h.biaya)})</option><option value="lama" ${x.jenis === "lama" || (!id && PPDB.tab === "semua") ? "selected" : ""}>Santri Lama (daftar ulang ${_ppRp(h.biayaLama)})</option></select></div>
    ${(x.cicil || []).length ? `<div class="pp-kartu" style="padding:8px 12px;margin-bottom:8px">${x.cicil.map((c, i) => `<div class="pp-baris"><span>${_ppTgl(c.tgl)} <small class="pp-sub">${escapeHtml(c.oleh || "")}</small></span><span><b>${_ppRp(c.jml)}</b> <a href="#" title="Hapus" onclick="ppHapusCicil('${id}',${i});return false">✕</a></span></div>`).join("")}
      <div class="pp-baris pp-total"><span>Total dibayar</span><b>${_ppRp(masuk)}</b></div><div class="pp-sub">${masuk >= _ppTarget(h, x) ? "✅ Sudah lunas" : "Kurang " + _ppRp(_ppTarget(h, x) - masuk)}</div></div>` : ""}
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label class="form-label">Tanggal Bayar</label><input id="py-tgl" class="input" type="date" value="${_ppHariIni()}"></div>
      <div class="field" style="flex:1"><label class="form-label">Jumlah Bayar (Rp)</label><input id="py-jml" class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" placeholder="${formatRibuan(Math.max(0, _ppTarget(h, x) - masuk))}"></div></div>
    <div style="display:flex;gap:8px;margin-top:12px">${id ? `<button class="btn btn-ghost" onclick="ppHapusBayar('${id}')">🗑️ Hapus Santri</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="ppSimpanBayar('${id || ""}')">💾 Simpan</button></div>`);
}
async function ppSimpanBayar(id) {
  const nama = qs("py-nama").value.trim(); if (!nama) { toast("Nama santri wajib diisi", "err"); return; }
  const lama = (id && PPDB.bayar[id]) || { cicil: [] }, jml = parseRibuan(qs("py-jml").value); id = id || _ppId();
  const row = { nama, jenis: qs("py-jenis").value, cicil: [...(lama.cicil || []), ...(jml ? [{ tgl: qs("py-tgl").value || _ppHariIni(), jml, oleh: STATE.guruNama || "" }] : [])] };
  try { await _kvGabung("ppdb:bayar:" + PPDB.ta, { [id]: row }); PPDB.bayar[id] = row; closeModal(); _ppGambar(); toast(jml ? "Pembayaran dicatat" : "Santri disimpan", "ok"); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function ppHapusCicil(id, i) {
  if (!(await konfirmasiTema("Hapus catatan pembayaran ini?", { ikon: "🗑️", judul: "Hapus Pembayaran" }))) return;
  const row = { ...PPDB.bayar[id], cicil: PPDB.bayar[id].cicil.filter((_, j) => j !== i) };
  try { await _kvGabung("ppdb:bayar:" + PPDB.ta, { [id]: row }); PPDB.bayar[id] = row; ppFormBayar(id); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}
async function ppHapusBayar(id) {
  if (!(await konfirmasiTema(`Hapus ${PPDB.bayar[id]?.nama} beserta semua pembayarannya?`, { ikon: "🗑️", judul: "Hapus Santri" }))) return;
  try { await _kvGabung("ppdb:bayar:" + PPDB.ta, { [id]: null }); delete PPDB.bayar[id]; closeModal(); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Laporan: teks WhatsApp (tanpa emoji) & cetak / simpan PDF ──
function ppLaporan() {
  openModal(`<h3>📤 Laporan PPDB ${escapeHtml(PPDB.ta)}</h3><div class="pp-sub" style="margin-bottom:12px">Untuk dilaporkan ke Mudir / yayasan.</div>
    <div style="display:grid;gap:8px"><button class="btn btn-accent" onclick="ppLaporanWa()">📋 Salin Ringkasan untuk WhatsApp</button>
    <button class="btn btn-outline" onclick="ppLaporanCetak()">🖨️ Cetak / Simpan PDF</button></div>`);
}
function _ppTeksLaporan(h) {
  return [`*Laporan PPDB Tahun Ajaran ${PPDB.ta}*`, "Rumah Tahfizh Al-Umm Putra Barabai", "",
    `Santri baru: ${h.n} santri`, `Biaya daftar ulang: ${_ppRp(h.biaya)} / santri`, `Target uang masuk: ${_ppRp(h.masuk)}`,
    ...(h.daftar.length ? [`Sudah diterima: ${_ppRp(h.nyata)}`, `Belum dibayar: ${_ppRp(Math.max(0, h.masuk - h.nyata))}`] : []),
    `Rencana pengeluaran: ${_ppRp(h.rencana)}`, `${h.surplus >= 0 ? "Selisih lebih (surplus)" : "Selisih kurang (defisit)"}: ${_ppRp(Math.abs(h.surplus))}`, "",
    `Sudah dibelanjakan: ${_ppRp(h.semua)} (${h.bel.length} belanja)`, `- Sudah dibayar: ${_ppRp(h.lunas)}`, `- Utang ke penjual: ${_ppRp(h.belum)}`,
    `Sisa uang: ${_ppRp(h.kas - h.semua)}`, ...(h.duAktif.length ? ["", "*Gabungan Daftar Ulang Semua Santri*", `Santri baru: ${h.n} x ${_ppRp(h.biaya)} = ${_ppRp(h.masuk)}`, `Santri lama: ${h.nLama} x ${_ppRp(h.biayaLama)} = ${_ppRp(h.masukLama)}`, `Total uang masuk: ${_ppRp(h.masuk + h.masukLama)}`, `Total uang keluar: ${_ppRp(h.semua)}`, `Sisa: ${_ppRp(h.masuk + h.masukLama - h.semua)}`] : []), ...(h.bel.some((b) => !b.angId) ? ["", "Belanja di luar anggaran:", ...h.bel.filter((b) => !b.angId).map((b) => `- ${b.nama}: ${_ppRp(b.total)}`)] : [])].join("\n");
}
function ppLaporanWa() {
  const t = typeof waAmanKomputer === "function" ? waAmanKomputer(_ppTeksLaporan(_ppHitung())) : _ppTeksLaporan(_ppHitung());
  navigator.clipboard.writeText(t).then(() => toast("Tersalin, tinggal tempel di WhatsApp", "ok"), () => toast("Gagal menyalin", "err"));
}
function ppLaporanCetak() {
  const h = _ppHitung(), e = escapeHtml, w = window.open("", "_blank"); if (!w) { toast("Jendela cetak diblokir peramban", "err"); return; }
  const td = (a, b) => `<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`;
  w.document.write(`<html><head><title>Laporan PPDB ${e(PPDB.ta)}</title><style>body{font-family:Arial,sans-serif;font-size:11pt;margin:18mm;color:#111}h1{font-size:15pt;margin:0}h2{font-size:12pt;margin:16px 0 6px;border-bottom:1.5px solid #1E6B4F;padding-bottom:3px}
    table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;border-bottom:1px solid #ddd;font-size:10pt;text-align:left}th{background:#EEF5F1}.sub{color:#555;font-size:9.5pt}@page{size:A4;margin:0}</style></head><body>
    <h1>Laporan PPDB Tahun Ajaran ${e(PPDB.ta)}</h1><div class="sub">Rumah Tahfizh Al-Umm Putra Barabai · dicetak ${new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}</div>
    <h2>Ringkasan Keuangan</h2><table>${td("Jumlah santri baru", h.n + " santri")}${td("Biaya daftar ulang per santri", _ppRp(h.biaya))}${td("Target uang masuk", _ppRp(h.masuk))}
    ${h.daftar.length ? td("Sudah diterima", _ppRp(h.nyata)) : ""}${td("Rencana pengeluaran", _ppRp(h.rencana))}${td(h.surplus >= 0 ? "Selisih lebih (surplus)" : "Selisih kurang (defisit)", _ppRp(Math.abs(h.surplus)))}
    ${td("Sudah dibelanjakan", _ppRp(h.semua))}${td("Utang ke penjual", _ppRp(h.belum))}${td("<b>Sisa uang</b>", "<b>" + _ppRp(h.kas - h.semua) + "</b>")}</table>
    <h2>Rincian Belanja</h2><table><tr><th>No</th><th>Barang</th><th>Jumlah</th><th>Harga</th><th>Total</th><th>Bayar</th><th>Pesan</th><th>Datang</th><th>Penjual</th></tr>
    ${h.bel.slice().sort((a, b) => (a.tglPesan || "").localeCompare(b.tglPesan || "")).map((b, i) => `<tr><td>${i + 1}</td><td>${e(b.nama)}${b.angId ? "" : " <i>(di luar anggaran)</i>"}</td><td>${b.jumlah}</td><td>${_ppRp(b.harga)}</td><td>${_ppRp(b.total)}</td><td>${e(b.bayar || "")}</td><td>${_ppTgl(b.tglPesan)}</td><td>${_ppTgl(b.tglDatang)}</td><td>${e(b.penjual || "")}</td></tr>`).join("")}</table>
    ${PPDB.set.catatan ? `<h2>Catatan Evaluasi</h2><div style="white-space:pre-wrap">${e(PPDB.set.catatan)}</div>` : ""}
    <script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}

// ── Total tiap bagian anggaran + rumus biaya per santri ──
function _ppTarget(h, x) { return x && x.jenis === "lama" ? h.biayaLama : h.biaya; }
function _ppTotalKel(k, h) {
  const n = h.n, kali = (v) => n ? `<div class="pp-sub" style="text-align:right">× ${n} santri = <b>${_ppRp(v * n)}</b></div>` : "";
  if (k === "C") return `<div class="pp-baris pp-total"><span>Total Iuran Bersama</span><b>${_ppRp(h.jmlC)}</b></div>
    <div class="pp-baris" style="border:0"><span>${_ppRp(h.jmlC)} ÷ ${h.basis} santri</span><b style="color:#B45309">${_ppRp(h.per.C)} / santri</b></div>`;
  const lbl = { A: "Total Keperluan per Santri", B: "Total Daftar Ulang Tahunan per Santri", D: "Total SPP per Santri" }[k];
  return `<div class="pp-baris pp-total"><span>${lbl}</span><b>${_ppRp(h.per[k])}</b></div>${kali(h.per[k])}`;
}
function _ppRumusBiaya(h) {
  const b = (k, t) => `<div class="pp-rumus-i"><small>${k}. ${t}</small><b>${_ppRp(h.per[k])}</b></div>`;
  return `<div class="pp-kartu pp-rumus"><div class="pp-h">🧮 Rincian Biaya per Santri Baru</div>
    <div class="pp-rumus-w">${b("A", "Keperluan")}<span>+</span>${b("B", "Daftar Ulang")}<span>+</span>${b("C", "Iuran Bersama")}<span>+</span>${b("D", "SPP")}<span>=</span>
    <div class="pp-rumus-i hasil"><small>Hasil Hitungan</small><b>${_ppRp(h.hitungan)}</b></div></div>
    <div class="pp-sub" style="margin-top:6px">Biaya yang dipakai: <b>${_ppRp(h.biaya)}</b>${PPDB.set.biayaTetap ? " (ditetapkan lembaga)" : " (hasil hitungan dibulatkan ke ribuan)"}${h.n ? ` · ${h.n} santri × ${_ppRp(h.biaya)} = <b>${_ppRp(h.masuk)}</b>` : ""}</div></div>`;
}

// ── Gabungan daftar ulang semua santri (baru + lama): untuk apa saja, uang masuk & keluar ──
function _ppSemua(h) {
  const pos = new Map(), tambah = (nama, kel, baru, lama) => { const k = nama.trim().toLowerCase(), p = pos.get(k) || { nama, kel, baru: 0, lama: 0, keluar: 0, ids: [] }; p.baru += baru; p.lama += lama; pos.set(k, p); return p; };
  h.aktif.forEach((a) => tambah(a.nama, a.kel, (Number(a.harga) || 0) * (a.kel === "C" ? Number(a.pcs) || 1 : h.n), 0).ids.push(a.id));
  h.duAktif.forEach((d) => tambah(d.nama, "L", 0, (Number(d.harga) || 0) * h.nLama).ids.push("du:" + d.id));
  const luar = { nama: "Di luar anggaran", keluar: 0 };
  h.bel.forEach((b) => { const p = [...pos.values()].find((q) => q.ids.includes(b.angId)); if (p) p.keluar += b.total; else luar.keluar += b.total; });
  const L = [...pos.values()], tMasuk = h.masuk + h.masukLama, tTerima = h.nyata + h.nyataLama, adaBayar = h.semuaBayar.length, kas = adaBayar ? tTerima : tMasuk, sisa = kas - h.semua;
  const kpi = (w, ik, l, v, k) => `<div class="pp-kpi" style="--w:${w}"><div class="pp-kpi-ik">${ik}</div><div><div class="pp-kpi-l">${l}</div><div class="pp-kpi-v">${v}</div><div class="pp-kpi-k">${k}</div></div></div>`;
  const baris = L.map((p) => `<tr><td>${escapeHtml(p.nama)} <small class="pp-sub">${p.kel === "L" ? "lama" : p.kel}</small></td><td>${p.baru ? _ppRp(p.baru) : "-"}</td><td>${p.lama ? _ppRp(p.lama) : "-"}</td><td><b>${_ppRp(p.baru + p.lama)}</b></td><td>${p.keluar ? _ppRp(p.keluar) : "-"}</td><td style="color:${p.baru + p.lama - p.keluar < 0 ? "#B91C1C" : "#15803D"}">${_ppRp(p.baru + p.lama - p.keluar)}</td></tr>`).join("");
  const du = h.du.map((x) => `<div class="pp-ang ${x.aktif === false ? "mati" : ""}">
      <label class="pp-saklar"><input type="checkbox" ${x.aktif === false ? "" : "checked"} onchange="ppAktifDu('${x.id}',this.checked)"><i></i></label>
      <span class="nm">${escapeHtml(x.nama)}</span><span class="hg">${_ppRp(x.harga)}</span>
      <button class="btn btn-ghost pp-kecil" onclick="ppFormDu('${x.id}')">✏️</button></div>`).join("");
  return `<div class="pp-kpi-grid">
      ${kpi("#1D4ED8", "🆕", "Santri Baru", `${h.n} × ${_ppRp(h.biaya)}`, "= " + _ppRp(h.masuk))}
      ${kpi("#7C3AED", "🔄", "Santri Lama", `${h.nLama} × ${_ppRp(h.biayaLama)}`, "= " + _ppRp(h.masukLama))}
      ${kpi("#0891B2", "💰", "Total Uang Masuk", _ppRp(tMasuk), adaBayar ? "sudah diterima " + _ppRp(tTerima) : "perkiraan")}
      ${kpi("#C2410C", "🛒", "Total Uang Keluar", _ppRp(h.semua), h.bel.length + " belanja")}
      ${kpi(sisa < 0 ? "#B91C1C" : "#15803D", "💵", "Sisa Uang", _ppRp(sisa), adaBayar ? "dari uang yang diterima" : "dari perkiraan masuk")}</div>
    <div class="pp-grid">
      <div class="pp-kartu"><div class="pp-h">🔄 Daftar Ulang Santri Lama <small class="pp-sub">· per santri, sekali setahun</small></div>
        <div style="display:flex;align-items:center;gap:8px;margin:4px 0 8px"><span class="pp-kpi-l">Jumlah Santri Lama</span>
          <input class="input" type="number" min="0" value="${h.nLama || ""}" placeholder="0" style="width:90px;text-align:center;font-weight:800${h.nLama ? "" : ";background:#FFF3B0"}" onchange="ppSimpanSet({santriLama:+this.value||0})"></div>
        ${du || `<div class="pp-sub" style="background:#FFF3B0;color:#7A5A00;border-radius:8px;padding:8px">Rincian daftar ulang santri lama belum diisi. Tambah satu per satu, atau salin dari bagian B (Daftar Ulang Tahunan) lalu sesuaikan.</div>`}
        <div class="pp-baris pp-total"><span>Total per Santri Lama</span><b>${_ppRp(h.biayaLama)}</b></div>
        ${h.nLama ? `<div class="pp-sub" style="text-align:right">× ${h.nLama} santri = <b>${_ppRp(h.masukLama)}</b></div>` : ""}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn btn-ghost pp-kecil" onclick="ppFormDu()">➕ Tambah</button>${h.du.length ? "" : `<button class="btn btn-ghost pp-kecil" onclick="ppSalinDuDariB()">📋 Salin dari Bagian B</button>`}<button class="btn btn-ghost pp-kecil" onclick="ppFormBayar()">💳 Catat Pembayaran Santri Lama</button></div></div>
      <div class="pp-kartu"><div class="pp-h">📊 Untuk Apa Saja Uang Daftar Ulang</div>
        <div style="overflow:auto"><table class="pp-tabel"><thead><tr><th style="text-align:left">Pos</th><th>Santri Baru</th><th>Santri Lama</th><th>Total Masuk</th><th>Keluar</th><th>Sisa</th></tr></thead>
        <tbody>${baris}${luar.keluar ? `<tr><td>⚠️ Di luar anggaran</td><td>-</td><td>-</td><td>-</td><td>${_ppRp(luar.keluar)}</td><td style="color:#B91C1C">${_ppRp(-luar.keluar)}</td></tr>` : ""}
        <tr class="pp-total"><td>Jumlah</td><td>${_ppRp(L.reduce((t, p) => t + p.baru, 0))}</td><td>${_ppRp(h.masukLama)}</td><td>${_ppRp(L.reduce((t, p) => t + p.baru + p.lama, 0))}</td><td>${_ppRp(h.semua)}</td><td>${_ppRp(L.reduce((t, p) => t + p.baru + p.lama, 0) - h.semua)}</td></tr></tbody></table></div>
        <div class="pp-sub" style="margin-top:6px">Kolom Total Masuk = rencana dari anggaran. Selisih anggaran dengan biaya yang dibulatkan/ditetapkan tidak masuk pos mana pun.</div></div></div>`;
}
function ppFormDu(id) {
  const x = (id && PPDB.du[id]) || {};
  openModal(`<h3>${id ? "✏️ Ubah" : "➕ Tambah"} Daftar Ulang Santri Lama</h3>
    <div class="field"><label class="form-label">Nama Pos</label><input id="pd-nama" class="input" autocomplete="off" value="${escapeHtml(x.nama || "")}" placeholder="mis. Listrik"></div>
    <div class="field"><label class="form-label">Biaya per Santri (Rp)</label><input id="pd-harga" class="input" type="text" inputmode="numeric" oninput="this.value=formatRibuan(this.value)" value="${formatRibuan(x.harga || "")}"></div>
    <div style="display:flex;gap:8px;margin-top:12px">${id ? `<button class="btn btn-ghost" onclick="ppHapusDu('${id}')">🗑️ Hapus</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="ppSimpanDu('${id || ""}')">💾 Simpan</button></div>`);
}
async function ppSimpanDu(id) {
  const nama = qs("pd-nama").value.trim(); if (!nama) { toast("Nama pos wajib diisi", "err"); return; }
  const baru = !id; id = id || _ppId(); const row = { nama, harga: parseRibuan(qs("pd-harga").value) };
  if (baru) { row.aktif = true; row.urut = Date.now(); }
  try { await _kvGabung("ppdb:du:" + PPDB.ta, { [id]: row }); PPDB.du[id] = { ...(PPDB.du[id] || {}), ...row }; closeModal(); _ppGambar(); toast("Disimpan", "ok"); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function ppHapusDu(id) {
  if (!(await konfirmasiTema(`Hapus "${PPDB.du[id]?.nama}"?`, { ikon: "🗑️", judul: "Hapus Pos" }))) return;
  try { await _kvGabung("ppdb:du:" + PPDB.ta, { [id]: null }); delete PPDB.du[id]; closeModal(); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}
async function ppAktifDu(id, on) { try { await _kvGabung("ppdb:du:" + PPDB.ta, { [id]: { aktif: on } }); PPDB.du[id].aktif = on; _ppGambar(); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); } }
async function ppSalinDuDariB() {
  const B = Object.values(PPDB.ang).filter((x) => x.kel === "B"); if (!B.length) { toast("Bagian B masih kosong", "err"); return; }
  const isi = {}; B.forEach((x, i) => { isi[_ppId() + i] = { nama: x.nama, harga: Number(x.harga) || 0, aktif: true, urut: Date.now() + i }; });
  try { PPDB.du = await _kvGabung("ppdb:du:" + PPDB.ta, isi); _ppGambar(); toast("Tersalin dari bagian B — periksa dan sesuaikan biayanya", "ok"); } catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Kamar Asrama Putra: nama kamar, jumlah ranjang → kapasitas asrama (tidak per tahun ajaran) ──
function _ppKamarHitung() {
  const L = Object.entries(PPDB.kamar || {}).map(([id, x]) => { const kap = (Number(x.ranjang) || 0) * (Number(x.perRanjang) || 1); return { id, ...x, kap, isi: Number(x.penghuni) || 0, sisa: kap - (Number(x.penghuni) || 0) }; })
    .sort((a, b) => (a.urut || 0) - (b.urut || 0) || String(a.nama).localeCompare(String(b.nama), "id", { numeric: true }));
  const jum = (k) => L.reduce((t, x) => t + (k === "ranjang" ? Number(x.ranjang) || 0 : x[k]), 0);
  return { L, ranjang: jum("ranjang"), kap: jum("kap"), isi: jum("isi"), sisa: jum("kap") - jum("isi"), adaIsi: L.some((x) => x.penghuni !== undefined && x.penghuni !== ""), belumIsi: L.filter((x) => x.penghuni === undefined || x.penghuni === "").length };
}
function _ppKamar(h) {
  const k = _ppKamarHitung(), e = escapeHtml;
  const kpi = (w, ik, l, v, kk) => `<div class="pp-kpi" style="--w:${w}"><div class="pp-kpi-ik">${ik}</div><div><div class="pp-kpi-l">${l}</div><div class="pp-kpi-v">${v}</div><div class="pp-kpi-k">${kk}</div></div></div>`;
  const cukup = k.sisa - (h.n || 0);
  const kartu = k.L.map((x) => { const p = x.kap ? Math.min(100, (x.isi / x.kap) * 100) : 0, penuh = x.kap && x.isi >= x.kap;
    return `<div class="pp-bel" onclick="ppFormKamar('${x.id}')"><div class="pp-bel-a"><div class="nm">🚪 ${e(x.nama)}</div>
      <div class="pp-sub">${x.ranjang || 0} ranjang${Number(x.perRanjang) > 1 ? ` × ${x.perRanjang} santri (tingkat)` : ""}${x.ket ? " · " + e(x.ket) : ""}</div>
      <div class="pp-mini"><i style="width:${p.toFixed(1)}%;background:${penuh ? "#B91C1C" : "#15803D"}"></i></div></div>
      <div class="pp-bel-b"><div class="pp-besar">${x.kap} santri</div>${x.penghuni !== undefined && x.penghuni !== "" ? `<span class="pp-chip ${penuh ? "belum" : "lunas"}">${penuh ? (x.isi > x.kap ? `lebih ${x.isi - x.kap}` : "Penuh") : `terisi ${x.isi} · sisa ${x.sisa}`}</span>` : `<span class="pp-chip" style="background:#FFF3B0;color:#7A5A00">penghuni belum diisi</span>`}</div></div>`; }).join("");
  return `<div class="pp-kpi-grid">
      ${kpi("#1D4ED8", "🚪", "Jumlah Kamar", k.L.length, "kamar asrama putra")}
      ${kpi("#7C3AED", "🛏️", "Jumlah Ranjang", k.ranjang, "semua kamar")}
      ${kpi("#0891B2", "👥", "Kapasitas Asrama", k.kap + " santri", "mampu menampung")}
      ${kpi("#C2410C", "🏠", "Sudah Terisi", k.adaIsi ? k.isi + " santri" : "-", k.adaIsi ? (k.belumIsi ? k.belumIsi + " kamar belum diisi (dianggap kosong)" : "dari isian penghuni") : "isi penghuni tiap kamar")}
      ${kpi(k.sisa < 0 ? "#B91C1C" : "#15803D", "✅", "Tempat Kosong", k.adaIsi ? k.sisa + " santri" : "-", k.adaIsi && h.n ? (cukup >= 0 ? `cukup untuk ${h.n} santri baru` : `kurang ${-cukup} untuk ${h.n} santri baru`) : "")}</div>
    <div class="pp-kartu" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><div class="pp-sub" style="flex:1;min-width:200px">Kapasitas = jumlah ranjang × santri per ranjang (ranjang tingkat = 2). Data kamar berlaku terus, tidak per tahun ajaran.</div>
      <button class="btn btn-accent" onclick="ppFormKamar()">➕ Tambah Kamar</button></div>
    <div class="pp-grid-bel">${kartu || '<div class="pp-kartu pp-sub">Belum ada kamar. Tekan Tambah Kamar.</div>'}</div>`;
}
function ppFormKamar(id) {
  const x = (id && PPDB.kamar[id]) || { perRanjang: 1 };
  openModal(`<h3>${id ? "✏️ Ubah" : "➕ Tambah"} Kamar</h3>
    <div class="field"><label class="form-label">Nama Kamar</label><input id="pk-nama" class="input" autocomplete="off" value="${escapeHtml(x.nama || "")}" placeholder="mis. Kamar Abu Bakar"></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label class="form-label">Jumlah Ranjang</label><input id="pk-ranjang" class="input" type="number" min="0" value="${x.ranjang ?? ""}"></div>
      <div class="field" style="flex:1"><label class="form-label">Santri per Ranjang</label><select id="pk-per" class="input"><option value="1">1 (ranjang biasa)</option><option value="2" ${Number(x.perRanjang) === 2 ? "selected" : ""}>2 (ranjang tingkat)</option></select></div></div>
    <div class="field"><label class="form-label">Penghuni Sekarang (boleh kosong)</label><input id="pk-isi" class="input" type="number" min="0" value="${x.penghuni ?? ""}"></div>
    <div class="field"><label class="form-label">Keterangan</label><input id="pk-ket" class="input" autocomplete="off" value="${escapeHtml(x.ket || "")}" placeholder="mis. lantai 2, kelas 7"></div>
    <div style="display:flex;gap:8px;margin-top:12px">${id ? `<button class="btn btn-ghost" onclick="ppHapusKamar('${id}')">🗑️ Hapus</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="ppSimpanKamar('${id || ""}')">💾 Simpan</button></div>`);
}
async function ppSimpanKamar(id) {
  const nama = qs("pk-nama").value.trim(); if (!nama) { toast("Nama kamar wajib diisi", "err"); return; }
  const baru = !id; id = id || _ppId(); const isi = qs("pk-isi").value;
  const row = { nama, ranjang: +qs("pk-ranjang").value || 0, perRanjang: +qs("pk-per").value || 1, penghuni: isi === "" ? "" : +isi || 0, ket: qs("pk-ket").value.trim() };
  if (baru) row.urut = Date.now();
  try { await _kvGabung("ppdb:kamar", { [id]: row }); PPDB.kamar[id] = { ...(PPDB.kamar[id] || {}), ...row }; closeModal(); _ppGambar(); toast("Kamar disimpan", "ok"); } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function ppHapusKamar(id) {
  if (!(await konfirmasiTema(`Hapus "${PPDB.kamar[id]?.nama}"?`, { ikon: "🗑️", judul: "Hapus Kamar" }))) return;
  try { await _kvGabung("ppdb:kamar", { [id]: null }); delete PPDB.kamar[id]; closeModal(); _ppGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}
