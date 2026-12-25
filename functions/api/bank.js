// ============================================================
//  BANK SOAL SATU PINTU — /api/bank (aplikasi guru, wajib sesi akun guru) · lihat functions/_bank.js
//  GET  ?b=bank                 → { bank:{A,B,C}, paket, saya }
//  GET  ?b=hasil&p=<pid>        → hasil tryout/ujian satu paket
//  GET  ?b=olimpiade            → soal Olimpiade Portal lama (kv "olimpiade:soal" tiap ruang) untuk dipindahkan ke bank
//  POST { aksi:"simpan", soal:[…] }      → tambah/ubah (soal milik orang lain hanya bisa diubah admin)
//  GET  ?b=pack&k=B12                   → isi satu bagian Pack Soal OBA (functions/_pack.js) · POST { aksi:"packAktif", jj, pack } (admin)
//  POST { aksi:"hapus", ids:[[jj,id]] }  → hapus (milik sendiri / admin)
//  POST { aksi:"paket", p:{…} }          → simpan paket tryout/ujian OBA
//  POST { aksi:"hapusPaket", pid }       → hapus paket + hasilnya
//  POST { aksi:"hapusHasil", pid, k }    → izinkan santri mengulang (hapus satu hasil)
//  POST { aksi:"masmu", m, jjLama } / { aksi:"hapusMasmu", jj, id } → materi Fahmul Masmu' (rekaman, naskah, soal pemahaman)
//  POST { aksi:"hiwar", h, jjLama } / { aksi:"hapusHiwar", jj, id } → teks hiwar (percakapan dua tokoh)
//  Akademik Portal Santri (functions/_akademik.js): GET ?b=hasil&akd=1 · POST paket/hapusPaket/hapusHasil dengan akd:1 → paket tryout Akademik
//  POST { aksi:"akdAtur", atur }       → pengaturan menu Akademik (buka/tutup kartu per jenjang, tanggal TKA, bahan belajar)
// ============================================================
import { sb, json, SB, ANON, kvAmbil, kvGabung, NAMA_RUANG } from "../_wali.js";
import { PUSAT, JJ, kunciBank, KUNCI_PAKET, kunciHasil, bersihSoal, TAHAP, kunciMasmu, bersihMasmu, kunciHiwar, bersihHiwar, LEVEL_OBA } from "../_bank.js";
import { KUNCI_PACK, kunciKode, kunciSoal, bagianId, packAktif, rapiPack, ringkasBagian } from "../_pack.js";
import { KUNCI_AKD_ATUR, KUNCI_AKD_PAKET, kunciAkdHasil, bersihAtur, KARTU, MAPEL, LEVEL_OL } from "../_akademik.js";

async function guruDariToken(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return null;
  const u = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  if (!u || !u.id) return null;
  const g = await sb(`guru?select=id,nama,status_aktif&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []);
  const x = g && g[0];
  if (!x || x.status_aktif === false) return null;
  return { id: String(x.id), nama: x.nama || "", admin: /ryan\s*nugroho/i.test(x.nama || "") };
}
const bank = (jj) => kvAmbil(kunciBank(jj), PUSAT);
// daftar isi pack diperbarui setiap soal pack disimpan / dihapus
const segarIndeks = async (kunci, id, isi) => { const b = bagianId(id); if (b) await kvGabung(KUNCI_PACK, { [b.kode]: ringkasBagian(isi) }, PUSAT); };
const bersihT = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").trim().slice(0, n);
const waktu = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : ""; };

export async function onRequestGet({ request }) {
  const g = await guruDariToken(request);
  if (!g) return json({ ok: false, galat: "Sesi akun guru tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)." }, 401);
  const u = new URL(request.url), b = u.searchParams.get("b");
  try {
    if (b === "bank") {
      const [pack, A, B, C, paket, mA, mB, mC, hA, hB, hC, akdPaket, akdAtur] = await Promise.all([kvAmbil(KUNCI_PACK, PUSAT), bank("A"), bank("B"), bank("C"), kvAmbil(KUNCI_PAKET, PUSAT), ...["A", "B", "C"].map((jj) => kvAmbil(kunciMasmu(jj), PUSAT)), ...["A", "B", "C"].map((jj) => kvAmbil(kunciHiwar(jj), PUSAT)), kvAmbil(KUNCI_AKD_PAKET, PUSAT), kvAmbil(KUNCI_AKD_ATUR, PUSAT)]);
      // jumlah peserta per paket (tanpa mengunduh semua hasil): hanya paket 60 hari terakhir
      const hitung = (pk, kh) => Promise.all(Object.entries(pk || {}).filter(([, p]) => p && (p.t || 0) > Date.now() - 60 * 864e5).map(([pid]) => kvAmbil(kh(pid), PUSAT).then((h) => [pid, Object.values(h || {}).filter((x) => x && x.t).length]).catch(() => [pid, 0])));
      const [jml, jmlAkd] = await Promise.all([hitung(paket, kunciHasil), hitung(akdPaket, kunciAkdHasil)]);
      return json({ ok: true, pack: pack || {}, bank: { A, B, C }, masmu: { A: mA, B: mB, C: mC }, hiwar: { A: hA, B: hB, C: hC }, paket: paket || {}, peserta: Object.fromEntries(jml), saya: g, tahap: TAHAP,
        akd: { paket: akdPaket || {}, peserta: Object.fromEntries(jmlAkd), atur: bersihAtur(akdAtur), kartu: Object.fromEntries(Object.entries(KARTU).map(([k, v]) => [k, { n: v.n, gaya: v.gaya || "", mapel: { A: v.mapel("A"), B: v.mapel("B"), C: v.mapel("C") } }])), mapel: Object.fromEntries(Object.entries(MAPEL).map(([k, [n, re]]) => [k, { n, re: re.source }])), level: LEVEL_OL } });
    }
    if (b === "pack") { // isi satu bagian pack, mis. k=B12
      const k = kunciKode(u.searchParams.get("k")); if (!k) return json({ ok: false, galat: "Pack tidak dikenal" }, 400);
      return json({ ok: true, soal: await kvAmbil(k, PUSAT) });
    }
    if (b === "hasil") {
      const pid = String(u.searchParams.get("p") || ""); if (!pid) return json({ ok: false, galat: "Paket tidak dikenal" }, 400);
      return json({ ok: true, hasil: await kvAmbil(u.searchParams.get("akd") ? kunciAkdHasil(pid) : kunciHasil(pid), PUSAT) });
    }
    if (b === "olimpiade") {
      const isi = await Promise.all(Object.keys(NAMA_RUANG).map((r) => kvAmbil("olimpiade:soal", r).then((x) => [r, x || {}]).catch(() => [r, {}])));
      return json({ ok: true, olimpiade: Object.fromEntries(isi) });
    }
    return json({ ok: false, galat: "Permintaan tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}

export async function onRequestPost({ request }) {
  let q; try { q = await request.json(); } catch (e) { return json({ ok: false, galat: "Permintaan tidak sah" }, 400); }
  const g = await guruDariToken(request);
  if (!g) return json({ ok: false, galat: "Sesi akun guru tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)." }, 401);
  try {
    if (q.aksi === "simpan") {
      const masuk = (Array.isArray(q.soal) ? q.soal : []).slice(0, 400).map(bersihSoal).filter(Boolean).map(rapiPack);
      if (!masuk.length) return json({ ok: false, galat: "Tidak ada soal yang sah. Periksa pertanyaan, pilihan (minimal 2, tidak boleh sama) dan kunci jawaban." }, 400);
      const perKunci = {}; masuk.forEach((s) => { const k = kunciSoal(s.jj, s.id); (perKunci[k] = perKunci[k] || []).push(s); });
      let tolak = 0, simpan = 0;
      for (const [kunci, daftar] of Object.entries(perKunci)) {
        const jj = daftar[0].jj, lama = await kvAmbil(kunci, PUSAT), isi = {};
        for (const s of daftar) {
          const jlAsal = q.pindah && !bagianId(s.id) && JJ[q.pindah[s.id]] && q.pindah[s.id] !== jj ? q.pindah[s.id] : null;
          const l = lama[s.id] || (jlAsal ? (await bank(jlAsal))[s.id] : null); // pindah jenjang: pemilik tetap pemilik asal
          if (l && l.og && l.og !== g.id && !g.admin) { tolak++; continue; }
          isi[s.id] = { ...s, og: l ? l.og || g.id : g.id, oleh: l ? l.oleh || g.nama : g.nama, t: Date.now(), ...(l ? { ub: g.nama } : {}) };
          simpan++;
        }
        // pindah jenjang: hapus salinan lama di jenjang lain
        for (const s of daftar) for (const jl of Object.keys(JJ)) if (jl !== jj && !bagianId(s.id) && q.pindah && q.pindah[s.id] === jl && isi[s.id]) {
          const asal = (await bank(jl))[s.id]; // hanya pemilik soal / admin yang boleh memindahkan
          if (asal && (g.admin || !asal.og || asal.og === g.id)) await kvGabung(kunciBank(jl), { [s.id]: null }, PUSAT);
        }
        if (Object.keys(isi).length) { await kvGabung(kunci, isi, PUSAT); await segarIndeks(kunci, daftar[0].id, { ...lama, ...isi }); }
      }
      return json({ ok: true, simpan, tolak });
    }
    if (q.aksi === "hiwar" || q.aksi === "hapusHiwar") { // Hiwar: teks percakapan dua tokoh
      if (q.aksi === "hapusHiwar") {
        const jj = JJ[q.jj] ? q.jj : null, id = String(q.id || ""); if (!jj) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
        const l = (await kvAmbil(kunciHiwar(jj), PUSAT))[id]; if (!l) return json({ ok: true });
        if (l.og && l.og !== g.id && !g.admin) return json({ ok: false, galat: "Hiwar ini dibuat guru lain" }, 403);
        await kvGabung(kunciHiwar(jj), { [id]: null }, PUSAT); return json({ ok: true });
      }
      const h = bersihHiwar(q.h); if (!h) return json({ ok: false, galat: "Lengkapi judul dan minimal 2 baris percakapan (A dan B) berhuruf Arab" }, 400);
      const jjLama = JJ[q.jjLama] ? q.jjLama : h.jj, l = (await kvAmbil(kunciHiwar(jjLama), PUSAT))[h.id];
      if (l && l.og && l.og !== g.id && !g.admin) return json({ ok: false, galat: "Hiwar ini dibuat guru lain" }, 403);
      await kvGabung(kunciHiwar(h.jj), { [h.id]: { ...h, og: l ? l.og || g.id : g.id, oleh: l ? l.oleh || g.nama : g.nama, t: l ? l.t || Date.now() : Date.now(), ...(l ? { ub: g.nama } : {}) } }, PUSAT);
      if (l && jjLama !== h.jj) await kvGabung(kunciHiwar(jjLama), { [h.id]: null }, PUSAT);
      return json({ ok: true, id: h.id });
    }
    if (q.aksi === "masmu" || q.aksi === "hapusMasmu") { // Fahmul Masmu': materi rekaman + naskah + soal pemahaman
      if (q.aksi === "hapusMasmu") {
        const jj = JJ[q.jj] ? q.jj : null, id = String(q.id || ""); if (!jj) return json({ ok: false, galat: "Jenjang tidak dikenal" }, 400);
        const l = (await kvAmbil(kunciMasmu(jj), PUSAT))[id]; if (!l) return json({ ok: true });
        if (l.og && l.og !== g.id && !g.admin) return json({ ok: false, galat: "Materi ini dibuat guru lain" }, 403);
        await kvGabung(kunciMasmu(jj), { [id]: null }, PUSAT); return json({ ok: true });
      }
      const m = bersihMasmu(q.m); if (!m) return json({ ok: false, galat: "Lengkapi judul, rekaman (tautan https) dan naskah Arab" }, 400);
      const jjLama = JJ[q.jjLama] ? q.jjLama : m.jj, l = (await kvAmbil(kunciMasmu(jjLama), PUSAT))[m.id];
      if (l && l.og && l.og !== g.id && !g.admin) return json({ ok: false, galat: "Materi ini dibuat guru lain" }, 403);
      await kvGabung(kunciMasmu(m.jj), { [m.id]: { ...m, og: l ? l.og || g.id : g.id, oleh: l ? l.oleh || g.nama : g.nama, t: l ? l.t || Date.now() : Date.now(), ...(l ? { ub: g.nama } : {}) } }, PUSAT);
      if (l && jjLama !== m.jj) await kvGabung(kunciMasmu(jjLama), { [m.id]: null }, PUSAT);
      return json({ ok: true, id: m.id });
    }
    if (q.aksi === "hapus") {
      const ids = (Array.isArray(q.ids) ? q.ids : []).slice(0, 400).filter((x) => Array.isArray(x) && JJ[x[0]]);
      let hapus = 0;
      for (const kunci of new Set(ids.map((x) => kunciSoal(x[0], x[1])))) {
        const mau = ids.filter((x) => kunciSoal(x[0], x[1]) === kunci).map((x) => String(x[1]));
        const lama = await kvAmbil(kunci, PUSAT), isi = {};
        mau.forEach((id) => { const l = lama[id]; if (l && (g.admin || !l.og || l.og === g.id)) { isi[id] = null; hapus++; } });
        if (Object.keys(isi).length) { await kvGabung(kunci, isi, PUSAT); await segarIndeks(kunci, mau[0], { ...lama, ...isi }); }
      }
      return json({ ok: true, hapus });
    }
    if (q.aksi === "packAktif") { // pack yang dipakai latihan tahun ini
      if (!g.admin) return json({ ok: false, galat: "Hanya admin yang boleh mengganti pack" }, 403);
      const pack = Math.round(+q.pack), idx = await kvAmbil(KUNCI_PACK, PUSAT);
      if (!JJ[q.jj] || !(pack >= 1 && pack <= 9)) return json({ ok: false, galat: "Pack tidak dikenal" }, 400);
      if (![1, 2, 3, 4].some((l) => (idx[q.jj + pack + l] || {}).n)) return json({ ok: false, galat: "Pack ini belum ada soalnya" }, 400);
      await kvGabung(KUNCI_PACK, { ["aktif:" + q.jj]: pack }, PUSAT);
      return json({ ok: true, pack });
    }
    if (q.aksi === "akdAtur") { // pengaturan menu Akademik Portal Santri: semua guru berakun boleh mengatur (seperti paket)
      const atur = bersihAtur(q.atur);
      await kvGabung(KUNCI_AKD_ATUR, { ...atur, oleh: g.nama, t: Date.now() }, PUSAT);
      return json({ ok: true, atur });
    }
    // paket tryout/ujian: OBA ("portal:oba:paket") atau Akademik (akd:1 → "portal:akd:paket")
    const KP = q.akd ? KUNCI_AKD_PAKET : KUNCI_PAKET, KH = q.akd ? kunciAkdHasil : kunciHasil;
    if (q.aksi === "paket") {
      const p = q.p || {}, lama = (await kvAmbil(KP, PUSAT))[p.pid];
      if (lama && lama.og && lama.og !== g.id && !g.admin) return json({ ok: false, galat: "Paket ini dibuat guru lain" }, 403);
      if (!JJ[p.jj]) return json({ ok: false, galat: "Pilih jenjang" }, 400);
      if (q.akd && !KARTU[p.kartu]) return json({ ok: false, galat: "Pilih menu Akademik (TKA, Bahasa Arab, Bahasa Inggris, Matematika)" }, 400);
      const pid = /^[a-z0-9]{4,20}$/.test(String(p.pid || "")) ? p.pid : "p" + Date.now().toString(36);
      const tahap = q.akd ? "X" : TAHAP[p.tahap] ? p.tahap : "X";
      const baru = {
        judul: bersihT(p.judul, 80) || (q.akd ? "Tryout " + KARTU[p.kartu].n : "Tryout OBA"), jenis: p.jenis === "ujian" ? "ujian" : "tryout", tahap, jj: p.jj,
        kelas: (Array.isArray(p.kelas) ? p.kelas : []).map((k) => Math.round(+k)).filter((k) => k >= 1 && k <= 12),
        n: Math.max(5, Math.min(100, Math.round(+p.n) || TAHAP[tahap].n)), menit: Math.max(5, Math.min(180, Math.round(+p.menit) || TAHAP[tahap].menit)),
        buka: waktu(p.buka), tutup: waktu(p.tutup), topik: (Array.isArray(p.topik) ? p.topik : []).map((x) => bersihT(x, 50)).filter(Boolean).slice(0, 30),
        ...(q.akd ? {} : await (async () => { const asal = p.asal === "U" || p.asal === "L" ? p.asal : ""; return asal ? { asal, pack: lama && lama.pack && lama.jj === p.jj ? lama.pack : packAktif(await kvAmbil(KUNCI_PACK, PUSAT), p.jj) } : {}; })()),
        tingkat: q.akd ? [] : (Array.isArray(p.tingkat) ? p.tingkat : []).map(Number).filter((l) => LEVEL_OBA[l]), kunciTampil: !!p.kunciTampil, status: ["draf", "buka", "tutup"].includes(p.status) ? p.status : "draf",
        ...(q.akd ? { kartu: p.kartu, mapel: (Array.isArray(p.mapel) ? p.mapel : []).filter((m) => MAPEL[m]), olv: LEVEL_OL[p.olv] && p.kartu === "mtk" ? +p.olv : 0 } : {}),
        og: lama ? lama.og || g.id : g.id, oleh: lama ? lama.oleh || g.nama : g.nama, t: lama ? lama.t || Date.now() : Date.now(),
      };
      await kvGabung(KP, { [pid]: baru }, PUSAT);
      return json({ ok: true, pid, paket: baru });
    }
    if (q.aksi === "hapusPaket" || q.aksi === "hapusHasil") {
      const pid = String(q.pid || ""), lama = (await kvAmbil(KP, PUSAT))[pid];
      if (!lama) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
      if (lama.og && lama.og !== g.id && !g.admin) return json({ ok: false, galat: "Paket ini dibuat guru lain" }, 403);
      if (q.aksi === "hapusHasil") { await kvGabung(KH(pid), { [String(q.k || "")]: null }, PUSAT); return json({ ok: true }); }
      const h = await kvAmbil(KH(pid), PUSAT);
      if (Object.keys(h || {}).length) await kvGabung(KH(pid), Object.fromEntries(Object.keys(h).map((k) => [k, null])), PUSAT);
      await kvGabung(KP, { [pid]: null }, PUSAT);
      return json({ ok: true });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
