// ============================================================
//  PETA HAFALAN MUROJAAH — dipakai /api/portal (santri) dan /api/wali (orang tua)
//  kv "muroj:peta" (per ruang, digabung lewat kv_gabung):
//    { <siswaId>: { ps:{<surah>:[benar,soal]}, ul:[[noAyat, juz, jatuhTempo, tingkat]], zy:{<tgl>:ayat}, zt, zl:{s,a1,a2,t}, tz } }
//  ul = ayat yang pernah salah → muncul lagi 1, 3, lalu 7 hari kemudian (ulang berjarak). Benar saat jatuh tempo → naik tingkat;
//       benar di tingkat terakhir → lulus (dihapus). Salah lagi → kembali ke tingkat awal.
//  zy = jumlah ayat Ziyadah (hafalan baru) per hari (14 hari terakhir), zt = total, zl = terakhir, tz = target ayat per hari.
// ============================================================
const JEDA = [1, 3, 7];
const tambahHari = (tgl, n) => new Date(Date.parse(tgl + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// ay: [[noAyat, surah, juz, benar(0/1)], …] dari satu sesi murojaah
export function perbaruiPeta(pt0, ay, hari) {
  const pt = { ...(pt0 || {}) }, ps = { ...(pt.ps || {}) };
  let ul = Array.isArray(pt.ul) ? pt.ul.map((x) => x.slice()) : [];
  (Array.isArray(ay) ? ay : []).slice(0, 20).forEach((x) => {
    const no = Math.round(+x[0]), s = Math.round(+x[1]), j = Math.round(+x[2]), ok = +x[3] ? 1 : 0;
    if (!(no >= 1 && no <= 6236 && s >= 1 && s <= 114 && j >= 1 && j <= 30)) return;
    const l = ps[s] || [0, 0]; ps[s] = [l[0] + ok, l[1] + 1];
    const i = ul.findIndex((u) => u[0] === no);
    if (!ok) { if (i >= 0) ul.splice(i, 1); ul.push([no, j, tambahHari(hari, JEDA[0]), 0]); return; }
    if (i >= 0 && ul[i][2] <= hari) { const k = ul[i][3] + 1; if (k >= JEDA.length) ul.splice(i, 1); else ul[i] = [no, j, tambahHari(hari, JEDA[k]), k]; }
  });
  if (ul.length > 80) ul = ul.slice(-80);
  return { ...pt, ps, ul };
}

export function catatZiyadah(pt0, q, hari) {
  const s = Math.round(+q.s), a1 = Math.round(+q.a1), a2 = Math.round(+q.a2);
  if (!(s >= 1 && s <= 114 && a1 >= 1 && a2 >= a1 && a2 - a1 < 50 && a2 <= 286)) return null;
  const pt = { ...(pt0 || {}) }, batas = tambahHari(hari, -13), zy = {};
  Object.entries(pt.zy || {}).forEach(([t, n]) => { if (t >= batas) zy[t] = n; });
  const n = a2 - a1 + 1; zy[hari] = (+zy[hari] || 0) + n;
  return { ...pt, zy, zt: (+pt.zt || 0) + n, zl: { s, a1, a2, t: hari } };
}

// ringkasan untuk santri (Portal Santri) — ul lengkap supaya HP bisa menyusun soal ulang
export function petaSantri(pt, hari) {
  pt = pt || {};
  return { ps: pt.ps || {}, ul: (pt.ul || []).filter((u) => u[2] <= hari).slice(0, 20), ulTotal: (pt.ul || []).length, zy: pt.zy || {}, zt: +pt.zt || 0, zl: pt.zl || null, tz: +pt.tz || 3 };
}

// surah terlemah: minimal 3 soal, urut dari persentase benar terendah
export function surahLemah(ps, n = 5) {
  return Object.entries(ps || {}).filter(([, v]) => v[1] >= 3).map(([s, v]) => ({ s: +s, b: v[0], n: v[1], p: Math.round((v[0] / v[1]) * 100) })).sort((a, b) => a.p - b.p || b.n - a.n).slice(0, n);
}

// ringkasan untuk orang tua (Portal Wali) dan ustadz
export function petaWali(pt, hari) {
  pt = pt || {};
  const zy7 = Object.entries(pt.zy || {}).filter(([t]) => t >= tambahHari(hari, -6)).reduce((a, [, n]) => a + (+n || 0), 0);
  return { lemah: surahLemah(pt.ps, 5), zyHari: +(pt.zy || {})[hari] || 0, zy7, zt: +pt.zt || 0, zl: pt.zl || null, tz: +pt.tz || 3, ulJatuh: (pt.ul || []).filter((u) => u[2] <= hari).length, ulTotal: (pt.ul || []).length };
}
