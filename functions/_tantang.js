// ============================================================
//  TANTANG TEMAN — adu cepat langsung antar-santri (Portal Santri, menu Tahfizh). Tampilan: src/portal-tantang.js
//  Hemat Supabase:
//  • Selama bertanding, kedua HP berkirim pesan lewat Supabase Realtime Broadcast (tidak menyentuh database).
//  • Database: dibaca beberapa baris kecil saat mulai, ditulis dua baris kecil saat selesai. Batas harian per santri & per jenjang di bawah.
//  Aman:
//  • Nama ruang tunggu & ruang tanding diturunkan dari rahasia server, hanya diberikan ke santri yang sudah masuk.
//  • Hasil dicatat hanya bila KEDUA HP menyepakati skor yang sama (tiap pemain punya kode sendiri dari server).
//  kv "muroj:tantang" per ruang: { <id>: { m main, w menang, s seri, h hari terakhir, hn main hari itu, t waktu mulai tanding terakhir, u id-nya }, _hari: { h, n } }
//  kv "muroj:tantang-temu" per ruang: { <id>: { l: { <id lawan>: [main, menang, seri] }, r: [[id lawan, skor saya, skor lawan, juz, tanggal], ...] terbaru dulu, paling banyak SIMPAN } }
//  TIDAK menambah poin murojaah.
// ============================================================
import { SB, ANON } from "./_wali.js";
const KUNCI = "muroj:tantang", TEMU = "muroj:tantang-temu", SIMPAN = 30;
export const BATAS_SANTRI = 2, BATAS_RUANG = 100; // tanding per hari

const enc = (s) => new TextEncoder().encode(s);
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function kode(rahasia, teks) {
  const k = await crypto.subtle.importKey("raw", enc("tantang:" + rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc(teks))).slice(0, 18));
}
const tandaTangan = (x, id, a, b, t, juz) => kode(x.rahasia, ["main", x.ses.r, id, a, b, t, juz].join("|"));
const topik = (x, id) => kode(x.rahasia, "topik|" + id).then((k) => "tt-m-" + k);
const kodePemain = (x, id, siapa) => kode(x.rahasia, "pemain|" + id + "|" + siapa);
const sepakat = async (kodeP, sa, sb) => b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", enc(`${kodeP}|${sa}:${sb}`))).slice(0, 18));
const mainHariIni = (v, hari) => (v && v.h === hari ? +v.hn || 0 : 0);

// Paket A campur: ruang tunggu putra & putri dipisah menurut pilihan jk di akun
const golongan = (ses) => (ses.r === "A" ? (ses.akun && ses.akun.jk) || "" : ses.r === "Pi" ? "P" : "L");
async function jatah(x) {
  const hari = x.hariIni(), [v, h] = await Promise.all([x.kvSatu(x.ses.r, KUNCI, x.ses.id), x.kvSatu(x.ses.r, KUNCI, "_hari")]);
  const n = mainHariIni(v, hari), penuh = h && h.h === hari && +h.n >= BATAS_RUANG;
  return { v: v || {}, n, galat: n >= BATAS_SANTRI ? `Kamu sudah bertanding ${BATAS_SANTRI} kali hari ini. Lanjut besok ya, insyaAllah.` : penuh ? "Tantang Teman hari ini sudah penuh. Lanjut besok ya, insyaAllah." : "" };
}

export async function tantangGet(b, x) {
  const { ses, json } = x;
  if (b === "tantang") {
    if (ses.uji || ses.guru || !x.rahasia) return json({ ok: true, hanyaBot: true, batas: BATAS_SANTRI, saya: { m: 0, w: 0, s: 0, n: 0 }, teman: [] });
    const gol = golongan(ses); if (!gol) return json({ ok: true, perluJk: true, batas: BATAS_SANTRI, saya: { m: 0, w: 0, s: 0, n: 0 }, teman: [] });
    const [j, temu, santri, lobi] = await Promise.all([jatah(x), x.kvSatu(ses.r, TEMU, ses.id), x.daftarSantri(ses.r), kode(x.rahasia, ["lobi", ses.r, gol, x.hariIni()].join("|"))]);
    return json({ ok: true, url: SB, kunci: ANON, lobi: "tt-l-" + lobi, gol, batas: BATAS_SANTRI, galat: j.galat, saya: { m: +j.v.m || 0, w: +j.v.w || 0, s: +j.v.s || 0, n: j.n }, temu: { l: (temu && temu.l) || {}, r: (temu && temu.r) || [] },
      teman: santri.filter((s) => !s.uji && s.id !== ses.id).map((s) => ({ id: s.id, nama: s.nama, kelas: s.kelas })) });
  }
  if (b === "tantangPeringkat") {
    const semua = await x.simpananCf("tantang-rank-v1/" + ses.r, 300, async () => {
      const [d, santri] = await Promise.all([x.kv(ses.r, KUNCI), x.daftarSantri(ses.r)]);
      return santri.filter((s) => !s.uji && (d[s.id] || {}).m > 0).map((s) => ({ id: s.id, nama: s.nama, kelas: s.kelas, w: +d[s.id].w || 0, s: +d[s.id].s || 0, m: +d[s.id].m || 0 }))
        .sort((p, q) => q.w - p.w || q.s - p.s || p.m - q.m).map((v, i) => ({ ...v, no: i + 1 }));
    });
    const rapi = ({ id, ...v }) => ({ ...v, saya: id === ses.id }), saya = semua.find((v) => v.id === ses.id);
    return json({ ok: true, atas: semua.slice(0, 50).map(rapi), saya: saya ? rapi(saya) : null, total: semua.length });
  }
  return null;
}

export async function tantangPost(q, x) {
  if (!["tantangMulai", "tantangMasuk", "tantangSelesai"].includes(q.aksi)) return null;
  const { ses, json } = x, kini = Date.now(), gagal = (g, s = 400) => json({ ok: false, galat: g }, s);
  if (ses.uji || ses.guru || !x.rahasia) return gagal("Akun ini hanya bisa melawan COM");
  const juz = Math.round(+q.juz); if (!(juz >= 1 && juz <= 30)) return gagal("Juz tidak sah");

  if (q.aksi === "tantangMulai") {
    const lawan = (await x.daftarSantri(ses.r)).find((s) => s.id === q.lawan && !s.uji);
    if (!lawan || lawan.id === ses.id) return gagal("Lawan tidak ditemukan");
    const j = await jatah(x); if (j.galat) return gagal(j.galat, 429);
    const id = crypto.randomUUID();
    return json({ ok: true, id, a: ses.id, b: lawan.id, t: kini, juz, tanda: await tandaTangan(x, id, ses.id, lawan.id, kini, juz), topik: await topik(x, id), kode: await kodePemain(x, id, ses.id) });
  }
  // tanda tangan server: pemain, juz, dan waktu mulai tidak bisa diubah
  const id = String(q.id || ""), a = String(q.a || ""), b = String(q.b || ""), t = +q.t;
  if (ses.id !== a && ses.id !== b) return gagal("Kamu bukan pemain tanding ini", 403);
  if ((await tandaTangan(x, id, a, b, t, juz)) !== q.tanda) return gagal("Tantangan tidak sah", 403);

  if (q.aksi === "tantangMasuk") {
    if (ses.id !== b || kini - t > 3 * 60e3) return gagal("Tantangan ini sudah lewat");
    const j = await jatah(x); if (j.galat) return gagal(j.galat, 429);
    return json({ ok: true, topik: await topik(x, id), kode: await kodePemain(x, id, b) });
  }
  // selesai: dikirim pemenang (atau penantang bila seri), membawa kode persetujuan lawannya
  const sa = Math.round(+q.sa), sb = Math.round(+q.sb), lain = ses.id === a ? b : a;
  if (!(sa >= 0 && sa <= 5 && sb >= 0 && sb <= 5)) return gagal("Skor tidak sah");
  if (kini - t < 45e3 || kini - t > 60 * 60e3) return gagal("Waktu bermain tidak wajar, hasil tidak dicatat");
  if (q.sepakat !== (await sepakat(await kodePemain(x, id, lain), sa, sb))) return gagal("Skor kedua HP tidak sama, hasil tidak dicatat", 409);
  const hari = x.hariIni(), [va, vb, h, ta, tb] = await Promise.all([...[a, b, "_hari"].map((k) => x.kvSatu(ses.r, KUNCI, k)), ...[a, b].map((k) => x.kvSatu(ses.r, TEMU, k))]);
  if ((va && va.u === id) || (vb && vb.u === id)) return json({ ok: true, dicatat: true });
  if ((va && va.t >= t) || (vb && vb.t >= t)) return gagal("Hasil tanding lama tidak dicatat", 409);
  if (Math.max(mainHariIni(va, hari), mainHariIni(vb, hari)) >= BATAS_SANTRI) return gagal("Batas tanding hari ini sudah tercapai", 429);
  const baru = (v, s1, s2) => ({ m: (+(v || {}).m || 0) + 1, w: (+(v || {}).w || 0) + (s1 > s2 ? 1 : 0), s: (+(v || {}).s || 0) + (s1 === s2 ? 1 : 0), h: hari, hn: mainHariIni(v, hari) + 1, t, u: id });
  const temu = (v, siapa, s1, s2) => { const l = { ...((v && v.l) || {}) }, o = l[siapa] || [0, 0, 0]; l[siapa] = [o[0] + 1, o[1] + (s1 > s2 ? 1 : 0), o[2] + (s1 === s2 ? 1 : 0)]; return { l, r: [[siapa, s1, s2, juz, hari], ...((v && v.r) || [])].slice(0, SIMPAN) }; };
  await x.kvG(ses.r, KUNCI, { [a]: baru(va, sa, sb), [b]: baru(vb, sb, sa), _hari: { h: hari, n: (h && h.h === hari ? +h.n || 0 : 0) + 1 } });
  await x.kvG(ses.r, TEMU, { [a]: temu(ta, b, sa, sb), [b]: temu(tb, a, sb, sa) }).catch(() => {}); // skor utama sudah aman walau riwayat gagal
  return json({ ok: true, dicatat: true });
}
