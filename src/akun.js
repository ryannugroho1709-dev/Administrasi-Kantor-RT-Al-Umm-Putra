// ============================================================
//  AKUN GURU — Tahap 2
//  • Masuk dengan email + sandi (diperiksa fungsi server "akun").
//  • Lupa sandi → tautan atur ulang dikirim ke email terdaftar.
//  • Maksimal 4 perangkat per akun (admin tidak dibatasi); perangkat bisa dikeluarkan.
//  • Admin (Ryan Nugroho) membuat akun tiap guru di Pengaturan Ruang → Akun Guru, lalu menyalakan
//    "Wajib Masuk Dengan Akun". Sebelum itu aplikasi tetap memakai cara lama (pilih nama).
//  • Setelah wajib: guru tidak bisa lagi memilih nama guru lain; "Ganti Akun" hanya untuk admin.
//  • Sidik jari menyusul setelah alamat aplikasi final.
//  Akun hanya dipakai sebagai tanda pengenal — permintaan data tetap lewat klien biasa (supa).
// ============================================================
const AK = {
  klien: window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: { storageKey: "sb-akun", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  }),
  wajib: (() => { try { return localStorage.getItem("akunWajib") === "1"; } catch (e) { return false; } })(),
  guru: (() => { try { return JSON.parse(localStorage.getItem("akunGuru") || "null"); } catch (e) { return null; } })(),
  pinAdmin: null,
  BATAS: 4,
};
const _akLS = {
  set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
};
// Sidik perangkat: ciri tetap HP/komputer (layar, zona waktu, bahasa, prosesor, memori, OS, peramban).
// Dipakai supaya HP yang SAMA tetap dikenali sebagai satu perangkat walau memori peramban terhapus
// (bersihkan data Chrome, memori penuh, dibuka dari aplikasi lain) — sebelumnya tiap kali terhapus = perangkat baru.
function akSidik() {
  const sc = window.screen || {}, wh = [sc.width || 0, sc.height || 0].sort((a, b) => a - b).join("x");
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  const u = navigator.userAgent, os = (u.match(/Android|iPhone|iPad|Windows|Mac OS X|CrOS|Linux/) || [""])[0], sentuh = navigator.maxTouchPoints || 0;
  const teks = [wh, sentuh ? window.devicePixelRatio || 1 : "-", sc.colorDepth || 0, tz, navigator.language || "", navigator.hardwareConcurrency || 0, navigator.deviceMemory || 0, navigator.maxTouchPoints || 0, os, /Edg\//.test(u) ? "e" : /OPR\//.test(u) ? "o" : /Firefox\//.test(u) ? "f" : /Chrome\//.test(u) ? "c" : "s"].join("|");
  let h1 = 0x811c9dc5, h2 = 5381;
  for (let i = 0; i < teks.length; i++) { const c = teks.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = (Math.imul(h2, 33) + c) >>> 0; }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}
const _akNamaAlat = (n) => String(n || "Perangkat").replace(/\s*#[0-9a-f]{6,}$/i, "");
function akPerangkat() {
  let id = _akLS.get("perangkatId");
  if (!id) { id = "fp-" + akSidik(); _akLS.set("perangkatId", id); }
  const u = navigator.userAgent;
  const os = /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) ? "iPhone/iPad" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "Perangkat";
  const pb = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Chrome\//.test(u) ? "Chrome" : /Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "Peramban";
  return { id, nama: os + " · " + pb + " #" + akSidik().slice(0, 8) };
}
async function akPanggil(aksi, isi = {}) {
  const { data, error } = await AK.klien.functions.invoke("akun", { body: { aksi, ...isi } });
  if (error) {
    let pesan = error.message || "Gagal menghubungi server";
    try { if (error.context && typeof error.context.json === "function") { const p = await error.context.json(); if (p && p.error) pesan = p.error; } } catch (e) {}
    if (/Failed to send|not found|404/i.test(pesan)) pesan = "Fungsi server \"akun\" belum dipasang. Hubungi admin.";
    throw new Error(pesan);
  }
  if (data && data.error) throw new Error(data.error);
  return data;
}
const akAdalahAdminAkun = () => !!(AK.guru && AK.guru.admin);
async function akPanggilAdmin(aksi, isi = {}) {
  return akPanggil(aksi, akAdalahAdminAkun() ? isi : { ...isi, pinAdmin: AK.pinAdmin || "" });
}
function _akSimpanGuru(g) { AK.guru = g; _akLS.set("akunGuru", g ? JSON.stringify(g) : null); }

// ── Layar Masuk ──
function akTampilMasuk(mode = "masuk") {
  qs("ak-masuk")?.remove();
  closeModal?.();
  const el = document.createElement("div");
  el.id = "ak-masuk";
  const kepala = `<div class="ak-kepala"><div class="ak-logo">${htmlLogoSekolah(56)}</div><small>PKBM AL-UMM BARABAI</small>`;
  if (mode === "lupa") {
    el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel">${kepala}<b>Lupa Sandi</b><span>Masukkan email yang terdaftar. Tautan untuk membuat sandi baru akan dikirim ke email itu.</span></div>
      <label class="ak-isian"><span>Email Terdaftar</span><input id="ak-email" type="email" autocomplete="email" placeholder="nama@gmail.com"></label>
      <div id="ak-pesan" class="ak-pesan"></div>
      <button class="ak-tombol" id="ak-kirim" onclick="akKirimLupa()">Kirim Tautan</button>
      <button class="ak-tautan" onclick="akTampilMasuk()">‹ Kembali Ke Halaman Masuk</button></div>`;
  } else {
    el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel">${kepala}<b>Masuk Akun Guru</b><span>Masuk dengan nama pengguna (dari WA admin) atau email, dan sandi.</span></div>
      <label class="ak-isian"><span>Nama Pengguna atau Email</span><input id="ak-login" type="text" inputmode="email" name="email" autocomplete="username email" autocapitalize="none" spellcheck="false" placeholder="contoh: ahmad.fauzi"></label>
      <label class="ak-isian"><span>Sandi</span><span class="ak-sandi"><input id="ak-sandi" type="text" class="ka-tutup" name="ak-s-${Date.now()}" autocomplete="off" autocapitalize="none" spellcheck="false" data-lpignore="true" data-1p-ignore readonly placeholder="Sandi"><button type="button" class="ak-lihat" onclick="akLihatSandi(this)" aria-label="Lihat sandi">Lihat</button></span></label>
      <div id="ak-pesan" class="ak-pesan"></div>
      <button class="ak-tombol" id="ak-tombol" onclick="akMasuk()">Masuk</button>
      <div class="ak-tautan-baris"><button class="ak-tautan" onclick="akTampilMasuk('lupa')">Lupa Sandi?</button><span>·</span><button class="ak-tautan" onclick="akTampilDaftar()">Belum Punya Akun? Daftar</button></div>
      <div class="ak-atau"><i></i>atau<i></i></div>
      <button class="ak-tombol ak-garis" onclick="location.href='santri.html?ruang='+(STATE.ruang||'Pa')">Masuk Sebagai Santri</button></div>`;
  }
  document.body.appendChild(el);
  // kolom terkunci (readonly) sampai disentuh: Chrome/Google tidak mengisi sandi tersimpan
  el.querySelectorAll("input[readonly]").forEach((i) => { const buka = () => i.removeAttribute("readonly"); i.addEventListener("pointerdown", buka); i.addEventListener("focus", buka); });
  const pertama = el.querySelector("input");
  setTimeout(() => { if (!pertama) return; pertama.removeAttribute("readonly"); pertama.focus(); }, 300);
  el.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") (mode === "lupa" ? akKirimLupa : akMasuk)(); }));
}
function akLihatSandi(b) { const i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; b.textContent = i.type === "password" ? "Lihat" : "Tutup"; }
function _akPesan(teks, jenis = "err") { const p = qs("ak-pesan"); if (p) { p.textContent = teks; p.className = "ak-pesan " + jenis; } }

async function akMasuk() {
  const login = (qs("ak-login")?.value || "").trim().toLowerCase(), sandi = qs("ak-sandi")?.value || "";
  if (!login || !sandi) return _akPesan("Isi nama pengguna/email dan sandi");
  const b = qs("ak-tombol"); b.disabled = true; b.textContent = "Memeriksa…"; _akPesan("");
  try {
    const r = await akPanggil("masuk", { login, sandi, perangkat: akPerangkat() });
    const { error } = await AK.klien.auth.setSession(r.sesi);
    if (error) throw error;
    akBersihkanKembar();
    _akSimpanGuru(r.guru);
    _akLS.set("akunCek", String(Date.now()));
    qs("ak-masuk")?.remove();
    _akMasukkanGuru(r.guru);
    if (r.wajibGanti) { _akLS.set("akunWajibGanti", "1"); akTampilWajibGanti(); }
  } catch (e) {
    _akPesan(e.message || "Gagal masuk");
    b.disabled = false; b.textContent = "Masuk";
  }
}
// Hapus catatan perangkat lama dari HP yang SAMA (sidik sama, kode berbeda) — jadi satu HP = satu perangkat
async function akBersihkanKembar() {
  try {
    const ini = akPerangkat(), tanda = ini.nama.match(/#([0-9a-f]+)$/)?.[1]; if (!tanda) return;
    const d = (await akPanggil("perangkat_daftar")).perangkat || [];
    for (const p of d) if (p.perangkat_id !== ini.id && (p.perangkat_id === "fp-" + akSidik() || String(p.nama || "").endsWith("#" + tanda))) await akPanggil("perangkat_hapus", { id: p.id }).catch(() => {});
  } catch (e) {}
}
// Jadikan guru dari akun sebagai pengguna aktif aplikasi
function _akMasukkanGuru(ga) {
  const g = (STATE.daftarGuru || []).find((x) => x.id === ga.id) || ga;
  if (ga.admin) _ADMIN_TERVERIFIKASI = true;
  _selesaikanPilihGuru(g);
  if (typeof _rgLog === "function") _rgLog("masuk-akun", { perangkat: akPerangkat().nama });
}
async function akKirimLupa() {
  const email = (qs("ak-email")?.value || "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return _akPesan("Tulis email dengan benar");
  const b = qs("ak-kirim"); b.disabled = true; b.textContent = "Mengirim…";
  try {
    const { error } = await AK.klien.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw error;
    _akPesan("Bila email itu terdaftar, tautan sudah dikirim. Periksa kotak masuk (dan folder Spam), lalu ketuk tautannya di perangkat ini.", "ok");
  } catch (e) {
    _akPesan(/rate|limit/i.test(e.message || "") ? "Terlalu sering. Coba lagi beberapa menit lagi." : "Gagal mengirim: " + e.message);
  } finally { b.disabled = false; b.textContent = "Kirim Tautan"; }
}

// ── Tautan dari email "Lupa Sandi" → buat sandi baru ──
// Tautan bisa berbentuk #access_token=…&type=recovery, ?code=… atau ?token_hash=…&type=recovery.
// Halaman "Buat Sandi Baru" tampil penuh di atas segalanya (tidak didahului PIN admin); setelah disimpan
// pengguna langsung masuk dengan sandi barunya.
async function akCekPulih() {
  let isi = null;
  try { isi = sessionStorage.getItem("pulihSandi"); sessionStorage.removeItem("pulihSandi"); } catch (e) {}
  if (!isi) return false;
  AK.pulih = true;
  const p = new URLSearchParams(isi.replace(/^[#?]/, "").replace(/#/g, "&"));
  AK.undangan = /invite|signup/.test(p.get("type") || "");
  akTampilSandiBaru("memuat");
  try {
    if (p.get("error") || p.get("error_code")) throw new Error("kedaluwarsa");
    let r;
    if (p.get("access_token")) r = await AK.klien.auth.setSession({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token") || "" });
    else if (p.get("code")) r = await AK.klien.auth.exchangeCodeForSession(p.get("code"));
    else if (p.get("token_hash")) r = await AK.klien.auth.verifyOtp({ token_hash: p.get("token_hash"), type: AK.undangan ? "invite" : "recovery" });
    else throw new Error("kedaluwarsa");
    if (r.error) throw r.error;
    const u = (await AK.klien.auth.getUser()).data.user;
    AK.emailPulih = u && u.email;
    akTampilSandiBaru("isi");
  } catch (e) {
    akTampilSandiBaru("gagal", /kedaluwarsa|expired|invalid/i.test(e.message || "") ? "Tautan sudah kedaluwarsa atau sudah pernah dipakai. Minta tautan baru lewat Lupa Sandi." : "Tautan tidak berlaku: " + (e.message || e));
  }
  return true;
}
function akTampilSandiBaru(tahap, pesan) {
  qs("ak-masuk")?.remove();
  const el = document.createElement("div");
  el.id = "ak-masuk"; el.className = "ak-pulih";
  const kepala = `<div class="ak-kepala"><div class="ak-logo">${htmlLogoSekolah(56)}</div><small>PKBM AL-UMM BARABAI</small>`;
  if (tahap === "memuat") el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel">${kepala}<b>Memeriksa Tautan…</b><span>Sebentar, tautan dari email sedang diperiksa.</span></div></div>`;
  else if (tahap === "gagal") el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel">${kepala}<b>Tautan Tidak Berlaku</b><span>${escapeHtml(pesan || "")}</span></div>
    <button class="ak-tombol" onclick="AK.pulih=false;akTampilMasuk('lupa')">Minta Tautan Baru</button><button class="ak-tautan" onclick="AK.pulih=false;akTampilMasuk()">Ke Halaman Masuk</button></div>`;
  else el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel">${kepala}<b>${tahap === "wajib" ? "Buat Sandi Pribadi" : AK.undangan ? "Selamat Datang — Buat Sandi Akun" : "Buat Sandi Baru"}</b><span>${tahap === "wajib" ? `Ahlan wa sahlan, ${escapeHtml(_namaSingkatTopbar(AK.guru?.nama || ""))}. Sandi dari admin hanya untuk masuk pertama kali. Buat sandi pribadi yang hanya Pian ketahui. ` : AK.emailPulih ? `Untuk akun <strong class="ak-email">${escapeHtml(AK.emailPulih)}</strong>. ` : ""}Minimal 8 karakter, huruf besar/kecil dibedakan.</span></div>
    <label class="ak-isian"><span>Sandi Baru</span><span class="ak-sandi"><input id="ak-baru1" type="password" autocomplete="new-password" placeholder="Sandi baru"><button type="button" class="ak-lihat" onclick="akLihatSandi(this)">Lihat</button></span></label>
    <label class="ak-isian"><span>Ulangi Sandi Baru</span><span class="ak-sandi"><input id="ak-baru2" type="password" autocomplete="new-password" placeholder="Ketik sekali lagi"><button type="button" class="ak-lihat" onclick="akLihatSandi(this)">Lihat</button></span></label>
    <div id="ak-pesan" class="ak-pesan"></div>
    <button class="ak-tombol" id="ak-baru-btn" onclick="akSimpanSandiBaru()">${tahap === "wajib" ? "Simpan Sandi" : "Simpan & Masuk"}</button></div>`;
  AK.modeWajibGanti = tahap === "wajib";
  document.body.appendChild(el);
  el.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") akSimpanSandiBaru(); }));
  setTimeout(() => el.querySelector("input")?.focus(), 60);
}
async function akSimpanSandiBaru() {
  const a = qs("ak-baru1").value, b = qs("ak-baru2").value;
  if (a.length < 8) return _akPesan("Sandi minimal 8 karakter");
  if (a !== b) return _akPesan("Kedua sandi belum sama");
  const t = qs("ak-baru-btn"); t.disabled = true; t.textContent = "Menyimpan…"; _akPesan("");
  if (AK.modeWajibGanti) {
    const { error } = await AK.klien.auth.updateUser({ password: a, data: { wajib_ganti: false } });
    if (error) { t.disabled = false; t.textContent = "Simpan Sandi"; return _akPesan(/same|different/i.test(error.message) ? "Sandi pribadi tidak boleh sama dengan sandi dari admin" : "Gagal: " + error.message); }
    AK.modeWajibGanti = false; _akLS.set("akunWajibGanti", null);
    qs("ak-masuk")?.remove();
    _rgLog?.("ganti-sandi-awal", {});
    toast("Sandi pribadi tersimpan. Gunakan sandi ini untuk masuk berikutnya.", "ok");
    return;
  }
  const { error } = await AK.klien.auth.updateUser({ password: a });
  if (error) { t.disabled = false; t.textContent = "Simpan & Masuk"; return _akPesan(/same|different/i.test(error.message) ? "Sandi baru tidak boleh sama dengan sandi lama" : "Gagal: " + error.message); }
  // langsung masuk dengan sandi baru (perangkat ini ikut terdaftar)
  try {
    await AK.klien.auth.signOut({ scope: "local" });
    const r = await akPanggil("masuk", { login: AK.emailPulih, sandi: a, perangkat: akPerangkat() });
    const s = await AK.klien.auth.setSession(r.sesi); if (s.error) throw s.error;
    _akSimpanGuru(r.guru); _akLS.set("akunCek", String(Date.now()));
    AK.pulih = false;
    qs("ak-masuk")?.remove(); closeModal();
    _akMasukkanGuru(r.guru);
    toast("Sandi baru tersimpan. Pian sudah masuk.", "ok");
  } catch (e) {
    AK.pulih = false;
    akTampilMasuk();
    _akPesan("Sandi baru tersimpan. Silakan masuk dengan email dan sandi baru." + (e.message ? " (" + e.message + ")" : ""), "ok");
    const i = qs("ak-login"); if (i && AK.emailPulih) i.value = AK.emailPulih;
  }
}
// Masuk pertama dengan sandi dari admin → wajib membuat sandi pribadi (tidak bisa dilewati)
function akTampilWajibGanti() { akTampilSandiBaru("wajib"); }
function akFormSandi(pulih) {
  openModal(`<h3>${pulih ? "Buat Sandi Baru" : "Ubah Sandi"}</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 12px;">Minimal 8 karakter. Gunakan campuran huruf dan angka.</div>
    <div class="field"><input type="password" id="ak-baru1" class="input" autocomplete="new-password" placeholder="Sandi baru"></div>
    <div class="field"><input type="password" id="ak-baru2" class="input" autocomplete="new-password" placeholder="Ulangi sandi baru"></div>
    <div id="ak-baru-err" style="color:var(--bad);font-size:11.5px;min-height:14px;margin:-4px 0 10px;"></div>
    <button class="btn btn-accent" style="width:100%" id="ak-baru-btn" onclick="akSimpanSandi(${pulih ? "true" : "false"})">Simpan Sandi</button>`);
}
async function akSimpanSandi(pulih) {
  const a = qs("ak-baru1").value, b = qs("ak-baru2").value, err = qs("ak-baru-err");
  if (a.length < 8) { err.textContent = "Sandi minimal 8 karakter"; return; }
  if (a !== b) { err.textContent = "Kedua sandi belum sama"; return; }
  const t = qs("ak-baru-btn"); t.disabled = true;
  const { error } = await AK.klien.auth.updateUser({ password: a, data: { wajib_ganti: false } });
  t.disabled = false;
  if (!error) _akLS.set("akunWajibGanti", null);
  if (error) { err.textContent = "Gagal: " + error.message; return; }
  closeModal();
  if (pulih) {
    await AK.klien.auth.signOut({ scope: "local" });
    toast("Sandi baru tersimpan. Silakan masuk.", "ok");
    akTampilMasuk();
  } else toast("Sandi berhasil diubah", "ok");
}

// ── Menu akun di pojok kanan atas ──
const _akMenuAsli = bukaMenuAkun;
bukaMenuAkun = function () {
  if (!STATE.guruId) return openPilihGuru();
  const punyaSesi = !!AK.guru;
  const sedangLihatLain = punyaSesi && AK.guru.id !== STATE.guruId;
  const bolehGanti = !AK.wajib || isAdmin() || akAdalahAdminAkun();
  openModal(`<h3 style="margin-bottom:10px;">👤 ${escapeHtml(_namaSingkatTopbar(STATE.guruNama))}</h3>
    ${sedangLihatLain ? `<div class="ak-info">Sedang membuka akun ${escapeHtml(_namaSingkatTopbar(STATE.guruNama))} sebagai admin.</div>` : ""}
    <div style="display:grid;gap:8px;">
      <button class="btn btn-accent" onclick="bukaProfilGuru()">🪪 Profil Saya &amp; Kartu Pengajar</button>
      ${punyaSesi && !sedangLihatLain ? `<button class="btn btn-outline" onclick="akPerangkatSaya()">📱 Perangkat Saya</button>
        <button class="btn btn-outline" onclick="akFormSandi(false)">🔑 Ubah Sandi</button>` : ""}
      ${sedangLihatLain ? `<button class="btn btn-outline" onclick="akKembaliKeAkunSaya()">↩ Kembali Ke Akun Saya</button>` : ""}
      ${bolehGanti ? `<button class="btn btn-outline" onclick="akGantiAkun()">🔁 Ganti Akun</button>` : ""}
      ${punyaSesi ? `<button class="btn btn-outline ak-keluar" onclick="akKeluar()">Keluar</button>`
        : `<button class="btn btn-outline" onclick="akTampilMasuk()">🔐 Masuk Dengan Akun</button>`}
    </div>`);
};
function akGantiAkun() {
  if (akAdalahAdminAkun()) _ADMIN_TERVERIFIKASI = true; // admin membuka akun guru lain tanpa PIN guru
  openPilihGuru();
}
function akKembaliKeAkunSaya() {
  if (!AK.guru) return;
  closeModal();
  _akMasukkanGuru(AK.guru);
}
async function akKeluar() {
  if (!(await konfirmasiTema("Keluar dari akun di perangkat ini? Perangkat ini juga dihapus dari daftar perangkat akun.", { judul: "Keluar", ikon: "🚪", teksYa: "Ya, Keluar" }))) return;
  try {
    const r = await akPanggil("perangkat_daftar");
    const ini = (r.perangkat || []).find((p) => p.perangkat_id === akPerangkat().id);
    if (ini) await akPanggil("perangkat_hapus", { id: ini.id });
  } catch (e) { /* tetap keluar */ }
  await _akBersihkan();
  location.reload();
}
async function _akBersihkan() {
  try { await AK.klien.auth.signOut({ scope: "local" }); } catch (e) {}
  _akSimpanGuru(null);
  _ADMIN_TERVERIFIKASI = false;
  STATE.guruId = null; STATE.guruNama = null;
  _akLS.set("guruId", null); _akLS.set("guruNama", null);
  try { sessionStorage.removeItem("ruangDipilih"); } catch (e) {}
}
async function akPerangkatSaya() {
  openModal(`<h3>📱 Perangkat Saya</h3><div id="ak-alat">${loadingHTML("Memuat…")}</div>`);
  try {
    const r = await akPanggil("perangkat_daftar");
    const ini = akPerangkat().id, d = r.perangkat || [];
    qs("ak-alat").innerHTML = `<div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px;">${d.length} dari ${AK.guru?.admin ? "tanpa batas" : AK.BATAS} perangkat. Keluarkan perangkat yang sudah tidak dipakai.</div>
      ${d.map((p) => `<div class="ak-alat-baris"><div><b>${escapeHtml(_akNamaAlat(p.nama))}${p.perangkat_id === ini ? ' <em class="ak-ini">Perangkat Ini</em>' : ""}</b>
        <small>Terakhir dipakai ${new Date(p.terakhir).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small></div>
        ${p.perangkat_id === ini ? "" : `<button class="btn btn-sm btn-outline" onclick="akHapusPerangkat('${p.id}')">Keluarkan</button>`}</div>`).join("") || "<p>Belum ada perangkat.</p>"}`;
  } catch (e) { qs("ak-alat").innerHTML = `<p>${escapeHtml(e.message)}</p>`; }
}
async function akHapusPerangkat(id, guruId) {
  try { await (guruId ? akPanggilAdmin : akPanggil)("perangkat_hapus", { id }); toast("Perangkat dikeluarkan", "ok"); guruId ? akPerangkatGuru(guruId) : akPerangkatSaya(); }
  catch (e) { toast(e.message, "err"); }
}

// ── Pengganti "pilih nama" saat akun sudah wajib ──
const _akPilihAsli = openPilihGuru;
openPilihGuru = function () {
  if (AK.pulih) return;
  if (AK.wajib && !isAdmin() && !akAdalahAdminAkun()) return akTampilMasuk();
  const h = _akPilihAsli();
  // Sudah masuk dengan akun guru (bukan admin) → hanya boleh memakai NAMA SENDIRI, tidak bisa memilih nama guru lain
  try {
    if (AK.guru && !AK.guru.admin) {
      const sel = qs("pilih-guru-select");
      if (sel) {
        [...sel.options].forEach((o) => { if (o.value && o.value !== AK.guru.id) o.remove(); });
        if ([...sel.options].some((o) => o.value === AK.guru.id)) sel.value = AK.guru.id;
        const cat = document.createElement("div"); cat.className = "uj-sub"; cat.style.margin = "6px 0 0";
        cat.innerHTML = `🔐 Masuk dengan akun <b>${escapeHtml(AK.guru.nama || "")}</b> — hanya nama sendiri yang bisa dipakai. Untuk memakai nama lain, keluar dari akun dulu.`;
        sel.closest(".field")?.appendChild(cat);
      }
    }
  } catch (e) {}
  return h;
};
// Pengaman kedua: akun guru (bukan admin) tidak bisa memilih nama guru lain walau daftar diubah lewat konsol
const _akKonfirmasiPilihAsli = konfirmasiPilihGuru;
konfirmasiPilihGuru = function () {
  const sel = qs("pilih-guru-select");
  if (AK.guru && !AK.guru.admin && sel && sel.value && sel.value !== AK.guru.id) { toast(`Akun ini milik ${AK.guru.nama || "guru lain"} — tidak bisa memakai nama guru lain.`, "err"); return; }
  return _akKonfirmasiPilihAsli.apply(this, arguments);
};
// Admin yang sudah masuk dengan akun tidak perlu PIN admin lagi untuk akunnya sendiri
const _akPinAsli = mintaPinAdminUntukLogin;
mintaPinAdminUntukLogin = function (g) {
  if (AK.pulih) return; // sedang membuat sandi baru dari tautan email
  if (AK.guru && AK.guru.admin && AK.guru.id === g.id) { _ADMIN_TERVERIFIKASI = true; _selesaikanPilihGuru(g); return; }
  return _akPinAsli(g);
};

// ── Saat aplikasi dibuka ──
const _akBootAsli = boot;
boot = async function () {
  await akCekPulih();
  if (AK.wajib) {
    let sesi = null;
    try { sesi = (await AK.klien.auth.getSession()).data.session; } catch (e) {}
    if (!sesi || !AK.guru) {
      _akSimpanGuru(null);
      STATE.guruId = null; STATE.guruNama = null;
      _akLS.set("guruId", null); _akLS.set("guruNama", null);
    } else if (STATE.guruId !== AK.guru.id && !AK.guru.admin) {
      STATE.guruId = AK.guru.id; STATE.guruNama = AK.guru.nama;
      _akLS.set("guruId", AK.guru.id); _akLS.set("guruNama", AK.guru.nama);
    }
  }
  await _akBootAsli();
  if (AK.guru && _akLS.get("akunWajibGanti") === "1" && !AK.pulih) akTampilWajibGanti();
  akMuatPengaturan();
  akCekBerkala();
};
async function akMuatPengaturan() {
  try {
    const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "akun:wajib").maybeSingle();
    if (r.error) return;
    const wajib = !!(r.data && r.data.nilai && r.data.nilai.aktif);
    if (wajib === AK.wajib) return;
    AK.wajib = wajib; _akLS.set("akunWajib", wajib ? "1" : "0");
    if (wajib && !AK.guru) { await _akBersihkan(); akTampilMasuk(); }
  } catch (e) {}
}
// Sekali tiap 12 jam: pastikan perangkat ini masih terdaftar dan akun masih aktif
async function akCekBerkala() {
  if (!AK.guru) return;
  const t = +(_akLS.get("akunCek") || 0);
  if (Date.now() - t < 12 * 3600 * 1000) return;
  try {
    const r = await akPanggil("cek", { perangkat: akPerangkat() });
    if (r.ok) { _akLS.set("akunCek", String(Date.now())); _akSimpanGuru(r.guru); return; }
    await _akBersihkan();
    toast(r.alasan === "perangkat" ? "Perangkat ini sudah dikeluarkan dari akun. Silakan masuk lagi." : "Sesi akun berakhir. Silakan masuk lagi.", "warn");
    if (AK.wajib) akTampilMasuk(); else location.reload();
  } catch (e) { /* jaringan putus — coba lagi nanti */ }
}

// ── Pengaturan Ruang → Akun Guru (khusus Admin) ──
const AK_ATUR = { guru: [], alat: [] };
async function akIsiTabAkun() {
  if (!akAdalahAdminAkun() && !AK.pinAdmin) {
    return `<p class="rg-ket">Untuk mengelola akun guru, masukkan PIN admin dulu (sekali saja selama aplikasi terbuka). Setelah Pian punya akun admin sendiri dan masuk dengannya, PIN tidak diminta lagi.</p>
      <div style="display:flex;gap:8px;max-width:360px"><input id="ak-pin" type="password" inputmode="numeric" class="input" placeholder="PIN admin">
      <button class="btn btn-accent" onclick="akPakaiPin()">Lanjut</button></div>`;
  }
  const tambahan = typeof _rgIdTetapMasuk === "function" ? (await _rgIdTetapMasuk()).filter((x) => /^[0-9a-f-]{36}$/i.test(x)) : [];
  let q0 = supaSemua.from("guru").select("*").order("nama");
  // status_aktif kosong (null) banyak di data ganda: akun yang menunggu/terpasang di baris itu tetap harus terlihat admin
  q0 = q0.or(["status_aktif.eq.true", "auth_user_id.not.is.null", ...(tambahan.length ? [`id.in.(${tambahan.join(",")})`] : [])].join(","));
  const r = await q0;
  if (r.error) {
    if (/username|auth_user_id/.test(r.error.message)) return `<p class="rg-ket">Jalankan <b>SQL_PKBM_5_AKUN.sql</b> dulu di Supabase, lalu buka lagi tab ini.</p>`;
    throw r.error;
  }
  AK_ATUR.guru = r.data || [];
  try { AK_ATUR.alat = (await akPanggilAdmin("perangkat_daftar", { semua: true })).perangkat || []; }
  catch (e) {
    if (/PIN|Hanya Admin/i.test(e.message)) { AK.pinAdmin = null; return `<p class="rg-ket" style="color:var(--bad)">${escapeHtml(e.message)}</p>` + (await akIsiTabAkun()); }
    return `<p class="rg-ket" style="color:var(--bad)">${escapeHtml(e.message)}</p><p class="rg-ket">Pasang fungsi server <b>akun</b> (folder edge-functions/akun) di Supabase, lalu buka lagi tab ini.</p>`;
  }
  const jmlAlat = AK_ATUR.alat.reduce((a, p) => { a[p.guru_id] = (a[p.guru_id] || 0) + 1; return a; }, {});
  const punya = AK_ATUR.guru.filter((g) => g.auth_user_id).length;
  const menunggu = AK_ATUR.guru.filter((g) => g.auth_user_id && g.akun_menunggu);
  const bisaUndang = AK_ATUR.guru.filter((g) => !g.auth_user_id && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(g.email || "").trim()));
  return `${menunggu.length ? `<div class="ak-menunggu"><b>Menunggu Persetujuan · ${menunggu.length}</b><small>Guru ini mendaftar sendiri dengan email yang belum cocok dengan Data Guru. Pastikan benar orangnya, lalu setujui. Bila namanya tercatat ganda, tekan <b>🔗 Tautkan</b> dulu supaya akun memakai data guru yang benar.</small>
      ${menunggu.map((g) => { const kembar = AK_ATUR.guru.filter((x) => x.id !== g.id && _akNamaSama(x.nama, g.nama)).length; return `<div class="ak-alat-baris"><div><b>${escapeHtml(g.nama)}</b><small>${escapeHtml(g.email || "-")}${kembar ? ` · <em style="color:#b45309">nama ini tercatat ganda di Data Guru</em>` : ""}</small></div><span>${kembar ? `<button class="btn btn-sm" style="background:rgba(124,58,237,.1);color:#6d28d9;border:1px solid rgba(124,58,237,.25)" onclick="akTautkanAkun('${g.id}')">🔗 Tautkan</button> ` : ""}<button class="btn btn-sm btn-accent" onclick="akSetujui('${g.id}')">✅ Setujui</button> <button class="btn btn-sm btn-ghost" onclick="akHapusAkun('${g.id}')">Tolak</button></span></div>`; }).join("")}</div>` : ""}
    ${(() => { const n = _akCalonMassal().length; return `<div class="ak-undang ak-massal"><div><b>Buat Akun & Kirim Lewat WA · ${escapeHtml(rgNamaPendek(STATE.ruang))}</b><small>${n ? `${n} guru aktif di ruang ini belum punya akun. Akun dibuat sekaligus (nama pengguna + sandi awal), lalu Pian tinggal menekan <b>Kirim WA</b> untuk tiap guru. Saat pertama masuk, guru wajib membuat sandi pribadi. Email tidak wajib.` : "Semua guru aktif di ruang ini sudah punya akun."}</small></div>
      ${n ? `<button class="btn btn-accent" id="ak-massal-btn" onclick="akBuatMassal()">Buat ${n} Akun</button>` : ""}</div>`; })()}
    <div class="ak-undang"><div><b>Undang Lewat Email</b><small>${bisaUndang.length} guru belum punya akun tetapi emailnya sudah ada di Data Guru. Mereka menerima email undangan dan membuat sandinya sendiri. Guru tanpa email bisa memakai tombol <b>Daftar</b> di layar masuk.</small></div>
      ${bisaUndang.length ? `<button class="btn btn-accent" id="ak-undang-btn" onclick="akUndangSemua()">Undang ${bisaUndang.length} Guru</button>` : ""}</div>
    <div class="ak-wajib ${AK.wajib ? "on" : ""}">
      <div><b>Wajib Masuk Dengan Akun</b><small>${AK.wajib ? "Menyala — semua guru masuk dengan akun. Pilihan nama guru hanya untuk admin." : "Mati — guru masih memilih nama seperti biasa. Nyalakan setelah semua guru punya akun."}</small>
      <small>${punya} dari ${AK_ATUR.guru.length} guru sudah punya akun.</small></div>
      <button class="rg-saklar ${AK.wajib ? "on" : ""}" onclick="akUbahWajib(${!AK.wajib})" aria-label="Nyalakan/matikan"></button></div>
    <p class="rg-ket">Akun memakai nama guru di Data Guru; guru masuk dengan <b>nama pengguna (atau email) + sandi</b>. ${_AK_ATURAN_SANDI}. Sandi awal dibagikan ke guru lewat WA; guru bisa menggantinya sendiri di menu akun. Lupa sandi dikirim ke email yang terdaftar. Maksimal ${AK.BATAS} perangkat per guru.</p>
    ${_akTabelAkun(jmlAlat)}`;
}
// Tabel akun bertema Buku Induk: kolom tetap & sejajar, nama tidak bertabrakan, saringan berwarna, cari nama
function _akTabelAkun(jmlAlat) {
  const f = AK_ATUR.saring || "semua", q = (AK_ATUR.cari || "").toLowerCase().trim(), adaEmail = (g) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(g.email || "").trim());
  const st = (g) => (!g.auth_user_id ? "belum" : g.akun_menunggu ? "tunggu" : "punya");
  const d = AK_ATUR.guru.filter((g) => (f === "semua" || st(g) === f) && (!q || [g.nama, g.username, g.email].some((v) => String(v || "").toLowerCase().includes(q))));
  const n = (k) => AK_ATUR.guru.filter((g) => st(g) === k).length;
  setTimeout(() => { if (typeof _bi2Label === "function") try { _bi2Label(document.querySelector(".ak2")); } catch (e) {} }, 0);
  const ini = (nm) => String(nm || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
  return `<div class="bk2 ak2" style="--bk:#8a5523">
    <div class="bk2-alat"><div class="bk2-cari">🔎<input placeholder="Cari nama guru, nama pengguna, atau email…" value="${escapeHtml(AK_ATUR.cari || "")}" oninput="AK_ATUR.cari=this.value;_akSegarTabel(this)"></div>
      <div class="bk2-chip">${[["semua", "Semua", "#475569", AK_ATUR.guru.length], ["punya", "Punya Akun", "#16a34a", n("punya")], ["belum", "Belum Punya", "#d97706", n("belum")], ["tunggu", "Menunggu", "#7c3aed", n("tunggu")]].map(([k, l, w, j]) => `<button class="${f === k ? "on" : ""}" style="--cw:${w}" onclick="AK_ATUR.saring='${k}';_akSegarTabel()">${l} · ${j}</button>`).join("")}</div>
      <span class="bk2-jml">${d.length} guru</span></div>
    <div class="bi2-wadah" id="ak2-tabel"><table class="bi2-tabel" style="min-width:900px"><colgroup><col style="width:44px"><col style="width:27%"><col><col style="width:96px"><col style="width:300px"></colgroup>
      <thead><tr><th class="c">No</th><th>Guru</th><th>Nama Pengguna · Email</th><th class="c">Perangkat</th><th>Aksi</th></tr></thead><tbody>
      ${d.map((g, i) => `<tr><td class="c redup">${i + 1}</td>
        <td class="nama"><span class="bi2-nm"><i class="bk2-av">${escapeHtml(ini(g.nama))}</i><span><b>${escapeHtml(g.nama)}</b></span></span></td>
        <td>${g.auth_user_id ? `<span class="ak2-akun"><b>${escapeHtml(g.username || "—")}</b>${g.email ? `<small>${escapeHtml(g.email)}</small>` : ""}</span>${g.akun_menunggu ? ' <em class="bk2-st" style="background:#ede9fe;color:#6d28d9">Menunggu</em>' : ""}`
          : `<span class="ak2-akun"><em class="bk2-st belum">Belum Punya Akun</em>${g.email ? `<small>${escapeHtml(g.email)}</small>` : ""}</span>`}</td>
        <td class="c">${g.auth_user_id ? `<button class="ak2-alat ${(jmlAlat[g.id] || 0) ? "" : "nol"}" onclick="akPerangkatGuru('${g.id}')">📱 ${jmlAlat[g.id] || 0}/${AK.BATAS}</button>` : '<span class="redup">—</span>'}</td>
        <td><div class="ak2-aksi">${g.auth_user_id
          ? `<button class="bk2-btn" onclick="akFormAkun('${g.id}','ubah')">✉️ Ubah Email</button><button class="bk2-btn" onclick="akResetSandi('${g.id}')">🔑 Reset Sandi</button><button class="bk2-btn" onclick="akTautkanAkun('${g.id}')">🔗 Tautkan</button><button class="bk2-btn ak2-hapus" onclick="akHapusAkun('${g.id}')">Hapus</button>`
          : `${adaEmail(g) ? `<button class="bk2-btn" onclick="akUndang('${g.id}')">✉️ Undang</button>` : ""}<button class="bk2-btn utama" onclick="akFormAkun('${g.id}','buat')">＋ Buat Akun</button>`}</div></td></tr>`).join("") || `<tr><td colspan="5" class="c redup" style="padding:24px">Tidak ada guru.</td></tr>`}
    </tbody></table></div></div>`;
}
function _akSegarTabel(inp) {
  const lama = document.querySelector(".ak2"); if (!lama) return;
  const jmlAlat = (AK_ATUR.alat || []).reduce((a, p) => { a[p.guru_id] = (a[p.guru_id] || 0) + 1; return a; }, {});
  const t = document.createElement("div"); t.innerHTML = _akTabelAkun(jmlAlat); lama.replaceWith(t.firstElementChild);
  if (inp) { const i = document.querySelector(".ak2 .bk2-cari input"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  if (typeof _bi2Label === "function") try { _bi2Label(document.querySelector(".ak2")); } catch (e) {}
}
function akPakaiPin() { AK.pinAdmin = (qs("ak-pin")?.value || "").trim(); if (AK.pinAdmin) rgBukaPengaturan("akun"); }
async function akUbahWajib(nyala) {
  if (nyala && !akAdalahAdminAkun()) {
    toast("Buat akun untuk Pian sendiri dulu, lalu masuk dengan akun itu (menu akun → Masuk Dengan Akun) sebelum menyalakan ini.", "warn");
    return;
  }
  if (nyala && !(await konfirmasiTema("Setelah dinyalakan, semua guru wajib masuk dengan akun. Guru yang belum punya akun tidak bisa masuk. Lanjutkan?", { judul: "Wajib Masuk Dengan Akun", ikon: "🔐", teksYa: "Ya, Nyalakan" }))) return;
  const { error } = await supa.from("kuliah_pengaturan").upsert({ kunci: "akun:wajib", nilai: { aktif: !!nyala, oleh: STATE.guruNama, waktu: new Date().toISOString() } });
  if (error) { toast("Gagal menyimpan: " + error.message, "err"); return; }
  AK.wajib = !!nyala; _akLS.set("akunWajib", nyala ? "1" : "0");
  _rgLog?.("akun-wajib", { aktif: !!nyala });
  toast(nyala ? "Wajib masuk dengan akun: menyala" : "Wajib masuk dengan akun: mati", "ok");
  rgBukaPengaturan("akun");
}
const _akSandiAcak = () => {
  const h = "abcdefghjkmnpqrstuvwxyz", a = "23456789";
  const ambil = (s, n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => s[x % s.length]).join("");
  return ambil(h, 4) + "-" + ambil(a, 4);
};
const _akSaranNama = (nama) => String(nama || "").split(",")[0].toLowerCase().normalize("NFD").replace(/[^a-z\s]/g, "").trim().split(/\s+/).slice(0, 2).join(".");
// Nama pengguna dibuat otomatis di belakang layar (unik); guru masuk dengan EMAIL + sandi.
function _akNamaPenggunaUnik(g) {
  if (g.username) return g.username;
  const dasar = (_akSaranNama(g.nama) || "guru").slice(0, 26) || "guru";
  const dipakai = new Set(AK_ATUR.guru.filter((x) => x.id !== g.id).map((x) => String(x.username || "").toLowerCase()));
  let u = dasar, k = 2;
  while (dipakai.has(u)) u = dasar + k++;
  return u.length >= 3 ? u : u + "guru";
}
const _AK_ATURAN_SANDI = "Minimal 8 karakter · boleh huruf, angka, simbol · huruf besar/kecil dibedakan";
function akFormAkun(guruId, mode) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId); if (!g) return;
  openModal(`<h3>${mode === "buat" ? "Buat Akun" : "Ubah Email"}</h3>
    <div class="ak-nama-guru"><small>Nama (dari Data Guru)</small><b>${escapeHtml(g.nama)}</b></div>
    ${mode === "buat" ? `<div class="field"><label class="form-label">Nama Pengguna (untuk masuk)</label><input class="input" readonly value="${escapeHtml(_akNamaPenggunaUnik(g))}"></div>` : ""}
    <div class="field"><label class="form-label">${mode === "buat" ? "Email (Boleh Kosong — hanya untuk Lupa Sandi)" : "Email (untuk masuk & lupa sandi)"}</label><input id="akf-email" type="email" inputmode="email" autocapitalize="none" class="input" value="${escapeHtml(g.email || "")}" placeholder="nama@gmail.com"></div>
    ${mode === "buat" ? `<div class="field"><label class="form-label">Sandi Awal</label><div style="display:flex;gap:6px"><input id="akf-sandi" class="input" autocomplete="new-password" value="${_akSandiAcak()}" placeholder="Minimal 8 karakter"><button class="btn btn-outline" onclick="qs('akf-sandi').value=_akSandiAcak()">Acak</button></div>
      <small class="ak-aturan">${_AK_ATURAN_SANDI}. Boleh diketik sendiri.</small></div>` : ""}
    <div id="akf-err" style="color:var(--bad);font-size:11.5px;min-height:14px;margin:-4px 0 10px;"></div>
    <button class="btn btn-accent" style="width:100%" id="akf-btn" onclick="akSimpanAkun('${guruId}','${mode}')">${mode === "buat" ? "Buat Akun" : "Simpan"}</button>`);
}
async function akSimpanAkun(guruId, mode) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId);
  const email = qs("akf-email").value.trim().toLowerCase(), sandi = qs("akf-sandi") ? qs("akf-sandi").value : undefined, username = _akNamaPenggunaUnik(g);
  const err = qs("akf-err");
  if ((email || mode !== "buat") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "Tulis email dengan benar, contoh: nama@gmail.com" + (mode === "buat" ? " — atau kosongkan" : ""); return; }
  if (mode === "buat" && (!sandi || sandi.length < 8)) { err.textContent = "Sandi minimal 8 karakter"; return; }
  if (mode === "buat" && /^\s|\s$/.test(sandi)) { err.textContent = "Sandi tidak boleh diawali atau diakhiri spasi"; return; }
  const b = qs("akf-btn"); b.disabled = true;
  try {
    await akPanggilAdmin(mode, mode === "buat" ? { guruId, email, username, sandi } : { guruId, email });
    _rgLog?.(mode === "buat" ? "buat-akun" : "ubah-akun", { guru: g.nama, email });
    if (mode === "buat") akInfoLogin({ ...g, email: email || g.email, username }, email, sandi); else { closeModal(); toast("Email akun diperbarui", "ok"); }
    rgBukaPengaturan("akun");
  } catch (e) { err.textContent = e.message; b.disabled = false; }
}
async function akResetSandi(guruId) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId); if (!g) return;
  if (!(await konfirmasiTema(`Buat sandi baru untuk ${_namaSingkatTopbar(g.nama)}? Sandi lama tidak berlaku lagi.`, { judul: "Reset Sandi", ikon: "🔑", teksYa: "Ya, Reset" }))) return;
  const sandi = _akSandiAcak();
  try { await akPanggilAdmin("reset_sandi", { guruId, sandi }); _rgLog?.("reset-sandi", { guru: g.nama }); akInfoLogin(g, "", sandi); }
  catch (e) { toast(e.message, "err"); }
}
async function akHapusAkun(guruId) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId); if (!g) return;
  if (!(await konfirmasiTema(`Hapus akun ${_namaSingkatTopbar(g.nama)}? Data guru tetap ada; hanya akun masuknya yang dihapus.`, { judul: "Hapus Akun", ikon: "🗑️", teksYa: "Ya, Hapus" }))) return;
  try { await akPanggilAdmin("hapus", { guruId }); _rgLog?.("hapus-akun", { guru: g.nama }); toast("Akun dihapus", "ok"); rgBukaPengaturan("akun"); }
  catch (e) { toast(e.message, "err"); }
}
// ── Buat akun massal untuk guru ruang aktif, lalu kirim lewat WA satu per satu ──
const _akEmailSah = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || "").trim());
function _akCalonMassal() {
  const r = STATE.ruang;
  return AK_ATUR.guru.filter((g) => !g.auth_user_id && g.status_aktif !== false
    && (!Array.isArray(g.ruang) || !r || g.ruang.includes(r)) && !(g.ruang_nonaktif || []).includes(r));
}
async function akBuatMassal() {
  const calon = _akCalonMassal();
  if (!calon.length) return;
  if (!(await konfirmasiTema(`Buat akun untuk ${calon.length} guru sekaligus? Setelah itu tekan Kirim WA untuk tiap guru. Sandi awal hanya tampil sekali.`, { judul: "Buat Akun Massal", ikon: "👥", teksYa: "Ya, Buat" }))) return;
  const b = qs("ak-massal-btn"); if (b) b.disabled = true;
  const hasil = [];
  for (let i = 0; i < calon.length; i++) {
    const g = calon[i];
    if (b) b.textContent = `Membuat ${i + 1}/${calon.length}…`;
    const username = _akNamaPenggunaUnik(g), sandi = _akSandiAcak();
    // email dari Data Guru dipakai hanya bila sah & tidak dipakai guru lain (email bersama lembaga dilewati)
    let email = String(g.email || "").trim().toLowerCase();
    if (!_akEmailSah(email) || AK_ATUR.guru.some((x) => x.id !== g.id && String(x.email || "").trim().toLowerCase() === email)) email = "";
    try {
      try { await akPanggilAdmin("buat", { guruId: g.id, username, sandi, ...(email ? { email } : {}) }); }
      catch (e) { if (!email || !/sudah dipakai/i.test(e.message)) throw e; email = ""; await akPanggilAdmin("buat", { guruId: g.id, username, sandi }); }
      g.username = username; g.auth_user_id = "baru";
      hasil.push({ g, sandi, email, ok: true });
    } catch (e) { hasil.push({ g, ok: false, pesan: e.message }); }
  }
  _rgLog?.("buat-akun-massal", { jumlah: hasil.filter((h) => h.ok).length, ruang: STATE.ruang });
  AK.hasilMassal = hasil;
  akTampilHasilMassal();
}
function akTampilHasilMassal() {
  const hasil = AK.hasilMassal || [];
  const ok = hasil.filter((h) => h.ok).length;
  openModal(`<h3>Kirim Akun Lewat WA</h3>
    <div class="ak-massal-ket">${ok} akun dibuat${hasil.length > ok ? `, ${hasil.length - ok} gagal` : ""}. Tekan <b>Kirim WA</b> satu per satu — WhatsApp terbuka dengan pesan siap kirim. <b>Jangan tutup jendela ini sebelum semua terkirim</b>; sandi awal tidak bisa dilihat lagi (bila terlewat, pakai Reset Sandi).</div>
    <div class="ak-massal-daftar">${hasil.map((h, i) => {
      if (!h.ok) return `<div class="ak-alat-baris"><div><b>${escapeHtml(h.g.nama)}</b><small style="color:var(--bad)">${escapeHtml(h.pesan || "Gagal")}</small></div></div>`;
      const wa = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(h.g.no_wa) : { valid: false };
      return `<div class="ak-alat-baris" id="ak-ms-${i}"><div><b>${escapeHtml(h.g.nama)}</b><small>${escapeHtml(h.g.username)} · ${escapeHtml(h.sandi)}${wa.valid ? "" : " · <em>No. WA belum ada</em>"}</small></div>
        <span>${wa.valid ? `<a class="btn btn-sm btn-accent" target="_blank" rel="noopener" onclick="akTandaiTerkirim(${i})" href="https://wa.me/${wa.nomor}?text=${encodeURIComponent(_akTeksWa(h.g, h.email, h.sandi))}">Kirim WA</a>` : ""} <button class="btn btn-sm btn-outline" onclick="akSalinMassal(${i})">Salin</button></span></div>`;
    }).join("")}</div>
    <button class="btn btn-outline" style="width:100%;margin-top:10px" onclick="closeModal();rgBukaPengaturan('akun')">Selesai</button>`);
}
function akTandaiTerkirim(i) { const el = qs("ak-ms-" + i); if (el) el.classList.add("terkirim"); }
function akSalinMassal(i) {
  const h = (AK.hasilMassal || [])[i]; if (!h) return;
  navigator.clipboard.writeText(_akTeksWa(h.g, h.email, h.sandi)).then(() => { toast("Disalin", "ok"); akTandaiTerkirim(i); });
}
// alamat resmi aplikasi guru untuk pesan WA (bukan alamat tempat admin sedang membuka aplikasi)
const AK_ALAMAT_RESMI = "https://pkbm.al-umm.or.id";
// Info masuk untuk dibagikan ke guru
function _akTeksWa(g, email, sandi) {
  const alamat = AK_ALAMAT_RESMI;
  const emailAsli = email && !/\.local$/i.test(email);
  return `Assalamu'alaikum ${_namaSingkatTopbar(g.nama)},\n\nBerikut akun aplikasi Guru PKBM Al-Umm Barabai:\nAlamat: ${alamat}\nNama pengguna: ${g.username || _akNamaPenggunaUnik(g)}\nSandi awal: ${sandi}\n\nCara masuk: buka alamat di atas, ketik nama pengguna dan sandi awal, lalu Pian akan diminta membuat sandi pribadi.${emailAsli ? `\nBila lupa sandi, tekan "Lupa Sandi?" — tautan dikirim ke ${email}.` : "\nBila lupa sandi, hubungi admin."}\n\nJangan bagikan sandi ke orang lain. Jazakumullahu khairan.`;
}
function akInfoLogin(g, email, sandi) {
  const teks = _akTeksWa(g, email, sandi);
  const wa = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(g.no_wa) : { valid: false };
  openModal(`<h3>Akun Siap</h3><div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px;">Bagikan info ini ke ${escapeHtml(_namaSingkatTopbar(g.nama))}. Sandi tidak bisa dilihat lagi setelah jendela ini ditutup.</div>
    <pre class="ak-info-login">${escapeHtml(teks)}</pre>
    <div style="display:flex;gap:8px"><button class="btn btn-outline" style="flex:1" id="ak-salin">Salin</button>
    ${wa.valid ? `<a class="btn btn-accent" style="flex:1;text-align:center" target="_blank" rel="noopener" href="https://wa.me/${wa.nomor}?text=${encodeURIComponent(teks)}">Kirim WA</a>` : ""}</div>`);
  qs("ak-salin").onclick = () => navigator.clipboard.writeText(teks).then(() => toast("Disalin", "ok"));
}
async function akPerangkatGuru(guruId) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId);
  openModal(`<h3>Perangkat · ${escapeHtml(_namaSingkatTopbar(g?.nama || ""))}</h3><div id="ak-alat">${loadingHTML("Memuat…")}</div>`);
  try {
    AK_ATUR.alat = (await akPanggilAdmin("perangkat_daftar", { semua: true })).perangkat || [];
    const d = AK_ATUR.alat.filter((p) => p.guru_id === guruId);
    qs("ak-alat").innerHTML = d.map((p) => `<div class="ak-alat-baris"><div><b>${escapeHtml(_akNamaAlat(p.nama))}</b><small>Terakhir dipakai ${new Date(p.terakhir).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small></div>
      <button class="btn btn-sm btn-outline" onclick="akHapusPerangkat('${p.id}','${guruId}')">Keluarkan</button></div>`).join("") || "<p>Belum ada perangkat.</p>";
  } catch (e) { qs("ak-alat").innerHTML = `<p>${escapeHtml(e.message)}</p>`; }
}


// ── Daftar mandiri oleh guru ──
async function akTampilDaftar() {
  qs("ak-masuk")?.remove();
  const el = document.createElement("div");
  el.id = "ak-masuk";
  el.innerHTML = `<div class="ak-cahaya"></div><div class="ak-panel"><div class="ak-kepala"><div class="ak-logo">${htmlLogoSekolah(56)}</div><small>PKBM AL-UMM BARABAI</small><b>Daftar Akun Guru</b>
      <span>Pilih nama Pian, lalu isi email dan sandi. Bila email sama dengan Data Guru, akun langsung aktif; bila belum, menunggu persetujuan Admin.</span></div>
    <label class="ak-isian"><span>Nama</span><select id="ak-d-nama" class="ak-pilih"><option value="">Memuat nama…</option></select></label>
    <label class="ak-isian"><span>Email</span><input id="ak-d-email" type="email" inputmode="email" autocapitalize="none" placeholder="nama@gmail.com"></label>
    <label class="ak-isian"><span>Sandi</span><span class="ak-sandi"><input id="ak-d-sandi" type="password" autocomplete="new-password" placeholder="Minimal 8 karakter"><button type="button" class="ak-lihat" onclick="akLihatSandi(this)">Lihat</button></span></label>
    <label class="ak-isian"><span>Ulangi Sandi</span><span class="ak-sandi"><input id="ak-d-sandi2" type="password" autocomplete="new-password" placeholder="Ketik sekali lagi"><button type="button" class="ak-lihat" onclick="akLihatSandi(this)">Lihat</button></span></label>
    <div id="ak-pesan" class="ak-pesan"></div>
    <button class="ak-tombol" id="ak-d-btn" onclick="akKirimDaftar()">Daftar</button>
    <button class="ak-tautan" onclick="akTampilMasuk()">‹ Sudah Punya Akun? Masuk</button></div>`;
  document.body.appendChild(el);
  try {
    const r = await supaSemua.from("guru").select("id,nama,auth_user_id,ruang,status_aktif").is("auth_user_id", null).order("nama");
    const X = STATE.ruang;
    // Data Guru bisa berisi nama ganda (baris lama berstatus kosong): tampilkan satu nama saja, utamakan baris yang aktif —
    // baris itulah yang terlihat admin, sehingga pendaftaran tidak "hilang" dan nama pengguna tidak bentrok
    const calon = (r.data || []).filter((g) => g.status_aktif !== false && (X === "Pg" || (g.ruang || []).includes(X)));
    const kunci = (g) => String(g.nama || "").toLowerCase().replace(/[^a-z]/g, ""), pilih = {};
    calon.forEach((g) => { const k = kunci(g); if (!pilih[k] || (pilih[k].status_aktif !== true && g.status_aktif === true)) pilih[k] = g; });
    const daftar = calon.filter((g) => pilih[kunci(g)] === g);
    qs("ak-d-nama").innerHTML = `<option value="">— pilih nama Pian —</option>` + daftar.map((g) => `<option value="${g.id}">${escapeHtml(g.nama)}</option>`).join("");
  } catch (e) { qs("ak-d-nama").innerHTML = `<option value="">Gagal memuat nama</option>`; }
}
async function akKirimDaftar() {
  const guruId = qs("ak-d-nama").value, email = qs("ak-d-email").value.trim().toLowerCase(), a = qs("ak-d-sandi").value, b = qs("ak-d-sandi2").value;
  if (!guruId) return _akPesan("Pilih nama Pian dulu");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return _akPesan("Tulis email dengan benar");
  if (a.length < 8) return _akPesan("Sandi minimal 8 karakter");
  if (a !== b) return _akPesan("Kedua sandi belum sama");
  const t = qs("ak-d-btn"); t.disabled = true; t.textContent = "Mendaftarkan…"; _akPesan("");
  try {
    const r = await akPanggil("daftar", { guruId, email, sandi: a });
    if (!r.langsung) {
      t.textContent = "Terkirim";
      _akPesan("Pendaftaran terkirim. Akun Pian menunggu persetujuan Admin; setelah disetujui, masuk dengan email dan sandi tadi.", "ok");
      return;
    }
    const m = await akPanggil("masuk", { login: email, sandi: a, perangkat: akPerangkat() });
    const s = await AK.klien.auth.setSession(m.sesi); if (s.error) throw s.error;
    _akSimpanGuru(m.guru); _akLS.set("akunCek", String(Date.now()));
    qs("ak-masuk")?.remove();
    _akMasukkanGuru(m.guru);
    toast("Akun berhasil dibuat. Selamat datang!", "ok");
  } catch (e) { t.disabled = false; t.textContent = "Daftar"; _akPesan(e.message || "Gagal mendaftar"); }
}

// ── Admin: setujui pendaftaran & undangan email ──
async function akSetujui(guruId) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId);
  try { await akPanggilAdmin("setujui", { guruId }); _rgLog?.("setujui-akun", { guru: g?.nama }); toast("Akun disetujui", "ok"); rgBukaPengaturan("akun"); if (g) setTimeout(() => akKabarDisetujui(g), 400); }
  catch (e) { toast(e.message, "err"); }
}
const _akNamaSama = (a, b) => String(a || "").toLowerCase().replace(/[^a-z]/g, "") === String(b || "").toLowerCase().replace(/[^a-z]/g, "");
// Kabari guru bahwa akunnya sudah disetujui — lewat WA ke nomor di Data Guru, nomor lain (WA pribadi), atau pilih kontak di WA
function akKabarDisetujui(g) {
  const alamat = AK_ALAMAT_RESMI;
  const teks = `Assalamu'alaikum ${_namaSingkatTopbar(g.nama)},\n\nAlhamdulillah, akun aplikasi Guru PKBM Al-Umm Barabai Pian sudah *disetujui* admin. ✅\n\nSilakan masuk di: ${alamat}\nMasuk dengan email ${g.email || "yang Pian daftarkan"} dan sandi yang Pian buat saat mendaftar.\n\nJazakumullahu khairan.`;
  const wa = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(g.no_wa) : { valid: false };
  openModal(`<h3>📣 Kabari ${escapeHtml(_namaSingkatTopbar(g.nama))}</h3><div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px;">Akun sudah disetujui. Kirim kabar lewat WA supaya guru tahu bisa masuk sekarang.</div>
    <pre class="ak-info-login">${escapeHtml(teks)}</pre>
    <label class="form-label" style="margin-top:8px">No. WA ${wa.valid ? "(dari Data Guru — boleh diganti WA pribadi)" : "(belum ada di Data Guru — isi WA pribadinya)"}</label>
    <input id="ak-kabar-wa" class="input" type="tel" inputmode="tel" placeholder="08xxxxxxxxxx" value="${escapeHtml(wa.valid ? g.no_wa : "")}">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn-accent" style="flex:1;min-width:140px;background:#16a34a" id="ak-kabar-kirim">💬 Kirim ke Nomor Ini</button>
      <a class="btn btn-outline" style="flex:1;min-width:140px;text-align:center;background:rgba(124,58,237,.08);color:#6d28d9;border:1px solid rgba(124,58,237,.2)" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teks)}">👥 Pilih Kontak di WA</a>
      <button class="btn btn-outline" style="flex:1;min-width:100px" id="ak-kabar-salin">📋 Salin</button></div>`);
  qs("ak-kabar-salin").onclick = () => navigator.clipboard.writeText(teks).then(() => toast("Disalin", "ok"));
  qs("ak-kabar-kirim").onclick = () => {
    const n = typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(qs("ak-kabar-wa").value) : { valid: false };
    if (!n.valid) { toast("Nomor WA belum benar. Atau pakai Pilih Kontak di WA.", "warn"); return; }
    window.open(`https://wa.me/${n.nomor}?text=${encodeURIComponent(teks)}`, "_blank", "noopener");
  };
}
// ── Admin: tautkan akun ke data guru yang benar (bila guru mendaftar lewat nama yang tercatat ganda) ──
const AK_TAUT = { sumber: null, calon: [], cari: "" };
async function akTautkanAkun(sumberId) {
  const s = AK_ATUR.guru.find((x) => x.id === sumberId); if (!s || !s.auth_user_id) return;
  AK_TAUT.sumber = s; AK_TAUT.cari = ""; AK_TAUT.calon = [];
  openModal(`<h3>🔗 Tautkan Akun</h3><div style="font-size:12px;color:var(--text-secondary);margin:-4px 0 10px;">Akun <b>${escapeHtml(s.username || s.email || "")}</b> sekarang menempel di baris <b>${escapeHtml(s.nama)}</b>. Pilih baris Data Guru yang benar (biasanya yang <b>Aktif</b>). Email, sandi & status persetujuan akun tidak berubah.</div>
    <input id="ak-taut-cari" class="input" placeholder="🔎 Cari nama guru lain…" oninput="AK_TAUT.cari=this.value;_akTautGambar()">
    <div id="ak-taut-daftar" style="margin-top:10px;max-height:52vh;overflow:auto"><p class="rg-ket">Memuat Data Guru…</p></div>`);
  try {
    const r = await supaSemua.from("guru").select("id,nama,ruang,status_aktif,no_wa,email,jabatan").is("auth_user_id", null).order("nama");
    if (r.error) throw r.error;
    AK_TAUT.calon = r.data || [];
  } catch (e) { qs("ak-taut-daftar").innerHTML = `<p class="rg-ket" style="color:var(--bad)">${escapeHtml(e.message)}</p>`; return; }
  _akTautGambar();
}
function _akTautGambar() {
  const el = qs("ak-taut-daftar"); if (!el) return;
  const s = AK_TAUT.sumber, q = AK_TAUT.cari.trim().toLowerCase();
  const d = AK_TAUT.calon.filter((g) => (q ? g.nama.toLowerCase().includes(q) : _akNamaSama(g.nama, s.nama)))
    .sort((a, b) => (b.status_aktif === true) - (a.status_aktif === true)).slice(0, 40);
  const st = (g) => g.status_aktif === true ? ["Aktif", "22,163,74", "#15803d"] : g.status_aktif === false ? ["Nonaktif", "220,38,38", "#b91c1c"] : ["Status kosong", "100,116,139", "#475569"];
  el.innerHTML = d.map((g) => { const [l, rgb, w] = st(g); return `<div class="ak-alat-baris" style="align-items:center"><div><b>${escapeHtml(g.nama)}</b>
      <small><em style="font-style:normal;padding:1px 8px;border-radius:999px;background:rgba(${rgb},.12);color:${w};font-weight:700">${l}</em> · ${escapeHtml((g.ruang || []).map((x) => (typeof rgNamaPendek === "function" ? rgNamaPendek(x) : x)).join(", ") || "-")}${g.no_wa ? " · 📱 ada No. WA" : ""}${g.jabatan ? " · " + escapeHtml(g.jabatan) : ""}</small></div>
      <button class="btn btn-sm btn-accent" onclick="akTautkanKe('${g.id}')">🔗 Pilih</button></div>`; }).join("")
    || `<p class="rg-ket">${q ? "Tidak ada guru tanpa akun dengan nama itu." : "Tidak ada baris lain dengan nama yang sama. Cari nama lain di atas."}</p>`;
}
async function akTautkanKe(tujuanId) {
  const s = AK_TAUT.sumber, t = AK_TAUT.calon.find((x) => x.id === tujuanId); if (!s || !t) return;
  if (!(await konfirmasiTema(`Pindahkan akun ${s.username || s.email} ke baris Data Guru "${t.nama}"${t.status_aktif === true ? " (Aktif)" : ""}? Bila akun ini sudah dipakai di HP, guru cukup masuk ulang.`, { judul: "Tautkan Akun", ikon: "🔗", teksYa: "Ya, Tautkan" }))) return;
  const akun = { auth_user_id: s.auth_user_id, username: s.username || null, akun_menunggu: !!s.akun_menunggu };
  try {
    // 1) lepaskan dari baris lama dulu (satu akun hanya boleh menempel di satu baris)
    const a = await supaSemua.from("guru").update({ auth_user_id: null, username: null, akun_menunggu: false }).eq("id", s.id).select("id");
    if (a.error) throw a.error;
    if (!(a.data || []).length) throw new Error("Data Guru tidak bisa diubah dari aplikasi (izin database). Hubungi pengembang.");
    // 2) pasang ke baris yang benar; gagal → kembalikan ke baris lama
    const b = await supaSemua.from("guru").update({ ...akun, ...(t.email ? {} : { email: s.email || null }) }).eq("id", t.id).select("id");
    if (b.error || !(b.data || []).length) {
      await supaSemua.from("guru").update(akun).eq("id", s.id);
      throw new Error((b.error && b.error.message) || "Baris tujuan tidak bisa diubah. Akun dikembalikan ke baris lama.");
    }
    _rgLog?.("tautkan-akun", { dari: s.id, ke: t.id, guru: t.nama });
    closeModal?.(); toast(`Akun ditautkan ke ${t.nama}`, "ok"); rgBukaPengaturan("akun");
  } catch (e) { toast("Gagal menautkan: " + e.message, "err"); }
}
const _akAlamatApp = () => location.origin + location.pathname;

async function akUndang(guruId) {
  const g = AK_ATUR.guru.find((x) => x.id === guruId); if (!g) return;
  try { await akPanggilAdmin("undang", { guruId, redirectTo: _akAlamatApp() }); _rgLog?.("undang-akun", { guru: g.nama }); toast(`Undangan terkirim ke ${g.email}`, "ok"); rgBukaPengaturan("akun"); }
  catch (e) { toast(e.message, "err"); }
}
async function akUndangSemua() {
  const daftar = AK_ATUR.guru.filter((g) => !g.auth_user_id && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(g.email || "").trim()));
  if (!daftar.length) return;
  if (!(await konfirmasiTema(`Kirim email undangan ke ${daftar.length} guru? Setiap guru menerima tautan untuk membuat sandinya sendiri.`, { judul: "Undang Lewat Email", ikon: "✉️", teksYa: "Ya, Kirim" }))) return;
  const btn = qs("ak-undang-btn"); let ok = 0; const gagal = [];
  for (const g of daftar) {
    if (btn) btn.textContent = `Mengirim ${ok + gagal.length + 1}/${daftar.length}…`;
    try { await akPanggilAdmin("undang", { guruId: g.id, redirectTo: _akAlamatApp() }); ok++; }
    catch (e) { gagal.push(`${g.nama}: ${e.message}`); }
    await new Promise((r) => setTimeout(r, 1200)); // jeda supaya pengirim email tidak menolak
  }
  _rgLog?.("undang-akun", { jumlah: ok });
  openModal(`<h3>Undangan Terkirim</h3><p class="ds-catatan">${ok} dari ${daftar.length} guru menerima email undangan.</p>${gagal.length ? `<p class="ds-catatan"><b>Gagal:</b></p><ul class="ds-hasil">${gagal.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : ""}<button class="btn btn-accent" style="width:100%" onclick="closeModal();rgBukaPengaturan('akun')">Selesai</button>`);
}
