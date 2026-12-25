// ============================================================
//  ALAT BANTU POLA SOAL OLIMPIADE (dipakai _pola-sd1.js, _pola-smp1.js, _pola-sma1.js)
// ============================================================
const acak = (benih) => {
  let h = 2166136261; for (const ch of String(benih)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const f = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = { i: (a, b) => a + Math.floor(f() * (b - a + 1)), p: (x) => x[Math.floor(f() * x.length)], s: (x) => { const a = x.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  r.n = (x, k) => r.s(x).slice(0, k);
  // nama & benda diapit « » supaya soal yang hanya beda nama tetap dianggap sama
  r.nama = (k = 1) => r.n(NAMA, k).map((x) => "«" + x + "»"); r.benda = () => "«" + r.p(BENDA) + "»";
  return r;
};
const NAMA = ["Ahmad", "Umar", "Bilal", "Hasan", "Zaid", "Yusuf", "Hamzah", "Salman", "Idris", "Khalid", "Aisyah", "Fatimah", "Maryam", "Hafshah", "Khadijah", "Zainab", "Ruqayyah", "Sumayyah"];
const BENDA = ["kelereng", "stiker", "buku", "pensil", "permen", "kartu", "kurma", "manik-manik"];
const rb = (n) => (n < 0 ? "−" : "") + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const rp = (n) => "Rp" + rb(n);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a / gcd(a, b)) * b;
const prima = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const faktor = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const jml = (a) => a.reduce((x, y) => x + y, 0);
const urut = (a) => a.slice().sort((x, y) => x - y);
const dari = (a, b) => { const x = []; for (let i = a; i <= b; i++) x.push(i); return x; };
const pec = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : n / g + "/" + d / g; };
const des = (n, k = 2) => { const t = (n / 10 ** k).toFixed(k).replace(/0+$/, "").replace(/\.$/, ""); return t.replace(".", ","); };
const pk = (n) => String(n).replace(/\d/g, (x) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[x]);
const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((y) => [x, ...y])));
const jam = (m) => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + "." + String(m % 60).padStart(2, "0"); };
const terb = (n) => {
  const s = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const f = (x) => (x < 12 ? s[x] : x < 20 ? s[x - 10] + " belas" : x < 100 ? s[Math.floor(x / 10)] + " puluh " + f(x % 10) : x < 200 ? "seratus " + f(x - 100) : x < 1000 ? s[Math.floor(x / 100)] + " ratus " + f(x % 100) : x < 2000 ? "seribu " + f(x - 1000) : x < 1e6 ? f(Math.floor(x / 1000)) + " ribu " + f(x % 1000) : f(Math.floor(x / 1e6)) + " juta " + f(x % 1e6));
  return f(n).replace(/\s+/g, " ").trim();
};
// membaca kembali terbilang menjadi angka (cara kedua untuk memeriksa)
const baca = (t) => {
  const s = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11 }; let tot = 0, g = 0, x = 0;
  t.split(" ").forEach((w) => { if (s[w]) x += s[w]; else if (w === "belas") x += 10; else if (w === "puluh") x *= 10, (g += x), (x = 0); else if (w === "seratus") g += 100; else if (w === "ratus") (g += x * 100), (x = 0); else if (w === "seribu") tot += 1000; else if (w === "ribu") (tot += (g + x) * 1000), (g = 0), (x = 0); else if (w === "juta") (tot += (g + x) * 1e6), (g = 0), (x = 0); });
  return tot + g + x;
};
// satu pernyataan benar di antara tiga yang salah
// ── tambahan untuk SMP & SMA ──
const MIN = (t) => String(t).replace("-", "−");
const pc = (n, d) => { if (d < 0) { n = -n; d = -d; } return MIN(pec(n, d)); }; // pecahan paling sederhana, boleh negatif
const kr = (n) => (n < 0 ? "(" + rb(n) + ")" : rb(n));
const tb = (n) => (n < 0 ? " − " : " + ") + rb(Math.abs(n)); // " + 5" / " − 5"
const pol = (k, v = "x") => { // [2,-3,5] → "2x² − 3x + 5"
  const n = k.length - 1; let t = "";
  k.forEach((c, i) => { if (!c) return; const p = n - i, m = Math.abs(c), s = p === 0 ? rb(m) : (m === 1 ? "" : rb(m)) + v + (p > 1 ? pk(p) : ""); t += t ? (c < 0 ? " − " : " + ") + s : (c < 0 ? "−" : "") + s; });
  return t || "0";
};
const nilP = (k, x) => k.reduce((a, c) => a * x + c, 0);
const kali = (a, b) => { const h = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { h[i + j] += x * y; })); return h; };
const ax = (n, m = 1) => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } k *= m; return n === 1 ? String(k) : (k === 1 ? "" : k) + "√" + n; }; // √72 → 6√2
const bebas = (n) => { for (let i = 2; i * i <= n; i++) if (n % (i * i) === 0) return false; return true; };
const fak = (n) => (n < 2 ? 1 : n * fak(n - 1));
const C = (n, k) => (k < 0 || k > n ? 0 : Math.round(dari(1, k).reduce((h, i) => (h * (n - k + i)) / i, 1)));
const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const nilai = (t) => { t = String(t).replace(/−/g, "-"); if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); t = t.replace(",", "."); if (t.includes("/")) { const [a, b] = t.split("/"); return a / b; } return +t; };
// a & c boleh berupa angka biasa; c angka dibandingkan nilainya; o boleh lebih dari tiga, yang sama dibuang
const buatPola = () => {
  const POLA = {};
  const rapi = (x, r) => {
    if (!x) return null;
    const a = typeof x.a === "number" ? (Number.isInteger(x.a) ? rb(x.a) : "beda " + x.a) : String(x.a), y = { ...x, a, q: tulis(x.q), b: tulis(x.b) };
    if (x.c !== undefined) y.c = typeof x.c === "number" ? (Math.abs(nilai(a) - x.c) < 1e-6 ? a : "beda " + x.c) : String(x.c) === a || String(x.c) === String(x.a) ? a : "beda " + x.c;
    else if (a.startsWith("beda")) y.c = "?";
    if (x.o) { const o = [...new Set(x.o.map((v) => (typeof v === "number" ? rb(v) : String(v))))].filter((v) => v !== a); if (o.length < (x.sedikit || 3)) return null; y.o = r.n(o, 3); }
    return y;
  };
  // rapikan tulisan soal & pembahasan: 7¹ → 7, 1296 → 1.296
  const tulis = (t) => String(t).replace(/(\d)¹(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, "$1").replace(/(?<![\d.,\/√])1(?=[kxy](?![a-z]))/g, "").replace(/(?<![\d.,\/])\d{4,}(?!\d|,\d|[…\/])/g, (n) => rb(+n));
  const add = (p, lv, f) => { const k = p + lv; (POLA[k] = POLA[k] || []).push((r) => rapi(f(r), r)); };
  return { POLA, add };
};
export { acak, NAMA, BENDA, rb, rp, gcd, lcm, prima, faktor, jml, urut, dari, pec, des, pk, perm, jam, terb, baca, MIN, pc, kr, tb, pol, nilP, kali, ax, bebas, fak, C, TRI, nilai, buatPola };
