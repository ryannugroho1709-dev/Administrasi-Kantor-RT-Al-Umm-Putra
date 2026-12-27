// ============================================================
//  UJIAN TAHFIZH — jadwal, ujian berwaktu, latihan, dan hasil (ruang Paket A). Gaya: src/ujian-tahfizh.css
//  • Aturan nilai (keputusan 27 Des 2026): tetap salah setelah 3 kesempatan −3; mad, nun sukun, mim sukun −1;
//    bisa membetulkan sebelum 3 kali = tidak dikurangi. Nilai surah = 100 − pengurangan, nilai ujian = rata-rata surah yang diuji.
//  • Yang menguji: penguji di jadwal itu, atau pengelola tahfizh (admin, pendamping, kepala/TU, koordinator tahfizh).
//  • Bila ujian lebih dari sekali, guru memilih nilai yang dipakai.
//  • Catatan ujian disimpan di perangkat tiap 2 detik dan ke server saat berubah (paling sering 15 detik) → bisa dilanjutkan.
//  Data (kuliah_pengaturan, per ruang):
//    "tahfizh:ujian:<TP>:<sem>:<id>" → { siswa, nama, kelas, kelasNm, uji, ujiNm, dari, sampai, tgl, jam, menit, st, jalan, hasil, oleh, t }
//    "tahfizh:pakai:<TP>:<sem>"      → { [siswaId]: id ujian yang nilainya dipakai }
//    "tahfizh:atur"                  → { lulus, besar, kecil, koor:[guruId] }
// ============================================================
const UT = (() => {
  const HAL = "ujian-tahfizh", RUANG = "A";
  const JS = [["Lupa", 3], ["Dibetulkan", 0], ["Mad", 1], ["Nun & Mim", 1]];
  const JL = { lupa: ["Lupa atau salah", 0], sendat: ["Bisa membetulkan", 1], mad: ["Mad", 2], nun: ["Nun sukun", 3], mim: ["Mim sukun", 3] };
  const CEPAT = ["Mad masih sering pendek", "Dengung nun dan mim perlu dilatih", "Hafalan perlu murajaah", "Bacaan sudah lancar"];
  const LT = [["ayat2", "Siswa lupa di ayat 2. Ketuk angka 2."], ["tegur", "Tekan Tegur sekali. Nilai belum berkurang."], ["sendat", "Siswa ingat lagi. Tekan Bisa membetulkan."], ["ayat4", "Sekarang salah di ayat 4. Ketuk angka 4."], ["tegur3", "Tetap salah. Tekan Tegur sampai 3 kali, nilai turun 3."], ["mad", "Mad kurang panjang. Tekan Mad, nilai turun 1."], ["urung", "Salah tekan? Tekan Urungkan, nilainya kembali."], ["lanjut", "Surah ini selesai. Tekan Surah selesai."], ["jam", "Ketuk jam untuk mendengar 10 detik terakhir."], ["bebas", "Sudah paham? Coba bebas, lalu tekan Akhiri."]];
  const D = { th: "", sem: "", ujian: {}, pakai: {}, atur: { lulus: 75, besar: 0, kecil: 2, koor: [] }, siswa: [], kelas: [], guru: [], tab: "jadwal", saya: null, fKelas: "", siap: false, galat: "" };
  let SQ = null, E = null, F = null, sel = null, lay = null, dlg = null, TF = null, urut = 0;
  const e = (s) => escapeHtml(String(s == null ? "" : s)), $ = (i) => document.getElementById(i), salin = (x) => JSON.parse(JSON.stringify(x));
  const f = (n) => (n == null ? "-" : (Math.round(n * 10) / 10).toLocaleString("id-ID")), rt = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const nh = (a) => Math.max(0, 100 - a.reduce((s, x, i) => s + x * JS[i][1], 0));
  const pred = (n) => (n == null ? "-" : n >= 95 ? "Mumtaz" : n >= 85 ? "Jayyid Jiddan" : n >= 75 ? "Jayyid" : n >= 65 ? "Maqbul" : "Perlu Bimbingan");
  const batasMenit = (v) => Math.min(180, Math.max(1, Math.round(+v) || 15));
  const su = (n) => (SQ[n] ? SQ[n][1] : "Surah " + n), ar = (n) => (SQ[n] ? SQ[n][0].normalize("NFC").replace(/[ً-ٰٟۖ-ۭـ]/g, "").replace(/ٱ/g, "ا") : ""), ay = (n) => (SQ[n] ? SQ[n][2] : 1);
  const daftar = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + (b >= a ? i : -i));
  const tingkat = (nm) => +(String(nm || "").match(/\d+/) || [9])[0];
  const kls = (n) => { const s = formatKelasLabel(String(n || "-")); return /^kelas/i.test(s) ? s : "Kelas " + s; };
  const pendek = (n) => String(n || "").split(",")[0];
  const tg = (x, o) => (x ? new Date(x + "T12:00:00").toLocaleDateString("id-ID", o || { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-");

  // ── hak akses ──
  const lihat = () => !!STATE.modeLihat || !STATE.guruId;
  const kepala = () => !lihat() && (isAdmin() || rgPendamping() || isKepsekOrTU());
  // Koordinator = jabatan "Koordinator Tahfizh" di Data Guru (daftar lama di tahfizh:atur.koor tetap dibaca)
  const RJ = /koordinator.*tah?fi|tah?fi.*koordinator/i, NJ = "Koordinator Tahfizh", jabKoor = (id) => _jabatanGuru(id).some((j) => RJ.test(j.nama || ""));
  const daftarKoor = () => [...new Set([...(LOOKUP.guruJabatan || []).filter((j) => j.jabatan_master && RJ.test(j.jabatan_master.nama || "")).map((j) => j.guru_id), ...(D.atur.koor || [])])];
  const kelola = () => kepala() || (!lihat() && ((D.atur.koor || []).includes(STATE.guruId) || jabKoor(STATE.guruId)));
  const bolehUji = (x) => !lihat() && (x.uji === STATE.guruId || kelola());

  // ── data ──
  const kUjian = (id) => `tahfizh:ujian:${D.th}:${D.sem}:${id}`, kPakai = () => `tahfizh:pakai:${D.th}:${D.sem}`;
  function semKini(iso = tanggalISO()) { const [y, m, d] = iso.split("-").map(Number); return m >= 7 && !(m === 12 && d > 20) ? [`${y}/${y + 1}`, "ganjil"] : [m === 12 ? `${y}/${y + 1}` : `${y - 1}/${y}`, "genap"]; }
  function semGeser([th, s], n) { const y = +th.slice(0, 4), k = y * 2 + (s === "genap" ? 1 : 0) + n, a = Math.floor(k / 2); return [`${a}/${a + 1}`, k % 2 ? "genap" : "ganjil"]; }
  const semNm = (th, s) => `Semester ${s === "genap" ? "Genap" : "Ganjil"} ${th}`;
  async function muatSurah() { if (!SQ) { const r = await fetch("assets/quran/surah.json"); if (!r.ok) throw new Error("daftar surah gagal dimuat"); SQ = await r.json(); } }
  async function muat(segar) { if (await ambil(segar)) gambar(); }
  async function ambil(segar) { // juga dipakai Nilai & Rapor Qur'an (src/nilai-quran.js)
    const ini = ++urut; if (segar && typeof hematBacaBersihkan === "function") hematBacaBersihkan();
    if (!D.th) [D.th, D.sem] = semKini();
    try {
      await Promise.all([ensureLookups(), muatSurah()]);
      const [u, p, s, g] = await Promise.all([
        supa.from("kuliah_pengaturan").select("kunci,nilai").like("kunci", `tahfizh:ujian:${D.th}:${D.sem}:%`),
        supa.from("kuliah_pengaturan").select("kunci,nilai").in("kunci", [kPakai(), "tahfizh:atur"]),
        supa.from("siswa").select("id,nama,kelas_id").eq("status_aktif", true).order("nama"),
        supaSemua.from("guru").select("id,nama,ruang").eq("status_aktif", true).order("nama"),
      ]).then((a) => a.map(unwrap));
      if (ini !== urut) return false;
      D.ujian = Object.fromEntries(u.filter((x) => x.nilai).map((x) => [x.kunci.split(":").pop(), x.nilai]));
      const at = p.find((x) => x.kunci === "tahfizh:atur"); if (at && at.nilai) Object.assign(D.atur, at.nilai);
      D.pakai = (p.find((x) => x.kunci === kPakai()) || {}).nilai || {};
      D.siswa = s; D.kelas = LOOKUP.kelas; D.guru = g.filter((x) => (x.ruang || []).includes(RUANG));
      D.siap = true; D.galat = "";
    } catch (x) { console.error(x); if (ini !== urut) return false; D.galat = x.message || String(x); }
    return true;
  }
  async function tulis(id, x) { const r = await supa.from("kuliah_pengaturan").upsert({ kunci: kUjian(id), nilai: x }); if (r.error) throw new Error(r.error.message); D.ujian[id] = x; }
  async function segarkan(id) { if (typeof hematBacaBersihkan === "function") hematBacaBersihkan(); const r = unwrap(await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", kUjian(id)).limit(1)); if (r[0] && r[0].nilai) D.ujian[id] = r[0].nilai; else delete D.ujian[id]; return D.ujian[id]; }
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const semua = () => Object.entries(D.ujian).map(([id, x]) => ({ id, ...x })).sort((a, b) => (a.tgl + a.jam + a.nama).localeCompare(b.tgl + b.jam + b.nama));
  const selesai = (x) => x.st === "Lulus" || x.st === "Mengulang";
  const KS = "ut:jalan";
  const lokal = () => { try { const x = JSON.parse(localStorage.getItem(KS)); return x && x.guru === STATE.guruId ? x : null; } catch (x) { return null; } };
  const lokalTulis = (x) => { try { if (x) localStorage.setItem(KS, JSON.stringify(x)); else localStorage.removeItem(KS); } catch (y) {} };

  // ── bagian tampilan ──
  const g = (n, k = "") => `<img src="assets/beranda/${n}.webp" alt="" class="${k}" width="56" height="56">`;
  const inis = (n) => pendek(n).replace(/[^\p{L} ]/gu, "").trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(), av = (n) => `<span class="av" aria-hidden="true">${e(inis(n))}</span>`;
  const cin = (p, isi, ket) => `<div class="cn"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="utE" x2="1" y2="1"><stop stop-color="#f7dd9c"/><stop offset="1" stop-color="#b9862f"/></linearGradient></defs><circle cx="60" cy="60" r="51" stroke="rgba(0,0,0,.38)" stroke-width="12"/><circle cx="60" cy="60" r="51" stroke="url(#utE)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${Math.max(0, p || 0) * 3.204} 400" ${p ? "" : 'opacity="0"'}/></svg><span><b class="num">${isi}</b><small>${ket}</small></span></div>`;
  const hd = (i, j, k = "", x = "") => `<div class="hd">${i ? g(i) : ""}<div><h2>${j}</h2>${k ? `<p class="r">${k}</p>` : ""}</div>${x}</div>`;
  const ang = (i, l, a, k) => `<div class="k an"><span class="ik">${g(i)}</span><div><span class="r">${l}</span><b class="num">${a}</b><span class="r">${k}</span></div></div>`;
  const opsi = (a, p) => a.map(([v, n]) => `<option value="${e(v)}" ${String(v) === String(p) ? "selected" : ""}>${e(n)}</option>`).join("");
  const opsiSurah = (p) => opsi(daftar(114, 1).map((n) => [n, `${su(n)} (${n})`]), p);
  const rentang = (x) => (x.dari === x.sampai ? su(x.dari) : `${su(x.dari)} sampai ${su(x.sampai)}`);
  const kosong = (i, j, k) => `<div class="ks">${g(i)}<b>${j}</b>${k}</div>`;

  // ── halaman ──
  function buka() {
    if (STATE.ruang !== RUANG) return toast("Ujian Tahfizh ada di ruang Paket A", "warn");
    if (typeof _jurnalTertundaMengunci === "function" && _jurnalTertundaMengunci()) { tampilkanJurnalTertunda(); toast("Lengkapi jurnal tertunda dulu ya — menu lain terbuka setelahnya", "warn"); return; }
    if (STATE.currentPage === "absensi-guru" && typeof stopGPSMonitor === "function") stopGPSMonitor();
    sel = _rgBukaHal(HAL, "Ujian Tahfizh", `<div class="ut" id="ut-hal"><div class="k"><p class="r">Memuat ujian tahfizh…</p></div></div>`);
    muat();
  }
  function gambar() {
    const w = $("ut-hal"); if (!w) return;
    if (!D.siap) { w.innerHTML = `<div class="k">${kosong("lonceng", "Belum bisa dimuat", `${e(D.galat)}<div class="bs" style="justify-content:center;margin-top:12px"><button class="t em" onclick="UT.muat(1)">Coba lagi</button></div>`)}</div>`; return; }
    const pc = $("page-container"), gr = pc ? pc.scrollTop : 0, L = semua(), l = lokal(), lx = l && l.th === D.th && l.sem === D.sem && D.ujian[l.id], hari = tanggalISO();
    if (l && l.th === D.th && l.sem === D.sem && (!lx || selesai(lx))) lokalTulis(null);
    const putus = lx && !selesai(lx) ? { id: l.id, ...lx } : L.find((x) => x.st === "Berjalan" && x.uji === STATE.guruId);
    const n = putus || L.find((x) => x.st === "Terjadwal" && x.uji === STATE.guruId && x.tgl >= hari) || (kelola() && L.find((x) => x.st === "Terjadwal" && x.tgl >= hari));
    const kini = semKini(), pilSem = [semGeser(kini, -1), kini, semGeser(kini, 1)]; if (!pilSem.some((x) => x[0] === D.th && x[1] === D.sem)) pilSem.push([D.th, D.sem]);
    w.innerHTML = `<header class="sb"><p class="sb-s">Paket A · Kelas 1–6</p><h1>Ujian Tahfizh</h1><div class="bs" style="margin-top:10px"><select aria-label="Semester" onchange="UT.gantiSem(this.value)">${opsi(pilSem.map((x) => [x.join("|"), semNm(...x)]), D.th + "|" + D.sem)}</select></div>
      ${n ? `<div class="nx">${g(putus ? "jam" : "lonceng")}<div><small>${putus ? "Ujian terputus, catatan aman" : `Ujian berikutnya · ${tg(n.tgl, { weekday: "long", day: "numeric", month: "long" })}, ${e(n.jam)}`}</small><strong>${e(n.nama)}</strong><span>${rentang(n)} · ${e(pendek(n.ujiNm))}</span></div><button class="t em" onclick="UT.mulai('${n.id}')">${putus ? "Lanjutkan ujian" : "Mulai ujian"}</button></div>` : ""}</header>
      <div class="pl">${[["jadwal", "Jadwal"], ["hasil", "Hasil"], ...(kelola() ? [["atur", "Pengaturan"]] : [])].map(([k, j]) => `<button class="${D.tab === k ? "on" : ""}" aria-pressed="${D.tab === k}" onclick="UT.tab('${k}')">${j}</button>`).join("")}</div>
      ${D.tab === "hasil" ? hasil(L) : D.tab === "atur" && kelola() ? atur() : jadwal(L)}`;
    if (pc) pc.scrollTop = gr;
  }
  const saringKelas = () => `<select class="pk" aria-label="Saring kelas" onchange="UT.saring(this.value)">${opsi([["", "Semua kelas"], ...D.kelas.map((k) => [k.id, kls(k.nama_kelas)])], D.fKelas)}</select>`;
  function jadwal(L) {
    const saya = D.saya == null ? !kelola() && L.some((x) => x.uji === STATE.guruId) : D.saya, sd = L.filter(selesai);
    const J = L.filter((x) => (!saya || x.uji === STATE.guruId) && (!D.fKelas || x.kelas === D.fKelas)); let tgl = "";
    // yang sudah diuji tetap tampil (dicoret & buram); tanggal yang semuanya selesai pindah ke bawah
    const sisaTgl = {}, jmlTgl = {}; J.forEach((x) => { jmlTgl[x.tgl] = (jmlTgl[x.tgl] || 0) + 1; sisaTgl[x.tgl] = (sisaTgl[x.tgl] || 0) + !selesai(x); }); J.sort((a, b) => !sisaTgl[a.tgl] - !sisaTgl[b.tgl]);
    return `<section class="k la">${g("topi")}<div><h2>Baru pertama menguji?</h2><p class="r">Coba dengan siswa latihan. Nilainya tidak disimpan.</p></div><button class="t em" onclick="UT.latihan()">Latihan dulu</button></section>
      <div class="g4">${ang("kalender", "Menunggu ujian", L.length - sd.length, "Jadwal semester ini")}${ang("jam", "Sudah diuji", sd.length, "Masuk Hasil")}${ang("medali", "Rata-rata nilai", f(rt(sd.map((x) => x.hasil.n))), pred(rt(sd.map((x) => x.hasil.n))))}${ang("lonceng", "Mengulang", sd.filter((x) => x.st === "Mengulang").length, "Jadwalkan lagi")}</div>
      <section class="k">${hd("kalender", "Jadwal ujian", "", `<div class="bs" style="flex:none;flex-wrap:nowrap">${L.length ? `<button class="t k" onclick="UT.ekspor()">Ekspor</button>` : ""}${kelola() ? `<button class="t hj k" onclick="UT.form()">Tambah</button>` : ""}</div>`)}<div class="bs"><div class="pl"><button class="${saya ? "on" : ""}" onclick="UT.punya(true)">Jadwal saya</button><button class="${saya ? "" : "on"}" onclick="UT.punya(false)">Semua</button></div>${saringKelas()}</div>
      ${J.map((x) => { const kep = x.tgl !== tgl ? `<h3 class="tgj">${tg((tgl = x.tgl))}<span class="r">${sisaTgl[tgl] ? `${jmlTgl[tgl] - sisaTgl[tgl]} dari ${jmlTgl[tgl]} sudah diuji` : "Semua sudah diuji"}</span></h3>` : ""; const sd = selesai(x); return `${kep}<div class="jd ${sd ? "sdh" : "nya"} ${!sd && x.tgl === tanggalISO() ? "ki" : ""}"><div class="jm"><b class="num">${e(x.jam)}</b><span>${x.menit} menit</span></div><div class="is"><b>${e(x.nama)}</b><span class="r">${e(x.kelasNm)} · ${rentang(x)} · ${e(pendek(x.ujiNm))}</span></div>${x.st === "Berjalan" ? `<span class="st w">Berjalan</span>` : sd ? `<span class="st ${x.st === "Mengulang" ? "m" : ""}">${x.st === "Mengulang" ? "Mengulang" : "Sudah diuji"}</span><button class="t k" onclick="UT.rinci('${x.id}')">Rincian</button>` : x.tgl < tanggalISO() ? `<span class="st m">Terlewat</span>` : ""}${!sd && bolehUji(x) ? `<div class="bs"><button class="t em" onclick="UT.mulai('${x.id}')">${x.st === "Berjalan" ? "Lanjutkan" : "Mulai ujian"}</button>${kelola() ? `<button class="t" onclick="UT.form('${x.id}')">Ubah</button>` : ""}</div>` : ""}</div>`; }).join("") || kosong("kalender", saya ? "Antum belum punya jadwal menguji" : "Belum ada jadwal", kelola() ? "Tekan Tambah untuk menyusunnya." : "Jadwal disusun koordinator tahfizh.")}</section>`;
  }
  function hasil(L) {
    const per = {}; L.filter((x) => selesai(x) && (!D.fKelas || x.kelas === D.fKelas)).forEach((x) => (per[x.siswa] = per[x.siswa] || []).push(x));
    const R = Object.entries(per).sort((a, b) => tingkat(a[1][0].kelasNm) - tingkat(b[1][0].kelasNm) || a[1][0].nama.localeCompare(b[1][0].nama, "id"));
    return `<section class="k">${hd("nota", "Hasil ujian", "Bila diuji lebih dari sekali, pilih nilai yang dipakai")}<div class="bs">${saringKelas()}</div>${R.map(([id, a]) => {
      const p = a.find((x) => x.id === D.pakai[id]), boleh = a.some(bolehUji), akhir = p || a[a.length - 1];
      return `<div class="hsl">${av(a[0].nama)}<div class="is"><b>${e(a[0].nama)}</b><span class="r">${e(a[0].kelasNm)} · ${p ? pred(p.hasil.n) : "Belum ada nilai yang dipakai"}</span></div><span class="nb">${f(p ? p.hasil.n : null)}</span><div class="bs">${boleh ? `<select class="pk" aria-label="Nilai yang dipakai untuk ${e(a[0].nama)}" onchange="UT.pakai('${e(id)}',this.value)">${p ? "" : `<option value="" selected disabled>Pilih nilai</option>`}${opsi(a.map((x, i) => [x.id, `Ujian ${i + 1}: ${f(x.hasil.n)} (${x.st})`]), p && p.id)}</select>` : ""}<button class="t k" onclick="UT.rinci('${akhir.id}')">Rincian</button>${kelola() ? `<button class="t k" onclick="UT.form('${akhir.id}',1)">Uji lagi</button>` : ""}</div></div>`; }).join("") || kosong("nota", "Belum ada hasil", "Nilai muncul setelah ujian selesai.")}</section>`;
  }
  const pilSuara = (k) => `<div class="pl" style="margin:5px 0 13px">${SUN.map((n, i) => `<button class="${i === +D.atur[k] ? "on" : ""}" aria-pressed="${i === +D.atur[k]}" onclick="UT.aturSuara('${k}',${i})">${n}</button>`).join("")}</div>`;
  function atur() {
    const nm = (id) => pendek((D.guru.find((x) => x.id === id) || { nama: "Guru" }).nama), koor = daftarKoor();
    return `<section class="k">${hd("lonceng", "Pengaturan ujian", "Berlaku untuk semua jadwal")}<div class="ps"><div><div class="bi" style="border:0;padding-top:0"><span><b>Batas nilai lulus</b><br><span class="r">Hanya saran untuk penguji</span></span><input type="number" min="0" max="100" aria-label="Batas nilai lulus" value="${D.atur.lulus}" onchange="UT.simpanAtur({lulus:Math.min(100,Math.max(0,Math.round(+this.value)||0))})"></div><b style="display:block">Suara kelas 3–6</b>${pilSuara("besar")}<b style="display:block">Suara kelas 1–2</b><p class="r">Lembut: tanpa jantung dan layar merah</p>${pilSuara("kecil")}</div>
      <div><b>Contoh suara</b><p class="r" style="margin-bottom:10px">Detik hanya berbunyi di 1 menit terakhir</p><div class="bs">${[["Ditegur", "tegur1", 0], ["Kesempatan terakhir", "tegur2", 0], ["Tetap salah", "lupa", 0], ["Mad, nun, mim", "tajwid", 0], ["Waktu habis", "habis", 0], ["Teguran lembut", "tegur1", 2]].map((x) => `<button class="t k" onclick="UT.bunyi('${x[1]}',${x[2]})">${x[0]}</button>`).join("")}</div></div></div></section>
      ${kepala() ? `<section class="k">${hd("topi", "Koordinator tahfizh", "Tercatat juga sebagai jabatan di Data Guru")}<div class="cip">${koor.map((id) => `<button class="t k" aria-label="Hapus ${e(nm(id))} dari koordinator" onclick="UT.koor('${e(id)}',0)">${e(nm(id))} ✕</button>`).join("") || `<span class="r">Belum ada</span>`}</div><label class="f">Tambah koordinator<select onchange="UT.koor(this.value,1)"><option value="">Pilih guru</option>${opsi(D.guru.filter((x) => !koor.includes(x.id)).map((x) => [x.id, pendek(x.nama)]), "")}</select></label></section>` : ""}`;
  }
  async function simpanAtur(p) { if (!kelola()) return; const baru = { ...D.atur, ...p }; const r = await supa.from("kuliah_pengaturan").upsert({ kunci: "tahfizh:atur", nilai: baru }); if (r.error) toast("Belum tersimpan: " + r.error.message, "err"); else { D.atur = baru; toast("Pengaturan tersimpan", "ok"); } gambar(); }
  // ── jabatan Koordinator Tahfizh di Data Guru ──
  async function jabatanKoor() {
    let j = (LOOKUP.jabatanMaster || []).find((x) => x.aktif !== false && RJ.test(x.nama || "")); if (j) return j;
    j = await apiSimpanJabatanMaster({ kode: "koordinator_tahfizh", nama: NJ, urutan: Math.max(0, ...(LOOKUP.jabatanMaster || []).map((x) => x.urutan || 0)) + 1, aktif: true });
    LOOKUP.jabatanMaster = [...(LOOKUP.jabatanMaster || []), j]; return j;
  }
  async function koor(id, ya) {
    if (!id || !kepala()) return;
    try {
      const gr = (LOOKUP.guruAll || []).find((x) => x.id === id), T = () => supa.from("guru_jabatan");
      const ini = unwrap(await T().select("guru_id,jabatan_id,is_utama,jabatan_master(kode,nama)").eq("guru_id", id)); let teks = (gr && gr.jabatan) || ""; // hanya baris koordinator yang disentuh, jabatan lain dibiarkan
      const bagian = teks.split(/\s*&\s*/).filter((x) => x && !RJ.test(x));
      if (ya) {
        const j = await jabatanKoor();
        const baru = ini.length ? [] : _cocokkanJabatanLama(bagian.join(" & ")); // jabatan lama yang masih berupa teks ikut dicatat
        if (!ini.some((x) => x.jabatan_id === j.id) && !baru.includes(j.id)) baru.push(j.id);
        if (baru.length) unwrap(await T().insert(baru.map((q, i) => ({ guru_id: id, jabatan_id: q, is_utama: !ini.length && !i }))).select());
        teks = [...bagian, j.nama].join(" & ");
      } else {
        const lepas = ini.filter((x) => RJ.test((x.jabatan_master || {}).nama || "")), sisa = ini.filter((x) => !lepas.includes(x));
        for (const x of lepas) unwrap(await T().delete().eq("guru_id", id).eq("jabatan_id", x.jabatan_id));
        if (sisa.length && !sisa.some((x) => x.is_utama)) unwrap(await T().update({ is_utama: true }).eq("guru_id", id).eq("jabatan_id", sisa[0].jabatan_id));
        teks = bagian.join(" & ");
      }
      if (gr) { await apiSimpanGuru({ id, jabatan: teks }); gr.jabatan = teks; }

      if (typeof hematBacaBersihkan === "function") hematBacaBersihkan(); LOOKUP.guruJabatan = await apiGetSemuaGuruJabatan();
      if ((D.atur.koor || []).includes(id)) return simpanAtur({ koor: D.atur.koor.filter((x) => x !== id) });
      toast(ya ? "Koordinator tahfizh tercatat di Data Guru" : "Jabatan koordinator tahfizh dilepas", "ok");
    } catch (x) { toast("Belum tersimpan: " + x.message, "err"); }
    gambar();
  }
  // pilihan "Koordinator Tahfizh" di formulir Data Guru (ruang Paket A), dibuat saat pertama kali dipilih
  if (typeof _gfJabPilihan === "function") {
    const p0 = _gfJabPilihan, t0 = _gfJabTambah, perlu = () => STATE.ruang === RUANG && GF_JAB.mode === "master" && !p0().some((x) => RJ.test(x.nama));
    _gfJabPilihan = () => (perlu() ? [...p0(), { key: "__koor", nama: NJ }] : p0()); // eslint-disable-line no-global-assign
    _gfJabTambah = async (k) => { if (k !== "__koor") return t0(k); try { t0((await jabatanKoor()).id); } catch (x) { toast("Jabatan belum bisa ditambah: " + x.message, "err"); _gfJabRender(); } }; // eslint-disable-line no-global-assign
  }
  async function pakai(siswa, id) { try { await _kvGabung(kPakai(), { [siswa]: id }); D.pakai[siswa] = id; toast("Nilai yang dipakai tersimpan", "ok"); } catch (x) { toast("Belum tersimpan: " + x.message, "err"); } gambar(); }

  // ── kotak tanya & rincian ──
  // sengaja bukan showModal(): lapisan teratas peramban akan menutupi layar kunci PIN
  let fokus = null;
  function dialog(isi, lebar) {
    if (!dlg) {
      const b = document.createElement("div"); b.className = "ut ut-tirai"; b.hidden = true; b.innerHTML = '<div class="tn" role="dialog" aria-modal="true" tabindex="-1"></div>'; document.body.appendChild(b); dlg = b.firstChild;
      b.addEventListener("click", (x) => { if (x.target === b) tutup(); });
      b.addEventListener("keydown", (x) => { if (x.key === "Escape") { x.stopPropagation(); return tutup(); } if (x.key !== "Tab") return; const q = [...dlg.querySelectorAll("button:not(:disabled),input,select")]; if (!q.length) return; const a = document.activeElement; if (x.shiftKey && (a === q[0] || a === dlg)) { x.preventDefault(); q[q.length - 1].focus(); } else if (!x.shiftKey && a === q[q.length - 1]) { x.preventDefault(); q[0].focus(); } });
    }
    const b = dlg.parentNode, baru = b.hidden, gl = baru ? 0 : (dlg.querySelector(".pils") || {}).scrollTop, gd = baru ? 0 : dlg.scrollTop; if (baru) fokus = document.activeElement;
    dlg.className = "tn" + (lebar ? " lb" : ""); dlg.innerHTML = isi; b.hidden = false; dlg.scrollTop = gd; if (gl && dlg.querySelector(".pils")) dlg.querySelector(".pils").scrollTop = gl; if (baru) dlg.focus({ preventScroll: true });
  }
  function tanya(j, i, ya, fn, tidak = "Kembali") { TF = fn; dialog(`${g("lonceng")}<h2>${j}</h2><p>${i}</p><div class="bs"><button class="t" onclick="UT.tutup()">${tidak}</button><button class="t mr" onclick="UT.ya()">${ya}</button></div>`); }
  const tutup = () => { if (!dlg || dlg.parentNode.hidden) return; dlg.parentNode.hidden = true; dlg.innerHTML = ""; if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true }); fokus = null; }, ya = () => { tutup(); const x = TF; TF = null; if (x) x(); };
  function rinci(id) {
    const x = D.ujian[id]; if (!x || !x.hasil) return; const h = x.hasil, dl = daftar(x.dari, x.sampai), nk = D.pakai[x.siswa] === id;
    const lain = semua().filter((y) => y.siswa === x.siswa && selesai(y));
    dialog(`<h2>${e(x.nama)}</h2><p style="margin-bottom:10px">${tg(x.tgl)} · ${e(pendek(x.ujiNm))}<br>Nilai <b>${f(h.n)}</b>, ${pred(h.n)} · ${x.st}${nk ? " · dipakai" : ""}</p>${lain.length > 1 ? `<div class="pl" style="margin-bottom:10px">${lain.map((y, i) => `<button class="${y.id === id ? "on" : ""}" onclick="UT.rinci('${y.id}')">Ujian ${i + 1}</button>`).join("")}</div>` : ""}<div class="gl rc">${tabel(dl.filter((n) => h.per[n]), (n) => h.per[n])}</div>${h.cat ? `<div class="ct" style="margin-top:10px"><b>Catatan penguji</b><br>${e(h.cat)}</div>` : ""}<div class="bs">${kelola() ? `<button class="t" onclick="UT.hapus('${id}')">Hapus hasil</button>` : ""}<button class="t hj" style="flex:1" onclick="UT.tutup()">Tutup</button></div>`, 1);
  }
  const tabel = (a, ambil) => `<table><tr><th>Surah</th>${JS.map((j) => `<th class="c">${j[0]}</th>`).join("")}<th class="c">Nilai</th></tr>${a.map((n) => { const v = ambil(n); return `<tr><td><span class="sw"><b>${su(n)}</b><span lang="ar" style="font:700 18px var(--ar);color:var(--a)">${ar(n)}</span></span></td>${v.map((q) => `<td class="c">${q || "–"}</td>`).join("")}<td class="c"><span class="nb">${nh(v)}</span></td></tr>`; }).join("")}</table>`;
  function hapus(id) {
    const x = D.ujian[id]; if (!x || !kelola()) return;
    tanya(x.hasil ? "Hapus hasil ujian ini?" : "Hapus jadwal ini?", `${e(x.nama)}, ${tg(x.tgl)}.${x.hasil ? ` Nilai ${f(x.hasil.n)} akan hilang dan tidak bisa dikembalikan.` : x.st === "Berjalan" ? " Ujian ini sedang berjalan, catatannya ikut hilang." : ""}`, "Hapus", async () => {
      const r = await supa.from("kuliah_pengaturan").delete().eq("kunci", kUjian(id)); if (r.error) return toast("Belum terhapus: " + r.error.message, "err");
      delete D.ujian[id];
      if (D.pakai[x.siswa] === id) { try { await _kvGabung(kPakai(), { [x.siswa]: "" }); delete D.pakai[x.siswa]; } catch (y) { console.warn(y); } }
      toast("Terhapus", "ok"); gambar();
    });
  }

  // ── ekspor jadwal: PDF, Excel, WhatsApp (tanpa nilai, supaya aman dibagikan) ──
  let X = null;
  function ekspor() { X = { kelas: D.fKelas, uji: "", tgl: "" }; gEkspor(); }
  const barisEkspor = () => semua().filter((x) => (!X.kelas || x.kelas === X.kelas) && (!X.uji || x.uji === X.uji) && (!X.tgl || x.tgl === X.tgl));
  const perTgl = (a) => { const o = {}; a.forEach((x) => (o[x.tgl] = o[x.tgl] || []).push(x)); return Object.entries(o); };
  const stTeks = (x) => ({ Lulus: "Sudah diuji", Mengulang: "Mengulang", Berjalan: "Sedang diuji" })[x.st] || "Belum";
  function gEkspor() {
    const L = semua(), n = barisEkspor(), uj = Object.entries(Object.fromEntries(L.map((x) => [x.uji, pendek(x.ujiNm)]))), tt = [...new Set(L.map((x) => x.tgl))], kl = D.kelas.filter((k) => L.some((x) => x.kelas === k.id)), m = n.length ? "" : "disabled";
    dialog(`<h2>Ekspor jadwal</h2><p style="margin-bottom:12px">Yang sudah diuji ikut dicoret. Nilainya tidak dicantumkan.</p><label class="f">Tanggal<select onchange="UT.isiEkspor('tgl',this.value)">${opsi([["", "Semua tanggal"], ...tt.map((x) => [x, tg(x)])], X.tgl)}</select></label><div class="g2" style="margin:12px 0"><label class="f">Kelas<select onchange="UT.isiEkspor('kelas',this.value)">${opsi([["", "Semua kelas"], ...kl.map((k) => [k.id, kls(k.nama_kelas)])], X.kelas)}</select></label><label class="f">Penguji<select onchange="UT.isiEkspor('uji',this.value)">${opsi([["", "Semua penguji"], ...uj], X.uji)}</select></label></div>
      <p class="r" role="status">${n.length} jadwal akan diekspor</p><div class="g2"><button class="t em" ${m} onclick="UT.pdf()">PDF</button><button class="t hj" ${m} onclick="UT.excel()">Excel</button><button class="t" ${m} onclick="UT.wa()">WhatsApp</button><button class="t" ${m} onclick="UT.salinTeks()">Salin teks</button></div><div class="bs"><button class="t" onclick="UT.tutup()">Tutup</button></div>`, 1);
  }
  const isiEkspor = (k, v) => { X[k] = v; gEkspor(); };
  const lembaga = () => (STATE.pengaturan || {}).nama_lembaga_kop || "PKBM Al-Umm Barabai", namaBerkas = () => `Jadwal_Ujian_Tahfizh_Paket_A_${D.sem === "genap" ? "Genap" : "Ganjil"}_${D.th.replace("/", "-")}`;
  function htmlPdf(a) {
    const p = STATE.pengaturan || {}, logo = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), sd = a.filter(selesai).length; let n = 0;
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${namaBerkas()}</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:10pt/1.35 "Segoe UI",Arial,sans-serif;color:#12281f;margin:0}
      .kop{display:flex;align-items:center;gap:12px;padding-bottom:9px;border-bottom:1.5pt solid #0f6b55;box-shadow:0 2.5pt 0 #d4a64a}.kop img{width:16mm;height:16mm;object-fit:contain}.kop b{display:block;font-size:9pt;letter-spacing:1.5px;color:#0f6b55;text-transform:uppercase}.kop h1{font:700 17pt/1.2 Georgia,serif;margin:1px 0}.kop span{color:#526860;font-size:9.5pt}
      h2{font-size:11.5pt;margin:16px 0 6px;color:#0b4a3c;break-after:avoid}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid}th{background:#0f6b55;color:#fff;font-size:9pt;text-align:left;padding:6px 7px}td{border-bottom:.6pt solid #cfe0d8;padding:6px 7px;vertical-align:top;overflow-wrap:anywhere}td.n{font-weight:700}tr.s td{color:#9aaba3}tr.s td.n{text-decoration:line-through}tr.b td.st{color:#0f6b55;font-weight:700}
      .kk{margin-top:14px;font-size:8.5pt;color:#526860}@media screen{body{padding:14px;max-width:820px;margin:auto}}</style></head><body><div class="kop">${logo ? `<img src="${e(new URL(logo, document.baseURI).href)}" alt="">` : ""}<div><b>${e(lembaga())}</b><h1>Jadwal Ujian Tahfizh</h1><span>Paket A · ${semNm(D.th, D.sem)}${X.uji ? " · Penguji " + e(pendek(a[0].ujiNm)) : ""}</span></div></div>
      ${perTgl(a).map(([t, r]) => `<h2>${tg(t)}</h2><table><colgroup><col style="width:7%"><col style="width:10%"><col style="width:27%"><col style="width:11%"><col style="width:20%"><col style="width:14%"><col style="width:11%"></colgroup><thead><tr><th>No</th><th>Jam</th><th>Nama siswa</th><th>Kelas</th><th>Surah</th><th>Penguji</th><th>Status</th></tr></thead><tbody>${r.map((x) => `<tr class="${selesai(x) ? "s" : "b"}"><td>${++n}</td><td>${e(x.jam)}</td><td class="n">${e(x.nama)}</td><td>${e(x.kelasNm)}</td><td>${rentang(x)}</td><td>${e(pendek(x.ujiNm))}</td><td class="st">${stTeks(x)}</td></tr>`).join("")}</tbody></table>`).join("")}
      <p class="kk">${sd} dari ${a.length} sudah diuji. Nama yang dicoret sudah selesai ujian. Dicetak ${tg(tanggalISO())}.</p><script>onload=function(){setTimeout(function(){print()},350)}<\/script></body></html>`;
  }
  function pdf() { const w = window.open("", "_blank"); if (!w) return toast("Izinkan pop-up untuk mencetak atau menyimpan PDF", "err"); w.document.open(); w.document.write(htmlPdf(barisEkspor())); w.document.close(); toast('Pilih "Simpan sebagai PDF" di jendela cetak', "ok"); }
  async function excel(kembalikan) {
    if (typeof ExcelJS === "undefined") return toast("Pembuat Excel belum termuat, coba muat ulang halaman", "err");
    try {
      const a = barisEkspor(), wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Jadwal Tahfizh", { views: [{ state: "frozen", ySplit: 4 }], pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" } });
      ws.columns = [5, 26, 9, 32, 12, 30, 28, 14].map((width) => ({ width }));
      [[lembaga(), 11], ["Jadwal Ujian Tahfizh Paket A", 16], [semNm(D.th, D.sem), 11]].forEach(([t, size], i) => { ws.mergeCells(i + 1, 1, i + 1, 8); Object.assign(ws.getCell(i + 1, 1), { value: t, font: { bold: true, size, color: { argb: "FF0F6B55" } } }); });
      const garis = { style: "thin", color: { argb: "FFCFE0D8" } };
      ws.addRow(["No", "Tanggal", "Jam", "Nama siswa", "Kelas", "Surah", "Penguji", "Status"]).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F6B55" } }; });
      a.forEach((x, i) => { const s = selesai(x); ws.addRow([i + 1, tg(x.tgl), x.jam, x.nama, x.kelasNm, rentang(x), pendek(x.ujiNm), stTeks(x)]).eachCell((c, k) => { c.font = { strike: s && k === 4, bold: k === 4 && !s, color: { argb: s ? "FF9AABA3" : "FF12281F" } }; c.border = { bottom: garis }; c.alignment = { vertical: "top", wrapText: true }; }); });
      const buf = await wb.xlsx.writeBuffer(); if (kembalikan === true) return buf;
      _rcUnduh(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), namaBerkas() + ".xlsx"); toast("Berkas Excel dibuat", "ok");
    } catch (x) { console.error(x); toast("Gagal membuat Excel: " + x.message, "err"); }
  }
  function teksWa() {
    const a = barisEkspor(), bersih = (s) => String(s).replace(/[*_~`]/g, "").trim();
    return `*JADWAL UJIAN TAHFIZH PAKET A*\n${semNm(D.th, D.sem)}\n\n${perTgl(a).map(([t, r]) => `*${tg(t)}*\n` + r.map((x) => { const s = selesai(x), nm = bersih(x.nama); return `${s ? "✅" : "▪️"} ${x.jam} ${s ? `~${nm}~` : `*${nm}*`} (${bersih(x.kelasNm)}), ${rentang(x)}, penguji ${bersih(pendek(x.ujiNm))}`; }).join("\n")).join("\n\n")}\n\n${a.filter(selesai).length} dari ${a.length} sudah diuji.`;
  }
  function wa() { const t = encodeURIComponent(teksWa()); if (t.length > 7000) return toast("Jadwalnya terlalu panjang untuk dibuka langsung. Pakai Salin teks, atau pilih satu tanggal.", "warn"); window.open("https://wa.me/?text=" + t, "_blank", "noopener"); }
  async function salinTeks() { try { await navigator.clipboard.writeText(teksWa()); toast("Teks jadwal tersalin, tempel di WhatsApp", "ok"); } catch (x) { toast("Belum tersalin. Coba tombol WhatsApp.", "err"); } }

  // ── susun jadwal ──
  function form(id, ulang) {
    const x = id && D.ujian[id]; if (!kelola()) return;
    F = x ? { id: ulang ? "" : id, siswa: [x.siswa], kelas: x.kelas, uji: x.uji, dari: x.dari, sampai: x.sampai, tgl: ulang ? tanggalISO() : x.tgl, jam: x.jam, menit: x.menit, satu: true } : { id: "", siswa: [], kelas: D.fKelas || (D.kelas[0] || {}).id || "", uji: STATE.guruId, dari: 114, sampai: 103, tgl: tanggalISO(), jam: "08:00", menit: 15 };
    if (!D.guru.some((q) => q.id === F.uji)) F.uji = (D.guru[0] || {}).id || ""; gForm();
  }
  function gForm() {
    const s = D.siswa.filter((q) => q.kelas_id === F.kelas), ada = new Set(semua().filter((q) => !selesai(q)).map((q) => q.siswa)), x = F.satu && D.siswa.find((q) => q.id === F.siswa[0]);
    dialog(`<h2>${F.id ? "Ubah jadwal" : F.satu ? "Uji lagi" : "Tambah jadwal"}</h2>${F.satu ? `<p style="margin-bottom:12px">${e(x ? x.nama : (D.ujian[F.id] || {}).nama || "")}</p>` : `<label class="f" style="margin-top:12px">Kelas<select onchange="UT.isi('kelas',this.value,1)">${opsi(D.kelas.map((k) => [k.id, kls(k.nama_kelas)]), F.kelas)}</select></label>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0 4px"><b>Siswa <span id="ut-jml">${F.siswa.length ? `(${F.siswa.length})` : ""}</span></b><button class="t k" onclick="UT.pilSemua()">${s.length && F.siswa.length >= s.length ? "Kosongkan" : "Pilih semua"}</button></div><div class="pils">${s.map((q) => `<label><input type="checkbox" ${F.siswa.includes(q.id) ? "checked" : ""} onchange="UT.pil('${e(q.id)}',this.checked)">${e(q.nama)}${ada.has(q.id) ? '<span class="r">sudah dijadwalkan</span>' : ""}</label>`).join("") || '<p class="r" style="padding:12px 0;margin:0">Belum ada siswa aktif di kelas ini.</p>'}</div>`}
      <div class="g2" style="margin-top:12px"><label class="f">Penguji<select onchange="UT.isi('uji',this.value)">${opsi(D.guru.map((q) => [q.id, pendek(q.nama)]), F.uji)}</select></label><label class="f">Tanggal<input type="date" value="${e(F.tgl)}" onchange="UT.isi('tgl',this.value)"></label><label class="f">Jam mulai<input type="time" value="${e(F.jam)}" onchange="UT.isi('jam',this.value)"></label><label class="f">Lama per siswa (menit)<input type="number" min="1" max="180" value="${F.menit}" onchange="this.value=UT.isi('menit',this.value)"></label><label class="f">Dari surah<select onchange="UT.isi('dari',this.value)">${opsiSurah(F.dari)}</select></label><label class="f">Sampai surah<select onchange="UT.isi('sampai',this.value)">${opsiSurah(F.sampai)}</select></label></div>
      ${F.satu ? "" : `<p class="r" style="margin:10px 0 0">Bila memilih beberapa siswa, jamnya berurutan otomatis.</p>`}<div class="bs">${F.id ? `<button class="t" onclick="UT.hapus('${F.id}')">Hapus</button>` : ""}<button class="t" onclick="UT.tutup()">Batal</button><button class="t em" style="flex:1" id="ut-simpan" onclick="UT.simpanForm()">Simpan jadwal</button></div>`, 1);
  }
  function isi(k, v, ulang) { F[k] = k === "menit" ? batasMenit(v) : k === "dari" || k === "sampai" ? +v : v; if (ulang) { F.siswa = []; gForm(); } return F[k]; }
  function pil(id, ya) { F.siswa = ya ? [...new Set([...F.siswa, id])] : F.siswa.filter((x) => x !== id); $("ut-jml").textContent = F.siswa.length ? `(${F.siswa.length})` : ""; }
  function pilSemua() { const s = D.siswa.filter((q) => q.kelas_id === F.kelas).map((q) => q.id); F.siswa = F.siswa.length >= s.length ? [] : s; gForm(); }
  const jamTambah = (j, m) => { const [a, b] = j.split(":").map(Number), t = (a * 60 + b + m) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  async function simpanForm() {
    if (!F.siswa.length) return toast("Pilih siswanya dulu", "warn"); if (!F.tgl || !F.jam) return toast("Isi tanggal dan jamnya dulu", "warn"); if (!F.uji) return toast("Pilih pengujinya dulu", "warn");
    const b = $("ut-simpan"); b.disabled = true; const uji = D.guru.find((x) => x.id === F.uji);
    try {
      if (F.id) { const k = await segarkan(F.id); if (!k || k.st !== "Terjadwal") throw new Error("ujian ini sudah dimulai atau dihapus"); }
      const urutS = D.siswa.filter((x) => F.siswa.includes(x.id)), baris = (urutS.length ? urutS : [{ id: F.siswa[0], nama: (D.ujian[F.id] || {}).nama, kelas_id: F.kelas }]).map((s, i) => { const k = D.kelas.find((q) => q.id === s.kelas_id); return [F.id || idBaru() + i, { siswa: s.id, nama: s.nama, kelas: s.kelas_id, kelasNm: k ? kls(k.nama_kelas) : "", uji: uji.id, ujiNm: uji.nama, dari: F.dari, sampai: F.sampai, tgl: F.tgl, jam: jamTambah(F.jam, i * F.menit), menit: F.menit, st: "Terjadwal", oleh: STATE.guruNama || "", t: Date.now() }]; });
      const r = await supa.from("kuliah_pengaturan").upsert(baris.map(([id, n]) => ({ kunci: kUjian(id), nilai: n }))); if (r.error) throw new Error(r.error.message);
      baris.forEach(([id, n]) => (D.ujian[id] = n)); tutup(); D.tab = "jadwal"; if (D.saya && !baris.some(([, n]) => n.uji === STATE.guruId)) D.saya = false; toast(baris.length > 1 ? `${baris.length} jadwal tersimpan` : "Jadwal tersimpan", "ok"); gambar();
    } catch (x) { b.disabled = false; toast("Belum tersimpan: " + x.message, "err"); }
  }

  // ── suara ujian: hanya efek (detak, dentum, gong), tanpa melodi; detik berbunyi di 1 menit terakhir ──
  let SU=0,AC=null,dl=null;const SUN=["Penuh","Tanpa detik","Lembut","Mati"];
  function ac(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state=="suspended"&&!AC.startRendering)AC.resume().catch(()=>{});if(!AC.ujung){const k=AC.createDynamicsCompressor(),g=AC.createGain();g.gain.value=.9;g.connect(k);k.connect(AC.destination);AC.ujung=g}return AC}
  function nada(a,b,t,d,v,tipe){const x=ac(),o=x.createOscillator(),g=x.createGain(),m=x.currentTime+t;o.type=tipe||"sine";o.frequency.setValueAtTime(a,m);o.frequency.exponentialRampToValueAtTime(b,m+d);g.gain.setValueAtTime(.0001,m);g.gain.exponentialRampToValueAtTime(v,m+.008);g.gain.exponentialRampToValueAtTime(.0001,m+d);o.connect(g);g.connect(x.ujung);o.start(m);o.stop(m+d+.03)}
  function desis(fr,t,d,v){const x=ac(),n=Math.ceil(x.sampleRate*d),b=x.createBuffer(1,n,x.sampleRate),q=b.getChannelData(0),s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);s.buffer=b;f.type="bandpass";f.frequency.value=fr;g.gain.value=v;s.connect(f);f.connect(g);g.connect(x.ujung);s.start(x.currentTime+t)}
  const jantung=(v,t=0)=>{nada(95,48,t,.17,v);nada(230,90,t,.1,v*.55,"triangle");nada(80,42,t+.19,.2,v*.8);nada(190,75,t+.19,.11,v*.4,"triangle")};
  const tik=(v,g)=>{desis(g?2600:3400,0,.035,v*2);nada(g?1050:1400,700,0,.03,v*.5,"triangle")};
  const gong=(t,v)=>[1,1.52,2.41,3.86].forEach((k,i)=>nada(196*k,192*k,t,2.2-i*.4,v/(i+1)));
  const BUNYI={mulai(){tik(.5);gong(.12,.45)},tegur1(){nada(300,85,0,.45,.6,"triangle");jantung(.7,.4)},tegur2(){nada(340,70,0,.6,.75,"triangle");desis(500,0,.25,.7);jantung(.9,.4);jantung(1,.85)},lupa(){desis(260,0,.9,1.6);nada(190,38,0,1.2,.9,"sawtooth");nada(120,34,0,1.3,.9);jantung(.8,.95);jantung(.45,1.6)},tajwid(){nada(420,190,0,.16,.5,"triangle");nada(330,120,.15,.24,.55,"triangle")},betul(){desis(1500,0,.35,.35);nada(720,712,.05,.5,.3)},surah(){tik(.4,1);nada(880,874,.04,.6,.28)},selesai(){gong(0,.5);gong(.75,.35)},habis(){gong(0,.7);gong(.7,.7);gong(1.4,.8);jantung(1,.3)}};
  /* mode lembut untuk kelas kecil: ketukan halus, tanpa detak, jantung, dan warna merah */
  const LEMBUT={tegur1(){nada(430,370,0,.22,.22)},tegur2(){nada(400,340,0,.26,.24)},lupa(){nada(360,250,0,.4,.28)},tajwid(){nada(460,400,0,.16,.18)},habis(){gong(0,.3)}};
  function bunyi(k,m=SU){if(m==3)return;try{(m==2&&LEMBUT[k]||BUNYI[k])()}catch(e){}if(m<2&&(k=="lupa"||k=="tegur2"||k=="habis"))try{navigator.vibrate?.(k=="tegur2"?90:[180,90,260])}catch(e){}}
  /* dipanggil sekali tiap detik */
  function detik(d,lalu){if(SU==3)return;try{if(d<=0){if(lalu>0)bunyi("habis")}else if(!SU&&d<=60)tik(d<=10?1.5:1.1,d%2);if(SU>1)return;
  const g=Math.max(E.teg,d<=0||SU?0:d<=10?2:d<=60?1:0);if(g)jantung(g==2?.95:.6,.08);if(g==2)jantung(.8,.58)}catch(e){}}

  // ── ujian ──
  const hitS = (i) => { const a = [0, 0, 0, 0]; E.log.forEach((l) => { if (l.i === i) a[JL[l.j][1]]++; }); return a; };
  const aj = (k) => (E.lat && LT[E.lat - 1][0].replace("tegur3", "tegur") === k ? " aj" : "");
  function lat(a) { if (!E.lat) return true; const p = LT[E.lat - 1][0]; if (p === "bebas") return true; if (p.replace("tegur3", "tegur") !== a) { E.sal = 1; gUji(); return false; } E.sal = 0; if (p !== "tegur3" || E.teg === 2) E.lat++; return true; }
  const sisa = () => (E.jeda ? E.sisa : Math.round((E.akhir - Date.now()) / 1000)), jam = (d) => (d < 0 ? "−" : "") + String(Math.floor(Math.abs(d) / 60)).padStart(2, "0") + ":" + String(Math.abs(d) % 60).padStart(2, "0"), ketj = (d) => (E.jeda ? "Dijeda" : d <= 0 ? "Waktu habis" : "Sisa waktu");
  let iv = null, simpanT = 0, berubah = false, kirimJalan = null;
  function detak() {
    if (!E || E.tahap !== "jalan") return; const el = $("ut-jam"); if (!el) return; const d = sisa();
    el.textContent = jam(d); el.parentNode.classList.toggle("hb", d <= 0); el.parentNode.classList.toggle("ak", d > 0 && d <= 60 && !E.jeda && SU < 2);
    if (E.jeda) dl = null; else if (d !== dl) { detik(d, dl); dl = d; } $("ut-ketjam").textContent = ketj(d);
  }
  const jalanKini = () => ({ ix: E.ix, ayat: E.ayat, log: E.log, selesai: E.selesai, sisa: E.tahap === "jalan" ? sisa() : E.sisa, cat: E.cat, cr: E.cr, t: Date.now() });
  function simpanLokal() { if (E && !E.lat && E.id) lokalTulis({ id: E.id, th: D.th, sem: D.sem, guru: STATE.guruId, jalan: jalanKini() }); }
  async function simpanServer(paksa) {
    if (!E || E.lat || !E.id || kirimJalan || (!paksa && (!berubah || Date.now() - simpanT < 15000))) return kirimJalan;
    berubah = false; simpanT = Date.now(); const id = E.id;
    kirimJalan = tulis(id, { ...E.asal, st: "Berjalan", jalan: jalanKini(), t: Date.now() }).then(() => { if (E && E.id === id) E.awan = true; }, (x) => { berubah = true; if (E && E.id === id && E.awan !== false) { E.awan = false; toast("Internet terputus. Ujian tetap jalan, catatan aman di HP ini.", "warn"); } console.warn(x); }).finally(() => { kirimJalan = null; });
    return kirimJalan;
  }
  function bukaLayar() {
    if (!lay) { lay = document.createElement("div"); lay.className = "ut ut-layar"; lay.setAttribute("role", "dialog"); lay.setAttribute("aria-label", "Ujian tahfizh"); document.body.appendChild(lay); }
    lay.hidden = false; document.body.classList.add("ut-buka"); clearInterval(iv); let n = 0; iv = setInterval(() => { detak(); if (++n % 20 === 0) { simpanLokal(); simpanServer(); } }, 100);
    try { navigator.wakeLock?.request("screen").then((k) => { if (E) E.kunci = k; else k.release(); }).catch(() => {}); } catch (x) {}
    gUji(); lay.scrollTop = 0;
  }
  function tutupLayar() { clearInterval(iv); iv = null; try { E && E.kunci && E.kunci.release(); } catch (x) {} E = null; if (lay) { lay.hidden = true; lay.innerHTML = ""; } document.body.classList.remove("ut-buka"); }
  const dasar = (o) => ({ tahap: "jalan", teg: 0, ayat: 1, log: [], selesai: [], jeda: false, sisa: 0, cat: "", cr: false, lat: 0, sal: 0, ...o });
  async function mulai(id) {
    const ada = lokal(), x0 = D.ujian[id]; if (!x0 || !bolehUji(x0) || E) return;
    try { ac(); } catch (x) {}
    let x = x0; try { x = await segarkan(id); } catch (y) { if (!(ada && ada.id === id)) return toast("Belum bisa dimulai, periksa internet: " + y.message, "err"); }
    if (E) return;
    if (!x || selesai(x)) { toast(x ? "Ujian ini sudah selesai" : "Jadwal ini sudah dihapus", "warn"); return gambar(); }
    // catatan terbaru menang: perangkat ini atau server
    const l = ada && ada.id === id ? ada.jalan : null, j = [l, x.jalan].filter(Boolean).sort((a, b) => b.t - a.t)[0];
    const lanjutkan = () => {
      SU = tingkat(x.kelasNm) < 3 ? +D.atur.kecil : +D.atur.besar; const { jalan, ...asal } = x;
      E = dasar({ id, asal, nama: x.nama, uji: x.ujiNm, dari: x.dari, sampai: x.sampai, menit: x.menit, ix: x.dari });
      if (j) Object.assign(E, { ix: j.ix, ayat: j.ayat || 1, log: j.log || [], selesai: j.selesai || [], cat: j.cat || "", cr: !!j.cr });
      E.akhir = Date.now() + (j ? j.sisa * 1000 : x.menit * 6e4); dl = null; bunyi("mulai"); bukaLayar(); simpanLokal(); berubah = true; simpanServer(true);
    };
    if (ada && ada.id !== id && D.ujian[ada.id] && !selesai(D.ujian[ada.id])) { await simpanTertunda(ada); }
    if (!l && x.st === "Berjalan" && Date.now() - (x.t || 0) < 90000) return tanya("Ujian ini sedang berjalan", `${e(x.nama)} mungkin sedang diuji di HP lain. Lanjutkan di sini?`, "Lanjutkan", lanjutkan);
    lanjutkan();
  }
  // ujian lain yang tertinggal di perangkat ini dititipkan ke server dulu, supaya tidak tertimpa
  async function simpanTertunda(a) { const x = D.ujian[a.id]; if ((x.jalan || {}).t >= a.jalan.t) return; try { await tulis(a.id, { ...x, st: "Berjalan", jalan: a.jalan, t: Date.now() }); } catch (y) { console.warn(y); } }
  async function latihan() { if (E) return; try { ac(); } catch (x) {} try { await muatSurah(); } catch (x) { return toast(x.message, "err"); } SU = +D.atur.besar; E = dasar({ lat: 1, nama: "Siswa Latihan", uji: "", dari: 114, sampai: 112, menit: 5, ix: 114, akhir: Date.now() + 3e5 }); dl = null; bunyi("mulai"); bukaLayar(); }
  const keluarLat = () => { tutupLayar(); gambar(); };
  const ulangLat = () => { tutupLayar(); latihan(); };
  function gUji() {
    if (!E || !lay) return; const rl = $("ut-rl"), ra = $("ut-ay"), a = rl && rl.scrollLeft, b = ra && ra.scrollLeft, sama = ra && +ra.dataset.s === E.ix;
    lay.innerHTML = E.tahap === "jalan" ? uJalan() : uHasil();
    if (a && $("ut-rl")) $("ut-rl").scrollLeft = a; if ($("ut-ay")) $("ut-ay").scrollLeft = sama ? b : Math.max(0, (E.ayat - 4) * 45);
  }
  function uJalan() {
    const v = nh(hitS(E.ix)), d = sisa(), l = E.log.map((x, k) => ({ ...x, k })).reverse(), dt = daftar(E.dari, E.sampai), n = ay(E.ix), akhir = E.ix === E.sampai;
    return `<section class="pg uj ${E.teg && SU < 2 ? "gw" + E.teg : ""}"><div class="pg-a">${E.lat ? `<div class="lt ${E.sal ? "sa" : ""}" role="status"><div><small>${E.sal ? "Belum tepat, coba lagi" : `Latihan ${E.lat} dari ${LT.length}`}</small><b>${LT[E.lat - 1][1]}</b></div><button class="t k" onclick="UT.keluarLat()">Keluar</button></div>` : `${av(E.nama)}<div><h2>${e(E.nama)}</h2><p class="r">${e(pendek(E.uji))} · ${rentang(E)}</p></div>`}<div class="led ${d <= 0 ? "hb" : ""}${aj("jam")}" ${aj("jam") ? 'role="button" tabindex="0" onclick="UT.jamAkhir()"' : ""}><i></i><span id="ut-jam">${jam(d)}</span><small id="ut-ketjam">${ketj(d)}</small></div></div>
      <div class="rl" id="ut-rl">${dt.map((i) => { const s = E.selesai.includes(i); return `<button class="${s ? "sl" : ""} ${i === E.ix ? "on" : ""}" onclick="UT.surah(${i})"><b lang="ar" dir="rtl">${ar(i)}</b>${s ? "Nilai " + nh(hitS(i)) : su(i)}</button>`; }).join("")}</div>
      <div class="sr"><div class="kr"><b class="num">${E.selesai.length} / ${dt.length}</b>surah selesai<br>${E.log.filter((x) => JS[JL[x.j][1]][1]).length} kesalahan</div><div class="tg0"><div class="na" lang="ar" dir="rtl">${ar(E.ix)}</div><div class="nl">${su(E.ix)}</div></div>${cin(v, v, "nilai")}</div>
      <div class="ay ${n > 7 ? "pj" : ""}" id="ut-ay" data-s="${E.ix}" role="group" aria-label="Pilih ayat">${Array.from({ length: n }, (_, i) => `<button class="${E.ayat === i + 1 ? "on" : ""}${aj("ayat" + (i + 1))}" aria-label="Ayat ${i + 1}" aria-pressed="${E.ayat === i + 1}" onclick="UT.ayat(${i + 1})">${i + 1}</button>`).join("")}</div>
      <div class="pn"><div class="kc"><h3>Lupa atau salah, ayat ${E.ayat}<span class="gm" role="img" aria-label="${E.teg} dari 3 kesempatan">${[1, 2, 3].map((i) => `<i class="${i <= E.teg ? "is" : ""}"></i>`).join("")}</span></h3><button class="t mr${aj("tegur")}" onclick="UT.tegur()">${E.teg === 2 ? "Tetap salah, kurangi 3" : "Tegur, kesempatan " + (E.teg + 1)}</button><div class="bs"><button class="t hj${aj("sendat")}" style="flex:1" ${E.teg ? "" : "disabled"} onclick="UT.catat('sendat')">Bisa membetulkan</button><button class="t" ${E.teg ? "" : "disabled"} onclick="UT.batalTegur()">Batal</button></div></div>
      <div class="kc"><h3>Tajwid, ayat ${E.ayat}</h3><div class="tg">${["mad", "nun", "mim"].map((j) => `<button class="t${aj(j)}" onclick="UT.catat('${j}')"><b>−1</b>${JL[j][0]}</button>`).join("")}</div></div></div>
      <div class="bw"><button class="t em${aj("lanjut")}" onclick="UT.lanjut()">${akhir ? "Surah selesai" : "Surah selesai, lanjut"}</button><button class="t" onclick="UT.jeda()">${E.jeda ? "Lanjutkan" : "Jeda"}</button><button class="t" aria-label="Suara: ${SUN[SU]}" onclick="UT.gantiSuara()"><small>Suara</small>${SUN[SU]}</button><button class="t${aj("urung")}" aria-label="Urungkan catatan terakhir" ${E.log.length ? "" : "disabled"} onclick="UT.urung()">Urungkan</button><button class="t${aj("bebas")}" onclick="UT.minta()">Akhiri</button></div></section>
      <section class="k">${hd("nota", "Catatan kesalahan", E.log.length ? E.log.length + " catatan" : "Belum ada kesalahan. Barakallahu fiikum.")}${l.map((x) => { const p = JS[JL[x.j][1]][1]; return `<div class="bi"><span><b>${su(x.i)} ayat ${x.a}</b><br><span class="r">${JL[x.j][0]}</span></span><span class="bs" style="align-items:center"><span class="st ${x.j === "lupa" ? "m" : x.j === "sendat" ? "" : "w"}">${p ? "−" + p : "0"}</span><button class="t k" aria-label="Hapus catatan ${su(x.i)} ayat ${x.a}" onclick="UT.buangCatatan(${x.k})">Hapus</button></span></div>`; }).join("")}</section>`;
  }
  const ubah = () => { berubah = true; simpanLokal(); gUji(); };
  function catat(j) { if (j !== "lupa" && !lat(j)) return; E.log.push({ i: E.ix, a: E.ayat, j }); if (j === "lupa" || j === "sendat") E.teg = 0; bunyi(j === "lupa" ? "lupa" : j === "sendat" ? "betul" : "tajwid"); ubah(); if (j === "lupa" && SU < 2) lay.querySelector(".pg").classList.add("gt"); }
  function tegur() { if (!lat("tegur")) return; if (++E.teg >= 3) catat("lupa"); else { bunyi("tegur" + E.teg); gUji(); } }
  function batalTegur() { if (lat("batal")) { E.teg = 0; gUji(); } }
  function ayat(i) { if (lat("ayat" + i)) { E.ayat = i; E.teg = 0; gUji(); } }
  function surah(i) { if (lat("surah")) { E.ix = i; E.teg = 0; E.ayat = 1; gUji(); } }
  function buangCatatan(k) { if (E.lat && LT[E.lat - 1][0] !== "bebas") return lat("hapus"); E.log.splice(k, 1); ubah(); }
  function urung() { if (!lat("urung")) return; const x = E.log.pop(); if (x) { E.ix = x.i; E.ayat = x.a; E.teg = 0; ubah(); } }
  function lanjut() {
    if (!lat("lanjut")) return; if (!E.selesai.includes(E.ix)) E.selesai.push(E.ix); const dt = daftar(E.dari, E.sampai), q = dt.indexOf(E.ix); E.teg = 0;
    if (q < dt.length - 1) { E.ix = dt[q + 1]; E.ayat = 1; bunyi("surah"); ubah(); const r = $("ut-rl"), o = r.querySelector(".on"); if (o) r.scrollLeft = o.offsetLeft - r.offsetLeft - 90; }
    else if (E.selesai.length < dt.length) { ubah(); minta(); } else akhiri();
  }
  function minta() { if (!lat("akhiri")) return; const n = daftar(E.dari, E.sampai).length - new Set([...E.selesai, ...E.log.map((l) => l.i)]).size; tanya("Akhiri ujian sekarang?", n ? `Masih ada ${n} surah yang belum diuji. Nilainya dikosongkan.` : "Semua surah sudah diuji.", "Akhiri ujian", akhiri, "Lanjut menguji"); }
  function jeda() { if (!lat("jeda")) return; if (E.jeda) { E.akhir = Date.now() + E.sisa * 1000; E.jeda = false; } else { E.sisa = sisa(); E.jeda = true; } ubah(); }
  function gantiSuara() { SU = (SU + 1) % 4; gUji(); bunyi("tegur1"); }
  function jamAkhir() { if (lat("jam")) { E.jeda = false; E.akhir = Date.now() + 1e4; dl = null; gUji(); } }
  function akhiri() { if (!E) return; bunyi("selesai"); E.sisa = sisa(); E.log.forEach((l) => { if (!E.selesai.includes(l.i)) E.selesai.push(l.i); }); const dt = daftar(E.dari, E.sampai); E.selesai.sort((a, b) => dt.indexOf(a) - dt.indexOf(b)); E.jeda = true; E.tahap = "hasil"; berubah = true; simpanLokal(); gUji(); lay.scrollTop = 0; }
  function kembali() { Object.assign(E, { tahap: "jalan", jeda: false, akhir: Date.now() + E.sisa * 1000 }); dl = null; gUji(); lay.scrollTop = 0; }
  const nilaiKini = () => rt(E.selesai.map((i) => nh(hitS(i))));
  function uHasil() {
    const n = nilaiKini(), jml = daftar(E.dari, E.sampai).length, bel = jml - E.selesai.length, B = D.atur.lulus, ok = n >= B, kos = n == null ? "disabled" : "";
    return `<section class="pg"><div class="pg-a"><img src="assets/beranda/medali.webp" alt="" style="width:104px;height:104px;filter:drop-shadow(0 8px 8px #0008)"><div><p class="r">${E.lat ? "Hasil latihan" : "Hasil ujian tahfizh"}</p><h2 style="font-size:24px">${e(E.nama)}</h2><p class="r">${E.selesai.length} dari ${jml} surah${E.lat ? "" : ` · ${jam(E.menit * 60 - E.sisa)} dari ${E.menit} menit`}</p><p style="font:700 24px var(--sr);color:#f8dfa0;margin-top:6px">${pred(n)}</p></div><div style="width:132px;height:132px;font-size:38px;display:grid">${cin(n, f(n), "nilai")}</div></div>
      ${E.lat ? `<p class="sr1"><b>Latihan selesai.</b> Di ujian asli, penguji memilih Lulus atau Mengulang di sini, lalu nilainya masuk Hasil.</p><div class="bw"><button class="t em" onclick="UT.keluarLat()">Selesai latihan</button><button class="t" onclick="UT.ulangLat()">Ulangi latihan</button></div></section>` : `<p class="sr1"><b>Saran:</b> ${bel ? `lanjutkan, ${bel} surah belum diuji` : ok ? `Lulus, mencapai batas ${B}` : `Mengulang, di bawah batas ${B}`}</p><div class="bw" id="ut-putus"><button class="t ${!bel && ok ? "em" : "hj"}" ${kos} onclick="UT.kirim('Lulus')">Lulus, simpan nilai</button><button class="t ${!bel && !ok ? "em" : "mr"}" ${kos} onclick="UT.kirim('Mengulang')">Mengulang</button><button class="t ${bel ? "em" : ""}" onclick="UT.kembali()">Kembali ke ujian</button></div></section>
      <section class="k">${hd("jurnal", "Catatan penguji", "Boleh kosong. Terbaca oleh musyrif.")}<label class="f"><textarea id="ut-cat" rows="3" maxlength="300" aria-label="Catatan penguji" placeholder="Tulis yang perlu dilatih" oninput="UT.tulisCat(this.value)">${e(E.cat)}</textarea></label><div class="bs" style="margin:12px 0">${CEPAT.map((x, i) => `<button class="t k" onclick="UT.cepat(${i})">${x}</button>`).join("")}</div><label class="ce"><input type="checkbox" ${E.cr ? "checked" : ""} onchange="UT.centang(this.checked)"> Cantumkan catatan ini di rapor</label></section>
      <section class="k">${hd("nota", "Rincian per surah", bel ? "Surah yang belum diuji tetap kosong" : "")}<div class="gl rc">${tabel(E.selesai, hitS)}</div></section>`}`;
  }
  const tulisCat = (v) => { E.cat = v; berubah = true; }, centang = (v) => { E.cr = v; berubah = true; };
  function cepat(i) { const c = E.cat.trim(); if (!c.includes(CEPAT[i])) E.cat = ((c ? c.replace(/[.\s]*$/, ". ") : "") + CEPAT[i] + ".").slice(0, 300); $("ut-cat").value = E.cat; berubah = true; }
  async function kirim(st) {
    if (!E || E.kirim || E.lat) return; E.kirim = true; simpanLokal(); const tb = lay.querySelectorAll("#ut-putus button"); tb.forEach((x) => (x.disabled = true));
    const id = E.id, s = E.asal.siswa, per = {}; E.selesai.forEach((i) => (per[i] = hitS(i)));
    try {
      if (kirimJalan) await kirimJalan; // simpanan berkala yang masih terkirim jangan menimpa hasil akhir
      await tulis(id, { ...E.asal, st, hasil: { n: Math.round(nilaiKini() * 100) / 100, per, cat: E.cat.trim(), cr: E.cr, lama: E.menit * 60 - E.sisa, oleh: STATE.guruNama || "", t: Date.now() }, t: Date.now() });
    } catch (x) { E.kirim = false; gUji(); return toast("Nilai belum tersimpan, catatannya aman di HP ini. Coba lagi: " + x.message, "err"); }
    lokalTulis(null); let pesan = `Nilai ${E.nama} tersimpan`; tutupLayar(); D.tab = "hasil";
    if (st === "Lulus") { try { await _kvGabung(kPakai(), { [s]: id }); D.pakai[s] = id; } catch (x) { pesan += ", tetapi nilai yang dipakai perlu dipilih di Hasil"; } }
    toast(pesan, "ok"); if ($("ut-hal")) gambar();
  }

  // ── menu samping, pencarian, dan pengingat di Beranda ──
  function pasangMenu() {
    if (typeof RG_IKON !== "undefined") RG_IKON[HAL] = '<path d="M12 5.500C10 4 7 3.500 3.500 4v12.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V4C17 3.500 14 4 12 5.500z"/><path d="M12 5.500V18M8 21h8"/>';
    const asli = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asli.apply(this, arguments);
      try {
        const nav = qs("nav-list"); if (!nav || !RG.siap || STATE.ruang !== RUANG || nav.querySelector(`[data-key="${HAL}"]`)) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === HAL ? " active" : ""); el.dataset.key = HAL; el.innerHTML = `${rgSvg(HAL)}<span>Ujian Tahfizh</span>`; el.onclick = buka;
        const s = nav.querySelector('[data-key="jadwal-ujian"],[data-key="ujian"]'); if (s) s.after(el); else nav.appendChild(el);
      } catch (x) { console.warn("Menu Ujian Tahfizh:", x); }
      return h;
    };
    if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Ujian Tahfizh", i: "📖", l: "Menu kiri › Asesmen & Ujian › Ujian Tahfizh", k: "ujian tahfizh hafalan surah penguji jadwal latihan ekspor pdf excel wa koordinator nilai quran", s: () => STATE.ruang === RUANG, a: () => buka() });
    if (typeof window.renderDashboard === "function") { const a = window.renderDashboard; window.renderDashboard = async function () { const r = await a.apply(this, arguments); ingat().catch((x) => console.warn("Pengingat ujian tahfizh:", x)); return r; }; }
  }
  const ING = { t: 0, k: "", d: null };
  async function ingat() {
    const hal = $("page-dashboard"); if (!hal) return; const lama = $("ut-ingat"); if (!RG.siap || STATE.ruang !== RUANG || !STATE.guruId) return lama && lama.remove();
    const [th, s] = semKini(), k = [th, s, STATE.guruId].join("|");
    if (ING.k !== k || Date.now() - ING.t > 600000) { // hanya jadwal milik penguji ini yang dibaca
      ING.d = unwrap(await supa.from("kuliah_pengaturan").select("nama:nilai->>nama,tgl:nilai->>tgl,jam:nilai->>jam,dari:nilai->dari,sampai:nilai->sampai,st:nilai->>st").like("kunci", `tahfizh:ujian:${th}:${s}:%`).eq("nilai->>uji", STATE.guruId).in("nilai->>st", ["Terjadwal", "Berjalan"])); ING.k = k; ING.t = Date.now();
    }
    const d = ING.d.filter((x) => x.st === "Berjalan" || x.tgl >= tanggalISO()).sort((a, b) => (b.st === "Berjalan") - (a.st === "Berjalan") || (a.tgl + a.jam).localeCompare(b.tgl + b.jam)); $("ut-ingat")?.remove(); if (!d.length) return;
    await muatSurah(); const x = d[0], el = document.createElement("div"); el.id = "ut-ingat"; el.className = "ut ut-ingat"; $("ut-ingat")?.remove();
    el.innerHTML = `<div class="nx">${g("mushaf")}<div><small>${x.st === "Berjalan" ? "Ujian belum selesai" : `Ujian tahfizh · ${x.tgl === tanggalISO() ? "Hari ini" : tg(x.tgl, { weekday: "long", day: "numeric", month: "long" })}, ${e(x.jam)}`}</small><strong>${e(x.nama)}</strong><span>${rentang(x)}${d.length > 1 ? ` · ${d.length - 1} jadwal lagi` : ""}</span></div><button class="t em" onclick="UT.buka()">Buka</button></div>`;
    const awal = hal.querySelector(".dash-hero"); if (awal) awal.after(el); else hal.prepend(el);
  }
  addEventListener("pagehide", simpanLokal); document.addEventListener("visibilitychange", () => { if (document.hidden) simpanLokal(); });
  if (typeof renderSidebar === "function" && typeof RG !== "undefined") pasangMenu();

  return { buka, muat, tab: (k) => { D.tab = k; gambar(); }, saring: (v) => { D.fKelas = v; gambar(); }, punya: (v) => { D.saya = v; gambar(); }, gantiSem: (v) => { [D.th, D.sem] = v.split("|"); muat(); }, simpanAtur, aturSuara: (k, i) => { bunyi("tegur1", i); simpanAtur({ [k]: i }); }, koor, pakai, rinci, hapus, ekspor, isiEkspor, pdf, excel, wa, salinTeks, _htmlPdf: () => htmlPdf(barisEkspor()), _teksWa: teksWa, form, isi, pil, pilSemua, simpanForm, tutup, ya, bunyi: (k, m) => bunyi(k, m), mulai, latihan, keluarLat, ulangLat, surah, ayat, tegur, catat, batalTegur, lanjut, urung, jeda, gantiSuara, minta, jamAkhir, buangCatatan, kembali, tulisCat, centang, cepat, kirim, _uji: () => E, _d: D,
    alat: { daftarKoor, D, ambil,
 e, $, f, rt, nh, pred, su, ar, daftar, tingkat, kls, pendek, tg, lihat, kepala, kelola, semKini, semGeser, semNm, semua, selesai, g, av, cin, hd, ang, opsi, opsiSurah, kosong, dialog, tanya, tutup, lembaga, RUANG } };
})();
