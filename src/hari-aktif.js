// ============================================================
//  HARI AKTIF — satu aturan untuk SEMUA hitungan absen guru.
//  Dipakai: Alpha otomatis, Absensi Guru, Monitor Harian, Riwayat Absen, Beranda, Laporan Kinerja,
//  Kedisiplinan, Kesimpulan Bulanan, Profil, rekap WA, dan laporan Kantor PKBM.
//  Sebuah sesi mengajar baru jadi KEWAJIBAN bila ketiganya terpenuhi:
//   1. harinya aktif: bukan Ahad (bila diblokir), bukan libur Kaldik, bukan hari ujian / setelah UAS, masih di dalam semester;
//   2. kelasnya tidak sedang ujian menurut Jadwal Ujian;
//   3. jam pelajarannya sudah lewat: hari yang belum terjadi tidak pernah ikut dihitung.
//  Absen yang benar-benar diisi (hadir, izin, sakit) tetap dihitung kapan pun terjadinya.
// ============================================================
function _haSusun(kaldik, blokirAhad, ujianSet) {
  const libur = _kaldikKbmLibur(kaldik), semester = _batasSemesterKaldik(kaldik), ingat = {};
  const cari = (iso) => {
    if (blokirAhad && _hariDariTanggalISO(iso) === "Minggu") return { judul: "Hari Ahad", tutup: true };
    const l = libur.find((k) => iso >= k.tanggal_mulai && iso <= k.tanggal_selesai);
    if (l) return { judul: l.judul || "Libur", tutup: true, ujian: l.jenis !== "libur" };
    // di luar semester: tidak wajib, tetapi absen TIDAK ditutup (jaga-jaga Kaldik semester baru belum diisi)
    return _dalamBatasSemester(iso, semester) ? null : { judul: "Di luar semester aktif", tutup: false };
  };
  const libur1 = (iso) => (iso in ingat ? ingat[iso] : (ingat[iso] = cari(iso))); // null = hari aktif
  const wajib = (iso, kelasId) => !libur1(iso) && !ujianSet.has(`${iso}|${kelasId}`);
  return {
    libur: libur1, aktif: (iso) => !libur1(iso), kelasUjian: (iso, kelasId) => ujianSet.has(`${iso}|${kelasId}`), wajib,
    dihitung: (r) => !!(r._awas || r.hadir_bersyarat || ["hadir", "izin", "sakit"].includes(r.status_kehadiran) || wajib(r.tanggal, r.kelas_id)),
  };
}
async function haKalender(dari, sampai) {
  const [kaldik, ujian] = await Promise.all([apiGetKaldikSemua(), _kbmLiburUjianKelas(dari, sampai)]);
  return _haSusun(kaldik, (STATE.pengaturan || {}).blokir_hari_minggu !== false, ujian.set);
}
// Kalender ruang lain (laporan Kantor PKBM yang memuat semua jenjang)
async function haKalenderRuang(ruang) {
  const r = await supaSemua.from("kaldik_item").select("judul,jenis,keterangan,tanggal_mulai,tanggal_selesai").eq("ruang_id", ruang);
  if (r.error) throw r.error;
  return _haSusun(r.data || [], true, new Set());
}
// Kategori satu sesi: hadir / izin / sakit / alpha, atau "" bila belum waktunya dihitung
function haKategori(r) {
  if (r._awas && r._ganti) return ""; // pengawas yang sudah digantikan
  if (r.status_kehadiran === "hadir" || r.hadir_bersyarat || (!r.status_kehadiran && r.jam_masuk && r.jam_pulang)) return "hadir";
  if (r.status_kehadiran === "izin" || r.status_kehadiran === "sakit") return r.status_kehadiran;
  return r.status_kehadiran === "alpha" || (!r.jam_masuk && _sesiSudahLewat(r.tanggal, r.jadwal_pelajaran?.jam_selesai)) ? "alpha" : "";
}
function haHitung(rows) {
  const n = { hadir: 0, izin: 0, sakit: 0, alpha: 0 };
  (rows || []).forEach((r) => { const k = haKategori(r); if (k) n[k]++; });
  const total = n.hadir + n.izin + n.sakit + n.alpha;
  return { ...n, total, persenHadir: total ? Math.round((n.hadir / total) * 1000) / 10 : 0 };
}
// Libur hari ini untuk Monitor & lencana: { judul, ujian } atau null
async function haLiburHariIni() {
  const hari = tanggalISO();
  return _liburKbmHariIni() || (await haKalender(hari, hari)).libur(hari);
}
