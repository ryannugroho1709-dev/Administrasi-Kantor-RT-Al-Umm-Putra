// ============================================================
//  SUSUN JADWAL: SATU LAYAR. Semua hari dan semua kelas dalam satu papan padat, memenuhi layar. Awalan: syl, kelas CSS sy-.
//  Memakai mesin yang sama dengan susun-baru.js (pilih, tukar, isi, urungkan). Dimuat sesudah susun-baru.js.
// ============================================================
[
  ["sylJ", "Satu layar", "One screen", "شاشة واحدة"], ["sylTutup", "Kembali ke tampilan biasa", "Back to normal view", "العودة إلى العرض العادي"],
  ["sylKet", "Ketuk pelajaran, lalu ketuk jam yang hijau di hari mana pun. Bisa juga diseret.", "Tap a lesson, then tap a green period on any day. You can also drag it.", "اضغط على درس ثم على حصة خضراء في أي يوم. ويمكنك سحبه أيضًا."],
  ["sylBelum", "Belum masuk", "Not placed", "لم تُدرج"], ["sylAmbil", "Taruh {0} di {1}: ketuk jam yang hijau", "Place {0} in {1}: tap a green period", "ضع {0} في {1}: اضغط على حصة خضراء"], ["sylSisa", "Sisa {0} JP", "{0} periods left", "المتبقي {0} حصص"], ["sylPenuh", "Tidak ada jam kosong yang cocok. Tukar dulu dengan pelajaran lain.", "No free period fits. Swap with another lesson first.", "لا توجد حصة فارغة مناسبة. بدّل مع درس آخر أولًا."],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

const SYL = { buka: false, ambil: null, urut: 0 };
const _sylEl = () => document.getElementById("sy-layar");
function sylBuka() {
  if (_sylEl()) return; SYL.buka = true; SYL.ambil = null; SJ.pilih = null; const w = document.createElement("div"); w.id = "sy-layar"; w.className = "sj sy"; w.tabIndex = -1; w.setAttribute("role", "region"); w.setAttribute("aria-label", t("sylJ"));
  w.addEventListener("click", _sylKlik); w.addEventListener("dragstart", _sylSeret); w.addEventListener("dragover", (e) => { const s = e.target.closest?.("[data-f]"), a = SYL.ambil || SJ.pilih; if (s && a && s.dataset.f.startsWith(a.k + "|")) e.preventDefault(); }); w.addEventListener("drop", _sylLepas);
  document.body.append(w); document.body.classList.add("sy-ada"); jsuGambar(); w.focus({ preventScroll: true }); gkGerak(w, [{ transform: "translateY(26px)" }, { transform: "none" }], 340, GK_HALUS);
}
function sylTutup() { const w = _sylEl(); SYL.buka = false; SYL.ambil = null; document.body.classList.remove("sy-ada"); if (!w) return; w.remove(); SJ.pilih = null; if (JSU.d) jsuGambar(); }

// ── Isi papan ──
// singkat supaya tetap terbaca di kotak sempit; nama lengkapnya muncul saat ditunjuk atau dipilih
const _sylMp = (n) => String(n).replace(/\bBahasa\b/gi, "B.").replace(/\bPendidikan\s+(?=\S)/gi, "P. ");
const _sylNm = (g) => { const p = _sjN(_jsuNamaGuru(g)).split(" "); return p.length > 1 && /^(muhammad|muhamad|mohammad|ahmad|abdul|abdur|nur|nor|siti|khair\w*|m\.?)$/i.test(p[0]) ? p[0][0].toUpperCase() + ". " + p[1] : p[0]; };
function _sylSel(k, s, x, idx, G, beda) { // beda: jam kelas ini tidak sama dengan jam di awal baris
  const key = k + "|" + s.id, l = _jsuIsi(k, s.id), P = SJ.pilih, A = SYL.ambil, ini = P && P.k === k && P.sid === s.id, kc = _sjKunci(key) && l.length; let c = l.length ? "" : " sy-ks", sb = "";
  if (A) { if (A.k === k && !l.length) { sb = _sjHalang(idx, k, { m: A.m }, s, [s.id]); c += sb ? " sy-td" : " sy-bs"; } else c += " sy-td"; } else if (P && !ini) { if (P.k === k) { sb = _sjTukar(idx, k, P.sid, s.id); c += sb ? " sy-td" : " sy-bs"; } else c += " sy-td"; }
  const guru = [...new Set(l.map((e) => _jsuGuru(k, e)))], br = l.map((_, i) => x.b.peta[key + "|" + i]).find(Boolean), tt = l.some((e) => { const g = _jsuGuru(k, e); return (g && _sjTutup(g, s.h, s.m, s.s)) || _sjTutup("m:" + e.m, s.h, s.m, s.s); }), nm = [...new Set(l.map((e) => _jsuMapel(e.m)))].join(" / "), ng = guru.map((g) => (g ? _sjN(_jsuNamaGuru(g)) : t("sjTanpa"))).join(", ");
  if (br || tt) c += " sy-br"; if (ini) c += " sy-in"; else if (guru.some((g) => g && G.has(g))) c += " sy-sg"; const ket = [nm || t("sjKosong"), l.length ? ng : "", br ? brT("sjBtk", br[0]) : tt ? t("sjTdkBisa") : "", sb].filter(Boolean).join(" · ");
  return `<button type="button" class="sy-s${c}" data-f="${key}" ${_jsuBoleh() ? "" : "disabled"} ${l.length && !kc && _jsuBoleh() ? 'draggable="true"' : ""} ${l.length ? `style="--h:${_sjRona(l[0].m)}"` : ""} title="${_sjE(ket)}" aria-pressed="${!!ini}" aria-label="${_sjKl(k)}, ${_sjH(s.h)} ${_abPukul(s.m)}: ${_sjE(ket)}">${!l.length && beda ? `<small class="sy-bd"><bdi dir="ltr">${_abPukul(s.m)}</bdi></small>` : ""}${l.length ? `<b>${_sjE(_sylMp(nm))}</b><small class="${guru.some((g) => !g) ? "sj-w" : ""}">${beda ? `<bdi dir="ltr" class="sy-bd">${_abPukul(s.m)}</bdi> ` : ""}<bdi>${_sjE(guru.map((g) => (g ? _sylNm(g) : t("sjTanpa"))).join(", "))}</bdi></small>${br || tt ? '<i class="sy-t" aria-hidden="true">!</i>' : kc ? _sjI("kunci") : ""}` : ""}</button>`;
}
function _sylGambar() {
  let w = _sylEl(); if (!w) return; if (!JSU.d || JSU.tab !== "susun") { SYL.buka = false; SYL.ambil = null; document.body.classList.remove("sy-ada"); return void w.remove(); }
  const x = _sjPeriksa(), idx = _jsuIndeks(), K = _jsuKelasUrut(), boleh = _jsuBoleh(), P = SJ.pilih, A = SYL.ambil, sisa = {}; K.forEach((k) => (sisa[k.id] = _jsuTugas(k.id).map((a) => ({ ...a, n: a.jp - _jsuTerpasang(k.id, a.m) })).filter((a) => a.n > 0)));
  if (A && !sisa[A.k]?.some((a) => a.m === A.m)) { SYL.ambil = null; return _sylGambar(); } const G = new Set(A ? [(JSU.d.tugas[A.k + "|" + A.m] || {}).g] : P ? _jsuIsi(P.k, P.sid).map((e) => _jsuGuru(P.k, e)) : []); G.delete(null); G.delete("");
  const H = JS_HARI.map((h) => ({ h, J: _jpBaris(K.flatMap((k) => (_jsuPola(k.id)[h] || []).map((s) => [s.m, s.s]))) })).filter((y) => y.J.length), ada = K.some((k) => sisa[k.id].length);
  if (!w.firstChild || w.dataset.k !== STATE.lang + boleh) { w.dataset.k = STATE.lang + boleh; w.innerHTML = `<div class="nh-papan sy-kp"><button type="button" class="nh-kaca sy-x" onclick="sylTutup()" aria-label="${t("sylTutup")}" title="${t("sylTutup")}">${_sjI("silang")}</button><div class="sy-info" id="sy-info" aria-live="polite"></div><div class="sy-rk" id="sy-rk"></div><button type="button" class="nh-kaca sy-un" onclick="syuBuka()" aria-label="${t("syuJ")}" title="${t("syuJ")}">${_syuIkon}<span class="sy-ul">PDF</span></button>${boleh ? `<button type="button" class="nh-kaca sy-ur" onclick="sjUrung()" aria-label="${t("sjUrung")}" title="${t("sjUrung")}">${_sjI("urung")}</button><button type="button" class="bd-t3 em" onclick="sjOto()">${t("sjOto")}</button>` : ""}</div><div class="sy-gl"></div><div class="sy-ft"></div>`; }
  const ds = P && _sjCariS(P.k, P.sid), lp = ds ? _jsuIsi(P.k, P.sid) : [], a = A && sisa[A.k].find((y) => y.m === A.m), kos = A && _sjSlot(A.k).some((s) => !_jsuIsi(A.k, s.id).length && !_sjHalang(idx, A.k, { m: A.m }, s, [s.id])), q = (s) => w.querySelector(s);
  q("#sy-info").innerHTML = lp.length ? _sjPil(P, lp, ds) : A ? `<div class="sj-pi" style="--h:${_sjRona(A.m)}"><span><b>${brT("sylAmbil", _sjM(A.m), _sjKl(A.k))}</b><small>${kos ? `${brT("sylSisa", _jsuAngka(a.n))} · ${_sjG(a.g)}` : t("sylPenuh")}</small></span><button type="button" class="sj-pi-silang" onclick="SYL.ambil=null;jsuGambar()" aria-label="${t("sjBatal")}" title="${t("sjBatal")}">${_sjI("silang")}</button></div>` : boleh ? `<small>${t("sylKet")}</small>` : `<small>${t("sjHanya")}</small>`;
  q("#sy-rk").innerHTML = [["pas", x.pas, "sjTerpasang"], ["sisa", x.sisa, "sjSisa"], ["bentrok", x.bentrok, "sjBentrok"]].map(([k, n, l]) => { const s = `<b data-angka-diam>${_jsuAngka(n)}</b><small>${t(l)}</small>`; return k === "bentrok" && n ? `<button type="button" class="sy-aw" onclick="_sylBentrok()">${s}</button>` : `<span class="${k !== "pas" && n ? "sy-aw" : ""}">${s}</span>`; }).join(""); const ur = q(".sy-ur"); if (ur) ur.disabled = !SJ.urung.length;
  // yang belum masuk: satu kotak tiap kelas, selalu di bawah
  const ft = q(".sy-ft"), fg = [ft.scrollLeft, ...[...ft.children].map((e) => e.scrollTop)]; ft.hidden = !ada; const Kf = K.filter((k) => sisa[k.id].length); ft.style.setProperty("--n", Kf.length);
  ft.innerHTML = ada ? Kf.map((k) => `<div class="sy-ss"><small><b>${_sjKl(k.id)}</b> ${t("sylBelum")}</small>${sisa[k.id].map((y) => `<button type="button" data-a="${k.id}|${y.m}" ${boleh ? 'draggable="true"' : "disabled"} aria-pressed="${!!(A && A.k === k.id && A.m === y.m)}" style="--h:${_sjRona(y.m)}" title="${_sjE(_jsuMapel(y.m) + " · " + (y.g ? _jsuNamaGuru(y.g) : t("sjTanpa")))}">${_sjM(y.m)} <b data-angka-diam>${_jsuAngka(y.n)}</b></button>`).join("")}</div>`).join("") : ""; ft.scrollLeft = fg[0]; [...ft.children].forEach((e, i) => (e.scrollTop = fg[i + 1] || 0));
  // supaya muat satu layar: bila barisnya terlalu banyak dan layarnya lebar, hari dibagi dua sisi
  const gl = q(".sy-gl"), g0 = [gl.scrollTop, gl.scrollLeft], hp = _sjHp(), n = K.length, muat = gl.clientHeight - (K.some((k) => brKelasNama(k.nama_kelas).length > 14) ? 54 : 40), tg = (L) => (L.reduce((s, y) => s + y.J.length, 0) ? (muat - L.length * 8) / L.reduce((s, y) => s + y.J.length, 0) : 0); let sisi = [H];
  if (!hp && tg(H) < 23 && H.length > 1 && (gl.clientWidth - 160) / (2 * n) >= 84) { let p = 1; for (let i = 2; i < H.length; i++) if (Math.min(tg(H.slice(0, i)), tg(H.slice(i))) > Math.min(tg(H.slice(0, p)), tg(H.slice(p)))) p = i; sisi = [H.slice(0, p), H.slice(p)]; }
  const dua = hp || sisi.length > 1 || tg(H) >= 36, min = hp ? 44 : dua ? 28 : 23;
  gl.innerHTML = `<div class="sy-ds">${sisi.map((L) => { let b = 2; const sel = [];
    L.forEach(({ h, J }) => { sel.push(`<b class="sy-h" style="grid-row:${b}/span ${J.length}"><span>${_sjH(h)}</span></b>`); J.forEach((j) => { sel.push(`<time class="sy-j" style="grid-row:${b}" data-angka-diam><bdi dir="ltr">${_abPukul(j.m)}</bdi></time>`); K.forEach((k, i) => { const s = (_jsuPola(k.id)[h] || []).find((y) => j.ada(y.m, y.s)), pos = `grid-area:${b}/${i + 3}`; sel.push(s ? `<div class="sy-c" style="${pos}">${_sylSel(k.id, { h, ...s }, x, idx, G, s.m !== j.m || s.s !== j.s)}</div>` : `<span class="sy-no" style="${pos}"></span>`); }); b++; }); b++; });
    return `<div class="sy-gd ${dua ? "sy-2" : ""} ${sisi.length > 1 ? "sy-sp" : ""}" style="--n:${n};grid-template-rows:auto ${L.map((y) => (y.J.length === 1 ? "minmax(44px,1fr)" : `repeat(${y.J.length},minmax(${min}px,1fr))`)).join(" 4px ")}"><span class="sy-pj" style="grid-area:1/1/2/3"></span>${K.map((k, i) => `<h3 style="grid-area:1/${i + 3}" title="${_sjKl(k.id)}">${_sjKl(k.id)}</h3>`).join("")}${sel.join("")}</div>`; }).join("")}</div>`;
  gl.scrollTop = g0[0]; gl.scrollLeft = g0[1];
}
function _sylBentrok() { const L = [...new Set(Object.keys(_sjPeriksa().b.peta).map((p) => p.split("|").slice(0, 2).join("|")))]; if (!L.length) return; const [k, sid] = L[SYL.urut++ % L.length].split("|"); SYL.ambil = null; SJ.pilih = { k, sid }; jsuGambar(); _sylEl()?.querySelector(".sy-in")?.scrollIntoView({ block: "nearest", inline: "nearest" }); }

// ── Ketuk dan seret ──
function _sylTaruh(k, sid) {
  const A = SYL.ambil, s = _sjCariS(k, sid), h = _sjHalang(_jsuIndeks(), k, { m: A.m }, s, [sid]); if (h) return toast(h, "warn");
  _jsuSimpan({ isi: { [k + "|" + sid]: [{ m: A.m }] } }); jsuGambar(); gkGerak(_sylEl()?.querySelector(`[data-f="${CSS.escape(k + "|" + sid)}"]`), [{ transform: "scale(.93)" }, { transform: "none" }], 300, GK_PEGAS); // tetap terpilih sampai JP-nya habis
}
function _sylKlik(e) {
  const c = e.target.closest("[data-a]"), s = e.target.closest("[data-f]"); if (!_jsuBoleh()) return;
  if (c) { const [k, m] = c.dataset.a.split("|"), A = SYL.ambil; SJ.pilih = null; SYL.ambil = A && A.k === k && A.m === m ? null : { k, m }; return jsuGambar(); }
  if (!s) return; const [k, sid] = s.dataset.f.split("|"); if (SYL.ambil) { if (SYL.ambil.k === k && !_jsuIsi(k, sid).length) return _sylTaruh(k, sid); SYL.ambil = null; } sjKetuk(k, sid);
}
function _sylSeret(e) {
  const c = e.target.closest("[data-a]"), s = e.target.closest("[data-f]"), [k, y] = (c ? c.dataset.a : s ? s.dataset.f : "").split("|"); if (!y) return; if (c) { SJ.pilih = null; SYL.ambil = { k, m: y }; } else { SYL.ambil = null; SJ.pilih = { k, sid: y }; } e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", y); setTimeout(jsuGambar, 0);
}
function _sylLepas(e) { const s = e.target.closest("[data-f]"), A = SYL.ambil, P = SJ.pilih; if (!s) return; const [k, sid] = s.dataset.f.split("|"); if (A && A.k === k) { e.preventDefault(); if (!_jsuIsi(k, sid).length) _sylTaruh(k, sid); } else if (P && P.k === k) { e.preventDefault(); if (P.sid === sid) { SJ.pilih = null; jsuGambar(); } else sjTukar(k, P.sid, sid); } }
document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || !_sylEl() || document.querySelector("#modal-overlay.open")) return; if (SJ.pilih || SYL.ambil) { SJ.pilih = SYL.ambil = null; jsuGambar(); } else sylTutup(); });
addEventListener("popstate", () => _sylEl() && sylTutup());
{ let j; addEventListener("resize", () => { if (_sylEl()) { clearTimeout(j); j = setTimeout(_sylGambar, 150); } }); const lama = jsuGambar; jsuGambar = function () { const h = lama.apply(this, arguments); _sylGambar(); return h; }; }
