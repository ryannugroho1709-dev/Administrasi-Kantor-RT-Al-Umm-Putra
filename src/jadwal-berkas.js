// ============================================================
//  JADWAL DARI BERKAS: membaca tabel jadwal berkode guru (HARI | JAM KE | WAKTU | KODE | KELAS … | KODE | KELAS …, daftar kode guru di bawahnya)
//  dari Excel atau tempelan Google Sheets, mencocokkan kelas, guru, dan mapel, lalu mengisinya ke DRAF Susun Jadwal. Awalan: jbk.
//  Jadwal yang sedang dipakai tidak disentuh. Dimuat sesudah susun-baru.js.
// ============================================================
[
  ["jbkJ", "Ambil dari Excel", "Load from Excel", "استيراد من Excel"], ["jbkJK", "Baca berkas jadwal sekolah, termasuk yang memakai kode guru", "Read a school schedule file, including ones with teacher codes", "قراءة ملف الجدول المدرسي، بما فيه الجداول ذات رموز المعلمين"],
  ["jbkK", "Hasilnya masuk ke draf dulu. Jadwal yang sedang dipakai tidak berubah.", "The result goes to the draft first. The current schedule does not change.", "تُحفظ النتيجة في المسودة أولًا، ولا يتغير الجدول الحالي."],
  ["jbkPilih", "Pilih berkas Excel", "Choose an Excel file", "اختر ملف Excel"], ["jbkAtau", "Atau tempel dari Google Sheets", "Or paste from Google Sheets", "أو الصق من Google Sheets"], ["jbkAtauK", "Blok seluruh tabel sampai daftar kode guru, salin, lalu tempel di sini.", "Select the whole table down to the teacher codes, copy, then paste here.", "حدد الجدول كاملًا حتى قائمة رموز المعلمين، ثم انسخه والصقه هنا."], ["jbkBaca", "Baca jadwal", "Read schedule", "قراءة الجدول"],
  ["jbk0", "Jadwalnya belum terbaca. Pastikan ada baris judul HARI, WAKTU, KODE, dan KELAS.", "The schedule could not be read. Make sure there is a header row with HARI, WAKTU, KODE, and KELAS.", "تعذرت قراءة الجدول. تأكد من وجود صف عناوين يحتوي HARI وWAKTU وKODE وKELAS."], ["jbkRuang", "Tidak ada kelas yang cocok di {0}. Pindah ke ruang yang sesuai dulu.", "No matching classes in {0}. Switch to the right section first.", "لا توجد صفوف مطابقة في {0}. انتقل إلى القسم المناسب أولًا."], ["jbkBesar", "Berkas gagal dibaca. Coba simpan ulang sebagai .xlsx.", "The file could not be read. Try saving it again as .xlsx.", "تعذرت قراءة الملف. حاول حفظه من جديد بصيغة ‎.xlsx."],
  ["jbkH", "{0} jam pelajaran terbaca", "{0} lesson periods found", "عدد الحصص المقروءة: {0}"], ["jbkHK", "{0} kelas · {1} hari · {2} guru", "{0} classes · {1} days · {2} teachers", "الصفوف: {0} · الأيام: {1} · المعلمون: {2}"],
  ["jbkPerlu", "Perlu dipilih", "Needs your choice", "يحتاج إلى اختيارك"], ["jbkCocok", "Sudah cocok ({0})", "Matched ({0})", "تمت المطابقة ({0})"], ["jbkSemua", "Semua kelas, guru, dan mapel sudah cocok.", "All classes, teachers, and subjects are matched.", "تمت مطابقة جميع الصفوف والمعلمين والمواد."],
  ["jbkKelas", "Kelas", "Class", "الصف"], ["jbkGuru", "Guru", "Teacher", "المعلم"], ["jbkMapel", "Mapel", "Subject", "المادة"], ["jbkLewat", "Lewati", "Skip", "تخطٍّ"], ["jbkBaru", "Buat mapel baru: {0}", "Create new subject: {0}", "إنشاء مادة جديدة: {0}"], ["jbkTg", "Belum ada guru", "No teacher yet", "بلا معلم"], ["jbkPilihS", "Pilih dulu", "Choose", "اختر"],
  ["jbkGanti", "Bergantian pekan", "Alternating weeks", "تناوب أسبوعي"], ["jbkGantiK", "Di berkas ditulis dua mapel. Yang pertama untuk pekan ganjil, yang kedua untuk pekan genap.", "The file lists two subjects. The first is for odd weeks, the second for even weeks.", "كُتبت مادتان في الملف: الأولى للأسابيع الفردية والثانية للزوجية."], ["jbkSatu", "Satu mapel saja", "One subject only", "مادة واحدة فقط"],
  ["jbkHq", "Sertakan Halaqah", "Include Halaqah", "تضمين الحلقات"], ["jbkHqA", "Jadwal sekarang memuat Halaqah, jadi disertakan.", "The current schedule includes Halaqah, so it is included.", "الجدول الحالي يتضمن الحلقات، لذا أُدرجت."], ["jbkHqT", "Jadwal sekarang tidak memuat Halaqah. Bila disertakan, guru juga wajib absen di jam Halaqah.", "The current schedule has no Halaqah. If included, teachers must also check in for Halaqah.", "الجدول الحالي لا يتضمن الحلقات. عند إدراجها يلزم المعلمين تسجيل الحضور فيها أيضًا."],
  ["jbkMasuk", "Masukkan ke draf", "Add to draft", "إضافة إلى المسودة"], ["jbkGantiD", "Draf Susun Jadwal yang ada akan diganti dengan isi berkas ini. Jadwal yang sedang dipakai tidak berubah. Lanjutkan?", "The existing draft will be replaced with this file. The current schedule does not change. Continue?", "ستُستبدل المسودة الحالية بمحتوى هذا الملف، ولن يتغير الجدول المستخدم. هل تريد المتابعة؟"], ["jbkGantiJ", "Ganti draf", "Replace draft", "استبدال المسودة"], ["jbkKurang", "Masih ada {0} yang belum dipilih. Pilih, atau tandai Lewati.", "{0} items still need a choice. Choose one or mark Skip.", "بقي {0} دون اختيار. اختر أو حدد «تخطٍّ»."], ["jbkOk", "{0} jam pelajaran masuk ke draf", "{0} lesson periods added to the draft", "أُضيفت {0} حصة إلى المسودة"], ["jbkGagal", "Draf gagal dibuat", "Could not create the draft", "تعذر إنشاء المسودة"],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

const JBK = { h: null, teks: "", kls: {}, guru: {}, mp: {}, hq: false, hqAda: false };
const _jbkB = (s) => String(s ?? "").replace(/\s+/g, " ").trim(), _jbkHq = (s) => /^hal(a|o)qah/i.test(s), _jbkKey = (s) => _jbkB(s).toLowerCase().replace(/\s*([./()&])\s*/g, "$1");
const _jbkHari = (s) => { const x = _jbkB(s).toLowerCase().replace(/[^a-z]/g, ""); return JS_HARI.find((h) => h.toLowerCase() === x) || ""; };

// ── Membaca tabel. rows: larik baris; gabung: daftar sel gabungan Excel (boleh kosong bila hasil tempel) ──
function jbkUrai(rows, gabung) {
  const besar = (s) => _jbkB(s).toUpperCase(), i0 = rows.findIndex((r) => r && r.slice(0, 4).some((c) => besar(c) === "HARI") && r.some((c) => /^KELAS\b/.test(besar(c)))); if (i0 < 0) return null;
  const H = rows[i0].map(besar), cH = H.indexOf("HARI"), cW = H.findIndex((x) => /^(WAKTU|PUKUL)/.test(x)), kol = []; if (cW < 0) return null;
  H.forEach((x, c) => { if (/^KELAS\b/.test(x)) kol.push({ c, kode: H[c - 1] === "KODE" ? c - 1 : H[c + 1] === "KODE" ? c + 1 : -1, label: _jbkB(rows[i0][c]) }); }); if (!kol.some((k) => k.kode >= 0)) return null;
  const isi = (i, c) => { const v = _jbkB(rows[i]?.[c]); if (v || !gabung) return v; const g = gabung.find((m) => m.s.r <= i && m.e.r >= i && m.s.c <= c && m.e.c >= c); return g && g.s.r > i0 ? _jbkB(rows[g.s.r]?.[g.s.c]) : ""; };
  const bukan = /^(apel|klasikal|istirahat|ishoma|isoma|sholat|salat|shalat|upacara)/i, baris = [], kode = {}; let hari = "", mulai = false, i = i0 + 1;
  for (; i < rows.length; i++) {
    const r = rows[i] || []; if (besar(r[cH]) === "HARI") break; const h = _jbkHari(r[cH]); if (h) hari = h; const w = [..._jbkB(r[cW]).matchAll(/(\d{1,2})[.:](\d{2})/g)].map((x) => x[1].padStart(2, "0") + ":" + x[2]);
    if (w.length === 2 && hari) { mulai = true; baris.push({ hari, m: w[0], s: w[1], sel: kol.map((k) => ({ mp: isi(i, k.c), kd: k.kode < 0 ? "" : isi(i, k.kode) })) }); continue; }
    if (mulai) r.forEach((c, x) => { const n = _jbkB(c); if (/^\d{1,2}$/.test(n) && !kode[n]) { const nm = _jbkB(r.slice(x + 1).find((y) => _jbkB(y))); if (/[a-z]{3}/i.test(nm)) kode[n] = nm; } });
  }
  // baris berwaktu sama (sisa baris tersembunyi): pakai yang paling lengkap
  const pilih = {}; baris.forEach((b) => { const k = b.hari + b.m + b.s, n = b.sel.filter((x) => x.mp).length; if (!pilih[k] || n >= pilih[k].n) pilih[k] = { n, b }; });
  const B = baris.filter((b) => pilih[b.hari + b.m + b.s].b === b), sel = [];
  B.forEach((b, x) => { const p = B[x - 1], sambung = p && p.hari === b.hari && p.s === b.m; b.sel.forEach((q, y) => { const a = sambung && p.sel[y]; if (!gabung && a && !q.mp && !q.kd && !bukan.test(a.mp)) { q.mp = a.mp; q.kd = a.kd; } if (a && q.mp && !q.kd && _jbkKey(a.mp) === _jbkKey(q.mp)) q.kd = a.kd; if (q.mp && !bukan.test(q.mp)) sel.push({ hari: b.hari, m: b.m, s: b.s, x: y, mp: q.mp, kd: [...new Set(q.kd.match(/\d{1,2}/g) || [])] }); }); });
  return sel.length ? { sel, kode, kelas: kol.map((k) => k.label) } : null;
}
function _jbkTsv(teks) { // tempelan Google Sheets: sel berpetik boleh memuat baris baru
  const R = [[""]]; let q = false; const T = String(teks).replace(/\r/g, ""); for (let i = 0; i < T.length; i++) { const c = T[i], r = R[R.length - 1], n = r.length - 1; if (c === '"' && (q || r[n] === "")) { if (q && T[i + 1] === '"') { r[n] += '"'; i++; } else q = !q; } else if (c === "\t" && !q) r.push(""); else if (c === "\n" && !q) R.push([""]); else r[n] += c; } return R;
}
function _jbkBuku(wb) { // lembar dengan jadwal terbanyak yang dipakai
  let b = null; wb.SheetNames.forEach((n) => { const w = wb.Sheets[n]; if (!w || !w["!ref"]) return; const e = XLSX.utils.decode_range(w["!ref"]).e, h = jbkUrai(XLSX.utils.sheet_to_json(w, { header: 1, defval: "", raw: false, blankrows: true, range: { s: { r: 0, c: 0 }, e } }), w["!merges"] || []); if (h && (!b || h.sel.length > b.sel.length)) b = h; }); return b;
}

// ── Mencocokkan dengan data aplikasi ──
const JBK_SM = { pai: ["pai", "pendidikan agama islam", "pendidikan agama islam dan budi pekerti"], sbdp: ["sbdp", "seni budaya", "seni budaya dan prakarya"], "seni budaya": ["seni budaya", "sbdp", "seni budaya dan prakarya"], ipas: ["ipas", "ilmu pengetahuan alam dan sosial"], ipa: ["ipa", "ilmu pengetahuan alam", "ipas"], ips: ["ips", "ilmu pengetahuan sosial", "ipas"], pjok: ["pjok", "pendidikan jasmani olahraga dan kesehatan"], pancasila: ["pendidikan pancasila", "ppkn", "pkn"], pkn: ["pendidikan pancasila", "ppkn", "pkn"], "b indo": ["bahasa indonesia"], mtk: ["matematika"], halaqah: ["halaqah", "halaqoh", "tahfizh", "halaqah tahfizh"] };
function _jbkMp(s) { const n = _jbkB(String(s).replace(/\(.*?\)/g, " ").replace(/\./g, " ")).toLowerCase(), D = JBK_SM[n] || [n], sama = (x) => _jbkB(String(x).toLowerCase().replace(/[^a-z0-9]+/g, " ")); for (const d of D) { const m = (LOOKUP.mapel || []).find((x) => sama(x.nama_mapel) === sama(d)); if (m) return m.id; } for (const d of D) { const c = _sjCocokM(d); if (c.id && c.v >= 0.78) return c.id; } return ""; }
function _jbkKls(label) { // angka kelas harus sama; bila ada beberapa, dibedakan dari namanya
  const no = _jsuNoKelas(label), C = JSU.kls.filter((k) => _jsuNoKelas(k.nama_kelas) === no); if (C.length < 2) return C[0]?.id || ""; const tk = (s) => _ntToken(s).filter((x) => !/^(kelas|imam|pkbm|paket|\d+)$/.test(x)), p = tk(label), L = C.map((k) => { const q = tk(k.nama_kelas); return { id: k.id, v: p.length && q.length ? _nySkor(p, q) : 0 }; }).sort((a, b) => b.v - a.v); return L[0].v >= 0.5 && L[0].v - L[1].v > 0.1 ? L[0].id : "";
}
async function _jbkPasang(h) {
  if (!h) return void toast(t("jbk0"), "err"); JBK.h = h; JBK.kls = {}; JBK.guru = {}; JBK.mp = {}; h.kelas.forEach((l, i) => (JBK.kls[i] = _jbkKls(l))); if (!Object.values(JBK.kls).some(Boolean) && !h.kelas.some((l) => JSU.kls.some((k) => _jsuNoKelas(k.nama_kelas) === _jsuNoKelas(l)))) return void toast(brT("jbkRuang", rgRuang().nama), "err");
  const ingat = {}; [...new Set(h.sel.flatMap((x) => x.kd))].forEach((n) => (JBK.guru[n] = h.kode[n] ? _sjCocokG(h.kode[n].split(",")[0].replace(/^Usth?\.?\s+/i, ""), ingat).id || "" : ""));
  h.sel.forEach((x) => { const k = _jbkKey(x.mp); if (JBK.mp[k]) return; const [a, b] = x.mp.includes("/") ? x.mp.split("/") : [x.mp]; JBK.mp[k] = { teks: x.mp, a: _jbkMp(a), na: _jbkB(a), b: b ? _jbkMp(b) : "", nb: _jbkB(b), dua: !!b }; });
  const hq = Object.values(JBK.mp).filter((m) => _jbkHq(m.teks) && m.a).map((m) => m.a), semuaHq = (LOOKUP.mapel || []).filter((m) => _jbkHq(m.nama_mapel) || hq.includes(m.id)).map((m) => m.id); JBK.hqAda = false;
  if (semuaHq.length) try { JBK.hqAda = (await supa.from("jadwal_pelajaran").select("id").eq("ruang_id", STATE.ruang).eq("aktif", true).in("mapel_id", semuaHq).limit(1).then(unwrap)).length > 0; } catch (e) {} JBK.hq = JBK.hqAda; _jbkL();
}
const _jbkSel = () => JBK.h.sel.filter((x) => JBK.hq || !_jbkHq(x.mp)), _jbkButuh = () => { const S = _jbkSel(); return { g: new Set(S.flatMap((x) => x.kd)), m: new Set(S.map((x) => _jbkKey(x.mp))), S }; };

// ── Jendela ──
function jbkBuka() { JBK.h = null; _jbkL(); }
function _jbkL() {
  const h = JBK.h; if (!h) return void njLukis("jbk", `${njKp("data", t("jbkJ"), t("jbkK"))}<section class="bd-kt3"><button type="button" class="btn btn-accent sj-rc" onclick="qs('jbk-f').click()">${t("jbkPilih")}</button><input type="file" id="jbk-f" accept=".xlsx,.xls" hidden onchange="_jbkFile(this)"></section><section class="bd-kt3">${_sjF(t("jbkAtau"), `<textarea class="input sj-tx" id="jbk-t" rows="5" oninput="JBK.teks=this.value">${_sjE(JBK.teks)}</textarea>`)}<p class="hr-ket">${t("jbkAtauK")}</p></section>${_sjKk("_jbkPasang(jbkUrai(_jbkTsv(JBK.teks)))", t("jbkBaca"))}`);
  const { g, m, S } = _jbkButuh(), P = [], C = [], op = (v, L, x = "") => `<option value="">${t("jbkPilihS")}</option>${x}${L.map(([id, n]) => `<option value="${id}" ${id === v ? "selected" : ""}>${_sjE(n)}</option>`).join("")}`, lw = (v) => `<option value="-" ${v === "-" ? "selected" : ""}>${t("jbkLewat")}</option>`;
  const taruh = (v, l, isi, ubah, f) => (v ? C : P).push(_sjF(l, `<select class="input" data-f="${f}" onchange="${ubah};_jbkL()">${isi}</select>`));
  const K = _jsuKelasUrut().map((k) => [k.id, brKelasNama(k.nama_kelas)]), G = (STATE.daftarGuru || []).slice().sort((a, b) => a.nama.localeCompare(b.nama, "id")).map((x) => [x.id, x.nama]), M = (LOOKUP.mapel || []).map((x) => [x.id, x.nama_mapel]);
  h.kelas.forEach((l, i) => taruh(JBK.kls[i], `${t("jbkKelas")} · <bdi>${_sjE(l)}</bdi>`, op(JBK.kls[i], K, lw(JBK.kls[i])), `JBK.kls[${i}]=this.value`, "k" + i));
  [...g].sort((a, b) => a - b).forEach((n) => taruh(JBK.guru[n], `${t("jbkGuru")} · ${n} <bdi>${_sjE(h.kode[n] || "")}</bdi>`, op(JBK.guru[n], G, `<option value="-" ${JBK.guru[n] === "-" ? "selected" : ""}>${t("jbkTg")}</option>`), `JBK.guru['${n}']=this.value`, "g" + n));
  const bergantian = []; Object.entries(JBK.mp).forEach(([k, x], i) => { if (!m.has(k)) return; const br = (v, n) => `${lw(v)}<option value="+" ${v === "+" ? "selected" : ""}>${brT("jbkBaru", _sjE(n))}</option>`, ub = (q) => `_jbkMpU(${i},'${q}',this.value)`;
    if (x.dua) bergantian.push(`<div class="sj-2" style="align-items:end">${_sjF(`<bdi>${_sjE(x.teks)}</bdi> · ${t("sjGanjil")}`, `<select class="input" data-f="a${i}" onchange="${ub("a")}">${op(x.a, M, br(x.a, x.na))}</select>`)}${_sjF(t("sjGenap"), `<select class="input" data-f="b${i}" onchange="${ub("b")}">${op(x.b, M, `<option value="-" ${x.b === "-" ? "selected" : ""}>${t("jbkSatu")}</option><option value="+" ${x.b === "+" ? "selected" : ""}>${brT("jbkBaru", _sjE(x.nb))}</option>`)}</select>`)}</div>`);
    else taruh(x.a, `${t("jbkMapel")} · <bdi>${_sjE(x.teks)}</bdi>`, op(x.a, M, br(x.a, x.na)), ub("a").replace(/;?$/, ""), "a" + i); });
  njLukis("jbk", `${njKp("data", brT("jbkH", S.length), brT("jbkHK", Object.values(JBK.kls).filter((v) => v && v !== "-").length, new Set(S.map((x) => x.hari)).size, g.size))}
    ${P.length ? `<section class="bd-kt3 sj-krg"><h4>${t("jbkPerlu")}</h4><div class="sj-2" style="align-items:end">${P.join("")}</div></section>` : `<section class="bd-kt3"><p class="hr-ket">${t("jbkSemua")}</p></section>`}
    ${h.sel.some((x) => _jbkHq(x.mp)) ? `<section class="bd-kt3">${njCek("jbk-hq", t("jbkHq"), t(JBK.hqAda ? "jbkHqA" : "jbkHqT"), JBK.hq, "JBK.hq=this.checked;_jbkL()")}</section>` : ""}
    ${bergantian.length ? `<section class="bd-kt3"><h4>${t("jbkGanti")}</h4><p class="hr-ket">${t("jbkGantiK")}</p>${bergantian.join("")}</section>` : ""}
    ${C.length ? `<section class="bd-kt3"><details class="sj-dt" ${JBK.buka ? "open" : ""} ontoggle="JBK.buka=this.open"><summary>${brT("jbkCocok", C.length)}</summary><div class="sj-2">${C.join("")}</div></details></section>` : ""}
    ${_sjKk("jbkTerap()", t("jbkMasuk"))}`);
}
function _jbkMpU(i, q, v) { Object.values(JBK.mp)[i][q] = v; _jbkL(); }
async function _jbkFile(el) { const f = el.files[0]; if (!f) return; let h; try { h = _jbkBuku(XLSX.read(await f.arrayBuffer(), { type: "array" })); } catch (e) { console.error(e); return void toast(t("jbkBesar"), "err"); } await _jbkPasang(h); }

// ── Menjadi draf ──
function _jbkDraf(mpId) { // mpId: (kunci, "a"|"b") → id mapel
  const pola = {}, slot = {}, tugas = {}, isi = {}, hit = {}, kunciG = (n) => { const g = JBK.guru[n]; return g && g !== "-" ? g : ""; }; let n = 0;
  _jbkSel().forEach((x) => { const k = JBK.kls[x.x], kk = _jbkKey(x.mp), a = mpId(kk, "a"), b = JBK.mp[kk].dua ? mpId(kk, "b") : ""; if (!k || k === "-" || !(a || b)) return; const p = _jsuProg(k), hr = ((pola[p] = pola[p] || {})[x.hari] = pola[p][x.hari] || []), ks = p + x.hari + x.m + x.s; if (!slot[ks]) hr.push({ id: (slot[ks] = _jsuId()), m: x.m, s: x.s });
    const G = [...new Set(x.kd.map(kunciG).filter(Boolean))], L = []; [[a, a && b ? "ganjil" : ""], [b, a && b ? "genap" : ""]].forEach(([m, tm]) => { if (!m) return; const q = k + "|" + m, o = (hit[q] = hit[q] || { jp: 0, g: {} }); o.jp += tm ? 0.5 : 1; (G.length ? G : [""]).forEach((g, u) => { if (g) o.g[g] = (o.g[g] || 0) + (u ? 0.99 : 1); L.push({ m, ...(g ? { g } : {}), ...(tm ? { tm } : {}) }); }); }); isi[k + "|" + slot[ks]] = L; n++; });
  Object.values(pola).forEach((p) => Object.values(p).forEach((L) => L.sort((a, b) => (a.m < b.m ? -1 : 1)))); JSU.kls.forEach((k) => { const p = _jsuProg(k.id); if (!pola[p]) pola[p] = structuredClone(Object.values(pola)[0] || {}); });
  Object.entries(hit).forEach(([q, o]) => (tugas[q] = { g: Object.entries(o.g).sort((a, b) => b[1] - a[1])[0]?.[0] || null, jp: Math.max(0.5, Math.round(o.jp * 2) / 2) }));
  Object.entries(isi).forEach(([key, L]) => L.forEach((e) => { if (e.g === tugas[key.split("|")[0] + "|" + e.m].g) delete e.g; })); return { pola, tugas, isi, n };
}
async function jbkTerap() {
  if (!_jsuBoleh()) return toast(t("sjHanya"), "err"); const { g, m } = _jbkButuh(), kr = JBK.h.kelas.filter((_, i) => !JBK.kls[i]).length + [...g].filter((x) => !JBK.guru[x]).length + [...m].filter((k) => !JBK.mp[k].a || (JBK.mp[k].dua && !JBK.mp[k].b)).length; if (kr) return toast(brT("jbkKurang", kr), "warn");
  if (JSU.d && !(await konfirmasiTema(t("jbkGantiD"), { judul: t("jbkGantiJ"), teksYa: t("jbkGantiJ"), bahaya: true }))) return;
  try {
    const id = {}, buat = {}, bikin = (n) => (buat[_jbkKey(n)] = buat[_jbkKey(n)] || cariAtauBuatMapel(n)); for (const k of m) for (const q of ["a", "b"]) { const x = JBK.mp[k], v = x[q]; id[k + q] = v === "+" ? await bikin(x["n" + q]) : v && v !== "-" ? v : ""; } // mapel baru hanya dibuat bila dipilih
    const D = _jbkDraf((k, q) => id[k + q]); if (!D.n) return toast(t("jbk0"), "err");
    const lama = JSU.d || {}, ksg = (o, b) => Object.fromEntries(Object.keys(o || {}).filter((k) => !(k in b)).map((k) => [k, null])), ta = hitungTahunAjaranOtomatis(), sem = hitungSemesterOtomatis(); Object.values(lama.pola || {}).length && Object.entries(D.pola).forEach(([p, H]) => Object.keys(lama.pola[p] || {}).forEach((h) => { if (!H[h]) H[h] = []; }));
    SJ.urung = []; SJ.pilih = null; SJ.diam = 1; JSU.d = null; try { _jsuSimpan({ nama: `Jadwal Semester ${sem} ${ta}`, ta, sem, dibuat: new Date().toISOString(), dariJadwal: D.n, tugas: { ...ksg(lama.tugas, D.tugas), ...D.tugas }, isi: { ...ksg(lama.isi, D.isi), ...D.isi }, pola: { ...ksg(lama.pola, D.pola), ...D.pola }, kunci: ksg(lama.kunci, {}), waktu: lama.waktu || {}, batas: lama.batas || {}, aturan: lama.aturan || {}, templateId: null, diterapkan: null }, true); } finally { SJ.diam = 0; }
    await _jsuMuatNamaGuru(); JSU.tab = "susun"; SJ.v = ""; SJ.hari = ""; closeModal(); jsuGambar(); toast(brT("jbkOk", D.n), "ok");
  } catch (e) { console.error(e); toast(t("jbkGagal"), "err"); }
}

// Satu jam dengan beberapa guru (mis. Halaqah) tetap dihitung satu JP
_jsuTerpasang = function (k, m) { let n = 0; _sjSlot(k).forEach((s) => { const S = new Set(); _jsuIsi(k, s.id).forEach((e) => { const q = (e.tm || "") + (e.pb || ""); if (e.m === m && !S.has(q)) { S.add(q); n += _jsuBobot(e); } }); }); return n; };

// Impor lama di menu Kelola: bila berkasnya berkode guru, alihkan ke sini (cara lama akan salah membaca kelas dan guru)
{ const lama = handleImportJadwal; handleImportJadwal = async function (evt) {
    const f = evt.target.files[0]; let h = null; if (f) try { h = _jbkBuku(XLSX.read(await f.arrayBuffer(), { type: "array" })); } catch (e) {} if (!h) return lama(evt); evt.target.value = ""; if (!_jsuBoleh()) return toast(t("sjHanya"), "err"); await jsuBuka(); await _jbkPasang(h); }; }
