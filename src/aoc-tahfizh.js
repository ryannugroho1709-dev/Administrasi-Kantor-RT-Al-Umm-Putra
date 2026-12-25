// ============================================================
//  AOC · BANK SOAL TAHFIZH STANDAR LOMBA (dimuat setelah src/champions-admin.js)
//  1. Pemeriksa soal: setiap soal dari chBuatTahfizh diperiksa terhadap SELURUH mushaf (30 juz). Soal yang punya lebih dari satu
//     jawaban benar (ayat berulang, ayat pembuka sama, potongan yang ada di banyak ayat) dibuang dan dibuat ulang.
//  2. Jenis soal dibagi merata per babak, soal tidak kembar antar babak, dan tiap babak punya 3 soal cadangan (nomor 91–93).
//  3. Naskah juri (soal + kunci + rujukan + kolom tinjauan) dan daftar cek kesiapan lomba.
//  4. Panel juri di Panggung MC: Batalkan Soal, Pakai Soal Cadangan, dan Pengawasan Online (keluar halaman, diskualifikasi).
//  5. Panel lomba hanya untuk admin dan guru yang tercatat di tab Panitia (dijaga server).  6. Soal Bahasa Arab dari Bank Soal OBA.
//  "Kata Ditukar" menampilkan ayat yang sengaja diubah, jadi hanya dipakai bila panitia mencentangnya sendiri.
// ============================================================
const AT = { penuh: null, muat: null, teks: new Set(), ayat: new Set(), hitung: {} };
const AT_CAD = [90, 91, 92]; // kunci soal cadangan: "<babak>-90" … "<babak>-92"
const atN = (t) => chNorm(String(t).replace(/[\uFEFF\u200B-\u200F۩۞]/g, "")).replace(/[^\u0621-\u064A ]/g, " ").replace(/\s+/g, " ").trim();
async function atMushaf() {
  if (AT.penuh) return AT.penuh;
  return (AT.muat ||= (async () => {
    const semua = await Promise.all(Array.from({ length: 30 }, (_, i) => fetch(`assets/quran/juz-${i + 1}.json`).then((r) => { if (!r.ok) throw new Error("Mushaf juz " + (i + 1) + " gagal dimuat"); return r.json(); })));
    AT.penuh = semua.flatMap((d, i) => d.map((x) => ({ id: x[0], s: x[1], a: x[2], h: x[4], j: i + 1, n: atN(x[3]) }))).sort((a, b) => a.id - b.id);
    AT.urut = new Map(AT.penuh.map((x, i) => [x.id, i]));
    return AT.penuh;
  })().catch((e) => { AT.muat = null; throw e; }));
}
const atAwal = (teks, potongan) => teks === potongan || teks.startsWith(potongan + " ");
// alasan soal ditolak ("" = lolos)
function atPeriksa(s) {
  const Q = AT.penuh, i = AT.urut.get(parseInt(s._id, 10)), a = Q[i]; if (!a) return "ayat tidak dikenal";
  const kunci = s.opsi[s.benar], o = s.opsi.map(atN), kn = o[s.benar], salah = s.opsi.filter((_, k) => k !== s.benar), salahN = o.filter((_, k) => k !== s.benar), t = atN(s.teks), arab = chAR(kunci);
  if (t === Q[0].n || kn === Q[0].n) return "basmalah tidak dijadikan soal"; // tampil di awal hampir semua surah
  if (new Set(s.opsi).size !== s.opsi.length) return "pilihan kembar";
  if (arab) for (let x = 0; x < o.length; x++) { if (!o[x]) return "pilihan kosong"; for (let y = 0; y < o.length; y++) if (x !== y && atAwal(o[x], o[y])) return "pilihan hampir sama"; }
  const geser = { sambung: 1, loncat: 2, sebelum: -1, mundur: -2 }[s.jenis];
  if (geser) {
    const ujung = /^…/.test(s.teks), cocok = Q.map((x, k) => k).filter((k) => (ujung ? Q[k].n === t || Q[k].n.endsWith(" " + t) : atAwal(Q[k].n, t)));
    const sah = cocok.map((k) => (Q[k + geser] && Q[k + geser].s === Q[k].s ? Q[k + geser].n : null)).filter(Boolean);
    if (!sah.some((n) => atAwal(n, kn))) return "kunci tidak cocok dengan mushaf";
    return salahN.some((x) => sah.some((n) => atAwal(n, x))) ? "ada dua jawaban benar" : new Set(sah.map((n) => n.split(" ").slice(0, 5).join(" "))).size > 1 ? "ayat berulang, lanjutannya lebih dari satu" : "";
  }
  if (s.jenis === "surah" || s.jenis === "awalSurah") {
    const sah = new Set(Q.filter((x) => (s.jenis === "awalSurah" ? x.a === 1 && x.n === t : atAwal(x.n, t))).map((x) => chNmSurah(x.s)));
    if (!sah.has(kunci)) return "kunci tidak cocok dengan mushaf";
    return sah.size > 1 ? "ayat ini ada di beberapa surah" : "";
  }
  if (s.jenis === "kataHilang") { const isi = (w) => atN(s.teks.replace("……", " " + w + " ")); if (isi(kunci) !== a.n) return "kunci tidak cocok dengan mushaf"; return salah.some((w) => { const n = isi(w); return Q.some((x) => x.n === n || (" " + x.n + " ").includes(" " + n + " ")); }) ? "pilihan lain juga membentuk ayat" : ""; }
  if (s.jenis === "kataTukar") return Q.some((x) => (" " + x.n + " ").includes(" " + t + " ")) ? "hasil tukar masih ayat yang benar" : "";
  if (s.jenis === "nomor") { const sah = Q.filter((x) => x.s === a.s && atAwal(x.n, t)); return sah.length !== 1 || String(sah[0].a) !== kunci ? "ayat berulang dalam surah" : ""; }
  if (s.jenis === "halaman") { const sah = new Set(Q.filter((x) => atAwal(x.n, t)).map((x) => "Halaman " + x.h)); return sah.size !== 1 || !sah.has(kunci) ? "ayat ada di beberapa halaman" : ""; }
  if (s.jenis === "hitung" && t) { const sah = new Set(Q.filter((x) => atAwal(x.n, t)).map((x) => "Juz " + x.j)); return sah.size !== 1 || !sah.has(kunci) ? "ayat ada di beberapa juz" : ""; }
  if (s.jenis === "potongan") return Q.filter((x) => (" " + x.n + " ").includes(" " + t + " ")).length !== 1 ? "potongan ada di beberapa ayat" : "";
  if (s.jenis === "mutasyabihat" || s.jenis === "akhirSurah") return salahN.some((x) => atAwal(a.n, x)) ? "ada dua jawaban benar" : "";
  if (s.jenis === "urutan") { const b = s.teks.split("\n").map((x) => atN(x.replace(/^\(\d\)/, ""))); return new Set(b).size !== b.length || b.some((x, k) => b.some((y, m) => k !== m && atAwal(x, y))) ? "potongan ayat sama" : ""; }
  return "";
}
const _atBuatAsli = chBuatTahfizh;
chBuatTahfizh = function (ay, pakai, lv = 2, boleh, fokusJuz) {
  if (!AT.penuh) return _atBuatAsli(ay, pakai, lv, boleh, fokusJuz);
  lv = Math.max(1, Math.min(6, lv || 2));
  const cocok = Object.keys(CH_JENIS).filter((k) => CH_JENIS[k][1] <= lv && CH_JENIS[k][2] >= lv && (boleh && boleh.length ? boleh.includes(k) : k !== "kataTukar"));
  const urut = chAcak(cocok.length ? cocok : ["sambung"]).sort((a, b) => (AT.hitung[a] || 0) - (AT.hitung[b] || 0)); // jenis yang paling jarang dipakai didahulukan
  for (const longgar of [false, true]) for (const jenis of urut) for (let c = 0; c < 12; c++) {
    const coba = new Set(pakai), s = _atBuatAsli(ay, coba, lv, [jenis], fokusJuz); if (!s || s.jenis !== jenis) break;
    const id = parseInt(s._id, 10), tanda = atN(s.teks) || s.tanya;
    if (AT.teks.has(tanda) || (!longgar && AT.ayat.has(id)) || atPeriksa(s)) continue;
    coba.forEach((x) => pakai.add(x)); AT.teks.add(tanda); AT.ayat.add(id); AT.hitung[jenis] = (AT.hitung[jenis] || 0) + 1;
    return s;
  }
  return null;
};
const _atSusunAsli = chSusun;
chSusun = async function (l, daftar, soalLama) {
  if (l.kat === "tahfizh") {
    await atMushaf();
    const diganti = new Set(daftar.map((x) => x.join("-"))), tetap = Object.entries((CH.d && CH.d.soal) || {}).filter(([k, s]) => s && !diganti.has(k)).map(([, s]) => s);
    AT.teks = new Set(tetap.map((s) => atN(s.teks) || s.tanya)); AT.ayat = new Set(); AT.hitung = {};
  }
  const isi = await _atSusunAsli(l, daftar, soalLama), kurang = daftar.length - Object.keys(isi).length;
  if (kurang > 0) toast(`${kurang} soal tidak bisa dibuat dari bahan ini. Tambah juz, jenis soal, atau turunkan level.`, "error");
  return isi;
};
const atJmlCadangan = () => AT_CAD;
const atSlot = (l, bi) => [...Array.from({ length: l.babak[bi].n }, (_, k) => [bi, k]), ...atJmlCadangan(l).map((k) => [bi, k])];
chSiapkanSemua = async function () {
  const l = CH.lomba[CH.lid], ada = Object.values(CH.d.soal || {}).filter(Boolean).length;
  if (ada && !(await konfirmasiTema("Semua soal yang sudah disiapkan (termasuk cadangan) akan diganti dengan soal baru. Naskah juri yang sudah dicetak tidak berlaku lagi.", { judul: "Siapkan Ulang Soal", ikon: "⚙️", teksYa: "Ya, Ganti Semua" }))) return;
  toast("Menyusun dan memeriksa soal terhadap mushaf…");
  try { const isi = await chSusun(l, l.babak.flatMap((_, bi) => atSlot(l, bi)), {}); await chSimpanSoal(isi, `${Object.keys(isi).length} soal siap, termasuk cadangan`); } catch (e) { toast(e.message, "error"); }
};
chSiapkanBabak = async function (bi) {
  const l = CH.lomba[CH.lid];
  try { const isi = await chSusun(l, atSlot(l, bi), {}); await chSimpanSoal(isi, `Soal ${l.babak[bi].nama} dan cadangannya diacak ulang`); } catch (e) { toast(e.message, "error"); }
};

// ── Tab Soal: kesiapan lomba, naskah juri ──
const atPeserta = () => Object.values((CH.d && CH.d.peserta) || {}).filter(Boolean);
function atKesiapan(l) {
  const s = CH.d.soal || {}, n = atPeserta().length, total = l.babak.reduce((t, b) => t + b.n, 0), siap = l.babak.reduce((t, b, bi) => t + Array.from({ length: b.n }, (_, k) => s[bi + "-" + k]).filter(Boolean).length, 0);
  const cad = l.babak.filter((_, bi) => AT_CAD.some((k) => s[bi + "-" + k])).length, pan = typeof chPanitiaBaca === "function" ? chPanitiaBaca(l) : [], peran = (r) => pan.filter(([p, nm]) => new RegExp(r, "i").test(p) && nm).length;
  const menit = Math.round(l.babak.reduce((t, b) => t + b.n * (b.waktu + 25) + 120, 0) / 60), minta = Math.round((n * menit * 60) / 9 + menit * 60 * 2 + (n * menit) / 2.5 + n * total);
  const lolosAneh = l.babak.some((b, i) => i < l.babak.length - 1 && (!b.lolos || (i && b.lolos >= l.babak[i - 1].lolos)));
  return [
    [siap === total, `Soal utama ${siap} dari ${total}`, "Tekan Siapkan Semua Soal"],
    [cad === l.babak.length, `Soal cadangan di ${cad} dari ${l.babak.length} babak`, "Cadangan ikut dibuat saat menyiapkan soal"],
    [n >= 3, `${n} peserta terdaftar`, "Minimal 3 peserta untuk podium"],
    [!lolosAneh, "Jumlah lolos tiap babak mengecil", "Isi jumlah lolos tiap babak, makin sedikit ke babak akhir"],
    [!!l.mulai, "Jadwal lomba terisi", "Lengkapi lewat tombol Ubah"],
    [peran("juri") >= 3, `${peran("juri")} juri tercatat`, "Lomba antarsekolah sebaiknya memakai minimal 3 juri (jumlah ganjil)"],
    [peran("mc") >= 1 && peran("operator") >= 1, "MC dan operator layar tercatat", "Isi di tab Panitia"],
    [minta < 60000, `Perkiraan ${minta.toLocaleString("id-ID")} permintaan server (${menit} menit)`, "Terlalu dekat dengan jatah gratis Cloudflare (100.000 per hari untuk seluruh aplikasi). Bagi peserta menjadi beberapa gelombang di hari berbeda"],
  ];
}
const _atSoalAsli = chSoal;
chSoal = function () {
  _atSoalAsli();
  const w = qs("ch-tab-isi"), l = CH.lomba[CH.lid]; if (!w || !l) return;
  const cek = atKesiapan(l), ok = cek.filter((x) => x[0]).length, tahfizh = l.kat === "tahfizh";
  const cad = l.babak.map((b, bi) => [b, AT_CAD.map((k) => [k, (CH.d.soal || {})[bi + "-" + k]]).filter((x) => x[1]), bi]).filter((x) => x[1].length);
  const el = document.createElement("div");
  el.innerHTML = `<div class="card"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="font-size:26px">🏟️</span><div style="flex:1;min-width:200px"><b style="font-size:16px">Kesiapan Lomba: ${ok} dari ${cek.length}</b><small style="display:block;color:var(--text-secondary)">${tahfizh ? "Setiap soal diperiksa terhadap 30 juz mushaf supaya hanya punya satu jawaban benar." : "Pastikan semua butir hijau sebelum hari lomba."}</small></div></div>
      <div style="height:9px;border-radius:99px;background:rgba(100,116,139,.18);overflow:hidden;margin:10px 0"><i style="display:block;height:100%;width:${(100 * ok) / cek.length}%;border-radius:99px;background:linear-gradient(90deg,#34d399,#059669)"></i></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px">${cek.map(([b, n, k]) => `<div style="display:flex;gap:9px;align-items:flex-start;padding:9px 11px;border-radius:12px;background:${b ? "rgba(5,150,105,.1)" : "rgba(217,119,6,.12)"}"><span>${b ? "✅" : "⚠️"}</span><div style="font-size:13px"><b>${chE(n)}</b>${b ? "" : `<small style="display:block;color:var(--text-secondary)">${chE(k)}</small>`}</div></div>`).join("")}</div>
      <label style="display:flex;gap:9px;align-items:flex-start;margin-top:12px;font-size:13px;cursor:pointer"><input type="checkbox" ${l.tanpaBonus ? "checked" : ""} onchange="atBonus(this)" style="margin-top:3px"><span><b>Nilai tanpa bonus kecepatan</b><small style="display:block;color:var(--text-secondary)">Benar selalu 100. Disarankan bila peserta memakai jaringan internet berbeda. Nilai sama tetap diurutkan dari waktu menjawab.</small></span></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-accent btn-sm" onclick="atNaskah()">🖨️ Naskah Soal untuk Juri</button></div></div>`;
  w.prepend(...el.children);
  if (cad.length) w.insertAdjacentHTML("beforeend", `<div class="card"><b>🛟 Soal Cadangan</b><small style="display:block;color:var(--text-secondary);margin-bottom:8px">Dipakai bila juri membatalkan soal. Tombolnya ada di Panggung MC.</small>${cad.map(([b, d, bi]) => d.map(([k, q], i) => `<div class="ch-soal"><div class="ch-soal-k"><b>${chE(b.nama)} · Cadangan ${i + 1}.</b> ${chE(q.tanya)}</div>${q.teks ? `<div class="${chAR(q.teks) ? "ch-ar" : "ch-teks"}" dir="auto">${chE(q.teks)}</div>` : ""}<div class="ch-opsi">${q.opsi.map((o, x) => `<span class="${x === q.benar ? "benar" : ""}"><b>${"ABCDEF"[x]}</b><i class="${chAR(o) ? "ar" : ""}" dir="auto">${chE(o)}</i></span>`).join("")}</div><button class="btn btn-outline btn-sm" onclick="chGantiSoal(${bi},${k})">Ganti Soal Ini</button></div>`).join("")).join("")}</div>`);
};
async function atBonus(el) {
  const l = CH.lomba[CH.lid], mati = el.checked, A1 = "Jawaban benar bernilai 100 ditambah bonus kecepatan sampai 50.", A2 = "Jawaban benar bernilai 100, tanpa bonus kecepatan.";
  el.disabled = true;
  try { const d = await chApi("POST", { aksi: "simpanLomba", lid: CH.lid, lomba: { ...l, tanpaBonus: mati, aturan: mati ? String(l.aturan || "").replace(A1, A2) : String(l.aturan || "").replace(A2, A1) } }); CH.lomba[d.lid] = d.lomba; toast("Aturan nilai tersimpan", "success"); }
  catch (e) { el.checked = !mati; toast(e.message, "error"); }
  el.disabled = false;
}

// ── cetak ──
function atCetak(judul, isi) {
  const w = window.open("", "_blank"); if (!w) return toast("Izinkan jendela baru untuk mencetak", "error");
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${chE(judul)}</title><style>@page{size:A4;margin:14mm}body{font:12px/1.5 "Segoe UI",Arial,sans-serif;color:#111;margin:16px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px;padding:5px 10px;background:#e8eefb;border-left:5px solid #1546a8}.r{color:#b91c1c;font-weight:700}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px;vertical-align:top;text-align:left}tr{break-inside:avoid}.ar{font-family:"Amiri Quran",Amiri,"Traditional Arabic",serif;font-size:19px;line-height:2;direction:rtl;text-align:right;white-space:pre-line}.o{display:inline-block;margin:2px 14px 2px 0}.o .ar{display:inline;font-size:17px}.k{font-weight:700;text-decoration:underline}.hal{break-after:page}.ttd{display:flex;gap:30px;margin-top:30px}.ttd div{flex:1;text-align:center;padding-bottom:60px;border-bottom:1px solid #111}@media print{button{display:none}}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&family=Amiri+Quran&display=swap"></head><body><button onclick="print()">Cetak / Simpan PDF</button>${isi}</body></html>`);
  w.document.close();
}
const atAr = (t) => (chAR(t) ? `<div class="ar">${chE(t)}</div>` : chE(t));
const atTtd = `<div class="ttd"><div>Juri 1</div><div>Juri 2</div><div>Juri 3</div></div>`;
function atNaskah() {
  const l = CH.lomba[CH.lid], s = CH.d.soal || {}; if (!Object.values(s).some(Boolean)) return toast("Siapkan soal dulu", "error");
  const baris = (q, no) => `<tr><td>${no}</td><td><b>${chE(q.infoUmum || (CH_JENIS[q.jenis] || [""])[0])}</b><br>${chE(q.tanya)}${q.teks ? atAr(q.teks) : ""}<div>${q.opsi.map((o, i) => `<span class="o ${i === q.benar ? "k" : ""}">${"ABCDEF"[i]}. ${chAR(o) ? `<span class="ar">${chE(o)}</span>` : chE(o)}</span>`).join("")}</div></td><td><b>${"ABCDEF"[q.benar]}</b><br>${chE(q.info || "")}</td><td>☐ Sah<br>☐ Ganti</td></tr>`;
  atCetak("Naskah Juri " + chJudul(l), `<h1>Naskah Soal untuk Dewan Juri</h1><div>${chE(chJudul(l))} · ${l.kat === "arab" ? "Bahasa Arab" : "Tahfizh Juz " + chTeksJuz(chJuzList(l))} · dicetak ${chTgl(new Date().toISOString().slice(0, 10))}</div><div class="r">RAHASIA. Berisi kunci jawaban, simpan dalam amplop tersegel sampai lomba selesai.</div>
    ${l.babak.map((b, bi) => { const u = Array.from({ length: b.n }, (_, k) => s[bi + "-" + k]), c = AT_CAD.map((k) => s[bi + "-" + k]).filter(Boolean); return `<h2>${chE(b.nama)} · ${b.n} soal · ${b.waktu} detik</h2><table><thead><tr><th style="width:26px">No</th><th>Soal dan Pilihan</th><th style="width:130px">Kunci dan Rujukan</th><th style="width:62px">Tinjauan</th></tr></thead><tbody>${u.map((q, k) => (q ? baris(q, k + 1) : `<tr><td>${k + 1}</td><td colspan="3" class="r">Belum disiapkan</td></tr>`)).join("")}${c.map((q, k) => baris(q, "C" + (k + 1))).join("")}</tbody></table>`; }).join("")}${atTtd}`);
}
// ── Panel juri di Panggung MC ──
const _atPanggungAsli = chPanggungGambar;
chPanggungGambar = function (halus) {
  _atPanggungAsli(halus);
  const kanan = document.querySelector("#ch-mc .op-right"); if (!kanan) return;
  const v = CH.live || {}, l = CH.lomba[CH.lid], s = CH.d.soal || {}, main = ["soal", "jawaban", "klasemen"].includes(v.fase) && v.k >= 0, k = v.b + "-" + v.k, dinilai = !!(v.butir || {})[k], batal = v.batal || [], nCad = AT_CAD.filter((x) => s[v.b + "-" + x]).length;
  const sudahBatal = main && !dinilai && v.fase === "klasemen";
  const h = `<h3>Keputusan Juri</h3><div class="op-ctrl"><button class="op-btn red" ${main && !sudahBatal && !CH.auto ? "" : "disabled"} onclick="atBatal()"><b>Batalkan Soal</b><small>Nilai soal ini dihapus</small><span class="ico">🚫</span></button><button class="op-btn" ${sudahBatal && nCad ? "" : "disabled"} onclick="atPakaiCadangan()"><b>Pakai Cadangan</b><small>Sisa ${nCad} di babak ini</small><span class="ico">🛟</span></button></div>${batal.length ? `<div class="riwayat">${batal.slice(-4).reverse().map((x) => `${chE((l.babak[x.b] || {}).nama || "")} soal ${x.k + 1} dibatalkan${x.ket ? ": " + chE(x.ket) : ""}${x.oleh ? " (" + chE(x.oleh) + ")" : ""}`).join("<br>")}</div>` : ""}`;
  let el = qs("op-juri"); if (!el) { el = document.createElement("div"); el.className = "card"; el.id = "op-juri"; kanan.prepend(el); }
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  atAwasGambar(kanan);
};
function atBatal() {
  const v = CH.live || {};
  openModal(`<div class="ch-mod"><div class="ch-mod-j"><small>KEPUTUSAN JURI</small><h3>Batalkan Soal ${v.k + 1}</h3></div><section class="ch-bag"><p style="font-size:13px;margin:0 0 10px">Nilai, waktu, dan nyawa semua peserta kembali seperti sebelum soal ini. Setelah itu soal cadangan bisa ditampilkan sebagai pengganti.</p><div class="ch-f"><label class="lebar">Alasan (tercatat)<input class="input" id="atb-ket" maxlength="80" placeholder="Contoh: teks di layar tidak terbaca"></label></div></section><div class="ch-form-aksi"><button class="btn btn-accent" style="margin-left:auto" onclick="atBatalYa()">Batalkan Soal</button></div></div>`);
}
async function atBatalYa() { const ket = qs("atb-ket").value.trim(); if (!ket) return toast("Isi alasan pembatalan", "error"); closeModal(); await chLangkah("batal", { ket }); }
async function atPakaiCadangan() { // cadangan mengisi nomor soal yang dibatalkan, jadi urutan babak tidak berubah
  const v = CH.live || {}, s = CH.d.soal || {}, c = AT_CAD.find((x) => s[v.b + "-" + x]); if (c == null) return;
  const isi = { [v.b + "-" + v.k]: s[v.b + "-" + c], [v.b + "-" + c]: null };
  try { await chApi("POST", { aksi: "simpanSoal", l: CH.lid, soal: isi }); CH.d.soal = { ...s, ...isi }; await chLangkah("soal", { k: v.k }); } catch (e) { toast(e.message, "error"); }
}

// ── PENGAWASAN ONLINE: siapa yang meninggalkan halaman lomba saat soal berjalan (dilaporkan HP peserta ke server) ──
const AW = { lid: "", t: 0, d: {} };
function atAwasGambar(kanan) {
  const v = CH.live || {}, jalan = ["soal", "jawaban", "klasemen", "gugur"].includes(v.fase);
  if (AW.lid !== CH.lid) Object.assign(AW, { lid: CH.lid, t: 0, d: {} });
  if (jalan && Date.now() - AW.t > 10000) { AW.t = Date.now(); const lid = CH.lid; chApi("GET", "b=awas&l=" + lid).then((d) => { if (AW.lid === lid) AW.d = d.awas || {}; }).catch(() => {}); }
  const aktif = new Set(v.aktif || []), dis = new Set(v.dis || []), daftar = Object.entries(AW.d).filter(([p, x]) => x && x.n && (v.nama || {})[p]).sort((a, b) => b[1].n - a[1].n || b[1].ms - a[1].ms);
  const boleh = v.fase === "jawaban" || v.fase === "klasemen";
  const h = `<h3>Pengawasan Online</h3>${daftar.length ? daftar.slice(0, 12).map(([p, x]) => `<div class="corr-row" style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span style="flex:1;min-width:0"><b>${chE(v.nama[p][0])}</b><small style="display:block;opacity:.75">Keluar ${x.n} kali${x.ms ? `, ${Math.round(x.ms / 1000)} detik` : ""}</small></span>${dis.has(p) ? `<span class="chip r">Diskualifikasi</span>` : aktif.has(p) ? `<button class="btn sm" ${boleh ? "" : "disabled"} onclick="atDis('${p}')">Diskualifikasi</button>` : `<span class="chip">Gugur</span>`}</div>`).join("") : `<p class="op-empty">Belum ada peserta yang keluar dari halaman lomba saat soal berjalan.</p>`}<div class="riwayat">Keluar halaman bisa juga karena telepon masuk atau baterai habis. Tanyakan dulu kepada peserta sebelum memutuskan.</div>`;
  let el = qs("op-awas"); if (!el) { el = document.createElement("div"); el.className = "card"; el.id = "op-awas"; qs("op-juri").after(el); }
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}
function atDis(pid) {
  openModal(`<div class="ch-mod"><div class="ch-mod-j"><small>KEPUTUSAN JURI</small><h3>Diskualifikasi ${chE(((CH.live.nama || {})[pid] || [""])[0])}</h3></div><section class="ch-bag"><p style="font-size:13px;margin:0 0 10px">Peserta langsung berhenti bertanding dan tidak ikut klasemen. Keputusan ini tidak bisa dikembalikan selama lomba berjalan.</p><div class="ch-f"><label class="lebar">Alasan (tercatat)<input class="input" id="atd-ket" maxlength="60" placeholder="Contoh: membuka aplikasi lain 5 kali"></label></div></section><div class="ch-form-aksi"><button class="btn btn-accent" style="margin-left:auto" onclick="atDisYa('${pid}')">Diskualifikasi</button></div></div>`);
}
async function atDisYa(pid) { const ket = qs("atd-ket").value.trim(); if (!ket) return toast("Isi alasan diskualifikasi", "error"); closeModal(); await chLangkah("diskualifikasi", { pid, ket }); }

// ── AKSES PANITIA: menu & panel hanya untuk admin dan guru yang namanya tercatat di tab Panitia (penjaga sebenarnya ada di server) ──
const _atApiAsli = chApi;
chApi = async function (cara, isi) { const d = await _atApiAsli(cara, isi); if (d && "admin" in d) CH.admin = !!d.admin; return d; };
const _atKunciAkses = () => "aoc:panitia:" + (STATE.guruId || "");
function atPanitiaSaya() { try { return JSON.parse(localStorage.getItem(_atKunciAkses()) || "{}"); } catch (e) { return {}; } }
if (typeof adaAksesModul === "function") {
  const _atModulAsli = adaAksesModul;
  adaAksesModul = function (k) { return k === "champions" ? isAdmin() || !!atPanitiaSaya().y : _atModulAsli(k); };
}
async function atCekPanitia() { // paling banyak sekali per 3 jam per HP guru
  if (!STATE.guruId || isAdmin() || typeof _arsipToken !== "function") return;
  const k = _atKunciAkses(), lama = atPanitiaSaya(); if (Date.now() - (lama.t || 0) < 3 * 3600e3 || AT.cekPan) return;
  AT.cekPan = true;
  try { if (!(await _arsipToken())) return; const d = await _atApiAsli("GET", "b=saya"); localStorage.setItem(k, JSON.stringify({ y: d.panitia ? 1 : 0, t: Date.now() })); if (!!d.panitia !== !!lama.y && typeof renderSidebar === "function") renderSidebar(); } catch (e) {} finally { AT.cekPan = false; }
}
setTimeout(atCekPanitia, 8000); setInterval(atCekPanitia, 60000);
const _atInitAsli = renderChampionsInit;
renderChampionsInit = async function () {
  CH.admin = isAdmin(); const p = _atInitAsli(), g = document.querySelector("#champions-root .lc-grid"); if (g && !CH.admin) g.style.display = "none"; // membuat lomba baru hanya admin
  await p;
};
const _atDaftarAsli = chDaftar;
chDaftar = function () { _atDaftarAsli(); if (!CH.admin && !Object.keys(CH.lomba).length) { const e = document.querySelector("#ch-isi .lc-kosong"); if (e) e.innerHTML = "Anda belum ditunjuk sebagai panitia lomba. Minta admin menambahkan nama Anda di tab <b>Panitia</b>."; } };
const _atPanitiaAsli = chPanitia, _atNm = (n) => String(n || "").split(",")[0].toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
chPanitia = function () {
  if (!CH.admin) { const b = chPanitiaBaca(CH.lomba[CH.lid]); qs("ch-tab-isi").innerHTML = `<div class="card"><b>👥 Panitia Lomba</b><small style="display:block;color:var(--text-secondary);margin-bottom:10px">Hanya admin yang bisa mengubah daftar ini.</small><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">${b.map(([p, n]) => `<div style="padding:10px 12px;border-radius:12px;background:rgba(5,150,105,.1)"><small style="color:var(--text-secondary)">${chE(p || "Panitia")}</small><b style="display:block">${chE(n)}</b></div>`).join("")}</div></div>`; return; }
  _atPanitiaAsli();
  const guru = new Set((typeof LOOKUP !== "undefined" && LOOKUP.guruAll ? LOOKUP.guruAll : []).filter((g) => g.status_aktif !== false).map((g) => _atNm(g.nama))), kartu = document.querySelector("#ch-tab-isi .card"); if (!kartu) return;
  const gambar = () => { const n = [...document.querySelectorAll(".chp-nama")].map((x) => x.value.trim()).filter(Boolean), ya = n.filter((x) => guru.has(_atNm(x))), bukan = n.filter((x) => !guru.has(_atNm(x))); qs("at-akses").innerHTML = `<b>🔐 Siapa yang bisa membuka panel lomba ini</b><div style="margin-top:4px">Admin${ya.length ? ", " + ya.map(chE).join(", ") : ""}. Guru lain tidak bisa melihat soal, kunci, atau kode peserta.</div>${bukan.length && guru.size ? `<div style="margin-top:4px;color:#d97706">Tidak ada di daftar guru, jadi hanya tampil di kredit: ${bukan.map(chE).join(", ")}</div>` : ""}`; };
  kartu.insertAdjacentHTML("afterbegin", `<div id="at-akses" style="padding:11px 13px;border-radius:12px;background:rgba(37,99,235,.1);font-size:13px;margin-bottom:12px"></div>`); gambar(); kartu.addEventListener("input", gambar);
};

// ── SOAL BAHASA ARAB: hanya dari Bank Soal OBA (bank umum + pack level 1–4). Bagian "U" (khusus ujian OBA) tidak dipakai. ──
//  Didahulukan soal yang ditandai 🏆 AOC dan TIDAK dipakai untuk latihan, supaya santri sendiri tidak diuntungkan karena sudah pernah mengerjakannya.
chBankArab = async function (l) {
  if (typeof bsApi !== "function") throw new Error("Bank Soal belum termuat. Muat ulang aplikasi.");
  const jj = [...new Set((l.sasaran || []).map((s) => (s.endsWith(":C") ? "C" : s.endsWith(":A") ? "A" : "B")))], d = await bsApi("GET", "b=bank"), kode = Object.keys(d.pack || {}).filter((k) => /^[ABC][1-9][1-4]$/.test(k) && jj.includes(k[0]) && (d.pack[k] || {}).n);
  const pack = await Promise.all(kode.map((k) => bsApi("GET", "b=pack&k=" + k).then((x) => [k[0], x.soal || {}])));
  const semua = [...jj.map((j) => [j, (d.bank || {})[j] || {}]), ...pack].flatMap(([j, isi]) => Object.values(isi).filter((s) => s && s.tanya && (!s.jenis || s.jenis === "pg") && /arab/i.test(s.mapel || "Bahasa Arab") && Array.isArray(s.opsi) && s.opsi.length >= 2 && s.opsi[s.kunci] != null)
    .map((s) => { const g = s.guna || {}; return { id: s.id, lv: j, d: Math.min(5, Math.max(1, +s.lv || 3)), p: g.aoc && !g.latihan ? 0 : g.aoc ? 1 : g.latihan ? 3 : 2, topik: s.topik, tanya: s.tanya, teks: s.teks || "", opsi: [s.opsi[s.kunci], ...s.opsi.filter((_, i) => i !== s.kunci)].slice(0, 4), info: s.bahas || "", gambar: s.gambar || "" }; }));
  if (!semua.length) throw new Error(`Bank Soal OBA untuk ${jj.map((j) => "Paket " + j).join(", ")} belum berisi soal Bahasa Arab. Isi dulu di menu Bank Soal.`);
  return semua;
};
chBuatArab = function (bank, pakai, bi, nb, lv) {
  const target = lv ? Math.min(5, lv) : nb > 1 ? 1 + Math.round((bi / (nb - 1)) * 3) : 2, nilai = (x) => Math.abs(x.d - target) * 2 + x.p;
  const x = chAcak(bank.filter((s) => !pakai.has(s.id))).sort((a, b) => nilai(a) - nilai(b))[0]; if (!x) return null; pakai.add(x.id);
  const opsi = chAcak(x.opsi);
  return { jenis: "arab", tanya: x.tanya, teks: x.teks, opsi, benar: opsi.indexOf(x.opsi[0]), info: x.info, infoUmum: x.topik, gambar: x.gambar, lv: lv || 0, _id: x.id };
};
