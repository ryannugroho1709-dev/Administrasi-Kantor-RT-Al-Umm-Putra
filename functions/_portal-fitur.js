// ============================================================
//  PORTAL SANTRI — fitur tambahan (dipanggil dari functions/api/portal.js)
//  • Hafalan Saya  : salinan data HAFALAN saja dari aplikasi tahfizh Putra (Supabase dzktudeigvrrblxambjt),
//                    perlu secret Cloudflare TAHFIZH_KUNCI (dipasang admin sendiri). Disimpan di cache 6 jam.
//  • Nilai         : hanya yang DITERBITKAN admin (kv "portal:nilai" = salinan nilai rapor resmi, dihitung aplikasi guru)
//  • Materi        : materi pelajaran dari jurnal guru (jurnal_kelas) kelas santri, 21 hari terakhir
//  • Duel          : tantang teman (soal sama, benih acak), kv "portal:duel"
//  • Olimpiade     : bank soal dari admin kv "olimpiade:soal", dinilai di server, rekap kv "olimpiade:rekap"
// ============================================================
import { sb } from "./_wali.js";
import { cariPasangan } from "./_kesantrian.js";

const TAHFIZH_URL = "https://dzktudeigvrrblxambjt.supabase.co";
const normNama = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
const jenjangDariKelas = (k) => { const n = parseInt(String(k).replace(/\D/g, "")) || 0; return n >= 10 ? "C" : n >= 7 ? "B" : "A"; };

async function tahfizh(env, path) {
  const kunci = env.TAHFIZH_KUNCI; if (!kunci) return null;
  const r = await fetch(TAHFIZH_URL + "/rest/v1/" + path, { headers: { apikey: kunci, Authorization: "Bearer " + kunci } });
  if (!r.ok) throw new Error("Aplikasi tahfizh tidak bisa dibaca (" + r.status + ")");
  return r.json();
}

export async function fiturGet(b, x) {
  const { ses, u, env, kv, daftarSantri, hariIni, json } = x;
  const saya = async () => (await daftarSantri(ses.r)).find((s) => s.id === ses.id);

  if (b === "hafalan") {
    if (ses.r !== "Pa") { // jenjang tanpa aplikasi tahfizh: hafalan diisi admin (Portal Santri → Hafalan Santri), kv "portal:hafalan"
      const h = (await kv(ses.r, "portal:hafalan"))[ses.id];
      if (!h) return json({ ok: true, siap: true, ada: false, ket: "Data hafalanmu belum diisi. Tanyakan ke ustadzah pembimbing." });
      return json({ ok: true, siap: true, ada: true, manual: true, data: { totalJuz: (+h.juz || 0) + (+h.hal || 0) / 20, juz: +h.juz || 0, hal: +h.hal || 0, prog: h.prog || "", targetJuz: 0, tglData: h.t || 0 }, bulanan: [], setoran: [] });
    }
    if (!env.TAHFIZH_KUNCI) return json({ ok: true, siap: false, ket: "Sedang disambungkan ke aplikasi tahfizh. Insya Allah segera tampil." });
    const s = await saya(); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    const c = caches.default, ck = new Request(`https://cache.portal/hafalan-v1/${ses.id}`);
    const lama = await c.match(ck); if (lama) return lama;
    // pasangan dari menu Portal Wali → Sambungan Asrama (atau cocok nama + tanggal lahir); cadangan: nama sama persis & hanya satu
    let t = await cariPasangan(env, s, await x.kv(ses.r, "kesantrian:peta")).catch(() => null);
    if (!t) { const sama = ((await tahfizh(env, "santri?select=*")) || []).filter((r) => normNama(r.nama) === normNama(s.nama)); t = sama.length === 1 ? sama[0] : null; }
    let isi;
    if (!t) isi = { ok: true, siap: true, ada: false, ket: "Namamu belum ditemukan di aplikasi tahfizh. Lapor ke ustadz pembimbing." };
    else {
      const nm = encodeURIComponent(t.nama);
      const [bulanan, setoran] = await Promise.all([
        tahfizh(env, `hafalan_santri?select=bulan_tahun,jumlah_halaman&nama_santri=eq.${nm}&order=bulan_tahun.desc&limit=6`).catch(() => []),
        tahfizh(env, `setoran?select=tanggal,jenis_setoran,halaman,surah_dari,ayat_dari,surah_sampai,ayat_sampai,juz&nama_santri=eq.${nm}&order=tanggal.desc&limit=12`).catch(() => [])]);
      isi = { ok: true, siap: true, ada: true, data: { totalJuz: t.total_juz, targetJuz: t.target_juz, halaqah: t.nama_halaqah, terakhir: t.hafalan_terakhir, surahNo: t.surah_terakhir_no, ayat: t.ayat_terakhir, tglSetor: t.tgl_setoran, halBulanIni: t.hal_bulan_ini }, bulanan: bulanan || [], setoran: setoran || [], diambil: Date.now() };
    }
    const res = json(isi); res.headers.set("Cache-Control", "max-age=21600"); x.ctx.waitUntil(c.put(ck, res.clone())); return res;
  }

  if (b === "nilai") {
    const n = await kv(ses.r, "portal:nilai");
    if (!n.sem || !n.s) return json({ ok: true, terbit: false });
    return json({ ok: true, terbit: true, sem: n.sem, t: n.t, nilai: n.s[ses.id] || [] });
  }

  if (b === "materi") {
    const s = await saya(); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    const dari = new Date(Date.now() + 8 * 3600e3 - 21 * 864e5).toISOString().slice(0, 10);
    const rows = (await sb(`jurnal_kelas?select=tanggal,materi_pokok,mapel(nama_mapel)&kelas_id=eq.${s.kelas_id}&tanggal=gte.${dari}&order=tanggal.desc&limit=40`, {}, ses.r).catch(() => [])) || [];
    return json({ ok: true, kelas: s.kelas, materi: rows.filter((r) => r.materi_pokok).map((r) => ({ tgl: r.tanggal, mapel: (r.mapel || {}).nama_mapel || "", materi: r.materi_pokok })) });
  }

  if (b === "duel" && ses.uji) { // akun uji coba: lawan bot, tidak ada yang tersimpan
    return json({ ok: true, duel: [], teman: [{ id: "bot-uji", nama: "Bot Penantang (Uji Coba)", kelas: "Lawan otomatis", av: null, sekelas: true }] });
  }
  if (b === "duel") {
    const [d, santri, akun] = await Promise.all([kv(ses.r, "portal:duel"), daftarSantri(ses.r), kv(ses.r, "portal:akun")]);
    const nm = Object.fromEntries(santri.map((s) => [s.id, s])), batas = Date.now() - 14 * 864e5;
    const milik = Object.entries(d).filter(([, v]) => v && v.t > batas && (v.a === ses.id || v.b === ses.id)).map(([id, v]) => ({ id, juz: v.juz, t: v.t, saya: v.a === ses.id ? "a" : "b",
      a: { id: v.a, nama: (nm[v.a] || {}).nama || "?", av: (akun[v.a] || {}).av || null, h: v.ha || null }, b: { id: v.b, nama: (nm[v.b] || {}).nama || "?", av: (akun[v.b] || {}).av || null, h: v.hb || null } })).sort((p, q) => q.t - p.t);
    const s = nm[ses.id] || {};
    const teman = santri.filter((t) => t.id !== ses.id && akun[t.id] && akun[t.id].h).map((t) => ({ id: t.id, nama: t.nama, kelas: t.kelas, av: akun[t.id].av || null, sekelas: t.kelas === s.kelas }));
    return json({ ok: true, duel: milik, teman });
  }

  if (b === "olimpiade") {
    const s = await saya(); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    const kat = u.searchParams.get("kat") === "diniyyah" ? "diniyyah" : "umum", jj = jenjangDariKelas(s.kelas);
    const [bank, rekap, santri] = await Promise.all([kv(ses.r, "olimpiade:soal"), kv(ses.r, "olimpiade:rekap"), daftarSantri(ses.r)]);
    const cocok = Object.entries(bank).filter(([, v]) => v && v.kat === kat && (!v.jj || v.jj === jj || v.jj === "semua"));
    const hariOl = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), sy = (rekap[ses.id] || {})[kat] || {}, mainHariIni = sy.hari === hariOl ? sy.hn || 0 : 0;
    if (u.searchParams.get("main") && mainHariIni >= OL_BATAS) return json({ ok: false, galat: `Olimpiade ${kat === "diniyyah" ? "Diniyyah" : "Mapel Umum"} sudah ${OL_BATAS} kali hari ini. Lanjut besok ya, insyaAllah.` }, 429);
    const ambil = u.searchParams.get("main") ? cocok.sort(() => Math.random() - 0.5).slice(0, 10).map(([id, v]) => ({ id, mapel: v.mapel || "", tanya: v.tanya, opsi: v.opsi })) : [];
    const nm = Object.fromEntries(santri.map((x) => [x.id, x]));
    const peringkat = Object.entries(rekap).map(([id, v]) => ({ id, nama: (nm[id] || {}).nama, kelas: (nm[id] || {}).kelas, p: +((v[kat] || {}).p) || 0 })).filter((v) => v.nama && v.p > 0).sort((p, q) => q.p - p.p).slice(0, 10);
    return json({ ok: true, kat, jenjang: jj, batas: OL_BATAS, sisaHariIni: Math.max(0, OL_BATAS - mainHariIni), jumlahSoal: cocok.length, soal: ambil, saya: (rekap[ses.id] || {})[kat] || null, peringkat });
  }
  return null;
}

const OL_BATAS = 3; // olimpiade: maksimal 3 kali per kategori per hari (kunci jawaban tampil di akhir, jadi tidak boleh diulang tanpa batas)
export async function fiturPost(q, x) {
  const { ses, kv, kvGabung, daftarSantri, json } = x;
  if (ses.uji && q.aksi === "duelBuat") { const juz = Math.round(+q.juz); if (!(juz >= 1 && juz <= 30)) return json({ ok: false, galat: "Juz tidak sah" }, 400); return json({ ok: true, id: "uji-" + juz, juz }); }
  if (ses.uji && q.aksi === "duelMain") { // bot uji coba: 50–90% benar, 3–7 detik per soal
    const n = Math.max(5, Math.min(20, Math.round(+q.n) || 10)), b = Math.max(0, Math.min(n, Math.round(+q.b) || 0)), gugur = !!q.gugur;
    const lawan = { b: Math.round(n * (0.5 + Math.random() * 0.4)), n, d: Math.round(n * (3 + Math.random() * 4)), g: 0, t: Date.now() };
    return json({ ok: true, uji: true, hasil: { b: gugur ? 0 : b, n, d: Math.round(+q.d) || n * 2, g: gugur ? 1 : 0, t: Date.now() }, lawan });
  }
  if (q.aksi === "duelBuat") {
    const juz = Math.round(+q.juz), santri = await daftarSantri(ses.r), lawan = santri.find((s) => s.id === q.lawan);
    if (!(juz >= 1 && juz <= 30) || !lawan || lawan.id === ses.id) return json({ ok: false, galat: "Lawan atau juz tidak sah" }, 400);
    const d = await kv(ses.r, "portal:duel"), hari = Date.now() - 864e5;
    if (Object.values(d).filter((v) => v && v.a === ses.id && v.t > hari).length >= 5) return json({ ok: false, galat: "Maksimal 5 tantangan duel per hari" }, 429);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await kvGabung(ses.r, "portal:duel", { [id]: { a: ses.id, b: lawan.id, juz, t: Date.now() } });
    return json({ ok: true, id, juz });
  }
  if (q.aksi === "duelMain") {
    const d = await kv(ses.r, "portal:duel"), v = d[q.id];
    if (!v || (v.a !== ses.id && v.b !== ses.id)) return json({ ok: false, galat: "Duel tidak ditemukan" }, 404);
    const k = v.a === ses.id ? "ha" : "hb"; if (v[k]) return json({ ok: false, galat: "Kamu sudah memainkan duel ini" }, 400);
    const n = Math.round(+q.n), b = Math.round(+q.b), dt = Math.round(+q.d), gugur = !!q.gugur;
    if (!(n >= 5 && n <= 20) || !(b >= 0 && b <= n) || (!gugur && dt < n * 2)) return json({ ok: false, galat: "Data permainan tidak sah" }, 400);
    const hasil = { b: gugur ? 0 : b, n, d: dt, g: gugur ? 1 : 0, t: Date.now() };
    await kvGabung(ses.r, "portal:duel", { [q.id]: { ...v, [k]: hasil } });
    return json({ ok: true, hasil, lawan: v[k === "ha" ? "hb" : "ha"] || null });
  }
  if (q.aksi === "olimpiade") {
    const kat = q.kat === "diniyyah" ? "diniyyah" : "umum", jawab = q.jawab || {};
    const ids = Object.keys(jawab).slice(0, 10); if (ids.length < 3) return json({ ok: false, galat: "Jawaban terlalu sedikit" }, 400);
    const [bank, rekap] = await Promise.all([kv(ses.r, "olimpiade:soal"), kv(ses.r, "olimpiade:rekap")]);
    const hasil = ids.map((id) => { const s = bank[id]; return s ? { id, benar: +jawab[id] === +s.kunci, kunci: +s.kunci, bahas: s.bahas || "" } : null; }).filter(Boolean);
    const b = hasil.filter((h) => h.benar).length, gugur = !!q.gugur, p = gugur ? 0 : b * 10 + (b === hasil.length ? 20 : 0);
    const rk = rekap[ses.id] || {}, lama = rk[kat] || {}, hariOl = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), hn = lama.hari === hariOl ? lama.hn || 0 : 0;
    if (hn >= OL_BATAS) return json({ ok: false, galat: `Batas ${OL_BATAS} kali sehari sudah tercapai. Hasil ini tidak dihitung.` }, 429);
    await kvGabung(ses.r, "olimpiade:rekap", { [ses.id]: { ...rk, [kat]: { p: (lama.p || 0) + p, m: (lama.m || 0) + 1, b: (lama.b || 0) + b, n: (lama.n || 0) + hasil.length, t: Date.now(), hari: hariOl, hn: hn + 1 } } });
    return json({ ok: true, hasil, b, n: hasil.length, poin: p });
  }
  return null;
}

// ── Cek sambungan aplikasi tahfizh (khusus admin): berapa santri portal yang namanya cocok ──
export async function cekTahfizh(env, santri) {
  if (!env.TAHFIZH_KUNCI) return { ok: true, kunci: false };
  let semua;
  try { semua = (await tahfizh(env, "santri?select=nama")) || []; } catch (e) { return { ok: true, kunci: true, galat: String(e.message || e) }; }
  const ada = new Set(semua.map((r) => normNama(r.nama)));
  const belum = santri.filter((s) => !ada.has(normNama(s.nama))).map((s) => ({ nama: s.nama, kelas: s.kelas }));
  return { ok: true, kunci: true, jumlahTahfizh: semua.length, cocok: santri.length - belum.length, total: santri.length, belum };
}
