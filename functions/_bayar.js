// ============================================================
//  PEMBAYARAN WALI (SPP & uang saku) — Putra dulu (ruang Pa)
//  kv "bayar:atur"  { rekening: { spp: {bank,nomor,nama}, saku: {...} }, spp: { bawaan, santri: { <id>: nominal } }, mulai: "2026-07" }
//  kv "bayar:kirim" { <idAcak>: { s, nama, kelas, jenis: "spp"|"saku", bulan: ["2026-12"], nominal, tgl, pengirim, catatan, bukti,
//                    t, status: "tunggu"|"terima"|"tolak", alasan, oleh, tk, kuitansi, kas } }
//  Wali mengirim lewat server (token + PIN). Bendahara/Admin mengonfirmasi di aplikasi (menu Pembayaran Wali) →
//  otomatis tercatat di Kas Bendahara + kuitansi bernomor dengan QR (cek keaslian: /kuitansi?id=<idAcak>).
// ============================================================
import { sb, kvAmbil, kvGabung, SB, ANON, RUANG } from "./_wali.js";
// Tiap jenjang punya rekening & bendahara sendiri (kv "bayar:*" per ruang). Isian awal rekening hanya untuk Putra (dari PSB).
const KOSONG = { bank: "", nomor: "", nama: "" };
const bawaanRuang = (r) => (r === "Pa" ? ATUR_BAWAAN : { rekening: { spp: KOSONG, saku: KOSONG }, spp: { bawaan: 0, santri: {} }, mulai: "" });
export const ATUR_BAWAAN = { rekening: { spp: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" }, saku: { bank: "BSI", nomor: "7004378037", nama: "EVI AGUSTINA RAHAYU" } }, spp: { bawaan: 850000, santri: {} }, mulai: "" };
const BLN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const acak = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
export async function aturBayar(r = RUANG) {
  const a = await kvAmbil("bayar:atur", r), B = bawaanRuang(r);
  return { rekening: { ...B.rekening, ...(a.rekening || {}) }, spp: { ...B.spp, ...(a.spp || {}) }, mulai: a.mulai || "" };
}
// bulan tahun ajaran berjalan (Juli–Juni), WITA
function bulanTa(hari) { const y = +hari.slice(0, 4), m = +hari.slice(5, 7), a = m >= 7 ? y : y - 1; return [...Array(12)].map((_, i) => { const mm = ((6 + i) % 12) + 1, yy = mm >= 7 ? a : a + 1; return `${yy}-${String(mm).padStart(2, "0")}`; }); }
export async function dataBayar(s, hari, r = RUANG) {
  const [atur, kirim, manual] = await Promise.all([aturBayar(r), kvAmbil("bayar:kirim", r), kvAmbil("bayar:manual", r)]);
  const milik = Object.entries(kirim).filter(([, v]) => v && v.s === s.id).map(([id, v]) => ({ id, ...v, bukti: undefined, adaBukti: !!v.bukti })).sort((a, b) => b.t - a.t);
  const status = {}; milik.filter((k) => k.jenis === "spp" && k.status !== "tolak").forEach((k) => (k.bulan || []).forEach((b) => { if (status[b] !== "lunas") status[b] = k.status === "terima" ? "lunas" : "tunggu"; }));
  for (const k of Object.keys(manual)) { const [sid, b] = k.split("|"); if (sid === s.id && manual[k]) status[b] = "lunas"; } // lunas tunai/sebelumnya (ditandai bendahara)
  // sebelum bendahara mengatur "mulai dicatat", bulan tanpa bukti ditampilkan netral (bukan "belum"), supaya pembayaran tunai lama tidak tampak menunggak
  const kini = hari.slice(0, 7), bulan = bulanTa(hari).filter((b) => !atur.mulai || b >= atur.mulai).map((b) => ({ b, st: status[b] || (b <= kini && atur.mulai ? "belum" : "nanti") }));
  return { rekening: atur.rekening, dicatat: !!atur.mulai, nominalSpp: +((atur.spp.santri || {})[s.id] || atur.spp.bawaan) || 0, bulan, kirim: milik.slice(0, 30) };
}
// simpan foto bukti: Google Drive (folder "Kas Bendahara SPP" lewat skrip Arsip) → cadangan penyimpanan aplikasi
async function simpanBukti(env, bytes, nama, mime, tgl, ket, r = RUANG) {
  if (r === "Pa") try { // folder Drive "Kas Bendahara SPP" milik Putra
    const [row] = (await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai")) || [];
    const url = row && row.nilai && row.nilai.url;
    if (url && env.ARSIP_KUNCI) {
      let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      const rs = await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "botKas", kunci: env.ARSIP_KUNCI, nama, mime, data: btoa(bin), jalur: [tgl.slice(0, 4), `${tgl.slice(5, 7)} ${BLN[+tgl.slice(5, 7) - 1]}`], ket }) });
      const j = await rs.json().catch(() => ({}));
      if (j.ok && j.url) return j.url;
    }
  } catch (e) { /* lanjut ke cadangan */ }
  const jalur = `wali-bayar/${r === "Pa" ? "" : r + "/"}${tgl.slice(0, 7)}/${acak(16)}.jpg`;
  const up = await fetch(`${SB}/storage/v1/object/foto/${jalur}`, { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": mime, "x-upsert": "true" }, body: bytes });
  if (!up.ok) throw new Error("Foto bukti belum bisa disimpan (" + up.status + "). Coba lagi.");
  return `${SB}/storage/v1/object/public/foto/${jalur}`;
}
const rp = (n) => "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
async function kabariBendahara(env, teks, r = RUANG) {
  if (!env.TG_TOKEN || r !== "Pa") return; // bot Telegram Kas baru untuk Putra
  try {
    const kv = await kvAmbil("kas:telegram"), chat = Object.keys(kv).filter((k) => k.startsWith("c:")).map((k) => k.slice(2));
    await Promise.all(chat.map((c) => fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: c, text: teks, parse_mode: "HTML", disable_web_page_preview: true }) }).catch(() => {})));
  } catch (e) {}
}
export async function kirimBayar(env, s, q, hari, ctx, r = RUANG) {
  const jenis = q.jenis === "saku" ? "saku" : "spp", nominal = Math.round(+q.nominal || 0);
  if (nominal < 10000 || nominal > 50000000) throw new Error("Nominal transfer tidak wajar. Periksa lagi.");
  const tgl = /^\d{4}-\d{2}-\d{2}$/.test(q.tgl || "") && q.tgl <= hari ? q.tgl : hari;
  const bulan = jenis === "spp" ? [...new Set((Array.isArray(q.bulan) ? q.bulan : []).filter((b) => /^\d{4}-\d{2}$/.test(b)))].slice(0, 12).sort() : [];
  if (jenis === "spp" && !bulan.length) throw new Error("Pilih bulan SPP yang dibayar.");
  const m = String(q.foto || "").match(/^data:(image\/(jpeg|png|webp));base64,(.+)$/);
  if (!m) throw new Error("Lampirkan foto bukti transfer.");
  const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
  if (bytes.length > 2.5e6) throw new Error("Foto terlalu besar. Coba foto ulang.");
  // cegah kiriman ganda dalam 2 menit
  const [kirim, atur] = await Promise.all([kvAmbil("bayar:kirim", r), aturBayar(r)]);
  if (!(atur.rekening[jenis] || {}).nomor) throw new Error("Rekening " + (jenis === "spp" ? "SPP" : "uang saku") + " jenjang ini belum diatur sekolah. Hubungi admin.");
  if (Object.values(kirim).some((v) => v && v.s === s.id && v.nominal === nominal && v.jenis === jenis && Date.now() - v.t < 120000)) throw new Error("Bukti yang sama baru saja terkirim.");
  const label = jenis === "spp" ? "SPP " + bulan.map((b) => BLN[+b.slice(5) - 1] + " " + b.slice(0, 4)).join(", ") : "Uang Saku";
  const bukti = await simpanBukti(env, bytes, `Wali ${s.nama} - ${label} - ${tgl}.jpg`.replace(/[\\/:*?"<>|]/g, "-"), m[1], tgl, `Dikirim wali lewat Portal Wali: ${s.nama} (${s.kelas}) ${rp(nominal)} — ${label}`, r);
  const id = acak(12);
  await kvGabung("bayar:kirim", { [id]: { s: s.id, nama: s.nama, kelas: s.kelas, jenis, bulan, nominal, tgl, pengirim: String(q.pengirim || "").slice(0, 60), catatan: String(q.catatan || "").slice(0, 200), bukti, t: Date.now(), status: "tunggu" } }, r);
  const p = kabariBendahara(env, `💳 <b>Bukti transfer dari wali</b>\n${s.nama} (${s.kelas})\n${label}\n<b>${rp(nominal)}</b> · ${tgl}${q.pengirim ? "\nPengirim: " + String(q.pengirim).slice(0, 60) : ""}\n\nKonfirmasi di aplikasi: menu Pembayaran Wali.`, r);
  if (ctx && ctx.waitUntil) ctx.waitUntil(p); else await p;
  return id;
}
// cek keaslian kuitansi (publik, tanpa data pribadi lengkap)
export async function cekKuitansi(id, r = RUANG) {
  const k = (await kvAmbil("bayar:kirim", r))[id];
  if (!k || k.status !== "terima") return { ok: true, sah: false };
  const sam = String(k.nama).split(/\s+/).map((x, i) => (i === 0 ? x : x[0] + ".")).join(" ");
  return { ok: true, sah: true, nomor: k.kuitansi, nama: sam, kelas: k.kelas, jenis: k.jenis, bulan: k.bulan, nominal: k.nominal, tgl: k.tgl, tk: k.tk, oleh: k.oleh };
}
