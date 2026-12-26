// ============================================================
//  NEGERI KATA — dunia bahasa Arab Penjaga Lentera (contoh, dibuka lewat negeri-kata.html)
//  Akar kata = tiga kristal huruf; wazan = cetakan; harakat akhir = cahaya. Dunia 3D-nya ada di src/negeri-mesin.js.
//  Tiga ruang: wazan (tempa kata) · akar (cari huruf asli) · irab (harakat akhir).
//  DAFTAR KATA MASIH DRAF: harus diperiksa guru Bahasa Arab. Tidak memuat ayat. Tidak menyimpan apa pun, tidak memanggil server.
// ============================================================
{
/* ══════════ Daftar kata (diuji lewat window.__nk) ══════════ */
const WAZAN = { "فَاعِل": "pelaku", "مَفْعُول": "yang dikenai", "مَفْعَل": "tempat", "مَفْعَلَة": "tempat", "فِعَالَة": "perbuatan atau bidang", "مُفَعِّل": "pelaku, dari fi'il فَعَّلَ", "تَفْعِيل": "perbuatan, dari fi'il فَعَّلَ", "مِفْعَال": "alat", "فَعَّال": "pelaku yang ahli atau sering", "فُعْلَة": "benda atau hal" };
const AKAR = [
  { h: "كتب", arti: "menulis", k: { "فَاعِل": ["كَاتِب", "penulis"], "مَفْعُول": ["مَكْتُوب", "yang ditulis"], "مَفْعَل": ["مَكْتَب", "kantor"], "مَفْعَلَة": ["مَكْتَبَة", "perpustakaan"], "فِعَالَة": ["كِتَابَة", "kegiatan menulis"] } },
  { h: "درس", arti: "belajar", k: { "فَاعِل": ["دَارِس", "pelajar"], "مَفْعُول": ["مَدْرُوس", "yang dipelajari"], "مَفْعَلَة": ["مَدْرَسَة", "sekolah"], "فِعَالَة": ["دِرَاسَة", "studi"], "مُفَعِّل": ["مُدَرِّس", "guru"] } },
  { h: "علم", arti: "mengetahui", k: { "فَاعِل": ["عَالِم", "orang berilmu"], "مَفْعُول": ["مَعْلُوم", "yang diketahui"], "مُفَعِّل": ["مُعَلِّم", "guru"], "تَفْعِيل": ["تَعْلِيم", "pengajaran"] } },
  { h: "صنع", arti: "membuat", k: { "فَاعِل": ["صَانِع", "pembuat"], "مَفْعُول": ["مَصْنُوع", "yang dibuat"], "مَفْعَل": ["مَصْنَع", "pabrik"], "فِعَالَة": ["صِنَاعَة", "industri"] } },
  { h: "زرع", arti: "menanam", k: { "فَاعِل": ["زَارِع", "penanam"], "مَفْعُول": ["مَزْرُوع", "yang ditanam"], "مَفْعَلَة": ["مَزْرَعَة", "ladang"], "فِعَالَة": ["زِرَاعَة", "pertanian"] } },
  { h: "طبخ", arti: "memasak", k: { "فَعَّال": ["طَبَّاخ", "juru masak"], "مَفْعُول": ["مَطْبُوخ", "yang dimasak"], "مَفْعَل": ["مَطْبَخ", "dapur"] } },
  { h: "فتح", arti: "membuka", k: { "فَاعِل": ["فَاتِح", "pembuka"], "مَفْعُول": ["مَفْتُوح", "yang dibuka"], "مِفْعَال": ["مِفْتَاح", "kunci"] } },
  { h: "لعب", arti: "bermain", k: { "فَاعِل": ["لَاعِب", "pemain"], "مَفْعَل": ["مَلْعَب", "lapangan"], "فُعْلَة": ["لُعْبَة", "permainan"] } },
];
const KATA = [ // w = wazan, h = huruf asli, d = kata dasar yang masih memuat huruf itu
  { t: "مَدْرُوس", w: "مَفْعُول", h: "درس", d: "دَرَسَ", arti: "yang dipelajari" }, { t: "مَكْتَبَة", w: "مَفْعَلَة", h: "كتب", d: "كَتَبَ", arti: "perpustakaan" },
  { t: "مُسْلِم", w: "مُفْعِل", h: "سلم", d: "سَلِمَ", arti: "orang Islam" }, { t: "مُجَاهِد", w: "مُفَاعِل", h: "جهد", d: "جَهَدَ", arti: "orang yang bersungguh-sungguh" },
  { t: "أَكْرَمَ", w: "أَفْعَلَ", h: "كرم", d: "كَرُمَ", arti: "memuliakan" }, { t: "اِجْتَهَدَ", w: "اِفْتَعَلَ", h: "جهد", d: "جَهَدَ", arti: "bersungguh-sungguh" },
  { t: "اِنْتَظَرَ", w: "اِفْتَعَلَ", h: "نظر", d: "نَظَرَ", arti: "menunggu" }, { t: "اِنْكَسَرَ", w: "اِنْفَعَلَ", h: "كسر", d: "كَسَرَ", arti: "pecah" },
  { t: "تَعَاوُن", w: "تَفَاعُل", h: "عون", d: "عَوْن", arti: "kerja sama" }, { t: "اِسْتَغْفَرَ", w: "اِسْتَفْعَلَ", h: "غفر", d: "غَفَرَ", arti: "memohon ampun" },
  { t: "مُسْتَقْبَل", w: "مُسْتَفْعَل", h: "قبل", d: "قَبِلَ", arti: "masa depan" }, { t: "اِسْتِغْفَار", w: "اِسْتِفْعَال", h: "غفر", d: "غَفَرَ", arti: "permohonan ampun" },
];
const HARAKAT = { u: { s: "\u064F", n: "dhammah", r: "marfu'", w: "#ffb224", nada: 659 }, a: { s: "\u064E", n: "fathah", r: "manshub", w: "#39bdf8", nada: 523 }, i: { s: "\u0650", n: "kasrah", r: "majrur", w: "#ff4f86", nada: 784 } };
const T_FAIL = "pelakunya (fa'il)", T_MAF = "yang dikenai perbuatan (maf'ul bih)", jar = (h) => `terletak sesudah huruf jar ${h}`;
const KALIMAT = [ // [kata tanpa harakat akhir, harakat, tugas]; tanpa harakat = sudah menyala dari awal
  { a: "Unta itu minum air.", k: [["شَرِبَ"], ["الْجَمَل", "u", T_FAIL], ["الْمَاء", "a", T_MAF]] },
  { a: "Siswa itu membaca buku.", k: [["قَرَأَ"], ["الطَّالِب", "u", T_FAIL], ["الْكِتَاب", "a", T_MAF]] },
  { a: "Anak itu pergi ke masjid.", k: [["ذَهَبَ"], ["الْوَلَد", "u", T_FAIL], ["إِلَى"], ["الْمَسْجِد", "i", jar("إِلَى")]] },
  { a: "Ustadz duduk di kantor.", k: [["جَلَسَ"], ["الْأُسْتَاذ", "u", T_FAIL], ["فِي"], ["الْمَكْتَب", "i", jar("فِي")]] },
  { a: "Buku siswa itu baru.", k: [["كِتَاب", "u", "pokok kalimat (mubtada')"], ["الطَّالِب", "i", "pemilik buku (mudhaf ilaih)"], ["جَدِيدٌ"]] },
  { a: "Sesungguhnya pelajaran itu mudah.", k: [["إِنَّ"], ["الدَّرْس", "a", "isim إِنَّ"], ["سَهْلٌ"]] },
  { a: "Rumah itu dahulu bersih.", k: [["كَانَ"], ["الْبَيْت", "u", "isim كَانَ"], ["نَظِيفًا"]] },
  { a: "Guru membuka pintu kelas.", k: [["فَتَحَ"], ["الْمُعَلِّم", "u", T_FAIL], ["بَاب", "a", T_MAF], ["الْفَصْل", "i", "penjelas milik (mudhaf ilaih)"]] },
  { a: "Siswa menulis pelajaran dengan pena.", k: [["يَكْتُبُ"], ["الطَّالِب", "u", T_FAIL], ["الدَّرْس", "a", T_MAF], ["بِالْقَلَم", "i", jar("بِ")]] },
];
const polos = (t) => t.replace(/[\u064B-\u0652]/g, ""), cetak = (w, h) => w.replace(/[فعل]/g, (c) => h["فعل".indexOf(c)]), jarak3 = (h) => [...h].join(" "), LEN = (h) => `<span class="ar" lang="ar">${h}</span>`;
const arab = (t) => t.replace(/[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)*/g, LEN), asli = (x) => [...polos(x.w)].map((c) => "فعل".includes(c));
const acak = (a) => a[Math.floor(Math.random() * a.length)], kocok = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nomor = (a) => a.map((_, i) => i), tujuan = (a) => a.slice(1).map((i) => Object.keys(AKAR[a[0]].k)[i]);
/* tiga huruf selain huruf asli, untuk pengecoh soal penutup */
function tigaLain(x) { const c = [...polos(x.t)], s = new Set(); for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) for (let k = j + 1; k < c.length; k++) { const h = c[i] + c[j] + c[k]; if (h !== x.h) s.add(h); } return kocok([...s]).slice(0, 3); }

const RUANG = [
  { id: "wazan", nama: "Tempaan kata", ket: "Akar dan wazan", w: 3, awal: [0, 0, 3, 1, 2, 4], lain: () => { const i = Math.floor(Math.random() * AKAR.length); return [i, ...kocok(nomor(Object.keys(AKAR[i].k)))]; },
    judul: (a) => `Satu akar menjadi ${a.length - 1} kata`, sebab: "Akar membawa makna dasar, wazan menentukan perannya. Contohnya فَاعِل untuk pelaku dan مَفْعُول untuk yang dikenai.",
    uji: () => { const A = acak(AKAR.filter((x) => x !== AKAR[S.a[0]] && Object.keys(x.k).length > 3)), w = acak(Object.keys(A.k)), [t, arti] = A.k[w]; return { t: `Akar ${jarak3(A.h)} (${A.arti}) ditempa dengan wazan ${w} menjadi …`, b: t, o: kocok([t, ...kocok(Object.values(A.k).map((x) => x[0]).filter((x) => x !== t)).slice(0, 3)]), p: `${t} artinya ${arti}.` }; } },
  { id: "akar", nama: "Akar tersembunyi", ket: "Huruf asli dan tambahan", w: 7, awal: [0, 5, 9], lain: () => [acak([0, 1, 2, 3, 4]), acak([5, 6, 7, 8]), acak([9, 10, 11])],
    judul: () => "Tiga huruf asli sudah ditemukan", sebab: "Huruf tambahan mengubah arti, tetapi huruf aslinya tetap menunjukkan dari mana kata itu berasal.",
    uji: () => { const x = acak(KATA.filter((_, i) => !S.a.includes(i))); return { t: `Huruf asli dari kata ${x.t} (${x.arti}) adalah …`, b: jarak3(x.h), o: kocok([x.h, ...tigaLain(x)]).map(jarak3), p: `Wazannya ${x.w}, dan kata dasarnya ${x.d}.` }; } },
  { id: "irab", nama: "Cahaya akhir kata", ket: "I'rab dalam kalimat", w: 5, awal: [0, 2, 7], lain: () => kocok(nomor(KALIMAT)).slice(0, 3),
    judul: () => "Setiap akhir kata sudah menyala", sebab: "Harakat akhir mengikuti tugas kata dalam kalimat, bukan mengikuti urutannya.",
    uji: () => { const x = acak(KALIMAT.filter((_, i) => !S.a.includes(i))), i = acak(nomor(x.k).filter((n) => x.k[n][1])), [t, h, g] = x.k[i]; return { t: `${x.k.map((q, n) => (n === i ? "……" : q[0] + (q[1] ? HARAKAT[q[1]].s : ""))).join(" ")} (${x.a}) Bentuk yang tepat adalah …`, b: t + HARAKAT[h].s, o: ["u", "a", "i"].map((q) => t + HARAKAT[q].s), p: `Tugasnya: ${g}, jadi ${HARAKAT[h].r} dengan ${HARAKAT[h].n}.` }; } },
];

if (R) {
KAIT.baris = arab; KAIT.kosong = "Catatanmu akan tertulis di sini."; KAIT.ketuk = (k) => { if (S.putar || !S.main || S.sibuk) return; if (S.r.id === "akar") lepas(k); else if (S.r.id === "irab") nyalakan(k, S.palu); else kabar("Pilih cetakannya di bawah"); };
KAIT.tengahY = () => (S.r && S.r.id === "akar" ? 5.9 : 6);
const kata = (html) => { $("kabar").innerHTML = arab(html); }, kabarAr = (t, j) => { kabar(t, j); kata(t); }, tolakAr = (k, t) => { tolak(k, t); kata(t); }, misiAr = (t) => { misi(t); $("m-teks").innerHTML = arab(t); ukur(); };
const tengah = (html) => { $("hasilbagi").hidden = !html; $("hasilbagi").innerHTML = html || ""; };
const WH = ["#39bdf8", "#ffb224", "#ff4f86"], NH = [523, 659, 784], dering = (f, v = .1) => { nada(f, 0, 1.1, v); nada(f * 2.76, 0, .5, v * .35); };
const deret = (a, y, jr) => a.forEach((k, i) => k.q.set(((a.length - 1) / 2 - i) * jr, y, 0)); // huruf pertama di kanan
const palu = (w) => tokoh.forEach((t) => { t.kp.material.color.set(w); t.cp.material.color.set(w); });

function mulai(r, a, ulang) {
  S.gen++; daftar.slice().forEach(buang); urut = 0; Object.assign(S, { r, a, fase: "main", baris: [], langkah: [], salah: 0, main: true, putar: !!ulang, temu: [], sibuk: false, ke: 0, palu: "u" });
  $("menu").hidden = $("akhir").hidden = true; $("atas").hidden = $("bawah").hidden = keping.hidden = false; tengah(""); $("bintang").hidden = true; $("bintang").innerHTML = ""; $("kabar").className = ""; tokoh.forEach((t, i) => { t.g.visible = i === +putri; }); U.a.target = .5; gambarKitab();
  ({ wazan: mulaiWazan, akar: kataBaru, irab: kalimatBaru })[r.id]();
}
/* tombol bawah: cetakan wazan atau harakat */
function gambarAlat() {
  const e = $("alat"), id = S.r.id; e.hidden = id === "akar"; if (e.hidden) return ukur();
  e.innerHTML = id === "wazan" ? S.alat.map((w) => `<button class="palu" style="--w:#ffb224" data-p="${w}" aria-label="Cetakan ${w}">${LEN(w)}</button>`).join("") : Object.entries(HARAKAT).map(([p, h]) => `<button class="palu" style="--w:${h.w}" data-p="${p}" aria-pressed="${p === S.palu}" aria-label="${h.n}"><div><span class="ar besar">ب${h.s}</span><small>${h.n}</small></div></button>`).join(""); ukur();
}
$("alat").onclick = (e) => { const b = e.target.closest("[data-p]"); if (!b || S.putar || S.sibuk || !S.main) return; S.r.id === "wazan" ? tempa(b.dataset.p) : pilihHarakat(b.dataset.p); };

/* ── Ruang 1: menempa akar dengan wazan ── */
function mulaiWazan() { const A = AKAR[S.a[0]]; S.alat = Object.keys(A.k); S.huruf = [...A.h].map((h, i) => buatKristal(h, { ar: 1, prima: true, bentuk: 6, warna: WH[i], hf: .95, p: V((1 - i) * 1.7, -1.5, 0) })); S.huruf.forEach((k) => { k.sT = .92; }); deret(S.huruf, 3.3, 1.9); palu("#ffb224"); gambarAlat(); target(); }
function target() { const A = AKAR[S.a[0]], w = tujuan(S.a)[S.ke]; misiAr(`Akar ini bermakna ${A.arti}. Pilih cetakan untuk menempa kata yang artinya “${A.k[w][1]}”.`); }
async function tempa(w) {
  const A = AKAR[S.a[0]], [t, arti] = A.k[w], cari = tujuan(S.a)[S.ke], ok = w === cari; catat(["tempa", w]); S.sibuk = true; const tk = kini(); tk.ayun = 1; tk.arah = 0;
  S.huruf.forEach((k, i) => { k.q.set((1 - i) * .35, 4.1, 0); k.kilau = .8; k.sT = .55; nada(NH[i], i * .09, .6, .07); }); await tunda(520);
  const g = V(0, 4.1, 0); S.huruf.forEach((k) => { k.sT = 0; }); kilat(g, "#ffcf6b", 8); sebar(g, "#ffcf6b", 26, 5); riak(g); if (!TENANG) guncang = .14; derau(2600, .25, .16, .8); dering(ok ? 1047 : 392);
  const x = buatKristal(t, { ar: 1, prima: false, bentuk: 9, warna: ok ? W[10] : "#bfe0f5", hf: .66, p: g, s: .5, kilau: 1 }); x.q.copy(g); x.sT = 1.55; tengah(`<small>${arti}</small>`);
  if (ok) { tulis(`${jarak3(A.h)} + ${w} = ${t} (${arti})`); S.temu.push(w); } else { S.salah++; kabarAr(`${t} artinya ${arti}. Wazan ${w} menunjukkan ${WAZAN[w]}.`, "salah"); }
  await tunda(ok ? 1500 : 2300); tengah(""); if (ok) { gambarTemu(); if (++S.ke >= S.a.length - 1) return tamat(); }
  sebar(x.p, ok ? W[10] : "#bfe0f5", 8, 3); buang(x); S.huruf.forEach((k) => { k.p.copy(g); k.sT = .92; }); deret(S.huruf, 3.3, 1.9); target(); await tunda(350); S.sibuk = false;
}
function gambarTemu() { const A = AKAR[S.a[0]]; $("bintang").hidden = false; $("bintang").innerHTML = S.temu.map((w, i) => `<i ${i < S.temu.length - 1 ? 'style="animation:none"' : ""}>${LEN(A.k[w][0])}<small>${A.k[w][1]}</small></i>`).join(""); ukur(); }

/* ── Ruang 2: melepas huruf tambahan ── */
function kataBaru() {
  daftar.slice().forEach(buang); const x = KATA[S.a[S.ke]], c = [...polos(x.t)], m = asli(x); S.x = x; S.huruf = c.map((h, i) => { const k = buatKristal(h, { ar: 1, prima: true, bentuk: 6, warna: "#bfe0f5", hf: .98, p: V(((c.length - 1) / 2 - i) * 1.1, -1.5, 0) }); k.asli = m[i]; k.sT = Math.min(.8, 3.6 / c.length); return k; });
  deret(S.huruf, 3.2, Math.min(1.7, 6.9 / (c.length - 1))); palu("#45d483"); tengah(`<span class="ar">${x.t}</span><small>${x.arti}</small>`); gambarAlat(); misiAr(`Kata ${S.ke + 1} dari ${S.a.length}. Ketuk huruf tambahannya sampai tersisa tiga huruf asli.`);
}
async function lepas(k) {
  if (k.mati || !S.huruf.includes(k)) return; const x = S.x; ayun(k); if (k.asli) return tolakAr(k, `Huruf ${k.n} masih ada di kata dasarnya, ${x.d}. Jadi itu huruf asli.`);
  catat(["lepas", k.id]); k.mati = 1; k.kilau = 1; kilat(k.p, "#bfe0f5", 5); sebar(k.p, "#bfe0f5", 12, 3); dering(880, .07); k.q.set(k.p.x * 1.3, 10, -3); k.sT = 0; S.huruf = S.huruf.filter((y) => y !== k); deret(S.huruf, 3.2, 1.7); S.huruf.forEach((y) => { y.sT = .84; });
  if (S.huruf.some((y) => !y.asli)) return; S.sibuk = true; await tunda(420); S.huruf.forEach((y, i) => { gantiWarna(y, WH[i]); y.kilau = 1; nada(NH[i], i * .12, 1, .09); riak(y.p); });
  tulis(`${x.t} = ${x.w} + ${jarak3(x.h)}`); kabarAr(`Akarnya ${jarak3(x.h)}, dari kata ${x.d}`, "benar"); await tunda(2100); if (++S.ke >= S.a.length) return tamat(); kataBaru(); await tunda(500); S.sibuk = false;
}

/* ── Ruang 3: menyalakan harakat akhir ── */
const penuh = (q) => q[0] + (q[1] ? HARAKAT[q[1]].s : "");
function kalimatBaru() {
  daftar.slice().forEach(buang); const x = KALIMAT[S.a[S.ke]]; S.x = x; S.huruf = x.k.map((q, i) => { const k = buatKristal(q[0], { ar: 1, prima: false, bentuk: 8, warna: q[1] ? "#9fb4c8" : "#6fd3a8", hf: .82, p: V((1.5 - i) * 2, -1.5, 0) }); k.data = q; k.coba = 0; k.jadi = !q[1]; k.sT = .9; return k; });
  deret(S.huruf, 3.6, Math.min(2.35, 6.2 / (x.k.length - 1))); tengah(`<small>${x.a}</small>`); palu(HARAKAT[S.palu].w); gambarAlat(); misiAr(`Kalimat ${S.ke + 1} dari ${S.a.length}. Pilih harakat, lalu ketuk kata yang akhirnya belum menyala.`);
}
function pilihHarakat(p) { S.palu = p; dering(HARAKAT[p].nada, .06); palu(HARAKAT[p].w); $("alat").querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === p)); }
async function nyalakan(k, p) {
  if (k.jadi) return kabarAr(`${penuh(k.data)} sudah menyala`); const [t, h, g] = k.data, H = HARAKAT[h]; ayun(k);
  if (p !== h) { k.coba++; return tolakAr(k, k.coba < 2 ? `Perhatikan tugas ${t}: ${g}. Harakat apa yang cocok?` : `Tugas ${t}: ${g}, jadi ${H.r}. Tandanya ${H.n}.`); }
  catat(["nyala", k.id, p]); k.jadi = true; k.kilau = 1; gantiWarna(k, H.w); k.el.textContent = penuh(k.data); k.el.setAttribute("aria-label", `Kristal ${penuh(k.data)}`); kilat(k.p, H.w, 6); sebar(k.p, H.w, 14, 4); riak(k.p); dering(H.nada); tulis(`${penuh(k.data)} : ${g}, ${H.r}`);
  if (S.huruf.some((y) => !y.jadi)) return; S.sibuk = true; await tunda(800); S.huruf.forEach((y, i) => { y.kilau = 1; nada(NH[i % 3] * (i > 2 ? 2 : 1), i * .14, 1, .07); }); tulis(`${S.x.k.map(penuh).join(" ")} (${S.x.a})`); await tunda(2000); if (++S.ke >= S.a.length) return tamat(); kalimatBaru(); await tunda(500); S.sibuk = false;
}

/* ── Akhir ruang, soal penutup, putar ulang, menu ── */
async function tamat() {
  S.fase = "usai"; bunyi.usai(); U.a.target = 1.4; daftar.forEach((k) => { k.kilau = 1; sebar(k.p, "#ffcf6b", 8, 4); riak(k.p); }); $("alat").hidden = true; if (!TENANG) $("kilat").animate([{ opacity: .3 }, { opacity: 0 }], 700); if (!S.putar) S.usai.add(S.r.id); await tunda(1500); S.main = S.putar = false; tengah("");
  $("bawah").hidden = $("atas").hidden = true; $("a-judul").textContent = S.r.judul(S.a); $("a-sebab").innerHTML = arab(S.r.sebab); $("bukti").innerHTML = `<small>Catatanmu${S.salah ? "" : ", tanpa satu pun langkah meleset"}</small>` + S.baris.map((l) => `<p>${arab(l)}</p>`).join("");
  if (!S.soal || S.soal.g !== S.r) S.soal = { g: S.r, ...S.r.uji() }; gambarUji(); $("a-lanjut").textContent = RUANG.indexOf(S.r) < RUANG.length - 1 ? "Ruang berikutnya" : "Daftar ruang"; $("akhir").hidden = false; $("akhir").scrollTop = 0; ukur();
}
function gambarUji() { const q = S.soal; $("uji").innerHTML = `<p>${arab(q.t)}</p><div class="baris">${q.o.map((x, i) => `<button lang="ar" dir="rtl" data-x="${i}" class="${q.jawab ? (x === q.b ? "benar" : x === q.jawab ? "salah" : "") : ""}">${x}</button>`).join("")}</div>${q.jawab ? `<em>${q.jawab === q.b ? "Benar." : `Jawabannya ${LEN(q.b)}.`} ${arab(q.p)}</em>` : ""}`; }
$("uji").onclick = (e) => { const b = e.target.closest("[data-x]"); if (!b || S.soal.jawab) return; S.soal.jawab = S.soal.o[+b.dataset.x]; S.soal.jawab === S.soal.b ? bunyi.usai() : bunyi.tolak(); gambarUji(); $("uji").scrollIntoView({ block: "nearest" }); };
$("a-lanjut").onclick = () => { S.soal = null; const r = RUANG[RUANG.indexOf(S.r) + 1]; r ? mulai(r, r.awal) : keMenu(); };
$("a-lagi").onclick = () => { S.soal = null; let a, n = 0; do a = S.r.lain(); while ((String(a) === String(S.a) || S.r.id === "wazan" && a[0] === S.a[0]) && n++ < 9); mulai(S.r, a); };
$("a-ulang").onclick = async () => {
  const l = S.langkah.slice(), salah = S.salah; mulai(S.r, S.a, true); S.langkah = l; await tunda(1100);
  for (const [j, x, p] of l) { while (S.sibuk) await tunda(80); if (S.fase === "usai") return; const k = daftar.find((y) => y.id === x); if (j === "tempa") tempa(x); else if (j === "lepas") lepas(k); else { if (S.palu !== p) { pilihHarakat(p); await tunda(250); } nyalakan(k, p); } await tunda(750); } S.salah = salah;
};
function keMenu() { S.gen++; S.main = S.putar = false; S.r = null; daftar.slice().forEach(buang); tengah(""); $("akhir").hidden = $("atas").hidden = $("bawah").hidden = keping.hidden = true; $("menu").hidden = false; U.a.target = .8; gambarMenu(); pajang(); ukur(); }
function gambarMenu() { $("ruang").innerHTML = RUANG.map((r, i) => `<button data-i="${i}" class="${S.usai.has(r.id) ? "usai" : ""}" style="--w:${W[r.w]}">${poligon(6 + i, 1)}<span><b>${r.nama}</b><small>${r.ket}${S.usai.has(r.id) ? ", selesai" : ""}</small></span></button>`).join(""); }
function pajang() { [..."كتب"].forEach((h, i) => { const k = buatKristal(h, { ar: 1, prima: true, bentuk: 6, warna: WH[i], hf: .95, p: V((1 - i) * 1.9, -1.5, 0) }); k.el.tabIndex = -1; k.q.set((1 - i) * 1.95 + .35, 4.2 + (i === 1 ? .7 : 0), 0); k.sT = .95; }); tokoh.forEach((t, i) => { t.g.visible = i === +putri; }); palu("#ffb224"); keping.hidden = false; }
$("ruang").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; mulaiSuara(); S.soal = null; const r = RUANG[+b.dataset.i]; mulai(r, r.awal); };
$("b-menu").onclick = keMenu; if (new URLSearchParams(location.search).get("pi") === "1") pilihTokoh(true);
R.outputEncoding = T.LinearEncoding; gambarMenu(); U.a.target = .8; pajang(); ukur(); requestAnimationFrame(putaran);
window.__nk = { S, RUANG, AKAR, KATA, KALIMAT, HARAKAT, WAZAN, polos, cetak, asli, tujuan, mulai, tempa, lepas, nyalakan, pilihHarakat, daftar: () => daftar, fps: () => fps };
}
}
