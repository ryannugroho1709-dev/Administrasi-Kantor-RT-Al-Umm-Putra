// ============================================================
//  BOT TELEGRAM KAS — PAKET A (SD, ruang "A")   POST/GET /api/telegram-a
//  Kodenya sama dengan bot Putra (telegram.js); yang beda hanya rahasianya di Cloudflare:
//    TG_TOKEN_A    kode bot Paket A dari @BotFather            (wajib, bot terpisah)
//    GEMINI_KEY_A  kunci Gemini sendiri (aistudio.google.com)  (supaya kuota tidak berebut dengan Putra)
//  Setelah diisi: buka /api/telegram-a?pasang=1
// ============================================================
import { buatBotKas } from "./telegram.js";
const BOT_A = buatBotKas({ ruang: "A", nama: "Paket A (SD)", jalur: "/api/telegram-a", akhiran: "_A", awalan: "PaketA_" });
export const onRequestPost = (c) => BOT_A.onRequestPost(c);
export const onRequestGet = (c) => BOT_A.onRequestGet(c);
