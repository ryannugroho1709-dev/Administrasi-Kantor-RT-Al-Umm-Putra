// ============================================================
//  EKSKUL RAPOR — tampilan baru (satu santri & banyak santri)
//  • Pilihan kegiatan: katalog ekskul ruang ini (tabel ekskul_master) + pilihan awal
//    (Kelistrikan, Perkebunan, Canva, Khot, Teknisi Komputer dan Jaringan). Ekskul baru bisa ditambah
//    dan langsung tersimpan di katalog; pilihan awal masuk katalog saat pertama kali dipakai.
//  • Predikat → kalimat keterangan otomatis (bisa diubah). Santri yang sudah ikut ditandai & diperbarui.
// ============================================================
const EKW = { master: [], pilih: "", predikat: "Baik", ketManual: false, siswa: [], ada: [], ctx: null };
const EKW_AWAL = ["Kelistrikan", "Perkebunan", "Canva", "Khot", "Teknisi Komputer dan Jaringan"];
const EKW_PREDIKAT = {
  "Sangat Baik": { w: "#059669", t: (e) => `Sangat aktif dan bersemangat mengikuti kegiatan ${e}; menguasai keterampilan yang dilatihkan dengan sangat baik.` },
  "Baik": { w: "#2563eb", t: (e) => `Aktif mengikuti kegiatan ${e} dan menguasai keterampilan dasarnya dengan baik.` },
  "Cukup": { w: "#d97706", t: (e) => `Cukup aktif mengikuti kegiatan ${e}; perlu meningkatkan kehadiran dan keterampilan.` },
  "Perlu Bimbingan": { w: "#dc2626", t: (e) => `Perlu bimbingan dan motivasi agar lebih aktif mengikuti kegiatan ${e}.` },
};
const _ekwE = (s) => escapeHtml(String(s ?? ""));
function _ekwIkon(n) {
  const s = String(n).toLowerCase();
  const pilihan = (EKW.ikon || {})[s.trim()]; if (pilihan) return pilihan;
  return /listrik/.test(s) ? "⚡" : /kebun|tani|tanam/.test(s) ? "🌱" : /canva|desain|design|media kreatif/.test(s) ? "🎨" : /khot|khat|kaligrafi/.test(s) ? "✒️" : /komputer|jaringan|tkj|tik/.test(s) ? "🖥️"
    : /pramuka/.test(s) ? "⛺" : /panah|memanah/.test(s) ? "🏹" : /karate|silat|bela/.test(s) ? "🥋" : /boga|masak/.test(s) ? "🍳" : /jahit/.test(s) ? "🧵" : /olahraga|futsal|bola/.test(s) ? "⚽"
    : /kerajinan|prakarya/.test(s) ? "🧶" : /tahfi|quran|tilawah/.test(s) ? "📖" : /pidato|muhadhoroh|bahasa/.test(s) ? "🎤" : "🏅";
}
const _ekwKunci = (n) => String(n || "").toLowerCase().replace(/s+/g, " ").trim();
// Katalog unik: nama yang sama (beda huruf besar/kecil/spasi) hanya tampil sekali — sisanya = ganda
function _ekwUnik() { const peta = new Map(), ganda = []; EKW.master.forEach((m) => { const k = _ekwKunci(m.nama_ekskul); if (peta.has(k)) ganda.push({ id: m.id, ke: peta.get(k).id }); else peta.set(k, m); }); return { unik: [...peta.values()], ganda }; }
const _ekwSemua = () => { const { unik } = _ekwUnik(), ada = new Set(unik.map((m) => _ekwKunci(m.nama_ekskul))); return [...unik.map((m) => ({ nama: m.nama_ekskul, id: m.id })), ...EKW_AWAL.filter((n) => !ada.has(_ekwKunci(n))).map((nama) => ({ nama, awal: true }))]; };
// Sebelum menambah ke katalog, baca ulang dulu — supaya dua wali kelas yang menyimpan bersamaan tidak membuat ganda
async function _ekwPastikanDiKatalog(nama) { await _ekwMuatMaster(); if (!EKW.master.some((m) => _ekwKunci(m.nama_ekskul) === _ekwKunci(nama))) { await apiSimpanEkskulMaster({ nama_ekskul: nama }); await _ekwMuatMaster(); } }
async function _ekwMuatMaster() { try { EKW.master = await apiGetEkskulMaster(); } catch (e) { EKW.master = []; } try { EKW.ikon = (await _kvAmbil("ekskul:ikon", {})) || {}; } catch (e) { EKW.ikon = {}; } if (typeof _RWK_MASTER !== "undefined") _RWK_MASTER = EKW.master; }

// ── Banyak santri ──
bukaEkskulMassal = async function (prefix) {
  
  const kelasId = qs(prefix + "-kelas")?.value; if (!kelasId) { toast(t("njPilihKls"), "err"); return; }
  const semester = qs(prefix + "-semester").value, tahun = qs(prefix + "-tahun").value;
  let siswa; try { [siswa] = await Promise.all([apiGetSiswaByKelas(kelasId), _ekwMuatMaster()]); } catch (e) { console.error(e); toast(brT("njGagal", e.message), "err"); return; }
  EKW.ctx = { mode: "massal", prefix, kelasId, semester, tahun, kelas: (LOOKUP.kelas || []).find((k) => k.id === kelasId)?.nama_kelas || "" };
  EKW.siswa = siswa; EKW.ada = await apiGetEkstrakurikulerKelas(siswa.map((s) => s.id), semester, tahun).catch(() => []);
  EKW.pilih = ""; EKW.predikat = "Baik"; EKW.ketManual = false; EKW.cek = new Set(siswa.map((s) => s.id)); EKW.cari = ""; EKW.predS = {};
  _ekwGambar();
};
// ── Satu santri (dari Rapor Wali Kelas) ──
bukaFormEkstrakurikulerWK = async function (row, siswaId) {
  if (!RAPOR_WK_CACHE) return;
  
  _EKSKUL_WK_CTX = { siswaId, semester: RAPOR_WK_CACHE.semester, tahun: RAPOR_WK_CACHE.tahun };
  await _ekwMuatMaster();
  const s = (RAPOR_WK_CACHE.siswaList || []).find((x) => x.id === siswaId);
  EKW.ctx = { mode: "satu", rowId: row?.id || "", siswaId, nama: s?.nama || "", semester: RAPOR_WK_CACHE.semester, tahun: RAPOR_WK_CACHE.tahun, kelas: RAPOR_WK_CACHE.kelasObj?.nama_kelas || "" };
  EKW.pilih = row?.nama_ekstrakurikuler || ""; EKW.ketAwal = row?.keterangan || "";
  EKW.predikat = Object.keys(EKW_PREDIKAT).find((p) => (row?.keterangan || "").startsWith(EKW_PREDIKAT[p].t(EKW.pilih).slice(0, 20))) || "Baik";
  EKW.ketManual = !!row?.keterangan;
  _ekwGambar();
};

function _ekwKetOtomatis() { return EKW.pilih ? EKW_PREDIKAT[EKW.predikat].t(EKW.pilih) : ""; }
// Isi langkah 1–2 dan daftar siswa; kegiatan yang sudah tercatat ditandai
const _ekwSudah = (id) => EKW.pilih && EKW.ada.some((a) => a.siswa_id === id && a.nama_ekstrakurikuler === EKW.pilih);
const _ekwTersaring = () => EKW.siswa.filter((s) => !EKW.cari || s.nama.toLowerCase().includes(EKW.cari.toLowerCase()));
const _ekwNCek = () => EKW.siswa.filter((s) => EKW.cek.has(s.id)).length;
function _ekwGambar() {
  const c = EKW.ctx, e = _ekwE, massal = c.mode === "massal";
  const ketLama = qs("ekw-ket")?.value; const ket = EKW.ketManual ? (ketLama ?? EKW.ketAwal ?? "") : _ekwKetOtomatis();
  const kartu = _ekwSemua().map((x, i) => `<button type="button" class="nj-ek" data-f="ek${i}" data-n="${e(x.nama)}" aria-pressed="${x.nama === EKW.pilih}" onclick="_ekwPilih(this.dataset.n)"><i aria-hidden="true">${_ekwIkon(x.nama)}</i><b><bdi>${e(x.nama)}</bdi></b></button>`).join("");
  const pred = `<div class="bd-pl nj-pl nj-pr">${Object.keys(EKW_PREDIKAT).map((p) => `<button type="button" data-f="pr${p}" aria-pressed="${p === EKW.predikat}" onclick="_ekwPredikat('${p}')">${t("njPr_" + p)}</button>`).join("")}</div>`;
  const kiri = `<section class="bd-kt3"><h4>${t("njEkPilih")}</h4><div class="nj-eks" data-gulir="eks">${kartu}</div>
      <div class="nj-tb"><input id="ekw-baru" class="input" aria-label="${t("njEkBaru")}" placeholder="${t("njEkBaru")}" onkeydown="if(event.key==='Enter'){event.preventDefault();_ekwTambah()}"><button type="button" class="btn btn-outline" onclick="_ekwTambah()">${t("njTambah")}</button></div></section>
    <section class="bd-kt3"><h4><label for="ekw-ket">${t("njEkPred")}</label></h4>${pred}<textarea dir="auto" id="ekw-ket" class="input" rows="3" placeholder="${EKW.pilih ? "" : t("njEkKet0")}" oninput="EKW.ketManual=true">${e(ket)}</textarea><p class="hr-ket">${t("njEkKet")}</p></section>`;
  const kanan = massal ? `<section class="bd-kt3"><h4>${t("njEkSis")} <span class="bd-cp" id="ekw-n"></span></h4><div class="nj-tb"><input class="input" id="ekw-cari" type="search" aria-label="${t("njCari")}" placeholder="${t("njCari")}" value="${e(EKW.cari)}" oninput="EKW.cari=this.value;_ekwGambarSantri()"><button type="button" class="btn btn-outline" onclick="_ekwSemuaCek(true)">${t("njPilihS")}</button><button type="button" class="btn btn-outline" onclick="_ekwSemuaCek(false)">${t("njKosongkan")}</button></div><p class="hr-ket">${t("njEkBeda")}</p><div class="nj-dfs" id="ekw-santri" data-gulir="siswa"></div></section>` : "";
  const ganda = isAdmin() ? _ekwUnik().ganda.length : 0;
  njLukis("ekskul", `<div class="ekw">${njKp("medali", massal ? t("njEkJ") : `<bdi>${e(c.nama)}</bdi>`, `${_njKls(c.kelas)} · ${e(_nhPrd(c.semester, c.tahun))}`, isAdmin() ? `<button type="button" class="nh-kaca" onclick="ekwKelola()">${t("njKtB")}${ganda ? ` <b class="nj-tanda">${ganda}</b>` : ""}</button>` : "")}
    <div class="${massal ? "nj-cp" : ""}"><div class="nj-kol">${kiri}</div>${kanan}</div>
    <div class="nj-kk">${massal && EKW.pilih && EKW.ada.some((a) => a.nama_ekstrakurikuler === EKW.pilih) ? `<button type="button" class="btn btn-outline nj-merah" onclick="_ekwHapusMassal()">${t("njEkHapus")}</button>` : `<button type="button" class="btn btn-outline" onclick="closeModal()">${t("njBatal")}</button>`}
      <button type="button" class="btn btn-accent ekw-simpan" onclick="_ekwSimpan()"></button></div></div>`);
  if (massal) _ekwGambarSantri(); else _ekwTombol();
}
function _ekwTombol() {
  const massal = EKW.ctx.mode === "massal", n = massal ? _ekwNCek() : 1, b = document.querySelector(".ekw-simpan"); if (!b) return;
  b.textContent = massal ? brT("njEkSimpan", n) : t("njSimpan"); b.disabled = !EKW.pilih || !n; if (qs("ekw-n")) qs("ekw-n").textContent = brT("njEkN", n, EKW.siswa.length);
}
function _ekwGambarSantri() {
  const w = qs("ekw-santri"); if (!w) return;
  njTetap(w, _ekwTersaring().map((s) => { const on = EKW.cek.has(s.id);
    return `<div class="nj-sw"><label><input type="checkbox" data-f="cek${s.id}" ${on ? "checked" : ""} onchange="_ekwCek('${s.id}',this.checked)"><span><b><bdi>${_ekwE(s.nama)}</bdi></b>${_ekwSudah(s.id) ? `<small>${t("njEkSudah")}</small>` : ""}</span></label>${on && EKW.pilih ? _ekwPredSantriHtml(s.id) : ""}</div>`; }).join("") || `<p class="hr-ket">${t("njCari0")}</p>`);
  _ekwTombol();
}
function _ekwCek(id, v) { v ? EKW.cek.add(id) : EKW.cek.delete(id); _ekwGambarSantri(); }
function _ekwSemuaCek(v) { _ekwTersaring().forEach((s) => (v ? EKW.cek.add(s.id) : EKW.cek.delete(s.id))); _ekwGambarSantri(); }
function _ekwPilih(n) { EKW.pilih = n; if (!EKW.ketManual) EKW.ketAwal = ""; _ekwBacaPredLama(); _ekwGambar(); }
// Predikat per santri (massal): kosong = ikut predikat umum di langkah 2
function _ekwPredSantri(id) { return (EKW.predS || {})[id] || EKW.predikat; }
function _ekwPredSantriHtml(id) {
  const p = _ekwPredSantri(id);
  return `<span class="nj-hrf">${Object.keys(EKW_PREDIKAT).map((k) => `<button type="button" data-f="h${id}${k}" aria-label="${t("njPr_" + k)}" title="${t("njPr_" + k)}" aria-pressed="${k === p}" onclick="_ekwSetPredS('${id}','${k}')">${t("njPs_" + k)}</button>`).join("")}</span>`;
}
function _ekwSetPredS(id, p) { EKW.predS = EKW.predS || {}; if (p === EKW.predikat) delete EKW.predS[id]; else EKW.predS[id] = p; _ekwGambarSantri(); }
function _ekwBacaPredLama() {
  EKW.predS = {}; if (!EKW.pilih || EKW.ctx?.mode !== "massal") return;
  EKW.ada.filter((a) => a.nama_ekstrakurikuler === EKW.pilih).forEach((a) => { const p = Object.keys(EKW_PREDIKAT).find((k) => (a.keterangan || "") === EKW_PREDIKAT[k].t(EKW.pilih)); if (p && p !== EKW.predikat) EKW.predS[a.siswa_id] = p; });
}
// Hapus satu ekskul dari santri yang dicentang (yang sudah tercatat saja)
async function _ekwHapusMassal() {
  const c = EKW.ctx, nama = EKW.pilih; if (!nama) return;
  const kena = EKW.ada.filter((a) => a.nama_ekstrakurikuler === nama && EKW.cek.has(a.siswa_id));
  if (!kena.length) { toast(brT("njEkHp0", nama), "err"); return; }
  if (!(await konfirmasiTema(brT("njEkHpT", `<b>${_ekwE(nama)}</b>`, kena.length), { ikon: "🗑️", judul: t("njEkHpJ"), teksYa: t("njHapus") }))) return;
  try {
    setGlobalLoading?.(true, t("njMenyimpan"));
    for (const a of kena) await apiHapusEkstrakurikuler(a.id);
    EKW.ada = EKW.ada.filter((a) => !kena.includes(a));
    toast(brT("njEkHpOk", nama, kena.length), "ok"); _ekwGambar();
    if (c.prefix === "rw") renderRaporWaliKelas(); else if (typeof onGantiKelasRapor === "function") onGantiKelasRapor(c.prefix);
  } catch (e) { toast(brT("njGagal", e.message), "err"); }
  finally { setGlobalLoading?.(false); }
}
function _ekwPredikat(p) { EKW.predikat = p; EKW.ketManual = false; if (EKW.predS) Object.keys(EKW.predS).forEach((k) => { if (EKW.predS[k] === p) delete EKW.predS[k]; }); _ekwGambar(); }
async function _ekwTambah() {
  const n = (qs("ekw-baru")?.value || "").trim().replace(/\s+/g, " ");
  if (n.length < 3) { toast(t("njEkNm"), "err"); return; }
  await _ekwMuatMaster();
  const sama = EKW.master.find((m) => _ekwKunci(m.nama_ekskul) === _ekwKunci(n)); if (sama) { EKW.pilih = sama.nama_ekskul; _ekwGambar(); return; }
  try { await apiSimpanEkskulMaster({ nama_ekskul: n }); await _ekwMuatMaster(); EKW.pilih = n; toast(brT("njEkKat", n), "ok"); _ekwGambar(); }
  catch (e) { toast(brT("njGagal", e.message), "err"); }
}
async function _ekwHapusMaster(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  if (!(await konfirmasiTema(brT("njKtHpT", `<b>${_ekwE(m.nama_ekskul)}</b>`), { ikon: "🗑️", judul: t("njKtHpJ"), teksYa: t("njHapus") }))) { _ekwGambar(); return; }
  try { await apiHapusEkskulMaster(id); await _ekwMuatMaster(); if (EKW.pilih === m.nama_ekskul) EKW.pilih = ""; _ekwGambar(); }
  catch (e) { toast(brT("njGagal", e.message), "err"); _ekwGambar(); }
}
async function _ekwSimpan() {
  const c = EKW.ctx, nama = EKW.pilih, ket = (qs("ekw-ket")?.value || "").trim() || null;
  if (!nama) { toast(t("njEkKet0"), "err"); return; }
  const tombol = document.querySelector(".ekw-simpan"); if (tombol) { tombol.disabled = true; tombol.textContent = t("njMenyimpan"); }
  try {
    try { await _ekwPastikanDiKatalog(nama); } catch (e) {}
    if (c.mode === "satu") {
      await apiSimpanEkstrakurikuler({ id: c.rowId || undefined, siswa_id: c.siswaId, semester: c.semester, tahun_ajaran: c.tahun, nama_ekstrakurikuler: nama, keterangan: ket });
      closeModal(); toast(t("njEkOk1"), "ok"); renderRaporWaliKelas(); return;
    }
    const ids = EKW.siswa.filter((s) => EKW.cek.has(s.id)).map((s) => s.id);
    if (!ids.length) { toast(t("njEkS0"), "err"); _ekwTombol(); return; }
    let n = 0;
    for (const id of ids) {
      const lama = EKW.ada.find((a) => a.siswa_id === id && a.nama_ekstrakurikuler === nama);
      const pk = (EKW.predS || {})[id], ketS = pk && pk !== EKW.predikat ? EKW_PREDIKAT[pk].t(nama) : ket;
      await apiSimpanEkstrakurikuler({ id: lama?.id || undefined, siswa_id: id, semester: c.semester, tahun_ajaran: c.tahun, nama_ekstrakurikuler: nama, keterangan: ketS }); n++;
    }
    closeModal(); toast(brT("njEkOk", nama, n), "ok");
    if (c.prefix === "rw") renderRaporWaliKelas(); else if (typeof onGantiKelasRapor === "function") onGantiKelasRapor(c.prefix);
  } catch (e) { toast(brT("njGagal", e.message), "err"); _ekwTombol(); }
}

// ── KELOLA KATALOG EKSKUL (khusus admin): ganti ikon, ganti nama, tambah, hapus, rapikan ganda ──
const EKK_IKON = ["⚡", "🌱", "🎨", "✒️", "🖥️", "💻", "⌨️", "🤖", "⛺", "🏹", "🥋", "🐎", "🏊", "⚽", "🏀", "🏸", "🏃", "🚴", "🧗", "🍳", "🧵", "🧶", "🛠️", "🔧", "🪚", "🧑‍🌾", "🐟", "🐐", "🔬", "🧪", "📐", "🧮", "💡", "📷", "🎬", "📖", "📚", "✍️", "🎤", "🗣️", "🕌", "🌍", "🎯", "♟️", "🏅"];
async function ekwKelola() {
  if (!isAdmin()) { toast(t("njKtHak"), "err"); return; }
  await _ekwMuatMaster(); EKW.kelolaIkon = ""; _ekkGambar();
}
function _ekkGambar() {
  const e = _ekwE, { unik, ganda } = _ekwUnik(), ikut = qs("ekk-ikut") ? qs("ekk-ikut").checked : true;
  const baris = unik.map((m) => { const k = _ekwKunci(m.nama_ekskul), kk = e(k.replace(/\\/g, "\\\\").replace(/'/g, "\\'")), sendiri = !!(EKW.ikon || {})[k], buka = EKW.kelolaIkon === m.id;
    return `<div class="nj-kt"><button type="button" class="nj-kt-i" data-f="ik${m.id}" aria-expanded="${buka}" aria-label="${e(brT("njKtIk", m.nama_ekskul))}" onclick="EKW.kelolaIkon=EKW.kelolaIkon==='${m.id}'?'':'${m.id}';_ekkGambar()">${_ekwIkon(m.nama_ekskul)}</button>
      <input class="input" id="ekk-n-${m.id}" aria-label="${t("njEk1")}" value="${e(m.nama_ekskul)}" onkeydown="if(event.key==='Enter')_ekkSimpan('${m.id}')">
      <button type="button" class="btn btn-outline" onclick="_ekkSimpan('${m.id}')">${t("njSimpan")}</button><button type="button" class="btn btn-ghost nj-merah" onclick="_ekkHapus('${m.id}')">${t("njHapus")}</button>
      ${buka ? `<div class="nj-ikn">${EKK_IKON.map((i) => `<button type="button" onclick="_ekkIkon('${kk}','${i}')">${i}</button>`).join("")}${sendiri ? `<button type="button" class="nj-ikn-o" onclick="_ekkIkon('${kk}',null)">${t("njKtOto")}</button>` : ""}</div>` : ""}</div>`; }).join("");
  njLukis("ekskul", `<div class="ekw">${njKp("medali", t("njKtJ"), t("njKtK"), `<button type="button" class="nh-kaca" onclick="_ekkKembali()">${t("njKembali")}</button>`)}
    ${ganda.length ? `<div class="nh-pt warn"><span><b>${brT("njKtGanda", ganda.length)}</b><br>${t("njKtGandaK")}</span><button type="button" class="btn btn-outline" onclick="_ekkRapikan()">${t("njKtRapi")}</button></div>` : ""}
    ${njCek("ekk-ikut", t("njKtIkut"), "", ikut, "")}
    <div class="nj-kts" data-gulir="katalog">${baris || `<p class="hr-ket">${t("njKt0")}</p>`}</div>
    <div class="nj-tb"><input id="ekk-baru" class="input" aria-label="${t("njEkBaru")}" placeholder="${t("njEkBaru")}" onkeydown="if(event.key==='Enter'){event.preventDefault();_ekkTambah()}"><button type="button" class="btn btn-accent" onclick="_ekkTambah()">${t("njTambah")}</button></div></div>`);
}
function _ekkKembali() { if (EKW.ctx) _ekwGambar(); else closeModal(); }
async function _ekkIkon(kunci, ikon) {
  try { await _kvGabung("ekskul:ikon", { [kunci]: ikon }); EKW.ikon = { ...(EKW.ikon || {}) }; if (ikon) EKW.ikon[kunci] = ikon; else delete EKW.ikon[kunci]; EKW.kelolaIkon = ""; _ekkGambar(); toast(t("njKtIkOk"), "ok"); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
async function _ekkSimpan(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  const baru = (qs("ekk-n-" + id)?.value || "").trim().replace(/\s+/g, " ");
  if (baru.length < 3) { toast(t("njKtPdk"), "err"); return; }
  if (baru === m.nama_ekskul) { toast(t("njKtSama"), "info"); return; }
  if (EKW.master.some((x) => x.id !== id && _ekwKunci(x.nama_ekskul) === _ekwKunci(baru))) { toast(t("njKtAda"), "err"); return; }
  const lama = m.nama_ekskul, ikut = qs("ekk-ikut")?.checked;
  try {
    const { error } = await supa.from("ekskul_master").update({ nama_ekskul: baru }).eq("id", id); if (error) throw error;
    await supa.from("ekskul_kelas").update({ nama_ekskul: baru }).eq("ekskul_master_id", id).then(() => {}, () => {});
    let n = 0;
    if (ikut) {
      const rows = (await supa.from("rapor_ekstrakurikuler").select("id,keterangan").eq("nama_ekstrakurikuler", lama)).data || [];
      for (let i = 0; i < rows.length; i += 10) await Promise.all(rows.slice(i, i + 10).map((r) => supa.from("rapor_ekstrakurikuler").update({ nama_ekstrakurikuler: baru, keterangan: r.keterangan ? r.keterangan.split(lama).join(baru) : r.keterangan }).eq("id", r.id)));
      n = rows.length;
    }
    const kl = _ekwKunci(lama), ik = (EKW.ikon || {})[kl]; if (ik) await _kvGabung("ekskul:ikon", { [kl]: null, [_ekwKunci(baru)]: ik }).catch(() => {});
    if (EKW.pilih === lama) EKW.pilih = baru;
    await _ekwMuatMaster(); _ekkGambar(); toast(n ? brT("njKtGtN", n) : t("njKtGt"), "ok");
  } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}
async function _ekkHapus(id) {
  const m = EKW.master.find((x) => x.id === id); if (!m) return;
  if (!(await konfirmasiTema(brT("njKtHpT", `<b>${_ekwE(m.nama_ekskul)}</b>`), { ikon: "🗑️", judul: t("njKtHpJ"), teksYa: t("njHapus") }))) { _ekkGambar(); return; }
  try { await apiHapusEkskulMaster(id); await _ekwMuatMaster(); if (EKW.pilih === m.nama_ekskul) EKW.pilih = ""; _ekkGambar(); toast(t("njKtHpOk"), "ok"); }
  catch (e) { toast(brT("njGagal", e.message || e), "err"); _ekkGambar(); }
}
async function _ekkRapikan() {
  const { ganda } = _ekwUnik(); if (!ganda.length) return;
  if (!(await konfirmasiTema(brT("njKtRpT", ganda.length), { ikon: "🧹", judul: t("njKtRapi"), teksYa: t("njKtRapi") }))) { _ekkGambar(); return; }
  let ok = 0;
  for (const g of ganda) {
    try { await supa.from("ekskul_kelas").update({ ekskul_master_id: g.ke }).eq("ekskul_master_id", g.id).then(() => {}, () => {}); await apiHapusEkskulMaster(g.id); ok++; } catch (e) { console.warn(e); }
  }
  await _ekwMuatMaster(); _ekkGambar(); toast(brT("njKtRpOk", ok, ganda.length), ok === ganda.length ? "ok" : "warn");
}
async function _ekkTambah() {
  const n = (qs("ekk-baru")?.value || "").trim().replace(/\s+/g, " ");
  if (n.length < 3) { toast(t("njEkNm"), "err"); return; }
  try { await _ekwPastikanDiKatalog(n); _ekkGambar(); toast(brT("njEkKat", n), "ok"); } catch (e) { toast(brT("njGagal", e.message || e), "err"); }
}

