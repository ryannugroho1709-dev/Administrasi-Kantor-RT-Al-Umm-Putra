// ============================================================
//  KAS — CATAT LEWAT TELEGRAM (ruang B&C Putra dan Paket A, Admin & Bendahara)
//  Bot-nya di functions/api/telegram.js (Cloudflare). Di sini: kartu di tab Atur untuk
//  menyambungkan / memutus akun Telegram. Data di kv "kas:telegram":
//    bot (username), c:<chatId> = orang tersambung, k:<kode> = kode sambung (15 menit).
// ============================================================
const KTG = { kv: null };
const _ktgBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof isBendahara === "function" && isBendahara());
// Bot per lembaga: Putra → /api/telegram (TG_TOKEN, GEMINI_KEY); Paket A → /api/telegram-a (TG_TOKEN_A, GEMINI_KEY_A)
const _KTG_BOT = { Pa: { jalur: "/api/telegram", akhiran: "" }, A: { jalur: "/api/telegram-a", akhiran: "_A" } };
const _ktgBot = () => _KTG_BOT[(typeof STATE !== "undefined" && STATE.ruang) || "Pa"] || _KTG_BOT.Pa;
const _ktgRuangOk = () => typeof STATE === "undefined" || !STATE.ruang || !!_KTG_BOT[STATE.ruang];

async function _ktgMuat() { KTG.kv = (await _kvAmbil("kas:telegram", {})) || {}; return KTG.kv; }
function _ktgKartuHtml() {
  if (!_ktgRuangOk() || !_ktgBoleh()) return "";
  return `<div class="card ktg" id="ktg-kartu" style="margin-bottom:12px">${_ktgIsi()}</div>`;
}
function _ktgIsi() {
  const kv = KTG.kv, e = escapeHtml;
  if (!kv) return `<div class="ktg-kepala"><span class="ktg-ikon">✈️</span><div><b>Catat Lewat Telegram</b><small>Memuat…</small></div></div>`;
  const orang = Object.entries(kv).filter(([k]) => k.startsWith("c:")).map(([k, v]) => ({ k, ...v }));
  const saya = orang.some((o) => o.guru_id === STATE.guruId);
  return `<div class="ktg-kepala"><span class="ktg-ikon">✈️</span>
      <div style="flex:1;min-width:0"><b>Catat Lewat Telegram</b><small>Cukup chat ke bot: <code>Aqua 20</code>, <code>+ SPP Fatih 150</code>, atau kirim foto bukti transfer — langsung tercatat di sini beserta foto buktinya.</small></div>
      <span class="ktg-status ${kv.bot ? "on" : ""}">${kv.bot ? `● @${e(kv.bot)}` : "Belum dipasang"}</span></div>
    ${orang.length ? `<div class="ktg-daftar">${orang.map((o) => `<div class="ktg-orang"><span>👤</span><div><b>${e(o.nama)}</b><small>Telegram: ${e(o.tg || "-")}${o.un ? " (@" + e(o.un) + ")" : ""} · sejak ${new Date(o.sejak).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</small></div>
        ${isAdmin() || o.guru_id === STATE.guruId ? `<button type="button" class="btn btn-ghost" onclick="ktgPutus('${e(o.k)}')">Putuskan</button>` : ""}</div>`).join("")}</div>` : ""}
    <div class="ktg-aksi">
      ${kv.bot ? `<button type="button" class="btn btn-accent" onclick="ktgSambung()">${saya ? "➕ Sambungkan HP Lain" : "🔗 Sambungkan Telegram Saya"}</button>` : ""}
      <button type="button" class="btn btn-ghost" onclick="ktgPanduan()">📘 ${kv.bot ? "Panduan & Cara Pakai" : "Cara Memasang Bot"}</button>
      ${isAdmin() ? `<a class="btn btn-ghost" href="${location.origin}${_ktgBot().jalur}?pasang=1" target="_blank" rel="noopener">🔧 ${kv.bot ? "Periksa Bot" : "Pasang Bot"}</a>` : ""}
    </div>`;
}
async function _ktgSegarkan() { try { await _ktgMuat(); } catch (e) { KTG.kv = {}; } const el = qs("ktg-kartu"); if (el) el.innerHTML = _ktgIsi(); }

async function ktgSambung() {
  const kode = String(Math.floor(100000 + Math.random() * 900000));
  const g = (LOOKUP.guruAll || []).find((x) => x.id === STATE.guruId);
  try { await _kvGabung("kas:telegram", { ["k:" + kode]: { guru_id: STATE.guruId, nama: g?.nama || STATE.guruNama || "Bendahara", s: Date.now() + 15 * 60e3 } }); }
  catch (e) { toast("Gagal membuat kode: " + (e.message || e), "err"); return; }
  const bot = KTG.kv?.bot;
  openModal(`<div class="ktg-modal">
    <h3>🔗 Sambungkan Telegram</h3>
    <div class="ktg-kode">${kode.slice(0, 3)} ${kode.slice(3)}</div>
    <p>Buka dari HP yang ada Telegram-nya, lalu tekan <b>Mulai / Start</b>. Kode berlaku 15 menit.</p>
    <a class="btn btn-accent" style="width:100%;text-decoration:none;display:block;text-align:center" href="https://t.me/${encodeURIComponent(bot)}?start=${kode}" target="_blank" rel="noopener">✈️ Buka Telegram</a>
    <p style="font-size:12px;color:var(--text-secondary)">Kalau tombol tidak jalan: cari <b>@${escapeHtml(bot)}</b> di Telegram, lalu kirim <code>/sambung ${kode}</code></p>
    <button type="button" class="btn btn-ghost" style="width:100%" onclick="closeModal();_ktgSegarkan()">✓ Sudah Tersambung</button>
  </div>`);
}
async function ktgPutus(k) {
  if (!(await konfirmasiTema("Putuskan akun Telegram ini? Setelah diputus, chat dari akun itu tidak dicatat lagi.", { ikon: "✈️", judul: "Putuskan Telegram" }))) return;
  try { await _kvGabung("kas:telegram", { [k]: null }); toast("Telegram diputus", "ok"); } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  _ktgSegarkan();
}
function ktgPanduan() {
  const bot = KTG.kv?.bot;
  openModal(`<div class="ktg-modal ktg-panduan">
    <h3>✈️ Catat Kas Lewat Telegram</h3>
    <h4>Cara mencatat</h4>
    <ul>
      <li><code>Aqua 20</code> → keluar <b>Rp 20.000</b> (angka kecil = ribuan)</li>
      <li><code>Faros jubah 300rb</code> · <code>Kain lap 2 x 5000</code></li>
      <li><code>+ SPP Fatih 150</code> → tanda <b>+</b> = uang <b>masuk</b></li>
      <li><code>5/12 Bensin 25</code> → tanggal di depan; tanpa tanggal = hari ini</li>
      <li>Banyak baris dalam satu pesan = banyak transaksi sekaligus</li>
      <li><code>#bank</code> → dicatat di rekening bank (bawaan <b>Kas Tunai</b>)</li>
      <li>📷 <b>Foto bukti transfer / nota</b> + keterangan di caption (mis. <code>Bayar jahit 300</code>) → langsung tercatat beserta buktinya. Tanpa caption, bot menanyakan nominalnya.</li>
      <li>🧠 <b>Tulis bebas</b> juga bisa (bila AI aktif): <code>kemarin bensin 30rb sama parkir 2rb</code>, <code>tadi salah, aqua 25rb bukan 20</code>, <code>berapa belanja makan bulan ini?</code> — hasilnya diperiksa dulu, dan bot mengingat koreksi Anda.</li>
      <li>Tiap catatan ada tombol <b>↩️ Batalkan</b> & <b>⇄ Jadikan Masuk/Keluar</b>. Perintah: <code>/saldo</code>, <code>/bulanini</code></li>
    </ul>
    ${bot ? "" : `<h4>Memasang bot (sekali saja, ± 20 menit, gratis)</h4>
    <ol>
      <li><b>Buat bot</b>: di Telegram cari <b>@BotFather</b> → kirim <code>/newbot</code> → beri nama & username (berakhiran <code>bot</code>) → salin <b>kode bot</b>. Jangan dibagikan ke siapa pun.</li>
      <li><b>Skrip Google Drive</b>: dari akun Google bendahara buka <b>script.google.com</b> → Proyek baru → tempel isi berkas <code>apps-script/kas-bendahara/Kode.gs</code> → ganti <code>KUNCI</code> dengan kata rahasia buatan sendiri → Layanan (+) <b>Drive API</b> → jalankan <b>izinkanSekali</b> → Terapkan sebagai <b>Aplikasi web</b> (Jalankan sebagai: Saya · Akses: Siapa saja) → salin URL-nya.</li>
      <li><b>Cloudflare</b> → Workers & Pages → aplikasigurukelasrtputra → Settings → Variables and Secrets → tambah <code>TG_TOKEN${_ktgBot().akhiran}</code> (kode bot) dan <code>GEMINI_KEY${_ktgBot().akhiran}</code> (kunci AI dari aistudio.google.com, akun Google tersendiri), <code>KAS_KUNCI</code> (kata rahasia), <code>KAS_DRIVE_URL</code> (URL skrip) → Save → Deployments → Retry deployment.</li>
      <li>Admin tekan <b>🔧 Pasang Bot</b> di kartu ini, lalu <b>Sambungkan Telegram Saya</b>.</li>
    </ol>
    <p style="font-size:12px;color:var(--text-secondary)">Panduan lengkap bergambar: berkas <code>apps-script/kas-bendahara/PANDUAN.md</code>.</p>`}
  </div>`);
}

// Tempelkan kartu di atas tab Atur
(function () {
  if (typeof htmlKasAtur !== "function") return;
  const asli = htmlKasAtur;
  htmlKasAtur = function () {
    const h = _ktgKartuHtml() + asli.apply(this, arguments);
    if (_ktgRuangOk() && _ktgBoleh()) setTimeout(_ktgSegarkan, 0);
    return h;
  };
  const css = `.ktg{background:linear-gradient(135deg,rgba(34,158,217,.09),var(--card-bg,#fff) 60%);border:1px solid rgba(34,158,217,.25)}
.ktg-kepala{display:flex;gap:12px;align-items:flex-start}.ktg-kepala b{font-size:14.5px}.ktg-kepala small{display:block;font-size:12px;color:var(--text-secondary);line-height:1.5;margin-top:2px}
.ktg-ikon{width:42px;height:42px;border-radius:14px;display:grid;place-content:center;font-size:21px;background:linear-gradient(135deg,#2AABEE,#229ED9);color:#fff;box-shadow:0 8px 18px -8px rgba(34,158,217,.8);flex-shrink:0}
.ktg-status{font-size:11px;font-weight:800;padding:4px 10px;border-radius:99px;background:var(--surface-2,#f1f5f9);color:var(--text-secondary);white-space:nowrap}.ktg-status.on{background:rgba(22,163,74,.12);color:#15803d}
.ktg-daftar{display:grid;gap:6px;margin-top:10px}.ktg-orang{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:var(--surface-2,#f8fafc)}.ktg-orang div{flex:1;min-width:0}.ktg-orang small{display:block;font-size:11px;color:var(--text-secondary)}.ktg-orang .btn{padding:5px 10px;font-size:11px}
.ktg-aksi{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.ktg-aksi .btn{font-size:12px;text-decoration:none}
.ktg-modal p{font-size:13px;line-height:1.6}.ktg-kode{font-size:38px;font-weight:900;letter-spacing:6px;text-align:center;padding:14px;border-radius:16px;background:linear-gradient(135deg,rgba(34,158,217,.12),rgba(34,158,217,.04));color:#1b7fb3;margin:6px 0 10px;font-variant-numeric:tabular-nums}
.ktg-panduan h4{margin:14px 0 6px;font-size:13.5px}.ktg-panduan ul,.ktg-panduan ol{padding-left:18px;font-size:12.5px;line-height:1.7;margin:0}.ktg-panduan code,.ktg code{background:var(--surface-2,#f1f5f9);padding:1px 6px;border-radius:6px;font-size:.92em}
@media(max-width:640px){.ktg-kepala{flex-wrap:wrap}.ktg-aksi .btn{flex:1 1 100%;text-align:center}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

// ── Pembaruan langsung: catatan dari Telegram muncul tanpa refresh ──
// Bot mengirim sinyal "kas-pa" (Supabase Realtime broadcast) setiap mencatat/membatalkan.
// Cadangan: saat aplikasi dibuka lagi (pindah dari Telegram) daftar kas dimuat ulang diam-diam.
const _ktgTampil = () => { const r = qs("kas-root"); return !!(r && r.offsetParent !== null && KAS.siap); };
let _ktgMuatTerakhir = 0, _ktgSedangMuat = false;
async function _ktgMuatUlang(pesan) {
  if (!_ktgTampil() || _ktgSedangMuat) return;
  const fokus = document.activeElement;
  if (fokus && qs("kas-root").contains(fokus) && /INPUT|TEXTAREA|SELECT/.test(fokus.tagName) && !pesan) return; // jangan ganggu yang sedang mengetik
  _ktgSedangMuat = true;
  try {
    const sebelum = KAS.semua.length, akhirLama = KAS.semua[0]?.id;
    await kasMuatTransaksi(); _ktgMuatTerakhir = Date.now();
    if (KAS.semua.length !== sebelum || KAS.semua[0]?.id !== akhirLama || pesan) {
      const y = window.scrollY; renderKas(); window.scrollTo(0, y);
      if (pesan) toast(pesan, "info");
    }
  } catch (e) { /* diam: dicoba lagi nanti */ } finally { _ktgSedangMuat = false; }
}
function _ktgPantau() {
  if (KTG.kanal || !_ktgRuangOk() || typeof supaSemua === "undefined") return;
  try { KTG.kanal = supaSemua.channel("kas-pa").on("broadcast", { event: "berubah" }, () => setTimeout(() => _ktgMuatUlang("📲 Kas diperbarui dari Telegram"), 400)).subscribe(); } catch (e) { KTG.kanal = null; }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - _ktgMuatTerakhir > 15000) _ktgMuatUlang(); });
window.addEventListener("focus", () => { if (Date.now() - _ktgMuatTerakhir > 15000) _ktgMuatUlang(); });
(function () {
  if (typeof renderKasInit !== "function") return;
  const asli = renderKasInit;
  renderKasInit = async function () { _ktgPantau(); const h = await asli.apply(this, arguments); _ktgMuatTerakhir = Date.now(); return h; };
})();
