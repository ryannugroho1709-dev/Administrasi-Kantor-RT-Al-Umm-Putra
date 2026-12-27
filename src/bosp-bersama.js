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
  const bul = (v) => (T >= 3000 ? Math.round(v / 1000) * 1000 : Math.round(v)); // dibulatkan ribuan supaya laporan tiap jenjang tidak ada recehan
  const A = bul(T * q.A), Pa = bul(T * q.Pa); return { A, Pa, Pi: T - A - Pa };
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
    : { id: null, nama: "Kombel Bersama", kode: "", bulan: [], bagi: "rata", atur: {}, rincian: [{ uraian: "Konsumsi Snack", sat: "Kotak", vol: "", harga: "" }, { uraian: "Honor Narasumber", sat: "OJ", vol: "", harga: "" }] };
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
    <div class="bsp-f"><span>Rincian Biaya per Kali Pelaksanaan <button class="btn btn-sm btn-outline" style="margin-left:8px" onclick="kbPolaDinas()">⚡ Pola Perjalanan Dinas / Pelatihan</button></span><div id="kb-rinci"></div></div>
    <div class="bsp-baris2"><label class="bsp-f"><span>Pembagian ke Jenjang</span><select id="kb-bagi" class="input" onchange="BSP.kbEdit.bagi=this.value;_kbGambarRinci()">
      <option value="rata">Dibagi rata 3 jenjang (dibulatkan ribuan)</option><option value="pagu">Sebanding pagu tiap jenjang</option><option value="atur">Diatur sendiri</option></select></label>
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
    ${E.rincian.map((x, i) => `<tr class="kb-r"><td><input class="input u" onchange="_kbAutoRek(this)" value="${_kbE(x.uraian || "")}" placeholder="mis. Konsumsi Snack"></td><td><select class="input k"><option value="">— pilih —</option>${rekOpsi(x.rek)}</select></td>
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
// Sesuai juknis: hanya kode kegiatan & rekening resmi yang dihitung (bspKatJuknis). Honor ekskul / honor rekening lain
// TIDAK masuk batas Honor — hanya ditampilkan sebagai keterangan.
const kbEkskulIkut = () => false;
// kategori satu baris Kertas Kerja (pasti, dari kode kegiatan + rekening ARKAS)
function kbKatKK(b) {
  const k = typeof bspKatJuknis === "function" ? bspKatJuknis(b) : "";
  if (k) return k;
  if (BSP_ATURAN.honor.kode.includes(b.kode)) return "honorlain";
  if (KB_KODE_EKSKUL.includes(b.kode) && _kbHonorish(b.rek + " " + b.uraian)) return "ekskul";
  if (/^05\.09\./.test(b.kode || "")) return "multimedia";
  return "";
}
// kode kegiatan tebakan untuk butir Draft — kamus yang sama dengan Isi Cepat Kertas Kerja (bosp-plus.js)
// aturan yang butuh NAMA KEGIATAN Draft sebagai konteks (dicoba lebih dulu) — kode dari pola Arsip ARKAS 2026
const KB_KATA_KONTEKS = [
  [/(ekstrakurikuler|ekskul|pramuka).*sewa (mobil|bus|kendaraan|angkutan)/, "03.03.07", "Belanja Sewa Kendaraan"],
  [/(tka|anbk|asesmen|ujian|asat|penilaian akhir|akhir satuan).*(honor|honorarium).{0,20}(penanggung|ketua|wakil|sekretaris|proktor|pengawas|teknisi|panitia|bendahara|anggota)/, "08.04.08", "Honorarium Narasumber / Pembahas / Moderator / Panitia"],
  [/honor penyelenggara|penyelenggara paket/, "07.12.03", "Honor Tenaga Kependidikan (dipakai di 07.12.03)"],
  [/perpustakaan.*\bbuku\b/, "05.02.05", "Belanja Modal Buku Teks / Bahan Perpustakaan"],
  [/^buku( buku)?$/, "05.02.03", "Belanja Modal Buku Teks / Bahan Perpustakaan"],
  [/^(ekstrakurikuler|ekskul)\b(?!.*(bola|alat|bahan|kaos|seragam|konsumsi|snack|piala|hadiah|perlengkapan|sewa|transport))/, "03.03.07", "Upah Tutor (Ekstrakurikuler/Kegiatan)"],
];
function kbTebakDraft(x) {
  if (typeof bspTebak !== "function") return null;
  const k = _bspNorm((x.kelNama || "") + " " + x.uraian);
  for (const [pola, kode, rek] of KB_KATA_KONTEKS) if (pola.test(k)) return { kode, kegiatan: _bspNamaKeg(kode), rek, jenis: _bspJenisRek(rek), konteks: true };
  return bspTebak(x.uraian) || (x.kelNama ? bspTebak(x.kelNama + " " + x.uraian) : null);
}
// cari baris paling mirip di Arsip ARKAS 2026 (GB.arsip: [kodeRek, kodeKeg, uraian, vol, sat, harga, total])
function kbCariArsip(uraian) {
  const A = (typeof GB !== "undefined" && GB.arsip) || [], t = new Set(_kbToken(uraian)); if (!t.size) return null;
  let best = null, skor = 0;
  A.forEach((r) => { const u = new Set(_kbToken(String(r[2]).split("-")[0])); if (!u.size) return; const sama = [...t].filter((w) => u.has(w)).length, sk = sama / Math.max(t.size, u.size); if (sama && sk > skor) { skor = sk; best = r; } });
  return skor >= 0.5 ? { kode: best[1], kodeRek: best[0], uraianArsip: best[2] } : null;
}
// kategori butir Draft RKAS — dari catatan ARKAS (ark) tiap rincian: kode kegiatan + rekening barang SSH-nya
function kbKatDraft(x) {
  if (x.otomatis) return x.kbKode ? kbKatKK({ kode: x.kbKode, rek: x.kbRek || "", uraian: "" }) || "" : "";
  const t = kbTebakDraft(x);
  if (t) return kbKatKK({ kode: t.kode, rek: t.rek, kodeRek: t.kodeRek, uraian: x.uraian });
  if (/\b(ekskul|ekstrakurikuler|pramuka|kepramukaan|pelatih)\b/.test(_gbNorm(x.uraian + " " + (x.kelNama || ""))) && _kbHonorish(x.uraian)) return "ekskul";
  return "";
}
// bagian Honor Pengelola di Draft (otomatis): dipecah menurut rekening tiap pengelola — hanya rekening 5.1.02.02.01.0013 yang Honor
function _kbPecahPengelola(x) {
  const P = Object.values((BSP.umum || {}).pengelola || {}).filter((p) => p && !p.dihapus && p.honor);
  const tot = P.reduce((a, p) => a + (Number(p.honor) || 0) * ((p.bulan || []).length || 1), 0);
  const hon = P.filter((p) => kbKatKK({ kode: p.kode, rek: p.rek, uraian: "" }) === "honor").reduce((a, p) => a + (Number(p.honor) || 0) * ((p.bulan || []).length || 1), 0);
  const f = tot ? hon / tot : 0, v = Number(x.jumlah) || 0;
  return [{ ruang: x.ruang, kat: "honor", nilai: v * f, uraian: x.uraian }, { ruang: x.ruang, kat: "honorlain", nilai: v * (1 - f), uraian: x.uraian + " (rekening Tenaga Administrasi)" }].filter((o) => o.nilai > 0);
}
// isi: [{ruang, kat, nilai, real?, uraian}] → panel. opsi.real = tampilkan "sudah dibelanjakan" (dari Realisasi BOSP)
function kbHtmlJuknis(isi, pagu, opsi = {}) {
  const pilih = (kat, r) => isi.filter((x) => x.kat === kat && (!r || x.ruang === r));
  const jumlah = (kat, r, f = "nilai") => pilih(kat, r).reduce((a, x) => a + (Number(x[f]) || 0), 0);
  const RG = ["A", "Pa", "Pi", ...(isi.some((x) => x.ruang === "Pg" || x.ruang === "Bs") ? ["Pg"] : [])];
  const diRuang = (x, r) => (r === "Pg" ? x.ruang === "Pg" || x.ruang === "Bs" : x.ruang === r);
  const jmlR = (kat, r, f = "nilai") => isi.filter((x) => x.kat === kat && diRuang(x, r)).reduce((a, x) => a + (Number(x[f]) || 0), 0);
  const daftar = (L, real) => L.sort((a, b) => b.nilai - a.nilai).map((x) => `<li><span>${_kbE(x.uraian)}</span><b>${_kbRp(x.nilai)}${real && x.real ? ` <small class="kbj-real-k">✓ ${_kbRp(x.real)}</small>` : ""}</b></li>`).join("");
  const kartu = (kat, nama, batas, jenis, kode, ket) => {
    const v = jumlah(kat), lim = Math.round((pagu * batas) / 100), p = pagu ? (v / pagu) * 100 : 0, ok = jenis === "maks" ? v <= lim : v >= lim, selisih = Math.abs(lim - v);
    const lebar = Math.min(100, lim ? (v / lim) * 100 : 0), re = jumlah(kat, null, "real"), pr = pagu ? (re / pagu) * 100 : 0, okR = jenis === "maks" ? re <= lim : re >= lim;
    return `<div class="kbj-kartu ${pagu ? (ok ? "ok" : "gagal") : ""}">
      <div class="kbj-atas"><b>${nama}</b><em>${jenis === "maks" ? "maks" : "min"} ${batas}%</em></div>
      <div class="kbj-batas">Batas: <b>${_kbRp(lim)}</b> <small>(${batas}% × ${_kbRp(pagu)})</small></div>
      <div class="kbj-kode">${kode}</div>
      <div class="kbj-bar"><i style="width:${lebar}%"></i></div>
      <div class="kbj-angka"><span>Dianggarkan <b>${_kbRp(v)}</b></span><span class="kbj-p">${p.toFixed(1)}%</span></div>
      <div class="kbj-status">${!pagu ? "Pagu belum diisi" : jenis === "maks" ? (ok ? `✓ Masih bisa ditambah ${_kbRp(selisih)}` : `✗ Lebih ${_kbRp(selisih)} dari batas`) : ok ? `✓ Sudah memenuhi (lebih ${_kbRp(selisih)})` : `✗ Kurang ${_kbRp(selisih)} lagi`}</div>
      ${opsi.real ? `<div class="kbj-real ${pagu && jenis === "min" && !okR ? "kurang" : ""}"><div class="kbj-angka"><span>🧾 Sudah dibelanjakan <b>${_kbRp(re)}</b></span><span class="kbj-p">${pr.toFixed(1)}%</span></div>
        <div class="kbj-bar kbj-bar-real"><i style="width:${Math.min(100, lim ? (re / lim) * 100 : 0)}%"></i></div>
        <small>${v ? Math.round((re / v) * 100) : 0}% dari yang dianggarkan · ${jenis === "maks" ? (okR ? `sisa batas ${_kbRp(lim - re)}` : `✗ lebih ${_kbRp(re - lim)} dari batas`) : okR ? "✓ batas minimal sudah terpenuhi" : `perlu dibelanjakan ${_kbRp(lim - re)} lagi`}</small></div>` : ""}
      ${RG.length > 1 ? `<div class="kbj-ruang">${RG.map((r) => `<span><i style="background:${_kbWarna(r)}"></i>${_kbE(r === "Pg" ? "Pengelola & Bersama" : _kbNm(r))}<b>${_kbRp(jmlR(kat, r))}${opsi.real ? ` <small class="kbj-real-k">✓ ${_kbRp(jmlR(kat, r, "real"))}</small>` : ""}</b></span>`).join("")}</div>` : ""}
      ${ket || ""}
      <details class="kbj-rinci"><summary>Lihat uraian (${pilih(kat).length})</summary><ul>${daftar(pilih(kat), opsi.real) || "<li>Belum ada.</li>"}</ul></details></div>`;
  };
  const lain = isi.filter((x) => x.kat === "honorlain" || x.kat === "ekskul");
  const ketHonor = lain.length ? `<details class="kbj-rinci kbj-mm"><summary>Tidak dihitung (rekening lain): <b>${_kbRp(lain.reduce((a, x) => a + x.nilai, 0))}</b></summary><ul>${daftar(lain.map((x) => ({ ...x, uraian: x.uraian + (x.kat === "ekskul" ? " (ekskul)" : "") })))}</ul></details>` : "";
  const mm = isi.filter((x) => x.kat === "multimedia");
  const ketMm = mm.length ? `<details class="kbj-rinci kbj-mm"><summary>Alat multimedia (05.09) di luar batas 20%: <b>${_kbRp(mm.reduce((a, x) => a + x.nilai, 0))}</b></summary><ul>${daftar(mm)}</ul></details>` : "";
  const A = BSP_ATURAN, kd = (L) => L.join(", ");
  return `<div class="card kbj"><div class="kbj-kepala"><h4>Pemeriksaan Juknis ${opsi.judul || "(dari Total Pagu PKBM)"}</h4><span>Sudah dianggarkan <b>${_kbRp(opsi.tot || 0)}</b> dari ${_kbRp(pagu)}${opsi.real ? ` · dibelanjakan <b>${_kbRp(opsi.totReal || 0)}</b>` : ""}</span></div>
    ${opsi.catatan ? `<p class="kbj-cat">${opsi.catatan}</p>` : ""}
    <div class="kbj-grid">${kartu("honor", "Honor", A.honor.maks, "maks", `Kegiatan ${A.honor.kode[0]} s.d. ${A.honor.kode[A.honor.kode.length - 1]} dengan rekening <b>${A.honor.rek}</b>`, ketHonor)}${kartu("buku", "Buku", A.buku.min, "min", `Kegiatan ${kd(A.buku.kode)}`)}${kartu("sarpras", "Pemeliharaan Sarpras", A.sarpras.maks, "maks", `Kegiatan ${kd(A.sarpras.kode)}`, ketMm)}</div></div>`;
}
async function kbUbahEkskul() { toast("Sesuai juknis, honor ekskul (rekening Jasa Tenaga Ahli) tidak masuk batas Honor", "info"); }
// panel untuk Kertas Kerja gabungan (Rancangan BOSP). Realisasi (sudah dibelanjakan) ikut bila datanya sudah dimuat.
function kbJuknisKK(semua, pagu) {
  const R = typeof brlJuknisReal === "function" ? brlJuknisReal(BSP.th) : null;
  const isi = semua.map((b) => ({ ruang: b.ruang, kat: kbKatKK(b), nilai: bspTotalBaris(b), uraian: b.uraian })).filter((x) => x.kat);
  if (R) { const sisa = { ...R.kat }; isi.forEach((x) => { x.real = 0; }); ["honor", "buku", "sarpras"].forEach((k) => { const L = isi.filter((x) => x.kat === k); const per = R.ruang[k] || {}; L.forEach((x) => { const rr = x.ruang === "Bs" ? "Pg" : x.ruang; const tot = L.filter((y) => (y.ruang === "Bs" ? "Pg" : y.ruang) === rr).reduce((a, y) => a + y.nilai, 0); x.real = tot ? ((per[rr] || 0) * x.nilai) / tot : 0; }); }); }
  return kbHtmlJuknis(isi, pagu, { tot: semua.reduce((a, b) => a + bspTotalBaris(b), 0), real: !!R, totReal: R ? R.total : 0,
    catatan: `Dihitung pasti dari kode kegiatan ARKAS (Honor juga wajib rekening ${BSP_ATURAN.honor.rek}), termasuk Honor Pengelola & Kegiatan Bersama.${R ? " 🧾 Sudah dibelanjakan = laporan Realisasi BOSP (jenjang & Bendahara)." : ""}` });
}
// panel untuk Draft RKAS gabungan
function kbJuknisDraft(semua, pagu) {
  const isi = semua.flatMap((x) => (x.otomatis && String(x.id || "").startsWith("__pg") ? _kbPecahPengelola(x) : [{ ruang: x.ruang, kat: kbKatDraft(x), nilai: x.jumlah, uraian: x.uraian }])).filter((x) => x.kat);
  return kbHtmlJuknis(isi, pagu, { judul: "— Termasuk Draft", tot: semua.reduce((a, x) => a + x.jumlah, 0), catatan: `Dihitung dari kode kegiatan & rekening ARKAS yang tercatat di tiap rincian Draft (Honor hanya rekening ${BSP_ATURAN.honor.rek}).` });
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
const _KB_SAT = { pcs: "buah", buah: "buah", bh: "buah", unit: "buah", biji: "buah", pc: "buah", eksemplar: "eks", eks: "eks", exp: "eks" };
const _kbSat = (s) => { const n = _gbNorm(s); return n ? _KB_SAT[n] || n : ""; };
function kbCariMirip(semua) {
  const isi = semua.filter((x) => !x.otomatis && x.jumlah);
  const baku = RK.kbBaku || {};
  // A. kegiatan
  const kegT = new Map();
  isi.forEach((x) => { const t = x.kelNama && kbTemaUraian(x.kelNama); if (!t) return; if (!kegT.has(t.k)) kegT.set(t.k, { k: "keg:" + t.k, nama: t.n, kel: new Map() });
    const G = kegT.get(t.k), kk = x.ruang + "|" + x.kelNama; if (!G.kel.has(kk)) G.kel.set(kk, { ruang: x.ruang, nama: x.kelNama, jumlah: 0, n: 0, ids: [] }); const e = G.kel.get(kk); if (!e.ids.includes(x.kel)) e.ids.push(x.kel); e.jumlah += x.jumlah; e.n++; });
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
    const satSama = new Set(L.map((x) => _kbSat(x.sat)).filter(Boolean)).size <= 1, satBaku = (Object.entries(L.reduce((o, x) => { if (_kbSat(x.sat)) o[x.sat.trim()] = (o[x.sat.trim()] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1])[0] || [""])[0], hh = {}; L.forEach((x) => { const h = Number(x.harga) || 0; hh[h] = (hh[h] || 0) + 1; });
    const hargaBaku = b.harga ?? Number(Object.entries(hh).sort((a, c) => c[1] - a[1] || c[0] - a[0])[0][0]);
    return { k, nama: namaBaku, isi: L, namaBaku, hargaBaku, satSama, satBaku, bedaNama: new Set(L.map((x) => _gbNorm(x.uraian))).size > 1, bedaHarga: new Set(L.map((x) => Number(x.harga) || 0)).size > 1 };
  }).filter((G) => G.bedaNama || G.bedaHarga);
  const abai = (BSP.umum || {}).mirip_abaikan || {};
  return { keg, barang: barang.filter((G) => !abai[G.k]), abai: barang.filter((G) => abai[G.k]) };
}
const _kbPerluKeg = (G, e) => _gbNorm(e.nama) !== _gbNorm(G.namaBaku);
const _kbPerluBrg = (G, x) => _gbNorm(x.uraian) !== _gbNorm(G.namaBaku) || (G.satSama && Number(x.harga) !== Number(G.hargaBaku));
const _kbBakuInput = (k, isi, harga) => `onchange="(RK.kbBaku||={})['${_kbE(k).replace(/'/g, "\\'")}']={...(RK.kbBaku||{})['${_kbE(k).replace(/'/g, "\\'")}'],${harga ? "harga:_bspAngka(this.value)" : "nama:this.value"}};_rkGambarGabungan()"`;
function kbHtmlMirip(semua) {
  const D = kbCariMirip(semua); RK._kbMirip = D; RK._kbSemua = semua;
  const n = D.keg.length + D.barang.length;
  if (!n) return `<div class="kbm kbm-ok">✓ Nama kegiatan (PSB, Honor, Kombel, dll.) dan barang sejenis antarjenjang sudah seragam.${_kbTombolTema()}</div>`;
  const per = {}; D.keg.forEach((G) => G.kel.forEach((e) => { if (_kbPerluKeg(G, e)) per[e.ruang] = (per[e.ruang] || 0) + 1; }));
  D.barang.forEach((G) => G.isi.forEach((x) => { if (_kbPerluBrg(G, x)) per[x.ruang] = (per[x.ruang] || 0) + 1; }));
  const titik = (r) => `<i style="background:${_kbWarna(r)}"></i>${_kbE(_kbNm(r))}`;
  return `<details class="kbm" open><summary><b>🔎 ${n} kelompok sejenis belum seragam antarjenjang</b><span>Samakan nama & harga supaya rapi di ARKAS</span></summary>
    <div class="kbm-kabar">${KB_RUANG.filter((r) => per[r]).map((r) => `<button class="btn btn-sm btn-wa" onclick="kbKabari('${r}')">💬 Kabari ${_kbE(_kbNm(r))} (${per[r]})</button>`).join("")}${_kbTombolTema()}</div>
    ${_kbBolehSamakan() ? `<div class="kbm-samakan"><b>Samakan Otomatis:</b><button class="btn btn-sm btn-accent" onclick="kbSamakan('semua','nama')">Samakan Semua Nama</button><button class="btn btn-sm bsp-hitam" onclick="kbSamakan('semua','harga')">Samakan Semua Nama & Harga</button><small>Langsung mengubah Draft RKAS jenjang yang berbeda (nama baku & harga baku di bawah). Jumlah volume tidak diubah.</small></div>` : ""}
    ${D.keg.length ? `<div class="kbm-sub">Nama Kegiatan</div>${D.keg.map((G, i) => `<div class="kbm-kel"><div class="kbm-h"><b>${_kbE(G.nama)}</b><em>nama kegiatan beda</em>${_kbBolehSamakan() ? `<span class="kbm-aksi"><button class="btn btn-sm btn-outline" onclick="kbSamakan('keg:${i}','nama')">Samakan Nama</button></span>` : ""}</div>
      <div class="kbm-baku"><label>Usulan nama kegiatan baku<input class="input" value="${_kbE(G.namaBaku)}" ${_kbBakuInput(G.k)}></label></div>
      <table class="kbm-t"><thead><tr><th>Jenjang</th><th>Nama Kegiatan Tertulis</th><th>Rincian</th><th>Jumlah</th></tr></thead><tbody>
      ${G.kel.map((e) => `<tr><td>${titik(e.ruang)}</td><td class="${_kbPerluKeg(G, e) ? "beda" : ""}">${_kbE(e.nama)}</td><td>${e.n}</td><td>${_kbRp(e.jumlah)}</td></tr>`).join("")}</tbody></table></div>`).join("")}` : ""}
    ${D.barang.length ? `<div class="kbm-sub">Barang / Jasa Bernama Mirip</div>${D.barang.map((G, i) => `<div class="kbm-kel"><div class="kbm-h"><b>${_kbE(G.namaBaku)}</b>${G.bedaNama ? `<em>nama beda</em>` : ""}${G.bedaHarga ? `<em class="merah">harga beda</em>` : ""}${_kbBolehSamakan() ? `<span class="kbm-aksi">${G.bedaNama ? `<button class="btn btn-sm btn-outline" onclick="kbSamakan('brg:${i}','nama')">Samakan Nama</button>` : ""}${G.satSama ? `<button class="btn btn-sm btn-outline" onclick="kbSamakan('brg:${i}','harga')">Samakan Nama & Harga</button>` : ""}<button class="btn btn-sm btn-ghost" title="Barangnya memang beda spesifikasi/merek — tidak perlu disamakan" onclick="kbAbaikan('${_kbE(G.k).replace(/'/g, "\\'")}',true)">Beda Spesifikasi</button></span>` : ""}</div>
      <div class="kbm-baku"><label>Usulan nama baku<input class="input" value="${_kbE(G.namaBaku)}" ${_kbBakuInput(G.k)}></label>
        ${G.satSama ? `<label>Usulan harga satuan<input class="input" inputmode="numeric" value="${formatRibuan(G.hargaBaku)}" oninput="this.value=formatRibuan(this.value)" ${_kbBakuInput(G.k, 0, 1)}></label>` : `<small>Satuan berbeda antarjenjang (${[...new Set(G.isi.map((x) => x.sat || "kosong"))].map(_kbE).join(" / ")}) — ubah satuannya di Draft jenjang dulu.</small>`}</div>
      <table class="kbm-t"><thead><tr><th>Jenjang</th><th>Uraian Tertulis</th><th>Volume</th><th>Harga Satuan</th><th>Jumlah</th></tr></thead><tbody>
      ${G.isi.map((x) => `<tr><td>${titik(x.ruang)}</td><td class="${_gbNorm(x.uraian) !== _gbNorm(G.namaBaku) ? "beda" : ""}">${_kbE(x.uraian)}<small>${_kbE(x.kelNama || "")}</small></td><td>${_rkTampil(Math.round((Number(x.vol) || 0) * rkKali(x) * 100) / 100)} ${_kbE(x.sat || "")}</td><td class="${G.satSama && Number(x.harga) !== Number(G.hargaBaku) ? "beda" : ""}">${_kbRp(x.harga)}</td><td>${_kbRp(x.jumlah)}</td></tr>`).join("")}</tbody></table></div>`).join("")}` : ""}
    ${D.abai.length ? `<p class="kbm-abai">Ditandai beda spesifikasi (tidak disamakan): ${D.abai.map((G) => `<button class="btn btn-sm btn-ghost" title="Kembalikan ke daftar" onclick="kbAbaikan('${_kbE(G.k).replace(/'/g, "\\'")}',false)">${_kbE(G.namaBaku)} ↺</button>`).join("")}</p>` : ""}
    <p class="gbx-catatan">Nama kegiatan dikelompokkan dari kata kunci (PSB/PPDB, Kombel, Honor, Ujian, dll.); barang dipasangkan bila namanya sama atau sangat mirip. Merah = berbeda dari usulan baku (bisa diubah). Kabari WA menyusun pesan untuk Penerima Kabar RKAS tiap jenjang; Antum sendiri yang menekan kirim.</p></details>`;
}
const _kbTombolTema = () => (_kbBolehSamakan() ? ` <button class="btn btn-sm btn-ghost" onclick="kbAturTema()">⚙️ Kata Kunci</button><button class="btn btn-sm btn-ghost" onclick="kbAturPenerima()">👥 Penerima WA</button>` : "") + ` <button class="btn btn-sm btn-outline" onclick="kbCekKesiapan()">📋 Kesiapan ke Kertas Kerja</button>`;

// Penerima Kabar Draft RKAS per jenjang — ditentukan nama (bawaan sesuai arahan Kepala PKBM, bisa diubah Bendahara)
const KB_PENERIMA_BAWAAN = { A: "Listi Handayani, Indry Hapsari", Pa: "Yusuf Duwi Ramadhan, Nur Adli Zal Farizi", Pi: "Nurul Mizaniah, Melda Nurhamna, Aulya Safitri" };
const kbPenerima = (r) => String(((BSP.umum || {}).penerima_rkas || {})[r] ?? KB_PENERIMA_BAWAAN[r] ?? "").split(",").map((x) => _gbNorm(x)).filter(Boolean);
async function _kbKontak() {
  if (RK._kbKontak) return RK._kbKontak;
  const g = await supaSemua.from("guru").select("id,nama,no_wa,status_aktif");
  const guru = (g.data || []).filter((x) => x.status_aktif !== false), dipakai = {};
  return (RK._kbKontak = Object.fromEntries(KB_RUANG.map((rg) => [rg, kbPenerima(rg).map((n) => {
    const c = guru.filter((x) => _gbNorm(String(x.nama).split(",")[0]).startsWith(n)).sort((a, b) => (normalisasiNomorWa(b.no_wa).valid ? 1 : 0) - (normalisasiNomorWa(a.no_wa).valid ? 1 : 0))[0];
    return c && !dipakai[rg + c.nama] && (dipakai[rg + c.nama] = 1) ? { ...c, peran: "Penerima Kabar RKAS" } : null;
  }).filter(Boolean)])));
}
function kbAturPenerima() {
  openModal(`<h3>Penerima Kabar Draft RKAS</h3><p class="bsp-ket">Tulis nama guru (pisahkan dengan koma). Pesan Kabari WA hanya ditujukan ke nama-nama ini.</p>
    ${KB_RUANG.map((r) => `<label class="bsp-f"><span>${_kbE(_kbNm(r))}</span><input id="kb-pn-${r}" class="input" value="${_kbE(((BSP.umum || {}).penerima_rkas || {})[r] ?? KB_PENERIMA_BAWAAN[r])}"></label>`).join("")}
    <div class="bsp-aksi-bawah"><button class="btn bsp-hitam" onclick="kbSimpanPenerima()">Simpan</button></div>`);
}
async function kbSimpanPenerima() {
  const isi = Object.fromEntries(KB_RUANG.map((r) => [r, qs("kb-pn-" + r).value.trim()]));
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(RK.th), { penerima_rkas: isi }); RK._kbKontak = null; toast("Penerima tersimpan", "ok"); closeModal(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── Samakan otomatis: mengubah Draft RKAS jenjang lain (Bendahara / Kepala PKBM) ──
const _kbBolehSamakan = () => (typeof bspBendahara === "function" && bspBendahara()) || (typeof rkKepalaPkbm === "function" && rkKepalaPkbm());
function _kbKlien(r) {
  RK._kbDb = RK._kbDb || {};
  return (RK._kbDb[r] ||= window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, { global: { headers: { "x-ruang": r } }, auth: { persistSession: false, autoRefreshToken: false, storageKey: "sb-kb-" + r } }));
}
// rencana perubahan: [{ruang, jenis:"kel"|"item", id, dari, ke, hargaDari, hargaKe}]
function _kbRencana(sasaran, mode) {
  const D = RK._kbMirip || { keg: [], barang: [] }, out = [];
  const pakai = (j, i) => sasaran === "semua" || sasaran === j + ":" + i;
  D.keg.forEach((G, i) => { if (pakai("keg", i)) G.kel.forEach((e) => { if (_kbPerluKeg(G, e)) e.ids.forEach((id) => out.push({ ruang: e.ruang, jenis: "kel", id, dari: e.nama, ke: G.namaBaku })); }); });
  D.barang.forEach((G, i) => { if (pakai("brg", i)) G.isi.forEach((x) => {
    const nama = _gbNorm(x.uraian) !== _gbNorm(G.namaBaku), harga = mode === "harga" && G.satSama && Number(x.harga) !== Number(G.hargaBaku);
    const sat = mode === "harga" && G.satBaku && !_kbSat(x.sat) ? G.satBaku : null;
    if (nama || harga || sat) out.push({ ruang: x.ruang, jenis: "item", id: x.id, dari: x.uraian, ke: G.namaBaku, hargaDari: Number(x.harga) || 0, hargaKe: harga ? Number(G.hargaBaku) : null, sat });
  }); });
  if (/^kons:/.test(sasaran)) { const sub = sasaran.slice(5), a = gbHargaArsip(sub); if (a) (RK._kbSemua || []).forEach((x) => { if (!x.otomatis && x.harga && gbJenis(x.uraian).jenis === "konsumsi" && gbJenis(x.uraian).sub === sub && Number(x.harga) !== a.harga) out.push({ ruang: x.ruang, jenis: "item", id: x.id, dari: x.uraian, ke: x.uraian, hargaDari: Number(x.harga), hargaKe: a.harga }); }); }
  return out;
}
async function kbSamakan(sasaran, mode) {
  if (!_kbBolehSamakan()) return;
  const R = _kbRencana(sasaran, mode);
  if (!R.length) { toast("Sudah seragam — tidak ada yang perlu diubah", "ok"); return; }
  const per = {}; R.forEach((x) => { per[x.ruang] = (per[x.ruang] || 0) + 1; });
  const daftar = R.slice(0, 12).map((x) => `• ${_kbNm(x.ruang)}: "${x.dari}" → "${x.ke}"${x.hargaKe != null ? ` (Rp ${x.hargaDari.toLocaleString("id-ID")} → Rp ${x.hargaKe.toLocaleString("id-ID")})` : ""}`).join("\n") + (R.length > 12 ? `\n… dan ${R.length - 12} lagi` : "");
  if (!(await konfirmasiTema(`Ubah ${R.length} isian di Draft RKAS (${Object.entries(per).map(([r, n]) => _kbNm(r) + " " + n).join(", ")})?\n\n${daftar}\n\nVolume tidak diubah. Bila harga berubah, jumlah dan jadwal bulanan ikut menyesuaikan.`, { judul: mode === "harga" ? "Samakan Nama & Harga" : "Samakan Nama", ikon: "🔁", teksYa: "Ya, Samakan" }))) return;
  try {
    for (const r of Object.keys(per)) {
      const data = RK.gab[r] || {}, pot = {}, t = Date.now();
      R.filter((x) => x.ruang === r).forEach((x) => {
        if (x.jenis === "kel") { const k = (data.kel || {})[x.id]; if (k) (pot.kel ||= {})[x.id] = { ...k, nama: x.ke, t }; return; }
        const it = (data.item || {})[x.id]; if (!it) return;
        const baru = { ...it, uraian: x.ke, t }; if (x.sat) baru.sat = x.sat;
        if (x.hargaKe != null && Number(it.harga)) {
          const rasio = x.hargaKe / Number(it.harga); baru.harga = x.hargaKe;
          if (it.manual && it.bulanRp) { const bl = Object.keys(it.bulanRp).filter((m) => Number(it.bulanRp[m])), tot = Math.round(bl.reduce((a, m) => a + Number(it.bulanRp[m]), 0) * rasio); let sisa = tot; baru.bulanRp = { ...it.bulanRp }; bl.forEach((m, i) => { const v = i === bl.length - 1 ? sisa : Math.round(Number(it.bulanRp[m]) * rasio); baru.bulanRp[m] = v; sisa -= v; }); }
        }
        (pot.item ||= {})[x.id] = baru;
      });
      const res = await _kbKlien(r).rpc("kv_gabung", { p_kunci: _rkKunci(RK.th), p_isi: pot });
      if (res.error) throw res.error;
    }
    if (typeof _rgLog === "function") _rgLog("rkas-samakan", { jumlah: R.length, mode });
    toast(`✓ ${R.length} isian sudah disamakan`, "ok");
    await rkBukaGabungan(RK.th);
  } catch (e) { toast("Gagal menyamakan: " + e.message, "err"); }
}

async function kbAbaikan(k, ya) {
  try { BSP.umum = await _bspGabungUmum(_bspKunciUmum(RK.th), { mirip_abaikan: { ...((BSP.umum || {}).mirip_abaikan || {}), [k]: ya ? { oleh: STATE.guruNama || "", t: Date.now() } : null } }); _rkGambarGabungan(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}
// tombol menyamakan harga konsumsi ke patokan Arsip ARKAS (melengkapi peringatan konsumsi bawaan)
function kbKonsumsiTombol(cek) {
  if (!_kbBolehSamakan() || !cek || !cek.konsumsi) return "";
  const t = cek.konsumsi.filter((x) => x.acuan);
  return t.length ? `<div class="kbm-samakan kbm-kons"><b>Samakan Konsumsi:</b>${t.map((x) => `<button class="btn btn-sm btn-outline" onclick="kbSamakan('kons:${x.sub}','harga')">${_kbE(_GB_LABEL[x.sub] || x.sub)} → Rp ${x.acuan.harga.toLocaleString("id-ID")}</button>`).join("")}</div>` : "";
}

// ── UJI COBA: Draft RKAS ketiga jenjang → Kertas Kerja Gabungan (hanya tampilan, tidak disimpan) ──
// Baris digabung persis seperti Kertas Kerja gabungan (bspGabungBaris): kode kegiatan + rekening + uraian + satuan + harga sama → satu baris,
// volume dijumlahkan; bulan tetap dari jadwal tiap jenjang, jadi Tahap 1 (Jan–Jun) / Tahap 2 (Jul–Des) otomatis.
function kbUjiKK() {
  const B = RK._kbSiap || [], tanpaBulan = [], rows = [];
  B.forEach((x) => {
    const bl = Object.entries(x.perBulan || {}).filter(([, v]) => Number(v));
    const h = Number(x.harga) || 0;
    if (!bl.length) { tanpaBulan.push(x); bl.push(["13", x.jumlah]); } // 13 = belum dijadwalkan (tetap ikut digabung)
    rows.push({ id: x.id, ruang: x.ruang, kode: x.kode || "~", kegiatan: x.kegiatan || "Belum ada kode kegiatan", rek: x.rek || "–", kodeRek: x.kodeRek || "", jenis: _bspJenisRek(x.rek || ""), uraian: x.uraian.trim(), harga: h || 1,
      bulan: Object.fromEntries(bl.map(([m, v]) => [m, { jml: h ? Math.round((Number(v) / h) * 100) / 100 : Number(v), sat: h ? x.sat || "" : "Rupiah" }])) });
  });
  const G = bspGabungBaris(rows), tot = G.reduce((a, g) => a + g.total, 0), T1 = (g) => [1, 2, 3, 4, 5, 6].reduce((s, m) => s + (g.perBulan[m] || 0), 0), BL = (g) => g.perBulan[13] || 0;
  const t1 = G.reduce((a, g) => a + T1(g), 0), tb = G.reduce((a, g) => a + BL(g), 0), t2 = tot - t1 - tb;
  const gabung = G.filter((g) => Object.keys(g.ruang).length > 1).length;
  const perKeg = new Map(); G.forEach((g) => { if (!perKeg.has(g.kode)) perKeg.set(g.kode, []); perKeg.get(g.kode).push(g); });
  const ch = (g) => Object.keys(g.ruang).map((r) => `<i class="kbu-r" style="background:${_kbWarna(r)}" title="${_kbE(_kbNm(r))}: ${_kbRp(g.ruangRp[r])}">${_kbE(r)}</i>`).join("");
  openModal(`<div class="kbs kbu"><h3>Uji Coba Kertas Kerja Gabungan ${RK.th}</h3>
    <p class="bsp-ket"><b>Belum disimpan.</b> Beginilah Draft ketiga jenjang bila disalin ke Kertas Kerja: baris dengan kode, rekening, nama, satuan, dan harga yang sama digabung jadi satu baris ARKAS dan volumenya dijumlahkan. Bulan diambil dari jadwal tiap jenjang.</p>
    <div class="kbs-ringkas"><div class="kbs-kartu" style="--w:#0f766e"><b>${G.length}</b><span>Baris ARKAS</span><small>dari ${rows.length} rincian Draft · ${gabung} baris gabungan antarjenjang</small></div>
      <div class="kbs-kartu" style="--w:#1d4ed8"><b>${_kbRp(t1)}</b><span>Tahap 1 (Jan–Jun)</span><small>${t1 + t2 ? Math.round((t1 / (t1 + t2)) * 100) : 0}% dari yang sudah dijadwalkan</small></div>
      <div class="kbs-kartu" style="--w:#be185d"><b>${_kbRp(t2)}</b><span>Tahap 2 (Jul–Des)</span><small>Total semua ${_kbRp(tot)}</small></div>
      <div class="kbs-kartu" style="--w:#dc2626"><b>${_kbRp(tb)}</b><span>Belum Dijadwalkan</span><small>${tanpaBulan.length} rincian Draft belum diisi bulannya — belum masuk Tahap 1/2</small></div></div>
    ${tanpaBulan.length ? `<details class="kbj-rinci"><summary>Rincian yang belum dijadwalkan bulannya — diisi tiap jenjang di Draft RKAS, tab Jadwal Bulanan (${KB_RUANG.map((r) => _kbNm(r) + " " + tanpaBulan.filter((x) => x.ruang === r).length).join(", ")})</summary><ul>${tanpaBulan.map((x) => `<li><span>${_kbE(_kbNm(x.ruang))} · ${_kbE(x.uraian)}</span><b>${_kbRp(x.jumlah)}</b></li>`).join("")}</ul></details>` : ""}
    <div class="table-wrap kbs-wrap"><table class="kbm-t kbs-t kbu-t"><thead><tr><th>Rekening / Uraian</th><th>Jenjang</th><th>Volume</th><th>Harga</th><th>Tahap 1</th><th>Tahap 2</th><th>Belum Dijadwalkan</th><th>Jumlah</th></tr></thead>
      ${[...perKeg.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([kode, L]) => `<tbody><tr class="kbu-keg"><th colspan="8">${kode === "~" ? "Belum ada kode kegiatan" : `${_kbE(kode)} — ${_kbE(L[0].kegiatan)}`}<span>${_kbRp(L.reduce((a, g) => a + g.total, 0))}</span></th></tr>
        ${L.map((g) => { const a = T1(g), c = BL(g); return `<tr class="${Object.keys(g.ruang).length > 1 ? "kbu-gab" : ""}"><td>${_kbE(g.uraian)}<small>${_kbE(g.rek)}${g.kodeRek ? " · " + _kbE(g.kodeRek) : " · belum ada kode rekening"}</small></td><td>${ch(g)}</td><td>${g.tagihan ? (Object.keys(g.perBulan).filter((m) => m != 13).length ? Object.keys(g.perBulan).filter((m) => m != 13).length + " Bulan" : "") + (c ? " (sebagian belum dijadwalkan)" : "") : _rkTampil(Math.round(g.jml * 100) / 100) + " " + _kbE(g.sat)}</td><td>${g.tagihan ? "–" : _kbRp(g.harga)}</td><td>${a ? _kbRp(a) : "–"}</td><td>${g.total - a - c ? _kbRp(g.total - a - c) : "–"}</td><td>${c ? _kbRp(c) : "–"}</td><td><b>${_kbRp(g.total)}</b></td></tr>`; }).join("")}</tbody>`).join("")}</table></div>
    <p class="gbx-catatan">Baris berlatar hijau = gabungan lebih dari satu jenjang. Arahkan kursor ke tanda jenjang untuk melihat bagian rupiahnya. Bila nama atau harga belum seragam, baris tidak tergabung — samakan dulu di panel Uraian Sejenis.</p></div>`, { lebar: true });
}

// ── Kesiapan ke Kertas Kerja: tiap butir Draft → Kode Kegiatan + Rekening + Kode Rekening (kamus Isi Cepat & daftar rekening Juknis) ──
async function kbCekKesiapan() {
  try { if (typeof bspMuatRekening === "function") await bspMuatRekening(); } catch (e) {}
  const semua = ["A", "Pa", "Pi"].flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis && x.jumlah);
  const baris = semua.map((x) => {
    const t = kbTebakDraft(x), rek = t ? BSP_REK.find((z) => z.nama === t.rek) : null;
    let st = !t ? "keg" : !rek || !rek.kode ? "rek" : rek.asal === "arsip" || t.konteks ? "arsip" : "ok";
    const o = { ...x, kode: t ? t.kode : "", kegiatan: t ? t.kegiatan : "", rek: t ? t.rek : "", kodeRek: rek && rek.kode ? rek.kode : "", st };
    if (st === "keg" || st === "rek") { const a = kbCariArsip(x.uraian); if (a && (st === "keg" || a.kode === o.kode)) { const rr = BSP_REK.find((z) => z.kode === a.kodeRek); Object.assign(o, { kode: a.kode, kegiatan: _bspNamaKeg(a.kode), rek: rr ? rr.nama : o.rek || "Rekening di Arsip ARKAS 2026", kodeRek: a.kodeRek, st: "arsip", dariArsip: a.uraianArsip }); } }
    return o;
  });
  RK._kbSiap = baris;
  const n = (s) => baris.filter((x) => x.st === s).length, jml = (s) => baris.filter((x) => x.st === s).reduce((a, x) => a + x.jumlah, 0);
  const LBL = { ok: ["Siap", "#16a34a", "Kode kegiatan & kode rekening resmi sudah ada"], arsip: ["Saran dari Arsip 2026", "#ca8a04", "Kode diambil/disarankan dari cetakan ARKAS PKBM 2026 — pastikan saat input di ARKAS"], rek: ["Rekening Belum Ada Kode", "#dc2626", "Rekening sudah ketemu tetapi kodenya belum ada — tanyakan ke Dinas"], keg: ["Kegiatan Belum Dikenali", "#7c3aed", "Nama uraian belum dikenali kamus — perlu dipilih manual saat di Kertas Kerja"] };
  RK._kbSiapFilter = RK._kbSiapFilter || "";
  const tabel = () => { const F = RK._kbSiapFilter, L = baris.filter((x) => !F || x.st === F);
    return `<div class="table-wrap kbs-wrap"><table class="kbm-t kbs-t"><thead><tr><th>Jenjang</th><th>Uraian (Kegiatan Draft)</th><th>Jumlah</th><th>Kode Kegiatan</th><th>Rekening Belanja</th><th>Kode Rekening</th></tr></thead><tbody>
      ${L.map((x) => `<tr><td><i style="background:${_kbWarna(x.ruang)}"></i>${_kbE(_kbNm(x.ruang))}</td><td>${_kbE(x.uraian)}<small>${_kbE(x.kelNama || "")}</small></td><td>${_kbRp(x.jumlah)}</td><td>${x.kode ? `<b>${_kbE(x.kode)}</b><small>${_kbE(x.kegiatan)}</small>` : `<span class="kbs-no">belum dikenali</span>`}</td><td>${_kbE(x.rek) || "–"}${x.dariArsip ? `<small>mirip Arsip 2026: ${_kbE(String(x.dariArsip).slice(0, 50))}</small>` : ""}</td><td>${x.kodeRek ? `<code class="kbs-${x.st}">${_kbE(x.kodeRek)}</code>` : x.rek ? `<span class="kbs-no">Belum Ada Kode</span>` : "–"}</td></tr>`).join("") || `<tr><td colspan="6">Tidak ada.</td></tr>`}</tbody></table></div>`; };
  RK._kbSiapTabel = tabel;
  openModal(`<div class="kbs"><h3>Kesiapan Draft RKAS → Kertas Kerja ${RK.th}</h3>
    <p class="bsp-ket">Setiap uraian Draft ketiga jenjang dicocokkan ke <b>Kode Kegiatan ARKAS</b> dan <b>Rekening Belanja</b> memakai kamus yang sama dengan Isi Cepat Kertas Kerja, lalu kode rekeningnya diambil dari daftar Rekening (Juknis/ARKAS). Belum ada data yang dipindahkan.</p>
    <div class="kbs-ringkas">${Object.entries(LBL).map(([k, [nm, w, ket]]) => `<button class="kbs-kartu ${RK._kbSiapFilter === k ? "aktif" : ""}" style="--w:${w}" title="${_kbE(ket)}" onclick="RK._kbSiapFilter=RK._kbSiapFilter==='${k}'?'':'${k}';document.querySelectorAll('.kbs-kartu').forEach(b=>b.classList.toggle('aktif',b===this&&RK._kbSiapFilter));qs('kbs-isi').innerHTML=RK._kbSiapTabel()"><b>${n(k)}</b><span>${nm}</span><small>${_kbRp(jml(k))}</small></button>`).join("")}</div>
    <div class="kbs-tombol"><button class="btn btn-sm btn-accent" onclick="kbSalinDinas()">Salin Daftar Pertanyaan untuk Dinas</button> <button class="btn btn-sm bsp-hitam" onclick="kbUjiKK()">🧪 Uji Coba Kertas Kerja Gabungan</button></div>
    <div id="kbs-isi">${tabel()}</div>
    <p class="gbx-catatan">Merah = rekening belum punya kode resmi (tanyakan ke Dinas, lalu isi di Data Rekening ARKAS). Kuning = kode dari cetakan ARKAS 2026, sebaiknya dipastikan. Ungu = nama uraian belum dikenali, nanti dipilih manual di Kertas Kerja.</p></div>`, { lebar: true });
}
function kbSalinDinas() {
  const B = RK._kbSiap || [], kel = {};
  B.filter((x) => x.st === "rek" || x.st === "arsip").forEach((x) => { const k = x.rek + "|" + x.st; (kel[k] ||= { rek: x.rek, st: x.st, kode: x.kodeRek, kegiatan: new Set(), uraian: new Set() }); kel[k].kegiatan.add(x.kode); kel[k].uraian.add(x.uraian); });
  const blm = [...new Set(B.filter((x) => x.st === "keg").map((x) => x.uraian))];
  const L = Object.values(kel), t = [`Pertanyaan Kode Rekening ARKAS - PKBM Al-Umm Barabai ${RK.th}`, ""];
  const rek = L.filter((x) => x.st === "rek"), ars = L.filter((x) => x.st === "arsip");
  if (rek.length) { t.push("A. Rekening yang belum kami ketahui kodenya:"); rek.forEach((x, i) => t.push(`${i + 1}. ${x.rek} (kegiatan ${[...x.kegiatan].join(", ")}) - untuk: ${[...x.uraian].slice(0, 6).join(", ")}`)); t.push(""); }
  if (ars.length) { t.push("B. Mohon konfirmasi kode rekening berikut (kami ambil dari ARKAS 2026):"); ars.forEach((x, i) => t.push(`${i + 1}. ${x.rek} = ${x.kode} - untuk: ${[...x.uraian].slice(0, 6).join(", ")}`)); t.push(""); }
  if (blm.length) { t.push("C. Belanja berikut masuk kegiatan dan rekening apa?"); blm.forEach((u, i) => t.push(`${i + 1}. ${u}`)); }
  const teks = t.join("\n");
  (navigator.clipboard ? navigator.clipboard.writeText(teks) : Promise.reject()).then(() => toast("Daftar pertanyaan disalin — tinggal tempel di WA/catatan", "ok")).catch(() => { openModal(`<h3>Daftar Pertanyaan untuk Dinas</h3><pre class="rkr-wa-teks">${_kbE(teks)}</pre>`); });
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
.kbj-kode{font-size:11px;color:#475569;background:#f1f5f9;border-radius:8px;padding:4px 8px;margin:0 0 8px;line-height:1.45}.kbj-kode b{color:#0f172a}
.kbj-real{margin-top:10px;padding:8px 10px;border-radius:12px;background:linear-gradient(135deg,rgba(37,99,235,.09),rgba(37,99,235,.03));border:1px solid rgba(37,99,235,.18)}.kbj-real small{display:block;font-size:11.5px;color:#1e40af;margin-top:4px}.kbj-real .kbj-angka{margin-top:0}.kbj-real.kurang small{color:#b45309}
.kbj-bar-real i{background:#2563eb!important}.kbj-real-k{color:#2563eb;font-weight:600;margin-left:4px;font-size:11px}
.kbj-angka{display:flex;justify-content:space-between;margin-top:6px;font-size:12.5px}.kbj-p{font-weight:900;font-size:16px}
.kbj-status{font-size:12.5px;font-weight:700;margin-top:2px}.kbj-kartu.ok .kbj-status{color:#15803d}.kbj-kartu.gagal .kbj-status{color:#b91c1c}
.kbj-ruang{display:grid;gap:2px;margin-top:8px;font-size:12px}.kbj-ruang span{display:flex;align-items:center;gap:6px}.kbj-ruang b{margin-left:auto}
.kbj-togel{display:flex;align-items:center;gap:6px;font-size:12px;margin-top:8px;cursor:pointer}.kbj-togel small{color:#64748b}
.kbj-rinci{margin-top:6px;font-size:12px}.kbj-rinci summary{cursor:pointer;color:#475569}.kbj-rinci ul{margin:6px 0 0;padding:0;list-style:none;max-height:180px;overflow:auto}.kbj-rinci li{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #e2e8f0}
.kbm{margin:12px 0;border:1.5px solid #c4b5fd;background:#f5f3ff;border-radius:14px;padding:10px 14px;font-size:13px}.kbm.kbm-ok{border-color:#86efac;background:#f0fdf4;color:#166534}
.kbm summary{cursor:pointer;display:flex;gap:10px;flex-wrap:wrap;align-items:baseline}.kbm summary span{font-size:12px;color:#6b7280}
.kbm-kabar{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.kbm-sub{font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:#5b21b6;margin:10px 0 2px}.kbm-t td small{display:block;color:#94a3b8;font-size:11px;font-weight:400}
.kbm-samakan{display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#fff;border:1px dashed #c4b5fd;border-radius:10px;padding:8px 10px;margin-bottom:6px}.kbm-samakan small{flex-basis:100%;color:#6b7280}.kbm-aksi{margin-left:auto;display:flex;gap:4px;flex-wrap:wrap}.kbm-h{flex-wrap:wrap}
.kbj-mm{margin-top:8px;color:#475569}
.kbs-ringkas{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:10px 0}.kbs-kartu{border:1.5px solid color-mix(in srgb,var(--w) 40%,#fff);background:color-mix(in srgb,var(--w) 7%,#fff);border-radius:12px;padding:8px 10px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:1px}.kbs-kartu.aktif{outline:2.5px solid var(--w)}.kbs-kartu b{font-size:20px;color:var(--w)}.kbs-kartu span{font-weight:800;font-size:12px}.kbs-kartu small{color:#64748b}
.kbs-tombol{margin-bottom:8px}.kbs-wrap{max-height:55vh;overflow:auto}.kbs-t td small{display:block;color:#94a3b8;font-size:11px}.kbs-no{color:#dc2626;font-weight:700;font-size:12px}.kbs-t code{font-size:11.5px;padding:1px 5px;border-radius:5px;background:#dcfce7}.kbs-t code.kbs-arsip{background:#fef9c3}
.kbm-abai{font-size:12px;color:#64748b;margin:8px 0 0}.kbm-kons{margin:8px 0 12px}
.kbu-r{display:inline-block;font-style:normal;color:#fff;font-size:10px;font-weight:800;border-radius:6px;padding:1px 5px;margin-right:2px}
.kbu-keg th{background:#f1f5f9;text-align:left;font-size:12px;padding:6px 8px}.kbu-keg th span{float:right}.kbu-gab td{background:#f0fdf4}.kbu-t td small{display:block;color:#94a3b8;font-size:11px}
.kbm-kel{background:#fff;border-radius:12px;padding:10px;margin-top:8px;border:1px solid #e9e5ff}.kbm-h{display:flex;gap:8px;align-items:center}.kbm-h em{font-style:normal;font-size:11px;font-weight:800;background:#ede9fe;color:#5b21b6;border-radius:99px;padding:1px 8px}.kbm-h em.merah{background:#fee2e2;color:#b91c1c}
.kbm-baku{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.kbm-baku label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;font-weight:700;flex:1;min-width:200px}.kbm-baku small{align-self:end;color:#b45309}
.kbm-t{width:100%;border-collapse:collapse;font-size:12.5px}.kbm-t th,.kbm-t td{padding:5px 8px;border-bottom:1px solid #f1f5f9;text-align:left}.kbm-t th{font-size:11px;color:#64748b}.kbm-t td.beda{color:#b91c1c;font-weight:700;background:#fef2f2}.kbm-t td:first-child{white-space:nowrap}.kbm-t i{margin-right:6px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

// ───────────── 4. ISIAN CERDAS KEGIATAN BERSAMA ─────────────
// rekening otomatis dari nama uraian (kamus Isi Cepat yang sama dengan Kertas Kerja)
function _kbAutoRek(inp) {
  const tr = inp.closest("tr"), sel = tr && tr.querySelector(".k"); if (!sel || sel.value || typeof bspTebak !== "function") return;
  const t = bspTebak(inp.value); if (!t) return;
  if ([...sel.options].some((o) => o.value === t.rek || o.textContent === t.rek)) { sel.value = t.rek; sel.classList.add("kb-oto"); }
  const s = tr.querySelector(".s"); if (s && !s.value && t.satuan) s.value = t.satuan;
  if (qs("kb-kode") && !qs("kb-kode").value && t.kode) qs("kb-kode").value = t.kode;
}
// Pola cepat: perkiraan per orang per hari → dirinci ke komponen perjalanan dinas (angka contoh bisa diubah)
function kbPolaDinas() {
  openModal(`<h3>⚡ Pola Perjalanan Dinas / Pelatihan</h3>
    <p class="bsp-ket">Isi perkiraan biaya per orang per hari. Total = orang × hari × patokan. Rincian komponen bisa diubah lagi nanti (menyesuaikan laporan).</p>
    <div class="bsp-baris2"><label class="bsp-f"><span>Jumlah Orang</span><input id="kp-o" class="input" inputmode="numeric" value="1"></label><label class="bsp-f"><span>Jumlah Hari</span><input id="kp-h" class="input" inputmode="numeric" value="3"></label></div>
    <label class="bsp-f"><span>Patokan per Orang per Hari (Rp)</span><input id="kp-p" class="input" inputmode="numeric" value="1.000.000" oninput="this.value=formatRibuan(this.value)"></label>
    <label class="bsp-f"><span>Bentuk Rincian</span><select id="kp-b" class="input"><option value="rinci">Dirinci: Uang Harian, Penginapan, Transport, Kontribusi</option><option value="satu">Satu baris perkiraan (dirinci nanti)</option></select></label>
    <div class="bsp-baris2"><label class="bsp-f"><span>Uang Harian / Hari</span><input id="kp-uh" class="input" value="130.000" oninput="this.value=formatRibuan(this.value)"></label><label class="bsp-f"><span>Penginapan / Malam</span><input id="kp-ht" class="input" value="550.000" oninput="this.value=formatRibuan(this.value)"></label></div>
    <label class="bsp-f"><span>Transport PP / Orang</span><input id="kp-tr" class="input" value="400.000" oninput="this.value=formatRibuan(this.value)"></label>
    <small class="bsp-ket">Angka komponen hanya contoh — sesuaikan dengan SSH/SBU Kabupaten HST. Sisanya otomatis menjadi Kontribusi Pelatihan agar total tetap pas.</small>
    <div class="bsp-aksi-bawah"><button class="btn bsp-hitam" onclick="kbPakaiPola()">Pakai Pola</button></div>`);
  RK._kbPolaKembali = JSON.parse(JSON.stringify(_kbBaca()));
}
function kbPakaiPola() {
  const n = (id) => _bspAngka(qs(id).value), o = Math.max(1, n("kp-o")), h = Math.max(1, n("kp-h")), p = n("kp-p"), T = o * h * p;
  const E = RK._kbPolaKembali || BSP.kbEdit; let R;
  if (qs("kp-b").value === "satu") R = [{ uraian: `Paket Peningkatan Kompetensi (${o} orang × ${h} hari, perkiraan)`, rek: "Belanja Perjalanan Dinas", sat: "OH", vol: o * h, harga: p }];
  else {
    const uh = n("kp-uh"), ht = n("kp-ht"), tr = n("kp-tr"), mlm = Math.max(0, h - 1);
    R = [{ uraian: "Uang Harian Perjalanan Dinas", rek: "Belanja Perjalanan Dinas", sat: "OH", vol: o * h, harga: uh },
      { uraian: "Biaya Penginapan / Hotel", rek: "Belanja Perjalanan Dinas", sat: "Orang/Malam", vol: o * mlm, harga: ht },
      { uraian: "Biaya Transportasi PP", rek: "Belanja Perjalanan Dinas", sat: "Orang", vol: o, harga: tr }].filter((x) => x.vol && x.harga);
    const sisa = T - R.reduce((a, x) => a + x.vol * x.harga, 0);
    if (sisa > 0) R.push({ uraian: "Kontribusi Pelatihan / Bimtek", rek: "Belanja Kursus Singkat / Pelatihan", sat: "Orang", vol: o, harga: Math.round(sisa / o) });
    else if (sisa < 0) toast(`Komponen melebihi patokan Rp ${Math.abs(sisa).toLocaleString("id-ID")} — periksa angkanya`, "warn");
  }
  const baru = { ...E, rincian: R, kode: E.kode || "04.06.05", nama: E.nama || "Peningkatan Kompetensi Tutor" };
  closeModal(); kbKelola(); // buka ulang jendela Kegiatan Bersama, lalu isi dengan hasil pola
  BSP.kbEdit = baru;
  qs("kb-nama").value = baru.nama; qs("kb-kode").value = baru.kode; qs("kb-bagi").value = baru.bagi || "rata";
  document.querySelectorAll(".kb-r").forEach((e) => e.remove());
  _kbGambarBulan(); _kbGambarRinci();
}

// ───────────── 5. PEMBAGIAN TAHAP 1 / TAHAP 2 PER JENJANG (Draft RKAS) ─────────────
// Target tiap jenjang = Dana Anggaran Draft (atau pagu Bendahara) × bagian Tahap 1 (bawaan 50%).
const KB_BULAN_ACARA = [
  [/psb|ppdb|spmb|mpls|penerimaan (peserta|siswa|santri)|masa pengenalan/, [7]],
  [/\btka\b|asat|anbk|asesmen akhir|ujian akhir|asesmen nasional/, [3]],
  [/\bpas\b|ujian semester|penilaian akhir semester|semester ganjil/, [12]],
  [/\bpat\b|kenaikan kelas|semester genap/, [6]],
  [/kombel|kelompok belajar|\bkkg\b|mgmp/, [2, 8]],
];
const _kbBulanan = (u) => /\b(honor|honorarium|insentif|upah|gaji)\b/.test(u) && !/panitia|narasumber|pengawas|proktor|ketua|penanggung|teknisi|juri/.test(u);
const _kbHabisPakai = (u) => /\b(atk|alat tulis|kertas|tinta|toner|spidol|pulpen|pensil|map|kebersihan|sapu|pel|sabun|pembersih|tisu|obat|p3k|fotokopi|penggandaan|bahan)\b/.test(u);
function kbStatusTahap(r, semua, pagu) {
  const d = (RK.gab || {})[r] || {}, dana = Number(d.dana) || Number((pagu || {})[r]) || 0, p1 = (Number(d.tahap1) || 50) / 100;
  const it = semua.filter((x) => x.ruang === r), t1 = it.reduce((a, x) => a + [1, 2, 3, 4, 5, 6].reduce((s, m) => s + (Number((x.perBulan || {})[m]) || 0), 0), 0);
  const terj = it.reduce((a, x) => a + Object.values(x.perBulan || {}).reduce((s, v) => s + (Number(v) || 0), 0), 0);
  const belum = it.filter((x) => !x.otomatis && x.jumlah && !Object.keys(x.perBulan || {}).length);
  return { r, dana, p1, jatah1: Math.round(dana * p1), jatah2: dana - Math.round(dana * p1), t1, t2: terj - t1, belum, belumRp: belum.reduce((a, x) => a + x.jumlah, 0) };
}
function kbHtmlTahap(semua, pagu) {
  RK._kbTahapSemua = semua; RK._kbPagu = pagu;
  const S = KB_RUANG.map((r) => kbStatusTahap(r, semua, pagu)), bisa = _kbBolehSamakan(), tol = (v) => Math.max(50000, v * 0.01);
  const kartu = (s) => {
    const lebih1 = s.t1 - s.jatah1, lebih2 = s.t2 - s.jatah2, pesan = [];
    if (s.belum.length) pesan.push(`<span class="kt-no">${s.belum.length} rincian (${_kbRp(s.belumRp)}) belum ada bulannya</span>`);
    if (s.dana && lebih1 > tol(s.jatah1)) pesan.push(`<span class="kt-no">Tahap 1 lebih ${_kbRp(lebih1)} dari jatah — pindahkan sebagian ke Tahap 2</span>`);
    else if (s.dana && !s.belum.length && -lebih1 > tol(s.jatah1)) pesan.push(`<span class="kt-info">Tahap 1 masih sisa ${_kbRp(-lebih1)}</span>`);
    if (s.dana && lebih2 > tol(s.jatah2)) pesan.push(`<span class="kt-no">Tahap 2 lebih ${_kbRp(lebih2)} dari jatah</span>`);
    if (!pesan.length) pesan.push(`<span class="kt-ok">✓ Tahap 1 & 2 seimbang dengan dana</span>`);
    const w = (v, j) => (j ? Math.min(100, (v / j) * 100) : 0);
    return `<div class="kt-kartu"><div class="kt-h"><i style="background:${_kbWarna(s.r)}"></i><b>${_kbE(_kbNm(s.r))}</b><small>dana ${_kbRp(s.dana)} · Tahap 1 ${Math.round(s.p1 * 100)}%</small></div>
      <div class="kt-bar"><span>Tahap 1</span><div><i style="width:${w(s.t1, s.jatah1)}%" class="${s.t1 > s.jatah1 + tol(s.jatah1) ? "lebih" : ""}"></i></div><b>${_kbRp(s.t1)}</b><small>/ ${_kbRp(s.jatah1)}</small></div>
      <div class="kt-bar"><span>Tahap 2</span><div><i style="width:${w(s.t2, s.jatah2)}%" class="${s.t2 > s.jatah2 + tol(s.jatah2) ? "lebih" : ""}"></i></div><b>${_kbRp(s.t2)}</b><small>/ ${_kbRp(s.jatah2)}</small></div>
      <div class="kt-pesan">${pesan.join("")}</div>
      ${bisa && s.belum.length ? `<button class="btn btn-sm btn-accent" onclick="kbAturTahap('${s.r}')">⚡ Atur Bulan Otomatis</button>` : ""}</div>`;
  };
  return `<div class="card kt"><div class="kbj-kepala"><h4>Pembagian Tahap 1 / Tahap 2 per Jenjang</h4><span>Jatah = Dana Anggaran Draft × bagian Tahap 1</span></div><div class="kt-grid">${S.map(kartu).join("")}</div></div>`;
}
// usulan bulan untuk rincian yang belum dijadwalkan
function _kbUsulTahap(s) {
  let t1 = s.t1, t2 = s.t2; const out = [], sisa = [];
  s.belum.forEach((x) => {
    const u = _gbNorm(x.uraian + " " + (x.kelNama || "")), j = gbJenis(x.uraian);
    const acara = KB_BULAN_ACARA.find(([p]) => p.test(u));
    let bl = null, alasan = "";
    if (j.jenis === "tagihan") { bl = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; alasan = "tagihan bulanan"; }
    else if (acara) { bl = acara[1]; alasan = "bulan kegiatan"; }
    else if (_kbBulanan(u) || /upah tutor|honorarium guru|jasa tenaga/i.test((kbTebakDraft(x) || {}).rek || "")) { bl = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; alasan = "dibayar tiap bulan"; }
    else if (_kbHabisPakai(u)) { bl = [3, 8]; alasan = "habis pakai: separuh tiap tahap"; }
    if (bl) { const v1 = x.jumlah * bl.filter((m) => m <= 6).length / bl.length; t1 += v1; t2 += x.jumlah - v1; out.push({ x, bl, alasan }); }
    else sisa.push(x);
  });
  sisa.sort((a, b) => b.jumlah - a.jumlah).forEach((x) => { // barang sekali beli: masuk tahap yang jatahnya masih paling longgar
    const ke1 = s.jatah1 - t1 >= s.jatah2 - t2;
    if (ke1) t1 += x.jumlah; else t2 += x.jumlah;
    out.push({ x, bl: [ke1 ? 4 : 9], alasan: "sekali beli: ke tahap yang jatahnya lebih longgar" });
  });
  return out;
}
const _KB_OPSI_BL = [["1,2,3,4,5,6,7,8,9,10,11,12", "Tiap bulan (12)"], ["3,8", "Separuh: Mar & Agu"], ...RK_BLN_PANJANG.map((n, i) => [String(i + 1), n])];
function kbAturTahap(r) {
  const s = kbStatusTahap(r, RK._kbTahapSemua || [], RK._kbPagu);
  RK._kbUsul = { r, s, L: _kbUsulTahap(s) };
  openModal(`<div class="kbs"><h3>⚡ Atur Bulan Otomatis — ${_kbE(_kbNm(r))}</h3>
    <p class="bsp-ket">Usulan bulan untuk <b>${s.belum.length} rincian</b> yang belum dijadwalkan: tagihan & honor rutin tiap bulan, kegiatan di bulannya (PSB/MPLS Juli, TKA Maret, Kombel Feb & Agu), barang habis pakai separuh tiap tahap supaya jenjang tetap menerima barang di kedua tahap, dan barang sekali beli diisi ke tahap yang jatahnya masih longgar. Bulan bisa diubah sebelum diterapkan.</p>
    <div id="kt-ringkas"></div>
    <div class="table-wrap kbs-wrap"><table class="kbm-t kbs-t"><thead><tr><th>Uraian</th><th>Jumlah</th><th>Bulan</th><th>Alasan</th></tr></thead><tbody>
      ${RK._kbUsul.L.map((o, i) => `<tr><td>${_kbE(o.x.uraian)}<small>${_kbE(o.x.kelNama || "")}</small></td><td>${_kbRp(o.x.jumlah)}</td><td><select class="input" onchange="RK._kbUsul.L[${i}].bl=this.value.split(',').map(Number);RK._kbUsul.L[${i}].alasan='diubah';_kbRingkasTahap()">${(_KB_OPSI_BL.some(([v]) => v === o.bl.join(",")) ? _KB_OPSI_BL : [[o.bl.join(","), o.bl.map((m) => RK_BLN[m - 1]).join(" & ")], ..._KB_OPSI_BL]).map(([v, n]) => `<option value="${v}" ${v === o.bl.join(",") ? "selected" : ""}>${n}</option>`).join("")}</select></td><td><small>${_kbE(o.alasan)}</small></td></tr>`).join("")}</tbody></table></div>
    <div class="bsp-aksi-bawah"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn bsp-hitam" onclick="kbTerapkanTahap()">Terapkan ke Draft ${_kbE(_kbNm(r))}</button></div></div>`, { lebar: true });
  _kbRingkasTahap();
}
function _kbRingkasTahap() {
  const { s, L } = RK._kbUsul; let t1 = s.t1, t2 = s.t2;
  L.forEach((o) => { const v1 = o.x.jumlah * o.bl.filter((m) => m <= 6).length / o.bl.length; t1 += v1; t2 += o.x.jumlah - v1; });
  const st = (v, j) => (!j ? "" : v > j ? `<b class="${v > j * 1.01 ? "kt-no" : "kt-info"}">lebih ${_kbRp(v - j)}</b>` : `<b class="kt-ok">sisa ${_kbRp(j - v)}</b>`);
  const el = qs("kt-ringkas"); if (el) el.innerHTML = `<div class="kbs-ringkas"><div class="kbs-kartu" style="--w:#1d4ed8"><b>${_kbRp(t1)}</b><span>Tahap 1 setelah diatur</span><small>jatah ${_kbRp(s.jatah1)} · ${st(t1, s.jatah1)}</small></div><div class="kbs-kartu" style="--w:#be185d"><b>${_kbRp(t2)}</b><span>Tahap 2 setelah diatur</span><small>jatah ${_kbRp(s.jatah2)} · ${st(t2, s.jatah2)}</small></div></div>`;
}
async function kbTerapkanTahap() {
  const { r, L } = RK._kbUsul, data = RK.gab[r] || {}, pot = { item: {} }, t = Date.now();
  L.forEach((o) => { const it = (data.item || {})[o.x.id]; if (it) pot.item[o.x.id] = { ...it, jadwal: o.bl.slice().sort((a, b) => a - b), manual: false, bulanRp: null, t }; });
  if (!Object.keys(pot.item).length) return;
  if (!(await konfirmasiTema(`Isi bulan untuk ${Object.keys(pot.item).length} rincian di Draft RKAS ${_kbNm(r)}? Rincian yang sudah punya bulan tidak diubah.`, { judul: "Terapkan Jadwal", ikon: "📅", teksYa: "Ya, Terapkan" }))) return;
  try {
    const res = await _kbKlien(r).rpc("kv_gabung", { p_kunci: _rkKunci(RK.th), p_isi: pot }); if (res.error) throw res.error;
    if (typeof _rgLog === "function") _rgLog("rkas-atur-tahap", { ruang: r, jumlah: Object.keys(pot.item).length });
    toast("✓ Jadwal bulan diterapkan", "ok"); closeModal(); await rkBukaGabungan(RK.th);
  } catch (e) { toast("Gagal: " + e.message, "err"); }
}
(function () {
  const st = document.createElement("style");
  st.textContent = `.kb-oto{background:#ecfdf5!important}
.kt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:10px}.kt-kartu{border:1.5px solid #e2e8f0;border-radius:14px;padding:10px 12px;background:#fff;display:flex;flex-direction:column;gap:6px}
.kt-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.kt-h i{width:10px;height:10px;border-radius:50%}.kt-h small{color:#64748b;width:100%;font-size:11.5px}
.kt-bar{display:grid;grid-template-columns:52px 1fr auto;gap:2px 6px;align-items:center;font-size:12px}.kt-bar div{height:8px;background:#e2e8f0;border-radius:9px;overflow:hidden}.kt-bar i{display:block;height:100%;background:#16a34a}.kt-bar i.lebih{background:#dc2626}.kt-bar small{grid-column:3;color:#64748b;font-size:11px;text-align:right}
.kt-pesan{display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:700}.kt-no{color:#b91c1c}.kt-ok{color:#15803d}.kt-info{color:#1d4ed8}`;
  document.head.appendChild(st);
})();
