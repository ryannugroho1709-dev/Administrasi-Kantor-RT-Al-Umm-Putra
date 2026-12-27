// ============================================================
//  PORTAL SANTRI — /portal (portal.html) → /api/portal
//  Masuk: pilih nama → tanggal lahir (Buku Induk) → PIN 4–8 angka (dibuat sendiri saat pertama) → token 90 hari.
//         Sidik jari (WebAuthn): kunci publik disimpan di kv, tanda tangan diperiksa di sini.
//  Simpanan (kuliah_pengaturan per ruang, selalu digabung lewat kv_gabung, tidak pernah ditimpa):
//    "portal:akun"      { <siswaId>: { h, v, gagal, kunci, gagalT, kunciT, sj:[{id,spki,alg,rp}], av, t } }  h = HMAC(rahasia, id:pin)
//    "muroj:rekap"      { <siswaId>: { p, m, b, n, s, th, jz:{<juz>:p} } }   (poin, main, benar, soal, streak, tgl harian terakhir)
//    "muroj:h:<tgl>"    { "<siswaId>|<juz>": { p, b, n, d, mode, t } }      (tantangan harian, sekali per juz per hari)
//    "muroj:peta"       { <siswaId>: { ps, ul, zy, zt, zl, tz } }   peta per surah, ayat ulang berjarak, ziyadah (lihat _muroj-peta.js)
//    "portal:atur"      { tutup:[["21:00","04:00"]], ... }                  (diatur admin di aplikasi utama)
//  Rahasia: secret Cloudflare WALI_KUNCI (cadangan TG_TOKEN) — tanpa rahasia, hash PIN di kv tidak berguna.
// ============================================================
import { sb, json, cekAdmin, cekRangkuman, kodeWali, SB, ANON } from "../_wali.js";
import { fiturGet, fiturPost, cekTahfizh } from "../_portal-fitur.js";
import { obaGet, obaPost, obaSiap } from "../_oba.js";
import { akdGet, akdPost } from "../_akademik.js";
import { kartuGet, kartuPost } from "../_kartu-surat.js";
import { tantangGet, tantangPost } from "../_tantang.js";
import { perbaruiPeta, catatZiyadah, petaSantri } from "../_muroj-peta.js";
import { lombaUntukSantri, daftarSantri as champDaftar, beritaChamp } from "../_champions.js";
import { simpanSetorDiam } from "../_musabaqah.js";
import { ks, normNama as ksNorm } from "../_kesantrian.js";
import { kirimRekaman, rekamanSantri, BATAS_HARI } from "../_musabaqah.js";

const RUANG = { A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" };
const HARI90 = 90 * 864e5;
const TINGKAT = { mudah: 0.8, sedang: 1, sulit: 1.3, hafizh: 1.6 }; // faktor poin murojaah per tingkat kesulitan
const wita = () => new Date(Date.now() + 8 * 3600e3);
const hariIni = () => wita().toISOString().slice(0, 10);
const tglMundur = (n) => new Date(Date.now() + 8 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
const enc = (s) => new TextEncoder().encode(s);
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dariB64u = (s) => { const t = String(s || ""); return Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4)), (c) => c.charCodeAt(0)); };
const sambung = (...a) => { const h = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { h.set(x, i); i += x.length; } return h; };
const sha256 = async (d) => new Uint8Array(await crypto.subtle.digest("SHA-256", d));
const rahasia = (env) => env.WALI_KUNCI || env.TG_TOKEN || "";
async function hmac(env, teks) {
  const k = await crypto.subtle.importKey("raw", enc("portal:" + rahasia(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, typeof teks === "string" ? enc(teks) : teks));
}
const sama = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// ── kv per ruang ──
async function kv(r, kunci) { const x = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}&select=nilai`, {}, r); return (x && x[0] && x[0].nilai) || {}; }
// ambil satu entri saja dari kv besar (mis. akun/peta satu santri) — hemat kuota unduh Supabase
async function kvSatu(r, kunci, id) { const x = await sb(`kuliah_pengaturan?kunci=eq.${encodeURIComponent(kunci)}&select=v:nilai->${encodeURIComponent(JSON.stringify(String(id)))}`, {}, r); return (x && x[0] && x[0].v) || null; }
// ── gangguan server ≠ salah santri (26 Des 2026: data akun tak terbaca → PIN benar dijawab "tanggal lahir tidak cocok") ──
// Baris "portal:akun" selalu ada di tiap jenjang. Bila tidak terbaca/kosong, itu gangguan: jangan dinilai salah, jangan dihitung, jangan dikeluarkan.
const gangguan = (rinci) => Object.assign(new Error(rinci), { gangguan: true });
async function kvAkun(r) { const x = await sb("kuliah_pengaturan?kunci=eq.portal%3Aakun&select=nilai", {}, r), n = x && x[0] && x[0].nilai; if (!n || !Object.keys(n).length) throw gangguan("akun tidak terbaca"); return n; }
async function kvAkunSatu(r, id) { const x = await sb(`kuliah_pengaturan?kunci=eq.portal%3Aakun&select=v:nilai->${encodeURIComponent(JSON.stringify(String(id)))}`, {}, r); if (!x || !x.length) throw gangguan("akun tidak terbaca"); return x[0].v || null; }
function jawabGalat(e) {
  const m = String((e && e.message) || e);
  if ((e && e.gangguan) || e instanceof TypeError || /^Database |header value|fetch failed|network|JSON/i.test(m)) return json({ ok: false, gangguan: true, galat: "Portal sedang gangguan, bukan salahmu. PIN dan tanggal lahirmu tidak dihitung salah. Coba lagi beberapa menit lagi ya.", rinci: m.slice(0, 120) }, 503);
  return json({ ok: false, galat: m }, 500);
}
// simpanan sementara Cloudflare untuk data yang jarang berubah
async function simpananCf(nama, detik, ambil) {
  const c = caches.default, k = new Request("https://cache.portal/" + nama);
  const ada = await c.match(k).catch(() => null); if (ada) return ada.json();
  const isi = await ambil();
  await c.put(k, new Response(JSON.stringify(isi), { headers: { "Cache-Control": "max-age=" + detik } })).catch(() => {});
  return isi;
}
const kvGabung = (r, kunci, isi) => sb("rpc/kv_gabung", { method: "POST", body: JSON.stringify({ p_kunci: kunci, p_isi: isi }) }, r);

// ── santri aktif per ruang ──
// disimpan di Cloudflare 10 menit per ruang: dulu tiap panggilan (termasuk tanda online tiap 30 detik) mengunduh seluruh tabel siswa
const daftarSantri = (r) => simpananCf("santri-v1/" + r, 600, () => _daftarSantri(r));
// daftar santri + guru yang sedang masuk (Murojaah Guru) — hanya untuk mencari "saya", bukan untuk klasemen
const daftarSesi = async (ses, r) => { const d = await daftarSantri(r || ses.r); return ses.guru && (r || ses.r) === ses.r ? [...d, ses.santri] : d; };
async function _daftarSantri(r) {
  const [kelas, siswa] = await Promise.all([sb("kelas?select=id,nama_kelas", {}, r), sb("siswa?select=id,nama,kelas_id,status_aktif,tanggal_lahir&status_aktif=not.is.false&order=nama", {}, r)]);
  const nk = Object.fromEntries((kelas || []).map((k) => [k.id, k.nama_kelas]));
  const d = (siswa || []).filter((s) => s.status_aktif !== false && nk[s.kelas_id]).map((s) => ({ id: s.id, nama: s.nama, kelas_id: s.kelas_id, kelas: nk[s.kelas_id], lahir: s.tanggal_lahir || "" }));
  // Akun Uji Coba (untuk admin melihat isi portal): santri maya di kelas pertama, tidak tampil di daftar nama, tidak menyimpan data
  const k1 = d.map((s) => s.kelas).sort((a, b) => (parseInt(a.replace(/\D/g, "")) || 0) - (parseInt(b.replace(/\D/g, "")) || 0))[0];
  if (k1) d.push({ id: "uji-" + r, nama: "Santri Uji Coba", kelas_id: (d.find((s) => s.kelas === k1) || {}).kelas_id, kelas: k1, lahir: "", uji: true });
  return d;
}

// ── token sesi: base64url(json) . HMAC ──
async function buatToken(env, r, id, v) {
  const isi = b64u(enc(JSON.stringify({ r, s: id, v: v || 0, e: Date.now() + HARI90 })));
  return isi + "." + b64u((await hmac(env, "tok:" + isi)).slice(0, 18));
}
async function bacaToken(env, tok) {
  const [isi, tanda] = String(tok || "").split(".");
  if (!isi || !tanda || !rahasia(env)) return null;
  if (b64u((await hmac(env, "tok:" + isi)).slice(0, 18)) !== tanda) return null;
  try { const o = JSON.parse(new TextDecoder().decode(dariB64u(isi))); return o.e > Date.now() && RUANG[o.r] ? o : null; } catch (e) { return null; }
}
// tabel guru terpisah per jenjang (x-ruang): cari di jenjang yang diminta dulu, lalu jenjang lain
async function guruCari(filter, pertama) {
  for (const r of [pertama, ...["Pa", "Pi", "A"].filter((x) => x !== pertama)].filter(Boolean)) { const x = await sb(`guru?select=id,nama,foto_url&${filter}`, {}, r).catch(() => []); if (x && x[0]) return x[0]; }
  return null;
}
const semuaGuru = () => simpananCf("guru-semua-v3", 900, async () => (await Promise.all(["Pa", "Pi", "A"].map((r) => sb("guru?select=id,nama,foto_url", {}, r).catch(() => [])))).flat());
// token sah + akun belum di-reset (v cocok)
async function sesi(env, request) {
  const o = await bacaToken(env, (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!o) return null;
  if (String(o.s).startsWith("uji-")) return { r: o.r, id: o.s, akun: {}, uji: true };
  // Murojaah Guru: id "guru-<id tabel guru>" — progres tersimpan seperti santri, tetapi tidak masuk daftar/klasemen santri
  if (String(o.s).startsWith("guru-")) {
    const gid = String(o.s).slice(5), g = await simpananCf("guru-nama-v3/" + gid, 900, async () => { const x = await guruCari(`id=eq.${encodeURIComponent(gid)}`, o.r); return x ? { nama: x.nama, foto: x.foto_url || "" } : null; });
    if (!g) return null;
    return { r: o.r, id: o.s, akun: {}, guru: true, santri: { id: o.s, nama: g.nama, kelas: "Guru", kelas_id: null, lahir: "", guru: true, foto: g.foto } };
  }
  const a = await kvAkunSatu(o.r, o.s);
  if (!a || !a.h || (a.v || 0) !== (o.v || 0)) return null;
  return { r: o.r, id: o.s, akun: a };
}
const hashPin = async (env, id, pin) => b64u((await hmac(env, "pin:" + id + ":" + pin)).slice(0, 24));
// ── keamanan akun santri (24 Des 2026: ada santri membuka akun temannya) ──
// • PIN baru 6–8 angka, tidak boleh mudah ditebak (1234, 111111, tanggal lahir). PIN lama yang lemah diminta diganti saat masuk.
// • PIN wajib tiap aplikasi dibuka (src/portal-santri.js). Masuk ulang cukup PIN di aplikasi/browser mana pun (Chrome, Opera, Google) — tanggal lahir hanya saat membuat PIN.
// • Salah 1–3 kali tanpa jeda; mulai ke-4 ada jeda 1, 5, 15, 60 menit lalu 3 jam (jedaSalah).
// • Riwayat masuk (a.lg, 8 terakhir: waktu + perangkat) ditampilkan ke santri supaya tahu bila akunnya dibuka orang lain.
function pinLemah(pin, lahir) {
  const p = String(pin);
  if (p.length < 6) return "PIN minimal 6 angka";
  if (/^(\d)\1+$/.test(p)) return "PIN tidak boleh angka yang sama semua";
  const naik = "01234567890123456789", turun = "98765432109876543210";
  if (naik.includes(p) || turun.includes(p)) return "PIN tidak boleh angka berurutan (123456)";
  if (/^(\d\d)\1+$/.test(p) || /^(\d\d\d)\1$/.test(p)) return "PIN tidak boleh pola berulang (121212)";
  const t = String(lahir || "").slice(0, 10).split("-");
  if (t.length === 3) { const [y, m, d] = t, yy = y.slice(2); if ([d + m + y, d + m + yy, y + m + d, yy + m + d, m + d + y, d + m, m + d, y, d + m + yy].some((x) => x.length >= 4 && p.includes(x))) return "PIN tidak boleh memakai tanggal lahirmu (teman bisa menebaknya)"; }
  return "";
}
function labelPerangkat(request) {
  const ua = request.headers.get("User-Agent") || "";
  const os = /iPhone|iPad/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Perangkat";
  const model = (ua.match(/Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+?)(?: Build|\))/i) || [])[1] || "";
  const br = /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox/.test(ua) ? "Firefox" : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  return [os, model && model !== "K" ? model.trim().slice(0, 24) : "", br].filter(Boolean).join(" · ");
}
const hashPr = async (env, id, pr) => b64u((await hmac(env, "pr:" + id + ":" + pr)).slice(0, 12));
async function perangkatDikenal(env, a, id, pr) { if (!pr || !Array.isArray(a.pr)) return false; const h = await hashPr(env, id, String(pr)); return a.pr.some((x) => x.h === h); }
async function catatMasuk(env, request, a, id, pr) { // → { akun baru, pr }
  const idPr = pr && (await perangkatDikenal(env, a, id, pr)) ? String(pr) : crypto.randomUUID(), h = await hashPr(env, id, idPr), l = labelPerangkat(request), t = Date.now();
  const baruPr = !(a.pr || []).some((x) => x.h === h);
  const prL = [...(a.pr || []).filter((x) => x.h !== h), { h, l, t }].slice(-4);
  const lg = [...(a.lg || []), { t, l, d: h.slice(0, 6), b: baruPr ? 1 : 0 }].slice(-8); // d = penanda perangkat (label UA Android sering sama semua)
  return { akun: { ...a, pr: prL, lg, gagal: 0, kunci: null, gagalT: 0, kunciT: null, kx: 0 }, pr: idPr };
}
// jeda salah PIN/tanggal lahir: percobaan 1–3 tanpa jeda; ke-4 = 1 menit, ke-5 = 5, ke-6 = 15, ke-7 = 60, ke-8 dst = 3 jam (hitungan kembali 0 setelah berhasil masuk)
const JEDA_MENIT = [1, 5, 15, 60, 180];
const jedaSalah = (g) => (g <= 3 ? 0 : JEDA_MENIT[Math.min(g - 4, JEDA_MENIT.length - 1)] * 6e4);
const teksMenit = (ms) => { const m = Math.ceil(ms / 6e4); return m >= 60 ? Math.round(m / 60) + " jam" : m + " menit"; };

// ── jam buka ──
function sedangTutup(atur) {
  const jam = wita().toISOString().slice(11, 16), hari = wita().getUTCDay();
  return (atur.tutup || [["21:00", "04:00"]]).some((x) => {
    if (!Array.isArray(x) || x.length < 2) return false;
    if (x[2] && Array.isArray(x[2]) && !x[2].includes(hari)) return false; // [mulai, selesai, [hari 0-6]]
    return x[0] <= x[1] ? jam >= x[0] && jam < x[1] : jam >= x[0] || jam < x[1];
  });
}

// ── WebAuthn ──
async function buatTantangan(env) {
  const ts = new Uint8Array(8); new DataView(ts.buffer).setBigUint64(0, BigInt(Date.now()));
  const isi = sambung(crypto.getRandomValues(new Uint8Array(16)), ts);
  return b64u(sambung(isi, (await hmac(env, isi)).slice(0, 16)));
}
async function tantanganSah(env, t) {
  const u = dariB64u(t); if (u.length !== 40) return false;
  const isi = u.slice(0, 24); if (!sama((await hmac(env, isi)).slice(0, 16), u.slice(24))) return false;
  const ts = Number(new DataView(isi.buffer, isi.byteOffset + 16, 8).getBigUint64(0));
  return Date.now() - ts < 180000 && ts < Date.now() + 30000;
}
const RP_BOLEH = (h) => h === "localhost" || h === "127.0.0.1" || h === "al-umm.or.id" || h.endsWith(".al-umm.or.id") || h.endsWith(".pages.dev");
function bacaClientData(b64, tipe) {
  const cdj = dariB64u(b64), c = JSON.parse(new TextDecoder().decode(cdj));
  if (c.type !== tipe) throw new Error("Data sidik jari tidak sah");
  const rp = new URL(c.origin).hostname;
  if (!RP_BOLEH(rp)) throw new Error("Alamat aplikasi tidak dikenal");
  return { cdj, tantangan: String(c.challenge || ""), rp };
}
function derKeMentah(der) {
  let i = 2; if (der[1] & 0x80) i += der[1] & 0x7f;
  const ambil = () => { i++; const n = der[i++]; let v = der.slice(i, i + n); i += n; while (v.length > 32 && v[0] === 0) v = v.slice(1); const o = new Uint8Array(32); o.set(v, 32 - v.length); return o; };
  return sambung(ambil(), ambil());
}

// ── kontak petugas (Lapor Kendala / Saran / Konsultasi BK) dari Data Guru ──
async function nomorGuru(pola, urutan) {
  let g = [];
  for (const r of urutan) { g = await sb(`guru?select=nama,no_wa&nama=ilike.${encodeURIComponent(pola)}&no_wa=not.is.null`, {}, r).catch(() => []); if (g && g[0] && String(g[0].no_wa).replace(/\D/g, "").length >= 9) break; }
  let d = String((g && g[0] && g[0].no_wa) || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (d.startsWith("8")) d = "62" + d;
  return { nama: (g && g[0] && g[0].nama) || "", wa: d.length >= 10 ? d : "" };
}
async function kontak(r, jk) {
  const putri = r === "Pi" || (r === "A" && /^(p|perempuan|wanita)/i.test(String(jk).trim()));
  const [ryan, dewi] = await simpananCf("kontak-v1", 6 * 3600, () => Promise.all([nomorGuru("*ryan*nugroho*", ["Pa", "A", "Pi"]), nomorGuru("*dewi*susilawati*", ["Pi", "A", "Pa"])]));
  const umum = r === "Pi" ? dewi : ryan; // Lapor Kendala & Saran: per jenjang
  return { lapor: umum, saran: ryan, bk: putri ? dewi : ryan };
}

// ── berita al-umm.or.id (kategori Rumah Tahfizh), disimpan di cache Cloudflare 1 jam ──
async function berita(ctx) {
  const url = "https://al-umm.or.id/wp-json/wp/v2/posts?categories=25&per_page=8&_embed=wp:featuredmedia&_fields=title,link,date,_links,_embedded";
  const c = caches.default, kunci = new Request("https://cache.portal/berita-v1");
  const ada = await c.match(kunci); if (ada) return ada.json();
  const r = await fetch(url, { headers: { "User-Agent": "PortalSantri/1.0" } });
  const d = r.ok ? await r.json() : [];
  const isi = (Array.isArray(d) ? d : []).map((p) => {
    const m = p._embedded && p._embedded["wp:featuredmedia"] && p._embedded["wp:featuredmedia"][0];
    const uk = m && m.media_details && m.media_details.sizes;
    return { judul: String((p.title && p.title.rendered) || "").replace(/&#0?38;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/&[a-z#0-9]+;/g, ""), link: p.link, tgl: String(p.date || "").slice(0, 10), foto: (uk && (uk.medium_large || uk.large || uk.medium) || {}).source_url || (m && m.source_url) || "" };
  });
  ctx.waitUntil(c.put(kunci, new Response(JSON.stringify(isi), { headers: { "Cache-Control": "max-age=3600" } })));
  return isi;
}

// ── poin SETOR SUARA per santri: kv "muroj:setorpoin" { <id>: { p, jz:{<juz>:p} }, _awal } ──
// Klasemen hanya menghitung murojaah: poin setor suara (yang ikut masuk muroj:rekap) dikurangkan di sini.
// Pertama kali dihitung dari semua catatan harian muroj:h:* lalu ditambah tiap setoran baru (aksi setorSuara).
async function setorPoin(r) {
  const sp = await kv(r, "muroj:setorpoin"); if (sp._awal) return sp;
  const baris = (await sb("kuliah_pengaturan?kunci=like.muroj:h:*&select=nilai", {}, r).catch(() => [])) || [], isi = { _awal: Date.now() };
  baris.forEach((b) => Object.entries(b.nilai || {}).forEach(([k, v]) => { const x = k.split("|"); if ((x[2] || "")[0] !== "s") return; const o = (isi[x[0]] = isi[x[0]] || { p: 0, jz: {} }); o.p += +v.p || 0; o.jz[x[1]] = (+o.jz[x[1]] || 0) + (+v.p || 0); }));
  await kvGabung(r, "muroj:setorpoin", isi).catch(() => {});
  return isi;
}
const poinMurojaah = (rk, sp, juz) => Math.max(0, juz ? (+((rk || {}).jz || {})[juz] || 0) - (+((sp || {}).jz || {})[juz] || 0) : (+(rk || {}).p || 0) - (+(sp || {}).p || 0));
// ── nama panggilan: dipilih santri sekali (portal:akun[id].pg). Tanpa pilihan: kata pertama yang bukan Muhammad/Ahmad/Abdul.
const LAZIM = /^(muhammad|muhamad|moh|mohammad|m|ahmad|achmad|abdul|abd|al)$/i;
export const panggilanBawaan = (nama) => { const w = String(nama || "").replace(/[^A-Za-z' ]/g, " ").trim().split(/\s+/).filter(Boolean); return w.find((x) => !LAZIM.test(x)) || w[0] || "Santri"; };
const kapital = (t) => String(t || "").toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
// nama tampil di klasemen: panggilan; bila sama dengan santri lain → ditambah angka kelas (Haikal 9, Haikal 10)
function namaTampil(daftar, akun) {
  const pg = (s) => kapital((akun[s.id] || {}).pg || panggilanBawaan(s.nama)), hit = {};
  daftar.forEach((s) => { const k = pg(s).toLowerCase(); hit[k] = (hit[k] || 0) + 1; });
  return (s) => { const p = pg(s); return hit[p.toLowerCase()] > 1 ? `${p} ${(String(s.kelas).match(/\d+/) || [""])[0]}`.trim() : p; };
}
// ── klasemen (dihitung lalu disimpan di cache 5 menit; satu panggilan DB per 5 menit per ruang). Setor suara tidak dihitung. ──
async function klasemen(ctx, r, lingkup, juz) {
  const c = caches.default, kunci = new Request(`https://cache.portal/klasemen-v2/${r}/${lingkup}/${juz || "semua"}`);
  const ada = await c.match(kunci); if (ada) return ada.json();
  const [santri, rekap, akun, sp] = await Promise.all([daftarSantri(r), kv(r, "muroj:rekap"), kv(r, "portal:akun"), lingkup === "pekan" ? {} : setorPoin(r)]);
  const poin = {};
  if (lingkup === "pekan") {
    const hari = await Promise.all([...Array(7)].map((_, i) => kv(r, "muroj:h:" + tglMundur(i))));
    hari.forEach((h) => Object.entries(h).forEach(([k, v]) => { const [id, j, s] = k.split("|"); if ((s || "")[0] === "s" || (juz && j !== String(juz))) return; poin[id] = (poin[id] || 0) + (+v.p || 0); }));
  } else {
    Object.entries(rekap).forEach(([id, v]) => { poin[id] = poinMurojaah(v, sp[id], juz); });
  }
  const ikut = santri.filter((s) => poin[s.id] > 0), tampil = namaTampil(santri.filter((s) => !s.uji), akun);
  const daftar = ikut.map((s) => ({ id: s.id, nama: s.nama, pg: tampil(s), kelas: s.kelas, p: poin[s.id], s: (rekap[s.id] || {}).s || 0, av: (akun[s.id] || {}).av || null }))
    .sort((a, b) => b.p - a.p || a.nama.localeCompare(b.nama)).map((x, i) => ({ ...x, no: i + 1 }));
  ctx.waitUntil(c.put(kunci, new Response(JSON.stringify(daftar), { headers: { "Cache-Control": "max-age=300" } })));
  return daftar;
}

export async function onRequestGet(ctx) {
  const { request, env } = ctx, u = new URL(request.url), b = u.searchParams.get("b") || "";
  try {
    if (b === "cekArsip") { // khusus admin: apakah rekaman santri bisa masuk Google Drive (tanpa menyimpan berkas)
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      if (!env.ARSIP_KUNCI) return json({ ok: false, galat: "Secret ARSIP_KUNCI belum dipasang di Cloudflare" });
      const [row] = (await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai", {}, "Pa").catch(() => [])) || [];
      const url = row && row.nilai && row.nilai.url; if (!url) return json({ ok: false, galat: "Arsip Google Drive belum disambungkan" });
      const j = await (await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "rekamSantri", kunci: env.ARSIP_KUNCI }) })).json().catch(() => ({ galat: "Balasan skrip tidak terbaca" }));
      return json(j.galat === "Berkas kosong" ? { ok: true } : { ok: false, galat: j.galat === "Kunci tidak cocok" ? "ARSIP_KUNCI tidak sama dengan BOT_KUNCI di skrip" : j.galat === "Aksi tidak dikenal" ? "Skrip Arsip belum versi baru" : j.galat || "Gagal" });
    }
    if (b === "cekTahfizh") { // khusus admin: apakah TAHFIZH_KUNCI berfungsi & nama santri cocok
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
      if (u.searchParams.get("r") !== "Pa") return json({ ok: true, kunci: !!env.TAHFIZH_KUNCI, bukanPa: true });
      return json(await cekTahfizh(env, (await daftarSantri("Pa")).filter((x) => !x.uji)));
    }
    if (b === "santri") { // daftar nama untuk layar masuk (tanpa tanggal lahir)
      const r = u.searchParams.get("r"); if (!RUANG[r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      const [s, akun] = await Promise.all([daftarSantri(r), kvAkun(r)]);
      const kt = await kontak(r, "");
      return json({ ok: true, ruang: RUANG[r], kontak: kt.lapor, santri: s.filter((x) => !x.uji).map((x) => ({ id: x.id, nama: x.nama, kelas: x.kelas, pin: !!(akun[x.id] && akun[x.id].h) })) });
    }
    if (b === "halaqah") { // Pantauan Musyrif (Rangkuman Santri): pembagian halaqah Putra langsung dari aplikasi Kesantrian, nama dipasangkan ke santri PKBM
      const r = u.searchParams.get("r"); if (r !== "Pa") return json({ ok: false, galat: "Halaqah dari Kesantrian hanya untuk Putra" }, 400);
      if (!(await cekRangkuman(request, r, true))) return json({ ok: false, galat: "Khusus admin dan ustadz yang diberi akses Rangkuman Santri" }, 403);
      const [hq, ksan, peta, santri] = await Promise.all([ks(env, "halaqah?select=nama_halaqah,nama_ustadz,kategori_halaqah"), ks(env, "santri?select=id,nama,status,tanggal_lahir,nama_halaqah"), kv("Pa", "kesantrian:peta"), daftarSantri("Pa")]);
      const dariKid = {}; Object.entries(peta || {}).forEach(([sid, p]) => { if (p && p.kid != null) dariKid[String(p.kid)] = sid; });
      const asli = santri.filter((x) => !x.uji), dipakai = new Set(Object.values(dariKid));
      const pasang = (k) => {
        if (dariKid[String(k.id)]) return dariKid[String(k.id)];
        const sama = asli.filter((x) => ksNorm(x.nama) === ksNorm(k.nama) && !dipakai.has(x.id));
        const pasti = sama.find((x) => x.lahir && k.tanggal_lahir && String(x.lahir).slice(0, 10) === String(k.tanggal_lahir).slice(0, 10));
        return (pasti || (sama.length === 1 ? sama[0] : null) || {}).id || null;
      };
      const aktif = (ksan || []).filter((x) => x.nama_halaqah && !/keluar|lulus|alumni|nonaktif/i.test(String(x.status || "")));
      const h = (hq || []).map((x) => ({ n: x.nama_halaqah, m: x.nama_ustadz || "", k: x.kategori_halaqah || "", s: aktif.filter((k) => k.nama_halaqah === x.nama_halaqah).map((k) => ({ n: k.nama, id: pasang(k) })).sort((a, b) => a.n.localeCompare(b.n)) }))
        .filter((x) => x.s.length).sort((a, b) => a.m.localeCompare(b.m));
      // salinan di database aplikasi (kv "musyrif:halaqah" ruang Pa): dipakai izin musyrif & cadangan; diperbarui otomatis tiap ada perubahan di Kesantrian
      const lama = await kv("Pa", "musyrif:halaqah"), sama = JSON.stringify(lama.h || []) === JSON.stringify(h);
      if (!sama && h.length) await kvGabung("Pa", "musyrif:halaqah", { h, sumber: "Aplikasi Kesantrian", t: Date.now() }).catch(() => {});
      return json({ ok: true, sumber: "Aplikasi Kesantrian", h, t: sama ? lama.t : Date.now() });
    }
    if (b === "berita") { const [w, c] = await Promise.all([berita(ctx).catch(() => []), beritaChamp(hariIni()).catch(() => [])]); return json({ ok: true, berita: [...c, ...w] }); }
    if (b === "obaSiap") return json(await obaSiap({ kv, simpananCf }));
    if (b === "tantangan") return json({ ok: true, tantangan: await buatTantangan(env) });
    const ses = await sesi(env, request);
    if (!ses) return json({ ok: false, galat: "Sesi habis, silakan masuk lagi", keluar: true }, 401);
    if (b === "beranda") {
      const [santri, rekap, atur, petaKv, hariIniKv, duelKv] = await Promise.all([daftarSesi(ses), kv(ses.r, "muroj:rekap"), kv(ses.r, "portal:atur"), kvSatu(ses.r, "muroj:peta", ses.id), kv(ses.r, "muroj:h:" + hariIni()), ses.uji ? {} : kv(ses.r, "portal:duel")]);
      // tantangan duel yang menunggu giliran santri ini — ikut terbawa saat Beranda dimuat (tanpa realtime, tanpa panggilan tambahan)
      const nmS = Object.fromEntries(santri.map((x) => [x.id, x.nama])), batasDuel = Date.now() - 14 * 864e5;
      const duelMasuk = Object.entries(duelKv || {}).filter(([, v]) => v && v.b === ses.id && !v.hb && v.t > batasDuel).sort((p, q) => q[1].t - p[1].t).map(([id, v]) => ({ id, juz: v.juz, nama: nmS[v.a] || "Temanmu" }));
      // duel yang sudah selesai (dua-duanya main) dalam 3 hari terakhir → kabar hasil di Beranda (yang sudah dilihat disaring di HP)
      const duelHasil = Object.entries(duelKv || {}).filter(([, v]) => v && v.ha && v.hb && v.t > Date.now() - 3 * 864e5 && (v.a === ses.id || v.b === ses.id)).map(([id, v]) => {
        const saya = v.a === ses.id ? v.ha : v.hb, lw = v.a === ses.id ? v.hb : v.ha;
        return { id, juz: v.juz, nama: nmS[v.a === ses.id ? v.b : v.a] || "Temanmu", hasil: saya.b > lw.b || (saya.b === lw.b && saya.d < lw.d) ? "menang" : saya.b === lw.b && saya.d === lw.d ? "seri" : "kalah", s: saya.b, l: lw.b };
      }).slice(0, 5);
      const s = santri.find((x) => x.id === ses.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan", keluar: true }, 404);
      const rk = rekap[ses.id] || {};
      const sp = await setorPoin(ses.r).catch(() => ({})), pm = (id) => poinMurojaah(rekap[id], sp[id]); // peringkat = poin murojaah saja (tanpa setor suara)
      const urut = Object.keys(rekap).filter((id) => id.startsWith("guru-") === !!ses.guru && pm(id) > 0).sort((a, b) => pm(b) - pm(a));
      const selesai = Object.keys(hariIniKv).filter((k) => k.startsWith(ses.id + "|") && k.split("|").length === 2).map((k) => +k.split("|")[1]);
      return json({ ok: true, ruang: ses.r, hariIni: hariIni(), santri: { id: s.id, nama: s.nama, kelas: s.kelas, jk: ses.akun.jk || "", pg: ses.akun.pg || "", pgUlang: !!ses.akun.pgUlang, foto: s.foto || "" }, masuk: { lg: (ses.akun.lg || []).slice(-8), ini: labelPerangkat(request), iniD: request.headers.get("X-PR") ? (await hashPr(env, ses.id, String(request.headers.get("X-PR")).slice(0, 64))).slice(0, 6) : "" }, av: ses.akun.av || null, sidik: (ses.akun.sj || []).map((x) => x.id),
        rekap: { p: rk.p || 0, m: rk.m || 0, s: rk.th === hariIni() || rk.th === tglMundur(1) ? rk.s || 0 : 0, jz: rk.jz || {}, lj: rk.lj || [], kk: rk.kk || 0, b: rk.b || 0, n: rk.n || 0, sp: rk.sp || 0, sm: rk.sm || 0, peringkat: pm(ses.id) > 0 ? urut.indexOf(ses.id) + 1 : 0, dari: urut.length },
        harianSelesai: selesai, duelMasuk: duelMasuk.slice(0, 3), duelMasukN: duelMasuk.length, duelHasil, peta: petaSantri(petaKv || undefined, hariIni()), tutup: ses.uji || ses.guru ? false : sedangTutup(atur), guru: !!ses.guru, uji: !!ses.uji, jamTutup: atur.tutup || [["21:00", "04:00"]], kontak: await kontak(ses.r, ses.akun.jk || "") });
    }
    if (b === "champ") { // Al Umm Champions: lomba yang terbuka untuk jenjang & kelas santri
      const s = (await daftarSesi(ses)).find((x) => x.id === ses.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" });
      return json({ ok: true, lomba: await lombaUntukSantri(env, ses, s, hariIni()) });
    }
    if (b === "rekaman") { // Mode Musabaqah: rekaman bacaan & nilai ustadz
      const semua = await kv(ses.r, "muroj:rekam"), daftar = rekamanSantri(semua, ses.id), hari = hariIni();
      return json({ ok: true, daftar, sisa: Math.max(0, BATAS_HARI - Object.values(semua).filter((x) => x && x.sid === ses.id && x.tgl === hari).length) });
    }
    if (b === "klasemenGuru") { // Murojaah Guru: papan istiqomah antar-guru satu jenjang (poin murojaah, streak, juz tuntas)
      const [rekap, sp, guru] = await Promise.all([kv(ses.r, "muroj:rekap"), setorPoin(ses.r).catch(() => ({})), semuaGuru()]);
      const nm = Object.fromEntries((guru || []).map((g) => ["guru-" + g.id, g.nama])), ft = Object.fromEntries((guru || []).map((g) => ["guru-" + g.id, g.foto_url || ""])), kini = hariIni(), kmrn = tglMundur(1);
      const d = Object.entries(rekap).filter(([id]) => id.startsWith("guru-") && nm[id]).map(([id, v]) => ({ id, nama: nm[id], foto: ft[id], p: poinMurojaah(v, sp[id]), s: v.th === kini || v.th === kmrn ? v.s || 0 : 0, sm: v.sm || 0, juz: (v.lj || []).length }))
        .filter((x) => x.p > 0).sort((a, b) => b.p - a.p || a.nama.localeCompare(b.nama)).map((x, i) => ({ ...x, no: i + 1 }));
      return json({ ok: true, atas: d.slice(0, 50), saya: d.find((x) => x.id === ses.id) || null, total: d.length });
    }
    if (b === "klasemen") {
      const lingkup = u.searchParams.get("l") === "pekan" ? "pekan" : "semua", juz = Math.min(30, Math.max(0, +u.searchParams.get("juz") || 0));
      const d = await klasemen(ctx, ses.r, lingkup, juz || 0), saya = d.find((x) => x.id === ses.id) || null;
      return json({ ok: true, atas: d.slice(0, 30), saya, total: d.length });
    }
    if (b === "hadir") {
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const akhir = new Date(+bln.slice(0, 4), +bln.slice(5, 7), 0).getDate();
      const rows = (await sb(`rekap_kehadiran_harian_siswa?select=tanggal,status_harian&siswa_id=eq.${ses.id}&tanggal=gte.${bln}-01&tanggal=lte.${bln}-${String(akhir).padStart(2, "0")}&order=tanggal`, {}, ses.r).catch(() => [])) || [];
      return json({ ok: true, bulan: bln, hari: rows.map((x) => ({ t: x.tanggal, s: x.status_harian })) });
    }
    // Jadwal pelajaran kelas santri (tabel jadwal_pelajaran yang disusun admin)
    if (b === "jadwal") {
      const santri = await daftarSesi(ses), s = santri.find((x) => x.id === ses.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
      const rows = (await sb(`jadwal_pelajaran?select=hari,jam_mulai,jam_selesai,tipe_minggu,pekan_bulan,mapel(nama_mapel),guru(nama)&aktif=eq.true&kelas_id=eq.${s.kelas_id}&order=jam_mulai`, {}, ses.r).catch(() => [])) || [];
      return json({ ok: true, kelas: s.kelas, jadwal: rows.map((x) => ({ hari: x.hari, mulai: String(x.jam_mulai || "").slice(0, 5), selesai: String(x.jam_selesai || "").slice(0, 5), mapel: (x.mapel || {}).nama_mapel || "", guru: (x.guru || {}).nama || "", minggu: x.tipe_minggu || "", pekan: x.pekan_bulan || null })) });
    }
    // Kalender: kaldik ruang ini + jadwal ujian kelas santri (kv ujian:jadwal, sama dengan Portal Wali)
    if (b === "kalender") {
      const t = hariIni(), y = +t.slice(0, 4), m = +t.slice(5, 7), a = m >= 7 ? y : y - 1;
      const santri = await daftarSesi(ses), s = santri.find((x) => x.id === ses.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
      const [kaldik, jadwal, mapel] = await Promise.all([
        sb(`kaldik_item?select=tanggal_mulai,tanggal_selesai,judul,jenis&tanggal_selesai=gte.${a}-07-01&tanggal_mulai=lte.${a + 1}-06-30&order=tanggal_mulai`, {}, ses.r).catch(() => []),
        kv(ses.r, "ujian:jadwal"), sb("mapel?select=id,nama_mapel", {}, ses.r).catch(() => [])]);
      const nm = Object.fromEntries((mapel || []).map((x) => [x.id, x.nama_mapel]));
      const ujian = [];
      Object.values(jadwal || {}).forEach((j) => {
        if (!j || !Array.isArray(j.hari) || !(j.kelas || []).includes(s.kelas)) return;
        j.hari.forEach((tgl) => (j.sesi || []).forEach((se) => { const x = (j.slot || {})[`${tgl}|${se.id}|${s.kelas}`]; if (x && (x.m || x.teks)) ujian.push({ tgl, jam: `${se.mulai}–${se.selesai}`, mapel: x.teks || x.sub || nm[String(x.m).split("::")[0]] || "", judul: j.judul || "Ujian" }); }));
      });
      return json({ ok: true, hariIni: t, kaldik: (kaldik || []).map((x) => ({ dari: x.tanggal_mulai, sampai: x.tanggal_selesai || x.tanggal_mulai, judul: x.judul, jenis: x.jenis })), ujian: ujian.sort((p, q) => (p.tgl + p.jam).localeCompare(q.tgl + q.jam)) });
    }
    // Mutaba'ah ibadah harian (diisi santri sendiri): kv "mutabaah:<YYYY-MM>" { <siswaId>: { <tgl 01-31>: bitmask } }
    if (b === "mutabaah") {
      const bln = /^\d{4}-\d{2}$/.test(u.searchParams.get("bulan") || "") ? u.searchParams.get("bulan") : hariIni().slice(0, 7);
      const [d, atur] = await Promise.all([kv(ses.r, "mutabaah:" + bln), kv(ses.r, "portal:atur")]);
      // indikator bisa ditambah admin: portal:atur.amal = [{b:bit, n:nama, mati?}] — bit 0-11 bawaan, 12-13 HP, 14-29 tambahan
      const amal = Array.isArray(atur.amal) && atur.amal.length ? atur.amal.filter((x) => !x.mati && x.b >= 0 && x.b < 30 && x.b !== 12 && x.b !== 13).map((x) => ({ b: x.b, n: String(x.n || "").slice(0, 40) })) : null;
      return json({ ok: true, bulan: bln, hariIni: hariIni(), isi: d[ses.id] || {}, amal });
    }
    const o = await obaGet(b, { ses, u, kv, kvSatu, simpananCf, kvGabung: ses.uji ? async () => null : kvGabung, daftarSantri: (r) => daftarSesi(ses, r), hariIni, json }); if (o) return o; // OBA (functions/_oba.js)
    const ak = await akdGet(b, { ses, u, kv, kvGabung: ses.uji ? async () => null : kvGabung, daftarSantri: (r) => daftarSesi(ses, r), hariIni, json, simpananCf, rahasia: rahasia(env) }); if (ak) return ak; // Akademik: TKA, B. Arab, B. Inggris, Matematika (functions/_akademik.js)
    const ks1 = await kartuGet(b, { ses, u, kv, kvSatu, simpananCf, daftarSantri, namaTampil, semuaGuru, json }); if (ks1) return ks1; // Kartu Surat (functions/_kartu-surat.js)
    const tt1 = await tantangGet(b, { ses, kv, kvSatu, simpananCf, daftarSantri, hariIni, json, rahasia: rahasia(env) }); if (tt1) return tt1; // Tantang Teman (functions/_tantang.js)
    const f = await fiturGet(b, { ses, u, env, ctx, kv, daftarSantri: (r) => daftarSesi(ses, r), hariIni, json }); if (f) return f;
    return json({ ok: false, galat: "Bagian tidak dikenal" }, 400);
  } catch (e) { return jawabGalat(e); }
}

export async function onRequestPost(ctx) {
  const { request, env } = ctx, q = await request.json().catch(() => ({}));
  try {
    if (!rahasia(env)) return json({ ok: false, galat: "Portal belum diaktifkan admin (kunci rahasia belum dipasang)" }, 500);
    // ── 1. cek nama + tanggal lahir → apakah sudah punya PIN ──
    if (q.aksi === "cek" || q.aksi === "masuk") {
      const r = q.r; if (!RUANG[r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      const s = (await daftarSantri(r)).find((x) => x.id === q.siswa);
      if (!s || s.uji) return json({ ok: false, galat: "Nama tidak ditemukan" }, 400);
      const akun = await kvAkun(r), a = akun[s.id] || {};
      const pakaiTgl = q.aksi === "cek" || !a.h || q.tgl; // masuk ulang cukup PIN (di aplikasi/browser mana pun)
      // hitungan salah dipisah: PIN = gagal/kunci, tanggal lahir = gagalT/kunciT (salah tanggal tidak mengunci PIN, dan sebaliknya)
      const kunciAktif = Math.max(q.aksi === "masuk" && a.h ? a.kunci || 0 : 0, pakaiTgl ? a.kunciT || 0 : 0);
      if (kunciAktif > Date.now()) return json({ ok: false, galat: `Terlalu banyak salah. Coba lagi ${teksMenit(kunciAktif - Date.now())} lagi, atau lapor ke petugas untuk reset.` }, 429);
      const salah = async (tg) => { const n = tg ? "gagalT" : "gagal", g = (a[n] || 0) + 1, jeda = jedaSalah(g); await kvGabung(r, "portal:akun", { [s.id]: { ...a, [n]: g, [tg ? "kunciT" : "kunci"]: jeda ? Date.now() + jeda : null } }); return { g, jeda }; };
      if (pakaiTgl) {
        if (!s.lahir) return json({ ok: false, galat: "Tanggal lahirmu belum tercatat di sekolah. Lapor ke petugas lewat tombol Lapor Kendala." }, 400);
        if (!/^\d{4}-\d\d-\d\d$/.test(String(q.tgl || ""))) return json({ ok: false, perluTgl: true, galat: q.aksi === "masuk" ? "PIN-mu sudah di-reset. Pilih tanggal lahirmu, lalu buat PIN baru." : "Pilih tanggal, bulan, dan tahun lahirmu dulu." }, 400); // belum diisi = tidak dihitung salah (HP yang masih ingat akun setelah Reset PIN hanya mengirim PIN)
        if (String(q.tgl) !== String(s.lahir).slice(0, 10)) { const { jeda } = await salah(true); return json({ ok: false, galat: "Tanggal lahir tidak cocok dengan data sekolah." + (jeda ? ` Tunggu ${teksMenit(jeda)} sebelum mencoba lagi.` : "") + " Kalau datanya salah, lapor ke petugas." }, 403); }
      }
      if (q.aksi === "cek") return json({ ok: true, punyaPin: !!a.h, pinPanjang: 6 });
      const pin = String(q.pin || "");
      if (!/^\d{4,8}$/.test(pin)) return json({ ok: false, galat: "PIN harus angka" }, 400);
      if (!a.h) { // pertama kali: buat PIN (6–8 angka, tidak mudah ditebak)
        const lemah = pinLemah(pin, s.lahir); if (lemah) return json({ ok: false, pinLemah: true, galat: lemah }, 400);
        const c = await catatMasuk(env, request, { ...a, h: await hashPin(env, s.id, pin), v: a.v || 0, t: Date.now() }, s.id, q.pr);
        await kvGabung(r, "portal:akun", { [s.id]: c.akun });
        return json({ ok: true, baru: true, perangkat: c.pr, token: await buatToken(env, r, s.id, c.akun.v) });
      }
      if ((await hashPin(env, s.id, pin)) !== a.h) {
        const { g, jeda } = await salah();
        return json({ ok: false, galat: jeda ? `PIN salah ${g} kali. Tunggu ${teksMenit(jeda)} sebelum mencoba lagi.` : g >= 3 ? "PIN salah. Hati-hati: kalau salah lagi, harus menunggu 1 menit." : `PIN salah. Masih bisa mencoba ${3 - g} kali lagi tanpa menunggu.` }, 403);
      }
      const c = await catatMasuk(env, request, a, s.id, q.pr);
      await kvGabung(r, "portal:akun", { [s.id]: c.akun });
      return json({ ok: true, perangkat: c.pr, gantiPin: !!pinLemah(pin, s.lahir), token: await buatToken(env, r, s.id, a.v || 0) });
    }
    // ── 2. masuk dengan sidik jari ──
    if (q.aksi === "sidikMasuk") {
      const r = q.r; if (!RUANG[r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      const { cdj, tantangan, rp } = bacaClientData(q.clientData, "webauthn.get");
      if (!(await tantanganSah(env, tantangan))) return json({ ok: false, galat: "Waktu habis, coba lagi" }, 401);
      const akun = await kvAkun(r), a = akun[q.siswa];
      const k = a && a.h && (a.sj || []).find((x) => x.id === q.credId);
      if (!k) return json({ ok: false, galat: "Sidik jari belum terdaftar. Masuk dengan PIN lalu aktifkan lagi." }, 401);
      if (k.rp !== rp) return json({ ok: false, galat: "Sidik jari didaftarkan di alamat lain" }, 401);
      const ad = dariB64u(q.authData), sig = dariB64u(q.signature);
      if (!sama(await sha256(enc(rp)), ad.slice(0, 32)) || !(ad[32] & 0x01) || !(ad[32] & 0x04)) return json({ ok: false, galat: "Sidik jari tidak terverifikasi" }, 401);
      const es = Number(k.alg) === -7;
      const kunci = await crypto.subtle.importKey("spki", dariB64u(k.spki), es ? { name: "ECDSA", namedCurve: "P-256" } : { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
      const sah = await crypto.subtle.verify(es ? { name: "ECDSA", hash: "SHA-256" } : { name: "RSASSA-PKCS1-v1_5" }, kunci, es ? derKeMentah(sig) : sig, sambung(ad, await sha256(cdj)));
      if (!sah) return json({ ok: false, galat: "Sidik jari tidak cocok" }, 401);
      const c = await catatMasuk(env, request, a, q.siswa, q.pr); await kvGabung(r, "portal:akun", { [q.siswa]: c.akun }); // riwayat masuk
      return json({ ok: true, perangkat: c.pr, token: await buatToken(env, r, q.siswa, a.v || 0) });
    }
    // ── Akun Uji Coba: hanya admin (Ryan Nugroho) dari aplikasi guru ──
    if (q.aksi === "ujiToken") {
      if (!RUANG[q.r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      if (!(await cekRangkuman(request, q.r))) return json({ ok: false, galat: "Khusus admin dan ustadz yang diberi akses Rangkuman Santri" }, 403);
      const s = (await daftarSantri(q.r)).find((x) => x.uji);
      return json({ ok: true, token: await buatToken(env, q.r, "uji-" + q.r, 0), santri: { id: s.id, nama: s.nama, kelas: s.kelas } });
    }
    // ── Murojaah Guru (25 Des 2026): SEMUA guru yang masuk dengan akun (email) boleh murojaah harian, tantangan, Mushaf Madinah & Sima'an Mandiri.
    //    Akun "guru-<id>": poin, streak & lencana TERSIMPAN (latihan guru sendiri), peringkat hanya di antara guru, tidak masuk klasemen santri; rekaman tidak dikirim ke Drive.
    if (q.aksi === "guruToken") {
      if (!RUANG[q.r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const u = tok.length > 20 ? await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } }).then((x) => (x.ok ? x.json() : null)).catch(() => null) : null;
      const g0 = u ? await guruCari(`auth_user_id=eq.${encodeURIComponent(u.id)}`, q.r) : null, g = g0 ? [g0] : [];
      if (!g || !g[0]) return json({ ok: false, galat: "Masuk dulu dengan akun (email) guru di aplikasi ini. Belum punya akun? Minta admin membuatkannya." }, 403);
      return json({ ok: true, token: await buatToken(env, q.r, "guru-" + g[0].id, 0), nama: g[0].nama });
    }
    if (q.aksi === "ujiWali") { // Portal Wali uji coba (santri contoh, berlaku 3 jam): khusus admin & ustadz yang diberi akses rangkuman
      if (!RUANG[q.r]) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
      if (!(await cekRangkuman(request, q.r))) return json({ ok: false, galat: "Khusus admin dan ustadz yang diberi akses Rangkuman Santri" }, 403);
      const exp = Date.now() + 3 * 3600e3;
      return json({ ok: true, w: `u.${q.r}.${exp}.${await kodeWali(env, "waliuji:" + q.r + ":" + exp)}` });
    }
    // ── selanjutnya wajib sesi ──
    const ses = await sesi(env, request);
    if (!ses) return json({ ok: false, galat: "Sesi habis, silakan masuk lagi", keluar: true }, 401);
    const kvG = ses.uji ? async () => null : kvGabung; // akun uji coba tidak menyimpan apa pun
    const a = ses.akun;
    // Murojaah Guru: akun guru tidak memakai PIN/sidik jari/nama panggilan/avatar santri, tidak mengirim rekaman musabaqah, tidak ikut lomba & Monitor Online santri
    if (ses.guru && ["online", "sidikDaftar", "sidikHapus", "gantiPin", "panggilan", "jk", "avatar", "rekaman", "champDaftar", "duelBuat", "duelMain"].includes(q.aksi)) return json({ ok: true, guru: true });
    if (q.aksi === "online") { // tanda santri sedang membuka portal (dipantau admin di Monitor Online), tiap ±1 menit
      if (ses.uji) return json({ ok: true });
      const s = (await daftarSantri(ses.r)).find((x) => x.id === ses.id);
      await kvGabung("Pa", "online:santri", { [ses.r + ":" + ses.id]: { n: s ? s.nama : "", k: s ? s.kelas : "", r: ses.r, hal: String(q.hal || "").slice(0, 30), t: Date.now() } });
      return json({ ok: true });
    }
    if (q.aksi === "sidikDaftar") {
      const { tantangan, rp } = bacaClientData(q.clientData, "webauthn.create");
      if (!(await tantanganSah(env, tantangan))) return json({ ok: false, galat: "Waktu habis, coba lagi" }, 401);
      const credId = String(q.credId || "").slice(0, 400), spki = String(q.spki || "").slice(0, 1200), alg = Number(q.alg);
      if (!credId || !spki || ![-7, -257].includes(alg)) return json({ ok: false, galat: "Data sidik jari tidak lengkap" }, 400);
      const sj = (a.sj || []).filter((x) => x.id !== credId).slice(-3).concat([{ id: credId, spki, alg, rp, t: Date.now() }]);
      await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, sj } });
      return json({ ok: true });
    }
    if (q.aksi === "sidikHapus") { await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, sj: (a.sj || []).filter((x) => x.id !== q.credId) } }); return json({ ok: true }); }
    if (q.aksi === "gantiPin") {
      if ((await hashPin(env, ses.id, String(q.lama || ""))) !== a.h) return json({ ok: false, galat: "PIN lama salah" }, 403);
      if (!/^\d{6,8}$/.test(String(q.baru || ""))) return json({ ok: false, galat: "PIN baru harus 6 sampai 8 angka" }, 400);
      if (String(q.baru) === String(q.lama)) return json({ ok: false, galat: "PIN baru harus berbeda dari PIN lama" }, 400);
      { const saya = (await daftarSantri(ses.r)).find((x) => x.id === ses.id), lemah = pinLemah(String(q.baru), saya && saya.lahir); if (lemah) return json({ ok: false, galat: lemah }, 400); }
      const v = (a.v || 0) + 1; // semua HP lain otomatis keluar
      const prIni = q.pr && (await perangkatDikenal(env, a, ses.id, q.pr)) ? await hashPr(env, ses.id, String(q.pr)) : null; // perangkat lain wajib tanggal lahir lagi
      await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, h: await hashPin(env, ses.id, String(q.baru)), v, pr: (a.pr || []).filter((x) => x.h === prIni) } });
      return json({ ok: true, token: await buatToken(env, ses.r, ses.id, v) });
    }
    if (q.aksi === "panggilan") { // nama panggilan untuk klasemen, dipilih sekali: kata dari nama lengkap atau potongannya (Danadyaksa → Aksa)
      const pg = kapital(String(q.pg || "").replace(/[^A-Za-z']/g, "")), santri = await daftarSantri(ses.r), saya = santri.find((x) => x.id === ses.id);
      if (!saya) return json({ ok: false, galat: "Data santri tidak ditemukan" }, 404);
      const kataNama = String(saya.nama).replace(/[^A-Za-z' ]/g, " ").trim().split(/\s+/).filter(Boolean), kecil = pg.toLowerCase();
      if (pg.length < 2 || pg.length > 15) return json({ ok: false, galat: "Nama panggilan 2 sampai 15 huruf" }, 400);
      const dariNama = kataNama.some((w) => w.toLowerCase() === kecil || (kecil.length >= 3 && w.toLowerCase().includes(kecil)));
      if (!dariNama) return json({ ok: false, galat: "Nama panggilan harus diambil dari namamu sendiri (satu kata atau potongan katanya)" }, 400);
      if (LAZIM.test(pg) && kataNama.some((w) => !LAZIM.test(w))) return json({ ok: false, galat: `"${pg}" dipakai banyak santri. Pilih kata lain dari namamu supaya teman-teman tahu itu kamu.` }, 400);
      if (ses.uji) return json({ ok: true, pg });
      // kembar di kelas yang sama: yang nama lengkapnya lebih panjang harus memilih panggilan lain
      const akun = await kv(ses.r, "portal:akun"), panjang = (n) => [String(n).trim().split(/\s+/).length, String(n).length];
      const lebihPanjang = (x, y) => { const [a, b] = [panjang(x), panjang(y)]; return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]; };
      const kembar = santri.find((x) => x.id !== ses.id && !x.uji && x.kelas === saya.kelas && String((akun[x.id] || {}).pg || "").toLowerCase() === kecil);
      if (kembar && lebihPanjang(saya.nama, kembar.nama)) return json({ ok: false, galat: `"${pg}" sudah dipakai ${kembar.nama} di kelasmu. Karena namamu lebih panjang, pilih kata lain dari namamu.` }, 409);
      if (kembar) await kvG(ses.r, "portal:akun", { [kembar.id]: { ...akun[kembar.id], pg: "", pgUlang: true } }); // dia diminta memilih ulang saat masuk berikutnya
      await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, pg, pgUlang: false } });
      return json({ ok: true, pg });
    }
    if (q.aksi === "jk") { // Paket A: santri memilih sendiri (untuk Konsultasi BK)
      const jk = q.jk === "P" ? "P" : q.jk === "L" ? "L" : "";
      await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, jk } });
      return json({ ok: true, kontak: await kontak(ses.r, jk) });
    }
    if (q.aksi === "avatar") {
      const N = { j: 16, w: 16, e: 8, m: 6, p: 5, k: 13, b: 12 };
      const av = q.av && typeof q.av === "object" ? Object.fromEntries([["v", 2], ...Object.entries(N).map(([k, n]) => [k, Math.abs(Math.round(+q.av[k] || 0)) % n])]) : null;
      await kvG(ses.r, "portal:akun", { [ses.id]: { ...a, av } });
      return json({ ok: true });
    }
    if (q.aksi === "mutabaah") {
      // hanya hari ini dan 2 hari sebelumnya yang boleh diisi/diubah
      const tgl = String(q.tgl || ""), m = Math.round(+q.m);
      if (![hariIni(), tglMundur(1), tglMundur(2)].includes(tgl) || !(m >= 0 && m < 1073741824)) return json({ ok: false, galat: "Tanggal atau isian tidak sah" }, 400);
      const kunciM = "mutabaah:" + tgl.slice(0, 7), lama = (await kv(ses.r, kunciM))[ses.id] || {};
      await kvG(ses.r, kunciM, { [ses.id]: { ...lama, [tgl.slice(8, 10)]: m } });
      return json({ ok: true });
    }
    if (q.aksi === "murojaah") {
      const atur = await kv(ses.r, "portal:atur");
      if (!ses.uji && !ses.guru && sedangTutup(atur)) return json({ ok: false, galat: "Portal sedang tutup (jam istirahat / belajar). Hasil tidak disimpan." }, 403);
      const juz = Math.round(+q.juz), n = Math.round(+q.n), bnr = Math.round(+q.b), d = Math.round(+q.d), mode = String(q.mode || "").slice(0, 20);
      // gugur = keluar aplikasi 2 kali saat murojaah → tidak dapat poin, tantangan harian juz itu dianggap terpakai
      const gugur = !!q.gugur, keluar = Math.max(0, Math.min(5, Math.round(+q.k || 0)));
      const ulang = mode === "ulang" || mode === "fokus";
      if (!(juz >= 1 && juz <= 30) || !(n >= (ulang ? 1 : 5) && n <= 20) || !(bnr >= 0 && bnr <= n) || (!gugur && !(d >= n * 2))) return json({ ok: false, galat: "Data permainan tidak sah" }, 400);
      const tgl = hariIni(), kunciH = "muroj:h:" + tgl, kh = ses.id + "|" + juz;
      const harian = !!q.harian, h = harian ? await kv(ses.r, kunciH) : {};
      const sudah = harian && h[kh];
      // poin: 10 per benar + bonus cepat (maks 5 per benar); latihan bebas / ulang harian = setengah, maks 50
      const cepat = Math.max(0, Math.min(5, Math.round((n * 15 - d) / n / 2)));
      let p = bnr * 10 + (bnr === n ? 20 : 0) + bnr * cepat;
      const tk = TINGKAT[q.tk] ? q.tk : "sedang"; p = Math.round(p * TINGKAT[tk]); // tingkat kesulitan (src/portal-murojaah.js TINGKAT)
      if (!harian || sudah) p = Math.min(50, Math.round(p / 2));
      if (mode === "ulang") p = Math.min(p, bnr * 5); // ulang ayat: poin kecil, yang dikejar ayatnya kuat
      if (gugur) p = 0;
      const rekap = await kv(ses.r, "muroj:rekap"), rk = rekap[ses.id] || {};
      let s = rk.s || 0, th = rk.th || "";
      if (harian && !sudah && !gugur && th !== tgl) { s = th === tglMundur(1) ? s + 1 : 1; th = tgl; }
      const jz = { ...(rk.jz || {}) }; jz[juz] = (+jz[juz] || 0) + p;
      // juz tuntas (Perjalanan 30 Juz): nilai ≥ 70% dari 10 soal, tanpa gugur
      const lj = [...(rk.lj || [])]; const tuntasBaru = mode !== "ujian" && !gugur && n >= 10 && bnr / n >= 0.7 && !lj.includes(juz); if (tuntasBaru) lj.push(juz);
      // Ujian Hafalan (gabungan 1/5/10/15/20/25/30 juz): simpan nilai terbaik per cakupan
      const uj = { ...(rk.uj || {}) }, rg = String(q.rentang || "");
      if (mode === "ujian" && !gugur && /^(1|5|10|15|20|25|30)[mn]$/.test(rg)) uj[rg] = Math.max(+uj[rg] || 0, Math.round((bnr / n) * 100));
      const baru = { ...rk, uj, p: (rk.p || 0) + p, m: (rk.m || 0) + 1, b: (rk.b || 0) + bnr, n: (rk.n || 0) + n, s, th, jz, lj, kk: (rk.kk || 0) + keluar, sp: (rk.sp || 0) + (!gugur && bnr === n ? 1 : 0), sm: Math.max(rk.sm || 0, s), t: Date.now() };
      await kvG(ses.r, "muroj:rekap", { [ses.id]: baru });
      if (harian && !sudah) await kvG(ses.r, kunciH, { [kh]: { p, b: bnr, n, d, mode, tk, k: keluar, g: gugur ? 1 : 0, t: Date.now() } });
      let peta = null;
      if (!gugur && Array.isArray(q.ay) && q.ay.length) { const pk = await kv(ses.r, "muroj:peta"), pb = perbaruiPeta(pk[ses.id], q.ay, tgl); await kvG(ses.r, "muroj:peta", { [ses.id]: pb }); peta = petaSantri(pb, tgl); }
      return json({ ok: true, poin: p, harianBaru: harian && !sudah, total: baru.p, streak: s, lj, tuntasBaru, gugur, uj, peta });
    }
    if (q.aksi === "rekaman") {
      const santri = (await daftarSesi(ses)).find((x) => x.id === ses.id) || { nama: "Santri", kelas: "" };
      const h = await kirimRekaman(env, { ses, santri, q, kv, kvG, sb, hari: hariIni() });
      return json(h, h.status || 200);
    }
    if (q.aksi === "dengar") { // Penyimak Al Umm: potongan suara (WAV 16 kHz) → teks Arab. Dipakai bila penyimak bawaan Chrome gagal/tidak ada.
      const a = String(q.a || ""); if (a.length < 2000 || a.length > 700000) return json({ ok: false, galat: "Potongan suara tidak sah" }, 400);
      const teks = await dengarSuara(env, a);
      return json({ ok: true, teks });
    }
    if (q.aksi === "setorSuara") { // Setor Suara (latihan pengenal suara): poin klasemen kecil + rekaman disimpan untuk admin
      const atur = await kv(ses.r, "portal:atur");
      if (!ses.uji && !ses.guru && sedangTutup(atur)) return json({ ok: false, galat: "Portal sedang tutup. Hasil tidak disimpan." }, 403);
      const juz = Math.round(+q.juz), n = Math.round(+q.n), b = Math.round(+q.b), t = Math.round(+q.t), d = Math.round(+q.d);
      if (!(juz >= 1 && juz <= 30) || !(n >= 1 && n <= 286) || !(t >= 1 && t <= 20000) || !(b >= 0 && b <= t) || !(d >= n)) return json({ ok: false, galat: "Data setoran tidak sah" }, 400); // minimal 1 detik per ayat (Juz 30 banyak ayat pendek)
      const tgl = hariIni(), kunciH = "muroj:h:" + tgl, h = await kv(ses.r, kunciH);
      const ke = Object.keys(h).filter((k) => { const x = k.split("|"); return x[0] === ses.id && (x[2] || "")[0] === "s"; }).length; // setoran berpoin hari ini
      // poin: sampai 4 per ayat sesuai ketepatan + 10 bila ≥ 90%; maks 3 setoran berpoin per hari
      const persen = b / t, p = ke >= 3 || ses.uji ? 0 : Math.min(50, Math.round(persen * n * 4) + (persen >= 0.9 ? 10 : 0));
      if (p > 0) {
        const spLama = await kv(ses.r, "muroj:setorpoin"); // dibaca SEBELUM catatan harian ditulis (lihat setorPoin)
        const rekap = await kv(ses.r, "muroj:rekap"), rk = rekap[ses.id] || {}, jz = { ...(rk.jz || {}) }; jz[juz] = (+jz[juz] || 0) + p;
        await kvG(ses.r, "muroj:rekap", { [ses.id]: { ...rk, p: (rk.p || 0) + p, jz, t: Date.now() } });
        await kvG(ses.r, kunciH, { [ses.id + "|" + juz + "|s" + Date.now().toString(36)]: { p, b, n: t, d, mode: "setor", t: Date.now() } });
        if (spLama._awal) { const o = spLama[ses.id] || { p: 0, jz: {} }; await kvG(ses.r, "muroj:setorpoin", { [ses.id]: { p: (+o.p || 0) + p, jz: { ...(o.jz || {}), [juz]: (+(o.jz || {})[juz] || 0) + p } } }); }
      }
      if (q.data && !ses.uji) { const s = (await daftarSantri(ses.r)).find((x) => x.id === ses.id); if (s) ctx.waitUntil(simpanSetorDiam(env, { ses, santri: s, q, kv, kvG, sb, hari: tgl })); }
      return json({ ok: true, poin: p, batas: ke >= 3 });
    }
    if (q.aksi === "champDaftar") {
      const s = (await daftarSesi(ses)).find((x) => x.id === ses.id); if (!s) return json({ ok: false, galat: "Data santri tidak ditemukan" });
      const d = await champDaftar(env, ses, s, String(q.l || ""), hariIni()); return json(d, d.ok ? 200 : 400);
    }
    if (q.aksi === "ziyadah" || q.aksi === "targetZiyadah") { // Ziyadah (hafalan baru) tidak memberi poin klasemen: hanya catatan & target harian
      const pk = await kv(ses.r, "muroj:peta"), tgl = hariIni();
      let pb;
      if (q.aksi === "targetZiyadah") { const tz = Math.round(+q.tz); if (![1, 2, 3, 5, 7, 10].includes(tz)) return json({ ok: false, galat: "Target tidak sah" }, 400); pb = { ...(pk[ses.id] || {}), tz }; }
      else { pb = catatZiyadah(pk[ses.id], q, tgl); if (!pb) return json({ ok: false, galat: "Data ayat tidak sah" }, 400); }
      await kvG(ses.r, "muroj:peta", { [ses.id]: pb });
      return json({ ok: true, peta: petaSantri(pb, tgl) });
    }
    const o = await obaPost(q, { ses, kv, kvSatu, simpananCf, kvG, daftarSantri: (r) => daftarSesi(ses, r), hariIni, json }); if (o) return o; // OBA (functions/_oba.js)
    const ak = await akdPost(q, { ses, kv, kvG, daftarSantri: (r) => daftarSesi(ses, r), hariIni, json, simpananCf, rahasia: rahasia(env) }); if (ak) return ak; // Akademik (functions/_akademik.js)
    const ks2 = await kartuPost(q, { ses, kvSatu, kvG, json }); if (ks2) return ks2; // Kartu Surat (functions/_kartu-surat.js)
    const tt2 = await tantangPost(q, { ses, kvSatu, kvG, daftarSantri, hariIni, json, rahasia: rahasia(env) }); if (tt2) return tt2; // Tantang Teman (functions/_tantang.js)
    const f = await fiturPost(q, { ses, kv, kvGabung: kvG, daftarSantri: (r) => daftarSesi(ses, r), json }); if (f) return f;
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return jawabGalat(e); }
}

// ── Penyimak Al Umm: Workers AI Whisper (bila binding AI terpasang), cadangan Gemini (GEMINI_KEY) ──
async function dengarSuara(env, b64) {
  if (env.AI) {
    try {
      const r = await env.AI.run("@cf/openai/whisper-large-v3-turbo", { audio: b64, language: "ar", task: "transcribe", vad_filter: true, condition_on_previous_text: false, initial_prompt: "تلاوة القرآن الكريم" });
      const t = (r && (r.text || (r.transcription_info && r.transcription_info.text))) || "";
      return String(t).trim();
    } catch (e) { if (!env.GEMINI_KEY) throw new Error("Penyimak Al Umm gagal: " + e.message); }
  }
  if (!env.GEMINI_KEY) throw new Error("Penyimak Al Umm belum aktif (Workers AI belum dipasang)");
  const MODEL = (env.GEMINI_MODEL ? [env.GEMINI_MODEL] : []).concat(["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3-flash", "gemini-2.5-flash"]);
  let galat = "";
  for (const m of MODEL) {
    const panggil = (pikir) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Tuliskan persis bacaan Al-Qur'an berbahasa Arab yang terdengar dalam rekaman ini, kata demi kata, apa adanya termasuk bila keliru. Jangan menambah, membetulkan, atau melengkapi ayat. Bila tidak ada bacaan, kembalikan teks kosong. Keluarkan hanya teks Arab." }, { inline_data: { mime_type: "audio/wav", data: b64 } }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 400, ...(pikir ? { thinkingConfig: /^gemini-2/.test(m) ? { thinkingBudget: 0 } : { thinkingLevel: "minimal" } } : {}) } }) });
    let r = await panggil(true), j = await r.json().catch(() => ({}));
    if (r.status === 400 && /think/i.test(JSON.stringify(j))) { r = await panggil(false); j = await r.json().catch(() => ({})); }
    if (r.ok) return ((j.candidates || [])[0]?.content?.parts || []).map((x) => x.text || "").join("").replace(/[^\u0600-\u06FF\u0750-\u077F\s]/g, " ").replace(/\s+/g, " ").trim();
    galat = (j.error && j.error.message) || r.status;
  }
  throw new Error("Penyimak Al Umm sibuk: " + galat);
}
