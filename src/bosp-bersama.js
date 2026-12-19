// ============================================================
//  BOSP TAMBAHAN (Ruang Pengelola)
//  1. KEGIATAN BERSAMA (mis. Kombel Bersama): sistem sama dengan Honor Pengelola — diisi Bendahara di ruang Pengelola,
//     biayanya dibebankan ke Paket A / Putra / Putri (rata, sebanding pagu, atau diatur sendiri), tetapi per KEGIATAN
//     (1–2 kali setahun), bukan tiap bulan. Data: BSP.umum.bersama {id: {nama, kode, bulan[], rincian[], bagi, atur}}.
//  2. PEMERIKSAAN JUKNIS RINCI: batas Honor maks 40%, Buku min 10%, Sarpras maks 20% dari Total Pagu PKBM —
//     nilai batas, sudah dianggarkan, persen, sisa/kurang, rincian per jenjang; pilihan honor ekskul ikut/tidak.
//  3. URAIAN MIRIP ANTARJENJANG di Draft RKAS Gabungan (PSB/PPDB, Honor, Kombel, ATK, dst.) + Kabari WA per jenjang.
// ============================================================
const KB_RUANG = ["A", "Pa", "Pi"];
const _kbE = (s) => (typeof _bspE === "function" ? _bspE(s) : String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]));
const _kbRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _kbNm = (r) => (typeof _bspNamaRuang === "function" ? _bspNamaRuang(r) : r);
const _kbWarna = (r) => (typeof rgRuang === "function" && rgRuang(r) && rgRuang(r).warna) || { A: "#0f766e", Pa: "#1d4ed8", Pi: "#be185d", Pg: "#b45309" }[r] || "#64748b";
const _kbBln = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// ───────────── 1. KEGIATAN BERSAMA ─────────────
const kbDaftar = () => Object.entries((BSP.umum || {}).bersama || {}).filter(([, k]) => k && !k.dihapus).map(([id, k]) => ({ id, ...k })).sort((a, b) => (a.t || 0) - (b.t || 0));
const kbSekali = (k) => (k.rincian || []).reduce((a, x) => a + (Number(x.vol) || 0) * (Number(x.harga) || 0), 0);
const kbTotal = (k) => kbSekali(k) * (k.bulan || []).length;
const kbAturPas = (k) => k.bagi !== "atur" || KB_RUANG.reduce((a, r) => a + (Number((k.atur || {})[r]) || 0), 0) === kbSekali(k);
const kbCara = (k) => (k.bagi === "atur" && kbAturPas(k) ? "diatur Bendahara" : k.bagi === "rata" ? "dibagi rata" : "sebanding pagu");
// bagian tiap jenjang untuk SATU kali pelaksanaan (jumlahnya selalu pas dengan biaya kegiatan)
function kbBagi(k) {
  const T = kbSekali(k);
  if (k.bagi === "atur" && kbAturPas(k)) return Object.fromEntries(KB_RUANG.map((r) => [r, Number(k.atur[r]) || 0]));
  const q = k.bagi === "rata" ? { A: 1 / 3, Pa: 1 / 3, Pi: 1 / 3 } : _bspRasioPagu({ ...(BSP.umum || {}), bagi_pengelola: "pagu" });
  const A = Math.round(T * q.A), Pa = Math.round(T * q.Pa); return { A, Pa, Pi: T - A - Pa };
}
const kbBagianTahun = (r) => kbDaftar().reduce((a, k) => a + (kbBagi(k)[r] || 0) * (k.bulan || []).length, 0);
const _kbNamaKeg = (kode) => (typeof BSP_KEG !== "undefined" && (BSP_KEG.find((x) => x.kode === kode) || {}).uraian) || "";

// baris otomatis di Kertas Kerja jenjang (bagian jenjang ini)
function kbBarisRuang(r) {
  return kbDaftar().map((k) => {
    const v = kbBagi(k)[r] || 0, bulan = {}; if (!v) return null;
    (k.bulan || []).forEach((m) => { bulan[m] = { jml: v, sat: "Rupiah" }; });
    return { id: "kb-" + k.id, otomatis: true, kode: k.kode || "", kegiatan: _kbNamaKeg(k.kode) || "Kegiatan Bersama PKBM", rek: "Kegiatan Bersama — rincian di ruang Pengelola", jenis: "barang",
      uraian: `Kegiatan Bersama: ${k.nama}, bagian ${_kbNm(r)} (${kbCara(k)}) — otomatis dari Bendahara`, harga: 1, bulan, t: 0 };
  }).filter(Boolean);
}
// baris rinci di Kertas Kerja gabungan (urutan ARKAS) — seperti Honor Pengelola, asal "Pg"
function kbBarisGab() {
  const rekKode = (nama) => ((typeof BSP_REK !== "undefined" && BSP_REK.find((x) => x.nama === nama)) || {}).kode || "";
  return kbDaftar().flatMap((k) => (k.rincian || []).filter((x) => Number(x.vol) && Number(x.harga)).map((x, i) => ({
    id: "kb-" + k.id + "-" + i, ruang: "Pg", bersama: true, kode: k.kode || "", kegiatan: _kbNamaKeg(k.kode), rek: x.rek || "", jenis: ((typeof BSP_REK !== "undefined" && BSP_REK.find((z) => z.nama === x.rek)) || {}).jenis || "barang",
    uraian: `${x.uraian} (${k.nama})`, harga: Number(x.harga) || 0, bulan: Object.fromEntries((k.bulan || []).map((m) => [m, { jml: Number(x.vol) || 0, sat: x.sat || "" }])),
    kodeRek: ((BSP.umum.rek || {})["Pg:kb-" + k.id + "-" + i]) || rekKode(x.rek), t: k.t || 0 })));
}
// butir otomatis di Draft RKAS jenjang (seperti Honor Pengelola)
function kbRkItem(ruang) {
  if (!ruang || ruang === "Pg" || ruang === "gab" || typeof BSP === "undefined") return [];
  return kbDaftar().map((k) => {
    const v = kbBagi(k)[ruang] || 0; if (!v) return null;
    const bulanRp = {}; (k.bulan || []).forEach((m) => { bulanRp[m] = v; });
    return { id: "__kb-" + k.id, kel: "__kb", uraian: `Kegiatan Bersama: ${k.nama} — bagian jenjang ini (${kbCara(k)})`, vol: 1, sat: "kegiatan", harga: v * (k.bulan || []).length, frek: 1, manual: true, bulanRp, otomatis: true, kbKode: k.kode, u: 2 };
  }).filter(Boolean);
}

function kbKartu(bend) {
  const d = kbDaftar(), tot = d.reduce((a, k) => a + kbTotal(k), 0), salah = d.filter((k) => !kbAturPas(k)).length;
  return `<div class="card bsp-ruang bsp-ruang-pg" style="--rw:#7c3aed"><div class="bsp-ruang-h"><b>Kegiatan Bersama</b><em style="--st:#7c3aed">Kombel Bersama dll.</em></div>
    <div class="bsp-ruang-angka"><span>Total setahun <b>${_kbRp(tot)}</b></span><span>${d.length} kegiatan</span></div>
    <div class="bsp-pg-bagi">${KB_RUANG.map((r) => `<span><i style="background:${_kbWarna(r)}"></i>${_kbE(_kbNm(r))}<b>${_kbRp(kbBagianTahun(r))}</b></span>`).join("")}</div>
    ${d.length ? `<small class="kb-ringkas">${d.map((k) => `${_kbE(k.nama)} · ${(k.bulan || []).map((m) => _kbBln[m - 1].slice(0, 3)).join(", ")}`).join("<br>")}</small>` : `<small class="kb-ringkas">Belum ada kegiatan bersama.</small>`}
    ${salah ? `<small class="bsp-dpk-no">${salah} kegiatan: iuran yang diatur tidak sama dengan biaya — sementara dibagi sebanding pagu</small>` : ""}
    ${bend ? `<div class="bsp-ruang-aksi"><button class="btn btn-sm btn-accent" onclick="kbKelola()">Kelola Kegiatan Bersama</button></div>` : ""}</div>`;
}

// ── Modal kelola ──
function kbKelola(editId) {
  if (!bspBendahara()) return;
  const d = kbDaftar(), k = editId ? d.find((x) => x.id === editId) : null;
  BSP.kbEdit = k ? JSON.parse(JSON.stringify({ ...k, rincian: (k.rincian || []).length ? k.rincian : [{}] }))
    : { id: null, nama: "Kombel Bersama", kode: "", bulan: [], bagi: "pagu", atur: {}, rincian: [{ uraian: "Konsumsi Snack", sat: "Kotak", vol: "", harga: "" }, { uraian: "Honor Narasumber", sat: "OJ", vol: "", harga: "" }] };
  const kegOpsi = (typeof BSP_KEG !== "undefined" ? BSP_KEG : []).map((x) => `<option value="${_kbE(x.kode)}">${_kbE(x.kode)} — ${_kbE(x.uraian)}</option>`).join("");
  openModal(`<div class="bsp-modal kb"><h3>Kegiatan Bersama PKBM ${BSP.th}</h3>
    <p class="bsp-ket">Kegiatan yang dilaksanakan bersama semua jenjang (mis. Kombel Bersama), 1–2 kali setahun. Biayanya otomatis dibebankan ke Paket A, Putra, dan Putri, masuk ke Kertas Kerja dan Draft RKAS tiap jenjang — sama seperti Honor Pengelola.</p>
    ${d.length ? `<div class="table-wrap"><table class="bsp-tabel kecil"><thead><tr><th>Kegiatan</th><th>Bulan</th><th>Biaya / Kali</th>${KB_RUANG.map((r) => `<th>${_kbE(_kbNm(r))}</th>`).join("")}<th>Setahun</th><th></th></tr></thead><tbody>
      ${d.map((x) => { const b = kbBagi(x); return `<tr class="${x.id === editId ? "sisip" : ""}"><td><b>${_kbE(x.nama)}</b><small style="display:block">${_kbE(x.kode)} · ${kbCara(x)}</small></td><td>${(x.bulan || []).map((m) => _kbBln[m - 1].slice(0, 3)).join(", ")}</td><td>${_kbRp(kbSekali(x))}</td>${KB_RUANG.map((r) => `<td>${_kbRp(b[r])}</td>`).join("")}<td><b>${_kbRp(kbTotal(x))}</b></td>
        <td style="white-space:nowrap"><button class="btn btn-sm btn-ghost" onclick="kbKelola('${x.id}')">Ubah</button><button class="btn btn-sm btn-ghost" onclick="kbHapus('${x.id}')">Hapus</button></td></tr>`; }).join("")}</tbody></table></div>` : ""}
    <h4 style="margin:12px 0 6px">${k ? "Ubah" : "Tambah"} Kegiatan</h4>
    <div class="bsp-baris2"><label class="bsp-f"><span>Nama Kegiatan</span><input id="kb-nama" class="input" value="${_kbE(BSP.kbEdit.nama)}" placeholder="mis. Kombel Bersama Semester 1"></label>
      <label class="bsp-f"><span>Kegiatan ARKAS (Kode Referensi)</span><input id="kb-kode" class="input" list="kb-keg" value="${_kbE(BSP.kbEdit.kode)}" placeholder="Ketik kode / nama kegiatan"><datalist id="kb-keg">${kegOpsi}</datalist></label></div>
    <div class="bsp-f"><span>Dilaksanakan pada Bulan (1–2 kali)</span><div id="kb-bulan" class="bsp-pg-bulan"></div></div>
    <div class="bsp-f"><span>Rincian Biaya per Kali Pelaksanaan</span><div id="kb-rinci"></div></div>
    <div class="bsp-baris2"><label class="bsp-f"><span>Pembagian ke Jenjang</span><select id="kb-bagi" class="input" onchange="BSP.kbEdit.bagi=this.value;_kbGambarRinci()">
      <option value="pagu">Sebanding pagu tiap jenjang</option><option value="rata">Dibagi rata 3 jenjang</option><option value="atur">Diatur sendiri</option></select></label>
      <div class="bsp-f"><span>Biaya per Kali / Setahun</span><b id="kb-total" class="bsp-pg-total">Rp 0</b></div></div>
    <div id="kb-bagian"></div>
    <div class="bsp-aksi-bawah">${k ? `<button class="btn btn-outline" onclick="kbKelola()">Batal Ubah</button>` : ""}<button class="btn btn-outline" onclick="closeModal()">Tutup</button><button class="btn bsp-hitam" onclick="kbSimpan()">${k ? "Perbarui" : "+ Masukkan ke Anggaran"}</button></div></div>`, { lebar: true });
  qs("kb-bagi").value = BSP.kbEdit.bagi || "pagu";
  _kbGambarBulan(); _kbGambarRinci();
}
function _kbGambarBulan() {
  const el = qs("kb-bulan"); if (!el) return;
  el.innerHTML = _kbBln.map((n, i) => `<button class="${(BSP.kbEdit.bulan || []).includes(i + 1) ? "aktif" : ""}" onclick="_kbTogBulan(${i + 1})">${n.slice(0, 3)}</button>`).join("");
}
function _kbTogBulan(m) { const b = BSP.kbEdit.bulan; const i = b.indexOf(m); i >= 0 ? b.splice(i, 1) : b.push(m); b.sort((x, y) => x - y); _kbGambarBulan(); _kbHitung(); }
function _kbBaca() {
  const E = BSP.kbEdit; if (!qs("kb-nama")) return E;
  E.nama = qs("kb-nama").value.trim(); E.kode = (qs("kb-kode").value.trim().match(/^\d{2}\.\d{2}\.\d{2}/) || [qs("kb-kode").value.trim()])[0];
  document.querySelectorAll(".kb-r").forEach((tr, i) => { const v = (c) => tr.querySelector(c)?.value || ""; E.rincian[i] = { uraian: v(".u").trim(), rek: v(".k"), sat: v(".s").trim(), vol: _bspAngka(v(".v")), harga: _bspAngka(v(".h")) }; });
  KB_RUANG.forEach((r) => { const x = qs("kb-atur-" + r); if (x) (E.atur ||= {})[r] = _bspAngka(x.value); });
  return E;
}
function _kbGambarRinci() {
  const E = _kbBaca(), el = qs("kb-rinci"); if (!el) return;
  const rekOpsi = (pil) => (typeof BSP_REK !== "undefined" ? BSP_REK : []).map((x) => `<option ${x.nama === pil ? "selected" : ""}>${_kbE(x.nama)}</option>`).join("");
  el.innerHTML = `<div class="table-wrap"><table class="bsp-tabel kecil kb-tabel"><thead><tr><th>Uraian</th><th>Rekening Belanja</th><th>Volume</th><th>Satuan</th><th>Harga Satuan</th><th>Jumlah</th><th></th></tr></thead><tbody>
    ${E.rincian.map((x, i) => `<tr class="kb-r"><td><input class="input u" value="${_kbE(x.uraian || "")}" placeholder="mis. Konsumsi Snack"></td><td><select class="input k"><option value="">— pilih —</option>${rekOpsi(x.rek)}</select></td>
      <td><input class="input v" inputmode="numeric" value="${x.vol ? formatRibuan(x.vol) : ""}" oninput="this.value=formatRibuan(this.value);_kbHitung()"></td><td><input class="input s" value="${_kbE(x.sat || "")}" placeholder="Kotak/OJ/Orang"></td>
      <td><input class="input h" inputmode="numeric" value="${x.harga ? formatRibuan(x.harga) : ""}" placeholder="Rp" oninput="this.value=formatRibuan(this.value);_kbHitung()"></td><td class="kb-j">–</td>
      <td><button class="btn btn-sm btn-ghost" onclick="_kbBaca();BSP.kbEdit.rincian.splice(${i},1);if(!BSP.kbEdit.rincian.length)BSP.kbEdit.rincian.push({});_kbGambarRinci()">✕</button></td></tr>`).join("")}
    </tbody></table></div><button class="btn btn-sm btn-outline" onclick="_kbBaca();BSP.kbEdit.rincian.push({});_kbGambarRinci()">+ Tambah Rincian</button>`;
  const b = qs("kb-bagian");
  if (b) b.innerHTML = E.bagi === "atur" ? `<div class="bsp-baris2 kb-atur">${KB_RUANG.map((r) => `<label class="bsp-f"><span>${_kbE(_kbNm(r))} per Kali</span><input id="kb-atur-${r}" class="input" inputmode="numeric" value="${(E.atur || {})[r] ? formatRibuan(E.atur[r]) : ""}" placeholder="Rp" oninput="this.value=formatRibuan(this.value);_kbHitung()"></label>`).join("")}</div><small id="kb-atur-cek"></small>` : `<div id="kb-bagi-lihat" class="kb-bagi-lihat"></div>`;
  _kbHitung();
}
function _kbHitung() {
  const E = _kbBaca(), sekali = kbSekali(E), n = (E.bulan || []).length;
  document.querySelectorAll(".kb-r").forEach((tr, i) => { const x = E.rincian[i] || {}; tr.querySelector(".kb-j").textContent = _kbRp((Number(x.vol) || 0) * (Number(x.harga) || 0)); });
  const t = qs("kb-total"); if (t) t.textContent = `${_kbRp(sekali)} / ${_kbRp(sekali * n)}`;
  const c = qs("kb-atur-cek"); if (c) { const s = KB_RUANG.reduce((a, r) => a + (Number(E.atur[r]) || 0), 0); c.className = s === sekali ? "bsp-dpk-ok" : "bsp-dpk-no"; c.textContent = s === sekali ? "✓ Jumlah iuran sama dengan biaya per kali" : `Jumlah iuran ${_kbRp(s)} — harus sama dengan biaya per kali ${_kbRp(sekali)} (selisih ${_kbRp(sekali - s)})`; }
  const l = qs("kb-bagi-lihat"); if (l) { const b = kbBagi(E); l.innerHTML = KB_RUANG.map((r) => `<span><i style="background:${_kbWarna(r)}"></i>${_kbE(_kbNm(r))} <b>${_kbRp(b[r])}</b>/kali</span>`).join(""); }
}
async function kbSimpan() {
  const E = _kbBaca(), rincian = E.rincian.filter((x) => x.uraian && x.vol && x.harga);
  if (!E.nama) { toast("Isi nama kegiatan", "err"); return; }
  if (!(E.bulan || []).length) { toast("Pilih bulan pelaksanaan", "err"); return; }
  if (!rincian.length) { toast("Isi minimal satu rincian biaya (uraian, volume, harga)", "err"); return; }
  if (E.bagi === "atur" && !kbAturPas({ ...E, rincian })) { toast("Iuran per jenjang harus sama dengan biaya per kali", "err"); return; }
  const id = E.id || _bspId(), lama = kbDaftar().find((x) => x.id === E.id);
  const baris = { nama: E.nama, kode: E.kode, bulan: [...E.bulan], rincian, bagi: E.bagi, atur: E.bagi === "atur" ? E.atur : {}, oleh: STATE.guruNama || "", t: lama ? lama.t : Date.now() };
  try {
    BSP.umum = await _bspGabungUmum(_bspKunciUmum(BSP.th), { bersama: { [id]: baris } });
    toast(lama ? "Kegiatan bersama diperbarui" : "Kegiatan bersama ditambahkan", "ok");
    if (typeof _rgLog === "function") _rgLog("bosp-kegiatan-bersama", { nama: E.nama, total: kbTotal(baris) });
    kbKelola(); _bspGambarGab();
  } catch (e) { toast("Gagal: " + e.message, "err"); }
}
async function kbHapus(id) {
  const k = kbDaftar().find((x) => x.id === id); if (!k) return;
  if (!(await konfirmasiTema(`Hapus kegiatan bersama "${k.nama}" (${_kbRp(kbTotal(k))})? Bagian tiap jenjang ikut terhapus.`, { judul: "Hapus Kegiatan Bersama", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(BSP.th), { bersama: { [id]: { dihapus: true, t: Date.now(), oleh: STATE.guruNama || "" } } }); toast("Dihapus", "ok"); kbKelola(); _bspGambarGab(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ───────────── 2. PEMERIKSAAN JUKNIS RINCI ─────────────
const KB_KODE_EKSKUL = ["03.03.06", "03.03.07"];
const _kbHonorish = (s) => /\b(jasa tenaga|upah|honor|honorarium|pelatih|pembina|narasumber|instruktur|insentif)\b/i.test(s || "");
const kbEkskulIkut = () => !!((BSP.umum || {}).juknis || {}).ekskul;
// kategori satu baris Kertas Kerja (pasti, dari kode kegiatan ARKAS)
function kbKatKK(b) {
  if (BSP_ATURAN.honor.kode.includes(b.kode)) return "honor";
  if (KB_KODE_EKSKUL.includes(b.kode) && _kbHonorish(b.rek + " " + b.uraian)) return "ekskul";
  if (BSP_ATURAN.buku.kode.includes(b.kode)) return "buku";
  if (BSP_ATURAN.sarpras.kode.includes(b.kode)) return "sarpras";
  return "";
}
// kategori butir Draft RKAS (perkiraan dari nama uraian — Draft belum memakai kode ARKAS)
function kbKatDraft(x) {
  const u = _gbNorm(x.uraian + " " + (x.kelNama || ""));
  if (x.otomatis) { if (/honor pengelola/.test(u)) return "honor"; if (x.kbKode) return kbKatKK({ kode: x.kbKode, rek: "", uraian: "" }) || ""; }
  if (/\b(ekskul|ekstrakurikuler|pramuka|kepramukaan|pelatih)\b/.test(u) && _kbHonorish(u)) return "ekskul";
  if (gbKategori(x.uraian, "", x.kelNama) === "honor") return "honor";
  if (gbKategori(x.uraian, "", x.kelNama) === "buku") return "buku";
  if (/\b(pemeliharaan|perbaikan|rehab|rehabilitasi|renovasi|servis|service|pengecatan|cat tembok|perawatan gedung|tukang)\b/.test(u)) return "sarpras";
  return "";
}
// isi: [{ruang, kat, nilai, uraian}] → panel
function kbHtmlJuknis(isi, pagu, opsi = {}) {
  const ikut = kbEkskulIkut(), bend = typeof bspBendahara === "function" && bspBendahara();
  const jumlah = (kat, r) => isi.filter((x) => (kat === "honor" ? x.kat === "honor" || (ikut && x.kat === "ekskul") : x.kat === kat) && (!r || x.ruang === r)).reduce((a, x) => a + x.nilai, 0);
  const ekskul = isi.filter((x) => x.kat === "ekskul").reduce((a, x) => a + x.nilai, 0);
  const RG = ["A", "Pa", "Pi", ...(isi.some((x) => x.ruang === "Pg") ? ["Pg"] : [])];
  const kartu = (kat, nama, batas, jenis, ket) => {
    const v = jumlah(kat), lim = Math.round((pagu * batas) / 100), p = pagu ? (v / pagu) * 100 : 0, ok = jenis === "maks" ? v <= lim : v >= lim, selisih = Math.abs(lim - v);
    const lebar = Math.min(100, jenis === "maks" ? (lim ? (v / lim) * 100 : 0) : (lim ? (v / lim) * 100 : 0));
    return `<div class="kbj-kartu ${pagu ? (ok ? "ok" : "gagal") : ""}">
      <div class="kbj-atas"><b>${nama}</b><em>${jenis === "maks" ? "maks" : "min"} ${batas}%</em></div>
      <div class="kbj-batas">Batas: <b>${_kbRp(lim)}</b> <small>(${batas}% × ${_kbRp(pagu)})</small></div>
      <div class="kbj-bar"><i style="width:${lebar}%"></i></div>
      <div class="kbj-angka"><span>Dianggarkan <b>${_kbRp(v)}</b></span><span class="kbj-p">${p.toFixed(1)}%</span></div>
      <div class="kbj-status">${!pagu ? "Pagu belum diisi" : jenis === "maks" ? (ok ? `✓ Masih bisa ditambah ${_kbRp(selisih)}` : `✗ Lebih ${_kbRp(selisih)} dari batas`) : ok ? `✓ Sudah memenuhi (lebih ${_kbRp(selisih)})` : `✗ Kurang ${_kbRp(selisih)} lagi`}</div>
      ${RG.length > 1 ? `<div class="kbj-ruang">${RG.map((r) => `<span><i style="background:${_kbWarna(r)}"></i>${_kbE(r === "Pg" ? "Pengelola & Bersama" : _kbNm(r))}<b>${_kbRp(jumlah(kat, r))}</b></span>`).join("")}</div>` : ""}
      ${ket || ""}
      <details class="kbj-rinci"><summary>Lihat uraian (${isi.filter((x) => (kat === "honor" ? x.kat === "honor" || (ikut && x.kat === "ekskul") : x.kat === kat)).length})</summary><ul>${isi.filter((x) => (kat === "honor" ? x.kat === "honor" || (ikut && x.kat === "ekskul") : x.kat === kat)).sort((a, b) => b.nilai - a.nilai).map((x) => `<li><span>${_kbE(x.uraian)}${x.kat === "ekskul" ? " <small>(ekskul)</small>" : ""}</span><b>${_kbRp(x.nilai)}</b></li>`).join("") || "<li>Belum ada.</li>"}</ul></details></div>`;
  };
  const togel = `<label class="kbj-togel"><input type="checkbox" ${ikut ? "checked" : ""} ${bend ? "" : "disabled"} onchange="kbUbahEkskul(this.checked)"> Honor ekskul ikut dihitung <small>(${_kbRp(ekskul)})</small></label>`;
  return `<div class="card kbj"><div class="kbj-kepala"><h4>Pemeriksaan Juknis ${opsi.judul || "(dari Total Pagu PKBM)"}</h4><span>Sudah dianggarkan <b>${_kbRp(opsi.tot || 0)}</b> dari ${_kbRp(pagu)}</span></div>
    ${opsi.catatan ? `<p class="kbj-cat">${opsi.catatan}</p>` : ""}
    <div class="kbj-grid">${kartu("honor", "Honor", 40, "maks", togel)}${kartu("buku", "Buku", 10, "min")}${kartu("sarpras", "Sarpras", 20, "maks")}</div></div>`;
}
async function kbUbahEkskul(v) {
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(BSP.th || RK.th), { juknis: { ...((BSP.umum || {}).juknis || {}), ekskul: !!v } }); toast(v ? "Honor ekskul ikut dihitung dalam batas 40%" : "Honor ekskul tidak dihitung", "ok"); }
  catch (e) { toast("Gagal: " + e.message, "err"); return; }
  if (STATE.currentPage === "pg-bosp") _bspGambarGab(); else if (typeof _rkGambarGabungan === "function") _rkGambarGabungan();
}
// panel untuk Kertas Kerja gabungan
function kbJuknisKK(semua, pagu) {
  const isi = semua.map((b) => ({ ruang: b.ruang, kat: kbKatKK(b), nilai: bspTotalBaris(b), uraian: b.uraian })).filter((x) => x.kat);
  return kbHtmlJuknis(isi, pagu, { tot: semua.reduce((a, b) => a + bspTotalBaris(b), 0), catatan: "Dihitung pasti dari kode kegiatan ARKAS pada usulan yang sudah masuk Kertas Kerja (termasuk Honor Pengelola & Kegiatan Bersama)." });
}
// panel untuk Draft RKAS gabungan
function kbJuknisDraft(semua, pagu) {
  const isi = semua.map((x) => ({ ruang: x.ruang, kat: kbKatDraft(x), nilai: x.jumlah, uraian: x.uraian })).filter((x) => x.kat);
  return kbHtmlJuknis(isi, pagu, { judul: "— Termasuk Draft", tot: semua.reduce((a, x) => a + x.jumlah, 0), catatan: "Perkiraan dari nama uraian Draft RKAS ketiga jenjang (Draft belum memakai kode ARKAS). Angka pasti ada di Kertas Kerja setelah usulan diajukan." });
}

// ───────────── 3. URAIAN MIRIP ANTARJENJANG + KABARI WA ─────────────
const KB_TEMA = [
  ["psb", "Penerimaan Peserta Didik Baru (PSB/PPDB)", "psb, ppdb, spmb, penerimaan peserta didik baru, penerimaan siswa baru, penerimaan santri baru, pendaftaran siswa baru, pendaftaran santri baru"],
  ["mpls", "Masa Pengenalan Lingkungan (MPLS)", "mpls, mos, masa pengenalan, masa orientasi"],
  ["kombel", "Kegiatan Kelompok Belajar (Kombel)", "kombel, kelompok belajar, kkg, mgmp"],
  ["ekskul", "Ekstrakurikuler", "ekskul, ekstrakurikuler, pramuka, kepramukaan"],
  ["ujian", "Ujian / Asesmen", "ujian, asesmen, ulangan, pts, pas, uas, uts, tka, penilaian akhir, penilaian tengah"],
  ["rapor", "Rapor", "rapor, raport, buku laporan hasil belajar"],
  ["operator", "Operator / Dapodik", "operator, dapodik"],
  ["honor", "Honor Tutor / Pendidik", "honor tutor, honor guru, honor pendidik, honorarium tutor, honorarium guru, insentif tutor, insentif guru, upah tutor, honor ustadz, honor ustadzah, honor pengajar"],
  ["transport", "Transport / Perjalanan Dinas", "transport, transportasi, perjalanan dinas, sppd, bensin, bbm"],
  ["atk", "Alat Tulis Kantor (ATK)", "atk, alat tulis, kertas hvs, hvs, tinta, toner, pulpen, spidol, map"],
  ["cetak", "Penggandaan / Fotokopi", "fotokopi, foto copy, penggandaan, cetak, print"],
  ["kebersihan", "Bahan Kebersihan", "kebersihan, sabun, pembersih, tisu, sapu, alat pel"],
];
const _kbTemaSemua = () => {
  const tambah = Object.entries((BSP.umum || {}).tema_tambah || {}).filter(([, t]) => t && t.nama && t.kata).map(([k, t]) => [k, t.nama, t.kata]);
  return [...tambah, ...KB_TEMA].map(([k, n, kata]) => [k, n, String(kata).split(",").map((s) => _gbNorm(s)).filter(Boolean)]);
};
function kbTemaUraian(uraian) {
  const u = " " + _gbNorm(uraian) + " ";
  for (const [k, n, kata] of _kbTemaSemua()) if (kata.some((w) => u.includes(" " + w + " "))) return { k, n };
  return null;
}
// A. NAMA KEGIATAN (kelompok Draft) sejenis antarjenjang — mis. "PSB" vs "PPDB", "Honor Tutor" vs "Insentif Guru"
// B. BARANG/JASA bernama mirip antarjenjang — mis. "Tinta Printer" vs "Tinta printer epson 003", "Sapu" Rp 30.000 vs Rp 25.000
const _KB_STOP = new Set(["dan", "untuk", "yang", "di", "ke", "dari", "per", "pcs", "buah", "unit", "pak", "set", "the", "kegiatan", "belanja", "pembelian", "pengadaan"]);
const _kbToken = (s) => _gbNorm(s).split(" ").filter((w) => w && !_KB_STOP.has(w) && (w.length > 2 || /\d/.test(w)));
function kbCariMirip(semua) {
  const isi = semua.filter((x) => !x.otomatis && x.jumlah);
  const baku = RK.kbBaku || {};
  // A. kegiatan
  const kegT = new Map();
  isi.forEach((x) => { const t = x.kelNama && kbTemaUraian(x.kelNama); if (!t) return; if (!kegT.has(t.k)) kegT.set(t.k, { k: "keg:" + t.k, nama: t.n, kel: new Map() });
    const G = kegT.get(t.k), kk = x.ruang + "|" + x.kelNama; if (!G.kel.has(kk)) G.kel.set(kk, { ruang: x.ruang, nama: x.kelNama, jumlah: 0, n: 0 }); const e = G.kel.get(kk); e.jumlah += x.jumlah; e.n++; });
  const keg = [...kegT.values()].map((G) => { const kel = [...G.kel.values()], hit = {}; kel.forEach((e) => { hit[e.nama] = (hit[e.nama] || 0) + 1; });
    const namaBaku = (baku[G.k] || {}).nama || Object.entries(hit).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0][0];
    return { ...G, kel, namaBaku, ruang: [...new Set(kel.map((e) => e.ruang))], beda: new Set(kel.map((e) => _gbNorm(e.nama))).size > 1 }; })
    .filter((G) => G.ruang.length > 1 && G.beda);
  // B. barang: pasangkan uraian antarjenjang yang namanya sama / sangat mirip (kata pertama sama + ≥50% kata sama)
  const brg = isi.filter((x) => { const j = gbJenis(x.uraian); return j.jenis !== "tagihan" && j.jenis !== "konsumsi" && j.jenis !== "buku"; }).map((x) => ({ x, t: _kbToken(x.uraian) })).filter((o) => o.t.length);
  const ind = brg.map((_, i) => i), cari = (i) => (ind[i] === i ? i : (ind[i] = cari(ind[i])));
  for (let i = 0; i < brg.length; i++) for (let j = i + 1; j < brg.length; j++) {
    const a = brg[i], b = brg[j]; if (a.x.ruang === b.x.ruang || a.t[0] !== b.t[0]) continue;
    const A = new Set(a.t), B = new Set(b.t), sama = [...A].filter((w) => B.has(w)).length;
    if (sama / new Set([...A, ...B]).size >= 0.5) ind[cari(i)] = cari(j);
  }
  const kl = new Map(); brg.forEach((o, i) => { const r = cari(i); if (!kl.has(r)) kl.set(r, []); kl.get(r).push(o.x); });
  const barang = [...kl.values()].filter((L) => new Set(L.map((x) => x.ruang)).size > 1).map((L) => {
    const hit = {}; L.forEach((x) => { hit[x.uraian] = (hit[x.uraian] || 0) + 1; });
    const k = "brg:" + _gbNorm(L.map((x) => x.uraian).sort()[0]), b = baku[k] || {};
    const namaBaku = b.nama || Object.entries(hit).sort((a, c) => c[1] - a[1] || c[0].length - a[0].length)[0][0];
    const satSama = new Set(L.map((x) => _gbNorm(x.sat))).size === 1, hh = {}; L.forEach((x) => { const h = Number(x.harga) || 0; hh[h] = (hh[h] || 0) + 1; });
    const hargaBaku = b.harga ?? Number(Object.entries(hh).sort((a, c) => c[1] - a[1] || c[0] - a[0])[0][0]);
    return { k, nama: namaBaku, isi: L, namaBaku, hargaBaku, satSama, bedaNama: new Set(L.map((x) => _gbNorm(x.uraian))).size > 1, bedaHarga: new Set(L.map((x) => Number(x.harga) || 0)).size > 1 };
  }).filter((G) => G.bedaNama || G.bedaHarga);
  return { keg, barang };
}
const _kbPerluKeg = (G, e) => _gbNorm(e.nama) !== _gbNorm(G.namaBaku);
const _kbPerluBrg = (G, x) => _gbNorm(x.uraian) !== _gbNorm(G.namaBaku) || (G.satSama && Number(x.harga) !== Number(G.hargaBaku));
const _kbBakuInput = (k, isi, harga) => `onchange="(RK.kbBaku||={})['${_kbE(k).replace(/'/g, "\\'")}']={...(RK.kbBaku||{})['${_kbE(k).replace(/'/g, "\\'")}'],${harga ? "harga:_bspAngka(this.value)" : "nama:this.value"}};_rkGambarGabungan()"`;
function kbHtmlMirip(semua) {
  const D = kbCariMirip(semua); RK._kbMirip = D;
  const n = D.keg.length + D.barang.length;
  if (!n) return `<div class="kbm kbm-ok">✓ Nama kegiatan (PSB, Honor, Kombel, dll.) dan barang sejenis antarjenjang sudah seragam.${_kbTombolTema()}</div>`;
  const per = {}; D.keg.forEach((G) => G.kel.forEach((e) => { if (_kbPerluKeg(G, e)) per[e.ruang] = (per[e.ruang] || 0) + 1; }));
  D.barang.forEach((G) => G.isi.forEach((x) => { if (_kbPerluBrg(G, x)) per[x.ruang] = (per[x.ruang] || 0) + 1; }));
  const titik = (r) => `<i style="background:${_kbWarna(r)}"></i>${_kbE(_kbNm(r))}`;
  return `<details class="kbm" open><summary><b>🔎 ${n} kelompok sejenis belum seragam antarjenjang</b><span>Samakan nama & harga supaya rapi di ARKAS</span></summary>
    <div class="kbm-kabar">${KB_RUANG.filter((r) => per[r]).map((r) => `<button class="btn btn-sm btn-wa" onclick="kbKabari('${r}')">💬 Kabari ${_kbE(_kbNm(r))} (${per[r]})</button>`).join("")}${_kbTombolTema()}</div>
    ${D.keg.length ? `<div class="kbm-sub">Nama Kegiatan</div>${D.keg.map((G) => `<div class="kbm-kel"><div class="kbm-h"><b>${_kbE(G.nama)}</b><em>nama kegiatan beda</em></div>
      <div class="kbm-baku"><label>Usulan nama kegiatan baku<input class="input" value="${_kbE(G.namaBaku)}" ${_kbBakuInput(G.k)}></label></div>
      <table class="kbm-t"><thead><tr><th>Jenjang</th><th>Nama Kegiatan Tertulis</th><th>Rincian</th><th>Jumlah</th></tr></thead><tbody>
      ${G.kel.map((e) => `<tr><td>${titik(e.ruang)}</td><td class="${_kbPerluKeg(G, e) ? "beda" : ""}">${_kbE(e.nama)}</td><td>${e.n}</td><td>${_kbRp(e.jumlah)}</td></tr>`).join("")}</tbody></table></div>`).join("")}` : ""}
    ${D.barang.length ? `<div class="kbm-sub">Barang / Jasa Bernama Mirip</div>${D.barang.map((G) => `<div class="kbm-kel"><div class="kbm-h"><b>${_kbE(G.namaBaku)}</b>${G.bedaNama ? `<em>nama beda</em>` : ""}${G.bedaHarga ? `<em class="merah">harga beda</em>` : ""}</div>
      <div class="kbm-baku"><label>Usulan nama baku<input class="input" value="${_kbE(G.namaBaku)}" ${_kbBakuInput(G.k)}></label>
        ${G.satSama ? `<label>Usulan harga satuan<input class="input" inputmode="numeric" value="${formatRibuan(G.hargaBaku)}" oninput="this.value=formatRibuan(this.value)" ${_kbBakuInput(G.k, 0, 1)}></label>` : `<small>Satuan berbeda antarjenjang — samakan satuannya dulu.</small>`}</div>
      <table class="kbm-t"><thead><tr><th>Jenjang</th><th>Uraian Tertulis</th><th>Volume</th><th>Harga Satuan</th><th>Jumlah</th></tr></thead><tbody>
      ${G.isi.map((x) => `<tr><td>${titik(x.ruang)}</td><td class="${_gbNorm(x.uraian) !== _gbNorm(G.namaBaku) ? "beda" : ""}">${_kbE(x.uraian)}<small>${_kbE(x.kelNama || "")}</small></td><td>${_rkTampil(Math.round((Number(x.vol) || 0) * rkKali(x) * 100) / 100)} ${_kbE(x.sat || "")}</td><td class="${G.satSama && Number(x.harga) !== Number(G.hargaBaku) ? "beda" : ""}">${_kbRp(x.harga)}</td><td>${_kbRp(x.jumlah)}</td></tr>`).join("")}</tbody></table></div>`).join("")}` : ""}
    <p class="gbx-catatan">Nama kegiatan dikelompokkan dari kata kunci (PSB/PPDB, Kombel, Honor, Ujian, dll.); barang dipasangkan bila namanya sama atau sangat mirip. Merah = berbeda dari usulan baku (bisa diubah). Kabari WA menyusun pesan untuk Admin Pendamping/Penyelenggara jenjang; Antum sendiri yang menekan kirim.</p></details>`;
}
const _kbTombolTema = () => (typeof bspBendahara === "function" && bspBendahara() ? ` <button class="btn btn-sm btn-ghost" onclick="kbAturTema()">⚙️ Kata Kunci</button>` : "");

// kontak jenjang: Admin / Bendahara / TU jenjang itu (data Jabatan) didahulukan, lalu Penyelenggara & Admin Pendamping
async function _kbKontak() {
  if (RK._kbKontak) return RK._kbKontak;
  const [g, p, j] = await Promise.all([
    supaSemua.from("guru").select("id,nama,no_wa,ruang_pendamping,status_aktif"),
    supaSemua.from("kuliah_pengaturan").select("ruang_id,nilai").eq("kunci", "penyelenggara").in("ruang_id", KB_RUANG),
    supaSemua.from("guru_jabatan").select("guru_id,ruang_id,jabatan_master(kode)").in("ruang_id", KB_RUANG),
  ]);
  const peny = Object.fromEntries((p.data || []).map((x) => [x.ruang_id, (x.nilai && x.nilai.ids) || []]));
  const guru = (g.data || []).filter((x) => x.status_aktif !== false && x.id !== STATE.guruId);
  const NAMA_JAB = { admin: "Admin Jenjang", bendahara: "Bendahara Jenjang", tu: "Tata Usaha" };
  return (RK._kbKontak = Object.fromEntries(KB_RUANG.map((rg) => {
    const peran = {};
    (j.data || []).filter((x) => x.ruang_id === rg && NAMA_JAB[(x.jabatan_master || {}).kode]).forEach((x) => { (peran[x.guru_id] ||= []).push(NAMA_JAB[x.jabatan_master.kode]); });
    guru.forEach((x) => { if ((peny[rg] || []).includes(x.id)) (peran[x.id] ||= []).push("Penyelenggara"); else if ((x.ruang_pendamping || []).includes(rg) && !peran[x.id]) peran[x.id] = ["Admin Pendamping"]; });
    const urut = (x) => (/Admin Jenjang|Bendahara/.test(peran[x.id].join()) ? 0 : /Tata Usaha|Penyelenggara/.test(peran[x.id].join()) ? 1 : 2);
    return [rg, guru.filter((x) => peran[x.id]).map((x) => ({ ...x, peran: [...new Set(peran[x.id])].join(" & ") })).sort((a, b) => urut(a) - urut(b))];
  })));
}
async function kbKabari(r) {
  const D = RK._kbMirip || { keg: [], barang: [] }, butir = [];
  D.keg.forEach((G) => G.kel.filter((e) => e.ruang === r && _kbPerluKeg(G, e)).forEach((e) => butir.push(`- Nama kegiatan "${e.nama}"\n  Mohon disamakan menjadi: "${G.namaBaku}"`)));
  D.barang.forEach((G) => G.isi.filter((x) => x.ruang === r && _kbPerluBrg(G, x)).forEach((x) => butir.push(`- "${x.uraian}"${x.harga ? ` (Rp ${Number(x.harga).toLocaleString("id-ID")}/${x.sat || "satuan"})` : ""}${x.kelNama ? ` di kegiatan ${x.kelNama}` : ""}\n  Mohon disamakan menjadi: "${G.namaBaku}"${G.satSama ? `, harga Rp ${Number(G.hargaBaku).toLocaleString("id-ID")}/${x.sat || "satuan"}` : ""}`)));
  if (!butir.length) { toast("Tidak ada yang perlu disesuaikan di jenjang ini", "ok"); return; }
  let kontak = []; try { kontak = (await _kbKontak())[r] || []; } catch (e) { kontak = []; }
  const nm = _kbNm(r), jab = typeof rkKepalaPkbm === "function" && rkKepalaPkbm() ? "Kepala PKBM" : "Bendahara BOSP";
  const sapa = (n) => (!n ? "" : /^(ustadz|ustadzah|ust\.?|ustz\.?|bapak|ibu|pak|bu)\b/i.test(n) ? n : "Ustadz/Ustadzah " + n);
  const teks = (n) => { const t = [`Assalamu'alaikum${n ? " " + sapa(n) : ""},`, "", `Mohon penyesuaian *Draft RKAS ${nm} ${RK.th}* supaya uraian dan harganya seragam dengan jenjang lain (untuk penyusunan ARKAS PKBM):`, "", ...butir, "", "Penyesuaian bisa lewat menu Draft RKAS di aplikasi PKBM.", "", "Jazakumullahu khairan.", `${STATE.guruNama || ""} - ${jab}`].join("\n"); return typeof waAmanKomputer === "function" ? waAmanKomputer(t) : t; };
  RK._kbTeks = teks;
  openModal(`<h3>💬 Kabari ${_kbE(nm)}</h3><div class="uj-sub" style="margin-bottom:8px">${butir.length} uraian perlu disamakan.</div>
    <div class="rkr-wa-daftar">${kontak.map((g) => { const w = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(g.no_wa) : { valid: false }; return `<div class="rkr-wa"><div><b>${_kbE(g.nama)}</b><small>${g.peran}${w.valid ? "" : " · nomor WA belum diisi"}</small></div>${w.valid ? `<a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="https://wa.me/${w.nomor}?text=${encodeURIComponent(teks(String(g.nama).split(",")[0]))}">Kirim WA</a>` : ""}</div>`; }).join("") || `<p class="bsp-ket">Belum ada Admin Pendamping/Penyelenggara ${_kbE(nm)} yang tercatat.</p>`}</div>
    <details class="je-atur" style="margin-top:10px"><summary>Lihat isi pesan</summary><pre class="rkr-wa-teks">${_kbE(teks(""))}</pre></details>
    <button class="btn btn-outline" style="width:100%;margin-top:10px" onclick="window.open('https://wa.me/?text='+encodeURIComponent(RK._kbTeks('')),'_blank','noopener')">Kirim ke Grup / Nomor Lain</button>`);
}
function kbAturTema() {
  const t = (BSP.umum || {}).tema_tambah || {};
  const baris = Object.values(t).filter((x) => x && x.nama).map((x) => `${x.nama}: ${x.kata}`).join("\n");
  openModal(`<h3>⚙️ Kata Kunci Uraian Sejenis</h3><p class="bsp-ket">Satu baris satu kelompok: <b>Nama Kelompok: kata1, kata2, …</b>. Kelompok bawaan (PSB/PPDB, MPLS, Kombel, Ekskul, Ujian, Rapor, Operator, Honor Tutor, Transport, ATK, Fotokopi, Kebersihan) tetap berlaku; baris di sini didahulukan.</p>
    <textarea id="kb-tema" class="input" rows="7" placeholder="Contoh:&#10;Wisuda / Pelepasan: wisuda, pelepasan, perpisahan&#10;Peringatan Hari Besar Islam: phbi, maulid, isra miraj">${_kbE(baris)}</textarea>
    <div class="bsp-aksi-bawah"><button class="btn bsp-hitam" onclick="kbSimpanTema()">Simpan</button></div>`);
}
async function kbSimpanTema() {
  const lama = (BSP.umum || {}).tema_tambah || {}, baru = {};
  Object.keys(lama).forEach((k) => { baru[k] = null; });
  qs("kb-tema").value.split("\n").map((l) => l.split(":")).filter((p) => p.length > 1 && p[0].trim() && p.slice(1).join(":").trim()).forEach((p, i) => { baru["t" + i] = { nama: p[0].trim(), kata: p.slice(1).join(":").trim() }; });
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(RK.th), { tema_tambah: Object.keys(baru).length ? Object.fromEntries(Object.entries(baru).filter(([, v]) => v)) : {} }); toast("Kata kunci tersimpan", "ok"); closeModal(); _rkGambarGabungan(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}

(function () {
  const css = `
.kb-ringkas{display:block;margin:6px 0;color:#64748b;line-height:1.5}
.kb .kb-tabel input,.kb .kb-tabel select{min-width:0;width:100%;padding:6px 8px}.kb .kb-tabel td{vertical-align:middle}.kb .kb-tabel td:first-child{min-width:170px}.kb .kb-tabel td:nth-child(2){min-width:190px}.kb .kb-j{white-space:nowrap;font-weight:700}.kb .kb-tabel td:nth-child(4){min-width:84px}.kb .bsp-tabel td{white-space:nowrap}
.kb-bagi-lihat{display:flex;gap:12px;flex-wrap:wrap;margin:4px 0 8px;font-size:13px}.kb-bagi-lihat span{display:flex;align-items:center;gap:6px}.kb-bagi-lihat i,.kbj-ruang i,.kbm-t i{width:9px;height:9px;border-radius:50%;display:inline-block}
.kbj-kepala{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.kbj-kepala h4{margin:0}.kbj-kepala span{font-size:12.5px;color:#475569}
.kbj-cat{font-size:11.5px;color:#64748b;margin:4px 0 0}
.kbj-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:10px}
.kbj-kartu{border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;background:#fff}.kbj-kartu.ok{border-color:#86efac;background:#f0fdf4}.kbj-kartu.gagal{border-color:#fca5a5;background:#fef2f2}
.kbj-atas{display:flex;justify-content:space-between;align-items:center}.kbj-atas b{font-size:15px}.kbj-atas em{font-style:normal;font-size:11px;font-weight:800;background:#1e293b;color:#fff;border-radius:99px;padding:2px 8px}
.kbj-batas{font-size:12.5px;margin:6px 0}.kbj-batas small{color:#64748b}
.kbj-bar{height:8px;border-radius:9px;background:#e2e8f0;overflow:hidden}.kbj-bar i{display:block;height:100%;background:#16a34a;border-radius:9px}.kbj-kartu.gagal .kbj-bar i{background:#dc2626}
.kbj-angka{display:flex;justify-content:space-between;margin-top:6px;font-size:12.5px}.kbj-p{font-weight:900;font-size:16px}
.kbj-status{font-size:12.5px;font-weight:700;margin-top:2px}.kbj-kartu.ok .kbj-status{color:#15803d}.kbj-kartu.gagal .kbj-status{color:#b91c1c}
.kbj-ruang{display:grid;gap:2px;margin-top:8px;font-size:12px}.kbj-ruang span{display:flex;align-items:center;gap:6px}.kbj-ruang b{margin-left:auto}
.kbj-togel{display:flex;align-items:center;gap:6px;font-size:12px;margin-top:8px;cursor:pointer}.kbj-togel small{color:#64748b}
.kbj-rinci{margin-top:6px;font-size:12px}.kbj-rinci summary{cursor:pointer;color:#475569}.kbj-rinci ul{margin:6px 0 0;padding:0;list-style:none;max-height:180px;overflow:auto}.kbj-rinci li{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #e2e8f0}
.kbm{margin:12px 0;border:1.5px solid #c4b5fd;background:#f5f3ff;border-radius:14px;padding:10px 14px;font-size:13px}.kbm.kbm-ok{border-color:#86efac;background:#f0fdf4;color:#166534}
.kbm summary{cursor:pointer;display:flex;gap:10px;flex-wrap:wrap;align-items:baseline}.kbm summary span{font-size:12px;color:#6b7280}
.kbm-kabar{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.kbm-sub{font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#5b21b6;margin:10px 0 2px}.kbm-t td small{display:block;color:#94a3b8;font-size:11px;font-weight:400}
.kbm-kel{background:#fff;border-radius:12px;padding:10px;margin-top:8px;border:1px solid #e9e5ff}.kbm-h{display:flex;gap:8px;align-items:center}.kbm-h em{font-style:normal;font-size:11px;font-weight:800;background:#ede9fe;color:#5b21b6;border-radius:99px;padding:1px 8px}.kbm-h em.merah{background:#fee2e2;color:#b91c1c}
.kbm-baku{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.kbm-baku label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;font-weight:700;flex:1;min-width:200px}.kbm-baku small{align-self:end;color:#b45309}
.kbm-t{width:100%;border-collapse:collapse;font-size:12.5px}.kbm-t th,.kbm-t td{padding:5px 8px;border-bottom:1px solid #f1f5f9;text-align:left}.kbm-t th{font-size:11px;color:#64748b}.kbm-t td.beda{color:#b91c1c;font-weight:700;background:#fef2f2}.kbm-t td:first-child{white-space:nowrap}.kbm-t i{margin-right:6px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
