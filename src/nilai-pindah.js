// ============================================================
//  ⇄ PINDAH NILAI — pindahkan satu kolom nilai dari Tugas ke Ulangan Harian (atau sebaliknya) untuk semua siswa,
//  mis. nilai UH yang terlanjur diketik di kolom Tugas. Isian yang belum disimpan ikut terbawa (_simpanIsianTabelKeState),
//  hasilnya ditandai "belum disimpan" → guru tinggal tekan Simpan Nilai. Nilai antar SEMESTER tidak pernah dipindah di sini.
// ============================================================
const NLP = { dari: "", ke: "", timpa: false, nolKosong: true };
const _NLP_GRUP = { uh: { kunci: "ulangan_harian", label: "Ulangan Harian", pendek: "UH", kolom: "kolomUH" }, tugas: { kunci: "tugas", label: "Tugas", pendek: "Tugas", kolom: "kolomTugas" } };

function _nlpKolom() {
  const daftar = [];
  ["uh", "tugas"].forEach((g) => (NILAI_STATE[_NLP_GRUP[g].kolom] || []).forEach((nama, i) => {
    const isi = NILAI_STATE.rows.filter((r) => (r.nilai?.[_NLP_GRUP[g].kunci] || []).some((x) => x.nama === nama && x.nilai !== "" && x.nilai != null && !(NLP.nolKosong && Number(x.nilai) === 0))).length;
    daftar.push({ id: g + "|" + nama, g, nama, label: `${_NLP_GRUP[g].pendek} ${i + 1}`, isi });
  }));
  return daftar;
}
const _nlpAmbil = (row, g, nama) => (row.nilai?.[_NLP_GRUP[g].kunci] || []).find((x) => x.nama === nama);
const _nlpKosong = (x) => !x || x.nilai === "" || x.nilai == null || (NLP.nolKosong && Number(x.nilai) === 0);

function nlPindahNilai() {
  if (typeof NILAI_STATE === "undefined" || !NILAI_STATE.rows) return;
  _simpanIsianTabelKeState();
  const kol = _nlpKolom();
  if (!NLP.dari || !kol.some((k) => k.id === NLP.dari)) NLP.dari = (kol.find((k) => k.g === "tugas" && k.isi) || kol.find((k) => k.isi) || kol[0] || {}).id || "";
  _nlpGambar();
}
function _nlpGambar() {
  const kol = _nlpKolom(), dari = kol.find((k) => k.id === NLP.dari);
  const gTujuan = dari ? (dari.g === "uh" ? "tugas" : "uh") : "uh";
  const tujuan = kol.filter((k) => k.g === gTujuan);
  const idBaru = gTujuan + "|__baru__";
  if (!NLP.ke || !(NLP.ke === idBaru || tujuan.some((k) => k.id === NLP.ke))) NLP.ke = (tujuan.find((k) => !k.isi) || {}).id || idBaru;
  let pindah = 0, lewat = 0; const contoh = [];
  const [, namaKe] = NLP.ke.split("|");
  if (dari) NILAI_STATE.rows.forEach((r) => {
    const s = _nlpAmbil(r, dari.g, dari.nama); if (_nlpKosong(s)) return;
    const l = namaKe === "__baru__" ? null : _nlpAmbil(r, gTujuan, namaKe);
    if (!_nlpKosong(l) && !NLP.timpa) lewat++; else { pindah++; if (contoh.length < 4) contoh.push([r.siswa?.nama || "", s.nilai, _nlpKosong(l) ? null : l.nilai]); }
  });
  const nama = (k) => { const i = kol.filter((x) => x.g === k.g).indexOf(k) + 1; return `<b>${brT(k.g === "uh" ? "nhUhN" : "nhTgN", i)}</b>${/^(ulangan harian|tugas) \d+$/i.test(k.nama) ? "" : `<small>${_njAksen(k.nama)}</small>`}`; };
  const pil = (k, sisi) => `<button type="button" class="nj-pil" data-f="${sisi}${_njE(k.id)}" data-id="${_njE(k.id)}" aria-pressed="${NLP[sisi] === k.id}" onclick="_nlpPilih('${sisi}',this.dataset.id)"><span>${nama(k)}</span><em class="bd-cp">${k.isi ? brT("njIsiN", k.isi) : t("njKosongK")}</em></button>`;
  njLukis("pindah", njKp("tukar", t("njPdJ"), t("njPdK")) + `
    <div class="nj-pd"><section class="bd-kt3"><h4>${t("njDari")}</h4>${kol.map((k) => pil(k, "dari")).join("") || `<p class="hr-ket">${t("njPd0")}</p>`}</section>
      <span class="nj-panah" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
      <section class="bd-kt3"><h4>${brT("njKe", t(gTujuan === "uh" ? "nhUh" : "nhTugas").toLowerCase())}</h4><div id="nj-pd-b">${tujuan.map((k) => pil(k, "ke")).join("")}<button type="button" class="nj-pil nj-pil-b" data-f="kebaru" aria-pressed="${NLP.ke === idBaru}" onclick="_nlpPilih('ke','${idBaru}')"><span><b>${t("njKolBaru")}</b><small>${brT(gTujuan === "uh" ? "nhUhN" : "nhTgN", tujuan.length + 1)}</small></span></button></div></section></div>
    <div class="nj-2">${njCek("nlp-nol", t("njNol"), t("njNolK"), NLP.nolKosong, "NLP.nolKosong=this.checked;_nlpGambar()")}${njCek("nlp-timpa", t("njTimpa"), t("njTimpaK"), NLP.timpa, "NLP.timpa=this.checked;_nlpGambar()")}</div>
    ${contoh.length ? `<ul class="nj-cth">${contoh.map(([n, v, l]) => `<li><span>${_njAksen(n)}</span>${l == null ? "" : `<s>${_njE(l)}</s>`}<b>${_njE(v)}</b></li>`).join("")}</ul>` : ""}
    <p class="hr-ket">${lewat ? `<b>${brT("njLewat", lewat)}</b> ` : ""}${pindah ? t("njAsal") : lewat ? "" : t("njPd0")}</p>
    <div class="nj-kk"><button type="button" class="btn btn-outline" onclick="closeModal()">${t("njBatal")}</button><button type="button" class="btn btn-accent" id="nj-pd-ok" ${dari && pindah ? "" : "disabled"} onclick="nlpJalankan()">${brT("njPdT", pindah)}</button></div>`);
}
function _nlpPilih(sisi, id) { if (NLP[sisi] === id) return; const g = NLP.dari.split("|")[0]; NLP[sisi] = id; if (sisi === "dari") NLP.ke = ""; const ganti = sisi === "dari" && id.split("|")[0] !== g; if (ganti) gkGeser(() => [qs("nj-pd-b")], _nlpGambar, 1); else _nlpGambar(); }
async function nlpJalankan() {
  const kol = _nlpKolom(), dari = kol.find((k) => k.id === NLP.dari); if (!dari) return;
  const gTujuan = dari.g === "uh" ? "tugas" : "uh", GT = _NLP_GRUP[gTujuan], GS = _NLP_GRUP[dari.g];
  let [, namaKe] = NLP.ke.split("|");
  if (namaKe === "__baru__") { namaKe = `${GT.label} ${(NILAI_STATE[GT.kolom] || []).length + 1}`; NILAI_STATE[GT.kolom].push(namaKe); }
  let n = 0;
  NILAI_STATE.rows.forEach((r) => {
    const s = _nlpAmbil(r, dari.g, dari.nama); if (_nlpKosong(s)) return;
    r.nilai = r.nilai || {};
    const arrT = [...(r.nilai[GT.kunci] || [])], iT = arrT.findIndex((x) => x.nama === namaKe);
    if (iT >= 0 && !_nlpKosong(arrT[iT]) && !NLP.timpa) return;
    if (iT >= 0) arrT[iT] = { ...arrT[iT], nilai: s.nilai }; else arrT.push({ nama: namaKe, nilai: s.nilai });
    r.nilai[GT.kunci] = arrT;
    r.nilai[GS.kunci] = (r.nilai[GS.kunci] || []).filter((x) => x.nama !== dari.nama);
    n++;
  });
  closeModal();
  await gambarTabelNilai();
  _tandaiNilaiBelumDisimpan();
  toast(brT("njPdOk", n), "ok");
}
