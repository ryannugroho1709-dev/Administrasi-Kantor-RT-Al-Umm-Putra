// ============================================================
//  PORTAL SANTRI (admin, per ruang) — menu "Portal Santri"
//  Halaman santri: /portal?r=<ruang> (portal.html + functions/api/portal.js).
//  Data (kuliah_pengaturan ruang aktif, selalu digabung lewat _kvGabung):
//    portal:akun  (status masuk, sidik jari; Reset PIN = h:null & v+1 → semua HP santri itu keluar)
//    muroj:rekap  (poin, streak) · muroj:h:<tgl> (tantangan harian) · portal:atur (jam tutup)
// ============================================================
const PSA = { tab: "santri", akun: {}, rekap: {}, hari: {}, atur: {}, mtb: {}, siswa: [], kelas: "" };
const _psaBit = (m) => { let n = 0; for (let i = 0; i < 12; i++) if (m & (1 << i)) n++; return n; };
const _psaE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const PSA_DOMAIN = "https://pkbm.al-umm.or.id";
const _psaRuang = () => STATE.ruang || "Pa";
const _psaNamaRuang = () => ({ A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" }[_psaRuang()] || "");
const _psaLink = () => `${PSA_DOMAIN}/portal?r=${_psaRuang()}`;
const _psaHari = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
async function _psaKv(k) { const { data } = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", k).maybeSingle(); return (data && data.nilai) || {}; }

async function renderPortalSantriInit() {
  const root = qs("portal-santri-root"); if (!root) return;
  root.innerHTML = loadingHTML();
  try {
    const [akun, rekap, hari, atur, mtb, kelas, siswa] = await Promise.all([_psaKv("portal:akun"), _psaKv("muroj:rekap"), _psaKv("muroj:h:" + _psaHari()), _psaKv("portal:atur"), _psaKv("mutabaah:" + _psaHari().slice(0, 7)),
      supa.from("kelas").select("id,nama_kelas"), supa.from("siswa").select("id,nama,kelas_id,status_aktif").order("nama")]);
    const nk = Object.fromEntries((kelas.data || []).map((k) => [k.id, k.nama_kelas]));
    Object.assign(PSA, { akun, rekap, hari, atur, mtb, siswa: (siswa.data || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => ({ ...s, kelas: nk[s.kelas_id] })) });
    psaGambar();
  } catch (e) { root.innerHTML = `<div class="card empty-state">Gagal memuat: ${_psaE(e.message)}</div>`; }
}
function psaGambar() {
  const root = qs("portal-santri-root"), s = PSA.siswa, hariIni = new Set(Object.keys(PSA.hari).map((k) => k.split("|")[0]));
  const masuk = s.filter((x) => PSA.akun[x.id] && PSA.akun[x.id].h).length, main = s.filter((x) => hariIni.has(x.id)).length, sidik = s.filter((x) => ((PSA.akun[x.id] || {}).sj || []).length).length;
  const kelasList = [...new Set(s.map((x) => x.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  root.innerHTML = `<div class="card" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">
      <div><div style="font-size:12px;color:var(--text-secondary)">Link Portal Santri ${_psaNamaRuang()}</div><div style="font-weight:800;font-size:15px;word-break:break-all">${_psaLink()}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="psaSalin()">📋 Salin Link</button><button class="btn btn-outline" onclick="psaBagikan()">💬 Bagikan WA</button><a class="btn btn-accent" href="/portal?r=${_psaRuang()}" target="_blank" rel="noopener">👁️ Lihat Portal</a></div></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0">
      ${[["Sudah Masuk", masuk, s.length], ["Murojaah Hari Ini", main, s.length], ["Sidik Jari Aktif", sidik, masuk]].map(([n, a, b]) => `<div class="card" style="margin:0"><div style="font-size:12px;color:var(--text-secondary)">${n}</div><div style="font-size:24px;font-weight:800">${a}<span style="font-size:13px;color:var(--text-secondary)"> / ${b}</span></div></div>`).join("")}</div>
    <div class="pwl-tab">${[["santri", "🎓 Santri"], ["atur", "⏰ Jam Buka"]].map(([k, l]) => `<button class="${PSA.tab === k ? "on" : ""}" onclick="PSA.tab='${k}';psaGambar()">${l}</button>`).join("")}</div>
    ${PSA.tab === "atur" ? psaHtmlAtur() : `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><select class="form-control" style="max-width:200px" onchange="PSA.kelas=this.value;psaGambar()"><option value="">Semua Kelas</option>${kelasList.map((k) => `<option ${PSA.kelas === k ? "selected" : ""}>${_psaE(k)}</option>`).join("")}</select>
      <button class="btn btn-outline" onclick="psaSalinBelum()">📋 Salin Daftar Belum Murojaah Hari Ini</button></div>
      <div style="overflow-x:auto"><table class="table"><thead><tr><th>Nama</th><th>Kelas</th><th>Status</th><th>Hari Ini</th><th style="text-align:right">Poin</th><th>Streak</th><th>Juz Tuntas</th><th title="Berapa kali keluar aplikasi saat murojaah">Keluar Aplikasi</th><th title="Mutaba'ah bulan ini: hari terisi · rata-rata amal (dari 12)">Mutaba'ah</th><th></th></tr></thead><tbody>
      ${s.filter((x) => !PSA.kelas || x.kelas === PSA.kelas).map((x) => { const a = PSA.akun[x.id] || {}, r = PSA.rekap[x.id] || {}; return `<tr><td>${_psaE(x.nama)}</td><td>${_psaE(x.kelas)}</td>
        <td>${a.h ? `<span style="color:#16a34a;font-weight:700">Aktif</span>${(a.sj || []).length ? " · Sidik Jari" : ""}${a.kunci && a.kunci > Date.now() ? ' · <span style="color:#dc2626">Terkunci</span>' : ""}` : '<span style="color:var(--text-secondary)">Belum Masuk</span>'}</td>
        <td>${hariIni.has(x.id) ? "✅" : "—"}</td><td style="text-align:right">${Number(r.p || 0).toLocaleString("id-ID")}</td><td>${r.s || 0}</td><td>${(r.lj || []).length}/30</td><td>${r.kk ? `<span style="color:#dc2626;font-weight:700">${r.kk}x</span>` : "0"}</td><td>${(() => { const v = Object.values(PSA.mtb[x.id] || {}).filter(Boolean); return v.length ? `${v.length} hari · ${Math.round(v.reduce((a, m) => a + _psaBit(m), 0) / v.length)}/12` : "—"; })()}</td>
        <td>${a.h || a.kunci ? `<button class="btn btn-sm btn-outline" onclick="psaReset('${x.id}')">Reset PIN</button>` : ""}</td></tr>`; }).join("")}</tbody></table></div></div>`}`;
}
function psaHtmlAtur() {
  const t = PSA.atur.tutup || [["21:00", "04:00"]], H = ["Ahd", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  return `<div class="card"><p style="margin-top:0;font-size:13px;color:var(--text-secondary)">Di jam ini portal santri tertutup (tampil "Portal Sedang Istirahat") dan hasil murojaah tidak disimpan. Hari kosong = berlaku setiap hari.</p>
    <div id="psa-jam">${t.map((x, i) => `<div class="psa-baris" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;padding:10px;border:1px solid var(--border);border-radius:12px">
      <input type="time" class="form-control" style="max-width:130px" value="${x[0]}"> s.d. <input type="time" class="form-control" style="max-width:130px" value="${x[1]}">
      <span style="display:flex;gap:4px;flex-wrap:wrap">${H.map((h, d) => `<label style="font-size:12px;display:flex;gap:2px;align-items:center"><input type="checkbox" value="${d}" ${Array.isArray(x[2]) && x[2].includes(d) ? "checked" : ""}>${h}</label>`).join("")}</span>
      <button class="btn btn-sm btn-outline" onclick="this.closest('.psa-baris').remove()">Hapus</button></div>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" onclick="psaTambahJam()">➕ Tambah Jam Tutup</button><button class="btn btn-accent" onclick="psaSimpanAtur()">💾 Simpan</button></div>
    <p style="font-size:12px;color:var(--text-secondary);margin-bottom:0">Contoh: 21:00–04:00 (malam, setiap hari) dan 07:30–12:00 Sen–Kam (jam pelajaran).</p></div>`;
}
function psaTambahJam() { PSA.atur = { ...PSA.atur, tutup: [...psaBacaJam(), ["07:30", "12:00", [1, 2, 3, 4]]] }; psaGambar(); }
function psaBacaJam() { return [...document.querySelectorAll("#psa-jam .psa-baris")].map((b) => { const i = b.querySelectorAll('input[type="time"]'), hari = [...b.querySelectorAll('input[type="checkbox"]:checked')].map((c) => +c.value); return hari.length ? [i[0].value, i[1].value, hari] : [i[0].value, i[1].value]; }).filter((x) => x[0] && x[1]); }
async function psaSimpanAtur() {
  try { const tutup = psaBacaJam(); await _kvGabung("portal:atur", { tutup }); PSA.atur.tutup = tutup; toast("Jam buka portal disimpan", "success"); psaGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
async function psaReset(id) {
  const x = PSA.siswa.find((s) => s.id === id); if (!x) return;
  const ok = await konfirmasiTema(`PIN ${x.nama} akan dihapus dan semua HP yang memakai akun ini otomatis keluar (sidik jari ikut dihapus).\n\nSantri lalu masuk lagi dengan tanggal lahir dan membuat PIN baru. Poin dan klasemen tetap aman.`, { judul: "Reset PIN Santri", ikon: "🔑", teksYa: "Ya, Reset PIN" });
  if (!ok) return;
  try {
    const terbaru = await _psaKv("portal:akun"), a = terbaru[id] || {};
    await _kvGabung("portal:akun", { [id]: { ...a, h: null, v: (a.v || 0) + 1, gagal: 0, kunci: null, sj: [] } });
    PSA.akun = { ...terbaru, [id]: { ...a, h: null, v: (a.v || 0) + 1, sj: [] } }; toast("PIN " + x.nama + " sudah di-reset", "success"); psaGambar();
  } catch (e) { toast("Gagal reset: " + e.message, "error"); }
}
function psaSalin() { navigator.clipboard.writeText(_psaLink()).then(() => toast("Link disalin", "success")).catch(() => toast(_psaLink())); }
function psaBagikan() {
  const teks = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nAlhamdulillah, PKBM Al Umm Barabai membuka *Portal Santri* ${_psaNamaRuang()}: murojaah hafalan 30 juz dengan suara qari, tantangan harian, klasemen, kehadiran, dan layanan konsultasi.\n\nCara masuk:\n1. Buka ${_psaLink()}\n2. Pilih kelas dan nama\n3. Isi tanggal lahir\n4. Buat PIN 4 sampai 8 angka (rahasiakan)\n\nKalau lupa PIN atau tanggal lahir tidak cocok, tekan tombol Lapor Kendala di halaman masuk.\n\nJazakumullahu khairan.`;
  window.open("https://wa.me/?text=" + encodeURIComponent(teks), "_blank");
}
function psaSalinBelum() {
  const sudah = new Set(Object.keys(PSA.hari).map((k) => k.split("|")[0]));
  const belum = PSA.siswa.filter((x) => (!PSA.kelas || x.kelas === PSA.kelas) && !sudah.has(x.id));
  const teks = `Santri yang belum murojaah hari ini (${_psaHari()})${PSA.kelas ? " · " + PSA.kelas : ""}:\n` + belum.map((x, i) => `${i + 1}. ${x.nama} (${x.kelas})`).join("\n");
  navigator.clipboard.writeText(teks).then(() => toast(`${belum.length} nama disalin`, "success")).catch(() => toast("Gagal menyalin", "error"));
}
