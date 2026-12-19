// Alat bersama Portal Wali Santri (/wali) & Survei (/survei). Berkas berawalan "_" bukan alamat halaman.
export const SB = "https://izvsypocfpaerahfpgrk.supabase.co";
export const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6dnN5cG9jZnBhZXJhaGZwZ3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MjI2ODQsImV4cCI6MjEwMjk5ODY4NH0.bU2mSuh0S0rbcgp6xQ4A5ZZzb2o4T-p1ylbl9DlVqJ0";
export const RUANG = "Pa";
export async function sb(path, opt = {}, ruang = RUANG) {
  const r = await fetch(SB + "/rest/v1/" + path, { ...opt, headers: { apikey: ANON, Authorization: "Bearer " + ANON, "x-ruang": ruang, "Content-Type": "application/json", ...(opt.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Database ${r.status}: ${t.slice(0, 160)}`);
  return t ? JSON.parse(t) : null;
}
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json;charset=utf-8", "Cache-Control": "no-store" } });
export async function kvAmbil(kunci) { const r = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}&select=nilai`); return (r && r[0] && r[0].nilai) || {}; }
export const kvGabung = (kunci, isi) => sb("rpc/kv_gabung", { method: "POST", body: JSON.stringify({ p_kunci: kunci, p_isi: isi }) });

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
// Admin aplikasi: akun Supabase → baris guru → nama admin
export async function cekAdmin(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return false;
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return false;
  const u = await r.json();
  const g = await sb(`guru?select=nama&auth_user_id=eq.${encodeURIComponent(u.id)}`).catch(() => []);
  return !!(g && g[0] && /ryan\s*nugroho/i.test(g[0].nama));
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
export async function semuaSantri() {
  const [kelas, siswa] = await Promise.all([sb("kelas?select=id,nama_kelas"), sb("siswa?select=id,nama,kelas_id,status_aktif,tanggal_lahir&order=nama")]);
  const nk = Object.fromEntries((kelas || []).map((k) => [k.id, k.nama_kelas]));
  return (siswa || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => ({ id: s.id, nama: s.nama, kelas_id: s.kelas_id, kelas: nk[s.kelas_id], lahir: s.tanggal_lahir || "" }));
}
