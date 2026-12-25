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
];
const _mjgE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _mjgNamaRuang = (r) => ({ A: "Paket A", Pa: "Paket B & C Putra", Pi: "Paket B & C Putri" }[r] || "");

function renderMurojaahGuru() {
  const root = qs("murojaah-guru-root"); if (!root) return;
  const r = STATE.ruang || "Pa";
  const kartu = (x, i) => { const [k, ik, n, s, rgb, hex] = x; return `<button class="neu-press" onclick="bukaMurojaahGuru('${k}')" style="display:flex;gap:12px;align-items:center;text-align:left;border-radius:18px;padding:13px;cursor:pointer;background:linear-gradient(135deg,rgba(${rgb},.13),var(--surface));border:1px solid rgba(${rgb},.22);color:var(--text-primary);animation:fadeInUp .4s ease ${Math.min(0.5, 0.03 * i)}s both">
      <span style="width:44px;height:44px;border-radius:14px;flex:0 0 44px;display:flex;align-items:center;justify-content:center;font-size:21px;background:rgba(${rgb},.18);color:${hex}">${ik}</span>
      <span style="flex:1;min-width:0"><b style="display:block;font-size:14px;color:${hex}">${n}</b><small style="display:block;font-size:12px;color:var(--text-secondary);line-height:1.45;margin-top:2px">${s}</small></span>
      <span style="font-size:18px;color:${hex}">›</span></button>`; };
  root.innerHTML = `
    <div class="card" style="padding:0;overflow:hidden;animation:fadeInUp .45s ease both">
      <div style="position:relative;padding:20px 18px;color:#fff;background:linear-gradient(135deg,#115e59,#0f766e 55%,#134e4a);box-shadow:0 6px 18px rgba(15,118,110,.3)">
        <div style="position:absolute;inset:0;opacity:.14;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 22 22'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='1'%3E%3Crect x='6' y='6' width='10' height='10'/%3E%3Crect x='6' y='6' width='10' height='10' transform='rotate(45 11 11)'/%3E%3C/g%3E%3C/svg%3E&quot;) 0 0/28px 28px"></div>
        <div style="position:relative;display:flex;gap:14px;align-items:center">
          <span style="width:54px;height:54px;border-radius:18px;flex:0 0 54px;display:flex;align-items:center;justify-content:center;font-size:28px;background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 1.5px rgba(233,196,106,.7)">🕌</span>
          <div style="flex:1;min-width:0"><div style="font-family:'Amiri Quran','Amiri',serif;font-size:20px;line-height:1.4;color:#fde68a">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</div>
            <h3 style="margin:2px 0 2px;font-size:19px;color:#fff">Murojaah Guru</h3>
            <p style="margin:0;font-size:12.5px;opacity:.92">Mengasah hafalan setiap hari bersama ustadz &amp; ustadzah ${_mjgE(_mjgNamaRuang(r))}.</p></div></div>
        <div style="position:relative;display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <button onclick="bukaMurojaahGuru('harian')" style="border:0;border-radius:99px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer;color:#134e4a;background:linear-gradient(90deg,#fde68a,#e9c46a);box-shadow:0 6px 14px -6px rgba(0,0,0,.4)">⭐ Mulai Tantangan Hari Ini</button>
          <button onclick="bukaMurojaahGuru('papan')" style="border:1px solid rgba(253,230,138,.6);border-radius:99px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer;color:#fde68a;background:rgba(255,255,255,.1)">🏆 Papan Istiqomah</button></div>
      </div>
    </div>
    ${MJG_KELOMPOK.map((g) => `<div class="card" style="animation:fadeInUp .45s ease both"><div style="margin-bottom:10px"><b style="font-size:15px;color:var(--text-primary)">${g.judul}</b><small style="display:block;color:var(--text-secondary);font-size:12px">${g.ket}</small></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">${g.isi.map(kartu).join("")}</div></div>`).join("")}
    <div class="card" style="display:flex;gap:12px;align-items:flex-start;background:linear-gradient(135deg,rgba(217,119,6,.1),var(--surface));border:1px solid rgba(217,119,6,.2)">
      <span style="width:36px;height:36px;border-radius:50%;flex:0 0 36px;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(217,119,6,.18)">🏅</span>
      <div style="font-size:12.5px;line-height:1.6;color:var(--text-secondary)"><b style="color:var(--text-primary)">Medali istiqomah menanti.</b> Selesaikan tantangan harian setiap hari untuk meraih medali 3, 7, 14, 30, 60 dan 100 hari. Nilai mumtaz dan juz yang tuntas juga mendapat ucapan khusus. Peringkat hanya antar ustadz &amp; ustadzah, terpisah dari santri.<br>Masuk aplikasi dengan <b>akun (email)</b> agar progres tersimpan. Belum punya akun? Minta admin membuatkannya.</div>
    </div>`;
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
