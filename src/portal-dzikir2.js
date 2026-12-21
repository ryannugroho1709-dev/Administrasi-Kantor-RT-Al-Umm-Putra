// ═══════════════════════════════════════════════════════════
//  PORTAL SANTRI — pembungkus Dzikir Pagi & Petang (src/portal-dzikir.js = salinan dari aplikasi Kesantrian)
//  · dibuka dari menu Tahfizh (lembar), warna ikut tema jenjang (--c1b / --c2b / --g2)
//  · dialog bertema (tanpa confirm/prompt bawaan)
//  · hiasan: pita bintang islami, matahari/bulan mengapung, taburan cahaya saat dzikir selesai
//  · tersambung ke Mutaba'ah: selesai semua dzikir pagi/petang → amal "Dzikir Pagi/Petang" hari itu tercentang
// ═══════════════════════════════════════════════════════════
(function () {
  const css = `
.dz-wadah{--surface:#fff;--text-primary:var(--tx,#1f1b2e);--text-secondary:#5a5474;--accent:var(--c1b);--accent2:var(--c2b);--nd:rgba(15,23,42,.10);--nl:rgba(255,255,255,.95);--accent-rgb:29,67,196;position:relative}
.t-Pi .dz-wadah{--accent-rgb:124,58,237}.t-A .dz-wadah{--accent-rgb:21,160,70}
.dz-wadah .flex{display:flex}.dz-wadah .flex-1{flex:1 1 0%}.dz-wadah .flex-col{flex-direction:column}.dz-wadah .flex-wrap{flex-wrap:wrap}.dz-wadah .shrink-0{flex-shrink:0}.dz-wadah .min-w-0{min-width:0}
.dz-wadah .items-center{align-items:center}.dz-wadah .items-start{align-items:flex-start}.dz-wadah .justify-center{justify-content:center}.dz-wadah .text-center{text-align:center}
.dz-wadah .gap-1\\.5{gap:6px}.dz-wadah .gap-2{gap:8px}.dz-wadah .gap-2\\.5{gap:10px}.dz-wadah .gap-3{gap:12px}.dz-wadah .gap-4{gap:16px}.dz-wadah .gap-5{gap:20px}
.dz-wadah .mb-1\\.5{margin-bottom:6px}.dz-wadah .mb-2{margin-bottom:8px}.dz-wadah .mb-3{margin-bottom:12px}.dz-wadah .mt-3{margin-top:12px}.dz-wadah .mt-4{margin-top:16px}.dz-wadah .my-3{margin-top:12px;margin-bottom:12px}
.dz-wadah .p-3\\.5{padding:14px}.dz-wadah .p-4{padding:16px}.dz-wadah .px-3{padding-left:12px;padding-right:12px}.dz-wadah .px-3\\.5{padding-left:14px;padding-right:14px}.dz-wadah .px-4{padding-left:16px;padding-right:16px}
.dz-wadah .py-1\\.5{padding-top:6px;padding-bottom:6px}.dz-wadah .py-2{padding-top:8px;padding-bottom:8px}.dz-wadah .py-2\\.5{padding-top:10px;padding-bottom:10px}
.dz-wadah .rounded-xl{border-radius:12px}.dz-wadah .rounded-2xl{border-radius:18px}.dz-wadah .rounded-3xl{border-radius:24px}.dz-wadah .rounded-full{border-radius:999px}
.dz-wadah .w-full{width:100%}.dz-wadah .w-6{width:24px}.dz-wadah .h-6{height:24px}.dz-wadah .w-7{width:28px}.dz-wadah .h-7{height:28px}.dz-wadah .w-11{width:44px}.dz-wadah .h-11{height:44px}
.dz-wadah .text-white{color:#fff}.dz-wadah .font-bold{font-weight:700}.dz-wadah .font-extrabold{font-weight:800}.dz-wadah .font-black{font-weight:900}
.dz-wadah .text-\\[10\\.5px\\]{font-size:10.5px}.dz-wadah .text-\\[11px\\]{font-size:11px}.dz-wadah .text-\\[12px\\]{font-size:12px}.dz-wadah .text-\\[22px\\]{font-size:22px}
.dz-wadah .neu-flat{background:var(--surface);box-shadow:0 8px 22px -14px rgba(15,23,42,.45),0 0 0 1px rgba(15,23,42,.05)}
.dz-wadah .neu-press:active{transform:scale(.97)}
.dz-wadah button{font-family:inherit}
.dz-pita{position:relative;overflow:hidden;border-radius:22px;margin:0 0 12px;padding:14px 16px;color:#fff;background:linear-gradient(135deg,var(--g2),var(--c1b) 60%,var(--c2b))}
.dz-pita::before{content:"";position:absolute;inset:0;opacity:.16;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'%3E%3Cg fill='none' stroke='%23fff' stroke-width='1.2'%3E%3Cpath d='M22 4l5 13 13 5-13 5-5 13-5-13-13-5 13-5z'/%3E%3Crect x='14' y='14' width='16' height='16' transform='rotate(45 22 22)'/%3E%3C/g%3E%3C/svg%3E");background-size:44px 44px}
.dz-pita b{position:relative;display:block;font-size:15px;font-weight:900}.dz-pita small{position:relative;display:block;font-size:11.5px;opacity:.9;margin-top:2px;line-height:1.45}
.dz-pita .dz-ar{position:relative;display:block;font-family:'Amiri Quran','Amiri',serif;font-size:20px;margin-top:6px;text-align:right;line-height:1.9}
.dz-langit{position:absolute;right:12px;top:8px;font-size:34px;animation:dzApung 4s ease-in-out infinite;filter:drop-shadow(0 6px 12px rgba(0,0,0,.25))}
.dz-kilat{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;opacity:.0;animation:dzKedip 3s ease-in-out infinite}
@keyframes dzApung{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
@keyframes dzKedip{0%,100%{opacity:0;transform:scale(.5)}50%{opacity:.9;transform:scale(1)}}
.dz-tabur{position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden}
.dz-tabur i{position:absolute;top:-20px;font-style:normal;font-size:20px;animation:dzJatuh 2.6s ease-in forwards}
@keyframes dzJatuh{to{transform:translateY(110vh) rotate(260deg);opacity:.2}}
.dz-tanya{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:24px}
.dz-tanya>div{width:min(100%,340px);background:#fff;border-radius:22px;padding:18px;box-shadow:0 30px 60px -20px rgba(0,0,0,.5)}
.dz-tanya p{margin:0 0 14px;font-size:14px;font-weight:700;color:var(--tx,#1f1b2e);line-height:1.5}
.dz-tanya input{width:100%;box-sizing:border-box;border:1.5px solid rgba(0,0,0,.12);border-radius:12px;padding:10px 12px;font:inherit;font-size:15px;margin-bottom:12px}
.dz-tanya .dz-tb{display:flex;gap:8px}.dz-tanya button{flex:1;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:800;font-size:13px;cursor:pointer}
.dz-tanya .ya{color:#fff;background:linear-gradient(135deg,var(--c1a),var(--c1b))}.dz-tanya .tidak{background:rgba(0,0,0,.06);color:#334155}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

// dialog bertema pengganti confirm/prompt
function dzTanya(pesan) {
  return new Promise((selesai) => {
    const o = document.createElement("div"); o.className = "dz-tanya";
    o.innerHTML = `<div><p>${escH(pesan)}</p><div class="dz-tb"><button class="tidak">Batal</button><button class="ya">Ya</button></div></div>`;
    const tutup = (v) => { o.remove(); selesai(v); };
    o.querySelector(".tidak").onclick = () => tutup(false); o.querySelector(".ya").onclick = () => tutup(true);
    document.body.appendChild(o);
  });
}
function dzTanyaIsi(pesan, awal) {
  return new Promise((selesai) => {
    const o = document.createElement("div"); o.className = "dz-tanya";
    o.innerHTML = `<div><p>${escH(pesan)}</p><input type="text" inputmode="numeric" value="${escH(awal || "")}"><div class="dz-tb"><button class="tidak">Batal</button><button class="ya">Simpan</button></div></div>`;
    const inp = o.querySelector("input"), tutup = (v) => { o.remove(); selesai(v); };
    o.querySelector(".tidak").onclick = () => tutup(null); o.querySelector(".ya").onclick = () => tutup(inp.value);
    document.body.appendChild(o); setTimeout(() => inp.focus(), 50);
  });
}

function bukaDzikir() {
  const jam = new Date(Date.now() + 8 * 3600000).getUTCHours(), pagi = jam < 12;
  lembar("Dzikir Pagi & Petang", `<div id="page-dzikir" class="dz-wadah">
    <div class="dz-pita"><span class="dz-langit">${pagi ? "🌅" : "🌙"}</span>${[[12, 70], [38, 18], [62, 64], [84, 30]].map(([x, y], i) => `<span class="dz-kilat" style="left:${x}%;top:${y}%;animation-delay:${i * 0.7}s"></span>`).join("")}
      <b>Bentengi Harimu dengan Dzikir</b><small>Baca dengan tenang, ketuk kartu untuk menghitung. Semoga Allah menjagamu.</small>
      <span class="dz-ar">فَاذْكُرُونِي أَذْكُرْكُمْ</span></div>
    <div id="dz-isi"></div></div>`);
  initDzikirPage();
}

// ── sambungan ke Mutaba'ah + taburan cahaya saat selesai ──
const _dzRenderAsli = dzRender;
dzRender = function () { _dzRenderAsli(); try { dzCekSelesai(); } catch (e) {} };
function dzTabur() {
  const w = document.createElement("div"); w.className = "dz-tabur";
  const ikon = DZ.mode === "p" ? ["✨", "🌟", "☀️", "⭐"] : ["✨", "🌙", "⭐", "💫"];
  w.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.8}s;font-size:${14 + Math.random() * 14}px">${ikon[i % ikon.length]}</i>`).join("");
  document.body.appendChild(w); setTimeout(() => w.remove(), 3800);
}
async function dzCekSelesai() {
  if (DZ.mode !== "p" && DZ.mode !== "s") return;
  const daftar = dzDaftar(); if (!daftar.length || dzHitungSelesai() !== daftar.length) return;
  const tgl = dzTanggal(), kunci = "dz_mtb_" + tgl + "_" + DZ.mode;
  if (localStorage.getItem(kunci)) return;
  localStorage.setItem(kunci, "1");
  dzTabur();
  if (typeof api !== "function" || typeof kirim !== "function") return;
  try {
    const bln = tgl.slice(0, 7), d = await api("mutabaah", { bulan: bln });
    const amal = d.amal && d.amal.length ? d.amal : (typeof AMAL_BAWAAN !== "undefined" ? AMAL_BAWAAN : []);
    const a = amal.find((x) => (DZ.mode === "p" ? /dzikir\s*pagi/i : /dzikir\s*(petang|sore)/i).test(x.n));
    if (!a) return;
    const m = (+((d.isi || {})[tgl.slice(8, 10)]) || 0) | (1 << a.b);
    await kirim("mutabaah", { tgl, m });
    if (typeof MTB !== "undefined" && MTB.bulan === bln) MTB.isi[tgl.slice(8, 10)] = m;
    if (typeof toastP === "function") toastP(`Alhamdulillah, ${a.n} tercentang di Mutaba'ah`);
  } catch (e) { localStorage.removeItem(kunci); }
}
