// ============================================================
//  SUSUN JADWAL: UNDUH PDF. Satu berkas ringan berisi dua bentuk: jadwal semua kelas, dan rincian mengajar tiap guru.
//  Tulisan asli (bukan foto layar), jadi tajam dan kecil. Isi dokumen selalu bahasa Indonesia. Awalan: syu. Dimuat sesudah susun-layar.js.
//  Memakai draf yang sedang dibuka (JSU.d); tidak menulis apa pun ke database.
// ============================================================
[
  ["syuJ", "Unduh PDF", "Download PDF", "تنزيل PDF"], ["syuK", "Ukuran kecil, siap dikirim lewat WhatsApp atau dicetak.", "Small file, ready for WhatsApp or printing.", "ملف صغير جاهز للإرسال عبر واتساب أو للطباعة."],
  ["syuIsi", "Isi berkas", "File contents", "محتوى الملف"], ["syuDua", "Lengkap", "Complete", "كامل"], ["syuKls", "Semua kelas", "All classes", "جميع الصفوف"], ["syuGr", "Per guru", "By teacher", "حسب المعلم"],
  ["syuDuaK", "Jadwal semua kelas, lalu rincian tiap guru: hari, jam, kelas, dan mapel.", "The full class schedule, then each teacher's days, times, classes, and subjects.", "جدول جميع الصفوف، ثم تفاصيل كل معلم: الأيام والأوقات والصفوف والمواد."],
  ["syuKlsK", "Satu tabel berisi semua hari dan semua kelas.", "One table with every day and every class.", "جدول واحد يضم جميع الأيام والصفوف."], ["syuGrK", "Hari, jam, kelas, dan mapel yang diajar guru.", "The days, times, classes, and subjects a teacher has.", "أيام المعلم وأوقاته وصفوفه ومواده."],
  ["syuGuru", "Guru", "Teacher", "المعلم"], ["syuSmG", "Semua guru", "All teachers", "جميع المعلمين"], ["syuKosong", "Jadwal masih kosong. Isi dulu pelajarannya.", "The schedule is empty. Add lessons first.", "الجدول فارغ. أضف الدروس أولًا."],
  ["syuJadi", "PDF terunduh ({0} KB)", "PDF downloaded ({0} KB)", "تم تنزيل PDF ({0} ك.ب)"], ["syuGagal", "PDF gagal dibuat: {0}", "Couldn't create the PDF: {0}", "تعذّر إنشاء ملف PDF: {0}"], ["syuAlat", "Alat PDF belum termuat. Periksa internet, lalu muat ulang.", "The PDF tool hasn't loaded. Check your connection, then reload.", "لم تُحمَّل أداة PDF. تحقق من الاتصال ثم أعد التحميل."],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

const SYU = { v: "dua", g: "" };
const _syuIkon = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>`;
const _syuGuruL = () => [...new Set(JSU.kls.flatMap((k) => _sjSlot(k.id).flatMap((s) => _jsuIsi(k.id, s.id).map((e) => _jsuGuru(k.id, e)))))].filter(Boolean).map((g) => [g, _jsuNamaGuru(g)]).sort((a, b) => a[1].localeCompare(b[1], "id"));
function syuBuka() { if (!_syuGuruL().length) return void toast(t("syuKosong"), "warn"); _syuLukis(); }
function _syuLukis() {
  const G = _syuGuruL(); if (SYU.g && !G.some(([g]) => g === SYU.g)) SYU.g = ""; const op = (v, n) => `<option value="${_sjE(v)}" ${v === SYU.g ? "selected" : ""}>${_sjE(n)}</option>`;
  njLukis("syuJ", `${njKp("nota", t("syuJ"), t("syuK"))}<section class="bd-kt3"><div class="bd-pl cj-v" role="group" data-gk-isi="#syu-isi" aria-label="${t("syuIsi")}">${[["dua", "syuDua"], ["kelas", "syuKls"], ["guru", "syuGr"]].map(([v, l]) => `<button type="button" aria-pressed="${v === SYU.v}" onclick="SYU.v='${v}';_syuLukis()">${t(l)}</button>`).join("")}</div>
    <div id="syu-isi"><p class="hr-ket">${t({ dua: "syuDuaK", kelas: "syuKlsK", guru: "syuGrK" }[SYU.v])}</p>${SYU.v === "guru" ? `<div class="field"><label class="form-label" for="syu-g">${t("syuGuru")}</label><select id="syu-g" class="input" onchange="SYU.g=this.value">${op("", t("syuSmG"))}${G.map(([g, n]) => op(g, n)).join("")}</select></div>` : ""}</div></section><footer class="nj-kk"><button type="button" class="btn btn-accent" id="syu-ok" onclick="syuUnduh()">${t("syuJ")}</button></footer>`, false);
}

// ── Data ──
const _syuPk = (e) => (e.tm === "ganjil" ? "pekan ganjil" : e.tm === "genap" ? "pekan genap" : _jsuPekan(e.pb).length ? "pekan " + _jsuPekan(e.pb).join(", ") : "");
const _syuAngka = (k) => +(String(_jsuNamaKelas(k)).match(/\d+/) || [0])[0];
// Jam mengajar seorang guru: jam berurutan disatukan, kelas yang belajar bersama digabung
function _syuGuru(g) {
  const B = {}; let jp = 0;
  _jsuKelasUrut().forEach(({ id: k }) => _sjSlot(k).forEach((s) => _jsuIsi(k, s.id).forEach((e) => { if (_jsuGuru(k, e) !== g) return; const p = _syuPk(e), q = [s.h, s.m, s.s, e.m, p].join("|"); if (!B[q]) { jp += _jsuBobot(e); B[q] = { h: s.h, m: s.m, s: s.s, mp: e.m, p, K: [], n: 1 }; } if (!B[q].K.includes(k)) B[q].K.push(k); })));
  const L = []; Object.values(B).sort((a, b) => JS_HARI.indexOf(a.h) - JS_HARI.indexOf(b.h) || (a.m < b.m ? -1 : a.m > b.m ? 1 : 0)).forEach((b) => { const a = L.find((x) => x.h === b.h && x.s === b.m && x.mp === b.mp && x.p === b.p && x.K.join() === b.K.join()); if (a) { a.s = b.s; a.n++; } else L.push(b); });
  return { nama: _jsuNamaGuru(g), jp, L, H: JS_HARI.map((h) => ({ h, L: L.filter((x) => x.h === h) })).filter((x) => x.L.length) };
}
const _syuKlsNm = (k) => _cjKelasNm(_jsuNamaKelas(k)), _syuKls = (K) => K.map((k, i) => (i ? _syuKlsNm(k).replace(/^Kelas\s+/i, "") : _syuKlsNm(k))).join(", ");

// ── Alat gambar ──
// huruf bawaan PDF hanya mengenal Latin; tanda baca khusus diganti padanannya
const _syuT = (s) => String(s ?? "").replace(/[\u2018\u2019\u02BB\u02BC\u02BE\u02BF`]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").normalize("NFKD").replace(/[^\x20-\x7E\u00B7]/g, "").replace(/\s+,/g, ",").trim();
const _syuRgb = (h, s, l) => { s /= 100; l /= 100; const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
let _syuLg; // logo dikecilkan supaya berkas ringan
const _syuLogo = () => (_syuLg = _syuLg || new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 180; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 180, 180); const r = Math.min(180 / i.width, 180 / i.height); x.drawImage(i, (180 - i.width * r) / 2, (180 - i.height * r) / 2, i.width * r, i.height * r); ok(c.toDataURL("image/jpeg", 0.82)); }; i.onerror = () => { _syuLg = null; ok(""); }; i.src = "assets/logo-pkbm-256.png"; }));
function _syuAlat(doc, D) {
  const A = { doc, D };
  A.f = (uk, tebal, warna, muka = "helvetica") => { doc.setFont(muka, tebal ? "bold" : "normal"); doc.setFontSize(uk); doc.setTextColor(...[].concat(warna)); };
  // tulis di dalam lebar w: huruf dikecilkan dulu, baru dipotong bila masih tidak muat
  A.tulis = (s, x, y, w, uk, o = {}) => { s = _syuT(s); let u = uk; A.f(u, o.tebal, o.warna || "#1c2433", o.muka); while (u > uk * (o.min || 0.72) && doc.getTextWidth(s) > w) doc.setFontSize((u -= 0.25)); if (doc.getTextWidth(s) > w) { while (s.length > 1 && doc.getTextWidth(s + "...") > w) s = s.slice(0, -1); s = s.trim() + "..."; } doc.text(s, x, y, { align: o.rata || "left", baseline: "middle" }); return doc.getTextWidth(s); };
  A.lebar = (s, uk, tebal) => { A.f(uk, tebal, 0); return doc.getTextWidth(_syuT(s)); };
  A.kotak = (x, y, w, h, warna, r = 0) => { doc.setFillColor(...[].concat(warna)); r ? doc.roundedRect(x, y, w, h, r, r, "F") : doc.rect(x, y, w, h, "F"); };
  A.garis = (x1, y1, x2, y2, warna, t = 0.15) => { doc.setDrawColor(...[].concat(warna)); doc.setLineWidth(t); doc.line(x1, y1, x2, y2); };
  return A;
}
const _SYU_EMAS = "#c79a3b", _SYU_ABU = "#4b5568", _SYU_GR = "#ccd4e0";
function _syuKop(A, W, judul, sub, I) { // kembali: y mulai isi
  const { doc, D } = A, K = _dkpKop(); if (I.logo) doc.addImage(I.logo, "JPEG", 10, 6.5, 15, 15, "logo", "FAST");
  A.tulis("PUSAT KEGIATAN BELAJAR MASYARAKAT", W / 2, 8.2, W - 60, 7, { rata: "center", warna: _SYU_ABU }); A.tulis(K.lembaga, W / 2, 13, W - 60, 15, { rata: "center", tebal: 1, warna: D.tua, muka: "times" }); A.tulis(`${K.izin} · NPSN: ${K.npsn}`, W / 2, 17.6, W - 60, 7, { rata: "center", warna: _SYU_ABU }); A.tulis(K.alamat, W / 2, 20.9, W - 60, 7, { rata: "center", warna: _SYU_ABU });
  A.garis(10, 24, W - 10, 24, D.tua, 0.7); A.garis(10, 25, W - 10, 25, _SYU_EMAS, 0.3);
  A.tulis(judul, W / 2, 30.3, W - 24, 13.5, { rata: "center", tebal: 1 }); A.tulis(sub, W / 2, 35.2, W - 24, 8.5, { rata: "center", warna: _SYU_ABU }); return 39;
}

// ── Bentuk 1: semua kelas (A4 mendatar) ──
function _syuKelas(A, I) {
  const { doc, D } = A, W = 297, T = 210, semua = _jsuKelasUrut().map((k) => k.id), bag = Math.ceil(semua.length / Math.ceil(semua.length / 9));
  const sel = (k, h, j) => { const s = (_jsuPola(k)[h] || []).find((x) => j.ada(x.m, x.s)); if (!s) return null; const bd = s.m !== j.m || s.s !== j.s ? _abPukul(s.m) + "-" + _abPukul(s.s) : ""; const M = {}; _jsuIsi(k, s.id).forEach((e) => { const p = [bd, _syuPk(e)].filter(Boolean).join(", "), q = e.m + "|" + p, g = _jsuGuru(k, e); M[q] = M[q] || { m: e.m, p, G: [] }; M[q].G.push(g ? _sylNm(g) : "(belum ada guru)"); }); return Object.values(M); };
  for (let a = 0; a < semua.length; a += bag) {
    const K = semua.slice(a, a + bag), lebar = (W - 20 - 26) / K.length, tumpuk = lebar < 40, akhirK = a + bag >= semua.length;
    const H = JS_HARI.map((h) => ({ h, R: _jpBaris(K.flatMap((k) => (_jsuPola(k)[h] || []).map((s) => [s.m, s.s]))).map((j) => { const S = K.map((k) => sel(k, h, j)); return { j: j.m, s: j.s, S, n: Math.max(1, ...S.map((x) => (x || []).length)) }; }) })).filter((x) => x.R.length && x.R.some((r) => r.S.some((s) => s && s.length)));
    const tg = (r) => Math.max(tumpuk ? 6.8 : 4.9, r.n * (tumpuk ? 6 : 3.7) + 0.6), tH = (x) => x.R.reduce((n, r) => n + tg(r), 0) + 1.2, ruang = T - 39 - 7 - 9;
    const P = [[]]; let n = 0; H.forEach((x) => { if (n && n + tH(x) > ruang) { P.push([]); n = 0; } P[P.length - 1].push(x); n += tH(x); });
    P.forEach((L, pi) => {
      I.hal(W, T, "l"); let y = _syuKop(A, W, "JADWAL PELAJARAN", I.sub, I); const akhir = akhirK && pi === P.length - 1, isi = L.reduce((s, x) => s + tH(x), 0), ttd = akhir && isi + 26 <= ruang ? 26 : 0, z = Math.min(tumpuk ? 1.5 : 1.6, (ruang - ttd) / isi);
      A.kotak(10, y, W - 20, 7, D.tua, 1); A.tulis("Hari / Jam", 23, y + 3.6, 24, 7.5, { rata: "center", tebal: 1, warna: "#ffffff" }); K.forEach((k, i) => A.tulis(_syuKlsNm(k), 36 + lebar * (i + 0.5), y + 3.6, lebar - 3, 9.5, { rata: "center", tebal: 1, warna: "#ffffff" })); A.kotak(10, y + 6.6, W - 20, 0.5, _SYU_EMAS); y += 7.9;
      L.forEach((x) => {
        const y0 = y, th = x.R.reduce((s, r) => s + tg(r) * z, 0); A.kotak(10, y0, 7, th - 0.4, D.utama, 1); A.f(8.5, 1, "#ffffff"); doc.text(x.h, 14.6, y0 + th / 2 + doc.getTextWidth(x.h) / 2, { angle: 90 });
        x.R.forEach((r) => { const t = tg(r) * z - 0.5; A.kotak(17.6, y, 17.6, t, D.lembut, 0.8); A.tulis(`${_abPukul(r.j)}-${_abPukul(r.s)}`, 26.4, y + t / 2, 16.4, 7.8, { rata: "center", tebal: 1 });
          r.S.forEach((s, i) => { const X = 36 + lebar * i, w = lebar - 0.8; if (!s) return A.kotak(X, y, w, t, "#f1f3f6", 0.8); if (!s.length) { doc.setDrawColor(_SYU_GR); doc.setLineWidth(0.12); doc.roundedRect(X, y, w, t, 0.8, 0.8, "S"); return; }
            const b = t / s.length; s.forEach((e, q) => { const hu = _sjRona(e.m), Y = y + b * q; A.kotak(X, Y, w, b - (q < s.length - 1 ? 0.25 : 0), _syuRgb(hu, 65, 94), 0.8); A.kotak(X, Y, 1, b - (q < s.length - 1 ? 0.25 : 0), _syuRgb(hu, 55, 45), 0.4); const mp = _sylMp(_jsuMapel(e.m)), gr = [...new Set(e.G)].join(", ");
              if (tumpuk) { A.tulis(mp + (e.p ? ` (${e.p})` : ""), X + 1.9, Y + b * 0.31, w - 2.4, 7.4, { tebal: 1, min: 0.6 }); A.tulis(gr, X + 1.9, Y + b * 0.71, w - 2.4, 6.6, { warna: _SYU_ABU, min: 0.65 }); }
              else { const uk = s.length > 1 ? 7.8 : 9.2, lg = Math.min(A.lebar(gr, uk - 0.8), w * 0.4), wm = w - lg - 4.6, lm = A.tulis(mp, X + 2.2, Y + b / 2, e.p ? wm * 0.55 : wm, uk, { tebal: 1 }); if (e.p) A.tulis(e.p, X + 3.2 + lm, Y + b / 2, wm - lm - 1, 6.8, { warna: D.utama, min: 0.7 }); A.tulis(gr, X + w - 1.3, Y + b / 2, lg + 0.2, uk - 0.8, { rata: "right", warna: _SYU_ABU }); } }); });
          y += tg(r) * z; });
        y += 0.6; if (x !== L[L.length - 1]) A.garis(10, y - 0.35, W - 10, y - 0.35, _SYU_GR, 0.2); y += 0.6;
      });
      if (ttd) { const X = W - 48; A.tulis("Barabai, " + I.tgl, X, y + 2.5, 70, 8.5, { rata: "center" }); A.tulis("Kepala PKBM", X, y + 6.3, 70, 8.5, { rata: "center" }); if (I.kepala) A.tulis(I.kepala, X, y + 22, 76, 9, { rata: "center", tebal: 1 }); else A.garis(X - 26, y + 23, X + 26, y + 23, "#1c2433", 0.2); }
    });
  }
}

// ── Bentuk 2: rincian tiap guru (A4 tegak, dua kolom; satu guru saja = satu lembar lega) ──
function _syuRinci(A, I, G) {
  const { doc, D } = A, W = 210, T = 297, satu = G.length === 1, lk = satu ? 150 : 93, u = satu ? 1.35 : 1, b1 = 5.6 * u, b2 = 9 * u, kp = 11 * u; let y = T, kol = 1, y0 = 0;
  const X = () => (satu ? 30 : kol ? 107 : 10), lanjut = () => { if (!satu && kol === 0) { kol = 1; y = y0; } else { I.hal(W, T, "p"); y0 = y = _syuKop(A, W, "RINCIAN JADWAL MENGAJAR GURU", I.sub, I) + 1; kol = 0; } }, batas = T - 11;
  const kepala = (g, sbg) => { const x = X(); A.kotak(x, y, lk, kp - 0.8, D.tua, 1.2); A.kotak(x, y + kp - 1.3, lk, 0.5, _SYU_EMAS); const ket = `${_jsuAngka(g.jp)} JP · ${g.H.length} hari`, lw = A.lebar(ket, 7.6 * u, 1); A.tulis(g.nama + (sbg ? " (lanjutan)" : ""), x + 3, y + 3.9 * u, lk - lw - 9, 9.4 * u, { tebal: 1, warna: "#ffffff" }); A.tulis(ket, x + lk - 3, y + 3.9 * u, lw + 1, 7.6 * u, { rata: "right", tebal: 1, warna: "#f2dca0" }); A.tulis("Mengajar hari " + g.H.map((h) => h.h).join(", "), x + 3, y + 7.8 * u, lk - 6, 7 * u, { warna: "#dfe6f5" }); y += kp; };
  G.forEach((g) => {
    const tb = (r) => (r.p ? b2 : b1), tH = (h) => h.L.reduce((s, r) => s + tb(r), 0), tinggi = kp + g.H.reduce((s, h) => s + tH(h), 0) + 5; if (y + Math.min(tinggi, 200) > batas) lanjut(); if (y + Math.min(tinggi, 200) > batas) lanjut(); kepala(g);
    g.H.forEach((h) => { if (y + tH(h) > batas) { lanjut(); kepala(g, 1); } const x = X(), t = tH(h); A.kotak(x, y, 15 * u, t - 0.5, D.lembut, 0.8); A.tulis(h.h, x + 7.5 * u, y + t / 2 - 0.2, 14 * u, 8.2 * u, { rata: "center", tebal: 1, warna: D.tua });
      h.L.forEach((r) => { const t2 = tb(r), hu = _sjRona(r.mp), ym = y + (r.p ? 3 * u : t2 / 2 - 0.2), xk = x + 16 * u; A.kotak(xk, y, 1, t2 - 0.5, _syuRgb(hu, 55, 45), 0.4); A.tulis(`${_abPukul(r.m)}-${_abPukul(r.s)}`, xk + 2.6, ym, 20 * u, 8.2 * u, { tebal: 1 }); const kl = _syuKls(r.K), wk = Math.min(A.lebar(kl, 8.2 * u, 1), 26 * u); A.tulis(_jsuMapel(r.mp), xk + 23.5 * u, ym, lk - 16 * u - 23.5 * u - wk - 4, 8.2 * u, {}); A.tulis(kl, x + lk - 1.5, ym, wk + 0.2, 8.2 * u, { rata: "right", tebal: 1, warna: D.utama, min: 0.6 });
        if (r.p) A.tulis("Hanya " + r.p.replace(/^pekan (?=\d)/, "pekan ke-"), xk + 23.5 * u, y + 6.4 * u, 48 * u, 7 * u, { warna: "#8a5a00" }); y += t2; A.garis(xk + 1.6, y - 0.4, x + lk, y - 0.4, "#dfe4ec", 0.12); }); });
    y += 5;
  });
  if (G.some((g) => g.L.some((r) => /\d/.test(r.p)))) { if (y + 9 > batas) lanjut(); const x = X(); A.tulis("Pekan ke-1 = tanggal 1-7, ke-2 = 8-14, ke-3 = 15-21, ke-4 = 22-28, ke-5 = 29-31.", x, y + 1, lk, 7, { warna: _SYU_ABU, min: 0.6 }); }
}

// ── Rakit berkas ──
async function _syuPdf(v = SYU.v, g = SYU.g) {
  if (!window.jspdf?.jsPDF) throw new Error(t("syuAlat")); const [logo, kepala] = await Promise.all([_syuLogo(), v === "guru" ? "" : _cjKepala()]), doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: v === "guru" ? "p" : "l", compress: true }), A = _syuAlat(doc, _warnaDok());
  let awal = true; const s = JSU.d, jenjang = (RG.daftar.find((x) => x.id === STATE.ruang) || {}).nama || "", tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(new Date()), wk = [jenjang, s.sem && "Semester " + s.sem, s.ta && "Tahun Ajaran " + s.ta].filter(Boolean);
  const I = { logo, kepala, tgl, sub: wk.join(" · "), hal: (W, T, o) => { if (awal) awal = false; else doc.addPage("a4", o); } };
  const G = _syuGuruL().filter(([i]) => v !== "guru" || !g || i === g).map(([i]) => _syuGuru(i)); if (v !== "guru") _syuKelas(A, I); if (v !== "kelas") _syuRinci(A, I, G);
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); const W = doc.internal.pageSize.getWidth(), T = doc.internal.pageSize.getHeight(); A.tulis("Dibuat " + tgl, 10, T - 5, 60, 6.8, { warna: "#6b7486" }); if (n > 1) A.tulis(`Halaman ${i} dari ${n}`, W - 10, T - 5, 50, 6.8, { rata: "right", warna: "#6b7486" }); }
  const nama = ["Jadwal", v === "guru" ? (g ? "Mengajar " + _syuT(G[0].nama.split(",")[0]) : "Per Guru") : v === "kelas" ? "Semua Kelas" : "Lengkap", jenjang, s.sem, s.ta].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "-"); doc.setProperties({ title: nama, creator: "Aplikasi PKBM Al-Umm" });
  return { blob: doc.output("blob"), nama: nama + ".pdf", hal: n, doc };
}
async function syuUnduh() {
  const b = document.getElementById("syu-ok"); if (b?.disabled) return; if (b) b.disabled = true;
  try { const p = await _syuPdf(); p.doc.save(p.nama); closeModal(); toast(brT("syuJadi", Math.max(1, Math.round(p.blob.size / 1024))), "ok"); } catch (e) { console.error(e); toast(brT("syuGagal", e.message || e), "err"); } finally { if (b) b.disabled = false; }
}
