// ============================================================
//  NASYID AL-UMM — diputar di Portal Santri (hanya didengar, tanpa tombol unduh)
//  Berkas audio: Google Drive "Arsip PKBM/11 Portal Santri/Nasyid Al-Umm" (diunggah admin dari aplikasi utama).
//  Daftar: kv "nasyid:daftar" (ruang Pa, berlaku semua jenjang) { <fileId>: { judul, ket, urut, d, t, sembunyi } }
//  GET  /api/nasyid            → daftar nasyid yang tampil
//  GET  /api/nasyid?f=<fileId> → suara (diambil dari Drive lewat skrip Arsip PKBM aksi nasyidAmbil, lalu disimpan
//                                 di cache Cloudflare 30 hari — Drive hanya dibuka sekali per berkas, bisa digeser/seek)
//  POST /api/nasyid (admin)    → { aksi: "simpan", id, judul, ket, urut, d } · { aksi: "hapus", id } · { aksi: "sembunyi", id, v }
// ============================================================
import { sb, json, cekAdmin, kvAmbil, kvGabung } from "../_wali.js";

const KUNCI = "nasyid:daftar", RUANG = "Pa";
const daftarTampil = (d) => Object.entries(d || {}).filter(([, x]) => x && !x.sembunyi && x.judul)
  .map(([id, x]) => ({ id, judul: x.judul, ket: x.ket || "", d: x.d || 0 })).sort((a, b) => ((d[a.id].urut || 0) - (d[b.id].urut || 0)) || String(a.judul).localeCompare(b.judul));

export async function onRequestGet({ request, env, waitUntil }) {
  const u = new URL(request.url), f = u.searchParams.get("f");
  if (!f) {
    const d = await kvAmbil(KUNCI, RUANG).catch(() => ({}));
    const semua = u.searchParams.get("semua") === "1" && (await cekAdmin(request));
    return json({ ok: true, daftar: semua ? Object.entries(d).filter(([, x]) => x).map(([id, x]) => ({ id, ...x })) : daftarTampil(d) });
  }
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(f)) return new Response("Tidak ditemukan", { status: 404 });
  // simpanan Cloudflare: kunci tanpa Range supaya satu salinan melayani semua permintaan potongan
  const c = caches.default, kunci = new Request(`https://cache.nasyid/v1/${f}`);
  let ada = await c.match(kunci, { ignoreMethod: true });
  if (!ada) {
    const d = await kvAmbil(KUNCI, RUANG).catch(() => ({}));
    if (!d[f] || d[f].sembunyi) return new Response("Tidak ditemukan", { status: 404 });
    if (!env.ARSIP_KUNCI) return new Response("Penyimpanan belum disambungkan", { status: 503 });
    const [row] = (await sb("kuliah_pengaturan?kunci=eq.bosp:arsip-drive&ruang_id=eq.*&select=nilai", {}, RUANG).catch(() => [])) || [];
    const url = row && row.nilai && row.nilai.url; if (!url) return new Response("Arsip belum disambungkan", { status: 503 });
    const j = await (await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ aksi: "nasyidAmbil", kunci: env.ARSIP_KUNCI, id: f }) })).json().catch(() => ({ ok: false }));
    if (!j.ok || !j.data) return new Response(j.galat === "Aksi tidak dikenal" ? "Skrip Arsip PKBM belum diperbarui (aksi nasyidAmbil)" : "Gagal memuat nasyid", { status: 502 });
    const bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const res = new Response(u8, { headers: { "Content-Type": j.mime || "audio/mp4", "Content-Length": String(u8.length), "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=2592000", "Content-Disposition": "inline" } });
    await c.put(kunci, res.clone());
    ada = (await c.match(kunci)) || res;
  }
  // dukung Range (geser posisi lagu) dari salinan di cache
  const rg = request.headers.get("Range"), buf = await ada.arrayBuffer(), n = buf.byteLength, tipe = ada.headers.get("Content-Type") || "audio/mp4";
  const kepala = { "Content-Type": tipe, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=86400", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff" };
  const m = rg && /bytes=(\d*)-(\d*)/.exec(rg);
  if (m) {
    let a = m[1] === "" ? Math.max(0, n - (+m[2] || 0)) : +m[1], b = m[1] !== "" && m[2] !== "" ? Math.min(+m[2], n - 1) : n - 1;
    if (a >= n || a > b) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
    return new Response(buf.slice(a, b + 1), { status: 206, headers: { ...kepala, "Content-Range": `bytes ${a}-${b}/${n}`, "Content-Length": String(b - a + 1) } });
  }
  return new Response(buf, { headers: { ...kepala, "Content-Length": String(n) } });
}

export async function onRequestPost({ request }) {
  if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 403);
  const q = await request.json().catch(() => ({})), id = String(q.id || "");
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(id)) return json({ ok: false, galat: "Berkas tidak sah" }, 400);
  const teks = (s, n) => String(s || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  let isi;
  if (q.aksi === "simpan") {
    const judul = teks(q.judul, 80); if (!judul) return json({ ok: false, galat: "Judul nasyid wajib diisi" }, 400);
    const lama = (await kvAmbil(KUNCI, RUANG))[id] || {};
    isi = { ...lama, judul, ket: teks(q.ket, 120), urut: Math.round(+q.urut || lama.urut || Date.now() / 1000), d: Math.round(+q.d || lama.d || 0), t: lama.t || Date.now() };
  } else if (q.aksi === "sembunyi") {
    const lama = (await kvAmbil(KUNCI, RUANG))[id]; if (!lama) return json({ ok: false, galat: "Nasyid tidak ditemukan" }, 404);
    isi = { ...lama, sembunyi: !!q.v };
  } else if (q.aksi === "hapus") isi = null; // dari daftar saja; berkas tetap di Google Drive
  else return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  const d = await kvGabung(KUNCI, { [id]: isi }, RUANG);
  return json({ ok: true, daftar: Object.entries(d || {}).filter(([, x]) => x).map(([k, x]) => ({ id: k, ...x })) });
}
