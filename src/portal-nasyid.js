// ============================================================
//  NASYID AL-UMM di Portal Santri — hanya didengar (tanpa tombol unduh / tautan berkas)
//  Daftar: GET /api/nasyid · Suara: GET /api/nasyid?f=<id> diambil utuh lalu diputar dari memori HP (blob)
//  Layar pemutar penuh ala Spotify + pemutar mini melayang (tetap berjalan saat santri pindah menu).
// ============================================================
const NS = { daftar: null, i: -1, a: null, url: {}, muat: false, acak: false, ulang: 0 }; // ulang: 0 mati · 1 semua · 2 satu lagu
async function nsMuatDaftar() {
  if (NS.daftar) return NS.daftar;
  try { const d = await (await fetch("/api/nasyid")).json(); NS.daftar = d.daftar || []; } catch (e) { NS.daftar = []; }
  return NS.daftar;
}
const nsWaktu = (d) => (isFinite(d) && d > 0 ? Math.floor(d / 60) + ":" + String(Math.floor(d % 60)).padStart(2, "0") : "0:00");
function htmlNasyidKartu() { return ""; } // kartu beranda dihapus: cukup pemutar melayang
const NS_IK = {
  turun: '<path d="M6 9l6 6 6-6"/>', acak: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  mundur: '<path d="M19 20L9 12l10-8v16z" fill="currentColor"/><path d="M5 19V5"/>', maju: '<path d="M5 4l10 8-10 8V4z" fill="currentColor"/><path d="M19 5v14"/>',
  putar: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>', jeda: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  ulang: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
};
const nsSvg = (k, u) => `<svg width="${u || 24}" height="${u || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${NS_IK[k]}</svg>`;
async function bukaNasyid() {
  getar(10);
  let l = $p("ns-layar");
  if (!l) { l = document.createElement("div"); l.id = "ns-layar"; l.className = "ns-layar"; document.body.appendChild(l); }
  document.body.classList.add("ada-lembar"); requestAnimationFrame(() => l.classList.add("buka"));
  await nsMuatDaftar(); nsGambarLembar();
}
function nsTutupLayar() { const l = $p("ns-layar"); if (!l) return; l.classList.remove("buka"); document.body.classList.remove("ada-lembar"); setTimeout(() => { if (!l.classList.contains("buka")) l.remove(); }, 350); }
function nsGambarLembar() {
  const l = $p("ns-layar"); if (!l) return;
  const L = NS.daftar || [], x = L[NS.i] || L[0], main = NS.a && !NS.a.paused, d = NS.a && NS.a.duration ? NS.a.duration : x ? x.d : 0, t = NS.a ? NS.a.currentTime : 0;
  l.innerHTML = !L.length ? `<div class="ns-atas"><button onclick="nsTutupLayar()" aria-label="Tutup">${nsSvg("turun", 28)}</button><span><small>Diputar dari</small><b>Nasyid Al-Umm</b></span><i></i></div><p style="text-align:center;opacity:.7">Belum ada nasyid</p>` : `
    <div class="ns-atas"><button onclick="nsTutupLayar()" aria-label="Tutup">${nsSvg("turun", 28)}</button><span><small>Diputar dari</small><b>Nasyid Al-Umm</b></span><i></i></div>
    <div class="ns-sampul ${main ? "main" : ""}"><img src="assets/aoc/logo-rt.png" alt=""><span>نشيد الأم</span></div>
    <div class="ns-judul-baris"><div><b>${escP(x.judul)}</b><small>${escP(x.ket || "Rumah Tahfizh Al-Umm Barabai")}</small></div>${main ? `<span class="ns-gel"><i></i><i></i><i></i><i></i></span>` : ""}</div>
    <div class="ns-rel" id="ns-rel"><i id="ns-maju" style="width:${d ? (t / d) * 100 : 0}%"><b></b></i></div>
    <div class="ns-jam"><span id="ns-kini">${nsWaktu(t)}</span><span id="ns-sisa">-${nsWaktu(Math.max(0, d - t))}</span></div>
    <div class="ns-kendali">
      <button class="kecil ${NS.acak ? "on" : ""}" aria-label="Acak" onclick="NS.acak=!NS.acak;nsGambarLembar()">${nsSvg("acak", 22)}</button>
      <button aria-label="Sebelumnya" onclick="nsLompat(-1)">${nsSvg("mundur", 30)}</button>
      <button class="ns-besar" aria-label="${main ? "Jeda" : "Putar"}" onclick="nsPutarJeda()">${NS.muat ? '<span class="ns-muter"></span>' : nsSvg(main ? "jeda" : "putar", 30)}</button>
      <button aria-label="Berikutnya" onclick="nsLompat(1)">${nsSvg("maju", 30)}</button>
      <button class="kecil ${NS.ulang ? "on" : ""}" aria-label="Ulangi" onclick="NS.ulang=(NS.ulang+1)%3;nsGambarLembar()">${nsSvg("ulang", 22)}${NS.ulang === 2 ? "<em>1</em>" : ""}</button></div>
    <div class="ns-daftar"><p>Daftar Putar</p>${L.map((n, i) => `<button class="${i === NS.i ? "on" : ""}" onclick="nsPutar(${i})"><span class="ns-no">${i === NS.i && main ? `<span class="ns-gel kecil"><i></i><i></i><i></i></span>` : i + 1}</span><span class="ns-dj"><b>${escP(n.judul)}</b><small>${escP(n.ket || "Nasyid Al-Umm")}</small></span><small>${nsWaktu(n.d)}</small></button>`).join("")}</div>`;
  const rel = $p("ns-rel");
  if (rel) {
    const geser = (ev) => { if (!NS.a || !NS.a.duration) return; const r = rel.getBoundingClientRect(); NS.a.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * NS.a.duration; };
    rel.onpointerdown = (ev) => { rel.setPointerCapture(ev.pointerId); rel.classList.add("tekan"); geser(ev); rel.onpointermove = geser; };
    rel.onpointerup = rel.onpointercancel = () => { rel.classList.remove("tekan"); rel.onpointermove = null; };
  }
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
      NS.a.ontimeupdate = () => { const m = $p("ns-maju"), k = $p("ns-kini"), z = $p("ns-sisa"), d = NS.a.duration; if (m && d) m.style.width = (NS.a.currentTime / d) * 100 + "%"; if (k) k.textContent = nsWaktu(NS.a.currentTime); if (z && d) z.textContent = "-" + nsWaktu(d - NS.a.currentTime); };
      NS.a.onended = () => { if (NS.ulang === 2) { NS.a.currentTime = 0; NS.a.play(); } else if (NS.ulang === 0 && !NS.acak && NS.i === NS.daftar.length - 1) nsSegarkan(); else nsLompat(1, true); }; NS.a.onplay = NS.a.onpause = nsSegarkan;
    }
    NS.a.src = NS.url[x.id]; NS.muat = false; await NS.a.play();
    if ("mediaSession" in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: x.judul, artist: "Nasyid Al-Umm", artwork: [{ src: "assets/aoc/logo-rt.png", sizes: "360x360", type: "image/png" }] }); navigator.mediaSession.setActionHandler("nexttrack", () => nsLompat(1)); navigator.mediaSession.setActionHandler("previoustrack", () => nsLompat(-1)); } catch (e) {} }
  } catch (e) { NS.muat = false; toastP(e.message || "Nasyid belum bisa diputar"); }
  nsSegarkan();
}
function nsPutarJeda() { if (NS.muat) return; if (!NS.a || NS.i < 0) return nsPutar(Math.max(0, NS.i)); if (NS.a.paused) NS.a.play(); else NS.a.pause(); }
function nsLompat(arah) { const n = (NS.daftar || []).length; if (!n) return; if (NS.acak && n > 1) { let j; do { j = Math.floor(Math.random() * n); } while (j === NS.i); return nsPutar(j); } if (arah < 0 && NS.a && NS.a.currentTime > 3) { NS.a.currentTime = 0; return; } nsPutar((Math.max(0, NS.i) + arah + n) % n); }
function nsHenti() { if (NS.a) { NS.a.pause(); NS.a.currentTime = 0; } NS.i = -1; nsSegarkan(); }
// ── pemutar melayang gaya PSB: tombol bulat di kiri bawah, panel judul terbuka sebentar lalu mengecil lagi ──
//    Tidak menghalangi tombol di belakangnya (hanya tombol bulat yang bisa diketuk), tersembunyi saat lembar
//    (Profil, Nasyid, dll.) terbuka dan di layar masuk.
let _nsTutupPanel = 0;
function nsBukaPanel(ms) { const m = $p("ns-mini"); if (!m) return; m.classList.add("buka"); clearTimeout(_nsTutupPanel); _nsTutupPanel = setTimeout(() => m.classList.remove("buka"), ms || 3500); }
function nsTombol() {
  if (!NS.a || NS.i < 0) { bukaNasyid(); return; } // belum memilih: buka daftar nasyid
  nsPutarJeda(); nsBukaPanel(NS.a.paused ? 3500 : 6000);
}
function nsSegarkan() {
  nsGambarLembar();
  let m = $p("ns-mini");
  const tampil = (NS.daftar || []).length && P.data && !($p("nav") || {}).hidden;
  if (!tampil) { if (m) m.remove(); return; }
  if (!m) { m = document.createElement("div"); m.id = "ns-mini"; m.className = "ns-mini"; document.body.appendChild(m); }
  const x = (NS.daftar || [])[NS.i], main = NS.a && !NS.a.paused;
  m.classList.toggle("main", !!main);
  m.innerHTML = `<button class="ns-bulat" aria-label="${main ? "Jeda Nasyid" : "Putar Nasyid"}" onclick="nsTombol()"><span class="ns-cakram"></span><span class="ns-ikon">${NS.muat ? "◌" : main ? "❚❚" : "♫"}</span></button>
    <div class="ns-panel"><span class="ns-gel kecil"><i></i><i></i><i></i></span><span class="ns-mini-judul" onclick="bukaNasyid()"><b>${x ? escP(x.judul) : "Nasyid Al-Umm"}</b><small>${x ? "Ketuk untuk daftar nasyid" : (NS.daftar || []).length + " nasyid"}</small></span>
    <button class="ns-kecil" aria-label="Nasyid Berikutnya" onclick="nsLompat(1);nsBukaPanel()">⏭</button>${x ? `<button class="ns-kecil" aria-label="Matikan Nasyid" onclick="nsHenti()">✕</button>` : ""}</div>`;
}

// santri tidak bisa "simpan audio" dari menu tekan-lama
document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".ns-layar,.ns-mini")) e.preventDefault(); });
// pemutar disembunyikan selama lembar apa pun terbuka (Profil, Nasyid, dll.), muncul lagi saat ditutup
(function () {
  const pasang = () => { const l = $p("lapis"); if (!l) return setTimeout(pasang, 500); new MutationObserver(() => document.body.classList.toggle("ada-lembar", l.classList.contains("buka") || !!document.querySelector(".ns-layar.buka"))).observe(l, { attributes: true, attributeFilter: ["class"] }); };
  pasang();
  // muncul setelah santri masuk (beranda tampil), hilang di layar masuk
  setInterval(() => { if (NS.daftar === null && typeof P !== "undefined" && P.data) nsMuatDaftar().then(nsSegarkan); else if (NS.daftar) { const ada = !!$p("ns-mini"), harus = (NS.daftar || []).length && P.data && !($p("nav") || {}).hidden; if (ada !== !!harus) nsSegarkan(); } }, 1500);
})();
