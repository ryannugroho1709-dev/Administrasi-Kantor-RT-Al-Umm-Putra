// Penilaian uraian berdasarkan MAKNA (Google Gemini) — dipakai layar Koreksi Uraian guru.
// POST { mapel, soal:[{ no, soal, kunci, poin_kunci?, poin, jawab }] } + Authorization: Bearer <token akun guru>
// → { ok, hasil:[{ no, skor, makna:"sama"|"sebagian"|"beda", alasan, ejaan }] }
// Yang dikirim ke Gemini hanya teks soal, kunci, dan jawaban (tanpa nama santri). Hasil hanya SARAN; guru tetap memutuskan.
import { SB, ANON, sb, json } from "../_wali.js";

async function cekGuru(request) {
  const tok = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok.length < 20) return false;
  const r = await fetch(SB + "/auth/v1/user", { headers: { apikey: ANON, Authorization: "Bearer " + tok } });
  if (!r.ok) return false;
  const u = await r.json();
  const g = await sb(`guru?select=id&auth_user_id=eq.${encodeURIComponent(u.id)}`, {}, "*").catch(() => []); // semua jenjang
  return !!(g && g[0]);
}

const SKEMA = {
  type: "OBJECT",
  properties: {
    hasil: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          no: { type: "STRING" },
          skor: { type: "NUMBER" },
          makna: { type: "STRING", enum: ["sama", "sebagian", "beda"] },
          alasan: { type: "STRING" },
          ejaan: { type: "STRING" },
        },
        required: ["no", "skor", "makna", "alasan"],
      },
    },
  },
  required: ["hasil"],
};

function perintah(mapel, soal) {
  return `Anda adalah ustadz penilai ujian uraian di pesantren (PKBM) yang adil dan teliti${mapel ? `, mata pelajaran ${mapel}` : ""}.
Nilai setiap jawaban santri BERDASARKAN MAKNA, bukan kecocokan kata.

Aturan:
1. Jawaban yang maknanya sama dengan kunci tetap BENAR walaupun redaksinya berbeda: sinonim, parafrase, penjelasan dengan kata sendiri, atau bahasa lain (Arab/Indonesia).
   Contoh: kunci "الصمد: الذي يُصمد إليه في الحوائج" dan jawaban "الصمد: الذي يحتاج إليه الناس ولا يحتاج إليهم" maknanya sama → skor penuh.
2. Bila kunci terdiri dari beberapa bagian (beberapa istilah, poin, atau langkah), beri skor sebanding dengan bagian yang maknanya terjawab benar.
3. Salah ketik/ejaan ringan TIDAK mengurangi skor selama maknanya tetap jelas; sebutkan di kolom "ejaan" bila ada (singkat).
4. Jawaban kosong, hanya menyalin soal, atau maknanya salah/bertentangan → skor 0.
5. Skor dari 0 sampai "poin" soal itu, kelipatan 0,5.
6. "alasan": satu kalimat singkat dalam Bahasa Indonesia (maksimal 25 kata) yang menjelaskan mengapa skornya demikian.
7. "makna": "sama" bila skor penuh, "sebagian" bila sebagian benar, "beda" bila skor 0.
8. Kembalikan "no" persis seperti yang diberikan.

Data soal (JSON):
${JSON.stringify(soal)}`;
}

async function panggil(env, teks) {
  const MODEL = (env.GEMINI_MODEL ? [env.GEMINI_MODEL] : []).concat(["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3-flash", "gemini-2.5-flash"]);
  const badan = (m, pikir) => JSON.stringify({ contents: [{ parts: [{ text: teks }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SKEMA, ...(pikir ? { thinkingConfig: /^gemini-2/.test(m) ? { thinkingBudget: 512 } : { thinkingLevel: "low" } } : {}) } });
  let r, j = {}, galat = "";
  for (const m of MODEL) {
    const coba = (pikir) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body: badan(m, pikir) });
    r = await coba(true); j = await r.json().catch(() => ({}));
    if (r.status === 400 && /think/i.test(JSON.stringify(j))) { r = await coba(false); j = await r.json().catch(() => ({})); }
    if (r.ok) break;
    galat = m + ": " + ((j.error && j.error.message) || r.status);
    if (r.status === 400 && !/model/i.test(galat)) break;
  }
  if (!r.ok) throw new Error("Gemini: " + galat);
  const out = ((j.candidates || [])[0]?.content?.parts || []).map((p) => p.text || "").join("");
  return JSON.parse(out);
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_KEY) return json({ ok: false, galat: "Kecerdasan buatan belum aktif (GEMINI_KEY belum dipasang di Cloudflare)" }, 400);
    if (!(await cekGuru(request))) return json({ ok: false, galat: "Khusus guru yang sudah masuk aplikasi" }, 401);
    const b = await request.json().catch(() => ({}));
    const potong = (s, n) => String(s ?? "").slice(0, n);
    const soal = (Array.isArray(b.soal) ? b.soal : []).slice(0, 40).map((x) => ({
      no: potong(x.no, 10), soal: potong(x.soal, 1500), kunci: potong(x.kunci, 2500),
      ...(Array.isArray(x.poin_kunci) && x.poin_kunci.length ? { poin_kunci: x.poin_kunci.slice(0, 12).map((p) => potong(p, 300)) } : {}),
      poin: Math.max(0.5, Math.min(100, Number(x.poin) || 1)), jawab: potong(x.jawab, 3000),
    })).filter((x) => x.jawab.trim());
    if (!soal.length) return json({ ok: true, hasil: [] });
    const d = await panggil(env, perintah(potong(b.mapel, 80), soal));
    const peta = Object.fromEntries(soal.map((x) => [x.no, x.poin]));
    const hasil = (d.hasil || []).filter((h) => peta[h.no] != null).map((h) => ({
      no: h.no, skor: Math.max(0, Math.min(peta[h.no], Math.round((Number(h.skor) || 0) * 2) / 2)),
      makna: ["sama", "sebagian", "beda"].includes(h.makna) ? h.makna : "sebagian", alasan: potong(h.alasan, 300), ejaan: potong(h.ejaan || "", 200),
    }));
    return json({ ok: true, hasil });
  } catch (e) { return json({ ok: false, galat: String(e.message || e).slice(0, 300) }, 500); }
}
