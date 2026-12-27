// ============================================================
//  LAPISAN 3D & ANIMASI — riak sentuh pada tombol + kartu miring mengikuti kursor.
//  Pasangan src/lapisan-3d.css. Tidak mengubah fungsi tombol apa pun (hanya efek tampilan).
// ============================================================
(function () {
  const kurangiGerak = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Riak sentuh: lingkaran cahaya dari titik sentuh, lalu hilang
  document.addEventListener("pointerdown", (ev) => {
    if (kurangiGerak()) return;
    const b = ev.target.closest && ev.target.closest(".btn");
    if (!b || b.disabled) return;
    const k = b.getBoundingClientRect(), d = Math.max(k.width, k.height);
    const gaya = getComputedStyle(b);
    if (gaya.position === "static") b.style.position = "relative";
    if (gaya.overflow !== "hidden") b.style.overflow = "hidden";
    const r = document.createElement("span");
    r.className = "l3-riak";
    r.style.cssText = `width:${d}px;height:${d}px;left:${ev.clientX - k.left - d / 2}px;top:${ev.clientY - k.top - d / 2}px`;
    b.appendChild(r);
    setTimeout(() => r.remove(), 600);
  }, { passive: true });

  // Kartu angka & tombol cepat miring sedikit mengikuti kursor (hanya tetikus, bukan HP)
  const MIRING = ".card.stat-tile, .quick-action-card, .dash-hero, .bd-an, .dn-angka>div";
  let aktif = null;
  document.addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse" || kurangiGerak()) return;
    const el = ev.target.closest && ev.target.closest(MIRING);
    if (aktif && aktif !== el) { aktif.style.transform = ""; aktif = null; }
    if (!el) return;
    aktif = el;
    const k = el.getBoundingClientRect();
    const x = (ev.clientX - k.left) / k.width - 0.5, y = (ev.clientY - k.top) / k.height - 0.5;
    const f = Math.min(1, 420 / k.width); // kartu lebar (kepala dasbor) miring lebih sedikit
    el.style.transform = `perspective(${k.width > 700 ? 1600 : 700}px) translateY(-3px) rotateX(${(-y * 7 * Math.max(f, 0.35)).toFixed(2)}deg) rotateY(${(x * 9 * f).toFixed(2)}deg)`;
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { if (aktif) { aktif.style.transform = ""; aktif = null; } });
})();
