// ============================================================
//  PACK SOAL OBA (25 Des 2026) — bank soal besar yang tetap hemat data
//  Soal pack TIDAK dicampur ke "portal:bank:<jj>" (bank umum guru); tiap pack dipecah per bagian supaya HP/server hanya membaca yang dipakai:
//    "portal:bank:<A|B|C>:<pack 1-9><bagian>"   bagian = 1 Dasar · 2 Madya · 3 Mahir · 4 Juara · U khusus ujian (tidak pernah keluar di latihan)
//  Letak soal terbaca dari id-nya: OBA-<jj><pack><bagian>-<nomor>, mis. OBA-B12-045 = Paket B, Pack 1, Level 2, no. 45.
//  "portal:oba:pack"  (ruang pusat) { "aktif:B": 1, "B12": { n, tp:{ <topik>: { <level>: jumlah } }, t } }  → daftar isi, dibaca tanpa membuka soalnya
//  "portal:oba:lihat:<santri>" (ruang santri) { "B12": { "045": "1359" }, u: { <id bank umum>: "0360" } }  → "1"/"0" benar/salah + hari ke-
//  Giliran soal: yang belum pernah dikerjakan didahulukan, yang salah muncul lagi setelah 3 hari, sisanya dari yang paling lama.
// ============================================================
import { PUSAT, kunciBank, saring, tingkatOba, kocok, benih, acakOpsi } from "./_bank.js";

export const KUNCI_PACK = "portal:oba:pack";
export const kunciLihat = (sid) => "portal:oba:lihat:" + sid;
export const BAGIAN = ["1", "2", "3", "4", "U"];
const POLA = /^OBA-([ABC])([1-9])([1-4U])-([A-Za-z0-9]{2,12})$/;
export const bagianId = (id) => { const m = POLA.exec(String(id || "")); return m ? { jj: m[1], pack: +m[2], bag: m[3], no: m[4], kode: m[1] + m[2] + m[3] } : null; };
export const kunciKode = (kode) => (/^[ABC][1-9][1-4U]$/.test(String(kode)) ? "portal:bank:" + kode[0] + ":" + kode.slice(1) : null);
export const kunciSoal = (jj, id) => { const b = bagianId(id); return b ? kunciKode(b.kode) : kunciBank(jj); };
export const packAktif = (idx, jj) => Math.min(9, Math.max(1, Math.round(+((idx || {})["aktif:" + jj])) || 1));
// soal pack: jenjang & level mengikuti id (level 4 boleh bintang 4–5, bagian ujian bebas); soal ujian tidak boleh masuk latihan / lomba
export function rapiPack(s) {
  const b = s && bagianId(s.id); if (!b) return s;
  const lv = b.bag === "U" ? s.lv : b.bag === "4" ? Math.max(4, s.lv) : +b.bag;
  return { ...s, jj: b.jj, lv, guna: b.bag === "U" ? { latihan: false, tryout: true, ujian: true, aoc: false } : s.guna };
}
export function ringkasBagian(isi) {
  const tp = {}; let n = 0;
  Object.values(isi || {}).forEach((s) => { if (!s || !s.tanya) return; n++; const l = tingkatOba(s); (tp[s.topik] = tp[s.topik] || {})[l] = (tp[s.topik][l] || 0) + 1; });
  return { n, tp, t: Date.now() };
}

// ── giliran soal ──
export const hariKe = (tgl) => Math.max(0, Math.round((Date.parse(tgl + "T00:00:00Z") - Date.UTC(2026, 0, 1)) / 864e5));
const tanda = (lihat, id) => { const b = bagianId(id); return b ? ((lihat || {})[b.kode] || {})[b.no] : ((lihat || {}).u || {})[id]; };
export const sudahLihat = (lihat, id) => !!tanda(lihat, id);
export function pilihGiliran(calon, lihat, n, hari, rnd) {
  const kini = hariKe(hari), belum = [], tempo = [], sisa = [];
  kocok(rnd, calon.slice().sort((a, b) => (a.id < b.id ? -1 : 1))).forEach((s) => {
    const t = tanda(lihat, s.id); if (!t) return belum.push(s);
    const h = +t.slice(1) || 0; if (t[0] === "0" && kini - h >= 3) tempo.push(s); else sisa.push([h, s]);
  });
  const jatah = Math.floor(n / 4); // paling banyak seperempat dari soal yang pernah salah, supaya soal baru tetap dominan
  const urut = [...tempo.slice(0, jatah), ...belum, ...tempo.slice(jatah), ...sisa.sort((a, b) => a[0] - b[0]).map((x) => x[1])];
  return kocok(rnd, urut.slice(0, n));
}
// catat hasil [[id, benar]] → potongan yang perlu digabung ke kunciLihat; catatan pack yang sudah tidak aktif dibuang
export function catatLihat(lihat, daftar, hari, idx) {
  const ubah = {}, h = hariKe(hari);
  daftar.forEach(([id, ok]) => { const b = bagianId(id), k = b ? b.kode : "u", no = b ? b.no : id; ubah[k] = ubah[k] || { ...((lihat || {})[k] || {}) }; ubah[k][no] = (ok ? "1" : "0") + h; });
  if (ubah.u) { const e = Object.entries(ubah.u); if (e.length > 500) ubah.u = Object.fromEntries(e.sort((a, b) => b[1].slice(1) - a[1].slice(1)).slice(0, 500)); }
  Object.keys(lihat || {}).forEach((k) => { if (/^[ABC][1-9]/.test(k) && !ubah[k] && +k[1] !== packAktif(idx, k[0])) ubah[k] = null; });
  return ubah;
}

// ── soal paket tryout/ujian ──
//  p.asal: "U" = soal khusus ujian · "L" = soal level + bank umum · kosong = bank umum saja (paket lama)
export async function calonPaket(kv, p, jj, kelas) {
  const guna = p.jenis === "ujian" ? "ujian" : "tryout", f = { guna, kelas, topik: p.topik, tingkat: p.tingkat }, baca = (k) => kv(PUSAT, k);
  if (!p.asal) return saring(await baca(kunciBank(jj)), f);
  const pack = Math.min(9, Math.max(1, +p.pack || 1)), bag = p.asal === "U" ? ["U"] : p.tingkat && p.tingkat.length ? p.tingkat.map(String) : ["1", "2", "3", "4"];
  const isi = await Promise.all([...bag.map((b) => baca(kunciKode(jj + pack + b))), p.asal === "L" ? baca(kunciBank(jj)) : {}]);
  return isi.flatMap((x) => saring(x, f));
}
// ids = soal yang sudah ditetapkan saat santri mulai (supaya tidak berubah walau bank diubah di tengah ujian)
export function susunPaket(calon, p, kunciS, ids, lihat, hari) {
  const peta = Object.fromEntries(calon.map((s) => [s.id, s]));
  const pilih = ids ? ids.map((id) => peta[id]).filter(Boolean) : pilihGiliran(calon, lihat, Math.max(5, Math.min(100, +p.n || 50)), hari, benih(p.pid + "|" + kunciS));
  return pilih.map((s) => ({ ...s, ...acakOpsi(benih(p.pid + "|" + kunciS + "|" + s.id), s) }));
}

// ── hemat unduhan Supabase ──
//  Isi pack jarang berubah: disimpan di Cloudflare per versi (t di daftar isi berubah setiap soal disimpan/dihapus, jadi perbaikan guru langsung terpakai).
//  Bank umum (tanpa versi) hanya disimpan 5 menit dan hanya untuk latihan; tryout/ujian selalu membaca yang terbaru.
const ingat = new Map(); // simpanan di memori server (paling banyak 6 bagian)
export function kvHemat(x, bankUmum) {
  let idx;
  return async (r, k) => {
    if (r !== PUSAT) return x.kv(r, k);
    if (k === KUNCI_PACK) return (idx = idx || x.kv(r, k));
    const m = /^portal:bank:([ABC])(?::([1-9][1-4U]))?$/.exec(k); if (!m || !x.simpananCf) return x.kv(r, k);
    if (!m[2]) return bankUmum ? x.simpananCf("oba-bank/" + m[1], 300, () => x.kv(r, k)) : x.kv(r, k);
    const t = ((await (idx = idx || x.kv(PUSAT, KUNCI_PACK)))[m[1] + m[2]] || {}).t; if (!t) return x.kv(r, k);
    const nama = `oba-pack/${m[1]}${m[2]}/${t}`; if (ingat.has(nama)) return ingat.get(nama);
    const isi = await x.simpananCf(nama, 7 * 86400, () => x.kv(r, k));
    ingat.set(nama, isi); if (ingat.size > 6) ingat.delete(ingat.keys().next().value);
    return isi;
  };
}
// satu entri saja dari hasil tryout/ujian (berkas hasil memuat semua peserta)
export const satu = async (x, r, k, id) => (x.kvSatu ? x.kvSatu(r, k, id) : (await x.kv(r, k))[id] || null);
