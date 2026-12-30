// ============================================================
//  HONDA (insentif daerah) — cermin SIMANTIF Dinas Pendidikan HST untuk PKBM, khusus Admin utama
//  Menu, kolom, isian, pilihan, dan alasannya sama dengan akun Petugas Lembaga di SIMANTIF (dilihat 27 Des 2026):
//  Data Penerima · Antrean Calon · Mutasi Penerima (Pindah Lembaga, Riwayat Usulan) · BPJS & Surat.
//  Aplikasi ini TIDAK mengirim apa pun ke SIMANTIF. Tiap data yang diubah di sini ditandai "Perlu diperbarui di SIMANTIF"
//  (field beda: daftar isian yang berubah) sampai Admin menekan "Sudah diperbarui".
//  Data awal: impor file "Unduh Data (Excel)" dari SIMANTIF, atau guru bertanda Honda di Data Guru.
//  Simpanan: terenkripsi lewat /api/dinas (portal:dinas-honda) → DN_ISI.honda { "p:<id>" | "c:<id>" | "m:<id>" | "b:<id>" }
// ============================================================
const HD = { tab: "p", sub: "pindah", subB: "konf", cari: "", status: "", lengkap: "", bpjs: "", impor: null };
const HD_ISI = [["nama", "Nama Lengkap", "", 1], ["nik", "NIK"], ["nuptk", "NUPTK"], ["tempat", "Tempat Lahir"], ["tgl", "Tanggal Lahir", "date"], ["rek", "No. Rekening"], ["hp", "No. HP"], ["email", "Email", "email"], ["ibu", "Nama Ibu Kandung"], ["alamat", "Alamat", "", 1]];
const HD_PEND = [["SMA", "SMA/SMK/MA/Paket C"], ["D1", "Diploma I (D1)"], ["D2", "Diploma II (D2)"], ["D3", "Diploma III (D3)"], ["S1", "S1"], ["S2", "S2"], ["S3", "S3"]];
const HD_BPJS = [["Belum Terdaftar", "Belum terdaftar"], ["Terdaftar Tempat Lain", "Terdaftar di tempat lain"], ["Terdaftar Disdik", "Terdaftar lewat Disdik"]];
const HD_ALASAN = [["Mengundurkan Diri", "Mengundurkan Diri"], ["Meninggal Dunia", "Meninggal Dunia"], ["Mutasi ke Jenjang Lain", "Mutasi ke Jenjang Lain (mis. pindah mengajar di SD/SMP)"], ["Diberhentikan oleh Lembaga", "Diberhentikan oleh Lembaga"], ["Diangkat menjadi ASN/PPPK", "Diangkat menjadi ASN/PPPK"], ["Koreksi Data", "Koreksi Data (perbaikan data, lalu diusulkan ulang)"], ["Lainnya", "Lainnya (mis. tidak lagi diusulkan lembaga)"]];
const HD_PERLU_TGL = ["Meninggal Dunia", "Mengundurkan Diri", "Mutasi ke Jenjang Lain", "Diberhentikan oleh Lembaga"];
const HD_KONF = {
  namaBeda: ["Nama di SIMANTIF dan BPJS berbeda", "NIK sama, tetapi nama di SIMANTIF dan BPJS berbeda. Cocokkan dengan KTP orangnya."],
  tidakAda: ["Tidak ditemukan di tagihan BPJS", "Penerima ini tidak ditemukan di tagihan BPJS Ketenagakerjaan Dinas Pendidikan."],
  takDikenal: ["Ditagih BPJS, tetapi bukan penerima aktif", "Orang ini masih ditagih iuran BPJS lewat Dinas Pendidikan, tetapi tidak tercatat sebagai penerima aktif di SIMANTIF."],
};
const HD_LEMBAGA = "PKBM Al Umm Barabai", HD_JENIS = "Tutor Kesetaraan", HD_BESARAN = 450000;
const _hdSemua = (j) => Object.entries(DN_ISI.honda || {}).filter(([k, v]) => v && k.startsWith(j + ":")).map(([k, v]) => ({ id: k, ...v }));
const _hdPenerima = () => _hdSemua("p").sort((a, b) => String(a.nama).localeCompare(b.nama, "id", { sensitivity: "base" }));
const _hdAktif = () => _hdPenerima().filter((x) => x.status !== "Nonaktif");
// kelengkapan mengikuti SIMANTIF bila datanya dari unduhan
const _hdKurang = (x) => x.kosong ? (/^(-|lengkap|sudah lengkap|tidak ada)$/i.test(x.kosong) ? [] : x.kosong.split(/\s*[,;]\s*/)) : ["nik", "tempat", "tgl", "rek", "hp", "ibu", "alamat"].filter((f) => !x[f]).map((f) => HD_ISI.find((z) => z[0] === f)[1]).concat(x.pend ? [] : ["Pendidikan Terakhir"]);
const _hdNm = (s) => String(s || "").toLowerCase().replace(/,.*$/, "").replace(/[^a-z]+/g, " ").trim();
const _hdOpsi = (a, v) => a.map(([k, n]) => `<option value="${_dnE(k)}" ${k === v ? "selected" : ""}>${_dnE(n)}</option>`).join("");
const _hdBpjs = (v) => (HD_BPJS.find((x) => x[0] === v) || ["", v || "Belum diisi"])[1];

async function _hdSimpan(isi) {
  await _dnServer({ aksi: "simpan", isi });
  for (const [k, v] of Object.entries(isi)) if (v === null) delete DN_ISI.honda[k]; else DN_ISI.honda[k] = v;
}
const _hdTanpaId = ({ id, ...x }) => x;
const _hdRiwayat = (nama, tipe, ket) => ({ ["m:" + _dnId()]: { tgl: _dnHariIni(), nama, tipe, ket, oleh: STATE.guruNama || "", status: "Belum dikirim" } });

async function hdBuka(tab) {
  if (!isAdmin()) { toast("Honda hanya bisa dibuka Admin utama", "warn"); return; }
  if (tab) HD.tab = tab;
  _rgBukaHal("honda", "Honda (SIMANTIF)", `<div class="card">${loadingHTML("Memuat data Honda…")}</div>`);
  await Promise.all([_dnMuatServer(true), _hdMuatGuru()]); hdGambar(); dnHidup(qs("page-rg"));
}
function hdTab(t) { HD.tab = t; hdGambar(); dnHidup(document.querySelector("#page-rg .dn-isi")); }
function hdGambar() {
  const sec = qs("page-rg"); if (!sec || STATE.currentPage !== "honda") return;
  const ada = !!DN_ISI.honda, P = ada ? _hdPenerima() : [], aktif = P.filter((x) => x.status !== "Nonaktif"), beda = P.filter((x) => (x.beda || []).length), konf = ada ? _hdSemua("b").filter((x) => !x.kirim) : [], antre = ada ? _hdSemua("c").filter((x) => x.verif !== "Tidak Layak") : [], kurang = aktif.filter((x) => _hdKurang(x).length).length;
  const tab = [["p", "Data Penerima", 0], ["c", "Antrean Calon", antre.length], ["m", "Mutasi Penerima", 0], ["b", "BPJS & Surat", konf.length]];
  sec.innerHTML = `<div class="dn">
    <header class="dn-hero">${_dnSvg(DN_IKON.honda)}<div><h2>Honda</h2><p>Data penerima insentif Dinas Pendidikan, disusun sama seperti SIMANTIF.</p></div>
      <div class="dn-aksi">${STATE.ruang === "Pg" && typeof khdBuka === "function" ? `<button class="dn-b" onclick="khdBuka()">${t("khdJudul")}</button>` : ""}<a class="dn-b emas" href="${DN_ALAMAT.simantif}" target="_blank" rel="noopener">Buka SIMANTIF</a></div></header>
    ${!ada ? `<div class="dn-pesan bahaya">Data Honda belum bisa dibuka: ${_dnE(DN_ISI.galat)} <button class="dn-b kecil" onclick="hdBuka()">Coba lagi</button></div>` : `
    ${DN_ISI.galat ? `<div class="dn-pesan bahaya">${_dnE(DN_ISI.galat)}</div>` : ""}
    <div class="dn-angka"><div class="inti"><span>Penerima aktif</span><b>${aktif.length} orang</b><small>${kurang ? kurang + " orang datanya belum lengkap" : "Semua data lengkap"}</small></div>
      <div><span>Nonaktif</span><b>${P.length - aktif.length} orang</b><small>Sudah tidak menerima</small></div>
      <div><span>Total tercatat</span><b>${P.length} orang</b><small>Aktif dan nonaktif</small></div>
      <div><span>Menunggu antrean</span><b>${antre.length} orang</b><small>${antre.length ? "Calon yang sedang diajukan" : "Tidak ada calon yang diajukan"}</small></div>
      <div><span>Insentif per bulan</span><b>${_dnRp(aktif.reduce((a, x) => a + (Number(x.besaran) || 0), 0))}</b><small>Untuk ${aktif.length} penerima aktif</small></div></div>
    ${beda.length ? `<div class="dn-pesan"><b>${beda.length} data perlu diperbarui di SIMANTIF:</b> ${beda.slice(0, 6).map((x) => _dnE(x.nama)).join(", ")}${beda.length > 6 ? ", dan lainnya" : ""}.</div>` : ""}
    ${_hdKartuLabel()}
    <nav class="dn-tab" role="tablist">${tab.map(([k, n, j]) => `<button role="tab" aria-selected="${HD.tab === k}" onclick="hdTab('${k}')">${n}${j ? `<em>${j}</em>` : ""}</button>`).join("")}</nav>
    <div class="dn-isi">${{ p: _hdHalP, c: _hdHalC, m: _hdHalM, b: _hdHalB }[HD.tab]()}</div>`}
    ${dnKartuAkun("simantif")}</div>`;
  if (ada && HD.tab === "p" && P.length) hdSaring();
}

// ── Data Penerima ──
function _hdHalP() {
  const n = _hdPenerima().length;
  if (!n) return `<section class="dn-kartu"><div class="dn-kosong"><b>Data penerima belum diisi.</b><br>Di SIMANTIF, buka Data Penerima, centang Sertakan Nonaktif, lalu tekan Unduh Data (Excel). Setelah itu impor filenya di sini.
    <div class="dn-aksi" style="justify-content:center;margin-top:14px">${_hdTblImpor("utama")}<button class="dn-b" onclick="hdDariGuru(this)">Ambil dari Data Guru</button><button class="dn-b" onclick="hdForm()">Tambah satu orang</button></div></div></section>`;
  return `<section class="dn-kartu"><div class="dn-kepala"><h3 id="hd-judul">Daftar Penerima Insentif</h3><div class="dn-aksi"><button class="dn-b utama" onclick="hdEkspor()">Ekspor PDF</button><button class="dn-b" onclick="hdWa()">Kirim nama lewat WA</button>${_hdTblImpor("")}<button class="dn-b" onclick="hdForm()">Tambah</button></div></div>
    <div class="dn-saring" style="margin-top:12px"><input type="search" placeholder="Cari nama" aria-label="Cari nama" value="${_dnE(HD.cari)}" oninput="HD.cari=this.value;hdSaring()">
      <select aria-label="Status" onchange="HD.status=this.value;hdSaring()">${_hdOpsi([["", "Semua Status"], ["Aktif", "Aktif"], ["Nonaktif", "Nonaktif"]], HD.status)}</select>
      <select aria-label="Kelengkapan" onchange="HD.lengkap=this.value;hdSaring()">${_hdOpsi([["", "Semua Kelengkapan Data"], ["b", "Belum Lengkap"], ["l", "Lengkap"], ["s", "Perlu diperbarui di SIMANTIF"]], HD.lengkap)}</select>
      <select aria-label="Status BPJS" onchange="HD.bpjs=this.value;hdSaring()">${_hdOpsi([["", "Semua Status BPJS"], ...HD_BPJS], HD.bpjs)}</select></div>
    <div id="hd-tabel"></div></section>`;
}
const _hdTblImpor = (k) => `<label class="dn-b ${k}" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.firstElementChild.click()}"><input type="file" accept=".xlsx,.xls,.csv" hidden onchange="hdBaca(this)">Impor Excel SIMANTIF</label>`;
function hdSaring() {
  const el = qs("hd-tabel"); if (!el) return;
  const c = HD.cari.trim().toLowerCase();
  const L = _hdPenerima().filter((x) => (!c || String(x.nama).toLowerCase().includes(c)) && (!HD.status || (x.status || "Aktif") === HD.status) && (!HD.bpjs || x.bpjs === HD.bpjs) && (!HD.lengkap || (HD.lengkap === "s" ? (x.beda || []).length : (HD.lengkap === "b") === !!_hdKurang(x).length)));
  qs("hd-judul").textContent = `Daftar Penerima Insentif (${L.length} total)`;
  el.innerHTML = L.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Nama / Lembaga</th><th>Jenis</th><th>Status</th><th>Verifikasi</th><th></th></tr></thead><tbody>${L.map((x) => {
    const k = _hdKurang(x), non = x.status === "Nonaktif", b = x.beda || [];
    return `<tr><td><b>${_dnE(x.nama)}</b><small>${_dnE(x.lembaga || HD_LEMBAGA)}</small>${k.length && !non ? `<small><span class="dn-c k" title="Kosong: ${_dnE(k.join(", "))}">${k.length} isian kosong</span></small>` : ""}${b.length ? `<small><span class="dn-c b">Perlu diperbarui di SIMANTIF</span> ${_dnE(b.join(", "))}</small>` : ""}</td>
      <td>${_dnE(x.jenis || HD_JENIS)}<small><b>${_dnRp(x.besaran)}</b>/bulan</small><small>BPJS: ${_dnE(_hdBpjs(x.bpjs))}</small></td>
      <td data-l="Status"><span><span class="dn-c ${non ? "m" : "h"}">${non ? "Nonaktif" : "Aktif"}</span>${non ? `<small>${_dnE(x.alasan || "")}${x.berhenti ? " · " + _dnTgl(x.berhenti) : ""}</small>` : ""}</span></td><td data-l="Verifikasi"><span class="dn-c ${/ditolak/i.test(x.verif) ? "m" : /ditetapkan|disetujui/i.test(x.verif) ? "h" : "k"}">${_dnE(x.verif || "Diajukan")}</span></td>
      <td><div class="dn-aksi">${b.length ? `<button class="dn-b kecil utama" onclick="hdBeres('${x.id}')">Sudah diperbarui</button>` : ""}<button class="dn-b kecil" onclick="hdForm('${x.id}')">Edit</button>${non ? `<button class="dn-b kecil" onclick="hdAktifkan('${x.id}')">Aktifkan</button>` : `<button class="dn-b kecil merah" onclick="hdNonaktif('${x.id}')">Nonaktifkan</button>`}</div></td></tr>`;
  }).join("")}</tbody></table></div>` : `<div class="dn-kosong">Tidak ada data yang cocok.</div>`;
}
function hdForm(id) {
  const x = id ? DN_ISI.honda[id] : { status: "Aktif", verif: "Diajukan", besaran: HD_BESARAN, bpjs: "Belum Terdaftar" };
  const pend = x.pend && !HD_PEND.some((p) => p[0] === x.pend) ? [...HD_PEND, [x.pend, x.pend]] : HD_PEND;
  openModal(`<h3>${id ? "Edit Data: " + _dnE(x.nama) : "Tambah penerima"}</h3><div class="dn-f">
    ${HD_ISI.map(([f, n, t, p]) => `<label class="${p ? "penuh" : ""}">${n}<input id="hd-${f}" type="${t || "text"}" ${f === "nik" ? 'maxlength="16" inputmode="numeric"' : f === "rek" || f === "hp" ? 'inputmode="numeric"' : ""} value="${_dnE(x[f] || "")}"></label>`).join("")}
    <label>Pendidikan Terakhir<select id="hd-pend">${_hdOpsi([["", "Pilih"], ...pend], x.pend || "")}</select></label>
    <label>Status BPJS Ketenagakerjaan<select id="hd-bpjs">${_hdOpsi(HD_BPJS, x.bpjs)}</select></label>
    <label>Nomor Kartu BPJS<input id="hd-noBpjs" value="${_dnE(x.noBpjs || "")}"></label>
    <label>TMT tugas (awal bertugas)<input id="hd-tmt" type="date" value="${_dnE(x.tmt || "")}"></label>
    <label>Insentif per bulan (Rp)<input id="hd-besaran" inputmode="numeric" value="${Number(x.besaran || 0).toLocaleString("id-ID")}"></label>
    <label>Verifikasi<select id="hd-verif">${_hdOpsi(["Diajukan", "Disetujui", "Ditetapkan", "Ditolak"].map((v) => [v, v]), x.verif)}</select></label></div>
    <div class="dn-aksi"><button class="dn-b utama" onclick="hdSimpanForm('${id || ""}',this)">Simpan perubahan</button><button class="dn-b" onclick="closeModal()">Batal</button>${id ? `<button class="dn-b merah" onclick="hdHapus('${id}')">Hapus</button>` : ""}</div>`, { lebar: true });
}
async function hdSimpanForm(id, btn) {
  const lama = id ? DN_ISI.honda[id] : null, x = { ...(lama || { status: "Aktif", jenis: HD_JENIS, lembaga: HD_LEMBAGA }) };
  [...HD_ISI.map((z) => z[0]), "pend", "bpjs", "noBpjs", "tmt", "verif"].forEach((f) => { x[f] = qs("hd-" + f).value.trim(); });
  x.besaran = Number(qs("hd-besaran").value.replace(/\D/g, "")) || 0;
  if (!x.nama) { toast("Nama belum diisi", "warn"); return; }
  if (x.nik && !/^\d{16}$/.test(x.nik)) { toast("NIK harus 16 angka", "warn"); return; }
  const kembar = x.nik && _hdPenerima().find((p) => p.id !== id && p.nik === x.nik);
  if (kembar) { toast(`NIK ini sudah dipakai ${kembar.nama}`, "warn"); return; }
  // isian yang dipegang petugas di SIMANTIF → ditandai supaya diubah juga di sana
  const NM = [...HD_ISI, ["pend", "Pendidikan Terakhir"], ["bpjs", "Status BPJS"], ["tmt", "TMT tugas"]];
  x.beda = lama ? [...new Set([...(lama.beda || []), ...NM.filter(([f]) => String(lama[f] || "") !== x[f]).map((z) => z[1])])] : ["Penerima baru"];
  btn.disabled = true;
  try { await _hdSimpan({ [id || "p:" + _dnId()]: x, ...(lama ? {} : _hdRiwayat(x.nama, "Penerima baru", "Ditambahkan di aplikasi")) }); closeModal(); toast("Data penerima disimpan", "ok"); hdGambar(); await _hdSinkronSatu(x); }
  catch (e) { btn.disabled = false; toast("Gagal menyimpan: " + e.message, "err"); }
}
async function _hdUbah(isi, pesan) { try { await _hdSimpan(isi); toast(pesan, "ok"); hdGambar(); const orang = Object.entries(isi).filter(([k, v]) => v && k.startsWith("p:")); if (orang.length === 1) await _hdSinkronSatu(orang[0][1]); return true; } catch (e) { toast("Gagal menyimpan: " + e.message, "err"); return false; } }
const hdBeres = (id) => _hdUbah({ [id]: { ...DN_ISI.honda[id], beda: [] } }, "Ditandai sudah diperbarui di SIMANTIF");
async function hdHapus(id) {
  const x = DN_ISI.honda[id];
  if (await konfirmasiTema(`Hapus ${x.nama} dari daftar di aplikasi ini? Kalau orangnya keluar, pakai Nonaktifkan supaya riwayatnya tetap ada. Data di SIMANTIF tidak ikut terhapus.`, { judul: "Hapus penerima", teksYa: "Ya, hapus" })) if (await _hdUbah({ [id]: null }, "Penerima dihapus")) closeModal();
}
function hdNonaktif(id) {
  const x = DN_ISI.honda[id];
  openModal(`<h3>Nonaktifkan: ${_dnE(x.nama)}</h3><div class="dn-pesan">Pindah ke lembaga yang masih termasuk program insentif? Jangan dinonaktifkan, pakai Mutasi Penerima, Pindah Lembaga.</div><div class="dn-f">
    <label class="penuh">Alasan<select id="hd-al" onchange="hdAlasan()">${_hdOpsi(HD_ALASAN, "")}</select></label>
    <label id="hd-tb-w">Tanggal berhenti / meninggal / mutasi<input id="hd-tb" type="date" max="${_dnHariIni()}"></label><label id="hd-tm-w" hidden>Tempat meninggal<input id="hd-tm" maxlength="100"></label>
    <label class="penuh">Keterangan<textarea id="hd-ket" rows="2"></textarea></label></div>
    <p class="dn-ket">Berhenti tanggal 15 ke atas: bulan itu masih dibayar penuh. Tanggal 1 sampai 14: bulan itu tidak dibayar.</p>
    <div class="dn-aksi"><button class="dn-b merah" onclick="hdSimpanNonaktif('${id}',this)">Nonaktifkan</button><button class="dn-b" onclick="closeModal()">Batal</button></div>`);
}
function hdAlasan() { const a = qs("hd-al").value; qs("hd-tb-w").hidden = !HD_PERLU_TGL.includes(a); qs("hd-tm-w").hidden = a !== "Meninggal Dunia"; }
async function hdSimpanNonaktif(id, btn) {
  const a = qs("hd-al").value, perlu = HD_PERLU_TGL.includes(a), tb = perlu ? qs("hd-tb").value : "", ket = qs("hd-ket").value.trim(), x = DN_ISI.honda[id];
  if (perlu && !tb) { toast("Tanggal berhenti wajib diisi", "warn"); return; }
  btn.disabled = true;
  if (await _hdUbah({ [id]: { ...x, status: "Nonaktif", alasan: a, berhenti: tb, tempatM: a === "Meninggal Dunia" ? qs("hd-tm").value.trim() : "", ket, beda: [...new Set([...(x.beda || []), "Status nonaktif"])] }, ..._hdRiwayat(x.nama, "Nonaktifkan", [a, _dnTgl(tb), ket].filter(Boolean).join(" · ")) }, "Penerima dinonaktifkan")) closeModal(); else btn.disabled = false;
}
async function hdAktifkan(id) {
  const x = DN_ISI.honda[id];
  if (await konfirmasiTema(`Aktifkan lagi ${x.nama}?`, { judul: "Aktifkan penerima", teksYa: "Ya, aktifkan" })) await _hdUbah({ [id]: { ...x, status: "Aktif", alasan: "", berhenti: "", tempatM: "", beda: [...new Set([...(x.beda || []).filter((b) => b !== "Status nonaktif"), "Status aktif"])] }, ..._hdRiwayat(x.nama, "Aktifkan", "") }, "Penerima aktif lagi");
}

// ── Sinkron label Honda di Data Guru (SIMANTIF yang jadi acuan) ──
// Cocok lewat: pilihan tangan (x.guru) → NIK → nama tanpa gelar. Guru yang sudah berlabel Honda di salah satu ruangnya dibiarkan (pembagian per jenjang itu pilihan pengguna).
const _hdNmG = (s) => _hdNm(String(s || "").replace(/^((ust(adz|adzah|z|zh)?|drs?|dra|hj?|kh|ir|prof)\.?\s+)+/i, "")).replace(/\b(muhammad|muhamad|mohammad|mohamad|muh|moh|mhd|m)\b/g, "m").replace(/ /g, "");
async function _hdMuatGuru() {
  try { const r = await supaSemua.from("guru").select("id,nama,nip_nik,ruang,status_aktif,ruang_nonaktif,penerima_honda,honda_ruang"); if (r.error) throw r.error; HD.guru = r.data || []; HD.galatGuru = ""; }
  catch (e) { HD.guru = null; HD.galatGuru = e.message || String(e); }
}
// Data Guru punya baris ganda (salinan lama yang nonaktif), jadi hanya baris aktif yang dicocokkan; hasilnya bisa lebih dari satu baris.
const _hdGuruAktif = () => (HD.guru || []).filter((g) => g.status_aktif);
function _hdGuruDari(x) {
  const G = _hdGuruAktif(), m = _hdNmG(x.nama);
  return G.filter((g) => g.id === x.guru || (x.nik && String(g.nip_nik || "").replace(/\D/g, "") === x.nik) || (m && _hdNmG(g.nama) === m));
}
// beda ejaan paling banyak 2 huruf (mis. Reizky / Riezky) → hanya diusulkan, tetap dipilih di layar
function _hdBeda(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
const _hdMirip = (x, G) => { const m = _hdNmG(x.nama), c = m.length > 7 ? G.filter((g) => _hdBeda(m, _hdNmG(g.nama)) <= 2) : []; return c.length === 1 ? c[0].id : ""; };
const _hdRuangG = (g) => (g.ruang && g.ruang.length ? g.ruang : ["Pa"]);
const _hdLabel = (g, r) => (r in (g.honda_ruang || {}) ? g.honda_ruang[r] : r === "Pa" ? g.penerima_honda : null);
function _hdSelisih() {
  const kena = new Map(), lepas = []; _hdPenerima().forEach((x) => { const L = _hdGuruDari(x); if (L.length) L.forEach((g) => { if (x.status !== "Nonaktif" || !kena.has(g.id)) kena.set(g.id, x); }); else if (x.status !== "Nonaktif") lepas.push(x); });
  const pasang = [], copot = [];
  _hdGuruAktif().forEach((g) => {
    const x = kena.get(g.id), dapat = !!x && x.status !== "Nonaktif", L = _hdRuangG(g).map((r) => _hdLabel(g, r));
    if (dapat && !L.some((v) => v === true)) pasang.push(g); else if (!dapat && L.some((v) => v === true)) copot.push(g);
  });
  return { pasang, copot, lepas, cocok: new Set([...kena.values()].filter((x) => x.status !== "Nonaktif").map((x) => x.id)).size };
}
function _hdKartuLabel() {
  if (!_hdPenerima().length) return "";
  if (!HD.guru) return HD.galatGuru ? `<div class="dn-pesan bahaya">Data Guru gagal dimuat, label Honda belum bisa dicocokkan: ${_dnE(HD.galatGuru)}</div>` : "";
  const s = _hdSelisih(), n = s.pasang.length + s.copot.length;
  return `<div class="dn-pesan ${n ? "" : "ok"}" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><span><b>Label Honda di Data Guru:</b> ${n ? `${n} guru belum sama.` : `sudah sama untuk ${s.cocok} guru.`}${s.lepas.length ? ` ${s.lepas.length} penerima tidak ditemukan di Data Guru.` : ""}</span>${n || s.lepas.length ? `<button class="dn-b kecil ${n ? "utama" : ""}" onclick="hdSinkron()">${n ? "Periksa dan sinkronkan" : "Lihat nama"}</button>` : ""}</div>`;
}
function hdSinkron() {
  const s = _hdSelisih(), dipakai = new Set(_hdPenerima().flatMap(_hdGuruDari).map((g) => g.id)), sisa = _hdGuruAktif().filter((g) => !dipakai.has(g.id)).sort((a, b) => a.nama.localeCompare(b.nama)), nm = (L) => L.map((g) => _dnE(g.nama)).join(", ");
  openModal(`<h3>Sinkronkan label Honda</h3><p class="dn-ket">Data SIMANTIF jadi acuan. Guru yang sudah berlabel Honda di salah satu jenjangnya tidak diubah.</p><div class="dn">
    ${s.pasang.length ? `<div class="dn-pesan ok"><b>Jadi Honda (${s.pasang.length}):</b> ${nm(s.pasang)}</div>` : ""}${s.copot.length ? `<div class="dn-pesan bahaya"><b>Jadi Non-Honda (${s.copot.length}):</b> ${nm(s.copot)}. Periksa dulu apakah namanya hanya beda tulisan dengan daftar di bawah.</div>` : ""}
    ${s.lepas.length ? `<div class="dn-pesan"><b>Tidak ditemukan di Data Guru (${s.lepas.length}).</b> Kalau orangnya ada dengan tulisan nama lain, pilih namanya. Nama yang mirip sudah dipilihkan.</div><div class="dn-f">${s.lepas.map((x) => ({ ...x, usul: _hdMirip(x, sisa) })).map((x) => `<label>${_dnE(x.nama)}<select data-hd-pasang="${x.id}"><option value="">Tidak ada di Data Guru</option>${sisa.map((g) => `<option value="${g.id}" ${g.id === x.usul ? "selected" : ""}>${_dnE(g.nama)}</option>`).join("")}</select></label>`).join("")}</div>` : ""}
    <div class="dn-aksi"><button class="dn-b utama" onclick="hdJalanSinkron(this)">Sinkronkan</button><button class="dn-b" onclick="closeModal()">Batal</button></div></div>`, { lebar: true });
}
async function _hdTulisLabel(L, nilai) {
  for (const g of L) {
    const R = _hdRuangG(g), isi = { honda_ruang: { ...(g.honda_ruang || {}), ...Object.fromEntries(R.map((r) => [r, nilai])) } }; if (R.includes("Pa")) isi.penerima_honda = nilai;
    const r = await supaSemua.from("guru").update(isi).eq("id", g.id).select("id"); if (r.error) throw r.error; if (!(r.data || []).length) throw new Error(`Data Guru ${g.nama} tidak bisa diubah`);
    Object.assign(g, isi);
  }
}
async function hdJalanSinkron(btn) {
  btn.disabled = true;
  try {
    const isi = {}, pakai = new Set();
    for (const el of document.querySelectorAll("[data-hd-pasang]")) if (el.value) { if (pakai.has(el.value)) throw new Error("Satu guru dipilih untuk dua penerima"); pakai.add(el.value); isi[el.dataset.hdPasang] = { ...DN_ISI.honda[el.dataset.hdPasang], guru: el.value }; }
    if (Object.keys(isi).length) await _hdSimpan(isi);
    const s = _hdSelisih(); await _hdTulisLabel(s.pasang, true); await _hdTulisLabel(s.copot, false);
    closeModal(); toast(`Label Honda disamakan: ${s.pasang.length} jadi Honda, ${s.copot.length} jadi Non-Honda`, "ok");
  } catch (e) { btn.disabled = false; toast("Gagal menyinkronkan: " + (e.message || e), "err"); }
  hdGambar();
}
// satu orang, dipanggil otomatis setelah ditambah / dinonaktifkan / diaktifkan di halaman Honda
async function _hdSinkronSatu(x) {
  if (!HD.guru) return; const G = _hdGuruDari(x), s = _hdSelisih(), P = s.pasang.filter((g) => G.includes(g)), C = s.copot.filter((g) => G.includes(g)); if (!P.length && !C.length) return;
  try { await _hdTulisLabel(P, true); await _hdTulisLabel(C, false); hdGambar(); }
  catch (e) { toast("Label Honda di Data Guru gagal diubah: " + (e.message || e), "err"); }
}

// ── Impor ──
const HD_KOLOM = [["kosong", /masih kosong/], ["ibu", /ibu/], ["berhenti", /(tanggal|tgl).*(berhenti|nonaktif|meninggal)/], ["alasan", /alasan/], ["noBpjs", /(^no|nomor|kartu|kpj).*(bpjs|kpj)|^(kpj|bpjs)$/], ["bpjs", /bpjs/], ["lembaga", /^(nama )?lembaga$/], ["nama", /^nama( lengkap| penerima| guru| tutor)?( .*tanpa gelar.*)?$/], ["nuptk", /nuptk/], ["nik", /^(nik|no nik|nomor induk kependudukan)/], ["tempat", /tempat.*lahir/], ["tgl", /(tanggal|tgl).*lahir/], ["rek", /rekening/], ["hp", /(\bhp\b|telepon|telp|whatsapp|\bwa\b|handphone)/], ["email", /e ?mail/], ["alamat", /alamat/], ["pend", /pendidikan/], ["tmt", /\btmt\b|awal bertugas/], ["verif", /verifikasi/], ["status", /^status( partisipasi| penerima| aktif)?$/], ["besaran", /besaran|insentif per bulan|nominal/], ["jenis", /^(nama )?jenis( insentif)?$/]];
function _hdTglBaca(v) {
  if (v === "" || v == null) return "";
  if (v instanceof Date) return isNaN(v) ? "" : `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(v.getDate()).padStart(2, "0")}`;
  if (typeof v === "number" && v > 1000 && v < 80000) return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10);
  const s = String(v).trim(), P = (y, m, d) => (+m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : "");
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return P(m[1], m[2], m[3]);
  m = s.match(/^(\d{1,2})[-\/. ](\d{1,2})[-\/. ](\d{4})/); if (m) return P(m[3], m[2], m[1]);
  m = s.match(/^(\d{1,2})[ -]([a-z]+)[ -](\d{4})/i); if (m) { const i = DN_BLN.findIndex((b) => b.toLowerCase().slice(0, 3) === m[2].toLowerCase().slice(0, 3)); if (i >= 0) return P(m[3], i + 1, m[1]); }
  return "";
}
function hdUrai(wb) {
  let baik = null;
  wb.SheetNames.forEach((sn) => {
    const R = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "", raw: true });
    R.slice(0, 20).forEach((r, i) => {
      const peta = {}, asing = [];
      r.forEach((h, c) => { const t = String(h).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (!t || /^no$/.test(t)) return; const k = HD_KOLOM.find(([f, re]) => peta[f] == null && re.test(t)); if (k) peta[k[0]] = c; else asing.push(String(h).trim()); });
      const n = Object.keys(peta).length; if (peta.nama != null && n >= 2 && (!baik || n > baik.n)) baik = { n, peta, asing, isi: R.slice(i + 1) };
    });
  });
  if (!baik) return null;
  const L = baik.isi.map((r) => {
    const x = {}; for (const [f, c] of Object.entries(baik.peta)) x[f] = ["tgl", "berhenti", "tmt"].includes(f) ? _hdTglBaca(r[c]) : f === "besaran" ? Number(String(r[c]).replace(/[.,]00$/, "").replace(/\D/g, "")) || 0 : String(r[c] ?? "").trim().replace(/^'/, "");
    if (x.nik) x.nik = x.nik.replace(/\D/g, "");
    if ("status" in x) x.status = /non|berhenti|keluar/i.test(x.status) ? "Nonaktif" : "Aktif";
    if ("bpjs" in x) x.bpjs = /disdik|dinas/i.test(x.bpjs) ? "Terdaftar Disdik" : /lain/i.test(x.bpjs) ? "Terdaftar Tempat Lain" : x.bpjs ? "Belum Terdaftar" : "";
    if ("kosong" in x) x.kosong = x.kosong || "-";
    if (x.pend) x.pend = (HD_PEND.find(([k]) => new RegExp("^" + k + "\\b", "i").test(x.pend)) || [""])[0];
    return x;
  }).filter((x) => x.nama && /[a-z]{2}/i.test(x.nama) && !/^(jumlah|total|mengetahui|catatan)\b/i.test(x.nama));
  return { L, asing: baik.asing, kolom: Object.keys(baik.peta) };
}
async function hdBaca(inp) {
  const f = inp.files[0]; inp.value = ""; if (!f) return;
  try {
    const h = hdUrai(XLSX.read(await f.arrayBuffer(), { type: "array" }));
    if (!h || !h.L.length) { toast("Kolom Nama tidak ditemukan di file ini. Pakai file Unduh Data (Excel) dari SIMANTIF.", "err"); return; }
    const P = _hdPenerima(), kena = new Set(); let baru = 0; const isi = {}, ganda = [];
    h.L.forEach((x) => {
      const nm = P.filter((p) => _hdNm(p.nama) === _hdNm(x.nama)), l = (x.nik && P.find((p) => p.nik === x.nik)) || (nm.length === 1 && !(x.nik && nm[0].nik) ? nm[0] : null);
      if (l && kena.has(l.id)) { ganda.push(x.nama); return; }
      const bersih = Object.fromEntries(Object.entries(x).filter(([, v]) => v !== "" && v !== 0));
      if (l) { kena.add(l.id); isi[l.id] = { ..._hdTanpaId(l), ...bersih, beda: [] }; }
      else { baru++; isi["p:" + _dnId()] = { status: "Aktif", verif: "Disetujui", jenis: HD_JENIS, lembaga: HD_LEMBAGA, besaran: HD_BESARAN, ...bersih, beda: [] }; }
    });
    HD.impor = isi; const nyangkut = P.filter((p) => !kena.has(p.id)), adaBeda = P.filter((p) => kena.has(p.id) && (p.beda || []).length), rusak = h.L.filter((x) => x.nik && x.nik.length !== 16);
    const nmK = Object.fromEntries([...HD_ISI.map((z) => [z[0], z[1]]), ["pend", "Pendidikan"], ["bpjs", "Status BPJS"], ["noBpjs", "Nomor BPJS"], ["tmt", "TMT"], ["status", "Status"], ["verif", "Verifikasi"], ["alasan", "Alasan nonaktif"], ["berhenti", "Tanggal berhenti"], ["besaran", "Insentif"], ["jenis", "Jenis"], ["lembaga", "Lembaga"], ["kosong", "Data yang masih kosong"]]);
    openModal(`<h3>Periksa sebelum mengimpor</h3><div class="dn"><div class="dn-angka"><div><span>Penerima baru</span><b>${baru}</b></div><div><span>Diperbarui</span><b>${kena.size}</b></div></div>
      <p class="dn-ket">Kolom terbaca: ${h.kolom.map((k) => _dnE(nmK[k] || k)).join(", ")}.${h.asing.length ? ` Tidak dipakai: ${h.asing.map(_dnE).join(", ")}.` : ""}</p>
      ${adaBeda.length ? `<div class="dn-pesan bahaya">Perubahan yang belum dipindah ke SIMANTIF akan tertimpa: ${adaBeda.map((x) => _dnE(x.nama)).join(", ")}.</div>` : ""}
      ${rusak.length ? `<div class="dn-pesan bahaya">NIK tidak 16 angka: ${rusak.map((x) => _dnE(x.nama)).join(", ")}.</div>` : ""}
      ${ganda.length ? `<div class="dn-pesan">Baris kembar dilewati: ${ganda.map(_dnE).join(", ")}.</div>` : ""}
      ${nyangkut.length ? `<div class="dn-pesan">Ada di aplikasi, tidak ada di file (dibiarkan): ${nyangkut.map((x) => _dnE(x.nama)).join(", ")}.</div>` : ""}
      <div class="dn-aksi"><button class="dn-b utama" onclick="hdImpor(this)">Impor ${Object.keys(isi).length} orang</button><button class="dn-b" onclick="closeModal()">Batal</button></div></div>`, { lebar: true });
  } catch (e) { toast("File tidak bisa dibaca: " + e.message, "err"); }
}
async function hdImpor(btn) { btn.disabled = true; if (await _hdUbah(HD.impor, `${Object.keys(HD.impor).length} penerima diimpor`)) { HD.impor = null; closeModal(); await _hdMuatGuru(); hdGambar(); const s = _hdSelisih(); if (s.pasang.length + s.copot.length + s.lepas.length) hdSinkron(); } else btn.disabled = false; }
async function hdDariGuru(btn) {
  btn.disabled = true;
  try {
    const r = await supaSemua.from("guru").select("*").eq("status_aktif", true); if (r.error) throw r.error;
    const L = (r.data || []).filter((g) => g.penerima_honda === true || Object.values(g.honda_ruang || {}).some((v) => v === true));
    if (!L.length) { toast("Belum ada guru bertanda Honda di Data Guru", "warn"); btn.disabled = false; return; }
    const isi = Object.fromEntries(L.map((g) => { const nk = String(g.nip_nik || "").replace(/\D/g, ""); return ["p:" + _dnId(), { nama: g.nama, nik: nk.length === 16 ? nk : "", tempat: g.tempat_lahir || "", tgl: _hdTglBaca(g.tanggal_lahir), rek: String(g.no_rekening || ""), hp: g.no_wa || "", email: g.email || "", tmt: _hdTglBaca(g.tmt), status: "Aktif", verif: "Disetujui", jenis: HD_JENIS, lembaga: HD_LEMBAGA, besaran: HD_BESARAN, bpjs: "", beda: [] }]; }));
    if (await konfirmasiTema(`Salin ${L.length} guru bertanda Honda dari Data Guru? Cocokkan lagi dengan SIMANTIF sesudahnya.`, { judul: "Ambil dari Data Guru", teksYa: "Ya, salin" })) await _hdUbah(isi, `${L.length} penerima disalin`);
  } catch (e) { toast("Gagal mengambil Data Guru: " + (e.message || e), "err"); }
  btn.disabled = false;
}

// ── PDF & WA ──
const _hdLembagaKop = () => "PKBM Al-Umm Barabai"; // di SIMANTIF lembaganya PKBM, bukan nama ruang
function hdEkspor() {
  openModal(`<h3>Ekspor PDF penerima Honda</h3><div class="dn-f"><label class="cek penuh"><input type="checkbox" id="hd-x-non"> Sertakan yang nonaktif</label><label class="cek penuh"><input type="checkbox" id="hd-x-nik"> Sertakan NIK dan nomor rekening</label></div>
    <p class="dn-ket">NIK dan rekening adalah data pribadi. Sertakan hanya bila memang diminta.</p><div class="dn-aksi"><button class="dn-b utama" onclick="hdPdf()">Buat PDF</button><button class="dn-b" onclick="closeModal()">Batal</button></div>`);
}
function hdHtmlPdf(L, pribadi) {
  const logo = typeof urlLogoSekolah === "function" ? urlLogoSekolah() : "", adaNon = L.some((x) => x.status === "Nonaktif");
  const tot = L.filter((x) => x.status !== "Nonaktif").reduce((a, x) => a + (Number(x.besaran) || 0), 0), k = 4 + (pribadi ? 2 : 0) + (adaNon ? 1 : 0);
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Penerima_Honda_${_dnHariIni()}</title><style>@page{size:A4 ${pribadi ? "landscape" : "portrait"};margin:12mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:10pt/1.4 "Segoe UI",Arial,sans-serif;color:#12281f;margin:0}
    .kop{display:flex;align-items:center;gap:12px;padding-bottom:9px;margin-bottom:12px;border-bottom:1.5pt solid #0f6b55;box-shadow:0 2.5pt 0 #d4a64a}.kop img{width:16mm;height:16mm;object-fit:contain}.kop b{display:block;font-size:9pt;color:#0f6b55}.kop h1{font:700 17pt/1.2 Georgia,serif;margin:1px 0}.kop span{color:#526860;font-size:9.5pt}
    table{width:100%;border-collapse:collapse}thead{display:table-header-group}tr{break-inside:avoid}th{background:#0f6b55;color:#fff;font-size:9pt;text-align:left;padding:6px 7px}td{border-bottom:.6pt solid #cfe0d8;padding:5.5px 7px}.r{text-align:right;white-space:nowrap}td.n{font-weight:600}tr.t td{font-weight:700;border-top:1.2pt solid #d4a64a}.kk{margin-top:12px;font-size:8.5pt;color:#526860}@media screen{body{padding:14px;max-width:${pribadi ? 1080 : 820}px;margin:auto}}</style></head><body>
    <div class="kop">${logo ? `<img src="${_dnE(new URL(logo, document.baseURI).href)}" alt="">` : ""}<div><b>${_dnE(_hdLembagaKop())}</b><h1>Daftar Penerima Honda</h1><span>Insentif Dinas Pendidikan Kabupaten Hulu Sungai Tengah · ${_dnTgl(_dnHariIni())}</span></div></div>
    <table><thead><tr><th>No</th><th>Nama</th>${pribadi ? "<th>NIK</th><th>No. Rekening</th>" : ""}<th>Jenis</th>${adaNon ? "<th>Status</th>" : ""}<th class="r">Insentif per bulan</th></tr></thead><tbody>${L.map((x, i) => `<tr><td>${i + 1}</td><td class="n">${_dnE(x.nama)}</td>${pribadi ? `<td>${_dnE(x.nik || "–")}</td><td>${_dnE(x.rek || "–")}</td>` : ""}<td>${_dnE(x.jenis || HD_JENIS)}</td>${adaNon ? `<td>${_dnE(x.status || "Aktif")}</td>` : ""}<td class="r">${x.status === "Nonaktif" ? "–" : _dnRp(x.besaran)}</td></tr>`).join("")}<tr class="t"><td colspan="${k - 1}">Jumlah ${L.filter((x) => x.status !== "Nonaktif").length} penerima aktif</td><td class="r">${_dnRp(tot)}</td></tr></tbody></table>
    <script>onload=function(){setTimeout(function(){print()},350)}<\/script></body></html>`;
}
function hdPdf() {
  const L = qs("hd-x-non").checked ? _hdPenerima() : _hdAktif(), html = hdHtmlPdf(L, qs("hd-x-nik").checked);
  const w = window.open("", "_blank"); if (!w) { toast("Izinkan jendela baru untuk membuat PDF", "err"); return; }
  w.document.open(); w.document.write(html); w.document.close(); closeModal(); toast('Pilih "Simpan sebagai PDF" di jendela cetak', "ok");
}
const hdTeksWa = () => { const L = _hdAktif(); return `*Daftar Penerima Honda*\n${_hdLembagaKop()}\nPer ${_dnTgl(_dnHariIni())}\n\n${L.map((x, i) => `${i + 1}. ${x.nama}`).join("\n")}\n\nJumlah: ${L.length} orang`; };
function hdWa() {
  openModal(`<h3>Kirim nama lewat WA</h3><p class="dn-ket">Hanya nama penerima aktif. Teksnya bisa diubah dulu.</p><div class="dn-f"><label class="penuh">Isi pesan<textarea id="hd-wa" rows="14">${_dnE(hdTeksWa())}</textarea></label></div>
    <div class="dn-aksi"><button class="dn-b utama" onclick="window.open('https://wa.me/?text='+encodeURIComponent(qs('hd-wa').value),'_blank','noopener')">Buka WhatsApp</button><button class="dn-b" onclick="navigator.clipboard.writeText(qs('hd-wa').value).then(()=>toast('Pesan disalin','ok'),()=>toast('Gagal menyalin','err'))">Salin pesan</button><button class="dn-b" onclick="closeModal()">Tutup</button></div>`);
}

// ── Antrean Calon ──
function _hdHalC() {
  const L = _hdSemua("c").sort((a, b) => String(a.nama).localeCompare(b.nama));
  return `<section class="dn-kartu"><div class="dn-kepala"><div><h3>Daftar Calon Penerima</h3><p class="dn-ket">Tutor yang memenuhi syarat, tetapi belum ada anggarannya. Mencatat calon bukan jaminan menerima insentif.</p></div><button class="dn-b utama" onclick="hdFormC()">Usulkan calon</button></div>
    ${L.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Nama</th><th>Pendidikan</th><th>SK dan Dapodik</th><th>Verifikasi</th><th></th></tr></thead><tbody>${L.map((x) => `<tr><td><b>${_dnE(x.nama)}</b><small>${_dnE(HD_JENIS)} · ${_dnE(HD_LEMBAGA)}</small></td><td data-l="Pendidikan">${_dnE((HD_PEND.find((p) => p[0] === x.pend) || ["", "–"])[1])}</td><td data-l="SK dan Dapodik"><span>${_dnE(x.nosk || "SK belum diisi")}<small>${x.dapodik === "Ya" ? "Terdaftar di Dapodik" : x.dapodik === "Tidak" ? "Belum di Dapodik" : "Dapodik belum diisi"}</small></span></td><td data-l="Verifikasi"><span class="dn-c ${x.verif === "Layak" ? "h" : x.verif === "Tidak Layak" ? "m" : "k"}">${_dnE(x.verif)}</span></td><td><div class="dn-aksi"><button class="dn-b kecil" onclick="hdFormC('${x.id}')">Rincian</button>${x.verif === "Layak" ? `<button class="dn-b kecil utama" onclick="hdJadikan('${x.id}')">Jadikan penerima</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>` : `<div class="dn-kosong">Belum ada calon penerima.</div>`}</section>`;
}
function hdFormC(id) {
  const x = id ? DN_ISI.honda[id] : { verif: "Menunggu" }, i = (f, n, t, a) => `<label>${n}<input id="hc-${f}" type="${t || "text"}" ${a || ""} value="${_dnE(x[f] || "")}"></label>`;
  openModal(`<h3>${id ? "Rincian calon" : "Usulkan Calon Penerima Baru"}</h3><div class="dn-f">${i("nama", "Nama Lengkap (sesuai KTP, tanpa gelar)", "", 'maxlength="120"')}${i("nik", "NIK (disarankan, 16 digit)", "", 'maxlength="16" inputmode="numeric"')}${i("tempat", "Tempat Lahir")}${i("tgl", "Tanggal Lahir", "date")}
    <label>Pendidikan Terakhir<select id="hc-pend">${_hdOpsi([["", "Pilih"], ...HD_PEND], x.pend || "")}</select></label>${i("nosk", "No. SK awal diangkat Guru Tetap Yayasan")}${i("tglsk", "Tanggal SK", "date")}
    <label>Sudah terdaftar di Dapodik?<select id="hc-dapodik">${_hdOpsi([["", "Pilih"], ["Ya", "Ya"], ["Tidak", "Tidak"]], x.dapodik || "")}</select></label>${i("namadap", "Nama persis seperti di Dapodik")}
    <label>Verifikasi<select id="hc-verif">${_hdOpsi([["Menunggu", "Menunggu verifikasi"], ["Perlu Dilengkapi", "Perlu dilengkapi"], ["Layak", "Layak"], ["Tidak Layak", "Tidak Layak"]], x.verif)}</select></label></div>
    <p class="dn-ket">Foto ijazah, SK, dan Dapodik diunggah langsung di SIMANTIF.</p>
    <div class="dn-aksi"><button class="dn-b utama" onclick="hdSimpanC('${id || ""}',this)">Simpan calon</button><button class="dn-b" onclick="closeModal()">Batal</button>${id ? `<button class="dn-b merah" onclick="hdHapusLain('${id}','calon ini')">Hapus</button>` : ""}</div>`, { lebar: true });
}
async function hdSimpanC(id, btn) {
  const x = {}; ["nama", "nik", "tempat", "tgl", "pend", "nosk", "tglsk", "dapodik", "namadap", "verif"].forEach((f) => { x[f] = qs("hc-" + f).value.trim(); });
  x.nama = x.nama.toUpperCase().replace(/\s+/g, " ");
  if (!x.nama) { toast("Nama belum diisi", "warn"); return; } if (x.nik && !/^\d{16}$/.test(x.nik)) { toast("NIK harus 16 angka", "warn"); return; }
  btn.disabled = true; if (await _hdUbah({ [id || "c:" + _dnId()]: x, ...(id ? {} : _hdRiwayat(x.nama, "Usulan calon", "")) }, "Calon disimpan")) closeModal(); else btn.disabled = false;
}
async function hdJadikan(id) {
  const x = DN_ISI.honda[id];
  if (await konfirmasiTema(`Pindahkan ${x.nama} dari calon menjadi penerima?`, { judul: "Jadikan penerima", teksYa: "Ya, jadikan" })) await _hdUbah({ [id]: null, ["p:" + _dnId()]: { nama: x.nama, nik: x.nik, tempat: x.tempat, tgl: x.tgl, pend: x.pend, status: "Aktif", verif: "Diajukan", jenis: HD_JENIS, lembaga: HD_LEMBAGA, besaran: HD_BESARAN, bpjs: "Belum Terdaftar", beda: [] }, ..._hdRiwayat(x.nama, "Penerima baru", "Dari antrean calon") }, "Calon menjadi penerima");
}
async function hdHapusLain(id, apa) { if (await konfirmasiTema(`Hapus ${apa} dari aplikasi? Data di SIMANTIF tidak ikut terhapus.`, { judul: "Hapus", teksYa: "Ya, hapus" })) if (await _hdUbah({ [id]: null }, "Data dihapus")) closeModal(); }

// ── Mutasi Penerima ──
function _hdHalM() {
  const R = _hdSemua("m").sort((a, b) => String(b.tgl).localeCompare(a.tgl) || b.id.localeCompare(a.id)), S = ["Belum dikirim", "Diajukan", "Disetujui", "Ditolak"];
  return `<div class="dn-pilih"><button aria-pressed="${HD.sub === "pindah"}" onclick="HD.sub='pindah';hdGambar()">Pindah Lembaga</button><button aria-pressed="${HD.sub === "riwayat"}" onclick="HD.sub='riwayat';hdGambar()">Riwayat Usulan</button></div>
  ${HD.sub === "pindah" ? `<section class="dn-kartu"><h3>Usulkan Pindah Lembaga</h3><p class="dn-ket">Untuk penerima yang pindah tempat mengajar dan masih di HST, bukan keluar program.</p><div class="dn-f">
    <label>Penerima yang pindah<select id="hm-id"><option value="">Pilih nama</option>${_hdAktif().map((x) => `<option value="${x.id}">${_dnE(x.nama)}</option>`).join("")}</select></label><label>Lembaga tujuan<input id="hm-tujuan"></label><label class="penuh">Alasan atau catatan<input id="hm-ket" placeholder="mis. pindah tugas mengajar per semester ini"></label></div>
    <button class="dn-b utama" onclick="hdPindah(this)">Simpan usulan pindah</button></section>`
  : `<section class="dn-kartu"><h3>Riwayat Usulan (${R.length})</h3><p class="dn-ket">Ubah statusnya setelah usulan dikirim atau dijawab di SIMANTIF.</p>${R.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Tanggal</th><th>Nama</th><th>Tipe</th><th>Keterangan</th><th>Oleh</th><th>Status</th></tr></thead><tbody>${R.map((x) => `<tr><td data-l="Tanggal">${_dnTgl(x.tgl)}</td><td><b>${_dnE(x.nama)}</b></td><td data-l="Tipe">${_dnE(x.tipe)}</td><td>${_dnE(x.ket || "–")}</td><td data-l="Oleh">${_dnE(x.oleh)}</td><td><select aria-label="Status usulan ${_dnE(x.nama)}" onchange="hdStatusM('${x.id}',this.value)">${_hdOpsi(S.map((s) => [s, s]), x.status)}</select></td></tr>`).join("")}</tbody></table></div>` : `<div class="dn-kosong">Belum ada riwayat usulan.</div>`}</section>`}`;
}
async function hdPindah(btn) {
  const id = qs("hm-id").value, tj = qs("hm-tujuan").value.trim(), ket = qs("hm-ket").value.trim();
  if (!id || !tj) { toast("Pilih nama dan isi lembaga tujuan", "warn"); return; }
  btn.disabled = true; const x = DN_ISI.honda[id]; HD.sub = "riwayat";
  if (!(await _hdUbah({ [id]: { ...x, beda: [...new Set([...(x.beda || []), "Pindah lembaga"])] }, ..._hdRiwayat(x.nama, "Pindah lembaga", `Ke ${tj}${ket ? " · " + ket : ""}`) }, "Usulan pindah dicatat"))) { HD.sub = "pindah"; btn.disabled = false; }
}
const hdStatusM = (id, s) => _hdUbah({ [id]: { ...DN_ISI.honda[id], status: s } }, "Status usulan disimpan");

// ── BPJS & Surat ──
function _hdHalB() {
  const L = _hdSemua("b").sort((a, b) => !!a.kirim - !!b.kirim || String(a.nama).localeCompare(b.nama)), W = _hdPenerima().filter((x) => x.status === "Nonaktif" && x.alasan === "Meninggal Dunia"), belum = L.filter((x) => !x.kirim).length;
  return `<div class="dn-pilih"><button aria-pressed="${HD.subB === "konf"}" onclick="HD.subB='konf';hdGambar()">Konfirmasi BPJS</button><button aria-pressed="${HD.subB === "surat"}" onclick="HD.subB='surat';hdGambar()">Surat keterangan meninggal</button></div>
  ${HD.subB === "konf" ? `<section class="dn-kartu"><div class="dn-kepala"><div><h3>Konfirmasi data BPJS</h3><p class="dn-ket">${belum} belum dikirim, ${L.length - belum} sudah dikirim di SIMANTIF. Siapkan jawabannya di sini, lalu kirim di SIMANTIF.</p></div><button class="dn-b utama" onclick="hdFormB()">Tambah nama</button></div>
    ${L.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Nama</th><th>Masalah</th><th>Jawaban</th><th>Status</th><th></th></tr></thead><tbody>${L.map((x) => `<tr><td><b>${_dnE(x.nama)}</b><small>${x.nik ? "NIK " + _dnE(x.nik) : ""}</small></td><td>${_dnE((HD_KONF[x.tipe] || [""])[0])}</td><td>${_dnE(x.jawab || "Belum dijawab")}<small>${_dnE(x.ket || "")}</small></td><td data-l="Status"><span class="dn-c ${x.kirim ? "h" : "k"}">${x.kirim ? "Sudah dikirim" : "Belum dikirim"}</span></td><td><div class="dn-aksi"><button class="dn-b kecil" onclick="hdFormB('${x.id}')">Isi jawaban</button>${x.jawab && !x.kirim ? `<button class="dn-b kecil utama" onclick="hdKirimB('${x.id}')">Sudah dikirim</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>` : `<div class="dn-kosong">Belum ada nama yang dicatat. Lihat daftarnya di SIMANTIF, menu BPJS & Surat.</div>`}</section>`
  : `<section class="dn-kartu"><h3>Surat keterangan meninggal</h3><p class="dn-ket">Nama muncul di sini setelah dinonaktifkan dengan alasan Meninggal Dunia. Suratnya diusulkan dan diunduh di SIMANTIF.</p>${W.length ? `<div class="dn-gulung"><table class="dn-hp"><thead><tr><th>Nama</th><th>Meninggal</th><th>Tempat</th></tr></thead><tbody>${W.map((x) => `<tr><td><b>${_dnE(x.nama)}</b></td><td data-l="Meninggal">${_dnTgl(x.berhenti) || "–"}</td><td data-l="Tempat">${_dnE(x.tempatM || "–")}</td></tr>`).join("")}</tbody></table></div>` : `<div class="dn-kosong">Belum ada penerima nonaktif karena meninggal dunia.</div>`}</section>`}`;
}
function hdFormB(id) {
  const x = id ? DN_ISI.honda[id] : { tipe: "takDikenal" };
  openModal(`<h3>Konfirmasi BPJS</h3><div class="dn-f"><label>Nama<input id="hb-nama" value="${_dnE(x.nama || "")}"></label><label>NIK<input id="hb-nik" maxlength="16" inputmode="numeric" value="${_dnE(x.nik || "")}"></label>
    <label class="penuh">Masalah<select id="hb-tipe" onchange="qs('hb-tanya').textContent=HD_KONF[this.value][1]">${_hdOpsi(Object.entries(HD_KONF).map(([k, v]) => [k, v[0]]), x.tipe)}</select></label></div><p class="dn-ket" id="hb-tanya">${HD_KONF[x.tipe][1]}</p>
    <div class="dn-f"><label class="penuh">Jawaban<input id="hb-jawab" list="hb-l" value="${_dnE(x.jawab || "")}"><datalist id="hb-l"><option>Masih mengajar di wilayah kami</option><option>Sudah berhenti mengajar</option><option>Tidak dikenal, bukan dari lembaga kami</option></datalist></label><label class="penuh">Nama lembaga tempat mengajar atau keterangan<input id="hb-ket" maxlength="200" value="${_dnE(x.ket || "")}"></label></div>
    <div class="dn-aksi"><button class="dn-b utama" onclick="hdSimpanB('${id || ""}',this)">Simpan</button><button class="dn-b" onclick="closeModal()">Batal</button>${id ? `<button class="dn-b merah" onclick="hdHapusLain('${id}','catatan BPJS ini')">Hapus</button>` : ""}</div>`);
}
async function hdSimpanB(id, btn) {
  const x = {}; ["nama", "nik", "tipe", "jawab", "ket"].forEach((f) => { x[f] = qs("hb-" + f).value.trim(); }); if (!x.nama) { toast("Nama belum diisi", "warn"); return; }
  x.kirim = false; btn.disabled = true; if (await _hdUbah({ [id || "b:" + _dnId()]: x }, "Jawaban disimpan")) closeModal(); else btn.disabled = false;
}
const hdKirimB = (id) => _hdUbah({ [id]: { ...DN_ISI.honda[id], kirim: true } }, "Ditandai sudah dikirim");
