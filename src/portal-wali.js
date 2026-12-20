// ============================================================
//  PORTAL WALI SANTRI (admin) — tab: Tautan Pribadi · Pengumuman · Survei
//  Halaman wali: /wali (wali.html + functions/api/wali.js). Survei: src/survei-wali.js.
//  Pengumuman & tanda terkirim: kuliah_pengaturan ruang Pa kunci "wali:info" (p:<id>, k:<siswaId>) — selalu digabung.
// ============================================================
const PWL = { tab: "tautan", data: null, info: {}, siswa: {}, kelas: "", kunciBaru: "" };
const _pwE = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s ?? "")) : String(s ?? ""));
const _pwNoWa = (n) => { let d = String(n || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "62" + d.slice(1); if (d.startsWith("8")) d = "62" + d; return d.length >= 10 ? d : ""; };

async function renderPortalWaliInit() {
  const root = qs("portal-wali-root"); if (!root) return;
  if (!(typeof isAdmin === "function" && isAdmin())) { root.innerHTML = `<div class="card empty-state">🔒 Portal Wali Santri khusus admin.</div>`; return; }
  const pa = _pwR() === "Pa"; if (!pa && (PWL.tab === "asrama" || PWL.tab === "survei" || PWL.tab === "keluarga")) PWL.tab = "tautan"; // asrama (Kesantrian) & survei SMA baru untuk Putra
  root.innerHTML = `<div class="pwl-tab">${[["tautan", "🔒 Tautan Pribadi"], ...(pa ? [["asrama", "🏠 Sambungan Asrama"], ["keluarga", "👨‍👩‍👧‍👦 Keluarga"]] : []), ["pengumuman", "📢 Pengumuman"], ...(pa ? [["survei", "🗳️ Survei"]] : [])].map(([k, l]) => `<button class="${PWL.tab === k ? "on" : ""}" onclick="pwlKeTab('${k}')">${l}</button>`).join("")}
    <a class="btn btn-outline" style="margin-left:auto;padding:6px 12px;font-size:12px" href="/wali${_pwR() !== "Pa" ? "?r=" + _pwR() : ""}" target="_blank" rel="noopener">👁️ Lihat Portal</a></div><div id="pwl-isi"></div><div id="survei-wali-root"></div>`;
  if (PWL.tab === "survei") { qs("pwl-isi").innerHTML = ""; return renderSurveiWaliInit(); }
  qs("pwl-isi").innerHTML = loadingHTML();
  if (PWL.tab === "asrama") return pwlAsrama();
  if (PWL.tab === "keluarga") return pwlKeluarga();
  try { await pwlMuat(); PWL.tab === "tautan" ? pwlGambarTautan() : pwlGambarPengumuman(); }
  catch (e) { console.error(e); qs("pwl-isi").innerHTML = `<div class="card empty-state">Gagal memuat: ${_pwE(e.message)}</div>`; }
}
function pwlKeTab(k) { PWL.tab = k; renderPortalWaliInit(); }
async function pwlMuat() {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const [r, info, sw] = await Promise.all([
    fetch("/api/wali?tautan=1&r=" + _pwR(), { headers: tok ? { Authorization: "Bearer " + tok } : {} }).then((x) => x.json()).catch(() => ({ ok: false, galat: "Server tidak membalas" })),
    supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "wali:info").maybeSingle(),
    supa.from("siswa").select("id,nama_ayah,nama_ibu,no_wa_ayah,no_wa_ibu"),
  ]);
  PWL.data = r; PWL.info = (info.data && info.data.nilai) || {};
  PWL.siswa = Object.fromEntries((sw.data || []).map((s) => [s.id, s]));
}
const PWL_DOMAIN = "https://pkbm.al-umm.or.id"; // domain resmi untuk tautan yang dibagikan ke wali
// Portal Wali semua jenjang: tautan membawa ruang (?r=A|Pi); Putra tanpa r supaya tautan lama tetap berlaku
const _pwR = () => STATE.ruang || "Pa";
const _pwRq = () => (_pwR() === "Pa" ? "" : "r=" + _pwR());
const pwlUrl = (s) => `${PWL_DOMAIN}/wali?${_pwRq() ? _pwRq() + "&" : ""}w=${s.id}.${s.kode}`;
function pwlPesan(s, untuk) {
  const x = PWL.siswa[s.id] || {}, nama = untuk === "Ayah" ? x.nama_ayah : x.nama_ibu;
  const survei = typeof svwAtur === "function" && String(s.kelas).toLowerCase() === String(svwAtur().kelas).toLowerCase();
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. ${untuk === "Ayah" ? "Bapak" : "Ibu"}${nama ? " " + nama : ""}, wali dari ananda ${s.nama} (${s.kelas}).\n\nBerikut tautan pribadi Portal Wali Santri PKBM Al Umm Barabai khusus untuk ananda ${s.nama}:\n${pwlUrl(s)}\n\nDi portal ini ${untuk === "Ayah" ? "Bapak" : "Ibu"} dapat melihat pengumuman, kalender akademik, jadwal ujian, dan kehadiran ananda${survei ? ", serta mengisi Survei Kelanjutan ke Jenjang SMA (Tahap I)" : ""}.\n\nMohon tautan ini disimpan dan tidak dibagikan kepada orang lain, karena berisi data ananda.\n\nJazakumullahu khairan.\nPKBM Al Umm Barabai (Paket B & C Putra)`;
}
function pwlGambarTautan() {
  const d = PWL.data, el = qs("pwl-isi");
  if (!d || !d.ok) { el.innerHTML = `<div class="card empty-state">Daftar tautan belum bisa dimuat: ${_pwE((d && d.galat) || "")}. Pastikan Anda masuk dengan akun admin (Ryan Nugroho).</div>`; return; }
  const kelasList = [...new Set(d.santri.map((s) => s.kelas))].sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0));
  if (!PWL.kelas || !kelasList.includes(PWL.kelas)) PWL.kelas = kelasList.find((k) => /\b9\b/.test(k)) || kelasList[0] || "";
  const list = d.santri.filter((s) => s.kelas === PWL.kelas);
  const terkirim = (s) => PWL.info["k:" + s.id] || {};
  const nKirim = list.filter((s) => terkirim(s).Ayah || terkirim(s).Ibu).length;
  let h = "";
  if (!d.kunciSendiri) h += `<div class="card pwl-kunci"><h3>🔑 Langkah Pertama: Pasang Kunci Tautan</h3>
    <p>Tautan pribadi dibuat dari sebuah <b>kunci rahasia</b>. Pasang kunci ini <b>sebelum</b> mengirim tautan ke wali. Kalau kunci dipasang setelah tautan terkirim, tautan lama tidak berlaku lagi.</p>
    <ol><li>Tekan <b>Buat Kunci</b>, lalu <b>Salin</b>.</li><li>Buka Cloudflare → <b>Workers &amp; Pages</b> → <b>aplikasigurukelasrtputra</b> → <b>Settings</b> → <b>Variables and Secrets</b> → <b>Add</b>.</li><li>Pilih jenis <b>Secret</b>, isi nama <code>WALI_KUNCI</code>, tempel kunci di kolom nilai, lalu <b>Save</b>.</li><li>Kabari admin aplikasi supaya dipasang ulang. Setelah itu, peringatan ini hilang dan tombol Kirim aktif.</li></ol>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><input id="pwl-kunci" class="input" readonly value="${_pwE(PWL.kunciBaru)}" placeholder="Tekan Buat Kunci" style="flex:1;min-width:200px;font-family:monospace"/><button class="btn btn-accent" onclick="pwlBuatKunci()">🎲 Buat Kunci</button><button class="btn btn-outline" onclick="pwlSalin(qs('pwl-kunci').value,'Kunci disalin — tempel di Cloudflare')">📋 Salin</button></div>
    <small>Kunci dibuat di HP/komputer ini saja dan tidak dikirim ke mana pun. Simpan baik-baik.</small></div>`;
  h += `<div class="card pwl-cara"><details ${d.kunciSendiri ? "" : "open"}><summary><b>📖 Cara Membagikan Tautan Pribadi</b></summary><ol>
    <li>Pilih kelas di bawah.</li><li>Tekan <b>Kirim ke Ayah</b> atau <b>Kirim ke Ibu</b>. WhatsApp terbuka dengan nomor orang tua dan pesan yang sudah berisi tautan khusus ananda.</li><li>Di WhatsApp tekan <b>Kirim</b> ➤, lalu kembali ke aplikasi. Santri itu otomatis bertanda ✓ terkirim.</li><li>Ulangi untuk santri berikutnya. Kalau nomor WA belum ada, tekan <b>Salin</b> dan kirim manual, atau lengkapi nomornya di Data Siswa.</li>
    <li>Wali cukup membuka tautan itu sekali. Portal akan mengingat HP-nya.</li></ol>
    <p style="margin:6px 0 0">⚠️ Setiap tautan berbeda untuk tiap santri. <b>Jangan kirim tautan pribadi ke grup.</b> Untuk grup, pakai tautan umum <b>${PWL_DOMAIN}/wali${_pwRq() ? "?" + _pwRq() : ""}</b>; wali masuk dengan tanggal lahir ananda.</p></details></div>`;
  h += `<div class="card"><div class="pwl-kepala"><div class="chip-baris">${kelasList.map((k) => `<button class="${PWL.kelas === k ? "on" : ""}" onclick="PWL.kelas='${_pwE(k)}';pwlGambarTautan()">${_pwE(k)}</button>`).join("")}</div><span class="pwl-hitung">✓ ${nKirim}/${list.length} terkirim</span>${d.kunciSendiri && nKirim < list.length ? `<button class="btn btn-accent" onclick="pwlBerurutan()">▶ Kirim Berurutan (${list.length - nKirim} belum)</button>` : ""}</div>
    <div class="pwl-daftar">${list.map((s) => { const x = PWL.siswa[s.id] || {}, tk = terkirim(s); const tb = (u, no) => { const n = _pwNoWa(no); return n && d.kunciSendiri ? `<a class="btn ${tk[u] ? "btn-outline" : "btn-accent"}" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(pwlPesan(s, u))}" onclick="pwlTandai('${s.id}','${u}')">${tk[u] ? "✓ " : ""}Kirim ke ${u}</a>` : `<span class="btn btn-outline pwl-mati" title="${n ? "Pasang kunci tautan dulu" : "Nomor WA " + u + " belum ada di Data Siswa"}">${u}: ${n ? "🔒" : "tanpa nomor"}</span>`; };
      return `<div class="pwl-baris"><div><b>${_pwE(s.nama)}${s.pin ? ' <span title="Wali sudah membuat PIN" style="font-size:11px;font-weight:700;color:#15803d;background:#dcfce7;border-radius:99px;padding:1px 8px">PIN ✓</span>' : ""}</b><small>${x.nama_ayah ? "Ayah: " + _pwE(x.nama_ayah) : ""}${x.nama_ibu ? " · Ibu: " + _pwE(x.nama_ibu) : ""}</small></div><div class="pwl-aksi">${tb("Ayah", x.no_wa_ayah)}${tb("Ibu", x.no_wa_ibu)}${d.kunciSendiri ? `<button class="btn btn-outline" onclick="pwlSalinPesan('${s.id}')">📋 Salin</button>` : ""}${s.pin ? `<button class="btn btn-outline" onclick="pwlAkunWali('${s.id}','resetPin')" title="Wali lupa PIN: PIN dihapus, semua HP wali keluar, tautan tetap">🔑 Reset PIN</button>` : ""}${d.kunciSendiri ? `<button class="btn btn-outline" style="color:#dc2626" onclick="pwlAkunWali('${s.id}','cabut')" title="Tautan lama tidak berlaku lagi (mis. HP wali hilang). Kirim tautan baru sesudahnya.">⛔ Cabut</button>` : ""}</div></div>`; }).join("") || '<div class="empty-state">Belum ada santri.</div>'}</div></div>`;
  qs("pwl-isi").innerHTML = h;
}
// ── Kirim Berurutan: satu santri per layar → tekan Kirim → WA terbuka → kembali → Berikutnya ──
function pwlBerurutan() {
  const sudah = (s) => { const t = PWL.info["k:" + s.id] || {}; return t.Ayah || t.Ibu; };
  PWL.antre = PWL.data.santri.filter((s) => s.kelas === PWL.kelas && !sudah(s)).map((s) => s.id);
  PWL.posisi = 0; PWL.kirimKini = {};
  pwlGambarBerurutan();
}
function pwlGambarBerurutan() {
  const id = PWL.antre[PWL.posisi], total = PWL.antre.length;
  if (!id) { openModal(`<h3>✅ Selesai</h3><p>Semua santri ${_pwE(PWL.kelas)} di antrean sudah diproses. Jazakumullahu khairan.</p><button class="btn btn-accent" style="width:100%" onclick="closeModal();pwlGambarTautan()">Tutup</button>`); return; }
  const s = PWL.data.santri.find((x) => x.id === id), x = PWL.siswa[id] || {}, kk = PWL.kirimKini;
  const tb = (u, no, nama) => { const n = _pwNoWa(no); return n ? `<a class="btn ${kk[u] ? "btn-outline" : "btn-accent"}" style="flex:1;justify-content:center;padding:12px;text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(pwlPesan(s, u))}" onclick="pwlKirimUrut('${id}','${u}')">${kk[u] ? "✓ Terkirim ke " : "Kirim ke "}${u}${nama ? "<br><small>" + _pwE(nama) + "</small>" : ""}</a>` : `<span class="btn btn-outline pwl-mati" style="flex:1;justify-content:center;padding:12px">${u}: tanpa nomor</span>`; };
  openModal(`<h3 style="margin-top:0">▶ Kirim Berurutan · ${_pwE(PWL.kelas)}</h3>
    <div style="height:8px;border-radius:99px;background:#e5e7eb;overflow:hidden;margin:6px 0 4px"><div style="height:100%;width:${Math.round((PWL.posisi / total) * 100)}%;background:linear-gradient(90deg,#0f766e,#10b981)"></div></div>
    <small style="color:var(--text-soft,#64748b)">Santri ${PWL.posisi + 1} dari ${total}</small>
    <div style="font-size:19px;font-weight:800;margin:14px 0 4px">${_pwE(s.nama)}</div>
    <p style="margin:0 0 12px;font-size:13px;color:var(--text-soft,#64748b)">Tekan tombol hijau → WhatsApp terbuka → tekan Kirim ➤ di WhatsApp → kembali ke sini → tekan Berikutnya.</p>
    <div style="display:flex;gap:8px">${tb("Ayah", x.no_wa_ayah, x.nama_ayah)}${tb("Ibu", x.no_wa_ibu, x.nama_ibu)}</div>
    <div style="display:flex;gap:8px;margin-top:14px">${PWL.posisi ? `<button class="btn btn-outline" onclick="pwlUrutGeser(-1)">◀ Sebelumnya</button>` : ""}<button class="btn ${kk.Ayah || kk.Ibu ? "btn-accent" : "btn-outline"}" style="flex:1" onclick="pwlUrutGeser(1)">${kk.Ayah || kk.Ibu ? "Berikutnya ▶" : "Lewati ▶"}</button></div>`);
}
function pwlKirimUrut(id, u) { PWL.kirimKini[u] = 1; pwlTandai(id, u, true); setTimeout(pwlGambarBerurutan, 400); }
function pwlUrutGeser(n) { PWL.posisi = Math.max(0, PWL.posisi + n); PWL.kirimKini = {}; pwlGambarBerurutan(); }
function pwlBuatKunci() {
  const abjad = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(40));
  PWL.kunciBaru = Array.from(b, (x) => abjad[x % abjad.length]).join("");
  qs("pwl-kunci").value = PWL.kunciBaru;
}
function pwlSalin(teks, pesan) { if (!teks) { toast("Belum ada yang disalin", "warn"); return; } navigator.clipboard.writeText(teks).then(() => toast(pesan || "Disalin", "ok")).catch(() => toast("Gagal menyalin — tekan lama lalu salin manual", "err")); }
function pwlSalinPesan(id) { const s = PWL.data.santri.find((x) => x.id === id); if (s) { pwlSalin(pwlPesan(s, "Ayah"), "Pesan berisi tautan disalin"); pwlTandai(id, "Salin"); } }
async function pwlTandai(id, untuk, diam) {
  const lama = PWL.info["k:" + id] || {}, baru = { ...lama, [untuk]: Date.now() };
  PWL.info["k:" + id] = baru;
  try { await _kvGabung("wali:info", { ["k:" + id]: baru }); } catch (e) { console.warn(e); }
  if (!diam) setTimeout(pwlGambarTautan, 300);
}
// ── Pengumuman ──
function pwlGambarPengumuman() {
  const list = Object.entries(PWL.info).filter(([k]) => k.startsWith("p:")).map(([k, v]) => ({ id: k, ...v })).sort((a, b) => (!!b.penting - !!a.penting) || (b.t - a.t));
  qs("pwl-isi").innerHTML = `<div class="card"><div class="pwl-kepala"><h3 style="margin:0">📢 Pengumuman untuk Wali Santri</h3><button class="btn btn-accent" onclick="pwlUbahPengumuman()">+ Tambah Pengumuman</button></div>
    ${list.map((p) => `<div class="pwl-peng ${p.penting ? "penting" : ""} ${p.sembunyi ? "sembunyi" : ""}"><div><b>${p.penting ? "⭐ " : ""}${_pwE(p.judul)}</b>${p.sembunyi ? ' <em class="pwl-tag">Disembunyikan</em>' : ""}<p>${_pwE(p.isi || "")}</p><small>${new Date(p.t).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</small></div>
      <div class="pwl-aksi"><button class="btn btn-outline" onclick="pwlUbahPengumuman('${p.id}')">Ubah</button><button class="btn btn-outline" onclick="pwlHapusPengumuman('${p.id}')">Hapus</button></div></div>`).join("") || '<div class="empty-state">Belum ada pengumuman. Pengumuman tampil di Beranda portal wali.</div>'}</div>`;
}
function pwlUbahPengumuman(id) {
  const p = (id && PWL.info[id]) || {};
  openModal(`<h3>${id ? "Ubah" : "Tambah"} Pengumuman</h3>
    <label class="label">Judul</label><input id="pwl-pj" class="input" maxlength="120" value="${_pwE(p.judul || "")}"/>
    <label class="label" style="margin-top:8px">Isi pengumuman</label><textarea id="pwl-pi" class="input" rows="6" style="width:100%">${_pwE(p.isi || "")}</textarea>
    <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="pwl-pp" ${p.penting ? "checked" : ""}/> ⭐ Penting (tampil paling atas)</label>
    <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="pwl-ps" ${p.sembunyi ? "checked" : ""}/> Sembunyikan dari wali</label>
    <button class="btn btn-accent" style="width:100%;margin-top:12px" onclick="pwlSimpanPengumuman('${id || ""}')">Simpan</button>`);
}
async function pwlSimpanPengumuman(id) {
  const judul = qs("pwl-pj").value.trim(); if (!judul) { toast("Isi judul pengumuman", "warn"); return; }
  const kunci = id || "p:" + Date.now().toString(36);
  const isi = { judul, isi: qs("pwl-pi").value.trim(), penting: qs("pwl-pp").checked, sembunyi: qs("pwl-ps").checked, t: (PWL.info[kunci] && PWL.info[kunci].t) || Date.now(), oleh: STATE.guruNama || "" };
  try { await _kvGabung("wali:info", { [kunci]: isi }); PWL.info[kunci] = isi; closeModal(); toast("Pengumuman tersimpan", "ok"); pwlGambarPengumuman(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function pwlHapusPengumuman(id) {
  if (!(await konfirmasiTema("Hapus pengumuman ini dari portal wali?", { ikon: "🗑️", judul: "Hapus Pengumuman" }))) return;
  try { await _kvGabung("wali:info", { [id]: null }); delete PWL.info[id]; toast("Pengumuman dihapus", "ok"); pwlGambarPengumuman(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── keamanan akun wali: Reset PIN (lupa PIN) & Cabut Tautan (HP hilang / tautan bocor) ──
async function pwlAkunWali(id, aksi) {
  const x = PWL.data.santri.find((s) => s.id === id); if (!x) return;
  const pesan = aksi === "cabut" ? `Tautan pribadi ${x.nama} yang lama akan MATI dan semua HP wali yang memakainya otomatis keluar. PIN juga dihapus.\n\nSesudah ini kirim tautan baru ke wali yang benar.` : `PIN wali ${x.nama} akan dihapus dan semua HP wali keluar. Wali membuka tautan yang sama lalu membuat PIN baru.`;
  if (!(await konfirmasiTema(pesan, { judul: aksi === "cabut" ? "Cabut Tautan Wali" : "Reset PIN Wali", ikon: aksi === "cabut" ? "⛔" : "🔑", teksYa: aksi === "cabut" ? "Ya, Cabut" : "Ya, Reset" }))) return;
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch("/api/wali", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify({ aksi, siswa: id, r: _pwR() }) }).then((y) => y.json());
    if (!r.ok) throw new Error(r.galat || "Gagal");
    x.pin = false; if (aksi === "cabut") { x.kode = r.kode; await pwlTandaiBatal(id); }
    toast(aksi === "cabut" ? "Tautan lama dicabut. Silakan kirim tautan baru." : "PIN wali sudah di-reset", "success"); pwlGambarTautan();
  } catch (e) { toast("Gagal: " + e.message, "error"); }
}
async function pwlTandaiBatal(id) { try { await _kvGabung("wali:info", { ["k:" + id]: null }); PWL.info["k:" + id] = null; } catch (e) {} }
// ── Sambungan Asrama: pasangan santri PKBM ↔ aplikasi Kesantrian + rapor asrama yang diterbitkan ──
const PWA = { d: null, ubah: {}, saring: "perlu" };
async function pwlAsrama() {
  const el = qs("pwl-isi");
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch("/api/wali?peta=1&r=Pa", { headers: tok ? { Authorization: "Bearer " + tok } : {} });
    PWA.d = r.headers.get("content-type")?.includes("json") ? await r.json() : { ok: false, galat: "Hanya bisa dibuka di situs online (pkbm.al-umm.or.id)" };
  } catch (e) { PWA.d = { ok: false, galat: e.message }; }
  PWA.ubah = {}; pwlGambarAsrama();
}
function _pwaPeriode() { const d = new Date(), y = d.getFullYear(), sek = d.getMonth() >= 6 ? y + "-1" : (y - 1) + "-2", l = []; let [a, b] = sek.split("-").map(Number); for (let i = 0; i < 4; i++) { l.push(a + "-" + b); if (b === 2) b = 1; else { b = 2; a--; } } return l; }
const _pwaLabel = (p) => { const [a, b] = p.split("-"); return (b === "1" ? "Ganjil " : "Genap ") + (b === "1" ? a + "/" + (+a + 1) : +a + "/" + (+a + 1)); };
function pwlGambarAsrama() {
  const d = PWA.d, el = qs("pwl-isi");
  if (!d || !d.ok) { el.innerHTML = `<div class="card empty-state">Belum bisa dimuat: ${_pwE((d && d.galat) || "")}</div>`; return; }
  const H = d.hasil, JN = { sah: ["✓ Disahkan", "#15803d", "#dcfce7"], pasti: ["Cocok (nama + tgl lahir)", "#0369a1", "#e0f2fe"], nama: ["Cocok (nama lengkap sama)", "#0369a1", "#e0f2fe"], belum: ["Belum ada pasangan", "#b91c1c", "#fee2e2"], hilang: ["Pasangan terhapus", "#b91c1c", "#fee2e2"] };
  const n = (j) => H.filter((x) => x.jenis === j).length, rasr = (d.atur && d.atur.rasr) || "";
  const tampil = H.filter((x) => PWA.saring === "semua" || (PWA.saring === "perlu" ? x.jenis !== "sah" : x.jenis === PWA.saring));
  el.innerHTML = `<div class="card"><h3 style="margin-top:0">🏠 Sambungan ke Aplikasi Kesantrian</h3>
    <p style="font-size:13px;color:var(--text-secondary);margin-top:0">Data asrama (hafalan, setoran, rapor asrama, pelanggaran, uang saku, kesehatan) di Portal Wali diambil dari aplikasi Kesantrian. Supaya tidak tertukar, setiap santri PKBM dipasangkan dengan santri di Kesantrian. Yang <b>cocok nama + tanggal lahir</b> langsung dipakai; yang lain baru tampil setelah <b>disahkan</b> di sini.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px">${["sah", "pasti", "nama", "belum"].map((j) => `<button class="card" style="margin:0;text-align:left;cursor:pointer;${PWA.saring === j ? "outline:2px solid " + JN[j][1] : ""}" onclick="PWA.saring='${j}';pwlGambarAsrama()"><div style="font-size:12px;color:${JN[j][1]};font-weight:700">${JN[j][0]}</div><div style="font-size:22px;font-weight:800">${n(j) + (j === "belum" ? n("hilang") : 0)}</div></button>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn btn-outline" onclick="PWA.saring='perlu';pwlGambarAsrama()">Perlu Diperiksa</button><button class="btn btn-outline" onclick="PWA.saring='semua';pwlGambarAsrama()">Semua (${H.length})</button>
      <button class="btn btn-accent" onclick="pwaSahkanCocok()">✓ Sahkan Semua yang Cocok (${n("pasti") + n("nama")})</button><button class="btn btn-accent" onclick="pwaSimpan()">💾 Simpan Perubahan${Object.keys(PWA.ubah).length ? " (" + Object.keys(PWA.ubah).length + ")" : ""}</button></div>
    <div>${tampil.map((x) => { const u = PWA.ubah[x.id], kid = u !== undefined ? (u ? u.kid : "") : x.kid || "", [lb, w, bg] = JN[x.jenis]; return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)"><div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${_pwE(x.nama)}</b><small style="color:var(--text-secondary)">${_pwE(x.kelas)} · <span style="color:${w};background:${bg};border-radius:99px;padding:0 7px;font-weight:700">${lb}</span></small></div>
      <select class="form-control" onchange="pwaPilih('${x.id}', this)"><option value="">— tidak dipasangkan —</option>${d.pilihan.map((p) => `<option value="${p.kid}" ${String(p.kid) === String(kid) ? "selected" : ""}>${_pwE(p.nama)}${p.kelas ? " · " + _pwE(p.kelas) : ""}${p.kamar ? " · " + _pwE(p.kamar) : ""}</option>`).join("")}</select></div>`; }).join("") || '<div class="empty-state" style="padding:16px">Tidak ada yang perlu diperiksa. Alhamdulillah.</div>'}</div></div>
    <div class="card"><h3 style="margin-top:0">📄 Rapor Asrama untuk Wali</h3><p style="font-size:13px;color:var(--text-secondary);margin-top:0">Rapor asrama baru tampil di Portal Wali setelah diterbitkan di sini, supaya wali tidak melihat rapor yang masih diisi musyrif.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="pwa-rasr" class="form-control" style="max-width:240px"><option value="">Belum diterbitkan</option>${_pwaPeriode().map((p) => `<option value="${p}" ${rasr === p ? "selected" : ""}>${_pwaLabel(p)}</option>`).join("")}</select><button class="btn btn-accent" onclick="pwaTerbit()">💾 Simpan</button>${rasr ? `<span style="font-size:13px;color:#15803d;font-weight:700">Terbit: ${_pwaLabel(rasr)}</span>` : ""}</div></div>`;
}
function pwaPilih(id, el) { const p = PWA.d.pilihan.find((x) => String(x.kid) === el.value); PWA.ubah[id] = p ? { kid: p.kid, nama: p.nama } : null; pwlGambarAsrama(); }
function pwaSahkanCocok() { PWA.d.hasil.filter((x) => (x.jenis === "pasti" || x.jenis === "nama") && x.kid != null).forEach((x) => { if (PWA.ubah[x.id] === undefined) PWA.ubah[x.id] = { kid: x.kid, nama: x.knama }; }); pwaSimpan(); }
async function _pwaKirim(isi) { const tok = typeof _arsipToken === "function" ? await _arsipToken() : null; const r = await fetch("/api/wali", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify(isi) }).then((y) => y.json()); if (!r.ok) throw new Error(r.galat || "Gagal"); }
async function pwaSimpan() {
  const n = Object.keys(PWA.ubah).length; if (!n) { toast("Belum ada perubahan", "warn"); return; }
  try { await _pwaKirim({ aksi: "simpanPeta", isi: PWA.ubah }); toast(n + " pasangan tersimpan", "success"); pwlAsrama(); } catch (e) { toast("Gagal menyimpan: " + e.message, "error"); }
}
async function pwaTerbit() { const v = qs("pwa-rasr").value; try { await _pwaKirim({ aksi: "atur", rasr: v }); PWA.d.atur = { ...(PWA.d.atur || {}), rasr: v }; toast(v ? "Rapor asrama " + _pwaLabel(v) + " terbit untuk wali" : "Rapor asrama ditarik dari Portal Wali", "success"); pwlGambarAsrama(); } catch (e) { toast("Gagal: " + e.message, "error"); } }

// ============================================================
//  KELUARGA — satu tautan orang tua untuk semua anaknya (Paket A, Putra, Putri). Khusus admin, data di ruang Pa.
//  Server: functions/_keluarga.js (kv "wali:keluarga"). Wali: /wali?f=<fid>.<kode> → satu PIN untuk semua anak.
// ============================================================
const PWK = { d: null, cari: "", form: null };
const _pwkJenjang = { A: "Paket A", Pa: "B&C Putra", Pi: "B&C Putri" };
const _pwkUrl = (k) => `${PWL_DOMAIN}/wali?f=${k.fid}.${k.kode}`;
async function _pwkApi(isi) {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const r = await fetch("/api/wali", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify(isi) }).then((y) => y.json()).catch(() => ({ ok: false, galat: "Server tidak membalas" }));
  if (!r.ok) throw new Error(r.galat || "Gagal");
  return r;
}
async function pwlKeluarga() {
  const el = qs("pwl-isi");
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    const r = await fetch("/api/wali?keluarga=1", { headers: tok ? { Authorization: "Bearer " + tok } : {} });
    PWK.d = r.headers.get("content-type")?.includes("json") ? await r.json() : { ok: false, galat: "Hanya bisa dibuka di situs online (pkbm.al-umm.or.id)" };
  } catch (e) { PWK.d = { ok: false, galat: e.message }; }
  pwkGambar();
}
const _pwkNamaAnak = (a) => { const s = (PWK.d.santri || []).find((x) => x.r === a.r && x.id === a.id); return s ? `${s.nama} · ${s.kelas || ""} · ${_pwkJenjang[a.r]}` : `(santri tidak aktif · ${_pwkJenjang[a.r]})`; };
function pwkGambar() {
  const el = qs("pwl-isi"), d = PWK.d;
  if (!d || !d.ok) { el.innerHTML = `<div class="card empty-state">Belum bisa dimuat: ${_pwE((d && d.galat) || "")}</div>`; return; }
  const q = PWK.cari.toLowerCase(), daftar = d.keluarga.filter((k) => !q || k.nama.toLowerCase().includes(q) || k.anak.some((a) => _pwkNamaAnak(a).toLowerCase().includes(q)));
  el.innerHTML = `<div class="card"><h3 style="margin-top:0">👨‍👩‍👧‍👦 Hubungan Keluarga</h3>
    <p style="font-size:13px;color:var(--text-secondary);margin-top:0">Satu tautan untuk orang tua yang anaknya lebih dari satu (boleh beda jenjang: Paket A, Putra, Putri). Orang tua membuat <b>satu PIN</b>, lalu semua anaknya tersimpan di HP. Data ini hanya terlihat oleh admin.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><input class="input" style="flex:1;min-width:180px" placeholder="Cari nama keluarga atau anak" value="${_pwE(PWK.cari)}" oninput="PWK.cari=this.value;pwkGambar();this.focus();this.setSelectionRange(this.value.length,this.value.length)"><button class="btn btn-accent" onclick="pwkForm()">➕ Tambah Keluarga</button><button class="btn btn-outline" onclick="pwkImpor()">📥 Impor Daftar Kakak-Beradik</button></div></div>
    ${daftar.length ? daftar.map((k) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap"><div><b style="font-size:14.5px">${_pwE(k.nama)}</b>
      <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${k.pin ? "🔐 PIN sudah dibuat" + (k.masuk ? " · terakhir masuk " + new Date(k.masuk).toLocaleDateString("id-ID") : "") : "Belum membuka tautan"}${k.wa ? " · WA " + _pwE(k.wa) : ""}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-ghost" onclick="pwkSalin('${k.fid}')">📋 Salin Tautan</button>${k.wa ? `<button class="btn btn-wa" onclick="pwkWa('${k.fid}')">💬 Kirim WA</button>` : ""}<button class="btn btn-outline" onclick="pwkForm('${k.fid}')">✏️ Ubah</button></div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${k.anak.map((a) => `<span class="badge badge-blue">${_pwE(_pwkNamaAnak(a))}</span>`).join("")}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;font-size:12px"><button class="btn btn-ghost" style="padding:6px 10px" onclick="pwkAksi('resetPinKeluarga','${k.fid}')">Reset PIN</button><button class="btn btn-ghost" style="padding:6px 10px" onclick="pwkAksi('cabutKeluarga','${k.fid}')">Cabut Tautan</button><button class="btn btn-ghost" style="padding:6px 10px;color:#b91c1c" onclick="pwkAksi('hapusKeluarga','${k.fid}')">Hapus</button></div></div>`).join("")
      : `<div class="card empty-state">${d.keluarga.length ? "Tidak ada yang cocok dengan pencarian." : "Belum ada data keluarga. Tekan Tambah Keluarga."}</div>`}`;
}
function pwkForm(fid) {
  const k = fid ? PWK.d.keluarga.find((x) => x.fid === fid) : null;
  PWK.form = { fid: fid || "", nama: k ? k.nama : "", wa: k ? k.wa : "", anak: k ? k.anak.map((a) => ({ ...a })) : [], cari: "" };
  pwkGambarForm();
}
function pwkGambarForm() {
  const F = PWK.form, q = F.cari.trim().toLowerCase();
  const pilih = q.length >= 2 ? PWK.d.santri.filter((s) => s.nama.toLowerCase().includes(q) && !F.anak.some((a) => a.r === s.r && a.id === s.id)).slice(0, 12) : [];
  openModal(`<h3>${F.fid ? "Ubah" : "Tambah"} Keluarga</h3>
    <label class="form-label">Nama Keluarga / Orang Tua</label><input id="pwk-nama" class="input" placeholder="Contoh: Keluarga Bapak Ahmad" value="${_pwE(F.nama)}" oninput="PWK.form.nama=this.value">
    <label class="form-label" style="margin-top:10px">No. WhatsApp Orang Tua (boleh kosong)</label><input id="pwk-wa" class="input" inputmode="tel" placeholder="08…" value="${_pwE(F.wa)}" oninput="PWK.form.wa=this.value">
    <label class="form-label" style="margin-top:10px">Anak (${F.anak.length})</label>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${F.anak.length ? F.anak.map((a, i) => `<span class="badge badge-blue" style="gap:6px">${_pwE(_pwkNamaAnak(a))}<b style="cursor:pointer" onclick="PWK.form.anak.splice(${i},1);pwkGambarForm()" aria-label="Lepas">✕</b></span>`).join("") : `<small style="color:var(--text-secondary)">Belum ada anak dipilih.</small>`}</div>
    <input id="pwk-cari" class="input" placeholder="Ketik nama anak (semua jenjang)…" value="${_pwE(F.cari)}" oninput="PWK.form.cari=this.value;pwkGambarForm()">
    <div style="max-height:220px;overflow:auto;margin-top:6px">${pilih.map((s) => `<button class="btn btn-ghost" style="display:flex;width:100%;justify-content:space-between;margin-bottom:4px" onclick="PWK.form.anak.push({r:'${s.r}',id:'${s.id}'});PWK.form.cari='';pwkGambarForm()"><span>${_pwE(s.nama)} · ${_pwE(s.kelas || "")}</span><small>${_pwkJenjang[s.r]}</small></button>`).join("") || (q.length >= 2 ? `<small style="color:var(--text-secondary)">Tidak ada nama yang cocok.</small>` : "")}</div>
    <button class="btn btn-accent" style="width:100%;margin-top:12px" onclick="pwkSimpan(this)">💾 Simpan</button>`);
  const c = qs("pwk-cari"); if (c && F.cari) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); }
}
async function pwkSimpan(btn) {
  const F = PWK.form; if (btn) { btn.disabled = true; btn.textContent = "Menyimpan…"; }
  try { await _pwkApi({ aksi: "simpanKeluarga", fid: F.fid, nama: F.nama, wa: F.wa, anak: F.anak }); closeModal(); toast("Data keluarga tersimpan", "ok"); pwlKeluarga(); }
  catch (e) { toast(e.message, "err"); if (btn) { btn.disabled = false; btn.textContent = "💾 Simpan"; } }
}
async function pwkAksi(aksi, fid) {
  const k = PWK.d.keluarga.find((x) => x.fid === fid); if (!k) return;
  const pesan = { resetPinKeluarga: `PIN keluarga "${k.nama}" dihapus. Orang tua membuat PIN baru saat membuka tautan yang sama.`, cabutKeluarga: `Tautan lama "${k.nama}" tidak bisa dipakai lagi. Kirim tautan baru setelah ini.`, hapusKeluarga: `Data keluarga "${k.nama}" dihapus. Akun Portal Wali setiap anak tetap ada.` }[aksi];
  if (!(await konfirmasiTema(pesan, { judul: { resetPinKeluarga: "Reset PIN Keluarga", cabutKeluarga: "Cabut Tautan Keluarga", hapusKeluarga: "Hapus Data Keluarga" }[aksi] }))) return;
  try { await _pwkApi({ aksi, fid }); toast("Selesai", "ok"); pwlKeluarga(); } catch (e) { toast(e.message, "err"); }
}
function _pwkTeks(k) {
  const anak = k.anak.map((a) => "- " + _pwkNamaAnak(a).split(" · ").slice(0, 2).join(" (") + ")").join("\n");
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nYth. Bapak/Ibu ${k.nama.replace(/^keluarga\s+/i, "")},\n\nBerikut tautan Portal Wali Santri PKBM Al Umm Barabai untuk putra-putri Bapak/Ibu:\n${anak}\n\n${_pwkUrl(k)}\n\nCukup buat satu PIN 6 angka, lalu semua anak bisa dilihat dari satu HP. Mohon tautan ini tidak dibagikan ke orang lain.\n\nJazakumullahu khairan.`;
}
function pwkSalin(fid) { const k = PWK.d.keluarga.find((x) => x.fid === fid); navigator.clipboard.writeText(_pwkTeks(k)).then(() => toast("Pesan & tautan disalin", "ok")).catch(() => toast("Gagal menyalin", "err")); }
function pwkWa(fid) { const k = PWK.d.keluarga.find((x) => x.fid === fid), no = _pwNoWa(k.wa); if (!no) return toast("Nomor WA belum benar", "err"); window.open(`https://wa.me/${no}?text=${encodeURIComponent(typeof waAmanKomputer === "function" ? waAmanKomputer(_pwkTeks(k)) : _pwkTeks(k))}`, "_blank", "noopener"); }

// ── Impor daftar kakak-beradik (tempel teks, mis. "1. Aiman 11 Aira 9"): nama panggilan + kelas dicocokkan ke santri semua jenjang,
//    admin memeriksa pilihan tiap anak, lalu setiap baris disimpan sebagai satu keluarga. Judul "... RT Putri" / "... Putra" membatasi jenjang baris di bawahnya.
const PWI = { teks: "", grup: [] };
const _pwiNorm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
const _pwiKls = (k) => parseInt(String(k || "").replace(/\D/g, ""), 10) || 0;
function pwkImpor() {
  openModal(`<h3>📥 Impor Daftar Kakak-Beradik</h3><p style="font-size:13px;color:var(--text-secondary);margin-top:0;line-height:1.6">Tempel daftar: satu keluarga per baris, nama panggilan diikuti kelasnya. Contoh: <b>1. Aiman 11 Aira 9</b>. Baris judul yang memuat kata <b>Putri</b> atau <b>Putra</b> membatasi pencarian baris di bawahnya ke jenjang itu.</p>
    <textarea id="pwi-teks" class="input" rows="10" style="width:100%" placeholder="1. Aiman 11 Aira 9">${_pwE(PWI.teks)}</textarea>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-accent" onclick="pwiCocokkan()">🔎 Cocokkan Nama</button></div><div id="pwi-hasil"></div>`, { lebar: true });
}
function pwiCocokkan() {
  PWI.teks = qs("pwi-teks").value; const santri = PWK.d.santri || [], sudah = new Set(PWK.d.keluarga.flatMap((k) => k.anak.map((a) => a.r + ":" + a.id)));
  let batas = null; PWI.grup = [];
  for (const baris of PWI.teks.split(/\n/)) {
    const b = baris.trim(); if (!b) continue;
    if (!/\d/.test(b.replace(/^\s*\d+[.)]\s*/, ""))) { batas = /putri/i.test(b) ? ["Pi"] : /putra/i.test(b) ? ["Pa"] : null; continue; }
    const isi = b.replace(/^\s*\d+[.)]\s*/, ""), anak = [], re = /([^\d]+?)\s*(\d{1,2})(?=\s|$)/g; let m;
    while ((m = re.exec(isi))) {
      const panggil = m[1].trim(), kls = +m[2], kata = _pwiNorm(panggil).split(" ").filter(Boolean);
      const calon = santri.filter((x) => (!batas || batas.includes(x.r)) && _pwiKls(x.kelas) === kls).map((x) => {
        const w = _pwiNorm(x.nama).split(" "), gabung = w.join("");
        const cocok = kata.every((k) => w.some((y) => y.startsWith(k) || (k.length > 3 && y.includes(k)))) || gabung.includes(kata.join(""));
        return cocok ? x : null; }).filter(Boolean);
      anak.push({ panggil, kls, calon, pilih: calon.length === 1 ? calon[0].r + ":" + calon[0].id : "" });
    }
    if (anak.length) PWI.grup.push({ baris: b, anak, batas });
  }
  pwiGambar(sudah);
}
function pwiGambar(sudah) {
  sudah = sudah || new Set(PWK.d.keluarga.flatMap((k) => k.anak.map((a) => a.r + ":" + a.id)));
  const santri = PWK.d.santri || [], opsiSemua = (a, g) => santri.filter((x) => (!g.batas || g.batas.includes(x.r)) && _pwiKls(x.kelas) === a.kls).sort((p, q) => p.nama.localeCompare(q.nama));
  const lengkap = PWI.grup.filter((g) => g.anak.every((a) => a.pilih)).length;
  qs("pwi-hasil").innerHTML = `<p style="font-size:13px;margin:12px 0 6px"><b>${PWI.grup.length} keluarga</b> terbaca · ${lengkap} sudah lengkap. Periksa nama di setiap pilihan. Yang belum cocok otomatis bisa dipilih dari santri kelas yang sama.</p>
    ${PWI.grup.map((g, gi) => `<div class="card" style="padding:10px 12px;margin-bottom:8px"><div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px">${_pwE(g.baris)}${g.batas ? " · hanya " + _pwkJenjang[g.batas[0]] : ""}</div>
      ${g.anak.map((a, ai) => { const daftar = a.calon.length ? a.calon.concat(opsiSemua(a, g).filter((x) => !a.calon.includes(x))) : opsiSemua(a, g); return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px"><span style="flex:0 0 130px;font-size:13px"><b>${_pwE(a.panggil)}</b> · kelas ${a.kls}</span>
        <select class="input" style="flex:1;min-width:200px;${a.pilih ? "" : "border-color:#f59e0b"}" onchange="PWI.grup[${gi}].anak[${ai}].pilih=this.value;pwiGambar()"><option value="">${a.calon.length ? "Pilih santri" : "Tidak ditemukan otomatis, pilih manual"}</option>${daftar.map((x) => `<option value="${x.r}:${x.id}" ${a.pilih === x.r + ":" + x.id ? "selected" : ""}>${_pwE(x.nama)} · ${_pwE(x.kelas)} · ${_pwkJenjang[x.r]}${a.calon.includes(x) ? "" : " (manual)"}</option>`).join("")}</select>
        ${a.pilih && sudah.has(a.pilih) ? '<small style="color:#d97706">Sudah ada di keluarga lain</small>' : ""}</div>`; }).join("")}</div>`).join("")}
    ${PWI.grup.length ? `<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px"><button class="btn btn-accent" onclick="pwiSimpan()" ${lengkap ? "" : "disabled"}>💾 Simpan ${lengkap} Keluarga Lengkap</button></div>` : ""}`;
}
async function pwiSimpan() {
  const siap = PWI.grup.filter((g) => g.anak.every((a) => a.pilih)), santri = PWK.d.santri || [];
  if (!(await konfirmasiTema(`${siap.length} keluarga akan disimpan. Keluarga yang masih ada anak belum dipilih dilewati. Nomor WA orang tua bisa diisi nanti lewat tombol Ubah.`, { judul: "Simpan Data Keluarga", ikon: "👨‍👩‍👧‍👦", teksYa: "Ya, Simpan" }))) return pwkImpor(), pwiGambar();
  let ok = 0, gagal = [];
  for (const g of siap) {
    const anak = g.anak.map((a) => { const [r, id] = a.pilih.split(":"); return { r, id }; });
    const nm = anak.map((a) => { const x = santri.find((y) => y.r === a.r && y.id === a.id); return x ? x.nama.split(" ").find((w) => !/^(muhammad|muh|moh|ahmad|nur|siti)$/i.test(w)) || x.nama.split(" ")[0] : ""; });
    try { await _pwkApi({ aksi: "simpanKeluarga", nama: "Keluarga " + nm.join(" & "), wa: "", anak }); ok++; } catch (e) { gagal.push(g.baris + ": " + e.message); }
  }
  closeModal(); toast(`${ok} keluarga tersimpan${gagal.length ? ", " + gagal.length + " gagal" : ""}`, gagal.length ? "err" : "ok"); PWI.teks = ""; pwlKeluarga();
}
