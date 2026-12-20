// ============================================================
//  PORTAL SANTRI — Avatar 3D unik (tanpa berkas gambar)
//  Ciri terpisah: jenis hewan 16 · warna 16 · mata 8 · mulut 6 · motif 5 · aksesori 13 · latar 12 (± 4 juta kombinasi).
//  Bawaan dipilih dari hash id santri dengan campuran berbeda per ciri, jadi tetangga di daftar pun tampak jelas beda.
//  Disimpan di portal:akun.av = { v:2, j, w, e, m, p, k, b }.
// ============================================================
const AVJ = ["Kucing", "Kelinci", "Beruang", "Panda", "Rubah", "Burung Hantu", "Penguin", "Katak", "Anak Ayam", "Singa", "Koala", "Rusa", "Domba", "Rakun", "Monyet", "Harimau"];
const AVW = [["#ffd6b5", "#f08a4b"], ["#c4a3ff", "#7c3aed"], ["#ffb0d8", "#e5338f"], ["#6fdcff", "#0b7cc2"], ["#7beaa4", "#15a046"], ["#ffe585", "#d99a06"], ["#b3c4ff", "#5b6cf0"], ["#fda4af", "#e11d48"], ["#99f6e4", "#0d9488"], ["#d9f99d", "#65a30d"], ["#fdba74", "#c2410c"], ["#e9d5ff", "#9333ea"], ["#e7d3b8", "#8b5e34"], ["#e2e8f0", "#64748b"], ["#a5f3fc", "#0891b2"], ["#fecaca", "#b91c1c"]];
const AVB = [["#1e3a8a", "#3b82f6"], ["#831843", "#ec4899"], ["#14532d", "#22c55e"], ["#7c2d12", "#fb923c"], ["#312e81", "#a78bfa"], ["#134e4a", "#2dd4bf"], ["#713f12", "#facc15"], ["#0f172a", "#475569"], ["#4c0519", "#f43f5e"], ["#164e63", "#22d3ee"], ["#3f6212", "#a3e635"], ["#581c87", "#e879f9"]];
const AVE = ["Bulat", "Berbinar", "Senang", "Kedip", "Lonjong", "Sayu", "Lentik", "Bintang"];
const AVM = ["Senyum", "Tertawa", "Kagum", "Lidah", "Gigi", "Tersipu"];
const AVP = ["Polos", "Pipi Merah", "Bintik", "Hati", "Hilal"];
const AVK = ["Tanpa", "Peci Hitam", "Kopiah Putih", "Kacamata Bulat", "Kacamata Kotak", "Mahkota", "Syal", "Bintang", "Bunga", "Headphone", "Toga", "Pita", "Sorban"];
const AVL = ["Titik", "Garis", "Sinar", "Ombak", "Bintang Islami", "Polos", "Titik", "Garis", "Sinar", "Ombak", "Bintang Islami", "Polos"];
const _avN = { j: 16, w: 16, e: 8, m: 6, p: 5, k: 13, b: 12 };
function avatarBawaan(id) {
  // pengaduk murmur3 (fmix32) supaya tiap ciri benar-benar acak terpisah, bukan berkorelasi
  const aduk = (x) => { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return x >>> 0; };
  const dasar = hashP(id), h = (s) => aduk(dasar ^ aduk(hashP(s) + 0x9e3779b9)), r = typeof P !== "undefined" ? P.r : "";
  const kPola = r === "Pi" ? [0, 3, 4, 5, 6, 7, 8, 9, 11] : r === "Pa" ? [0, 1, 2, 3, 4, 6, 9, 10, 12] : [0, 3, 4, 5, 6, 7, 9, 10];
  return { v: 2, j: h("j") % 16, w: h("w") % 16, e: h("e") % 8, m: h("m") % 6, p: h("p") % 5, k: kPola[h("k") % kPola.length], b: h("b") % 12 };
}
function avNormal(av, id) {
  const d = avatarBawaan(id); if (!av || typeof av !== "object") return d;
  if (av.v !== 2) return { ...d, j: (+av.h || 0) % 16, w: (+av.w || 0) % 16, k: [0, 1, 3, 5, 6, 7, 8, 9][(+av.k || 0) % 8] }; // avatar lama tetap dikenali
  const o = { v: 2 }; Object.keys(_avN).forEach((k) => (o[k] = Math.abs(Math.round(+av[k] || 0)) % _avN[k])); return o;
}
function avatarSVG(av, id, n = 64) {
  const a = avNormal(av, id), [w1, w2] = AVW[a.w], [b1, b2] = AVB[a.b], g = "a" + hashP(id + JSON.stringify(a)).toString(36), j = a.j;
  const F = `url(#${g})`, gelap = "#2a2140";
  // latar + motif latar
  const pl = a.b % 6, motif = [
    [...Array(12)].map((_, i) => `<circle cx="${(i % 4) * 18 + 5}" cy="${Math.floor(i / 4) * 22 + 6}" r="2.2" fill="#fff" opacity=".18"/>`).join(""),
    [...Array(6)].map((_, i) => `<path d="M${i * 14 - 20} 64 L${i * 14 + 20} 0" stroke="#fff" stroke-width="4" opacity=".1"/>`).join(""),
    [...Array(8)].map((_, i) => `<path d="M32 36 L${32 + 60 * Math.cos(i * 0.785)} ${36 + 60 * Math.sin(i * 0.785)} L${32 + 60 * Math.cos(i * 0.785 + 0.3)} ${36 + 60 * Math.sin(i * 0.785 + 0.3)}z" fill="#fff" opacity=".09"/>`).join(""),
    `<path d="M0 50 q8-6 16 0 t16 0 t16 0 t16 0 V64 H0z" fill="#fff" opacity=".14"/><path d="M0 58 q8-6 16 0 t16 0 t16 0 t16 0 V64 H0z" fill="#fff" opacity=".12"/>`,
    `<g opacity=".16" fill="none" stroke="#fff" stroke-width="1.6"><rect x="4" y="4" width="12" height="12"/><rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)"/><rect x="48" y="44" width="12" height="12"/><rect x="48" y="44" width="12" height="12" transform="rotate(45 54 50)"/></g>`, ""][pl];
  // bagian belakang kepala (telinga, surai, tanduk, wol)
  const bel = [
    `<path d="M13 26 9 5l15 11M51 26l4-21-15 11" fill="${F}"/><path d="M14 20 12 10l7 5M50 20l2-10-7 5" fill="#ff9fc0" opacity=".8"/>`,
    `<ellipse cx="22" cy="11" rx="6" ry="16" fill="${F}"/><ellipse cx="42" cy="11" rx="6" ry="16" fill="${F}"/><ellipse cx="22" cy="12" rx="3" ry="11" fill="#ffc2d6"/><ellipse cx="42" cy="12" rx="3" ry="11" fill="#ffc2d6"/>`,
    `<circle cx="15" cy="19" r="8" fill="${F}"/><circle cx="49" cy="19" r="8" fill="${F}"/><circle cx="15" cy="19" r="4" fill="${w2}" opacity=".6"/><circle cx="49" cy="19" r="4" fill="${w2}" opacity=".6"/>`,
    `<circle cx="15" cy="19" r="8" fill="${w2}"/><circle cx="49" cy="19" r="8" fill="${w2}"/>`,
    `<path d="M10 30 6 3l19 14M54 30l4-27-19 14" fill="${F}"/><path d="M12 22 10 10l8 6M52 22l2-12-8 6" fill="#fff" opacity=".7"/>`,
    `<path d="M15 22 11 8l10 9M49 22l4-14-10 9" fill="${w2}"/>`,
    ``,
    `<circle cx="21" cy="22" r="9" fill="${F}"/><circle cx="43" cy="22" r="9" fill="${F}"/>`,
    `<path d="M28 18q2-9 4-1q2-8 4 1q3-6 3 2" fill="${w2}"/>`,
    `<circle cx="32" cy="36" r="27" fill="${w2}"/>${[...Array(12)].map((_, i) => `<circle cx="${32 + 26 * Math.cos(i * 0.5236)}" cy="${36 + 26 * Math.sin(i * 0.5236)}" r="5" fill="${w2}"/>`).join("")}<circle cx="15" cy="20" r="6" fill="${F}"/><circle cx="49" cy="20" r="6" fill="${F}"/>`,
    `<circle cx="12" cy="24" r="11" fill="${F}"/><circle cx="52" cy="24" r="11" fill="${F}"/><circle cx="12" cy="24" r="6" fill="#fff" opacity=".6"/><circle cx="52" cy="24" r="6" fill="#fff" opacity=".6"/>`,
    `<path d="M20 20 14 4M14 10 8 8M16 14 10 15M44 20l6-16M50 10l6-2M48 14l6 1" stroke="#8b5e34" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="15" cy="25" rx="7" ry="4" fill="${F}" transform="rotate(-30 15 25)"/><ellipse cx="49" cy="25" rx="7" ry="4" fill="${F}" transform="rotate(30 49 25)"/>`,
    `${[[18, 22], [26, 17], [34, 15], [42, 17], [48, 23], [14, 32], [50, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fdf6e3"/>`).join("")}<ellipse cx="11" cy="38" rx="8" ry="4" fill="${F}"/><ellipse cx="53" cy="38" rx="8" ry="4" fill="${F}"/>`,
    `<circle cx="15" cy="19" r="8" fill="${F}"/><circle cx="49" cy="19" r="8" fill="${F}"/><circle cx="15" cy="17" r="4" fill="${gelap}"/><circle cx="49" cy="17" r="4" fill="${gelap}"/>`,
    `<circle cx="12" cy="36" r="8" fill="${F}"/><circle cx="52" cy="36" r="8" fill="${F}"/><circle cx="12" cy="36" r="4" fill="#ffd9c0"/><circle cx="52" cy="36" r="4" fill="#ffd9c0"/>`,
    `<circle cx="15" cy="19" r="7" fill="${F}"/><circle cx="49" cy="19" r="7" fill="${F}"/><circle cx="15" cy="19" r="3.5" fill="#fff" opacity=".7"/><circle cx="49" cy="19" r="3.5" fill="#fff" opacity=".7"/>`][j];
  const kepala = j === 3 ? "#f8fafc" : j === 6 ? w2 : F;
  // muka khusus jenis
  const muka = [
    `<path d="M10 40h9M10 44l9-2M54 40h-9M54 44l-9-2" stroke="${gelap}" stroke-width="1.2" opacity=".6"/>`, ``,
    `<ellipse cx="32" cy="43" rx="9" ry="7" fill="#fff" opacity=".55"/>`,
    `<ellipse cx="23" cy="34" rx="7" ry="8" fill="${w2}" transform="rotate(-15 23 34)"/><ellipse cx="41" cy="34" rx="7" ry="8" fill="${w2}" transform="rotate(15 41 34)"/>`,
    `<path d="M13 38q19 22 38 0q-6 14-19 14t-19-14z" fill="#fff" opacity=".9"/>`,
    `<circle cx="23" cy="33" r="9" fill="#fff"/><circle cx="41" cy="33" r="9" fill="#fff"/>`,
    `<path d="M32 26c-12-6-20 6-14 18q6 10 14 10t14-10c6-12-2-24-14-18z" fill="#fff"/>`,
    `<circle cx="21" cy="22" r="6" fill="#fff"/><circle cx="43" cy="22" r="6" fill="#fff"/>`, ``,
    `<ellipse cx="32" cy="43" rx="9" ry="7" fill="#fff" opacity=".5"/>`,
    `<ellipse cx="32" cy="40" rx="5" ry="6.5" fill="${gelap}"/>`,
    `<circle cx="26" cy="22" r="1.6" fill="#fff"/><circle cx="32" cy="20" r="1.6" fill="#fff"/><circle cx="38" cy="22" r="1.6" fill="#fff"/>`,
    `<path d="M20 22q12-8 24 0" stroke="#fdf6e3" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    `<path d="M13 32q19-8 38 0v6q-19-8-38 0z" fill="${gelap}" opacity=".85"/><ellipse cx="32" cy="45" rx="8" ry="5.5" fill="#fff" opacity=".7"/>`,
    `<path d="M32 26c-10-4-17 4-13 14q4 12 13 12t13-12c4-10-3-18-13-14z" fill="#ffd9c0"/>`,
    `<path d="M26 19l2 7M32 18v7M38 19l-2 7M14 32l6 2M50 32l-6 2" stroke="${gelap}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="32" cy="44" rx="8" ry="6" fill="#fff" opacity=".7"/>`][j];
  // mata
  const ey = j === 7 ? 22 : 34, ex = j === 7 ? [21, 43] : [23, 41], wm = j === 3 || j === 13 ? "#fff" : gelap;
  const satuMata = (x, jenis) => [
    `<circle cx="${x}" cy="${ey}" r="3.2" fill="${wm}"/><circle cx="${x + 1.2}" cy="${ey - 1.2}" r="1.1" fill="#fff"/>`,
    `<circle cx="${x}" cy="${ey}" r="4.6" fill="${wm}"/><circle cx="${x + 1.6}" cy="${ey - 1.6}" r="1.7" fill="#fff"/><circle cx="${x - 1.4}" cy="${ey + 1.4}" r=".8" fill="#fff"/>`,
    `<path d="M${x - 4} ${ey + 1}q4-5 8 0" stroke="${wm}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    x === ex[0] ? `<circle cx="${x}" cy="${ey}" r="3.4" fill="${wm}"/><circle cx="${x + 1.2}" cy="${ey - 1.2}" r="1.1" fill="#fff"/>` : `<path d="M${x - 4} ${ey}h8" stroke="${wm}" stroke-width="2.4" stroke-linecap="round"/>`,
    `<ellipse cx="${x}" cy="${ey}" rx="2.6" ry="4.2" fill="${wm}"/><circle cx="${x + .8}" cy="${ey - 1.8}" r="1" fill="#fff"/>`,
    `<path d="M${x - 4} ${ey}q4 3 8 0" stroke="${wm}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    `<circle cx="${x}" cy="${ey}" r="3.4" fill="${wm}"/><circle cx="${x + 1.2}" cy="${ey - 1.2}" r="1.1" fill="#fff"/><path d="M${x - 4} ${ey - 3}l-2-2M${x} ${ey - 4}v-2.5M${x + 4} ${ey - 3}l2-2" stroke="${wm}" stroke-width="1.3" stroke-linecap="round"/>`,
    `<path d="M${x} ${ey - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="${wm}"/>`][jenis];
  const mata = satuMata(ex[0], a.e) + satuMata(ex[1], a.e);
  // mulut (paruh untuk burung hantu, penguin, anak ayam)
  const paruh = j === 5 || j === 6 || j === 8;
  const my = j === 7 ? 40 : 42;
  const mulut = paruh ? `<path d="M28 ${my - 2}l4 6 4-6z" fill="#f59e0b" stroke="#d97706" stroke-width=".8"/>` : (j === 10 ? "" : `<ellipse cx="32" cy="${my - 1}" rx="2.4" ry="1.7" fill="${gelap}"/>`) + [
    `<path d="M28 ${my + 2}q4 3 8 0" stroke="${gelap}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    `<path d="M27 ${my + 1}h10q-1 7-5 7t-5-7z" fill="${gelap}"/><path d="M29 ${my + 5}q3-2 6 0q-1 3-3 3t-3-3z" fill="#fb7185"/>`,
    `<circle cx="32" cy="${my + 4}" r="2.4" fill="${gelap}"/>`,
    `<path d="M28 ${my + 2}q4 3 8 0" stroke="${gelap}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M30 ${my + 3}h4v3a2 2 0 0 1-4 0z" fill="#fb7185"/>`,
    `<path d="M27 ${my + 1}h10q-1 6-5 6t-5-6z" fill="#fff" stroke="${gelap}" stroke-width="1.4"/><path d="M32 ${my + 1}v5" stroke="${gelap}" stroke-width="1"/>`,
    `<path d="M29 ${my + 3}q4 2 7-2" stroke="${gelap}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`][a.m];
  // motif muka
  const pola = ["", `<circle cx="16" cy="43" r="3.4" fill="#ff8fb1" opacity=".75"/><circle cx="48" cy="43" r="3.4" fill="#ff8fb1" opacity=".75"/>`,
    `${[[15, 42], [18, 45], [13, 45], [49, 42], [46, 45], [51, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${gelap}" opacity=".45"/>`).join("")}`,
    `<path d="M32 27c-2-3-6-1-4 2l4 3 4-3c2-3-2-5-4-2z" fill="#f43f5e" opacity=".85"/>`,
    `<path d="M33 22a5 5 0 1 0 0 8a4 4 0 1 1 0-8z" fill="#fde047"/>`][a.p];
  // aksesori
  const aks = ["",
    `<path d="M17 21q15-10 30 0v-7q-15-7-30 0z" fill="#111827"/><path d="M19 16q13-5 26 0" stroke="#fbbf24" stroke-width="1.4" fill="none"/>`,
    `<path d="M17 21q15-10 30 0v-7q-15-7-30 0z" fill="#f8fafc" stroke="#cbd5e1"/><path d="M20 16q12-4 24 0M20 19q12-4 24 0" stroke="#cbd5e1" stroke-width=".8" fill="none"/>`,
    `<circle cx="${ex[0]}" cy="${ey}" r="7" fill="#fff" fill-opacity=".15" stroke="#1f2937" stroke-width="2.2"/><circle cx="${ex[1]}" cy="${ey}" r="7" fill="#fff" fill-opacity=".15" stroke="#1f2937" stroke-width="2.2"/><path d="M${ex[0] + 7} ${ey}h${ex[1] - ex[0] - 14}" stroke="#1f2937" stroke-width="2.2"/>`,
    `<rect x="${ex[0] - 7}" y="${ey - 5}" width="14" height="10" rx="2" fill="#fff" fill-opacity=".15" stroke="#1f2937" stroke-width="2.2"/><rect x="${ex[1] - 7}" y="${ey - 5}" width="14" height="10" rx="2" fill="#fff" fill-opacity=".15" stroke="#1f2937" stroke-width="2.2"/><path d="M${ex[0] + 7} ${ey}h${ex[1] - ex[0] - 14}" stroke="#1f2937" stroke-width="2.2"/>`,
    `<path d="M20 17l4-10 4 7 4-9 4 9 4-7 4 10z" fill="#fbbf24" stroke="#d97706" stroke-width="1.2"/><circle cx="32" cy="12" r="1.6" fill="#ef4444"/>`,
    `<path d="M14 52q18 8 36 0l-2 8q-16 6-32 0z" fill="#ef4444"/><path d="M40 55l4 8 4-2-3-7" fill="#dc2626"/><path d="M16 55q16 6 32 0" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/>`,
    `<path d="M52 8l2 5 5 .5-4 3.5 1 5-4-2.5-4 2.5 1-5-4-3.5 5-.5z" fill="#fde047" stroke="#eab308"/>`,
    `<circle cx="47" cy="14" r="3" fill="#fde047"/>${[0, 72, 144, 216, 288].map((d) => `<circle cx="${47 + 5 * Math.cos((d * Math.PI) / 180)}" cy="${14 + 5 * Math.sin((d * Math.PI) / 180)}" r="3.3" fill="#f9a8d4"/>`).join("")}<circle cx="47" cy="14" r="2.6" fill="#fde047"/>`,
    `<path d="M11 34a21 21 0 0 1 42 0" stroke="#1f2937" stroke-width="3.5" fill="none"/><rect x="6" y="30" width="8" height="12" rx="4" fill="#3b82f6"/><rect x="50" y="30" width="8" height="12" rx="4" fill="#3b82f6"/>`,
    `<path d="M14 15l18-8 18 8-18 8z" fill="#111827"/><path d="M22 18v5q10 5 20 0v-5" fill="#1f2937"/><path d="M48 15v9" stroke="#fbbf24" stroke-width="1.5"/><circle cx="48" cy="25" r="1.8" fill="#fbbf24"/>`,
    `<path d="M32 16l-9-6v12zM32 16l9-6v12z" fill="#ec4899"/><circle cx="32" cy="16" r="2.6" fill="#be185d"/>`,
    `<path d="M14 24q18-16 36 0q-2-12-18-13t-18 13z" fill="#f8fafc" stroke="#cbd5e1"/><path d="M16 20q16-8 32 0M18 16q14-6 28 0" stroke="#cbd5e1" stroke-width="1" fill="none"/><path d="M49 22q5 6 2 14" stroke="#f8fafc" stroke-width="4" fill="none" stroke-linecap="round"/>`][a.k];
  return `<svg width="${n}" height="${n}" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></radialGradient><linearGradient id="${g}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b2}"/><stop offset="1" stop-color="${b1}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${g}b)"/>${motif}${bel}<circle cx="32" cy="36" r="19" fill="${kepala}"/><ellipse cx="25" cy="25" rx="7" ry="4" fill="#fff" opacity=".45"/>${muka}${pola}${mata}${mulut}${aks}</svg>`;
}
// ── penyunting avatar ──
const AV_BAG = [["j", "Hewan", AVJ], ["w", "Warna", AVW], ["e", "Mata", AVE], ["m", "Mulut", AVM], ["p", "Motif", AVP], ["k", "Aksesori", AVK], ["b", "Latar", AVL]];
function bukaAvatar() {
  P._av = avNormal(P.data.av, P.akun.id); P._avBag = P._avBag || "j";
  const gambar = () => {
    const a = P._av, [kunci, , daftar] = AV_BAG.find((x) => x[0] === P._avBag);
    $p("lembar").querySelector(".urut").innerHTML = `<div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:12px"><span class="letup" style="width:120px;height:120px;border-radius:38px;overflow:hidden;box-shadow:0 18px 30px -12px rgba(0,0,0,.4)">${avatarSVG(a, P.akun.id, 120)}</span>
      <button class="tombol garis" style="padding:10px 14px" onclick="acakAvatar()">${svgP(D.ulang, 16)} Acak</button></div>
      <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px">${AV_BAG.map(([k, n]) => `<button class="pegas" onclick="P._avBag='${k}';P._gAv()" style="flex:0 0 auto;border:0;border-radius:99px;padding:8px 13px;font-size:12px;font-weight:800;${P._avBag === k ? "color:#fff;background:linear-gradient(150deg,var(--c1a),var(--c1b))" : "background:#fff;color:var(--tx)"}">${n}</button>`).join("")}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 14px">${daftar.map((nm, i) => `<button class="pegas" aria-label="${Array.isArray(nm) ? "Warna " + (i + 1) : nm}" onclick="P._av.${kunci}=${i};P._gAv()" style="border:0;padding:0;background:none;display:flex;flex-direction:column;align-items:center;gap:3px"><span style="width:62px;height:62px;border-radius:18px;overflow:hidden;display:block;${i === a[kunci] ? "box-shadow:0 0 0 3px #fff,0 0 0 5px var(--c1b)" : ""}">${avatarSVG({ ...a, [kunci]: i }, P.akun.id, 62)}</span><small style="font-size:9.5px;font-weight:700;color:#5a5474">${Array.isArray(nm) ? "" : nm}</small></button>`).join("")}</div>
      <button class="tombol lebar" onclick="simpanAvatar()">Simpan Avatar</button>`;
  };
  P._gAv = gambar; lembar("Avatar Saya", ""); gambar();
}
function acakAvatar() { Object.keys(_avN).forEach((k) => (P._av[k] = Math.floor(Math.random() * _avN[k]))); getar(15); P._gAv(); }
