// ============================================================
//  NEGERI BILANGAN — dunia matematika Penjaga Lentera (contoh, dibuka lewat negeri-bilangan.html)
//  Bilangan = kristal bersisi sebanyak nilainya; palu = bilangan prima; tiap gerakan menulis satu baris bukti.
//  Enam ruang: pecah · fpb · kpk · kuadrat · faktor · nol. Tidak menyimpan apa pun, tidak memanggil server.
//  Tokoh tanpa wajah; santriwati berkhimar panjang dan bergamis. Dunia 3D-nya ada di src/negeri-mesin.js.
// ============================================================
{
const PRIMA = [2, 3, 5, 7, 11, 13];

/* ══════════ Matematika murni (diuji terpisah lewat window.__nb.M) ══════════ */
const M = {
  faktor(n) { const h = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { h.push(p); n /= p; } if (n > 1) h.push(n); return h; },
  prima(n) { return n > 1 && M.faktor(n).length === 1; },
  fpb(a, b) { return b ? M.fpb(b, a % b) : a; },
  kpk(a, b) { return a / M.fpb(a, b) * b; },
  kali(a) { return a.reduce((x, y) => x * y, 1); },
  hitung(a) { const h = {}; a.forEach((p) => { h[p] = (h[p] || 0) + 1; }); return h; },
  pangkat(a) { return Object.entries(M.hitung(a)).map(([p, k]) => (k > 1 ? `${p}^{${k}}` : p)).join(" \\times ") || "1"; },
  deret(a) { return [...a].sort((x, y) => x - y).join(" \\times ") || "1"; },
  pembagi(n) { const h = []; for (let i = 1; i <= n; i++) if (n % i === 0) h.push(i); return h; },
  ganjil(n) { return Object.entries(M.hitung(M.faktor(n))).filter(([, k]) => k % 2).map(([p]) => +p); },
  fakt(n) { let h = 1; for (let i = 2; i <= n; i++) h *= i; return h; },
  nol(n) { let h = 0; for (let p = 5; p <= n; p *= 5) h += Math.floor(n / p); return h; },
};
const acak = (a) => a[Math.floor(Math.random() * a.length)], ribu = (n) => n.toLocaleString("id-ID").replace(/\./g, "{.}");
const pilihan = (benar, calon) => { const s = [...new Set(calon.filter((x) => Number.isInteger(x) && x > 0 && x !== benar))].slice(0, 3); for (let k = 1; s.length < 3; k++) if (!s.includes(benar + k)) s.push(benar + k); return [benar, ...s].sort((a, b) => a - b); };

/* Isi tiap ruang. awal = angka pertama; lain = angka acak berikutnya; uji = soal penutup dengan angka baru */
const RUANG = [
  { id: "pecah", nama: "Kristal pertama", ket: "Faktorisasi prima", w: 2, awal: [60], lain: () => [acak([84, 90, 126, 140, 150, 168, 198, 210, 220, 234, 260, 330])],
    misi: (a) => `Pecahkan ${a[0]} sampai semua kepingnya tidak bisa dipecah lagi. Pilih palu, lalu ketuk kristalnya.`,
    judul: (a) => `${a[0]} hanya tersusun dari bilangan prima`, sebab: "Palu mana pun yang kamu pakai lebih dulu, kepingnya selalu sama. Itulah teorema dasar aritmetika.",
    uji: () => { const n = acak([72, 100, 108, 132, 180, 156]), f = M.faktor(n), b = Math.max(...f); return { t: `Berapa faktor prima terbesar dari ${n}?`, b, o: pilihan(b, [n / 2, n / 3, b * 2, 9]), p: `\\(${n} = ${M.pangkat(f)}\\)` }; } },
  { id: "fpb", nama: "Cahaya bersama", ket: "FPB", w: 5, awal: [24, 36], lain: () => acak([[30, 42], [60, 84], [45, 75], [54, 90], [70, 84], [66, 110], [40, 60], [78, 52]]),
    misi: (a) => `Cari kristal terbesar yang ada di dalam ${a[0]} dan juga di dalam ${a[1]}. Pecahkan keduanya dulu.`, misi2: "Ketuk keping yang punya kembaran di seberang. Mereka akan menyatu.",
    judul: (a) => `FPB dari ${a[0]} dan ${a[1]} adalah ${M.fpb(...a)}`, sebab: "Keping yang tersisa di kiri tidak punya kembaran di kanan, jadi tidak ada pembagi bersama yang lebih besar.",
    uji: () => { const [a, b] = acak([[48, 72], [42, 63], [50, 75], [56, 84], [36, 60], [90, 126]]), f = M.fpb(a, b); return { t: `Dua tali ${a} cm dan ${b} cm dipotong sama panjang tanpa sisa. Berapa cm potongan terpanjang?`, b: f, o: pilihan(f, [f / 2, f * 2, f / 3, M.kpk(a, b)]), p: `\\(${a} = ${M.pangkat(M.faktor(a))}\\) dan \\(${b} = ${M.pangkat(M.faktor(b))}\\)` }; } },
  { id: "kpk", nama: "Wadah terkecil", ket: "KPK", w: 7, awal: [12, 18], lain: () => acak([[10, 15], [12, 20], [14, 21], [18, 30], [20, 30], [15, 18], [28, 42], [22, 33]]),
    misi: (a) => `Buat kristal terkecil yang bisa dibagi ${a[0]} dan juga bisa dibagi ${a[1]}. Pecahkan keduanya dulu.`, misi2: "Angkat keping seperlunya ke atas. Ketuk lagi untuk mengembalikan yang berlebih.",
    judul: (a) => `KPK dari ${a[0]} dan ${a[1]} adalah ${M.kpk(...a)}`, sebab: "Keping kembar cukup diambil sekali, karena satu keping bisa dipakai oleh dua bilangan.",
    uji: () => { const [a, b] = acak([[8, 12], [9, 12], [10, 25], [16, 24], [15, 20], [12, 30]]), f = M.kpk(a, b); return { t: `Dua lampu berkedip tiap ${a} detik dan ${b} detik. Sekarang keduanya berkedip bersama. Berapa detik lagi mereka bersama?`, b: f, o: pilihan(f, [a * b, f * 2, M.fpb(a, b), f / 2]), p: `\\(${a} = ${M.pangkat(M.faktor(a))}\\) dan \\(${b} = ${M.pangkat(M.faktor(b))}\\)` }; } },
  { id: "kuadrat", nama: "Cermin sempurna", ket: "Bilangan kuadrat", w: 11, awal: [72], lain: () => [acak([18, 20, 28, 45, 50, 60, 63, 90, 98, 150, 200])],
    misi: (a) => `${a[0]} dikali berapa supaya menjadi bilangan kuadrat? Pecahkan dulu kristalnya.`, misi2: "Ketuk keping untuk memasangkannya. Yang sendirian butuh teman: tambahkan dari tombol di bawah.",
    judul: (a) => { const k = M.kali(M.ganjil(a[0])); return `${a[0]} × ${k} = ${Math.sqrt(a[0] * k)}²`; }, sebab: "Bilangan kuadrat selalu bisa dibagi menjadi dua kelompok kembar. Karena itu setiap keping harus berpasangan.",
    uji: () => { const n = acak([12, 24, 40, 54, 75, 80, 84, 96]), b = M.kali(M.ganjil(n)); return { t: `Bilangan bulat positif terkecil pengali ${n} agar hasilnya kuadrat adalah …`, b, o: pilihan(b, [2, 3, 6, b * 2, n]), p: `\\(${n} = ${M.pangkat(M.faktor(n))}\\), yang belum berpasangan \\(${M.deret(M.ganjil(n))}\\)` }; } },
  { id: "faktor", nama: "Semua pintu", ket: "Banyak faktor", w: 3, awal: [12], lain: () => [acak([18, 20, 28, 30, 45, 50, 42, 36])],
    misi: (a) => `Berapa banyak bilangan yang bisa membagi ${a[0]}? Pecahkan dulu kristalnya.`, misi2: "Ketuk keping untuk membawa atau meninggalkannya. Temukan semua hasil kali yang berbeda.",
    judul: (a) => `${a[0]} punya ${M.pembagi(a[0]).length} faktor`, sebab: "Untuk setiap jenis keping kamu hanya memilih: bawa 0, 1, 2, dan seterusnya. Banyak pilihannya tinggal dikalikan.",
    uji: () => { const n = acak([72, 60, 48, 100, 200, 90, 144]), b = M.pembagi(n).length, k = Object.values(M.hitung(M.faktor(n))); return { t: `Berapa banyak faktor positif dari ${n}?`, b, o: pilihan(b, [M.kali(k), M.faktor(n).length, b + 2, b - 2]), p: `\\(${n} = ${M.pangkat(M.faktor(n))}\\), jadi \\(${k.map((x) => `(${x}+1)`).join("")} = ${b}\\)` }; } },
  { id: "nol", nama: "Nol yang tersembunyi", ket: "Nol di ujung faktorial", w: 13, awal: [10], lain: () => [acak([6, 7, 8, 9, 11, 12])],
    misi: (a) => `Hasil 1 × 2 × 3 × … × ${a[0]} berakhir dengan berapa angka nol? Ketuk semua kristal untuk membukanya.`, misi2: "Satu keping 2 dan satu keping 5 membentuk 10, yaitu satu angka nol. Ketuk keping 2 atau 5.",
    judul: (a) => `${a[0]}! berakhir dengan ${M.nol(a[0])} angka nol`, sebab: "Keping 5 selalu lebih sedikit daripada keping 2. Jadi cukup hitung keping 5, tanpa mengalikan apa pun.",
    uji: () => { const n = acak([15, 20, 25, 30, 50, 100]), b = M.nol(n); return { t: `Berapa banyak angka nol di ujung ${n}! ?`, b, o: pilihan(b, [Math.floor(n / 10), b - 1, b + 1, Math.floor(n / 2)]), p: `Hitung keping 5: ${[5, 25].filter((p) => p <= n).map((p) => `\\(${n} : ${p}\\) memberi ${Math.floor(n / p)}`).join(", lalu ")}` }; } },
];

if (R) {
KAIT.prima = (n) => M.prima(n) || n === 10; KAIT.baris = (l) => RUMUS.html(l); KAIT.tengahY = () => (sisi(2).length ? 6.95 : 5); KAIT.ketuk = (k) => ketuk(k);
/* ══════════ Permainan ══════════ */
const sisi = (i) => daftar.filter((k) => k.sisi === i), angka = (a) => a.map((k) => k.n);
function gambarAlat() {
  const e = $("alat"), tambah = S.r.id === "kuadrat" && S.fase === "susun"; e.hidden = !(S.fase === "pecah" && S.r.id !== "nol" || tambah); if (e.hidden) return ukur();
  const pakai = PRIMA.filter((p) => p <= Math.max(7, ...S.a.flatMap(M.faktor)));
  e.setAttribute("aria-label", tambah ? "Tambahkan keping" : "Pilih palu"); e.innerHTML = pakai.map((p) => `<button class="palu" style="--w:${W[p]}" data-p="${p}" ${tambah ? `aria-label="Tambah keping ${p}"` : `aria-label="Palu ${p}" aria-pressed="${p === S.palu}"`}>${poligon(p)}<span>${tambah ? "+" : ""}${p}</span></button>`).join(""); ukur();
}
$("alat").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b || S.putar) return; const p = +b.dataset.p; if (S.fase === "susun") return tambahKeping(p); pilihPalu(p); };
function pilihPalu(p) { S.palu = p; denting(p, 0, .06); $("alat").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.p === p)); warnaPalu(); }
function warnaPalu() { tokoh.forEach((t) => { t.kp.material.color.set(W[S.palu]); t.cp.material.color.set(W[S.palu]); }); }
function mulai(r, a, ulang) {
  S.gen++; daftar.slice().forEach(buang); urut = 0; Object.assign(S, { r, a, fase: "pecah", baris: [], langkah: [], salah: 0, main: true, putar: !!ulang, temu: [], sibuk: false, tambah: [] });
  const awal = M.faktor(a[0])[0]; S.palu = PRIMA.includes(awal) && r.id !== "pecah" ? S.palu : 2; warnaPalu();
  $("menu").hidden = $("akhir").hidden = true; $("atas").hidden = $("bawah").hidden = keping.hidden = false; $("hasilbagi").hidden = true; $("bintang").hidden = true; $("bintang").innerHTML = ""; $("kabar").className = ""; tokoh.forEach((t, i) => { t.g.visible = i === +putri; }); U.a.target = .5;
  const isi = r.id === "nol" ? Array.from({ length: a[0] - 1 }, (_, i) => i + 2) : a;
  isi.forEach((n, i) => buatKristal(n, { sisi: r.id === "nol" ? 0 : i, asal: r.id === "nol" ? n : a[i], p: V((i - (isi.length - 1) / 2) * 1.5, -1.5, 0) }));
  gambarKitab(); misi(r.misi(a)); gambarAlat(); tata(true);
  if (r.id === "nol") tulis(`${a[0]}! = ${isi.length > 6 ? "1 \\times 2 \\times 3 \\times \\cdots \\times " + a[0] : "1 \\times " + isi.join(" \\times ")}`);
}
function ketuk(k) {
  if (S.putar || !S.main || S.sibuk || k.mati) return;
  if (S.fase === "pecah") return S.r.id === "nol" ? buka(k) : pukul(k, S.palu);
  if (S.fase === "susun") return ({ fpb: kembar, kpk: angkat, faktor: angkat, kuadrat: pasang, nol: sepuluh })[S.r.id](k);
}

/* memecah dengan palu prima */
function pukul(k, p) {
  if (!daftar.includes(k)) return; ayun(k);
  if (k.prima) { if (k.n === p || S.putar) { k.kilau = 1; denting(k.n); return kabar(`${k.n} bilangan prima, tidak bisa dipecah lagi`); } return tolak(k, `${k.n} bilangan prima, tidak bisa dipecah lagi`); }
  if (k.n % p) return tolak(k, `${k.n} : ${p} bersisa ${k.n % p}, jadi tidak pecah`);
  catat(["pukul", k.id, p]); const q = k.n / p; bunyi.pecah(p, q); efekPecah(k, warnaDari(p));
  const a = buatKristal(p, { sisi: k.sisi, asal: k.asal, p: k.p, v: V(-3.5, 1.5, 0), s: .35, kilau: 1 }), b = buatKristal(q, { sisi: k.sisi, asal: k.asal, p: k.p, v: V(3.5, .5, 0), s: .55, kilau: 1 }); a.urutan = p; b.urutan = q; buang(k); tata();
  const s = daftar.filter((x) => x.asal === k.asal && x.sisi === k.sisi); tulis(`${k.asal} = ${M.deret(angka(s))}`);
  if (daftar.every((x) => x.prima)) selesaiPecah();
}
function efekPecah(k, w, n = 24) { kilat(k.p, w, 6); sebar(k.p, w, n); riak(k.p); if (!TENANG) guncang = .16; }
async function selesaiPecah() {
  S.sibuk = true; S.a.forEach((n) => { const f = M.faktor(n); if (new Set(f).size < f.length) tulis(`${n} = ${M.pangkat(f)}`); }); await tunda(750);
  daftar.forEach((k, i) => { k.kilau = .8; denting(k.n, i * .07, .05); }); await tunda(500);
  if (S.r.id === "pecah") return tamat(); S.fase = "susun"; S.sibuk = false; misi(S.r.misi2); gambarAlat(); tata();
  if (S.r.id === "faktor") { S.temu = [1]; $("bintang").hidden = false; gambarBintang(); ukur(); } if (S.r.id === "kpk" || S.r.id === "faktor") tengah();
}

/* FPB: keping kembar menyatu di tengah */
async function kembar(k) {
  if (k.sisi === 2) return; const l = daftar.find((x) => x.sisi === 1 - k.sisi && x.n === k.n);
  if (!l) return tolak(k, `Keping ${k.n} ini tidak punya kembaran di seberang`);
  catat(["susun", k.id]); S.sibuk = true; for (const x of [k, l]) { x.mati = 1; x.sisi = 3; x.q.set(0, 6, .4); x.kilau = .7; } tata(); bunyi.angkat(k.n); await tunda(480);
  kilat(l.p, warnaDari(k.n), 5); sebar(l.p, warnaDari(k.n), 12, 3); bunyi.satu(k.n); const h = buatKristal(k.n, { sisi: 2, p: l.p, s: .8, kilau: 1, id: k.id + 1000 }); buang(k); buang(l); S.sibuk = false; tata(); tengah();
  tulis(`\\text{bersama: } ${M.deret(angka(sisi(2)))}`); const sisa = sisi(0).some((x) => sisi(1).some((y) => y.n === x.n));
  if (!sisa) { S.sibuk = true; const f = angka(sisi(2)); tulis(`\\text{FPB}(${S.a.join(", ")}) = ${f.length > 1 ? M.deret(f) + " = " : ""}${M.kali(f)}`); await tunda(1100); tamat(); }
}
/* KPK & banyak faktor: angkat / kembalikan keping */
async function angkat(k) {
  catat(["susun", k.id]); const s = k.sisi === 2 ? k.rumah : 2; if (s === 2) k.rumah = k.sisi; k.sisi = s; k.kilau = .7; bunyi.angkat(k.n); tata(); tengah(); const h = M.kali(angka(sisi(2)));
  if (S.r.id === "faktor") {
    const n = S.a[0]; if (!S.temu.includes(h)) { S.temu.push(h); gambarBintang(); bunyi.satu(k.n); tulis(`${h} = ${M.deret(angka(sisi(2)))}`); const semua = M.pembagi(n); if (S.temu.length === semua.length) { S.sibuk = true; const c = M.hitung(M.faktor(n)); await tunda(700); tulis(`${Object.entries(c).map(([p, j]) => `\\underbrace{${Array.from({ length: j + 1 }, (_, i) => `${p}^{${i}}`).join(",\\,")}}_{${j + 1}}`).join("\\;\\times\\;")}`); await tunda(900); tulis(`\\text{banyak faktor} = ${Object.values(c).map((j) => `(${j}+1)`).join("")} = ${semua.length}`); await tunda(1000); tamat(); } }
    else if (h !== 1) kabar(`${h} sudah ditemukan`); return;
  }
  const [a, b] = S.a, t = M.kpk(a, b); if (h === t) { S.sibuk = true; tulis(`\\text{KPK}(${a}, ${b}) = ${M.pangkat(angka(sisi(2)).sort((x, y) => x - y))} = ${t}`); await tunda(700); tulis(`${a} \\times ${b} = \\text{FPB} \\times \\text{KPK} = ${M.fpb(a, b)} \\times ${t}`); await tunda(1100); return tamat(); }
  if (h % a === 0 && h % b === 0) kabar(`${h} bisa dibagi keduanya, tetapi belum yang terkecil. Kembalikan keping yang berlebih.`);
}
function tengah() {
  const e = $("hasilbagi"), s = sisi(2), h = M.kali(angka(s)); e.hidden = !s.length && S.r.id === "fpb"; const cek = (n) => `${h % n === 0 ? "✓" : "✗"} dibagi ${n}`;
  e.innerHTML = `${h}${S.r.id === "kpk" ? `<small>${cek(S.a[0])} &nbsp; ${cek(S.a[1])}</small>` : S.r.id === "faktor" ? "<small>yang kamu bawa</small>" : ""}`;
}
function gambarBintang() { $("bintang").innerHTML = [...S.temu].sort((a, b) => a - b).map((n) => `<i ${n === S.temu[S.temu.length - 1] ? "" : 'style="animation:none"'}>${n}</i>`).join(""); ukur(); }

/* kuadrat: setiap keping harus berpasangan */
function pasang(k) {
  if (k.pasangan) { // pasangan yang memuat keping tambahan bisa dilepas lagi, supaya santri tidak buntu
    const x = [k, k.pasangan].find((y) => S.tambah.includes(y)); if (!x) return; catat(["susun", k.id]); x.pasangan.pasangan = null; S.tambah = S.tambah.filter((y) => y !== x); buang(x); return kembalikan(x);
  }
  if (S.tambah.includes(k)) { const l = daftar.find((x) => x !== k && x.n === k.n && !x.pasangan); if (!l) { catat(["susun", k.id]); S.tambah = S.tambah.filter((x) => x !== k); buang(k); return kembalikan(k); } }
  const l = daftar.find((x) => x !== k && x.n === k.n && !x.pasangan); if (!l) return tolak(k, `Keping ${k.n} ini sendirian. Tambahkan satu keping ${k.n}.`);
  catat(["susun", k.id]); jodohkan(k, l);
}
function kembalikan(k) { bunyi.angkat(k.n); tata(); kabar(`Keping ${k.n} dikembalikan`); const t = S.tambah.map((x) => x.n); tulis(t.length ? `${S.a[0]} \\times ${M.deret(t)} = ${S.a[0] * M.kali(t)}` : `${S.a[0]} = ${M.pangkat(M.faktor(S.a[0]))}`); cekKuadrat(); }
function jodohkan(k, l) { k.pasangan = l; l.pasangan = k; k.kilau = l.kilau = 1; bunyi.satu(k.n); tata(); kilat(k.p.clone().lerp(l.p, .5), warnaDari(k.n), 4); const p = daftar.filter((x) => x.pasangan).map((x) => x.n).sort((a, b) => a - b), u = p.filter((_, i) => i % 2 === 0), s = daftar.filter((x) => !x.pasangan).map((x) => x.n); tulis(`${S.a[0] * M.kali(S.tambah.map((x) => x.n))} = ${M.pangkat(u).split(" \\times ").map((x) => (x.includes("^") ? `(${x})^{2}` : `${x}^{2}`)).join(" \\times ")}${s.length ? " \\times " + M.pangkat(s) : ""}`); cekKuadrat(); }
function tambahKeping(p) {
  if (S.sibuk) return; const sendiri = daftar.find((x) => x.n === p && !x.pasangan); if (S.tambah.length >= 4) return kabar("Terlalu banyak keping tambahan. Ketuk yang tidak perlu untuk mengembalikannya.");
  catat(["tambah", p]); const k = buatKristal(p, { p: V(0, -1, 3), v: V(0, 8, 0), kilau: 1 }); S.tambah.push(k); bunyi.angkat(p); tulis(`${S.a[0]} \\times ${M.deret(S.tambah.map((x) => x.n))} = ${S.a[0] * M.kali(S.tambah.map((x) => x.n))}`); tata();
  if (sendiri) jodohkan(k, sendiri); else tolak(k, `Sekarang keping ${p} ini yang sendirian. Ketuk untuk mengembalikannya.`);
}
async function cekKuadrat() {
  if (daftar.some((x) => !x.pasangan)) return; const k = M.kali(S.tambah.map((x) => x.n)), n = S.a[0] * k;
  if (k !== M.kali(M.ganjil(S.a[0]))) return kabar(`${n} memang kuadrat, tetapi pengalinya belum yang terkecil. Ketuk keping tambahan untuk mengembalikannya.`);
  S.sibuk = true; await tunda(600); tulis(`${S.a[0]} \\times ${k} = ${n} = ${Math.sqrt(n)}^{2}`); await tunda(1100); tamat();
}
/* nol di ujung faktorial */
async function buka(k) {
  catat(["buka", k.id]); const f = M.faktor(k.n); if (f.length === 1) { if (k.dibuka) return kabar(`${k.n} sudah prima`); k.dibuka = 1; k.kilau = 1; denting(k.n); }
  else { bunyi.pecah(f[0], f[f.length - 1]); efekPecah(k, warnaDari(f[0]), 14); f.forEach((p, i) => { const x = buatKristal(p, { asal: k.n, p: k.p, v: V((i - (f.length - 1) / 2) * 3, 2, 0), s: .3, kilau: 1 }); x.dibuka = 1; }); buang(k); tulis(`${k.n} = ${M.pangkat(f)}`); }
  tata(); if (daftar.some((x) => !x.dibuka)) return; S.sibuk = true; await tunda(800); S.fase = "susun"; tulis(`${S.a[0]}! = ${M.pangkat(angka(daftar).sort((a, b) => a - b))}`); misi(S.r.misi2); tata(); S.sibuk = false;
}
async function sepuluh(k) {
  if (k.emas) return; if (k.n !== 2 && k.n !== 5) return tolak(k, `Keping ${k.n} tidak bisa membentuk 10`); const l = daftar.find((x) => x.n === (k.n === 2 ? 5 : 2) && !x.mati); if (!l) return;
  catat(["susun", k.id]); S.sibuk = true; for (const x of [k, l]) { x.mati = 1; x.sisi = 3; x.q.set(0, 6, .4); x.kilau = .7; } tata(); bunyi.angkat(k.n); await tunda(480); kilat(l.p, W[10], 6); sebar(l.p, W[10], 18, 4); denting(10, 0, .12);
  buatKristal(10, { emas: 1, sisi: 2, p: l.p, s: .6, kilau: 1 }); buang(k); buang(l); S.sibuk = false; tata(); const z = sisi(2).length, s = angka(sisi(0)).sort((a, b) => a - b); tulis(`${S.a[0]}! = 10${z > 1 ? `^{${z}}` : ""} \\times ${M.pangkat(s)}`);
  if (!s.includes(5)) { S.sibuk = true; await tunda(800); tulis(`${S.a[0]}! = ${ribu(M.fakt(S.a[0]))}`); await tunda(1200); tamat(); }
}

/* letak kristal */
function tata(langsung) {
  const baris = (a, cx, cy, lebar, jx, jy, sk) => { const per = Math.max(1, Math.floor(lebar / jx + .01)), nb = Math.ceil(a.length / per); a.forEach((k, i) => { const b = Math.floor(i / per), isi = Math.min(per, a.length - b * per); k.q.set(cx + (i % per - (isi - 1) / 2) * jx, cy + ((nb - 1) / 2 - b) * jy, 0); k.sT = k.prima ? sk : sk * (isi > 2 ? 1.2 : 1.7); if (langsung) k.p.set(k.q.x, -1.6, 0); }); };
  const rapi = (a) => a.sort((x, y) => (x.prima === y.prima ? x.n - y.n : x.prima ? -1 : 1)), id = S.r && S.r.id, dua = S.a.length === 2, bebas = (i) => rapi(sisi(i).filter((k) => !k.pasangan));
  if (id === "nol") { const a = bebas(0), t = S.fase === "susun"; baris(a, 0, t ? 3 : 3.6, 6.8, a.length > 11 ? 1.13 : 1.45, a.length > 11 ? 1.42 : 1.85, a.length > 11 ? .52 : .6); if (!t) a.forEach((k) => { if (!k.prima) k.sT = .7; }); baris(sisi(2), 0, 6.1, 6, 1.7, 1.6, .85); return; }
  if (dua) { const t = S.fase === "susun"; for (const i of [0, 1]) baris(bebas(i), i ? 1.95 : -1.95, t ? 2.3 : 3.3, 3.5, 1.16, 1.62, .6); baris(rapi(sisi(2)), 0, 5.6, 7, 1.12, 1.4, .58); return; }
  if (id === "faktor" && S.fase === "susun") { baris(bebas(0), 0, 2.2, 7, 1.5, 1.8, .74); baris(rapi(sisi(2)), 0, 5, 7, 1.3, 1.5, .68); return; }
  if (id === "kuadrat" && S.fase === "susun") { const p = []; daftar.forEach((k) => { if (k.pasangan && !p.some((x) => x.includes(k))) p.push([k, k.pasangan]); }); const jr = Math.min(2.35, 6 / Math.max(1, p.length - 1)), f = jr / 2.35; p.forEach((x, i) => { const cx = (i - (p.length - 1) / 2) * jr; x.forEach((k, j) => { k.q.set(cx + (j ? .56 : -.56) * f, 5.2, 0); k.sT = .68 * f; }); }); baris(bebas(0), 0, p.length ? 2.5 : 3.4, 7, 1.4, 1.7, .74); return; }
  baris(bebas(0), 0, 3.4, 6.6, 1.5, 1.9, .82);
}

/* akhir ruang */
async function tamat() {
  const g = S.gen; S.fase = "usai"; bunyi.usai(); U.a.target = 1.25; daftar.forEach((k, i) => { k.kilau = 1; setTimeout(() => { if (g === S.gen) { sebar(k.p, warnaDari(k.n), 5, 4); riak(k.p); } }, i * 70); }); $("alat").hidden = true; const e = $("kilat"); if (!TENANG) e.animate([{ opacity: .35 }, { opacity: 0 }], 700);
  if (S.putar) { await tunda(1500); } else { S.usai.add(S.r.id); await tunda(1500); } S.main = false; S.putar = false;
  $("bawah").hidden = $("atas").hidden = true; const i = RUANG.indexOf(S.r); $("a-judul").textContent = S.r.judul(S.a); $("a-sebab").textContent = S.r.sebab;
  $("bukti").innerHTML = `<small>Langkah yang kamu tulis${S.salah ? "" : ", tanpa satu pun langkah meleset"}</small>` + S.baris.map((l) => `<p>${RUMUS.html(l)}</p>`).join(""); if (!S.soal || S.soal.g !== S.r) S.soal = { g: S.r, ...S.r.uji() }; gambarUji();
  $("a-lanjut").textContent = i < RUANG.length - 1 ? "Ruang berikutnya" : "Daftar ruang"; $("akhir").hidden = false; $("akhir").scrollTop = 0; ukur();
}
function gambarUji() { const q = S.soal; $("uji").innerHTML = `<p>${q.t}</p><div class="baris">${q.o.map((x) => `<button data-x="${x}" class="${q.jawab ? (x === q.b ? "benar" : x === q.jawab ? "salah" : "") : ""}">${x}</button>`).join("")}</div>${q.jawab ? `<em>${q.jawab === q.b ? "Benar." : `Jawabannya ${q.b}.`} ${RUMUS.htmlSemua(q.p)}</em>` : ""}`; }
$("uji").onclick = (e) => { const b = e.target.closest("[data-x]"); if (!b || S.soal.jawab) return; S.soal.jawab = +b.dataset.x; S.soal.jawab === S.soal.b ? bunyi.usai() : bunyi.tolak(); gambarUji(); $("uji").scrollIntoView({ block: "nearest" }); };
$("a-lanjut").onclick = () => { S.soal = null; const i = RUANG.indexOf(S.r); i < RUANG.length - 1 ? mulai(RUANG[i + 1], RUANG[i + 1].awal) : keMenu(); };
$("a-lagi").onclick = () => { S.soal = null; let a, n = 0; do a = S.r.lain(); while (String(a) === String(S.a) && n++ < 9); mulai(S.r, a); };
$("a-ulang").onclick = async () => { // memutar ulang gerakan santri dari awal, seperti menonton buktinya
  const l = S.langkah.slice(), g0 = S.salah; mulai(S.r, S.a, true); S.salah = g0; S.langkah = l; await tunda(1100);
  for (const [j, x, p] of l) { while (S.sibuk) await tunda(80); if (S.fase === "usai") return; const k = daftar.find((y) => y.id === x);
    if (j === "tambah") tambahKeping(x); else if (!k) continue; else if (j === "pukul") { if (S.palu !== p) { pilihPalu(p); await tunda(220); } pukul(k, p); } else if (j === "buka") buka(k); else ({ fpb: kembar, kpk: angkat, faktor: angkat, kuadrat: pasang, nol: sepuluh })[S.r.id](k); await tunda(720); }
};
function keMenu() { S.gen++; S.main = false; S.putar = false; S.r = null; daftar.slice().forEach(buang); $("akhir").hidden = $("atas").hidden = $("bawah").hidden = keping.hidden = true; $("menu").hidden = false; U.a.target = .8; gambarMenu(); pajang(); ukur(); }
function gambarMenu() { $("ruang").innerHTML = RUANG.map((r, i) => `<button data-i="${i}" class="${S.usai.has(r.id) ? "usai" : ""}" style="--w:${W[r.w]}">${poligon(r.w)}<span><b>${r.nama}</b><small>${r.ket}${S.usai.has(r.id) ? ", selesai" : ""}</small></span></button>`).join(""); }
function pajang() { S.a = []; PRIMA.forEach((n, i) => { const k = buatKristal(n, { p: V((i - 2.5) * 1.25, -1.5, 0) }); k.el.tabIndex = -1; k.q.set((i - 2.5) * 1.22, 4.3 + Math.sin(i * 2.1) * 1.1, i % 2 ? -.8 : .3); k.sT = .72; }); tokoh.forEach((t, i) => { t.g.visible = i === +putri; }); }
$("ruang").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; mulaiSuara(); S.soal = null; const r = RUANG[+b.dataset.i]; mulai(r, r.awal); };
$("b-menu").onclick = keMenu;
{ const q = new URLSearchParams(location.search).get("pi"); if (q === "1") pilihTokoh(true); }

R.outputEncoding = T.LinearEncoding; RUMUS.siap().then(() => gambarKitab()).catch(() => {});
gambarMenu(); U.a.target = .8; pajang(); ukur(); requestAnimationFrame(putaran);
window.__nb = { M, RUANG, S, mulai, ketuk, pilihPalu, tambahKeping, langkah, gambar: () => { R.render(adegan, kam); label(); }, daftar: () => daftar, fps: () => fps, mutu: () => mutu, info: () => R.info.render };
}
}
