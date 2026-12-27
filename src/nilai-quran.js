// ============================================================
//  NILAI & RAPOR QUR'AN (ruang Paket A). Gaya & alat bersama: src/ujian-tahfizh.js + .css. Uji: .claude/bahan-rapor/
//  • Hafalan: nilai surah dari Ujian Tahfizh yang dipilih guru (terkunci di sini); surah yang belum diuji boleh diisi musyrif.
//  • Tamhid: 100 − 5 tiap kesalahan, materi per kelas & semester (semester I dari berkas PENILAIAN TAMHID SMT I).
//  • Pencapaian = halaman/materi dicapai ÷ target × 100 (paling tinggi 100). Nilai Hafalan & Tamhid = rata-rata pencapaian dan kelancaran.
//    Nilai Akhir = 20% hafalan + 80% tamhid (berkas rapor qur'an 2026).
//  • Yang mengisi: musyrif halaqahnya (kv "musyrif:halaqah", menu Rangkuman › Data Halaqah) atau pengelola tahfizh. Yang mengesahkan: pengelola.
//  • Setelah disahkan isian terkunci; bila nilai ujian/target berubah sesudahnya, status jadi "Berubah" dan rapor tertahan sampai disahkan lagi.
//  Data (kuliah_pengaturan, per ruang):
//    "tahfizh:nilai:<TP>:<sem>:<siswaId>" → { h:{surah:[lupa,dibetulkan,mad,nunmim]|null}, t:{idMateri:salah|null}, hal, mat, dh, db, sah:{oleh,t,s}|null, oleh, wkt }
//    "tahfizh:materi:<TP>:<sem>"          → { [tingkat]: { hal, mat, kh, kt, mt:[{i,n}] } }
// ============================================================
const NQ = (() => {
  const A = UT.alat, { D, e, $, f, rt, nh, pred, su, ar, kls, pendek, tg, tingkat, kelola, lihat, semKini, semGeser, semNm, semua, selesai, g, av, cin, hd, ang, opsi, kosong, dialog, tanya, tutup } = A;
  const HAL = "nilai-quran", JS = [["Lupa", "−3 tiap kali"], ["Dibetulkan", "Tidak dikurangi"], ["Mad", "−1 tiap kali"], ["Nun & Mim", "−1 tiap kali"]];
  const N = { nilai: {}, materi: {}, halaqah: [], hq: null, agama: {}, pr: {}, tab: "nilai", kel: null, id: "", mode: "h", ix: "", tk: 1, siap: false, galat: "", urut: 0 };
  const KLS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam"];

  // ── materi & target bawaan (dari berkas pengguna; semester II baru ada targetnya, daftar materinya diisi koordinator) ──
  const BM = { 1: ["Mengenal huruf hijaiyah", "Membedakan hamzah dengan ain", "Membedakan ha dengan Ha", "Membedakan qaf dengan kaf", "Membedakan tsa, sin, syin, dan shad", "Membedakan dzal, zai, jim, dan zho", "Membaca tiga huruf bersambung"], 2: ["Huruf mad tanpa tanda sukun", "Mengenal fathatain", "Mengenal kasratain", "Mengenal dhammatain", "Lin pada huruf ya", "Lin pada huruf waw", "Membaca mim sukun"], 3: ["Huruf bertasydid", "Alif lam qamriyah", "Waqaf pada mad aridh lissukun", "Waqaf pada mad iwadh", "Waqaf pada huruf ة", "Waqaf pada huruf ت", "Ghunah pada nun dan mim bertasydid", "Idgham bighunnah", "Qalqalah kubra"], 4: ["Mad lazim kalimi mutsaqqal", "Mad farqi", "Mad lazim kalimi mukhaffaf", "Mad tamkin", "Saktah", "Mad shilah thawilah", "Waqaf pada nun bertasydid", "Waqaf pada hukum ikhfa", "Waqaf pada “Al Haqq”"], 5: ["Ra tebal", "Ra tipis", "Ra boleh tebal dan tipis", "ائت", "Ra dibaca tebal pada ارجعوا", "Hamzah washal pada fiil amr", "اسمه", "Ta ta’nits dibaca izhar", "Idgham mutajanisain", "سلا سلا", "لاتأمنا", "مجرىها"], 6: ["Huruf", "Harakat", "Mad", "Nun sukun/tanwin", "Mim sukun", "Tebal & tipis"] };
  const BT = { ganjil: ["", "Jilid 2: tiga huruf bersambung", "Jilid 3: mim sukun", "Jilid 4: izhar halqi", "Jilid 5: waqaf pada Al Haqq", "Selesai jilid 5", "Selesai juz 2"], genap: ["", "Selesai jilid 2", "Selesai jilid 3", "Selesai jilid 4", "Jilid 5: huruf muqatha’ah", "Selesai juz 1", "Selesai juz 3"] };
  const bawaan = (k, sem) => ({ hal: k === 1 && sem === "ganjil" ? 2 : null, mat: null, kh: k === 1 && sem === "ganjil" ? "Surah Al-Kafirun" : "", kt: (BT[sem] || [])[k] || "", mt: sem === "ganjil" ? (BM[k] || []).map((n, i) => ({ i: "b" + (i + 1), n })) : [] });
  const target = (k) => { const x = { ...bawaan(k, D.sem), ...(N.materi[k] || {}) }; x.jm = x.mat || x.mt.length || null; return x; };

  // ── data ──
  const kN = (id) => `tahfizh:nilai:${D.th}:${D.sem}:${id}`, kM = () => `tahfizh:materi:${D.th}:${D.sem}`;
  const bersih = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v != null));
  async function muat(segar) {
    const ini = ++N.urut;
    try {
      const jadi = await A.ambil(segar); if (!jadi || ini !== N.urut) return; if (D.galat) throw new Error(D.galat);
      const [n, kv] = (await Promise.all([
        supa.from("kuliah_pengaturan").select("kunci,nilai").like("kunci", `tahfizh:nilai:${D.th}:${D.sem}:%`),
        supa.from("kuliah_pengaturan").select("kunci,nilai").in("kunci", [kM(), "musyrif:halaqah"]),
      ])).map(unwrap);
      if (ini !== N.urut) return;
      N.nilai = Object.fromEntries(n.filter((x) => x.nilai).map((x) => [x.kunci.split(":").pop(), x.nilai]));
      N.materi = (kv.find((x) => x.kunci === kM()) || {}).nilai || {}; N.halaqah = ((kv.find((x) => x.kunci === "musyrif:halaqah") || {}).nilai || {}).h || []; N.agama = {};
      susunHalaqah(); pulihkan(); N.siap = true; N.galat = "";
    } catch (x) { console.error(x); if (ini !== N.urut) return; N.galat = x.message || String(x); N.siap = false; }
    gambar();
  }
  // pencocokan nama halaqah ↔ siswa memakai fungsi menu Rangkuman (data sementaranya dikembalikan lagi)
  function susunHalaqah() {
    N.hq = {}; if (typeof _rmSusun !== "function") return; const a = RKS.data, b = RM.halaqah;
    try { RKS.data = { santri: D.siswa.map((s) => ({ id: s.id, nama: s.nama, kelas: nmKelas(s) })) }; RM.halaqah = { h: N.halaqah }; _rmSusun().h.forEach((x, i) => x.anggota.forEach((y) => { if (y.s) N.hq[y.s.id] = { i, n: x.n, m: x.m }; })); }
    catch (x) { console.warn("Halaqah:", x); } finally { RKS.data = a; RM.halaqah = b; }
  }
  const nmKelas = (s) => (D.kelas.find((k) => k.id === s.kelas_id) || {}).nama_kelas || "", tk = (s) => tingkat(nmKelas(s));
  const siswa = (id) => D.siswa.find((s) => s.id === id), saya = (m) => typeof _rmSaya === "function" && !!m && _rmSaya(m);
  const milik = (id) => !lihat() && (kelola() || saya((N.hq[id] || {}).m)), bolehIsi = (id) => milik(id) && !(N.nilai[id] || {}).sah;
  const urutS = (a) => a.slice().sort((x, y) => tk(x) - tk(y) || nmKelas(x).localeCompare(nmKelas(y)) || x.nama.localeCompare(y.nama, "id"));
  const kelompok = () => urutS(D.siswa.filter((s) => { const [j, v] = (N.kel || "").split("|"); return j === "h" ? String((N.hq[s.id] || {}).i) === v : j === "k" ? s.kelas_id === v : true; }));
  function pilKel(semuaJuga) {
    const h = N.halaqah.map((x, i) => [`h|${i}`, `Halaqah ${x.n} · ${pendek(x.m)}`, x.m]).sort((a, b) => saya(b[2]) - saya(a[2]));
    return `<select class="pk" aria-label="Kelompok siswa" onchange="NQ.kel(this.value)">${opsi([...(semuaJuga ? [["", "Semua siswa"]] : []), ...D.kelas.map((k) => [`k|${k.id}`, kls(k.nama_kelas)]), ...h], N.kel || "")}</select>`;
  }

  // ── hitungan ──
  function hit(s) {
    const x = N.nilai[s.id] || {}, u = D.ujian[D.pakai[s.id]], uji = u && u.hasil ? u.hasil : null, T = target(tk(s)), h = { ...bersih(x.h), ...(uji ? uji.per : {}) }, t = Object.fromEntries(Object.entries(bersih(x.t)).filter(([k]) => T.mt.some((m) => m.i === k)));
    const kh = rt(Object.values(h).map(nh)), kt = rt(Object.values(t).map((v) => Math.max(0, 100 - 5 * v))), cap = (v, b) => (v == null || !b ? null : Math.min(100, (v / b) * 100)), ph = cap(x.hal, T.hal), pt = cap(x.mat, T.jm);
    const H = kh == null || ph == null ? null : (kh + ph) / 2, B = kt == null || pt == null ? null : (kt + pt) / 2, perlu = Math.min(x.mat == null ? 1e9 : Math.floor(x.mat), T.mt.length), z = { x, T, uji, h, t, kh, kt, ph, pt, H, B };
    const punya = semua().some((q) => q.siswa === s.id && selesai(q));
    z.kurang = kh == null ? (punya ? "Pilih nilai ujian" : "Hafalan belum diuji") : !T.hal ? "Target halaman belum diisi" : x.hal == null ? "Isi halaman hafalan" : !T.mt.length ? "Materi tamhid belum diisi" : x.mat == null ? "Isi materi dicapai" : kt == null || Object.keys(t).length < perlu ? "Tamhid belum lengkap" : "";
    z.A = H == null || B == null || z.kurang ? null : H * 0.2 + B * 0.8;
    z.sidik = [Object.entries(h).sort().join("/"), Object.entries(t).sort().join("/"), x.hal, x.mat, T.hal, T.jm].join("#");
    z.st = x.sah ? (z.A != null && x.sah.s === z.sidik ? "sah" : "ubah") : z.A == null ? "kurang" : "tunggu"; return z;
  }
  const STT = { sah: ["Disahkan", ""], ubah: ["Berubah, periksa lagi", "m"], tunggu: ["Menunggu disahkan", "w"] }, chip = (z) => { const [a, b] = STT[z.st] || [z.kurang, "m"]; return `<span class="st ${b}">${a}</span>`; };

  // ── simpan otomatis: draf di perangkat dulu, ke server 0,7 detik setelah ketukan terakhir ──
  const KS = "nq:tunda", tunda = {}, jam = {}, kirimKini = {}; let gagal = false;
  const kd = (id) => kN(id);
  function drafTulis() { try { const o = Object.keys(tunda).length ? JSON.stringify({ guru: STATE.guruId, isi: tunda }) : ""; if (o) localStorage.setItem(KS, o); else localStorage.removeItem(KS); } catch (x) {} }
  function pulihkan() {
    let d = null; try { d = JSON.parse(localStorage.getItem(KS)); } catch (x) {} if (d && d.guru === STATE.guruId) Object.entries(d.isi || {}).forEach(([k, v]) => { if (!tunda[k]) tunda[k] = v; });
    Object.entries(tunda).forEach(([k, v]) => { const id = k.split(":").pop(); if (k !== kd(id) || !siswa(id)) return; if ((N.nilai[id] || {}).sah) { delete tunda[k]; return; } gabung(id, v); jadwalkan(k); }); drafTulis();
  }
  function gabung(id, p) { const x = N.nilai[id] || (N.nilai[id] = {}); Object.entries(p).forEach(([k, v]) => { x[k] = k === "h" || k === "t" ? { ...(x[k] || {}), ...v } : v; }); return x; }
  function ubah(id, p) {
    if (!bolehIsi(id)) return; const x = gabung(id, p), k = kd(id), q = tunda[k] || (tunda[k] = {});
    Object.keys(p).forEach((b) => (q[b] = b === "h" || b === "t" ? { ...x[b] } : x[b])); drafTulis(); jadwalkan(k); status();
  }
  function jadwalkan(k, ms = 700) { clearTimeout(jam[k]); jam[k] = setTimeout(() => kirim(k), ms); }
  async function kirim(k) {
    clearTimeout(jam[k]); if (kirimKini[k]) { await kirimKini[k]; } if (!tunda[k]) return true;
    const isi = tunda[k]; delete tunda[k]; status(1);
    const p = (kirimKini[k] = _kvGabung(k, { ...isi, oleh: STATE.guruNama || "", wkt: Date.now() }).then(() => { gagal = false; return true; }, (x) => { console.warn("Nilai Qur'an:", x); tunda[k] = { ...isi, ...(tunda[k] || {}) }; if (!gagal) toast("Belum terkirim, isian aman di HP ini. Dicoba lagi otomatis.", "warn"); gagal = true; jadwalkan(k, 15000); return false; }));
    const ok = await p; delete kirimKini[k]; drafTulis(); status(); return ok;
  }
  function status(sedang) { const s = $("nq-st"); if (s) { const n = Object.keys(tunda).length; s.textContent = gagal && n ? "Belum terkirim, aman di HP ini" : sedang || n ? "Menyimpan…" : "Tersimpan otomatis"; } }
  addEventListener("online", () => Object.keys(tunda).forEach((k) => kirim(k)));
  document.addEventListener("visibilitychange", () => { if (document.hidden) Object.keys(tunda).forEach((k) => kirim(k)); });

  // ── halaman ──
  function buka(tab) {
    if (STATE.ruang !== A.RUANG) return toast("Nilai & Rapor Qur'an ada di ruang Paket A", "warn");
    if (typeof _jurnalTertundaMengunci === "function" && _jurnalTertundaMengunci()) { tampilkanJurnalTertunda(); toast("Lengkapi jurnal tertunda dulu ya — menu lain terbuka setelahnya", "warn"); return; }
    if (STATE.currentPage === "absensi-guru" && typeof stopGPSMonitor === "function") stopGPSMonitor();
    if (typeof tab === "string") N.tab = tab;
    _rgBukaHal(HAL, "Nilai & Rapor Qur'an", `<div class="ut" id="nq-hal"><div class="k"><p class="r">Memuat nilai Qur'an…</p></div></div>`); muat();
  }
  function gambar() {
    const w = $("nq-hal"); if (!w) return;
    if (!N.siap) { w.innerHTML = `<div class="k">${kosong("lonceng", "Belum bisa dimuat", `${e(N.galat)}<div class="bs" style="justify-content:center;margin-top:12px"><button class="t em" onclick="NQ.muat(1)">Coba lagi</button></div>`)}</div>`; return; }
    if (N.kel == null) { const i = N.halaqah.findIndex((x) => saya(x.m)); N.kel = i >= 0 ? `h|${i}` : D.kelas[0] ? `k|${D.kelas[0].id}` : ""; }
    if (N.tab === "nilai" || N.tab === "rapor") { const K = kelompok(); if (!K.some((s) => s.id === N.id)) { N.id = (K[0] || {}).id || ""; N.ix = ""; } }
    const pc = $("page-container"), gr = pc ? pc.scrollTop : 0, sg = w.querySelector(".sg"), sl = sg ? sg.scrollTop : 0, ak = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : "";
    const kini = semKini(), P = [semGeser(kini, -1), kini, semGeser(kini, 1)]; if (!P.some((x) => x[0] === D.th && x[1] === D.sem)) P.push([D.th, D.sem]);
    w.innerHTML = `<header class="sb"><p class="sb-s">Paket A · Kelas 1–6</p><h1>Nilai &amp; Rapor Qur’an</h1><div class="bs" style="margin-top:10px"><select aria-label="Semester" onchange="NQ.gantiSem(this.value)">${opsi(P.map((x) => [x.join("|"), semNm(...x)]), D.th + "|" + D.sem)}</select></div></header>
      <div class="pl">${[["nilai", "Nilai"], ["rekap", "Rekap"], ["rapor", "Rapor"], ["materi", "Materi & target"]].map(([k, j]) => `<button class="${N.tab === k ? "on" : ""}" aria-pressed="${N.tab === k}" onclick="NQ.tab('${k}')">${j}</button>`).join("")}</div>${{ nilai: gNilai, rekap: gRekap, rapor: gRapor, materi: gMateri }[N.tab]()}`;
    if (pc) pc.scrollTop = gr; const s2 = w.querySelector(".sg"); if (s2) s2.scrollTop = sl; if (ak) { const q = w.querySelector(`[data-f="${ak}"]`); if (q) q.focus({ preventScroll: true }); }
    status(); if (N.tab === "rapor") pasangRapor();
  }

  function kunjungi(tab, id) { N.tab = tab; N.id = id; N.ix = ""; if (!N.kel || !kelompok().some((s) => s.id === id)) N.kel = "k|" + siswa(id).kelas_id; gambar(); }

  // ── tab Nilai ──
  const geser = () => `<button class="t k" aria-label="Siswa sebelumnya" onclick="NQ.geser(-1)">‹</button>`, geserL = () => `<button class="t k" aria-label="Siswa berikutnya" onclick="NQ.geser(1)">›</button>`;
  function gNilai() {
    const K = kelompok(), s = siswa(N.id); if (!s) return `<section class="k"><div class="bs">${pilKel()}</div>${kosong("mushaf", "Belum ada siswa", "Pilih kelas atau halaqah lain.")}</section>`;
    const z = hit(s), x = z.x, h = N.mode === "h", hq = N.hq[s.id], b = bolehIsi(s.id), m = b ? "" : "disabled";
    const L = h ? Object.keys(z.h).map(Number).sort((p, q) => q - p).map((n) => ({ k: String(n), n: su(n), a: ar(n), v: nh(z.h[n]), kunci: !!(z.uji && z.uji.per[n]) })) : z.T.mt.map((q) => ({ k: q.i, n: q.n, v: z.t[q.i] == null ? null : Math.max(0, 100 - 5 * z.t[q.i]) }));
    if (!L.some((q) => q.k === N.ix)) N.ix = ((L.find((q) => q.v == null) || L[0]) || {}).k || ""; const p = L.find((q) => q.k === N.ix), kc = p && p.kunci, mm = b && !kc ? "" : "disabled";
    const pm = (i, l) => `<span class="pm"><button class="t k" data-f="k${i}" aria-label="Kurangi ${l}" ${mm} onclick="NQ.ub(${i},-1)">−</button><button class="t hj k" data-f="t${i}" aria-label="Tambah ${l}" ${mm} onclick="NQ.ub(${i},1)">+</button></span>`;
    const angka = (k, l, t, v, sat) => `<div class="bi"><span>${l}<br><span class="r">${t ? `Target ${f(t)} ${sat}` : "Target belum diisi"}</span></span><input type="number" min="0" max="999" step="any" inputmode="decimal" data-f="${k}" aria-label="${l}" ${m} value="${v == null ? "" : v}" onchange="NQ.angka('${k}',this.value)"></div>`;
    const info = x.sah ? `Sudah disahkan ${e(pendek(x.sah.oleh))}. ${kelola() && !lihat() ? "Buka lagi lewat Rekap bila perlu diubah." : "Hubungi koordinator bila perlu diubah."}` : !milik(s.id) ? (hq ? `Diisi oleh musyrifnya, ${e(pendek(hq.m))}.` : "Siswa ini belum masuk halaqah. Atur di Rangkuman, bagian Data Halaqah.") : "";
    return `<div class="gd"><section class="k"><div class="bs" style="margin-bottom:12px">${pilKel()}<select class="pk" aria-label="Siswa" onchange="NQ.siswa(this.value)">${opsi(K.map((q) => [q.id, q.nama]), s.id)}</select></div>
      <div class="hd">${geser()}${av(s.nama)}<div><h2>${e(s.nama)}</h2><p class="r">${e(kls(nmKelas(s)))}${hq ? ` · Halaqah ${e(hq.n)}` : ""} · ${K.findIndex((q) => q.id === s.id) + 1} dari ${K.length}</p></div>${geserL()}</div>${info ? `<p class="ct" style="margin-bottom:12px">${info}</p>` : ""}
      <div class="pl"><button class="${h ? "on" : ""}" aria-pressed="${h}" onclick="NQ.mode('h')">Hafalan</button><button class="${h ? "" : "on"}" aria-pressed="${!h}" onclick="NQ.mode('t')">Tamhid</button></div>
      ${L.length ? `<div class="sg">${L.map((q) => `<button class="${q.k === N.ix ? "on" : ""} ${h ? "" : "tm"}" onclick="NQ.pilih('${e(q.k)}')">${h ? `<em lang="ar" dir="rtl">${q.a}</em>` : ""}<span>${e(q.n)}</span><b>${q.v == null ? "Belum" : q.v}</b></button>`).join("")}</div>` : kosong(h ? "mushaf" : "nota", h ? "Belum ada surah yang dinilai" : "Materi tamhid belum diisi", h ? "Nilai masuk sendiri setelah Ujian Tahfizh." : kelola() ? "Isi daftarnya di tab Materi & target." : "Diisi koordinator tahfizh.")}
      ${p ? `<div class="hd" style="margin-top:14px"><div><h2>${e(p.n)}</h2><p class="r">${kc ? `Dari Ujian Tahfizh, ${tg(D.ujian[D.pakai[s.id]].tgl, { day: "numeric", month: "long" })}. Tidak perlu diisi lagi.` : h ? "Ketuk tambah untuk tiap kesalahan" : "Setiap kesalahan dikurangi 5"}</p></div><span class="nb bsr">${p.v == null ? "–" : p.v}</span></div>
      <div class="hs">${h ? JS.map((j, i) => `<div><strong>${j[0]}</strong><span class="r">${j[1]}</span><output>${(z.h[p.k] || [0, 0, 0, 0])[i]}</output>${pm(i, j[0])}</div>`).join("") : `<div class="sat"><strong>Jumlah kesalahan</strong><output>${z.t[p.k] || 0}</output>${pm(0, "kesalahan")}</div>`}</div>
      ${b ? `<div class="bw">${kc ? "" : `<button class="t em" onclick="NQ.tanpa()">Tanpa kesalahan, lanjut</button>`}<button class="t" onclick="NQ.lanjut()">Berikutnya</button>${kc || p.v == null ? "" : `<button class="t" onclick="NQ.kosongkan()">${h ? "Hapus surah" : "Belum diuji"}</button>`}</div>` : ""}` : ""}
      ${h && b ? `<label class="f" style="margin-top:14px">Tambah surah yang belum diujikan<select onchange="NQ.tambahSurah(this.value)"><option value="">Pilih surah</option>${opsi(A.daftar(114, 1).filter((n) => !z.h[n]).map((n) => [n, `${su(n)} (${n})`]), "")}</select></label>` : ""}</section>
      <aside class="k">${hd("medali", "Nilai berjalan", `<span id="nq-st" role="status">Tersimpan otomatis</span>`)}<div class="ck">${[[z.H, "Hafalan 20%"], [z.B, "Tamhid 80%"], [z.A, "Nilai akhir"]].map(([v, l]) => `<div>${cin(v, f(v), "")}<p>${l}</p></div>`).join("")}</div>
      ${angka("hal", "Halaman dihafal", z.T.hal, x.hal, "halaman")}<div class="bi"><span>Pencapaian hafalan</span><b>${f(z.ph)}</b></div><div class="bi"><span>Kelancaran hafalan</span><b>${f(z.kh)}</b></div>${angka("mat", "Materi tamhid dicapai", z.T.jm, x.mat, "materi")}<div class="bi"><span>Pencapaian tamhid</span><b>${f(z.pt)}</b></div><div class="bi"><span>Kelancaran bacaan</span><b>${f(z.kt)}</b></div><div class="bi"><b>${pred(z.A)}</b>${chip(z)}</div>
      ${z.uji && z.uji.cat ? `<div class="ct" style="margin-top:10px"><b>Catatan penguji</b><br>${e(z.uji.cat)}</div>` : ""}
      <label class="f" style="margin-top:12px">Catatan hafalan untuk rapor<textarea rows="2" maxlength="300" data-f="dh" ${m} oninput="NQ.teks('dh',this.value)">${e(x.dh || "")}</textarea></label><label class="f" style="margin-top:10px">Catatan bacaan untuk rapor<textarea rows="2" maxlength="300" data-f="db" ${m} oninput="NQ.teks('db',this.value)">${e(x.db || "")}</textarea></label>${b ? `<button class="t k" style="margin-top:10px" onclick="NQ.usul()">Isi catatan dari nilai</button>` : ""}</aside></div>`;
  }
  function pilihLanjut() { const s = siswa(N.id), z = hit(s), L = N.mode === "h" ? Object.keys(z.h).sort((a, b) => b - a) : z.T.mt.map((q) => q.i), i = L.indexOf(N.ix); if (i >= 0 && i < L.length - 1) N.ix = L[i + 1]; gambar(); }
  function ub(i, d) { const z = hit(siswa(N.id)); if (N.mode === "h") { const a = (z.h[N.ix] || [0, 0, 0, 0]).slice(); a[i] = Math.max(0, Math.min(99, a[i] + d)); ubah(N.id, { h: { [N.ix]: a } }); } else ubah(N.id, { t: { [N.ix]: Math.max(0, Math.min(20, (z.t[N.ix] || 0) + d)) } }); gambar(); }
  const tanpa = () => { ubah(N.id, N.mode === "h" ? { h: { [N.ix]: [0, 0, 0, 0] } } : { t: { [N.ix]: 0 } }); pilihLanjut(); }, kosongkan = () => { ubah(N.id, { [N.mode]: { [N.ix]: null } }); gambar(); };
  const tambahSurah = (v) => { if (!v) return; ubah(N.id, { h: { [v]: [0, 0, 0, 0] } }); N.ix = String(v); gambar(); };
  function angka(k, v) { const n = v === "" ? null : Math.min(999, Math.max(0, Math.round(+String(v).replace(",", ".") * 10) / 10 || 0)); ubah(N.id, { [k]: n }); gambar(); }
  const teks = (k, v) => ubah(N.id, { [k]: v });
  function usul() { // kalimat hanya merangkum angka yang sudah ada
    const z = hit(siswa(N.id)), x = z.x, sebut = (a) => a.slice(0, 4).join(", ") + (a.length > 4 ? ", dan lainnya" : ""), T = (v, t, b) => (v == null || !t ? "" : v >= t ? `Mencapai target (${f(v)} dari ${f(t)} ${b}). ` : `Belum mencapai target (${f(v)} dari ${f(t)} ${b}). `);
    const lh = Object.keys(z.h).sort((a, b) => nh(z.h[a]) - nh(z.h[b])).filter((n) => nh(z.h[n]) < 95).map((n) => su(+n)), lt = z.T.mt.filter((m) => z.t[m.i] > 0).sort((a, b) => z.t[b.i] - z.t[a.i]).map((m) => m.n);
    const p = { dh: z.kh == null ? "" : T(x.hal, z.T.hal, "halaman") + (lh.length ? `Perlu murajaah: ${sebut(lh)}.` : "Hafalan lancar."), db: z.kt == null ? "" : T(x.mat, z.T.jm, "materi") + (lt.length ? `Perlu latihan: ${sebut(lt)}.` : "Bacaan baik pada semua materi yang diuji.") };
    const isi = () => { ubah(N.id, p); gambar(); }; if (!p.dh && !p.db) return toast("Belum ada nilai untuk dirangkum", "warn"); if ((x.dh || x.db)) return ganti = isi, tanya("Ganti catatan yang ada?", "Catatan rapor yang sudah ditulis akan diganti.", "Ganti", () => ganti()); isi();
  }
  let ganti = null;

  // ── tab Rekap ──
  function gRekap() {
    const K = kelompok(), Z = K.map((s) => [s, hit(s)]), n = (k) => Z.filter(([, z]) => z.st === k).length, bk = kelola(), siap = n("tunggu") + n("ubah");
    return `<div class="g4">${ang("mushaf", "Hafalan terisi", `${Z.filter(([, z]) => z.kh != null).length}/${K.length}`, "Siswa")}${ang("nota", "Nilai lengkap", `${Z.filter(([, z]) => z.A != null).length}/${K.length}`, "Siswa")}${ang("medali", "Disahkan", `${n("sah")}/${K.length}`, "Siap cetak")}${ang("topi", "Rata-rata akhir", f(rt(Z.map(([, z]) => z.A).filter((v) => v != null))), pred(rt(Z.map(([, z]) => z.A).filter((v) => v != null))))}</div>
      <section class="k">${hd("nota", "Rekap nilai Qur’an", bk ? "Periksa, lalu sahkan" : "Disahkan koordinator tahfizh")}<div class="bs">${pilKel(1)}${K.length ? `<button class="t k" onclick="NQ.excel()">Excel</button>` : ""}${bk && Z.some(([, z]) => z.st === "tunggu") ? `<button class="t em k" onclick="NQ.sahSemua()">Sahkan ${n("tunggu")} yang lengkap</button>` : ""}</div>
      ${K.length ? `<div class="gl"><table class="kp k3"><tr><th>Siswa</th><th class="c">Hafalan</th><th class="c">Tamhid</th><th class="c">Akhir</th><th>Status</th><th></th></tr>${Z.map(([s, z]) => `<tr><td><span class="sw">${av(s.nama)}<span><b>${e(s.nama)}</b><br><span class="r">${e(kls(nmKelas(s)))}${N.hq[s.id] ? ` · ${e(N.hq[s.id].n)}` : ""}${z.A == null ? "" : ` · ${pred(z.A)}`}</span></span></span></td><td class="c" data-l="Hafalan">${f(z.H)}</td><td class="c" data-l="Tamhid">${f(z.B)}</td><td class="c" data-l="Akhir"><span class="nb">${f(z.A)}</span></td><td class="ss">${chip(z)}</td><td class="sk"><div class="bs">${z.st === "sah" ? `<button class="t k" onclick="NQ.keRapor('${e(s.id)}')">Rapor</button>` : `<button class="t k" onclick="NQ.keNilai('${e(s.id)}')">${z.st === "kurang" && milik(s.id) ? "Lengkapi" : "Lihat"}</button>`}${bk && (z.st === "tunggu" || (z.st === "ubah" && z.A != null)) ? `<button class="t hj k" onclick="NQ.sah('${e(s.id)}')">Sahkan</button>` : ""}${bk && z.x.sah ? `<button class="t k" onclick="NQ.bukaLagi('${e(s.id)}')">Buka lagi</button>` : ""}</div></td></tr>`).join("")}</table></div>` : kosong("nota", "Belum ada siswa", "Pilih kelompok lain.")}</section>`;
  }
  async function sah(id, diam) {
    if (!kelola()) return; const s = siswa(id), k = kd(id);
    try {
      if (!(await kirim(k))) throw new Error("isian terakhir belum terkirim");
      if (typeof hematBacaBersihkan === "function") hematBacaBersihkan(); const r = unwrap(await supa.from("kuliah_pengaturan").select("nilai").eq("kunci", k).limit(1)); const lama = hit(s).sidik; if (r[0] && r[0].nilai) N.nilai[id] = r[0].nilai; // musyrif mungkin baru saja mengubah
      const z = hit(s); if (z.A == null) throw new Error(z.kurang.toLowerCase()); if (z.sidik !== lama) { gambar(); throw new Error(`nilai ${s.nama} baru saja berubah, periksa lagi`); }
      const v = { oleh: STATE.guruNama || "", t: Date.now(), s: z.sidik }; await _kvGabung(k, { sah: v }); (N.nilai[id] || (N.nilai[id] = {})).sah = v; if (!diam) { toast(`Nilai ${s.nama} disahkan`, "ok"); gambar(); } return true;
    } catch (x) { toast("Belum disahkan: " + x.message, "err"); if (!diam) gambar(); return false; }
  }
  function sahSemua() { const L = kelompok().filter((s) => hit(s).st === "tunggu"); if (!L.length) return; tanya(`Sahkan ${L.length} nilai?`, "Isiannya terkunci setelah disahkan, dan rapornya siap dicetak.", "Sahkan", async () => { let n = 0; for (const s of L) { if (await sah(s.id, 1)) n++; else break; } toast(`${n} dari ${L.length} nilai disahkan`, n === L.length ? "ok" : "warn"); gambar(); }); }
  async function bukaLagi(id) { if (!kelola()) return; try { await _kvGabung(kd(id), { sah: null }); delete N.nilai[id].sah; toast("Isian dibuka lagi", "ok"); } catch (x) { toast("Belum terbuka: " + x.message, "err"); } gambar(); }
  async function excel(kembalikan) {
    if (typeof ExcelJS === "undefined") return toast("Pembuat Excel belum termuat, coba muat ulang halaman", "err");
    try {
      const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Rekap Qur'an", { views: [{ state: "frozen", ySplit: 4 }], pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" } }), b = (v) => (v == null ? "" : Math.round(v * 10) / 10);
      ws.columns = [5, 32, 11, 22, 24, 12, 12, 12, 12, 12, 12, 12, 16, 24].map((width) => ({ width }));
      [[A.lembaga(), 11], ["Rekap Nilai Qur'an Paket A", 16], [semNm(D.th, D.sem), 11]].forEach(([t, size], i) => { ws.mergeCells(i + 1, 1, i + 1, 14); Object.assign(ws.getCell(i + 1, 1), { value: t, font: { bold: true, size, color: { argb: "FF0F6B55" } } }); });
      ws.addRow(["No", "Nama siswa", "Kelas", "Halaqah", "Musyrif", "Pencapaian hafalan", "Kelancaran hafalan", "Hafalan", "Pencapaian tamhid", "Kelancaran bacaan", "Tamhid", "Nilai akhir", "Predikat", "Status"]).eachCell((c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F6B55" } }; c.alignment = { wrapText: true, vertical: "middle" }; });
      kelompok().forEach((s, i) => { const z = hit(s), q = N.hq[s.id] || {}, r = ws.addRow([i + 1, s.nama, kls(nmKelas(s)), q.n || "", q.m || "", b(z.ph), b(z.kh), b(z.H), b(z.pt), b(z.kt), b(z.B), b(z.A), z.A == null ? "" : pred(z.A), (STT[z.st] || [z.kurang])[0]]); r.eachCell((c) => (c.border = { bottom: { style: "thin", color: { argb: "FFCFE0D8" } } })); r.getCell(12).font = { bold: true }; });
      const buf = await wb.xlsx.writeBuffer(); if (kembalikan === true) return buf; _rcUnduh(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `Rekap_Nilai_Quran_Paket_A_${D.sem}_${D.th.replace("/", "-")}.xlsx`); toast("Berkas Excel dibuat", "ok");
    } catch (x) { console.error(x); toast("Gagal membuat Excel: " + x.message, "err"); }
  }

  // ── tab Rapor (susunan mengikuti berkas "rapor qur'an 2026") ──
  const semTeks = () => (D.sem === "genap" ? "Genap" : "Ganjil");
  async function muatRapor(L) {
    if (!N.pr.siap) N.pr = { ...(await apiGetPengaturanRapor()), siap: 1 };
    const b = L.filter((s) => !N.agama[s.id]); if (!b.length) return;
    const r = unwrap(await supa.from("nilai_rapor").select("*").in("siswa_id", b.map((s) => s.id)).eq("semester", semTeks()).eq("tahun_ajaran", D.th));
    const cari = (re) => (LOOKUP.mapel || []).filter((m) => re.test(m.nama_mapel)), M = [["PAI", cari(/pendidikan agama|^\s*pai\b/i)], ["Bahasa Arab", cari(/bahasa arab/i)]];
    b.forEach((s) => (N.agama[s.id] = M.map(([n, m]) => { const q = r.find((x) => x.siswa_id === s.id && m.some((y) => y.id === x.mapel_id)), h = q && hitungNilaiAkhir(q), mp = m.find((y) => q && y.id === q.mapel_id) || m[0]; return { n, kkm: (mp && typeof kkmMapel === "function" && kkmMapel(mp, s.kelas_id)) || (mp && mp.kkm) || 70, v: h && h.nilaiAkhir > 0 ? h.nilaiAkhir : null }; })));
  }
  // Warna & susunan mengikuti berkas asli: hitam, nilai biru, abu-abu hanya di baris jumlah. Logo latar sengaja tipis (hemat tinta warna).
  const CSSR = `@page{size:216mm 330mm;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;background:#fff;color:#000;font:12pt/1.18 "Times New Roman",Times,serif}.hl{width:216mm;min-height:329.5mm;padding:20mm 20mm 22mm;position:relative;break-after:page}.hl:last-child{break-after:auto}.wm{position:absolute;left:50%;top:164mm;width:138mm;transform:translate(-50%,-50%);opacity:.13}.nk{position:absolute;right:20mm;bottom:12mm}
    .jd{text-align:center;line-height:1.36;margin-bottom:7mm}table{border-collapse:collapse;position:relative;width:100%}.d td{padding:0 2px;vertical-align:top}.i th,.i td{border:.6pt solid #000;padding:.6mm 2mm}.i th{text-align:center}.ti th{font-weight:400}.c{text-align:center}.b{color:#0070c0}.g td{background:#ededed}.g.tb td,.tb{font-weight:700}
    h3,h4,h5{font-size:12pt;margin:0;position:relative}h3{margin:6mm 0 2.5mm 1.5mm}h4{margin:0 0 2.5mm 9mm}h5{font-weight:400;margin:4.5mm 0 1.5mm 16mm}h4+h5{margin-top:0}.m{margin-left:20mm;width:156mm;position:relative}.kt{font-size:9pt;margin:0 0 0 22mm;position:relative}.su{display:grid;grid-template-columns:73mm 1fr;gap:12.5mm;align-items:start}.su td{height:5.25mm;padding-top:0;padding-bottom:0}.lg td,.lg th{height:7.4mm}.dd td{height:30mm}.dd th{height:6.5mm}
    .tt{display:grid;grid-template-columns:1fr 1fr;text-align:center;position:relative}.tt div{height:32mm;display:flex;flex-direction:column;justify-content:space-between}.tt p{margin:0}`;
  const SRP = "An-Naas,Al-Falaq,Al-Ikhlash,Al-Masad,An-Nashr,Al-Kafirun,Al-Kautsar,Al-Maun,Quraisy,Al-Fiil,Al-Humazah,Al-Ashr,At-Takatsur,Al-Qariah,Al-Adiyat,Az-Zalzalah,Al-Bayyinah,Al-Qadr,Al-Alaq,At-Tiin,Asy-Syarh,Adh-Dhuha,Al-Lail,Asy-Syams,Al-Balad,Al-Fajr,Al-Ghasyiyah,Al-A’la,Ath-Thariq,Al-Buruj,Al-Insyiqaq,Al-Muthaffifin,Al-Infithor,At-Takwir,‘Abasa,An-Naziat,An-Naba".split(","), ROM = ["", "I", "II", "III", "IV", "V", "VI"];
  function hal2(s) {
    const z = hit(s), T = z.T, x = z.x, hq = N.hq[s.id] || {}, p = STATE.pengaturan || {}, logo = p.logo_kiri_url || (typeof urlLogoSekolah === "function" ? urlLogoSekolah() : ""), L = logo ? new URL(logo, document.baseURI).href : "", ag = N.agama[s.id] || [], av = ag.map((q) => q.v).filter((v) => v != null), juz30 = Object.keys(z.h).every((n) => +n >= 78), D1 = juz30 ? A.daftar(114, 78) : Object.keys(z.h).map(Number).sort((a, b) => b - a), kiri = Math.min(D1.length, Math.ceil((D1.length + 3) / 2));
    const k = kls(nmKelas(s)).replace(/^kelas\s*/i, "").replace(/\d+/, (n) => (ROM[n] || n) + " ").trim(), sm = D.sem === "genap" ? "II (Dua)" : "I (Satu)", jml = (a) => f(a.reduce((q, v) => q + v, 0)), ket = (v, t) => (v == null || !t ? "" : v >= t ? "Mencapai target" : "Belum mencapai target"), nt = (m) => (z.t[m.i] == null ? null : Math.max(0, 100 - 5 * z.t[m.i])), nb = (v) => (v == null ? "" : f(v));
    const koor = (D.atur.koor || []).map((id) => (D.guru.find((q) => q.id === id) || {}).nama).filter(Boolean)[0] || ((LOOKUP.guruAll || []).find((q) => _jabatanGuru(q.id).some((j) => /koordinator.*tah?fi|tah?fi.*koordinator/i.test(j.nama || ""))) || {}).nama || "", kepala = typeof _namaPejabat === "function" ? _namaPejabat(N.pr) : "", titik = "......................................", ttd = (a, n) => `<div><p>${a}</p><b>${n ? e(n) : titik}</b></div>`;
    const wm = L ? `<img class="wm" src="${e(L)}" alt="">` : "", nk = `<div class="nk">${e(s.nama)}</div>`, dh = [x.dh, z.uji && z.uji.cr && z.uji.cat ? "Catatan penguji: " + z.uji.cat : ""].filter(Boolean).map(e).join("<br>");
    const sel = (n, i) => `<tr><td class="c">${i + 1}.</td><td>${n >= 78 ? SRP[114 - n] : su(n)}</td><td class="c b">${z.h[n] ? nh(z.h[n]) : ""}</td></tr>`, ks = `<tr><th style="width:12.5mm">No.</th><th>Nama Surah</th><th style="width:24mm">Nilai</th></tr>`, nT = z.T.mt.map(nt).filter((v) => v != null);
    return `<section class="hl">${wm}<div class="jd"><b>LAPORAN HASIL BELAJAR SEMESTER ${semTeks().toUpperCase()}</b><br><b>MATA PELAJARAN AGAMA DAN QUR’AN</b><br>PKBM Al Umm Barabai<br>Program Qira’atul Qur’an (Paket A Setara SD)</div>
      <table class="d"><colgroup><col style="width:33mm"><col style="width:57mm"><col style="width:38mm"><col></colgroup><tr><td>Tahun Pelajaran</td><td>: ${D.th}</td><td>Kelas</td><td>: ${e(k)}</td></tr><tr><td>Semester</td><td>: ${D.sem === "genap" ? "II" : "I"}</td><td>Halaqah Tahfizh</td><td>: ${e(hq.n || "-")}</td></tr><tr><td>Nama Lengkap</td><td>: ${e(s.nama)}</td><td>Musyrif Halaqah</td><td>: ${e(hq.m || "-")}</td></tr></table>
      <h3>A.&ensp;Mata Pelajaran Agama</h3><table class="i"><tr><th rowspan="2" style="width:12.5mm">No.</th><th rowspan="2">Mata Pelajaran</th><th rowspan="2" style="width:15mm">KKM</th><th colspan="2">Pencapaian</th></tr><tr><th style="width:29mm">Nilai</th><th style="width:69mm">Keterangan</th></tr>${ag.map((q, i) => `<tr><td class="c">${i + 1}.</td><td>${q.n}</td><td class="c">${q.kkm}</td><td class="c b">${nb(q.v)}</td><td class="c b">${q.v == null ? "" : q.v >= q.kkm ? "Tuntas" : "Belum tuntas"}</td></tr>`).join("")}<tr class="g tb"><td colspan="3">Jumlah Nilai</td><td class="c b">${av.length ? jml(av) : ""}</td><td></td></tr><tr class="g tb"><td colspan="3">Nilai Rata-rata</td><td class="c b">${nb(rt(av))}</td><td></td></tr></table>
      <h3>B.&ensp;Qur’an</h3><h4>a.&ensp;Hafalan</h4><h5>i.&ensp;Pencapaian Hafalan</h5><table class="i ti m"><tr><th style="width:47mm">Jumlah halaman yang sudah dihafalkan</th><th style="width:22mm">Target (Halaman)</th><th style="width:27mm">Nilai</th><th>Catatan/ Deskripsi</th></tr><tr class="lg"><td class="c b">${nb(x.hal)}</td><td class="c">${T.hal ? f(T.hal) : ""}</td><td class="c b">${nb(z.ph)}</td><td class="c b">${ket(x.hal, T.hal)}</td></tr></table>
      <h5>ii.&ensp;Kelancaran Hafalan</h5><div class="m su"><table class="i ti">${ks}${D1.slice(0, kiri).map(sel).join("")}</table><table class="i ti">${ks}${D1.slice(kiri).map((n, i) => sel(n, i + kiri)).join("")}<tr><td colspan="2">Total nilai</td><td class="c b">${z.kh == null ? "" : jml(Object.values(z.h).map(nh))}</td></tr><tr><td colspan="2" style="height:10.5mm">Nilai rata-rata</td><td class="c b">${nb(z.kh)}</td></tr></table></div>${T.kh ? `<p class="kt">Keterangan : Target hafalan semester ${sm} <span class="b">${e(T.kh)}</span></p>` : ""}${nk}</section>
      <section class="hl">${wm}<h4>b.&ensp;Tamhid/Bacaan Qur’an</h4><h5>i.&ensp;Pencapaian Materi Tamhid/Bacaan Qur’an</h5><table class="i m lg"><tr><th style="width:48mm">Materi yang Dicapai</th><th style="width:25mm">Target</th><th style="width:25mm">Nilai</th><th>Keterangan</th></tr><tr><td class="c b">${nb(x.mat)}</td><td class="c">${T.jm || ""}</td><td class="c b">${nb(z.pt)}</td><td class="c b">${ket(x.mat, T.jm)}</td></tr></table>
      <h5>ii.&ensp;Kelancaran Bacaan</h5><table class="i m lg"><tr><th style="width:12.5mm">No.</th><th>Materi</th><th style="width:30mm">Nilai</th></tr>${T.mt.map((m, i) => `<tr><td class="c">${i + 1}.</td><td>${e(m.n)}</td><td class="c b">${nb(nt(m))}</td></tr>`).join("")}<tr><td colspan="2" class="tb">Total nilai</td><td class="c b">${nT.length ? jml(nT) : ""}</td></tr><tr><td colspan="2" class="tb">Nilai rata-rata</td><td class="c b">${nb(z.kt)}</td></tr></table>${T.kt ? `<p class="kt">Keterangan : Target semester ${sm} sampai Tamhid <span class="b">${e(T.kt)}</span></p>` : ""}
      <table class="i m lg g" style="margin-top:5mm"><tr><td>Nilai Hafalan (20%)</td><td class="c b" style="width:81mm">${nb(z.H)}</td></tr><tr><td>Nilai Tamhid (80%)</td><td class="c b">${nb(z.B)}</td></tr><tr class="tb"><td>Nilai Akhir</td><td class="c b">${nb(z.A)}</td></tr></table>${nk}</section>
      <section class="hl">${wm}<h4 style="margin-left:16mm">c.&ensp;Deskripsi Hafalan dan Bacaan</h4><table class="i m dd"><tr><th style="width:12.5mm">No.</th><th style="width:23mm">Kegiatan</th><th>Catatan/ Deskripsi</th></tr><tr><td class="c">1.</td><td class="c">Hafalan</td><td>${dh}</td></tr><tr><td class="c">2.</td><td class="c">Bacaan</td><td>${e(x.db || "")}</td></tr></table>
      <p style="text-align:right;margin:6mm 2mm 5mm;position:relative">${e(N.pr.tempat_terbit || "Hulu Sungai Tengah")}, ${N.pr.tanggal_terbit ? tg(N.pr.tanggal_terbit, { day: "numeric", month: "long", year: "numeric" }) : ""}</p><div class="tt"><div><p>Orang Tua/ Wali</p><span>(&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;&emsp;)</span></div>${ttd("Musyrif/ah Halaqah", hq.m)}</div><p style="text-align:center;margin:12mm 0 1.5mm;position:relative">Mengetahui,</p><div class="tt">${ttd("Kepala PKBM", kepala)}${ttd("Koordinator Tahfizh", koor)}</div>${nk}</section>`;
  }
  const dok = (L, cetak) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rapor_Quran_${e(L.length === 1 ? L[0].nama : "Paket_A")}_${semTeks()}_${D.th.replace("/", "-")}</title><style>${CSSR}</style></head><body>${L.map(hal2).join("")}${cetak ? "<script>onload=function(){setTimeout(function(){print()},400)}<\/script>" : ""}</body></html>`;
  function gRapor() {
    const K = kelompok(), s = siswa(N.id); if (!s) return `<section class="k"><div class="bs">${pilKel()}</div>${kosong("medali", "Belum ada siswa", "Pilih kelas atau halaqah lain.")}</section>`;
    const z = hit(s), n = K.filter((q) => hit(q).st === "sah").length, ok = z.st === "sah";
    return `<section class="k"><div class="bs" style="margin-bottom:12px">${pilKel()}<select class="pk" aria-label="Siswa" onchange="NQ.siswa(this.value)">${opsi(K.map((q) => [q.id, q.nama]), s.id)}</select></div><div class="hd">${geser()}${av(s.nama)}<div><h2>${e(s.nama)}</h2><p style="margin-top:3px">${chip(z)}</p></div>${geserL()}</div>
      <div class="bs"><button class="t em" ${ok ? "" : "disabled"} onclick="NQ.cetak()">Cetak rapor ini</button><button class="t" ${n ? "" : "disabled"} onclick="NQ.cetak(1)">Cetak ${n} yang disahkan</button></div>${ok ? "" : `<p class="r" style="margin-top:10px">Rapor bisa dicetak setelah nilainya disahkan di Rekap.</p>`}</section><div class="nq-kt" id="nq-kt"><p class="r">Menyiapkan rapor…</p></div>`;
  }
  async function pasangRapor() {
    const s = siswa(N.id), w = $("nq-kt"); if (!s || !w) return;
    try { await muatRapor([s]); if ($("nq-kt") !== w || N.id !== s.id) return; w.innerHTML = `<iframe title="Pratinjau rapor ${e(s.nama)}" sandbox="allow-same-origin" tabindex="-1"></iframe>`; const i = w.firstChild; i.onload = ukur; i.srcdoc = dok([s]); ukur(); } catch (x) { console.error(x); w.innerHTML = `<p class="r">Rapor belum bisa dimuat: ${e(x.message)}</p>`; }
  }
  function ukur() { const w = $("nq-kt"), i = w && w.querySelector("iframe"); if (!i) return; const k = Math.min(1, w.clientWidth / 816), t = Math.max(3736, i.contentDocument && i.contentDocument.body ? i.contentDocument.body.scrollHeight : 0); i.style.height = t + "px"; i.style.transform = `scale(${k})`; w.style.height = Math.ceil(t * k) + "px"; } addEventListener("resize", ukur);
  async function cetak(banyak) {
    const L = (banyak ? kelompok() : [siswa(N.id)]).filter((s) => s && hit(s).st === "sah"); if (!L.length) return toast("Belum ada nilai yang disahkan", "warn");
    const w = window.open("", "_blank"); if (!w) return toast("Izinkan pop-up untuk mencetak atau menyimpan PDF", "err"); w.document.write("<p style='font-family:sans-serif;padding:20px'>Menyiapkan rapor…</p>");
    try { await muatRapor(L); w.document.open(); w.document.write(dok(L, 1)); w.document.close(); toast('Pilih "Simpan sebagai PDF" di jendela cetak', "ok"); } catch (x) { w.close(); toast("Rapor belum bisa dibuat: " + x.message, "err"); }
  }

  // ── tab Materi & target ──
  function gMateri() {
    const T = target(N.tk), b = kelola(), m = b ? "" : "disabled", TK = [...new Set(D.kelas.map((k) => tingkat(k.nama_kelas)))].filter((x) => x < 9).sort(); if (TK.length && !TK.includes(N.tk)) { N.tk = TK[0]; return gMateri(); }
    return `<section class="k">${hd("nota", "Materi dan target", b ? "Berlaku untuk semua siswa di kelas ini" : "Diisi koordinator tahfizh")}<div class="pl" style="margin-bottom:12px">${TK.map((k) => `<button class="${k === N.tk ? "on" : ""}" aria-pressed="${k === N.tk}" onclick="NQ.kelasM(${k})">Kelas ${k}</button>`).join("")}</div>
      <div class="g2"><label class="f">Target hafalan (halaman)<input type="number" min="0" step="any" inputmode="decimal" ${m} value="${T.hal || ""}" placeholder="Belum diisi" onchange="NQ.simpanM({hal:NQ.angkaM(this.value)})"></label><label class="f">Sampai surah<input maxlength="80" ${m} value="${e(T.kh)}" placeholder="Mis. Al-Kafirun" onchange="NQ.simpanM({kh:this.value.trim()})"></label><label class="f">Target tamhid (jumlah materi)<input type="number" min="0" inputmode="numeric" ${m} value="${T.mat || ""}" placeholder="${T.mt.length ? `Sama dengan daftar: ${T.mt.length}` : "Belum diisi"}" onchange="NQ.simpanM({mat:NQ.angkaM(this.value)})"></label><label class="f">Sampai materi<input maxlength="80" ${m} value="${e(T.kt)}" onchange="NQ.simpanM({kt:this.value.trim()})"></label></div></section>
      <section class="k">${hd("mushaf", `Materi tamhid kelas ${KLS[N.tk] ? KLS[N.tk].toLowerCase() : N.tk}`, `${semNm(D.th, D.sem)} · ${T.mt.length} materi`)}${T.mt.map((x, i) => `<div class="bi mtr"><b class="num">${i + 1}</b><input maxlength="120" aria-label="Materi ${i + 1}" ${m} value="${e(x.n)}" onchange="NQ.ubahM('${e(x.i)}',this.value)">${b ? `<button class="t k" aria-label="Hapus ${e(x.n)}" onclick="NQ.hapusM('${e(x.i)}')">Hapus</button>` : ""}</div>`).join("") || kosong("nota", "Belum ada materi", b ? "Tempel daftarnya di bawah, satu baris satu materi." : "Menunggu diisi koordinator.")}
      ${b ? `<label class="f" style="margin-top:14px">Tambah materi<textarea id="nq-mt" rows="4" placeholder="Satu baris satu materi"></textarea></label><button class="t em" style="margin-top:10px" onclick="NQ.tambahM()">Tambahkan</button>` : ""}</section>`;
  }
  const angkaM = (v) => { const n = Math.round(+v * 10) / 10; return v === "" || !(n > 0) ? 0 : n; };
  async function simpanM(p) {
    if (!kelola()) return false; const lama = { ...(N.materi[N.tk] || {}) }, k = N.tk; N.materi[k] = { ...lama, ...p };
    try { await _kvGabung(kM(), { [k]: N.materi[k] }); toast("Tersimpan", "ok"); gambar(); return true; } catch (x) { N.materi[k] = lama; toast("Belum tersimpan: " + x.message, "err"); gambar(); return false; }
  }
  const ubahM = (i, v) => { v = v.trim(); if (!v) return gambar(); simpanM({ mt: target(N.tk).mt.map((x) => (x.i === i ? { i, n: v } : x)) }); };
  async function tambahM() { const a = $("nq-mt").value.split(/\r?\n/).map((x) => x.replace(/^\s*\d+[.)]\s*/, "").trim().slice(0, 120)).filter(Boolean); if (!a.length) return toast("Tulis materinya dulu", "warn"); const t = Date.now().toString(36), isi = $("nq-mt").value; if (!(await simpanM({ mt: [...target(N.tk).mt, ...a.map((n, i) => ({ i: "m" + t + i, n }))] }))) $("nq-mt").value = isi; }
  function hapusM(i) { const T = target(N.tk), x = T.mt.find((q) => q.i === i), n = D.siswa.filter((s) => tk(s) === N.tk && bersih((N.nilai[s.id] || {}).t)[i] != null).length, go = () => simpanM({ mt: T.mt.filter((q) => q.i !== i) }); if (n) tanya("Hapus materi ini?", `${e(x.n)} sudah dinilai untuk ${n} siswa. Nilainya tidak dihitung lagi.`, "Hapus", go); else go(); }

  // ── menu ──
  function pasang() {
    if (typeof RG_IKON !== "undefined") RG_IKON[HAL] = '<path d="M5 4h11l3 3v13H5z"/><path d="M8.500 9h4M8.500 12.500h7"/><path d="m9 16.500 1.500 1.500 3.500-3"/>';
    const asli = renderSidebar;
    renderSidebar = function () { // eslint-disable-line no-global-assign
      const h = asli.apply(this, arguments);
      try {
        const nav = qs("nav-list"); if (!nav || !RG.siap || STATE.ruang !== A.RUANG || nav.querySelector(`[data-key="${HAL}"]`)) return h;
        const el = document.createElement("div"); el.className = "nav-item" + (STATE.currentPage === HAL ? " active" : ""); el.dataset.key = HAL; el.innerHTML = `${rgSvg(HAL)}<span>Nilai &amp; Rapor Qur'an</span>`; el.onclick = () => buka();
        const s = nav.querySelector('[data-key="rapor"],[data-key="rapor-diniyyah"],[data-key="input-nilai"]'); if (s) s.after(el); else nav.appendChild(el);
      } catch (x) { console.warn("Menu Nilai Qur'an:", x); }
      return h;
    };
    if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Nilai & Rapor Qur'an", i: "📗", l: "Menu kiri › Penilaian & Rapor › Nilai & Rapor Qur'an", k: "nilai rapor quran tamhid hafalan rekap halaqah musyrif materi target cetak sahkan", s: () => STATE.ruang === A.RUANG, a: () => buka() });
  }
  if (typeof renderSidebar === "function" && typeof RG !== "undefined") pasang();

  return { buka, muat, tab: (k) => { N.tab = k; gambar(); }, gantiSem: (v) => { Object.keys(tunda).forEach((k) => kirim(k)); [D.th, D.sem] = v.split("|"); muat(); }, kel: (v) => { N.kel = v; N.id = ""; gambar(); }, siswa: (id) => { N.id = id; N.ix = ""; gambar(); }, geser: (d) => { const K = kelompok(), i = K.findIndex((s) => s.id === N.id); N.id = K[(i + d + K.length) % K.length].id; N.ix = ""; gambar(); }, mode: (m) => { N.mode = m; N.ix = ""; gambar(); }, pilih: (k) => { N.ix = k; gambar(); }, ub, tanpa, lanjut: pilihLanjut, kosongkan, tambahSurah, angka, teks, usul, sah, sahSemua, bukaLagi, excel, keRapor: (id) => kunjungi("rapor", id), keNilai: (id) => kunjungi("nilai", id), cetak, kelasM: (k) => { N.tk = k; gambar(); }, angkaM, simpanM, ubahM, tambahM, hapusM, _d: N, _hit: hit, _dok: dok, _tunda: tunda };
})();
