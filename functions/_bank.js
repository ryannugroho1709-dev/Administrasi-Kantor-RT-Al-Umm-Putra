// ============================================================
//  BANK SOAL SATU PINTU (25 Des 2026) — alat bersama server
//  Semua soal pilihan ganda dari guru disimpan di SATU tempat (ruang pusat "Pa"), dipisah per jenjang supaya hemat unduhan:
//    "portal:bank:A" | "portal:bank:B" | "portal:bank:C"
//       { <id>: { id, jj, kelas:[n], mapel, topik, lv:1-5, sumber, tanya, teks, opsi:[2-5], kunci, bahas, guna:{latihan,tryout,ujian,aoc}, og, oleh, t } }
//  Dari bank ini soal "dicabangkan": Latihan OBA di Portal Santri, Tryout & Ujian OBA, dan Lomba AOC (Bahasa Arab).
//  Paket tryout/ujian OBA: "portal:oba:paket" { <pid>: { judul, jenis, tahap, jj, kelas, n, menit, buka, tutup, topik, tingkat:[1-4], kunciTampil, status, og, oleh, t } }
//  Hasil per paket:        "portal:oba:hasil:<pid>" { "<ruang>:<sid>": { mulai, nilai, b, n, d, k, g, nama, kelas, r, t } }
//  Awalan "portal:" = hanya bisa ditulis server / guru berakun (trigger SQL_PKBM_13_KV_SENSITIF.sql).
// ============================================================
export const PUSAT = "Pa";
export const JJ = { A: "Paket A", B: "Paket B (SMP)", C: "Paket C (SMA)" };
export const kunciBank = (jj) => "portal:bank:" + jj;
export const KUNCI_PAKET = "portal:oba:paket";
export const kunciHasil = (pid) => "portal:oba:hasil:" + pid;
export const GUNA = ["latihan", "tryout", "ujian", "aoc"];
// format seleksi OBA ke-9 2026 (juknis Forum MGMP Bahasa Arab se-Indonesia, BAB III H): jumlah soal & menit
export const TAHAP = { K: { n: 50, menit: 45, nama: "Kab/Kota (OBA-K)" }, P: { n: 75, menit: 60, nama: "Provinsi (OBA-P)" }, N: { n: 100, menit: 75, nama: "Nasional (OBA-N)" }, X: { n: 20, menit: 20, nama: "Bebas" } };
export const LULUS = 80; // passing grade lanjut ke tahap berikutnya (juknis BAB III C)
// 4 level kesulitan OBA tiap jenjang (nama dari kita, juknis tidak mengatur level): diambil dari tingkat soal lv 1-5
export const LEVEL_OBA = { 1: "Dasar", 2: "Madya", 3: "Mahir", 4: "Juara" };
export const tingkatOba = (s) => Math.min(4, Math.max(1, Math.round(+s.lv) || 3));

const teks = (s, n) => String(s == null ? "" : s).replace(/\r/g, "").replace(/[<>]/g, "").trim().slice(0, n);
export const jenjangDariKelas = (r, kelas) => { if (r === "A") return "A"; const n = parseInt(String(kelas || "").replace(/\D/g, ""), 10) || 0; return n >= 10 ? "C" : n >= 7 ? "B" : n >= 1 ? "A" : "B"; };
export const angkaKelas = (kelas) => parseInt(String(kelas || "").replace(/\D/g, ""), 10) || 0;

// jenis soal (25 Des 2026, fitur Akademik): pg = pilihan ganda biasa · mcma = pilihan ganda kompleks, jawaban benar lebih dari satu
//   bs = benar/salah per pernyataan (format TKA "PGK kategori": opsi = pernyataan, kunci = [1|0 per pernyataan]) · isian = jawaban angka/kata singkat (gaya SAT)
export const JENIS = ["pg", "mcma", "bs", "isian"];
// gaya ujian (untuk menu Akademik Portal Santri): tka · sat · toefl · toafl · olim (olimpiade matematika, level olv 1–4)
export const GAYA = ["tka", "sat", "toefl", "toafl", "olim"];
// rapikan satu soal kiriman guru; null = tidak sah
export function bersihSoal(s) {
  if (!s || typeof s !== "object") return null;
  const jj = JJ[s.jj] ? s.jj : null; if (!jj) return null;
  const jenis = JENIS.includes(s.jenis) ? s.jenis : "pg";
  const opsi = jenis === "isian" ? [] : (Array.isArray(s.opsi) ? s.opsi : []).map((o) => teks(o, 400)).filter(Boolean).slice(0, jenis === "bs" ? 6 : 5);
  const tanya = teks(s.tanya, 1500); if (!tanya) return null;
  let kunci;
  if (jenis === "pg") { kunci = Math.round(+s.kunci); if (opsi.length < 2 || !(kunci >= 0 && kunci < opsi.length)) return null; }
  else if (jenis === "mcma") { kunci = [...new Set((Array.isArray(s.kunci) ? s.kunci : [s.kunci]).map((k) => Math.round(+k)).filter((k) => k >= 0 && k < opsi.length))].sort((a, b) => a - b); if (opsi.length < 3 || !kunci.length) return null; }
  else if (jenis === "bs") { kunci = opsi.map((_, i) => (Array.isArray(s.kunci) && +s.kunci[i] ? 1 : 0)); if (opsi.length < 2) return null; }
  else { kunci = teks(s.kunci, 60); if (!kunci) return null; }
  if (jenis !== "isian" && new Set(opsi).size !== opsi.length) return null;
  const guna = Object.fromEntries(GUNA.map((g) => [g, !!(s.guna && s.guna[g])]));
  if (!GUNA.some((g) => guna[g])) guna.latihan = true;
  const id = /^[A-Za-z0-9_-]{4,40}$/.test(String(s.id || "")) ? String(s.id) : "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const gaya = GAYA.includes(s.gaya) ? s.gaya : "";
  return {
    id, jj, kelas: (Array.isArray(s.kelas) ? s.kelas : []).map((k) => Math.round(+k)).filter((k) => k >= 1 && k <= 12).slice(0, 12),
    mapel: teks(s.mapel || "Bahasa Arab", 40), topik: teks(s.topik || "Umum", 50), lv: Math.min(5, Math.max(1, Math.round(+s.lv) || 3)),
    sumber: teks(s.sumber, 80), tanya, teks: teks(s.teks, 3000), opsi, kunci, bahas: teks(s.bahas, 2000), gambar: teks(s.gambar, 8), guna,
    ...(jenis !== "pg" ? { jenis } : {}), ...(gaya ? { gaya } : {}), ...(gaya === "olim" ? { olv: Math.min(4, Math.max(1, Math.round(+s.olv) || 1)) } : {}),
  };
}
// pilihan diacak sesuai jenis soal (pg & mcma); bs & isian tetap
export function acakSoal(rnd, s) {
  const j = s.jenis || "pg";
  if (j === "pg") return acakOpsi(rnd, s);
  if (j === "mcma") { const urut = kocok(rnd, s.opsi.map((_, i) => i)); return { opsi: urut.map((i) => s.opsi[i]), kunci: s.kunci.map((k) => urut.indexOf(k)).sort((a, b) => a - b) }; }
  return { opsi: s.opsi, kunci: s.kunci };
}
// angka dari jawaban isian: "0,75" "3/4" "1 1/2" "-2" "75%" → bilangan (NaN bila bukan angka) · sama dengan src/portal-akademik.js _akAngka
const _angka = (v) => {
  let t = String(v == null ? "" : v).trim().replace(/[−–]/g, "-").replace(/\s+/g, " "), m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/); // pecahan campuran
  if (m) return +m[4] ? (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]) : NaN;
  t = t.replace(/ /g, "").replace(",", "."); const persen = t.endsWith("%"); if (persen) t = t.slice(0, -1);
  m = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); const n = m ? (+m[2] ? +m[1] / +m[2] : NaN) : /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
  return persen ? n / 100 : n;
};
const _samaIsianRapi = (t) => String(t).toLowerCase().replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ]+/g, (x) => "^" + [...x].map((c) => "0123456789-nx"["⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ".indexOf(c)]).join("")).replace(/\^\(([^()]*)\)/g, "^$1").replace(/√\((\d+)\)/g, "√$1").replace(/\s*([-+*\/=:<>≤≥^(),])\s*/g, "$1").replace(/\s+/g, " ").trim();
// satu kunci isian vs jawaban: nilai yang sama dibenarkan (1/2 = 0,5 = 50%); kunci diawali "=" → bentuknya harus persis
function _samaIsian(k, jw) {
  k = String(k).trim(); if (/^=[^=]/.test(k)) return _samaIsianRapi(k.slice(1)).replace(",", ".") === _samaIsianRapi(jw).replace(",", ".");
  const a = _angka(k), b = _angka(jw); if (!Number.isFinite(a) || !Number.isFinite(b)) return _samaIsianRapi(k) === _samaIsianRapi(jw);
  const pa = k.endsWith("%"), pb = String(jw).trim().endsWith("%"); // kunci 50%, dijawab 50 (atau sebaliknya): tanda % boleh tertinggal
  return Math.abs(a - b) < 1e-6 || (pa !== pb && Math.abs((pa ? a * 100 : a) - (pb ? b * 100 : b)) < 1e-6);
}

// apakah jawaban santri benar? (j: pg = indeks · mcma = [indeks] · bs = [1|0] · isian = teks). Kunci isian boleh beberapa, dipisah "|"
export function cocok(s, j) {
  const jenis = s.jenis || "pg";
  if (jenis === "pg") return Number.isInteger(j) && j === s.kunci;
  if (jenis === "mcma") return Array.isArray(j) && j.length === s.kunci.length && [...j].map(Number).sort((a, b) => a - b).every((x, i) => x === s.kunci[i]);
  if (jenis === "bs") return Array.isArray(j) && j.length === s.kunci.length && j.every((x, i) => (x === 1 || x === 0) && x === s.kunci[i]);
  const jw = String(j == null ? "" : j).trim().slice(0, 60); if (!jw) return false;
  return String(s.kunci).split("|").some((k) => _samaIsian(k, jw));
}

// benih acak (sama dengan src/portal-murojaah.js benih): soal yang sama untuk benih yang sama
export function hashS(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function benih(s) { let h = hashS(s); return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function kocok(rnd, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// soal yang boleh dipakai untuk satu keperluan, jenjang & kelas (kelas kosong di soal = semua kelas jenjang itu)
export const arab = (s) => /arab/i.test(s.mapel || "Bahasa Arab"); // OBA & AOC Bahasa Arab hanya memakai soal mapel Bahasa Arab
export function saring(bank, { guna, kelas, topik, tingkat, semuaMapel, semuaJenis } = {}) { // OBA & AOC: hanya pilihan ganda biasa (semuaJenis=false)
  return Object.values(bank || {}).filter((s) => s && s.tanya && Array.isArray(s.opsi) && (semuaJenis || !s.jenis || s.jenis === "pg") && (semuaMapel || arab(s)) && (!guna || (s.guna && s.guna[guna]))
    && (!kelas || !(s.kelas && s.kelas.length) || s.kelas.includes(kelas)) && (!topik || !topik.length || topik.includes(s.topik)) && (!tingkat || !tingkat.length || tingkat.includes(tingkatOba(s))));
}
// pilihan diacak per santri (urutan opsi ikut benih) — kunci dihitung ulang di server saat menilai
export function acakOpsi(rnd, s) { const urut = kocok(rnd, s.opsi.map((_, i) => i)); return { opsi: urut.map((i) => s.opsi[i]), kunci: urut.indexOf(s.kunci) }; }
// soal paket tryout/ujian untuk satu santri: urutan & pilihan tetap selama paket itu (benih pid + santri)
export function soalPaket(bank, p, kunciSantri) {
  const rnd = benih(p.pid + "|" + kunciSantri);
  const calon = saring(bank, { guna: p.jenis === "ujian" ? "ujian" : "tryout", kelas: p.kelasSantri, topik: p.topik, tingkat: p.tingkat });
  return kocok(rnd, calon.sort((a, b) => (a.id < b.id ? -1 : 1))).slice(0, Math.max(5, Math.min(100, +p.n || 50))).map((s) => ({ ...s, ...acakOpsi(rnd, s) }));
}
export const status = (p, kini = Date.now()) => p.status === "draf" ? "draf" : p.status === "tutup" || (p.tutup && kini > Date.parse(p.tutup)) ? "tutup" : p.buka && kini < Date.parse(p.buka) ? "nanti" : "buka";

// ════════════ FAHMUL MASMU' (menyimak) ════════════
//  "portal:masmu:<A|B|C>" { <id>: { id, jj, kelas, judul, sumber, audio(url), teks(naskah Arab), harakat(dinilai?), putar(maks), soal:[{tanya,opsi,kunci,bahas}], og, oleh, t } }
//  Santri mendengar rekaman (dari ustadz), menulis ulang naskahnya dari nol, lalu menjawab soal pemahaman. Naskah tidak dikirim ke HP sebelum santri mengirim tulisan.
export const kunciMasmu = (jj) => "portal:masmu:" + jj;
export function bersihMasmu(m) {
  if (!m || typeof m !== "object") return null;
  const jj = JJ[m.jj] ? m.jj : null, audio = String(m.audio || "").trim().slice(0, 600), naskah = teks(m.teks, 4000);
  if (!jj || !/^https:\/\/\S+$/.test(audio) || !naskah || !teks(m.judul, 80)) return null;
  const soal = (Array.isArray(m.soal) ? m.soal : []).slice(0, 15).map((s) => bersihSoal({ ...s, jj, topik: "Fahmul Masmu'" })).filter(Boolean).map((s) => ({ tanya: s.tanya, teks: s.teks, opsi: s.opsi, kunci: s.kunci, bahas: s.bahas }));
  return {
    id: /^[A-Za-z0-9_-]{4,40}$/.test(String(m.id || "")) ? String(m.id) : "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    jj, kelas: (Array.isArray(m.kelas) ? m.kelas : []).map((k) => Math.round(+k)).filter((k) => k >= 1 && k <= 12).slice(0, 12),
    judul: teks(m.judul, 80), sumber: teks(m.sumber, 80), audio, teks: naskah, harakat: !!m.harakat, putar: Math.max(0, Math.min(9, Math.round(+m.putar) || 0)), soal,
  };
}
// penilaian tulis ulang: dicocokkan per kata (urutan dijaga, seperti imla'). harakat=false → harakat diabaikan.
// Kata benar = 1; ejaan benar tetapi harakat keliru (bila harakat dinilai) = ½. Nilai = skor / jumlah kata terbanyak (naskah atau tulisan) × 100.
const HARAKAT = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const rapiKata = (w) => w.replace(/\u0640/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى(?=$)/g, "ي").replace(/[^\u0621-\u064A\u064B-\u065F\u0670a-zA-Z0-9]/g, "");
const pecah = (s) => String(s || "").split(/\s+/).map(rapiKata).filter((w) => w.replace(HARAKAT, ""));
export function nilaiTulisan(naskah, tulisan, harakat) {
  const A = pecah(naskah), T = pecah(tulisan).slice(0, 1500), a = A.map((w) => w.replace(HARAKAT, "")), t = T.map((w) => w.replace(HARAKAT, ""));
  const n = a.length, m = t.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === t[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const asli = String(naskah).split(/\s+/).filter((x) => rapiKata(x).replace(HARAKAT, "")); // kata naskah apa adanya (untuk ditampilkan)
  const kata = []; let i = 0, j = 0, skor = 0, lebih = 0;
  while (i < n && j < m) {
    if (a[i] === t[j]) { const pas = !harakat || A[i] === T[j]; kata.push({ w: asli[i], st: pas ? 1 : 2, tulis: pas ? "" : T[j] }); skor += pas ? 1 : 0.5; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) { kata.push({ w: asli[i], st: 0 }); i++; }
    else { lebih++; j++; }
  }
  while (i < n) { kata.push({ w: asli[i], st: 0 }); i++; }
  lebih += m - j;
  return { persen: n ? Math.round((skor / Math.max(n, m)) * 100) : 0, kata, lebih, nKata: n, nTulis: m, benar: kata.filter((k) => k.st === 1).length, harakatSalah: kata.filter((k) => k.st === 2).length };
}

// ════════════ HIWAR (percakapan dua arah) ════════════
//  "portal:hiwar:<A|B|C>" { <id>: { id, jj, kelas, judul, sumber, peran:{A,B}(nama tokoh), baris:[{p:"A"|"B", t:"teks Arab", a:[mulai,selesai]?}], audio?, og, oleh, t } }
//  Teks percakapan ditempel ustadz (dari buku yang dipakai pondok). Santri memerankan A/B dan mengucapkan bagiannya;
//  baris berikutnya baru muncul bila ucapan sudah sesuai (dikenali suara di HP, seperti Sima'an Mandiri).
export const kunciHiwar = (jj) => "portal:hiwar:" + jj;
const _bil = (v, maks) => { const n = Math.round(+v); return n >= 1 && n <= maks ? n : 0; };
export function bersihHiwar(h) {
  if (!h || typeof h !== "object") return null;
  const jj = JJ[h.jj] ? h.jj : null; if (!jj || !teks(h.judul, 80)) return null;
  const waktu = (a) => (Array.isArray(a) && a.length === 2 && isFinite(+a[0]) && isFinite(+a[1]) && +a[0] >= 0 && +a[1] > +a[0] && +a[1] <= 7200 ? [Math.round(+a[0] * 100) / 100, Math.round(+a[1] * 100) / 100] : null);
  const baris = (Array.isArray(h.baris) ? h.baris : []).slice(0, 60).map((b) => { const w = waktu(b && b.a); return { p: b && b.p === "B" ? "B" : "A", t: teks(b && b.t, 400), ...(w ? { a: w } : {}) }; }).filter((b) => /[\u0600-\u06FF]/.test(b.t));
  if (baris.length < 2 || !baris.some((b) => b.p === "A") || !baris.some((b) => b.p === "B")) return null;
  return {
    id: /^[A-Za-z0-9_-]{4,40}$/.test(String(h.id || "")) ? String(h.id) : "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    jj, kelas: (Array.isArray(h.kelas) ? h.kelas : []).map((k) => Math.round(+k)).filter((k) => k >= 1 && k <= 12).slice(0, 12),
    judul: teks(h.judul, 80), sumber: teks(h.sumber, 80), peran: { A: teks(h.peran && h.peran.A, 30) || "A", B: teks(h.peran && h.peran.B, 30) || "B" }, baris,
    untuk: ["Pa", "Pi"].includes(h.untuk) ? h.untuk : "", // Pa = hanya santri putra (suara laki-laki), Pi = hanya putri, "" = semua
    audio: /^https:\/\/[^\s"<>]{8,500}$/.test(String(h.audio || "")) ? String(h.audio) : "", // rekaman percakapan; potongan per baris di baris[i].a = [mulai, selesai] detik
    // penanda urutan buku (mis. ABY Jilid 1 · Wahdah 2 · Hiwar 3) & tema suasana latar di layar santri
    jilid: _bil(h.jilid, 20), wahdah: _bil(h.wahdah, 60), no: _bil(h.no, 40), tema: /^[a-z]{2,12}$/.test(String(h.tema || "")) ? String(h.tema) : "",
  };
}
