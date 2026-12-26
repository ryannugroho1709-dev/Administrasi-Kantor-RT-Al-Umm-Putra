// ============================================================
//  PAPAN RUMUS MATEMATIKA (27 Des 2026) — dipakai index.html, santri.html, portal.html
//  • Rumus disimpan di dalam teks biasa sebagai \( … \) (LaTeX), jadi soal lama tidak berubah & tidak ada kolom baru.
//  • Di mana pun teks itu tampil, rumusnya digambar otomatis (pengamat halaman) — tidak perlu mengubah tiap layar.
//  • Jawaban ISIAN disimpan sebagai teks biasa (3/4 · x² · √5) supaya bisa dicocokkan dengan kunci.
//  • Pustaka MathLive (MIT) di assets/vendor: tampil.js (±113 KB) dimuat hanya bila ada rumus, tulis.js (±230 KB) hanya saat papan dibuka.
//  Pasang di layar baru: beri wadah atribut data-rumus-lingkup, lalu RUMUS.tombol(). Kotak isian: data-rumus="teks" (disisipkan) / "isi" (mengganti seluruh isi).
// ============================================================
const RUMUS = (() => {
  const DASAR = new URL("assets/vendor/mathlive-0.111.4/", document.baseURI).href;
  const e = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const RE = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  const ada = (t) => /\\[(\[]/.test(t || "");

  // ── LaTeX → teks biasa ────────────────────────────────────
  const ATAS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", n: "ⁿ", x: "ˣ", "(": "⁽", ")": "⁾" };
  const BAWAH = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", n: "ₙ", x: "ₓ", a: "ₐ" };
  const S = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", vartheta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
    Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    times: "×", cdot: "·", ast: "*", div: ":", pm: "±", mp: "∓", le: "≤", leq: "≤", leqslant: "≤", ge: "≥", geq: "≥", geqslant: "≥", ne: "≠", neq: "≠", lt: "<", gt: ">", approx: "≈", equiv: "≡", cong: "≅", sim: "∼", propto: "∝", infty: "∞", exponentialE: "e", imaginaryI: "i", differentialD: "d",
    angle: "∠", measuredangle: "∠", triangle: "△", square: "□", parallel: "∥", nparallel: "∦", perp: "⊥", bot: "⊥", degree: "°", circ: "°", in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", supset: "⊃", supseteq: "⊇", cup: "∪", cap: "∩", emptyset: "∅", varnothing: "∅", setminus: "∖", forall: "∀", exists: "∃", neg: "¬", lnot: "¬", land: "∧", wedge: "∧", lor: "∨", vee: "∨",
    to: "→", rightarrow: "→", leftarrow: "←", Rightarrow: "⇒", implies: "⇒", Leftrightarrow: "⇔", iff: "⇔", mapsto: "↦", therefore: "∴", because: "∵", sum: "Σ", prod: "∏", int: "∫", partial: "∂", nabla: "∇", ldots: "…", dots: "…", cdots: "…", vdots: "⋮", mid: "|", vert: "|", lvert: "|", rvert: "|", Vert: "‖", lbrace: "{", rbrace: "}", lbrack: "[", rbrack: "]", lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉", prime: "′", percent: "%", colon: ":", R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" };
  const FUNGSI = new Set("sin cos tan cot sec csc arcsin arccos arctan log ln lim max min gcd det exp mod".split(" "));
  const BB = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" };
  function teks(latex) {
    const t = String(latex || "").match(/\\[a-zA-Z]+\*?|\\[\s\S]|[\s\S]/g) || []; let i = 0;
    const spasi = () => { while (/^\s$/.test(t[i] || "")) i++; };
    const majemuk = (x) => /[+\-−×·:=\/ ]/.test(x.replace(/^[-−]/, "")) && !/^\([^()]*\)$/.test(x);
    const kurung = (x) => (majemuk(x) || /^[-−]/.test(x) ? `(${x})` : x);
    const kelompok = () => { spasi(); if (t[i] === "{") { i++; const h = urai("}"); i++; return h; } return satu(""); };
    const mentah = () => { spasi(); if (t[i] !== "{") return t[i++] || ""; let d = 1, h = ""; i++; while (i < t.length) { if (t[i] === "{") d++; if (t[i] === "}" && !--d) { i++; break; } h += t[i++]; } return h; };
    const pangkat = (x, peta, tanda) => (x && [...x].every((c) => peta[c]) ? [...x].map((c) => peta[c]).join("") : tanda + (x.length > 1 ? `(${x})` : x));
    function satu(depan) {
      const c = t[i++]; if (c === undefined) return "";
      if (c === "{") { i--; return kelompok(); }
      if (c === "^") { const x = kelompok(); return x === "°" || /^′+$/.test(x) ? x : pangkat(x, ATAS, "^"); }
      if (c === "_") return pangkat(kelompok(), BAWAH, "_");
      if (c === "~") return " ";
      if (c === "&") return ", ";
      if (/^\s$/.test(c)) return "";
      if (c[0] !== "\\" || c.length < 2) return c;
      const p = c.slice(1).replace(/\*$/, "");
      if (/^[dtc]?frac$/.test(p)) { const a = kelompok(), b = kelompok(); return (/\d$/.test(depan) && /^\d+$/.test(a) && /^\d+$/.test(b) ? " " : "") + (a.length > 1 && majemuk(a) ? `(${a})` : a) + "/" + (/^[\dπ.,]+$|^.$/.test(b) ? b : `(${b})`.replace(/^\(\((.*)\)\)$/, "($1)")); }
      if (/^[dt]?binom$/.test(p)) { const a = kelompok(), b = kelompok(); return `C(${a}, ${b})`; }
      if (p === "sqrt") { let n = ""; spasi(); if (t[i] === "[") { i++; n = urai("]"); i++; } const x = kelompok(); return (n && n !== "2" ? pangkat(n, ATAS, "") : "") + "√" + (x.length > 1 && !/^[\d.,]+$/.test(x) ? `(${x})`.replace(/^\(\((.*)\)\)$/, "($1)") : x); }
      if (p === "left" || p === "right" || p === "middle") { spasi(); if (t[i] === ".") { i++; return ""; } return ""; }
      if (/^(big|Big|bigg|Bigg)[lrm]?$|^(display|text|script)style$|^limits$|^nolimits$/.test(p)) return "";
      if (p === "placeholder") { mentah(); return "…"; }
      if (p === "text" || p === "textrm" || p === "mbox") return mentah();
      if (p === "mathbb") { const x = mentah(); return BB[x] || x; }
      if (/^(mathrm|operatorname|mathit|mathbf|mathsf|boldsymbol|bm|mathcal|displaylines|boxed)$/.test(p)) { const x = kelompok(); return p === "operatorname" ? x + " " : x; }
      if (p === "overline" || p === "bar") return [...kelompok()].map((x) => x + "\u0305").join("");
      if (p === "vec" || p === "overrightarrow") return [...kelompok()].map((x) => x + "\u20D7").join("");
      if (p === "hat" || p === "widehat") return kelompok() + "\u0302";
      if (p === "begin") { const nama = mentah(); if (nama === "array") mentah(); const isi = urai("\\end"); i++; mentah(); const rapi = isi.replace(/\s*;\s*$/, ""); return nama === "cases" ? `{ ${rapi} }` : nama === "vmatrix" ? `|${rapi}|` : `[${rapi}]`; }
      if (p === "\\") return "; ";
      if (FUNGSI.has(p)) { spasi(); return p + (/^[\^_]$/.test(t[i] || "") || /^[({]$/.test(t[i] || "") ? "" : " "); }
      if (S[p]) return S[p];
      if (/^[%$#&_{}|]$/.test(p)) return p;
      if (/^[,;:! ]$|^quad$|^qquad$/.test(p)) return p === "!" ? "" : " ";
      return p.length > 1 ? p : "";
    }
    function urai(henti) { let h = ""; while (i < t.length && t[i] !== henti) h += satu(h); return h; }
    return urai(null).replace(/ {2,}/g, " ").trim();
  }
  // semua \( … \) di dalam satu teks → teks biasa (untuk Word, papan 3D, pencocokan kata)
  const teksSemua = (s) => (ada(s) ? String(s).replace(RE, (m, a, b) => teks(a || b)) : String(s ?? ""));

  // ── teks biasa → LaTeX (untuk mengubah lagi jawaban isian) ──
  function dariTeks(s) {
    const balik = (peta) => Object.fromEntries(Object.entries(peta).map(([a, b]) => [b, a])), A = balik(ATAS), B = balik(BAWAH);
    let x = String(s || "").trim().replace(/−/g, "-");
    x = x.replace(new RegExp(`(\\^?)([${Object.keys(A).join("")}]+)√(\\([^()]*\\)|[\\d.,]+|\\p{L})`, "gu"), (m, _, n, y) => `\\sqrt[${[...n].map((c) => A[c]).join("")}]{${y.replace(/^\((.*)\)$/, "$1")}}`);
    x = x.replace(/√(\([^()]*\)|[\d.,]+|\p{L})/gu, (m, y) => `\\sqrt{${y.replace(/^\((.*)\)$/, "$1")}}`);
    x = x.replace(/(\d) +(\d+)\/(\d+)/g, "$1\\frac{$2}{$3}").replace(/(\([^()]*\)|\\sqrt\{[^{}]*\}|[\d.,]*\p{L}(?:\p{No})*|[\d.,]+)\/(\([^()]*\)|\\sqrt\{[^{}]*\}|[\d.,]*\p{L}|[\d.,]+)/gu, (m, a, b) => `\\frac{${a.replace(/^\((.*)\)$/, "$1")}}{${b.replace(/^\((.*)\)$/, "$1")}}`);
    x = x.replace(new RegExp(`[${Object.keys(A).join("")}]+`, "g"), (m) => `^{${[...m].map((c) => A[c]).join("")}}`).replace(new RegExp(`[${Object.keys(B).join("")}]+`, "g"), (m) => `_{${[...m].map((c) => B[c]).join("")}}`);
    x = x.replace(/\^\(([^()]*)\)/g, "^{$1}").replace(/(\d),(\d)/g, "$1{,}$2").replace(/%/g, "\\%");
    const SB = { "×": "\\times ", "·": "\\cdot ", "≤": "\\le ", "≥": "\\ge ", "≠": "\\ne ", "±": "\\pm ", "π": "\\pi ", "°": "^{\\circ}", "∞": "\\infty ", "<": "\\lt ", ">": "\\gt " };
    return x.replace(/[×·≤≥≠±π°∞<>]/g, (c) => SB[c]);
  }

  // ── menampilkan rumus ─────────────────────────────────────
  let mesin = null, janji = null;
  function siap() {
    if (mesin) return Promise.resolve(mesin);
    if (!document.getElementById("rms-css")) document.head.insertAdjacentHTML("beforeend", `<link id="rms-css" rel="stylesheet" href="${DASAR}tampil.css">`);
    return (janji = janji || import(DASAR + "tampil.js").then((m) => (mesin = m)).catch((x) => { janji = null; throw x; }));
  }
  const BESAR = /\\(d?frac|sum|int|lim|prod|binom|begin)/;
  const gambar = (l) => { try { return mesin.convertLatexToMarkup((BESAR.test(l) ? "\\displaystyle " : "") + l); } catch (x) { return e(teks(l)); } };
  const html = (l) => `<span class="rms" dir="ltr" role="math" aria-label="${e(teks(l))}" data-l="${e(l)}">${mesin ? gambar(l) : `<span class="rms-tunggu">${e(teks(l))}</span>`}</span>`;
  // HTML yang sudah di-escape → HTML dengan rumus tergambar (jendela cetak). Panggil siap() dulu.
  const LEPAS = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#39;": "'" };
  const htmlSemua = (h) => (ada(h) ? String(h).replace(RE, (m, a, b) => html((a || b).replace(/&(lt|gt|amp|quot|#39);/g, (c) => LEPAS[c]))) : String(h ?? ""));
  const tautanCss = () => `<link rel="stylesheet" href="${DASAR}tampil.css"><style>.rms{display:inline-block;vertical-align:middle;direction:ltr;unicode-bidi:isolate;line-height:1.2;white-space:nowrap}</style>`;
  function ukur(el) { el.classList.remove("panjang"); const w = el.parentElement; if (w && w.clientWidth && el.scrollWidth > el.clientWidth + 1) el.classList.add("panjang"); }
  const LEWAT = "textarea,input,script,style,math-field,.rms,[contenteditable=true]";
  function lukis(akar) {
    if (akar.nodeType === 3 ? !ada(akar.data) : !ada(akar.textContent)) return;
    const jalan = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT), simpul = [];
    if (akar.nodeType === 3) simpul.push(akar); else while (jalan.nextNode()) simpul.push(jalan.currentNode);
    let perlu = false;
    for (const n of simpul) {
      if (!ada(n.data) || !n.parentElement || n.parentElement.closest(LEWAT)) continue;
      RE.lastIndex = 0; if (!RE.test(n.data)) continue;
      const w = document.createElement("template"); let akhir = 0, h = ""; RE.lastIndex = 0;
      for (const m of n.data.matchAll(RE)) { h += e(n.data.slice(akhir, m.index)) + html(m[1] || m[2]); akhir = m.index + m[0].length; }
      w.innerHTML = h + e(n.data.slice(akhir)); const baru = [...w.content.querySelectorAll(".rms")]; n.replaceWith(w.content); perlu = true;
      if (mesin) baru.forEach(ukur);
    }
    if (perlu && !mesin) siap().then(() => document.querySelectorAll(".rms").forEach((el) => { if (el.querySelector(".rms-tunggu")) { el.innerHTML = gambar(el.dataset.l); ukur(el); } })).catch(() => { /* tetap tampil sebagai teks biasa */ });
  }

  // ── kotak tulis: rumus tampil sebagai ⟦(-b±√D)/(2a)⟧, bukan kode ──
  // f.value tetap mengembalikan \( … \) sehingga semua kode lama (oninput="…this.value") tidak perlu tahu. Yang disimpan tidak berubah.
  const TA = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value"), IN = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"), des = (f) => (f.tagName === "TEXTAREA" ? TA : IN);
  const KEPING = /⟦([^⟦⟧]*)⟧/g, tampak = (f) => des(f).get.call(f);
  const keping = (f, l) => { const t = teks(l).replace(/[⟦⟧]/g, "") || "rumus"; f._rms.set(t, l); return `⟦${t}⟧`; };
  const singkat = (f, v) => String(v ?? "").replace(RE, (m, a, b) => keping(f, a || b)), lengkap = (f, v) => v.replace(KEPING, (m, t) => (f._rms.has(t) ? `\\(${f._rms.get(t)}\\)` : t));
  function pasang(f) {
    if (f._rms || (f.dataset.rumus || "latex") !== "latex") return; f._rms = new Map();
    const v = tampak(f), a = f.selectionStart;
    Object.defineProperty(f, "value", { configurable: true, get() { return lengkap(f, tampak(f)); }, set(x) { des(f).set.call(f, singkat(f, x)); } });
    if (ada(v)) { f.value = v; if (document.activeElement === f) try { f.setSelectionRange(a, a); } catch (x) { /* abaikan */ } }
    f.addEventListener("beforeinput", (ev) => { // ⌫ tepat setelah rumus = menghapus satu rumus utuh
      const a = f.selectionStart; if (ev.inputType !== "deleteContentBackward" || a !== f.selectionEnd || !ev.cancelable) return;
      const t = tampak(f); if (t[a - 1] !== "⟧") return; const b = t.lastIndexOf("⟦", a); if (b < 0) return;
      ev.preventDefault(); f.setRangeText("", b, a, "end"); f.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  // ── pratinjau di bawah kotak tulis ────────────────────────
  const KOTAK = "[data-rumus-lingkup] textarea,[data-rumus-lingkup] input:not([type]),[data-rumus-lingkup] input[type=text]";
  const lihatKe = new WeakMap();
  function pratinjau(f) {
    let p = lihatKe.get(f); const m = f.dataset.rumus;
    let isi = ada(f.value) ? f.value : m === "isi" && /\d\s*\/\s*\d|[√²³⁴-⁹ⁿ^]/.test(f.value) && f.value.length < 60 && !/[a-z]{3}/i.test(f.value) ? `\\(${dariTeks(f.value)}\\)` : "";
    if (!isi) { if (p) { p.remove(); lihatKe.delete(f); } return; }
    if (p && p.isConnected && p.dataset.isi === isi) return;
    if (!p || !p.isConnected) {
      const inang = f.closest(".uje-opsi-baris,.uje-jodoh-baris,.bs-opsi-ed .r,label") || f;
      p = document.createElement("div"); p.className = "rms-lihat"; p.dir = "auto"; lihatKe.set(f, p); // label: jangan di dalamnya, supaya ketukan tidak melompat ke kotak
      const ekor = f.closest("[data-rumus-pratinjau]"); (ekor && ekor.contains(inang) && ekor !== inang ? ekor : inang).after(p);
      p.addEventListener("click", (ev) => { const r = ev.target.closest(".rms"); if (r) { ev.preventDefault(); buka(f, [...p.querySelectorAll(".rms")].indexOf(r)); } });
    }
    p.dataset.isi = isi; p.innerHTML = `<small>👁️ Tampilannya${m === "isi" ? "" : " · ketuk rumus untuk mengubah"}</small>${e(isi)}`;
  }
  let antre = 0;
  const pindai = () => { antre = 0; document.querySelectorAll(KOTAK).forEach((f) => { pasang(f); pratinjau(f); }); };
  function mulai() {
    lukis(document.body);
    new MutationObserver((d) => {
      for (const m of d) { if (m.type === "characterData") lukis(m.target); else m.addedNodes.forEach((n) => { if (n.nodeType === 1 || n.nodeType === 3) lukis(n); }); }
      if (!antre) antre = requestAnimationFrame(pindai);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("focusin", (ev) => { if (ev.target.matches && ev.target.matches(KOTAK)) ev.target.closest("[data-rumus-lingkup]")._rumusTerakhir = ev.target; });
    document.addEventListener("input", (ev) => { if (ev.target.matches && ev.target.matches(KOTAK)) pratinjau(ev.target); });
    pindai();
  }

  // ── isi papan ─────────────────────────────────────────────
  // [latex yang disisipkan, keterangan, latex untuk gambar tombol (bila beda)] · #@ = isi sebelum kursor, #? = kotak kosong
  const K = "\\square";
  const TAB = {
    dasar: ["➕ Dasar", "37,99,235", 1, [["\\frac{#?}{#?}", "pecahan", `\\frac{${K}}{${K}}`], ["#?\\frac{#?}{#?}", "campuran", `${K}\\frac{${K}}{${K}}`], ["\\%", "persen"], ["#@^{2}", "kuadrat", "x^2"], ["#@^{3}", "kubik", "x^3"], ["#@^{#?}", "pangkat", `x^{${K}}`], ["\\sqrt{#?}", "akar", `\\sqrt{${K}}`], ["\\sqrt[3]{#?}", "akar 3", `\\sqrt[3]{${K}}`], ["^{\\circ}", "derajat", "x^{\\circ}"], ["\\lt", "kurang dari"], ["\\gt", "lebih dari"], ["\\le", "kurang / sama"], ["\\ge", "lebih / sama"], ["\\ne", "tidak sama"], ["\\approx", "kira-kira"], ["\\text{ cm}", "cm"], ["\\text{ cm}^{2}", "cm²"], ["\\text{ cm}^{3}", "cm³"], ["\\text{ m}", "m"], ["\\text{ km}", "km"], ["\\text{ kg}", "kg"], ["\\text{ liter}", "liter"], ["\\text{Rp}", "rupiah"], ["\\ldots", "titik-titik"]]],
    huruf: ["🔤 Huruf", "100,116,139", 1, "x y z a b c d e f g h i j k l m n o p q r s t u v w A B C D E F G H K L M N O P Q R S T V X Y".split(" ").map((h) => [h, ""])],
    geo: ["📐 Geometri", "13,148,136", 1, [["\\angle", "sudut"], ["\\angle ABC", "sudut ABC"], ["\\triangle", "segitiga"], ["\\triangle ABC", "segitiga ABC"], ["\\parallel", "sejajar"], ["\\perp", "tegak lurus"], ["\\cong", "kongruen"], ["\\sim", "sebangun"], ["\\overline{#?}", "ruas garis", "\\overline{AB}"], ["\\pi", "pi"], ["^{\\circ}", "derajat", "x^{\\circ}"], ["#@^{\\prime}", "aksen", "A'"], ["\\pi r^{2}", "luas lingkaran"], ["2\\pi r", "keliling"]]],
    aljabar: ["🔣 Aljabar", "124,58,237", 2, [["#@_{#?}", "indeks", `x_{${K}}`], ["#@^{#?}", "pangkat", `x^{${K}}`], ["#@^{-1}", "invers", "x^{-1}"], ["\\sqrt[#?]{#?}", "akar ke-n", `\\sqrt[n]{${K}}`], ["\\left|#?\\right|", "nilai mutlak", "|x|"], ["\\pm", "plus minus"], ["\\cdot", "kali titik"], ["\\infty", "tak hingga"], ["\\begin{cases}#? \\\\ #?\\end{cases}", "sistem", "\\begin{cases}x\\\\y\\end{cases}"], ["\\left(#?\\right)", "kurung", `(${K})`], ["\\left\\{#?\\right\\}", "kurawal", `\\{${K}\\}`], ["\\left[#?\\right]", "siku", `[${K}]`], ["\\propto", "sebanding"], ["\\equiv", "ekuivalen"], ["\\Rightarrow", "maka"], ["\\Leftrightarrow", "jika hanya jika"], ["#@!", "faktorial", "n!"], ["\\binom{#?}{#?}", "kombinasi", "\\binom{n}{r}"], ["\\bmod", "sisa bagi", "\\text{mod}"], ["\\mid", "habis membagi"], ["\\overline{#?}", "rata-rata", "\\bar{x}"]]],
    yunani: ["🏛️ Yunani", "217,119,6", 2, [["\\alpha", "alpha"], ["\\beta", "beta"], ["\\gamma", "gamma"], ["\\delta", "delta"], ["\\Delta", "Delta"], ["\\epsilon", "epsilon"], ["\\zeta", "zeta"], ["\\eta", "eta"], ["\\theta", "theta"], ["\\Theta", "Theta"], ["\\iota", "iota"], ["\\kappa", "kappa"], ["\\lambda", "lambda"], ["\\Lambda", "Lambda"], ["\\mu", "mu"], ["\\nu", "nu"], ["\\xi", "xi"], ["\\pi", "pi"], ["\\Pi", "Pi"], ["\\rho", "rho"], ["\\sigma", "sigma"], ["\\Sigma", "Sigma"], ["\\tau", "tau"], ["\\phi", "phi"], ["\\Phi", "Phi"], ["\\chi", "chi"], ["\\psi", "psi"], ["\\Psi", "Psi"], ["\\omega", "omega"], ["\\Omega", "Omega"], ["\\Gamma", "Gamma"]]],
    himpunan: ["⭕ Himpunan", "219,39,119", 2, [["\\in", "anggota"], ["\\notin", "bukan anggota"], ["\\subset", "bagian"], ["\\subseteq", "bagian/sama"], ["\\cup", "gabungan"], ["\\cap", "irisan"], ["\\emptyset", "kosong"], ["\\setminus", "selisih"], ["#@^{c}", "komplemen", "A^{c}"], ["\\mathbb{N}", "asli"], ["\\mathbb{Z}", "bulat"], ["\\mathbb{Q}", "rasional"], ["\\mathbb{R}", "real"], ["\\mathbb{C}", "kompleks"], ["\\forall", "untuk semua"], ["\\exists", "ada"], ["\\land", "dan"], ["\\lor", "atau"], ["\\neg", "bukan"], ["\\Rightarrow", "maka"], ["\\Leftrightarrow", "jhj"], ["\\therefore", "jadi"]]],
    fungsi: ["📈 Fungsi", "8,145,178", 3, [["\\sin", "sinus"], ["\\cos", "cosinus"], ["\\tan", "tangen"], ["\\cot", "cotangen"], ["\\sec", "secan"], ["\\csc", "cosecan"], ["\\sin^{-1}", "arc sin"], ["\\cos^{-1}", "arc cos"], ["\\tan^{-1}", "arc tan"], ["\\log", "log"], ["^{#?}\\log #?", "log basis", "{}^{a}\\log b"], ["\\log_{#?}", "log basis", "\\log_{a}"], ["\\ln", "ln"], ["e^{#?}", "eksponen", "e^{x}"], ["f(x)", "fungsi"], ["f^{-1}(x)", "invers"], ["(f\\circ g)(x)", "komposisi"], ["\\left\\lfloor #?\\right\\rfloor", "lantai", "\\lfloor x\\rfloor"], ["\\left\\lceil #?\\right\\rceil", "atap", "\\lceil x\\rceil"]]],
    kalkulus: ["∫ Kalkulus", "220,38,38", 3, [["\\lim_{x\\to #?}", "limit", "\\lim_{x\\to a}"], ["\\lim_{x\\to\\infty}", "limit ∞"], ["\\sum_{#?}^{#?}", "sigma", "\\sum_{i=1}^{n}"], ["\\prod_{#?}^{#?}", "hasil kali", "\\prod_{i=1}^{n}"], ["\\int #?\\,dx", "integral", "\\int f\\,dx"], ["\\int_{#?}^{#?}#?\\,dx", "tentu", "\\int_{a}^{b}"], ["\\frac{dy}{dx}", "turunan"], ["\\frac{d}{dx}", "turunan"], ["f'(x)", "turunan"], ["f''(x)", "turunan 2"], ["\\partial", "parsial"], ["\\to", "menuju"], ["\\infty", "tak hingga"]]],
    matriks: ["▦ Matriks", "79,70,229", 3, [["\\begin{pmatrix}#? & #? \\\\ #? & #?\\end{pmatrix}", "2 × 2", "\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}"], ["\\begin{pmatrix}#? & #? & #? \\\\ #? & #? & #? \\\\ #? & #? & #?\\end{pmatrix}", "3 × 3", "(3{\\times}3)"], ["\\begin{pmatrix}#? \\\\ #?\\end{pmatrix}", "kolom 2", "\\begin{pmatrix}x\\\\y\\end{pmatrix}"], ["\\begin{pmatrix}#? \\\\ #? \\\\ #?\\end{pmatrix}", "kolom 3", "\\begin{pmatrix}x\\\\y\\\\z\\end{pmatrix}"], ["\\begin{vmatrix}#? & #? \\\\ #? & #?\\end{vmatrix}", "determinan", "\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}"], ["\\det", "det"], ["#@^{T}", "transpos", "A^{T}"], ["#@^{-1}", "invers", "A^{-1}"], ["\\vec{#?}", "vektor", "\\vec{a}"], ["\\overrightarrow{#?}", "vektor AB", "\\overrightarrow{AB}"], ["\\left|\\vec{#?}\\right|", "panjang", "|\\vec{a}|"], ["\\hat{#?}", "satuan", "\\hat{i}"], ["\\cdot", "titik"], ["\\times", "silang"]]],
    jadi: ["⭐ Rumus jadi", "202,138,4", 1, [["L=p\\times l", "luas persegi panjang", 0, 1], ["L=\\frac{a\\times t}{2}", "luas segitiga", 0, 1], ["L=\\pi r^{2}", "luas lingkaran", 0, 1], ["K=2\\pi r", "keliling lingkaran", 0, 1], ["V=p\\times l\\times t", "volume balok", 0, 1], ["\\text{kecepatan}=\\frac{\\text{jarak}}{\\text{waktu}}", "kecepatan", 0, 1],
      ["a^{2}+b^{2}=c^{2}", "Pythagoras", 0, 2], ["m=\\frac{y_{2}-y_{1}}{x_{2}-x_{1}}", "gradien", 0, 2], ["U_{n}=a+(n-1)b", "suku aritmetika", 0, 2], ["S_{n}=\\frac{n}{2}(2a+(n-1)b)", "jumlah aritmetika", 0, 2], ["U_{n}=ar^{n-1}", "suku geometri", 0, 2], ["V=\\frac{4}{3}\\pi r^{3}", "volume bola", 0, 2], ["P(A)=\\frac{n(A)}{n(S)}", "peluang", 0, 2],
      ["x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}", "rumus abc", 0, 2], ["D=b^{2}-4ac", "diskriminan", 0, 2], ["\\frac{a}{\\sin A}=\\frac{b}{\\sin B}", "aturan sinus", 0, 3], ["c^{2}=a^{2}+b^{2}-2ab\\cos C", "aturan cosinus", 0, 3], ["\\sin^{2}\\theta+\\cos^{2}\\theta=1", "identitas", 0, 3], ["f'(x)=\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}", "definisi turunan", 0, 3], ["S_{\\infty}=\\frac{a}{1-r}", "geometri tak hingga", 0, 3], ["_{n}C_{r}=\\frac{n!}{r!(n-r)!}", "kombinasi", 0, 3]]],
  };
  const JJ = { 1: "SD", 2: "SMP", 3: "SMA" };
  const ANGKA = [["7"], ["8"], ["9"], ["+", "op"], ["-", "op", "−"], ["(", "op"], [")", "op"], ["hapus", "hapus", "⌫"], ["4"], ["5"], ["6"], ["\\times", "op", "×"], [":", "op"], ["=", "op"], ["\\frac{#@}{#?}", "op", "a/b"], ["x"], ["1"], ["2"], ["3"], ["0"], ["{,}", "op", ","], [".", "op"], ["kiri", "nav", "◀"], ["kanan", "nav", "▶"]];

  // ── papan ─────────────────────────────────────────────────
  let P = null, tulis = null;
  async function muatTulis() {
    if (tulis) return tulis; await siap();
    const m = await import(DASAR + "tulis.js"); const M = m.MathfieldElement;
    M.fontsDirectory = DASAR + "fonts"; M.soundsDirectory = null; M.decimalSeparator = ","; try { M.locale = "id"; } catch (x) { /* abaikan */ }
    return (tulis = m);
  }
  const pesan = (t) => (typeof toast === "function" ? toast(t, "err") : typeof toastP === "function" ? toastP(t) : P && ket(t, true));
  // tombol di layar: cari kotak yang terakhir disentuh di wadah yang sama
  function dariTombol(b) {
    const w = b.closest("[data-rumus-lingkup]"); if (!w) return;
    const fokus = document.activeElement, akhir = fokus && w.contains(fokus) && fokus.matches(KOTAK) ? fokus : w._rumusTerakhir, isi = [...w.querySelectorAll("[data-rumus=isi]")];
    const f = b.dataset.untuk ? document.getElementById(b.dataset.untuk) : akhir && akhir.isConnected && w.contains(akhir) ? akhir : isi.find((x) => !x.value) || w.querySelector("[data-rumus-utama]") || w.querySelector("textarea,input:not([type]),input[type=text]");
    if (f) buka(f);
  }
  async function buka(f, ke) {
    if (P) return; pasang(f); const mode = f.dataset.rumus || "latex", kini = tampak(f), a = f.selectionStart ?? kini.length, b = f.selectionEnd ?? a;
    P = { f, mode, a, b, tab: null, jj: +(f.closest("[data-jenjang]")?.dataset.jenjang || 0) || (() => { try { return +localStorage.getItem("rumus_jenjang") || 2; } catch (x) { return 2; } })() };
    let awal = "";
    if (mode === "isi") { P.a = 0; P.b = f.value.length; if (!/[a-z]{3}/i.test(f.value)) awal = dariTeks(f.value); }
    else if (mode === "latex") for (const [n, m] of [...kini.matchAll(KEPING)].filter((m) => f._rms.has(m[1])).entries()) if (ke === undefined ? a > m.index && a < m.index + m[0].length : n === ke) { P.a = m.index; P.b = m.index + m[0].length; awal = f._rms.get(m[1]); P.ubah = true; } // kursor di dalam rumus = mengubah rumus itu
    if (ke === undefined && !P.ubah && P.a !== P.b && mode === "latex") { const p = kini.slice(P.a, P.b); if (p.length < 80 && !/⟦|⟧/.test(p) && !/[a-z]{4}/i.test(p)) awal = dariTeks(p); else P.a = P.b; }
    const t = document.createElement("div"); t.className = "rms-tirai"; P.t = t;
    t.innerHTML = `<div class="rms-panel" role="dialog" aria-modal="true" aria-label="Papan rumus">
      <div class="rms-atas"><b><i>√x</i>Papan Rumus</b><div class="rms-jj">${Object.entries(JJ).map(([k, n]) => `<button type="button" data-jj="${k}">${n}</button>`).join("")}</div><button type="button" class="rms-x" data-a="tutup" aria-label="Tutup">✕</button></div>
      <div class="rms-kotak"><span style="opacity:.6;font-size:13px;padding:0 6px">Menyiapkan papan rumus…</span></div><div class="rms-ket" aria-live="polite"></div>
      <div class="rms-tab"></div><div class="rms-isi"></div>
      <div class="rms-angka">${ANGKA.map(([v, k, n]) => `<button type="button" class="${k || ""}" data-s="${e(v)}" ${{ hapus: 'aria-label="Hapus"', kiri: 'aria-label="Geser kiri"', kanan: 'aria-label="Geser kanan"' }[v] || ""}>${e(n || v)}</button>`).join("")}</div>
      <div class="rms-kaki"><button type="button" class="kosongkan" data-a="kosong">Kosongkan</button><button type="button" class="pakai" data-a="pakai">✓ ${P.ubah ? "Simpan perubahan" : "Masukkan rumus"}</button></div></div>`;
    document.body.appendChild(t);
    ["keydown", "keyup", "keypress", "input", "focusin"].forEach((n) => t.addEventListener(n, (ev) => { ev.stopPropagation(); if (n === "keydown" && !ev.defaultPrevented) { if (ev.key === "Escape") tutup(); if (ev.key === "Enter" && ev.target === P?.mf) { ev.preventDefault(); pakai(); } } }));
    t.addEventListener("pointerdown", (ev) => { if (ev.target.closest("[data-s]")) ev.preventDefault(); }); // kotak rumus tetap fokus
    t.addEventListener("click", klik);
    try { await muatTulis(); } catch (x) { tutup(); pesan("Papan rumus belum bisa dimuat. Periksa sambungan internet, lalu coba lagi."); return; }
    if (!P || P.t !== t) return;
    const mf = new tulis.MathfieldElement(); P.mf = mf; mf.mathVirtualKeyboardPolicy = "manual"; mf.smartFence = true;
    const k = t.querySelector(".rms-kotak"); k.innerHTML = ""; k.appendChild(mf); mf.menuItems = [];
    mf.value = awal; mf.addEventListener("input", segar); jenjang(P.jj, true); mf.focus(); mf.executeCommand("moveToMathfieldEnd"); segar();
  }
  function ket(t, salah) { const el = P && P.t.querySelector(".rms-ket"); if (el) { el.textContent = t; el.classList.toggle("salah", !!salah); } }
  const nilai = () => P.mf.getValue("latex").replace(/</g, "\\lt ").replace(/>/g, "\\gt ").replace(/\\;/g, "\\,").trim();
  function segar() { const v = nilai(); ket(!v ? "Ketuk tombol di bawah, atau ketik langsung bila memakai laptop." : (P.mode === "latex" ? "Dibaca: " : "Jawaban yang tersimpan: ") + teks(v)); }
  function jenjang(j, awal) {
    P.jj = j; if (!awal) try { localStorage.setItem("rumus_jenjang", j); } catch (x) { /* abaikan */ }
    P.t.querySelectorAll("[data-jj]").forEach((b) => b.classList.toggle("on", +b.dataset.jj === j));
    const T = Object.entries(TAB).filter(([k, v]) => v[2] <= j && !(k === "jadi" && P.mode !== "latex")); if (!T.some(([k]) => k === P.tab)) P.tab = "dasar";
    P.t.querySelector(".rms-tab").innerHTML = T.map(([k, v]) => `<button type="button" data-tab="${k}" style="--w:${v[1]}">${v[0]}</button>`).join(""); tab(P.tab);
  }
  function tab(k) {
    P.tab = k; const v = TAB[k], isi = P.t.querySelector(".rms-isi"); P.t.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === k));
    isi.className = "rms-isi" + (k === "jadi" ? " lebar" : ""); isi.style.setProperty("--w", v[1]); isi.scrollTop = 0;
    isi.innerHTML = v[3].filter((x) => !x[3] || x[3] <= P.jj).map(([s, n, g]) => `<button type="button" data-s="${e(s)}" aria-label="${e(n || s)}"><span>${gambar(g || s)}</span>${n ? `<small>${e(n)}</small>` : ""}</button>`).join("");
  }
  function klik(ev) {
    if (!P) return; if (ev.target === P.t) return; // ketukan di luar panel tidak menutup, supaya rumus tidak hilang
    const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.a === "tutup") return tutup(); if (!P.mf) return;
    if (d.jj) { jenjang(+d.jj); return P.mf.focus(); }
    if (d.tab) { tab(d.tab); return P.mf.focus(); }
    if (d.a === "pakai") return pakai();
    if (d.a === "kosong") { P.mf.value = ""; P.mf.focus(); return segar(); }
    if (d.s === "hapus") P.mf.executeCommand("deleteBackward"); else if (d.s === "kiri") P.mf.executeCommand("moveToPreviousChar"); else if (d.s === "kanan") P.mf.executeCommand("moveToNextChar");
    else if (d.s) P.mf.insert(d.s, { focus: true, selectionMode: d.s.includes("#?") ? "placeholder" : "after" });
    P.mf.focus(); segar();
  }
  function tutup() { if (!P) return; const { t, f } = P; P = null; t.remove(); if (f.isConnected) f.focus({ preventScroll: true }); }
  function pakai() {
    const v = nilai(); if (!v && !P.ubah && P.mode !== "isi") return tutup();
    if (/\\placeholder/.test(v)) return ket("Masih ada kotak kosong di rumus. Isi dulu, atau hapus dengan ⌫.", true);
    let { f, a, b, mode } = P; if (!f.isConnected && f.id) f = document.getElementById(f.id) || f;
    if (!f.isConnected) { tutup(); return pesan("Kotak jawabannya sudah berganti. Buka lagi papan rumus."); }
    const kini = tampak(f); pasang(f); let s = !v ? "" : mode === "latex" ? keping(f, v) : teks(v);
    if (mode === "latex" && s && !P.ubah) { if (a && !/[\s(]$/.test(kini.slice(0, a))) s = " " + s; if (!/^[\s.,?!;:)]/.test(kini.slice(b) || "x")) s += " "; }
    const maks = +f.getAttribute("maxlength") || 0, baru = kini.slice(0, a) + s + kini.slice(b);
    if (maks && (f._rms ? lengkap(f, baru) : baru).length > maks) return ket(`Terlalu panjang: kotak ini paling banyak ${maks} huruf.`, true);
    f.setRangeText(s, a, b, "end"); const kursor = f.selectionEnd;
    const ev = new Event("input", { bubbles: true }); ev.dariRumus = true; f.dispatchEvent(ev); f.dispatchEvent(new Event("change", { bubbles: true })); // dariRumus: bukan tempelan (lihat penjaga tempel di santri.html)
    tutup(); if (f.isConnected) try { f.setSelectionRange(kursor, kursor); } catch (x) { /* abaikan */ }
  }

  // ── kunci isian ───────────────────────────────────────────
  // "/" di antara angka/rumus (3/4, π/2, (x+1)/2) = pecahan; "/" berspasi atau di antara kata = jawaban lain
  function pisahKunci(s) {
    const t = String(s || ""), h = [""]; const kiri = /(?:[\d)²³⁰-⁹π°]|(?:^|[^\p{L}])\p{L})$/u, kanan = /^(?:[-−]?[\d(√π]|\p{L}(?!\p{L}))/u;
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== "/") { h[h.length - 1] += t[i]; continue; }
      const a = h[h.length - 1], b = t.slice(i + 1), pecahan = kiri.test(a) && kanan.test(b) && (/[\d)π²³⁰-⁹]$/.test(a) || /^[-−]?[\d(√π]/.test(b));
      if (pecahan) h[h.length - 1] += "/"; else h.push("");
    }
    return h.map((x) => x.trim()).filter(Boolean);
  }
  const angka = (v) => { // "3/4" "1 1/2" "0,75" "75%" → bilangan
    let t = String(v ?? "").trim().replace(/[−–]/g, "-").replace(/\s+/g, " "), m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
    if (m) return +m[4] ? (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]) : NaN;
    t = t.replace(/ /g, "").replace(",", "."); const persen = t.endsWith("%"); if (persen) t = t.slice(0, -1);
    m = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/); const n = m ? (+m[2] ? m[1] / m[2] : NaN) : /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
    return persen ? n / 100 : n;
  };
  // bentuk lain yang nilainya sama: 1/2 → 0,5 · 0.5 · 50%
  function setara(s) {
    const n = angka(s), h = new Set(); const fpb = (a, b) => (b ? fpb(b, a % b) : a);
    if (Number.isFinite(n)) {
      const rapi = (x) => String(+x.toFixed(6)), pas = (x) => Math.abs(+x.toFixed(6) - x) < 1e-12;
      if (pas(n)) { h.add(rapi(n).replace(".", ",")); h.add(rapi(n)); }
      if (!Number.isInteger(n)) {
        if (pas(n * 100)) h.add(rapi(n * 100).replace(".", ",") + "%");
        for (let d = 2; d <= 1000; d++) { const a = n * d; if (Math.abs(a - Math.round(a)) < 1e-9) { const p = Math.round(a), f = fpb(Math.abs(p), d), x = p / f, y = d / f; h.add(`${x}/${y}`); if (Math.abs(x) > y) h.add(`${x < 0 ? "-" : ""}${Math.floor(Math.abs(x) / y)} ${Math.abs(x) % y}/${y}`); break; } }
      }
    } else {
      const t = String(s || "").trim(), rapat = t.replace(/\s*([+\-−×:=·])\s*/g, "$1");
      for (const x of [rapat, rapat.replace(/([^\s(])([+\-−×:=·])/g, "$1 $2 ").replace(/ {2,}/g, " ")]) { h.add(x); const y = x.replace(new RegExp(`[${Object.values(ATAS).join("")}]+`, "g"), (m) => "^" + [...m].map((c) => Object.keys(ATAS).find((k) => ATAS[k] === c)).join("")); h.add(y); }
    }
    h.delete(String(s || "").trim()); return [...h];
  }
  // tombol "Jawaban setara" di kotak kunci guru
  function tambahSetara(id, pisah) {
    const f = document.getElementById(id); if (!f || !f.value.trim()) return typeof toast === "function" && toast("Isi dulu satu jawaban yang benar", "err");
    const punya = pisah === "|" ? f.value.split("|").map((x) => x.trim()).filter(Boolean) : pisahKunci(f.value), semua = [...punya];
    punya.forEach((x) => setara(x).forEach((y) => { if (!semua.includes(y)) semua.push(y); }));
    if (semua.length === punya.length) { if (typeof toast === "function") toast("Tidak ada bentuk lain untuk jawaban ini", "ok"); return; }
    f.value = semua.join(pisah === "|" ? "|" : " / "); f.dispatchEvent(new Event("input", { bubbles: true }));
  }
  const tombol = (untuk, label = "Rumus") => `<button type="button" class="rms-b" ${untuk ? `data-untuk="${e(untuk)}"` : ""} onpointerdown="event.preventDefault()" onclick="event.preventDefault();RUMUS.dariTombol(this)" title="Tulis pecahan, pangkat, akar, dan simbol matematika"><i>√x</i>${e(label)}</button>`;

  if (document.body) mulai(); else document.addEventListener("DOMContentLoaded", mulai);
  return { ada, teks, teksSemua, dariTeks, siap, html, htmlSemua, tautanCss, lukis, buka, dariTombol, tombol, pisahKunci, setara, tambahSetara, angka };
})();
window.RUMUS = RUMUS;
