// ============================================================
//  SURVEI WALI SANTRI (admin) — hasil suara, ajuan perubahan, tautan, ekspor presentasi
//  Halaman publik untuk wali: /survei  (survei.html + functions/api/survei.js)
//  Data: kuliah_pengaturan ruang Pa, kunci "survei:<kode>" (atur, p:<siswaId>, a:<id>) — selalu digabung (kv_gabung)
// ============================================================
const SVW = { kode: "sma9-t1", kv: {}, santri: [], muat: false };
const SVW_OPSI_BAWAAN = [
  { k: "lanjut", jenis: "lanjut", teks: "Alhamdulillah, Lanjut ke Jenjang SMA di Rumah Tahfizh Al Umm Putra Barabai" },
  { k: "pondok", jenis: "pindah", teks: "Qodarullah, Pindah ke Ma'had atau Pondok Lain" },
  { k: "sma", jenis: "pindah", teks: "Qodarullah, Pindah ke Sekolah SMA Umum" },
  { k: "belum", jenis: "belum", teks: "Afwan, Masih Belum Ada Pilihan" },
];
const SVW_WARNA = { lanjut: "#16a34a", pondok: "#d97706", sma: "#2563eb", belum: "#94a3b8" };
const _svE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _svWarna = (o, i) => SVW_WARNA[o.k] || ["#16a34a", "#d97706", "#2563eb", "#9333ea", "#dc2626", "#94a3b8"][i % 6];
function svwAtur() {
  const a = SVW.kv.atur || {};
  return { judul: a.judul || "Survei Kelanjutan Santri Kelas 9 ke Jenjang SMA", tahap: a.tahap || "Tahap I", buka: a.buka !== false, kelas: a.kelas || "Kelas 9", opsi: Array.isArray(a.opsi) && a.opsi.length ? a.opsi : SVW_OPSI_BAWAAN, acara: a.acara || "", wajibTautan: a.wajibTautan !== false, izinTglLahir: a.izinTglLahir !== false, waAdmin: a.waAdmin || "" };
}
const svwTautan = () => `https://pkbm.al-umm.or.id/survei${SVW.kode === "sma9-t1" ? "" : "?s=" + SVW.kode}`;
function svwBolehAkses() { return (STATE.ruang || "Pa") === "Pa" && typeof isAdmin === "function" && isAdmin(); }

async function svwMuat() {
  const [kv, kelas] = await Promise.all([
    supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "survei:" + SVW.kode).maybeSingle(),
    supa.from("kelas").select("id,nama_kelas"),
  ]);
  SVW.kv = (kv.data && kv.data.nilai) || {};
  const a = svwAtur(), ids = (kelas.data || []).filter((k) => String(k.nama_kelas).trim().toLowerCase() === a.kelas.toLowerCase()).map((k) => k.id);
  const s = ids.length ? await supa.from("siswa").select("id,nama,status_aktif,nama_ayah,nama_ibu,no_wa_ayah,no_wa_ibu").in("kelas_id", ids).order("nama") : { data: [] };
  SVW.santri = (s.data || []).filter((x) => x.status_aktif !== false);
  SVW.kodeW = {};
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch(`/api/survei?s=${SVW.kode}&tautan=1`, { headers: tok ? { Authorization: "Bearer " + tok } : {} });
    const j = await r.json(); if (j.ok) SVW.kodeW = j.kode || {};
  } catch (e) { /* tautan pribadi belum bisa dibuat */ }
}
const svwTautanPribadi = (id) => SVW.kodeW[id] ? `https://pkbm.al-umm.or.id/survei?w=${id}.${SVW.kodeW[id]}` : "";
function _svNoWa(n) { let d = String(n || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "62" + d.slice(1); if (d.startsWith("8")) d = "62" + d; return d.length >= 10 ? d : ""; }
function svwPesanPribadi(s, untuk) {
  const a = svwAtur(), nama = untuk === "Ayah" ? s.nama_ayah : s.nama_ibu;
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. ${untuk === "Ayah" ? "Bapak" : "Ibu"}${nama ? " " + nama : ""}, wali dari ananda ${s.nama} (kelas 9).\n\nBerikut tautan pribadi ${a.judul} (${a.tahap}, belum final) khusus untuk ananda ${s.nama}:\n${svwTautanPribadi(s.id)}\n\nMohon tautan ini tidak dibagikan kepada orang lain. Pilihan masih dapat diubah dengan mengajukan perubahan lewat tautan yang sama.\n\nJazakumullahu khairan.\nRumah Tahfizh Al Umm Putra Barabai`;
}
function svwKirimPribadi(id) {
  if (typeof pwlKeTab === "function") { pwlKeTab("tautan"); toast("Kirim tautan pribadi lewat tab Tautan Pribadi (satu tautan untuk portal + survei)", "ok"); return; }
  const s = SVW.santri.find((x) => x.id === id); if (!s) return;
  const url = svwTautanPribadi(id);
  if (!url) { toast("Tautan pribadi belum bisa dibuat. Pastikan Anda masuk dengan akun admin.", "err"); return; }
  const tombol = (untuk, no) => { const n = _svNoWa(no); return n ? `<a class="btn btn-accent" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(svwPesanPribadi(s, untuk))}">Kirim ke ${untuk} (${_svE(no)})</a>` : `<span class="btn btn-outline" style="opacity:.55;cursor:default">No. WA ${untuk} belum ada</span>`; };
  openModal(`<h3>🔒 Tautan Pribadi — ${_svE(s.nama)}</h3>
    <p style="font-size:13px;color:var(--text-soft);margin-top:0">Tautan ini hanya membuka survei untuk ananda ${_svE(s.nama)}. Kirim langsung ke nomor orang tuanya.</p>
    <input class="input" readonly value="${_svE(url)}" onclick="this.select()" style="width:100%"/>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${tombol("Ayah", s.no_wa_ayah)}${tombol("Ibu", s.no_wa_ibu)}
      <button class="btn btn-outline" onclick="navigator.clipboard.writeText(${JSON.stringify(svwPesanPribadi(s, "Ayah")).replace(/"/g, "&quot;")}).then(()=>toast('Pesan disalin','ok'))">📋 Salin Pesan</button></div>`);
}
async function svwGabung(isi) { await _kvGabung("survei:" + SVW.kode, isi); Object.entries(isi).forEach(([k, v]) => { if (v === null) delete SVW.kv[k]; else SVW.kv[k] = typeof v === "object" && SVW.kv[k] && typeof SVW.kv[k] === "object" && !Array.isArray(v) ? { ...SVW.kv[k], ...v } : v; }); }

function svwRekap() {
  const a = svwAtur(), hitung = {}; a.opsi.forEach((o) => (hitung[o.k] = []));
  const belum = [];
  SVW.santri.forEach((s) => { const p = SVW.kv["p:" + s.id]; if (p && hitung[p.p]) hitung[p.p].push({ s, p }); else belum.push(s); });
  const ajuan = Object.entries(SVW.kv).filter(([k]) => k.startsWith("a:")).map(([k, v]) => ({ id: k, ...v })).sort((x, y) => y.t - x.t);
  return { a, hitung, belum, ajuan, isi: SVW.santri.length - belum.length };
}

async function renderSurveiWaliInit() {
  const root = qs("survei-wali-root"); if (!root) return;
  if (!svwBolehAkses()) { root.innerHTML = `<div class="card empty-state">🔒 Survei Wali Santri khusus admin ruang Paket B &amp; C Putra.</div>`; return; }
  root.innerHTML = loadingHTML();
  try { await svwMuat(); svwGambar(); }
  catch (e) { console.error(e); root.innerHTML = `<div class="card empty-state">Gagal memuat survei: ${_svE(e.message)}</div>`; }
}
function svwGambar() {
  const root = qs("survei-wali-root"), r = svwRekap(), a = r.a, total = SVW.santri.length || 1;
  const menunggu = r.ajuan.filter((x) => x.status === "menunggu");
  const jam = (t) => t ? new Date(t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  root.innerHTML = `
  <div class="svw">
    <div class="svw-kepala">
      <div><div class="svw-lencana">${_svE(a.tahap)} · Belum Final</div><h2>🗳️ ${_svE(a.judul)}</h2>
        <div class="svw-sub">${_svE(a.kelas)} · ${SVW.santri.length} santri · ${a.buka ? '<b style="color:#16a34a">● Dibuka</b>' : '<b style="color:#dc2626">● Ditutup</b>'}</div></div>
      <div class="svw-tombol">
        <button class="btn btn-accent" onclick="svwEkspor()">📊 Ekspor Presentasi</button>
        <button class="btn btn-outline" onclick="svwBagikan()">🔗 Bagikan Tautan</button>
        <button class="btn btn-outline" onclick="svwBukaAtur()">⚙️ Atur Survei</button>
        <button class="btn btn-outline" onclick="renderSurveiWaliInit()">🔄 Muat Ulang</button>
      </div>
    </div>
    ${a.waAdmin ? "" : '<div class="card" style="background:#fff7e6;border:1px solid #f1dca1;font-size:13px">⚠️ Nomor WA admin belum diisi — tombol <b>Laporkan ke Admin lewat WhatsApp</b> di halaman wali belum muncul. Isi di <b>⚙️ Atur Survei</b>.</div>'}
    <div class="svw-angka">
      <div><b>${r.isi}</b><span>Sudah Mengisi</span></div>
      <div><b>${r.belum.length}</b><span>Belum Mengisi</span></div>
      <div><b>${Math.round((r.isi / total) * 100)}%</b><span>Partisipasi</span></div>
      <div class="${menunggu.length ? "awas" : ""}"><b>${menunggu.length}</b><span>Ajuan Perubahan</span></div>
    </div>
    <div class="card svw-hasil"><h3>Hasil Sementara</h3>
      ${a.opsi.map((o, i) => { const n = r.hitung[o.k].length, pr = r.isi ? Math.round((n / r.isi) * 100) : 0; return `<div class="svw-bar"><div class="svw-bar-teks"><span>${_svE(o.teks)}</span><b>${n} santri · ${pr}%</b></div><div class="svw-bar-jalur"><i style="width:${pr}%;background:${_svWarna(o, i)}"></i></div></div>`; }).join("")}
      <div class="svw-ket">Persentase dihitung dari ${r.isi} santri yang sudah mengisi.</div>
    </div>
    ${menunggu.length ? `<div class="card svw-ajuan"><h3>⏳ Ajuan Perubahan Pilihan</h3>${menunggu.map((x) => { const s = SVW.santri.find((y) => y.id === x.siswa); const t = (k) => (a.opsi.find((o) => o.k === k) || {}).teks || k; return `<div class="svw-aj"><div><b>${_svE(s ? s.nama : "?")}</b> · diajukan ${_svE(x.oleh)}${x.nama ? " (" + _svE(x.nama) + ")" : ""} · ${jam(x.t)}<div class="svw-aj-p"><s>${_svE(t(x.dari))}</s> → <b>${_svE(t(x.p))}</b></div><div class="svw-aj-a">Alasan: ${_svE(x.alasan)}</div></div><div class="svw-aj-t"><button class="btn btn-accent" onclick="svwPutus('${x.id}',true)">Setujui</button><button class="btn btn-outline" onclick="svwPutus('${x.id}',false)">Tolak</button></div></div>`; }).join("")}</div>` : ""}
    <div class="card"><h3>Daftar Santri</h3><div class="table-wrap"><table class="simple-table svw-tabel"><thead><tr><th>No</th><th>Nama Santri</th><th>Pilihan</th><th>Diisi Oleh</th><th>Waktu</th><th>Tautan</th><th></th></tr></thead><tbody>
      ${SVW.santri.map((s, i) => { const p = SVW.kv["p:" + s.id]; const oi = p ? a.opsi.findIndex((o) => o.k === p.p) : -1; return `<tr class="${p ? "" : "svw-belum"}"><td>${i + 1}</td><td>${_svE(s.nama)}</td><td>${p ? `<span class="svw-tanda" style="background:${_svWarna(a.opsi[oi] || {}, oi)}"></span>${_svE((a.opsi[oi] || {}).teks || p.p)}` : "<i>Belum mengisi</i>"}</td><td>${p ? _svE(p.oleh) + (p.nama ? `<br><small>${_svE(p.nama)}</small>` : "") : ""}</td><td>${p ? jam(p.t) : ""}</td><td><button class="btn btn-outline" style="padding:2px 8px;font-size:11px" onclick="svwKirimPribadi('${s.id}')">🔒 Kirim</button></td><td>${p ? `<button class="btn btn-outline" style="padding:2px 8px;font-size:11px" title="Hapus pilihan (wali bisa memilih ulang)" onclick="svwHapusPilihan('${s.id}')">Hapus</button>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="7" class="empty-state">Belum ada santri di ${_svE(a.kelas)}.</td></tr>`}
    </tbody></table></div></div>
    ${r.ajuan.filter((x) => x.status !== "menunggu").length ? `<div class="card"><h3>Riwayat Ajuan</h3>${r.ajuan.filter((x) => x.status !== "menunggu").map((x) => { const s = SVW.santri.find((y) => y.id === x.siswa); return `<div class="svw-riw">${x.status === "disetujui" ? "✅" : "❌"} <b>${_svE(s ? s.nama : "?")}</b> · ${_svE(x.oleh)} · ${jam(x.t)} · ${x.status}</div>`; }).join("")}</div>` : ""}
  </div>`;
}
async function svwPutus(id, setuju) {
  const x = SVW.kv[id]; if (!x) return;
  try {
    const isi = { [id]: { ...x, status: setuju ? "disetujui" : "ditolak", diputus: Date.now(), oleh_admin: STATE.guruNama || "" } };
    if (setuju) isi["p:" + x.siswa] = { p: x.p, oleh: x.oleh, nama: x.nama || "", t: Date.now(), diubah: true };
    await svwGabung(isi);
    toast(setuju ? "Perubahan disetujui ✓" : "Ajuan ditolak", "ok"); svwGambar();
  } catch (e) { toast("Gagal: " + e.message, "err"); }
}
async function svwHapusPilihan(siswaId) {
  const s = SVW.santri.find((x) => x.id === siswaId);
  if (!(await konfirmasiTema(`Hapus pilihan untuk ${s ? s.nama : "santri ini"}? Wali santri bisa memilih ulang lewat tautan survei.`, { ikon: "🗑️", judul: "Hapus Pilihan" }))) return;
  try { await svwGabung({ ["p:" + siswaId]: null }); toast("Pilihan dihapus", "ok"); svwGambar(); } catch (e) { toast("Gagal: " + e.message, "err"); }
}
function svwBagikan() {
  const a = svwAtur(), url = svwTautan();
  const teks = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nBapak dan Ibu wali santri kelas 9 yang kami hormati, berikut tautan ${a.judul} (${a.tahap}, belum final):\n${url}\n\nCaranya: pilih nama ananda, pilih Ayah/Ibu, lalu pilih kelanjutan ananda. Pilihan masih bisa diubah dengan mengajukan perubahan lewat tautan yang sama.\n\nJazakumullahu khairan.`;
  openModal(`<h3>🔗 Bagikan Tautan Survei</h3>
    <div class="svw-tautan"><input class="input" readonly value="${_svE(url)}" onclick="this.select()"/></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn-accent" onclick="navigator.clipboard.writeText('${url}').then(()=>toast('Tautan disalin','ok'))">📋 Salin Tautan</button>
      <button class="btn btn-outline" onclick="navigator.clipboard.writeText(document.getElementById('svw-teks').value).then(()=>toast('Pesan disalin','ok'))">📋 Salin Pesan WA</button>
      <a class="btn btn-outline" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks)}">Kirim ke WhatsApp</a>
      <a class="btn btn-outline" target="_blank" rel="noopener" href="${url}">Buka Halaman Survei</a>
    </div>
    <div class="label" style="margin-top:12px;font-size:12px;color:var(--text-soft)">Contoh pesan untuk grup WA wali santri:</div>
    <textarea id="svw-teks" class="input" rows="8" style="width:100%">${_svE(teks)}</textarea>`);
}
function svwBukaAtur() {
  const a = svwAtur();
  openModal(`<h3>⚙️ Atur Survei</h3>
    <label class="label">Judul</label><input id="svw-judul" class="input" value="${_svE(a.judul)}"/>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
      <div><label class="label">Tahap</label><input id="svw-tahap" class="input" value="${_svE(a.tahap)}"/></div>
      <div><label class="label">Kelas</label><input id="svw-kelas" class="input" value="${_svE(a.kelas)}"/></div>
    </div>
    <label class="label" style="margin-top:8px">Acara pertemuan (tampil di halaman wali, boleh kosong)</label><input id="svw-acara" class="input" placeholder="mis. pertemuan Zoom 31 Januari 2027" value="${_svE(a.acara)}"/>
    <label class="label" style="margin-top:8px">Pilihan jawaban</label>
    ${a.opsi.map((o, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><input class="input svw-opsi" data-k="${_svE(o.k)}" data-jenis="${_svE(o.jenis)}" value="${_svE(o.teks)}" style="flex:1"/><span class="svw-jenis">${o.jenis === "lanjut" ? "Lanjut" : o.jenis === "pindah" ? "Pindah" : "Belum"}</span></div>`).join("")}
    <label class="label" style="margin-top:8px">Nomor WhatsApp admin (untuk tombol lapor dari wali)</label><input id="svw-wa" class="input" inputmode="tel" placeholder="mis. 0812xxxxxxx" value="${_svE(a.waAdmin)}"/>
    <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="svw-buka" ${a.buka ? "checked" : ""}/> Survei dibuka (wali bisa mengisi)</label>
    <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="svw-wajib" ${a.wajibTautan ? "checked" : ""}/> Wajib tautan pribadi (wali tidak bisa membuka santri lain)</label>
    <label style="display:flex;gap:8px;align-items:center;margin-top:6px;padding-left:22px"><input type="checkbox" id="svw-tgl" ${a.izinTglLahir ? "checked" : ""}/> Wali tanpa tautan boleh masuk dengan tanggal lahir ananda</label>
    <button class="btn btn-accent" style="margin-top:12px;width:100%" onclick="svwSimpanAtur()">Simpan</button>`);
}
async function svwSimpanAtur() {
  const opsi = [...document.querySelectorAll(".svw-opsi")].map((el) => ({ k: el.dataset.k, jenis: el.dataset.jenis, teks: el.value.trim() || el.dataset.k }));
  const atur = { judul: qs("svw-judul").value.trim(), tahap: qs("svw-tahap").value.trim() || "Tahap I", kelas: qs("svw-kelas").value.trim() || "Kelas 9", acara: qs("svw-acara").value.trim(), buka: qs("svw-buka").checked, opsi, waAdmin: _svNoWa(qs("svw-wa").value), wajibTautan: qs("svw-wajib").checked, izinTglLahir: qs("svw-tgl").checked };
  try { await svwGabung({ atur }); SVW.kv.atur = atur; closeModal(); toast("Pengaturan survei tersimpan", "ok"); await renderSurveiWaliInit(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}

// ── Ekspor presentasi (A4 mendatar, siap ditayangkan/dicetak untuk yayasan) ──
async function svwEkspor() {
  const r = svwRekap(), a = r.a, p = await apiGetPengaturanSekolah().catch(() => ({}));
  const logo = p.logo_kiri_url || urlLogoSekolah(), total = SVW.santri.length || 1;
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const urut = a.opsi.map((o, i) => ({ o, i, n: r.hitung[o.k].length })).sort((x, y) => y.n - x.n);
  const unggul = urut[0];
  // donat (conic-gradient) dari santri yang sudah mengisi
  let sudut = 0; const potong = a.opsi.map((o, i) => { const n = r.hitung[o.k].length, d = r.isi ? (n / r.isi) * 360 : 0, s = `${_svWarna(o, i)} ${sudut}deg ${sudut + d}deg`; sudut += d; return s; });
  const donat = r.isi ? `conic-gradient(${potong.join(",")})` : "#e5e7eb";
  const slide = (isi, kelas = "") => `<section class="sl ${kelas}">${isi}<div class="sl-kaki"><span>${_svE(p.nama_lembaga_kop || "Rumah Tahfizh Al Umm Putra Barabai")}</span><span>${_svE(a.judul)} · ${_svE(a.tahap)}</span></div></section>`;
  const gaya = `<style>
    @media print{body{padding:0 !important;margin:0 !important;}}
    body{margin:0;background:#dfe5e2;font-family:'Segoe UI','Plus Jakarta Sans',Arial,sans-serif;}
    .sl{width:297mm;height:210mm;box-sizing:border-box;padding:16mm 18mm 14mm;background:#fff;position:relative;overflow:hidden;page-break-after:always;break-after:page;margin:0 auto 6mm;display:flex;flex-direction:column;color:#1d2a26;}
    .sl:last-child{page-break-after:auto;}
    @media print{.sl{margin:0;}}
    .sl-kaki{position:absolute;left:18mm;right:18mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8pt;color:#6b7c76;border-top:.5pt solid #cfd8d4;padding-top:2mm;}
    .sampul{background:linear-gradient(135deg,#0b4a3c,#13715b 60%,#1f9c7c);color:#fff;justify-content:center;align-items:center;text-align:center;}
    .sampul .sl-kaki{color:rgba(255,255,255,.75);border-color:rgba(255,255,255,.3);}
    .sampul img{width:30mm;height:30mm;background:#fff;border-radius:7mm;padding:3mm;object-fit:contain;}
    .sampul h1{font-size:30pt;margin:8mm 0 3mm;line-height:1.2;max-width:230mm;}
    .sampul .lb{letter-spacing:3px;font-weight:700;font-size:12pt;opacity:.9;}
    .lenc{display:inline-block;margin-top:7mm;background:#d4a72c;color:#3a2a00;font-weight:800;border-radius:99px;padding:2.5mm 7mm;font-size:13pt;}
    .sampul .tg{margin-top:5mm;opacity:.85;font-size:11pt;}
    .jd{font-size:20pt;font-weight:800;color:#0b4a3c;margin:0 0 2mm;}
    .jd small{display:block;font-size:10.5pt;font-weight:600;color:#6b7c76;margin-top:1mm;}
    .kotak{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin:5mm 0 7mm;}
    .kotak div{border-radius:5mm;padding:5mm 6mm;background:#f1f6f3;}
    .kotak b{display:block;font-size:26pt;color:#0b4a3c;line-height:1.1;}
    .kotak span{font-size:10pt;color:#4b5d57;font-weight:600;}
    .hasil{display:grid;grid-template-columns:78mm 1fr;gap:12mm;align-items:center;flex:1;}
    .donat{width:72mm;height:72mm;border-radius:50%;background:${donat};position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
    .donat::after{content:"";position:absolute;inset:15mm;border-radius:50%;background:#fff;}
    .donat .tengah{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:1;}
    .donat .tengah b{font-size:24pt;color:#0b4a3c;}.donat .tengah span{font-size:9pt;color:#6b7c76;}
    .bar{margin-bottom:6mm;}
    .bar .t{display:flex;justify-content:space-between;gap:6mm;font-size:12pt;font-weight:600;margin-bottom:2mm;}
    .bar .t b{white-space:nowrap;font-size:13pt;}
    .bar .j{height:7mm;border-radius:99px;background:#eef2f0;overflow:hidden;}
    .bar .j i{display:block;height:100%;border-radius:99px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
    .catatan{background:#fff8e6;border:.6pt solid #f1dca1;border-radius:4mm;padding:3.5mm 5mm;font-size:10.5pt;color:#6b4e00;margin-top:auto;margin-bottom:6mm;}
    .kolom{display:grid;grid-template-columns:repeat(${Math.min(a.opsi.length, 4)},1fr);gap:5mm;flex:1;margin-top:4mm;}
    .kol{border-radius:4mm;border:.6pt solid #dfe7e3;overflow:hidden;display:flex;flex-direction:column;}
    .kol h4{margin:0;padding:3mm 4mm;color:#fff;font-size:10.5pt;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
    .kol ol{margin:0;padding:3mm 4mm 3mm 9mm;font-size:9.5pt;line-height:1.5;column-gap:6mm;}
    .kol .n{font-weight:800;font-size:16pt;}
    .belum{columns:3;column-gap:10mm;font-size:11pt;line-height:1.7;padding-left:6mm;margin-top:4mm;}
    .unggul{display:flex;align-items:center;gap:4mm;background:#e8f5ee;border-radius:4mm;padding:3.5mm 5mm;font-size:12pt;margin-bottom:5mm;}
  </style>`;
  let html = gaya;
  html += slide(`<img src="${logo}"/><div class="lb">${_svE((p.nama_lembaga_kop || "Rumah Tahfizh Al Umm Putra Barabai").toUpperCase())}</div><h1>${_svE(a.judul)}</h1><div class="lenc">${_svE(a.tahap)} · Hasil Sementara (Belum Final)</div><div class="tg">Laporan per ${tgl}${a.acara ? " · Bahan " + _svE(a.acara) : ""}</div>`, "sampul");
  html += slide(`<div class="jd">Hasil Suara Sementara<small>${_svE(a.kelas)} · ${SVW.santri.length} santri · ${r.isi} wali sudah mengisi</small></div>
    <div class="kotak"><div><b>${SVW.santri.length}</b><span>Jumlah Santri</span></div><div><b>${r.isi}</b><span>Sudah Mengisi</span></div><div><b>${r.belum.length}</b><span>Belum Mengisi</span></div><div><b>${Math.round((r.isi / total) * 100)}%</b><span>Partisipasi Wali</span></div></div>
    <div class="hasil"><div class="donat"><div class="tengah"><b>${r.isi}</b><span>suara masuk</span></div></div>
      <div>${unggul && unggul.n ? `<div class="unggul">🏆 Pilihan terbanyak: <b>${_svE(unggul.o.teks)}</b> (${unggul.n} santri)</div>` : ""}
      ${a.opsi.map((o, i) => { const n = r.hitung[o.k].length, pr = r.isi ? Math.round((n / r.isi) * 100) : 0; return `<div class="bar"><div class="t"><span>${_svE(o.teks)}</span><b>${n} · ${pr}%</b></div><div class="j"><i style="width:${Math.max(pr, n ? 2 : 0)}%;background:${_svWarna(o, i)}"></i></div></div>`; }).join("")}</div></div>
    <div class="catatan">📌 Ini hasil <b>${_svE(a.tahap)}</b> dan <b>belum final</b>. Wali santri masih dapat mengajukan perubahan pilihan; keputusan akhir ditetapkan pada Survei Tahap II.</div>`);
  html += slide(`<div class="jd">Rincian per Pilihan<small>Nama santri berdasarkan pilihan wali</small></div>
    <div class="kolom">${a.opsi.map((o, i) => `<div class="kol"><h4 style="background:${_svWarna(o, i)}"><span class="n">${r.hitung[o.k].length}</span><br>${_svE(o.teks)}</h4><ol>${r.hitung[o.k].map((x) => `<li>${_svE(x.s.nama)}</li>`).join("") || "<li style='list-style:none;margin-left:-5mm;color:#6b7c76'>—</li>"}</ol></div>`).join("")}</div>`);
  if (r.belum.length) html += slide(`<div class="jd">Belum Mengisi Survei<small>${r.belum.length} wali santri — perlu diingatkan</small></div><ol class="belum">${r.belum.map((s) => `<li>${_svE(s.nama)}</li>`).join("")}</ol>`);
  eksporHtmlSebagaiPDF(`${a.judul} - ${a.tahap}`, html, { landscape: true });
}
