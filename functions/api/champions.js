// /api/champions — Al Umm Champions (lihat ../_champions.js)
//  Umum   : GET ?b=umum (lomba terbuka untuk sekolah lain) · GET ?b=live&l=<lid> (layar & HP, tiap detik)
//           POST daftarLuar · masukKode · hadir · jawab (pakai tiket)
//  Guru   : GET ?b=admin[&l=] · POST simpanLomba · hapusLomba · simpanSoal · hapusPeserta · tambahPeserta · panggung   (token Supabase guru)
import { SB, ANON, sb, json } from "../_wali.js";
import { daftarLuar, masukKode, hadir, jawab, dataLive, panggung, simpanLomba, buatUjiCoba, dataAdmin, lombaUmum, kvPusat, kvGPusat } from "../_champions.js";

const hariIni = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
async function cekGuru(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return null;
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return null;
  const u = await r.json();
  for (const ruang of ["Pa", "Pi", "A"]) {
    const g = await sb(`guru?select=nama&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, ruang).catch(() => []);
    if (g && g[0]) return { nama: g[0].nama, ruang };
  }
  return null;
}
const lid = (x) => (/^[a-z0-9]{4,16}$/.test(String(x || "")) ? String(x) : "");

export async function onRequestGet({ request }) {
  const u = new URL(request.url), b = u.searchParams.get("b") || "";
  try {
    if (b === "live") {
      const l = lid(u.searchParams.get("l")); if (!l) return json({ ok: false, galat: "Lomba tidak dikenal" }, 400);
      // dibaca tiap detik oleh banyak HP: simpan sebentar (1 detik) di server tepi Cloudflare supaya database tidak terbebani
      const cache = typeof caches !== "undefined" ? caches.default : null, kunci = new Request(u.origin + "/api/champions?b=live&l=" + l);
      if (cache) { const ada = await cache.match(kunci).catch(() => null); if (ada && Date.now() - +(ada.headers.get("x-waktu") || 0) < 1000) return ada; }
      const res = new Response(JSON.stringify(await dataLive(l)), { headers: { "Content-Type": "application/json;charset=utf-8", "Cache-Control": "public, max-age=1", "x-waktu": String(Date.now()) } });
      if (cache) await cache.put(kunci, res.clone()).catch(() => {});
      return res;
    }
    if (b === "umum") {
      const semua = await kvPusat("champ:lomba"), h = hariIni();
      const daftar = Object.entries(semua).filter(([, x]) => x && !x.hapus && x.luar && ["buka", "tutup", "berlangsung"].includes(x.status)).map(([k, x]) => ({ ...lombaUmum(k, x, null), regBuka: x.status === "buka" && (!x.regMulai || h >= x.regMulai) && (!x.regSelesai || h <= x.regSelesai) }));
      return json({ ok: true, lomba: daftar });
    }
    if (b === "admin") {
      if (!(await cekGuru(request))) return json({ ok: false, galat: "Khusus guru yang sudah masuk aplikasi" }, 403);
      return json(await dataAdmin(lid(u.searchParams.get("l"))));
    }
    return json({ ok: false, galat: "Permintaan tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: e.message }, 500); }
}

export async function onRequestPost({ request, env }) {
  const q = await request.json().catch(() => ({}));
  try {
    if (q.aksi === "jawab") { const d = await jawab(env, q); return json(d, d.ok ? 200 : 400); }
    if (q.aksi === "hadir") { const d = await hadir(env, q); return json(d, d.ok ? 200 : 400); }
    if (q.aksi === "masukKode") { const d = await masukKode(env, { ...q, l: lid(q.l) }); return json(d, d.ok ? 200 : 400); }
    if (q.aksi === "daftarLuar") { const d = await daftarLuar(env, { ...q, l: lid(q.l) }, hariIni()); return json(d, d.ok ? 200 : 400); }
    // ── khusus guru ──
    const g = await cekGuru(request); if (!g) return json({ ok: false, galat: "Khusus guru yang sudah masuk aplikasi" }, 403);
    if (q.aksi === "simpanLomba") { const d = await simpanLomba(q); return json(d, d.ok ? 200 : 400); }
    const l = lid(q.l); if (!l) return json({ ok: false, galat: "Lomba tidak dikenal" }, 400);
    const lomba = (await kvPusat("champ:lomba"))[l]; if (!lomba) return json({ ok: false, galat: "Lomba tidak ditemukan" }, 404);
    if (q.aksi === "hapusLomba") { await kvGPusat("champ:lomba", { [l]: { ...lomba, hapus: true, status: "selesai" } }); return json({ ok: true }); }
    if (q.aksi === "simpanSoal") { // soal disusun di HP/laptop guru (dari ayat Al-Qur'an / bank soal), disimpan per nomor
      const isi = {}; let n = 0;
      for (const [k, s] of Object.entries(q.soal || {})) {
        if (!/^\d{1,2}-\d{1,2}$/.test(k) || ++n > 200) continue;
        if (!s) { isi[k] = null; continue; }
        const opsi = (Array.isArray(s.opsi) ? s.opsi : []).slice(0, 6).map((x) => String(x).slice(0, 300));
        if (opsi.length < 2 || !(s.benar >= 0 && s.benar < opsi.length)) continue;
        isi[k] = { jenis: String(s.jenis || "").slice(0, 20), tanya: String(s.tanya || "").slice(0, 200), teks: String(s.teks || "").slice(0, 1500), kilat: Math.max(0, Math.min(20, Math.round(+s.kilat) || 0)), lv: Math.max(0, Math.min(6, Math.round(+s.lv) || 0)), opsi, benar: Math.round(s.benar), info: String(s.info || "").slice(0, 200), infoUmum: String(s.infoUmum || "").slice(0, 120), gambar: String(s.gambar || "").slice(0, 8) };
      }
      await kvGPusat("champ:soal:" + l, isi); return json({ ok: true, n: Object.keys(isi).length });
    }
    if (q.aksi === "hapusPeserta") { await kvGPusat("champ:peserta:" + l, { [String(q.pid || "")]: null }); return json({ ok: true }); }
    if (q.aksi === "tambahPeserta") { // panitia mendaftarkan peserta manual (mis. sekolah lain lewat telepon)
      const nama = String(q.nama || "").replace(/[<>]/g, "").trim().slice(0, 60), asal = String(q.asal || "").replace(/[<>]/g, "").trim().slice(0, 80);
      if (nama.length < 3 || asal.length < 3) return json({ ok: false, galat: "Isi nama dan asal sekolah" }, 400);
      const pid = "m" + Date.now().toString(36), kode = String(100000 + Math.floor(Math.random() * 900000));
      await kvGPusat("champ:peserta:" + l, { [pid]: { nama, asal, kelas: String(q.kelas || "").slice(0, 30), r: "", sid: null, kode, t: Date.now() } });
      return json({ ok: true, pid, kode });
    }
    if (q.aksi === "ujiCoba") { const d = await buatUjiCoba(l, !!q.bersama); return json(d, d.ok ? 200 : 400); }
    if (q.aksi === "panggung") { const d = await panggung({ ...q, l }); return json(d, d.ok ? 200 : 400); }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: e.message }, 500); }
}
