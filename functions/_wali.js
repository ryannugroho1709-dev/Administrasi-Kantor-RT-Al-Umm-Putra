// Alat bersama Portal Wali Santri (/wali) & Survei (/survei). Berkas berawalan "_" bukan alamat halaman.
export let SB = "https://izvsypocfpaerahfpgrk.supabase.co";
export let ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6dnN5cG9jZnBhZXJhaGZwZ3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MjI2ODQsImV4cCI6MjEwMjk5ODY4NH0.bU2mSuh0S0rbcgp6xQ4A5ZZzb2o4T-p1ylbl9DlVqJ0";
// DEMO: proyek Cloudflare Pages terpisah dengan variabel DEMO=1 memakai database demo (data karangan).
// Dipilih dari setelan proyek, bukan dari alamat, supaya permintaan demo dan asli tidak pernah tertukar.
// Dipanggil oleh functions/api/_middleware.js dan functions/media. Tanpa DEMO=1: database asli seperti biasa.
export const SB_DEMO = "https://mzssbpcofqnvfqjqkojm.supabase.co";
export const ANON_DEMO = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16c3NicGNvZnFudmZxanFrb2ptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxNzkxMDYsImV4cCI6MjEwMTc1NTEwNn0.JZe6sBB6u5ucFm-hLEPbom9HG0KmPZBttZESiglw_hA";
export const modeDemo = (env) => String((env && env.DEMO) || "") === "1";
export function pasangDatabase(env) { if (modeDemo(env)) { SB = SB_DEMO; ANON = ANON_DEMO; } }
export const RUANG = "Pa";
// Portal Wali untuk semua jenjang: setiap permintaan membawa ruang (A / Pa / Pi); token sesi menyimpan ruangnya.
export const NAMA_RUANG = { A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" };
export const ruangDari = (r) => (NAMA_RUANG[r] ? r : RUANG);
// Kunci kv sensitif (portal:*, muroj:*, mutabaah:*, musyrif:halaqah) sejak 24 Des 2026 hanya boleh ditulis server atau guru:
// trigger di Supabase memeriksa header "x-kunci-server" (secret Cloudflare SUPABASE_KUNCI_SERVER, dipasang tiap permintaan oleh
// functions/api/_middleware.js). Peran tetap anon supaya penyaring ruang (RLS x-ruang) tetap berlaku. SQL: SQL_PKBM_13_KV_SENSITIF.sql
let KUNCI_SERVER = "";
// kode rahasia = 64 huruf/angka heksadesimal. Hanya bagian itu yang diambil: spasi, tanda kutip, atau baris baru yang ikut tertempel di Cloudflare
// diabaikan (header yang tidak sah membuat SEMUA bacaan server gagal). Tidak ada kode yang sah = berjalan tanpa kunci.
export function pasangKunciServer(env) { KUNCI_SERVER = (String((env && env.SUPABASE_KUNCI_SERVER) || "").match(/[0-9a-f]{64}/i) || [""])[0].toLowerCase(); }
export const kepalaServer = () => (KUNCI_SERVER ? { "x-kunci-server": KUNCI_SERVER } : {});
export async function sb(path, opt = {}, ruang = RUANG) {
  const r = await fetch(SB + "/rest/v1/" + path, { ...opt, headers: { apikey: ANON, Authorization: "Bearer " + ANON, ...kepalaServer(), "x-ruang": ruang, "Content-Type": "application/json", ...(opt.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Database ${r.status}: ${t.slice(0, 160)}`);
  return t ? JSON.parse(t) : null;
}
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json;charset=utf-8", "Cache-Control": "no-store" } });
export async function kvAmbil(kunci, ruang = RUANG) { const r = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}&select=nilai`, {}, ruang); return (r && r[0] && r[0].nilai) || {}; }
export const kvGabung = (kunci, isi, ruang = RUANG) => sb("rpc/kv_gabung", { method: "POST", body: JSON.stringify({ p_kunci: kunci, p_isi: isi }) }, ruang);

// Kode tautan pribadi = HMAC(rahasia, siswaId) — tidak disimpan di database, tidak bisa ditebak.
// Rahasia: secret Cloudflare WALI_KUNCI (cadangan: TG_TOKEN). Mengganti WALI_KUNCI = semua tautan lama tidak berlaku.
export async function kodeWali(env, siswaId) {
  const rahasia = env.WALI_KUNCI || env.TG_TOKEN || "";
  if (!rahasia) return null;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("wali:" + rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(siswaId)));
  return btoa(String.fromCharCode(...b.slice(0, 12))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function cekWali(env, siswaId, kode) { const benar = await kodeWali(env, siswaId); return !!(benar && kode && benar === kode); }

// ── Keamanan Portal Wali (v2) ──
// Tautan pribadi bisa DICABUT per santri: versi v di kv "wali:akun"[id].tv → kode = HMAC(id) (v0) atau HMAC(id + ":" + v).
// Setelah tautan/tanggal lahir cocok, wali WAJIB membuat PIN 6 angka; semua data pribadi hanya bisa dibuka dengan token sesi
// (ditandatangani, 90 hari, ikut versi akun → Reset PIN / Cabut = semua HP wali itu keluar).
async function _hmac(env, teks) {
  const rahasia = env.WALI_KUNCI || env.TG_TOKEN || "";
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("wali2:" + rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(teks)));
}
const _b64 = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export async function kodeWaliV(env, siswaId, tv) { return kodeWali(env, tv ? siswaId + ":" + tv : siswaId); }
export async function cekTautanV(env, siswaId, kode, tv) { const b = await kodeWaliV(env, siswaId, tv); return !!(b && kode && b === kode); }
export async function hashPinWali(env, id, pin) { return _b64((await _hmac(env, "pin:" + id + ":" + pin)).slice(0, 24)); }
export async function buatTokenWali(env, id, v, ruang = RUANG) {
  const isi = _b64(new TextEncoder().encode(JSON.stringify({ s: id, v: v || 0, r: ruangDari(ruang), e: Date.now() + 90 * 864e5 })));
  return "t." + isi + "." + _b64((await _hmac(env, "tok:" + isi)).slice(0, 18));
}
export async function bacaTokenWali(env, tok) {
  const [t, isi, sig] = String(tok || "").split(".");
  if (t !== "t" || !isi || !sig || _b64((await _hmac(env, "tok:" + isi)).slice(0, 18)) !== sig) return null;
  try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(isi.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); return o.e > Date.now() ? { ...o, r: ruangDari(o.r) } : null; } catch (e) { return null; }
}
// Admin aplikasi: akun Supabase → baris guru → nama admin
export async function cekAdmin(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return false;
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return false;
  const u = await r.json();
  const g = await sb(`guru?select=nama&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []); // "*" = semua jenjang (tabel guru per jenjang)
  return !!(g && g[0] && /ryan\s*nugroho/i.test(g[0].nama));
}
// ── Rangkuman Portal Santri: siapa saja yang boleh melihat (per ruang), diatur admin di menu Rangkuman Santri (kv "rangkuman:akses" {nama:[…]}) ──
export const RANGKUMAN_BAWAAN = { Pa: ["Ryan Nugroho", "Nur Adli Zal Farizi", "Yusuf Duwi Ramadhan", "Fauzan", "Muhammad Amin Aziz"], Pi: ["Melda Nurhamna", "Nurul Mizaniah", "Dewi Susilawati"], A: [] };
export const namaInti = (n) => String(n || "").split(",")[0].toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
// musyrif=true: musyrif halaqah (kv "musyrif:halaqah" per ruang) juga boleh — untuk Pantauan Musyrif (hanya santri halaqahnya)
const intiMusyrif = (n) => namaInti(String(n || "").replace(/\b[sm]\.\s?(ag|pd|h|e|kom|sos|hi|pdi|ip|ak|t|si|th)\b\.?/gi, " ")).split(" ").filter((w) => w.length > 1 && !/^(ust|usth|ustd|ustdz|ustadz|ustadzah|ustaz|ustazah|musyrif|musyrifah|al|hj|muhammad|muhamad|muh|moh|mohammad)$/.test(w));
export function namaMusyrifCocok(m, nama) { const a = intiMusyrif(m), b = intiMusyrif(nama); if (!a.length || !b.length || a[0] !== b[0]) return false; return !a[1] || !b[1] || a[1].slice(0, 3) === b[1].slice(0, 3) || b.includes(a[1]); }
export async function cekRangkuman(request, r, musyrif) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return false;
  const u = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  if (!u) return false;
  const g = await sb(`guru?select=nama&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []), nama = g && g[0] ? g[0].nama : ""; // semua jenjang: ustadzah Putri & tutor Paket A ikut dikenali
  if (/ryan\s*nugroho/i.test(nama)) return true;
  const atur = await kvAmbil("rangkuman:akses", r).catch(() => ({})), daftar = Array.isArray(atur.nama) ? atur.nama : RANGKUMAN_BAWAAN[r] || [];
  if (daftar.map(namaInti).includes(namaInti(nama))) return true;
  if (!musyrif) return false;
  const hq = await kvAmbil("musyrif:halaqah", r).catch(() => ({}));
  return (hq.h || []).some((x) => namaMusyrifCocok(x.m, nama));
}
// Nomor WA admin bawaan = nomor Ryan Nugroho di Data Guru (dipakai untuk lapor jurnal/tukar jadwal)
export async function waAdminBawaan() {
  const g = await sb("guru?select=nama,no_wa&nama=ilike.*ryan*nugroho*").catch(() => []);
  let d = String((g && g[0] && g[0].no_wa) || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (d.startsWith("8")) d = "62" + d;
  return d.length >= 10 ? d : "";
}
// Semua santri aktif ruang ini (+ nama kelas)
export async function semuaSantri(ruang = RUANG) {
  const [kelas, siswa] = await Promise.all([sb("kelas?select=id,nama_kelas", {}, ruang), sb("siswa?select=id,nama,kelas_id,status_aktif,tanggal_lahir&order=nama", {}, ruang)]);
  const nk = Object.fromEntries((kelas || []).map((k) => [k.id, k.nama_kelas]));
  return (siswa || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => ({ id: s.id, nama: s.nama, kelas_id: s.kelas_id, kelas: nk[s.kelas_id], lahir: s.tanggal_lahir || "" }));
}
