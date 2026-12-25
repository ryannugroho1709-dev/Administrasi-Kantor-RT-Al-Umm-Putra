// ============================================================
//  AKADEMIK di PORTAL SANTRI (25 Des 2026) — dipanggil dari functions/api/portal.js
//  Satu mesin untuk 4 kartu: TKA (numerasi & literasi) · Bahasa Arab (OBA + gaya TOAFL) · Bahasa Inggris (gaya TOEFL/SAT)
//  · Matematika (gaya SAT + Olimpiade Matematika 4 level). Soal dari Bank Soal Satu Pintu (functions/_bank.js).
//  • Latihan Mode Belajar: soal + kunci + pembahasan dikirim ke HP, benar/salah langsung tampil setelah menjawab.
//  • Tryout (paket dari guru, tampilan mirip aplikasi ujian TKA): soal TANPA kunci, waktu di server, dinilai di server.
//  • Ujian Naik Level Olimpiade: soal TANPA kunci, dinilai di server, sekali sehari per level.
//  kv (ruang pusat "Pa"): "portal:akd:atur" pengaturan dari Aplikasi Kantor · "portal:akd:paket" paket tryout · "portal:akd:hasil:<pid>"
//  • Olimpiade level yang punya pola (functions/_olim.js): soal dibuat saat diminta, bank soal tidak diunduh sama sekali.
//  kv (ruang santri), hemat kuota Supabase:
//    "portal:akd:diri:<sid>" { p, m, b, n, s, th, sm, k:{<kartu>:{b,n,m}}, tp:{"kartu|mapel|topik":{b,n}}, ol:{<lv>:{n,t}}, naik, riw:[…], lh:{…soal olimpiade yang sudah tampil} } → satu baris per santri
//    "portal:akd:rekap" { <sid>: { p, s, th } } → ringkas, hanya untuk klasemen
// ============================================================
import { PUSAT, JJ, kunciBank, jenjangDariKelas, angkaKelas, benih, kocok, acakSoal, cocok, status } from "./_bank.js";
import { kodeOlim, materiOlim, paketOlim, soalDariId, tandaBaru, idOlim } from "./_olim.js";

export const KUNCI_AKD_ATUR = "portal:akd:atur";
export const KUNCI_AKD_PAKET = "portal:akd:paket";
export const kunciAkdHasil = (pid) => "portal:akd:hasil:" + pid;
// mapel dikenali dari nama mapel soal (guru bebas menulis "Matematika", "MTK", "B. Inggris", dst.)
export const MAPEL = { mtk: ["Matematika", /matemat|mtk|math/i], bindo: ["Bahasa Indonesia", /indonesia|b\.?\s*indo/i], bing: ["Bahasa Inggris", /inggris|english|b\.?\s*ing\b/i], arab: ["Bahasa Arab", /arab|nahwu|sharaf|shorof|sorof/i] };
export const KARTU = {
  tka: { n: "TKA", mapel: (jj) => (jj === "C" ? ["mtk", "bindo", "bing"] : ["mtk", "bindo"]), gaya: "tka" },
  arab: { n: "Bahasa Arab", mapel: () => ["arab"] },
  inggris: { n: "Bahasa Inggris", mapel: () => ["bing"] },
  mtk: { n: "Matematika", mapel: () => ["mtk"] },
};
export const LEVEL_OL = { 1: ["Fundamental", "Pemula", 70], 2: ["Intermediate", "Pelajar", 75], 3: ["Advanced", "Lanjutan", 80], 4: ["Olympiad Mastery", "Olimpiade", 85] };
const MODE = { belajar: 10, campur: 10, ulang: 10, olim: 10 };
const NAIK_N = 10; // jumlah soal ujian naik level (atau sebanyak soal yang ada, minimal 5)

export const mapelKunci = (s) => { const m = s.mapel || "Bahasa Arab"; for (const [k, [, re]] of Object.entries(MAPEL)) if (re.test(m)) return k; return ""; };
const teks = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").trim().slice(0, n);
// pengaturan dari Aplikasi Kantor (bawaan: semua kartu terbuka untuk semua jenjang)
export function bersihAtur(a) {
  a = a && typeof a === "object" ? a : {};
  const buka = {}; Object.keys(KARTU).forEach((k) => { buka[k] = {}; Object.keys(JJ).forEach((jj) => { buka[k][jj] = !(a.buka && a.buka[k] && a.buka[k][jj] === false); }); });
  const tgl = {}; Object.keys(JJ).forEach((jj) => { const v = String((a.tgl || {})[jj] || ""); tgl[jj] = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ""; });
  const bahan = (Array.isArray(a.bahan) ? a.bahan : []).slice(0, 60).map((x) => ({ k: KARTU[x && x.k] ? x.k : "tka", jj: JJ[x && x.jj] ? x.jj : "", j: teks(x && x.j, 80), u: String((x && x.u) || "").trim().slice(0, 500) })).filter((x) => x.j && /^https:\/\/[^\s"<>]+$/.test(x.u));
  return { buka, tgl, bahan, pesan: teks(a.pesan, 200), olimPola: a.olimPola === true }; // olimPola: soal olimpiade dari pola, bawaan tertutup sampai soalnya diperiksa pengajar
}
// soal sebuah kartu untuk satu jenjang/kelas & keperluan
function soalKartu(bank, kartu, jj, kelas, guna) {
  const K = KARTU[kartu]; if (!K) return [];
  const boleh = K.mapel(jj);
  return Object.values(bank || {}).filter((s) => s && s.tanya && s.guna && s.guna[guna] && boleh.includes(mapelKunci(s)) && (!K.gaya || s.gaya === K.gaya)
    && (!kelas || !(s.kelas && s.kelas.length) || s.kelas.includes(kelas)) && (kartu === "mtk" || s.gaya !== "olim"));
}
const tanpaKunci = (s) => ({ id: s.id, mapel: mapelKunci(s), topik: s.topik, jenis: s.jenis || "pg", tanya: s.tanya, teks: s.teks || "", opsi: s.opsi, gambar: s.gambar || "", ...(s.jenis === "isian" && !/^[-\d.,|]+$/.test(String(s.kunci)) ? { huruf: 1 } : {}) }); // huruf: papan ketik lengkap (jawaban memuat / atau huruf)
const denganKunci = (s) => ({ ...tanpaKunci(s), kunci: s.kunci, bahas: s.bahas || "", lv: s.lv || 3 });
const urutId = (a) => a.sort((x, y) => (x.id < y.id ? -1 : 1));
// soal paket tryout untuk satu santri: urutan & pilihan tetap selama paket itu (benih pid + santri)
export function soalPaketAkd(bank, p, kunciSantri, kelas) {
  const rnd = benih("akd|" + p.pid + "|" + kunciSantri);
  let calon = soalKartu(bank, p.kartu, p.jj, kelas, p.jenis === "ujian" ? "ujian" : "tryout");
  if (p.mapel && p.mapel.length) calon = calon.filter((s) => p.mapel.includes(mapelKunci(s)));
  if (p.topik && p.topik.length) calon = calon.filter((s) => p.topik.includes(s.topik));
  if (p.olv) calon = calon.filter((s) => s.gaya === "olim" && s.olv === p.olv);
  // TKA: soal dikelompokkan per mapel (Matematika dulu, lalu Bahasa Indonesia, …) seperti urutan ujian sebenarnya
  const pilih = kocok(rnd, urutId(calon)).slice(0, Math.max(5, Math.min(100, +p.n || 30)));
  const urutM = Object.keys(MAPEL); pilih.sort((a, b) => urutM.indexOf(mapelKunci(a)) - urutM.indexOf(mapelKunci(b)));
  return pilih.map((s) => ({ ...s, ...acakSoal(rnd, s) }));
}
function soalNaik(bank, jj, kelas, lv, benihS) {
  const rnd = benih(benihS);
  const calon = soalKartu(bank, "mtk", jj, kelas, "latihan").filter((s) => s.gaya === "olim" && s.olv === lv);
  return kocok(rnd, urutId(calon)).slice(0, NAIK_N).map((s) => ({ ...s, ...acakSoal(rnd, s) }));
}
function tglKemarin(hari) { return new Date(Date.parse(hari + "T00:00:00Z") - 864e5).toISOString().slice(0, 10); }
async function siapa(x) {
  const s = (await x.daftarSantri(x.ses.r)).find((v) => v.id === x.ses.id) || { nama: "Santri", kelas: "" };
  return { s, jj: jenjangDariKelas(x.ses.r, s.kelas), kelas: angkaKelas(s.kelas) };
}

// catatan milik satu santri + ringkasan klasemen
const kunciDiri = (id) => "portal:akd:diri:" + id;
const catatanDiri = (x) => (x.ses.uji ? {} : x.kv(x.ses.r, kunciDiri(x.ses.id)));
const simpanDiri = (x, gabung, rk) => Promise.all([gabung(x.ses.r, kunciDiri(x.ses.id), rk), gabung(x.ses.r, "portal:akd:rekap", { [x.ses.id]: { p: rk.p || 0, s: rk.s || 0, th: rk.th || "" } })]);
const rekapCf = (x) => x.simpananCf("akd-rekap/" + x.ses.r, 180, () => x.kv(x.ses.r, "portal:akd:rekap")); // klasemen: 3 menit
const bankCf = (x, jj) => x.simpananCf("akd-bank/" + jj, 300, () => x.kv(PUSAT, kunciBank(jj))); // bank untuk menu & latihan: 5 menit (tryout & ujian selalu baca langsung)
// kode pola bila level ini memakai pola dan boleh dibuka. Akun Uji Coba & guru boleh mencoba sebelum dibuka untuk santri
const polaBoleh = (x, atur, jj, lv) => (atur.olimPola || x.ses.uji || x.ses.guru ? kodeOlim(jj, lv) : "");
// id soal ujian disamarkan (n1, n2, …) supaya kuncinya tidak bisa diminta lewat "Ulang Soal Salah"
const samar = (soal) => soal.map((v, i) => ({ ...v, id: "n" + (i + 1) }));
const benihUji = (x, lv, hari) => "naik|" + x.ses.r + ":" + x.ses.id + "|" + lv + "|" + hari;

export async function akdGet(b, x) {
  if (!["akd", "akdSoal", "akdPaket", "akdNaik", "akdKlasemen"].includes(b)) return null;
  const { ses, u, kv, hariIni, json } = x;
  const { s, jj, kelas } = await siapa(x);
  const kini = Date.now(), hari = hariIni();
  if (b === "akdKlasemen") {
    const [rekapS, santri, rk] = await Promise.all([rekapCf(x), x.daftarSantri(ses.r), catatanDiri(x)]), rekap = { ...rekapS, [ses.id]: rk };
    const nm = Object.fromEntries(santri.map((v) => [v.id, v]));
    const d = Object.entries(rekap || {}).filter(([id, v]) => v && v.p > 0 && nm[id]).map(([id, v]) => ({ id, nama: nm[id].nama, kelas: nm[id].kelas || "", p: v.p, s: v.th === hari || v.th === tglKemarin(hari) ? v.s || 0 : 0 }))
      .sort((a, c) => c.p - a.p || a.nama.localeCompare(c.nama)).map((v, i) => ({ ...v, no: i + 1 }));
    return json({ ok: true, atas: d.slice(0, 30), saya: d.find((v) => v.id === ses.id) || null, total: d.length });
  }
  const atur = bersihAtur(await kv(PUSAT, KUNCI_AKD_ATUR));
  if (b === "akd") {
    const [bank, rekapS, paketKv, rk] = await Promise.all([bankCf(x, jj), rekapCf(x), kv(PUSAT, KUNCI_AKD_PAKET), catatanDiri(x)]);
    const rekap = { ...rekapS, [ses.id]: rk }; // poin sendiri selalu yang terbaru
    const materi = materiOlim(jj, rk.lh); Object.keys(materi).forEach((lv) => { if (!polaBoleh(x, atur, jj, +lv)) delete materi[lv]; });
    const kartu = {};
    for (const k of Object.keys(KARTU)) {
      const latih = soalKartu(bank, k, jj, kelas, "latihan"), sub = {};
      latih.filter((v) => v.gaya !== "olim").forEach((v) => { const m = mapelKunci(v); (sub[m] = sub[m] || {})[v.topik] = ((sub[m] || {})[v.topik] || 0) + 1; });
      const gaya = {}; latih.forEach((v) => { if (v.gaya) gaya[v.gaya] = (gaya[v.gaya] || 0) + 1; });
      kartu[k] = { buka: atur.buka[k][jj], n: latih.filter((v) => v.gaya !== "olim").length, mapel: KARTU[k].mapel(jj), sub, gaya, rk: (rk.k || {})[k] || null };
    }
    // Olimpiade Matematika: jumlah soal per level & pilar (topik)
    const ol = {}; soalKartu(bank, "mtk", jj, kelas, "latihan").filter((v) => v.gaya === "olim").forEach((v) => { const L = (ol[v.olv] = ol[v.olv] || {}); L[v.topik] = (L[v.topik] || 0) + 1; });
    const paket = ses.guru ? [] : await Promise.all(Object.entries(paketKv || {}).filter(([, p]) => p && p.jj === jj && status(p, kini) !== "draf" && (!p.kelas || !p.kelas.length || p.kelas.includes(kelas)))
      .map(async ([pid, p]) => {
        const h = (await kv(PUSAT, kunciAkdHasil(pid)))[ses.r + ":" + ses.id] || null;
        return { pid, kartu: p.kartu, judul: p.judul, jenis: p.jenis, mapel: p.mapel || [], olv: p.olv || 0, n: p.n, menit: p.menit, buka: p.buka, tutup: p.tutup, st: status(p, kini), selesai: !!(h && h.t), mulai: h && !h.t ? h.mulai : 0, nilai: h && h.t ? h.nilai : null, b: h && h.t ? h.b : null, g: h && h.g ? 1 : 0 };
      }));
    const urut = Object.entries(rekap || {}).filter(([id, v]) => v && v.p > 0 && !id.startsWith("guru-")).sort((a, c) => c[1].p - a[1].p).map(([id]) => id);
    return json({ ok: true, jj, jenjang: JJ[jj], kelas, nama: s.nama, atur: { tgl: atur.tgl[jj], pesan: atur.pesan, bahan: atur.bahan.filter((v) => !v.jj || v.jj === jj) }, kartu, ol, materi, level: LEVEL_OL,
      mapelNama: Object.fromEntries(Object.entries(MAPEL).map(([k, [n]]) => [k, n])),
      rekap: { p: rk.p || 0, m: rk.m || 0, b: rk.b || 0, n: rk.n || 0, s: rk.th === hari || rk.th === tglKemarin(hari) ? rk.s || 0 : 0, sm: rk.sm || 0, harian: rk.th === hari, tp: rk.tp || {}, ol: rk.ol || {}, naikHari: rk.naik && rk.naik.hari === hari ? rk.naik.lv : 0, riw: (rk.riw || []).slice(0, 15), peringkat: urut.indexOf(ses.id) + 1, dari: urut.length },
      paket: paket.sort((a, c) => (a.st === "buka" ? 0 : 1) - (c.st === "buka" ? 0 : 1) || String(c.buka).localeCompare(String(a.buka))) });
  }
  if (b === "akdSoal") { // latihan Mode Belajar: soal + kunci + pembahasan
    const k = KARTU[u.searchParams.get("k")] ? u.searchParams.get("k") : "";
    if (!k || !atur.buka[k][jj]) return json({ ok: false, galat: "Latihan ini sedang ditutup ustadz" }, 403);
    const mode = MODE[u.searchParams.get("m")] ? u.searchParams.get("m") : "belajar";
    const m = String(u.searchParams.get("s") || ""), t = String(u.searchParams.get("t") || ""), lv = Math.round(+u.searchParams.get("lv") || 0);
    const ids = String(u.searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 40);
    const kode = mode === "olim" && k === "mtk" ? polaBoleh(x, atur, jj, lv) : "";
    if (kode) { // olimpiade dari pola: 10 soal baru yang belum pernah tampil; yang dibaca hanya catatan santri ini
      const topik = materiOlim(jj)[lv].topik, pt = t ? topik.indexOf(t) + 1 : 0; if (t && !pt) return json({ ok: false, galat: "Materi tidak dikenal" }, 404);
      const d = await paketOlim(x.rahasia, kode, pt, (await catatanDiri(x)).lh, "latih|" + crypto.randomUUID());
      return json({ ok: true, mode, soal: d.soal.map(denganKunci) });
    }
    const idPola = mode === "ulang" && k === "mtk" ? ids.filter((i) => idOlim(i) && polaBoleh(x, atur, jj, idOlim(i).lv) === idOlim(i).kode) : [];
    const ulangPola = await soalDariId(x.rahasia, kocok(Math.random, idPola).slice(0, MODE.ulang));
    if (ulangPola.length && ids.every(idOlim)) return json({ ok: true, mode, soal: ulangPola.map(denganKunci) });
    let calon = soalKartu(await bankCf(x, jj), k, jj, kelas, "latihan");
    if (mode === "olim") calon = calon.filter((v) => v.gaya === "olim" && v.olv === lv && (!t || v.topik === t));
    else {
      calon = calon.filter((v) => v.gaya !== "olim");
      if (m) calon = calon.filter((v) => mapelKunci(v) === m);
      if (t) calon = calon.filter((v) => v.topik === t);
      if (mode === "ulang") calon = calon.filter((v) => ids.includes(v.id));
    }
    const rnd = mode === "campur" ? benih(hari + "|" + jj + "|akd|" + k) : Math.random;
    const pilih = [...ulangPola, ...kocok(rnd, urutId(calon)).map((v) => ({ ...v, ...acakSoal(rnd, v) }))].slice(0, MODE[mode]);
    if (pilih.length < 1) return json({ ok: false, galat: mode === "ulang" ? "Belum ada soal yang perlu diulang" : "Soal untuk bagian ini sedang disiapkan ustadz" }, 404);
    return json({ ok: true, mode, soal: pilih.map(denganKunci) });
  }
  if (b === "akdNaik") { // ujian naik level Olimpiade Matematika: soal tanpa kunci, sekali sehari per level
    if (ses.guru) return json({ ok: false, galat: "Ujian naik level khusus santri" }, 403);
    if (!atur.buka.mtk[jj]) return json({ ok: false, galat: "Matematika sedang ditutup ustadz" }, 403);
    const lv = Math.round(+u.searchParams.get("lv") || 0); if (!LEVEL_OL[lv]) return json({ ok: false, galat: "Level tidak dikenal" }, 400);
    const rk = await catatanDiri(x), ol = rk.ol || {};
    if (lv > 1 && !ol[lv - 1]) return json({ ok: false, galat: "Lulus level sebelumnya dulu" }, 403);
    if (rk.naik && rk.naik.hari === hari && rk.naik.lv === lv && rk.naik.selesai) return json({ ok: false, galat: "Ujian level ini sudah dicoba hari ini. Coba lagi besok, sambil berlatih." }, 403);
    const kode = polaBoleh(x, atur, jj, lv), lanjut = rk.naik && rk.naik.hari === hari && rk.naik.lv === lv ? rk.naik : null;
    let soal, naik = { lv, hari, t: kini }, lh = null;
    if (kode) { // soal ujian juga tidak pernah sama dengan soal latihan yang sudah tampil
      if (lanjut && lanjut.ids) { soal = await soalDariId(x.rahasia, lanjut.ids); naik = lanjut; }
      else { const d = await paketOlim(x.rahasia, kode, 0, rk.lh, ses.uji ? benihUji(x, lv, hari) : "naik|" + crypto.randomUUID()); soal = d.soal; naik.ids = soal.map((v) => v.id); lh = { ...(rk.lh || {}), ...d.lihat }; }
    } else soal = soalNaik(await kv(PUSAT, kunciBank(jj)), jj, kelas, lv, benihUji(x, lv, hari));
    if (soal.length < 5) return json({ ok: false, galat: "Soal ujian level ini belum cukup (minimal 5). Ustadz sedang menyiapkan." }, 404);
    if (!ses.uji && naik !== lanjut) await x.kvGabung(ses.r, kunciDiri(ses.id), { naik, ...(lh ? { lh } : {}) });
    return json({ ok: true, lv, nama: LEVEL_OL[lv][0], lulus: LEVEL_OL[lv][2], menit: Math.max(10, soal.length * 2), soal: samar(soal).map(tanpaKunci) });
  }
  // akdPaket: mulai / lanjutkan tryout: soal TANPA kunci
  if (ses.guru) return json({ ok: false, galat: "Tryout khusus santri" }, 403);
  const pid = String(u.searchParams.get("p") || ""), p = (await kv(PUSAT, KUNCI_AKD_PAKET))[pid];
  if (!p || p.jj !== jj) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
  const st = status(p, kini); if (st !== "buka") return json({ ok: false, galat: st === "nanti" ? "Paket belum dibuka" : "Paket sudah ditutup" }, 403);
  const kunciS = ses.r + ":" + ses.id, h = (await kv(PUSAT, kunciAkdHasil(pid)))[kunciS];
  if (h && h.t) return json({ ok: false, galat: "Kamu sudah mengerjakan paket ini" }, 403);
  const mulai = h && h.mulai ? h.mulai : kini;
  if (mulai + (p.menit + 2) * 60e3 < kini) return json({ ok: false, galat: "Waktu pengerjaanmu sudah habis" }, 403);
  if (!h && !ses.uji) await x.kvGabung(PUSAT, kunciAkdHasil(pid), { [kunciS]: { mulai, nama: s.nama, kelas: s.kelas, r: ses.r } });
  const soal = soalPaketAkd(await kv(PUSAT, kunciBank(jj)), { ...p, pid }, kunciS, kelas);
  if (!soal.length) return json({ ok: false, galat: "Soal paket ini belum tersedia" }, 404);
  return json({ ok: true, judul: p.judul, jenis: p.jenis, kartu: p.kartu, menit: p.menit, mulai, sisa: Math.max(0, mulai + p.menit * 60e3 - kini), soal: soal.map(tanpaKunci) });
}

// catatan riwayat (15 terakhir) & rekap per kartu/topik
function catat(rk, { kartu, md, b, n, judul, nilai, tp }) {
  const k = { ...(rk.k || {}) }, kk = k[kartu] || {}; k[kartu] = { b: (kk.b || 0) + b, n: (kk.n || 0) + n, m: (kk.m || 0) + 1 };
  const tpb = { ...(rk.tp || {}) }; Object.entries(tp || {}).slice(0, 40).forEach(([key, v]) => { const o = tpb[key] || {}; tpb[key] = { b: (o.b || 0) + v.b, n: (o.n || 0) + v.n }; });
  const riw = [{ t: Date.now(), k: kartu, md, b, n, ...(judul ? { j: String(judul).slice(0, 60) } : {}), ...(nilai != null ? { v: nilai } : {}) }, ...(rk.riw || [])].slice(0, 15);
  return { ...rk, k, tp: tpb, riw, m: (rk.m || 0) + 1, b: (rk.b || 0) + b, n: (rk.n || 0) + n, t: Date.now() };
}
// rincian per topik dari jawaban { "<mapel>|<topik>": {b,n} } — dibatasi supaya tidak bisa diisi sembarangan
function bersihTp(kartu, tp) {
  const o = {}; Object.entries(tp && typeof tp === "object" ? tp : {}).slice(0, 20).forEach(([key, v]) => { const b = Math.round(+(v && v.b)), n = Math.round(+(v && v.n)); if (n >= 1 && n <= 100 && b >= 0 && b <= n) o[kartu + "|" + String(key).slice(0, 70)] = { b, n }; });
  return o;
}

export async function akdPost(q, x) {
  if (!["akdLatih", "akdKirim", "akdNaik"].includes(q.aksi)) return null;
  const { ses, kv, kvG, hariIni, json } = x;
  if (q.aksi === "akdLatih") { // hasil latihan Mode Belajar → poin & streak
    const kartu = KARTU[q.kartu] ? q.kartu : "", mode = MODE[q.mode] ? q.mode : "", n = Math.round(+q.n), bnr = Math.round(+q.b), d = Math.round(+q.d);
    if (!kartu || !mode || !(n >= 1 && n <= 40) || !(bnr >= 0 && bnr <= n) || !(d >= n * 2)) return json({ ok: false, galat: "Data latihan tidak sah" }, 400);
    const hari = hariIni(), rk = await catatanDiri(x);
    const harianBaru = mode === "campur" && rk.th !== hari;
    let p = bnr * 10 + (bnr === n && n >= 10 ? 20 : 0);
    if (!harianBaru) p = Math.min(mode === "ulang" ? bnr * 5 : 60, Math.round(p / 2));
    let s = rk.s || 0, th = rk.th || "";
    if (harianBaru) { s = th === tglKemarin(hari) ? s + 1 : 1; th = hari; }
    const baru = { ...catat(rk, { kartu, md: mode, b: bnr, n, tp: bersihTp(kartu, q.tp) }), p: (rk.p || 0) + p, s, th, sm: Math.max(rk.sm || 0, s) };
    if (mode === "olim" && Array.isArray(q.ids)) baru.lh = await tandaBaru(x.rahasia, q.ids.map(String).slice(0, 40), rk.lh);
    await simpanDiri(x, kvG, baru);
    return json({ ok: true, poin: p, total: baru.p, streak: s, harianBaru });
  }
  if (ses.guru) return json({ ok: false, galat: "Khusus santri" }, 403);
  const { s, jj, kelas } = await siapa(x);
  const jawab = q.jawab && typeof q.jawab === "object" ? q.jawab : {};
  const nilaiSoal = (soal) => { let b = 0; const tp = {}; const rinci = soal.map((v) => { const j = jawab[v.id], benar = cocok(v, j); if (benar) b++; const key = mapelKunci(v) + "|" + v.topik; tp[key] = tp[key] || { b: 0, n: 0 }; tp[key].n++; if (benar) tp[key].b++; return { id: v.id, j: j == null ? null : j, kunci: v.kunci, benar, bahas: v.bahas || "" }; }); return { b, tp, rinci }; };
  if (q.aksi === "akdNaik") { // nilai ujian naik level di server
    const lv = Math.round(+q.lv || 0), L = LEVEL_OL[lv]; if (!L) return json({ ok: false, galat: "Level tidak dikenal" }, 400);
    const rk = ses.uji ? { naik: { lv, hari: hariIni() } } : await catatanDiri(x); // akun uji coba tidak menyimpan, jadi ujiannya dibuat ulang hari ini
    if (!rk.naik || rk.naik.lv !== lv || rk.naik.selesai) return json({ ok: false, galat: "Ujian tidak ditemukan, mulai lagi dari menu" }, 409);
    const ids = rk.naik.ids, kode = ses.uji ? kodeOlim(jj, lv) : "";
    const soal = samar(ids ? await soalDariId(x.rahasia, ids) : kode ? (await paketOlim(x.rahasia, kode, 0, {}, benihUji(x, lv, rk.naik.hari))).soal : soalNaik(await kv(PUSAT, kunciBank(jj)), jj, kelas, lv, benihUji(x, lv, rk.naik.hari)));
    const gugur = !!q.gugur, { b, tp, rinci } = nilaiSoal(soal), n = soal.length, nilai = gugur ? 0 : Math.round((b / Math.max(1, n)) * 100), lulus = nilai >= L[2];
    const ol = { ...(rk.ol || {}) }; if (lulus) ol[lv] = { n: Math.max(nilai, (ol[lv] || {}).n || 0), t: Date.now() };
    const p = lulus && !(rk.ol || {})[lv] ? 100 * lv : 0;
    const baru = { ...catat(rk, { kartu: "mtk", md: "naik", b: gugur ? 0 : b, n, judul: "Ujian Naik Level " + lv, nilai, tp: gugur ? {} : bersihTp("mtk", tp) }), ol, p: (rk.p || 0) + p, naik: { ...rk.naik, selesai: 1 } };
    await simpanDiri(x, kvG, baru);
    return json({ ok: true, nilai, b, n, lulus, batas: L[2], poin: p, rinci, gugur });
  }
  // akdKirim: nilai tryout di server
  const pid = String(q.p || ""), p = (await kv(PUSAT, KUNCI_AKD_PAKET))[pid];
  if (!p) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
  if (p.jj !== jj) return json({ ok: false, galat: "Paket bukan untuk jenjangmu" }, 403);
  const kunciS = ses.r + ":" + ses.id, semua = await kv(PUSAT, kunciAkdHasil(pid)), h = semua[kunciS] || {};
  if (h.t) return json({ ok: false, galat: "Jawabanmu sudah tersimpan sebelumnya" }, 409);
  const bank = await kv(PUSAT, kunciBank(jj)), soal = soalPaketAkd(bank, { ...p, pid }, kunciS, kelas);
  const gugur = !!q.gugur, { b, tp, rinci } = nilaiSoal(soal), n = soal.length, nilai = gugur ? 0 : Math.round((b / Math.max(1, n)) * 100);
  const permapel = {}; soal.forEach((v, i) => { const m = mapelKunci(v); permapel[m] = permapel[m] || { b: 0, n: 0 }; permapel[m].n++; if (rinci[i].benar) permapel[m].b++; });
  const mulai = h.mulai || Date.now(), d = Math.max(1, Math.round((Date.now() - mulai) / 1000));
  const hasil = { mulai, nilai, b, n, d, k: Math.max(0, Math.min(9, Math.round(+q.k || 0))), g: gugur ? 1 : 0, pm: permapel, nama: s.nama, kelas: s.kelas, r: ses.r, t: Date.now(), lewat: d > (p.menit + 2) * 60 ? 1 : 0 };
  if (!ses.uji) {
    await kvG(PUSAT, kunciAkdHasil(pid), { [kunciS]: hasil });
    const rk = await catatanDiri(x);
    await simpanDiri(x, kvG, { ...catat(rk, { kartu: p.kartu, md: "tryout", b: gugur ? 0 : b, n, judul: p.judul, nilai, tp: gugur ? {} : bersihTp(p.kartu, tp) }), p: (rk.p || 0) + (gugur ? 0 : b * 5) });
  }
  return json({ ok: true, nilai, b, n, d, gugur, permapel, ...(p.kunciTampil ? { rinci } : {}) });
}
