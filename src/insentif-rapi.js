// ============================================================
//  INSENTIF MUSYRIF — TAMPILAN "PAYROLL REGISTER" + KENAIKAN BERKALA + DAFTAR JABATAN
//  • Tabel: kolom komponen tetap melebar (standar laporan gaji), jabatan rangkap ditumpuk ke bawah,
//    SUBTOTAL per guru ("Total Diterima"), dan TOTAL per kolom di baris paling bawah.
//  • Kenaikan berkala (aturan PKBM): Pokok = Rp 1.000.000 + Rp 200.000 × ⌊masa kerja dari TMT ÷ 2 th⌋,
//    status CPTY → PTY saat genap 2 tahun. Berlaku untuk semua, KECUALI Ketua Yayasan & Honorer.
//    Tidak diubah diam-diam: muncul kartu pemberitahuan (untuk Penanggung Jawab & Bendahara) + tombol Terapkan.
//  • Daftar Jabatan: nominal tunjangan tiap jabatan & pemegangnya, Tugaskan ke Guru, Pindah Tangan.
//  Data & perhitungan insentif lama TIDAK diubah (tabel musyrif_penugasan / insentif_musyrif yang sama).
// ============================================================
const IMR = { POKOK_AWAL: 1000000, NAIK: 200000, TIAP_TAHUN: 2 };
const _imrKecuali = (status) => /ketua yayasan|honorer/i.test(String(status || ""));
const _imrRp = (n) => (typeof formatRupiah === "function" ? formatRupiah(n, { strip: true }) : n);
const _imrTgl = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

// masa kerja dari TMT (tahun & bulan penuh), per tanggal acuan
function imrMasaKerja(tmt, acuan = new Date()) {
  if (!tmt) return null;
  const d = new Date(tmt + "T00:00:00"); if (isNaN(d)) return null;
  let bln = (acuan.getFullYear() - d.getFullYear()) * 12 + (acuan.getMonth() - d.getMonth());
  if (acuan.getDate() < d.getDate()) bln--;
  bln = Math.max(0, bln);
  return { tahun: Math.floor(bln / 12), bulan: bln % 12, totalBulan: bln, tmt: d };
}
// pokok & status menurut aturan, ditambah tanggal kenaikan berikutnya
function imrAturan(p, acuan = new Date()) {
  if (!p || !p.tmt || _imrKecuali(p.status)) return null;
  const m = imrMasaKerja(p.tmt, acuan); if (!m) return null;
  const kali = Math.floor(m.tahun / IMR.TIAP_TAHUN);
  const berikut = new Date(m.tmt); berikut.setFullYear(m.tmt.getFullYear() + (kali + 1) * IMR.TIAP_TAHUN);
  return { masa: m, kali, pokok: IMR.POKOK_AWAL + IMR.NAIK * kali, status: m.tahun >= IMR.TIAP_TAHUN ? "PTY" : "CPTY", berikut, pokokBerikut: IMR.POKOK_AWAL + IMR.NAIK * (kali + 1) };
}
const _imrPokokSekarang = (p) => (p.override_pokok != null ? Number(p.override_pokok) : Number(p.jabatan_musyrif?.default_pokok || 0));
const _imrTeksMasa = (m) => (m ? `${m.tahun} th ${m.bulan} bln` : "");

// ── Tabel Payroll Register ──
async function imrRenderTabel() {
  const target = qs("insentif-musyrif-table"); if (!target) return;
  if (!isAdmin()) { target.innerHTML = `<div class="card empty-state">${t("hanyaAdminHapus")}</div>`; return; }
  const ym = qs("ims-bulan").value || bulanIniISO();
  const [tahun, bulan] = ym.split("-").map(Number);
  target.innerHTML = loadingHTML();
  try {
    IMS_BULAN_CACHE = await apiGetInsentifMusyrifBulan(bulan, tahun);
    if (!IMS_BULAN_CACHE.length) { target.innerHTML = `<div class="card empty-state">${t("belumAdaPenugasanMusyrif")}</div>`; return; }
    await ims2Muat();
    const baru = ims2Berlaku(bulan, tahun);
    const KOL = baru ? IMS2_KOL : [["pokok", "Pokok"], ["kinerja", "Kinerja"], ["jabatan", "Jabatan"], ["komunikasi", "Komunikasi"], ["qism_bahasa", "Qism Bahasa"], ["qism_kesehatan", "Qism Kesehatan"], ["qism_adm_dok", "Qism Adm/Dok"]];
    const nilai = (r, k) => (k === "_tj" ? ims2Tj(r) : Number(r[k] || 0));
    const total = Object.fromEntries(KOL.map(([k]) => [k, 0])); let totalSemua = 0, orang = 0;
    const acuan = new Date(tahun, bulan - 1, 28);
    const grup = _kelompokkanInsentifMusyrif(IMS_BULAN_CACHE);
    const baris = [];
    grup.forEach((g, gi) => {
      orang++;
      // data penugasan LENGKAP (override_pokok dsb.) diambil dari cache penugasan — baris insentif hanya membawa
      // tmt/status, sehingga dulu pokok terbaca 0 dan SEMUA orang tampil "Perlu penyesuaian" padahal sudah sesuai
      const utamaR = (g.baris[0] || {}).musyrif_penugasan || {};
      const utamaP = (IMS_PENUGASAN_CACHE || []).find((x) => x.id === utamaR.id) || utamaR, gid = g.guru?.id || utamaP.guru_id;
      const atur = imrAturan(utamaP, acuan), masa = imrMasaKerja(utamaP.tmt, acuan);
      const naikBulanIni = atur && atur.masa.tahun >= IMR.TIAP_TAHUN && atur.masa.tahun % IMR.TIAP_TAHUN === 0 && atur.masa.bulan === 0;
      const selisih = atur && (_imrPokokSekarang(utamaP) !== atur.pokok || String(utamaP.status || "").toUpperCase() !== atur.status);
      const n = g.baris.length, subtotal = g.baris.reduce((s, r) => s + Number(r.jumlah || 0), 0);
      const tanda = naikBulanIni ? `<span class="imr-tanda naik">🎉 Naik bulan ini</span>` : selisih ? `<span class="imr-tanda beda" title="Gaji pokok/status belum sesuai aturan kenaikan berkala (Rp 200.000 tiap 2 tahun dari TMT). Tekan Terapkan di kartu Kenaikan Berkala di atas.">⚠️ Pokok ${_imrRp(_imrPokokSekarang(utamaP))} → ${_imrRp(atur.pokok)}</span>` : "";
      if (baru) { // susunan baru: SATU baris per orang, jabatan rangkap jadi lencana (ketuk untuk ubah/hapus)
        const v = {}; KOL.forEach(([k]) => { v[k] = g.baris.reduce((s, r) => s + nilai(r, k), 0); total[k] += v[k]; }); totalSemua += subtotal;
        const jab = g.baris.map((r, bi) => { const p = r.musyrif_penugasan || {}, nm = p.jabatan_musyrif?.nama_jabatan || "-", tj = ims2Tj(r);
          return `<button class="imr2-jb${bi ? "" : " pokok"}" onclick="bukaModalPenugasanMusyrif({penugasanId:'${p.id}'})" title="Ketuk untuk ubah / hapus jabatan ini">${bi ? ims2Chip(nm) : escapeHtml(nm)}${bi && tj ? `<small>${ims2RpPendek(tj)}</small>` : ""}</button>`; }).join("");
        baris.push(`<tr class="imr-baris imr2 ${gi % 2 ? "imr-genap" : ""}"><td class="imr-no">${gi + 1}</td>
          <td class="imr-nama"><b>${escapeHtml(g.guru?.nama || "-")}</b>${masa ? `<small>⏱ ${_imrTeksMasa(masa)}${atur ? ` · naik ${atur.berikut.toLocaleDateString("id-ID", { month: "short", year: "numeric" })}` : ""}</small>` : ""}${tanda}</td>
          <td class="imr-jab"><div class="imr2-jbs">${jab}<button class="imr2-tambah" onclick="bukaModalPenugasanMusyrif({guruIdPrefill:'${gid}'})" title="Tambah jabatan">＋</button></div></td>
          <td>${_formatTmt(utamaP.tmt)}</td><td>${_badgeStatusMusyrif(utamaP.status)}</td>
          ${KOL.map(([k]) => `<td class="imr-angka">${_imrRp(v[k])}</td>`).join("")}
          <td class="imr-angka imr-jumlah">${_imrRp(subtotal)}</td>
          <td><div class="ims-actions"><button title="Ubah gaji pokok, asrama, komunikasi" onclick="bukaModalPenugasanMusyrif({penugasanId:'${utamaP.id}'})">✏️</button><button title="${t("kirimWA")}" onclick="kirimSlipMusyrifWA('${gid}')">${_svgIkonWA()}</button></div></td></tr>`);
        return;
      }
      g.baris.forEach((r, bi) => {
        const p = r.musyrif_penugasan || {}, pertama = bi === 0, span = n > 1 ? ` rowspan="${n + 1}"` : "";
        KOL.forEach(([k]) => (total[k] += nilai(r, k))); totalSemua += Number(r.jumlah || 0);
        baris.push(`<tr class="imr-baris ${pertama ? "imr-awal" : "imr-rangkap"} ${gi % 2 ? "imr-genap" : ""}">
          ${pertama ? `<td${span} class="imr-no">${gi + 1}</td>
          <td${span} class="imr-nama"><b>${escapeHtml(g.guru?.nama || "-")}</b>
            ${masa ? `<small>⏱ ${_imrTeksMasa(masa)}${atur ? ` · naik ${atur.berikut.toLocaleDateString("id-ID", { month: "short", year: "numeric" })}` : ""}</small>` : ""}
            ${tanda}
            <button class="imr-tambah" onclick="bukaModalPenugasanMusyrif({guruIdPrefill:'${gid}'})" title="Tambah jabatan rangkap untuk guru ini">＋ Jabatan</button></td>` : ""}
          <td class="imr-jab">${pertama ? "" : "↳ "}${baru ? ims2Chip(p.jabatan_musyrif?.nama_jabatan) : escapeHtml(p.jabatan_musyrif?.nama_jabatan || "-")}</td>
          ${pertama ? `<td${span}>${_formatTmt(utamaP.tmt)}</td><td${span}>${_badgeStatusMusyrif(utamaP.status)}</td>` : ""}
          ${KOL.map(([k]) => `<td class="imr-angka">${_imrRp(nilai(r, k))}</td>`).join("")}
          <td class="imr-angka imr-jumlah">${_imrRp(r.jumlah)}</td>
          <td><div class="ims-actions"><button title="${t("edit")}" onclick="bukaModalPenugasanMusyrif({penugasanId:'${p.id}'})">✏️</button><button title="${t("hapus")}" onclick="hapusPenugasanMusyrif('${p.id}')">🗑️</button>${pertama ? `<button title="${t("kirimWA")}" onclick="kirimSlipMusyrifWA('${gid}')">${_svgIkonWA()}</button>` : ""}</div></td>
        </tr>`);
      });
      if (n > 1) baris.push(`<tr class="imr-subtotal ${gi % 2 ? "imr-genap" : ""}"><td class="imr-jab">Total Diterima</td>${KOL.map(([k]) => `<td class="imr-angka">${_imrRp(g.baris.reduce((s, r) => s + nilai(r, k), 0))}</td>`).join("")}<td class="imr-angka imr-jumlah">${_imrRp(subtotal)}</td><td></td></tr>`);
    });
    target.innerHTML = `${imrKartuKenaikan(acuan)}${ims2Pita(bulan, tahun)}
      <div class="imr-ringkas">
        <div><small>Penerima</small><b>${orang} orang</b></div>
        <div><small>Total ${new Date(tahun, bulan - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</small><b>${_imrRp(totalSemua)}</b></div>
        ${baru ? KOL.map(([k, l]) => `<div><small>${l}</small><b>${_imrRp(total[k])}</b></div>`).join("")
          : `<div><small>Pokok</small><b>${_imrRp(total.pokok)}</b></div><div><small>Tunjangan</small><b>${_imrRp(totalSemua - total.pokok)}</b></div>`}
      </div>
      <div class="card imr-kartu"><table class="imr-tabel${baru ? " rapat" : ""}">
      <thead><tr><th>No</th><th>Nama</th><th>Jabatan</th><th>TMT</th><th>Status</th>${KOL.map(([, l]) => `<th>${l}</th>`).join("")}<th>Jumlah</th><th>Aksi</th></tr></thead>
      <tbody>${baris.join("")}</tbody>
      <tfoot><tr><td colspan="5">TOTAL KESELURUHAN</td>${KOL.map(([k]) => `<td class="imr-angka">${_imrRp(total[k])}</td>`).join("")}<td class="imr-angka">${_imrRp(totalSemua)}</td><td></td></tr></tfoot>
      </table></div>`;
  } catch (e) { console.error(e); target.innerHTML = `<div class="card empty-state">Gagal memuat insentif musyrif.</div>`; }
}

// ── Kartu Kenaikan Berkala (untuk Penanggung Jawab & Bendahara) ──
function imrDataKenaikan(acuan = new Date()) {
  const thn = acuan.getFullYear(), jatuh = [], tahunIni = [];
  (IMS_PENUGASAN_CACHE || []).filter((p) => p.is_utama).forEach((p) => {
    const a = imrAturan(p, acuan); if (!a) return;
    const nama = p.guru?.nama || "-", kini = _imrPokokSekarang(p), stKini = String(p.status || "").toUpperCase();
    if (kini !== a.pokok || stKini !== a.status) jatuh.push({ p, a, nama, kini, stKini });
    else if (a.berikut.getFullYear() === thn && a.berikut > acuan) tahunIni.push({ p, a, nama });
    else if (a.berikut.getFullYear() === thn + 1 && acuan.getMonth() >= 9) tahunIni.push({ p, a, nama, depan: true }); // Okt–Des: tampilkan juga tahun depan
  });
  tahunIni.sort((x, y) => x.a.berikut - y.a.berikut);
  return { jatuh, tahunIni };
}
function imrKartuKenaikan(acuan) {
  const { jatuh, tahunIni } = imrDataKenaikan(acuan);
  if (!jatuh.length && !tahunIni.length) return "";
  return `<div class="card imr-naik">
    <div class="imr-naik-h"><span>📈</span><div><b>Kenaikan Berkala Gaji Pokok</b><small>Aturan: Rp 1.000.000 + Rp 200.000 tiap 2 tahun dari TMT · CPTY → PTY saat genap 2 tahun · kecuali Ketua Yayasan &amp; Honorer</small></div>
      <button class="btn btn-ghost" onclick="imrSalinPesan()">📋 Salin Pesan untuk PJ &amp; Bendahara</button></div>
    ${jatuh.length ? `<div class="imr-naik-sub">Sudah waktunya disesuaikan (${jatuh.length})</div>${jatuh.map((x) => `<div class="imr-naik-baris"><b>${escapeHtml(x.nama)}</b><span>${_imrTeksMasa(x.a.masa)} · ${x.stKini || "-"} ${_imrRp(x.kini)} → <b>${x.a.status} ${_imrRp(x.a.pokok)}</b></span><button class="btn btn-sm btn-accent" onclick="imrTerapkan('${x.p.id}')">Terapkan</button></div>`).join("")}
      ${jatuh.length > 1 ? `<button class="btn btn-accent" style="margin-top:8px" onclick="imrTerapkanSemua()">✓ Terapkan Semua (${jatuh.length})</button>` : ""}` : ""}
    ${tahunIni.length ? `<div class="imr-naik-sub">Akan naik</div>${tahunIni.map((x) => `<div class="imr-naik-baris"><b>${escapeHtml(x.nama)}</b><span>${_imrTgl(x.a.berikut)} · ${_imrRp(x.a.pokok)} → <b>${_imrRp(x.a.pokokBerikut)}</b>${x.a.status === "CPTY" ? " · menjadi PTY" : ""}</span></div>`).join("")}` : ""}
  </div>`;
}
async function imrTerapkan(id, diam) {
  const p = (IMS_PENUGASAN_CACHE || []).find((x) => x.id === id); if (!p) return;
  const a = imrAturan(p); if (!a) return;
  try {
    if (!diam) setGlobalLoading(true, "Menerapkan kenaikan…");
    await apiSimpanMusyrifPenugasan({ id, override_pokok: a.pokok, status: a.status });
    if (!diam) { toast(`✓ ${p.guru?.nama || ""}: ${a.status} · Pokok ${_imrRp(a.pokok)}`, "ok"); await muatPenugasanMusyrifCache(); await sinkronInsentifMusyrifDiamDiam(); }
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); throw e; }
  finally { if (!diam) setGlobalLoading(false); }
}
async function imrTerapkanSemua() {
  const { jatuh } = imrDataKenaikan();
  if (!(await konfirmasiTema(`Terapkan kenaikan untuk ${jatuh.length} orang?\n\n${jatuh.map((x) => `• ${x.nama}: ${x.a.status} ${_imrRp(x.a.pokok)}`).join("\n")}`, { ikon: "📈", judul: "Terapkan Kenaikan Berkala", teksYa: "Terapkan" }))) return;
  try {
    setGlobalLoading(true, "Menerapkan kenaikan…");
    for (const x of jatuh) await imrTerapkan(x.p.id, true);
    toast(`✓ Kenaikan diterapkan untuk ${jatuh.length} orang`, "ok");
    await muatPenugasanMusyrifCache(); await sinkronInsentifMusyrifDiamDiam();
  } catch (e) {} finally { setGlobalLoading(false); }
}
function imrSalinPesan() {
  const { jatuh, tahunIni } = imrDataKenaikan();
  const teks = `Assalamu'alaikum warahmatullahi wabarakatuh.\n\nBerikut informasi KENAIKAN BERKALA GAJI POKOK (Rp 200.000 tiap 2 tahun dari TMT):\n\n`
    + (jatuh.length ? `Sudah waktunya disesuaikan:\n${jatuh.map((x, i) => `${i + 1}. ${x.nama} (${_imrTeksMasa(x.a.masa)}): ${x.a.status}, pokok ${_imrRp(x.kini)} menjadi ${_imrRp(x.a.pokok)}`).join("\n")}\n\n` : "")
    + (tahunIni.length ? `Akan naik:\n${tahunIni.map((x, i) => `${i + 1}. ${x.nama}: ${_imrTgl(x.a.berikut)}, pokok ${_imrRp(x.a.pokok)} menjadi ${_imrRp(x.a.pokokBerikut)}${x.a.status === "CPTY" ? " (menjadi PTY)" : ""}`).join("\n")}\n\n` : "")
    + `Mohon diperhatikan untuk penganggaran. Jazakumullahu khairan.`;
  const aman = typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
  navigator.clipboard?.writeText(aman).then(() => toast("📋 Pesan disalin — tempel di WA Penanggung Jawab & Bendahara", "ok"), () => toast("Gagal menyalin", "err"));
}

// ── Daftar Jabatan & Tunjangan: nominal, pemegang, Tugaskan, Pindah Tangan ──
async function imrDaftarJabatan() {
  await Promise.all([muatJabatanMusyrifCache(), muatPenugasanMusyrifCache(), ims2Muat()]);
  const baru = !!IMS2.mulai;
  const K = baru ? [["default_kinerja", "Jabatan"]] : [["default_pokok", "Pokok"], ["default_kinerja", "Kinerja"], ["default_jabatan", "Jabatan"], ["default_komunikasi", "Komunikasi"], ["default_qism_bahasa", "Q. Bahasa"], ["default_qism_kesehatan", "Q. Kesehatan"], ["default_qism_adm_dok", "Q. Adm/Dok"]];
  openModal(`<h3>🏷️ Daftar Jabatan &amp; Tunjangan</h3>
    <div style="font-size:11.5px;color:var(--text-secondary);margin:-6px 0 12px">Daftar jabatan dari tertinggi ke bawah (atur dengan ▲▼), tunjangan tiap jabatan, dan pemegangnya. <b>＋ Tugaskan</b> = beri jabatan ke guru · <b>⇄</b> = pindahkan ke guru lain. Gaji <b>pokok</b> tidak tampil di sini karena mengikuti masa kerja (TMT).</div>
    <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn btn-outline btn-sm" onclick="closeModal();bukaSettingJabatanMusyrif()">⚙️ Atur Nominal / ＋ Jabatan Baru</button></div>
    ${IMS_JABATAN_CACHE.map((j) => {
      const pemegang = IMS_PENUGASAN_CACHE.filter((p) => p.jabatan_id === j.id);
      // Pokok TIDAK ditampilkan: pokok mengikuti masa kerja (aturan kenaikan berkala), bukan jabatan
      const nominal = K.filter(([k]) => k !== "default_pokok" && Number(j[k] || 0)).map(([k, l]) => `<span>Tunj. ${l} <b>${_imrRp(j[k])}</b></span>`).join("")
        || (baru && ims2PerluNominal(j.nama_jabatan) ?`<span style="background:#fef3c7;color:#92400e">⚠️ Nominal belum diisi (Atur Nominal)</span>` : `<span style="background:#f1f5f9;color:#64748b">Tanpa tunjangan</span>`);
      const ji = IMS_JABATAN_CACHE.indexOf(j);
      return `<div class="imr-jb"><div class="imr-jb-h"><span class="imr-urut"><button title="Naikkan" onclick="imrGeserJabatan('${j.id}',-1)" ${ji === 0 ? "disabled" : ""}>▲</button><button title="Turunkan" onclick="imrGeserJabatan('${j.id}',1)" ${ji === IMS_JABATAN_CACHE.length - 1 ? "disabled" : ""}>▼</button></span><b>${ji + 1}. ${baru ? ims2Chip(j.nama_jabatan) : escapeHtml(j.nama_jabatan)}</b><span class="badge badge-gray">${pemegang.length} orang</span>
          <button class="btn btn-sm btn-accent" onclick="imrTugaskan('${j.id}')">＋ Tugaskan</button></div>
        <div class="imr-jb-nom">${nominal}</div>
        <div class="imr-jb-p">${pemegang.map((p) => `<span class="imr-chip">${escapeHtml(p.guru?.nama || "-")}${p.is_utama ? "" : " <i>(rangkap)</i>"} <button title="Pindah tangan ke guru lain" onclick="imrPindahTangan('${p.id}')">⇄</button></span>`).join("") || `<small style="color:var(--text-secondary)">Belum ada pemegang</small>`}</div></div>`;
    }).join("")}`, { lebar: true });
}
function imrTugaskan(jabatanId) {
  closeModal();
  setTimeout(() => {
    bukaModalPenugasanMusyrif({});
    const sel = qs("pm-jabatan"); if (sel) { sel.value = jabatanId; sel.dispatchEvent(new Event("change")); }
  }, 150);
}
function imrPindahTangan(penugasanId) {
  const p = IMS_PENUGASAN_CACHE.find((x) => x.id === penugasanId); if (!p) return;
  const guru = (LOOKUP.guruAll || []).filter((g) => g.id !== p.guru_id).sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  openModal(`<h3>⇄ Pindah Tangan Jabatan</h3>
    <p style="font-size:12.5px"><b>${escapeHtml(p.jabatan_musyrif?.nama_jabatan || "")}</b> dari <b>${escapeHtml(p.guru?.nama || "")}</b> dipindahkan ke:</p>
    <input class="input" id="imr-cari" placeholder="Cari nama guru…" oninput="[...qs('imr-guru').options].forEach(o=>o.hidden=o.value&&!o.text.toLowerCase().includes(this.value.toLowerCase()))" style="margin-bottom:8px">
    <select id="imr-guru" class="input" size="8">${guru.map((g) => `<option value="${g.id}">${escapeHtml(g.nama)}</option>`).join("")}</select>
    <div class="field" style="margin-top:10px"><label class="form-label">Mulai berlaku (TMT jabatan)</label><input type="date" id="imr-tmt" class="input" value="${tanggalISO()}"></div>
    <small style="color:var(--text-secondary)">Nominal tunjangan ikut pindah. Insentif bulan-bulan sebelumnya tetap tercatat atas nama pemegang lama.</small>
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="imrDaftarJabatan()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="imrSimpanPindah('${p.id}')">Pindahkan</button></div>`);
}
async function imrSimpanPindah(penugasanId) {
  const p = IMS_PENUGASAN_CACHE.find((x) => x.id === penugasanId), baru = qs("imr-guru")?.value;
  if (!p || !baru) { toast("Pilih guru penerima", "err"); return; }
  const punyaPokok = IMS_PENUGASAN_CACHE.some((x) => x.guru_id === baru && x.is_utama);
  try {
    setGlobalLoading(true, "Memindahkan jabatan…");
    // jabatan lama dinonaktifkan (riwayat insentif lama tetap), lalu dibuat penugasan baru untuk penerima
    await apiSimpanMusyrifPenugasan({ id: p.id, aktif: false });
    const salin = {}; ["jabatan_id", "status", "override_pokok", "override_kinerja", "override_jabatan", "override_komunikasi", "override_qism_bahasa", "override_qism_kesehatan", "override_qism_adm_dok", "urutan"].forEach((k) => (salin[k] = p[k] ?? null));
    await apiSimpanMusyrifPenugasan({ ...salin, guru_id: baru, tmt: qs("imr-tmt")?.value || tanggalISO(), is_utama: !punyaPokok, aktif: true, status: null, override_pokok: null }); // status & pokok milik orangnya (diatur dari TMT/aturan), bukan ikut jabatan
    toast("✓ Jabatan dipindahkan", "ok");
    await muatPenugasanMusyrifCache(); await sinkronInsentifMusyrifDiamDiam(); imrDaftarJabatan();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { setGlobalLoading(false); }
}

// ── Tambah Jabatan Lain: jangan isi otomatis dengan jabatan yang SUDAH dipegang (penyebab data dobel) ──
(function () {
  const pasang = () => {
    const asli = window.bukaModalPenugasanMusyrif; if (typeof asli !== "function" || asli._imr) return;
    window.bukaModalPenugasanMusyrif = function (opsi = {}) {
      const r = asli.apply(this, arguments);
      ims2LabelModal();
      if (!opsi.penugasanId) {
        const segar = () => {
          const gid = qs("pm-guru")?.value, sel = qs("pm-jabatan"); if (!sel) return;
          const dipegang = new Set(IMS_PENUGASAN_CACHE.filter((p) => p.guru_id === gid).map((p) => p.jabatan_id));
          [...sel.options].forEach((o) => { o.disabled = dipegang.has(o.value); if (o.disabled && !/✓/.test(o.text)) o.text += " ✓ sudah dipegang"; if (!o.disabled) o.text = o.text.replace(" ✓ sudah dipegang", ""); });
          if (dipegang.has(sel.value)) { if (!sel.querySelector('option[value=""]')) sel.insertAdjacentHTML("afterbegin", `<option value="">— pilih jabatan tambahan —</option>`); sel.value = ""; }
        };
        segar(); qs("pm-guru")?.addEventListener("change", segar);
      }
      return r;
    };
    window.bukaModalPenugasanMusyrif._imr = true;
    // tabel baru menggantikan tampilan lama (data & fungsi lain tetap)
    if (typeof window.renderInsentifMusyrif === "function" && !window.renderInsentifMusyrif._imr) { window.renderInsentifMusyrif = imrRenderTabel; window.renderInsentifMusyrif._imr = true; }
  };
  pasang(); setTimeout(pasang, 1000);
})();

(function gayaImr() {
  const css = `
  .imr-ringkas{display:flex;gap:10px;flex-wrap:wrap;align-items:stretch;margin-bottom:12px}
  .imr-ringkas>div{flex:1;min-width:130px;background:var(--surface);border:1px solid var(--border-soft);border-radius:14px;padding:10px 14px}
  .imr-ringkas small{display:block;font-size:10.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.04em}
  .imr-ringkas b{font-size:17px;font-variant-numeric:tabular-nums}
  .imr-kartu{overflow:auto;max-height:75vh;padding:0}
  .imr-tabel{width:100%;border-collapse:separate;border-spacing:0;font-size:12px;font-variant-numeric:tabular-nums}
  .imr-tabel thead th{position:sticky;top:0;z-index:2;background:#1e3a8a;color:#fff;padding:9px 8px;font-weight:700;white-space:nowrap;text-align:center}
  .imr-tabel td{padding:7px 8px;border-bottom:1px solid var(--border-soft);text-align:center;background:var(--surface)}
  .imr-tabel tr.imr-genap td{background:color-mix(in srgb,var(--accent-soft) 45%,var(--surface))}
  .imr-tabel td.imr-angka{text-align:right;white-space:nowrap}
  .imr-tabel td.imr-jumlah{font-weight:700}
  .imr-tabel td.imr-nama{text-align:left;min-width:170px}
  .imr-tabel td.imr-nama small{display:block;color:var(--text-secondary);font-size:10.5px;margin-top:2px}
  .imr-tabel td.imr-jab{text-align:left}
  .imr-tabel tr.imr-rangkap td.imr-jab{color:var(--text-secondary);font-style:italic;padding-left:16px}
  .imr-tabel tr.imr-subtotal td{font-weight:800;border-top:1px dashed var(--accent-dim);border-bottom:2px solid var(--accent-dim)}
  .imr-tabel tr.imr-subtotal td.imr-jumlah{color:var(--accent)}
  .imr-tabel tfoot td{position:sticky;bottom:0;background:#1e3a8a;color:#fff;font-weight:800;padding:10px 8px;white-space:nowrap;text-align:right}
  .imr-tabel tfoot td:first-child{text-align:left;letter-spacing:.04em}
  .imr-tanda{display:inline-block;margin-top:4px;padding:1px 7px;border-radius:99px;font-size:10px;font-weight:700}
  .imr-tanda.naik{background:#dcfce7;color:#166534}.imr-tanda.beda{background:#fef3c7;color:#92400e}
  .imr-tambah{display:block;margin-top:4px;border:1px dashed var(--accent-dim);background:none;color:var(--accent);border-radius:8px;font-size:10.5px;padding:1px 8px;cursor:pointer}
  .imr-naik{margin-bottom:12px;border-left:4px solid #16a34a}
  .imr-naik-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.imr-naik-h>span{font-size:24px}.imr-naik-h>div{flex:1;min-width:200px}.imr-naik-h small{display:block;color:var(--text-secondary);font-size:11px}
  .imr-naik-sub{margin:10px 0 4px;font-size:11px;font-weight:800;color:var(--text-secondary);text-transform:uppercase}
  .imr-naik-baris{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--border-soft);font-size:12px}.imr-naik-baris>b{min-width:170px}.imr-naik-baris>span{flex:1}
  .imr-jb{border:1px solid var(--border-soft);border-radius:12px;padding:10px 12px;margin-bottom:8px}
  .imr-jb-h{display:flex;gap:8px;align-items:center}.imr-jb-h b{flex:1}
  .imr-jb-nom{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;font-size:11px}.imr-jb-nom span{background:var(--accent-soft);border-radius:8px;padding:2px 8px}
  .imr-jb-p{display:flex;gap:6px;flex-wrap:wrap}
  .imr-chip{display:inline-flex;gap:4px;align-items:center;background:var(--surface);border:1px solid var(--border-soft);border-radius:99px;padding:2px 4px 2px 10px;font-size:11.5px}
  .imr-chip i{color:var(--text-secondary)}.imr-chip button{border:none;background:var(--accent-soft);border-radius:99px;cursor:pointer;padding:1px 7px}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

// ── Urutan jabatan dari tertinggi ke bawah (bisa diatur ▲▼; disimpan kv "insentif:urutanJabatan", digabung) ──
const IMR_URUT_BAWAAN = [/mudir.*amm/i, /mudir tanfi/i, /mudir madrasah/i, /bendahara/i, /^kesantrian$/i, /kesantrian/i, /ketua koordinator tahfi/i, /wakil koordinator tahfi/i, /ketua (koordinator|divisi) bahasa/i, /anggota divisi bahasa/i, /penanggung jawab|^pj/i, /ketua koordinator multimedia/i, /anggota multimedia/i, /tata usaha/i, /musyrif halaqah\/kamar/i, /musyrif halaqah/i, /^musyrif$/i];
function imrUrutkanJabatan() {
  const atur = IMR.urutan || {};
  const nilai = (j) => (atur[j.id] != null ? atur[j.id] : (() => { const i = IMR_URUT_BAWAAN.findIndex((re) => re.test(j.nama_jabatan || "")); return (i < 0 ? 50 : i) * 10; })());
  IMS_JABATAN_CACHE.sort((a, b) => nilai(a) - nilai(b) || String(a.nama_jabatan).localeCompare(String(b.nama_jabatan), "id"));
}
(function () {
  const pasang = () => {
    const asli = window.muatJabatanMusyrifCache; if (typeof asli !== "function" || asli._urut) return;
    window.muatJabatanMusyrifCache = async function () {
      const [r] = await Promise.all([asli.apply(this, arguments), (async () => { try { IMR.urutan = (await _kvAmbil("insentif:urutanJabatan", {})) || {}; } catch (e) { IMR.urutan = IMR.urutan || {}; } })()]);
      imrUrutkanJabatan(); return r;
    };
    window.muatJabatanMusyrifCache._urut = true;
  };
  pasang(); setTimeout(pasang, 1000);
})();
async function imrGeserJabatan(id, arah) {
  const i = IMS_JABATAN_CACHE.findIndex((j) => j.id === id), k = i + arah;
  if (i < 0 || k < 0 || k >= IMS_JABATAN_CACHE.length) return;
  [IMS_JABATAN_CACHE[i], IMS_JABATAN_CACHE[k]] = [IMS_JABATAN_CACHE[k], IMS_JABATAN_CACHE[i]];
  const peta = {}; IMS_JABATAN_CACHE.forEach((j, n) => (peta[j.id] = n * 10));
  try { IMR.urutan = await _kvGabung("insentif:urutanJabatan", peta); } catch (e) { toast("Gagal menyimpan urutan: " + (e.message || e), "err"); }
  imrDaftarJabatan();
}
(function () { const s = document.createElement("style"); s.textContent = ".imr-urut{display:inline-flex;flex-direction:column;margin-right:6px}.imr-urut button{border:none;background:var(--accent-soft);color:var(--accent);font-size:9px;line-height:1;padding:2px 5px;cursor:pointer;border-radius:4px;margin:1px 0}.imr-urut button:disabled{opacity:.3;cursor:default}"; document.head.appendChild(s); })();
