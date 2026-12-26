// ============================================================
//  UJIAN ONLINE — PENATAAN DAFTAR (tetap rapi walau sudah bertahun-tahun)
//  • Satu bilah penyaring untuk Sesi & Bank Soal: cari judul, Tahun Ajaran, Semester, Kelas, Mapel, "Mapel Saya".
//  • Sesi dipisah tab: 🟢 Sedang Dibuka / 🗂️ Arsip (per semester, kartu ringkas).
//  • Setelah tanggal pembagian rapor di Kalender Akademik, semua sesi lama ditutup otomatis (sekali).
//  • Bank soal: kartu berwarna per mapel, dikelompokkan per kelas dan bisa dilipat.
//  Pilihan penyaring diingat di perangkat (localStorage "ujTata").
// ============================================================
const UJT = { st: (() => { try { return JSON.parse(localStorage.getItem("ujTata") || "{}"); } catch (e) { return {}; } })(), ajar: null };
const _ujtSimpan = () => { try { localStorage.setItem("ujTata", JSON.stringify(UJT.st)); } catch (e) {} };
const _ujtE = (s) => escapeHtml(String(s ?? ""));
const _ujtAngka = (nama) => parseInt(String(nama || "").replace(/\D/g, ""), 10) || 0;

function _ujtTaSesi(s) {
  if (s.tahun_ajaran) return { ta: s.tahun_ajaran, smt: s.semester || "" };
  const x = _ujSemesterSekarang(String(s.created_at || "").slice(0, 10));
  return { ta: x.ta || "", smt: x.semester || "" };
}
function _ujtTaKini() { const x = _ujSemesterSekarang(); return { ta: x.ta || "", smt: x.semester || "" }; }
function _ujtBankDari(s) { return (UJ.bankSemua || UJ.bank || []).find((x) => x.id === s.bank_id) || {}; }
function _ujtKelasBank(b) { const t = _ujTingkatBank(b); return (t.length ? t : [String(b.tingkat || "").replace(/\D/g, "")]).map(String).filter(Boolean); }
// mapel & kelas yang diajar guru yang sedang masuk (untuk "Mapel Saya"; admin pun bisa memakainya)
async function _ujtMuatAjar() {
  if (UJT.ajar || !STATE.guruId) return;
  UJT.ajar = UJ.ajarSaya || await supa.from("jadwal_pelajaran").select("mapel_id,kelas_id").eq("guru_id", STATE.guruId).eq("aktif", true).then(unwrap).catch(() => []);
  _ujtGambarSemua();
}
const _ujtCari = () => String(UJT.st.cari || "").trim().toLowerCase();
function _ujtCocokSesi(s) {
  const st = UJT.st, b = _ujtBankDari(s), w = _ujtTaSesi(s);
  if (st.ta && st.ta !== "semua" && w.ta !== st.ta) return false;
  if (st.smt && w.smt !== st.smt) return false;
  if (st.kelas && String(_ujtAngka(_ujNamaKelas(s.kelas_id))) !== st.kelas) return false;
  if (st.mapel && (b.mapel_id ? _ujNamaMapelTampil(b) : "") !== st.mapel) return false;
  if (st.saya && UJT.ajar && !(s.guru_id === STATE.guruId || UJT.ajar.some((a) => a.mapel_id === b.mapel_id && a.kelas_id === s.kelas_id))) return false;
  const q = _ujtCari(); if (q && !`${b.judul || ""} ${b.mapel_id ? _ujNamaMapelTampil(b) : ""} ${_ujNamaKelas(s.kelas_id)} ${s.token || ""}`.toLowerCase().includes(q)) return false;
  return true;
}
function _ujtCocokBank(b) {
  const st = UJT.st;
  if (st.kelas && !_ujtKelasBank(b).includes(st.kelas)) return false;
  if (st.mapel && _ujNamaMapelTampil(b) !== st.mapel) return false;
  if (st.saya && UJT.ajar && !(b.dibuat_oleh === STATE.guruId || UJT.ajar.some((a) => a.mapel_id === b.mapel_id))) return false;
  const q = _ujtCari(); if (q && !`${b.judul || ""} ${_ujNamaMapelTampil(b)} bab ${b.bab || ""} ${b.kode || ""}`.toLowerCase().includes(q)) return false;
  return true;
}

// ── Bilah penyaring ─────────────────────────────────────────
function _ujtBar() {
  const panel = document.querySelector("#ujian-root .uj3-panel"); if (!panel) return;
  let bar = qs("ujt-bar");
  if (!bar) { bar = document.createElement("div"); bar.id = "ujt-bar"; bar.className = "card ujt-bar"; panel.before(bar); }
  if (bar.contains(document.activeElement) && document.activeElement.id === "ujt-cari") { _ujtRingkas(); return; } // sedang mengetik: jangan gambar ulang
  const st = UJT.st, kini = _ujtTaKini();
  if (st.ta === undefined) st.ta = kini.ta;
  const semuaSesi = UJ.sesi || [], semuaBank = UJ.bank || [];
  const taAda = [...new Set([kini.ta, ...semuaSesi.map((s) => _ujtTaSesi(s).ta)].filter(Boolean))].sort().reverse();
  const kelasAda = [...new Set([...semuaSesi.map((s) => String(_ujtAngka(_ujNamaKelas(s.kelas_id)))), ...semuaBank.flatMap(_ujtKelasBank)].filter((k) => k && k !== "0"))].sort((a, b) => a - b);
  const mapelAda = [...new Set([...semuaBank.map(_ujNamaMapelTampil), ...semuaSesi.map((s) => { const b = _ujtBankDari(s); return b.mapel_id ? _ujNamaMapelTampil(b) : ""; })].filter((m) => m && m !== "-"))].sort((a, b) => a.localeCompare(b, "id"));
  const chip = (aktif, teks, klik) => `<button class="ujt-chip ${aktif ? "on" : ""}" onclick="${klik}">${teks}</button>`;
  bar.innerHTML = `
    <div class="ujt-baris1">
      <label class="ujt-cari"><span>🔍</span><input id="ujt-cari" placeholder="Cari judul, mapel, bab, token…" value="${_ujtE(st.cari || "")}" oninput="UJT.st.cari=this.value;_ujtSimpan();clearTimeout(UJT._t);UJT._t=setTimeout(_ujtGambarSemua,200)"></label>
      <select onchange="UJT.st.ta=this.value;_ujtSimpan();_ujtGambarSemua()" title="Tahun Ajaran">${taAda.map((t) => `<option value="${_ujtE(t)}" ${st.ta === t ? "selected" : ""}>📅 ${_ujtE(t)}${t === kini.ta ? " (sekarang)" : ""}</option>`).join("")}<option value="semua" ${st.ta === "semua" ? "selected" : ""}>📅 Semua Tahun</option></select>
      <select onchange="UJT.st.smt=this.value;_ujtSimpan();_ujtGambarSemua()" title="Semester"><option value="">Semua Semester</option>${["Ganjil", "Genap"].map((s) => `<option ${st.smt === s ? "selected" : ""}>${s}</option>`).join("")}</select>
      <select onchange="UJT.st.mapel=this.value;_ujtSimpan();_ujtGambarSemua()" title="Mapel"><option value="">📘 Semua Mapel</option>${mapelAda.map((m) => `<option ${st.mapel === m ? "selected" : ""}>${_ujtE(m)}</option>`).join("")}</select>
    </div>
    <div class="ujt-baris2">
      ${chip(!st.kelas, "Semua Kelas", "UJT.st.kelas='';_ujtSimpan();_ujtGambarSemua()")}
      ${kelasAda.map((k) => chip(st.kelas === k, `Kelas ${k}`, `UJT.st.kelas='${k}';_ujtSimpan();_ujtGambarSemua()`)).join("")}
      ${UJT.ajar && UJT.ajar.length ? `<span class="ujt-pisah"></span>${chip(!!st.saya, "👤 Mapel Saya", "UJT.st.saya=!UJT.st.saya;_ujtSimpan();_ujtGambarSemua()")}` : ""}
      ${st.cari || st.kelas || st.mapel || st.smt || st.saya || (st.ta && st.ta !== kini.ta) ? `<button class="ujt-reset" onclick="UJT.st={ta:'${_ujtE(kini.ta)}'};_ujtSimpan();_ujtGambarSemua()">✕ Hapus Saringan</button>` : ""}
    </div>
    <div class="ujt-ringkas" id="ujt-ringkas"></div>`;
  _ujtRingkas();
}
function _ujtRingkas() {
  const el = qs("ujt-ringkas"); if (!el) return;
  const s = (UJ.sesi || []).filter(_ujtCocokSesi), b = (UJ.bank || []).filter(_ujtCocokBank);
  el.innerHTML = `<b>${s.filter((x) => x.dibuka).length}</b> sesi dibuka · <b>${s.filter((x) => !x.dibuka).length}</b> sesi di arsip · <b>${b.length}</b> bank soal`;
}
function _ujtGambarSemua() { _ujGambarSesi(); _ujGambarBank(); }

// ── Sesi: tab Dibuka / Arsip ───────────────────────────────
// Kartu ringkas untuk sesi yang sudah ditutup, dikelompokkan per semester (bisa dilipat).
function _ujtKartuArsip(s, i) {
  const b = _ujtBankDari(s), gy = _ujtGayaMapel(b.mapel_id ? _ujNamaMapelTampil(b) : ""), belum = s.mode === "ujian" && !s.dikirim_rapor_at;
  const minta = ((UJ.ubah && UJ.ubah[s.id]) || []).length;
  const oleh = s.guru_id ? _ujSebutGuru(s.guru_id) : "";
  return `<div class="ujr-kartu" style="--w:${gy[1]};animation-delay:${Math.min(i, 12) * 30}ms">
    <span class="ujr-ikon">${gy[0]}</span>
    <div class="ujr-isi"><b>${_ujtE(b.judul || "Bank soal terhapus")}</b>
      <div class="ujr-info"><span>🏫 ${_ujtE(_ujNamaKelas(s.kelas_id))}</span><span>📅 ${new Date(s.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>${oleh ? `<span>👤 ${_ujtE(oleh)}</span>` : ""}</div>
      <span class="ujr-status ${s.mode === "latihan" ? "latihan" : belum ? "belum" : "sudah"}">${s.mode === "latihan" ? "🎯 Latihan" : belum ? "⚠️ Belum dikirim ke rapor" : "✅ Sudah ke rapor"}</span></div>
    <div class="ujr-aksi">
      ${minta ? `<button class="btn btn-sm uj-b-hijau" onclick="ujLihatUbah('${s.id}')">✏️ ${minta} Minta Ubah</button>` : ""}
      <button class="btn btn-sm uj-b-biru" onclick="ujBukaRekap('${s.id}')">📊 Rekap</button>
      <button class="btn btn-sm uj-b-hijau" onclick="ujToggleSesi('${s.id}')" title="Buka lagi, misalnya untuk susulan">▶ Buka Lagi</button>
      ${_ujBolehSesi(s) ? `<button class="btn btn-sm uj-b-merah" onclick="ujHapusSesi('${s.id}')" title="Hapus sesi beserta semua jawaban & nilainya (perlu PIN)" aria-label="Hapus sesi">🗑️</button>` : ""}
    </div></div>`;
}
function _ujtArsip(daftar) {
  const grup = new Map();
  daftar.forEach((s) => { const w = _ujtTaSesi(s), k = `${w.ta || "-"}|${w.smt || ""}`; if (!grup.has(k)) grup.set(k, []); grup.get(k).push(s); });
  UJT.arsip = UJT.arsip || {};
  return [...grup.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([k, isi], i) => {
    const [ta, smt] = k.split("|"), ujian = isi.filter((s) => s.mode === "ujian"), belum = ujian.filter((s) => !s.dikirim_rapor_at).length;
    isi.sort((a, b) => _ujtAngka(_ujNamaKelas(a.kelas_id)) - _ujtAngka(_ujNamaKelas(b.kelas_id)) || String(b.created_at).localeCompare(a.created_at));
    const buka = UJT.arsip[k] ?? i === 0;
    return `<details class="ujr-grup" ${buka ? "open" : ""} ontoggle="UJT.arsip['${_ujtE(k)}']=this.open">
      <summary><span class="ujr-map">🗂️</span><div><b>${smt ? `Semester ${_ujtE(smt)}` : "Tanpa Semester"}</b><small>Tahun Ajaran ${_ujtE(ta)}</small></div>
        <span class="ujr-jml">${isi.length} sesi</span>${belum ? `<span class="ujr-jml jingga">⚠️ ${belum} belum ke rapor</span>` : ""}<i></i></summary>
      <div class="ujr-daftar">${isi.map(_ujtKartuArsip).join("")}</div></details>`;
  }).join("");
}
(function () {
  const asli = window._ujGambarSesi; if (typeof asli !== "function" || asli._ujt) return;
  const baru = function () {
    const el = qs("uj-sesi"); if (!el) return asli.apply(this, arguments);
    _ujtBar(); _ujtMuatAjar();
    const semua = UJ.sesi || [], f = semua.filter(_ujtCocokSesi), buka = f.filter((s) => s.dibuka), tutup = f.filter((s) => !s.dibuka);
    const tab = UJT.st.tab === "tutup" ? "tutup" : "buka";
    if (tab === "buka" && buka.length) {
      UJ.sesi = buka;
      try { asli.apply(this, arguments); } finally { UJ.sesi = semua; }
    } else if (tab === "tutup" && tutup.length) el.innerHTML = _ujtArsip(tutup);
    else el.innerHTML = `<div class="ujt-sepi"><span>${tab === "buka" ? "🌿" : "🗂️"}</span><b>${tab === "buka" ? "Tidak ada sesi yang sedang dibuka" : "Arsip masih kosong"}</b>
      <p>${tab === "buka" ? "Tekan <b>▶ Buka Sesi</b> pada bank soal di bawah untuk memulai latihan atau ujian." : "Sesi yang ditutup akan tersimpan rapi di sini."}</p>
      ${tab === "buka" && tutup.length ? `<button class="btn btn-sm uj-b-ungu" onclick="UJT.st.tab='tutup';_ujtSimpan();_ujGambarSesi()">🗂️ Lihat Arsip (${tutup.length})</button>` : ""}</div>`;
    el.insertAdjacentHTML("afterbegin", `<div class="ujt-tab">
      <button class="${tab === "buka" ? "on" : ""}" onclick="UJT.st.tab='buka';_ujtSimpan();_ujGambarSesi()">🟢 Sedang Dibuka <span>${buka.length}</span></button>
      <button class="${tab === "tutup" ? "on" : ""}" onclick="UJT.st.tab='tutup';_ujtSimpan();_ujGambarSesi()">🗂️ Arsip <span>${tutup.length}</span></button></div>`);
    _ujtRingkas();
  };
  baru._ujt = true;
  window._ujGambarSesi = baru;
})();

// ── Tutup otomatis setelah pembagian rapor ──────────────────
// Tanggalnya diambil dari Kalender Akademik (judul memuat rapor/rapot/raport). Semua sesi yang dibuat SEBELUM
// tanggal itu ditutup SEKALI saja (penanda kv "ujian:tutup-rapor"), jadi sesi yang sengaja dibuka lagi tidak ikut tertutup.
const _ujtJudulRapor = (j) => /\b(rapor|rapot|raport)\b/i.test(j || "") && /bagi|terima|ambil|serah/i.test(j) && !/persiapan|rapat|batas|pengumpulan|input|pengisian/i.test(j);
async function _ujtTanggalRapor() {
  const cari = async (db, ruang) => {
    let q = db.from("kaldik_item").select("judul,tanggal_mulai").lte("tanggal_mulai", tanggalISO()).ilike("judul", "%rap%").order("tanggal_mulai", { ascending: false }).limit(60);
    if (ruang) q = q.eq("ruang_id", ruang);
    return (unwrap(await q).find((x) => _ujtJudulRapor(x.judul)) || {}).tanggal_mulai;
  };
  // Ruang Putri memakai kalender Putra bila kalendernya sendiri belum memuat pembagian rapor
  return (await cari(supa)) || (STATE.ruang === "Pi" && typeof supaSemua !== "undefined" ? await cari(supaSemua, "Pa") : null) || null;
}
async function _ujtTutupOtomatis() {
  if (!STATE.guruId || STATE.modeLihat || !STATE.ruang || UJT.cekTutup === STATE.ruang) return 0;
  UJT.cekTutup = STATE.ruang;
  try {
    const tgl = await _ujtTanggalRapor(); if (!tgl) return 0;
    const r = await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", "ujian:tutup-rapor").maybeSingle();
    if (r.error || (r.data && r.data.nilai && r.data.nilai[tgl])) return 0; // gagal membaca penanda = jangan menutup apa pun
    const ids = unwrap(await supa.from("ujian_sesi").select("id").eq("dibuka", true).lt("created_at", tgl + "T00:00:00+08:00")).map((s) => s.id);
    if (ids.length) {
      const jadi = unwrap(await supa.from("ujian_sesi").update({ dibuka: false, ditutup_at: new Date().toISOString() }).in("id", ids).select("id"));
      if (jadi.length < ids.length) throw new Error("sebagian sesi belum tertutup, dicoba lagi nanti");
    }
    await _kvGabung("ujian:tutup-rapor", { [tgl]: { jumlah: ids.length, t: new Date().toISOString() } });
    if (ids.length) toast(`🗂️ Rapor sudah dibagikan: ${ids.length} sesi ujian ditutup dan masuk Arsip`, "ok");
    return ids.length;
  } catch (e) { UJT.cekTutup = null; console.warn("Tutup otomatis sesi ujian:", e); return 0; }
}
(function () {
  const asli = window.ujMuat;
  if (typeof asli === "function") window.ujMuat = async function () { await _ujtTutupOtomatis(); return asli.apply(this, arguments); };
  setTimeout(_ujtTutupOtomatis, 9000);
})();

// ── Bank soal: kartu berwarna per mapel, dikelompokkan per kelas ─
const UJT_MAPEL = [
  [/tahfi|qur|tajwid|tafsir/i, "📖", "5,150,105"], [/arab|nahwu|shor|sharaf|durus|hiwar/i, "🕌", "13,148,136"], [/fiq|aqidah|akidah|hadi|akhlak|siroh|sirah|adab|pai|agama/i, "🌙", "101,84,192"],
  [/matemat/i, "📐", "37,99,235"], [/inggris/i, "🔤", "219,39,119"], [/indonesia/i, "✍️", "220,38,38"], [/ekonomi/i, "💹", "180,83,9"], [/geografi/i, "🌍", "8,145,178"], [/sosiologi/i, "🤝", "124,58,237"],
  [/sejarah/i, "🏛️", "146,84,42"], [/pancasila|ppkn|pkn|warga/i, "🦅", "190,24,60"], [/tik|informat|komput/i, "💻", "79,70,229"], [/seni|prakarya/i, "🎨", "192,38,211"], [/ipa|fisika|kimia|biologi|sains/i, "🔬", "22,140,70"], [/ips/i, "🗺️", "194,85,20"], [/pjok|olahraga|jasmani/i, "⚽", "77,124,15"],
];
function _ujtGayaMapel(nama) { const x = UJT_MAPEL.find((m) => m[0].test(nama || "")); return x ? [x[1], x[2]] : ["📘", "71,85,105"]; }
const UJT_JENIS = { pg: "37,99,235", pgk: "124,58,237", isian: "8,145,178", jodoh: "219,39,119", urut: "217,119,6", uraian: "5,150,105" };
function _ujtKartuBank(b, i, pakai) {
  const mapel = _ujNamaMapelTampil(b), gy = _ujtGayaMapel(mapel), jn = _ujJenisNilai(b), boleh = _ujBolehKelola(b), kelas = _ujtKelasBank(b), total = _ujJumlahSoal(b.soal);
  const isi = {}; (b.soal || []).forEach((x) => { const n = (x.soal || []).length; if (n) isi[x.jenis] = (isi[x.jenis] || 0) + n; });
  const gambar = JSON.stringify(b.soal || []).includes('"g":"http'), oleh = b.dibuat_oleh ? _ujSebutGuru(b.dibuat_oleh) : "", akhir = pakai[b.id];
  const tb = (kls, klik, ikon, teks, ket) => `<button class="btn btn-sm ${kls}" onclick="${klik}('${b.id}')" title="${ket}"><span>${ikon}</span>${teks}</button>`;
  return `<article class="ujb-kartu" style="--w:${gy[1]};animation-delay:${Math.min(i, 14) * 40}ms">
    <header><span class="ujb-ikon">${gy[0]}</span><div><b>${_ujtE(mapel)}</b><small>Kelas ${_ujtE(_ujLabelKelasBank(b))}</small></div><em>${_ujtE(_ujLabelJenis(b))}</em></header>
    <div class="ujb-isi"><h4>${_ujtE(b.judul)}</h4>
      <div class="ujb-chip"><span class="kuat">📝 ${total} soal</span>${jn.jenis === "uh" || jn.jenis === "tugas" ? `<span>📑 Bab ${_ujtE(b.bab)}</span>` : ""}${gambar ? "<span>🖼️ Bergambar</span>" : ""}</div>
      ${total ? `<div class="ujb-bar">${Object.entries(isi).map(([k, n]) => `<i style="flex:${n};background:rgb(${UJT_JENIS[k] || "100,116,139"})"></i>`).join("")}</div>
      <div class="ujb-legenda">${Object.entries(isi).map(([k, n]) => `<span><i style="background:rgb(${UJT_JENIS[k] || "100,116,139"})"></i>${_ujtE(UJ_LABEL[k] || k)} <b>${n}</b></span>`).join("")}</div>` : ""}
      <div class="ujb-kaki">${oleh ? `<span>👤 ${_ujtE(oleh)}</span>` : ""}<span>${akhir ? `🕒 Terakhir dipakai ${new Date(akhir).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}` : "✨ Belum pernah dipakai"}</span></div></div>
    <footer><button class="ujb-buka" onclick="ujBukaSesiModal('${b.id}')">▶ Buka Sesi</button>
      <div class="ujb-aksi">${boleh ? tb("uj-b-ungu", "ujEditorBuka", "✏️", "Ubah", "Ubah soal, kunci, gambar") + tb("uj-b-emas", "ujLihatKunci", "🔑", "Kunci", "Lihat kunci jawaban") + tb("uj-b-hijau", "ujUjiCoba", "🧪", "Uji Coba", "Kerjakan seperti santri untuk mengecek soal; nilainya tidak disimpan") : `<span class="uj-kunci-lain" title="Hanya pembuat, pengampu mapelnya, atau admin yang bisa mengubah">🔒 Milik guru lain</span>`}
      ${tb("uj-b-abu", "ujCetakSoal", "🖨️", "Cetak", "Cetak atau simpan PDF naskah soal")}${boleh ? (typeof ujAturKelasBank === "function" ? tb("uj-b-kelas", "ujAturKelasBank", "🏫", kelas.length > 1 ? `${kelas.length} Kelas` : "Kelas", "Pakai soal ini untuk beberapa kelas sekaligus (soal tetap satu)") : "") + tb("uj-b-merah", "ujHapusBank", "🗑️", "Hapus", "Hapus bank soal") : ""}</div></footer></article>`;
}
window._ujGambarBank = function () {
  const el = qs("uj-bank"); if (!el) return;
  _ujtBar();
  const semua = UJ.bank || [], f = semua.filter(_ujtCocokBank), pakai = {};
  (UJ.sesi || []).forEach((s) => { if (!pakai[s.bank_id] || s.created_at > pakai[s.bank_id]) pakai[s.bank_id] = s.created_at; });
  if (!f.length) {
    el.innerHTML = `<div class="ujt-sepi"><span>${semua.length ? "🔎" : "📚"}</span><b>${semua.length ? "Tidak ada bank soal yang cocok" : "Belum ada bank soal"}</b><p>${semua.length ? "Ubah pencarian atau saringan di atas." : "Mulai dengan membuat soal pertama."}</p>${semua.length ? "" : `<button class="btn btn-sm uj-b-hijau" onclick="ujEditorBuka()">✨ Buat Soal Baru</button>`}</div>`;
    _ujtRingkas(); return;
  }
  const grup = new Map(), kelas = (b) => (UJT.st.kelas && _ujtKelasBank(b).includes(UJT.st.kelas) ? UJT.st.kelas : String(b.tingkat || "").replace(/\D/g, "")) || "-";
  f.slice().sort((a, b) => (_ujtAngka(kelas(a)) || 99) - (_ujtAngka(kelas(b)) || 99) || _ujNamaMapelTampil(a).localeCompare(_ujNamaMapelTampil(b), "id") || (a.bab || 0) - (b.bab || 0))
    .forEach((b) => { const k = kelas(b); if (!grup.has(k)) grup.set(k, []); grup.get(k).push(b); });
  UJT.lipat = UJT.lipat || {};
  let i = 0;
  el.innerHTML = [...grup.entries()].map(([k, isi]) => `<details class="ujb-grup" ${UJT.lipat[k] ? "" : "open"} ontoggle="UJT.lipat['${_ujtE(k)}']=!this.open">
    <summary><span class="ujb-kelas">${_ujtE(k)}</span><div><b>${k === "-" ? "Tanpa Kelas" : `Kelas ${_ujtE(k)}`}</b><small>${isi.length} bank soal · ${isi.reduce((n, b) => n + _ujJumlahSoal(b.soal), 0)} soal</small></div><i></i></summary>
    <div class="ujb-petak">${isi.map((b) => _ujtKartuBank(b, i++, pakai)).join("")}</div></details>`).join("");
  _ujtRingkas();
};

(function () {
  const css = `
.ujt-bar{padding:12px 14px;margin-bottom:12px}
.ujt-baris1{display:flex;gap:8px;flex-wrap:wrap}
.ujt-cari{flex:1 1 220px;display:flex;align-items:center;gap:6px;border:1.5px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:0 10px;background:var(--surface,#fff)}
.ujt-cari input{border:0;outline:0;background:none;flex:1;padding:9px 0;font:inherit;font-size:13.5px;color:inherit}
.ujt-baris1 select{border:1.5px solid var(--border-soft,#e2e8f0);border-radius:12px;padding:8px 10px;font:inherit;font-size:13px;background:var(--surface,#fff);color:inherit;flex:0 1 auto;max-width:100%}
.ujt-baris2{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}
.ujt-chip{border:1.5px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);color:inherit;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}
.ujt-chip.on{background:#059669;border-color:#059669;color:#fff}
.ujt-pisah{width:1px;height:20px;background:var(--border-soft,#e2e8f0);margin:0 4px}
.ujt-reset{border:0;background:none;color:#DC2626;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;margin-left:auto}
.ujt-ringkas{font-size:12px;color:var(--text-secondary);margin-top:8px}
.ujt-tab{display:flex;gap:4px;background:rgba(100,116,139,.12);border-radius:12px;padding:4px;margin-bottom:10px}
.ujt-tab button{flex:1;border:0;background:none;border-radius:9px;padding:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--text-secondary);transition:background .2s,box-shadow .2s}
.ujt-tab button.on{background:var(--surface,#fff);color:var(--text-primary);box-shadow:0 4px 12px -6px rgba(15,23,42,.35)}
.ujt-tab span{display:inline-block;min-width:20px;padding:0 6px;border-radius:999px;background:rgba(5,150,105,.14);color:#059669;font-size:11.5px;margin-left:4px}
.ujt-sepi{text-align:center;padding:26px 14px;border:1.5px dashed var(--border-soft,#cbd5e1);border-radius:16px;animation:fadeInUp .35s ease both}
.ujt-sepi>span{font-size:34px;display:block}.ujt-sepi>b{font-size:14.5px}.ujt-sepi p{font-size:12.5px;color:var(--text-secondary);margin:4px 0 12px}
.btn.uj-b-biru{background:rgba(37,99,235,.1);color:#2563eb;border:1px solid rgba(37,99,235,.22)}
/* kepala kelompok (arsip per semester & bank soal per kelas) */
.ujr-grup,.ujb-grup{margin-bottom:12px}
.ujr-grup>summary,.ujb-grup>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(var(--accent-rgb,5,150,105),.13),rgba(var(--accent-rgb,5,150,105),.03));border:1px solid rgba(var(--accent-rgb,5,150,105),.16)}
.ujr-grup>summary::-webkit-details-marker,.ujb-grup>summary::-webkit-details-marker{display:none}
.ujr-grup>summary>div,.ujb-grup>summary>div{flex:1;min-width:110px}
.ujr-grup>summary b,.ujb-grup>summary b{display:block;font-size:14px}.ujr-grup>summary small,.ujb-grup>summary small{font-size:11.5px;color:var(--text-secondary)}
.ujr-grup>summary>i,.ujb-grup>summary>i{width:9px;height:9px;border-right:2.5px solid var(--text-secondary);border-bottom:2.5px solid var(--text-secondary);transform:rotate(-45deg);transition:transform .2s;margin:0 5px}
.ujr-grup[open]>summary>i,.ujb-grup[open]>summary>i{transform:rotate(45deg)}
.ujr-map,.ujb-kelas{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,var(--accent2,#10b981),var(--accent,#059669));color:#fff;font-size:17px;font-weight:800;box-shadow:0 6px 14px -6px rgba(var(--accent-rgb,5,150,105),.7)}
.ujr-jml{font-size:11.5px;font-weight:700;border-radius:99px;padding:3px 10px;background:rgba(var(--accent-rgb,5,150,105),.14);color:var(--accent,#059669)}
.ujr-jml.jingga{background:rgba(234,88,12,.13);color:#c2410c}
/* arsip */
.ujr-daftar{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:8px;margin-top:8px}
.ujr-kartu{display:grid;grid-template-columns:38px minmax(0,1fr);gap:8px 10px;padding:11px 12px;border-radius:14px;border:1px solid var(--border-soft,#e2e8f0);background:var(--surface,#fff);animation:fadeInUp .35s ease both}
.ujr-ikon{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:rgba(var(--w),.14)}
.ujr-isi>b{font-size:13px;line-height:1.35;display:block;overflow-wrap:anywhere}
.ujr-info{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:11.5px;color:var(--text-secondary);margin:3px 0 5px}
.ujr-status{font-size:11px;font-weight:700;border-radius:99px;padding:2px 9px;display:inline-block}
.ujr-status.sudah{background:rgba(5,150,105,.12);color:#059669}.ujr-status.belum{background:rgba(234,88,12,.13);color:#c2410c}.ujr-status.latihan{background:rgba(37,99,235,.11);color:#2563eb}
.ujr-aksi{grid-column:1/-1;align-self:end;display:flex;gap:6px;flex-wrap:wrap}.ujr-aksi .btn{flex:1 1 auto;justify-content:center;margin:0}.ujr-aksi .uj-b-merah{flex:0 0 auto}
/* bank soal */
.ujb-petak{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:12px;margin-top:10px}
.ujb-kartu{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;border:1px solid rgba(var(--w),.24);background:linear-gradient(180deg,rgba(var(--w),.07),transparent 55%),var(--surface,#fff);box-shadow:0 10px 24px -20px rgba(15,23,42,.6);animation:fadeInUp .42s ease both;transition:translate .2s ease,box-shadow .2s ease}
.ujb-kartu header{display:flex;align-items:center;gap:10px;padding:11px 13px;color:#fff;background:linear-gradient(135deg,rgb(var(--w)),rgba(var(--w),.78)),#1e293b;position:relative;overflow:hidden}
.ujb-kartu header::after{content:"";position:absolute;right:-22px;top:-34px;width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.13)}
.ujb-ikon{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;font-size:20px;background:rgba(255,255,255,.22)}
.ujb-kartu header>div{flex:1;min-width:0}.ujb-kartu header b{display:block;font-size:14px;line-height:1.25;overflow-wrap:anywhere}.ujb-kartu header small{font-size:11.5px;opacity:.92}
.ujb-kartu header em{font-style:normal;font-size:11px;font-weight:800;background:rgba(255,255,255,.94);color:rgb(var(--w));border-radius:99px;padding:3px 10px;position:relative;z-index:1;white-space:nowrap}
.ujb-isi{padding:12px 13px 4px;flex:1}
.ujb-isi h4{margin:0 0 8px;font-size:13.5px;line-height:1.4;font-weight:700;overflow-wrap:anywhere}
.ujb-chip{display:flex;flex-wrap:wrap;gap:5px}.ujb-chip span{font-size:11.5px;font-weight:600;border-radius:99px;padding:3px 9px;background:rgba(100,116,139,.12);color:var(--text-secondary)}
.ujb-chip .kuat{background:rgba(var(--w),.14);color:var(--text-primary);font-weight:800}
.ujb-bar{display:flex;gap:2px;height:7px;border-radius:99px;overflow:hidden;margin:10px 0 6px}
.ujb-bar i{transform-origin:left;animation:ujbTumbuh .7s .2s ease both}
.ujb-legenda{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:11.5px;color:var(--text-secondary)}.ujb-legenda i{display:inline-block;width:8px;height:8px;border-radius:3px;margin-right:4px}.ujb-legenda b{color:var(--text-primary)}
.ujb-kaki{display:flex;flex-direction:column;gap:2px;font-size:11.5px;color:var(--text-secondary);margin-top:9px}
.ujb-kartu footer{padding:10px 13px 13px}
.ujb-buka{width:100%;border:0;border-radius:12px;padding:11px;font:inherit;font-size:13.5px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--accent2,#10b981),var(--accent,#059669));box-shadow:0 8px 18px -8px rgba(var(--accent-rgb,5,150,105),.75);transition:filter .15s,transform .1s}
.ujb-buka:hover{filter:brightness(1.07)}.ujb-buka:active{transform:scale(.98)}
.ujb-aksi{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.ujb-aksi .btn{margin:0;padding:8px 4px;justify-content:center;white-space:nowrap;display:flex;align-items:center;gap:4px}
.ujb-aksi .uj-kunci-lain{grid-column:span 2;display:grid;place-items:center}
@keyframes ujbTumbuh{from{transform:scaleX(0)}to{transform:none}}
@media(hover:hover){.ujb-kartu:hover{translate:0 -4px;box-shadow:0 20px 34px -20px rgba(var(--w),.75)}}
@media(prefers-reduced-motion:reduce){.ujb-kartu,.ujr-kartu,.ujb-bar i,.ujt-sepi{animation:none}.ujb-kartu{transition:none}}
@media(max-width:620px){.ujt-baris1 select{flex:1 1 45%}.ujr-grup>summary .jingga{order:3;margin-left:48px}}
html.dark :is(.ujb-aksi,.ujr-aksi,.ujt-sepi) .uj-b-ungu{color:#c4b5fd}html.dark :is(.ujb-aksi,.ujr-aksi) .uj-b-emas{color:#fcd34d}html.dark :is(.ujb-aksi,.ujr-aksi,.ujt-sepi) .uj-b-hijau{color:#6ee7b7}html.dark :is(.ujb-aksi,.ujr-aksi) .uj-b-merah{color:#fca5a5}html.dark .ujr-aksi .uj-b-biru,html.dark .ujr-status.latihan{color:#93c5fd}
html.dark .ujb-aksi .uj-b-kelas{background:rgba(14,165,233,.16);color:#7dd3fc;border-color:rgba(14,165,233,.3)}html.dark .ujr-status.sudah{color:#6ee7b7}html.dark .ujr-status.belum,html.dark .ujr-jml.jingga{color:#fdba74}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
