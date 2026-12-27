// ============================================================
//  TANDA AL-UMM ACADEMY: logo sekolah dan tulisan hak milik yang samar, dipakai semua game.
//  • Halaman game sendiri : <script src="src/tanda-game.js" data-bawah="#atas,#soal"></script>  (tanda berada di kiri, tepat di bawah bagian itu)
//  • Game di dalam portal : tandaGame(elemen, "#atas,.soal") untuk layar penuh, atau tandaGame(elemen) untuk satu baris biasa.
//  Tidak bisa diketuk dan tidak menutupi soal. Tampilannya cukup diubah di sini.
// ============================================================
{
  const LOGO = "assets/logo-pkbm-256.png", TULIS = "© Al-Umm Academy";
  const css = document.createElement("style");
  css.textContent = `.tanda-alumm{display:flex;align-items:center;gap:7px;width:max-content;pointer-events:none;-webkit-user-select:none;user-select:none;opacity:.62;color:#fff;font-weight:700;font-size:14px;line-height:1;letter-spacing:.01em;text-shadow:0 1px 3px rgba(0,0,0,.75)}.tanda-alumm img{width:27px;height:27px;display:block;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}.tanda-alumm.ikut{position:fixed;left:calc(12px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));margin:0}.tanda-alumm.baris{margin:0 auto}@media(max-height:500px){.tanda-alumm{font-size:13px}.tanda-alumm img{width:23px;height:23px}}`;
  document.head.appendChild(css);
  window.tandaGame = (tempat, bawah) => {
    const e = document.createElement("div"); e.className = "tanda-alumm " + (bawah ? "ikut" : "baris"); e.innerHTML = `<img src="${LOGO}" alt=""><span>${TULIS}</span>`; tempat.appendChild(e); if (!bawah) return e;
    const atur = () => { // turun ke bawah bagian yang sedang tampil di sisi kiri layar
      if (!e.isConnected) return clearInterval(jam); const x = e.offsetLeft, l = e.offsetWidth, batas = innerHeight * .62; let y = 0;
      document.querySelectorAll(bawah).forEach((q) => { const r = q.getBoundingClientRect(); if (r.width && r.height && r.left < x + l && r.right > x && r.top < batas) y = Math.max(y, r.bottom); });
      e.style.top = y ? Math.round(y + 9) + "px" : ""; e.style.visibility = y > innerHeight * .8 ? "hidden" : "";
    }, jam = setInterval(atur, 250); addEventListener("resize", atur); requestAnimationFrame(atur); return e;
  };
  const s = document.currentScript; if (s && s.dataset.bawah) { const e = window.tandaGame(document.body, s.dataset.bawah), k = document.querySelector("canvas"); if (k) k.after(e); } // di atas gambar, di bawah tombol dan menu
}
