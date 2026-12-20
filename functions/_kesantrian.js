// ============================================================
//  Sambungan aplikasi KESANTRIAN (Rumah Tahfizh Putra, Supabase terpisah) — dibaca server saja
//  memakai secret TAHFIZH_KUNCI. Dipakai Portal Wali (data asrama & tahfizh) dan Portal Santri.
//  Pemetaan santri PKBM ↔ Kesantrian: kv "kesantrian:peta" (ruang Pa) { <siswaIdPKBM>: { kid, nama } }
//  disahkan admin; tanpa pengesahan hanya kecocokan PASTI (nama + tanggal lahir sama) yang dipakai.
// ============================================================
export const KS_URL = "https://dzktudeigvrrblxambjt.supabase.co";
export const normNama = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
export async function ks(env, path) {
  const kunci = env.TAHFIZH_KUNCI; if (!kunci) throw new Error("Sambungan Kesantrian belum dipasang");
  const r = await fetch(KS_URL + "/rest/v1/" + path, { headers: { apikey: kunci, Authorization: "Bearer " + kunci } });
  if (!r.ok) throw new Error("Aplikasi Kesantrian tidak bisa dibaca (" + r.status + ")");
  return r.json();
}
const tgl10 = (t) => String(t || "").slice(0, 10);
// usulan pasangan untuk semua santri PKBM (admin)
export async function usulanPeta(env, santriPkbm, peta) {
  const ksan = (await ks(env, "santri?select=*")) || [];
  const aktif = ksan.filter((x) => !/keluar|lulus|alumni|nonaktif/i.test(String(x.status || "")));
  const pakai = new Set(Object.values(peta || {}).map((p) => String(p.kid)));
  const hasil = santriPkbm.map((s) => {
    const sah = peta && peta[s.id];
    if (sah) { const k = ksan.find((x) => String(x.id) === String(sah.kid)); return { id: s.id, nama: s.nama, kelas: s.kelas, kid: sah.kid, knama: k ? k.nama : sah.nama, jenis: k ? "sah" : "hilang" }; }
    const sama = aktif.filter((x) => normNama(x.nama) === normNama(s.nama));
    const pasti = sama.find((x) => s.lahir && tgl10(x.tanggal_lahir) === tgl10(s.lahir));
    const k = pasti || (sama.length === 1 ? sama[0] : null);
    return { id: s.id, nama: s.nama, kelas: s.kelas, kid: k ? k.id : null, knama: k ? k.nama : "", jenis: pasti ? "pasti" : k && !pakai.has(String(k.id)) ? "nama" : k ? "belum" : "belum" };
  });
  return { hasil, pilihan: aktif.map((x) => ({ kid: x.id, nama: x.nama, kelas: x.kelas || "", kamar: x.nama_kamar || "" })).sort((a, b) => a.nama.localeCompare(b.nama)), dipakai: [...pakai] };
}
// pasangan untuk satu santri (wali): yang disahkan admin, atau yang PASTI (nama + tanggal lahir)
export async function cariPasangan(env, s, peta) {
  const sah = peta && peta[s.id];
  if (sah) { const r = await ks(env, `santri?select=*&id=eq.${encodeURIComponent(sah.kid)}`); return (r && r[0]) || null; }
  if (s.lahir) {
    const r = (await ks(env, `santri?select=*&tanggal_lahir=eq.${tgl10(s.lahir)}`)) || [];
    const p = r.find((x) => normNama(x.nama) === normNama(s.nama)); if (p) return p;
  }
  // nama lengkap persis sama & hanya SATU santri aktif bernama itu (dan belum dipasangkan ke santri lain) → otomatis tersambung (keputusan user 20 Des 2026)
  const semua = (await ks(env, "santri?select=id,nama,status")) || [], dipakai = new Set(Object.values(peta || {}).map((p) => String(p.kid)));
  const sama = semua.filter((x) => !/keluar|lulus|alumni|nonaktif/i.test(String(x.status || "")) && normNama(x.nama) === normNama(s.nama) && !dipakai.has(String(x.id)));
  if (sama.length !== 1) return null;
  const r = await ks(env, `santri?select=*&id=eq.${encodeURIComponent(sama[0].id)}`); return (r && r[0]) || null;
}
const RASR_DEF = [{"k":"ibadah","n":"Ibadah","w":"#059669","i":[["sholat_wajib","Sholat Wajib (Kehadiran)",["Alhamdulillah Datang Tepat Waktu","Kadang Terlambat","Suka Terlambat Hampir Setiap Hari","Sering Tidak Hadir Sholat Berjamaah dan Perlu Pembinaan"]],["rowatib","Sholat Sunnah Rowatib",["Alhamdulillah Rutin Sholat Sunnah Rowatib Tanpa Diingatkan","Rutin Tapi Masih Harus Diingatkan","Tidak Rutin dan Kadang Diam-diam Keluar Sebelum Sholat Sunnah","Belum Pernah Melaksanakan Sholat Sunnah Rowatib"]],["dzikir","Dzikir (Ba'da Sholat, Pagi dan Petang)",["Alhamdulillah Setiap Hari Menjaga Dzikir Pagi dan Petang","Kadang-kadang Harus Diingatkan Dulu","Sering Diam atau Ngobrol di Saat Dzikir","Belum Mau Berdzikir dan Perlu Bimbingan Khusus"]],["qiyam","Qiyamullail",["Alhamdulillah Menjaga Qiyamullailnya","Qodarullah Kadang-kadang","Sesekali Melakukan Qiyamullail","Tidak Pernah dan Seringnya Masuk Musholla Langsung Tidur Lagi"]]]},{"k":"adab","n":"Adab dan Akhlak","w":"#2563EB","i":[["adab_ustadz","Adab kepada Ustadz",["Alhamdulillah Sangat Menjaga Adab kepada Semua Ustadz","Terkadang Melakukan Salam, Salim dan Senyum kepada Ustadz","Jarang Melakukan Salam, Salim dan Senyum kepada Ustadz","Qodarullah Pernah Tidak Beradab kepada Ustadz"]],["adab_teman","Adab kepada Teman",["Alhamdulillah Selalu Menjaga Adab kepada Teman","Terkadang Terjadi Pertengkaran dengan Temannya","Suka Mengganggu Teman","Suka Merendahkan atau Membully Teman"]],["lisan","Menjaga Lisan",["Alhamdulillah Sangat Menjaga Adab Lisan","Terkadang Masih Bercanda dengan Kata-kata Kurang Baik","Sering Mengejek atau Memanggil Teman dengan Julukan Buruk","Sering Berkata Kasar atau Kotor"]],["amanah","Amanah dan Bertanggung Jawab",["Sangat Menjaga Amanah","Pernah Memanfaatkan Amanah untuk Melanggar","Qodarullah Tidak Bisa Diberikan Amanah dan Tanggung Jawab","Sering Menyalahgunakan Amanah dan Perlu Pembinaan Khusus"]],["jujur","Kejujuran",["Alhamdulillah Sangat Menjaga Kejujuran","Terkadang Berdusta baik kepada Ustadz maupun kepada Teman","Sering Berdusta kepada Ustadz ataupun Teman","Masih Berdusta Walau Sudah Berulang Kali Ditegur"]],["aturan","Mematuhi Aturan Pondok",["Masya Allah Semester Ini Selalu Mematuhi Peraturan-peraturan","Semester Ini Terkadang Masih Melanggar Peraturan-peraturan","Semester Ini Sering Sekali Melanggar Peraturan","Melakukan Pelanggaran Berat dan Perlu Pembinaan Khusus"]]]},{"k":"bahasa","n":"Bahasa","w":"#7C3AED","i":[["arab","Keaktifan Berbahasa Arab & Inggris",["Aktif Berbahasa Arab dan Inggris, Hampir Tidak Pernah Melanggar","Rajin Berbahasa Arab dan Inggris, Jarang Melanggar","Terkadang Berbahasa Arab dan Inggris tapi Masih Sering Melanggar","Sangat Sering Melanggar, Jarang Berbahasa Arab maupun Inggris"]],["daerah","Penggunaan Bahasa Daerah",["Alhamdulillah Tidak Pernah Menggunakan Bahasa Daerah","Pernah Menggunakan Bahasa Daerah","Sering Menggunakan Bahasa Daerah","Sangat Sering Menggunakan Bahasa Daerah"]],["mufrodat","Hafalan Mufrodat",["Alhamdulillah Semester Ini Mendapat Banyak Mufrodat Baru","Masih Jarang Menggunakan Mufrodat Baru dan Jarang Membuka Kamus Saku","Tidak Ada Perkembangan Mufrodat di Semester Ini","Belum Mau Menghafal Mufrodat dan Perlu Bimbingan"]],["muh_sughro","Muhadhoroh Sughro",["Masya Allah Sangat Baik dan Percaya Diri Saat Tampil","Baik dalam Berpidato, Semoga Terus Berkembang","Cukup Baik walau Masih Ada Kekurangan","Perlu Banyak Latihan dan Bimbingan Berpidato"]],["muh_kubro","Muhadhoroh Kubro",["Masya Allah Sangat Baik dan Percaya Diri Saat Tampil","Baik dalam Berpidato, Semoga Terus Berkembang","Cukup Baik walau Masih Ada Kekurangan","Perlu Banyak Latihan dan Bimbingan Berpidato"]]]},{"k":"sehat","n":"Kesehatan","w":"#0D9488","i":[["bersih","Kebersihan & Kerapian",["Sangat Menjaga Kebersihan","Masih Harus Diingatkan untuk Kebersihan","Tidak Bisa Menjaga Kebersihan","Sangat Kurang Menjaga Kebersihan Diri dan Lingkungan"]],["olahraga","Olahraga",["Alhamdulillah Sangat Suka Olahraga","Terkadang Ikut Olahraga","Jarang Ikut Olahraga","Tidak Pernah Ikut Olahraga"]]]},{"k":"motivasi","n":"Motivasi","w":"#D97706","i":[["semangat","Semangat Belajar",["Alhamdulillah Memiliki Semangat yang Kuat dalam Belajar di Semester Ini","Semangat Belajarnya Naik Turun Semester Ini","Qodarullah Tidak Memiliki Semangat Belajar di Semester Ini","Perlu Dorongan dan Pendampingan Khusus untuk Belajar"]],["mandiri","Kemandirian",["Semester Ini Sudah Bisa Mandiri dalam Hal Apa pun, Tidak Harus Diingatkan Lagi","Belum Bisa Sepenuhnya Mandiri","Perlu Diingatkan dan Ditegur Dulu","Masih Belum Bisa Mandiri"]]]}];
const aman = async (f) => { try { return await f(); } catch (e) { return { galat: String(e.message || e) }; } };
// semua data asrama & tahfizh untuk wali (TANPA laporan jajan / transaksi kantin)
export async function dataWaliKs(env, k, rasrPeriode) {
  const nm = encodeURIComponent(k.nama);
  const [hafalan, setoran, pelanggaran, rapor, saku, sehat] = await Promise.all([
    aman(() => ks(env, `hafalan_santri?select=*&nama_santri=eq.${nm}&order=bulan_tahun.desc&limit=12`)),
    aman(() => ks(env, `setoran?select=*&nama_santri=eq.${nm}&order=tanggal.desc&limit=40`)),
    aman(() => ks(env, `pelanggaran?select=*&nama_santri=eq.${nm}&order=tanggal.desc&limit=60`)),
    aman(async () => {
      if (!rasrPeriode) return { terbit: false };
      const [r, cfg] = await Promise.all([ks(env, `rapot_asrama?select=*&santri_id=eq.${encodeURIComponent(k.id)}&periode=eq.${encodeURIComponent(rasrPeriode)}`), ks(env, "setelan_terkunci?select=isi&kunci=eq.rapot_asrama_cfg").catch(() => [])]);
      const c = cfg && cfg[0] && cfg[0].isi, aspek = c && Array.isArray(c.aspek) && c.aspek.length ? c.aspek.map((a) => ({ k: a.k, n: a.n, w: a.w, i: (a.i || []).map((x) => [x[0], x[1], x[2]]) })) : RASR_DEF;
      const x = r && r[0];
      return { terbit: true, periode: rasrPeriode, ada: !!x, aspek, nilai: x ? x.nilai || {} : {}, catatan: x ? x.catatan || "" : "", musyrif: x ? x.musyrif || "" : "" };
    }),
    aman(async () => { const u = await ks(env, `uang_saku?select=*&nama_santri=eq.${nm}`); const t = await ks(env, `transaksi?select=tanggal,jumlah,keterangan,jenis&nama_santri=eq.${nm}&jenis=ilike.top*&order=tanggal.desc&limit=10`).catch(() => []);
      return { saldo: u && u[0] ? +u[0].saldo || 0 : null, tgl: u && u[0] ? u[0].tanggal_update || tgl10(u[0].updated_at) : null, masuk: (t || []).map((x) => ({ t: x.tanggal, j: +x.jumlah || 0, ket: x.keterangan || "" })) }; }),
    aman(() => ks(env, `kesehatan?select=*&nama_santri=eq.${nm}&order=tanggal.desc&limit=8`)),
  ]);
  const ambilSetoran = Array.isArray(setoran) ? setoran.map((x) => ({ t: x.tanggal, jenis: x.jenis_setoran || x.jenis || "", hal: x.halaman, sd: x.surah_dari, ad: x.ayat_dari, ss: x.surah_sampai, as: x.ayat_sampai, juz: x.juz, nilai: x.nilai || x.predikat || "" })) : setoran;
  const ambilPel = Array.isArray(pelanggaran) ? pelanggaran.map((x) => ({ t: x.tanggal, jenis: x.jenis_pelanggaran || x.jenis || "", kat: x.kategori || "", poin: +x.poin || 0, sanksi: x.sanksi || "", st: x.status_sanksi || "", ket: x.keterangan || "" })) : pelanggaran;
  return {
    profil: { nama: k.nama, kamar: k.nama_kamar || "", halaqah: k.nama_halaqah || "", kelas: k.kelas || "" },
    tahfizh: { totalJuz: k.total_juz || 0, targetJuz: k.target_juz || 0, terakhir: k.hafalan_terakhir || "", tglSetor: k.tgl_setoran || null, halBulanIni: +k.hal_bulan_ini || 0,
      bulanan: Array.isArray(hafalan) ? hafalan.map((x) => ({ b: x.bulan_tahun, h: +x.jumlah_halaman || 0 })) : [], setoran: ambilSetoran },
    pelanggaran: ambilPel, rapor, saku, sehat,
  };
}
