// Pratinjau tautan untuk alamat "/" saja (WhatsApp, Telegram, Facebook, dll.).
// Halaman utama ±1 MB terlalu besar untuk dibaca pembuat pratinjau, sehingga logo tidak muncul.
// Pembaca pratinjau mendapat halaman kecil berisi judul, keterangan, dan logo; pengguna biasa tetap mendapat aplikasi seperti biasa.
// Hanya berjalan untuk "/" (bukan berkas statis lain), jadi kuota Functions hampir tidak terpakai.
const PEMBACA_PRATINJAU = /WhatsApp|facebookexternalhit|Facebot|TelegramBot|Twitterbot|Slackbot|Discordbot|LinkedInBot|SkypeUriPreview|Pinterest|redditbot|Embedly|Iframely|vkShare|Line\//i;

export async function onRequestGet(context) {
  const ua = context.request.headers.get("User-Agent") || "";
  if (!PEMBACA_PRATINJAU.test(ua)) return context.next();
  const u = new URL(context.request.url), asal = u.origin;
  const judul = "PKBM Al-Umm Barabai";
  const ket = "Aplikasi guru PKBM Al-Umm Barabai: absensi, jadwal, jurnal, nilai rapor, kalender akademik.";
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"/>
<title>${judul}</title>
<meta name="description" content="${ket}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="${judul}"/>
<meta property="og:title" content="${judul}"/>
<meta property="og:description" content="${ket}"/>
<meta property="og:url" content="${asal}/"/>
<meta property="og:image" content="${asal}/icons/icon-512.png"/>
<meta property="og:image:secure_url" content="${asal}/icons/icon-512.png"/>
<meta property="og:image:type" content="image/png"/>
<meta property="og:image:width" content="512"/>
<meta property="og:image:height" content="512"/>
<meta name="twitter:card" content="summary"/>
<link rel="icon" href="${asal}/icons/favicon-64.png"/>
</head><body><a href="${asal}/">${judul}</a></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
