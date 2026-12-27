// ============================================================
//  PERUBAHAN & PERGESERAN RKAS — persiapan sebelum diketik di ARKAS (Bendahara, ruang Pengelola)
//  Aturan resmi (Pusat Informasi Rumah Pendidikan, "Perubahan RKAS pada ARKAS 4" & "Pergeseran RKAS pada ARKAS 4"):
//   • Perubahan : hanya 1 kali setahun (sesuai ketentuan Dinas), boleh lintas jenis kode rekening belanja,
//                 BKU harus sudah ditutup sampai bulan yang ditentukan Dinas.
//   • Pergeseran: kapan saja setelah Kertas Kerja disahkan, sesuai kuota dari Dinas, TIDAK boleh lintas akun
//                 belanja (Operasional / Alat dan Mesin / Aset).
//   • Keduanya : anggaran yang sudah direalisasikan di BKU tidak bisa digeser; Belum Dianggarkan harus Rp0.
//  Alur di aplikasi: Rencana (draf) → dicek otomatis (selisih Rp0, akun belanja, realisasi, Juknis, kode kegiatan)
//   → Lembar Kerja untuk diketik sendiri di ARKAS → Tandai "Sudah diajukan" → Tandai "Sudah disahkan Dinas"
//   → aplikasi mengubah Draft RKAS ketiga jenjang → Rancangan BOSP disinkronkan (versi baru) → Realisasi ikut.
//  Aplikasi TIDAK pernah menekan apa pun di ARKAS.
//  Data: bosp:th:<th> (ruang "*") → revisi:{ <id>: {jenis,judul,status,ops:{},cek:{},t,oleh,...} }, revisi_jatah:{perubahan,pergeseran}
// ============================================================
const RV = { th: null, gab: null, real: null, aktif: null, cari: "" };
const RV_JENIS = { pergeseran: ["🔀", "Pergeseran", "#2563eb", "37,99,235"], perubahan: ["📝", "Perubahan", "#7c3aed", "124,58,237"] };
const RV_STATUS = { draf: ["✏️", "Rencana", "#64748b"], diajukan: ["📨", "Sudah diajukan di ARKAS", "#d97706"], disahkan: ["✅", "Disahkan & diterapkan", "#059669"], batal: ["🚫", "Dibatalkan / ditolak", "#94a3b8"] };
const RV_AKUN = { operasional: ["Dana Operasional", "#059669"], alat: ["Alat dan Mesin", "#2563eb"], aset: ["Aset", "#7c3aed"] };
const RV_R = ["A", "Pa", "Pi"];
const _rvE = (s) => (typeof escapeHtml === "function" ? escapeHtml(s == null ? "" : String(s)) : String(s ?? ""));
const _rvRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _rvRpT = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + _rvRp(Math.abs(n));
const _rvNm = (r) => (typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
const _rvBln = (m) => (typeof RK_BLN !== "undefined" ? RK_BLN[m - 1] : m);
const _rvJatah = () => ({ perubahan: 1, pergeseran: 2, ...(((BSP.umum || {}).revisi_jatah) || {}) });
const _rvSemua = () => Object.entries((BSP.umum || {}).revisi || {}).filter(([, v]) => v && !v.dihapus).map(([id, v]) => ({ id, ...v })).sort((a, b) => (b.t || 0) - (a.t || 0));
const _rvPakai = (jenis) => _rvSemua().filter((v) => v.jenis === jenis && (v.status === "disahkan" || v.status === "diajukan")).length;
const _rvBulanIni = () => (typeof _rkrBulanIni === "function" ? _rkrBulanIni(RV.th) : new Date().getMonth() + 1);

// ── Muat data ──
async function rvBuka(th, aktif) {
  if (!(typeof bspBendahara === "function" && bspBendahara())) { toast("Perubahan & Pergeseran disiapkan oleh Bendahara BOSP.", "warn"); return; }
  RV.th = th || RV.th || (typeof BSP !== "undefined" && BSP.th) || new Date().getFullYear();
  if (aktif !== undefined) RV.aktif = aktif;
  const sec = _rgBukaHal("bsp-revisi", "Perubahan & Pergeseran", `<div class="card"><div class="rg-memuat">Memuat Draft RKAS, realisasi, dan data SSH ARKAS…</div></div>`);
  try { await _rvMuat(); } catch (e) { sec.innerHTML = `<div class="card">Gagal memuat: ${_rvE(e.message || e)}</div>`; return; }
  _rvGaya(); rvGambar();
}
async function _rvMuat() {
  await _bspMuatUmum(RV.th);
  const [d, r] = await Promise.all([
    supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", "bosp:rkas:" + RV.th).in("ruang_id", RV_R),
    supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", "bosp:rkas-real:" + RV.th).in("ruang_id", RV_R),
    typeof bspMuatArkas === "function" ? bspMuatArkas().catch(() => {}) : null,
  ]);
  if (d.error) throw d.error;
  RV.gab = Object.fromEntries(RV_R.map((x) => [x, (d.data || []).find((y) => y.ruang_id === x)?.nilai || {}]));
  RV.real = Object.fromEntries(RV_R.map((x) => [x, ((r.data || []).find((y) => y.ruang_id === x) || {}).nilai || {}]));
}
// item Draft satu jenjang dari data apa pun (memakai fungsi Draft yang sama)
function _rvItemDari(gab, r) {
  const simpan = RK.gab; RK.gab = gab;
  try { return _rkItemJenjang(r); } finally { RK.gab = simpan; }
}
const _rvAkunRek = (kodeRek, jenis) => (/^5\.2\.02/.test(kodeRek || "") ? "alat" : /^5\.2\./.test(kodeRek || "") || jenis === "modal" ? "aset" : "operasional");
// rincian + info realisasi & ARKAS
function _rvInfo(x) {
  const t = x.otomatis ? null : typeof kbTebakDraft === "function" ? kbTebakDraft(x) : null;
  const real = (RV.real[x.ruang] || {}), sudah = {}, st = {};
  Object.entries(x.perBulan || {}).forEach(([m, v]) => { const e = real[x.id + ":" + m], s = typeof rkrStatus === "function" ? rkrStatus(e, +m, RV.th) : ""; st[m] = s; if (s === "sudah") sudah[m] = Number(v) || 0; });
  const sudahRp = Object.values(sudah).reduce((a, v) => a + v, 0);
  return { ...x, kali: typeof rkKali === "function" ? rkKali(x) : Number(x.frek) || 1, kode: t ? t.kode : "", kegiatan: t ? t.kegiatan : "", rek: t ? t.rek : "", kodeRek: (t && t.kodeRek) || "",
    ssh: t && t.ssh ? String(t.ssh) : (x.ark && x.ark.u) || "", akun: _rvAkunRek(t && t.kodeRek, t && t.jenis), sudah, sudahRp, st, bisa: Math.max(0, (Number(x.jumlah) || 0) - sudahRp) };
}
const _rvSemuaItem = (gab) => RV_R.flatMap((r) => _rvItemDari(gab || RV.gab, r));
const _rvCari = (r, id) => _rvSemuaItem().find((x) => x.ruang === r && x.id === id);

// ── Bentuk rincian baru dari "sesudah" {vol,harga,kali,jadwal}; bulan yang sudah direalisasikan tetap ──
function _rvRawBaru(raw, s, sudah) {
  const vol = Number(s.vol) || 0, harga = Number(s.harga) || 0, kali = Number(s.kali) || 0, tot = Math.round(vol * harga * kali);
  const kunci = Object.keys(sudah || {}).map(Number), jadwal = [...new Set([...(s.jadwal || []).map(Number), ...kunci])].sort((a, b) => a - b);
  const o = { ...raw, vol, harga, frek: kali, coret: false };
  if (!tot && !kunci.length) return { ...o, coret: true };
  if (!kunci.length && !raw.manual) return { ...o, manual: false, ikutBulan: false, jadwal, bulanRp: null };
  const bulanRp = {}; kunci.forEach((m) => { bulanRp[m] = sudah[m]; });
  const bebas = jadwal.filter((m) => !kunci.includes(m)), sisa = tot - kunci.reduce((a, m) => a + sudah[m], 0);
  if (bebas.length && sisa) { const tiap = Math.floor(sisa / bebas.length); bebas.forEach((m, i) => { bulanRp[m] = i === bebas.length - 1 ? sisa - tiap * (bebas.length - 1) : tiap; }); }
  return { ...o, manual: true, ikutBulan: false, jadwal, bulanRp };
}
// periksa satu "sesudah" terhadap realisasi
function _rvCekUbah(info, s) {
  const tot = Math.round((Number(s.vol) || 0) * (Number(s.harga) || 0) * (Number(s.kali) || 0)), err = [];
  const bebas = (s.jadwal || []).map(Number).filter((m) => !(m in info.sudah));
  if (tot < info.sudahRp) err.push(`tidak boleh di bawah yang sudah dibelanjakan (${_rvRp(info.sudahRp)})`);
  if (tot > info.sudahRp && !bebas.length) err.push("pilih minimal satu bulan yang belum dibelanjakan");
  return { tot, err };
}
const _rvSig = (x) => [Number(x.vol) || 0, Number(x.harga) || 0, Math.round(Number(x.jumlah) || 0), Object.entries(x.perBulan || {}).map(([m, v]) => m + ":" + Math.round(v)).sort().join(",")].join("|");

// ── Hitung keadaan sesudah satu rencana ──
function _rvHitung(rev) {
  const gab2 = JSON.parse(JSON.stringify(RV.gab)), ops = Object.entries(rev.ops || {}).map(([id, o]) => ({ id, ...o })).sort((a, b) => (a.t || 0) - (b.t || 0));
  const sebelum = _rvSemuaItem().map(_rvInfo), petaSeb = new Map(sebelum.map((x) => [x.ruang + ":" + x.id, x]));
  const masalah = [], baris = [];
  ops.forEach((o) => {
    const D = gab2[o.ruang] = gab2[o.ruang] || {}; D.item = D.item || {}; D.kel = D.kel || {};
    if (o.jenis === "ubah") {
      const info = petaSeb.get(o.ruang + ":" + o.item), raw = D.item[o.item];
      if (!info || !raw) { masalah.push({ berat: 1, teks: `Rincian "${o.uraian || "?"}" (${_rvNm(o.ruang)}) sudah tidak ada di Draft RKAS.` }); return; }
      if (o.sig && o.sig !== _rvSig(info)) masalah.push({ berat: 1, teks: `"${info.uraian}" (${_rvNm(o.ruang)}) sudah diubah di Draft sejak rencana ini dibuat — buka lagi dan periksa.` });
      const c = _rvCekUbah(info, o.ke); c.err.forEach((e) => masalah.push({ berat: 1, teks: `"${info.uraian}" (${_rvNm(o.ruang)}): ${e}.` }));
      D.item[o.item] = _rvRawBaru(raw, o.ke, info.sudah);
      baris.push({ op: o, info, dari: Number(info.jumlah) || 0, ke: c.tot, akun: info.akun, kode: info.kode });
    } else if (o.jenis === "tambah") {
      const b = o.baru || {}, tot = Math.round((Number(b.vol) || 0) * (Number(b.harga) || 0) * (Number(b.kali) || 0));
      const kelId = b.kel && D.kel[b.kel] ? b.kel : "__rvbaru-" + o.id;
      if (kelId.startsWith("__rvbaru")) D.kel[kelId] = { nama: b.kelBaru || "Kegiatan Tambahan", u: 999 };
      D.item["__rv-" + o.id] = { kel: kelId, uraian: b.uraian, vol: b.vol, sat: b.sat, harga: b.harga, frek: b.kali, ikutBulan: false, jadwal: (b.jadwal || []).slice(), ark: { k: b.kode, u: b.ssh }, u: 999 };
      const akun = _rvAkunRek(b.kr, "");
      if (!b.kode) masalah.push({ berat: 1, teks: `Kegiatan baru "${b.uraian || "?"}" belum punya kode kegiatan.` });
      if (!b.ssh) masalah.push({ berat: 1, teks: `Kegiatan baru "${b.uraian || "?"}" belum memilih barang SSH ARKAS.` });
      if (b.atas && Number(b.harga) > Number(b.atas)) masalah.push({ berat: 1, teks: `"${b.uraian}": harga ${_rvRp(b.harga)} melebihi batas SSH ${_rvRp(b.atas)}.` });
      if (!(b.jadwal || []).length) masalah.push({ berat: 1, teks: `"${b.uraian || "?"}": bulan belum dipilih.` });
      if (!tot) masalah.push({ berat: 1, teks: `"${b.uraian || "?"}": jumlahnya masih Rp0.` });
      if (typeof caPeriksa === "function" && b.kode) { const c = caPeriksa({ kode: b.kode, uraian: b.uraian, ssh: { nama: b.ssh } }); if (c) masalah.push({ berat: 0, teks: `${c.ik} "${b.uraian}" di kode ${b.kode}: ${c.alasan}${c.saran && c.saran.length ? " Saran: " + c.saran.join(" / ") : ""}` }); }
      baris.push({ op: o, dari: 0, ke: tot, akun, kode: b.kode, baru: true });
    }
  });
  const sesudah = _rvSemuaItem(gab2).map((x) => ({ ...x, akun: (petaSeb.get(x.ruang + ":" + x.id) || {}).akun || _rvAkunRek(x.id.startsWith("__rv-") ? ((rev.ops[x.id.slice(5)] || {}).baru || {}).kr : "", "") }));
  const jml = (L, f) => L.filter(f || (() => true)).reduce((a, x) => a + (Number(x.jumlah) || 0), 0);
  const totSeb = jml(sebelum), totSes = jml(sesudah), pagu = Number(((BSP.umum || {}).pagu || {}).total) || 0;
  const akun = Object.fromEntries(Object.keys(RV_AKUN).map((k) => [k, jml(sesudah, (x) => x.akun === k) - jml(sebelum, (x) => x.akun === k)]));
  const ruang = Object.fromEntries(RV_R.map((r) => [r, jml(sesudah, (x) => x.ruang === r) - jml(sebelum, (x) => x.ruang === r)]));
  const selisih = totSes - totSeb;
  return { gab2, ops, baris, masalah, sebelum, sesudah, totSeb, totSes, pagu, selisih, akun, ruang, juknis: _rvJuknis(sebelum, sesudah, pagu) };
}
// Juknis: Buku min 10%, Honor maks 40%, Sarpras maks 20% (kode & rekening seperti foto Juknis)
function _rvJuknis(seb, ses, pagu) {
  const kat = (L) => { const o = { buku: 0, honor: 0, sarpras: 0 }; L.forEach((x) => {
    if (x.id === "__pg-honor" && typeof _kbPecahPengelola === "function") { _kbPecahPengelola(x).forEach((p) => { if (p.kat in o) o[p.kat] += p.nilai; }); return; }
    const k = typeof kbKatDraft === "function" ? kbKatDraft(x) : ""; if (k in o) o[k] += Number(x.jumlah) || 0; }); return o; };
  const a = kat(seb), b = kat(ses), A = typeof BSP_ATURAN !== "undefined" ? BSP_ATURAN : {};
  return ["buku", "honor", "sarpras"].map((k) => {
    const r = A[k] || {}, batas = r.min != null ? r.min : r.maks, jenis = r.min != null ? "min" : "maks", p = pagu ? (b[k] / pagu) * 100 : 0, p0 = pagu ? (a[k] / pagu) * 100 : 0;
    const ok = !pagu || (jenis === "min" ? p >= batas - 1e-9 : p <= batas + 1e-9);
    return { k, label: r.label || k, batas, jenis, seb: a[k], ses: b[k], p, p0, ok, turunJadiGagal: !ok && (jenis === "min" ? p0 >= batas : p0 <= batas) };
  });
}

// ── Rekomendasi sumber dana ──
function _rvSaran(rev, H, butuh) {
  const dipakai = new Set(H.ops.filter((o) => o.jenis === "ubah").map((o) => o.ruang + ":" + o.item));
  const ruangUtama = (H.baris.find((b) => b.baru) || {}).op?.ruang, kodeBaru = new Set(H.baris.filter((b) => b.baru).map((b) => b.kode));
  const akunPerlu = Object.entries(H.akun).filter(([, v]) => v > 0).map(([k]) => k), bi = _rvBulanIni(), juk = Object.fromEntries(H.juknis.map((j) => [j.k, j]));
  const out = [];
  H.sebelum.forEach((x) => {
    if (x.otomatis || dipakai.has(x.ruang + ":" + x.id) || x.bisa <= 0) return;
    if (rev.jenis === "pergeseran" && akunPerlu.length && !akunPerlu.includes(x.akun)) return;
    const unitVol = (Number(x.harga) || 0) * x.kali, unitKali = (Number(x.harga) || 0) * (Number(x.vol) || 0);
    let mode = !(Number(x.vol) > 1) && x.kali > 1 ? "kali" : "vol", unit = mode === "kali" ? unitKali : unitVol; if (unit <= 0) return;
    const maks = Math.floor(x.bisa / unit + 1e-9);
    let n = Math.min(maks, Math.ceil(butuh / unit - 1e-9)), ambil = n * unit;
    // paket besar (mis. 1 paket buku): turunkan harga satuan bila hasilnya pas, daripada membuang satu paket utuh
    const per = (Number(x.vol) || 0) * x.kali, turun = per ? butuh / per : 0;
    if ((maks < 1 || ambil > butuh * 1.5) && per && Number.isInteger(Math.round(turun * 100) / 100) && Math.abs(turun - Math.round(turun)) < 1e-9 && turun < Number(x.harga) && butuh <= x.bisa) { mode = "harga"; n = Math.round(turun); ambil = n * per; }
    if (n < 1 || ambil <= 0) return;
    const batal = Object.values(x.st).includes("batal"), lewat = Object.entries(x.st).filter(([m, s]) => +m < bi && s !== "sudah").length;
    const kat = typeof kbKatDraft === "function" ? kbKatDraft(x) : "";
    let skor = 0; const alasan = [];
    if (batal) { skor += 50; alasan.push("ditandai Tidak Jadi"); }
    if (lewat) { skor += 30; alasan.push(`${lewat} bulan sudah lewat tapi belum dibelanjakan`); }
    if (x.ruang === ruangUtama) { skor += 20; alasan.push("jenjang yang sama"); }
    if (kodeBaru.has(x.kode)) { skor += 10; alasan.push("kode kegiatan sama"); }
    if (akunPerlu.includes(x.akun) && rev.jenis === "perubahan") { skor += 8; alasan.push("akun belanja sama"); }
    if (kat === "buku" && juk.buku && H.pagu && (juk.buku.ses - ambil) / H.pagu * 100 < juk.buku.batas) { skor -= 60; alasan.push("⚠️ Buku bisa turun di bawah 10%"); }
    if (kat === "honor" || /^07\.12/.test(x.kode)) { skor -= 25; alasan.push("honor orang — hati-hati"); }
    // dahulukan yang pas: kelebihan / kekurangan mengurangi nilai
    if (ambil === Math.round(butuh)) { skor += 25; alasan.unshift("pas, selisih langsung Rp0"); }
    else if (ambil > butuh) skor -= Math.min(30, ((ambil - butuh) / butuh) * 30);
    else skor -= ((butuh - ambil) / butuh) * 15;
    if (!alasan.length) alasan.push("masih ada sisa yang bisa dibelanjakan");
    out.push({ x, n, ambil, mode, skor, alasan });
  });
  return out.sort((a, b) => b.skor - a.skor || b.ambil - a.ambil).slice(0, 8);
}
// ambil dana: kurangi volume (atau × kali — bulan yang sudah lewat & belum dibelanjakan dibuang dulu)
async function rvAmbil(ruang, id, n, mode) {
  const rev = _rvRev(); if (!rev) return; const x = _rvInfo(_rvCari(ruang, id)); if (!x) return;
  const bi = _rvBulanIni(), bulan = Object.keys(x.perBulan).map(Number).sort((a, b) => a - b);
  let ke = { vol: Number(x.vol) || 0, harga: Number(x.harga) || 0, kali: x.kali, jadwal: bulan.slice() };
  if (mode === "kali") {
    const buang = [...bulan.filter((m) => m < bi && !(m in x.sudah)), ...bulan.filter((m) => m >= bi && !(m in x.sudah)).reverse()].slice(0, n);
    ke = { ...ke, kali: Math.max(0, x.kali - n), jadwal: x.kali === bulan.length ? bulan.filter((m) => !buang.includes(m)) : bulan };
  } else if (mode === "harga") ke.harga = Math.max(0, ke.harga - n);
  else ke.vol = Math.max(0, ke.vol - n);
  await _rvSimpanOp(rev, { jenis: "ubah", ruang, item: id, uraian: x.uraian, sig: _rvSig(x), ke, t: Date.now() });
  toast(`Diambil ${_rvRp(x.jumlah - Math.round(ke.vol * ke.harga * ke.kali))} dari "${x.uraian}"`, "success");
}

// ── Simpan ──
const _rvRev = () => (RV.aktif && ((BSP.umum || {}).revisi || {})[RV.aktif]) ? { id: RV.aktif, ...BSP.umum.revisi[RV.aktif] } : null;
async function _rvTulis(id, isi) {
  const n = await _bspGabungUmum(_bspKunciUmum(RV.th), { revisi: { [id]: isi } });
  if (n && n.revisi) BSP.umum = n; else { BSP.umum.revisi = { ...(BSP.umum.revisi || {}), [id]: isi }; }
}
async function _rvSimpanOp(rev, op, opId) {
  const { id, ...isi } = rev; isi.ops = { ...(isi.ops || {}) };
  if (op === null) delete isi.ops[opId];
  else {
    const lama = op.jenis === "ubah" ? Object.entries(isi.ops).find(([, o]) => o.jenis === "ubah" && o.ruang === op.ruang && o.item === op.item) : null;
    isi.ops[opId || (lama && lama[0]) || "o" + _rkId()] = lama && !opId ? { ...op, sig: lama[1].sig || op.sig } : op;
  }
  isi.ubahT = Date.now();
  try { await _rvTulis(id, isi); } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "error"); return; }
  closeModal(); rvGambar();
}
async function rvBaru(jenis) {
  const J = _rvJatah(), pakai = _rvPakai(jenis);
  if (pakai >= J[jenis] && !(await konfirmasiTema(`Jatah ${RV_JENIS[jenis][1]} tahun ${RV.th} sudah terpakai (${pakai} dari ${J[jenis]}).<br><br>Tetap buat rencana untuk <b>simulasi</b> saja? Rencana ini tidak bisa ditandai "diajukan" sebelum jatahnya ada.`, { ikon: "⚠️", judul: "Jatah Habis", teksYa: "Buat untuk Simulasi" }))) return;
  const id = "rv" + _rkId(), isi = { jenis, judul: `${RV_JENIS[jenis][1]} ke-${pakai + 1}`, status: "draf", ops: {}, cek: {}, t: Date.now(), oleh: STATE.guruNama || "" };
  try { await _rvTulis(id, isi); } catch (e) { toast("Gagal: " + (e.message || e), "error"); return; }
  RV.aktif = id; rvGambar();
}
async function rvAturJatah() {
  const J = _rvJatah();
  openModal(`<h3>⚙️ Jatah dari Dinas — ${RV.th}</h3>
    <p class="rv-ket">Isi sesuai surat / ketentuan Dinas Pendidikan. Menurut panduan resmi ARKAS 4, <b>Perubahan hanya 1 kali</b> setahun; jumlah <b>Pergeseran</b> mengikuti kuota yang ditentukan Dinas.</p>
    <div class="rv-dua"><label class="field"><span class="form-label">📝 Perubahan</span><input id="rv-j-ub" class="input" inputmode="numeric" value="${J.perubahan}"></label>
    <label class="field"><span class="form-label">🔀 Pergeseran</span><input id="rv-j-gs" class="input" inputmode="numeric" value="${J.pergeseran}"></label></div>
    <div class="rv-aksi"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" onclick="rvSimpanJatah()">💾 Simpan</button></div>`);
}
async function rvSimpanJatah() {
  const ub = Math.max(0, parseInt(qs("rv-j-ub").value) || 0), gs = Math.max(0, parseInt(qs("rv-j-gs").value) || 0);
  try { const n = await _bspGabungUmum(_bspKunciUmum(RV.th), { revisi_jatah: { perubahan: ub, pergeseran: gs } }); BSP.umum = n && n.revisi_jatah ? n : { ...BSP.umum, revisi_jatah: { perubahan: ub, pergeseran: gs } }; }
  catch (e) { toast("Gagal: " + (e.message || e), "error"); return; }
  closeModal(); rvGambar();
}

// ============================================================
//  HALAMAN
// ============================================================
function rvGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "bsp-revisi") return;
  const J = _rvJatah(), semua = _rvSemua(), rev = _rvRev();
  const chip = (j) => { const [ik, nm, w] = RV_JENIS[j], p = _rvPakai(j), habis = p >= J[j]; return `<div class="rv-jatah" style="--w:${w}"><span>${ik} ${nm}</span><b>${p} / ${J[j]}</b><small>${habis ? "jatah habis" : `sisa ${J[j] - p} kali`}</small></div>`; };
  sec.innerHTML = `<div class="rv">
    <div class="rv-hero"><div class="rv-hero-ik">🔀</div><div class="rv-hero-teks"><span>BOSP Kesetaraan · Persiapan sebelum ARKAS</span><h3>Perubahan &amp; Pergeseran RKAS ${RV.th}</h3>
      <p>Susun dulu di sini sampai semua pemeriksaan hijau dan selisihnya <b>Rp0</b>, baru ketik sendiri di ARKAS. Setelah disahkan Dinas, Draft RKAS, Rancangan BOSP, dan Realisasi ikut berubah otomatis.</p></div>
      <div class="rv-hero-kanan">${chip("perubahan")}${chip("pergeseran")}<button class="rv-btn-kecil" onclick="rvAturJatah()">⚙️ Atur jatah</button></div></div>
    <details class="rv-aturan"><summary>📘 Aturan resmi ARKAS 4 (ketuk untuk membaca)</summary><div class="rv-aturan-isi">
      <div style="--w:#7c3aed"><b>📝 Perubahan</b><ul><li>Hanya <b>1 kali</b> setahun, sesuai ketentuan Dinas.</li><li>Boleh <b>lintas jenis rekening belanja</b>.</li><li>BKU harus sudah <b>ditutup</b> sampai bulan yang ditentukan Dinas (umumnya di atas Juni).</li><li>Boleh menghapus kegiatan dan membuat kegiatan baru.</li></ul></div>
      <div style="--w:#2563eb"><b>🔀 Pergeseran</b><ul><li>Kapan saja setelah Kertas Kerja disahkan, <b>sesuai kuota Dinas</b>.</li><li><b>Tidak boleh lintas akun belanja</b>: Dana Operasional, Alat dan Mesin, Aset.</li><li>Tidak perlu menutup BKU.</li></ul></div>
      <div style="--w:#dc2626"><b>⚠️ Keduanya</b><ul><li>Anggaran yang <b>sudah dibelanjakan</b> di BKU tidak bisa dikurangi atau digeser.</li><li><b>Belum Dianggarkan harus Rp0</b> sebelum Ajukan Pengesahan.</li><li>Bila belum disahkan sampai tenggat, ARKAS membatalkan otomatis.</li></ul></div>
      <small>Sumber: Pusat Informasi Rumah Pendidikan — "Perubahan RKAS pada ARKAS 4" dan "Pergeseran RKAS pada ARKAS 4".</small></div></details>
    <div class="rv-bar-atas"><button class="btn btn-sm rv-btn" style="--w:37,99,235" onclick="rvBaru('pergeseran')">🔀 ＋ Rencana Pergeseran</button><button class="btn btn-sm rv-btn" style="--w:124,58,237" onclick="rvBaru('perubahan')">📝 ＋ Rencana Perubahan</button>
      <button class="btn btn-sm btn-outline" onclick="bspBukaBendahara(${RV.th})">← Rancangan BOSP</button></div>
    ${semua.length ? `<div class="rv-daftar">${semua.map((v) => { const [ik, nm, w, rgb] = RV_JENIS[v.jenis], s = RV_STATUS[v.status] || RV_STATUS.draf, n = Object.keys(v.ops || {}).length;
      return `<button class="rv-item ${v.id === RV.aktif ? "aktif" : ""}" style="--w:${w};--rgb:${rgb}" onclick="RV.aktif='${v.id}';rvGambar()"><span class="rv-item-ik">${ik}</span><span><b>${_rvE(v.judul || nm)}</b><small>${n} langkah · ${new Date(v.t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</small></span><em style="--s:${s[2]}">${s[0]} ${s[1]}</em></button>`; }).join("")}</div>`
      : `<div class="rv-kosong">🗂️<b>Belum ada rencana</b><p>Buat <b>Rencana Pergeseran</b> atau <b>Rencana Perubahan</b> saat waktunya tiba. Rencana bisa disusun dan dicoba kapan saja tanpa mengubah apa pun.</p></div>`}
    ${rev ? _rvHtmlEditor(rev) : ""}
  </div>`;
}
function _rvHtmlEditor(rev) {
  const H = _rvHitung(rev), [ik, nm, w, rgb] = RV_JENIS[rev.jenis], bisaUbah = rev.status === "draf", J = _rvJatah();
  const pas = Math.round(H.selisih) === 0, akunBeda = Object.entries(H.akun).filter(([, v]) => Math.round(v) !== 0);
  const berat = H.masalah.filter((m) => m.berat), ringan = H.masalah.filter((m) => !m.berat);
  const cek = [
    [pas, pas ? "Selisih Rp0 — sama seperti ARKAS minta (Belum Dianggarkan Rp0)" : `Selisih masih ${_rvRpT(H.selisih)} — harus Rp0`],
    rev.jenis === "pergeseran" ? [!akunBeda.length, !akunBeda.length ? "Tidak ada perpindahan lintas akun belanja" : `Lintas akun belanja: ${akunBeda.map(([k, v]) => `${RV_AKUN[k][0]} ${_rvRpT(v)}`).join(", ")} — Pergeseran tidak boleh`] : null,
    [!berat.length, !berat.length ? "Semua rincian lengkap & tidak di bawah yang sudah dibelanjakan" : `${berat.length} hal harus dibetulkan`],
    ...H.juknis.map((j) => [j.ok, `${j.label}: ${(Math.round(j.p * 10) / 10).toLocaleString("id-ID")}% (${j.jenis === "min" ? "minimal" : "maksimal"} ${j.batas}%)${j.ses !== j.seb ? ` · sebelumnya ${(Math.round(j.p0 * 10) / 10).toLocaleString("id-ID")}%` : ""}`]),
    rev.jenis === "perubahan" ? [!!(rev.cek || {}).bku, `BKU sudah ditutup sampai bulan yang ditentukan Dinas <button class="rv-btn-kecil" ${bisaUbah ? "" : "disabled"} onclick="rvTogCek('bku')">${(rev.cek || {}).bku ? "✅ Sudah" : "☐ Tandai sudah"}</button>`] : null,
    [rev.status !== "draf" || _rvPakai(rev.jenis) < J[rev.jenis], `Jatah ${nm}: terpakai ${_rvPakai(rev.jenis)} dari ${J[rev.jenis]}`],
  ].filter(Boolean);
  const siap = cek.every((c) => c[0]) && H.ops.length > 0;
  const butuh = H.selisih > 0 ? H.selisih : 0, saran = bisaUbah && butuh ? _rvSaran(rev, H, butuh) : [];
  return `<div class="rv-editor" style="--w:${w};--rgb:${rgb}">
    <div class="rv-ed-kepala"><span class="rv-item-ik">${ik}</span><div><b>${_rvE(rev.judul)}</b><small>${(RV_STATUS[rev.status] || [])[1] || ""} · dibuat ${_rvE(rev.oleh || "")}</small></div>
      ${bisaUbah ? `<button class="rv-btn-kecil" onclick="rvGantiJudul()">✏️ Nama</button><button class="rv-btn-kecil merah" onclick="rvHapus()">🗑 Hapus</button>` : ""}</div>
    <div class="rv-saldo ${pas ? "pas" : "tidak"}"><div class="rv-saldo-ik">${pas ? "⚖️" : "❗"}</div><div><span>Selisih (harus Rp0)</span><b>${_rvRpT(H.selisih)}</b>
      <small>Draft sebelum ${_rvRp(H.totSeb)} → sesudah ${_rvRp(H.totSes)}${H.selisih > 0 ? " · <b>kurang dana</b>, ambil dari rincian lain" : H.selisih < 0 ? " · <b>masih ada sisa</b>, tambahkan ke kegiatan" : ""}</small></div>
      <div class="rv-saldo-chip">${Object.entries(RV_AKUN).map(([k, [n, c]]) => `<span style="--c:${c}" class="${Math.round(H.akun[k]) && rev.jenis === "pergeseran" ? "salah" : ""}">${n}<b>${_rvRpT(H.akun[k])}</b></span>`).join("")}
        ${RV_R.map((r) => `<span style="--c:#64748b">${_rvE(_rvNm(r))}<b>${_rvRpT(H.ruang[r])}</b></span>`).join("")}</div></div>
    ${bisaUbah ? `<div class="rv-bar-atas"><button class="btn btn-sm rv-btn" style="--w:5,150,105" onclick="rvFormTambah()">➕ Tambah Kegiatan Baru</button><button class="btn btn-sm rv-btn" style="--w:217,119,6" onclick="rvPilihUbah()">✏️ Ubah / Kurangi / Geser Bulan</button></div>` : ""}
    <div class="rv-langkah">${H.baris.length ? H.baris.map((b, i) => _rvHtmlLangkah(b, i, bisaUbah)).join("") : `<div class="rv-kosong kecil">Belum ada langkah. Mulai dari <b>➕ Tambah Kegiatan Baru</b> lalu ambil dananya dari rekomendasi, atau <b>✏️ Ubah</b> rincian yang ada.</div>`}</div>
    ${saran.length ? `<div class="rv-saran"><div class="rv-saran-kepala">💡 <b>Rekomendasi sumber dana untuk menutup ${_rvRp(butuh)}</b><small>${rev.jenis === "pergeseran" ? "Hanya dari akun belanja yang sama. " : ""}Diurutkan: yang ditandai Tidak Jadi, bulan sudah lewat tapi belum dibelanjakan, jenjang &amp; kode yang sama. Buku dijaga tetap ≥10%.</small></div>
      ${saran.map((s) => `<div class="rv-saran-baris"><div><b>${_rvE(s.x.uraian)}</b><small>${_rvE(_rvNm(s.x.ruang))} · ${_rvE(s.x.kode || "tanpa kode")} · bisa dibelanjakan ${_rvRp(s.x.bisa)}</small><small class="rv-alasan">${s.alasan.map(_rvE).join(" · ")}</small></div>
        <button class="btn btn-sm rv-btn" style="--w:5,150,105" onclick="rvAmbil('${s.x.ruang}','${s.x.id}',${s.n},'${s.mode}')">Ambil ${_rvRp(s.ambil)}<small>${s.mode === "kali" ? `−${s.n} kali/bulan` : s.mode === "harga" ? `harga satuan −${_rvRp(s.n)}` : `−${s.n} ${_rvE(s.x.sat || "volume")}`}</small></button></div>`).join("")}</div>` : ""}
    ${H.selisih < 0 && bisaUbah ? `<div class="rv-saran sisa">💡 Masih ada sisa <b>${_rvRp(-H.selisih)}</b>. Tambahkan volume pada kegiatan baru / rincian lain${H.juknis.find((j) => j.k === "buku" && !j.ok) ? ", misalnya <b>buku</b> supaya tetap ≥10%" : ""}. Karena ARKAS menghitung volume × harga, sisa kecil bisa ditutup dengan menyesuaikan volume atau harga satuan (tetap ≤ batas SSH).</div>` : ""}
    <div class="rv-cek"><b>🛡️ Pemeriksaan sebelum diketik di ARKAS</b>${cek.map(([ok, t]) => `<div class="${ok ? "ok" : "gagal"}"><span>${ok ? "✅" : "❌"}</span><span>${t}</span></div>`).join("")}
      ${berat.length ? `<ul class="rv-masalah">${berat.map((m) => `<li>${_rvE(m.teks)}</li>`).join("")}</ul>` : ""}
      ${ringan.length ? `<ul class="rv-masalah kuning">${ringan.map((m) => `<li>${_rvE(m.teks)}</li>`).join("")}</ul>` : ""}</div>
    <div class="rv-alur">
      <button class="btn btn-sm rv-btn" style="--w:15,118,110" ${H.ops.length ? "" : "disabled"} onclick="rvLembar()">📋 Lembar Kerja untuk ARKAS</button>
      ${rev.status === "draf" ? `<button class="btn btn-sm rv-btn" style="--w:217,119,6" ${siap ? "" : "disabled title='Selesaikan dulu semua pemeriksaan'"} onclick="rvStatus('diajukan')">📨 Tandai Sudah Diajukan di ARKAS</button>` : ""}
      ${rev.status === "diajukan" ? `<button class="btn btn-sm rv-btn" style="--w:5,150,105" onclick="rvTerapkan()">✅ Sudah Disahkan Dinas — Terapkan</button><button class="btn btn-sm rv-btn" style="--w:100,116,139" onclick="rvStatus('draf')">↩ Kembali jadi Rencana</button><button class="btn btn-sm rv-btn" style="--w:220,38,38" onclick="rvStatus('batal')">🚫 Ditolak / Dibatalkan</button>` : ""}
      ${rev.status === "disahkan" ? `<span class="rv-ket">✅ Diterapkan ${rev.diterapkanT ? new Date(rev.diterapkanT).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""} ke Draft RKAS ketiga jenjang.</span>` : ""}
    </div>
    <p class="rv-ket">Aplikasi tidak menekan apa pun di ARKAS. Ketik sendiri perubahan sesuai Lembar Kerja, tekan Ajukan Pengesahan di ARKAS, lalu tandai di sini.</p>
  </div>`;
}
function _rvHtmlLangkah(b, i, bisaUbah) {
  const o = b.op, d = b.ke - b.dari, kel = d > 0 ? "naik" : d < 0 ? "turun" : "";
  const bulanTeks = (L) => (L.length === 12 ? "tiap bulan" : L.map(_rvBln).join(", ") || "—");
  let isi;
  if (b.baru) { const x = o.baru; isi = `<b>➕ ${_rvE(x.uraian)}</b><small>${_rvE(_rvNm(o.ruang))} · ${_rvE(x.kode)} · ${_rvE(x.ssh || "")}</small><small>${(+x.vol).toLocaleString("id-ID")} ${_rvE(x.sat)} × ${_rvRp(x.harga)}${+x.kali > 1 ? ` × ${x.kali}` : ""} · ${bulanTeks(x.jadwal || [])}</small>`; }
  else { const x = b.info, k = o.ke; isi = `<b>${b.ke === 0 ? "🗑 Ditutup: " : "✏️ "}${_rvE(x.uraian)}</b><small>${_rvE(_rvNm(o.ruang))} · ${_rvE(x.kode || "tanpa kode")} · ${RV_AKUN[x.akun][0]}${x.sudahRp ? ` · sudah dibelanjakan ${_rvRp(x.sudahRp)}` : ""}</small>
    <small>${(+x.vol).toLocaleString("id-ID")} × ${_rvRp(x.harga)}${x.kali > 1 ? ` × ${x.kali}` : ""} (${bulanTeks(Object.keys(x.perBulan).map(Number))}) → <b>${(+k.vol).toLocaleString("id-ID")} × ${_rvRp(k.harga)}${+k.kali > 1 ? ` × ${k.kali}` : ""}</b> (${bulanTeks((k.jadwal || []).map(Number).sort((a, c) => a - c))})</small>`; }
  return `<div class="rv-l ${kel}"><i>${i + 1}</i><div>${isi}</div><div class="rv-l-angka"><small>${_rvRp(b.dari)} → ${_rvRp(b.ke)}</small><b>${_rvRpT(d)}</b></div>
    ${bisaUbah ? `<div class="rv-l-tombol"><button class="rv-btn-kecil" onclick="${b.baru ? `rvFormTambah('${o.id}')` : `rvFormUbah('${o.ruang}','${o.item}')`}">✏️</button><button class="rv-btn-kecil merah" onclick="rvHapusOp('${o.id}')">✕</button></div>` : ""}</div>`;
}

// ── Pilih rincian untuk diubah ──
function rvPilihUbah() {
  const rev = _rvRev(); if (!rev) return;
  const L = _rvSemuaItem().filter((x) => !x.otomatis).map(_rvInfo);
  openModal(`<h3>✏️ Pilih rincian yang diubah</h3><p class="rv-ket">Abu-abu = sudah dibelanjakan seluruhnya (tidak bisa digeser, sama seperti ARKAS).${rev.jenis === "pergeseran" ? " Pergeseran harus tetap dalam akun belanja yang sama." : ""}</p>
    <input class="input" id="rv-cari" placeholder="🔍 Cari uraian, kode, atau jenjang…" oninput="rvSaringPilih(this.value)">
    <div class="rv-pilih" id="rv-pilih">${L.map((x) => `<button class="rv-p ${x.bisa <= 0 ? "habis" : ""}" data-q="${_rvE((x.uraian + " " + x.kode + " " + _rvNm(x.ruang) + " " + (x.kelNama || "")).toLowerCase())}" ${x.bisa <= 0 ? "disabled" : `onclick="rvFormUbah('${x.ruang}','${x.id}')"`}>
      <span><b>${_rvE(x.uraian)}</b><small>${_rvE(_rvNm(x.ruang))} · ${_rvE(x.kode || "tanpa kode")} · <i style="color:${RV_AKUN[x.akun][1]}">${RV_AKUN[x.akun][0]}</i></small></span><span class="rv-p-angka">${_rvRp(x.jumlah)}<small>bisa ${_rvRp(x.bisa)}</small></span></button>`).join("")}</div>`, { lebar: true });
}
function rvSaringPilih(q) { q = String(q || "").toLowerCase().trim(); qsa("#rv-pilih .rv-p").forEach((b) => { b.style.display = !q || q.split(/\s+/).every((w) => b.dataset.q.includes(w)) ? "" : "none"; }); }
function _rvChipBulan(pilih, kunci, fn) {
  const bi = _rvBulanIni();
  return `<div class="rv-bulan">${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => { const k = kunci.includes(m), on = pilih.includes(m) || k;
    return `<button type="button" class="${on ? "on" : ""} ${k ? "kunci" : ""} ${m < bi && !k ? "lewat" : ""}" ${k ? "disabled title='Sudah dibelanjakan — terkunci'" : `onclick="${fn}(${m})"`}>${k ? "✅ " : ""}${_rvBln(m)}</button>`; }).join("")}</div>`;
}
// ── Form ubah rincian ──
function rvFormUbah(ruang, id) {
  const rev = _rvRev(), x = _rvInfo(_rvCari(ruang, id)); if (!rev || !x) return;
  const op = Object.values(rev.ops || {}).find((o) => o.jenis === "ubah" && o.ruang === ruang && o.item === id);
  const k = op ? op.ke : { vol: Number(x.vol) || 0, harga: Number(x.harga) || 0, kali: x.kali, jadwal: Object.keys(x.perBulan).map(Number) };
  RV.form = { ruang, id, info: x, ke: { ...k, jadwal: (k.jadwal || []).map(Number) } };
  openModal(`<h3>✏️ Ubah rincian</h3><div id="rv-form"></div>`, { lebar: true }); _rvGambarUbah();
}
function _rvGambarUbah() {
  const F = RV.form, x = F.info, k = F.ke, c = _rvCekUbah(x, k), el = qs("rv-form"); if (!el) return;
  const kunci = Object.keys(x.sudah).map(Number);
  el.innerHTML = `<div class="rv-info"><b>${_rvE(x.uraian)}</b><small>${_rvE(_rvNm(x.ruang))} · ${_rvE(x.kode || "tanpa kode")} ${_rvE(x.kegiatan || "")} · ${RV_AKUN[x.akun][0]}${x.ssh ? ` · SSH: ${_rvE(x.ssh)}` : ""}</small>
      <small>Sekarang: ${(+x.vol).toLocaleString("id-ID")} ${_rvE(x.sat || "")} × ${_rvRp(x.harga)}${x.kali > 1 ? ` × ${x.kali}` : ""} = <b>${_rvRp(x.jumlah)}</b>${x.sudahRp ? ` · <b style="color:#059669">sudah dibelanjakan ${_rvRp(x.sudahRp)}</b>` : ""}</small></div>
    <div class="rv-tiga"><label class="field"><span class="form-label">Volume</span><input class="input" inputmode="decimal" value="${k.vol}" oninput="RV.form.ke.vol=_rkAngka(this.value);_rvSegarUbah()"></label>
      <label class="field"><span class="form-label">Harga Satuan</span><input class="input" inputmode="numeric" value="${Math.round(k.harga).toLocaleString("id-ID")}" oninput="_rkFormatKetik(this);RV.form.ke.harga=_rkAngka(this.value);_rvSegarUbah()"></label>
      <label class="field"><span class="form-label">× Kali</span><input class="input" inputmode="decimal" value="${k.kali}" oninput="RV.form.ke.kali=_rkAngka(this.value);_rvSegarUbah()"></label></div>
    <span class="form-label">Bulan belanja <small>(✅ = sudah dibelanjakan, terkunci · pudar = bulan sudah lewat)</small></span>
    <div id="rv-bln">${_rvChipBulan(k.jadwal, kunci, "rvTogBulanUbah")}</div>
    <div id="rv-hasil"></div>
    <div class="rv-aksi"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn rv-btn" style="--w:220,38,38" onclick="RV.form.ke.vol=0;rvSimpanUbah()">🗑 Tutup (jadi Rp0)</button><button class="btn btn-accent" id="rv-simpan-ubah" onclick="rvSimpanUbah()">💾 Simpan Langkah</button></div>`;
  _rvSegarUbah();
}
function rvTogBulanUbah(m) { const a = RV.form.ke.jadwal, i = a.indexOf(m); i >= 0 ? a.splice(i, 1) : a.push(m); qs("rv-bln").innerHTML = _rvChipBulan(a, Object.keys(RV.form.info.sudah).map(Number), "rvTogBulanUbah"); _rvSegarUbah(); }
function _rvSegarUbah() {
  const F = RV.form, c = _rvCekUbah(F.info, F.ke), d = c.tot - (Number(F.info.jumlah) || 0), el = qs("rv-hasil"); if (!el) return;
  el.innerHTML = `<div class="rv-hasil ${d > 0 ? "naik" : d < 0 ? "turun" : ""}"><span>Sesudah: <b>${_rvRp(c.tot)}</b></span><span>${d > 0 ? "Butuh tambahan" : d < 0 ? "Dana yang dilepas" : "Tidak berubah"} <b>${_rvRp(Math.abs(d))}</b></span></div>${c.err.map((e) => `<div class="rv-galat">❌ ${_rvE(e)}</div>`).join("")}`;
  const b = qs("rv-simpan-ubah"); if (b) b.disabled = !!c.err.length;
}
async function rvSimpanUbah() {
  const F = RV.form, rev = _rvRev(), c = _rvCekUbah(F.info, F.ke); if (!rev) return;
  if (c.err.length) { toast(c.err[0], "warn"); return; }
  await _rvSimpanOp(rev, { jenis: "ubah", ruang: F.ruang, item: F.id, uraian: F.info.uraian, sig: _rvSig(F.info), ke: { ...F.ke, jadwal: F.ke.jadwal.slice().sort((a, b) => a - b) }, t: Date.now() });
}

// ── Form kegiatan baru ──
function rvFormTambah(opId) {
  const rev = _rvRev(); if (!rev) return;
  const o = opId && rev.ops[opId];
  RV.form = { opId: opId || null, baru: o ? { ...o.baru, jadwal: (o.baru.jadwal || []).slice() } : { ruang: "Pa", kel: "", kelBaru: "", kode: "", uraian: "", ssh: "", sat: "", harga: 0, atas: 0, kr: "", vol: 1, kali: 1, jadwal: [] }, cari: "" };
  if (o) RV.form.baru.ruang = o.ruang;
  openModal(`<h3>➕ Kegiatan baru</h3><div id="rv-form"></div>`, { lebar: true }); _rvGambarTambah();
}
function _rvGambarTambah() {
  const B = RV.form.baru, el = qs("rv-form"); if (!el) return;
  const kel = Object.entries((RV.gab[B.ruang] || {}).kel || {}).filter(([, k]) => k && !k.dihapus).sort((a, b) => (a[1].u || 0) - (b[1].u || 0));
  const keg = typeof BSP_KEG !== "undefined" ? BSP_KEG : [];
  el.innerHTML = `<div class="rv-dua"><label class="field"><span class="form-label">Jenjang</span><select class="input" onchange="RV.form.baru.ruang=this.value;RV.form.baru.kel='';_rvGambarTambah()">${RV_R.map((r) => `<option value="${r}" ${r === B.ruang ? "selected" : ""}>${_rvE(_rvNm(r))}</option>`).join("")}</select></label>
      <label class="field"><span class="form-label">Kelompok di Draft</span><select class="input" onchange="RV.form.baru.kel=this.value;_rvGambarTambah()"><option value="">＋ Kelompok baru…</option>${kel.map(([id, k]) => `<option value="${id}" ${id === B.kel ? "selected" : ""}>${_rvE(k.nama || "(tanpa nama)")}</option>`).join("")}</select></label></div>
    ${B.kel ? "" : `<label class="field"><span class="form-label">Nama kelompok baru</span><input class="input" value="${_rvE(B.kelBaru)}" placeholder="mis. Kegiatan Tambahan Perubahan" oninput="RV.form.baru.kelBaru=this.value"></label>`}
    <label class="field"><span class="form-label">Kode kegiatan (daftar resmi BOP Kesetaraan)</span><select class="input" onchange="RV.form.baru.kode=this.value;_rvSegarTambah()"><option value="">— pilih kode kegiatan —</option>${keg.map((k) => `<option value="${k.kode}" ${k.kode === B.kode ? "selected" : ""}>${k.kode} · ${_rvE(k.uraian)}</option>`).join("")}</select></label>
    <span class="form-label">Barang SSH / SBU ARKAS ${B.ssh ? `<small>· rekening ${_rvE(B.kr)}</small>` : ""}</span>
    ${B.ssh ? `<div class="rv-ssh-pilih"><b>${_rvE(B.ssh)}</b><small>batas atas ${_rvRp(B.atas)} / ${_rvE(B.sat)}</small><button class="rv-btn-kecil" onclick="RV.form.baru.ssh='';_rvGambarTambah()">Ganti</button></div>`
      : `<input class="input" id="rv-ssh-q" placeholder="🔍 Ketik nama barang (mis. kertas hvs, snack, honor)…" value="${_rvE(RV.form.cari)}" oninput="RV.form.cari=this.value;clearTimeout(window._rvT);window._rvT=setTimeout(_rvDaftarSsh,250)"><div id="rv-ssh-hasil" class="rv-ssh-hasil"></div>`}
    <label class="field"><span class="form-label">Uraian di Draft</span><input class="input" value="${_rvE(B.uraian)}" oninput="RV.form.baru.uraian=this.value;_rvSegarTambah()"></label>
    <div class="rv-tiga"><label class="field"><span class="form-label">Volume ${B.sat ? `(${_rvE(B.sat)})` : ""}</span><input class="input" inputmode="decimal" value="${B.vol}" oninput="RV.form.baru.vol=_rkAngka(this.value);_rvSegarTambah()"></label>
      <label class="field"><span class="form-label">Harga Satuan</span><input class="input" inputmode="numeric" value="${Math.round(B.harga || 0).toLocaleString("id-ID")}" oninput="_rkFormatKetik(this);RV.form.baru.harga=_rkAngka(this.value);_rvSegarTambah()"></label>
      <label class="field"><span class="form-label">× Kali</span><input class="input" inputmode="decimal" value="${B.kali}" oninput="RV.form.baru.kali=_rkAngka(this.value);_rvSegarTambah()"></label></div>
    <span class="form-label">Bulan belanja</span><div id="rv-bln">${_rvChipBulan(B.jadwal, [], "rvTogBulanTambah")}</div>
    <div id="rv-hasil"></div>
    <div class="rv-aksi"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" id="rv-simpan-tambah" onclick="rvSimpanTambah()">💾 Simpan Kegiatan</button></div>`;
  if (!B.ssh && RV.form.cari) _rvDaftarSsh();
  _rvSegarTambah();
}
function _rvDaftarSsh() {
  const el = qs("rv-ssh-hasil"); if (!el) return;
  if (typeof BSP_ARKAS === "undefined" || !BSP_ARKAS.siap) { el.innerHTML = `<small>Data SSH ARKAS sedang dimuat…</small>`; return; }
  const q = (RV.form.cari || "").trim(); if (q.length < 3) { el.innerHTML = `<small>Ketik minimal 3 huruf.</small>`; return; }
  const h = bspCariSshArkas(q, "", 15); RV.form.sshDaftar = h.daftar;
  el.innerHTML = h.daftar.map((x, i) => `<button type="button" onclick="rvPilihSsh(${i})"><span>${x.v27 ? "<em>2027</em> " : ""}${_rvE(x.nama)}</span><small>${_rvRp(x.atas)} / ${_rvE(x.sat)} · ${_rvE(x.kr)}</small></button>`).join("") || `<small>Tidak ditemukan. Jangan dikarang — tanyakan ke Dinas.</small>`;
}
function rvPilihSsh(i) {
  const x = (RV.form.sshDaftar || [])[i], B = RV.form.baru; if (!x) return;
  Object.assign(B, { ssh: x.nama, sat: x.sat, atas: x.atas, kr: x.kr, harga: B.harga && B.harga <= x.atas ? B.harga : x.atas, uraian: B.uraian || String(x.nama).replace(/^\s*(SSH|SBU)\d*\.?\s*/i, "").slice(0, 120) });
  _rvGambarTambah();
}
function rvTogBulanTambah(m) { const a = RV.form.baru.jadwal, i = a.indexOf(m); i >= 0 ? a.splice(i, 1) : a.push(m); qs("rv-bln").innerHTML = _rvChipBulan(a, [], "rvTogBulanTambah"); _rvSegarTambah(); }
function _rvSegarTambah() {
  const B = RV.form.baru, el = qs("rv-hasil"); if (!el) return;
  const tot = Math.round((B.vol || 0) * (B.harga || 0) * (B.kali || 0)), err = [], warn = [];
  if (!B.kode) err.push("pilih kode kegiatan"); if (!B.ssh) err.push("pilih barang SSH ARKAS (rekening ikut barangnya)");
  if (B.atas && B.harga > B.atas) err.push(`harga melebihi batas SSH ${_rvRp(B.atas)}`);
  if (!B.jadwal.length) err.push("pilih bulan"); if (!tot) err.push("jumlah masih Rp0"); if (!String(B.uraian || "").trim()) err.push("isi uraian");
  if (B.jadwal.some((m) => m < _rvBulanIni())) warn.push("ada bulan yang sudah lewat — biasanya ARKAS hanya untuk bulan yang akan datang");
  if (typeof caPeriksa === "function" && B.kode) { const c = caPeriksa({ kode: B.kode, uraian: B.uraian, ssh: { nama: B.ssh } }); if (c) warn.push(`${c.ik} ${c.alasan}${c.saran && c.saran.length ? " Saran kode: " + c.saran.join(" / ") : ""}`); }
  el.innerHTML = `<div class="rv-hasil naik"><span>Jumlah: <b>${_rvRp(tot)}</b></span><span>${B.kr ? RV_AKUN[_rvAkunRek(B.kr, "")][0] : ""}</span></div>${err.map((e) => `<div class="rv-galat">❌ ${_rvE(e)}</div>`).join("")}${warn.map((e) => `<div class="rv-galat kuning">⚠️ ${_rvE(e)}</div>`).join("")}`;
  const b = qs("rv-simpan-tambah"); if (b) b.disabled = !!err.length;
}
async function rvSimpanTambah() {
  const rev = _rvRev(), B = RV.form.baru; if (!rev) return;
  const { ruang, ...baru } = B; baru.jadwal = baru.jadwal.slice().sort((a, b) => a - b); baru.uraian = String(baru.uraian).trim();
  await _rvSimpanOp(rev, { jenis: "tambah", ruang, baru, t: (RV.form.opId && (rev.ops[RV.form.opId] || {}).t) || Date.now() }, RV.form.opId || undefined);
}
async function rvHapusOp(opId) { const rev = _rvRev(); if (rev) await _rvSimpanOp(rev, null, opId); }
async function rvTogCek(k) { const rev = _rvRev(); if (!rev) return; const { id, ...isi } = rev; isi.cek = { ...(isi.cek || {}), [k]: !(isi.cek || {})[k] }; try { await _rvTulis(id, isi); } catch (e) { toast("Gagal: " + e.message, "error"); } rvGambar(); }
async function rvGantiJudul() { const rev = _rvRev(); if (!rev) return; const v = await promptTema("Nama rencana", rev.judul || "", { judul: "Ganti nama", ikon: "✏️" }); if (!v) return; const { id, ...isi } = rev; isi.judul = v; await _rvTulis(id, isi); rvGambar(); }
async function rvHapus() {
  const rev = _rvRev(); if (!rev) return;
  if (!(await konfirmasiTema(`Hapus rencana <b>${_rvE(rev.judul)}</b>? Draft RKAS tidak ikut berubah.`, { ikon: "🗑️", judul: "Hapus Rencana", teksYa: "Ya, Hapus" }))) return;
  const { id, ...isi } = rev; await _rvTulis(id, { ...isi, dihapus: Date.now() }); RV.aktif = null; rvGambar();
}
async function rvStatus(s) {
  const rev = _rvRev(); if (!rev) return;
  if (s === "diajukan") {
    const lain = _rvSemua().find((v) => v.id !== rev.id && v.status === "diajukan");
    if (lain) { toast(`"${lain.judul}" masih menunggu pengesahan. Selesaikan dulu.`, "warn"); return; }
    if (_rvPakai(rev.jenis) >= _rvJatah()[rev.jenis]) { toast("Jatah " + RV_JENIS[rev.jenis][1] + " sudah habis.", "warn"); return; }
    if (!(await konfirmasiTema(`Pastikan Bapak/Ibu <b>sudah mengetik semua langkah di ARKAS</b> sesuai Lembar Kerja dan sudah menekan <b>Ajukan Pengesahan</b> sendiri di ARKAS.<br><br>Tandai rencana ini sebagai sudah diajukan?`, { ikon: "📨", judul: "Sudah Diajukan?", teksYa: "Ya, Sudah Diajukan" }))) return;
  }
  if (s === "batal" && !(await konfirmasiTema("Tandai ditolak / dibatalkan? Draft RKAS tidak berubah, dan jatahnya tidak dihitung terpakai.", { ikon: "🚫", judul: "Batalkan", teksYa: "Ya" }))) return;
  const { id, ...isi } = rev; isi.status = s; isi[s + "T"] = Date.now();
  try { await _rvTulis(id, isi); } catch (e) { toast("Gagal: " + e.message, "error"); return; } rvGambar();
}

// ── Lembar Kerja untuk diketik di ARKAS ──
function rvLembar() {
  const rev = _rvRev(); if (!rev) return; const H = _rvHitung(rev);
  const bln = (o) => Object.entries(o || {}).filter(([, v]) => v).sort((a, b) => a[0] - b[0]).map(([m, v]) => `${_rvBln(+m)} ${_rvRp(v)}`).join("<br>") || "—";
  const ses = new Map(H.sesudah.map((x) => [x.ruang + ":" + x.id, x]));
  const urut = H.baris.slice().sort((a, b) => String(a.kode).localeCompare(String(b.kode)));
  const isi = `<h3>📋 Lembar Kerja ${_rvE(rev.judul)} — ketik di ARKAS</h3>
    <p class="rv-ket">Urut per kode kegiatan. Kolom "Sesudah" adalah isian per bulan yang harus sama dengan ARKAS. Bulan bertanda ✅ sudah dibelanjakan (jangan diubah).</p>
    <div class="table-wrap"><table class="rv-tabel"><thead><tr><th>No</th><th>Kode · Kegiatan</th><th>Barang SSH ARKAS · Rekening</th><th>Sebelum</th><th>Sesudah</th><th>Selisih</th></tr></thead><tbody>
    ${urut.map((b, i) => { const o = b.op, x = b.baru ? null : b.info, s = ses.get(o.ruang + ":" + (b.baru ? "__rv-" + o.id : o.item)) || {};
      return `<tr><td>${i + 1}</td><td><b>${_rvE(b.kode || "")}</b><br><small>${_rvE(typeof _bspNamaKeg === "function" ? _bspNamaKeg(b.kode) : "")}</small><br><small>${_rvE(_rvNm(o.ruang))}</small></td>
        <td>${_rvE(b.baru ? o.baru.ssh : x.ssh || x.uraian)}<br><small>${_rvE(b.baru ? o.baru.kr : x.kodeRek || x.rek || "")}</small>${b.baru ? "<br><b>KEGIATAN BARU</b>" : ""}</td>
        <td>${b.baru ? "—" : `${(+x.vol).toLocaleString("id-ID")} ${_rvE(x.sat || "")} × ${_rvRp(x.harga)}<br><small>${bln(x.perBulan)}</small>`}</td>
        <td>${s.jumlah ? `${(+s.vol).toLocaleString("id-ID")} ${_rvE(s.sat || "")} × ${_rvRp(s.harga)}<br><small>${bln(s.perBulan)}</small>` : "<b>Rp0 — tutup</b>"}</td><td><b>${_rvRpT(b.ke - b.dari)}</b></td></tr>`; }).join("")}
    </tbody><tfoot><tr><td colspan="5">Total selisih (harus Rp0)</td><td><b>${_rvRpT(H.selisih)}</b></td></tr></tfoot></table></div>
    <div class="rv-aksi"><button class="btn btn-outline" onclick="closeModal()">Tutup</button><button class="btn rv-btn" style="--w:15,118,110" onclick="rvCetakLembar()">🖨️ Cetak</button></div>`;
  openModal(isi, { lebar: true });
}
function rvCetakLembar() {
  const t = document.querySelector("#modal-panel .rv-tabel"); if (!t) return; const rev = _rvRev();
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela baru untuk mencetak", "warn"); return; }
  w.document.write(`<html><head><title>Lembar Kerja ${_rvE(rev.judul)}</title><style>body{font:12px Arial;padding:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px;vertical-align:top;text-align:left}th{background:#eee}</style></head><body><h3>Lembar Kerja ${_rvE(rev.judul)} — RKAS ${RV.th}</h3>${t.outerHTML}<script>print()<\/script></body></html>`); w.document.close();
}

// ── Terapkan setelah disahkan Dinas ──
async function rvTerapkan() {
  const rev = _rvRev(); if (!rev) return;
  if (!(await konfirmasiTema(`Rencana <b>${_rvE(rev.judul)}</b> sudah <b>disahkan Dinas di ARKAS</b>?<br><br>Aplikasi akan mengubah <b>Draft RKAS ketiga jenjang</b> sesuai langkah-langkahnya, lalu menyinkronkan Rancangan BOSP (versi baru). Realisasi otomatis mengikuti Draft yang baru.`, { ikon: "✅", judul: "Terapkan Hasil Pengesahan", teksYa: "Ya, Sudah Disahkan" }))) return;
  try { await _rvMuat(); } catch (e) { toast("Gagal memuat ulang: " + e.message, "error"); return; }
  const H = _rvHitung(rev), berat = H.masalah.filter((m) => m.berat);
  if (berat.length || Math.round(H.selisih) !== 0) { toast("Belum bisa diterapkan: " + (berat[0] ? berat[0].teks : "selisih belum Rp0"), "error"); rvGambar(); return; }
  const pot = {}, kelBaru = {};
  H.ops.forEach((o) => {
    const P = (pot[o.ruang] = pot[o.ruang] || { item: {}, kel: {} }), D = RV.gab[o.ruang] || {};
    if (o.jenis === "ubah") { const info = H.baris.find((b) => b.op.id === o.id).info; P.item[o.item] = { ..._rvRawBaru(D.item[o.item], o.ke, info.sudah), revisi: rev.id, revisiT: Date.now() }; }
    else {
      const b = o.baru; let kel = b.kel && (D.kel || {})[b.kel] ? b.kel : null;
      if (!kel) { const nm = (b.kelBaru || "Kegiatan Tambahan").trim(), kk = o.ruang + "|" + nm.toLowerCase(); kel = kelBaru[kk] || (kelBaru[kk] = _rkId()); if (!P.kel[kel]) P.kel[kel] = { nama: nm, u: 900 + Object.keys(P.kel).length, t: Date.now(), revisi: rev.id }; }
      P.item[_rkId()] = { kel, uraian: b.uraian, vol: b.vol, sat: b.sat, harga: b.harga, frek: b.kali, ikutBulan: false, jadwal: b.jadwal.slice(), ark: { k: b.kode, u: b.ssh }, u: 900, t: Date.now(), revisi: rev.id };
    }
  });
  try {
    for (const [r, p] of Object.entries(pot)) {
      if (!Object.keys(p.kel).length) delete p.kel;
      const res = await _kbKlien(r).rpc("kv_gabung", { p_kunci: "bosp:rkas:" + RV.th, p_isi: p }); if (res.error) throw res.error;
    }
    const { id, ...isi } = rev; isi.status = "disahkan"; isi.disahkanT = isi.diterapkanT = Date.now();
    await _rvTulis(id, isi);
    if (typeof _rgLog === "function") _rgLog("bosp-revisi-terapkan", { tahun: RV.th, jenis: rev.jenis, langkah: H.ops.length });
  } catch (e) { toast("Gagal menerapkan: " + (e.message || e), "error"); return; }
  toast("✅ Draft RKAS ketiga jenjang sudah diperbarui. Sekarang sinkronkan Rancangan BOSP…", "success");
  try {
    BSP.th = RV.th; RK.th = RV.th; RK.gab = await _saMuatDraftJenjang(RV.th); RK._kbSiap = null;
    if (typeof bspMuatRekening === "function") await bspMuatRekening().catch(() => {});
    await bspKirimDraftGab();
  } catch (e) { toast("Draft sudah diperbarui, tetapi sinkron Rancangan BOSP gagal: " + (e.message || e) + ". Tekan 🔄 Sinkronkan di Rancangan BOSP.", "warn"); }
}

// ── Pintu masuk di Rancangan BOSP ──
if (typeof _bspGambarGab === "function") {
  const _rvGambarGabAsli = _bspGambarGab;
  _bspGambarGab = function () {
    _rvGambarGabAsli();
    if (STATE.currentPage !== "pg-bosp" || BSP.mode === "review" || !(typeof bspBendahara === "function" && bspBendahara())) return;
    const tempat = document.querySelector("#page-rg .sa-sinkron") || document.querySelector("#page-rg .sa-sumber") || document.querySelector("#page-rg .bsp-atas"); if (!tempat) return;
    _rvGaya();
    const L = _rvSemua(), aktif = L.find((v) => v.status === "diajukan") || L.find((v) => v.status === "draf"), J = _rvJatah();
    tempat.insertAdjacentHTML("afterend", `<div class="rv-pintu"><span class="rv-item-ik" style="--w:#2563eb;--rgb:37,99,235">🔀</span><div><b>Perubahan &amp; Pergeseran RKAS</b>
      <small>${aktif ? `${RV_STATUS[aktif.status][0]} ${_rvE(aktif.judul)} — ${RV_STATUS[aktif.status][1]}` : "Siapkan perubahan / pergeseran sebelum diketik di ARKAS, selisih dijaga Rp0."} · Perubahan ${_rvPakai("perubahan")}/${J.perubahan} · Pergeseran ${_rvPakai("pergeseran")}/${J.pergeseran}</small></div>
      <button class="btn btn-sm rv-btn" style="--w:37,99,235" onclick="rvBuka(${BSP.th}${aktif ? `,'${aktif.id}'` : ""})">Buka</button></div>`);
  };
}

function _rvGaya() {
  if (qs("rv-gaya")) return;
  const s = document.createElement("style"); s.id = "rv-gaya";
  s.textContent = `.rv{display:flex;flex-direction:column;gap:12px;animation:fadeInUp .3s ease}
.rv-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:18px;border-radius:20px;color:#fff;background:linear-gradient(135deg,#1e40af,#7c3aed);box-shadow:0 8px 22px rgba(37,99,235,.28)}
.rv-hero-ik{width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:26px}
.rv-hero-teks{flex:1;min-width:240px}.rv-hero-teks span{font-size:11px;opacity:.85;text-transform:uppercase;letter-spacing:.05em}.rv-hero-teks h3{margin:2px 0 4px;font-size:20px;color:#fff}.rv-hero-teks p{margin:0;font-size:13px;opacity:.92;line-height:1.5}
.rv-hero-kanan{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.rv-jatah{background:rgba(255,255,255,.16);border-radius:14px;padding:8px 12px;min-width:110px}.rv-jatah span{display:block;font-size:12px;opacity:.9}.rv-jatah b{font-size:20px}.rv-jatah small{display:block;font-size:11px;opacity:.85}
.rv-btn-kecil{border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);color:var(--text-primary,#0f172a);border-radius:10px;padding:4px 9px;font-size:12px;cursor:pointer}.rv-btn-kecil.merah{color:#dc2626;border-color:rgba(220,38,38,.3)}.rv-hero .rv-btn-kecil{background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.3)}
.rv-btn{background:rgba(var(--w),.1)!important;color:rgb(var(--w))!important;border:1px solid rgba(var(--w),.25)!important;font-weight:600;display:inline-flex;flex-direction:column;align-items:center;line-height:1.2}.rv-btn small{font-weight:400;font-size:10.5px;opacity:.85}.rv-btn:disabled{opacity:.45}
.rv-aturan{border-radius:16px;border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);padding:10px 14px}.rv-aturan summary{cursor:pointer;font-weight:600}
.rv-aturan-isi{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px}.rv-aturan-isi>div{border-left:4px solid var(--w);padding:8px 10px;border-radius:10px;background:var(--bg,#f8fafc)}.rv-aturan-isi ul{margin:6px 0 0 16px;padding:0;font-size:12.5px;line-height:1.55}.rv-aturan-isi>small{grid-column:1/-1;color:var(--text-secondary,#64748b)}
.rv-bar-atas,.rv-alur,.rv-aksi{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.rv-aksi{justify-content:flex-end;margin-top:12px}
.rv-daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.rv-item{display:flex;gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid rgba(var(--rgb),.2);background:linear-gradient(135deg,rgba(var(--rgb),.08),var(--surface,#fff));cursor:pointer;color:var(--text-primary,#0f172a)}.rv-item.aktif{box-shadow:0 0 0 2px var(--w)}
.rv-item>span:nth-child(2){flex:1}.rv-item small{display:block;color:var(--text-secondary,#64748b);font-size:11.5px}.rv-item em{font-style:normal;font-size:11px;color:var(--s);font-weight:600;text-align:right}
.rv-item-ik{width:36px;height:36px;border-radius:12px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:18px;background:rgba(var(--rgb),.16)}
.rv-kosong{text-align:center;padding:22px;border-radius:16px;border:1px dashed var(--border-soft,#cbd5e1);color:var(--text-secondary,#64748b);font-size:13px}.rv-kosong b{display:block;color:var(--text-primary,#0f172a);margin:6px 0 2px;font-size:15px}.rv-kosong.kecil{padding:14px}
.rv-editor{border-radius:20px;padding:14px;border:1px solid rgba(var(--rgb),.25);background:var(--surface,#fff);display:flex;flex-direction:column;gap:12px}
.rv-ed-kepala{display:flex;gap:10px;align-items:center}.rv-ed-kepala>div{flex:1}.rv-ed-kepala small{display:block;color:var(--text-secondary,#64748b);font-size:12px}
.rv-saldo{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:14px;border-radius:16px;color:#fff}.rv-saldo.pas{background:linear-gradient(135deg,#047857,#10b981);box-shadow:0 6px 18px rgba(5,150,105,.3)}.rv-saldo.tidak{background:linear-gradient(135deg,#b91c1c,#f97316);box-shadow:0 6px 18px rgba(220,38,38,.3)}
.rv-saldo-ik{width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:22px}.rv-saldo>div:nth-child(2){flex:1;min-width:200px}.rv-saldo span{font-size:12px;opacity:.9}.rv-saldo b{display:block;font-size:24px}.rv-saldo small{font-size:12px;opacity:.95}
.rv-saldo-chip{display:flex;gap:6px;flex-wrap:wrap;width:100%}.rv-saldo-chip span{background:rgba(255,255,255,.18);border-radius:10px;padding:4px 9px;font-size:11px}.rv-saldo-chip span b{display:inline;font-size:12px;margin-left:4px}.rv-saldo-chip span.salah{background:#fff;color:#b91c1c}
.rv-langkah{display:flex;flex-direction:column;gap:6px}.rv-l{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;border:1px solid var(--border-soft,#e2e8f0);background:var(--bg,#f8fafc)}.rv-l>i{font-style:normal;width:24px;height:24px;border-radius:50%;background:rgba(var(--rgb),.15);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
.rv-l>div:nth-child(2){flex:1;min-width:0}.rv-l small{display:block;color:var(--text-secondary,#64748b);font-size:11.5px;line-height:1.45}.rv-l-angka{text-align:right}.rv-l.naik .rv-l-angka b{color:#dc2626}.rv-l.turun .rv-l-angka b{color:#059669}.rv-l-tombol{display:flex;gap:4px}
.rv-saran{border-radius:16px;padding:12px;background:linear-gradient(135deg,rgba(5,150,105,.08),var(--surface,#fff));border:1px solid rgba(5,150,105,.22);display:flex;flex-direction:column;gap:6px;font-size:13px}.rv-saran.sisa{background:linear-gradient(135deg,rgba(217,119,6,.08),var(--surface,#fff));border-color:rgba(217,119,6,.25)}
.rv-saran-kepala small{display:block;color:var(--text-secondary,#64748b);font-size:11.5px;margin-top:2px}.rv-saran-baris{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px;border-radius:12px;background:var(--surface,#fff)}.rv-saran-baris small{display:block;color:var(--text-secondary,#64748b);font-size:11.5px}.rv-alasan{color:#047857!important}
.rv-cek{border-radius:16px;padding:12px;border:1px solid var(--border-soft,#e2e8f0);display:flex;flex-direction:column;gap:5px;font-size:13px}.rv-cek>div{display:flex;gap:8px;align-items:center}.rv-cek>div.gagal{color:#b91c1c}
.rv-masalah{margin:4px 0 0 18px;padding:0;font-size:12.5px;color:#b91c1c}.rv-masalah.kuning{color:#b45309}
.rv-ket{font-size:12px;color:var(--text-secondary,#64748b);margin:0}
.rv-pintu{display:flex;gap:12px;align-items:center;margin:10px 0;padding:12px 14px;border-radius:16px;background:linear-gradient(135deg,rgba(37,99,235,.09),var(--surface,#fff));border:1px solid rgba(37,99,235,.22)}.rv-pintu>div{flex:1}.rv-pintu small{display:block;color:var(--text-secondary,#64748b);font-size:12px;margin-top:2px}
.rv-pilih{display:flex;flex-direction:column;gap:5px;max-height:55vh;overflow:auto;margin-top:8px}.rv-p{display:flex;justify-content:space-between;gap:10px;text-align:left;padding:9px 11px;border-radius:12px;border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);cursor:pointer;color:var(--text-primary,#0f172a)}.rv-p small{display:block;color:var(--text-secondary,#64748b);font-size:11.5px}.rv-p.habis{opacity:.45;cursor:not-allowed}.rv-p-angka{text-align:right;white-space:nowrap;font-weight:600}
.rv-dua,.rv-tiga{display:grid;gap:8px;grid-template-columns:1fr 1fr}.rv-tiga{grid-template-columns:1fr 1fr 1fr}
.rv-bulan{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.rv-bulan button{border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);border-radius:10px;padding:5px 9px;font-size:12px;cursor:pointer;color:var(--text-primary,#0f172a)}.rv-bulan button.on{background:rgba(37,99,235,.14);border-color:#2563eb;color:#1d4ed8;font-weight:600}.rv-bulan button.kunci{background:rgba(5,150,105,.14);color:#047857;border-color:#059669}.rv-bulan button.lewat{opacity:.55}
.rv-info{padding:10px;border-radius:12px;background:var(--bg,#f8fafc);margin-bottom:8px}.rv-info small{display:block;color:var(--text-secondary,#64748b);font-size:12px;margin-top:2px}
.rv-hasil{display:flex;justify-content:space-between;gap:10px;padding:10px;border-radius:12px;margin-top:8px;background:var(--bg,#f8fafc);font-size:13px}.rv-hasil.naik b{color:#dc2626}.rv-hasil.turun b{color:#059669}
.rv-galat{font-size:12.5px;color:#b91c1c;margin-top:4px}.rv-galat.kuning{color:#b45309}
.rv-ssh-hasil{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto;margin:6px 0}.rv-ssh-hasil button{display:flex;justify-content:space-between;gap:8px;text-align:left;padding:7px 9px;border-radius:10px;border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);cursor:pointer;font-size:12.5px;color:var(--text-primary,#0f172a)}.rv-ssh-hasil small{color:var(--text-secondary,#64748b);white-space:nowrap}.rv-ssh-hasil em{font-style:normal;background:#7c3aed;color:#fff;border-radius:6px;padding:0 4px;font-size:10px}
.rv-ssh-pilih{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(124,58,237,.08);border:1px solid rgba(124,58,237,.2);margin:4px 0 8px}.rv-ssh-pilih b{flex:1;font-size:13px}.rv-ssh-pilih small{color:var(--text-secondary,#64748b)}
.rv-tabel{width:100%;border-collapse:collapse;font-size:12px}.rv-tabel th,.rv-tabel td{border:1px solid var(--border-soft,#e2e8f0);padding:6px;vertical-align:top;text-align:left}.rv-tabel th{background:var(--bg,#f1f5f9)}
@media(max-width:640px){.rv-tiga{grid-template-columns:1fr 1fr}.rv-dua{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
}
