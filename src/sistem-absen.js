// ============================================================
//  SISTEM ABSEN — penjelasan aturan absen guru di Pengaturan › Sistem Absen.
//  Isinya dibaca langsung dari aturan yang dipakai (src/hari-aktif.js), Kalender Akademik, Jadwal Ujian,
//  dan angka di Pengaturan, jadi tidak pernah berbeda dengan yang benar-benar berjalan. Hanya membaca.
// ============================================================
const SAB = { tgl: "" };
const _sabE = (s) => escapeHtml(String(s == null ? "" : s));
const _sabTgl = (iso, p) => new Date(iso + "T12:00:00+08:00").toLocaleDateString("id-ID", { timeZone: "Asia/Makassar", ...(p || { weekday: "long", day: "numeric", month: "long", year: "numeric" }) });
const _sabGeser = (iso, n) => { const d = new Date(iso + "T12:00:00+08:00"); d.setDate(d.getDate() + n); return tanggalISO(d); };

// Keadaan satu tanggal menurut aturan yang sama dengan seluruh hitungan absen
async function sabKeadaan(iso) {
  const [kal, kaldik] = await Promise.all([haKalender(iso, iso), apiGetKaldikSemua()]);
  const l = kal.libur(iso), sesi = new Set(), pengawas = new Set(), kelas = new Set();
  (JU.daftar || []).forEach((j) => Object.entries(j.slot || {}).forEach(([k, s]) => {
    const [t, sid, kls] = k.split("|"); if (t !== iso || !(j.hari || []).includes(t) || !_juLabelSlot(s)) return;
    kelas.add(kls); sesi.add(j.id + sid); (s.p || []).forEach((g) => pengawas.add(g));
  }));
  const item = kaldik.filter((k) => iso >= k.tanggal_mulai && iso <= (k.tanggal_selesai || k.tanggal_mulai) && k.jenis !== "semester").map((k) => ({ judul: k.judul, kat: k.jenis === "libur" ? "libur" : _pgKategori(k) }));
  return { l, kelas: kelas.size, sesi: sesi.size, pengawas: pengawas.size, item, tahfizh: item.some((x) => x.kat === "tahfizh") };
}
function _sabHtmlKeadaan(k) {
  const ujian = k.item.filter((x) => ["uas", "uts", "ujian", "tahfizh"].includes(x.kat)).map((x) => x.judul).join(", ");
  let w = "#17865a", ik = "✅", judul = "Hari aktif", isi = "Guru wajib absen untuk setiap jadwal mengajarnya.";
  if (k.l && k.l.ujian) {
    w = "#b67710"; ik = "📝"; judul = k.tahfizh ? "Ujian Tahfizh" : "Hari ujian"; isi = "Semua jadwal mengajar libur, tidak ada Alpha mengajar.";
  } else if (k.l) { w = "#c43636"; ik = "🏖️"; judul = "Tidak ada kewajiban mengajar"; isi = `${k.l.judul}. Tidak ada Alpha mengajar.`; }
  if (k.kelas) isi += ` ${k.pengawas} pengawas terjadwal di ${k.sesi} sesi dan wajib absen mengawas.${k.l ? "" : ` ${k.kelas} kelas yang ujian tidak dihitung jam pelajarannya.`}`;
  else if (k.l && k.l.ujian && !k.tahfizh) isi += " Pengawas belum diatur di Jadwal Ujian, jadi belum ada yang ditagih absen mengawas.";
  const lain = k.item.filter((x) => ["agenda", "rapat", "rapor"].includes(x.kat)).map((x) => x.judul);
  return `<div class="sab-hari" style="--w:${w}"><i>${ik}</i><div><b>${judul}</b><p>${_sabE(isi)}</p>${ujian ? `<small>Di Kaldik: ${_sabE(ujian)}</small>` : ""}${lain.length ? `<small>Kegiatan: ${_sabE(lain.join(", "))} (tidak meliburkan pelajaran)</small>` : ""}</div></div>`;
}
async function sabCek(iso) {
  if (!iso) return;
  SAB.tgl = iso; const w = qs("sab-hasil"); if (!w) return;
  qs("sab-tgl").value = iso; qs("sab-nama").textContent = _sabTgl(iso) + (iso === tanggalISO() ? " (hari ini)" : "");
  try { const h = _sabHtmlKeadaan(await sabKeadaan(iso)); if (SAB.tgl === iso) w.innerHTML = h; }
  catch (e) { console.warn("Sistem absen:", e); if (SAB.tgl === iso) w.innerHTML = `<div class="sab-hari" style="--w:#c43636"><i>⚠️</i><div><b>Kalender belum bisa dibaca</b><p>Periksa internet, lalu pilih tanggalnya lagi.</p></div></div>`; }
}
async function _sabKalender() {
  const w = qs("sab-kaldik"); if (!w) return;
  try {
    const hari = tanggalISO(), semua = _kaldikKbmLibur(await apiGetKaldikSemua());
    const dekat = semua.filter((k) => k.tanggal_selesai >= hari && k.tanggal_mulai <= _sabGeser(hari, 200)).sort((a, b) => a.tanggal_mulai.localeCompare(b.tanggal_mulai)).slice(0, 14);
    const nama = { uas: ["UAS", "#b67710"], uts: ["UTS", "#b67710"], ujian: ["Ujian", "#b67710"], tahfizh: ["Ujian Tahfizh", "#6d4bc3"] };
    w.innerHTML = dekat.length ? dekat.map((k) => {
      const [n, c] = (k.jenis !== "libur" && nama[_pgKategori(k)]) || ["Libur", "#c43636"], p = { day: "numeric", month: "short", year: "numeric" };
      const pengawas = n !== "Libur" && n !== "Ujian Tahfizh" && !(JU.daftar || []).some((j) => (j.hari || []).some((t) => t >= k.tanggal_mulai && t <= k.tanggal_selesai));
      return `<li><em style="--w:${c}">${n}</em><div><b>${_sabE(String(k.judul || "").split(" — ")[0])}</b><small>${_sabTgl(k.tanggal_mulai, p)}${k.tanggal_selesai !== k.tanggal_mulai ? " sampai " + _sabTgl(k.tanggal_selesai, p) : ""}${pengawas ? " · <u>Jadwal pengawas belum dibuat</u>" : ""}</small></div></li>`;
    }).join("") : `<li><div><b>Belum ada libur atau ujian yang akan datang</b><small>Isi di menu Kalender Akademik supaya hari libur dikenali.</small></div></li>`;
  } catch (e) { w.innerHTML = `<li><div><b>Kalender Akademik belum bisa dibaca</b><small>Periksa internet, lalu buka tab ini lagi.</small></div></li>`; }
}
function sabGambar() {
  const p = STATE.pengaturan || {}, tm = p.toleransi_masuk_menit ?? 30, bp = p.batas_pulang_menit ?? 100, pa = p.pulang_awal_menit ?? 10, ahad = p.blokir_hari_minggu !== false;
  const baris = [
    ["📚", "Hari sekolah biasa", "Wajib absen mengajar", "Ada", "#17865a"],
    ["🏖️", ahad ? "Libur di Kaldik dan hari Ahad" : "Libur di Kaldik", "Tidak perlu absen", "Tidak ada", "#c43636"],
    ["📖", "Ujian Tahfizh di Kaldik", "Semua mapel libur, tidak perlu absen mengajar", "Tidak ada", "#6d4bc3"],
    ["📝", "UAS, UTS, dan ujian lain", "Mengajar libur. Guru yang terjadwal mengawas wajib absen mengawas", "Hanya bila tidak mengawas", "#b67710"],
    ["🏁", "Setelah UAS sampai awal KBM semester baru", "Tidak perlu absen", "Tidak ada", "#c43636"],
    ["🚌", "Rapat, rihlah, lomba, dan kegiatan lain", "Pelajaran tetap ada, wajib absen", "Ada", "#17865a"],
  ];
  return `<div class="sab-atas"><h3>Cek satu tanggal</h3><p class="sab-r">Pilih tanggal untuk melihat bagaimana aplikasi menilainya.</p>
      <div class="sab-pilih"><button type="button" class="btn btn-outline" aria-label="Hari sebelumnya" onclick="sabCek(_sabGeser(SAB.tgl,-1))">‹</button><input type="date" id="sab-tgl" class="input" aria-label="Tanggal" onchange="sabCek(this.value)"><button type="button" class="btn btn-outline" aria-label="Hari berikutnya" onclick="sabCek(_sabGeser(SAB.tgl,1))">›</button><span id="sab-nama"></span></div>
      <div id="sab-hasil" aria-live="polite">${loadingHTML(false, true)}</div></div>
    <h3>Kapan guru wajib absen</h3><div class="sab-aturan">${baris.map(([i, a, b, c, w]) => `<div style="--w:${w}"><i>${i}</i><div><b>${a}</b><span>${b}</span></div><em>Alpha: ${c.toLowerCase()}</em></div>`).join("")}</div>
    <div class="sab-dua"><div><h3>Jam absen</h3><ul class="sab-ul">
        <li><b>Masuk mengajar:</b> ${tm} menit sebelum sampai ${tm} menit setelah jam mulai.</li>
        <li><b>Pulang mengajar:</b> ${pa} menit sebelum jam selesai sampai ${bp} menit setelahnya.</li>
        <li><b>Masuk mengawas:</b> 30 menit sebelum sesi sampai sesi selesai.</li>
        <li><b>Pulang mengawas:</b> mulai 10 menit sebelum sesi selesai.</li></ul>
        <p class="sab-r">Jam mengajar bisa diubah di tab Absensi.</p></div>
      <div><h3>Kapan menjadi Alpha</h3><ul class="sab-ul">
        <li>Jam pelajaran sudah lewat dan guru belum absen masuk.</li>
        <li>Hari sudah berganti, tetapi absen masuk, jurnal, atau absen pulang belum lengkap.</li>
        <li>Pengawas tidak absen sampai sesinya selesai. Bila digantikan, kewajibannya pindah ke pengganti.</li>
        <li>Izin dan sakit yang disetujui bukan Alpha.</li></ul></div></div>
    <h3>Cara menghitung persentase</h3><p class="sab-rumus"><b>Hadir</b> ÷ (Hadir + Izin + Sakit + Alpha)</p>
    <p class="sab-r">Yang dihitung hanya sesi yang jamnya sudah lewat. Hari yang belum terjadi, libur, dan kelas yang sedang ujian tidak masuk hitungan. Aturan ini sama di Beranda, Absensi Guru, Monitor Harian, Riwayat Absen, Laporan Kinerja, Kedisiplinan, Profil, dan rekap WhatsApp.</p>
    <h3>Libur dan ujian yang terbaca dari Kaldik</h3><ul class="sab-kal" id="sab-kaldik">${loadingHTML(false, true)}</ul>
    <p class="sab-r">Tanggalnya keliru? Ubah di menu Kalender Akademik, semua hitungan absen langsung mengikuti.</p>`;
}

(function () {
  if (typeof TAB_PENGATURAN === "undefined" || typeof pilihTabPengaturan !== "function") return;
  document.head.insertAdjacentHTML("beforeend", `<style>
    #sab-kartu{grid-column:1/-1;padding:22px}#sab-kartu h2{margin:0;font-size:19px;font-family:var(--tl-serif,inherit)}#sab-kartu h3{font-size:14.5px;margin:22px 0 10px}#sab-kartu h3:first-child{margin-top:0}.sab-r{font-size:12.5px;line-height:1.6;color:var(--text-secondary);margin:6px 0 0;max-width:75ch}
    .sab-atas{margin-top:16px;padding:16px;border-radius:16px;background:var(--accent-soft)}.sab-pilih{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0}.sab-pilih .input{width:160px}.sab-pilih .btn{width:42px;height:42px;padding:0;font-size:20px;justify-content:center}#sab-nama{font-weight:700;font-size:13px}
    .sab-hari{display:flex;gap:13px;padding:14px;border-radius:14px;background:var(--surface);border:1.5px solid color-mix(in srgb,var(--w) 45%,transparent)}.sab-hari i{font-style:normal;font-size:24px}.sab-hari b{color:var(--w);font-size:15px}.dark .sab-hari b{filter:brightness(1.6)}.sab-hari p{margin:2px 0;font-size:13px;line-height:1.55}.sab-hari small{display:block;font-size:12px;color:var(--text-secondary)}
    .sab-aturan{display:grid;gap:8px}.sab-aturan>div{display:flex;gap:12px;align-items:center;padding:11px 14px;border:1px solid var(--border-soft);border-radius:14px}.sab-aturan i{font-style:normal;width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;font-size:18px;background:color-mix(in srgb,var(--w) 13%,transparent)}.sab-aturan div div{flex:1;min-width:0}.sab-aturan b,.sab-aturan span{display:block;font-size:13px}.sab-aturan span{color:var(--text-secondary);font-size:12.5px;line-height:1.5}.sab-aturan em{font-style:normal;font-size:11.5px;font-weight:700;padding:4px 11px;border-radius:99px;background:color-mix(in srgb,var(--w) 12%,transparent);color:color-mix(in srgb,var(--w) 80%,var(--text-primary))}
    .sab-dua{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}.sab-dua h3:first-child{margin-top:22px!important}.sab-ul{margin:0;padding-left:18px;font-size:13px;line-height:1.7}.sab-rumus{margin:0;padding:13px 16px;border-radius:14px;background:var(--accent-soft);font-size:14px}
    .sab-kal{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:8px}.sab-kal li{display:flex;gap:11px;align-items:flex-start;padding:10px 12px;border:1px solid var(--border-soft);border-radius:13px}.sab-kal em{font-style:normal;font-size:10.5px;font-weight:800;color:#fff;background:var(--w);border-radius:99px;padding:3px 9px;white-space:nowrap}.sab-kal b,.sab-kal small{display:block;font-size:12.5px}.sab-kal small{color:var(--text-secondary);font-size:11.5px}.sab-kal u{text-decoration:none;color:var(--warn);font-weight:700}
    @media(max-width:700px){.sab-dua{grid-template-columns:1fr}.sab-aturan>div{flex-wrap:wrap}.sab-aturan div div{flex:1 1 calc(100% - 60px)}.sab-aturan em{margin-left:50px}#sab-kartu{padding:16px}#sab-nama{width:100%}}
  </style>`);
  TAB_PENGATURAN.splice(1, 0, { kode: "sistem", label: "📘 Sistem Absen", cocok: /^Sistem Absen/ });
  const asli = pilihTabPengaturan;
  pilihTabPengaturan = function (kode) { // eslint-disable-line no-global-assign
    const kolom = document.querySelector("#page-pengaturan .pg-cols > div");
    if (kolom && !qs("sab-kartu")) kolom.insertAdjacentHTML("beforeend", `<div class="card" id="sab-kartu" data-tab="sistem" hidden><h2>Sistem Absen Guru</h2><p class="sab-r">Aturan yang sedang dipakai aplikasi, dibaca langsung dari Kaldik, Jadwal Ujian, dan Pengaturan.</p><div id="sab-isi"></div></div>`);
    const r = asli.call(this, kode === "sistem" ? "absensi" : kode);
    const tb = document.querySelector('#pg-tab-bar [data-tab="sistem"]'); if (tb) tb.hidden = false; // ada di semua ruang
    if (kode === "sistem") {
      STATE.tabPengaturan = "sistem";
      qsa("#page-pengaturan .pg-cols > div > .card").forEach((k) => { k.hidden = k.id !== "sab-kartu"; });
      qsa("#pg-tab-bar button").forEach((b) => b.classList.toggle("aktif", b.dataset.tab === "sistem"));
      qs("sab-isi").innerHTML = sabGambar();
      sabCek(tanggalISO()).then(_sabKalender); // setelah Jadwal Ujian ikut termuat
    }
    return r;
  };
  document.addEventListener("DOMContentLoaded", () => { if (typeof CF_FITUR !== "undefined") CF_FITUR.push({ j: "Sistem Absen", i: "📘", l: "Pengaturan › Sistem Absen", k: "aturan absen alpha libur ujian tahfizh uas pengawas mengawas persentase cara hitung hari aktif", m: "pengaturan", a: () => pilihTabPengaturan("sistem") }); }); // cari-fitur.js dimuat belakangan
})();
