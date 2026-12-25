// ============================================================
//  OLIMPIADE MATEMATIKA DARI POLA (dipakai functions/_akademik.js) — hemat Supabase
//  Soal dibuat saat diminta dari pola (functions/_pola-*.js), tidak ada bank soal yang diunduh.
//  • id soal = "sd1-<pertemuan><D|S|T><nomor pola>-<benih>", mis. "sd1-35T0-k3x9a2qf". Soal yang sama selalu bisa dibuat ulang dari id-nya.
//  • Isi soal bergantung pada kode rahasia server, jadi kunci tidak bisa dihitung dari id walau kode ini terbuka di GitHub.
//  • Catatan santri (functions/_akademik.js) lh: { "sd1:<pertemuan>": "<4 huruf per soal>" } = tanda soal yang sudah pernah tampil → tidak muncul lagi.
//  Menambah level baru: buat functions/_pola-xx.js lalu daftarkan di PAKET.
// ============================================================
import { benih, kocok } from "./_bank.js";
import { acak, pec, des } from "./_pola-alat.js";
import { POLA as SD1 } from "./_pola-sd1.js";
import { POLA as SMP1 } from "./_pola-smp1.js";
import { POLA as SMA1 } from "./_pola-sma1.js";

const TOPIK_SD1 = ["Bilangan asli, cacah, dan bulat", "Nilai tempat", "Urutan dan garis bilangan", "Bilangan ganjil dan genap", "Penjumlahan dan pengurangan", "Perkalian dan pembagian", "Urutan operasi hitung", "Sifat operasi hitung", "Arti pecahan dan pecahan senilai", "Membandingkan pecahan", "Tambah dan kurang pecahan", "Bilangan desimal", "Faktor dan kelipatan", "Bilangan prima dan komposit", "FPB dan KPK", "Soal cerita FPB dan KPK", "Pola bertambah dan berkurang", "Pola kali, bagi, dan campuran", "Pola gambar", "Aturan pola", "Simbol dan variabel", "Kalimat matematika", "Persamaan sederhana", "Soal cerita aljabar", "Garis dan sudut", "Segitiga dan segiempat", "Lingkaran dan simetri", "Kubus dan balok", "Satuan dan konversi", "Keliling dan luas", "Volume", "Bangun gabungan", "Pernyataan dan kesimpulan", "Pengelompokan dan urutan", "Teka-teki logika", "Bekerja mundur dan membagi kasus", "Mengumpulkan data", "Tabel dan diagram", "Rata-rata, median, dan modus", "Masalah berdasarkan tabel", "Memahami soal", "Membuat gambar dan tabel", "Kasus kecil dan pola", "Menggabungkan strategi"];
const MODUL_SD1 = ["Bilangan dan nilai tempat", "Operasi hitung", "Pecahan dan desimal", "Faktor, prima, FPB, dan KPK", "Pola bilangan", "Pengantar aljabar", "Sudut dan bangun", "Pengukuran, luas, dan volume", "Logika", "Data dan statistika", "Strategi pemecahan masalah"];
const TOPIK_SMP1 = ["Himpunan dan operasinya", "Bilangan bulat dan rasional", "Bilangan irasional dan real", "Banyak anggota gabungan", "Sifat pangkat", "Pangkat nol, negatif, notasi ilmiah", "Bentuk akar", "Membandingkan pangkat dan akar", "Bilangan prima dan faktorisasi", "Banyak faktor", "FPB, KPK, dan Euclid", "Ciri habis dibagi", "Perbandingan senilai", "Perbandingan berbalik nilai", "Skala, persen, dan campuran", "Kecepatan dan kerja bersama", "Bentuk aljabar", "Perkalian bentuk aljabar", "Pecahan aljabar", "Cerita menjadi bentuk aljabar", "Persamaan linear satu variabel", "Persamaan memuat pecahan", "Umur, uang, dan gerak", "Persamaan nilai mutlak", "Pertidaksamaan linear", "Masalah batas nilai", "Relasi dan fungsi", "Koordinat dan fungsi linear", "Sudut pada garis sejajar", "Segitiga", "Segiempat dan segi banyak", "Teorema Pythagoras", "Keliling dan luas", "Lingkaran", "Prisma, tabung, dan limas", "Kerucut, bola, dan gabungan", "Pola bilangan dan gambar", "Barisan aritmetika", "Barisan geometri", "Barisan sehari-hari", "Pernyataan dan ingkaran", "Contoh dan kontra-contoh", "Rata-rata, median, dan diagram", "Pencacahan dan peluang"];
const MODUL_SMP1 = ["Himpunan dan sistem bilangan", "Pangkat dan akar", "Faktor, FPB, dan KPK", "Perbandingan", "Bentuk aljabar", "Persamaan linear satu variabel", "Pertidaksamaan dan fungsi", "Sudut, segitiga, dan segiempat", "Luas dan volume", "Pola, barisan, dan deret", "Logika, data, dan peluang"];
const TOPIK_SMA1 = ["Himpunan dan De Morgan", "Ingkaran, kontraposisi, kuantor", "Bukti langsung dan kontradiksi", "Rasional, irasional, nilai mutlak", "Sifat keterbagian", "Bilangan prima dan faktorisasi", "FPB, KPK, dan Euclid", "Banyak dan jumlah faktor", "Identitas kuadrat dan kubik", "Faktorisasi aⁿ − bⁿ dan aⁿ + bⁿ", "Melengkapkan kuadrat", "Pecahan aljabar dan bentuk akar", "Persamaan kuadrat", "Jumlah dan hasil kali akar", "Persamaan pecahan, akar, mutlak", "Sistem persamaan", "Daerah asal dan daerah hasil", "Komposisi dan fungsi berulang", "Injektif, surjektif, dan invers", "Eksponen dan logaritma", "Pembagian polinomial", "Teorema sisa dan faktor", "Akar rasional", "Kesamaan polinomial", "Pertidaksamaan", "Kuadrat tidak pernah negatif", "AM-GM dua bilangan", "Nilai terbesar dan terkecil", "Barisan aritmetika dan geometri", "Deret teleskopik dan sigma", "Induksi matematika", "Mencari pola", "Kekongruenan dan kesebangunan", "Perbandingan luas", "Sudut pada lingkaran", "Tali busur dan garis singgung", "Identitas trigonometri", "Aturan sinus dan cosinus", "Jumlah dan selisih sudut", "Persamaan trigonometri", "Penjumlahan dan perkalian", "Permutasi", "Kombinasi dan segitiga Pascal", "Komplemen dan peluang"];
const MODUL_SMA1 = ["Himpunan, logika, dan bilangan real", "Keterbagian", "Identitas dan faktorisasi", "Persamaan dan sistem", "Fungsi", "Polinomial dasar", "Pertidaksamaan", "Barisan, deret, dan induksi", "Geometri bidang", "Trigonometri", "Pencacahan dan peluang"];
const PAKET = {
  sd1: { jj: "A", lv: 1, pola: SD1, topik: TOPIK_SD1, modul: MODUL_SD1 },
  smp1: { jj: "B", lv: 1, pola: SMP1, topik: TOPIK_SMP1, modul: MODUL_SMP1 },
  sma1: { jj: "C", lv: 1, pola: SMA1, topik: TOPIK_SMA1, modul: MODUL_SMA1 },
};
const SUSUN = "DDDDSSSSTT", LV = { D: 1, S: 2, T: 3 }; // 10 soal: 4 dasar · 4 sedang · 2 tantangan
const BATAS = 1200; // paling banyak 300 tanda soal per pertemuan
export const kodeOlim = (jj, lv) => Object.keys(PAKET).find((k) => PAKET[k].jj === jj && PAKET[k].lv === lv) || "";
// daftar materi untuk menu santri; n = banyak soal yang sudah dilihat per pertemuan
export const materiOlim = (jj, lihat) => Object.fromEntries(Object.entries(PAKET).filter(([, v]) => v.jj === jj).map(([k, v]) => [v.lv, { modul: v.modul, topik: v.topik, n: v.topik.map((_, i) => String((lihat || {})[k + ":" + (i + 1)] || "").length / 4) }]));

const polos = (t) => String(t).replace(/[«»]/g, "");
const inti = (x) => x.q.replace(/«[^»]*»/g, "«»") + (x.khas ? "#" + [x.a, ...x.o].map(String).sort().join("#") : ""); // soal yang hanya beda nama dianggap sama
const kunciIsian = (a) => {
  const t = String(a).replace(/−/g, "-");
  if (/^\d\d\.\d\d$/.test(t)) return [...new Set([t, t.replace(/^0/, ""), t.replace(".", ":"), t.replace(".", ":").replace(/^0/, "")])].join("|");
  return /^-?\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") + "|" + t : t;
};
// soal "ubah bentuk" sudah memuat nilai jawabannya, jadi harus pilihan ganda
const pengecoh = (a, r) => {
  if (a.includes("/")) { const [n, d] = a.split("/").map(Number), c = [[d, n], [n + 1, d], [n, d + 1], [n + 1, d + 1], [n, 2 * d], [n + 2, d]].filter(([x, y]) => Math.abs(x / y - n / d) > 1e-9).map(([x, y]) => pec(x, y)); return r.n([...new Set(c)].filter((x) => x !== a), 3); }
  const v = Math.round(+a.replace(",", ".") * 100); return r.n([...new Set([v * 10, v + 10, v + 5, v + 25, Math.round(v / 10), 2 * v].filter((x) => x > 0 && x !== v).map((x) => des(x)))], 3);
};
const HRF = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const tanda = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return HRF[h & 63] + HRF[(h >>> 6) & 63] + HRF[(h >>> 12) & 63] + HRF[(h >>> 18) & 63]; };
const ID = /^([a-z]+\d)-(\d{1,2})([DST])(\d)-([a-z0-9]{8})$/;

async function pengacak(rahasia) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode("olim:" + rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return async (id) => [...new Uint8Array(await crypto.subtle.sign("HMAC", k, e.encode(id)))].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function buat(kunci, id) {
  const m = ID.exec(id), P = m && PAKET[m[1]], f = P && (P.pola[m[2] + m[3]] || [])[+m[4]]; if (!f) return null;
  const dasar = await kunci(id);
  for (let t = 0; t < 1500; t++) {
    const r = acak(dasar + "-" + t), x = f(r); if (!x || (x.c !== undefined && String(x.c) !== String(x.a))) continue; // dua cara hitung harus sama
    const a = String(x.a); let o = x.o ? x.o.map(String) : null;
    if (!o && /^Tulis (\d+\/\d+|[\d,]+) (dalam|sebagai)/.test(x.q)) o = pengecoh(a, r);
    const opsi = o ? r.s([a, ...o]) : []; if (new Set(opsi).size !== opsi.length) continue;
    return { tanda: tanda(inti(x)), soal: { id, mapel: "Matematika", topik: P.topik[+m[2] - 1], lv: LV[m[3]], tanya: polos(x.q), teks: "", opsi: opsi.map(polos), kunci: o ? opsi.indexOf(a) : kunciIsian(a), bahas: polos(x.b), gambar: "", gaya: "olim", olv: P.lv, ...(o ? {} : { jenis: "isian" }) } };
  }
  return null;
}
// 10 soal baru yang belum pernah dilihat. pt = nomor pertemuan (0 = campur semua). → { soal, lihat (bagian yang perlu disimpan) }
export async function paketOlim(rahasia, kode, pt, lihat, benihS) {
  const P = PAKET[kode], kunci = await pengacak(rahasia), rnd = benih(benihS), soal = [], baru = {}, dipakai = new Set();
  const acakPt = kocok(rnd, P.topik.map((_, i) => i + 1));
  const giliran = {}; // tiap pola dapat giliran, supaya satu paket tidak berisi satu bentuk soal saja
  for (let i = 0; i < SUSUN.length; i++) {
    const p = pt || acakPt[i], lv = SUSUN[i], g = p + lv, k = kode + ":" + p, lama = baru[k] != null ? baru[k] : String((lihat || {})[k] || "");
    const sudah = new Set(lama.match(/.{4}/g) || []); let dapat = null, cadangan = null;
    giliran[g] = giliran[g] || kocok(rnd, P.pola[g].map((_, n) => n)); const G = giliran[g];
    for (let c = 0; c < 24 && !dapat; c++) {
      const n = G.shift(); G.push(n);
      const bn = Array.from({ length: 8 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(rnd() * 36)]).join("");
      const h = await buat(kunci, `${kode}-${g}${n}-${bn}`); if (!h || dipakai.has(p + h.tanda)) continue;
      if (sudah.has(h.tanda)) cadangan = cadangan || h; else dapat = h;
    }
    dapat = dapat || cadangan; if (!dapat) continue; // cadangan hanya bila variasi pola benar-benar habis
    dipakai.add(p + dapat.tanda); soal.push(dapat.soal);
    if (!sudah.has(dapat.tanda)) baru[k] = (lama + dapat.tanda).slice(-BATAS);
  }
  return { soal, lihat: baru };
}
export const idOlim = (id) => { const m = ID.exec(String(id || "")); return m && PAKET[m[1]] ? { kode: m[1], lv: PAKET[m[1]].lv } : null; };
// catatan "sudah tampil" ditambah soal yang baru selesai dikerjakan
export async function tandaBaru(rahasia, ids, lihat) {
  const kunci = await pengacak(rahasia), baru = { ...(lihat || {}) };
  for (const id of ids) { const h = idOlim(id) ? await buat(kunci, id) : null; if (!h) continue; const k = id.replace(/^(\w+)-(\d+).*$/, "$1:$2"), lama = String(baru[k] || ""); if (!(lama.match(/.{4}/g) || []).includes(h.tanda)) baru[k] = (lama + h.tanda).slice(-BATAS); }
  return baru;
}
// membuat ulang soal dari id (Ulang Soal Salah & penilaian ujian)
export async function soalDariId(rahasia, ids) {
  const s = (ids || []).filter((i) => ID.test(i)); if (!s.length) return [];
  const kunci = await pengacak(rahasia); return (await Promise.all(s.map((i) => buat(kunci, i)))).filter(Boolean).map((h) => h.soal);
}
