// ============================================================
//  UJIAN & LATIHAN SANTRI (sisi guru)
//  • Bank soal per bab (impor JSON) → kunci disimpan terpisah, tidak terbaca santri.
//  • Guru membuka sesi untuk satu kelas (latihan / ujian, durasi, token, acak soal).
//  • Santri mengerjakan di santri.html (pilih kelas → ujian → nama), dinilai di server.
//  • Rekap: nilai PG/PGK otomatis, uraian dinilai guru, lalu "Kirim ke rapor"
//    → nilai_rapor.ulangan_harian[bab − 1] (Ujian Bab N = Ulangan Harian N).
//  Butuh SQL_UJIAN_SANTRI.sql sudah dijalankan di Supabase.
// ============================================================
const UJ = { bank: [], sesi: [], rekapSesi: null, rekapTimer: null };
const UJ_LABEL = { pg: "Pilihan Ganda", pgk: "PG Kompleks", isian: "Isian Singkat", jodoh: "Menjodohkan", urut: "Mengurutkan", uraian: "Uraian" };
const UJ_SINGKAT = { pg: "", pgk: "K", isian: "I", jodoh: "J", urut: "U" }; // awalan nomor di analisis soal
// Versi database ujian (4 = jenis soal Isian/Menjodohkan/Mengurutkan + hapus sesi sudah aktif)
async function _ujVersi() {
  if (UJ.versi !== undefined) return UJ.versi;
  const { data, error } = await supa.rpc("ujian_versi");
  UJ.versi = error ? 3 : Number(data) || 3;
  return UJ.versi;
}
const _ujRekaman = (v) => { const m = String(v || "").match(/^\[rekaman\]\s*(https?:\/\/\S+)/); return m ? m[1] : null; };

function _ujPesan(e) {
  const m = (e && e.message) || String(e);
  if (/remedial|riwayat/i.test(m) && /column|schema cache|does not exist/i.test(m))
    return "Fitur remedial butuh pembaruan database: jalankan SQL_UJIAN_SANTRI_5.sql di Supabase → SQL Editor.";
  if (/susulan|tampil_hasil|ujian_hasil_rinci/i.test(m) && /column|schema cache|does not exist/i.test(m))
    return "Fitur ini butuh pembaruan database: jalankan SQL_UJIAN_SANTRI_2.sql di Supabase → SQL Editor.";
  if (/ujian_\w+.*(does not exist|schema cache)|relation .*ujian_/i.test(m) || /Could not find the function public\.ujian/i.test(m))
    return "Fitur ujian belum aktif: jalankan file SQL_UJIAN_SANTRI.sql di Supabase → SQL Editor.";
  return m;
}
async function _ujRpc(nama, arg) {
  const { data, error } = await supa.rpc(nama, arg);
  if (error) throw new Error(_ujPesan(error));
  return data;
}
function _ujTautanSantri() {
  return location.origin + location.pathname.replace(/[^/]*$/, "") + "santri.html";
}
function _ujSemesterSekarang(tglISO) {
  const ym = (tglISO || tanggalISO()).slice(0, 7);
  return typeof _kbTahunAjaran === "function" ? _kbTahunAjaran(ym) : { ta: "", semester: "Ganjil" };
}
const _ujNamaKelas = (id) => (LOOKUP.kelas.find((k) => k.id === id) || {}).nama_kelas || "-";
const _ujNamaMapel = (id) => (LOOKUP.mapel.find((m) => m.id === id) || {}).nama_mapel || "-";
// Jenis penilaian tiap bank soal (dipilih saat membuat soal): uh | tugas | uts | uas, + ke- (untuk UH/Tugas).
// Disimpan di kuliah_pengaturan "ujian:jenis" (tanpa kolom baru di tabel ujian_bank).
// Tampilan sesi untuk santri (mode game) — disimpan di kuliah_pengaturan "ujian:tampilan" { sesiId: gaya }
const UJ_GAYA = { biasa: ["📄", "Biasa", "Tampilan soal standar"], roket: ["🚀", "Balapan Roket", "Roket melaju tiap soal dijawab"], tangkap: ["🎈", "Tangkap Jawaban", "Pilihan jawaban jadi balon"], menara: ["🏰", "Panjat Menara", "Naik satu lantai tiap soal"] };
async function _ujSimpanGaya(sesiId, gaya) {
  try { UJ.gaya = await _kvGabung("ujian:tampilan", { [sesiId]: gaya === "biasa" ? null : gaya }); }
  catch (e) { toast("Mode game belum tersimpan: " + (e.message || e), "err"); }
}
const UJ_JENIS_NILAI = { uh: "Ulangan Harian", tugas: "Tugas", uts: "UTS", uas: "UAS" };
function _ujJenisNilai(b) {
  const x = (UJ.jenisNilai || {})[b && b.id];
  if (x && x.jenis) return { jenis: x.jenis, ke: Number(x.ke) || 1 };
  const j = String((b && b.judul) || "").toLowerCase();
  const tebak = /\buas\b|akhir semester|ujian akhir|\bpas\b|\bpat\b|sumatif akhir/.test(j) ? "uas" : /\buts\b|tengah semester|\bpts\b/.test(j) ? "uts" : "uh";
  return { jenis: tebak, ke: Math.max(1, Number(b && b.bab) || 1) };
}
const _ujLabelJenis = (b) => { const x = _ujJenisNilai(b); return x.jenis === "uh" || x.jenis === "tugas" ? `${UJ_JENIS_NILAI[x.jenis]} ${x.ke}` : UJ_JENIS_NILAI[x.jenis]; };
async function _ujSimpanJenis(bankId, jenis, ke, info) {
  if (!bankId || !jenis) return;
  // menggabung (bukan menimpa seluruh daftar) — aman bila banyak guru menyimpan bersamaan
  try { UJ.jenisNilai = await _kvGabung("ujian:jenis", { [bankId]: { jenis, ke: Number(ke) || 1, ...(info || {}), t: new Date().toISOString() } }); if (typeof UA !== "undefined") UA.jenis = UJ.jenisNilai; }
  catch (e) { console.warn("Jenis nilai tidak tersimpan:", e); }
}
const _ujJumlahSoal = (bagian) => (bagian || []).reduce((a, b) => a + (b.soal || []).length, 0);

// ── PIN Kunci Ujian (disimpan di perangkat guru setelah benar sekali) ──
// PIN ini menjaga KUNCI JAWABAN dari santri (aplikasi santri memakai server yang sama).
// Guru cukup memasukkannya SEKALI di HP-nya (dikirim admin lewat grup WA), setelah itu tidak ditanya lagi.
async function _ujPin(judul) {
  let pin = "";
  try { pin = localStorage.getItem("ujianPin") || ""; } catch (e) {}
  if (pin && UJ.pinOk === pin) return pin; // sudah dicek di sesi ini
  if (pin && (await _ujRpc("ujian_pin_cek", { p_pin: pin }))) { UJ.pinOk = pin; return pin; }
  const ada = await _ujRpc("ujian_pin_ada", {});
  if (!ada) {
    if (!isAdmin()) { toast("Admin belum membuat PIN Ujian. Minta admin membuatnya di menu Ujian Online.", "err"); return null; }
    return await ujAturPin(true);
  }
  const pr = promptTema(pin ? "PIN Ujian sudah diganti admin. Masukkan PIN yang baru (cukup sekali)." : "Cukup SEKALI di HP ini — setelah itu tidak ditanya lagi. PIN dikirim admin lewat grup WA guru; PIN ini menjaga kunci jawaban agar tidak bisa diintip santri.", "", { judul: judul || "PIN Ujian", ikon: "🔐", teksOk: "Simpan" });
  const inp = qs("prompt-tema-input"); if (inp) { inp.type = "password"; inp.autocomplete = "off"; }
  const val = await pr;
  if (!val) return null;
  if (!(await _ujRpc("ujian_pin_cek", { p_pin: val }))) { toast("PIN salah", "err"); return null; }
  try { localStorage.setItem("ujianPin", val); } catch (e) {}
  UJ.pinOk = val;
  toast("PIN tersimpan di HP ini ✓ — tidak akan ditanya lagi", "ok");
  return val;
}
// Admin: kirim PIN ke grup WA guru sekali tekan
async function ujKirimPinWa() {
  const pin = await _ujPin("PIN Ujian"); if (!pin) return;
  const tautan = location.origin + location.pathname;
  const teks = `🔐 *PIN UJIAN ONLINE*\n\nAssalamu'alaikum, Asatidz.\nPIN untuk membuat & mengubah soal di menu *Ujian Online*: *${pin}*\n\nCukup dimasukkan SEKALI di HP masing-masing, setelah itu tidak ditanya lagi.\nMohon PIN ini *tidak dibagikan ke santri* — PIN menjaga kunci jawaban.\n\nAplikasi: ${tautan}\nJazakumullahu khairan.`;
  window.open("https://wa.me/?text=" + encodeURIComponent(teks), "_blank", "noopener");
}
// Satu bank soal bisa dipakai beberapa kelas: kelas utama (b.tingkat) + kelasLain di kv "ujian:jenis".
function _ujTingkatBank(b) {
  if (!b) return [];
  const x = (typeof UJ !== "undefined" && UJ.jenisNilai && UJ.jenisNilai[b.id]) || (typeof UA !== "undefined" && UA.jenis && UA.jenis[b.id]) || {};
  const utama = String(b.tingkat || "").replace(/\D/g, "");
  return [...new Set([utama, ...(x.kelasLain || []).map((t) => String(t).replace(/\D/g, ""))].filter(Boolean))].sort((p, q) => +p - +q);
}
const _ujLabelKelasBank = (b) => { const t = _ujTingkatBank(b); return t.length ? t.join(" & ") : String(b.tingkat || "-"); };
// Hak ubah/hapus bank soal: admin semua; guru = soal buatannya sendiri atau mapel yang ia ampu di kelas itu.
function _ujBolehKelola(b) {
  if (!b) return false;
  if (isAdmin()) return true;
  const saya = STATE.guruId; if (!saya) return false;
  if (b.dibuat_oleh === saya) return true;
  const tingkat = _ujTingkatBank(b).map(Number);
  return (UJ.ajarSaya || []).some((a) => a.mapel_id === b.mapel_id && (!tingkat.length || tingkat.includes(parseInt(String(_ujNamaKelas(a.kelas_id)).replace(/\D/g, ""), 10))));
}
// Hak LIHAT bank & sesi: admin/kepala/TU melihat semua; guru hanya mapel yang ia ampu (jadwal aktif) + buatannya sendiri.
// Dicocokkan ke jadwal (bukan ke pembuat), sehingga guru pengganti tetap melihat soal & sesi guru sebelumnya.
const _ujLihatSemua = () => isAdmin() || (typeof isKepsekOrTU === "function" && isKepsekOrTU());
const _ujLihatBank = (b) => !!b && (_ujLihatSemua() || _ujBolehKelola(b));
function _ujLihatSesi(s) {
  if (_ujLihatSemua() || (s.guru_id && s.guru_id === STATE.guruId)) return true;
  const b = (UJ.bankSemua || UJ.bank || []).find((x) => x.id === s.bank_id);
  return !!b && (b.dibuat_oleh === STATE.guruId || (UJ.ajarSaya || []).some((a) => a.mapel_id === b.mapel_id && a.kelas_id === s.kelas_id));
}
// "Ustadz Fulan" / "Ustadzah Fulanah" (ruang Putri = Ustadzah); sebutan yang sudah tertulis tidak diulang
function _ujSebutGuru(id) {
  const g = (LOOKUP.guruAll || []).find((x) => x.id === id); if (!g || !g.nama) return "";
  if (/^(ustadz|ustadzah|ust\.?|ustz\.?)\s/i.test(g.nama)) return g.nama;
  const pi = String(g.ruang || "").split(",")[0] === "Pi" || g.ruang_utama === "Pi";
  return (pi ? "Ustadzah " : "Ustadz ") + g.nama;
}
function _ujTolakBukanMilik(b) {
  const pembuat = (LOOKUP.guruAll || []).find((g) => g.id === b?.dibuat_oleh);
  toast(`Soal ini milik ${pembuat ? pembuat.nama : "guru lain"}. Hanya pembuat, pengampu mapelnya, atau admin yang bisa mengubah/menghapus.`, "err");
}
async function ujAturPin(pertama) {
  try {
    const ada = await _ujRpc("ujian_pin_ada", {});
    let lama = null;
    if (ada) {
      const p1 = promptTema("PIN lama", "", { judul: "Ganti PIN Kunci Ujian", ikon: "🔐", teksOk: "Lanjut" });
      const i1 = qs("prompt-tema-input"); if (i1) i1.type = "password";
      lama = await p1; if (!lama) return null;
    }
    const p2 = promptTema(`${pertama ? "Buat PIN untuk melindungi kunci jawaban & rekap nilai. Bagikan PIN ini hanya ke guru. " : ""}PIN baru (minimal 4 karakter)`, "", { judul: "PIN Kunci Ujian", ikon: "🔐", teksOk: "Simpan" });
    const i2 = qs("prompt-tema-input"); if (i2) i2.type = "password";
    const baru = await p2; if (!baru) return null;
    await _ujRpc("ujian_pin_atur", { p_lama: lama, p_baru: baru });
    try { localStorage.setItem("ujianPin", baru); } catch (e) {}
    UJ.pinOk = baru;
    toast("PIN Ujian tersimpan", "ok");
    if (await konfirmasiTema("Kirim PIN baru ini ke grup WA guru sekarang? Guru cukup memasukkannya sekali di HP masing-masing.", { ikon: "📤", judul: "Bagikan PIN", teksYa: "Kirim ke WA", teksTidak: "Nanti" })) ujKirimPinWa();
    return baru;
  } catch (e) { toast(_ujPesan(e), "err"); return null; }
}

// ── Halaman utama ──
async function renderUjianInit() {
  const root = qs("ujian-root"); if (!root) return;
  const url = _ujTautanSantri();
  const nama = typeof _namaSingkatTopbar === "function" ? _namaSingkatTopbar(STATE.guruNama || "") : STATE.guruNama || "";
  root.innerHTML = `<div class="uj3">
    <section class="uj3-hero">
      <i class="uj3-orb a"></i><i class="uj3-orb b"></i><i class="uj3-orb c"></i><i class="uj3-jaring"></i>
      <div class="uj3-hero-isi">
        <div class="uj3-kiri">
          <span class="uj3-pil"><i></i> Pusat Ujian Online${nama ? ` · ${escapeHtml(nama)}` : ""}</span>
          <h2>Ujian Online</h2>
          <p>Buat soal (6 jenis, bergambar & beraudio), buka sesi, pantau santri secara langsung. Penilaian otomatis di server — kunci jawaban tidak pernah sampai ke HP santri.</p>
          <div class="uj3-tautan"><button onclick="turUlang('ujian')" title="Panduan fitur">❓ Panduan</button><code title="Tautan Ruang Santri">${escapeHtml(url)}</code><button onclick="ujSalinTautan()">📋 Salin</button><button onclick="window.open('${url}','_blank')">↗ Buka</button></div>
          ${isAdmin() ? `<div class="uj3-admin"><button onclick="ujAturPin()">🔐 Ganti PIN</button><button class="wa" onclick="ujKirimPinWa()">📤 Kirim PIN ke guru</button></div>` : ""}
        </div>
        <div class="uj3-stat" id="uj3-stat">${["📚 Bank soal", "🟢 Sesi dibuka", "⏳ Sedang mengerjakan", "✅ Selesai"].map((x) => `<div class="uj3-stat-ubin"><b>–</b><span>${x}</span></div>`).join("")}</div>
      </div>
    </section>
    <section class="uj3-cepat">
      <button class="uj3-ubin" style="--u:5,150,105" onclick="ujEditorBuka()"><span>✨</span><b>Buat soal baru</b><small>PG, isian, jodohkan, urutkan, uraian</small></button>
      <button class="uj3-ubin" style="--u:124,58,237" onclick="ujEditorBuka().then(()=>UJE.m&&ujeTempelBuka())"><span>📄</span><b>Dari Word / PDF / foto</b><small>soal dibaca otomatis</small></button>
      <button class="uj3-ubin" style="--u:37,99,235" onclick="ujSalinTautan()"><span>🔗</span><b>Tautan santri</b><small>salin & kirim ke grup</small></button>
      <label class="uj3-ubin" style="--u:100,116,139" title="Untuk file .json (mis. dari cadangan)"><span>⬆️</span><b>Impor cadangan</b><small>berkas .json</small><input type="file" accept=".json,application/json" style="display:none" onchange="ujImporBank(event)"></label>
    </section>
    <div class="card uj3-panel">
      <div class="uj-judul-bagian"><span>🟢 Sesi latihan & ujian</span><button class="btn btn-ghost btn-sm" onclick="ujMuat()" title="Muat ulang">↻</button></div>
      <div id="uj-sesi">${loadingHTML("Memuat sesi…")}</div>
    </div>
    <div class="card uj3-panel">
      <div class="uj-judul-bagian"><span>📚 Bank soal per bab</span></div>
      <div id="uj-bank">${loadingHTML("Memuat bank soal…")}</div>
    </div></div>`;
  _ujPasangMiring(root);
  await ujMuat();
}
// Efek kartu 3D: kartu sedikit miring mengikuti kursor (hanya perangkat dengan mouse)
function _ujPasangMiring(root) {
  if (!window.matchMedia || !matchMedia("(hover:hover) and (pointer:fine)").matches || root._miring) return;
  root._miring = true;
  root.addEventListener("pointermove", (e) => {
    const k = e.target.closest && e.target.closest(".uj3-ubin,.uj3-stat-ubin"); if (!k) return;
    const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    k.style.transform = `perspective(700px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-3px)`;
  });
  root.addEventListener("pointerout", (e) => { const k = e.target.closest && e.target.closest(".uj3-ubin,.uj3-stat-ubin"); if (k && !k.contains(e.relatedTarget)) k.style.transform = ""; });
}
// Angka di kepala halaman + status santri per sesi yang sedang dibuka (berapa yang mengerjakan / selesai)
async function _ujStatistikHero() {
  const buka = UJ.sesi.filter((s) => s.dibuka).slice(0, 10);
  UJ.statusSesi = UJ.statusSesi || {};
  await Promise.all(buka.map((s) => supa.rpc("ujian_status_kelas", { p_sesi: s.id }).then(({ data }) => { UJ.statusSesi[s.id] = data || {}; }).catch(() => {})));
  let kerja = 0, selesai = 0;
  buka.forEach((s) => Object.values(UJ.statusSesi[s.id] || {}).forEach((v) => (v === "mengerjakan" ? kerja++ : selesai++)));
  const el = qs("uj3-stat");
  if (el) {
    const milik = isAdmin() ? UJ.bank.length : UJ.bank.filter((b) => b.dibuat_oleh === STATE.guruId).length;
    el.innerHTML = [[milik, isAdmin() ? "📚 Bank soal" : "📚 Bank soal saya"], [buka.length, "🟢 Sesi dibuka"], [kerja, "⏳ Sedang mengerjakan"], [selesai, "✅ Sudah kirim"]]
      .map(([n, l], i) => `<div class="uj3-stat-ubin" style="animation-delay:${i * 70}ms"><b>${n}</b><span>${l}</span></div>`).join("");
  }
  _ujGambarSesi();
}
function ujSalinTautan() {
  const url = _ujTautanSantri();
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("Tautan Ruang Santri disalin", "ok"), () => promptTema("Salin tautan ini:", url, { judul: "Tautan Ruang Santri", ikon: "🔗" }));
}
async function ujMuat() {
  try {
    [UJ.jenisNilai, UJ.gaya] = await Promise.all([_kvAmbil("ujian:jenis", {}).catch(() => ({})), _kvAmbil("ujian:tampilan", {}).catch(() => ({}))]);
    if (STATE.guruId && !isAdmin() && !UJ.ajarSaya) UJ.ajarSaya = await supa.from("jadwal_pelajaran").select("mapel_id,kelas_id").eq("guru_id", STATE.guruId).eq("aktif", true).then(unwrap).catch(() => []);
    const [bank, sesi] = await Promise.all([
      supa.from("ujian_bank").select("id,kode,mapel_id,tingkat,bab,judul,soal,skor_maksimal,updated_at,dibuat_oleh").order("tingkat").order("bab"),
      supa.from("ujian_sesi").select("*").order("created_at", { ascending: false }).limit(600),
    ]);
    if (bank.error) throw bank.error;
    if (sesi.error) throw sesi.error;
    UJ.bankSemua = bank.data || [];
    UJ.bank = UJ.bankSemua.filter(_ujLihatBank);
    UJ.sesi = (sesi.data || []).filter(_ujLihatSesi);
    ujMuatUbah();
  } catch (e) {
    const m = `<div style="padding:14px;color:var(--danger,#c0392b);font-size:13px">⚠️ ${escapeHtml(_ujPesan(e))}</div>`;
    if (qs("uj-sesi")) qs("uj-sesi").innerHTML = m;
    if (qs("uj-bank")) qs("uj-bank").innerHTML = "";
    return;
  }
  _ujGambarSesi(); _ujGambarBank();
  _ujVersi().catch(() => {});
  _ujStatistikHero().catch(() => {});
}
// Nama tampilan bank: mapel gabungan (mis. "Geografi/Sosiologi/Ek") dipecah memakai judul bank → "Ekonomi"
function _ujNamaMapelTampil(b) {
  const nama = _ujNamaMapel(b.mapel_id);
  const subs = typeof _maSubMapel === "function" ? _maSubMapel(nama) : null;
  const sub = subs && typeof _maSubDariJudul === "function" ? _maSubDariJudul(b.judul, subs) : null;
  return sub || nama;
}
const _ujKelasAngka = (t) => parseInt(String(t || "").replace(/\D/g, ""), 10) || 99;
function _ujGambarBank() {
  const el = qs("uj-bank"); if (!el) return;
  if (!UJ.bank.length) { el.innerHTML = `<div class="uj-kosong">Belum ada bank soal. Tekan <b>✨ Buat soal baru</b> atau <b>📋 Tempel dari Word</b>.</div>`; return; }
  // penyaring kelas & mapel (diingat di perangkat)
  const pilihan = UJ.saring || (UJ.saring = (() => { try { return JSON.parse(localStorage.getItem("ujSaring") || "{}"); } catch (e) { return {}; } })());
  const kelasAda = [...new Set(UJ.bank.flatMap((b) => (_ujTingkatBank(b).length ? _ujTingkatBank(b) : [String(b.tingkat || "-")])))].sort((a, b) => _ujKelasAngka(a) - _ujKelasAngka(b));
  const mapelAda = [...new Set(UJ.bank.map(_ujNamaMapelTampil))].sort((a, b) => a.localeCompare(b, "id"));
  const daftar = UJ.bank.filter((b) => (!pilihan.kelas || String(b.tingkat || "-") === pilihan.kelas || _ujTingkatBank(b).includes(pilihan.kelas)) && (!pilihan.mapel || _ujNamaMapelTampil(b) === pilihan.mapel));
  const grup = new Map();
  daftar.slice().sort((a, b) => _ujKelasAngka(a.tingkat) - _ujKelasAngka(b.tingkat) || _ujNamaMapelTampil(a).localeCompare(_ujNamaMapelTampil(b), "id") || (a.bab || 0) - (b.bab || 0))
    .forEach((b) => { const k = `Kelas ${_ujLabelKelasBank(b)} · ${_ujNamaMapelTampil(b)}`; if (!grup.has(k)) grup.set(k, []); grup.get(k).push(b); });
  const saringHtml = UJ.bank.length > 1 ? `<div class="uj-saring">
      <select onchange="UJ.saring.kelas=this.value;_ujSimpanSaring()"><option value="">🏫 Semua kelas</option>${kelasAda.map((k) => `<option value="${escapeHtml(k)}" ${pilihan.kelas === k ? "selected" : ""}>Kelas ${escapeHtml(k)}</option>`).join("")}</select>
      <select onchange="UJ.saring.mapel=this.value;_ujSimpanSaring()"><option value="">📘 Semua mapel</option>${mapelAda.map((m) => `<option ${pilihan.mapel === m ? "selected" : ""}>${escapeHtml(m)}</option>`).join("")}</select>
      <span class="uj-sub">${daftar.length} dari ${UJ.bank.length} bank soal</span></div>` : "";
  el.innerHTML = saringHtml + ([...grup.entries()].map(([judulGrup, isi]) => `<div class="uj-grup-judul">${escapeHtml(judulGrup)} <span>${isi.length}</span></div><div class="uj-daftar">${isi.map((b) => {
    const pembuat = (LOOKUP.guruAll || []).find((g) => g.id === b.dibuat_oleh);
    const adaGambar = JSON.stringify(b.soal || []).includes('"g":"http');
    return `
    <div class="uj-item">
      <div class="uj-ikon">📘</div>
      <div style="flex:1;min-width:0"><b>${escapeHtml(b.judul)}</b>
        <div class="uj-sub">${escapeHtml(_ujNamaMapelTampil(b))} · Kelas ${escapeHtml(_ujLabelKelasBank(b))} · Bab ${b.bab} · ${_ujJumlahSoal(b.soal)} soal${adaGambar ? " · 🖼️ bergambar" : ""} · → ${escapeHtml(_ujLabelJenis(b))}${pembuat ? ` · <span class="uj-oleh">✍️ Dibuat oleh <b>${escapeHtml(_ujSebutGuru(pembuat.id))}</b></span>` : ""}</div></div>
      <div class="uj-aksi">
        <button class="btn btn-accent btn-sm" onclick="ujBukaSesiModal('${b.id}')">▶ Buka sesi</button>
        ${_ujBolehKelola(b) ? `<button class="btn btn-sm uj-b-ungu" onclick="ujEditorBuka('${b.id}')" title="Ubah soal, kunci, gambar">✏️ Ubah</button>
        <button class="btn btn-sm uj-b-emas" onclick="ujLihatKunci('${b.id}')" title="Lihat kunci jawaban">🔑</button>
        <button class="btn btn-sm uj-b-hijau" onclick="ujUjiCoba('${b.id}')" title="Kerjakan soal seperti santri untuk mengecek soal, kunci & tingkat kesulitan — nilainya tidak disimpan ke mana pun">🧪 Uji coba</button>` : `<span class="uj-kunci-lain" title="Milik guru lain — hanya pembuat, pengampu mapelnya, atau admin yang bisa mengubah">🔒 milik guru lain</span>`}
        <button class="btn btn-sm uj-b-abu" onclick="ujCetakSoal('${b.id}')" title="Cetak / simpan PDF naskah soal untuk arsip">🖨️</button>
        ${_ujBolehKelola(b) ? `<button class="btn btn-sm uj-b-merah" onclick="ujHapusBank('${b.id}')" title="Hapus bank soal">🗑️</button>` : ""}
      </div>
    </div>`; }).join("")}</div>`).join("") || `<div class="uj-kosong">Tidak ada bank soal untuk saringan ini.</div>`);
}
function _ujSimpanSaring() { try { localStorage.setItem("ujSaring", JSON.stringify(UJ.saring || {})); } catch (e) {} _ujGambarBank(); }
function _ujGambarSesi() {
  const el = qs("uj-sesi"); if (!el) return;
  if (!UJ.sesi.length) { el.innerHTML = `<div class="uj-kosong">Belum ada sesi. Pilih bank soal di bawah lalu tekan <b>▶ Buka sesi</b>.</div>`; return; }
  el.innerHTML = `<div class="uj-daftar">${UJ.sesi.map((s) => {
    const b = (UJ.bankSemua || UJ.bank).find((x) => x.id === s.bank_id) || {};
    const st = s.dibuka && UJ.statusSesi && UJ.statusSesi[s.id];
    const nKerja = st ? Object.values(st).filter((v) => v === "mengerjakan").length : 0, nKirim = st ? Object.values(st).length - nKerja : 0;
    return `<div class="uj-item ${s.dibuka ? "uj-hidup" : "uj-tutup"}">
      <div class="uj-ikon">${s.mode === "ujian" ? "📝" : "🎯"}${s.dibuka ? `<i class="uj-denyut"></i>` : ""}</div>
      <div style="flex:1;min-width:0"><b>${escapeHtml(b.judul || "Bank soal terhapus")}</b>
        <div class="uj-sub">${escapeHtml(_ujNamaKelas(s.kelas_id))} · <span class="uj-lencana ${s.mode}">${s.mode === "ujian" ? "UJIAN" : "LATIHAN"}</span>${(() => { const g = UJ.gaya && UJ.gaya[s.id]; if (!g) return ""; const ut = typeof g === "object" ? g.gaya : g, n = typeof g === "object" && g.per ? Object.keys(g.per).length : 0; return (ut && UJ_GAYA[ut] ? ` · ${UJ_GAYA[ut][0]} ${UJ_GAYA[ut][1]}` : "") + (n ? ` · 🎮 ${n} game` : ""); })()}${s.durasi_menit ? ` · ${s.durasi_menit} mnt` : ""}${s.token ? ` · token <b>${escapeHtml(s.token)}</b>` : ""} · ${s.dibuka ? "<b style='color:var(--success,#1F8A5F)'>dibuka</b>" : "ditutup"}${s.dikirim_rapor_at ? " · ✅ sudah ke rapor" : ""}${s.guru_id && _ujSebutGuru(s.guru_id) ? ` · <span class="uj-oleh">👤 Dibuka oleh <b>${escapeHtml(_ujSebutGuru(s.guru_id))}</b></span>` : ""}
        · ${new Date(s.created_at).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}</div>
        ${st ? `<div class="uj-langsung"><span class="kerja">⏳ ${nKerja} mengerjakan</span><span class="kirim">✅ ${nKirim} sudah kirim</span></div>` : ""}</div>
      <div class="uj-aksi">
        ${(UJ.ubah && UJ.ubah[s.id] || []).length ? `<button class="btn btn-sm uj-b-hijau" onclick="ujLihatUbah('${s.id}')" title="Santri meminta izin memperbaiki jawaban yang sudah dikirim">✏️ ${UJ.ubah[s.id].length} Minta Ubah Jawaban</button>` : ""}
        ${(() => { const g = UJ.gaya && UJ.gaya[s.id]; const k = g && typeof g === "object" ? g.kelas : null; return k ? `<button class="btn btn-sm uj-b-papan" onclick="window.open('santri.html?papan=${s.id}','_blank')" title="Buka papan permainan untuk proyektor/TV kelas">📺 Layar ${k === "menara" ? "Perang Menara" : k === "arena" ? "Arena Juara" : "Balap Pelangi"}</button>${(() => { const sem = typeof g.sembunyiHasil === "boolean" ? g.sembunyiHasil : s.mode === "ujian"; return `<button class="btn btn-sm ${sem ? "uj-b-hijau" : "btn-ghost"}" onclick="ujSaklarSembunyi('${s.id}', ${sem})" title="Disembunyikan: santri hanya melihat 'Jawaban tersimpan' dan masih boleh mengganti jawaban sampai dikirim. Langsung Tampil: benar/salah muncul begitu dikunci (cocok untuk latihan).">${sem ? "🙈 Benar/Salah: Disembunyikan" : "👁️ Benar/Salah: Langsung Tampil"}</button>`; })()}<button class="btn btn-sm ${g.bolehUbah ? "uj-b-hijau" : "btn-ghost"}" onclick="ujSaklarUbah('${s.id}')" title="Izinkan santri memperbaiki jawaban yang sudah dikunci (mis. salah pencet)">✏️ Ubah Jawaban: ${g.bolehUbah ? "Boleh" : "Terkunci"}</button><button class="btn btn-sm ${g.layarHp ? "uj-b-hijau" : "btn-ghost"}" onclick="ujSaklarLayarHp('${s.id}')" title="Santri bisa menonton papan kelas langsung dari HP masing-masing">📱 Papan di HP: ${g.layarHp ? "Aktif" : "Mati"}</button>` : ""; })()}
        <button class="btn btn-accent btn-sm" onclick="ujBukaRekap('${s.id}')">📊 Rekap</button>
        <button class="btn btn-ghost btn-sm" onclick="ujToggleSesi('${s.id}')">${s.dibuka ? "⏹ Tutup" : "▶ Buka lagi"}</button>
        ${_ujBolehSesi(s) ? `<button class="btn btn-sm uj-b-merah" onclick="ujHapusSesi('${s.id}')" title="Hapus sesi beserta semua jawaban & nilainya (perlu PIN)">🗑️</button>` : ""}
      </div>
    </div>`; }).join("")}</div>`;
}
// ── Pengajuan Ubah Jawaban dari santri (sesudah dikirim) — perlu SQL_UJIAN_SANTRI_7_UBAH_JAWABAN.sql ──
async function ujMuatUbah() {
  const ids = (UJ.sesi || []).filter((x) => x.mode === "ujian").map((x) => x.id); if (!ids.length) return;
  try {
    const { data, error } = await supa.rpc("ujian_daftar_ubah", { p_sesi: ids }); if (error) return;
    UJ.ubah = {}; (data || []).forEach((r) => (UJ.ubah[r.sesi_id] = UJ.ubah[r.sesi_id] || []).push(r));
    _ujGambarSesi();
  } catch (e) {}
}
function ujLihatUbah(id) {
  const d = (UJ.ubah && UJ.ubah[id]) || [];
  qs("modal-panel").innerHTML = `<button id="modal-close-btn" aria-label="Tutup" title="Tutup" onclick="closeModal()">✕</button>
    <h3>✏️ Pengajuan Ubah Jawaban</h3><p style="font-size:12.5px;color:var(--text-secondary)">Bila disetujui, santri masuk lagi dengan <b>token sesi</b>, jawaban lamanya tetap ada, waktu 15 menit. Nilai lama tersimpan di riwayat.</p>
    ${d.map((r) => `<div style="display:flex;gap:8px;align-items:center;padding:10px 0;border-top:1px solid var(--border,#e5e7eb)"><div style="flex:1"><b>${escapeHtml(r.nama)}</b><div style="font-size:12px;color:var(--text-secondary)">${escapeHtml(r.alasan || "-")}</div></div>
      <button class="btn btn-sm btn-outline" onclick="ujPutusUbah('${id}','${r.siswa_id}',false)">Tolak</button><button class="btn btn-sm btn-accent" onclick="ujPutusUbah('${id}','${r.siswa_id}',true)">Setujui</button></div>`).join("") || "<p>Tidak ada pengajuan.</p>"}`;
  qs("modal-overlay").classList.add("open");
}
async function ujPutusUbah(id, siswa, setuju) {
  const pin = await _ujPin("Setujui ubah jawaban"); if (!pin) return;
  try {
    const { error } = await supa.rpc("ujian_putus_ubah", { p_pin: pin, p_sesi: id, p_siswa: siswa, p_setuju: setuju, p_oleh: (typeof STATE !== "undefined" && (STATE.guruNama || STATE.namaGuru)) || "" });
    if (error) throw error;
    UJ.ubah[id] = (UJ.ubah[id] || []).filter((r) => r.siswa_id !== siswa);
    toast(setuju ? "✅ Disetujui. Berikan token sesi kepada santri." : "Pengajuan ditolak", "ok");
    _ujGambarSesi(); if (UJ.ubah[id].length) ujLihatUbah(id); else closeModal();
  } catch (e) { toast(_ujPesan(e), "err"); }
}
// Saklar guru/admin: sembunyikan benar/salah saat santri mengunci jawaban (bawaan UJIAN = disembunyikan)
async function ujSaklarSembunyi(id, kini) {
  const g = (UJ.gaya || {})[id]; if (!g || typeof g !== "object") return;
  try { UJ.gaya = await _kvGabung("ujian:tampilan", { [id]: { ...g, sembunyiHasil: !kini } }); toast(!kini ? "🙈 Benar/salah disembunyikan — santri boleh mengganti jawaban sampai dikirim" : "👁️ Benar/salah langsung tampil saat santri mengunci jawaban", "ok"); _ujGambarSesi(); }
  catch (e) { toast(_ujPesan(e), "err"); }
}
// Saklar guru/admin: izinkan santri mengganti jawaban yang sudah dikunci (game kelas)
async function ujSaklarUbah(id) {
  const g = (UJ.gaya || {})[id]; if (!g || typeof g !== "object") return;
  try { UJ.gaya = await _kvGabung("ujian:tampilan", { [id]: { ...g, bolehUbah: !g.bolehUbah } }); toast(!g.bolehUbah ? "✏️ Santri sekarang boleh memperbaiki jawaban (terbaca di HP ±12 detik)" : "Jawaban dikunci lagi", "ok"); _ujGambarSesi(); }
  catch (e) { toast(_ujPesan(e), "err"); }
}
// Saklar guru: tampilkan papan game kelas di HP santri (dibaca santri tiap ±12 detik)
async function ujSaklarLayarHp(id) {
  const g = (UJ.gaya || {})[id]; if (!g || typeof g !== "object") return;
  try { UJ.gaya = await _kvGabung("ujian:tampilan", { [id]: { ...g, layarHp: !g.layarHp } }); toast(!g.layarHp ? "📱 Papan kelas sekarang bisa ditonton dari HP santri" : "Papan di HP santri dimatikan", "ok"); _ujGambarSesi(); }
  catch (e) { toast(_ujPesan(e), "err"); }
}
const _ujBolehSesi = (s) => isAdmin() || !s.guru_id || s.guru_id === STATE.guruId;
// Hapus sesi: semua jawaban & nilai santri di sesi itu ikut terhapus permanen (PIN wajib)
async function ujHapusSesi(id) {
  const s = UJ.sesi.find((x) => x.id === id); if (!s) return;
  if (!_ujBolehSesi(s)) { toast("Hanya guru yang membuka sesi ini atau admin yang bisa menghapusnya", "err"); return; }
  const b = (UJ.bankSemua || UJ.bank).find((x) => x.id === s.bank_id) || {};
  let n = null;
  try { const { data } = await supa.rpc("ujian_status_kelas", { p_sesi: id }); n = Object.keys(data || {}).length; } catch (e) {}
  const ok = await konfirmasiTema(`Hapus sesi ${s.mode === "ujian" ? "UJIAN" : "LATIHAN"} "${escapeHtml(b.judul || "-")}" · ${escapeHtml(_ujNamaKelas(s.kelas_id))}?\n\n${n ? `🗑️ <b>${n} jawaban & nilai santri</b> ikut terhapus permanen dan tidak bisa dikembalikan.` : "Belum ada santri yang mengerjakan."}${s.dikirim_rapor_at ? "\n\n⚠️ Nilai sesi ini <b>sudah dikirim ke rapor</b>. Nilai di rapor tidak ikut terhapus — ubah di menu Input Nilai bila perlu." : ""}\n\nBank soalnya tetap ada dan bisa dibuka lagi kapan saja.`, { judul: "Hapus sesi", ikon: "🗑️", teksYa: "Hapus permanen" });
  if (!ok) return;
  const pin = await _ujPin("PIN untuk menghapus sesi"); if (!pin) return;
  try {
    const r = await supa.rpc("ujian_sesi_hapus", { p_pin: pin, p_sesi: id });
    if (r.error) {
      if (!/ujian_sesi_hapus|schema cache|Could not find/i.test(r.error.message || "")) throw new Error(_ujPesan(r.error));
      // database belum pembaruan 4: hapus langsung (jawaban ikut terhapus otomatis karena terikat ke sesi)
      const { error } = await supa.from("ujian_sesi").delete().eq("id", id);
      if (error) throw new Error(_ujPesan(error));
    }
    const sisa = await supa.from("ujian_sesi").select("id").eq("id", id);
    if ((sisa.data || []).length) throw new Error("Sesi belum terhapus di server. Coba lagi.");
    if (UJ.gaya && UJ.gaya[id]) _ujSimpanGaya(id, "biasa");
    toast(`🗑️ Sesi terhapus${n ? ` beserta ${n} jawaban & nilainya` : ""}`, "ok");
    ujMuat();
  } catch (e) { toast(e.message || String(e), "err"); }
}

// ── Impor bank soal JSON ──
function _ujPisahKunci(j) {
  const bagian = j.bagian || [];
  const publik = bagian.map((b) => ({ ...b, soal: (b.soal || []).map(({ k, kunci, poin_kunci, cek, catatan, penjelasan, ...r }) => r) }));
  const kunci = { skor_maksimal: j.skor_maksimal || 100, bagian: bagian.map((b) => ({ jenis: b.jenis, poin: b.poin, soal: (b.soal || []).map((s) => ({ no: s.no, k: s.k, poin: s.poin, kunci: s.kunci, poin_kunci: s.poin_kunci, cek: s.cek, catatan: s.catatan, penjelasan: s.penjelasan })) })) };
  return { publik, kunci };
}
function _ujValidasiBank(j) {
  const err = [];
  if (!j || !Array.isArray(j.bagian) || !j.bagian.length) err.push("Tidak ada 'bagian' soal.");
  (j.bagian || []).forEach((b) => {
    if (!UJ_LABEL[b.jenis]) err.push(`Jenis bagian tidak dikenal: ${b.jenis}`);
    (b.soal || []).forEach((s) => {
      const id = `${b.jenis} no ${s.no}`;
      if (s.no === undefined) err.push(`Soal tanpa nomor di ${b.jenis}`);
      if (b.jenis === "pg" && (s.k === undefined || !(s.o || []).length)) err.push(`${id}: opsi/kunci kosong`);
      if (b.jenis === "pg" && [].concat(s.k).some((k) => k < 0 || k >= (s.o || []).length)) err.push(`${id}: kunci di luar opsi`);
      if (b.jenis === "pgk" && (!Array.isArray(s.k) || !s.k.length)) err.push(`${id}: kunci harus berupa daftar`);
    });
  });
  return err;
}
async function ujImporBank(ev) {
  const f = ev.target.files && ev.target.files[0]; ev.target.value = "";
  if (!f) return;
  let j;
  try { j = JSON.parse(await f.text()); } catch (e) { toast("File bukan JSON yang valid", "err"); return; }
  const err = _ujValidasiBank(j);
  if (err.length) { openModal(`<h3>⚠️ Bank soal belum valid</h3><ul style="font-size:12.5px;line-height:1.7">${err.slice(0, 15).map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`); return; }
  const mapelCocok = LOOKUP.mapel.find((m) => m.id === j.mapel_id) || LOOKUP.mapel.find((m) => m.nama_mapel.toLowerCase().trim() === String(j.mapel || "").toLowerCase().trim());
  const subPilihan = (id) => (id && typeof subMapel === "function" ? subMapel(id) : []);
  const pilihSub = (id) => { const s = subPilihan(id); return s.length ? `<option value="">— pilih —</option>${s.map((x) => `<option ${String(x).toLowerCase() === String(j.sub || "").toLowerCase() ? "selected" : ""}>${escapeHtml(x)}</option>`).join("")}` : ""; };
  const jenisAwal = UJ_JENIS_NILAI[j.jenis_nilai] ? j.jenis_nilai : "uh";
  const cek = (j.bagian || []).flatMap((b) => (b.soal || []).filter((s) => s.cek).map((s) => `${UJ_LABEL[b.jenis]} no ${s.no}`));
  openModal(`<h3>⬆️ Impor bank soal</h3>
    <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px"><b>${escapeHtml(j.judul || f.name)}</b><br>${(j.bagian || []).map((b) => `${UJ_LABEL[b.jenis]}: ${(b.soal || []).length} soal × ${b.poin} poin`).join(" · ")}</div>
    <div class="field"><label class="form-label">Kode unik</label><input id="uj-i-kode" class="input" value="${escapeHtml(j.id || f.name.replace(/\.json$/i, ""))}"></div>
    <div class="field"><label class="form-label">Judul</label><input id="uj-i-judul" class="input" value="${escapeHtml(j.judul || "")}"></div>
    <div class="field"><label class="form-label">Mapel</label><select id="uj-i-mapel" class="input">${LOOKUP.mapel.map((m) => `<option value="${m.id}" ${mapelCocok && mapelCocok.id === m.id ? "selected" : ""}>${escapeHtml(m.nama_mapel)}</option>`).join("")}</select></div>
    <div class="field" id="uj-i-sub-w" style="${subPilihan(mapelCocok && mapelCocok.id).length ? "" : "display:none"}"><label class="form-label">🔀 Untuk Mapel</label><select id="uj-i-sub" class="input">${pilihSub(mapelCocok && mapelCocok.id)}</select></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <div class="field" style="flex:1;min-width:110px"><label class="form-label">Kelas (Tingkat)</label><input id="uj-i-tingkat" class="input" value="${escapeHtml(j.kelas || "")}"></div>
      <div class="field" style="flex:1;min-width:110px"><label class="form-label">Jenis Nilai</label><select id="uj-i-jenis" class="input">${Object.entries(UJ_JENIS_NILAI).map(([k, v]) => `<option value="${k}" ${k === jenisAwal ? "selected" : ""}>${escapeHtml(v)}</option>`).join("")}</select></div>
      <div class="field" style="flex:1;min-width:80px"><label class="form-label">Ke-</label><input id="uj-i-bab" type="number" min="1" class="input" value="${Number(j.bab) || 1}"></div>
    </div>
    ${cek.length ? `<div class="uj-peringatan">🔎 ${cek.length} kunci ditandai perlu dicek guru: ${escapeHtml(cek.join(", "))}. Periksa lewat tombol 🔑 setelah impor.</div>` : ""}
    <button class="btn btn-accent" style="width:100%;margin-top:8px" id="uj-i-ok">Simpan bank soal</button>`);
  qs("uj-i-mapel").onchange = (e) => { const h = pilihSub(e.target.value); qs("uj-i-sub").innerHTML = h; qs("uj-i-sub-w").style.display = h ? "" : "none"; };
  qs("uj-i-ok").onclick = async () => {
    const isian = { kode: qs("uj-i-kode").value.trim(), judul: qs("uj-i-judul").value.trim(), mapel: qs("uj-i-mapel").value, tingkat: qs("uj-i-tingkat").value.trim(), bab: Number(qs("uj-i-bab").value) || 1, jenis: qs("uj-i-jenis").value, sub: qs("uj-i-sub").value };
    if (!isian.kode || !isian.judul) { toast("Kode & judul wajib diisi", "err"); return; }
    if (subPilihan(isian.mapel).length && !isian.sub) { toast("Pilih dulu “Untuk Mapel” (mis. Geografi / Ekonomi)", "err"); return; }
    try {
      const pin = await _ujPin("PIN untuk menyimpan kunci"); if (!pin) return;
      const { publik, kunci } = _ujPisahKunci(j);
      const bankId = await _ujRpc("ujian_bank_simpan", { p_pin: pin, p_kode: isian.kode, p_mapel_id: isian.mapel, p_tingkat: isian.tingkat, p_bab: isian.bab, p_judul: isian.judul, p_soal: publik, p_kunci: kunci, p_skor_maksimal: j.skor_maksimal || 100, p_guru: STATE.guruId || null });
      if (bankId && typeof _ujSimpanJenis === "function") await _ujSimpanJenis(bankId, isian.jenis, isian.bab, { mapel_id: isian.mapel, tingkat: isian.tingkat, guru_id: STATE.guruId || null, ...(isian.sub ? { sub: isian.sub } : {}) });
      toast(isian.jenis === "uas" ? "Bank soal tersimpan sebagai UAS — otomatis tercatat di Pengumpulan Soal" : "Bank soal tersimpan", "ok"); closeModal(); ujMuat();
    } catch (e) { toast(_ujPesan(e), "err"); }
  };
}
async function ujHapusBank(id) {
  const b = UJ.bank.find((x) => x.id === id); if (!b) return;
  if (!_ujBolehKelola(b)) { _ujTolakBukanMilik(b); return; }
  if (!(await konfirmasiTema(`Hapus bank soal "${escapeHtml(b.judul)}"?\nSemua sesi & jawaban santri untuk bank ini ikut terhapus. Nilai yang sudah dikirim ke rapor tetap ada.`, { judul: "Hapus bank soal", ikon: "🗑️", teksYa: "Hapus" }))) return;
  try { const pin = await _ujPin(); if (!pin) return; await _ujRpc("ujian_bank_hapus", { p_pin: pin, p_bank: id }); toast("Bank soal dihapus", "ok"); ujMuat(); }
  catch (e) { toast(_ujPesan(e), "err"); }
}
// ── Uji coba soal oleh guru/admin: kerjakan seperti santri, nilai & kunci langsung keluar, TIDAK disimpan ke mana pun ──
// Data (soal + kunci) dititipkan ke penyimpanan HP/laptop guru sendiri, lalu dibuka di halaman santri dengan ?coba=…
function _ujBukaUjiCoba(data, jendela) {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("ujiCoba:")).forEach((k) => {
      try { if (Date.now() - (JSON.parse(localStorage.getItem(k)) || {}).t > 12 * 3600e3) localStorage.removeItem(k); } catch (e) { localStorage.removeItem(k); }
    });
    const id = Date.now().toString(36);
    localStorage.setItem("ujiCoba:" + id, JSON.stringify({ ...data, t: Date.now(), guru: (STATE.guru && STATE.guru.nama) || "" }));
    const url = "santri.html?coba=" + id;
    if (jendela && !jendela.closed) jendela.location.href = url; else if (!window.open(url, "_blank")) location.href = url;
  } catch (e) { if (jendela) jendela.close(); toast("Uji coba gagal dibuka: " + e.message, "err"); }
}
async function ujUjiCoba(id) {
  const b = UJ.bank.find((x) => x.id === id); if (!b) return;
  const pin = await _ujPin("PIN untuk uji coba soal (melihat kunci)"); if (!pin) return;
  const w = window.open("about:blank", "_blank"); // dibuka langsung supaya tidak diblokir peramban
  try {
    if (w) w.document.write("<p style='font-family:sans-serif;text-align:center;margin-top:40vh'>🧪 Menyiapkan uji coba…</p>");
    const kunci = await _ujRpc("ujian_kunci_ambil", { p_pin: pin, p_bank: id });
    _ujBukaUjiCoba({ judul: b.judul, mapel: _ujNamaMapel(b.mapel_id), tingkat: b.tingkat, soal: b.soal || [], kunci }, w);
  } catch (e) { if (w) w.close(); toast(_ujPesan(e), "err"); }
}
async function ujLihatKunci(id) {
  const b = UJ.bank.find((x) => x.id === id); if (!b) return;
  try {
    const pin = await _ujPin(); if (!pin) return;
    const k = await _ujRpc("ujian_kunci_ambil", { p_pin: pin, p_bank: id });
    const H = "ABCDEFGHIJ";
    const isi = (b.soal || []).map((bg) => {
      const kb = ((k && k.bagian) || []).find((x) => x.jenis === bg.jenis) || { soal: [] };
      return `<div class="uj-judul-bagian" style="margin-top:12px"><span>${UJ_LABEL[bg.jenis]} · ${bg.poin} poin/soal</span></div>` + (bg.soal || []).map((s) => {
        const ks = kb.soal.find((x) => x.no === s.no) || {};
        const jaw = bg.jenis === "uraian" ? `<div class="uj-kunci-uraian">${escapeHtml(ks.kunci || "-")}${(ks.poin_kunci || []).length ? `<div class="uj-sub">Poin penilaian: ${ks.poin_kunci.map(escapeHtml).join(" · ")}</div>` : ""}${s.rek ? `<div class="uj-sub">🎤 dijawab dengan rekaman suara</div>` : ""}</div>`
          : bg.jenis === "isian" ? `<b>${(ks.k || []).map((a, x) => ((ks.k || []).length > 1 ? `(${x + 1}) ` : "") + [].concat(a).map(escapeHtml).join(" / ")).join(" · ") || "-"}</b>`
          : bg.jenis === "jodoh" ? (s.o || []).map((o, x) => `<div style="font-size:12.5px">${escapeHtml(o)} ↔ <b>${escapeHtml((s.p || [])[(ks.k || [])[x]] ?? "?")}</b></div>`).join("")
          : bg.jenis === "urut" ? `<b>${(ks.k || []).map((x) => escapeHtml((s.o || [])[x] ?? "?")).join(" → ")}</b>`
          : s.bs ? (s.o || []).map((o, i) => `<div style="font-size:12.5px">${ks.k && ks.k[i] ? "✅ " + escapeHtml(s.bs[0]) : "❌ " + escapeHtml(s.bs[1])} — ${escapeHtml(o)}</div>`).join("")
          : `<b>${[].concat(ks.k).map((i) => H[i] + ". " + escapeHtml((s.o || [])[i] || "")).join(" / ")}</b>`;
        return `<div class="uj-kunci-baris ${ks.cek ? "uj-cek" : ""}"><div class="uj-no">${s.no}</div><div style="flex:1"><div style="font-size:12.5px;margin-bottom:3px">${escapeHtml(String(s.t || "").replace(/\*\*/g, ""))}</div>${jaw}${ks.penjelasan ? `<div class="uj-penjelasan">💡 ${escapeHtml(ks.penjelasan).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</div>` : ""}${ks.catatan ? `<div class="uj-sub">📝 ${escapeHtml(ks.catatan)}</div>` : ""}${ks.cek ? `<div class="uj-sub" style="color:#a66a00">🔎 Mohon dicek guru</div>` : ""}</div></div>`;
      }).join("");
    }).join("");
    openModal(`<h3>🔑 Kunci · ${escapeHtml(b.judul)}</h3><div class="uj-sub" style="margin-bottom:6px">Hanya untuk guru. Untuk mengubah soal atau kunci, tekan <b>✏️ Ubah</b> pada bank soal ini.</div>${isi}`, { lebar: true });
  } catch (e) { toast(_ujPesan(e), "err"); }
}

// ── Buka sesi ──
function ujBukaSesiModal(bankId) {
  const b = UJ.bank.find((x) => x.id === bankId); if (!b) return;
  // kelas yang memakai bank soal ini ditaruh paling atas (bisa lebih dari satu kelas)
  const tk = _ujTingkatBank(b), angkaK = (k) => String(k.nama_kelas || "").replace(/\D/g, "");
  const cocok = LOOKUP.kelas.find((k) => tk.includes(angkaK(k)));
  const urutKelas = [...LOOKUP.kelas.filter((k) => tk.includes(angkaK(k))), ...LOOKUP.kelas.filter((k) => !tk.includes(angkaK(k)))];
  const { ta, semester } = _ujSemesterSekarang();
  openModal(`<h3>▶ Buka sesi · ${escapeHtml(b.judul)}</h3>
    <div class="field"><label class="form-label">Kelas${tk.length > 1 ? ` <small style="font-weight:500">(soal ini dipakai Kelas ${escapeHtml(tk.join(" & "))} — buka sesi untuk tiap kelas)</small>` : ""}</label><select id="uj-s-kelas" class="input">${urutKelas.map((k) => `<option value="${k.id}" ${cocok && cocok.id === k.id ? "selected" : ""}>${escapeHtml(k.nama_kelas)}</option>`).join("")}</select></div>
    <div class="field"><label class="form-label">Jenis</label>
      <div class="uj-mode">
        <label><input type="radio" name="uj-s-mode" value="latihan" checked onchange="_ujModeBerubah()"> 🎯 <b>Latihan</b><span>Boleh diulang, nilai langsung keluar (PG saja). Tidak masuk rapor. Santri langsung melihat soal mana yang benar/belum tepat — jadi <b>jangan pakai bank soal yang sama untuk ujian</b>.</span></label>
        <label><input type="radio" name="uj-s-mode" value="ujian" onchange="_ujModeBerubah()"> 📝 <b>Ujian</b><span>Sekali kirim, uraian dinilai guru, bisa dikirim ke rapor sebagai <b>${escapeHtml(_ujLabelJenis(b))}</b>.</span></label>
      </div></div>
    <div style="display:flex;gap:10px">
      <div class="field" style="flex:1"><label class="form-label">Durasi (menit, kosong = bebas)</label><input id="uj-s-durasi" type="number" min="5" class="input" placeholder="mis. 60"></div>
      <div class="field" style="flex:1"><label class="form-label">Token masuk (opsional)</label><input id="uj-s-token" class="input" maxlength="8" placeholder="kosong = tanpa token" style="text-transform:uppercase"></div>
    </div>
    <div class="field"><label class="form-label">🎮 Tampilan untuk santri</label>
      <div class="uj-gaya">${Object.entries(UJ_GAYA).map(([k, v], i) => `<label><input type="radio" name="uj-s-gaya" value="${k}" ${i === 0 ? "checked" : ""}><span class="uj-gaya-ikon">${v[0]}</span><b>${v[1]}</b><small>${v[2]}</small></label>`).join("")}</div>
      <div class="uj-sub" style="margin-top:4px">Soal tetap dari bank soal ini. Mode di atas berlaku untuk PG, PG Kompleks & Benar/Salah. Kunci jawaban tetap aman.</div></div>
    ${(() => {
      const ada = new Set((b.soal || []).filter((x) => (x.soal || []).length).map((x) => x.jenis));
      const pilihan = { pg: [["labirin", "🏃 Labirin Kejar (dikejar hewan)"], ["jalur", "🛤️ Lari Jalur (lari & lompat ke gerbang jawaban, bersambung sampai kampus impian)"], ["kolam", "🐟 Kolam Ikan (tangkap satu ikan jawaban)"]], pgk: [["kolam", "🐟 Kolam Ikan"], ["jalur", "🛤️ Lari Jalur (zig-zag melewati beberapa gerbang)"]], isian: [["balok", "🔤 Balok Huruf"]], jodoh: [["kartu", "🃏 Kartu Pasangan"], ["garis", "🔗 Tarik Garis"]], urut: [["kereta", "🚂 Gerbong Kereta"]], uraian: [["peti", "🗺️ Berburu Peti (peta, cari peti soal, ada jebakan)"], ["pohon", "🌳 Pohon Ilmu"], ["perkamen", "📜 Surat Perkamen"]] };
      const nama = { pg: "Pilihan Ganda", pgk: "PG Kompleks", isian: "Isian Singkat", jodoh: "Menjodohkan", urut: "Mengurutkan", uraian: "Uraian" };
      const baris = Object.keys(pilihan).filter((j) => ada.has(j));
      const kelasGame = `<div class="field uj-game-kelas"><label class="form-label">🏆 Game Bersama Satu Kelas <small style="font-weight:500">(tampil di proyektor, semua jenis soal)</small></label>
        <div class="uj-gk-pilih">${[["", "🚫", "Tidak", "Santri mengerjakan sendiri-sendiri"], ["menara", "🏰", "Perang Menara Tim", "Kelas dibagi Tim Biru & Merah. Tiap jawaban benar menembakkan meriam ke menara lawan"], ["arena", "⚔️", "Arena Juara", "Perorangan: saling serang & rebut podium 1-2-3, ada upacara juara"], ["pelangi", "🌈", "Balap Pelangi", "Tiap santri punya karakter; maju di jalur pelangi sesuai jawaban benar — tanpa dadu"]].map(([k, i, n, d], x) => `<label><input type="radio" name="uj-s-gk" value="${k}" ${x === 0 ? "checked" : ""}><span class="ik">${i}</span><b>${n}</b><small>${d}</small></label>`).join("")}</div>
        <div class="uj-sub">Santri menekan <b>🔒 Kunci Jawaban</b> tiap soal → langsung tahu benar/belum (kunci tidak diperlihatkan) dan jawaban tidak bisa diganti lagi. Buka papannya lewat tombol <b>📺 Layar</b> di kartu sesi. Perlu <b>SQL_UJIAN_SANTRI_6_GAME_KELAS.sql</b>.</div></div>`;
      if (!baris.length) return kelasGame;
      return kelasGame + `<div class="field uj-game-per"><label class="form-label">🎮 Game Tiap Jenis Soal <small style="font-weight:500">(boleh dipilih sebagian)</small></label>
        ${baris.map((j) => `<label class="uj-game-baris"><span>${nama[j]}</span><select class="input" data-gj="${j}"><option value="">📄 Biasa</option>${pilihan[j].map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>`).join("")}
        <div class="uj-sub">Kalau "Tampilan untuk santri" di atas memakai Roket/Balon/Menara, PG & PG Kompleks mengikuti pilihan itu. Coba dulu lewat 🧪 Uji coba.</div></div>`;
    })()}
    <label style="display:flex;gap:8px;align-items:center;font-size:12.5px;margin:4px 0 10px"><input type="checkbox" id="uj-s-acak"> Acak urutan soal PG untuk tiap santri</label>
    <div class="uj-sub" style="margin-bottom:10px">Nilai dicatat untuk semester <b>${semester} ${ta}</b>.</div>
    <button class="btn btn-accent" style="width:100%" onclick="ujSimpanSesi('${b.id}')">Buka sekarang</button>`);
}
function _ujModeBerubah() {
  const ujian = document.querySelector('input[name="uj-s-mode"]:checked')?.value === "ujian";
  const tok = qs("uj-s-token"), dur = qs("uj-s-durasi");
  if (ujian && tok && !tok.value) tok.value = Array.from({ length: 4 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");
  if (ujian && dur && !dur.value) dur.value = 60;
  if (ujian && qs("uj-s-acak")) qs("uj-s-acak").checked = true;
}
async function ujSimpanSesi(bankId) {
  const mode = document.querySelector('input[name="uj-s-mode"]:checked')?.value || "latihan";
  const { ta, semester } = _ujSemesterSekarang();
  const row = {
    bank_id: bankId, kelas_id: qs("uj-s-kelas").value, guru_id: STATE.guruId || null, mode,
    durasi_menit: Number(qs("uj-s-durasi").value) || null, token: qs("uj-s-token").value.trim().toUpperCase() || null,
    acak: qs("uj-s-acak").checked, dibuka: true, semester, tahun_ajaran: ta,
  };
  try {
    const { data: baru, error } = await supa.from("ujian_sesi").insert(row).select("id").single();
    if (error) throw error;
    const gaya = document.querySelector('input[name="uj-s-gaya"]:checked')?.value || "biasa";
    // game per jenis soal (Labirin, Kolam Ikan, Balok Huruf, Kartu/Garis, Kereta) → { gaya, per }
    const per = {}; document.querySelectorAll(".uj-game-per select[data-gj]").forEach((el) => { if (el.value) per[el.dataset.gj] = el.value; });
    const kelasGame = document.querySelector('input[name="uj-s-gk"]:checked')?.value || "";
    const nilaiGaya = Object.keys(per).length || kelasGame ? { gaya: gaya !== "biasa" ? gaya : null, per, ...(kelasGame ? { kelas: kelasGame } : {}) } : gaya;
    if (nilaiGaya !== "biasa" && baru?.id) await _ujSimpanGaya(baru.id, nilaiGaya);
    closeModal(); toast(`Sesi dibuka untuk ${_ujNamaKelas(row.kelas_id)}${row.token ? " · token " + row.token : ""}`, "ok"); ujMuat();
  } catch (e) { toast(_ujPesan(e), "err"); }
}
async function ujToggleSesi(id) {
  const s = UJ.sesi.find((x) => x.id === id); if (!s) return;
  if (s.dibuka && !(await konfirmasiTema("Tutup sesi ini? Santri yang sedang mengerjakan masih bisa mengirim jawabannya, tetapi santri baru tidak bisa mulai.", { judul: "Tutup sesi", ikon: "⏹", teksYa: "Tutup" }))) return;
  const { error } = await supa.from("ujian_sesi").update({ dibuka: !s.dibuka, ditutup_at: s.dibuka ? new Date().toISOString() : null }).eq("id", id);
  if (error) { toast(_ujPesan(error), "err"); return; }
  ujMuat();
}

// ── Rekap & penilaian ──
// Setelah soal/kunci di bank soal diperbaiki → nilai dihitung ulang dari jawaban yang sudah ada (perlu SQL_UJIAN_SANTRI_9)
async function ujHitungUlang() {
  const r = UJ.rekap; if (!r) return;
  if (!(await konfirmasiTema("Nilai semua santri di sesi ini dihitung ulang memakai soal & kunci jawaban TERBARU di bank soal.\n\nJawaban santri tidak berubah, nilai uraian dari guru tetap dipakai, riwayat remedial ikut dihitung ulang.\n\nBila nilai sudah dikirim ke rapor, tekan Kirim ke Rapor lagi sesudahnya.", { ikon: "🔁", judul: "Hitung Ulang Nilai", teksYa: "Hitung Ulang" }))) return;
  try {
    setGlobalLoading(true, "Menghitung ulang nilai…");
    const { data, error } = await supa.rpc("ujian_hitung_ulang", { p_pin: r.pin, p_sesi: r.s.id });
    if (error) throw error;
    toast(`✓ Nilai ${data} santri dihitung ulang dengan kunci terbaru`, "ok");
    await _ujMuatRekap(r.pin);
  } catch (e) { toast(/ujian_hitung_ulang|schema cache|does not exist/i.test(e.message || "") ? "Jalankan dulu SQL_UJIAN_SANTRI_9_HITUNG_ULANG.sql di Supabase" : _ujPesan(e), "err"); }
  finally { setGlobalLoading(false); }
}
async function ujBukaRekap(sesiId) {
  const pin = await _ujPin("PIN untuk melihat rekap"); if (!pin) return;
  UJ.rekapSesi = sesiId;
  openModal(`<div id="uj-rekap">${loadingHTML("Memuat rekap…")}</div>`, { lebar: true });
  await _ujMuatRekap(pin);
  clearInterval(UJ.rekapTimer);
  UJ.rekapTimer = setInterval(() => {
    const s = UJ.sesi.find((x) => x.id === UJ.rekapSesi);
    if (!qs("uj-rekap")) { clearInterval(UJ.rekapTimer); return; }
    if (s && (s.dibuka || s.remedial) && !document.hidden) _ujMuatRekap(pin, true);
  }, 30000);
}
async function _ujMuatRekap(pin, diam) {
  const s = UJ.sesi.find((x) => x.id === UJ.rekapSesi); if (!s) return;
  const b = (UJ.bankSemua || UJ.bank).find((x) => x.id === s.bank_id) || { soal: [] };
  try {
    const [siswa, rows, kunci] = await Promise.all([
      apiGetSiswaByKelas(s.kelas_id),
      _ujRpc("ujian_rekap", { p_pin: pin, p_sesi: s.id }),
      UJ.kunciCache && UJ.kunciCache.bank === b.id ? UJ.kunciCache.data : _ujRpc("ujian_kunci_ambil", { p_pin: pin, p_bank: b.id }),
    ]);
    UJ.kunciCache = { bank: b.id, data: kunci };
    UJ.rekap = { s, b, siswa, rows: rows || [], kunci, pin };
  } catch (e) { if (!diam && qs("uj-rekap")) qs("uj-rekap").innerHTML = `<div style="padding:14px">⚠️ ${escapeHtml(_ujPesan(e))}</div>`; return; }
  _ujGambarRekap();
}
// Nilai yang dipakai: nilai terbaik (remedial / latihan diulang), kalau belum ada pakai nilai akhir
function _ujNilaiResmi(r) {
  if (!r) return null;
  const a = r.nilai_akhir != null ? Number(r.nilai_akhir) : null, t = r.nilai_terbaik != null ? Number(r.nilai_terbaik) : null;
  return a == null ? t : t == null ? a : Math.max(a, t);
}
// Rincian remedial di rekap: nilai awal, tiap remedial/perbaikan, dan nilai yang DIPAKAI (nilai terbaik)
function _ujRekapRemedial(riw, r, nr) {
  // ringkas satu baris: "48 → 52" — angka yang DIPAKAI (nilai terbaik) ditebalkan & bergaris bawah; rincian di tooltip
  const daftar = riw.map((x, i) => ({ label: i === 0 ? "Awal" : x.ubah_oleh != null ? "Diperbaiki" : "Remedial " + i, n: Math.round(x.nilai) }));
  daftar.push({ label: "Terakhir", n: r.nilai_akhir != null ? Math.round(r.nilai_akhir) : null });
  const pakai = nr != null ? Math.round(nr) : null; let sudah = false;
  const isi = daftar.map((x) => { const p = !sudah && x.n != null && x.n === pakai; if (p) sudah = true; return x.n == null ? "…" : p ? `<b style="color:#166534;text-decoration:underline">${x.n}</b>` : x.n; }).join(" → ");
  const judul = daftar.map((x) => x.label + ": " + (x.n ?? "sedang dikerjakan")).join(" · ") + (pakai != null ? " · Dipakai: " + pakai + " (nilai terbaik)" : "");
  return `<div class="uj-sub" style="white-space:nowrap" title="${judul}">${isi}</div>`;
}
function _ujMaks(kunci) {
  let obj = 0, ur = 0;
  ((kunci && kunci.bagian) || []).forEach((bg) => (bg.soal || []).forEach((s) => { const p = Number(s.poin || bg.poin || 1); bg.jenis === "uraian" ? (ur += p) : (obj += p); }));
  return { obj, ur };
}
function _ujGambarRekap() {
  const el = qs("uj-rekap"); if (!el || !UJ.rekap) return;
  const { s, b, siswa, rows, kunci } = UJ.rekap;
  const maks = _ujMaks(kunci);
  const byId = Object.fromEntries(rows.map((r) => [r.siswa_id, r]));
  const st = { mengerjakan: "⏳ mengerjakan", dikirim: "📨 tunggu nilai uraian", dinilai: "✅ selesai" };
  const stRem = { mengerjakan: "🔁 sedang remedial", dikirim: "📨 remedial · tunggu uraian", dinilai: "✅ selesai remedial" };
  const selesai = rows.filter((r) => _ujNilaiResmi(r) != null).map((r) => ({ ...r, nilai_akhir: _ujNilaiResmi(r) }));
  const rata = selesai.length ? Math.round(selesai.reduce((a, r) => a + Number(r.nilai_akhir), 0) / selesai.length) : null;
  const remidi = rows.filter((r) => (r.percobaan || 1) > 1).length;
  const kkm = typeof kkmMapel === "function" ? kkmMapel(b.mapel_id, s.kelas_id) : ((LOOKUP.mapel.find((m) => m.id === b.mapel_id) || {}).kkm || 75);
  const ujian = s.mode === "ujian";
  // analisis butir: % santri yang mendapat poin penuh per soal objektif
  const kirim = rows.filter((r) => r.rincian);
  const butir = [];
  ((kunci && kunci.bagian) || []).filter((bg) => bg.jenis !== "uraian").forEach((bg) => (bg.soal || []).forEach((so) => {
    const p = Number(so.poin || bg.poin || 1), key = `${bg.jenis}-${so.no}`;
    const penuh = kirim.filter((r) => Number(r.rincian[key]) >= p).length;
    butir.push({ label: `${UJ_SINGKAT[bg.jenis] ?? ""}${so.no}`, persen: kirim.length ? Math.round((penuh * 100) / kirim.length) : null });
  }));
  el.innerHTML = `
    <h3 style="margin-bottom:2px">📊 ${escapeHtml(b.judul || "")}</h3>
    <div class="uj-sub" style="margin-bottom:10px">${escapeHtml(_ujNamaKelas(s.kelas_id))} · ${ujian ? "UJIAN" : "LATIHAN"} · ${escapeHtml(s.semester || "")} ${escapeHtml(s.tahun_ajaran || "")}${s.token ? ` · token <b style="font-size:15px;letter-spacing:2px">${escapeHtml(s.token)}</b>` : ""} · ${s.dibuka ? "dibuka (rekap diperbarui tiap 30 detik)" : "ditutup"}</div>
    <div class="uj-statistik">
      <div><b>${rows.length}/${siswa.length}</b><span>mulai</span></div>
      <div><b>${rows.filter((r) => r.status !== "mengerjakan").length}</b><span>terkirim</span></div>
      <div><b>${rows.filter((r) => r.status === "dikirim").length}</b><span>uraian belum dinilai</span></div>
      <div><b>${rata ?? "–"}</b><span>rata-rata</span></div>
      <div><b>${selesai.filter((r) => Number(r.nilai_akhir) >= kkm).length}</b><span>tuntas (≥${kkm})</span></div>
      ${ujian && (s.remedial || remidi) ? `<div><b>${remidi}</b><span>sudah remedial</span></div>` : ""}
    </div>
    ${ujian && s.remedial ? `<div class="uj-rem-pita"><button class="btn btn-sm btn-wa" style="float:right;margin-left:8px" onclick="ujKabariRemedial()">💬 Kabari Santri</button>🔁 <b>Remedial dibuka</b> · ${s.remedial_batas != null ? `untuk santri dengan nilai di bawah <b>${Math.round(s.remedial_batas)}</b>` : "untuk semua santri"} · boleh mengulang <b>${s.remedial_kali || 1}×</b> · nilai terbaik yang dipakai. Kunci jawaban disembunyikan dari santri selama remedial dibuka.</div>` : ""}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
      <button class="btn btn-outline btn-sm" onclick="_ujMuatRekap(UJ.rekap.pin)">↻ Muat ulang</button>
      <button class="btn btn-outline btn-sm" onclick="ujHitungUlang()" title="Setelah soal/kunci di bank diperbaiki: nilai semua santri dihitung ulang dengan kunci terbaru, tanpa mengulang ujian">🔁 Hitung Ulang Nilai</button>
      <button class="btn btn-accent btn-sm" onclick="ujPilihKirimRapor()" title="${ujian ? "" : "Sesi ini dibuka sebagai LATIHAN, tetapi nilainya tetap bisa dikirim ke rapor"}">📤 Kirim ke rapor (UH / UTS / UAS)</button>
      ${ujian ? "" : `<button class="btn btn-outline btn-sm" onclick="ujUbahJadiUjian()" title="Ubah sesi Latihan ini menjadi Ujian, lalu kirim nilainya ke Input Nilai Rapor">🔁 Ubah Jadi Ujian</button>`}
      ${ujian ? `<button class="btn btn-sm ${s.remedial ? "uj-b-oranye" : "uj-b-abu"}" onclick="ujAturRemedial()" title="Santri boleh mengerjakan ulang; nilai terbaik yang dipakai">🔁 ${s.remedial ? "Remedial dibuka" : "Remedial"}</button>` : ""}
      ${ujian ? `<button class="btn btn-sm ${s.tampil_hasil ? "uj-b-hijau" : "uj-b-ungu"}" onclick="ujTampilHasil(${!s.tampil_hasil})" title="Santri bisa melihat nilai per bagian, soal yang benar/belum tepat beserta KUNCI JAWABAN & pembahasan, dan grafik kelas">${s.tampil_hasil ? "📢 Hasil terlihat santri · sembunyikan" : "📢 Tampilkan hasil ke santri"}</button>` : ""}
      <button class="btn btn-ghost btn-sm" onclick="ujUnduhRekap()">⬇️ Excel</button>
    </div>
    <div style="overflow:auto"><table class="simple-table uj-tabel"><thead><tr><th>No</th><th>Nama</th><th>Status</th><th title="PG, PG kompleks, isian, menjodohkan, mengurutkan">Otomatis<br><small>/${maks.obj}</small></th>${ujian && maks.ur ? `<th>Uraian<br><small>/${maks.ur}</small></th>` : ""}<th>Nilai</th>${ujian ? "<th title='Berapa kali santri keluar dari halaman ujian (membuka aplikasi lain, tab lain, atau mematikan layar) selama mengerjakan'>Pindah<br>layar ⓘ</th>" : "<th>Coba</th>"}<th></th></tr></thead><tbody>
      ${siswa.map((sw, i) => { const r = byId[sw.id]; const ur = r && r.skor_uraian ? Object.values(r.skor_uraian).reduce((a, v) => a + Number(v || 0), 0) : null;
        return `<tr><td>${i + 1}</td><td>${escapeHtml(sw.nama)}</td><td style="white-space:nowrap">${r ? (ujian && (r.percobaan || 1) > 1 ? stRem : st)[r.status] : "<span style='color:var(--text-secondary)'>belum</span>"}</td>
        <td>${r && r.skor_otomatis != null ? Number(r.skor_otomatis) : "–"}</td>
        ${ujian && maks.ur ? `<td>${r && r.status !== "mengerjakan" ? `<button class="btn btn-${r.status === "dikirim" ? "accent" : "ghost"} btn-sm" onclick="ujNilaiUraian('${r.id}')">${ur != null ? ur : "Nilai"}</button>` : "–"}</td>` : ""}
        ${ujian ? (() => { const nr = _ujNilaiResmi(r); const riw = ((r && r.riwayat) || []).filter((x) => x && x.nilai != null); return `<td><b class="${nr != null ? (nr >= kkm ? "uj-tuntas" : "uj-belum") : ""}">${nr != null ? Math.round(nr) : "–"}</b>${riw.length ? _ujRekapRemedial(riw, r, nr) : ""}</td>`; })()
          : `<td><b class="${r && r.nilai_akhir != null ? (Number(r.nilai_akhir) >= kkm ? "uj-tuntas" : "uj-belum") : ""}">${r && r.nilai_akhir != null ? Math.round(r.nilai_akhir) : "–"}</b>${r && r.nilai_terbaik != null ? `<div class="uj-sub">terbaik ${Math.round(r.nilai_terbaik)}</div>` : ""}</td>`}
        <td>${r ? (ujian ? (r.pindah_tab ? `<span style="color:#c0392b;font-weight:700">${r.pindah_tab}×</span>` : "0") : r.percobaan) : ""}</td>
        <td>${r ? `<button class="btn btn-ghost btn-sm" title="Hapus jawaban supaya santri bisa mengulang" onclick="ujResetJawaban('${r.id}','${escapeHtml(sw.nama).replace(/'/g, "")}')">↺</button>`
          : ujian ? `<button class="btn btn-sm ${(s.susulan || []).includes(sw.id) ? "uj-b-ungu" : "uj-b-abu"}" title="Izinkan ujian susulan (santri izin/sakit) walaupun sesi sudah ditutup" onclick="ujSusulan('${sw.id}')">🩺 ${(s.susulan || []).includes(sw.id) ? "Susulan ✓" : "Susulan"}</button>` : ""}</td></tr>`; }).join("")}
    </tbody></table></div>
    ${ujian ? `<div class="uj-sub" style="margin-top:6px">ⓘ <b>Pindah layar</b> = berapa kali santri keluar dari halaman ujian (membuka WhatsApp/aplikasi lain, pindah tab, atau mematikan layar). Angka besar patut ditanyakan; 1× bisa karena layar mati sebentar. 🩺 <b>Susulan</b> = izinkan santri yang izin/sakit mengerjakan walaupun sesi sudah ditutup.</div>` : ""}
    ${selesai.length ? _ujGrafikSebaran(selesai, kkm) : ""}
    ${butir.length && kirim.length ? `<div class="uj-judul-bagian" style="margin-top:14px"><span>🔬 Analisis soal (persen santri yang menjawab benar)</span></div>
      <div class="uj-butir">${butir.map((x) => `<div class="${x.persen < 40 ? "sulit" : x.persen < 70 ? "sedang" : "mudah"}"><b>${x.label}</b><span>${x.persen}%</span></div>`).join("")}</div>
      <div class="uj-sub">Merah = kurang dari 40% benar (materi perlu diulang, atau kuncinya perlu dicek). K = PG kompleks · I = isian · J = menjodohkan · U = mengurutkan.</div>` : ""}`;
}
// Grafik sebaran nilai (batang SVG ringan, tanpa pustaka tambahan)
function _ujGrafikSebaran(rows, kkm) {
  const ember = [["< 60", 0, 60, "#d64545"], ["60–69", 60, 70, "#ea7a1a"], ["70–79", 70, 80, "#d4a72c"], ["80–89", 80, 90, "#1f9c7c"], ["90+", 90, 101, "#13715b"]];
  const n = ember.map(([, a, b]) => rows.filter((r) => Number(r.nilai_akhir) >= a && Number(r.nilai_akhir) < b).length);
  const maks = Math.max(1, ...n), W = 360, H = 150, lebar = W / ember.length;
  const batang = ember.map(([lab, , , w], i) => {
    const h = (n[i] / maks) * (H - 40), x = i * lebar + 10, y = H - 22 - h;
    return `<rect x="${x}" y="${y}" width="${lebar - 20}" height="${Math.max(h, 2)}" rx="6" fill="${w}"/><text x="${x + (lebar - 20) / 2}" y="${y - 5}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${n[i]}</text><text x="${x + (lebar - 20) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">${lab}</text>`;
  }).join("");
  const nilai = rows.map((r) => Number(r.nilai_akhir));
  return `<div class="uj-judul-bagian" style="margin-top:14px"><span>📈 Sebaran nilai</span><span class="uj-sub">tertinggi ${Math.max(...nilai)} · terendah ${Math.min(...nilai)} · KKM ${kkm}</span></div>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:520px;color:var(--text-primary)">${batang}</svg>`;
}
async function ujTampilHasil(nilai) {
  const s = UJ.rekap.s;
  const { error } = await supa.from("ujian_sesi").update({ tampil_hasil: nilai }).eq("id", s.id);
  if (error) { toast(_ujPesan(error), "err"); return; }
  s.tampil_hasil = nilai; const x = UJ.sesi.find((y) => y.id === s.id); if (x) x.tampil_hasil = nilai;
  toast(nilai ? "Santri sekarang bisa melihat rincian hasil + kunci jawaban & pembahasan" : "Rincian hasil disembunyikan dari santri", "ok");
  _ujGambarRekap();
}
// Sesi terlanjur dibuka sebagai LATIHAN → bisa diubah jadi UJIAN (jawaban & nilai santri tetap), lalu langsung pilih UH/UTS/UAS
async function ujUbahJadiUjian() {
  const s = UJ.rekap && UJ.rekap.s; if (!s) return;
  if (!(await konfirmasiTema("Ubah sesi ini dari Latihan menjadi Ujian? Jawaban dan nilai santri tetap tersimpan. Setelah itu pilih UH / UTS / UAS untuk dikirim ke Input Nilai Rapor.", { ikon: "🔁" }))) return;
  const { error } = await supa.from("ujian_sesi").update({ mode: "ujian" }).eq("id", s.id);
  if (error) { toast(_ujPesan(error), "err"); return; }
  s.mode = "ujian"; const x = UJ.sesi.find((y) => y.id === s.id); if (x) x.mode = "ujian";
  toast("Sesi sekarang berstatus Ujian", "ok");
  _ujGambarRekap(); ujPilihKirimRapor();
}
// ── Remedial: santri boleh mengerjakan ulang; nilai terbaik yang dipakai ──
function ujAturRemedial() {
  const { s, b } = UJ.rekap;
  const kkm = typeof kkmMapel === "function" ? kkmMapel(b.mapel_id, s.kelas_id) : 75;
  const batas = s.remedial_batas == null ? (s.remedial ? "semua" : "kkm") : Number(s.remedial_batas) === Number(kkm) ? "kkm" : "lain";
  openModal(`<h3>🔁 Remedial</h3>
    <div class="uj-sub" style="margin:-4px 0 12px">Santri mengerjakan ulang soal yang sama. Jawaban lama tetap tersimpan, dan <b>nilai terbaik</b> yang dipakai (termasuk saat dikirim ke rapor).</div>
    <label class="uj-rem-saklar"><input type="checkbox" id="rem-aktif" ${s.remedial ? "checked" : ""}> <span><b>Buka remedial</b><small>Sesi yang sudah ditutup tetap bisa dikerjakan santri yang berhak remedial</small></span></label>
    <div class="form-label" style="margin-top:12px">Siapa yang boleh remedial?</div>
    <div class="rc-pilih" style="grid-template-columns:repeat(3,1fr)">
      <label><input type="radio" name="rem-batas" value="kkm" ${batas === "kkm" ? "checked" : ""}> 🎯 <b>Di bawah KKM</b><span>nilai &lt; ${kkm}</span></label>
      <label><input type="radio" name="rem-batas" value="lain" ${batas === "lain" ? "checked" : ""}> ✏️ <b>Di bawah nilai…</b><span>atur angkanya di bawah</span></label>
      <label><input type="radio" name="rem-batas" value="semua" ${batas === "semua" ? "checked" : ""}> 👥 <b>Semua santri</b><span>perbaikan nilai</span></label>
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px">✏️ Batas nilai (untuk pilihan "Di bawah nilai…"): <input type="number" id="rem-nilai" class="input" min="1" max="100" value="${batas === "lain" ? Math.round(s.remedial_batas) : kkm}" style="width:80px" oninput="document.querySelector('input[name=rem-batas][value=lain]').checked=true"></div>
    <div class="form-label" style="margin-top:12px">Boleh mengulang berapa kali?</div>
    <select id="rem-kali" class="input" style="max-width:200px">${[1, 2, 3].map((n) => `<option value="${n}" ${Number(s.remedial_kali || 1) === n ? "selected" : ""}>${n} kali</option>`).join("")}</select>
    <div class="uj-sub" style="margin-top:10px">💡 Selama remedial dibuka, kunci jawaban <b>disembunyikan</b> dari semua santri supaya tidak bocor. Tutup remedial bila sudah selesai, lalu tekan <b>Kirim ke rapor</b> lagi agar nilai terbaik masuk rapor.</div>
    <div style="display:flex;gap:10px;margin-top:14px"><button class="btn btn-outline" style="flex:1" onclick="ujBukaRekap(UJ.rekapSesi)">‹ Kembali</button><button class="btn btn-accent" style="flex:2" onclick="ujSimpanRemedial()">Simpan</button></div>`);
}
async function ujSimpanRemedial() {
  const { s, b } = UJ.rekap;
  const kkm = typeof kkmMapel === "function" ? kkmMapel(b.mapel_id, s.kelas_id) : 75;
  const pil = (document.querySelector("input[name=rem-batas]:checked") || {}).value || "kkm";
  const ubah = {
    remedial: qs("rem-aktif").checked,
    remedial_batas: pil === "semua" ? null : pil === "kkm" ? kkm : Math.max(1, Math.min(100, Number(qs("rem-nilai").value) || kkm)),
    remedial_kali: Number(qs("rem-kali").value) || 1,
  };
  const { error } = await supa.from("ujian_sesi").update(ubah).eq("id", s.id);
  if (error) { toast(_ujPesan(error), "err"); return; }
  Object.assign(s, ubah); const x = UJ.sesi.find((y) => y.id === s.id); if (x) Object.assign(x, ubah);
  toast(ubah.remedial ? "🔁 Remedial dibuka — santri yang berhak bisa mengerjakan ulang" : "Remedial ditutup", "ok");
  ujBukaRekap(UJ.rekapSesi);
}
async function ujSusulan(siswaId) {
  const s = UJ.rekap.s, daftar = new Set(s.susulan || []);
  daftar.has(siswaId) ? daftar.delete(siswaId) : daftar.add(siswaId);
  const { error } = await supa.from("ujian_sesi").update({ susulan: [...daftar] }).eq("id", s.id);
  if (error) { toast(_ujPesan(error), "err"); return; }
  s.susulan = [...daftar]; const x = UJ.sesi.find((y) => y.id === s.id); if (x) x.susulan = s.susulan;
  toast(daftar.has(siswaId) ? "Santri boleh ujian susulan (walau sesi ditutup)" : "Izin susulan dibatalkan", "ok");
  _ujGambarRekap();
}
async function ujResetJawaban(id, nama) {
  const pin = UJ.rekap.pin, sesiId = UJ.rekapSesi;
  if (!(await konfirmasiTema(`Hapus jawaban ${nama}?\nSantri bisa mengerjakan ulang dari awal. Nilai lamanya hilang.`, { judul: "Ulang dari awal", ikon: "↺", teksYa: "Hapus jawaban" }))) { ujBukaRekap(sesiId); return; }
  try { await _ujRpc("ujian_reset_jawaban", { p_pin: pin, p_jawaban_id: id }); toast("Jawaban dihapus", "ok"); } catch (e) { toast(_ujPesan(e), "err"); }
  ujBukaRekap(sesiId);
}
// Saran skor uraian: proporsi "poin penilaian" yang kata kuncinya muncul di jawaban santri.
function _ujSaranUraian(jawab, ks, poin, soalTeks) {
  if (typeof NU !== "undefined") { const h = NU.nilai(jawab, ks, poin, soalTeks); return h ? h.skor : null; }
  const t = String(jawab || "").toLowerCase();
  if (!t.trim()) return 0;
  const pk = ks.poin_kunci || [];
  if (!pk.length) return null;
  const kena = pk.filter((p) => String(p).toLowerCase().split(/[^a-z0-9à-ÿ-]+/i).filter((w) => w.length >= 4).some((w) => t.includes(w))).length;
  return Math.round((poin * kena) / pk.length);
}
function ujNilaiUraian(jawabanId) {
  const { rows, kunci, siswa, b } = UJ.rekap;
  const r = rows.find((x) => x.id === jawabanId); if (!r) return;
  const nama = (siswa.find((x) => x.id === r.siswa_id) || {}).nama || "";
  const bgK = ((kunci && kunci.bagian) || []).find((x) => x.jenis === "uraian") || { soal: [], poin: 0 };
  const bgS = (b.soal || []).find((x) => x.jenis === "uraian") || { soal: [] };
  const daftar = bgK.soal.map((ks) => {
    const poin = Number(ks.poin || bgK.poin || 1), so = bgS.soal.find((x) => x.no === ks.no) || {};
    const jaw = ((r.jawaban || {}).uraian || {})[ks.no] || "";
    const lama = r.skor_uraian && r.skor_uraian[ks.no] != null ? r.skor_uraian[ks.no] : "";
    const rek = _ujRekaman(jaw);
    const nu = !rek && typeof NU !== "undefined" ? NU.nilai(jaw, ks, poin, so.t) : null;
    const saran = rek ? null : nu ? nu.skor : _ujSaranUraian(jaw, ks, poin);
    return `<div class="uj-uraian">
      <div style="font-weight:700;font-size:13px">${ks.no}. ${escapeHtml(so.t || "")}${(() => { const d = Number(((r.jawaban || {}).waktu || {})[ks.no]) || 0; return d ? ` <span class="uj-sub" title="Lama santri berada di peti soal ini (game Berburu Peti)">· ⏱️ ${d >= 60 ? Math.floor(d / 60) + " mnt " : ""}${d % 60} dtk</span>` : ""; })()}</div>
      <div class="uj-jawaban">${rek ? `🎤 Rekaman suara santri:<br><audio controls preload="none" src="${escapeHtml(rek)}" style="width:100%;margin-top:4px"></audio>` : jaw ? escapeHtml(jaw) : "<i style='color:var(--text-secondary)'>(tidak dijawab)</i>"}</div>
      <div class="uj-kunci-uraian"><b>Kunci:</b> ${escapeHtml(ks.kunci || "-")}${(ks.poin_kunci || []).length ? `<div class="uj-sub">Poin: ${ks.poin_kunci.map(escapeHtml).join(" · ")}</div>` : ""}</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap">
        <label class="form-label" style="margin:0">Skor (0–${poin})</label>
        <input type="number" class="input uj-skor" data-no="${ks.no}" min="0" max="${poin}" step="0.5" value="${lama !== "" ? lama : (!rek && !String(jaw).trim() ? 0 : "")}" placeholder="?" style="width:90px">
        ${saran != null && String(jaw).trim() ? `<button type="button" class="btn btn-ghost btn-sm uj-saran" data-saran="${saran}" title="Saran mesin — periksa dulu jawabannya" onclick="this.closest('.uj-uraian').querySelector('.uj-skor').value=${saran}">💡 Saran: ${saran}</button>` : ""}
        <span class="uj-cepat">${[0, Math.round(poin / 2), poin].map((v) => `<button type="button" class="btn btn-ghost btn-sm" onclick="this.closest('.uj-uraian').querySelector('.uj-skor').value=${v}">${v}</button>`).join("")}</span>
      </div>${nu && jaw ? NU.html(nu, escapeHtml) : ""}</div>`;
  }).join("");
  openModal(`<h3>✍️ Nilai uraian · ${escapeHtml(nama)}</h3>
    <div class="uj-sub" style="margin-bottom:8px">Soal otomatis: <b>${Number(r.skor_otomatis || 0)}</b> poin. <b>Uraian dinilai Ustadz/Ustadzah</b> — baca jawabannya lalu isi skornya. Tombol 💡 Saran hanya bantuan mesin, bisa keliru.</div>
    <div style="margin-bottom:8px"><button type="button" class="btn btn-ghost btn-sm" onclick="qsa('.uj-saran').forEach((b)=>{const i=b.closest('.uj-uraian').querySelector('.uj-skor');if(i.value==='')i.value=b.dataset.saran;})">💡 Isi Saran ke Kotak yang Masih Kosong</button></div>
    ${daftar}
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="ujBukaRekap(UJ.rekapSesi)">‹ Kembali</button><button class="btn btn-accent" style="flex:1" onclick="ujSimpanUraian('${r.id}')">Simpan nilai</button></div>`, { lebar: true });
}
async function ujSimpanUraian(id) {
  const skor = {};
  let salah = false; const kosong = [];
  qsa(".uj-skor").forEach((i) => {
    if (i.value === "") { kosong.push(i); return; }
    const v = Number(i.value), mx = Number(i.max);
    if (isNaN(v) || v < 0 || v > mx) salah = true;
    skor[i.dataset.no] = v;
  });
  if (salah) { toast("Ada skor di luar rentang", "err"); return; }
  if (kosong.length) { kosong.forEach((i) => { i.style.outline = "2px solid #ef4444"; }); kosong[0].scrollIntoView({ behavior: "smooth", block: "center" }); kosong[0].focus(); toast(`${kosong.length} soal belum diberi skor`, "err"); return; }
  try {
    const n = await _ujRpc("ujian_nilai_uraian", { p_pin: UJ.rekap.pin, p_jawaban_id: id, p_skor: skor });
    toast(`Tersimpan · nilai akhir ${Math.round(n)}`, "ok");
    // langsung ke santri berikutnya yang belum dinilai
    await _ujMuatRekap(UJ.rekap.pin, true);
    const next = UJ.rekap.rows.find((x) => x.status === "dikirim");
    if (next) ujNilaiUraian(next.id); else ujBukaRekap(UJ.rekapSesi);
  } catch (e) { toast(_ujPesan(e), "err"); }
}

// ── Kirim ke rapor: guru memilih masuk sebagai Ulangan Harian ke-N, UTS, atau UAS ──
// (nilai UAS/UTS tetap bisa diisi manual di Input Nilai; kirim dari sini hanya mengisi/mengganti kolomnya)
function ujPilihKirimRapor() {
  const { b } = UJ.rekap, bab = Math.max(1, Number(b.bab) || 1);
  const judul = String(b.judul || "").toLowerCase();
  const jn = _ujJenisNilai(b), tebak = jn.jenis, keAwal = jn.ke || bab;
  openModal(`<h3>📤 Kirim nilai ke rapor</h3>
    <div class="uj-sub" style="margin:-4px 0 10px">${escapeHtml(b.judul || "")} · ${escapeHtml(_ujNamaMapel(b.mapel_id))}. Nilai ini masuk sebagai:</div>
    <div class="rc-pilih" style="grid-template-columns:repeat(2,1fr)">
      <label><input type="radio" name="uj-tujuan" value="uh" ${tebak === "uh" ? "checked" : ""}> 📝 <b>Ulangan Harian</b><span>ke-<select id="uj-uh-ke" class="input" style="display:inline-block;width:auto;padding:2px 6px;font-size:12px" onclick="event.stopPropagation()">${Array.from({ length: Math.max(10, keAwal) }, (_, i) => `<option ${i + 1 === keAwal ? "selected" : ""}>${i + 1}</option>`).join("")}</select></span></label>
      <label><input type="radio" name="uj-tujuan" value="tugas" ${tebak === "tugas" ? "checked" : ""}> ✍️ <b>Tugas</b><span>ke-<select id="uj-tg-ke" class="input" style="display:inline-block;width:auto;padding:2px 6px;font-size:12px" onclick="event.stopPropagation()">${Array.from({ length: Math.max(10, keAwal) }, (_, i) => `<option ${i + 1 === keAwal ? "selected" : ""}>${i + 1}</option>`).join("")}</select></span></label>
      <label><input type="radio" name="uj-tujuan" value="uts" ${tebak === "uts" ? "checked" : ""}> 📘 <b>UTS</b><span>tengah semester</span></label>
      <label><input type="radio" name="uj-tujuan" value="uas" ${tebak === "uas" ? "checked" : ""}> 🎓 <b>UAS</b><span>akhir semester</span></label>
    </div>
    ${(() => { const subs = typeof subMapel === "function" ? subMapel(b.mapel_id) : []; if (!subs.length) return ""; const tebakSub = ((UJ.jenisNilai || {})[b.id] || {}).sub || subs.find((s) => { const n = s.toLowerCase(), kata = [n, ...(/ppkn|pkn|pancasila/.test(n) ? ["pancasila", "ppkn", "pkn"] : []), ...(/seni|sbdp/.test(n) ? ["seni", "sbdp"] : []), ...(/^ek/.test(n) ? ["ekonomi"] : []), ...(/^geo/.test(n) ? ["geografi"] : []), ...(/^sos/.test(n) ? ["sosiologi"] : [])]; return kata.some((w) => judul.includes(w)); }) || ""; return `<div class="form-label" style="margin-top:10px">🔀 Mapel gabungan — nilai ini untuk mapel:</div><select id="uj-sub" class="input">${tebakSub ? "" : '<option value="">— pilih —</option>'}${subs.map((s) => `<option ${s === tebakSub ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}</select>`; })()}
    <div class="uj-sub" style="margin-top:8px">Nilai yang sudah diisi manual di kolom itu akan diganti (Anda diberi tahu sebelum dikirim). Kolom lain tidak berubah.</div>
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="ujBukaRekap(UJ.rekapSesi)">‹ Kembali</button>
      <button class="btn btn-accent" style="flex:2" onclick="(function(j){if(qs('uj-sub')&&!qs('uj-sub').value){toast('Pilih mapelnya dulu (Geografi / Sosiologi / …)','err');return;}ujKirimRapor(j, Number(qs(j==='tugas'?'uj-tg-ke':'uj-uh-ke').value), qs('uj-sub')?qs('uj-sub').value:null)})(document.querySelector('input[name=uj-tujuan]:checked').value)">Lanjut</button></div>`);
}
async function ujKirimRapor(jenis = "uh", ke = null, sub = null) {
  const { s, b, rows, siswa } = UJ.rekap;
  const sesiId = UJ.rekapSesi;
  const kolom = jenis === "uas" ? "uas" : jenis === "uts" ? "uts" : jenis === "tugas" ? "tugas" : "ulangan_harian";
  if (!b.mapel_id) { toast("Bank soal belum punya mapel", "err"); return; }
  const siap = rows.filter((r) => _ujNilaiResmi(r) != null).map((r) => ({ ...r, nilai_akhir: _ujNilaiResmi(r) }));
  const belum = rows.filter((r) => r.status === "dikirim" && _ujNilaiResmi(r) == null).length;
  if (!siap.length) { toast("Belum ada nilai akhir yang siap dikirim", "err"); return; }
  const sem = s.semester ? { semester: s.semester, ta: s.tahun_ajaran } : (() => { const x = _ujSemesterSekarang(s.created_at.slice(0, 10)); return { semester: x.semester, ta: x.ta }; })();
  const idx = kolom === "ulangan_harian" || kolom === "tugas" ? Math.max(0, (Number(ke) || Number(b.bab) || 1) - 1) : 0;
  const label = (kolom === "uas" ? "UAS" : kolom === "uts" ? "UTS" : kolom === "tugas" ? `Tugas ${idx + 1}` : `Ulangan Harian ${idx + 1}`) + (sub ? ` ${sub}` : "");
  const milikSub = (arr) => (arr || []).filter((x) => (sub ? x && x.sub === sub : !(x && x.sub)));
  const namaIsi = (i) => (kolom === "ulangan_harian" ? `Ulangan Harian ${i + 1}` : kolom === "tugas" ? `Tugas ${i + 1}` : kolom === "uas" ? "UAS" : "UTS");
  let data;
  try { data = await apiGetNilaiRaporByKelasMapel(s.kelas_id, b.mapel_id, sem.semester, sem.ta); }
  catch (e) { toast(e.message, "err"); return; }
  const timpa = siap.filter((r) => { const n = (data.find((d) => d.siswa.id === r.siswa_id) || {}).nilai; const lama = n && milikSub(n[kolom])[idx]; return lama && Number(lama.nilai) > 0 && Number(lama.nilai) !== Math.round(r.nilai_akhir); }).length;
  const ok = await konfirmasiTema(`Kirim ${siap.length} nilai ke rapor ${escapeHtml(_ujNamaMapel(b.mapel_id))} sebagai <b>${label}</b> (${sem.semester} ${sem.ta})?${belum ? `\n\n⚠️ ${belum} santri belum dinilai uraiannya — nilainya belum ikut terkirim.` : ""}${timpa ? `\n\n⚠️ ${timpa} santri sudah punya nilai ${label} yang berbeda (mis. diisi manual) — akan diganti.` : ""}${siswa.length > rows.length ? `\n\n${siswa.length - rows.length} santri belum ikut ujian (tidak diubah).` : ""}`, { judul: "Kirim ke rapor", ikon: "📤", teksYa: "Kirim" });
  if (!ok) { ujBukaRekap(sesiId); return; }
  let berhasil = 0;
  try {
    for (const r of siap) {
      const lama = (data.find((d) => d.siswa.id === r.siswa_id) || {}).nilai;
      const isi = lama ? milikSub(lama[kolom]).map((x) => ({ ...x })) : [];
      while (isi.length <= idx) isi.push({ nama: namaIsi(isi.length), nilai: 0, ...(sub ? { sub } : {}) });
      isi[idx] = { nama: isi[idx].nama || namaIsi(idx), nilai: Math.round(Number(r.nilai_akhir)), ...(sub ? { sub } : {}) };
      if (sub && lama) isi.unshift(...(lama[kolom] || []).filter((x) => !(x && x.sub === sub)));
      let row;
      if (lama) { const { id, updated_at, mapel, ...sisa } = lama; row = { ...sisa, [kolom]: isi }; }
      else row = {
        siswa_id: r.siswa_id, mapel_id: b.mapel_id, kelas_id: s.kelas_id, guru_id: STATE.guruId || s.guru_id || null,
        semester: sem.semester, tahun_ajaran: sem.ta, ulangan_harian: [], tugas: [{ nama: "Tugas 1", nilai: 0 }], ada_uts: false, uts: [], uas: [{ nama: "UAS", nilai: 0 }],
        nilai_kehadiran: null, capaian_pembelajaran: "", diisi_oleh: "guru", [kolom]: isi,
      };
      if (kolom === "uts") row.ada_uts = true;
      await apiSimpanNilaiRapor(row);
      berhasil++;
    }
    await supa.from("ujian_sesi").update({ dikirim_rapor_at: new Date().toISOString() }).eq("id", s.id);
    toast(`${berhasil} nilai masuk rapor (${label})`, "ok");
  } catch (e) { toast(`Terkirim ${berhasil}, gagal: ${e.message}`, "err"); }
  await ujMuat();
  ujBukaRekap(sesiId);
}
function ujUnduhRekap() {
  if (!window.XLSX || !UJ.rekap) return;
  const { s, b, siswa, rows } = UJ.rekap;
  const byId = Object.fromEntries(rows.map((r) => [r.siswa_id, r]));
  const data = siswa.map((sw, i) => { const r = byId[sw.id] || {}; return { No: i + 1, Nama: sw.nama, NIS: sw.nis || "", Status: r.status || "belum", "Soal otomatis": r.skor_otomatis ?? "", Uraian: r.skor_uraian ? Object.values(r.skor_uraian).reduce((a, v) => a + Number(v || 0), 0) : "", "Nilai akhir": r.nilai_akhir ?? "", "Nilai dipakai (terbaik)": _ujNilaiResmi(r) ?? "", Percobaan: r.percobaan ?? "", "Pindah layar": r.pindah_tab ?? "" }; });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), "Rekap");
  XLSX.writeFile(wb, `Rekap ${b.judul} - ${_ujNamaKelas(s.kelas_id)}.xlsx`.replace(/[\\/:*?"<>|]/g, "-"));
}

// ── Kartu Dasbor: Ujian Online milik guru (sesi yang sedang dibuka + bank soalnya) ──
// Muncul hanya untuk guru yang sudah memakai Ujian Online (punya bank soal / sesi).
// Kartu hanya tampil selama masa UTS/UAS yang tertulis di Kaldik (semua pengguna); selesai ujian → hilang sendiri
let _ujKaldikCache = null;
async function _ujMasaUjianKaldik() {
  try {
    if (!_ujKaldikCache || Date.now() - _ujKaldikCache.t > 10 * 60e3) _ujKaldikCache = { t: Date.now(), d: await apiGetKaldikSemua() };
    const kini = tanggalISO();
    return (_ujKaldikCache.d || []).some((k) => k.tanggal_mulai && k.tanggal_mulai <= kini && (k.tanggal_selesai || k.tanggal_mulai) >= kini
      && (typeof _pgKategori === "function" ? ["uas", "uts"].includes(_pgKategori(k)) : /\b(uas|uts|pas|pts|pat)\b/i.test(k.judul || "")));
  } catch (e) { return false; }
}
async function _ujSisipkanKartuDasbor() {
  try {
    const page = qs("page-dashboard"); if (!page || !STATE.guruId) return;
    if (!(await _ujMasaUjianKaldik())) { page.querySelectorAll("#uj-dasbor").forEach((x) => x.remove()); return; }
    const admin = isAdmin();
    let qSesi = supa.from("ujian_sesi").select("id,mode,kelas_id,bank_id,token,durasi_menit,created_at,guru_id,bank:ujian_bank(judul,dibuat_oleh)").eq("dibuka", true).order("created_at", { ascending: false }).limit(8);
    if (!admin) qSesi = qSesi.eq("guru_id", STATE.guruId);
    const [sesi, bank] = await Promise.all([
      qSesi.then((r) => r.data || []).catch(() => []),
      supa.from("ujian_bank").select("id", { count: "exact", head: true }).eq("dibuat_oleh", STATE.guruId).then((r) => r.count || 0).catch(() => 0),
    ]);
    page.querySelector("#uj-dasbor")?.remove();
    if (!sesi.length && !bank) return;
    const st = {};
    await Promise.all(sesi.map((s) => supa.rpc("ujian_status_kelas", { p_sesi: s.id }).then(({ data }) => { st[s.id] = data || {}; }).catch(() => {})));
    const div = document.createElement("div");
    div.id = "uj-dasbor"; div.className = "card uj-dasbor";
    div.innerHTML = `<div class="uj-dasbor-h"><span class="uj-dasbor-ikon">💻</span><div><b>Ujian Online ${admin ? "" : "saya"}</b><small>${sesi.length ? `${sesi.length} sesi sedang dibuka` : "Tidak ada sesi yang dibuka"} · ${bank} bank soal ${admin ? "buatan Antum" : ""}</small></div>
        <button class="btn btn-sm uj-b-ungu" onclick="showPage('ujian','page-ujian','menuUjian')">Buka →</button></div>
      ${sesi.map((s) => {
        const v = Object.values(st[s.id] || {}), kerja = v.filter((x) => x === "mengerjakan").length, kirim = v.length - kerja;
        return `<div class="uj-dasbor-baris" onclick="ujBukaDariDasbor('${s.id}')">
          <span class="uj-dasbor-mode ${s.mode}">${s.mode === "ujian" ? "📝" : "🎯"}<i class="uj-denyut"></i></span>
          <div><b>${escapeHtml(s.bank?.judul || "Soal")}</b><small>${escapeHtml(_ujNamaKelas(s.kelas_id))} · ${s.mode === "ujian" ? "UJIAN" : "LATIHAN"}${s.token ? ` · token <b>${escapeHtml(s.token)}</b>` : ""}</small></div>
          <span class="uj-langsung"><span class="kerja">⏳ ${kerja}</span><span class="kirim">✅ ${kirim}</span></span></div>`;
      }).join("") || `<div class="uj-sub" style="padding:4px 2px">Soal sudah siap. Buka sesi di menu Ujian Online saat santri akan mengerjakan.</div>`}`;
    const ju = page.querySelector("#ju-dasbor");
    // selalu DI BAWAH kartu "Selamat datang"
    page.querySelectorAll("#uj-dasbor").forEach((x) => x.remove()); // cegah kartu dobel bila terpanggil dua kali bersamaan
    const sesudah = ju || page.querySelector("#pg-ingat") || page.querySelector(".dash-hero");
    if (sesudah) sesudah.after(div); else page.appendChild(div);
  } catch (e) { console.warn("Kartu Ujian Online gagal:", e); }
}
async function ujBukaDariDasbor(sesiId) {
  showPage("ujian", "page-ujian", "menuUjian");
  for (let i = 0; i < 40 && !(UJ.sesi || []).some((s) => s.id === sesiId); i++) await new Promise((r) => setTimeout(r, 150));
  if ((UJ.sesi || []).some((s) => s.id === sesiId)) ujBukaRekap(sesiId);
}
(function pasangKartuUjianDasbor() {
  const coba = () => {
    if (typeof window.renderDashboard !== "function" || window._ujDasborTerpasang) return;
    const asli = window.renderDashboard;
    window.renderDashboard = async function (...a) { const r = await asli.apply(this, a); setTimeout(_ujSisipkanKartuDasbor, 600); return r; };
    Object.assign(window.renderDashboard, asli); // bawa tanda pemasang lain (mis. kartu mengawas)
    window._ujDasborTerpasang = true;
    if (STATE && STATE.currentPage === "dashboard") setTimeout(_ujSisipkanKartuDasbor, 800);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", coba); else coba();
  setTimeout(coba, 1600);
})();

// ── Kabari santri/wali bahwa remedial dibuka: daftar nama yang berhak + cara membukanya ──
function ujKabariRemedial() {
  if (!UJ.rekap) return;
  const { s, b, siswa, rows } = UJ.rekap;
  const batas = s.remedial_batas != null ? Number(s.remedial_batas) : null, kali = Number(s.remedial_kali || 1);
  const nama = (id) => (siswa.find((x) => x.id === id) || {}).nama || "-";
  const berhak = rows.filter((r) => r.status === "dinilai" && (r.percobaan || 1) <= kali && (batas == null || (_ujNilaiResmi(r) ?? 0) < batas))
    .map((r) => ({ n: nama(r.siswa_id), v: Math.round(_ujNilaiResmi(r) ?? 0) })).sort((a, x) => a.n.localeCompare(x.n, "id"));
  const belum = siswa.filter((x) => !rows.some((r) => r.siswa_id === x.id)).map((x) => x.nama);
  const link = location.origin + location.pathname.replace(/[^/]*$/, "") + "santri.html";
  const teks = `*REMEDIAL DIBUKA* 🔁\n*${b.judul || "Ujian"}* · ${_ujNamaKelas(s.kelas_id)}\n\nAssalamu'alaikum. Remedial dibuka${batas != null ? ` untuk nilai di bawah *${Math.round(batas)}*` : ""}. Nilai terbaik yang dipakai, jadi nilai tidak akan turun.\n\n*Yang remedial (${berhak.length} santri):*\n${berhak.map((x, i) => `${i + 1}. ${x.n} (${x.v})`).join("\n") || "-"}\n\n*Caranya:*\n1. Buka ${link}\n2. Pilih kelas → pilih ujian bertanda *🔁 REMEDIAL DIBUKA*\n3. Ketuk namamu\n4. Tekan tombol *🔁 Mulai Remedial*${s.token ? `\n5. Bila diminta token: *${s.token}*` : ""}${belum.length ? `\n\nBelum ikut ujian (perlu *susulan*, bukan remedial): ${belum.join(", ")}` : ""}\n\nJazakumullahu khairan.`;
  window.open("https://wa.me/?text=" + encodeURIComponent(teks), "_blank", "noopener");
}
