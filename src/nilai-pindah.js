// ============================================================
//  ⇄ PINDAH NILAI — pindahkan satu kolom nilai dari Tugas ke Ulangan Harian (atau sebaliknya) untuk semua santri,
//  mis. nilai UH yang terlanjur diketik di kolom Tugas. Isian yang belum disimpan ikut terbawa (_simpanIsianTabelKeState),
//  hasilnya ditandai "belum disimpan" → guru tinggal tekan 💾 Simpan. Nilai antar SEMESTER tidak pernah dipindah di sini.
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
  // pratinjau
  let pindah = 0, lewat = 0;
  const [, namaKe] = NLP.ke.split("|");
  if (dari) NILAI_STATE.rows.forEach((r) => {
    const s = _nlpAmbil(r, dari.g, dari.nama); if (_nlpKosong(s)) return;
    const t = namaKe === "__baru__" ? null : _nlpAmbil(r, gTujuan, namaKe);
    if (!_nlpKosong(t) && !NLP.timpa) lewat++; else pindah++;
  });
  const opsi = (k) => `<option value="${escapeHtml(k.id)}" ${k.id === NLP.dari || k.id === NLP.ke ? "selected" : ""}>${escapeHtml(k.label)} · ${escapeHtml(k.nama)} (${k.isi} terisi)</option>`;
  openModal(`<h3>⇄ Pindah Nilai</h3>
    <div style="font-size:12px;color:var(--text-secondary);margin:-6px 0 12px">Pindahkan satu kolom nilai untuk <b>semua santri</b>, mis. nilai Ulangan Harian yang terlanjur diketik di kolom Tugas. Setelah dipindah, tekan <b>💾 Simpan</b>.</div>
    <div class="nlp-baris">
      <label class="nlp-kotak"><span>Dari</span><select class="input" onchange="NLP.dari=this.value;NLP.ke='';_nlpGambar()">${kol.map(opsi).join("")}</select></label>
      <div class="nlp-panah">➜</div>
      <label class="nlp-kotak"><span>Ke ${escapeHtml(_NLP_GRUP[gTujuan].label)}</span><select class="input" onchange="NLP.ke=this.value;_nlpGambar()">${tujuan.map(opsi).join("")}<option value="${idBaru}" ${NLP.ke === idBaru ? "selected" : ""}>＋ Kolom ${escapeHtml(_NLP_GRUP[gTujuan].pendek)} baru (${escapeHtml(_NLP_GRUP[gTujuan].label)} ${(NILAI_STATE[_NLP_GRUP[gTujuan].kolom] || []).length + 1})</option></select></label>
    </div>
    <label class="nlp-cek"><input type="checkbox" ${NLP.nolKosong ? "checked" : ""} onchange="NLP.nolKosong=this.checked;_nlpGambar()"> Nilai <b>0</b> dianggap kosong (mis. kolom UH yang diisi 0 semua)</label>
    <label class="nlp-cek"><input type="checkbox" ${NLP.timpa ? "checked" : ""} onchange="NLP.timpa=this.checked;_nlpGambar()"> Timpa nilai yang sudah ada di kolom tujuan</label>
    <div class="nlp-info">${dari ? `✅ <b>${pindah}</b> nilai dipindah${lewat ? ` · ⚠️ <b>${lewat}</b> dilewati karena kolom tujuan sudah berisi (centang <i>Timpa</i> bila memang ingin diganti)` : ""}. Kolom asal dikosongkan.` : "Belum ada kolom nilai."}</div>
    <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" style="flex:1" onclick="closeModal()">Batal</button><button class="btn btn-accent" style="flex:2" ${dari && pindah ? "" : "disabled"} onclick="nlpJalankan()">⇄ Pindahkan ${pindah} Nilai</button></div>`);
}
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
  toast(`⇄ ${n} nilai dipindah ke ${namaKe}. Tekan 💾 Simpan.`, "ok");
}
(function () {
  const s = document.createElement("style");
  s.textContent = `.nlp-baris{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.nlp-kotak{flex:1;min-width:200px;display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700}
  .nlp-panah{font-size:22px;color:var(--accent);padding-bottom:8px}.nlp-cek{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:12.5px}
  .nlp-info{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--accent-soft);font-size:12.5px}
  @media (max-width:640px){.nlp-panah{width:100%;text-align:center;padding:0;transform:rotate(90deg)}}`;
  document.head.appendChild(s);
})();
