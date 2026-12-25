// ============================================================
//  MONITOR ONLINE — siapa yang sedang membuka aplikasi (tutor) dan Portal Santri (santri)
//  POST /api/online { hal }  (Authorization: token akun tutor) → tanda "aktif" tiap 1 menit
//  GET  /api/online          (khusus admin) → daftar tutor & santri yang aktif dalam 2 menit terakhir + 30 menit terakhir
//  Data: kv "online:tutor" & "online:santri" (ruang Pa, berlaku semua jenjang) { id: { n, r, hal, t, ... } }
//  Tanda santri dikirim lewat /api/portal aksi "online" (memakai sesi portal).
// ============================================================
import { sb, json, cekAdmin, kvAmbil, kvGabung, SB, ANON } from "../_wali.js";

const RUANG = "Pa", AKTIF = 130e3, BARU = 30 * 60e3;

// token tutor → data guru (disimpan di cache Cloudflare 10 menit supaya tidak tiap menit bertanya ke Supabase)
async function guruDariToken(tok) {
  if (!tok || tok.length < 20) return null;
  const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tok)))).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
  const c = caches.default, k = new Request("https://cache.online/v2/" + h);
  const ada = await c.match(k); if (ada) return ada.json();
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return null;
  const u = await r.json();
  // tabel guru terpisah per jenjang (x-ruang Pa / Pi / A): cari di semua jenjang supaya tutor Putri & Paket A tampil dengan namanya, bukan email
  let g = [], rg = "";
  for (const r of ["Pa", "Pi", "A"]) { const x = (await sb(`guru?select=id,nama,ruang&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, r).catch(() => [])) || []; if (x[0]) { g = x; rg = r; break; } }
  const isi = g[0] ? { id: g[0].id || "u:" + u.id, nama: g[0].nama, ruang: g[0].ruang || rg } : { id: "u:" + u.id, nama: u.email || "Akun tanpa nama", ruang: "" };
  await c.put(k, new Response(JSON.stringify(isi), { headers: { "Cache-Control": "max-age=600" } }));
  return isi;
}

export async function onRequestPost({ request }) {
  const q = await request.json().catch(() => ({}));
  const g = await guruDariToken((request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!g) return json({ ok: false }, 401);
  const r = ["A", "Pa", "Pi"].includes(q.r) ? q.r : g.ruang;
  await kvGabung("online:tutor", { [g.id]: { n: g.nama, r, hal: String(q.hal || "").replace(/[<>]/g, "").slice(0, 40), hp: !!q.hp, t: Date.now() } }, RUANG);
  return json({ ok: true });
}

export async function onRequestGet({ request }) {
  if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
  const [tutor, santri] = await Promise.all([kvAmbil("online:tutor", RUANG), kvAmbil("online:santri", RUANG)]), kini = Date.now();
  const susun = (d) => Object.entries(d || {}).filter(([, x]) => x && kini - x.t < BARU).map(([id, x]) => ({ id, ...x, aktif: kini - x.t < AKTIF })).sort((a, b) => b.t - a.t);
  // bersihkan catatan lama (> 2 hari) sesekali supaya baris tidak terus membesar
  const buang = (d) => Object.fromEntries(Object.entries(d || {}).filter(([, x]) => !x || kini - x.t > 2 * 864e5).map(([k]) => [k, null]));
  const bt = buang(tutor), bs = buang(santri);
  if (Object.keys(bt).length) await kvGabung("online:tutor", bt, RUANG).catch(() => {});
  if (Object.keys(bs).length) await kvGabung("online:santri", bs, RUANG).catch(() => {});
  return json({ ok: true, kini, tutor: susun(tutor), santri: susun(santri) });
}
