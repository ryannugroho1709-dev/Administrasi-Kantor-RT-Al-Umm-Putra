// ============================================================
//  JAGA POSISI GULIR — setelah menekan Simpan / Hapus, halaman TIDAK melompat ke atas:
//  posisi gulir saat tombol ditekan dicatat, lalu dikembalikan begitu halaman selesai digambar ulang.
//  Berhenti sendiri bila pengguna menggulir sendiri, atau setelah 5 detik.
// ============================================================
(function () {
  const RE = /(simpan|hapus|save|delete|ya,|terapkan|aktifkan|nonaktifkan|💾|🗑️|✕)/i;
  let jaga = null;
  const catat = () => {
    const daftar = [];
    const se = document.scrollingElement || document.documentElement;
    if (se.scrollTop > 40) daftar.push([se, se.scrollTop]);
    document.querySelectorAll("main,section,.page,.content,.main-content,#main,#app,.card,.table-wrap,div[style*='overflow']").forEach((el) => {
      if (el.scrollTop > 40 && !el.closest("#modal-overlay")) daftar.push([el, el.scrollTop]);
    });
    return daftar;
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button,a,.btn,[onclick]"); if (!b) return;
    const teks = (b.textContent || "") + " " + (b.getAttribute("title") || "") + " " + (b.getAttribute("onclick") || "");
    if (!RE.test(teks) || /simpanKe|unduh|cetak|ekspor/i.test(teks)) return;
    // tombol di dalam kartu: posisi halaman di belakang kartu dipakai; jaga posisi yang sudah ada bila masih berlaku
    const d = catat(); if (!d.length) return;
    if (!jaga || Date.now() > jaga.sampai) jaga = { d, sampai: Date.now() + 5000, hal: document.querySelector(".page.show")?.id || "" };
    else jaga.sampai = Date.now() + 5000;
    awasi();
  }, true);
  ["wheel", "touchmove", "keydown"].forEach((ev) => document.addEventListener(ev, (e) => { if (ev === "keydown" && !/^(Arrow|Page|Home|End| )/.test(e.key)) return; if (!(e.target.closest && e.target.closest("#modal-overlay"))) { jaga = null; } }, { passive: true, capture: true }));
  document.addEventListener("pointerdown", (e) => { if (jaga && !(e.target.closest && e.target.closest("button,a,.btn,[onclick],#modal-overlay,input,select,textarea,label"))) jaga = null; }, true); // tarik batang gulir = pengguna menggulir sendiri
  let jalan = false;
  function awasi() {
    if (jalan) return; jalan = true;
    const langkah = () => {
      if (!jaga || Date.now() > jaga.sampai || (document.querySelector(".page.show")?.id || "") !== jaga.hal) { jaga = null; jalan = false; return; }
      jaga.d.forEach(([el, top]) => {
        const target = el.isConnected ? el : null; if (!target) return;
        if (Math.abs(target.scrollTop - top) > 30 && target.scrollHeight - target.clientHeight >= top - 5) target.scrollTop = top;
      });
      requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  }
})();
