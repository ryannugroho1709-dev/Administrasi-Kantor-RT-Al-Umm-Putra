# Panduan Fitur Aplikasi Kantor PKBM Al-Umm

Setiap fitur baru atau perubahan tampilan di aplikasi kantor **wajib** mengikuti panduan ini tanpa diminta lagi.
Pakai yang sudah ada. Jangan membuat warna, tombol, jendela, pesan, atau gerakan sendiri bila padanannya ada di sini.

Contoh terbaik untuk ditiru: **Beranda** (`src/beranda-baru.css`, `src/beranda-baru.js`).
Bila panduan ini berbeda dengan kode terbaru, ikuti kode, lalu perbarui panduan ini.

Cakupan: aplikasi kantor (`index.html`). Portal siswa, wali, dan game punya gaya sendiri.

## 1. Rasa tampilan

- Mewah, rapi, padat, berasa 3D: kartu dan tombol timbul, aksen emas, motif bintang di bagian kepala.
- Jangan banyak ruang kosong. Jangan polos dan datar.
- Kata di layar: **"Siswa"**, bukan "Santri". Kalimat pendek dan jelas.
- Satu layar satu tombol utama. Jangan membuat dua menu atau tombol dengan fungsi yang sama.

**Bagian atas halaman harus lega.** Pengguna terganggu bila tombol dan pilihan menumpuk sebelum isinya terlihat.
- Satu baris alat saja: kelompok data (`bd-pl`), cari, **Kelola**, dan satu tombol utama. Selain itu (impor, ekspor, pengaturan, bentuk tampilan, hapus massal) masuk jendela **Kelola**.
- Angka ringkas cukup satu pita tipis (`od-rk`), bukan deretan kartu besar.
- Jangan mengulang judul atau jumlah yang sudah terlihat. Di HP isi pertama harus terlihat tanpa menggulir.
- Contoh: Data Siswa (`src/data-baru.js`).

## 2. Warna

Selalu pakai variabel, jangan menulis kode warna langsung. Tiap ruang punya palet sendiri (biru, hijau, maroon, ungu, pink, kuning) dan ada mode gelap; hanya variabel yang ikut berubah. Sumber: `src/tema-elegan.css`.

| Untuk | Variabel |
|---|---|
| Warna utama | `--accent`, `--accent2`, `--accent-soft`, `--accent-dim`, `rgba(var(--accent-rgb),.2)` |
| Warna tua (kepala, sambutan) | `--p-deep`, `--p-deeper` |
| Emas | `--emas`, `--emas-tua`, `--emas-soft` |
| Latar halaman, kartu, bidang lembut | `--bg`, `--surface`, `--nl`, `--nd` |
| Tulisan | `--text-primary`, `--text-secondary` |
| Garis | `--border-soft` |
| Berhasil, peringatan, bahaya | `--ok`, `--warn`, `--bad` |
| Bayangan | `--tl-shadow-sm`, `--tl-shadow`, `--tl-shadow-lg` |
| Motif bintang | `--tl-pola` (ukuran 56px, di atas warna tua) |

- Campuran warna: `color-mix(in srgb, var(--warn) 14%, var(--surface))`.
- Status tidak boleh hanya dibedakan warna; sertakan kata atau ikon.
- Dokumen cetak memakai `_warnaDok()`.

## 3. Huruf

- Isi: Plus Jakarta Sans (bawaan). Judul kartu dan halaman: `var(--tl-serif)` (Playfair Display). Arab: Amiri.
- Isi 13px, keterangan paling kecil 12px, judul kartu 16.5px, angka besar 27px.
- Angka sejajar: `font-variant-numeric: tabular-nums`.

## 4. Komponen siap pakai

**Kerangka halaman baru:** bungkus dengan `<div class="bd">` (kisi 12 kolom), isi dengan kartu timbul.

```html
<div class="bd">
  <section class="bd-kt3 bd-k7">
    <div class="bd-hd"><h2>Judul Kartu</h2><button class="bd-tx">Lihat semua</button></div>
    ...
  </section>
  <section class="bd-kt3 bd-k5">...</section>
</div>
```

| Kebutuhan | Pakai |
|---|---|
| Kartu timbul, lebarnya | `bd-kt3` + `bd-k3` / `bd-k4` / `bd-k5` / `bd-k7` / `bd-k12` |
| Kartu angka ringkas | `bd-an`, isinya `bd-ik3` (ikon), `bd-l`, `bd-a`, `bd-k` |
| Batang kemajuan | `bd-tr` dengan `<i>` |
| Label status kecil | `bd-cp` + `bd-ok` / `bd-jr` / `bd-no` |
| Pilihan geser (Harian/Pekanan) | `bd-pl`, tombol memakai `aria-pressed` |
| Tombol emas timbul (aksi utama di sambutan) | `bd-t3 em`; pasangannya `bd-t3 pt` |
| Tombol biasa | `btn btn-accent` (utama), `btn btn-outline`, `btn btn-ghost`; kecil: `btn-sm` |
| Kolom isian | `input` |
| Lencana | `badge badge-green` / `-red` / `-yellow` / `-blue` / `-gray` / `-purple` |
| Tab | `pg-tab-bar`, tombol aktif berkelas `aktif` |
| Tabel | `simple-table` di dalam `card` |
| Kartu biasa di halaman lama | `card` |
| Papan alat atau kepala bertekstur (warna tua, motif bintang, tepi emas) | `nh-papan`; tombol di atasnya `nh-kaca`, tombol utamanya `bd-t3 em` (`src/nilai-baru.css`) |
| Data kosong | `empty-state`: jelaskan sebabnya dan beri tombol langkah berikutnya |
| Sedang memuat | `loadingHTML()` |

**Jendela dan pesan.** Jangan pernah memakai `alert`, `confirm`, atau `prompt` bawaan browser.

| Kebutuhan | Pakai |
|---|---|
| Jendela isi | `openModal(html)`, lebar: `openModal(html, { lebar: true })`, tutup: `closeModal()` |
| Tanya ya/tidak | `await konfirmasiTema(pesan, { judul, teksYa, ikon })` |
| Minta satu isian | `await promptTema(label, nilaiAwal, { judul })` |
| Pesan singkat | `toast(pesan, "ok")`; jenis lain: `"err"`, `"warn"`, `"info"` |
| Hapus dengan tombol Batalkan | `hapusDenganBatal({ pesan, jalankan, setelah })` |

**Ikon.**
- Menu dan tombol: ikon garis lewat `svgIkon(kode)`; ikon baru didaftarkan di `IKON_GARIS` (`index.html`) atau `RG_IKON` (`src/ruang.js`). Ukuran kotak 24, garis membulat.
- Kartu penting: gambar 3D di `assets/beranda/*.webp`. Pakai yang ada dulu.
- Hindari emoji sebagai ikon utama di tampilan baru.

### Dokumen cetak dan PDF

- Tulisan tanggal, judul, `about:blank`, dan nomor halaman di pinggir kertas berasal dari **Header dan footer** browser, bukan dari aplikasi. Jangan sampai muncul lagi.
- Dokumen satu halaman (surat, bagan, kartu): `@page{size:...;margin:0}` lalu jarak tepi ditaruh di `padding` body saat `@media print`. Tanpa margin, browser tidak punya ruang untuk header/footer.
- Di layar, tampilkan sebagai lembar kertas di tengah (lebar kertas, bayangan), bukan memenuhi jendela.
- Setiap jendela cetak otomatis mendapat pita **Panduan Cetak & PDF** dari `src/panduan-cetak.js` (tidak ikut tercetak). Jangan membuat panduan cetak sendiri.
- Tanggal surat satu baris (`white-space:nowrap`). Kop: logo kiri, nama lembaga besar berjarak huruf, baris izin dan alamat tidak terpotong, garis ganda.

## 5. Gerak

Mesin gerak hanya satu: `src/gerak.js` dan `src/gerak.css`. Pindah halaman, jendela, pesan, tombol simpan, daftar pilihan, dan kartu yang masuk **sudah bergerak sendiri**. Jangan menambah animasi lain pada `.page`, `#modal-panel`, `.btn`, atau `.toast`; animasi ganda membuat gerak tersendat.

- Menu aktif: bola emas di lekukan (gerak cair), `smCair` di `src/susun-menu.js`. Otomatis untuk semua menu.
- **Pilihan geser dan tab** (`bd-pl`, `jp-tab`, `pg-tab-bar`): penanda meluncur cair dan isinya masuk searah, otomatis. Tunjuk isi yang bergerak dengan `data-gk-isi="#daftar"`; tanpa itu, yang bergerak isi kartu di bawah `bd-hd`.
- Isi yang digambar ulang (ganti bulan, tanggal, saringan, status): `gkGeser(() => [elemen], () => gambarUlang(), arah)`; arah 1 maju, -1 mundur, 0 melebur.
- Butuh gerak khusus: `gkGerak(elemen, bingkai, ms, ease, tunda)`. Kurva: `GK_HALUS` atau `GK_PEGAS`; di CSS `var(--tl-ease)` atau `var(--gk-pegas)`.
- Masuk 300–500 ms, keluar lebih cepat (sekitar 200 ms). Utamakan `transform`.
- Hormati `prefers-reduced-motion` dan `gkKurangi()`.

### Animasi yang DILARANG: kedip

Sangat mengganggu pengguna. Berlaku untuk setiap pergantian isi, tab, tanggal, bulan, saringan, dan halaman.

- Jangan memunculkan isi pengganti dari transparan (`opacity: 0` ke `1`), dan jangan mengosongkan wadah dulu baru mengisinya.
- Jangan mengganti isi yang sudah tampil dengan kerangka abu-abu atau tanda memuat. Biarkan isi lama tetap tampil (`aria-busy`) sampai yang baru siap, lalu geser. Kerangka hanya untuk pertama kali, saat memang belum ada isi.
- Jangan menggerakkan ulang kartu yang isinya hanya disegarkan. Yang tidak berubah harus diam.
- Jangan berkedip berulang (`blink`, denyut opacity) untuk menarik perhatian; pakai warna dan kata.
- Yang benar: isi lama bergeser keluar **bersamaan** dengan isi baru bergeser masuk (`gkGeser`).

### Angka (wajib bergulir)

- Pertama tampil: bergulir dari 0.
- Nilainya bertambah atau berkurang: **hanya digit yang berubah** yang berputar, dari angka lama ke angka baru, tidak mulai dari 0 lagi. Contoh: 128 ke 129, hanya digit terakhir.
- Nilainya sama: diam.
- Otomatis (`src/gerak.js` bagian 7) untuk angka di dalam `.bd` dan angka 18px ke atas di halaman lama. Cukup tulis angkanya sebagai teks sendiri, misalnya `<b>${n}</b>`; jangan membuat hitungan sendiri.
- Angka lain yang harus ikut: `data-angka`. Yang tidak boleh ikut: `data-angka-diam`. Jam, tanggal, nomor urut, dan isi tabel tidak ikut.

## 6. Tiga bahasa (wajib)

Semua tulisan tetap di layar harus ada dalam **Indonesia, Inggris, dan Arab**. Isi dari pengguna atau database tidak diterjemahkan.

Letakkan kamus di awal berkas fitur. Kunci memakai awalan fitur supaya tidak bertabrakan:

```js
Object.assign(I18N.id, { ftJudul: "Peminjaman Buku", ftSimpan: "Simpan" });
Object.assign(I18N.en, { ftJudul: "Book Loans", ftSimpan: "Save" });
Object.assign(I18N.ar, { ftJudul: "استعارة الكتب", ftSimpan: "حفظ" });
```

- Di JavaScript: `t("ftJudul")`. Jangan membuat variabel bernama `t` di fungsi yang memakainya.
- Di HTML tetap: `data-i18n="ftJudul"`; isian: `data-i18n-placeholder="ftCari"`.
- Termasuk: nama menu, judul, tombol, keterangan, pesan `toast`, konfirmasi, data kosong, dan label untuk pembaca layar.
- Halaman yang digambar JavaScript harus digambar ulang saat bahasa diganti (`applyLanguage` memanggil `renderSidebar()` dan `refreshCurrentPage()`; pastikan halaman baru ikut).
- Arab dibaca dari kanan. Pakai `margin-inline-start`, `padding-inline-end`, `text-align:start`, `inset-inline-start`, bukan `left` atau `right`.
- Tanggal memakai bahasa yang aktif: `brLokal()`. Tulisan berisi angka: `brT("kunci", 3)` dengan `{0}` di kamus. Keduanya di `src/bahasa-beranda.js`, yang juga berisi kamus menu dan Beranda.
- Istilah Arab yang meragukan ditandai dan dilaporkan supaya diperiksa guru.
- Dokumen resmi (rapor, surat, BOSP) mengikuti bahasa dokumennya, bukan bahasa layar.

## 7. HP dan kemudahan pakai

- Harus nyaman di lebar 390px tanpa geser ke samping. Tabel lebar digeser di dalam kartunya, atau diubah menjadi kartu.
- Batas tampilan HP: 860px. Tombol di HP minimal setinggi 44px.
- Sisakan ruang bawah untuk menu bawah dan tombol `+`.
- Semua tombol memakai `<button>`, bisa dipakai dengan papan ketik, dan tombol ikon punya `aria-label`.

## 8. Menyambungkan fitur baru

1. Buat berkas sendiri di `src/`, dengan awalan nama fungsi dan kelas yang **belum dipakai**. Cari dulu; dua `const` bernama sama membuat salah satu berkas mati.
2. Daftarkan di `index.html` dengan `?v=1`. Setiap mengubah berkas `src/`, naikkan angka `?v=`-nya.
3. Masukkan menunya ke kelompok yang tepat di `SM_JENJANG` atau `SM_PENGELOLA` (`src/susun-menu.js`). Kalau tidak, menunya jatuh ke "Lainnya". Nama menunya dalam tiga bahasa ditulis di `src/bahasa-beranda.js` (kunci `smM_` + kode menu).
4. Daftarkan di pencarian: `CF_FITUR` (`src/cari-fitur.js`).
5. Pastikan hak akses (`isAdmin()`, `adaAksesModul()`) dan ruang (`STATE.ruang`) benar.

**Aturan data:**
- Teks dari pengguna atau database selalu lewat `escapeHtml()`.
- Tanggal hari ini: `tanggalISO()` (WITA). Uang: `formatRupiah()`; isian uang memakai pemisah ribuan.
- Hitungan absen guru hanya lewat `src/hari-aktif.js` (`haKalender`, `haKategori`, `haHitung`).
- Database hemat kuota: ambil kolom dan rentang yang perlu saja, jangan memuat berulang tiap beberapa detik.
- Menguji di komputer memakai database asli. Jangan menekan simpan atau kirim saat menguji.

## 9. Periksa sebelum bilang selesai

- [ ] Warna benar di minimal dua palet dan di mode gelap
- [ ] Rapi di komputer dan di HP 390px; bagian atas satu baris alat, tidak menumpuk
- [ ] Indonesia, Inggris, dan Arab lengkap; tampilan Arab dari kanan benar
- [ ] Jendela, pesan, dan konfirmasi memakai yang sudah ada
- [ ] Ganti pilihan, tab, tanggal, dan bulan bergeser mulus, tanpa kedip; tidak ada animasi yang bertabrakan
- [ ] Angka bergulir dari 0 saat pertama tampil, lalu hanya digit yang berubah yang berputar
- [ ] Keadaan memuat, kosong, dan gagal sudah ada
- [ ] Menu masuk kelompok yang tepat dan muncul di pencarian
- [ ] Angka `?v=` sudah dinaikkan
- [ ] Belum ditayangkan sebelum pengguna bilang "Tayangkan"
