// ===================== STATUS INPUT ARKAS (Draft RKAS → Kertas Kerja ARKAS) =====================
// Tiap rincian Draft diberi tanda: ✅ sudah masuk ARKAS · ❓ perlu keputusan · ⏭️ dilewati · ⬜ belum dimasukkan.
// Tanda bawaan (CS_ARK_AWAL) = hasil input ARKAS 2027 tanggal 22 Des 2026. Bendahara bisa mengubah tanda
// per rincian; perubahan disimpan di BSP.umum.status_arkas (berlaku untuk semua jenjang) dan menimpa tanda bawaan.
// Bila jumlah di Draft berubah setelah ditandai "sudah masuk", rincian diberi peringatan ⚠️ supaya ARKAS ikut diperbarui.

const CS_ARK_TGL = "23 Des 2026";
const CS_ARK_LBL = {
  m: { ik: "✅", nama: "Sudah di ARKAS", warna: "#059669", rgb: "5,150,105" },
  t: { ik: "❓", nama: "Perlu Keputusan", warna: "#d97706", rgb: "217,119,6" },
  l: { ik: "⏭️", nama: "Dilewati Dulu", warna: "#7c3aed", rgb: "124,58,237" },
  b: { ik: "⬜", nama: "Belum Dimasukkan", warna: "#64748b", rgb: "100,116,139" },
};
// [status, jumlah Draft saat ditandai, catatan] — kunci: ruang|id rincian
const CS_ARK_AWAL = {
  "A|mwyjeodvhh6p": ["m", 6600000], "A|mwyjhqlf9iog": ["m", 6000000], "A|mwyjpami5fe8": ["m", 18284000, "Masuk Rp 18.284.000 (Rp 26.000 di bawah Draft): 05.02.03 Pengadaan Buku Teks Utama/Pendamping, rek Belanja Modal Buku Umum, April — SSH27 Buku Matematika SD @111.000 × 17 (Sprint Matematika 6); SSH27 Buku Bahasa Inggris SD (Grow with English): @135.000 × 51 (kelas 2–3), @157.000 × 30 (kelas 4), @144.000 × 18 (kelas 5), @130.000 × 17 (kelas 6)."],
  "A|mwyjyz0wqddo": ["m", 564000, "Masuk sebagai Kertas A4 70 gram @47.000 (digabung semua jenjang)."], "A|mx1bo0s6fisv": ["m", 11500000], "A|mx1bryy9945s": ["m", 3600000],
  "A|mx1c4so7ry18": ["m", 258000, "Masuk Rp 258.000: SSH27 Bantal Guling-Silikon 2 × Rp 129.000 (03.05.02 UKS, September), rek Belanja Modal Alat Rumah Tangga Lainnya."], "A|mx71d9ghwlqk": ["m", 450000], "A|mx71xxe29ck8": ["m", 1000000, "Masuk @25.000 (harga terendah) — Draft sudah disamakan (23 Des)."],
  "A|mxygjmhrdcu4": ["m", 2400000], "A|mwyjkbosm2no": ["m", 2440800, "Masuk per kWh (tarif Sosial); selisih pembulatan Rp 3.600."], "A|mwyjwyxfd7jj": ["m", 14400000],
  "A|mwyk0i02k3l4": ["m", 588000, "Masuk sebagai Kertas F4 70 gram @49.000 (digabung semua jenjang)."], "A|mx1bod8atdbp": ["m", 3552000], "A|mx1bu3oeusup": ["m", 7200000, "Masuk sebagai Instruktur LKP 4 jam × Rp 150.000."],
  "A|mx1bwz3lon7u": ["m", 600000], "A|mx71ecey7n1w": ["m", 200000, "Masuk sebagai SSH27 Banner-Bahan Cetak."], "A|mx727ccadqe5": ["m", 400000], "A|mxyg7g5ybyzk": ["m", 6000000],
  "A|mxyh3yvcl5n3": ["m", 1000000, "Masuk sebagai Upah Tukang harian, 10 bulan (tanpa Sep & Okt)."], "A|mwyk2vy293ak": ["m", 1800000], "A|mx1bqcv8el7c": ["m", 6882000], "A|mx1buzmp4kxl": ["m", 3600000],
  "A|mx1bx3irdeiq": ["m", 200000], "A|mx1c9krbn5di": ["m", 40000, "Masuk sebagai SSH27 Obat Nyamuk Spray."], "A|mx70p8pat67f": ["m", 5400000],
  "A|mx727u4er4wt": ["m", 1200000, "Masuk @60.000 (harga terendah) — Draft sudah disamakan (23 Des)."], "A|mx72bw7pdkoz": ["m", 1200000], "A|mxyg9ktualnd": ["m", 6000000], "A|mwyk3s980sq2": ["m", 1200000],
  "A|mx1bqygme7su": ["m", 800000], "A|mx1bv6diq4ek": ["m", 3600000], "A|mx1bxn93veep": ["m", 200000],
  "A|mx1ccb6gc0aq": ["m", 404000, "Masuk Rp 404.000: SSH27 Alat P3K 1 set Maret + 1 set Agustus × Rp 202.000 (03.05.02 UKS), rek Belanja Komponen-Komponen Peralatan."], "A|mx728plrh1fp": ["m", 1040000], "A|mxygb61e65ho": ["m", 6000000],
  "A|mwyk5bnnrpw0": ["m", 1572000], "A|mx1bxs09ucsd": ["m", 100000], "A|mx1cdxo8pfcg": ["m", 127500, "Masuk Rp 127.500: SSH27 Hansaplast Roll Kain 17 roll × Rp 7.500 (03.05.02 UKS, September)."],
  "A|mx1clr18me9t": ["m", 500000, "Masuk: digabung ke baris SSH27 CCTV 8 Kamera Putri (05.08.02, Maret) — 1 paket jadi Rp 7.500.000 (batas Rp 8.721.000). 1 dari 8 kamera untuk Paket A; tidak perlu transfer antarjenjang (satu rekening BOSP)."], "A|mx72hm815aku": ["m", 4000000, "Masuk sebagai SBU27 Sewa Mobil Bus/Angkutan Umum (03.03.07), Mei."],
  "A|mxygc1phyf5v": ["m", 6000000], "A|mx1by0g0p0cb": ["m", 100000], "A|mx1cg4sp2ei5": ["m", 105000, "Masuk Rp 105.000: SSH27 Minyak Kayu Putih 30 ml 7 botol × Rp 15.000 (03.05.02 UKS, September)."], "A|mx1cqj2jqx8v": ["m", 10000000],
  "A|mx70spzmgc1u": ["m", 1800000], "A|mxygd3yx3b22": ["m", 6000000], "A|mx1bybxfkldf": ["m", 300000], "A|mx1cgrx8rsjq": ["m", 50000], "A|mx70txd07bl2": ["m", 270000], "A|mxygefgul3yz": ["m", 6000000],
  "A|mx1ch309pyzq": ["m", 159000, "Masuk Rp 159.000: SSH27 Perban kassa roll 6 roll × Rp 26.500 (03.05.02 UKS, September)."], "A|mx70uh3ymw6v": ["m", 239200],
  "A|mx1che032oo4": ["m", 12000, "Masuk Rp 12.000: Pyrexin (Paracetamol 500 mg)-Bahan Medis 20 tablet Maret + 20 tablet Agustus × Rp 300 (03.05.02 UKS), rek Belanja Obat-Obatan. Barang lama tanpa label SSH27; saat belanja harga per tablet maks Rp 300."], "A|mx70v1ww92id": ["m", 252000], "A|mx70vldprmmw": ["m", 108000], "A|mx70wc2s2nkw": ["m", 563904],
  "A|mx70ytriw30q": ["m", 252000, "Masuk 2 pak × Rp 63.000 (batas SSH per pak) — Draft sudah disamakan (23 Des)."], "A|mx7106ktk8av": ["m", 180000, "Masuk 2 pak × Rp 45.000 (batas SSH per pak) — Draft sudah disamakan (23 Des)."],
  "Pa|mwsoae0nip9v": ["m", 36180000, "Masuk per kWh (tarif Sosial)."], "Pa|mwsqen7nbj07": ["m", 3840000], "Pa|mwsqkkhmed6p": ["m", 6000000, "Masuk sebagai SBU27 Honor Tenaga Administrasi Umum (06.05.05)."],
  "Pa|mwsr8tzs2em7": ["m", 1250000], "Pa|mwsvj116rcky": ["m", 1440000], "Pa|mwsvssk544bd": ["m", 1225000, "Masuk @49.000 (F4 70 gram) — Draft sudah disamakan (23 Des)."], "Pa|mwsw2zt5xl6f": ["m", 2000000],
  "Pa|mwswapkiyjhx": ["m", 12782496, "MASUK (dirinci): buku kelas 7 (6 mapel × 12 eks, 1 buku utk 2 siswa) Rp 9.936.000 sudah di ARKAS, September, 05.02.03, rek Belanja Modal Buku Umum, harga batas SSH27: B.Indonesia SMP 125.000, B.Inggris SMP 117.000 (digabung ke baris Putri: 9+12 = 21), IPA Terpadu SMP 171.000, IPS Terpadu SMP 147.000, Matematika SMP 125.000, PPKn SMP 143.000. Tambahan buku bacaan agama 9 judul × 1 eks Rp 890.000 masuk sebagai SSH27 Buku Pendidikan Agama Islam SMP (Buku Bacaan SMP, batas 125.000), September, 05.02.03, rek Belanja Modal Buku Umum: 4 × 85.000, 1 × 90.000, 2 × 110.000, 2 × 120.000. Tambahan kedua buku kisah teladan 8 judul Rp 420.000 (SSH27 Buku PAI SMP): 5 × 55.000 (30 Kisah Teladan Abu Bakar, Ali, Umar, Utsman [harga Utsman diasumsikan 55.000 seperti serinya], Kisah Nabi dan Rasul), 2 × 50.000 (10 Sahabat Cilik, Kecerdasan Para Sahabat), 1 × 45.000 (Aku Tidak Takut Setan). Koding Total masuk Rp 10.826.000; sisa Rp 1.804.000 menunggu daftar buku berikutnya. Draft: katalog lama sudah dihapus, baris borongan masih ada. AI Rp 1.378.000: SSH27 Buku TIK SMP 4 × 120.000 (Koding SMP kls 7 ×3, kls 8 ×1) + 1 × 121.000 (kls 9); SSH27 Pembina SLTA 5 × 107.000 (Explorium kls 10) + 2 × 121.000 (Explorium kls 11, 12). Semua September, 05.02.03, rek Belanja Modal Buku Umum. Total buku Putra di ARKAS Rp 12.624.000 dari Rp 12.630.000. Penutup pagu: tambah 1 × SSH27 Buku TIK SMP (Koding SMP kls 7, harga katalog 120.000) supaya Belum Dianggarkan = 0, mula-mula Rp 123.266 lalu (23 Des) dinaikkan ke Rp 158.496 (batas SSH27 162.500) untuk menampung sisa Rp 35.230 dari penyesuaian papan tulis Putri; total semua buku Putra Rp 12.782.496. Draft: disamakan jadi 1 baris Buku Rp 12.782.496 (September) dengan rincian di atas (23 Des)."], "Pa|mwwpoxpw8td2": ["m", 1040000], "Pa|mxu9omt3irzl": ["m", 39213000], "Pa|mwsvpuw2208b": ["m", 1200000],
  "Pa|mwsvsy25enji": ["m", 1175000], "Pa|mwwopzuj2ych": ["m", 1000000], "Pa|mwsrieeho3mk": ["m", 1800000], "Pa|mwsveayc2gpk": ["m", 900000], "Pa|mwsvfmwous24": ["m", 1200000], "Pa|mwsvzr8llgsi": ["m", 1000000],
  "Pi|mwybgzpiztc0": ["m", 4752770], "Pi|mwyelomnuw74": ["m", 19375000, "Masuk sebagai SSH27 Tablet PC-Wifi/LTE 5 × 3.875.000."], "Pi|mwyfaa7wvmbp": ["m", 450000],
  "Pi|mwyfb2pxl5q5": ["m", 3600000, "Masuk sebagai upah kebersihan seperti Paket A: 06.05.05 Pelaksanaan Supervisi Administrasi Tata Usaha, rek Belanja Jasa Tenaga Kebersihan, SBU27 Upah Petugas Kebersihan (batas Rp 1.250.000/orang/bulan), 1 orang × Rp 300.000 × 12 bulan."], "Pi|mwyfoksvh5j4": ["m", 470000, "Digabung di baris Kertas A4 70 gram (Agustus 16 rim)."],
  "Pi|mwyfv8kelhh2": ["m", 17240000, "Masuk Rp 17.240.000 sesuai sheet 2027 FIX (96 judul, 241 buku): 48 baris 05.02.03 Belanja Modal Buku Umum, September (SSH27 B.Inggris SMP, B.Indonesia SMA/SMP, Matematika SMP/SMA, Ekonomi SMA, PKn SMP, Pembina SLTA Buku Bacaan). Harga nota tiap buku tidak boleh melebihi harga di ARKAS."], "Pi|mwzutjumnsr6": ["m", 8480000, "Masuk sebagai SSH27 Meja Komputer dan Kursi @530.000 × 16."],
  "Pi|mwzwbxvbjkoi": ["m", 1530000, "Masuk sebagai SBU27 Kudapan (Snack)-Konsumsi Rapat SKPD (batas Rp 17.000/orang) 90 × Rp 17.000, Juli, 03.01.01 Pelaksanaan Pendaftaran Murid Baru (PMB), rek Belanja Makanan dan Minuman Rapat. Konsumsi panitia/peserta pendaftaran; snack MPLS sendiri dihapus."], "Pi|mwzwgbkn018i": ["m", 1350000, "Masuk sebagai SSH27 Cover Laporan-Hardcover (batas Rp 210.000/buah) 27 × Rp 50.000, April, 08.04.16 Penyediaan Laporan Hasil Ujian/Asesmen, rek Bahan Cetak dan Penggandaan."], "Pi|mwzwibi16rlm": ["m", 2400000],
  "Pi|mx44r0dmq3pb": ["m", 2000000, "Masuk di 03.03.14 (Pesantren Kilat & Keagamaan)."], "Pi|mxymla6z2jpf": ["m", 6000000, "Masuk: digabung ke baris SBU27 Honor Tenaga Administrasi Umum-Non PNSD Rp 500.000 (06.05.05) — 2 orang/bulan: Ryan Nugroho (penyelenggara Putra) + Nurul Mizaniah (Putri)."],
  "Pi|mwyfnm6dm81u": ["m", 30207600, "Masuk per kWh (tarif Sosial)."], "Pi|mwzs0cdphz16": ["m", 490000, "Digabung di baris Kertas F4 70 gram (Agustus 16 rim)."], "Pi|mwzuexddg04j": ["m", 18230000], "Pi|mwzwf5lzc7bt": ["m", 75000], "Pi|mx2pykhdlaax": ["m", 4320000],
  "Pi|mx2r8kwk93bp": ["m", 600000], "Pi|mx44fxzbmgoi": ["m", 570000, "Masuk sebagai SSH27 Bingkai Foto ukuran 40 x 30 cm, kayu/plastik (batas Rp 100.000) 6 × Rp 95.000, Oktober, 05.02.01 Penyediaan/Pembuatan Media Pembelajaran, rek Perabot Kantor."], "Pi|mx44xx4ry6rz": ["m", 75000], "Pi|mwzscza1c64a": ["m", 1600000, "Digabung di baris SSH27 Tinta Printer @100.000 (Agustus 31 botol)."], "Pi|mwzuif7jodip": ["m", 3552000, "Masuk sebagai SSH27 Printer-Print, Scan, Copy 2 unit × Rp 1.776.000, April (05.09.04). Satu baris ARKAS bersama printer Paket A (Oktober 2 unit). Dulu 1 unit sempat di September, sudah dipindah ke April (23 Des)."],
  "Pi|mx44ilkjxp4k": ["m", 250000], "Pi|mwzwq4a1fbi9": ["m", 12487000], "Pi|mx44v9y33qsj": ["l", 1500000, "DIHAPUS (keputusan bendahara): mikroskop tidak dimasukkan ARKAS."],
  "Pi|mxynfeleeb0q": ["m", 7500000, "Masuk sebagai SSH27 CCTV 8 Kamera (05.08.02, Maret). Di ARKAS 1 paket @7.500.000 karena sudah termasuk CCTV Paket A Rp 500.000."],
  "Pi|mxyna31ybw5n": ["m", 85000, "Masuk sebagai SSH27 Timbangan (UKS 03.05.02, April)."],
  "Pi|mxypv9n7y1lq": ["m", 4070000, "Masuk sebagai SBU27 Sewa Mobil Bus/Angkutan Umum (03.03.07, Desember) Rp 4.070.000 (batas Rp 9.000.000). Dinaikkan dari Rp 2.500.000 sesuai draft terbaru."],
  "Pi|mxyq40toqbjf": ["m", 60000, "Masuk sebagai SSH27 Materai Rp 10.000 (07.05.01, Maret)."],
  "Pi|mxyq1eiexd3x": ["m", 270230, "Masuk sebagai SSH27 Papan Tulis Putih/White Board (05.02.01, September)."],
  "Pi|my076kn67lyr": ["m", 185000, "Masuk sebagai SSH27 Alat dan Bahan Praktik-Alat dan Bahan Praktik Pelatihan (batas Rp 1.000.000/paket) 1 paket × Rp 185.000, April, 05.02.01 Penyediaan/Pembuatan Media Pembelajaran, rek Belanja Bahan-Bahan Lainnya (keputusan bendahara; SSH27 tidak punya microtoise). Nota: alat peraga praktik pengukur tinggi badan, dipakai untuk pelajaran (IPA/PJOK)."],
  "Pi|mxyptozxtvcr": ["l", 935000, "DIHAPUS (keputusan bendahara): saringan air RO tidak ada di SSH27. Diganti papan tulis: SSH27 Papan Tulis-Papan Tulis Whiteboard (batas Rp 1.661.500) 1 buah × Rp 1.661.500, Oktober, 05.08.04 Pengadaan Perlengkapan Satuan Pendidikan, rek Belanja Modal Alat Kantor Lainnya. Draft Putri perlu diganti: hapus saringan RO, tambah papan tulis."],  "Pg|pg-mwpspvnn749q2": ["m", 21600000, "Masuk: SBU27 Honor Tenaga Administrasi Umum-Non PNSD Rp 1.800.000 × 12 (06.05.05). Nama tidak dicantumkan di ARKAS (seperti 2026)."],
  "Pg|pg-mwpsqlzokph1e": ["m", 6000000, "Masuk: digabung dengan Operator Dapodik jadi 1 baris SBU27 Honor Tenaga Administrasi Umum-Non PNSD Rp 1.000.000 × 12 (06.05.05)."],
  "Pg|pg-mwpsr4ac7mtwf": ["m", 9600000, "Masuk: SBU27 Upah Tenaga Administrasi Keuangan Rp 800.000 × 12 (06.05.05, rek Jasa Tenaga Administrasi) — pengganti rekening Honorarium Bendahara yang tidak ada di ARKAS."],
  "Pg|pg-mwt0zgwkm5elz": ["m", 6000000, "Masuk: digabung dengan Sekretaris jadi 1 baris SBU27 Honor Tenaga Administrasi Umum-Non PNSD Rp 1.000.000 × 12 (06.05.05)."],
  "Bs|kb-mxy3t12zec4l8-0": ["m", 3000000, "Masuk: 04.06.05 Peningkatan Kompetensi Guru/Tutor, Februari — rek Belanja Kursus Singkat/Pelatihan, uraian Kontribusi Pelatihan Peningkatan Kompetensi Guru 3 orang/hari × Rp 1.000.000 (1 paket/orang × 3 hari). Diganti 23 Des dari uang harian + penginapan (Belanja Perjalanan Dinas, perlu SPPD) supaya bukti cukup nota/kwitansi kontribusi dari forum Kombel."],
  "Pi|my073x7663p6": ["m", 1005000, "Masuk sebagai SSH27 Pengadaan Mebel Sekolah-Papan Tulis (batas Rp 1.557.500) 1 buah × Rp 1.005.000, September, 05.08.04 Pengadaan Perlengkapan Satuan Pendidikan, rek Belanja Modal Mebel (baris lama Rp 790.230 diubah, 23 Des). Baris lama papan tulis magnet Rp 250.000 (April) DIHAPUS dari ARKAS karena dobel dengan papan tulis magnet baru Rp 270.230."],
  "Pi|my09m35c95oy": ["m", 1661500, "Masuk sebagai SSH27 Papan Tulis-Papan Tulis Whiteboard (batas Rp 1.661.500) 1 buah × Rp 1.661.500, Oktober, 05.08.04 Pengadaan Perlengkapan Satuan Pendidikan, rek Belanja Modal Alat Kantor Lainnya — pengganti saringan air RO (keputusan bendahara). Ditambahkan ke Draft Putri saat Draft disamakan dengan ARKAS (23 Des)."],
  "Pi|mx44vh77mqc8": ["m", 900000, "Masuk sebagai SSH27 Alat dan Bahan Praktik-Alat dan Bahan Praktik Pelatihan (batas Rp 1.000.000/paket) 1 paket × Rp 900.000, September, 05.02.01 Penyediaan/Pembuatan Media Pembelajaran, rek Belanja Bahan-Bahan Lainnya. Nota: alat peraga praktik (model anatomi)."], "Pi|mx44waolsbbn": ["m", 1700000, "Masuk sebagai SSH27 Alat dan Bahan Praktik-Alat dan Bahan Praktik Pelatihan (batas Rp 1.000.000/paket) 2 paket × Rp 850.000, September, 05.02.01 Penyediaan/Pembuatan Media Pembelajaran, rek Belanja Bahan-Bahan Lainnya. Nota: alat peraga praktik (torso anatomi)."], "Pi|mxckoxd7htd4": ["m", 790230], "Pi|mxyk9ids99lb": ["m", 270000, "Masuk sebagai SSH27 Timbangan-Digital."],
};
// pekerjaan yang tidak terikat satu rincian Draft
const CS_ARK_TUGAS = [
  ["✅", "Draft sudah sama dengan ARKAS (23 Des 2026)", "Total Rp 481.800.000 dan tiap bulan cocok dengan Rincian Kertas Kerja Bulanan ARKAS. Tiap rincian Draft punya kode kegiatan & nama barang ARKAS-nya. Kunci Draft supaya tidak berubah lagi."],
  ["📤", "Kirim / Ajukan Pengesahan ARKAS", "Ditekan sendiri oleh Bendahara di aplikasi ARKAS."],
];

const _csArkKunci = (x) => `${x.ruang}|${x.id}`;
const _csArkSimpanan = () => ((typeof BSP !== "undefined" && BSP.umum && BSP.umum.status_arkas) || {});
// status satu rincian → { s, cat, oleh, t, j, ubah, berubah }
function csArkStatus(x) {
  const k = _csArkKunci(x), o = _csArkSimpanan()[k], a = CS_ARK_AWAL[k];
  const jml = Math.round(Number(x.jumlah) || 0);
  let r;
  if (o && o.s) r = { s: o.s, cat: o.cat || "", oleh: o.oleh || "", t: o.t || 0, j: Number(o.j) || 0, ubah: true };
  else if (a) r = { s: a[0], cat: a[2] || "", oleh: "", t: 0, j: a[1], ubah: false };
  else r = { s: "b", cat: "", oleh: "", t: 0, j: 0, ubah: false };
  r.berubah = r.s === "m" && r.j > 0 && Math.abs(r.j - jml) >= 1;
  return r;
}
const _csArkItem = (items) => items.filter((x) => (Number(x.jumlah) || 0) > 0 && !String(x.id || "").startsWith("__kb") && ["A", "Pa", "Pi", "Pg", "Bs"].includes(x.ruang));
function csArkRingkas(items) {
  const c = { m: [0, 0], t: [0, 0], l: [0, 0], b: [0, 0], ubah: 0, total: 0, n: 0 };
  _csArkItem(items).forEach((x) => { const st = csArkStatus(x), v = Number(x.jumlah) || 0; c[st.s][0]++; c[st.s][1] += v; c.total += v; c.n++; if (st.berubah) c.ubah++; });
  return c;
}
function csArkBadge(x) {
  const st = csArkStatus(x), L = CS_ARK_LBL[st.s];
  return `<span class="ark-pil" style="--w:${L.warna};--rgb:${L.rgb}" title="${_csE(st.cat || L.nama)}">${L.ik} ${L.nama}${st.berubah ? " · ⚠️ berubah" : ""}</span>`;
}

// ── tab "Status ARKAS" di halaman Cek SSH ──
function csArkHtml(items) {
  const semua = _csArkItem(items), c = csArkRingkas(semua), f = CS.ark || "";
  const pakai = semua.filter((x) => { const st = csArkStatus(x); return !f || (f === "ubah" ? st.berubah : st.s === f); });
  const pct = c.total ? Math.round((c.m[1] / c.total) * 1000) / 10 : 0, ubah = _csBolehUbah();
  const kartu = (k) => { const L = CS_ARK_LBL[k]; return `<div class="ark-stat${f === k ? " pilih" : ""}" style="--w:${L.warna};--rgb:${L.rgb}" onclick="csArkFilter('${f === k ? "" : k}')"><span class="cs-ikon" style="background:rgba(${L.rgb},.16)">${L.ik}</span><div><b>${c[k][0]}</b> <small>${L.nama}</small><i>${_csRp(c[k][1])}</i></div></div>`; };
  const urut = { t: 0, b: 1, l: 2, m: 3 };
  const baris = pakai.slice().sort((a, b) => { const sa = csArkStatus(a), sb = csArkStatus(b); return (sb.berubah - sa.berubah) || urut[sa.s] - urut[sb.s] || String(a.ruang).localeCompare(b.ruang) || (Number(b.jumlah) || 0) - (Number(a.jumlah) || 0); });
  return `<div class="ark-hero"><span class="cs-ikon putih">🏛️</span><div style="flex:1;min-width:0">
      <b>Status Input ARKAS ${CS.th || ""}</b>
      <div>${c.m[0]} dari ${c.n} rincian Draft sudah masuk Kertas Kerja ARKAS · <b>${_csRp(c.m[1])}</b> dari ${_csRp(c.total)} (${pct}%).</div>
      <div class="ark-bar"><i style="width:${pct}%"></i></div>
      <div class="ark-kecil">Tanda bawaan dari input ${CS_ARK_TGL}. ${ubah ? "Ubah tanda dengan tombol di tiap rincian." : "Tanda diatur Bendahara."}</div></div></div>
    <div class="ark-stats">${["m", "t", "l", "b"].map(kartu).join("")}
      ${c.ubah ? `<div class="ark-stat${f === "ubah" ? " pilih" : ""}" style="--w:#dc2626;--rgb:220,38,38" onclick="csArkFilter('${f === "ubah" ? "" : "ubah"}')"><span class="cs-ikon" style="background:rgba(220,38,38,.16)">⚠️</span><div><b>${c.ubah}</b> <small>Berubah di Draft</small><i>ARKAS perlu diperbarui</i></div></div>` : ""}</div>
    ${csArkTugasHtml(semua)}
    ${f ? `<div class="ark-filter">Menampilkan: <b>${f === "ubah" ? "Berubah di Draft" : CS_ARK_LBL[f].nama}</b> · <a onclick="csArkFilter('')">tampilkan semua</a></div>` : ""}
    <div class="cs-list">${baris.length ? baris.map((x) => csArkBaris(x, ubah)).join("") : `<div class="card cs-kosong">Tidak ada rincian untuk pilihan ini 🎉</div>`}</div>`;
}
function csArkBaris(x, ubah) {
  const st = csArkStatus(x), L = CS_ARK_LBL[st.s], idx = CS.items.indexOf(x);
  const tombol = ["m", "t", "l", "b"].map((k) => `<button class="ark-tb${st.s === k ? " on" : ""}" style="--w:${CS_ARK_LBL[k].warna};--rgb:${CS_ARK_LBL[k].rgb}" onclick="csArkTandai(${idx},'${k}')" title="${CS_ARK_LBL[k].nama}">${CS_ARK_LBL[k].ik} ${CS_ARK_LBL[k].nama}</button>`).join("");
  return `<div class="ark-baris" style="--w:${L.warna};--rgb:${L.rgb}">
    <div class="cs-b1"><span class="cs-st">${L.ik}</span>${_csBadgeR(x.ruang)}<b>${_csE(String(x.uraian).trim())}</b>${x.kelNama ? `<span class="ark-kel">${_csE(x.kelNama)}</span>` : ""}
      <span class="ark-jml">${_csRp(x.jumlah)}</span></div>
    <div class="cs-kecil" style="margin-top:4px">${(Number(x.vol) || 1).toLocaleString("id-ID")} ${_csE(x.sat || "")} × ${_csRp(x.harga)}${x.frek > 1 ? " × " + x.frek + " bln" : ""}</div>
    ${st.berubah ? `<div class="ark-cat merah">⚠️ Jumlah di Draft berubah dari ${_csRp(st.j)} menjadi ${_csRp(x.jumlah)} setelah ditandai masuk ARKAS — perbarui baris di ARKAS, lalu tandai ulang ✅.</div>` : ""}
    ${st.cat ? `<div class="ark-cat">📝 ${_csE(st.cat)}</div>` : ""}
    ${st.ubah && st.oleh ? `<div class="ark-kecil2">Ditandai ${_csE(st.oleh)}${st.t ? " · " + new Date(st.t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : ""}</div>` : ""}
    ${ubah ? `<div class="ark-aksi">${tombol}<button class="ark-tb" onclick="csArkCatatan(${idx})">📝 Catatan</button>${st.ubah ? `<button class="ark-tb" onclick="csArkReset(${idx})" title="Kembali ke tanda bawaan ${CS_ARK_TGL}">↩️</button>` : ""}</div>` : ""}
  </div>`;
}
// daftar kerja: semua yang belum selesai, dikelompokkan
function csArkTugasHtml(semua) {
  const grup = { t: [], b: [], l: [] };
  semua.forEach((x) => { const st = csArkStatus(x); if (grup[st.s]) grup[st.s].push({ x, st }); });
  const ubah = semua.filter((x) => csArkStatus(x).berubah);
  const blok = (k, judul, arr) => arr.length ? `<div class="ark-tugas-g"><div class="ark-tugas-h" style="--w:${CS_ARK_LBL[k].warna}">${CS_ARK_LBL[k].ik} ${judul} <span>${arr.length} · ${_csRp(arr.reduce((a, o) => a + (Number(o.x.jumlah) || 0), 0))}</span></div>
    <ol>${arr.map(({ x, st }) => `<li>${_csBadgeR(x.ruang)} <b>${_csE(String(x.uraian).trim())}</b> <span class="ark-kecil2">${_csRp(x.jumlah)}</span>${st.cat ? `<div class="ark-kecil2">${_csE(st.cat)}</div>` : ""}</li>`).join("")}</ol></div>` : "";
  const isi = blok("t", "Perlu keputusan / tidak ada di SSH", grup.t) + blok("b", "Belum dimasukkan ke ARKAS", grup.b) + blok("l", "Dilewati dulu (tinjau ulang)", grup.l)
    + (ubah.length ? `<div class="ark-tugas-g"><div class="ark-tugas-h" style="--w:#dc2626">⚠️ Berubah di Draft setelah masuk <span>${ubah.length}</span></div><ol>${ubah.map((x) => `<li>${_csBadgeR(x.ruang)} <b>${_csE(String(x.uraian).trim())}</b></li>`).join("")}</ol></div>` : "")
    + `<div class="ark-tugas-g"><div class="ark-tugas-h" style="--w:#2563eb">🗒️ Pekerjaan lain</div><ol>${CS_ARK_TUGAS.map(([ik, j, t]) => `<li>${ik} <b>${_csE(j)}</b><div class="ark-kecil2">${_csE(t)}</div></li>`).join("")}</ol></div>`;
  return `<details class="ark-tugas" ${CS.arkTutup ? "" : "open"} ontoggle="CS.arkTutup=!this.open"><summary>📋 Daftar Kerja Berikutnya</summary>${isi}</details>`;
}
function csArkFilter(k) { CS.ark = k; CS.tab = "arkas"; csGambar(); }
async function _csArkSimpan(k, nilai) {
  const th = CS.th || RK.th;
  BSP.umum = await _bspGabungUmum(_bspKunciUmum(th), { status_arkas: { [k]: nilai } });
}
async function csArkTandai(idx, s) {
  const x = CS.items[idx]; if (!x || !_csBolehUbah()) return;
  const lama = csArkStatus(x);
  try {
    await _csArkSimpan(_csArkKunci(x), { s, cat: lama.cat, j: Math.round(Number(x.jumlah) || 0), oleh: STATE.guruNama || "", t: Date.now() });
    toast(`${CS_ARK_LBL[s].ik} ${String(x.uraian).trim()}: ${CS_ARK_LBL[s].nama}`, "ok"); csGambar();
  } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function csArkCatatan(idx) {
  const x = CS.items[idx]; if (!x || !_csBolehUbah()) return;
  const st = csArkStatus(x), cat = prompt(`Catatan ARKAS untuk "${String(x.uraian).trim()}":`, st.cat || "");
  if (cat === null) return;
  try { await _csArkSimpan(_csArkKunci(x), { s: st.s, cat: cat.trim(), j: st.s === "m" && !st.berubah ? st.j || Math.round(Number(x.jumlah) || 0) : Math.round(Number(x.jumlah) || 0), oleh: STATE.guruNama || "", t: Date.now() }); toast("Catatan tersimpan", "ok"); csGambar(); }
  catch (e) { toast("Gagal menyimpan: " + e.message, "err"); }
}
async function csArkReset(idx) {
  const x = CS.items[idx]; if (!x) return;
  try { await _csArkSimpan(_csArkKunci(x), null); toast("Kembali ke tanda bawaan", "ok"); csGambar(); }
  catch (e) { toast("Gagal: " + e.message, "err"); }
}

// ── tanda di baris Draft per jenjang ──
function _csArkTandaiDraft() {
  if (STATE.currentPage !== "bsp-rkas" || !["A", "Pa", "Pi"].includes(RK.ruang) || RK.tab === "jadwal" || RK.tab === "real" || RK.tab === "ringkas") return;
  const kel = Object.fromEntries(_rkKel().map((k) => [k.id, k.nama]));
  qsa(".rkx-baris[data-id]").forEach((el) => {
    const d = RK.data.item[el.dataset.id]; if (!d || d.otomatis) return;
    const x = { ...d, id: el.dataset.id, ruang: RK.ruang, kelNama: kel[d.kel] || "", jumlah: rkJumlah(d) };
    if (!(Number(x.jumlah) > 0)) { el.removeAttribute("data-ark"); return; }
    const st = csArkStatus(x), L = CS_ARK_LBL[st.s];
    el.dataset.ark = st.berubah ? "ubah" : st.s;
    el.title = `ARKAS: ${L.nama}${st.berubah ? " — jumlah berubah, perbarui ARKAS" : ""}${st.cat ? "\n" + st.cat : ""}`;
  });
}
(function () {
  const bungkus = (nama, fn) => { const asli = window[nama]; if (typeof asli !== "function" || asli._ark) return; window[nama] = function () { const r = asli.apply(this, arguments); try { fn(); } catch (e) { console.warn("status arkas", e); } return r; }; window[nama]._ark = true; };
  bungkus("_rkGambar", () => { _csArkTandaiDraft(); _csArkKartu(); });
  bungkus("_rkGambarGabungan", _csArkKartu);
  bungkus("_rkSegarkanAngka", _csArkTandaiDraft);
})();
// chip ringkas di kartu "Cek Batas SSH" halaman Draft
function _csArkKartu() {
  const k = document.querySelector(".cs-pintu .cs-chips"); if (!k || k.querySelector(".ark")) return;
  const c = csArkRingkas(_csAmbilItem()); if (!c.n) return;
  const sisa = c.t[0] + c.b[0] + c.l[0];
  k.insertAdjacentHTML("beforeend", `<span class="cs-chip ark" title="Sudah masuk ARKAS / semua rincian" onclick="event.stopPropagation();CS.tab='arkas';csBuka()">🏛️ ${c.m[0]}/${c.n} ARKAS${sisa ? ` · ${sisa} belum` : ""}${c.ubah ? ` · ⚠️${c.ubah}` : ""}</span>`);
}
