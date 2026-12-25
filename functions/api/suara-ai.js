// ============================================================
//  SUARA AI PEMBAWA ACARA AOC: suara Afri (ElevenLabs, secret ELEVEN_KUNCI) atau Gemini TTS (suara laki-laki)
//  GET  /api/suara-ai?l=<lid>&q=<b-k>  → layar proyektor: bacakan penjawab tercepat & poinnya (teks disusun server dari data live; 204 bila dimatikan)
//  GET  /api/suara-ai?atur=1            → pengaturan (khusus admin)
//  POST /api/suara-ai {teks, suara}     → uji coba suara (khusus admin)
//  POST /api/suara-ai {aksi:"atur", aktif, suara} → simpan pengaturan (khusus admin)
//  Pengaturan di kv "champ:suaraAI" (ruang pusat). Hasil audio di-cache supaya hemat kuota.
// ============================================================
import { kvAmbil, kvGabung, cekAdmin, json } from "../_wali.js";
import { RUANG_PUSAT } from "../_champions.js";

export const SUARA_LAKI = { Charon: "Tegas & jelas", Orus: "Mantap", Fenrir: "Bersemangat", Puck: "Ceria", Iapetus: "Jernih", Algenib: "Berat", Alnilam: "Kokoh", Sadaltager: "Berwibawa" };
const GAYA = "Ucapkan dalam bahasa Indonesia yang jelas, seperti pembawa acara lomba yang bersemangat dan ramah: ";

function wav(pcm, rate) { // bungkus PCM 16-bit mono menjadi WAV
  const h = new DataView(new ArrayBuffer(44)), t = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  t(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); t(8, "WAVE"); t(12, "fmt "); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); t(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44); return out;
}

async function buatSuara(env, teks, suara) {
  const MODEL = (env.GEMINI_TTS_MODEL ? [env.GEMINI_TTS_MODEL] : []).concat(["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"]);
  const vc = [{ voice: suara }, { prebuiltVoiceConfig: { voiceName: suara } }]; // bentuk baru & lama
  let galat = "";
  for (const m of MODEL) for (const voiceConfig of vc) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: GAYA + teks }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig } } }) });
    const j = await r.json().catch(() => ({}));
    const d = ((j.candidates || [])[0]?.content?.parts || []).find((p) => p.inlineData)?.inlineData;
    if (r.ok && d && d.data) {
      const bin = Uint8Array.from(atob(d.data), (c) => c.charCodeAt(0)), mime = String(d.mimeType || "");
      if (/wav/i.test(mime) || (bin[0] === 82 && bin[1] === 73)) return bin; // sudah WAV (RIFF)
      return wav(bin, +((mime.match(/rate=(\d+)/) || [])[1]) || 24000);
    }
    galat = m + ": " + ((j.error && j.error.message) || r.status);
    if (r.status === 404 || /model/i.test(galat)) break; // model tidak ada: coba model berikutnya
  }
  throw new Error("Suara AI gagal dibuat (" + galat + ")");
}

// ── ElevenLabs (suara Afri, sama dengan suara MC rekaman) ──
async function buatAfri(env, teks, voiceId) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, { method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": env.ELEVEN_KUNCI, Accept: "audio/mpeg" },
    body: JSON.stringify({ text: teks, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35 } }) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); const d = j.detail || {}; throw new Error("ElevenLabs: " + (d.message || d.status || (typeof d === "string" ? d : "") || r.status)); }
  return new Uint8Array(await r.arrayBuffer());
}

async function sajikan(env, teks, suara, ctx) { // pakai cache Cloudflare per teks+suara (suara "afri:<id>" = ElevenLabs)
  const kunciCache = new Request("https://cache.aoc/suara/" + encodeURIComponent(suara + "|" + teks));
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (cache) { const ada = await cache.match(kunciCache); if (ada) return ada; }
  const afri = suara.startsWith("afri:"), bin = afri ? await buatAfri(env, teks, suara.slice(5)) : await buatSuara(env, teks, suara);
  const res = new Response(bin, { headers: { "Content-Type": afri ? "audio/mpeg" : "audio/wav", "Cache-Control": "public, max-age=604800" } });
  if (cache) { const p = cache.put(kunciCache, res.clone()); ctx && ctx.waitUntil ? ctx.waitUntil(p) : await p; }
  return res;
}

const angkaKata = (n) => String(n); // kedua mesin membaca angka dengan wajar
const idAfri = (x) => String(x || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 40);
const suaraDipakai = (atur, env) => (atur.penyedia === "afri" && idAfri(atur.afriId) && env.ELEVEN_KUNCI ? "afri:" + idAfri(atur.afriId) : SUARA_LAKI[atur.suara] ? atur.suara : "Charon");
const siapPakai = (atur, env) => (atur.penyedia === "afri" ? !!env.ELEVEN_KUNCI && !!idAfri(atur.afriId) : !!env.GEMINI_KEY);
const rapiNama = (s) => String(s || "").replace(/[^\p{L}\p{N}\s.'-]/gu, "").trim().slice(0, 60);

export async function onRequestGet({ request, env, waitUntil }) {
  try {
    const u = new URL(request.url), atur = (await kvAmbil("champ:suaraAI", RUANG_PUSAT)) || {};
    if (u.searchParams.get("atur")) {
      if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 401);
      return json({ ok: true, atur: { aktif: !!atur.aktif, suara: atur.suara || "Charon", penyedia: atur.penyedia === "afri" ? "afri" : "gemini", afriId: idAfri(atur.afriId) }, pilihan: SUARA_LAKI, siap: !!env.GEMINI_KEY, siapAfri: !!env.ELEVEN_KUNCI });
    }
    // ── salam masuk Murojaah Guru: /api/suara-ai?salam=guru-pagi|siang|sore|malam — teks tetap (tanpa nama), suara Afri (ElevenLabs) bila siap,
    //    cadangan Gemini; di-cache Cloudflare 7 hari sehingga kuota hampir tidak terpakai. 204 bila belum ada mesin suara (HP memakai suara bawaan).
    const salam = u.searchParams.get("salam");
    if (salam) {
      const w = { "guru-pagi": "Selamat pagi", "guru-siang": "Selamat siang", "guru-sore": "Selamat sore", "guru-malam": "Selamat malam" }[salam];
      if (!w) return new Response(null, { status: 204 });
      const suara = env.ELEVEN_KUNCI && idAfri(atur.afriId) ? "afri:" + idAfri(atur.afriId) : env.GEMINI_KEY ? SUARA_LAKI[atur.suara] ? atur.suara : "Charon" : "";
      if (!suara) return new Response(null, { status: 204 });
      return await sajikan(env, `Assalamualaikum, Ustadz dan Ustadzah. ${w}, selamat datang di Murojaah Guru Al Umm. Semoga Allah mudahkan kita menjaga hafalan Al-Qur'an.`, suara, { waitUntil });
    }
    if (!atur.aktif || !siapPakai(atur, env)) return new Response(null, { status: 204 });
    const lid = String(u.searchParams.get("l") || ""); if (!/^[a-z0-9]{4,16}$/.test(lid)) return new Response(null, { status: 204 });
    const v = (await kvAmbil("champ:live:" + lid, RUANG_PUSAT)) || {};
    if (v.fase !== "jawaban" || [v.b, v.k].join("-") !== u.searchParams.get("q") || !(v.cepat || []).length) return new Response(null, { status: 204 });
    const [pid, , poin] = v.cepat[0], nama = rapiNama(((v.nama || {})[pid] || [])[0]);
    if (!nama) return new Response(null, { status: 204 });
    const teks = `Penjawab tercepat, ${nama}! Mendapat ${angkaKata(poin)} poin. Masya Allah!`;
    return await sajikan(env, teks, suaraDipakai(atur, env), { waitUntil });
  } catch (e) { return json({ ok: false, galat: e.message }, 500); }
}

export async function onRequestPost({ request, env, waitUntil }) {
  try {
    if (!(await cekAdmin(request))) return json({ ok: false, galat: "Khusus admin" }, 401);
    const b = await request.json().catch(() => ({}));
    if (b.aksi === "atur") {
      const isi = { aktif: !!b.aktif, suara: SUARA_LAKI[b.suara] ? b.suara : "Charon", penyedia: b.penyedia === "afri" ? "afri" : "gemini", afriId: idAfri(b.afriId), t: Date.now() };
      await kvGabung("champ:suaraAI", isi, RUANG_PUSAT); return json({ ok: true, atur: isi });
    }
    const teks = String(b.teks || "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!teks) return json({ ok: false, galat: "Tulis kalimat yang ingin dicoba" }, 400);
    if (b.penyedia === "afri") {
      if (!env.ELEVEN_KUNCI) return json({ ok: false, galat: "ELEVEN_KUNCI belum dipasang di Cloudflare" }, 400);
      if (!idAfri(b.afriId)) return json({ ok: false, galat: "Isi Voice ID suara Afri dari ElevenLabs" }, 400);
      return await sajikan(env, teks, "afri:" + idAfri(b.afriId), { waitUntil });
    }
    if (!env.GEMINI_KEY) return json({ ok: false, galat: "GEMINI_KEY belum dipasang di Cloudflare" }, 400);
    return await sajikan(env, teks, SUARA_LAKI[b.suara] ? b.suara : "Charon", { waitUntil });
  } catch (e) { return json({ ok: false, galat: e.message }, 500); }
}
