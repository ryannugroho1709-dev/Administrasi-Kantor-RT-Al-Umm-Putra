// ============================================================
//  SUSUN JADWAL: UBAH JAM. Satu kali ubah bisa untuk banyak hari dan paket sekaligus.
//  Jam yang bertumpuk tidak ditolak: jam sebelum dan sesudahnya ikut digeser, hasilnya terlihat sebelum disimpan. Awalan: sjj.
//  Dimuat sesudah susun-baru.js (memakai njLukis, _sjF, _sjKk, _sjPeriksa, jam24).
// ============================================================
[
  ["sjjKet", "Ditulis 24 jam, misalnya 11:40 atau 16:45", "24-hour format, e.g. 11:40 or 16:45", "بنظام 24 ساعة، مثل 11:40 أو 16:45"], ["sjjLama", "Lama {0} menit", "{0} minutes long", "المدة {0} دقيقة"],
  ["sjjUntuk", "Berlaku untuk", "Applies to", "ينطبق على"], ["sjjSemua", "Semua hari dan paket", "All days and packages", "كل الأيام والحزم"],
  ["sjjHasil", "Hasilnya", "Result", "النتيجة"], ["sjjGeser", "Jam lain digeser supaya tidak bertumpuk", "Other periods shift so nothing overlaps", "تُزاح الحصص الأخرى حتى لا تتداخل"],
  ["sjjBalik", "Jam selesai harus sesudah jam mulai.", "The end time must be after the start time.", "يجب أن تكون النهاية بعد البداية."], ["sjjIsi", "Isi jam mulai dan jam selesai.", "Enter the start and end times.", "أدخل وقت البداية ووقت النهاية."],
  ["sjjPanjang", "Jam ini jadi {0} menit, terlalu panjang. Periksa jam selesainya.", "This period would be {0} minutes, which is too long. Check the end time.", "ستصبح مدة هذه الحصة {0} دقيقة، وهي طويلة جدًا. راجع وقت النهاية."], ["sjjJadi", "Jadikan {0}", "Use {0}", "اجعلها {0}"],
  ["sjjJauh", "{0}: jam lain harus bergeser terlalu jauh. Periksa jamnya.", "{0}: other periods would shift too far. Check the times.", "{0}: ستُزاح الحصص الأخرى كثيرًا. راجع الأوقات."],
  ["sjjBtk", "Guru bentrok bertambah {0} jam karena perubahan ini.", "This change adds {0} teacher clashes.", "يزيد هذا التغيير تعارض المعلمين بمقدار {0} حصص."], ["sjjWkt", "{0} jam jadi di luar waktu guru.", "{0} periods would fall outside teacher availability.", "ستصبح {0} حصص خارج أوقات المعلمين."],
  ["sjjSimpanN", "Simpan untuk {0} hari", "Save for {0} days", "حفظ لعدد {0} من الأيام"], ["sjjOk", "Jam diubah di {0} hari", "Periods updated on {0} days", "عُدّلت الحصص في {0} من الأيام"],
].forEach(([k, a, b, c]) => { I18N.id[k] = a; I18N.en[k] = b; I18N.ar[k] = c; });

let SJJ = null;
const _sjjPaket = () => [...new Set(_jsuKelasUrut().map((k) => k.program || "Umum"))], _sjjPola = (p, h) => ((JSU.d.pola || {})[p] || {})[h] || [];
// jam yang sepadan di hari atau paket lain: yang sebagian besar berimpit dengan jam yang sedang diubah
function _sjjPas(p, h) {
  if (p === SJJ.p && h === SJJ.h) return _sjjPola(p, h).find((x) => x.id === SJJ.sid) || null; const a = SJJ.a0, b = SJJ.b0; let r = null, n0 = 0.5;
  _sjjPola(p, h).forEach((x) => { const m = _jsuMnt(x.m), s = _jsuMnt(x.s), n = (Math.min(b, s) - Math.max(a, m)) / Math.max(b - a, s - m); if (n > n0) { n0 = n; r = x; } }); return r;
}
const _sjjBisa = (p, h) => (SJJ.sid ? !!_sjjPas(p, h) : p === SJJ.p && h === SJJ.h ? true : _sjjPola(p, h).length > 0);
const _sjjHari = () => JS_HARI.filter((h) => [...SJJ.P].some((p) => _sjjBisa(p, h)) || h === SJJ.h);
const _sjjSasaran = () => [...SJJ.P].flatMap((p) => [...SJJ.H].filter((h) => _sjjBisa(p, h)).map((h) => [p, h]));

// Hitung jam satu hari sesudah perubahan. Jam sebelumnya digeser mundur, jam sesudahnya digeser maju, lamanya tetap.
function _sjjHitung(p, h, m, s) {
  const L = _sjjPola(p, h).map((x) => ({ id: x.id, m: _jsuMnt(x.m), s: _jsuMnt(x.s) })).sort((a, b) => a.m - b.m), lama = SJJ.sid ? _sjjPas(p, h) : null, i0 = lama ? L.findIndex((x) => x.id === lama.id) : -1, dekat = i0 >= 0 && Math.abs(m - L[i0].m) <= 120, A = [], B = [], baru = { id: lama ? lama.id : "", m, s, ini: 1 }; let jauh = 0;
  L.forEach((x, i) => { if (i !== i0) (dekat ? i < i0 : x.m < m) ? A.push(x) : B.push(x); });
  const pindah = (x, d) => { x.m += d; x.s += d; x.g = 1; jauh = Math.max(jauh, Math.abs(d)); }; let u = s; B.forEach((x) => { if (x.m < u) pindah(x, u - x.m); u = x.s; }); u = m; A.slice().reverse().forEach((x) => { if (x.s > u) pindah(x, u - x.s); u = x.m; });
  const H = [...A, baru, ...B]; return { H, gagal: jauh > 120 || H[0].m < 0 || H[H.length - 1].s > 1439 };
}
function _sjjUji() { // { salah, saran, R: [[p, h, hasil]], btk, wkt }
  const a = jamBaca(SJJ.m), b = jamBaca(SJJ.s); if (!a || !b) return { salah: t("sjjIsi") }; const m = _jsuMnt(a), s = _jsuMnt(b), siang = s - 720 > m && s - 720 - m <= 120 ? _jsuJam(s - 720) : "", sore = s <= m && s + 720 > m && s + 720 - m <= 120 ? _jsuJam(s + 720) : "";
  if (s <= m) return { salah: t("sjjBalik"), saran: sore }; if (s - m > 180) return { salah: brT("sjjPanjang", s - m), saran: siang };
  const R = _sjjSasaran().map(([p, h]) => [p, h, _sjjHitung(p, h, m, s)]), g = R.find((x) => x[2].gagal); if (g) return { salah: brT("sjjJauh", `${_sjH(g[1])} ${_sjPr(g[0])}`), lama: s - m };
  const d0 = JSU.d, x0 = _sjPeriksa(); let x1; try { JSU.d = { ...d0, pola: _sjjJadi(R) }; x1 = _sjPeriksa(); } finally { JSU.d = d0; }
  return { R, lama: s - m, btk: x1.bentrok - x0.bentrok, wkt: x1.waktu.length - x0.waktu.length };
}
function _sjjJadi(R) { const pola = structuredClone(JSU.d.pola || {}); R.forEach(([p, h, x]) => { (pola[p] = pola[p] || {})[h] = x.H.map((y) => ({ id: y.id || _jsuId(), m: _jsuJam(y.m), s: _jsuJam(y.s) })); }); return pola; }

jsuUbahJam = function (p, h, sid) {
  const l = _sjjPola(p, h), s = l.find((x) => x.id === sid), a = l[l.length - 1], L = a ? _jsuMnt(a.s) - _jsuMnt(a.m) : 45, m0 = s ? s.m : a ? a.s : "07:30", s0 = s ? s.s : _jsuJam(Math.min(1439, _jsuMnt(m0) + L));
  SJJ = { p, h, sid: s ? sid : "", m: m0, s: s0, a0: _jsuMnt(m0), b0: _jsuMnt(s0), H: new Set([h]), P: new Set([p]) }; _sjjLukis();
};
function _sjjLukis() {
  const P = _sjjPaket(), H = _sjjHari(), chip = (v, n, on, kunci, k) => `<label><input type="checkbox" ${on ? "checked" : ""} ${kunci ? "disabled" : ""} onchange="_sjjPilih('${k}','${_sjProg(v)}',this.checked)"><span>${n}</span></label>`, penuh = P.every((p) => SJJ.P.has(p)) && H.every((h) => SJJ.H.has(h)), pe = _sjProg(SJJ.p);
  njLukis("sjJam", `${njKp("jam", t(SJJ.sid ? "sjUbJam" : "sjTmbJam"), `${_sjH(SJJ.h)} · <bdi>${_sjE(_sjPr(SJJ.p))}</bdi>`)}<section class="bd-kt3"><div class="sj-2">${[["jsj-m", "sjMulai", "m"], ["jsj-s", "sjSelesai", "s"]].map(([id, l, k]) => _sjF(t(l), jam24(id, SJJ[k], `oninput="SJJ.${k}=this.value;_sjjHasil()"`))).join("")}</div><p class="hr-ket">${t("sjjKet")}</p></section>
    <section class="bd-kt3"><h4>${t("sjjUntuk")}</h4><div class="sj-hr">${H.map((h) => chip(h, _sjH(h), SJJ.H.has(h), h === SJJ.h, "H")).join("")}</div>${P.length > 1 ? `<div class="sj-hr">${P.map((p) => chip(p, `<bdi>${_sjE(_sjPr(p))}</bdi>`, SJJ.P.has(p), p === SJJ.p, "P")).join("")}</div>` : ""}${penuh ? "" : `<button type="button" class="btn btn-outline" onclick="_sjjSemua()">${t("sjjSemua")}</button>`}</section>
    <section class="bd-kt3 sjj-h" aria-live="polite"><h4>${t("sjjHasil")}</h4><div id="sjj-h"></div></section>${_sjKk("sjjSimpan()", undefined, SJJ.sid ? `<button type="button" class="btn btn-outline nj-merah" onclick="jsuHapusJam('${pe}','${SJJ.h}','${SJJ.sid}')">${t("sjHapus")}</button>` : "")}`, false); _sjjHasil();
}
function _sjjPilih(k, v, on) { SJJ[k][on ? "add" : "delete"](v); _sjjLukis(); }
function _sjjSemua() { _sjjPaket().forEach((p) => SJJ.P.add(p)); _sjjHari().forEach((h) => SJJ.H.add(h)); _sjjLukis(); }
function _sjjHasil() {
  const w = qs("sjj-h"); if (!w) return; const x = _sjjUji(), tb = document.querySelector('.nj[data-nj="sjJam"] .nj-kk .btn-accent'); tb.disabled = !!x.salah; tb.textContent = x.R && x.R.length > 1 ? brT("sjjSimpanN", x.R.length) : t("sjSimpan");
  if (x.salah) return void (w.innerHTML = `<p class="sjj-p sjj-no">${_sjE(x.salah)}</p>${x.saran ? `<button type="button" class="btn btn-outline" onclick="SJJ.s='${x.saran}';_sjjLukis()">${brT("sjjJadi", _abPukul(x.saran))}</button>` : ""}`);
  // hari yang hasilnya sama persis ditulis satu kali
  const G = {}; x.R.forEach(([p, h, r]) => { const k = r.H.map((y) => [y.m, y.s, y.g || "", y.ini || ""].join()).join("|"); (G[k] = G[k] || { r, L: {} }).L[p] = [...(G[k].L[p] || []), h]; });
  w.innerHTML = `<p class="hr-ket">${brT("sjjLama", x.lama)}${x.R.some((q) => q[2].H.some((y) => y.g)) ? ` · ${t("sjjGeser")}` : ""}</p>${Object.values(G).map(({ r, L }) => `<div class="sjj-b"><small>${Object.entries(L).map(([p, h]) => `<bdi>${_sjE(_sjPr(p))}</bdi>: ${h.map(_sjH).join(", ")}`).join(" · ")}</small><div>${r.H.map((y, i) => `<span class="${y.ini ? "sjj-i" : y.g ? "sjj-g" : ""}" data-angka-diam><i data-angka-diam>${i + 1}</i><bdi dir="ltr">${_abPukul(_jsuJam(y.m))}–${_abPukul(_jsuJam(y.s))}</bdi></span>`).join("")}</div></div>`).join("")}${x.btk > 0 ? `<p class="sjj-p sjj-no">${brT("sjjBtk", x.btk)}</p>` : ""}${x.wkt > 0 ? `<p class="sjj-p">${brT("sjjWkt", x.wkt)}</p>` : ""}`;
}
function sjjSimpan() { // satu kali simpan untuk semua hari, jadi satu kali Urungkan juga cukup
  const x = _sjjUji(); if (x.salah) return _sjjHasil(); const J = _sjjJadi(x.R), P = [...new Set(x.R.map((r) => r[0]))]; closeModal(); _jsuSimpan({ pola: Object.fromEntries(P.map((p) => [p, J[p]])) }); jsuGambar(); toast(brT("sjjOk", x.R.length), "ok");
}
