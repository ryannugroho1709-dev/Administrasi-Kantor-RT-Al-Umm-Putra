// ============================================================
//  🖨️ KESIAPAN CETAK RAPOR — khusus Admin & Kepala Sekolah (tombol di Rapor Wali Kelas → Hasil)
//  Semua kelas sekaligus: Nilai (semua mapel di susunan rapor), Catatan, Catatan Arab, Ekskul.
//  100% → "✅ Siap Cetak" (langsung buat file rapor sekelas). Belum → daftar kekurangan + WA ke wali kelas.
// ============================================================
const RSP = { data: [], semester: "", tahun: "", muat: false };
const _rspBoleh = () => (typeof isAdmin === "function" && isAdmin()) || (typeof isKepsek === "function" && isKepsek());

async function bukaKesiapanCetak() {
  if (!_rspBoleh()) { toast(t("njBbHak"), "err"); return; }
  const akt = semesterAktifSekarang(), diatur = qs("rw-semester")?.dataset.diatur;
  RSP.semester = (diatur && qs("rw-semester").value) || akt.semester;
  RSP.tahun = (diatur && qs("rw-tahun").value) || akt.ta;
  RSP.data = null; _rspGambar();
  try {
    await ensureLookups();
    const kelas = (LOOKUP.kelas || []).slice().sort((a, b) => (parseInt(a.nama_kelas.match(/\d+/)?.[0]) || 0) - (parseInt(b.nama_kelas.match(/\d+/)?.[0]) || 0));
    RSP.data = (await Promise.all(kelas.map((k) => _rspKelas(k).catch((e) => ({ kelas: k, galat: e.message || String(e) }))))).filter((x) => x && (x.galat || x.siswa.length));
    if (njAda("siap")) _rspGambar();
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); if (njAda("siap")) closeModal(); }
}
async function _rspKelas(k) {
  const d = await _pnlMuatKelas(k.id, RSP.semester, RSP.tahun); if (!d) return null;
  const ids = d.siswa.map((s) => s.id);
  const [cat, eks, dat] = ids.length ? await Promise.all([apiGetCatatanKelas(ids, RSP.semester, RSP.tahun).catch(() => []), apiGetEkstrakurikulerKelas(ids, RSP.semester, RSP.tahun).catch(() => []), supaSemua.from("siswa").select("id,nisn,alamat_asal").in("id", ids).then((r) => r.data || [], () => [])]) : [[], [], []];
  const n = d.siswa.length;
  const kurang = (f) => d.siswa.filter((s) => !f(s));
  const catBelum = kurang((s) => (cat.find((c) => c.siswa_id === s.id)?.catatan_wali_kelas || "").trim());
  const arBelum = kurang((s) => (cat.find((c) => c.siswa_id === s.id)?.catatan_wali_kelas_ar || "").trim());
  const eksBelum = kurang((s) => eks.some((x) => x.siswa_id === s.id));
  const datKurang = d.siswa.map((s) => { const x = dat.find((y) => y.id === s.id) || {}; const k = [!String(x.nisn || "").trim() && "NISN", !String(x.alamat_asal || "").trim() && "Alamat"].filter(Boolean); return k.length ? { s, k } : null; }).filter(Boolean);
  const totNilai = d.mapel.length * n, okNilai = d.mapel.reduce((t, m) => t + m.lengkap, 0);
  const bagian = [
    { k: "Nilai", ok: okNilai, tot: totNilai, ket: d.mapel.filter((m) => m.lengkap < n).map((m) => `${m.nama} (${n - m.lengkap} siswa)`), lihat: d.mapel.filter((m) => m.lengkap < n).map((m) => [m.nama, n - m.lengkap]) },
    { k: "Catatan", ok: n - catBelum.length, tot: n, ket: catBelum.map((s) => s.nama) },
    { k: "Catatan Arab", ok: n - arBelum.length, tot: n, ket: arBelum.map((s) => s.nama) },
    { k: "Ekskul", ok: n - eksBelum.length, tot: n, ket: eksBelum.map((s) => s.nama) },
    { k: "Data Siswa", ok: n - datKurang.length, tot: n, ket: datKurang.map((x) => `${x.s.nama} (${x.k.join(", ")})`), lihat: datKurang.map((x) => [x.s.nama, x.k.map((y) => (y === "NISN" ? y : "alamat")).join(", ")]) },
  ];
  const persen = (b) => (b.tot ? Math.floor((b.ok / b.tot) * 100) : 100);
  bagian.forEach((b) => (b.p = persen(b)));
  const total = Math.floor(bagian.reduce((t, b) => t + b.p, 0) / bagian.length);
  return { kelas: k, siswa: d.siswa, wali: guruWaliKelasDari(k.id), bagian, total, siap: bagian.every((b) => b.p === 100) };
}
const RSP_LBL = { Nilai: "nhNilai", Catatan: "njCat", "Catatan Arab": "njCatA", Ekskul: "njEk1", "Data Siswa": "rjDtS" };
function _rspGambar() {
  const e = escapeHtml, D = RSP.data, prd = e(_nhPrd(RSP.semester, RSP.tahun));
  if (!D) return njLukis("siap", njKp("piagam", t("rjSpJ"), prd) + loadingHTML());
  const siap = D.filter((x) => x.siap).length, kelasWali = (x) => brT("rjSpW", _njAksen(x.wali?.nama || t("nhWali0")), x.siswa.length);
  const kartu = (x, i) => {
    if (x.galat) return `<section class="bd-kt3"><h4>${_njKls(x.kelas)}</h4><p class="hr-ket nj-merah">${t("nhGagal")}. ${t("nhGagalK")}</p></section>`;
    const kurang = x.bagian.filter((b) => b.p < 100);
    return `<section class="bd-kt3 ${x.siap ? "nj-emas" : ""}"><h4><span>${_njKls(x.kelas)}<small>${kelasWali(x)}</small></span><span class="bd-cp ${x.siap ? "bd-ok" : "bd-jr"}">${x.siap ? `✓ ${t("rjSpOk")}` : `<b data-angka>${x.total}</b>%`}</span></h4>
      ${x.bagian.map((b) => `<div class="nj-bt ${b.p === 100 ? "bd-ok" : "bd-jr"}"><span>${t(RSP_LBL[b.k])}</span><span class="bd-tr"><i style="width:${b.p}%"></i></span><b>${b.p}%</b></div>`).join("")}
      ${kurang.length ? `<details class="nj-lipat"><summary>${t("njPtB")}</summary>${kurang.map((b) => { const L = b.lihat || b.ket.map((n) => [n]); return `<p class="rj-krg"><b>${t(RSP_LBL[b.k])}</b>${L.slice(0, 8).map(([n, k]) => `<bdi>${e(n)}</bdi>${k ? ` (${typeof k === "number" ? brT("njNSiswa", k) : e(k === "alamat" || /alamat/.test(k) ? k.replace("alamat", t("rjAlamat")) : k)})` : ""}`).join(", ")}${L.length > 8 ? ` ${brT("rjLain", L.length - 8)}` : ""}</p>`; }).join("")}</details>` : ""}
      <div class="rj-tb">${x.siap ? `<button type="button" class="btn btn-accent" onclick="_rspCetak(${i},this)">${t("rjSpB")}</button>` : `<button type="button" class="btn btn-outline" onclick="_rspSalin(${i})">${t("njWaSalin")}</button><button type="button" class="nj-wa" aria-label="${brT("njWa", e(x.wali?.nama || t("njPtWl")))}" onclick="_rspWa(${i})">${ikonWa(22)}</button>`}</div></section>`;
  };
  njLukis("siap", `${njKp("piagam", t("rjSpJ"), prd, njCincin(D.length ? Math.round((siap / D.length) * 100) : 0, t("rjSpS")))}<p class="hr-ket">${brT("rjSpR", siap, D.length)} ${t("rjSpK")}</p>
    ${D.length ? `<div class="nj-ju">${D.map(kartu).join("")}</div>` : `<div class="empty-state"><b>${t("njKls0")}</b></div>`}
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="_rspUlang(this)">${t("rjPeriksa")}</button>${D.some((x) => !x.siap && !x.galat) ? `<button type="button" class="btn btn-accent" onclick="_rspSalinSemua()">${t("rjSpSl")}</button>` : ""}</div>`);
}
async function _rspUlang(b) { const w = b.closest(".nj"); w.setAttribute("aria-busy", "true"); b.disabled = true; b.textContent = t("rjSpC"); const lama = RSP.data; hematBacaBersihkan?.(); try { RSP.data = (await Promise.all(lama.map((x) => _rspKelas(x.kelas).catch((e) => ({ kelas: x.kelas, galat: e.message || String(e) }))))).filter(Boolean); } finally { w.removeAttribute("aria-busy"); if (njAda("siap")) _rspGambar(); } }
function _rspPesan(x) {
  const L = x.bagian.filter((b) => b.p < 100).map((b) => `- ${b.k} (${b.p}%): ${b.ket.slice(0, 10).join(", ")}${b.ket.length > 10 ? ` dan ${b.ket.length - 10} lainnya` : ""}`).join("\n");
  const teks = `Assalamu'alaikum ${x.wali?.nama || "Ustadz/Ustadzah"},\n\nRapor *${x.kelas.nama_kelas}* semester ${RSP.semester} ${RSP.tahun} baru *${x.total}%* lengkap. Yang belum:\n${L}\n\nMohon dilengkapi di menu Rapor Wali Kelas. Untuk nilai mapel, mohon diingatkan juga guru mapelnya. Untuk NISN/Alamat, ajukan lewat Kelola, Data siswa untuk rapor, atau tanyakan ke orang tua siswa. Jazakumullahu khairan.`;
  return typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks;
}
function _rspWa(i) {
  const x = RSP.data[i]; if (!x) return;
  const g = x.wali && (LOOKUP.guruAll || []).find((y) => y.id === x.wali.id), raw = g?.no_wa || x.wali?.no_wa;
  const nomor = raw ? (typeof normalisasiNomorWa === "function" ? normalisasiNomorWa(raw) : String(raw).replace(/[^0-9]/g, "").replace(/^0/, "62")) : "";
  if (!nomor) { toast(t("rjWa0"), "warn"); _rspSalin(i); return; }
  window.open(`https://wa.me/${nomor}?text=${encodeURIComponent(_rspPesan(x))}`, "_blank");
}
function _rspSalin(i) { const x = RSP.data[i]; if (x) njSalin(_rspPesan(x)); }
function _rspSalinSemua() {
  const L = RSP.data.filter((x) => !x.galat).map((x) => `${x.siap ? "[SIAP]" : "[" + x.total + "%]"} ${x.kelas.nama_kelas} - ${x.wali?.nama || "-"}${x.siap ? "" : ": " + x.bagian.filter((b) => b.p < 100).map((b) => `${b.k} ${b.p}%`).join(", ")}`);
  const teks = `*Kesiapan Cetak Rapor*\nSemester ${RSP.semester} ${RSP.tahun}\n\n${L.join("\n")}`;
  njSalin(typeof waAmanKomputer === "function" ? waAmanKomputer(teks) : teks);
}
async function _rspCetak(i, btn) {
  const x = RSP.data[i]; if (!x) return;
  btn.disabled = true; btn.textContent = t("rjSusun");
  try { const n = await _rcEkspor("pkbm", x.kelas.id, RSP.semester, RSP.tahun, ""); toast(brT("rjCtOk", n), "ok"); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); }
  btn.disabled = false; btn.textContent = t("rjSpB");
}
// Tombol di grup "Hasil" Rapor Wali Kelas — hanya untuk Admin & Kepala
(function () {
  const amati = new MutationObserver(() => {
    if (!_rspBoleh()) return;
    const grup = [...document.querySelectorAll(".rwx-grup")].find((g) => /Hasil/.test(g.querySelector("em")?.textContent || ""));
    if (!grup || grup.querySelector(".rsp-btn")) return;
    const b = document.createElement("button"); b.className = "rsp-btn"; b.textContent = "✅ Kesiapan Cetak"; b.onclick = bukaKesiapanCetak;
    grup.querySelector("em").after(b);
  });
  const mulai = () => amati.observe(document.body, { childList: true, subtree: true });
  if (document.readyState !== "loading") mulai(); else document.addEventListener("DOMContentLoaded", mulai);
})();
