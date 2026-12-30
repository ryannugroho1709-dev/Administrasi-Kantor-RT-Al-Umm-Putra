// ============================================================
//  Penjaga guru ganda: sebelum menyimpan Data Guru, cek apakah nama
//  (tanpa gelar) atau NIK yang sama sudah tercatat, termasuk guru nonaktif
//  dan guru di ruang lain. Bila ada, tampilkan peringatan di dalam formulir;
//  tekan Simpan sekali lagi untuk tetap menyimpan.
// ============================================================
Object.assign(I18N.id, {
  ggJudul: "Guru ini sepertinya sudah tercatat",
  ggNama: "nama sama",
  ggNik: "NIK sama",
  ggAktif: "aktif",
  ggNon: "nonaktif",
  ggSaran: "Buka data yang sudah ada di daftar guru (termasuk yang nonaktif) supaya tidak ganda. Bila memang orang yang berbeda, tekan Simpan sekali lagi.",
  ggTolakNama: "Nama ini sudah dipakai guru lain. Buka data guru tersebut, atau bedakan namanya bila orangnya berbeda.",
  ggTolakNik: "NIK/NIP ini sudah dipakai guru lain. Periksa lagi nomornya.",
});
Object.assign(I18N.en, {
  ggJudul: "This teacher seems to be recorded already",
  ggNama: "same name",
  ggNik: "same NIK",
  ggAktif: "active",
  ggNon: "inactive",
  ggSaran: "Open the existing record in the teacher list (including inactive ones) to avoid duplicates. If this is a different person, press Save again.",
  ggTolakNama: "This name is already used by another teacher. Open that record, or make the name distinct if it is a different person.",
  ggTolakNik: "This NIK/NIP is already used by another teacher. Please check the number.",
});
Object.assign(I18N.ar, {
  ggJudul: "يبدو أن هذا المعلم مسجَّل من قبل",
  ggNama: "الاسم نفسه",
  ggNik: "رقم الهوية نفسه",
  ggAktif: "نشط",
  ggNon: "غير نشط",
  ggSaran: "افتح السجل الموجود في قائمة المعلمين (ومنها غير النشطين) حتى لا يتكرر. وإن كان شخصًا آخر فاضغط «حفظ» مرة أخرى.",
  ggTolakNama: "هذا الاسم مستخدم لمعلم آخر. افتح سجله، أو ميِّز الاسم إن كان شخصًا آخر.",
  ggTolakNik: "رقم الهوية هذا مستخدم لمعلم آخر. يُرجى التحقق من الرقم.",
});

const _ggInti = (s) => String(s || "").split(",")[0].replace(/^(drs?|dr|hj?|ust(adz|adzah)?|ustd?z?)\.?\s+/i, "").toLowerCase().replace(/[^a-z\u0600-\u06ff]+/g, "");
const _ggNik = (s) => { const n = String(s || "").replace(/\D/g, ""); return n.length >= 10 && !/^(\d)\1+$/.test(n) ? n : ""; };
const GG = { izin: "" };

async function _ggCari(id, nama, nik) {
  const r = await supaSemua.from("guru").select("id,nama,nip_nik,status_aktif,ruang,ruang_nonaktif");
  if (r.error) return [];
  const inti = _ggInti(nama), nk = _ggNik(nik);
  return (r.data || []).filter((g) => g.id !== id).map((g) => ({ g, nama: inti.length >= 3 && _ggInti(g.nama) === inti, nik: nk && _ggNik(g.nip_nik) === nk })).filter((x) => x.nama || x.nik);
}

function _ggTampil(cocok) {
  const ruangNama = (k) => (typeof rgRuang === "function" && rgRuang(k) && rgRuang(k).id === k ? rgRuang(k).nama : k);
  const baris = cocok.slice(0, 4).map(({ g, nama, nik }) => {
    const ruang = (g.ruang || []).map(ruangNama).join(", ");
    const sebab = [nama && t("ggNama"), nik && t("ggNik")].filter(Boolean).join(" · ");
    return `<li><b>${escapeHtml(g.nama)}</b> <span class="badge ${g.status_aktif === true ? "badge-green" : "badge-gray"}">${t(g.status_aktif === true ? "ggAktif" : "ggNon")}</span> <small>${escapeHtml(ruang)} · ${sebab}</small></li>`;
  }).join("");
  let el = document.getElementById("gg-awas");
  if (!el) {
    el = document.createElement("div"); el.id = "gg-awas"; el.setAttribute("role", "alert");
    el.style.cssText = "margin:0 0 12px;padding:10px 12px;border-radius:12px;border:1px solid color-mix(in srgb, var(--warn) 45%, var(--surface));background:color-mix(in srgb, var(--warn) 12%, var(--surface));color:var(--text-primary);font-size:13px;line-height:1.6;text-align:start";
    // di atas tombol Simpan supaya terlihat di langkah mana pun
    const panel = document.getElementById("modal-panel"), nav = panel && panel.querySelector(".stepper-nav");
    const nama = document.getElementById("gf-nama"), wadah = nav || (nama && (nama.closest(".field") || nama.parentElement));
    if (!wadah) return false;
    wadah.parentElement.insertBefore(el, wadah);
  }
  el.innerHTML = `<b>⚠ ${t("ggJudul")}</b><ul style="margin:6px 0;padding-inline-start:18px">${baris}</ul><small style="color:var(--text-secondary)">${t("ggSaran")}</small>`;
  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  return true;
}

// Guru baru wajib berstatus aktif: kolom status_aktif di database tidak punya nilai bawaan,
// sehingga guru baru tersimpan berstatus kosong dan tidak tampil di daftar (lalu ditambah ulang → ganda).
function ggBaruAktif(row) {
  if (!row || row.id) return row;
  const isi = { ...row };
  if (isi.status_aktif == null) isi.status_aktif = true;
  if (!isi.ruang_utama && STATE.ruang && STATE.ruang !== "Pg") isi.ruang_utama = STATE.ruang;
  return isi;
}
if (typeof apiImportGuruBulk === "function") {
  const _ggBulkAsli = apiImportGuruBulk;
  apiImportGuruBulk = (rows) => _ggBulkAsli((rows || []).map(ggBaruAktif));
}

// Database menolak nama/NIK ganda (SQL PKBM 18): ganti pesan teknis dengan kalimat jelas
if (typeof apiSimpanGuru === "function") {
  const _ggApiAsli = apiSimpanGuru;
  apiSimpanGuru = async function (row) {
    try { return await _ggApiAsli(ggBaruAktif(row)); }
    catch (e) {
      const m = String((e && e.message) || "");
      if (m.includes("guru_nama_unik")) throw new Error(t("ggTolakNama"));
      if (m.includes("guru_nik_unik")) throw new Error(t("ggTolakNik"));
      throw e;
    }
  };
}

if (typeof simpanFormGuru === "function") {
  const _ggSimpanAsli = simpanFormGuru;
  simpanFormGuru = async function (id) {
    const nama = (document.getElementById("gf-nama") || {}).value || "", nik = (document.getElementById("gf-nik") || {}).value || "";
    const kunci = `${id || ""}|${_ggInti(nama)}|${_ggNik(nik)}`;
    if (nama.trim() && GG.izin !== kunci) {
      let cocok = [];
      try { cocok = await _ggCari(id || null, nama, nik); } catch (e) { cocok = []; }
      if (cocok.length && _ggTampil(cocok)) { GG.izin = kunci; return; }
    }
    GG.izin = "";
    return _ggSimpanAsli(id);
  };
}
