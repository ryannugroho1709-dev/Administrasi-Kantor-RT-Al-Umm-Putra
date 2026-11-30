// ============================================================
//  🛤️ LARI JALUR — game untuk soal PILIHAN GANDA & PG KOMPLEKS (Ruang Santri)
//  • Jalan 3D dengan 2–5 jalur; tiap jalur berujung GERBANG berhuruf (A, B, C, …) = pilihan jawaban.
//  • Tokoh santri berlari sendiri lalu BERHENTI di depan gerbang → santri bebas membaca soal (tanpa
//    dikejar waktu), geser kiri/kanan untuk pindah jalur (tokoh melompat), lalu "Lewati Gerbang".
//  • PG Kompleks: ketuk beberapa jalur → gerbangnya ditandai bendera; saat lewat tokoh melompat zig-zag
//    melewati semua gerbang yang dipilih.
//  • BERSAMBUNG: jarak lari, pemandangan, dan bintang tidak diulang tiap soal — jalan terus maju dari soal
//    ke soal, dan setelah soal terakhir tokoh sampai di KAMPUS INTERNASIONAL (kampus impian) & memakai topi wisuda.
//  • Kunci jawaban tidak ada di HP → game tidak tahu benar/salah; game hanya cara menjawab.
//    Format jawaban sama dengan tampilan biasa (S.jawab.pg[no] = indeks asli; S.jawab.pgk[no] = [indeks]).
//  • Semua gambar (tokoh, gerbang, pohon, masjid, kampus) digambar dengan kode → ringan & orisinal.
// ============================================================
G2_NAMA.pg.jalur = ["🛤️", "Lari Jalur"];
G2_NAMA.pgk.jalur = ["🛤️", "Lari Jalur"];
// keadaan dunia yang BERSAMBUNG antarsoal (tidak direset saat soal berganti)
const G5 = { W: 0, v: 0, keadaan: "maju", lajurX: null, bintang: 0, ambil: new Set(), tamanW: null, sesi: null, mulaiT: 0 };
const _g5Hash = (n) => { let h = Math.imul((n | 0) ^ 0x9e3779b9, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const _g5Akhwat = () => { try { const m = S.murid || {}; return /^(p|perempuan|akhwat)$/i.test(String(m.jk || m.jenis_kelamin || m.kelamin || "")) || (S.sesi && S.sesi.ruang_id === "Pi"); } catch (e) { return false; } };

const G2_MAIN_JALUR = function (isi, s) {
  const pgk = s.jenis === "pgk", n = s.urutanOpsi.length, arab = soalArab(s);
  if (G5.sesi !== (S.sesi && S.sesi.id) + "|" + (S.murid && S.murid.id)) { G5.sesi = (S.sesi && S.sesi.id) + "|" + (S.murid && S.murid.id); G5.W = 0; G5.v = 0; G5.bintang = 0; G5.ambil = new Set(); G5.tamanW = null; }
  const pilihPgk = () => new Set(S.jawab.pgk[s.no] || []);
  const lajurAwal = () => { if (pgk) return Math.floor((n - 1) / 2); const k = s.urutanOpsi.indexOf(S.jawab.pg[s.no]); return k >= 0 ? k : Math.floor((n - 1) / 2); };
  const L = { lajur: lajurAwal(), loncat: 0, urutan: null };
  if (G5.lajurX === null || G5.lajurN !== n) G5.lajurX = L.lajur; G5.lajurN = n;
  const mundur = G5.idxLalu != null && S.idx < G5.idxLalu && G5.sesiIdx === G5.sesi;
  G5.idxLalu = S.idx; G5.sesiIdx = G5.sesi;
  G5.gerbangW = G5.W + (G5.v > 4 ? 34 : 26); G5.keadaan = "maju"; G5.lewatSoal = false; G5.tamanW = null;
  if (mundur) { G5.keadaan = "mundur"; G5.mundurT = 1.7; G5.tandaW = G5.W + 5; G5.tandaNo = S.idx + 1; }
  const total = S.soal.length, terjawab = () => S.soal.filter((x) => (x.jenis === "pg" ? S.jawab.pg[x.no] !== undefined : x.jenis === "pgk" ? (S.jawab.pgk[x.no] || []).length : false) || (S.jawab.isian && S.jawab.isian[x.no]) || (S.jawab.uraian && S.jawab.uraian[x.no])).length;

  isi.innerHTML = `<div class="g5">
    <div class="g5-hud"><div class="g5-jejak">${S.soal.map((x, i) => `<i class="${i === S.idx ? "kini" : ""} ${i < S.idx ? "lalu" : ""}"></i>`).join("")}<span class="g5-tokoh-kecil" style="left:${total > 1 ? (S.idx / (total - 1)) * 100 : 0}%">🛤️</span></div>
      <span class="g5-bintang">⭐ <b id="g5-bintang">${G5.bintang}</b></span></div>
    <div class="g5-panggung"><canvas id="g5-cv"></canvas><div class="g5-pesan" id="g5-pesan"></div>
      <div class="g5-akhir" id="g5-akhir" hidden></div></div>
    <div class="g5-kendali">
      <button class="g5-lewat" id="g5-lewat">🏃 Lewati Gerbang</button>
    </div>
    <div class="g5-opsi" ${arab ? 'dir="rtl"' : ""}>${s.urutanOpsi.map((asli, k) => `<button data-k="${k}" style="--w:${G2_WARNA[k % G2_WARNA.length]}"><b>${g2Huruf(s, k)}</b><span dir="auto">${fmt(s.o[asli])}${s.og && s.og[asli] ? gambarHTML(s.og[asli]) : ""}</span>${pgk ? `<em class="g5-bendera">🚩</em>` : ""}</button>`).join("")}</div>
    <p class="g2-tip">${pgk ? "Ketuk jalur atau kartu jawaban (atau <b>A</b>/<b>D</b> lalu <b>Spasi</b>; <b>S</b>/<b>↓</b> = kembali ke soal sebelumnya) — boleh <b>lebih dari satu</b> (gerbangnya diberi 🚩). Lalu tekan <b>Lewati Gerbang</b>: tokoh melompat zig-zag melewati semua pilihanmu." : "Geser kiri/kanan (atau ketuk jalur/kartu, atau tombol <b>A</b>/<b>D</b>) untuk memilih jalur, lalu tekan <b>Lewati Gerbang</b>, geser ke atas, atau tombol <b>W</b>. Tidak ada batas waktu — baca soalnya dulu dengan tenang."}</p></div>`;

  const cv = isi.querySelector("#g5-cv"), ctx = cv.getContext("2d"), tombolLewat = isi.querySelector("#g5-lewat");
  let Wc = 320, Hc = 260, dpr = 1;
  function ukur() {
    // lebar isi bersih (tanpa padding) supaya kanvas pas dengan bingkainya — kalau lebih lebar, jalur kanan terpotong
    const g5 = isi.querySelector(".g5"), cs = g5 ? getComputedStyle(g5) : null;
    const bersih = g5 ? g5.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : isi.clientWidth;
    const pg = isi.querySelector(".g5-panggung"), penuh = document.body.classList.contains("mode-penuh") && document.body.classList.contains("layar-soal");
    if (penuh && pg && pg.clientHeight > 100) { Wc = Math.floor(pg.clientWidth); Hc = Math.floor(pg.clientHeight); }
    else { Wc = Math.floor(Math.min(bersih || 320, 680)); Hc = Math.round(Math.max(230, Math.min(330, Wc * 0.62))); }
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Wc * dpr; cv.height = Hc * dpr; cv.style.width = Wc + "px"; cv.style.height = Hc + "px";
  }
  ukur(); g2Dengar(window, "resize", ukur);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { const pg = isi.querySelector(".g5-panggung"); if (pg && (Math.abs(pg.clientWidth - Wc) > 2 || (document.body.classList.contains("mode-penuh") && Math.abs(pg.clientHeight - Hc) > 2))) ukur(); }); ro.observe(isi.querySelector(".g5-panggung")); G2.bersih.push(() => ro.disconnect()); }
  const pesan = (t, ms) => { const el = isi.querySelector("#g5-pesan"); if (!el) return; el.innerHTML = t; el.classList.add("on"); clearTimeout(pesan.t); pesan.t = setTimeout(() => el.classList.remove("on"), ms || 1400); };

  // ── proyeksi 3D sederhana ──
  const F = 7, ZMAKS = 90;
  const H0 = () => Hc * 0.36;
  const sk = (z) => F / (Math.max(z, -F * 0.6) + F);
  const yZ = (z) => H0() + (Hc - H0()) * sk(z);
  const lebarJalan = (z) => Wc * 0.47 * sk(z);
  const xLajur = (i, z) => Wc / 2 + ((i + 0.5) / n * 2 - 1) * lebarJalan(z) * 0.9;
  const ZTOKOH = 1.4;

  // ── gambar-gambar ──
  function langit(now) {
    const g = ctx.createLinearGradient(0, 0, 0, H0());
    g.addColorStop(0, "#5ec8ff"); g.addColorStop(1, "#c9f0ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, Wc, H0() + 2);
    ctx.fillStyle = "#fff6b0"; ctx.beginPath(); ctx.arc(Wc * 0.82, H0() * 0.32, 18, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,236,120,.35)"; ctx.beginPath(); ctx.arc(Wc * 0.82, H0() * 0.32, 28, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { // awan bergerak pelan
      const x = ((i * 173 + now * 0.008 + G5.W * 0.6) % (Wc + 160)) - 80, y = 14 + ((i * 37) % 40);
      ctx.fillStyle = "rgba(255,255,255,.9)";
      [[0, 0, 14], [14, -6, 17], [30, 0, 13], [16, 5, 13]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(Wc - x + dx, y + dy, r, 0, 7); ctx.fill(); });
    }
    // bukit jauh + masjid di kejauhan
    const geser = (G5.W * 0.8) % Wc;
    ctx.fillStyle = "#8fd694";
    for (let k = -1; k < 2; k++) { ctx.beginPath(); ctx.moveTo(k * Wc - geser, H0()); for (let x = 0; x <= Wc; x += 20) ctx.lineTo(k * Wc - geser + x, H0() - 16 - Math.sin(x / 60) * 10 - Math.sin(x / 23) * 4); ctx.lineTo(k * Wc - geser + Wc, H0()); ctx.fill(); }
    const mx = Wc * 0.22 - ((G5.W * 0.3) % (Wc * 1.4)) + Wc * 0.4;
    if (mx > -40 && mx < Wc + 40) {
      ctx.fillStyle = "#e9f7ef"; ctx.fillRect(mx - 16, H0() - 22, 32, 22);
      ctx.fillStyle = "#3fb37f"; ctx.beginPath(); ctx.arc(mx, H0() - 22, 12, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#e9f7ef"; ctx.fillRect(mx + 20, H0() - 38, 6, 38); ctx.fillStyle = "#3fb37f"; ctx.beginPath(); ctx.moveTo(mx + 19, H0() - 38); ctx.lineTo(mx + 23, H0() - 46); ctx.lineTo(mx + 27, H0() - 38); ctx.fill();
    }
  }
  function tanah() {
    ctx.fillStyle = "#58c46b"; ctx.fillRect(0, H0(), Wc, Hc - H0());
    // pita rumput & jalan bergaris mengikuti jarak dunia (memberi rasa bergerak)
    for (let z = ZMAKS; z > -2; z -= 1.5) {
      const z2 = z - 1.5, y1 = yZ(z), y2 = yZ(z2), w1 = lebarJalan(z), w2 = lebarJalan(z2);
      const band = Math.floor((G5.W + z) / 3) % 2 === 0;
      ctx.fillStyle = band ? "#5ccb70" : "#4fbb63"; ctx.fillRect(0, y1, Wc, y2 - y1 + 1);
      ctx.fillStyle = band ? "#f3d9a6" : "#ecce93";
      ctx.beginPath(); ctx.moveTo(Wc / 2 - w1, y1); ctx.lineTo(Wc / 2 + w1, y1); ctx.lineTo(Wc / 2 + w2, y2); ctx.lineTo(Wc / 2 - w2, y2); ctx.fill();
      ctx.fillStyle = band ? "#e2574c" : "#ffffff"; // tepi jalan merah-putih
      ctx.beginPath(); ctx.moveTo(Wc / 2 - w1 * 1.05, y1); ctx.lineTo(Wc / 2 - w1, y1); ctx.lineTo(Wc / 2 - w2, y2); ctx.lineTo(Wc / 2 - w2 * 1.05, y2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(Wc / 2 + w1, y1); ctx.lineTo(Wc / 2 + w1 * 1.05, y1); ctx.lineTo(Wc / 2 + w2 * 1.05, y2); ctx.lineTo(Wc / 2 + w2, y2); ctx.fill();
      if (Math.floor((G5.W + z) / 2) % 2 === 0) for (let i = 1; i < n; i++) { // garis jalur putus-putus
        const t = i / n * 2 - 1; ctx.fillStyle = "rgba(255,255,255,.85)";
        const a = Wc / 2 + t * w1 * 0.9, b = Wc / 2 + t * w2 * 0.9, tb1 = Math.max(1, 3 * sk(z)), tb2 = Math.max(1, 3 * sk(z2));
        ctx.beginPath(); ctx.moveTo(a - tb1, y1); ctx.lineTo(a + tb1, y1); ctx.lineTo(b + tb2, y2); ctx.lineTo(b - tb2, y2); ctx.fill();
      }
    }
  }
  function pohon(x, y, s, jenis) {
    if (jenis === 0) { // pohon bulat
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 4 * s, y - 26 * s, 8 * s, 26 * s);
      ctx.fillStyle = "#2f9e44"; ctx.beginPath(); ctx.arc(x, y - 36 * s, 20 * s, 0, 7); ctx.fill();
      ctx.fillStyle = "#40c057"; ctx.beginPath(); ctx.arc(x - 7 * s, y - 42 * s, 11 * s, 0, 7); ctx.fill();
    } else if (jenis === 1) { // pohon kelapa
      ctx.strokeStyle = "#a26a33"; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * s, y - 30 * s, x + 2 * s, y - 58 * s); ctx.stroke();
      ctx.fillStyle = "#2b8a3e"; for (let a = 0; a < 5; a++) { ctx.save(); ctx.translate(x + 2 * s, y - 58 * s); ctx.rotate(-2.6 + a * 1.1); ctx.beginPath(); ctx.ellipse(18 * s, 0, 20 * s, 5 * s, 0.3, 0, 7); ctx.fill(); ctx.restore(); }
    } else if (jenis === 2) { // lampu taman
      ctx.fillStyle = "#495057"; ctx.fillRect(x - 2 * s, y - 50 * s, 4 * s, 50 * s);
      ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(x, y - 52 * s, 6 * s, 0, 7); ctx.fill();
    } else { // semak berbunga
      ctx.fillStyle = "#37b24d"; ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 16 * s, 10 * s, 0, 0, 7); ctx.fill();
      ["#ff6b6b", "#fcc419", "#f783ac"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - 8 * s + i * 8 * s, y - 13 * s + (i % 2) * 4 * s, 3 * s, 0, 7); ctx.fill(); });
    }
  }
  function pemandangan(daftar) { // pohon/lampu di kiri-kanan, posisi tetap di dunia
    const awal = Math.floor(G5.W / 5) * 5;
    for (let p = awal + ZMAKS; p >= awal; p -= 5) {
      const z = p - G5.W; if (z < -1 || z > ZMAKS) continue;
      for (const sisi of [-1, 1]) {
        const h = _g5Hash(p * 2 + (sisi > 0 ? 1 : 0)); if (h < 0.25) continue;
        const jenis = Math.floor(_g5Hash(p * 7 + sisi) * 4), jarak = 1.18 + _g5Hash(p * 3 + sisi) * 0.5;
        daftar.push({ z, gambar: () => pohon(Wc / 2 + sisi * lebarJalan(z) * jarak, yZ(z), sk(z) * 1.6, jenis) });
      }
    }
  }
  function bintangJalan(daftar) {
    const awal = Math.floor(G5.W / 7) * 7;
    for (let p = awal + ZMAKS; p >= awal; p -= 7) {
      const z = p - G5.W; if (z < 0 || z > ZMAKS || G5.ambil.has(p)) continue;
      if (Math.abs(p - G5.gerbangW) < 6 || (G5.tamanW && p > G5.tamanW - 8)) continue;
      const lj = Math.floor(_g5Hash(p * 11) * n), sc = sk(z);
      daftar.push({ z, gambar: () => {
        const x = xLajur(lj, z), y = yZ(z) - 16 * sc * 1.6 - Math.sin(performance.now() / 200 + p) * 3 * sc;
        ctx.save(); ctx.translate(x, y); ctx.scale(sc * 1.6, sc * 1.6); ctx.fillStyle = "#ffd43b"; ctx.strokeStyle = "#f08c00"; ctx.lineWidth = 1.5;
        ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      } });
      if (z < ZTOKOH + 0.6 && z > ZTOKOH - 0.9 && Math.round(G5.lajurX) === lj && G5.v > 1) { G5.ambil.add(p); G5.bintang++; const b = isi.querySelector("#g5-bintang"); if (b) { b.textContent = G5.bintang; b.parentElement.classList.remove("pop"); void b.offsetWidth; b.parentElement.classList.add("pop"); } }
    }
  }
  function gerbang(daftar) {
    const z = G5.gerbangW - G5.W; if (z < -1 || z > ZMAKS || G5.tamanW) return;
    const pil = pgk ? pilihPgk() : null, dipilih = pgk ? null : S.jawab.pg[s.no];
    for (let k = 0; k < n; k++) daftar.push({ z: z + 0.001 * k, gambar: () => {
      const sc = sk(z), x = xLajur(k, z), y = yZ(z), w = lebarJalan(z) * 1.8 / n * 0.86, h = 70 * sc * 1.6, warna = G2_WARNA[k % G2_WARNA.length];
      const aktif = Math.round(G5.lajurX) === k && !pgk, tanda = pgk ? pil.has(s.urutanOpsi[k]) : dipilih === s.urutanOpsi[k];
      ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.fillRect(x - w / 2, y - 2 * sc, w, 4 * sc);
      ctx.fillStyle = warna; ctx.fillRect(x - w / 2, y - h, 6 * sc * 1.6, h); ctx.fillRect(x + w / 2 - 6 * sc * 1.6, y - h, 6 * sc * 1.6, h);
      ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.quadraticCurveTo(x, y - h - 22 * sc * 1.6, x + w / 2, y - h); ctx.lineTo(x + w / 2, y - h + 10 * sc * 1.6); ctx.quadraticCurveTo(x, y - h - 10 * sc * 1.6, x - w / 2, y - h + 10 * sc * 1.6); ctx.fill();
      const r = 13 * sc * 1.6; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y - h - 4 * sc, r, 0, 7); ctx.fill();
      ctx.lineWidth = Math.max(1.5, 3 * sc); ctx.strokeStyle = aktif || tanda ? "#ffd43b" : warna; ctx.stroke();
      ctx.fillStyle = warna; ctx.font = `800 ${Math.round(r * 1.25)}px system-ui,Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(g2Huruf(s, k), x, y - h - 3 * sc);
      if (aktif) { ctx.fillStyle = "rgba(255,212,59,.22)"; ctx.fillRect(x - w / 2 + 6 * sc, y - h + 10 * sc, w - 12 * sc, h - 10 * sc); }
      if (tanda) { ctx.font = `${Math.round(r * 1.3)}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText(pgk ? "🚩" : "✓", x + w / 2, y - h - r); }
    } });
  }
  function taman(daftar) { // tujuan akhir: KAMPUS INTERNASIONAL (kampus impian)
    if (!G5.tamanW) return;
    const z = G5.tamanW - G5.W; if (z > ZMAKS || z < -3) return;
    daftar.push({ z: z + 3, gambar: () => {
      const sc = sk(z) * 1.6, x = Wc / 2, y = yZ(z) - 6 * sc, t = performance.now() / 600;
      const kotak = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a * sc, y + b * sc, w * sc, h * sc); };
      // gedung utama
      kotak(-150, -120, 300, 120, "#f8f1e3");
      ctx.fillStyle = "#c9b28a"; ctx.beginPath(); ctx.moveTo(x - 160 * sc, y - 120 * sc); ctx.lineTo(x, y - 160 * sc); ctx.lineTo(x + 160 * sc, y - 120 * sc); ctx.fill(); // atap segitiga
      ctx.fillStyle = "#2f6fd0"; ctx.beginPath(); ctx.arc(x, y - 160 * sc, 30 * sc, Math.PI, 0); ctx.fill(); // kubah
      kotak(-32, -162, 64, 6, "#1c3a8a");
      ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(x, y - 194 * sc, 4 * sc, 0, 7); ctx.fill();
      for (const sisi of [-1, 1]) { // dua menara
        kotak(sisi * 170 - 9, -190, 18, 190, "#efe3cc");
        ctx.fillStyle = "#2f6fd0"; ctx.beginPath(); ctx.moveTo(x + (sisi * 170 - 12) * sc, y - 190 * sc); ctx.lineTo(x + sisi * 170 * sc, y - 214 * sc); ctx.lineTo(x + (sisi * 170 + 12) * sc, y - 190 * sc); ctx.fill();
        kotak(sisi * 170 - 12, -150, 24, 5, "#c9b28a");
      }
      for (let i = 0; i < 8; i++) kotak(-130 + i * 36, -108, 10, 100, "#fffaf0"); // pilar
      for (let i = 0; i < 7; i++) kotak(-112 + i * 36, -96, 18, 26, "rgba(47,111,208,.35)"); // jendela
      kotak(-22, -60, 44, 60, "#7c4a1e"); kotak(-2, -60, 4, 60, "#5b3412"); // pintu
      kotak(-160, -8, 320, 8, "#d9c7a5"); // tangga
      // papan nama
      kotak(-118, -138, 236, 20, "#1c3a8a");
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.max(7, Math.round(12 * sc))}px system-ui,Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KAMPUS INTERNASIONAL", x, y - 128 * sc);
      // deretan bendera berkibar di depan kampus
      const warna = ["#e03131", "#1971c2", "#2f9e44", "#f08c00", "#7048e8", "#0c8599", "#d6336c", "#fab005"];
      for (let i = 0; i < 8; i++) {
        const bx = x + (-185 + i * 53) * sc, by = y + 4 * sc;
        ctx.strokeStyle = "#868e96"; ctx.lineWidth = Math.max(1, 2 * sc); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 70 * sc); ctx.stroke();
        const k = Math.sin(t * 3 + i) * 4 * sc;
        ctx.fillStyle = warna[i]; ctx.beginPath(); ctx.moveTo(bx, by - 70 * sc); ctx.quadraticCurveTo(bx + 12 * sc, by - 70 * sc + k, bx + 24 * sc, by - 66 * sc); ctx.lineTo(bx + 24 * sc, by - 54 * sc); ctx.quadraticCurveTo(bx + 12 * sc, by - 58 * sc + k, bx, by - 56 * sc); ctx.fill();
      }
      // gapura sambutan di depan
      const gz = Math.max(z - 6, -2);
      if (gz > ZTOKOH - 0.5) {
        const s2 = sk(gz) * 1.6, gy = yZ(gz), w = lebarJalan(gz) * 1.05;
        ctx.fillStyle = "#1c3a8a"; ctx.fillRect(Wc / 2 - w, gy - 84 * s2, 8 * s2, 84 * s2); ctx.fillRect(Wc / 2 + w - 8 * s2, gy - 84 * s2, 8 * s2, 84 * s2);
        ctx.fillStyle = "#fab005"; ctx.fillRect(Wc / 2 - w - 4 * s2, gy - 102 * s2, w * 2 + 8 * s2, 20 * s2);
        ctx.fillStyle = "#1c3a8a"; ctx.font = `800 ${Math.max(7, Math.round(10 * s2))}px system-ui,Arial`; ctx.fillText("SELAMAT DATANG, CALON MAHASISWA", Wc / 2, gy - 92 * s2);
      }
    } });
  }
  function papanBalik(daftar) {
    if (G5.tandaW == null) return;
    const z = G5.tandaW - G5.W; if (z < 0.5 || z > ZMAKS) { if (G5.keadaan !== "mundur" && z > 40) G5.tandaW = null; return; }
    daftar.push({ z, gambar: () => {
      const sc = sk(z) * 1.6, x = Wc / 2, y = yZ(z), w = lebarJalan(z) * 0.95;
      ctx.fillStyle = "#e8590c"; ctx.fillRect(x - w, y - 78 * sc, 7 * sc, 78 * sc); ctx.fillRect(x + w - 7 * sc, y - 78 * sc, 7 * sc, 78 * sc);
      ctx.fillStyle = "#fd7e14"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w - 4 * sc, y - 104 * sc, w * 2 + 8 * sc, 28 * sc, 8 * sc) : ctx.rect(x - w, y - 104 * sc, w * 2, 28 * sc); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.max(8, Math.round(13 * sc))}px system-ui,Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(`↩ KEMBALI KE SOAL ${G5.tandaNo}`, x, y - 90 * sc);
    } });
  }
  function tokoh(now) {
    const z = ZTOKOH, sc = sk(z) * 1.75, lari = G5.v > 0.5, fase = now / 85;
    let lompat = 0;
    if (L.loncat > 0) lompat = Math.sin((1 - L.loncat / 0.32) * Math.PI) * 26 * sc;
    if (G5.keadaan === "selesai") lompat = Math.abs(Math.sin(now / 220)) * 18 * sc;
    const x = Wc / 2 + ((G5.lajurX + 0.5) / n * 2 - 1) * lebarJalan(z) * 0.9, y = yZ(z) - lompat, akhwat = _g5Akhwat();
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x, yZ(z), 16 * sc * (1 - lompat / (80 * sc)), 5 * sc, 0, 0, 7); ctx.fill();
    const kaki = lari ? Math.sin(fase) : 0;
    ctx.strokeStyle = "#343a40"; ctx.lineWidth = 6 * sc; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 5 * sc, y - 20 * sc); ctx.lineTo(x - 5 * sc - kaki * 7 * sc, y - 2 * sc); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 5 * sc, y - 20 * sc); ctx.lineTo(x + 5 * sc + kaki * 7 * sc, y - 2 * sc); ctx.stroke();
    const depan = G5.keadaan === "mundur";
    // badan: baju koko hijau / gamis ungu untuk akhwat
    ctx.fillStyle = akhwat ? "#7950f2" : "#2b9348";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 13 * sc, y - (akhwat ? 50 : 46) * sc, 26 * sc, (akhwat ? 40 : 28) * sc, 7 * sc) : ctx.rect(x - 13 * sc, y - 46 * sc, 26 * sc, 28 * sc); ctx.fill();
    ctx.strokeStyle = akhwat ? "#7950f2" : "#2b9348"; ctx.lineWidth = 5 * sc;
    ctx.beginPath(); ctx.moveTo(x - 12 * sc, y - 42 * sc); ctx.lineTo(x - 19 * sc + kaki * 6 * sc, y - 26 * sc); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12 * sc, y - 42 * sc); ctx.lineTo(x + 19 * sc - kaki * 6 * sc, y - 26 * sc); ctx.stroke();
    if (!depan) { ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 9 * sc, y - 44 * sc, 18 * sc, 16 * sc, 4 * sc) : ctx.rect(x - 9 * sc, y - 44 * sc, 18 * sc, 16 * sc); ctx.fill(); } // tas di punggung
    else { ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 2.5 * sc; ctx.beginPath(); ctx.moveTo(x - 8 * sc, y - 46 * sc); ctx.lineTo(x - 6 * sc, y - 30 * sc); ctx.moveTo(x + 8 * sc, y - 46 * sc); ctx.lineTo(x + 6 * sc, y - 30 * sc); ctx.stroke(); } // tali tas
    if (akhwat) { ctx.fillStyle = "#e599f7"; ctx.beginPath(); ctx.arc(x, y - 58 * sc, 13 * sc, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 13 * sc, y - 58 * sc); ctx.lineTo(x - 15 * sc, y - 44 * sc); ctx.lineTo(x + 15 * sc, y - 44 * sc); ctx.lineTo(x + 13 * sc, y - 58 * sc); ctx.fill(); }
    else { ctx.fillStyle = depan ? "#f1c27d" : "#3d2a1e"; ctx.beginPath(); ctx.arc(x, y - 57 * sc, 11 * sc, 0, 7); ctx.fill(); ctx.fillStyle = "#212529"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 11 * sc, y - 70 * sc, 22 * sc, 9 * sc, 3 * sc) : ctx.rect(x - 11 * sc, y - 70 * sc, 22 * sc, 9 * sc); ctx.fill(); }
    if (depan) { // wajah: mata & senyum (akhwat: wajah di dalam jilbab)
      if (akhwat) { ctx.fillStyle = "#f1c27d"; ctx.beginPath(); ctx.ellipse(x, y - 57 * sc, 8 * sc, 9 * sc, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#212529"; ctx.beginPath(); ctx.arc(x - 4 * sc, y - 58 * sc, 1.6 * sc, 0, 7); ctx.arc(x + 4 * sc, y - 58 * sc, 1.6 * sc, 0, 7); ctx.fill();
      ctx.strokeStyle = "#c92a2a"; ctx.lineWidth = 1.6 * sc; ctx.beginPath(); ctx.arc(x, y - 55 * sc, 4 * sc, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    if (G5.keadaan === "selesai") { // topi wisuda saat tiba di kampus impian
      const ty = y - (akhwat ? 70 : 72) * sc;
      ctx.fillStyle = "#212529"; ctx.beginPath(); ctx.moveTo(x - 18 * sc, ty); ctx.lineTo(x, ty - 7 * sc); ctx.lineTo(x + 18 * sc, ty); ctx.lineTo(x, ty + 7 * sc); ctx.fill();
      ctx.fillRect(x - 8 * sc, ty, 16 * sc, 7 * sc);
      ctx.strokeStyle = "#fab005"; ctx.lineWidth = 2 * sc; ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + 14 * sc, ty + 4 * sc); ctx.lineTo(x + 14 * sc, ty + 14 * sc); ctx.stroke();
    }
    if (lari && Math.floor(now / 120) % 2 && L.loncat <= 0) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(x - 10 * sc, yZ(z) + 2, 4 * sc, 0, 7); ctx.arc(x + 9 * sc, yZ(z) + 3, 3 * sc, 0, 7); ctx.fill(); }
  }

  // ── jalannya permainan ──
  // pilih: true = santri sengaja memilih jalur ini (ketuk kartu/jalur, panah, geser) → jawaban PG langsung tersimpan,
  // jadi tetap terjawab walau santri menekan "Berikutnya" tanpa melewati gerbang
  function setLajur(k, lompat, pilih) {
    k = Math.max(0, Math.min(n - 1, k));
    if (k !== L.lajur && lompat !== false) L.loncat = 0.32;
    L.lajur = k;
    if (pilih && !pgk && S.jawab.pg[s.no] !== s.urutanOpsi[k]) { S.jawab.pg[s.no] = s.urutanOpsi[k]; berubah(); }
    segarkan();
  }
  function lewat() {
    if (G5.keadaan === "lewat" || G5.keadaan === "taman" || G5.keadaan === "selesai") return;
    if (pgk) {
      const p = [...pilihPgk()].map((a) => s.urutanOpsi.indexOf(a)).filter((k) => k >= 0);
      if (!p.length) { pesan("Tandai dulu minimal satu jalur 🚩", 1500); return; }
      p.sort((a, b) => Math.abs(a - L.lajur) - Math.abs(b - L.lajur)); L.urutan = p;
    }
    G5.keadaan = "lewat"; tombolLewat.disabled = true;
  }
  function lolosGerbang() {
    G5.lewatSoal = true;
    if (pgk) { const arr = [...pilihPgk()].sort((a, b) => a - b); if (arr.length) S.jawab.pgk[s.no] = arr; }
    else S.jawab.pg[s.no] = s.urutanOpsi[L.lajur];
    berubah(); segarkan();
    pesan(pgk ? `🎉 Melewati ${(S.jawab.pgk[s.no] || []).length} gerbang` : `🎉 Kamu memilih <b>${g2Huruf(s, L.lajur)}</b>`, 1300);
    g2Konfeti(cv);
    if (S.idx >= S.soal.length - 1) { G5.tamanW = G5.W + 30; G5.keadaan = "taman"; }
    else g2Lanjut(900);
  }
  function sampaiTaman() {
    G5.keadaan = "selesai"; G5.v = 0;
    const el = isi.querySelector("#g5-akhir"), sudah = terjawab();
    el.hidden = false;
    el.innerHTML = `<div><b>🎓 Sampai di Kampus Impian!</b><span>⭐ ${G5.bintang} bintang terkumpul · ${sudah} dari ${total} soal sudah dijawab</span>
      ${sudah < total ? `<small>Masih ada ${total - sudah} soal belum dijawab — geser ke soal itu dulu ya.</small>` : `<small>Selamat datang, calon mahasiswa! Periksa lagi jawabanmu, lalu kirim.</small>`}
      <div class="g5-akhir-tombol">${typeof tanyaKirim === "function" ? `<button class="g5-kirim" onclick="tanyaKirim()">📨 Periksa & Kirim</button>` : ""}<button class="g5-lagi" onclick="G5.keadaan='maju';tampilSoal()">↩️ Ubah Jawaban</button></div></div>`;
    g2Konfeti(cv); setTimeout(() => g2Konfeti(cv), 500);
  }
  function segarkan() {
    const p = pgk ? pilihPgk() : null;
    isi.querySelectorAll(".g5-opsi > button").forEach((b) => { const k = +b.dataset.k, asli = s.urutanOpsi[k]; b.classList.toggle("on", pgk ? p.has(asli) : S.jawab.pg[s.no] === asli); b.classList.toggle("lajur", k === L.lajur); });
  }
  function tandaiPgk(k) {
    const asli = s.urutanOpsi[k], p = pilihPgk(); p.has(asli) ? p.delete(asli) : p.add(asli);
    const arr = [...p].sort((a, b) => a - b); if (arr.length) S.jawab.pgk[s.no] = arr; else delete S.jawab.pgk[s.no];
    berubah(); setLajur(k); segarkan();
  }
  let last = performance.now();
  function putar(now) {
    if (!cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!document.hidden) {
      // kecepatan: maju → berhenti di depan gerbang; lewat → kencang melewati; taman → pelan berhenti
      // berhenti mulus: kecepatan maksimum ditentukan sisa jarak (v = √(2·a·jarak)) → melambat wajar sampai titik henti
      const rem = (titik) => Math.max(0, titik - G5.W), REM = 9;
      let target = 0;
      if (G5.keadaan === "mundur") {
        G5.mundurT -= dt;
        const k = G5.mundurT > 1.3 ? (1.7 - G5.mundurT) / 0.4 : G5.mundurT > 0.4 ? 1 : Math.max(0, G5.mundurT / 0.4); // naik–tahan–turun
        G5.v = -11 * k; G5.W += G5.v * dt;
        if (G5.mundurT <= 0) { G5.keadaan = "maju"; G5.v = 0; G5.gerbangW = G5.W + 22; }
      }
      if (G5.keadaan === "mundur") target = null;
      else if (G5.keadaan === "maju") target = Math.min(13, Math.sqrt(2 * REM * rem(G5.gerbangW - 6.5)));
      else if (G5.keadaan === "lewat") target = 15;
      else if (G5.keadaan === "taman") target = Math.min(11, Math.sqrt(2 * REM * rem(G5.tamanW - 2)));
      if (target !== null) { G5.v = target > G5.v ? G5.v + (target - G5.v) * Math.min(1, dt * 2.6) : target; G5.W += G5.v * dt; }
      if (G5.keadaan === "maju" && rem(G5.gerbangW - 6.5) < 0.05) { G5.v = 0; G5.keadaan = "tunggu"; tombolLewat.disabled = false; tombolLewat.classList.add("siap"); }
      if (G5.keadaan === "lewat") {
        // PG Kompleks: zig-zag ke tiap jalur pilihan sebelum gerbang
        if (L.urutan && L.urutan.length) { const sisa = G5.gerbangW - G5.W; const idx = Math.min(L.urutan.length - 1, Math.max(0, Math.floor((6.5 - sisa) / (6.5 / L.urutan.length)))); if (L.lajur !== L.urutan[idx]) setLajur(L.urutan[idx]); }
        if (!G5.lewatSoal && G5.W >= G5.gerbangW - ZTOKOH + 0.2) lolosGerbang();
      }
      if (G5.keadaan === "taman" && G5.tamanW - G5.W <= 2.05) sampaiTaman();
      if (L.loncat > 0) L.loncat = Math.max(0, L.loncat - dt);
      G5.lajurX += (L.lajur - G5.lajurX) * Math.min(1, dt * 12);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    langit(now); tanah();
    const daftar = []; pemandangan(daftar); bintangJalan(daftar); if (G5.keadaan !== "mundur") gerbang(daftar); taman(daftar); papanBalik(daftar);
    daftar.filter((o) => o.z > ZTOKOH).sort((a, b) => b.z - a.z).forEach((o) => o.gambar());
    tokoh(now);
    daftar.filter((o) => o.z <= ZTOKOH).sort((a, b) => b.z - a.z).forEach((o) => o.gambar());
    G2.raf = requestAnimationFrame(putar);
  }
  // keadaan tombol saat soal dibuka
  tombolLewat.disabled = true;
  if (G5.keadaan === "mundur") setTimeout(() => pesan(`↩️ Putar balik ke soal ${S.idx + 1}…`, 1500), 30);
  G2.raf = requestAnimationFrame((t) => { last = t; putar(t); });
  segarkan();

  // ── kendali: geser, ketuk jalur, tombol, keyboard, kartu jawaban ──
  const bolehUbah = () => G5.keadaan !== "lewat" && G5.keadaan !== "taman" && G5.keadaan !== "selesai" && G5.keadaan !== "mundur";
  g2Dengar(tombolLewat, "click", lewat);
  isi.querySelectorAll(".g5-opsi > button").forEach((b) => g2Dengar(b, "click", () => { if (!bolehUbah()) return; const k = +b.dataset.k; if (pgk) tandaiPgk(k); else setLajur(k, true, true); }));
  // jalur di titik ketukan: kedalaman (z) dihitung balik dari tinggi ketukan → ketuk gerbang yang jauh pun tepat
  const lajurDi = (x, y) => {
    const s0 = (y - H0()) / (Hc - H0()); if (s0 <= 0.02) return -1;
    const z = Math.max(0, F / s0 - F), w = lebarJalan(z) * 0.9;
    const k = Math.floor(((x - Wc / 2) / w + 1) / 2 * n);
    return k >= 0 && k < n ? k : -1;
  };
  let awal = null;
  g2Dengar(cv, "pointerdown", (e) => { awal = [e.clientX, e.clientY]; });
  g2Dengar(cv, "pointercancel", () => { awal = null; });
  g2Dengar(cv, "pointerup", (e) => {
    if (!awal || !bolehUbah()) { awal = null; return; } const dx = e.clientX - awal[0], dy = e.clientY - awal[1]; awal = null;
    if (Math.abs(dy) > 40 && dy < 0 && Math.abs(dy) > Math.abs(dx)) { lewat(); return; }
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { setLajur(L.lajur + Math.sign(dx), true, true); return; }
    const r = cv.getBoundingClientRect(), k = lajurDi((e.clientX - r.left) * (Wc / r.width), (e.clientY - r.top) * (Hc / r.height));
    if (k >= 0) { if (pgk) tandaiPgk(k); else setLajur(k, true, true); }
  });
  g2Dengar(cv, "touchmove", (e) => { if (awal) e.preventDefault(); }, { passive: false });
  g2Dengar(document, "keydown", (e) => {
    if (e.target && e.target.matches && e.target.matches("input,textarea,select")) return;
    if (e.target && e.target.matches && e.target.matches("button") && (e.key === "Enter" || e.key === " ")) return; // tombol yang fokus: Enter/Spasi menekan tombol itu saja
    const t = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (t === "ArrowLeft" || t === "ArrowRight" || t === "a" || t === "d") { e.preventDefault(); e.stopPropagation(); if (bolehUbah()) setLajur(L.lajur + (t === "ArrowRight" || t === "d" ? 1 : -1), true, true); }
    else if (t === "ArrowUp" || t === "w" || t === "Enter") { e.preventDefault(); e.stopPropagation(); lewat(); }
    // ↓ / S = kembali ke soal sebelumnya (animasi putar balik); Spasi = tandai/pilih jalur
    else if (t === "ArrowDown" || t === "s") { e.preventDefault(); e.stopPropagation(); if (S.idx > 0 && typeof geser === "function") geser(-1); }
    else if (t === " ") { e.preventDefault(); e.stopPropagation(); if (bolehUbah()) { if (pgk) tandaiPgk(L.lajur); else setLajur(L.lajur, false, true); } }
  }, true);
};
G2_MAIN.jalur = G2_MAIN_JALUR;

(function gayaLariJalur() {
  const st = document.createElement("style");
  st.textContent = `
  .g2w-jalur .g2-isi{padding:0}
  .g5{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;background:linear-gradient(180deg,#eef9ff,#fff 60%)}
  .g5-hud{display:flex;align-items:center;gap:12px}
  .g5-jejak{position:relative;flex:1;display:flex;justify-content:space-between;align-items:center;height:24px;padding:0 6px;background:#fff;border-radius:99px;box-shadow:inset 0 0 0 1.5px #d0ebff}
  .g5-jejak::before{content:"";position:absolute;left:10px;right:10px;top:50%;height:3px;background:repeating-linear-gradient(90deg,#74c0fc 0 8px,transparent 8px 14px);transform:translateY(-50%)}
  .g5-jejak i{position:relative;width:9px;height:9px;border-radius:50%;background:#dee2e6;z-index:1}.g5-jejak i.lalu{background:#40c057}.g5-jejak i.kini{background:#fab005;box-shadow:0 0 0 4px rgba(250,176,5,.3)}
  .g5-tokoh-kecil{position:absolute;top:-14px;transform:translateX(-50%);font-size:16px;transition:left .6s cubic-bezier(.22,1,.36,1);margin-left:6px}
  .g5-bintang{font-weight:800;background:#fff9db;border:1.5px solid #ffe066;border-radius:99px;padding:3px 12px;color:#e67700;white-space:nowrap}
  .g5-bintang.pop{animation:g5Pop .35s ease}@keyframes g5Pop{50%{transform:scale(1.25)}}
  .g5-panggung{position:relative;border-radius:18px;overflow:hidden;box-shadow:0 10px 24px -14px rgba(13,59,102,.55);touch-action:none;align-self:center;max-width:100%}
  .g5-panggung canvas{display:block}
  .g5-pesan{position:absolute;left:50%;top:14px;transform:translate(-50%,-10px);background:rgba(17,24,39,.82);color:#fff;font-weight:700;font-size:14px;padding:7px 14px;border-radius:99px;opacity:0;transition:.25s;pointer-events:none;white-space:nowrap}
  .g5-pesan.on{opacity:1;transform:translate(-50%,0)}
  .g5-akhir[hidden]{display:none!important}
  .g5-akhir{position:absolute;inset:0;display:grid;place-items:center;background:rgba(255,255,255,.25);backdrop-filter:blur(1.5px)}
  .g5-akhir>div{background:#fff;border-radius:18px;padding:16px 18px;text-align:center;box-shadow:0 14px 30px -12px rgba(0,0,0,.35);max-width:88%;animation:g5Masuk .45s cubic-bezier(.22,1,.36,1)}
  @keyframes g5Masuk{from{opacity:0;transform:translateY(18px) scale(.94)}}
  .g5-akhir b{display:block;font-size:18px;margin-bottom:4px}.g5-akhir span{display:block;font-size:13.5px;color:#495057}.g5-akhir small{display:block;margin-top:6px;color:#868e96}
  .g5-akhir-tombol{display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap}
  .g5-akhir-tombol button{border:0;border-radius:12px;padding:9px 14px;font:inherit;font-weight:700;cursor:pointer}.g5-kirim{background:#2b9348;color:#fff}.g5-lagi{background:#e7f5ff;color:#1864ab}
  .g5-kendali{display:grid;grid-template-columns:1fr;gap:8px}
  .g5-arah{border:0;border-radius:14px;background:#e7f5ff;color:#1864ab;font-size:22px;font-weight:800;cursor:pointer;box-shadow:0 3px 0 #a5d8ff}
  .g5-arah:active{transform:translateY(2px);box-shadow:0 1px 0 #a5d8ff}
  .g5-lewat{border:0;border-radius:14px;padding:12px;font:inherit;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(180deg,#40c057,#2b9348);box-shadow:0 4px 0 #1e6b33;cursor:pointer}
  .g5-lewat:disabled{filter:grayscale(.7);opacity:.55;cursor:default}
  .g5-lewat.siap:not(:disabled){animation:g5Denyut 1.4s ease-in-out infinite}@keyframes g5Denyut{50%{transform:scale(1.03);box-shadow:0 4px 0 #1e6b33,0 0 0 6px rgba(64,192,87,.25)}}
  .g5-opsi{display:grid;gap:7px}
  .g5-opsi>button{position:relative;display:flex;gap:10px;align-items:flex-start;text-align:start;border:2px solid color-mix(in srgb,var(--w) 30%,#fff);background:#fff;border-radius:14px;padding:9px 12px;font:inherit;cursor:pointer;transition:transform .15s,border-color .15s,background .15s}
  .g5-opsi>button b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#fff;background:var(--w);font-weight:800}
  .g5-opsi>button span{flex:1;line-height:1.45}
  .g5-opsi>button.lajur{border-color:var(--w);transform:translateX(4px)}
  .g5-opsi>button.on{background:color-mix(in srgb,var(--w) 12%,#fff);border-color:var(--w);box-shadow:0 0 0 3px color-mix(in srgb,var(--w) 22%,transparent)}
  .g5-bendera{display:none;font-style:normal;position:absolute;right:10px;top:8px}.g5-opsi>button.on .g5-bendera{display:block}
  @media (prefers-reduced-motion:reduce){.g5-lewat.siap{animation:none}}
  body.mode-penuh.layar-soal .g5{height:100%;padding:6px 6px 6px;gap:6px}
  body.mode-penuh.layar-soal .g5-panggung{flex:1 1 0;min-height:150px;width:100%;align-self:stretch}
  body.mode-penuh.layar-soal .g5-panggung canvas{position:absolute;inset:0}
  body.mode-penuh.layar-soal .g5-kendali{gap:6px}
  body.mode-penuh.layar-soal .g5-lewat{padding:9px;font-size:15px}
  body.mode-penuh.layar-soal .g5-opsi{grid-template-columns:1fr 1fr;gap:5px}
  body.mode-penuh.layar-soal .g5-opsi>button{padding:6px 8px;gap:7px;font-size:13.5px;border-radius:12px}
  body.mode-penuh.layar-soal .g5-opsi>button b{width:22px;height:22px;font-size:12px}
  body.mode-penuh.layar-soal .g5-opsi>button.lajur{transform:none}
  body.mode-penuh.layar-soal .g5-hud{gap:8px}
  `;
  document.head.appendChild(st);
})();
