// ============================================================
//  PORTAL WALI SANTRI — /wali (wali.html) → /api/wali
//  Umum (tanpa masuk): pengumuman, kalender akademik, jadwal ujian.
//  Pribadi (tautan pribadi ?w=<siswaId>.<kode> atau verifikasi tanggal lahir): kehadiran per bulan, survei.
//  Pengumuman: kuliah_pengaturan ruang Pa kunci "wali:info" → p:<id> {judul, isi, t, penting, sembunyi}
// ============================================================
import { sb, json, kvAmbil, kvGabung, kodeWali, cekWali, cekAdmin, waAdminBawaan, semuaSantri, kodeWaliV, cekTautanV, hashPinWali, buatTokenWali, bacaTokenWali } from "../_wali.js";
import { usulanPeta, cariPasangan, dataWaliKs } from "../_kesantrian.js";
import { dataBayar, kirimBayar, cekKuitansi } from "../_bayar.js";
// kv "wali:akun" { <siswaId>: { h: hashPIN, v: versi sesi, tv: versi tautan, gagal, kunci, t } }  ·  kv "wali:atur" { rasr: "2026-1" (rapor asrama terbit) }
// Pemeriksaan "w": token sesi (t.xxx, setelah PIN) → akses penuh; tautan pribadi saja → hanya boleh buat/isi PIN.
async function periksaW(env, w) {
  const akunSemua = await kvAmbil("wali:akun");
  if (String(w).startsWith("t.")) {
    const o = await bacaTokenWali(env, w); if (!o) return { galat: "Sesi habis. Silakan masuk lagi dengan PIN.", keluar: true };
    const a = akunSemua[o.s] || {}; if (!a.h || (a.v || 0) !== (o.v || 0)) return { galat: "Sesi sudah tidak berlaku. Silakan masuk lagi.", keluar: true };
    return { id: o.s, sesi: true, akun: a };
  }
  const [id, kode] = String(w || "").split(".");
  const a = (id && akunSemua[id]) || {};
  if (!id || !(await cekTautanV(env, id, kode, a.tv || 0))) return { galat: "Tautan tidak sah atau sudah dicabut. Minta tautan baru ke admin sekolah.", keluar: true };
  return { id, sesi: false, akun: a };
}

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
      const akun = await kvAmbil("wali:akun");
      for (const s of santri) { const a = akun[s.id] || {}; s.kode = await kodeWaliV(env, s.id, a.tv || 0); s.terkirim = info["k:" + s.id] || null; s.pin = !!a.h; s.masuk = a.t || null; delete s.lahir; }
      return json({ ok: true, kunciSendiri: !!env.WALI_KUNCI, santri });
    }
    if (u.searchParams.get("peta")) { // usulan pasangan santri PKBM ↔ Kesantrian — khusus admin
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      const [santri, peta, atur] = await Promise.all([semuaSantri(), kvAmbil("kesantrian:peta"), kvAmbil("wali:atur")]);
      return json({ ok: true, ...(await usulanPeta(env, santri, peta)), atur });
    }
    if (bagian === "kuitansi") return json(await cekKuitansi(String(u.searchParams.get("id") || "").slice(0, 20))); // cek keaslian (QR)
    if (bagian === "umum") return json({ ok: true, ...(await dataUmum()) });
    if (bagian === "santri") return json({ ok: true, santri: (await semuaSantri()).map((s) => ({ id: s.id, nama: s.nama, kelas_id: s.kelas_id })) });
    // ── bagian pribadi: wajib tautan pribadi yang sah ──
    const p = await periksaW(env, u.searchParams.get("w") || "");
    if (p.galat) return json({ ok: false, galat: p.galat, keluar: p.keluar }, 401);
    const id = p.id, s = (await semuaSantri()).find((x) => x.id === id);
    if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    if (bagian === "saya") return json({ ok: true, sesi: p.sesi, punyaPin: !!p.akun.h, sv: p.sesi ? s.id + "." + (await kodeWali(env, s.id)) : null, santri: { id: s.id, nama: s.nama, kelas: s.kelas, kelas_id: s.kelas_id } }); // sv = kode untuk halaman Survei
    if (!p.sesi) return json({ ok: false, perluPin: true, punyaPin: !!p.akun.h, galat: "Masukkan PIN wali dulu" }, 401);
    if (bagian === "bayar") return json({ ok: true, ...(await dataBayar(s, hariIni())) });
    if (bagian === "kesantrian") { // data asrama & tahfizh dari aplikasi Kesantrian (Putra)
      if (!env.TAHFIZH_KUNCI) return json({ ok: true, siap: false });
      const [peta, atur] = await Promise.all([kvAmbil("kesantrian:peta"), kvAmbil("wali:atur")]);
      const k = await cariPasangan(env, s, peta);
      if (!k) return json({ ok: true, siap: true, ada: false });
      return json({ ok: true, siap: true, ada: true, ...(await dataWaliKs(env, k, atur.rasr || "")) });
    }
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

export async function onRequestPost({ request, env, waitUntil }) {
  const q = await request.json().catch(() => ({}));
  try {
    if (q.aksi === "verifikasi") { // wali tanpa tautan pribadi: cocokkan tanggal lahir ananda
      const s = (await semuaSantri()).find((x) => x.id === q.siswa);
      if (!s) return json({ ok: false, galat: "Nama santri tidak ditemukan" }, 400);
      if (!s.lahir) return json({ ok: false, galat: "Tanggal lahir ananda belum tercatat di sekolah. Silakan minta tautan pribadi ke admin." }, 400);
      if (String(q.tgl || "") !== String(s.lahir).slice(0, 10)) return json({ ok: false, galat: "Tanggal lahir tidak cocok dengan data sekolah." }, 403);
      const a = (await kvAmbil("wali:akun"))[s.id] || {};
      return json({ ok: true, w: s.id + "." + (await kodeWaliV(env, s.id, a.tv || 0)), punyaPin: !!a.h });
    }
    if (q.aksi === "pin") { // buat PIN (pertama kali) atau masuk dengan PIN → token sesi 90 hari
      const p = await periksaW(env, q.w || ""); if (p.galat) return json({ ok: false, galat: p.galat, keluar: p.keluar }, 401);
      const pin = String(q.pin || ""); if (!/^\d{6}$/.test(pin)) return json({ ok: false, galat: "PIN harus 6 angka" }, 400);
      const a = (await kvAmbil("wali:akun"))[p.id] || {};
      if (a.kunci && a.kunci > Date.now()) return json({ ok: false, galat: "Terlalu banyak salah PIN. Coba lagi " + Math.ceil((a.kunci - Date.now()) / 60000) + " menit lagi." }, 429);
      const h = await hashPinWali(env, p.id, pin);
      if (!a.h) { // PIN baru
        if (!q.baru) return json({ ok: false, galat: "PIN belum dibuat", perluBuat: true }, 400);
        const baru = { ...a, h, v: (a.v || 0) + 1, gagal: 0, kunci: null, t: Date.now() };
        await kvGabung("wali:akun", { [p.id]: baru });
        return json({ ok: true, token: await buatTokenWali(env, p.id, baru.v) });
      }
      if (a.h !== h) {
        const gagal = (a.gagal || 0) + 1;
        await kvGabung("wali:akun", { [p.id]: { ...a, gagal: gagal >= 5 ? 0 : gagal, kunci: gagal >= 5 ? Date.now() + 15 * 60000 : null } });
        return json({ ok: false, galat: gagal >= 5 ? "PIN salah 5 kali. Dikunci 15 menit." : "PIN salah. Sisa " + (5 - gagal) + " kali coba." }, 403);
      }
      await kvGabung("wali:akun", { [p.id]: { ...a, gagal: 0, kunci: null, t: Date.now() } });
      return json({ ok: true, token: await buatTokenWali(env, p.id, a.v || 0) });
    }
    if (q.aksi === "kirimBayar") { // wali mengirim bukti transfer: wajib sesi + PIN diulang
      const p = await periksaW(env, q.w || ""); if (p.galat || !p.sesi) return json({ ok: false, galat: p.galat || "Masuk dengan PIN dulu", keluar: true }, 401);
      const a = (await kvAmbil("wali:akun"))[p.id] || {};
      if (a.kunci && a.kunci > Date.now()) return json({ ok: false, galat: "PIN terkunci sementara. Coba lagi nanti." }, 429);
      if (!a.h || a.h !== (await hashPinWali(env, p.id, String(q.pin || "")))) {
        const gagal = (a.gagal || 0) + 1; await kvGabung("wali:akun", { [p.id]: { ...a, gagal: gagal >= 5 ? 0 : gagal, kunci: gagal >= 5 ? Date.now() + 15 * 60000 : null } });
        return json({ ok: false, galat: "PIN salah", pinSalah: true }, 403);
      }
      const s = (await semuaSantri()).find((x) => x.id === p.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
      try { const id = await kirimBayar(env, s, q, hariIni(), { waitUntil }); return json({ ok: true, id }); }
      catch (e) { return json({ ok: false, galat: String(e.message || e) }, 400); }
    }
    // ── aksi admin ──
    if (["resetPin", "cabut", "simpanPeta", "atur"].includes(q.aksi)) {
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      if (q.aksi === "simpanPeta") { const isi = {}; Object.entries(q.isi || {}).forEach(([k, v]) => { isi[k] = v && v.kid != null ? { kid: v.kid, nama: String(v.nama || "").slice(0, 80) } : null; }); await kvGabung("kesantrian:peta", isi); return json({ ok: true }); }
      if (q.aksi === "atur") { await kvGabung("wali:atur", { rasr: /^\d{4}-[12]$/.test(q.rasr || "") ? q.rasr : null }); return json({ ok: true }); }
      const a = (await kvAmbil("wali:akun"))[q.siswa] || {};
      // Reset PIN: PIN dihapus & semua HP keluar (tautan tetap). Cabut: tautan lama mati + PIN dihapus → kirim tautan baru.
      const baru = { ...a, h: null, v: (a.v || 0) + 1, gagal: 0, kunci: null, tv: q.aksi === "cabut" ? (a.tv || 0) + 1 : a.tv || 0 };
      await kvGabung("wali:akun", { [q.siswa]: baru });
      return json({ ok: true, kode: await kodeWaliV(env, q.siswa, baru.tv) });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
