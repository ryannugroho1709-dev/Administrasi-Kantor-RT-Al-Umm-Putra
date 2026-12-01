// ============================================================
//  🖥️ PRESENTASI INSENTIF UNTUK YAYASAN (khusus admin)
//  Layar penuh, tema neon yang sama dengan kurva Rekap. Slide 1 = ringkasan & kurva 12 bulan,
//  slide berikutnya = satu orang per halaman: jabatan & nominal bulan sebelum vs sesudah, rincian komponen,
//  kurva kecil totalnya. Geser (sentuh), tombol ‹ ›, atau panah keyboard untuk pindah orang. Esc = keluar.
//  Sumber data: IMS2._tren (musyrif) / IMS2._trenGuru (guru) yang disusun oleh jendela Rekap.
// ============================================================
const PRS = { slide: [], i: 0 };

// angka yang "berjalan" dari 0 sampai nilainya saat halaman tampil (lihat _prsHitung)
const _prsFmt = (v, f) => (f === "jp" ? `${v} JP` : f === "n" ? String(v) : _imrRp(v));
const _prsN = (v, f = "rp") => `<span class="prs-hit" data-v="${Number(v) || 0}" data-f="${f}">${_prsFmt(Number(v) || 0, f)}</span>`;
function _prsHitung(akar) {
  const el = [...akar.querySelectorAll(".prs-hit")]; if (!el.length) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const mulai = performance.now(), lama = 1300;
  const langkah = (t) => {
    const p = Math.min(1, (t - mulai) / lama), e = 1 - Math.pow(1 - p, 3);
    el.forEach((x) => {
      const v = +x.dataset.v, f = x.dataset.f, c = v * e;
      x.textContent = p >= 1 ? _prsFmt(v, f) : f === "rp" ? "Rp " + (Math.round(c / (v >= 100000 ? 1000 : 1)) * (v >= 100000 ? 1000 : 1)).toLocaleString("id-ID") : _prsFmt(Math.round(c), f);
    });
    if (p < 1) requestAnimationFrame(langkah);
  };
  el.forEach((x) => (x.textContent = x.dataset.f === "rp" ? "Rp 0" : _prsFmt(0, x.dataset.f)));
  requestAnimationFrame(langkah);
  // pengaman: angka akhir selalu tepat walau animasi tertahan (mis. tab di latar belakang)
  setTimeout(() => el.forEach((x) => (x.textContent = _prsFmt(+x.dataset.v, x.dataset.f))), lama + 150);
}
function _prsSelisih(d, satuan) {
  if (!d) return `<span class="prs-pil">● tetap</span>`;
  return `<span class="prs-pil ${d > 0 ? "naik" : "turun"}">${d > 0 ? "▲ +" : "▼ −"}${satuan ? Math.abs(d) + " " + satuan : _imrRp(Math.abs(d))}</span>`;
}
// kurva kecil total satu orang per bulan
function _prsMini(nilai, label) {
  const ada = nilai.map((v, i) => ({ v, i })).filter((t) => t.v != null);
  if (ada.length < 2) return "";
  const W = 320, H = 70, n = nilai.length, vs = ada.map((t) => t.v), min = Math.min(...vs), max = Math.max(...vs), r = max - min || max || 1;
  const x = (i) => 8 + (i * (W - 16)) / Math.max(1, n - 1), y = (v) => 10 + (H - 24) * (1 - (v - (min - r * 0.2)) / (r * 1.4));
  const d = ada.map((t, k) => `${k ? "L" : "M"}${x(t.i).toFixed(1)},${y(t.v).toFixed(1)}`).join(" ");
  return `<svg class="prs-mini" viewBox="0 0 ${W} ${H}"><path d="${d}" pathLength="1"/>${ada.map((t) => `<circle cx="${x(t.i)}" cy="${y(t.v)}" r="3"/>`).join("")}
    ${label.map((l, i) => (i === 0 || i === n - 1 ? `<text x="${x(i)}" y="${H - 2}">${l}</text>` : "")).join("")}</svg>`;
}
function _prsSlideRingkas(T, judul) {
  const { per, ada } = T, k = ada[ada.length - 1], kp = ada[ada.length - 2], B = per[k], A = per[kp], d = B.total - A.total;
  const nama = new Set([...Object.keys(A.orang), ...Object.keys(B.orang)]);
  let naik = 0, turun = 0, tetap = 0; const besar = [];
  nama.forEach((g) => { if (T._abaikan && T._abaikan(g)) return; const dd = (B.orang[g]?.total || 0) - (A.orang[g]?.total || 0); dd > 0 ? naik++ : dd < 0 ? turun++ : tetap++; if (dd) besar.push({ n: (B.orang[g] || A.orang[g]).nama, dd }); });
  besar.sort((p, q) => Math.abs(q.dd) - Math.abs(p.dd));
  const lebar = Math.min(1100, Math.max(300, window.innerWidth - (window.innerWidth > 900 ? 420 : 60)));
  return `<div class="prs-ringkas">
    <div class="prs-kepala"><small>${judul}</small><h1>${_ims2NamaBulan(kp)} → ${_ims2NamaBulan(k)}</h1></div>
    <div class="prs-ringkas-isi">
      <div class="prs-kurva">${ims2Kurva(ada.map((m) => ({ k: m, v: per[m].total, n: Object.keys(per[m].orang).length })), { lebar, tinggi: window.innerWidth > 900 ? 300 : 230 })}</div>
      <div class="prs-angka">
        <div class="prs-kotak besar"><small>Total ${_ims2NamaBulan(k)}</small><b>${_prsN(B.total)}</b>${_prsSelisih(d)}<small>${_ims2NamaBulan(kp)}: ${_prsN(A.total)}</small></div>
        <div class="prs-tiga"><div class="prs-kotak"><small>Naik</small><b class="naik">${_prsN(naik, "n")}</b></div><div class="prs-kotak"><small>Turun</small><b class="turun">${_prsN(turun, "n")}</b></div><div class="prs-kotak"><small>Tetap</small><b>${_prsN(tetap, "n")}</b></div></div>
        ${besar.length ? `<div class="prs-kotak"><small>Perubahan terbesar</small>${besar.slice(0, 4).map((b) => `<div class="prs-baris"><span>${escapeHtml(b.n)}</span>${_prsSelisih(b.dd)}</div>`).join("")}</div>` : ""}
      </div>
    </div></div>`;
}
// rincian Tunj. Jabatan: pasangkan jabatan bulan lalu ↔ bulan ini (nama sama, atau Qism lama ↔ jabatan penggantinya)
function _prsTjRinci(A = [], B = []) {
  if (!A.length && !B.length) return "";
  const kat = (n) => (/bahasa/i.test(n) ? "bahasa" : /kesehatan/i.test(n) ? "kesehatan" : /adm|multimedia|dokumentasi/i.test(n) ? "media" : null);
  const sisa = [...B], pas = [];
  A.forEach((a) => {
    let i = sisa.findIndex((b) => _ims2Nm(b.nama) === _ims2Nm(a.nama));
    if (i < 0 && a.lama) i = sisa.findIndex((b) => kat(b.nama) && kat(b.nama) === kat(a.nama));
    pas.push({ a, b: i >= 0 ? sisa.splice(i, 1)[0] : null });
  });
  sisa.forEach((b) => pas.push({ a: null, b }));
  return `<div class="prs-tjr">${pas.map(({ a, b }) => {
    const nama = (b || a).nama, dulu = a && b && _ims2Nm(a.nama) !== _ims2Nm(b.nama) ? a.nama : a?.dulu || "";
    const st = !a ? "baru" : !b ? "lepas" : b.v > a.v ? "naik" : b.v < a.v ? "turun" : "";
    const lbl = { baru: "baru", lepas: "dilepas", naik: "naik", turun: "turun" }[st] || "tetap";
    return `<div class="prs-tjr-b ${st}"><div>${b || !a.lama ? ims2Chip(nama) : `<span class="prs-lama">${escapeHtml(nama)}</span>`}${dulu ? `<small>dulu: ${escapeHtml(dulu)}</small>` : ""}</div>
      <div class="prs-tjr-v"><span>${a ? _prsN(a.v) : "–"}</span><em>→</em><b>${b ? _prsN(b.v) : "–"}</b><i>${lbl}</i></div></div>`;
  }).join("")}</div>`;
}
// satu musyrif per halaman: jabatan & nominal sebelum vs sesudah
function _prsSlideMusyrif(T, g) {
  const { per, ada } = T, k = ada[ada.length - 1], kp = ada[ada.length - 2], a = per[kp].orang[g], b = per[k].orang[g], o = b || a;
  const petaA = new Map((a?.baris || []).map((x) => [x.nama, x])), petaB = new Map((b?.baris || []).map((x) => [x.nama, x]));
  const semua = [...new Set([...(a?.baris || []).map((x) => x.nama), ...(b?.baris || []).map((x) => x.nama)])];
  semua.sort((p, q) => (petaB.get(q)?.utama || petaA.get(q)?.utama ? 1 : 0) - (petaB.get(p)?.utama || petaA.get(p)?.utama ? 1 : 0));
  const jabatan = semua.map((nm) => {
    const x = petaA.get(nm), y = petaB.get(nm), utama = (y || x).utama;
    const st = !x ? "baru" : !y ? "lepas" : !utama && x.nominal !== y.nominal ? "ubah" : "";
    const lbl = { baru: "Jabatan baru", lepas: "Dilepas", ubah: "Nominal berubah" }[st] || "";
    const dulu = x && IMS2.mulai && kp < IMS2.mulai ? ims2NamaDulu(nm) : "";
    return `<div class="prs-jab ${st}"><div class="prs-jab-nm">${utama ? `<b>${escapeHtml(nm)}</b><small>jabatan pokok</small>` : ims2Chip(nm)}${dulu ? `<small class="prs-dulu">dulu: ${escapeHtml(dulu)}</small>` : ""}${lbl ? `<i>${lbl}</i>` : ""}</div>
      <div class="prs-jab-v">${utama ? "" : `<span>${x ? _prsN(x.nominal) : "–"}</span><em>→</em><span>${y ? _prsN(y.nominal) : "–"}</span>`}</div></div>`;
  }).join("");
  const komp = IMS2_KOMP.filter(([x]) => (a?.komp[x] || 0) || (b?.komp[x] || 0)).map(([x, l]) => {
    const v1 = a?.komp[x] || 0, v2 = b?.komp[x] || 0, mx = Math.max(v1, v2, 1);
    return `<div class="prs-komp"><span>${l}<small class="prs-lalu">${_ims2BlnPendek(kp)}: ${_prsN(v1)}</small></span><div class="prs-bar"><i style="--w:${(v1 / mx) * 100}%"></i><i class="baru" style="--w:${(v2 / mx) * 100}%"></i></div><b>${_prsN(v2)}</b>${_prsSelisih(v2 - v1)}
      ${x === "tj" ? _prsTjRinci(a?.tjr, b?.tjr) : ""}</div>`;
  }).join("");
  const riwayat = ada.map((m) => per[m].orang[g]?.total ?? null);
  return `<div class="prs-orang">
    <div class="prs-kepala"><small>${T._bagian ? T._bagian(g) + " · " : ""}${_ims2NamaBulan(kp)} → ${_ims2NamaBulan(k)}</small><h1>${escapeHtml(o.nama)}</h1></div>
    <div class="prs-orang-isi">
      <div class="prs-kolom">
        <div class="prs-kotak besar"><small>Total diterima</small><div class="prs-dari"><span>${_prsN(a?.total || 0)}</span><em>→</em><b>${_prsN(b?.total || 0)}</b></div>${_prsSelisih((b?.total || 0) - (a?.total || 0))}</div>
        <div class="prs-kotak"><small>Jabatan & nominal jabatan</small><div class="prs-kepala-jab"><span></span><span>${_ims2BlnPendek(kp)} → ${_ims2BlnPendek(k)}</span></div>${jabatan || "<small>Tidak ada jabatan</small>"}</div>
      </div>
      <div class="prs-kolom">
        <div class="prs-kotak"><small>Rincian komponen ${_ims2NamaBulan(k)}</small><div class="prs-legenda"><span class="lama">${_ims2BlnPendek(kp)}</span><span class="baru">${_ims2BlnPendek(k)}</span></div>${komp || "<small>–</small>"}</div>
        <div class="prs-kotak"><small>Total per bulan</small>${_prsMini(riwayat, ada.map(_ims2BlnPendek))}</div>
      </div>
    </div></div>`;
}
// satu guru per halaman: JP & honor sebelum vs sesudah
function _prsSlideGuru(T, g) {
  const { per, ada } = T, k = ada[ada.length - 1], kp = ada[ada.length - 2], a = per[kp].orang[g], b = per[k].orang[g], o = b || a;
  const z = { jpB: 0, jpC: 0, awas: 0, honor: 0, wali: 0, pot: 0, total: 0 }, A = a || z, B = b || z;
  const baris = [["JP Paket B", "jpB", "JP"], ["JP Paket C", "jpC", "JP"], ["JP Mengawas", "awas", "JP"], ["Honor JP", "honor"], ["Tunj. Wali Kelas", "wali"], ["Potongan", "pot"]]
    .filter(([, x]) => A[x] || B[x]).map(([l, x, s]) => {
      const mx = Math.max(A[x], B[x], 1);
      const f = s ? "jp" : "rp";
      return `<div class="prs-komp"><span>${l}<small class="prs-lalu">${_ims2BlnPendek(kp)}: ${_prsN(A[x], f)}</small></span><div class="prs-bar"><i style="--w:${(A[x] / mx) * 100}%"></i><i class="baru" style="--w:${(B[x] / mx) * 100}%"></i></div><b>${_prsN(B[x], f)}</b>${_prsSelisih(B[x] - A[x], s)}</div>`;
    }).join("");
  const riwayat = ada.map((m) => per[m].orang[g]?.total ?? null);
  return `<div class="prs-orang">
    <div class="prs-kepala"><small>${T._bagian ? T._bagian(g) + " · " : ""}${_ims2NamaBulan(kp)} → ${_ims2NamaBulan(k)}</small><h1>${escapeHtml(o.nama)}</h1></div>
    <div class="prs-orang-isi">
      <div class="prs-kolom"><div class="prs-kotak besar"><small>Total insentif</small><div class="prs-dari"><span>${_prsN(A.total)}</span><em>→</em><b>${_prsN(B.total)}</b></div>${_prsSelisih(B.total - A.total)}</div>
        <div class="prs-kotak"><small>Total per bulan</small>${_prsMini(riwayat, ada.map(_ims2BlnPendek))}</div></div>
      <div class="prs-kolom"><div class="prs-kotak"><small>Rincian ${_ims2NamaBulan(k)}</small><div class="prs-legenda"><span class="lama">${_ims2BlnPendek(kp)}</span><span class="baru">${_ims2BlnPendek(k)}</span></div>${baris || "<small>–</small>"}</div></div>
    </div></div>`;
}

// satu halaman berisi semua yang jumlahnya tetap (tidak perlu satu halaman per orang)
function _prsSlideTetap(T, daftar) {
  const k = T.ada[T.ada.length - 1], kp = T.ada[T.ada.length - 2];
  return `<div class="prs-orang">
    <div class="prs-kepala"><small>${_ims2NamaBulan(kp)} → ${_ims2NamaBulan(k)}</small><h1>Tidak Berubah</h1></div>
    <div class="prs-tetap">${daftar.map((o) => `<div class="prs-kotak"><small>${escapeHtml(o.n)}</small><b>${_prsN(T.per[k].orang[o.g]?.total || 0)}</b><span class="prs-pil">● tetap</span></div>`).join("")}</div></div>`;
}
function ims2Presentasi(jenis) {
  if (!isAdmin()) { toast("Khusus admin", "err"); return; }
  const T = jenis === "guru" ? IMS2._trenGuru : IMS2._tren;
  if (!T || T.ada.length < 2) { toast("Butuh data minimal 2 bulan", "err"); return; }
  const k = T.ada[T.ada.length - 1], kp = T.ada[T.ada.length - 2], A = T.per[kp].orang, B = T.per[k].orang;
  // Ketua Yayasan (Mudir 'Amm) & yang tanpa insentif di kedua bulan tidak ditampilkan
  const abaikan = (g) => { const o = B[g] || A[g]; return (o.baris || []).some((x) => /mudir\s*'?\s*amm/i.test(x.nama)) || (!(B[g]?.total) && !(A[g]?.total)); };
  const semua = [...new Set([...Object.keys(A), ...Object.keys(B)])].filter((g) => !abaikan(g))
    .map((g) => ({ g, d: (B[g]?.total || 0) - (A[g]?.total || 0), n: (B[g] || A[g]).nama }));
  // urutan: yang NAIK (terbesar dulu) → yang TURUN (terbesar dulu) → satu halaman "Tidak Berubah"
  const naik = semua.filter((o) => o.d > 0).sort((p, q) => q.d - p.d), turun = semua.filter((o) => o.d < 0).sort((p, q) => p.d - q.d);
  const tetap = semua.filter((o) => !o.d).sort((p, q) => p.n.localeCompare(q.n, "id"));
  const bagian = new Map([...naik.map((o, i) => [o.g, `Naik ${i + 1} dari ${naik.length}`]), ...turun.map((o, i) => [o.g, `Turun ${i + 1} dari ${turun.length}`])]);
  const T2 = { ...T, _bagian: (g) => bagian.get(g) || "", _abaikan: abaikan };
  const judul = jenis === "guru" ? "Insentif Guru (JP Mengajar)" : "Insentif Musyrif";
  const slideOrang = (o) => ({ nama: o.n, html: () => (jenis === "guru" ? _prsSlideGuru(T2, o.g) : _prsSlideMusyrif(T2, o.g)) });
  PRS.slide = [{ nama: "Ringkasan", html: () => _prsSlideRingkas(T2, judul) }, ...naik.map(slideOrang), ...turun.map(slideOrang),
    ...(tetap.length ? [{ nama: "Tidak Berubah", html: () => _prsSlideTetap(T2, tetap) }] : [])];
  prsBuka(judul, PRS.slide);
}
// buka layar presentasi dengan daftar slide {nama, html()} — dipakai juga oleh Beban Yayasan Paket A
function prsBuka(judul, slide) {
  PRS.slide = slide; PRS.i = 0; PRS.judul = judul;
  closeModal();
  let el = document.getElementById("prs-layar"); if (el) el.remove();
  el = document.createElement("div"); el.id = "prs-layar";
  el.innerHTML = `<div class="prs-latar"></div><div class="prs-progres"><i></i></div>
    <div class="prs-atas"><b>🕌 ${judul}</b><span id="prs-hit"></span><button onclick="prsLayarPenuh()" title="Layar penuh">⛶</button><button onclick="prsTutup()" title="Keluar (Esc)">✕</button></div>
    <div class="prs-panggung" id="prs-panggung"></div>
    <div class="prs-bawah"><button onclick="prsGeser(-1)" aria-label="Sebelumnya">‹</button><div class="prs-titik" id="prs-titik"></div><button onclick="prsGeser(1)" aria-label="Berikutnya">›</button></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden";
  let x0 = null, y0 = null;
  el.addEventListener("pointerdown", (e) => { if (e.target.closest("input,select,textarea")) { x0 = null; return; } x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) prsGeser(dx < 0 ? 1 : -1); });
  document.addEventListener("keydown", prsTombol);
  prsLayarPenuh(true);
  prsTampil(0);
}
function prsTampil(arah) {
  const p = document.getElementById("prs-panggung"); if (!p) return;
  const s = PRS.slide[PRS.i];
  p.innerHTML = `<div class="prs-slide ${arah > 0 ? "dari-kanan" : arah < 0 ? "dari-kiri" : "muncul"}">${s.html()}</div>`;
  document.getElementById("prs-hit").textContent = `${PRS.i + 1} / ${PRS.slide.length} · ${s.nama}`;
  document.querySelector("#prs-layar .prs-progres i").style.width = `${((PRS.i + 1) / PRS.slide.length) * 100}%`;
  const n = PRS.slide.length, awal = Math.max(0, Math.min(PRS.i - 6, n - 13));
  document.getElementById("prs-titik").innerHTML = PRS.slide.slice(awal, awal + 13).map((_, j) => `<i class="${awal + j === PRS.i ? "aktif" : ""}" onclick="prsKe(${awal + j})"></i>`).join("");
  if (p.querySelector("#ims2-kurva")) ims2KurvaHidup();
  _prsHitung(p);
  requestAnimationFrame(() => p.querySelector(".prs-slide")?.classList.add("jalan"));
}
function prsGeser(d) { const i = PRS.i + d; if (i < 0 || i >= PRS.slide.length) return; PRS.i = i; prsTampil(d); }
function prsKe(i) { const d = i - PRS.i; if (!d) return; PRS.i = i; prsTampil(d); }
function prsTombol(e) {
  if (!document.getElementById("prs-layar")) return;
  if (e.target && e.target.closest && e.target.closest("input,select,textarea")) return; // sedang mengetik di uji coba
  if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); prsGeser(1); }
  else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); prsGeser(-1); }
  else if (e.key === "Home") prsKe(0);
  else if (e.key === "End") prsKe(PRS.slide.length - 1);
  else if (e.key === "Escape" && !document.fullscreenElement) prsTutup();
}
function prsLayarPenuh(diam) {
  const el = document.getElementById("prs-layar"); if (!el) return;
  try { if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {}); else if (!diam) document.exitFullscreen?.(); } catch (e) {}
}
function prsTutup() {
  document.removeEventListener("keydown", prsTombol);
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  document.getElementById("prs-layar")?.remove(); document.body.style.overflow = "";
}

(function () {
  const s = document.createElement("style");
  s.textContent = `
  .ims2-tbl-pres{float:right;margin:-34px 40px 0 0}
  @media (max-width:640px){.ims2-tbl-pres{float:none;margin:0 0 8px;width:100%}}
  #prs-layar{position:fixed;inset:0;z-index:99999;color:#e0f2fe;font-family:inherit;display:flex;flex-direction:column;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:pan-y}
  #prs-layar .prs-latar{position:absolute;inset:0;z-index:-1;background:
    radial-gradient(60% 60% at 85% 10%,rgba(14,116,244,.35),transparent 60%),radial-gradient(50% 60% at 5% 95%,rgba(6,182,212,.22),transparent 60%),
    linear-gradient(160deg,#020617,#061a45 55%,#01040f)}
  #prs-layar .prs-latar::after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(125,211,252,.22) 1px,transparent 1.2px);background-size:22px 22px;mask-image:linear-gradient(180deg,#000,transparent 85%)}
  .prs-progres{height:3px;background:rgba(125,211,252,.12)}.prs-progres i{display:block;height:100%;width:0;background:linear-gradient(90deg,#38bdf8,#a5f3ff);box-shadow:0 0 12px #38bdf8;transition:width .4s}
  .prs-atas{display:flex;align-items:center;gap:12px;padding:10px 18px;font-size:14px}
  .prs-atas b{color:#bae6fd;letter-spacing:.02em}.prs-atas span{margin-left:auto;color:#7dd3fc;font-variant-numeric:tabular-nums;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .prs-atas button,.prs-bawah button{background:rgba(125,211,252,.1);border:1px solid rgba(125,211,252,.35);color:#e0f2fe;border-radius:12px;cursor:pointer;font-size:16px;padding:6px 12px}
  .prs-atas button:hover,.prs-bawah button:hover{background:rgba(125,211,252,.22);box-shadow:0 0 14px rgba(56,189,248,.45)}
  .prs-panggung{flex:1;min-height:0;position:relative;overflow:auto;padding:4px clamp(14px,3vw,48px) 8px}
  .prs-bawah{display:flex;align-items:center;justify-content:center;gap:14px;padding:10px 0 16px}
  .prs-bawah button{font-size:26px;line-height:1;padding:6px 18px}
  .prs-titik{display:flex;gap:7px}.prs-titik i{width:9px;height:9px;border-radius:99px;background:rgba(125,211,252,.25);cursor:pointer;transition:all .3s}
  .prs-titik i.aktif{width:26px;background:#7df9ff;box-shadow:0 0 10px #38bdf8}
  .prs-slide{max-width:1280px;margin:0 auto}
  .prs-slide.dari-kanan{animation:prsMasukKanan .5s cubic-bezier(.22,1,.36,1)}.prs-slide.dari-kiri{animation:prsMasukKiri .5s cubic-bezier(.22,1,.36,1)}.prs-slide.muncul{animation:prsMuncul .6s ease}
  @keyframes prsMasukKanan{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:none}}
  @keyframes prsMasukKiri{from{opacity:0;transform:translateX(-60px)}to{opacity:1;transform:none}}
  @keyframes prsMuncul{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
  .prs-kepala small{display:block;color:#7dd3fc;font-size:clamp(12px,1.5vw,16px);letter-spacing:.12em;text-transform:uppercase}
  .prs-kepala h1{overflow-wrap:anywhere;margin:2px 0 14px;font-size:clamp(26px,4.4vw,52px);line-height:1.1;color:#f8fdff;text-shadow:0 0 24px rgba(56,189,248,.55);font-family:inherit}
  .prs-ringkas-isi,.prs-orang-isi{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:18px}
  .prs-orang-isi{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .prs-kolom{display:flex;flex-direction:column;gap:14px;min-width:0}
  .prs-kurva .ims2-kurva{margin:0}
  .prs-angka{display:flex;flex-direction:column;gap:14px}
  .prs-kotak{background:rgba(8,25,60,.6);border:1px solid rgba(125,211,252,.22);border-radius:18px;padding:14px 18px;backdrop-filter:blur(6px);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
  .prs-kotak>small{display:block;color:#7dd3fc;font-size:clamp(11px,1.2vw,13px);letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
  .prs-kotak b{font-size:clamp(20px,2.6vw,30px);font-variant-numeric:tabular-nums;color:#fff}
  .prs-kotak.besar b{font-size:clamp(28px,4vw,48px);text-shadow:0 0 18px rgba(56,189,248,.6)}
  .prs-kotak b.naik{color:#86efac}.prs-kotak b.turun{color:#fca5a5}
  .prs-tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.prs-tiga .prs-kotak{text-align:center;padding:10px}
  .prs-pil{display:inline-block;margin:6px 8px 0 0;padding:3px 12px;border-radius:99px;font-weight:800;font-size:clamp(12px,1.4vw,15px);background:rgba(125,211,252,.14);color:#bae6fd;border:1px solid rgba(125,211,252,.35);white-space:nowrap}
  .prs-pil.naik{background:rgba(34,197,94,.16);color:#86efac;border-color:rgba(134,239,172,.5)}.prs-pil.turun{background:rgba(248,113,113,.16);color:#fca5a5;border-color:rgba(252,165,165,.5)}
  .prs-baris{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px dashed rgba(125,211,252,.18);font-size:clamp(13px,1.4vw,16px)}
  .prs-tjr{grid-column:1/-1;margin:6px 0 2px;padding:6px 10px;border-radius:12px;background:rgba(2,10,30,.45);border:1px solid rgba(125,211,252,.15)}
  .prs-tjr-b{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;font-size:clamp(12px,1.25vw,14px)}
  .prs-tjr-b+.prs-tjr-b{border-top:1px dashed rgba(125,211,252,.14)}
  .prs-tjr-b>div:first-child{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
  .prs-tjr-b small{color:#fcd34d;font-size:11px}.prs-tjr-b .ims2-chip{font-size:clamp(10.5px,1.1vw,12.5px);white-space:normal}
  .prs-lama{color:#cbd5e1;font-style:italic}.prs-jab-nm small.prs-dulu{color:#fcd34d}
  .prs-tjr-v{display:flex;align-items:center;gap:6px;white-space:nowrap;font-variant-numeric:tabular-nums}
  .prs-tjr-v span{color:#93c5fd}.prs-tjr-v em{font-style:normal;color:#38bdf8}.prs-tjr-v b{font-size:inherit!important;color:#fff}
  .prs-tjr-v i{font-style:normal;font-size:10px;font-weight:800;padding:1px 7px;border-radius:99px;background:rgba(125,211,252,.14);color:#bae6fd}
  .prs-tjr-b.baru i,.prs-tjr-b.naik i{background:rgba(34,197,94,.2);color:#86efac}.prs-tjr-b.lepas i,.prs-tjr-b.turun i{background:rgba(248,113,113,.2);color:#fca5a5}
  .prs-tjr-b.lepas>div:first-child>*:first-child{opacity:.6;text-decoration:line-through}
  .prs-dari{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.prs-dari>span{font-size:clamp(16px,2vw,22px);color:#93c5fd;text-decoration:line-through;text-decoration-color:rgba(147,197,253,.5)}
  .prs-dari em,.prs-jab-v em{font-style:normal;color:#38bdf8}
  .prs-kepala-jab{display:flex;justify-content:space-between;font-size:11px;color:#7dd3fc;opacity:.8;margin-bottom:2px}
  .prs-jab{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-top:1px dashed rgba(125,211,252,.18);font-size:clamp(13px,1.5vw,17px)}
  .prs-jab-nm b{font-size:clamp(14px,1.6vw,18px)!important;text-shadow:none!important}
  .prs-kurva .ims2-kurva text{font-size:13px}.prs-kurva .ims2-kurva-atas b{font-size:28px}.prs-kurva .ims2-kurva-atas small{font-size:11px}
  .prs-lalu{display:block;margin-top:2px;color:#93c5fd;font-size:clamp(11px,1.15vw,13px);font-variant-numeric:tabular-nums;opacity:.9}
  .prs-tetap{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .prs-tetap .prs-kotak small{font-size:clamp(12px,1.3vw,14px);text-transform:none;letter-spacing:0;color:#e0f2fe}
  .prs-hit{font-variant-numeric:tabular-nums}
  .prs-jab-nm{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}.prs-jab-nm small{color:#7dd3fc;font-size:11px}
  .prs-jab-nm .ims2-chip{font-size:clamp(11px,1.3vw,14px);padding:2px 10px;white-space:normal}
  .prs-jab-nm i{font-style:normal;font-size:11px;font-weight:800;padding:1px 8px;border-radius:99px}
  .prs-jab.baru .prs-jab-nm i{background:rgba(34,197,94,.2);color:#86efac}.prs-jab.lepas .prs-jab-nm i{background:rgba(248,113,113,.2);color:#fca5a5}.prs-jab.ubah .prs-jab-nm i{background:rgba(251,191,36,.2);color:#fcd34d}
  .prs-jab.lepas .prs-jab-nm>*:first-child{opacity:.6;text-decoration:line-through}
  .prs-jab-v{display:flex;gap:8px;align-items:center;white-space:nowrap;font-variant-numeric:tabular-nums}.prs-jab-v span:first-child{color:#93c5fd}.prs-jab-v span:last-child{color:#fff;font-weight:800}
  .prs-legenda{display:flex;gap:14px;font-size:11px;margin-bottom:4px}.prs-legenda span::before{content:"";display:inline-block;width:12px;height:6px;border-radius:3px;margin-right:5px;vertical-align:middle}
  .prs-legenda .lama::before{background:rgba(147,197,253,.45)}.prs-legenda .baru::before{background:#38bdf8;box-shadow:0 0 6px #38bdf8}
  .prs-komp{display:grid;grid-template-columns:minmax(90px,1fr) minmax(80px,1.3fr) auto;gap:4px 12px;align-items:center;padding:8px 0;border-top:1px dashed rgba(125,211,252,.18);font-size:clamp(13px,1.4vw,16px)}
  .prs-komp b{font-size:clamp(14px,1.6vw,18px);text-align:right}.prs-komp .prs-pil{grid-column:3;justify-self:end;margin:0}
  .prs-bar{display:flex;flex-direction:column;gap:3px}.prs-bar i{display:block;height:7px;border-radius:4px;width:0;background:rgba(147,197,253,.45);transition:width 1s cubic-bezier(.22,1,.36,1)}
  .prs-bar i.baru{background:linear-gradient(90deg,#0ea5e9,#7df9ff);box-shadow:0 0 8px rgba(56,189,248,.7)}
  .prs-slide.jalan .prs-bar i{width:var(--w)}
  .prs-mini{width:100%;height:auto;overflow:visible}.prs-mini path{fill:none;stroke:#7df9ff;stroke-width:2.5;filter:drop-shadow(0 0 5px #38bdf8);stroke-dasharray:1;stroke-dashoffset:1}
  .prs-slide.jalan .prs-mini path{animation:ims2Gambar 1.1s ease .2s forwards}.prs-mini circle{fill:#e0f7ff}.prs-mini text{fill:#7dd3fc;font-size:10px;text-anchor:middle}
  @media (max-width:900px){.prs-ringkas-isi,.prs-orang-isi{grid-template-columns:1fr}.prs-atas b{display:none}.prs-bawah{padding-bottom:max(14px,env(safe-area-inset-bottom))}}
  @media (prefers-reduced-motion:reduce){.prs-slide{animation:none!important}.prs-bar i{transition:none}}`;
  document.head.appendChild(s);
})();
