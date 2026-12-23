// ===================== KATALOG BUKU PAKET B & C → DRAFT RKAS =====================
// Dibuka dari tombol "📚 Katalog Buku" di Draft RKAS (ruang RT Putra / RT Putri).
// Pilih judul + jumlah eksemplar → langsung masuk Draft RKAS sebagai rincian (judul, eks, harga katalog 2027),
// dalam kelompok "Buku Paket B (SMP/MTs)" / "Buku Paket C (SMA/MA)". Tiap buku juga dicocokkan ke barang
// SSH27 ARKAS (rekening 5.2.05.01.01.0001 Belanja Modal Buku Umum) beserta batas atas harganya.
// Data judul & harga: src/bosp-katalog-buku-data.js (KB_DATA).
const KAT = { paket: "B", kel: "semua", kelas: 0, q: "", pilih: {}, bulan: 9, batasi: false, eksSemua: "" };
const _katE = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const _katRp = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
const KAT_PAKET = { B: { nama: "Paket B", sub: "SMP/MTs", warna: "#2563eb", rgb: "37,99,235", ikon: "📘", kelas: [7, 8, 9] }, C: { nama: "Paket C", sub: "SMA/MA", warna: "#7c3aed", rgb: "124,58,237", ikon: "📗", kelas: [10, 11, 12] } };
const KAT_KELOMPOK_IKON = { "Buku Teks": "📖", "Agama Madrasah": "🕌", "Bupena (Latihan)": "📝", "Latihan Soal & TKA": "🎯", "Koding & AI": "🤖", Kokurikuler: "🌱", Ramadan: "🌙" };

// ── Barang SSH27 buku (rekening 5.2.05.01.01.0001) dan batas atas harganya ──
const KAT_SSH = {
  B: { MAT: ["BUKU MATEMATIKA SMP", 125000], ING: ["BUKU BAHASA INGGRIS SMP", 180000], IND: ["BUKU BAHASA INDONESIA SMP", 125000], IPA: ["BUKU IPA TERPADU SMP", 171000], BIO: ["BUKU BIOLOGI SMP", 174500], FIS: ["BUKU FISIKA SMP", 108000], KIM: ["BUKU KIMIA SMP", 64000], IPS: ["BUKU IPS TERPADU SMP", 147000], EKO: ["BUKU EKONOMI SMP", 75500], GEO: ["BUKU GEOGRAFI SMP", 104500], SEJ: ["BUKU SEJARAH SMP", 75500], PKN: ["BUKU PPKN SMP", 156500], PAI: ["BUKU PENDIDIKAN AGAMA ISLAM SMP", 125000], TIK: ["BUKU TIK SMP", 162500], PRAK: ["BUKU PRAKARYA SMP", 125000], SENI: ["BUKU SENI BUDAYA SMP", 125000], UMUM: ["PEMBINAAN SLTP (Buku Bacaan/Pembelajaran SMP)", 125000] },
  C: { MAT: ["BUKU MATEMATIKA SMA", 125000], ING: ["BUKU BAHASA INGGRIS SMA", 125000], IND: ["BUKU BAHASA INDONESIA SMA", 125000], BIO: ["BUKU BIOLOGI SMA", 125000], FIS: ["BUKU FISIKA SMA", 125000], KIM: ["BUKU KIMIA SMA", 125000], EKO: ["BUKU EKONOMI SMA", 125000], GEO: ["BUKU GEOGRAFI SMA", 125000], SEJ: ["BUKU SEJARAH SMA", 125000], SOS: ["BUKU SOSIOLOGI SMA", 125000], PKN: ["BUKU PPKN SMA", 125000], PAI: ["BUKU PENDIDIKAN AGAMA ISLAM SMA", 125000], UMUM: ["PEMBINA SLTA (Buku Bacaan/Pembelajaran SMA)", 125000] },
};
const KAT_MAPEL = [
  ["PAI", /AGAMA ISLAM|AKIDAH|FIKIH|QUR'?AN|KEBUDAYAAN ISLAM|BAHASA ARAB|RAMADAN|AMALIAH/],
  ["ING", /ENGLISH|INGGRIS|BRIGHT|PATHWAY/], ["IND", /INDONESIA|LITERASI/], ["MAT", /MATEMATIKA|NUMERASI/],
  ["BIO", /BIOLOGI/], ["FIS", /FISIKA/], ["KIM", /KIMIA/], ["IPA", /\bIPA\b/],
  ["EKO", /EKONOMI/], ["GEO", /GEOGRAFI|KEBUMIAN/], ["SOS", /SOSIOLOGI/], ["SEJ", /SEJARAH/], ["IPS", /\bIPS\b/],
  ["PKN", /PANCASILA|PPKN|\bPKN\b/], ["TIK", /INFORMATIKA|KODING/], ["PRAK", /PRAKARYA/], ["SENI", /SENI/],
];
// barang SSH yang dipakai untuk satu buku: mapel yang cocok; bila harganya lebih dari batas mapel itu,
// pakai barang umum (Pembinaan SLTP / Pembina SLTA) bila batasnya lebih longgar
function katSsh(b) {
  const T = KAT_SSH[b.paket], m = (KAT_MAPEL.find(([k, re]) => T[k] && re.test(b.judul)) || ["UMUM"])[0];
  const mapel = T[m], umum = T.UMUM;
  if (b.harga > mapel[1] && umum[1] > mapel[1]) return { nama: umum[0], batas: umum[1] };
  return { nama: mapel[0], batas: mapel[1] };
}
const KAT_BUKU = (typeof KB_DATA !== "undefined" ? KB_DATA : []).map(([paket, kode, judul, peng, harga, kel, kelas]) => {
  const b = { key: paket + kode, paket, kode, judul, peng, harga: Number(harga) || 0, kel, kelas };
  b.ssh = katSsh(b); return b;
}).map((b, i) => ({ b, i })).sort((x, y) => { const u = Object.keys(KAT_KELOMPOK_IKON); return (u.indexOf(x.b.kel) - u.indexOf(y.b.kel)) || x.i - y.i; }).map((o) => o.b); // Buku Teks dulu, urutan lain ikut file asli

// ── buka katalog ──
function katBuka() {
  if (typeof RK !== "undefined" && RK.kunci) { toast("Draft RKAS sudah dikunci Bendahara — katalog buku tidak bisa menambah rincian.", "warn"); return; }
  if (typeof RK === "undefined" || !RK.data || RK.baca) { toast("Buka Draft RKAS ruang RT Putra / RT Putri dulu.", "warn"); return; }
  _katGaya(); KAT.pilih = {};
  openModal(`<div class="kb">
    <div class="kb-hero"><span class="kb-hero-ikon">📚</span><div><b>Katalog Buku Erlangga 2027</b>
      <small>Pilih judul dan jumlah eksemplar, lalu masukkan ke Draft RKAS <b>${_katE(typeof _bspNamaRuang === "function" ? _bspNamaRuang(RK.ruang) : RK.ruang)}</b>. Harga mengikuti katalog; batas SSH ARKAS ditampilkan di tiap buku.</small></div></div>
    <div class="kb-paket" id="kb-paket"></div>
    <div class="kb-cari"><input id="kb-q" class="input" placeholder="🔍 Cari judul / pengarang / kode…" value="${_katE(KAT.q)}" oninput="clearTimeout(window._katT);window._katT=setTimeout(()=>{KAT.q=this.value;katDaftar()},150)" autocomplete="off"></div>
    <div class="kb-saring" id="kb-saring"></div>
    <div class="kb-daftar" id="kb-daftar"></div>
    <div class="kb-kaki" id="kb-kaki"></div>
  </div>`, { lebar: true });
  katGambar();
}
function katGambar() { katPaket(); katSaring(); katDaftar(); katKaki(); }
function katPaket() {
  const el = qs("kb-paket"); if (!el) return;
  el.innerHTML = Object.entries(KAT_PAKET).map(([k, p]) => {
    const n = KAT_BUKU.filter((b) => b.paket === k).length, dipilih = Object.keys(KAT.pilih).filter((x) => x[0] === k).length;
    return `<button class="${KAT.paket === k ? "aktif" : ""}" style="--kbw:${p.warna};--kbr:${p.rgb}" onclick="KAT.paket='${k}';KAT.kelas=0;KAT.kel='semua';katGambar()">
      <span class="kb-ikon">${p.ikon}</span><span><b>${p.nama}</b><small>${p.sub} · ${n} judul</small></span>${dipilih ? `<i>${dipilih} dipilih</i>` : ""}</button>`;
  }).join("");
}
function katSaring() {
  const el = qs("kb-saring"); if (!el) return;
  const P = KAT_PAKET[KAT.paket], kel = [...new Set(KAT_BUKU.filter((b) => b.paket === KAT.paket).map((b) => b.kel))];
  el.innerHTML = `<div class="kb-chip">${["semua", ...kel].map((k) => `<button class="${KAT.kel === k ? "on" : ""}" onclick="KAT.kel='${_katE(k)}';katSaring();katDaftar()">${k === "semua" ? "🗂️ Semua" : (KAT_KELOMPOK_IKON[k] || "📚") + " " + _katE(k)}</button>`).join("")}</div>
    <div class="kb-chip kelas">${[0, ...P.kelas, -1].map((k) => `<button class="${KAT.kelas === k ? "on" : ""}" onclick="KAT.kelas=${k};katSaring();katDaftar()">${k === 0 ? "Semua kelas" : k === -1 ? "Umum" : "Kelas " + k}</button>`).join("")}</div>`;
}
const _katCocok = (b) => {
  if (b.paket !== KAT.paket) return false;
  if (KAT.kel !== "semua" && b.kel !== KAT.kel) return false;
  if (KAT.kelas === -1 ? b.kelas : KAT.kelas && b.kelas !== KAT.kelas) return false;
  const q = KAT.q.trim().toUpperCase(); return !q || q.split(/\s+/).every((w) => (b.judul + " " + b.peng + " " + b.kode).toUpperCase().includes(w));
};
// buku yang sudah ada di Draft RKAS (dimasukkan lewat katalog)
const _katDiDraft = () => { const m = {}; Object.entries((RK.data && RK.data.item) || {}).forEach(([id, x]) => { if (x && x.katKode) m[x.katKode] = { id, ...x }; }); return m; };
function katDaftar() {
  const el = qs("kb-daftar"); if (!el) return;
  const daftar = KAT_BUKU.filter(_katCocok), ada = _katDiDraft();
  if (!daftar.length) { el.innerHTML = `<div class="kb-kosong">🔎 Tidak ada judul yang cocok.</div>`; return; }
  el.innerHTML = daftar.map((b) => {
    const p = KAT.pilih[b.key], d = ada[b.key], lebih = b.harga > b.ssh.batas;
    return `<div class="kb-buku ${p ? "pilih" : ""}" data-kb="${b.key}">
      <button class="kb-cek" onclick="katTog('${b.key}')" title="${p ? "Batal pilih" : "Pilih buku ini"}">${p ? "✓" : ""}</button>
      <div class="kb-isi" onclick="katTog('${b.key}')">
        <b>${_katE(b.judul)}</b>
        <small>${_katE(b.peng)} · kode ${_katE(b.kode)}</small>
        <div class="kb-lencana">${b.kelas ? `<span class="kls">Kelas ${b.kelas}</span>` : ""}<span>${KAT_KELOMPOK_IKON[b.kel] || "📚"} ${_katE(b.kel)}</span>
          <span class="${lebih ? "lebih" : "aman"}" title="Barang SSH27: ${_katE(b.ssh.nama)}">${lebih ? "⚠️ lebih dari" : "✅ aman ≤"} batas SSH ${_katRp(b.ssh.batas)}</span>
          ${d ? `<span class="draft">📌 di Draft: ${Number(d.vol) || 0} eks</span>` : ""}</div>
      </div>
      <div class="kb-kanan"><b>${_katRp(b.harga)}</b>
        ${p ? `<div class="kb-eks"><button onclick="katEks('${b.key}',-1)">−</button><input inputmode="numeric" value="${p.eks}" oninput="katEksKetik('${b.key}',this.value)"><button onclick="katEks('${b.key}',1)">＋</button></div><small>eks</small>` : `<small>per eks</small>`}</div>
    </div>`;
  }).join("");
}
function katTog(key) {
  if (KAT.pilih[key]) delete KAT.pilih[key];
  else { const d = _katDiDraft()[key]; KAT.pilih[key] = { eks: d ? Number(d.vol) || 1 : Number(KAT.eksSemua) || 1 }; }
  katPaket(); katDaftar(); katKaki();
}
function katEks(key, d) { const p = KAT.pilih[key]; if (!p) return; p.eks = Math.max(1, (Number(p.eks) || 0) + d); katDaftar(); katKaki(); }
function katEksKetik(key, v) { const p = KAT.pilih[key]; if (!p) return; p.eks = Math.max(0, parseInt(String(v).replace(/\D/g, "")) || 0); katKaki(); }
function katPilihSemua() {
  const daftar = KAT_BUKU.filter(_katCocok), semua = daftar.every((b) => KAT.pilih[b.key]);
  daftar.forEach((b) => { if (semua) delete KAT.pilih[b.key]; else if (!KAT.pilih[b.key]) KAT.pilih[b.key] = { eks: Number(KAT.eksSemua) || 1 }; });
  katGambar();
}
function katSetEksSemua(v) {
  KAT.eksSemua = String(v).replace(/\D/g, ""); const n = parseInt(KAT.eksSemua) || 0; if (!n) return;
  Object.values(KAT.pilih).forEach((p) => { p.eks = n; }); katDaftar(); katKaki();
}
const _katHargaPakai = (b) => (KAT.batasi ? Math.min(b.harga, b.ssh.batas) : b.harga);
function katKaki() {
  const el = qs("kb-kaki"); if (!el) return;
  const dipilih = KAT_BUKU.filter((b) => KAT.pilih[b.key]);
  const eks = dipilih.reduce((a, b) => a + (Number(KAT.pilih[b.key].eks) || 0), 0), total = dipilih.reduce((a, b) => a + (Number(KAT.pilih[b.key].eks) || 0) * _katHargaPakai(b), 0);
  const lebih = dipilih.filter((b) => b.harga > b.ssh.batas), semuaTampil = KAT_BUKU.filter(_katCocok);
  el.innerHTML = `<div class="kb-alat">
      <button class="kb-btn biru" onclick="katPilihSemua()">☑️ ${semuaTampil.length && semuaTampil.every((b) => KAT.pilih[b.key]) ? "Batal pilih" : "Pilih"} semua yang tampil (${semuaTampil.length})</button>
      <label class="kb-f">👥 Eks tiap judul <input inputmode="numeric" placeholder="mis. 25" value="${_katE(KAT.eksSemua)}" oninput="katSetEksSemua(this.value)"></label>
      <label class="kb-f">📅 Bulan belanja <select onchange="KAT.bulan=+this.value">${RK_BLN_PANJANG.map((n, i) => `<option value="${i + 1}" ${KAT.bulan === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label class="kb-f cek ${lebih.length ? "" : "redup"}"><input type="checkbox" ${KAT.batasi ? "checked" : ""} onchange="KAT.batasi=this.checked;katKaki()"> Turunkan harga ke batas SSH bila lebih mahal</label>
    </div>
    ${lebih.length && !KAT.batasi ? `<div class="kb-peringatan">⚠️ <b>${lebih.length}</b> buku terpilih harganya lebih dari batas SSH ARKAS. Di ARKAS harganya tidak bisa melebihi batas — centang pilihan di atas, atau pilih judul lain.</div>` : ""}
    <div class="kb-total"><span class="kb-ikon">🧾</span><div><small>${dipilih.length} judul · ${eks.toLocaleString("id-ID")} eks</small><b>${_katRp(total)}</b></div>
      <button class="btn btn-outline" onclick="closeModal()">Tutup</button>
      <button class="btn btn-accent" ${dipilih.length ? "" : "disabled"} onclick="katMasukkan()">➕ Masukkan ke Draft RKAS</button></div>`;
}

// ── masukkan ke Draft RKAS ──
function katMasukkan() {
  if (!RK.data || RK.baca) return;
  const dipilih = KAT_BUKU.filter((b) => KAT.pilih[b.key] && Number(KAT.pilih[b.key].eks) > 0);
  if (!dipilih.length) { toast("Isi jumlah eksemplar dulu.", "warn"); return; }
  const potKel = {}, potItem = {}, ada = _katDiDraft(); let baru = 0, ubah = 0;
  const kelUntuk = (paket) => {
    const nama = `Buku ${KAT_PAKET[paket].nama} (${KAT_PAKET[paket].sub}) — Katalog Erlangga`;
    let id = Object.keys(RK.data.kel).find((k) => RK.data.kel[k] && (RK.data.kel[k].katPaket === paket || RK.data.kel[k].nama === nama));
    if (!id) { id = _rkId(); RK.data.kel[id] = { nama, u: _rkUrutBaru(_rkKel()), t: Date.now(), katPaket: paket }; potKel[id] = RK.data.kel[id]; }
    return id;
  };
  dipilih.forEach((b) => {
    const eks = Number(KAT.pilih[b.key].eks), harga = _katHargaPakai(b), d = ada[b.key];
    if (d && RK.data.item[d.id]) {
      const x = RK.data.item[d.id]; x.vol = eks; x.harga = harga; x.katSsh = b.ssh.nama; x.katBatas = b.ssh.batas; potItem[d.id] = x; ubah++;
    } else {
      const kel = kelUntuk(b.paket), id = _rkId();
      RK.data.item[id] = { kel, uraian: b.judul, vol: eks, sat: "eks", harga, frek: 1, ikutBulan: true, jadwal: [KAT.bulan], u: _rkUrutBaru(_rkItem(kel)), t: Date.now(), katKode: b.key, katSsh: b.ssh.nama, katBatas: b.ssh.batas, katHargaKatalog: b.harga };
      potItem[id] = RK.data.item[id]; baru++;
    }
  });
  KAT.pilih = {}; closeModal(); RK.tab = "rinci"; _rkGambar();
  _rkTulis({ kel: potKel, item: potItem });
  toast("📚 " + [baru ? `${baru} judul baru masuk Draft RKAS` : "", ubah ? `${ubah} judul di Draft diperbarui` : ""].filter(Boolean).join(", ") + ".", "success");
}

// ── gaya ──
function _katGaya() {
  if (document.getElementById("kat-gaya")) return;
  const st = document.createElement("style"); st.id = "kat-gaya";
  st.textContent = `
  .kb{display:flex;flex-direction:column;gap:10px;animation:fadeInUp .25s ease}
  .kb-hero{display:flex;gap:12px;align-items:center;padding:14px;border-radius:16px;color:#fff;background:linear-gradient(135deg,var(--accent2),var(--accent));box-shadow:0 6px 18px rgba(var(--accent-rgb),.3);margin-right:34px}
  .kb-hero>div>b{font-size:16px;display:block}.kb-hero small{opacity:.92;font-size:12px;line-height:1.4;display:block;margin-top:2px}
  .kb-hero-ikon{width:42px;height:42px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:20px;background:rgba(255,255,255,.2)}
  .kb-ikon{width:30px;height:30px;border-radius:50%;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:15px;background:rgba(var(--accent-rgb),.14)}
  .kb-paket{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .kb-paket button{display:flex;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid rgba(var(--kbr),.2);background:rgba(var(--kbr),.06);color:var(--text-primary);cursor:pointer;position:relative}
  .kb-paket button .kb-ikon{background:rgba(var(--kbr),.16)}
  .kb-paket button.aktif{background:rgba(var(--kbr),.14);border-color:var(--kbw);box-shadow:0 0 0 2px rgba(var(--kbr),.18)}
  .kb-paket b{display:block;color:var(--kbw)}.kb-paket small{color:var(--text-secondary);font-size:11.5px}
  .kb-paket i{position:absolute;top:6px;right:8px;font-style:normal;font-size:10.5px;font-weight:700;color:#fff;background:var(--kbw);border-radius:999px;padding:1px 7px}
  .kb-chip{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.kb-chip+.kb-chip{margin-top:6px}
  .kb-chip button{white-space:nowrap;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface);color:var(--text-secondary);cursor:pointer}
  .kb-chip button.on{background:rgba(var(--accent-rgb),.14);border-color:rgba(var(--accent-rgb),.4);color:var(--accent);font-weight:700}
  .kb-chip.kelas button.on{background:rgba(217,119,6,.13);border-color:rgba(217,119,6,.4);color:#d97706}
  .kb-daftar{max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:2px}
  .kb-buku{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:12px;border:1px solid var(--border-soft);background:var(--surface);transition:background .15s,border-color .15s}
  .kb-buku.pilih{border-color:rgba(var(--accent-rgb),.45);background:rgba(var(--accent-rgb),.07)}
  .kb-cek{width:24px;height:24px;border-radius:7px;flex-shrink:0;border:2px solid var(--border-soft);background:var(--bg);color:#fff;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center}
  .kb-buku.pilih .kb-cek{background:var(--accent);border-color:var(--accent);animation:klScalePop .2s ease}
  .kb-isi{flex:1;min-width:0;cursor:pointer}.kb-isi b{font-size:13px;display:block;line-height:1.3}.kb-isi>small{font-size:11px;color:var(--text-secondary)}
  .kb-lencana{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.kb-lencana span{font-size:10.5px;padding:1px 7px;border-radius:999px;background:rgba(100,116,139,.12);color:var(--text-secondary)}
  .kb-lencana .kls{background:rgba(217,119,6,.13);color:#d97706;font-weight:700}.kb-lencana .aman{background:rgba(5,150,105,.12);color:#059669}
  .kb-lencana .lebih{background:rgba(220,38,38,.12);color:#dc2626;font-weight:700}.kb-lencana .draft{background:rgba(59,130,246,.13);color:#2563eb;font-weight:700}
  .kb-kanan{text-align:right;flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:3px}.kb-kanan b{font-size:13px}.kb-kanan small{font-size:10.5px;color:var(--text-secondary)}
  .kb-eks{display:flex;align-items:center;border:1px solid var(--border-soft);border-radius:9px;overflow:hidden}
  .kb-eks button{width:26px;height:26px;border:0;background:rgba(var(--accent-rgb),.1);color:var(--accent);font-weight:800;cursor:pointer}
  .kb-eks input{width:44px;height:26px;border:0;text-align:center;background:var(--surface);color:var(--text-primary);font-weight:700}
  .kb-kosong{text-align:center;padding:24px;color:var(--text-secondary)}
  .kb-kaki{border-top:1px solid var(--border-soft);padding-top:10px;display:flex;flex-direction:column;gap:8px}
  .kb-alat{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .kb-btn{font-size:12px;padding:6px 10px;border-radius:10px;cursor:pointer}.kb-btn.biru{background:rgba(59,130,246,.1);color:#2563eb;border:1px solid rgba(59,130,246,.2)}
  .kb-f{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-secondary)}
  .kb-f input,.kb-f select{height:30px;border-radius:9px;border:1px solid var(--border-soft);background:var(--surface);color:var(--text-primary);padding:0 8px;font-size:12px}
  .kb-f input[inputmode]{width:70px}.kb-f.cek input{width:auto;height:auto}.kb-f.redup{opacity:.6}
  .kb-peringatan{font-size:12px;padding:8px 10px;border-radius:10px;background:rgba(220,38,38,.08);color:#b91c1c;border:1px solid rgba(220,38,38,.18)}
  .kb-total{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb),.14),var(--surface))}
  .kb-total>div{flex:1}.kb-total small{display:block;font-size:11.5px;color:var(--text-secondary)}.kb-total b{font-size:17px;color:var(--accent)}
  @media (max-width:600px){.kb-paket{grid-template-columns:1fr}.kb-daftar{max-height:40vh}.kb-total{flex-wrap:wrap}.kb-total .btn{flex:1}}`;
  document.head.appendChild(st);
}
