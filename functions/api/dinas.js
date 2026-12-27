// ============================================================
//  AKUN APLIKASI DINAS & DATA HONDA — /api/dinas (khusus Admin utama, wajib sesi akun guru)
//  Kata sandi SIPANDA, PIN SIMANTIF, dan data penerima insentif (NIK, rekening, nama ibu) disimpan TERENKRIPSI (AES-GCM).
//  Kuncinya diturunkan dari secret Cloudflare SUPABASE_KUNCI_SERVER, jadi isi database tidak terbaca tanpa server ini.
//  PENTING: bila SUPABASE_KUNCI_SERVER diganti, isi lama tidak bisa dibuka lagi → akun diketik ulang, data diimpor ulang.
//  Kunci kv (ruang Pa): portal:dinas-akun { sipanda|simantif: sandi }, portal:dinas-honda { "<jenis>:<id>": sandi }
//    jenis: p = penerima, c = calon, m = mutasi/riwayat, b = konfirmasi BPJS, u = setelan Pantauan UMK (src/pantau-umk.js). "" = dihapus.
//  POST { aksi:"muat" }                    → { akun:{id:{user,ada}}, honda:{kunci:isi}, rusak }
//  POST { aksi:"lihatAkun", id }           → { user, sandi }
//  POST { aksi:"simpanAkun", id, user, sandi }
//  POST { aksi:"simpan", isi:{kunci:isi|null} }
// ============================================================
import { json, kvAmbil, kvGabung } from "../_wali.js";
import { guruDariToken } from "./kv.js";

const K_AKUN = "portal:dinas-akun", K_HONDA = "portal:dinas-honda", AKUN = ["sipanda", "simantif"];
const b64 = (u) => { let s = ""; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
const dari64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function kunciAes(env) {
  const r = (String((env && env.SUPABASE_KUNCI_SERVER) || "").match(/[0-9a-f]{64}/i) || [""])[0].toLowerCase();
  if (!r) throw new Error("Kunci server belum terpasang di Cloudflare, data tidak bisa disimpan dengan aman");
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("dinas:" + r));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
// nama kunci ikut ditandatangani (additionalData): isi satu baris tidak bisa ditukar ke baris lain
async function kunciIsi(k, nama, isi) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(nama) }, k, new TextEncoder().encode(JSON.stringify(isi)));
  return "1." + b64(iv) + "." + b64(new Uint8Array(c));
}
async function bukaIsi(k, nama, s) {
  const [v, iv, c] = String(s).split(".");
  if (v !== "1") throw new Error("versi");
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: dari64(iv), additionalData: new TextEncoder().encode(nama) }, k, dari64(c))));
}

export async function onRequestPost({ request, env }) {
  let q; try { q = await request.json(); } catch (e) { return json({ ok: false, galat: "Permintaan tidak sah" }, 400); }
  const g = await guruDariToken(request);
  if (!g) return json({ ok: false, galat: "Sesi akun tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)." }, 401);
  if (!g.admin) return json({ ok: false, galat: "Hanya Admin utama yang bisa membuka ini" }, 403);
  try {
    const k = await kunciAes(env);
    if (q.aksi === "muat") {
      const [a, h] = await Promise.all([kvAmbil(K_AKUN), kvAmbil(K_HONDA)]);
      const akun = {}, honda = {}; let rusak = 0;
      for (const id of AKUN) if (a[id]) { try { akun[id] = { user: (await bukaIsi(k, id, a[id])).user, ada: true }; } catch (e) { rusak++; } }
      for (const [n, s] of Object.entries(h)) if (s) { try { honda[n] = await bukaIsi(k, n, s); } catch (e) { rusak++; } }
      return json({ ok: true, akun, honda, rusak });
    }
    if (q.aksi === "lihatAkun" || q.aksi === "simpanAkun") {
      const id = String(q.id || ""); if (!AKUN.includes(id)) return json({ ok: false, galat: "Akun tidak dikenal" }, 400);
      if (q.aksi === "lihatAkun") {
        const a = await kvAmbil(K_AKUN); if (!a[id]) return json({ ok: false, galat: "Akun belum disimpan" }, 404);
        return json({ ok: true, ...(await bukaIsi(k, id, a[id])) });
      }
      const user = String(q.user || "").trim().slice(0, 120), sandi = String(q.sandi || "").slice(0, 200);
      if (!sandi) return json({ ok: false, galat: "Kata sandi atau PIN masih kosong" }, 400);
      await kvGabung(K_AKUN, { [id]: await kunciIsi(k, id, { user, sandi }) });
      return json({ ok: true });
    }
    if (q.aksi === "simpan") {
      const e = q.isi && typeof q.isi === "object" && !Array.isArray(q.isi) ? Object.entries(q.isi) : [];
      if (!e.length || e.length > 400) return json({ ok: false, galat: "Isi tidak sah" }, 400);
      const o = {};
      for (const [n, v] of e) {
        if (!/^[pcmbu]:[a-z0-9]{4,24}$/.test(n) || (v !== null && (typeof v !== "object" || JSON.stringify(v).length > 6000))) return json({ ok: false, galat: "Isi tidak sah" }, 400);
        o[n] = v === null ? "" : await kunciIsi(k, n, v);
      }
      await kvGabung(K_HONDA, o);
      return json({ ok: true });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e).slice(0, 200) }, 500); }
}
