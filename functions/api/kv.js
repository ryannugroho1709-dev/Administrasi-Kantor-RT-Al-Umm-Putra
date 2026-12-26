// ============================================================
//  KV SENSITIF lewat server — /api/kv (dipakai aplikasi kantor, wajib sesi akun guru)
//  Sejak 24 Des 2026 kunci portal:*, muroj:*, mutabaah:*, musyrif:halaqah tidak bisa lagi ditulis dengan kunci anon
//  (trigger Supabase, lihat SQL_PKBM_13_KV_SENSITIF.sql), dan "portal:akun" tidak bisa dibaca anon. Aplikasi kantor menulis
//  kunci itu lewat sini; server memeriksa token akun guru lalu menulis dengan header x-kunci-server.
//  POST { aksi:"gabung", r, kunci, isi }   → kv_gabung (guru aktif yang mengajar/mendampingi di ruang r, atau admin)
//  POST { aksi:"baca", r, kunci }          → isi kv; "portal:akun" disaring (hash PIN & kunci sidik jari tidak dikirim)
//  POST { aksi:"resetPin", r, id }         → h:null, v+1 (semua HP santri itu keluar), sidik jari & riwayat dihapus
// ============================================================
import { sb, json, SB, ANON, kvGabung, NAMA_RUANG } from "../_wali.js";

export const KV_SENSITIF = /^(portal:|muroj:|mutabaah:|musyrif:halaqah$)/;

async function guruDariToken(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return null;
  const u = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  if (!u || !u.id) return null;
  const g = await sb(`guru?select=id,nama,status_aktif,ruang,ruang_pendamping&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []);
  const x = g && g[0];
  if (!x || x.status_aktif === false) return null;
  return { ...x, admin: /ryan\s*nugroho/i.test(x.nama || "") };
}
const bolehTulis = (g, r) => g.admin || !Array.isArray(g.ruang) || !g.ruang.length || g.ruang.includes(r) || (g.ruang_pendamping || []).includes(r);
// portal:akun untuk layar admin: hanya status (sudah membuat PIN, jumlah sidik jari, perangkat, panggilan, avatar) — tanpa hash/kunci
function saringAkun(semua) {
  const o = {};
  for (const [id, a] of Object.entries(semua || {})) {
    if (!a || typeof a !== "object") continue;
    const { h, sj, ...lain } = a;
    o[id] = { ...lain, h: h ? 1 : null, sj: Array.isArray(sj) ? sj.map(() => 1) : [] };
  }
  return o;
}
const ambil = async (r, kunci) => { const x = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}&select=nilai`, {}, r); return (x && x[0] && x[0].nilai) || {}; };

export async function onRequestPost({ request }) {
  let q; try { q = await request.json(); } catch (e) { return json({ ok: false, galat: "Permintaan tidak sah" }, 400); }
  const r = String(q.r || ""), kunci = String(q.kunci || "");
  if (!NAMA_RUANG[r]) return json({ ok: false, galat: "Ruang tidak dikenal" }, 400);
  const g = await guruDariToken(request);
  if (!g) return json({ ok: false, galat: "Sesi akun guru tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)." }, 401);
  try {
    if (q.aksi === "baca") {
      if (!KV_SENSITIF.test(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      const isi = await ambil(r, kunci);
      return json({ ok: true, isi: kunci === "portal:akun" ? saringAkun(isi) : isi });
    }
    if (!bolehTulis(g, r)) return json({ ok: false, galat: `Antum tidak mengajar di ${NAMA_RUANG[r]}, data tidak bisa diubah` }, 403);
    if (q.aksi === "gabung") {
      if (!KV_SENSITIF.test(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      if (kunci === "portal:akun") return json({ ok: false, galat: "Akun santri hanya bisa diubah lewat Reset PIN" }, 400);
      if (!q.isi || typeof q.isi !== "object" || Array.isArray(q.isi)) return json({ ok: false, galat: "Isi tidak sah" }, 400);
      await kvGabung(kunci, q.isi, r);
      return json({ ok: true });
    }
    if (q.aksi === "resetPin") {
      const id = String(q.id || ""); if (!id) return json({ ok: false, galat: "Santri tidak dikenal" }, 400);
      const x = await sb(`kuliah_pengaturan?kunci=eq.portal:akun&select=v:nilai->${encodeURIComponent(JSON.stringify(id))}`, {}, r);
      const a = (x && x[0] && x[0].v) || {};
      await kvGabung("portal:akun", { [id]: { ...a, h: null, v: (a.v || 0) + 1, gagal: 0, kunci: null, gagalT: 0, kunciT: null, kx: 0, sj: [], pr: [] } }, r);
      return json({ ok: true, v: (a.v || 0) + 1 });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e).slice(0, 200) }, 500); }
}
