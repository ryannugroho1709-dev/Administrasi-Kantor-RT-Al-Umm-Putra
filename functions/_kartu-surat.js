// ============================================================
//  KARTU SURAT — game hafalan nomor surat & jumlah ayat (Portal Santri, menu Tahfizh)
//  Dipanggil dari functions/api/portal.js. Tampilan: src/portal-kartu-surat.js
//  • kv "muroj:kartu" per ruang: { <id>: { l: level tertinggi yang tuntas, m: jumlah level dimainkan, t: waktu simpan terakhir, tl: waktu mencapai l } }
//  • Peringkat = level terjauh; bila sama, yang lebih dulu sampai di atas. Gabungan putra, putri, dan Paket A. Guru punya daftar sendiri.
//  • TIDAK menambah poin murojaah.
// ============================================================
const KUNCI = "muroj:kartu", RUANG_K = { Pa: "Putra", Pi: "Putri", A: "Paket A" };

// SAMA dengan ksAturan() di src/portal-kartu-surat.js: ubah keduanya bersama-sama
export function aturanKartu(l) {
  const p = l <= 2 ? 3 : l <= 6 ? 4 : l <= 14 ? 6 : l <= 26 ? 8 : l <= 44 ? 10 : 12;
  return { pasang: p, detik: Math.round(p * (5 + 11 * Math.pow(0.975, l - 1))) };
}

export async function kartuGet(b, x) {
  const { ses, u, kv, kvSatu, json } = x;
  if (b === "kartuSurat") { const d = ses.uji ? null : await kvSatu(ses.r, KUNCI, ses.id); return json({ ok: true, l: (d && +d.l) || 0, m: (d && +d.m) || 0 }); }
  if (b !== "kartuPeringkat") return null;
  const guru = u.searchParams.get("g") === "1";
  const semua = await x.simpananCf("kartu-rank-v1/" + (guru ? "guru" : "santri"), 120, async () => {
    const ruang = Object.keys(RUANG_K), isi = await Promise.all(ruang.map((r) => kv(r, KUNCI)));
    let d = [];
    if (guru) {
      const nm = Object.fromEntries(((await x.semuaGuru()) || []).map((g) => ["guru-" + g.id, g.nama])), top = {};
      isi.forEach((o) => Object.entries(o || {}).forEach(([id, v]) => { if (nm[id] && v && v.l > 0 && (!top[id] || v.l > top[id].l)) top[id] = v; })); // guru bisa membuka lebih dari satu ruang
      d = Object.entries(top).map(([id, v]) => ({ id, nama: nm[id], ket: "Guru", l: +v.l, tl: +v.tl || 0 }));
    } else {
      const bagian = await Promise.all(ruang.map(async (r, i) => {
        if (!Object.keys(isi[i] || {}).length) return [];
        const [santri, akun] = await Promise.all([x.daftarSantri(r), kv(r, "portal:akun")]), asli = santri.filter((s) => !s.uji), tampil = x.namaTampil(asli, akun);
        return asli.filter((s) => (isi[i][s.id] || {}).l > 0).map((s) => ({ id: s.id, nama: tampil(s), ket: `${s.kelas} · ${RUANG_K[r]}`, l: +isi[i][s.id].l, tl: +isi[i][s.id].tl || 0 }));
      }));
      d = bagian.flat();
    }
    return d.sort((a, c) => c.l - a.l || a.tl - c.tl).map((v, i) => ({ id: v.id, no: i + 1, nama: v.nama, ket: v.ket, l: v.l }));
  });
  const rapi = (v) => ({ no: v.no, nama: v.nama, ket: v.ket, l: v.l, saya: v.id === ses.id }); // id santri tidak ikut dikirim
  const saya = semua.find((v) => v.id === ses.id);
  return json({ ok: true, atas: semua.slice(0, 50).map(rapi), saya: saya ? rapi(saya) : null, total: semua.length });
}

export async function kartuPost(q, x) {
  if (q.aksi !== "kartuLevel") return null;
  const { ses, kvSatu, kvG, json } = x, l = Math.round(+q.l), d = +q.d, kini = Date.now();
  if (!(l >= 1 && l <= 100000) || !Number.isFinite(d)) return json({ ok: false, galat: "Data permainan tidak sah" }, 400);
  const at = aturanKartu(l), lama = (ses.uji ? null : await kvSatu(ses.r, KUNCI, ses.id)) || {}, atas = +lama.l || 0;
  if (l <= atas) return json({ ok: true, l: atas, baru: false }); // latihan ulang level lama: tidak mengubah apa pun
  if (!ses.uji && l > atas + 1) return json({ ok: false, urut: atas, galat: `Level harus berurutan. Level tertinggimu yang tercatat: ${atas}.` }, 409);
  if (d < at.pasang * 0.5 || d > at.detik + 5 || (lama.t && kini - lama.t < at.pasang * 1000)) return json({ ok: false, galat: "Waktu bermain tidak wajar, level belum dicatat" }, 400);
  await kvG(ses.r, KUNCI, { [ses.id]: { l, m: (+lama.m || 0) + 1, t: kini, tl: kini } });
  return json({ ok: true, l, baru: true });
}
