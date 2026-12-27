// ============================================================
//  PAJAK MAKANAN (PBJT Makanan/Minuman) dari anggaran BOP — semua jenjang bisa melihat
//  Anggaran makanan: tahun yang ada Arsip ARKAS-nya → arsip (versi terakhir tiap bulan); tahun lain → Draft RKAS ketiga
//  jenjang + Kegiatan Bersama. Yang dihitung: rekening Belanja Makanan dan Minuman, atau uraian makan/snack/nasi/konsumsi.
//  Cara hitung: "7" = 7% × anggaran (permintaan Bendahara). "107" = 7/107 × anggaran, yaitu harga sudah termasuk pajak;
//  angka laporan SIPANDA 2025–2026 cocok dengan cara ini (mis. Rp 2.250.000 → Rp 147.196).
//  Laporan pajak: kv "bosp:pajak-makan" (ruang "*") → { cara, lapor:{ id:{ th, bl (0 = bulan tidak tertulis), ket, no, tgl, n, st } } }
//  Akun SIPANDA: terenkripsi lewat /api/dinas (functions/api/dinas.js), khusus Admin utama.
// ============================================================
const DN_ALAMAT = { sipanda: "https://sipanda.hstkab.go.id/admin/dashboard", simantif: "https://script.google.com/macros/s/AKfycbwP40GleYlgS8VZUixMW5VnKyrJOUmp5efjPokMygWSsYyE_-Xvq8d-h0qVyQkRBVYx/exec" };
const DN_NAMA = { sipanda: ["SIPANDA", "Username", "Kata sandi"], simantif: ["SIMANTIF", "Nama petugas", "PIN"] };
const DN_BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const _dnE = (s) => escapeHtml(s == null ? "" : String(s));
const _dnRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const _dnTgl = (s) => { const m = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[3]} ${DN_BLN[m[2] - 1]} ${m[1]}` : ""; };
const _dnId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const _dnHariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const _dnSvg = (isi) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${isi}</svg>`;
const DN_IKON = { pajak: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="m9 14 6-6"/><circle cx="9.5" cy="8.5" r="1"/><circle cx="14.5" cy="13.5" r="1"/>', honda: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>' };

// ── Server terenkripsi (akun & data Honda) ──
async function _dnServer(isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  if (!tok) throw new Error("Sesi akun tidak ditemukan. Keluar lalu masuk lagi dengan akun (email).");
  const r = await fetch("/api/dinas", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(isi) });
  const d = await r.json().catch(() => ({ ok: false, galat: "Server tidak menjawab (" + r.status + ")" }));
  if (!d.ok) throw new Error(d.galat || "Gagal");
  return d;
}
// Gerak masuk (dipakai Pajak Makanan, Honda, Pantauan UMK): bagian halaman masuk bergantian, angka kartu bergulir
function dnHidup(akar) {
  const dn = akar && (akar.matches(".dn-isi") ? akar : akar.querySelector(".dn")); if (!dn || gkKurangi()) return;
  [...dn.children].slice(0, 10).forEach((el, i) => { el.style.setProperty("--gk-i", i); el.classList.add("gk-stagger"); el.addEventListener("animationend", (e) => { if (e.target === el) el.classList.remove("gk-stagger"); }); });
  dn.querySelectorAll(".dn-angka>div>b").forEach((b) => { const m = b.textContent.match(/^(\D*)(\d[\d.]*)(\D*)$/); if (!m) return; const s = document.createElement("span"); b.replaceChildren(m[1], s, m[3]); countUp(s, Number(m[2].replace(/\./g, ""))); });
}
const DN_ISI = { akun: null, honda: null, galat: "" };
async function _dnMuatServer(paksa) {
  if (DN_ISI.akun && !paksa) return;
  try { const d = await _dnServer({ aksi: "muat" }); DN_ISI.akun = d.akun || {}; DN_ISI.honda = d.honda || {}; DN_ISI.galat = d.rusak ? `${d.rusak} data tersimpan tidak bisa dibuka karena kunci server berganti. Isi ulang data itu.` : ""; }
  catch (e) { DN_ISI.akun = null; DN_ISI.honda = null; DN_ISI.galat = e.message; }
}
function dnKartuAkun(id) {
  if (!isAdmin()) return "";
  const [nama, u, s] = DN_NAMA[id], a = (DN_ISI.akun || {})[id];
  return `<section class="dn-kartu"><h3>Akun ${nama}</h3><p class="dn-ket">Hanya Admin utama yang melihat bagian ini. ${s} disimpan terenkripsi.</p>
    ${DN_ISI.akun ? `<div class="dn-akun"><div>${a ? `${u}: <code>${_dnE(a.user || "-")}</code> · ${s}: <code id="dn-sandi-${id}">••••••••</code>` : "Akun belum disimpan."}</div>
      <div class="dn-aksi">${a ? `<button class="dn-b kecil" onclick="dnLihatSandi('${id}',this)">Tampilkan</button><button class="dn-b kecil" onclick="dnSalinSandi('${id}')">Salin ${s}</button>` : ""}<button class="dn-b kecil ${a ? "" : "utama"}" onclick="dnFormAkun('${id}')">${a ? "Ubah akun" : "Simpan akun"}</button></div></div>`
    : `<div class="dn-pesan bahaya">Akun belum bisa dibuka: ${_dnE(DN_ISI.galat || "memuat")}</div>`}</section>`;
}
async function dnLihatSandi(id, btn) {
  const el = qs("dn-sandi-" + id); if (!el) return;
  if (btn.dataset.buka) { el.textContent = "••••••••"; btn.textContent = "Tampilkan"; delete btn.dataset.buka; return; }
  try { el.textContent = (await _dnServer({ aksi: "lihatAkun", id })).sandi; btn.textContent = "Sembunyikan"; btn.dataset.buka = 1; } catch (e) { toast(e.message, "err"); }
}
async function dnSalinSandi(id) { try { await navigator.clipboard.writeText((await _dnServer({ aksi: "lihatAkun", id })).sandi); toast(DN_NAMA[id][2] + " disalin", "ok"); } catch (e) { toast("Gagal menyalin: " + e.message, "err"); } }
function dnFormAkun(id) {
  const [nama, u, s] = DN_NAMA[id], a = (DN_ISI.akun || {})[id] || {};
  openModal(`<h3>Akun ${nama}</h3><div class="dn-f"><label>${u}<input id="dn-u" autocomplete="off" value="${_dnE(a.user || "")}"></label><label>${s}<input id="dn-s" type="password" autocomplete="new-password" ${id === "simantif" ? 'inputmode="numeric"' : ""}></label></div>
    <div class="dn-aksi"><button class="dn-b utama" onclick="dnSimpanAkun('${id}',this)">Simpan akun</button><button class="dn-b" onclick="closeModal()">Batal</button></div>`);
}
async function dnSimpanAkun(id, btn) {
  const user = qs("dn-u").value.trim(), sandi = qs("dn-s").value;
  if (!sandi) { toast(`${DN_NAMA[id][2]} belum diisi`, "warn"); return; }
  btn.disabled = true;
  try { await _dnServer({ aksi: "simpanAkun", id, user, sandi }); closeModal(); toast(`Akun ${DN_NAMA[id][0]} disimpan`, "ok"); await _dnMuatServer(true); id === "sipanda" ? pmGambar() : hdGambar(); }
  catch (e) { btn.disabled = false; toast("Gagal menyimpan: " + e.message, "err"); }
}

// ── Anggaran makanan ──
const PM = { th: null, ruang: "", tahun: [], data: {}, kv: null };
function pmMakanan(uraian, rek, kode) {
  if (/^5\.1\.02\.01\.01\.005[2-5]$/.test(kode || "") || /makanan|minuman/i.test(rek || "")) return true;
  return /\b(snack|kudapan|camilan|nasi|makan|makanan|minuman|catering|katering|konsumsi|jamuan)\b/i.test(uraian || "") && !/\b(buku|honor|spanduk|banner|cetak|sewa)\b/i.test(uraian || "");
}
const pmPajak = (n, cara) => (cara || (PM.kv || {}).cara || "7") === "107" ? (n * 7) / 107 : n * 0.07;
function _pmDariArsip(d) {
  const o = new Map();
  for (let m = 1; m <= 12; m++) {
    const v = ["Perubahan", "Pergeseran", "Murni"].find((x) => d[x] && d[x][m]); if (!v) continue;
    (d[v][m].rows || []).forEach(([rek, kode, uraian, , , , jml]) => {
      if (!pmMakanan(uraian, "", rek)) return;
      const k = kode + "|" + uraian, x = o.get(k) || { ruang: "", uraian, ket: (d.nama || {})[kode] || kode, bln: {} };
      x.bln[m] = (x.bln[m] || 0) + (Number(jml) || 0); o.set(k, x);
    });
  }
  return [...o.values()];
}
function _pmDariDraft(draft, umum, th) {
  const s = { gab: RK.gab, th: RK.th, umum: BSP.umum, bth: BSP.th };
  RK.gab = draft; RK.th = th; BSP.umum = umum; BSP.th = th;
  try {
    return BSP_RUANG.flatMap((r) => _rkItemJenjang(r)).filter((x) => !x.otomatis && x.jumlah > 0).concat(typeof _csItemUmum === "function" ? _csItemUmum().filter((x) => x.ruang === "Bs") : [])
      .filter((x) => pmMakanan(x.uraian, x.rek, x.kodeRek))
      .map((x) => ({ ruang: x.ruang, uraian: x.uraian, ket: x.kelNama || (x.ruang === "Bs" ? "Kegiatan Bersama" : ""), jml: Number(x.jumlah) || 0, bln: Object.fromEntries(Object.entries(x.perBulan || {}).filter(([, v]) => Number(v) > 0).map(([m, v]) => [m, Number(v)])) }));
  } finally { RK.gab = s.gab; RK.th = s.th; BSP.umum = s.umum; BSP.th = s.bth; }
}
async function _pmMuat() {
  const kv = () => supaSemua.from("kuliah_pengaturan").select("ruang_id,kunci,nilai");
  const depan = _bspTahunAwal(), kini = new Date().getFullYear(), th = [...new Set([kini - 1, kini, kini + 1, depan])];
  const [a, d, u, p] = await Promise.all([kv().eq("ruang_id", "*").like("kunci", "bosp:arkas:%"), kv().in("kunci", th.map((t) => "bosp:rkas:" + t)).in("ruang_id", BSP_RUANG), kv().eq("ruang_id", "*").in("kunci", th.map((t) => "bosp:th:" + t)), kv().eq("ruang_id", "*").eq("kunci", "bosp:pajak-makan")]);
  for (const x of [a, d, u, p]) if (x.error) throw x.error;
  PM.kv = ((p.data || [])[0] || {}).nilai || {}; PM.data = {};
  (a.data || []).forEach((x) => { const t = x.kunci.split(":")[2]; if (/^\d{4}$/.test(t)) PM.data[t] = { sumber: "arsip", items: _pmDariArsip(x.nilai || {}) }; });
  th.forEach((t) => {
    if (PM.data[t]) return;
    const dr = (d.data || []).filter((x) => x.kunci === "bosp:rkas:" + t); if (!dr.length) return;
    const umum = ((u.data || []).find((x) => x.kunci === "bosp:th:" + t) || {}).nilai || {};
    PM.data[t] = { sumber: "draft", items: _pmDariDraft(Object.fromEntries(BSP_RUANG.map((r) => [r, (dr.find((x) => x.ruang_id === r) || {}).nilai || {}])), umum, t * 1) };
  });
  PM.tahun = [...new Set([...th.map(String), ...Object.keys(PM.data), ..._pmLapor().map((x) => String(x.th))])].sort();
  if (!PM.th || !PM.tahun.includes(String(PM.th))) PM.th = String(PM.data[depan] ? depan : kini);
}
const _pmLapor = () => Object.entries((PM.kv || {}).lapor || {}).filter(([, x]) => x && !x.dihapus).map(([id, x]) => ({ id, ...x }));
const _pmBolehUbah = () => isAdmin() || (typeof bspBendahara === "function" && bspBendahara());

async function pmBuka() {
  const sec = _rgBukaHal("pajak-makan", "Pajak Makanan", `<div class="card">${loadingHTML("Memuat anggaran makanan…")}</div>`);
  try {
    const b = await supaSemua.from("kuliah_pengaturan").select("nilai").eq("kunci", "bosp:bendahara").eq("ruang_id", "*").maybeSingle();
    if (b.data && b.data.nilai) BSP.bend = b.data.nilai.ids || [];
    await Promise.all([_pmMuat(), isAdmin() ? _dnMuatServer() : null]);
  } catch (e) { if (STATE.currentPage === "pajak-makan") sec.innerHTML = `<div class="card">Data pajak gagal dimuat: ${_dnE(e.message || e)} <button class="dn-b" onclick="pmBuka()">Coba lagi</button></div>`; return; }
  pmGambar(); dnHidup(qs("page-rg"));
}
function pmGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "pajak-makan") return;
  const th = PM.th, d = PM.data[th], cara = PM.kv.cara || "7", ubah = _pmBolehUbah(), draft = d && d.sumber === "draft";
  if (!draft) PM.ruang = "";
  const items = ((d && d.items) || []).filter((x) => !PM.ruang || x.ruang === PM.ruang), semua = _pmLapor().filter((x) => String(x.th) === th).sort((a, b) => (a.bl || 99) - (b.bl || 99) || String(a.tgl).localeCompare(b.tgl));
  const bl = Array.from({ length: 12 }, (_, i) => items.reduce((a, x) => a + (x.bln[i + 1] || 0), 0));
  const ang = draft ? items.reduce((a, x) => a + x.jml, 0) : bl.reduce((a, n) => a + n, 0), tanpaBulan = Math.round(ang - bl.reduce((a, n) => a + n, 0));
  const lap = semua.reduce((a, x) => a + (Number(x.n) || 0), 0), lapB = (m) => semua.filter((x) => x.bl === m);
  const kini = new Date(), lewat = (m) => th < String(kini.getFullYear()) || (th === String(kini.getFullYear()) && m <= kini.getMonth() + 1);
  const belum = d && !PM.ruang ? DN_BLN.map((_, i) => i + 1).filter((m) => bl[m - 1] > 0 && lewat(m) && !lapB(m).length) : [];
  const nmR = (r) => (r === "Bs" ? "Kegiatan Bersama" : _bspNamaRuang(r)), ruangAda = draft ? [...BSP_RUANG, "Bs"].filter((r) => r !== "Bs" || d.items.some((x) => x.ruang === "Bs")) : [];
  const ketCara = cara === "7" ? "7% dari anggaran" : "7/107 dari anggaran";
  sec.innerHTML = `<div class="dn">
    <header class="dn-hero">${_dnSvg(DN_IKON.pajak)}<div><h2>Pajak Makanan BOP ${th}</h2><p>Dihitung dari anggaran makan, snack, dan nasi kotak di ${draft ? "Draft RKAS" : "ARKAS"}.</p></div>
      <div class="dn-aksi"><a class="dn-b emas" href="${DN_ALAMAT.sipanda}" target="_blank" rel="noopener">Buka SIPANDA</a></div></header>
    <div class="dn-kepala"><div class="dn-pilih" role="group" aria-label="Tahun">${PM.tahun.map((t) => `<button aria-pressed="${t === th}" onclick="PM.th='${t}';pmGambar()">${t}</button>`).join("")}</div>
      ${draft ? `<div class="dn-pilih" role="group" aria-label="Jenjang"><button aria-pressed="${!PM.ruang}" onclick="PM.ruang='';pmGambar()">Semua jenjang</button>${ruangAda.map((r) => `<button aria-pressed="${PM.ruang === r}" onclick="PM.ruang='${r}';pmGambar()">${_dnE(nmR(r))}</button>`).join("")}</div>` : ""}</div>
    <div class="dn-angka">
      ${d ? `<div class="inti"><span>Perkiraan pajak ${th}${PM.ruang ? " · " + _dnE(nmR(PM.ruang)) : ""}</span><b>${_dnRp(pmPajak(ang))}</b><small>${ketCara}</small></div>
      <div><span>Anggaran makanan</span><b>${_dnRp(ang)}</b><small>${items.length} rincian</small></div>` : ""}
      <div ${d ? "" : 'class="inti"'}><span>Sudah dilaporkan di SIPANDA</span><b>${_dnRp(lap)}</b><small>${semua.length} laporan${PM.ruang ? ", gabungan semua jenjang" : ""}</small></div>
      ${d && !PM.ruang ? `<div><span>${lap > pmPajak(ang) ? "Lebih dari perkiraan" : "Sisa perkiraan"}</span><b>${_dnRp(Math.abs(pmPajak(ang) - lap))}</b><small>Perkiraan dikurangi laporan</small></div>` : ""}</div>
    ${!d ? `<div class="dn-pesan">Anggaran ARKAS ${th} belum ada di aplikasi, jadi yang tampil hanya laporan pajaknya.</div>` : ""}
    ${belum.length ? `<div class="dn-pesan bahaya"><b>${belum.length} bulan belum tercatat laporannya:</b> ${belum.map((m) => DN_BLN[m - 1]).join(", ")}. Perkiraan pajaknya ${_dnRp(belum.reduce((a, m) => a + pmPajak(bl[m - 1]), 0))}. Cocokkan dengan SIPANDA.</div>` : ""}
    ${d ? `<section class="dn-kartu"><div class="dn-kepala"><div><h3>Per bulan</h3><p class="dn-ket">Cara lain, ${cara === "7" ? "7/107 (harga sudah termasuk pajak), hasilnya" : "7% langsung dari anggaran, hasilnya"} ${_dnRp(pmPajak(ang, cara === "7" ? "107" : "7"))}. Laporan SIPANDA yang lalu mengikuti cara 7/107.</p></div>
      ${ubah ? `<div class="dn-pilih" role="group" aria-label="Cara hitung"><button aria-pressed="${cara === "7"}" onclick="pmCara('7')">7%</button><button aria-pressed="${cara === "107"}" onclick="pmCara('107')">7/107</button></div>` : ""}</div>
      <div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Bulan</th><th class="r">Anggaran makanan</th><th class="r">Perkiraan pajak</th>${PM.ruang ? "" : `<th class="r">Dilaporkan</th><th>Status</th>`}</tr></thead><tbody>
      ${bl.map((n, i) => { const L = lapB(i + 1); return n || L.length ? `<tr><td><b>${DN_BLN[i]}</b></td><td class="r" data-l="Anggaran makanan">${_dnRp(n)}</td><td class="r" data-l="Perkiraan pajak">${_dnRp(pmPajak(n))}</td>${PM.ruang ? "" : `<td class="r" data-l="Dilaporkan">${L.length ? _dnRp(L.reduce((a, x) => a + x.n, 0)) : "–"}</td><td data-l="Status">${L.length ? (L.every((x) => x.st === "Selesai") ? '<span class="dn-c h">Selesai</span>' : '<span class="dn-c k">Belum selesai</span>') : lewat(i + 1) ? '<span class="dn-c m">Belum tercatat</span>' : '<span class="dn-c">Belum waktunya</span>'}</td>`}</tr>` : ""; }).join("") || `<tr><td colspan="5"><div class="dn-kosong">Belum ada anggaran makanan pada pilihan ini.</div></td></tr>`}
      ${tanpaBulan > 0 ? `<tr><td><b>Belum ada bulannya</b></td><td class="r" data-l="Anggaran makanan">${_dnRp(tanpaBulan)}</td><td class="r" data-l="Perkiraan pajak">${_dnRp(pmPajak(tanpaBulan))}</td>${PM.ruang ? "" : "<td></td><td></td>"}</tr>` : ""}</tbody></table></div></section>
    <section class="dn-kartu"><h3>Rincian anggaran makanan</h3><p class="dn-ket">${draft ? "Mengikuti Draft RKAS terbaru, jadi angkanya berubah bila Draft diubah." : `Dari cetakan ARKAS ${th}. ARKAS tidak memisahkan jenjang.`}</p><div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Uraian</th>${draft ? "<th>Jenjang</th>" : ""}<th class="r">Anggaran</th><th class="r">Pajak</th></tr></thead><tbody>
      ${items.map((x) => ({ ...x, t: draft ? x.jml : Object.values(x.bln).reduce((a, n) => a + n, 0) })).sort((a, b) => b.t - a.t).map((x) => `<tr><td><b>${_dnE(x.uraian)}</b><small>${_dnE(x.ket)}</small></td>${draft ? `<td data-l="Jenjang">${_dnE(nmR(x.ruang))}</td>` : ""}<td class="r" data-l="Anggaran">${_dnRp(x.t)}</td><td class="r" data-l="Pajak">${_dnRp(pmPajak(x.t))}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
    <section class="dn-kartu"><div class="dn-kepala"><div><h3>Laporan pajak di SIPANDA ${th}</h3><p class="dn-ket">Dicatat dari Laporan Register SPTPD.</p></div>${ubah ? `<button class="dn-b utama" onclick="pmForm()">Catat laporan</button>` : ""}</div>
      ${semua.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Uraian</th><th>Bulan kegiatan</th><th>Tanggal lapor</th><th class="r">Pajak</th><th>Status</th>${ubah ? "<th></th>" : ""}</tr></thead><tbody>${semua.map((x) => `<tr><td><b>${_dnE(x.ket)}</b><small>${_dnE(x.no || "")}</small></td><td data-l="Bulan kegiatan">${x.bl ? DN_BLN[x.bl - 1] : "Tidak tertulis"}</td><td data-l="Tanggal lapor">${_dnTgl(x.tgl)}</td><td class="r" data-l="Pajak">${_dnRp(x.n)}</td><td data-l="Status"><span class="dn-c ${x.st === "Selesai" ? "h" : "k"}">${_dnE(x.st)}</span></td>${ubah ? `<td><button class="dn-b kecil" onclick="pmForm('${_dnE(x.id)}')">Ubah</button></td>` : ""}</tr>`).join("")}</tbody></table></div>` : `<div class="dn-kosong">Belum ada laporan pajak yang dicatat untuk ${th}.</div>`}</section>
    ${dnKartuAkun("sipanda")}</div>`;
}
async function _pmSimpan(p) { PM.kv = (await _bspGabungUmum("bosp:pajak-makan", p)) || PM.kv; }
async function pmCara(c) { if (!_pmBolehUbah()) return; try { await _pmSimpan({ cara: c }); pmGambar(); } catch (e) { toast("Gagal menyimpan cara hitung: " + (e.message || e), "err"); } }
function pmForm(id) {
  const x = (id && _pmLapor().find((a) => a.id === id)) || { th: PM.th, bl: 0, tgl: _dnHariIni(), st: "Selesai" };
  openModal(`<h3>${id ? "Ubah" : "Catat"} laporan pajak</h3><div class="dn-f">
    <label class="penuh">Uraian<input id="pm-ket" value="${_dnE(x.ket || "")}" placeholder="Konsumsi Kombel Bulan Juli 2026"></label>
    <label>Tahun kegiatan<input id="pm-th" type="number" min="2020" max="2100" value="${_dnE(x.th)}"></label>
    <label>Bulan kegiatan<select id="pm-bl"><option value="0">Tidak tertulis</option>${DN_BLN.map((b, i) => `<option value="${i + 1}" ${x.bl === i + 1 ? "selected" : ""}>${b}</option>`).join("")}</select></label>
    <label>Pajak (Rp)<input id="pm-n" inputmode="numeric" value="${x.n ? Number(x.n).toLocaleString("id-ID") : ""}"></label>
    <label>Status<select id="pm-st">${["Belum Bayar", "Belum Lapor", "Selesai"].map((s) => `<option ${s === x.st ? "selected" : ""}>${s}</option>`).join("")}</select></label>
    <label>Nomor SPTPD<input id="pm-no" value="${_dnE(x.no || "")}"></label><label>Tanggal lapor<input id="pm-tgl" type="date" value="${_dnE(x.tgl || "")}"></label></div>
    <div class="dn-aksi"><button class="dn-b utama" onclick="pmSimpanForm('${_dnE(id || "")}',this)">Simpan laporan</button>${id ? `<button class="dn-b merah" onclick="pmHapus('${_dnE(id)}')">Hapus</button>` : ""}<button class="dn-b" onclick="closeModal()">Batal</button></div>`);
}
async function pmSimpanForm(id, btn) {
  const x = { ket: qs("pm-ket").value.trim(), th: Number(qs("pm-th").value), bl: Number(qs("pm-bl").value), n: _bspAngka(qs("pm-n").value), st: qs("pm-st").value, no: qs("pm-no").value.trim(), tgl: qs("pm-tgl").value };
  if (!x.ket || !x.n || x.th < 2020) { toast("Isi uraian, tahun, dan jumlah pajak", "warn"); return; }
  btn.disabled = true;
  try { await _pmSimpan({ lapor: { [id || _dnId()]: x } }); if (!PM.tahun.includes(String(x.th))) PM.tahun = [...PM.tahun, String(x.th)].sort(); PM.th = String(x.th); closeModal(); toast("Laporan pajak disimpan", "ok"); pmGambar(); }
  catch (e) { btn.disabled = false; toast("Gagal menyimpan: " + (e.message || e), "err"); }
}
async function pmHapus(id) {
  if (!(await konfirmasiTema("Hapus catatan laporan pajak ini? Laporan di SIPANDA tidak ikut terhapus.", { judul: "Hapus laporan", teksYa: "Ya, hapus" }))) return;
  try { await _pmSimpan({ lapor: { [id]: { dihapus: true } } }); toast("Catatan dihapus", "ok"); pmGambar(); } catch (e) { toast("Gagal menghapus: " + (e.message || e), "err"); }
}

// ── Menu di semua ruang ──
(function dnPasang() {
  const menu = [["pajak-makan", "Pajak Makanan", DN_IKON.pajak, () => pmBuka(), () => true, "pajak makan snack nasi kotak pbjt sipanda 7 persen bop arkas"], ["honda", "Honda (SIMANTIF)", DN_IKON.honda, () => hdBuka(), () => isAdmin(), "honda insentif daerah simantif penerima tutor bpjs"]];
  menu.forEach(([k, n, ik, a, , kata]) => {
    if (typeof RG_IKON !== "undefined") RG_IKON[k] = ik;
    if (typeof CF_FITUR !== "undefined" && Array.isArray(CF_FITUR)) CF_FITUR.push({ j: n, i: k === "honda" ? "💰" : "🧾", l: "Menu kiri › " + n, k: kata, a, ...(k === "honda" ? { s: () => isAdmin() } : {}) });
  });
  const asli = renderSidebar;
  renderSidebar = function () {
    const h = asli.apply(this, arguments);
    try {
      const nav = qs("nav-list"); if (typeof RG === "undefined" || !RG.siap || !STATE.ruang || !STATE.guruId || !nav) return h;
      menu.forEach(([k, n, , a, boleh]) => {
        if (!boleh() || nav.querySelector(`[data-key="${k}"]`)) return;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === k ? " active" : ""); el.dataset.key = k;
        el.innerHTML = `${rgSvg(k)}<span>${n}</span>`; el.onclick = a;
        const balik = nav.querySelector(".rg-balik"); if (balik) balik.before(el); else nav.appendChild(el);
      });
    } catch (e) { console.warn("Menu Pajak/Honda:", e); }
    return h;
  };
})();
