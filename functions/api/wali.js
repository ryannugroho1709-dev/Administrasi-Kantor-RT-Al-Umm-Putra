// ============================================================
//  PORTAL WALI SANTRI — /wali (wali.html) → /api/wali
//  Umum (tanpa masuk): pengumuman, kalender akademik, jadwal ujian.
//  Pribadi (tautan pribadi ?w=<siswaId>.<kode> atau verifikasi tanggal lahir): kehadiran per bulan, survei.
//  Pengumuman: kuliah_pengaturan ruang Pa kunci "wali:info" → p:<id> {judul, isi, t, penting, sembunyi}
// ============================================================
import { sb, json, kvAmbil, kvGabung, kodeWali, cekWali, cekAdmin, waAdminBawaan, semuaSantri, kodeWaliV, cekTautanV, hashPinWali, buatTokenWali, bacaTokenWali, ruangDari, NAMA_RUANG } from "../_wali.js";
import { usulanPeta, cariPasangan, dataWaliKs } from "../_kesantrian.js";
import { daftarKeluarga, aksiAdminKeluarga, infoKeluarga, pinKeluarga } from "../_keluarga.js";
import { petaWali } from "../_muroj-peta.js";
import { rekamanSantri } from "../_musabaqah.js";
import { dataBayar, kirimBayar, cekKuitansi } from "../_bayar.js";
// kv "wali:akun" { <siswaId>: { h: hashPIN, v: versi sesi, tv: versi tautan, gagal, kunci, t } }  ·  kv "wali:atur" { rasr: "2026-1" (rapor asrama terbit) }
// Pemeriksaan "w": token sesi (t.xxx, setelah PIN) → akses penuh; tautan pribadi saja → hanya boleh buat/isi PIN.
// Ruang (jenjang): dari token sesi (tidak bisa diubah wali); untuk tautan/tanggal lahir dari parameter r.
async function periksaW(env, w, rMinta) {
  if (String(w).startsWith("u.")) { // Portal Wali uji coba: santri contoh, tanpa data pribadi
    const [, r, exp, sig] = String(w).split(".");
    if (!NAMA_RUANG[r] || !(+exp > Date.now()) || sig !== (await kodeWali(env, "waliuji:" + r + ":" + exp))) return { galat: "Tautan uji coba sudah habis. Buka lagi dari menu Rangkuman Santri.", keluar: true };
    return { id: "uji-" + r, r, sesi: true, akun: {}, uji: true };
  }
  if (String(w).startsWith("t.")) {
    const o = await bacaTokenWali(env, w); if (!o) return { galat: "Sesi habis. Silakan masuk lagi dengan PIN.", keluar: true };
    const a = (await kvAmbil("wali:akun", o.r))[o.s] || {}; if (!a.h || (a.v || 0) !== (o.v || 0)) return { galat: "Sesi sudah tidak berlaku. Silakan masuk lagi.", keluar: true };
    return { id: o.s, r: o.r, sesi: true, akun: a };
  }
  const r = ruangDari(rMinta), [id, kode] = String(w || "").split(".");
  const a = (id && (await kvAmbil("wali:akun", r))[id]) || {};
  if (!id || !(await cekTautanV(env, id, kode, a.tv || 0))) return { galat: "Tautan tidak sah atau sudah dicabut. Minta tautan baru ke admin sekolah.", keluar: true };
  return { id, r, sesi: false, akun: a };
}

const JENIS_UJIAN = { uas: "Ujian Akhir Semester", uts: "Ujian Tengah Semester", tahfizh: "Ujian Tahfizh", lain: "Ujian" };
const hariIni = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // WITA
function tahunAjaran(t) { const y = +t.slice(0, 4), m = +t.slice(5, 7); const a = m >= 7 ? y : y - 1; return { dari: `${a}-07-01`, sampai: `${a + 1}-06-30`, label: `${a}/${a + 1}` }; }

async function dataUmum(r) {
  const t = hariIni(), ta = tahunAjaran(t);
  const [info, kaldik, jadwal, mapel, kelas, survei, wa] = await Promise.all([
    kvAmbil("wali:info", r),
    sb(`kaldik_item?select=tanggal_mulai,tanggal_selesai,judul,jenis,keterangan,warna&tanggal_selesai=gte.${ta.dari}&tanggal_mulai=lte.${ta.sampai}&order=tanggal_mulai`, {}, r).catch(() => []),
    kvAmbil("ujian:jadwal", r),
    sb("mapel?select=id,nama_mapel", {}, r).catch(() => []),
    sb("kelas?select=id,nama_kelas", {}, r).catch(() => []),
    r === "Pa" ? kvAmbil("survei:sma9-t1") : Promise.resolve({}), // survei kelanjutan kelas 9 → SMA hanya Putra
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
  return { ruang: r, namaRuang: NAMA_RUANG[r], asrama: r === "Pa", tahunAjaran: ta.label, hariIni: t, pengumuman, kaldik: kaldik || [], ujian, kelas: (kelas || []).map((k) => ({ id: k.id, nama: k.nama_kelas })).sort((a, b) => (parseInt(a.nama.replace(/\D/g, "")) || 0) - (parseInt(b.nama.replace(/\D/g, "")) || 0)),
    waAdmin: String(sa.waAdmin || "").replace(/\D/g, "") || wa, survei: { kelas: sa.kelas || "Kelas 9", judul: sa.judul || "Survei Kelanjutan Santri Kelas 9 ke Jenjang SMA", tahap: sa.tahap || "Tahap I", buka: r === "Pa" && sa.buka !== false } };
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), bagian = u.searchParams.get("bagian") || "umum", rq = ruangDari(u.searchParams.get("r"));
  try {
    if (u.searchParams.get("tautan")) { // daftar tautan pribadi semua santri — khusus admin
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      const santri = await semuaSantri(rq), info = await kvAmbil("wali:info", rq);
      const akun = await kvAmbil("wali:akun", rq);
      for (const s of santri) { const a = akun[s.id] || {}; s.kode = await kodeWaliV(env, s.id, a.tv || 0); s.terkirim = info["k:" + s.id] || null; s.pin = !!a.h; s.masuk = a.t || null; delete s.lahir; }
      return json({ ok: true, kunciSendiri: !!env.WALI_KUNCI, santri });
    }
    if (u.searchParams.get("keluarga")) { // hubungan keluarga (lintas jenjang) — khusus admin, data di ruang Pa
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      return json({ ok: true, ...(await daftarKeluarga(env)) });
    }
    if (bagian === "keluarga") { try { return json({ ok: true, ...(await infoKeluarga(env, u.searchParams.get("f"))) }); } catch (e) { return json({ ok: false, galat: e.message, keluar: true }, e.status || 400); } }
    if (u.searchParams.get("peta")) { // usulan pasangan santri PKBM ↔ Kesantrian — khusus admin
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      if (rq !== "Pa") return json({ ok: false, galat: "Sambungan aplikasi Kesantrian baru untuk Paket B & C Putra." }, 400);
      const [santri, peta, atur] = await Promise.all([semuaSantri(), kvAmbil("kesantrian:peta"), kvAmbil("wali:atur")]);
      return json({ ok: true, ...(await usulanPeta(env, santri, peta)), atur });
    }
    if (bagian === "kuitansi") return json(await cekKuitansi(String(u.searchParams.get("id") || "").slice(0, 20), rq)); // cek keaslian (QR)
    if (bagian === "umum") return json({ ok: true, ...(await dataUmum(rq)) });
    if (bagian === "santri") { const ss = await semuaSantri(rq), kl = {}; ss.forEach((x) => (kl[x.kelas_id] = x.kelas)); return json({ ok: true, ruang: rq, kelas: Object.entries(kl).map(([id, nama]) => ({ id, nama })).sort((x, y) => (parseInt(String(x.nama).replace(/\D/g, "")) || 0) - (parseInt(String(y.nama).replace(/\D/g, "")) || 0)), santri: ss.map((x) => ({ id: x.id, nama: x.nama, kelas_id: x.kelas_id })) }); }
    // ── bagian pribadi: wajib tautan pribadi yang sah ──
    const p = await periksaW(env, u.searchParams.get("w") || "", rq);
    if (p.galat) return json({ ok: false, galat: p.galat, keluar: p.keluar }, 401);
    const r = p.r, id = p.id, semua = await semuaSantri(r), s = p.uji ? { id, nama: "Santri Uji Coba", kelas: (semua[0] || {}).kelas || "Kelas Contoh", kelas_id: (semua[0] || {}).kelas_id || null, uji: true } : semua.find((x) => x.id === id);
    if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
    if (bagian === "saya") return json({ ok: true, ruang: r, sesi: p.sesi, punyaPin: !!p.akun.h, sv: p.sesi && !p.uji && r === "Pa" ? s.id + "." + (await kodeWali(env, s.id)) : null, santri: { id: s.id, nama: s.nama, kelas: s.kelas, kelas_id: s.kelas_id } }); // sv = kode untuk halaman Survei
    if (!p.sesi) return json({ ok: false, perluPin: true, punyaPin: !!p.akun.h, galat: "Masukkan PIN wali dulu" }, 401);
    if (p.uji && ["hadir", "kesantrian"].includes(bagian)) return json(bagian === "hadir" ? { ok: true, bulan: hariIni().slice(0, 7), hari: [] } : { ok: true, siap: true, ada: false });
    if (bagian === "bayar") return json({ ok: true, ...(await dataBayar(s, hariIni(), r)) });
    if (bagian === "kesantrian") { // data asrama & tahfizh dari aplikasi Kesantrian (Putra)
      if (!env.TAHFIZH_KUNCI || r !== "Pa") return json({ ok: true, siap: false, ruang: r });
      const [peta, atur] = await Promise.all([kvAmbil("kesantrian:peta"), kvAmbil("wali:atur")]);
      const k = await cariPasangan(env, s, peta);
      if (!k) return json({ ok: true, siap: true, ada: false });
      return json({ ok: true, siap: true, ada: true, ...(await dataWaliKs(env, k, atur.rasr || "")) });
    }
    if (bagian === "hadir") {
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const akhir = new Date(+bln.slice(0, 4), +bln.slice(5, 7), 0).getDate();
      const rows = (await sb(`rekap_kehadiran_harian_siswa?select=tanggal,status_harian&siswa_id=eq.${id}&tanggal=gte.${bln}-01&tanggal=lte.${bln}-${String(akhir).padStart(2, "0")}&order=tanggal`, {}, r)) || [];
      return json({ ok: true, bulan: bln, hari: rows.map((r) => ({ t: r.tanggal, s: r.status_harian })) });
    }
    if (bagian === "portal") { // sama dengan yang dilihat santri di Portal Santri: murojaah & mutaba'ah (tanpa laporan HP)
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const mundur = (n) => new Date(Date.now() + 8 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
      const tgl7 = [...Array(7)].map((_, i) => mundur(i));
      const [rekap, mtb, atur, akun, petaKv, rekamKv, ...hari] = await Promise.all([kvAmbil("muroj:rekap", r), kvAmbil("mutabaah:" + bln, r), kvAmbil("portal:atur", r), kvAmbil("portal:akun", r), kvAmbil("muroj:peta", r), kvAmbil("muroj:rekam", r), ...tgl7.map((t) => kvAmbil("muroj:h:" + t, r))]);
      const rk = rekap[id] || {}, urut = Object.entries(rekap).filter((x) => !String(x[0]).startsWith("guru-")).sort((x, y) => (+y[1].p || 0) - (+x[1].p || 0)).map((x) => x[0]);
      const BAWAAN = ["Sholat Subuh", "Sholat Dzuhur", "Sholat Ashar", "Sholat Maghrib", "Sholat Isya", "Tilawah Al-Qur'an", "Murojaah Hafalan", "Dzikir Pagi", "Dzikir Petang", "Sholat Dhuha", "Qiyamul Lail", "Berbakti & Membantu"].map((n, b) => ({ b, n }));
      const amal = (Array.isArray(atur.amal) && atur.amal.length ? atur.amal : BAWAAN).filter((x) => !x.mati && x.b !== 12 && x.b !== 13).map((x) => ({ b: x.b, n: x.n }));
      const HP = 4096 | 8192, isi = {}; Object.entries(mtb[id] || {}).forEach(([d, m]) => { if (+m & ~HP) isi[d] = +m & ~HP; }); // bit HP dibuang
      const pekan = tgl7.map((t, i) => { let p = 0, n = 0; Object.entries(hari[i]).forEach(([k, v]) => { if (k.startsWith(id + "|")) { p += +v.p || 0; n++; } }); return { t, p, n }; }).reverse();
      const masih = rk.th === hariIni() || rk.th === mundur(1);
      return json({ ok: true, punyaAkun: !!(akun[id] && akun[id].h), bulan: bln, hariIni: hariIni(), amal, mtb: isi, pekan, peta: petaWali(petaKv[id], hariIni()), rekaman: rekamanSantri(rekamKv, id, 5),
        muroj: { p: rk.p || 0, s: masih ? rk.s || 0 : 0, sm: rk.sm || 0, juz: (rk.lj || []).length, b: rk.b || 0, n: rk.n || 0, sp: rk.sp || 0, peringkat: rk.p ? urut.indexOf(id) + 1 : null, dari: urut.length, th: rk.th || null } });
    }
    if (bagian === "nilai") { // nilai rapor yang sudah DITERBITKAN admin (menu Portal Santri → Nilai), sama dengan yang dilihat santri
      const n = await kvAmbil("portal:nilai", r);
      const d = n && n.sem && n.s ? n.s[id] : null;
      return json({ ok: true, sem: n && n.sem ? n.sem : null, t: (n && n.t) || null, mapel: Array.isArray(d) ? d : null });
    }
    return json({ ok: false, galat: "Bagian tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}

export async function onRequestPost({ request, env, waitUntil }) {
  const q = await request.json().catch(() => ({})), rq = ruangDari(q.r);
  try {
    if (String(q.w || "").startsWith("u.")) return json({ ok: false, galat: "Ini Portal Wali uji coba: tidak ada yang dikirim atau disimpan." }, 400);
    if (q.aksi === "pinKeluarga") { // orang tua membuka tautan keluarga: buat/isi PIN → sesi untuk semua anaknya
      try { return json({ ok: true, ...(await pinKeluarga(env, q)) }); } catch (e) { return json({ ok: false, galat: e.message, perluBuat: e.perluBuat }, e.status || 400); }
    }
    if (["simpanKeluarga", "hapusKeluarga", "resetPinKeluarga", "cabutKeluarga"].includes(q.aksi)) {
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      try { return json({ ok: true, ...(await aksiAdminKeluarga(env, q)) }); } catch (e) { return json({ ok: false, galat: e.message }, 400); }
    }
    if (q.aksi === "verifikasi") { // wali tanpa tautan pribadi: cocokkan tanggal lahir ananda
      const s = (await semuaSantri(rq)).find((x) => x.id === q.siswa);
      if (!s) return json({ ok: false, galat: "Nama santri tidak ditemukan" }, 400);
      if (!s.lahir) return json({ ok: false, galat: "Tanggal lahir ananda belum tercatat di sekolah. Silakan minta tautan pribadi ke admin." }, 400);
      if (String(q.tgl || "") !== String(s.lahir).slice(0, 10)) return json({ ok: false, galat: "Tanggal lahir tidak cocok dengan data sekolah." }, 403);
      const a = (await kvAmbil("wali:akun", rq))[s.id] || {};
      return json({ ok: true, r: rq, w: s.id + "." + (await kodeWaliV(env, s.id, a.tv || 0)), punyaPin: !!a.h });
    }
    if (q.aksi === "pin") { // buat PIN (pertama kali) atau masuk dengan PIN → token sesi 90 hari
      const p = await periksaW(env, q.w || "", rq); if (p.galat) return json({ ok: false, galat: p.galat, keluar: p.keluar }, 401);
      const pin = String(q.pin || ""); if (!/^\d{6}$/.test(pin)) return json({ ok: false, galat: "PIN harus 6 angka" }, 400);
      const a = (await kvAmbil("wali:akun", p.r))[p.id] || {};
      if (a.kunci && a.kunci > Date.now()) return json({ ok: false, galat: "Terlalu banyak salah PIN. Coba lagi " + Math.ceil((a.kunci - Date.now()) / 60000) + " menit lagi." }, 429);
      const h = await hashPinWali(env, p.id, pin);
      if (!a.h) { // PIN baru
        if (!q.baru) return json({ ok: false, galat: "PIN belum dibuat", perluBuat: true }, 400);
        const baru = { ...a, h, v: (a.v || 0) + 1, gagal: 0, kunci: null, t: Date.now() };
        await kvGabung("wali:akun", { [p.id]: baru }, p.r);
        return json({ ok: true, r: p.r, token: await buatTokenWali(env, p.id, baru.v, p.r) });
      }
      if (a.h !== h) {
        const gagal = (a.gagal || 0) + 1;
        await kvGabung("wali:akun", { [p.id]: { ...a, gagal: gagal >= 5 ? 0 : gagal, kunci: gagal >= 5 ? Date.now() + 15 * 60000 : null } }, p.r);
        return json({ ok: false, galat: gagal >= 5 ? "PIN salah 5 kali. Dikunci 15 menit." : "PIN salah. Sisa " + (5 - gagal) + " kali coba." }, 403);
      }
      await kvGabung("wali:akun", { [p.id]: { ...a, gagal: 0, kunci: null, t: Date.now() } }, p.r);
      return json({ ok: true, r: p.r, token: await buatTokenWali(env, p.id, a.v || 0, p.r) });
    }
    if (q.aksi === "kirimBayar") { // wali mengirim bukti transfer: wajib sesi + PIN diulang
      const p = await periksaW(env, q.w || "", rq); if (p.galat || !p.sesi) return json({ ok: false, galat: p.galat || "Masuk dengan PIN dulu", keluar: true }, 401);
      const a = (await kvAmbil("wali:akun", p.r))[p.id] || {};
      if (a.kunci && a.kunci > Date.now()) return json({ ok: false, galat: "PIN terkunci sementara. Coba lagi nanti." }, 429);
      if (!a.h || a.h !== (await hashPinWali(env, p.id, String(q.pin || "")))) {
        const gagal = (a.gagal || 0) + 1; await kvGabung("wali:akun", { [p.id]: { ...a, gagal: gagal >= 5 ? 0 : gagal, kunci: gagal >= 5 ? Date.now() + 15 * 60000 : null } }, p.r);
        return json({ ok: false, galat: "PIN salah", pinSalah: true }, 403);
      }
      const s = (await semuaSantri(p.r)).find((x) => x.id === p.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
      try { const id = await kirimBayar(env, s, q, hariIni(), { waitUntil }, p.r); return json({ ok: true, id }); }
      catch (e) { return json({ ok: false, galat: String(e.message || e) }, 400); }
    }
    // ── aksi admin ──
    if (["resetPin", "cabut", "simpanPeta", "atur"].includes(q.aksi)) {
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      if ((q.aksi === "simpanPeta" || q.aksi === "atur") && rq !== "Pa") return json({ ok: false, galat: "Sambungan asrama baru untuk Paket B & C Putra." }, 400);
      if (q.aksi === "simpanPeta") { const isi = {}; Object.entries(q.isi || {}).forEach(([k, v]) => { isi[k] = v && v.kid != null ? { kid: v.kid, nama: String(v.nama || "").slice(0, 80) } : null; }); await kvGabung("kesantrian:peta", isi); return json({ ok: true }); }
      if (q.aksi === "atur") { await kvGabung("wali:atur", { rasr: /^\d{4}-[12]$/.test(q.rasr || "") ? q.rasr : null }); return json({ ok: true }); }
      const a = (await kvAmbil("wali:akun", rq))[q.siswa] || {};
      // Reset PIN: PIN dihapus & semua HP keluar (tautan tetap). Cabut: tautan lama mati + PIN dihapus → kirim tautan baru.
      const baru = { ...a, h: null, v: (a.v || 0) + 1, gagal: 0, kunci: null, tv: q.aksi === "cabut" ? (a.tv || 0) + 1 : a.tv || 0 };
      await kvGabung("wali:akun", { [q.siswa]: baru }, rq);
      return json({ ok: true, kode: await kodeWaliV(env, q.siswa, baru.tv) });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
