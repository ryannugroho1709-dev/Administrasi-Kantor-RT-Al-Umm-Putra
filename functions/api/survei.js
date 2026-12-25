// ============================================================
//  SURVEI WALI SANTRI — Kelanjutan Santri Kelas 9 ke Jenjang SMA (Tahap I)
//  Halaman publik: /survei  (survei.html) → memanggil /api/survei
//  Data di kuliah_pengaturan ruang Pa, kunci "survei:<kode>":
//    atur          → { judul, tahap, buka, kelas, opsi:[{k,teks,jenis}] }  (diatur admin di aplikasi)
//    p:<siswaId>   → { p, oleh, nama, t }                                    (pilihan per santri, sekali saja)
//    a:<id>        → { siswa, p, oleh, nama, alasan, t, status }            (ajuan ganti pilihan → disetujui admin)
//  Pilihan yang sudah masuk TIDAK bisa ditimpa dari halaman publik; perubahan hanya lewat ajuan.
// ============================================================
import { waAdminBawaan } from "../_wali.js";
const SB = "https://izvsypocfpaerahfpgrk.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6dnN5cG9jZnBhZXJhaGZwZ3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MjI2ODQsImV4cCI6MjEwMjk5ODY4NH0.bU2mSuh0S0rbcgp6xQ4A5ZZzb2o4T-p1ylbl9DlVqJ0";
const RUANG = "Pa";
const OPSI_BAWAAN = [
  { k: "lanjut", jenis: "lanjut", teks: "Alhamdulillah, Lanjut ke Jenjang SMA di Rumah Tahfizh Al Umm Putra Barabai" },
  { k: "pondok", jenis: "pindah", teks: "Qodarullah, Pindah ke Ma'had atau Pondok Lain" },
  { k: "sma", jenis: "pindah", teks: "Qodarullah, Pindah ke Sekolah SMA Umum" },
  { k: "belum", jenis: "belum", teks: "Afwan, Masih Belum Ada Pilihan" },
];
const PENGISI = ["Ayah", "Ibu", "Wali"];

async function sb(path, opt = {}) {
  const r = await fetch(SB + "/rest/v1/" + path, { ...opt, headers: { apikey: ANON, Authorization: "Bearer " + ANON, "x-ruang": RUANG, "Content-Type": "application/json", ...(opt.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Database ${r.status}: ${t.slice(0, 160)}`);
  return t ? JSON.parse(t) : null;
}
const kunciKv = (kode) => "survei:" + kode;
async function kvAmbil(kode) { const r = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunciKv(kode))}&select=nilai`); return (r && r[0] && r[0].nilai) || {}; }
const kvGabung = (kode, isi) => sb("rpc/kv_gabung", { method: "POST", body: JSON.stringify({ p_kunci: kunciKv(kode), p_isi: isi }) });
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json;charset=utf-8", "Cache-Control": "no-store" } });
const kodeSah = (k) => /^[a-z0-9-]{3,30}$/.test(k || "");
function atur(kv) {
  const a = kv.atur || {};
  return { judul: a.judul || "Survei Kelanjutan Santri Kelas 9 ke Jenjang SMA", tahap: a.tahap || "Tahap I", buka: a.buka !== false, kelas: a.kelas || "Kelas 9", opsi: Array.isArray(a.opsi) && a.opsi.length ? a.opsi : OPSI_BAWAAN, acara: a.acara || "", wajibTautan: a.wajibTautan !== false, izinTglLahir: a.izinTglLahir !== false, waAdmin: String(a.waAdmin || "").replace(/\D/g, "") };
}
// ── Tautan pribadi: kode = HMAC(rahasia, siswaId) — tidak disimpan di database, tidak bisa ditebak ──
async function kodeWali(env, siswaId) {
  const rahasia = env.WALI_KUNCI || env.TG_TOKEN || "";
  if (!rahasia) return null;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("wali:" + rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(siswaId)));
  return btoa(String.fromCharCode(...b.slice(0, 12))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function cekWali(env, siswaId, kode) { const benar = await kodeWali(env, siswaId); return !!(benar && kode && benar === kode); }
// admin aplikasi (akun Supabase → baris guru → nama admin)
async function cekAdmin(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return false;
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return false;
  const u = await r.json();
  const g = await sb(`guru?select=nama&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []); // "*" = semua jenjang (tabel guru per jenjang)
  return !!(g && g[0] && /ryan\s*nugroho/i.test(g[0].nama));
}
async function daftarSantri(namaKelas) {
  const kelas = (await sb("kelas?select=id,nama_kelas")) || [];
  const ids = kelas.filter((k) => String(k.nama_kelas).trim().toLowerCase() === String(namaKelas).trim().toLowerCase()).map((k) => k.id);
  if (!ids.length) return [];
  const s = (await sb(`siswa?select=id,nama,status_aktif,tanggal_lahir&kelas_id=in.(${ids.join(",")})&order=nama`)) || [];
  return s.filter((x) => x.status_aktif !== false).map((x) => ({ id: x.id, nama: x.nama, lahir: x.tanggal_lahir || "" }));
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), kode = u.searchParams.get("s") || "sma9-t1";
  if (!kodeSah(kode)) return json({ ok: false, galat: "Kode survei tidak sah" }, 400);
  try {
    const kv = await kvAmbil(kode), a = atur(kv), siswa = u.searchParams.get("siswa");
    if (u.searchParams.get("tautan")) { // daftar kode tautan pribadi — khusus admin
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      const santri = await daftarSantri(a.kelas), hasil = {};
      for (const x of santri) hasil[x.id] = await kodeWali(env, x.id);
      return json({ ok: true, kode: hasil });
    }
    if (siswa) {
      if (a.wajibTautan && !(await cekWali(env, siswa, u.searchParams.get("w")))) return json({ ok: false, galat: "Tautan tidak sah" }, 403); // status satu santri saja (tidak membuka pilihan keluarga lain)
      const p = kv["p:" + siswa] || null;
      const ajuan = Object.values(kv).filter((x) => x && x.siswa === siswa && x.alasan !== undefined && x.status === "menunggu").length;
      return json({ ok: true, pilihan: p ? { p: p.p, oleh: p.oleh, t: p.t } : null, ajuanMenunggu: ajuan });
    }
    if (!a.waAdmin) a.waAdmin = await waAdminBawaan();
    return json({ ok: true, ...a, santri: (await daftarSantri(a.kelas)).map((x) => ({ id: x.id, nama: x.nama })) });
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}

export async function onRequestPost({ request, env }) {
  const q = await request.json().catch(() => ({}));
  const kode = q.s || "sma9-t1";
  if (!kodeSah(kode)) return json({ ok: false, galat: "Kode survei tidak sah" }, 400);
  try {
    const kv = await kvAmbil(kode), a = atur(kv);
    if (!a.buka) return json({ ok: false, galat: "Survei sudah ditutup. Silakan hubungi admin sekolah." }, 403);
    const santri = (await daftarSantri(a.kelas)).find((x) => x.id === q.siswa);
    if (!santri) return json({ ok: false, galat: "Nama santri tidak ditemukan" }, 400);
    if (q.aksi === "verifikasi") { // wali tanpa tautan pribadi: cocokkan tanggal lahir ananda
      if (!a.izinTglLahir) return json({ ok: false, galat: "Silakan gunakan tautan pribadi yang dikirim sekolah lewat WhatsApp." }, 403);
      if (!santri.lahir) return json({ ok: false, galat: "Tanggal lahir ananda belum tercatat di sekolah. Silakan hubungi admin untuk meminta tautan pribadi." }, 400);
      if (String(q.tgl || "") !== String(santri.lahir).slice(0, 10)) return json({ ok: false, galat: "Tanggal lahir tidak cocok dengan data sekolah." }, 403);
      return json({ ok: true, w: await kodeWali(env, santri.id) });
    }
    if (a.wajibTautan && !(await cekWali(env, santri.id, q.w))) return json({ ok: false, galat: "Tautan tidak sah. Gunakan tautan pribadi dari sekolah." }, 403);
    if (!PENGISI.includes(q.oleh)) return json({ ok: false, galat: "Pilih dulu: Ayah, Ibu, atau Wali" }, 400);
    const opsi = a.opsi.find((o) => o.k === q.p);
    if (!opsi) return json({ ok: false, galat: "Pilih salah satu jawaban" }, 400);
    const nama = String(q.nama || "").replace(/\s+/g, " ").trim().slice(0, 60);
    const ada = kv["p:" + q.siswa];
    if (q.aksi === "pilih") {
      if (ada) return json({ ok: false, sudah: true, galat: "Pilihan untuk ananda ini sudah tercatat. Bila ingin mengganti, ajukan perubahan ke admin." }, 409);
      await kvGabung(kode, { ["p:" + q.siswa]: { p: opsi.k, oleh: q.oleh, nama, t: Date.now() } });
      return json({ ok: true, jenis: opsi.jenis });
    }
    if (q.aksi === "ubah") {
      const alasan = String(q.alasan || "").trim().slice(0, 500);
      if (!ada) return json({ ok: false, galat: "Belum ada pilihan — silakan memilih langsung." }, 400);
      if (alasan.length < 5) return json({ ok: false, galat: "Tuliskan alasan perubahan" }, 400);
      if (ada.p === opsi.k) return json({ ok: false, galat: "Pilihan baru sama dengan pilihan sebelumnya" }, 400);
      const id = "a:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await kvGabung(kode, { [id]: { siswa: q.siswa, dari: ada.p, p: opsi.k, oleh: q.oleh, nama, alasan, t: Date.now(), status: "menunggu" } });
      return json({ ok: true });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
