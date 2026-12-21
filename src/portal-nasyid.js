// ============================================================
//  NASYID AL-UMM di Portal Santri — hanya didengar (tanpa tombol unduh / tautan berkas)
//  Daftar: GET /api/nasyid · Suara: GET /api/nasyid?f=<id> diambil utuh lalu diputar dari memori HP (blob)
//  Pemutar mini melayang tetap berjalan saat santri pindah menu.
// ============================================================
const NS = { daftar: null, i: -1, a: null, url: {}, muat: false };
async function nsMuatDaftar() {
  if (NS.daftar) return NS.daftar;
  try { const d = await (await fetch("/api/nasyid")).json(); NS.daftar = d.daftar || []; } catch (e) { NS.daftar = []; }
  return NS.daftar;
}
const nsWaktu = (d) => (isFinite(d) && d > 0 ? Math.floor(d / 60) + ":" + String(Math.floor(d % 60)).padStart(2, "0") : "0:00");
function htmlNasyidKartu() {
  if (NS.daftar === null) nsMuatDaftar().then(() => { const el = $p("ns-kartu"); if (el) el.outerHTML = htmlNasyidKartu(); });
  if (NS.daftar && !NS.daftar.length) return `<div id="ns-kartu"></div>`;
  return `<button id="ns-kartu" class="ns-kartu kaca pegas masuk" onclick="bukaNasyid()"><span class="ns-piringan"><i>♪</i></span><span style="flex:1;min-width:0"><b>Nasyid Al-Umm</b><small>${NS.daftar ? NS.daftar.length + " nasyid · dengarkan sambil murojaah" : "Memuat"}</small></span><span class="ns-gel"><i></i><i></i><i></i><i></i></span></button>`;
}
async function bukaNasyid() {
  getar(10); document.body.classList.add("ns-lembar"); lembar("Nasyid Al-Umm", `<div style="text-align:center;padding:30px;color:#5a5474">Memuat</div>`);
  await nsMuatDaftar(); nsGambarLembar();
}
function nsGambarLembar() {
  const u = document.querySelector("#lembar .urut"); if (!u || !document.querySelector("#lembar .ns-daftar, #lembar .urut")) return;
  if (!$p("lembar").querySelector("h3") || $p("lembar").querySelector("h3").textContent !== "Nasyid Al-Umm") return;
  const L = NS.daftar || [], x = L[NS.i], main = NS.a && !NS.a.paused;
  u.innerHTML = !L.length ? `<div style="text-align:center;padding:26px;color:#5a5474">Belum ada nasyid</div>` : `
    <div class="ns-panggung"><span class="ns-piringan besar ${main ? "putar" : ""}"><i>♪</i></span>
      <b>${x ? escP(x.judul) : "Pilih Nasyid"}</b><small>${x ? escP(x.ket || "Nasyid Al-Umm") : "Ketuk salah satu nasyid di bawah"}</small>
      <div class="ns-rel" onclick="nsGeserKe(event)"><i id="ns-maju" style="width:${NS.a && NS.a.duration ? (NS.a.currentTime / NS.a.duration) * 100 : 0}%"></i></div>
      <div class="ns-jam"><span id="ns-kini">${nsWaktu(NS.a ? NS.a.currentTime : 0)}</span><span>${nsWaktu(NS.a ? NS.a.duration : x ? x.d : 0)}</span></div>
      <div class="ns-kendali"><button class="pegas" aria-label="Sebelumnya" onclick="nsLompat(-1)">⏮</button><button class="pegas ns-besar" aria-label="${main ? "Jeda" : "Putar"}" onclick="nsPutarJeda()">${NS.muat ? "…" : main ? "❚❚" : "▶"}</button><button class="pegas" aria-label="Berikutnya" onclick="nsLompat(1)">⏭</button></div></div>
    <div class="ns-daftar">${L.map((n, i) => `<button class="pegas ${i === NS.i ? "on" : ""}" onclick="nsPutar(${i})"><span class="ns-no">${i === NS.i && main ? `<span class="ns-gel kecil"><i></i><i></i><i></i></span>` : i + 1}</span><span style="flex:1;min-width:0;text-align:left"><b>${escP(n.judul)}</b><small>${escP(n.ket || "")}</small></span><small>${nsWaktu(n.d)}</small></button>`).join("")}</div>`;
}
async function nsPutar(i) {
  const x = (NS.daftar || [])[i]; if (!x) return;
  if (NS.a) { NS.a.pause(); }
  NS.i = i; NS.muat = true; nsSegarkan();
  try {
    if (!NS.url[x.id]) {
      const r = await fetch("/api/nasyid?f=" + encodeURIComponent(x.id)); if (!r.ok) throw new Error("Nasyid belum bisa diputar");
      NS.url[x.id] = URL.createObjectURL(await r.blob());
    }
    if (NS.i !== i) return; // santri sudah memilih nasyid lain saat memuat
    if (!NS.a) {
      NS.a = new Audio(); NS.a.preload = "auto";
      NS.a.ontimeupdate = () => { const m = $p("ns-maju"), k = $p("ns-kini"); if (m && NS.a.duration) m.style.width = (NS.a.currentTime / NS.a.duration) * 100 + "%"; if (k) k.textContent = nsWaktu(NS.a.currentTime); };
      NS.a.onended = () => nsLompat(1, true); NS.a.onplay = NS.a.onpause = nsSegarkan;
    }
    NS.a.src = NS.url[x.id]; NS.muat = false; await NS.a.play();
    if ("mediaSession" in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: x.judul, artist: "Nasyid Al-Umm", artwork: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png" }] }); navigator.mediaSession.setActionHandler("nexttrack", () => nsLompat(1)); navigator.mediaSession.setActionHandler("previoustrack", () => nsLompat(-1)); } catch (e) {} }
  } catch (e) { NS.muat = false; toastP(e.message || "Nasyid belum bisa diputar"); }
  nsSegarkan();
}
function nsPutarJeda() { if (NS.muat) return; if (!NS.a || NS.i < 0) return nsPutar(Math.max(0, NS.i)); if (NS.a.paused) NS.a.play(); else NS.a.pause(); }
function nsLompat(arah, otomatis) { const n = (NS.daftar || []).length; if (!n) return; if (otomatis && NS.i === n - 1 && n === 1) { nsSegarkan(); return; } nsPutar((Math.max(0, NS.i) + arah + n) % n); }
function nsGeserKe(ev) { if (!NS.a || !NS.a.duration) return; const r = ev.currentTarget.getBoundingClientRect(); NS.a.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * NS.a.duration; }
function nsHenti() { if (NS.a) { NS.a.pause(); NS.a.currentTime = 0; } NS.i = -1; nsSegarkan(); }
function nsSegarkan() {
  nsGambarLembar();
  let m = $p("ns-mini"); const x = (NS.daftar || [])[NS.i], aktif = x && NS.a && (NS.muat || !NS.a.paused || NS.a.currentTime > 0);
  if (!aktif) { if (m) m.remove(); return; }
  if (!m) { m = document.createElement("div"); m.id = "ns-mini"; m.className = "ns-mini"; document.body.appendChild(m); }
  const main = !NS.a.paused;
  m.innerHTML = `<button class="ns-mini-putar" aria-label="${main ? "Jeda" : "Putar"}" onclick="nsPutarJeda()">${NS.muat ? "…" : main ? "❚❚" : "▶"}</button><span class="ns-mini-judul" onclick="bukaNasyid()"><b>${escP(x.judul)}</b><small>Nasyid Al-Umm</small></span>${main ? `<span class="ns-gel kecil"><i></i><i></i><i></i></span>` : ""}<button class="ns-mini-x" aria-label="Hentikan" onclick="nsHenti()">✕</button>`;
}
// santri tidak bisa "simpan audio" dari menu tekan-lama
document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".ns-panggung,.ns-daftar,.ns-mini")) e.preventDefault(); });
// pemutar mini disembunyikan selama lembar Nasyid terbuka, muncul lagi saat lembar ditutup
(function () { const asli = window.tutupLembar; if (typeof asli !== "function") return; window.tutupLembar = function () { document.body.classList.remove("ns-lembar"); return asli.apply(this, arguments); }; })();
