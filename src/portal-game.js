// ============================================================
//  PORTAL — GAME AL-UMM: satu halaman untuk semua game (Beranda portal santri & ruang guru; dari aplikasi kantor: Murojaah Guru → Game Al-Umm)
//  Satu game bisa dipakai untuk: main bebas (tanpa soal), latihan, dan ujian. Ujian tetap dibuka lewat Ujian Online supaya jawabannya tercatat.
//  Main bebas tidak memakai server sama sekali: tidak ada poin, tidak ada data tersimpan.
//  Menambah game: tambahkan satu baris di gmDaftar() dan satu gambar di assets/game/ (480×270 webp).
// ============================================================
const GM_JUD = ["Game Al-Umm", "BERMAIN SAMBIL BELAJAR"];
const gmDaftar = () => {
  const guru = isGuru(), putri = ttPutri();
  return [
    { g: "voli", gbr: putri ? "voli-putri" : "voli", n: "Voli Al-Umm", k: "Lari, lompat, dan smash. Tujuh level lawan COM.", isi: [["Main Bebas", "gmVoli(true)"], ["Latihan Ayat", "gmVoli()"], !guru && ["Lawan Teman", "gmTeman('voli')"]] },
    !putri && { g: "pinalti", n: "Pinalti Al-Umm", k: "Jadi penendang, lalu jadi kiper. Tujuh level lawan COM.", ujian: true, isi: [["Main Bebas", "gmPinalti()"], ["Latihan Bahasa Arab", "bukaOba()"], !guru && ["Lawan Teman", "gmTeman('lama')"]] },
    { g: "lentera", n: "Penjaga Lentera", k: "Petualangan menyalakan lentera. Tiap jawaban benar menambah cahaya.", ujian: true, isi: [["Latihan Bahasa Arab", "bukaOba()"]] },
    { g: "bilangan", n: "Negeri Bilangan", k: "Pecahkan kristal untuk memahami faktor prima, FPB, dan KPK.", isi: [["Latihan Matematika", "gmNegeri('bilangan','Negeri Bilangan')"]] },
    guru && { g: "kata", n: "Negeri Kata", k: "Akar kata, wazan, dan harakat akhir. Daftar katanya menunggu diperiksa guru, jadi belum tampil untuk santri.", isi: [["Coba Dulu", "gmNegeri('kata','Negeri Kata')"]] },
    { g: "surat", n: "Kartu Surat", k: "Pasangkan nama surat dengan nomor dan jumlah ayatnya.", isi: [["Latihan Hafalan", "bukaKartuSurat()"]] },
  ].filter(Boolean);
};
function bukaGameAlumm() {
  if (P.data && P.data.tutup) return layarTutup();
  gmGaya();
  kerangkaGame(...GM_JUD, `<div class="gm-daftar urut">${gmDaftar().map((x) => `<section class="gm-kartu" aria-labelledby="gm-${x.g}">
      <div class="gm-gbr"><img src="assets/game/${x.gbr || x.g}.webp" alt="" width="480" height="270" loading="lazy"><div><h3 id="gm-${x.g}">${x.n}</h3></div></div>
      <div class="gm-isi"><p>${x.k}</p><div class="gm-aksi">${x.isi.filter(Boolean).map(([n, f], i) => `<button class="pegas${i ? " lain" : ""}" onclick="${f}">${i ? "" : svgP(D.putar, 16)}${n}</button>`).join("")}</div>${x.ujian ? `<small>${svgP(D.ceklis, 15)} Bisa dipakai juga di Ujian Online</small>` : ""}</div></section>`).join("")}</div>
    <p class="gm-ket">Main Bebas tidak menambah poin dan tidak dibatasi. Jaga waktu salat dan murojaah ya.</p>`);
}
// kartu di Beranda
function htmlGameAlumm() {
  gmGaya(); return `<button class="gm-pintu pegas masuk" onclick="bukaGameAlumm()"><img src="assets/game/voli${ttPutri() ? "-putri" : ""}.webp" alt="" width="480" height="270" loading="lazy"><span><b>Game Al-Umm</b><small>${ttPutri() ? "Voli, Penjaga Lentera, Negeri Bilangan" : "Voli, Pinalti, Penjaga Lentera"}, dan lainnya</small></span>${svgP(D.putar, 22)}</button>`;
}
// membuka game di layar penuh; data = isi window[nama] yang dibaca game
function gmLayar(src, judul, nama, data, siap) {
  if ($p("gm-layar")) return; hentikanAudio(); const e = document.createElement("div"); e.id = "gm-layar";
  const tutup = () => { clearTimeout(t); if (nama) window[nama] = null; e.remove(); document.documentElement.style.overflow = ""; }, gagal = () => { if (!e.isConnected) return; tutup(); toastP(`${judul} belum bisa dibuka di HP ini. Coba game yang lain.`); }, t = setTimeout(gagal, 25000);
  if (nama) window[nama] = Object.assign({ siap: () => clearTimeout(t), biasa: gagal, keluar: tutup }, data);
  e.innerHTML = `<p>Menyiapkan game…</p><iframe src="${src}" title="${judul}" allow="autoplay; fullscreen"></iframe>`; document.body.appendChild(e); document.documentElement.style.overflow = "hidden";
  const f = e.querySelector("iframe"); f.onload = () => { try { f.contentWindow.focus(); } catch (x) {} if (siap) { clearTimeout(t); siap(f.contentDocument, tutup, gagal); } };
}
const gmVoli = (murni) => gmLayar("voli3d.html", "Voli Al-Umm", "VOLI_DATA", { murni: !!murni, jenis: isGuru() ? undefined : ttPutri() ? "putri" : "putra", juz: ttJuz(), juzBaru: (j) => lsP.set("ps:tt:juz", j) });
const gmPinalti = () => gmLayar("pinalti3d.html", "Pinalti Al-Umm", "PINALTI_DATA", { murni: true });
const gmTeman = (g) => { lsP.set("ps:tt:g", g); bukaTantang(); };
const gmNegeri = (g, judul) => gmLayar(`negeri-${g}.html`, judul, "", null, (d, tutup) => { // tombol kembali dipasang di menu gamenya
  const m = d.querySelector("#menu .baris"); if (!m) return; const b = d.createElement("button"); b.className = "kedua"; b.style.cssText = "width:100%;margin-top:10px"; b.textContent = "Kembali ke Portal"; b.onclick = tutup; m.after(b); if (ttPutri()) d.getElementById("t-pi").click();
});
function gmGaya() {
  if ($p("gm-gaya")) return; const s = document.createElement("style"); s.id = "gm-gaya";
  s.textContent = `#gm-layar{position:fixed;inset:0;z-index:49;background:#071d22}#gm-layar p{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800}#gm-layar iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.gm-daftar{display:grid;gap:14px}@media(min-width:720px){.gm-daftar{grid-template-columns:1fr 1fr}}
.gm-kartu{display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 16px 30px -20px rgba(20,16,60,.55),0 0 0 1px rgba(20,16,60,.07)}
.gm-gbr{position:relative;aspect-ratio:16/9;background:#0b2b31}.gm-gbr img{width:100%;height:100%;object-fit:cover;display:block}.gm-gbr>div{position:absolute;inset:auto 0 0;padding:34px 16px 10px;background:linear-gradient(0deg,rgba(4,18,24,.86),transparent)}.gm-gbr h3{margin:0;color:#fff;font-size:22px;font-weight:800;line-height:1.15}
.gm-isi{padding:12px 14px 14px;display:flex;flex-direction:column;gap:12px;flex:1}.gm-isi p{margin:0;font-size:14px;line-height:1.45;color:#403a58;flex:1}.gm-isi small{display:flex;gap:6px;align-items:center;font-size:12.5px;font-weight:700;color:#176b45}
.gm-aksi{display:flex;flex-wrap:wrap;gap:8px}.gm-aksi button{flex:1 1 130px;min-height:46px;padding:8px 12px;border:0;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:7px;font-family:inherit;font-size:14px;font-weight:800;line-height:1.2;color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))}.gm-aksi button:first-child{flex-basis:100%}.gm-aksi .lain{color:#2b2545;background:#ebe9f4}
.gm-aksi button:focus-visible,.gm-pintu:focus-visible{outline:3px solid #ffb020;outline-offset:2px}
.gm-ket{margin:14px 6px 0;text-align:center;font-size:12.5px;line-height:1.5;color:#5a5474}
.gm-pintu{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:92px;margin:12px 0 0;padding:14px 18px;border:0;border-radius:22px;overflow:hidden;color:#fff;text-align:left;font-family:inherit;background:#0b2b31;box-shadow:0 14px 26px -16px rgba(5,40,40,.9)}.gm-pintu img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%}.gm-pintu::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(4,24,30,.93) 30%,rgba(4,24,30,.45) 70%,rgba(4,24,30,.2))}.gm-pintu span,.gm-pintu svg{position:relative;z-index:2}.gm-pintu span{flex:1;min-width:0}.gm-pintu b{display:block;font-size:18px;font-weight:800}.gm-pintu small{display:block;margin-top:2px;font-size:12.5px;line-height:1.35}`;
  document.head.appendChild(s);
}
