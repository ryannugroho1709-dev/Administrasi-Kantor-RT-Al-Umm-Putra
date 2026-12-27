// ============================================================
//  PINALTI ILMU di Ruang Santri (santri.html): tampilan 3D untuk soal PILIHAN GANDA di Ujian Online
//  • Dinyalakan guru saat membuka sesi (kv "ujian:tampilan" { sesiId: "pinalti" }). Khusus putra.
//  • Hanya lapisan di atas tampilan soal biasa. Jawaban, simpan otomatis, waktu, ragu-ragu, dan pengiriman
//    tetap memakai santri.html. Soal jenis lain (dan soal beraudio) memakai Penjaga Lentera.
//  • Kunci jawaban tidak pernah ada di HP santri: kiper diam dan bola hilang di jalan, jadi hasil tidak terlihat.
//  • HP tidak mendukung 3D, atau lapangan gagal termuat: otomatis memakai tampilan soal biasa.
// ============================================================
(function () {
  "use strict";
  const N = { el: null, kunci: "", siap: false, gagal: false, t: 0, daftar: [] };
  const lama = { pasang: window.lenteraPasang, intro: window.lenteraIntro, hasil: window.lenteraHasil };
  function ingat(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  const campur = () => !/^P[ai]$/.test(RUANG_SANTRI.id), putri = () => RUANG_SANTRI.id === "Pi" || (campur() && ingat("lentera-tokoh") === "Pi");
  const sesiPinalti = () => (S.coba ? ingat("pinalti-coba") === "1" : S.gaya === "pinalti") && !putri();
  const aktif = () => sesiPinalti() && !N.gagal && ingat("lentera-polos") !== "1";
  const cocok = (s) => !!s && s.jenis === "pg" && !s.au && (s.o || []).length >= 2 && s.o.length <= 5;

  // ── Soal → isi permainan (teks sudah diamankan fmt) ──
  const arab = (h) => h.replace(/[\u0600-\u06ff][\u0600-\u06ff\s]*/g, (a) => `<span class="ar">${a.trim()}</span> `);
  const R = window.RUMUS, adaRumus = () => !!R && S.soal.some((s) => R.ada([s.t, ...(s.o || [])].join(" ")));
  const olah = (x, ar) => { const h = fmt(x); return R && R.ada(h) ? R.htmlSemua(h) : ar ? h : arab(h); };
  const kotak = (s) => { const ar = soalArab(s), st = s.stimulus || s.stimulusBagian, t = st && typeof st === "object" ? st.teks : st;
    return { h: true, ar, hr: ar ? HURUF_AR : HURUF, topik: "Pilihan ganda", teks: (t ? olah(t, false) : "") + (s.sg ? gambarHTML(s.sg) : ""), t: olah(s.t, ar) + gambarHTML(s.g), o: s.urutanOpsi.map((a) => olah(s.o[a], ar) + (s.og && s.og[a] ? gambarHTML(s.og[a]) : "")) }; };
  const pilihan = (s) => { const j = S.jawab.pg[s.no]; return j === undefined ? -1 : s.urutanOpsi.indexOf(j); };

  function lepas() { clearTimeout(N.t); if (N.el) N.el.remove(); N.el = null; N.siap = false; N.kunci = ""; window.PINALTI_DATA = null; }
  function sembunyi() { if (N.el) N.el.style.display = "none"; }
  function gagal() { N.gagal = true; lepas(); if (document.querySelector(".kartu-soal")) tampilSoal(); }
  function pindah(i, d) { // langkah di antara SEMUA soal, urutannya sama dengan tampilan biasa
    const s = N.daftar[i], k = S.soal.indexOf(s); if (k < 0) return;
    if (d > 0 && k === S.soal.length - 1) { S.idx = k; tampilSoal(); tanyaKirim(); return; }
    S.idx = Math.max(0, k + d); tampilSoal();
  }
  function siapkan() {
    const kunci = S.sesi.id + ":" + S.murid.id + ":" + S.soal.length; if (N.el && N.kunci === kunci) return;
    lepas(); N.kunci = kunci; N.daftar = S.soal.filter(cocok);
    window.PINALTI_DATA = {
      soal: N.daftar.map(kotak), rahasia: true, nav: true, css: adaRumus() ? R.tautanCss() : "",
      jawab(i, n) { const s = N.daftar[i]; if (!s || S.terkirim) return; S.jawab.pg[s.no] = s.urutanOpsi[n]; berubah(); },
      lanjut: (i) => pindah(i, 1), mundur: (i) => pindah(i, -1), daftar: () => bukaDaftarSoal(), sisa: () => S.sisa,
      ragu(i) { const k = kunciRagu(N.daftar[i]); S.ragu.has(k) ? S.ragu.delete(k) : S.ragu.add(k); simpanLokal(); return S.ragu.has(k); },
      keluar() { ingat("lentera-polos", "1"); lepas(); tampilSoal(); },
      siap() { clearTimeout(N.t); N.siap = true; const p = N.el && N.el.querySelector("p"); if (p) p.remove(); buka(); },
      biasa() { setTimeout(gagal, 0); },
    };
    const el = (N.el = document.createElement("div")); el.style.cssText = "position:fixed;inset:" + (S.coba ? "28px 0 0" : "0") + ";z-index:16;background:#071d22"; // di bawah dialog (20)
    el.innerHTML = `<p style="position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">Menyiapkan lapangan…</p><iframe src="pinalti3d.html" title="Pinalti 3D" allow="autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`;
    document.body.appendChild(el); N.t = setTimeout(gagal, 20000);
  }
  function buka() {
    const s = S.soal[S.idx], i = N.daftar.indexOf(s); if (!N.el || !N.siap || i < 0 || N.el.style.display === "none") return;
    const f = N.el.querySelector("iframe"), W = f.contentWindow; if (!W || !W.PINALTI) return gagal();
    const air = document.querySelector("#akar .tanda-air"), dulu = N.el.querySelector(".tanda-air"); if (dulu) dulu.remove(); if (air) N.el.appendChild(air.cloneNode(true)); // tanda air ujian tetap terlihat
    W.PINALTI.buka(i, N.daftar.map(pilihan), S.ragu.has(kunciRagu(s)), S.idx === 0); f.focus();
  }

  // ── Dipanggil di akhir tampilSoal() ──
  window.lenteraPasang = function () {
    const s = S.soal[S.idx];
    if (!aktif() || !cocok(s)) {
      sembunyi(); lama.pasang();
      if (sesiPinalti() && !N.gagal) { const b = document.querySelector(".kartu-soal .ln-kembali"); if (b) b.textContent = "⚽ Main Pinalti"; }
      return;
    }
    if (adaRumus() && !N.rumus) { N.rumus = true; R.siap().then(() => { if (N.el) { lepas(); tampilSoal(); } }).catch(() => {}); }
    siapkan(); N.el.style.display = ""; buka();
  };
  // layar soal ditinggalkan (jawaban terkirim, waktu habis, kembali): lapangan dilepas
  addEventListener("DOMContentLoaded", () => { const a = document.getElementById("akar"); if (a) new MutationObserver(() => { if (N.el && !document.querySelector(".kartu-soal")) lepas(); }).observe(a, { childList: true }); });

  // ── Petunjuk sebelum mulai ──
  window.pinaltiCoba = function (v) { ingat("pinalti-coba", v ? "1" : "0"); ingat("lentera-polos", "0"); const e = document.getElementById("ln-intro"); if (e) e.outerHTML = window.lenteraIntro(); };
  window.lenteraIntro = function () {
    N.gagal = false; const ada = S.soal.some(cocok), coba = S.coba && ada && !putri() ? `<div class="ln-pilih"><button type="button" class="${sesiPinalti() ? "" : "on"}" onclick="pinaltiCoba(false)">🏮 Lentera</button><button type="button" class="${sesiPinalti() ? "on" : ""}" onclick="pinaltiCoba(true)">⚽ Pinalti</button></div>` : "";
    if (!sesiPinalti() || !ada) return lama.intro().replace(/(<\/div><\/div>)$/, coba + "$1");
    const p = ingat("lentera-polos") === "1", lain = S.soal.some((s) => !cocok(s));
    if (!p && !document.getElementById("pn-siap")) ["assets/vendor/three-r128.min.js", "src/pinalti3d.js?v=3"].forEach((h, i) => { const l = document.createElement("link"); l.rel = "prefetch"; l.href = h; if (!i) l.id = "pn-siap"; document.head.appendChild(l); });
    return `<div class="ln-intro" id="ln-intro"><svg viewBox="0 0 400 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="146" fill="#0b2140"/><path d="M0 60h400v30H0z" fill="#1b3a52"/>${Array.from({ length: 26 }, (_, k) => `<path d="M${k * 16 - 2} 74q6-22 12 0z" fill="${["#e9dfc6", "#c9573a", "#2b8f8b", "#d1a53a", "#6d9c5c"][k % 5]}"/>`).join("")}<path d="M0 88h400v58H0z" fill="#2c7a3a"/><path d="M0 108h400v18H0z" fill="#256b32"/><path d="M118 104V42h164v62" fill="none" stroke="#fff" stroke-width="5"/><path d="M${Array.from({ length: 13 }, (_, k) => `${126 + k * 12.5} 45v58M`).join("")}120 56h160M120 70h160M120 84h160M120 97h160" stroke="#fff" stroke-width=".8" opacity=".55"/><circle cx="200" cy="124" r="11" fill="#f4f1e6"/><path d="M200 118l6 4-2 7h-8l-2-7z" fill="#17262b"/></svg>
      <div><b>Pinalti Ilmu 3D</b><p>Pilih jawaban, lalu tendang bola ke sudutnya. Benar atau salah tidak diperlihatkan, jawaban masih bisa diganti sebelum dikirim, dan game tidak memengaruhi nilai.${lain ? " Soal selain pilihan ganda memakai Penjaga Lentera." : ""}</p>${coba}
      ${campur() ? `<div class="ln-pilih"><button type="button" class="on" onclick="lenteraTokoh('Pa')">Santri</button><button type="button" onclick="lenteraTokoh('Pi')">Santriwati</button></div>` : ""}
      <div class="ln-pilih"><button type="button" class="${p ? "" : "on"}" onclick="lenteraAtur(false)">⚽ Pakai game</button><button type="button" class="${p ? "on" : ""}" onclick="lenteraAtur(true)">📄 Tampilan biasa</button></div></div></div>`;
  };

  // ── Layar hasil: jumlah gol hanya bila guru membuka rincian ──
  window.lenteraHasil = function (r, rinci) {
    if (!sesiPinalti() || ingat("lentera-polos") === "1") return lama.hasil(r, rinci);
    const pg = (rinci && rinci.boleh && rinci.soal || []).filter((x) => x.jenis === "pg"); if (!pg.length) return "";
    return `<div class="ln-hasil"><div class="ln-peta"><b>⚽ ${pg.filter((x) => x.status === "benar").length} gol dari ${pg.length} tendangan</b></div></div>`;
  };
})();
