// ============================================================
//  LAPORAN BOSP — cetak bukti hemat kertas + unggah ke Google Drive
//  • Bukti (Listrik/Wifi/lainnya): 2 bukti per halaman A4, ukuran gambar menyesuaikan kertas.
//  • Kombel foto kegiatan: 3 foto per halaman (1 besar di atas, 2 di bawah).
//  • Kop hanya SEKALI di awal tiap jenis laporan (Cetak Semua: kop muncul lagi saat ganti jenis).
//  • Kop hemat tinta (logo + nama lembaga + garis hijau), bukan pita warna penuh.
//  • Unggahan baru masuk Arsip Google Drive: 03 BOSP/<tahun>/Laporan Bulanan BOSP/<MM Bulan>/<jenis>.
//    Foto lama yang masih di penyimpanan aplikasi tetap tampil & ikut tercetak.
// ============================================================
const BSC = { gambar: {} };
const _bscE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
function _bscDriveId(url) { const m = String(url || "").match(/\/d\/([\w-]{20,})|[?&]id=([\w-]{20,})/); return m && /drive\.google|docs\.google/.test(url) ? m[1] || m[2] : null; }
// alamat yang bisa dipakai <img>: Drive → diambil lewat skrip Arsip (folder tetap tertutup)
async function _bscSumber(url) {
  const id = _bscDriveId(url); if (!id) return url;
  if (BSC.gambar[id]) return BSC.gambar[id];
  const j = await _arsipKirim({ aksi: "lihat", id });
  return (BSC.gambar[id] = `data:${j.mime};base64,${j.data}`);
}
const _bscPdf = (f) => /\.pdf(\?|$)/i.test(f.nama_file || f.url || "") && !/\.(jpe?g|png|webp)$/i.test(f.nama_file || "");

// ── Tampilan daftar foto (Drive dimuat belakangan) ──
_bopFotoGridHtml = function (list) {
  if (!list.length) return `<div class="empty-state" style="padding:14px 0;font-size:12px;">Belum ada foto/dokumen.</div>`;
  return `<div class="bop-foto-grid">${list.map((f) => {
    const drive = !!_bscDriveId(f.url), buka = drive ? `arsipLihat({id:'${_bscDriveId(f.url)}',url:'${f.url}'})` : `window.open('${f.url}','_blank')`;
    const isi = _bscPdf(f)
      ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:6px;cursor:pointer;" onclick="${buka}"><span style="font-size:30px;">📄</span><span style="font-size:10px;padding:0 6px;text-align:center;">${_bscE(f.nama_file || "Dokumen PDF")}</span></div>`
      : drive ? `<img data-drive="${f.url}" alt="Memuat…" style="background:#f2f4f3" onclick="${buka}"/>` : `<img src="${f.url}" onclick="${buka}"/>`;
    return `<div class="bop-foto-item">${isi}${drive ? '<span class="bsc-drive" title="Tersimpan di Google Drive">☁️</span>' : ""}<button class="bop-foto-hapus" title="Hapus" onclick="bopHapusFoto('${f.id}')">🗑️</button></div>`;
  }).join("")}</div>`;
};
(function () {
  const asli = _renderBopLaporanDetail;
  _renderBopLaporanDetail = async function () {
    await asli.apply(this, arguments);
    const root = qs("bop-lap-detail"); if (!root) return;
    // tombol Cetak Semua (kop per jenis laporan)
    const kepala = root.querySelector(":scope > div"); if (kepala && !root.querySelector(".bsc-semua")) {
      const b = document.createElement("button"); b.className = "btn btn-outline bsc-semua"; b.style.cssText = "padding:6px 12px;font-size:12px;";
      b.textContent = "🖨️ Cetak Semua Laporan Bulan Ini"; b.onclick = bopCetakSemua; kepala.appendChild(b);
    }
    root.querySelectorAll("img[data-drive]").forEach(async (img) => { try { img.src = await _bscSumber(img.dataset.drive); } catch (e) { img.alt = "☁️ Buka di Drive"; } });
  };
})();

// ── Unggah → Arsip Google Drive (bukan penyimpanan aplikasi) ──
bopUploadFoto = async function (event, tipe, kategori) {
  const files = Array.from(event.target.files || []);
  event.target.value = "";
  if (!files.length) return;
  const t = _bopCariTipe(tipe), th = STATE.bopLapTahun, bl = STATE.bopLapBulan;
  const katNama = { kegiatan: "Foto Kegiatan", notulen: "Notulen", nota: "Nota Belanja", bukti: "Bukti Pembayaran" }[kategori] || kategori;
  let ok = 0;
  try {
    for (const [i, f] of files.entries()) {
      setGlobalLoading(true, `Mengunggah ke Google Drive (${i + 1}/${files.length})…`);
      const h = await arsipUnggah(f, {
        jalur: ["03 BOSP", String(th), "Laporan Bulanan BOSP", String(bl).padStart(2, "0") + " " + ARSIP_BULAN[bl - 1], t.nama],
        nama: arsipNamaBerkas([katNama, t.nama, ARSIP_BULAN[bl - 1] + " " + th]),
        ket: `Laporan BOSP ${t.nama} · ${katNama} · ${ARSIP_BULAN[bl - 1]} ${th}`,
      });
      await apiTambahBopLaporanFoto({ tipe, kategori, tahun: th, bulan: bl, url: h.url, nama_file: h.nama || f.name, dibuat_oleh: STATE.guruId || null });
      ok++;
    }
    toast(`${ok} berkas tersimpan di Google Drive ✓`, "ok");
  } catch (e) { console.error(e); toast((ok ? ok + " berkas terunggah, sisanya gagal: " : "Gagal unggah: ") + e.message, "err"); }
  finally { setGlobalLoading(false); await _renderBopLaporanDetail(); }
};

// ── CETAK ──
// Kertas A4 210×297 mm, tepi 12 mm → isi 186×273 mm
const BSC_TINGGI = 273, BSC_KOP = 31, BSC_LABEL = 9, BSC_KAKI = 7;
const BSC_GAYA = `<style>
  @media print{body{padding:0 !important;margin:0 !important;}}
  body{margin:0;background:#e9ecea;}
  .bsc-hal{width:210mm;height:297mm;padding:12mm;box-sizing:border-box;background:#fff;margin:0 auto 6mm;display:flex;flex-direction:column;overflow:hidden;
    page-break-after:always;break-after:page;font-family:'Segoe UI',Arial,sans-serif;color:#1F2328;}
  .bsc-hal:last-child{page-break-after:auto;break-after:auto;}
  @media print{.bsc-hal{margin:0;box-shadow:none;}}
  .bsc-kop{display:flex;align-items:center;gap:4mm;height:${BSC_KOP - 4}mm;}
  .bsc-kop img{width:17mm;height:17mm;object-fit:contain;}
  .bsc-kop .t{flex:1;text-align:center;line-height:1.25;}
  .bsc-kop .l{font-size:10.5pt;font-weight:700;letter-spacing:1.6px;color:#1F5A3D;}
  .bsc-kop .j{font-size:15pt;font-weight:800;color:#1B2A41;letter-spacing:.5px;margin-top:1mm;}
  .bsc-kop .k{font-size:9.5pt;color:#5B6470;margin-top:.5mm;}
  .bsc-garis{border-top:1.4pt solid #1F5A3D;border-bottom:.5pt solid #1F5A3D;height:1.2mm;margin-bottom:2.8mm;}
  .bsc-label{height:${BSC_LABEL}mm;display:flex;align-items:center;gap:2mm;font-size:10.5pt;font-weight:700;color:#1B2A41;border-left:1.2mm solid #1F5A3D;padding-left:2.5mm;box-sizing:border-box;margin-bottom:0;}
  .bsc-label small{font-weight:500;color:#5B6470;}
  .bsc-isi{display:grid;gap:4mm;}
  .bsc-sel{border:.6pt solid #8C9792;border-radius:2mm;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;min-width:0;min-height:0;}
  .bsc-sel img{max-width:100%;max-height:100%;object-fit:contain;display:block;}
  .bsc-kaki{height:${BSC_KAKI}mm;margin-top:auto;border-top:.4pt solid #8C9792;display:flex;justify-content:space-between;align-items:flex-end;font-size:7.5pt;color:#5B6470;}
  .bsc-catatan{font-size:10pt;background:#FFF7E6;border:.6pt solid #E8C77A;border-radius:2mm;padding:3mm 4mm;color:#7A5200;}
</style>`;
function _bscKop(p, judul, ket) {
  const kiri = p.logo_kiri_url || urlLogoSekolah(), kanan = p.logo_kanan_url;
  return `<div class="bsc-kop"><img src="${kiri}"/><div class="t"><div class="l">${_bscE((p.nama_lembaga_kop || "RUMAH TAHFIZH AL UMM PUTRA BARABAI").toUpperCase())}</div><div class="j">${_bscE(judul)}</div><div class="k">${_bscE(ket)}</div></div>${kanan ? `<img src="${kanan}"/>` : '<span style="width:17mm"></span>'}</div><div class="bsc-garis"></div>`;
}
function _bscUkur(src) {
  return new Promise((res) => {
    const i = new Image(); let selesai = false;
    const beres = (w, h) => { if (!selesai) { selesai = true; res({ src, w, h }); } };
    i.onload = () => beres(i.naturalWidth || 3, i.naturalHeight || 4); i.onerror = () => beres(3, 4);
    setTimeout(() => beres(3, 4), 20000); i.src = src;
  });
}
const _bscTegak = (g) => g.h >= g.w * 0.95;
// Susun gambar jadi halaman-halaman. pola "bukti" = 2/hal, "kegiatan" = 3/hal
function _bscHalaman(gambar, pola) {
  const hal = []; let i = 0;
  while (i < gambar.length) {
    if (pola === "kegiatan" && gambar.length - i >= 3) { hal.push({ jenis: "tiga", isi: gambar.slice(i, i + 3) }); i += 3; continue; }
    const isi = gambar.slice(i, i + 2); i += isi.length;
    hal.push({ jenis: isi.length === 1 ? "satu" : isi.some(_bscTegak) ? "samping" : "tumpuk", isi });
  }
  return hal;
}
function _bscIsiHtml(h, tinggi) {
  const sel = (g, gaya) => `<div class="bsc-sel" style="${gaya}"><img src="${g.src}"/></div>`;
  if (h.jenis === "satu") return `<div class="bsc-isi" style="height:${tinggi}mm;grid-template-columns:1fr">${sel(h.isi[0], `height:${tinggi}mm`)}</div>`;
  if (h.jenis === "samping") return `<div class="bsc-isi" style="height:${tinggi}mm;grid-template-columns:1fr 1fr">${h.isi.map((g) => sel(g, `height:${tinggi}mm`)).join("")}</div>`;
  if (h.jenis === "tumpuk") { const t = (tinggi - 4) / 2; return `<div class="bsc-isi" style="height:${tinggi}mm;grid-template-columns:1fr">${h.isi.map((g) => sel(g, `height:${t}mm`)).join("")}</div>`; }
  const atas = Math.round((tinggi - 4) * 0.54), bawah = tinggi - 4 - atas; // tiga: 1 besar + 2 kecil
  return `<div class="bsc-isi" style="height:${tinggi}mm;grid-template-columns:1fr 1fr">${sel(h.isi[0], `height:${atas}mm;grid-column:1/3`)}${sel(h.isi[1], `height:${bawah}mm`)}${sel(h.isi[2], `height:${bawah}mm`)}</div>`;
}
// bagian = { kop: html|null, label, berkas: [{url,nama_file}], pola }
async function _bscSusun(bagian, judulKaki) {
  const halaman = [];
  for (const b of bagian) {
    const gambarB = b.berkas.filter((f) => !_bscPdf(f)), pdf = b.berkas.filter(_bscPdf);
    const sumber = await Promise.all(gambarB.map((f) => _bscSumber(f.url).catch(() => null)));
    const ukur = await Promise.all(sumber.filter(Boolean).map(_bscUkur));
    const gagal = sumber.filter((x) => !x).length;
    const hal = _bscHalaman(ukur, b.pola);
    if (!hal.length) hal.push({ jenis: "kosong", isi: [] });
    hal.forEach((h, n) => {
      const kop = n === 0 && b.kop ? b.kop : "";
      const tinggi = BSC_TINGGI - (kop ? BSC_KOP : 0) - BSC_LABEL - BSC_KAKI - 3;
      const catatan = [n === hal.length - 1 && pdf.length ? `📄 ${pdf.length} dokumen PDF terlampir (${pdf.map((f) => _bscE(f.nama_file || "PDF")).join(", ")}) dicetak terpisah dari aplikasi.` : "", n === 0 && gagal ? `⚠️ ${gagal} foto tidak bisa dimuat dari Google Drive.` : ""].filter(Boolean);
      halaman.push(`<section class="bsc-hal">${kop}<div class="bsc-label">${_bscE(b.label)}${hal.length > 1 ? ` <small>(${n + 1}/${hal.length})</small>` : ""}</div>
        ${h.jenis === "kosong" ? `<div style="height:${tinggi}mm">${catatan.map((c) => `<div class="bsc-catatan">${c}</div>`).join("") || '<div class="bsc-catatan">Belum ada foto.</div>'}</div>` : (catatan.length ? `<div class="bsc-catatan" style="margin-bottom:2mm">${catatan.join("<br>")}</div>` : "") + _bscIsiHtml(h, tinggi - (catatan.length ? 14 : 0))}
        <div class="bsc-kaki"><span>${_bscE(judulKaki)}</span><span>Halaman {N} dari {T}</span></div></section>`);
    });
  }
  return BSC_GAYA + halaman.map((h, i) => h.replace("{N}", i + 1).replace("{T}", halaman.length)).join("");
}
const _bscPeriode = () => `${NAMA_BULAN_KALDIK[STATE.bopLapBulan]} ${STATE.bopLapTahun}`;
async function _bscBagianTipe(tipe, p) {
  const periode = _bscPeriode();
  const semua = await apiGetBopLaporanFoto(tipe.kode, STATE.bopLapTahun, STATE.bopLapBulan);
  if (tipe.kode === "kombel") {
    const kop = _bscKop(p, "LAPORAN KOMBEL BOSP", `Periode ${periode}`), bag = [];
    [["kegiatan", "📸 Foto Kegiatan Kombel", "kegiatan"], ["notulen", "📝 Rangkuman Notulen", "bukti"], ["nota", "🧾 Nota Belanja", "bukti"]].forEach(([k, label, pola]) => {
      const berkas = semua.filter((x) => x.kategori === k); if (berkas.length) bag.push({ kop: bag.length ? null : kop, label, berkas, pola });
    });
    return bag;
  }
  return semua.length ? [{ kop: _bscKop(p, `BUKTI PEMBAYARAN BOSP — ${tipe.nama.toUpperCase()}`, `Periode ${periode}`), label: `${tipe.icon || "🧾"} Bukti Pembayaran ${tipe.nama}`, berkas: semua, pola: "bukti" }] : [];
}
async function _bscCetak(daftarTipe, judulDok) {
  setGlobalLoading(true, "Menyiapkan PDF (memuat foto dari Google Drive)…");
  try {
    const p = await apiGetPengaturanSekolah();
    const bagian = (await Promise.all(daftarTipe.map((t) => _bscBagianTipe(t, p)))).flat();
    if (!bagian.length) { toast("Belum ada foto untuk dicetak", "err"); return; }
    eksporHtmlSebagaiPDF(judulDok, await _bscSusun(bagian, `Laporan BOSP · ${judulDok}`));
  } catch (e) { console.error(e); toast("Gagal menyiapkan PDF: " + e.message, "err"); }
  finally { setGlobalLoading(false); }
}
bopCetakSederhana = function (kode) { const t = _bopCariTipe(kode); return _bscCetak([t], `Bukti Pembayaran BOSP ${t.nama} ${_bscPeriode()}`); };
bopCetakKombel = function () { return _bscCetak([_bopCariTipe("kombel")], `Laporan Kombel BOSP ${_bscPeriode()}`); };
function bopCetakSemua() { return _bscCetak(_bopDaftarTipe(), `Laporan BOSP ${_bscPeriode()}`); }
