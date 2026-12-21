// Service worker Portal Santri (cakupan /portal saja) — supaya portal bisa dipasang sebagai aplikasi di layar HP.
// Selalu mengambil dari internet (data santri tidak disimpan di HP); bila tidak ada sinyal, tampil pesan sederhana.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;background:#0d0b18;color:#fff;padding:24px"><div><h2>Tidak Ada Sinyal</h2><p>Periksa internet lalu buka lagi Portal Santri.</p></div>', { headers: { "Content-Type": "text/html;charset=utf-8" } })));
});
