// ============================================================
//  AL-UMM OF CHAMPIONS (AOC) — lomba bersama Tahfizh & Bahasa Arab (antar jenjang, boleh sekolah lain)
//  Semua simpanan di kuliah_pengaturan ruang "Pa" (pusat), selalu digabung lewat kv_gabung:
//    "champ:lomba"            { <lid>: { judul, kat, sasaran:["Pa:B","Pi:B",…], luar, kodeLuar, regMulai, regSelesai, mulai, tempat, aturan, juz:[a,b], babak:[{nama,n,waktu,lolos}], status, t } }
//    "champ:peserta:<lid>"    { <pid>: { nama, asal, kelas, r, sid, kode, t } }          kode = 6 angka untuk masuk dari HP lain
//    "champ:soal:<lid>"       { "<b>-<k>": { jenis, tanya, teks, opsi:[…], benar, audio, info } }   (hanya MC/guru)
//    "champ:jwb:<lid>:<b>-<k>" { <pid>: { o, ms } }                                       jawaban (ditulis server)
//    "champ:live:<lid>"       { fase, b, k, q, t0, dur, kunci, stat, skor, wkt, aktif, gugur, nama, podium, ver }
//  Fase panggung: lobi → babak → soal → jawaban → klasemen → gugur → … → juara.  Nilai dihitung di server.
// ============================================================
import { kvAmbil, kvGabung, kodeWali } from "./_wali.js";

export const RUANG_PUSAT = "Pa";
export const SASARAN = { "A:A": "Paket A", "Pa:B": "Paket B Putra", "Pi:B": "Paket B Putri", "Pa:C": "Paket C Putra", "Pi:C": "Paket C Putri" };
export const KATEGORI = { tahfizh: "Tahfizh Al-Qur'an", arab: "Bahasa Arab" };
const kv = (k) => kvAmbil(k, RUANG_PUSAT);
const kvG = (k, isi) => kvGabung(k, isi, RUANG_PUSAT);
export const tingkatKelas = (r, kelas) => { if (r === "A") return "A"; const n = parseInt(String(kelas || "").replace(/\D/g, ""), 10) || 0; return n >= 10 ? "C" : n >= 7 ? "B" : n >= 1 && n <= 6 ? "A" : ""; };
export const sasaranTeks = (l) => (l.sasaran || []).map((x) => SASARAN[x] || x).join(", ") + (l.luar ? " · terbuka untuk sekolah lain" : "");
export const tiketBuat = async (env, lid, pid) => `${lid}.${pid}.${await kodeWali(env, "champ:" + lid + ":" + pid)}`;
export async function tiketBaca(env, t) {
  const [lid, pid, sig] = String(t || "").split(".");
  if (!lid || !pid || !sig) return null;
  return sig === (await kodeWali(env, "champ:" + lid + ":" + pid)) ? { lid, pid } : null;
}
const bersih = (s, n = 80) => String(s || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const kode6 = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
export const kodeBaru = (p) => { const ada = new Set(Object.values(p || {}).filter(Boolean).map((x) => x.kode)); let k = kode6(); while (ada.has(k)) k = kode6(); return k; };
// jawaban disimpan per PENAYANGAN soal (bukan per nomor): lomba diulang / soal diganti cadangan tidak memakai jawaban lama
const kunciJwb = (lid, live) => `champ:jwb:${lid}:${live.b}-${live.k}${live.tayang ? ":" + live.tayang : ""}`;
// tampilan umum lomba (tanpa kode sekolah lain)
const modeBabak = (b) => (b && ["ganda", "nyawa"].includes(b.mode) ? b.mode : b && b.taruhan ? "ganda" : "biasa");
export const NYAWA = 3;
export const lombaUmum = (lid, l, n) => ({ lid, judul: l.judul, kat: l.kat, katTeks: KATEGORI[l.kat] || l.kat, sasaran: l.sasaran || [], sasaranTeks: sasaranTeks(l), luar: !!l.luar, regMulai: l.regMulai || "", regSelesai: l.regSelesai || "", mulai: l.mulai || "", tempat: l.tempat || "", aturan: l.aturan || "", juz: l.juz || null, juzPilih: l.juzPilih || null, babak: (l.babak || []).map((b) => ({ nama: b.nama, n: b.n, waktu: b.waktu, lolos: b.lolos, lv: b.lv || 0, mode: modeBabak(b) })), status: l.status || "draf", peserta: n, angkatan: l.angkatan || 0, gelombang: l.gelombang || 1, uji: !!l.uji, tanpaBonus: !!l.tanpaBonus, tema: l.tema === "tosca" ? "tosca" : "emas", panitia: l.panitia || "" });
export const LEVEL = ["", "Mudah", "Sedang", "Sulit", "Sangat Sulit", "Expert", "Master"];
const regBuka = (l, hari) => l.status === "buka" && (!l.regMulai || hari >= l.regMulai) && (!l.regSelesai || hari <= l.regSelesai);

// ── Portal Santri: lomba yang sesuai jenjang & kelas santri (notifikasi di beranda) ──
export async function lombaUntukSantri(env, ses, santri, hari) {
  const semua = await kv("champ:lomba"), tk = ses.r + ":" + tingkatKelas(ses.r, santri.kelas), hasil = [];
  for (const [lid, l] of Object.entries(semua)) {
    if (!l || l.hapus || (ses.uji ? !l.uji : l.uji || !(l.sasaran || []).includes(tk)) || !["buka", "tutup", "berlangsung"].includes(l.status)) continue; // akun uji coba hanya melihat lomba uji coba (dengan bot)
    const p = await kv("champ:peserta:" + lid), pid = Object.keys(p).find((k) => p[k] && p[k].sid === ses.id && p[k].r === ses.r);
    if (!pid && !ses.uji && !regBuka(l, hari)) continue;
    hasil.push({ ...lombaUmum(lid, l, Object.values(p).filter(Boolean).length), terdaftar: !!pid, bisaDaftar: !pid && (ses.uji || regBuka(l, hari)), tiket: pid ? await tiketBuat(env, lid, pid) : null, kode: pid ? p[pid].kode : null });
  }
  return hasil;
}
export async function daftarSantri(env, ses, santri, lid, hari) {
  const l = (await kv("champ:lomba"))[lid];
  if (!l || l.hapus) return { ok: false, galat: "Lomba tidak ditemukan" };
  if (ses.uji && !l.uji) return { ok: false, galat: "Akun uji coba hanya bisa ikut lomba uji coba" };
  if (!ses.uji && (l.uji || !(l.sasaran || []).includes(ses.r + ":" + tingkatKelas(ses.r, santri.kelas)))) return { ok: false, galat: "Lomba ini bukan untuk jenjang/kelasmu" };
  const p = await kv("champ:peserta:" + lid), ada = Object.keys(p).find((k) => p[k] && p[k].sid === ses.id && p[k].r === ses.r);
  if (ada) return { ok: true, tiket: await tiketBuat(env, lid, ada), kode: p[ada].kode, sudah: true };
  if (!ses.uji && !regBuka(l, hari)) return { ok: false, galat: "Pendaftaran sudah ditutup" };
  const pid = "s" + ses.r + ses.id.replace(/[^a-zA-Z0-9]/g, "").slice(-10), kode = kodeBaru(p);
  await kvG("champ:peserta:" + lid, { [pid]: { nama: bersih(santri.nama), asal: "PKBM Al Umm Barabai", kelas: bersih(santri.kelas, 30), r: ses.r, sid: ses.id, kode, g: l.gelombang || 1, t: Date.now() } });
  return { ok: true, tiket: await tiketBuat(env, lid, pid), kode };
}

// ── sekolah lain: daftar dengan kode lomba dari panitia ──
export async function daftarLuar(env, q, hari) {
  const l = (await kv("champ:lomba"))[q.l];
  if (!l || l.hapus || !l.luar) return { ok: false, galat: "Lomba tidak ditemukan atau tidak terbuka untuk sekolah lain" };
  if (String(q.kodeLomba || "").trim().toUpperCase() !== String(l.kodeLuar || "").toUpperCase()) return { ok: false, galat: "Kode lomba salah. Minta kode ke panitia." };
  if (!regBuka(l, hari)) return { ok: false, galat: "Pendaftaran sudah ditutup" };
  const nama = bersih(q.nama, 60), asal = bersih(q.asal, 80), kelas = bersih(q.kelas, 30), tk = String(q.tingkat || ""), jk = q.jk === "P" ? "Pi" : "Pa";
  if (nama.length < 3 || asal.length < 3) return { ok: false, galat: "Isi nama lengkap dan asal sekolah" };
  const sas = tk === "A" ? "A:A" : jk + ":" + tk;
  if (!(l.sasaran || []).includes(sas)) return { ok: false, galat: "Jenjang yang dipilih tidak termasuk peserta lomba ini" };
  const p = await kv("champ:peserta:" + q.l);
  if (Object.values(p).filter(Boolean).length >= 400) return { ok: false, galat: "Kuota peserta penuh" };
  if (Object.values(p).some((x) => x && x.nama.toLowerCase() === nama.toLowerCase() && x.asal.toLowerCase() === asal.toLowerCase())) return { ok: false, galat: "Nama ini sudah terdaftar dari sekolah yang sama. Masuk dengan kode 6 angka yang diberikan saat mendaftar." };
  const pid = "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kode = kodeBaru(p);
  await kvG("champ:peserta:" + q.l, { [pid]: { nama, asal, kelas, r: tk === "A" ? "A" : jk, sid: null, kode, g: l.gelombang || 1, t: Date.now() } });
  return { ok: true, tiket: await tiketBuat(env, q.l, pid), kode, nama };
}
export async function masukKode(env, q) {
  const kode = String(q.kode || "").replace(/\D/g, "");
  if (kode.length !== 6) return { ok: false, galat: "Kode harus 6 angka" };
  const p = await kv("champ:peserta:" + q.l), pid = Object.keys(p).find((k) => p[k] && p[k].kode === kode);
  if (!pid) return { ok: false, galat: "Kode tidak ditemukan untuk lomba ini" };
  return { ok: true, tiket: await tiketBuat(env, q.l, pid), nama: p[pid].nama };
}

// ── peserta menjawab: server mencatat waktu & menolak jawaban terlambat/ganda ──
export async function jawab(env, q) {
  const t = await tiketBaca(env, q.tiket); if (!t) return { ok: false, galat: "Tiket tidak sah. Masuk ulang dengan kode.", keluar: true };
  const live = await kv("champ:live:" + t.lid), now = Date.now();
  if (live.fase !== "soal" || +q.b !== live.b || +q.k !== live.k || (q.y && live.tayang && +q.y !== live.tayang)) return { ok: false, galat: "Soal sudah ditutup" };
  if (!(live.aktif || []).includes(t.pid)) return { ok: false, galat: "Kamu sedang menonton (sudah gugur)" };
  if (live.jeda != null) return { ok: false, galat: "Waktu sedang dijeda MC. Tunggu sebentar." };
  const ms = now - live.t0; if (ms < 0) return { ok: false, galat: "Soal belum dimulai" };
  if (ms > live.dur * 1000 + 1500) return { ok: false, galat: "Waktu habis" };
  const o = Math.round(+q.o); if (!(o >= 0 && o < 6)) return { ok: false, galat: "Pilihan tidak sah" };
  if (live.mode === "nyawa" && (live.nyawa || {})[t.pid] === 0) return { ok: false, galat: "Nyawamu di babak ini sudah habis. Tetap semangat menonton!" };
  const kunci = kunciJwb(t.lid, live), ada = await kv(kunci);
  if (ada[t.pid]) return { ok: true, sudah: true };
  await kvG(kunci, { [t.pid]: { o, ms: Math.min(ms, live.dur * 1000) } });
  return { ok: true };
}
export async function hadir(env, q) {
  const t = await tiketBaca(env, q.tiket); if (!t) return { ok: false, galat: "Tiket tidak sah", keluar: true };
  const p = (await kv("champ:peserta:" + t.lid))[t.pid]; if (!p) return { ok: false, galat: "Kamu tidak terdaftar di lomba ini", keluar: true };
  await kvG("champ:hadir:" + t.lid, { [t.pid]: { t: Date.now(), n: p.nama } });
  return { ok: true, pid: t.pid, nama: p.nama, asal: p.asal, kelas: p.kelas };
}

// ── data untuk layar & HP (dibaca tiap detik, di-cache 1 detik di server tepi) ──
// daftar lomba jarang berubah: diingat 10 detik di memori server supaya tidak dibaca ulang tiap detik saat lomba
let _lombaIngat = { t: 0, v: null };
const lombaSebentar = async () => { if (!_lombaIngat.v || Date.now() - _lombaIngat.t > 10000) _lombaIngat = { v: await kv("champ:lomba"), t: Date.now() }; return _lombaIngat.v; };
export async function dataLive(lid) {
  const [live, l] = await Promise.all([kv("champ:live:" + lid), lombaSebentar().then((x) => x[lid] || kv("champ:lomba").then((y) => y[lid]))]);
  if (!l || l.hapus) return { ok: false, galat: "Lomba tidak ditemukan" };
  const out = { ok: true, now: Date.now(), lomba: lombaUmum(lid, l, null), live: { ...live } };
  delete out.live.sblm; // cadangan nilai untuk pembatalan soal: hanya untuk server
  if (live.fase === "soal") { const j = await kv(kunciJwb(lid, live)); out.live.nJawab = Object.keys(j).length; out.live.sdh = Object.keys(j);
    if (l && l.uji) { const lewat = (Date.now() - live.t0) / (live.dur * 1000); (live.aktif || []).filter((p) => p.startsWith("bot") && !j[p] && hidup(live, p) && lewat > 0.15 + ((parseInt(p.slice(3), 10) || 1) * 0.37 % 0.7)).forEach((p) => { out.live.sdh.push(p); out.live.nJawab++; }); } } // uji coba: bot tampak menjawab bertahap
  if (live.fase === "lobi" || !live.fase) { const h = Object.values(await kv("champ:hadir:" + lid)).filter((x) => x && Date.now() - x.t < 3 * 60e3).sort((a, b) => a.t - b.t); out.live.nHadir = h.length; out.live.hadirNama = h.slice(-40).map((x) => x.n); }
  return out;
}

// ── panggung (MC/guru) ──
// mode Bertahan 3 Nyawa: yang nyawanya masih ada selalu di atas yang nyawanya habis, baru dibandingkan nilainya
const hidup = (live, p) => (live.mode === "nyawa" && live.nyawa && live.nyawa[p] === 0 ? 0 : 1);
const urutSkor = (live, daftar) => daftar.slice().sort((a, b) => hidup(live, b) - hidup(live, a) || ((live.skor || {})[b] || 0) - ((live.skor || {})[a] || 0) || ((live.wkt || {})[a] || 0) - ((live.wkt || {})[b] || 0));
export async function panggung(q) {
  const lid = q.l, l = (await kv("champ:lomba"))[lid]; if (!l) return { ok: false, galat: "Lomba tidak ditemukan" };
  const live = await kv("champ:live:" + lid), ver = (live.ver || 0) + 1, bab = l.babak || [];
  let baru = null;
  if (q.langkah === "lobi") {
    const p = await kv("champ:peserta:" + lid), pids = Object.keys(p).filter((k) => p[k]);
    if (!pids.length) return { ok: false, galat: "Belum ada peserta terdaftar" };
    const awas = await kv("champ:awas:" + lid); if (Object.keys(awas).length) await kvG("champ:awas:" + lid, Object.fromEntries(Object.keys(awas).map((k) => [k, null])));
    baru = { fase: "lobi", b: 0, k: -1, q: null, kunci: null, stat: null, akhir: null, skor: {}, wkt: {}, total: {}, aktif: pids, gugur: [], podium: null, butir: {}, koreksi: [], batal: [], dis: [], sblm: null, tayang: null, nama: Object.fromEntries(pids.map((k) => [k, [p[k].nama, p[k].asal === "PKBM Al Umm Barabai" ? p[k].kelas : p[k].asal]])), t0: 0, dur: 0 };
  } else if (q.langkah === "siap") { // layar Siap-Siap: hitung mundur sebelum babak pertama
    if (live.fase !== "lobi") return { ok: false, galat: "Layar Siap-Siap dipakai setelah lobi, sebelum babak pertama" };
    baru = { fase: "siap", tMulai: Date.now(), t0: Date.now() + Math.max(5, Math.min(60, Math.round(+q.detik) || 10)) * 1000, dur: 0 };
  } else if (q.langkah === "babak") {
    const b = Math.round(+q.b); if (!bab[b]) return { ok: false, galat: "Babak tidak ada" };
    // nilai babak sebelumnya disimpan ke total, skor babak baru mulai dari nol
    const total = { ...(live.total || {}) }; Object.entries(live.skor || {}).forEach(([k, v]) => { total[k] = (total[k] || 0) + v; });
    const mode = modeBabak(bab[b]);
    baru = { fase: "babak", b, k: -1, q: null, kunci: null, stat: null, akhir: null, cepat: null, jeda: null, sblm: null, butir: Object.fromEntries(Object.entries(live.butir || {}).filter(([x]) => !x.startsWith(b + "-"))), klasTerakhir: {}, klasLama: {}, skorLama: {}, skor: {}, wkt: {}, total, mode, nyawa: mode === "nyawa" ? Object.fromEntries((live.aktif || []).map((p) => [p, NYAWA])) : null };
  } else if (q.langkah === "soal") {
    if (!["babak", "jawaban", "klasemen"].includes(live.fase) && !(q.lewati && live.fase === "soal")) return { ok: false, galat: "Mulai babak dulu sebelum menampilkan soal" };
    const b = live.b, k = Math.round(+q.k), s = (await kv("champ:soal:" + lid))[b + "-" + k];
    if (!s) return { ok: false, galat: "Soal belum disiapkan. Tekan Siapkan Soal dulu." };
    if ((live.butir || {})[b + "-" + k]) return { ok: false, galat: "Soal ini sudah dinilai. Tekan Batalkan Soal dulu bila ingin mengulangnya." };
    const dur = Math.max(5, Math.min(120, +(bab[b] || {}).waktu || 20)) + Math.max(0, Math.min(20, +s.kilat || 0)); // soal Memori Kilat: waktu ditambah lama teks tampil
    baru = { fase: "soal", k, q: { jenis: s.jenis, tanya: s.tanya, teks: s.teks || "", opsi: s.opsi, audio: s.audio || null, info: s.infoUmum || "", gambar: s.gambar || "", kilat: s.kilat || 0, lv: s.lv || (bab[b] || {}).lv || 0 }, kunci: null, stat: null, akhir: null, cepat: null, jeda: null, sblm: null, tayang: Date.now(), t0: Date.now() + 3500, dur, mode: modeBabak(bab[b]) };
  } else if (q.langkah === "nilai") {
    if (live.fase !== "soal") return { ok: false, galat: "Tidak ada soal yang sedang berjalan" };
    const s = (await kv("champ:soal:" + lid))[live.b + "-" + live.k], j = await kv(kunciJwb(lid, live));
    if (l.uji) (live.aktif || []).filter((p) => p.startsWith("bot") && !j[p]).forEach((p) => { // UJI COBA: peserta bot menjawab acak (kemampuan berbeda tiap bot)
      const mampu = 0.35 + ((parseInt(p.slice(3), 10) || 1) % 6) * 0.1, benar = Math.random() < mampu;
      j[p] = { o: benar ? s.benar : (s.benar + 1 + Math.floor(Math.random() * (s.opsi.length - 1))) % s.opsi.length, ms: Math.round(live.dur * 1000 * (0.2 + Math.random() * 0.75)) };
    });
    const nyawa = live.mode === "nyawa" ? { ...(live.nyawa || {}) } : null;
    const skor = { ...(live.skor || {}) }, wkt = { ...(live.wkt || {}) }, akhir = {}, stat = s.opsi.map(() => 0), durMs = live.dur * 1000;
    Object.entries(j).forEach(([pid, x]) => {
      if (!(live.aktif || []).includes(pid)) return; stat[x.o] = (stat[x.o] || 0) + 1;
      if (live.mode === "nyawa" && nyawa && nyawa[pid] === 0) return;
      if (x.o === s.benar) { const p = (100 + (l.tanpaBonus ? 0 : Math.round(50 * Math.max(0, 1 - x.ms / durMs)))) * (live.mode === "ganda" ? 2 : 1); skor[pid] = (skor[pid] || 0) + p; wkt[pid] = (wkt[pid] || 0) + x.ms; akhir[pid] = p; }
      else akhir[pid] = 0;
    });
    if (nyawa) (live.aktif || []).forEach((pid) => { if (nyawa[pid] > 0 && !(j[pid] && j[pid].o === s.benar)) nyawa[pid] -= 1; }); // Bertahan: salah / tidak menjawab = nyawa berkurang satu
    const nBenar = Object.values(akhir).filter((p) => p > 0).length, butir = { ...(live.butir || {}), [live.b + "-" + live.k]: [nBenar, Object.keys(akhir).length, (live.aktif || []).length, s.jenis || "", s.info || ""] }; // analisis butir soal
    const cepat = Object.entries(j).filter(([pid, x]) => akhir[pid] > 0).sort((a, b) => a[1].ms - b[1].ms).slice(0, 3).map(([pid, x]) => [pid, x.ms, akhir[pid]]); // penjawab tercepat & benar
    baru = { fase: "jawaban", kunci: s.benar, stat, akhir, skor, skorLama: live.skor || {}, wkt, butir, cepat, jeda: null, sblm: { b: live.b, k: live.k, skor: live.skor || {}, wkt: live.wkt || {}, nyawa: live.nyawa || null }, ref: s.info || "", ...(nyawa ? { nyawa } : {}) };
  } else if (q.langkah === "koreksi") {
    // koreksi manual oleh MC/juri: tambah/kurangi nilai babak berjalan, atau pulihkan nyawa; tercatat di riwayat koreksi
    const pid = String(q.pid || ""); if (!(live.nama || {})[pid]) return { ok: false, galat: "Peserta tidak ditemukan" };
    if (!live.fase || live.fase === "lobi") return { ok: false, galat: "Koreksi bisa dilakukan setelah babak dimulai" };
    const ubah = Math.max(-1000, Math.min(1000, Math.round(+q.ubah || 0))), ny = q.nyawa == null ? null : Math.max(0, Math.min(3, Math.round(+q.nyawa)));
    if (!ubah && ny == null) return { ok: false, galat: "Tidak ada yang diubah" };
    baru = { skor: { ...(live.skor || {}), [pid]: Math.max(0, ((live.skor || {})[pid] || 0) + ubah) }, koreksi: [...(live.koreksi || []), { pid, ubah, ...(ny != null ? { nyawa: ny } : {}), b: live.b, k: live.k, ket: String(q.ket || "").slice(0, 80), oleh: String(q.oleh || "").slice(0, 60), t: Date.now() }].slice(-100) };
    if (ny != null) baru.nyawa = { ...(live.nyawa || {}), [pid]: ny };
    if (live.sblm) baru.sblm = { ...live.sblm, skor: { ...live.sblm.skor, [pid]: Math.max(0, (live.sblm.skor[pid] || 0) + ubah) }, ...(ny != null && live.sblm.nyawa ? { nyawa: { ...live.sblm.nyawa, [pid]: ny } } : {}) }; // koreksi juri tetap berlaku bila soal terakhir dibatalkan
  } else if (q.langkah === "batal") {
    // keputusan juri: soal terakhir dibatalkan (nilai, waktu, nyawa kembali seperti sebelum soal itu); tercatat siapa & alasannya
    const ket = String(q.ket || "").slice(0, 80), catat = [...(live.batal || []), { b: live.b, k: live.k, ket, oleh: String(q.oleh || "").slice(0, 60), t: Date.now() }].slice(-50);
    if (live.fase === "soal") baru = { fase: "klasemen", jeda: null, akhir: null, batal: catat, klasLama: live.skor || {}, klasTerakhir: live.skor || {} };
    else if (["jawaban", "klasemen"].includes(live.fase) && live.sblm) {
      const s0 = live.sblm, butir = { ...(live.butir || {}) }; delete butir[s0.b + "-" + s0.k];
      baru = { fase: "klasemen", skor: s0.skor, wkt: s0.wkt, ...(s0.nyawa ? { nyawa: s0.nyawa } : {}), butir, akhir: null, cepat: null, sblm: null, batal: catat, klasLama: s0.skor, klasTerakhir: s0.skor };
    } else return { ok: false, galat: "Tidak ada soal yang bisa dibatalkan" };
  } else if (q.langkah === "diskualifikasi") {
    const pid = String(q.pid || ""); if (!(live.aktif || []).includes(pid)) return { ok: false, galat: "Peserta ini tidak sedang bertanding" };
    if (live.fase === "soal") return { ok: false, galat: "Tunggu soal ini selesai dinilai dulu" };
    baru = { aktif: live.aktif.filter((p) => p !== pid), dis: [...(live.dis || []), pid], koreksi: [...(live.koreksi || []), { pid, ubah: 0, b: live.b, k: live.k, ket: ("Diskualifikasi: " + String(q.ket || "")).slice(0, 80), oleh: String(q.oleh || "").slice(0, 60), t: Date.now() }].slice(-100) };
  } else if (q.langkah === "jeda" || q.langkah === "tambah") {
    if (live.fase !== "soal") return { ok: false, galat: "Tidak ada soal yang sedang berjalan" };
    const now = Date.now(), sisa = Math.max(0, Math.min(live.dur * 1000, live.t0 + live.dur * 1000 - now));
    if (q.langkah === "tambah") baru = live.jeda != null ? { dur: live.dur + 10, jeda: live.jeda + 10000 } : { dur: live.dur + 10 };
    else if (live.jeda == null) baru = { jeda: sisa };
    else baru = { jeda: null, t0: now + 400 - (live.dur * 1000 - live.jeda) };
  } else if (q.langkah === "klasemen") {
    baru = { fase: "klasemen", klasLama: live.klasTerakhir || live.skorLama || {}, klasTerakhir: live.skor || {} };
  } else if (q.langkah === "gugur") {
    const n = Math.max(1, Math.round(+((bab[live.b] || {}).lolos) || 0)) || (live.aktif || []).length;
    const urut = urutSkor(live, live.aktif || []), masih = urut.filter((p) => hidup(live, p)); // nyawa habis = pasti gugur
    const lolos = (masih.length ? masih : urut.slice(0, 1)).slice(0, n), gugur = urut.filter((p) => !lolos.includes(p));
    baru = { fase: "gugur", aktif: lolos, gugur, gugurBabak: gugur };
  } else if (q.langkah === "juara") {
    // juara dari babak terakhir; bila pesertanya kurang dari 3, lanjut dari yang gugur terakhir (sudah berurutan nilai)
    const urut = urutSkor(live, live.aktif || []).concat((live.gugurBabak || []).filter((p) => !(live.aktif || []).includes(p)));
    baru = { fase: "juara", podium: urut.slice(0, 3) };
    if (!l.uji) { const hasil = await kv("champ:hasil"); await kvG("champ:hasil", { [lid]: { ...(hasil[lid] || {}), judul: l.judul, kat: l.kat, podium: urut.slice(0, 3).map((pid) => ({ pid, nama: (live.nama || {})[pid] || null, skor: ((live.total || {})[pid] || 0) + ((live.skor || {})[pid] || 0) })), t: Date.now() } }); }
    await kvG("champ:lomba", { [lid]: { ...l, status: "selesai" } });
  } else if (q.langkah === "kredit") {
    if (live.fase !== "juara" && live.fase !== "kredit") return { ok: false, galat: "Umumkan juara dulu" };
    baru = { fase: "kredit", tk: Date.now() };
  } else return { ok: false, galat: "Langkah tidak dikenal" };
  await kvG("champ:live:" + lid, { ...baru, ver });
  if (q.langkah === "lobi" && l.status !== "berlangsung") await kvG("champ:lomba", { [lid]: { ...l, status: "berlangsung" } });
  return { ok: true, live: { ...live, ...baru, ver } };
}

export async function simpanLomba(q) {
  const lid = /^[a-z0-9]{4,16}$/.test(q.lid || "") ? q.lid : "c" + Date.now().toString(36);
  const lama = (await kv("champ:lomba"))[lid] || {}, x = q.lomba || {};
  const sasaran = (Array.isArray(x.sasaran) ? x.sasaran : []).filter((s) => SASARAN[s]);
  if (bersih(x.judul).length < 3) return { ok: false, galat: "Isi judul lomba" };
  if (!KATEGORI[x.kat]) return { ok: false, galat: "Pilih kategori" };
  if (!sasaran.length) return { ok: false, galat: "Pilih minimal satu jenjang peserta" };
  const babak = (Array.isArray(x.babak) ? x.babak : []).slice(0, 6).map((b) => ({ nama: bersih(b.nama, 40) || "Babak", n: Math.max(1, Math.min(30, Math.round(+b.n) || 10)), waktu: Math.max(5, Math.min(120, Math.round(+b.waktu) || 20)), lolos: Math.max(0, Math.min(400, Math.round(+b.lolos) || 0)), lv: Math.max(0, Math.min(6, Math.round(+b.lv) || 0)), mode: ["ganda", "nyawa"].includes(b.mode) ? b.mode : "biasa", jenis: (Array.isArray(b.jenis) ? b.jenis : []).map((j) => String(j).replace(/[^a-zA-Z]/g, "").slice(0, 20)).filter(Boolean).slice(0, 20) }));
  if (!babak.length) return { ok: false, galat: "Tambahkan minimal satu babak" };
  // juz yang diujikan: daftar bebas (mis. 1, 5, 30) + sebaran soal "rata" (bagi rata) atau "dominan" (persen tertentu dari juz unggulan)
  const juzPilih = [...new Set((Array.isArray(x.juzPilih) ? x.juzPilih : []).map((j) => Math.round(+j)).filter((j) => j >= 1 && j <= 30))].sort((a, b) => a - b);
  const juz = juzPilih.length ? [juzPilih[0], juzPilih[juzPilih.length - 1]] : Array.isArray(x.juz) ? [Math.max(1, Math.min(30, +x.juz[0] || 30)), Math.max(1, Math.min(30, +x.juz[1] || 30))].sort((a, b) => a - b) : [30, 30];
  const juzDominan = juzPilih.length ? (Array.isArray(x.juzDominan) ? x.juzDominan : []).map((j) => Math.round(+j)).filter((j) => juzPilih.includes(j)) : [];
  const sebaran = x.sebaran === "dominan" && juzDominan.length && juzDominan.length < juzPilih.length ? "dominan" : "rata", persenDominan = Math.max(50, Math.min(90, Math.round(+x.persenDominan / 10) * 10 || 70));
  const status = ["draf", "buka", "tutup", "berlangsung", "selesai"].includes(x.status) ? x.status : lama.status || "draf";
  const isi = { ...lama, judul: bersih(x.judul, 80), kat: x.kat, sasaran, luar: !!x.luar, kodeLuar: lama.kodeLuar || Math.random().toString(36).slice(2, 8).toUpperCase(), regMulai: /^\d{4}-\d{2}-\d{2}$/.test(x.regMulai || "") ? x.regMulai : "", regSelesai: /^\d{4}-\d{2}-\d{2}$/.test(x.regSelesai || "") ? x.regSelesai : "", mulai: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(x.mulai || "") ? x.mulai : "", tempat: bersih(x.tempat, 80), aturan: String(x.aturan || "").slice(0, 3000), juz, juzPilih: juzPilih.length ? juzPilih : null, tema: x.tema === "tosca" ? "tosca" : "emas", panitia: String(x.panitia || "").slice(0, 2000), tanpaBonus: x.tanpaBonus == null ? !!lama.tanpaBonus : !!x.tanpaBonus, sebaran, juzDominan: sebaran === "dominan" ? juzDominan : [], persenDominan, babak, status, angkatan: Math.max(0, Math.min(99, Math.round(+x.angkatan) || 0)), gelombang: Math.max(1, Math.min(9, Math.round(+x.gelombang) || 1)), jenis: (Array.isArray(x.jenis) ? x.jenis : []).map((j) => String(j).slice(0, 20)).slice(0, 20), t: Date.now() };
  await kvG("champ:lomba", { [lid]: isi });
  return { ok: true, lid, lomba: isi };
}
export async function dataAdmin(lid) {
  const semua = await kv("champ:lomba"), out = { ok: true, lomba: Object.fromEntries(Object.entries(semua).filter(([, l]) => l && !l.hapus)) };
  if (lid && semua[lid]) { const [p, s, live, h] = await Promise.all([kv("champ:peserta:" + lid), kv("champ:soal:" + lid), kv("champ:live:" + lid), kv("champ:hadir:" + lid)]); Object.assign(out, { peserta: p, soal: s, live, hadir: h, now: Date.now() }); }
  return out;
}
export { kv as kvPusat, kvG as kvGPusat };

// ── UJI COBA: salinan lomba (tidak tampil di Portal Santri, hasil tidak disimpan) dengan 8 peserta bot ──
export async function buatUjiCoba(lid, bersama) {
  const semua = await kv("champ:lomba"), l = semua[lid]; if (!l) return { ok: false, galat: "Lomba tidak ditemukan" };
  const uid = "u" + Date.now().toString(36), NAMA = ["Bot Abdullah", "Bot Hasan", "Bot Husain", "Bot Zaid", "Bot Umar", "Bot Ali", "Bot Salman", "Bot Bilal"];
  const judulAsli = String(l.judul || "").replace(/^(Uji Coba|Try Out) · /, "");
  if (bersama) { // TRY OUT BERSAMA: santri & ustadz/ustadzah ikut sungguhan dari HP masing-masing lewat kode lomba, tanpa bot, hasil tidak disimpan
    await kvG("champ:lomba", { [uid]: { ...l, judul: "Try Out · " + judulAsli, uji: true, tryout: true, asal: lid, status: "buka", luar: true, kodeLuar: Math.random().toString(36).slice(2, 7).toUpperCase(), regMulai: "", regSelesai: "", sasaran: ["A:A", "Pa:B", "Pi:B", "Pa:C", "Pi:C"], t: Date.now() } });
    const soal = await kv("champ:soal:" + lid); if (Object.keys(soal).length) await kvG("champ:soal:" + uid, soal);
    return { ok: true, lid: uid };
  }
  await kvG("champ:lomba", { [uid]: { ...l, judul: "Uji Coba · " + judulAsli, uji: true, asal: lid, status: "tutup", luar: false, t: Date.now() } });
  await kvG("champ:peserta:" + uid, Object.fromEntries(NAMA.map((n, i) => ["bot" + (i + 1), { nama: n, asal: "PKBM Al Umm Barabai", kelas: "Uji Coba", r: "", sid: null, kode: kode6(), bot: true, t: Date.now() }])));
  const soal = await kv("champ:soal:" + lid); if (Object.keys(soal).length) await kvG("champ:soal:" + uid, soal);
  return { ok: true, lid: uid };
}

// ── Berita AOC untuk Portal Santri & Wali: pendaftaran dibuka + pengumuman juara (lomba resmi, bukan uji coba) ──
const tglIndo = (t) => { const [y, m, d] = String(t).split("-"); return +d + " " + ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"][+m - 1] + " " + y; };
export async function beritaChamp(hari) {
  const [semua, hasil] = await Promise.all([kv("champ:lomba"), kv("champ:hasil")]), isi = [];
  const musim = (l) => "AOC" + (l.angkatan ? " Season " + l.angkatan : "");
  for (const [lid, l] of Object.entries(semua)) {
    if (!l || l.hapus || l.uji) continue;
    if (regBuka(l, hari)) isi.push({ aoc: "buka", lid, judul: `Telah Dibuka ${musim(l)}. Segera Daftar dan Ikuti Tantangan yang Seru Ini`, sub: bersih(l.judul, 90) + (l.regSelesai ? " · daftar sampai " + tglIndo(l.regSelesai) : ""), tgl: l.regMulai || hari });
    const h = hasil[lid];
    if (h && Array.isArray(h.podium) && h.podium.length && Date.now() - (h.t || 0) < 45 * 864e5) {
      const p = await kv("champ:peserta:" + lid);
      const nama = h.podium.map((x) => bersih((x && (x.nama || (p[x.pid] || {}).nama)) || "", 40)).filter(Boolean);
      isi.push({ aoc: "juara", lid, judul: `Selamat kepada Para Juara ${musim(l)}`, sub: bersih(l.judul, 90), juara: nama.slice(0, 3), tgl: new Date((h.t || 0) + 8 * 3600e3).toISOString().slice(0, 10) });
    }
  }
  return isi.sort((a, b) => (a.aoc === "juara" ? 0 : 1) - (b.aoc === "juara" ? 0 : 1) || String(b.tgl).localeCompare(String(a.tgl))).slice(0, 4);
}

// ── AKSES PANEL: hanya admin utama dan guru yang namanya tercatat di tab Panitia lomba itu ("Peran: Nama" per baris) ──
export const rapiNama = (n) => String(n || "").split(",")[0].toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
export const namaPanitia = (l) => String((l && l.panitia) || "").split(/\n+/).map((s) => { const i = s.indexOf(":"); return rapiNama(i > 0 ? s.slice(i + 1) : s); }).filter(Boolean);
export const bolehKelola = (g, l) => !!g && !!l && (g.admin || namaPanitia(l).includes(rapiNama(g.nama)));
export async function lombaSaya(g) { return Object.fromEntries(Object.entries(await kv("champ:lomba")).filter(([, l]) => l && !l.hapus && bolehKelola(g, l))); }

// ── PENGAWASAN ONLINE: HP melapor bila peserta meninggalkan halaman saat soal berjalan ("champ:awas:<lid>" { <pid>: { n, ms, t } }) ──
export async function keluar(env, q) {
  const t = await tiketBaca(env, q.tiket); if (!t) return { ok: false, galat: "Tiket tidak sah" };
  const live = await kv("champ:live:" + t.lid); if (!(live.aktif || []).includes(t.pid)) return { ok: true };
  const a = (await kv("champ:awas:" + t.lid))[t.pid] || { n: 0, ms: 0 }, ms = Math.max(0, Math.min(600000, Math.round(+q.ms) || 0));
  if (!ms && live.fase !== "soal") return { ok: true };
  await kvG("champ:awas:" + t.lid, { [t.pid]: { n: a.n + (ms ? 0 : 1), ms: a.ms + ms, t: Date.now() } });
  return { ok: true };
}
export const dataAwas = (lid) => kv("champ:awas:" + lid);
