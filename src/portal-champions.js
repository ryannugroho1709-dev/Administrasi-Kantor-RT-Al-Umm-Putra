// ============================================================
//  AL-UMM OF CHAMPIONS (AOC) di Portal Santri: pemberitahuan di beranda, daftar lomba, kode masuk, jadwal & aturan
//  Server: GET /api/portal?b=champ · POST aksi champDaftar (functions/_champions.js)
// ============================================================
const NAMA_SAS_P = { "A:A": "Paket A", "Pa:B": "Paket B Putra", "Pi:B": "Paket B Putri", "Pa:C": "Paket C Putra", "Pi:C": "Paket C Putri" };
function tglChamp(t) { if (!t) return "-"; const d = new Date(t.length > 10 ? t : t + "T00:00"), B = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]; return `${d.getDate()} ${B[d.getMonth()]} ${d.getFullYear()}` + (t.length > 10 ? `, pukul ${t.slice(11, 16)}` : ""); }
function rentangDaftar(a, b, f) { return a && b ? `${f(a)} sampai ${f(b)}` : b ? `Sampai ${f(b)}` : a ? `Mulai ${f(a)}` : "Sampai lomba dimulai"; }
async function muatChampions() {
  try { const d = await api("champ"); P.champ = d.lomba || []; } catch (e) { P.champ = []; }
  const el = $p("champ-slot"); if (el) el.innerHTML = htmlChampSlot();
}
function htmlChampSlot() {
  const l = (P.champ || []).filter((x) => x.bisaDaftar || (x.terdaftar && x.status !== "selesai"));
  return htmlAocAula(l) + l.map((x) => `<button class="champ-banner pegas masuk" onclick="bukaChampions('${x.lid}')"><span class="champ-mahkota">🏆</span><span style="flex:1;min-width:0"><small>${x.terdaftar ? (x.status === "berlangsung" ? "LOMBA SEDANG BERLANGSUNG" : "KAMU SUDAH TERDAFTAR") : "PENDAFTARAN DIBUKA"}</small><b>${escP((x.angkatan ? "AOC Angkatan " + x.angkatan + " · " : "") + x.judul)}</b><span>${x.terdaftar ? `Lomba ${tglChamp(x.mulai)}` : `${escP(x.katTeks)} · daftar sampai ${tglChamp(x.regSelesai)}`}</span></span><span class="chip">${x.terdaftar ? (x.status === "berlangsung" ? "Masuk" : "Lihat") : "Daftar"}</span></button>`).join("");
}
async function bukaChampions(lid) {
  kerangkaGame("Al-Umm Of Champions", "LOMBA TAHFIZH & BAHASA ARAB", `<div class="kartu kaca" style="text-align:center;padding:30px;color:#5a5474">Memuat lomba</div>`, "gambarUtama(P.tab||'beranda')");
  await muatChampions();
  const isi = document.querySelector("#app .isi.halaman"); if (!isi) return;
  const daftar = (P.champ || []).filter((x) => !lid || x.lid === lid);
  isi.innerHTML = daftar.length ? daftar.map(htmlLombaP).join("") + (lid && (P.champ || []).length > 1 ? `<button class="tombol2-p" onclick="bukaChampions()">Lihat Semua Lomba</button>` : "")
    : `<div class="kartu kaca masuk" style="text-align:center;padding:20px 18px"><div class="aoc-segera">AKAN SEGERA HADIR</div><p style="margin:6px 0 0;font-size:13px;color:#5a5474;line-height:1.6">Pemberitahuan pendaftaran muncul di Beranda saat AOC dibuka untuk jenjang dan kelasmu. Siapkan dirimu dari sekarang!</p></div>` + htmlAocKenal(true);
  if (daftar.length) isi.innerHTML += htmlAocKenal(false);
}
function htmlLombaP(x) {
  const info = [["Lomba", escP(x.katTeks)], ["Peserta", escP(x.sasaran.map((s) => NAMA_SAS_P[s]).join(", "))], ["Pendaftaran", rentangDaftar(x.regMulai, x.regSelesai, tglChamp)], ["Waktu Lomba", tglChamp(x.mulai)]].concat(x.tempat ? [["Tempat", escP(x.tempat)]] : []).concat([["Babak", x.babak.map((b) => escP(b.nama)).join(", ")]]);
  return `<div class="kartu kaca masuk"><span class="champ-pil">${x.terdaftar ? "Terdaftar" : x.bisaDaftar ? "Pendaftaran Dibuka" : "Pendaftaran Ditutup"}</span><p style="margin:8px 0 10px;font-size:18px;font-weight:800;color:var(--tx);line-height:1.35">${escP((x.angkatan ? "AOC Angkatan " + x.angkatan + " · " : "") + x.judul)}</p>
    <div class="champ-info">${info.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("")}</div>
    ${x.terdaftar ? `<div class="champ-kode"><small>KODE MASUK LOMBA</small><b>${escP(x.kode)}</b><span>Dipakai bila masuk dari HP atau tablet lain</span></div>
      <a class="tombol lebar pegas" style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="champions?l=${x.lid}#t=${encodeURIComponent(x.tiket)}">${x.status === "berlangsung" ? "Masuk ke Lomba Sekarang" : "Buka Halaman Lomba"}</a>`
      : x.bisaDaftar ? `<button class="tombol lebar pegas" style="margin-top:12px" onclick="daftarChampions('${x.lid}')">Daftar Sekarang</button>` : ""}
    ${x.aturan ? `<details class="champ-aturan" ${x.terdaftar ? "open" : ""}><summary>Aturan Lomba</summary><p>${escP(x.aturan)}</p></details>` : ""}</div>`;
}
async function daftarChampions(lid) {
  if (P.data && P.data.uji) return toastP("Akun uji coba tidak bisa mendaftar lomba");
  try { await kirim("champDaftar", { l: lid }); getar(40); if (typeof konfeti === "function") konfeti(60); toastP("Pendaftaran berhasil. Simpan kode masuk lombamu."); bukaChampions(lid); }
  catch (e) { toastP(e.message); }
}

// ── Aula Juara AOC di beranda: selalu tampil, nuansa piala emas supaya santri tergugah ikut ──
function htmlAocAula(l) {
  const x = l[0], st = !x ? ["AKAN SEGERA HADIR", "Kenali tantangannya dari sekarang", "Kenali"] : x.terdaftar ? (x.status === "berlangsung" ? ["LOMBA SEDANG BERLANGSUNG", "Ayo masuk ke arena sekarang", "Masuk"] : ["KAMU SUDAH TERDAFTAR", "Lomba " + tglChamp(x.mulai), "Lihat"]) : ["PENDAFTARAN DIBUKA", "Daftar sampai " + tglChamp(x.regSelesai), "Daftar"];
  return `<button class="aoc-aula pegas masuk" onclick="bukaChampions(${x ? `'${x.lid}'` : ""})"><span class="aa-sinar"></span><span class="aa-bintang">✦ ✧ ✦ ✧ ✦</span>
    <span class="aa-piala"><i>🏆</i></span><span class="aa-teks"><small>${st[0]}</small><b>Al-Umm Of Champions</b><span>${x && x.angkatan ? "Season " + escP(x.angkatan) + " · " : ""}${escP(st[1])}</span></span><span class="aa-chip">${st[2]}</span></button>`;
}

// ── Pengenalan AOC & jenis tantangan (tampil saat belum ada lomba, dan bisa dibuka di bawah daftar lomba) ──
const AOC_JENIS_P = [
  ["Sambung Ayat", "★1", "Satu ayat tampil, pilih lanjutannya yang benar."], ["Tebak Surah", "★1", "Ayat ini ada di surah apa?"], ["Awal Surah", "★1", "Surah apa yang dibuka dengan ayat ini?"],
  ["Kata Hilang", "★1", "Ada kata yang dikosongkan, lengkapi dengan tepat."], ["Ayat Sebelumnya", "★2", "Pilih ayat yang datang SEBELUM ayat yang tampil."], ["Memori Kilat", "★2", "Ayat tampil beberapa detik lalu menghilang. Ingat baik-baik!"],
  ["Hitung Cepat", "★2", "Berapa jumlah ayatnya, surah ke berapa, di juz berapa?"], ["Loncat Ayat", "★3", "Lompati satu ayat: pilih DUA ayat sesudahnya."], ["Nomor Ayat", "★3", "Ayat ini ayat ke berapa dalam surahnya?"],
  ["Susun Urutan", "★3", "Empat ayat diacak, susun urutan yang benar."], ["Akhir Surah", "★3", "Ayat mana yang menjadi penutup surah ini?"], ["Sambung Mundur", "★4", "Mundur dua ayat dari ayat yang tampil."],
  ["Kata Ditukar", "★4", "Satu kata sengaja ditukar. Temukan yang salah!"], ["Ayat Mirip", "★4", "Awalnya mirip, lanjutannya beda. Jangan sampai tertukar."], ["Posisi Halaman", "★5", "Di halaman berapa ayat ini dalam Mushaf Madinah?"],
  ["Tebak Potongan", "★5", "Hanya dua tiga kata: surah apa dan ayat berapa?"],
];
function htmlAocKenal(buka) {
  return `<div class="kartu kaca masuk aoc-kenal"><span class="champ-pil">Kenali AOC</span><p style="margin:8px 0 6px;font-size:18px;font-weight:800;color:var(--tx)">Al-Umm Of Champions</p>
    <p style="margin:0 0 12px;font-size:13px;color:#5a5474;line-height:1.65">Ajang adu hafalan Al-Qur'an dan bahasa Arab antarsantri. Soal tampil di layar besar dan dijawab dari HP masing-masing. Makin tepat dan makin cepat, makin besar poinnya. Babak demi babak, hanya yang terbaik yang melaju sampai final!</p>
    <div class="aoc-mode">${[["Poin Normal", "Benar 100 + bonus cepat sampai 50"], ["Poin Ganda", "Semua nilai dikali dua"], ["Bertahan 3 Nyawa", "Salah atau tidak menjawab, nyawa berkurang"]].map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>
    <details class="champ-aturan" ${buka ? "open" : ""}><summary>Jenis Tantangan Tahfizh</summary>
      <div class="aoc-jenis">${AOC_JENIS_P.map(([n, lv, k]) => `<div><span>${lv}</span><b>${n}</b><small>${k}</small></div>`).join("")}</div>
      <p class="aoc-catatan">Jenis tantangan <b>selalu diperbarui</b> dan tidak sama tiap musim. Bisa saja muncul tantangan baru yang belum pernah keluar. Jadi kuatkan murojaahmu, bukan menghafal bentuk soalnya!</p></details></div>`;
}
