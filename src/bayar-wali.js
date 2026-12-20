// ============================================================
//  PEMBAYARAN WALI (bendahara) — bukti transfer SPP & uang saku dari Portal Wali (ruang Pa / Putra)
//  kv "bayar:kirim" (diisi server functions/_bayar.js) · kv "bayar:atur" (rekening, SPP per santri, bulan mulai)
//  Terima SPP → otomatis 1 baris "masuk" di Kas Bendahara (kas_transaksi, nomor KM/…) + nomor kuitansi KW/YYYYMM/NNN.
//  Uang saku = titipan santri, BUKAN pemasukan sekolah: tidak dicatat di Kas (kecuali dicentang), saldo diisi di aplikasi Kesantrian.
// ============================================================
const BYW = { tab: "tunggu", kirim: {}, atur: null, siswa: [], filter: "", manual: {} };
const _bwE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _bwRp = (n) => "Rp" + Math.round(n || 0).toLocaleString("id-ID");
const _BW_BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const _bwBln = (b) => _BW_BLN[+b.slice(5, 7) - 1] + " " + b.slice(0, 4);
const _bwTgl = (t) => (t && /^\d{4}-\d{2}-\d{2}/.test(t) ? `${+t.slice(8, 10)} ${_BW_BLN[+t.slice(5, 7) - 1]} ${t.slice(0, 4)}` : t || "-");
const _bwLabel = (k) => (k.jenis === "spp" ? "SPP " + (k.bulan || []).map(_bwBln).join(", ") : "Uang Saku");
const BYW_ATUR0 = { rekening: { spp: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" }, saku: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" } }, spp: { bawaan: 850000, santri: {} }, mulai: "" };
// tiap jenjang punya rekening & bendahara sendiri (kv bayar:* per ruang); isian awal rekening hanya Putra (PSB)
const _bwRuang = () => STATE.ruang || "Pa";
const _bwHari = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
// yang boleh memeriksa bukti transfer: admin utama, bendahara, kepala sekolah
function bywBoleh() { return (isAdmin() || (typeof isBendahara === "function" && isBendahara()) || (typeof isKepsek === "function" && isKepsek())); }

async function renderBayarWaliInit() {
  const root = qs("bayar-wali-root"); if (!root) return;
  if (!bywBoleh()) { root.innerHTML = `<div class="card empty-state">🔒 Pembayaran Wali khusus Admin, Bendahara, dan Kepala Sekolah.</div>`; return; }
  root.innerHTML = loadingHTML();
  try {
    const [k, a, s, m] = await Promise.all([_kvAmbil("bayar:kirim", {}), _kvAmbil("bayar:atur", {}), supa.from("siswa").select("id,nama,kelas,status").order("nama"), _kvAmbil("bayar:manual", {})]);
    BYW.manual = m || {};
    BYW.kirim = k || {}; const B0 = _bwRuang() === "Pa" ? BYW_ATUR0 : { rekening: { spp: { bank: "", nomor: "", nama: "" }, saku: { bank: "", nomor: "", nama: "" } }, spp: { bawaan: 0, santri: {} } };
    BYW.atur = { rekening: { ...B0.rekening, ...((a || {}).rekening || {}) }, spp: { ...B0.spp, ...((a || {}).spp || {}) }, mulai: (a || {}).mulai || "" };
    BYW.siswa = (s.data || []).filter((x) => !x.status || /aktif/i.test(x.status));
  } catch (e) { root.innerHTML = `<div class="card empty-state">Gagal memuat: ${_bwE(e.message)}</div>`; return; }
  bywGambar();
}
function bywGambar() {
  const root = qs("bayar-wali-root"), semua = Object.entries(BYW.kirim).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.t - a.t);
  const n = (st) => semua.filter((x) => x.status === st).length;
  const tab = [["tunggu", `⏳ Menunggu (${n("tunggu")})`], ["riwayat", "📜 Riwayat"], ["spp", "📅 Status SPP"], ["atur", "⚙️ Pengaturan"]];
  root.innerHTML = `${_bywGaya()}<div class="card" style="padding:14px 16px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0;font-size:18px">💳 Pembayaran Wali</h2><span class="redup" style="font-size:12.5px">Bukti transfer SPP &amp; uang saku yang dikirim wali lewat Portal Wali</span></div>
    <div class="byw-tab">${tab.map(([k, l]) => `<button class="${BYW.tab === k ? "on" : ""}" onclick="BYW.tab='${k}';bywGambar()">${l}</button>`).join("")}</div></div><div id="byw-isi"></div>`;
  const el = qs("byw-isi");
  if (BYW.tab === "atur") return bywGambarAtur(el);
  if (BYW.tab === "spp") return bywGambarSpp(el);
  const daftar = semua.filter((x) => (BYW.tab === "tunggu" ? x.status === "tunggu" : x.status !== "tunggu"));
  if (!daftar.length) { el.innerHTML = `<div class="card empty-state">${BYW.tab === "tunggu" ? "Alhamdulillah, tidak ada bukti yang menunggu konfirmasi." : "Belum ada riwayat."}</div>`; return; }
  el.innerHTML = `<div class="byw-daftar">${daftar.map((k) => {
    const w = { tunggu: ["Menunggu", "#92400e", "#fef3c7"], terima: ["Diterima", "#15803d", "#dcfce7"], tolak: ["Ditolak", "#b91c1c", "#fee2e2"] }[k.status] || ["?", "#334155", "#e2e8f0"];
    return `<div class="card byw-kartu" onclick="bywBuka('${k.id}')"><div class="byw-ikon ${k.jenis}">${k.jenis === "spp" ? "🎓" : "👛"}</div>
      <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${_bwE(k.nama)}</b><b>${_bwRp(k.nominal)}</b></div>
      <div class="redup" style="font-size:12.5px">${_bwE(k.kelas)} · ${_bwE(_bwLabel(k))}</div>
      <div style="display:flex;justify-content:space-between;gap:8px;margin-top:4px;font-size:12px"><span class="redup">Transfer ${_bwTgl(k.tgl)}${k.pengirim ? " · a.n. " + _bwE(k.pengirim) : ""}</span><span class="byw-chip" style="color:${w[1]};background:${w[2]}">${w[0]}${k.kuitansi ? " · " + _bwE(k.kuitansi) : ""}</span></div></div></div>`;
  }).join("")}</div>`;
}
function _bywGaya() {
  return `<style>.byw-tab{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.byw-tab button{border:1px solid var(--border,#d6dbe4);background:var(--card,#fff);border-radius:99px;padding:7px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:inherit}.byw-tab button.on{background:var(--accent,#1546a8);border-color:transparent;color:#fff}
  .byw-daftar{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}.byw-kartu{display:flex;gap:12px;align-items:flex-start;cursor:pointer;padding:14px;margin:0}.byw-kartu:hover{box-shadow:0 6px 20px rgba(15,23,42,.08)}
  .byw-ikon{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:20px;flex:none;background:#dbeafe}.byw-ikon.saku{background:#fef3c7}
  .byw-chip{font-weight:700;border-radius:99px;padding:2px 9px;white-space:nowrap}.byw-foto{width:100%;max-height:420px;object-fit:contain;border-radius:12px;background:#f1f5f9}
  .byw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(60px,1fr));gap:4px}.byw-grid span{border-radius:8px;padding:5px 2px;text-align:center;font-size:11px;font-weight:700;background:#f1f5f9;color:#94a3b8}.byw-grid .lunas{background:#dcfce7;color:#15803d}.byw-grid .tunggu{background:#fef3c7;color:#92400e}.byw-grid .tunai{outline:2px dashed #15803d;outline-offset:-3px}.byw-grid .belum{background:#fee2e2;color:#b91c1c}
  .byw-baris{display:grid;grid-template-columns:minmax(160px,220px) 1fr;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border,#e5e7eb)}</style>`;
}
function bywBuka(id) {
  const k = BYW.kirim[id]; if (!k) return;
  const akun = (typeof KAS !== "undefined" && KAS.akun) || [];
  const isi = `<div style="display:grid;gap:12px">
    ${k.bukti ? `<a href="${_bwE(k.bukti)}" target="_blank" rel="noopener">${/drive\.google/.test(k.bukti) ? `<div class="btn btn-outline" style="width:100%">📎 Buka Foto Bukti di Google Drive</div>` : `<img class="byw-foto" src="${_bwE(k.bukti)}" alt="Bukti transfer">`}</a>` : ""}
    <div><b style="font-size:16px">${_bwE(k.nama)}</b> <span class="redup">(${_bwE(k.kelas)})</span><div style="font-size:22px;font-weight:800;margin-top:4px">${_bwRp(k.nominal)}</div>
      <div class="redup" style="font-size:13px">${_bwE(_bwLabel(k))} · transfer ${_bwTgl(k.tgl)}${k.pengirim ? " · a.n. " + _bwE(k.pengirim) : ""}</div>${k.catatan ? `<div style="margin-top:6px;font-size:13px">📝 ${_bwE(k.catatan)}</div>` : ""}
      ${k.jenis === "spp" ? (() => { const harus = (k.bulan || []).length * bywSppSantri(k.s); return harus && harus !== k.nominal ? `<div style="margin-top:6px;font-size:13px;color:#b45309">⚠️ Seharusnya ${_bwRp(harus)} untuk ${(k.bulan || []).length} bulan (selisih ${_bwRp(k.nominal - harus)}). Periksa sebelum menerima.</div>` : ""; })() : ""}</div>
    ${k.status === "tunggu" ? `${k.jenis === "spp" ? `<div><label class="redup" style="font-size:12px;font-weight:700">Masuk ke Akun Kas</label><select id="byw-akun" class="input" style="width:100%">${akun.length ? akun.map((a) => `<option value="${a.id}" ${a.jenis !== "tunai" ? "selected" : ""}>${_bwE(a.nama)}</option>`).join("") : `<option value="">(memuat akun kas…)</option>`}</select></div>`
        : `<div style="font-size:13px;background:#fffbeb;border-radius:10px;padding:10px">👛 Uang saku adalah titipan santri, bukan pemasukan sekolah, jadi <b>tidak dicatat di Kas Bendahara</b>. Setelah diterima, tambahkan saldonya di aplikasi Kesantrian (menu Uang Saku).</div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" style="flex:1" onclick="bywTerima('${id}')">✅ Terima</button><button class="btn btn-outline" style="flex:1;color:#b91c1c" onclick="bywTolakForm('${id}')">✖️ Tolak</button></div><div id="byw-tolak"></div>`
      : `<div style="font-size:13px">${k.status === "terima" ? `✅ Diterima ${_bwTgl(k.tk)} oleh ${_bwE(k.oleh)} · Kuitansi <b>${_bwE(k.kuitansi)}</b>${k.kas ? " · tercatat di Kas" : ""}<div style="margin-top:8px"><a class="btn btn-outline" href="/kuitansi?id=${encodeURIComponent(id)}${_bwRuang() !== "Pa" ? "&r=" + _bwRuang() : ""}" target="_blank" rel="noopener">🧾 Lihat / Cetak Kuitansi</a></div>` : `✖️ Ditolak oleh ${_bwE(k.oleh)}: ${_bwE(k.alasan)}`}</div>`}
  </div>`;
  openModal(`<h3 style="margin:0 0 12px">💳 Bukti Transfer Wali</h3>` + isi);
  if (k.status === "tunggu" && k.jenis === "spp" && !akun.length && typeof kasMuatMaster === "function") kasMuatMaster().then(() => { if (qs("byw-akun")) bywBuka(id); }).catch(() => {});
}
function bywSppSantri(sid) { return +(BYW.atur.spp.santri || {})[sid] || +BYW.atur.spp.bawaan || 0; }
function _bwNama() { const g = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId); return (g && g.nama) || (isAdmin() ? "Admin" : "Bendahara"); }
async function _bwNomorKuitansi(hari) {
  const awal = `KW/${hari.slice(0, 7).replace("-", "")}/`;
  const ada = Object.values(BYW.kirim).map((x) => x.kuitansi || "").filter((x) => x.startsWith(awal)).map((x) => +x.split("/").pop() || 0);
  return awal + String((ada.length ? Math.max(...ada) : 0) + 1).padStart(3, "0");
}
async function bywTerima(id) {
  const k = BYW.kirim[id]; if (!k || k.status !== "tunggu") return;
  const btn = event && event.target; if (btn) { btn.disabled = true; btn.textContent = "Menyimpan…"; }
  try {
    // baca ulang: cegah diterima dua kali oleh dua bendahara
    BYW.kirim = await _kvAmbil("bayar:kirim", {}); const kini = BYW.kirim[id];
    if (!kini || kini.status !== "tunggu") { closeModal(); toast("Bukti ini sudah diproses orang lain.", "warn"); return bywGambar(); }
    const hari = _bwHari();
    const kuitansi = await _bwNomorKuitansi(hari);
    let kasId = null;
    if (k.jenis === "spp") {
      if (typeof kasMuatMaster === "function" && !(KAS.kategori || []).length) await kasMuatMaster();
      const akunId = qs("byw-akun")?.value || ((KAS.akun || []).find((a) => a.jenis !== "tunai") || (KAS.akun || [])[0] || {}).id;
      if (!akunId && _bwRuang() === "Pa") throw new Error("Akun Kas belum ada. Buat dulu di menu Kas Bendahara.");
      if (akunId) {
      const kat = (KAS.kategori || []).find((c) => c.jenis === "masuk" && /spp/i.test(c.nama)) || (KAS.kategori || []).find((c) => c.jenis === "masuk");
      const ym = k.tgl.slice(0, 7), awal = `KM/${ym.replace("-", "")}/`;
      const { data: akhir } = await supa.from("kas_transaksi").select("nomor_bukti").like("nomor_bukti", awal + "%").order("nomor_bukti", { ascending: false }).limit(1);
      const urut = (akhir && akhir[0] ? +String(akhir[0].nomor_bukti).split("/").pop() || 0 : 0) + 1;
      const row = await kasSimpanTransaksiApi({ jenis: "masuk", tanggal: k.tgl, nominal: k.nominal, akun_id: akunId, akun_tujuan_id: null, kategori_id: kat ? kat.id : null,
        pihak: k.pengirim || ("Wali " + k.nama), keterangan: `${_bwLabel(k)} — ${k.nama} (${k.kelas}) · Portal Wali · ${kuitansi}`, metode: "Transfer",
        bukti_url: k.bukti || null, dicatat_oleh: STATE.guruId || null, dihapus: false, nomor_bukti: awal + String(urut).padStart(3, "0") });
      kasId = row && row.id;
      }
    }
    await _kvGabung("bayar:kirim", { [id]: { ...kini, status: "terima", tk: hari, oleh: _bwNama(), kuitansi, kas: kasId } });
    BYW.kirim[id] = { ...kini, status: "terima", tk: hari, oleh: _bwNama(), kuitansi, kas: kasId };
    closeModal(); toast(`Diterima · Kuitansi ${kuitansi}${kasId ? " · tercatat di Kas" : ""}`, "ok"); bywGambar();
  } catch (e) { console.error(e); toast("Gagal: " + (e.message || e), "err"); if (btn) { btn.disabled = false; btn.textContent = "✅ Terima"; } }
}
function bywTolakForm(id) {
  qs("byw-tolak").innerHTML = `<label class="redup" style="font-size:12px;font-weight:700">Alasan Ditolak (dibaca wali)</label><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${["Nominal tidak sesuai", "Foto bukti tidak jelas", "Dana belum masuk ke rekening", "Bukti ganda / sudah pernah dikirim"].map((a) => `<button class="btn btn-outline" style="padding:4px 10px;font-size:12px" onclick="qs('byw-alasan').value='${a}'">${a}</button>`).join("")}</div>
    <input id="byw-alasan" class="input" style="width:100%" maxlength="160" placeholder="Tulis alasan singkat"><button class="btn btn-primary" style="margin-top:8px;width:100%;background:#b91c1c" onclick="bywTolak('${id}')">Tolak Bukti Ini</button>`;
}
async function bywTolak(id) {
  const alasan = (qs("byw-alasan")?.value || "").trim(); if (!alasan) return toast("Isi alasan penolakan dulu.", "err");
  try { const kini = (await _kvAmbil("bayar:kirim", {}))[id]; if (!kini || kini.status !== "tunggu") { closeModal(); toast("Bukti ini sudah diproses orang lain.", "warn"); return renderBayarWaliInit(); }
    await _kvGabung("bayar:kirim", { [id]: { ...kini, status: "tolak", alasan, oleh: _bwNama(), tk: _bwHari() } }); BYW.kirim[id] = { ...BYW.kirim[id], status: "tolak", alasan, oleh: _bwNama() }; closeModal(); toast("Bukti ditolak. Wali melihat alasannya di Portal Wali.", "warn"); bywGambar(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}
// ── Status SPP per santri (dari kiriman yang diterima/dicek) ──
function _bwBulanTa() { const h = _bwHari(), y = +h.slice(0, 4), m = +h.slice(5, 7), a = m >= 7 ? y : y - 1; return [...Array(12)].map((_, i) => { const mm = ((6 + i) % 12) + 1; return `${mm >= 7 ? a : a + 1}-${String(mm).padStart(2, "0")}`; }).filter((b) => !BYW.atur.mulai || b >= BYW.atur.mulai); }
function bywGambarSpp(el) {
  const bulan = _bwBulanTa(), kini = _bwHari().slice(0, 7), st = {};
  Object.values(BYW.kirim).filter((k) => k.jenis === "spp" && k.status !== "tolak").forEach((k) => (k.bulan || []).forEach((b) => { const key = k.s + "|" + b; if (st[key] !== "lunas") st[key] = k.status === "terima" ? "lunas" : "tunggu"; }));
  for (const [key, v] of Object.entries(BYW.manual)) if (v) st[key] = "lunas tunai";
  const q = BYW.filter.toLowerCase(), daftar = BYW.siswa.filter((s) => !q || s.nama.toLowerCase().includes(q) || String(s.kelas).toLowerCase().includes(q));
  el.innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="input" style="flex:1;min-width:200px" placeholder="Cari nama atau kelas" value="${_bwE(BYW.filter)}" oninput="BYW.filter=this.value;clearTimeout(window._bwT);window._bwT=setTimeout(()=>{bywGambar();qs('byw-isi').querySelector('input').focus()},300)"></div>
    <p class="redup" style="font-size:12.5px;margin:8px 0">Hijau = lunas lewat Portal Wali · Kuning = bukti menunggu dicek · Merah = belum ada bukti. Ketuk kotak bulan untuk menandai <b>Lunas Tunai/Sebelumnya</b> (bergaris) bila dibayar langsung ke bendahara.</p>
    ${daftar.map((s) => `<div class="byw-baris"><div><b style="font-size:13.5px">${_bwE(s.nama)}</b><div class="redup" style="font-size:12px">${_bwE(s.kelas)} · ${_bwRp(bywSppSantri(s.id))}</div></div><div class="byw-grid">${bulan.map((b) => { const v = st[s.id + "|" + b] || (b <= kini ? "belum" : ""); return `<span class="${v}" title="${_bwBln(b)}" style="cursor:pointer" onclick="bywTandaiTunai('${s.id}','${b}')">${_BW_BLN[+b.slice(5) - 1]}</span>`; }).join("")}</div></div>`).join("")}</div>`;
}
async function bywTandaiTunai(sid, b) {
  const key = sid + "|" + b, ada = !!BYW.manual[key], s = BYW.siswa.find((x) => x.id === sid) || {};
  const lewatPortal = Object.values(BYW.kirim).some((k) => k.s === sid && k.status === "terima" && (k.bulan || []).includes(b));
  if (lewatPortal) return toast("Bulan ini sudah lunas lewat Portal Wali (ada kuitansinya).", "warn");
  const ok = await konfirmasiTema(ada ? `Batalkan tanda lunas tunai SPP ${_bwBln(b)} untuk ${s.nama}?` : `Tandai SPP ${_bwBln(b)} ${s.nama} sudah lunas (dibayar tunai/sebelumnya)? Pastikan uangnya sudah tercatat di Kas Bendahara.`, { judul: "Status SPP", teksOk: ada ? "Batalkan" : "Tandai Lunas" });
  if (!ok) return;
  try { await _kvGabung("bayar:manual", { [key]: ada ? null : { oleh: _bwNama(), t: Date.now() } }); if (ada) delete BYW.manual[key]; else BYW.manual[key] = { oleh: _bwNama(), t: Date.now() }; bywGambar(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}
// ── Pengaturan: rekening, besaran SPP per santri, bulan mulai ──
function bywGambarAtur(el) {
  const a = BYW.atur, rek = (k, l) => `<div style="display:grid;grid-template-columns:110px 1fr 1fr;gap:8px;margin-bottom:8px"><input class="input" id="byw-${k}-bank" value="${_bwE(a.rekening[k].bank)}" placeholder="Bank"><input class="input" id="byw-${k}-nomor" value="${_bwE(a.rekening[k].nomor)}" placeholder="Nomor rekening ${l}" inputmode="numeric"><input class="input" id="byw-${k}-nama" value="${_bwE(a.rekening[k].nama)}" placeholder="Atas nama"></div>`;
  const pilihan = [850000, 950000, 1050000];
  el.innerHTML = `<div class="card"><h3 style="margin-top:0">🏦 Rekening Pembayaran (tampil di Portal Wali)</h3>
    <label class="redup" style="font-size:12px;font-weight:700">SPP</label>${rek("spp", "SPP")}<label class="redup" style="font-size:12px;font-weight:700">Uang Saku</label>${rek("saku", "uang saku")}
    <p class="redup" style="font-size:12.5px">Isian awal diambil dari halaman PSB Putra. Ubah bila rekening uang saku berbeda.</p></div>
    <div class="card"><h3 style="margin-top:0">🎓 Besaran SPP</h3>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label>SPP bawaan <input class="input" id="byw-bawaan" style="width:140px" inputmode="numeric" value="${formatRibuan(a.spp.bawaan)}" oninput="this.value=formatRibuan(parseRibuan(this.value))"></label>
      <label>Mulai dicatat dari bulan <input class="input" id="byw-mulai" type="month" value="${_bwE(a.mulai)}"></label></div>
    <p class="redup" style="font-size:12.5px">Pilih besaran per santri (Pilihan 1/2/3 dari PSB). Kosong = SPP bawaan. Bulan sebelum "mulai dicatat" tidak ditampilkan ke wali.</p>
    ${BYW.siswa.map((s) => { const v = +(a.spp.santri || {})[s.id] || 0; return `<div class="byw-baris"><div><b style="font-size:13.5px">${_bwE(s.nama)}</b><div class="redup" style="font-size:12px">${_bwE(s.kelas)}</div></div><select class="input byw-spp" data-id="${s.id}" style="max-width:220px"><option value="">Bawaan</option>${pilihan.map((p, i) => `<option value="${p}" ${v === p ? "selected" : ""}>Pilihan ${i + 1} · ${_bwRp(p)}</option>`).join("")}${v && !pilihan.includes(v) ? `<option value="${v}" selected>${_bwRp(v)}</option>` : ""}</select></div>`; }).join("")}
    <button class="btn btn-primary" style="margin-top:12px" onclick="bywSimpanAtur()">💾 Simpan Pengaturan</button></div>`;
}
async function bywSimpanAtur() {
  const r = (k) => ({ bank: qs(`byw-${k}-bank`).value.trim(), nomor: qs(`byw-${k}-nomor`).value.replace(/[^\d]/g, ""), nama: qs(`byw-${k}-nama`).value.trim() });
  const santri = {}; document.querySelectorAll(".byw-spp").forEach((x) => { santri[x.dataset.id] = x.value ? +x.value : null; });
  const pot = { rekening: { spp: r("spp"), saku: r("saku") }, spp: { bawaan: parseRibuan(qs("byw-bawaan").value) || 0, santri }, mulai: qs("byw-mulai").value || "" };
  try { await _kvGabung("bayar:atur", pot); toast("Pengaturan pembayaran tersimpan.", "ok"); renderBayarWaliInit(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
