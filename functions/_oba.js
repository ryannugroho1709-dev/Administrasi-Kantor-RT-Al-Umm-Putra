// ============================================================
//  OBA (Olimpiade Bahasa Arab) di PORTAL SANTRI — dipanggil dari functions/api/portal.js
//  Soal diambil dari Bank Soal Satu Pintu (functions/_bank.js, kv "portal:bank:<A|B|C>" ruang pusat).
//  • Latihan (gaya murojaah): Tantangan Harian 10 soal (sama untuk semua santri satu jenjang hari itu), Kilat 60 detik,
//    Per Level (4 level, 20 soal), Per Topik, Ulang Soal Salah (kunci tampil di akhir). Poin & streak di kv "portal:oba:rekap" (ruang santri).
//  • Tryout & Ujian: paket dari guru (format juknis OBA-9: 50/75/100 soal · 45/60/75 menit), soal TANPA kunci,
//    dinilai di server, satu kali per santri, keluar aplikasi 5 kali = dihentikan (juknis: tanda block 5x = diskualifikasi).
// ============================================================
import { PUSAT, JJ, kunciBank, KUNCI_PAKET, kunciHasil, jenjangDariKelas, angkaKelas, saring, benih, kocok, acakOpsi, soalPaket, status, TAHAP, LULUS, kunciMasmu, nilaiTulisan, kunciHiwar, LEVEL_OBA, tingkatOba } from "./_bank.js";
import { KUNCI_PACK, kunciLihat, kunciKode, kunciSoal, bagianId, packAktif, sudahLihat, pilihGiliran, catatLihat, calonPaket, susunPaket, hariKe, kvHemat, satu } from "./_pack.js";

const KATEGORI = { A: "Kategori 9 · SD / PKBM Paket A", B: "Kategori 6 · SMP / PKBM Paket B berasrama", C: "Kategori 2 · SMA berasrama (Paket C setara SMA)" };
const RUJUKAN = {
  A: ["Al-'Arabiyyah baina Yadai Auladina", "Buku Bahasa Arab Erlangga", "Buku soal SOBA jenjang SD"],
  B: ["Silsilah Al-'Arabiyyah baina Yadaik jilid 1a & 1b", "Buku Bahasa Arab Erlangga", "Nahwu & Sharaf (berasrama)", "Buku soal SOBA jenjang SMP"],
  C: ["Silsilah Al-'Arabiyyah baina Yadaik jilid 2a & 2b (berasrama)", "Buku Bahasa Arab Erlangga", "Permendikdasmen 13/2025 & BSKAP 46/2025", "Buku soal SOBA jenjang SMA"],
};
const KELAS_OBA = { A: "kelas 3–5", B: "kelas 7–8", C: "kelas 10–11" };
const MODE = { harian: 10, kilat: 40, topik: 10, nyawa: 40, ulang: 10, level: 20 };
// rekaman unggahan guru diputar lewat /media/ (disimpan di Cloudflare): Supabase hanya mengunduhkannya sekali, bukan sekali per santri
const lewatCache = (u) => String(u || "").replace(/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/foto\/(?=(masmu|hiwar)\/)/, "/media/");
const tanpaKunci = (s) => ({ id: s.id, topik: s.topik, tanya: s.tanya, teks: s.teks || "", opsi: s.opsi, gambar: s.gambar || "" });
const denganKunci = (s) => ({ ...tanpaKunci(s), kunci: s.kunci, bahas: s.bahas || "", lv: s.lv || 3 });
const LV = ["1", "2", "3", "4"];
// level latihan santri saat ini: level pertama yang nilai terbaiknya belum 80 (di antara level yang sudah ada soalnya)
const levelSaya = (rk, idx, dasar) => { const ada = LV.filter((l) => (idx[dasar + l] || {}).n); return ada.find((l) => !(rk.lv && rk.lv[l] && rk.lv[l].p >= LULUS)) || ada[ada.length - 1] || ""; };

async function siapa(x) {
  const { ses, daftarSantri } = x;
  const s = (await daftarSantri(ses.r)).find((v) => v.id === ses.id) || { nama: "Santri", kelas: "" };
  const jj = jenjangDariKelas(ses.r, s.kelas);
  return { s, jj, kelas: angkaKelas(s.kelas) };
}

const jumlahLevel = (idx, bank, jj, kelas) => { const latih = saring(bank, { guna: "latihan", kelas }), dasar = jj + packAktif(idx, jj); return Object.fromEntries(LV.map((l) => [l, latih.filter((v) => String(tingkatOba(v)) === l).length + ((idx[dasar + l] || {}).n || 0)])); };
// jumlah soal latihan per jenjang & level (hanya angka): dipakai admin (menu Portal Santri → Coba OBA 3D) untuk tahu jenjang mana yang sudah siap
export async function obaSiap(x) {
  return x.simpananCf("oba-siap-v1", 300, async () => { const idx = await x.kv(PUSAT, KUNCI_PACK), jj = Object.keys(JJ); const bank = await Promise.all(jj.map((j) => x.kv(PUSAT, kunciBank(j)))); return { ok: true, siap: Object.fromEntries(jj.map((j, i) => [j, jumlahLevel(idx, bank[i], j)])) }; });
}

export async function obaGet(b, x) {
  if (!["oba", "obaSoal", "obaPaket", "obaKlasemen", "obaMasmu", "obaHiwar", "obaAjak"].includes(b)) return null;
  const { ses, u, hariIni, json } = x, kv = kvHemat(x, b === "oba" || b === "obaSoal" || b === "obaAjak");
  const { s, jj, kelas } = await siapa(x);
  const kini = Date.now(), hari = hariIni();
  if (b === "obaKlasemen") {
    const [rekap, santri] = await Promise.all([kv(ses.r, "portal:oba:rekap"), x.daftarSantri(ses.r)]);
    const nm = Object.fromEntries(santri.map((v) => [v.id, v])), guru = !!ses.guru;
    const d = Object.entries(rekap || {}).filter(([id, v]) => v && v.p > 0 && id.startsWith("guru-") === guru && (guru || nm[id])).map(([id, v]) => ({ id, nama: (nm[id] || {}).nama || (guru ? "Ustadz" : "Santri"), kelas: (nm[id] || {}).kelas || "", p: v.p, s: v.th === hari || v.th === tglKemarin(hari) ? v.s || 0 : 0, b: v.b || 0, n: v.n || 0 }))
      .sort((a, c) => c.p - a.p || a.nama.localeCompare(c.nama)).map((v, i) => ({ ...v, no: i + 1 }));
    return json({ ok: true, atas: d.slice(0, 30), saya: d.find((v) => v.id === ses.id) || null, total: d.length });
  }
  if (b === "obaAjak") { // ajakan mencoba Dunia 3D di Beranda: hanya bila soal jenjangnya sudah ada (src/oba-lentera.js)
    const [idx, saya] = await Promise.all([kv(PUSAT, KUNCI_PACK), satu(x, ses.r, "portal:oba:rekap", ses.id)]);
    const n = Object.values(jumlahLevel(idx, await kv(PUSAT, kunciBank(jj)), jj, kelas)).reduce((a, c) => a + c, 0);
    return json({ ok: true, ada: n >= 3, coba: !!(saya && saya.d3) });
  }
  const bank = b === "obaHiwar" || b === "obaMasmu" ? {} : await kv(PUSAT, kunciBank(jj));
  if (b === "oba") {
    const [idx, lihat, rekap, paketKv, masmuKv, hiwarKv] = await Promise.all([kv(PUSAT, KUNCI_PACK), kv(ses.r, kunciLihat(ses.id)), kv(ses.r, "portal:oba:rekap"), kv(PUSAT, KUNCI_PAKET), kv(PUSAT, kunciMasmu(jj)), kv(PUSAT, kunciHiwar(jj))]);
    const hwSaya = (rekap[ses.id] || {}).hw || {};
    const hiwar = Object.values(hiwarKv || {}).filter((h) => h && h.baris && _hwRuang(h, ses) && (!h.kelas || !h.kelas.length || h.kelas.includes(kelas))).sort(_hwUrut)
      .map((h) => ({ id: h.id, judul: h.judul, sumber: h.sumber, peran: h.peran, tema: h.tema || "", nBaris: h.baris.length, terbaik: Math.max(-1, ...["A", "B", "AB"].map((k) => (hwSaya[h.id + ":" + k] ? hwSaya[h.id + ":" + k].n : -1))) }));
    const msSaya = (rekap[ses.id] || {}).ms || {};
    const masmu = Object.values(masmuKv || {}).filter((m) => m && m.audio && (!m.kelas || !m.kelas.length || m.kelas.includes(kelas))).sort((a, c) => (c.t || 0) - (a.t || 0))
      .map((m) => ({ id: m.id, judul: m.judul, sumber: m.sumber, nSoal: (m.soal || []).length, terbaik: msSaya[m.id] ? msSaya[m.id].p : null }));
    const rk = rekap[ses.id] || {}, latih = saring(bank, { guna: "latihan", kelas });
    const urut = Object.entries(rekap || {}).filter(([id, v]) => v && v.p > 0 && id.startsWith("guru-") === !!ses.guru).sort((a, c) => c[1].p - a[1].p).map(([id]) => id);
    const paket = ses.guru ? [] : await Promise.all(Object.entries(paketKv || {}).filter(([, p]) => p && p.jj === jj && status(p, kini) !== "draf" && (!p.kelas || !p.kelas.length || p.kelas.includes(kelas)))
      .map(async ([pid, p]) => {
        const h = await satu(x, PUSAT, kunciHasil(pid), ses.r + ":" + ses.id);
        return { pid, judul: p.judul, jenis: p.jenis, tahap: p.tahap, n: p.n, menit: p.menit, tingkat: p.tingkat || [], buka: p.buka, tutup: p.tutup, st: status(p, kini), selesai: !!(h && h.t), mulai: h && !h.t ? h.mulai : 0, nilai: h && h.t ? h.nilai : null, b: h && h.t ? h.b : null, g: h && h.g ? 1 : 0, kunciTampil: !!p.kunciTampil };
      }));
    const topik = {}; latih.forEach((v) => { topik[v.topik] = (topik[v.topik] || 0) + 1; });
    const nLv = {}, sdh = {}; latih.forEach((v) => { const l = tingkatOba(v); nLv[l] = (nLv[l] || 0) + 1; if (sudahLihat(lihat, v.id)) sdh[l] = (sdh[l] || 0) + 1; });
    const dasar = jj + packAktif(idx, jj), lvKini = levelSaya(rk, idx, dasar), nPack = LV.reduce((a, l) => a + ((idx[dasar + l] || {}).n || 0), 0);
    Object.entries((idx[dasar + lvKini] || {}).tp || {}).forEach(([t, per]) => { topik[t] = (topik[t] || 0) + Object.values(per).reduce((a, c) => a + c, 0); });
    const level = Object.entries(LEVEL_OBA).map(([l, nama]) => ({ l: +l, nama, kini: l === lvKini, sudah: (sdh[l] || 0) + Object.keys(lihat[dasar + l] || {}).length, n: (nLv[l] || 0) + ((idx[dasar + l] || {}).n || 0), terbaik: rk.lv && rk.lv[l] ? rk.lv[l].p : null }));
    return json({ ok: true, jj, jenjang: JJ[jj], kategori: KATEGORI[jj], kelasOba: KELAS_OBA[jj], rujukan: RUJUKAN[jj], tahap: TAHAP, lulus: LULUS, jumlahSoal: latih.length + nPack, pack: nPack ? packAktif(idx, jj) : 0, topik, level,
      rekap: { p: rk.p || 0, m: rk.m || 0, b: rk.b || 0, n: rk.n || 0, s: rk.th === hari || rk.th === tglKemarin(hari) ? rk.s || 0 : 0, sm: rk.sm || 0, sp: rk.sp || 0, harian: rk.th === hari, peringkat: urut.indexOf(ses.id) + 1, dari: urut.length },
      masmu, hiwar, paket: paket.sort((a, c) => (a.st === "buka" ? 0 : 1) - (c.st === "buka" ? 0 : 1) || String(c.buka).localeCompare(String(a.buka))) });
  }
  if (b === "obaHiwar") { // Hiwar: teks lengkap dibutuhkan HP untuk mencocokkan ucapan santri
    const h = (await kv(PUSAT, kunciHiwar(jj)))[String(u.searchParams.get("id") || "")];
    if (!h || (h.kelas && h.kelas.length && !h.kelas.includes(kelas)) || !_hwRuang(h, ses)) return json({ ok: false, galat: "Hiwar tidak ditemukan" }, 404);
    return json({ ok: true, id: h.id, judul: h.judul, sumber: h.sumber, peran: h.peran, baris: h.baris, audio: lewatCache(h.audio), untuk: h.untuk || "", tema: h.tema || "" });
  }
  if (b === "obaMasmu") { // Fahmul Masmu': rekaman + soal pemahaman. Naskah TIDAK dikirim (baru tampil setelah tulisan dikirim)
    const m = (await kv(PUSAT, kunciMasmu(jj)))[String(u.searchParams.get("id") || "")];
    if (!m || (m.kelas && m.kelas.length && !m.kelas.includes(kelas))) return json({ ok: false, galat: "Materi tidak ditemukan" }, 404);
    return json({ ok: true, id: m.id, judul: m.judul, sumber: m.sumber, audio: lewatCache(m.audio), putar: m.putar || 0, harakat: !!m.harakat, nKata: String(m.teks).split(/\s+/).filter(Boolean).length, soal: m.soal || [] });
  }
  if (b === "obaSoal") { // latihan: soal + kunci (dinilai langsung di HP seperti murojaah; poin diperiksa wajar di server)
    const mode = MODE[u.searchParams.get("m")] ? u.searchParams.get("m") : "harian";
    const t = String(u.searchParams.get("t") || ""), ids = String(u.searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 30);
    const [idx, lihat, rekap] = await Promise.all([kv(PUSAT, KUNCI_PACK), kv(ses.r, kunciLihat(ses.id)), mode === "kilat" || mode === "topik" ? kv(ses.r, "portal:oba:rekap") : {}]);
    const dasar = jj + packAktif(idx, jj), ada = LV.filter((l) => (idx[dasar + l] || {}).n), pilLv = Math.min(4, Math.max(1, +u.searchParams.get("l") || 1)), kini = hariKe(hari);
    // bagian pack yang dibaca: cukup satu level (harian: bergantian tiap hari; ulang: sesuai id soalnya)
    const kode = mode === "ulang" ? [...new Set(ids.map((id) => (bagianId(id) || {}).kode).filter((k) => k && k[0] === jj && k[2] !== "U"))].slice(0, 5)
      : (mode === "level" ? ada.filter((l) => +l === pilLv) : mode === "harian" ? (ada.length ? [ada[kini % ada.length]] : []) : [levelSaya(rekap[ses.id] || {}, idx, dasar)].filter(Boolean)).map((l) => dasar + l);
    const f = { guna: "latihan", kelas, topik: mode === "topik" && t ? [t] : null, tingkat: mode === "level" ? [pilLv] : null };
    const pecahan = (await Promise.all(kode.map((k) => kv(PUSAT, kunciKode(k))))).flatMap((v) => saring(v, f));
    let calon = mode === "harian" && pecahan.length >= 30 ? pecahan : [...saring(bank, f), ...pecahan];
    if (mode === "ulang") calon = calon.filter((v) => ids.includes(v.id));
    let pilih; const rnd = mode === "harian" ? benih(hari + "|" + jj + "|oba") : Math.random;
    if (mode === "harian") { // sama untuk semua santri & tidak berulang sampai satu bagian habis: urutan tetap, digeser 10 soal tiap giliran
      const urut = kocok(benih("harian|" + (kode[0] || jj)), calon.sort((a, c) => (a.id < c.id ? -1 : 1))), mulai = Math.floor(kini / Math.max(1, ada.length)) * MODE.harian;
      pilih = Array.from({ length: Math.min(MODE.harian, urut.length) }, (_, i) => urut[(mulai + i) % urut.length]);
    } else pilih = mode === "ulang" ? kocok(rnd, calon).slice(0, MODE.ulang) : pilihGiliran(calon, lihat, MODE[mode], hari, rnd);
    pilih = pilih.map((v) => ({ ...v, ...acakOpsi(rnd, v) }));
    if (pilih.length < (mode === "ulang" ? 1 : 3)) return json({ ok: false, galat: mode === "ulang" ? "Belum ada soal yang perlu diulang" : "Soal latihan untuk jenjangmu sedang disiapkan ustadz" }, 404);
    return json({ ok: true, mode, soal: pilih.map(denganKunci) });
  }
  if (b === "obaPaket") { // mulai / lanjutkan tryout & ujian: soal TANPA kunci
    if (ses.guru) return json({ ok: false, galat: "Tryout & ujian khusus santri" }, 403);
    const pid = String(u.searchParams.get("p") || ""), p = (await kv(PUSAT, KUNCI_PAKET))[pid];
    if (!p || p.jj !== jj) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
    const st = status(p, kini); if (st !== "buka") return json({ ok: false, galat: st === "nanti" ? "Paket belum dibuka" : "Paket sudah ditutup" }, 403);
    const kunciS = ses.r + ":" + ses.id, h = await satu(x, PUSAT, kunciHasil(pid), kunciS);
    if (h && h.t) return json({ ok: false, galat: "Kamu sudah mengerjakan paket ini" }, 403);
    const mulai = h && h.mulai ? h.mulai : kini;
    if (mulai + (p.menit + 2) * 60e3 < kini) return json({ ok: false, galat: "Waktu pengerjaanmu sudah habis" }, 403);
    const soal = h && !h.ids ? soalPaket(bank, { ...p, pid, kelasSantri: kelas }, kunciS) : susunPaket(await calonPaket(kv, p, jj, kelas), { ...p, pid }, kunciS, h && h.ids, await kv(ses.r, kunciLihat(ses.id)), hari);
    if (!h && soal.length && !ses.uji) await x.kvGabung(PUSAT, kunciHasil(pid), { [kunciS]: { mulai, nama: s.nama, kelas: s.kelas, r: ses.r, ids: soal.map((v) => v.id) } });
    if (!soal.length) return json({ ok: false, galat: "Soal paket ini belum tersedia" }, 404);
    return json({ ok: true, judul: p.judul, jenis: p.jenis, tahap: (TAHAP[p.tahap] || TAHAP.X).nama, nama: s.nama, kelas: s.kelas, jenjang: JJ[jj], menit: p.menit, mulai, sisa: Math.max(0, mulai + p.menit * 60e3 - kini), soal: soal.map(tanpaKunci) });
  }
  return null;
}
// catat soal yang sudah dikerjakan santri (dasar giliran soal); gagal mencatat tidak boleh menggagalkan hasil
async function catat(x, daftar, idx) {
  try { const k = kunciLihat(x.ses.id); await x.kvG(x.ses.r, k, catatLihat(await x.kv(x.ses.r, k), daftar, x.hariIni(), idx)); } catch (e) { /* giliran soal berikutnya memakai catatan lama */ }
}
function tglKemarin(hari) { return new Date(Date.parse(hari + "T00:00:00Z") - 864e5).toISOString().slice(0, 10); }

export async function obaPost(q, x) {
  if (!["obaLatih", "obaKirim", "obaMasmu", "obaHiwar"].includes(q.aksi)) return null;
  const { ses, kvG, hariIni, json } = x, kv = kvHemat(x);
  if (q.aksi === "obaLatih") { // hasil latihan → poin & streak
    const mode = MODE[q.mode] ? q.mode : "", n = Math.round(+q.n), bnr = Math.round(+q.b), d = Math.round(+q.d), gugur = !!q.gugur;
    if (!mode || !(n >= 1 && n <= 40) || !(bnr >= 0 && bnr <= n) || (!gugur && !(d >= n * 2))) return json({ ok: false, galat: "Data latihan tidak sah" }, 400);
    const hari = hariIni(), rekap = await kv(ses.r, "portal:oba:rekap"), rk = rekap[ses.id] || {}, idx = await kv(PUSAT, KUNCI_PACK);
    const harianBaru = mode === "harian" && rk.th !== hari && !gugur;
    const cepat = Math.max(0, Math.min(5, Math.round((n * 20 - d) / n / 3)));
    let p = bnr * 10 + (bnr === n && n >= 10 ? 20 : 0) + bnr * cepat;
    if (mode === "harian" && !harianBaru) p = Math.min(50, Math.round(p / 2));
    if (mode !== "harian") p = Math.min(mode === "kilat" || mode === "nyawa" ? 150 : 60, Math.round(p / 2));
    if (mode === "ulang") p = Math.min(p, bnr * 5);
    let lv = rk.lv; const l = Math.round(+q.l);
    if (mode === "level" && LEVEL_OBA[l] && !gugur) { // nilai terbaik per level: dihitung dari satu set penuh (berhenti di tengah = sisanya kosong)
      const { jj, kelas } = await siapa(x), nP = (idx[jj + packAktif(idx, jj) + l] || {}).n || 0, ada = nP >= MODE.level ? nP : nP + saring(await kv(PUSAT, kunciBank(jj)), { guna: "latihan", kelas, tingkat: [l] }).length;
      const lama = (lv || {})[l] || {}; lv = { ...(lv || {}), [l]: { p: Math.max(lama.p || 0, Math.round((bnr / Math.max(n, Math.min(MODE.level, ada))) * 100)), m: (lama.m || 0) + 1 } };
    }
    if (gugur) p = 0;
    let s = rk.s || 0, th = rk.th || "";
    if (harianBaru) { s = th === tglKemarin(hari) ? s + 1 : 1; th = hari; }
    const tp = { ...(rk.tp || {}) }; if (q.topik) { const k = String(q.topik).slice(0, 50); tp[k] = { b: ((tp[k] || {}).b || 0) + bnr, n: ((tp[k] || {}).n || 0) + n }; }
    const baru = { ...rk, p: (rk.p || 0) + p, m: (rk.m || 0) + 1, b: (rk.b || 0) + bnr, n: (rk.n || 0) + n, s, th, sm: Math.max(rk.sm || 0, s), sp: (rk.sp || 0) + (!gugur && bnr === n && n >= 10 ? 1 : 0), tp, ...(lv ? { lv } : {}), ...(q.g3 ? { d3: rk.d3 || Date.now(), d3n: (rk.d3n || 0) + 1 } : {}), ...(ses.guru ? { nm: String((ses.santri || {}).nama || "").slice(0, 80) } : {}), t: Date.now() }; // d3 = pertama kali mencoba Dunia 3D
    const jw = (Array.isArray(q.jw) ? q.jw : []).slice(0, 40).filter((v) => Array.isArray(v) && /^[A-Za-z0-9_-]{4,40}$/.test(String(v[0])));
    await Promise.all([kvG(ses.r, "portal:oba:rekap", { [ses.id]: baru }), jw.length ? catat(x, jw, idx) : null]);
    return json({ ok: true, poin: p, total: baru.p, streak: s, harianBaru });
  }
  if (q.aksi === "obaHiwar") { // hasil hiwar (dinilai di HP dari pengenalan suara) → poin & nilai terbaik
    const { jj } = await siapa(x), h = (await kv(PUSAT, kunciHiwar(jj)))[String(q.id || "")];
    if (!h) return json({ ok: false, galat: "Hiwar tidak ditemukan" }, 404);
    const nilai = Math.max(0, Math.min(100, Math.round(+q.nilai) || 0)), nB = h.baris.filter((b) => q.peran === "AB" || b.p === q.peran).length, d = Math.round(+q.d) || 0;
    if (!["A", "B", "AB"].includes(q.peran) || d < nB * 2) return json({ ok: false, galat: "Data hiwar tidak sah" }, 400);
    const rekap = await kv(ses.r, "portal:oba:rekap"), rk = rekap[ses.id] || {}, hw = { ...(rk.hw || {}) }, kunciP = h.id + ":" + q.peran, lama = hw[kunciP] || {};
    const p = lama.t ? Math.max(0, Math.round((nilai - (lama.n || 0)) * 0.2)) : Math.round(nilai * 0.2);
    hw[kunciP] = { n: Math.max(lama.n || 0, nilai), t: Date.now(), h: hariIni() };
    await kvG(ses.r, "portal:oba:rekap", { [ses.id]: { ...rk, p: (rk.p || 0) + p, m: (rk.m || 0) + 1, hw, t: Date.now() } });
    return json({ ok: true, poin: p, total: (rk.p || 0) + p, terbaik: hw[kunciP].n });
  }
  if (q.aksi === "obaMasmu") { // nilai tulisan Fahmul Masmu' di server, lalu kirim naskah + rincian per kata
    const { jj } = await siapa(x), m = (await kv(PUSAT, kunciMasmu(jj)))[String(q.id || "")];
    if (!m) return json({ ok: false, galat: "Materi tidak ditemukan" }, 404);
    const gugur = !!q.gugur, h = nilaiTulisan(m.teks, String(q.tulis || "").slice(0, 6000), !!m.harakat);
    const nS = (m.soal || []).length, b = Math.max(0, Math.min(nS, Math.round(+q.b) || 0));
    const hari = hariIni(), rekap = await kv(ses.r, "portal:oba:rekap"), rk = rekap[ses.id] || {}, ms = { ...(rk.ms || {}) }, lama = ms[m.id] || {};
    // poin: tulisan (maks 30) + soal pemahaman (5/soal benar); materi yang sudah pernah dikerjakan: hanya kenaikan nilai yang menambah poin
    let p = gugur ? 0 : Math.round(h.persen * 0.3) + b * 5;
    if (lama.t) p = Math.max(0, Math.round(((h.persen - (lama.p || 0)) * 0.3)));
    ms[m.id] = { p: Math.max(lama.p || 0, gugur ? 0 : h.persen), s: Math.max(lama.s || 0, b), n: nS, t: Date.now(), h: hari };
    await kvG(ses.r, "portal:oba:rekap", { [ses.id]: { ...rk, p: (rk.p || 0) + p, m: (rk.m || 0) + 1, ms, t: Date.now() } });
    return json({ ok: true, ...h, teks: m.teks, poin: p, total: (rk.p || 0) + p, b, nSoal: nS, terbaik: ms[m.id].p });
  }
  // obaKirim: nilai tryout/ujian di server
  if (ses.guru) return json({ ok: false, galat: "Tryout & ujian khusus santri" }, 403);
  const pid = String(q.p || ""), p = (await kv(PUSAT, KUNCI_PAKET))[pid];
  if (!p) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
  const { s, jj, kelas } = await siapa(x);
  if (p.jj !== jj) return json({ ok: false, galat: "Paket bukan untuk jenjangmu" }, 403);
  const kunciS = ses.r + ":" + ses.id, h = (await satu(x, PUSAT, kunciHasil(pid), kunciS)) || {};
  if (h.t) return json({ ok: false, galat: "Jawabanmu sudah tersimpan sebelumnya" }, 409);
  const lama = h.mulai && !h.ids; // santri yang mulai sebelum ada giliran soal
  const soal = lama ? soalPaket(await kv(PUSAT, kunciBank(jj)), { ...p, pid, kelasSantri: kelas }, kunciS) : susunPaket(await calonPaket(kv, p, jj, kelas), { ...p, pid }, kunciS, h.ids, h.ids ? null : await kv(ses.r, kunciLihat(ses.id)), hariIni());
  const jawab = q.jawab && typeof q.jawab === "object" ? q.jawab : {};
  let b = 0; const rinci = soal.map((v) => { const j = Number.isInteger(jawab[v.id]) ? jawab[v.id] : -1, benar = j === v.kunci; if (benar) b++; return { id: v.id, j, kunci: v.kunci, benar, bahas: v.bahas || "" }; });
  const perTopik = {}; soal.forEach((v, i) => { const t = (perTopik[v.topik] = perTopik[v.topik] || { b: 0, n: 0 }); t.n++; if (rinci[i].benar) t.b++; });
  const gugur = !!q.gugur, n = soal.length, nilai = gugur ? 0 : Math.round((b / Math.max(1, n)) * 100);
  const mulai = h.mulai || Date.now(), d = Math.max(1, Math.round((Date.now() - mulai) / 1000));
  const hasil = { mulai, nilai, b, n, d, k: Math.max(0, Math.min(9, Math.round(+q.k || 0))), g: gugur ? 1 : 0, nama: s.nama, kelas: s.kelas, r: ses.r, t: Date.now(), lewat: d > (p.menit + 2) * 60 ? 1 : 0 };
  if (!ses.uji) await Promise.all([kvG(PUSAT, kunciHasil(pid), { [kunciS]: hasil }), catat(x, rinci.map((v) => [v.id, v.benar]), await kv(PUSAT, KUNCI_PACK))]);
  return json({ ok: true, nilai, b, n, d, gugur, kosong: rinci.filter((v) => v.j < 0).length, perTopik, lulus: nilai >= LULUS, ...(p.kunciTampil ? { rinci } : {}) });
}

// hiwar khusus putra/putri: ruang Paket A (campur) melihat semua
const _hwRuang = (h, ses) => !h.untuk || ses.r === "A" || h.untuk === ses.r;
// urutan hiwar: menurut buku (jilid → wahdah → hiwar ke-) bila diisi, sisanya yang terbaru di atas
const _hwUrut = (a, c) => (!!c.jilid - !!a.jilid) || (a.jilid || 0) - (c.jilid || 0) || (a.wahdah || 0) - (c.wahdah || 0) || (a.no || 0) - (c.no || 0) || (c.t || 0) - (a.t || 0);
