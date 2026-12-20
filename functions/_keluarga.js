// ============================================================
//  HUBUNGAN KELUARGA (Portal Wali) — satu tautan orang tua untuk semua anaknya, lintas jenjang (A / Pa / Pi).
//  Data khusus admin, disimpan di ruang Pa: kv "wali:keluarga" { <fid>: { nama, wa, anak: [{ r, id }], tv, h, gagal, kunci, t } }
//  (null = dihapus). Tautan: /wali?f=<fid>.<HMAC("f:"+fid[:tv])>.
//  PIN keluarga (6 angka) sekaligus menjadi PIN Portal Wali setiap anaknya, supaya kirim bukti bayar tetap memakai PIN yang sama.
// ============================================================
import { kvAmbil, kvGabung, kodeWaliV, cekTautanV, hashPinWali, buatTokenWali, semuaSantri, ruangDari, NAMA_RUANG } from "./_wali.js";

const KUNCI = "wali:keluarga";
const acak = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const RUANG3 = ["A", "Pa", "Pi"];

async function santriSemuaRuang() {
  const hasil = await Promise.all(RUANG3.map((r) => semuaSantri(r).then((l) => l.map((s) => ({ r, id: s.id, nama: s.nama, kelas: s.kelas, kelas_id: s.kelas_id }))).catch(() => [])));
  return hasil.flat();
}
const kodeK = (env, fid, tv) => kodeWaliV(env, "f:" + fid, tv || 0);

// ── admin ──
export async function daftarKeluarga(env) {
  const [kel, santri] = await Promise.all([kvAmbil(KUNCI), santriSemuaRuang()]);
  const keluarga = [];
  for (const [fid, k] of Object.entries(kel)) {
    if (!k) continue;
    keluarga.push({ fid, nama: k.nama, wa: k.wa || "", anak: k.anak || [], pin: !!k.h, masuk: k.t || null, kode: await kodeK(env, fid, k.tv) });
  }
  keluarga.sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
  return { keluarga, santri };
}
export async function aksiAdminKeluarga(env, q) {
  const kel = await kvAmbil(KUNCI);
  if (q.aksi === "simpanKeluarga") {
    const fid = /^[a-z0-9]{6,16}$/.test(q.fid || "") && kel[q.fid] ? q.fid : acak(10);
    const anak = (Array.isArray(q.anak) ? q.anak : []).filter((a) => a && RUANG3.includes(a.r) && a.id).map((a) => ({ r: a.r, id: String(a.id) })).slice(0, 12);
    if (!anak.length) throw new Error("Pilih minimal satu anak.");
    const nama = String(q.nama || "").trim().slice(0, 80); if (!nama) throw new Error("Isi nama keluarga / orang tua.");
    const lama = kel[fid] || {};
    await kvGabung(KUNCI, { [fid]: { ...lama, nama, wa: String(q.wa || "").replace(/\D/g, "").slice(0, 16), anak } });
    return { fid, kode: await kodeK(env, fid, lama.tv) };
  }
  const k = kel[q.fid]; if (!k) throw new Error("Keluarga tidak ditemukan.");
  if (q.aksi === "hapusKeluarga") { await kvGabung(KUNCI, { [q.fid]: null }); return {}; }
  // Reset PIN: PIN keluarga dihapus (dibuat lagi saat orang tua membuka tautan). Cabut: tautan lama mati.
  const baru = { ...k, h: null, gagal: 0, kunci: null, tv: q.aksi === "cabutKeluarga" ? (k.tv || 0) + 1 : k.tv || 0 };
  await kvGabung(KUNCI, { [q.fid]: baru });
  return { kode: await kodeK(env, q.fid, baru.tv) };
}

// ── orang tua ──
async function periksaF(env, f) {
  const [fid, kode] = String(f || "").split(".");
  const k = fid && (await kvAmbil(KUNCI))[fid];
  if (!k || !(await cekTautanV(env, "f:" + fid, kode, k.tv || 0))) throw Object.assign(new Error("Tautan keluarga tidak sah atau sudah dicabut. Minta tautan baru ke admin sekolah."), { status: 401 });
  return { fid, k };
}
async function anakLengkap(k) {
  const per = {};
  for (const r of [...new Set((k.anak || []).map((a) => a.r))]) per[r] = await semuaSantri(r).catch(() => []);
  return (k.anak || []).map((a) => { const s = (per[a.r] || []).find((x) => x.id === a.id); return s ? { r: a.r, id: s.id, nama: s.nama, kelas: s.kelas, kelas_id: s.kelas_id } : null; }).filter(Boolean);
}
export async function infoKeluarga(env, f) {
  const { k } = await periksaF(env, f);
  const anak = await anakLengkap(k);
  return { nama: k.nama, punyaPin: !!k.h, anak: anak.map((a) => ({ r: a.r, nama: a.nama, kelas: a.kelas, jenjang: NAMA_RUANG[a.r] })) };
}
export async function pinKeluarga(env, q) {
  const { fid, k } = await periksaF(env, q.f);
  const pin = String(q.pin || ""); if (!/^\d{6}$/.test(pin)) throw Object.assign(new Error("PIN harus 6 angka"), { status: 400 });
  if (k.kunci && k.kunci > Date.now()) throw Object.assign(new Error("Terlalu banyak salah PIN. Coba lagi " + Math.ceil((k.kunci - Date.now()) / 60000) + " menit lagi."), { status: 429 });
  const h = await hashPinWali(env, "f:" + fid, pin);
  if (!k.h && !q.baru) throw Object.assign(new Error("PIN belum dibuat"), { status: 400, perluBuat: true });
  if (k.h && k.h !== h) {
    const gagal = (k.gagal || 0) + 1;
    await kvGabung(KUNCI, { [fid]: { ...k, gagal: gagal >= 5 ? 0 : gagal, kunci: gagal >= 5 ? Date.now() + 15 * 60000 : null } });
    throw Object.assign(new Error(gagal >= 5 ? "PIN salah 5 kali. Dikunci 15 menit." : "PIN salah. Sisa " + (5 - gagal) + " kali coba."), { status: 403 });
  }
  const pinBaru = !k.h;
  await kvGabung(KUNCI, { [fid]: { ...k, h, gagal: 0, kunci: null, t: Date.now() } });
  // token sesi untuk setiap anak; PIN keluarga sekaligus jadi PIN Portal Wali anak (sesi lama di HP lain tetap berlaku)
  const anak = await anakLengkap(k), hasil = [];
  for (const a of anak) {
    const akun = (await kvAmbil("wali:akun", a.r))[a.id] || {};
    const hAnak = await hashPinWali(env, a.id, pin);
    const v = akun.h ? akun.v || 0 : (akun.v || 0) + 1;
    if (akun.h !== hAnak || pinBaru) await kvGabung("wali:akun", { [a.id]: { ...akun, h: hAnak, v, gagal: 0, kunci: null, t: Date.now() } }, a.r);
    hasil.push({ ...a, tok: await buatTokenWali(env, a.id, v, ruangDari(a.r)) });
  }
  return { nama: k.nama, anak: hasil };
}
