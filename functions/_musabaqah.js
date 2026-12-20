// ============================================================
//  MODE MUSABAQAH (Portal Santri) — santri merekam bacaan hafalan, ustadz menilai di aplikasi utama
//  Rekaman → Google Drive "Arsip PKBM/11 Portal Santri/Musabaqah/<jenjang>/<kelas>/<nama>" lewat skrip Arsip PKBM
//  (aksi rekamSantri, secret Cloudflare ARSIP_KUNCI = Script Property BOT_KUNCI). Supabase hanya menyimpan catatannya:
//  kv "muroj:rekam" (per ruang) { <rid>: { sid, nama, kelas, s, a1, a2, t, tgl, f, d, n } }
//    n = nilai ustadz { h, tj, fs, ad, tot, c, oleh, tgl } (Kelancaran Hafalan 50, Tajwid 25, Fashahah 15, Adab & Suara 10)
// ============================================================
const NAMA_JENJANG = { A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" };
export const BATAS_HARI = 3;

export async function kirimRekaman(env, { ses, santri, q, kv, kvG, sb, hari }) {
  const s = Math.round(+q.s), a1 = Math.round(+q.a1), a2 = Math.round(+q.a2), d = Math.round(+q.d);
  if (!(s >= 1 && s <= 114 && a1 >= 1 && a2 >= a1 && a2 - a1 < 30)) return { ok: false, galat: "Ayat tidak sah", status: 400 };
  const data = String(q.data || ""), mime = /^audio\/[a-z0-9.+-]+/.test(String(q.mime || "")) ? String(q.mime).split(";")[0] : "audio/webm";
  if (data.length < 2000) return { ok: false, galat: "Rekaman terlalu pendek", status: 400 };
  if (data.length > 6 * 1024 * 1024 * 1.37) return { ok: false, galat: "Rekaman terlalu panjang (maksimal sekitar 5 menit)", status: 400 };
  if (ses.uji) return { ok: true, uji: true, rid: "uji", pesan: "Akun uji coba: rekaman tidak disimpan." };
  if (!env.ARSIP_KUNCI) return { ok: false, galat: "Penyimpanan rekaman belum diaktifkan admin.", status: 503 };
  const semua = await kv(ses.r, "muroj:rekam"), hariIni = Object.values(semua).filter((x) => x && x.sid === ses.id && x.tgl === hari).length;
  if (hariIni >= BATAS_HARI) return { ok: false, galat: `Maksimal ${BATAS_HARI} rekaman per hari. Coba lagi besok.`, status: 429 };
  const [row] = (await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai", {}, ses.r).catch(() => [])) || [];
  const url = row && row.nilai && row.nilai.url; if (!url) return { ok: false, galat: "Arsip Google Drive belum disambungkan admin.", status: 503 };
  const ext = mime.includes("mp4") || mime.includes("aac") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
  const nama = `${hari}_${santri.nama}_Surah ${s} ayat ${a1}-${a2}.${ext}`;
  const r = await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ aksi: "rekamSantri", kunci: env.ARSIP_KUNCI, nama, mime, data, jalur: [NAMA_JENJANG[ses.r] || ses.r, santri.kelas || "Tanpa Kelas", santri.nama], ket: `Surah ${s} ayat ${a1}-${a2}` }) });
  const j = await r.json().catch(() => ({ ok: false, galat: "Balasan arsip tidak terbaca" }));
  if (!j.ok) return { ok: false, galat: j.galat === "Aksi tidak dikenal" ? "Skrip Arsip PKBM belum diperbarui admin (aksi rekamSantri)." : "Gagal menyimpan rekaman: " + (j.galat || ""), status: 502 };
  const rid = ses.id + "-" + Date.now().toString(36);
  const isi = { sid: ses.id, nama: santri.nama, kelas: santri.kelas, s, a1, a2, t: Date.now(), tgl: hari, f: j.id, d: d > 0 && d < 1200 ? d : null, n: null };
  await kvG(ses.r, "muroj:rekam", { [rid]: isi });
  return { ok: true, rid, sisa: BATAS_HARI - hariIni - 1 };
}

// daftar rekaman satu santri (terbaru dulu)
export function rekamanSantri(semua, sid, n = 20) {
  return Object.entries(semua || {}).filter(([, x]) => x && x.sid === sid).map(([rid, x]) => ({ rid, s: x.s, a1: x.a1, a2: x.a2, t: x.t, tgl: x.tgl, d: x.d, n: x.n || null })).sort((a, b) => b.t - a.t).slice(0, n);
}

// ── SETOR SUARA (latihan dengan pengenal suara): rekaman disimpan diam-diam untuk admin saja ──
//    kv "muroj:setor" { rid: { sid, nama, kelas, s, a1, a2, juz, n, b, t (kata cocok/total), tgl, w, f, d } } — tidak ditampilkan ke santri/wali.
//    Drive: Arsip PKBM/11 Portal Santri/Setor Suara/<jenjang>/<kelas>/<nama>. Maks 5 rekaman per santri per hari (selebihnya dilewati tanpa pesan).
export const BATAS_SETOR = 5;
export async function simpanSetorDiam(env, { ses, santri, q, kv, kvG, sb, hari }) {
  try {
    const data = String(q.data || ""); if (ses.uji || !env.ARSIP_KUNCI || data.length < 2000 || data.length > 6 * 1024 * 1024 * 1.37) return false;
    const semua = await kv(ses.r, "muroj:setor"); if (Object.values(semua).filter((x) => x && x.sid === ses.id && x.tgl === hari).length >= BATAS_SETOR) return false;
    const [row] = (await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai", {}, ses.r).catch(() => [])) || [];
    const url = row && row.nilai && row.nilai.url; if (!url) return false;
    const mime = /^audio\/[a-z0-9.+-]+/.test(String(q.mime || "")) ? String(q.mime).split(";")[0] : "audio/webm", ext = mime.includes("mp4") || mime.includes("aac") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
    const s = Math.round(+q.s) || 0, a1 = Math.round(+q.a1) || 0, a2 = Math.round(+q.a2) || 0;
    const r = await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ aksi: "rekamSantri", sub: "Setor Suara", kunci: env.ARSIP_KUNCI, nama: `${hari}_${santri.nama}_Surah ${s} ayat ${a1}-${a2}.${ext}`, mime, data, jalur: [NAMA_JENJANG[ses.r] || ses.r, santri.kelas || "Tanpa Kelas", santri.nama], ket: `Setor Suara · Surah ${s} ayat ${a1}-${a2} · ${q.b}/${q.t} kata cocok` }) });
    const j = await r.json().catch(() => ({})); if (!j.ok) return false;
    await kvG(ses.r, "muroj:setor", { [ses.id + "-" + Date.now().toString(36)]: { sid: ses.id, nama: santri.nama, kelas: santri.kelas, s, a1, a2, juz: +q.juz || 0, n: +q.n || 0, b: +q.b || 0, t: +q.t || 0, w: q.w === "tarteel" ? "tarteel" : "setor", tgl: hari, f: j.id, d: Math.round(+q.d) || null } });
    return true;
  } catch (e) { return false; }
}
