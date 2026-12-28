// ============================================================
//  KV SENSITIF lewat server — /api/kv (dipakai aplikasi kantor, wajib sesi akun guru)
//  Sejak 24 Des 2026 kunci portal:*, muroj:*, mutabaah:*, musyrif:halaqah tidak bisa lagi ditulis dengan kunci anon
//  (trigger Supabase, lihat SQL_PKBM_13_KV_SENSITIF.sql), dan "portal:akun" tidak bisa dibaca anon. Aplikasi kantor menulis
//  kunci itu lewat sini; server memeriksa token akun guru lalu menulis dengan header x-kunci-server.
//  POST { aksi:"gabung", r, kunci, isi }   → kv_gabung (guru aktif yang mengajar/mendampingi di ruang r, atau admin)
//  POST { aksi:"baca", r, kunci }          → isi kv; "portal:akun" disaring (hash PIN & kunci sidik jari tidak dikirim)
//  POST { aksi:"simpan", r, kunci, isi }   → simpan utuh, khusus gambar tanda tangan/cap (ttd:*); isi null = hapus
//  POST { aksi:"daftar", r, awalan }       → [{kunci,nilai}] semua ujian/nilai tahfizh satu semester
//  POST { aksi:"ujianSaya", r, th, sem }   → jadwal ujian tahfizh milik guru yang meminta (kartu pengingat Beranda)
//  POST { aksi:"simpanBaris", r, baris }   → simpan utuh jadwal/hasil ujian tahfizh (tahfizh:ujian:*, tahfizh:atur)
//  POST { aksi:"hapus", r, kunci }         → hapus satu ujian tahfizh
//  POST { aksi:"resetPin", r, id }         → h:null, v+1 (semua HP santri itu keluar), sidik jari & riwayat dihapus
// ============================================================
import { sb, json, SB, ANON, kvGabung, NAMA_RUANG } from "../_wali.js";

export const KV_SENSITIF = /^(portal:|muroj:|mutabaah:|musyrif:halaqah$)/;
// 27 Des 2026: tanda tangan, cap stempel dan naskah soal ujian tidak bisa dibaca/ditulis dari luar (SQL_PKBM_15_TTD_SOAL_TERTUTUP.sql)
export const KV_TERTUTUP = /^(ttd:(kepala_sekolah|stempel)$|ujian:soal:)/;
// 28 Des 2026: jadwal & nilai tahfizh (SQL_PKBM_16_NILAI_TAHFIZH.sql). Bentuk kunci diperiksa ketat.
const SMT = "\\d{4}/\\d{4}:(ganjil|genap)";
export const KV_TAHFIZH = new RegExp(`^tahfizh:(atur|(pakai|materi):${SMT}|(ujian|nilai):${SMT}:[\\w-]{1,64})$`);
const TF_AWALAN = new RegExp(`^tahfizh:(ujian|nilai):${SMT}:$`), TF_UTUH = new RegExp(`^tahfizh:(atur|ujian:${SMT}:[\\w-]{1,64})$`), TF_UJIAN = new RegExp(`^tahfizh:ujian:${SMT}:[\\w-]{1,64}$`);
const dilayani = (k) => KV_SENSITIF.test(k) || KV_TERTUTUP.test(k) || KV_TAHFIZH.test(k);
const benda = (x) => !!x && typeof x === "object" && !Array.isArray(x);

export async function guruDariToken(request) {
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
      if (!dilayani(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      const isi = await ambil(r, kunci);
      return json({ ok: true, isi: kunci === "portal:akun" ? saringAkun(isi) : isi });
    }
    if (q.aksi === "daftar") {
      const awalan = String(q.awalan || ""); if (!TF_AWALAN.test(awalan)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      return json({ ok: true, isi: (await sb(`kuliah_pengaturan?kunci=like.${encodeURIComponent(awalan + "*")}&select=kunci,nilai`, {}, r)) || [] });
    }
    if (q.aksi === "ujianSaya") {
      const awalan = `tahfizh:ujian:${q.th}:${q.sem}:`; if (!TF_AWALAN.test(awalan)) return json({ ok: false, galat: "Semester tidak sah" }, 400);
      const pilih = "nama:nilai->>nama,tgl:nilai->>tgl,jam:nilai->>jam,dari:nilai->dari,sampai:nilai->sampai,st:nilai->>st";
      return json({ ok: true, isi: (await sb(`kuliah_pengaturan?kunci=like.${encodeURIComponent(awalan + "*")}&nilai->>uji=eq.${encodeURIComponent(g.id)}&nilai->>st=in.(Terjadwal,Berjalan)&select=${encodeURIComponent(pilih)}`, {}, r)) || [] });
    }
    if (!bolehTulis(g, r)) return json({ ok: false, galat: `Antum tidak mengajar di ${NAMA_RUANG[r]}, data tidak bisa diubah` }, 403);
    if (q.aksi === "gabung") {
      if (!dilayani(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      if (kunci === "portal:akun") return json({ ok: false, galat: "Akun santri hanya bisa diubah lewat Reset PIN" }, 400);
      if (!q.isi || typeof q.isi !== "object" || Array.isArray(q.isi)) return json({ ok: false, galat: "Isi tidak sah" }, 400);
      if (kunci.startsWith("ttd:")) return json({ ok: false, galat: "Tanda tangan disimpan utuh" }, 400);
      const hasil = await kvGabung(kunci, q.isi, r);
      if (KV_TERTUTUP.test(kunci) || KV_TAHFIZH.test(kunci)) return json({ ok: true, isi: hasil || {} });
      return json({ ok: true });
    }
    if (q.aksi === "simpan") {
      if (!/^ttd:(kepala_sekolah|stempel)$/.test(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      const v = q.isi == null ? null : q.isi;
      if (v !== null && (typeof v !== "object" || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(String(v.img || "")) || v.img.length > 2e6)) return json({ ok: false, galat: "Gambar tidak sah atau terlalu besar" }, 400);
      await sb("kuliah_pengaturan", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ kunci, nilai: v && { img: v.img, nama: String(v.nama || "").slice(0, 120), t: new Date().toISOString(), oleh: g.id } }) }, r);
      return json({ ok: true });
    }
    if (q.aksi === "simpanBaris") {
      const b = q.baris; if (!Array.isArray(b) || !b.length || b.length > 300 || !b.every((x) => benda(x) && TF_UTUH.test(String(x.kunci || "")) && benda(x.nilai))) return json({ ok: false, galat: "Isi tidak sah" }, 400);
      await sb("kuliah_pengaturan", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(b.map((x) => ({ kunci: x.kunci, nilai: x.nilai }))) }, r);
      return json({ ok: true });
    }
    if (q.aksi === "hapus") {
      if (!TF_UJIAN.test(kunci)) return json({ ok: false, galat: "Kunci tidak dilayani di sini" }, 400);
      await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }, r);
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
