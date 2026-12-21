// ============================================================
//  MONITOR AOC (layar proyektor 16:9, 1920x1080) — tampilan & animasi diadaptasi dari
//  Lisan Champions (aplikasi lama milik sekolah): lobi, intro babak, soal + timer cincin,
//  hitung mundur 3-2-1, jeda, reveal + persen benar + penjawab tercepat, papan skor
//  bergerak (FLIP), eliminasi, podium juara.
//  Dipakai champions.html saat ?layar=1. Data dari live AOC (S.d).
// ============================================================
const MON = (() => {
  let stage, scr, kunciLayar = "", timers = [], loopT = null, stopDebu = null, stopKonf = null, ansShown = -1, revealKey = "", l3T = null, sisaMin = {};
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pad2 = (n) => String(n).padStart(2, "0");
  const fmt = (n) => Math.round(n).toLocaleString("id-ID");
  const isAr = (s) => /[\u0600-\u06FF]/.test(String(s || ""));
  const T = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const bersih = () => { timers.forEach(clearTimeout); timers = []; };
  const PAL = [["#14B8B0", "#0A5F5A"], ["#C8102E", "#5E0716"], ["#F5B41A", "#9A5B05"], ["#3B82F6", "#1E3A8A"], ["#8B5CF6", "#4C1D95"], ["#22D39B", "#0B6B4C"], ["#EC4899", "#831843"], ["#06B6D4", "#164E63"], ["#F97316", "#7C2D12"], ["#64748B", "#1E293B"]];
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const inisial = (n) => String(n || "?").replace(/^(muhammad|muh|m\.|ahmad|siti|nur)\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  const ava = (pid, nama, gaya) => { const p = PAL[hash(pid) % PAL.length]; return `<div class="ava" style="--a1:${p[0]};--a2:${p[1]};${gaya || ""}">${esc(inisial(nama))}</div>`; };
  const NAMA = (v, p) => (v.nama || {})[p] || ["?", ""];
  const MODE_T = { biasa: "Poin Normal", ganda: "Poin Ganda ×2", nyawa: "Bertahan 3 Nyawa" };
  const JENIS_T = { sambung: "Sambung Ayat", awal: "Awal Surah", akhir: "Akhir Surah", hilang: "Kata Hilang", kilat: "Memori Kilat", hitung: "Hitung Cepat", loncat: "Loncat Ayat", mundur: "Sambung Mundur", nomor: "Nomor Ayat", susun: "Susun Urutan", tukar: "Kata Ditukar", mirip: "Ayat Mirip", halaman: "Posisi Halaman", potong: "Tebak Potongan" };
  const LOGO = (s) => `<img class="emblem school" src="assets/aoc/logo-rt.png" style="width:${s}px;height:${s}px;object-fit:contain" alt="Logo">`;

  function chrome() {
    return `<div class="m-floor"></div><div class="m-spot s1"></div><div class="m-spot s2"></div><canvas class="m-dust"></canvas>
      <div class="m-led top"></div><div class="m-led bot"></div><div class="m-edge l"></div><div class="m-edge r"></div>
      <div class="m-corner tl"></div><div class="m-corner tr"></div><div class="m-corner bl"></div><div class="m-corner br"></div>
      <div class="m-header"><div class="brand">${LOGO(70)}<div><div class="brand-t">AL-UMM OF <b>CHAMPIONS</b></div><div class="brand-s">PKBM Al Umm Barabai · Rumah Tahfizh Al Umm</div></div></div>
      <div class="m-hcenter"><div class="m-round" id="mRound" style="display:none"></div></div><div class="m-live"><i></i>LIVE</div></div>
      <div class="m-screen" id="mScreen"></div><div id="mL3"></div><div class="scanlines"></div><div class="m-glitch" id="mGlitch"></div><canvas class="m-fx" id="mFx"></canvas>`;
  }
  function pasang() {
    if (stage) return;
    const wrap = document.createElement("div"); wrap.className = "m-wrap"; wrap.id = "monWrap";
    wrap.innerHTML = `<div class="stage" id="stage">${chrome()}</div>`; document.body.appendChild(wrap);
    stage = wrap.querySelector("#stage"); scr = stage.querySelector("#mScreen");
    const pas = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; stage.style.left = (innerWidth - 1920 * s) / 2 + "px"; stage.style.top = (innerHeight - 1080 * s) / 2 + "px"; };
    pas(); addEventListener("resize", pas);
    stopDebu = debu(stage.querySelector(".m-dust"));
    loopT = setInterval(detak, 100);
  }
  function tampil(html) { scr.className = "m-screen"; void scr.offsetWidth; scr.innerHTML = html; scr.className = "m-screen enter"; }
  function glitch() { const g = stage.querySelector("#mGlitch"); g.classList.remove("go"); void g.offsetWidth; g.classList.add("go"); }
  function lencana(l, v, f) {
    const b = stage.querySelector("#mRound"), bab = l.babak[v.b] || {};
    if (!f || f === "lobi") { b.style.display = "none"; return; }
    b.style.display = ""; b.textContent = f === "juara" ? "GRAND FINAL" : `Babak ${v.b + 1}${f === "soal" || f === "jawaban" ? "  ·  " + bab.nama : ""}`;
  }
  // ---------- LOBI ----------
  function lobi(l, v) {
    const n = (v.aktif || []).length;
    tampil(`<div class="lb"><div class="lb-emb"><div class="lb-ring"></div><div class="lb-ring r2"></div><div class="lb-ring r3"></div><div class="lb-orbit"></div>${LOGO(240)}</div>
      <div class="lb-title">AL-UMM OF CHAMPIONS</div><div class="lb-ar">أَبْطَالُ الْأُمِّ</div><div class="lb-sub">${esc(l.judul)} · ${esc(l.katTeks || "")}</div>
      <div class="lb-stats"><div class="stat-card"><b>${n}</b><span>Peserta</span></div><div class="stat-card"><b id="lbOn">${v.nHadir || 0}</b><span>HP Terhubung</span></div><div class="stat-card"><b>${l.babak.length}</b><span>Babak</span></div></div>
      <div class="lb-wait">Peserta: buka <b style="color:var(--tosca2)">${esc(location.host)}/champions</b> lalu masukkan kode <i></i><i></i><i></i></div></div>`);
  }
  // ---------- SIAP-SIAP: papan nama semua peserta + hitung mundur besar ----------
  function siap(l, v) {
    const ps = (v.aktif || []).slice().sort((a, b) => String(NAMA(v, a)[0]).localeCompare(String(NAMA(v, b)[0]))), n = ps.length, kol = n <= 8 ? 4 : n <= 15 ? 5 : n <= 24 ? 6 : 8;
    tampil(`<div class="sp"><div class="sp-kick">${esc(l.judul)}</div><div class="sp-title">BERSIAPLAH</div><div class="sp-sub">${n} PESERTA · ${l.babak.length} BABAK · DIMULAI DENGAN ${esc(String((l.babak[0] || {}).nama || "").toUpperCase())}</div>
      <div class="sp-cd"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="bg"/><circle cx="100" cy="100" r="88" class="fg" id="spRing"/></svg><b id="spN">10</b></div>
      <div class="sp-grid" style="grid-template-columns:repeat(${kol},1fr)">${ps.map((p, i) => { const nm = NAMA(v, p); return `<div class="sp-chip" style="animation-delay:${0.3 + i * 0.05}s">${ava(p, nm[0])}<div style="min-width:0"><div class="en">${esc(nm[0])}</div><div class="er">${esc(nm[1] || "")}</div></div></div>`; }).join("")}</div></div>`);
    const total = Math.max(1000, v.t0 - (v.tMulai || kini())), ring = stage.querySelector("#spRing"), num = stage.querySelector("#spN"), keliling = 2 * Math.PI * 88; let lalu = -1;
    (function langkah() {
      if (!num || !num.isConnected) return;
      const sisa = v.t0 - kini(), dt = Math.max(0, Math.ceil(sisa / 1000));
      ring.style.strokeDasharray = keliling; ring.style.strokeDashoffset = keliling * (1 - Math.max(0, Math.min(1, sisa / Math.max(total, 10000))));
      if (dt !== lalu) { lalu = dt; num.textContent = dt > 0 ? dt : "بِسْمِ اللّٰهِ"; num.className = dt > 0 ? "pop" : "ar"; }
      if (sisa > -100) T(langkah, 80);
    })();
  }
  // ---------- INTRO BABAK ----------
  function intro(l, v) {
    const r = l.babak[v.b] || {}, judul = String(r.nama || "").toUpperCase(), akhir = v.b === l.babak.length - 1;
    let huruf = ""; for (let i = 0; i < judul.length; i++) huruf += judul[i] === " " ? " " : `<span class="l" style="animation-delay:${0.45 + i * 0.05}s">${esc(judul[i])}</span>`;
    const n = (v.aktif || []).length;
    tampil(`<div class="in"><div class="in-bar"></div><div class="in-kick">${akhir ? "BABAK FINAL" : "BABAK " + (v.b + 1)}</div><div class="in-title glitch">${huruf}</div>
      <div class="in-chips"><div class="stat-card" style="animation-delay:1.5s"><b>${r.n}</b><span>Soal</span></div>
      <div class="stat-card" style="animation-delay:1.65s"><b>${r.waktu}</b><span>Detik / Soal</span></div>
      <div class="stat-card" style="animation-delay:1.8s"><b style="font-size:34px;line-height:52px;white-space:nowrap">${esc(MODE_T[r.mode] || MODE_T.biasa)}</b><span>Aturan Poin</span></div>
      <div class="stat-card" style="animation-delay:1.95s"><b style="color:var(--amber)">${n}→${akhir ? 3 : Math.min(n, r.lolos || n)}</b><span>${akhir ? "JUARA 1–3" : (r.lolos || n) + " LOLOS"}</span></div></div></div>`);
  }
  // ---------- SOAL ----------
  const kilatSisa = (v) => v.q && v.q.kilat ? Math.ceil((v.t0 + v.q.kilat * 1000 - kini()) / 1000) : 0;
  function poin(v) { return (v.mode === "ganda" ? 2 : 1) * 150; }
  function bintang(lv) { lv = Math.max(1, Math.min(5, lv || 1)); return `<span class="stars">${"★".repeat(lv)}<span class="off">${"★".repeat(5 - lv)}</span></span>`; }
  function kartuSoal(l, v, rv) {
    const q = v.q || {}, kilat = q.kilat && !rv && kilatSisa(v) > 0;
    let h = `<div class="qs-prompt">${esc(q.tanya || "")}</div>`;
    if (q.teks && (kilat || !q.kilat || rv)) h += `<div class="qs-text ${isAr(q.teks) ? "ar" : "en"}" dir="auto"${kilat ? ' style="font-size:64px"' : ""}>${esc(q.teks)}</div>`;
    if (kilat) return h + `<div class="qs-hint"><span class="kb">⚡</span>HAFALKAN! Teks hilang dalam ${kilatSisa(v)} detik</div>`;
    const opsi = q.opsi || [], tot = rv ? (v.stat || []).reduce((a, b) => a + b, 0) : 0;
    h += `<div class="m-opts">${opsi.map((o, i) => { const pct = rv && tot ? Math.round(((v.stat || [])[i] || 0) * 100 / tot) : 0; return `<div class="m-opt${rv ? (i === v.kunci ? " ok" : " no") : ""}"><span class="ol">${"ABCDEF"[i]}</span><span class="ot ${isAr(o) ? "ar" : ""}" dir="auto">${esc(o)}</span>${rv ? `<span class="opct" style="opacity:1">${pct}%</span><span class="obar" data-w="${pct}"></span>` : ""}</div>`; }).join("")}</div>`;
    return h;
  }
  function layarSoal(l, v, rv) {
    const r = l.babak[v.b] || {}, q = v.q || {};
    let h = `<div class="qs"><div class="qs-main"><div class="qs-meta"><div class="qs-num">SOAL ${pad2(v.k + 1)} / ${pad2(r.n || 1)}</div><div class="qs-type">${esc(JENIS_T[q.jenis] || q.jenis || "Tahfizh")} · TAHFIZH</div>${bintang(q.lv)}<div class="qs-pts">${fmt(poin(v))} PTS</div></div>
      <div class="qs-card">${kartuSoal(l, v, rv)}</div>${rv && v.ref ? `<div class="rv-explain mt16"><b>KETERANGAN</b>${esc(v.ref)}</div>` : ""}</div><div class="qs-side" id="qsSide">`;
    if (!rv) {
      const n = (v.aktif || []).length;
      h += `<div class="timer" id="mTimer"><svg viewBox="0 0 200 200"><circle class="tr-bg" cx="100" cy="100" r="86"/><circle class="tr-tick" cx="100" cy="100" r="70"/><circle class="tr-fg" id="mRing" cx="100" cy="100" r="86" stroke-dasharray="540.35" stroke-dashoffset="0"/></svg><div class="tnum" id="mTnum">--</div><div class="tlab">DETIK</div></div>
        <div class="ans-box"><div class="ans-n" id="mAnsN"><span>0</span><small> / ${n}</small></div><div class="ans-l">Sudah Menjawab</div><div class="ans-bar"><i id="mAnsBar"></i></div><div class="ans-dots" id="mDots">${"<i></i>".repeat(Math.min(100, n))}</div></div>`;
    } else {
      h += `<div class="rv-pct"><svg viewBox="0 0 200 200"><circle class="pb" cx="100" cy="100" r="80"/><circle class="pf" id="mPctRing" cx="100" cy="100" r="80" stroke-dasharray="502.65" stroke-dashoffset="502.65"/></svg><div class="pn"><span id="mPctN">0%</span><small>MENJAWAB BENAR</small></div></div><div class="rv-fast"><h4>⚡ Tercepat & Benar</h4>`;
      const c = v.cepat || [];
      h += c.length ? c.map((x, i) => `<div class="rv-f" style="animation-delay:${0.4 + i * 0.15}s"><span class="fr">${i + 1}</span><span class="fn">${esc(NAMA(v, x[0])[0])}</span><span class="ft">${(x[1] / 1000).toFixed(2).replace(".", ",")} dtk</span></div>`).join("") : `<div class="muted" style="font-size:20px">Belum ada yang menjawab benar.</div>`;
      h += `</div>`;
    }
    return h + `</div></div>`;
  }
  function soal(l, v) {
    tampil(layarSoal(l, v, null)); ansShown = -1; perbaruiJawab(v);
    if (v.t0 - kini() > 400) hitungMundur(v);
  }
  function hitungMundur(v) {
    const ov = document.createElement("div"); ov.className = "m-cd"; scr.appendChild(ov);
    let akhir = -1; const kk = v.b + "-" + v.k;
    (function langkah() {
      const d = S.d && S.d.live; if (!d || d.fase !== "soal" || d.b + "-" + d.k !== kk || !ov.parentNode) return;
      const sisa = d.t0 - kini(), n = Math.ceil(sisa / 1000);
      if (sisa <= 0) { ov.classList.add("go"); ov.innerHTML = "<b>MULAI!</b>"; T(() => ov.remove(), 450); return; }
      if (n !== akhir) { akhir = n; ov.innerHTML = `<span>${n > 3 ? "SIAP?" : "BERSIAP"}</span><b class="pop">${Math.min(3, n)}</b>`; }
      T(langkah, 60);
    })();
  }
  function perbaruiJawab(v) {
    const el = stage.querySelector("#mAnsN"); if (!el) return;
    const n = v.nJawab || 0, tot = (v.aktif || []).length; if (n === ansShown) return; ansShown = n;
    el.innerHTML = `<span class="bump">${n}</span><small> / ${tot}</small>`;
    const bar = stage.querySelector("#mAnsBar"); if (bar) bar.style.width = (tot ? (n * 100) / tot : 0) + "%";
    stage.querySelectorAll("#mDots i").forEach((d, i) => { d.className = i < Math.round((n * Math.min(100, tot)) / Math.max(1, tot)) ? "on" : ""; });
  }
  // detik: hanya boleh BERKURANG (tidak naik-turun karena selisih jam HP/server)
  function detak() {
    const v = S.d && S.d.live; if (!v || v.fase !== "soal") return;
    const tm = stage.querySelector("#mTimer"); if (!tm) return;
    const dur = v.dur * 1000, kk = [v.b, v.k, v.dur, v.jeda != null].join("|");
    let sisa = v.jeda != null ? v.jeda : Math.max(0, Math.min(dur, v.t0 + dur - kini()));
    if (v.jeda == null && sisaMin[kk] != null) sisa = Math.min(sisa, sisaMin[kk]); sisaMin[kk] = sisa;
    const ring = stage.querySelector("#mRing"), num = stage.querySelector("#mTnum"); let pz = scr.querySelector(".m-pause");
    if (v.jeda != null && !pz) { pz = document.createElement("div"); pz.className = "m-pause"; pz.innerHTML = "<b>⏸ DIJEDA</b><span>Mohon tunggu sebentar</span>"; scr.appendChild(pz); }
    if (v.jeda == null && pz) pz.remove();
    ring.setAttribute("stroke-dashoffset", String(540.35 * (1 - sisa / dur)));
    if (v.jeda != null) { tm.className = "timer paused"; num.textContent = "JEDA"; return; }
    const det = Math.ceil(sisa / 1000); num.textContent = det; tm.className = "timer" + (det <= 5 ? " warn" : "");
  }
  // ---------- JAWABAN (REVEAL) ----------
  function jawaban(l, v) {
    const key = v.b + "-" + v.k;
    if (revealKey !== key) {
      revealKey = key;
      tampil(layarSoal(l, v, null).replace('<div class="qs">', '<div class="qs" style="filter:blur(2px) brightness(.6)">') + `<div class="drum"><div>JAWABANNYA ADALAH…</div></div>`);
      T(() => bukaJawaban(l, v, true), 2300);
    } else bukaJawaban(l, v, false);
  }
  function bukaJawaban(l, v, baru) {
    v = S.d.live; if (v.fase !== "jawaban") return;
    tampil(layarSoal(l, v, true)); if (baru) glitch();
    const n = (v.aktif || []).length, benar = (v.stat || [])[v.kunci] || 0, pct = n ? Math.round((benar * 100) / n) : 0;
    T(() => {
      stage.querySelectorAll(".m-opt .obar").forEach((b) => (b.style.width = b.dataset.w + "%"));
      const pr = stage.querySelector("#mPctRing"); if (pr) pr.setAttribute("stroke-dashoffset", String(502.65 * (1 - pct / 100)));
      hitungNaik(stage.querySelector("#mPctN"), 0, pct, 1400, "%");
    }, 200);
    if (baru && v.cepat && v.cepat[0]) T(() => lowerThird(v, v.cepat[0]), 1800);
  }
  function lowerThird(v, c) {
    const box = stage.querySelector("#mL3"), n = NAMA(v, c[0]);
    box.innerHTML = `<div class="l3"><div class="l3-main"><div class="l3-ava">${ava(c[0], n[0], "--s:110px;border:3px solid var(--tosca2);font-size:38px")}</div><div class="l3-txt"><div class="l3-name">${esc(n[0])}</div><div class="l3-line"></div><div class="l3-info">${esc(n[1] || "")} · <b>+${fmt(c[2])} POIN</b> · ${(c[1] / 1000).toFixed(2).replace(".", ",")} DTK</div></div></div><div class="l3-rib">⚡ Penjawab Tercepat</div></div>`;
    clearTimeout(l3T); l3T = setTimeout(() => { const e = box.querySelector(".l3"); if (e) e.classList.add("out"); setTimeout(() => (box.innerHTML = ""), 600); }, 5500);
  }
  function hitungNaik(el, dari, ke, ms, akhiran, polos) {
    if (!el) return; const t0 = Date.now();
    (function step() { const p = Math.min(1, (Date.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3), x = fmt(dari + (ke - dari) * e); if (polos === false) el.innerHTML = x + " <small>PTS</small>"; else el.textContent = x + (akhiran || ""); if (p < 1) requestAnimationFrame(step); })();
  }
  // ---------- PAPAN SKOR (baris timbul satu per satu lalu bergeser ke peringkat baru) ----------
  function papanSkor(l, v) {
    const r = l.babak[v.b] || {}, akhirBabak = v.b === l.babak.length - 1, tot = (p) => ((v.total || {})[p] || 0);
    const kini_ = (p) => tot(p) + ((v.skor || {})[p] || 0), lalu = (p) => tot(p) + ((v.klasLama || {})[p] || 0);
    const hidup = (p) => (v.mode === "nyawa" && v.nyawa && v.nyawa[p] === 0 ? 0 : 1), bKini = (p) => (v.skor || {})[p] || 0, bLalu = (p) => (v.klasLama || {})[p] || 0;
    // urutan sama dengan aturan server: nyawa masih ada dulu, lalu nilai babak ini, lalu waktu tercepat
    const urut = (f) => (v.aktif || []).slice().sort((a, b) => hidup(b) - hidup(a) || (f === kini_ ? bKini(b) - bKini(a) : bLalu(b) - bLalu(a)) || ((v.wkt || {})[a] || 0) - ((v.wkt || {})[b] || 0));
    const rows = urut(kini_).slice(0, 15), sebelum = urut(lalu), posLalu = {}; sebelum.forEach((p, i) => (posLalu[p] = i));
    const rankLalu = (p) => (posLalu[p] != null ? posLalu[p] : rows.length) + 1, RH = 47, qn = Math.min(rows.filter(hidup).length || 1, akhirBabak ? 3 : r.lolos || 0, rows.length);
    const urutLalu = rows.slice().sort((a, b) => rankLalu(a) - rankLalu(b)), tempatLalu = {}; urutLalu.forEach((p, i) => (tempatLalu[p] = i));
    const mid = "100px 1fr 120px";
    let h = `<div class="sb-title"><h2>PAPAN SKOR</h2><p>${esc(r.nama || "")} · SETELAH SOAL ${v.k + 1} DARI ${r.n}</p></div><div class="sbt">
      <div class="sbt-head" style="--cols:96px 1fr 180px"><div class="c">RANK</div><div style="display:grid;grid-template-columns:${mid};align-items:center"><div class="c">AVATAR</div><div style="padding-left:6px">NAMA</div><div class="c" style="color:var(--amber)">B${v.b + 1}</div></div><div class="c">TOTAL</div></div>
      <div class="sbt-body" style="overflow:hidden;height:${rows.length * RH + 6}px"><div id="sbtInner" style="position:absolute;left:0;right:0;top:0">`;
    rows.forEach((p, i) => {
      const n = NAMA(v, p), bawah = qn > 0 && i >= qn, nyawa = v.mode === "nyawa" && v.nyawa && v.nyawa[p] != null ? ` <span style="font-size:.8em">${"❤️".repeat(v.nyawa[p])}${"🖤".repeat(Math.max(0, 3 - v.nyawa[p]))}</span>` : "";
      h += `<div class="sbt-row muncul${bawah ? " below" : ""}" data-p="${esc(p)}" style="--cols:96px 1fr 180px;height:${RH - 5}px;transform:translateY(${tempatLalu[p] * RH}px);animation-delay:${0.15 + tempatLalu[p] * 0.09}s">
        <div class="cap"><span class="rk">${pad2(rankLalu(p))}</span></div>
        <div class="mid" style="--midcols:${mid}"><div class="hx"><div class="hexa">${ava(p, n[0])}</div></div><div class="nm">${esc(n[0])}<small>${esc(n[1] || "")}</small>${nyawa}<span class="arrow"></span></div><div class="rc cur">${fmt((v.klasLama || {})[p] || 0)}</div></div>
        <div class="tot"><b class="tv">${fmt(lalu(p))}</b><small>PTS</small></div></div>`;
    });
    if (qn > 0 && qn < rows.length) h += `<div class="sbt-zone" style="top:${qn * RH - 3}px"><span>▲ ZONA LOLOS</span><em>▼ ZONA ${akhirBabak ? "BUKAN JUARA" : "ELIMINASI"}</em></div>`;
    tampil(h + `</div></div></div>`);
    T(() => rows.forEach((p, i) => {
      const row = stage.querySelector(`.sbt-row[data-p="${CSS.escape(p)}"]`); if (!row) return;
      row.style.transition = "transform .9s var(--ease-out)"; row.style.transform = `translateY(${i * RH}px)`;
      row.querySelector(".rk").textContent = pad2(i + 1);
      hitungNaik(row.querySelector(".tv"), lalu(p), kini_(p), 1300, "");
      hitungNaik(row.querySelector(".rc.cur"), (v.klasLama || {})[p] || 0, (v.skor || {})[p] || 0, 1300, "");
      const rl = rankLalu(p); if (rl !== i + 1 && posLalu[p] != null) row.querySelector(".arrow").innerHTML = rl > i + 1 ? `<span style="color:#0b6b4c">▲${rl - i - 1}</span>` : `<span style="color:#9b1a2c">▼${i + 1 - rl}</span>`;
      row.classList.toggle("below", qn > 0 && i >= qn);
    }), 1300 + rows.length * 90);
  }
  // ---------- ELIMINASI ----------
  function eliminasi(l, v) {
    const lolos = v.aktif || [], gugur = v.gugurBabak || [], semua = lolos.map((p) => [p, 1]).concat(gugur.map((p) => [p, 0])).sort((a, b) => String(NAMA(v, a[0])[0]).localeCompare(String(NAMA(v, b[0])[0])));
    const n = semua.length, kol = n <= 6 ? 3 : n <= 12 ? 4 : n <= 30 ? 5 : n <= 60 ? 8 : 10, besar = n <= 30;
    tampil(`<div class="el"><div class="el-head"><h2>ELIMINASI ${esc(String((l.babak[v.b] || {}).nama || "").toUpperCase())}</h2><p><span class="q">${lolos.length} LOLOS</span><span class="o">${gugur.length} TERELIMINASI</span></p></div>
      <div class="el-grid" style="grid-template-columns:repeat(${kol},1fr)">${semua.map(([p, q]) => { const nm = NAMA(v, p); return `<div class="el-chip${besar ? " big" : n > 40 ? " tiny" : ""}" data-q="${q}">${ava(p, nm[0])}<div style="min-width:0"><div class="en">${esc(nm[0])}</div><div class="er">${esc(nm[1] || "")}</div></div></div>`; }).join("")}</div></div>`);
    const chips = [...stage.querySelectorAll(".el-chip")], acak = (a) => a.sort(() => Math.random() - 0.5);
    const keluar = acak(chips.filter((c) => c.dataset.q === "0")), masuk = acak(chips.filter((c) => c.dataset.q === "1"));
    const t0 = 2400, sO = Math.min(140, 2600 / Math.max(1, keluar.length)), sI = Math.min(260, 3200 / Math.max(1, masuk.length));
    keluar.forEach((c, i) => T(() => c.classList.add("out"), t0 + i * sO));
    const t1 = t0 + keluar.length * sO + 500; masuk.forEach((c, i) => T(() => c.classList.add("in"), t1 + i * sI));
  }
  // ---------- JUARA ----------
  function juara(l, v) {
    const pod = v.podium || [], skor = (p) => (v.skor || {})[p] || 0; // peringkat juara memakai nilai babak final
    let h = `<div class="ch"><div class="ch-rays"></div><div class="ch-head"><h2>SANG JUARA</h2><p>${esc(l.judul)}</p></div><div class="ch-pod">`;
    [1, 0, 2].forEach((ix) => { const p = pod[ix]; if (!p) return; const n = NAMA(v, p);
      h += `<div class="ch-col p${ix + 1}"><div class="ch-person">${ix === 0 ? '<div class="ch-crown">👑</div>' : ""}${ava(p, n[0])}<div class="ch-name">${esc(n[0])}</div><div class="ch-sub">${esc(n[1] || "")}</div><div class="ch-pts">${fmt(skor(p))} PTS <small style="opacity:.7;font-size:.6em">FINAL</small></div></div><div class="ch-block"><b>${ix + 1}</b><span>${["JUARA I", "JUARA II", "JUARA III"][ix]}</span></div></div>`; });
    tampil(h + `</div></div>`);
    if (stopKonf) stopKonf(); T(() => (stopKonf = konfeti(stage.querySelector("#mFx"), 9000)), 1900);
  }
  // ---------- efek kanvas ----------
  function debu(cv) {
    const c = cv.getContext("2d"), W = (cv.width = 1920), H = (cv.height = 1080), ps = []; let hidup = true;
    for (let i = 0; i < 70; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.4 + 0.4, vx: (Math.random() - 0.5) * 0.25, vy: -Math.random() * 0.35 - 0.05, a: Math.random() * 0.6 + 0.1, tw: Math.random() * 6, col: Math.random() < 0.8 ? "46,230,214" : "245,180,26" });
    (function loop() { if (!hidup) return; c.clearRect(0, 0, W, H); for (const p of ps) { p.x += p.vx; p.y += p.vy; p.tw += 0.03; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } const al = p.a * (0.6 + 0.4 * Math.sin(p.tw)); c.beginPath(); c.fillStyle = `rgba(${p.col},${al})`; c.shadowBlur = 8; c.shadowColor = `rgba(${p.col},1)`; c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); } requestAnimationFrame(loop); })();
    return () => (hidup = false);
  }
  function konfeti(cv, ms) {
    const c = cv.getContext("2d"), W = (cv.width = 1920), H = (cv.height = 1080), ps = [], mulai = Date.now(), cols = ["#2EE6D6", "#14B8B0", "#F5B41A", "#FFD54A", "#C8102E", "#ffffff", "#22D39B"]; let hidup = true;
    const tambah = (n) => { for (let i = 0; i < n; i++) ps.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.4, w: Math.random() * 12 + 6, h: Math.random() * 8 + 4, vy: Math.random() * 3 + 2, vx: (Math.random() - 0.5) * 2, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, sw: Math.random() * 6, col: cols[i % cols.length] }); };
    tambah(220);
    (function loop() { if (!hidup) return; c.clearRect(0, 0, W, H); if (Date.now() - mulai < ms && ps.length < 500) tambah(4);
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.y += p.vy; p.sw += 0.05; p.x += p.vx + Math.sin(p.sw) * 1.2; p.r += p.vr; if (p.y > H + 30) { ps.splice(i, 1); continue; } c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.sw))); c.restore(); }
      if (ps.length) requestAnimationFrame(loop); else c.clearRect(0, 0, W, H); })();
    return () => { hidup = false; c.clearRect(0, 0, W, H); };
  }
  // ---------- pengatur layar ----------
  function render(l, v, f) {
    pasang(); document.getElementById("monWrap").style.display = "";
    lencana(l, v, f);
    const kunci = [f, v.b, v.k, f === "soal" && v.q && v.q.kilat ? kilatSisa(v) > 0 : 0].join("|");
    if (kunci === kunciLayar) { if (f === "soal") perbaruiJawab(v); if (f === "lobi") { const o = stage.querySelector("#lbOn"); if (o) o.textContent = v.nHadir || 0; } return; }
    const gantiSoalKilat = kunciLayar.split("|").slice(0, 3).join("|") === kunci.split("|").slice(0, 3).join("|") && f === "soal";
    kunciLayar = kunci; bersih(); stage.querySelector("#mL3").innerHTML = "";
    if (stopKonf && f !== "juara") { stopKonf(); stopKonf = null; }
    if (!gantiSoalKilat) glitch();
    if (!f || f === "lobi") return lobi(l, v);
    if (f === "siap") return siap(l, v);
    if (f === "babak") return intro(l, v);
    if (f === "soal") return gantiSoalKilat ? (tampil(layarSoal(l, v, null)), (ansShown = -1), perbaruiJawab(v)) : soal(l, v);
    if (f === "jawaban") return jawaban(l, v);
    if (f === "klasemen") return papanSkor(l, v);
    if (f === "gugur") return eliminasi(l, v);
    if (f === "juara") return juara(l, v);
  }
  function sembunyi() { const w = document.getElementById("monWrap"); if (w) w.style.display = "none"; kunciLayar = ""; }
  return { render, sembunyi };
})();
