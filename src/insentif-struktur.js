// ============================================================
//  SUSUNAN BARU INSENTIF MUSYRIF (disepakati 30 Nov 2026)
//  Kolom: Gaji Pokok (milik orangnya) · Tunj. Jabatan · Tunj. Asrama · Komunikasi.
//  Kinerja dihapus; Qism dijadikan jabatan (Divisi Bahasa, Kesehatan, Multimedia) berwarna per tingkat.
//  Database TIDAK diubah — kolom lama dipakai ulang:
//    kinerja    → Tunj. Jabatan (nominal jabatan = jabatan_musyrif.default_kinerja)
//    jabatan    → Tunj. Asrama  (per orang, di baris jabatan pokok)
//    komunikasi → Komunikasi    (per orang, di baris jabatan pokok)
//    qism_*     → dipindah jadi jabatan; sisa lama (bila ada) ikut dijumlah ke Tunj. Jabatan supaya tidak tersembunyi
//  Berlaku mulai bulan kv "insentif:struktur".mulai; bulan sebelumnya DIKUNCI (tidak dihitung ulang),
//  supaya insentif yang sudah dibayarkan tetap cocok dengan laporan Bendahara.
// ============================================================
const IMS2 = { mulai: null, selesai: false, pilih: {}, _muat: null };
const IMS2_KOL = [["pokok", "Gaji Pokok"], ["_tj", "Tunj. Jabatan"], ["jabatan", "Tunj. Asrama"], ["komunikasi", "Komunikasi"]];
const ims2Tj = (r) => Number(r.kinerja || 0) + Number(r.qism_bahasa || 0) + Number(r.qism_kesehatan || 0) + Number(r.qism_adm_dok || 0);
const _ims2Ym = (b, t) => `${t}-${String(b).padStart(2, "0")}`;
const _ims2NamaBulan = (ym) => { const [t, b] = String(ym).split("-").map(Number); return new Date(t, b - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" }); };
function ims2Berlaku(b, t) { return !!IMS2.mulai && _ims2Ym(b, t) >= IMS2.mulai; }
function ims2Beku(b, t) { return !!IMS2.mulai && _ims2Ym(b, t) < IMS2.mulai; }
function ims2Muat(paksa) {
  if (!IMS2._muat || paksa) IMS2._muat = (async () => {
    try {
      const v = (await _kvAmbil("insentif:struktur", {})) || {};
      IMS2.mulai = v.mulai || null; IMS2.selesai = !!v.selesai;
      // aturan kenaikan berkala gaji pokok per jenjang (Pengaturan); bila belum diatur tetap memakai bawaan
      try { const ap = (await _kvAmbil("insentif:aturanPokok", {})) || {}; if (typeof IMR !== "undefined") { if (ap.awal) IMR.POKOK_AWAL = ap.awal; if (ap.naik) IMR.NAIK = ap.naik; if (ap.tiap) IMR.TIAP_TAHUN = ap.tiap; } } catch (e) {} IMS2.sembunyi = Array.isArray(v.sembunyi) ? v.sembunyi : [];
      // perbaikan: versi awal memasang "bulan depan" dari tanggal diterapkan. Diterapkan 1 Des 2026 → jadi Januari,
      // padahal yang dimaksud Desember. Bulan mulai = bulan saat diterapkan (bulan berjalan belum dibayarkan).
      if (v.selesai && v.diterapkan && v.mulai && !v.mulaiDiperbaiki) {
        const d = new Date(v.diterapkan), ymD = _ims2Ym(d.getMonth() + 1, d.getFullYear());
        if (v.mulai > ymD && typeof isAdmin === "function" && isAdmin()) { await _kvGabung("insentif:struktur", { mulai: ymD, mulaiDiperbaiki: true }); IMS2.mulai = ymD; }
      }
      // permintaan 1 Des 2026: insentif yang sedang disusun adalah bulan NOVEMBER → susunan baru berlaku mulai November 2026
      if (v.selesai && IMS2.mulai === "2026-12" && !v.mulaiNov && typeof isAdmin === "function" && isAdmin()) {
        await _kvGabung("insentif:struktur", { mulai: "2026-11", mulaiNov: true }); IMS2.mulai = "2026-11";
      }
    } catch (e) { console.warn("insentif:struktur", e); }
  })();
  return IMS2._muat;
}
const ims2RpPendek = (n) => { n = Number(n || 0); return n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${Math.round(n / 1000)} rb`; };

// ── Jabatan yang disembunyikan (tanpa pemegang aktif, riwayat lama tetap utuh). Mudir Madrasah → diganti Mudir Tanfidzi ──
(function () {
  const pasang = () => {
    const asli = window.muatJabatanMusyrifCache; if (typeof asli !== "function" || asli._ims2) return;
    window.muatJabatanMusyrifCache = async function () {
      const r = await asli.apply(this, arguments);
      await ims2Muat();
      if (IMS2.selesai && !IMS2.sembunyi.length && typeof isAdmin === "function" && isAdmin()) {
        const lama = IMS_JABATAN_CACHE.find((j) => /^mudir madrasah$/i.test(String(j.nama_jabatan).trim()));
        const ganti = IMS_JABATAN_CACHE.find((j) => /^mudir tanfi/i.test(String(j.nama_jabatan).trim()));
        if (lama && ganti) {
          try { const P = await apiGetMusyrifPenugasan(); if (!P.some((p) => p.jabatan_id === lama.id)) { IMS2.sembunyi = [lama.id]; await _kvGabung("insentif:struktur", { sembunyi: IMS2.sembunyi }); } } catch (e) { console.warn(e); }
        }
      }
      if (IMS2.sembunyi.length) for (let i = IMS_JABATAN_CACHE.length - 1; i >= 0; i--) if (IMS2.sembunyi.includes(IMS_JABATAN_CACHE[i].id)) IMS_JABATAN_CACHE.splice(i, 1);
      return r;
    };
    window.muatJabatanMusyrifCache._ims2 = true; window.muatJabatanMusyrifCache._urut = true;
  };
  pasang(); setTimeout(pasang, 1100);
})();

// ── Warna per tingkat jabatan (nama tetap tertulis → tetap terbaca bila dicetak hitam-putih) ──
const IMS2_TINGKAT = [
  { re: /^mudir/i, nama: "Pimpinan", w: "ungu" },
  { re: /^bendahara|^kesantrian$/i, nama: "Pengurus Inti", w: "biru" },
  { re: /^ketua/i, nama: "Ketua Koordinator", w: "hijau" },
  { re: /^wakil/i, nama: "Wakil", w: "birumuda" },
  { re: /^penanggung jawab|^pj\b/i, nama: "Penanggung Jawab", w: "oranye" },
  { re: /^anggota/i, nama: "Anggota", w: "abu" },
];
function ims2Tingkat(nama) { const n = String(nama || "").trim(); return IMS2_TINGKAT.find((x) => x.re.test(n)) || null; }
function ims2PerluNominal(nama) { return !!ims2Tingkat(nama) && !/mudir\s*'?\s*amm/i.test(String(nama || "")); }
function ims2Chip(nama) { const t = ims2Tingkat(nama), n = escapeHtml(nama || "-"); return t ? `<span class="ims2-chip ims2-${t.w}" title="${t.nama}">${n}</span>` : n; }
const ims2Legenda = () => `<div class="ims2-legenda">${IMS2_TINGKAT.map((t) => `<span class="ims2-chip ims2-${t.w}">${t.nama}</span>`).join("")}</div>`;

function ims2Pita(b, t) {
  if (!IMS2.mulai || !IMS2.selesai) return `<div class="card ims2-pita"><span>🧩</span><div><b>${IMS2.mulai ? "Lanjutkan Merapikan Susunan Insentif" : "Rapikan Susunan Insentif"}</b><small>Kolom menjadi Gaji Pokok · Tunj. Jabatan · Tunj. Asrama · Komunikasi. Kinerja dihapus, Qism dijadikan jabatan berwarna. Rencananya ditampilkan dulu, baru diterapkan.</small></div><button class="btn btn-accent" onclick="ims2Rapikan()">Lihat Rencana</button></div>`;
  if (ims2Beku(b, t)) return `<div class="card ims2-pita lama"><span>🔒</span><div><b>Bulan ini memakai susunan lama</b><small>Angka bulan ini dikunci supaya tetap cocok dengan yang sudah dibayarkan. Susunan baru berlaku mulai ${_ims2NamaBulan(IMS2.mulai)}.</small></div></div>`;
  return ims2Legenda();
}

// ── Bulan sebelum susunan baru tidak dihitung ulang (dipakai juga oleh Laporan Kinerja) ──
(function () {
  const pasang = () => {
    const asli = window.apiHitungInsentifMusyrif; if (typeof asli !== "function" || asli._ims2) return;
    window.apiHitungInsentifMusyrif = async function (p, b, t) { await ims2Muat(); if (ims2Beku(b, t)) return null; return asli.apply(this, arguments); };
    window.apiHitungInsentifMusyrif._ims2 = true;
  };
  pasang(); setTimeout(pasang, 1000);
})();

// ── Modal Tambah/Edit Penugasan: label komponen baru, kolom Qism disembunyikan ──
function ims2LabelModal() {
  if (!IMS2.mulai || !qs("pm-pokok")) return;
  const lbl = (id, teks) => { const el = qs(id)?.closest(".field")?.querySelector("label"); if (el) { el.removeAttribute("data-i18n"); el.textContent = teks; } };
  lbl("pm-pokok", "Gaji Pokok"); lbl("pm-kinerja", "Tunj. Jabatan"); lbl("pm-jabatan-tunj", "Tunj. Asrama");
  ["pm-qism-bahasa", "pm-qism-kesehatan", "pm-qism-adm-dok"].forEach((id) => { const f = qs(id)?.closest(".field"); if (f) f.style.display = "none"; });
  const ket = document.querySelector('[data-i18n="overrideKomponenKeterangan"]');
  if (ket) { ket.removeAttribute("data-i18n"); ket.innerHTML = "<b>Gaji Pokok, Tunj. Asrama, dan Komunikasi</b> milik orangnya: isi di jabatan pokoknya saja. <b>Tunj. Jabatan</b> otomatis mengikuti nominal jabatan; isi di sini hanya bila orang ini mendapat nominal khusus."; }
}

// ── Setting Jabatan: cukup Nama + Tunjangan Jabatan (komponen lain milik orangnya) ──
(function () {
  const pasang = () => {
    const asliBaris = window.htmlBarisJabatanMusyrif, asliBuka = window.bukaSettingJabatanMusyrif;
    if (typeof asliBaris !== "function" || asliBaris._ims2) return;
    window.htmlBarisJabatanMusyrif = function (j) {
      if (!IMS2.mulai) return asliBaris.apply(this, arguments);
      const id = j.id || `baru${Math.random().toString(36).slice(2, 8)}`, t = ims2Tingkat(j.nama_jabatan);
      const sembunyi = [["pokok", "default_pokok"], ["jabatantunj", "default_jabatan"], ["komunikasi", "default_komunikasi"], ["qismbahasa", "default_qism_bahasa"], ["qismkesehatan", "default_qism_kesehatan"], ["qismadmdok", "default_qism_adm_dok"]]
        .map(([s, k]) => `<input type="hidden" id="jm-${s}-${id}" value="${formatRibuan(j[k] || 0)}">`).join("");
      const nilaiNama = String(j.nama_jabatan || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      return `<div class="card ims2-jm" id="jm-card-${id}">
        <div class="ims2-jm-baris">
          <div style="flex:2;min-width:170px"><label class="form-label" style="font-size:10px">Nama Jabatan</label><input class="input" style="font-weight:700" id="jm-nama-${id}" value="${nilaiNama}" placeholder="mis. Ketua Koordinator Bahasa"></div>
          <div style="flex:1;min-width:130px"><label class="form-label" style="font-size:10px">Tunjangan Jabatan / Bulan</label><input type="text" inputmode="numeric" class="input" id="jm-kinerja-${id}" value="${formatRibuan(j.default_kinerja || 0)}" oninput="this.value=formatRibuan(this.value)"></div>
          <button class="btn btn-accent" style="padding:6px 12px;font-size:11px" onclick="simpanBarisJabatanMusyrif('${id}','${j.id || ""}')">💾 Simpan</button>
          ${j.id ? `<button class="btn btn-outline" style="padding:6px 10px" onclick="hapusBarisJabatanMusyrif('${j.id}')">🗑️</button>` : ""}
        </div>
        <small class="ims2-jm-ket">${t ? `Warna: <span class="ims2-chip ims2-${t.w}">${t.nama}</span>` : "Jabatan pokok (tanpa warna)"}${ims2PerluNominal(j.nama_jabatan) && !Number(j.default_kinerja || 0) ? ` · <b style="color:#b45309">⚠️ nominal belum diisi</b>` : ""}</small>
        ${sembunyi}</div>`;
    };
    window.htmlBarisJabatanMusyrif._ims2 = true;
    if (typeof asliBuka === "function") {
      window.bukaSettingJabatanMusyrif = async function () {
        await ims2Muat();
        const r = await asliBuka.apply(this, arguments);
        const ket = document.querySelector('[data-i18n="settingJabatanKeterangan"]');
        if (IMS2.mulai && ket) { ket.removeAttribute("data-i18n"); ket.innerHTML = `Isi <b>Tunjangan Jabatan</b> per bulan untuk tiap jabatan. Gaji Pokok, Tunj. Asrama, dan Komunikasi milik orangnya (atur lewat ✏️ di baris guru). Warna mengikuti awal nama jabatan: ${ims2Legenda()}`; }
        return r;
      };
    }
  };
  pasang(); setTimeout(pasang, 1000);
})();

// ── Ekspor Word susunan baru: satu baris per orang, jabatan rangkap ditulis bertumpuk ──
(function () {
  const pasang = () => {
    const asli = window.eksporRekapMusyrif; if (typeof asli !== "function" || asli._ims2) return;
    window.eksporRekapMusyrif = async function () {
      await ims2Muat();
      const [t, b] = (qs("ims-bulan").value || bulanIniISO()).split("-").map(Number);
      return ims2Berlaku(b, t) ? ims2Ekspor(b, t) : asli.apply(this, arguments);
    };
    window.eksporRekapMusyrif._ims2 = true;
  };
  pasang(); setTimeout(pasang, 1000);
})();
async function ims2Ekspor(bulan, tahun) {
  if (!isAdmin()) { toast(t("hanyaAdminHapus"), "err"); return; }
  if (!IMS_BULAN_CACHE.length) { toast(t("belumAdaPenugasanMusyrif"), "err"); return; }
  const p = await apiGetPengaturanSekolah();
  const NB = ["JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"][bulan - 1];
  const tanggalTerbit = new Date(tahun, bulan, 0).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  const nilai = (r, k) => (k === "_tj" ? ims2Tj(r) : Number(r[k] || 0));
  const S = "border:1px solid #333;padding:4px;font-size:8.5pt;color:#000;";
  const tot = Object.fromEntries(IMS2_KOL.map(([k]) => [k, 0])); let semua = 0;
  const baris = _kelompokkanInsentifMusyrif(IMS_BULAN_CACHE).map((g, i) => {
    const u = (g.baris[0] || {}).musyrif_penugasan || {}, v = {};
    IMS2_KOL.forEach(([k]) => { v[k] = g.baris.reduce((s, r) => s + nilai(r, k), 0); tot[k] += v[k]; });
    const j = g.baris.reduce((s, r) => s + Number(r.jumlah || 0), 0); semua += j;
    return `<tr><td style="${S}text-align:center">${i + 1}</td><td style="${S}font-weight:700">${escapeHtml(g.guru?.nama || "-")}</td>
      <td style="${S}">${g.baris.map((r) => escapeHtml(r.musyrif_penugasan?.jabatan_musyrif?.nama_jabatan || "-")).join("<br>")}</td>
      <td style="${S}text-align:center">${_formatTmt(u.tmt)}</td><td style="${S}text-align:center">${escapeHtml(u.status || "")}</td>
      ${IMS2_KOL.map(([k]) => `<td style="${S}text-align:right">${_rupiahAtauStrip(v[k])}</td>`).join("")}
      <td style="${S}text-align:right;font-weight:700">${_rupiahAtauStrip(j)}</td><td style="${S}">&nbsp;</td></tr>`;
  }).join("");
  const logo = (url) => (url ? `<img src="${url}" width="40" height="40" style="width:40px;height:40px;object-fit:contain;"/>` : "");
  const lebar = [4, 15, 18, 10, 6, 9, 9, 9, 8, 9, 9];
  const H = (l) => `<th style="${S}background:#E3F3EA">${l}</th>`;
  const html = `
    <table border="0" cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:8px;"><tr>
      <td width="46" style="border:none;text-align:center;">${logo(p.logo_kiri_url || urlLogoSekolah())}</td>
      <td style="border:none;text-align:center;padding:0 8px;">
        <div style="font-weight:800;font-size:13pt;">INSENTIF PENDIDIK DAN TENAGA KEPENDIDIKAN</div>
        <div style="font-weight:700;font-size:11pt;">${(p.nama_lembaga_kop || "RUMAH TAHFIZH AL-UMM PUTRA BARABAI").toUpperCase()}</div>
        <div style="font-weight:700;font-size:10.5pt;">BULAN ${NB} TAHUN ${tahun}</div></td>
      <td width="46" style="border:none;text-align:center;">${logo(p.logo_kanan_url)}</td></tr></table>
    <table border="1" cellpadding="4" cellspacing="0" style="width:100%;border-collapse:collapse;table-layout:fixed;margin-top:6px;">
      ${lebar.map((w) => `<col style="width:${w}%"/>`).join("")}
      <thead><tr>${["No", "Nama", "Jabatan", "TMT", "Status", ...IMS2_KOL.map(([, l]) => l), "Jumlah", "Tanda Tangan"].map(H).join("")}</tr></thead>
      <tbody>${baris}
        <tr style="font-weight:700;background:#f3f3f3;"><td colspan="5" style="${S}text-align:right">Total</td>${IMS2_KOL.map(([k]) => `<td style="${S}text-align:right">${_rupiahAtauStrip(tot[k])}</td>`).join("")}<td style="${S}text-align:right">${formatRupiah(semua)}</td><td style="${S}">&nbsp;</td></tr>
      </tbody></table>
    <table border="0" cellpadding="0" cellspacing="0" style="width:100%;border:none;margin-top:26px;"><tr>
      <td style="border:none;width:50%;">&nbsp;</td>
      <td style="border:none;text-align:center;font-size:10pt;line-height:1.5;color:#000;">
        <div>${p.tempat_terbit || p.alamat || "Hulu Sungai Tengah"}, ${tanggalTerbit}</div>
        <div style="margin-top:16px;">${escapeHtml(_jabatanBendahara(p))},</div><div style="height:50px;">&nbsp;</div>
        <div style="font-weight:700;text-decoration:underline;">${escapeHtml(_namaBendahara(p))}</div></td></tr></table>`;
  eksporHtmlSebagaiWord("Insentif Musyrif", html, `Insentif_Musyrif_${NB}_${tahun}`, { landscape: false });
}

// ── Rencana pemindahan ke susunan baru: ditampilkan dulu (sebelum/sesudah per orang), baru diterapkan ──
const IMS2_DAFTAR = ["Mudir Tanfidzi", "Bendahara", "Kesantrian", "Ketua Koordinator Tahfizh", "Wakil Koordinator Tahfizh", "Ketua Koordinator Bahasa", "Anggota Divisi Bahasa", "Penanggung Jawab Kesehatan", "Ketua Koordinator Multimedia", "Anggota Multimedia & Dokumentasi"];
const IMS2_GANTI_NAMA = [[/^pj\.?\s*asrama$/i, "Kesantrian"], [/^ketua divisi bahasa$/i, "Ketua Koordinator Bahasa"]];
const IMS2_QISM = { qism_bahasa: "Qism Bahasa", qism_kesehatan: "Qism Kesehatan", qism_adm_dok: "Qism Adm/Dok" };
const IMS2_K = ["pokok", "kinerja", "jabatan", "komunikasi", "qism_bahasa", "qism_kesehatan", "qism_adm_dok"];
const _ims2Nm = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
const _ims2E = (p, k) => (p["override_" + k] != null ? Number(p["override_" + k]) : Number((p.jabatan_musyrif || {})["default_" + k] || 0));
function _ims2Tebak(k, v) {
  if (k === "qism_kesehatan") return "Penanggung Jawab Kesehatan";
  if (k === "qism_bahasa") return v >= 100000 ? "Ketua Koordinator Bahasa" : "Anggota Divisi Bahasa";
  return v >= 100000 ? "Ketua Koordinator Multimedia" : "Anggota Multimedia & Dokumentasi";
}
function ims2Rencana() {
  const J = IMS_JABATAN_CACHE, P = IMS_PENUGASAN_CACHE;
  // 1. nama jabatan: ganti nama + jabatan baru yang belum ada
  const ada = new Set(J.map((j) => _ims2Nm(j.nama_jabatan))), namaAkhir = {}, ganti = [];
  J.forEach((j) => {
    let n = j.nama_jabatan;
    for (const [re, ke] of IMS2_GANTI_NAMA) if (re.test(String(n).trim()) && !ada.has(_ims2Nm(ke))) { ganti.push({ j, dari: n, ke }); n = ke; ada.add(_ims2Nm(ke)); }
    namaAkhir[j.id] = n;
  });
  const buat = IMS2_DAFTAR.filter((n) => !ada.has(_ims2Nm(n)));
  // 2. Tunj. Jabatan tiap jabatan: jabatan pokok (dipegang sebagai jabatan utama) = 0, jabatan tambahan = nominal lamanya
  const utamaJ = new Set(P.filter((p) => p.is_utama).map((p) => p.jabatan_id)), tjM = {};
  const ubahJ = J.map((j) => {
    const pokok = utamaJ.has(j.id), lain = ["jabatan", "qism_bahasa", "qism_kesehatan", "qism_adm_dok"].reduce((s, k) => s + Number(j["default_" + k] || 0), 0);
    const u = { j, pokok, nama: namaAkhir[j.id], tj: pokok ? 0 : lain > 0 ? lain : Number(j.default_kinerja || 0) };
    tjM[_ims2Nm(u.nama)] = u.tj; return u;
  });
  buat.forEach((n) => (tjM[_ims2Nm(n)] = 0));
  // 3. Qism → jabatan (pilihan bisa diubah di layar rencana)
  const pegang = (gid, nama) => P.some((x) => x.guru_id === gid && _ims2Nm(namaAkhir[x.jabatan_id] || x.jabatan_musyrif?.nama_jabatan) === _ims2Nm(nama));
  const qism = [];
  P.filter((p) => p.is_utama).forEach((p) => Object.keys(IMS2_QISM).forEach((k) => {
    const v = _ims2E(p, k); if (!(v > 0)) return;
    const kunci = p.id + "|" + k; if (!(kunci in IMS2.pilih)) IMS2.pilih[kunci] = _ims2Tebak(k, v);
    const tujuan = IMS2.pilih[kunci];
    qism.push({ p, k, v, kunci, tujuan, sudah: !!tujuan && pegang(p.guru_id, tujuan) });
  }));
  // nominal jabatan dari Qism: bila nominal jabatan masih 0 dan semua pemegangnya sama → jadi nominal jabatan itu
  const perTujuan = {}; qism.filter((q) => q.tujuan && !q.sudah).forEach((q) => (perTujuan[q.tujuan] = perTujuan[q.tujuan] || []).push(q.v));
  Object.entries(perTujuan).forEach(([n, vs]) => {
    const key = _ims2Nm(n); if (tjM[key] || !vs.every((v) => v === vs[0])) return;
    tjM[key] = vs[0]; const u = ubahJ.find((x) => _ims2Nm(x.nama) === key); if (u) u.tj = vs[0];
  });
  qism.forEach((q) => { const m = tjM[_ims2Nm(q.tujuan)] || 0; q.override = q.v === m ? null : q.v; });
  // 4. penugasan: nilai lama dikunci per orang sebelum nominal jabatan diubah
  const ubahP = P.map((p) => {
    const e = Object.fromEntries(IMS2_K.map((k) => [k, _ims2E(p, k)])), sebelum = IMS2_K.reduce((s, k) => s + e[k], 0);
    const kosong = { override_kinerja: null, override_qism_bahasa: null, override_qism_kesehatan: null, override_qism_adm_dok: null };
    if (p.is_utama) {
      const tjPokok = tjM[_ims2Nm(namaAkhir[p.jabatan_id])] || 0;
      return { p, sebelum, sesudah: e.pokok + e.jabatan + e.komunikasi + tjPokok, kinerja: e.kinerja,
        set: { ...kosong, override_pokok: e.pokok || null, override_jabatan: e.jabatan || null, override_komunikasi: e.komunikasi || null } };
    }
    const lain = e.jabatan + e.qism_bahasa + e.qism_kesehatan + e.qism_adm_dok, tj = lain > 0 ? lain : e.kinerja, m = tjM[_ims2Nm(namaAkhir[p.jabatan_id])] || 0;
    return { p, sebelum, sesudah: tj, kinerja: lain > 0 ? e.kinerja : 0,
      set: { ...kosong, override_kinerja: tj === m ? null : tj, override_pokok: null, override_jabatan: null, override_komunikasi: null } };
  });
  // 5. ringkasan per orang
  const orang = new Map();
  const o = (p) => { if (!orang.has(p.guru_id)) orang.set(p.guru_id, { nama: p.guru?.nama || "-", sebelum: 0, sesudah: 0, kinerja: 0, ket: [] }); return orang.get(p.guru_id); };
  ubahP.forEach((u) => { const x = o(u.p); x.sebelum += u.sebelum; x.sesudah += u.sesudah; x.kinerja += u.kinerja; });
  qism.forEach((q) => { const x = o(q.p); if (q.tujuan && !q.sudah) x.sesudah += q.v; else x.ket.push(q.sudah ? `${IMS2_QISM[q.k]} tidak dipindah: sudah memegang ${q.tujuan}` : `${IMS2_QISM[q.k]} dihapus`); });
  return { ganti, buat, ubahJ, ubahP, qism, tjM, orang: [...orang.values()] };
}
// berlaku mulai bulan berjalan (belum dibayarkan); bulan-bulan sebelumnya dikunci
function _ims2MulaiCalon() { const d = new Date(); return _ims2Ym(d.getMonth() + 1, d.getFullYear()); }
async function ims2Rapikan() {
  if (!isAdmin()) { toast(t("hanyaAdminHapus"), "err"); return; }
  setGlobalLoading(true, "Menyusun rencana…");
  try { await Promise.all([muatJabatanMusyrifCache(), muatPenugasanMusyrifCache(), ims2Muat(true)]); } finally { setGlobalLoading(false); }
  if (IMS2.mulai && IMS2.selesai) { toast("Susunan baru sudah diterapkan", "info"); return; }
  ims2GambarRencana();
}
function ims2GambarRencana() {
  const R = ims2Rencana(), mulai = IMS2.mulai || _ims2MulaiCalon();
  const pilihanQ = IMS2_DAFTAR.filter((n) => /bahasa|kesehatan|multimedia/i.test(n));
  const tSeb = R.orang.reduce((s, x) => s + x.sebelum, 0), tSes = R.orang.reduce((s, x) => s + x.sesudah, 0);
  const selisih = (d) => (d ? (d > 0 ? "+" : "−") + _imrRp(Math.abs(d)) : "sama");
  const sek = (judul, isi) => (isi ? `<div class="ims2-sek"><b>${judul}</b>${isi}</div>` : "");
  openModal(`<h3>🧩 Rencana Merapikan Susunan Insentif</h3>
    <div class="ims2-sub">Belum ada yang diubah. Periksa dulu, lalu tekan <b>Terapkan</b>. Berlaku mulai <b>${_ims2NamaBulan(mulai)}</b>; insentif bulan sebelumnya dikunci dan tidak berubah.</div>
    ${sek("Kolom Baru", `<div class="ims2-kol">${IMS2_KOL.map(([, l]) => `<span>${l}</span>`).join("")}</div><small>Kinerja dan kolom Qism dihapus. Tunj. Asrama = kolom "Jabatan" yang lama.</small>`)}
    ${sek("Nama Jabatan Diganti", R.ganti.map((g) => `<div class="ims2-brs">${escapeHtml(g.dari)} → ${ims2Chip(g.ke)}</div>`).join(""))}
    ${sek("Jabatan Baru Ditambahkan", R.buat.map((n) => `<div class="ims2-brs">${ims2Chip(n)} <small>${R.tjM[_ims2Nm(n)] ? `Tunj. ${_imrRp(R.tjM[_ims2Nm(n)])} (dari Qism lama)` : `<b style="color:#b45309">⚠️ nominal diisi sendiri lewat Atur Nominal</b>`}</small></div>`).join(""))}
    ${sek("Qism Dijadikan Jabatan", R.qism.map((q) => `<div class="ims2-brs ims2-q"><span><b>${escapeHtml(q.p.guru?.nama || "-")}</b><small>${IMS2_QISM[q.k]} ${_imrRp(q.v)}</small></span>
        <select class="input" onchange="IMS2.pilih['${q.kunci}']=this.value;ims2GambarRencana()">${pilihanQ.map((n) => `<option value="${n}" ${q.tujuan === n ? "selected" : ""}>${n}</option>`).join("")}<option value="" ${q.tujuan ? "" : "selected"}>Tidak dijadikan jabatan (dihapus)</option></select>
        ${q.sudah ? `<small style="color:#b45309">⚠️ sudah memegang jabatan ini</small>` : ""}</div>`).join(""))}
    ${sek("Kinerja Dihapus", R.orang.filter((x) => x.kinerja).map((x) => `<div class="ims2-brs">${escapeHtml(x.nama)} <small>− ${_imrRp(x.kinerja)}</small></div>`).join(""))}
    ${sek("Jumlah per Orang", `<div class="ims2-tbw"><table class="ims2-tb"><tr><th>Nama</th><th>Sebelum</th><th>Sesudah</th><th>Selisih</th></tr>
      ${R.orang.map((x) => { const d = x.sesudah - x.sebelum; const ket = [d && x.kinerja && d === -x.kinerja ? "Kinerja dihapus" : "", ...x.ket].filter(Boolean).join(" · ");
        return `<tr class="${d ? "beda" : ""}"><td>${escapeHtml(x.nama)}${ket ? `<small>${ket}</small>` : ""}</td><td>${_imrRp(x.sebelum)}</td><td>${_imrRp(x.sesudah)}</td><td>${selisih(d)}</td></tr>`; }).join("")}
      <tr class="tot"><td>Total</td><td>${_imrRp(tSeb)}</td><td>${_imrRp(tSes)}</td><td>${selisih(tSes - tSeb)}</td></tr></table></div>`)}
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:2" onclick="ims2Terapkan()">✓ Terapkan Susunan Baru</button></div>`, { lebar: true });
}
async function ims2Terapkan() {
  if (IMS2._jalan) return; // cegah tertekan dua kali (dulu sempat membuat jabatan dari Qism tercatat dobel)
  const mulai = IMS2.mulai || _ims2MulaiCalon();
  if (!(await konfirmasiTema(`Terapkan susunan baru mulai ${_ims2NamaBulan(mulai)}?\n\nInsentif bulan sebelumnya dikunci dan tidak berubah.`, { ikon: "🧩", judul: "Terapkan Susunan Baru", teksYa: "Terapkan" }))) return;
  if (IMS2._jalan) return;
  IMS2._jalan = true;
  try {
    setGlobalLoading(true, "Merapikan susunan insentif…");
    await ims2Muat(true);
    if (IMS2.selesai) { closeModal(); toast("Susunan baru sudah diterapkan (dari perangkat lain)", "info"); return; }
    await Promise.all([muatJabatanMusyrifCache(), muatPenugasanMusyrifCache()]);
    // kunci bulan lama DULU, supaya bila terhenti di tengah jalan tidak ada bulan lama yang ikut terhitung ulang
    await _kvGabung("insentif:struktur", { versi: 2, mulai, selesai: false }); IMS2.mulai = mulai; IMS2.selesai = false;
    const R = ims2Rencana();
    const ruang = (IMS_JABATAN_CACHE[0] || {}).ruang_id;
    for (const g of R.ganti) await apiSimpanJabatanMusyrif({ id: g.j.id, nama_jabatan: g.ke });
    for (const n of R.buat) await apiSimpanJabatanMusyrif({ nama_jabatan: n, default_pokok: 0, default_kinerja: R.tjM[_ims2Nm(n)] || 0, default_jabatan: 0, default_komunikasi: 0, default_qism_bahasa: 0, default_qism_kesehatan: 0, default_qism_adm_dok: 0, urutan: 99, ...(ruang ? { ruang_id: ruang } : {}) });
    await muatJabatanMusyrifCache();
    const idDari = (n) => (IMS_JABATAN_CACHE.find((j) => _ims2Nm(j.nama_jabatan) === _ims2Nm(n)) || {}).id;
    // urutan aman bila terhenti: jabatan dari Qism ditambahkan → nilai tiap orang dikunci → baru nominal jabatan diubah
    for (const q of R.qism) if (q.tujuan && !q.sudah && idDari(q.tujuan))
      await apiSimpanMusyrifPenugasan({ guru_id: q.p.guru_id, jabatan_id: idDari(q.tujuan), is_utama: false, aktif: true, tmt: null, status: null, urutan: 10, override_kinerja: q.override, ...(q.p.ruang_id ? { ruang_id: q.p.ruang_id } : {}) });
    for (const u of R.ubahP) await apiSimpanMusyrifPenugasan({ id: u.p.id, ...u.set });
    for (const u of R.ubahJ) await apiSimpanJabatanMusyrif({ id: u.j.id, default_pokok: 0, default_kinerja: u.tj, default_jabatan: 0, default_komunikasi: 0, default_qism_bahasa: 0, default_qism_kesehatan: 0, default_qism_adm_dok: 0 });
    await _kvGabung("insentif:struktur", { versi: 2, mulai, selesai: true, diterapkan: new Date().toISOString() }); IMS2.selesai = true;
    closeModal(); toast(`✓ Susunan baru diterapkan mulai ${_ims2NamaBulan(mulai)}`, "ok");
    const el = qs("ims-bulan"); if (el) el.value = mulai;
    await Promise.all([muatJabatanMusyrifCache(), muatPenugasanMusyrifCache()]);
    await sinkronInsentifMusyrifDiamDiam();
  } catch (e) { console.error(e); toast("Terhenti: " + (e.message || e) + ". Buka Lihat Rencana lagi untuk melanjutkan.", "err"); }
  finally { IMS2._jalan = false; setGlobalLoading(false); }
}

(function () {
  const s = document.createElement("style");
  s.textContent = `
  .ims2-chip{display:inline-block;padding:1px 9px;border-radius:99px;font-weight:700;font-size:11px;border:1px solid;white-space:nowrap;font-style:normal}
  .ims2-ungu{background:#ede9fe;color:#5b21b6;border-color:#c4b5fd}.ims2-biru{background:#dbeafe;color:#1e3a8a;border-color:#93c5fd}
  .ims2-hijau{background:#dcfce7;color:#166534;border-color:#86efac}.ims2-birumuda{background:#e0f2fe;color:#0369a1;border-color:#7dd3fc}
  .ims2-oranye{background:#ffedd5;color:#9a3412;border-color:#fdba74}.ims2-abu{background:#f1f5f9;color:#475569;border-color:#cbd5e1}
  .ims2-legenda{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
  .ims2-pita{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px;border-left:4px solid var(--accent)}
  .ims2-pita.lama{border-left-color:#94a3b8}.ims2-pita>span{font-size:22px}.ims2-pita>div{flex:1;min-width:200px}.ims2-pita small{display:block;color:var(--text-secondary);font-size:11px}
  .ims2-jm{margin-bottom:10px;background:var(--accent-soft)}.ims2-jm-baris{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}.ims2-jm-ket{display:block;margin-top:6px;color:var(--text-secondary)}
  .ims2-sub{font-size:12px;color:var(--text-secondary);margin:-6px 0 10px}
  .ims2-sek{border:1px solid var(--border-soft);border-radius:12px;padding:10px 12px;margin-bottom:8px}.ims2-sek>b{display:block;margin-bottom:6px;font-size:12.5px}
  .ims2-sek>small{color:var(--text-secondary)}
  .ims2-kol{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px}.ims2-kol span{background:#1e3a8a;color:#fff;border-radius:8px;padding:2px 10px;font-size:11.5px;font-weight:700}
  .ims2-brs{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:4px 0;font-size:12.5px;border-top:1px dashed var(--border-soft)}
  .ims2-brs small{color:var(--text-secondary)}.ims2-q>span{flex:1;min-width:150px}.ims2-q>span small{display:block}.ims2-q select{flex:1;min-width:200px}
  .ims2-tbw{overflow-x:auto}.ims2-tb{width:100%;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums}
  .ims2-tb th,.ims2-tb td{padding:5px 8px;border-bottom:1px solid var(--border-soft);text-align:right;white-space:nowrap}
  .ims2-tb th:first-child,.ims2-tb td:first-child{text-align:left;white-space:normal}.ims2-tb td small{display:block;color:#b45309;font-size:10.5px}
  .ims2-tb tr.beda td{background:#fffbeb}.ims2-tb tr.tot td{font-weight:800;border-top:2px solid var(--accent-dim)}
  .imr-tabel.rapat{font-size:11.5px}.imr-tabel.rapat thead th{padding:7px 6px}.imr-tabel.rapat td{padding:4px 6px}
  .imr-tabel.rapat td.imr-nama{min-width:150px;line-height:1.25}.imr-tabel.rapat td.imr-nama small{font-size:10px;margin-top:1px}
  .imr-tabel.rapat .imr-tanda{margin-top:2px;font-size:9.5px;padding:0 6px}
  .imr-tabel.rapat .ims-actions button{padding:2px 4px}
  .imr2-jbs{display:flex;flex-wrap:wrap;gap:3px;align-items:center;max-width:340px}
  .imr2-jb{border:none;background:none;padding:0;cursor:pointer;display:inline-flex;align-items:center;gap:3px;font:inherit;color:inherit}
  .imr2-jb.pokok{font-weight:600;margin-right:2px}.imr2-jb .ims2-chip{font-size:10.5px;padding:0 7px}
  .imr2-jb small{font-size:9.5px;color:var(--text-secondary);font-variant-numeric:tabular-nums}
  .imr2-jb:hover{filter:brightness(.95);text-decoration:underline}
  .imr2-tambah{border:1px dashed var(--accent-dim);background:none;color:var(--accent);border-radius:99px;font-size:10.5px;line-height:1;padding:2px 6px;cursor:pointer}`;
  document.head.appendChild(s);
})();

// ── Tambah / Tugaskan jabatan yang SEDERHANA: pilih jabatan → diambil alih dari pemegang sebelumnya ──
//  • "＋ Jabatan" di baris guru dan "＋ Tugaskan" di Daftar Jabatan memakai modal yang sama (dulu dua formulir berbeda).
//  • Jabatan tunggal (Ketua, Wakil, PJ, Bendahara, Kesantrian, Mudir): pemegang lama otomatis dilepas (riwayat tetap).
//  • Jabatan "Anggota …" boleh dipegang banyak orang → ditambahkan saja.
const _ims2Banyak = (nama) => /^anggota/i.test(String(nama || "").trim());
// jatah pemegang: Anggota maks. 3 orang; Ketua, Wakil, PJ, dan jabatan lain maks. 1 orang.
// Selama masih ada jatah → ditambahkan; bila sudah penuh → tukar jabatan (pemegang lama dilepas).
const _ims2Kuota = (nama) => (_ims2Banyak(nama) ? 3 : 1);
function _ims2JabatanTambahan() {
  const pokok = new Set(IMS_PENUGASAN_CACHE.filter((p) => p.is_utama).map((p) => p.jabatan_id));
  return IMS_JABATAN_CACHE.filter((j) => ims2Tingkat(j.nama_jabatan) && !pokok.has(j.id));
}
async function ims2ModalAmbil({ guruId, jabatanId } = {}) {
  await Promise.all([muatJabatanMusyrifCache(), muatPenugasanMusyrifCache()]);
  IMS2.ambil = { guruId: guruId || "", jabatanId: jabatanId || "", pilihGuru: !guruId };
  ims2GambarAmbil();
}
function ims2GambarAmbil() {
  const A = IMS2.ambil, guru = (LOOKUP.guruAll || []).find((g) => g.id === A.guruId);
  const pemegang = (jid) => IMS_PENUGASAN_CACHE.filter((p) => p.jabatan_id === jid);
  const kartu = _ims2JabatanTambahan().map((j) => {
    const pg = pemegang(j.id), punya = A.guruId && pg.some((p) => p.guru_id === A.guruId), dipilih = A.jabatanId === j.id;
    const kuota = _ims2Kuota(j.nama_jabatan), isi = `${pg.length}/${kuota}`;
    const ket = pg.length ? `Dipegang: ${pg.map((p) => escapeHtml(p.guru?.nama || "-")).join(", ")}` : "Kosong";
    return `<button class="ims2-ambil${dipilih ? " pilih" : ""}" ${punya ? "disabled" : ""} onclick="IMS2.ambil.jabatanId='${j.id}';IMS2.ambil.ganti='';ims2GambarAmbil()">
      <span class="ims2-ambil-nm">${ims2Chip(j.nama_jabatan)}</span><b>${Number(j.default_kinerja || 0) ? _imrRp(j.default_kinerja) : "–"}</b>
      <small>${punya ? "✓ sudah dipegang" : ket}</small><i class="${pg.length >= kuota ? "penuh" : ""}">${isi}</i></button>`;
  }).join("");
  const j = IMS_JABATAN_CACHE.find((x) => x.id === A.jabatanId);
  const lain = j ? pemegang(j.id).filter((p) => p.guru_id !== A.guruId && !p.is_utama) : [];
  const penuh = j && lain.length >= _ims2Kuota(j.nama_jabatan), perluPilih = penuh && _ims2Kuota(j.nama_jabatan) > 1;
  const lepas = !penuh ? [] : perluPilih ? lain.filter((p) => p.id === A.ganti) : lain;
  const info = !j ? "" : !penuh ? `➕ Masih ada jatah (${lain.length}/${_ims2Kuota(j.nama_jabatan)}), jadi ditambahkan tanpa menukar siapa pun.`
    : perluPilih ? `🔁 Jatah ${escapeHtml(j.nama_jabatan)} sudah penuh (${lain.length}/${_ims2Kuota(j.nama_jabatan)}). Pilih siapa yang <b>ditukar</b>:
        <div class="ims2-tukar">${lain.map((p) => `<label><input type="radio" name="ims2-ganti" ${A.ganti === p.id ? "checked" : ""} onchange="IMS2.ambil.ganti='${p.id}';ims2GambarAmbil()"> ${escapeHtml(p.guru?.nama || "-")}</label>`).join("")}</div>`
    : `🔁 <b>${escapeHtml(j.nama_jabatan)}</b> hanya untuk 1 orang, jadi akan <b>dilepas</b> dari ${lain.map((p) => escapeHtml(p.guru?.nama || "-")).join(", ")} dan diberikan ke ${escapeHtml(guru?.nama || "guru terpilih")}.`;
  const bisa = j && A.guruId && (!perluPilih || lepas.length);
  const pilihGuru = !A.pilihGuru ? `<div class="ims2-ambil-guru"><b>${escapeHtml(guru?.nama || "-")}</b></div>`
    : `<select class="input" onchange="IMS2.ambil.guruId=this.value;ims2GambarAmbil()"><option value="">— pilih guru —</option>${(LOOKUP.guruAll || []).slice().sort((a, b) => a.nama.localeCompare(b.nama, "id")).map((g) => `<option value="${g.id}" ${g.id === A.guruId ? "selected" : ""}>${escapeHtml(g.nama)}</option>`).join("")}</select>`;
  openModal(`<h3>＋ Tambah / Ambil Alih Jabatan</h3>
    <label class="form-label">Guru</label>${pilihGuru}
    <label class="form-label" style="margin-top:10px">Pilih Jabatan</label>
    <div class="ims2-ambil-grid">${kartu || `<small>Belum ada jabatan tambahan.</small>`}</div>
    ${j ? `<div class="ims2-ambil-info">${info}</div>` : ""}
    <div style="display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap"><label class="form-label" style="margin:0">Mulai</label><input type="date" id="ims2-ambil-tmt" class="input" style="max-width:170px" value="${tanggalISO()}">
      <button class="btn btn-accent" style="flex:1;min-width:140px" ${bisa ? "" : "disabled"} onclick="ims2SimpanAmbil()">Simpan</button></div>`, { lebar: true });
  IMS2.ambil.lepas = lepas;
}
async function ims2SimpanAmbil() {
  if (IMS2._jalan) return;
  const A = IMS2.ambil, j = IMS_JABATAN_CACHE.find((x) => x.id === A.jabatanId), guru = (LOOKUP.guruAll || []).find((g) => g.id === A.guruId);
  if (!j || !guru) return;
  const lepas = A.lepas || [];
  const tmt = qs("ims2-ambil-tmt")?.value || tanggalISO();
  if (lepas.length && !(await konfirmasiTema(`${j.nama_jabatan} dilepas dari ${lepas.map((p) => p.guru?.nama).join(", ")} dan diberikan ke ${guru.nama}?\n\nInsentif bulan-bulan sebelumnya tetap tercatat atas nama pemegang lama.`, { ikon: "🔁", judul: "Ambil Alih Jabatan", teksYa: "Ya, Pindahkan" }))) return;
  if (IMS2._jalan) return;
  IMS2._jalan = true;
  try {
    setGlobalLoading(true, "Menyimpan jabatan…");
    const punyaPokok = IMS_PENUGASAN_CACHE.some((p) => p.guru_id === guru.id && p.is_utama);
    for (const p of lepas) await apiSimpanMusyrifPenugasan({ id: p.id, aktif: false });
    const contoh = lepas[0] || IMS_PENUGASAN_CACHE.find((p) => p.guru_id === guru.id) || {};
    await apiSimpanMusyrifPenugasan({ guru_id: guru.id, jabatan_id: j.id, is_utama: !punyaPokok, aktif: true, tmt, status: null, urutan: 10,
      override_kinerja: lepas[0] ? lepas[0].override_kinerja ?? null : null, ...(contoh.ruang_id ? { ruang_id: contoh.ruang_id } : {}) });
    closeModal(); toast(`✓ ${j.nama_jabatan} → ${guru.nama}`, "ok");
    await muatPenugasanMusyrifCache(); await sinkronInsentifMusyrifDiamDiam();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
  finally { IMS2._jalan = false; setGlobalLoading(false); }
}
(function () {
  const pasang = () => {
    const asli = window.bukaModalPenugasanMusyrif; if (typeof asli !== "function" || asli._ims2) return;
    window.bukaModalPenugasanMusyrif = function (opsi = {}) {
      // tambah jabatan untuk guru yang sudah punya jabatan pokok → modal sederhana (ambil alih)
      if (IMS2.mulai && !opsi.penugasanId && opsi.guruIdPrefill && IMS_PENUGASAN_CACHE.some((p) => p.guru_id === opsi.guruIdPrefill && p.is_utama)) return ims2ModalAmbil({ guruId: opsi.guruIdPrefill });
      const r = asli.apply(this, arguments);
      // edit jabatan rangkap: cukup nominal khusus Tunj. Jabatan (pokok/asrama/komunikasi milik jabatan pokok)
      const p = opsi.penugasanId && IMS_PENUGASAN_CACHE.find((x) => x.id === opsi.penugasanId);
      if (IMS2.mulai && p && !p.is_utama) ["pm-pokok", "pm-jabatan-tunj", "pm-komunikasi", "pm-urutan", "pm-no-wa"].forEach((id) => { const f = qs(id)?.closest(".field"); if (f) f.style.display = "none"; });
      return r;
    };
    window.bukaModalPenugasanMusyrif._ims2 = true; window.bukaModalPenugasanMusyrif._imr = true;
    window.imrTugaskan = (jabatanId) => ims2ModalAmbil({ jabatanId });
  };
  pasang(); setTimeout(pasang, 1100);
})();
(function () {
  const s = document.createElement("style");
  s.textContent = `
  .ims2-ambil-guru{padding:8px 12px;border-radius:10px;background:var(--accent-soft)}
  .ims2-ambil-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px;max-height:48vh;overflow:auto}
  .ims2-ambil{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center;min-width:0;overflow:hidden;text-align:left;border:1.5px solid var(--border-soft);background:var(--surface);border-radius:10px;padding:7px 10px;cursor:pointer;font:inherit;color:inherit}
  .ims2-ambil b{white-space:nowrap;font-size:11.5px;font-variant-numeric:tabular-nums}.ims2-ambil small{grid-column:1/3;font-size:10.5px;color:var(--text-secondary)}
  .ims2-ambil.pilih{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}.ims2-ambil:disabled{opacity:.5;cursor:default}
  .ims2-ambil-info{margin-top:10px;padding:8px 12px;border-radius:10px;background:#fffbeb;font-size:12px}
  .ims2-ambil-nm{min-width:0}.ims2-ambil-nm .ims2-chip{white-space:normal;line-height:1.35}
  .ims2-ambil small{grid-column:1/2!important;min-width:0}.ims2-ambil i{font-style:normal;font-size:10px;font-weight:700;color:#166534;justify-self:end}.ims2-ambil i.penuh{color:#b45309}
  .ims2-tukar{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px}.ims2-tukar label{display:flex;gap:5px;align-items:center;cursor:pointer;font-weight:600}
  .imr-tabel.rapat td{padding:3px 6px}.imr-tabel.rapat tr.imr-subtotal td{padding:3px 6px;font-size:11px}
  .imr-tabel.rapat td.imr-nama .imr2-tambah{margin-left:6px;vertical-align:middle}
  .imr-tabel.rapat .ims2-chip{font-size:10.5px;padding:0 7px}
  .imr-tabel.rapat .ims-actions{gap:2px}.imr-tabel.rapat .ims-actions button{height:20px;min-width:20px;padding:0 3px;font-size:11px;line-height:1}
  .imr-tabel.rapat .ims-actions button svg{width:12px;height:12px}
  .imr-tabel.rapat td.imr-nama{min-width:200px}.imr-tabel.rapat td.imr-nama b{white-space:nowrap}`;
  document.head.appendChild(s);
})();

// ============================================================
//  📈 REKAP & KENAIKAN — kurva total insentif bulan ke bulan + rincian penyebab naik/turun per orang,
//  ditambah kartu Kenaikan Berkala (dulu memenuhi bagian atas tabel).
//  Komponen dibandingkan dengan arti yang sama di susunan lama & baru:
//    lama : Asrama = kolom "jabatan" di baris jabatan pokok; Tunj. Jabatan = "jabatan" di baris rangkap + Qism; Kinerja = kinerja
//    baru : Asrama = "jabatan"; Tunj. Jabatan = kinerja + Qism sisa
// ============================================================
const IMS2_KOMP = [["pokok", "Gaji Pokok"], ["tj", "Tunj. Jabatan"], ["asrama", "Tunj. Asrama"], ["kom", "Komunikasi"], ["kinerja", "Kinerja"]];
function _ims2Komp(r, baru) {
  const q = Number(r.qism_bahasa || 0) + Number(r.qism_kesehatan || 0) + Number(r.qism_adm_dok || 0), utama = !!r.musyrif_penugasan?.is_utama;
  if (baru) return { pokok: +r.pokok || 0, tj: (+r.kinerja || 0) + q, asrama: +r.jabatan || 0, kom: +r.komunikasi || 0, kinerja: 0 };
  return { pokok: +r.pokok || 0, tj: (utama ? 0 : +r.jabatan || 0) + q, asrama: utama ? +r.jabatan || 0 : 0, kom: +r.komunikasi || 0, kinerja: +r.kinerja || 0 };
}
const _ims2BlnPendek = (ym) => { const [t, b] = ym.split("-").map(Number); return new Date(t, b - 1, 1).toLocaleDateString("id-ID", { month: "short", year: "2-digit" }); };
// ── Bulan yang sudah lewat menampilkan SEMUA yang tercatat bulan itu, termasuk jabatan yang kini sudah dilepas
//    (dulu ikut hilang: mis. Mudir Madrasah Rp 2.650.000 Jul–Nov tidak terhitung, total Okt terbaca 20,85 jt padahal 23,5 jt).
//    Baris jabatan nonaktif dibuang hanya bila guru itu punya baris AKTIF dengan jabatan yang sama di bulan yang sama (data dobel).
//    Bulan berjalan & sesudahnya tetap hanya jabatan aktif.
function ims2SaringBulan(rs, ym) {
  // bulan yang sudah memakai susunan baru (mulai Nov 2026) = jabatan aktif saja (Mudir Madrasah tidak masuk November)
  const lalu = ym < bulanIniISO() && !(IMS2.mulai && ym >= IMS2.mulai);
  const aktifKey = new Set(rs.filter((r) => r.musyrif_penugasan?.aktif).map((r) => r.guru_id + "|" + _ims2Nm(r.musyrif_penugasan?.jabatan_musyrif?.nama_jabatan)));
  return rs.filter((r) => {
    if (r.musyrif_penugasan?.aktif) return true;
    if (!lalu || !r.musyrif_penugasan) return false;
    if (aktifKey.has(r.guru_id + "|" + _ims2Nm(r.musyrif_penugasan.jabatan_musyrif?.nama_jabatan))) return false;
    r._lepas = true; return true;
  });
}
(function () {
  const pasang = () => {
    const asli = window.apiGetInsentifMusyrifBulan; if (typeof asli !== "function" || asli._ims2) return;
    window.apiGetInsentifMusyrifBulan = async function (bulan, tahun) {
      const ym = _ims2Ym(bulan, tahun);
      if (ym >= bulanIniISO()) { const r = await asli.apply(this, arguments); ims2CatatNama(ym, r); return r; }
      const { data, error } = await supa.from("insentif_musyrif")
        .select("*,guru(nama,foto_url,email,no_wa),musyrif_penugasan(id,tmt,status,is_utama,urutan,guru_id,aktif,jabatan_musyrif(nama_jabatan))")
        .eq("bulan", bulan).eq("tahun", tahun);
      if (error) throw error;
      const r = ims2SaringBulan(data || [], ym);
      // bulan lalu: tampilkan nama jabatan saat itu (catatan bulanan / riwayat yang diketahui)
      const nb = (await ims2NamaPerBulan([ym]))[ym] || {};
      r.forEach((x) => { const n = nb[x.penugasan_id] || (IMS2.mulai && ym < IMS2.mulai ? IMS2_NAMA_LAMA[x.penugasan_id] : ""); if (n && x.musyrif_penugasan) x.musyrif_penugasan = { ...x.musyrif_penugasan, jabatan_musyrif: { nama_jabatan: n } }; });
      ims2CatatNama(ym, r); return r;
    };
    window.apiGetInsentifMusyrifBulan._ims2 = true;
  };
  pasang(); setTimeout(pasang, 1100);
})();
// ── Nama jabatan per bulan dicatat (kv "insentif:namaJabatan:YYYY-MM" = { penugasanId: nama }), karena catatan insentif
//    hanya menyimpan penugasan: bila jabatan sebuah penugasan diubah, bulan lama ikut berganti nama.
//    Mulai November 2026 tercatat otomatis tiap tabel dibuka; bulan sebelumnya memakai riwayat yang diketahui di bawah.
const IMS2_NAMA_LAMA = { "7f48b001-09e7-4c13-acae-259d60b281ad": "PJ. Asrama" }; // penugasan Ust. Ryan: PJ. Asrama Jul–Okt 2026, lalu diubah jadi Mudir Tanfidzi
IMS2._namaDicatat = {};
function ims2CatatNama(ym, rows) {
  try {
    if (!IMS2.mulai || ym < IMS2.mulai || !(typeof isAdmin === "function" && isAdmin()) || !rows?.length) return;
    const peta = {}; rows.forEach((r) => { if (r.penugasan_id && !r._lepas) peta[r.penugasan_id] = r.musyrif_penugasan?.jabatan_musyrif?.nama_jabatan || ""; });
    const sidik = JSON.stringify(peta); if (IMS2._namaDicatat[ym] === sidik) return;
    IMS2._namaDicatat[ym] = sidik;
    _kvGabung("insentif:namaJabatan:" + ym, peta).catch(() => {});
  } catch (e) {}
}
async function ims2NamaPerBulan(bulanList) {
  const hasil = {};
  await Promise.all(bulanList.map(async (ym) => { try { hasil[ym] = (await _kvAmbil("insentif:namaJabatan:" + ym, {})) || {}; } catch (e) { hasil[ym] = {}; } }));
  return hasil;
}
// nama lama jabatan yang sudah diganti (dipakai rekap/presentasi bulan susunan lama)
function ims2NamaDulu(nama) {
  const n = _ims2Nm(nama);
  if (n === _ims2Nm("Kesantrian")) return "PJ. Asrama";
  if (n === _ims2Nm("Ketua Koordinator Bahasa")) return "Ketua Divisi Bahasa";
  return "";
}
async function ims2BukaTren() {
  await ims2Muat();
  const ym = qs("ims-bulan")?.value || bulanIniISO(), [ty, tb] = ym.split("-").map(Number);
  setGlobalLoading(true, "Menyusun rekap…");
  let rows = [];
  try {
    const { data, error } = await supa.from("insentif_musyrif")
      .select("bulan,tahun,guru_id,penugasan_id,pokok,kinerja,jabatan,komunikasi,qism_bahasa,qism_kesehatan,qism_adm_dok,jumlah,guru(nama),musyrif_penugasan(aktif,is_utama,jabatan_musyrif(nama_jabatan))")
      .in("tahun", [ty - 1, ty]);
    if (error) throw error;
    // per bulan: catatan yang tercatat saat itu (termasuk jabatan yang kini sudah dilepas), tanpa baris dobel
    const perBln = {}; (data || []).forEach((r) => (perBln[_ims2Ym(r.bulan, r.tahun)] = perBln[_ims2Ym(r.bulan, r.tahun)] || []).push(r));
    rows = Object.entries(perBln).flatMap(([k, rs]) => ims2SaringBulan(rs, k));
  } catch (e) { toast("Gagal memuat rekap: " + (e.message || e), "err"); return; } finally { setGlobalLoading(false); }
  // 12 bulan terakhir s.d. bulan yang dipilih, hanya bulan yang ada datanya
  const bulanList = []; for (let i = 11; i >= 0; i--) { const d = new Date(ty, tb - 1 - i, 1); bulanList.push(_ims2Ym(d.getMonth() + 1, d.getFullYear())); }
  const per = {}; // ym → { total, orang: { gid: { nama, total, komp, jab:Set } } }
  const namaBln = await ims2NamaPerBulan(bulanList);
  // nama jabatan SAAT ITU: catatan bulanan → riwayat yang diketahui (bulan sebelum susunan baru) → nama sekarang
  rows.forEach((r) => {
    const ymR = _ims2Ym(r.bulan, r.tahun), dicatat = namaBln[ymR]?.[r.penugasan_id], lama = IMS2.mulai && ymR < IMS2.mulai ? IMS2_NAMA_LAMA[r.penugasan_id] : "";
    if ((dicatat || lama) && r.musyrif_penugasan) r.musyrif_penugasan = { ...r.musyrif_penugasan, jabatan_musyrif: { nama_jabatan: dicatat || lama }, _namaAsli: !!lama };
  });
  rows.forEach((r) => {
    const k = _ims2Ym(r.bulan, r.tahun); if (!bulanList.includes(k)) return;
    const M = (per[k] = per[k] || { total: 0, orang: {} }), baru = ims2Berlaku(r.bulan, r.tahun);
    const o = (M.orang[r.guru_id] = M.orang[r.guru_id] || { nama: r.guru?.nama || "-", total: 0, komp: { pokok: 0, tj: 0, asrama: 0, kom: 0, kinerja: 0 }, jab: new Set(), baris: [], tjr: [] });
    const c = _ims2Komp(r, baru); Object.keys(c).forEach((x) => (o.komp[x] += c[x]));
    o.total += Number(r.jumlah || 0); M.total += Number(r.jumlah || 0);
    const nmJ = r.musyrif_penugasan?.jabatan_musyrif?.nama_jabatan || "-", utama = !!r.musyrif_penugasan?.is_utama;
    if (!utama) o.jab.add(nmJ);
    o.baris.push({ nama: nmJ, utama, nominal: utama ? c.tj : Number(r.jumlah || 0) });
    // rincian Tunj. Jabatan per jabatan (susunan lama: Qism di baris pokok; nama jabatan yang sudah diganti dicatat "dulu")
    if (utama) {
      [["qism_bahasa", "Qism Bahasa"], ["qism_kesehatan", "Qism Kesehatan"], ["qism_adm_dok", "Qism Adm/Dok"]].forEach(([f, l]) => { const v = +r[f] || 0; if (v) o.tjr.push({ nama: l, v, lama: true }); });
      if (baru && +r.kinerja) o.tjr.push({ nama: nmJ, v: +r.kinerja });
    } else if (c.tj) o.tjr.push({ nama: nmJ, v: c.tj, dulu: baru || r.musyrif_penugasan?._namaAsli ? "" : ims2NamaDulu(nmJ) });
  });
  const ada = bulanList.filter((k) => per[k]);
  IMS2._tren = { per, ada, jenis: "musyrif" };
  const sel = (d) => (d ? `${d > 0 ? "▲ +" : "▼ −"}${_imrRp(Math.abs(d))}` : "tetap");
  // rincian penyebab per bulan dibanding bulan sebelumnya
  const rinci = ada.slice(1).map((k, i) => {
    const A = per[ada[i]], B = per[k], d = B.total - A.total, item = [];
    if (IMS2.mulai === k) item.push(`<li class="info">🧩 Susunan baru mulai berlaku (Kinerja dihapus, Qism menjadi jabatan)</li>`);
    new Set([...Object.keys(A.orang), ...Object.keys(B.orang)]).forEach((g) => {
      const a = A.orang[g], b = B.orang[g];
      if (!a) return item.push(`<li class="naik"><b>${escapeHtml(b.nama)}</b> mulai menerima insentif <span>+${_imrRp(b.total)}</span></li>`);
      if (!b) return item.push(`<li class="turun"><b>${escapeHtml(a.nama)}</b> tidak lagi menerima insentif <span>−${_imrRp(a.total)}</span></li>`);
      const dd = b.total - a.total, sebab = [];
      IMS2_KOMP.forEach(([x, l]) => { const v = b.komp[x] - a.komp[x]; if (v) sebab.push(`${l} ${v > 0 ? "+" : "−"}${_imrRp(Math.abs(v))}`); });
      const tambah = [...b.jab].filter((x) => !a.jab.has(x)), lepas = [...a.jab].filter((x) => !b.jab.has(x));
      if (tambah.length) sebab.push(`jabatan baru: ${tambah.map(escapeHtml).join(", ")}`);
      if (lepas.length) sebab.push(`jabatan dilepas: ${lepas.map(escapeHtml).join(", ")}`);
      if (dd || tambah.length || lepas.length) item.push(`<li class="${dd > 0 ? "naik" : dd < 0 ? "turun" : ""}"><b>${escapeHtml(b.nama)}</b> <span>${dd ? (dd > 0 ? "+" : "−") + _imrRp(Math.abs(dd)) : "tetap"}</span><small>${sebab.join(" · ")}</small></li>`);
    });
    return `<details class="ims2-tren-bln" data-ym="${k}" ${i === ada.length - 2 ? "open" : ""}><summary><b>${_ims2NamaBulan(k)}</b> <span class="${d > 0 ? "naik" : d < 0 ? "turun" : ""}">${sel(d)}</span> <small>dari ${_ims2NamaBulan(ada[i])} · total ${_imrRp(B.total)}</small></summary>
      <ul>${item.join("") || `<li>Tidak ada perubahan.</li>`}</ul></details>`;
  }).reverse().join("");
  const acuan = new Date(ty, tb - 1, 28);
  openModal(`<h3>📈 Rekap &amp; Kenaikan Insentif</h3>
    ${ada.length > 1 && isAdmin() ? `<button class="btn btn-accent ims2-tbl-pres" onclick="ims2Presentasi('musyrif')">🖥️ Presentasi untuk Yayasan</button>` : ""}
    <div class="ims2-sub">${ada.length ? `${_ims2NamaBulan(ada[0])} – ${_ims2NamaBulan(ada[ada.length - 1])}` : "Belum ada data"} · ketuk bulan untuk melihat siapa yang naik/turun dan sebabnya.</div>
    ${ada.length ? ims2Kurva(ada.map((k) => ({ k, v: per[k].total, n: Object.keys(per[k].orang).length }))) : ""}
    ${rinci ? `<div class="ims2-tren-daftar">${rinci}</div>` : ""}
    ${imrKartuKenaikan(acuan) || `<div class="card imr-naik"><b>📈 Kenaikan Berkala Gaji Pokok</b><small style="display:block;color:var(--text-secondary)">Tidak ada kenaikan dalam waktu dekat.</small></div>`}`, { lebar: true });
  ims2KurvaHidup();
}
// ── Kurva total per bulan: garis halus yang "tergambar" saat dibuka, area bergradasi, titik muncul berurutan,
//    sentuh/arahkan ke titik → garis bantu + kartu info (total, naik/turun, jumlah orang); ketuk titik → buka rincian bulan itu.
//    Lebar mengikuti layar (rapi di HP); animasi dimatikan bila perangkat meminta gerak dikurangi.
function ims2Kurva(titik, opsi = {}) {
  // gaya "neon futuristik": panel biru gelap, jaringan titik, batang kaca bercahaya, garis neon berujung panah
  const W = opsi.lebar || Math.max(280, Math.min(660, (window.innerWidth || 660) - 70)), H = opsi.tinggi || 230, kiri = 26, kanan = 34, atas = 44, bawah = 30, n = titik.length;
  const jarak = n > 1 ? (W - kiri - kanan) / (n - 1) : W, loncat = jarak < 46 ? Math.ceil(46 / jarak) : 1;
  const tampil = (i) => i === n - 1 || (n - 1 - i) % loncat === 0;
  const vs = titik.map((t) => t.v), min = Math.min(...vs), max = Math.max(...vs), rentang = max - min || max || 1;
  const bawahNilai = Math.max(0, min - rentang * 1.6), atasNilai = max + rentang * 0.15;
  const x = (i) => (n === 1 ? W / 2 : kiri + (i * (W - kiri - kanan)) / (n - 1));
  const dasar = H - bawah, y = (v) => atas + (dasar - atas) * (1 - (v - bawahNilai) / (atasNilai - bawahNilai));
  const P = titik.map((t, i) => [x(i), y(t.v)]);
  const garis = P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  // panah di ujung garis, searah ruas terakhir
  const [ax, ay] = P[n - 1], [bx, by] = P[n - 2] || [ax - 10, ay], sudut = Math.atan2(ay - by, ax - bx) * 180 / Math.PI;
  // jaringan titik latar (acak tetap) + garis penghubung tipis
  let s = 7; const acak = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const simpul = Array.from({ length: 26 }, () => [acak() * W, atas * 0.4 + acak() * (dasar - atas * 0.4)]);
  const jaring = simpul.flatMap((a, i) => simpul.slice(i + 1).filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 70).map((b) => `<line x1="${a[0].toFixed(0)}" y1="${a[1].toFixed(0)}" x2="${b[0].toFixed(0)}" y2="${b[1].toFixed(0)}"/>`)).join("");
  const lebarBatang = Math.max(8, Math.min(34, jarak * 0.42));
  const akhir = titik[n - 1], sblm = titik[n - 2], dAkhir = sblm ? akhir.v - sblm.v : 0;
  const rata = vs.reduce((a, v) => a + v, 0) / n, tinggi = titik.reduce((a, t) => (t.v > a.v ? t : a), titik[0]);
  IMS2._kurva = titik.map((t, i) => ({ ...t, x: P[i][0], y: P[i][1], d: i ? t.v - titik[i - 1].v : null }));
  return `<div class="ims2-kurva" id="ims2-kurva" style="--n:${n}">
    <div class="ims2-kurva-atas">
      <div><small>Total ${_ims2NamaBulan(akhir.k)}</small><b class="ims2-hitung" data-nilai="${akhir.v}">${_imrRp(akhir.v)}</b>
        ${sblm ? `<span class="ims2-pil ${dAkhir > 0 ? "naik" : dAkhir < 0 ? "turun" : ""}">${dAkhir > 0 ? "▲" : dAkhir < 0 ? "▼" : "●"} ${dAkhir ? _imrRp(Math.abs(dAkhir)) : "tetap"}</span>` : ""}</div>
      <div class="kecil"><small>Rata-rata</small><b>${ims2RpPendek(rata)}</b></div>
      <div class="kecil"><small>Tertinggi</small><b>${ims2RpPendek(tinggi.v)}</b><small>${_ims2BlnPendek(tinggi.k)}</small></div>
    </div>
    <div class="ims2-kurva-kanvas">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kurva total insentif per bulan">
        <defs>
          <linearGradient id="ims2-kaca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7df9ff" stop-opacity=".95"/><stop offset=".35" stop-color="#22c3ff" stop-opacity=".55"/><stop offset="1" stop-color="#0a4fd6" stop-opacity=".08"/></linearGradient>
          <linearGradient id="ims2-neon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#a5f3ff"/></linearGradient>
          <radialGradient id="ims2-lantai" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
          <filter id="ims2-sinar" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3" result="b1"/><feGaussianBlur stdDeviation="8" result="b2"/><feMerge><feMergeNode in="b2"/><feMergeNode in="b1"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <pattern id="ims2-titik" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#7dd3fc" opacity=".22"/></pattern>
        </defs>
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#ims2-titik)"/>
        <g class="jaring">${jaring}${simpul.map((p) => `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="1.4"/>`).join("")}</g>
        <ellipse cx="${W / 2}" cy="${dasar + 2}" rx="${W * 0.48}" ry="10" fill="url(#ims2-lantai)"/>
        <line x1="${kiri - 10}" x2="${W - kanan + 14}" y1="${dasar}" y2="${dasar}" class="lantai"/>
        ${titik.map((t, i) => { const tinggiB = dasar - P[i][1];
          return `<g class="batang" style="--i:${i}"><rect x="${(P[i][0] - lebarBatang / 2).toFixed(1)}" y="${P[i][1].toFixed(1)}" width="${lebarBatang.toFixed(1)}" height="${tinggiB.toFixed(1)}" rx="2" fill="url(#ims2-kaca)"/>
            <rect x="${(P[i][0] - lebarBatang / 2).toFixed(1)}" y="${P[i][1].toFixed(1)}" width="${lebarBatang.toFixed(1)}" height="2.5" class="tutup"/></g>`; }).join("")}
        <line class="bantu" x1="0" x2="0" y1="${atas - 14}" y2="${dasar}"/>
        <path d="${garis}" class="garis" pathLength="1" filter="url(#ims2-sinar)"/>
        <g class="panah" transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${sudut.toFixed(1)})"><polygon points="12,0 -4,-7 -1,0 -4,7" filter="url(#ims2-sinar)"/></g>
        ${titik.map((t, i) => { const d = i ? t.v - titik[i - 1].v : 0;
          return `<g class="titik" style="--i:${i}"><circle cx="${P[i][0]}" cy="${P[i][1]}" r="3.5" class="${d > 0 ? "naik" : d < 0 ? "turun" : ""}"/>
            ${tampil(i) ? (() => { const lbl = ims2RpPendek(t.v), lb = lbl.length * 6.2 + 14, py = Math.max(P[i][1] - 30, 4); return `<rect x="${(P[i][0] - lb / 2).toFixed(1)}" y="${py.toFixed(1)}" width="${lb.toFixed(1)}" height="17" rx="8.5" class="pil-nilai"/><text x="${P[i][0]}" y="${(py + 12.3).toFixed(1)}" class="nilai">${lbl}</text>`; })() : ""}</g>
            ${tampil(i) ? `<text x="${P[i][0]}" y="${H - 9}" class="bln">${_ims2BlnPendek(t.k)}</text>` : ""}`; }).join("")}
        ${titik.map((t, i) => `<rect class="sasaran" x="${(i ? (P[i - 1][0] + P[i][0]) / 2 : 0).toFixed(1)}" y="0" width="${((i < n - 1 ? (P[i][0] + P[i + 1][0]) / 2 : W) - (i ? (P[i - 1][0] + P[i][0]) / 2 : 0)).toFixed(1)}" height="${H}" data-i="${i}"/>`).join("")}
      </svg>
      <div class="ims2-tip" hidden></div>
    </div>
  </div>`;
}
// ============================================================
//  📈 REKAP INSENTIF GURU (JP mengajar) — kurva neon yang sama + rincian per bulan siapa naik/turun & sebabnya
//  Sumber: tabel slip_gaji (jumlah_jp = JP Paket B + C + mengawas, tunjangan_wali_kelas, potongan, total)
// ============================================================
async function ins2BukaTren() {
  const ym = qs("ins-bulan")?.value || bulanIniISO(), [ty, tb] = ym.split("-").map(Number);
  setGlobalLoading(true, "Menyusun rekap…");
  let rows = [];
  try {
    const { data, error } = await supa.from("slip_gaji").select("bulan,tahun,guru_id,jumlah_jp,jp_paket_b,jp_paket_c,jp_mengawas,tunjangan_wali_kelas,potongan,total,guru(nama)").in("tahun", [ty - 1, ty]);
    if (error) throw error; rows = data || [];
  } catch (e) { toast("Gagal memuat rekap: " + (e.message || e), "err"); return; } finally { setGlobalLoading(false); }
  const bulanList = []; for (let i = 11; i >= 0; i--) { const d = new Date(ty, tb - 1 - i, 1); bulanList.push(_ims2Ym(d.getMonth() + 1, d.getFullYear())); }
  const per = {};
  rows.forEach((r) => {
    const k = _ims2Ym(r.bulan, r.tahun); if (!bulanList.includes(k)) return;
    const tot = Number(r.total || 0); if (!tot) return; // guru tanpa insentif bulan itu tidak dihitung
    const M = (per[k] = per[k] || { total: 0, orang: {} });
    const wali = Number(r.tunjangan_wali_kelas || 0), pot = Number(r.potongan || 0);
    M.orang[r.guru_id] = { nama: r.guru?.nama || "-", total: tot, jpB: +r.jp_paket_b || 0, jpC: +r.jp_paket_c || 0, awas: +r.jp_mengawas || 0, wali, pot, honor: tot - wali + pot };
    M.total += tot;
  });
  const ada = bulanList.filter((k) => per[k]);
  IMS2._trenGuru = { per, ada, jenis: "guru" };
  const sel = (d) => (d ? `${d > 0 ? "▲ +" : "▼ −"}${_imrRp(Math.abs(d))}` : "tetap");
  const jp = (v) => `${v > 0 ? "+" : "−"}${Math.abs(v)} JP`;
  const rinci = ada.slice(1).map((k, i) => {
    const A = per[ada[i]], B = per[k], d = B.total - A.total, item = [];
    const semua = [...new Set([...Object.keys(A.orang), ...Object.keys(B.orang)])]
      .map((g) => ({ g, a: A.orang[g], b: B.orang[g], dd: (B.orang[g]?.total || 0) - (A.orang[g]?.total || 0) }))
      .sort((x, y) => Math.abs(y.dd) - Math.abs(x.dd));
    semua.forEach(({ a, b, dd }) => {
      if (!a) return item.push(`<li class="naik"><b>${escapeHtml(b.nama)}</b> mulai menerima insentif <span>+${_imrRp(b.total)}</span><small>${b.jpB + b.jpC} JP mengajar${b.awas ? ` · ${b.awas} JP mengawas` : ""}</small></li>`);
      if (!b) return item.push(`<li class="turun"><b>${escapeHtml(a.nama)}</b> tidak menerima insentif bulan ini <span>−${_imrRp(a.total)}</span></li>`);
      if (!dd) return;
      const sebab = [];
      if (b.jpB - a.jpB) sebab.push(`JP Paket B ${a.jpB} → ${b.jpB} (${jp(b.jpB - a.jpB)})`);
      if (b.jpC - a.jpC) sebab.push(`JP Paket C ${a.jpC} → ${b.jpC} (${jp(b.jpC - a.jpC)})`);
      if (b.awas - a.awas) sebab.push(`JP mengawas ${a.awas} → ${b.awas}`);
      if (b.honor - a.honor) sebab.push(`honor JP ${b.honor > a.honor ? "+" : "−"}${_imrRp(Math.abs(b.honor - a.honor))}`);
      if (b.wali - a.wali) sebab.push(`tunj. wali kelas ${b.wali > a.wali ? "+" : "−"}${_imrRp(Math.abs(b.wali - a.wali))}`);
      if (b.pot - a.pot) sebab.push(`potongan ${b.pot > a.pot ? "+" : "−"}${_imrRp(Math.abs(b.pot - a.pot))}`);
      item.push(`<li class="${dd > 0 ? "naik" : "turun"}"><b>${escapeHtml(b.nama)}</b> <span>${dd > 0 ? "+" : "−"}${_imrRp(Math.abs(dd))}</span><small>${sebab.join(" · ")}</small></li>`);
    });
    const jpA = Object.values(A.orang).reduce((s, o) => s + o.jpB + o.jpC, 0), jpBb = Object.values(B.orang).reduce((s, o) => s + o.jpB + o.jpC, 0);
    return `<details class="ims2-tren-bln" data-ym="${k}" ${i === ada.length - 2 ? "open" : ""}><summary><b>${_ims2NamaBulan(k)}</b> <span class="${d > 0 ? "naik" : d < 0 ? "turun" : ""}">${sel(d)}</span> <small>dari ${_ims2NamaBulan(ada[i])} · total ${_imrRp(B.total)} · ${jpBb} JP (${jpBb - jpA >= 0 ? "+" : "−"}${Math.abs(jpBb - jpA)})</small></summary>
      <ul>${item.join("") || `<li>Tidak ada perubahan.</li>`}</ul></details>`;
  }).reverse().join("");
  openModal(`<h3>📈 Rekap Insentif Guru</h3>
    ${ada.length > 1 && isAdmin() ? `<button class="btn btn-accent ims2-tbl-pres" onclick="ims2Presentasi('guru')">🖥️ Presentasi untuk Yayasan</button>` : ""}
    <div class="ims2-sub">${ada.length ? `${_ims2NamaBulan(ada[0])} – ${_ims2NamaBulan(ada[ada.length - 1])}` : "Belum ada data"} · insentif JP mengajar, mengawas, dan wali kelas. Ketuk bulan untuk melihat siapa yang naik/turun dan sebabnya.</div>
    ${ada.length ? ims2Kurva(ada.map((k) => ({ k, v: per[k].total, n: Object.keys(per[k].orang).length }))) : ""}
    ${rinci ? `<div class="ims2-tren-daftar">${rinci}</div>` : ""}`, { lebar: true });
  ims2KurvaHidup();
}
function ims2KurvaHidup() {
  const el = qs("ims2-kurva"); if (!el) return;
  const svg = el.querySelector("svg"), tip = el.querySelector(".ims2-tip"), bantu = el.querySelector(".bantu"), data = IMS2._kurva || [];
  const tunjuk = (i) => {
    const t = data[i]; if (!t) return;
    const r = svg.getBoundingClientRect(), skala = r.width / svg.viewBox.baseVal.width;
    bantu.setAttribute("x1", t.x); bantu.setAttribute("x2", t.x); el.classList.add("aktif");
    svg.querySelectorAll(".titik").forEach((g, j) => g.classList.toggle("pilih", j === +i));
    tip.innerHTML = `<small>${_ims2NamaBulan(t.k)}</small><b>${_imrRp(t.v)}</b>${t.d == null ? "" : `<span class="${t.d > 0 ? "naik" : t.d < 0 ? "turun" : ""}">${t.d > 0 ? "▲ +" : t.d < 0 ? "▼ −" : "● "}${t.d ? _imrRp(Math.abs(t.d)) : "tetap"}</span>`}<small>${t.ket || t.n + " orang"} · ketuk untuk rincian</small>`;
    tip.hidden = false;
    const lebarTip = tip.offsetWidth, px = t.x * skala, kiri = Math.min(Math.max(px - lebarTip / 2, 0), r.width - lebarTip);
    tip.style.left = kiri + "px"; tip.style.top = Math.max(t.y * skala - tip.offsetHeight - 16, 0) + "px";
  };
  const lepas = () => { el.classList.remove("aktif"); tip.hidden = true; svg.querySelectorAll(".titik.pilih").forEach((g) => g.classList.remove("pilih")); };
  svg.querySelectorAll(".sasaran").forEach((r) => {
    r.addEventListener("mouseenter", () => tunjuk(r.dataset.i));
    r.addEventListener("click", () => { tunjuk(r.dataset.i); const d = document.querySelector(`.ims2-tren-bln[data-ym="${data[r.dataset.i].k}"]`); if (d) { d.open = true; d.scrollIntoView({ behavior: "smooth", block: "nearest" }); d.classList.add("kedip"); setTimeout(() => d.classList.remove("kedip"), 1200); } });
  });
  svg.addEventListener("mouseleave", lepas);
  // angka total "berhitung" naik saat dibuka
  const b = el.querySelector(".ims2-hitung"), akhir = +b.dataset.nilai;
  if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    const mulai = performance.now(), lama = 1100;
    const langkah = (tm) => { const p = Math.min(1, (tm - mulai) / lama), e = 1 - Math.pow(1 - p, 3); b.textContent = _imrRp(Math.round((akhir * e) / 1000) * 1000); if (p < 1) requestAnimationFrame(langkah); else b.textContent = _imrRp(akhir); };
    requestAnimationFrame(langkah);
  }
  requestAnimationFrame(() => el.classList.add("jalan"));
}
(function () {
  const s = document.createElement("style");
  s.textContent = `
  .ims2-bilah{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;padding:8px 12px}
  .ims2-bilah-judul{font-size:14px;margin-right:auto;white-space:nowrap}
  .ims2-bilah input[type=month]{width:auto;min-width:150px;padding:6px 10px}
  .ims2-lencana{display:inline-block;min-width:16px;padding:0 4px;border-radius:99px;background:#dc2626;color:#fff;font-size:10px;line-height:16px;margin-left:2px}
  .ims2-kurva{position:relative;border-radius:18px;padding:14px 12px 8px;margin-bottom:10px;overflow:hidden;color:#e0f2fe;
    background:radial-gradient(90% 120% at 85% 0%,#0b3a8f 0%,transparent 55%),radial-gradient(70% 90% at 0% 100%,#06306e 0%,transparent 60%),linear-gradient(160deg,#030b22,#061a45 55%,#020817);
    box-shadow:inset 0 0 0 1px rgba(125,211,252,.18),0 10px 30px rgba(2,8,23,.35)}
  .ims2-kurva-atas{position:relative;z-index:1;display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;padding:0 6px 2px}
  .ims2-kurva-atas small{display:block;font-size:10px;color:#7dd3fc;opacity:.85;text-transform:uppercase;letter-spacing:.08em}
  .ims2-kurva-atas b{font-size:23px;font-variant-numeric:tabular-nums;color:#f0f9ff;text-shadow:0 0 14px rgba(56,189,248,.65)}
  .ims2-kurva-atas .kecil b{font-size:14px;text-shadow:none}.ims2-kurva-atas .kecil small:last-child{text-transform:none;letter-spacing:0}
  .ims2-kurva-atas>div:first-child{margin-right:auto}
  .ims2-pil{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;vertical-align:middle;background:rgba(125,211,252,.15);color:#bae6fd;border:1px solid rgba(125,211,252,.35)}
  .ims2-pil.naik{background:rgba(34,197,94,.16);color:#86efac;border-color:rgba(134,239,172,.45)}.ims2-pil.turun{background:rgba(248,113,113,.16);color:#fca5a5;border-color:rgba(252,165,165,.45)}
  .ims2-kurva-kanvas{position:relative}
  .ims2-kurva svg{width:100%;height:auto;display:block;overflow:visible;touch-action:pan-y}
  .ims2-kurva .jaring line{stroke:#38bdf8;stroke-width:.6;opacity:.18}.ims2-kurva .jaring circle{fill:#7dd3fc;opacity:.55}
  .ims2-kurva .lantai{stroke:#38bdf8;stroke-width:1;opacity:.45}
  .ims2-kurva .batang{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);opacity:.9}
  .ims2-kurva .batang rect{stroke:#7df9ff;stroke-opacity:.35;stroke-width:.8}.ims2-kurva .batang .tutup{fill:#a5f3ff;stroke:none;filter:drop-shadow(0 0 4px #38bdf8)}
  .ims2-kurva .garis{fill:none;stroke:url(#ims2-neon);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
  .ims2-kurva .panah polygon{fill:#a5f3ff}.ims2-kurva .panah{opacity:0}
  .ims2-kurva .titik{opacity:0;transform-box:fill-box;transform-origin:center}
  .ims2-kurva .titik circle{fill:#e0f7ff;stroke:#38bdf8;stroke-width:2;filter:drop-shadow(0 0 5px #38bdf8)}
  .ims2-kurva .titik circle.naik{stroke:#4ade80;filter:drop-shadow(0 0 5px #22c55e)}.ims2-kurva .titik circle.turun{stroke:#f87171;filter:drop-shadow(0 0 5px #ef4444)}
  .ims2-kurva .titik.pilih circle{r:6}
  .ims2-kurva text{text-anchor:middle;font-size:10.5px;fill:#7dd3fc}.ims2-kurva text.nilai{font-weight:700;font-size:10.5px;fill:#f0fbff}.ims2-kurva .pil-nilai{fill:rgba(2,10,30,.82);stroke:rgba(125,211,252,.55);stroke-width:.8}
  .ims2-kurva .bantu{stroke:#7df9ff;stroke-width:1;stroke-dasharray:2 3;opacity:0;transition:opacity .15s}
  .ims2-kurva.aktif .bantu{opacity:.8}
  .ims2-kurva .sasaran{fill:transparent;cursor:pointer}
  .ims2-kurva.jalan .batang{animation:ims2Tumbuh .8s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--i) * (.7s / var(--n)))}
  .ims2-kurva.jalan .garis{animation:ims2Gambar 1.3s cubic-bezier(.65,0,.35,1) .5s forwards}
  .ims2-kurva.jalan .panah{animation:ims2Muncul .35s ease 1.75s forwards}
  .ims2-kurva.jalan .titik{animation:ims2Letup .45s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:calc(.6s + var(--i) * (1.2s / var(--n)))}
  .ims2-kurva.jalan .jaring circle{animation:ims2Kedap 3.2s ease-in-out infinite}
  .ims2-kurva.jalan .jaring circle:nth-child(3n){animation-delay:1s}.ims2-kurva.jalan .jaring circle:nth-child(3n+1){animation-delay:2s}
  @keyframes ims2Tumbuh{to{transform:scaleY(1)}}
  @keyframes ims2Gambar{to{stroke-dashoffset:0}}
  @keyframes ims2Muncul{to{opacity:1}}
  @keyframes ims2Letup{0%{opacity:0;transform:scale(.2)}100%{opacity:1;transform:scale(1)}}
  @keyframes ims2Kedap{0%,100%{opacity:.25}50%{opacity:.9}}
  .ims2-tip{position:absolute;z-index:2;pointer-events:none;min-width:130px;padding:7px 10px;border-radius:10px;background:rgba(3,15,40,.92);border:1px solid rgba(125,211,252,.45);box-shadow:0 0 18px rgba(56,189,248,.35);font-size:11.5px;color:#e0f2fe}
  .ims2-tip small{display:block;color:#7dd3fc;font-size:10px}.ims2-tip b{display:block;font-size:14px;font-variant-numeric:tabular-nums;color:#fff}
  .ims2-tip span{font-weight:700;font-size:11px}.ims2-tip span.naik{color:#86efac}.ims2-tip span.turun{color:#fca5a5}
  .ims2-tren-bln.kedip{animation:ims2Kedip 1.2s ease}
  @keyframes ims2Kedip{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 3px var(--accent-soft)}}
  @media (prefers-reduced-motion:reduce){.ims2-kurva .garis{stroke-dashoffset:0;animation:none!important}.ims2-kurva .batang{transform:none;animation:none!important}.ims2-kurva .titik,.ims2-kurva .panah{opacity:1;animation:none!important}.ims2-kurva .jaring circle{animation:none!important}}
  .ims2-lepas{display:inline-block;margin-left:4px;padding:0 6px;border-radius:99px;background:#f1f5f9;color:#64748b;font-size:9.5px;font-style:normal}
  .imr-tabel tr.ims2-baris-lepas td{color:var(--text-secondary)}
  @media (max-width:640px){
    .ims2-bilah{padding:8px}.ims2-bilah-judul{width:100%}.ims2-bilah input[type=month]{flex:1;min-width:0}
    .ims2-bilah .btn{flex:1 1 auto;justify-content:center;font-size:11.5px;padding:6px 8px}
    .ims2-tren-bln summary small{display:block;margin-top:2px}
    .ims2-tren-bln li{font-size:11.5px}
    .imr-ringkas>div{min-width:calc(50% - 5px);padding:8px 10px}.imr-ringkas b{font-size:15px}
    .ims2-legenda .ims2-chip{font-size:10px}
    .ims2-ambil-grid{grid-template-columns:1fr}
  }
  .ims2-tren-daftar{margin-bottom:10px}
  .ims2-tren-bln{border:1px solid var(--border-soft);border-radius:10px;padding:6px 10px;margin-bottom:6px}
  .ims2-tren-bln summary{cursor:pointer;font-size:12.5px}.ims2-tren-bln summary small{color:var(--text-secondary)}
  .ims2-tren-bln summary .naik{color:#15803d;font-weight:700}.ims2-tren-bln summary .turun{color:#b91c1c;font-weight:700}
  .ims2-tren-bln ul{list-style:none;padding:0;margin:6px 0 0}
  .ims2-tren-bln li{padding:4px 0;border-top:1px dashed var(--border-soft);font-size:12px}
  .ims2-tren-bln li span{font-weight:700;font-variant-numeric:tabular-nums}.ims2-tren-bln li.naik span{color:#15803d}.ims2-tren-bln li.turun span{color:#b91c1c}
  .ims2-tren-bln li small{display:block;color:var(--text-secondary);font-weight:400}.ims2-tren-bln li.info{color:var(--accent);font-weight:600}`;
  document.head.appendChild(s);
})();
