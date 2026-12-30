// ============================================================
//  MUROJAAH GURU (25 Des 2026) — menu untuk SEMUA guru
//  Guru murojaah setiap hari dengan fitur yang sama seperti santri: tantangan harian, semua permainan murojaah,
//  ujian, ziyadah, Mushaf Madinah, Sima'an Mandiri, Metode Hafalan & Teknik Hafal Nomor Ayat.
//  Progres guru TERSIMPAN (akun "guru-<id>" di Portal, /api/portal aksi "guruToken"), peringkat hanya antar guru
//  (Papan Istiqomah) dengan medali istiqomah & ucapan apresiasi. Syarat: guru masuk aplikasi dengan akun (email).
// ============================================================
const MJG_IK_SIMAK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12c-2-1.5-4.5-2-7-1.5v6.5c2.5-.5 5 0 7 1.5 2-1.5 4.5-2 7-1.5v-6.5c-2.5-.5-5 0-7 1.5zM12 12v6.5M6 19l12 3M18 19L6 22M9 7.5a4.2 4.2 0 0 1 6 0M6.8 4.8a7.4 7.4 0 0 1 10.4 0"/></svg>';
// kelompok fitur: [kunci fitur di Portal, ikon, nama, keterangan, warna rgb, warna teks]
const MJG_KELOMPOK = [
  { judul: "Murojaah Harian", ket: "Jaga istiqomah setiap hari", isi: [
    ["harian", "⭐", "Tantangan Harian", "10 soal campuran, sekali sehari · menjaga streak & medali", "217,119,6", "#b45309"],
    ["pilihan", "📖", "Murojaah 30 Juz", "Pilih juz & permainan sesuai kebutuhan", "59,130,246", "#2563eb"],
    ["ujian", "📝", "Ujian Hafalan", "Gabungan beberapa juz untuk mengukur putaran hafalan", "220,38,38", "#dc2626"],
    ["ziyadah", "🌱", "Ziyadah", "Hafalan baru dengan target harian", "5,150,105", "#059669"],
  ] },
  { judul: "Permainan Murojaah", ket: "Berbagai cara mengasah hafalan", isi: [
    ["mundur", "⏪", "Jejak Mundur", "Sebut ayat sebelumnya", "124,58,237", "#7c3aed"],
    ["pembeda", "🔍", "Pemburu Kembar", "Letak ayat mutasyabihat", "217,119,6", "#b45309"],
    ["untai", "📿", "Untai Mutiara", "Susun kata, awas jebakan", "219,39,119", "#db2777"],
    ["alamat", "🔢", "Alamat Ayat", "Ketik nomor ayatnya", "59,130,246", "#2563eb"],
    ["lompat", "🔥", "Lompat Tiga", "Ayat ke-3 sesudahnya", "234,88,12", "#ea580c"],
    ["kode", "💡", "Kode Ayat", "Nomor ayat → bunyi ayat", "202,138,4", "#a16207"],
    ["halaman", "🗺️", "Peta Mushaf", "Halaman Mushaf Madinah", "13,148,136", "#0f766e"],
    ["sambung", "🔗", "Sambung Ayat", "Dengar, pilih ayat berikutnya", "37,99,235", "#1d4ed8"],
    ["lengkapi", "✏️", "Lengkapi Ayat", "Pilih kata yang hilang", "5,150,105", "#047857"],
    ["awal", "↔️", "Awal–Akhir", "Sambung dari akhir ayat", "79,70,229", "#4338ca"],
    ["tebak", "🎧", "Tebak Surah", "Dengar, tebak surahnya", "190,24,93", "#be185d"],
    ["susun", "🧩", "Susun Ayat", "Urutkan potongan ayat", "147,51,234", "#7e22ce"],
    ["mirip", "🪞", "Ayat Mirip", "Bedakan ayat yang serupa", "180,83,9", "#b45309"],
    ["kata", "🔤", "Kata demi Kata", "Sambung ayat kata per kata", "8,145,178", "#0e7490"],
    ["fokus", "🎯", "Latihan Surah", "Soal dari satu surah", "22,163,74", "#15803d"],
    ["ulang", "🔁", "Ulang Ayat", "Ayat yang pernah salah", "220,38,38", "#b91c1c"],
  ] },
  { judul: "Mushaf, Sima'an & Metode", ket: "Belajar, disimak & teknik menghafal", isi: [
    ["mushaf", "🕋", "Mushaf Madinah", "15 baris persis cetakan Madinah · baca, dengar & uji hafalan per halaman", "15,118,110", "#0f766e"],
    ["setor", MJG_IK_SIMAK, "Sima'an Mandiri", "Murojaah dengan penyimak: baca hafalan, aplikasi menyimak & menandai", "124,58,237", "#7c3aed"],
    ["metode", "🧠", "Metode Hafalan", "Cara menghafal & murojaah yang terbukti", "217,119,6", "#b45309"],
    ["teknik", "🧭", "Teknik Hafal Nomor Ayat", "Cara cepat mengingat nomor ayat, halaman & letaknya", "59,130,246", "#2563eb"],
    ["mutabaah", "🕰️", "Mutaba'ah Ibadah", "Catatan ibadah & murojaah harian", "5,150,105", "#047857"],
    ["dzikir", "💚", "Dzikir Pagi Petang", "Dzikir & tasbih digital", "219,39,119", "#be185d"],
  ] },
  { judul: "Game & Bahasa Arab", ket: "Main bebas dan latihan yang dipakai santri", isi: [
    ["game", "🎮", "Game Al-Umm", "Voli, Pinalti, Penjaga Lentera, dan lainnya. Bisa main bebas, bisa untuk latihan", "13,148,136", "#0f766e"],
    ["oba", "🏮", "Latihan OBA", "Olimpiade Bahasa Arab, dengan Dunia 3D Penjaga Lentera atau tampilan biasa", "234,88,12", "#c2410c"],
  ] },
];
const _mjgE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _mjgNamaRuang = (r) => ({ A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" }[r] || "");

// Warna tema = palet bawaan jenjang yang aktif (src/ruang.js: Paket A hijau, Putra biru, Putri pink) — [utama, tua, aksen]
function _mjgTema() {
  const fb = { A: ["#0f6b55", "#062b23", "#d4a64a"], Pa: ["#1546a8", "#06173f", "#d4a64a"], Pi: ["#c0306f", "#4a0b2c", "#f7c9a0"] };
  try { const rg = typeof rgRuang === "function" ? rgRuang() : null, p = rg && typeof PALET_WARNA !== "undefined" && PALET_WARNA.find((x) => x.kode === rg.palet); if (p && p.warna) return p.warna; } catch (e) {}
  return fb[STATE.ruang] || fb.Pa;
}
const MJG_IKON_KEL = ["☀️", "🎮", "📚", "🏐"];

function renderMurojaahGuru() {
  const root = qs("murojaah-guru-root"); if (!root) return;
  _mjgGaya();
  const r = STATE.ruang || "Pa", [w1, w2, w3] = _mjgTema();
  root.style.setProperty("--mj1", w1); root.style.setProperty("--mj2", w2); root.style.setProperty("--mj3", w3);
  let urut = 0;
  const kartu = (x, besar) => { const [k, ik, n, s, rgb] = x, d = Math.min(18, urut++) * 35; return `<button class="mjg-k${besar ? " besar" : ""}" style="--c:${rgb};animation-delay:${d}ms" onclick="bukaMurojaahGuru('${k}')">
      <span class="mjg-ik">${ik}</span><span class="mjg-tx"><b>${n}</b><small>${s}</small></span><span class="mjg-go">›</span></button>`; };
  const jmlMain = MJG_KELOMPOK[1].isi.length, jmlHarian = MJG_KELOMPOK[0].isi.length;
  root.innerHTML = `
    <div class="mjg-hero">
      <div class="mjg-pola"></div><div class="mjg-orb"><i></i><i></i><i></i></div>
      <div class="mjg-hero-isi">
        <div class="mjg-hero-atas">
          <span class="mjg-masjid">🕌</span>
          <div style="flex:1;min-width:0">
            <div class="mjg-sub">RUANG GURU · ${_mjgE(_mjgNamaRuang(r).toUpperCase())}</div>
            <h2>Murojaah Guru</h2>
            <div class="mjg-arab">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</div>
            <p>Mengasah hafalan setiap hari bersama ustadz &amp; ustadzah ${_mjgE(_mjgNamaRuang(r))}. Teladan istiqomah dimulai dari guru.</p>
          </div>
        </div>
        <div class="mjg-cta">
          <button class="mjg-emas" onclick="bukaMurojaahGuru('harian')">⭐ Mulai Tantangan Hari Ini</button>
          <button class="mjg-kaca" onclick="bukaMurojaahGuru('papan')">🏆 Papan Istiqomah</button>
        </div>
        <div class="mjg-angka">
          <span><b>${jmlHarian}</b>Latihan Harian</span><span><b>${jmlMain}</b>Permainan</span><span><b>6</b>Medali Istiqomah</span><span><b>30</b>Juz</span>
        </div>
      </div>
    </div>
    ${MJG_KELOMPOK.map((g, gi) => `<section class="mjg-sek" style="animation-delay:${120 + gi * 90}ms">
      <div class="mjg-kep"><span class="mjg-kep-ik">${MJG_IKON_KEL[gi] || "✨"}</span><div><b>${g.judul}</b><small>${g.ket}</small></div><em>${g.isi.length} fitur</em></div>
      <div class="mjg-grid${gi === 0 ? " besar" : ""}">${g.isi.map((x) => kartu(x, gi === 0)).join("")}</div></section>`).join("")}
    <section class="mjg-sek mjg-medali-sek">
      <div class="mjg-kep"><span class="mjg-kep-ik">🏅</span><div><b>Medali Istiqomah Menanti</b><small>Selesaikan tantangan harian setiap hari</small></div></div>
      <div class="mjg-medali">${[3, 7, 14, 30, 60, 100].map((h, i) => `<span style="animation-delay:${i * 70}ms"><b>${h}</b><small>hari</small></span>`).join("")}</div>
      <p class="mjg-catatan">Nilai mumtaz dan juz yang tuntas juga mendapat ucapan khusus. Peringkat hanya antar ustadz &amp; ustadzah, terpisah dari santri.<br>Masuk aplikasi dengan <b>akun (email)</b> agar progres tersimpan. Belum punya akun? Minta admin membuatkannya.</p>
    </section>`;
}

function _mjgGaya() {
  if (document.getElementById("mjg-gaya")) return;
  const st = document.createElement("style"); st.id = "mjg-gaya";
  st.textContent = `#murojaah-guru-root{--mj1:#1546a8;--mj2:#06173f;--mj3:#d4a64a;display:grid;gap:16px}
.mjg-hero{position:relative;overflow:hidden;border-radius:28px;padding:26px 24px 22px;color:#fff;isolation:isolate;
  background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--mj1) 70%,#fff 10%) 0%,transparent 55%),linear-gradient(135deg,var(--mj2) 0%,var(--mj1) 62%,color-mix(in srgb,var(--mj1) 70%,var(--mj3)) 100%);
  box-shadow:0 2px 0 rgba(255,255,255,.18) inset,0 -6px 0 rgba(0,0,0,.18) inset,0 26px 50px -22px var(--mj1),0 10px 22px -12px rgba(0,0,0,.35);animation:mjgMasuk .6s cubic-bezier(.2,.8,.2,1) both}
.mjg-pola{position:absolute;inset:0;z-index:-1;opacity:.13;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 22 22'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='1'%3E%3Crect x='6' y='6' width='10' height='10'/%3E%3Crect x='6' y='6' width='10' height='10' transform='rotate(45 11 11)'/%3E%3C/g%3E%3C/svg%3E") 0 0/30px 30px;-webkit-mask:linear-gradient(110deg,transparent 15%,#000 70%);mask:linear-gradient(110deg,transparent 15%,#000 70%)}
.mjg-orb i{position:absolute;z-index:-1;border-radius:50%;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.35),rgba(255,255,255,.04) 70%);animation:mjgApung 8s ease-in-out infinite}
.mjg-orb i:nth-child(1){width:220px;height:220px;right:-60px;top:-80px}.mjg-orb i:nth-child(2){width:110px;height:110px;right:140px;bottom:-50px;animation-delay:-3s}.mjg-orb i:nth-child(3){width:46px;height:46px;right:70px;top:40px;animation-delay:-5s;background:radial-gradient(circle at 30% 30%,color-mix(in srgb,var(--mj3) 90%,#fff),transparent 72%)}
.mjg-hero-atas{display:flex;gap:16px;align-items:center}
.mjg-masjid{width:76px;height:76px;flex:0 0 76px;border-radius:24px;display:grid;place-items:center;font-size:40px;
  background:linear-gradient(150deg,rgba(255,255,255,.34),rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.35);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 -5px 0 rgba(0,0,0,.18),0 14px 24px -10px rgba(0,0,0,.45),0 0 0 4px color-mix(in srgb,var(--mj3) 45%,transparent);
  filter:drop-shadow(0 4px 6px rgba(0,0,0,.2));animation:mjgMelayang 5s ease-in-out infinite}
.mjg-sub{font-size:10.5px;font-weight:800;letter-spacing:.16em;opacity:.85}
.mjg-hero h2{margin:2px 0 0;font-size:28px;line-height:1.15;font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.18),0 8px 18px rgba(0,0,0,.25)}
.mjg-arab{font-family:'Amiri Quran','Amiri',serif;font-size:21px;line-height:1.5;color:var(--mj3);text-shadow:0 2px 8px rgba(0,0,0,.25)}
.mjg-hero p{margin:2px 0 0;font-size:13px;opacity:.92;max-width:560px;line-height:1.55}
.mjg-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.mjg-cta button{border:0;border-radius:16px;padding:12px 18px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
.mjg-emas{color:var(--mj2);background:linear-gradient(180deg,#fff3c4,color-mix(in srgb,var(--mj3) 85%,#fff) 45%,var(--mj3));box-shadow:0 5px 0 color-mix(in srgb,var(--mj3) 55%,#000),0 14px 22px -10px rgba(0,0,0,.5),inset 0 1px 0 #fff}
.mjg-kaca{color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 5px 0 rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.35)}
.mjg-cta button:hover{transform:translateY(-2px)}.mjg-cta button:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.3)}
.mjg-angka{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:18px}
.mjg-angka span{border-radius:16px;padding:10px 6px;text-align:center;font-size:11px;font-weight:600;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.mjg-angka b{display:block;font-size:22px;font-weight:800;line-height:1.15;background:linear-gradient(180deg,#fff,var(--mj3));-webkit-background-clip:text;background-clip:text;color:transparent}
.mjg-sek{position:relative;border-radius:26px;padding:18px;background:linear-gradient(180deg,color-mix(in srgb,var(--mj1) 6%,var(--surface)),var(--surface) 140px);border:1px solid color-mix(in srgb,var(--mj1) 14%,transparent);
  box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 18px 40px -26px color-mix(in srgb,var(--mj1) 60%,transparent),0 4px 10px -6px rgba(0,0,0,.08);animation:mjgMasuk .55s cubic-bezier(.2,.8,.2,1) both}
.mjg-sek::before{content:"";position:absolute;left:22px;right:22px;top:0;height:3px;border-radius:0 0 6px 6px;background:linear-gradient(90deg,var(--mj1),var(--mj3),var(--mj1))}
.mjg-kep{display:flex;gap:12px;align-items:center;margin-bottom:14px}.mjg-kep>div{flex:1;min-width:0}
.mjg-kep b{display:block;font-size:16.5px;font-weight:800;color:var(--text-primary)}.mjg-kep small{display:block;font-size:12px;color:var(--text-secondary)}
.mjg-kep-ik{width:42px;height:42px;flex:0 0 42px;border-radius:14px;display:grid;place-items:center;font-size:21px;background:linear-gradient(145deg,color-mix(in srgb,var(--mj1) 75%,#fff),var(--mj2));box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.25),0 8px 14px -6px var(--mj1)}
.mjg-kep em{font-style:normal;font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:99px;color:var(--mj1);background:color-mix(in srgb,var(--mj1) 11%,transparent);white-space:nowrap}
.mjg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:14px}.mjg-grid.besar{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.mjg-k{--c:59,130,246;position:relative;overflow:hidden;display:flex;gap:13px;align-items:center;text-align:left;padding:14px 14px 15px;border-radius:20px;cursor:pointer;font:inherit;color:var(--text-primary);
  background:linear-gradient(155deg,rgba(var(--c),.12),var(--surface) 55%);border:1px solid rgba(var(--c),.22);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 5px 0 rgba(var(--c),.22),0 14px 24px -14px rgba(var(--c),.55);
  transform:perspective(800px) translateZ(0);transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s ease;animation:mjgMasuk .5s cubic-bezier(.2,.8,.2,1) both}
.mjg-k::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-18deg);transition:left .6s ease;pointer-events:none}
.mjg-k:hover{transform:perspective(800px) rotateX(5deg) translateY(-4px);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 9px 0 rgba(var(--c),.25),0 24px 34px -16px rgba(var(--c),.65)}
.mjg-k:hover::after{left:120%}
.mjg-k:active{transform:perspective(800px) translateY(4px);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 1px 0 rgba(var(--c),.25),0 6px 10px -8px rgba(var(--c),.5);transition-duration:.08s}
.mjg-k:focus-visible{outline:3px solid rgba(var(--c),.55);outline-offset:3px}
.mjg-ik{width:50px;height:50px;flex:0 0 50px;border-radius:16px;display:grid;place-items:center;font-size:24px;color:#fff;
  background:radial-gradient(circle at 30% 22%,rgba(255,255,255,.7),transparent 42%),linear-gradient(150deg,rgba(var(--c),.55),rgb(var(--c)) 70%);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -4px 0 rgba(0,0,0,.2),0 8px 14px -6px rgba(var(--c),.8);filter:drop-shadow(0 1px 0 rgba(0,0,0,.08));transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.mjg-ik svg{filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.mjg-k:hover .mjg-ik{transform:translateY(-2px) rotate(-6deg) scale(1.06)}
.mjg-tx{flex:1;min-width:0}.mjg-tx b{display:block;font-size:14.5px;font-weight:800;color:rgb(var(--c));filter:brightness(.82)}.mjg-tx small{display:block;font-size:12px;line-height:1.45;margin-top:2px;color:var(--text-secondary)}
.mjg-go{width:28px;height:28px;flex:0 0 28px;border-radius:50%;display:grid;place-items:center;font-size:18px;font-weight:800;color:rgb(var(--c));background:rgba(var(--c),.12);transition:transform .2s ease}
.mjg-k:hover .mjg-go{transform:translateX(3px)}
.mjg-k.besar{flex-direction:column;align-items:flex-start;gap:10px;padding:18px;min-height:150px;color:#fff;border-color:rgba(255,255,255,.18);
  background:radial-gradient(90% 70% at 100% 0%,rgba(255,255,255,.28),transparent 60%),linear-gradient(150deg,rgba(var(--c),.78),rgb(var(--c)) 55%,color-mix(in srgb,rgb(var(--c)) 70%,#000));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -4px 0 rgba(0,0,0,.15),0 7px 0 color-mix(in srgb,rgb(var(--c)) 60%,#000),0 20px 30px -16px rgba(var(--c),.8)}
.mjg-k.besar:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -4px 0 rgba(0,0,0,.15),0 11px 0 color-mix(in srgb,rgb(var(--c)) 60%,#000),0 30px 40px -18px rgba(var(--c),.85)}
.mjg-k.besar:active{box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 1px 0 color-mix(in srgb,rgb(var(--c)) 60%,#000),0 6px 12px -8px rgba(var(--c),.6)}
.mjg-k.besar .mjg-ik{width:56px;height:56px;flex-basis:56px;font-size:28px;border-radius:18px;background:radial-gradient(circle at 30% 22%,rgba(255,255,255,.85),transparent 45%),linear-gradient(150deg,rgba(255,255,255,.45),rgba(255,255,255,.12));box-shadow:inset 0 2px 0 rgba(255,255,255,.6),inset 0 -4px 0 rgba(0,0,0,.15),0 10px 18px -8px rgba(0,0,0,.45)}
.mjg-k.besar .mjg-tx b{color:#fff;filter:none;font-size:16px;text-shadow:0 1px 0 rgba(0,0,0,.15)}.mjg-k.besar .mjg-tx small{color:rgba(255,255,255,.9)}
.mjg-k.besar .mjg-go{position:absolute;right:14px;top:14px;color:#fff;background:rgba(255,255,255,.2)}
.mjg-medali{display:flex;gap:12px;flex-wrap:wrap;margin:4px 0 12px}
.mjg-medali span{width:66px;height:66px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#5b3a00;animation:mjgKoin .6s cubic-bezier(.3,1.5,.5,1) both;
  background:radial-gradient(circle at 32% 26%,#fff8d6,#f6d36b 38%,#d4a12a 70%,#a87514);box-shadow:inset 0 0 0 4px rgba(255,255,255,.35),inset 0 -5px 0 rgba(0,0,0,.18),0 7px 0 #8a5d0c,0 14px 20px -10px rgba(168,117,20,.8)}
.mjg-medali span:nth-child(n+4){background:radial-gradient(circle at 32% 26%,#fff,color-mix(in srgb,var(--mj1) 35%,#fff) 40%,var(--mj1) 75%,var(--mj2));color:#fff;box-shadow:inset 0 0 0 4px rgba(255,255,255,.3),inset 0 -5px 0 rgba(0,0,0,.2),0 7px 0 var(--mj2),0 14px 20px -10px var(--mj1)}
.mjg-medali b{font-size:20px;font-weight:800;line-height:1}.mjg-medali small{font-size:9.5px;font-weight:700;opacity:.85}
.mjg-catatan{margin:0;font-size:12.5px;line-height:1.65;color:var(--text-secondary)}.mjg-catatan b{color:var(--text-primary)}
@keyframes mjgMasuk{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}
@keyframes mjgApung{50%{transform:translateY(-12px) scale(1.05)}}
@keyframes mjgMelayang{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}
@keyframes mjgKoin{from{opacity:0;transform:translateY(16px) rotateY(90deg)}to{opacity:1;transform:none}}
.dark .mjg-sek{background:linear-gradient(180deg,color-mix(in srgb,var(--mj1) 16%,var(--surface)),var(--surface) 160px);border-color:color-mix(in srgb,var(--mj1) 30%,transparent);box-shadow:0 18px 40px -24px rgba(0,0,0,.7)}
.dark .mjg-k{background:linear-gradient(155deg,rgba(var(--c),.2),var(--surface) 60%);border-color:rgba(var(--c),.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 5px 0 rgba(var(--c),.3),0 14px 24px -14px rgba(0,0,0,.8)}
.dark .mjg-k:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 9px 0 rgba(var(--c),.32),0 24px 34px -16px rgba(var(--c),.45)}
.dark .mjg-k::after{background:linear-gradient(100deg,transparent,rgba(255,255,255,.12),transparent)}
.dark .mjg-tx b{filter:brightness(1.45) saturate(.9)}.dark .mjg-go{filter:brightness(1.4)}
.dark .mjg-k.besar{background:radial-gradient(90% 70% at 100% 0%,rgba(255,255,255,.18),transparent 60%),linear-gradient(150deg,rgba(var(--c),.7),color-mix(in srgb,rgb(var(--c)) 80%,#000) 60%,color-mix(in srgb,rgb(var(--c)) 50%,#000))}
.dark .mjg-k.besar .mjg-tx b{filter:none}.dark .mjg-k.besar .mjg-go{filter:none}
.dark .mjg-kep em{color:color-mix(in srgb,var(--mj1) 45%,#fff);background:color-mix(in srgb,var(--mj1) 25%,transparent)}
@media(max-width:640px){.mjg-hero{padding:20px 16px 18px;border-radius:24px}.mjg-hero h2{font-size:23px}.mjg-masjid{width:60px;height:60px;flex-basis:60px;font-size:32px;border-radius:20px}.mjg-arab{font-size:18px}
  .mjg-angka{grid-template-columns:repeat(2,1fr)}.mjg-cta button{flex:1 1 auto}.mjg-sek{padding:14px;border-radius:22px}
  .mjg-grid{grid-template-columns:1fr 1fr;gap:10px}.mjg-grid.besar{grid-template-columns:1fr 1fr}
  .mjg-k{flex-direction:column;align-items:flex-start;gap:8px;padding:12px 12px 13px}.mjg-k .mjg-go{position:absolute;right:10px;top:10px;width:24px;height:24px;font-size:15px}.mjg-ik{width:44px;height:44px;flex-basis:44px;font-size:21px}
  .mjg-k.besar{min-height:140px;padding:14px}.mjg-k.besar .mjg-ik{width:48px;height:48px;flex-basis:48px;font-size:24px}.mjg-k.besar .mjg-tx b{font-size:14.5px}
  .mjg-tx b{font-size:13.5px}.mjg-tx small{font-size:11.5px}.mjg-medali{gap:9px}.mjg-medali span{width:52px;height:52px}.mjg-medali b{font-size:16px}}
@media(prefers-reduced-motion:reduce){#murojaah-guru-root *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(st);
}

async function bukaMurojaahGuru(buka) {
  const r = STATE.ruang || "Pa", w = window.open("about:blank", "_blank");
  try {
    const tok = typeof _arsipToken === "function" ? await _arsipToken() : null;
    if (!tok) throw new Error("Masuk dulu dengan akun (email) guru. Belum punya akun? Minta admin membuatkannya.");
    const res = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ aksi: "guruToken", r }) });
    const d = await res.json(); if (!d.ok) throw new Error(d.galat || "Gagal membuka Murojaah Guru");
    const url = `/murojaah-guru?r=${r}#guru=${encodeURIComponent(d.token)}&gn=${encodeURIComponent(d.nama || "Guru")}&buka=${buka}`;
    if (w) w.location = url; else location.href = url;
  } catch (e) { if (w) w.close(); toast(e.message, "error"); }
}

// ── dari Portal ("Masuk sebagai Guru") saat token aplikasi kedaluwarsa: /?mg=<ruang> → aplikasi memperbarui sesi akun, lalu kembali ke Portal ──
(function () {
  const r = new URLSearchParams(location.search).get("mg");
  if (!["A", "Pa", "Pi"].includes(r)) return;
  history.replaceState(null, "", location.pathname + location.hash);
  let n = 0;
  const coba = async () => {
    n++;
    const tok = typeof _arsipToken === "function" ? await _arsipToken().catch(() => null) : null;
    if (!tok) { if (n < 300) setTimeout(coba, 1000); return; } // tunggu guru selesai masuk akun
    try {
      const res = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ aksi: "guruToken", r }) });
      const d = await res.json(); if (!d.ok) throw new Error(d.galat || "Gagal");
      location.href = `/murojaah-guru?r=${r}#guru=${encodeURIComponent(d.token)}&gn=${encodeURIComponent(d.nama || "Guru")}&buka=`;
    } catch (e) { if (typeof toast === "function") toast("Murojaah Guru gagal dibuka: " + e.message, "error"); }
  };
  setTimeout(coba, 800);
})();
