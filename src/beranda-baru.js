// ============================================================
//  BERANDA BARU — isi Beranda di bawah sambutan (gaya: src/beranda-baru.css, ikon 3D: assets/beranda/).
//  • Guru: angka diri sendiri, jadwal hari ini, kemajuan, yang perlu diselesaikan, agenda.
//  • Admin / Kepala Sekolah / TU: angka hari ini, grafik kehadiran, daftar keputusan, peta kelas per jam.
//  • Hitungan memakai fungsi yang sama dengan Riwayat Absen, Monitor Harian, dan Rekap Kehadiran.
//  • Hemat kuota: hanya kolom yang perlu, disimpan 3 menit per akun & ruang, digambar ulang tanpa membaca lagi.
//  Pengingat pengumuman (#pg-ingat) & laporan BOSP (.brl-banner) milik fitur lain disembunyikan CSS lalu
//  ditampilkan sebagai baris di daftar "Perlu keputusan"; tombolnya tetap tombol asli fitur itu.
// ============================================================
const BRN = { kunci: "", t: 0, d: null, muat: null, rentang: "pekan", saring: "semua", aksi: [], html: {}, gerak: "" };
const BRN_IKON = { ok: '<path d="m5 12.5 4.500 4.500L19 7.500"/>', jr: '<path d="M6 4h9l4 4v12H6z"/><path d="M9.500 12h6M9.500 16h4"/>', no: '<path d="M7 7l10 10M17 7 7 17"/>', ki: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', nt: '<circle cx="12" cy="12" r="1.500"/>', iz: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>' };
const BRN_STATUS = ["ok", "jr", "no", "ki", "iz", "nt"], _brnSt = (s) => t("brSt_" + s); // tulisan & kamus 3 bahasa: src/bahasa-beranda.js
const _brnSvg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${BRN_IKON[k]}</svg>`;
const _brnImg = (k) => `<img src="assets/beranda/${k}.webp" width="56" height="56" alt="" decoding="async">`;
const _brnIkon = (k) => `<span class="bd-ik3">${_brnImg(k)}</span>`;
const _brnE = (s) => escapeHtml(String(s == null ? "" : s));
const _brnEtt = (s) => _brnE(_brnE(s)); // teks keterangan dibaca dua kali (atribut lalu HTML)
const _brnPersen = (a, b) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0);
const _brnJam = (j) => String(j || "").slice(0, 5).replace(":", ".");
const _brnMenit = (j) => { const [h, m] = String(j || "").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const _brnKini = () => _brnMenit(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", hour12: false }).format(realNow()));
const _brnTgl = (iso, n = 0) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d; };
const _brnGeser = (iso, n) => tanggalISO(_brnTgl(iso, n));
const _brnSelisih = (a, b) => Math.round((_brnTgl(b) - _brnTgl(a)) / 86400000);
const _brnTeks = (iso, opsi) => new Intl.DateTimeFormat(brLokal(), opsi).format(_brnTgl(iso));
const _brnLagi = (n) => (n <= 0 ? t("brHariIni") : n === 1 ? t("brBesok") : brHariLagi(n));
const _brnKelas = (n) => brKelasNama(n);
const _brnAda = (k) => typeof rgAdaFitur !== "function" || rgAdaFitur(k);
const _brnPengelola = () => !!STATE.guruId && (isAdmin() || isKepsekOrTU() || adaAksesModul("kepsek")) && (_brnAda("monitor") || _brnAda("kepsek"));
const _brnKunci = () => [STATE.ruang, STATE.guruId, _brnPengelola(), tanggalISO()].join("|");
const _brnAksi = (f) => `data-bd="${BRN.aksi.push(f) - 1}"`;
// Menu dibuka lewat butir menunya sendiri supaya hak akses & gemboknya sama persis dengan menu samping
const _brnMenu = (k) => document.querySelector(`#nav-list .nav-item[data-key="${k}"]`) || (k === "kantor" ? document.querySelector("#nav-list [data-kantor]") : null);
const _brnBuka = (k) => _brnAksi(() => { const m = _brnMenu(k); if (m) m.click(); else toast(t("brMenuTiada"), "warn"); });
const _brnTx = (teks, menu) => (_brnMenu(menu) ? `<button type="button" class="bd-tx" ${_brnBuka(menu)}>${teks}</button>` : "");
const _brnKartu = (k, n, judul, kanan, isi) => `<section class="bd-kt3 bd-g ${k}" style="--n:${n}"><div class="bd-hd"><h2>${judul}</h2>${kanan || ""}</div>${isi}</section>`;
const _brnRangka = '<div class="bd-rangka"></div><div class="bd-rangka" style="width:82%"></div><div class="bd-rangka" style="width:64%"></div>';
const _brnSunyi = (ikon, judul, ket) => `<div class="bd-brs">${_brnIkon(ikon)}<div><b>${judul}</b>${ket}</div></div>`;

// ── 1. DATA ──
async function _brnHalaman(buat, maks = 3) { // Supabase memberi paling banyak 1000 baris sekali baca
  const semua = [];
  for (let i = 0; i < maks; i++) { const r = unwrap(await buat().range(i * 1000, i * 1000 + 999)); semua.push(...r); if (r.length < 1000) break; }
  return semua;
}
async function _brnAmbil() {
  await ensureLookups();
  const hari = tanggalISO(), kelola = _brnPengelola(), d = { hari, kelola };
  const awal28 = _brnGeser(hari, -28), hitung = (q) => q.then((r) => (r.error ? null : r.count || 0), () => null); // null = gagal dibaca, tampil "–"
  const [jadwal, kaldik, siswa, guru] = await Promise.all([
    apiGetSemuaJadwal(), apiGetKaldikSemua(), // gagal → kartu "belum bisa dimuat", bukan angka nol
    hitung(supa.from("siswa").select("id", { count: "exact", head: true }).eq("status_aktif", true)),
    hitung(supa.from("guru").select("id", { count: "exact", head: true }).eq("status_aktif", true)),
  ]);
  Object.assign(d, { siswa, guru, kelas: LOOKUP.kelas.length });
  const kal = await haKalender(awal28, _brnGeser(hari, 60)); // satu aturan hari aktif: src/hari-aktif.js
  const jadwalPada = (iso) => (kal.aktif(iso) ? jadwal.filter((j) => j.hari === hariIniIndo(_brnTgl(iso)) && _cocokTipeMinggu(j, iso) && _cocokPekanBulan(j, iso) && !kal.kelasUjian(iso, j.kelas_id)) : []);
  d.belajar = jadwalPada(hari).length > 0;
  for (let i = 1; i <= 60 && !d.berikut; i++) { const t = _brnGeser(hari, i); if (jadwalPada(t).length) d.berikut = t; }
  d.agenda = kaldik.filter((k) => k.jenis === "agenda" && (k.tanggal_selesai || k.tanggal_mulai) >= hari && k.tanggal_mulai <= _brnGeser(hari, 60)).slice(0, 12);

  const tugas = [];
  if (STATE.guruId) tugas.push((async () => {
    const { dari, sampai } = rentangBulan(bulanIniISO()), senin = _brnGeser(hari, -((_brnTgl(hari).getDay() + 6) % 7));
    let rows = await apiGetRiwayatAbsenGuru(STATE.guruId, dari < senin ? dari : senin, sampai);
    const pekan = rows.filter((r) => r.tanggal >= senin);
    rows = rows.filter((r) => r.tanggal >= dari);
    const hadirMengajar = rows.filter((r) => r.status_kehadiran === "hadir" || r.hadir_bersyarat);
    // hitungan yang sama persis dengan Riwayat Absen (aturan hari aktif: src/hari-aktif.js)
    rows = await _gabungRiwayatDenganJadwal(rows, dari, hari, STATE.guruId);
    if (typeof amGabungRiwayat === "function") rows = await amGabungRiwayat(rows, dari, hari, STATE.guruId);
    const { daftar } = await hitungRingkasanKehadiran(dari, hari, STATE.guruId, rows), x = daftar[0] || { seharusnya: 0, hadir: 0, izin: 0, sakit: 0, alpha: 0 };
    const milik = jadwal.filter((j) => j.guru_id === STATE.guruId); let wajib = 0;
    for (let i = 0; i < 7; i++) wajib += jadwalPada(_brnGeser(senin, i)).filter((j) => j.guru_id === STATE.guruId).length;
    d.saya = { ...x, persen: x.seharusnya ? _brnPersen(x.hadir, x.seharusnya) : null, pekan: pekan.filter((r) => r.status_kehadiran === "hadir" || r.hadir_bersyarat).length, wajib,
      jurnal: hadirMengajar.filter((r) => r.jurnal_id).length, mengajar: hadirMengajar.length, jp: milik.length, nKelas: new Set(milik.map((j) => j.kelas_id)).size, nMapel: new Set(milik.map((j) => j.mapel_id)).size };
    if (d.berikut) d.jadwalBerikut = jadwalPada(d.berikut).filter((j) => j.guru_id === STATE.guruId);
  })().catch((e) => { console.warn("Beranda, data guru:", e); d.galat = true; }));

  if (kelola) {
    tugas.push((async () => { // peta kelas: hari ini, atau hari masuk berikutnya bila libur
      const t = d.belajar ? hari : d.berikut; d.petaTgl = t;
      d.peta = t && _brnAda("monitor") ? await apiGetMonitorHarian(t, hariIniIndo(_brnTgl(t))) : [];
    })().catch((e) => { console.warn("Beranda, peta kelas:", e); d.peta = null; }));
    if (typeof rgpAmbil === "function") tugas.push(rgpAmbil(d, d.belajar ? hari : d.berikut)); // Ringkasan Pagi: src/ringkasan-pagi.js
    tugas.push((async () => { // kehadiran guru 28 hari & siswa pada 6 hari belajar terakhir
      // hari-hari yang sudah lewat jarang berubah: dibaca paling sering 30 menit sekali
      const kunci = [STATE.ruang, hari].join("|"), L = BRN.lampau && BRN.lampau.kunci === kunci && Date.now() - BRN.lampau.t < 1800000 ? BRN.lampau : { kunci, t: Date.now() };
      const sesi = (L.sesi = L.sesi || await _brnHalaman(() => supa.from("absensi_sesi").select("id,tanggal,status_kehadiran,hadir_bersyarat,jurnal_id").gte("tanggal", awal28).lt("tanggal", hari).or("dihapus.is.null,dihapus.eq.false").order("tanggal").order("id")));
      d.harian = [];
      for (let i = 28; i >= 1; i--) {
        const t = _brnGeser(hari, -i), wajib = jadwalPada(t).length; if (!wajib) continue;
        const r = sesi.filter((s) => s.tanggal === t), h = r.filter((s) => s.status_kehadiran === "hadir" || s.hadir_bersyarat);
        d.harian.push({ t, wajib, hadir: Math.min(wajib, h.length), jurnal: h.filter((s) => s.jurnal_id).length, izin: r.filter((s) => ["izin", "sakit"].includes(s.status_kehadiran) && !s.hadir_bersyarat).length });
      }
      const akhir = d.harian.slice(-6); d.siswaKelas = [];
      const mulai = akhir.length ? akhir[0].t : hari;
      const bacaRekap = (a, b) => _brnHalaman(() => supa.from("rekap_kehadiran_harian_siswa").select("siswa_id,tanggal,status_harian").gte("tanggal", a).lte("tanggal", b).order("tanggal").order("siswa_id"));
      const [lewat, kiniRekap, murid] = await Promise.all([
        L.rekap || (mulai < hari ? bacaRekap(mulai, _brnGeser(hari, -1)) : []), d.belajar ? bacaRekap(hari, hari) : [],
        L.murid || _brnHalaman(() => supa.from("siswa").select("id,nama,kelas_id").eq("status_aktif", true).order("id")),
      ]);
      Object.assign(L, { rekap: lewat, murid }); BRN.lampau = L;
      const rekap = lewat.concat(kiniRekap);
      if (typeof rgpSiswa === "function") rgpSiswa(d, rekap, murid);
      const kelasDari = new Map(murid.map((s) => [s.id, s.kelas_id])), per = {}, kini = { n: 0, hadir: 0, izin: 0, sakit: 0 }, lalu = { n: 0, hadir: 0 };
      rekap.forEach((r) => {
        const k = kelasDari.get(r.siswa_id); if (!k) return;
        const h = r.status_harian === "hadir" || r.status_harian === "hadir_bersyarat", x = (per[k] = per[k] || { n: 0, hadir: 0 });
        x.n++; x.hadir += h; lalu.n++; lalu.hadir += h;
        if (r.tanggal === hari) { kini.n++; kini.hadir += h; if (r.status_harian === "izin") kini.izin++; if (r.status_harian === "sakit") kini.sakit++; }
      });
      Object.assign(d, { siswaKini: kini, siswaLalu: lalu, siswaKelas: LOOKUP.kelas.map((k) => ({ nama: String(k.nama_kelas || "-"), ...(per[k.id] || { n: 0, hadir: 0 }) })).sort((a, b) => a.nama.localeCompare(b.nama, "id", { numeric: true })) });
    })().catch((e) => { console.warn("Beranda, kehadiran:", e); d.harian = d.harian || null; d.siswaKelas = d.siswaKelas || null; }));
    tugas.push((async () => {
      const dari14 = _brnGeser(hari, -14), kosong = () => { d.tungguGalat = true; return []; };
      const [izin, tukar, ajuan, lalu, profil] = await Promise.all([
        apiGetAntrianHariIni().catch(kosong), apiGetTukarJadwalMenunggu().catch(kosong), apiGetPengajuanJurnalMenunggu().catch(kosong),
        supa.from("absensi_sesi").select("id,guru_id,tanggal,jurnal_id,jam_pulang,hadir_bersyarat,status_kehadiran").gte("tanggal", dari14).lt("tanggal", hari).not("jam_masuk", "is", null).or("jurnal_id.is.null,jam_pulang.is.null").or("dihapus.is.null,dihapus.eq.false").then((r) => (r.error ? Object.assign(kosong(), { gagal: true }) : r.data || []), () => Object.assign(kosong(), { gagal: true })),
        isAdmin() && typeof jumlahPerubahanProfilBaru === "function" ? jumlahPerubahanProfilBaru().catch(() => 0) : 0,
      ]);
      const l = lalu.filter((s) => !["izin", "sakit"].includes(s.status_kehadiran));
      if (typeof rgpJurnal === "function" && !lalu.gagal) rgpJurnal(d, l);
      d.tunggu = { izin: izin.length, tukar: tukar.length, ajuan: (ajuan || []).length, profil: Number(profil) || 0, lupa: l.filter((s) => !s.hadir_bersyarat).length, tertunda: l.filter((s) => s.hadir_bersyarat && !s.jurnal_id).length };
    })().catch((e) => { console.warn("Beranda, antrean:", e); d.tunggu = {}; d.tungguGalat = true; }));
  }
  await Promise.all(tugas);
  return d;
}

// ── 2. HITUNGAN ──
function _brnStatus(m, belajar) {
  if (!belajar) return "nt";
  const kini = _brnKini(), a = _brnMenit(m.jadwal.jam_mulai), b = _brnMenit(m.jadwal.jam_selesai || m.jadwal.jam_mulai);
  if (m.warna === "hijau") return "ok"; if (m.warna === "ungu") return "iz";
  if (m.warna === "kuning") return kini <= b ? "ki" : "jr";
  return kini < a && !(m.sesi && m.sesi.status_kehadiran === "alpha") ? "nt" : "no";
}
function _brnStatusSaya(j) {
  const s = sesiUntukJadwal(j.id), kini = _brnKini();
  if (s && ["izin", "sakit"].includes(s.status_kehadiran)) return "iz";
  if (s && s.jam_masuk) return s.jam_pulang && s.jurnal_id ? "ok" : kini <= _brnMenit(j.jam_selesai || j.jam_mulai) ? "ki" : "jr";
  return kini < _brnMenit(j.jam_mulai) ? "nt" : "no";
}
const _brnJadwalSaya = () => (STATE.jadwalHariIni || []).filter((j) => j.jam_mulai).slice().sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));
// tombol hanya muncul bila memang masih bisa dikerjakan (batas waktunya sama dengan halaman Absensi Guru)
const _brnBisa = () => ({ jurnal: new Set(_jadwalPerluJurnal().map((x) => x.j.id)), pulang: new Set(_sesiTinggalPulang().filter((x) => x.cek.ok).map((x) => x.j.id)) });
const _brnJumlah = (a, k) => a.reduce((t, x) => t + x[k], 0);

// ── 3. BAGIAN TAMPILAN ──
function _brnAngka(d) {
  let D;
  if (d.kelola) {
    const h6 = (d.harian || []).slice(-6), wajib = _brnJumlah(h6, "wajib"), hadir = _brnJumlah(h6, "hadir"), jurnal = _brnJumlah(h6, "jurnal");
    if (d.belajar && d.peta) {
      const st = d.peta.map((m) => [m, _brnStatus(m, true)]), id = (f) => new Set(st.filter(f).map(([m]) => m.jadwal.guru_id)).size;
      const mulai = st.filter(([, s]) => s !== "nt" && s !== "iz"), masuk = st.filter(([m]) => m.sesi && m.sesi.jam_masuk), isi = masuk.filter(([m]) => m.sesi.jurnal_id).length;
      const nGuru = id(() => true), nMasuk = id(([m]) => m.sesi && m.sesi.jam_masuk), nIzin = id(([, s]) => s === "iz"), belum = mulai.filter(([, s]) => s === "no").length, k = d.siswaKini || { n: 0 };
      D = [["kartu", t("brGuruHadir"), nMasuk, "/ " + nGuru, _brnPersen(nMasuk, nGuru), nIzin ? brT("brGuruIzin", nIzin) : t("brGuruJadwal"), "monitor"],
        ["papan", t("brSesiJalan"), mulai.length - belum, "/ " + mulai.length, _brnPersen(mulai.length - belum, mulai.length), !mulai.length ? t("brBelumMulai") : belum ? brT("brSesiBelum", belum) : t("brSemuaAbsen"), "monitor"],
        ["jurnal", t("brJurnalIsi"), isi, "/ " + masuk.length, _brnPersen(isi, masuk.length), !masuk.length ? t("brBelumSesi") : st.some(([, s]) => s === "jr") ? brT("brJurnalKurang", st.filter(([, s]) => s === "jr").length) : masuk.length - isi ? brT("brMasihJalan", masuk.length - isi) : t("brSemuaIsi"), "jurnal-guru"],
        ["topi", t("brSiswaHadir"), k.n ? k.hadir : "–", k.n ? "/ " + k.n : "", _brnPersen(k.hadir, k.n), k.n ? brT("brIzinSakitN", k.izin, k.sakit) : t("brTungguJurnal"), "rekap-siswa"]];
    } else {
      const l = d.siswaLalu || { n: 0 };
      D = [["topi", t("brSiswaAktif"), d.siswa ?? "–", "", null, brT("brNKelas", d.kelas), "data-siswa"], ["kartu", t("brGuruAktif"), d.guru ?? "–", "", null, t("brDiRuang"), "data-guru"],
        ["papan", t("brSesiLaksana"), hadir, "/ " + wajib, _brnPersen(hadir, wajib), h6.length ? brT("brHariAkhir", h6.length) : t("brBelumData"), "riwayat-absen"],
        ["jurnal", t("brSiswaHadir"), l.n ? _brnPersen(l.hadir, l.n) : "–", l.n ? "%" : "", _brnPersen(l.hadir, l.n), l.n ? t("brRata") : t("brBelumData"), "rekap-siswa"]];
    }
  } else {
    const s = d.saya || { gagal: true };
    D = [["jam", t("brHadirSaya"), s.persen ?? "–", s.persen === null ? "" : "%", s.persen ?? 0, s.persen === null ? t("brBulanKosong") : t("brBulanSampai"), "riwayat-absen"],
      ["papan", t("brAjarPekan"), s.pekan, "/ " + s.wajib + " " + t("brJP"), _brnPersen(s.pekan, s.wajib), s.wajib ? (s.wajib > s.pekan ? brT("brJPBelum", s.wajib - s.pekan) : t("brLengkap")) : t("brTakJadwal"), "jadwal"],
      ["jurnal", t("brJurnalSaya"), s.jurnal, "/ " + s.mengajar, _brnPersen(s.jurnal, s.mengajar), !s.mengajar ? t("brBulanKosong") : s.mengajar > s.jurnal ? brT("brNBelumIsi", s.mengajar - s.jurnal) : t("brLengkapBulan"), "jurnal-guru"],
      ["kalender", t("brJamAjar"), s.jp, t("brJPPekan"), null, brT("brKelasMapel", s.nKelas, s.nMapel), "jadwal"]];
  }
  if (!d.kelola && !d.saya) D = D.map((x) => [x[0], x[1], "–", "", null, t("brBelumMuat"), x[6]]);
  return D.map((x, i) => `<button type="button" class="bd-kt3 bd-an bd-k3 bd-g" style="--n:${i + 1}" ${_brnBuka(x[6])}>${_brnIkon(x[0])}<span><span class="bd-l">${x[1]}</span><span class="bd-a"><span ${typeof x[2] === "number" ? `data-n="${x[2]}"` : ""}>${x[2]}</span> <small>${x[3]}</small></span>${x[4] === null ? "" : `<span class="bd-tr"><i style="width:${x[4]}%"></i></span>`}<span class="bd-k">${_brnE(x[5])}</span></span></button>`).join("");
}
const _brnCincin = (p, ket, baris, catatan) => `<div class="bd-km"><div class="bd-km-c"><svg viewBox="0 0 146 146" aria-hidden="true"><defs><linearGradient id="bd-emas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d58d"/><stop offset="1" stop-color="#b9862f"/></linearGradient></defs><circle cx="73" cy="73" r="61" stroke="var(--nd)" stroke-width="14"/>${p ? `<circle class="bd-isi" cx="73" cy="73" r="61" stroke="url(#bd-emas)" stroke-width="14" stroke-dasharray="383.3" stroke-dashoffset="${383.3 * (1 - p / 100)}"/>` : ""}</svg><div><b><span data-n="${p}">${p}</span>%</b><small>${ket}</small></div></div><ul>${baris.map(([s, nm, n]) => `<li class="bd-${s}">${_brnSvg(s)}${nm}<b>${n}</b></li>`).join("")}</ul></div>${catatan ? `<p class="bd-nt3">${catatan}</p>` : ""}`;
const _brnMasukLagi = (d) => (d.berikut ? brT("brMasukLagi", _brnTeks(d.berikut, { weekday: "long", day: "numeric", month: "long" }), _brnLagi(_brnSelisih(d.hari, d.berikut))) : t("brMasukTiada"));
function _brnKemajuan(d, k) {
  if (d.kelola) {
    if (d.belajar) {
      if (!d.peta) return _brnKartu(k, 5, t("brMajuHari"), "", `<p class="bd-ket">${t("brMajuGalat")}</p>`);
      const st = d.peta.map((m) => [m, _brnStatus(m, true)]), n = (s) => st.filter((x) => x[1] === s).length, no = st.filter((x) => x[1] === "no"), ki = n("ki");
      const cat = no.length ? brT("brCatBelum", _brnE(_brnKelas(no[0][0].jadwal.kelas?.nama_kelas)), _brnJam(no[0][0].jadwal.jam_mulai)) + (no.length > 1 ? brT("brCatLain", no.length - 1) : "") + "." : ki ? brT("brCatJalan", ki) : n("nt") ? brT("brCatNanti", n("nt")) : t("brCatLewat");
      return _brnKartu(k, 5, t("brMajuHari"), _brnTx(t("brMonitor"), "monitor"), _brnCincin(_brnPersen(n("ok"), st.length), brT("brDari", n("ok"), st.length), [["ok", t("brTuntas"), n("ok")], ["jr", _brnSt("jr"), n("jr")], ["no", _brnSt("no"), n("no")]], cat));
    }
    const h = (d.harian || []).slice(-6), w = _brnJumlah(h, "wajib"), a = _brnJumlah(h, "hadir"), z = _brnJumlah(h, "izin");
    return _brnKartu(k, 5, t("brPekanAkhir"), _brnTx(t("brRiwayat"), "riwayat-absen"), _brnCincin(_brnPersen(a, w), t("brLaksanaKet"), [["ok", t("brLaksana"), a], ["jr", t("brIzinSakit2"), z], ["no", t("brTakCatat"), Math.max(0, w - a - z)]], _brnMasukLagi(d)));
  }
  const J = _brnJadwalSaya(), s = d.saya || {};
  if (J.length) {
    const st = J.map(_brnStatusSaya), n = (x) => st.filter((y) => y === x).length;
    return _brnKartu(k, 5, t("brMajuSaya"), "", _brnCincin(_brnPersen(n("ok"), J.length), brT("brDari", n("ok"), J.length), [["ok", t("brTuntas"), n("ok")], ["jr", _brnSt("jr"), n("jr")], ["no", _brnSt("no"), n("no")]], n("no") ? t("brAdaBelum") : n("jr") ? t("brLengkapi") : n("ok") === J.length ? t("brAlhamdulillah") : t("brTunggu")));
  }
  return _brnKartu(k, 5, t("brHadirBulan"), _brnTx(t("brRiwayat"), "riwayat-absen"), _brnCincin(s.persen || 0, t("brHadirKet"), [["ok", t("brHadir"), s.hadir || 0], ["jr", t("brIzinSakit2"), (s.izin || 0) + (s.sakit || 0)], ["no", t("brAlpha"), s.alpha || 0]], d.belajar ? t("brTakAjar") : _brnMasukLagi(d)));
}
function _brnGrafik(d, k) {
  const alat = `<div class="bd-pl" role="group" aria-label="${t("brRentang")}">${[["pekan", t("brHarian")], ["bulan", t("brPekanan")]].map(([v, n]) => `<button type="button" aria-pressed="${BRN.rentang === v}" ${_brnAksi(() => { BRN.rentang = v; brnGambar(); })}>${n}</button>`).join("")}</div>`;
  let T = (d.harian || []).slice(-6).map((x) => ({ l: _brnTeks(x.t, { weekday: "short" }), j: _brnTeks(x.t, { weekday: "long", day: "numeric", month: "short" }), wajib: x.wajib, hadir: x.hadir }));
  if (BRN.rentang === "bulan") {
    const p = {}; (d.harian || []).forEach((x) => { const s = _brnGeser(x.t, -((_brnTgl(x.t).getDay() + 6) % 7)); (p[s] = p[s] || { wajib: 0, hadir: 0 }).wajib += x.wajib; p[s].hadir += x.hadir; });
    T = Object.keys(p).sort().map((s) => ({ l: _brnTeks(s, { day: "numeric", month: "short" }), j: brT("brPekanTgl", _brnTeks(s, { day: "numeric", month: "long" })), ...p[s] }));
  }
  if (!T.length) return _brnKartu(k, 6, t("brHadirGuru"), alat, _brnSunyi("kartu", t("brBelumData"), t("brGrafikKosong")));
  T.forEach((x) => { x.p = _brnPersen(x.hadir, x.wajib); });
  const W = 400, H = 212, min = Math.min(...T.map((x) => x.p)), bawah = min >= 72 ? 70 : min >= 42 ? 40 : 0, garis = bawah === 70 ? [100, 90, 80, 70] : bawah === 40 ? [100, 80, 60, 40] : [100, 75, 50, 25, 0];
  const x = (i) => (T.length === 1 ? 209 : 40 + (i * (W - 62)) / (T.length - 1)), y = (v) => 12 + ((100 - v) * (H - 46)) / (100 - bawah), jalur = T.map((a, i) => `${i ? "L" : "M"}${x(i)} ${y(a.p)}`).join(""), n = T.length - 1;
  return _brnKartu(k, 6, t("brHadirGuru"), alat, `<div class="bd-gf"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${t("brHadirGuru")}: ${T.map((a) => `${a.j} ${a.p}%`).join(", ")}"><defs><linearGradient id="bd-luas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".3"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>${garis.map((v) => `<path class="bd-gr" d="M36 ${y(v)}H${W - 10}"/>`).join("")}<path d="${jalur}L${x(n)} ${y(bawah)}L${x(0)} ${y(bawah)}z" fill="url(#bd-luas)" stroke="none"/><path class="bd-gs" d="${jalur}" vector-effect="non-scaling-stroke"/></svg><div class="bd-gl" aria-hidden="true">${garis.map((v) => `<span style="left:0;top:${y(v) - 8}px">${v}%</span>`).join("")}${T.map((a, i) => `<span class="bd-xb" style="left:${(x(i) / W) * 100}%;top:${H - 22}px">${a.l}</span><i class="${i === n ? "bd-ak1" : ""}" style="left:${(x(i) / W) * 100}%;top:${y(a.p)}px"></i>`).join("")}<b style="left:${(x(n) / W) * 100}%;top:${y(T[n].p) - 24}px">${T[n].p}%</b></div>${T.map((a, i) => `<span class="bd-gh" style="left:${(x(i) / W) * 100 - 50 / T.length}%;width:${100 / T.length}%" data-tt="<b>${a.j}: ${a.p}%</b>${brT("brSesiDari", a.hadir, a.wajib)}"></span>`).join("")}</div>`);
}
function _brnSiswa(d, k) {
  const A = (d.siswaKelas || []).filter((x) => x.n);
  return _brnKartu(k, 7, t("brHadirSiswa"), _brnTx(t("brRekap"), "rekap-siswa"), A.length ? `<ul class="bd-bk">${A.map((x) => { const p = _brnPersen(x.hadir, x.n); return `<li data-tt="<b>${_brnEtt(_brnKelas(x.nama))}: ${p}%</b>${brT("brCatatan", x.hadir, x.n)}"><span>${_brnE(_brnKelas(x.nama))}</span><span class="bd-tr"><i style="width:${p}%"></i></span><b>${p}%</b></li>`; }).join("")}</ul>` : _brnSunyi("topi", t("brBelumData"), t("brSiswaKosong")));
}
// angka laporan BOSP dibaca dari pengingatnya (data-angka: telat|tanpa nota|selesai|semua|bulan)
function _brnBosp(el) {
  const [telat, nota, selesai, semua, bln] = String(el.dataset.angka || "").split("|").map(Number);
  return [telat ? brT("brBospTelat", telat) : "", nota ? brT("brBospNota", nota) : "", semua > selesai ? brT("brBospBulan", new Intl.DateTimeFormat(brLokal(), { month: "long" }).format(new Date(2026, bln - 1, 15)), selesai, semua) : ""].filter(Boolean).join(" · ");
}
function _brnTugas(d) {
  const a = [], w = d.tunggu || {}, kepsek = _brnAda("kepsek"), nm = (j) => `${_brnE(j.mapel?.nama_mapel || "-")}, ${_brnE(_brnKelas(j.kelas?.nama_kelas))}`;
  const tertunda = (STATE.jurnalTertunda || []).length, alpha = (STATE.alphaKlarifikasi || []).length;
  if (tertunda) a.push(["jurnal", brT("brTundaN", tertunda), t("brTundaKet"), t("brIsiJurnal"), "no", t("brMendesak"), () => tampilkanJurnalTertunda()]);
  _jadwalPerluJurnal().forEach((x) => a.push(["jurnal", t("brJurnalBelum"), nm(x.j) + (x.batasStr ? brT("brBatas", _brnE(x.batasStr)) : ""), t("brIsiJurnal"), "no", t("brHariIniC"), () => handleAbsenPulang(x.j.id)]));
  _sesiTinggalPulang().forEach((x) => a.push(["jam", t("brTinggalPulang"), nm(x.j), t("brAbsen"), "jr", t("brHariIniC"), () => handleAbsenPulang(x.j.id)]));
  if (alpha) a.push(["jam", brT("brAlphaN", alpha), t("brAlphaKet"), t("brPeriksa"), "jr", t("brPerluJawab"), () => tampilkanJurnalTertunda()]);
  const keKepsek = () => showPage("kepsek", "page-kepsek", "menuKepsek");
  if (kepsek && w.izin) a.push(["amplop", brT("brIzinN", w.izin), t("brSetuju"), t("brPeriksa"), "no", t("brMendesak"), keKepsek]);
  if (kepsek && w.tukar) a.push(["tukar", brT("brTukarN", w.tukar), t("brSetuju"), t("brPeriksa"), "no", t("brMendesak"), keKepsek]);
  if (kepsek && w.ajuan) a.push(["soal", brT("brAjuanN", w.ajuan), t("brAjuanKet"), t("brPeriksa"), "jr", t("brMenunggu"), keKepsek]);
  const pagi = d.kelola && typeof rgpBaris === "function"; if (pagi) a.unshift(...rgpBaris(d)); // Ringkasan Pagi sudah memuat dua baris berikut
  if (!pagi && kepsek && w.lupa) a.push(["jam", brT("brLupaN", w.lupa), t("brLupaKet"), t("brBantu"), "", t("brPekanIni"), () => _keLupaJurnalKepsek()]);
  if (!pagi && d.kelola && _brnAda("jurnal-guru") && w.tertunda) a.push(["jurnal", brT("brDitungguN", w.tertunda), t("brDitungguKet"), t("brLihat"), "", t("brDipantau"), () => bukaKedisiplinan("bulan")]);
  const bosp = document.querySelector("#page-dashboard>.brl-banner"), pg = document.querySelector("#page-dashboard>#pg-ingat");
  if (bosp) a.push(["nota", t("brBospJudul"), _brnBosp(bosp), t("brLaporkan"), bosp.classList.contains("merah") ? "no" : "jr", bosp.classList.contains("merah") ? t("brTerlambat") : t("brBulanIni"), () => document.querySelector("#page-dashboard>.brl-banner")?.click()]);
  if (pg) a.push(["megafon", brT("brPgN", parseInt(pg.querySelector("b")?.textContent, 10) || ""), t("brPgKet"), t("brBuka"), "jr", t("brTempo"), () => document.querySelector("#page-dashboard>#pg-ingat button")?.click()]);
  if (w.profil) a.push(["data", brT("brProfilN", w.profil), t("brProfilKet"), t("brLihat"), "", t("brBaru"), () => bukaPerubahanProfil()]);
  return a.sort((x, y) => (x[4] === "no" ? 0 : x[4] === "jr" ? 1 : 2) - (y[4] === "no" ? 0 : y[4] === "jr" ? 1 : 2));
}
function _brnPerlu(d, k) {
  const A = _brnTugas(d), M = A.filter((x) => x[4] === "no"), T = BRN.saring === "no" ? M : A;
  const alat = A.length && M.length && M.length < A.length ? `<div class="bd-pl" role="group" aria-label="${t("brSaring")}">${[["semua", brT("brSemua", A.length)], ["no", brT("brMendesakN", M.length)]].map(([v, n]) => `<button type="button" aria-pressed="${BRN.saring === v}" ${_brnAksi(() => { BRN.saring = v; brnGambar(); })}>${n}</button>`).join("")}</div>` : "";
  return _brnKartu(k, 8, d.kelola ? t("brPutus") : t("brPerhati"), alat, T.length ? T.map((x) => `<div class="bd-tg">${_brnIkon(x[0])}<div><b>${x[1]}</b><small>${x[2]}</small></div><span class="bd-cp ${x[4] ? "bd-" + x[4] : ""}">${x[5]}</span><button type="button" class="bd-ak" ${_brnAksi(x[6])}>${x[3]}</button></div>`).join("") : d.tungguGalat ? _brnSunyi("data", t("brBelumMuat"), t("brPutusGalat")) : _brnSunyi("nota", t("brBeres"), t("brBeresKet")));
}
function _brnPeta(d, k) {
  const judul = d.belajar ? t("brBelajarHari") : d.petaTgl ? brT("brJadwalTgl", _brnTeks(d.petaTgl, { weekday: "long", day: "numeric", month: "long" })) : t("brBelajar");
  if (!d.peta || !d.peta.length) return _brnKartu(k, 9, judul, "", _brnSunyi("papan", d.peta ? t("brBelumJadwal") : t("brPetaGalat"), d.peta ? t("brPetaKosong") : t("brCobaLagi")));
  const jam = [...new Set(d.peta.map((m) => String(m.jadwal.jam_mulai).slice(0, 5)))].sort(), kelas = {}, ada = new Set();
  d.peta.forEach((m) => { const n = m.jadwal.kelas?.nama_kelas || "-", j = String(m.jadwal.jam_mulai).slice(0, 5); ((kelas[n] = kelas[n] || {})[j] = kelas[n][j] || []).push(m); });
  const bobot = ["no", "jr", "ki", "nt", "iz", "ok"], buka = _brnBuka(d.belajar ? "monitor" : "jadwal");
  const sel = (L) => {
    if (!L) return '<span class="bd-kosong"></span>';
    const x = L.map((m) => [m, _brnStatus(m, d.belajar)]).sort((a, b) => bobot.indexOf(a[1]) - bobot.indexOf(b[1])), [m, s] = x[0]; ada.add(s);
    const mp = _brnE(m.jadwal.mapel?.nama_mapel || "-"), kl = _brnE(_brnKelas(m.jadwal.kelas?.nama_kelas));
    return `<button type="button" class="bd-c-${s}" ${buka} data-tt="<b>${_brnE(mp)}, ${_brnE(kl)}</b>${_brnEtt(m.jadwal.guru?.nama || t("brGuruKosong"))}<br>${_brnJam(m.jadwal.jam_mulai)}–${_brnJam(m.jadwal.jam_selesai)} · ${m.labelKhusus && s === "iz" && brLokal() === "id-ID" ? _brnEtt(m.labelKhusus) : _brnSt(s)}${x.length > 1 ? `<br>${brT("brSesiLain", x.length - 1)}` : ""}" aria-label="${mp}, ${kl}, ${_brnSt(s)}">${_brnSvg(s)}<span dir="auto">${mp}</span></button>`;
  };
  const isi = Object.keys(kelas).sort((a, b) => a.localeCompare(b, "id", { numeric: true })).map((n) => `<span class="bd-kn">${_brnE(_brnKelas(n)).replace(t("brKelas") + " ", (x) => `<em>${x}</em>`)}</span>${jam.map((j) => sel(kelas[n][j])).join("")}`).join("");
  return _brnKartu(k, 9, judul, d.belajar ? _brnTx(t("brMonHarian"), "monitor") : _brnTx(t("brJadwal"), "jadwal"), `<div class="bd-geser"><div class="bd-kk" style="--kol:${jam.length}"><span></span>${jam.map((j) => `<span class="bd-kj">${_brnJam(j)}</span>`).join("")}${isi}</div></div>${d.belajar ? `<div class="bd-kg">${BRN_STATUS.filter((s) => ada.has(s)).map((s) => `<span class="bd-c-${s}">${_brnSvg(s)}${_brnSt(s)}</span>`).join("")}</div>` : `<p class="bd-nt3">${_brnMasukLagi(d)}</p>`}`);
}
function _brnJadwal(d, k) {
  const J = _brnJadwalSaya(), alat = _brnTx(t("brSepekan"), "jadwal"), baris = (j, kelas, kanan) => `<div class="bd-jd ${kelas}"><time>${_brnJam(j.jam_mulai)}<small>${_brnJam(j.jam_selesai)}</small></time><div><b>${_brnE(j.mapel?.nama_mapel || "-")}</b><small>${_brnE(_brnKelas(j.kelas?.nama_kelas))}</small></div>${kanan}</div>`;
  if (!J.length) {
    const L = d.jadwalBerikut || [];
    if (!L.length) return _brnKartu(k, 5, t("brJadwalAjar"), alat, _brnSunyi("kalender", t("brTakAdaJadwal"), d.saya && d.saya.jp ? t("brLihatPekan") : t("brCocokkan")));
    return _brnKartu(k, 5, brT(d.kelola ? "brAjarTgl" : "brJadwalTgl", _brnTeks(d.berikut, { weekday: "long", day: "numeric", month: "long" })), alat, L.slice(0, 6).map((j) => baris(j, "", `<span class="bd-st" style="color:var(--text-secondary)">${_brnLagi(_brnSelisih(d.hari, d.berikut))}</span>`)).join(""));
  }
  const kini = _brnKini(), st = J.map(_brnStatusSaya), bisa = _brnBisa(); let depan = st.findIndex((s) => s === "ki" || s === "no"); if (depan < 0) depan = st.indexOf("nt");
  return _brnKartu(k, 5, t("brJadwalAjarHari"), alat, J.map((j, i) => {
    const s = st[i], sisa = _brnMenit(j.jam_mulai) - kini, sesi = sesiUntukJadwal(j.id);
    const kanan = s === "no" && kini <= _brnMenit(j.jam_selesai || j.jam_mulai) ? `<button type="button" class="bd-ak" ${_brnBuka("absensi-guru")}>${t("brAbsenMasuk")}</button>` : bisa.jurnal.has(j.id) || bisa.pulang.has(j.id) ? `<button type="button" class="bd-ak" ${_brnAksi(() => handleAbsenPulang(j.id))}>${bisa.jurnal.has(j.id) ? t("brIsiJurnal") : t("brAbsenPulang")}</button>`
      : s === "no" || s === "jr" ? `<span class="bd-st" style="color:var(--bad)">${_brnSvg("no")}${s === "no" ? _brnSt("no") : sesi.jurnal_id ? t("brBelumPulang") : t("brJurnalBelum")}</span>` : s === "ki" ? `<span class="bd-st" style="color:var(--text-secondary)">${_brnSvg("ki")}${_brnSt("ki")}</span>`
      : s === "nt" ? `<span class="bd-st" style="color:var(--text-secondary)">${sisa <= 60 ? brMenitLagi(sisa) : t("brNanti")}</span>` : `<span class="bd-st ${s === "ok" ? "bd-ok" : ""}">${_brnSvg(s)}${s === "ok" ? _brnSt("ok") : t("brIzinSakit")}</span>`;
    return baris(j, i === depan ? "bd-ki" : "", kanan);
  }).join(""));
}
function _brnAgenda(d, k) {
  const senin = _brnGeser(d.hari, -((_brnTgl(d.hari).getDay() + 6) % 7)), hari = [0, 1, 2, 3, 4, 5, 6].map((i) => _brnGeser(senin, i)), nama = brLokal() === "id-ID" ? ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Ahd"] : hari.map((x) => _brnTeks(x, { weekday: "short" }));
  const pada = (t) => d.agenda.some((a) => t >= a.tanggal_mulai && t <= (a.tanggal_selesai || a.tanggal_mulai));
  return _brnKartu(k, 11, t("brAgenda"), _brnTx(t("brKalender"), "kaldik"), `<div class="bd-pk">${hari.map((t, i) => `<div class="${t === d.hari ? "bd-hi" : ""} ${pada(t) ? "bd-ad" : ""}">${nama[i]}<b>${_brnTgl(t).getDate()}</b></div>`).join("")}</div>${d.agenda.length ? d.agenda.slice(0, 3).map((a) => { const n = _brnSelisih(d.hari, a.tanggal_mulai); return `<div class="bd-ag"><time>${_brnTeks(a.tanggal_mulai, { day: "numeric", month: "short" })}</time><div><b>${_brnE(a.judul)}</b><small>${n < 0 ? t("brAgendaJalan") : _brnTeks(a.tanggal_mulai, { weekday: "long" }) + (STATE.lang === "ar" ? "، " : ", ") + _brnLagi(n)}</small></div></div>`; }).join("") : `<p class="bd-nt3">${t("brAgendaKosong")}</p>`}`);
}
function _brnAkses(d, k) {
  let A = (d.kelola ? [["topi", "data-siswa"], ["kartu", "data-guru"], ["papan", "monitor"], ["amplop", "kepsek"], ["kalender", "jadwal"], ["koin", "kas"], ["megafon", "wa"], ["data", "kantor"]] : [["jam", "absensi-guru"], ["jurnal", "jurnal-guru"], ["kalender", "jadwal"], ["nota", "riwayat-absen"], ["soal", "bank-soal"], ["data", "modul-ajar"], ["topi", "input-nilai"], ["papan", "kantor"]])
    .map(([g, m]) => (m === "wa" ? (isAdmin() && typeof bukaPengumumanWa === "function" ? [g, t("brWa"), _brnAksi(() => bukaPengumumanWa())] : null) : _brnMenu(m) ? [g, _brnE([..._brnMenu(m).children].filter((x) => x.tagName === "SPAN" && !/badge|ikon/.test(x.className)).map((x) => x.textContent.trim()).find(Boolean) || m), _brnBuka(m)] : null)).filter(Boolean);
  if (!A.length) return "";
  const penuh = k === "bd-k12";
  return _brnKartu(k, 10, t("brAkses"), `<span class="bd-ket">${brT("brJumlah", d.siswa ?? "–", d.guru ?? "–", d.kelas)}</span>`, `<div class="bd-ac" style="--kol:${penuh ? A.length : Math.min(4, A.length)}">${A.map((x) => `<button type="button" ${x[2]}>${_brnImg(x[0])}${x[1]}</button>`).join("")}</div>`);
}
// tombol emas di sambutan: hanya muncul saat ada yang bisa dikerjakan sekarang
function _brnTombolSambutan() {
  const b = qs("bd-absen"); if (!b) return;
  const kini = _brnKini(), J = _brnJadwalSaya().map((j) => [j, _brnStatusSaya(j)]), jalan = J.find(([j, s]) => s === "no" && kini <= _brnMenit(j.jam_selesai || j.jam_mulai)), bisa = _brnBisa(), kurang = J.find(([j]) => bisa.jurnal.has(j.id)), dekat = J.find(([j, s]) => s === "nt" && _brnMenit(j.jam_mulai) - kini <= 30);
  const isi = jalan || (!kurang && dekat) ? [t("brAbsenMasuk"), () => showPage("absensi-guru", "page-absensi-guru", "menuAbsensiGuru")] : kurang ? [t("brIsiJurnal"), () => handleAbsenPulang(kurang[0].id)] : null;
  b.hidden = !isi; if (isi) { b.textContent = isi[0]; b.onclick = isi[1]; }
}

// ── 4. MENGGAMBAR ──
function _brnTulis(id, html) { // hanya menulis bila isinya berubah, supaya tidak berkedip
  const el = qs(id); if (!el || BRN.html[id] === html) return false;
  BRN.html[id] = html; el.innerHTML = html; return true;
}
function brnGambar() {
  const wadah = qs("bd"); if (!wadah) return;
  _brnTombolSambutan();
  if (!STATE.guruId) { BRN.d = null; BRN.kunci = ""; _brnTulis("bd-atas", ""); _brnTulis("bd", ""); return; } // belum masuk: tidak ada data yang tampil
  const d = BRN.kunci === _brnKunci() ? BRN.d : null; BRN.aksi = [];
  if (!d) {
    _brnTulis("bd-atas", [1, 2, 3, 4].map(() => `<div class="bd-kt3 bd-k3">${_brnRangka}</div>`).join(""));
    _brnTulis("bd", `<div class="bd-kt3 bd-k7">${_brnRangka}${_brnRangka}</div><div class="bd-kt3 bd-k5">${_brnRangka}${_brnRangka}</div>`); return;
  }
  const punya = _brnJadwalSaya().length > 0 || (!d.belajar && (d.jadwalBerikut || []).length > 0);
  const atas = _brnAngka(d), bawah = d.kelola && typeof rgpKartu === "function"
    ? rgpKartu(d, "bd-k12") + _brnKemajuan(d, "bd-k4") + _brnGrafik(d, "bd-k4") + _brnSiswa(d, "bd-k4 bd-pj") + _brnPeta(d, "bd-k7") + _brnAgenda(d, "bd-k5") + (punya ? _brnJadwal(d, "bd-k7") + _brnAkses(d, "bd-k5") : _brnAkses(d, "bd-k12")) : d.kelola
    ? _brnKemajuan(d, "bd-k4") + _brnGrafik(d, "bd-k4") + _brnSiswa(d, "bd-k4 bd-pj") + _brnPerlu(d, "bd-k5") + _brnPeta(d, "bd-k7") + (punya ? _brnJadwal(d, "bd-k7") + _brnAgenda(d, "bd-k5") + _brnAkses(d, "bd-k12") : _brnAkses(d, "bd-k7") + _brnAgenda(d, "bd-k5"))
    : _brnJadwal(d, "bd-k7") + _brnKemajuan(d, "bd-k5") + _brnPerlu(d, "bd-k7") + _brnAgenda(d, "bd-k5") + _brnAkses(d, "bd-k12");
  const gerak = BRN.gerak !== BRN.kunci; BRN.gerak = BRN.kunci;
  ["bd-atas", "bd"].forEach((id) => qs(id).classList.toggle("bd-masuk", gerak));
  _brnTulis("bd-atas", atas); _brnTulis("bd", bawah);
  if (gerak && !matchMedia("(prefers-reduced-motion:reduce)").matches) _brnHidup();
}
function _brnHidup() {
  const c = document.querySelector("#bd .bd-isi");
  if (c) { const a = c.getAttribute("stroke-dashoffset"); c.style.transition = "none"; c.style.strokeDashoffset = 383.3; c.getBoundingClientRect(); c.style.transition = ""; c.style.strokeDashoffset = a; }
  // angka bergulir sendiri (gerak.js bagian 7)
}
async function brnMuat(paksa) {
  const kunci = _brnKunci(); brnGambar();
  if (!STATE.guruId || supabaseBelumDikonfigurasi() || STATE.ruang === "Pg") return;
  if (BRN.muat === kunci || (!paksa && BRN.kunci === kunci && Date.now() - BRN.t < 180000)) return;
  BRN.muat = kunci;
  try {
    const d = await _brnAmbil();
    if (kunci !== _brnKunci()) return; // akun / ruang berganti selagi memuat
    BRN.d = d; BRN.kunci = kunci; BRN.t = d.galat || d.tungguGalat ? 0 : Date.now(); // ada yang gagal → dicoba lagi saat Beranda dibuka
    brnGambar();
  } catch (e) {
    console.warn("Beranda:", e);
    if (BRN.kunci !== kunci || document.querySelector("#bd .bd-rangka")) { _brnTulis("bd-atas", ""); _brnTulis("bd", `<div class="bd-kt3 bd-k12">${_brnSunyi("data", t("brGalat"), t("brGalatKet"))}</div>`); }
  } finally { if (BRN.muat === kunci) BRN.muat = null; if (kunci !== _brnKunci()) brnMuat(); }
}

(function () {
  const hal = document.getElementById("page-dashboard"); if (!hal) return;
  hal.addEventListener("click", (e) => { const b = e.target.closest("[data-bd]"); const f = b && BRN.aksi[Number(b.dataset.bd)]; if (!f) return; const saring = !!b.closest(".bd-pl"); f(); if (saring) hal.querySelector('.bd-pl [aria-pressed="true"]')?.focus({ preventScroll: true }); });
  // pengingat fitur lain datang belakangan → daftar digambar ulang
  let jeda = 0; new MutationObserver((m) => { if (!m.some((x) => [...x.addedNodes, ...x.removedNodes].some((n) => n.id === "pg-ingat" || (n.classList && n.classList.contains("brl-banner"))))) return; clearTimeout(jeda); jeda = setTimeout(() => { if (BRN.d) brnGambar(); }, 150); }).observe(hal, { childList: true });
  setInterval(() => { if (STATE.currentPage === "dashboard" && !document.hidden && BRN.d && !hal.querySelector(".bd :focus-visible")) brnGambar(); }, 60000);
  // keterangan saat disentuh tetikus
  const tt = document.createElement("div"); tt.id = "bd-tt"; tt.setAttribute("role", "tooltip"); document.body.appendChild(tt);
  const tampil = (e) => { const x = e.target.closest && e.target.closest("[data-tt]"); if (!x) { tt.classList.remove("on"); return; } tt.innerHTML = x.dataset.tt; const r = x.getBoundingClientRect(); tt.style.left = Math.max(8, Math.min(innerWidth - tt.offsetWidth - 8, r.left + r.width / 2 - tt.offsetWidth / 2)) + "px"; tt.style.top = Math.max(8, r.top - tt.offsetHeight - 8) + "px"; tt.classList.add("on"); };
  hal.addEventListener("mouseover", tampil); hal.addEventListener("focusin", tampil); hal.addEventListener("mouseleave", () => tt.classList.remove("on")); document.addEventListener("scroll", () => tt.classList.remove("on"), true); hal.addEventListener("click", () => tt.classList.remove("on"));
})();
