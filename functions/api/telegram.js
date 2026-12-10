// ============================================================
//  BOT TELEGRAM KAS BENDAHARA (Cloudflare Pages Function) — ruang B&C Putra ("Pa")
//  POST /api/telegram   ← pesan dari Telegram (webhook)
//  GET  /api/telegram?pasang=1  → memasang webhook + daftar perintah (sekali, setelah TG_TOKEN diisi)
//
//  Pengaturan di Cloudflare (Pages → aplikasigurukelasrtputra → Settings → Variables and Secrets):
//    TG_TOKEN       kode bot dari @BotFather                         (wajib)
//    KAS_DRIVE_URL  alamat Web App skrip Google "Kas Bendahara SPP"   (untuk foto bukti)
//    KAS_KUNCI      kata rahasia yang SAMA dengan di skrip Google     (untuk foto bukti)
//
//  Hanya akun Telegram yang sudah disambungkan dari aplikasi (Kas → Atur → Catat Lewat Telegram,
//  khusus Admin & Bendahara) yang boleh mencatat. Data sambungan di kuliah_pengaturan "kas:telegram".
// ============================================================
const SB = "https://izvsypocfpaerahfpgrk.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6dnN5cG9jZnBhZXJhaGZwZ3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MjI2ODQsImV4cCI6MjEwMjk5ODY4NH0.bU2mSuh0S0rbcgp6xQ4A5ZZzb2o4T-p1ylbl9DlVqJ0"; // kunci publik aplikasi (sama dengan src/config.js)
const RUANG = "Pa";
const KV = "kas:telegram";
const BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BLN_TEKS = { jan: 1, januari: 1, feb: 2, peb: 2, februari: 2, pebruari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, ags: 8, agus: 8, agustus: 8, aug: 8, sep: 9, sept: 9, september: 9, okt: 10, oct: 10, oktober: 10, nov: 11, nop: 11, november: 11, nopember: 11, des: 12, dec: 12, desember: 12 };
const BLN_RE = Object.keys(BLN_TEKS).sort((a, b) => b.length - a.length).join("|");

// ── Supabase ──
async function sb(path, opt = {}) {
  const r = await fetch(SB + "/rest/v1/" + path, { ...opt, headers: { apikey: ANON, Authorization: "Bearer " + ANON, "x-ruang": RUANG, "Content-Type": "application/json", ...(opt.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Database ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
async function kvAmbil() { const r = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(KV)}&select=nilai`); return (r && r[0] && r[0].nilai) || {}; }
async function kvGabung(potongan) { return sb("rpc/kv_gabung", { method: "POST", body: JSON.stringify({ p_kunci: KV, p_isi: potongan }) }); }

// ── Telegram ──
async function tg(env, metode, isi) {
  const r = await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${metode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) });
  return r.json().catch(() => ({}));
}
const kirim = (env, chat, teks, tombol) => tg(env, "sendMessage", { chat_id: chat, text: teks, parse_mode: "HTML", disable_web_page_preview: true, ...(tombol ? { reply_markup: { inline_keyboard: tombol } } : {}) });
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rp = (n) => "Rp " + Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
async function rahasia(token) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kas-bot:" + token));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}
const kunciAcak = () => Math.random().toString(36).slice(2, 10);
const hariIni = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
const tglTeks = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${BLN[m - 1].slice(0, 3)} ${y}`; };

// ── Membaca teks catatan (sama gayanya dengan Catat Banyak di aplikasi) ──
function iso(y, m, d) { if (y < 100) y += 2000; if (!(y > 1990 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null; return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; }
function bacaTanggal(s, tahun) {
  s = String(s).toLowerCase().trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return iso(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/); if (m) return iso(+m[3], +m[2], +m[1]);
  m = s.match(new RegExp(`^(\\d{1,2})[\\s-]+(${BLN_RE})\\.?(?:[\\s,-]+(\\d{4}))?`)); if (m) return iso(m[3] ? +m[3] : tahun, BLN_TEKS[m[2]], +m[1]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})$/); if (m) return iso(tahun, +m[2], +m[1]);
  return null;
}
const TGL_RE = new RegExp(`^(\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{1,2}[\\s-]+(?:${BLN_RE})\\.?(?:[\\s,-]+\\d{4})?(?![a-z])|\\d{1,2}/\\d{1,2}(?![\\d/]))`, "i");
const UANG_RE = /rp\.?\s*\d[\d.,]*|\d+(?:[.,]\d+)?\s*(?:rb|ribu|k|jt|juta)\b|\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\b\d{4,}\b/gi;
function angka(tok) {
  const s = String(tok).toLowerCase().trim();
  const u = s.match(/^(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)$/);
  if (u) return Math.round(Number(u[1].replace(",", ".")) * (/^j/.test(u[2]) ? 1e6 : 1e3));
  return Number(s.replace(/[.,]\d{1,2}$/, "").replace(/\D/g, "")) || 0;
}
const MASUK_RE = /^\s*masuk\b|\b(uang masuk|dana masuk|transfer masuk|top ?up|isi (saldo|kas)|tambah (saldo|kas|dana)|modal|pencairan|dropping|pemasukan|diterima|terima|setoran|spp|syahriah|infa[qk]|donasi|sedekah|shodaqoh|sumbangan|hibah|kembalian|pengembalian)\b/i;
function uraiBaris(baris, ctx) {
  let s = String(baris).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim();
  s = s.replace(/^\s*\[([^\]]{6,30})\]\s*[^:]{1,40}:\s*/, (_, w) => { const d = w.match(/\d{1,2}\/\d{1,2}\/\d{2,4}/); return d ? d[0] + " " : ""; });
  if (!s) return null;
  const tag = {}; s = s.replace(/#(\w+)/g, (_, t) => { tag[t.toLowerCase()] = 1; return ""; }).trim();
  const masukTanda = /^\+/.test(s) || /^masuk\b/i.test(s);
  s = s.replace(/^[+\-•*]\s*/, "").replace(/^(masuk|keluar)\s*:?\s*/i, "");
  let tanggal = null;
  const mt = s.match(TGL_RE);
  if (mt) { tanggal = bacaTanggal(mt[0].replace(/\s+/g, " "), +(ctx.tgl || hariIni()).slice(0, 4)); if (tanggal) s = s.slice(mt[0].length).trim(); }
  const toks = []; let m; UANG_RE.lastIndex = 0;
  while ((m = UANG_RE.exec(s))) { if (/^(19|20)\d{2}$/.test(m[0].trim())) continue; toks.push({ i: m.index, n: angka(m[0]) }); }
  let ribuan = false;
  if (!toks.length) { const mr = s.match(/(?:^|\s)(\d{1,3}(?:,\d{1,2})?)\s*$/); if (mr && /[a-z]{2}/i.test(s.slice(0, mr.index))) { toks.push({ i: mr.index + mr[0].indexOf(mr[1]), n: Math.round(Number(mr[1].replace(",", ".")) * 1000) }); ribuan = true; } }
  if (!toks.length) return null;
  let uraian = s.slice(0, toks[0].i).trim(), nominal = toks[toks.length - 1].n;
  const mq = uraian.match(/(?:^|\s)(\d{1,3})\s*(?:x|×|@)\s*$/i);
  if (mq && toks.length === 1) { nominal *= +mq[1]; uraian = uraian.slice(0, mq.index).trim() + ` (${mq[1]} × ${rp(toks[0].n)})`; }
  uraian = uraian.replace(/\s*(rp\.?|[-–|:@])\s*$/i, "").trim();
  if (!nominal || !/[a-z]{2}/i.test(uraian)) return null;
  if (tanggal) ctx.tgl = tanggal;
  return { tanggal: tanggal || ctx.tgl || hariIni(), uraian, nominal, jenis: masukTanda || MASUK_RE.test(uraian) ? "masuk" : "keluar", tag, ribuan };
}
const TEBAK = {
  masuk: [[/spp|infa[qk]|syahriah|syariah|iuran|bulanan/, /infaq|spp/], [/donasi|sedekah|shodaqo|sodaqo|zakat|wakaf|hamba allah|donatur/, /donasi|sedekah/], [/hibah|bantuan|santunan/, /bantuan|hibah/]],
  keluar: [
    [/honor|gaji|insentif|bisyarah|ustadz|ustaz|uang lelah|transport guru/, /honor|insentif/],
    [/listrik|pln|token|pdam|internet|wifi|wi-fi|indihome|pulsa|kuota|air bersih/, /listrik|air|internet/],
    [/bensin|bbm|pertalite|solar|ongkos|transport|ojek|parkir|angkot|travel|sewa mobil/, /transport/],
    [/makan|konsumsi|snack|kue|beras|lauk|sayur|ayam|ikan|telur|minyak|gula|kopi|teh\b|galon|air minum|aqua|nasi|bumbu|gas|elpiji|lpg|mie|roti|buah|daging|tahu|tempe/, /konsumsi/],
    [/atk|kertas|pulpen|pena|spidol|tinta|print|fotokopi|fotocopy|map\b|buku|perlengkapan|sabun|deterjen|pembersih|sapu|tisu|plastik/, /atk|perlengkapan/],
    [/perbaik|servis|service|tukang|\bcat\b|semen|bangunan|renov|keran|lampu|pipa|kunci|genteng|plafon/, /perawatan|gedung/],
    [/kegiatan|lomba|wisata|outing|hadiah|piala|wisuda|haflah|kemah|santri/, /kegiatan/],
  ],
};
function tebakKategori(kategori, jenis, teks, tag) {
  const daftar = kategori.filter((k) => k.jenis === jenis);
  for (const t of Object.keys(tag || {})) { const k = daftar.find((x) => x.nama.toLowerCase().replace(/[^a-z]/g, "").startsWith(t)); if (k) return k; }
  const u = String(teks || "").toLowerCase();
  for (const [re, reKat] of TEBAK[jenis]) if (re.test(u)) { const k = daftar.find((x) => reKat.test(x.nama.toLowerCase())); if (k) return k; }
  return daftar.find((k) => /lain/i.test(k.nama)) || daftar[daftar.length - 1] || null;
}

// ── Membaca foto bukti transfer / struk (teks hasil OCR dari Google Drive) ──
function bacaBukti(teks) {
  const baris = String(teks || "").replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean);
  const rpDi = (b) => { const m = b.match(/(?:rp|idr)\.?\s*([\d][\d.,]*)/i) || b.match(/\b(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?)\b/); return m ? angka(m[1]) : 0; };
  let nominal = 0;
  for (let i = 0; i < baris.length; i++) {
    if (!/(total|jumlah|nominal|nilai transfer|nilai transaksi|amount|grand)/i.test(baris[i]) || /(biaya|admin|fee)/i.test(baris[i])) continue;
    const n = rpDi(baris[i]) || rpDi(baris[i + 1] || "");
    if (n) { nominal = n; if (/total/i.test(baris[i])) break; }
  }
  if (!nominal) nominal = Math.max(0, ...baris.filter((b) => /(rp|idr)\.?\s*\d/i.test(b)).map(rpDi));
  let tanggal = null;
  for (const b of baris) {
    const m = b.toLowerCase().match(new RegExp(`(\\d{1,2})[\\s-]+(${BLN_RE})[a-z]*\\.?[\\s,-]+(\\d{4})|(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4})|(\\d{4})-(\\d{2})-(\\d{2})`));
    if (m) { tanggal = m[1] ? iso(+m[3], BLN_TEKS[m[2]], +m[1]) : m[4] ? iso(+m[6], +m[5], +m[4]) : iso(+m[7], +m[8], +m[9]); if (tanggal) break; }
  }
  const ambil = (re) => { for (let i = 0; i < baris.length; i++) { if (!re.test(baris[i])) continue; const sisa = baris[i].replace(re, "").replace(/^[\s:.-]+/, "").trim(); const v = sisa && /[a-z]{2}/i.test(sisa) ? sisa : baris[i + 1] || ""; if (/[a-z]{2}/i.test(v) && !/(rp|idr)\s*\d/i.test(v)) return v.replace(/\s+/g, " ").slice(0, 60); } return ""; };
  const penerima = ambil(/^(nama penerima|penerima|tujuan|kepada|ke rekening|rekening tujuan|merchant|nama merchant)\b/i);
  const berita = ambil(/^(berita|keterangan|catatan|deskripsi|pesan)\b/i);
  return { nominal, tanggal, penerima, berita };
}

// ── Mencatat ──
async function master() {
  const [akun, kategori] = await Promise.all([sb("kas_akun?aktif=eq.true&order=urutan"), sb("kas_kategori?aktif=eq.true&order=urutan")]);
  return { akun: akun || [], kategori: kategori || [] };
}
function pilihAkun(akun, tag) {
  if (tag && (tag.bank || tag.tf || tag.rekening)) { const b = akun.find((a) => a.jenis !== "tunai"); if (b) return b; }
  return akun.find((a) => a.jenis === "tunai") || akun[0];
}
async function nomorBerikut(jenis, tanggal, cache) {
  const awal = `${jenis === "masuk" ? "KM" : "KK"}/${tanggal.slice(0, 7).replace("-", "")}/`;
  if (cache[awal] == null) {
    const r = await sb(`kas_transaksi?select=nomor_bukti&nomor_bukti=like.${encodeURIComponent(awal)}*&order=nomor_bukti.desc&limit=1`);
    cache[awal] = r && r[0] ? Number(String(r[0].nomor_bukti).split("/").pop()) || 0 : 0;
  }
  cache[awal]++;
  return awal + String(cache[awal]).padStart(3, "0");
}
async function simpanTransaksi(daftar, orang, m) {
  const cache = {}, t0 = Date.now(), rows = [];
  for (let i = 0; i < daftar.length; i++) {
    const b = daftar[i], akun = pilihAkun(m.akun, b.tag), kat = tebakKategori(m.kategori, b.jenis, b.uraian, b.tag);
    rows.push({ jenis: b.jenis, tanggal: b.tanggal, nominal: Math.round(b.nominal), akun_id: akun.id, akun_tujuan_id: null, kategori_id: kat ? kat.id : null,
      pihak: null, keterangan: b.uraian, metode: b.tag && (b.tag.bank || b.tag.tf) ? "Transfer" : "Tunai", dicatat_oleh: orang.guru_id || null, dihapus: false,
      bukti_url: b.bukti || null, dibuat_at: new Date(t0 + i).toISOString(), nomor_bukti: await nomorBerikut(b.jenis, b.tanggal, cache) });
  }
  return sb("kas_transaksi", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(rows) });
}
async function saldoAkun(akun) {
  let saldo = Number(akun.saldo_awal) || 0;
  for (let a = 0; ; a += 1000) {
    const r = await sb(`kas_transaksi?select=jenis,nominal,akun_id,akun_tujuan_id&dihapus=eq.false&or=(akun_id.eq.${akun.id},akun_tujuan_id.eq.${akun.id})`, { headers: { Range: `${a}-${a + 999}` } });
    for (const t of r) {
      const n = Number(t.nominal) || 0;
      if (t.jenis === "masuk" && t.akun_id === akun.id) saldo += n;
      else if (t.jenis === "keluar" && t.akun_id === akun.id) saldo -= n;
      else if (t.jenis === "transfer") { if (t.akun_id === akun.id) saldo -= n; if (t.akun_tujuan_id === akun.id) saldo += n; }
    }
    if (r.length < 1000) break;
  }
  return saldo;
}
// Beri tahu aplikasi yang sedang membuka Kas supaya langsung menampilkan perubahan (Supabase Realtime broadcast)
async function siarkan() {
  try { await fetch(`${SB}/realtime/v1/api/broadcast`, { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ topic: "kas-pa", event: "berubah", payload: { t: Date.now() } }] }) }); } catch (e) { /* aplikasi tetap memuat ulang saat dibuka */ }
}
const GARIS = "━━━━━━━━━━━━━━━━━━";
const kolom = (label, nilai) => label.padEnd(14) + ": " + nilai;
function blokSaldoHtml(namaAkun, sebelum, masuk, keluar) {
  const sesudah = sebelum + masuk - keluar;
  return `🏦 <b>${esc(namaAkun)}</b>\n<pre>${[kolom("Saldo sebelum", (sebelum < 0 ? "🔴 −" : "") + rp(sebelum)), masuk ? kolom("Uang masuk", "➕ " + rp(masuk)) : "", keluar ? kolom("Uang keluar", "➖ " + rp(keluar)) : "", kolom("Saldo sesudah", (sesudah < 0 ? "🔴 −" : "🟢 ") + rp(sesudah))].filter(Boolean).join("\n")}</pre>${sesudah < 0 ? `\n⛔ <b>Saldo kurang ${rp(sesudah)}</b> — uang keluar lebih besar dari uang yang ada. Catat dulu uang masuknya (top up), mis. <code>+ Terima dana dari bendahara 500rb</code>, atau periksa lagi angkanya.` : ""}`;
}
// Daftar transaksi dikelompokkan per tanggal (dipakai untuk laporan & pratinjau)
function daftarHtml(items, maks = 25) {
  const perTgl = {}; items.forEach((r, i) => { (perTgl[r.tanggal] = perTgl[r.tanggal] || []).push({ r, i }); });
  const out = []; let n = 0;
  for (const tgl of Object.keys(perTgl).sort()) {
    if (n >= maks) break;
    out.push(`📅 <b>${tglTeks(tgl)}</b>`);
    for (const { r } of perTgl[tgl]) { if (n++ >= maks) break; out.push(`${r.jenis === "masuk" ? "➕" : "➖"} ${esc(r.uraian)} — <b>${rp(r.nominal)}</b>${r.info ? `\n     <i>${r.info}</i>` : ""}`); }
  }
  if (items.length > maks) out.push(`<i>… dan ${items.length - maks} transaksi lainnya (lihat di aplikasi)</i>`);
  return out.join("\n");
}
// Hanya pesan bot TERAKHIR yang tombolnya aktif. Tombol pesan sebelumnya dihapus & kuncinya dibuang,
// supaya tidak ada simpan/batal dobel karena kepencet di pesan lama.
async function matikanLama(env, chat, baru) {
  const kv = await kvAmbil(), lama = kv["a:" + chat] || [];
  const pot = { ["a:" + chat]: baru ? [baru] : [] };
  await Promise.all(lama.filter((x) => !baru || x.id !== baru.id).map(async (x) => {
    try { await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: x.id, reply_markup: { inline_keyboard: [] } }); } catch (e) { /* pesan sudah tidak ada */ }
    if (x.k) pot[x.k] = null;
    pot[`r:${chat}:${x.id}`] = null;
  }));
  await kvGabung(pot);
}
async function laporCatat(env, chat, rows, m, judul) {
  await siarkan();
  const kat = (id) => m.kategori.find((k) => k.id === id);
  const kunci = kunciAcak();
  await kvGabung({ ["b:" + kunci]: { chat, ids: rows.map((r) => r.id), t: Date.now() } });
  const items = rows.map((r) => ({ tanggal: r.tanggal, jenis: r.jenis, uraian: r.keterangan, nominal: Number(r.nominal), info: `${esc(kat(r.kategori_id)?.nama || "Tanpa kategori")} · ${esc(r.nomor_bukti || "")}${r.bukti_url ? " · 📎 bukti" : ""}` }));
  const akunIds = [...new Set(rows.map((r) => r.akun_id))];
  const saldo = await Promise.all(akunIds.map(async (id) => {
    const a = m.akun.find((x) => x.id === id), sesudah = await saldoAkun(a);
    const ms = rows.filter((r) => r.akun_id === id && r.jenis === "masuk").reduce((t, r) => t + Number(r.nominal), 0);
    const kl = rows.filter((r) => r.akun_id === id && r.jenis === "keluar").reduce((t, r) => t + Number(r.nominal), 0);
    return blokSaldoHtml(a.nama, sesudah - ms + kl, ms, kl);
  }));
  const tombol = [[{ text: rows.length > 1 ? `↩️ Batalkan ${rows.length} Catatan` : "↩️ Batalkan", callback_data: "b|" + kunci }]];
  if (rows.length === 1) tombol[0].push({ text: rows[0].jenis === "masuk" ? "⇄ Jadikan Keluar" : "⇄ Jadikan Masuk", callback_data: "j|" + kunci });
  const h = await kirim(env, chat, `✅ <b>${esc(judul || `Tercatat ${rows.length} transaksi`)}</b>\n${GARIS}\n${daftarHtml(items)}\n${GARIS}\n${saldo.join("\n")}\n\n<i>Tombol di pesan sebelumnya otomatis dimatikan.</i>`, tombol);
  if (h && h.result) await matikanLama(env, chat, { id: h.result.message_id, k: "b:" + kunci });
  return h;
}

// ── Pesan masuk ──
async function prosesPesan(env, pesan) {
  const chat = pesan.chat && pesan.chat.id;
  if (!chat || pesan.chat.type !== "private") return;
  const teks = String(pesan.text || pesan.caption || "").trim();
  const kv = await kvAmbil();
  const kodeM = teks.match(/^\/(?:start|sambung)\s+(\d{6})\b/i);
  if (kodeM) {
    const k = kv["k:" + kodeM[1]];
    if (!k || Date.now() > k.s) return kirim(env, chat, "❌ Kode sambung salah atau sudah lewat 15 menit. Buat kode baru di aplikasi: <b>Kas Bendahara → Atur → Catat Lewat Telegram</b>.");
    await kvGabung({ ["c:" + chat]: { guru_id: k.guru_id, nama: k.nama, tg: [pesan.from?.first_name, pesan.from?.last_name].filter(Boolean).join(" "), un: pesan.from?.username || "", sejak: Date.now() }, ["k:" + kodeM[1]]: null });
    return kirim(env, chat, `✅ Tersambung sebagai <b>${esc(k.nama)}</b>.\n\n${BANTUAN}`);
  }
  const orang = kv["c:" + chat];
  if (!orang) return kirim(env, chat, "Assalamu'alaikum. Bot ini khusus mencatat <b>Kas Bendahara SPP</b> Rumah Tahfizh Putra.\n\nAkun Telegram ini belum tersambung. Minta Admin / Bendahara membuka aplikasi: <b>Kas Bendahara → Atur → Catat Lewat Telegram</b>, lalu tekan <b>Sambungkan Telegram Saya</b>.");
  if (/^\/(start|bantuan|help)\b/i.test(teks)) return kirim(env, chat, `Assalamu'alaikum, ${esc(orang.nama)}.\n\n${BANTUAN}`);
  const m = await master();
  if (!m.akun.length) return kirim(env, chat, "Belum ada akun kas di aplikasi. Tambahkan dulu di Kas Bendahara → Atur.");
  if (/^\/saldo\b/i.test(teks)) {
    const s = await Promise.all(m.akun.map(async (a) => `• ${esc(a.nama)}: <b>${rp(await saldoAkun(a))}</b>`));
    return kirim(env, chat, `💰 <b>Saldo sekarang</b>\n${s.join("\n")}`);
  }
  if (/^\/bulanini\b/i.test(teks)) {
    const bln = hariIni().slice(0, 7), [y, mm] = bln.split("-").map(Number);
    const r = await sb(`kas_transaksi?select=jenis,nominal,kategori_id&dihapus=eq.false&tanggal=gte.${bln}-01&tanggal=lt.${mm === 12 ? `${y + 1}-01` : `${y}-${String(mm + 1).padStart(2, "0")}`}-01`);
    const jumlah = (j) => r.filter((t) => t.jenis === j).reduce((a, t) => a + Number(t.nominal), 0);
    const perKat = {}; r.filter((t) => t.jenis === "keluar").forEach((t) => { perKat[t.kategori_id] = (perKat[t.kategori_id] || 0) + Number(t.nominal); });
    const top = Object.entries(perKat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `• ${esc(m.kategori.find((k) => k.id === id)?.nama || "Tanpa kategori")}: ${rp(n)}`);
    return kirim(env, chat, `📊 <b>${BLN[mm - 1]} ${y}</b> (${r.length} transaksi)\n➕ Masuk: <b>${rp(jumlah("masuk"))}</b>\n➖ Keluar: <b>${rp(jumlah("keluar"))}</b>${top.length ? `\n\nPengeluaran terbesar:\n${top.join("\n")}` : ""}`);
  }
  // balasan (reply) untuk foto bukti yang menunggu
  const balasKe = pesan.reply_to_message && kv[`r:${chat}:${pesan.reply_to_message.message_id}`];
  if (balasKe && kv["t:" + balasKe] && pesan.text) return lengkapiTunda(env, chat, balasKe, kv["t:" + balasKe], pesan.text, orang, m, pesan.reply_to_message.message_id);
  // foto / berkas gambar / PDF
  const foto = pesan.photo ? pesan.photo[pesan.photo.length - 1] : pesan.document && /^(image\/|application\/pdf)/.test(pesan.document.mime_type || "") ? pesan.document : null;
  if (foto) return prosesFoto(env, chat, foto, pesan, teks, orang, m);
  if (!pesan.text) return;
  if (pesan.text.startsWith("/")) return kirim(env, chat, BANTUAN);
  const ctx = {}, daftar = pesan.text.split("\n").map((b) => uraiBaris(b, ctx)).filter(Boolean);
  if (!daftar.length) return kirim(env, chat, "🤔 Belum ada nominal yang terbaca. Contoh:\n<code>Aqua 20</code>  (= Rp 20.000)\n<code>Faros jubah 300rb</code>\n<code>+ SPP Fatih 150</code>  (uang masuk)");
  const rows = await simpanTransaksi(daftar, orang, m);
  return laporCatat(env, chat, rows, m, daftar.some((d) => d.ribuan) ? `Tercatat ${rows.length} transaksi (angka kecil dibaca ribuan)` : null);
}
const BANTUAN = `<b>Cara mencatat</b> — kirim seperti catatan WA, satu baris satu transaksi:
<code>Aqua 20</code>  → keluar Rp 20.000
<code>Faros jubah 300rb</code>
<code>Kain lap 2 x 5000</code>
<code>+ SPP Fatih 150</code>  → tanda + berarti <b>uang masuk</b>
<code>Top up kas 1jt</code> / <code>Masuk dana dari bendahara 500rb</code> → juga uang masuk
<code>5/12 Bensin 25</code>  → tanggal di depan (tanpa tanggal = hari ini)
Tambah <code>#bank</code> bila lewat rekening bank (bawaan: Kas Tunai).

📷 <b>Foto / screenshot</b> tabel laporan, nota, atau bukti transfer → isinya dibaca otomatis, diperiksa dulu, lalu tekan <b>✅ Simpan</b>. Bisa juga foto + caption <code>Bayar jahit faros 300</code> → langsung tercatat bersama buktinya.

/saldo — saldo sekarang · /bulanini — ringkasan bulan ini`;

async function prosesFoto(env, chat, foto, pesan, caption, orang, m) {

  if (foto.file_size && foto.file_size > 19 * 1024 * 1024) return kirim(env, chat, "Berkas terlalu besar (maks 19 MB).");
  await tg(env, "sendChatAction", { chat_id: chat, action: "upload_photo" });
  const f = await tg(env, "getFile", { file_id: foto.file_id });
  if (!f.ok) return kirim(env, chat, "Gagal mengambil foto dari Telegram. Coba kirim ulang.");
  const ctx = {}, dariCaption = caption ? caption.split("\n").map((b) => uraiBaris(b, ctx)).filter(Boolean) : [];
  const tgl = (dariCaption[0] && dariCaption[0].tanggal) || hariIni();
  const ext = (f.result.file_path.split(".").pop() || "jpg").toLowerCase();
  const nama = `${tgl}_${(dariCaption[0]?.uraian || caption || "bukti").replace(/[\\/:*?"<>|#%\n]+/g, " ").slice(0, 60).trim() || "bukti"}.${ext}`;
  const pakaiDrive = !!(env.KAS_DRIVE_URL && env.KAS_KUNCI), tempat = pakaiDrive ? "Google Drive" : "aplikasi";
  let hasil, gambar = null;
  try { const g = await fetch(`https://api.telegram.org/file/bot${env.TG_TOKEN}/${f.result.file_path}`); if (g.ok) gambar = new Uint8Array(await g.arrayBuffer()); } catch (e) { gambar = null; }
  const bisaBaca = (env.AI || env.GEMINI_KEY) && gambar && ext !== "pdf" && !dariCaption.length;
  const tunggu = bisaBaca ? await kirim(env, chat, "🔎 Sedang membaca gambar… (± 10–20 detik)") : null;
  const bacaan = bisaBaca ? bacaGambar(env, gambar).then((r) => ({ r }), (e) => ({ e })) : null;
  const mime = ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg";
  if (env.ARSIP_KUNCI && gambar) hasil = await unggahDriveKas(env, gambar, nama, mime, tgl, `Dikirim lewat Telegram oleh ${orang.nama}${caption ? "\n" + caption : ""}`);
  if (hasil && hasil.ok) { /* tersimpan di Google Drive (folder Kas Bendahara SPP) */ }
  else if (pakaiDrive) {
    try {
      const r = await fetch(env.KAS_DRIVE_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow",
        body: JSON.stringify({ kunci: env.KAS_KUNCI, aksi: "simpan", url: `https://api.telegram.org/file/bot${env.TG_TOKEN}/${f.result.file_path}`, nama, jalur: [tgl.slice(0, 4), `${tgl.slice(5, 7)} ${BLN[+tgl.slice(5, 7) - 1]}`], ocr: !dariCaption.length, ket: `Dikirim lewat Telegram oleh ${orang.nama}${caption ? "\n" + caption : ""}` }) });
      hasil = await r.json();
    } catch (e) { hasil = { ok: false, galat: "Skrip Google tidak membalas" }; }
  } else {
    // tanpa Google Drive: simpan di penyimpanan aplikasi (Supabase, bucket "foto/kas") — sama dengan bukti yang diunggah dari aplikasi
    try {
      if (!gambar) throw new Error("foto tidak bisa diambil dari Telegram");
      const jalur = `kas/${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${nama.replace(/[^\w.-]+/g, "_").slice(-70)}`;
      const up = await fetch(`${SB}/storage/v1/object/foto/${jalur}`, { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": mime, "x-upsert": "true" }, body: gambar });
      if (!up.ok) throw new Error("penyimpanan menolak (" + up.status + ")");
      hasil = { ok: true, url: `${SB}/storage/v1/object/public/foto/${jalur}`, teks: "" };
    } catch (e) { hasil = { ok: false, galat: e.message }; }
  }
  if (!hasil || !hasil.ok) { if (tunggu && tunggu.result) await tg(env, "deleteMessage", { chat_id: chat, message_id: tunggu.result.message_id }); return kirim(env, chat, `❌ Foto belum tersimpan: ${esc(hasil?.galat || "gagal")}`); }
  if (dariCaption.length) {
    dariCaption.forEach((d) => { d.bukti = hasil.url; });
    const rows = await simpanTransaksi(dariCaption, orang, m);
    return laporCatat(env, chat, rows, m, `Tercatat + bukti tersimpan`);
  }
  // baca isi gambar: Cloudflare Workers AI (gratis) → cadangan: teks OCR Google Drive
  let daftar = [], catatan = "";
  if (bacaan) {
    const x = await bacaan;
    if (x.r) { daftar = x.r.daftar; catatan = x.r.catatan; }
    else catatan = "⚠️ Isi gambar belum bisa dibaca: " + esc(String(x.e.message || x.e).slice(0, 150));
    if (tunggu && tunggu.result) await tg(env, "deleteMessage", { chat_id: chat, message_id: tunggu.result.message_id });
  } else if (hasil.teks) {
    const b = bacaBukti(hasil.teks);
    if (b.nominal) daftar = [{ tanggal: b.tanggal || hariIni(), uraian: b.berita || (b.penerima ? `Transfer ke ${b.penerima}` : "Belanja (lihat bukti)"), nominal: b.nominal, jenis: "keluar", tag: {} }];
  } else if (!env.AI && !env.GEMINI_KEY) catatan = "ℹ️ Pembaca gambar otomatis (Workers AI) belum diaktifkan.";
  if (caption && daftar.length === 1 && /[a-z]{2}/i.test(caption)) daftar[0].uraian = caption.trim().slice(0, 120);
  daftar = daftar.slice(0, 60);
  const kunci = kunciAcak();
  const tunda = { chat, url: hasil.url, rows: daftar, t: Date.now() };
  const caraUbah = "✏️ Ada yang salah? <b>Balas (reply) pesan ini</b> dengan catatan yang benar — satu baris satu transaksi, mis.\n<code>19/10 Banner tasmi 150\nKain lap meja 2 x 5000</code>";
  let isi, tombol;
  if (daftar.length) {
    const ms = daftar.filter((d) => d.jenis === "masuk").reduce((t, d) => t + d.nominal, 0), kl = daftar.filter((d) => d.jenis === "keluar").reduce((t, d) => t + d.nominal, 0);
    const akun = pilihAkun(m.akun, {}), sekarang = await saldoAkun(akun);
    daftar.forEach((d) => { d.info = d.ragu ? `⚠️ ${esc(d.ragu)}` : ""; });
    isi = `📄 <b>Terbaca ${daftar.length} transaksi</b> — periksa dulu sebelum disimpan\n${GARIS}\n${daftarHtml(daftar, 30)}\n${GARIS}\n🧮 Jumlah ${daftar.length} baris: ${ms ? "masuk <b>" + rp(ms) + "</b> · " : ""}keluar <b>${rp(kl)}</b> — cocokkan dengan total di kertas.\n<b>Bila disimpan:</b>\n${blokSaldoHtml(akun.nama, sekarang, ms, kl)}${catatan ? "\n" + catatan : ""}\n📎 <a href="${hasil.url}">Lihat bukti</a>\n\n${caraUbah}`;
    tombol = [[{ text: `✅ Simpan ${daftar.length} Transaksi`, callback_data: "k|" + kunci }], [daftar.length === 1 ? { text: daftar[0].jenis === "masuk" ? "⇄ Jadikan Keluar" : "⇄ Jadikan Masuk", callback_data: "m|" + kunci } : null, { text: "📁 Simpan Bukti Saja", callback_data: "s|" + kunci }].filter(Boolean)];
  } else {
    isi = `📎 Bukti tersimpan (<a href="${hasil.url}">lihat</a>).${catatan ? "\n" + catatan : ""}\n\n💬 <b>Berapa nominalnya?</b>\n${caraUbah}`;
    tombol = [[{ text: "📁 Simpan Bukti Saja", callback_data: "s|" + kunci }]];
  }
  const kirimHasil = await kirim(env, chat, isi, tombol);
  const pot = { ["t:" + kunci]: tunda };
  if (kirimHasil && kirimHasil.result) { pot[`r:${chat}:${kirimHasil.result.message_id}`] = kunci; await matikanLama(env, chat, { id: kirimHasil.result.message_id, k: "t:" + kunci }); }
  // bersihkan catatan sementara yang lebih dari 7 hari
  const kv = await kvAmbil(), batas = Date.now() - 7 * 864e5;
  Object.entries(kv).forEach(([k, v]) => { if (/^[tb]:/.test(k) && v && v.t < batas) pot[k] = null; if (/^r:/.test(k) && !kv["t:" + v]) pot[k] = null; });
  return kvGabung(pot);
}
// Foto bukti → Google Drive lewat skrip "Arsip PKBM" yang sudah terpasang (aksi botKas, folder terpisah
// "Kas Bendahara SPP/<tahun>/<MM Bulan>"). Perlu secret ARSIP_KUNCI = Script Property BOT_KUNCI di skrip itu.
async function unggahDriveKas(env, bytes, nama, mime, tgl, ket) {
  try {
    const [row] = await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai");
    const url = row && row.nilai && row.nilai.url;
    if (!url) return { ok: false, galat: "alamat skrip Arsip Drive belum diatur" };
    let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const r = await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ aksi: "botKas", kunci: env.ARSIP_KUNCI, nama, mime, data: btoa(bin), jalur: [tgl.slice(0, 4), `${tgl.slice(5, 7)} ${BLN[+tgl.slice(5, 7) - 1]}`], ket }) });
    const j = await r.json().catch(() => ({ ok: false, galat: "skrip Google tidak membalas (" + r.status + ")" }));
    return j.ok ? { ok: true, url: j.url, teks: "" } : { ok: false, galat: j.galat || "gagal" };
  } catch (e) { return { ok: false, galat: String(e.message || e) }; }
}
// Membaca gambar dengan model penglihatan Cloudflare Workers AI (kuota gratis harian)
const MODEL_GAMBAR = "@cf/meta/llama-4-scout-17b-16e-instruct";
async function bacaGambarAI(env, bytes, pilihModel) {
  const perintah = `This image is an Indonesian financial record (a cash report table, a shop receipt, or a bank transfer receipt).
Copy EVERY transaction row exactly as written, from top to bottom. Do not skip rows, do not invent rows.
Output ONLY lines in this exact format, one line per row, nothing else:
tanggal | uraian | jumlah | harga | total | M/K
- tanggal: the date exactly as written in that row, or "-" if the date cell is empty
- uraian: the description text
- jumlah: quantity (number of items), harga: unit price, total: the row's money amount (write numbers as written, e.g. 150.000)
- M if the amount is income (uang masuk / penerimaan), otherwise K
Ignore the title, the table header, row numbers, and any grand TOTAL row.
For a bank transfer receipt output one line: date | Transfer ke <receiver name> <note> | 1 | amount | amount | K`;
  const MODEL = pilihModel || MODEL_GAMBAR;
  const jalankan = async () => {
    if (/llama-3\.2/.test(MODEL)) return env.AI.run(MODEL, { prompt: perintah, image: [...bytes], max_tokens: 3000, temperature: 0 });
    let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const dataUrl = "data:image/jpeg;base64," + btoa(bin);
    return env.AI.run(MODEL, { messages: [{ role: "user", content: [{ type: "text", text: perintah }, { type: "image_url", image_url: { url: dataUrl } }] }], max_tokens: 3000, temperature: 0 });
  };
  let r;
  try { r = await jalankan(); }
  catch (e) {
    // pemakaian pertama: model meminta persetujuan syarat ("agree"); balasan 5016 "Thank you for agreeing" juga dianggap galat → abaikan lalu ulangi
    if (!/agree|5016/i.test(String(e.message || e))) throw e;
    try { await env.AI.run(MODEL, { prompt: "agree" }); } catch (x) { /* sudah setuju */ }
    r = await jalankan();
  }
  const teks = String((r && (typeof r.response === "string" ? r.response : r.response ? JSON.stringify(r.response) : r.description || (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content))) || "");
  // baris "tanggal | uraian | jumlah | harga | total | M/K" (cadangan: JSON bila model membalas JSON)
  let data = [];
  teks.split("\n").forEach((l) => {
    let p = l.replace(/^\s*(?:[*•]|-(?=\s+[^|\s]))\s+/, "").replace(/^\||\|\s*$/g, "").split("|").map((x) => x.replace(/[`*]/g, "").trim());
    if (p.length >= 7 && /^\d{1,3}\.?$/.test(p[0])) p = p.slice(1); // kolom No ikut tersalin
    if (p.length < 3 || /^-+$/.test(p.join("").replace(/\s/g, "")) || /^tanggal$/i.test(p[0])) return;
    const mk = p.length >= 6 ? p[5] : "";
    data.push({ tanggal: /^[-–]?$/.test(p[0]) ? "" : p[0], uraian: p[1], jumlah: p[2], harga: p.length >= 5 ? p[3] : "", total: p.length >= 5 ? p[4] : p[3], masuk: /^m/i.test(mk) });
  });
  if (!data.length) { const a = teks.indexOf("{"), b = teks.lastIndexOf("}"); try { data = JSON.parse(teks.slice(a, b + 1)).baris || []; } catch (e) { data = []; } }
  if (!data.length) { const g = new Error("tidak ada baris transaksi yang terbaca — kirim sebagai berkas (bukan foto) atau potong gambarnya"); g.mentah = teks; throw g; }
  return { ...rapikanBaris(data, null), mentah: teks };
}
// Saring & rapikan hasil baca AI: buang kepala tabel/sisa coretan/baris kembar, cek jumlah × harga
const KEPALA_TABEL = /^(no\.?|banyaknya|jenis pesanan|nama barang|ukuran|ukuran\s*\/\s*m2|harga( satuan)?|jumlah( uang)?|total|sub ?total|saldo|keterangan|uraian|tanggal|qty|kuantitas|tanda terima|hormat kami|catatan|dibayar|sisa)\b/i;
function rapikanBaris(data, totalNota) {
  const angkaAI = (v) => (typeof v === "number" ? Math.round(v) : angka(String(v || "").replace(/^rp\.?\s*/i, "")));
  let tglKini = null, ragu = 0;
  const lihat = new Set();
  const daftar = data.map((x) => {
    const uraian = String(x.uraian || "").replace(/\s+/g, " ").trim();
    const qty = Math.max(1, angkaAI(x.jumlah) || 1), harga = angkaAI(x.harga), total = angkaAI(x.total) || harga * qty;
    if (!uraian || total < 500 || KEPALA_TABEL.test(uraian) || !/[a-z]{3}/i.test(uraian) || /^\d+\s*[x×]\s*[\d,.]+\s*m?$/i.test(uraian)) return null;
    const t = x.tanggal ? (/^\d{4}-\d{2}-\d{2}$/.test(x.tanggal) ? x.tanggal : bacaTanggal(String(x.tanggal).replace(/\s+/g, " "), +(tglKini || hariIni()).slice(0, 4))) : null;
    if (t) tglKini = t;
    const kunci = uraian.toLowerCase() + "|" + total + "|" + (t || "");
    if (lihat.has(kunci)) return null; lihat.add(kunci); // baris kembar hasil salah baca
    const d = { tanggal: t || tglKini || hariIni(), uraian: uraian + (qty > 1 && harga ? ` (${qty} × ${rp(harga)})` : ""), nominal: total, jenis: (x.yakinMasuk ? x.masuk === true : MASUK_RE.test(uraian)) ? "masuk" : "keluar", tag: {} };
    if (harga && qty > 1 && harga * qty !== total) { d.ragu = `${qty} × ${rp(harga)} ≠ ${rp(total)}`; ragu++; }
    return d;
  }).filter(Boolean);
  const jml = daftar.reduce((a, d) => a + d.nominal, 0);
  const cat = [];
  if (ragu) cat.push(`⚠️ ${ragu} baris hitungannya tidak cocok — periksa yang bertanda ⚠️.`);
  if (totalNota && jml && Math.round(totalNota) !== jml) cat.push(`⚠️ Jumlah baris ${rp(jml)} ≠ total di nota ${rp(totalNota)} — periksa lagi.`);
  return { daftar, catatan: cat.join("\n") };
}
// Google Gemini (gratis dengan kunci dari aistudio.google.com) — jauh lebih pandai membaca tulisan tangan, foto miring/buram
async function bacaGambarGemini(env, bytes) {
  let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const perintah = `Kamu juru tulis bendahara pesantren. Gambar ini nota/struk belanja (bisa tulisan tangan, miring, terbalik, buram), tabel laporan kas, atau bukti transfer bank.
Salin HANYA transaksi yang benar-benar ada. Nota belanja biasanya hanya 1–3 barang: jangan jadikan kepala tabel (No, Banyaknya, Jenis Pesanan, Ukuran, Harga Satuan, Jumlah Uang), nama toko, alamat, nomor nota, cap, atau tanda tangan sebagai transaksi. Gabungkan keterangan tambahan barang yang sama (mis. ukuran "2 x 2,5m" atau "file dari cetak") ke uraian barang itu.
tanggal: format YYYY-MM-DD (tahun dari nota; kosong bila tidak ada). jumlah = banyaknya barang, harga = harga satuan, total = jumlah uang baris itu (angka penuh rupiah, mis. 150.000 → 150000).
masuk = true HANYA bila ini uang yang DITERIMA bendahara (setoran/SPP/infaq/penerimaan); nota belanja & bukti transfer keluar = false.
total_nota = angka "Jumlah/Total" di bawah nota bila ada.`;
  const skema = { type: "OBJECT", properties: { jenis: { type: "STRING" }, total_nota: { type: "NUMBER" }, baris: { type: "ARRAY", items: { type: "OBJECT", properties: { tanggal: { type: "STRING" }, uraian: { type: "STRING" }, jumlah: { type: "NUMBER" }, harga: { type: "NUMBER" }, total: { type: "NUMBER" }, masuk: { type: "BOOLEAN" } }, required: ["uraian", "total"] } } }, required: ["baris"] };
  const b64 = btoa(bin);
  const ulang = "\nIni PEMBACAAN ULANG untuk pemeriksaan: baca baris demi baris dari bawah ke atas dengan sangat teliti, periksa tiap digit angka (jangan tertukar 0/6/8, 1/7, 3/8), lalu susun lagi urut dari atas.";
  const pB = panggilGemini(env, b64, perintah + ulang, skema).catch(() => null);
  const a = await panggilGemini(env, b64, perintah, skema);
  const b = await Promise.race([pB, new Promise((r) => setTimeout(() => r(false), 5000))]);
  (a.data.baris || []).forEach((x) => { x.yakinMasuk = true; });
  const hasil = rapikanBaris(a.data.baris || [], a.data.total_nota);
  const cat = hasil.catatan ? [hasil.catatan] : [];
  if (b === false) cat.unshift("ℹ️ Dibaca 1 kali (bacaan kedua terlambat) — cocokkan jumlahnya dengan kertas.");
  if (b) {
    (b.data.baris || []).forEach((x) => { x.yakinMasuk = true; });
    const kedua = rapikanBaris(b.data.baris || [], b.data.total_nota).daftar;
    const sisa = kedua.map((d) => d.nominal);
    let beda = 0;
    hasil.daftar.forEach((d) => { const i = sisa.indexOf(d.nominal); if (i >= 0) sisa.splice(i, 1); else { d.ragu = (d.ragu ? d.ragu + "; " : "") + "dibaca ulang berbeda"; beda++; } });
    beda += sisa.length && !beda ? sisa.length : 0;
    if (!beda && kedua.length === hasil.daftar.length) cat.unshift("✅ Dibaca 2 kali oleh AI, hasilnya sama persis.");
    else cat.unshift(`⚠️ Dibaca 2 kali, ada ${beda || Math.abs(kedua.length - hasil.daftar.length)} baris yang berbeda${sisa.length ? " (bacaan kedua juga menemukan: " + sisa.map(rp).join(", ") + ")" : ""} — cocokkan dengan kertasnya.`);
  }
  const tn = Math.round(+a.data.total_nota || 0), jml = hasil.daftar.reduce((x, d) => x + d.nominal, 0);
  if (tn && tn === jml) cat.push(`✅ Cocok dengan total di gambar (${rp(tn)}).`);
  return { daftar: hasil.daftar, catatan: cat.join("\n"), mentah: a.teks };
}
async function panggilGemini(env, b64, perintah, skema) {
  const MODEL_GEMINI = (env.GEMINI_MODEL ? [env.GEMINI_MODEL] : []).concat(["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3-flash", "gemini-2.5-flash-lite"]);
  const badan = (m, pikir) => JSON.stringify({ contents: [{ parts: [{ text: perintah }, { inline_data: { mime_type: "image/jpeg", data: b64 } }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: skema, ...(pikir ? { thinkingConfig: /^gemini-2/.test(m) ? { thinkingBudget: 0 } : { thinkingLevel: "low" } } : {}) } });
  let r, j = {}, galat = "";
  for (const m of MODEL_GEMINI) {
    const coba = (pikir) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body: badan(m, pikir) });
    r = await coba(true);
    j = await r.json().catch(() => ({}));
    if (r.status === 400 && /think/i.test(JSON.stringify(j))) { r = await coba(false); j = await r.json().catch(() => ({})); } // model tidak mengenal pengaturan berpikir
    if (r.ok) break;
    galat = m + ": " + ((j.error && j.error.message) || r.status);
    if (r.status === 400 && !/model/i.test(galat)) break; // kesalahan permintaan, bukan soal model
  }
  if (!r.ok) throw new Error("Gemini: " + galat);
  const teks = ((j.candidates || [])[0]?.content?.parts || []).map((p) => p.text || "").join("");
  let data; try { data = JSON.parse(teks); } catch (e) { const g = new Error("hasil Gemini tidak rapi"); g.mentah = teks; throw g; }
  return { data, teks };
}
async function bacaGambar(env, bytes, pilihModel) {
  if (env.GEMINI_KEY && (!pilihModel || pilihModel === "gemini")) { try { return await bacaGambarGemini(env, bytes); } catch (e) { if (!env.AI || pilihModel === "gemini") throw e; } }
  return bacaGambarAI(env, bytes, pilihModel === "cf" ? "" : pilihModel);
}
async function lengkapiTunda(env, chat, kunci, tunda, teks, orang, m, pesanBot) {
  const ctx = { tgl: (tunda.rows && tunda.rows[0] && tunda.rows[0].tanggal) || hariIni() };
  let daftar = teks.split("\n").map((b) => uraiBaris(b, ctx)).filter(Boolean);
  if (!daftar.length && tunda.rows && tunda.rows.length === 1 && /[a-z]{2}/i.test(teks)) daftar = [{ ...tunda.rows[0], uraian: teks.trim() }];
  if (!daftar.length) return kirim(env, chat, "Tulis keterangan dan nominalnya, mis. <code>Bayar jahit faros 300</code>.");
  daftar.forEach((d) => { d.bukti = tunda.url; });
  const rows = await simpanTransaksi(daftar, orang, m);
  await kvGabung({ ["t:" + kunci]: null, [`r:${chat}:${pesanBot}`]: null });
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: pesanBot, reply_markup: { inline_keyboard: [] } });
  return laporCatat(env, chat, rows, m, "Tercatat + bukti tersimpan");
}

// ── Tombol ──
async function prosesTombol(env, q) {
  const chat = q.message && q.message.chat.id, [aksi, kunci] = String(q.data || "").split("|");
  const jawab = (text) => tg(env, "answerCallbackQuery", { callback_query_id: q.id, text });
  const kv = await kvAmbil(), orang = kv["c:" + chat];
  if (!orang) return jawab("Akun ini belum tersambung");
  const aktif = (kv["a:" + chat] || []).some((x) => x.id === q.message.message_id);
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
  if (!aktif) return jawab("Tombol pesan lama sudah tidak berlaku");
  const ubahPesan = (tambahan) => tg(env, "editMessageText", { chat_id: chat, message_id: q.message.message_id, text: (q.message.text || "") + "\n\n" + tambahan, reply_markup: { inline_keyboard: [] } });
  if (aksi === "b" || aksi === "j") {
    const b = kv["b:" + kunci]; if (!b || b.chat !== chat) return jawab("Sudah tidak bisa diubah");
    const ids = `(${b.ids.join(",")})`;
    if (aksi === "b") {
      await sb(`kas_transaksi?id=in.${ids}`, { method: "PATCH", body: JSON.stringify({ dihapus: true, diubah_at: new Date().toISOString() }) });
      await kvGabung({ ["b:" + kunci]: null });
      await siarkan();
      await ubahPesan("↩️ DIBATALKAN — catatan di atas sudah dihapus dari aplikasi.");
      return jawab("Dibatalkan");
    }
    const m = await master(), [t] = await sb(`kas_transaksi?id=eq.${b.ids[0]}`);
    if (!t) return jawab("Catatan tidak ditemukan");
    const jenis = t.jenis === "masuk" ? "keluar" : "masuk", kat = tebakKategori(m.kategori, jenis, t.keterangan, {});
    const [baru] = await sb(`kas_transaksi?id=eq.${t.id}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ jenis, kategori_id: kat ? kat.id : null, nomor_bukti: await nomorBerikut(jenis, t.tanggal, {}), diubah_at: new Date().toISOString() }) });
    await kvGabung({ ["b:" + kunci]: null });
    await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
    await laporCatat(env, chat, [baru], m, `Diubah menjadi uang ${jenis.toUpperCase()}`);
    return jawab("Diubah");
  }
  const t = kv["t:" + kunci]; if (!t || t.chat !== chat) return jawab("Sudah diproses");
  const bersih = { ["t:" + kunci]: null, [`r:${chat}:${q.message.message_id}`]: null };
  if (aksi === "s") { await kvGabung(bersih); await ubahPesan("📁 Disimpan sebagai bukti saja (tidak dicatat)."); return jawab("Tersimpan"); }
  const daftar = (t.rows || []).map((d) => ({ ...d, tag: {}, bukti: t.url, jenis: aksi === "m" ? (d.jenis === "masuk" ? "keluar" : "masuk") : d.jenis }));
  if (!daftar.length) return jawab("Belum ada nominal — balas pesan ini dengan catatannya");
  await kvGabung(bersih); // kunci dibuang dulu → tekan kedua kali tidak menyimpan lagi
  const m = await master();
  const rows = await simpanTransaksi(daftar, orang, m);
  await tg(env, "editMessageReplyMarkup", { chat_id: chat, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
  await laporCatat(env, chat, rows, m, `Tersimpan ${rows.length} transaksi + bukti`);
  return jawab("Tersimpan");
}

// ── Pintu masuk ──
export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.TG_TOKEN) return new Response("TG_TOKEN belum diisi", { status: 503 });
  if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== (await rahasia(env.TG_TOKEN))) return new Response("Tidak diizinkan", { status: 403 });
  const u = await request.json().catch(() => null);
  if (!u) return new Response("ok");
  const kerja = (async () => {
    try {
      if (u.callback_query) await prosesTombol(env, u.callback_query);
      else if (u.message) await prosesPesan(env, u.message);
    } catch (e) {
      const chat = (u.message && u.message.chat.id) || (u.callback_query && u.callback_query.message && u.callback_query.message.chat.id);
      if (chat) await kirim(env, chat, "⚠️ Gagal: " + esc(String(e && e.message || e).slice(0, 300)));
    }
  })();
  waitUntil(kerja); // balas Telegram segera supaya pesan tidak dikirim ulang (tercatat dobel)
  return new Response("ok");
}
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url), html = (isi) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;max-width:560px;margin:40px auto;padding:0 16px;line-height:1.6">${isi}</body>`, { headers: { "Content-Type": "text/html;charset=utf-8" } });
  if (!env.TG_TOKEN) return html("<h2>🤖 Bot Kas</h2><p>❌ <b>TG_TOKEN</b> belum diisi di Cloudflare → Settings → Variables and Secrets. Setelah diisi, lakukan deploy ulang lalu buka halaman ini lagi.</p>");
  // uji pembaca gambar pada bukti yang sudah tersimpan di penyimpanan aplikasi (hanya alamat foto/kas/…)
  const uji = url.searchParams.get("uji");
  if (uji) {
    if (!/^kas\/[\w.\-]+$/.test(uji) || !(env.AI || env.GEMINI_KEY)) return new Response(JSON.stringify({ ok: false, galat: (env.AI || env.GEMINI_KEY) ? "alamat tidak sah" : "AI belum aktif" }), { status: 400, headers: { "Content-Type": "application/json" } });
    const g = await fetch(`${SB}/storage/v1/object/public/foto/${uji}`);
    if (!g.ok) return new Response(JSON.stringify({ ok: false, galat: "gambar tidak ada" }), { status: 404, headers: { "Content-Type": "application/json" } });
    try { const t0 = Date.now(), r = await bacaGambar(env, new Uint8Array(await g.arrayBuffer()), url.searchParams.get("model") || ""); return new Response(JSON.stringify({ ok: true, detik: (Date.now() - t0) / 1000, ...r }, null, 1), { headers: { "Content-Type": "application/json;charset=utf-8" } }); }
    catch (e) { return new Response(JSON.stringify({ ok: false, galat: String(e.message || e), mentah: e.mentah || "" }), { headers: { "Content-Type": "application/json" } }); }
  }
  if (url.searchParams.get("pasang") !== "1") return html(`<h2>🤖 Bot Kas</h2><p>Kode bot sudah terisi. Foto bukti disimpan di: ${env.KAS_DRIVE_URL && env.KAS_KUNCI ? "Google Drive" : "penyimpanan aplikasi"}.</p><p><a href="?pasang=1">Pasang / perbarui bot</a></p>`);
  const me = await tg(env, "getMe", {});
  if (!me.ok) return html("<h2>🤖 Bot Kas</h2><p>❌ Kode bot (TG_TOKEN) salah. Salin ulang dari @BotFather.</p>");
  const w = await tg(env, "setWebhook", { url: url.origin + "/api/telegram", secret_token: await rahasia(env.TG_TOKEN), allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
  await tg(env, "setMyCommands", { commands: [{ command: "saldo", description: "Saldo kas sekarang" }, { command: "bulanini", description: "Ringkasan bulan ini" }, { command: "bantuan", description: "Cara mencatat" }] });
  await kvGabung({ bot: me.result.username, dipasang: Date.now() });
  let drive = "⚠️ masih di penyimpanan aplikasi (Supabase) — pasang secret <b>ARSIP_KUNCI</b> supaya masuk Google Drive";
  if (env.ARSIP_KUNCI) {
    try {
      const [row] = await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai");
      const u = row && row.nilai && row.nilai.url;
      const r = u ? await (await fetch(u, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "botKas", kunci: env.ARSIP_KUNCI }) })).json() : { galat: "alamat skrip Arsip Drive belum diatur di aplikasi" };
      drive = r.galat === "Berkas kosong" ? "✅ masuk Google Drive, folder <b>Kas Bendahara SPP</b>" : r.galat === "Kunci bot tidak cocok" ? "❌ kunci tidak cocok — samakan ARSIP_KUNCI (Cloudflare) dengan BOT_KUNCI (Script Properties)" : "❌ skrip Google belum diperbarui (" + esc(r.galat || "?") + ") — sementara disimpan di aplikasi";
    } catch (e) { drive = "❌ skrip Google tidak membalas — sementara disimpan di aplikasi"; }
  } else if (env.KAS_DRIVE_URL && env.KAS_KUNCI) {
    try { const r = await (await fetch(env.KAS_DRIVE_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ kunci: env.KAS_KUNCI, aksi: "cek" }) })).json(); drive = r.ok ? `✅ tersambung ke folder <b>${esc(r.folder)}</b> (${esc(r.akun)})` : "❌ " + esc(r.galat); }
    catch (e) { drive = "❌ skrip Google tidak membalas — periksa alamat Web App"; }
  }
  return html(`<h2>🤖 Bot Kas</h2><p>${w.ok ? "✅" : "❌"} Bot <b>@${esc(me.result.username)}</b> ${w.ok ? "sudah terpasang" : "gagal dipasang: " + esc(w.description)}.</p><p>Foto bukti: ${drive}</p><p>Pembaca gambar Google Gemini: ${env.GEMINI_KEY ? "✅ aktif (utama)" : "⚠️ belum — tambahkan Secret <b>GEMINI_KEY</b>"}</p><p>Pembaca gambar cadangan (Workers AI): ${env.AI ? "✅ aktif" : "⚠️ belum diaktifkan — Settings → Bindings → Add → Workers AI, nama variabel <b>AI</b>"}</p><p>Langkah berikutnya: buka aplikasi → <b>Kas Bendahara → Atur → Catat Lewat Telegram</b> → <b>Sambungkan Telegram Saya</b>.</p>`);
}
