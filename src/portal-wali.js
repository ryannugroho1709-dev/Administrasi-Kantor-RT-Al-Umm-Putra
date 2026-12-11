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
  if (!(typeof svwBolehAkses === "function" && svwBolehAkses())) { root.innerHTML = `<div class="card empty-state">🔒 Portal Wali Santri khusus admin ruang Paket B &amp; C Putra.</div>`; return; }
  root.innerHTML = `<div class="pwl-tab">${[["tautan", "🔒 Tautan Pribadi"], ["pengumuman", "📢 Pengumuman"], ["survei", "🗳️ Survei"]].map(([k, l]) => `<button class="${PWL.tab === k ? "on" : ""}" onclick="pwlKeTab('${k}')">${l}</button>`).join("")}
    <a class="btn btn-outline" style="margin-left:auto;padding:6px 12px;font-size:12px" href="/wali" target="_blank" rel="noopener">👁️ Lihat Portal</a></div><div id="pwl-isi"></div><div id="survei-wali-root"></div>`;
  if (PWL.tab === "survei") { qs("pwl-isi").innerHTML = ""; return renderSurveiWaliInit(); }
  qs("pwl-isi").innerHTML = loadingHTML();
  try { await pwlMuat(); PWL.tab === "tautan" ? pwlGambarTautan() : pwlGambarPengumuman(); }
  catch (e) { console.error(e); qs("pwl-isi").innerHTML = `<div class="card empty-state">Gagal memuat: ${_pwE(e.message)}</div>`; }
}
function pwlKeTab(k) { PWL.tab = k; renderPortalWaliInit(); }
async function pwlMuat() {
  const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
  const [r, info, sw] = await Promise.all([
    fetch("/api/wali?tautan=1", { headers: tok ? { Authorization: "Bearer " + tok } : {} }).then((x) => x.json()).catch(() => ({ ok: false, galat: "Server tidak membalas" })),
    supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "wali:info").maybeSingle(),
    supa.from("siswa").select("id,nama_ayah,nama_ibu,no_wa_ayah,no_wa_ibu"),
  ]);
  PWL.data = r; PWL.info = (info.data && info.data.nilai) || {};
  PWL.siswa = Object.fromEntries((sw.data || []).map((s) => [s.id, s]));
}
const PWL_DOMAIN = "https://pkbm.al-umm.or.id"; // domain resmi untuk tautan yang dibagikan ke wali
const pwlUrl = (s) => `${PWL_DOMAIN}/wali?w=${s.id}.${s.kode}`;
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
    <p style="margin:6px 0 0">⚠️ Setiap tautan berbeda untuk tiap santri. <b>Jangan kirim tautan pribadi ke grup.</b> Untuk grup, pakai tautan umum <b>${PWL_DOMAIN}/wali</b>; wali masuk dengan tanggal lahir ananda.</p></details></div>`;
  h += `<div class="card"><div class="pwl-kepala"><div class="chip-baris">${kelasList.map((k) => `<button class="${PWL.kelas === k ? "on" : ""}" onclick="PWL.kelas='${_pwE(k)}';pwlGambarTautan()">${_pwE(k)}</button>`).join("")}</div><span class="pwl-hitung">✓ ${nKirim}/${list.length} terkirim</span></div>
    <div class="pwl-daftar">${list.map((s) => { const x = PWL.siswa[s.id] || {}, tk = terkirim(s); const tb = (u, no) => { const n = _pwNoWa(no); return n && d.kunciSendiri ? `<a class="btn ${tk[u] ? "btn-outline" : "btn-accent"}" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(pwlPesan(s, u))}" onclick="pwlTandai('${s.id}','${u}')">${tk[u] ? "✓ " : ""}Kirim ke ${u}</a>` : `<span class="btn btn-outline pwl-mati" title="${n ? "Pasang kunci tautan dulu" : "Nomor WA " + u + " belum ada di Data Siswa"}">${u}: ${n ? "🔒" : "tanpa nomor"}</span>`; };
      return `<div class="pwl-baris"><div><b>${_pwE(s.nama)}</b><small>${x.nama_ayah ? "Ayah: " + _pwE(x.nama_ayah) : ""}${x.nama_ibu ? " · Ibu: " + _pwE(x.nama_ibu) : ""}</small></div><div class="pwl-aksi">${tb("Ayah", x.no_wa_ayah)}${tb("Ibu", x.no_wa_ibu)}${d.kunciSendiri ? `<button class="btn btn-outline" onclick="pwlSalinPesan('${s.id}')">📋 Salin</button>` : ""}</div></div>`; }).join("") || '<div class="empty-state">Belum ada santri.</div>'}</div></div>`;
  qs("pwl-isi").innerHTML = h;
}
function pwlBuatKunci() {
  const abjad = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(40));
  PWL.kunciBaru = Array.from(b, (x) => abjad[x % abjad.length]).join("");
  qs("pwl-kunci").value = PWL.kunciBaru;
}
function pwlSalin(teks, pesan) { if (!teks) { toast("Belum ada yang disalin", "warn"); return; } navigator.clipboard.writeText(teks).then(() => toast(pesan || "Disalin", "ok")).catch(() => toast("Gagal menyalin — tekan lama lalu salin manual", "err")); }
function pwlSalinPesan(id) { const s = PWL.data.santri.find((x) => x.id === id); if (s) { pwlSalin(pwlPesan(s, "Ayah"), "Pesan berisi tautan disalin"); pwlTandai(id, "Salin"); } }
async function pwlTandai(id, untuk) {
  const lama = PWL.info["k:" + id] || {}, baru = { ...lama, [untuk]: Date.now() };
  PWL.info["k:" + id] = baru;
  try { await _kvGabung("wali:info", { ["k:" + id]: baru }); } catch (e) { console.warn(e); }
  setTimeout(pwlGambarTautan, 300);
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
