// ============================================================
//  BANK SOAL SATU PINTU — /api/bank (aplikasi guru, wajib sesi akun guru) · lihat functions/_bank.js
//  GET  ?b=bank                 → { bank:{A,B,C}, paket, saya }
//  GET  ?b=hasil&p=<pid>        → hasil tryout/ujian satu paket
//  GET  ?b=olimpiade            → soal Olimpiade Portal lama (kv "olimpiade:soal" tiap ruang) untuk dipindahkan ke bank
//  POST { aksi:"simpan", soal:[…] }      → tambah/ubah (soal milik orang lain hanya bisa diubah admin)
//  POST { aksi:"hapus", ids:[[jj,id]] }  → hapus (milik sendiri / admin)
//  POST { aksi:"paket", p:{…} }          → simpan paket tryout/ujian OBA
//  POST { aksi:"hapusPaket", pid }       → hapus paket + hasilnya
//  POST { aksi:"hapusHasil", pid, k }    → izinkan santri mengulang (hapus satu hasil)
//  POST { aksi:"masmu", m, jjLama } / { aksi:"hapusMasmu", jj, id } → materi Fahmul Masmu' (rekaman, naskah, soal pemahaman)
//  POST { aksi:"hiwar", h, jjLama } / { aksi:"hapusHiwar", jj, id } → teks hiwar (percakapan dua tokoh)
// ============================================================
import { sb, json, SB, ANON, kvAmbil, kvGabung, NAMA_RUANG } from "../_wali.js";
import { PUSAT, JJ, kunciBank, KUNCI_PAKET, kunciHasil, bersihSoal, TAHAP, kunciMasmu, bersihMasmu, kunciHiwar, bersihHiwar } from "../_bank.js";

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
const bersihT = (s, n) => String(s == null ? "" : s).replace(/[<>]/g, "").trim().slice(0, n);
const waktu = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString() : ""; };

export async function onRequestGet({ request }) {
  const g = await guruDariToken(request);
  if (!g) return json({ ok: false, galat: "Sesi akun guru tidak ditemukan. Keluar lalu masuk lagi dengan akun (email)." }, 401);
  const u = new URL(request.url), b = u.searchParams.get("b");
  try {
    if (b === "bank") {
      const [A, B, C, paket, mA, mB, mC, hA, hB, hC] = await Promise.all([bank("A"), bank("B"), bank("C"), kvAmbil(KUNCI_PAKET, PUSAT), ...["A", "B", "C"].map((jj) => kvAmbil(kunciMasmu(jj), PUSAT)), ...["A", "B", "C"].map((jj) => kvAmbil(kunciHiwar(jj), PUSAT))]);
      // jumlah peserta per paket (tanpa mengunduh semua hasil): hanya paket 60 hari terakhir
      const baru = Object.entries(paket || {}).filter(([, p]) => p && (p.t || 0) > Date.now() - 60 * 864e5);
      const jml = await Promise.all(baru.map(([pid]) => kvAmbil(kunciHasil(pid), PUSAT).then((h) => [pid, Object.values(h || {}).filter((x) => x && x.t).length]).catch(() => [pid, 0])));
      return json({ ok: true, bank: { A, B, C }, masmu: { A: mA, B: mB, C: mC }, hiwar: { A: hA, B: hB, C: hC }, paket: paket || {}, peserta: Object.fromEntries(jml), saya: g, tahap: TAHAP });
    }
    if (b === "hasil") {
      const pid = String(u.searchParams.get("p") || ""); if (!pid) return json({ ok: false, galat: "Paket tidak dikenal" }, 400);
      return json({ ok: true, hasil: await kvAmbil(kunciHasil(pid), PUSAT) });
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
      const masuk = (Array.isArray(q.soal) ? q.soal : []).slice(0, 400).map(bersihSoal).filter(Boolean);
      if (!masuk.length) return json({ ok: false, galat: "Tidak ada soal yang sah. Periksa pertanyaan, pilihan (minimal 2, tidak boleh sama) dan kunci jawaban." }, 400);
      const perJJ = {}; masuk.forEach((s) => { (perJJ[s.jj] = perJJ[s.jj] || []).push(s); });
      let tolak = 0, simpan = 0;
      for (const [jj, daftar] of Object.entries(perJJ)) {
        const lama = await bank(jj), isi = {};
        for (const s of daftar) {
          const jlAsal = q.pindah && JJ[q.pindah[s.id]] && q.pindah[s.id] !== jj ? q.pindah[s.id] : null;
          const l = lama[s.id] || (jlAsal ? (await bank(jlAsal))[s.id] : null); // pindah jenjang: pemilik tetap pemilik asal
          if (l && l.og && l.og !== g.id && !g.admin) { tolak++; continue; }
          isi[s.id] = { ...s, og: l ? l.og || g.id : g.id, oleh: l ? l.oleh || g.nama : g.nama, t: Date.now(), ...(l ? { ub: g.nama } : {}) };
          simpan++;
        }
        // pindah jenjang: hapus salinan lama di jenjang lain
        for (const s of daftar) for (const jl of Object.keys(JJ)) if (jl !== jj && q.pindah && q.pindah[s.id] === jl && isi[s.id]) {
          const asal = (await bank(jl))[s.id]; // hanya pemilik soal / admin yang boleh memindahkan
          if (asal && (g.admin || !asal.og || asal.og === g.id)) await kvGabung(kunciBank(jl), { [s.id]: null }, PUSAT);
        }
        if (Object.keys(isi).length) await kvGabung(kunciBank(jj), isi, PUSAT);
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
      for (const jj of Object.keys(JJ)) {
        const mau = ids.filter((x) => x[0] === jj).map((x) => String(x[1])); if (!mau.length) continue;
        const lama = await bank(jj), isi = {};
        mau.forEach((id) => { const l = lama[id]; if (l && (g.admin || !l.og || l.og === g.id)) { isi[id] = null; hapus++; } });
        if (Object.keys(isi).length) await kvGabung(kunciBank(jj), isi, PUSAT);
      }
      return json({ ok: true, hapus });
    }
    if (q.aksi === "paket") {
      const p = q.p || {}, lama = (await kvAmbil(KUNCI_PAKET, PUSAT))[p.pid];
      if (lama && lama.og && lama.og !== g.id && !g.admin) return json({ ok: false, galat: "Paket ini dibuat guru lain" }, 403);
      if (!JJ[p.jj]) return json({ ok: false, galat: "Pilih jenjang" }, 400);
      const pid = /^[a-z0-9]{4,20}$/.test(String(p.pid || "")) ? p.pid : "p" + Date.now().toString(36);
      const tahap = TAHAP[p.tahap] ? p.tahap : "X";
      const baru = {
        judul: bersihT(p.judul, 80) || "Tryout OBA", jenis: p.jenis === "ujian" ? "ujian" : "tryout", tahap, jj: p.jj,
        kelas: (Array.isArray(p.kelas) ? p.kelas : []).map((k) => Math.round(+k)).filter((k) => k >= 1 && k <= 12),
        n: Math.max(5, Math.min(100, Math.round(+p.n) || TAHAP[tahap].n)), menit: Math.max(5, Math.min(180, Math.round(+p.menit) || TAHAP[tahap].menit)),
        buka: waktu(p.buka), tutup: waktu(p.tutup), topik: (Array.isArray(p.topik) ? p.topik : []).map((x) => bersihT(x, 50)).filter(Boolean).slice(0, 30),
        kunciTampil: !!p.kunciTampil, status: ["draf", "buka", "tutup"].includes(p.status) ? p.status : "draf",
        og: lama ? lama.og || g.id : g.id, oleh: lama ? lama.oleh || g.nama : g.nama, t: lama ? lama.t || Date.now() : Date.now(),
      };
      await kvGabung(KUNCI_PAKET, { [pid]: baru }, PUSAT);
      return json({ ok: true, pid, paket: baru });
    }
    if (q.aksi === "hapusPaket" || q.aksi === "hapusHasil") {
      const pid = String(q.pid || ""), lama = (await kvAmbil(KUNCI_PAKET, PUSAT))[pid];
      if (!lama) return json({ ok: false, galat: "Paket tidak ditemukan" }, 404);
      if (lama.og && lama.og !== g.id && !g.admin) return json({ ok: false, galat: "Paket ini dibuat guru lain" }, 403);
      if (q.aksi === "hapusHasil") { await kvGabung(kunciHasil(pid), { [String(q.k || "")]: null }, PUSAT); return json({ ok: true }); }
      const h = await kvAmbil(kunciHasil(pid), PUSAT);
      if (Object.keys(h || {}).length) await kvGabung(kunciHasil(pid), Object.fromEntries(Object.keys(h).map((k) => [k, null])), PUSAT);
      await kvGabung(KUNCI_PAKET, { [pid]: null }, PUSAT);
      return json({ ok: true });
    }
    return json({ ok: false, galat: "Aksi tidak dikenal" }, 400);
  } catch (e) { return json({ ok: false, galat: String(e.message || e) }, 500); }
}
