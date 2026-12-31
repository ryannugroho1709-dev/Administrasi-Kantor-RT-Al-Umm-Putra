// ============================================================
//  🧾 KEUANGAN PAKET A — Insentif Tutor (gaya Excel SD), SPP, Laporan Bulanan, Beban Yayasan (+ presentasi)
//  Akses: ruang Paket A — Admin utama, Admin Pendamping/Penyelenggara, Admin jenjang, Bendahara, Kepala PKBM.
//  Penyimpanan (kv per ruang, selalu DIGABUNG per entri, tidak ditimpa):
//    pka:pegawai            { id: data tetap pegawai (nama, jabatan, TMT, status, pokok, tunjangan, tarif per jam, guru_id) }
//    pka:insentif:YYYY-MM   { id: baris bulan itu (salinan data tetap + jam, sanksi, tambahan, keterangan) }
//    pka:aturan             { sanksi{tanpa,pribadi,sakit}, tarifJam, tarifAgama, tarifGanti, spp, kombel{snack,nasi}, honorBosp{tahun: Rp per bulan} }
//    pka:keu:YYYY-MM        { belumBayar:[siswaId], masukLain:{id:{ket,n}}, keluar:{id:{ket,qty,harga,kombel}} }
//    pka:tutorBosp:<tahun>  { id:{ nama } }  — nama tutor yang honornya dari BOSP (jumlah & nominal ikut Draft RKAS)
//    insentif:aturanPokok   { awal, naik, tiap } — kenaikan berkala gaji pokok per jenjang (SD: Rp 50.000 tiap 2 tahun)
//  Rumus baris (sama dengan Excel "INSENTIF NOVEMBER 26"): Pokok + Kinerja + Tunj. Jabatan + Transport + Kebersihan + Ekskul
//    + Lain − sanksi (tanpa ket/pribadi/sakit × tarif) + jam mengajar × tarif + jam agama × tarif + jam menggantikan × tarif.
// ============================================================
const PKA = { ym: null, tab: "insentif", peg: {}, bln: {}, atur: {}, keu: {}, tutor: {}, siswa: null, rkas: null, pokok: {}, cari: "" };
const PKA_ATURAN_BAWAAN = { sanksi: { tanpa: 30000, pribadi: 20000, sakit: 10000 }, tarifJam: 10000, tarifAgama: 8000, tarifGanti: 5000, spp: 200000, kombel: { snack: 0, nasi: 0 } };
const PKA_KELUAR_BAWAAN = [["Konsumsi dan makan siang asatidzah", true], ["Snack", true], ["Galon isi ulang serdik", false], ["Galon isi ulang asatidzah", false], ["Subsidi penitipan", false], ["PDAM", false]];
const PKA_STATUS = [["PTY", "Pegawai Tetap Yayasan", "#166534", "#dcfce7"], ["CPTY", "Calon Pegawai Tetap", "#1e3a8a", "#dbeafe"], ["Honorer", "Guru Honor", "#9a3412", "#ffedd5"], ["Lain", "Lainnya", "#475569", "#f1f5f9"]];
const _pkaRp = (n) => (Number(n) ? "Rp " + Math.round(Number(n)).toLocaleString("id-ID") : "–");
const _pkaN = (v) => Number(String(v ?? "").replace(/[^\d,-]/g, "").replace(",", ".")) || 0;
const _pkaId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _pkaYm = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const _pkaNamaBln = (ym) => { const [t, b] = ym.split("-").map(Number); return new Date(t, b - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" }); };
const _pkaStatus = (s) => { s = String(s || ""); return /honor/i.test(s) ? "Honorer" : /c\s*pty/i.test(s) ? "CPTY" : /pty|pyt/i.test(s) ? "PTY" : "Lain"; };
const _pkaNorm = (s) => String(s || "").toLowerCase().replace(/^(ust(h|adzah|adz)?\.?|usth\.?)\s*/i, "").replace(/,.*$/, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();

// ── akses ──
function pkaBoleh() {
  try {
    if (typeof STATE === "undefined" || STATE.ruang !== "A") return false;
    return !!((typeof bspPenyusunInti === "function" && bspPenyusunInti()) || (typeof bspAdminJenjang === "function" && bspAdminJenjang("pka")) ||
      (typeof bspBendaharaJenjang === "function" && bspBendaharaJenjang()) || (typeof rkKepalaPkbm === "function" && rkKepalaPkbm()));
  } catch (e) { return false; }
}
if (typeof daftarFiturAdminKedua === "function") daftarFiturAdminKedua("pka", "🧾", "Keuangan Paket A");

// ── rumus ──
function pkaSanksi(r) { const s = PKA.atur.sanksi || {}; return (r.sTanpa || 0) * (s.tanpa || 0) + (r.sPribadi || 0) * (s.pribadi || 0) + (r.sSakit || 0) * (s.sakit || 0); }
function pkaTotal(r) {
  return (r.pokok || 0) + (r.kinerja || 0) + (r.tunjJab || 0) + (r.transport || 0) + (r.bersih || 0) + (r.ekskul || 0) + (r.lain || 0) - pkaSanksi(r)
    + (r.jam || 0) * (r.tarifJam || 0) + (r.jamAgama || 0) * (r.tarifAgama || 0) + (r.jamGanti || 0) * (r.tarifGanti || 0);
}
const PKA_TETAP = ["nama", "jab", "tmt", "status", "pokok", "kinerja", "jabTambah", "jabRinci", "tunjJab", "transport", "bersih", "ekskul", "tarifJam", "tarifAgama", "tarifGanti", "guru_id", "urut", "aktif"];

// kenaikan berkala gaji pokok (aturan per jenjang)
function pkaKenaikan(r, ym) {
  const A = PKA.pokok || {}; if (!A.naik || !A.tiap || !r.tmt || _pkaStatus(r.status) === "Honorer") return null;
  const t = new Date(r.tmt + "T00:00:00"); if (isNaN(t)) return null;
  const [y, m] = ym.split("-").map(Number); let th = y - t.getFullYear() - (m - 1 < t.getMonth() ? 1 : 0); th = Math.max(0, th);
  const kali = Math.floor(th / A.tiap), berikut = new Date(t); berikut.setFullYear(t.getFullYear() + (kali + 1) * A.tiap);
  const bulanIni = th >= A.tiap && th % A.tiap === 0 && t.getMonth() === m - 1;
  return { th, kali, berikut, bulanIni, naik: A.naik };
}

// ── muat data ──
async function pkaMuat(ym) {
  const kv = async (k, d) => { try { return (await _kvAmbil(k, d)) || d; } catch (e) { return d; } };
  const th = ym.slice(0, 4);
  const [peg, bln, atur, keu, tutor, pokok] = await Promise.all([kv("pka:pegawai", {}), kv("pka:insentif:" + ym, {}), kv("pka:aturan", {}), kv("pka:keu:" + ym, {}), kv("pka:tutorBosp:" + th, {}), kv("insentif:aturanPokok", {})]);
  PKA.peg = peg; PKA.bln = bln; PKA.keu = keu; PKA.tutor = tutor;
  PKA.atur = { ...PKA_ATURAN_BAWAAN, ...atur, sanksi: { ...PKA_ATURAN_BAWAAN.sanksi, ...(atur.sanksi || {}) }, kombel: { ...PKA_ATURAN_BAWAAN.kombel, ...(atur.kombel || {}) } };
  PKA.pokok = { naik: 50000, tiap: 2, ...pokok };
  // bulan baru: salin dari data tetap (disimpan supaya bulan ini punya catatan sendiri)
  const aktif = Object.entries(peg).filter(([, p]) => p && p.aktif !== false);
  if (!Object.keys(bln).length && aktif.length && pkaBoleh()) {
    const baru = {}; aktif.forEach(([id, p]) => (baru[id] = _pkaDariTetap(p)));
    PKA.bln = baru; try { await _kvGabung("pka:insentif:" + ym, baru); } catch (e) { console.warn(e); }
  }
}
function _pkaDariTetap(p) {
  const r = {}; PKA_TETAP.forEach((k) => { if (p[k] != null) r[k] = p[k]; });
  return { ...r, jam: 0, jamAgama: 0, jamGanti: 0, sTanpa: 0, sPribadi: 0, sSakit: 0, lain: 0, ket: "" };
}
async function pkaSimpanBaris(id, baris) { PKA.bln[id] = baris; await _kvGabung("pka:insentif:" + PKA.ym, { [id]: baris }); }
async function pkaSimpanTetap(id, data) { PKA.peg[id] = { ...(PKA.peg[id] || {}), ...data }; await _kvGabung("pka:pegawai", { [id]: PKA.peg[id] }); }
async function pkaSimpanKeu(potongan) { PKA.keu = { ...PKA.keu, ...potongan }; await _kvGabung("pka:keu:" + PKA.ym, potongan); }

// ── layar utama ──
async function pkaBuka(tab) {
  if (!pkaBoleh()) { toast("Keuangan Paket A: khusus Admin, Bendahara, Penyelenggara, dan Kepala PKBM di ruang Paket A", "err"); return; }
  PKA.ym = PKA.ym || _pkaYm(); if (tab) PKA.tab = tab;
  // di halaman Insentif Guru (ruang Paket A) tampil menyatu; selain itu sebagai layar penuh
  const semat = document.getElementById("pka-sematan");
  if (semat && semat.offsetParent !== null) {
    PKA.mode = "guru";
    if (!semat.querySelector("#pka-isi")) semat.innerHTML = `<div class="pka-kepala semat"><b>🧾 Insentif Tutor & Keuangan Paket A</b><input type="month" id="pka-bulan" class="input" onchange="PKA.ym=this.value;pkaGambar(true)"></div>
      <div class="pka-tab" id="pka-tab"></div><div class="pka-isi" id="pka-isi"></div>`;
    qs("pka-bulan").value = PKA.ym;
    await pkaGambar(true); return;
  }
  PKA.mode = "semua";
  let el = document.getElementById("pka-layar");
  if (!el) {
    el = document.createElement("div"); el.id = "pka-layar";
    el.innerHTML = `<div class="pka-kepala"><b>🧾 Keuangan Paket A</b><input type="month" id="pka-bulan" class="input" onchange="PKA.ym=this.value;pkaGambar(true)"><button class="pka-tutup" onclick="pkaTutup()" title="Tutup">✕</button></div>
      <div class="pka-tab" id="pka-tab"></div><div class="pka-isi" id="pka-isi"></div>`;
    document.body.appendChild(el);
  }
  qs("pka-bulan").value = PKA.ym;
  await pkaGambar(true);
}
function pkaTutup() { document.getElementById("pka-layar")?.remove(); }
async function pkaGambar(muat) {
  const isi = qs("pka-isi"); if (!isi) return;
  if (muat) { isi.innerHTML = loadingHTML(); try { await pkaMuat(PKA.ym); } catch (e) { isi.innerHTML = `<div class="card empty-state">Gagal memuat: ${escapeHtml(e.message || e)}</div>`; return; } }
  // Paket A punya dua menu keuangan: Insentif Guru (tabel, SPP, pengaturan) dan Insentif & Yayasan (src/paketa-gabungan.js)
  const T = PKA.mode === "gab" ? [["ringkas", "📊 " + t("pkgTabRingkas")], ["laporan", "📒 " + t("pkgTabUang")], ["yayasan", "🏛️ " + t("pkgTabTren")]]
    : PKA.mode === "guru" ? [["insentif", "💵 Insentif Tutor"], ["slip", "🧾 " + t("pksTab")], ["spp", "🎓 SPP"], ["atur", "⚙️ Pengaturan"]]
    : [["insentif", "💵 Insentif Tutor"], ["slip", "🧾 " + t("pksTab")], ["spp", "🎓 SPP"], ["laporan", "📒 Laporan Bulanan"], ["yayasan", "🏛️ Beban Yayasan"], ["atur", "⚙️ Pengaturan"]];
  if (!T.some(([k]) => k === PKA.tab)) PKA.tab = T[0][0];
  qs("pka-tab").innerHTML = T.map(([k, l]) => `<button class="${PKA.tab === k ? "on" : ""}" onclick="PKA.tab='${k}';pkaGambar()">${l}</button>`).join("");
  if (PKA.tab === "insentif") isi.innerHTML = pkaHtmlInsentif();
  else if (PKA.tab === "slip") { if (!isi.innerHTML.trim()) isi.innerHTML = loadingHTML(); isi.setAttribute("aria-busy", "true"); const h = await pksHtmlDaftar(); isi.removeAttribute("aria-busy"); isi.innerHTML = h; }
  else if (PKA.tab === "spp") isi.innerHTML = await pkaHtmlSpp();
  else if (PKA.tab === "laporan") isi.innerHTML = await pkaHtmlLaporan();
  else if (PKA.tab === "ringkas") isi.innerHTML = await pkgHtmlRingkas();
  else if (PKA.tab === "yayasan") { isi.innerHTML = loadingHTML(); isi.innerHTML = await pkaHtmlYayasan(); if (qs("ims2-kurva")) ims2KurvaHidup(); }
  else isi.innerHTML = pkaHtmlAtur();
}

// ════════════ 💵 INSENTIF TUTOR ════════════
function pkaBarisUrut() {
  return Object.entries(PKA.bln).filter(([, r]) => r && r.aktif !== false).map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => PKA_STATUS.findIndex((s) => s[0] === _pkaStatus(a.status)) - PKA_STATUS.findIndex((s) => s[0] === _pkaStatus(b.status)) || (a.urut ?? 999) - (b.urut ?? 999) || String(a.nama).localeCompare(String(b.nama), "id"));
}
function pkaHtmlInsentif() {
  const rows = pkaBarisUrut(), q = _pkaNorm(PKA.cari);
  const tampil = q ? rows.filter((r) => _pkaNorm(r.nama).includes(q) || String(r.jab || "").toLowerCase().includes(q)) : rows;
  const tot = { pokok: 0, kinerja: 0, tunjJab: 0, transport: 0, bersih: 0, ekskul: 0, sanksi: 0, ajar: 0, agama: 0, ganti: 0, total: 0, lain: 0 };
  const naikIni = rows.filter((r) => pkaKenaikan(r, PKA.ym)?.bulanIni);
  let no = 0, grup = "";
  const baris = tampil.map((r) => {
    const st = _pkaStatus(r.status), S = PKA_STATUS.find((s) => s[0] === st), sanksi = pkaSanksi(r), total = pkaTotal(r), kn = pkaKenaikan(r, PKA.ym);
    const ajar = (r.jam || 0) * (r.tarifJam || 0), agama = (r.jamAgama || 0) * (r.tarifAgama || 0), ganti = (r.jamGanti || 0) * (r.tarifGanti || 0);
    Object.entries({ pokok: r.pokok, kinerja: r.kinerja, tunjJab: r.tunjJab, transport: r.transport, bersih: r.bersih, ekskul: r.ekskul, sanksi, ajar, agama, ganti, total, lain: r.lain }).forEach(([k, v]) => (tot[k] += Number(v) || 0));
    const kepala = st !== grup ? ((grup = st), `<tr class="pka-grup"><td colspan="15" style="--w:${S[2]};--b:${S[3]}"><span>${S[0]}</span> ${S[1]}</td></tr>`) : "";
    const jamSel = (j, t) => (j ? `<b>${_pkaRp(j * t)}</b><small>${j} jam × ${(t / 1000).toLocaleString("id-ID")}rb</small>` : "–");
    return kepala + `<tr onclick="pkaEditBaris('${r.id}')" class="${total ? "" : "pka-nol"}">
      <td class="no">${++no}</td>
      <td class="nm"><b>${escapeHtml(r.nama || "-")}</b><small>${escapeHtml(r.jab || "")}</small>${kn?.bulanIni ? `<span class="pka-naik">🎉 pokok naik +${(kn.naik / 1000)}rb bulan ini</span>` : ""}${r.ket ? `<small class="ket">📝 ${escapeHtml(r.ket)}</small>` : ""}</td>
      <td>${r.tmt ? new Date(r.tmt + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "–"}</td>
      <td class="a">${_pkaRp(r.pokok)}</td><td class="a">${_pkaRp(r.kinerja)}</td>
      <td class="a">${r.tunjJab ? `<b>${_pkaRp(r.tunjJab)}</b>` : "–"}${r.jabTambah ? `<small>${escapeHtml(r.jabTambah)}</small>` : ""}</td>
      <td class="a">${_pkaRp(r.transport)}</td><td class="a">${_pkaRp((r.bersih || 0))}</td><td class="a">${_pkaRp(r.ekskul)}</td>
      <td class="a merah">${sanksi ? `−${_pkaRp(sanksi)}<small>${[r.sTanpa ? r.sTanpa + " TK" : "", r.sPribadi ? r.sPribadi + " izin" : "", r.sSakit ? r.sSakit + " sakit" : ""].filter(Boolean).join(" · ")}</small>` : "–"}</td>
      <td class="a">${jamSel(r.jam, r.tarifJam)}</td><td class="a">${jamSel(r.jamAgama, r.tarifAgama)}</td><td class="a">${jamSel(r.jamGanti, r.tarifGanti)}</td>
      <td class="a">${r.lain ? _pkaRp(r.lain) : "–"}</td>
      <td class="a tot">${_pkaRp(total)}</td></tr>`;
  }).join("");
  return `<div class="pka-alat">
      <input class="input" placeholder="🔍 Cari nama / jabatan" value="${escapeHtml(PKA.cari)}" oninput="PKA.cari=this.value;clearTimeout(PKA._c);PKA._c=setTimeout(()=>{const p=this.selectionStart;pkaGambar();const i=document.querySelector('.pka-alat input');if(i){i.focus();i.setSelectionRange(p,p);}},250)">
      <button class="btn btn-sm btn-accent" onclick="pkaEditBaris()">＋ Tambah Pegawai</button>
      <label class="btn btn-sm btn-outline">📥 Impor Excel<input type="file" accept=".xlsx,.xls" hidden onchange="pkaImpor(this)"></label>
      <button class="btn btn-sm btn-outline" onclick="pkaAmbilAplikasi()" title="Jam mengajar dari Insentif & JP, izin/sakit dari pengajuan guru">🔄 Ambil Jam & Absen</button>
      <button class="btn btn-sm btn-outline" onclick="pkaEkspor()">📤 Ekspor Excel</button>
    </div>
    ${naikIni.length ? `<div class="pka-pita">🎉 <b>${naikIni.length} orang</b> genap ${PKA.pokok.tiap} tahun bulan ini: ${naikIni.map((r) => escapeHtml(r.nama)).join(", ")} — gaji pokok naik Rp ${PKA.pokok.naik.toLocaleString("id-ID")}. <button class="btn btn-sm btn-accent" onclick="pkaTerapkanNaik()">Terapkan</button></div>` : ""}
    <div class="pka-ringkas">
      <div><small>Penerima</small><b>${rows.filter((r) => pkaTotal(r)).length} orang</b></div>
      <div><small>Total ${_pkaNamaBln(PKA.ym)}</small><b>${_pkaRp(tot.total)}</b></div>
      <div><small>Pokok + Kinerja</small><b>${_pkaRp(tot.pokok + tot.kinerja)}</b></div>
      <div><small>Honor Jam</small><b>${_pkaRp(tot.ajar + tot.agama + tot.ganti)}</b></div>
      <div><small>Tunjangan Lain</small><b>${_pkaRp(tot.tunjJab + tot.transport + tot.bersih + tot.ekskul + tot.lain)}</b></div>
      <div><small>Sanksi</small><b class="merah">${tot.sanksi ? "−" + _pkaRp(tot.sanksi) : "–"}</b></div>
    </div>
    ${rows.length ? `<div class="card pka-kartu"><table class="pka-tabel"><thead><tr><th>No</th><th>Nama / Jabatan</th><th>TMT</th><th>Pokok</th><th>Kinerja</th><th>Tunj. Jabatan</th><th>Transport</th><th>Kebersihan</th><th>Ekskul</th><th>Sanksi</th><th>Mengajar</th><th>Mapel Agama</th><th>Menggantikan</th><th>Lain</th><th>Total</th></tr></thead>
      <tbody>${baris}</tbody>
      <tfoot><tr><td colspan="3">JUMLAH</td><td>${_pkaRp(tot.pokok)}</td><td>${_pkaRp(tot.kinerja)}</td><td>${_pkaRp(tot.tunjJab)}</td><td>${_pkaRp(tot.transport)}</td><td>${_pkaRp(tot.bersih)}</td><td>${_pkaRp(tot.ekskul)}</td><td>${tot.sanksi ? "−" + _pkaRp(tot.sanksi) : "–"}</td><td>${_pkaRp(tot.ajar)}</td><td>${_pkaRp(tot.agama)}</td><td>${_pkaRp(tot.ganti)}</td><td>${_pkaRp(tot.lain)}</td><td>${_pkaRp(tot.total)}</td></tr></tfoot></table></div>`
      : `<div class="card empty-state">Belum ada data pegawai. Tekan <b>📥 Impor Excel</b> (format seperti "INSENTIF NOVEMBER 26") atau <b>＋ Tambah Pegawai</b>.</div>`}
    <div class="pka-kaki">Ketuk baris untuk mengubah. Perubahan nilai jam/sanksi hanya untuk ${_pkaNamaBln(PKA.ym)}; data tetap (pokok, tunjangan, tarif) bisa ikut disimpan untuk bulan-bulan berikutnya.</div>`;
}
function pkaEditBaris(id) {
  const baru = !id, r = id ? { ...PKA.bln[id] } : { status: "PTY", tarifJam: PKA.atur.tarifJam, tarifAgama: PKA.atur.tarifAgama, tarifGanti: PKA.atur.tarifGanti };
  const f = (k, l, tipe = "rp") => `<label class="pka-f"><span>${l}</span><input class="input" ${tipe === "teks" ? "" : 'inputmode="numeric"'} id="pka-f-${k}" value="${tipe === "teks" ? escapeHtml(r[k] ?? "") : r[k] ? (tipe === "rp" ? Number(r[k]).toLocaleString("id-ID") : r[k]) : ""}" ${tipe === "rp" ? `oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')"` : ""}></label>`;
  const guru = (LOOKUP.guruAll || []).slice().sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  const kn = pkaKenaikan(r, PKA.ym);
  openModal(`<h3>${baru ? "＋ Tambah Pegawai" : "✏️ " + escapeHtml(r.nama || "")}</h3>
    <div class="pka-sub">${_pkaNamaBln(PKA.ym)}${kn ? ` · masa kerja ${kn.th} tahun · naik pokok berikutnya ${kn.berikut.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}` : ""}</div>
    <div class="pka-grid">
      ${f("nama", "Nama", "teks")}${f("jab", "Jabatan / Tugas", "teks")}
      <label class="pka-f"><span>TMT</span><input type="date" class="input" id="pka-f-tmt" value="${r.tmt || ""}"></label>
      <label class="pka-f"><span>Status</span><select class="input" id="pka-f-status">${["PTY", "CPTY", "Guru Honor Sekolah"].map((s) => `<option ${_pkaStatus(r.status) === _pkaStatus(s) ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label class="pka-f"><span>Akun guru di aplikasi</span><select class="input" id="pka-f-guru_id"><option value="">— belum ditautkan —</option>${guru.map((g) => `<option value="${g.id}" ${g.id === r.guru_id ? "selected" : ""}>${escapeHtml(g.nama)}</option>`).join("")}</select></label>
    </div>
    <div class="pka-bag">Gaji & Tunjangan (per bulan)</div>
    <div class="pka-grid">${f("pokok", "Pokok (TMT)")}${f("kinerja", "Tunj. Kinerja")}${f("jabTambah", "Jabatan Tambahan", "teks")}${f("tunjJab", "Tunj. Jabatan")}${f("transport", "Transport")}${f("bersih", "Tambahan Kebersihan")}${f("ekskul", "Tambahan Ekskul")}${f("lain", "Tambahan Lain (bulan ini)")}</div>
    <div class="pka-bag">Rincian Tunjangan per Jabatan</div>
    <div class="pka-sub">Satu baris untuk satu jabatan. Jumlahnya otomatis menjadi Tunj. Jabatan, dan tampil rinci di laporan untuk yayasan.</div>
    <div id="pka-jr-daftar">${pkaJrAwal(r).map(pkaJrBaris).join("")}</div>
    <button type="button" class="btn btn-ghost btn-sm" onclick="pkaJrTambah()">＋ Tambah jabatan</button>
    <div class="pka-bag">Honor per Jam</div>
    <div class="pka-grid">${f("jam", "Jam Mengajar", "n")}${f("tarifJam", "Tarif / jam")}${f("jamAgama", "Jam Mapel Agama", "n")}${f("tarifAgama", "Tarif / jam")}${f("jamGanti", "Jam Menggantikan", "n")}${f("tarifGanti", "Tarif / jam")}</div>
    <div class="pka-bag">Sanksi Administrasi (hari)</div>
    <div class="pka-grid">${f("sTanpa", `Tanpa Keterangan (−${(PKA.atur.sanksi.tanpa / 1000)}rb)`, "n")}${f("sPribadi", `Izin Pribadi (−${(PKA.atur.sanksi.pribadi / 1000)}rb)`, "n")}${f("sSakit", `Sakit (−${(PKA.atur.sanksi.sakit / 1000)}rb)`, "n")}</div>
    ${f("ket", "Keterangan", "teks")}
    <label class="pka-cek"><input type="checkbox" id="pka-f-tetap" checked> Simpan juga data tetap (nama, jabatan, pokok, tunjangan, tarif) untuk bulan-bulan berikutnya</label>
    <div class="pka-tombol">${!baru ? `<button class="btn btn-outline" style="color:var(--bad)" onclick="pkaHapusBaris('${id}')">🗑️ Nonaktifkan</button>` : ""}<button class="btn btn-accent" style="flex:1" onclick="pkaSimpanForm('${id || ""}')">💾 Simpan</button></div>`, { lebar: true });
}
// ── rincian tunjangan per jabatan: satu baris satu jabatan ──
function pkaJrPecah(teks) { return String(teks || "").split(/\s*[,/;]\s*/).map((s) => s.trim()).filter(Boolean); }
function pkaJrAwal(r) {
  if (Array.isArray(r.jabRinci) && r.jabRinci.length) return r.jabRinci;
  const p = pkaJrPecah(r.jabTambah);
  return p.length === 1 ? [{ j: p[0], n: r.tunjJab || 0 }] : p.map((j) => ({ j, n: 0 }));
}
function pkaJrBaris(x) {
  return `<div class="pka-jr"><input class="input" placeholder="Nama jabatan" aria-label="Nama jabatan" value="${escapeHtml(x.j || "")}" oninput="pkaJrHitung()"><input class="input" inputmode="numeric" placeholder="Nominal" aria-label="Nominal" value="${x.n ? Number(x.n).toLocaleString("id-ID") : ""}" oninput="this.value=this.value.replace(/[^0-9]/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.');pkaJrHitung()"><button type="button" class="btn btn-ghost btn-sm" aria-label="Hapus jabatan" onclick="this.parentNode.remove();pkaJrHitung()">✕</button></div>`;
}
function pkaJrTambah() { const d = qs("pka-jr-daftar"); if (!d) return; d.insertAdjacentHTML("beforeend", pkaJrBaris({ j: "", n: 0 })); d.lastElementChild.querySelector("input").focus(); }
function pkaJrAmbil() {
  const d = qs("pka-jr-daftar"); if (!d) return null;
  return [...d.querySelectorAll(".pka-jr")].map((b) => { const i = b.querySelectorAll("input"); return { j: i[0].value.trim(), n: _pkaN(i[1].value) }; }).filter((x) => x.j);
}
function pkaJrHitung() {
  const jr = pkaJrAmbil() || [], s = jr.reduce((a, x) => a + x.n, 0), el = qs("pka-f-tunjJab"), tj = qs("pka-f-jabTambah");
  if (el && jr.length && jr.every((x) => x.n)) el.value = s ? s.toLocaleString("id-ID") : "";
  if (tj && jr.length) tj.value = jr.map((x) => x.j).join(", ");
}
async function pkaSimpanForm(id) {
  const ambil = (k, tipe) => { const el = qs("pka-f-" + k); if (!el) return undefined; return tipe === "teks" ? el.value.trim() : _pkaN(el.value); };
  const teks = ["nama", "jab", "jabTambah", "ket", "tmt", "status", "guru_id"];
  const nilai = {}; ["nama", "jab", "tmt", "status", "guru_id", "pokok", "kinerja", "jabTambah", "tunjJab", "transport", "bersih", "ekskul", "lain", "jam", "tarifJam", "jamAgama", "tarifAgama", "jamGanti", "tarifGanti", "sTanpa", "sPribadi", "sSakit", "ket"]
    .forEach((k) => (nilai[k] = ambil(k, teks.includes(k) ? "teks" : "n")));
  const jr = pkaJrAmbil(); if (jr) { nilai.jabRinci = jr; if (jr.length && jr.every((x) => x.n)) nilai.tunjJab = jr.reduce((s, x) => s + x.n, 0); if (jr.length) nilai.jabTambah = jr.map((x) => x.j).join(", "); }
  if (!nilai.nama) { toast("Nama wajib diisi", "err"); return; }
  id = id || _pkaId();
  const baris = { ...(PKA.bln[id] || {}), ...nilai, aktif: true };
  try {
    setGlobalLoading(true, "Menyimpan…");
    await pkaSimpanBaris(id, baris);
    if (qs("pka-f-tetap")?.checked) { const t = {}; PKA_TETAP.forEach((k) => { if (baris[k] !== undefined) t[k] = baris[k]; }); await pkaSimpanTetap(id, t); }
    closeModal(); toast("✓ Tersimpan", "ok"); pkaGambar();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); } finally { setGlobalLoading(false); }
}
async function pkaHapusBaris(id) {
  const r = PKA.bln[id]; if (!r) return;
  if (!(await konfirmasiTema(`Nonaktifkan ${r.nama}?\n\nTidak muncul lagi mulai ${_pkaNamaBln(PKA.ym)}. Data bulan-bulan sebelumnya tetap.`, { ikon: "🗑️", judul: "Nonaktifkan Pegawai", teksYa: "Nonaktifkan" }))) return;
  try { await pkaSimpanBaris(id, { ...r, aktif: false }); await pkaSimpanTetap(id, { aktif: false }); closeModal(); pkaGambar(); } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function pkaTerapkanNaik() {
  const daftar = pkaBarisUrut().filter((r) => pkaKenaikan(r, PKA.ym)?.bulanIni), naik = PKA.pokok.naik;
  if (!(await konfirmasiTema(`Naikkan gaji pokok Rp ${naik.toLocaleString("id-ID")} untuk:\n\n${daftar.map((r) => `• ${r.nama}: ${_pkaRp(r.pokok)} → ${_pkaRp((r.pokok || 0) + naik)}`).join("\n")}`, { ikon: "📈", judul: "Kenaikan Berkala", teksYa: "Terapkan" }))) return;
  try {
    setGlobalLoading(true, "Menerapkan…");
    for (const r of daftar) { const { id, ...b } = r; const pokok = (b.pokok || 0) + naik; await pkaSimpanBaris(id, { ...b, pokok, ket: [b.ket, `Naik pokok +${naik / 1000}rb`].filter(Boolean).join(" · ") }); await pkaSimpanTetap(id, { pokok }); }
    toast("✓ Kenaikan diterapkan", "ok"); pkaGambar();
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); } finally { setGlobalLoading(false); }
}

// ── 📥 Impor Excel (format "INSENTIF NOVEMBER 26"): dicocokkan dulu total per orang dengan kolom Total Honor ──
function _pkaTanggal(v) {
  if (v == null || v === "") return "";
  if (typeof v === "number" && typeof XLSX !== "undefined") { const d = XLSX.SSF.parse_date_code(v); if (d) return `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`; }
  const B = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
  const m = String(v).toLowerCase().replace("nopember", "november").match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/); if (!m) return "";
  const b = B.indexOf(m[2]); return b < 0 ? "" : `${m[3]}-${String(b + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
async function pkaImpor(input) {
  const file = input.files?.[0]; input.value = ""; if (!file) return;
  if (typeof XLSX === "undefined") { toast("Pembaca Excel belum termuat, coba lagi", "err"); return; }
  try {
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" }), sh = wb.Sheets[wb.SheetNames[0]];
    const A = XLSX.utils.sheet_to_json(sh, { header: 1, raw: true, defval: "" });
    // angka di Excel bisa berupa teks "Rp 1,800,000" / "Rp 1.800.000" / "Rp -" → ambil digitnya saja (tanpa desimal)
    const n = (v) => (typeof v === "number" ? v : Number(String(v ?? "").replace(/[^\d-]/g, "").replace(/(?!^)-/g, "")) || 0), hasil = [];
    for (let i = 4; i < A.length; i++) {
      const c = A[i]; if (/jumlah/i.test(String(c[4] || ""))) break;
      const nama = String(c[1] || "").trim(); if (!nama) continue;
      const jam = n(c[18]), jamAgama = n(c[20]), jamGanti = n(c[22]);
      const r = { nama, jab: String(c[2] || "").trim(), tmt: _pkaTanggal(c[3]), status: String(c[4] || "").trim(), pokok: n(c[5]), kinerja: n(c[6]), jabTambah: String(c[7] || "").trim(), tunjJab: n(c[8]),
        transport: n(c[9]), bersih: n(c[10]), ekskul: n(c[11]), sTanpa: n(c[12]), sPribadi: n(c[14]), sSakit: n(c[16]),
        jam, tarifJam: jam ? Math.round(n(c[19]) / jam) : PKA.atur.tarifJam, jamAgama, tarifAgama: jamAgama ? Math.round(n(c[21]) / jamAgama) : PKA.atur.tarifAgama,
        jamGanti, tarifGanti: jamGanti ? Math.round(n(c[23]) / jamGanti) : PKA.atur.tarifGanti, lain: 0, ket: String(c[25] || "").trim(), urut: hasil.length, aktif: true };
      // sanksi di Excel ditulis sebagai nominal: bila jumlah hari kosong, hitung dari nominal
      if (!r.sTanpa && n(c[13])) r.sTanpa = Math.round(n(c[13]) / PKA.atur.sanksi.tanpa);
      if (!r.sPribadi && n(c[15])) r.sPribadi = Math.round(n(c[15]) / PKA.atur.sanksi.pribadi);
      if (!r.sSakit && n(c[17])) r.sSakit = Math.round(n(c[17]) / PKA.atur.sanksi.sakit);
      hasil.push({ r, excel: n(c[24]), hitung: pkaTotal(r) });
    }
    if (!hasil.length) { toast("Tidak ada baris pegawai yang terbaca", "err"); return; }
    PKA._impor = hasil;
    const beda = hasil.filter((h) => Math.round(h.excel) !== Math.round(h.hitung)), totE = hasil.reduce((s, h) => s + h.excel, 0), totH = hasil.reduce((s, h) => s + h.hitung, 0);
    const guru = LOOKUP.guruAll || [];
    hasil.forEach((h) => { const nm = _pkaNorm(h.r.nama), g = guru.find((x) => _pkaNorm(x.nama) === nm) || guru.find((x) => { const a = _pkaNorm(x.nama).split(" "), b = nm.split(" "); return b.length && b.filter((w) => w.length > 2 && a.includes(w)).length >= Math.min(2, b.filter((w) => w.length > 2).length); }); if (g) h.r.guru_id = g.id; });
    openModal(`<h3>📥 Impor Insentif dari Excel</h3>
      <div class="pka-sub">${escapeHtml(file.name)} → <b>${_pkaNamaBln(PKA.ym)}</b> · ${hasil.length} pegawai · ${hasil.filter((h) => h.r.guru_id).length} tertaut ke akun guru</div>
      <div class="pka-cocok ${beda.length ? "beda" : "ok"}">${beda.length ? `⚠️ <b>${beda.length} baris</b> berbeda dengan kolom Total Honor di Excel:` : "✅ Semua total per orang <b>cocok</b> dengan kolom Total Honor di Excel."}
        <br>Total Excel <b>${_pkaRp(totE)}</b> · Total hitungan aplikasi <b>${_pkaRp(totH)}</b></div>
      ${beda.length ? `<div class="pka-beda">${beda.map((h) => `<div>${escapeHtml(h.r.nama)}: Excel ${_pkaRp(h.excel)} · aplikasi ${_pkaRp(h.hitung)}</div>`).join("")}</div>` : ""}
      <div class="pka-sub" style="margin-top:8px">Data tetap pegawai (nama, jabatan, pokok, tunjangan, tarif) ikut disimpan untuk bulan-bulan berikutnya. Pegawai yang namanya sama akan diperbarui, bukan dibuat dobel.</div>
      <div class="pka-tombol"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" ${beda.length ? "disabled" : ""} onclick="pkaSimpanImpor()">${beda.length ? "Perbaiki dulu baris yang berbeda" : "💾 Simpan " + hasil.length + " Pegawai"}</button></div>`, { lebar: true });
  } catch (e) { console.error(e); toast("Gagal membaca Excel: " + (e.message || e), "err"); }
}
async function pkaSimpanImpor() {
  const hasil = PKA._impor || []; if (!hasil.length) return;
  try {
    setGlobalLoading(true, "Menyimpan impor…");
    const byNama = new Map(Object.entries(PKA.peg).map(([id, p]) => [_pkaNorm(p.nama), id]));
    const bln = {}, peg = {};
    hasil.forEach(({ r }) => { const id = byNama.get(_pkaNorm(r.nama)) || _pkaId(); bln[id] = r; const t = {}; PKA_TETAP.forEach((k) => { if (r[k] !== undefined) t[k] = r[k]; }); peg[id] = { ...(PKA.peg[id] || {}), ...t }; });
    await _kvGabung("pka:pegawai", peg); await _kvGabung("pka:insentif:" + PKA.ym, bln);
    closeModal(); toast(`✓ ${hasil.length} pegawai diimpor ke ${_pkaNamaBln(PKA.ym)}`, "ok"); pkaGambar(true);
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); } finally { setGlobalLoading(false); }
}

// ── 🔄 Ambil jam mengajar (Insentif & JP) dan izin/sakit (pengajuan guru) dari aplikasi ──
async function pkaAmbilAplikasi() {
  const [t, b] = PKA.ym.split("-").map(Number), awal = `${PKA.ym}-01`, akhir = new Date(t, b, 0).toISOString().slice(0, 10);
  try {
    setGlobalLoading(true, "Mengambil data…");
    const [slip, izin] = await Promise.all([
      supa.from("slip_gaji").select("guru_id,jumlah_jp").eq("bulan", b).eq("tahun", t),
      supa.from("pengajuan_izin_sakit").select("guru_id,tanggal,jenis,status_verifikasi").gte("tanggal", awal).lte("tanggal", akhir),
    ]);
    const jp = new Map((slip.data || []).map((x) => [x.guru_id, Number(x.jumlah_jp) || 0]));
    const hari = {}; (izin.data || []).filter((x) => x.status_verifikasi !== "ditolak").forEach((x) => { const k = x.guru_id + "|" + (/sakit/i.test(x.jenis) ? "sakit" : "izin"); (hari[k] = hari[k] || new Set()).add(x.tanggal); });
    const ubah = []; let adaJp = 0;
    pkaBarisUrut().forEach((r) => {
      if (!r.guru_id) return;
      const j = jp.get(r.guru_id) || 0, iz = hari[r.guru_id + "|izin"]?.size || 0, sk = hari[r.guru_id + "|sakit"]?.size || 0;
      if (j) adaJp++;
      const baru = { jam: j || r.jam || 0, sPribadi: iz, sSakit: sk };
      if (baru.jam !== (r.jam || 0) || iz !== (r.sPribadi || 0) || sk !== (r.sSakit || 0)) ubah.push({ r, baru });
    });
    setGlobalLoading(false);
    if (!ubah.length) { toast(`Tidak ada perubahan${adaJp ? "" : " · JP Paket A di Insentif & JP bulan ini masih 0"}`, "info"); return; }
    PKA._ambil = ubah;
    openModal(`<h3>🔄 Ambil Jam & Absen dari Aplikasi</h3><div class="pka-sub">${_pkaNamaBln(PKA.ym)} · hanya pegawai yang sudah ditautkan ke akun guru</div>
      <div class="pka-beda">${ubah.map(({ r, baru }) => `<div><b>${escapeHtml(r.nama)}</b>: jam ${r.jam || 0} → ${baru.jam} · izin ${r.sPribadi || 0} → ${baru.sPribadi} · sakit ${r.sSakit || 0} → ${baru.sSakit}</div>`).join("")}</div>
      <div class="pka-sub">Tanpa keterangan tetap diisi manual. Jam mengajar yang di aplikasi 0 tidak menimpa isian manual.</div>
      <div class="pka-tombol"><button class="btn btn-outline" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:1" onclick="pkaTerapkanAmbil()">Terapkan ${ubah.length} Perubahan</button></div>`, { lebar: true });
  } catch (e) { setGlobalLoading(false); toast("Gagal: " + (e.message || e), "err"); }
}
async function pkaTerapkanAmbil() {
  try { setGlobalLoading(true, "Menyimpan…"); for (const { r, baru } of PKA._ambil || []) { const { id, ...b } = r; await pkaSimpanBaris(id, { ...b, ...baru }); } closeModal(); pkaGambar(); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); } finally { setGlobalLoading(false); }
}
function pkaEkspor() {
  if (typeof XLSX === "undefined") { toast("Pembaca Excel belum termuat", "err"); return; }
  const rows = pkaBarisUrut().map((r, i) => ({ No: i + 1, "Nama Asatidzah": r.nama, Jabatan: r.jab, TMT: r.tmt, Status: r.status, "Pokok (TMT)": r.pokok || 0, "Tunjangan Kinerja": r.kinerja || 0, "JABATAN": r.jabTambah || "", "Tunjangan Jabatan": r.tunjJab || 0,
    Transport: r.transport || 0, "Tambahan (Kebersihan)": r.bersih || 0, "Tambahan Ekstrakurikuler": r.ekskul || 0, "Tanpa Ket (hari)": r.sTanpa || 0, "Pribadi (hari)": r.sPribadi || 0, "Sakit (hari)": r.sSakit || 0, "Sanksi (Rp)": -pkaSanksi(r),
    "Mengajar (jam)": r.jam || 0, "Mengajar (Rp)": (r.jam || 0) * (r.tarifJam || 0), "Mapel Agama (jam)": r.jamAgama || 0, "Mapel Agama (Rp)": (r.jamAgama || 0) * (r.tarifAgama || 0), "Menggantikan (jam)": r.jamGanti || 0, "Menggantikan (Rp)": (r.jamGanti || 0) * (r.tarifGanti || 0),
    "Tambahan Lain": r.lain || 0, "Total Honor": pkaTotal(r), Keterangan: r.ket || "" }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Insentif");
  XLSX.writeFile(wb, `Insentif Paket A ${_pkaNamaBln(PKA.ym)}.xlsx`);
}

// ════════════ 🎓 SPP ════════════
async function pkaSiswa() {
  if (PKA.siswa) return PKA.siswa;
  const { data, error } = await supa.from("siswa").select("id,nama,kelas_id,status_aktif").order("nama");
  if (error) throw error;
  PKA.siswa = (data || []).filter((s) => s.status_aktif !== false);
  return PKA.siswa;
}
async function pkaHtmlSpp() {
  let siswa; try { siswa = await pkaSiswa(); } catch (e) { return `<div class="card empty-state">Gagal memuat siswa.</div>`; }
  const belum = new Set(PKA.keu.belumBayar || []), tarif = PKA.atur.spp, n = siswa.length;
  const isian = PKA.keu.bayarJumlah != null && PKA.keu.bayarJumlah !== "", bayar = isian ? Number(PKA.keu.bayarJumlah) : n - siswa.filter((s) => belum.has(s.id)).length, kurang = n - bayar;
  const kelas = (id) => (LOOKUP.kelas || []).find((k) => k.id === id)?.nama_kelas || "";
  return `<div class="pka-ringkas">
      <div><small>Siswa aktif</small><b>${n}</b></div><div><small>Tarif SPP</small><b>${_pkaRp(tarif)}</b></div>
      <div><small>Membayar bulan ini</small><b class="hijau">${bayar}</b></div><div><small>${kurang >= 0 ? "Belum bayar" : "Bayar tunggakan"}</small><b class="${kurang >= 0 ? "merah" : "hijau"}">${Math.abs(kurang)}</b></div>
      <div><small>SPP masuk ${_pkaNamaBln(PKA.ym)}</small><b>${_pkaRp(bayar * tarif)}</b></div><div><small>Seharusnya</small><b>${_pkaRp(n * tarif)}</b></div>
    </div>
    <div class="card pka-spp-isi"><label class="pka-f"><span>Jumlah siswa yang membayar SPP ${_pkaNamaBln(PKA.ym)}</span><input class="input" inputmode="numeric" value="${isian ? bayar : ""}" placeholder="${bayar}" onchange="pkaSimpanKeu({bayarJumlah:this.value===''?null:_pkaN(this.value)}).then(()=>pkaGambar())"></label>
      <div class="pka-sub">Lebih kecil dari ${n} siswa aktif = ada yang belum bayar. Lebih besar = ada yang membayar tunggakan bulan lalu.</div></div>
    <details class="pka-nama"><summary>Tandai nama yang belum bayar (opsional)</summary>
    <input class="input" placeholder="🔍 Cari nama siswa" oninput="const q=this.value.toLowerCase();document.querySelectorAll('.pka-siswa label').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(q))" style="margin:8px 0">
    <div class="pka-siswa">${siswa.map((s) => `<label class="${belum.has(s.id) ? "belum" : ""}"><input type="checkbox" ${belum.has(s.id) ? "checked" : ""} onchange="pkaTandaSpp('${s.id}',this.checked,this)"><span>${escapeHtml(s.nama)}</span><small>${escapeHtml(kelas(s.kelas_id))}</small></label>`).join("")}</div></details>`;
}
async function pkaTandaSpp(id, belum, el) {
  const set = new Set(PKA.keu.belumBayar || []); belum ? set.add(id) : set.delete(id);
  el?.closest("label")?.classList.toggle("belum", belum);
  try { await pkaSimpanKeu({ belumBayar: [...set] }); } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  clearTimeout(PKA._spp); PKA._spp = setTimeout(() => pkaGambar(), 600);
}

// ════════════ 📒 LAPORAN BULANAN ════════════
// sumber penutup dari Draft RKAS tahun itu: honor tutor & sisa anggaran Kombel per bulan
async function pkaRkas(th) {
  if (PKA.rkas && PKA.rkas.th === th) return PKA.rkas;
  const d = (await _kvAmbil("bosp:rkas:" + th, {})) || {}, kel = d.kel || {}, item = Object.values(d.item || {}).filter((i) => i && !i.coret);
  const bulanan = (i, m) => { const per = (Number(i.vol) || 0) * (Number(i.harga) || 0); if (i.jadwal?.length) return i.jadwal.includes(m) ? per : 0; return (Number(i.frek) || 0) >= 12 ? per : 0; };
  const tutor = item.filter((i) => /honor/i.test(kel[i.kel]?.nama || "") && /tutor/i.test((i.uraian || "") + " " + (kel[i.kel]?.nama || "")));
  const kombel = item.filter((i) => /kombel/i.test(kel[i.kel]?.nama || ""));
  PKA.rkas = { th, tutor, kombel, bulanan, volTutor: tutor.reduce((s, i) => s + (Number(i.vol) || 0), 0), hargaTutor: tutor.map((i) => Number(i.harga) || 0) };
  return PKA.rkas;
}
function pkaKombelSisa(R, m) {
  return R.kombel.reduce((s, i) => {
    const asli = /nasi/i.test(i.uraian) ? PKA.atur.kombel.nasi : /snack/i.test(i.uraian) ? PKA.atur.kombel.snack : 0;
    if (!asli) return s; const hargaR = Number(i.harga) || 0, vol = Number(i.vol) || 0;
    const ada = i.jadwal?.length ? i.jadwal.includes(m) : (Number(i.frek) || 0) >= 12;
    return s + (ada ? Math.max(0, hargaR - asli) * vol : 0);
  }, 0);
}
// jumlah satu baris pengeluaran: kolom Jumlah bila diisi, selain itu qty × harga
const _pkaJml = (x) => (x && x.jumlah != null && x.jumlah !== "" && Number(x.jumlah) ? Number(x.jumlah) : (Number(x?.qty) || 0) * (Number(x?.harga) || 0));
// hitung laporan satu bulan (dipakai tab Laporan & Beban Yayasan)
async function pkaHitungBulan(ym, data) {
  const [t, m] = ym.split("-").map(Number);
  const bln = data ? data.bln : PKA.bln, keu = data ? data.keu : PKA.keu;
  const insentif = Object.values(bln || {}).filter((r) => r && r.aktif !== false).reduce((s, r) => s + pkaTotal(r), 0);
  // SPP: jumlah siswa yang membayar (diisi Bendahara); bila belum diisi = siswa aktif − nama yang ditandai belum bayar.
  // Lebih dari jumlah siswa berarti ada yang membayar tunggakan bulan lalu.
  const siswa = PKA.siswa || [], bayar = keu.bayarJumlah != null && keu.bayarJumlah !== "" ? Number(keu.bayarJumlah) : Math.max(0, siswa.length - (keu.belumBayar || []).length);
  const belum = siswa.length - bayar, spp = bayar * PKA.atur.spp;
  const masukLain = Object.values(keu.masukLain || {}).reduce((s, x) => s + (Number(x?.n) || 0), 0);
  const keluarArr = Object.values(keu.keluar || {}).filter(Boolean), keluar = keluarArr.reduce((s, x) => s + _pkaJml(x), 0);
  const makan = keluarArr.filter((x) => x.kombel).reduce((s, x) => s + _pkaJml(x), 0);
  const sumberLain = Object.values(keu.sumberLain || {}).reduce((s, x) => s + (Number(x?.n) || 0), 0);
  let honorBosp = 0, kombel = 0;
  try { const R = await pkaRkas(String(t)); honorBosp = R.tutor.reduce((s, i) => s + R.bulanan(i, m), 0); kombel = Math.min(makan, pkaKombelSisa(R, m)); } catch (e) {}
  // Honor Tutor BOSP per bulan yang diatur per tahun anggaran (pka:aturan.honorBosp[tahun]) didahulukan; bila kosong ikut Draft RKAS
  const bospAtur = (PKA.atur.honorBosp || {})[String(t)]; let honorBospSumber = honorBosp ? "rkas" : "";
  if (bospAtur != null && bospAtur !== "") { honorBosp = Number(bospAtur) || 0; honorBospSumber = "atur"; }
  const sisaUntukInsentif = spp + masukLain - keluar + kombel;
  const yayasan = Math.max(0, insentif - honorBosp - sumberLain - sisaUntukInsentif);
  return { ym, insentif, spp, bayar, sumberLain, belum, masukLain, keluar, makan, honorBosp, honorBospSumber, kombel, sisaUntukInsentif, yayasan, persen: insentif ? (yayasan / insentif) * 100 : 0 };
}
async function pkaHtmlLaporan() {
  try { await pkaSiswa(); } catch (e) {}
  if (!PKA.keu.keluar && pkaBoleh()) { const k = {}; PKA_KELUAR_BAWAAN.forEach(([ket, kombel], i) => (k["d" + i] = { ket, qty: 0, harga: 0, kombel })); PKA.keu.keluar = k; }
  const H = await pkaHitungBulan(PKA.ym), keluar = Object.entries(PKA.keu.keluar || {}).filter(([, x]) => x), lain = Object.entries(PKA.keu.masukLain || {}).filter(([, x]) => x), sumber = Object.entries(PKA.keu.sumberLain || {}).filter(([, x]) => x);
  const inp = (path, k, v, lebar, rp) => `<input class="input" style="width:${lebar}" ${rp ? 'inputmode="numeric"' : ""} value="${rp ? (v ? Number(v).toLocaleString("id-ID") : "") : escapeHtml(v || "")}" onchange="pkaUbahKeu('${path}','${k}',this.value,${rp ? 1 : 0})">`;
  return `<div class="pka-lap">
    <div class="card"><div class="pka-bag">💰 Uang Masuk</div>
      <div class="pka-lb"><span>Iuran SPP ${_pkaNamaBln(PKA.ym)} <small>${H.bayar} siswa membayar × ${_pkaRp(PKA.atur.spp)}${H.belum > 0 ? ` · ${H.belum} belum bayar` : H.belum < 0 ? ` · ${-H.belum} bayar tunggakan` : ""} (atur di tab SPP)</small></span><b>${_pkaRp(H.spp)}</b></div>
      ${lain.map(([id, x]) => `<div class="pka-lb">${inp("masukLain", id + ".ket", x.ket, "60%")}${inp("masukLain", id + ".n", x.n, "130px", 1)}<button class="pka-x" onclick="pkaUbahKeu('masukLain','${id}',null)">✕</button></div>`).join("")}
      <button class="btn btn-sm btn-ghost" onclick="pkaUbahKeu('masukLain','b'+Date.now().toString(36)+'.ket','Pemasukan lain')">＋ Pemasukan lain</button>
    </div>
    <div class="card"><div class="pka-bag">🧾 Pengeluaran Operasional</div>
      <div class="pka-lb kepala"><span>Keterangan</span><span>Qty</span><span>Harga</span><span>Jumlah</span><span title="Ditutup sisa anggaran Kombel">Kombel</span><span></span></div>
      ${keluar.map(([id, x]) => `<div class="pka-lb">${inp("keluar", id + ".ket", x.ket, "100%")}${inp("keluar", id + ".qty", x.qty, "60px", 1)}${inp("keluar", id + ".harga", x.harga, "110px", 1)}<span class="pka-jml">${inp("keluar", id + ".jumlah", x.jumlah || (x.qty || 0) * (x.harga || 0), "120px", 1)}${x.jumlah && (x.qty || 0) * (x.harga || 0) && Number(x.jumlah) !== (x.qty || 0) * (x.harga || 0) ? `<small title="qty × harga">≠ ${_pkaRp((x.qty || 0) * (x.harga || 0))}</small>` : ""}</span>
        <input type="checkbox" ${x.kombel ? "checked" : ""} title="Makan siang / snack yang direncanakan ditutup Kombel" onchange="pkaUbahKeu('keluar','${id}.kombel',this.checked?1:0,1)"><button class="pka-x" onclick="pkaUbahKeu('keluar','${id}',null)">✕</button></div>`).join("")}
      <button class="btn btn-sm btn-ghost" onclick="pkaUbahKeu('keluar','k'+Date.now().toString(36)+'.ket','Pengeluaran baru')">＋ Pengeluaran</button>
      <div class="pka-lb tot"><span>Total pengeluaran</span><b>${_pkaRp(H.keluar)}</b></div>
    </div>
    <div class="card pka-hasil"><div class="pka-bag">📊 Perhitungan ${_pkaNamaBln(PKA.ym)}</div>
      <div class="pka-lb"><span>Total insentif tutor <small>tab Insentif Tutor</small></span><b>${_pkaRp(H.insentif)}</b></div>
      <div class="pka-lb"><span>SPP + pemasukan lain − pengeluaran</span><b>${_pkaRp(H.spp + H.masukLain - H.keluar)}</b></div>
      <div class="pka-lb"><span>Sisa anggaran Kombel untuk makan siang & snack <small>harga Draft RKAS − harga asli (⚙️ Pengaturan)</small></span><b>${H.kombel ? "+ " + _pkaRp(H.kombel) : "–"}</b></div>
      <div class="pka-lb"><span>Honor tutor dari BOSP <small>Draft RKAS ${PKA.ym.slice(0, 4)} · Honor Tutor</small></span><b>${H.honorBosp ? "− " + _pkaRp(H.honorBosp) : "–"}</b></div>
      ${sumber.map(([id, x]) => `<div class="pka-lb pka-sumber">${inp("sumberLain", id + ".ket", x.ket, "100%")}${inp("sumberLain", id + ".n", x.n, "130px", 1)}<button class="pka-x" onclick="pkaUbahKeu('sumberLain','${id}',null)">✕</button></div>`).join("")}
      <button class="btn btn-sm btn-ghost" onclick="pkaUbahKeu('sumberLain','s'+Date.now().toString(36)+'.ket','Dibayar dari sumber lain')" title="Bagian insentif yang dibayar dari sumber lain (mengurangi beban yayasan)">＋ Dibayar dari sumber lain</button>
      <div class="pka-lb besar"><span>Ditanggung Yayasan</span><b>${_pkaRp(H.yayasan)}<small>${H.persen.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari insentif</small></b></div>
    </div>${await _pkaKartuKas(H)}</div>`;
}
async function pkaUbahKeu(bagian, jalur, nilai, angka) {
  const [id, kolom] = String(jalur).split(".");
  const isi = { ...(PKA.keu[bagian] || {}) };
  if (nilai === null && bagian === "sumberLain" && isi[id] && isi[id].kas) { const r = await supa.from("kas_transaksi").update({ dihapus: true, diubah_at: new Date().toISOString() }).eq("id", isi[id].kas); if (r.error) { toast("Gagal menghapus catatan kas: " + r.error.message, "err"); return; } }
  if (nilai === null) isi[id] = null; else isi[id] = { ...(isi[id] || {}), [kolom]: angka ? _pkaN(nilai) : nilai };
  try { await pkaSimpanKeu({ [bagian]: isi }); } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); }
  if (nilai === null) { const k = { ...PKA.keu[bagian] }; delete k[id]; PKA.keu[bagian] = k; }
  pkaGambar();
}

// ════════════ 🏦 TRANSFER YAYASAN & UANG KAS PAKET A (29 Des 2026) ════════════
// Uang kas Paket A dipisah per akun di Kas Bendahara (ruang A): Kas Daftar Ulang, Uang Kas Paket A, Cashback BOP.
// Transfer yayasan dibulatkan (mis. kekurangan 15.837.100 → ditransfer 16.000.000); lebihnya dicatat masuk "Uang Kas Paket A".
// Bila suatu bulan Uang Kas dipakai meringankan honor tutor → kas keluar + baris "Dibayar dari sumber lain" (mengurangi beban yayasan).
const PKA_KAS = "Uang Kas Paket A";
async function _pkaKasAkun() { const r = await supa.from("kas_akun").select("id,nama,saldo_awal").eq("aktif", true).eq("nama", PKA_KAS).maybeSingle(); if (r.error) throw r.error; return r.data; }
async function _pkaKasKat(nama, jenis) { const r = await supa.from("kas_kategori").select("id").eq("nama", nama).eq("jenis", jenis).maybeSingle(); return r.data ? r.data.id : null; }
async function _pkaKasSaldo(a) {
  const r = await supa.from("kas_transaksi").select("jenis,nominal,akun_id,akun_tujuan_id").eq("dihapus", false).or(`akun_id.eq.${a.id},akun_tujuan_id.eq.${a.id}`); if (r.error) throw r.error;
  return (r.data || []).reduce((s, x) => s + (x.jenis === "masuk" ? 1 : x.jenis === "keluar" ? -1 : x.akun_tujuan_id === a.id ? 1 : -1) * Number(x.nominal || 0), Number(a.saldo_awal) || 0);
}
const _pkaTglBulan = (ym) => { const hari = typeof tanggalISO === "function" ? tanggalISO() : new Date().toISOString().slice(0, 10); if (hari.slice(0, 7) === ym) return hari; const [t, m] = ym.split("-").map(Number); return `${ym}-${String(new Date(t, m, 0).getDate()).padStart(2, "0")}`; };
// akunId (boleh kosong) = buku kas tujuan; tanpa akunId memakai "Uang Kas Paket A"
async function _pkaKasTulis(lama, jenis, nominal, katNama, ket, akunId) {
  const a = akunId ? { id: akunId } : await _pkaKasAkun(); if (!a) throw new Error(`Akun "${PKA_KAS}" belum ada di Kas Bendahara`);
  if (lama && lama.id) { const r = await supa.from("kas_transaksi").update({ nominal, keterangan: ket, akun_id: a.id, diubah_at: new Date().toISOString() }).eq("id", lama.id).select("id,nomor_bukti"); if (r.error) throw r.error; return r.data[0]; }
  const tanggal = _pkaTglBulan(PKA.ym), ym = tanggal.slice(0, 7), [t, m] = ym.split("-").map(Number);
  const c = await supa.from("kas_transaksi").select("id", { count: "exact", head: true }).eq("jenis", jenis).gte("tanggal", ym + "-01").lte("tanggal", `${ym}-${new Date(t, m, 0).getDate()}`);
  const row = { jenis, tanggal, nominal, akun_id: a.id, akun_tujuan_id: null, kategori_id: await _pkaKasKat(katNama, jenis), pihak: null, keterangan: ket, metode: "Tunai", dicatat_oleh: STATE.guruId || null, dihapus: false,
    nomor_bukti: `${jenis === "masuk" ? "KM" : "KK"}/${ym.replace("-", "")}/${String((c.count || 0) + 1).padStart(3, "0")}` };
  const r = await supa.from("kas_transaksi").insert(row).select("id,nomor_bukti"); if (r.error) throw r.error; return r.data[0];
}
async function _pkaKartuKas(H) {
  if (PKA.mode === "gab") return ""; // di menu Insentif & Yayasan, transfer & Uang Kas tampil di tab Ringkasan
  let a = null, saldo = null, galat = ""; try { a = await _pkaKasAkun(); if (a) saldo = await _pkaKasSaldo(a); } catch (e) { galat = e.message || String(e); }
  const tf = Number(PKA.keu.transfer) || 0, saran = Math.ceil(H.yayasan / 1e6) * 1e6, lebih = tf - H.yayasan, km = PKA.keu.kasMasuk || null, boleh = pkaBoleh();
  const perlu = tf && lebih > 0 && (!km || Number(km.n) !== lebih);
  return `<div class="card pka-hasil"><div class="pka-bag">🏦 Transfer Yayasan & Uang Kas</div>
    <div class="pka-lb"><span>Kekurangan yang ditanggung yayasan</span><b>${_pkaRp(H.yayasan)}</b></div>
    <div class="pka-lb"><span>Transfer yayasan sebenarnya <small>boleh dibulatkan, lebihnya masuk ${PKA_KAS}</small></span><span><input class="input" style="width:150px" inputmode="numeric" value="${tf ? tf.toLocaleString("id-ID") : ""}" placeholder="${saran.toLocaleString("id-ID")}" ${boleh ? "" : "disabled"} oninput="this.value=formatRibuan(this.value)" onchange="pkaTransfer(this.value)"></span></div>
    ${boleh && H.yayasan && tf !== saran ? `<div class="pka-lb"><span></span><button class="btn btn-sm btn-outline" onclick="pkaTransfer('${saran}')">Bulatkan ke ${_pkaRp(saran)}</button></div>` : ""}
    ${tf ? `<div class="pka-lb ${lebih < 0 ? "merah" : ""}"><span>${lebih >= 0 ? `Lebih transfer → masuk ${PKA_KAS}` : "Transfer kurang dari kekurangan"}</span><b>${_pkaRp(Math.abs(lebih))}</b></div>` : ""}
    ${km && km.id ? `<div class="pka-lb"><span>Sudah tercatat di Kas Bendahara <small>${escapeHtml(km.no || "")} · ${_pkaRp(km.n)}</small></span><b class="hijau">✓</b></div>` : ""}
    ${boleh && perlu ? `<div class="pka-lb"><span></span><button class="btn btn-sm btn-accent" onclick="pkaCatatLebih(this)">${km && km.id ? "Perbarui Catatan di Uang Kas" : "Catat ke Uang Kas"}</button></div>` : ""}
    <div class="pka-lb tot"><span>Saldo ${PKA_KAS} <small>${galat ? escapeHtml(galat) : a ? "dari Kas Bendahara" : "akun belum dibuat di Kas Bendahara"}</small></span><b>${saldo == null ? "–" : "Rp " + Math.round(saldo).toLocaleString("id-ID")}</b></div>
    ${boleh && a ? `<div class="pka-lb"><span><small>Uang kas bisa dipakai meringankan honor tutor; beban yayasan bulan ini ikut berkurang.</small></span><button class="btn btn-sm btn-outline" onclick="pkaAmbilKas(${saldo || 0})">Pakai Uang Kas untuk Honor</button></div>` : ""}
  </div>`;
}
async function pkaTransfer(v) { try { await pkaSimpanKeu({ transfer: _pkaN(v) || null }); } catch (e) { toast("Gagal menyimpan: " + (e.message || e), "err"); } pkaGambar(); }
async function pkaCatatLebih(btn) {
  const H = await pkaHitungBulan(PKA.ym), tf = Number(PKA.keu.transfer) || 0, lebih = tf - H.yayasan; if (lebih <= 0) return;
  if (btn) btn.disabled = true;
  try {
    const x = await _pkaKasTulis(PKA.keu.kasMasuk, "masuk", lebih, "Pembulatan Transfer Yayasan", `Lebih pembulatan transfer yayasan untuk insentif ${_pkaNamaBln(PKA.ym)} (transfer ${_pkaRp(tf)}, kekurangan ${_pkaRp(H.yayasan)})`);
    await pkaSimpanKeu({ kasMasuk: { id: x.id, n: lebih, no: x.nomor_bukti } }); toast(`✓ ${_pkaRp(lebih)} masuk ${PKA_KAS}`, "ok");
  } catch (e) { toast("Gagal mencatat: " + (e.message || e), "err"); }
  pkaGambar();
}
async function pkaAmbilKas(saldo) {
  const v = _pkaN(await promptTema(`Nominal dari ${PKA_KAS} (saldo ${_pkaRp(saldo)})`, "", { judul: "Pakai Uang Kas untuk Honor" })); if (!v) return;
  if (v > saldo && !(await konfirmasiTema(`Nominal ${_pkaRp(v)} lebih besar dari saldo ${_pkaRp(saldo)}. Tetap catat?`, { judul: "Saldo tidak cukup", teksYa: "Tetap catat" }))) return;
  try {
    const x = await _pkaKasTulis(null, "keluar", v, "Bantuan Honor Tutor", `Meringankan honor tutor ${_pkaNamaBln(PKA.ym)} (mengurangi talangan yayasan)`), id = "s" + Date.now().toString(36);
    await pkaSimpanKeu({ sumberLain: { ...(PKA.keu.sumberLain || {}), [id]: { ket: `Dari ${PKA_KAS} (${x.nomor_bukti})`, n: v, kas: x.id } } }); toast(`✓ ${_pkaRp(v)} dari ${PKA_KAS} dicatat`, "ok");
  } catch (e) { toast("Gagal mencatat: " + (e.message || e), "err"); }
  pkaGambar();
}

// ════════════ 🏛️ BEBAN YAYASAN ════════════
async function pkaDataTahun(ymAkhir) {
  const [ty, tb] = ymAkhir.split("-").map(Number), daftar = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(ty, tb - 1 - i, 1); daftar.push(_pkaYm(d)); }
  try { await pkaSiswa(); } catch (e) {}
  const hasil = await Promise.all(daftar.map(async (ym) => {
    const [bln, keu] = await Promise.all([_kvAmbil("pka:insentif:" + ym, {}), _kvAmbil("pka:keu:" + ym, {})]);
    if (!bln || !Object.keys(bln).length) return null;
    return pkaHitungBulan(ym, { bln, keu: keu || {} });
  }));
  return hasil.filter(Boolean);
}
async function pkaHtmlYayasan() {
  const D = await pkaDataTahun(PKA.ym); PKA._tahun = D;
  if (!D.length) return `<div class="card empty-state">Belum ada data insentif bulanan. Isi tab Insentif Tutor & Laporan Bulanan dulu.</div>`;
  const akhir = D[D.length - 1], sbl = D[D.length - 2];
  const pers = (x) => x.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "%";
  const perTahun = {}; D.forEach((x) => { const t = x.ym.slice(0, 4); const p = (perTahun[t] = perTahun[t] || { ins: 0, yay: 0 }); p.ins += x.insentif; p.yay += x.yayasan; });
  return `<div class="pka-alat"><button class="btn btn-sm btn-accent" onclick="pkaPresentasi()">🖥️ Presentasi untuk Yayasan</button></div>
    ${ims2Kurva(D.map((x) => ({ k: x.ym, v: x.yayasan, n: Math.round(x.persen), ket: x.persen.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "% dari insentif" })))}
    <div class="pka-ringkas">
      <div><small>Beban yayasan ${_pkaNamaBln(akhir.ym)}</small><b>${_pkaRp(akhir.yayasan)}</b></div>
      <div><small>Persentase</small><b>${pers(akhir.persen)}</b>${sbl ? `<small class="${akhir.persen <= sbl.persen ? "hijau" : "merah"}">${akhir.persen <= sbl.persen ? "▼" : "▲"} ${pers(Math.abs(akhir.persen - sbl.persen))} dari bulan lalu</small>` : ""}</div>
      ${Object.entries(perTahun).map(([t, p]) => `<div><small>Tahun ${t}</small><b>${pers(p.ins ? (p.yay / p.ins) * 100 : 0)}</b><small>${_pkaRp(p.yay)} dari ${_pkaRp(p.ins)}</small></div>`).join("")}
    </div>
    <div class="card pka-kartu"><table class="pka-tabel kecil"><thead><tr><th>Bulan</th><th>Insentif</th><th>SPP bersih</th><th>Sisa Kombel</th><th>Honor BOSP</th><th>Yayasan</th><th>%</th><th>Perubahan</th></tr></thead><tbody>
      ${D.map((x, i) => { const p = D[i - 1]; const d = p ? x.persen - p.persen : 0; return `<tr><td>${_pkaNamaBln(x.ym)}</td><td class="a">${_pkaRp(x.insentif)}</td><td class="a">${_pkaRp(x.spp + x.masukLain - x.keluar)}</td><td class="a">${_pkaRp(x.kombel)}</td><td class="a">${_pkaRp(x.honorBosp)}</td><td class="a tot">${_pkaRp(x.yayasan)}</td><td class="a">${pers(x.persen)}</td><td class="a ${d < 0 ? "hijau" : d > 0 ? "merah" : ""}">${p ? (d < 0 ? "▼ " : d > 0 ? "▲ " : "") + pers(Math.abs(d)) : "–"}</td></tr>`; }).join("")}
    </tbody></table></div>
    <div class="pka-kaki">Target: persentase yang ditanggung yayasan terus turun. ▼ hijau = beban yayasan berkurang.</div>`;
}
function pkaPresentasi() {
  const D = PKA._tahun || []; if (!D.length || typeof prsBuka !== "function") return;
  const pers = (x) => x.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "%";
  const slideBulan = (x, p) => () => {
    const sumber = [["SPP bersih", Math.max(0, x.spp + x.masukLain - x.keluar)], ["Sisa Kombel", x.kombel], ["Honor tutor BOSP", x.honorBosp], ["Yayasan", x.yayasan]], mx = Math.max(...sumber.map((s) => s[1]), 1);
    return `<div class="prs-orang"><div class="prs-kepala"><small>Keuangan Paket A${p ? ` · dibanding ${_pkaNamaBln(p.ym)}` : ""}</small><h1>${_pkaNamaBln(x.ym)}</h1></div>
      <div class="prs-orang-isi"><div class="prs-kolom">
        <div class="prs-kotak besar"><small>Ditanggung yayasan</small><b>${_prsN(x.yayasan)}</b>${p ? _prsSelisih(x.yayasan - p.yayasan) : ""}<small>${pers(x.persen)} dari total insentif ${_pkaRp(x.insentif)}${p ? ` · bulan lalu ${pers(p.persen)}` : ""}</small></div>
        <div class="prs-tiga"><div class="prs-kotak"><small>Insentif</small><b>${ims2RpPendek(x.insentif)}</b></div><div class="prs-kotak"><small>SPP masuk</small><b>${ims2RpPendek(x.spp)}</b></div><div class="prs-kotak"><small>Belum bayar</small><b class="turun">${_prsN(x.belum, "n")}</b></div></div></div>
      <div class="prs-kolom"><div class="prs-kotak"><small>Dari mana insentif ditutup</small>${sumber.map(([l, v]) => `<div class="prs-komp"><span>${l}</span><div class="prs-bar"><i class="baru" style="--w:${(v / mx) * 100}%"></i></div><b>${_prsN(v)}</b></div>`).join("")}</div></div></div></div>`;
  };
  const ringkas = () => `<div class="prs-ringkas"><div class="prs-kepala"><small>Keuangan Paket A · Beban Yayasan</small><h1>${_pkaNamaBln(D[0].ym)} → ${_pkaNamaBln(D[D.length - 1].ym)}</h1></div>
    <div class="prs-ringkas-isi"><div class="prs-kurva">${ims2Kurva(D.map((x) => ({ k: x.ym, v: x.yayasan, n: Math.round(x.persen), ket: x.persen.toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "% dari insentif" })), { lebar: Math.min(1100, Math.max(300, window.innerWidth - (window.innerWidth > 900 ? 420 : 60))), tinggi: window.innerWidth > 900 ? 300 : 230 })}</div>
      <div class="prs-angka">${D.slice(-4).map((x) => `<div class="prs-kotak"><small>${_pkaNamaBln(x.ym)}</small><b>${pers(x.persen)}</b><small>${_pkaRp(x.yayasan)}</small></div>`).join("")}</div></div></div>`;
  prsBuka("Beban Yayasan Paket A", [{ nama: "Ringkasan", html: ringkas }, ...D.slice().reverse().map((x) => { const i = D.indexOf(x); return { nama: _pkaNamaBln(x.ym), html: slideBulan(x, D[i - 1]) }; })]);
}

// ════════════ ⚙️ PENGATURAN ════════════
function pkaHtmlAtur() {
  const A = PKA.atur, P = PKA.pokok, th = PKA.ym.slice(0, 4), tutor = Object.entries(PKA.tutor || {}).filter(([, x]) => x);
  const rp = (id, v) => `<input class="input" inputmode="numeric" id="${id}" value="${v ? Number(v).toLocaleString("id-ID") : ""}">`;
  return `<div class="pka-lap">
    <div class="card"><div class="pka-bag">📈 Kenaikan Berkala Gaji Pokok (Paket A)</div>
      <div class="pka-grid"><label class="pka-f"><span>Naik sebesar</span>${rp("pka-a-naik", P.naik)}</label><label class="pka-f"><span>Setiap (tahun) dari TMT</span><input class="input" inputmode="numeric" id="pka-a-tiap" value="${P.tiap || ""}"></label></div>
      <div class="pka-sub">Honorer tidak ikut kenaikan berkala. Setiap jenjang punya pengaturannya sendiri.</div></div>
    <div class="card"><div class="pka-bag">⏱️ Tarif Bawaan per Jam (pegawai baru)</div>
      <div class="pka-grid"><label class="pka-f"><span>Mengajar</span>${rp("pka-a-jam", A.tarifJam)}</label><label class="pka-f"><span>Mapel Agama</span>${rp("pka-a-agama", A.tarifAgama)}</label><label class="pka-f"><span>Menggantikan</span>${rp("pka-a-ganti", A.tarifGanti)}</label></div>
      <div class="pka-sub">Tarif per orang tetap bisa berbeda (ketuk baris pegawai). Tarif per mapel menyusul setelah penjelasan lengkapnya ada.</div></div>
    <div class="card"><div class="pka-bag">⚠️ Sanksi Administrasi (per hari)</div>
      <div class="pka-grid"><label class="pka-f"><span>Tanpa Keterangan</span>${rp("pka-a-tanpa", A.sanksi.tanpa)}</label><label class="pka-f"><span>Izin Pribadi</span>${rp("pka-a-pribadi", A.sanksi.pribadi)}</label><label class="pka-f"><span>Sakit</span>${rp("pka-a-sakit", A.sanksi.sakit)}</label></div></div>
    <div class="card"><div class="pka-bag">🎓 SPP & 🍱 Kombel</div>
      <div class="pka-grid"><label class="pka-f"><span>SPP per siswa / bulan</span>${rp("pka-a-spp", A.spp)}</label><label class="pka-f"><span>Harga asli snack box</span>${rp("pka-a-snack", A.kombel.snack)}</label><label class="pka-f"><span>Harga asli nasi kotak</span>${rp("pka-a-nasi", A.kombel.nasi)}</label></div>
      <div class="pka-sub">Harga anggaran diambil dari Draft RKAS (kelompok Kombel). Sisa = harga anggaran − harga asli, dipakai menutup makan siang & snack yang dicentang "Kombel" di Laporan Bulanan.</div></div>
    <button class="btn btn-accent" onclick="pkaSimpanAtur()">💾 Simpan Pengaturan</button>
    <div class="card"><div class="pka-bag">🏛️ ${brT("pkaBospJudulTh", th)}</div>
      <div class="pka-lb"><span>${t("pkaBospPerBulan")} <small>${(A.honorBosp || {})[th] != null ? brT("pkaBospDariAtur", th) : t("pkaBospDariRkas")}</small></span><b>${(A.honorBosp || {})[th] != null ? _pkaRp(A.honorBosp[th]) : "–"}</b></div>
      <div class="pka-sub">${t("pkaBospKet")}</div>
      <button class="btn btn-sm btn-outline" onclick="pkaAturHonorBosp('${th}')">${t("pkaBospUbah")}</button></div>
    <div class="card"><div class="pka-bag">👥 Tutor yang Honornya dari BOSP · ${th}</div>
      <div class="pka-sub" id="pka-tutor-info">Memuat Draft RKAS ${th}…</div>
      <div class="pka-tutor">${tutor.map(([id, x], i) => `<div><span>${i + 1}.</span><input class="input" value="${escapeHtml(x.nama || "")}" onchange="pkaUbahTutor('${id}',this.value)"><button class="pka-x" onclick="pkaUbahTutor('${id}',null)">✕</button></div>`).join("")}</div>
      <button class="btn btn-sm btn-ghost" onclick="pkaUbahTutor('t'+Date.now().toString(36),'')">＋ Tambah Nama</button></div>
  </div>${(setTimeout(pkaInfoTutor, 0), "")}`;
}
async function pkaInfoTutor() {
  const el = qs("pka-tutor-info"); if (!el) return; const th = PKA.ym.slice(0, 4);
  try {
    const R = await pkaRkas(th), n = Object.values(PKA.tutor || {}).filter(Boolean).length;
    el.innerHTML = R.tutor.length ? `Di Draft RKAS ${th}: <b>${R.volTutor} orang</b> × ${R.hargaTutor.map((h) => (h ? _pkaRp(h) : `<b style="color:#b45309">Rp 0 (belum diisi)</b>`)).join(" / ")} per bulan. Nama terisi: <b>${n}</b> dari ${R.volTutor}. Bila jumlah atau nominal di Draft RKAS diubah, perhitungan ikut berubah.`
      : `<b style="color:#b45309">⚠️ Belum ada baris Honor Tutor di Draft RKAS ${th}.</b>`;
  } catch (e) { el.textContent = "Draft RKAS belum bisa dibaca."; }
}
// Honor Tutor BOSP per bulan untuk satu tahun anggaran; dikosongkan = kembali ikut Draft RKAS
async function pkaAturHonorBosp(th) {
  th = String(th || PKA.ym.slice(0, 4));
  const lama = (PKA.atur.honorBosp || {})[th];
  const isi = await promptTema(brT("pkaBospTanya", th), lama ? Number(lama).toLocaleString("id-ID") : "", { judul: t("pkaBospJudul"), teksOk: t("pkaBospSimpan") });
  if (isi == null) return;
  const n = _pkaN(isi), baru = { ...(PKA.atur.honorBosp || {}), [th]: String(isi).trim() === "" ? null : n };
  try {
    await _kvGabung("pka:aturan", { honorBosp: baru });
    PKA.atur.honorBosp = baru; PKA._pkgTren = null;
    toast(baru[th] == null ? brT("pkaBospKembali", th) : brT("pkaBospTersimpan", th, _pkaRp(n)), "ok"); pkaGambar();
  } catch (e) { toast(t("pkaBospGagal") + " " + (e.message || e), "err"); }
}
async function pkaUbahTutor(id, nama) {
  try { await _kvGabung("pka:tutorBosp:" + PKA.ym.slice(0, 4), { [id]: nama === null ? null : { nama } }); PKA.tutor = { ...PKA.tutor, [id]: nama === null ? undefined : { nama } }; if (nama === null || nama === "") pkaGambar(); }
  catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}
async function pkaSimpanAtur() {
  const v = (id) => _pkaN(qs(id)?.value);
  const atur = { tarifJam: v("pka-a-jam"), tarifAgama: v("pka-a-agama"), tarifGanti: v("pka-a-ganti"), spp: v("pka-a-spp"), sanksi: { tanpa: v("pka-a-tanpa"), pribadi: v("pka-a-pribadi"), sakit: v("pka-a-sakit") }, kombel: { snack: v("pka-a-snack"), nasi: v("pka-a-nasi") } };
  try {
    await _kvGabung("pka:aturan", atur); await _kvGabung("insentif:aturanPokok", { naik: v("pka-a-naik"), tiap: v("pka-a-tiap") });
    toast("✓ Pengaturan tersimpan", "ok"); pkaGambar(true);
  } catch (e) { toast("Gagal: " + (e.message || e), "err"); }
}

// ── halaman Insentif Guru di ruang Paket A: tabel JP lama disembunyikan, Insentif Tutor gaya SD tampil langsung ──
(function () {
  const segar = () => {
    const hal = document.getElementById("page-insentif"); if (!hal) return;
    let semat = document.getElementById("pka-sematan");
    if (!semat) { semat = document.createElement("div"); semat.id = "pka-sematan"; semat.style.display = "none"; hal.insertBefore(semat, hal.firstChild); }
    const pakai = pkaBoleh();
    [...hal.children].forEach((c) => { if (c !== semat) c.style.display = pakai ? "none" : ""; });
    semat.style.display = pakai ? "" : "none";
    if (!pakai) { semat.innerHTML = ""; PKA._semat = false; return; }
    // gambar saat halaman sedang terlihat dan belum digambar
    if (hal.offsetParent !== null && !PKA._semat) { PKA._semat = true; const b = qs("ins-bulan")?.value; if (b && !PKA.ym) PKA.ym = b; pkaBuka(); }
    if (hal.offsetParent === null) PKA._semat = false;
  };
  setInterval(segar, 1500); setTimeout(segar, 600);
})();

(function () {
  const s = document.createElement("style");
  s.textContent = `
  #pka-sematan .pka-kepala.semat{border-radius:16px 16px 0 0;border:1px solid var(--border-soft)}#pka-sematan .pka-tab{border:1px solid var(--border-soft);border-top:none}
  #pka-sematan .pka-isi{padding:12px 0 30px;overflow:visible}
  #pka-layar{position:fixed;inset:0;z-index:900;background:var(--bg,#f4f6fb);display:flex;flex-direction:column}
  .pka-kepala{display:flex;gap:10px;align-items:center;padding:10px 16px;background:var(--surface);border-bottom:1px solid var(--border-soft)}
  .pka-kepala b{font-size:15px;margin-right:auto}.pka-kepala input{width:auto;padding:6px 10px}.pka-tutup{border:none;background:var(--accent-soft);border-radius:10px;padding:6px 12px;cursor:pointer;font-size:15px}
  .pka-tab{display:flex;gap:6px;padding:8px 16px;overflow-x:auto;background:var(--surface);border-bottom:1px solid var(--border-soft)}
  .pka-tab button{border:1px solid var(--border-soft);background:var(--surface);border-radius:99px;padding:6px 14px;font:inherit;font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer}
  .pka-tab button.on{background:var(--accent);color:#fff;border-color:var(--accent)}
  .pka-isi{flex:1;overflow:auto;padding:12px 16px 40px}
  .pka-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.pka-alat .input{flex:1;min-width:180px}
  .pka-pita{background:#dcfce7;border:1px solid #86efac;border-radius:12px;padding:8px 12px;margin-bottom:10px;font-size:12.5px}
  .pka-ringkas{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px}.pka-ringkas>div{flex:1;min-width:140px;background:var(--surface);border:1px solid var(--border-soft);border-radius:14px;padding:8px 12px}
  .pka-ringkas small{display:block;font-size:10.5px;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.04em}.pka-ringkas b{font-size:16px;font-variant-numeric:tabular-nums}
  .pka-ringkas small.hijau,.hijau{color:#15803d!important}.merah{color:#b91c1c!important}
  .pka-kartu{padding:0;overflow:auto;max-height:70vh}
  .pka-tabel{width:100%;border-collapse:separate;border-spacing:0;font-size:11.5px;font-variant-numeric:tabular-nums}
  .pka-tabel th{position:sticky;top:0;z-index:2;background:#0f6b55;color:#fff;padding:7px 6px;white-space:nowrap}
  .pka-tabel td{padding:4px 6px;border-bottom:1px solid var(--border-soft);background:var(--surface);vertical-align:top}
  .pka-tabel tbody tr:not(.pka-grup){cursor:pointer}.pka-tabel tbody tr:not(.pka-grup):hover td{background:var(--accent-soft)}
  .pka-tabel td.a{text-align:right;white-space:nowrap}.pka-tabel td small{display:block;color:var(--text-secondary);font-size:10px;white-space:normal}
  .pka-tabel td.nm{min-width:190px}.pka-tabel td:nth-child(3){white-space:nowrap}.pka-tabel td:nth-child(6){min-width:120px}.pka-tabel td.nm small.ket{color:#92400e}.pka-tabel td.tot{font-weight:800}.pka-tabel td.no{color:var(--text-secondary)}
  .pka-tabel tr.pka-nol td{opacity:.55}
  .pka-tabel tr.pka-grup td{background:var(--b);color:var(--w);font-weight:700;font-size:11.5px;padding:5px 8px}.pka-tabel tr.pka-grup span{display:inline-block;background:var(--w);color:#fff;border-radius:6px;padding:0 6px;margin-right:6px}
  .pka-tabel tfoot td{position:sticky;bottom:0;background:#0f6b55;color:#fff;font-weight:800;padding:8px 6px;text-align:right;white-space:nowrap}.pka-tabel tfoot td:first-child{text-align:left}
  .pka-tabel.kecil td{cursor:default}
  .pka-naik{display:inline-block;margin-top:2px;background:#dcfce7;color:#166534;border-radius:99px;padding:0 7px;font-size:10px;font-weight:700}
  .pka-kaki,.pka-sub{font-size:11.5px;color:var(--text-secondary);margin:6px 0}
  .pka-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
  .pka-jr{display:grid;grid-template-columns:1fr 140px 44px;gap:6px;margin-bottom:6px}.pka-jr .btn{min-height:40px;padding:0}
  .pka-f{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:var(--text-secondary)}.pka-f .input{font-size:13px}
  .pka-bag{font-weight:800;font-size:12.5px;margin:12px 0 6px;color:var(--accent)}.card>.pka-bag:first-child{margin-top:0}
  .pka-cek{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:12px}
  .pka-tombol{display:flex;gap:8px;margin-top:12px}
  .pka-cocok{padding:10px 12px;border-radius:10px;font-size:12.5px;margin-top:8px}.pka-cocok.ok{background:#dcfce7}.pka-cocok.beda{background:#fef3c7}
  .pka-beda{max-height:40vh;overflow:auto;font-size:12px;margin-top:6px}.pka-beda>div{padding:3px 0;border-bottom:1px dashed var(--border-soft)}
  .pka-siswa{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px}
  .pka-siswa label{display:flex;gap:8px;align-items:center;padding:6px 10px;border:1px solid var(--border-soft);border-radius:10px;background:var(--surface);cursor:pointer;font-size:12.5px}
  .pka-siswa label span{flex:1}.pka-siswa label small{color:var(--text-secondary);font-size:10.5px}.pka-siswa label.belum{background:#fee2e2;border-color:#fca5a5}
  .pka-lap{display:flex;flex-direction:column;gap:10px;max-width:900px}
  .pka-lb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:5px 0;border-bottom:1px dashed var(--border-soft);font-size:12.5px}
  .card .pka-lb:has(input){grid-template-columns:minmax(0,1fr) 60px 110px 120px 40px 30px}
  .pka-lb.kepala{grid-template-columns:minmax(0,1fr) 60px 110px 120px 40px 30px;font-size:10.5px;font-weight:700;color:var(--text-secondary)}
  .pka-lb small{display:block;font-size:10.5px;color:var(--text-secondary)}.pka-lb b{text-align:right;white-space:nowrap}
  .pka-lb.tot{font-weight:800}.pka-lb.besar{font-size:15px;border-bottom:none;padding-top:8px}.pka-lb.besar b small{text-align:right}
  .pka-x{border:none;background:none;color:var(--bad,#b91c1c);cursor:pointer}
  .pka-jml{display:flex;flex-direction:column;align-items:flex-end}.pka-jml small{color:#b45309;font-size:10px}
  .card .pka-lb.pka-sumber{grid-template-columns:minmax(0,1fr) 130px 30px}
  .pka-spp-isi{max-width:420px;margin-bottom:10px}.pka-nama summary{cursor:pointer;font-weight:700;font-size:12.5px;margin:8px 0}
  .pka-tutor{display:flex;flex-direction:column;gap:4px}.pka-tutor>div{display:flex;gap:6px;align-items:center}.pka-tutor span{width:22px;color:var(--text-secondary);font-size:12px}
  @media (max-width:640px){.pka-isi{padding:10px 10px 40px}.pka-ringkas>div{min-width:calc(50% - 5px)}.card .pka-lb:has(input),.pka-lb.kepala{grid-template-columns:1fr 50px 90px;}.card .pka-lb:has(input) b,.pka-lb.kepala span:nth-child(n+4){display:none}}`;
  document.head.appendChild(s);
})();

// ── kamus Honor Tutor BOSP per tahun (tiga bahasa) ──
Object.assign(I18N.id, {
  pkaBospJudul: "Honor Tutor dari BOSP", pkaBospJudulTh: "Honor Tutor dari BOSP · Tahun {0}", pkaBospPerBulan: "Honor tutor BOSP per bulan",
  pkaBospTanya: "Honor tutor dari BOSP per bulan untuk tahun {0} (kosongkan untuk ikut Draft RKAS)", pkaBospSimpan: "Simpan",
  pkaBospDariAtur: "diatur untuk tahun {0}", pkaBospDariRkas: "belum diatur, ikut Draft RKAS", pkaBospUbah: "Atur honor BOSP",
  pkaBospKet: "Honor tutor yang dibayar dari BOSP ikut meringankan bantuan yayasan. Nominalnya berubah per tahun anggaran, berlaku untuk setiap bulan di tahun itu.",
  pkaBospTersimpan: "Honor BOSP tahun {0}: {1} per bulan", pkaBospKembali: "Honor BOSP tahun {0} kembali ikut Draft RKAS", pkaBospGagal: "Gagal menyimpan:",
});
Object.assign(I18N.en, {
  pkaBospJudul: "Tutor Pay from BOSP", pkaBospJudulTh: "Tutor Pay from BOSP · Year {0}", pkaBospPerBulan: "BOSP tutor pay per month",
  pkaBospTanya: "Tutor pay from BOSP per month for {0} (leave empty to follow the RKAS draft)", pkaBospSimpan: "Save",
  pkaBospDariAtur: "set for {0}", pkaBospDariRkas: "not set, follows the RKAS draft", pkaBospUbah: "Set BOSP pay",
  pkaBospKet: "Tutor pay funded by BOSP reduces the foundation's support. The amount changes each budget year and applies to every month of that year.",
  pkaBospTersimpan: "BOSP pay {0}: {1} per month", pkaBospKembali: "BOSP pay {0} follows the RKAS draft again", pkaBospGagal: "Could not save:",
});
Object.assign(I18N.ar, {
  pkaBospJudul: "أجور المعلمين من BOSP", pkaBospJudulTh: "أجور المعلمين من BOSP · سنة {0}", pkaBospPerBulan: "أجور BOSP الشهرية للمعلمين",
  pkaBospTanya: "أجور المعلمين من BOSP شهريًا لسنة {0} (اتركه فارغًا ليتبع مسودة RKAS)", pkaBospSimpan: "حفظ",
  pkaBospDariAtur: "محدد لسنة {0}", pkaBospDariRkas: "غير محدد، يتبع مسودة RKAS", pkaBospUbah: "تحديد أجور BOSP",
  pkaBospKet: "أجور المعلمين الممولة من BOSP تخفف دعم المؤسسة. يتغير المبلغ كل سنة مالية ويسري على كل شهر فيها.",
  pkaBospTersimpan: "أجور BOSP لسنة {0}: {1} شهريًا", pkaBospKembali: "أجور BOSP لسنة {0} تتبع مسودة RKAS مجددًا", pkaBospGagal: "تعذر الحفظ:",
});
