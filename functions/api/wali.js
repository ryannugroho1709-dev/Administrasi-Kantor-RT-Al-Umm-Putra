// ============================================================
//  PORTAL WALI SANTRI — /wali (wali.html) → /api/wali
//  Umum (tanpa masuk): pengumuman, kalender akademik, jadwal ujian.
//  Pribadi (tautan pribadi ?w=<siswaId>.<kode> atau verifikasi tanggal lahir): kehadiran per bulan, survei.
//  Pengumuman: kuliah_pengaturan ruang Pa kunci "wali:info" → p:<id> {judul, isi, t, penting, sembunyi}
// ============================================================
import { sb, json, kvAmbil, kodeWali, cekWali, cekAdmin, waAdminBawaan, semuaSantri } from "../_wali.js";

const JENIS_UJIAN = { uas: "Ujian Akhir Semester", uts: "Ujian Tengah Semester", tahfizh: "Ujian Tahfizh", lain: "Ujian" };
const hariIni = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
function tahunAjaran(t) { const y = +t.slice(0, 4), m = +t.slice(5, 7); const a = m >= 7 ? y : y - 1; return { dari: `${a}-07-01`, sampai: `${a + 1}-06-30`, label: `${a}/${a + 1}` }; }

async function dataUmum() {
  const t = hariIni(), ta = tahunAjaran(t);
  const [info, kaldik, jadwal, mapel, kelas, survei, wa] = await Promise.all([
    kvAmbil("wali:info"),
    sb(`kaldik_item?select=tanggal_mulai,tanggal_selesai,judul,jenis,keterangan,warna&tanggal_selesai=gte.${ta.dari}&tanggal_mulai=lte.${ta.sampai}&order=tanggal_mulai`).catch(() => []),
    kvAmbil("ujian:jadwal"),
    sb("mapel?select=id,nama_mapel").catch(() => []),
    sb("kelas?select=id,nama_kelas").catch(() => []),
    kvAmbil("survei:sma9-t1"),
    waAdminBawaan(),
  ]);
  const pengumuman = Object.entries(info).filter(([k, v]) => k.startsWith("p:") && v && !v.sembunyi).map(([k, v]) => ({ id: k.slice(2), judul: v.judul, isi: v.isi, t: v.t, penting: !!v.penting })).sort((a, b) => (b.penting - a.penting) || (b.t - a.t));
  const nm = Object.fromEntries((mapel || []).map((m) => [m.id, m.nama_mapel]));
  const batasLama = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
  const ujian = Object.values(jadwal || {}).filter((j) => j && Array.isArray(j.hari) && j.hari.length && (j.selesai || j.hari[j.hari.length - 1]) >= batasLama).map((j) => ({
    judul: j.judul || JENIS_UJIAN[j.jenis] || "Ujian", jenis: JENIS_UJIAN[j.jenis] || "Ujian", mulai: j.hari[0], selesai: j.hari[j.hari.length - 1], kelas: j.kelas || [],
    hari: j.hari.map((tgl) => ({ tgl, sesi: (j.sesi || []).map((s) => {
      const khusus = { 5: "jumat", 6: "sabtu" }[new Date(tgl + "T00:00:00").getDay()], o = khusus && j.jamHari && j.jamHari[khusus] && j.jamHari[khusus][s.id];
      const isi = {};
      (j.kelas || []).forEach((k) => { const x = (j.slot || {})[`${tgl}|${s.id}|${k}`]; if (x && (x.m || x.teks)) isi[k] = x.teks || x.sub || nm[String(x.m).split("::")[0]] || ""; });
      return { jam: `${(o && o.mulai) || s.mulai}–${(o && o.selesai) || s.selesai}`, isi };
    }).filter((s) => Object.keys(s.isi).length) })).filter((h) => h.sesi.length),
  })).sort((a, b) => a.mulai.localeCompare(b.mulai));
  const sa = survei.atur || {};
  return { tahunAjaran: ta.label, hariIni: t, pengumuman, kaldik: kaldik || [], ujian, kelas: (kelas || []).map((k) => ({ id: k.id, nama: k.nama_kelas })).sort((a, b) => (parseInt(a.nama.replace(/\D/g, "")) || 0) - (parseInt(b.nama.replace(/\D/g, "")) || 0)),
    waAdmin: String(sa.waAdmin || "").replace(/\D/g, "") || wa, survei: { kelas: sa.kelas || "Kelas 9", judul: sa.judul || "Survei Kelanjutan Santri Kelas 9 ke Jenjang SMA", tahap: sa.tahap || "Tahap I", buka: sa.buka !== false } };
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), bagian = u.searchParams.get("bagian") || "umum";
  try {
    if (u.searchParams.get("tautan")) { // daftar tautan pribadi semua santri — khusus admin
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      const santri = await semuaSantri(), info = await kvAmbil("wali:info");
      for (const s of santri) { s.kode = await kodeWali(env, s.id); s.terkirim = info["k:" + s.id] || null; delete s.lahir; }
      return json({ ok: true, kunciSendiri: !!env.WALI_KUNCI, santri });
    }
    if (bagian === "umum") return json({ ok: true, ...(await dataUmum()) });
    if (bagian === "santri") return json({ ok: true, santri: (await semuaSantri()).map((s) => ({ id: s.id, nama: s.nama, kelas_id: s.kelas_id })) });
    // ── bagian pribadi: wajib tautan pribadi yang sah ──
    const [id, kode] = String(u.searchParams.get("w") || "").split(".");
    if (!id || !(await cekWali(env, id, kode))) return json({ ok: false, galat: "Tautan tidak sah. Gunakan tautan pribadi dari sekolah." }, 403);
    const s = (await semuaSantri()).find((x) => x.id === id);
    if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    if (bagian === "saya") return json({ ok: true, santri: { id: s.id, nama: s.nama, kelas: s.kelas, kelas_id: s.kelas_id } });
    if (bagian === "hadir") {
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const akhir = new Date(+bln.slice(0, 4), +bln.slice(5, 7), 0).getDate();
      const rows = (await sb(`rekap_kehadiran_harian_siswa?select=tanggal,status_harian&siswa_id=eq.${id}&tanggal=gte.${bln}-01&tanggal=lte.${bln}-${String(akhir).padStart(2, "0")}&order=tanggal`)) || [];
      return json({ ok: true, bulan: bln, hari: rows.map((r) => ({ t: r.tanggal, s: r.status_harian })) });
    }
    if (bagian === "portal") { // sama dengan yang dilihat santri di Portal Santri: murojaah & mutaba'ah (tanpa laporan HP)
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const mundur = (n) => new Date(Date.now() + 8 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
      const tgl7 = [...Array(7)].map((_, i) => mundur(i));
      const [rekap, mtb, atur, akun, ...hari] = await Promise.all([kvAmbil("muroj:rekap"), kvAmbil("mutabaah:" + bln), kvAmbil("portal:atur"), kvAmbil("portal:akun"), ...tgl7.map((t) => kvAmbil("muroj:h:" + t))]);
      const rk = rekap[id] || {}, urut = Object.entries(rekap).sort((x, y) => (+y[1].p || 0) - (+x[1].p || 0)).map((x) => x[0]);
      const BAWAAN = ["Sholat Subuh", "Sholat Dzuhur", "Sholat Ashar", "Sholat Maghrib", "Sholat Isya", "Tilawah Al-Qur'an", "Murojaah Hafalan", "Dzikir Pagi", "Dzikir Petang", "Sholat Dhuha", "Qiyamul Lail", "Berbakti & Membantu"].map((n, b) => ({ b, n }));
      const amal = (Array.isArray(atur.amal) && atur.amal.length ? atur.amal : BAWAAN).filter((x) => !x.mati && x.b !== 12 && x.b !== 13).map((x) => ({ b: x.b, n: x.n }));
      const HP = 4096 | 8192, isi = {}; Object.entries(mtb[id] || {}).forEach(([d, m]) => { if (+m & ~HP) isi[d] = +m & ~HP; }); // bit HP dibuang
      const pekan = tgl7.map((t, i) => { let p = 0, n = 0; Object.entries(hari[i]).forEach(([k, v]) => { if (k.startsWith(id + "|")) { p += +v.p || 0; n++; } }); return { t, p, n }; }).reverse();
      const masih = rk.th === hariIni() || rk.th === mundur(1);
      return json({ ok: true, punyaAkun: !!(akun[id] && akun[id].h), bulan: bln, hariIni: hariIni(), amal, mtb: isi, pekan,
        muroj: { p: rk.p || 0, s: masih ? rk.s || 0 : 0, sm: rk.sm || 0, juz: (rk.lj || []).length, b: rk.b || 0, n: rk.n || 0, sp: rk.sp || 0, peringkat: rk.p ? urut.indexOf(id) + 1 : null, dari: urut.length, th: rk.th || null } });
    }
    if (bagian === "nilai") { // nilai rapor yang sudah DITERBITKAN admin (menu Portal Santri → Nilai), sama dengan yang dilihat santri
      const n = await kvAmbil("portal:nilai");
      const d = n && n.sem && n.s ? n.s[id] : null;
      return json({ ok: true, sem: n && n.sem ? n.sem : null, t: (n && n.t) || null, mapel: Array.isArray(d) ? d : null });
    }
    return json({ ok: false, galat: "Bagian tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}

export async function onRequestPost({ request, env }) {
  const q = await request.json().catch(() => ({}));
  try {
    if (q.aksi === "verifikasi") { // wali tanpa tautan pribadi: cocokkan tanggal lahir ananda
      const s = (await semuaSantri()).find((x) => x.id === q.siswa);
      if (!s) return json({ ok: false, galat: "Nama santri tidak ditemukan" }, 400);
      if (!s.lahir) return json({ ok: false, galat: "Tanggal lahir ananda belum tercatat di sekolah. Silakan minta tautan pribadi ke admin." }, 400);
      if (String(q.tgl || "") !== String(s.lahir).slice(0, 10)) return json({ ok: false, galat: "Tanggal lahir tidak cocok dengan data sekolah." }, 403);
      return json({ ok: true, w: s.id + "." + (await kodeWali(env, s.id)) });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
